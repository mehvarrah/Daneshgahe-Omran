import * as T from 'three';
import { axial, span } from '../../../lib/structural/studio_response';
import {
  blue,
  orange,
  steel,
  ink,
  porcelain,
  cool,
  warm,
  neutral,
  surface,
  type Kit,
  type Update,
} from './modelKit';

export function axialRig(root: T.Group, k: Kit): Update {
  const rigs = [-1, 1].map((side) => {
    const x = side * 1.17,
      c = side < 0 ? blue : orange;
    const head = k.rig(x, c);
    const bar = surface(root, new T.BoxGeometry(0.278, 1, 0.415, 3, 18, 3));
    const force = k.arrow(x, 0, 0, c, side < 0 ? Math.PI : 0);
    return { side, head, x, bar, force };
  });
  const col = new T.Color();
  return (p, s) => {
    const { amplitude } = axial(p);
    for (const { side, x, head, bar, force } of rigs) {
      head.position.y = 0.89 - side * 0.26 * p;
      force.position.y = head.position.y + 0.16;
      force.scale.y = 0.48 + 0.55 * p;
      if (side < 0) force.position.y = head.position.y + 0.16 + 0.727 * force.scale.y;
      force.visible = p > 0.001;
      const bottom = -1.05,
        h = head.position.y - 0.184 - bottom;
      const bend = side > 0 ? amplitude * 0.023 : 0;
      const { rest, pos, colors } = bar;
      for (let i = 0; i < pos.count; i++) {
        const u = rest[i * 3 + 1] + 0.5,
          v = rest[i * 3];
        const angle = Math.atan((bend * Math.PI * Math.cos(u * Math.PI)) / h);
        pos.setXYZ(
          i,
          x + Math.sin(u * Math.PI) * bend + v * Math.cos(angle),
          bottom + u * h - v * Math.sin(angle),
          rest[i * 3 + 2],
        );
        col.copy(neutral).lerp(side < 0 ? cool : warm, Math.min(1, Math.sqrt(p) * 1.36));
        colors.setXYZ(i, col.r, col.g, col.b);
      }
      bar.finish(s.mesh);
    }
  };
}

export function cantilever(root: T.Group, k: Kit): Update {
  k.shadow(-2, -1.27, 0, 2.4, 2.8);
  k.box(-2.04, -0.04, 0, 0.58, 2.41, 1.56, steel);
  k.box(-1.72, -0.04, 0, 0.13, 2.34, 1.58, ink);
  for (let i = 0; i < 5; i++) {
    const y = -0.97 + i * 0.466;
    k.bolt(-2.05, y, 0.79, 0.095);
    for (const z of [-0.61, 0.61]) k.pin(-1.61, y, z, 0.072, 0.16, porcelain).rotation.z = Math.PI / 2;
  }
  k.box(-2, -1.25, 0, 0.96, 0.15, 1.87, ink);
  const x0 = -1.65;
  const tip = k.arrow(0, 0, 0, orange);
  const ref = new T.Line(
    new T.BufferGeometry().setFromPoints([new T.Vector3(x0, 0.32, 0), new T.Vector3(x0 + 4, 0.32, 0)]),
    new T.LineDashedMaterial({ color: 0x628db3, dashSize: 0.083, gapSize: 0.05 }),
  );
  ref.computeLineDistances();
  root.add(ref);
  const parts = [
    [-0.232, 0.08, 0.56],
    [0, 0.39, 0.09],
    [0.232, 0.08, 0.56],
  ].map(([offset, h, d]) => ({
    offset,
    bar: surface(root, new T.BoxGeometry(span, h, d, 28, h > 0.1 ? 5 : 1, d > 0.1 ? 3 : 1)),
  }));
  const c = new T.Color();
  return (p, s) => {
    const { beam } = s;
    const scale = (24 * p) / 1000; // 24× vertical displacement
    for (const { offset, bar } of parts) {
      const { rest, pos, colors } = bar;
      for (let i = 0; i < pos.count; i++) {
        const x = rest[i * 3] + 2,
          y = rest[i * 3 + 1] + offset,
          angle = Math.atan(beam.rotation(x) * scale);
        pos.setXYZ(
          i,
          x0 + x - y * Math.sin(angle),
          0.32 + beam.deflection(x) * scale + y * Math.cos(angle),
          rest[i * 3 + 2],
        );
        c.copy(neutral).lerp(
          y > 0 ? cool : warm,
          Math.sqrt(Math.abs(y / 0.272) * Math.max(0, 1 - x / beam.a) * p),
        );
        colors.setXYZ(i, c.r, c.g, c.b);
      }
      bar.finish(s.mesh);
    }
    tip.position.set(x0 + beam.a, 0.607 + beam.deflection(beam.a) * scale, 0);
    tip.visible = p > 0;
    tip.scale.y = 0.6 + p * 0.82;
  };
}

export function sectionRig(root: T.Group, k: Kit): Update {
  const c = new T.Color();
  const specimens = [-1, 1].map((side) => {
    const x = side * 1.23;
    k.shadow(x, -1.47, 0, 2.55, 2.9);
    k.box(x, -1.4, 0, 1.72, 0.13, 1.63, ink);
    const bar = surface(root, new T.BoxGeometry(0.92, 2.56, 1.08, 4, 16, 5));
    const plane = k.box(x, 0, 0, 1.08, 0.025, 1.27, porcelain);
    plane.position.x = x - 0.19;
    const arrows = Array.from({ length: 11 }, (_, i) => {
      const u = i / 5 - 1;
      const arr =
        side < 0
          ? k.arrow(0, u * 1.28, 0.6, u < 0 ? blue : orange, u < 0 ? Math.PI / 2 : -Math.PI / 2)
          : k.box(0, u * 1.28, 0.6, 1, 0.092, 0.08, orange);
      if (side < 0) arr.scale.set(0.37, 1, 0.37);
      return { u, arr };
    });
    return { side, x, bar, arrows };
  });
  return (p, s) => {
    for (const { side, x, bar, arrows } of specimens) {
      const level = p * (side < 0 ? s.moment / 180 : s.shear / 140);
      const { rest, pos, colors } = bar;
      for (let i = 0; i < pos.count; i++) {
        const u = rest[3 * i + 1] / 1.28;
        pos.setXYZ(i, x - 0.19 + rest[i * 3], rest[i * 3 + 1], rest[i * 3 + 2]);
        c.copy(neutral).lerp(
          side < 0 && u < 0 ? cool : warm,
          level * (side < 0 ? Math.abs(u) : Math.max(0, 1 - u * u)),
        );
        colors.setXYZ(i, c.r, c.g, c.b);
      }
      bar.finish(s.mesh);
      for (const { arr, u } of arrows) {
        const mag = level * (side < 0 ? Math.abs(u) : 1 - u * u);
        arr.visible = mag > 0.001;
        if (side < 0) {
          arr.scale.y = mag * 1.5;
          arr.position.x = x + 0.28 + (u < 0 ? 0.727 * arr.scale.y : 0);
        } else {
          arr.scale.x = mag * 0.91;
          arr.position.x = x + 0.28 + arr.scale.x / 2;
        }
      }
    }
  };
}
