import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { MachineId } from '../../data/faculties/fac04/machines';
import { labelPosition, type Rect } from '../../lib/road_lab/labels';
import { duration } from '../../lib/road_lab/motion';
import {
  attachViewportResizeObserver,
  configureInteractiveWebGLCanvas,
  createViewportVisibilityController,
  createWebGLFrameScheduler,
  detectSoftwareWebGL,
  disposeThreeTree,
  disposeWebGLRenderer,
  getAdaptivePixelRatio,
} from '../../platform/webgl/webgl_lifecycle';
import { prefersReducedMotion } from '../../platform/webgl/motion_preferences';
import { batch, group, type Model } from './parts';
import { dumpTruck, excavator } from './earthwork';
import { dozer, grader, roller } from './grading';
import { mill, paver } from './paving';
import { worksite } from './site';

const machines = { excavator, dump_truck: dumpTruck, bulldozer: dozer, grader, roller, milling: mill, paver };

export function createScene(
  mount: HTMLDivElement,
  pins: HTMLDivElement,
  update: (step: number) => void,
  lost: () => void,
) {
  const software = detectSoftwareWebGL();
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  configureInteractiveWebGLCanvas(canvas);
  canvas.setAttribute('aria-hidden', 'true');
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = T.PCFShadowMap;
  mount.append(canvas);
  const camera = new T.PerspectiveCamera(36, 1, 0.08, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.rotateSpeed = 0.67;
  controls.minPolarAngle = 0.13;
  controls.maxPolarAngle = Math.PI * 0.48;
  const scheduler = createWebGLFrameScheduler(renderer, software, 34);
  let scene = new T.Scene(),
    freeLight = () => {},
    model: Model | undefined;
  let resize = false,
    playing = false,
    rate = 1,
    step = 0,
    last = 0,
    report = 0,
    width = 0,
    height = 0,
    dirty = true;
  const point = new T.Vector3(),
    goal = new T.Vector3(),
    start = new T.Vector3(),
    eye = new T.Vector3(),
    end = new T.Vector3();
  let fly = 0;
  const viewport = createViewportVisibilityController(mount, (visible) => {
    last = 0;
    if (visible) request();
    else scheduler.cancel();
  });
  function request() {
    if (viewport.isVisible()) scheduler.schedule(render);
  }
  function render() {
    if (!model || !viewport.isVisible()) return;
    const now = performance.now();
    if (resize) {
      // Resize the drawing buffer and render in the same frame to avoid a blank canvas.
      renderer.setPixelRatio(getAdaptivePixelRatio(software, window.devicePixelRatio, width));
      renderer.setSize(width, height, false);
      resize = false;
    }
    if (playing) {
      step = Math.min(4, step + (Math.min(now - (last || now), 250) * rate * 4) / (duration * 1000));
      last = now;
      dirty = true;
      if (step === 4) playing = false;
      if (!playing || now - report > 70) {
        update(step);
        report = now;
      }
    }
    if (dirty) {
      model.pose(step);
      dirty = false;
    }
    if (fly) {
      const u = Math.min(1, (now - fly) / 550);
      const k = u * u * (3 - 2 * u);
      camera.position.lerpVectors(eye, end, k);
      controls.target.lerpVectors(start, goal, k);
      controls.update();
      if (u === 1) fly = 0;
    }
    renderer.render(scene, camera);
    if (!playing) canvas.dataset.step = step.toFixed(3);
    if (!pins.hidden) {
      const occupied: Rect[] = [];
      const toolbar = mount.parentElement?.querySelector<HTMLElement>('.rl-camera');
      if (toolbar)
        occupied.push({
          left: toolbar.offsetLeft,
          top: toolbar.offsetTop,
          right: toolbar.offsetLeft + toolbar.offsetWidth,
          bottom: toolbar.offsetTop + toolbar.offsetHeight,
        });
      model.pins.forEach((pin, i) => {
        const node = pins.children[i] as HTMLElement | undefined;
        if (!node) return;
        pin.getWorldPosition(point).project(camera);
        node.hidden = Math.abs(point.x) > 1 || Math.abs(point.y) > 1 || Math.abs(point.z) > 1;
        if (node.hidden) return;
        const x = ((point.x + 1) * width) / 2,
          y = ((1 - point.y) * height) / 2;
        const p = labelPosition(x, y, width, height, occupied);
        occupied.push({ left: p.x - 22, right: p.x + 22, top: p.y - 22, bottom: p.y + 22 });
        node.style.transform = 'translate(-50%,-50%) translate(' + p.x + 'px,' + p.y + 'px)';
        node.style.setProperty('--leader-length', Math.hypot(x - p.x, y - p.y) + 'px');
        node.style.setProperty('--leader-angle', Math.atan2(y - p.y, x - p.x) + 'rad');
      });
    }
    if (playing || fly) request();
  }
  function view(part = -1, side = false, instant = false) {
    if (!model || !height) return;
    const distance = model.width / (2 * Math.tan(Math.PI / 10) * Math.min(camera.aspect, 1.39));
    const offset = new T.Vector3(side ? 0 : 0.46, side ? 0.09 : 0.45, 1).normalize();
    if (part >= 0) {
      if (dirty) model.pose(step);
      model.pins[part].getWorldPosition(goal);
    } else goal.set(...model.target);
    end.copy(goal).addScaledVector(offset, distance * (part >= 0 ? 0.51 : 1));
    controls.minDistance = distance * 0.27;
    controls.maxDistance = distance * 1.7;
    start.copy(controls.target);
    eye.copy(camera.position);
    fly = instant || prefersReducedMotion() ? 0 : performance.now();
    if (!fly) {
      camera.position.copy(end);
      controls.target.copy(goal);
      controls.update();
    }
    request();
  }
  function stopFlight() {
    fly = 0;
  }
  function loss(e: Event) {
    e.preventDefault();
    scheduler.cancel();
    lost();
  }
  controls.addEventListener('change', request);
  controls.addEventListener('start', stopFlight);
  canvas.addEventListener('webglcontextlost', loss);
  const unwatch = attachViewportResizeObserver(
    mount,
    (w, h) => {
      // Ignore transient zero-sized layouts during phone rotation.
      if (w < 2 || h < 2) return;
      width = w;
      height = h;
      resize = true;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      view(-1, false, true);
    },
    { minWidth: 1, minHeight: 1 },
  );
  return {
    load(id: MachineId, dark: boolean) {
      freeLight();
      disposeThreeTree(scene);
      scene = new T.Scene();
      delete canvas.dataset.step;
      freeLight = worksite(scene, dark, id === 'paver' || id === 'milling', software);
      model = machines[id](group(scene));
      batch(scene);
      step = 0;
      last = 0;
      playing = false;
      dirty = true;
      model.pose(0);
      view(-1, false, true);
    },
    play(on: boolean) {
      playing = on;
      last = 0;
      if (!on) update(step);
      request();
    },
    speed(value: number) {
      rate = value;
    },
    seek(value: number) {
      step = value;
      last = 0;
      dirty = true;
      update(step);
      request();
    },
    zoom(factor: number) {
      fly = 0;
      const delta = camera.position.clone().sub(controls.target).multiplyScalar(factor);
      camera.position.copy(controls.target).add(delta);
      controls.update();
      request();
    },
    view,
    dispose() {
      unwatch();
      viewport.dispose();
      scheduler.cancel();
      controls.removeEventListener('change', request);
      controls.removeEventListener('start', stopFlight);
      controls.dispose();
      canvas.removeEventListener('webglcontextlost', loss);
      freeLight();
      disposeThreeTree(scene);
      disposeWebGLRenderer(renderer);
    },
  };
}
