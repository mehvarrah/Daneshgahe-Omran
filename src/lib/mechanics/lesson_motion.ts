import { computeBeamEquilibrium } from './statics_diagram_math';
import type { NativeModuleSpec } from '../../data/module_specs';

export type Inputs = Record<string, number>;
export const limit = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(x, hi));
export function constrainInputs(spec: NativeModuleSpec, p: Inputs) {
  if (spec.diagram !== 'beam_diagrams') return p;
  // Match the allowable load position of the point-load exercise when L changes.
  return { ...p, a: limit(p.a, 1, p.L - 0.5) };
}
export function beamAt({ P, L, a }: Inputs, fraction: number) {
  const x = L * limit(fraction, 0, 1);
  const { Ay_kN: left, By_kN: right } = computeBeamEquilibrium(L, a, P, 0);
  // Positive sagging, V = dM/dx. At the point load return the right-hand limit.
  const shear = x < a ? left : -right;
  const moment = x < a ? left * x : right * (L - x);
  return { x, left, right, shear, moment, peak: left * a };
}
// The arc of the diameter on Mohr's circle turns through twice the physical angle.
// The second coordinate is tensor shear, including γ/2 for engineering strain.
export function rotatePlane(u: number, v: number, t: number, angle: number) {
  const c = (u + v) / 2,
    d = (u - v) / 2,
    r = Math.hypot(d, t);
  const x = d * Math.cos(2 * angle) + t * Math.sin(2 * angle);
  const y = t * Math.cos(2 * angle) - d * Math.sin(2 * angle);
  return { c, r, normal: c + x, shear: y, other: c - x };
}
export function pinAreas({ b, d, t }: Inputs, double: boolean) {
  return { gross: b * t, net: (b - d) * t, shear: ((double ? 2 : 1) * Math.PI * d * d) / 4, bearing: d * t };
}
export function advanceLesson(time: number, dt: number, speed: number, auto: boolean, last: boolean) {
  const next = time + (dt * speed) / 6;
  if (next < 1) return { time: next, advance: false, playing: true };
  if (auto && !last) return { time: 0, advance: true, playing: true };
  return { time: 1, advance: false, playing: false };
}

// Amplification is only for the drawing. Output values stay in degrees.
export const twistAngle = (degrees: number, phase: number) =>
  Math.min(1.45, ((degrees * Math.PI) / 180) * 18) * phase;

// Euler–Bernoulli deflection divided by its maximum, for a prismatic beam.
// The simply supported load is at midspan, the cantilever load at its tip.
export function deflectionShape(u: number, cantilever: boolean) {
  const z = Math.min(u, 1 - u);
  return cantilever ? (u * u * (3 - u)) / 2 : z * (3 - 4 * z * z);
}

// Keep the existing dedicated rigs for mechanisms that are more than a
// single axial bar, a uniform solid shaft or a pair of external gears.
export const hasSpecialRig = (key = '') => /m01_(03|04|09)_|m06_(04|06|07|11|15|20)_/.test(key);

export function gearMotion(ratio: number, phase: number) {
  const input = phase * 2 * Math.PI;
  return { input, output: -input / ratio, driver: 16, driven: Math.round(16 * ratio) };
}
// A schematic, common-pitch tooth outline. Half a tooth of offset on the
// driven wheel places a valley opposite the first pinion tooth.
export function gearOutline(teeth: number) {
  const pts: [number, number][] = [];
  for (let i = 0; i < teeth; i++) {
    for (const [offset, height] of [
      [-0.31, -2.4],
      [-0.14, 1.9],
      [0.14, 1.9],
      [0.31, -2.4],
    ]) {
      const angle = ((i + offset) * Math.PI * 2) / teeth,
        r = 1 + height / teeth;
      pts.push([Math.cos(angle) * r, Math.sin(angle) * r]);
    }
  }
  return pts;
}

// Drive visual scales with the same physical outputs as the exercise fields.
export function modelInputs(spec: NativeModuleSpec, p: Inputs): Inputs {
  const field = (id: string) => spec.fields.find((f) => f.id === id)!.compute(p);
  switch (spec.diagram) {
    case 'torsion_shaft':
      return { ...p, angle: field('phi_deg') };
    case 'beam_deflection':
      return { ...p, simple: field('defl_ss'), cant: field('defl_cant') };
    case 'beam_flexure':
    case 'transverse_shear':
      return { ...p, peak: field(spec.diagram === 'beam_flexure' ? 'sigma_bend' : 'tau_max') };
    default:
      return p;
  }
}
