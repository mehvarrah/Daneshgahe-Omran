import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { box, paint, rod, steel, type XYZ } from '../road-lab/parts';

export const ink = 0x223653,
  zinc = 0x9caec2,
  ivory = 0xeff4f7,
  sea = 0x008e9a,
  cobalt = 0x1265d8,
  safety = 0xffb120,
  rust = 0xeb5934,
  stone = 0x95816e;
export type Tick = (time: number) => void;

// Each moving assembly gets one draw call. Keep contacts, articulated parts and
// transparent details as separate children of the same pickable station.
export function weld(p: T.Group) {
  const list: T.BufferGeometry[] = [];
  for (const m of [...p.children]) {
    if (
      !(m instanceof T.Mesh) ||
      !(m.material instanceof T.MeshStandardMaterial) ||
      m instanceof T.InstancedMesh
    )
      continue;
    m.updateMatrix();
    const g: T.BufferGeometry = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.applyMatrix4(m.matrix);
    g.deleteAttribute('uv');
    const rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) m.material.color.toArray(rgb, i);
    g.setAttribute('color', new T.BufferAttribute(rgb, 3));
    list.push(g);
    m.geometry.dispose();
    m.material.dispose();
    p.remove(m);
  }
  if (!list.length) return;
  const g = mergeGeometries(list);
  list.forEach((a) => a.dispose());
  if (!g) throw Error('Incompatible plant geometry');
  const mesh = new T.Mesh(
    g,
    new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, metalness: 0.14, roughness: 0.58 }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  p.add(mesh);
}

export function cylinder(
  p: T.Group,
  c: number,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  bottom = r,
) {
  return paint(p, new T.CylinderGeometry(r, bottom, h, 32), c, x, y, z);
}
export function hopper(
  p: T.Group,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: number,
  cutaway?: { cover: T.Group; fill: number },
) {
  const shape = (radius: number, height: number) =>
    new T.CylinderGeometry(0.707 * radius, 0.22 * radius, height, 4).rotateY(Math.PI / 4).scale(w, 1, d);
  if (cutaway) {
    // Separate the front wall of a tapered bin from its aggregate core.
    const wall = (count: number, angle: number) =>
      new T.CylinderGeometry(0.707, 0.22, h, count, 1, true, angle, (count * Math.PI) / 2).scale(w, 1, d);
    paint(p, wall(3, Math.PI / 4), c, x, y, z);
    paint(cutaway.cover, wall(1, -Math.PI / 4), c, x, y, z);
    paint(p, shape(0.91, h * 0.97), cutaway.fill, x, y, z);
    for (let i = 0; i < 36; i++) {
      const t = ((i % 9) + 1) / 10;
      const scale = 0.31 + 0.69 * t;
      paint(
        p,
        new T.IcosahedronGeometry(0.045 + t * 0.022, 0),
        i % 4 ? cutaway.fill : 0xb9ac94,
        x + Math.sin(i * 7.7) * w * 0.36 * scale,
        y + (t - 0.5) * h,
        z + d * scale * 0.418,
      );
    }
  } else paint(p, shape(1, h), c, x, y, z);
  box(p, ivory, x, y + h / 2, z, w + 0.055, 0.07, d + 0.055);
  box(p, ink, x, y - h / 2, z, w * 0.34, 0.14, d * 0.34);
}
export function rail(p: T.Group, a: XYZ, b: XYZ, h = 0.52) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b);
  const count = Math.ceil(A.distanceTo(B) / 0.78);
  for (let i = 0; i <= count; i++) {
    const v = A.clone().lerp(B, i / count);
    box(p, safety, v.x, v.y + h / 2, v.z, 0.038, h, 0.038);
  }
  for (const k of [0.43, 1]) {
    rod(p, safety, [a[0], a[1] + h * k, a[2]], [b[0], b[1] + h * k, b[2]], 0.025);
  }
}
export function pipe(p: T.Group, color: number, r: number, ...pts: XYZ[]) {
  for (let i = 1; i < pts.length; i++) rod(p, color, pts[i - 1], pts[i], r);
  for (const pt of pts.slice(1, -1)) paint(p, new T.SphereGeometry(r * 1.04, 10, 8), color, ...pt);
}
export function ladder(p: T.Group, x: number, z: number, start: number, end: number) {
  for (const s of [-1, 1]) box(p, steel, x + s * 0.22, (start + end) / 2, z, 0.05, end - start, 0.05);
  for (let y = start + 0.17; y < end; y += 0.23) box(p, safety, x, y, z, 0.44, 0.033, 0.05);
}
export function skid(p: T.Group, x: number, z: number, w: number, d: number, h: number) {
  for (const dx of [-w / 2, w / 2])
    for (const dz of [-d / 2, d / 2]) {
      box(p, ink, x + dx, h / 2, z + dz, 0.13, h, 0.13);
      box(p, zinc, x + dx, 0.09, z + dz, 0.31, 0.16, 0.31);
    }
  box(p, steel, x, h, z, w + 0.3, 0.17, d + 0.3);
}

// A single instanced mesh per stream, with a deterministic phase for each grain.
export function stream(
  p: T.Group,
  start: XYZ,
  end: XYZ,
  color: number,
  r: number,
  count: number,
  rate: number,
  spread = 0.14,
) {
  const obj = new T.Object3D();
  const grains = new T.InstancedMesh(
    new T.IcosahedronGeometry(r, 0),
    new T.MeshStandardMaterial({ color, flatShading: true }),
    count,
  );
  grains.frustumCulled = false;
  grains.instanceMatrix.setUsage(T.DynamicDrawUsage);
  p.add(grains);
  const from = new T.Vector3(...start),
    to = new T.Vector3(...end);
  return (time: number, amount = 1) => {
    grains.visible = amount > 0.01;
    if (!grains.visible) return;
    grains.count = Math.ceil(amount * count);
    for (let i = 0; i < grains.count; i++) {
      const u = (i * 0.618034 + time * rate) % 1;
      obj.position.lerpVectors(from, to, u);
      if (end[1] < start[1] - 0.3) obj.position.y = start[1] + (end[1] - start[1]) * u * u;
      obj.position.z += spread * Math.sin(i * 42.1);
      obj.position.x += spread * 0.55 * Math.cos(i * 8);
      obj.rotation.set(i, u * 8, i * 17);
      obj.scale.setScalar(0.68 + (i % 6) / 10);
      obj.updateMatrix();
      grains.setMatrixAt(i, obj.matrix);
    }
    grains.instanceMatrix.needsUpdate = true;
  };
}
