import * as T from 'three';
import { ease, gradation, grainDrop, ramp, sampleMass, sieves, type Run } from '../../lib/soil_lab/experiments';
import { assembly, component, Kit, random, type Rig } from './kit';

function wovenScreen(k: Kit, parent: T.Object3D, density: number) {
  // A deliberately enlarged weave. The inspection diagram carries the actual clear dimension.
  const grid = new T.InstancedMesh(k.geometry('wire', () => new T.BoxGeometry()), k.steel, 4 * density - 2);
  const matrix = new T.Object3D();
  let i = 0;
  for (const axis of [0, 1]) {
    for (let j = 1 - density; j < density; j++) {
      const d = 0.369 * j / density;
      const span = 2 * Math.sqrt(0.369 ** 2 - d ** 2);
      matrix.position.set(axis ? 0 : d, 0.0015 * axis, axis ? d : 0);
      matrix.scale.set(0.09 / density, 0.002, span);
      matrix.rotation.y = axis * Math.PI / 2;
      matrix.updateMatrix();
      grid.setMatrixAt(i++, matrix.matrix);
    }
  }
  parent.add(grid);
}

export function sieveRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const shaker = assembly(root, -0.32, 0, 0);
  const moving = assembly(shaker);
  const mesh = component(moving, pins, 0, 0.914, 0.02);
  const rim = component(moving, pins, -0.235, 0.69, 0.315);
  const pan = component(moving, pins, 0.11, 0.303, 0.377);
  const scale = component(root, pins, 0.862, 0.137, 0.64);
  const base = component(shaker, pins, -0.30, 0.124, 0.51);
  const cover = component(root, pins, -0.293, 0.083, -0.05);
  k.shadow(shaker, 1.65, 1.58);
  for (const x of [-0.39, 0.39]) for (const z of [-0.35, 0.35]) k.cyl(base, k.rubber, 0.066, 0.076, x, 0.038, z);
  k.box(base, k.ink, 1.08, 0.19, 1, 0, 0.143, 0, 0.048);
  k.box(base, k.enamel, 1.08, 0.07, 0.99, 0, 0.216, 0, 0.02);
  const timer = k.display(base, 0.38, 0, 0.138, 0.504);
  for (const x of [0.28, 0.402]) {
    k.cyl(base, x > 0.3 ? 0xff7848 : 0x7ce2ad, 0.041, 0.03, x, 0.132, 0.502).rotation.x = Math.PI / 2;
  }
  k.print(base, 'VIBRO', 0.205, 0.058, -0.35, 0.134, 0.51);
  for (const x of [-0.455, 0.455]) {
    k.cyl(base, k.steel, 0.018, 1.04, x, 0.743, -0.10);
    k.cyl(base, k.darkSteel, 0.036, 0.061, x, 1.24, -0.10, 1, 8);
  }
  k.cyl(pan, k.brass, 0.386, 0.125, 0, 0.315, 0);
  k.cyl(pan, k.gold, 0.398, 0.02, 0, 0.373, 0);
  k.print(pan, 'PAN', 0.14, 0.06, 0, 0.316, 0.39);
  const trays = sieves.slice(0, -1).map((s, i) => {
    const y = 0.375 + (3 - i) * 0.166;
    const g = assembly(rim, 0, y, 0);
    k.ring(g, k.brass, 0.383, 0.158, 0, 0.082, 0);
    k.ring(g, k.gold, 0.397, 0.022, 0, 0.156, 0, 0.029);
    k.ring(g, k.darkSteel, 0.384, 0.008, 0, 0.016, 0);
    k.box(g, k.ink, 0.286, 0.089, 0.03, 0, 0.085, 0.373, 0.008);
    k.print(g, s.no + '   ' + s.mm + ' mm', 0.267, 0.078, 0, 0.085, 0.389);
    const floor = assembly(i ? g : mesh, 0, i ? 0.034 : y + 0.034, 0);
    wovenScreen(k, floor, 9 + i * 5);
    const grains = k.soil(g, i < 2 ? k.loam : k.sand, 0.32, 0.037);
    return { g, grains, y };
  });
  const fine = k.soil(pan, k.clay, 0.265, 0.38);
  k.cyl(cover, k.brass, 0.404, 0.036, 0, 0.025, 0);
  k.cyl(cover, k.gold, 0.38, 0.055, 0, 0.069, 0, 0.58);
  k.cyl(cover, k.ink, 0.067, 0.071, 0, 0.124, 0);
  k.box(cover, k.darkSteel, 0.953, 0.05, 0.082, 0, 0.098, -0.10, 0.01);
  const screen = k.balance(scale, 0.65, 0.285);
  const bowl = assembly(scale);
  k.cyl(bowl, k.steel, 0.156, 0.089, 0, 0.046, 0, 1.5);
  k.ring(bowl, k.steel, 0.241, 0.05, 0, 0.106, 0);
  const stock = k.soil(bowl, k.sand, 0.215, 0.092, 204);
  const stream = new T.InstancedMesh(k.geometry('grain', () => new T.IcosahedronGeometry(1)), k.sand, 210);
  stream.frustumCulled = false;
  root.add(stream);
  const grain = new T.Object3D();
  function pose(r: Run, p: number) {
    const step = r.step;
    const pouring = step === 1;
    const shake = step === 2 ? p : 0;
    const poured = step >= 2 ? 1 : pouring ? ease(p, 0.39, 0.76) : 0;
    const weighed = step - 3;
    const rows = gradation(r.option);
    const lift = pouring ? ease(p, 0, 0.32) - ease(p, 0.78, 1) : 0;
    bowl.position.set(0.65 - lift * 0.613, 0.27 + lift * 1.19, 0.265 - lift * 0.215);
    bowl.rotation.z = pouring ? 1.52 * (ease(p, 0.24, 0.49) - ease(p, 0.7, 0.9)) : 0;
    const read = weighed > 0 ? rows[weighed - 1].mass : 0;
    const filling = weighed >= 0 && weighed < rows.length && p > 0;
    const amount = filling ? read * (1 - ease(p, 0, 0.22)) + rows[weighed].mass * ease(p, 0.28, 0.86) : read;
    const fraction = 1 - poured + amount / sampleMass;
    stock.visible = fraction > 0;
    stock.scale.setScalar(Math.cbrt(fraction));
    screen((step === 0 && p < 0.46 ? 'TARE' : Math.round(step < 2 && lift < 0.02 ? sampleMass * (1 - poured) : amount) + ' g'));
    const shaking = Math.sin(Math.PI * ramp(shake, 0.27, 0.85));
    moving.position.set(0.023 * shaking * Math.sin(128 * p), 0.012 * shaking * Math.sin(p * 155), 0);
    const lid = step === 2 ? ease(p, 0, 0.27) - ease(p, 0.85, 1) : 0;
    cover.position.set(0.625 - 0.945 * ease(lid, 0.33, 0.87), 0.012 + 1.03 * ease(lid, 0, 0.5)
      + 0.33 * Math.sin(Math.PI * lid) + moving.position.y, -0.54 + 0.54 * ease(lid, 0.3, 0.88));
    cover.position.x += moving.position.x;
    timer(shake > 0 ? Math.round(600 * ramp(shake, 0.27, 0.85)) + ' s' : '00:00');
    const spread = step >= 3 ? 1 : ease(shake, 0.9, 1);
    const sorted = step >= 3 ? 1 : ease(shake, 0.32, 0.82);
    trays.forEach(({ g, grains, y }, i) => {
      const dz = 0.087 * (4 - i) * spread;
      g.position.y = y + dz;
      if (i === 0) mesh.position.y = dz;
      const remaining = weighed > i ? 0 : weighed === i ? 1 - ease(p, 0.24, 0.86) : 1;
      const mass = ((i === 0 ? poured * (1 - sorted) : 0) + rows[i].mass / sampleMass * sorted) * remaining;
      grains.visible = mass > 0;
      grains.scale.setScalar(Math.cbrt(mass));
      grains.rotation.y = shaking * Math.sin(71 * p);
    });
    rim.position.y = spread * 0.20;
    mesh.position.y += rim.position.y;
    fine.visible = sorted > 0 && weighed <= 4;
    fine.scale.setScalar(Math.cbrt(sorted * rows[4].mass / sampleMass) * (weighed === 4 ? 1 - ease(p, 0.24, 0.86) : 1));
    stream.visible = pouring && p >= 0.38 && p < 0.8;
    if (stream.visible) {
      const rng = random(54);
      for (let i = 0; i < stream.count; i++) {
        const t = (p - 0.38 - rng() * 0.3) / 0.115;
        grain.position.set(-0.15 - 0.16 * t + (rng() - 0.5) * 0.104, 1.345 - 0.386 * t * t, (rng() - 0.5) * 0.156);
        grain.scale.setScalar(t < 0 || t > 1 ? 0 : 0.006 + rng() * 0.012);
        grain.updateMatrix(); stream.setMatrixAt(i, grain.matrix);
      }
      stream.instanceMatrix.needsUpdate = true;
    }
  }
  return { root, pins, pose };
}

// Separate magnified cutaway so a trial never changes the mass in the sieve stack.
export function meshDemo(k: Kit, root: T.Group) {
  const stage = assembly(root, -0.32, 1.99, 0.14);
  stage.userData.tool = 0;
  stage.visible = false;
  const scale = 0.188;
  const pitch = scale * 1.16;
  const wire = scale * 0.08;
  for (const axis of [0, 1]) {
    const row = assembly(stage);
    row.rotation.y = axis * Math.PI / 2;
    for (let i = -2; i < 2; i++) {
      const line = k.cyl(row, i === -1 || i === 0 ? k.gold : k.steel, wire, 0.96, (i + 0.5) * pitch, 0, 0, 1, 24);
      line.rotation.x = Math.PI / 2;
    }
    for (const side of [-1, 1]) {
      k.box(row, k.brass, 0.05, 0.06, 0.99, side * 0.47, 0, 0, 0.012);
    }
  }
  for (const x of [-0.465, 0.465]) for (const z of [-0.465, 0.465]) {
    k.cyl(stage, k.darkSteel, 0.014, 2 * scale, x, -scale, z);
  }
  k.box(stage, k.enamel, 0.99, 0.044, 0.99, 0, -scale * 2 - 0.022, 0, 0.014);
  const ball = k.mesh(stage, new T.SphereGeometry(1, 48, 36), k.clay, 0, 0, 0);
  return { stage, pose(diameter: number, opening: number, seconds: number) {
    const drop = grainDrop(diameter, opening, seconds);
    ball.scale.setScalar(scale * drop.radius);
    ball.position.y = scale * drop.y;
    ball.rotation.z = Math.min(1, seconds) * -0.72;
  }};
}
