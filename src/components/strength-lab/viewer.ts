import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  attachViewportResizeObserver,
  configureInteractiveWebGLCanvas,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeWebGLRenderer,
  getAdaptivePixelRatio,
} from '../../platform/webgl/webgl_lifecycle';
import type { Specimen } from '../../lib/strength_lab/experiments';
import { Kit } from '../soil-lab/kit';
import { apparatus } from './rig';

export function createViewer(mount: HTMLElement, markers: HTMLElement, fail: () => void) {
  const software = detectSoftwareWebGL();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  configureInteractiveWebGLCanvas(canvas);
  canvas.setAttribute('aria-hidden', 'true');
  mount.append(canvas);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minPolarAngle = 0.18;
  controls.maxPolarAngle = 1.57;
  controls.rotateSpeed = 0.59;
  controls.zoomSpeed = 0.75;
  const sun = new T.DirectionalLight(0xfff6ea, 2.12);
  sun.position.set(5, 9, 6);
  const rim = new T.DirectionalLight(0xc0e4ff, 1.93);
  rim.position.set(-5, 4, -6);
  const sky = new T.HemisphereLight(0xebf7ff, 0xc7b8aa, 1.7);
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = T.PCFShadowMap;
  sun.castShadow = !software;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 7, bottom: -6 });
  sun.shadow.normalBias = 0.018;
  const scheduler = createWebGLFrameScheduler(renderer, software, 40);
  let rig: ReturnType<typeof apparatus> | undefined;
  let scene = new T.Scene(),
    kit: Kit | undefined;
  let width = 1,
    height = 1,
    done = false;
  let specimen: Specimen | undefined;
  const v = new T.Vector3();
  const viewport = createViewportVisibilityController(mount, (show) =>
    show ? request() : scheduler.cancel(),
  );
  function request() {
    if (!done && viewport.isVisible()) scheduler.schedule(draw);
  }
  function draw() {
    if (!rig || done) return;
    try {
      renderer.render(scene, camera);
      rig.pins.forEach((obj, i) => {
        const node = markers.children[i] as HTMLElement;
        if (!node) return;
        obj.getWorldPosition(v).project(camera);
        node.style.visibility = Math.abs(v.x) > 1 || Math.abs(v.y) > 1 ? 'hidden' : '';
        const x = (width * (1 + v.x)) / 2,
          y = (height * (1 - v.y)) / 2;
        const left =
          i === 1 ||
          (i === 0 &&
            (specimen?.id === 'torsion' || specimen?.id === 'fatigue' || specimen?.id === 'thermal'));
        const edge = left ? Math.min(x - 28, width * 0.19) : Math.max(x + 28, width * 0.81);
        const dx = T.MathUtils.clamp(edge, 50, width - 50) - x;
        const dy = T.MathUtils.clamp(height * [0.24, 0.49, 0.71][i], 45, height - 45) - y;
        node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
        const line = node.firstElementChild as HTMLElement;
        line.style.width = Math.hypot(dx, dy) + 'px';
        line.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
        (node.lastElementChild as HTMLElement).style.transform =
          'translate(' + dx + 'px,' + dy + 'px) translate(-50%,-50%)';
      });
    } catch {
      fail();
    }
  }
  function zoom(factor: number) {
    camera.zoom = T.MathUtils.clamp(camera.zoom * factor, controls.minZoom, controls.maxZoom);
    camera.updateProjectionMatrix();
    request();
  }
  function fit() {
    if (!rig) return;
    const scale = Math.min(
      width / (rig.width + 0.85),
      (height - 18) / (rig.height + (rig.width > 7 ? 1.06 : 0.49)),
    );
    controls.minZoom = scale * 0.64;
    controls.maxZoom = scale * 4;
    camera.zoom = scale;
    camera.updateProjectionMatrix();
    controls.target.set(0, rig.height / 2 - 0.18, 0);
    camera.position.set(4.6, 2.75, 12).add(controls.target);
    controls.update();
    request();
  }
  function lost(e: Event) {
    e.preventDefault();
    scheduler.cancel();
    fail();
  }
  controls.addEventListener('change', request);
  canvas.addEventListener('webglcontextlost', lost);
  const unwatch = attachViewportResizeObserver(
    mount,
    (w, h) => {
      width = w;
      height = h;
      renderer.setPixelRatio(getAdaptivePixelRatio(software, window.devicePixelRatio, w));
      renderer.setSize(w, h, false);
      Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
      fit();
    },
    { minWidth: 1, minHeight: 1 },
  );
  return {
    update(next: Specimen, p: number) {
      if (next !== specimen) {
        const reset = specimen?.id !== next.id;
        specimen = next;
        kit?.dispose(scene);
        scene = new T.Scene();
        scene.add(sun, rim, sky);
        kit = new Kit();
        rig = apparatus(scene, next, kit);
        if (reset) fit();
      }
      rig?.pose(p);
      request();
    },
    rotate() {
      camera.position
        .sub(controls.target)
        .applyAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 6)
        .add(controls.target);
      controls.update();
    },
    fit,
    zoom,
    dispose() {
      done = true;
      scheduler.cancel();
      unwatch();
      viewport.dispose();
      controls.removeEventListener('change', request);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', lost);
      kit?.dispose(scene);
      sun.shadow.dispose();
      disposeWebGLRenderer(renderer);
    },
  };
}
