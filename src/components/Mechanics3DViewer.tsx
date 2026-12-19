import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DiagramType } from '../data/module_specs';
import type { LangMode } from './ChapterSandbox';
import { DiagramSubVariant, resolveSubVariant } from './EngineeringDiagram';
import { Eye, EyeOff, Grid, Layers, Pause, Play, RotateCcw, X } from 'lucide-react';
import {
  createStudioEnvironment,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeThreeTree,
  getAdaptivePixelRatio,
} from '../platform/webgl_lifecycle';
import { mapDiagramTo3DMode, type Mode3D } from '../lib/mechanics_3d_mode';

export { mapDiagramTo3DMode, type Mode3D };

interface Mechanics3DViewerProps {
  mode: Mode3D;
  diagram?: DiagramType;
  modKey?: string;
  params: Record<string, number>;
  langMode: LangMode;
  externalPhase?: number; // 0..1 when driven by parent timeline
  isDarkTheme?: boolean;
  onSelectMode?: (m: Mode3D) => void;
  showModeSwitcher?: boolean;
}

interface PartMeta {
  id: string;
  fa: string;
  en: string;
  faDesc: string;
  enDesc: string;
}

interface BuiltAssembly {
  disposeFns: Array<() => void>;
  update: (ctx: {
    dt: number;
    simClock: number;
    wave: number;
    params: Record<string, number>;
    showStress: boolean;
    showWire: boolean;
    explode: number;
    isAnimating: boolean;
  }) => void;
  inspectables: THREE.Object3D[];
}

// Module-scope reusable math helpers (zero per-frame GC allocations)
const _tmpColor = new THREE.Color();
const _tmpVec = new THREE.Vector3();
const _tmpTarget = new THREE.Vector3(0, 0.25, 0);
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();

const GROUND_Y = -1.24;
const TARGET_CENTER = new THREE.Vector3(0, 0.25, 0);

function stressColorInto(normSigned: number, out: THREE.Color): THREE.Color {
  // normSigned in [-1..+1]: -1 = compression cobalt, 0 = neutral emerald/teal, +1 = tension crimson
  const clamped = Math.max(-1, Math.min(1, normSigned));
  if (clamped >= 0) {
    out.setRGB(
      0.06 + 0.87 * clamped,
      0.58 - 0.36 * clamped,
      0.53 - 0.28 * clamped
    );
  } else {
    const a = -clamped;
    out.setRGB(
      0.06 + 0.10 * a,
      0.58 - 0.19 * a,
      0.53 + 0.40 * a
    );
  }
  return out;
}

function disposeObjectTree(root: THREE.Object3D, includeShared = false) {
  disposeThreeTree(root, { includeShared });
}

function prepStressGeometry(geo: THREE.BufferGeometry): Float32Array {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const origPos = new Float32Array(pos.array);
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    colors[i * 3] = 0.06;
    colors[i * 3 + 1] = 0.58;
    colors[i * 3 + 2] = 0.53;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return origPos;
}

function makeInspectable(mesh: THREE.Mesh, meta: PartMeta, inspectables: THREE.Object3D[]) {
  if (mesh.material && !Array.isArray(mesh.material)) {
    const cloned = mesh.material.clone();
    cloned.userData = {
      shared: false,
      baseEmissive: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissive.getHex() : 0x000000,
      baseEmissiveIntensity: cloned instanceof THREE.MeshStandardMaterial ? cloned.emissiveIntensity : 0,
    };
    mesh.material = cloned;
  }
  mesh.userData.partMeta = meta;
  inspectables.push(mesh);
}

function createForceArrow(mat: THREE.Material, shaftLen = 0.85): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, shaftLen, 14), mat);
  shaft.position.y = shaftLen * 0.5 + 0.25;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 14), mat);
  tip.rotation.x = Math.PI;
  tip.position.y = 0.14;
  g.add(shaft, tip);
  return g;
}

function createGroundedPedestal(
  x: number,
  z: number,
  topY: number,
  width: number,
  depth: number,
  mat: THREE.Material
): THREE.Mesh {
  const h = Math.max(0.12, topY - GROUND_Y);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, h, depth), mat);
  mesh.position.set(x, GROUND_Y + h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function createWallColumn(
  x: number,
  topY: number,
  depth: number,
  mat: THREE.Material,
  boltMat?: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const h = Math.max(0.5, topY - GROUND_Y);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, depth), mat);
  wall.position.set(x, GROUND_Y + h / 2, 0);
  wall.castShadow = true;
  wall.receiveShadow = true;
  g.add(wall);

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, depth + 0.3), mat);
  foot.position.set(x, GROUND_Y + 0.06, 0);
  foot.receiveShadow = true;
  g.add(foot);

  if (boltMat) {
    const boltGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.38, 6);
    boltGeo.rotateZ(Math.PI / 2);
    [
      [topY - 0.3, depth * 0.34],
      [topY - 0.3, -depth * 0.34],
      [GROUND_Y + 0.55, depth * 0.34],
      [GROUND_Y + 0.55, -depth * 0.34],
    ].forEach(([by, bz]) => {
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      bolt.position.set(x + 0.02, by, bz);
      g.add(bolt);
    });
  }
  return g;
}

function traceSubdividedPolygon(shape: THREE.Shape, pts: Array<[number, number]>, segSubdiv = 4) {
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 1; s <= segSubdiv; s++) {
      const f = s / segSubdiv;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }
}

function createExtrudedProfileBeam(
  profile: 't_section' | 'w_flange' | 'u_channel' | 'rect_tube',
  length: number,
  steps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  if (profile === 't_section') {
    traceSubdividedPolygon(shape, [
      [-0.48, 0.34],
      [0.48, 0.34],
      [0.48, 0.18],
      [0.12, 0.18],
      [0.12, -0.34],
      [-0.12, -0.34],
      [-0.12, 0.18],
      [-0.48, 0.18],
    ], 4);
  } else if (profile === 'w_flange') {
    traceSubdividedPolygon(shape, [
      [-0.44, 0.36],
      [0.44, 0.36],
      [0.44, 0.22],
      [0.10, 0.22],
      [0.10, -0.22],
      [0.44, -0.22],
      [0.44, -0.36],
      [-0.44, -0.36],
      [-0.44, -0.22],
      [-0.10, -0.22],
      [-0.10, 0.22],
      [-0.44, 0.22],
    ], 3);
  } else if (profile === 'u_channel') {
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [-0.24, 0.34],
      [-0.24, -0.18],
      [0.24, -0.18],
      [0.24, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 4);
  } else {
    // rect_tube
    traceSubdividedPolygon(shape, [
      [-0.42, 0.34],
      [0.42, 0.34],
      [0.42, -0.34],
      [-0.42, -0.34],
    ], 5);
    const hole = new THREE.Path();
    hole.moveTo(-0.24, -0.18);
    hole.lineTo(0.24, -0.18);
    hole.lineTo(0.24, 0.18);
    hole.lineTo(-0.24, 0.18);
    hole.lineTo(-0.24, -0.18);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

function createSpurGearGeometry(
  pitchR: number,
  teeth: number,
  thickness: number,
  boreR: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const toothH = Math.min(0.16, (pitchR * 2 * Math.PI) / (teeth * 3.1));
  const outerR = pitchR + toothH * 0.58;
  const rootR = pitchR - toothH * 0.48;
  const stepAngle = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * stepAngle;
    const a1 = a0 + stepAngle * 0.18;
    const a2 = a0 + stepAngle * 0.32;
    const a3 = a0 + stepAngle * 0.54;
    const a4 = a0 + stepAngle * 0.68;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    steps: 1,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createHollowTubeGeometry(
  outerR: number,
  innerR: number,
  length: number,
  radialSegs: number,
  lengthSteps: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: length,
    steps: lengthSteps,
    curveSegments: radialSegs,
    bevelEnabled: false,
  });
  geo.rotateY(Math.PI / 2);
  geo.translate(-length / 2, 0, 0);
  return geo;
}

function alignRodBetween(rod: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) {
  _vDir.subVectors(b, a);
  const rawLen = _vDir.length();
  const len = Math.max(0.001, rawLen);
  rod.position.copy(a).addScaledVector(_vDir, 0.5);
  if (rawLen < 1e-6) {
    _vDir.set(0, 1, 0);
  } else {
    _vDir.divideScalar(rawLen);
  }
  _quat.setFromUnitVectors(_vUp, _vDir);
  rod.quaternion.copy(_quat);
  rod.scale.set(1, len, 1);
}

const ASSEMBLY_TITLES: Record<Mode3D, { fa: string; en: string }> = {
  beam: { fa: 'تحلیل خمش و برش تیر سه‌بعدی', en: '3D Beam Flexure & Shear' },
  torsion: { fa: 'پیچش شفت و لوله جدارضخیم', en: '3D Shaft & Pipe Torsion' },
  axial: { fa: 'بارگذاری محوری، ترکیبی و حرارتی', en: '3D Axial, Coaxial & Thermal' },
  vessel: { fa: 'مخزن تحت فشار جدارنازک', en: '3D Thin-Walled Pressure Vessel' },
  stress_cube: { fa: 'المان تنش، کرنش و روزت', en: '3D Stress & Strain Rosette' },
  pin_clevis: { fa: 'اتصال پین و چنگکی (برش ساده/مضاعف)', en: '3D Pin Clevis & Bolted Joint' },
  punch_shear: { fa: 'برش پانچ ورق و ماتریس', en: '3D Punching Shear Die' },
  shear_key: { fa: 'خار برشی و توپی چرخ‌دنده', en: '3D Keyed Gear Hub Shear' },
  inclined_cut: { fa: 'تنش در صفحه مایل برش θ', en: '3D Oblique Section Plane θ' },
  truss: { fa: 'خرپای مفصلی و مکانیزم تغییرشکل', en: '3D Pin-Jointed Truss & Strain' },
  lever_rods: { fa: 'تیر صلب با میله‌های الاستیک', en: '3D Rigid Lever & Elastic Rods' },
  gear_train: { fa: 'قطار چرخ‌دنده‌های درگیر پیچشی', en: '3D Meshing Spur Gear Train' },
  eccentric_frame: { fa: 'بارگذاری خارج از مرکز (کلمپ C / جرثقیل)', en: '3D Eccentric C-Clamp / Crane' },
  combined_3d: { fa: 'بارگذاری ترکیبی سه‌بعدی (P + M + T)', en: '3D Combined Loading (P+M+T)' },
};

function getVariantTitle(mode: Mode3D, variant: DiagramSubVariant): { fa: string; en: string } {
  const map: Partial<Record<DiagramSubVariant, { fa: string; en: string }>> = {
    tension_test: { fa: 'دستگاه کشش ASTM و گلویی‌شدن نمونه', en: 'ASTM Tensile UTM & Necking Rig' },
    hooke_poisson: { fa: 'کالیپر میکرومتر سه‌محوره اثر پواسون', en: 'Tri-Axial Poisson Caliper Rig' },
    misfit_bar: { fa: 'پیچ‌بند لقی مونتاژ (Misfit Turnbuckle)', en: 'Interference Misfit Turnbuckle Rig' },
    rod_and_post: { fa: 'مجموعه ستون توخالی و بولت مرکزی', en: 'Concentric Hollow Post & Core Bolt' },
    thermal_axial: { fa: 'میله محصور با کویل‌های القایی حرارتی', en: 'Constrained Thermal Induction Rig' },
    rotating_mechanism: { fa: 'مکانیزم اهرم چرخان و میله فنری', en: 'Pivoting Lever & Spring Tie Mechanism' },
    beam_strut_fs: { fa: 'تیر مفصلی با دستک فشاری مایل', en: 'Pinned Beam & Inclined Strut Assembly' },
    strain_bars: { fa: 'میله‌های موازی اکستنسومتر و یوغ کج‌شونده', en: 'Twin Parallel Rods & Tilting Yoke' },
    centroid_t: { fa: 'تفکیک اجزای مقطع T و محور خنثی ȳ', en: 'T-Section Centroid & Parallel-Axis Rig' },
    centroid_u: { fa: 'تفکیک ناودانی U و مرکز سطح ترکیبی', en: 'Channel Centroid & Parallel-Axis Rig' },
    transverse_shear_rect: { fa: 'تیر چندلایه لغزشی (جریان برش طولی)', en: 'Stacked Plies Longitudinal Shear Slip' },
    transverse_shear_tee: { fa: 'لغزش برشی بال و جان در مقطع T', en: 'T-Flange Web Horizontal Shear Slip' },
    box_beam_nails: { fa: 'تیر جعبه‌ای میخ‌کوب‌شده و جریان برش q', en: 'Nailed Box Beam & Shear Flow q' },
    u_beam_nails: { fa: 'تیر ناودانی میخ‌کوب‌شده با جریان برش', en: 'Nailed U-Beam Fastener Shear Flow' },
    back_channels: { fa: 'دو ناودانی پشت‌به‌پشت پیچ‌شده', en: 'Back-to-Back Bolted Twin Channels' },
    beam_diagrams: { fa: 'صفحه برش متحرک دیاگرام V(x) و M(x)', en: 'Scanning Section-Cut V(x)/M(x) Beam' },
    power_shaft: { fa: 'شفت انتقال توان موتور و فلایویل چرخان', en: 'Motor-to-Flywheel Power Shaft (P=Tω)' },
    mohr_circle: { fa: 'گوه برش‌خورده زاویه θ و تنش‌های اصلی', en: 'Mohr Cut Wedge & Principal Stress Rig' },
    strain_mohr: { fa: 'پلاریسکوپ نوری دایره کرنش و بیضی اصلی', en: 'Optical Strain Polariscope & Ellipse' },
    jib_crane: { fa: 'جرثقیل بازویی کارگاهی و وزنه آویز', en: 'Workshop Jib Crane & Hoist Load' },
    corbel_bracket: { fa: 'کُربل پلکانی ستون تحت بار خارج از محور', en: 'Stepped Column Corbel Bracket' },
    tree_bending: { fa: 'تنه مخروطی درخت و تاج تحت نیروی باد', en: 'Tapered Trunk & Canopy Under Wind' },
  };
  return map[variant] || ASSEMBLY_TITLES[mode] || ASSEMBLY_TITLES.axial;
}

export const Mechanics3DViewer: React.FC<Mechanics3DViewerProps> = ({
  mode,
  diagram,
  modKey,
  params,
  langMode,
  externalPhase,
  isDarkTheme = false,
  onSelectMode,
  showModeSwitcher = false,
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [isAnimating, setIsAnimating] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );
  const [showStressColors, setShowStressColors] = useState<boolean>(true);
  const [showWireframe, setShowWireframe] = useState<boolean>(false);
  const [explode, setExplode] = useState<number>(0);
  const [hudOpen, setHudOpen] = useState<boolean>(true);
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'front' | 'top'>('iso');
  const [inspectedPart, setInspectedPart] = useState<PartMeta | null>(null);
  const [hoveredPart, setHoveredPart] = useState<PartMeta | null>(null);

  const subVariant: DiagramSubVariant = useMemo(
    () => (diagram ? resolveSubVariant(diagram, modKey) : 'axial_basic'),
    [diagram, modKey]
  );

  const resolvedMode: Mode3D = useMemo(
    () => (diagram ? mapDiagramTo3DMode(diagram, modKey) : mode),
    [diagram, modKey, mode]
  );

  // If user switches mode explicitly via Mode Switcher (Appendices mode), honor `mode` prop
  const activeMode: Mode3D = showModeSwitcher ? mode : resolvedMode;
  const activeVariant: DiagramSubVariant = showModeSwitcher
    ? mode === 'beam'
      ? 'beam_flexure_w'
      : mode === 'torsion'
      ? 'torsion_solid'
      : mode === 'vessel'
      ? 'cylindrical_vessel'
      : mode === 'stress_cube'
      ? 'stress_element'
      : mode === 'gear_train'
      ? 'gear_train_2'
      : mode === 'pin_clevis'
      ? 'pin_double'
      : mode === 'combined_3d'
      ? 'combined_cyl_shaft'
      : 'axial_basic'
    : subVariant;

  const sceneSpecKey = `${activeMode}|${activeVariant}`;

  const stateRef = useRef({
    activeMode,
    activeVariant,
    params,
    isAnimating,
    showStressColors,
    showWireframe,
    explode,
    isDarkTheme,
    cameraPreset,
    presetDirty: false,
    externalPhase,
    prevExternalPhase: externalPhase,
    pinnedId: '' as string,
    hoveredId: '' as string,
  });

  useEffect(() => {
    stateRef.current.activeMode = activeMode;
    stateRef.current.activeVariant = activeVariant;
    stateRef.current.params = params;
    stateRef.current.isAnimating = isAnimating;
    stateRef.current.showStressColors = showStressColors;
    stateRef.current.showWireframe = showWireframe;
    stateRef.current.explode = explode;
    stateRef.current.isDarkTheme = isDarkTheme;
    stateRef.current.externalPhase = externalPhase;
    stateRef.current.pinnedId = inspectedPart?.id || '';
    stateRef.current.hoveredId = hoveredPart?.id || '';
    requestRenderRef.current?.();
  }, [
    activeMode,
    activeVariant,
    params,
    isAnimating,
    showStressColors,
    showWireframe,
    explode,
    isDarkTheme,
    externalPhase,
    inspectedPart,
    hoveredPart,
  ]);

  useEffect(() => {
    stateRef.current.cameraPreset = cameraPreset;
    stateRef.current.presetDirty = true;
    requestRenderRef.current?.();
  }, [cameraPreset]);

  const rebuildFnRef = useRef<((m: Mode3D, v: DiagramSubVariant) => void) | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const builtKeyRef = useRef<string>('');

  // Rebuild active 3D assembly cleanly whenever module/variant changes without tearing down WebGL
  useEffect(() => {
    if (rebuildFnRef.current && builtKeyRef.current !== sceneSpecKey) {
      builtKeyRef.current = sceneSpecKey;
      setInspectedPart(null);
      setHoveredPart(null);
      rebuildFnRef.current(activeMode, activeVariant);
      requestRenderRef.current?.();
    }
  }, [sceneSpecKey, activeMode, activeVariant]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL guard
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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(300, container.clientWidth);
    const height = Math.max(220, container.clientHeight);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    let appliedThemeDark = stateRef.current.isDarkTheme;
    const initBg = appliedThemeDark ? 0x0c161a : 0xf1f5f9;
    scene.background = new THREE.Color(initBg);
    scene.fog = new THREE.Fog(initBg, 14, 34);

    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 3.1, 5.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.8;
    controls.maxDistance = 15;
    controls.target.copy(TARGET_CENTER);

    controls.addEventListener('start', () => {
      stateRef.current.presetDirty = false;
    });

    // 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 6.5;
    keyLight.shadow.camera.bottom = -6.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Grounded engineering workbench grid + shadow plane
    const gridHelper = new THREE.GridHelper(16, 24, 0x0d9488, 0x64748b);
    gridHelper.position.y = GROUND_Y - 0.01;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.22;
    });
    scene.add(gridHelper);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.ShadowMaterial({ opacity: 0.17 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = GROUND_Y;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Shared Palette Materials (tagged userData.shared = true so per-assembly swap keeps them alive)
    const supportMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.28,
    });
    const accentBrassMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.84,
      roughness: 0.22,
    });
    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      metalness: 0.82,
      roughness: 0.25,
    });
    const arrowMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.3,
      roughness: 0.4,
      emissive: 0x78350f,
      emissiveIntensity: 0.25,
    });
    const shearGlowMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.2,
      roughness: 0.35,
      emissive: 0x991b1b,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const sleeveGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      metalness: 0.15,
      roughness: 0.25,
      transparent: true,
      opacity: 0.46,
      side: THREE.DoubleSide,
    });
    const stressMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.26,
      roughness: 0.42,
      wireframe: false,
    });
    const stressDoubleMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      metalness: 0.26,
      roughness: 0.42,
      side: THREE.DoubleSide,
      wireframe: false,
    });
    const neutralSteelMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.68,
      roughness: 0.24,
      wireframe: false,
    });
    const neutralDoubleMat = new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.68,
      roughness: 0.24,
      side: THREE.DoubleSide,
      wireframe: false,
    });

    [
      supportMat,
      accentBrassMat,
      copperMat,
      arrowMat,
      shearGlowMat,
      sleeveGlassMat,
      stressMat,
      stressDoubleMat,
      neutralSteelMat,
      neutralDoubleMat,
    ].forEach((m) => {
      m.userData = { shared: true };
    });

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);

    let activeAssembly: BuiltAssembly | null = null;
    let prevShowStress = stateRef.current.showStressColors;

    // -------------------------------------------------------------------------
    // COMPOSITE 3D ASSEMBLY BUILDER (14 distinct interactive engineering rigs)
    // -------------------------------------------------------------------------
    function buildAssembly(targetMode: Mode3D, variant: DiagramSubVariant): BuiltAssembly {
      const inspectables: THREE.Object3D[] = [];
      const disposeFns: Array<() => void> = [];
      const stressBindings: Array<{
        mesh: THREE.Mesh;
        mStress: THREE.MeshStandardMaterial;
        mNeutral: THREE.MeshStandardMaterial;
      }> = [];

      const bindStressMesh = (mesh: THREE.Mesh, doubleSide = false) => {
        if (mesh.material && !Array.isArray(mesh.material) && mesh.material.userData?.shared === false) {
          mesh.material.dispose();
        }
        const mStress = (doubleSide ? stressDoubleMat : stressMat).clone();
        const mNeutral = (doubleSide ? neutralDoubleMat : neutralSteelMat).clone();
        mStress.userData = { shared: false, baseEmissive: 0x000000, baseEmissiveIntensity: 0 };
        mNeutral.userData = { shared: false, baseEmissive: 0x000000, baseEmissiveIntensity: 0 };
        mesh.material = stateRef.current.showStressColors ? mStress : mNeutral;
        disposeFns.push(() => {
          mStress.dispose();
          mNeutral.dispose();
        });
        stressBindings.push({ mesh, mStress, mNeutral });
      };

      const syncStressMats = (showStress: boolean, showWire: boolean) => {
        stressMat.wireframe = showWire;
        stressDoubleMat.wireframe = showWire;
        neutralSteelMat.wireframe = showWire;
        neutralDoubleMat.wireframe = showWire;
        if (prevShowStress !== showStress) {
          prevShowStress = showStress;
        }
        stressBindings.forEach(({ mesh, mStress, mNeutral }) => {
          mStress.wireframe = showWire;
          mNeutral.wireframe = showWire;
          const desired = showStress ? mStress : mNeutral;
          if (mesh.material !== desired) mesh.material = desired;
        });
      };

      // =====================================================================
      // 1. BEAM BENDING, CENTROID, TRANSVERSE SHEAR SLIP, BUILT-UP NAILS, V/M CUT
      // =====================================================================
      if (targetMode === 'beam') {
        const isCentroid = variant === 'centroid_t' || variant === 'centroid_u';
        const isShearSlip = variant === 'transverse_shear_rect' || variant === 'transverse_shear_tee';
        const isBuiltUpNails =
          variant === 'box_beam_nails' || variant === 'u_beam_nails' || variant === 'back_channels';
        const isDiagramCut = variant === 'beam_diagrams';

        // --- 1A. CENTROID & PARALLEL-AXIS EXPLODABLE COMPOSITE RIG ---
        if (isCentroid) {
          const isU = variant === 'centroid_u';
          const ped = createGroundedPedestal(0, 0, -0.82, 2.2, 1.5, supportMat);
          modelRoot.add(ped);

          const partA1 = new THREE.Mesh(
            new THREE.BoxGeometry(isU ? 1.85 : 2.1, isU ? 0.34 : 0.36, 1.85),
            accentBrassMat
          );
          partA1.position.set(0, isU ? -0.45 : 0.72, 0);
          partA1.castShadow = true;
          makeInspectable(
            partA1,
            {
              id: 'centroid_flange',
              fa: isU ? 'صفحه پایه تحتانی A₁' : 'بال فوقانی مستطیلی A₁',
              en: isU ? 'Bottom Base Flange A₁' : 'Top Rectangular Flange A₁',
              faDesc: 'مرکز سطح این جزء به محور کل ȳ فاصله d₁ = y₁ − ȳ دارد (I = Σ[I₀ + A·d²]).',
              enDesc: 'Sub-area A₁ centroid sits at offset d₁ = y₁ − ȳ from composite centroid.',
            },
            inspectables
          );

          const partA2 = new THREE.Mesh(
            new THREE.BoxGeometry(isU ? 0.32 : 0.42, 1.15, 1.85),
            neutralSteelMat
          );
          partA2.position.set(isU ? -0.76 : 0, isU ? 0.25 : 0.0, 0);
          partA2.castShadow = true;
          makeInspectable(
            partA2,
            {
              id: 'centroid_web',
              fa: isU ? 'دیواره‌های قائم ناودانی A₂, A₃' : 'جان عمودی مقطع A₂',
              en: isU ? 'Vertical Channel Flanges A₂, A₃' : 'Vertical Web Sub-Area A₂',
              faDesc: 'اسلایدر «انفجار» اجزای سطح مقطع را برای بررسی محورهای موازی جدا می‌کند.',
              enDesc: 'Drag Explode to separate composite sub-areas around the centroidal axis.',
            },
            inspectables
          );

          const partA3 = isU
            ? new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.15, 1.85), neutralSteelMat)
            : null;
          if (partA3) {
            partA3.position.set(0.76, 0.25, 0);
            partA3.castShadow = true;
            modelRoot.add(partA3);
          }

          // Neutral / Centroidal Axis Laser Rod + Translucent Plane
          const naRod = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.9, 14), arrowMat);
          naRod.rotation.z = Math.PI / 2;
          naRod.position.set(0, isU ? -0.02 : 0.34, 0);
          const naPlaneMat = new THREE.MeshBasicMaterial({
            color: 0xf59e0b,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide,
          });
          const naPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 2.25), naPlaneMat);
          naPlane.rotation.x = Math.PI / 2;
          naPlane.position.copy(naRod.position);

          // Sub-centroid markers + distance brace d1
          const c1Sphere = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), copperMat);
          const c2Sphere = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), arrowMat);
          const dBrace = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1, 10), arrowMat);

          modelRoot.add(partA1, partA2, naRod, naPlane, c1Sphere, c2Sphere, dBrace);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, params: p, explode: ex, isAnimating: anim }) => {
              const autoSep = anim ? 0.12 + 0.12 * Math.sin(simClock * 1.4) : 0;
              const sep = ex * 0.65 + autoSep;
              const yBar = (p.ybar ? Math.min(0.45, (p.ybar - 80) / 140) : 0) + (isU ? -0.02 : 0.34);

              partA1.position.y = (isU ? -0.45 : 0.72) + (isU ? -sep : sep);
              partA2.position.y = (isU ? 0.25 : 0.0) + (isU ? sep * 0.6 : -sep * 0.6);
              if (partA3) partA3.position.y = partA2.position.y;

              naRod.position.y = yBar;
              naPlane.position.y = yBar;
              c1Sphere.position.set(0, partA1.position.y, 1.02);
              c2Sphere.position.set(isU ? -0.76 : 0, partA2.position.y, 1.02);

              _vA.set(0.35, yBar, 1.02);
              _vB.set(0.35, partA1.position.y, 1.02);
              alignRodBetween(dBrace, _vA, _vB);
            },
          };
        }

        // --- 1B. TRANSVERSE SHEAR STACKED PLANKS (LONGITUDINAL SHEAR SLIP DEMO) ---
        if (isShearSlip) {
          const isTee = variant === 'transverse_shear_tee';
          const len = 5.4;
          const beamCenterY = 0.28;
          const pinX = -2.45;
          const rollerX = 2.45;

          const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.42, 4), supportMat);
          pinCone.rotation.y = Math.PI / 4;
          pinCone.position.set(pinX, -0.35, 0);
          const pedL = createGroundedPedestal(pinX, 0, -0.55, 0.75, 0.95, supportMat);
          const rollerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.84, 20), accentBrassMat);
          rollerCyl.rotation.x = Math.PI / 2;
          rollerCyl.position.set(rollerX, -0.31, 0);
          const pedR = createGroundedPedestal(rollerX, 0, -0.49, 0.75, 0.95, supportMat);
          modelRoot.add(pinCone, pedL, rollerCyl, pedR);

          const layerCount = isTee ? 3 : 4;
          const plankH = 0.16;
          const planks: Array<{
            mesh: THREE.Mesh;
            geo: THREE.BufferGeometry;
            orig: Float32Array;
            baseY: number;
            layerIdx: number;
          }> = [];

          for (let li = 0; li < layerCount; li++) {
            const wZ = isTee && li === layerCount - 1 ? 1.35 : isTee ? 0.44 : 0.76;
            const g = new THREE.BoxGeometry(len, plankH, wZ, 38, 2, 2);
            const orig = prepStressGeometry(g);
            const m = new THREE.Mesh(g, stressMat);
            const baseY = beamCenterY - ((layerCount - 1) * plankH) / 2 + li * (plankH + 0.015);
            m.position.y = baseY;
            m.castShadow = true;
            if (li === Math.floor(layerCount / 2)) {
              makeInspectable(
                m,
                {
                  id: 'shear_ply_mid',
                  fa: 'لایه‌های لغزشی برش عرضی (τ = VQ/It)',
                  en: 'Laminated Horizontal Shear Plies',
                  faDesc: 'لغزش نسبی انتهای لایه‌ها نشان‌دهنده تنش برشی افقی بیشینه در نزدیکی محور خنثی است.',
                  enDesc: 'Relative end slip demonstrates peak horizontal shear τ = VQ/It near the neutral axis.',
                },
                inspectables
              );
            }
            bindStressMesh(m);
            modelRoot.add(m);
            planks.push({ mesh: m, geo: g, orig, baseY, layerIdx: li });
          }

          // Pulsing longitudinal shear-slip arrows along neutral seam
          const slipArrows: THREE.Group[] = [];
          [-1.55, 1.55].forEach((sx, idx) => {
            const sArr = createForceArrow(arrowMat, 0.62);
            sArr.rotation.z = idx === 0 ? Math.PI / 2 : -Math.PI / 2;
            sArr.position.set(sx, beamCenterY, 0.46);
            modelRoot.add(sArr);
            slipArrows.push(sArr);
          });

          const loadArr = createForceArrow(arrowMat, 0.85);
          loadArr.position.set(0, beamCenterY + 0.72, 0);
          modelRoot.add(loadArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || p.V || 55;
              const amp = Math.min(0.62, (P / 90) * 0.46) * wave;

              planks.forEach(({ mesh, geo, orig, baseY, layerIdx }) => {
                const layerNorm = layerIdx - (layerCount - 1) / 2;
                mesh.position.y = baseY + layerNorm * ex * 0.24;
                const pos = geo.attributes.position as THREE.BufferAttribute;
                const col = geo.attributes.color as THREE.BufferAttribute;
                for (let i = 0; i < pos.count; i++) {
                  const ox = orig[i * 3];
                  const oy = orig[i * 3 + 1];
                  const oz = orig[i * 3 + 2];
                  const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
                  const dy = -amp * 16 * (u * u * (1 - u) * (1 - u));
                  // Unbonded horizontal end-slip proportional to slope (u - 0.5)
                  const slopeSlip = (0.5 - u) * amp * 0.72;
                  const localRotX = -oy * (16 * (2 * u * (1 - u) * (1 - 2 * u))) * amp * 0.14;
                  pos.setXYZ(i, ox + localRotX + slopeSlip * (layerIdx % 2 === 0 ? 0.35 : -0.35), oy + dy, oz);
                  if (showStress) {
                    const parabolicQ = 1 - Math.pow(layerNorm / (layerCount * 0.55), 2);
                    const endShearZone = Math.min(1, Math.abs(u - 0.5) * 2.1);
                    stressColorInto(parabolicQ * endShearZone * (0.4 + 0.6 * wave), _tmpColor);
                    col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                  }
                }
                pos.needsUpdate = true;
                if (showStress) col.needsUpdate = true;
                geo.computeVertexNormals();
              });

              loadArr.position.y = beamCenterY + 0.62 - amp * 0.95 + ex * 0.3;
              slipArrows.forEach((sa, idx) => {
                sa.position.x = (idx === 0 ? -1.55 - 0.18 * wave : 1.55 + 0.18 * wave);
                sa.position.y = beamCenterY - amp * 0.45;
              });
            },
          };
        }

        // --- 1C. BUILT-UP BOX BEAM / U-BEAM / BACK-TO-BACK CHANNELS WITH FASTENER SHEAR FLOW ---
        if (isBuiltUpNails) {
          const isBox = variant === 'box_beam_nails';
          const isBack = variant === 'back_channels';
          const len = 5.4;
          const beamCenterY = 0.28;

          const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.42, 4), supportMat);
          pinCone.rotation.y = Math.PI / 4;
          pinCone.position.set(-2.45, -0.35, 0);
          const pedL = createGroundedPedestal(-2.45, 0, -0.55, 0.75, 0.95, supportMat);
          const rollerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.84, 20), accentBrassMat);
          rollerCyl.rotation.x = Math.PI / 2;
          rollerCyl.position.set(2.45, -0.31, 0);
          const pedR = createGroundedPedestal(2.45, 0, -0.49, 0.75, 0.95, supportMat);
          modelRoot.add(pinCone, pedL, rollerCyl, pedR);

          type BuiltPiece = {
            mesh: THREE.Mesh;
            geo: THREE.BufferGeometry;
            orig: Float32Array;
            baseY: number;
            baseZ: number;
            expY: number;
            expZ: number;
          };
          const pieces: BuiltPiece[] = [];
          const addPiece = (
            geo: THREE.BufferGeometry,
            baseY: number,
            baseZ: number,
            expY: number,
            expZ: number,
            mat: THREE.Material,
            meta?: PartMeta
          ) => {
            const orig = prepStressGeometry(geo);
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(0, baseY, baseZ);
            mesh.castShadow = true;
            if (meta) makeInspectable(mesh, meta, inspectables);
            modelRoot.add(mesh);
            pieces.push({ mesh, geo, orig, baseY, baseZ, expY, expZ });
            return mesh;
          };

          if (isBack) {
            const chGeo1 = createExtrudedProfileBeam('u_channel', len, 36);
            chGeo1.rotateX(Math.PI / 2);
            const chMesh1 = addPiece(chGeo1, beamCenterY, -0.36, 0, -0.55, stressMat, {
              id: 'channel_left',
              fa: 'ناودانی چپ پشت‌به‌پشت',
              en: 'Left Back-to-Back C-Channel',
              faDesc: 'پیچ‌های میانی جان، جریان برش q = VQ/I را بین دو ناودانی منتقل می‌کنند.',
              enDesc: 'Web bolts carry longitudinal shear flow q = VQ/I across twin channels.',
            });
            bindStressMesh(chMesh1);

            const chGeo2 = createExtrudedProfileBeam('u_channel', len, 36);
            chGeo2.rotateX(-Math.PI / 2);
            const chMesh2 = addPiece(chGeo2, beamCenterY, 0.36, 0, 0.55, stressMat);
            bindStressMesh(chMesh2);
          } else {
            // Top Flange Plank
            const topPlank = addPiece(
              new THREE.BoxGeometry(len, 0.16, 0.98, 36, 2, 2),
              beamCenterY + 0.3,
              0,
              0.52,
              0,
              stressMat,
              {
                id: 'built_flange',
                fa: isBox ? 'تخته بال فوقانی تیر جعبه‌ای' : 'تخته کلاهک تیر U-شکل',
                en: isBox ? 'Top Box-Beam Flange Plank' : 'Top U-Beam Cap Plank',
                faDesc: 'میخ‌های طرفین بال باید نیروی برشی طولی q = VQ/I را در فاصله s تحمل کنند.',
                enDesc: 'Edge nail rows transfer longitudinal shear flow q·s = VQ/I · s.',
              }
            );
            bindStressMesh(topPlank);

            // Side Web Walls
            addPiece(new THREE.BoxGeometry(len, 0.44, 0.14, 36, 2, 2), beamCenterY, -0.34, 0, -0.45, neutralSteelMat);
            addPiece(new THREE.BoxGeometry(len, 0.44, 0.14, 36, 2, 2), beamCenterY, 0.34, 0, 0.45, neutralSteelMat);

            if (isBox) {
              addPiece(new THREE.BoxGeometry(len, 0.16, 0.98, 36, 2, 2), beamCenterY - 0.3, 0, -0.52, 0, neutralSteelMat);
            }
          }

          // Brass Shear Nails or Web Bolts
          const fasteners: Array<{ mesh: THREE.Mesh; baseY: number; baseZ: number }> = [];
          const fGeo = new THREE.CylinderGeometry(0.036, 0.036, isBack ? 0.38 : 0.24, 10);
          if (isBack) fGeo.rotateX(Math.PI / 2);
          for (let k = -4; k <= 4; k++) {
            const x = k * 0.56;
            if (isBack) {
              const bolt = new THREE.Mesh(fGeo, accentBrassMat);
              bolt.position.set(x, beamCenterY, 0);
              if (k === 0) {
                makeInspectable(
                  bolt,
                  {
                    id: 'seam_fastener',
                    fa: 'پیچ‌های اتصال برشی جان',
                    en: 'Web Seam Shear Bolt',
                    faDesc: 'ظرفیت برشی هر پیچ V_nail با گام s رابطه q·s ≤ n·V_nail را برقرار می‌کند.',
                    enDesc: 'Fastener spacing s matches seam shear flow via q·s ≤ n·V_allow.',
                  },
                  inspectables
                );
              }
              modelRoot.add(bolt);
              fasteners.push({ mesh: bolt, baseY: beamCenterY, baseZ: 0 });
            } else {
              [-0.34, 0.34].forEach((nz, ni) => {
                const nail = new THREE.Mesh(fGeo, accentBrassMat);
                nail.position.set(x, beamCenterY + 0.36, nz);
                if (k === 0 && ni === 0) {
                  makeInspectable(
                    nail,
                    {
                      id: 'seam_fastener',
                      fa: 'میخ برشی اتصال بال و جان',
                      en: 'Flange-to-Web Shear Nail',
                      faDesc: 'درز بین بال و جان محل انتقال جریان برش q = VQ/I است.',
                      enDesc: 'Carries longitudinal shear flow q = VQ/I across the flange-web joint.',
                    },
                    inspectables
                  );
                }
                modelRoot.add(nail);
                fasteners.push({ mesh: nail, baseY: beamCenterY + 0.36, baseZ: nz });
              });
            }
          }

          // Pulsing longitudinal shear flow vectors along seam
          const qArrow1 = createForceArrow(arrowMat, 0.55);
          qArrow1.rotation.z = Math.PI / 2;
          const qArrow2 = createForceArrow(arrowMat, 0.55);
          qArrow2.rotation.z = -Math.PI / 2;
          modelRoot.add(qArrow1, qArrow2);

          const loadArr = createForceArrow(arrowMat, 0.85);
          loadArr.position.set(0, beamCenterY + 0.8, 0);
          modelRoot.add(loadArr);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || p.V || 55;
              const amp = Math.min(0.55, (P / 95) * 0.42) * wave;

              pieces.forEach(({ mesh, geo, orig, baseY, baseZ, expY, expZ }) => {
                mesh.position.y = baseY + expY * ex;
                mesh.position.z = baseZ + expZ * ex;
                const pos = geo.attributes.position as THREE.BufferAttribute;
                const col = geo.attributes.color as THREE.BufferAttribute;
                for (let i = 0; i < pos.count; i++) {
                  const ox = orig[i * 3];
                  const oy = orig[i * 3 + 1];
                  const oz = orig[i * 3 + 2];
                  const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
                  const dy = -amp * 16 * (u * u * (1 - u) * (1 - u));
                  pos.setXYZ(i, ox, oy + dy, oz);
                  if (showStress) {
                    const shearZone = Math.min(1, Math.abs(u - 0.5) * 2.1);
                    stressColorInto(shearZone * (0.4 + 0.6 * wave), _tmpColor);
                    col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                  }
                }
                pos.needsUpdate = true;
                if (showStress) col.needsUpdate = true;
                geo.computeVertexNormals();
              });

              fasteners.forEach((f) => {
                const u = Math.max(0, Math.min(1, (f.mesh.position.x + len / 2) / len));
                const dy = -amp * 16 * (u * u * (1 - u) * (1 - u));
                f.mesh.position.y = f.baseY + dy + ex * 0.72;
                f.mesh.position.z = f.baseZ + Math.sign(f.baseZ) * ex * 0.25;
              });

              const flowPulse = (simClock * 0.8) % 1;
              qArrow1.position.set(-1.1 - flowPulse * 0.9, beamCenterY + 0.42 + ex * 0.4, 0.52);
              qArrow2.position.set(1.1 + flowPulse * 0.9, beamCenterY + 0.42 + ex * 0.4, 0.52);
              loadArr.position.y = beamCenterY + 0.72 - amp + ex * 0.55;
            },
          };
        }

        // --- 1D. STANDARD & FLEXURE / SECTION-CUT / DEFLECTION / COMPOSITE BEAMS ---
        const isCantilever = variant === 'cantilever_deflection';
        const isOverhang = variant === 'overhang_deflection';
        const isPropped = variant === 'indeterminate_beam';
        const isComposite = variant === 'composite_beam';
        const isW = variant === 'beam_flexure_w';

        const beamCenterY = 0.28;
        const len = 5.4;

        let beamGeo: THREE.BufferGeometry;
        if (isW) beamGeo = createExtrudedProfileBeam('w_flange', len, 40);
        else if (isComposite) beamGeo = new THREE.BoxGeometry(len, 0.36, 0.72, 40, 4, 4);
        else beamGeo = new THREE.BoxGeometry(len, 0.56, 0.72, 40, 6, 4);

        const origPos = prepStressGeometry(beamGeo);
        const beamMesh = new THREE.Mesh(beamGeo, stressMat);
        beamMesh.position.y = isComposite ? beamCenterY - 0.1 : beamCenterY;
        beamMesh.castShadow = true;
        makeInspectable(
          beamMesh,
          {
            id: 'beam_body',
            fa: isW ? 'تیر بال‌پهن W' : isComposite ? 'هسته فولادی تیر مرکب' : isDiagramCut ? 'تیر تحت برش و لنگر V(x), M(x)' : 'بدنه تیر خمشی',
            en: isW ? 'W-Flange I-Beam' : isComposite ? 'Composite Steel Core' : isDiagramCut ? 'Beam Under Internal V(x) & M(x)' : 'Elastic Beam Body',
            faDesc: 'الیاف بالایی زیر فشار (آبی) و الیاف کششی پایین (قرمز) متناسب با لنگر خمشی M(x).',
            enDesc: 'Top compression (blue) and bottom tension (red) proportional to bending moment M(x).',
          },
          inspectables
        );
        bindStressMesh(beamMesh);
        modelRoot.add(beamMesh);

        // Moving Diagnostic Section-Cut Frame + V(x) / M(x) vectors for `beam_diagrams`
        let cutFrameGroup: THREE.Group | null = null;
        let cutVArrow: THREE.Group | null = null;
        let cutMArc: THREE.Mesh | null = null;
        if (isDiagramCut) {
          cutFrameGroup = new THREE.Group();
          const cutFrame = new THREE.Mesh(
            new THREE.RingGeometry(0.46, 0.54, 4),
            shearGlowMat
          );
          cutFrame.rotation.y = Math.PI / 2;
          cutFrame.rotation.z = Math.PI / 4;
          cutVArrow = createForceArrow(copperMat, 0.62);
          cutVArrow.position.set(0.18, 0.25, 0.48);
          cutMArc = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 10, 26, Math.PI * 1.25), arrowMat);
          cutMArc.position.set(0, 0, 0.48);
          cutFrameGroup.add(cutFrame, cutVArrow, cutMArc);
          modelRoot.add(cutFrameGroup);
        }

        // Composite Top Plate
        let topPlateMesh: THREE.Mesh | null = null;
        let topPlateOrig: Float32Array | null = null;
        if (isComposite) {
          const topGeo = new THREE.BoxGeometry(len, 0.22, 0.72, 40, 3, 4);
          topPlateOrig = prepStressGeometry(topGeo);
          topPlateMesh = new THREE.Mesh(topGeo, accentBrassMat);
          topPlateMesh.position.y = beamCenterY + 0.21;
          topPlateMesh.castShadow = true;
          makeInspectable(
            topPlateMesh,
            {
              id: 'comp_plate',
              fa: 'لایه برنجی/آلومینیومی بالایی',
              en: 'Bonded Upper Brass Plate',
              faDesc: 'با نسبت مدول n = E₂/E₁ در تحلیل سطح مقطع معادل تبدیل می‌شود.',
              enDesc: 'Transformed by modular ratio n = E₂/E₁ across the bonded interface.',
            },
            inspectables
          );
          modelRoot.add(topPlateMesh);
        }

        // Grounded Supports
        if (isCantilever || isPropped) {
          const wall = createWallColumn(-2.85, 1.35, 1.4, supportMat, accentBrassMat);
          modelRoot.add(wall);
        }
        if (!isCantilever && !isPropped) {
          const pinX = -2.45;
          const pinCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 4), supportMat);
          pinCone.rotation.y = Math.PI / 4;
          pinCone.position.set(pinX, -0.22, 0);
          pinCone.castShadow = true;
          const pedL = createGroundedPedestal(pinX, 0, -0.42, 0.75, 0.95, supportMat);
          makeInspectable(
            pedL,
            {
              id: 'pin_supp',
              fa: 'تکیه‌گاه مفصلی (Pin)',
              en: 'Pinned Left Support',
              faDesc: 'ممانعت از جابجایی عمودی و افقی با آزادی دوران.',
              enDesc: 'Restrains vertical and horizontal translation; permits rotation.',
            },
            inspectables
          );
          modelRoot.add(pinCone, pedL);
        }
        let proppedReactionArr: THREE.Group | null = null;
        if (!isCantilever) {
          const rollerX = isOverhang ? 1.15 : 2.45;
          const rollerCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.84, 20), accentBrassMat);
          rollerCyl.rotation.x = Math.PI / 2;
          rollerCyl.position.set(rollerX, -0.18, 0);
          const pedR = createGroundedPedestal(rollerX, 0, -0.36, 0.75, 0.95, supportMat);
          makeInspectable(
            pedR,
            {
              id: 'roller_supp',
              fa: isPropped ? 'تکیه‌گاه غلتکی اضافی نامعین R_B' : isOverhang ? 'غلتک میانی (طره از راست)' : 'تکیه‌گاه غلتکی راست',
              en: isPropped ? 'Redundant Propped Roller R_B' : isOverhang ? 'Interior Roller Support' : 'Right Roller Support',
              faDesc: isPropped ? 'عکس‌العمل نامعین R_B از سازگاری خیز صفر Δ_B = 0 محاسبه می‌شود.' : 'تأمین عکس‌العمل قائم R_B در محل غلتک.',
              enDesc: isPropped ? 'Redundant reaction R_B solved via compatibility Δ_B = 0.' : 'Supplies vertical reaction R_B while permitting axial expansion.',
            },
            inspectables
          );
          modelRoot.add(rollerCyl, pedR);
          if (isPropped) {
            proppedReactionArr = createForceArrow(copperMat, 0.7);
            proppedReactionArr.rotation.z = Math.PI;
            proppedReactionArr.position.set(rollerX, -0.45, 0.55);
            modelRoot.add(proppedReactionArr);
          }
        }

        const isDist = isDiagramCut || variant === 'simple_deflection';
        const arrows: THREE.Group[] = [];
        const arrowCount = isDist ? 5 : 1;
        for (let a = 0; a < arrowCount; a++) {
          const arr = createForceArrow(arrowMat, isDist ? 0.58 : 0.9);
          const ax = isDist ? -1.8 + a * 0.9 : isCantilever ? 2.45 : isOverhang ? 2.45 : 0;
          arr.position.set(ax, beamCenterY + 0.35, 0);
          modelRoot.add(arr);
          arrows.push(arr);
        }

        return {
          disposeFns,
          inspectables,
          update: ({ simClock, wave, params: p, showStress, showWire, explode: ex, isAnimating: anim }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || p.M || p.w || 55;
            const amp = Math.min(0.68, (P / 85) * 0.48) * wave;
            const pos = beamGeo.attributes.position as THREE.BufferAttribute;
            const col = beamGeo.attributes.color as THREE.BufferAttribute;

            const shapeAt = (u: number) => {
              if (isCantilever) return u * u * (3 - u) * 0.5;
              if (isPropped) return u * u * (1 - u) * (0.45 + 0.55 * (1 - u)) * 5.2;
              if (isOverhang) {
                const rollerU = (1.15 + 2.7) / 5.4;
                if (u <= rollerU) {
                  const s = u / rollerU;
                  return 0.45 * Math.sin(Math.PI * s) - 0.18 * s * (1 - s);
                }
                const ov = (u - rollerU) / (1 - rollerU);
                return ov * ov * 1.15;
              }
              return 16 * (u * u * (1 - u) * (1 - u));
            };

            const momentAt = (u: number) => {
              if (isCantilever) return -(1 - u);
              if (isOverhang) {
                const rollerU = (1.15 + 2.7) / 5.4;
                return u < rollerU ? 0.5 * Math.sin(Math.PI * (u / rollerU)) - 0.5 * (u / rollerU) : -(1 - u) * 1.4;
              }
              if (isPropped) return (1 - u) * 1.1 - 0.45;
              return 1 - Math.abs(u - 0.5) * 2;
            };

            for (let i = 0; i < pos.count; i++) {
              const ox = origPos[i * 3];
              const oy = origPos[i * 3 + 1];
              const oz = origPos[i * 3 + 2];
              const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
              const dy = -amp * shapeAt(u);
              const u2 = Math.min(1, u + 0.01);
              const slope = (shapeAt(u2) - shapeAt(u)) / 0.01;
              pos.setXYZ(i, ox - oy * (-amp * slope * 0.12), oy + dy, oz);

              if (showStress) {
                const signed = (-oy / 0.34) * momentAt(u) * (0.4 + 0.6 * wave);
                stressColorInto(signed, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            beamGeo.computeVertexNormals();

            if (cutFrameGroup && cutVArrow && cutMArc) {
              const scanU = anim ? 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(simClock * 0.85)) : 0.32;
              const cx = -len / 2 + scanU * len;
              cutFrameGroup.position.set(cx, beamCenterY - amp * shapeAt(scanU), 0);
              const shearSign = scanU < 0.5 ? 1 : -1;
              cutVArrow.rotation.z = shearSign > 0 ? 0 : Math.PI;
              cutVArrow.scale.y = Math.max(0.25, Math.abs(0.5 - scanU) * 2);
              cutMArc.scale.setScalar(0.45 + 0.65 * Math.sin(Math.PI * scanU));
            }

            if (topPlateMesh && topPlateOrig) {
              const tPos = topPlateMesh.geometry.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < tPos.count; i++) {
                const ox = topPlateOrig[i * 3];
                const oy = topPlateOrig[i * 3 + 1];
                const oz = topPlateOrig[i * 3 + 2];
                const u = Math.max(0, Math.min(1, (ox + len / 2) / len));
                tPos.setXYZ(i, ox, oy - amp * shapeAt(u) + ex * 0.55, oz);
              }
              tPos.needsUpdate = true;
              topPlateMesh.geometry.computeVertexNormals();
            }

            if (proppedReactionArr) {
              proppedReactionArr.scale.y = 0.75 + 0.45 * wave;
            }

            arrows.forEach((arr) => {
              const u = Math.max(0, Math.min(1, (arr.position.x + len / 2) / len));
              arr.position.y = beamCenterY + 0.42 - amp * shapeAt(u) + ex * 0.55;
            });
          },
        };
      }

      // =====================================================================
      // 2. PIN CLEVIS & BOLTED JOINTS (Single Shear, Double Shear, Bolted Splice)
      // =====================================================================
      if (targetMode === 'pin_clevis') {
        const isDouble = variant === 'pin_double' || variant === 'bolted_splice';
        const isBolted = variant === 'bolted_flange' || variant === 'bolted_splice';

        const wall = createWallColumn(-2.65, 1.35, 1.8, supportMat);
        modelRoot.add(wall);

        const rightPlateGeo = new THREE.BoxGeometry(2.6, 0.36, 1.15, 14, 2, 4);
        const rightOrig = prepStressGeometry(rightPlateGeo);
        const rightPlate = new THREE.Mesh(rightPlateGeo, stressMat);
        rightPlate.position.set(1.1, isDouble ? 0.3 : 0.48, 0);
        rightPlate.castShadow = true;
        makeInspectable(
          rightPlate,
          {
            id: 'clevis_tongue',
            fa: 'تسمه کششی متحرک',
            en: 'Pulling Tongue Plate',
            faDesc: 'نیروی کششی P را به مقطع پین یا پیچ‌ها منتقل می‌کند (کنترل تنش تکیه‌گاهی σ_b).',
            enDesc: 'Transfers tensile force P onto the pin bore (bearing stress σ_b).',
          },
          inspectables
        );
        bindStressMesh(rightPlate);
        modelRoot.add(rightPlate);

        const forkUpper = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 1.15), supportMat);
        const forkLower = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.28, 1.15), supportMat);
        forkLower.position.set(-1.1, isDouble ? -0.1 : 0.1, 0);
        makeInspectable(
          forkLower,
          {
            id: 'clevis_fork',
            fa: isDouble ? 'چنگک دوشاخه بالایی و پایینی' : 'صفحه پایینی مفصل',
            en: isDouble ? 'Upper & Lower Clevis Forks' : 'Lower Lap Plate',
            faDesc: isDouble
              ? 'در برش مضاعف نیروی P بین دو صفحه بالایی و پایینی تقسیم می‌شود (τ = P/2A).'
              : 'در برش ساده تمام نیروی P از یک صفحه مشترک عبور می‌کند (τ = P/A).',
            enDesc: isDouble
              ? 'Double shear splits load P equally across top and bottom prongs (τ = P/2A).'
              : 'Single shear transfers entire load P across one shear plane (τ = P/A).',
          },
          inspectables
        );
        modelRoot.add(forkLower);
        if (isDouble) {
          forkUpper.position.set(-1.1, 0.7, 0);
          modelRoot.add(forkUpper);
        }

        // Pin or 4-Bolt Pattern
        const pins: THREE.Mesh[] = [];
        const boltOffsets = isBolted
          ? [
              [-0.28, 0.28],
              [-0.28, -0.28],
              [0.28, 0.28],
              [0.28, -0.28],
            ]
          : [[0, 0]];
        const pinR = isBolted ? 0.11 : 0.23;
        const pinH = isDouble ? 1.32 : 0.92;

        boltOffsets.forEach(([px, pz], idx) => {
          const pin = new THREE.Mesh(new THREE.CylinderGeometry(pinR, pinR, pinH, 20), accentBrassMat);
          pin.position.set(px, 0.3, pz);
          pin.castShadow = true;
          if (idx === 0) {
            makeInspectable(
              pin,
              {
                id: 'shear_pin',
                fa: isBolted ? 'پیچ‌های برشی اتصال' : 'پین استوانه‌ای برشی',
                en: isBolted ? 'Shear Bolt Pattern' : 'Cylindrical Shear Pin',
                faDesc: isDouble
                  ? 'دارای دو سطح مقطع برشی فعال؛ هر مقطع P/2 را تحمل می‌کند.'
                  : 'تنها یک سطح مقطع برشی فعال تحت کل نیروی P.',
                enDesc: isDouble
                  ? 'Two active shear planes; each cross-section carries P/2.'
                  : 'Single active shear cross-section carrying full load P.',
              },
              inspectables
            );
          }
          modelRoot.add(pin);
          pins.push(pin);
        });

        // Glowing shear plane rings
        const ringGeo = new THREE.RingGeometry(0.12, 0.34, 24);
        ringGeo.rotateX(Math.PI / 2);
        const shearRing1 = new THREE.Mesh(ringGeo, shearGlowMat);
        shearRing1.position.set(0, isDouble ? 0.5 : 0.29, 0);
        modelRoot.add(shearRing1);

        let shearRing2: THREE.Mesh | null = null;
        if (isDouble) {
          shearRing2 = new THREE.Mesh(ringGeo, shearGlowMat);
          shearRing2.position.set(0, 0.1, 0);
          modelRoot.add(shearRing2);
        }

        const pullArr = createForceArrow(arrowMat, 0.85);
        pullArr.rotation.z = -Math.PI / 2;
        pullArr.position.set(2.55, isDouble ? 0.3 : 0.48, 0);
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 55;
            const slide = Math.min(0.24, (P / 120) * 0.18) * wave;
            const rx = 1.1 + slide + ex * 0.45;
            rightPlate.position.set(rx, isDouble ? 0.3 : 0.48 + ex * 0.28, 0);
            forkLower.position.y = (isDouble ? -0.1 : 0.1) - ex * 0.28;
            if (isDouble) forkUpper.position.y = 0.7 + ex * 0.36;

            pins.forEach((pn) => {
              pn.position.y = 0.3 + ex * 1.15;
              pn.rotation.z = -slide * 0.35;
            });

            shearRing1.position.y = (isDouble ? 0.5 : 0.29) + ex * 0.18;
            if (shearRing2) shearRing2.position.y = 0.1 - ex * 0.15;
            pullArr.position.set(rx + 1.45, rightPlate.position.y, 0);

            if (showStress) {
              const col = rightPlateGeo.attributes.color as THREE.BufferAttribute;
              const pos = rightPlateGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = rightOrig[i * 3];
                const bearPeak = ox < -0.6 ? 0.95 : 0.45;
                stressColorInto(bearPeak * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 3. PUNCHING SHEAR DIE & SLUG
      // =====================================================================
      if (targetMode === 'punch_shear') {
        const dieGeo = createHollowTubeGeometry(1.75, 0.65, 0.95, 32, 2);
        dieGeo.rotateZ(Math.PI / 2);
        const dieMesh = new THREE.Mesh(dieGeo, supportMat);
        dieMesh.position.y = GROUND_Y + 0.48;
        dieMesh.castShadow = true;
        dieMesh.receiveShadow = true;
        makeInspectable(
          dieMesh,
          {
            id: 'punch_die',
            fa: 'قالب ماتریس زیرین',
            en: 'Circular Lower Die Block',
            faDesc: 'تکیه‌گاه پیرامونی ورق که اجازه می‌دهد قرص بریده شده به داخل حفره سقوط کند.',
            enDesc: 'Supports the outer plate annulus while allowing the sheared slug to drop.',
          },
          inspectables
        );
        modelRoot.add(dieMesh);

        const sheetGeo = new THREE.CylinderGeometry(1.68, 1.68, 0.24, 36, 4);
        const sheetOrig = prepStressGeometry(sheetGeo);
        const sheetMesh = new THREE.Mesh(sheetGeo, stressMat);
        sheetMesh.position.y = GROUND_Y + 1.08;
        sheetMesh.castShadow = true;
        makeInspectable(
          sheetMesh,
          {
            id: 'punch_plate',
            fa: 'ورق تحت پانچ',
            en: 'Target Sheet Plate',
            faDesc: 'تنش برشی روی سطح استوانه‌ای پیرامون سنبه متمرکز می‌شود: A_s = π d t.',
            enDesc: 'Shear stress concentrates along cylindrical perimeter wall A_s = π d t.',
          },
          inspectables
        );
        bindStressMesh(sheetMesh);
        modelRoot.add(sheetMesh);

        const punchMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.45, 28), accentBrassMat);
        punchMesh.position.y = 0.72;
        punchMesh.castShadow = true;
        makeInspectable(
          punchMesh,
          {
            id: 'punch_ram',
            fa: 'سنبه استوانه‌ای پانچ',
            en: 'Hardened Cylindrical Punch',
            faDesc: 'نیروی فشاری P را به دایره برش ورق اعمال می‌کند.',
            enDesc: 'Drives downward force P into the circular shear perimeter.',
          },
          inspectables
        );
        modelRoot.add(punchMesh);

        const slugMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.25, 28), copperMat);
        slugMesh.position.y = GROUND_Y + 1.07;
        modelRoot.add(slugMesh);

        const shearCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.61, 0.61, 0.27, 28, 1, true),
          shearGlowMat
        );
        shearCollar.position.y = GROUND_Y + 1.08;
        modelRoot.add(shearCollar);

        const pArrow = createForceArrow(arrowMat, 0.85);
        pArrow.position.set(0, 1.5, 0);
        modelRoot.add(pArrow);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 65;
            const stroke = Math.min(0.45, (P / 120) * 0.38) * wave;
            punchMesh.position.y = 0.72 - stroke + ex * 0.75;
            pArrow.position.y = punchMesh.position.y + 0.78;
            slugMesh.position.y = GROUND_Y + 1.06 - stroke * 1.15 - ex * 0.55;
            shearCollar.position.y = GROUND_Y + 1.08 - stroke * 0.4;

            if (showStress) {
              const col = sheetGeo.attributes.color as THREE.BufferAttribute;
              const pos = sheetGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = sheetOrig[i * 3];
                const oz = sheetOrig[i * 3 + 2];
                const r = Math.hypot(ox, oz);
                const nearEdge = Math.exp(-Math.pow((r - 0.58) / 0.35, 2));
                stressColorInto(nearEdge * (0.35 + 0.65 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 4. SHEAR KEY & GEAR HUB
      // =====================================================================
      if (targetMode === 'shear_key') {
        const pedL = createGroundedPedestal(-2.0, 0, 0.15, 0.55, 1.1, supportMat);
        const pedR = createGroundedPedestal(2.0, 0, 0.15, 0.55, 1.1, supportMat);
        modelRoot.add(pedL, pedR);

        const shaftGeo = new THREE.CylinderGeometry(0.42, 0.42, 4.6, 26, 20);
        shaftGeo.rotateZ(Math.PI / 2);
        const shaftOrig = prepStressGeometry(shaftGeo);
        const shaft = new THREE.Mesh(shaftGeo, stressMat);
        shaft.position.y = 0.35;
        shaft.castShadow = true;
        bindStressMesh(shaft);
        modelRoot.add(shaft);

        const keyMesh = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.2, 0.22), accentBrassMat);
        keyMesh.position.set(0, 0.78, 0);
        keyMesh.castShadow = true;
        makeInspectable(
          keyMesh,
          {
            id: 'brass_key',
            fa: 'خار برشی مستطیلی (Key)',
            en: 'Rectangular Brass Shear Key',
            faDesc: 'گشتاور T را با برش افقی در میانه خار (A = b·L_key) به چرخ‌دنده منتقل می‌کند.',
            enDesc: 'Transmits shaft torque T via horizontal mid-plane shear area b·L.',
          },
          inspectables
        );
        modelRoot.add(keyMesh);

        const gearGeo = createSpurGearGeometry(1.22, 16, 0.85, 0.44);
        gearGeo.rotateY(Math.PI / 2);
        const gearMesh = new THREE.Mesh(gearGeo, supportMat);
        gearMesh.position.set(0, 0.35, 0);
        gearMesh.castShadow = true;
        makeInspectable(
          gearMesh,
          {
            id: 'keyed_gear',
            fa: 'توپی چرخ‌دنده شیاردار',
            en: 'Slotted Spur Gear Hub',
            faDesc: 'با اسلایدر «انفجار» چرخ‌دنده کنار رفته و خار برشی دیده می‌شود.',
            enDesc: 'Use Explode slider to slide gear axially and inspect seated keyway.',
          },
          inspectables
        );
        modelRoot.add(gearMesh);

        const shearZone = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.26), shearGlowMat);
        shearZone.rotation.x = Math.PI / 2;
        shearZone.position.set(0, 0.78, 0);
        modelRoot.add(shearZone);

        const tTorus = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.055, 10, 32, Math.PI * 1.25), arrowMat);
        tTorus.rotation.y = Math.PI / 2;
        tTorus.position.set(0, 0.35, 0);
        modelRoot.add(tTorus);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const rot = 0.25 * wave;
            gearMesh.position.x = ex * 1.35;
            gearMesh.rotation.x = rot;
            tTorus.position.x = gearMesh.position.x;
            tTorus.rotation.x = rot;
            keyMesh.rotation.x = rot * 0.6;
            if (showStress) {
              const col = shaftGeo.attributes.color as THREE.BufferAttribute;
              const pos = shaftGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = shaftOrig[i * 3];
                const oy = shaftOrig[i * 3 + 1];
                const peak = Math.abs(ox) < 0.7 && oy > 0.2 ? 0.95 : 0.35;
                stressColorInto(peak * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 5. INCLINED OBLIQUE PLANE CUT (θ slider updates real cut face!)
      // =====================================================================
      if (targetMode === 'inclined_cut') {
        const wall = createWallColumn(-2.65, 1.35, 1.6, supportMat, accentBrassMat);
        modelRoot.add(wall);

        const leftGeo = new THREE.BoxGeometry(2.3, 0.86, 0.86, 14, 6, 4);
        leftGeo.translate(-1.15, 0, 0);
        const leftOrig = prepStressGeometry(leftGeo);
        const leftMesh = new THREE.Mesh(leftGeo, stressMat);
        leftMesh.position.set(-0.05, 0.3, 0);
        leftMesh.castShadow = true;
        bindStressMesh(leftMesh);
        modelRoot.add(leftMesh);

        const rightGeo = new THREE.BoxGeometry(2.3, 0.86, 0.86, 14, 6, 4);
        rightGeo.translate(1.15, 0, 0);
        const rightOrig = prepStressGeometry(rightGeo);
        const rightMesh = new THREE.Mesh(rightGeo, stressMat);
        rightMesh.position.set(0.05, 0.3, 0);
        rightMesh.castShadow = true;
        makeInspectable(
          rightMesh,
          {
            id: 'oblique_wedge',
            fa: 'نیمه برش‌خورده مایل با زاویه θ',
            en: 'Oblique Section Wedge (Angle θ)',
            faDesc: 'سطح مقطع مایل A_θ = A₀/cosθ بوده و تنش عمودی و برشی توامان ایجاد می‌کند.',
            enDesc: 'Oblique face A_θ = A₀/cosθ develops simultaneous σ_θ and τ_θ.',
          },
          inspectables
        );
        bindStressMesh(rightMesh);
        modelRoot.add(rightMesh);

        const cutPlaneMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.05), shearGlowMat);
        cutPlaneMesh.rotation.y = Math.PI / 2;
        cutPlaneMesh.position.set(0, 0.3, 0);
        modelRoot.add(cutPlaneMesh);

        const normalArrow = createForceArrow(arrowMat, 0.65);
        const shearArrow = createForceArrow(copperMat, 0.55);
        modelRoot.add(normalArrow, shearArrow);

        const pullArr = createForceArrow(arrowMat, 0.8);
        pullArr.rotation.z = -Math.PI / 2;
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const thetaDeg = Math.max(-62, Math.min(62, p.theta ?? 30));
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const tanT = Math.tan(thetaRad);
            const gap = 0.08 + 0.14 * wave + ex * 0.72;

            // Morph left & right halves cleanly along oblique cut at x=0
            const updateHalf = (geo: THREE.BufferGeometry, orig: Float32Array, isRight: boolean) => {
              const pos = geo.attributes.position as THREE.BufferAttribute;
              const col = geo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = orig[i * 3];
                const oy = orig[i * 3 + 1];
                const oz = orig[i * 3 + 2];
                // Weight skew = 1 right at x=0, 0 at far clamped/free end
                const w = Math.max(0, 1 - Math.abs(ox) / 2.3);
                const skewX = -oy * tanT * w;
                pos.setXYZ(i, ox + skewX, oy, oz);
                if (showStress) {
                  const sVal = (isRight && w > 0.75 ? 0.9 : 0.45) * (0.4 + 0.6 * wave);
                  stressColorInto(sVal, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              geo.computeVertexNormals();
            };

            updateHalf(leftGeo, leftOrig, false);
            updateHalf(rightGeo, rightOrig, true);

            rightMesh.position.set(gap, 0.3 - ex * 0.15 * Math.sin(thetaRad), 0);
            cutPlaneMesh.position.set(gap * 0.5, 0.3, 0);
            cutPlaneMesh.rotation.set(0, Math.PI / 2, -thetaRad);
            cutPlaneMesh.scale.set(1, 1 / Math.max(0.35, Math.cos(thetaRad)), 1);

            normalArrow.position.set(gap * 0.5 + 0.15, 0.3, 0);
            normalArrow.rotation.z = -Math.PI / 2 + thetaRad;
            shearArrow.position.set(gap * 0.5, 0.3, 0.55);
            shearArrow.rotation.z = thetaRad;
            pullArr.position.set(2.5 + gap, 0.3, 0);
          },
        };
      }

      // =====================================================================
      // 6. TRUSS, ROTATING MECHANISM, BEAM+STRUT, & DUAL EXTENSOMETER BARS
      // =====================================================================
      if (targetMode === 'truss') {
        // --- 6A. ROTATING CRANK ARM + HINGED SPRING TIE MECHANISM ---
        if (variant === 'rotating_mechanism') {
          const baseBlock = createGroundedPedestal(-1.9, 0, -0.78, 0.85, 1.1, supportMat);
          const wallAnchor = createWallColumn(-2.15, 1.55, 1.15, supportMat, accentBrassMat);
          modelRoot.add(baseBlock, wallAnchor);

          const pivotO = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.65, 20), accentBrassMat);
          pivotO.rotation.x = Math.PI / 2;
          pivotO.position.set(-1.9, -0.58, 0);
          modelRoot.add(pivotO);

          // Rotating Rigid Crank Arm pivoted at O
          const armPivot = new THREE.Group();
          armPivot.position.set(-1.9, -0.58, 0);
          const crankArm = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.32, 0.36), neutralSteelMat);
          crankArm.position.set(1.92, 0, 0);
          crankArm.castShadow = true;
          makeInspectable(
            crankArm,
            {
              id: 'rot_crank',
              fa: 'بازوی صلب چرخان حول مفصل O',
              en: 'Rigid Pivoting Crank Arm (Hinge O)',
              faDesc: 'دوران جزئی Δθ باعث کشش و کرنش در میله مهار فنری مایل می‌شود.',
              enDesc: 'Small angular swing Δθ stretches the angled elastic tie-rod.',
            },
            inspectables
          );
          armPivot.add(crankArm);
          modelRoot.add(armPivot);

          // Elastic Tie Rod + Coiled Brass Extensometer Rings connecting upper wall (-1.9, 1.35) to tip
          const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1, 16), copperMat.clone());
          makeInspectable(
            tieRod,
            {
              id: 'spring_tie',
              fa: 'میله الاستیک مهار (کرنش ε = ΔL/L)',
              en: 'Elastic Spring Tie-Rod',
              faDesc: 'طول نهایی از قانون کسینوس‌ها و کرنش محوری از ΔL/L₀ به دست می‌آید.',
              enDesc: 'Final length via law of cosines yields engineering strain ε = ΔL/L₀.',
            },
            inspectables
          );
          modelRoot.add(tieRod);

          const arcRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.035, 8, 24, Math.PI * 0.35), arrowMat);
          arcRing.position.set(-1.9, -0.58, 0.25);
          arcRing.rotation.z = -0.25;
          modelRoot.add(arcRing);

          const loadArr = createForceArrow(arrowMat, 0.8);
          modelRoot.add(loadArr);

          const aWall = new THREE.Vector3(-1.9, 1.35, 0);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p }) => {
              const P = p.P || p.delta || 55;
              const swing = Math.min(0.28, (P / 120) * 0.22) * wave;
              armPivot.rotation.z = -swing;

              _vB.set(-1.9 + 3.45 * Math.cos(swing), -0.58 - 3.45 * Math.sin(swing), 0);
              alignRodBetween(tieRod, aWall, _vB);
              loadArr.position.set(_vB.x + 0.3, _vB.y + 0.22, 0);
              arcRing.scale.setScalar(1 + swing * 0.8);
            },
          };
        }

        // --- 6B. HORIZONTAL PINNED BEAM + INCLINED TUBULAR COMPRESSION STRUT ---
        if (variant === 'beam_strut_fs') {
          const wall = createWallColumn(-2.45, 1.45, 1.25, supportMat, accentBrassMat);
          modelRoot.add(wall);

          const beamGeo = createExtrudedProfileBeam('w_flange', 4.6, 36);
          const beamOrig = prepStressGeometry(beamGeo);
          const hBeam = new THREE.Mesh(beamGeo, stressMat);
          hBeam.position.set(-0.02, 0.85, 0);
          hBeam.castShadow = true;
          makeInspectable(
            hBeam,
            {
              id: 'strut_beam',
              fa: 'تیر افقی مفصلی تحت بار متمرکز',
              en: 'Pinned Horizontal Steel Beam',
              faDesc: 'از چپ به ستون مفصل شده و در میانه دهانه توسط دستک مایل تکیه می‌گیرد.',
              enDesc: 'Pinned at wall left and propped mid-span by an inclined compression strut.',
            },
            inspectables
          );
          bindStressMesh(hBeam);
          modelRoot.add(hBeam);

          const strutMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.55, roughness: 0.3 });
          const strutRod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 18), strutMat);
          strutRod.castShadow = true;
          makeInspectable(
            strutRod,
            {
              id: 'diag_strut',
              fa: 'دستک فشاری مایل (کنترل ضریب اطمینان FS)',
              en: 'Inclined Compression Strut (Factor of Safety)',
              faDesc: 'نیروی محوری فشاری بالا را برای طراحی سطح مقطع و کمانش بر اساس FS انتقال می‌دهد.',
              enDesc: 'Resists heavy compressive thrust; sized against yield & buckling with FS.',
            },
            inspectables
          );
          modelRoot.add(strutRod);

          const midPin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.72, 18), accentBrassMat);
          midPin.rotation.x = Math.PI / 2;
          modelRoot.add(midPin);

          const loadArr = createForceArrow(arrowMat, 0.85);
          modelRoot.add(loadArr);

          const botWallAnchor = new THREE.Vector3(-2.3, -0.75, 0);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || 55;
              const tipDip = Math.min(0.32, (P / 120) * 0.25) * wave;
              const strutY = 0.85 - tipDip * 0.32;

              const pos = beamGeo.attributes.position as THREE.BufferAttribute;
              const col = beamGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = beamOrig[i * 3];
                const oy = beamOrig[i * 3 + 1];
                const u = (ox + 2.3) / 4.6;
                const dy = u < 0.62 ? -tipDip * 0.32 * (u / 0.62) : -tipDip * (0.32 + 0.68 * Math.pow((u - 0.62) / 0.38, 1.5));
                pos.setXYZ(i, ox, oy + dy, beamOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto((u > 0.5 ? -oy / 0.35 : 0.35) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              beamGeo.computeVertexNormals();

              _vA.set(0.55, strutY - 0.12, 0);
              alignRodBetween(strutRod, botWallAnchor, _vA);
              midPin.position.set(0.55, strutY, 0);
              loadArr.position.set(2.1, 1.15 - tipDip, 0);
            },
          };
        }

        // --- 6C. TWIN PARALLEL VERTICAL TENSION BARS + TILTING LOADING YOKE ---
        if (variant === 'strain_bars') {
          const legL = createGroundedPedestal(-2.15, 0, 1.65, 0.35, 0.9, supportMat);
          const legR = createGroundedPedestal(2.15, 0, 1.65, 0.35, 0.9, supportMat);
          const topCross = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.28, 0.9), supportMat);
          topCross.position.set(0, 1.68, 0);
          modelRoot.add(legL, legR, topCross);

          const rodGeoL = new THREE.CylinderGeometry(0.14, 0.14, 1, 18);
          const rodGeoR = new THREE.CylinderGeometry(0.085, 0.085, 1, 18);
          const barL = new THREE.Mesh(rodGeoL, neutralSteelMat.clone());
          barL.castShadow = true;
          makeInspectable(
            barL,
            {
              id: 'left_steel_rod',
              fa: 'میله ضخیم‌تر چپ (فولاد، ΔL₁ کوچکتر)',
              en: 'Stiffer Left Steel Bar (Smaller ΔL₁)',
              faDesc: 'تغییر طول کمتر در سمت چپ باعث شیب گرفتن تیر افقی زیرین می‌شود.',
              enDesc: 'Smaller axial elongation ΔL₁ causes differential tilt of the lower yoke.',
            },
            inspectables
          );

          const barR = new THREE.Mesh(rodGeoR, accentBrassMat.clone());
          barR.castShadow = true;
          makeInspectable(
            barR,
            {
              id: 'right_brass_rod',
              fa: 'میله ظریف‌تر راست (آلومینیوم/برنج، ΔL₂ بزرگتر)',
              en: 'More Compliant Right Bar (Larger ΔL₂)',
              faDesc: 'اختلاف ΔL₂ − ΔL₁ زاویه شیب θ یوغ بارگذاری را تعیین می‌کند.',
              enDesc: 'Excess stretch ΔL₂ − ΔL₁ sets the lower yoke rotation angle θ.',
            },
            inspectables
          );

          const yokeMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.24, 0.5), supportMat);
          yokeMesh.castShadow = true;
          const loadArr = createForceArrow(arrowMat, 0.8);
          modelRoot.add(barL, barR, yokeMesh, loadArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p }) => {
              const P = p.P || 55;
              const dL1 = Math.min(0.24, (P / 120) * 0.16) * wave;
              const dL2 = Math.min(0.55, (P / 120) * 0.44) * wave;
              const y1 = -0.25 - dL1;
              const y2 = -0.25 - dL2;

              _vA.set(-1.05, 1.54, 0);
              _vB.set(-1.05, y1, 0);
              alignRodBetween(barL, _vA, _vB);

              _vA.set(1.05, 1.54, 0);
              _vB.set(1.05, y2, 0);
              alignRodBetween(barR, _vA, _vB);

              const midY = (y1 + y2) * 0.5 - 0.1;
              const tilt = Math.atan2(y2 - y1, 2.1);
              yokeMesh.position.set(0, midY, 0);
              yokeMesh.rotation.z = tilt;
              loadArr.position.set(0, midY - 0.95, 0);
            },
          };
        }

        // --- 6D. PIN-JOINTED WALL TRUSSES (2-Bar, 3-Bar, Strain Truss) ---
        const isThree = variant === 'three_bar_truss';
        const isStrainTruss = variant === 'strain_truss';
        const mast = createWallColumn(-2.35, 1.55, 1.15, supportMat, accentBrassMat);
        modelRoot.add(mast);

        const cylUnitGeo = new THREE.CylinderGeometry(0.11, 0.11, 1, 16);
        const makeRod = (colorHex: number, meta: PartMeta) => {
          const mat = new THREE.MeshStandardMaterial({
            color: colorHex,
            metalness: 0.5,
            roughness: 0.35,
          });
          const m = new THREE.Mesh(cylUnitGeo, mat);
          m.castShadow = true;
          makeInspectable(m, meta, inspectables);
          modelRoot.add(m);
          return m;
        };

        const topBar = makeRod(0xef4444, {
          id: 'truss_tension',
          fa: 'عضو کششی بالایی (Tension)',
          en: 'Upper Tension Tie Member',
          faDesc: 'تحت کشش طول آن ΔL = FL/EA افزایش می‌یابد.',
          enDesc: 'Elongates by ΔL = FL/EA under axial tension.',
        });
        const botStrut = makeRod(0x2563eb, {
          id: 'truss_comp',
          fa: 'دستک فشاری مایل (Compression)',
          en: 'Inclined Compression Strut',
          faDesc: 'بار را به دیوار منتقل کرده و دچار کوتاه‌شدگی محوری می‌شود.',
          enDesc: 'Carries axial compression to lower pin and shortens slightly.',
        });
        const midRod = isThree
          ? makeRod(0x0d9488, {
              id: 'truss_mid',
              fa: 'میله سوم میانی خرپا',
              en: 'Central Redundant Truss Bar',
              faDesc: 'خرپای سه‌میله‌ای نامعین استاتیکی با سازگاری تغییرشکل گره.',
              enDesc: '3rd bar creating statically indeterminate joint compatibility.',
            })
          : null;

        const strainMarker = isStrainTruss
          ? new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 10, 22), arrowMat)
          : null;
        if (strainMarker) modelRoot.add(strainMarker);

        const jointPin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.65, 20), accentBrassMat);
        jointPin.rotation.x = Math.PI / 2;
        modelRoot.add(jointPin);

        const loadArr = createForceArrow(arrowMat, 0.85);
        modelRoot.add(loadArr);

        const aTop = new THREE.Vector3(-2.15, 1.25, 0);
        const aBot = new THREE.Vector3(-2.15, -0.55, 0);
        const aMid = new THREE.Vector3(-2.15, 0.35, 0);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showWire }) => {
            syncStressMats(true, showWire);
            const P = p.P || 50;
            const dY = -Math.min(0.45, (P / 100) * 0.34) * wave;
            const dX = Math.min(0.18, (P / 120) * 0.14) * wave;
            _vA.set(2.05 + dX, 0.35 + dY, 0);

            alignRodBetween(topBar, aTop, _vA);
            alignRodBetween(botStrut, aBot, _vA);
            if (midRod) alignRodBetween(midRod, aMid, _vA);
            if (strainMarker) {
              strainMarker.position.lerpVectors(aTop, _vA, 0.55);
              strainMarker.rotation.y = Math.PI / 2;
            }

            jointPin.position.copy(_vA);
            loadArr.position.set(_vA.x, _vA.y - 1.15, 0);
          },
        };
      }

      // =====================================================================
      // 7. RIGID LEVER BAR + ELASTIC HANGING RODS / BELLCRANK
      // =====================================================================
      if (targetMode === 'lever_rods') {
        const isOpposing = variant === 'rigid_bar_opposing';
        const isBell = variant === 'right_angle_bar';

        // Portal Gantry Frame
        const legL = createGroundedPedestal(-2.35, 0, 1.65, 0.34, 0.9, supportMat);
        const legR = createGroundedPedestal(2.35, 0, 1.65, 0.34, 0.9, supportMat);
        const topBeam = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.28, 0.9), supportMat);
        topBeam.position.set(0, 1.68, 0);
        modelRoot.add(legL, legR, topBeam);

        const leverPivot = new THREE.Group();
        leverPivot.position.set(-2.1, 0.05, 0);
        const barMesh = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.28, 0.45), supportMat);
        barMesh.position.set(2.25, 0, 0);
        barMesh.castShadow = true;
        makeInspectable(
          barMesh,
          {
            id: 'rigid_lever',
            fa: isBell ? 'بازوی زانویی صلب (L-Shape)' : 'تیر صلب افقی (Rigid Bar)',
            en: isBell ? 'Rigid Right-Angle Bellcrank' : 'Rigid Pivoting Lever Bar',
            faDesc: 'تیر تغییر شکل نمی‌دهد و جابجایی میله‌ها به نسبت خطی فاصله از مفصل است.',
            enDesc: 'Remains straight; rod elongations scale linearly with distance from hinge.',
          },
          inspectables
        );
        leverPivot.add(barMesh);
        if (isBell) {
          const vertArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.25, 0.45), supportMat);
          vertArm.position.set(0, 0.62, 0);
          leverPivot.add(vertArm);
        }
        modelRoot.add(leverPivot);

        const rodGeo = new THREE.CylinderGeometry(0.085, 0.085, 1, 14);
        const rod1 = new THREE.Mesh(rodGeo, accentBrassMat.clone());
        const rod2 = new THREE.Mesh(rodGeo, copperMat.clone());
        makeInspectable(
          rod1,
          {
            id: 'elastic_rod1',
            fa: 'میله الاستیک ۱',
            en: 'Elastic Rod #1',
            faDesc: 'طول‌شدگی δ₁ متناسب با زاویه دوران θ تیر صلب.',
            enDesc: 'Axial elongation δ₁ compatible with rigid lever angle θ.',
          },
          inspectables
        );
        makeInspectable(
          rod2,
          {
            id: 'elastic_rod2',
            fa: 'میله الاستیک ۲',
            en: 'Elastic Rod #2',
            faDesc: 'در تعادل استاتیکی ΣM_A = 0 با میله اول مشارکت دارد.',
            enDesc: 'Shares static moment equilibrium ΣM_A = 0 with Rod #1.',
          },
          inspectables
        );
        modelRoot.add(rod1, rod2);

        const pArr = createForceArrow(arrowMat, 0.78);
        modelRoot.add(pArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p }) => {
            const P = p.P || 55;
            const tilt = Math.min(0.18, (P / 120) * 0.14) * wave;
            leverPivot.rotation.z = -tilt;

            _vA.set(-0.5, 1.54, 0);
            _vB.set(-2.1 + 1.6 * Math.cos(tilt), 0.05 - 1.6 * Math.sin(tilt), 0);
            alignRodBetween(rod1, _vA, _vB);

            if (isOpposing) {
              _vA.set(1.2, GROUND_Y + 0.05, 0);
            } else {
              _vA.set(1.2, 1.54, 0);
            }
            _vB.set(-2.1 + 3.3 * Math.cos(tilt), 0.05 - 3.3 * Math.sin(tilt), 0);
            alignRodBetween(rod2, _vA, _vB);

            pArr.position.set(2.15, 0.05 - 4.25 * Math.sin(tilt) + 0.25, 0);
          },
        };
      }

      // =====================================================================
      // 8. AXIAL, TENSILE UTM, POISSON CALIPER, MISFIT TURNBUCKLE, VERTICAL POST, COAXIAL & THERMAL
      // =====================================================================
      if (targetMode === 'axial') {
        // --- 8A. VERTICAL ASTM UNIVERSAL TENSILE TESTING MACHINE WITH DUCTILE NECKING ---
        if (variant === 'tension_test') {
          const baseBed = createGroundedPedestal(0, 0, -0.95, 3.2, 1.5, supportMat);
          const colL = createGroundedPedestal(-1.35, 0, 1.75, 0.26, 0.34, supportMat);
          const colR = createGroundedPedestal(1.35, 0, 1.75, 0.26, 0.34, supportMat);
          const topHeader = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 0.72), supportMat);
          topHeader.position.set(0, 1.82, 0);
          const lowerChuck = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.38, 20), accentBrassMat);
          lowerChuck.position.set(0, -0.78, 0);
          const upperChuck = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.44, 0.38, 20), accentBrassMat);
          upperChuck.position.set(0, 1.15, 0);
          modelRoot.add(baseBed, colL, colR, topHeader, lowerChuck, upperChuck);

          // LatheGeometry dogbone tensile specimen
          const pts: THREE.Vector2[] = [];
          for (let k = 0; k <= 36; k++) {
            const y = -0.95 + (k / 36) * 1.9;
            const ay = Math.abs(y);
            const r = ay > 0.68 ? 0.33 : ay > 0.45 ? 0.2 + 0.13 * Math.sin(((ay - 0.45) / 0.23) * (Math.PI / 2)) : 0.2;
            pts.push(new THREE.Vector2(r, y));
          }
          const dogGeo = new THREE.LatheGeometry(pts, 28);
          const dogOrig = prepStressGeometry(dogGeo);
          const dogMesh = new THREE.Mesh(dogGeo, stressMat);
          dogMesh.position.set(0, 0.18, 0);
          dogMesh.castShadow = true;
          makeInspectable(
            dogMesh,
            {
              id: 'dogbone_spec',
              fa: 'نمونه دمبلی کشش ASTM (گلویی‌شدن)',
              en: 'ASTM Dogbone Specimen (Ductile Necking)',
              faDesc: 'پس از رسیدن به تنش تسلیم و نهایی (σ_u)، ناحیه میانی دچار باریک‌شدگی شدید موضعی می‌شود.',
              enDesc: 'Elongates across gauge length and forms localized ductile necking above yield.',
            },
            inspectables
          );
          bindStressMesh(dogMesh);

          // Clip-on Extensometer Yoke Arms
          const extTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.18), copperMat);
          const extBot = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.18), copperMat);
          extTop.position.set(0.32, 0.52, 0);
          extBot.position.set(0.32, -0.16, 0);
          const pullArr = createForceArrow(arrowMat, 0.72);
          pullArr.rotation.z = Math.PI;
          pullArr.position.set(0, 1.65, 0);
          modelRoot.add(dogMesh, extTop, extBot, pullArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || p.sigma || 60;
              const stretch = Math.min(0.28, (P / 140) * 0.22) * wave;
              const neckAmp = Math.min(0.45, Math.max(0, (P / 110 - 0.35) * 0.55)) * wave;

              const pos = dogGeo.attributes.position as THREE.BufferAttribute;
              const col = dogGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = dogOrig[i * 3];
                const oy = dogOrig[i * 3 + 1];
                const oz = dogOrig[i * 3 + 2];
                const ny = -0.95 + ((oy + 0.95) * (1 + stretch));
                const neckProfile = Math.exp(-(oy * oy) / 0.12);
                const rScale = 1 - neckAmp * neckProfile - stretch * 0.15;
                pos.setXYZ(i, ox * rScale, ny, oz * rScale);
                if (showStress) {
                  const stressPeak = (Math.abs(oy) < 0.5 ? 0.55 + 0.45 * neckProfile : 0.25) * (0.4 + 0.6 * wave);
                  stressColorInto(stressPeak, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              dogGeo.computeVertexNormals();

              upperChuck.position.y = 1.15 + stretch * 1.9 + ex * 0.45;
              extTop.position.set(0.32 + ex * 0.65, 0.52 + stretch * 1.15, 0);
              extBot.position.set(0.32 + ex * 0.65, -0.16 + stretch * 0.35, 0);
              pullArr.position.y = upperChuck.position.y + 0.45;
            },
          };
        }

        // --- 8B. TRI-AXIAL HOOKE'S LAW & POISSON MICROMETER CALIPER RIG ---
        if (variant === 'hooke_poisson') {
          const ped = createGroundedPedestal(0, 0, -0.65, 2.2, 1.3, supportMat);
          const wallL = createWallColumn(-2.65, 1.25, 1.5, supportMat, accentBrassMat);
          modelRoot.add(ped, wallL);

          const blockGeo = new THREE.BoxGeometry(3.8, 1.12, 1.12, 24, 6, 6);
          const blockOrig = prepStressGeometry(blockGeo);
          const block = new THREE.Mesh(blockGeo, stressMat);
          block.position.set(-0.45, 0.35, 0);
          block.castShadow = true;
          makeInspectable(
            block,
            {
              id: 'poisson_prism',
              fa: 'منشور الاستیک قانون هوک و پواسون (ν = -ε_lat/ε_x)',
              en: 'Hooke’s Law & Poisson Lateral Prism',
              faDesc: 'با افزایش طول محوری ΔL، ابعاد جانبی توسط فک‌های میکرومتر به اندازه −ν·ε_x منقبض می‌شوند.',
              enDesc: 'Axial stretch couples with lateral transverse contraction ε_lat = −ν·ε_x.',
            },
            inspectables
          );
          bindStressMesh(block);

          const refCage = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(3.8, 1.12, 1.12)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.48 })
          );
          refCage.position.copy(block.position);

          const jawTop = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 1.25), accentBrassMat);
          const jawBot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 1.25), accentBrassMat);
          const pullArr = createForceArrow(arrowMat, 0.85);
          pullArr.rotation.z = -Math.PI / 2;
          modelRoot.add(block, refCage, jawTop, jawBot, pullArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || p.sigma || 60;
              const nu = p.nu ?? 0.32;
              const stretch = Math.min(0.28, (P / 130) * 0.24) * wave;
              const latScale = Math.max(0.65, 1 - nu * stretch * 1.15);

              const pos = blockGeo.attributes.position as THREE.BufferAttribute;
              const col = blockGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = blockOrig[i * 3];
                const oy = blockOrig[i * 3 + 1];
                const oz = blockOrig[i * 3 + 2];
                const frac = (ox + 1.9) / 3.8;
                pos.setXYZ(i, -1.9 + frac * 3.8 * (1 + stretch), oy * latScale, oz * latScale);
                if (showStress) {
                  stressColorInto(0.35 + 0.65 * wave, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              blockGeo.computeVertexNormals();

              jawTop.position.set(-0.2, 0.35 + 0.56 * latScale + 0.07 + ex * 0.35, 0);
              jawBot.position.set(-0.2, 0.35 - 0.56 * latScale - 0.07 - ex * 0.35, 0);
              pullArr.position.set(1.65 + 3.8 * stretch, 0.35, 0);
            },
          };
        }

        // --- 8C. ASSEMBLY INTERFERENCE / GAP-CLOSING TURNBUCKLE RIG ---
        if (variant === 'misfit_bar') {
          const wallL = createWallColumn(-2.65, 1.35, 1.6, supportMat, accentBrassMat);
          const wallR = createWallColumn(2.65, 1.35, 1.6, supportMat, accentBrassMat);
          modelRoot.add(wallL, wallR);

          const rodLGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.25, 22, 10);
          rodLGeo.rotateZ(Math.PI / 2);
          prepStressGeometry(rodLGeo);
          const rodL = new THREE.Mesh(rodLGeo, stressMat);
          rodL.position.set(-1.35, 0.3, 0);
          rodL.castShadow = true;
          bindStressMesh(rodL);

          const rodRGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.25, 22, 10);
          rodRGeo.rotateZ(Math.PI / 2);
          prepStressGeometry(rodRGeo);
          const rodR = new THREE.Mesh(rodRGeo, stressMat);
          rodR.position.set(1.35, 0.3, 0);
          rodR.castShadow = true;
          makeInspectable(
            rodR,
            {
              id: 'misfit_rod',
              fa: 'میله با لقی اولیه مونتاژ δ_gap',
              en: 'Pre-Tensioned Bar with Assembly Misfit δ',
              faDesc: 'بستن لقی اولیه δ بین دو فلنج توسط پیچ‌بند، کرنش پیش‌تنیدگی دائمی ε = δ/L ایجاد می‌کند.',
              enDesc: 'Pulling initial air gap δ shut locks permanent axial tension σ = E·δ/L.',
            },
            inspectables
          );
          bindStressMesh(rodR);

          const flangeL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 22), accentBrassMat);
          flangeL.rotation.z = Math.PI / 2;
          const flangeR = flangeL.clone();

          const couplerSleeve = new THREE.Mesh(
            createHollowTubeGeometry(0.56, 0.42, 1.15, 24, 4),
            sleeveGlassMat
          );
          couplerSleeve.position.set(0, 0.3, 0);

          modelRoot.add(rodL, rodR, flangeL, flangeR, couplerSleeve);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, showStress, showWire, explode: ex, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const closeFactor = wave;
              const gapHalf = 0.24 * (1 - closeFactor * 0.92);
              rodL.position.x = -1.35 + (0.24 - gapHalf);
              rodR.position.x = 1.35 - (0.24 - gapHalf);
              flangeL.position.set(-gapHalf, 0.3, 0);
              flangeR.position.set(gapHalf, 0.3, 0);

              couplerSleeve.position.y = 0.3 + ex * 0.85;
              if (anim) couplerSleeve.rotation.x = simClock * 1.4;

              const colorize = (geo: THREE.BufferGeometry) => {
                if (!showStress) return;
                const col = geo.attributes.color as THREE.BufferAttribute;
                for (let i = 0; i < col.count; i++) {
                  stressColorInto(0.15 + 0.85 * closeFactor, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
                col.needsUpdate = true;
              };
              colorize(rodLGeo);
              colorize(rodRGeo);
            },
          };
        }

        // --- 8D. VERTICAL HOLLOW POST & CENTRAL CORE BOLT ---
        if (variant === 'rod_and_post') {
          const basePad = createGroundedPedestal(0, 0, -0.82, 2.4, 2.0, supportMat);
          modelRoot.add(basePad);

          const postGeo = createHollowTubeGeometry(0.72, 0.46, 2.25, 28, 12);
          postGeo.rotateZ(Math.PI / 2);
          const postMesh = new THREE.Mesh(postGeo, sleeveGlassMat);
          postMesh.position.set(0, 0.32, 0);
          makeInspectable(
            postMesh,
            {
              id: 'outer_post',
              fa: 'پوسته استوانه‌ای خارجی (ستون توخالی)',
              en: 'Outer Hollow Compression Post',
              faDesc: 'بار قائم P بین ستون توخالی بیرونی و بولت مرکزی بر اساس سختی EA/L تقسیم می‌شود.',
              enDesc: 'Shares axial load P with central bolt proportional to relative stiffness EA/L.',
            },
            inspectables
          );

          const boltGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.35, 22, 14);
          const boltOrig = prepStressGeometry(boltGeo);
          const boltMesh = new THREE.Mesh(boltGeo, stressMat);
          boltMesh.position.set(0, 0.36, 0);
          boltMesh.castShadow = true;
          bindStressMesh(boltMesh);

          const topPlate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 1.75), supportMat);
          topPlate.position.set(0, 1.56, 0);
          const pArr = createForceArrow(arrowMat, 0.78);
          pArr.position.set(0, 1.72, 0);
          modelRoot.add(postMesh, boltMesh, topPlate, pArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const P = p.P || 55;
              const comp = Math.min(0.18, (P / 120) * 0.14) * wave;
              const pos = boltGeo.attributes.position as THREE.BufferAttribute;
              const col = boltGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const oy = boltOrig[i * 3 + 1];
                pos.setXYZ(i, boltOrig[i * 3] * (1 + comp * 0.2), oy * (1 - comp), boltOrig[i * 3 + 2] * (1 + comp * 0.2));
                if (showStress) {
                  stressColorInto(-(0.35 + 0.65 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              boltGeo.computeVertexNormals();

              postMesh.scale.set(1, 1 - comp, 1);
              postMesh.position.y = 0.32 + ex * 0.55;
              topPlate.position.y = 1.56 - comp * 1.4 + ex * 0.95;
              pArr.position.y = topPlate.position.y + 0.18;
            },
          };
        }

        // --- 8E. COAXIAL SLEEVE+CORE, STEPPED COMPOUND, CONSTRAINED THERMAL (with coils), BASIC AXIAL ---
        const isCoaxial = variant === 'coaxial_axial';
        const isThermal = variant === 'thermal_axial';
        const isCompound = variant === 'compound_axial';

        const wallL = createWallColumn(-2.6, 1.35, 1.7, supportMat, accentBrassMat);
        modelRoot.add(wallL);

        if (isThermal) {
          const wallR = createWallColumn(2.6, 1.35, 1.7, supportMat, accentBrassMat);
          modelRoot.add(wallR);
        }

        const barGeo = isCoaxial
          ? new THREE.CylinderGeometry(0.32, 0.32, 4.5, 24, 24)
          : isCompound
          ? new THREE.CylinderGeometry(0.45, 0.45, 2.4, 24, 16)
          : new THREE.BoxGeometry(4.5, 0.82, 0.82, 26, 4, 4);
        if (isCoaxial || isCompound) barGeo.rotateZ(Math.PI / 2);

        const barOrig = prepStressGeometry(barGeo);
        const barMesh = new THREE.Mesh(barGeo, stressMat);
        barMesh.position.set(isCompound ? -1.2 : -0.15, 0.3, 0);
        barMesh.castShadow = true;
        makeInspectable(
          barMesh,
          {
            id: 'axial_core',
            fa: isThermal ? 'میله تحت تنش حرارتی محصور' : isCoaxial ? 'هسته داخلی هم‌محور' : isCompound ? 'میله مرکب پله‌دار' : 'نمونه کششی محوری',
            en: isThermal ? 'Constrained Thermal Bar' : isCoaxial ? 'Coaxial Inner Core' : isCompound ? 'Stepped Compound Bar' : 'Axial Tension Specimen',
            faDesc: isThermal
              ? 'جلوگیری از انبساط α·ΔT·L تنش فشاری σ = -EαΔT ایجاد می‌کند.'
              : 'تغییر طول ΔL = PL/EA متناسب با بار محوری، طول و سختی EA.',
            enDesc: isThermal
              ? 'Restraining α·ΔT·L expansion induces compressive stress σ = -EαΔT.'
              : 'Axial elongation ΔL = PL/EA proportional to axial load and compliance.',
          },
          inspectables
        );
        bindStressMesh(barMesh);
        modelRoot.add(barMesh);

        // Thermal Induction Heating Coils around thermal bar
        const heatCoils: THREE.Mesh[] = [];
        if (isThermal) {
          for (let c = -2; c <= 2; c++) {
            const coil = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 10, 26), copperMat);
            coil.rotation.y = Math.PI / 2;
            coil.position.set(c * 0.72, 0.3, 0);
            modelRoot.add(coil);
            heatCoils.push(coil);
          }
        }

        let outerSleeve: THREE.Mesh | null = null;
        let stepRod: THREE.Mesh | null = null;
        let endCap: THREE.Mesh | null = null;

        if (isCoaxial) {
          const slvGeo = createHollowTubeGeometry(0.68, 0.42, 4.5, 28, 12);
          outerSleeve = new THREE.Mesh(slvGeo, sleeveGlassMat);
          outerSleeve.position.set(-0.15, 0.3, 0);
          makeInspectable(
            outerSleeve,
            {
              id: 'coaxial_sleeve',
              fa: 'غلاف بیرونی هم‌محور',
              en: 'Coaxial Outer Sleeve',
              faDesc: 'مجموعه هسته و غلاف دارای تغییر طول مشترک δ هستند (اسلایدر انفجار را بکشید).',
              enDesc: 'Core & sleeve share identical displacement δ (drag Explode to separate).',
            },
            inspectables
          );
          endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.2, 24), supportMat);
          endCap.rotation.z = Math.PI / 2;
          endCap.position.set(2.2, 0.3, 0);
          modelRoot.add(outerSleeve, endCap);
        } else if (isCompound) {
          const stGeo = new THREE.CylinderGeometry(0.26, 0.26, 2.2, 22, 12);
          stGeo.rotateZ(Math.PI / 2);
          stepRod = new THREE.Mesh(stGeo, accentBrassMat);
          stepRod.position.set(1.1, 0.3, 0);
          stepRod.castShadow = true;
          modelRoot.add(stepRod);
        } else if (!isThermal) {
          const ghost = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(4.5, 0.82, 0.82)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
          );
          ghost.position.set(-0.15, 0.3, 0);
          modelRoot.add(ghost);
        }

        const pullArr = createForceArrow(arrowMat, 0.85);
        pullArr.rotation.z = isThermal ? Math.PI / 2 : -Math.PI / 2;
        pullArr.position.set(2.35, 0.3, 0);
        modelRoot.add(pullArr);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const P = p.P || 55;
            const nu = p.nu || 0.3;
            const dT = p.dT || 55;
            const stretch = isThermal
              ? 0
              : Math.min(0.28, (P / 120) * 0.24) * wave;
            const lat = isThermal
              ? 1 + Math.min(0.14, (dT / 120) * 0.1) * wave
              : 1 - nu * stretch * 0.65;

            const pos = barGeo.attributes.position as THREE.BufferAttribute;
            const col = barGeo.attributes.color as THREE.BufferAttribute;
            const barLen = isCompound ? 2.4 : 4.5;
            for (let i = 0; i < pos.count; i++) {
              const ox = barOrig[i * 3];
              const oy = barOrig[i * 3 + 1];
              const oz = barOrig[i * 3 + 2];
              const frac = (ox + barLen / 2) / barLen;
              pos.setXYZ(i, -barLen / 2 + frac * barLen * (1 + stretch), oy * lat, oz * lat);
              if (showStress) {
                const sVal = isThermal ? -(0.35 + 0.65 * Math.min(1, dT / 80) * wave) : 0.35 + 0.65 * wave;
                stressColorInto(sVal, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            barGeo.computeVertexNormals();

            heatCoils.forEach((c, idx) => {
              c.scale.setScalar(1 + 0.06 * wave + ex * 0.35);
              c.position.x = -1.44 + idx * 0.72;
            });

            if (outerSleeve && endCap) {
              outerSleeve.scale.x = 1 + stretch;
              outerSleeve.position.x = -0.15 + ex * 1.45;
              endCap.position.x = 2.2 + 4.5 * stretch * 0.55 + ex * 1.65;
            }
            if (stepRod) {
              stepRod.scale.x = 1 + stretch * 1.35;
              stepRod.position.x = 1.1 + 2.4 * stretch + ex * 0.5;
            }
            pullArr.position.x = (isThermal ? 2.0 : 2.25) + 4.5 * stretch * 0.6 + ex * 1.65;
          },
        };
      }

      // =====================================================================
      // 9. TORSION: POWER MOTOR-FLYWHEEL RIG, PIPE, COMPOUND & COAXIAL TORSION
      // =====================================================================
      if (targetMode === 'torsion') {
        // --- 9A. CONTINUOUSLY ROTATING MOTOR-TO-FLYWHEEL POWER TRANSMISSION SHAFT ---
        if (variant === 'power_shaft') {
          const bedPlate = createGroundedPedestal(0, 0, -0.78, 5.4, 2.2, supportMat);
          const brgL = createGroundedPedestal(-1.15, 0, 0.42, 0.32, 0.85, supportMat);
          const brgR = createGroundedPedestal(1.15, 0, 0.42, 0.32, 0.85, supportMat);
          modelRoot.add(bedPlate, brgL, brgR);

          // Left Drive Motor Assembly (rotating finned rotor + phase stripe)
          const motorGroup = new THREE.Group();
          motorGroup.position.set(-2.05, 0.35, 0);
          const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.95, 24), copperMat);
          motorBody.rotation.z = Math.PI / 2;
          motorBody.castShadow = true;
          makeInspectable(
            motorBody,
            {
              id: 'drive_motor',
              fa: 'موتور محرک ورودی (توان P = T·ω)',
              en: 'Input Drive Motor (Power P = T·ω)',
              faDesc: 'گشتاور انتقال‌یافته با افزایش سرعت دورانی ω کاهش می‌یابد: T = P / ω.',
              enDesc: 'Delivers torque T = P / ω at angular speed ω.',
            },
            inspectables
          );
          const motorStripe = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 1.4), accentBrassMat);
          motorGroup.add(motorBody, motorStripe);

          // Right Inertial Load Flywheel Drum + lagging phase stripe
          const flywheelGroup = new THREE.Group();
          flywheelGroup.position.set(2.05, 0.35, 0);
          const flyDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.38, 28), supportMat);
          flyDrum.rotation.z = Math.PI / 2;
          flyDrum.castShadow = true;
          makeInspectable(
            flyDrum,
            {
              id: 'driven_flywheel',
              fa: 'فلایویل بار خروجی (زاویه پس‌افتادگی پیچش Δφ)',
              en: 'Driven Load Flywheel (Dynamic Twist Lag)',
              faDesc: 'نوار برنجی فلایویل نسبت به موتور به اندازه زاویه پیچش شفت Δφ = TL/GJ عقب می‌ماند.',
              enDesc: 'Brass index stripe lags drive motor by live shaft twist angle φ = TL/GJ.',
            },
            inspectables
          );
          const flyStripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 1.98), arrowMat);
          flywheelGroup.add(flyDrum, flyStripe);

          // Flexible Center Torsion Shaft
          const pShaftGeo = new THREE.CylinderGeometry(0.28, 0.28, 3.6, 24, 28);
          pShaftGeo.rotateZ(-Math.PI / 2);
          const pOrig = prepStressGeometry(pShaftGeo);
          const pShaft = new THREE.Mesh(pShaftGeo, stressMat);
          pShaft.position.set(0, 0.35, 0);
          pShaft.castShadow = true;
          bindStressMesh(pShaft);

          modelRoot.add(motorGroup, flywheelGroup, pShaft);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, params: p, showStress, showWire, explode: ex, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const T = p.T || p.P || 750;
              const twistLag = Math.min(1.05, (T / 1100) * 0.72) * (0.45 + 0.55 * wave);
              const spinAngle = anim ? simClock * 2.2 : 0.4;

              motorGroup.rotation.x = spinAngle;
              flywheelGroup.rotation.x = spinAngle - twistLag;
              motorGroup.position.x = -2.05 - ex * 0.55;
              flywheelGroup.position.x = 2.05 + ex * 0.55;

              const pos = pShaftGeo.attributes.position as THREE.BufferAttribute;
              const col = pShaftGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = pOrig[i * 3];
                const oy = pOrig[i * 3 + 1];
                const oz = pOrig[i * 3 + 2];
                const frac = (ox + 1.8) / 3.6;
                const ang = spinAngle - frac * twistLag;
                pos.setXYZ(i, ox, oy * Math.cos(ang) - oz * Math.sin(ang), oy * Math.sin(ang) + oz * Math.cos(ang));
                if (showStress) {
                  const rNorm = Math.min(1, Math.hypot(oy, oz) / 0.29);
                  stressColorInto(rNorm * (0.45 + 0.55 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              pShaftGeo.computeVertexNormals();
            },
          };
        }

        // --- 9B. WALL-CLAMPED SOLID / PIPE / COMPOUND / COAXIAL TORSION ---
        const isPipe = variant === 'pipe_torsion';
        const isCoaxial = variant === 'coaxial_torsion';
        const isCompound = variant === 'compound_torsion';

        const wall = createWallColumn(-2.65, 1.35, 1.8, supportMat, accentBrassMat);
        modelRoot.add(wall);

        const shaftGeo = isPipe
          ? createHollowTubeGeometry(0.66, 0.38, 4.7, 30, 32)
          : new THREE.CylinderGeometry(isCoaxial ? 0.36 : 0.62, isCoaxial ? 0.36 : 0.62, 4.7, 28, 32);
        if (!isPipe) shaftGeo.rotateZ(-Math.PI / 2);

        const shaftOrig = prepStressGeometry(shaftGeo);
        const shaftMesh = new THREE.Mesh(shaftGeo, stressMat);
        shaftMesh.position.set(-0.1, 0.3, 0);
        shaftMesh.castShadow = true;
        makeInspectable(
          shaftMesh,
          {
            id: 'torsion_body',
            fa: isPipe ? 'لوله توخالی تحت پیچش' : isCoaxial ? 'شفت هسته داخلی پیچشی' : isCompound ? 'شفت مرکب چندپله پیچشی' : 'شفت استوانه‌ای تحت پیچش',
            en: isPipe ? 'Hollow Annular Torsion Pipe' : isCoaxial ? 'Inner Torsion Core' : isCompound ? 'Stepped Compound Torsion Shaft' : 'Solid Cylindrical Torsion Shaft',
            faDesc: 'تنش برشی پیچشی از محور صفر تا رویه خارجی خطی افزایش می‌یابد: τ = Tr/J.',
            enDesc: 'Torsional shear stress varies linearly with radius: τ = Tr/J.',
          },
          inspectables
        );
        bindStressMesh(shaftMesh);
        modelRoot.add(shaftMesh);

        // Helical visual surface rib line
        const ribPts = new Float32Array(33 * 3);
        const ribGeo = new THREE.BufferGeometry();
        ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPts, 3));
        const ribLine = new THREE.Line(
          ribGeo,
          new THREE.LineBasicMaterial({ color: 0xf59e0b })
        );
        ribLine.position.set(-0.1, 0.3, 0);
        modelRoot.add(ribLine);

        let outerSleeve: THREE.Mesh | null = null;
        let midFlange: THREE.Mesh | null = null;
        let secondTorqueRing: THREE.Mesh | null = null;
        if (isCoaxial) {
          outerSleeve = new THREE.Mesh(createHollowTubeGeometry(0.72, 0.45, 4.7, 28, 24), sleeveGlassMat);
          outerSleeve.position.set(-0.1, 0.3, 0);
          modelRoot.add(outerSleeve);
        }
        if (isCompound) {
          midFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.24, 24), accentBrassMat);
          midFlange.rotation.z = Math.PI / 2;
          midFlange.position.set(0.1, 0.3, 0);
          secondTorqueRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.12, 0.048, 10, 28, Math.PI * 1.25),
            copperMat
          );
          secondTorqueRing.rotation.y = Math.PI / 2;
          secondTorqueRing.position.set(0.1, 0.3, 0);
          modelRoot.add(midFlange, secondTorqueRing);
        }

        const torqueTorus = new THREE.Mesh(
          new THREE.TorusGeometry(0.95, 0.055, 12, 34, Math.PI * 1.4),
          arrowMat
        );
        torqueTorus.rotation.y = Math.PI / 2;
        torqueTorus.position.set(2.35, 0.3, 0);
        modelRoot.add(torqueTorus);

        const rOuter = isPipe ? 0.67 : isCoaxial ? 0.37 : 0.63;

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const T = p.T || 800;
            const maxTwist = Math.min(1.15, (T / 1200) * 0.85) * wave;
            const pos = shaftGeo.attributes.position as THREE.BufferAttribute;
            const col = shaftGeo.attributes.color as THREE.BufferAttribute;

            for (let i = 0; i < pos.count; i++) {
              const ox = shaftOrig[i * 3];
              const oy = shaftOrig[i * 3 + 1];
              const oz = shaftOrig[i * 3 + 2];
              const frac = (ox + 2.35) / 4.7;
              const ang = frac * maxTwist;
              const ny = oy * Math.cos(ang) - oz * Math.sin(ang);
              const nz = oy * Math.sin(ang) + oz * Math.cos(ang);
              pos.setXYZ(i, ox, ny, nz);
              if (showStress) {
                const rNorm = Math.min(1, Math.hypot(oy, oz) / rOuter);
                stressColorInto(rNorm * (0.35 + 0.65 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            shaftGeo.computeVertexNormals();

            const rPos = ribGeo.attributes.position as THREE.BufferAttribute;
            for (let k = 0; k < 33; k++) {
              const frac = k / 32;
              const rx = -2.35 + frac * 4.7;
              const ang = frac * maxTwist;
              rPos.setXYZ(k, rx, rOuter * Math.cos(ang), rOuter * Math.sin(ang));
            }
            rPos.needsUpdate = true;

            torqueTorus.rotation.x = maxTwist;
            if (outerSleeve) {
              outerSleeve.position.x = -0.1 + ex * 1.45;
              outerSleeve.rotation.x = maxTwist * 0.65;
            }
            if (midFlange) {
              midFlange.rotation.x = maxTwist * 0.5;
            }
            if (secondTorqueRing) {
              secondTorqueRing.rotation.x = -maxTwist * 0.35;
            }
          },
        };
      }

      // =====================================================================
      // 10. MESHING SPUR GEAR TRAIN (2-Gear & 3-Gear Parallel Shafts)
      // =====================================================================
      if (targetMode === 'gear_train') {
        const isThree = variant === 'gear_train_3';
        const baseBed = createGroundedPedestal(0, 0, -0.78, 5.2, isThree ? 3.8 : 2.8, supportMat);
        modelRoot.add(baseBed);

        const shaft1Geo = new THREE.CylinderGeometry(0.18, 0.18, 3.6, 18);
        shaft1Geo.rotateZ(Math.PI / 2);
        const shaft1 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
        shaft1.position.set(0, 0.35, -0.82);

        const shaft2 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
        shaft2.position.set(0, 0.35, 0.83);

        // Pinion (12T, r=0.62) & Driven (20T, r=1.03) -> distance = 1.65!
        const gear1 = new THREE.Mesh(createSpurGearGeometry(0.62, 12, 0.38, 0.19), accentBrassMat);
        gear1.rotation.y = Math.PI / 2;
        gear1.position.set(0.2, 0.35, -0.82);
        gear1.castShadow = true;
        makeInspectable(
          gear1,
          {
            id: 'pinion_gear',
            fa: 'پینیون محرک (۱۲ دندانه)',
            en: 'Driver Pinion Gear (12T)',
            faDesc: 'زاویه پیچش و سرعت زاویه‌ای آن به نسبت تعداد دندانه‌ها معکوس دنده خروجی است.',
            enDesc: 'Rotates faster by inverse gear ratio N₂/N₁ and drives tangential tooth force.',
          },
          inspectables
        );

        const gear2 = new THREE.Mesh(createSpurGearGeometry(1.03, 20, 0.38, 0.19), supportMat);
        gear2.rotation.y = Math.PI / 2;
        gear2.position.set(0.2, 0.35, 0.83);
        gear2.castShadow = true;
        makeInspectable(
          gear2,
          {
            id: 'driven_gear',
            fa: 'چرخ‌دنده متحرک (۲۰ دندانه)',
            en: 'Driven Output Gear (20T)',
            faDesc: 'گشتاور خروجی برابر T₂ = T₁ · (N₂/N₁) و دوران در جهت عکس پینیون.',
            enDesc: 'Delivers amplified torque T₂ = T₁·(N₂/N₁) in opposite rotation.',
          },
          inspectables
        );

        // Pillow bearing blocks grounded on baseBed
        const brg1L = createGroundedPedestal(-1.6, -0.82, 0.55, 0.28, 0.45, supportMat);
        const brg2L = createGroundedPedestal(-1.6, 0.83, 0.55, 0.28, 0.45, supportMat);
        const brg1R = createGroundedPedestal(1.6, -0.82, 0.55, 0.28, 0.45, supportMat);
        const brg2R = createGroundedPedestal(1.6, 0.83, 0.55, 0.28, 0.45, supportMat);

        modelRoot.add(shaft1, shaft2, gear1, gear2, brg1L, brg2L, brg1R, brg2R);

        let gear3: THREE.Mesh | null = null;
        if (isThree) {
          const shaft3 = new THREE.Mesh(shaft1Geo, neutralSteelMat);
          shaft3.position.set(0, 2.0, 0.83);
          const brg3L = createGroundedPedestal(-1.6, 0.83, 2.15, 0.24, 0.36, supportMat);
          const brg3R = createGroundedPedestal(1.6, 0.83, 2.15, 0.24, 0.36, supportMat);
          gear3 = new THREE.Mesh(createSpurGearGeometry(0.62, 12, 0.38, 0.19), copperMat);
          gear3.rotation.y = Math.PI / 2;
          gear3.position.set(-0.6, 2.0, 0.83);
          gear3.castShadow = true;
          makeInspectable(
            gear3,
            {
              id: 'third_gear',
              fa: 'چرخ‌دنده سوم (۱۲ دندانه خروجی)',
              en: 'Third Stage Spur Gear (12T)',
              faDesc: 'انتقال قدرت سه‌مرحله‌ای با نسبت سرعت کل و جهت دوران متناوب.',
              enDesc: 'Three-stage gear train transferring stepped torque and reversing rotation.',
            },
            inspectables
          );
          const gear2b = new THREE.Mesh(createSpurGearGeometry(1.03, 20, 0.38, 0.19), supportMat);
          gear2b.rotation.y = Math.PI / 2;
          gear2b.position.set(-0.6, 0.35, 0.83);
          gear2b.castShadow = true;
          modelRoot.add(shaft3, brg3L, brg3R, gear3, gear2b);
        }

        const tRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.045, 10, 28, Math.PI * 1.3), arrowMat);
        tRing.rotation.y = Math.PI / 2;
        tRing.position.set(1.85, 0.35, -0.82);
        modelRoot.add(tRing);

        return {
          disposeFns,
          inspectables,
          update: ({ simClock, params: p, explode: ex, isAnimating: anim }) => {
            const ratio = p.ratio || 20 / 12;
            const ang1 = anim ? simClock * 1.35 : 0.4;
            gear1.rotation.x = ang1;
            shaft1.rotation.x = ang1;
            tRing.rotation.x = ang1;

            const ang2 = -ang1 / ratio + 0.16;
            gear2.rotation.x = ang2;
            shaft2.rotation.x = ang2;
            if (gear3) gear3.rotation.x = -ang2 * ratio;

            gear1.position.x = 0.2 + ex * 0.75;
            gear2.position.x = 0.2 - ex * 0.75;
          },
        };
      }

      // =====================================================================
      // 11. ECCENTRIC FRAME (C-Clamp, Corbel Bracket, Tree Trunk + Canopy, Jib Crane + Hoist)
      // =====================================================================
      if (targetMode === 'eccentric_frame') {
        const isTree = variant === 'tree_bending';
        const isJib = variant === 'jib_crane';
        const isCorbel = variant === 'corbel_bracket';

        if (isTree) {
          const base = createGroundedPedestal(0, 0, -0.95, 1.8, 1.8, supportMat);
          const trunkGeo = new THREE.CylinderGeometry(0.26, 0.56, 2.7, 22, 20);
          const trunkOrig = prepStressGeometry(trunkGeo);
          const trunk = new THREE.Mesh(trunkGeo, stressMat);
          trunk.position.set(0, 0.4, 0);
          trunk.castShadow = true;
          makeInspectable(
            trunk,
            {
              id: 'tree_trunk',
              fa: 'تنه درخت تحت باد جانبی (خمش + برش)',
              en: 'Tapered Trunk & Canopy Under Wind Load',
              faDesc: 'مقطع ریشه بیشترین لنگر خمشی M = F·h را تحمل می‌کند.',
              enDesc: 'Base root section resists peak bending moment M = F·h.',
            },
            inspectables
          );
          bindStressMesh(trunk);

          const canopyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, metalness: 0.05 });
          const canopyGroup = new THREE.Group();
          canopyGroup.position.set(0, 1.75, 0);
          const dome1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 1), canopyMat);
          const dome2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), canopyMat);
          dome2.position.set(0.45, 0.35, 0.25);
          canopyGroup.add(dome1, dome2);

          const windArrows: THREE.Group[] = [];
          [1.2, 1.65, 2.1].forEach((wy) => {
            const wArr = createForceArrow(arrowMat, 0.78);
            wArr.rotation.z = -Math.PI / 2;
            wArr.position.set(-1.35, wy, 0);
            modelRoot.add(wArr);
            windArrows.push(wArr);
          });
          modelRoot.add(base, trunk, canopyGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const amp = Math.min(0.48, ((p.P || 50) / 100) * 0.36) * wave;
              const pos = trunkGeo.attributes.position as THREE.BufferAttribute;
              const col = trunkGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = trunkOrig[i * 3];
                const oy = trunkOrig[i * 3 + 1];
                const oz = trunkOrig[i * 3 + 2];
                const u = (oy + 1.35) / 2.7;
                pos.setXYZ(i, ox + amp * u * u, oy, oz);
                if (showStress) {
                  const s = (-ox / 0.45) * (1 - u * 0.8) * (0.4 + 0.6 * wave);
                  stressColorInto(s, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              trunkGeo.computeVertexNormals();
              canopyGroup.position.x = amp;
              canopyGroup.rotation.z = -amp * 0.32;
              windArrows.forEach((wa) => {
                wa.position.x = -1.35 + amp * 0.45;
              });
            },
          };
        }

        if (isJib) {
          const mastPed = createGroundedPedestal(-1.65, 0, -0.82, 1.35, 1.35, supportMat);
          const mastCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 2.75, 22), supportMat);
          mastCyl.position.set(-1.65, 0.55, 0);
          mastCyl.castShadow = true;
          makeInspectable(
            mastCyl,
            {
              id: 'jib_mast',
              fa: 'ستون دکل اصلی جرثقیل بازویی (فشار + خمش)',
              en: 'Jib Crane Vertical Mast (Combined P/A + M·c/I)',
              faDesc: 'بار معلق W هم نیروی فشاری محوری و هم لنگر خمشی در پایه ستون دکل ایجاد می‌کند.',
              enDesc: 'Hoist load W causes additive compressive bending and axial stress in the crane mast.',
            },
            inspectables
          );

          const boomGeo = createExtrudedProfileBeam('w_flange', 3.45, 28);
          const boomOrig = prepStressGeometry(boomGeo);
          const boom = new THREE.Mesh(boomGeo, stressMat);
          boom.position.set(0.05, 1.48, 0);
          boom.scale.set(1, 0.65, 0.65);
          boom.castShadow = true;
          bindStressMesh(boom);

          const tieCable = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.15, 10), accentBrassMat);
          tieCable.position.set(-0.65, 1.75, 0);
          tieCable.rotation.z = Math.PI / 2 - 0.34;

          const trolleyGroup = new THREE.Group();
          const trolleyBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.52), accentBrassMat);
          const hoistCable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 10), neutralSteelMat);
          hoistCable.position.y = -0.78;
          const weightBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.58, 0.65), copperMat);
          weightBox.position.y = -1.55;
          weightBox.castShadow = true;
          makeInspectable(
            weightBox,
            {
              id: 'hoist_weight',
              fa: 'بار آویز جرثقیل (خروج از مرکز e)',
              en: 'Suspended Calibrated Hoist Load',
              faDesc: 'جابه جایی افقی بار بازوی خروج از مرکز e و لنگر M = W·e را تغییر می‌دهد.',
              enDesc: 'Trolley travel changes eccentricity e and mast moment M = W·e.',
            },
            inspectables
          );
          trolleyGroup.add(trolleyBox, hoistCable, weightBox);
          trolleyGroup.position.set(1.25, 1.32, 0);

          modelRoot.add(mastPed, mastCyl, boom, tieCable, trolleyGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, params: p, showStress, showWire, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const tipDip = Math.min(0.28, ((p.P || 55) / 110) * 0.22) * wave;
              const pos = boomGeo.attributes.position as THREE.BufferAttribute;
              const col = boomGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = boomOrig[i * 3];
                const oy = boomOrig[i * 3 + 1];
                const u = (ox + 1.725) / 3.45;
                pos.setXYZ(i, ox, oy - tipDip * u * u, boomOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto((oy / 0.23) * (1 - u * 0.65) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              boomGeo.computeVertexNormals();

              trolleyGroup.position.y = 1.32 - tipDip * 0.72;
              trolleyGroup.rotation.z = anim ? Math.sin(simClock * 1.8) * 0.06 : 0;
            },
          };
        }

        if (isCorbel) {
          const colPed = createGroundedPedestal(-1.35, 0, 1.55, 0.88, 1.05, supportMat);
          const haunchBracket = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 0.72), neutralSteelMat);
          haunchBracket.position.set(-0.62, 0.48, 0);
          haunchBracket.rotation.z = 0.48;
          const armGeo = new THREE.BoxGeometry(2.2, 0.44, 0.72, 18, 4, 4);
          const armOrig = prepStressGeometry(armGeo);
          const arm = new THREE.Mesh(armGeo, stressMat);
          arm.position.set(-0.05, 0.88, 0);
          arm.castShadow = true;
          makeInspectable(
            arm,
            {
              id: 'corbel_arm',
              fa: 'کنسول پلکانی کُربل خارج از محور',
              en: 'Stepped Column Corbel Bracket',
              faDesc: 'بار P با بازوی خروج از مرکز e هم خمش M = P·e و هم نیروی محوری/برشی ایجاد می‌کند.',
              enDesc: 'Eccentric load P at offset e induces combined bending M = P·e and axial/shear.',
            },
            inspectables
          );
          bindStressMesh(arm);
          const bearingPad = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, 0.66), accentBrassMat);
          bearingPad.position.set(0.75, 1.15, 0);
          const pArr = createForceArrow(arrowMat, 0.8);
          pArr.position.set(0.75, 1.28, 0);
          modelRoot.add(colPed, haunchBracket, arm, bearingPad, pArr);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const amp = Math.min(0.28, ((p.P || 55) / 110) * 0.2) * wave;
              const pos = armGeo.attributes.position as THREE.BufferAttribute;
              const col = armGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = armOrig[i * 3];
                const oy = armOrig[i * 3 + 1];
                const u = (ox + 1.1) / 2.2;
                pos.setXYZ(i, ox, oy - amp * u * u, armOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto((oy / 0.22) * (1 - u * 0.6) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              armGeo.computeVertexNormals();
              bearingPad.position.y = 1.15 - amp * 0.82;
              pArr.position.y = 1.28 - amp * 0.82;
            },
          };
        }

        // Iconic 3D C-Clamp
        const clampBase = createGroundedPedestal(-0.9, 0, -0.78, 1.35, 1.2, supportMat);
        const spineGeo = new THREE.BoxGeometry(0.55, 2.25, 0.65, 4, 16, 4);
        const spineOrig = prepStressGeometry(spineGeo);
        const spine = new THREE.Mesh(spineGeo, stressMat);
        spine.position.set(-0.95, 0.35, 0);
        spine.castShadow = true;
        makeInspectable(
          spine,
          {
            id: 'c_clamp_spine',
            fa: 'تنه C-Clamp (خمش + کشش)',
            en: 'C-Clamp Frame Spine (P/A + Mc/I)',
            faDesc: 'لبه داخلی گلوگاه تحت بیشترین کشش σ = P/A + Pe·c/I قرار می‌گیرد.',
            enDesc: 'Inner throat face carries additive tension σ = P/A + Pe·c/I.',
          },
          inspectables
        );
        bindStressMesh(spine);

        const topJaw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.65), supportMat);
        topJaw.position.set(-0.35, 1.26, 0);
        const botJaw = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.65), supportMat);
        botJaw.position.set(-0.35, -0.56, 0);
        const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.55, 14), accentBrassMat);
        screw.position.set(0.28, 0.55, 0);
        const tHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.85, 12), accentBrassMat);
        tHandle.rotation.z = Math.PI / 2;
        tHandle.position.set(0.28, 1.35, 0);
        modelRoot.add(clampBase, spine, topJaw, botJaw, screw, tHandle);

        return {
          disposeFns,
          inspectables,
          update: ({ wave, showStress, showWire }) => {
            syncStressMats(showStress, showWire);
            const flex = 0.07 * wave;
            topJaw.position.y = 1.26 + flex;
            if (showStress) {
              const col = spineGeo.attributes.color as THREE.BufferAttribute;
              const pos = spineGeo.attributes.position as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = spineOrig[i * 3];
                const oy = spineOrig[i * 3 + 1];
                const innerFactor = (ox / 0.275) * 0.75 + 0.25;
                const midFactor = 1 - Math.abs(oy) / 1.4;
                stressColorInto(innerFactor * midFactor * (0.4 + 0.6 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 12. PRESSURE VESSEL (Spherical Cutaway, Cylindrical Tank, Helical Weld, Tank Gage)
      // =====================================================================
      if (targetMode === 'vessel') {
        const isSphere = variant === 'spherical_vessel';
        const isHelical = variant === 'helical_weld';
        const isGage = variant === 'tank_strain_gage';

        const saddle1 = createGroundedPedestal(isSphere ? 0 : -1.0, 0, -0.62, 0.45, 1.4, supportMat);
        modelRoot.add(saddle1);
        if (!isSphere) {
          const saddle2 = createGroundedPedestal(1.0, 0, -0.62, 0.45, 1.4, supportMat);
          modelRoot.add(saddle2);
        }

        if (isSphere) {
          const backHemiGeo = new THREE.SphereGeometry(1.22, 32, 20, 0, Math.PI);
          const backOrig = prepStressGeometry(backHemiGeo);
          const backHemi = new THREE.Mesh(backHemiGeo, stressDoubleMat);
          backHemi.position.y = 0.45;
          backHemi.rotation.y = Math.PI;
          bindStressMesh(backHemi, true);

          const frontHemiGeo = new THREE.SphereGeometry(1.22, 32, 20, 0, Math.PI);
          const frontOrig = prepStressGeometry(frontHemiGeo);
          const frontHemi = new THREE.Mesh(frontHemiGeo, stressDoubleMat);
          frontHemi.position.y = 0.45;
          makeInspectable(
            frontHemi,
            {
              id: 'sphere_shell',
              fa: 'پوسته کروی جدارنازک (برش نیم‌کره)',
              en: 'Spherical Vessel Cutaway Shell',
              faDesc: 'در مخزن کروی تنش همه‌جهته یکسان است: σ = pr/(2t). اسلایدر انفجار نیم‌کره را باز می‌کند.',
              enDesc: 'Uniform membrane stress σ = pr/(2t) in every tangent direction.',
            },
            inspectables
          );
          bindStressMesh(frontHemi, true);

          // Inner pressure arrows
          const pGroup = new THREE.Group();
          pGroup.position.y = 0.45;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2;
            const pArr = createForceArrow(arrowMat, 0.48);
            pArr.position.set(Math.cos(ang) * 0.45, Math.sin(ang) * 0.45, 0);
            pArr.rotation.z = ang + Math.PI / 2;
            pGroup.add(pArr);
          }

          modelRoot.add(backHemi, frontHemi, pGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
              syncStressMats(showStress, showWire);
              const exp = 1 + Math.min(0.16, ((p.p || 2.2) / 5) * 0.13) * wave;
              const applyShell = (geo: THREE.BufferGeometry, orig: Float32Array) => {
                const pos = geo.attributes.position as THREE.BufferAttribute;
                const col = geo.attributes.color as THREE.BufferAttribute;
                for (let i = 0; i < pos.count; i++) {
                  pos.setXYZ(i, orig[i * 3] * exp, orig[i * 3 + 1] * exp, orig[i * 3 + 2] * exp);
                  if (showStress) {
                    stressColorInto(0.45 + 0.55 * wave, _tmpColor);
                    col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                  }
                }
                pos.needsUpdate = true;
                if (showStress) col.needsUpdate = true;
                geo.computeVertexNormals();
              };
              applyShell(backHemiGeo, backOrig);
              applyShell(frontHemiGeo, frontOrig);
              frontHemi.position.z = 0.22 + ex * 1.15;
              pGroup.scale.setScalar(0.85 + 0.2 * wave);
            },
          };
        }

        // Cylindrical Tank (+ Caps + Hoop Bands / Helical Weld / Strain Gages)
        const cylGeo = new THREE.CylinderGeometry(1.02, 1.02, 3.4, 34, 16, true);
        cylGeo.rotateZ(Math.PI / 2);
        const cylOrig = prepStressGeometry(cylGeo);
        const cylShell = new THREE.Mesh(cylGeo, stressDoubleMat);
        cylShell.position.y = 0.42;
        cylShell.castShadow = true;
        makeInspectable(
          cylShell,
          {
            id: 'cyl_tank',
            fa: isHelical ? 'مخزن استوانه‌ای با جوش مارپیچ' : 'پوسته استوانه‌ای تحت فشار',
            en: isHelical ? 'Helically-Welded Pressure Tank' : 'Cylindrical Pressure Shell',
            faDesc: 'تنش محیطی σ₁ = pr/t دو برابر تنش محوری σ₂ = pr/2t است.',
            enDesc: 'Hoop stress σ₁ = pr/t is twice the axial stress σ₂ = pr/(2t).',
          },
          inspectables
        );
        bindStressMesh(cylShell, true);

        const capL = new THREE.Mesh(
          new THREE.SphereGeometry(1.02, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
          neutralDoubleMat
        );
        capL.rotation.z = Math.PI / 2;
        capL.position.set(-1.7, 0.42, 0);
        const capR = new THREE.Mesh(
          new THREE.SphereGeometry(1.02, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
          neutralDoubleMat
        );
        capR.rotation.z = -Math.PI / 2;
        capR.position.set(1.7, 0.42, 0);
        modelRoot.add(cylShell, capL, capR);

        const extraExpParts: THREE.Object3D[] = [];
        if (isHelical) {
          const pts: THREE.Vector3[] = [];
          for (let k = 0; k <= 64; k++) {
            const u = k / 64;
            const ang = u * Math.PI * 3.2;
            pts.push(new THREE.Vector3(-1.55 + u * 3.1, Math.cos(ang) * 1.05, Math.sin(ang) * 1.05));
          }
          const weldTube = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.048, 8, false),
            accentBrassMat
          );
          weldTube.position.y = 0.42;
          modelRoot.add(weldTube);
          extraExpParts.push(weldTube);
        } else {
          const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.04, 10, 36), accentBrassMat);
          ring1.rotation.y = Math.PI / 2;
          ring1.position.set(-0.65, 0.42, 0);
          const ring2 = ring1.clone();
          ring2.position.set(0.65, 0.42, 0);
          modelRoot.add(ring1, ring2);
          extraExpParts.push(ring1, ring2);
        }

        if (isGage) {
          const gageHoop = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.45), copperMat);
          gageHoop.position.set(0.15, 1.46, 0);
          const gageAxial = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.04, 0.14), copperMat);
          gageAxial.position.set(-0.25, 1.46, 0);
          modelRoot.add(gageHoop, gageAxial);
        }

        return {
          disposeFns,
          inspectables,
          update: ({ wave, params: p, showStress, showWire, explode: ex }) => {
            syncStressMats(showStress, showWire);
            const exp = 1 + Math.min(0.16, ((p.p || 2.2) / 5) * 0.13) * wave;
            const pos = cylGeo.attributes.position as THREE.BufferAttribute;
            const col = cylGeo.attributes.color as THREE.BufferAttribute;
            for (let i = 0; i < pos.count; i++) {
              pos.setXYZ(i, cylOrig[i * 3], cylOrig[i * 3 + 1] * exp, cylOrig[i * 3 + 2] * exp);
              if (showStress) {
                stressColorInto(0.4 + 0.6 * wave, _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
            }
            pos.needsUpdate = true;
            if (showStress) col.needsUpdate = true;
            cylGeo.computeVertexNormals();

            capL.position.x = -1.7 - ex * 0.65;
            capR.position.x = 1.7 + ex * 0.65;
            extraExpParts.forEach((o) => o.scale.set(1, exp, exp));
          },
        };
      }

      // =====================================================================
      // 13. STRESS CUBE, MOHR WEDGE CUT, STRAIN ROSETTE, POLARISCOPE, SHEAR STRAIN, INERTIA
      // =====================================================================
      if (targetMode === 'stress_cube') {
        const isRosette = variant === 'strain_rosette_arms';
        const isStrainMohr = variant === 'strain_mohr';
        const isShearStrain = variant === 'shear_strain_plate';
        const isInertia = variant === 'inertia_mohr';
        const isMohrWedge = variant === 'mohr_circle';

        if (isRosette) {
          const ped = createGroundedPedestal(0, 0, -0.45, 2.2, 1.4, supportMat);
          const plateGeo = new THREE.BoxGeometry(2.8, 1.8, 0.24, 16, 12, 2);
          const plateOrig = prepStressGeometry(plateGeo);
          const plate = new THREE.Mesh(plateGeo, stressMat);
          plate.position.y = 0.55;
          plate.castShadow = true;
          makeInspectable(
            plate,
            {
              id: 'rosette_plate',
              fa: 'صفحه نمونه با کرنش‌سنج روزت ۰°-۴۵°-۹۰°',
              en: 'Specimen Plate with 0°-45°-90° Strain Rosette',
              faDesc: 'از سه کرنش ε_a, ε_b, ε_c مولفه کرنش برشی γ_xy و کرنش‌های اصلی به دست می‌آید.',
              enDesc: 'Captures ε_a, ε_b, ε_c along three copper foil arms to solve ε₁, ε₂, γ_xy.',
            },
            inspectables
          );
          bindStressMesh(plate);
          modelRoot.add(ped, plate);

          const armGeo = new THREE.BoxGeometry(0.68, 0.1, 0.05);
          [0, Math.PI / 4, Math.PI / 2].forEach((ang) => {
            const arm = new THREE.Mesh(armGeo, copperMat);
            arm.position.set(Math.cos(ang) * 0.34, 0.55 + Math.sin(ang) * 0.34, 0.14);
            arm.rotation.z = ang;
            modelRoot.add(arm);
          });

          return {
            disposeFns,
            inspectables,
            update: ({ wave, params: p, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const sx = 1 + ((p.sx || 60) / 800) * wave;
              const sy = 1 + ((p.sy || -20) / 800) * wave;
              const pos = plateGeo.attributes.position as THREE.BufferAttribute;
              const col = plateGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = plateOrig[i * 3];
                const oy = plateOrig[i * 3 + 1];
                pos.setXYZ(i, ox * sx, oy * sy, plateOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto((Math.hypot(ox, oy) / 1.5) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
            },
          };
        }

        if (isStrainMohr) {
          const ringMount = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.1, 14, 36), supportMat);
          ringMount.position.y = 0.52;
          const ped = createGroundedPedestal(0, 0, -0.82, 1.3, 1.1, supportMat);
          const diskGeo = new THREE.CylinderGeometry(1.28, 1.28, 0.18, 36, 4);
          diskGeo.rotateX(Math.PI / 2);
          const diskOrig = prepStressGeometry(diskGeo);
          const disk = new THREE.Mesh(diskGeo, stressMat);
          disk.position.y = 0.52;
          makeInspectable(
            disk,
            {
              id: 'strain_disk',
              fa: 'قرص الاستیک تغییرشکل کرنش‌های اصلی (ε₁, ε₂)',
              en: 'Deforming Strain Ellipse Disk (ε₁, ε₂)',
              faDesc: 'دایره مرجع به بیضی کرنش اصلی امتداد θ_p تبدیل می‌شود.',
              enDesc: 'Original circular grid deforms into principal strain ellipse along θ_p.',
            },
            inspectables
          );
          bindStressMesh(disk);
          const pAx1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), arrowMat);
          pAx1.rotation.z = Math.PI / 2;
          const pAx2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), copperMat);
          const axGrp = new THREE.Group();
          axGrp.position.set(0, 0.52, 0.12);
          axGrp.add(pAx1, pAx2);
          modelRoot.add(ped, ringMount, disk, axGrp);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, params: p, showStress, showWire, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const th = ((p.theta || 25) * Math.PI) / 180 + (anim ? Math.sin(simClock * 0.9) * 0.25 : 0);
              axGrp.rotation.z = th;
              const e1 = 1 + 0.18 * wave;
              const e2 = 1 - 0.12 * wave;
              const pos = diskGeo.attributes.position as THREE.BufferAttribute;
              const col = diskGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = diskOrig[i * 3];
                const oy = diskOrig[i * 3 + 1];
                const u = ox * Math.cos(th) + oy * Math.sin(th);
                const v = -ox * Math.sin(th) + oy * Math.cos(th);
                const nu = u * e1;
                const nv = v * e2;
                pos.setXYZ(i, nu * Math.cos(th) - nv * Math.sin(th), nu * Math.sin(th) + nv * Math.cos(th), diskOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto(((u / 1.28) * 0.65 + 0.25) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
            },
          };
        }

        if (isShearStrain) {
          const base = createGroundedPedestal(0, 0, -0.5, 2.8, 1.4, supportMat);
          const blkGeo = new THREE.BoxGeometry(2.0, 1.8, 0.9, 10, 10, 4);
          const blkOrig = prepStressGeometry(blkGeo);
          const blk = new THREE.Mesh(blkGeo, stressMat);
          blk.position.y = 0.4;
          blk.castShadow = true;
          makeInspectable(
            blk,
            {
              id: 'shear_strain_blk',
              fa: 'بلوک تغییر شکل برشی خالص (زاویه γ_xy)',
              en: 'Pure Shear Distortion Block (γ_xy)',
              faDesc: 'زاویه قائمه بین اضلاع به اندازه کرنش برشی γ تغییر می‌کند.',
              enDesc: 'Right-angle corner distorts by engineering shear strain γ.',
            },
            inspectables
          );
          bindStressMesh(blk);
          const refWire = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(2.0, 1.8, 0.9)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.45 })
          );
          refWire.position.y = 0.4;
          modelRoot.add(base, blk, refWire);

          return {
            disposeFns,
            inspectables,
            update: ({ wave, showStress, showWire }) => {
              syncStressMats(showStress, showWire);
              const shear = 0.45 * wave;
              const pos = blkGeo.attributes.position as THREE.BufferAttribute;
              const col = blkGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = blkOrig[i * 3];
                const oy = blkOrig[i * 3 + 1];
                const hFrac = (oy + 0.9) / 1.8;
                pos.setXYZ(i, ox + shear * hFrac, oy, blkOrig[i * 3 + 2]);
                if (showStress) {
                  stressColorInto(0.45 + 0.55 * wave, _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
              }
              pos.needsUpdate = true;
              if (showStress) col.needsUpdate = true;
              blkGeo.computeVertexNormals();
            },
          };
        }

        if (isInertia) {
          const ped = createGroundedPedestal(0, 0, -0.65, 1.2, 1.2, supportMat);
          const zShape = new THREE.Shape();
          traceSubdividedPolygon(zShape, [
            [-0.95, 0.85],
            [0.15, 0.85],
            [0.15, -0.55],
            [0.95, -0.55],
            [0.95, -0.85],
            [-0.15, -0.85],
            [-0.15, 0.55],
            [-0.95, 0.55],
          ], 3);
          const zGeo = new THREE.ExtrudeGeometry(zShape, { depth: 0.36, steps: 2, bevelEnabled: false });
          zGeo.translate(0, 0, -0.18);
          prepStressGeometry(zGeo);
          const zMesh = new THREE.Mesh(zGeo, stressMat);
          zMesh.position.y = 0.5;
          bindStressMesh(zMesh);
          const uAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), accentBrassMat);
          uAxis.rotation.z = Math.PI / 2;
          const vAxis = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), copperMat);
          const axGroup = new THREE.Group();
          axGroup.position.y = 0.5;
          axGroup.add(uAxis, vAxis);
          modelRoot.add(ped, zMesh, axGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, params: p, showStress, showWire, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const th = ((p.theta || 25) * Math.PI) / 180 + (anim ? Math.sin(simClock * 0.9) * 0.35 : 0);
              axGroup.rotation.z = th;
            },
          };
        }

        // --- 13E. MOHR'S CIRCLE WEDGE CUT RIG vs 3D STRESS ELEMENT ---
        if (isMohrWedge) {
          const standPed = createGroundedPedestal(0, 0, -0.85, 1.8, 1.4, supportMat);
          modelRoot.add(standPed);

          // Reference x-y wireframe cube (stationary coordinate frame)
          const refXY = new THREE.LineSegments(
            new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 2.1, 1.15)),
            new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.42 })
          );
          refXY.position.y = 0.5;
          modelRoot.add(refXY);

          // Rotating x'-y' Mohr Element + Principal Axes
          const mohrRotGroup = new THREE.Group();
          mohrRotGroup.position.y = 0.5;
          const cubeGeo = new THREE.BoxGeometry(1.48, 1.48, 0.96, 6, 6, 4);
          prepStressGeometry(cubeGeo);
          const cubeMesh = new THREE.Mesh(cubeGeo, stressMat);
          cubeMesh.castShadow = true;
          makeInspectable(
            cubeMesh,
            {
              id: 'mohr_wedge_cube',
              fa: 'المان چرخیده x′-y′ در دایره مور (زاویه θ)',
              en: 'Rotated x′-y′ Stress Element Inside x-y Frame',
              faDesc: 'با تغییر θ بردارهای σ_x′, σ_y′ و τ_x′y′ دقیقاً هم‌گام با دایره مور تغییر می‌کنند.',
              enDesc: 'Face normal σ_x′, σ_y′ and shear τ_x′y′ vectors track exact Mohr transformation.',
            },
            inspectables
          );
          bindStressMesh(cubeMesh);

          const p1Axis = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.45, 10), arrowMat);
          p1Axis.rotation.z = Math.PI / 2;
          const axPrime = createForceArrow(arrowMat, 0.72);
          axPrime.rotation.z = -Math.PI / 2;
          axPrime.position.set(0.95, 0, 0);
          const ayPrime = createForceArrow(copperMat, 0.72);
          ayPrime.rotation.z = Math.PI;
          ayPrime.position.set(0, 0.95, 0);
          const tauPrime = createForceArrow(shearGlowMat, 0.65);
          tauPrime.position.set(0.86, 0.0, 0);

          mohrRotGroup.add(cubeMesh, p1Axis, axPrime, ayPrime, tauPrime);
          modelRoot.add(mohrRotGroup);

          return {
            disposeFns,
            inspectables,
            update: ({ simClock, wave, params: p, showStress, showWire, isAnimating: anim }) => {
              syncStressMats(showStress, showWire);
              const thDeg = (p.theta ?? 30) + (anim ? Math.sin(simClock * 0.85) * 18 : 0);
              const th = (thDeg * Math.PI) / 180;
              mohrRotGroup.rotation.z = th;

              const sx = p.sx ?? 70;
              const sy = p.sy ?? -20;
              const txy = p.txy ?? 35;
              const avg = (sx + sy) * 0.5;
              const rad = (sx - sy) * 0.5;
              const sxp = avg + rad * Math.cos(2 * th) + txy * Math.sin(2 * th);
              const syp = avg - rad * Math.cos(2 * th) - txy * Math.sin(2 * th);
              const txyp = -rad * Math.sin(2 * th) + txy * Math.cos(2 * th);

              axPrime.scale.y = Math.max(0.25, Math.min(1.5, Math.abs(sxp) / 70));
              axPrime.rotation.z = sxp >= 0 ? -Math.PI / 2 : Math.PI / 2;
              ayPrime.scale.y = Math.max(0.25, Math.min(1.5, Math.abs(syp) / 70));
              ayPrime.rotation.z = syp >= 0 ? Math.PI : 0;
              tauPrime.scale.y = Math.max(0.18, Math.min(1.4, Math.abs(txyp) / 55));
              tauPrime.rotation.z = txyp >= 0 ? 0 : Math.PI;

              if (showStress) {
                const pos = cubeGeo.attributes.position as THREE.BufferAttribute;
                const col = cubeGeo.attributes.color as THREE.BufferAttribute;
                const normS = Math.max(-1, Math.min(1, sxp / 95));
                for (let i = 0; i < pos.count; i++) {
                  const ox = pos.getX(i);
                  stressColorInto((normS * 0.7 + (ox / 0.74) * 0.3) * (0.4 + 0.6 * wave), _tmpColor);
                  col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
                }
                col.needsUpdate = true;
              }
            },
          };
        }

        // Standard 3D Stress Cube (Normal + Paired Shear Vectors)
        const cubeGroup = new THREE.Group();
        cubeGroup.position.y = 0.45;
        const cubeGeo = new THREE.BoxGeometry(1.75, 1.75, 1.75, 6, 6, 6);
        prepStressGeometry(cubeGeo);
        const cubeMesh = new THREE.Mesh(cubeGeo, stressMat);
        cubeMesh.castShadow = true;
        makeInspectable(
          cubeMesh,
          {
            id: 'mohr_cube',
            fa: 'المان تنش سه‌بعدی با بردارهای عمودی و برشی',
            en: '3D Stress Element with Normal & Shear Couples',
            faDesc: 'تنش‌های عمودی σ_x, σ_y عمود بر وجوه و تنش‌های برشی متقارن τ_xy روی لبه‌ها عمل می‌کنند.',
            enDesc: 'Normal stresses σ act perpendicular to faces; complementary shear pairs τ act along edges.',
          },
          inspectables
        );
        bindStressMesh(cubeMesh);

        const cubeEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(new THREE.BoxGeometry(1.77, 1.77, 1.77)),
          new THREE.LineBasicMaterial({ color: 0xf59e0b })
        );
        const ax1 = createForceArrow(arrowMat, 0.65);
        ax1.rotation.z = -Math.PI / 2;
        ax1.position.set(1.0, 0, 0);
        const ax2 = createForceArrow(arrowMat, 0.65);
        ax2.rotation.z = Math.PI / 2;
        ax2.position.set(-1.0, 0, 0);
        const ay1 = createForceArrow(copperMat, 0.65);
        ay1.rotation.z = Math.PI;
        ay1.position.set(0, 1.0, 0);
        const shearRight = createForceArrow(shearGlowMat, 0.62);
        shearRight.position.set(0.96, 0, 0.42);
        const shearTop = createForceArrow(shearGlowMat, 0.62);
        shearTop.rotation.z = -Math.PI / 2;
        shearTop.position.set(0, 0.96, 0.42);
        cubeGroup.add(cubeMesh, cubeEdges, ax1, ax2, ay1, shearRight, shearTop);
        modelRoot.add(cubeGroup);

        return {
          disposeFns,
          inspectables,
          update: ({ simClock, wave, params: p, showStress, showWire, isAnimating: anim }) => {
            syncStressMats(showStress, showWire);
            const thetaRad = ((p.theta || 30) * Math.PI) / 180;
            cubeGroup.rotation.z = thetaRad * 0.6 + (anim ? Math.sin(simClock * 0.9) * 0.3 : 0);
            cubeGroup.rotation.y = anim ? simClock * 0.35 : 0.4;
            if (showStress) {
              const pos = cubeGeo.attributes.position as THREE.BufferAttribute;
              const col = cubeGeo.attributes.color as THREE.BufferAttribute;
              for (let i = 0; i < pos.count; i++) {
                const ox = pos.getX(i);
                const oy = pos.getY(i);
                stressColorInto(((ox * 0.55 - oy * 0.35) / 0.88) * (0.5 + 0.5 * wave), _tmpColor);
                col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
              }
              col.needsUpdate = true;
            }
          },
        };
      }

      // =====================================================================
      // 14. COMBINED 3D LOADING (Axial P + Bending F + Torsion T + Point K Probe)
      // =====================================================================
      const isPeriscope = variant === 'combined_periscope';
      const wall = createWallColumn(-2.6, 1.45, 1.75, supportMat, accentBrassMat);
      modelRoot.add(wall);

      let bodyGeo: THREE.BufferGeometry;
      if (variant === 'combined_t_beam') bodyGeo = createExtrudedProfileBeam('t_section', 4.6, 36);
      else if (variant === 'combined_w_beam') bodyGeo = createExtrudedProfileBeam('w_flange', 4.6, 36);
      else if (variant === 'combined_rect_tube') bodyGeo = createExtrudedProfileBeam('rect_tube', 4.6, 36);
      else {
        bodyGeo = new THREE.CylinderGeometry(0.5, 0.5, isPeriscope ? 3.2 : 4.6, 26, 28);
        bodyGeo.rotateZ(-Math.PI / 2);
      }

      const bodyOrig = prepStressGeometry(bodyGeo);
      const bodyMesh = new THREE.Mesh(bodyGeo, stressMat);
      bodyMesh.position.set(isPeriscope ? -0.9 : -0.15, 0.4, 0);
      bodyMesh.castShadow = true;
      makeInspectable(
        bodyMesh,
        {
          id: 'combined_member',
          fa: isPeriscope ? 'لوله L-شکل تحت پیچش و خمش توأم' : 'عضو تحت بارگذاری ترکیبی (P + M + T)',
          en: isPeriscope ? 'L-Periscope Under Combined M + T' : 'Combined Loading Member (P + M + T)',
          faDesc: 'برهم‌نهی تنش‌های محوری P/A، خمشی My/I، برشی VQ/It و پیچشی Tr/J در نقطه بحرانی K.',
          enDesc: 'Superposes axial P/A, bending My/I, shear VQ/It, and torsion Tr/J at critical Point K.',
        },
        inspectables
      );
      bindStressMesh(bodyMesh);
      modelRoot.add(bodyMesh);

      if (isPeriscope) {
        const elbowArm = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.85, 22), accentBrassMat);
        elbowArm.rotation.x = Math.PI / 2;
        elbowArm.position.set(0.65, 0.4, 0.92);
        modelRoot.add(elbowArm);
      }

      // Critical Stress Probe Point K
      const probeK = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 16), arrowMat);
      probeK.position.set(-1.6, 0.92, 0.05);
      makeInspectable(
        probeK,
        {
          id: 'point_k',
          fa: 'نقطه بحرانی تنش K (پایه دیوار)',
          en: 'Critical Stress Probe Point K',
          faDesc: 'حداکثر لنگر خمشی + گشتاور پیچشی در ریشه تکیه‌گاه صلب جمع می‌شوند.',
          enDesc: 'Root wall experiences peak combined bending moment and torque.',
        },
        inspectables
      );
      modelRoot.add(probeK);

      const loadP = createForceArrow(arrowMat, 0.72);
      loadP.rotation.z = -Math.PI / 2;
      loadP.position.set(isPeriscope ? 0.65 : 2.3, 0.4, isPeriscope ? 1.85 : 0);

      const loadV = createForceArrow(copperMat, 0.72);
      loadV.position.set(isPeriscope ? 0.65 : 2.0, 0.95, isPeriscope ? 1.8 : 0);

      const loadT = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 10, 28, Math.PI * 1.35), arrowMat);
      loadT.rotation.y = Math.PI / 2;
      loadT.position.set(isPeriscope ? 0.65 : 2.0, 0.4, 0);
      loadT.visible = !isPeriscope;

      modelRoot.add(loadP, loadV, loadT);

      return {
        disposeFns,
        inspectables,
        update: ({ wave, params: p, showStress, showWire }) => {
          syncStressMats(showStress, showWire);
          const bendAmp = Math.min(0.32, ((p.P || p.M || 45) / 110) * 0.25) * wave;
          const twistMax = Math.min(0.55, ((p.T || 600) / 1400) * 0.42) * wave;
          const bLen = isPeriscope ? 3.2 : 4.6;
          const pos = bodyGeo.attributes.position as THREE.BufferAttribute;
          const col = bodyGeo.attributes.color as THREE.BufferAttribute;
          for (let i = 0; i < pos.count; i++) {
            const ox = bodyOrig[i * 3];
            const oy = bodyOrig[i * 3 + 1];
            const oz = bodyOrig[i * 3 + 2];
            const u = Math.max(0, Math.min(1, (ox + bLen / 2) / bLen));
            const ang = u * twistMax;
            const ty = oy * Math.cos(ang) - oz * Math.sin(ang);
            const tz = oy * Math.sin(ang) + oz * Math.cos(ang);
            pos.setXYZ(i, ox, ty - bendAmp * u * u, tz);
            if (showStress) {
              const s = ((oy / 0.5) * (1 - u * 0.7) + 0.35 * (Math.hypot(oy, oz) / 0.5)) * (0.4 + 0.6 * wave);
              stressColorInto(s, _tmpColor);
              col.setXYZ(i, _tmpColor.r, _tmpColor.g, _tmpColor.b);
            }
          }
          pos.needsUpdate = true;
          if (showStress) col.needsUpdate = true;
          bodyGeo.computeVertexNormals();
          loadT.rotation.x = twistMax;
          loadV.position.y = 0.95 - bendAmp * 0.85;
        },
      };
    }

    // Wire rebuild hook & initial build
    rebuildFnRef.current = (m: Mode3D, v: DiagramSubVariant) => {
      activeAssembly?.disposeFns.forEach((fn) => fn());
      disposeObjectTree(modelRoot, false);
      modelRoot.clear();
      activeAssembly = buildAssembly(m, v);
      if (!isSoftwareGl) renderer.compile(scene, camera);
    };
    builtKeyRef.current = sceneSpecKey;
    activeAssembly = buildAssembly(stateRef.current.activeMode, stateRef.current.activeVariant);

    // -------------------------------------------------------------------------
    // RAYCASTER INTERACTION (Click to Inspect + Throttled Hover Highlight)
    // -------------------------------------------------------------------------
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };

    const onPointerUp = (ev: PointerEvent) => {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      if (!activeAssembly || activeAssembly.inspectables.length === 0) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeAssembly.inspectables, false);
      if (hits.length > 0) {
        const meta = hits[0].object.userData?.partMeta as PartMeta | undefined;
        setInspectedPart(meta || null);
      } else {
        setInspectedPart(null);
      }
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 55) return;
      lastHoverCheck = now;
      if (!activeAssembly || activeAssembly.inspectables.length === 0) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(activeAssembly.inspectables, false);
      if (hits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        const meta = hits[0].object.userData?.partMeta as PartMeta | undefined;
        if (meta && stateRef.current.hoveredId !== meta.id) {
          setHoveredPart(meta);
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        if (stateRef.current.hoveredId) {
          setHoveredPart(null);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // Resize & Context Safety
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
      renderer.setSize(w, h);
      requestRenderRef.current?.();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // -------------------------------------------------------------------------
    // ANIMATION TICK LOOP
    // -------------------------------------------------------------------------
    let disposed = false;
    let contextLost = false;
    let lastTime = performance.now();
    let simClock = 0;
    const scheduler = createWebGLFrameScheduler(renderer, isSoftwareGl);

    const tick = () => {
      if (disposed || contextLost) return;
      if (!visibility.isVisible()) {
        container.dataset.webglActive = 'paused';
        return;
      }
      container.dataset.webglActive = 'true';

      const tNow = performance.now();
      const dt = Math.min(0.08, (tNow - lastTime) / 1000);
      lastTime = tNow;

      const st = stateRef.current;

      // Sync externalPhase smoothly if parent scrubbed or drove slideProgress
      if (typeof st.externalPhase === 'number') {
        if (
          st.prevExternalPhase !== undefined &&
          Math.abs(st.externalPhase - st.prevExternalPhase) > 0.0005
        ) {
          simClock = st.externalPhase * Math.PI;
        }
        st.prevExternalPhase = st.externalPhase;
      }
      if (st.isAnimating) {
        simClock += dt;
      }

      // Theme background update ONLY on change
      if (appliedThemeDark !== st.isDarkTheme) {
        appliedThemeDark = st.isDarkTheme;
        const targetBg = appliedThemeDark ? 0x0c161a : 0xf1f5f9;
        if (scene.background instanceof THREE.Color) scene.background.setHex(targetBg);
        if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(targetBg);
      }

      // Smooth Camera Preset & Target Reset Transition
      if (st.presetDirty) {
        if (st.cameraPreset === 'iso') _tmpVec.set(5.2, 3.1, 5.8);
        else if (st.cameraPreset === 'front') _tmpVec.set(0, 0.85, 7.4);
        else _tmpVec.set(0.01, 7.8, 0.75);

        const alpha = 1 - Math.exp(-6.5 * dt);
        camera.position.lerp(_tmpVec, alpha);
        controls.target.lerp(_tmpTarget, alpha);
        if (
          camera.position.distanceTo(_tmpVec) < 0.04 &&
          controls.target.distanceTo(_tmpTarget) < 0.02
        ) {
          camera.position.copy(_tmpVec);
          controls.target.copy(_tmpTarget);
          st.presetDirty = false;
        }
      }

      const wave = 0.55 + 0.45 * Math.sin(simClock * 2.1);

      if (activeAssembly) {
        activeAssembly.update({
          dt,
          simClock,
          wave,
          params: st.params,
          showStress: st.showStressColors,
          showWire: st.showWireframe,
          explode: st.explode,
          isAnimating: st.isAnimating,
        });

        // Apply subtle emissive highlight on inspected/hovered parts
        const activeId = st.pinnedId || st.hoveredId;
        activeAssembly.inspectables.forEach((obj) => {
          const m = (obj as THREE.Mesh).material;
          if (!(m instanceof THREE.MeshStandardMaterial) || m.userData?.shared) return;
          const id = obj.userData?.partMeta?.id;
          if (id && id === activeId) {
            m.emissive.setHex(st.pinnedId === id ? 0x0d9488 : 0xd97706);
            m.emissiveIntensity = 0.35;
          } else {
            m.emissive.setHex(m.userData?.baseEmissive ?? 0x000000);
            m.emissiveIntensity = m.userData?.baseEmissiveIntensity ?? 0;
          }
        });
      }

      const controlsChanged = controls.update();
      renderer.render(scene, camera);

      const shouldContinue = st.isAnimating || st.presetDirty || controlsChanged;
      if (!disposed && !contextLost && visibility.isVisible() && shouldContinue) {
        scheduler.schedule(tick);
      } else if (!disposed && !contextLost && visibility.isVisible()) {
        container.dataset.webglActive = 'idle';
      }
    };

    const wakeRender = () => {
      if (disposed || contextLost || !visibility.isVisible()) return;
      lastTime = performance.now();
      scheduler.schedule(tick);
    };
    requestRenderRef.current = wakeRender;
    controls.addEventListener('change', wakeRender);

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

    if (visibility.isVisible()) {
      tick();
    } else {
      container.dataset.webglActive = 'paused';
    }

    return () => {
      disposed = true;
      rebuildFnRef.current = null;
      requestRenderRef.current = null;
      visibility.dispose();
      scheduler.cancel();
      ro.disconnect();
      controls.removeEventListener('change', wakeRender);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      activeAssembly?.disposeFns.forEach((fn) => fn());
      disposeObjectTree(scene, true);
      studioEnv.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-[#0C161A] text-xs text-slate-600 dark:text-slate-300 p-6 text-center">
        {uiLang === 'fa'
          ? 'مرورگر شما در این لحظه امکان رندر WebGL سه‌بعدی را ندارد؛ از نمای دوبعدی تعاملی استفاده کنید.'
          : 'WebGL 3D context is unavailable; please use the 2D interactive simulation.'}
      </div>
    );
  }

  const modeLabels: { id: Mode3D; fa: string; en: string }[] = [
    { id: 'beam', fa: 'خمش تیر', en: 'Beam' },
    { id: 'torsion', fa: 'پیچش شفت', en: 'Torsion' },
    { id: 'gear_train', fa: 'چرخ‌دنده', en: 'Gears' },
    { id: 'pin_clevis', fa: 'پین برشی', en: 'Clevis' },
    { id: 'axial', fa: 'محوری', en: 'Axial' },
    { id: 'vessel', fa: 'مخزن', en: 'Vessel' },
    { id: 'combined_3d', fa: 'ترکیبی', en: 'Combined' },
    { id: 'stress_cube', fa: 'تنش/روزت', en: 'Stress' },
  ];

  const activeInfo = inspectedPart || hoveredPart;
  const titleObj = getVariantTitle(activeMode, activeVariant);

  return (
    <div className="relative w-full h-full min-h-[300px] overflow-hidden select-none">
      {/* Isolated WebGL Mount Ref (No sibling HUD inside!) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Top Legend & Part Inspection Callout (Solid surface, no backdrop-blur over WebGL) */}
      <div className="absolute top-3 start-3 end-3 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-200 flex flex-wrap items-center gap-2.5 shadow-xs">
          <span>{uiLang === 'fa' ? titleObj.fa : titleObj.en}</span>
          <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
            {uiLang === 'fa' ? '• کلیک روی قطعه' : '• Click part'}
          </span>
          {showStressColors && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono-tabular">
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-rose-500" />
              <span>{uiLang === 'fa' ? 'کشش' : 'Tension'}</span>
              <span className="inline-block w-2.5 h-2.5 rounded-xs bg-blue-600 ms-1" />
              <span>{uiLang === 'fa' ? 'فشار' : 'Comp.'}</span>
            </span>
          )}
        </div>

        {activeInfo && (
          <div className="pointer-events-auto max-w-[270px] bg-white/95 dark:bg-[#0F1B20]/95 border border-teal-500/60 rounded-lg px-2.5 py-1.5 text-[11px] shadow-sm flex items-start gap-2">
            <div className="min-w-0">
              <div className="font-bold text-teal-700 dark:text-teal-300 truncate">
                {uiLang === 'fa' ? activeInfo.fa : activeInfo.en}
              </div>
              <div className="text-[10px] text-slate-600 dark:text-slate-300 leading-snug">
                {uiLang === 'fa' ? activeInfo.faDesc : activeInfo.enDesc}
              </div>
            </div>
            {inspectedPart && (
              <button
 type="button"
 onClick={() => setInspectedPart(null)}
 className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
 aria-label="Clear selection"
 >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}

        {showModeSwitcher && onSelectMode && (
          <div className="pointer-events-auto flex flex-wrap gap-1 bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
            {modeLabels.map((m) => (
              <button
 key={m.id}
 type="button"
 onClick={() => onSelectMode(m.id)}
 className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
 activeMode === m.id
 ? 'bg-teal-700 text-white'
 : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
 }`}
 >
                {uiLang === 'fa' ? m.fa : m.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[96%] flex flex-col items-center gap-1 z-10">
        <button
 type="button"
 onClick={() => setHudOpen((o) => !o)}
 className="px-2.5 py-0.5 rounded-t-md bg-white/95 dark:bg-[#0F1B20]/95 border border-b-0 border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 cursor-pointer"
 >
          {hudOpen ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
          <span>{hudOpen ? (uiLang === 'fa' ? 'مخفی کردن کنترل‌ها' : 'Hide Controls') : uiLang === 'fa' ? 'نمایش کنترل‌ها' : 'Show Controls'}</span>
        </button>

        {hudOpen && (
          <div className="bg-white/95 dark:bg-[#0F1B20]/95 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 shadow-sm flex flex-wrap items-center justify-center gap-2 text-[11px]">
            <button
 type="button"
 onClick={() => setIsAnimating((p) => !p)}
 className="px-2.5 py-1 rounded-md bg-teal-700 text-white font-semibold flex items-center gap-1 cursor-pointer"
 >
              {isAnimating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isAnimating ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'حرکت' : 'Animate'}</span>
            </button>

            <button
 type="button"
 onClick={() => setShowStressColors((p) => !p)}
 className={`px-2 py-1 rounded-md border font-semibold cursor-pointer ${
 showStressColors
 ? 'border-amber-500 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
              {uiLang === 'fa' ? 'کانتور تنش' : 'Stress Map'}
            </button>

            <button
 type="button"
 onClick={() => setShowWireframe((p) => !p)}
 className={`px-2 py-1 rounded-md border font-semibold flex items-center gap-1 cursor-pointer ${
 showWireframe
 ? 'border-teal-600 text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/30'
 : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
 }`}
 >
              <Grid className="w-3 h-3" />
              <span>{uiLang === 'fa' ? 'شبکه' : 'Mesh'}</span>
            </button>

            {/* Interactive Explode / Cutaway Slider */}
            <label className="flex items-center gap-1.5 border-s border-slate-200 dark:border-slate-700 ps-2 text-[10px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
              <Layers className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>{uiLang === 'fa' ? 'انفجار' : 'Explode'}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                aria-label="Explode cutaway view"
                className="w-16 accent-teal-700 h-1 cursor-pointer"
              />
              <span className="font-mono-tabular w-7 text-end">{Math.round(explode * 100)}%</span>
            </label>

            <div className="flex items-center gap-1 border-s border-slate-200 dark:border-slate-700 ps-2">
              {(['iso', 'front', 'top'] as const).map((preset) => (
                <button
 key={preset}
 type="button"
 onClick={() => {
 setCameraPreset(preset);
 stateRef.current.presetDirty = true;
 }}
 className={`px-2 py-1 rounded font-semibold cursor-pointer ${
 cameraPreset === preset
 ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white'
 : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'
 }`}
 >
                  {preset === 'iso'
                    ? uiLang === 'fa'
                      ? 'سه‌رخ'
                      : 'Iso'
                    : preset === 'front'
                    ? uiLang === 'fa'
                      ? 'روبه'
                      : 'Front'
                    : uiLang === 'fa'
                    ? 'بالا'
                    : 'Top'}
                </button>
              ))}
              <button
 type="button"
 onClick={() => {
 setCameraPreset('iso');
 setExplode(0);
 setInspectedPart(null);
 stateRef.current.cameraPreset = 'iso';
 stateRef.current.presetDirty = true;
 }}
 title={uiLang === 'fa' ? 'بازنشانی دوربین و مدل' : 'Reset camera & model'}
 className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
 >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
