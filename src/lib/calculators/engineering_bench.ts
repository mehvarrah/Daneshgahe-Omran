import type { GeotechModeId, SeismicModeId, SpecialStructuresModeId, WaterEnvModeId } from '../../contracts/calculator_modes';
import { solveFrame2D, type FrameModel } from '../structural/frame2d_engine';
import { computeHarmonicMetrics } from '../chopra/chopra_ch03_textbook_physics';
import { calcGeotechLab } from '../civil_calculators/geotech_calculator';
import { calcWaterEnvLab } from '../fluids/water_env_calculator';
import { solveSimpleBridgeMovingLoad } from '../special_structures/bridge_moving_load';
import { normalCdf } from '../math/math_stats_engine';
import type { CalcOutput } from '../mechanics/mechanics_calculators';

export type BenchValues = readonly [number, number];
export interface BenchControl {
  fa: string;
  en: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
}

function control(fa: string, en: string, unit: string, min: number, max: number, step: number, initial: number): BenchControl {
  return { fa, en, unit, min, max, step, initial };
}

export const experiments = {
  structures: [
    control('بار گستردهٔ سقف', 'Roof load', 'kN/m', 0, 40, 1, 20),
    control('نیروی جانبی', 'Lateral force', 'kN', 0, 50, 1, 20),
  ],
  seismic: [
    control('فرکانس تحریک زمین', 'Ground frequency', 'Hz', 0.2, 2, 0.02, 0.8),
    control('نسبت میرایی', 'Damping ratio', '%', 2, 20, 1, 5),
  ],
  soil: [
    control('عمق سطح آب', 'Water table depth', 'm', 0, 6, 0.1, 2),
    control('سربار سطحی', 'Surcharge', 'kPa', 0, 100, 1, 20),
  ],
  infra: [
    control('عمق جریان', 'Flow depth', 'm', 0.2, 2.4, 0.05, 1.4),
    control('شیب طولی بستر', 'Bed slope', '‰', 0.5, 9, 0.1, 1.2),
  ],
  special: [
    control('فاصله از تکیه‌گاه A', 'Distance from A', 'm', 0, 20, 0.25, 7),
    control('بار متمرکز', 'Point load', 'kN', 10, 200, 5, 100),
  ],
  math: [
    control('میانگین بار', 'Mean demand', 'kN', 120, 300, 2, 190),
    control('انحراف معیار بار', 'Demand deviation', 'kN', 15, 60, 1, 30),
  ],
} as const;

export type Experiment = keyof typeof experiments;

export function initialValues(id: Experiment): BenchValues {
  return [experiments[id][0].initial, experiments[id][1].initial];
}

export function twoBayFrame(w: number, force: number): FrameModel {
  const bases = ['A', 'B', 'C'];
  const roof = ['D', 'E', 'F'];
  return {
    id: 'bench_frame', titleFa: 'قاب دو دهانهٔ میز شبیه‌سازی', titleEn: 'Two-bay simulation frame',
    descFa: 'بار گسترده روی هر دو تیر و نیروی جانبی در گره D',
    descEn: 'Uniform load on both beams and lateral load at joint D',
    analysisMode: 'first_order',
    nodes: [...bases, ...roof].map((id, i) => ({
      id, label: id, x: (i % 3) * 5, y: i < 3 ? 0 : 3.5,
      support: i < 3 ? 'fixed' : 'free', fx_kN: id === 'D' ? force : 0, fy_kN: 0, mz_kNm: 0,
    })),
    members: ['AD', 'BE', 'CF', 'DE', 'EF'].map((id, i) => ({
      id, label: id, startId: id[0], endId: id[1], kind: 'frame',
      releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 8000, h_mm: 300,
      wGrav_kNm: i < 3 ? 0 : w, pGrav_kN: 0, pRatio: 0.5,
    })),
  };
}

function read(output: CalcOutput, key: string) {
  const value = output.results.find(item => item.id === key)?.value;
  if (!output.ok || value === undefined || !Number.isFinite(value)) throw new Error(output.errorEn || key);
  return value;
}

function metric(fa: string, en: string, value: number, unit: string, decimals = 2) {
  return { fa, en, value, unit, decimals };
}

/** SI model results are shared by the readouts, diagrams, worked examples and calculator links. */
export function solveExperiment(id: Experiment, values: BenchValues) {
  const [a, b] = values;
  experiments[id].forEach(({ min, max }, i) => {
    if (!Number.isFinite(values[i]) || values[i] < min || values[i] > max) throw new RangeError(id);
  });
  switch (id) {
    case 'structures': {
      const frame = twoBayFrame(a, b);
      const solution = solveFrame2D(frame);
      if (!solution.ok) throw new Error(solution.errorEn);
      return {
        id, frame, solution,
        metrics: [
          metric('تغییرمکان', 'Deflection', solution.maxDisp_mm, 'mm'),
          metric('لنگر خمشی', 'Moment', solution.maxAbsM_kNm, 'kN·m', 1),
          metric('نیروی برشی', 'Shear', solution.maxAbsV_kN, 'kN', 1),
        ],
      } as const;
    }
    case 'seismic': {
      // SDOF under sinusoidal ground acceleration, natural frequency 1 Hz.
      const response = computeHarmonicMetrics(a, b / 100);
      const amplitude = 0.1 * 9.81 * response.Rd / (2 * Math.PI) ** 2;
      return {
        id, response, amplitude,
        metrics: [
          metric('دامنهٔ نسبی', 'Amplitude', amplitude * 1000, 'mm', 1),
          metric('بزرگ‌نمایی', 'Gain', response.Rd, '×'),
          metric('تأخیر فاز', 'Phase lag', response.phaseDeg, '°', 1),
        ],
      } as const;
    }
    case 'soil': {
      const inputs = { H1_m: a, H2_m: +(6 - a).toFixed(2), gamma1_kNm3: 18, gammaSat_kNm3: 20, q_kPa: b };
      const result = calcGeotechLab('effective_stress', inputs);
      return {
        id, inputs,
        metrics: [
          metric('تنش مؤثر', 'Effective', read(result, 'sigma_eff'), 'kPa'),
          metric('تنش کل', 'Total', read(result, 'sigma_v'), 'kPa', 1),
          metric('فشار آب', 'Pore water', read(result, 'u_pore'), 'kPa'),
        ],
      } as const;
    }
    case 'infra': {
      const inputs = { b_m: 3.5, y_m: a, z_side: 1.5, S0_slope: +(b / 1000).toFixed(5), n_manning: 0.015 };
      const result = calcWaterEnvLab('open_channel', inputs);
      return {
        id, inputs, area: read(result, 'A'), radius: read(result, 'R'),
        metrics: [
          metric('دبی', 'Discharge', read(result, 'Q'), 'm³/s'),
          metric('سرعت', 'Velocity', read(result, 'V'), 'm/s'),
          metric('عدد فرود', 'Froude', read(result, 'Fr'), '', 3),
        ],
      } as const;
    }
    case 'special': {
      const bridge = solveSimpleBridgeMovingLoad({ span_m: 20, position_m: a, load_kN: b });
      return {
        id, bridge,
        metrics: [
          metric('اوج لنگر', 'Moment', bridge.maxMoment_kNm, 'kN·m', 1),
          metric('واکنش A', 'Reaction A', bridge.reactionA_kN, 'kN', 1),
          metric('واکنش B', 'Reaction B', bridge.reactionB_kN, 'kN', 1),
        ],
      } as const;
    }
    case 'math': {
      // Independent normal resistance and demand. Failure is the negative tail of R − S.
      const mean = +(250 - a).toFixed(2);
      const sigma = Math.hypot(25, b);
      const beta = mean / sigma;
      return {
        id, mean, sigma, beta,
        metrics: [
          metric('احتمال شکست', 'Failure', normalCdf(-beta) * 100, '%', beta > 4 ? 5 : 3),
          metric('شاخص β', 'Index β', beta, ''),
          metric('میانگین حاشیه', 'Mean margin', mean, 'kN', Number.isInteger(mean) ? 0 : 2),
        ],
      } as const;
    }
  }
}

export type BenchResult = ReturnType<typeof solveExperiment>;

export interface BenchSeed {
  frame?: FrameModel;
  inputs?: Record<string, number | string>;
}

export interface HomeCalculatorOptions {
  seed?: BenchSeed;
  geotechMode?: GeotechModeId;
  seismicMode?: SeismicModeId;
  waterMode?: WaterEnvModeId;
  specialMode?: SpecialStructuresModeId;
}

/** Equivalent inputs for a fuller analysis. Reliability continues in the statistics lesson. */
export function calculatorFor(result: BenchResult) {
  switch (result.id) {
    case 'structures':
      return { calcId: 'frame_2d', seed: { frame: result.frame } } as const;
    case 'soil':
      return { calcId: 'geotech_lab', geotechMode: 'effective_stress', seed: { inputs: result.inputs } } as const;
    case 'infra':
      return { calcId: 'water_env_lab', waterMode: 'open_channel', seed: { inputs: result.inputs } } as const;
    case 'special': {
      const { span_m, load_kN, position_m } = result.bridge;
      const inputs = { beamType: 'ss_point_udl', L_m: span_m, a_m: position_m, P_kN: load_kN, w_kNm: 0 };
      return { calcId: 'beam_reactions', seed: { inputs } } as const;
    }
    case 'seismic': {
      // Equivalent harmonic force amplitude m × PGA in kN for m = 100 tonnes.
      const inputs = {
        mass_t: 100, stiff_kNm: 100 * (2 * Math.PI) ** 2, zeta_pct: +(result.response.zeta * 100).toFixed(2),
        F0_kN: 98.1, omega_exc_rads: 2 * Math.PI * result.response.r, u0_mm: 0, v0_mps: 0,
      };
      return { calcId: 'seismic_lab', seismicMode: 'sdof_vibration', seed: { inputs } } as const;
    }
    case 'math':
      return null;
  }
}
