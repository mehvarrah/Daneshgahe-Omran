import * as T from 'three';
import { box, disk, group, paint, steel } from '../road-lab/parts';
import {
  cobalt,
  cylinder,
  hopper,
  ink,
  ivory,
  pipe,
  rail,
  rust,
  safety,
  stone,
  stream,
  weld,
  zinc,
} from './kit';

export function feeders(p: T.Group, covers: T.Group[]) {
  const front = group(p);
  covers.push(front);
  const drops: ReturnType<typeof stream>[] = [];
  for (let i = 0; i < 3; i++) {
    const x = -9.52 + i * 1.52,
      c = [0x627181, stone, 0xd7a769][i];
    for (const s of [-1, 1])
      for (const u of [-1, 1]) box(p, ink, x + s * 0.64, 1, 1.6 + u * 0.88, 0.09, 2, 0.1);
    hopper(p, x, 1.52, 1.6, 1.42, 1.38, 1.77, cobalt, { cover: front, fill: c });
    box(front, cobalt, x, 2.52, 2.41, 1.42, 0.61, 0.16);
    box(p, c, x, 2.52, 1.46, 1.38, 0.6, 1.51);
    for (const dir of [-1, 1]) box(p, steel, x + 0.69 * dir, 2.52, 1.56, 0.04, 0.62, 1.72);
    box(p, safety, x, 0.82, 1.6, 0.67, 0.085, 0.74);
    box(p, ink, x, 0.711, 1.6, 0.91, 0.11, 0.73);
    box(p, ivory, x, 2.85, 1.6, 1.5, 0.1, 1.85);
    for (const d of [-0.61, 0, 0.61]) box(front, ink, x + d, 2.52, 2.51, 0.05, 0.6, 0.069);

    paint(p, new T.DodecahedronGeometry(1, 1), c, x, 2.85, 1.6).scale.set(0.69, 0.41, 0.83);
    for (let n = 0; n < 40; n++) {
      const u = n * 2.39,
        r = Math.sqrt(n / 40);
      paint(
        p,
        new T.IcosahedronGeometry((0.14 - 0.028 * i) * (0.75 + (n % 4) * 0.1), 0),
        n % 3 ? c : 0xb6a28d,
        x + 0.62 * r * Math.sin(u),
        3.22 - 0.26 * r * r,
        1.6 + 0.77 * r * Math.cos(u),
      );
    }
    drops.push(stream(p, [x, 0.87, 1.6], [x, 0.55, 1.6], c, 0.06, 18, 1.6));
  }
  weld(front);
  const lines: ReturnType<typeof stream>[] = [];
  for (const [x, y, a, b] of [
    [-10.23, 0.38, -5.58, 0.38],
    [-5.58, 0.38, -3.22, 2.48],
  ]) {
    const base = group(p, x, y, 1.6),
      len = Math.hypot(a - x, b - y);
    base.rotation.z = Math.atan2(b - y, a - x);
    box(base, ink, len / 2, 0, 0, len, 0.16, 0.79);
    for (const z of [-0.44, 0.44]) {
      box(base, steel, len / 2, -0.12, z, len, 0.125, 0.09);
      box(base, safety, len / 2, 0.095, z, len, 0.065, 0.09);
      for (let j = 0; j < len; j += 0.45) disk(base, zinc, j, -0.025, z, 0.085, 0.12);
    }
    lines.push(stream(base, [0, 0.15, 0], [len, 0.15, 0], stone, 0.083, 115, 0.32, 0.27));
    weld(base);
  }
  for (const z of [1.32, 1.88]) box(p, steel, -4.33, 0.68, z, 0.14, 1.34, 0.1);
  return (time: number) => {
    for (const move of drops) move(time);
    for (const move of lines) move(time);
  };
}

export function dryer(p: T.Group, covers: T.Group[], internals: T.Group[]) {
  const barrel = group(p, -1.15, 1.72, 1.6);
  barrel.rotation.z = -0.064;
  const housing = group(barrel);
  const drum = (base: T.Group, c: number, start: number, len: number) => {
    const part = paint(base, new T.CylinderGeometry(0.965, 0.965, 4.08, 60, 1, true, start, len), c);
    part.rotation.z = -Math.PI / 2;
    part.material.side = T.DoubleSide;
  };
  drum(barrel, 0x788898, 1.46, 2 * Math.PI - 2.33);
  drum(housing, ivory, -0.87, 2.33);
  covers.push(housing);
  const rotor = group(barrel);
  for (const x of [-1.6, 1.6]) {
    for (const [dx, r, w, c] of [
      [0, 1.047, 0.18, ink],
      [-0.12, 1.022, 0.055, zinc],
      [0.12, 1.022, 0.055, zinc],
      [-x * 0.65, 1.005, 0.13, safety],
    ]) {
      const hoop = paint(barrel, new T.TorusGeometry(r - 0.044, 0.045, 8, 48), c, x + dx, 0, 0);
      hoop.scale.z = w / 0.09;
      hoop.rotation.y = Math.PI / 2;
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      box(rotor, safety, x, 1.052 * Math.cos(a), 1.052 * Math.sin(a), 0.12, 0.04, 0.16).rotation.x = a;
    }
    for (const z of [0.63, -0.63]) {
      const wheel = cylinder(barrel, steel, x, -0.995, z, 0.18, 0.38);
      wheel.rotation.z = Math.PI / 2;
    }
    box(barrel, steel, x, -1.22, 0, 0.62, 0.22, 1.98);
    box(p, zinc, x - 1.15, 0.22, 1.6, 0.7, 0.42, 2.12);
  }
  for (let i = 0; i < 10; i++) {
    const a = (2 * Math.PI * i) / 10;
    box(rotor, 0x34455c, 0, 0.865 * Math.cos(a), 0.865 * Math.sin(a), 3.97, 0.145, 0.062).rotation.x = a;
  }
  for (const s of [-1, 1]) {
    cylinder(barrel, ink, 2.045 * s, 0, 0, 0.967, 0.16).rotation.z = Math.PI / 2;
    cylinder(barrel, zinc, 2.154 * s, 0, 0, 0.71, 0.12).rotation.z = Math.PI / 2;
  }
  cylinder(barrel, rust, 2.4, 0, 0, 0.4, 0.48).rotation.z = Math.PI / 2;
  box(barrel, ink, 2.65, -0.04, 0, 0.25, 0.58, 0.64, 0.06);
  const jet = group(barrel, 2, 0, 0);
  for (const [i, c] of [0xff5824, 0xffac20, 0xffed81].entries()) {
    const flame = paint(
      jet,
      new T.ConeGeometry(0.33 - i * 0.077, 2.3 - i * 0.51, 18),
      c,
      -1.15 + i * 0.255,
      0,
      i * 0.135,
    );
    flame.rotation.z = Math.PI / 2;
    flame.material.emissive.setHex(c);
    flame.material.emissiveIntensity = 0.58;
  }
  const inside = group(barrel);
  internals.push(inside);
  const shower = stream(inside, [-1.28, 0.68, 0], [-0.58, -0.8, 0], stone, 0.065, 98, 0.86, 0.46);
  const tumbling = stream(inside, [-2, -0.73, 0], [2, -0.73, 0], stone, 0.08, 128, 0.25, 0.32);
  box(p, steel, 0.99, 0.76, 1.6, 0.49, 0.59, 0.65);
  box(p, steel, 1.32, 0.41, 1.6, 0.99, 0.27, 0.68).rotation.z = -0.25;
  weld(rotor);

  weld(barrel);
  weld(housing);
  return (time: number) => {
    rotor.rotation.x = time * 1.35;
    jet.scale.x = 0.92 + 0.07 * Math.sin(10 * time) + 0.054 * Math.sin(23 * time);
    if (inside.visible) {
      shower(time);
      tumbling(time);
    }
  };
}

export function collector(p: T.Group, covers: T.Group[]) {
  const panel = group(p);
  covers.push(panel);
  // Separate exhaust branch at the cold end of the counterflow dryer.
  pipe(p, zinc, 0.25, [-3.29, 1.86, 1.6], [-3.29, 3.55, 1.6], [-3.29, 3.55, -2.36], [-4.2, 3.55, -2.36]);
  for (let i = 0; i < 3; i++) {
    const x = -4.41 - i * 1.12;
    hopper(p, x, 1.72, -2.36, 1.065, 1.21, 2.05, steel);
    box(panel, 0x166a98, x, 3.41, -3.39, 1.09, 2.14, 0.11);
    box(p, 0x166a98, x, 3.41, -1.43, 1.09, 2.14, 0.24);
    for (const u of [-0.35, 0, 0.35])
      for (const v of [-0.5, 0.1, 0.7]) {
        cylinder(p, ivory, x + u, 3.44, -2.49 + v, 0.128, 1.88);
        cylinder(p, steel, x + u, 4.4, -2.49 + v, 0.14, 0.12);
      }
    for (const dx of [-0.45, -0.22, 0, 0.22, 0.45]) box(p, 0x60b1cc, x + dx, 3.43, -1.31, 0.04, 2, 0.046);
  }
  weld(panel);
  for (const x of [-7.22, -3.84]) box(p, 0x166a98, x, 3.41, -2.36, 0.06, 2.14, 2.06);
  for (const x of [-7.22, -3.84]) for (const z of [-3.44, -1.28]) box(p, ink, x, 1.72, z, 0.116, 3.44, 0.125);
  box(p, ivory, -5.52, 4.57, -2.36, 3.57, 0.25, 2.37);
  rail(p, [-7.22, 4.71, -1.24], [-3.82, 4.71, -1.24]);
  box(p, safety, -5.52, 0.98, -2.36, 3.57, 0.23, 0.34);
  const x = -2.56,
    z = -3.43;
  cylinder(p, zinc, x, 3.64, z, 0.34, 7.23, 0.51);
  for (let i = 0; i < 5; i++) cylinder(p, i % 2 ? ivory : rust, x, 5.87 + i * 0.48, z, 0.41, 0.476);
  cylinder(p, ink, x, 8.29, z, 0.37, 0.09);
  pipe(p, steel, 0.21, [-4.05, 4.1, z + 0.13], [-3.54, 4.1, z + 0.13], [-3.54, 1.05, z], [x, 1.05, z]);
  disk(p, ink, -3.4, 1.04, z, 0.6, 0.6);
  const fan = group(p, -3.4, 1.04, z + 0.33);
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * Math.PI) / 5;
    box(fan, safety, 0.26 * Math.cos(a), 0.26 * Math.sin(a), 0, 0.41, 0.145, 0.04).rotation.z = a;
  }
  weld(fan);
  const gas = stream(p, [-3.29, 3.79, 1.6], [-3.29, 3.79, -2.36], 0xc6f5ff, 0.073, 14, 0.34, 0.11);
  return (time: number) => {
    fan.rotation.z = time * 3;
    gas(time);
  };
}
