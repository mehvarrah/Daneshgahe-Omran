import * as T from 'three';
import { clamp, dig, ramp, tip } from '../../lib/road_lab/motion';
import {
  contact,
  amber,
  blue,
  box,
  chrome,
  disk,
  earth,
  gold,
  group,
  paint,
  plate,
  ram,
  rigid,
  rod,
  rubber,
  steel,
  type Model,
  type XYZ,
} from './parts';
import { axle, cab, engine, tracks } from './chassis';

export function heap(parent: T.Group, x: number, y: number, z: number, w: number, h: number, d: number, c = earth) {
  const g = group(parent, x, y, z);
  const mound = paint(g, new T.DodecahedronGeometry(1, 1), c);
  mound.scale.set(w, h, d);
  for (let i = 0; i < 32; i++) {
    const t = i * 2.4,
      r = Math.sqrt(i / 32);
    const m = paint(
      g,
      new T.IcosahedronGeometry(0.11 + 0.014 * (i % 5)),
      i % 3 ? c : 0x804823,
      w * r * Math.cos(t),
      h * Math.sqrt(1 - r * r) * 0.92,
      d * r * Math.sin(t),
    );
    m.rotation.set(i, 0.48 * i, -i);
  }
  return rigid(g);
}
function spill(parent: T.Group, from: XYZ, to: XYZ) {
  const grains = Array.from({ length: 26 }, (_, i) =>
    paint(parent, new T.IcosahedronGeometry(0.056 + (i % 4) * 0.018), i % 2 ? earth : 0x794329),
  );
  return (t: number) => {
    grains.forEach((g, i) => {
      const u = (t - (0.52 * i) / grains.length) / 0.48;
      g.visible = u >= 0 && u < 1;
      if (!g.visible) return;
      g.position.set(
        from[0] + u * (to[0] - from[0] + 0.44 * Math.cos(i * 13)),
        from[1] + u * u * (to[1] - from[1]),
        from[2] + u * (to[2] - from[2] + 0.47 * Math.sin(i * 3)),
      );
      g.rotation.set(u * 4, i, u * 6);
    });
  };
}

export function truck(p: T.Group) {
  const frame = group(p);
  contact(frame, -0.2, 7.3, 3.8);
  const wheels = [-1.6, -0.5, 1.52].map((x) => axle(frame, x, 0.5, 0.81));
  box(frame, steel, 0, 0.81, 0, 4.78, 0.34, 1.58, 0.08);
  cab(frame, 1.58, 1, 0, 1.18, blue).scale.z = 1.6;
  box(frame, blue, 1.66, 1.24, 0, 1.42, 0.61, 1.96, 0.07);
  box(frame, steel, 2.38, 1.18, 0, 0.08, 0.51, 1.17);
  for (let i = 0; i < 4; i++) box(frame, chrome, 2.43, 1.04 + i * 0.1, 0, 0.03, 0.035, 1.11);
  for (const s of [-1, 1]) {
    box(frame, 0xfefacd, 2.39, 1.15, 0.79 * s, 0.09, 0.19, 0.27);
    box(frame, rubber, -2.36, 0.74, 0.72 * s, 0.18, 0.2, 0.26);
    box(frame, 0xe73929, -2.46, 0.75, 0.72 * s, 0.04, 0.12, 0.19);
  }
  const bed = group(frame, -2.22, 1.12);
  box(bed, steel, 1.49, 0, 0, 3.14, 0.2, 2);
  box(bed, gold, 2.98, 0.61, 0, 0.12, 1.28, 2.02);
  for (const s of [-1, 1]) {
    const z = s * 0.986;
    box(bed, amber, 1.47, 0.5, z, 3.1, 0.98, 0.12);
    box(bed, gold, 1.47, 1.02, z, 3.24, 0.13, 0.18);
    for (let i = 0; i < 6; i++) box(bed, gold, 0.12 + i * 0.54, 0.5, z * 1.08, 0.12, 0.97, 0.08).rotation.z = -0.12;
    disk(frame, chrome, -2.22, 1.12, s, 0.1, 0.18);
  }
  const gate = group(bed, -0.055, 1);
  box(gate, amber, 0, -0.48, 0, 0.1, 0.96, 1.9);
  for (const z of [-0.65, 0, 0.65]) box(gate, gold, -0.08, -0.48, z, 0.09, 0.96, 0.08);
  const load = heap(bed, 1.48, 0.57, 0, 1.47, 0.72, 0.91);
  rigid(gate);
  rigid(frame);
  rigid(bed);
  const lift = ram(frame, [0.16, 0.65, 0], bed, [1.78, -0.12, 0], 0.115, 0.58);
  return {
    frame,
    bed,
    gate,
    load,
    pose(step: number, fill?: number) {
      const t = tip(step);
      frame.position.x = t.x;
      wheels.forEach((w) => w(t.x));
      bed.rotation.z = t.tilt;
      gate.rotation.z = -t.door;
      const amount = fill ?? 1 - t.discharge;
      load.visible = amount > 0.01;
      load.scale.set(Math.sqrt(amount), amount, Math.sqrt(amount));
      load.position.set(1.48 * (1 - t.discharge), 0.11 + 0.46 * amount, 0);
      lift();
    },
  };
}

export function dumpTruck(p: T.Group): Model {
  const { frame, bed, gate, pose } = truck(p);
  const pile = heap(p, -3.23, 0, 0, 1.32, 0.93, 1.02);
  const stream = spill(p, [-2.35, 1.33, 0], [-3.12, 0.51, 0]);
  return {
    width: 9.8,
    target: [0, 1.8, 0],
    pins: [group(frame, -0.5, 0.51, 1.08), group(bed, 1.3, 0.57, 1.14), group(gate, 0, -0.38, 0.8)],
    pose(step) {
      pose(step);
      const q = tip(step).discharge;
      stream(q);
      pile.visible = q > 0.03;
      pile.scale.setScalar(Math.cbrt(q));
    },
  };
}

export function excavator(p: T.Group): Model {
  const base = group(p, -1.84);
  tracks(base)(0);
  contact(base, -0.25, 6.1, 4.4);
  contact(p, 2.06, 4.1, 3.7);
  disk(base, steel, 0, 0.88, 0, 0.91, 0.25).rotation.x = 0;
  const house = group(base, 0, 1);
  box(house, rubber, 0, 0.09, 0, 3.26, 0.24, 2.08, 0.08);
  engine(house, -0.83, 0.64, 1.74, 1.03, 2.1);
  cab(house, 0.63, 0.24, 0.63, 0.99);
  box(house, amber, 0.67, 0.53, -0.64, 1.46, 0.74, 0.86, 0.06);
  for (let j = 0; j < 4; j++) box(house, steel, -1.74, 0.56 + j * 0.1, 0.16, 0.045, 0.045, 1.15);
  for (const s of [-1, 1]) {
    rod(house, steel, [-1.45, 1.15, s * 0.87], [-1.45, 1.52, s * 0.87], 0.024);
    rod(house, steel, [-1.45, 1.52, s * 0.87], [-0.42, 1.52, s * 0.87], 0.024);
    rod(house, steel, [-0.42, 1.52, s * 0.87], [-0.42, 1.12, s * 0.87], 0.024);
  }
  const boom = group(house, 0.58, 0.36, -0.16);
  plate(
    boom,
    amber,
    [
      [-0.1, -0.18],
      [1.3, 0.23],
      [3.22, -0.16],
      [3.34, 0.1],
      [1.48, 0.73],
      [-0.14, 0.21],
    ],
    0.38,
  );
  for (const s of [-1, 1]) {
    const z = 0.2 * s;
    plate(
      boom,
      gold,
      [
        [0.38, 0.16],
        [1.4, 0.51],
        [2.65, 0.16],
        [1.41, 0.63],
      ],
      0.02,
      z,
    );
    box(boom, rubber, 1.61, 0.39, z, 0.62, 0.19, 0.03).rotation.z = -0.22;
    for (let i = 0; i < 3; i++)
      box(boom, gold, 1.45 + 0.13 * i, 0.42 - 0.028 * i, z * 1.09, 0.062, 0.117, 0.012).rotation.z = -0.58;
    rod(boom, rubber, [0.1, 0.25, z], [1.5, 0.85, z], 0.028);
    rod(boom, rubber, [1.5, 0.85, z], [3.2, 0.19, z], 0.028);
  }
  const stick = group(boom, 3.2);
  plate(
    stick,
    amber,
    [
      [-0.6, -0.15],
      [-0.48, 0.23],
      [0.3, 0.28],
      [2.18, 0.12],
      [2.23, -0.12],
      [0.4, -0.23],
    ],
    0.29,
  );
  const bucket = group(stick, 2.15);
  const shape = [
    [-0.12, 0.08],
    [0.36, 0.03],
    [0.6, -0.23],
    [0.58, -0.59],
    [0.28, -0.85],
    [-0.74, -0.86],
    [-0.35, -0.52],
  ];
  for (const s of [-1, 1]) plate(bucket, steel, shape, 0.06, s * 0.48);
  for (let i = 0; i < 5; i++) {
    const [x, y] = shape[i],
      [u, v] = shape[i + 1];
    box(bucket, steel, (x + u) / 2, (y + v) / 2, 0, Math.hypot(u - x, v - y) + 0.045, 0.085, 0.99).rotation.z =
      Math.atan2(v - y, u - x);
    box(bucket, chrome, -0.78, -0.845, (i - 2) * 0.21, 0.29, 0.097, 0.097);
  }
  for (const arm of [boom, stick, bucket]) {
    disk(arm, steel, 0, 0, 0, 0.17, 0.48);
    disk(arm, chrome, 0, 0, 0, 0.093, 0.51);
    rigid(arm);
  }
  const soil = heap(bucket, -0.04, -0.52, 0, 0.45, 0.32, 0.38);
  const pit = heap(p, 2.11, 0, 0, 1.41, 1.09, 1.32);
  const carrier = group(p, -0.04, 0, -2.91);
  const receiver = truck(carrier);
  const hydraulics = [
    ram(house, [1.21, 0.26, -0.43], boom, [1.35, 0.24, -0.27], 0.086, 0.86),
    ram(boom, [1.23, 0.78, 0.26], stick, [-0.45, 0.01, 0.26], 0.07, 1.82),
    ram(stick, [0.24, 0.29, 0.2], bucket, [0.31, -0.07, 0.2], 0.062, 1.42),
  ];
  const pour = spill(p, [-0.68, 2.44, -2.95], [-0.71, 1.44, -2.94]);
  return {
    width: 10.7,
    target: [0, 2.08, -0.7],
    pins: [group(boom, 1.6, 0.38, 0.26), group(stick, 1, 0, 0.19), group(bucket, 0, -0.5, 0.52)],
    pose(step) {
      const a = dig(step);
      house.rotation.y = a.slew;
      boom.rotation.z = a.boom;
      stick.rotation.z = a.stick - a.boom;
      bucket.rotation.z = a.bucket - a.stick;
      hydraulics.forEach((move) => move());
      pit.scale.y = 1 - 0.28 * ramp(step, 0.54, 1);
      soil.visible = a.load > 0.02;
      soil.scale.setScalar(Math.cbrt(a.load));
      receiver.pose(1, clamp((a.discharge - 0.29) / 0.71));
      pour(a.discharge);
    },
  };
}
