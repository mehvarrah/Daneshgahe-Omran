import * as T from 'three';
import { assembly, component, Kit, random, type Rig } from '../soil-lab/kit';
import { dial, platform } from '../soil-lab/instruments';
import { ease } from '../../lib/soil_lab/experiments';
import { binders, marshall, mean, mixes, penetration, softening, stage } from '../../lib/asphalt_lab/experiments';

const teal = 0x087d84, amber = 0xffa32b, bitumen = 0x191922;

function specimen(k: Kit, parent: T.Group, radius: number) {
  const rng = random(74);
  const map = k.texture(384, 384, c => {
    c.fillStyle = '#24252b';
    c.fillRect(0, 0, 384, 384);
    for (let i = 0; i < 2800; i++) {
      const tone = 35 + rng() ** 2 * 120;
      c.fillStyle = 'rgb(' + tone + ',' + tone + ',' + (tone + 4) + ')';
      c.beginPath();
      c.ellipse(rng() * 384, rng() * 384, 1 + rng() * 7, 1 + rng() * 4, rng() * 3, 0, Math.PI * 2);
      c.fill();
    }
  });
  return k.cyl(parent, new T.MeshPhongMaterial({ map, shininess: 9 }), radius, radius * 1.25, 0, 0, 0);
}

function marshallRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const read = platform(k, root, 'MARSHALL');
  const frame = component(root, pins, -0.65, 1.3, 0);
  for (const x of [-0.66, 0.66]) {
    k.cyl(frame, k.steel, 0.062, 1.35, x, 0.96, 0);
    for (const y of [0.34, 1.52]) k.cyl(frame, k.darkSteel, 0.092, 0.1, x, y, 0);
    k.cyl(frame, k.steel, 0.078, 0.06, x, 1.72, 0, 1, 6);
  }
  k.box(frame, teal, 1.64, 0.16, 0.51, 0, 1.62, 0, 0.035);
  k.print(frame, '50.8 mm/min', 0.52, 0.09, 0, 1.62, 0.257);
  k.box(frame, teal, 1.07, 0.15, 0.65, 0, 0.36, 0, 0.025);
  k.cyl(frame, k.steel, 0.155, 0.21, 0, 1.47, 0);
  const mount = component(root, pins, -0.34, 0.74, 0.29);
  const head = assembly(mount);
  // The insertion rails hold the puck tangent to the lower head before loading.
  for (const x of [-0.14, 0.14]) {
    k.box(mount, k.steel, 0.046, 0.044, 0.47, x, 0.489, 0.466, 0.009);
    k.box(mount, k.darkSteel, 0.044, 0.19, 0.065, x, 0.38, 0.394);
  }
  for (const [group, sign] of [[mount, -1], [head, 1]] as const) {
    k.ring(group, k.steel, 0.396, 0.42, 0, 0.83, 0, 0.055, 3.5).rotation.x = sign * Math.PI / 2;
    k.box(group, k.darkSteel, 0.85, 0.059, 0.47, 0, 0.83 + sign * 0.377, 0, 0.012);
    for (const x of [-0.465, 0.465]) {
      k.box(group, amber, 0.15, 0.103, 0.35, x, 0.83 + sign * 0.151, 0, 0.012);
    }
  }
  for (const x of [-0.46, 0.46]) k.cyl(mount, k.steel, 0.03, 0.71, x, 0.84, 0);
  k.cyl(head, k.darkSteel, 0.091, 0.23, 0, 1.35, 0);
  const core = component(root, pins, 0, 0.85, 0.24);
  const disc = specimen(k, core, 0.34);
  disc.rotation.x = Math.PI / 2;
  const gauge = component(root, pins, 0.85, 1.26, 0.235);
  const load = dial(k, gauge, [0.66, 1.3, 0.21], 0.195, 16, 'kN');
  const flow = dial(k, gauge, [0.66, 0.64, 0.21], 0.16, 6, 'mm');
  return { root, pins, pose(r, p) {
    const inserted = ease(stage(r, p, 0));
    const seated = ease(stage(r, p, 1));
    const a = marshall(r.option, stage(r, p, 2));
    const travel = 0.68 * a.x / 101.6;
    head.position.y = 0.1 * (1 - seated) - travel;
    disc.position.set(0, 0.83 - travel / 2, 0.46 * (1 - inserted));
    disc.scale.z = 0.34 - travel / 2;
    disc.scale.x = 0.34 + travel / 5;
    load(a.force);
    flow(a.x);
    read(r.step === 3 ? a.peak.toFixed(1) + ' kN' : a.force.toFixed(2) + ' kN');
  }};
}

function densityRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const scale = component(root, pins, -0.82, 0.17, 0.29);
  const weigh = k.balance(scale, -0.56, 0);
  const bath = component(root, pins, 0.46, 0.55, 0.42);
  k.shadow(bath, 1.42, 1.4, 0.46);
  k.cyl(bath, teal, 0.47, 0.1, 0.46, 0.05, 0);
  k.ring(bath, k.glass, 0.44, 0.8, 0.46, 0.5, 0);
  k.ring(bath, k.steel, 0.45, 0.025, 0.46, 0.9, 0);
  k.cyl(bath, k.water, 0.42, 0.62, 0.46, 0.41, 0);
  const hook = component(root, pins, 0.69, 1.48, 0.14);
  k.cyl(hook, k.steel, 0.048, 1.63, 0.46, 0.82, -0.54);
  k.box(hook, teal, 0.58, 0.21, 0.76, 0.46, 1.59, -0.24, 0.035);
  const submerged = k.display(hook, 0.43, 0.46, 1.59, 0.142);
  const basket = assembly(hook, 0.46);
  k.cyl(basket, k.steel, 0.26, 0.025, 0, 0, 0);
  for (const x of [-0.25, 0.25]) k.cyl(basket, k.darkSteel, 0.009, 0.42, x, 0.21, 0);
  k.box(basket, k.steel, 0.52, 0.02, 0.02, 0, 0.42, 0);
  const wire = k.cyl(hook, k.darkSteel, 0.009, 1, 0.46, 1, 0);
  const core = component(root, pins, -0.56, 0.49, 0);
  const disc = specimen(k, core, 0.232);
  return { root, pins, pose(r, p) {
    const a = mixes[r.option];
    const u = stage(r, p, 1) - stage(r, p, 2);
    const across = ease(u, 0.26, 0.64);
    const lower = ease(u, 0.66, 1);
    basket.position.y = 0.95 - 0.66 * lower;
    wire.scale.y = 1.49 - basket.position.y - 0.42;
    wire.position.y = 1.49 - wire.scale.y / 2;
    disc.position.set(-0.56 + 1.02 * across, 0.415 + 0.693 * ease(u, 0, 0.29) - 0.66 * lower, 0);
    pins[3].position.copy(disc.position);
    weigh(u || stage(r, p, 0) < 0.7 ? '0 g' : (r.step === 3 ? a.ssd : a.dry) + ' g');
    submerged(lower === 1 ? a.submerged + ' g' : '0 g');
  }};
}

function penetrationRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const read = platform(k, root, 'PENETRATION');
  const cup = component(root, pins, -0.22, 0.56, 0.36);
  k.cyl(cup, k.steel, 0.46, 0.068, -0.16, 0.32, 0);
  k.ring(cup, k.glass, 0.44, 0.32, -0.16, 0.51, 0);
  k.cyl(cup, k.water, 0.422, 0.275, -0.16, 0.49, 0);
  k.cyl(cup, k.brass, 0.309, 0.233, -0.16, 0.47, 0);
  k.cyl(cup, bitumen, 0.294, 0.007, -0.16, 0.588, 0);
  const support = component(root, pins, 0.52, 1.1, 0);
  k.cyl(support, k.steel, 0.061, 1.36, 0.54, 0.96, 0);
  k.cyl(support, teal, 0.121, 0.14, 0.54, 0.35, 0);
  k.box(support, teal, 1.16, 0.16, 0.27, 0.13, 1.23, 0, 0.032);
  k.print(support, '100 g', 0.27, 0.086, 0.24, 1.23, 0.137);
  const shaft = component(root, pins, -0.16, 0.85, 0);
  const needle = assembly(shaft);
  k.cyl(needle, k.darkSteel, 0.013, 0.21, 0, 0.105, 0);
  k.cyl(needle, k.brass, 0.085, 0.14, 0, 0.26, 0);
  k.cyl(needle, k.steel, 0.033, 0.59, 0, 0.58, 0);
  k.cyl(needle, amber, 0.107, 0.084, 0, 0.89, 0);
  const meter = component(root, pins, 0.54, 1.46, 0.22);
  const dialValue = dial(k, meter, [0.54, 1.46, 0.23], 0.218, 120, 'dmm');
  return { root, pins, pose(r, p) {
    const a = penetration(r.option, stage(r, p, 2));
    const rise = ease(a.phase, 0.7, 0.82);
    const move = ease(a.phase, 0.82, 0.9);
    const lift = 0.14 * (rise - ease(a.phase, 0.9, 1));
    needle.position.set(-0.31 + 0.15 * (a.index + move), 0.592 + 0.22 * (1 - ease(stage(r, p, 1)))
      + lift - a.mm * 0.01 * (1 - rise), 0);
    dialValue(a.depth * (1 - rise));
    read(r.step < 2 ? (20 + stage(r, p, 0) * 5).toFixed(1) + ' °C'
      : (r.step === 3 ? mean(binders[r.option].dmm) : a.depth).toFixed(0) + ' dmm');
  }};
}

function softeningRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const read = platform(k, root, 'RING & BALL');
  const bath = component(root, pins, -0.46, 0.72, 0.28);
  k.cyl(bath, teal, 0.55, 0.068, 0, 0.32, 0);
  k.ring(bath, k.glass, 0.53, 1.02, 0, 0.865, 0);
  k.ring(bath, k.steel, 0.54, 0.024, 0, 1.38, 0);
  k.cyl(bath, k.water, 0.51, 0.91, 0, 0.81, 0);
  const holder = component(root, pins, -0.22, 0.96, 0.14);
  for (const x of [-0.41, 0.41]) k.cyl(holder, k.darkSteel, 0.018, 0.97, x, 0.94, 0);
  k.box(holder, teal, 0.94, 0.048, 0.11, 0, 1.41, -0.23);
  for (const x of [-0.41, 0.41]) k.box(holder, teal, 0.06, 0.048, 0.28, x, 1.41, -0.11);
  k.box(holder, k.steel, 0.86, 0.031, 0.36, 0, 0.48, 0);
  k.box(holder, k.steel, 0.84, 0.028, 0.072, 0, 0.955, -0.149);
  const pair = component(root, pins, 0.22, 1.11, 0.09);
  const balls = [-0.207, 0.207].map(x => {
    k.ring(holder, k.brass, 0.182, 0.106, x, 0.97, 0, 0.039);
    k.cyl(holder, bitumen, 0.145, 0.035, x, 1.005, 0);
    const ball = k.mesh(pair, k.geometry('ball', () => new T.SphereGeometry(0.089, 32, 20)), k.steel, x, 0, 0);
    // A cutaway through the descending binder keeps the steel ball visible.
    const film = k.mesh(pair, k.geometry('film', () => new T.CylinderGeometry(0.143, 0.081, 1, 36, 1, true,
      0.31 * Math.PI, 1.38 * Math.PI)), bitumen, x, 0, 0);
    return { ball, film };
  });
  const probe = component(root, pins, 0, 1.54, -0.17);
  k.cyl(probe, k.shell, 0.041, 1.15, 0, 1.15, -0.235);
  const red = k.cyl(probe, 0xe7462b, 0.014, 1, 0, 1, -0.194);
  for (let i = 0; i < 12; i++) k.box(probe, k.ink, 0.036, 0.007, 0.01, 0.023, 1.13 + i * 0.05, -0.198);
  return { root, pins, pose(r, p) {
    const a = softening(r.option, stage(r, p, 2), stage(r, p, 0));
    balls.forEach(({ ball, film }, i) => {
      const drop = 0.521 * a.drops[i];
      ball.position.y = 1.112 - drop + 0.18 * (1 - ease(stage(r, p, 1)));
      film.scale.y = 0.01 + drop;
      film.position.y = 1.022 - film.scale.y / 2;
    });
    red.scale.y = 0.45 + a.temperature * 0.01;
    red.position.y = 0.68 + red.scale.y / 2;
    read(a.temperature.toFixed(1) + ' °C');
  }};
}

export const models = { marshall: marshallRig, density: densityRig, penetration: penetrationRig, softening: softeningRig };
