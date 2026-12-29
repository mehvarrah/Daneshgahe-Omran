import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ease, sections, stations, type Run, type Station } from '../../lib/soil_lab/experiments';
import { assembly, Kit, type Rig } from './kit';
import { buildRoom, centers } from './room';
import { meshDemo, sieveRig } from './sieve';
import { proctorRig } from './proctor';
import { oedometerRig } from './oedometer';
import { shearRig, triaxialRig } from './strengthRigs';
import { atterbergRig, permeabilityRig } from './indexRigs';
import { ovenRig } from './oven';
import { disposeWebGLRenderer } from '../../platform/webgl/webgl_lifecycle';

export type View = { station: Station | null; tool: number | null };
type Shot = { eye: T.Vector3; target: T.Vector3; fov: number };
const fov = 40;

export class Laboratory {
  private scene = new T.Scene();
  private camera = new T.PerspectiveCamera(fov, 1, 0.018, 48);
  private controls: OrbitControls;
  private renderer: T.WebGLRenderer;
  private roomPins: T.Object3D[] = [];
  private section = 0;
  private labels: (section: number) => void;
  private rigs: Record<Station, Rig>;
  private kit = new Kit();
  private ray = new T.Raycaster();
  private view: View = { station: null, tool: null };
  private flight: { from: Shot; to: Shot; start: number; lift: number } | null = null;
  private demo: ReturnType<typeof meshDemo>;
  private drop: { start: number; diameter: number; opening: number } | null = null;
  private frame = 0;
  private observer: ResizeObserver;
  private press: { x: number; y: number; id: number } | null = null;
  private point = new T.Vector3();
  private width = 0;
  private height = 0;
  private fitDistance = 0;
  private software: boolean;
  onPick: (index: number) => void = () => {};
  onLoss: () => void = () => {};

  constructor(private mount: HTMLElement, private markers: HTMLElement) {
    const renderer = this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    const gl = renderer.getContext();
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    this.software = /swiftshader|llvmpipe|software/i.test(gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER));
    renderer.setPixelRatio(this.software ? 1 : Math.min(devicePixelRatio, 1.65));
    renderer.shadowMap.enabled = !this.software;
    renderer.shadowMap.type = T.PCFShadowMap;
    const canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.touchAction = 'none';
    mount.appendChild(canvas);
    this.labels = buildRoom(this.kit, this.scene);
    const models = {
      sieve: sieveRig, proctor: proctorRig, oedometer: oedometerRig, oven: ovenRig,
      shear: shearRig, triaxial: triaxialRig, atterberg: atterbergRig, permeability: permeabilityRig,
    };
    this.rigs = {} as Record<Station, Rig>;
    stations.forEach((name, i) => {
      const root = assembly(this.scene, centers[i % centers.length]);
      root.userData.station = i;
      this.rigs[name] = models[name](this.kit, root);
      if (i < centers.length) this.roomPins.push(assembly(root, 0, -0.28, 1.05));
    });
    this.setSection(0);
    this.demo = meshDemo(this.kit, this.rigs.sieve.root);
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.128;
    this.controls.rotateSpeed = 0.59;
    this.controls.zoomSpeed = 0.74;
    this.controls.minPolarAngle = 0.09;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.046;
    this.controls.addEventListener('change', this.request);
    this.controls.addEventListener('start', this.cancelFlight);
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.clear);
    canvas.addEventListener('webglcontextlost', this.lost);
    this.resize();
    this.observer = new ResizeObserver(this.resize);
    this.observer.observe(mount);
  }

  private resize = () => {
    const { clientWidth: w, clientHeight: h } = this.mount;
    if (w < 2 || h < 2 || (this.width === w && this.height === h)) return;
    this.width = w; this.height = h;
    this.camera.aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.aim(false, !this.flight && this.fitDistance > 0);
  };

  private aim(animate: boolean, keepOrbit = false) {
    const { station, tool } = this.view;
    const rig = station ? this.rigs[station] : null;
    const tall = station === 'proctor' || station === 'triaxial' || station === 'permeability';
    const target = new T.Vector3(rig?.root.position.x ?? 0, station ? (tall ? 0.93 : 0.74) : 0.51, 0);
    if (station === 'atterberg') target.y = 0.31;
    let angle = station ? 0.405 : 0.248;
    let yaw = station ? 0.115 : -0.045;
    let span = station ? Math.max(tall ? 2.64 : 2.28, 2.68 / this.camera.aspect)
      : Math.max(4.55, 10.6 / this.camera.aspect);
    if (station === 'atterberg') {
      angle = 0.82;
      span = Math.max(1.82, 2.64 / this.camera.aspect);
    }
    if (rig && tool !== null) {
      rig.pins[tool].getWorldPosition(target);
      span = Math.max(1.13, 1.32 / this.camera.aspect);
      angle = 0.226;
      yaw = tool % 2 ? -0.145 : 0.12;
      if (station === 'sieve' && tool === 0) {
        if (this.demo.stage.visible) {
          this.demo.stage.getWorldPosition(target);
          angle = 0.39;
          yaw = 0.15;
          span = Math.max(1.38, 1.45 / this.camera.aspect);
        } else {
          angle = 1.32;
          yaw = 0;
        }
      }
      if (station === 'atterberg') {
        angle = tool === 3 ? 1.24 : 0.69;
        if (tool === 3) span *= 0.8;
      }
      if (station === 'shear' && tool === 4) { angle = 0.12; yaw = 0; span *= 0.68; }
      if (station === 'permeability' && tool === 1) { target.y = 1.12; span *= 1.6; }
      if (station === 'oedometer' && tool === 3) { target.x -= 0.207; angle = 0.051; yaw = 0; span *= 0.84; }
      if (station === 'proctor' && tool === 0 || station === 'oven' && tool === 2) angle = 0.75;
    }
    // Leave room for the floating camera controls below the lowest tool markers.
    if (station && tool === null && this.height < 460 && this.camera.aspect > 0.9) {
      target.y -= 0.12;
      span *= 1.1;
    }
    // On tall screens widen the lens instead of backing through the ceiling or the walls.
    const distance = Math.min(span / (2 * Math.tan(T.MathUtils.degToRad(fov / 2))),
      12, (4.5 - target.y) / Math.sin(angle));
    const lens = T.MathUtils.radToDeg(2 * Math.atan(span / (2 * distance)));
    const from = { eye: this.camera.position.clone(), target: this.controls.target.clone(), fov: this.camera.fov };
    // Expanding the workspace or reopening the panel should preserve the user's orbit and relative zoom.
    const eye = keepOrbit
      ? from.eye.clone().sub(from.target).multiplyScalar(distance / this.fitDistance).add(target)
      : new T.Vector3().setFromSphericalCoords(distance, Math.PI / 2 - angle, yaw).add(target);
    this.fitDistance = distance;
    this.controls.minDistance = station ? 0.74 : 3.75;
    this.controls.maxDistance = Math.max(distance + 0.62, station ? 4.65 : distance);
    this.controls.minAzimuthAngle = station ? -1.02 : -0.38;
    this.controls.maxAzimuthAngle = station ? 1.02 : 0.38;
    // Flush residual orbit damping before the next camera move.
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = true;
    this.flight = null;
    if (animate && from.eye.distanceTo(eye) > 0.001 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.flight = {
        from,
        to: { eye, target, fov: lens }, start: performance.now(), lift: Math.min(1.45, Math.abs(from.eye.x - eye.x) * 0.26),
      };
    } else {
      this.controls.target.copy(target);
      this.camera.position.copy(eye);
      this.camera.fov = lens;
      this.camera.updateProjectionMatrix();
      this.controls.update();
    }
    this.request();
  }
  tryGrain(diameter: number | null, opening: number) {
    const first = !this.demo.stage.visible;
    this.demo.stage.visible = diameter !== null;
    this.drop = diameter === null ? null : { start: performance.now() + (first ? 700 : 0), diameter, opening };
    if (first || !this.drop) this.aim(true);
    this.request();
  }
  focus(view: View) {
    if (view.station !== 'sieve' || view.tool !== 0) {
      this.drop = null;
      this.demo.stage.visible = false;
    }
    this.view = view;
    this.aim(true);
  }
  zoom(scale: number) {
    this.flight = null;
    const { target, minDistance, maxDistance } = this.controls;
    const offset = this.camera.position.sub(target);
    offset.setLength(T.MathUtils.clamp(offset.length() * scale, minDistance, maxDistance)).add(target);
    this.controls.update();
    this.request();
  }
  setSection(section: number) {
    this.section = section;
    this.labels(section);
    stations.forEach((s, i) => { this.rigs[s].root.visible = Math.floor(i / centers.length) === section; });
    this.request();
  }
  setRun(id: Station, r: Run, p: number) {
    this.rigs[id].pose(r, p);
    this.request();
  }
  private lost = (e: Event) => { e.preventDefault(); this.onLoss(); };
  private cancelFlight = () => { this.flight = null; };
  private clear = () => { this.press = null; };
  private down = (e: PointerEvent) => {
    this.press = e.button === 0 && e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  };
  private up = (e: PointerEvent) => {
    const start = this.press;
    this.clear();
    if (!start || e.pointerId !== start.id || Math.hypot(e.clientX - start.x, e.clientY - start.y) >= 6) return;
    const rect = this.mount.getBoundingClientRect();
    const point = new T.Vector2((e.clientX - rect.x) * 2 / rect.width - 1, 1 - (e.clientY - rect.y) * 2 / rect.height);
    this.ray.setFromCamera(point, this.camera);
    const { station } = this.view;
    const hits = this.ray.intersectObjects(station ? [this.rigs[station].root] : sections[this.section].map(s => this.rigs[s].root));
    for (const hit of hits) {
      let obj: T.Object3D | null = hit.object;
      let id: number | undefined;
      while (obj && obj.visible && !obj.userData.passThrough) {
        id ??= obj.userData[station ? 'tool' : 'station'];
        obj = obj.parent;
      }
      if (!obj && id !== undefined) { this.onPick(id); return; }
    }
  };

  private positionPins() {
    const pins = this.view.station ? this.rigs[this.view.station].pins : this.roomPins;
    const nodes = this.markers.children;
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i] as HTMLElement;
      if (!pins[i]) continue;
      const p = pins[i].getWorldPosition(this.point).project(this.camera);
      const x = (1 + p.x) * this.width / 2, y = (1 - p.y) * this.height / 2;
      node.style.visibility = this.flight || p.z > 1 || x < 14 || x > this.width - 14 || y < 15 || y > this.height - 15
        ? 'hidden' : 'visible';
      node.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) translate(-50%,-50%)';
    }
  }
  private request = () => {
    if (!this.frame) this.frame = requestAnimationFrame(this.draw);
  };
  private draw = (now: number) => {
    this.frame = 0;
    if (this.flight) {
      const { from, to, start, lift } = this.flight;
      const u = ease(now - start, 0, 790);
      this.camera.position.lerpVectors(from.eye, to.eye, u);
      this.camera.fov = T.MathUtils.lerp(from.fov, to.fov, u);
      this.camera.updateProjectionMatrix();
      this.camera.position.z += Math.sin(Math.PI * u) * lift;
      this.controls.target.lerpVectors(from.target, to.target, u);
      this.camera.lookAt(this.controls.target);
      if (u >= 1) this.flight = null;
      else this.request();
    } else this.controls.update();
    if (this.drop) {
      const { diameter, opening, start } = this.drop;
      const t = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1.3 : Math.max(0, (now - start) / 1000);
      this.demo.pose(diameter, opening, t);
      if (t < 1.25) this.request();
      else this.drop = null;
    }
    this.renderer.render(this.scene, this.camera);
    this.positionPins();
  };
  dispose() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.controls.removeEventListener('change', this.request);
    this.controls.removeEventListener('start', this.cancelFlight);
    this.controls.dispose();
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.down);
    canvas.removeEventListener('pointerup', this.up);
    canvas.removeEventListener('pointercancel', this.clear);
    canvas.removeEventListener('webglcontextlost', this.lost);
    this.kit.dispose(this.scene);
    disposeWebGLRenderer(this.renderer);
  }
}
