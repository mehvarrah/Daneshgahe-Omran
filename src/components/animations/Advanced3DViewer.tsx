import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { LangMode } from '../views/ChapterSandbox';
import {
  attachViewportResizeObserver,
  configureInteractiveWebGLCanvas,
  createStudioEnvironment,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeThreeTree,
  disposeWebGLRenderer,
  getAdaptivePixelRatio,
} from '../../platform/webgl/webgl_lifecycle';
import { portraitFov } from '../../platform/webgl/portrait_fov';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';

import { evaluateBucklingModeShape } from '../../lib/mechanics/advanced_mechanics_math';
export { evaluateBucklingModeShape };

interface Advanced3DViewerProps {
  mode: 'buckling' | 'fracture' | 'ltb';
  langMode: LangMode;
  colK?: number;
  eccRatio?: number; // 0..1 normalized load eccentricity for Secant mode
  crackRatio?: number; // K_I / K_Ic (0.15..1.5)
  ltbSlenderness?: number; // 0.3..1.5 normalized L_b / L_r
  theme?: 'light' | 'dark';
}

function createLoadArrow(color: number, len = 0.55): THREE.Group {
  const grp = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 12), mat);
  shaft.position.y = 0.16 + len * 0.5;
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 12), mat);
  cone.rotation.x = Math.PI;
  cone.position.y = 0.09;
  grp.add(shaft, cone);
  return grp;
}

export const Advanced3DViewer: React.FC<Advanced3DViewerProps> = ({
  mode,
  langMode,
  colK = 1.0,
  eccRatio = 0,
  crackRatio = 0.5,
  ltbSlenderness = 1.0,
  theme = 'light',
}) => {
  const uiLang: 'fa' | 'en' = langMode === 'en' ? 'en' : 'fa';
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotion());
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Live parameter ref prevents destructive WebGL context recreation on slider drags
  const paramsRef = useRef({
    isPlaying,
    colK,
    eccRatio,
    crackRatio,
    ltbSlenderness,
  });
  paramsRef.current.isPlaying = isPlaying;
  paramsRef.current.colK = colK;
  paramsRef.current.eccRatio = eccRatio;
  paramsRef.current.crackRatio = crackRatio;
  paramsRef.current.ltbSlenderness = ltbSlenderness;

  // Wake the paused/on-demand renderer whenever playback resumes or a parameter changes
  useEffect(() => {
    requestRenderRef.current?.();
  }, [isPlaying, colK, eccRatio, crackRatio, ltbSlenderness]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host || typeof window === 'undefined') return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = Math.max(260, host.clientWidth || 380);
    const height = Math.max(210, host.clientHeight || 240);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.setSize(width, height);
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    host.innerHTML = '';
    host.appendChild(renderer.domElement);
    configureInteractiveWebGLCanvas(renderer.domElement);

    const scene = new THREE.Scene();
    // Studio IBL environment so metallic steel members get physical specular reflections
    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    if (mode === 'ltb') {
      camera.position.set(2.9, 1.85, 4.3);
    } else {
      camera.position.set(3.0, 2.0, 4.1);
    }
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.0;
    controls.maxDistance = 10.0;
    controlsRef.current = controls;

    // Warm/cool 3-point studio lighting paired with HemisphereLight fill
    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.72));
    const dirLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    dirLight.position.set(4, 6, 5);
    scene.add(dirLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    rimLight.position.set(-4, 2, -4);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(
      6.5,
      14,
      theme === 'dark' ? 0x334155 : 0xcbd5e1,
      theme === 'dark' ? 0x1e293b : 0xe2e8f0
    );
    grid.position.y = mode === 'ltb' ? -1.15 : -1.6;
    scene.add(grid);

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);

    const segs = 32;
    const colSegMeshes: THREE.Mesh[] = [];
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.35, roughness: 0.32 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.55, roughness: 0.32 });
    const warnMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0xbe123c,
      emissiveIntensity: 0.35,
      metalness: 0.25,
      roughness: 0.4,
    });

    // Buckling objects
    let botFixedBlock: THREE.Mesh | null = null;
    let botPinSphere: THREE.Mesh | null = null;
    let topFixedBlock: THREE.Mesh | null = null;
    let topPinSphere: THREE.Mesh | null = null;
    let loadArrow: THREE.Group | null = null;
    let eccBracket: THREE.Mesh | null = null;

    // Fracture objects (hinged cleanly around crack tip)
    let ligamentBlock: THREE.Mesh | null = null;
    let upperPivot: THREE.Group | null = null;
    let lowerPivot: THREE.Group | null = null;
    let upperJaw: THREE.Mesh | null = null;
    let lowerJaw: THREE.Mesh | null = null;
    let crackTipRing: THREE.Mesh | null = null;
    let plasticZoneHalo: THREE.Mesh | null = null;
    let topPullArrow: THREE.Group | null = null;
    let botPullArrow: THREE.Group | null = null;

    // LTB I-beam slice groups
    const ltbSlices: { group: THREE.Group; topMat: THREE.MeshStandardMaterial; botMat: THREE.MeshStandardMaterial }[] = [];

    if (mode === 'buckling') {
      botFixedBlock = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 1.3), steelMat);
      botFixedBlock.position.y = -1.52;
      dynamicGroup.add(botFixedBlock);

      botPinSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), warnMat.clone());
      botPinSphere.position.y = -1.45;
      dynamicGroup.add(botPinSphere);

      topFixedBlock = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 1.3), steelMat);
      topFixedBlock.position.y = 1.52;
      dynamicGroup.add(topFixedBlock);

      topPinSphere = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 18), warnMat.clone());
      topPinSphere.position.y = 1.45;
      dynamicGroup.add(topPinSphere);

      const segH = 2.9 / segs;
      const segGeo = new THREE.CylinderGeometry(0.105, 0.105, segH * 1.15, 20);
      for (let i = 0; i < segs; i++) {
        const m = new THREE.Mesh(segGeo, baseMat.clone());
        dynamicGroup.add(m);
        colSegMeshes.push(m);
      }

      // Undeformed ghost axis
      const ghostGeo = new THREE.CylinderGeometry(0.025, 0.025, 2.9, 8);
      const ghostMat = new THREE.MeshBasicMaterial({
        color: 0x94a3b8,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      });
      dynamicGroup.add(new THREE.Mesh(ghostGeo, ghostMat));

      eccBracket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.24), steelMat);
      eccBracket.position.set(0.25, 1.47, 0);
      dynamicGroup.add(eccBracket);

      loadArrow = createLoadArrow(0xe11d48, 0.5);
      loadArrow.position.set(0, 1.52, 0);
      dynamicGroup.add(loadArrow);
    } else if (mode === 'fracture') {
      // Uncracked right ligament + left notched jaws hinged strictly at crack tip X
      const plateDepth = 0.72;
      ligamentBlock = new THREE.Mesh(new THREE.BoxGeometry(1, 1.66, plateDepth), baseMat.clone());
      dynamicGroup.add(ligamentBlock);

      upperPivot = new THREE.Group();
      lowerPivot = new THREE.Group();
      upperJaw = new THREE.Mesh(new THREE.BoxGeometry(1, 0.81, plateDepth), baseMat.clone());
      lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(1, 0.81, plateDepth), baseMat.clone());
      upperPivot.add(upperJaw);
      lowerPivot.add(lowerJaw);
      dynamicGroup.add(upperPivot, lowerPivot);

      const tipGeo = new THREE.CylinderGeometry(0.055, 0.055, plateDepth + 0.08, 18);
      tipGeo.rotateX(Math.PI / 2);
      crackTipRing = new THREE.Mesh(tipGeo, warnMat.clone());
      dynamicGroup.add(crackTipRing);

      const haloGeo = new THREE.CylinderGeometry(0.22, 0.22, plateDepth + 0.04, 24);
      haloGeo.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      plasticZoneHalo = new THREE.Mesh(haloGeo, haloMat);
      dynamicGroup.add(plasticZoneHalo);

      topPullArrow = createLoadArrow(0xe11d48, 0.45);
      topPullArrow.rotation.z = Math.PI;
      topPullArrow.position.set(-0.75, 1.0, 0);
      botPullArrow = createLoadArrow(0xe11d48, 0.45);
      botPullArrow.position.set(-0.75, -1.0, 0);
      dynamicGroup.add(topPullArrow, botPullArrow);
    } else {
      // Lateral-Torsional Buckling (LTB) 3D I-Beam between two end fork supports
      const span = 3.6;
      const nSlices = 30;
      const sliceDx = (span / nSlices) * 1.06;

      // End forked supports (prevent twist & lateral displacement at ends)
      [-span / 2, span / 2].forEach((ex) => {
        const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.09), steelMat);
        postL.position.set(ex, -0.42, 0.26);
        const postR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.35, 0.09), steelMat);
        postR.position.set(ex, -0.42, -0.26);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.68), steelMat);
        cap.position.set(ex, -1.08, 0);
        dynamicGroup.add(postL, postR, cap);
      });

      const flangeGeo = new THREE.BoxGeometry(sliceDx, 0.075, 0.36);
      const webGeo = new THREE.BoxGeometry(sliceDx, 0.48, 0.06);

      for (let i = 0; i < nSlices; i++) {
        const s = (i + 0.5) / nSlices;
        const x = -span / 2 + s * span;
        const grp = new THREE.Group();
        grp.position.set(x, 0, 0);

        const topMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.4, roughness: 0.32 });
        const botMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.4, roughness: 0.32 });
        const topFlange = new THREE.Mesh(flangeGeo, topMat);
        topFlange.position.y = 0.26;
        const botFlange = new THREE.Mesh(flangeGeo, botMat);
        botFlange.position.y = -0.26;
        const web = new THREE.Mesh(webGeo, steelMat);
        grp.add(topFlange, botFlange, web);
        dynamicGroup.add(grp);
        ltbSlices.push({ group: grp, topMat, botMat });
      }

      // Midspan strong-axis downward bending arrow
      const midArr = createLoadArrow(0xd97706, 0.48);
      midArr.position.set(0, 0.45, 0);
      dynamicGroup.add(midArr);
    }

    let disposed = false;
    let contextLost = false;
    let phase = 0;
    let last = performance.now();
    const scheduler = createWebGLFrameScheduler(renderer, isSoftwareGl, 90);

    const tick = () => {
      if (disposed || contextLost || !renderer) return;
      if (!visibility.isVisible()) {
        host.dataset.webglActive = 'paused';
        return;
      }
      host.dataset.webglActive = 'true';

      const now = performance.now();
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      const p = paramsRef.current;
      if (p.isPlaying) {
        phase += dt * 1.55;
      }
      const amp = 0.52 + 0.48 * Math.sin(phase);

      if (mode === 'buckling') {
        const k = p.colK;
        const eccShift = p.eccRatio * 0.42;
        const maxSway = (k === 2.0 ? 0.62 : 0.46) * amp + eccShift * 0.35;

        if (botFixedBlock && botPinSphere && topFixedBlock && topPinSphere) {
          botFixedBlock.visible = k !== 1.0;
          botPinSphere.visible = k === 1.0;
          topFixedBlock.visible = k === 0.5;
          topPinSphere.visible = k === 1.0 || k === 0.7;
        }
        if (eccBracket && loadArrow) {
          const topSway = maxSway * evaluateBucklingModeShape(1, k);
          eccBracket.visible = p.eccRatio > 0.02;
          eccBracket.position.set(topSway + eccShift * 0.5, 1.46, 0);
          eccBracket.scale.set(Math.max(0.25, p.eccRatio), 1, 1);
          loadArrow.position.set(topSway + eccShift, 1.52, 0);
        }

        const ds = 1 / segs;
        colSegMeshes.forEach((mesh, i) => {
          const s = (i + 0.5) / segs;
          const y = -1.45 + s * 2.9;
          const sway = maxSway * evaluateBucklingModeShape(s, k);
          const sNext = Math.min(1, s + ds * 0.5);
          const sPrev = Math.max(0, s - ds * 0.5);
          const dSway = maxSway * (evaluateBucklingModeShape(sNext, k) - evaluateBucklingModeShape(sPrev, k));
          const dy = (sNext - sPrev) * 2.9;
          mesh.position.set(sway, y, 0);
          mesh.rotation.z = -Math.atan2(dSway, dy);

          // Curvature proxy for bending stress heat-map
          const mMat = mesh.material as THREE.MeshStandardMaterial;
          const stressMix = Math.min(1, Math.abs(sway) * 1.9 + p.eccRatio * 0.25);
          mMat.color.setRGB(
            0.06 + stressMix * 0.84,
            0.48 - stressMix * 0.34,
            0.45 - stressMix * 0.28
          );
        });
      } else if (
        mode === 'fracture' &&
        ligamentBlock &&
        upperPivot &&
        lowerPivot &&
        upperJaw &&
        lowerJaw &&
        crackTipRing &&
        plasticZoneHalo &&
        topPullArrow &&
        botPullArrow
      ) {
        const totalW = 2.4;
        const leftX = -1.2;
        const crackFrac = Math.min(0.68, Math.max(0.18, 0.16 + p.crackRatio * 0.36));
        const crackLen = totalW * crackFrac;
        const ligLen = totalW - crackLen;
        const tipX = leftX + crackLen;

        // Solid right ligament stays unsplit
        ligamentBlock.scale.set(ligLen, 1, 1);
        ligamentBlock.position.set(tipX + ligLen * 0.5, 0, 0);

        // Left notched jaws hinge cleanly around (tipX, 0, 0)
        const openAngle = Math.min(0.24, 0.03 + amp * Math.min(0.19, p.crackRatio * 0.14));
        upperPivot.position.set(tipX, 0.02, 0);
        upperPivot.rotation.z = -openAngle; // lifts left side (+Y) as jaw extends to -X!
        upperJaw.scale.set(crackLen, 1, 1);
        upperJaw.position.set(-crackLen * 0.5, 0.405, 0);

        lowerPivot.position.set(tipX, -0.02, 0);
        lowerPivot.rotation.z = openAngle; // pulls left side (-Y) downward!
        lowerJaw.scale.set(crackLen, 1, 1);
        lowerJaw.position.set(-crackLen * 0.5, -0.405, 0);

        crackTipRing.position.set(tipX, 0, 0);
        plasticZoneHalo.position.set(tipX, 0, 0);
        const unstable = p.crackRatio >= 1.0;
        const hScale = unstable ? 1.45 + 0.45 * amp : 0.75 + 0.45 * p.crackRatio;
        plasticZoneHalo.scale.set(hScale, hScale, 1);
        const haloMat = plasticZoneHalo.material as THREE.MeshBasicMaterial;
        haloMat.color.setHex(unstable ? 0xe11d48 : 0xf59e0b);
        haloMat.opacity = unstable ? 0.42 : 0.25;

        const pullX = leftX + Math.min(0.45, crackLen * 0.5);
        topPullArrow.position.set(pullX, 0.92 + openAngle * crackLen * 0.75, 0);
        botPullArrow.position.set(pullX, -0.92 - openAngle * crackLen * 0.75, 0);
      } else if (mode === 'ltb') {
        const slend = Math.min(1.5, Math.max(0.35, p.ltbSlenderness));
        const n = ltbSlices.length;
        ltbSlices.forEach((slice, i) => {
          const s = (i + 0.5) / n;
          const shape = Math.sin(Math.PI * s);
          const vDown = -0.18 * (0.4 + 0.6 * amp) * shape;
          const uSide = 0.55 * slend * amp * shape;
          const phiTwist = 0.62 * slend * amp * shape;
          slice.group.position.y = vDown;
          slice.group.position.z = uSide;
          slice.group.rotation.x = phiTwist;

          // Highlight compression top flange (amber -> rose) and tension bottom flange (cyan)
          const heat = Math.min(1, shape * amp * slend);
          slice.topMat.color.setRGB(0.15 + heat * 0.82, 0.52 - heat * 0.36, 0.46 - heat * 0.34);
          slice.botMat.color.setRGB(0.05, 0.52 + shape * 0.25, 0.78);
        });
      }

      controls.update();
      renderer.render(scene, camera);

      if (!disposed && !contextLost && visibility.isVisible()) {
        if (p.isPlaying) {
          host.dataset.webglActive = 'true';
          scheduler.schedule(tick);
        } else {
          // True on-demand idle mode when paused: 0% CPU/GPU usage until user interacts
          host.dataset.webglActive = 'idle';
        }
      }
    };

    const requestRender = () => {
      if (disposed || contextLost || !visibility.isVisible()) return;
      last = performance.now();
      scheduler.schedule(tick);
    };
    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const visibility = createViewportVisibilityController(host, (visible) => {
      if (disposed || contextLost) return;
      if (visible) {
        last = performance.now();
        scheduler.schedule(tick);
      } else {
        host.dataset.webglActive = 'paused';
        scheduler.cancel();
      }
    });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      host.dataset.webglActive = 'lost';
      scheduler.cancel();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglUnavailable(false);
      if (!disposed && visibility.isVisible()) {
        last = performance.now();
        scheduler.schedule(tick);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    if (visibility.isVisible()) {
      tick();
    } else {
      host.dataset.webglActive = 'paused';
    }

    const disposeResize = attachViewportResizeObserver(
      host,
      (w, h) => {
        if (!renderer || disposed) return;
        camera.aspect = w / h;
        camera.fov = portraitFov(40, camera.aspect, mode === 'buckling' ? 0.82 : 1.23);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
        renderer.setSize(w, h);
        requestRender();
      },
      { minWidth: 260, minHeight: 210, fallbackWidth: 380, fallbackHeight: 240 }
    );

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      controls.removeEventListener('change', requestRender);
      disposeResize();
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer?.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      visibility.dispose();
      scheduler.cancel();
      controls.dispose();
      scene.environment = null;
      studioEnv.dispose();
      disposeThreeTree(scene, { includeShared: true });
      baseMat.dispose();
      steelMat.dispose();
      warnMat.dispose();
      disposeWebGLRenderer(renderer);
    };
  }, [mode, theme]);

  const handleReset = () => {
    if (cameraRef.current && controlsRef.current) {
      if (mode === 'ltb') {
        cameraRef.current.position.set(2.9, 1.85, 4.3);
      } else {
        cameraRef.current.position.set(3.0, 2.0, 4.1);
      }
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
      requestRenderRef.current?.();
    }
  };

  const titleText =
    mode === 'buckling'
      ? uiLang === 'fa'
        ? `شبیه‌ساز ۳D کمانش ستون (K = ${colK}${eccRatio > 0 ? ' · بار برون‌محور' : ''})`
        : `3D Column Buckling Mode (K = ${colK}${eccRatio > 0 ? ' · Eccentric' : ''})`
      : mode === 'fracture'
      ? uiLang === 'fa'
        ? 'شبیه‌ساز ۳D بازشدگی ترک مد I و ناحیه پلاستیک نوک ترک'
        : '3D Mode-I Crack-Tip Opening & Plastic Zone'
      : uiLang === 'fa'
      ? 'شبیه‌ساز ۳D کمانش جانبی–پیچشی تیر I-شکل (LTB)'
      : '3D Lateral-Torsional Buckling (LTB) of I-Beam';

  return (
    <div className="bg-slate-50 dark:bg-[#0B1722] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-teal-700 dark:text-teal-400 flex items-center gap-1.5 min-w-0 truncate">
          <Box className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{titleText}</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
 type="button"
 onClick={() => setIsPlaying((v) => !v)}
 className="px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer flex items-center gap-1"
 >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? (uiLang === 'fa' ? 'توقف' : 'Pause') : uiLang === 'fa' ? 'اجرا' : 'Play'}</span>
          </button>
          <button
 type="button"
 onClick={handleReset}
 className="p-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
 title={uiLang === 'fa' ? 'بازنشانی زاویه دید' : 'Reset Camera'}
 >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div ref={mountRef} className="w-full h-60 relative flex items-center justify-center text-xs text-slate-400">
        {webglUnavailable
          ? uiLang === 'fa'
            ? 'حالت ۲D در دسترس است (WebGL غیرفعال است)'
            : 'Use 2D mode (WebGL unavailable)'
          : uiLang === 'fa'
          ? 'نمای تعاملی سه‌بعدی (چرخش با ماوس)'
          : 'Interactive 3D Viewport (Drag to Orbit)'}
      </div>
    </div>
  );
};
