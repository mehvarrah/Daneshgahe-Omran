import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { stations, tourSeconds, type Station, type View } from '../../lib/asphalt_lab/plant';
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
import { details } from './interiors';
import { anchors, buildPlant, views } from './model';

export function initPlant(
  mount: HTMLDivElement,
  pins: HTMLDivElement,
  select: (s: Station) => void,
  next: () => void,
  failed: () => void,
) {
  const software = detectSoftwareWebGL();
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const canvas = renderer.domElement;
  configureInteractiveWebGLCanvas(canvas);
  canvas.setAttribute('aria-hidden', 'true');
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const sun = new T.DirectionalLight(0xfff3db, 2.24);
  sun.position.set(6, 16, 8);
  sun.castShadow = !software;
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.1, far: 48 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.019;
  const rim = new T.DirectionalLight(0xb9dcff, 1.53);
  rim.position.set(-6, 7, -4);
  scene.add(sun, rim, new T.HemisphereLight(0xe5f3ff, 0xd1c2b9, 1.62));
  let model: ReturnType<typeof buildPlant>;
  try {
    model = buildPlant(scene);
  } catch (e) {
    disposeThreeTree(scene);
    disposeWebGLRenderer(renderer);
    throw e;
  }
  mount.append(canvas);
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
  camera.position.set(0, 20, 40);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.minPolarAngle = 0.09;
  controls.maxPolarAngle = Math.PI * 0.482;
  controls.rotateSpeed = 0.52;
  const scheduler = createWebGLFrameScheduler(renderer, software, 44);
  let current: View = 'all',
    w = 1,
    h = 1,
    last = 0,
    flight = 0,
    time = 3.3,
    elapsed = 0,
    playing = false,
    auto = false,
    dirty = true,
    disposed = false;
  let detail: number | null = null;
  let startZoom = 1,
    endZoom = 1;
  const start = new T.Vector3(),
    goal = new T.Vector3(),
    eye = new T.Vector3(),
    offset = new T.Vector3(),
    axis = new T.Quaternion(),
    tmp = new T.Vector3();
  const viewport = createViewportVisibilityController(mount, (shown) => {
    last = 0;
    if (shown) request();
    else scheduler.cancel();
  });
  function request() {
    if (!disposed && viewport.isVisible()) scheduler.schedule(draw);
  }
  function focus(id: View, instant = false) {
    const v = views[id];
    current = id;
    goal.set(...v.target);
    endZoom = Math.min(w / v.width, h / v.height);
    if (id !== 'all' && detail !== null) {
      // Frame the part independently of nearby walkways and tanks.
      const span = {
        feed: 4.8,
        dryer: 4.4,
        filter: 5.8,
        lift: 3.8,
        screen: 4.2,
        weigh: 6.5,
        binder: 6,
        mix: 4.4,
        truck: 5.1,
      }[id];
      goal.set(...details[id][detail].at);
      endZoom = Math.min(w / span, h / (span * 0.88));
    }
    controls.minZoom = Math.min(w / 31, h / 22);
    controls.maxZoom = Math.max(w / 3, h / 2);
    startZoom = camera.zoom;
    start.copy(controls.target);
    eye.copy(camera.position).sub(start).normalize();
    offset.set(...v.angle).normalize();
    axis.setFromUnitVectors(eye, offset);
    flight = instant || prefersReducedMotion() ? 0 : performance.now();
    if (!flight) fly(1);
    dirty = true;
    request();
  }
  function fly(f: number) {
    const k = f * f * (3 - 2 * f);
    controls.target.lerpVectors(start, goal, k);
    camera.position
      .copy(eye)
      .applyQuaternion(new T.Quaternion().slerp(axis, k))
      .multiplyScalar(44)
      .add(controls.target);
    camera.zoom = startZoom * Math.pow(endZoom / startZoom, k);
    camera.updateProjectionMatrix();
    controls.update();
  }
  // Offset crowded markers on small displays and keep a leader to the actual anchor.
  const offsets = [
    [0, 0],
    [6, 0],
    [-6, 0],
    [0, -36],
    [34, 0],
    [-34, 0],
    [0, 36],
    [28, -26],
    [-28, -26],
    [26, 28],
    [-26, 28],
    [0, -54],
    [54, 0],
    [-54, 0],
    [0, 54],
    [-71, -34],
    [-68, -33],
    [-54, 42],
    [54, -42],
    [54, 42],
  ];
  const rtl = mount.closest('dialog')?.dir === 'rtl';
  function labels() {
    const occupied: number[][] = [];
    const points = current === 'all' ? stations.map((s) => anchors[s]) : details[current].map((d) => d.at);
    points.forEach((anchor, i) => {
      const pin = pins.children[i] as HTMLElement | undefined;
      if (!pin) return;
      tmp.set(...anchor).project(camera);
      const x = ((tmp.x + 1) * w) / 2,
        y = ((1 - tmp.y) * h) / 2;
      pin.hidden = true;
      if ((detail !== null && detail !== i) || x < 0 || x > w || y < 0 || y > h) return;
      for (const [dx, dy] of offsets) {
        const a = x + dx,
          b = y + dy;
        if (detail !== null && Math.abs(dx) < 10 && dy === 0) continue;
        if (a < 22 || a > w - 22 || b < 22 || b > h - 22) continue;
        const edge = rtl ? w - a : a;
        if ((b < 74 && edge < 181) || (b > h - 74 && (edge < 148 || w - edge < 116))) continue;
        if (occupied.some(([u, v]) => Math.abs(u - a) < 44 && Math.abs(v - b) < 44)) continue;
        occupied.push([a, b]);
        pin.hidden = false;
        pin.style.transform = 'translate3d(' + Math.round(a - 22) + 'px,' + Math.round(b - 22) + 'px,0)';
        pin.style.setProperty('--leader', Math.hypot(dx, dy) + 'px');
        pin.style.setProperty('--angle', Math.atan2(-dy, -dx) + 'rad');
        break;
      }
    });
  }
  function draw() {
    if (disposed || !viewport.isVisible()) return;
    const now = performance.now();
    // Absolute poses allow slow GPUs to skip frames without stretching the lesson.
    // Pause and visibility transitions clear last to exclude time away.
    const dt = Math.max(0, (now - (last || now)) / 1000);
    last = now;
    if (playing) {
      time += dt;
      model.tick(time);
      if (auto) {
        elapsed += dt;
        mount.parentElement?.style.setProperty('--tour', String(elapsed / tourSeconds));
        if (elapsed >= tourSeconds) {
          elapsed = 0;
          auto = false;
          next();
        }
      }
    }
    if (flight) {
      const f = Math.min(1, (now - flight) / 650);
      fly(f);
      if (f === 1) flight = 0;
    }
    try {
      renderer.render(scene, camera);
    } catch {
      failed();
      return;
    }
    if (dirty) {
      labels();
      dirty = false;
    }
    if (playing || flight) request();
  }
  function changed() {
    dirty = true;
    request();
  }
  function interrupt() {
    flight = 0;
  }
  const ray = new T.Raycaster(),
    ndc = new T.Vector2();
  let press: PointerEvent | undefined;
  function down(e: PointerEvent) {
    press = e.isPrimary && e.button === 0 ? e : undefined;
  }
  function pick(e: PointerEvent) {
    const a = press;
    press = undefined;
    if (!a || e.pointerId !== a.pointerId || Math.hypot(e.clientX - a.clientX, e.clientY - a.clientY) > 6)
      return;
    const bounds = canvas.getBoundingClientRect();
    ndc.set(
      ((e.clientX - bounds.left) / bounds.width) * 2 - 1,
      1 - ((e.clientY - bounds.top) / bounds.height) * 2,
    );
    ray.setFromCamera(ndc, camera);
    for (const hit of ray.intersectObjects(model.units, true)) {
      let obj: T.Object3D = hit.object;
      while (obj.parent && obj.parent !== scene && obj.visible) obj = obj.parent;
      if (obj.visible && obj.parent === scene) {
        select(obj.name as Station);
        break;
      }
    }
  }
  function lost(e: Event) {
    e.preventDefault();
    scheduler.cancel();
    failed();
  }
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointerup', pick);
  controls.addEventListener('change', changed);
  controls.addEventListener('start', interrupt);
  const unwatch = attachViewportResizeObserver(
    mount,
    (width, height) => {
      w = width;
      h = height;
      renderer.setPixelRatio(getAdaptivePixelRatio(software, window.devicePixelRatio, w));
      renderer.setSize(w, h, false);
      Object.assign(camera, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 });
      focus(current, true);
    },
    { minWidth: 1, minHeight: 1 },
  );
  return {
    configure(id: View, run: boolean, advance: boolean, cut: boolean, part: number | null) {
      if (current !== id || advance !== auto) {
        elapsed = 0;
        mount.parentElement?.style.setProperty('--tour', '0');
      }
      if (current !== id || detail !== part) {
        const newStation = current !== id;
        detail = part;
        focus(id);
        if (newStation) time = id === 'truck' ? 7.65 : id === 'weigh' || id === 'screen' ? 5.93 : 3.35;
      }
      last = 0;
      playing = run;
      auto = advance;
      model.section(cut, id !== 'all' && part !== null ? id : undefined);
      model.tick(time);
      changed();
      canvas.dataset.view = id;
    },
    reset() {
      focus(current);
    },
    zoom(by: number) {
      interrupt();
      camera.zoom = T.MathUtils.clamp(camera.zoom * by, controls.minZoom, controls.maxZoom);
      camera.updateProjectionMatrix();
      changed();
    },
    dispose() {
      disposed = true;
      unwatch();
      viewport.dispose();
      scheduler.cancel();
      controls.removeEventListener('change', changed);
      controls.removeEventListener('start', interrupt);
      controls.dispose();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointerup', pick);
      canvas.removeEventListener('webglcontextlost', lost);
      sun.shadow.dispose();
      scene.traverse((m) => {
        if (m instanceof T.InstancedMesh) m.dispose();
      });
      disposeThreeTree(scene);
      disposeWebGLRenderer(renderer);
    },
  };
}
