import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates high-resolution repeating anisotropic brushed-metal albedo, bump,
 * and roughness maps so cylindrical cups and machined flat grips both show
 * realistic fine brushed steel hairlines.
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

  // Fine brushed stainless albedo + controlled roughness range (0.58..0.95)
  cCtx.fillStyle = '#dde2ea';
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#b8b8b8';
  rCtx.fillRect(0, 0, size, size);

  let seed = 42 + seedOffset;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle broad lathe/machining tonal bands
  for (let band = 0; band < 72; band++) {
    const y = rand() * size;
    const h = 4 + rand() * 18;
    const bright = rand() > 0.5;
    cCtx.fillStyle = bright ? 'rgba(255,255,255,0.045)' : 'rgba(70,82,102,0.045)';
    cCtx.fillRect(0, y, size, h);
    rCtx.fillStyle = bright ? 'rgba(155,155,155,0.07)' : 'rgba(215,215,215,0.07)';
    rCtx.fillRect(0, y, size, h);
  }

  // Dense crisp horizontal brushed steel hairlines (wrapped seamlessly across edges)
  for (let i = 0; i < 6800; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 70 + rand() * 380;
    const isLight = rand() > 0.45;
    const alpha = 0.055 + rand() * 0.135;

    cCtx.strokeStyle = isLight
      ? `rgba(252, 254, 255, ${alpha.toFixed(3)})`
      : `rgba(98, 110, 128, ${(alpha * 0.9).toFixed(3)})`;
    cCtx.lineWidth = 0.5 + rand() * 1.0;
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

    const bLum = isLight ? Math.floor(150 + rand() * 75) : Math.floor(45 + rand() * 65);
    bCtx.strokeStyle = `rgba(${bLum}, ${bLum}, ${bLum}, ${(alpha * 1.0).toFixed(3)})`;
    bCtx.lineWidth = 0.55 + rand() * 0.95;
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

    const rLum = isLight ? Math.floor(145 + rand() * 55) : Math.floor(200 + rand() * 50);
    rCtx.strokeStyle = `rgba(${rLum}, ${rLum}, ${rLum}, ${(alpha * 1.1).toFixed(3)})`;
    rCtx.lineWidth = 0.6 + rand() * 1.0;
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
    cup: createBrushedTextureSet(3.6, 2.8, 0),
    grip: createBrushedTextureSet(1.5, 1.5, 17),
  };
}

/**
 * High-contrast studio photography reflection dome:
 * Deep charcoal-navy negative fill surround paired with crisp HDR studio softboxes
 * and narrow rear cool-blue edge strips for realistic specular ribbon separation.
 */
function createPhotorealStudioEnv(renderer) {
  const envScene = new THREE.Scene();
  // Deep charcoal-navy studio room so brushed silver reflects crisp contrasting ribbons
  envScene.background = new THREE.Color(0x161d2b);

  const addPanel = (w, h, color, pos, rot) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    );
    panel.position.set(pos[0], pos[1], pos[2]);
    panel.rotation.set(rot[0], rot[1], rot[2]);
    envScene.add(panel);
  };

  // Controlled overhead studio softbox (catches cup lid & barrel crown without white blowout)
  addPanel(
    7.5,
    4.2,
    new THREE.Color(1.45, 1.5, 1.6),
    [-0.5, 6.4, 2.6],
    [Math.PI / 2.25, 0, 0]
  );

  // Left-front vertical studio strip (bright silver vertical band on left side of cup & nozzle)
  addPanel(
    2.6,
    11,
    new THREE.Color(1.75, 1.82, 1.95),
    [-4.6, 1.2, 5.2],
    [0, 0.72, 0]
  );

  // Center-front broad brushed silver studio bounce (illuminates nozzle, collar & cup center-right)
  addPanel(
    2.3,
    10.5,
    new THREE.Color(1.9, 1.96, 2.1),
    [1.6, 1.1, 6.4],
    [0, -0.24, 0]
  );

  // Intentional dark negative-fill gobo between the two front softboxes (creates sleek dark stripe on cup)
  addPanel(
    1.5,
    11,
    new THREE.Color(0.05, 0.07, 0.12),
    [-1.4, 0.6, 6.3],
    [0, 0.22, 0]
  );

  // Right-side silver rim kicker (traces barrel/trigger/handle curves crisply)
  addPanel(
    2.2,
    10.5,
    new THREE.Color(1.45, 1.52, 1.65),
    [5.8, 0.8, 3.0],
    [0, -Math.PI / 2.7, 0]
  );

  // Soft neutral rear studio bounce so rotated #about gun face stays bright brushed silver
  addPanel(
    8.5,
    9.5,
    new THREE.Color(1.25, 1.32, 1.44),
    [0, 1.6, -5.8],
    [0, Math.PI, 0]
  );

  // Subtle cool blue studio rear-side rim strips hugging curved outer silhouettes
  addPanel(
    2.0,
    10.5,
    new THREE.Color(0.28, 0.62, 1.95),
    [5.4, 0.4, -4.0],
    [0, -Math.PI / 4.0, 0]
  );
  addPanel(
    1.8,
    10.5,
    new THREE.Color(0.25, 0.56, 1.8),
    [-5.4, 0.6, -4.1],
    [0, Math.PI / 4.1, 0]
  );

  // Dark studio floor shadow band
  addPanel(
    14,
    8,
    new THREE.Color(0.06, 0.08, 0.13),
    [0, -5.6, 2.2],
    [-Math.PI / 2.15, 0, 0]
  );

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.02);
  pmrem.dispose();
  return envRT;
}

/**
 * Builds the 3D HVLP Spray Gun with photorealistic anisotropic brushed stainless cup,
 * machined brushed aluminum body/grip, champagne-nickel fluted collar, satin brass
 * nozzle, smoked gunmetal trigger, and braided metallic hose collar.
 */
function createHvlpSprayGun(maps) {
  const gunRoot = new THREE.Group();

  // 1. Machined Brushed Silver Aluminum (Barrel, Frame, Grip)
  const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d6e0,
    map: maps.grip.colorMap,
    metalness: 0.94,
    roughness: 0.34,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0032,
    anisotropy: 0.55,
    clearcoat: 0.04,
    envMapIntensity: 1.38,
  });

  // 2. Anisotropic Brushed Stainless Steel Cup & Lid
  const brushedStainlessCupMat = new THREE.MeshPhysicalMaterial({
    color: 0xdce2ec,
    map: maps.cup.colorMap,
    metalness: 0.96,
    roughness: 0.27,
    roughnessMap: maps.cup.roughnessMap,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.0028,
    anisotropy: 0.58,
    clearcoat: 0.04,
    envMapIntensity: 1.42,
  });

  // 3. Machined Satin Chrome & Hardware (Bail, Collar Rim, Hex Fittings)
  const polishedChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xd5dce6,
    map: maps.grip.colorMap,
    metalness: 0.98,
    roughness: 0.18,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.002,
    anisotropy: 0.45,
    clearcoat: 0.1,
    envMapIntensity: 1.35,
  });

  // 3b. Warm Champagne-Nickel Knurled Collar & Flutes
  const flutedNickelMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfcac0,
    map: maps.grip.colorMap,
    metalness: 0.95,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    anisotropy: 0.5,
    envMapIntensity: 1.35,
  });

  const flutedValleyMat = new THREE.MeshStandardMaterial({
    color: 0x3b414c,
    metalness: 0.88,
    roughness: 0.4,
    envMapIntensity: 1.0,
  });

  // 4. Smoked Dark Gunmetal Trigger & Regulator Knobs
  const darkGunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x2b303a,
    metalness: 0.95,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.002,
    anisotropy: 0.45,
    clearcoat: 0.15,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.45,
  });

  // 5. Satin Machined Champagne-Brass Nozzle Tip & Twin Horns
  const machinedBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4b56a,
    map: maps.grip.colorMap,
    metalness: 0.94,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0022,
    anisotropy: 0.5,
    clearcoat: 0.06,
    envMapIntensity: 1.5,
  });

  // 6. Dark Anodized Orifices & Braided Metal/Dark Pneumatic Hose
  const darkOrificeMat = new THREE.MeshStandardMaterial({
    color: 0x0f131b,
    metalness: 0.5,
    roughness: 0.5,
    envMapIntensity: 0.7,
  });

  const pneumaticHoseMat = new THREE.MeshPhysicalMaterial({
    color: 0x303744,
    map: maps.cup.colorMap,
    metalness: 0.62,
    roughness: 0.36,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.012,
    clearcoat: 0.15,
    envMapIntensity: 1.25,
  });

  // 1. UPPER BARREL & HEAD ASSEMBLY
  const bodyGroup = new THREE.Group();
  gunRoot.add(bodyGroup);

  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.92, 40),
    brushedAluminumMat
  );
  barrel.rotation.z = Math.PI / 2;
  barrel.position.set(0.05, 0.18, 0);
  bodyGroup.add(barrel);

  const headBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.132, 0.24, 40),
    brushedAluminumMat
  );
  headBoss.rotation.z = Math.PI / 2;
  headBoss.position.set(0.46, 0.18, 0);
  bodyGroup.add(headBoss);

  const feedBoss = new THREE.Mesh(
    new THREE.CylinderGeometry(0.105, 0.125, 0.3, 32),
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

  const frameBridge = new THREE.Mesh(
    new THREE.ExtrudeGeometry(frameBridgeShape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 4,
    }),
    brushedAluminumMat
  );
  frameBridge.position.set(0, 0, -0.075);
  bodyGroup.add(frameBridge);

  // 2. CHROME RETAINING COLLAR & BRASS HVLP NOZZLE TIP
  const nozzleGroup = new THREE.Group();
  nozzleGroup.position.set(0.58, 0.18, 0);
  bodyGroup.add(nozzleGroup);

  const retainingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.162, 0.162, 0.168, 44),
    flutedValleyMat
  );
  retainingRing.rotation.z = Math.PI / 2;
  retainingRing.position.set(0.06, 0, 0);
  nozzleGroup.add(retainingRing);

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const flute = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.145, 10),
      flutedNickelMat
    );
    flute.rotation.z = Math.PI / 2;
    flute.position.set(0.06, Math.cos(angle) * 0.168, Math.sin(angle) * 0.168);
    nozzleGroup.add(flute);
  }

  const retainingRimFront = new THREE.Mesh(
    new THREE.TorusGeometry(0.164, 0.01, 12, 40),
    flutedNickelMat
  );
  retainingRimFront.rotation.y = Math.PI / 2;
  retainingRimFront.position.set(0.135, 0, 0);
  nozzleGroup.add(retainingRimFront);

  const capSeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.152, 0.02, 36),
    darkGunmetalMat
  );
  capSeam.rotation.z = Math.PI / 2;
  capSeam.position.set(0.135, 0, 0);
  nozzleGroup.add(capSeam);

  // Ordered bottom-to-top so LatheGeometry normals face cleanly outward
  const capPoints = [
    new THREE.Vector2(0.148, 0.0),
    new THREE.Vector2(0.145, 0.055),
    new THREE.Vector2(0.115, 0.108),
    new THREE.Vector2(0.055, 0.138),
    new THREE.Vector2(0.0, 0.14),
  ];
  const brassCapDome = new THREE.Mesh(
    new THREE.LatheGeometry(capPoints, 64),
    machinedBrassMat
  );
  brassCapDome.rotation.z = -Math.PI / 2;
  brassCapDome.position.set(0.14, 0, 0);
  nozzleGroup.add(brassCapDome);

  [-1, 1].forEach((side) => {
    const horn = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.044, 0.056),
      machinedBrassMat
    );
    horn.position.set(0.245, 0, side * 0.102);
    horn.rotation.y = side * -0.14;
    nozzleGroup.add(horn);

    const hornOrifice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.02, 12),
      darkOrificeMat
    );
    hornOrifice.rotation.x = Math.PI / 2;
    hornOrifice.position.set(0.275, 0, side * 0.072);
    nozzleGroup.add(hornOrifice);
  });

  const fluidNozzle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.036, 0.09, 24),
    machinedBrassMat
  );
  fluidNozzle.rotation.z = -Math.PI / 2;
  fluidNozzle.position.set(0.265, 0, 0);
  nozzleGroup.add(fluidNozzle);

  const nozzleTipHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.009, 0.009, 0.02, 12),
    darkOrificeMat
  );
  nozzleTipHole.rotation.z = -Math.PI / 2;
  nozzleTipHole.position.set(0.31, 0, 0);
  nozzleGroup.add(nozzleTipHole);

  // 3. BRUSHED STAINLESS STEEL CUP & CHROME BAIL HARDWARE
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

  const cupLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.425, 0.435, 0.05, 60),
    brushedStainlessCupMat
  );
  cupLid.position.set(0, 0.945, 0);
  cupGroup.add(cupLid);

  const cupLidLip = new THREE.Mesh(
    new THREE.TorusGeometry(0.426, 0.012, 12, 60),
    polishedChromeMat
  );
  cupLidLip.rotation.x = Math.PI / 2;
  cupLidLip.position.set(0, 0.922, 0);
  cupGroup.add(cupLidLip);

  const cupLidStep = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.39, 0.035, 60),
    brushedStainlessCupMat
  );
  cupLidStep.position.set(0, 0.985, 0);
  cupGroup.add(cupLidStep);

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

  const handleMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.022,
      bevelSegments: 5,
    }),
    brushedAluminumMat
  );
  handleMesh.position.set(0, 0, -0.07);
  gunRoot.add(handleMesh);

  // Stainless steel fastener pin with recessed dark chamfer & screw slot
  const gripPinRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, 0.184, 24),
    darkOrificeMat
  );
  gripPinRecess.rotation.x = Math.PI / 2;
  gripPinRecess.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPinRecess);

  const gripPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.195, 24),
    polishedChromeMat
  );
  gripPin.rotation.x = Math.PI / 2;
  gripPin.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPin);

  const gripPinSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.048, 0.01, 0.2),
    darkOrificeMat
  );
  gripPinSlot.rotation.z = 0.55;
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
  // Subtle ambient so brushed silver recesses keep deep metallic contrast
  const ambient = new THREE.AmbientLight(0xdce3ef, 0.36);
  scene.add(ambient);

  // Crisp studio key light with soft contact shadows
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.75);
  keyLight.position.set(-2.8, 3.8, 5.8);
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

  // Balanced neutral front-right fill (brings out brass nozzle & front cup highlights cleanly)
  const neutralFill = new THREE.DirectionalLight(0xe6ecf5, 1.05);
  neutralFill.position.set(3.2, 1.2, 5.6);
  scene.add(neutralFill);

  // Subtle cool blue rim lights strictly at rear-side edges to trace curves naturally
  const leftBlueRim = new THREE.PointLight(0x4d7cff, 2.2, 13);
  leftBlueRim.position.set(-3.4, 1.8, -2.4);
  scene.add(leftBlueRim);

  const rightBlueRim = new THREE.PointLight(0x4d7cff, 2.4, 13);
  rightBlueRim.position.set(3.4, -0.3, -2.3);
  scene.add(rightBlueRim);

  // Neutral rear fill so rotated #about gun stays silver instead of blue-tinted
  const topBackRim = new THREE.DirectionalLight(0xf1f5fa, 1.3);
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
        // Mobile only: full-screen Hero right-side gun, bottom ~30% of body + entire pipe clipped behind white strip
        const mobileScale = Math.min(0.70, worldHalfW * 0.72);
        const mobileX = worldHalfW * 0.56;
        const mobileY = -1.66 + mobileScale * 0.70;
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
