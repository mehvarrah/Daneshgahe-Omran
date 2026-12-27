import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
  Film,
  Flame,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  attachViewportResizeObserver,
  configureInteractiveWebGLCanvas,
  createStudioEnvironment,
  createUiProgressThrottler,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeThreeTree,
  disposeWebGLRenderer,
  getAdaptivePixelRatio,
} from '../../platform/webgl/webgl_lifecycle';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

interface CantileverVideoReplicaProps {
  langMode: LangMode;
  compact?: boolean;
}

const _color = new THREE.Color();
const _vA = new THREE.Vector3();
const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();

function createBrushedSteelTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#8b95a6';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 134 + Math.floor(Math.sin(y * 0.65) * 9 + ((y * 17) % 12) - 6);
      ctx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createExtrudedIBeam(
  len: number,
  steps: number,
  flangeW = 0.42,
  halfH = 0.25,
  flangeT = 0.068,
  webT = 0.062
): THREE.BufferGeometry {
  const hw = flangeW * 0.5;
  const wt = webT * 0.5;
  const pts: Array<[number, number]> = [
    [-hw, halfH],
    [hw, halfH],
    [hw, halfH - flangeT],
    [wt, halfH - flangeT],
    [wt, -halfH + flangeT],
    [hw, -halfH + flangeT],
    [hw, -halfH],
    [-hw, -halfH],
    [-hw, -halfH + flangeT],
    [-wt, -halfH + flangeT],
    [-wt, halfH - flangeT],
    [-hw, halfH - flangeT],
  ];

  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 1; s <= 3; s++) {
      const f = s / 3;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, steps, bevelEnabled: false });
  geo.rotateY(Math.PI / 2);
  geo.translate(-len / 2, 0, 0);
  geo.computeVertexNormals();
  return geo;
}

function prepVertexState(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const orig = new Float32Array(pos.array);
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    cols[i * 3] = 0.62;
    cols[i * 3 + 1] = 0.68;
    cols[i * 3 + 2] = 0.74;
  }
  const colorAttr = new THREE.BufferAttribute(cols, 3);
  geo.setAttribute('color', colorAttr);
  return { orig, colorAttr };
}

function heatColor(t01: number, out: THREE.Color) {
  const t = Math.max(0, Math.min(1, t01));
  if (t < 0.04) {
    out.setRGB(0.62, 0.67, 0.73);
  } else if (t < 0.45) {
    const k = t / 0.45;
    out.setRGB(0.62 - 0.54 * k, 0.67 + 0.1 * k, 0.73 + 0.22 * k);
  } else if (t < 0.75) {
    const k = (t - 0.45) / 0.3;
    out.setRGB(0.08 + 0.88 * k, 0.77 - 0.08 * k, 0.95 - 0.8 * k);
  } else {
    const k = (t - 0.75) / 0.25;
    out.setRGB(0.96, 0.69 - 0.55 * k, 0.15 - 0.08 * k);
  }
}

const PHASES = [
  { id: 0, start: 0.0, fa: '۱. تیر و عکس‌العمل', en: '1. Beam & Load P' },
  { id: 1, start: 0.22, fa: '۲. نمودار SFD و BMD', en: '2. SFD & BMD' },
  { id: 2, start: 0.44, fa: '۳. شیب θ و خیز δ', en: '3. Slope & Deflection' },
  { id: 3, start: 0.66, fa: '۴. اضافه‌بار و شکست ۴۵°', en: '4. 45° Shear Rupture' },
  { id: 4, start: 0.85, fa: '۵. تنش مقطع σ و τ', en: '5. Section σ & τ' },
];

export const CantileverVideoReplica: React.FC<CantileverVideoReplicaProps> = ({
  langMode,
  compact = false,
}) => {
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [progress, setProgress] = useState<number>(0.36);
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [speed, setSpeed] = useState<number>(1.0);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCamRef = useRef<number>(0);
  const lastEmittedProgressRef = useRef<number>(Number.NaN);

  const stateRef = useRef({
    progress,
    isPlaying,
    speed,
    resetCam: 0,
  });

  useEffect(() => {
    if (Math.abs(progress - lastEmittedProgressRef.current) > 1e-6) {
      stateRef.current.progress = progress;
    }
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.speed = speed;
  }, [progress, isPlaying, speed]);

  const activePhaseIdx = useMemo(() => {
    if (progress < 0.22) return 0;
    if (progress < 0.44) return 1;
    if (progress < 0.66) return 2;
    if (progress < 0.85) return 3;
    return 4;
  }, [progress]);

  // -------------------------------------------------------------------------
  // Three.js WebGL Stage (Exact 5-Phase Metallic Cantilever Beam + Fracture)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(320, container.clientWidth || 720);
    const initH = Math.max(200, container.clientHeight || 260);
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    configureInteractiveWebGLCanvas(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091117);
    scene.fog = new THREE.Fog(0x091117, 11, 26);

    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    const camera = new THREE.PerspectiveCamera(36, initW / initH, 0.1, 60);
    camera.position.set(0.55, 0.72, 4.9);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0.05, 0.02, 0);
    controls.minDistance = 2.2;
    controls.maxDistance = 10;
    controls.update();

    let userMovedCamera = false;
    controls.addEventListener('start', () => {
      userMovedCamera = true;
    });

    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.7);
    keyLight.position.set(4.5, 6.2, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-4.5, 2.5, -3.5);
    scene.add(rimLight);

    const steelTex = createBrushedSteelTexture();
    steelTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Fixed Support Wall + Anchor Plate
    const wallX = -1.95;
    const beamLen = 3.6;
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x26313d, roughness: 0.82, metalness: 0.15 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 1.0), wallMat);
    wall.position.set(wallX - 0.18, 0, 0);
    scene.add(wall);

    const clampMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      color: 0x64748b,
      roughness: 0.35,
      metalness: 0.72,
    });
    const clampPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.65), clampMat);
    clampPlate.position.set(wallX + 0.06, 0, 0);
    scene.add(clampPlate);

    // Main Intact Deformable Cantilever I-Beam
    const beamGeo = createExtrudedIBeam(beamLen, 52);
    const beamState = prepVertexState(beamGeo);
    const beamMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      vertexColors: true,
      roughness: 0.28,
      metalness: 0.76,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(wallX + 0.08 + beamLen * 0.5, 0.05, 0);
    scene.add(beamMesh);

    // Neutral Axis Dashed Glowing Line
    const naPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      naPts.push(new THREE.Vector3(wallX + 0.08 + (i / 32) * beamLen, 0.05, 0.24));
    }
    const naGeo = new THREE.BufferGeometry().setFromPoints(naPts);
    const naLine = new THREE.Line(
      naGeo,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 })
    );
    scene.add(naLine);

    // Hydraulic Red Point Load Arrow P
    const redArrowMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const loadArrow = new THREE.Group();
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.48, 12), redArrowMat);
    arrowShaft.position.y = 0.42;
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), redArrowMat);
    arrowTip.rotation.x = Math.PI;
    arrowTip.position.y = 0.11;
    loadArrow.add(arrowShaft, arrowTip);
    scene.add(loadArrow);

    // Reaction Up Arrow R=P & Curved Moment Ring M=PL at Fixed Support
    const reactArrowMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
    });
    const reactArrow = new THREE.Group();
    const rShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.36, 10), reactArrowMat);
    rShaft.position.y = -0.34;
    const rTip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 10), reactArrowMat);
    rTip.position.y = -0.1;
    reactArrow.add(rShaft, rTip);
    reactArrow.position.set(wallX + 0.16, -0.22, 0.22);
    scene.add(reactArrow);

    const momentArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.024, 8, 24, Math.PI * 1.35),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x94a3b8, emissiveIntensity: 0.35 })
    );
    momentArc.position.set(wallX + 0.08, 0.05, 0.26);
    momentArc.rotation.z = Math.PI * 0.32;
    scene.add(momentArc);

    // Phase 4: Fractured Broken Right Half & 45deg Shear Lip Cracks + Sparks
    const brokenGroup = new THREE.Group();
    const leftHalfGeo = createExtrudedIBeam(1.55, 24);
    const leftHalfMesh = new THREE.Mesh(
      leftHalfGeo,
      new THREE.MeshStandardMaterial({ map: steelTex, color: 0x94a3b8, roughness: 0.32, metalness: 0.72 })
    );
    leftHalfMesh.position.set(wallX + 0.08 + 0.775, 0.05, 0);

    const cupInnerMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.65,
      roughness: 0.65,
    });
    const shearLipRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.045, 8, 18), cupInnerMat);
    shearLipRing.rotation.y = Math.PI / 2;
    shearLipRing.rotation.z = Math.PI / 4;
    shearLipRing.position.set(wallX + 0.08 + 1.54, 0.05, 0);

    const rightHalfGeo = createExtrudedIBeam(1.85, 24);
    const rightHalfMesh = new THREE.Mesh(
      rightHalfGeo,
      new THREE.MeshStandardMaterial({ map: steelTex, color: 0x94a3b8, roughness: 0.32, metalness: 0.72 })
    );
    const coneNose = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 12), cupInnerMat);
    coneNose.rotation.z = Math.PI / 2;
    coneNose.position.set(-0.98, 0, 0);
    rightHalfMesh.add(coneNose);
    rightHalfMesh.position.set(wallX + 0.08 + 2.58, 0.05, 0);

    brokenGroup.add(leftHalfMesh, shearLipRing, rightHalfMesh);
    brokenGroup.visible = false;
    scene.add(brokenGroup);

    // 45-degree diagonal crack glow strips (pre-separation onset)
    const crackGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf97316,
      emissiveIntensity: 1.0,
    });
    const crackStrip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.032, 0.46), crackGlowMat);
    crackStrip.rotation.z = -Math.PI / 4;
    crackStrip.position.set(wallX + 0.08 + 1.55, 0.05, 0);
    crackStrip.visible = false;
    scene.add(crackStrip);

    // Sparks InstancedMesh
    const sparkCount = 28;
    const sparkInst = new THREE.InstancedMesh(
      new THREE.OctahedronGeometry(0.03, 0),
      new THREE.MeshBasicMaterial({ color: 0xfdba74 }),
      sparkCount
    );
    sparkInst.frustumCulled = false;
    sparkInst.visible = false;
    scene.add(sparkInst);

    // Phase 5: 3D Section Stress Prisms directly inside cutaway I-beam
    const sectionGroup = new THREE.Group();
    const secArrows: Array<{ mesh: THREE.Mesh; yNorm: number; isBend: boolean }> = [];
    for (let r = 0; r < 9; r++) {
      const yNorm = 1 - (2 * r) / 8;
      // Linear Bending bars (red top tension, blue bottom compression)
      const bMat = new THREE.MeshStandardMaterial({
        color: yNorm >= 0 ? 0xef4444 : 0x3b82f6,
        emissive: yNorm >= 0 ? 0xdc2626 : 0x2563eb,
        emissiveIntensity: 0.65,
      });
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.042, 0.36), bMat);
      sectionGroup.add(bMesh);
      secArrows.push({ mesh: bMesh, yNorm, isBend: true });

      // Parabolic Shear bars (emerald-gold peaking at NA)
      const sMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.6,
      });
      const sMesh = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.042, 0.36), sMat);
      sectionGroup.add(sMesh);
      secArrows.push({ mesh: sMesh, yNorm, isBend: false });
    }
    sectionGroup.visible = false;
    scene.add(sectionGroup);

    const camGoal = new THREE.Vector3(0.55, 0.72, 4.9);
    const targetGoal = new THREE.Vector3(0.05, 0.02, 0);

    let disposed = false;
    let contextLost = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let lastReset = 0;

    const scheduler = createWebGLFrameScheduler(renderer, isSoftwareGl);
    const progressThrottler = createUiProgressThrottler(66, 0.04);

    const tick = () => {
      if (disposed || contextLost) return;
      if (!visibility.isVisible()) {
        container.dataset.webglActive = 'paused';
        return;
      }
      container.dataset.webglActive = 'true';

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (stateRef.current.resetCam !== lastReset) {
        lastReset = stateRef.current.resetCam;
        userMovedCamera = false;
      }

      if (stateRef.current.isPlaying) {
        elapsed += dt * stateRef.current.speed;
        const nextP = (elapsed * 0.095) % 1;
        stateRef.current.progress = nextP;
        if (progressThrottler.shouldEmit(nextP, now)) {
          lastEmittedProgressRef.current = nextP;
          setProgress(nextP);
        }
      } else {
        elapsed += dt * 0.3;
      }

      const p = stateRef.current.progress;

      // Camera target per video choreography (Zoom in cleanly during Phase 4 & 5!)
      if (!userMovedCamera) {
        if (p >= 0.66 && p < 0.85) {
          camGoal.set(0.25, 0.48, 3.25);
          targetGoal.set(-0.2, -0.02, 0);
        } else if (p >= 0.85) {
          camGoal.set(1.25, 0.45, 3.35);
          targetGoal.set(0.65, 0.05, 0);
        } else {
          camGoal.set(0.45, 0.68, 4.9);
          targetGoal.set(0.0, 0.02, 0);
        }
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoal.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoal.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoal.z, 4.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, targetGoal.x, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, targetGoal.y, 4.5, dt);
      }

      // Compute beam loading curve & load position P
      const loadRatio =
        p < 0.22
          ? Math.min(1, p / 0.16)
          : p < 0.66
          ? 0.85 + 0.15 * Math.sin(p * 12)
          : p < 0.85
          ? 1.0 + ((p - 0.66) / 0.19) * 0.45
          : 0.72;

      const aFrac = p < 0.44 ? 0.96 : p < 0.66 ? 0.96 - ((p - 0.44) / 0.22) * 0.56 : p < 0.85 ? 0.48 : 0.9;
      const isRuptureSplit = p >= 0.75 && p < 0.85;
      const isCrackOnset = p >= 0.68 && p < 0.75;
      const isSectionPhase = p >= 0.85;

      beamMesh.visible = !isRuptureSplit;
      brokenGroup.visible = isRuptureSplit;
      crackStrip.visible = isCrackOnset;
      sectionGroup.visible = isSectionPhase;
      reactArrow.visible = p >= 0.08 && !isRuptureSplit;
      momentArc.visible = p >= 0.08 && !isRuptureSplit;
      naLine.visible = !isRuptureSplit;

      if (!isRuptureSplit) {
        const maxTipDrop = loadRatio * 0.46 * (isSectionPhase ? 0.35 : 1);
        const pos = beamGeo.attributes.position as THREE.BufferAttribute;
        const col = beamState.colorAttr;

        for (let i = 0; i < pos.count; i++) {
          const ox = beamState.orig[i * 3];
          const oy = beamState.orig[i * 3 + 1];
          const oz = beamState.orig[i * 3 + 2];
          const xNorm = (ox + beamLen * 0.5) / beamLen;

          let wN = 0;
          let slope = 0;
          let mom = 0;
          if (xNorm <= aFrac) {
            wN = (xNorm * xNorm * (3 * aFrac - xNorm)) / Math.max(0.05, 2 * Math.pow(aFrac, 3));
            slope = (3 * xNorm * (2 * aFrac - xNorm)) / Math.max(0.05, 2 * Math.pow(aFrac, 3));
            mom = (aFrac - xNorm) / aFrac;
          } else {
            const slopeA = (3 * aFrac * aFrac) / Math.max(0.05, 2 * Math.pow(aFrac, 3));
            wN = 1 + slopeA * (xNorm - aFrac);
            slope = slopeA;
            mom = 0;
          }
          const yDrop = -maxTipDrop * wN;
          const rot = -maxTipDrop * 0.14 * slope;
          pos.setXYZ(i, ox - oy * Math.sin(rot), oy * Math.cos(rot) + yDrop, oz);

          // Thermal heat ramps during overload Phase 4 onset
          const overloadHeat = p >= 0.62 && p < 0.85 ? (p - 0.62) / 0.23 : 0;
          const localHeat = overloadHeat * (mom * 0.75 + Math.exp(-Math.pow((xNorm - 0.43) / 0.14, 2)) * 0.95);
          heatColor(localHeat, _color);
          col.setXYZ(i, _color.r, _color.g, _color.b);
        }
        pos.needsUpdate = true;
        col.needsUpdate = true;
        beamGeo.computeVertexNormals();

        // Update neutral axis dashed trace
        const naAttr = naGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i <= 32; i++) {
          const s = i / 32;
          let wN = 0;
          if (s <= aFrac) {
            wN = (s * s * (3 * aFrac - s)) / Math.max(0.05, 2 * Math.pow(aFrac, 3));
          } else {
            const slopeA = (3 * aFrac * aFrac) / Math.max(0.05, 2 * Math.pow(aFrac, 3));
            wN = 1 + slopeA * (s - aFrac);
          }
          naAttr.setXYZ(i, wallX + 0.08 + s * beamLen, 0.05 - maxTipDrop * wN, 0.24);
        }
        naAttr.needsUpdate = true;

        const xLoadWorld = wallX + 0.08 + aFrac * beamLen;
        const dropAtLoad = -maxTipDrop;
        loadArrow.position.set(xLoadWorld, 0.05 + 0.25 + dropAtLoad + 0.02, 0);
        loadArrow.scale.set(1, 0.65 + loadRatio * 0.55, 1);
        loadArrow.visible = p > 0.04;
      } else {
        // Phase 4: Cup-and-cone 45deg rupture separation + sparks
        const sep = Math.min(1, (p - 0.75) / 0.1);
        rightHalfMesh.position.set(wallX + 0.08 + 2.58 + sep * 0.22, 0.05 - sep * 0.28, 0);
        rightHalfMesh.rotation.z = -sep * 0.18;
        loadArrow.position.set(wallX + 0.08 + 2.0 + sep * 0.22, 0.28 - sep * 0.28, 0);
      }

      // Sparks during Phase 4 (both crack onset and separation)
      if (p >= 0.69 && p < 0.85) {
        sparkInst.visible = true;
        const burst = (elapsed * 2.8) % 1;
        const ox = wallX + 0.08 + 1.54;
        for (let s = 0; s < sparkCount; s++) {
          const ang = s * 2.39996 + Math.floor(elapsed * 2.8) * 0.9;
          const rad = 0.05 + burst * (0.42 + (s % 4) * 0.15);
          _vA.set(ox + Math.cos(ang) * rad * 0.8, 0.05 + Math.sin(ang) * rad - burst * burst * 0.35, ((s % 5) - 2) * 0.1);
          const sc = Math.max(0.01, 1 - burst);
          _scale.set(sc, sc, sc);
          _quat.setFromEuler(_euler.set(elapsed * 4 + s, s, 0));
          _mat4.compose(_vA, _quat, _scale);
          sparkInst.setMatrixAt(s, _mat4);
        }
        sparkInst.instanceMatrix.needsUpdate = true;
      } else {
        sparkInst.visible = false;
      }

      // Phase 5: Animate 3D Cross-Section Stress Prisms right on beam cutaway
      if (isSectionPhase) {
        const reveal = Math.min(1, (p - 0.85) / 0.08);
        secArrows.forEach(({ mesh, yNorm, isBend }) => {
          if (isBend) {
            const len = Math.max(0.04, Math.abs(yNorm) * 0.72 * reveal);
            mesh.scale.set(len, 1, 1);
            const dir = yNorm >= 0 ? -1 : 1;
            mesh.position.set(0.45 + dir * len * 0.4, 0.05 + yNorm * 0.22, 0.26);
          } else {
            const para = Math.max(0.04, (1 - yNorm * yNorm) * 0.68 * reveal);
            mesh.scale.set(para, 1, 1);
            mesh.position.set(1.38 + para * 0.4, 0.05 + yNorm * 0.22, 0.26);
          }
        });
      }

      controls.update();
      renderer.render(scene, camera);

      if (!disposed && !contextLost && visibility.isVisible()) {
        scheduler.schedule(tick);
      }
    };

    const visibility = createViewportVisibilityController(container, (visible) => {
      if (disposed || contextLost) return;
      if (visible) {
        container.dataset.webglActive = 'true';
        lastTime = performance.now();
        scheduler.schedule(tick);
      } else {
        container.dataset.webglActive = 'paused';
        scheduler.cancel();
      }
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      container.dataset.webglActive = 'lost';
      scheduler.cancel();
      setWebglError(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglError(false);
      if (!disposed && visibility.isVisible()) {
        lastTime = performance.now();
        scheduler.schedule(tick);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    if (visibility.isVisible()) {
      tick();
    } else {
      container.dataset.webglActive = 'paused';
    }

    const disposeResize = attachViewportResizeObserver(
      container,
      (w, h) => {
        if (disposed) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
        renderer.setSize(w, h);
      },
      { minWidth: 320, minHeight: 200, fallbackWidth: 720, fallbackHeight: 260 }
    );

    return () => {
      disposed = true;
      disposeResize();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      visibility.dispose();
      scheduler.cancel();
      controls.dispose();
      disposeThreeTree(scene, { includeShared: true, excludeTextures: new Set([steelTex]) });
      steelTex.dispose();
      studioEnv.dispose();
      disposeWebGLRenderer(renderer);
    };
  }, []);

  // -------------------------------------------------------------------------
  // Exact 4-Diagram + Section-Stress Blueprint Stack (SVG under 3D Beam)
  // -------------------------------------------------------------------------
  const diagramProgress = Math.max(0, Math.min(1, progress));
  const revealSFD = Math.max(0, Math.min(1, (diagramProgress - 0.16) / 0.14));
  const revealBMD = Math.max(0, Math.min(1, (diagramProgress - 0.26) / 0.16));
  const revealSlope = Math.max(0, Math.min(1, (diagramProgress - 0.42) / 0.14));
  const revealDefl = Math.max(0, Math.min(1, (diagramProgress - 0.50) / 0.15));

  const aRatio = diagramProgress < 0.44 ? 0.96 : diagramProgress < 0.66 ? 0.96 - ((diagramProgress - 0.44) / 0.22) * 0.48 : diagramProgress < 0.85 ? 0.48 : 0.92;
  const P_val =
    diagramProgress < 0.66
      ? 80
      : diagramProgress < 0.72
      ? Math.round(80 + ((diagramProgress - 0.66) / 0.06) * 65)
      : diagramProgress < 0.85
      ? 145
      : 80;
  const L_val = 4.0;
  const wSvg = 760;
  const x0 = 70;
  const xEnd = 690;
  const spanPx = xEnd - x0;
  const xLoadPx = x0 + aRatio * spanPx;

  const slopePts: string[] = [];
  const deflPts: string[] = [];
  for (let i = 0; i <= 30; i++) {
    const s = i / 30;
    const px = x0 + s * spanPx;
    const sEff = Math.min(s, aRatio);
    const sl = ((2 * aRatio * sEff - sEff * sEff) / Math.max(0.08, aRatio * aRatio)) * aRatio * aRatio;
    let df = 0;
    if (s <= aRatio) {
      df = (s * s * (3 * aRatio - s)) / Math.max(0.08, 2 * Math.pow(aRatio, 3));
    } else {
      const slA = (3 * aRatio * aRatio) / Math.max(0.08, 2 * Math.pow(aRatio, 3));
      df = 1 + slA * (s - aRatio);
    }
    slopePts.push(`${px.toFixed(1)},${(20 + sl * 42).toFixed(1)}`);
    deflPts.push(`${px.toFixed(1)},${(20 + Math.min(48, df * 36 * Math.pow(aRatio, 1.4))).toFixed(1)}`);
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700/80 bg-[#091117] text-slate-100 shadow-lg">
      {/* Top Blueprint Header */}
      <div className="px-4 py-2.5 border-b border-slate-800 bg-[#0D1720] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold ltr:tracking-wide text-cyan-300">
          <Film className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            {t('انیمیشن جامع تیر طره‌ای (کپی دقیق مهندسی)', 'CANTILEVER BEAM: POINT LOAD AT FREE END')}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PHASES.map((ph) => (
            <button
 key={ph.id}
 type="button"
 onClick={() => {
 setIsPlaying(false);
 setProgress(ph.start + 0.04);
 }}
 className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
 activePhaseIdx === ph.id
 ? 'bg-cyan-600 text-white'
 : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
 }`}
 >
              {langMode === 'en' ? ph.en : ph.fa}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive 3D Metallic Beam Viewport */}
      <div className="relative">
        <div
          ref={mountRef}
          className={`w-full ${compact ? 'h-[210px] sm:h-[250px]' : 'h-[240px] sm:h-[290px]'}`}
        />

        {/* Crisp Callout Labels Overlay (Zero backdrop-filter, crisp pointers matching video) */}
        <div className="pointer-events-none px-4 py-1.5 bg-[#0B141B]/95 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular" dir="ltr">
          <span className="text-slate-300">
            Fixed Support (R = P = {P_val} kN, M_max = -{(P_val * aRatio * L_val).toFixed(0)} kN·m)
          </span>
          <span className="text-rose-400 font-bold">
            {activePhaseIdx === 3
              ? 'INCREASING P_max → 45° SHEAR CRACKS & CUP-AND-CONE RUPTURE'
              : activePhaseIdx === 4
              ? 'BENDING σ = My/I (Linear) & SHEAR τ = VQ/Ib (Parabolic)'
              : `Applied Load P @ x = ${(aRatio * L_val).toFixed(2)} m · Free End`}
          </span>
        </div>

        {webglError && (
          <div className="p-4 text-center text-xs text-slate-300">
            WebGL unavailable — blueprint synchronized plots active below.
          </div>
        )}
      </div>

      {/* Stacked Blueprint Diagrams Matching Video Choreography */}
      <div className="px-3 sm:px-4 py-3 bg-[#081016] border-t border-slate-800 space-y-2">
        {activePhaseIdx === 4 ? (
          /* Phase 5 Finale: Side-by-Side Linear Bending Stress sigma & Parabolic Shear Stress tau */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-rose-500/40 bg-[#0D1720] p-3">
              <div className="flex items-center justify-between text-xs font-bold text-rose-300 mb-1" dir="ltr">
                <span>Bending Stresses · Cantilever Hogging (M &lt; 0)</span>
                <span>Top Tension (+) / Bot Compression (−)</span>
              </div>
              <svg viewBox="0 0 360 135" className="w-full h-32" direction="ltr">
                <line x1="180" y1="14" x2="180" y2="122" stroke="#64748b" strokeWidth="1.4" />
                <line x1="30" y1="68" x2="330" y2="68" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 3" />
                {/* Linear Bowtie Prism */}
                <polygon points="180,68 180,20 75,20" fill="rgba(239,68,68,0.28)" stroke="#ef4444" strokeWidth="2" />
                <polygon points="180,68 180,116 285,116" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" strokeWidth="2" />
                <text x="190" y="63" fontSize="10" fill="#38bdf8">Neutral Axis (σ = 0)</text>
                <text x="58" y="16" fontSize="10.5" fontWeight="700" fill="#f87171">σ_max (Top Tension, +)</text>
                <text x="196" y="128" fontSize="10.5" fontWeight="700" fill="#60a5fa">σ_max (Bot Compression, −)</text>
              </svg>
            </div>

            <div className="rounded-xl border border-emerald-500/40 bg-[#0D1720] p-3">
              <div className="flex items-center justify-between text-xs font-bold text-emerald-300 mb-1" dir="ltr">
                <span>Shear Stresses (τ = V·Q / I·b)</span>
                <span>τ_max = 3V / 2A at Neutral Axis</span>
              </div>
              <svg viewBox="0 0 360 135" className="w-full h-32" direction="ltr">
                <line x1="90" y1="14" x2="90" y2="122" stroke="#64748b" strokeWidth="1.4" />
                <line x1="30" y1="68" x2="330" y2="68" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 3" />
                <path
                  d="M 90,20 Q 290,68 90,116 Z"
                  fill="rgba(16,185,129,0.28)"
                  stroke="#10b981"
                  strokeWidth="2.2"
                />
                <line x1="90" y1="68" x2="188" y2="68" stroke="#64B5FF" strokeWidth="2.4" />
                <polygon points="196,68 186,63 186,73" fill="#64B5FF" />
                <text x="202" y="64" fontSize="10.5" fontWeight="700" fill="#64B5FF">τ_max at Neutral Axis</text>
                <text x="102" y="18" fontSize="10" fill="#94a3b8">τ = 0 at Surfaces</text>
                <text x="102" y="128" fontSize="10" fill="#94a3b8">τ = 0 at Surfaces</text>
              </svg>
            </div>
          </div>
        ) : (
          /* Phases 1–4: Stacked SFD, BMD, Slope & Deflection Blueprint Plots */
          <svg viewBox={`0 0 ${wSvg} 292`} className="w-full h-auto" direction="ltr">
            <defs>
              <pattern id="cyanHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(34,211,238,0.35)" strokeWidth="1.2" />
              </pattern>
              <pattern id="roseHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(244,63,94,0.35)" strokeWidth="1.2" />
              </pattern>
              <pattern id="greenHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(16,185,129,0.35)" strokeWidth="1.2" />
              </pattern>
            </defs>

            {/* Dashed vertical projection guides */}
            <line x1={x0} y1="6" x2={x0} y2="286" stroke="rgba(148,163,184,0.28)" strokeDasharray="4 4" />
            <line x1={xLoadPx} y1="6" x2={xLoadPx} y2="286" stroke="rgba(248,113,113,0.45)" strokeDasharray="4 4" />

            {/* 1. SHEAR FORCE DIAGRAM (SFD) */}
            <g transform="translate(0, 8)" opacity={0.3 + 0.7 * revealSFD}>
              <text x={wSvg / 2} y="10" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#22d3ee">
                SHEAR FORCE DIAGRAM (SFD) · V(x) = -P
              </text>
              <line x1={x0} y1="20" x2={xEnd} y2="20" stroke="#475569" strokeWidth="1.2" />
              <polygon
                points={`${x0},20 ${x0 + (xLoadPx - x0) * Math.max(0.15, revealSFD)},20 ${x0 + (xLoadPx - x0) * Math.max(0.15, revealSFD)},56 ${x0},56`}
                fill="url(#cyanHatch)"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              <text x={x0 - 8} y="24" textAnchor="end" fontSize="10" fill="#94a3b8">0</text>
              <text x={x0 - 8} y="58" textAnchor="end" fontSize="10" fill="#22d3ee">-P</text>
              <text x={(x0 + xLoadPx) * 0.5} y="43" textAnchor="middle" fontSize="11" fontWeight="700" fill="#67e8f9">
                V_max = -P = -{P_val} kN
              </text>
            </g>

            {/* 2. BENDING MOMENT DIAGRAM (BMD) */}
            <g transform="translate(0, 80)" opacity={0.3 + 0.7 * revealBMD}>
              <text x={wSvg / 2} y="10" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fb7185">
                BENDING MOMENT (BMD) · M(x) = -P·x
              </text>
              <line x1={x0} y1="20" x2={xEnd} y2="20" stroke="#475569" strokeWidth="1.2" />
              <polygon
                points={`${x0},20 ${x0 + (xLoadPx - x0) * Math.max(0.15, revealBMD)},20 ${x0},62`}
                fill="url(#roseHatch)"
                stroke="#f43f5e"
                strokeWidth="2"
              />
              <text x={x0 + 8} y="15" fontSize="10.5" fontWeight="700" fill="#fda4af">
                {aRatio < 0.94
                  ? `M_max = -P·a = -${(P_val * aRatio * L_val).toFixed(0)} kN·m`
                  : `M_max = -P·L = -${(P_val * aRatio * L_val).toFixed(0)} kN·m`}
              </text>
              <text x={xLoadPx + 8} y="25" fontSize="10" fill="#94a3b8">M = 0</text>
            </g>

            {/* 3. SLOPE VARIATION DIAGRAM */}
            <g transform="translate(0, 152)" opacity={0.3 + 0.7 * revealSlope}>
              <text x={wSvg / 2} y="10" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#34d399">
                SLOPE VARIATION DIAGRAM · θ_max = PL² / (2EI)
              </text>
              <line x1={x0} y1="20" x2={xEnd} y2="20" stroke="#475569" strokeWidth="1.2" />
              <polygon
                points={`${x0},20 ${slopePts.join(' ')} ${xEnd},20`}
                fill="url(#greenHatch)"
                stroke="#10b981"
                strokeWidth="2"
              />
              <text x={x0 + 8} y="16" fontSize="10" fill="#94a3b8">θ = 0</text>
              <text x={xEnd - 6} y="66" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#6ee7b7">
                θ_max = PL² / 2EI
              </text>
            </g>

            {/* 4. DEFLECTION VARIATION DIAGRAM */}
            <g transform="translate(0, 224)" opacity={0.3 + 0.7 * revealDefl}>
              <text x={wSvg / 2} y="10" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#c084fc">
                DEFLECTION VARIATION DIAGRAM · δ(x) = Px²(3L - x) / (6EI)
              </text>
              <line x1={x0} y1="20" x2={xEnd} y2="20" stroke="#475569" strokeWidth="1.2" />
              <polygon
                points={`${x0},20 ${deflPts.join(' ')} ${xEnd},20`}
                fill="rgba(168,85,247,0.22)"
                stroke="#a855f7"
                strokeWidth="2.2"
              />
              <text x={xEnd - 6} y="66" textAnchor="end" fontSize="10.5" fontWeight="700" fill="#d8b4fe">
                δ_max = PL³ / 3EI
              </text>
            </g>
          </svg>
        )}
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="border-t border-slate-800 bg-[#0D1720] px-3.5 py-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
 type="button"
 onClick={() => setDockOpen((v) => !v)}
 className="text-xs font-semibold text-slate-300 hover:text-cyan-300 flex items-center gap-1.5 cursor-pointer"
 >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
            <span>{dockOpen ? t('بستن پنل کنترل', 'Hide Controls') : t('باز کردن پنل کنترل', 'Show Controls')}</span>
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>

          <div className="flex items-center gap-2 text-xs">
            <button
 type="button"
 onClick={() => setIsPlaying((v) => !v)}
 className="px-3 py-1 rounded-lg font-semibold bg-cyan-600 hover:bg-cyan-500 text-white flex items-center gap-1 cursor-pointer"
 >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? t('توقف', 'Pause') : t('پخش', 'Play')}</span>
            </button>
            <button
 type="button"
 onClick={() => {
 resetCamRef.current += 1;
 stateRef.current.resetCam = resetCamRef.current;
 }}
 className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1 cursor-pointer"
 >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('دوربین', 'Reset View')}</span>
            </button>
          </div>
        </div>

        {dockOpen && (
          <div className="pt-2.5 mt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-4 text-xs">
            <label className="flex-1 min-w-[200px] space-y-1">
              <div className="flex justify-between font-semibold text-slate-300">
                <span>{t('تایم‌لاین کامل ویدیو (تیر → دیاگرام‌ها → شکست ۴۵° → مقطع)', 'Full Animation Timeline')}</span>
                <span className="font-mono-tabular text-cyan-300" dir="ltr">
                  {Math.round(progress * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.99}
                step={0.01}
                value={progress}
                onChange={(e) => {
                  setIsPlaying(false);
                  setProgress(parseFloat(e.target.value));
                }}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </label>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">{t('سرعت:', 'Speed:')}</span>
              {[0.5, 1.0, 1.6].map((sp) => (
                <button
 key={sp}
 type="button"
 onClick={() => setSpeed(sp)}
 className={`px-2 py-1 rounded font-mono-tabular font-semibold cursor-pointer ${
 speed === sp ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-300'
 }`}
 >
                  {sp}×
                </button>
              ))}
            </div>

            {activePhaseIdx === 3 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-orange-950/80 border border-orange-500/40 text-orange-300 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                {t('شکست برشی ۴۵° و کاپ-اند-کون', '45° Shear & Cup-Cone Fracture')}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
