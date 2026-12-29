import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { StudioInput } from '../../../lib/structural/studio_response';

export type Update = (p: number, input: StudioInput) => void;
export const ink = 0x16355f,
  steel = 0x849fbc,
  porcelain = 0xe1ecfc,
  blue = 0x005bf0,
  orange = 0xff480e;
export const cool = new T.Color(blue),
  warm = new T.Color(orange),
  neutral = new T.Color(0x3dabc6);
type Finish = number | T.Material;

export function kit(root: T.Group) {
  const finishes = new Map<number, T.Material>();
  function paint(c: Finish) {
    if (typeof c !== 'number') return c;
    let m = finishes.get(c);
    if (!m) {
      m = new T.MeshStandardMaterial({
        color: c,
        metalness: c === steel ? 0.72 : 0.16,
        roughness: c === steel ? 0.29 : 0.44,
      });
      finishes.set(c, m);
    }
    return m;
  }
  function put(g: T.BufferGeometry, c: Finish, x: number, y: number, z: number, parent: T.Object3D = root) {
    const o = new T.Mesh(g, paint(c));
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }
  function group(x = 0, y = 0, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    root.add(g);
    return g;
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Finish,
    parent: T.Object3D = root,
    r = 0.035,
  ) {
    return put(new RoundedBoxGeometry(w, h, d, 1, Math.min(w / 4, h / 4, d / 4, r)), c, x, y, z, parent);
  }
  function pin(x: number, y: number, z: number, r: number, h: number, c: Finish, parent: T.Object3D = root) {
    return put(new T.CylinderGeometry(r, r, h, 24), c, x, y, z, parent);
  }
  function bolt(x: number, y: number, z: number, r: number, parent: T.Object3D = root) {
    pin(x, y, z, r, 0.038, ink, parent).rotation.x = Math.PI / 2;
    put(new T.CylinderGeometry(r * 0.71, r * 0.71, 0.044, 6), porcelain, x, y, z + 0.018, parent).rotation.x =
      Math.PI / 2;
  }
  function arrow(x: number, y: number, z: number, color: number, angle = 0) {
    // Local -Y is the force direction. The origin is at the arrow point.
    const g = group(x, y, z);
    g.rotation.z = angle;
    const c = new T.MeshStandardMaterial({
      color,
      roughness: 0.36,
      emissive: color,
      emissiveIntensity: 0.13,
    });
    put(new T.ConeGeometry(0.176, 0.296, 32), c, 0, 0.148, 0, g).rotation.z = Math.PI;
    pin(0, 0.497, 0, 0.076, 0.46, c, g);
    return g;
  }
  function shadow(x: number, y: number, z: number, w: number, d: number) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d')!;
    const fade = ctx.createRadialGradient(48, 48, 4, 48, 48, 48);
    fade.addColorStop(0, '#061b36b0');
    fade.addColorStop(0.52, '#061b365e');
    fade.addColorStop(1, '#061b3600');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 96, 96);
    const mat = new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    });
    put(new T.PlaneGeometry(w, d), mat, x, y, z).rotation.x = -Math.PI / 2;
  }
  function base(x: number, w = 1.98) {
    shadow(x, -1.7, 0, w * 1.6, 2.45);
    box(x, -1.586, 0, w, 0.212, 1.26, ink);
    box(x, -1.444, 0, w - 0.06, 0.094, 1.21, porcelain);
    for (const sign of [-1, 1]) {
      box(x + sign * (w / 2 - 0.23), -1.69, 0, 0.31, 0.09, 0.9, steel);
      bolt(x + sign * (w / 2 - 0.2), -1.57, 0.64, 0.053);
    }
  }
  function rig(x: number, c: number, hydraulic = false) {
    base(x);
    for (const side of [-1, 1]) {
      const dx = x + side * 0.78;
      pin(dx, -0.03, -0.21, 0.06, 2.79, steel);
      pin(dx, -1.31, -0.21, 0.115, 0.18, ink);
      pin(dx, 1.32, -0.21, 0.091, 0.11, ink);
      pin(dx, 1.4, -0.21, 0.062, 0.06, porcelain);
    }
    const head = group(x, 1, 0);
    for (const [part, sign] of [
      [head, -1],
      [group(x, -1.243), 1],
    ] as const) {
      box(0, 0, 0, 1.84, 0.249, 0.78, steel, part);
      box(0, 0, 0.383, 1.79, 0.215, 0.072, ink, part);
      box(0, 0, 0.425, 0.65, 0.051, 0.018, c, part);
      for (const side of [-1, 1]) bolt(side * 0.71, 0, 0.428, 0.059, part);
      if (hydraulic) {
        pin(0, 0.16 * sign, 0, 0.39, 0.09, porcelain, part);
      } else {
        box(0, 0.185 * sign, 0, 0.58, 0.178, 0.59, porcelain, part);
        bolt(0, 0.183 * sign, 0.301, 0.083, part);
      }
    }
    return head;
  }
  return { box, pin, arrow, bolt, shadow, base, rig, group, put };
}
export type Kit = ReturnType<typeof kit>;

// Surface and element grid share the same position attribute, including while scrubbing.
export function surface(root: T.Group, g: T.BufferGeometry) {
  const pos = g.getAttribute('position');
  const rest = pos.array.slice();
  const colors = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  g.setAttribute('color', colors);
  const m = new T.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.24,
    roughness: 0.58,
    side: T.DoubleSide,
  });
  const body = new T.Mesh(g, m);
  body.frustumCulled = false;
  root.add(body);
  const gridMaterial = new T.LineBasicMaterial({
    transparent: true,
    opacity: 0.17,
    color: 0x042955,
    depthWrite: false,
  });
  const lines = new T.BufferGeometry();
  lines.setAttribute('position', pos);
  const ids = g.getIndex()!;
  const idx: number[] = [];
  for (let i = 0; i < ids.count; i += 3)
    idx.push(ids.getX(i), ids.getX(i + 1), ids.getX(i + 1), ids.getX(i + 2));
  lines.setIndex(idx);
  const wire = new T.LineSegments(lines, gridMaterial);
  wire.frustumCulled = false;
  root.add(wire);
  m.polygonOffset = true;
  m.polygonOffsetFactor = 1;
  m.polygonOffsetUnits = 1;
  return {
    pos,
    rest,
    colors,
    finish(mesh: boolean) {
      wire.visible = mesh;
      pos.needsUpdate = true;
      colors.needsUpdate = true;
      g.computeVertexNormals();
    },
  };
}
