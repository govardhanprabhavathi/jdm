import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates repeating anisotropic brushed-metal bump & roughness maps
 * for photorealistic brushed aluminum & stainless steel grain.
 */
function createBrushedMetalMaps() {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#909090';
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random brushed hairlines
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 2400; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 40 + rand() * 220;
    const lum = Math.floor(105 + rand() * 55);
    const alpha = 0.06 + rand() * 0.14;

    bCtx.strokeStyle = `rgba(${lum}, ${lum}, ${lum}, ${alpha.toFixed(3)})`;
    bCtx.lineWidth = 0.6 + rand() * 1.1;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + len, y);
    bCtx.stroke();

    const rLum = Math.floor(115 + rand() * 65);
    rCtx.strokeStyle = `rgba(${rLum}, ${rLum}, ${rLum}, ${(alpha * 1.1).toFixed(3)})`;
    rCtx.lineWidth = 0.7 + rand() * 1.1;
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + len, y);
    rCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 3);

  return { bumpMap, roughnessMap };
}

/**
 * Crisp studio reflection environment:
 * Neutral brushed-silver studio dome with soft white softboxes, dark contrast floor
 * for crisp specular separation, and subtle cool blue outer rim strips.
 */
function createPhotorealStudioEnv(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x525b6b);

  // Large overhead white studio softbox
  const topSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 7),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topSoftbox.position.set(-0.5, 6.4, 2.0);
  topSoftbox.rotation.x = Math.PI / 2.25;
  envScene.add(topSoftbox);

  // Crisp left studio key strip
  const leftSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 11),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc, side: THREE.DoubleSide })
  );
  leftSoftbox.position.set(-6.5, 1.4, 3.2);
  leftSoftbox.rotation.y = Math.PI / 2.8;
  envScene.add(leftSoftbox);

  // Soft neutral right fill strip
  const rightFillStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5.0, 10),
    new THREE.MeshBasicMaterial({ color: 0xd8e0ec, side: THREE.DoubleSide })
  );
  rightFillStrip.position.set(6.4, 0.8, 2.6);
  rightFillStrip.rotation.y = -Math.PI / 2.9;
  envScene.add(rightFillStrip);

  // Subtle cool-blue rear rim reflection strips (only kiss outer curved silhouettes)
  const rearLeftBlueRim = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 10),
    new THREE.MeshBasicMaterial({ color: 0x4b77ff, side: THREE.DoubleSide })
  );
  rearLeftBlueRim.position.set(-5.6, 0.5, -4.4);
  rearLeftBlueRim.rotation.y = Math.PI / 4.2;
  envScene.add(rearLeftBlueRim);

  const rearRightBlueRim = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 10),
    new THREE.MeshBasicMaterial({ color: 0x3b66f5, side: THREE.DoubleSide })
  );
  rearRightBlueRim.position.set(5.6, 0.4, -4.4);
  rearRightBlueRim.rotation.y = -Math.PI / 4.2;
  envScene.add(rearRightBlueRim);

  // Dark studio floor shadow band for rich metallic depth
  const darkFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 6),
    new THREE.MeshBasicMaterial({ color: 0x161c28, side: THREE.DoubleSide })
  );
  darkFloor.position.set(0, -5.2, 2.5);
  darkFloor.rotation.x = -Math.PI / 2.2;
  envScene.add(darkFloor);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return envRT;
}

/**
 * Builds the 3D HVLP Spray Gun with photorealistic brushed metallic silver
 * aluminum, chrome/stainless hardware, dark gunmetal trigger, brass nozzle,
 * and attached pneumatic pipe.
 */
function createHvlpSprayGun(maps) {
  const gunRoot = new THREE.Group();

  // 1. Brushed Metallic Silver Aluminum (Barrel, Frame, Grip)
  const brushedAluminumMat = new THREE.MeshPhysicalMaterial({
    color: 0xd0d6e0,
    metalness: 0.92,
    roughness: 0.34,
    roughnessMap: maps.roughnessMap,
    bumpMap: maps.bumpMap,
    bumpScale: 0.007,
    clearcoat: 0.16,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.38,
  });

  // 2. Brushed Stainless Steel Cup
  const brushedStainlessCupMat = new THREE.MeshPhysicalMaterial({
    color: 0xdde3ed,
    metalness: 0.95,
    roughness: 0.26,
    roughnessMap: maps.roughnessMap,
    bumpMap: maps.bumpMap,
    bumpScale: 0.0055,
    clearcoat: 0.22,
    clearcoatRoughness: 0.16,
    envMapIntensity: 1.46,
  });

  // 3. Polished Chrome & Stainless Steel Hardware (Lid, Bail, Retaining Ring, Knobs, Inlet)
  const polishedChromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5fa,
    metalness: 0.99,
    roughness: 0.09,
    clearcoat: 0.38,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.56,
  });

  // 4. Dark Gunmetal Trigger & Pivot Hardware
  const darkGunmetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x3f4654,
    metalness: 0.93,
    roughness: 0.24,
    roughnessMap: maps.roughnessMap,
    bumpMap: maps.bumpMap,
    bumpScale: 0.004,
    clearcoat: 0.32,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.48,
  });

  // 5. Machined Satin Brass Nozzle Tip & Twin Horns
  const machinedBrassMat = new THREE.MeshPhysicalMaterial({
    color: 0xcca454,
    metalness: 0.95,
    roughness: 0.21,
    roughnessMap: maps.roughnessMap,
    clearcoat: 0.24,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.44,
  });

  // 6. Dark Anodized Orifices & Pneumatic Hose
  const darkOrificeMat = new THREE.MeshStandardMaterial({
    color: 0x161b24,
    metalness: 0.65,
    roughness: 0.4,
    envMapIntensity: 0.9,
  });

  const pneumaticHoseMat = new THREE.MeshPhysicalMaterial({
    color: 0x252c3b,
    metalness: 0.38,
    roughness: 0.42,
    clearcoat: 0.28,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.15,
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
    new THREE.CylinderGeometry(0.172, 0.172, 0.17, 44),
    polishedChromeMat
  );
  retainingRing.rotation.z = Math.PI / 2;
  retainingRing.position.set(0.06, 0, 0);
  nozzleGroup.add(retainingRing);

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const flute = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.016, 0.02),
      brushedAluminumMat
    );
    flute.position.set(0.06, Math.cos(angle) * 0.172, Math.sin(angle) * 0.172);
    flute.rotation.x = angle;
    nozzleGroup.add(flute);
  }

  const capSeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.152, 0.02, 36),
    darkGunmetalMat
  );
  capSeam.rotation.z = Math.PI / 2;
  capSeam.position.set(0.135, 0, 0);
  nozzleGroup.add(capSeam);

  const capPoints = [
    new THREE.Vector2(0.0, 0.14),
    new THREE.Vector2(0.055, 0.138),
    new THREE.Vector2(0.115, 0.108),
    new THREE.Vector2(0.145, 0.055),
    new THREE.Vector2(0.148, 0.0),
  ];
  const brassCapDome = new THREE.Mesh(
    new THREE.LatheGeometry(capPoints, 44),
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
    new THREE.Vector2(0.26, 0.22),
    new THREE.Vector2(0.36, 0.42),
    new THREE.Vector2(0.41, 0.88),
    new THREE.Vector2(0.425, 0.92),
    new THREE.Vector2(0.405, 0.93),
  ];
  const cupMesh = new THREE.Mesh(
    new THREE.LatheGeometry(cupProfile, 60),
    brushedStainlessCupMat
  );
  cupGroup.add(cupMesh);

  const cupLid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.425, 0.435, 0.05, 60),
    polishedChromeMat
  );
  cupLid.position.set(0, 0.945, 0);
  cupGroup.add(cupLid);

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

  // Stainless steel fastener pin on grip
  const gripPin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.195, 24),
    polishedChromeMat
  );
  gripPin.rotation.x = Math.PI / 2;
  gripPin.position.set(-0.27, -0.46, 0);
  gunRoot.add(gripPin);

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
  const pivotWrapper = new THREE.Group();
  pivotWrapper.add(gunRoot);

  return { pivotWrapper };
}

function attachPhotorealStudioLights(scene) {
  // Neutral studio ambient so aluminum & stainless stay bright silver
  const ambient = new THREE.AmbientLight(0xeef2f7, 0.72);
  scene.add(ambient);

  // Crisp studio key light
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
  keyLight.position.set(-3.4, 4.6, 5.2);
  scene.add(keyLight);

  // Soft neutral right fill
  const neutralFill = new THREE.DirectionalLight(0xe2e8f0, 1.35);
  neutralFill.position.set(3.8, 1.4, 4.2);
  scene.add(neutralFill);

  // Subtle cool blue rim lights strictly at rear-side edges to trace curves naturally
  const leftBlueRim = new THREE.PointLight(0x3b6eff, 4.6, 13);
  leftBlueRim.position.set(-3.4, 1.8, -2.5);
  scene.add(leftBlueRim);

  const rightBlueRim = new THREE.PointLight(0x3b6eff, 4.0, 13);
  rightBlueRim.position.set(3.4, -0.4, -2.5);
  scene.add(rightBlueRim);

  // Crisp white top-back highlight edge
  const topBackRim = new THREE.DirectionalLight(0xffffff, 1.45);
  topBackRim.position.set(1.5, 4.2, -3.6);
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
    renderer.toneMappingExposure = 1.14;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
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
      maps.bumpMap.dispose();
      maps.roughnessMap.dispose();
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
