import * as T from 'three';
import {
  contact,
  amber,
  box,
  chrome,
  disk,
  gold,
  group,
  plate,
  rigid,
  rod,
  rubber,
  steel,
  windowBlue,
} from './parts';

export function cab(p: T.Group, x: number, y: number, z: number, scale = 1, c = amber) {
  const g = group(p, x, y, z);
  g.scale.setScalar(scale);
  box(g, c, 0, 0.24, 0, 1.26, 0.49, 1.15, 0.06);
  box(g, rubber, 0, 0.47, 0, 1.27, 0.1, 1.17);
  plate(
    g,
    windowBlue,
    [
      [-0.6, 0.5],
      [0.63, 0.5],
      [0.48, 1.54],
      [-0.58, 1.54],
    ],
    1.08,
  );
  for (const s of [-1, 1]) {
    const f = s * 0.557;
    for (const [a, b] of [
      [-0.58, -0.58],
      [0.59, 0.46],
      [-0.14, -0.14],
    ])
      rod(g, rubber, [a, 0.49, f], [b, 1.56, f], 0.043);
    box(g, 0x53879a, 0.16, 1.43, f, 0.46, 0.085, 0.016);
    box(g, 0x53879a, -0.36, 1.43, f, 0.33, 0.085, 0.016);
    box(g, chrome, -0.34, 0.4, f * 1.07, 0.22, 0.038, 0.045);
    rod(g, steel, [0.49, 1.42, f], [0.67, 1.38, f * 1.39], 0.021);
    box(g, rubber, 0.67, 1.34, f * 1.39, 0.09, 0.21, 0.115, 0.025);
    box(g, 0xfffcde, 0.573, 1.536, s * 0.39, 0.065, 0.09, 0.18);
    box(g, steel, 0.22, 0.1, f * 1.08, 0.56, 0.05, 0.1);
  }
  box(g, rubber, -0.04, 1.58, 0, 1.33, 0.12, 1.25, 0.04);
  box(g, c, -0.04, 1.66, 0, 1.28, 0.08, 1.22, 0.04);
  box(g, 0xff5d12, -0.38, 1.78, -0.32, 0.15, 0.18, 0.15, 0.05);
  return rigid(g);
}
export function engine(p: T.Group, x: number, y: number, w: number, h: number, d: number) {
  const g = group(p, x, y, 0);
  box(g, amber, 0, 0, 0, w, h, d, 0.08);
  for (const s of [-1, 1]) {
    const f = s * (d / 2 + 0.006);
    box(g, rubber, -w * 0.22, h * 0.03, f, w * 0.38, h * 0.62, 0.02);
    for (let i = 0; i < 6; i++)
      box(g, steel, -w * 0.22, h * (i - 2) * 0.09, f + s * 0.013, w * 0.34, h * 0.04, 0.02);
    box(g, rubber, w * 0.19, 0, f, w * 0.31, h * 0.32, 0.02);
    for (let i = 0; i < 3; i++)
      box(g, gold, w * (0.1 + 0.08 * i), 0, f + s * 0.017, w * 0.038, h * 0.23, 0.012).rotation.z = -0.42;
    box(g, 0xe54432, -w * 0.48, -h * 0.23, s * d * 0.4, 0.12, 0.1, 0.17);
  }
  rod(g, steel, [-0.3 * w, 0.45 * h, -0.26 * d], [-0.3 * w, h * 0.5 + 0.52, -0.26 * d], 0.07);
  rod(g, rubber, [-0.3 * w, h * 0.5 + 0.5, -0.26 * d], [-0.3 * w - 0.12, h * 0.5 + 0.64, -0.26 * d], 0.073);
  return rigid(g);
}

export function axle(p: T.Group, x: number, r = 0.56, z = 0.92) {
  const g = group(p, x, r, 0);
  for (const s of [-1, 1]) contact(p, x, 2.4 * r, 1.58 * r, 0.024, z * s);
  disk(g, steel, 0, 0, 0, r * 0.26, 2 * z);
  for (const s of [-1, 1]) {
    const f = s * z;
    disk(g, rubber, 0, 0, f, r * 0.955, 0.8 * r);
    for (let i = 0; i < 22; i++) {
      const a = (i * Math.PI) / 11;
      box(
        g,
        0x25313c,
        Math.cos(a) * r * 0.94,
        Math.sin(a) * r * 0.94,
        f,
        0.115 * r,
        0.21 * r,
        0.85 * r,
      ).rotation.z = a;
    }
    disk(g, steel, 0, 0, f + s * r * 0.38, 0.67 * r, 0.12 * r);
    disk(g, amber, 0, 0, f + s * r * 0.46, 0.57 * r, 0.1 * r);
    disk(g, steel, 0, 0, f + s * r * 0.51, 0.25 * r, 0.11 * r);
    for (let i = 0; i < 6; i++)
      disk(
        g,
        chrome,
        Math.cos((i * Math.PI) / 3) * r * 0.4,
        Math.sin((i * Math.PI) / 3) * r * 0.4,
        f + s * r * 0.52,
        0.057 * r,
        0.06 * r,
      );
  }
  rigid(g);
  return (distance: number) => {
    g.rotation.z = -distance / r;
  };
}

export function tracks(p: T.Group, x = 0, size = 1) {
  const base = group(p, x);
  base.scale.setScalar(size);
  for (const s of [-1, 1]) contact(base, 0, 4.4, 1.17, 0.028, s * 0.86);
  const links: T.Group[] = [];
  const span = 2.56,
    r = 0.375,
    len = 2 * span + 2 * Math.PI * r;
  const wheels: T.Group[] = [];
  for (const s of [-1, 1]) {
    const z = s * 0.86;
    box(base, rubber, 0, 0.43, z, span, 0.72, 0.56);
    box(base, steel, 0, 0.46, z + s * 0.24, span, 0.49, 0.11);
    for (let i = 0; i < 7; i++) {
      const wheel = group(base, -span / 2 + (span * i) / 6, i === 0 || i === 6 ? 0.43 : 0.254, z);
      const radius = i === 0 || i === 6 ? 0.361 : 0.196;
      disk(wheel, rubber, 0, 0, 0, radius, 0.58);
      disk(wheel, steel, 0, 0, s * 0.3, radius * 0.79, 0.04);
      disk(wheel, i === 6 ? amber : chrome, 0, 0, s * 0.33, radius * 0.39, 0.028);
      box(wheel, rubber, 0.028, 0, s * 0.347, 0.044, 0.035, 0.01);
      wheels.push(rigid(wheel));
    }
  }
  for (let i = 0; i < 38; i++) {
    const link = group(base);
    for (const z of [-0.86, 0.86]) {
      box(link, 0x344354, 0, 0, z, 0.188, 0.08, 0.635);
      box(link, steel, 0, 0.052, z, 0.048, 0.03, 0.64);
    }
    links.push(rigid(link));
  }
  rigid(base);
  return (dist: number) => {
    wheels.forEach((g, i) => (g.rotation.z = -dist / (size * (i % 7 === 0 || i % 7 === 6 ? 0.36 : 0.2))));
    links.forEach((g, i) => {
      const u = ((i * len) / links.length + dist / size + 10 * len) % len;
      const side = u < span + Math.PI * r ? 1 : -1;
      const d = u - (side === 1 ? 0 : span + Math.PI * r);
      const a = Math.max(0, d - span) / r;
      g.position.set(side * (Math.min(span, d) - span / 2 + r * Math.sin(a)), 0.435 + side * r * Math.cos(a), 0);
      g.rotation.z = -a + (side === 1 ? 0 : Math.PI);
    });
  };
}
