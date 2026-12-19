import * as T from 'three';
import { ease, oven } from '../../lib/soil_lab/experiments';
import { assembly, component, Kit, type Rig } from './kit';

export function ovenRig(k: Kit, root: T.Group): Rig {
  const pins: T.Object3D[] = [];
  const cabinet = component(root, pins, -0.721, 1.029, 0.364);
  const control = component(root, pins, -0.626, 0.19, 0.378);
  const tin = component(root, pins, 0.075, 0.096, 0.15);
  const scale = component(root, pins, 0.67, 0.127, 0.678);
  const lid = component(root, pins, 0, 0.057, 0);
  const x = -0.365;
  k.shadow(cabinet, 1.94, 1.66, x, -0.05);
  for (const dx of [-0.447, 0.447]) for (const z of [-0.453, 0.261]) k.cyl(cabinet, k.rubber, 0.062, 0.10, x + dx, 0.052, z);
  k.box(cabinet, k.ink, 1.157, 0.25, 0.072, x, 0.214, 0.329, 0.024);
  // Cutaway front of a drying oven. Shelves and container are visible through the door.
  const lining = new T.MeshPhongMaterial({color: 0x63767b});
  k.box(cabinet, lining, 0.914, 0.774, 0.043, x, 0.807, -0.406);
  for (let i = 0; i < 10; i++) k.box(cabinet, k.steel, 0.884, 0.017, 0.015, x, 0.533, -0.324 + 0.07 * i);
  for (const dx of [-0.52, 0.52]) {
    k.box(cabinet, k.shell, 0.139, 0.952, 0.94, x + dx, 0.804, -0.12, 0.018);
    k.box(cabinet, k.steel, 0.023, 0.828, 0.799, x + dx * 0.848, 0.814, -0.06);
  }
  k.box(cabinet, k.shell, 1.18, 0.157, 0.94, x, 1.268, -0.12, 0.021);
  k.box(cabinet, k.shell, 1.18, 0.341, 0.919, x, 0.244, -0.13, 0.019);
  k.box(cabinet, k.shell, 1.168, 0.943, 0.158, x, 0.812, -0.503);
  const door = assembly(cabinet, x - 0.516, 0.804, 0.372);
  for (const dx of [0.061, 0.971]) k.box(door, k.enamel, 0.115, 0.854, 0.062, dx, 0, 0, 0.017);
  for (const dy of [-0.385, 0.385]) k.box(door, k.enamel, 0.862, 0.097, 0.062, 0.516, dy, 0, 0.014);
  k.box(door, k.glass, 0.832, 0.69, 0.018, 0.516, 0, 0);
  k.box(door, k.ink, 0.077, 0.408, 0.113, 0.96, 0, 0.083, 0.019);
  k.print(door, 'DRYING OVEN', 0.44, 0.068, 0.516, 0.38, 0.033);
  for (const dx of [0.199, 0.381]) k.cyl(control, k.steel, 0.062, 0.065, x + dx, 0.214, 0.376).rotation.x = Math.PI / 2;
  const screen = k.display(control, 0.435, -0.56, 0.213, 0.373);
  const weigh = k.balance(scale, 0.683, 0.34);
  k.ring(tin, k.steel, 0.206, 0.137, 0, 0.071, 0);
  k.cyl(tin, k.darkSteel, 0.202, 0.011, 0, 0.006, 0);
  const material = k.clay.clone();
  const soil = k.cyl(tin, material, 0.188, 0.113, 0, 0.064, 0);
  const grains = k.soil(tin, material, 0.16, 0.119);
  k.cyl(lid, k.steel, 0.212, 0.02, 0, 0.012, 0);
  k.cyl(lid, k.rubber, 0.032, 0.046, 0, 0.04, 0);
  return { root, pins, pose(r, p) {
    const data = oven(r.option);
    const step = r.step;
    const heating = step === 2, cooling = step === 3;
    const inside = heating ? ease(p, 0.09, 0.345) : cooling ? 1 - ease(p, 0.19, 0.59) : 0;
    door.rotation.y = -1.65 * (heating ? ease(p, 0, 0.11) - ease(p, 0.34, 0.46)
      : cooling ? ease(p, 0, 0.20) - ease(p, 0.58, 0.88) : 0);
    const trajectory = Math.sin(Math.PI * inside);
    tin.position.set(0.683 - 1.048 * ease(inside, 0.11, 0.69), 0.271 + 0.277 * inside + 0.19 * trajectory,
      0.32 - 0.32 * inside + 0.65 * trajectory);
    const covering = cooling ? ease(p, 0.55, 0.77) - ease(p, 0.85, 1) : 0;
    lid.position.set(0.689, 0.011 + 0.403 * covering + 0.27 * Math.sin(Math.PI * covering), -0.411 + 0.731 * covering);
    const dry = heating ? ease(p, 0.46, 0.97) : step > 2 ? 1 : 0;
    material.color.set(0x774425).lerp(new T.Color(0xd19a5e), dry);
    lining.emissive.set(0xff6327).multiplyScalar(heating ? 0.9 * dry : cooling ? 0.9 * (1 - ease(p)) : 0);
    const fill = step === 1 ? ease(p) : step > 1 ? 1 : 0;
    soil.visible = grains.visible = fill > 0;
    soil.scale.y = 0.113 * fill;
    soil.position.y = soil.scale.y / 2 + 0.01;
    grains.position.y = soil.scale.y + 0.008;
    grains.scale.y = 0.31 * fill;
    screen((heating ? Math.round(25 + 85 * ease(p, 0.39, 0.54)) : cooling ? 110 : 25) + ' °C');
    const grams = data.tare + (data.wet - data.tare) * fill - data.water * dry;
    weigh(inside > 0.001 ? '0.0 g' : step === 0 && p < 0.65 || covering > 0 ? '---' : grams.toFixed(1) + ' g');
  }};
}
