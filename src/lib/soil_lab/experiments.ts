import { advanced, durations, isAdvanced, stressLevels } from './advanced';

/** Synthetic teaching specimens. Masses in grams, dimensions in mm unless noted. */
const basic = ['sieve', 'proctor', 'oedometer', 'oven'] as const;
export const sections = [basic, advanced] as const;
export const stations = [...basic, ...advanced] as const;
export type Station = typeof stations[number];
export const sieves = [
  { no: '#4', mm: 4.75 },
  { no: '#10', mm: 2 },
  { no: '#40', mm: 0.425 },
  { no: '#200', mm: 0.075 },
  { no: 'Pan', mm: 0 },
] as const;
const samples = [[35, 90, 195, 155, 25], [5, 25, 100, 275, 95]];
export const sampleMass = 500;

export function gradation(sample: number) {
  let total = 0;
  return sieves.map((s, i) => {
    const mass = samples[sample][i];
    total += mass;
    return { ...s, mass, retained: 100 * mass / sampleMass, passing: 100 * (sampleMass - total) / sampleMass };
  });
}

// Standard effort, 4-inch mold. Synthetic wet readings include the mass of the mold.
export const mold = { volume: 944, tare: 4130, layers: 3, blows: 25, rammerKg: 2.5, dropMm: 305 };
export const moistureLevels = [6, 9, 12, 15, 18];
const grossMasses = [5741, 5941, 6075, 6062, 6012];
export function proctor(i: number) {
  const w = moistureLevels[i];
  const gross = grossMasses[i];
  const wet = (gross - mold.tare) / mold.volume;
  return { w, gross, wet, dry: wet / (1 + w / 100) };
}
export function compactionPeak(trials: number[]) {
  return trials.map(proctor).sort((a, b) => b.dry - a.dry)[0];
}

export const pressures = [25, 50, 100, 200, 400]; // kPa
export const minutes = [0, 0.25, 1, 4, 9, 16, 25, 60, 120, 240, 1440];
export const clay = { height: 20, e0: 0.85, cc: 0.22, cv: 1.5 }; // Cv in mm²/min
/** Average degree of 1D primary consolidation under a uniform initial excess pore pressure. */
export function degreeOfConsolidation(tv: number) {
  if (tv <= 0) return 0;
  if (tv < 0.02) return 2 * Math.sqrt(tv / Math.PI);
  let u = 1;
  for (let n = 1; n <= 31; n += 2) {
    const a = (n * Math.PI / 2) ** 2;
    u -= 2 * Math.exp(-a * tv) / a;
  }
  return Math.max(0, Math.min(1, u));
}
const finalSettlement = (pressure: number) =>
  clay.height * clay.cc / (1 + clay.e0) * Math.log10(pressure / pressures[0]);

/** Normally consolidated clay, constant drainage distance, no secondary compression.
 * Superpose load increments to retain residual settlement from earlier 24 h stages. */
export function oedometer(load: number, t: number, singleDrain: boolean) {
  const path = clay.height / (singleDrain ? 1 : 2);
  const degree = (elapsed: number) => degreeOfConsolidation(clay.cv * elapsed / (path * path));
  let settlement = 0;
  for (let i = 1; i <= load; i++) {
    settlement += (finalSettlement(pressures[i]) - finalSettlement(pressures[i - 1]))
      * degree((load - i) * 1440 + t);
  }
  return { pressure: pressures[load], path, settlement, u: degree(t),
    e: clay.e0 - settlement * (1 + clay.e0) / clay.height };
}
// Map the accelerated clock onto the actual readings, concentrating frames early in the test.
export function elapsedMinutes(progress: number) {
  const last = minutes.length - 1;
  const x = Math.max(0, Math.min(1, progress)) * last;
  const i = Math.min(last - 1, Math.floor(x));
  return minutes[i] + (minutes[i + 1] - minutes[i]) * (x - i);
}
export function oven(i: number) {
  const tare = 32.5;
  const wet = [152.5, 189.1][i], dry = [132.5, 167.5][i];
  return { tare, wet, dry, water: wet - dry, solids: dry - tare, w: 100 * (wet - dry) / (dry - tare) };
}

export interface Run {
  // step denotes the number of completed physical actions on this specimen.
  step: number;
  option: number;
  trials: number[];
}
export function freshRun(id: Station): Run {
  return { step: 0, option: id === 'proctor' ? 2 : 0, trials: [] };
}
export function maxStep(id: Station) {
  switch (id) {
    case 'sieve': return 3 + sieves.length;
    case 'proctor': return 2 + mold.layers;
    case 'oedometer': return 2 + pressures.length - 1;
    case 'oven': return 4;
    default: return durations[id].length;
  }
}
export function trialCount(id: Station) {
  if (id === 'proctor') return moistureLevels.length;
  if (id === 'shear' || id === 'triaxial') return stressLevels.length;
  return 1;
}
export function complete(id: Station, r: Run) {
  return r.step === maxStep(id);
}
export function advance(id: Station, r: Run): Run {
  if (complete(id, r)) return r;
  const step = r.step + 1;
  if (trialCount(id) > 1 && step === maxStep(id)) {
    const trials = [...r.trials, r.option];
    const option = Array.from({ length: trialCount(id) }, (_, i) => i).findIndex(i => !trials.includes(i));
    if (option !== -1) return { step: 0, option, trials };
    return { ...r, step, trials };
  }
  return { ...r, step };
}

export function validRun(id: Station, r: Run) {
  if (!r || !Number.isInteger(r.step) || r.step < 0 || r.step > maxStep(id)
    || !Number.isInteger(r.option) || r.option < 0 || !Array.isArray(r.trials)) return false;
  const count = trialCount(id);
  if (count === 1) return r.option < 2 && !r.trials.length;
  return r.option < count && r.trials.every(i => Number.isInteger(i) && i >= 0 && i < count)
    && new Set(r.trials).size === r.trials.length && (complete(id, r)
      ? r.trials.length === count && r.trials.at(-1) === r.option : !r.trials.includes(r.option));
}

export function duration(id: Station, step: number) {
  if (isAdvanced(id)) return durations[id][step];
  switch (id) {
    case 'sieve': return [0.85, 2.1, 3.8][step] ?? 0.85;
    case 'proctor': return [1.35, 4.4, 4.4, 4.4, 1.25][step];
    case 'oedometer': return [1.5, 0.75][step] ?? 5;
    case 'oven': return [1, 1.45, 3.8, 2.2][step];
  }
}
export function ramp(x: number, a = 0, b = 1) {
  return Math.min(1, Math.max(0, (x - a) / (b - a)));
}
export function ease(x: number, a = 0, b = 1) {
  const t = ramp(x, a, b);
  return t * t * (3 - 2 * t);
}

const liftStart = 0.14;
const strokeLength = (0.98 - liftStart) / mold.blows;

/** Progress at the end of one student-controlled impact, including withdrawal on blow 25. */
export function nextStroke(progress: number) {
  const count = hammer(progress).blows + 1;
  return count >= mold.blows ? 1 : liftStart + strokeLength * count;
}

export function strokeDuration(progress: number) {
  const remaining = nextStroke(progress) - progress;
  const preparation = Math.max(0, liftStart - progress);
  return preparation * 4400 + (remaining - preparation) / strokeLength * 540;
}

/** One lift / gravity drop cycle, with a pause on impact. */
export function hammer(progress: number) {
  const count = ramp(progress, liftStart, 0.98) * mold.blows;
  const phase = count % 1;
  const height = phase < 0.46 ? ease(phase, 0, 0.46) : 1 - ramp(phase, 0.46, 0.92) ** 2;
  return { height, blows: Math.min(mold.blows, Math.floor(count + 0.08)) };
}
export function loadReading(r: Run, progress: number) {
  const loading = r.step >= 2 && progress > 0 && r.step < maxStep('oedometer');
  const load = Math.max(0, r.step - 2 + Number(loading));
  const time = loading ? elapsedMinutes(ramp(progress, 0.12)) : load ? 1440 : 0;
  return { load, time, ...oedometer(load, time, r.option === 1) };
}

// Enlarged single opening, with a round grain centered over it. Lengths relative to the clear width.
export function grainDrop(diameter: number, opening: number, seconds: number) {
  const ratio = diameter / opening;
  const radius = ratio / 2;
  const wire = 0.08;
  const passes = ratio < 1;
  // The receiving plate is two opening widths below the wire centerline.
  const rest = passes ? -2 + radius : Math.sqrt((radius + wire) ** 2 - (0.5 + wire) ** 2);
  const height = 2.3;
  const g = 17;
  const impact = Math.sqrt(2 * (height - rest) / g);
  const rebound = 0.22 * g * impact;
  const dt = seconds - impact;
  const y = dt < 0 ? height - 0.5 * g * seconds ** 2 : rest + Math.max(0, rebound * dt - 0.5 * g * dt ** 2);
  return { radius, passes, y };
}
