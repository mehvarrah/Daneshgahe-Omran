import * as T from 'three';
import { cupProgress, flow, limits, stage } from '../../lib/soil_lab/advanced';
import { ease } from '../../lib/soil_lab/experiments';
import { assembly, component, Kit, type Rig } from './kit';
import { pipe, platform } from './instruments';

export function atterbergRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const device = assembly(root, -0.46, 0, 0.083);
  const cup = component(device, pins, -0.261, 0.192, 0.268);
  const crank = component(device, pins, 0.394, 0.553, -0.19);
  const cutter = component(device, pins, 0, 0.194, 0);
  const groove = component(cup, pins, 0, 0.19, 0);
  const plate = component(root, pins, 0.596, 0.087, 0.452);
  const tin = component(root, pins, 0.555, 0.213, -0.449);
  k.shadow(device, 1.65, 1.8);
  k.box(device, k.ink, 1.12, 0.211, 1.025, 0, 0.111, 0, 0.034);
  k.box(device, k.rubber, 1.068, 0.055, 0.99, 0, 0.231, 0, 0.016);
  k.print(device, 'LIQUID LIMIT', 0.401, 0.081, -0.274, 0.123, 0.517);
  const counter = k.display(device, 0.398, 0.232, 0.119, 0.52);
  for (const x of [-0.19, 0.19]) {
    k.box(crank, k.enamel, 0.078, 0.448, 0.115, x, 0.475, -0.377, 0.02);
    k.cyl(crank, k.gold, 0.073, 0.104, x, 0.636, -0.377).rotation.z = Math.PI / 2;
  }
  k.cyl(crank, k.steel, 0.033, 0.67, 0.086, 0.636, -0.377).rotation.z = Math.PI / 2;
  const cam = assembly(crank, 0, 0.636, -0.377);
  k.cyl(cam, k.brass, 0.102, 0.097, 0, 0.027, 0).rotation.z = Math.PI / 2;
  k.box(cam, k.brass, 0.046, 0.22, 0.052, 0.409, 0.093, 0, 0.01);
  k.cyl(cam, k.rubber, 0.045, 0.219, 0.504, 0.197, 0).rotation.z = Math.PI / 2;
  const brass = k.brass.clone();
  brass.side = T.DoubleSide;
  const shell = k.mesh(cup, new T.SphereGeometry(0.421, 64, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), brass, 0, 0.197, 0);
  shell.scale.y = 0.457;
  k.ring(cup, k.gold, 0.43, 0.023, 0, 0.191, 0, 0.024);
  k.box(cup, k.brass, 0.081, 0.063, 0.205, 0, 0.208, -0.436);
  const paste = k.clay.clone();
  const portions = [-1, 1].map(side => {
    // Dense longitudinal strips let the two faces touch progressively along the groove.
    const top = new T.PlaneGeometry(1, 1, 4, 100);
    const wall = new T.PlaneGeometry(1, 1, 1, 100);
    const half = k.mesh(groove, top, paste, 0, 0, 0);
    const face = k.mesh(groove, wall, paste, 0, 0, 0);
    const pos = top.getAttribute('position'), edge = wall.getAttribute('position');
    return { half, face, pos, edge, side, uv: top.getAttribute('uv') };
  });
  paste.side = T.DoubleSide;
  k.box(cutter, k.steel, 0.055, 0.165, 0.029, 0, 0.084, 0);
  k.box(cutter, 0xf79528, 0.073, 0.304, 0.08, 0, 0.292, 0, 0.024);
  k.box(cutter, k.ink, 0.087, 0.027, 0.09, 0, 0.161, 0, 0.008);
  k.shadow(plate, 1.28, 1.19, 0.593, 0.27);
  k.box(plate, 0xb9e5e3, 0.919, 0.054, 0.778, 0.565, 0.04, 0.274, 0.02);
  k.box(plate, k.steel, 0.819, 0.011, 0.074, 0.564, 0.073, 0.583);
  for (let i = 0; i <= 30; i++) k.box(plate, k.ink, 0.004, 0.004, i % 5 ? 0.023 : 0.044, 0.18 + i * 0.0255, 0.08, 0.564);
  const thread = Array.from({ length: 7 }, () => k.cyl(plate, k.clay, 1, 1, 0, 0, 0));
  const dish = assembly(tin, 0.546, 0.01, -0.452);
  k.cyl(dish, k.steel, 0.227, 0.135, 0, 0.067, 0);
  k.ring(dish, k.steel, 0.228, 0.066, 0, 0.164, 0);
  k.soil(dish, k.clay, 0.2, 0.136);
  k.print(dish, 'PL', 0.123, 0.066, 0, 0.089, 0.23);
  return { root, pins, pose(r, p) {
    const fill = ease(stage(r.step, p, 0));
    const cut = stage(r.step, p, 1);
    const current = Math.max(2, Math.min(4, r.step));
    const blows = cupProgress(current, stage(r.step, p, current));
    const wet = current - 2;
    paste.color.set(0xa85932).lerp(new T.Color(0x653c2d), (wet + r.option) / 4);
    cam.rotation.x = 2 * Math.PI * stage(r.step, p, current) * blows.n;
    cup.position.set(0, 0.257 + 0.075 * blows.lift, 0.055);
    cup.rotation.x = 0.115 * blows.lift;
    const across = ease(cut, 0.25, 0.74);
    const raising = ease(cut, 0, 0.14) - ease(cut, 0.85, 1);
    const work = ease(cut, 0.07, 0.25) - ease(cut, 0.74, 0.92);
    cutter.position.set(-0.49 * (1 - work), 0.26 + 0.39 * raising - 0.289 * work, -0.09 + work * (-0.23 + across * 0.75));
    const gap = (z: number, width: number) => {
      const open = ease(across * 0.81 - 0.41 - z, -0.02, 0.02);
      const closing = ease(0.081 * blows.closure / 12.7 - Math.abs(z), 0, 0.014);
      return width * open * (1 - closing);
    };
    for (const { half, face, pos, edge, side, uv } of portions) {
      half.visible = face.visible = fill > 0;
      half.scale.setScalar(fill);
      face.scale.setScalar(fill);
      for (let j = 0; j <= 100; j++) {
        const z = 0.386 * (j / 50 - 1);
        const outer = Math.sqrt(Math.max(0, 0.386 ** 2 - z ** 2));
        const start = Math.min(outer, gap(z, 0.055));
        for (let v = 0; v <= 4; v++) {
          const x = side * (start + (outer - start) * v / 4);
          pos.setXYZ(5 * j + v, x, 0.19, z);
          uv.setXY(5 * j + v, 0.5 + x / 0.772, j / 100);
        }
        edge.setXYZ(2 * j, side * start, 0.19, z);
        edge.setXYZ(2 * j + 1, side * Math.min(outer, gap(z, 0.019)), 0.01 + 0.171 * (z / 0.386) ** 2, z);
      }
      pos.needsUpdate = edge.needsUpdate = uv.needsUpdate = true;
      half.geometry.computeVertexNormals();
      face.geometry.computeVertexNormals();
    }
    const roll = stage(r.step, p, 5);
    const split = ease(roll, 0.88, 1);
    const radius = 0.048 - 0.023 * ease(roll, 0, 0.88);
    thread.forEach((v, j) => {
      const length = 0.092 * (0.025 / radius) ** 2;
      v.position.set(0.567 + (j - 3) * (length + split * 0.018), 0.07 + radius,
        0.221 + 0.124 * Math.sin(roll * 8 * Math.PI) + split * 0.05 * Math.sin(j * 2));
      v.scale.set(radius, length, radius);
      v.rotation.set(roll * Math.PI * 12, 0, Math.PI / 2);
      v.rotation.order = 'YXZ';
      v.rotation.y = split * 0.39 * Math.sin(j);
    });
    counter(r.step > 5 ? 'PL ' + limits(r.option).plastic.toFixed(0) + '%' : 'N ' + blows.blows);
  }};
}

export function permeabilityRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const cell = component(root, pins, -0.205, 0.691, 0.282);
  const supply = component(root, pins, -0.76, 1.378, 0.089);
  const filter = component(root, pins, 0.19, 0.456, 0.198);
  const valve = component(root, pins, -0.593, 0.421, 0.23);
  const receiver = component(root, pins, 0.702, 0.642, 0.329);
  const display = platform(k, cell, 'PERMEAMETER');
  const cyan = k.water.clone();
  cyan.opacity = 0.72;
  cyan.color.set(0x199de5);
  for (const y of [0.35, 1.118]) k.cyl(cell, k.enamel, 0.359, 0.095, 0, y, 0);
  for (const x of [-0.332, 0.332]) {
    k.cyl(cell, k.steel, 0.018, 0.826, x, 0.736, -0.036);
    k.cyl(cell, k.gold, 0.044, 0.055, x, 1.195, -0.036, 1, 6);
  }
  k.cyl(cell, k.glass, 0.305, 0.685, 0, 0.737, 0);
  const bed = k.cyl(cell, k.sand, 0.284, 0.5, 0, 0.73, 0);
  const front = k.cyl(cell, k.water, 0.293, 1, 0, 0, 0);
  for (const y of [0.443, 1.017]) k.cyl(filter, k.basalt, 0.291, 0.065, 0, y, 0);
  k.cyl(supply, k.steel, 0.035, 1.561, -0.787, 1.053, -0.196);
  k.cyl(supply, k.darkSteel, 0.143, 0.066, -0.787, 0.31, -0.196);
  k.box(supply, k.steel, 0.098, 0.063, 0.286, -0.787, 1.5, -0.105);
  const tank = assembly(supply, -0.787, 0.463, 0.048);
  k.cyl(tank, k.glass, 0.102, 1.418, 0, 0.708, 0);
  k.ring(tank, k.brass, 0.11, 0.029, 0, 1.417, 0);
  k.cyl(tank, k.darkSteel, 0.107, 0.052, 0, 0.019, 0);
  const column = k.cyl(tank, cyan, 0.091, 1, 0, 0, 0);
  for (let i = 0; i <= 16; i++) k.box(tank, k.ink, i % 4 ? 0.051 : 0.103, 0.008, 0.01, 0, 0.214 + i * 0.07, 0.102);
  const tap = assembly(valve, -0.611, 0.394, 0.14);
  k.cyl(tap, k.brass, 0.061, 0.176, 0, 0, 0).rotation.x = Math.PI / 2;
  k.box(tap, 0xf06929, 0.183, 0.038, 0.053, 0, 0, 0.099, 0.01);
  pipe(k, valve, [[-0.787,0.493,0.051],[-0.775,0.389,0.148],[-0.551,0.388,0.136],[-0.32,0.356,0.083]]);
  pipe(k, cell, [[0,1.129,0],[0,1.247,0],[0.33,1.255,0],[0.662,1.249,0.148],[0.68,1.114,0.183]], 0.025);
  const glass = assembly(receiver, 0.684, 0.29, 0.183);
  k.cyl(glass, k.steel, 0.226, 0.025, 0, 0.012, 0);
  k.cyl(glass, k.glass, 0.179, 0.65, 0, 0.346, 0);
  k.ring(glass, k.steel, 0.188, 0.02, 0, 0.678, 0);
  const caught = k.cyl(glass, cyan, 0.169, 1, 0, 0, 0);
  for (let i = 1; i < 10; i++) k.box(glass, k.ink, i % 2 ? 0.064 : 0.1, 0.008, 0.01, 0, 0.033 + i * 0.064, 0.181);
  const drops = Array.from({ length: 15 }, () => k.cyl(glass, cyan, 0.013, 0.046, 0, 0, 0, 0.55, 9));
  const bubbles = Array.from({ length: 16 }, () => k.mesh(cell, k.geometry('air', () => new T.SphereGeometry(0.013, 8, 6)), 0xe7fbff, 0, 0, 0));
  return { root, pins, pose(r, p) {
    const fill = ease(stage(r.step, p, 0));
    const wet = ease(stage(r.step, p, 1));
    const set = ease(stage(r.step, p, 2));
    const run = stage(r.step, p, 3);
    const a = flow(r.option, run);
    bed.material = r.option ? k.loam : k.sand;
    bed.visible = fill > 0;
    bed.scale.y = Math.max(0.001, fill * 0.504);
    bed.position.y = 0.476 + bed.scale.y / 2;
    front.visible = column.visible = wet > 0;
    front.scale.y = Math.max(0.001, wet * 0.664);
    front.position.y = 0.404 + front.scale.y / 2;
    tank.scale.x = tank.scale.z = a.falling ? 0.81 : 1.45;
    column.scale.y = Math.max(0.001, 0.618 * wet + 0.014 * a.head * set);
    column.position.y = 0.033 + column.scale.y / 2;
    tap.rotation.z = Math.PI / 2 * (1 - ease(wet, 0, 0.25) + ease(run, 0.96, 1));
    caught.visible = run > 0;
    caught.scale.y = Math.max(0.001, a.volume / (a.falling ? 30 : 200) * 0.636);
    caught.position.y = 0.025 + caught.scale.y / 2;
    drops.forEach((v, i) => {
      const t = (i / 15 + (a.falling ? 4 * a.volume / 24 : 9 * run)) % 1;
      v.visible = run > 0 && run < 1 && (!a.falling || i % 3 === 0);
      v.position.y = 0.808 - t * t * (0.775 - caught.scale.y);
    });
    bubbles.forEach((v, i) => {
      const x = 0.223 * Math.sin(i * 5);
      v.visible = wet > 0.05 && wet < 0.955;
      v.position.set(x, 0.42 + (i / 16 + wet * 3) % 1 * front.scale.y, Math.sqrt(0.293 ** 2 - x ** 2));
    });
    display(r.step < 3 ? (a.head * set).toFixed(0) + ' cm' : a.volume.toFixed(1) + ' mL');
  }};
}
