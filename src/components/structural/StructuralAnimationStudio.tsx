import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Columns,
  Cpu,
  Flame,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { TextbookMath } from '../lesson/TextbookMath';
import { UniversityGlassButton } from '../university-glass';
import { CantileverVideoReplica } from '../mechanics/CantileverVideoReplica';
import { TopicAnimationPlayer, TOPIC_ANIM_META, TopicAnimId } from '../animations/TopicAnimationPlayer';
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
  markSharedMaterials,
} from '../../platform/webgl/webgl_lifecycle';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

import type { AnimationSceneId } from '../../contracts/calculator_modes';
export type { AnimationSceneId };
export type LabSubMode = 'dual_utm' | 'rc_flow';

interface StructuralAnimationStudioProps {
  langMode: LangMode;
  initialScene?: AnimationSceneId;
  theme?: 'light' | 'dark';
  compact?: boolean;
}

// ---------------------------------------------------------------------------
// Module-scope reusable math objects (zero per-frame GC allocations)
// ---------------------------------------------------------------------------
const _color = new THREE.Color();
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _mat4 = new THREE.Matrix4();
const _scale = new THREE.Vector3();

const STAGE_GROUND_Y = -1.45;
const CAMERA_PRESETS: Record<AnimationSceneId, { pos: [number, number, number]; target: [number, number, number] }> = {
  tension_comp: { pos: [0.3, 1.35, 6.2], target: [0, 0.1, 0] },
  cantilever: { pos: [2.4, 1.85, 5.4], target: [0.2, -0.05, 0] },
  cross_section: { pos: [2.8, 1.45, 4.1], target: [0, 0.1, 0] },
  material_lab: { pos: [0.6, 1.4, 6.4], target: [0, 0.1, 0] },
};

// Scientific thermal FEM palette: cyan-blue (low / tensile elastic) -> emerald -> amber -> crimson-orange (peak / crush)
function femThermalColor(intensity01: number, signedMode: 'mag' | 'signed', out: THREE.Color): THREE.Color {
  const t = Math.max(-1, Math.min(1, intensity01));
  if (signedMode === 'signed') {
    if (t >= 0) {
      // 0 -> emerald-teal, +1 -> hot crimson-orange (compression / peak)
      if (t < 0.5) {
        const k = t * 2;
        out.setRGB(0.06 + 0.89 * k, 0.72 + 0.12 * k, 0.58 - 0.44 * k);
      } else {
        const k = (t - 0.5) * 2;
        out.setRGB(0.95 + 0.04 * k, 0.84 - 0.66 * k, 0.14 - 0.04 * k);
      }
    } else {
      // 0 -> emerald-teal, -1 -> luminous cyan-cobalt (tension)
      const a = -t;
      if (a < 0.5) {
        const k = a * 2;
        out.setRGB(0.06 - 0.02 * k, 0.72 + 0.08 * k, 0.58 + 0.36 * k);
      } else {
        const k = (a - 0.5) * 2;
        out.setRGB(0.04 + 0.12 * k, 0.80 - 0.34 * k, 0.94 + 0.05 * k);
      }
    }
    return out;
  }

  const m = Math.max(0, Math.min(1, t));
  if (m < 0.33) {
    const k = m / 0.33;
    out.setRGB(0.05 + 0.03 * k, 0.45 + 0.35 * k, 0.92 - 0.22 * k);
  } else if (m < 0.68) {
    const k = (m - 0.33) / 0.35;
    out.setRGB(0.08 + 0.88 * k, 0.80 - 0.08 * k, 0.70 - 0.58 * k);
  } else {
    const k = (m - 0.68) / 0.32;
    out.setRGB(0.96 + 0.03 * k, 0.72 - 0.56 * k, 0.12 - 0.04 * k);
  }
  return out;
}

function createProceduralTexture(kind: 'steel' | 'concrete' | 'grid', isDark: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    if (kind === 'steel') {
      ctx.fillStyle = '#8b95a5';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const v = 132 + Math.floor(Math.sin(y * 0.7) * 10 + ((y * 19) % 14) - 7);
        ctx.fillStyle = `rgb(${v},${v + 5},${v + 12})`;
        ctx.fillRect(0, y, 256, 1);
      }
    } else if (kind === 'concrete') {
      ctx.fillStyle = '#94989e';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        const shade = 115 + ((i * 29) % 55);
        ctx.fillStyle = `rgba(${shade},${shade - 2},${shade - 4},0.45)`;
        ctx.fillRect(x, y, 2 + (i % 3), 2 + ((i + 1) % 2));
      }
    } else {
      ctx.fillStyle = isDark ? '#0e181e' : '#f1f5f9';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = isDark ? 'rgba(56,189,248,0.14)' : 'rgba(15,118,110,0.13)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= 256; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 256);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(256, i);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (kind === 'grid') tex.repeat.set(12, 12);
  return tex;
}

function createExtrudedWSection(
  length: number,
  steps: number,
  flangeW = 0.46,
  halfH = 0.34,
  flangeT = 0.085,
  webT = 0.075,
  alongAxis: 'x' | 'y' = 'x'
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
    const subdiv = 3;
    for (let s = 1; s <= subdiv; s++) {
      const f = s / subdiv;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps,
    bevelEnabled: false,
  });

  if (alongAxis === 'x') {
    geo.rotateY(Math.PI / 2);
    geo.translate(-length / 2, 0, 0);
  } else {
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -length / 2, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

function prepDeformableGeometry(geo: THREE.BufferGeometry): {
  orig: Float32Array;
  colorAttr: THREE.BufferAttribute;
} {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const orig = new Float32Array(pos.array);
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = 0.08;
    colors[i * 3 + 1] = 0.7;
    colors[i * 3 + 2] = 0.65;
  }
  const colorAttr = new THREE.BufferAttribute(colors, 3);
  geo.setAttribute('color', colorAttr);
  return { orig, colorAttr };
}

function createArrowMesh(mat: THREE.Material, shaftLen = 0.55, headR = 0.13, headH = 0.26): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.35, headR * 0.35, shaftLen, 14), mat);
  shaft.position.y = headH + shaftLen * 0.5;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(headR, headH, 14), mat);
  tip.rotation.x = Math.PI;
  tip.position.y = headH * 0.5;
  g.add(shaft, tip);
  return g;
}

function createBasePlinth(
  x: number,
  z: number,
  w: number,
  h: number,
  d: number,
  plinthMat: THREE.Material,
  boltMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plinthMat);
  plate.position.set(x, STAGE_GROUND_Y + h * 0.5, z);
  plate.castShadow = true;
  plate.receiveShadow = true;
  g.add(plate);

  const boltGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.06, 6);
  const ox = w * 0.38;
  const oz = d * 0.38;
  [
    [ox, oz],
    [-ox, oz],
    [ox, -oz],
    [-ox, -oz],
  ].forEach(([bx, bz]) => {
    const b = new THREE.Mesh(boltGeo, boltMat);
    b.position.set(x + bx, STAGE_GROUND_Y + h + 0.03, z + bz);
    g.add(b);
  });
  return g;
}

const SCENE_TABS: Array<{
  id: AnimationSceneId;
  fa: string;
  en: string;
  tagFa: string;
  tagEn: string;
}> = [
  {
    id: 'tension_comp',
    fa: '۱. کشش در برابر فشار و کمانش',
    en: '1. Tension vs Compression',
    tagFa: 'گلویی‌شدن و لهیدگی FEM',
    tagEn: 'FEM Necking & Buckling',
  },
  {
    id: 'cantilever',
    fa: '۲. تیر طره‌ای، نمودارها و شکست ۴۵°',
    en: '2. Cantilever V/M/θ/δ & Fracture',
    tagFa: 'چهار نمودار هم‌زمان + جرقه',
    tagEn: 'Live 4-Plot + Shear Rupture',
  },
  {
    id: 'cross_section',
    fa: '۳. توزیع سه‌بعدی تنش خمشی و برشی',
    en: '3. 3D Section σ & τ Prisms',
    tagFa: 'مقطع I و مستطیل',
    tagEn: 'σ = My/I & τ = VQ/Ib',
  },
  {
    id: 'material_lab',
    fa: '۴. تست کشش فولاد vs بتن + جریان نیرو',
    en: '4. Steel vs Concrete & Load Path',
    tagFa: 'منحنی σ–ε و انتقال بار به خاک',
    tagEn: 'Dual UTM + RC Frame Flow',
  },
];

export const StructuralAnimationStudio: React.FC<StructuralAnimationStudioProps> = ({
  langMode,
  initialScene = 'tension_comp',
  theme,
  compact = false,
}) => {
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [activeScene, setActiveScene] = useState<AnimationSceneId>(initialScene);
  const [labSubMode, setLabSubMode] = useState<LabSubMode>('dual_utm');
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion());
  const [progress, setProgress] = useState<number>(0.42); // 0..1 timeline scrub
  const [speed, setSpeed] = useState<number>(1.0);
  const [loadPosition, setLoadPosition] = useState<number>(0.85); // Cantilever a/L (0.25..1.0)
  const [momentLevel, setMomentLevel] = useState<number>(0.78); // Cross section M ratio
  const [shearLevel, setShearLevel] = useState<number>(0.72); // Cross section V ratio
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);
  const [selectedChapterAnim, setSelectedChapterAnim] = useState<TopicAnimId | null>(null);

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const camResetTickRef = useRef<number>(0);
  const lastEmittedProgressRef = useRef<number>(Number.NaN);
  const syncExternalLoopRef = useRef<(() => void) | null>(null);

  const stateRef = useRef({
    activeScene,
    labSubMode,
    isPlaying,
    progress,
    speed,
    loadPosition,
    momentLevel,
    shearLevel,
    isDark: theme ? theme === 'dark' : false,
    resetCamCounter: 0,
    isExternalReplicaActive: initialScene === 'cantilever',
  });

  useEffect(() => {
    stateRef.current.activeScene = activeScene;
    stateRef.current.labSubMode = labSubMode;
    stateRef.current.isPlaying = isPlaying;
    if (Math.abs(progress - lastEmittedProgressRef.current) > 1e-6) {
      stateRef.current.progress = progress;
    }
    stateRef.current.speed = speed;
    stateRef.current.loadPosition = loadPosition;
    stateRef.current.momentLevel = momentLevel;
    stateRef.current.shearLevel = shearLevel;
    const nextExternal = Boolean(selectedChapterAnim || activeScene === 'cantilever');
    const externalChanged = stateRef.current.isExternalReplicaActive !== nextExternal;
    stateRef.current.isExternalReplicaActive = nextExternal;
    stateRef.current.isDark = theme
      ? theme === 'dark'
      : typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    if (externalChanged) {
      syncExternalLoopRef.current?.();
    }
  }, [activeScene, labSubMode, isPlaying, progress, speed, loadPosition, momentLevel, shearLevel, theme, selectedChapterAnim]);

  const handleResetCamera = () => {
    camResetTickRef.current += 1;
    stateRef.current.resetCamCounter = camResetTickRef.current;
  };

  // -------------------------------------------------------------------------
  // Synchronized Engineering Telemetry Values (Zero NaN, pure deterministic)
  // -------------------------------------------------------------------------
  const telemetry = useMemo(() => {
    const p = Math.max(0, Math.min(1, progress));
    if (activeScene === 'tension_comp') {
      const axialForceKN = p * 520;
      const elongMM = p <= 0.65 ? p * 3.8 : 2.47 + Math.pow(p - 0.65, 1.5) * 28;
      const shortenMM = p * 3.1;
      const tensileMPa = p * 440;
      const compMPa = p * 485;
      const buckled = p > 0.72;
      const necking = p > 0.65;
      return { axialForceKN, elongMM, shortenMM, tensileMPa, compMPa, buckled, necking };
    }
    if (activeScene === 'cantilever') {
      const L = 4.0;
      const a = Math.max(0.25, Math.min(1, loadPosition)) * L;
      const P_kN = p * 120; // climbs up to 120 kN overload
      const EI = 18500; // kN*m^2
      const Mmax = P_kN * a;
      const thetaMax = (P_kN * a * a) / (2 * EI); // rad
      const deltaMaxMM = (((P_kN * a * a) / (6 * EI)) * (3 * L - a)) * 1000;
      const fractured = p > 0.85;
      return { L, a, P_kN, Mmax, thetaMax, deltaMaxMM, fractured };
    }
    if (activeScene === 'cross_section') {
      const M_kNm = momentLevel * 180;
      const V_kN = shearLevel * 140;
      const sigmaMaxMPa = M_kNm * 1.18;
      const tauMaxMPa = V_kN * 0.42;
      return { M_kNm, V_kN, sigmaMaxMPa, tauMaxMPa };
    }
    // material_lab
    const steelForceKN = Math.min(520, p * 560);
    const steelYielded = p > 0.46;
    const steelNecking = p > 0.72;
    const concreteForceKN = Math.min(300, p * 410);
    const concreteFractured = p > 0.73;
    return { steelForceKN, steelYielded, steelNecking, concreteForceKN, concreteFractured };
  }, [activeScene, progress, loadPosition, momentLevel, shearLevel]);

  // -------------------------------------------------------------------------
  // Main WebGL Studio Lifecycle
  // -------------------------------------------------------------------------
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const initW = Math.max(320, container.clientWidth || 720);
    const initH = Math.max(260, container.clientHeight || 390);
    renderer.setSize(initW, initH);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    configureInteractiveWebGLCanvas(renderer.domElement);

    const scene = new THREE.Scene();
    const applyBackground = (dark: boolean) => {
      const bg = dark ? 0x0b141a : 0xeef3f8;
      scene.background = new THREE.Color(bg);
      scene.fog = new THREE.Fog(bg, 12, 32);
    };
    let lastDark = stateRef.current.isDark;
    applyBackground(lastDark);

    // Mandatory studio environment reflections (disposes RoomEnvironment + PMREM immediately)
    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 80);
    const initPreset = CAMERA_PRESETS[stateRef.current.activeScene];
    camera.position.set(...initPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.target.set(...initPreset.target);
    controls.update();

    let camTransitionActive = false;
    const camGoalPos = new THREE.Vector3(...initPreset.pos);
    const camGoalTarget = new THREE.Vector3(...initPreset.target);
    controls.addEventListener('start', () => {
      camTransitionActive = false;
    });

    // 3-point warm/cool studio lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x334155, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.65);
    keyLight.position.set(5.5, 8.5, 5.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.72);
    rimLight.position.set(-5.5, 3.8, -4.5);
    scene.add(rimLight);

    // Procedural Textures
    const steelTex = createProceduralTexture('steel', lastDark);
    const concreteTex = createProceduralTexture('concrete', lastDark);
    const gridTex = createProceduralTexture('grid', lastDark);
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    steelTex.anisotropy = maxAniso;
    concreteTex.anisotropy = maxAniso;
    gridTex.anisotropy = maxAniso;

    // Ground Lab Floor
    const floorMat = new THREE.MeshStandardMaterial({
      map: gridTex,
      roughness: 0.75,
      metalness: 0.08,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = STAGE_GROUND_Y;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Shared Studio Materials (distinct roughness & metalness across adjacent parts)
    const darkFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.48,
    });
    const brushedGripMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      color: 0xcbd5e1,
      roughness: 0.22,
      metalness: 0.88,
    });
    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      color: 0xa1a7b0,
      roughness: 0.88,
      metalness: 0.04,
    });
    const boltMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.92,
    });
    const tensionArrowMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.25,
    });
    const compArrowMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.25,
    });
    const loadArrowMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.52,
      roughness: 0.28,
      metalness: 0.2,
    });
    const rebarMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.25,
      metalness: 0.78,
    });
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xfdba74,
    });
    const sharedTextures = new Set<unknown>([steelTex, concreteTex, gridTex]);
    markSharedMaterials(
      floorMat,
      darkFrameMat,
      brushedGripMat,
      concreteMat,
      boltMat,
      tensionArrowMat,
      compArrowMat,
      loadArrowMat,
      rebarMat,
      sparkMat
    );

    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    type SceneUpdater = (p: number, dt: number, elapsed: number) => void;
    let activeUpdater: SceneUpdater = () => {};

    // =======================================================================
    // SCENE BUILDER
    // =======================================================================
    const buildActiveStage = (sceneId: AnimationSceneId, subMode: LabSubMode) => {
      disposeThreeTree(stageRoot, { includeShared: false, excludeTextures: sharedTextures });
      stageRoot.clear();

      // ---------------------------------------------------------------------
      // 1. TENSION VS COMPRESSION + NECKING & BUCKLING
      // ---------------------------------------------------------------------
      if (sceneId === 'tension_comp') {
        const colH = 2.15;
        const leftX = -1.65;
        const rightX = 1.65;

        // Ground plinths & anchor bolts
        stageRoot.add(createBasePlinth(leftX, 0, 1.35, 0.14, 1.05, darkFrameMat, boltMat));
        stageRoot.add(createBasePlinth(rightX, 0, 1.35, 0.14, 1.05, darkFrameMat, boltMat));

        // Portal guide posts (framing each column)
        [-0.56, 0.56].forEach((dx) => {
          const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.75, 12), brushedGripMat);
          postL.position.set(leftX + dx, STAGE_GROUND_Y + 0.14 + 1.375, -0.34);
          postL.castShadow = true;
          stageRoot.add(postL);

          const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.75, 12), brushedGripMat);
          postR.position.set(rightX + dx, STAGE_GROUND_Y + 0.14 + 1.375, -0.34);
          postR.castShadow = true;
          stageRoot.add(postR);
        });

        // Hydraulic crossheads
        const leftCross = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.85), brushedGripMat);
        leftCross.castShadow = true;
        const rightCross = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 0.85), brushedGripMat);
        rightCross.castShadow = true;
        stageRoot.add(leftCross, rightCross);

        // Tension I-column (Left)
        const tensGeo = createExtrudedWSection(colH, 36, 0.54, 0.24, 0.085, 0.075, 'y');
        const tensData = prepDeformableGeometry(tensGeo);
        const femMat = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.34,
          metalness: 0.58,
        });
        const tensMesh = new THREE.Mesh(tensGeo, femMat);
        tensMesh.position.set(leftX, STAGE_GROUND_Y + 0.14 + colH * 0.5, 0);
        tensMesh.castShadow = true;
        stageRoot.add(tensMesh);

        // Compression I-column (Right)
        const compGeo = createExtrudedWSection(colH, 36, 0.54, 0.24, 0.085, 0.075, 'y');
        const compData = prepDeformableGeometry(compGeo);
        const compMesh = new THREE.Mesh(compGeo, femMat.clone());
        compMesh.position.set(rightX, STAGE_GROUND_Y + 0.14 + colH * 0.5, 0);
        compMesh.castShadow = true;
        stageRoot.add(compMesh);

        // Hydraulic force arrows
        const pullUpArrow = createArrowMesh(tensionArrowMat, 0.55, 0.13, 0.26);
        pullUpArrow.rotation.z = Math.PI; // points UP
        stageRoot.add(pullUpArrow);

        const pushDownArrow = createArrowMesh(compArrowMat, 0.55, 0.13, 0.26);
        stageRoot.add(pushDownArrow);

        // Buckling & Crush Spark Particles (InstancedMesh)
        const sparkCount = 26;
        const sparkInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.036, 0), sparkMat, sparkCount);
        sparkInst.frustumCulled = false;
        sparkInst.visible = false;
        stageRoot.add(sparkInst);

        activeUpdater = (p, _dt, elapsed) => {
          // Left: Tension elongation + necking at mid-height
          const stretch = p <= 0.65 ? p * 0.24 : 0.156 + Math.pow(p - 0.65, 1.35) * 0.85;
          const neckFactor = p > 0.62 ? Math.min(0.46, (p - 0.62) * 1.15) : 0;

          const tPos = tensGeo.attributes.position as THREE.BufferAttribute;
          const tCol = tensData.colorAttr;
          for (let i = 0; i < tPos.count; i++) {
            const ox = tensData.orig[i * 3];
            const oy = tensData.orig[i * 3 + 1];
            const oz = tensData.orig[i * 3 + 2];
            const yNorm = (oy + colH * 0.5) / colH; // 0 bottom .. 1 top
            const neckBell = Math.exp(-Math.pow((yNorm - 0.52) / 0.18, 2));
            const lateralContract = 1 - p * 0.08 - neckFactor * neckBell;
            tPos.setXYZ(i, ox * lateralContract, oy * (1 + stretch) + stretch * colH * 0.5, oz * lateralContract);

            const stressNorm = Math.min(1, p * 0.62 + neckFactor * neckBell * 1.15);
            // Tension rendered as luminous cyan -> intense cobalt/violet -> warning amber at neck
            femThermalColor(neckFactor > 0.15 && neckBell > 0.55 ? 0.55 + stressNorm * 0.45 : -stressNorm, 'signed', _color);
            tCol.setXYZ(i, _color.r, _color.g, _color.b);
          }
          tPos.needsUpdate = true;
          tCol.needsUpdate = true;
          tensGeo.computeVertexNormals();

          const leftTopY = STAGE_GROUND_Y + 0.14 + colH * (1 + stretch);
          leftCross.position.set(leftX, leftTopY + 0.08, 0);
          pullUpArrow.position.set(leftX, leftTopY + 0.24, 0);
          const arrowPulse = 0.78 + 0.45 * p;
          pullUpArrow.scale.set(1, arrowPulse, 1);

          // Right: Compression shortening + lateral bulge -> Euler Buckling sway
          const shorten = p * 0.21;
          const bulge = p * 0.18;
          const buckleAmp = p > 0.58 ? Math.pow((p - 0.58) / 0.42, 1.4) * 0.44 : 0;

          const cPos = compGeo.attributes.position as THREE.BufferAttribute;
          const cCol = compData.colorAttr;
          for (let i = 0; i < cPos.count; i++) {
            const ox = compData.orig[i * 3];
            const oy = compData.orig[i * 3 + 1];
            const oz = compData.orig[i * 3 + 2];
            const yNorm = (oy + colH * 0.5) / colH;
            const sinMode = Math.sin(Math.PI * yNorm);
            const xSway = buckleAmp * sinMode;
            const latScale = 1 + bulge * sinMode;
            const yNew = (oy + colH * 0.5) * (1 - shorten) - colH * 0.5;
            cPos.setXYZ(i, ox * latScale + xSway, yNew, oz * latScale);

            const hot = Math.min(1, p * 0.6 + sinMode * (0.25 * p + buckleAmp * 1.35));
            femThermalColor(hot, 'mag', _color);
            cCol.setXYZ(i, _color.r, _color.g, _color.b);
          }
          cPos.needsUpdate = true;
          cCol.needsUpdate = true;
          compGeo.computeVertexNormals();

          const rightTopY = STAGE_GROUND_Y + 0.14 + colH * (1 - shorten);
          rightCross.position.set(rightX, rightTopY + 0.08, 0);
          pushDownArrow.position.set(rightX, rightTopY + 0.18 + 0.85 * arrowPulse, 0);
          pushDownArrow.scale.set(1, arrowPulse, 1);

          // Buckling crush sparks at peak compression
          if (p > 0.74) {
            sparkInst.visible = true;
            const burst = (elapsed * 2.4) % 1;
            const originX = rightX + buckleAmp * 0.95;
            const originY = STAGE_GROUND_Y + 0.14 + colH * (1 - shorten) * 0.5;
            for (let s = 0; s < sparkCount; s++) {
              const ang = s * 2.39996 + Math.floor(elapsed * 2.4) * 0.7;
              const elev = ((s % 7) - 3) * 0.28;
              const rad = 0.08 + burst * (0.45 + (s % 5) * 0.14);
              _vA.set(
                originX + Math.cos(ang) * rad,
                originY + elev * rad - burst * burst * 0.45,
                Math.sin(ang) * rad
              );
              const sc = Math.max(0.01, 1 - burst);
              _scale.set(sc, sc, sc);
              _quat.setFromEuler(_euler.set(elapsed + s, s, 0));
              _mat4.compose(_vA, _quat, _scale);
              sparkInst.setMatrixAt(s, _mat4);
            }
            sparkInst.instanceMatrix.needsUpdate = true;
          } else {
            sparkInst.visible = false;
          }
        };
      }

      // ---------------------------------------------------------------------
      // 2. CANTILEVER BEAM + SYNCHRONIZED V/M/theta/delta + 45deg FRACTURE
      // ---------------------------------------------------------------------
      else if (sceneId === 'cantilever') {
        const beamLen = 3.6;
        const wallX = -1.95;
        const beamY = 0.15;

        // Concrete & Steel Anchor Wall (left fixed support)
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.35, 1.55), concreteMat);
        wall.position.set(wallX - 0.12, STAGE_GROUND_Y + 1.175, 0);
        wall.castShadow = true;
        wall.receiveShadow = true;
        stageRoot.add(wall);

        const embedPlate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.85), darkFrameMat);
        embedPlate.position.set(wallX + 0.22, beamY, 0);
        stageRoot.add(embedPlate);

        // Clamping Anchor Bolts
        const boltGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.16, 6);
        boltGeo.rotateZ(Math.PI / 2);
        [
          [0.36, 0.28],
          [0.36, -0.28],
          [-0.36, 0.28],
          [-0.36, -0.28],
        ].forEach(([by, bz]) => {
          const b = new THREE.Mesh(boltGeo, boltMat);
          b.position.set(wallX + 0.25, beamY + by, bz);
          stageRoot.add(b);
        });

        // Ghost Undeformed Reference Outline
        const ghostMat = new THREE.MeshBasicMaterial({
          color: 0x64748b,
          wireframe: true,
          transparent: true,
          opacity: 0.18,
        });
        const ghostBeam = new THREE.Mesh(new THREE.BoxGeometry(beamLen, 0.44, 0.34), ghostMat);
        ghostBeam.position.set(wallX + 0.24 + beamLen * 0.5, beamY, 0);
        stageRoot.add(ghostBeam);

        // Deformable FEM W-Beam
        const beamGeo = createExtrudedWSection(beamLen, 48, 0.38, 0.23, 0.065, 0.06, 'x');
        const beamData = prepDeformableGeometry(beamGeo);
        const beamMat = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.32,
          metalness: 0.58,
        });
        const beamMesh = new THREE.Mesh(beamGeo, beamMat);
        beamMesh.position.set(wallX + 0.24 + beamLen * 0.5, beamY, 0);
        beamMesh.castShadow = true;
        stageRoot.add(beamMesh);

        // Moving Hydraulic Load Arrow P
        const loadArrow = createArrowMesh(loadArrowMat, 0.65, 0.14, 0.28);
        stageRoot.add(loadArrow);

        // 45-deg Shear Crack Planes near root (visible above 82% load)
        const crackMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xea580c,
          emissiveIntensity: 0.9,
          roughness: 0.4,
          side: THREE.DoubleSide,
        });
        const crackGroup = new THREE.Group();
        const crack1 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.035, 0.42), crackMat);
        crack1.rotation.z = -Math.PI / 4;
        const crack2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.42), crackMat);
        crack2.position.set(0.24, -0.04, 0);
        crack2.rotation.z = -Math.PI / 4;
        crackGroup.add(crack1, crack2);
        crackGroup.position.set(wallX + 0.48, beamY, 0);
        crackGroup.visible = false;
        stageRoot.add(crackGroup);

        // Fracture Sparks
        const sparkCount = 24;
        const sparkInst = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.032, 0), sparkMat, sparkCount);
        sparkInst.frustumCulled = false;
        sparkInst.visible = false;
        stageRoot.add(sparkInst);

        activeUpdater = (p, _dt, elapsed) => {
          const aRatio = Math.max(0.25, Math.min(1, stateRef.current.loadPosition));
          const maxTipDrop = p * 0.85 * Math.pow(aRatio, 1.6);
          const posAttr = beamGeo.attributes.position as THREE.BufferAttribute;
          const colAttr = beamData.colorAttr;

          for (let i = 0; i < posAttr.count; i++) {
            const ox = beamData.orig[i * 3];
            const oy = beamData.orig[i * 3 + 1];
            const oz = beamData.orig[i * 3 + 2];
            const xNorm = (ox + beamLen * 0.5) / beamLen; // 0 fixed .. 1 free

            // Exact Euler-Bernoulli cantilever deflection shape under point load at aRatio
            let wNorm = 0;
            let slope = 0;
            let momentRatio = 0;
            if (xNorm <= aRatio) {
              wNorm = (xNorm * xNorm * (3 * aRatio - xNorm)) / Math.max(0.05, 2 * Math.pow(aRatio, 3));
              slope = (3 * xNorm * (2 * aRatio - xNorm)) / Math.max(0.05, 2 * Math.pow(aRatio, 3));
              momentRatio = (aRatio - xNorm) / aRatio;
            } else {
              const wAtA = 1.0;
              const slopeAtA = (3 * aRatio * aRatio) / Math.max(0.05, 2 * Math.pow(aRatio, 3));
              wNorm = wAtA + slopeAtA * (xNorm - aRatio);
              slope = slopeAtA;
              momentRatio = 0;
            }

            const yDrop = -maxTipDrop * wNorm;
            const rotTilt = -maxTipDrop * 0.14 * slope;
            const xDef = ox - oy * Math.sin(rotTilt);
            const yDef = oy * Math.cos(rotTilt) + yDrop;
            posAttr.setXYZ(i, xDef, yDef, oz);

            // Bending stress: top fiber tension (+), bottom fiber compression (-), peak at fixed wall
            const bendingMag = momentRatio * Math.abs(oy / 0.23) * p;
            const shearHot = xNorm < 0.16 && p > 0.7 ? (1 - xNorm / 0.16) * (p - 0.7) * 2.5 : 0;
            const heat = Math.min(1, bendingMag * 0.95 + shearHot);
            femThermalColor(heat, 'mag', _color);
            colAttr.setXYZ(i, _color.r, _color.g, _color.b);
          }
          posAttr.needsUpdate = true;
          colAttr.needsUpdate = true;
          beamGeo.computeVertexNormals();

          // Position load arrow right on deflected top flange at x = aRatio
          const xLoad = wallX + 0.24 + beamLen * aRatio;
          const loadDrop = -maxTipDrop * 1.0;
          loadArrow.position.set(xLoad, beamY + 0.24 + loadDrop + 0.04, 0);
          loadArrow.scale.set(1, 0.65 + p * 0.75, 1);

          // Overload 45deg shear fracture & sparks
          if (p > 0.82) {
            const fProg = Math.min(1, (p - 0.82) / 0.18);
            crackGroup.visible = true;
            crackGroup.scale.set(0.5 + 0.65 * fProg, 0.6 + 0.8 * fProg, 1);
            crackMat.emissiveIntensity = 0.75 + 0.45 * Math.sin(elapsed * 12);

            sparkInst.visible = true;
            const burst = (elapsed * 2.6) % 1;
            const cx = wallX + 0.42;
            const cy = beamY;
            for (let s = 0; s < sparkCount; s++) {
              const ang = s * 2.39996 + Math.floor(elapsed * 2.6) * 0.9;
              const rad = 0.06 + burst * (0.4 + (s % 4) * 0.16);
              _vA.set(cx + Math.cos(ang) * rad * 0.7, cy + Math.sin(ang) * rad - burst * burst * 0.35, (s % 5 - 2) * 0.12);
              const sc = Math.max(0.01, 1 - burst);
              _scale.set(sc, sc, sc);
              _quat.identity();
              _mat4.compose(_vA, _quat, _scale);
              sparkInst.setMatrixAt(s, _mat4);
            }
            sparkInst.instanceMatrix.needsUpdate = true;
          } else {
            crackGroup.visible = false;
            sparkInst.visible = false;
          }
        };
      }

      // ---------------------------------------------------------------------
      // 3. 3D CUTAWAY CROSS-SECTION: BENDING STRESS sigma & PARABOLIC SHEAR tau
      // ---------------------------------------------------------------------
      else if (sceneId === 'cross_section') {
        const leftX = -1.45;
        const rightX = 1.45;

        stageRoot.add(createBasePlinth(leftX, 0, 1.45, 0.12, 1.15, darkFrameMat, boltMat));
        stageRoot.add(createBasePlinth(rightX, 0, 1.45, 0.12, 1.15, darkFrameMat, boltMat));

        // Left Specimen: Rectangular Cutaway Block for Bending Stress sigma = My/I
        const blockH = 1.45;
        const blockW = 0.75;
        const blockD = 0.85;
        const bendBlock = new THREE.Mesh(new THREE.BoxGeometry(blockD, blockH, blockW), darkFrameMat);
        bendBlock.position.set(leftX - 0.45, 0.18, 0);
        bendBlock.castShadow = true;
        stageRoot.add(bendBlock);

        // Glowing Neutral Axis Plane (Left)
        const naMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.36,
          side: THREE.DoubleSide,
        });
        const naPlaneL = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.95), naMat);
        naPlaneL.rotation.x = Math.PI / 2;
        naPlaneL.position.set(leftX + 0.1, 0.18, 0);
        stageRoot.add(naPlaneL);

        // 3D Bending Stress Prism Arrows (9 rows from top to bottom)
        const bendRows = 9;
        const bendArrows: Array<{ mesh: THREE.Mesh; yNorm: number; mat: THREE.MeshStandardMaterial }> = [];
        for (let r = 0; r < bendRows; r++) {
          const yNorm = 1 - (2 * r) / (bendRows - 1); // +1 top .. -1 bottom
          const m = new THREE.MeshStandardMaterial({
            color: yNorm >= 0 ? 0xf97316 : 0x06b6d4,
            emissive: yNorm >= 0 ? 0xc2410c : 0x0e7490,
            emissiveIntensity: 0.35,
            roughness: 0.3,
          });
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.085, 0.62), m);
          stageRoot.add(bar);
          bendArrows.push({ mesh: bar, yNorm, mat: m });
        }

        // Right Specimen: W-Flange / Rect Cutaway for Parabolic Shear tau = VQ/(Ib)
        const shearBlock = new THREE.Mesh(new THREE.BoxGeometry(blockD, blockH, blockW), darkFrameMat);
        shearBlock.position.set(rightX - 0.45, 0.18, 0);
        shearBlock.castShadow = true;
        stageRoot.add(shearBlock);

        const naPlaneR = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.95), naMat);
        naPlaneR.rotation.x = Math.PI / 2;
        naPlaneR.position.set(rightX + 0.1, 0.18, 0);
        stageRoot.add(naPlaneR);

        // Vertical Shear Vectors peaking parabolically at Neutral Axis
        const shearRows = 9;
        const shearBars: Array<{ mesh: THREE.Mesh; yNorm: number; mat: THREE.MeshStandardMaterial }> = [];
        for (let r = 0; r < shearRows; r++) {
          const yNorm = 1 - (2 * r) / (shearRows - 1);
          const m = new THREE.MeshStandardMaterial({
            color: 0xa855f7,
            emissive: 0x7e22ce,
            emissiveIntensity: 0.4,
            roughness: 0.28,
          });
          const bar = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.085, 0.62), m);
          stageRoot.add(bar);
          shearBars.push({ mesh: bar, yNorm, mat: m });
        }

        activeUpdater = (_p, _dt, elapsed) => {
          const pulse = 0.85 + 0.15 * Math.sin(elapsed * 2.1);
          const mAmp = stateRef.current.momentLevel * pulse;
          const vAmp = stateRef.current.shearLevel * pulse;

          // Update linear bending stress bars
          bendArrows.forEach(({ mesh, yNorm, mat }) => {
            const mag = Math.max(0.02, Math.abs(yNorm) * mAmp * 0.92);
            mesh.scale.set(mag, 1, 1);
            // Compression pushes into cut face (+X above NA), tension pulls out (-X or forward below NA)
            const dir = yNorm >= 0 ? 1 : -1;
            mesh.position.set(leftX + 0.02 + dir * mag * 0.5, 0.18 + yNorm * 0.64, 0);
            mat.emissiveIntensity = Math.abs(yNorm) > 0.6 ? 0.55 : 0.2;
          });

          // Update parabolic shear bars tau(y) = 1 - yNorm^2
          shearBars.forEach(({ mesh, yNorm, mat }) => {
            const parabolic = Math.max(0.04, (1 - yNorm * yNorm) * vAmp * 1.05);
            mesh.scale.set(parabolic, 1, 1);
            mesh.position.set(rightX + 0.02 + parabolic * 0.5, 0.18 + yNorm * 0.64, 0);
            femThermalColor(1 - yNorm * yNorm, 'mag', _color);
            mat.color.copy(_color);
            mat.emissive.copy(_color);
            mat.emissiveIntensity = 0.35;
          });
        };
      }

      // ---------------------------------------------------------------------
      // 4. MATERIAL LAB (STEEL vs CONCRETE UTM) OR RC FRAME FORCE FLOW
      // ---------------------------------------------------------------------
      else if (sceneId === 'material_lab') {
        if (subMode === 'dual_utm') {
          const leftX = -1.65;
          const rightX = 1.65;
          const specH = 1.85;

          stageRoot.add(createBasePlinth(leftX, 0, 1.4, 0.14, 1.1, darkFrameMat, boltMat));
          stageRoot.add(createBasePlinth(rightX, 0, 1.4, 0.14, 1.1, darkFrameMat, boltMat));

          // UTM twin columns per rig
          [leftX, rightX].forEach((cx) => {
            [-0.56, 0.56].forEach((dx) => {
              const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.5, 12), brushedGripMat);
              rod.position.set(cx + dx, STAGE_GROUND_Y + 0.14 + 1.25, -0.32);
              rod.castShadow = true;
              stageRoot.add(rod);
            });
          });

          // Left: Steel Dog-bone Tensile Specimen (LatheGeometry with waist & wide shoulders)
          const lathePts: THREE.Vector2[] = [];
          const latheSteps = 32;
          for (let i = 0; i <= latheSteps; i++) {
            const t = i / latheSteps;
            const y = (t - 0.5) * specH;
            const shoulder = Math.abs(t - 0.5) > 0.34 ? 0.25 : 0.14;
            lathePts.push(new THREE.Vector2(shoulder, y));
          }
          const steelGeo = new THREE.LatheGeometry(lathePts, 28);
          const steelData = prepDeformableGeometry(steelGeo);
          const steelMat = new THREE.MeshStandardMaterial({
            vertexColors: true,
            roughness: 0.25,
            metalness: 0.78,
          });
          const steelMesh = new THREE.Mesh(steelGeo, steelMat);
          steelMesh.position.set(leftX, STAGE_GROUND_Y + 0.14 + specH * 0.5, 0);
          steelMesh.castShadow = true;
          stageRoot.add(steelMesh);

          const leftGripTop = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.75), brushedGripMat);
          stageRoot.add(leftGripTop);
          const steelArrow = createArrowMesh(tensionArrowMat, 0.55, 0.13, 0.26);
          steelArrow.rotation.z = Math.PI;
          stageRoot.add(steelArrow);

          // Right: Concrete Cylinder Compression Specimen + Diagonal Split Halves
          const concH = 1.65;
          const concUpperGeo = new THREE.CylinderGeometry(0.38, 0.38, concH, 28, 20);
          const concData = prepDeformableGeometry(concUpperGeo);
          const concMat = new THREE.MeshStandardMaterial({
            map: concreteTex,
            vertexColors: true,
            roughness: 0.88,
            metalness: 0.05,
          });
          const concMesh = new THREE.Mesh(concUpperGeo, concMat);
          concMesh.position.set(rightX, STAGE_GROUND_Y + 0.14 + concH * 0.5, 0);
          concMesh.castShadow = true;
          stageRoot.add(concMesh);

          // 45-deg Concrete Shear Crack Band
          const shearBandMat = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xdc2626,
            emissiveIntensity: 0.9,
            roughness: 0.5,
          });
          const shearBand = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.84), shearBandMat);
          shearBand.rotation.z = Math.PI / 4;
          shearBand.position.set(rightX, STAGE_GROUND_Y + 0.14 + concH * 0.5, 0);
          shearBand.visible = false;
          stageRoot.add(shearBand);

          const rightPlaten = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.18, 0.75), brushedGripMat);
          stageRoot.add(rightPlaten);
          const concArrow = createArrowMesh(compArrowMat, 0.55, 0.13, 0.26);
          stageRoot.add(concArrow);

          // Concrete brittle debris shards
          const shardCount = 18;
          const shardInst = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.055, 0), concreteMat, shardCount);
          shardInst.frustumCulled = false;
          shardInst.visible = false;
          stageRoot.add(shardInst);

          activeUpdater = (p, _dt, elapsed) => {
            // Steel ductile stretching & necking
            const elong = p <= 0.55 ? p * 0.22 : 0.121 + Math.pow(p - 0.55, 1.3) * 0.78;
            const neck = p > 0.65 ? (p - 0.65) * 1.45 : 0;
            const sPos = steelGeo.attributes.position as THREE.BufferAttribute;
            const sCol = steelData.colorAttr;
            for (let i = 0; i < sPos.count; i++) {
              const ox = steelData.orig[i * 3];
              const oy = steelData.orig[i * 3 + 1];
              const oz = steelData.orig[i * 3 + 2];
              const yNorm = (oy + specH * 0.5) / specH;
              const bell = Math.exp(-Math.pow((yNorm - 0.5) / 0.14, 2));
              const radScale = Math.abs(yNorm - 0.5) < 0.34 ? 1 - neck * bell * 0.55 : 1;
              sPos.setXYZ(i, ox * radScale, oy * (1 + elong) + elong * specH * 0.5, oz * radScale);
              const heat = neck > 0.05 && bell > 0.45 ? 0.6 + p * 0.4 : -p * 0.85;
              femThermalColor(heat, 'signed', _color);
              sCol.setXYZ(i, _color.r, _color.g, _color.b);
            }
            sPos.needsUpdate = true;
            sCol.needsUpdate = true;
            steelGeo.computeVertexNormals();

            const steelTop = STAGE_GROUND_Y + 0.14 + specH * (1 + elong);
            leftGripTop.position.set(leftX, steelTop + 0.09, 0);
            steelArrow.position.set(leftX, steelTop + 0.24, 0);

            // Concrete cylinder compression -> 45-deg brittle fracture at p > 0.72
            const cShort = p * 0.14;
            const cPos = concUpperGeo.attributes.position as THREE.BufferAttribute;
            const cCol = concData.colorAttr;
            for (let i = 0; i < cPos.count; i++) {
              const ox = concData.orig[i * 3];
              const oy = concData.orig[i * 3 + 1];
              const oz = concData.orig[i * 3 + 2];
              const yNorm = (oy + concH * 0.5) / concH;
              const diagDist = Math.abs(oy - ox * 0.85);
              const splitShift = p > 0.73 && oy > ox * 0.85 ? (p - 0.73) * 0.55 : 0;
              const lat = 1 + p * 0.08 * Math.sin(Math.PI * yNorm);
              cPos.setXYZ(i, ox * lat + splitShift, (oy + concH * 0.5) * (1 - cShort) - concH * 0.5 - splitShift * 0.5, oz * lat);

              const heat = Math.min(1, p * 0.55 + Math.exp(-diagDist * 4) * p * 0.5);
              femThermalColor(heat, 'mag', _color);
              cCol.setXYZ(i, _color.r, _color.g, _color.b);
            }
            cPos.needsUpdate = true;
            cCol.needsUpdate = true;
            concUpperGeo.computeVertexNormals();

            const concTop = STAGE_GROUND_Y + 0.14 + concH * (1 - cShort);
            rightPlaten.position.set(rightX, concTop + 0.09, 0);
            concArrow.position.set(rightX, concTop + 0.92, 0);

            if (p > 0.72) {
              shearBand.visible = true;
              shardInst.visible = true;
              const burst = (elapsed * 2.1) % 1;
              for (let s = 0; s < shardCount; s++) {
                const ang = s * 2.39996;
                const r = 0.35 + burst * (0.65 + (s % 4) * 0.15);
                _vA.set(
                  rightX + Math.cos(ang) * r,
                  STAGE_GROUND_Y + 0.14 + concH * 0.5 - burst * burst * 0.75 + ((s % 3) - 1) * 0.18,
                  Math.sin(ang) * r
                );
                const sc = Math.max(0.05, 1 - burst * 0.65);
                _scale.set(sc, sc, sc);
                _quat.setFromEuler(_euler.set(elapsed * 3 + s, s, 0));
                _mat4.compose(_vA, _quat, _scale);
                shardInst.setMatrixAt(s, _mat4);
              }
              shardInst.instanceMatrix.needsUpdate = true;
            } else {
              shearBand.visible = false;
              shardInst.visible = false;
            }
          };
        } else {
          // 4B. REINFORCED CONCRETE FRAME & BRIDGE LOAD TRANSFER PATH TO SOIL
          const span = 4.0;
          const colH = 1.95;

          // Soil Foundation Pad + Footings
          const soilPad = new THREE.Mesh(
            new THREE.BoxGeometry(6.2, 0.28, 2.2),
            new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.95, metalness: 0.02 })
          );
          soilPad.position.set(0, STAGE_GROUND_Y + 0.14, 0);
          soilPad.receiveShadow = true;
          stageRoot.add(soilPad);

          [-span * 0.5, span * 0.5].forEach((cx) => {
            const footing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 1.15), concreteMat);
            footing.position.set(cx, STAGE_GROUND_Y + 0.4, 0);
            footing.castShadow = true;
            stageRoot.add(footing);

            const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, colH, 0.42), concreteMat);
            col.position.set(cx, STAGE_GROUND_Y + 0.52 + colH * 0.5, 0);
            col.castShadow = true;
            stageRoot.add(col);
          });

          // Translucent RC Girder so internal Glowing Rebar Cage & Compression Top are visible
          const beamTopY = STAGE_GROUND_Y + 0.52 + colH + 0.26;
          const rcGlassMat = new THREE.MeshStandardMaterial({
            color: 0x94a3b8,
            transparent: true,
            opacity: 0.36,
            roughness: 0.45,
            depthWrite: false,
          });
          const rcGirder = new THREE.Mesh(new THREE.BoxGeometry(span + 0.45, 0.58, 0.52), rcGlassMat);
          rcGirder.position.set(0, beamTopY, 0);
          stageRoot.add(rcGirder);

          // Upper Concrete Compression Zone Highlight (Amber/Red)
          const compZoneMat = new THREE.MeshStandardMaterial({
            color: 0xf97316,
            emissive: 0xea580c,
            emissiveIntensity: 0.5,
            transparent: true,
            opacity: 0.52,
          });
          const compZone = new THREE.Mesh(new THREE.BoxGeometry(span - 0.2, 0.18, 0.44), compZoneMat);
          compZone.position.set(0, beamTopY + 0.16, 0);
          stageRoot.add(compZone);

          // Bottom Tension Steel Rebars (Glowing Cyan) + Stirrups
          [-0.14, 0, 0.14].forEach((rz) => {
            const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, span + 0.2, 10), rebarMat);
            bar.rotation.z = Math.PI / 2;
            bar.position.set(0, beamTopY - 0.2, rz);
            stageRoot.add(bar);
          });
          for (let sx = -1.7; sx <= 1.7; sx += 0.34) {
            const stirrup = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 12), darkFrameMat);
            stirrup.rotation.y = Math.PI / 2;
            stirrup.position.set(sx, beamTopY, 0);
            stageRoot.add(stirrup);
          }

          // Animated Top Bridge/Slab Loads
          const loadArrows: THREE.Group[] = [];
          [-1.1, 0, 1.1].forEach((lx) => {
            const arr = createArrowMesh(loadArrowMat, 0.45, 0.11, 0.22);
            arr.position.set(lx, beamTopY + 0.38, 0);
            stageRoot.add(arr);
            loadArrows.push(arr);
          });

          // Luminous Force-Flow Particles streaming beam -> columns -> soil footing
          const flowCount = 36;
          const flowMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
          const flowInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 10), flowMat, flowCount);
          flowInst.frustumCulled = false;
          stageRoot.add(flowInst);

          activeUpdater = (p, _dt, elapsed) => {
            const scaleLoad = 0.65 + p * 0.65;
            loadArrows.forEach((arr) => arr.scale.set(1, scaleLoad, 1));
            compZoneMat.emissiveIntensity = 0.25 + p * 0.75;
            rebarMat.emissiveIntensity = 0.3 + p * 0.85;

            const speedF = 0.35 + p * 0.45;
            for (let i = 0; i < flowCount; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const phase = ((elapsed * speedF) + (i / flowCount) * 2) % 1;
              let px = 0;
              let py = beamTopY;
              if (phase < 0.42) {
                // Stream outward along top compression chord
                const k = phase / 0.42;
                px = side * k * (span * 0.5);
                py = beamTopY + 0.14 - Math.sin(k * Math.PI * 0.5) * 0.1;
              } else {
                // Stream downward through column to footing & soil
                const k = (phase - 0.42) / 0.58;
                px = side * (span * 0.5);
                py = beamTopY - k * (colH + 0.38);
              }
              _vA.set(px, py, ((i % 3) - 1) * 0.08);
              const sc = 0.8 + 0.4 * Math.sin(phase * Math.PI);
              _scale.set(sc, sc, sc);
              _quat.identity();
              _mat4.compose(_vA, _quat, _scale);
              flowInst.setMatrixAt(i, _mat4);
            }
            flowInst.instanceMatrix.needsUpdate = true;
          };
        }
      }
    };

    let builtKey = '';
    let lastResetCounter = 0;
    let simElapsed = 0;
    let disposed = false;
    let contextLost = false;
    let lastTime = performance.now();

    const scheduler = createWebGLFrameScheduler(renderer, isSoftwareGl);
    const progressThrottler = createUiProgressThrottler(66, 0.04);

    const syncStageIfChanged = () => {
      const key = `${stateRef.current.activeScene}|${stateRef.current.labSubMode}`;
      if (key !== builtKey) {
        builtKey = key;
        buildActiveStage(stateRef.current.activeScene, stateRef.current.labSubMode);
        const preset = CAMERA_PRESETS[stateRef.current.activeScene];
        camGoalPos.set(...preset.pos);
        camGoalTarget.set(...preset.target);
        camTransitionActive = true;
        progressThrottler.reset();
      }
    };
    syncStageIfChanged();

    const tick = () => {
      if (disposed || contextLost) return;
      if (!visibility.isVisible() || stateRef.current.isExternalReplicaActive) {
        container.dataset.webglActive = 'paused';
        return;
      }
      container.dataset.webglActive = 'true';

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (stateRef.current.isDark !== lastDark) {
        lastDark = stateRef.current.isDark;
        applyBackground(lastDark);
      }

      syncStageIfChanged();

      if (stateRef.current.resetCamCounter !== lastResetCounter) {
        lastResetCounter = stateRef.current.resetCamCounter;
        const preset = CAMERA_PRESETS[stateRef.current.activeScene];
        camGoalPos.set(...preset.pos);
        camGoalTarget.set(...preset.target);
        camTransitionActive = true;
      }

      if (camTransitionActive) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camGoalPos.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camGoalPos.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camGoalPos.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, camGoalTarget.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, camGoalTarget.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, camGoalTarget.z, 6, dt);
        if (camera.position.distanceTo(camGoalPos) < 0.03) {
          camTransitionActive = false;
        }
      }

      if (stateRef.current.isPlaying) {
        simElapsed += dt * stateRef.current.speed;
        const nextP = (simElapsed * 0.18) % 1;
        stateRef.current.progress = nextP;
        if (progressThrottler.shouldEmit(nextP, now)) {
          lastEmittedProgressRef.current = nextP;
          setProgress(nextP);
        }
      } else {
        simElapsed += dt * 0.4;
      }

      activeUpdater(stateRef.current.progress, dt, simElapsed);
      controls.update();
      renderer.render(scene, camera);

      if (!disposed && !contextLost && visibility.isVisible() && !stateRef.current.isExternalReplicaActive) {
        scheduler.schedule(tick);
      }
    };

    const syncLoopState = () => {
      if (disposed || contextLost) return;
      if (visibility.isVisible() && !stateRef.current.isExternalReplicaActive) {
        container.dataset.webglActive = 'true';
        lastTime = performance.now();
        scheduler.schedule(tick);
      } else {
        container.dataset.webglActive = 'paused';
        scheduler.cancel();
      }
    };
    syncExternalLoopRef.current = syncLoopState;

    const visibility = createViewportVisibilityController(container, () => {
      syncLoopState();
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      container.dataset.webglActive = 'lost';
      scheduler.cancel();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglUnavailable(false);
      syncLoopState();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    if (visibility.isVisible() && !stateRef.current.isExternalReplicaActive) {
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
      { minWidth: 320, minHeight: 260, fallbackWidth: 720, fallbackHeight: 390 }
    );

    return () => {
      disposed = true;
      syncExternalLoopRef.current = null;
      disposeResize();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      visibility.dispose();
      scheduler.cancel();
      controls.dispose();
      disposeThreeTree(scene, { includeShared: true, excludeTextures: sharedTextures });
      darkFrameMat.dispose();
      brushedGripMat.dispose();
      concreteMat.dispose();
      boltMat.dispose();
      tensionArrowMat.dispose();
      compArrowMat.dispose();
      loadArrowMat.dispose();
      rebarMat.dispose();
      sparkMat.dispose();
      steelTex.dispose();
      concreteTex.dispose();
      gridTex.dispose();
      studioEnv.dispose();
      disposeWebGLRenderer(renderer);
    };
  }, []);

  // -------------------------------------------------------------------------
  // Synchronized 2D Analytical Diagrams (Right/Below 3D Stage)
  // -------------------------------------------------------------------------
  const renderMaterialStressStrainChart = () => {
    // Compare ductile steel vs brittle concrete synchronized with progress (0..1)
    const steelCurve =
      'M 28 116 L 62 46 L 78 46 Q 108 32 138 30 Q 158 32 174 52';
    const concCurve = 'M 28 116 Q 48 64 68 58 L 76 80';
    const sx = 28 + Math.min(1, progress) * 146;
    const sy =
      progress < 0.24
        ? 116 - (progress / 0.24) * 70
        : progress < 0.36
        ? 46
        : progress < 0.72
        ? 46 - ((progress - 0.36) / 0.36) * 16
        : 30 + ((progress - 0.72) / 0.28) * 22;

    const cx = 28 + Math.min(0.74, progress) * 65;
    const cy =
      progress < 0.72
        ? 116 - Math.pow(progress / 0.72, 0.7) * 58
        : 58 + ((progress - 0.72) / 0.28) * 22;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-1">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0D171C] p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
            <span className="text-slate-800 dark:text-slate-100">
              {t('نمودار زنده تنش–کرنش (فولاد شکل‌پذیر در برابر بتن ترد)', 'Live Stress–Strain: Ductile Steel vs. Brittle Concrete')}
            </span>
            <div className="flex items-center gap-3 text-xs" dir="ltr">
              <span className="text-cyan-600 dark:text-cyan-400">● Steel 520 kN</span>
              <span className="text-orange-600 dark:text-orange-400">● Concrete 300 kN</span>
            </div>
          </div>
          <svg viewBox="0 0 220 132" className="w-full h-36" direction="ltr">
            <line x1="28" y1="14" x2="28" y2="116" stroke="#64748b" strokeWidth="1.4" />
            <line x1="28" y1="116" x2="204" y2="116" stroke="#64748b" strokeWidth="1.4" />
            <path d={steelCurve} fill="none" stroke="#06b6d4" strokeWidth="2.6" />
            <path d={concCurve} fill="none" stroke="#007AFF" strokeWidth="2.6" strokeDasharray={progress > 0.72 ? '0' : '4 2'} />
            <circle cx={sx.toFixed(1)} cy={sy.toFixed(1)} r="4.5" fill="#06b6d4" stroke="#fff" strokeWidth="1.5" />
            <circle cx={cx.toFixed(1)} cy={cy.toFixed(1)} r="4.5" fill="#007AFF" stroke="#fff" strokeWidth="1.5" />
            <text x="12" y="18" fontSize="9" fontWeight="700" fill="#64748b">
              σ
            </text>
            <text x="198" y="126" fontSize="9" fontWeight="700" fill="#64748b">
              ε
            </text>
            <text x="116" y="24" fontSize="8.5" fontWeight="700" fill="#0891b2">
              Ductile Necking
            </text>
            <text x="66" y="52" fontSize="8.5" fontWeight="700" fill="#0066D6">
              Brittle Shear Snap
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#0D171C] p-3.5 flex flex-col justify-between gap-2 text-xs">
          <div className="font-bold text-slate-800 dark:text-slate-100">
            {labSubMode === 'dual_utm'
              ? t('تفاوت رفتار مکانیکی هم‌زمان در آزمایشگاه', 'Simultaneous Lab Behavior Readout')
              : t('مسیر جریان انتقال بار در سازه بتنی', 'RC Structural Load-Path Transfer')}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg bg-white dark:bg-[#132229] border border-cyan-200 dark:border-cyan-900/60 p-2.5 space-y-1">
              <div className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                {t('کشش فولاد (شکل‌پذیر)', 'Steel Tension (Ductile)')}
              </div>
              <div className="font-mono-tabular text-base font-bold text-slate-900 dark:text-white" dir="ltr">
                {(telemetry.steelForceKN || 0).toFixed(0)} kN
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {telemetry.steelNecking
                  ? t('گلویی‌شدن و تسلیم پلاستیک', 'Ductile Necking & Yield')
                  : telemetry.steelYielded
                  ? t('تسلیم و سخت‌شدگی', 'Yield Plateau')
                  : t('ناحیه الاستیک خطی', 'Linear Elastic')}
              </div>
            </div>
            <div className="rounded-lg bg-white dark:bg-[#132229] border border-orange-200 dark:border-orange-900/60 p-2.5 space-y-1">
              <div className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                {t('فشار بتن (ترد)', 'Concrete Comp. (Brittle)')}
              </div>
              <div className="font-mono-tabular text-base font-bold text-slate-900 dark:text-white" dir="ltr">
                {(telemetry.concreteForceKN || 0).toFixed(0)} kN
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {telemetry.concreteFractured
                  ? t('گسیختگی برشی ۴۵° ناگهانی!', 'Brittle 45° Shear Fracture!')
                  : t('تراکم فشاری محوری', 'Axial Compression')}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {labSubMode === 'dual_utm'
              ? t(
                  'فولاد پیش از گسیختگی تغییر طول و گلویی‌شدن بزرگ دارد، اما بتن به شکل ناگهانی در امتداد صفحه برش ۴۵ درجه خرد می‌شود.',
                  'Steel undergoes dramatic elongation and necking before rupture, whereas concrete snaps suddenly along a 45° shear plane.'
                )
              : t(
                  'در قاب بتنی مسلح، بتن بالایی فشار را و آرماتورهای فولادی کشش پایینی را تحمل کرده و جریان بار به پی و خاک منتقل می‌شود.',
                  'In an RC frame, top concrete carries compression while lower steel rebar carries tension, channeling loads through columns to soil.'
                )}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="uni-panel p-4 sm:p-6 space-y-5">
      {/* Header Row & Scene Selector */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b uni-divider">
        <div className="space-y-1 min-w-0">
          <div className="uni-kicker flex flex-wrap items-center gap-x-2">
            <span className="uni-kicker-code" dir="ltr">3D FEM</span>
            <span aria-hidden="true" className="opacity-50">·</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#173B59] dark:text-[#64B5FF]">
              <Cpu className="w-3.5 h-3.5 text-[#007AFF]" />
              <span>{t('استودیو انیمیشن‌های سه‌بعدی و مکانیک شکست', '3D FEM Mechanics & Fracture Animation Studio')}</span>
            </span>
          </div>
          <h2 className="uni-h2">
            {t(
              'شبیه‌سازی زنده تغییر شکل، نمودارهای هم‌زمان و گسیختگی مصالح',
              'Live 3D Deformation, Synchronized Diagrams & Material Fracture'
            )}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <UniversityGlassButton
            size="md"
            material="tinted"
            onClick={() => setIsPlaying((v) => !v)}
            className="min-h-[44px] bg-[#173B59] hover:bg-[#1F4E75] text-white dark:bg-[#0062CC] dark:hover:bg-[#0052AD] dark:text-white font-bold"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-current" /> : <Play className="w-3.5 h-3.5 text-current" />}
            <span>{isPlaying ? t('توقف', 'Pause') : t('پخش انیمیشن', 'Play')}</span>
          </UniversityGlassButton>
          <UniversityGlassButton
            size="md"
            material="clear"
            tint={0.35}
            onClick={handleResetCamera}
            title={t('بازنشانی دوربین', 'Reset Camera')}
            className="min-h-[44px] min-w-[44px]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#173B59] dark:text-[#7CC4FF]" />
            <span className="hidden sm:inline">{t('زاویه دوربین', 'Reset View')}</span>
          </UniversityGlassButton>
        </div>
      </div>

      {/* 4 Interactive Featured Animation Scene Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {SCENE_TABS.map((tab) => {
          const active = !selectedChapterAnim && activeScene === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedChapterAnim(null);
                setActiveScene(tab.id);
              }}
              className={`ios-tab-press min-h-[58px] text-start px-3.5 py-2.5 rounded-2xl border transition-colors cursor-pointer ${
                active
                  ? 'bg-gradient-to-br from-[#173B59] to-[#0F273B] border-[#007AFF]/60 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_10px_24px_-12px_rgba(15,39,59,0.45)]'
                  : 'lg-card hover:border-[#007AFF]/60 text-[#173B59] dark:text-[#E6EDF3]'
              }`}
            >
              <div className="text-xs font-bold truncate">{langMode === 'en' ? tab.en : tab.fa}</div>
              <div className={`text-xs truncate mt-0.5 ${active ? 'text-[#7CC4FF]' : 'text-[#647783] dark:text-[#94A8B6]'}`}>
                {langMode === 'en' ? tab.tagEn : tab.tagFa}
              </div>
            </button>
          );
        })}
      </div>

      {/* All 16 Chapters Topic-Specific Animation Selector (Single-Row Scrollable on Mobile) */}
      <div className="uni-inset p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#173B59] dark:text-[#E6EDF3]">
          <span>{t('انیمیشن‌های اختصاصی تمام ۱۶ فصل + سازه بتنی', 'Dedicated Animations for All 16 Chapters + RC Frame')}</span>
          {selectedChapterAnim && (
            <button
 type="button"
 onClick={() => setSelectedChapterAnim(null)}
 className="text-xs font-semibold text-[#173B59] dark:text-[#64B5FF] hover:underline cursor-pointer"
 >
              {t('بازگشت به نمای ویژه', 'Back to Featured Showcase')}
            </button>
          )}
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(Object.keys(TOPIC_ANIM_META) as TopicAnimId[]).map((tid) => {
            const m = TOPIC_ANIM_META[tid];
            const isSel = selectedChapterAnim === tid;
            return (
              <button
                key={tid}
                type="button"
                onClick={() => setSelectedChapterAnim(tid)}
                className={`ios-tab-press min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSel
                    ? 'bg-[#173B59] text-white border-[#007AFF]/60 dark:bg-[#0062CC] dark:text-white dark:border-[#7CC4FF]'
                    : 'bg-white/85 dark:bg-white/[0.06] text-[#46555F] dark:text-[#CBD6DF] border-[#173B59]/14 dark:border-white/12 hover:border-[#007AFF]/60'
                }`}
              >
                {langMode === 'en' ? m.en.split(':')[0] : m.fa.split(':')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exact Cantilever Video Replica OR Chapter-Specific Animation Player */}
      {selectedChapterAnim ? (
        <TopicAnimationPlayer topicId={selectedChapterAnim} langMode={langMode} compact={compact} />
      ) : activeScene === 'cantilever' ? (
        <CantileverVideoReplica langMode={langMode} compact={compact} />
      ) : null}

      {/* Unobstructed 3D Viewport + Collapsible Bottom Dock */}
      <div className={`${selectedChapterAnim || activeScene === 'cantilever' ? 'hidden' : 'relative'} rounded-2xl overflow-hidden border border-[#647783]/25 dark:border-[#243B4E] bg-slate-100 dark:bg-[#0B141A] shadow-xs`}>
        {/* Minimal Top Spec Bar (Zero overlap with 3D WebGL canvas, crisp specular top edge) */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#647783]/20 dark:border-[#243B4E] bg-white/96 dark:bg-[#102130]/96 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[inset_0_1px_0_rgba(186,224,255,0.08)] text-xs">
          <div className="flex flex-wrap items-center gap-3">
            {activeScene === 'tension_comp' && (
              <>
                <span className="font-semibold text-cyan-700 dark:text-cyan-300 font-mono-tabular" dir="ltr">
                  Tension: +{(telemetry.elongMM || 0).toFixed(2)} mm · σ={(telemetry.tensileMPa || 0).toFixed(0)} MPa
                </span>
                <span className="font-semibold text-orange-700 dark:text-orange-300 font-mono-tabular" dir="ltr">
                  Compression: -{(telemetry.shortenMM || 0).toFixed(2)} mm · σ={(telemetry.compMPa || 0).toFixed(0)} MPa
                </span>
                {telemetry.buckled && (
                  <span className="px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold">
                    {t('کمانش و لهیدگی ستون!', 'Euler Buckling & Crushing!')}
                  </span>
                )}
              </>
            )}
            {activeScene === 'cantilever' && (
              <>
                <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono-tabular" dir="ltr">
                  P = {(telemetry.P_kN || 0).toFixed(1)} kN · M_max = {(telemetry.Mmax || 0).toFixed(0)} kN·m · δ_max ={' '}
                  {(telemetry.deltaMaxMM || 0).toFixed(1)} mm
                </span>
                {telemetry.fractured && (
                  <span className="px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 font-bold inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {t('ترک برشی ۴۵° و گسیختگی!', '45° Shear Fracture!')}
                  </span>
                )}
              </>
            )}
            {activeScene === 'cross_section' && (
              <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono-tabular" dir="ltr">
                σ_max = ±{(telemetry.sigmaMaxMPa || 0).toFixed(0)} MPa (y = ±h/2) · τ_max ={' '}
                {(telemetry.tauMaxMPa || 0).toFixed(0)} MPa (Neutral Axis)
              </span>
            )}
            {activeScene === 'material_lab' && (
              <span className="font-semibold text-slate-800 dark:text-slate-200 font-mono-tabular" dir="ltr">
                {labSubMode === 'dual_utm'
                  ? `Steel: ${(telemetry.steelForceKN || 0).toFixed(0)} kN | Concrete: ${(telemetry.concreteForceKN || 0).toFixed(0)} kN`
                  : t('مسیر انتقال بار از دال و آرماتور به ستون و پی', 'Load Transfer: Slab → Rebar/Concrete → Columns → Soil')}
              </span>
            )}
          </div>

          {/* FEM Color Scale Legend */}
          <div className="flex items-center gap-1.5 text-xs font-mono-tabular text-slate-600 dark:text-slate-400" dir="ltr">
            <span>Low / Tens</span>
            <span className="w-16 h-2 rounded-sm bg-gradient-to-r from-cyan-500 via-emerald-500 via-amber-400 to-rose-600" />
            <span>Peak / Comp</span>
          </div>
        </div>

        {/* Dedicated Isolated Three.js WebGL Mount */}
        <div
          ref={canvasMountRef}
          className={`w-full ${compact ? 'h-[310px] sm:h-[360px]' : 'h-[360px] sm:h-[430px]'}`}
        />

        {webglUnavailable && (
          <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-300">
            {t(
              'نمایشگر سه‌بعدی WebGL در این محیط غیرفعال است؛ نمودارهای تحلیلی زیر به‌صورت کامل فعال هستند.',
              'WebGL is unavailable in this environment; synchronized analytical plots remain active below.'
            )}
          </div>
        )}

        {/* Collapsible Bottom Control Dock (Zero backdrop-filter over WebGL, no side panels) */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1B20]">
          <div className="px-3 py-1.5 flex items-center justify-between gap-2">
            <button
 type="button"
 onClick={() => setDockOpen((v) => !v)}
 className="min-h-[44px] px-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-teal-700 flex items-center gap-1.5 cursor-pointer"
 >
              <SlidersHorizontal className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              <span>{dockOpen ? t('بستن پنل کنترل', 'Hide Controls') : t('باز کردن پنل کنترل', 'Show Controls')}</span>
              {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>

            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t('چرخش با موس · اسکرول برای زوم', 'Drag to Orbit · Scroll to Zoom')}
            </span>
          </div>

          {dockOpen && (
            <div className="px-3.5 pb-3 pt-1 flex flex-wrap items-center gap-4 border-t border-slate-100 dark:border-slate-800/70 text-xs">
              {/* Timeline / Load Scrub Slider */}
              <label className="flex-1 min-w-[180px] space-y-1">
                <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
                  <span>{t('پیشروی بار / تایم‌لاین انیمیشن', 'Load / Timeline Scrub')}</span>
                  <span className="font-mono-tabular text-teal-700 dark:text-teal-400" dir="ltr">
                    {Math.round(progress * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={progress}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setProgress(parseFloat(e.target.value));
                  }}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </label>

              {/* Speed Selector */}
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{t('سرعت:', 'Speed:')}</span>
                {[0.5, 1, 1.8].map((sp) => (
                  <button
 key={sp}
 type="button"
 onClick={() => setSpeed(sp)}
 className={`min-h-[44px] min-w-[44px] px-2.5 py-1 rounded-lg text-xs font-mono-tabular font-semibold cursor-pointer ${
 speed === sp
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    {sp}×
                  </button>
                ))}
              </div>

              {/* Scene-specific controls */}
              {activeScene === 'cantilever' && (
                <label className="min-w-[170px] space-y-1">
                  <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
                    <span>{t('محل بار P روی تیر', 'Load Position (a/L)')}</span>
                    <span className="font-mono-tabular text-rose-600 dark:text-rose-400" dir="ltr">
                      {(loadPosition * 100).toFixed(0)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={1.0}
                    step={0.02}
                    value={loadPosition}
                    onChange={(e) => setLoadPosition(parseFloat(e.target.value))}
                    className="w-full accent-rose-600 cursor-pointer"
                  />
                </label>
              )}

              {activeScene === 'cross_section' && (
                <>
                  <label className="min-w-[140px] space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
                      <span>{t('ممان M', 'Moment M')}</span>
                      <span className="font-mono-tabular text-orange-600" dir="ltr">
                        {(momentLevel * 180).toFixed(0)} kN·m
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.0}
                      step={0.02}
                      value={momentLevel}
                      onChange={(e) => setMomentLevel(parseFloat(e.target.value))}
                      className="w-full accent-orange-600 cursor-pointer"
                    />
                  </label>
                  <label className="min-w-[140px] space-y-1">
                    <div className="flex items-center justify-between font-semibold text-slate-700 dark:text-slate-200">
                      <span>{t('برش V', 'Shear V')}</span>
                      <span className="font-mono-tabular text-violet-600" dir="ltr">
                        {(shearLevel * 140).toFixed(0)} kN
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.0}
                      step={0.02}
                      value={shearLevel}
                      onChange={(e) => setShearLevel(parseFloat(e.target.value))}
                      className="w-full accent-violet-600 cursor-pointer"
                    />
                  </label>
                </>
              )}

              {activeScene === 'material_lab' && (
                <div className="flex items-center gap-1.5">
                  <button
 type="button"
 onClick={() => setLabSubMode('dual_utm')}
 className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer ${
 labSubMode === 'dual_utm'
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    <Activity className="w-3.5 h-3.5" />
                    <span>{t('فولاد vs بتن (UTM)', 'Steel vs Concrete UTM')}</span>
                  </button>
                  <button
 type="button"
 onClick={() => setLabSubMode('rc_flow')}
 className={`px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1 cursor-pointer ${
 labSubMode === 'rc_flow'
 ? 'bg-teal-700 text-white'
 : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
 }`}
 >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{t('جریان بار قاب مسلح', 'RC Frame Load Path')}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Synchronized Engineering Analytical Panels Below Viewport */}
      {!selectedChapterAnim && activeScene === 'tension_comp' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-cyan-200 dark:border-cyan-900/60 bg-cyan-50/40 dark:bg-cyan-950/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between font-bold text-cyan-800 dark:text-cyan-300">
              <span className="flex items-center gap-1.5">
                <Columns className="w-4 h-4" />
                {t('رفتار کشش محوری و اثر پواسون', 'Axial Tension & Poisson Necking')}
              </span>
              <span className="font-mono-tabular" dir="ltr">
                ΔL = +{(telemetry.elongMM || 0).toFixed(2)} mm
              </span>
            </div>
            <div dir="ltr" className="bg-white/80 dark:bg-[#0D171C] rounded-lg px-3 py-1.5 border border-cyan-100 dark:border-cyan-900/40">
              <TextbookMath expr={'\\sigma = \\frac{P}{A}, \\quad \\Delta L = \\frac{PL}{EA}, \\quad \\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{axial}}'} size="sm" />
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'با افزایش بار کششی، عضو افزایش طول داده و در جهت عرضی منقبض می‌شود؛ پس از رسیدن به تنش نهایی، گلویی‌شدن موضعی رخ می‌دهد.',
                'As tensile load climbs, the I-column elongates while contracting laterally; beyond yield, localized ductile necking develops.'
              )}
            </p>
          </div>

          <div className="rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/40 dark:bg-orange-950/20 p-3.5 space-y-2">
            <div className="flex items-center justify-between font-bold text-orange-800 dark:text-orange-300">
              <span className="flex items-center gap-1.5">
                <Flame className="w-4 h-4" />
                {t('کوتاه‌شدگی فشاری و ناپایداری کمانش', 'Axial Compression, Bulging & Buckling')}
              </span>
              <span className="font-mono-tabular" dir="ltr">
                ΔL = -{(telemetry.shortenMM || 0).toFixed(2)} mm
              </span>
            </div>
            <div dir="ltr" className="bg-white/80 dark:bg-[#0D171C] rounded-lg px-3 py-1.5 border border-orange-100 dark:border-orange-900/40">
              <TextbookMath expr={'P_{\\text{cr}} = \\frac{\\pi^2 E I}{(K L)^2}, \\quad \\sigma_{\\text{comp}} = \\frac{P}{A} + \\frac{P\\cdot\\delta_{\\text{lat}} y}{I}'} size="sm" />
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'تحت فشار محوری، مقطع متورم شده و پس از عبور از بار بحرانی اویلر ناگهان به پهلو کمانش کرده و تمرکز حرارتی تنش ایجاد می‌شود.',
                'Under axial compression, lateral bulging precedes sudden Euler sideways buckling and concentrated compressive crushing.'
              )}
            </p>
          </div>
        </div>
      )}

      {!selectedChapterAnim && activeScene === 'cross_section' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-orange-200 dark:border-orange-900/60 bg-slate-50/90 dark:bg-[#0D171C] p-3.5 space-y-2">
            <div className="flex items-center justify-between font-bold text-orange-700 dark:text-orange-300">
              <span>{t('منشور خطی تنش خمشی مثبت (+M)', 'Linear Bending Stress Prism (+M Sagging)')}</span>
              <TextbookMath expr={'\\sigma = -\\frac{M\\,y}{I}'} size="sm" />
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'تحت لنگر خمشی مثبت (تیر دو سر ساده)، تنش روی محور خنثی صفر است و خطی تا فشار بیشینه در بالا (نارنجی) و کشش بیشینه در پایین (فیروزه‌ای) تغییر می‌کند.',
                'Under positive sagging moment (+M), bending stress vanishes at the Neutral Axis and grows linearly to peak top compression (orange) and bottom tension (cyan).'
              )}
            </p>
          </div>

          <div className="rounded-xl border border-violet-200 dark:border-violet-900/60 bg-slate-50/90 dark:bg-[#0D171C] p-3.5 space-y-2">
            <div className="flex items-center justify-between font-bold text-violet-700 dark:text-violet-300">
              <span>{t('توزیع سهموی تنش برشی عرضی τ(y)', 'Parabolic Transverse Shear τ(y)')}</span>
              <TextbookMath expr={'\\tau = \\frac{V Q}{I b}, \\quad \\tau_{\\max} = \\frac{3V}{2A}'} size="sm" />
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {t(
                'برخلاف خمش، تنش برشی در تارهای بالا و پایین صفر است و به شکل سهموی دقیقاً روی محور خنثی به مقدار بیشینه ۳V/2A می‌رسد.',
                'Opposite to bending, shear stress is zero at free top/bottom edges and peaks parabolically right at the Neutral Axis.'
              )}
            </p>
          </div>
        </div>
      )}

      {!selectedChapterAnim && activeScene === 'material_lab' && renderMaterialStressStrainChart()}
    </div>
  );
};
