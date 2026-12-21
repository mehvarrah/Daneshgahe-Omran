import { acceleration, dt, endTime } from './chopra_el_centro_input';
import { GRAVITY, solveBilinearSdof, solveSdofGroundMotion } from './chopra_dynamics_engine';
import type { RecordStudio, SimParams } from './chopra_sim_engine';

type Model = Pick<SimParams, 'Tn' | 'zeta' | 'Ry' | 'alpha'>;

/** Two initially stationary oscillators under the same unscaled 31.18 s record.
 * All forces and energies in the solver are per unit mass. R_y is imposed, μ is measured. */
export function yieldResponse({ Tn, zeta, Ry, alpha }: Model) {
  if (!(Tn >= 0.2 && Tn <= 3 && zeta >= 0 && zeta <= 1 && Ry >= 1 && Ry <= 8 && alpha >= 0 && alpha < 1)) {
    throw new RangeError('Outside the chapter 7 oscillator range.');
  }
  const k = ((2 * Math.PI) / Tn) ** 2;
  const elastic = solveSdofGroundMotion(Tn, zeta, acceleration, dt);
  const uy = elastic.peakU / Ry;
  const fy = k * uy;
  // At R_y=1 the elastic solution just touches yield. Avoid false flow from different substep sizes.
  const response =
    Ry === 1
      ? { u: elastic.u, peakU: elastic.peakU, fs: elastic.u.map((u) => u * k), eHyst: elastic.u.map(() => 0) }
      : solveBilinearSdof(Tn, zeta, fy, alpha, acceleration, dt);
  const { u, fs, eHyst, peakU } = response;
  const peak = u.findIndex((x) => Math.abs(x) === peakU);
  const yielding = (i: number) => i > 0 && eHyst[i] > eHyst[i - 1] + 1e-12;
  const firstYield = eHyst.findIndex((_, i) => yielding(i));
  const firstRelease =
    firstYield < 0 ? -1 : fs.findIndex((f, i) => i > firstYield && f * fs[firstYield] <= 0);
  // Interpolate the first zero-force crossing between samples on the elastic unloading line.
  const j = firstRelease;
  const releaseTime = j < 0 ? undefined : dt * (j - fs[j] / (fs[j] - fs[j - 1]));
  return {
    releaseTime,
    u,
    fs,
    eHyst,
    peak,
    peakU,
    uy,
    fy,
    elastic,
    firstYield,
    firstRelease,
    yielding,
    mu: peakU / uy,
    ratio: peakU / elastic.peakU,
    offset: (i: number) => u[i] - fs[i] / k,
  };
}

export const inelasticStudio: RecordStudio = (params) => {
  const r = yieldResponse(params);
  const index = (t: number) => (Math.max(0, t) % endTime) / dt;
  const samples = r.u.flatMap((_, i) =>
    i % 5 === 0 ||
    i === r.peak ||
    Math.abs(r.elastic.u[i]) === r.elastic.peakU ||
    r.yielding(i) !== r.yielding(i - 1)
      ? [i]
      : []
  );
  const motion = {
    duration: endTime,
    scaleMm: Math.max(100, r.peakU * 1000),
    mmAt(t: number) {
      const x = index(t),
        i = Math.floor(x);
      return 1000 * (r.u[i] + (x - i) * (r.u[i + 1] - r.u[i]));
    },
    isYielding: (t: number) => r.yielding(Math.ceil(index(t))),
  };
  return {
    motion,
    metrics: [
      {
        id: 'mu',
        labelFa: 'تقاضای شکل‌پذیری',
        labelEn: 'Ductility demand',
        value: r.mu.toFixed(2),
        unit: 'μ',
      },
      {
        id: 'ratio',
        labelFa: 'نسبت دو اوج',
        labelEn: 'Peak ratio',
        value: r.ratio.toFixed(2),
        unit: 'uₘ/u₀',
      },
      {
        id: 'max',
        labelFa: 'اوج تغییرشکل',
        labelEn: 'Peak deformation',
        value: (1000 * r.peakU).toFixed(1),
        unit: 'mm',
      },
      {
        id: 'plastic',
        labelFa: 'اتلاف پلاستیک',
        labelEn: 'Plastic work',
        value: r.eHyst.at(-1)!.toFixed(3),
        unit: 'J/kg',
      },
    ],
    charts: [
      {
        id: 'response',
        titleFa: 'دو قاب زیر یک زلزله',
        titleEn: 'Same earthquake, two frames',
        xLabelFa: 'زمان (s)',
        xLabelEn: 'Time (s)',
        yLabelFa: 'u (mm)',
        yLabelEn: 'u (mm)',
        series: [
          {
            id: 'actual',
            labelFa: 'قاب انتخابی',
            labelEn: 'Selected frame',
            color: '#1782ef',
            points: samples.map((i) => ({ x: i * dt, y: r.u[i] * 1000 })),
          },
          {
            id: 'elastic',
            labelFa: 'مرجع الاستیک',
            labelEn: 'Elastic reference',
            color: '#ea8a13',
            dashed: true,
            points: samples.map((i) => ({ x: i * dt, y: r.elastic.u[i] * 1000 })),
          },
        ],
      },
      {
        id: 'hysteresis',
        titleFa: 'نیروی بازگرداننده نسبت به وزن',
        titleEn: 'Restoring force divided by weight',
        xLabelFa: 'u (mm)',
        xLabelEn: 'u (mm)',
        yLabelFa: 'fₛ/W',
        yLabelEn: 'fₛ/W',
        parametric: true,
        series: [
          {
            id: 'force',
            labelFa: 'مسیر بارگذاری و باربرداری',
            labelEn: 'Loading and unloading',
            color: '#1782ef',
            points: samples.map((i) => ({ x: r.u[i] * 1000, y: r.fs[i] / GRAVITY })),
          },
        ],
      },
    ],
  };
};

// Examples 7.1 and 7.2 use the acceleration plateau, Tn = 0.25 s and g = 386 in/s².
// Retain the book's gravity and convert the result to mm only after solving.
export function designFrame(input: { mu: number } | { fyOverW: number }) {
  const elasticG = 2.71 * 0.5;
  const Ry = 'mu' in input ? Math.sqrt(2 * input.mu - 1) : elasticG / input.fyOverW;
  const mu = 'mu' in input ? input.mu : (1 + Ry ** 2) / 2;
  const fyOverW = elasticG / Ry;
  const uyIn = fyOverW * 386 * (0.25 / (2 * Math.PI)) ** 2;
  return { Ry, mu, fyOverW, uyIn, umIn: mu * uyIn };
}
