import { solveFrame2D, type FrameModel } from './frame2d_engine';
import type { AnimationSceneId } from '../../contracts/calculator_modes';

export type Experiment = AnimationSceneId | 'load_path';

// Two pin-ended specimens, 20 × 60 mm, driven by equal opposing end displacements.
// First-mode small-slope approximation for a perfect column under end shortening.
const E = 200000; // MPa
const area = 20 * 60;
const length = 1000; // mm
export const criticalKN = (Math.PI ** 2 * E * ((60 * 20 ** 3) / 12)) / length ** 2 / 1000;
export const criticalMM = (criticalKN * 1000 * length) / (E * area);
export function axial(p: number) {
  const displacement = 1.2 * p;
  const tension = (E * area * displacement) / length / 1000;
  const compression = Math.min(tension, criticalKN);
  const amplitude = (2 / Math.PI) * Math.sqrt(length * Math.max(0, displacement - criticalMM));
  return { displacement, tension, compression, amplitude };
}

// Solve once per load position. Linear elasticity lets the animation scale this unit solution.
// Each segment is unloaded between nodes, so cubic Hermite interpolation is exact there.
export const span = 4;
export const maxLoad = 40; // kN
export function beamBasis(ratio: number) {
  const a = span * Math.min(1, Math.max(0.25, ratio));
  const stations = a === span ? [0, span] : [0, a, span];
  const model: FrameModel = {
    id: 'studio',
    titleFa: 'طره',
    titleEn: 'Cantilever',
    descFa: '',
    descEn: '',
    nodes: stations.map((x, i) => ({
      id: String(i),
      label: String(i),
      x,
      y: 0,
      support: i ? 'free' : 'fixed',
      fx_kN: 0,
      fy_kN: i === 1 ? -maxLoad : 0,
      mz_kNm: 0,
    })),
    members: stations
      .slice(1)
      .map((_, i) => ({
        id: 'm' + i,
        label: 'm' + i,
        startId: String(i),
        endId: String(i + 1),
        kind: 'frame',
        releaseStart: false,
        releaseEnd: false,
        E_GPa: 200,
        A_cm2: 60,
        I_cm4: 10000,
        pGrav_kN: 0,
        wGrav_kNm: 0,
        pRatio: 0.5,
      })),
  };
  const result = solveFrame2D(model);
  if (!result.ok) throw new Error(result.errorEn);
  const nodes = stations.map((_, i) => result.nodeResults[String(i)]);
  function field(x: number, slope: boolean) {
    const i = x > a ? 1 : 0;
    const h = stations[i + 1] - stations[i];
    const u = (x - stations[i]) / h;
    const d = nodes[i],
      f = nodes[i + 1];
    if (slope)
      return (
        ((6 * u - 6 * u * u) * (f.uy_mm - d.uy_mm)) / h +
        (1 - 4 * u + 3 * u * u) * d.theta_mrad +
        (3 * u * u - 2 * u) * f.theta_mrad
      );
    return (
      d.uy_mm +
      (3 * u * u - 2 * u ** 3) * (f.uy_mm - d.uy_mm) +
      h * (u * (1 - u) ** 2 * d.theta_mrad + u * u * (u - 1) * f.theta_mrad)
    );
  }
  return {
    a,
    moment: (x: number) => -nodes[0].ry_kN * Math.max(0, a - x),
    shear: (x: number) => (x < a ? nodes[0].ry_kN : 0),
    deflection: (x: number) => field(x, false),
    rotation: (x: number) => field(x, true),
  };
}
export type BeamBasis = ReturnType<typeof beamBasis>;

// Rectangle 200 × 400 mm. Positive sagging, y positive above the centroid.
export function section(p: number, moment: number, shear: number) {
  const M = moment * p,
    V = shear * p;
  return { M, V, sigma: (6 * M * 1e6) / (200 * 400 ** 2), tau: (1.5 * V * 1000) / (200 * 400) };
}

// Independent illustrative engineering curves. Strains are fractions, stresses MPa.
// Each test uses its own displacement schedule. No material failure criterion is inferred.
export function materials(p: number) {
  const steelStrain =
    p <= 0.2
      ? p * 0.00625
      : p <= 0.35
        ? 0.00125 + ((p - 0.2) * 0.0125) / 0.15
        : p <= 0.75
          ? 0.01375 + ((p - 0.35) * 0.10625) / 0.4
          : 0.12 + (p - 0.75) * 0.32;
  const steel =
    p <= 0.2
      ? E * steelStrain
      : p <= 0.35
        ? 250
        : p <= 0.75
          ? 250 + 160 * (1 - ((0.75 - p) / 0.4) ** 2)
          : 410 - 100 * ((p - 0.75) / 0.25) ** 2;
  const concreteStrain = 0.0035 * p;
  const r = concreteStrain / 0.002;
  const concrete = r < 1 ? 32 * r * (2 - r) : 32 - (19 * (r - 1)) / 0.75;
  return { steel, steelStrain, concrete, concreteStrain };
}

export interface StudioInput {
  scene: Experiment;
  beam: BeamBasis;
  moment: number;
  shear: number;
  mesh: boolean;
  speed: number;
  playing: boolean;
  progress: number;
}

export function advance(p: number, seconds: number, speed: number) {
  return Math.min(1, p + (seconds * speed) / 9);
}
