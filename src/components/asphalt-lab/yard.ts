import * as T from 'three';
import { box, contact, group, paint, rod } from '../road-lab/parts';
import { cylinder, ink, ivory, rust, safety, sea, weld, zinc } from './kit';

export function yard(scene: T.Object3D) {
  const p = group(scene);
  box(p, ink, 0, -0.52, 0, 22.64, 0.72, 11.44, 0.32);
  box(p, 0xb6c4d2, 0, -0.16, 0, 22.55, 0.31, 11.35, 0.15);
  box(p, 0xd4dce1, 0, -0.036, 0, 22.43, 0.07, 11.22, 0.04);
  for (let x = -10; x <= 10; x += 2) box(p, 0xafbec9, x, 0, 0, 0.016, 0.005, 11.16);
  for (let z = -5; z <= 5; z += 2) box(p, 0xafbec9, 0, 0, z, 22.32, 0.006, 0.02);
  // One-way vehicle lane with a protected area around the mixing tower.
  box(p, 0x4c6074, 6.1, 0.013, 1.58, 10.22, 0.023, 3.15);
  for (const z of [0.33, 2.83]) {
    box(p, ivory, 6.12, 0.032, z, 9.81, 0.012, 0.042);
    for (let i = 0; i < 8; i++) box(p, safety, 7.23 + i * 0.51, 0.04, z, 0.23, 0.033, 0.063);
  }
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1])
      box(p, ivory, 9.05 + i * 0.61, 0.036, 1.6 + s * 0.15, 0.46, 0.02, 0.095).rotation.y = s * 0.8;
  for (let x = -10; x <= 10; x += 0.5) box(p, x % 1 === 0 ? ivory : ink, x, 0.055, 5.27, 0.5, 0.12, 0.19);
  for (const x of [2.4, 6.92, 8.48, 10.1]) {
    box(p, ink, x, 0.07, 3.75, 0.39, 0.09, 0.39);
    cylinder(p, rust, x, 0.34, 3.75, 0.04, 0.5, 0.163);
    cylinder(p, ivory, x, 0.38, 3.75, 0.078, 0.115, 0.106);
  }
  for (let x = -10; x < 1; x += 0.8) box(p, safety, x, 0.01, 3.28, 0.45, 0.012, 0.043);
  for (const x of [-10.2, -4.8, 0, 6.5]) {
    const z = -4.85;
    rod(p, zinc, [x, 0, z], [x, 4, z], 0.05);
    rod(p, ink, [x, 4, z], [x, 4.2, z + 0.5], 0.037);
    box(p, ink, x, 4.23, z + 0.61, 0.59, 0.12, 0.36).rotation.x = 0.35;
    box(p, 0xffedb5, x, 4.16, z + 0.65, 0.54, 0.08, 0.29).rotation.x = 0.35;
  }
  // Instrument cabin behind the feed line.
  box(p, ivory, -9.41, 1.15, -2.62, 2.54, 2.28, 2.33, 0.06);
  box(p, ink, -9.4, 2.33, -2.62, 2.83, 0.21, 2.61, 0.05);
  for (let i = 0; i < 4; i++) box(p, 0x23627c, -10.28 + i * 0.59, 1.54, -1.44, 0.51, 0.85, 0.06);
  box(p, sea, -9.41, 0.84, -1.44, 2.55, 0.14, 0.08);
  box(p, 0x319175, -3.6, 0.055, 4.55, 13.8, 0.1, 1.15, 0.04);
  for (let i = 0; i < 15; i++) {
    const x = -9.96 + i * 0.78,
      h = 0.14 + 0.12 * Math.sin(6.7 * i);
    paint(
      p,
      new T.IcosahedronGeometry(0.27 + h * 0.5, 0),
      i % 2 ? 0x218879 : 0x5cad63,
      x,
      0.23,
      4.46,
    ).scale.y = 0.6 + h;
  }
  for (const [x, z, r] of [
    [-10.45, -4.35, 0.74],
    [-9, -4.62, 0.49],
    [10.23, -4.3, 0.68],
    [10.5, 4.51, 0.49],
    [-10, 4.3, 0.54],
  ]) {
    cylinder(p, 0x784c35, x, 0.65, z, 0.075, 1.3);
    for (let k = 0; k < 3; k++)
      paint(
        p,
        new T.ConeGeometry(r - k * 0.117, r * 1.63, 9),
        [0x066360, 0x17836e, 0x3c9f79][k],
        x,
        0.88 + k * 0.47,
        z,
      );
  }
  for (const [x, z, w, d] of [
    [-7.5, 1.6, 8, 4],
    [-1.3, 1.6, 8, 3.9],
    [-5.3, -2.55, 7, 5],
    [4.5, 1.6, 9, 6],
    [8.4, -2.5, 6, 6],
    [2, -2.5, 4, 5],
  ]) {
    contact(p, x, w, d, 0.065, z);
  }
  contact(p, 0.2, 34, 19, -0.9, 0.05);
  weld(p);
}
