import * as T from 'three';
import { box, group, paint, rod, steel } from '../road-lab/parts';
import { truck } from '../road-lab/earthwork';
import { plantCycle } from '../../lib/asphalt_lab/plant';
import {
  cobalt,
  cylinder,
  hopper,
  ink,
  ivory,
  ladder,
  pipe,
  rail,
  safety,
  sea,
  stone,
  stream,
  weld,
  zinc,
} from './kit';

export function lift(p: T.Group, covers: T.Group[]) {
  const x = 1.89;
  box(p, steel, x, 4.87, 1.3, 1.05, 9.71, 0.56);
  for (const a of [-0.51, 0.51]) {
    box(p, safety, x + a, 4.88, 1.61, 0.083, 9.7, 0.73);
    box(p, ink, x + a * 0.52, 4.74, 1.68, 0.17, 9.22, 0.16);
  }
  const cover = group(p);
  box(cover, cobalt, x, 4.76, 1.97, 1, 9.4, 0.05);
  covers.push(cover);
  for (let i = 0; i < 8; i++) box(p, zinc, x, 1.17 * i + 0.27, 2, 1.11, 0.042, 0.076);
  box(p, cobalt, x, 9.67, 1.59, 1.18, 0.67, 0.95, 0.1);
  box(p, safety, x, 9.98, 1.6, 1.26, 0.14, 1.018);
  box(p, steel, 2.77, 9.38, 1.6, 1.25, 0.42, 0.66).rotation.z = -0.42;
  ladder(p, 1.08, 1.62, 0, 9.86);
  // One draw for the whole chain and one for the loaded uphill run.
  const count = 32;
  function repeat(mesh: T.Mesh) {
    const row = new T.InstancedMesh(mesh.geometry, mesh.material, count);
    p.remove(mesh);
    row.instanceMatrix.setUsage(T.DynamicDrawUsage);
    row.frustumCulled = false;
    row.castShadow = row.receiveShadow = true;
    p.add(row);
    return row;
  }
  const buckets = repeat(box(p, safety, 0, 0, 0, 0.37, 0.19, 0.31, 0.025));
  const loads = repeat(box(p, stone, 0, 0, 0, 0.31, 0.034, 0.23));
  loads.geometry.translate(0, 0.1, 0);
  const g = new T.Object3D();
  const r = 0.243,
    straight = 9.09,
    arc = Math.PI * r;
  const length = 2 * (straight + arc);
  const toss = stream(p, [2.73, 9.47, 1.6], [3.59, 8.94, 1.6], stone, 0.073, 29, 0.92);
  return (time: number) => {
    toss(time);
    loads.count = 0;
    for (let i = 0; i < count; i++) {
      const s = ((i * length) / count + time * 1.63) % length;
      const a =
        s < straight
          ? 0
          : s < straight + arc
            ? (s - straight) / r
            : s < 2 * straight + arc
              ? Math.PI
              : Math.PI + (s - 2 * straight - arc) / r;
      const y =
        s < straight
          ? s
          : s < straight + arc
            ? straight
            : s < 2 * straight + arc
              ? 2 * straight + arc - s
              : 0;
      g.position.set(x - r * Math.cos(a), 0.35 + y + r * Math.sin(a), 1.81);
      g.rotation.z = -a;
      g.updateMatrix();
      buckets.setMatrixAt(i, g.matrix);
      if (s < straight + arc * 0.43) loads.setMatrixAt(loads.count++, g.matrix);
    }
    buckets.instanceMatrix.needsUpdate = loads.instanceMatrix.needsUpdate = true;
  };
}

export function screens(p: T.Group, covers: T.Group[]) {
  const panel = group(p);
  const gates: { gate: T.Group; fall: ReturnType<typeof stream> }[] = [];
  covers.push(panel);
  const frame = group(p);
  frame.name = 'access';
  for (const x of [2.91, 6.21])
    for (const z of [0.06, 3.14]) {
      box(frame, ink, x, 4.38, z, 0.18, 8.76, 0.18);
      box(frame, safety, x, 0.52, z, 0.194, 0.91, 0.194);
      box(frame, zinc, x, 0.086, z, 0.46, 0.17, 0.46);
    }
  for (const y of [2.83, 4.55, 6.18, 8.13]) {
    for (const z of [0.06, 3.14]) box(frame, ink, 4.56, y, z, 3.5, 0.15, 0.19);
    for (const x of [2.91, 6.21]) box(frame, steel, x, y, 1.6, 0.18, 0.18, 3.08);
    if (y === 2.83) continue;
    box(frame, steel, 4.56, y, 3.35, 4.24, 0.104, 0.73);
    rail(frame, [2.45, y, 3.65], [6.68, y, 3.65]);
    box(frame, steel, 6.48, y, 1.56, 0.63, 0.104, 3.48);
    rail(frame, [6.74, y, -0.13], [6.74, y, 3.55]);
  }
  ladder(frame, 6.95, 3.07, 0, 8.71);
  weld(frame);
  for (let i = 0; i < 3; i++) {
    const x = 3.54 + i * 1.02;
    const fill = [0x777e81, stone, 0xd7b985][i];
    hopper(p, x, 6.66, 1.6, 0.977, 0.84, 2.47, zinc, { cover: panel, fill });
    box(panel, cobalt, x, 7.53, 2.81, 0.977, 0.96, 0.08);
    box(p, fill, x, 7.44, 1.49, 0.944, 0.82, 2.16);
    box(p, steel, x - 0.496, 7.55, 1.65, 0.048, 1, 2.34);
    box(p, cobalt, x, 7.53, 0.39, 0.977, 0.96, 0.08);
    for (let n = 0; n < 28; n++)
      paint(
        p,
        new T.IcosahedronGeometry(0.081 - i * 0.014, 0),
        n % 3 ? stone : zinc,
        x + 0.36 * Math.sin(n * 34),
        7.15 + (n % 7) * 0.111,
        2.59,
      );
    const gate = group(p);
    box(gate, safety, x, 6.185, 1.55, 0.47, 0.085, 0.9);
    const fall = stream(p, [x, 6.2, 1.56], [x, 5.86, 1.56], stone, 0.064, 19, 1.6);
    gates.push({ gate, fall });
    for (let k = 0; k < 4; k++) box(panel, 0x4086d9, x - 0.38 + k * 0.25, 7.54, 2.84, 0.05, 0.97, 0.061);
    box(p, ivory, x, 7.97, 2.847, 0.97, 0.11, 0.08);
  }
  weld(panel);
  const sieve = group(p, 4.55, 8.73, 1.6);
  sieve.rotation.z = -0.056;
  for (let i = 0; i < 3; i++) {
    const y = 0.32 - 0.31 * i;
    const divisions = 16 + i * 6;
    for (let k = 0; k <= divisions; k++)
      box(sieve, zinc, 1.65 - (k * 3.3) / divisions, y + 0.06, 0, 0.034, 0.05, 2.31);
    for (let j = 0; j <= divisions * 0.7; j++)
      box(sieve, ink, 0, y + 0.018, 1.14 - (j * 3.3) / divisions, 3.34, 0.045, 0.035);
    for (let k = 0; k < 18; k++) {
      paint(
        sieve,
        new T.IcosahedronGeometry(0.088 - 0.015 * i, 0),
        stone,
        1.53 - k * 0.17,
        y + 0.12,
        0.83 * Math.cos(k * 11),
      );
    }
  }
  const screenFace = group(sieve);
  covers.push(screenFace);
  for (const s of [-1, 1]) {
    box(s === 1 ? screenFace : sieve, safety, 0, 0, s * 1.19, 3.6, 0.79, 0.099);
    for (let j = 0; j < 4; j++)
      box(s === 1 ? screenFace : sieve, ink, -1.47 + j * 0.99, 0, s * 1.252, 0.08, 0.71, 0.043).rotation.z =
        -0.36;
  }
  weld(screenFace);
  weld(sieve);
  return (time: number) => {
    const { phase } = plantCycle(time);
    gates.forEach(({ gate, fall }, i) => {
      const by = Math.max(0, Math.min(1, (0.65 - Math.abs(phase - 4.65 - i * 1.33)) * 6));
      gate.position.z = by * 0.76;
      fall(time, by);
    });
    sieve.position.x = 4.55 + 0.04 * Math.sin(20 * time);
    sieve.position.y = 8.73 + 0.019 * Math.cos(20 * time);
  };
}

export function weigh(p: T.Group, covers: T.Group[]) {
  const wall = group(p);
  covers.push(wall);
  // Separate filler silo, screw conveyor and small weigh vessel behind the tower.
  const x = 1.7,
    z = -2.56;
  for (const s of [-1, 1])
    for (const u of [-1, 1]) {
      box(p, ink, x + 0.69 * s, 1.79, z + 0.69 * u, 0.11, 3.58, 0.11);
      rod(p, steel, [x - 0.69 * s, 0.32, z + 0.69 * u], [x + 0.69 * s, 3.21, z + 0.69 * u], 0.04);
    }
  for (const [part, angle] of [
    [p, -Math.PI / 2],
    [wall, Math.PI / 2],
  ] as const) {
    paint(part, new T.CylinderGeometry(1.04, 1.04, 4.19, 24, 1, true, angle, Math.PI), ivory, x, 5.51, z);
  }
  cylinder(p, ivory, x, 7.59, z, 1.04, 0.09);
  cylinder(p, 0xd6c6a9, x, 4.69, z, 0.96, 2.55);
  cylinder(p, 0xd6c6a9, x, 6.14, z, 0.06, 0.36, 0.96);
  cylinder(p, zinc, x, 2.64, z, 1.04, 1.56, 0.21);
  for (const y of [3.49, 4.26, 6.55, 7.53])
    cylinder(p, y === 6.55 ? cobalt : zinc, x, y, z, 1.06, y === 6.55 ? 0.45 : 0.1);
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12;
    rod(p, safety, [x + Math.cos(a), 7.62, z + Math.sin(a)], [x + Math.cos(a), 8.06, z + Math.sin(a)], 0.025);
  }
  paint(p, new T.TorusGeometry(1, 0.03, 8, 36), safety, x, 8.06, z).rotation.x = Math.PI / 2;
  ladder(p, x - 1.1, z + 0.52, 0, 8.02);
  cylinder(p, steel, x, 7.81, z, 0.39, 0.45);
  // The cutaway reveals the screw and its shaft inside the inclined casing.
  const start = new T.Vector3(x, 1.54, z);
  const end = new T.Vector3(3.58, 5.93, -0.35);
  const axis = end.clone().sub(start);
  const length = axis.length();
  const auger = group(p, ...start.toArray());
  auger.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
  rod(p, steel, [x, 1.87, z], [x, 1.54, z], 0.16);
  rod(wall, zinc, [x, 1.54, z], [3.58, 5.93, -0.35], 0.185);
  cylinder(auger, steel, 0, length / 2, 0, 0.049, length);
  const vertices: number[] = [];
  for (let i = 0; i <= 192; i++) {
    const theta = (i * Math.PI) / 8;
    for (const r of [0.043, 0.17])
      vertices.push(r * Math.sin(theta), (length * i) / 192, r * Math.cos(theta));
  }
  const flight = new T.BufferGeometry();
  flight.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
  flight.setIndex(
    Array.from({ length: 192 }, (_, i) => [
      2 * i,
      2 * i + 1,
      2 * i + 2,
      2 * i + 1,
      2 * i + 3,
      2 * i + 2,
    ]).flat(),
  );
  flight.computeVertexNormals();
  paint(auger, flight, safety);
  weld(auger);
  weld(wall);
  cylinder(p, ivory, 3.59, 5.45, -0.35, 0.46, 0.95);
  pipe(p, zinc, 0.1, [3.59, 5.03, -0.35], [3.59, 4.28, 0.97]);
  hopper(p, 4.56, 5.32, 1.63, 2.84, 1.19, 2.19, 0x59748c);
  box(p, ivory, 4.56, 5.984, 1.62, 2.9, 0.18, 2.29);
  for (const dx of [-1.22, 1.22]) rod(p, safety, [4.56 + dx, 5.87, 2.77], [4.56 + dx, 6.29, 2.77], 0.052);
  const screw = stream(p, [1.7, 1.55, z], [3.57, 5.94, -0.35], ivory, 0.065, 35, 0.25, 0.075);
  const rotation = new T.Quaternion();
  const alignment = auger.quaternion.clone();
  const up = new T.Vector3(0, 1, 0);
  const fall = stream(p, [4.55, 4.83, 1.6], [4.55, 3.94, 1.6], stone, 0.095, 48, 1.13, 0.37);
  const door = group(p);
  box(door, ink, 4.55, 4.61, 1.62, 1.12, 0.11, 0.88);
  return (time: number) => {
    const { charging, weighLevel } = plantCycle(time);
    door.position.x = -1.05 * charging;
    fall(time, charging);
    const fillTime = Math.max(0, Math.min(4, plantCycle(time).phase - 4));
    auger.quaternion.copy(alignment).multiply(rotation.setFromAxisAngle(up, -6 * Math.PI * fillTime));
    screw(fillTime, fillTime > 0 && weighLevel < 1 ? 1 : 0);
  };
}

export function binder(p: T.Group, covers: T.Group[]) {
  const wall = group(p);
  covers.push(wall);
  for (const x of [7.71, 9.68]) {
    const z = -2.15;
    cylinder(p, ink, x, 0.18, z, 0.96, 0.29);
    for (const [part, angle] of [
      [p, Math.PI],
      [wall, 0],
    ] as const) {
      const shell = paint(
        part,
        new T.CylinderGeometry(0.91, 0.91, 4.18, 20, 1, true, angle, Math.PI),
        sea,
        x,
        2.34,
        z,
      );
      shell.material.side = T.DoubleSide;
    }
    cylinder(p, 0x302a31, x, 1.52, z, 0.834, 2.44);
    cylinder(p, ivory, x, 4.56, z, 0.19, 0.26, 0.95);
    for (const y of [0.39, 1.3, 2.31, 3.33, 4.4])
      cylinder(p, y === 3.33 ? ivory : zinc, x, y, z, 0.938, y === 3.33 ? 0.32 : 0.08);
    cylinder(p, ink, x, 4.73, z, 0.24, 0.16);
    ladder(p, x + 0.1, z + 0.94, 0, 4.83);
    pipe(p, safety, 0.073, [x, 0.66, z], [x, 0.66, -0.83], [8.65, 0.66, -0.83]);
  }
  weld(wall);
  box(p, ink, 8.65, 0.38, -0.83, 1, 0.45, 0.6, 0.06);
  cylinder(p, rustRed, 8.65, 0.63, -0.83, 0.23, 0.72).rotation.z = Math.PI / 2;
  pipe(
    p,
    safety,
    0.092,
    [8.65, 0.67, -0.83],
    [7.38, 0.67, -0.83],
    [7.38, 5.83, -0.83],
    [5.87, 5.83, -0.83],
    [5.87, 5.83, -0.29],
  );
  cylinder(p, sea, 5.87, 5.4, -0.29, 0.43, 0.98);
  pipe(p, safety, 0.078, [5.87, 5, -0.29], [5.87, 4.35, 0.92], [5.87, 4.35, 1.62], [3.36, 4.35, 1.62]);
  const jets = Array.from({ length: 7 }, (_, i) =>
    stream(p, [3.48 + i * 0.34, 4.29, 1.62], [3.48 + i * 0.34, 3.54, 1.62], 0x211c23, 0.045, 12, 1.8, 0.06),
  );
  return (time: number) => {
    const { injecting } = plantCycle(time);
    jets.forEach((j) => j(time, injecting));
  };
}
const rustRed = 0xd93722;

export function mixer(p: T.Group, covers: T.Group[]) {
  box(p, ink, 4.55, 3.07, 1.56, 2.96, 0.21, 2.21);
  box(p, cobalt, 4.55, 3.64, 0.52, 3.02, 1.28, 0.12);
  for (const x of [3.1, 6.01]) {
    box(p, cobalt, x, 3.66, 1.56, 0.12, 1.23, 2.19);
    for (const z of [1.12, 2.06]) cylinder(p, safety, x, 3.63, z, 0.28, 0.37).rotation.z = Math.PI / 2;
  }
  const face = group(p);
  box(face, cobalt, 4.55, 3.69, 2.64, 2.88, 1.21, 0.12);
  for (let j = 0; j < 9; j++) box(face, 0x4b95d9, 3.26 + j * 0.32, 3.67, 2.74, 0.061, 1.14, 0.08);
  covers.push(face);
  weld(face);
  const shafts = [1.11, 2.06].map((z, i) => {
    const axle = group(p, 4.55, 3.63, z);
    cylinder(axle, zinc, 0, 0, 0, 0.081, 2.94).rotation.z = Math.PI / 2;
    for (let k = 0; k < 7; k++) {
      const blade = group(axle, -1.22 + k * 0.38 + i * 0.1, 0, 0);
      blade.rotation.x = k * 1.63 + i;
      box(blade, steel, 0, 0, 0, 0.078, 0.75, 0.084);
      for (const s of [-1, 1]) box(blade, safety, 0, s * 0.377, 0, 0.23, 0.089, 0.15).rotation.y = 0.45 * s;
      weld(blade);
    }
    return axle;
  });
  const contents = box(group(p), stone, 4.55, 3.16, 1.58, 2.72, 0.58, 1.98, 0.08);
  const raw = new T.Color(stone),
    coated = new T.Color(0x282532);
  const gate = group(p);
  box(gate, safety, 4.55, 2.85, 1.56, 1.55, 0.14, 1.35);
  const fall = stream(p, [4.55, 2.78, 1.61], [4.55, 1.4, 1.61], 0x262533, 0.11, 88, 0.95, 0.52);
  return (time: number) => {
    const cycle = plantCycle(time);
    shafts[0].rotation.x = 3 * time;
    shafts[1].rotation.x = -3 * time;
    contents.scale.y = Math.max(0.001, cycle.mixLevel);
    contents.position.y = 3.16 + 0.29 * cycle.mixLevel;
    contents.material.color.lerpColors(raw, coated, cycle.coating);
    gate.position.x = 1.2 * cycle.discharge;
    fall(time, cycle.discharge);
  };
}

export function loadout(p: T.Group) {
  const rig = group(p, 5.17, 0.041, 1.6);
  const vehicle = truck(rig);
  rig.scale.setScalar(0.78);
  vehicle.pose(1, 0);
  const pile = paint(group(vehicle.bed), new T.DodecahedronGeometry(1, 1), 0x2a2a35, 1.45, 0.3, 0);
  // Rigid chassis pieces share buffers, while the truck bed remains independent.
  vehicle.frame.traverse((o) => {
    if (o instanceof T.Group && o !== pile.parent) weld(o);
  });
  return (time: number) => {
    const fill = plantCycle(time).load;
    pile.scale.set(1.43, 0.42 + fill * 0.31, 0.89);
    pile.position.y = 0.4 + fill * 0.33;
  };
}
