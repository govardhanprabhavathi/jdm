import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates high-resolution repeating anisotropic brushed-metal albedo, bump,
 * and roughness maps so cylindrical cups and sculpted machined grips both
 * reflect crisp specular studio bands cut with ultra-fine brushed steel grain.
 */
function createBrushedTextureSet(repeatX, repeatY, seedOffset = 0) {
  const size = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Clean bright steel albedo + high-contrast roughness streaks (0.62..1.0)
  cCtx.fillStyle = '#e6eaf0';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#c4c4c4';
  rCtx.fillRect(0, 0, size, size);

  let seed = 42 + seedOffset;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle broad lathe/machining tonal bands
  for (let band = 0; band < 84; band++) {
    const y = rand() * size;
    const h = 3 + rand() * 14;
    const bright = rand() > 0.5;
    cCtx.fillStyle = bright ? 'rgba(255,255,255,0.035)' : 'rgba(65,76,94,0.04)';
    cCtx.fillRect(0, y, size, h);
    rCtx.fillStyle = bright ? 'rgba(145,145,145,0.09)' : 'rgba(245,245,245,0.09)';
    rCtx.fillRect(0, y, size, h);
  }

  // Dense crisp horizontal brushed steel hairlines (wrapped seamlessly across edges)
  for (let i = 0; i < 8200; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 80 + rand() * 420;
    const isLight = rand() > 0.46;
    const alpha = 0.05 + rand() * 0.14;

    cCtx.strokeStyle = isLight
      ? `rgba(253, 254, 255, ${alpha.toFixed(3)})`
      : `rgba(88, 99, 118, ${(alpha * 0.9).toFixed(3)})`;
    cCtx.lineWidth = 0.45 + rand() * 0.85;
    cCtx.beginPath();
    cCtx.moveTo(x, y);
    cCtx.lineTo(x + len, y);
    cCtx.stroke();
    if (x + len > size) {
      cCtx.beginPath();
      cCtx.moveTo(x - size, y);
      cCtx.lineTo(x + len - size, y);
      cCtx.stroke();
    }

    const bLum = isLight ? Math.floor(155 + rand() * 80) : Math.floor(40 + rand() * 65);
    bCtx.strokeStyle = `rgba(${bLum}, ${bLum}, ${bLum}, ${(alpha * 1.1).toFixed(3)})`;
    bCtx.lineWidth = 0.5 + rand() * 0.85;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + len, y);
    bCtx.stroke();
    if (x + len > size) {
      bCtx.beginPath();
      bCtx.moveTo(x - size, y);
      bCtx.lineTo(x + len - size, y);
      bCtx.stroke();
    }

    const rLum = isLight ? Math.floor(138 + rand() * 52) : Math.floor(205 + rand() * 48);
    rCtx.strokeStyle = `rgba(${rLum}, ${rLum}, ${rLum}, ${(alpha * 1.25).toFixed(3)})`;
    rCtx.lineWidth = 0.55 + rand() * 0.9;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
    if (x + len > size) {
      rCtx.beginPath();
      rCtx.moveTo(x - size, y);
      rCtx.lineTo(x + len - size, y);
      rCtx.stroke();
    }
  }

  const configure = (canvas, isColor = false) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    return tex;
  };

  return {
    colorMap: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
}

function createBrushedMetalMaps() {
  return {
    cup: createBrushedTextureSet(3.2, 2.8, 0),
    grip: createBrushedTextureSet(1.6, 1.6, 17),
  };
}

/**
 * Generates a continuous HDR Float32 Equirectangular studio photography lightbox map
 * and prefilters it with PMREMGenerator. Smooth Gaussian HDR studio softboxes +
 * charcoal negative-fill bands give curved stainless steel and machined aluminum
 * genuine KeyShot / studio-photo tonal roll-off with zero flat grey slabs.
 */
function createPhotorealStudioEnv(renderer) {
  const width = 1024;
  const height = 512;
  const data = new Uint16Array(width * height * 4);
  const toHalf = THREE.DataUtils.toHalfFloat;

  const gauss = (d, s) => Math.exp(-(d * d) / (2 * s * s));
  const angDist = (a, b) => {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  };

  for (let y = 0; y < height; y++) {
    const v = (y + 0.5) / height;
    // Standard Three.js equirectangular vertical angle: 0 at +Y (zenith), PI at -Y (nadir)
    const theta = v * Math.PI;
    const upFactor = Math.max(0, Math.cos(theta));

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2;

      // Ambient studio room base (rich charcoal-slate upper, deep shadow lower)
      const skyBase = 0.14 + 0.18 * upFactor;
      let r = skyBase * 0.96;
      let g = skyBase * 1.0;
      let b = skyBase * 1.08;

      // 1. Broad overhead studio canopy softbox (cup lid & top barrel spine)
      const overhead = gauss(theta - 0.36, 0.36) * 2.55;
      r += overhead * 0.98;
      g += overhead * 1.0;
      b += overhead * 1.04;

      // 2. Primary front-left vertical softbox ribbon (smooth left-cup & barrel sheen)
      const frontLeft =
        gauss(angDist(phi, -0.78), 0.34) * gauss(theta - 1.38, 0.72) * 3.1;
      r += frontLeft * 0.98;
      g += frontLeft * 1.0;
      b += frontLeft * 1.03;

      // 3. Secondary bright vertical studio strip on front-right (iconic specular band on cup)
      const frontRightStrip =
        gauss(angDist(phi, 0.38), 0.17) * gauss(theta - 1.4, 0.76) * 4.4;
      r += frontRightStrip * 1.0;
      g += frontRightStrip * 1.01;
      b += frontRightStrip * 1.04;

      // 4. Right studio key bounce (illuminates grip bevels, collar flutes, trigger edge & rotated #about view)
      const rightSideKey =
        gauss(angDist(phi, 1.35), 0.36) * gauss(theta - 1.42, 0.7) * 2.65;
      r += rightSideKey * 0.98;
      g += rightSideKey * 1.0;
      b += rightSideKey * 1.05;

      // 5. Balanced rear silver bounce (keeps rotated #about gun face bright brushed silver)
      const rearSilver =
        gauss(angDist(phi, Math.PI), 0.58) * gauss(theta - 1.32, 0.65) * 1.95;
      r += rearSilver * 0.96;
      g += rearSilver * 0.99;
      b += rearSilver * 1.04;

      // 6. Intentional studio negative-fill shadow band between front softboxes
      const negFill =
        gauss(angDist(phi, -0.14), 0.24) * gauss(theta - 1.5, 0.75);
      const negAtten = 1.0 - 0.74 * negFill;
      r *= negAtten;
      g *= negAtten;
      b *= negAtten;

      // 7. Narrow cool-blue studio rim strips kissing outer silhouettes only
      const rimBlueR =
        gauss(angDist(phi, 2.24), 0.16) * gauss(theta - 1.52, 0.68) * 2.45;
      const rimBlueL =
        gauss(angDist(phi, -2.2), 0.16) * gauss(theta - 1.52, 0.68) * 2.15;
      const rimBlue = rimBlueR + rimBlueL;
      r += rimBlue * 0.18;
      g += rimBlue * 0.52;
      b += rimBlue * 1.25;

      // 8. Studio floor negative-fill falloff below horizon
      const floorDarken = 1.0 - 0.72 * Math.max(0, (theta - Math.PI * 0.58) / (Math.PI * 0.42));
      r *= floorDarken;
      g *= floorDarken;
      b *= floorDarken;

      const idx = (y * width + x) * 4;
      data[idx] = toHalf(r);
      data[idx + 1] = toHalf(g);
      data[idx + 2] = toHalf(b);
      data[idx + 3] = toHalf(1.0);
    }
  }

  const equirectTex = new THREE.DataTexture(
    data,
    width,
    height,
    THREE.RGBAFormat,
    THREE.HalfFloatType
  );
  equirectTex.mapping = THREE.EquirectangularReflectionMapping;
  equirectTex.minFilter = THREE.LinearFilter;
  equirectTex.magFilter = THREE.LinearFilter;
  equirectTex.needsUpdate = true;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(equirectTex);
  equirectTex.dispose();
  pmrem.dispose();
  return envRT;
}

/**
 * Adds gentle pillow-crowned curvature and clean planar UVs across an extruded
 * mesh (such as the handle grip) so flat faces become organically machined aluminum
 * that catches smooth studio lighting gradients instead of flat slabs.
 */
function sculptExtrudedGripGeometry(geometry, crownDepth = 0.022) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const cx = (box.min.x + box.max.x) * 0.5;
  const halfW = Math.max(0.05, (box.max.x - box.min.x) * 0.5);
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = Math.max(-1, Math.min(1, (x - cx) / halfW));
    const pillow = Math.cos(nx * Math.PI * 0.45);
    const signZ = z >= 0 ? 1 : -1;
    pos.setZ(i, z + signZ * crownDepth * Math.max(0, pillow));
    if (uv) {
      uv.setXY(i, (x - box.min.x) * 1.15, (y - box.min.y) * 1.15);
    }
  }

  pos.needsUpdate = true;
  if (uv) uv.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds the 3D HVLP Spray Gun with photorealistic studio stainless cup,
 * sculpted brushed aluminum body/grip, seamless champagne-nickel retaining collar,
 * satin brass nozzle, smoked reflective gunmetal trigger, and steel-braided hose.
 */
function createHvlpSprayGun(maps) {
  const gunRoot = new THREE.Group();

  // 1. Machined Brushed Silver Aluminum (Barrel, Frame, Sculpted Grip)
  const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd6dce5,
    map: maps.grip.colorMap,
    metalness: 1.0,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0045,
    clearcoat: 0.08,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.28,
  });

  // 2. Crisp Studio-Polished Brushed Stainless Steel Cup & Lid
  const brushedStainlessCupMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6ebf2,
    map: maps.cup.colorMap,
    metalness: 1.0,
    roughness: 0.16,
    roughnessMap: maps.cup.roughnessMap,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.0038,
    clearcoat: 0.12,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.38,
  });

  // 3. Machined Satin Chrome & Hardware (Bail, Rim, Hex Fittings, Screw Pin)
  const polishedChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef2f7,
    metalness: 1.0,
    roughness: 0.09,
    clearcoat: 0.18,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.42,
  });

  // 3b. Warm Champagne-Nickel Knurled Retaining Collar
  const flutedNickelMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4cfc4,
    map: maps.grip.colorMap,
    metalness: 1.0,
    roughness: 0.16,
    roughnessMap: maps.grip.roughnessMap,
    envMapIntensity: 1.36,
  });

  const flutedValleyMat = new THREE.MeshPhysicalMaterial({
    color: 0x7b7972,
    metalness: 0.96,
    roughness: 0.28,
    envMapIntensity: 1.15,
  });

  // 4. Smoked Dark Gunmetal Trigger & Regulator Knobs (high metalness catches rim highlights)
  const darkGunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x5c6473,
    metalness: 1.0,
    roughness: 0.17,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0022,
    clearcoat: 0.22,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.48,
  });

  // 5. Satin Machined Champagne-Brass Nozzle Tip & Twin Horns
  const machinedBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcab580,
    map: maps.grip.colorMap,
    metalness: 1.0,
    roughness: 0.18,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0025,
    clearcoat: 0.08,
    envMapIntensity: 1.36,
  });

  // 6. Dark Anodized Orifices & Steel-Braided Pneumatic Hose
  const darkOrificeMat = new THREE.MeshStandardMaterial({
    color: 0x10141c,
    metalness: 0.45,
    roughness: 0.55,
    envMapIntensity: 0.7,
  });

  const pneumaticHoseMat = new THREE.MeshPhysicalMaterial({
    color: 0x454d5c,
    map: maps.cup.colorMap,
    metalness: 0.86,
    roughness: 0.3,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.01,
    clearcoat: 0.16,
    envMapIntensity: 1.25,
  });

  // 1. UPPER BARREL & HEAD ASSEMBLY
  const bodyGroup = new THREE.Group();
  gunRoot.add(bodyGroup);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.92, 96),
    brushedAluminumMat
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0.05, 0.18, 0);
  bodyGroup.add(barrel);

  const headBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.132, 0.24, 96),
    brushedAluminumMat
  );
  headBoss.rotation.z = Math.PI / 2;
  headBoss.position.set(0.46, 0.18, 0);
  bodyGroup.add(headBoss);

  const feedBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.125, 0.3, 64),
    brushedAluminumMat
  );
  feedBoss.position.set(0.28, 0.36, 0);
  feedBoss.rotation.z = -0.34;
  bodyGroup.add(feedBoss);

  const feedHex = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.08, 6),
    polishedChromeMat
  );
  feedHex.position.set(0.32, 0.48, 0);
  feedHex.rotation.z = -0.34;
  bodyGroup.add(feedHex);

  const frameBridgeShape = new THREE.Shape();
  frameBridgeShape.moveTo(-0.46, 0.05);
  frameBridgeShape.lineTo(0.26, 0.05);
  frameBridgeShape.lineTo(0.38, 0.2);
  frameBridgeShape.lineTo(-0.42, 0.22);
  frameBridgeShape.closePath();

  const frameBridgeGeo = sculptExtrudedGripGeometry(
    new THREE.ExtrudeGeometry(frameBridgeShape, {
      depth: 0.15,
      curveSegments: 24,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 6,
    }),
    0.012
  );
  const frameBridge = new THREE.Mesh(frameBridgeGeo, brushedAluminumMat);
  frameBridge.position.set(0, 0, -0.075);
  bodyGroup.add(frameBridge);

  // 2. CHAMPAGNE-NICKEL FLUTED COLLAR & SATIN BRASS HVLP NOZZLE
  const nozzleGroup = new THREE.Group();
  nozzleGroup.position.set(0.58, 0.18, 0);
  bodyGroup.add(nozzleGroup);

  const retainingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.165, 0.168, 96),
    flutedValleyMat
  );
  retainingRing.rotation.z = Math.PI / 2;
  retainingRing.position.set(0.06, 0, 0);
  nozzleGroup.add(retainingRing);

  for (let i = 0; i < 28; i++) {
    const angle = (i / 28) * Math.PI * 2;
    const flute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.148, 12),
      flutedNickelMat
    );
    flute.rotation.z = Math.PI / 2;
    flute.position.set(0.06, Math.cos(angle) * 0.169, Math.sin(angle) * 0.169);
    nozzleGroup.add(flute);
  }

  const retainingChamferProfile = [
    new THREE.Vector2(0.172, 0.0),
    new THREE.Vector2(0.168, 0.014),
    new THREE.Vector2(0.15, 0.03),
    new THREE.Vector2(0.146, 0.032),
  ];
  const retainingRimFront = new THREE.Mesh(
    new THREE.LatheGeometry(retainingChamferProfile, 96),
    flutedNickelMat
  );
  retainingRimFront.rotation.z = -Math.PI / 2;
  retainingRimFront.position.set(0.128, 0, 0);
  nozzleGroup.add(retainingRimFront);

  const capSeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.149, 0.149, 0.012, 96),
    flutedValleyMat
  );
  capSeam.rotation.z = Math.PI / 2;
  capSeam.position.set(0.142, 0, 0);
  nozzleGroup.add(capSeam);

  // Ordered bottom-to-top so LatheGeometry normals face cleanly outward
  const capPoints = [
    new THREE.Vector2(0.146, 0.0),
    new THREE.Vector2(0.144, 0.048),
    new THREE.Vector2(0.12, 0.088),
    new THREE.Vector2(0.075, 0.124),
    new THREE.Vector2(0.048, 0.132),
    new THREE.Vector2(0.0, 0.134),
  ];
  const brassCapDome = new THREE.Mesh(
    new THREE.LatheGeometry(capPoints, 96),
    machinedBrassMat
  );
  brassCapDome.rotation.z = -Math.PI / 2;
  brassCapDome.position.set(0.146, 0, 0);
  nozzleGroup.add(brassCapDome);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.044, 0.056),
      machinedBrassMat
    );
    horn.position.set(0.245, 0, side * 0.102);
    horn.rotation.y = side * -0.14;
    nozzleGroup.add(horn);

    [-0.012, 0.012].forEach((xOff) => {
      const hornOrifice = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.022, 16),
        darkOrificeMat
      );
      hornOrifice.rotation.x = Math.PI / 2;
      hornOrifice.position.set(0.275 + xOff, 0, side * 0.072);
      nozzleGroup.add(hornOrifice);
    });
  });

  const fluidNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.036, 0.09, 48),
    machinedBrassMat
  );
  fluidNozzle.rotation.z = -Math.PI / 2;
  fluidNozzle.position.set(0.265, 0, 0);
  nozzleGroup.add(fluidNozzle);

  const nozzleTipHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.02, 24),
    darkOrificeMat
  );
  nozzleTipHole.rotation.z = -Math.PI / 2;
  nozzleTipHole.position.set(0.31, 0, 0);
  nozzleGroup.add(nozzleTipHole);

  // 3. BRUSHED STAINLESS STEEL CUP & SEAMLESS BEVELED LID
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0.34, 0.52, 0);
  cupGroup.rotation.z = -0.34;
  gunRoot.add(cupGroup);

  const cupProfile = [
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.088, 0.06),
    new THREE.Vector2(0.18, 0.14),
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.32, 0.31),
    new THREE.Vector2(0.36, 0.42),
    new THREE.Vector2(0.388, 0.64),
    new THREE.Vector2(0.41, 0.88),
    new THREE.Vector2(0.425, 0.92),
    new THREE.Vector2(0.405, 0.93),
  ];
  const cupMesh = new THREE.Mesh(
    new THREE.LatheGeometry(cupProfile, 128),
    brushedStainlessCupMat
  );
  cupGroup.add(cupMesh);

  // Smooth high-segment Lathe lid with rounded shoulder (zero polygon facets)
  const lidProfile = [
    new THREE.Vector2(0.408, 0.916),
    new THREE.Vector2(0.436, 0.922),
    new THREE.Vector2(0.438, 0.946),
    new THREE.Vector2(0.426, 0.964),
    new THREE.Vector2(0.392, 0.974),
    new THREE.Vector2(0.376, 0.994),
    new THREE.Vector2(0.342, 1.004),
    new THREE.Vector2(0.0, 1.008),
  ];
  const cupLid = new THREE.Mesh(
    new THREE.LatheGeometry(lidProfile, 128),
    brushedStainlessCupMat
  );
  cupGroup.add(cupLid);

  const cupLidLip = new THREE.Mesh(
    new THREE.TorusGeometry(0.434, 0.008, 16, 128),
    polishedChromeMat
  );
  cupLidLip.rotation.x = Math.PI / 2;
  cupLidLip.position.set(0, 0.928, 0);
  cupGroup.add(cupLidLip);

  const bailLeft = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.14, 0.025),
    polishedChromeMat
  );
  bailLeft.position.set(0, 1.02, 0.43);
  cupGroup.add(bailLeft);

  const bailRight = bailLeft.clone();
  bailRight.position.z = -0.43;
  cupGroup.add(bailRight);

  const bailTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.055, 0.028, 0.9),
    polishedChromeMat
  );
  bailTop.position.set(0, 1.09, 0);
  cupGroup.add(bailTop);

  [-1, 1].forEach((s) => {
    const thumbNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.04, 20),
      polishedChromeMat
    );
    thumbNut.rotation.x = Math.PI / 2;
    thumbNut.position.set(0, 0.97, s * 0.455);
    cupGroup.add(thumbNut);
  });

  // 4. BRUSHED ALUMINUM GRIP, STAINLESS HARDWARE & ATTACHED PIPE
  const handleShape = new THREE.Shape();
  handleShape.moveTo(-0.34, 0.08);
  handleShape.lineTo(-0.12, 0.08);
  handleShape.quadraticCurveTo(-0.08, -0.14, -0.16, -0.26);
  handleShape.quadraticCurveTo(-0.04, -0.34, -0.17, -0.46);
  handleShape.quadraticCurveTo(-0.06, -0.56, -0.21, -0.68);
  handleShape.quadraticCurveTo(-0.12, -0.78, -0.25, -0.92);
  handleShape.lineTo(-0.46, -0.92);
  handleShape.quadraticCurveTo(-0.5, -0.46, -0.46, -0.14);
  handleShape.lineTo(-0.58, -0.06);
  handleShape.quadraticCurveTo(-0.52, 0.02, -0.44, 0.04);
  handleShape.closePath();

  const handleGeo = sculptExtrudedGripGeometry(
    new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.14,
      curveSegments: 32,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.024,
      bevelSegments: 10,
    }),
    0.02
  );
  const handleMesh = new THREE.Mesh(handleGeo, brushedAluminumMat);
  handleMesh.position.set(0, 0, -0.07);
  gunRoot.add(handleMesh);

  // Subtle countersunk brushed stainless fastener screw (matches photo reference)
  const gripPinRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.214, 32),
    flutedValleyMat
  );
  gripPinRecess.rotation.x = Math.PI / 2;
  gripPinRecess.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPinRecess);

  const gripPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.031, 0.222, 32),
    polishedChromeMat
  );
  gripPin.rotation.x = Math.PI / 2;
  gripPin.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPin);

  const gripPinSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.005, 0.226),
    flutedValleyMat
  );
  gripPinSlot.rotation.z = 0.58;
  gripPinSlot.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPinSlot);

  const inletNut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.078, 0.078, 0.1, 6),
    polishedChromeMat
  );
  inletNut.position.set(-0.36, -0.99, 0);
  inletNut.rotation.z = -0.12;
  gunRoot.add(inletNut);

  const swivelCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.056, 0.14, 24),
    brushedStainlessCupMat
  );
  swivelCollar.position.set(-0.375, -1.11, 0);
  swivelCollar.rotation.z = -0.12;
  gunRoot.add(swivelCollar);

  const hoseFerrule = new THREE.Mesh(
    new THREE.CylinderGeometry(0.058, 0.058, 0.09, 24),
    polishedChromeMat
  );
  hoseFerrule.position.set(-0.39, -1.22, 0);
  hoseFerrule.rotation.z = -0.1;
  gunRoot.add(hoseFerrule);

  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.39, -1.23, 0.0),
    new THREE.Vector3(-0.42, -1.52, 0.03),
    new THREE.Vector3(-0.56, -1.85, 0.1),
    new THREE.Vector3(-0.88, -2.18, 0.16),
    new THREE.Vector3(-1.35, -2.42, 0.12),
    new THREE.Vector3(-2.1, -2.62, 0.04),
  ]);
  const pipeGeo = new THREE.TubeGeometry(pipeCurve, 48, 0.046, 20, false);
  const pipeMesh = new THREE.Mesh(pipeGeo, pneumaticHoseMat);
  gunRoot.add(pipeMesh);

  for (let i = 1; i <= 7; i++) {
    const t = i * 0.055;
    const pt = pipeCurve.getPoint(t);
    const tangent = pipeCurve.getTangent(t);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.049, 0.008, 10, 24),
      polishedChromeMat
    );
    ring.position.copy(pt);
    ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
    gunRoot.add(ring);
  }

  // 5. DARK GUNMETAL TRIGGER & STAINLESS/GUNMETAL REGULATOR HARDWARE
  const triggerShape = new THREE.Shape();
  triggerShape.moveTo(0.06, 0.12);
  triggerShape.lineTo(0.12, 0.12);
  triggerShape.quadraticCurveTo(0.08, -0.26, 0.18, -0.58);
  triggerShape.quadraticCurveTo(0.13, -0.62, 0.08, -0.55);
  triggerShape.quadraticCurveTo(0.01, -0.25, 0.06, 0.12);

  const triggerMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(triggerShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 3,
    }),
    darkGunmetalMat
  );
  triggerMesh.position.set(0.04, 0.02, -0.0325);
  gunRoot.add(triggerMesh);

  const pivotScrew = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.21, 20),
    darkGunmetalMat
  );
  pivotScrew.rotation.x = Math.PI / 2;
  pivotScrew.position.set(0.13, 0.13, 0);
  gunRoot.add(pivotScrew);

  const fluidShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.28, 24),
    polishedChromeMat
  );
  fluidShaft.rotation.z = Math.PI / 2;
  fluidShaft.position.set(-0.49, 0.18, 0);
  gunRoot.add(fluidShaft);

  const fluidKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.075, 0.11, 28),
    darkGunmetalMat
  );
  fluidKnob.rotation.z = Math.PI / 2;
  fluidKnob.position.set(-0.62, 0.18, 0);
  gunRoot.add(fluidKnob);

  const fanShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.22, 20),
    polishedChromeMat
  );
  fanShaft.rotation.z = Math.PI / 2;
  fanShaft.position.set(-0.45, 0.05, 0);
  gunRoot.add(fanShaft);

  const fanKnob = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.08, 24),
    darkGunmetalMat
  );
  fanKnob.rotation.z = Math.PI / 2;
  fanKnob.position.set(-0.56, 0.05, 0);
  gunRoot.add(fanKnob);

  [-1, 1].forEach((side) => {
    const sideKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 0.07, 24),
      polishedChromeMat
    );
    sideKnob.rotation.x = Math.PI / 2;
    sideKnob.position.set(0.32, 0.06, side * 0.125);
    gunRoot.add(sideKnob);
  });

  gunRoot.position.set(-0.08, -0.1, 0);
  gunRoot.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  const pivotWrapper = new THREE.Group();
  pivotWrapper.add(gunRoot);

  return { pivotWrapper };
}

function attachPhotorealStudioLights(scene) {
  // Minimal direct lighting so HDRI equirectangular studio reflections sculpt bare metal
  const ambient = new THREE.AmbientLight(0xdce3ef, 0.16);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 0.95);
  keyLight.position.set(-2.8, 4.0, 5.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.camera.near = 1.0;
  keyLight.shadow.camera.far = 16.0;
  keyLight.shadow.camera.left = -2.6;
  keyLight.shadow.camera.right = 2.6;
  keyLight.shadow.camera.top = 2.8;
  keyLight.shadow.camera.bottom = -2.8;
  scene.add(keyLight);

  const neutralFill = new THREE.DirectionalLight(0xe6ecf5, 0.65);
  neutralFill.position.set(3.2, 1.2, 5.6);
  scene.add(neutralFill);

  const leftBlueRim = new THREE.PointLight(0x4d7cff, 1.75, 13);
  leftBlueRim.position.set(-3.4, 1.8, -2.4);
  scene.add(leftBlueRim);

  const rightBlueRim = new THREE.PointLight(0x4d7cff, 1.9, 13);
  rightBlueRim.position.set(3.4, -0.3, -2.3);
  scene.add(rightBlueRim);

  const topBackRim = new THREE.DirectionalLight(0xf1f5fa, 0.85);
  topBackRim.position.set(0.4, 3.6, -4.4);
  scene.add(topBackRim);
}

/**
 * Unified 3D HVLP Spray Gun Stage across ALL screen sizes (mobile, tablet, desktop).
 * Layout, typography, and scroll-stop choreography remain completely unchanged.
 */
export function SprayGun3DStage({ scrollProgressRef }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = 0;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 800;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    camera.position.set(0, 0.05, 5.55);

    const maps = createBrushedMetalMaps();
    const envRT = createPhotorealStudioEnv(renderer);
    const scene = new THREE.Scene();
    scene.environment = envRT.texture;
    attachPhotorealStudioLights(scene);

    const gun = createHvlpSprayGun(maps);
    scene.add(gun.pivotWrapper);

    let lastObsW = width;
    let lastObsH = height;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(240, Math.floor(entry.contentRect.height));
        if (w === lastObsW && h === lastObsH) continue;
        lastObsW = w;
        lastObsH = h;
        requestAnimationFrame(() => {
          if (disposed) return;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        });
      }
    });
    resizeObserver.observe(container);

    let smoothP = Math.min(1, Math.max(0, scrollProgressRef.current || 0));

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const targetP = Math.max(0, Math.min(1, scrollProgressRef.current || 0));
      smoothP += (targetP - smoothP) * 0.11;
      const ease = smoothP * smoothP * (3 - 2 * smoothP);

      const vw = window.innerWidth;
      const aspect = camera.aspect || 1.6;
      const worldHalfW = 1.693 * aspect;

      if (vw < 640) {
        // Mobile only: bold lower-right Hero gun, bottom ~30% of body + entire pipe clipped behind white strip
        const mobileScale = Math.min(0.72, worldHalfW * 0.84);
        const mobileX = worldHalfW * 0.62;
        const mobileY = -1.66 + mobileScale * 0.68;
        gun.pivotWrapper.position.set(mobileX, mobileY, 0.18);
        gun.pivotWrapper.rotation.set(0.08, -2.42, 0.04);
        gun.pivotWrapper.scale.setScalar(mobileScale);
        renderer.render(scene, camera);
        return;
      }

      let heroScale = 1.06;
      let aboutScale = 0.92;
      let heroY = -0.42;
      let aboutY = -0.02;
      let aboutX = 1.22;

      if (vw < 1024) {
        heroScale = 0.68;
        aboutScale = 0.66;
        heroY = -0.44;
        aboutY = -0.18;
        aboutX = worldHalfW * 0.53;
      }

      const posX = THREE.MathUtils.lerp(0.0, aboutX, ease);
      const posY = THREE.MathUtils.lerp(heroY, aboutY, ease);
      const posZ = THREE.MathUtils.lerp(0.18, 0.22, ease);
      const scale = THREE.MathUtils.lerp(heroScale, aboutScale, ease);

      const rotY = THREE.MathUtils.lerp(-2.36, -0.52, ease);
      const rotX = THREE.MathUtils.lerp(0.08, 0.12, ease);
      const rotZ = THREE.MathUtils.lerp(0.04, 0.04, ease);

      gun.pivotWrapper.position.set(posX, posY, posZ);
      gun.pivotWrapper.rotation.set(rotX, rotY, rotZ);
      gun.pivotWrapper.scale.setScalar(scale);

      renderer.render(scene, camera);
    }

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      Object.values(maps).forEach((set) => {
        set.colorMap.dispose();
        set.bumpMap.dispose();
        set.roughnessMap.dispose();
      });
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="max-sm:absolute max-sm:top-0 max-sm:inset-x-0 max-sm:h-[calc(100svh-44px)] sm:sticky sm:top-0 sm:h-[100svh] w-full pointer-events-none overflow-hidden">
      <div
        ref={containerRef}
        className="relative w-full h-full"
        aria-hidden="true"
      />
    </div>
  );
}
