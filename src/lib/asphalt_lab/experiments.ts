import { ramp, type Run } from '../soil_lab/experiments';
import { mixtureVoids } from './volumetrics';

export const stations = ['marshall', 'density', 'penetration', 'softening'] as const;
export type Station = typeof stations[number];

// Synthetic measurements for three HMA specimens and three independent binder samples.
// Standard-height specimens, no Marshall thickness correction. Masses in g, load in kN.
export const mixes = [
  { Pb: 4.5, dry: 1200, submerged: 688, ssd: 1204, Gmm: 2.52, peak: 9.8, flow: 2.4 },
  { Pb: 5, dry: 1200, submerged: 703, ssd: 1203, Gmm: 2.50, peak: 12, flow: 3 },
  { Pb: 5.5, dry: 1200, submerged: 701, ssd: 1202, Gmm: 2.48, peak: 10.4, flow: 3.8 },
] as const;
export const Gsb = 2.65;
export const binders = [
  { name: 'A', dmm: [43, 44, 45], celsius: [54.5, 55.5] },
  { name: 'B', dmm: [64, 66, 65], celsius: [48.5, 49.5] },
  { name: 'C', dmm: [91, 90, 89], celsius: [44, 45] },
] as const;

const seconds = {
  marshall: [1.4, 1.1, 4.2], density: [1, 2, 2],
  penetration: [1, 1, 5.4], softening: [1, 1.2, 4.5],
};
export const duration = (id: Station, step: number) => seconds[id][step];
export const complete = (id: Station, run: Run) => run.step === seconds[id].length;
export const freshRun = (): Run => ({ step: 0, option: 1, trials: [] });
export function advance(id: Station, run: Run): Run {
  if (complete(id, run)) return run;
  const next = { ...run, step: run.step + 1 };
  if (complete(id, next) && !run.trials.includes(run.option)) next.trials = [...run.trials, run.option];
  return next;
}
export function validRun(id: Station, run: Run) {
  const count = id === 'marshall' || id === 'density' ? mixes.length : binders.length;
  const valid = (i: number) => Number.isInteger(i) && i >= 0 && i < count;
  return !!run && Number.isInteger(run.step) && run.step >= 0 && run.step <= seconds[id].length
    && valid(run.option) && Array.isArray(run.trials) && run.trials.every(valid)
    && new Set(run.trials).size === run.trials.length && (!complete(id, run) || run.trials.includes(run.option));
}

export function density({ dry, submerged, ssd, Gmm, Pb }: {
  dry: number; submerged: number; ssd: number; Gmm: number; Pb: number;
}) {
  if (![dry, submerged, ssd, Gmm, Pb].every(Number.isFinite) || dry <= 0 || submerged <= 0 ||
      submerged >= dry || ssd < dry || Gmm <= 0 || Pb < 0 || Pb >= 100) throw new RangeError('Invalid specimen');
  const Gmb = dry / (ssd - submerged);
  const voids = mixtureVoids(Gmb, Gmm, Gsb, Pb);
  if (Gmb > Gmm || voids.VMA <= 0 || voids.VMA < voids.Va) throw new RangeError('Inconsistent void volumes');
  return { Gmb, ...voids };
}

export const mean = (values: readonly number[]) => values.reduce((sum, x) => sum + x, 0) / values.length;
export const stage = (run: Run, p: number, index: number) => ramp(run.step + p - index);

// Smooth illustrative load trace. Flow is displacement at maximum load, not at the end of travel.
export function marshall(i: number, progress: number) {
  const { peak, flow } = mixes[i];
  const x = 5 * ramp(progress);
  const ratio = x / flow;
  const force = peak * (ratio <= 1 ? ratio * (2 - ratio) : Math.exp(-1.45 * (ratio - 1) ** 2));
  return { x, force, peak, flow };
}

// Each release lasts five simulated seconds. Lift and re-zero between locations.
export function penetration(i: number, progress: number) {
  const t = ramp(progress) * 2.7;
  const index = Math.min(2, Math.floor(t));
  const phase = t - index;
  const elapsed = 5 * ramp(phase, 0, 0.7);
  const depth = binders[i].dmm[index] * Math.sqrt(elapsed / 5);
  return { index, phase, elapsed, depth, mm: depth / 10 };
}

// Water bath warmed at 5 °C/min. Each ball reaches the plate at its measured temperature.
export function softening(i: number, progress: number, conditioned = 1) {
  const readings = binders[i].celsius;
  const temperature = 5 + (Math.max(...readings) - 5) * ramp(progress);
  const drops = readings.map(end => ramp(temperature, end - 7, end) ** 2);
  return { temperature: temperature + 15 * (1 - conditioned), drops, minutes: (temperature - 5) / 5 };
}
