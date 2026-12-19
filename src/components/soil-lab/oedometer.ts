import * as T from 'three';
import { ease, loadReading } from '../../lib/soil_lab/experiments';
import { assembly, component, Kit, type Rig } from './kit';

export function oedometerRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const frame = assembly(root, -0.07);
  const cell = component(frame, pins, -0.31, 0.53, 0.221);
  const stones = component(frame, pins, 0.15, 0.32, 0.25);
  const cap = component(frame, pins, 0.265, 0.04, 0.14);
  const gauge = component(frame, pins, 0.207, 1.486, 0.165);
  const weights = component(frame, pins, 0.74, 0.647, 0.097);
  const bath = component(frame, pins, -0.464, 0.718, 0.076);
  k.shadow(frame, 2.45, 1.67);
  k.box(frame, k.ink, 1.88, 0.145, 1.05, 0.061, 0.09, 0, 0.046);
  k.box(frame, k.enamel, 1.89, 0.065, 1.046, 0.06, 0.178, 0, 0.016);
  k.print(frame, 'OEDOMETER', 0.418, 0.09, -0.523, 0.092, 0.531);
  const screen = k.display(frame, 0.417, 0.55, 0.094, 0.532);
  for (const x of [-0.584, 0.584]) {
    k.cyl(frame, k.steel, 0.041, 1.435, x, 0.926, -0.14);
    for (const y of [0.252, 1.586]) k.cyl(frame, k.darkSteel, 0.079, 0.082, x, y, -0.14, 1, 6);
  }
  k.box(frame, k.enamel, 1.36, 0.111, 0.251, 0, 1.49, -0.14, 0.025);
  k.cyl(frame, k.steel, 0.468, 0.081, 0, 0.251, 0);
  k.ring(bath, k.glass, 0.472, 0.431, 0, 0.508, 0, 0.029, 1.56);
  k.ring(bath, k.steel, 0.478, 0.017, 0, 0.723, 0, 0.028, 1.56);
  const water = k.ring(bath, k.water, 0.441, 0.392, 0, 0.49, 0, 0.069, 1.56);
  k.ring(cell, k.brass, 0.371, 0.376, 0, 0.498, 0, 0.033, 1.36);
  const soil = k.cyl(cell, k.clay, 0.337, 1, 0, 0.49, 0);
  const bottom = k.cyl(stones, k.basalt, 0.332, 0.057, 0, 0.323, 0);
  const upper = k.cyl(stones, k.basalt, 0.332, 0.052, 0, 0.663, 0);
  // Upper porous disk and pressure cap travel together. The sidewall constrains radial strain.
  k.cyl(cap, k.steel, 0.332, 0.075, 0, 0.0375, 0);
  k.cyl(cap, k.darkSteel, 0.248, 0.094, 0, 0.117, 0, 0.38);
  k.cyl(cap, k.steel, 0.042, 0.419, 0, 0.329, 0);
  k.box(cap, k.ink, 1.578, 0.068, 0.181, 0.132, 0.296, -0.04, 0.023);
  k.cyl(weights, k.steel, 0.016, 0.631, 0.833, 0.668, -0.04);
  k.cyl(weights, k.darkSteel, 0.189, 0.036, 0.833, 0.352, -0.04);
  const plates = Array.from({length: 5}, (_, i) =>
    k.cyl(weights, i % 2 ? k.gold : k.brass, 0.172, 0.061, 0.833, 0.405 + i * 0.063, -0.04));
  k.cyl(gauge, k.steel, 0.024, 0.238, 0, 1.264, 0.017);
  k.cyl(gauge, k.rubber, 0.267, 0.143, 0, 1.52, 0.028).rotation.x = Math.PI / 2;
  k.cyl(gauge, k.steel, 0.252, 0.024, 0, 1.52, 0.106).rotation.x = Math.PI / 2;
  const tickMap = k.texture(512, 512, c => {
    c.fillStyle = '#fffbed'; c.fillRect(0, 0, 512, 512);
    c.translate(256, 256);
    c.fillStyle = '#152c37'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 33px sans-serif';
    for (let i = 0; i < 100; i++) {
      const t = i * 2 * Math.PI / 100;
      c.save(); c.rotate(t); c.fillRect(-2, -242, i % 5 ? 2 : 5, i % 5 ? 17 : 32); c.restore();
      if (!(i % 10)) c.fillText(String(i), Math.sin(t) * 178, -Math.cos(t) * 178);
    }
    c.font = '26px sans-serif'; c.fillText('0.01 mm', 0, 94);
  });
  const dial = k.mesh(gauge, new T.CircleGeometry(0.232, 64), new T.MeshBasicMaterial({ map: tickMap }), 0, 1.52, 0.124);
  const needle = assembly(dial, 0, 0, 0.009);
  k.box(needle, 0xd13826, 0.009, 0.247, 0.009, 0, 0.082, 0);
  k.cyl(needle, k.ink, 0.021, 0.018, 0, 0, 0.01).rotation.x = Math.PI / 2;
  const droplets = Array.from({length: 12}, () => k.cyl(bath, 0x55cbed, 0.012, 0.031, 0, 0, 0, 0.4, 8));
  return { root, pins, pose(r, p) {
    const reading = loadReading(r, p);
    const seat = r.step === 0 ? ease(p, 0.1, 0.83) : 1;
    const deflection = 0.045 * reading.settlement;
    const level = 0.637 - deflection;
    soil.scale.y = level - 0.351;
    soil.position.y = 0.351 + soil.scale.y / 2;
    upper.position.y = level + 0.026 + 0.096 * (1 - seat);
    bottom.material = k.material(r.option === 1 ? k.steel : k.basalt);
    cap.position.y = upper.position.y + 0.026;
    weights.position.y = cap.position.y - 0.689;
    water.scale.y = Math.max(0.001, seat);
    water.position.y = 0.293 + 0.196 * seat;
    needle.rotation.z = -(reading.settlement + (r.step === 0 ? 0.08 : r.step === 1 ? 0.08 * (1 - ease(p)) : 0)) * 2 * Math.PI;
    plates.forEach((v, i) => {
      v.visible = i <= reading.load;
      const adding = r.step >= 2 && r.step < 6 && p > 0 && i === reading.load;
      v.position.y = 0.405 + i * 0.063 + (adding ? 0.28 * (1 - ease(p, 0, 0.12)) : 0);
    });
    screen(r.step < 2 ? 'ZERO' : reading.settlement.toFixed(2) + ' mm');
    droplets.forEach((v, i) => {
      const down = i % 2 === 0;
      const t = (i / 12 + p * 6) % 1;
      v.visible = r.step >= 2 && p > 0.12 && reading.u < 0.996 && (!down || !r.option);
      v.position.set((i % 6 - 2.5) * 0.068, down ? 0.40 - 0.10 * t : level - 0.055 + 0.102 * t, 0.356);
    });
  }};
}
