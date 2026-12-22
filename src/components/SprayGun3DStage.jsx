import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { JDM_LOGO_SHAPES } from '../data/jdmLogoContours';

/**
 * Generates high-resolution repeating anisotropic brushed-metal albedo, bump,
 * and roughness maps so cylindrical cups and sculpted machined grips both
 * reflect crisp specular studio bands cut with ultra-fine brushed steel grain.
 */
function createBrushedTextureSet(repeatX, repeatY, seedOffset = 0, maxAnisotropy = 16) {
  const size = 2048;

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

  // Dense crisp horizontal brushed steel hairlines (2K ultra-fine micro-grain)
  for (let i = 0; i < 16000; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 120 + rand() * 680;
    const isLight = rand() > 0.46;
    const alpha = 0.045 + rand() * 0.13;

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
    tex.anisotropy = maxAnisotropy;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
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

function createBrushedMetalMaps(maxAnisotropy = 16) {
  return {
    cup: createBrushedTextureSet(3.2, 2.8, 0, maxAnisotropy),
    grip: createBrushedTextureSet(1.6, 1.6, 17, maxAnisotropy),
  };
}

/**
 * Generates a continuous HDR HalfFloat Equirectangular studio photography dome
 * matching Three.js equirectUv(dir) coordinates (v=0 nadir floor, v=1 zenith ceiling,
 * phi = atan(dir.z, dir.x), so +Z camera-front is phi = +PI/2).
 * Mostly dark charcoal studio (0.05–0.12) with focused specular softboxes creates
 * genuine heavy stainless/aluminum contrast with zero blown-out white wash.
 */
function createPhotorealStudioEnv(renderer) {
  const width = 1536;
  const height = 768;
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
    // v = 0 is bottom (-Y floor), v = 1 is top (+Y ceiling) in Three.js DataTexture
    const v = (y + 0.5) / height;
    const dirY = Math.sin((v - 0.5) * Math.PI);
    const upFactor = Math.max(0, dirY);
    const downFactor = Math.max(0, -dirY);

    for (let x = 0; x < width; x++) {
      const u = (x + 0.5) / width;
      const phi = (u - 0.5) * Math.PI * 2;

      // Dark studio room base (keeps ~70% of metal curves rich charcoal-silver)
      const roomBase = 0.055 + 0.075 * upFactor;
      let r = roomBase * 0.94;
      let g = roomBase * 0.98;
      let b = roomBase * 1.08;

      // 1. Overhead studio softbox (catches cup lid chamfer & top barrel spine)
      const overhead = gauss(dirY - 0.86, 0.24) * 2.1;
      r += overhead * 0.97;
      g += overhead * 1.0;
      b += overhead * 1.04;

      // 2. Front-left crisp studio strip (left highlight ribbon on stainless cup & brass cap)
      const frontLeftStrip =
        gauss(angDist(phi, 2.28), 0.22) * gauss(dirY - 0.16, 0.52) * 2.35;
      r += frontLeftStrip * 0.98;
      g += frontLeftStrip * 1.0;
      b += frontLeftStrip * 1.03;

      // 3. Front-right vertical softbox ribbon (smooth bright stainless reflection on cup right)
      const frontRightRibbon =
        gauss(angDist(phi, 0.96), 0.2) * gauss(dirY - 0.12, 0.54) * 2.75;
      r += frontRightRibbon * 0.99;
      g += frontRightRibbon * 1.0;
      b += frontRightRibbon * 1.04;

      // 4. Right side kicker (traces barrel/handle bevels & illuminates trigger edge)
      const rightKicker =
        gauss(angDist(phi, 0.18), 0.24) * gauss(dirY - 0.08, 0.5) * 1.65;
      r += rightKicker * 0.96;
      g += rightKicker * 0.99;
      b += rightKicker * 1.05;

      // 5. Controlled rear silver bounce (keeps rotated #about gun brushed silver)
      const rearBounce =
        gauss(angDist(phi, -1.55), 0.45) * gauss(dirY - 0.22, 0.48) * 1.55;
      r += rearBounce * 0.95;
      g += rearBounce * 0.98;
      b += rearBounce * 1.04;

      // 6. Dark negative-fill gobo at front-center (phi ≈ 1.72) for authentic steel stripe contrast
      const negFill =
        gauss(angDist(phi, 1.74), 0.24) * gauss(dirY - 0.05, 0.6);
      const negAtten = 1.0 - 0.8 * negFill;
      r *= negAtten;
      g *= negAtten;
      b *= negAtten;

      // 7. Delicate cool-blue rim edge strips strictly along outer silhouettes
      const rimBlueR =
        gauss(angDist(phi, -0.32), 0.14) * gauss(dirY, 0.5) * 1.85;
      const rimBlueL =
        gauss(angDist(phi, -2.75), 0.15) * gauss(dirY, 0.5) * 1.75;
      const rimBlue = rimBlueR + rimBlueL;
      r += rimBlue * 0.16;
      g += rimBlue * 0.48;
      b += rimBlue * 1.2;

      // 8. Deep dark studio floor below horizon (ensures cup underside, barrel bottom & hose stay rich)
      const floorAtten = 1.0 - 0.78 * Math.min(1, downFactor * 1.6);
      r *= floorAtten;
      g *= floorAtten;
      b *= floorAtten;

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
 * Normalizes planar UVs on extruded parts (grip/frame) without deforming flat geometry.
 */
function normalizeExtrudedUVs(geometry, scale = 1.15) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const uv = geometry.attributes.uv;
  const pos = geometry.attributes.position;
  if (uv && pos) {
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(
        i,
        (pos.getX(i) - box.min.x) * scale,
        (pos.getY(i) - box.min.y) * scale
      );
    }
    uv.needsUpdate = true;
  }
  return geometry;
}

/**
 * Samples radius r(y) and slope dr/dy of a LatheGeometry Vector2 profile (x=r, y=height).
 */
function sampleLatheProfile(profile, y) {
  for (let i = 0; i < profile.length - 1; i++) {
    const p0 = profile[i];
    const p1 = profile[i + 1];
    const minY = Math.min(p0.y, p1.y);
    const maxY = Math.max(p0.y, p1.y);
    if (y >= minY && y <= maxY && Math.abs(p1.y - p0.y) > 1e-5) {
      const t = (y - p0.y) / (p1.y - p0.y);
      return {
        r: p0.x + t * (p1.x - p0.x),
        slope: (p1.x - p0.x) / (p1.y - p0.y),
      };
    }
  }
  const fallback = profile[Math.min(6, profile.length - 1)];
  return { r: fallback.x, slope: 0.1 };
}

/**
 * Resamples long straight polygon segments so wide bars bend smoothly onto the curved tank.
 */
function subdivideContour2D(pts, maxStep = 0.045) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / maxStep));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push([a[0] + dx * t, a[1] + dy * t]);
    }
  }
  return out;
}

/**
 * Splits any triangle wider than maxEdgeX in local X so broad cap faces wrap smoothly around the cup,
 * preserving ExtrudeGeometry material groups (0 = raised face cap, 1 = milled bevel/side walls).
 */
function subdivideGeometryForCylinder(nonIndexedGeo, maxEdgeX = 0.022) {
  const srcPos = nonIndexedGeo.attributes.position.array;
  const srcNrm = nonIndexedGeo.attributes.normal.array;
  const srcGroups =
    nonIndexedGeo.groups && nonIndexedGeo.groups.length > 0
      ? nonIndexedGeo.groups
      : [{ start: 0, count: nonIndexedGeo.attributes.position.count, materialIndex: 0 }];

  const allPos = [];
  const allNrm = [];
  const outGroups = [];

  for (const grp of srcGroups) {
    let pos = Array.from(srcPos.slice(grp.start * 3, (grp.start + grp.count) * 3));
    let nrm = Array.from(srcNrm.slice(grp.start * 3, (grp.start + grp.count) * 3));

    for (let pass = 0; pass < 3; pass++) {
      const nextPos = [];
      const nextNrm = [];
      let didSplit = false;

      for (let i = 0; i < pos.length; i += 9) {
        const ax = pos[i], ay = pos[i + 1], az = pos[i + 2];
        const bx = pos[i + 3], by = pos[i + 4], bz = pos[i + 5];
        const cx = pos[i + 6], cy = pos[i + 7], cz = pos[i + 8];

        const anx = nrm[i], any = nrm[i + 1], anz = nrm[i + 2];
        const bnx = nrm[i + 3], bny = nrm[i + 4], bnz = nrm[i + 5];
        const cnx = nrm[i + 6], cny = nrm[i + 7], cnz = nrm[i + 8];

        const dAB = Math.abs(ax - bx);
        const dBC = Math.abs(bx - cx);
        const dCA = Math.abs(cx - ax);
        const maxD = Math.max(dAB, dBC, dCA);

        if (maxD <= maxEdgeX) {
          nextPos.push(ax, ay, az, bx, by, bz, cx, cy, cz);
          nextNrm.push(anx, any, anz, bnx, bny, bnz, cnx, cny, cnz);
          continue;
        }

        didSplit = true;
        if (maxD === dAB) {
          const mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, mz = (az + bz) * 0.5;
          const mnx = (anx + bnx) * 0.5, mny = (any + bny) * 0.5, mnz = (anz + bnz) * 0.5;
          nextPos.push(ax, ay, az, mx, my, mz, cx, cy, cz, mx, my, mz, bx, by, bz, cx, cy, cz);
          nextNrm.push(anx, any, anz, mnx, mny, mnz, cnx, cny, cnz, mnx, mny, mnz, bnx, bny, bnz, cnx, cny, cnz);
        } else if (maxD === dBC) {
          const mx = (bx + cx) * 0.5, my = (by + cy) * 0.5, mz = (bz + cz) * 0.5;
          const mnx = (bnx + cnx) * 0.5, mny = (bny + cny) * 0.5, mnz = (bnz + cnz) * 0.5;
          nextPos.push(ax, ay, az, bx, by, bz, mx, my, mz, ax, ay, az, mx, my, mz, cx, cy, cz);
          nextNrm.push(anx, any, anz, bnx, bny, bnz, mnx, mny, mnz, anx, any, anz, mnx, mny, mnz, cnx, cny, cnz);
        } else {
          const mx = (cx + ax) * 0.5, my = (cy + ay) * 0.5, mz = (cz + az) * 0.5;
          const mnx = (cnx + anx) * 0.5, mny = (cny + any) * 0.5, mnz = (cnz + anz) * 0.5;
          nextPos.push(ax, ay, az, bx, by, bz, mx, my, mz, mx, my, mz, bx, by, bz, cx, cy, cz);
          nextNrm.push(anx, any, anz, bnx, bny, bnz, mnx, mny, mnz, mnx, mny, mnz, bnx, bny, bnz, cnx, cny, cnz);
        }
      }

      pos = nextPos;
      nrm = nextNrm;
      if (!didSplit) break;
    }

    const startVert = allPos.length / 3;
    const vertCount = pos.length / 3;
    for (let i = 0; i < pos.length; i++) {
      allPos.push(pos[i]);
      allNrm.push(nrm[i]);
    }
    if (vertCount > 0) {
      outGroups.push({ start: startVert, count: vertCount, materialIndex: grp.materialIndex });
    }
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(allPos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(allNrm, 3));
  const uvArr = new Float32Array((allPos.length / 3) * 2);
  for (let i = 0, u = 0; i < allPos.length; i += 3, u += 2) {
    uvArr[u] = allPos[i] * 0.5 + 0.5;
    uvArr[u + 1] = allPos[i + 1] * 0.5 + 0.5;
  }
  out.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
  outGroups.forEach((g) => out.addGroup(g.start, g.count, g.materialIndex));
  return out;
}

/**
 * Builds an elevated, beveled 3D metallic JDM logo relief bent directly onto the tapered paint tank.
 */
function buildCurvedCupLogoGeometry(cupProfile, centerTheta, options = {}) {
  const {
    yCenter = 0.65,
    halfWidth = 0.132,
    halfHeight = 0.114,
    depth = 0.013,
    bevelThickness = 0.004,
    bevelSize = 0.0022,
  } = options;

  const shapes = JDM_LOGO_SHAPES.map(({ outer, holes }) => {
    const oPts = subdivideContour2D(outer, 0.025);
    const shape = new THREE.Shape();
    oPts.forEach(([x, y], idx) => {
      if (idx === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
    shape.closePath();

    holes.forEach((holePts) => {
      const hPts = subdivideContour2D(holePts, 0.025);
      const path = new THREE.Path();
      hPts.forEach(([x, y], idx) => {
        if (idx === 0) path.moveTo(x, y);
        else path.lineTo(x, y);
      });
      path.closePath();
      shape.holes.push(path);
    });

    return shape;
  });

  const rawGeo = new THREE.ExtrudeGeometry(shapes, {
    depth: 1,
    bevelEnabled: true,
    bevelThickness: bevelThickness / depth,
    bevelSize: bevelSize / halfWidth,
    bevelSegments: 5,
    curveSegments: 14,
  });

  const nonIdx = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
  const subGeo = subdivideGeometryForCylinder(nonIdx, 0.016);
  rawGeo.dispose();
  if (nonIdx !== rawGeo) nonIdx.dispose();

  const posAttr = subGeo.attributes.position;
  const nrmAttr = subGeo.attributes.normal;

  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i);
    const ly = posAttr.getY(i);
    const lz = posAttr.getZ(i) * depth;

    const wyBase = yCenter + ly * halfHeight;
    const { r: baseR, slope } = sampleLatheProfile(cupProfile, wyBase);
    const slopeTilt = Math.atan(slope);

    // Embed back edge (-0.002) inside the cup wall for a seamless flush cast/carved base
    const radialOffset = lz - 0.002;
    const theta = centerTheta + (lx * halfWidth) / baseR;
    const r = baseR + radialOffset * Math.cos(slopeTilt);
    const wy = wyBase - radialOffset * Math.sin(slopeTilt);

    posAttr.setXYZ(i, r * Math.cos(theta), wy, -r * Math.sin(theta));

    const nx0 = nrmAttr.getX(i);
    const ny0 = nrmAttr.getY(i);
    const nz0 = nrmAttr.getZ(i);

    const ny1 = ny0 * Math.cos(slopeTilt) - nz0 * Math.sin(slopeTilt);
    const nz1 = ny0 * Math.sin(slopeTilt) + nz0 * Math.cos(slopeTilt);

    const wxN = nz1 * Math.cos(theta) - nx0 * Math.sin(theta);
    const wzN = -nz1 * Math.sin(theta) - nx0 * Math.cos(theta);
    const len = Math.hypot(wxN, ny1, wzN) || 1;
    nrmAttr.setXYZ(i, wxN / len, ny1 / len, wzN / len);
  }

  posAttr.needsUpdate = true;
  nrmAttr.needsUpdate = true;
  subGeo.computeBoundingSphere();
  return subGeo;
}

/**
 * Builds the 3D HVLP Spray Gun with photorealistic studio stainless cup,
 * machined brushed aluminum body/grip, seamless champagne-nickel retaining collar,
 * satin brass nozzle, smoked reflective gunmetal trigger, and dark braided hose.
 */
function createHvlpSprayGun(maps) {
  const gunRoot = new THREE.Group();

  // 1. Machined Brushed Silver Aluminum (Barrel, Frame, Grip)
  const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xc2cad6,
    map: maps.grip.colorMap,
    metalness: 0.94,
    roughness: 0.28,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0045,
    envMapIntensity: 1.15,
  });

  // 2. Brushed Stainless Steel Cup & Stepped Lid
  const brushedStainlessCupMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfd6e0,
    map: maps.cup.colorMap,
    metalness: 0.96,
    roughness: 0.22,
    roughnessMap: maps.cup.roughnessMap,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.0028,
    envMapIntensity: 1.22,
  });

  // 2b. Two-Tone CNC Machined Relief Materials: Smooth Platinum-Steel Top + Dark Milled Chamfer Walls
  const carvedTopMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fc,
    metalness: 0.96,
    roughness: 0.15,
    clearcoat: 0.35,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.4,
  });

  const carvedEdgeMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a2232,
    metalness: 0.88,
    roughness: 0.3,
    envMapIntensity: 0.8,
  });

  // 3. Machined Satin Chrome & Hardware (Bail, Rim, Hex Fittings, Screw Pin)
  const polishedChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    metalness: 0.98,
    roughness: 0.11,
    envMapIntensity: 1.28,
  });

  // 3b. Warm Champagne-Nickel Knurled Retaining Collar
  const flutedNickelMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8c2b6,
    map: maps.grip.colorMap,
    metalness: 0.96,
    roughness: 0.21,
    roughnessMap: maps.grip.roughnessMap,
    envMapIntensity: 1.2,
  });

  const flutedValleyMat = new THREE.MeshPhysicalMaterial({
    color: 0x62605a,
    metalness: 0.92,
    roughness: 0.34,
    envMapIntensity: 1.0,
  });

  // 4. Smoked Dark Gunmetal Trigger & Regulator Knobs
  const darkGunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x3b424f,
    metalness: 0.93,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0022,
    envMapIntensity: 1.25,
  });

  // 5. Satin Machined Champagne-Brass Nozzle Tip & Twin Horns
  const machinedBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbda670,
    map: maps.grip.colorMap,
    metalness: 0.94,
    roughness: 0.22,
    roughnessMap: maps.grip.roughnessMap,
    bumpMap: maps.grip.bumpMap,
    bumpScale: 0.0025,
    envMapIntensity: 1.22,
  });

  // 6. Dark Anodized Orifices & Dark Pneumatic Hose
  const darkOrificeMat = new THREE.MeshStandardMaterial({
    color: 0x10141c,
    metalness: 0.45,
    roughness: 0.55,
    envMapIntensity: 0.6,
  });

  const pneumaticHoseMat = new THREE.MeshPhysicalMaterial({
    color: 0x1d232e,
    map: maps.cup.colorMap,
    metalness: 0.35,
    roughness: 0.46,
    bumpMap: maps.cup.bumpMap,
    bumpScale: 0.008,
    envMapIntensity: 0.9,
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

  const frameBridgeGeo = normalizeExtrudedUVs(
    new THREE.ExtrudeGeometry(frameBridgeShape, {
      depth: 0.15,
      curveSegments: 24,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 6,
    })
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
    new THREE.LatheGeometry(cupProfile, 256),
    brushedStainlessCupMat
  );
  cupGroup.add(cupMesh);

  // Compact elevated 3D CNC-machined JDM logo carvings on Hero & About camera-facing sides of the tank
  [Math.PI * 0.28, -Math.PI * 0.335].forEach((azimuth) => {
    const logoGeo = buildCurvedCupLogoGeometry(cupProfile, azimuth, {
      yCenter: 0.65,
      halfWidth: 0.132,
      halfHeight: 0.114,
      depth: 0.013,
      bevelThickness: 0.004,
      bevelSize: 0.0022,
    });
    const logoMesh = new THREE.Mesh(logoGeo, [carvedTopMat, carvedEdgeMat]);
    cupGroup.add(logoMesh);
  });

  // Crisp two-step machined flat-top stainless lid (256-segment ultra-smooth curve)
  const lidProfile = [
    new THREE.Vector2(0.408, 0.918),
    new THREE.Vector2(0.436, 0.922),
    new THREE.Vector2(0.436, 0.958),
    new THREE.Vector2(0.422, 0.968),
    new THREE.Vector2(0.39, 0.972),
    new THREE.Vector2(0.386, 0.996),
    new THREE.Vector2(0.365, 1.004),
    new THREE.Vector2(0.0, 1.005),
  ];
  const cupLid = new THREE.Mesh(
    new THREE.LatheGeometry(lidProfile, 256),
    brushedStainlessCupMat
  );
  cupGroup.add(cupLid);

  const cupLidLip = new THREE.Mesh(
    new THREE.TorusGeometry(0.434, 0.008, 24, 256),
    polishedChromeMat
  );
  cupLidLip.rotation.x = Math.PI / 2;
  cupLidLip.position.set(0, 0.924, 0);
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

  const handleGeo = normalizeExtrudedUVs(
    new THREE.ExtrudeGeometry(handleShape, {
      depth: 0.14,
      curveSegments: 32,
      bevelEnabled: true,
      bevelThickness: 0.026,
      bevelSize: 0.022,
      bevelSegments: 8,
    })
  );
  const handleMesh = new THREE.Mesh(handleGeo, brushedAluminumMat);
  handleMesh.position.set(0, 0, -0.07);
  gunRoot.add(handleMesh);

  // Flush countersunk brushed stainless fastener screw (clean on the ±0.096 grip surface)
  const gripPinRecess = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.194, 32),
    flutedValleyMat
  );
  gripPinRecess.rotation.x = Math.PI / 2;
  gripPinRecess.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPinRecess);

  const gripPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.031, 0.031, 0.2, 32),
    polishedChromeMat
  );
  gripPin.rotation.x = Math.PI / 2;
  gripPin.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPin);

  const gripPinSlot = new THREE.Mesh(
    new THREE.BoxGeometry(0.036, 0.005, 0.204),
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
    new THREE.Vector3(-0.42, -1.62, 0.03),
    new THREE.Vector3(-0.52, -2.14, 0.09),
    new THREE.Vector3(-0.74, -2.76, 0.14),
    new THREE.Vector3(-1.12, -3.48, 0.10),
    new THREE.Vector3(-1.72, -4.30, 0.03),
  ]);
  const pipeGeo = new THREE.TubeGeometry(pipeCurve, 64, 0.046, 20, false);
  const pipeMesh = new THREE.Mesh(pipeGeo, pneumaticHoseMat);
  gunRoot.add(pipeMesh);

  for (let i = 1; i <= 7; i++) {
    const t = i * 0.034;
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
  const ambient = new THREE.AmbientLight(0xdce3ef, 0.24);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(-2.6, 3.8, 5.8);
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

  const neutralFill = new THREE.DirectionalLight(0xe6ecf5, 0.8);
  neutralFill.position.set(3.2, 1.2, 5.6);
  scene.add(neutralFill);

  const leftBlueRim = new THREE.PointLight(0x4d7cff, 2.1, 13);
  leftBlueRim.position.set(-3.4, 1.8, -2.4);
  scene.add(leftBlueRim);

  const rightBlueRim = new THREE.PointLight(0x4d7cff, 2.3, 13);
  rightBlueRim.position.set(3.4, -0.3, -2.3);
  scene.add(rightBlueRim);

  const topBackRim = new THREE.DirectionalLight(0xf1f5fa, 0.95);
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
    const maxBufferDim = Math.min(4096, renderer.capabilities.maxTextureSize || 4096);
    const computeSafeDpr = (w, h) => {
      const baseDpr = window.devicePixelRatio || 1;
      const vpScale = window.visualViewport?.scale || 1;
      // Supersample at >= 2.75x (up to 4x on zoom / high-DPI) clamped to safe 4K GPU renderbuffer
      const desired = Math.max(2.75, baseDpr * Math.max(1.5, vpScale));
      return Math.max(
        1,
        Math.min(4, desired, maxBufferDim / Math.max(1, w), maxBufferDim / Math.max(1, h))
      );
    };

    const width = container.clientWidth || window.innerWidth || 1280;
    const height = container.clientHeight || window.innerHeight || 800;
    renderer.setPixelRatio(computeSafeDpr(width, height));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    camera.position.set(0, 0.05, 5.55);

    const maxAniso = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 16);
    const maps = createBrushedMetalMaps(maxAniso);
    const envRT = createPhotorealStudioEnv(renderer);
    const scene = new THREE.Scene();
    scene.environment = envRT.texture;
    attachPhotorealStudioLights(scene);

    const gun = createHvlpSprayGun(maps);
    scene.add(gun.pivotWrapper);

    let lastObsW = width;
    let lastObsH = height;
    let lastDpr = renderer.getPixelRatio();
    const syncRendererResolution = () => {
      if (disposed) return;
      const w = Math.max(200, Math.floor(container.clientWidth || lastObsW));
      const h = Math.max(240, Math.floor(container.clientHeight || lastObsH));
      const targetDpr = computeSafeDpr(w, h);
      if (w === lastObsW && h === lastObsH && Math.abs(targetDpr - lastDpr) < 0.05) return;
      lastObsW = w;
      lastObsH = h;
      lastDpr = targetDpr;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(targetDpr);
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(syncRendererResolution);
    });
    resizeObserver.observe(container);
    window.addEventListener('resize', syncRendererResolution, { passive: true });
    window.visualViewport?.addEventListener('resize', syncRendererResolution, { passive: true });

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
        // Mobile only: stays on Hero right side down to Hero's bottom edge while rotating
        // slowly on scroll from 3/4 profile (-2.42) and stopping cleanly at -1.94.
        const containerH = container.clientHeight || 800;
        const baseScale = containerH > 720 ? 0.82 : 0.78;
        const mobileScale = Math.min(baseScale, worldHalfW * 1.04);
        const mobileX = worldHalfW * 0.65;
        const mobileY = -1.53 + mobileScale * 0.72;

        const mP = Math.min(1, smoothP * 0.9);
        const mEase = mP * mP * (3 - 2 * mP);
        const mRotY = THREE.MathUtils.lerp(-2.42, -1.94, mEase);
        const mRotX = THREE.MathUtils.lerp(0.08, 0.125, mEase);
        const mRotZ = THREE.MathUtils.lerp(0.04, 0.018, mEase);

        gun.pivotWrapper.position.set(mobileX, mobileY, 0.18);
        gun.pivotWrapper.rotation.set(mRotX, mRotY, mRotZ);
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
        const tMed = (vw - 640) / (1024 - 640);
        heroScale = Math.min(THREE.MathUtils.lerp(0.86, 1.02, tMed), worldHalfW * 0.68);
        aboutScale = Math.min(THREE.MathUtils.lerp(0.76, 0.90, tMed), worldHalfW * 0.60);
        heroY = THREE.MathUtils.lerp(-0.34, -0.40, tMed);
        aboutY = THREE.MathUtils.lerp(-0.08, -0.02, tMed);
        aboutX = Math.min(1.18, worldHalfW * 0.50);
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
      window.removeEventListener('resize', syncRendererResolution);
      window.visualViewport?.removeEventListener('resize', syncRendererResolution);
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
    <div className="max-sm:absolute max-sm:top-0 max-sm:inset-x-0 max-sm:h-[100svh] sm:sticky sm:top-0 sm:h-[100svh] w-full pointer-events-none overflow-hidden">
      <div
        ref={containerRef}
        className="relative w-full h-full"
        aria-hidden="true"
      />
    </div>
  );
}
