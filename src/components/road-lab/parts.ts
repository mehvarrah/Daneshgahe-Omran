import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const amber = 0xffaa16,
  gold = 0xffc531,
  steel = 0x465366,
  rubber = 0x17202b,
  chrome = 0xc3d3de,
  blue = 0x2063c6,
  windowBlue = 0x26546c,
  earth = 0xa96434;
export type XYZ = [number, number, number];
export type Model = {
  width: number;
  target: XYZ;
  pins: T.Object3D[];
  pose: (step: number) => void;
};

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const part = new T.Group();
  parent.add(part);
  part.position.set(x, y, z);
  return part;
}

export function paint(parent: T.Object3D, geometry: T.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
  const metal = color === steel || color === chrome;
  const mesh = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({
      color,
      roughness: color === windowBlue ? 0.22 : metal ? 0.48 : 0.76,
      metalness: metal ? 0.33 : 0.04,
    }),
  );
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
export function box(
  p: T.Object3D,
  c: number,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) {
  return paint(p, r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d), c, x, y, z);
}
export function disk(p: T.Object3D, c: number, x: number, y: number, z: number, r: number, d: number) {
  const m = paint(p, new T.CylinderGeometry(r, r, d, 24), c, x, y, z);
  m.rotation.x = Math.PI / 2;
  return m;
}
export function plate(p: T.Object3D, c: number, outline: number[][], width: number, z = 0) {
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)));
  return paint(p, new T.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false }), c, 0, 0, z - width / 2);
}
export function rod(p: T.Object3D, c: number, a: XYZ, b: XYZ, r: number) {
  const mesh = paint(p, new T.CylinderGeometry(r, r, 1, 10), c);
  between(mesh, new T.Vector3(...a), new T.Vector3(...b));
  return mesh;
}
const axis = new T.Vector3(0, 1, 0);
function between(mesh: T.Mesh, a: T.Vector3, b: T.Vector3) {
  mesh.position.lerpVectors(a, b, 0.5);
  mesh.scale.y = a.distanceTo(b);
  mesh.quaternion.setFromUnitVectors(axis, new T.Vector3().subVectors(b, a).normalize());
}

// Both clevises stay pinned to their moving links. Only the exposed chrome rod extends.
export function ram(p: T.Group, a: XYZ, link: T.Group, b: XYZ, r: number, barrelLength: number) {
  const anchor = new T.Vector3(...a),
    tip = new T.Vector3(),
    seam = new T.Vector3();
  const barrel = rod(p, amber, a, b, r);
  const piston = rod(p, chrome, a, b, r * 0.63);
  disk(p, steel, ...a, r * 1.35, r * 2.2);
  disk(link, steel, ...b, r * 1.35, r * 2.2);
  return () => {
    tip.set(...b);
    p.worldToLocal(link.localToWorld(tip));
    seam.subVectors(tip, anchor).setLength(barrelLength).add(anchor);
    between(barrel, anchor, seam);
    between(piston, seam, tip);
  };
}

// Batch only rigid subassemblies. The hinges, tyres and control points remain independent.
export function batch(root: T.Object3D) {
  const sets = new Map<number, T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]>();
  for (const child of root.children) {
    if (child instanceof T.Group) batch(child);
    if (!(child instanceof T.Mesh) || !child.userData.fixed) continue;
    const c = child.material.color.getHex();
    if (!sets.has(c)) sets.set(c, []);
    sets.get(c)!.push(child);
  }
  for (const [c, parts] of sets) {
    if (parts.length < 2) continue;
    const pieces = parts.map((m) => {
      m.updateMatrix();
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      geo.applyMatrix4(m.matrix);
      return geo;
    });
    const combined = mergeGeometries(pieces);
    pieces.forEach((g) => g.dispose());
    if (!combined) continue;
    for (const m of parts) {
      root.remove(m);
      m.geometry.dispose();
      m.material.dispose();
    }
    paint(root, combined, c);
  }
}
export function rigid(p: T.Group) {
  p.children.forEach((m) => {
    if (m instanceof T.Mesh) m.userData.fixed = true;
  });
  return p;
}

// Soft contact beneath the moving chassis, including renderers without shadow maps.
export function contact(p: T.Group, x: number, w: number, d: number, y = 0.015, z = 0) {
  const size = 48;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const u = (2 * (i % size)) / (size - 1) - 1;
    const v = (2 * Math.floor(i / size)) / (size - 1) - 1;
    pixels.set([255, 255, 255, Math.round(136 * Math.max(0, 1 - u * u - v * v) ** 1.55)], i * 4);
  }
  const map = new T.DataTexture(pixels, size, size);
  map.needsUpdate = true;
  map.magFilter = T.LinearFilter;
  const g = group(p, x, y, z);
  const patch = new T.Mesh(
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      color: 0x231e23,
      map,
      transparent: true,
      depthWrite: false,
    }),
  );
  patch.rotation.x = -Math.PI / 2;
  g.add(patch);
}
