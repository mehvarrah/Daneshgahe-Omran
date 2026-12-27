import { Group } from 'three';
import { angle, ramp, travel } from '../../lib/road_lab/motion';
import {
  contact,
  amber,
  box,
  chrome,
  disk,
  earth,
  gold,
  group,
  plate,
  rigid,
  rod,
  rubber,
  steel,
  type Model,
} from './parts';
import { cab, engine, tracks, axle } from './chassis';
import { heap } from './earthwork';

export function dozer(p: Group): Model {
  const chassis = group(p);
  contact(chassis, 0.06, 6.8, 4.3);
  const roll = tracks(chassis);
  box(chassis, steel, 0, 0.78, 0, 3.8, 0.52, 1.66);
  engine(chassis, 0.87, 1.38, 1.82, 1, 1.66);
  cab(chassis, -0.68, 1.04, 0, 1.07);
  box(chassis, rubber, 1.79, 1.34, 0, 0.06, 0.69, 1.26);
  for (let i = 0; i < 8; i++) box(chassis, steel, 1.825, 1.05 + i * 0.084, 0, 0.03, 0.044, 1.26);
  const blade = group(chassis, 0, 0.47);
  for (const s of [-1, 1]) {
    box(blade, amber, 1.06, 0, s * 1.28, 2.41, 0.2, 0.17, 0.04);
    disk(chassis, chrome, 0, 0.47, s * 1.28, 0.15, 0.25);
    rod(blade, steel, [1, 0, s * 1.28], [2.12, 0.61, s * 1.28], 0.071);
    rod(blade, chrome, [1.15, 0.1, s * 1.28], [2.12, 0.61, s * 1.28], 0.045);
  }
  plate(
    blade,
    amber,
    [
      [2.4, -0.46],
      [2.11, -0.19],
      [2.03, 0.22],
      [2.22, 0.84],
      [2.41, 0.86],
      [2.2, 0.22],
      [2.25, -0.11],
      [2.54, -0.46],
    ],
    3.05,
  );
  box(blade, steel, 2.51, -0.42, 0, 0.18, 0.1, 3.12);
  for (let i = -5; i <= 5; i++) box(blade, chrome, 2.61, -0.415, i * 0.27, 0.018, 0.048, 0.048);
  const teeth = group(chassis, -1.62, 1);
  box(teeth, amber, -0.53, 0, 0, 1.15, 0.19, 1.62);
  for (const z of [-0.66, 0, 0.66])
    plate(
      teeth,
      steel,
      [
        [-0.95, 0],
        [-1.11, 0],
        [-1.18, -0.78],
        [-0.74, -1.1],
        [-0.92, -0.71],
      ],
      0.16,
      z,
    );
  const mound = heap(p, 1.2, 0, 0, 1, 0.91, 1.34);
  const furrows = [-0.66, 0, 0.66].map((z) => box(p, 0x93633b, 0, 0.005, z, 1, 0.014, 0.1));
  const spread = box(p, earth, 0, 0.022, 0, 1, 0.06, 2.8);
  rigid(blade);
  rigid(teeth);
  return {
    width: 11.2,
    target: [0, 1.44, 0],
    pins: [group(blade, 2.32, 0.37, 0.73), group(teeth, -1, -0.38, 0.8), group(chassis, 0.21, 0.38, 1.21)],
    pose(step) {
      const x = -1.85 + 1.4 * ramp(step, 0, 1) + 1.55 * ramp(step, 1.3, 3.25);
      furrows.forEach((f) => {
        f.scale.x = 0.01 + 1.4 * ramp(step, 0, 1);
        f.position.x = -4.31 + f.scale.x / 2;
      });
      roll(x);
      chassis.position.x = x;
      teeth.rotation.z = -0.42 * ramp(step, 0.8, 1.25);
      blade.rotation.z = 0.19 * (1 - ramp(step, 0.96, 1.4) + ramp(step, 3, 4));
      mound.position.x = Math.max(2.84, x + 3.26);
      mound.scale.y = 1 - 0.61 * ramp(step, 2.8, 4);
      spread.scale.x = 0.01 + 2 * ramp(step, 1.3, 3.4);
      spread.position.x = 2 + spread.scale.x / 2;
    },
  };
}

export function grader(p: Group): Model {
  const frame = group(p);
  contact(frame, -0.2, 8.5, 3.8, 0.042);
  const drive = [-2.41, -1.25, 2.67].map((x) => axle(frame, x, 0.53, 0.85));
  box(frame, steel, -1.74, 0.71, 0, 2.62, 0.45, 1.22);
  engine(frame, -2.16, 1.43, 1.78, 1, 1.52);
  cab(frame, -0.83, 1.11, 0, 1.02);
  plate(
    frame,
    amber,
    [
      [-1.07, 0.62],
      [-0.3, 1.64],
      [1.72, 1.68],
      [2.93, 1.06],
      [2.9, 0.55],
      [2.48, 0.55],
      [2.45, 0.95],
      [1.65, 1.36],
      [-0.18, 1.31],
      [-0.8, 0.53],
    ],
    0.54,
  );
  box(frame, steel, 2.67, 0.66, 0, 0.33, 0.29, 1.7);
  const circle = group(frame, 0.57, 0.84);
  disk(circle, steel, 0, 0, 0, 0.728, 0.15).rotation.x = 0;
  disk(circle, gold, 0, -0.11, 0, 0.65, 0.1).rotation.x = 0;
  const edge = group(circle, 0, -0.13);
  box(edge, amber, 0, -0.31, 0, 0.19, 0.61, 3.63, 0.045);
  box(edge, chrome, 0.08, -0.645, 0, 0.17, 0.105, 3.65);
  for (const s of [-1, 1]) {
    rod(frame, steel, [0.59, 1.53, 0.2 * s], [0.57, 0.82, 0.56 * s], 0.058);
    rod(edge, steel, [-0.11, -0.3, 1.61 * s], [-0.51, -0.02, 0.37 * s], 0.058);
  }
  const ridge = heap(p, 0, 0, 0.45, 2.65, 0.23, 0.85);
  const windrow = heap(p, 0, 0, 1.89, 2.39, 0.24, 0.31);
  const finish = box(p, 0xd39861, 0, 0.012, 0, 1, 0.04, 3.2);
  return {
    width: 11.6,
    target: [0, 1.52, 0],
    pins: [group(edge, 0, -0.38, 1.38), group(circle, 0.45, 0, 0.36), group(frame, -1.86, 0.52, 1.1)],
    pose(step) {
      const x = travel(step),
        pass = ramp(step, 0, 4);
      frame.position.x = x;
      drive.forEach((w) => w(x));
      circle.rotation.y = -angle(28) * ramp(step, 0, 1);
      edge.rotation.x = angle(2.4) * ramp(step, 1, 2);
      circle.position.y = 0.84 + 0.26 * (1 - ramp(step, 0.2, 1)) + 0.29 * ramp(step, 3.8, 4);
      ridge.scale.x = 1 - 0.97 * pass;
      ridge.position.x = 0.42 + 2.55 * pass;
      windrow.scale.x = 0.01 + 0.97 * pass;
      windrow.position.x = -1.61 + 2.25 * pass;
      finish.scale.x = 0.02 + 4.4 * pass;
      finish.position.x = -1.67 + 2.2 * pass;
    },
  };
}

export function roller(p: Group): Model {
  const frame = group(p);
  contact(frame, -0.07, 6.1, 4.16, 0.031);
  contact(frame, 1.22, 1.63, 3.4, 0.03);
  const rear = axle(frame, -1.22, 0.76, 0.88);
  engine(frame, -1.59, 1.36, 1.37, 0.88, 1.48);
  box(frame, steel, -0.94, 0.98, 0, 2.72, 0.35, 1.54);
  cab(frame, -0.48, 1.18, 0, 1.04);
  const drum = group(frame, 1.22, 0.813);
  disk(drum, 0x8996a1, 0, 0, 0, 0.81, 2.22);
  for (const s of [-1, 1]) {
    disk(drum, steel, 0, 0, s * 1.12, 0.73, 0.02);
    disk(drum, amber, 0, 0, s * 1.14, 0.58, 0.04);
    for (let i = 0; i < 8; i++)
      disk(drum, chrome, 0.47 * Math.cos(i * 0.785), 0.47 * Math.sin(i * 0.785), s * 1.18, 0.042, 0.05);
    box(drum, rubber, 0, 0.635, s * 1.155, 0.1, 0.26, 0.04);
    plate(
      frame,
      amber,
      [
        [0.13, 0.91],
        [0.27, 1.26],
        [1.71, 1.01],
        [1.91, 0.73],
        [0.71, 0.61],
      ],
      0.167,
      s * 1.25,
    );
    disk(frame, steel, 1.22, 0.81, s * 1.34, 0.235, 0.05);
    disk(frame, gold, 1.22, 0.81, s * 1.38, 0.116, 0.05);
  }
  box(frame, amber, 2.098, 0.81, 0, 0.134, 0.21, 2.67);
  box(frame, steel, 0.26, 1, 0, 0.37, 0.27, 2.53);
  rigid(drum);
  rigid(frame);
  const soil = box(p, 0xc58a55, 0, 0.008, 0, 1, 0.024, 2.32);
  const arrows = group(drum.parent!, 1.22, 0.78, 1.56);
  for (const x of [-0.45, 0, 0.45]) {
    box(arrows, 0x137cf7, x, -0.32, 0, 0.043, 0.48, 0.038);
    plate(
      arrows,
      0x137cf7,
      [
        [x - 0.118, -0.53],
        [x, -0.71],
        [x + 0.118, -0.53],
      ],
      0.05,
    );
  }
  const stones = Array.from({ length: 64 }, (_, i) =>
    disk(p, 0x955f36, -1 + (i % 16) * 0.286, 0.055, (((i * 3) % 13) - 6) * 0.16, 0.055, 0.084),
  );
  return {
    width: 10,
    target: [0, 1.5, 0],
    pins: [group(frame, 1.2, 0.85, 1.38), group(frame, -1.22, 0.75, 1.22), group(frame, 0.22, 1.03, 1.23)],
    pose(step) {
      const x = travel(step);
      frame.position.x = x;
      rear(x);
      drum.rotation.z = -x / 0.81;
      soil.scale.x = x + 2.2;
      soil.position.x = -0.98 + soil.scale.x / 2;
      arrows.visible = step > 1 && step < 3;
      arrows.position.y = 0.89 + 0.11 * Math.cos(8 * Math.PI * step);
      stones.forEach((m) => {
        m.position.y = 0.06 - 0.07 * ramp(x + 1.22, m.position.x - 0.12, m.position.x + 0.15);
      });
    },
  };
}
