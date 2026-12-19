/** Synthetic teaching specimens. Stress in kPa, length in mm unless indicated. */
export const advanced = ['shear', 'triaxial', 'atterberg', 'permeability'] as const;
export type Advanced = typeof advanced[number];
export const isAdvanced = (id: string): id is Advanced => advanced.some(name => name === id);
export const durations: Record<Advanced, number[]> = {
  shear: [1.35, 1.65, 1.1, 5, 0.8],
  triaxial: [1.35, 1.9, 2.4, 5.6, 0.8],
  atterberg: [1.25, 1.45, 5.4, 4.6, 3.6, 3.1, 1.3],
  permeability: [1.3, 2.4, 1.65, 5, 0.8],
};

export const stressLevels = [50, 100, 200];
export type Strength = 'shear' | 'triaxial';
export function fitLine(points: number[][]) {
  const x = points.reduce((s, p) => s + p[0], 0) / points.length;
  const y = points.reduce((s, p) => s + p[1], 0) / points.length;
  const denom = points.reduce((s, p) => s + (p[0] - x) ** 2, 0);
  if (!denom) throw new RangeError('Two distinct abscissae required');
  const slope = points.reduce((s, p) => s + (p[0] - x) * (p[1] - y), 0) / denom;
  return { slope, intercept: y - slope * x };
}

const unit = (p: number) => Math.min(1, Math.max(0, p));
export function stage(step: number, p: number, index: number) {
  return step > index ? 1 : step === index ? unit(p) : 0;
}

// Smooth interpolation through synthetic load cells' readings, with post-peak softening.
function response(x: number, peak: number, residual: number) {
  if (x <= peak) return 1 - (1 - x / peak) ** 3;
  const t = (x - peak) / (1 - peak);
  return 1 - (1 - residual) * t * t * (3 - 2 * t);
}
export const boxSide = 60;
export function directShear(i: number, p: number) {
  const normal = stressLevels[i];
  const area = boxSide ** 2;
  const x = unit(p);
  const force = [138.6, 248.4, 468][i] * response(x, 0.5, 0.81);
  return { normal, force, vertical: normal * area / 1000, shear: force * 1000 / area, displacement: 6 * x };
}

export const backPressure = 100;
export function triaxial(i: number, p: number) {
  const minor = stressLevels[i];
  const x = unit(p);
  // 50 by 100 mm immediately after consolidation. Outflow is positive.
  const strain = 0.15 * x;
  const outflow = 5 * (1 - (1 - x) ** 3) - 2 * x * x;
  const area = (Math.PI * 25 ** 2 * 100 - 1000 * outflow) / (100 * (1 - strain));
  const q = [130, 230, 430][i] * response(x, 0.6, 0.88);
  return { strain, minor, cell: minor + backPressure, q, major: minor + q, area, outflow, force: q * area / 1000 };
}

export function failure(id: Strength, i: number): [number, number] {
  if (id === 'shear') {
    const a = directShear(i, 0.5);
    return [a.normal, a.shear];
  }
  const b = triaxial(i, 0.6);
  return [b.minor, b.major];
}

export function strength(id: Strength, trials: number[]) {
  const { slope: m, intercept: b } = fitLine(trials.map(i => failure(id, i)));
  const angle = id === 'shear' ? Math.atan(m) : Math.asin((m - 1) / (m + 1));
  return { phi: angle * 180 / Math.PI, cohesion: id === 'shear' ? b : b / (2 * Math.sqrt(m)) };
}

export const cupBlows = [34, 23, 16];
export function cupProgress(step: number, p: number) {
  const n = cupBlows[step - 2];
  const count = unit(p) * n;
  const blows = Math.min(n, Math.floor(count + 1e-8));
  const phase = count - blows;
  const lift = phase < 0.72 ? Math.max(0, phase / 0.72) : 1 - ((phase - 0.72) / 0.28) ** 2;
  return { blows, n, lift, closure: 12.7 * blows / n };
}
export function limits(i: number) {
  // Each pair includes a 12 g tin. The two thread replicates are weighed separately.
  const wet = i ? [43.2, 44.2, 45.2, 22.16, 22.32] : [39.6, 40.2, 40.8, 21.52, 21.68];
  const readings = wet.map((mass, j) => {
    const dry = j < 3 ? 32 : 20;
    return { wet: mass, dry, tare: 12, w: 100 * (mass - dry) / (dry - 12) };
  });
  const points = cupBlows.map((n, j) => [n, readings[j].w]);
  const fit = fitLine(points.map(([n, w]) => [Math.log10(n), w]));
  const liquid = fit.intercept + fit.slope * Math.log10(25);
  const plastic = (readings[3].w + readings[4].w) / 2;
  return { readings, points, liquid, plastic, index: liquid - plastic };
}

// cm, cm², cm³ and seconds. Water temperature held at 20 °C.
export function flow(i: number, progress: number) {
  const falling = i === 1;
  const area = 50, length = 12, tube = 1;
  const h0 = falling ? 48 : 24;
  const duration = falling ? 600 : 60;
  const p = unit(progress);
  const time = duration * p;
  const head = falling ? h0 * Math.exp(-Math.LN2 * p) : h0;
  const volume = falling ? tube * (h0 - head) : 180 * p;
  const k = !time ? null : falling ? tube * length * Math.log(h0 / head) / (area * time)
    : volume * length / (head * area * time);
  return { falling, area, length, tube, h0, time, head, volume, k };
}
