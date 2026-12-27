import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import { CantileverVideoReplica } from '../mechanics/CantileverVideoReplica';
import {
  createStudioEnvironment,
  createUiProgressThrottler,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeThreeTree,
  getAdaptivePixelRatio,
  markSharedMaterials,
} from '../../platform/webgl/webgl_lifecycle';

import { TOPIC_ANIM_META, type TopicAnimId } from '../../data/topic_anim_meta';
export { TOPIC_ANIM_META, type TopicAnimId };

interface TopicAnimationPlayerProps {
  topicId: TopicAnimId;
  langMode: LangMode;
  compact?: boolean;
}

// Module-scope reusable helpers (zero per-frame GC)
const _c = new THREE.Color();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _m = new THREE.Matrix4();

function femColor(mag01: number, signed: boolean, out: THREE.Color) {
  const t = Math.max(-1, Math.min(1, mag01));
  if (signed) {
    if (t >= 0) {
      out.setRGB(0.1 + 0.85 * t, 0.72 - 0.52 * t, 0.62 - 0.5 * t);
    } else {
      const a = -t;
      out.setRGB(0.08 - 0.04 * a, 0.72 - 0.25 * a, 0.62 + 0.36 * a);
    }
    return;
  }
  const m = Math.max(0, Math.min(1, t));
  if (m < 0.4) {
    const k = m / 0.4;
    out.setRGB(0.08 + 0.04 * k, 0.48 + 0.34 * k, 0.92 - 0.22 * k);
  } else if (m < 0.75) {
    const k = (m - 0.4) / 0.35;
    out.setRGB(0.12 + 0.84 * k, 0.82 - 0.14 * k, 0.7 - 0.56 * k);
  } else {
    const k = (m - 0.75) / 0.25;
    out.setRGB(0.96, 0.68 - 0.52 * k, 0.14 - 0.05 * k);
  }
}

function createExtrudedWSection(len: number, steps: number, alongY = false): THREE.BufferGeometry {
  const hw = 0.24;
  const hh = 0.28;
  const ft = 0.07;
  const wt = 0.04;
  const pts: Array<[number, number]> = [
    [-hw, hh], [hw, hh], [hw, hh - ft], [wt, hh - ft],
    [wt, -hh + ft], [hw, -hh + ft], [hw, -hh], [-hw, -hh],
    [-hw, -hh + ft], [-wt, -hh + ft], [-wt, hh - ft], [-hw, hh - ft],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    for (let s = 1; s <= 2; s++) {
      const f = s / 2;
      shape.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
    }
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: len, steps, bevelEnabled: false });
  if (alongY) {
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, -len / 2, 0);
  } else {
    geo.rotateY(Math.PI / 2);
    geo.translate(-len / 2, 0, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

function prepGeo(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const orig = new Float32Array(pos.array);
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    cols[i * 3] = 0.58;
    cols[i * 3 + 1] = 0.66;
    cols[i * 3 + 2] = 0.74;
  }
  const colorAttr = new THREE.BufferAttribute(cols, 3);
  geo.setAttribute('color', colorAttr);
  return { orig, colorAttr };
}

function makeArrow(mat: THREE.Material, shaftLen = 0.45, headR = 0.1, headH = 0.2): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.CylinderGeometry(headR * 0.34, headR * 0.34, shaftLen, 12), mat);
  s.position.y = headH + shaftLen * 0.5;
  const c = new THREE.Mesh(new THREE.ConeGeometry(headR, headH, 12), mat);
  c.rotation.x = Math.PI;
  c.position.y = headH * 0.5;
  g.add(s, c);
  return g;
}

export const TopicAnimationPlayer: React.FC<TopicAnimationPlayerProps> = ({
  topicId,
  langMode,
  compact = false,
}) => {
  // Chapters 7 and 10 directly showcase the faithful 5-phase Cantilever Blueprint & 45deg Fracture video!
  if (topicId === 'ch10' || topicId === 'ch07') {
    return <CantileverVideoReplica langMode={langMode} compact={compact} />;
  }
  return <TopicWebGLStage topicId={topicId} langMode={langMode} compact={compact} />;
};

const TopicWebGLStage: React.FC<TopicAnimationPlayerProps> = ({
  topicId,
  langMode,
  compact = false,
}) => {
  const meta = TOPIC_ANIM_META[topicId] || TOPIC_ANIM_META.ch01;
  const t = (fa: string, en: string) => {
    if (langMode === 'fa') return fa;
    if (langMode === 'en') return en;
    return `${fa} · ${en}`;
  };

  const [progress, setProgress] = useState<number>(0.36);
  const [isPlaying, setIsPlaying] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );
  const [speed, setSpeed] = useState<number>(1.0);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglError, setWebglError] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetCamTick = useRef<number>(0);
  const lastEmittedProgressRef = useRef<number>(Number.NaN);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const sceneThemeRef = useRef<{
    scene: THREE.Scene | null;
    grid: THREE.GridHelper | null;
  }>({ scene: null, grid: null });

  const stateRef = useRef({
    topicId,
    progress,
    isPlaying,
    speed,
    resetTick: 0,
  });

  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const { scene, grid } = sceneThemeRef.current;
    if (!scene) return;
    const bgHex = isDark ? 0x091117 : 0xf1f5f9;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 11, 28);
    if (grid) {
      const mats = Array.isArray(grid.material) ? grid.material : [grid.material];
      for (const m of mats) {
        if ('opacity' in m) {
          m.transparent = true;
          m.opacity = isDark ? 0.55 : 0.35;
        }
      }
    }
    requestRenderRef.current?.();
  }, [isDark]);

  useEffect(() => {
    lastEmittedProgressRef.current = Number.NaN;
    setProgress(0.36);
  }, [topicId]);

  useEffect(() => {
    stateRef.current.topicId = topicId;
    if (Math.abs(progress - lastEmittedProgressRef.current) > 1e-6) {
      stateRef.current.progress = progress;
    }
    stateRef.current.isPlaying = isPlaying;
    stateRef.current.speed = speed;
    requestRenderRef.current?.();
  }, [topicId, progress, isPlaying, speed]);

  // -------------------------------------------------------------------------
  // 3D Blueprint Scene Builder Covering ALL Remaining Chapters & Topics
  // -------------------------------------------------------------------------
  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    renderer.shadowMap.enabled = !isSoftwareGl;

    const w0 = Math.max(320, container.clientWidth || 720);
    const h0 = Math.max(200, container.clientHeight || 270);
    renderer.setSize(w0, h0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'none';

    const scene = new THREE.Scene();
    const initialBg = document.documentElement.classList.contains('dark') ? 0x091117 : 0xf1f5f9;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.Fog(initialBg, 11, 28);

    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    const camera = new THREE.PerspectiveCamera(38, w0 / h0, 0.1, 60);
    camera.position.set(1.6, 1.45, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0, 0);
    controls.minDistance = 2.2;
    controls.maxDistance = 12;
    controls.update();

    let camAuto = true;
    controls.addEventListener('start', () => {
      camAuto = false;
    });

    scene.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.05));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(5, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    scene.add(keyLight);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.8);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const gridHelper = new THREE.GridHelper(16, 24, 0x64748b, 0x94a3b8);
    gridHelper.position.y = -1.35;
    const gMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    for (const gm of gMats) {
      gm.transparent = true;
      gm.opacity = document.documentElement.classList.contains('dark') ? 0.55 : 0.35;
    }
    scene.add(gridHelper);
    sceneThemeRef.current = { scene, grid: gridHelper };

    const stage = new THREE.Group();
    scene.add(stage);

    const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.78 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.45 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.48, roughness: 0.28 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.5, roughness: 0.28 });
    const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.55, roughness: 0.28 });
    const violetMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, emissive: 0x7e22ce, emissiveIntensity: 0.45, roughness: 0.3 });
    markSharedMaterials(steelMat, darkMat, cyanMat, orangeMat, redMat, violetMat);

    let updater: (p: number, elapsed: number) => void = () => {};

    const buildTopicStage = (tid: TopicAnimId) => {
      disposeThreeTree(stage, { includeShared: false });
      stage.clear();

      if (tid === 'ch01' || tid === 'ch04') {
        // Double-shear clevis pin + outer forks + inclined oblique cut plane
        const bladeGeo = new THREE.BoxGeometry(2.0, 0.5, 0.26);
        const blade = new THREE.Mesh(bladeGeo, steelMat);
        blade.position.set(-0.55, 0, 0);
        const topLug = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.18), darkMat);
        topLug.position.set(0.75, 0, 0.28);
        const botLug = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 0.18), darkMat);
        botLug.position.set(0.75, 0, -0.28);

        // Pin split into center shear core & outer lug ends
        const pinMid = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 20), cyanMat.clone());
        pinMid.rotation.x = Math.PI / 2;
        const pinOut = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.82, 20), steelMat);
        pinOut.rotation.x = Math.PI / 2;

        // Oblique cut plane ring showing 45-deg shear stress on axial tension
        const cutRing = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.62, 0.34),
          orangeMat.clone()
        );
        cutRing.rotation.z = Math.PI / 4;
        cutRing.position.set(-1.05, 0, 0);

        const arrL = makeArrow(cyanMat, 0.48);
        arrL.rotation.z = Math.PI / 2;
        arrL.position.set(-1.9, 0, 0);
        const arrR = makeArrow(redMat, 0.48);
        arrR.rotation.z = -Math.PI / 2;
        arrR.position.set(2.05, 0, 0);

        stage.add(blade, topLug, botLug, pinMid, pinOut, cutRing, arrL, arrR);

        updater = (p) => {
          const pull = p * 0.26;
          blade.position.x = -0.55 - pull;
          pinMid.position.x = -pull * 0.9;
          topLug.position.x = 0.75 + pull;
          botLug.position.x = 0.75 + pull;
          pinOut.position.x = pull * 0.45;
          const pinMat = pinMid.material as THREE.MeshStandardMaterial;
          femColor(p, false, pinMat.color);
          pinMat.emissive.copy(pinMat.color);
          pinMat.emissiveIntensity = 0.35 + p * 0.6;
        };
      } else if (tid === 'ch02' || tid === 'ch13') {
        // Elastic Strain Block (Poisson contraction) + Shear Grid Distortion + 3-Arm Strain Rosette
        const plateGeo = new THREE.BoxGeometry(2.2, 1.4, 0.35, 16, 12, 2);
        const plateState = prepGeo(plateGeo);
        const plateMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.5 });
        const plate = new THREE.Mesh(plateGeo, plateMat);
        stage.add(plate);

        // 3-Arm Strain Rosette needles on front face (0°, 45°, 90°)
        const arm0 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.04), cyanMat);
        arm0.position.set(0.32, 0, 0.22);
        const arm45 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.04), orangeMat);
        arm45.rotation.z = Math.PI / 4;
        arm45.position.set(0.22, 0.22, 0.22);
        const arm90 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.05, 0.04), violetMat);
        arm90.rotation.z = Math.PI / 2;
        arm90.position.set(0, 0.32, 0.22);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), steelMat);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(0, 0, 0.22);
        stage.add(arm0, arm45, arm90, hub);

        updater = (p) => {
          const eps = p * 0.26;
          const nuEps = -0.32 * eps;
          const gamma = tid === 'ch02' ? p * 0.24 : p * 0.16;
          const pos = plateGeo.attributes.position as THREE.BufferAttribute;
          const col = plateState.colorAttr;
          for (let i = 0; i < pos.count; i++) {
            const ox = plateState.orig[i * 3];
            const oy = plateState.orig[i * 3 + 1];
            const oz = plateState.orig[i * 3 + 2];
            pos.setXYZ(i, ox * (1 + eps) + oy * gamma, oy * (1 + nuEps), oz * (1 + nuEps));
            femColor(p * (0.4 + 0.6 * Math.abs(ox / 1.1)), false, _c);
            col.setXYZ(i, _c.r, _c.g, _c.b);
          }
          pos.needsUpdate = true;
          col.needsUpdate = true;
          plateGeo.computeVertexNormals();
          arm0.scale.set(1 + eps * 1.4, 1, 1);
          arm90.scale.set(1 + nuEps * 1.4, 1, 1);
          arm45.scale.set(1 + (eps + gamma) * 0.85, 1, 1);
        };
      } else if (tid === 'ch03') {
        // Dual UTM: Steel Tensile Necking vs Concrete Brittle 45° Shear Crush
        const lPts: THREE.Vector2[] = [];
        for (let i = 0; i <= 28; i++) {
          const s = i / 28;
          const y = (s - 0.5) * 1.85;
          const r = Math.abs(s - 0.5) > 0.33 ? 0.24 : 0.14;
          lPts.push(new THREE.Vector2(r, y));
        }
        const stGeo = new THREE.LatheGeometry(lPts, 24);
        const stState = prepGeo(stGeo);
        const stMesh = new THREE.Mesh(
          stGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.78 })
        );
        stMesh.position.set(-1.35, 0, 0);

        const coGeo = new THREE.CylinderGeometry(0.36, 0.36, 1.6, 24, 16);
        const coState = prepGeo(coGeo);
        const coMesh = new THREE.Mesh(
          coGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88, metalness: 0.05 })
        );
        coMesh.position.set(1.35, 0, 0);

        const platL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.7), steelMat);
        const platR = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.7), steelMat);
        const baseL = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.8), darkMat);
        baseL.position.set(-1.35, -1.0, 0);
        const baseR = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.8), darkMat);
        baseR.position.set(1.35, -1.0, 0);

        const diagCrack = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.8), orangeMat);
        diagCrack.rotation.z = Math.PI / 4;
        diagCrack.position.set(1.35, 0, 0);
        diagCrack.visible = false;

        stage.add(stMesh, coMesh, platL, platR, baseL, baseR, diagCrack);

        updater = (p) => {
          const elong = p * 0.35;
          const neck = p > 0.6 ? (p - 0.6) * 1.4 : 0;
          const sp = stGeo.attributes.position as THREE.BufferAttribute;
          const sc = stState.colorAttr;
          for (let i = 0; i < sp.count; i++) {
            const ox = stState.orig[i * 3];
            const oy = stState.orig[i * 3 + 1];
            const oz = stState.orig[i * 3 + 2];
            const yn = (oy + 0.925) / 1.85;
            const bell = Math.exp(-Math.pow((yn - 0.5) / 0.14, 2));
            const rad = Math.abs(yn - 0.5) < 0.33 ? 1 - neck * bell * 0.55 : 1;
            sp.setXYZ(i, ox * rad, oy * (1 + elong), oz * rad);
            femColor(neck > 0.05 && bell > 0.4 ? 0.65 + p * 0.35 : -p * 0.8, true, _c);
            sc.setXYZ(i, _c.r, _c.g, _c.b);
          }
          sp.needsUpdate = true;
          sc.needsUpdate = true;
          stGeo.computeVertexNormals();
          platL.position.set(-1.35, 0.95 + elong * 0.95, 0);

          const cShort = p * 0.14;
          const cp = coGeo.attributes.position as THREE.BufferAttribute;
          const cc = coState.colorAttr;
          for (let i = 0; i < cp.count; i++) {
            const ox = coState.orig[i * 3];
            const oy = coState.orig[i * 3 + 1];
            const oz = coState.orig[i * 3 + 2];
            const split = p > 0.72 && oy > ox * 0.85 ? (p - 0.72) * 0.55 : 0;
            const lat = 1 + p * 0.09;
            cp.setXYZ(i, ox * lat + split, oy * (1 - cShort) - split * 0.5, oz * lat);
            femColor(Math.min(1, p * 0.9), false, _c);
            cc.setXYZ(i, _c.r, _c.g, _c.b);
          }
          cp.needsUpdate = true;
          cc.needsUpdate = true;
          coGeo.computeVertexNormals();
          platR.position.set(1.35, 0.85 - cShort * 0.85, 0);
          diagCrack.visible = p > 0.72;
        };
      } else if (tid === 'ch05') {
        // Side-by-Side Tension I-Column vs Compression Buckling I-Column
        const colH = 2.05;
        const tGeo = createExtrudedWSection(colH, 32, true);
        const tState = prepGeo(tGeo);
        const femMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.6 });
        const tMesh = new THREE.Mesh(tGeo, femMat);
        tMesh.position.set(-1.35, -0.05, 0);

        const cGeo = createExtrudedWSection(colH, 32, true);
        const cState = prepGeo(cGeo);
        const cMesh = new THREE.Mesh(cGeo, femMat.clone());
        cMesh.position.set(1.35, -0.05, 0);

        const plinthL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.9), darkMat);
        plinthL.position.set(-1.35, -1.16, 0);
        const plinthR = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.16, 0.9), darkMat);
        plinthR.position.set(1.35, -1.16, 0);

        const upArrow = makeArrow(cyanMat, 0.5);
        upArrow.rotation.z = Math.PI;
        const dnArrow = makeArrow(orangeMat, 0.5);

        const sparkInst = new THREE.InstancedMesh(
          new THREE.DodecahedronGeometry(0.032, 0),
          new THREE.MeshBasicMaterial({ color: 0xfdba74 }),
          20
        );
        sparkInst.frustumCulled = false;
        stage.add(tMesh, cMesh, plinthL, plinthR, upArrow, dnArrow, sparkInst);

        updater = (p, elapsed) => {
          const stretch = p * 0.25;
          const neck = p > 0.6 ? (p - 0.6) * 1.1 : 0;
          const tp = tGeo.attributes.position as THREE.BufferAttribute;
          const tc = tState.colorAttr;
          for (let i = 0; i < tp.count; i++) {
            const ox = tState.orig[i * 3];
            const oy = tState.orig[i * 3 + 1];
            const oz = tState.orig[i * 3 + 2];
            const yn = (oy + colH * 0.5) / colH;
            const bell = Math.exp(-Math.pow((yn - 0.5) / 0.18, 2));
            const k = 1 - p * 0.08 - neck * bell;
            tp.setXYZ(i, ox * k, oy * (1 + stretch) + stretch * colH * 0.5, oz * k);
            femColor(neck > 0.1 && bell > 0.5 ? 0.85 : -p * 0.9, true, _c);
            tc.setXYZ(i, _c.r, _c.g, _c.b);
          }
          tp.needsUpdate = true;
          tc.needsUpdate = true;
          tGeo.computeVertexNormals();
          upArrow.position.set(-1.35, 1.08 + stretch * colH, 0);

          const shorten = p * 0.2;
          const buckle = p > 0.56 ? Math.pow((p - 0.56) / 0.44, 1.35) * 0.42 : 0;
          const cp = cGeo.attributes.position as THREE.BufferAttribute;
          const cc = cState.colorAttr;
          for (let i = 0; i < cp.count; i++) {
            const ox = cState.orig[i * 3];
            const oy = cState.orig[i * 3 + 1];
            const oz = cState.orig[i * 3 + 2];
            const yn = (oy + colH * 0.5) / colH;
            const sm = Math.sin(Math.PI * yn);
            cp.setXYZ(i, ox * (1 + p * 0.18 * sm) + buckle * sm, (oy + colH * 0.5) * (1 - shorten) - colH * 0.5, oz * (1 + p * 0.18 * sm));
            femColor(Math.min(1, p * 0.65 + sm * buckle * 1.4), false, _c);
            cc.setXYZ(i, _c.r, _c.g, _c.b);
          }
          cp.needsUpdate = true;
          cc.needsUpdate = true;
          cGeo.computeVertexNormals();
          dnArrow.position.set(1.35, 1.15 - shorten * colH + 0.55, 0);

          if (p > 0.72) {
            sparkInst.visible = true;
            const b = (elapsed * 2.5) % 1;
            for (let s = 0; s < 20; s++) {
              const ang = s * 2.4;
              _v.set(1.35 + buckle + Math.cos(ang) * b * 0.45, Math.sin(ang) * b * 0.45 - b * b * 0.3, (s % 3 - 1) * 0.15);
              const sc = Math.max(0.02, 1 - b);
              _s.set(sc, sc, sc);
              _q.identity();
              _m.compose(_v, _q, _s);
              sparkInst.setMatrixAt(s, _m);
            }
            sparkInst.instanceMatrix.needsUpdate = true;
          } else {
            sparkInst.visible = false;
          }
        };
      } else if (tid === 'ch06') {
        // Torsion Shaft with Twisting Longitudinal Lines & Radial Stress Colors
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.6, 1.2), darkMat);
        wall.position.set(-1.85, 0, 0);
        const shaftGeo = new THREE.CylinderGeometry(0.42, 0.42, 3.2, 28, 30);
        shaftGeo.rotateZ(Math.PI / 2);
        const shaftState = prepGeo(shaftGeo);
        const shaftMesh = new THREE.Mesh(
          shaftGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.72 })
        );
        const wireGeo = new THREE.CylinderGeometry(0.425, 0.425, 3.2, 16, 20);
        wireGeo.rotateZ(Math.PI / 2);
        const wireState = prepGeo(wireGeo);
        const wireMesh = new THREE.Mesh(
          wireGeo,
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.48 })
        );
        const torqRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 10, 28, Math.PI * 1.4), orangeMat);
        torqRing.rotation.y = Math.PI / 2;
        torqRing.position.set(1.7, 0, 0);
        stage.add(wall, shaftMesh, wireMesh, torqRing);

        updater = (p) => {
          const maxPhi = p * 1.15;
          const pos = shaftGeo.attributes.position as THREE.BufferAttribute;
          const wPos = wireGeo.attributes.position as THREE.BufferAttribute;
          const col = shaftState.colorAttr;
          for (let i = 0; i < pos.count; i++) {
            const ox = shaftState.orig[i * 3];
            const oy = shaftState.orig[i * 3 + 1];
            const oz = shaftState.orig[i * 3 + 2];
            const xNorm = (ox + 1.6) / 3.2;
            const phi = maxPhi * xNorm;
            const c = Math.cos(phi);
            const s = Math.sin(phi);
            pos.setXYZ(i, ox, oy * c - oz * s, oy * s + oz * c);
            const rho = Math.sqrt(oy * oy + oz * oz) / 0.42;
            femColor(p * rho, false, _c);
            col.setXYZ(i, _c.r, _c.g, _c.b);
          }
          for (let i = 0; i < wPos.count; i++) {
            const ox = wireState.orig[i * 3];
            const oy = wireState.orig[i * 3 + 1];
            const oz = wireState.orig[i * 3 + 2];
            const xNorm = (ox + 1.6) / 3.2;
            const phi = maxPhi * xNorm;
            wPos.setXYZ(i, ox, oy * Math.cos(phi) - oz * Math.sin(phi), oy * Math.sin(phi) + oz * Math.cos(phi));
          }
          pos.needsUpdate = true;
          wPos.needsUpdate = true;
          col.needsUpdate = true;
          shaftGeo.computeVertexNormals();
          torqRing.rotation.x = maxPhi;
        };
      } else if (tid === 'ch08' || tid === 'ch09') {
        // Cutaway Cross Section: Linear Bending σ (Ch 8) OR Parabolic Transverse Shear τ + Ply Slip (Ch 9)
        const block = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.5, 0.8), darkMat);
        block.position.set(-0.75, 0, 0);
        const na = new THREE.Mesh(
          new THREE.PlaneGeometry(1.8, 0.95),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
        );
        na.rotation.x = Math.PI / 2;
        na.position.set(0.2, 0, 0);
        stage.add(block, na);

        const bars: Array<{ mesh: THREE.Mesh; yn: number }> = [];
        for (let r = 0; r < 9; r++) {
          const yn = 1 - (2 * r) / 8;
          const m = new THREE.MeshStandardMaterial({
            color: tid === 'ch08' ? (yn >= 0 ? 0xef4444 : 0x06b6d4) : 0x10b981,
            emissive: tid === 'ch08' ? (yn >= 0 ? 0xdc2626 : 0x0891b2) : 0x059669,
            emissiveIntensity: 0.55,
          });
          const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.085, 0.58), m);
          stage.add(mesh);
          bars.push({ mesh, yn });
        }

        updater = (p) => {
          bars.forEach(({ mesh, yn }) => {
            if (tid === 'ch08') {
              const mag = Math.max(0.03, Math.abs(yn) * (0.35 + 0.85 * p));
              mesh.scale.set(mag, 1, 1);
              const dir = yn >= 0 ? 1 : -1;
              mesh.position.set(-0.2 + dir * mag * 0.5, yn * 0.65, 0);
            } else {
              const para = Math.max(0.05, (1 - yn * yn) * (0.4 + 0.9 * p));
              mesh.scale.set(para, 1, 1);
              mesh.position.set(-0.2 + para * 0.5, yn * 0.65, 0);
              const m = mesh.material as THREE.MeshStandardMaterial;
              femColor(1 - yn * yn, false, m.color);
              m.emissive.copy(m.color);
            }
          });
        };
      } else if (tid === 'ch11') {
        // Indeterminate Propped Cantilever: Compare Redundant Roller Support
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.5, 1.0), darkMat);
        wall.position.set(-1.95, 0, 0);
        const beamLen = 3.5;
        const beamGeo = createExtrudedWSection(beamLen, 42, false);
        const bState = prepGeo(beamGeo);
        const beam = new THREE.Mesh(
          beamGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.7 })
        );
        beam.position.set(-0.02, 0.05, 0);

        const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.55, 20), cyanMat);
        roller.rotation.x = Math.PI / 2;
        roller.position.set(1.65, -0.4, 0);
        const loadArr = makeArrow(redMat, 0.52);
        loadArr.position.set(0.0, 0.72, 0);
        stage.add(wall, beam, roller, loadArr);

        updater = (p) => {
          const amp = p * 0.35;
          const pos = beamGeo.attributes.position as THREE.BufferAttribute;
          const col = bState.colorAttr;
          for (let i = 0; i < pos.count; i++) {
            const ox = bState.orig[i * 3];
            const oy = bState.orig[i * 3 + 1];
            const oz = bState.orig[i * 3 + 2];
            const xNorm = (ox + beamLen * 0.5) / beamLen; // 0 fixed, 1 roller
            // Propped cantilever shape: w(0)=0, w'(0)=0, w(1)=0
            const shape = Math.sin(Math.PI * xNorm) * Math.sin(Math.PI * xNorm * 0.75);
            pos.setXYZ(i, ox, oy - amp * shape, oz);
            femColor(p * (0.3 + 0.7 * Math.abs(Math.cos(Math.PI * xNorm))), false, _c);
            col.setXYZ(i, _c.r, _c.g, _c.b);
          }
          pos.needsUpdate = true;
          col.needsUpdate = true;
          beamGeo.computeVertexNormals();
          loadArr.scale.set(1, 0.65 + p * 0.6, 1);
        };
      } else if (tid === 'ch12') {
        // Rotating 3D Stress Cube (theta) + Normal & Shear Arrows
        const cubeGroup = new THREE.Group();
        const cube = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), steelMat);
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(1.17, 1.17, 1.17),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
        );
        const sX = makeArrow(redMat, 0.45);
        sX.rotation.z = -Math.PI / 2;
        sX.position.set(0.95, 0, 0);
        const sXm = makeArrow(redMat, 0.45);
        sXm.rotation.z = Math.PI / 2;
        sXm.position.set(-0.95, 0, 0);
        const sY = makeArrow(cyanMat, 0.42);
        sY.rotation.z = Math.PI;
        sY.position.set(0, 0.95, 0);
        cubeGroup.add(cube, wire, sX, sXm, sY);
        stage.add(cubeGroup);

        updater = (p) => {
          const theta = p * Math.PI;
          cubeGroup.rotation.z = theta * 0.5;
          const sc = 0.6 + 0.55 * Math.abs(Math.cos(theta));
          sX.scale.set(1, sc, 1);
          sXm.scale.set(1, sc, 1);
        };
      } else if (tid === 'ch14') {
        // Thin-Walled Cylindrical Pressure Vessel (Hoop vs Axial arrows)
        const vesselGeo = new THREE.CylinderGeometry(0.75, 0.75, 2.5, 28, 16);
        vesselGeo.rotateZ(Math.PI / 2);
        const vState = prepGeo(vesselGeo);
        const vessel = new THREE.Mesh(
          vesselGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.72 })
        );
        const hoopRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.032, 10, 32), orangeMat);
        hoopRing1.rotation.y = Math.PI / 2;
        hoopRing1.position.set(-0.45, 0, 0);
        const hoopRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.032, 10, 32), orangeMat);
        hoopRing2.rotation.y = Math.PI / 2;
        hoopRing2.position.set(0.45, 0, 0);
        const axialArr = makeArrow(cyanMat, 0.48);
        axialArr.rotation.z = -Math.PI / 2;
        axialArr.position.set(1.65, 0, 0);
        stage.add(vessel, hoopRing1, hoopRing2, axialArr);

        updater = (p) => {
          const swell = p * 0.16;
          const pos = vesselGeo.attributes.position as THREE.BufferAttribute;
          const col = vState.colorAttr;
          for (let i = 0; i < pos.count; i++) {
            const ox = vState.orig[i * 3];
            const oy = vState.orig[i * 3 + 1];
            const oz = vState.orig[i * 3 + 2];
            const mid = Math.cos((ox / 2.5) * Math.PI);
            const rScale = 1 + swell * (0.4 + 0.6 * mid);
            pos.setXYZ(i, ox * (1 + swell * 0.35), oy * rScale, oz * rScale);
            femColor(p * (0.5 + 0.5 * mid), false, _c);
            col.setXYZ(i, _c.r, _c.g, _c.b);
          }
          pos.needsUpdate = true;
          col.needsUpdate = true;
          vesselGeo.computeVertexNormals();
          hoopRing1.scale.setScalar(1 + swell);
          hoopRing2.scale.setScalar(1 + swell);
          axialArr.scale.set(1, 0.65 + p * 0.55, 1);
        };
      } else if (tid === 'ch15') {
        // Combined Loading P + M + T Post
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.5), darkMat);
        base.position.set(0, -1.15, 0);
        const postGeo = new THREE.CylinderGeometry(0.28, 0.28, 2.0, 24, 24);
        const pState = prepGeo(postGeo);
        const post = new THREE.Mesh(
          postGeo,
          new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.7 })
        );
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 0.22), steelMat);
        arm.position.set(0.55, 0.92, 0);
        const forceP = makeArrow(redMat, 0.5);
        forceP.position.set(1.12, 1.48, 0);
        stage.add(base, post, arm, forceP);

        updater = (p) => {
          const bend = p * 0.26;
          const pos = postGeo.attributes.position as THREE.BufferAttribute;
          const col = pState.colorAttr;
          for (let i = 0; i < pos.count; i++) {
            const ox = pState.orig[i * 3];
            const oy = pState.orig[i * 3 + 1];
            const oz = pState.orig[i * 3 + 2];
            const yn = (oy + 1.0) / 2.0;
            pos.setXYZ(i, ox + bend * yn * yn, oy, oz);
            const heat = p * (0.45 + 0.55 * Math.abs(ox / 0.28) * (1 - yn * 0.5));
            femColor(heat, false, _c);
            col.setXYZ(i, _c.r, _c.g, _c.b);
          }
          pos.needsUpdate = true;
          col.needsUpdate = true;
          postGeo.computeVertexNormals();
          arm.position.set(0.55 + bend, 0.92, 0);
          arm.rotation.z = -bend * 0.45;
          forceP.position.set(1.12 + bend, 1.48 - bend * 0.2, 0);
        };
      } else if (tid === 'ch16') {
        // Centroid & Parallel-Axis Theorem: Flanges expanding distance d from NA
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.0, 1.6), darkMat);
        const topF = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.6), orangeMat);
        const botF = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.6), cyanMat);
        const naPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(1.8, 1.8),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
        );
        naPlane.rotation.x = Math.PI / 2;
        stage.add(web, topF, botF, naPlane);

        updater = (p) => {
          const d = 0.58 + p * 0.48;
          web.scale.set(1, d * 1.9, 1);
          topF.position.y = d;
          botF.position.y = -d;
        };
      } else {
        // rc_flow: Reinforced Concrete Frame with Rebar Cage & Soil Force Flow Particles
        const span = 3.8;
        const soil = new THREE.Mesh(
          new THREE.BoxGeometry(5.6, 0.26, 1.8),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.95 })
        );
        soil.position.set(0, -1.18, 0);
        stage.add(soil);

        [-span * 0.5, span * 0.5].forEach((cx) => {
          const foot = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 1.05), darkMat);
          foot.position.set(cx, -0.94, 0);
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.75, 0.38), steelMat);
          col.position.set(cx, 0.05, 0);
          stage.add(foot, col);
        });

        const girder = new THREE.Mesh(
          new THREE.BoxGeometry(span + 0.4, 0.52, 0.46),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.34, depthWrite: false })
        );
        girder.position.set(0, 1.02, 0);
        const compZone = new THREE.Mesh(new THREE.BoxGeometry(span - 0.2, 0.16, 0.38), orangeMat);
        compZone.position.set(0, 1.16, 0);
        stage.add(girder, compZone);

        [-0.12, 0, 0.12].forEach((rz) => {
          const rebar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, span + 0.15, 8), cyanMat);
          rebar.rotation.z = Math.PI / 2;
          rebar.position.set(0, 0.84, rz);
          stage.add(rebar);
        });

        const flowInst = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.045, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xfbbf24 }),
          32
        );
        flowInst.frustumCulled = false;
        stage.add(flowInst);

        updater = (p, elapsed) => {
          const sp = 0.35 + p * 0.45;
          for (let i = 0; i < 32; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const ph = (elapsed * sp + i / 32) % 1;
            const px = ph < 0.45 ? side * (ph / 0.45) * (span * 0.5) : side * (span * 0.5);
            const py = ph < 0.45 ? 1.12 - (ph / 0.45) * 0.1 : 1.02 - ((ph - 0.45) / 0.55) * 1.98;
            _v.set(px, py, ((i % 3) - 1) * 0.06);
            _s.setScalar(0.85 + 0.35 * Math.sin(ph * Math.PI));
            _q.identity();
            _m.compose(_v, _q, _s);
            flowInst.setMatrixAt(i, _m);
          }
          flowInst.instanceMatrix.needsUpdate = true;
        };
      }
    };

    let builtId: TopicAnimId | '' = '';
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

      if (stateRef.current.topicId !== builtId) {
        builtId = stateRef.current.topicId;
        buildTopicStage(builtId);
        camAuto = true;
        progressThrottler.reset();
      }

      if (stateRef.current.resetTick !== lastReset) {
        lastReset = stateRef.current.resetTick;
        camAuto = true;
      }

      if (camAuto) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 1.5, 5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.25, 5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 5.1, 5, dt);
        if (Math.abs(camera.position.z - 5.1) < 0.03) camAuto = false;
      }

      if (stateRef.current.isPlaying) {
        elapsed += dt * stateRef.current.speed;
        const np = (elapsed * 0.16) % 1;
        stateRef.current.progress = np;
        if (progressThrottler.shouldEmit(np, now)) {
          lastEmittedProgressRef.current = np;
          setProgress(np);
        }
      }

      updater(stateRef.current.progress, elapsed);
      const controlsChanged = controls.update();
      renderer.render(scene, camera);

      const shouldContinue = stateRef.current.isPlaying || camAuto || controlsChanged;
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

    // Ensure initial topic stage is built before first compile/render
    builtId = stateRef.current.topicId;
    buildTopicStage(builtId);
    if (!isSoftwareGl) renderer.compile(scene, camera);

    if (visibility.isVisible()) {
      tick();
    } else {
      container.dataset.webglActive = 'paused';
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(320, container.clientWidth || 720);
      const h = Math.max(200, container.clientHeight || 270);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
      renderer.setSize(w, h);
      wakeRender();
    };
    window.addEventListener('resize', onResize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(container);

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      sceneThemeRef.current = { scene: null, grid: null };
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      controls.removeEventListener('change', wakeRender);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      visibility.dispose();
      scheduler.cancel();
      controls.dispose();
      disposeThreeTree(scene, { includeShared: true });
      steelMat.dispose();
      darkMat.dispose();
      cyanMat.dispose();
      orangeMat.dispose();
      redMat.dispose();
      violetMat.dispose();
      studioEnv.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  // Synchronized Blueprint SVG Companion Plot tailored to each topic!
  const blueprintPlot = useMemo(() => {
    const p = Math.max(0.05, Math.min(1, progress));
    const axisStroke = isDark ? '#475569' : '#94a3b8';
    const trackFill = isDark ? '#0f1b24' : '#e2e8f0';
    const trackStroke = isDark ? '#334155' : '#cbd5e1';
    const accentText = isDark ? '#38bdf8' : '#0369a1';
    const secondaryText = isDark ? '#64B5FF' : '#0066D6';
    const intensityLabel =
      langMode === 'en'
        ? `Load / Phase Intensity: ${Math.round(p * 100)}%`
        : `شدت بارگذاری / فاز انیمیشن: ${Math.round(p * 100)}٪`;

    if (topicId === 'ch03') {
      const sx = 24 + p * 145;
      const sy = p < 0.25 ? 88 - (p / 0.25) * 56 : p < 0.7 ? 32 - ((p - 0.25) / 0.45) * 14 : 18 + ((p - 0.7) / 0.3) * 16;
      const cx = 24 + Math.min(0.73, p) * 65;
      const cy = p < 0.72 ? 88 - Math.pow(p / 0.72, 0.7) * 44 : 44 + ((p - 0.72) / 0.28) * 18;
      return (
        <svg viewBox="0 0 230 98" className="w-full h-24" direction="ltr">
          <line x1="24" y1="10" x2="24" y2="88" stroke={axisStroke} strokeWidth="1.2" />
          <line x1="24" y1="88" x2="210" y2="88" stroke={axisStroke} strokeWidth="1.2" />
          <path d="M 24 88 L 60 32 L 74 32 Q 112 18 140 18 Q 160 20 176 38" fill="none" stroke="#0284c7" strokeWidth="2.4" />
          <path d="M 24 88 Q 48 48 70 44 L 78 62" fill="none" stroke="#007AFF" strokeWidth="2.4" />
          <circle cx={sx.toFixed(1)} cy={sy.toFixed(1)} r="4" fill="#0284c7" stroke="#fff" strokeWidth="1.2" />
          <circle cx={cx.toFixed(1)} cy={cy.toFixed(1)} r="4" fill="#007AFF" stroke="#fff" strokeWidth="1.2" />
          <text x="112" y="14" fontSize="8.5" fill={accentText} fontWeight="700">Steel 520 kN (Ductile)</text>
          <text x="82" y="58" fontSize="8.5" fill={secondaryText} fontWeight="700">Concrete 300 kN (45° Crush)</text>
        </svg>
      );
    }
    if (topicId === 'ch12') {
      const ang = p * Math.PI * 2;
      const px = 115 + 36 * Math.cos(ang);
      const py = 49 - 36 * Math.sin(ang);
      return (
        <svg viewBox="0 0 230 98" className="w-full h-24" direction="ltr">
          <line x1="20" y1="49" x2="210" y2="49" stroke={axisStroke} strokeWidth="1.1" />
          <line x1="115" y1="8" x2="115" y2="90" stroke={axisStroke} strokeWidth="1.1" />
          <circle cx="115" cy="49" r="36" fill="rgba(2,132,199,0.12)" stroke="#0284c7" strokeWidth="2" />
          <line x1="115" y1="49" x2={px.toFixed(1)} y2={py.toFixed(1)} stroke="#007AFF" strokeWidth="2" />
          <circle cx={px.toFixed(1)} cy={py.toFixed(1)} r="4.2" fill="#007AFF" stroke="#fff" strokeWidth="1.2" />
          <text x="158" y="44" fontSize="8.5" fill={accentText} fontWeight="700">σ₁ = σ_avg + R</text>
          <text x="158" y="60" fontSize="8.5" fill={secondaryText} fontWeight="700">2θ = {((ang * 180) / Math.PI).toFixed(0)}°</text>
        </svg>
      );
    }
    // Universal Animated Load-Response Curve for Topic
    const barW = 24 + p * 170;
    return (
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span dir="ltr" className="font-mono-tabular font-bold text-[#173B59] dark:text-[#CBD6DF]">
            {meta.eq}
          </span>
          <span className="font-semibold text-[#0369A1] dark:text-[#38BDF8] font-mono-tabular">
            {intensityLabel}
          </span>
        </div>
        <svg viewBox="0 0 230 22" className="w-full h-5" direction="ltr" aria-hidden="true">
          <rect x="2" y="4" width="226" height="14" rx="5" fill={trackFill} stroke={trackStroke} strokeWidth="1" />
          <rect x="2" y="4" width={(barW + 30).toFixed(1)} height="14" rx="5" fill={p > 0.72 ? '#007AFF' : '#0284C7'} />
        </svg>
      </div>
    );
  }, [topicId, progress, meta.eq, isDark, langMode]);

  return (
    <div className="rounded-2xl overflow-hidden border border-[#173B59]/15 dark:border-slate-700/80 bg-[#F8FAFC] dark:bg-[#091117] text-[#0F273B] dark:text-slate-100 shadow-sm">
      <div className="px-4 py-2.5 border-b border-[#173B59]/12 dark:border-slate-800 bg-white/90 dark:bg-[#0D1720] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 font-bold text-[#173B59] dark:text-cyan-300">
            <Cpu className="w-4 h-4 text-[#007AFF] dark:text-cyan-400" />
            <span>{t(meta.fa, meta.en)}</span>
          </div>
          <div className="text-[11px] text-[#546778] dark:text-slate-400">{langMode === 'en' ? meta.subEn : meta.subFa}</div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="px-3 py-1 rounded-lg font-semibold bg-[#007AFF] hover:bg-[#0066D6] text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? t('توقف', 'Pause') : t('پخش', 'Play')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetCamTick.current += 1;
              stateRef.current.resetTick = resetCamTick.current;
              requestRenderRef.current?.();
            }}
            className="px-2.5 py-1 rounded-lg bg-[#E9F0F7] hover:bg-[#DCE7F2] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#173B59] dark:text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t('دوربین', 'Reset')}</span>
          </button>
        </div>
      </div>

      <div className="relative bg-[#F1F5F9] dark:bg-[#091117]">
        <div
          ref={mountRef}
          className={`w-full ${compact ? 'h-[235px] sm:h-[275px]' : 'h-[290px] sm:h-[340px]'}`}
        />
        {webglError && (
          <div className="p-4 text-center text-xs text-[#455A6B] dark:text-slate-300">
            {t(
              'نمایشگر WebGL در دسترس نیست — نمودارهای تحلیلی زیر فعال هستند.',
              'WebGL unavailable — analytical plots active below.'
            )}
          </div>
        )}
      </div>

      {/* Synchronized Blueprint Analytics + Collapsible Bottom Dock */}
      <div className="px-4 py-2.5 border-t border-[#173B59]/12 dark:border-slate-800 bg-white/85 dark:bg-[#081016]">
        {blueprintPlot}
      </div>

      <div className="border-t border-[#173B59]/12 dark:border-slate-800 bg-[#F4F8FC] dark:bg-[#0D1720] px-3.5 py-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            className="font-semibold text-[#173B59] hover:text-[#007AFF] dark:text-slate-300 dark:hover:text-cyan-300 flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#007AFF] dark:text-cyan-400" />
            <span>{dockOpen ? t('بستن پنل کنترل', 'Hide Controls') : t('باز کردن پنل کنترل', 'Show Controls')}</span>
            {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          <span className="text-[11px] text-[#546778] dark:text-slate-400">{t('چرخش با موس · اسکرول زوم', 'Drag Orbit · Scroll Zoom')}</span>
        </div>

        {dockOpen && (
          <div className="pt-2 mt-1.5 border-t border-[#173B59]/10 dark:border-slate-800/80 flex flex-wrap items-center gap-4 text-xs">
            <label className="flex-1 min-w-[180px] space-y-1">
              <div className="flex justify-between font-semibold text-[#223546] dark:text-slate-300">
                <span>{t('پیشروی بار / تایم‌لاین انیمیشن', 'Animation Scrub')}</span>
                <span className="font-mono-tabular text-[#007AFF] dark:text-cyan-300" dir="ltr">{Math.round(progress * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.99}
                step={0.01}
                value={progress}
                onChange={(e) => {
                  setIsPlaying(false);
                  setProgress(parseFloat(e.target.value));
                }}
                className="w-full accent-[#007AFF] cursor-pointer"
              />
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-[#546778] dark:text-slate-400">{t('سرعت:', 'Speed:')}</span>
              {[0.5, 1, 1.6].map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setSpeed(sp)}
                  className={`px-2 py-1 rounded font-mono-tabular font-semibold cursor-pointer ${
                    speed === sp
                      ? 'bg-[#007AFF] text-white'
                      : 'bg-[#E9F0F7] dark:bg-slate-800 text-[#173B59] dark:text-slate-300'
                  }`}
                >
                  {sp}×
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
