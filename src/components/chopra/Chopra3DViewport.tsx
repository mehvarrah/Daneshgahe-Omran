import type { RecordMotion } from '../../lib/chopra/chopra_sim_engine';
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RotateCcw, Box } from 'lucide-react';
import {
  ChopraScenarioId,
  SimParams,
  cantileverModeShape,
  solveElasticInelasticMpa,
  solveMdofAndTorsion,
  solveBaseIsolationAndCodes,
  solveNonclassical,
  solveSdofFree,
  solveHarmonicAndPulse,
  syntheticGroundAccelG,
} from '../../lib/chopra/chopra_sim_engine';
import {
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

interface Chopra3DViewportProps {
  motion?: RecordMotion;
  scenarioId: ChopraScenarioId;
  params: SimParams;
  isPlaying: boolean;
  simTimeRef: React.MutableRefObject<number>;
  isPersian: boolean;
}

/** Build a clean reusable architectural studio floor + grid pedestal */
function buildStudioGround(scene: THREE.Scene, isDark: boolean) {
  const floorGeo = new THREE.CylinderGeometry(8.5, 9.0, 0.28, 48);
  const floorMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x1e293b : 0xe2e8f0,
    roughness: 0.78,
    metalness: 0.08,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.position.y = -0.14;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(13, 26, isDark ? 0x475569 : 0x94a3b8, isDark ? 0x334155 : 0xcbd5e1);
  grid.position.y = 0.01;
  scene.add(grid);
}

export const Chopra3DViewport: React.FC<Chopra3DViewportProps> = ({
  scenarioId,
  motion,
  params,
  isPlaying,
  simTimeRef,
  isPersian,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const paramsRef = useRef<SimParams>(params);
  const motionRef = useRef(motion);
  const playingRef = useRef<boolean>(isPlaying);
  const resetCamRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    paramsRef.current = params;
    motionRef.current = motion;
  }, [params, motion]);

  useEffect(() => {
    playingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isDark = document.documentElement.classList.contains('dark');
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    setWebglFailed(false);
    const width = Math.max(300, container.clientWidth);
    const height = Math.max(300, container.clientHeight);
    renderer.setSize(width, height);
    renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    configureInteractiveWebGLCanvas(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isDark ? 0x0f172a : 0xf1f5f9);
    scene.fog = new THREE.Fog(isDark ? 0x0f172a : 0xf1f5f9, 15, 34);

    // Studio IBL environment (immediately disposes RoomEnvironment & PMREM)
    const studioEnv = createStudioEnvironment(renderer, 0.04);
    scene.environment = studioEnv.texture;

    // Warm key + cool hemisphere lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    keyLight.position.set(6.5, 11.5, 8.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 28;
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 8;
      keyLight.shadow.camera.bottom = -4;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-7, 6, -6);
    scene.add(rimLight);

    buildStudioGround(scene, isDark);

    // Camera & OrbitControls
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultPos =
      scenarioId === 'base_isolation_3d'
        ? new THREE.Vector3(0.5, 4.4, 10.6)
        : scenarioId === 'continuous_fem_tower'
          ? new THREE.Vector3(5.8, 4.8, 7.6)
          : new THREE.Vector3(5.8, 4.2, 8.2);
    const defaultTarget =
      scenarioId === 'base_isolation_3d'
        ? new THREE.Vector3(0, 2.2, 0)
        : new THREE.Vector3(0, 2.1, 0);

    camera.position.copy(defaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 4.2;
    controls.maxDistance = 20;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.copy(defaultTarget);
    controls.update();

    resetCamRef.current = () => {
      camera.position.copy(defaultPos);
      controls.target.copy(defaultTarget);
      controls.update();
    };

    // Shared architectural PBR materials
    const matSteel = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.72, roughness: 0.28 });
    const matDarkBase = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.6 });
    const matConcrete = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.08, roughness: 0.72 });
    const matSlab = new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.25, roughness: 0.35 });
    const matCore = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.12, roughness: 0.68 });
    const matEmerald = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.35, roughness: 0.3 });
    const matAmberGlow = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.6,
      metalness: 0.2,
      roughness: 0.3,
    });
    const matRubber = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.1, roughness: 0.85 });
    const matDamperGlass = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.2,
      roughness: 0.15,
      transparent: true,
      opacity: 0.62,
    });

    // Dynamic updaters registered per archetype (zero allocations inside tick)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    type UpdateFn = (t: number, p: SimParams) => void;
    let updateScene: UpdateFn = () => {};

    // =========================================================================
    // ARCHETYPE A: SDOF Portal Frame on Hydraulic Shaking Table
    // =========================================================================
    if (
      scenarioId === 'sdof_free_eq' ||
      scenarioId === 'sdof_harmonic_pulse' ||
      scenarioId === 'newmark_spectra_inelastic' ||
      scenarioId === 'frequency_domain_fft'
    ) {
      const tableGroup = new THREE.Group();
      rootGroup.add(tableGroup);

      // Fixed rail pedestal beneath table
      const railBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 3.2), matDarkBase);
      railBase.position.y = 0.12;
      railBase.receiveShadow = true;
      rootGroup.add(railBase);

      // Moving shaking table deck
      const tableSlab = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.26, 2.8), matCore);
      tableSlab.position.y = 0.42;
      tableSlab.castShadow = true;
      tableSlab.receiveShadow = true;
      tableGroup.add(tableSlab);

      // 4 steel columns + 8 plastic hinge indicator nodes
      const colPositions: [number, number][] = [
        [-1.7, -0.95],
        [1.7, -0.95],
        [-1.7, 0.95],
        [1.7, 0.95],
      ];
      const colHeight = 2.6;
      const colMeshes: THREE.Mesh[] = [];
      const hingeMat = matAmberGlow.clone();
      hingeMat.emissiveIntensity = 0.0;
      const hingeSpheres: THREE.Mesh[] = [];

      colPositions.forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, colHeight, 0.18), matSteel);
        col.position.set(cx, 0.55 + colHeight / 2, cz);
        col.castShadow = true;
        tableGroup.add(col);
        colMeshes.push(col);

        const hBot = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), hingeMat);
        hBot.position.set(cx, 0.62, cz);
        tableGroup.add(hBot);
        hingeSpheres.push(hBot);

        const hTop = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), hingeMat);
        hTop.position.set(cx, 0.55 + colHeight - 0.08, cz);
        tableGroup.add(hTop);
        hingeSpheres.push(hTop);
      });

      // Roof mass slab + top steel weights
      const roofGroup = new THREE.Group();
      roofGroup.position.y = 0.55 + colHeight;
      tableGroup.add(roofGroup);

      const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.26, 2.4), matSlab);
      roofSlab.castShadow = true;
      roofGroup.add(roofSlab);

      const massBlock = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.38, 1.3), matSteel);
      massBlock.position.y = 0.32;
      massBlock.castShadow = true;
      roofGroup.add(massBlock);

      // Diagonal viscous damper assembly (outer glass barrel + inner piston rod)
      const damperBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.8, 16), matDamperGlass);
      const damperRod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.4, 12), matSteel);
      tableGroup.add(damperBarrel, damperRod);

      // Coil spring rings along bottom-left to right-middle
      const springRings: THREE.Mesh[] = [];
      for (let i = 0; i < 8; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 10, 18), matEmerald);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(-1.5 + i * 0.22, 1.85, 0);
        tableGroup.add(ring);
        springRings.push(ring);
      }

      const pStart = new THREE.Vector3();
      const pEnd = new THREE.Vector3();
      const pMid = new THREE.Vector3();
      const pDir = new THREE.Vector3();
      const upAxis = new THREE.Vector3(0, 1, 0);

      updateScene = (t, p) => {
        const wn = (2 * Math.PI) / Math.max(0.2, p.Tn);
        let uRel = 0;
        let uGround = 0;
        let yieldIntensity = 0;

        const record = motionRef.current;
        if (record) {
          // Coordinates are relative to the moving base, as in the equation of motion.
          uRel = 1.15 * record.mmAt(t) / record.scaleMm;
          yieldIntensity = record.isYielding?.(t) ? 1.5 : 0;
        } else if (scenarioId === 'sdof_free_eq') {
          const free = solveSdofFree(p);
          const tCycle = t % free.tMax;
          uRel = (free.evalAt(tCycle).u / 10) * 1.15;
        } else if (scenarioId === 'sdof_harmonic_pulse') {
          const harm = solveHarmonicAndPulse(p);
          const wForce = wn * p.beta;
          const phiRad = (harm.currentPhi * Math.PI) / 180;
          uGround = 0.28 * Math.sin(wForce * t);
          uRel = Math.min(1.4, 0.26 * harm.currentRd) * Math.sin(wForce * t - phiRad);
        } else if (scenarioId === 'newmark_spectra_inelastic') {
          const tLoop = t % 9.5;
          const ag = syntheticGroundAccelG(tLoop, p.pga);
          uGround = 0.55 * ag;
          // Smooth responsive seismic sway scaled by pga and Ry
          const env = tLoop < 1.2 ? tLoop / 1.2 : Math.exp(-0.22 * (tLoop - 1.2));
          uRel = Math.max(-1.45, Math.min(1.45, 1.25 * p.pga * 2.2 * env * Math.sin(wn * tLoop - 0.6)));
          const uyVisual = 1.1 / Math.max(1, p.Ry);
          yieldIntensity = p.Ry > 1.15 && Math.abs(uRel) > uyVisual ? Math.min(1.8, (Math.abs(uRel) - uyVisual) * 3.5) : 0;
        } else {
          // frequency_domain_fft: multi-harmonic response
          const w1 = wn * 0.9;
          uGround = 0.22 * Math.sin(w1 * t) + 0.12 * Math.sin(2.1 * w1 * t);
          uRel = 0.85 * Math.sin(w1 * t - 0.5) + 0.25 * Math.sin(2.1 * w1 * t - 1.2);
        }

        tableGroup.position.x = uGround;
        roofGroup.position.x = uRel;

        // Tilt columns smoothly from base to roof
        const tiltAngle = Math.atan2(uRel, colHeight);
        colMeshes.forEach((col, idx) => {
          const [cx] = colPositions[idx];
          col.position.x = cx + uRel * 0.5;
          col.rotation.z = -tiltAngle;
          if (record) col.scale.y = Math.hypot(colHeight, uRel) / colHeight;
        });

        // Update top hinge positions & glow
        hingeMat.emissiveIntensity = yieldIntensity;
        hingeSpheres.forEach((sp, i) => {
          const isTop = i % 2 === 1;
          const [cx] = colPositions[Math.floor(i / 2)];
          sp.position.x = isTop ? cx + uRel : cx;
          const sc = yieldIntensity > 0.05 ? 1 + yieldIntensity * 0.35 : 0.72;
          sp.scale.setScalar(sc);
        });

        // Update diagonal viscous damper between bottom-left & top-right
        pStart.set(-1.55, record ? 0.55 : 0.65, 0);
        pEnd.set(1.55 + uRel, 0.55 + colHeight - 0.1, 0);
        pMid.addVectors(pStart, pEnd).multiplyScalar(0.5);
        pDir.subVectors(pEnd, pStart);
        const len = pDir.length();
        pDir.normalize();

        damperBarrel.position.copy(pStart).addScaledVector(pDir, record ? 0.9 : len * 0.35);
        damperBarrel.quaternion.setFromUnitVectors(upAxis, pDir);
        damperRod.position.copy(pMid);
        damperRod.quaternion.setFromUnitVectors(upAxis, pDir);
        damperRod.scale.set(1, len / 2.4, 1);

        // Stretch coil spring rings dynamically
        for (let i = 0; i < springRings.length; i++) {
          // In the linear frame the columns themselves provide the lateral stiffness.
          springRings[i].visible = !record;
          const frac = (i + 1) / (springRings.length + 1);
          springRings[i].position.x = -1.65 + frac * (1.7 + uRel * 0.9);
        }
      };
    }

    // =========================================================================
    // ARCHETYPE B: 3D Multistory Building with Eccentric Shear Core & Torsion
    // =========================================================================
    else if (scenarioId === 'mdof_torsion_modes' || scenarioId === 'ritz_newmark_mdof') {
      const nFloors = 3;
      const storyH = 1.25;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, 4.0), matDarkBase);
      plinth.position.y = 0.15;
      plinth.receiveShadow = true;
      rootGroup.add(plinth);

      const floorGroups: THREE.Group[] = [];
      const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(0.65, nFloors * storyH, 1.3), matCore);
      coreMesh.position.set(0.6, 0.3 + (nFloors * storyH) / 2, 0);
      coreMesh.castShadow = true;
      rootGroup.add(coreMesh);

      const colCornerOffsets: [number, number][] = [
        [-1.6, -1.1],
        [1.6, -1.1],
        [-1.6, 1.1],
        [1.6, 1.1],
      ];
      const storyCols: THREE.Mesh[][] = [];

      for (let f = 0; f < nFloors; f++) {
        const fg = new THREE.Group();
        fg.position.y = 0.3 + (f + 1) * storyH;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 2.5), f === nFloors - 1 ? matSlab : matConcrete);
        slab.castShadow = true;
        slab.receiveShadow = true;
        fg.add(slab);

        // Subtle directional nose indicator on roof edge to make torsion super clear
        const marker = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 2.55), matEmerald);
        marker.position.x = 1.75;
        fg.add(marker);

        rootGroup.add(fg);
        floorGroups.push(fg);

        const cols: THREE.Mesh[] = [];
        colCornerOffsets.forEach(([cx, cz]) => {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.14, storyH, 0.14), matSteel);
          c.position.set(cx, 0.3 + f * storyH + storyH / 2, cz);
          c.castShadow = true;
          rootGroup.add(c);
          cols.push(c);
        });
        storyCols.push(cols);
      }

      updateScene = (t, p) => {
        const mdof = solveMdofAndTorsion(p);
        const mIdx = Math.max(0, Math.min(2, Math.round(p.modeIdx) - 1));
        const phi = mdof.modes[mIdx];
        const w = mdof.omegas[mIdx] * 0.65; // comfortable visual speed
        const osc = Math.sin(w * t);

        // Eccentric core shifts horizontally as eccRatio increases
        coreMesh.position.x = -p.eccRatio * 2.2;

        // Torsional twist proportional to eccRatio
        const twistAmp = p.eccRatio * 0.55;

        let prevX = 0;
        for (let f = 0; f < nFloors; f++) {
          const xDisp = phi[f] * 0.95 * osc;
          const rotY = phi[f] * twistAmp * osc;
          floorGroups[f].position.x = xDisp;
          floorGroups[f].rotation.y = rotY;

          const dx = xDisp - prevX;
          const tilt = Math.atan2(dx, storyH);
          storyCols[f].forEach((c, ci) => {
            const [cx, cz] = colCornerOffsets[ci];
            const cosR = Math.cos(rotY);
            const sinR = Math.sin(rotY);
            const rx = cx * cosR + cz * sinR;
            const rz = -cx * sinR + cz * cosR;
            c.position.x = (prevX + xDisp) * 0.5 + (cx + rx) * 0.5;
            c.position.z = (cz + rz) * 0.5;
            c.rotation.z = -tilt;
          });
          prevX = xDisp;
        }
      };
    }

    // =========================================================================
    // ARCHETYPE C: 2-Story Nonclassical Frame with Localized Story-1 Damper
    // =========================================================================
    else if (scenarioId === 'nonclassical_state_space') {
      const storyH = 1.65;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 3.2), matDarkBase);
      plinth.position.y = 0.14;
      rootGroup.add(plinth);

      const f1 = new THREE.Group();
      f1.position.y = 0.28 + storyH;
      f1.add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 2.2), matConcrete));
      rootGroup.add(f1);

      const f2 = new THREE.Group();
      f2.position.y = 0.28 + 2 * storyH;
      f2.add(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 2.2), matSlab));
      rootGroup.add(f2);

      const cols1: THREE.Mesh[] = [];
      const cols2: THREE.Mesh[] = [];
      const colPts: [number, number][] = [[-1.55, -0.85], [1.55, -0.85], [-1.55, 0.85], [1.55, 0.85]];
      colPts.forEach(([cx, cz]) => {
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, storyH, 0.16), matSteel);
        c1.position.set(cx, 0.28 + storyH / 2, cz);
        rootGroup.add(c1);
        cols1.push(c1);

        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, storyH, 0.16), matSteel);
        c2.position.set(cx, 0.28 + 1.5 * storyH, cz);
        rootGroup.add(c2);
        cols2.push(c2);
      });

      // Oversized localized Story-1 viscous damper
      const dBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 1.5, 16), matEmerald);
      const dRod = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.8, 12), matAmberGlow);
      rootGroup.add(dBarrel, dRod);

      const vA = new THREE.Vector3();
      const vB = new THREE.Vector3();
      const vD = new THREE.Vector3();
      const vUp = new THREE.Vector3(0, 1, 0);

      updateScene = (t, p) => {
        const nc = solveNonclassical(p);
        const w = nc.w1 * 0.85;
        const lagRad = (nc.phaseLagDeg * Math.PI) / 180;
        const u1 = 0.72 * Math.sin(w * t);
        const u2 = 1.15 * Math.sin(w * t - lagRad); // visible traveling-wave phase lag!

        f1.position.x = u1;
        f2.position.x = u2;

        const t1 = Math.atan2(u1, storyH);
        const t2 = Math.atan2(u2 - u1, storyH);
        colPts.forEach(([cx], i) => {
          cols1[i].position.x = cx + u1 * 0.5;
          cols1[i].rotation.z = -t1;
          cols2[i].position.x = cx + (u1 + u2) * 0.5;
          cols2[i].rotation.z = -t2;
        });

        vA.set(-1.45, 0.38, 0);
        vB.set(1.45 + u1, 0.28 + storyH - 0.08, 0);
        vD.subVectors(vB, vA);
        const len = vD.length();
        vD.normalize();

        const radiusScale = 0.65 + p.damperStory1 * 2.1;
        dBarrel.visible = p.damperStory1 > 0.01;
        dRod.visible = p.damperStory1 > 0.01;
        dBarrel.scale.set(radiusScale, 1, radiusScale);
        dBarrel.position.copy(vA).addScaledVector(vD, len * 0.38);
        dBarrel.quaternion.setFromUnitVectors(vUp, vD);
        dRod.position.copy(vA).addScaledVector(vD, len * 0.5);
        dRod.quaternion.setFromUnitVectors(vUp, vD);
        dRod.scale.set(1, len / 2.8, 1);
      };
    }

    // =========================================================================
    // ARCHETYPE D: Continuous Tapered Cantilever Tower + FEM Element Rings
    // =========================================================================
    else if (scenarioId === 'continuous_fem_tower') {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 3.2), matDarkBase);
      plinth.position.y = 0.25;
      rootGroup.add(plinth);

      const uniform = !!motionRef.current?.shapeAt;
      const nSegs = uniform ? 36 : 16;
      const totalH = 4.6;
      const segH = totalH / nSegs;
      const towerSegs: THREE.Mesh[] = [];
      const femRings: THREE.Mesh[] = [];

      for (let i = 0; i < nSegs; i++) {
        const frac = i / (nSegs - 1);
        const rBot = uniform ? 0.34 : 0.58 - frac * 0.24;
        const rTop = uniform ? 0.34 : 0.58 - ((i + 1) / nSegs) * 0.24;
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH * 1.03, 18), matConcrete);
        mesh.position.y = 0.5 + (i + 0.5) * segH;
        mesh.castShadow = true;
        rootGroup.add(mesh);
        towerSegs.push(mesh);
      }

      for (let i = 0; i < 8; i++) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 10, 24), matEmerald);
        ring.rotation.x = Math.PI / 2;
        rootGroup.add(ring);
        femRings.push(ring);
      }

      updateScene = (t, p) => {
        const mode = Math.max(1, Math.min(3, Math.round(p.beamMode)));
        const nElem = Math.max(1, Math.min(8, Math.round(p.femElements)));
        const speed = mode === 1 ? 2.4 : mode === 2 ? 4.1 : 5.6;
        const record = motionRef.current;
        const shapeAt = record?.shapeAt ?? ((xi: number) => cantileverModeShape(mode, xi));
        const osc = record ? record.mmAt(t) / record.scaleMm : Math.sin(speed * t);

        for (let i = 0; i < nSegs; i++) {
          const xi = (i + 0.5) / nSegs;
          const xiPrev = i / nSegs;
          const xiNext = (i + 1) / nSegs;
          const disp = shapeAt(xi) * 1.05 * osc;
          const slope = (shapeAt(xiNext) - shapeAt(xiPrev)) * 1.05 * osc;
          towerSegs[i].position.x = disp;
          towerSegs[i].rotation.z = -Math.atan2(slope, segH);
          if (uniform) towerSegs[i].scale.y = Math.hypot(slope, segH) / segH;
        }

        // Mark stations along the continuous curve
        for (let r = 0; r < 8; r++) {
          if (r < nElem) {
            const xi = (r + 1) / nElem;
            femRings[r].visible = true;
            femRings[r].position.set(shapeAt(xi) * 1.05 * osc, 0.5 + xi * totalH, 0);
            if (uniform) {
              // Orient each band normal to the current chimney centreline.
              const top = Math.min(1, xi + 0.5 / nSegs);
              const bottom = xi - 0.5 / nSegs;
              const dx = (shapeAt(top) - shapeAt(bottom)) * 1.05 * osc;
              femRings[r].rotation.set(Math.PI / 2, 0, -Math.atan2(dx, (top - bottom) * totalH), 'ZXY');
            }
            const scaleR = uniform ? 0.64 : 1.08 - xi * 0.42;
            femRings[r].scale.set(scaleR, scaleR, 1);
          } else {
            femRings[r].visible = false;
          }
        }
      };
    }

    // =========================================================================
    // ARCHETYPE E: 5-Story Frame-Wall Pushover (MPA) with Glowing Plastic Hinges
    // =========================================================================
    else if (scenarioId === 'elastic_inelastic_mpa') {
      const nFloors = 5;
      const storyH = 0.88;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.28, 3.4), matDarkBase);
      plinth.position.y = 0.14;
      rootGroup.add(plinth);

      const floorGroups: THREE.Group[] = [];
      const beamMeshes: THREE.Mesh[] = [];
      const storyCols: THREE.Mesh[][] = [];
      const storyHinges: { meshes: THREE.Mesh[]; mat: THREE.MeshStandardMaterial }[] = [];
      const colPts: [number, number][] = [[-1.5, -0.95], [1.5, -0.95], [-1.5, 0.95], [1.5, 0.95]];

      for (let f = 0; f < nFloors; f++) {
        const fg = new THREE.Group();
        fg.position.y = 0.28 + (f + 1) * storyH;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.16, 2.2), f === nFloors - 1 ? matSlab : matConcrete);
        beam.castShadow = true;
        fg.add(beam);
        beamMeshes.push(beam);
        rootGroup.add(fg);
        floorGroups.push(fg);

        const cols: THREE.Mesh[] = [];
        const hMat = matAmberGlow.clone();
        hMat.emissiveIntensity = 0;
        const hList: THREE.Mesh[] = [];

        colPts.forEach(([cx, cz]) => {
          const c = new THREE.Mesh(new THREE.BoxGeometry(0.14, storyH, 0.14), matSteel);
          c.position.set(cx, 0.28 + f * storyH + storyH / 2, cz);
          rootGroup.add(c);
          cols.push(c);

          const hSphere = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), hMat);
          hSphere.position.set(cx, 0.28 + (f + 1) * storyH - 0.08, cz);
          rootGroup.add(hSphere);
          hList.push(hSphere);
        });
        storyCols.push(cols);
        storyHinges.push({ meshes: hList, mat: hMat });
      }

      updateScene = (t, p) => {
        const mpa = solveElasticInelasticMpa(p);
        const osc = Math.sin(((2 * Math.PI) / Math.max(0.5, p.Tn)) * t * 0.55);

        // Visually thicken beams slightly as rho increases (wall -> rigid shear beams)
        const beamScaleY = 0.75 + Math.min(1.6, p.rho * 0.45);
        beamMeshes.forEach((b) => {
          b.scale.y = beamScaleY;
        });

        let cumX = 0;
        for (let f = 0; f < nFloors; f++) {
          const prevX = cumX;
          cumX += mpa.storyDrifts[f] * 0.16 * osc;
          floorGroups[f].position.x = cumX;

          const tilt = Math.atan2(cumX - prevX, storyH);
          const hingeVal = mpa.hingeLevels[f];
          storyHinges[f].mat.emissiveIntensity = hingeVal * (1.2 + 0.6 * Math.abs(osc));

          colPts.forEach(([cx], ci) => {
            storyCols[f][ci].position.x = cx + (prevX + cumX) * 0.5;
            storyCols[f][ci].rotation.z = -tilt;
            storyHinges[f].meshes[ci].position.x = cx + cumX;
            storyHinges[f].meshes[ci].scale.setScalar(hingeVal > 0.05 ? 0.9 + hingeVal * 0.65 : 0.001);
          });
        }
      };
    }

    // =========================================================================
    // ARCHETYPE F: Side-by-Side Base-Isolated vs. Fixed-Base Twin 4-Story Towers!
    // =========================================================================
    else {
      const nFloors = 4;
      const storyH = 0.92;

      // Common earthquake shaking ground slab
      const groundGroup = new THREE.Group();
      rootGroup.add(groundGroup);

      const shakePlate = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.28, 3.6), matDarkBase);
      shakePlate.position.y = 0.22;
      shakePlate.receiveShadow = true;
      groundGroup.add(shakePlate);

      // Build helper for a 4-story tower (Left = Fixed-Base at x=-2.3, Right = Base-Isolated at x=+2.3)
      const buildTower = (xCenter: number, roofMat: THREE.Material, hasBearings: boolean) => {
        const baseOffsetY = hasBearings ? 0.72 : 0.36;
        const bearings: THREE.Mesh[] = [];
        const bOffsets: [number, number][] = [[-1.05, -0.75], [1.05, -0.75], [-1.05, 0.75], [1.05, 0.75]];

        if (hasBearings) {
          bOffsets.forEach(([bx, bz]) => {
            const brg = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 18), matRubber);
            brg.position.set(xCenter + bx, 0.53, bz);
            groundGroup.add(brg);
            bearings.push(brg);
          });
        }

        const isoBaseSlab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.9), hasBearings ? matEmerald : matCore);
        isoBaseSlab.position.set(xCenter, baseOffsetY, 0);
        groundGroup.add(isoBaseSlab);

        const floors: THREE.Group[] = [];
        const cols: THREE.Mesh[][] = [];

        for (let f = 0; f < nFloors; f++) {
          const fg = new THREE.Group();
          fg.position.set(xCenter, baseOffsetY + (f + 1) * storyH, 0);
          const sl = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.14, 1.85), f === nFloors - 1 ? roofMat : matConcrete);
          sl.castShadow = true;
          fg.add(sl);
          groundGroup.add(fg);
          floors.push(fg);

          const fCols: THREE.Mesh[] = [];
          bOffsets.forEach(([bx, bz]) => {
            const c = new THREE.Mesh(new THREE.BoxGeometry(0.12, storyH, 0.12), matSteel);
            c.position.set(xCenter + bx, baseOffsetY + f * storyH + storyH / 2, bz);
            groundGroup.add(c);
            fCols.push(c);
          });
          cols.push(fCols);
        }

        return { xCenter, baseOffsetY, bearings, bOffsets, isoBaseSlab, floors, cols };
      };

      const fixedTower = buildTower(-2.35, matAmberGlow, false);
      const isoTower = buildTower(2.35, matEmerald, true);

      updateScene = (t, p) => {
        const iso = solveBaseIsolationAndCodes(p);
        const wGround = (2 * Math.PI) / Math.max(0.35, p.Tn * 0.9);
        const uGround = 0.52 * Math.sin(wGround * t);
        groundGroup.position.x = uGround;

        // Fixed-base tower: large violent interstory drift!
        const fixedTopDisp = 0.95 * Math.sin(wGround * t - 0.9);
        let prevFix = 0;
        for (let f = 0; f < nFloors; f++) {
          const frac = Math.sin((((f + 1) / nFloors) * Math.PI) / 2);
          const cur = fixedTopDisp * frac;
          fixedTower.floors[f].position.x = fixedTower.xCenter + cur;
          const tilt = Math.atan2(cur - prevFix, storyH);
          fixedTower.bOffsets.forEach(([bx], ci) => {
            fixedTower.cols[f][ci].position.x = fixedTower.xCenter + bx + (prevFix + cur) * 0.5;
            fixedTower.cols[f][ci].rotation.z = -tilt;
          });
          prevFix = cur;
        }

        // Base-isolated tower: bearings deform smoothly (-uGround lag), superstructure moves almost rigidly!
        const wIso = (2 * Math.PI) / Math.max(1.2, p.Tb);
        const uBearing = -0.62 * uGround + 0.25 * Math.sin(wIso * t);
        const driftScale = Math.max(0.08, 1 - iso.shearReductionPct / 100);
        const superExtraDrift = 0.35 * driftScale * Math.sin(wIso * t - 0.4);

        isoTower.isoBaseSlab.position.x = isoTower.xCenter + uBearing;
        isoTower.bOffsets.forEach(([bx], bi) => {
          isoTower.bearings[bi].position.x = isoTower.xCenter + bx + uBearing * 0.5;
          isoTower.bearings[bi].rotation.z = -Math.atan2(uBearing, 0.36);
        });

        let prevIso = uBearing;
        for (let f = 0; f < nFloors; f++) {
          const frac = (f + 1) / nFloors;
          const cur = uBearing + superExtraDrift * frac;
          isoTower.floors[f].position.x = isoTower.xCenter + cur;
          const tilt = Math.atan2(cur - prevIso, storyH);
          isoTower.bOffsets.forEach(([bx], ci) => {
            isoTower.cols[f][ci].position.x = isoTower.xCenter + bx + (prevIso + cur) * 0.5;
            isoTower.cols[f][ci].rotation.z = -tilt;
          });
          prevIso = cur;
        }
      };
    }

    // ResizeObserver for crisp responsive viewport
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(260, entry.contentRect.width);
        const h = Math.max(260, entry.contentRect.height);
        camera.aspect = w / h;
        camera.fov = portraitFov(42, camera.aspect, scenarioId === 'base_isolation_3d' ? 1.4 : 1.12);
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getAdaptivePixelRatio(isSoftwareGl));
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Zero-GC animation loop with software-WebGL fenceSync pacing & visibility pause
    let disposed = false;
    let contextLost = false;
    let lastNow = performance.now();
    const scheduler = createWebGLFrameScheduler(renderer, isSoftwareGl);

    const tick = () => {
      if (disposed || contextLost) return;
      if (!visibility.isVisible()) {
        container.dataset.webglActive = 'paused';
        return;
      }
      container.dataset.webglActive = 'true';

      const now = performance.now();
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (playingRef.current) {
        simTimeRef.current += dt;
      }
      updateScene(simTimeRef.current, paramsRef.current);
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
        lastNow = performance.now();
        scheduler.schedule(tick);
      } else {
        container.dataset.webglActive = 'paused';
        scheduler.cancel();
      }
    });

    // WebGL context loss guard
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      container.dataset.webglActive = 'lost';
      scheduler.cancel();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      contextLost = false;
      setWebglFailed(false);
      if (!disposed && visibility.isVisible()) {
        lastNow = performance.now();
        scheduler.schedule(tick);
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    updateScene(simTimeRef.current, paramsRef.current);
    if (visibility.isVisible()) {
      container.dataset.webglActive = 'true';
      renderer.render(scene, camera);
      scheduler.schedule(tick);
    } else {
      container.dataset.webglActive = 'paused';
    }

    return () => {
      disposed = true;
      visibility.dispose();
      scheduler.cancel();
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposeThreeTree(scene, { includeShared: true });
      studioEnv.dispose();
      disposeWebGLRenderer(renderer);
    };
  }, [scenarioId, simTimeRef]);

  return (
    <div className="relative w-full h-[380px] sm:h-[430px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
      {webglFailed ? (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center text-slate-600 dark:text-slate-300">
          <Box className="w-10 h-10 mb-3 text-blue-600" />
          <p className="font-bold text-sm">
            {isPersian ? 'مرورگر شما از WebGL سه‌بعدی در این لحظه پشتیبانی نمی‌کند.' : '3D WebGL viewport unavailable in this browser context.'}
          </p>
          <p className="text-xs mt-1 text-slate-500">
            {isPersian ? 'می‌توانید از تب «شبیه‌ساز دوبعدی 2D» و «نمودارهای زنده» با دقت کامل استفاده کنید.' : 'Switch to the 2D Animation or Live Charts tabs for full interactive physics.'}
          </p>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Clean non-blurred bottom-edge legend & camera reset (strictly no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-700 dark:text-slate-200 shadow-sm pointer-events-auto">
          {motion?.shapeAt ? (
            <span className="text-sm">{isPersian ? 'برای چرخش بکش' : 'Drag to rotate'}</span>
          ) : scenarioId === 'base_isolation_3d'
            ? isPersian
              ? 'چپ: پایه‌ثابت (نارنجی) · راست: جداسازی‌شده LRB (سبز) · درگ برای چرخش'
              : 'Left: Fixed-Base (Amber) · Right: Base-Isolated LRB (Emerald) · Drag to Orbit'
            : isPersian
              ? 'درگ با ماوس برای چرخش سه‌بعدی · اسکرول برای بزرگنمایی'
              : 'Drag to orbit 3D model · Scroll to zoom'}
        </div>
        <button
 type="button"
 onClick={() => resetCamRef.current?.()}
 className="pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
 >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className={motion?.shapeAt ? 'text-sm' : undefined}>
            {isPersian ? (motion?.shapeAt ? 'نمای اولیه' : 'بازنشانی دوربین') : 'Reset View'}
          </span>
        </button>
      </div>
    </div>
  );
};
