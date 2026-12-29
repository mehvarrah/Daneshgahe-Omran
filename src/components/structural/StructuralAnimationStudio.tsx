import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { LangMode } from '../../contracts/app';
import type { AnimationSceneId } from '../../contracts/calculator_modes';
import type { StudioInput } from '../../lib/structural/studio_response';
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
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { kit, type Update } from './studio/modelKit';
import { axialRig, cantilever, sectionRig } from './studio/elasticModels';
import { testRig, loadPath } from './studio/materialModels';
import { StudioPanel } from './studio/StudioPanel';
import { StudioSketch } from './studio/StudioSketch';
import './studio/studio.css';

export type { AnimationSceneId };
interface Props {
  langMode: LangMode;
  initialScene?: AnimationSceneId;
  theme?: 'light' | 'dark';
  compact?: boolean;
}

const builders = {
  tension_comp: axialRig,
  cantilever,
  cross_section: sectionRig,
  material_lab: testRig,
  load_path: loadPath,
};
type StageProps = { input: StudioInput; reset: number; fa: boolean; onVisible: (visible: boolean) => void };

function Stage({ input, reset, fa, onVisible }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [unavailable, setUnavailable] = useState(false);
  const apply = useRef<(input: StudioInput, reset: number) => void>(null);

  useEffect(() => {
    const el = host.current!;
    const soft = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !soft || el.clientWidth < 500,
        powerPreference: 'low-power',
      });
    } catch {
      setUnavailable(true);
      const visibility = createViewportVisibilityController(el, onVisible);
      onVisible(visibility.isVisible());
      return () => visibility.dispose();
    }
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const canvas = renderer.domElement;
    configureInteractiveWebGLCanvas(canvas);
    el.appendChild(canvas);
    const scene = new THREE.Scene();
    const env = createStudioEnvironment(renderer, 0.035);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.48;
    const sun = new THREE.DirectionalLight(0xfff5df, 2.24);
    sun.position.set(-5, 7, 5);
    const rim = new THREE.DirectionalLight(0x9acdff, 2.26);
    rim.position.set(1, 3, -4);
    scene.add(sun, rim, new THREE.HemisphereLight(0xe4f7ff, 0xa0b5d2, 1.34));
    const camera = new THREE.OrthographicCamera(-3, 3, 2.4, -2.4, 0.1, 80);
    const orbit = new OrbitControls(camera, canvas);
    orbit.enablePan = false;
    orbit.minZoom = 0.72;
    orbit.maxZoom = 2.7;
    orbit.minPolarAngle = 0.36;
    orbit.maxPolarAngle = Math.PI * 0.62;
    orbit.rotateSpeed = 0.64;
    orbit.zoomSpeed = 0.8;
    const scheduler = createWebGLFrameScheduler(renderer, soft, 50);
    let lost = false,
      disposed = false,
      update: Update | undefined,
      stage: THREE.Group | undefined;
    let active: StudioInput['scene'] | undefined,
      previousReset = -1;
    let data: StudioInput | undefined;
    const visibility = createViewportVisibilityController(el, (visible) => {
      onVisible(visible);
      if (visible) draw();
      else {
        scheduler.cancel();
        el.dataset.webglActive = 'paused';
      }
    });
    onVisible(visibility.isVisible());
    function draw() {
      if (disposed || lost || !visibility.isVisible() || scheduler.isPending()) return;
      scheduler.schedule(() => {
        if (disposed || lost || !data || !visibility.isVisible()) return;
        update?.(data.progress, data);
        renderer.render(scene, camera);
        el.dataset.webglActive = data.playing ? 'true' : 'idle';
      });
    }
    function fit(w: number, h: number) {
      const aspect = w / h;
      const half = Math.max(active === 'cantilever' ? 1.93 : 2.27, 2.79 / aspect);
      camera.top = half;
      camera.bottom = -half;
      camera.right = half * aspect;
      camera.left = -half * aspect;
      camera.updateProjectionMatrix();
      draw();
    }
    apply.current = (next, tick) => {
      data = next;
      if (next.scene !== active || tick !== previousReset) {
        if (next.scene !== active) {
          if (stage) {
            scene.remove(stage);
            disposeThreeTree(stage);
          }
          active = next.scene;
          stage = new THREE.Group();
          scene.add(stage);
          update = builders[active](stage, kit(stage));
        }
        previousReset = tick;
        camera.zoom = 1;
        camera.position.set(
          active === 'cantilever' ? 4.4 : 3.05,
          active === 'cross_section' ? 2.6 : 3.35,
          15,
        );
        orbit.target.set(0, active === 'cantilever' ? 0 : 0.085, 0);
        fit(Math.max(1, el.clientWidth), Math.max(1, el.clientHeight));
        orbit.update();
      }
      draw();
    };
    orbit.addEventListener('change', draw);
    const stopResize = attachViewportResizeObserver(
      el,
      (w, h) => {
        renderer.setPixelRatio(Math.min(2, getAdaptivePixelRatio(soft)));
        renderer.setSize(w, h, false);
        fit(w, h);
      },
      { minWidth: 100, minHeight: 100 },
    );
    function lose(e: Event) {
      e.preventDefault();
      lost = true;
      scheduler.cancel();
      setUnavailable(true);
    }
    function restore() {
      lost = false;
      setUnavailable(false);
      draw();
    }
    canvas.addEventListener('webglcontextlost', lose);
    canvas.addEventListener('webglcontextrestored', restore);
    return () => {
      disposed = true;
      apply.current = null;
      stopResize();
      visibility.dispose();
      scheduler.cancel();
      canvas.removeEventListener('webglcontextlost', lose);
      canvas.removeEventListener('webglcontextrestored', restore);
      orbit.removeEventListener('change', draw);
      orbit.dispose();
      disposeThreeTree(scene);
      env.dispose();
      disposeWebGLRenderer(renderer);
      canvas.remove();
    };
  }, [onVisible]);
  useEffect(() => {
    apply.current?.(input, reset);
  }, [input, reset]);
  return (
    <div
      className="fem-mount"
      ref={host}
      role="img"
      aria-label={
        unavailable
          ? fa
            ? 'نمای دوبعدی'
            : '2D view'
          : fa
            ? 'مدل سه‌بعدی، با کشیدن بچرخانید'
            : '3D model, drag to rotate'
      }
    >
      {unavailable && <StudioSketch input={input} fa={fa} />}
    </div>
  );
}

export function StructuralAnimationStudio(props: Props) {
  return (
    <ErrorBoundary langMode={props.langMode}>
      <StudioPanel {...props} stage={Stage} />
    </ErrorBoundary>
  );
}
