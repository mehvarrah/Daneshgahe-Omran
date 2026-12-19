import * as T from 'three';
import { backPressure, directShear, stage, triaxial } from '../../lib/soil_lab/advanced';
import { ease } from '../../lib/soil_lab/experiments';
import { assembly, component, Kit, type Rig } from './kit';
import { dial, pipe, platform } from './instruments';

export function shearRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const box = component(root, pins, -0.29, 0.78, 0.32);
  const load = component(root, pins, 0.12, 1.26, 0.14);
  const drive = component(root, pins, -0.787, 0.56, 0.18);
  const sensor = component(root, pins, 0.763, 0.86, 0.217);
  const plane = component(root, pins, 0.16, 0.621, 0.35);
  const screen = platform(k, drive, 'DIRECT SHEAR');
  for (const x of [-0.52, 0.52]) {
    k.cyl(load, k.steel, 0.032, 1.185, x, 0.869, -0.294);
    k.cyl(load, k.brass, 0.067, 0.069, x, 1.462, -0.294, 1, 6);
    k.box(load, k.darkSteel, 0.13, 0.068, 0.12, x, 0.316, -0.294);
  }
  k.box(load, k.enamel, 1.29, 0.112, 0.237, 0, 1.378, -0.294, 0.024);
  k.box(load, k.enamel, 0.281, 0.112, 0.506, 0, 1.378, -0.105, 0.02);
  k.cyl(load, k.darkSteel, 0.113, 0.275, 0, 1.39, 0);
  const spindle = assembly(load);
  k.cyl(spindle, k.steel, 0.052, 0.406, 0, 1.16, 0);
  k.box(spindle, k.steel, 0.6, 0.067, 0.57, 0, 0.916, 0, 0.01);
  k.cyl(spindle, k.brass, 0.097, 0.045, 0, 0.97, 0);
  const wheel = assembly(load, 0, 1.56, 0);
  k.cyl(wheel, k.gold, 0.24, 0.055, 0, 0, 0, 1, 12);
  k.cyl(wheel, k.rubber, 0.034, 0.135, -0.18, 0.081, 0);
  for (const z of [-0.235, 0.235]) {
    k.box(drive, k.steel, 1.44, 0.082, 0.095, 0.06, 0.326, z, 0.015);
  }
  const moving = assembly(box);
  k.box(moving, k.darkSteel, 0.887, 0.085, 0.766, 0, 0.411, 0, 0.014);
  const halves = [moving, box].map((part, i) => {
    const y = 0.543 + 0.197 * i;
    const frame = assembly(part, 0, y, 0);
    k.box(frame, k.brass, 0.728, 0.176, 0.067, 0, 0, -0.32);
    for (const side of [-1, 1]) {
      k.box(frame, k.brass, 0.073, 0.176, 0.68, side * 0.331, 0, 0, 0.01);
      k.box(frame, k.gold, 0.13, 0.174, 0.051, side * 0.303, 0, 0.326);
      k.cyl(frame, k.steel, 0.024, 0.07, side * 0.296, 0, 0.326, 1, 6).rotation.x = Math.PI / 2;
    }
    const soil = k.box(frame, k.loam, 0.584, 0.189, 0.59, 0, 0, 0);
    // A vertical white tracer splits at the imposed shear plane.
    const line = k.box(frame, 0xffe7a5, 0.018, 0.188, 0.008, 0, 0, 0.299);
    return { soil, line };
  });
  k.box(spindle, k.basalt, 0.6, 0.052, 0.593, 0, 0.856, 0);
  for (let i = 0; i < 8; i++) k.box(plane, 0xf34c21, 0.042, 0.012, 0.008, -0.23 + 0.065 * i, 0.641, 0.31);
  const locks = assembly(plane);
  for (const x of [-0.332, 0.332]) {
    k.cyl(locks, k.steel, 0.018, 0.34, x, 0.72, 0.181);
    k.cyl(locks, 0xe75a28, 0.036, 0.046, x, 0.901, 0.181, 1, 6);
  }
  k.box(drive, k.enamel, 0.298, 0.344, 0.386, -0.821, 0.511, 0, 0.043);
  const screw = assembly(drive, -0.64, 0.521, 0);
  k.cyl(screw, k.darkSteel, 0.041, 0.536, 0, 0, 0).rotation.z = Math.PI / 2;
  for (let j = 0; j < 17; j++) k.cyl(screw, k.steel, 0.053, 0.011, -0.212 + 0.029 * j, 0, 0).rotation.z = 1.45;
  k.box(sensor, k.darkSteel, 0.136, 0.51, 0.241, 0.858, 0.537, 0, 0.015);
  k.cyl(sensor, k.steel, 0.042, 0.464, 0.597, 0.742, 0).rotation.z = Math.PI / 2;
  k.cyl(sensor, k.enamel, 0.101, 0.217, 0.611, 0.742, 0).rotation.z = Math.PI / 2;
  k.cyl(sensor, k.steel, 0.02, 0.275, 0.64, 0.907, 0);
  const gauge = dial(k, sensor, [0.64, 1.132, 0.066], 0.189, 500, 'N');
  return { root, pins, pose(r, p) {
    const seat = ease(stage(r.step, p, 0));
    const clamp = ease(stage(r.step, p, 1));
    const unlock = ease(stage(r.step, p, 2));
    const a = directShear(r.option, stage(r.step, p, 3));
    halves.forEach(({ soil, line }) => {
      line.position.y = soil.position.y = 0.2 * (1 - seat);
      line.visible = soil.visible = seat > 0;
    });
    spindle.position.y = (1 - clamp) * 0.201;
    wheel.rotation.y = clamp * Math.PI * 4;
    locks.position.y = unlock * 0.55;
    locks.visible = unlock < 0.99;
    moving.position.x = a.displacement * 0.033;
    screw.position.x = -0.64 + moving.position.x;
    screw.rotation.x = a.displacement * 5;
    gauge(a.force);
    screen(r.step < 3 ? (a.normal * clamp).toFixed(0) + ' kPa' : a.force.toFixed(1) + ' N');
  }};
}

export function triaxialRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const frame = assembly(root, -0.303);
  const sample = component(frame, pins, 0, 0.742, 0.231);
  const chamber = component(frame, pins, -0.418, 1.026, 0.085);
  const piston = component(frame, pins, 0.118, 1.51, 0.14);
  const drain = component(root, pins, 0.636, 0.56, 0.334);
  const pressure = component(root, pins, 0.752, 1.026, 0.205);
  const screen = platform(k, chamber, 'TRIAXIAL   CD');
  k.cyl(chamber, k.darkSteel, 0.46, 0.11, 0, 0.339, 0);
  k.cyl(chamber, k.glass, 0.421, 0.962, 0, 0.869, 0);
  const water = k.cyl(chamber, k.water.clone(), 0.41, 1, 0, 0.388, 0);
  water.material.opacity = 0.18;
  for (const x of [-0.447, 0.447]) {
    k.cyl(chamber, k.steel, 0.019, 1.04, x, 0.85, -0.11);
    k.cyl(chamber, k.brass, 0.044, 0.06, x, 1.435, -0.11, 1, 6);
  }
  k.cyl(chamber, k.enamel, 0.48, 0.091, 0, 1.363, 0);
  k.cyl(chamber, k.steel, 0.474, 0.019, 0, 1.31, 0);
  k.cyl(chamber, k.gold, 0.117, 0.072, 0, 1.436, 0);
  k.cyl(sample, k.basalt, 0.194, 0.045, 0, 0.417, 0);
  const geom = new T.CylinderGeometry(1, 1, 1, 56, 28);
  const coords = geom.getAttribute('position');
  const initial = coords.array.slice();
  const specimen = k.mesh(sample, geom, k.sand, 0, 0, 0);
  const ram = assembly(piston);
  k.cyl(ram, k.basalt, 0.19, 0.042, 0, 0.02, 0);
  k.cyl(ram, k.steel, 0.218, 0.058, 0, 0.066, 0);
  k.cyl(ram, k.darkSteel, 0.153, 0.055, 0, 0.121, 0, 0.49);
  k.cyl(ram, k.steel, 0.055, 0.58, 0, 0.413, 0);
  k.cyl(ram, k.ink, 0.132, 0.14, 0, 0.739, 0);
  k.cyl(ram, k.gold, 0.134, 0.033, 0, 0.685, 0);
  for (const y of [0.453, 0.478]) k.cyl(sample, k.rubber, 0.186, 0.017, 0, y, 0);
  for (const y of [-0.014, -0.039]) k.cyl(ram, k.rubber, 0.186, 0.017, 0, y, 0);
  k.box(pressure, k.shell, 0.638, 0.845, 0.463, 0.646, 0.713, -0.116, 0.044);
  const gauge = dial(k, pressure, [0.649, 0.913, 0.179], 0.194, 400, 'kPa');
  const valve = assembly(drain, 0.65, 0.503, 0.196);
  k.cyl(valve, k.brass, 0.075, 0.153, 0, 0, -0.01).rotation.x = Math.PI / 2;
  k.box(valve, 0xe65331, 0.221, 0.05, 0.041, 0, 0, 0.074, 0.013);
  pipe(k, drain, [[-0.1, 0.343, 0.364], [0.16, 0.363, 0.492], [0.43, 0.375, 0.454], [0.65, 0.503, 0.185]]);
  pipe(k, pressure, [[0.033, 1.373, -0.18], [0.304, 1.49, -0.29], [0.641, 1.333, -0.216], [0.641, 1.114, -0.109]]);
  return { root, pins, pose(r, p) {
    const mount = ease(stage(r.step, p, 0));
    const saturation = ease(stage(r.step, p, 1));
    const consolidation = ease(stage(r.step, p, 2));
    const a = triaxial(r.option, stage(r.step, p, 3));
    const height = 0.72 * (1 - a.strain) + 0.022 * (1 - consolidation);
    // Parabolic extra cross-sectional area integrates to the corrected mean area.
    const ratio = a.area / (Math.PI * 625);
    for (let i = 0; i < coords.count; i++) {
      const y = initial[3 * i + 1];
      const radius = 0.18 * Math.sqrt(1 + 1.5 * (ratio - 1) * (1 - 4 * y * y));
      coords.setXYZ(i, radius * initial[3 * i], height * y, radius * initial[3 * i + 2]);
    }
    coords.needsUpdate = true;
    geom.computeVertexNormals();
    specimen.position.y = 0.44 + height / 2;
    ram.position.y = 0.44 + height + 0.049 * (1 - mount);
    water.visible = saturation > 0;
    water.scale.y = Math.max(0.001, 0.915 * saturation);
    water.position.y = 0.392 + water.scale.y / 2;
    valve.rotation.z = Math.PI / 2 * (1 - saturation);
    gauge((backPressure + 10) * saturation + (a.minor - 10) * consolidation);
    screen(r.step < 3 ? (backPressure * saturation).toFixed(0) + ' kPa' : a.q.toFixed(1) + ' kPa');
  }};
}
