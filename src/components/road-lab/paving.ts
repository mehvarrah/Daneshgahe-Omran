import * as T from 'three';
import { ramp, travel } from '../../lib/road_lab/motion';
import {
  contact,
  amber,
  box,
  chrome,
  disk,
  gold,
  group,
  paint,
  plate,
  rigid,
  rod,
  rubber,
  steel,
  type Model,
} from './parts';
import { cab, engine, tracks } from './chassis';

function flights(parent: T.Group, x: number, y: number, r: number, width: number, teeth: boolean) {
  const g = group(parent, x, y);
  disk(g, steel, 0, 0, 0, r * 0.68, width);
  for (let i = 0; i < 42; i++) {
    const a = Math.abs(i - 20.5) * 0.51;
    const c = teeth ? (i % 2 ? chrome : gold) : 0xa2b1bd;
    box(
      g,
      c,
      r * 0.82 * Math.cos(a),
      r * 0.82 * Math.sin(a),
      width * (i / 41 - 0.5),
      r * 0.36,
      r * 0.52,
      0.14,
    ).rotation.z = a;
  }
  return rigid(g);
}
function surface(p: T.Group, c: number, start: number, width: number, y: number) {
  const strip = box(p, c, 0, y, 0, 1, 0.082, width);
  return (end: number) => {
    strip.position.x = (start + end) / 2;
    strip.scale.x = Math.max(0.002, Math.abs(end - start));
  };
}
export function paver(p: T.Group): Model {
  const frame = group(p);
  contact(frame, 0, 7.1, 3.93);
  const drive = tracks(frame, 0.16, 0.82);
  box(frame, amber, 0, 0.86, 0, 3.54, 0.56, 2.1, 0.08);
  engine(frame, 0.12, 1.33, 1.48, 0.61, 1.73);
  box(frame, rubber, -1.23, 1.17, 0, 0.97, 0.15, 2.32);
  for (const s of [-1, 1]) {
    rod(frame, steel, [-1.59, 1.23, s], [-1.59, 2.87, s], 0.045);
    rod(frame, steel, [-0.69, 1.24, s], [-0.69, 2.87, s], 0.045);
    box(frame, rubber, -1.33, 1.56, s * 0.6, 0.41, 0.13, 0.46, 0.04);
    box(frame, rubber, -1.52, 1.8, s * 0.6, 0.12, 0.58, 0.46, 0.04);
    box(frame, steel, -0.78, 1.78, s * 0.56, 0.3, 0.44, 0.49, 0.032);
    box(frame, 0x52accb, -0.8, 2.01, s * 0.56, 0.2, 0.04, 0.32);
    plate(
      frame,
      amber,
      [
        [0.8, 1.03],
        [1.82, 0.38],
        [2.67, 0.43],
        [2.76, 1.23],
        [0.81, 1.8],
      ],
      0.132,
      s * 1.41,
    );
    box(frame, gold, 1.8, 0.89, s * 1.04, 1.77, 0.112, 1.13).rotation.x = -s * 0.69;
    rod(frame, steel, [0.51, 0.91, s * 1.09], [-2.15, 0.42, s * 1.43], 0.085);
  }
  box(frame, gold, -1.17, 2.91, 0, 1.75, 0.14, 2.51, 0.058);
  box(frame, rubber, 1.79, 0.61, 0, 1.76, 0.14, 1.6);
  const pile = paint(frame, new T.DodecahedronGeometry(1, 1), steel, 1.81, 0.69, 0);
  const auger = flights(frame, -1.79, 0.32, 0.294, 3.62, false);
  const screed = group(frame, -2.36, 0.32);
  box(screed, amber, 0, 0, 0, 0.68, 0.34, 4.22);
  box(screed, steel, 0, -0.17, 0, 0.82, 0.16, 4.3);
  for (let i = -5; i <= 5; i++) box(screed, steel, -0.35, 0, i * 0.37, 0.07, 0.29, 0.12);
  rigid(screed);
  const mat = surface(p, 0x364459, -4.48, 4.26, 0.043);
  const line = group(frame);
  for (let i = 0; i < 8; i++) box(line, 0xffd668, 0.18, 0.51, -1 + i * 0.27, 0.46, 0.067, 0.094);
  rigid(line);
  return {
    width: 11.35,
    target: [0, 1.4, 0],
    pins: [group(frame, 1.9, 1.32, 1), group(frame, -1.78, 0.44, 1.79), group(screed, 0, 0.07, 2)],
    pose(step) {
      const x = travel(step);
      frame.position.x = x;
      drive(x);
      pile.scale.set(0.84, 1 - 0.6 * ramp(step, 0.35, 4), 1.19);
      auger.rotation.z = step * 6;
      mat(x - 2.37);
      line.position.x = 0.4 - 1.6 * (step % 1);
      line.visible = step > 1 && step < 2;
      line.position.z = 0.19;
    },
  };
}

export function mill(p: T.Group): Model {
  const frame = group(p, -1.23);
  contact(frame, 0, 5.64, 3.2, 0.094);
  const belts = [tracks(frame, -1.13, 0.53), tracks(frame, 1.12, 0.53)];
  box(frame, amber, 0, 0.86, 0, 3.94, 0.76, 1.98, 0.09);
  engine(frame, -1.07, 1.64, 1.88, 0.97, 1.87);
  cab(frame, 0.78, 1.26, 0, 1);
  const cutter = flights(frame, 0, 0.387, 0.435, 2.46, true);
  const belt = group(frame, 1.7, 0.93);
  belt.rotation.z = 0.46;
  box(belt, steel, 1.65, 0, 0, 3.73, 0.19, 0.95);
  box(belt, rubber, 1.65, 0.11, 0, 3.78, 0.08, 0.8);
  for (const s of [-1, 1]) {
    box(belt, amber, 1.65, 0.105, 0.46 * s, 3.74, 0.19, 0.08);
    rod(frame, steel, [1.06, 1.69, 0.67 * s], [3.4, 1.78, 0.38 * s], 0.055);
    disk(belt, steel, 3.49, 0.044, 0.484 * s, 0.13, 0.098);
  }
  rigid(belt);
  const scraps = Array.from({ length: 28 }, (_, i) =>
    paint(belt, new T.DodecahedronGeometry(0.065 + 0.017 * (i % 3)), i % 2 ? 0x526578 : 0x303a49),
  );
  const lane = surface(p, 0x333e50, 5.3, 2.59, 0.05);
  const scars = Array.from({ length: 19 }, (_, i) => box(p, 0x76828e, 0, 0.013, (i - 9) * 0.13, 1, 0.018, 0.062));
  const recovered = paint(p, new T.DodecahedronGeometry(1, 1), steel, 4.26, 0.02, 0);
  const barrier = box(frame, gold, 0, 0.81, 1.04, 0.94, 0.18, 0.096);
  return {
    width: 12.4,
    target: [0, 1.5, 0],
    pins: [group(frame, 0, 0.47, 1.26), group(belt, 1.8, 0.2, 0.52), group(frame, -1.21, 0.34, 0.68)],
    pose(step) {
      const x = travel(step) * 0.65;
      frame.position.x = x - 1.23;
      belts.forEach((turn) => turn(x));
      cutter.rotation.z = step * 9;
      cutter.position.y = 0.59 - 0.19 * ramp(step, 0, 0.66);
      barrier.position.y = cutter.position.y + 0.38;
      const edge = frame.position.x + 0.15;
      lane(edge);
      scars.forEach((m) => {
        m.position.x = (-5.4 + edge) / 2;
        m.scale.x = 5.4 + edge;
      });
      scraps.forEach((g, i) => {
        const u = (i / 28 + step * 0.67) % 1;
        g.visible = step > 0.5 && u < (step - 0.5) * 0.8;
        const fall = Math.max(0, (u - 0.72) / 0.28);
        g.position.set(Math.min(1, u / 0.72) * 3.58 - 0.08, 0.21, 0.23 * Math.sin(i * 7));
        if (fall) {
          const target = belt.worldToLocal(p.localToWorld(new T.Vector3(4.26, 0.25, 0)));
          g.position.lerp(target, fall * fall);
        }
      });
      const amount = ramp(step, 1.32, 4);
      recovered.scale.set(1.05 * amount, 0.78 * amount, 1.01 * amount);
      recovered.visible = amount > 0;
    },
  };
}
