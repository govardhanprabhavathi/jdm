import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCcw, Sparkles, ShieldCheck } from 'lucide-react';

const GLASS_WIDTH = 3.2;
const GLASS_HEIGHT = 2.2;
const PAINT_CANVAS_W = 1024;
const PAINT_CANVAS_H = 704;

const ENTRY_HOLD_SEC = 0.45;
const SPRAY_DURATION_SEC = 4.1;

// Serpentine HVLP sweep waypoints in normalized [0..1] UV space (u: left->right, v: bottom->top)
// Covers the entire glass edge-to-edge including chamfered corners.
const SWEEP_WAYPOINTS = [
  [-0.08, 0.92],
  [1.08, 0.90],
  [1.08, 0.70],
  [-0.08, 0.68],
  [-0.08, 0.48],
  [1.08, 0.46],
  [1.08, 0.26],
  [-0.08, 0.24],
  [-0.08, 0.06],
  [1.08, 0.05],
];

const FROSTED_GLASS_VERT = /* glsl */ `
  varying vec4 vScreenPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec2 vPanelUV;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    vPanelUV = vec2((position.x + ${GLASS_WIDTH.toFixed(1)} * 0.5) / ${GLASS_WIDTH.toFixed(1)}, (position.y + ${GLASS_HEIGHT.toFixed(1)} * 0.5) / ${GLASS_HEIGHT.toFixed(1)});
    vec4 clipPos = projectionMatrix * viewMatrix * worldPos;
    vScreenPos = clipPos;
    gl_Position = clipPos;
  }
`;

const FROSTED_GLASS_FRAG = /* glsl */ `
  uniform sampler2D uBehindTex;
  uniform vec2 uResolution;
  uniform float uFrostRadius;
  uniform float uTime;

  varying vec4 vScreenPos;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;
  varying vec2 vPanelUV;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  void main() {
    vec2 screenUV = (vScreenPos.xy / vScreenPos.w) * 0.5 + 0.5;

    // Subtle refraction from glass normal (especially visible along chamfered bevel edges)
    vec3 n = normalize(vWorldNormal);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.0);

    // Fine frosted glass crystal micro-grain perturbation
    vec2 grainCoord = vPanelUV * vec2(420.0, 290.0);
    vec2 microNoise = (hash22(floor(grainCoord)) - 0.5) * 0.0085;
    vec2 refractOffset = n.xy * 0.018 + microNoise;

    vec2 texelSize = 1.0 / max(uResolution, vec2(1.0));
    vec2 baseUV = clamp(screenUV + refractOffset, vec2(0.002), vec2(0.998));

    // 16-tap rotated disc Poisson frosted blur
    vec4 blurred = vec4(0.0);
    float totalWeight = 0.0;
    float seedAngle = hash12(gl_FragCoord.xy) * 6.2831853;

    const int SAMPLES = 16;
    for (int i = 0; i < SAMPLES; i++) {
      float fi = float(i);
      float angle = seedAngle + fi * 2.3999632; // golden angle
      float radiusNorm = sqrt((fi + 0.5) / float(SAMPLES));
      vec2 offset = vec2(cos(angle), sin(angle)) * radiusNorm * uFrostRadius * texelSize;
      vec2 sampleUV = clamp(baseUV + offset, vec2(0.002), vec2(0.998));
      float w = 1.15 - 0.45 * radiusNorm;
      blurred += texture2D(uBehindTex, sampleUV) * w;
      totalWeight += w;
    }
    blurred /= totalWeight;

    // Frosted glass milky diffusion tint + subtle surface sparkle
    vec3 frostTint = vec3(0.86, 0.92, 0.98);
    vec3 glassColor = mix(blurred.rgb, frostTint, 0.14 + 0.10 * fresnel);

    // Subtle diagonal studio sheen across glass front
    float sheenBand = smoothstep(0.32, 0.0, abs((vPanelUV.x * 0.72 + vPanelUV.y * 0.45) - 0.62));
    glassColor += vec3(0.75, 0.90, 1.0) * sheenBand * 0.08;

    // Crisp rim highlight on chamfered bevels
    float bevelEdge = 1.0 - abs(n.z);
    glassColor += vec3(0.35, 0.75, 1.0) * (fresnel * 0.34 + bevelEdge * 0.38);

    // Micro-frost luminance shimmer
    float crystal = (hash12(floor(grainCoord * 1.4)) - 0.5) * 0.03;
    glassColor += crystal;

    gl_FragColor = vec4(glassColor, 0.96);
  }
`;

function samplePolyline(waypoints, t) {
  const clamped = Math.max(0, Math.min(1, t));
  const segCount = waypoints.length - 1;
  const scaled = clamped * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const [x0, y0] = waypoints[idx];
  const [x1, y1] = waypoints[idx + 1];
  return [x0 + (x1 - x0) * localT, y0 + (y1 - y0) * localT, x1 - x0, y1 - y0];
}

function getColorAtSweep(u, v, t) {
  // Multi-coat JDM aerospace spray palette: Navy base, Aero Blue streams, Precision Red turbine diagonal
  const diag = u * 0.75 + v * 0.55;
  if (Math.abs(diag - 0.76) < 0.11 || (t > 0.68 && t < 0.80 && v < 0.42)) {
    return { r: 227, g: 30, b: 36, accent: 'rgba(255, 95, 100, 0.5)' }; // Precision Red
  }
  if (Math.abs(diag - 0.54) < 0.16 || (u + v) % 0.45 < 0.22) {
    return { r: 0, g: 159, b: 227, accent: 'rgba(56, 189, 248, 0.55)' }; // Aero Blue
  }
  if (t > 0.85) {
    return { r: 14, g: 52, b: 96, accent: 'rgba(0, 159, 227, 0.42)' }; // Deep Metallic Navy finish
  }
  return { r: 11, g: 37, b: 69, accent: 'rgba(0, 159, 227, 0.45)' }; // JDM Navy
}

function stampSprayBurst(ctx, u, v, palette, radiusPx = 118, density = 1.0) {
  const cx = u * PAINT_CANVAS_W;
  const cy = (1 - v) * PAINT_CANVAS_H;

  // Soft dense radial airbrush core (ensures full smooth coverage)
  const grad = ctx.createRadialGradient(cx, cy, radiusPx * 0.08, cx, cy, radiusPx);
  grad.addColorStop(0, `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${0.52 * density})`);
  grad.addColorStop(0.42, `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${0.34 * density})`);
  grad.addColorStop(0.78, `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${0.14 * density})`);
  grad.addColorStop(1, `rgba(${palette.r}, ${palette.g}, ${palette.b}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, radiusPx, 0, Math.PI * 2);
  ctx.fill();

  // Atomized overspray mist speckles for organic spray-paint texture
  const drops = Math.round(28 * density);
  for (let i = 0; i < drops; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.pow(Math.random(), 0.7) * radiusPx * 1.18;
    const dx = cx + Math.cos(angle) * dist;
    const dy = cy + Math.sin(angle) * dist;
    const r = 1.2 + Math.random() * 5.5;
    const alpha = (0.14 + Math.random() * 0.36) * density;
    ctx.fillStyle =
      i % 5 === 0
        ? palette.accent
        : `rgba(${palette.r}, ${palette.g}, ${palette.b}, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function Hero3DGlassStage() {
  const containerRef = useRef(null);
  const replayFnRef = useRef(null);
  const [sprayState, setSprayState] = useState({
    phase: 'ready', // 'ready' | 'spraying' | 'complete'
    coverage: 0,
    loaded: false,
  });

  const handleReplay = useCallback(() => {
    if (replayFnRef.current) {
      replayFnRef.current();
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let disposed = false;
    let rafId = 0;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;
    renderer.setSize(width, height, false);

    // Offscreen RenderTarget for everything behind the frosted glass
    const dpr = renderer.getPixelRatio();
    const behindRT = new THREE.WebGLRenderTarget(
      Math.max(256, Math.floor(width * dpr)),
      Math.max(256, Math.floor(height * dpr)),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
      }
    );

    // Camera shared by behindScene & mainScene so pixels align 1:1
    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 30);
    camera.position.set(0.0, -0.06, 4.55);
    camera.lookAt(0, -0.06, 0);

    // Environment reflection map for metallic 3D JDM logo, standoffs & spray gun
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);

    // Scenes
    const mainScene = new THREE.Scene();
    mainScene.background = new THREE.Color('#071930');
    mainScene.environment = envRT.texture;

    const behindScene = new THREE.Scene();
    behindScene.background = new THREE.Color('#071930');
    behindScene.environment = envRT.texture;

    // Shared lighting helper
    function addStudioLights(scene) {
      const amb = new THREE.AmbientLight(0xdbeafe, 0.65);
      scene.add(amb);

      const key = new THREE.DirectionalLight(0xffffff, 2.1);
      key.position.set(-2.5, 2.8, 4.0);
      scene.add(key);

      const rimBlue = new THREE.PointLight(0x009fe3, 6.0, 12);
      rimBlue.position.set(2.4, 1.4, -1.6);
      scene.add(rimBlue);

      const rimRed = new THREE.PointLight(0xe31e24, 3.6, 10);
      rimRed.position.set(-2.3, -1.2, -1.4);
      scene.add(rimRed);
    }
    addStudioLights(mainScene);
    addStudioLights(behindScene);

    // Subtle aerospace booth backdrop behind the glass (visible when glass is normal/clean)
    const texLoader = new THREE.TextureLoader();
    const bgPlaneGeo = new THREE.PlaneGeometry(7.2, 4.8);
    const bgPlaneMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#132c4e'),
      roughness: 0.75,
      metalness: 0.2,
    });
    texLoader.load('/images/hero-turbine.jpg', (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      bgPlaneMat.map = tex;
      bgPlaneMat.color.set('#5a7ba8');
      bgPlaneMat.needsUpdate = true;
    });
    const bgBackdrop = new THREE.Mesh(bgPlaneGeo, bgPlaneMat);
    bgBackdrop.position.set(0, 0, -2.15);
    behindScene.add(bgBackdrop);

    // Outer subtle dark studio backdrop for mainScene outside the glass
    const outerBgMat = new THREE.MeshBasicMaterial({
      color: '#071930',
      transparent: true,
      opacity: 0.85,
    });
    const outerBg = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), outerBgMat);
    outerBg.position.set(0, 0, -2.5);
    mainScene.add(outerBg);

    // Pivots driven by mouse parallax (kept strictly synchronized between behind & main!)
    const mainRig = new THREE.Group();
    const behindRig = new THREE.Group();
    mainScene.add(mainRig);
    behindScene.add(behindRig);

    // Offscreen 2D Paint Canvas for progressive spray paint behind the glass
    const paintCanvas = document.createElement('canvas');
    paintCanvas.width = PAINT_CANVAS_W;
    paintCanvas.height = PAINT_CANVAS_H;
    const paintCtx = paintCanvas.getContext('2d');
    paintCtx.clearRect(0, 0, PAINT_CANVAS_W, PAINT_CANVAS_H);

    const paintTexture = new THREE.CanvasTexture(paintCanvas);
    paintTexture.colorSpace = THREE.SRGBColorSpace;
    paintTexture.minFilter = THREE.LinearFilter;
    paintTexture.magFilter = THREE.LinearFilter;

    // Frosted Glass custom shader material
    const frostedUniforms = {
      uBehindTex: { value: behindRT.texture },
      uResolution: { value: new THREE.Vector2(width * dpr, height * dpr) },
      uFrostRadius: { value: 26.0 * dpr },
      uTime: { value: 0 },
    };
    const frostedMat = new THREE.ShaderMaterial({
      vertexShader: FROSTED_GLASS_VERT,
      fragmentShader: FROSTED_GLASS_FRAG,
      uniforms: frostedUniforms,
      transparent: true,
      depthWrite: true,
    });

    // Dynamic 3D Spray Mist Cone & Particle system behind the glass
    const sprayConeGeo = new THREE.ConeGeometry(0.42, 0.72, 28, 1, true);
    sprayConeGeo.translate(0, -0.36, 0);
    sprayConeGeo.rotateX(-Math.PI / 2); // cone apex at (0,0,0), opens toward +Z (toward back of glass)
    const sprayConeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprayCone = new THREE.Mesh(sprayConeGeo, sprayConeMat);

    // Atomized spray particles
    const PARTICLE_COUNT = 140;
    const pPositions = new Float32Array(PARTICLE_COUNT * 3);
    const pVelocities = new Float32Array(PARTICLE_COUNT * 3);
    const pAges = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pAges[i] = Math.random();
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x7dd3fc,
      size: 0.055,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sprayParticles = new THREE.Points(particleGeo, particleMat);
    behindRig.add(sprayParticles);

    let sprayGunRoot = null;
    let paintMesh = null;

    // Load Blender-exported GLB model
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
      '/models/jdm-hero.glb',
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;
        const toMoveBehind = [];

        root.traverse((child) => {
          if (child.name === 'Spray_Gun_Root') {
            sprayGunRoot = child;
            toMoveBehind.push(child);
            return;
          }
          if (child.isMesh && child.name.startsWith('Frosted_Glass_Pane')) {
            // Apply custom real-time frosted glass shader
            child.material = frostedMat;

            // Create matching chamfered back-glass paint film mesh just behind the glass
            const paintGeo = child.geometry.clone();
            const posAttr = paintGeo.attributes.position;
            const uvs = new Float32Array(posAttr.count * 2);
            for (let i = 0; i < posAttr.count; i++) {
              const lx = posAttr.getX(i);
              const ly = posAttr.getY(i);
              uvs[i * 2] = (lx + GLASS_WIDTH * 0.5) / GLASS_WIDTH;
              uvs[i * 2 + 1] = (ly + GLASS_HEIGHT * 0.5) / GLASS_HEIGHT;
            }
            paintGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

            const paintMat = new THREE.MeshBasicMaterial({
              map: paintTexture,
              transparent: true,
              opacity: 1.0,
              side: THREE.DoubleSide,
              depthWrite: false,
            });
            paintMesh = new THREE.Mesh(paintGeo, paintMat);
            // Match transforms of glass pane, placed strictly behind it (-Z)
            paintMesh.position.copy(child.position);
            paintMesh.quaternion.copy(child.quaternion);
            paintMesh.scale.copy(child.scale);
            paintMesh.position.z -= 0.045;
            behindRig.add(paintMesh);
          }
        });

        mainRig.add(root);
        toMoveBehind.forEach((obj) => {
          behindRig.add(obj);
        });

        if (sprayGunRoot) {
          sprayGunRoot.add(sprayCone);
          sprayGunRoot.position.set(-1.7, 0.95, -0.78);
        }

        setSprayState((prev) => ({ ...prev, loaded: true }));
      },
      undefined,
      (err) => {
        console.error('Failed to load /models/jdm-hero.glb:', err);
      }
    );

    // Animation & Spray Timeline State
    let cycleStartTime = performance.now() / 1000;
    let lastSprayU = -0.08;
    let lastSprayV = 0.92;
    let finishedCycle = false;
    let lastReportedPct = -1;

    function resetAndReplay() {
      paintCtx.clearRect(0, 0, PAINT_CANVAS_W, PAINT_CANVAS_H);
      paintTexture.needsUpdate = true;
      cycleStartTime = performance.now() / 1000;
      lastSprayU = SWEEP_WAYPOINTS[0][0];
      lastSprayV = SWEEP_WAYPOINTS[0][1];
      finishedCycle = false;
      lastReportedPct = 0;
      setSprayState((prev) => ({ ...prev, phase: 'ready', coverage: 0 }));
    }
    replayFnRef.current = resetAndReplay;

    // Interactive pointer parallax + manual touch-up spray after cycle
    let targetRotX = 0;
    let targetRotY = 0;
    let pointerDown = false;
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const glassPlaneMath = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const hitPoint = new THREE.Vector3();

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = nx * 0.16;
      targetRotX = -ny * 0.10;

      if (pointerDown && finishedCycle) {
        pointerNDC.set(nx, -ny);
        raycaster.setFromCamera(pointerNDC, camera);
        if (raycaster.ray.intersectPlane(glassPlaneMath, hitPoint)) {
          const localPt = mainRig.worldToLocal(hitPoint.clone());
          const u = (localPt.x + GLASS_WIDTH * 0.5) / GLASS_WIDTH;
          const v = (localPt.y + GLASS_HEIGHT * 0.5) / GLASS_HEIGHT;
          if (u >= -0.05 && u <= 1.05 && v >= -0.05 && v <= 1.05) {
            const palette = getColorAtSweep(u, v, (u + v) * 0.5);
            stampSprayBurst(paintCtx, u, v, palette, 85, 0.85);
            paintTexture.needsUpdate = true;
          }
        }
      }
    };

    const onPointerDown = () => {
      pointerDown = true;
    };
    const onPointerUp = () => {
      pointerDown = false;
    };
    const onPointerLeave = () => {
      pointerDown = false;
      targetRotX = 0;
      targetRotY = 0;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(200, Math.floor(entry.contentRect.height));
        const ratio = renderer.getPixelRatio();
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        behindRT.setSize(Math.floor(w * ratio), Math.floor(h * ratio));
        frostedUniforms.uResolution.value.set(w * ratio, h * ratio);
        frostedUniforms.uFrostRadius.value = 26.0 * ratio;
      }
    });
    resizeObserver.observe(container);

    let prevFrameTime = performance.now() / 1000;

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const now = performance.now() / 1000;
      const dt = Math.min(0.05, Math.max(0.001, now - prevFrameTime));
      prevFrameTime = now;
      const elapsed = now - cycleStartTime;

      frostedUniforms.uTime.value = now;

      // Smoothly interpolate parallax rigs together
      const idleBreathY = Math.sin(now * 0.7) * 0.025;
      const idleBreathX = Math.cos(now * 0.5) * 0.015;
      mainRig.rotation.y += (targetRotY + idleBreathY - mainRig.rotation.y) * 0.07;
      mainRig.rotation.x += (targetRotX + idleBreathX - mainRig.rotation.x) * 0.07;
      behindRig.rotation.copy(mainRig.rotation);

      // Behind-the-glass spray timeline
      if (elapsed < ENTRY_HOLD_SEC) {
        // Hold briefly on normal clean frosted glass while spray gun glides into start position
        if (sprayGunRoot) {
          const approach = elapsed / ENTRY_HOLD_SEC;
          const startX = (SWEEP_WAYPOINTS[0][0] - 0.5) * GLASS_WIDTH;
          const startY = (SWEEP_WAYPOINTS[0][1] - 0.5) * GLASS_HEIGHT;
          sprayGunRoot.position.set(
            THREE.MathUtils.lerp(-2.1, startX, approach),
            THREE.MathUtils.lerp(1.2, startY, approach),
            -0.78
          );
          sprayGunRoot.rotation.set(0, -0.15, 0);
        }
        sprayConeMat.opacity = 0;
        particleMat.opacity = 0;
      } else if (elapsed < ENTRY_HOLD_SEC + SPRAY_DURATION_SEC) {
        const sprayT = (elapsed - ENTRY_HOLD_SEC) / SPRAY_DURATION_SEC;
        const [u, v, dx, dy] = samplePolyline(SWEEP_WAYPOINTS, sprayT);
        const worldX = (u - 0.5) * GLASS_WIDTH;
        const worldY = (v - 0.5) * GLASS_HEIGHT;

        if (sprayGunRoot) {
          sprayGunRoot.position.set(worldX, worldY, -0.74);
          sprayGunRoot.rotation.set(
            THREE.MathUtils.clamp(-dy * 0.35, -0.25, 0.25),
            THREE.MathUtils.clamp(dx * 0.14, -0.22, 0.22),
            0
          );
        }

        // Sub-step spray bursts between last UV and current UV so fast sweeps never leave gaps
        const distUV = Math.hypot(u - lastSprayU, v - lastSprayV);
        const steps = Math.max(1, Math.min(10, Math.ceil(distUV * 38)));
        for (let s = 1; s <= steps; s++) {
          const frac = s / steps;
          const su = THREE.MathUtils.lerp(lastSprayU, u, frac);
          const sv = THREE.MathUtils.lerp(lastSprayV, v, frac);
          const palette = getColorAtSweep(su, sv, sprayT);
          stampSprayBurst(paintCtx, su, sv, palette, 138, 0.92);
        }
        lastSprayU = u;
        lastSprayV = v;
        paintTexture.needsUpdate = true;

        // Update volumetric spray cone & mist particles
        const activeColor = getColorAtSweep(u, v, sprayT);
        sprayConeMat.color.setRGB(activeColor.r / 255, activeColor.g / 255, activeColor.b / 255);
        sprayConeMat.opacity = 0.28 + Math.sin(now * 28) * 0.05;

        particleMat.color.setRGB(
          Math.min(1, activeColor.r / 255 + 0.25),
          Math.min(1, activeColor.g / 255 + 0.25),
          Math.min(1, activeColor.b / 255 + 0.25)
        );
        particleMat.opacity = 0.78;

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          pAges[i] += dt * 3.8;
          if (pAges[i] >= 1.0) {
            pAges[i] = 0;
            pPositions[i * 3] = worldX + (Math.random() - 0.5) * 0.04;
            pPositions[i * 3 + 1] = worldY + (Math.random() - 0.5) * 0.04;
            pPositions[i * 3 + 2] = -0.72;
            pVelocities[i * 3] = (Math.random() - 0.5) * 1.15;
            pVelocities[i * 3 + 1] = (Math.random() - 0.5) * 1.15;
            pVelocities[i * 3 + 2] = 1.85 + Math.random() * 0.9;
          } else {
            pPositions[i * 3] += pVelocities[i * 3] * dt;
            pPositions[i * 3 + 1] += pVelocities[i * 3 + 1] * dt;
            pPositions[i * 3 + 2] = Math.min(-0.06, pPositions[i * 3 + 2] + pVelocities[i * 3 + 2] * dt);
          }
        }
        particleGeo.attributes.position.needsUpdate = true;

        const pct = Math.min(99, Math.round(sprayT * 100));
        if (pct !== lastReportedPct) {
          lastReportedPct = pct;
          setSprayState((prev) => ({ ...prev, phase: 'spraying', coverage: pct }));
        }
      } else {
        if (!finishedCycle) {
          finishedCycle = true;
          // Final edge-to-edge sealing mist pass so 100% of the glass is richly covered
          for (let gx = 0.05; gx <= 0.95; gx += 0.18) {
            for (let gy = 0.08; gy <= 0.92; gy += 0.21) {
              const pal = getColorAtSweep(gx, gy, 0.9);
              stampSprayBurst(paintCtx, gx, gy, pal, 165, 0.55);
            }
          }
          paintTexture.needsUpdate = true;
          setSprayState((prev) => ({ ...prev, phase: 'complete', coverage: 100 }));
        }

        // Smoothly park the spray gun at lower-right behind the frosted glass
        if (sprayGunRoot) {
          sprayGunRoot.position.x += (1.18 - sprayGunRoot.position.x) * 0.05;
          sprayGunRoot.position.y += (-0.82 - sprayGunRoot.position.y) * 0.05;
          sprayGunRoot.position.z += (-0.92 - sprayGunRoot.position.z) * 0.05;
          sprayGunRoot.rotation.x *= 0.92;
          sprayGunRoot.rotation.y += (-0.25 - sprayGunRoot.rotation.y) * 0.05;
        }
        sprayConeMat.opacity *= 0.86;
        particleMat.opacity *= 0.86;
      }

      // Pass 1: Render behind-glass scene into offscreen render target
      renderer.setRenderTarget(behindRT);
      renderer.clear();
      renderer.render(behindScene, camera);

      // Pass 2: Render main scene (Frosted Glass sampling behindRT + crisp 3D JDM Logo on front)
      renderer.setRenderTarget(null);
      renderer.render(mainScene, camera);
    }

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      behindRT.dispose();
      envRT.dispose();
      pmrem.dispose();
      paintTexture.dispose();
      frostedMat.dispose();
      bgPlaneGeo.dispose();
      bgPlaneMat.dispose();
      outerBgMat.dispose();
      sprayConeGeo.dispose();
      sprayConeMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative p-2 sm:p-3">
      {/* Top-left Red Corner Accent */}
      <div
        className="absolute top-0 left-0 w-24 h-24 border-t-4 border-l-4 border-[#E31E24] pointer-events-none z-20"
        aria-hidden="true"
      />
      {/* Bottom-right Electric Blue Corner Accent */}
      <div
        className="absolute bottom-0 right-0 w-24 h-24 border-b-4 border-r-4 border-[#009FE3] pointer-events-none z-20"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden bg-[#071930] aero-cut-hero shadow-2xl border border-white/10">
        {/* Interactive 3D WebGL Canvas */}
        <div
          ref={containerRef}
          className="w-full h-[360px] sm:h-[430px] lg:h-[490px] cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D frosted glass JDM Aerospace emblem with behind-the-glass spray coating animation"
        />

        {/* Top-left Live Spray Telemetry Pill */}
        <div className="pointer-events-none absolute top-4 left-4 sm:top-5 sm:left-6 z-10 flex items-center gap-2 bg-[#071930]/80 backdrop-blur-md border border-[#009FE3]/35 px-3 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-white">
          <span
            className={`w-2 h-2 rounded-full ${
              sprayState.phase === 'spraying'
                ? 'bg-[#E31E24] animate-pulse'
                : sprayState.phase === 'complete'
                  ? 'bg-[#009FE3]'
                  : 'bg-slate-300 animate-pulse'
            }`}
          />
          <span>
            {sprayState.phase === 'spraying'
              ? `HVLP Spray Pass • ${sprayState.coverage}%`
              : sprayState.phase === 'complete'
                ? 'Glass Coated • 100% Coverage'
                : 'Frosted Glass • Initializing Spray'}
          </span>
        </div>

        {/* Top-right Replay Spray Control */}
        <button
          type="button"
          onClick={handleReplay}
          className="absolute top-4 right-4 sm:top-5 sm:right-6 z-10 inline-flex items-center gap-1.5 bg-white/10 hover:bg-[#009FE3]/30 backdrop-blur-md border border-white/25 hover:border-[#009FE3] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition-all cursor-pointer"
          title="Clear glass and replay behind-the-glass spray coating"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#009FE3]" />
          <span>Replay Spray</span>
        </button>

        {/* Bottom Technical Frame Strip */}
        <div className="pointer-events-none absolute bottom-0 inset-x-0 px-4 py-3.5 sm:px-6 sm:py-4 bg-gradient-to-t from-[#071930] via-[#071930]/75 to-transparent flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#009FE3] mb-0.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Special Process Certified</span>
            </div>
            <p className="font-display text-sm sm:text-base font-bold uppercase tracking-wide text-white truncate">
              Surface Preparation • Coating • Protection
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-300 bg-white/5 border border-white/10 px-2.5 py-1.5 backdrop-blur-sm">
              <Sparkles className="w-3 h-3 text-[#009FE3]" />
              <span>
                {sprayState.phase === 'complete'
                  ? 'Drag to add mist'
                  : 'Move for 3D tilt'}
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-1 text-right">
              <div className="text-[9px] font-bold uppercase tracking-widest text-slate-300">
                ICL Cert No.
              </div>
              <div className="font-display text-sm font-extrabold text-white tracking-wider">
                09113448A
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
