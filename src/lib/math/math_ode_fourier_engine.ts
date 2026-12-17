/**
 * Pure Mathematical Engine for Faculty 12 — Phase 5 Virtual Labs (Tracks E & F)
 * - Lab 6 (lab_ode): 1st-Order Civil ODE Slope Fields & Exact IVP Solutions
 * - Lab 7 (lab_vibration_math): 2nd-Order Mass-Spring-Damper Characteristic Roots, Free Vibration & Resonance
 * - Lab 8 (lab_fourier): Fourier Series Wave Synthesis, Gibbs Phenomenon & Amplitude Spectrum
 * - Analytical PDE Helper: Terzaghi 1D Soil Consolidation Degree U(Tv)
 *
 * Strictly pure TypeScript (zero DOM/React dependencies) for independent analytical verification.
 */

// ============================================================================
// LAB 6: FIRST-ORDER ODE SLOPE FIELD & IVP ENGINE
// ============================================================================

export type OdePresetId =
  | 'bod_decay'
  | 'tank_inflow'
  | 'logistic_growth'
  | 'torricelli_drain';

export interface OdePresetMeta {
  id: OdePresetId;
  titleFa: string;
  titleEn: string;
  odeLatex: string;
  solutionLatex: string;
  param1LabelFa: string;
  param1LabelEn: string;
  param1Min: number;
  param1Max: number;
  param1Step: number;
  param1Default: number;
  param2LabelFa?: string;
  param2LabelEn?: string;
  param2Min?: number;
  param2Max?: number;
  param2Step?: number;
  param2Default: number;
  y0Min: number;
  y0Max: number;
  y0Step: number;
  y0Default: number;
  tMax: number;
  yMinPlot: number;
  yMaxPlot: number;
  unitY: string;
  unitT: string;
  civilNoteFa: string;
  civilNoteEn: string;
}

export const ODE_SLOPE_PRESETS: OdePresetMeta[] = [
  {
    id: 'bod_decay',
    titleFa: 'افت آلاینده مرتبه اول (BOD) / افت فشار حفره‌ای (داده آموزشی فرضی)',
    titleEn: 'First-Order BOD Pollutant Decay (Hypothetical)',
    odeLatex: '\\frac{dy}{dt} = -k\\,y',
    solutionLatex: 'y(t) = y_0\\,e^{-k t}',
    param1LabelFa: 'ضریب نرخ افت k (1/day)',
    param1LabelEn: 'Decay rate k (1/day)',
    param1Min: 0.05,
    param1Max: 1.0,
    param1Step: 0.05,
    param1Default: 0.25,
    param2Default: 0,
    y0Min: 20,
    y0Max: 200,
    y0Step: 10,
    y0Default: 120,
    tMax: 10,
    yMinPlot: 0,
    yMaxPlot: 220,
    unitY: 'mg/L',
    unitT: 'day',
    civilNoteFa:
      'مدل استاندارد افت اکسیژن‌خواهی بیوشیمیایی (BOD) در رودخانه و تصفیه‌خانه؛ نیمه‌عمر برابر $t_{1/2} = \\ln(2)/k$ است.',
    civilNoteEn:
      'Standard Streeter-Phelps first-order BOD decay in rivers/wastewater; half-life is t_(1/2) = ln(2)/k.',
  },
  {
    id: 'tank_inflow',
    titleFa: 'مخزن آب با ورودی ثابت و خروجی خطی (داده آموزشی فرضی)',
    titleEn: 'Tank/Thermal Relaxation with Constant Input (Hypothetical)',
    odeLatex: '\\frac{dy}{dt} = -k\\,y + q',
    solutionLatex: 'y(t) = \\frac{q}{k} + \\left(y_0 - \\frac{q}{k}\\right)e^{-k t}',
    param1LabelFa: 'نرخ تخلیه k (1/hr)',
    param1LabelEn: 'Outflow rate k (1/hr)',
    param1Min: 0.1,
    param1Max: 1.0,
    param1Step: 0.05,
    param1Default: 0.4,
    param2LabelFa: 'ورودی ثابت q',
    param2LabelEn: 'Constant inflow q',
    param2Min: 1,
    param2Max: 8,
    param2Step: 0.5,
    param2Default: 3.2,
    y0Min: 0,
    y0Max: 15,
    y0Step: 0.5,
    y0Default: 2.0,
    tMax: 10,
    yMinPlot: 0,
    yMaxPlot: 18,
    unitY: 'm',
    unitT: 'hr',
    civilNoteFa:
      'صرف‌نظر از ارتفاع اولیه $y_0$، تراز آب به‌طور نمایی به تراز تعادل ماندگار $y_\\infty = q/k$ همگرا می‌شود.',
    civilNoteEn:
      'Regardless of initial level y_0, water level converges exponentially to the steady equilibrium y_inf = q/k.',
  },
  {
    id: 'logistic_growth',
    titleFa: 'رشد لجستیک تقاضای آب شهری / ترافیک (داده آموزشی فرضی)',
    titleEn: 'Logistic Growth of Urban Water Demand (Hypothetical)',
    odeLatex: '\\frac{dy}{dt} = r\\,y\\left(1 - \\frac{y}{K}\\right)',
    solutionLatex: 'y(t) = \\frac{K\\,y_0}{y_0 + (K - y_0)e^{-r t}}',
    param1LabelFa: 'نرخ رشد r (1/yr)',
    param1LabelEn: 'Growth rate r (1/yr)',
    param1Min: 0.1,
    param1Max: 1.0,
    param1Step: 0.05,
    param1Default: 0.45,
    param2LabelFa: 'ظرفیت اشباع K',
    param2LabelEn: 'Carrying capacity K',
    param2Min: 50,
    param2Max: 200,
    param2Step: 10,
    param2Default: 150,
    y0Min: 5,
    y0Max: 190,
    y0Step: 5,
    y0Default: 20,
    tMax: 12,
    yMinPlot: 0,
    yMaxPlot: 220,
    unitY: 'k-pop',
    unitT: 'yr',
    civilNoteFa:
      'در برنامه‌ریزی منابع آب و ترافیک، منحنی Sشکل لجستیک دارای نقطه عطف دقیقاً در $y = K/2$ است.',
    civilNoteEn:
      'In urban water & transport forecasting, the S-curve has maximum growth slope exactly at y = K/2.',
  },
  {
    id: 'torricelli_drain',
    titleFa: 'تخلیه ثقلی مخزن (قانون توریچلی غیرخطی — داده آموزشی فرضی)',
    titleEn: 'Torricelli Gravity Tank Draining (Nonlinear, Hypothetical)',
    odeLatex: '\\frac{dh}{dt} = -c\\sqrt{h}',
    solutionLatex: 'h(t) = \\left(\\max\\!\\left(0,\\;\\sqrt{h_0} - \\frac{c}{2}t\\right)\\right)^2',
    param1LabelFa: 'ضریب روزنه c (m^{1/2}/min)',
    param1LabelEn: 'Orifice constant c (m^{1/2}/min)',
    param1Min: 0.1,
    param1Max: 1.0,
    param1Step: 0.05,
    param1Default: 0.45,
    param2Default: 0,
    y0Min: 1,
    y0Max: 16,
    y0Step: 0.5,
    y0Default: 9,
    tMax: 16,
    yMinPlot: 0,
    yMaxPlot: 18,
    unitY: 'm',
    unitT: 'min',
    civilNoteFa:
      'بر خلاف افت نمایی که هرگز به صفر نمی‌رسد، مخزن توریچلی در زمان متناهی $t_{\\text{empty}} = 2\\sqrt{h_0}/c$ کاملاً خالی می‌شود.',
    civilNoteEn:
      'Unlike exponential decay, a Torricelli gravity tank empties completely in finite time t_empty = 2*sqrt(h_0)/c.',
  },
];

export interface SlopeSegment {
  t: number;
  y: number;
  slope: number;
}

export interface OdeTrajectoryPoint {
  t: number;
  y: number;
}

export interface OdeSlopeResult {
  preset: OdePresetMeta;
  y0: number;
  param1: number;
  param2: number;
  tMax: number;
  slopeField: SlopeSegment[];
  mainCurve: OdeTrajectoryPoint[];
  altCurveLow: OdeTrajectoryPoint[];
  altCurveHigh: OdeTrajectoryPoint[];
  yAtMid: number;
  yAtEnd: number;
  steadyState: number | null;
  characteristicTime: number | null; // half-life or drain time
}

export function evalOdeSlope(
  presetId: OdePresetId,
  y: number,
  param1: number,
  param2: number
): number {
  switch (presetId) {
    case 'bod_decay':
      return -param1 * y;
    case 'tank_inflow':
      return -param1 * y + param2;
    case 'logistic_growth': {
      const K = Math.max(1e-6, param2);
      return param1 * y * (1 - y / K);
    }
    case 'torricelli_drain':
      return -param1 * Math.sqrt(Math.max(0, y));
  }
}

export function evalOdeExact(
  presetId: OdePresetId,
  t: number,
  y0: number,
  param1: number,
  param2: number
): number {
  switch (presetId) {
    case 'bod_decay':
      return y0 * Math.exp(-param1 * t);
    case 'tank_inflow': {
      const k = Math.max(1e-6, param1);
      const yInf = param2 / k;
      return yInf + (y0 - yInf) * Math.exp(-k * t);
    }
    case 'logistic_growth': {
      const K = Math.max(1e-6, param2);
      if (y0 <= 0) return 0;
      const denom = y0 + (K - y0) * Math.exp(-param1 * t);
      return denom > 1e-12 ? (K * y0) / denom : K;
    }
    case 'torricelli_drain': {
      const root = Math.max(0, Math.sqrt(Math.max(0, y0)) - 0.5 * param1 * t);
      return root * root;
    }
  }
}

export function computeSlopeFieldAndSolution(
  presetId: OdePresetId,
  y0: number,
  param1: number,
  param2: number,
  tMaxInput?: number
): OdeSlopeResult {
  const preset = ODE_SLOPE_PRESETS.find((p) => p.id === presetId) || ODE_SLOPE_PRESETS[0];
  const tMax = tMaxInput ?? preset.tMax;

  // Slope field grid (15 x 10)
  const slopeField: SlopeSegment[] = [];
  const nx = 14;
  const ny = 9;
  for (let ix = 0; ix <= nx; ix++) {
    const t = (ix / nx) * tMax;
    for (let iy = 0; iy <= ny; iy++) {
      const y = preset.yMinPlot + (iy / ny) * (preset.yMaxPlot - preset.yMinPlot);
      slopeField.push({
        t,
        y,
        slope: evalOdeSlope(presetId, y, param1, param2),
      });
    }
  }

  const samples = 120;
  const buildCurve = (initY: number): OdeTrajectoryPoint[] => {
    const pts: OdeTrajectoryPoint[] = [];
    for (let i = 0; i <= samples; i++) {
      const t = (i / samples) * tMax;
      pts.push({ t, y: evalOdeExact(presetId, t, initY, param1, param2) });
    }
    return pts;
  };

  const mainCurve = buildCurve(y0);
  const altLowY = Math.max(preset.yMinPlot + 0.05 * preset.yMaxPlot, y0 * 0.55);
  const altHighY = Math.min(preset.yMaxPlot * 0.95, y0 * 1.45 + 0.08 * preset.yMaxPlot);

  let steadyState: number | null = null;
  let characteristicTime: number | null = null;

  if (presetId === 'bod_decay') {
    steadyState = 0;
    characteristicTime = param1 > 1e-9 ? Math.LN2 / param1 : null;
  } else if (presetId === 'tank_inflow') {
    steadyState = param1 > 1e-9 ? param2 / param1 : null;
    characteristicTime = param1 > 1e-9 ? 1 / param1 : null; // time constant tau = 1/k
  } else if (presetId === 'logistic_growth') {
    steadyState = param2;
    characteristicTime = param1 > 1e-9 ? Math.LN2 / param1 : null;
  } else if (presetId === 'torricelli_drain') {
    steadyState = 0;
    characteristicTime = param1 > 1e-9 ? (2 * Math.sqrt(Math.max(0, y0))) / param1 : null;
  }

  return {
    preset,
    y0,
    param1,
    param2,
    tMax,
    slopeField,
    mainCurve,
    altCurveLow: buildCurve(altLowY),
    altCurveHigh: buildCurve(altHighY),
    yAtMid: evalOdeExact(presetId, tMax * 0.5, y0, param1, param2),
    yAtEnd: evalOdeExact(presetId, tMax, y0, param1, param2),
    steadyState,
    characteristicTime,
  };
}

// ============================================================================
// LAB 7: MASS-SPRING-DAMPER 2ND-ORDER ODE & CHARACTERISTIC ROOTS ENGINE
// ============================================================================

export type DampingRegime = 'undamped' | 'underdamped' | 'critically_damped' | 'overdamped';

export interface VibrationTimePoint {
  t: number;
  u: number;
  v: number;
  envPos: number | null;
  envNeg: number | null;
}

export interface ResonancePoint {
  beta: number; // omega / omega_n
  daf: number; // R_d
  phaseDeg: number;
}

export interface MassSpringDamperResult {
  m: number;
  k: number;
  zeta: number;
  c: number;
  cCritical: number;
  omegaN: number;
  freqNHz: number;
  periodNSec: number;
  omegaD: number | null;
  periodDSec: number | null;
  logDecrement: number | null;
  regime: DampingRegime;
  root1: { re: number; im: number };
  root2: { re: number; im: number };
  curve: VibrationTimePoint[];
  maxAbsU: number;
  dafCurve: ResonancePoint[];
  peakDaf: number;
}

/**
 * Exact closed-form solver for m*u'' + c*u' + k*u = 0, u(0)=u0, u'(0)=v0
 * where c = 2 * zeta * sqrt(k * m).
 */
export function evalMassSpringDamperAt(
  mInput: number,
  kInput: number,
  zetaInput: number,
  u0: number,
  v0: number,
  t: number
): { u: number; v: number } {
  const m = Math.max(0.5, mInput);
  const k = Math.max(1, kInput);
  const zeta = Math.max(0, zetaInput);
  const wn = Math.sqrt(k / m);

  if (zeta < 1e-6) {
    // Undamped
    const u = u0 * Math.cos(wn * t) + (v0 / wn) * Math.sin(wn * t);
    const v = -u0 * wn * Math.sin(wn * t) + v0 * Math.cos(wn * t);
    return { u, v };
  }

  if (zeta < 1 - 1e-4) {
    // Underdamped
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    const A = u0;
    const B = (v0 + zeta * wn * u0) / wd;
    const expTerm = Math.exp(-zeta * wn * t);
    const cosT = Math.cos(wd * t);
    const sinT = Math.sin(wd * t);
    const u = expTerm * (A * cosT + B * sinT);
    const v =
      expTerm *
      ((-zeta * wn * A + wd * B) * cosT + (-zeta * wn * B - wd * A) * sinT);
    return { u, v };
  }

  if (Math.abs(zeta - 1) <= 1e-4) {
    // Critically damped
    const C1 = u0;
    const C2 = v0 + wn * u0;
    const expTerm = Math.exp(-wn * t);
    const u = (C1 + C2 * t) * expTerm;
    const v = (C2 - wn * (C1 + C2 * t)) * expTerm;
    return { u, v };
  }

  // Overdamped (zeta > 1)
  const sq = Math.sqrt(zeta * zeta - 1);
  const r1 = wn * (-zeta + sq);
  const r2 = wn * (-zeta - sq);
  const C1 = (v0 - r2 * u0) / (r1 - r2);
  const C2 = (r1 * u0 - v0) / (r1 - r2);
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return {
    u: C1 * e1 + C2 * e2,
    v: C1 * r1 * e1 + C2 * r2 * e2,
  };
}

export function analyzeMassSpringDamper(
  mInput: number,
  kInput: number,
  zetaInput: number,
  u0: number,
  v0: number,
  tMax = 6
): MassSpringDamperResult {
  const m = Math.max(0.5, mInput);
  const k = Math.max(1, kInput);
  const zeta = Math.max(0, zetaInput);

  const omegaN = Math.sqrt(k / m);
  const freqNHz = omegaN / (2 * Math.PI);
  const periodNSec = (2 * Math.PI) / omegaN;
  const cCritical = 2 * Math.sqrt(k * m);
  const c = zeta * cCritical;

  let regime: DampingRegime;
  let root1: { re: number; im: number };
  let root2: { re: number; im: number };
  let omegaD: number | null = null;
  let periodDSec: number | null = null;
  let logDecrement: number | null = null;
  let envAmp: number | null = null;

  if (zeta < 1e-6) {
    regime = 'undamped';
    omegaD = omegaN;
    periodDSec = periodNSec;
    logDecrement = 0;
    root1 = { re: 0, im: omegaN };
    root2 = { re: 0, im: -omegaN };
    envAmp = Math.hypot(u0, v0 / omegaN);
  } else if (zeta < 1 - 1e-4) {
    regime = 'underdamped';
    omegaD = omegaN * Math.sqrt(1 - zeta * zeta);
    periodDSec = (2 * Math.PI) / omegaD;
    logDecrement = (2 * Math.PI * zeta) / Math.sqrt(1 - zeta * zeta);
    root1 = { re: -zeta * omegaN, im: omegaD };
    root2 = { re: -zeta * omegaN, im: -omegaD };
    const B = (v0 + zeta * omegaN * u0) / omegaD;
    envAmp = Math.hypot(u0, B);
  } else if (Math.abs(zeta - 1) <= 1e-4) {
    regime = 'critically_damped';
    root1 = { re: -omegaN, im: 0 };
    root2 = { re: -omegaN, im: 0 };
  } else {
    regime = 'overdamped';
    const sq = Math.sqrt(zeta * zeta - 1);
    root1 = { re: omegaN * (-zeta + sq), im: 0 };
    root2 = { re: omegaN * (-zeta - sq), im: 0 };
  }

  const samples = 180;
  const curve: VibrationTimePoint[] = [];
  let maxAbsU = Math.max(Math.abs(u0), 0.1);

  for (let i = 0; i <= samples; i++) {
    const t = (i / samples) * tMax;
    const { u, v } = evalMassSpringDamperAt(m, k, zeta, u0, v0, t);
    if (Math.abs(u) > maxAbsU) maxAbsU = Math.abs(u);
    const env =
      envAmp !== null ? envAmp * Math.exp(-zeta * omegaN * t) : null;
    curve.push({
      t,
      u,
      v,
      envPos: env,
      envNeg: env !== null ? -env : null,
    });
  }

  // Steady-state harmonic DAF curve R_d(beta, zeta)
  const dafCurve: ResonancePoint[] = [];
  const dafSamples = 130; // 50/130 * 2.6 === 1.0 exactly
  for (let i = 0; i <= dafSamples; i++) {
    const beta = (i / dafSamples) * 2.6;
    const denom = Math.hypot(1 - beta * beta, 2 * zeta * beta);
    const daf = denom > 1e-4 ? Math.min(25, 1 / denom) : 25;
    const phaseDeg = (Math.atan2(2 * zeta * beta, 1 - beta * beta) * 180) / Math.PI;
    dafCurve.push({ beta, daf, phaseDeg });
  }
  const peakDaf =
    zeta < Math.SQRT1_2
      ? zeta > 1e-4
        ? Math.min(25, 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta)))
        : 25
      : 1;

  return {
    m,
    k,
    zeta,
    c,
    cCritical,
    omegaN,
    freqNHz,
    periodNSec,
    omegaD,
    periodDSec,
    logDecrement,
    regime,
    root1,
    root2,
    curve,
    maxAbsU,
    dafCurve,
    peakDaf,
  };
}

// ============================================================================
// LAB 8: FOURIER SERIES WAVE SYNTHESIS & FREQUENCY SPECTRUM ENGINE
// ============================================================================

export type FourierWaveId =
  | 'square_pulse'
  | 'sawtooth_ramp'
  | 'triangle_wave'
  | 'rectified_wave';

export interface FourierWaveMeta {
  id: FourierWaveId;
  titleFa: string;
  titleEn: string;
  seriesLatex: string;
  decayRateFa: string;
  decayRateEn: string;
  hasGibbs: boolean;
  civilNoteFa: string;
  civilNoteEn: string;
}

export const FOURIER_WAVE_PRESETS: FourierWaveMeta[] = [
  {
    id: 'square_pulse',
    titleFa: 'موج مربعی متناوب (بار پله‌ای تکرارشونده — داده آموزشی فرضی)',
    titleEn: 'Periodic Square Wave (Repeating Step Load, Hypothetical)',
    seriesLatex: 'S_N(t) = \\frac{4A}{\\pi}\\sum_{k=1,\\,3,\\,5}^{N} \\frac{\\sin(k\\omega_0 t)}{k}',
    decayRateFa: 'افت دامنه‌ها با نرخ $1/n$ (کند) + پدیده گیبس (~۸٫۹٪ فراجهش)',
    decayRateEn: 'Slow 1/n decay + classic Gibbs overshoot (~8.9%) at jumps',
    hasGibbs: true,
    civilNoteFa:
      'مدل بارگذاری قطع‌ووصلی تجهیزات صنعتی؛ پرش ناگهانی باعث محتوای فرکانسی بالا و پدیده گیبس می‌شود.',
    civilNoteEn:
      'Models on-off machinery excitation; jump discontinuities produce rich high-frequency harmonics and Gibbs overshoot.',
  },
  {
    id: 'sawtooth_ramp',
    titleFa: 'موج دندانه‌اره‌ای (بار شیب‌دار تکرارشونده — داده آموزشی فرضی)',
    titleEn: 'Periodic Sawtooth Ramp Wave (Hypothetical)',
    seriesLatex: 'S_N(t) = \\frac{2A}{\\pi}\\sum_{n=1}^{N} \\frac{(-1)^{n+1}}{n}\\sin(n\\omega_0 t)',
    decayRateFa: 'شامل تمام هارمونیک‌های فرد و زوج با نرخ افت $1/n$',
    decayRateEn: 'Contains all even & odd harmonics decaying at 1/n',
    hasGibbs: true,
    civilNoteFa:
      'مدل بارگذاری مثلثی-ضربه‌ای تکراری (مانند عبور متناوب محورهای قطار یا بار چرخه‌ای).',
    civilNoteEn:
      'Models periodic ramp-drop cycles such as repeated axle impacts on bridges.',
  },
  {
    id: 'triangle_wave',
    titleFa: 'موج مثلثی پیوسته (بدون پرش — داده آموزشی فرضی)',
    titleEn: 'Continuous Triangular Wave (No Jumps, Hypothetical)',
    seriesLatex: 'S_N(t) = \\frac{8A}{\\pi^2}\\sum_{k=1,\\,3,\\,5}^{N} \\frac{\\cos(k\\omega_0 t)}{k^2}',
    decayRateFa: 'همگرایی سریع با نرخ $1/n^2$ و بدون پدیده گیبس',
    decayRateEn: 'Fast 1/n^2 convergence with zero Gibbs phenomenon',
    hasGibbs: false,
    civilNoteFa:
      'چون بار پیوسته است (فقط مشتق آن شکستگی دارد)، تنها ۳ تا ۵ هارمونیک بیش از ۹۹٪ انرژی را بازسازی می‌کند.',
    civilNoteEn:
      'Because the load is continuous, just 3–5 harmonics already capture >99% of total signal energy.',
  },
  {
    id: 'rectified_wave',
    titleFa: 'موج سینوسی تمام‌موج یکسوشده (موج دریا/بار یک‌طرفه — داده آموزشی فرضی)',
    titleEn: 'Full-Wave Rectified Sine (One-Sided Wave Load, Hypothetical)',
    seriesLatex: 'S_N(t) = \\frac{2A}{\\pi} - \\frac{4A}{\\pi}\\sum_{m=1}^{\\lfloor N/2 \\rfloor} \\frac{\\cos(2m\\omega_0 t)}{4m^2 - 1}',
    decayRateFa: 'مؤلفه میانگین غیرصفر ($a_0/2 = 2A/\\pi$) + هارمونیک‌های زوج با افت $1/n^2$',
    decayRateEn: 'Nonzero DC mean (2A/pi) + even harmonics decaying at 1/n^2',
    hasGibbs: false,
    civilNoteFa:
      'مشابه بار یک‌طرفه امواج دریا یا بار رفت‌وآمد هم‌جهت که هم جزء استاتیکی میانگین و هم جزء دینامیکی دارد.',
    civilNoteEn:
      'Resembles one-sided coastal/machinery loading with both a static mean component and dynamic harmonics.',
  },
];

export interface FourierHarmonicItem {
  n: number;
  an: number;
  bn: number;
  amplitude: number; // sqrt(an^2 + bn^2)
  freqRad: number;
}

export interface FourierSamplePoint {
  x: number; // phase in [-pi, pi]
  t: number; // time = x / omega0
  exact: number;
  approx: number;
}

export interface FourierSynthesisResult {
  meta: FourierWaveMeta;
  numHarmonics: number;
  amplitude: number;
  omega0: number;
  a0Half: number; // DC component
  harmonics: FourierHarmonicItem[];
  samples: FourierSamplePoint[];
  energyCapturePct: number; // Parseval's theorem %
  maxApproxAbs: number;
  gibbsOvershootPct: number;
  rmsError: number;
}

function exactFourierWave(waveId: FourierWaveId, x: number, A: number): number {
  // Wrap x into [-pi, pi)
  let p = ((x + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
  if (Math.abs(p + Math.PI) < 1e-12) p = -Math.PI;

  switch (waveId) {
    case 'square_pulse':
      return p >= 0 ? A : -A;
    case 'sawtooth_ramp':
      return (A * p) / Math.PI;
    case 'triangle_wave':
      return A * (1 - (2 * Math.abs(p)) / Math.PI);
    case 'rectified_wave':
      return A * Math.abs(Math.sin(p));
  }
}

export function computeFourierSynthesis(
  waveId: FourierWaveId,
  numHarmonicsInput: number,
  ampInput = 1,
  omega0Input = 1
): FourierSynthesisResult {
  const meta = FOURIER_WAVE_PRESETS.find((w) => w.id === waveId) || FOURIER_WAVE_PRESETS[0];
  const N = Math.max(1, Math.min(35, Math.round(numHarmonicsInput)));
  const A = Math.max(0.1, ampInput);
  const omega0 = Math.max(0.2, omega0Input);

  let a0Half = 0;
  let totalMeanSquare = 0; // (1 / 2pi) * int_{-pi}^{pi} f(x)^2 dx

  if (waveId === 'square_pulse') {
    a0Half = 0;
    totalMeanSquare = A * A;
  } else if (waveId === 'sawtooth_ramp') {
    a0Half = 0;
    totalMeanSquare = (A * A) / 3;
  } else if (waveId === 'triangle_wave') {
    a0Half = 0;
    totalMeanSquare = (A * A) / 3;
  } else {
    a0Half = (2 * A) / Math.PI;
    totalMeanSquare = (A * A) / 2;
  }

  const harmonics: FourierHarmonicItem[] = [];
  let partialEnergy = a0Half * a0Half;

  for (let n = 1; n <= N; n++) {
    let an = 0;
    let bn = 0;

    if (waveId === 'square_pulse') {
      if (n % 2 === 1) bn = (4 * A) / (n * Math.PI);
    } else if (waveId === 'sawtooth_ramp') {
      bn = (2 * A * (n % 2 === 1 ? 1 : -1)) / (n * Math.PI);
    } else if (waveId === 'triangle_wave') {
      if (n % 2 === 1) an = (8 * A) / (n * n * Math.PI * Math.PI);
    } else if (waveId === 'rectified_wave') {
      if (n % 2 === 0) {
        an = (-4 * A) / (Math.PI * (n * n - 1));
      }
    }

    const amplitude = Math.hypot(an, bn);
    partialEnergy += 0.5 * (an * an + bn * bn);
    harmonics.push({
      n,
      an,
      bn,
      amplitude,
      freqRad: n * omega0,
    });
  }

  const energyCapturePct = Math.min(
    100,
    totalMeanSquare > 1e-12 ? (partialEnergy / totalMeanSquare) * 100 : 100
  );

  const numPts = 240;
  const samples: FourierSamplePoint[] = [];
  let maxApproxAbs = 0;
  let sqErrSum = 0;

  for (let i = 0; i <= numPts; i++) {
    const x = -Math.PI + (i / numPts) * (2 * Math.PI);
    const exact = exactFourierWave(waveId, x, A);
    let approx = a0Half;
    for (const h of harmonics) {
      if (h.an !== 0) approx += h.an * Math.cos(h.n * x);
      if (h.bn !== 0) approx += h.bn * Math.sin(h.n * x);
    }
    if (Math.abs(approx) > maxApproxAbs) maxApproxAbs = Math.abs(approx);
    sqErrSum += (exact - approx) * (exact - approx);
    samples.push({ x, t: x / omega0, exact, approx });
  }

  const rmsError = Math.sqrt(sqErrSum / (numPts + 1));
  const gibbsOvershootPct =
    meta.hasGibbs && maxApproxAbs > A ? ((maxApproxAbs - A) / (2 * A)) * 100 : 0;

  return {
    meta,
    numHarmonics: N,
    amplitude: A,
    omega0,
    a0Half,
    harmonics,
    samples,
    energyCapturePct,
    maxApproxAbs,
    gibbsOvershootPct,
    rmsError,
  };
}

// ============================================================================
// BONUS PDE ANALYTICAL HELPER: TERZAGHI 1D CONSOLIDATION FOURIER SERIES U(Tv)
// ============================================================================

/**
 * Exact Fourier series for average degree of consolidation U(Tv) in [0, 1]:
 *   U(Tv) = 1 - sum_{m=0}^{terms-1} (2 / M^2) * exp(-M^2 * Tv),  M = (pi/2)*(2m+1)
 */
export function computeTerzaghiConsolidationU(Tv: number, terms = 30): number {
  if (Tv <= 0) return 0;
  let remaining = 0;
  for (let m = 0; m < terms; m++) {
    const M = 0.5 * Math.PI * (2 * m + 1);
    remaining += (2 / (M * M)) * Math.exp(-M * M * Tv);
  }
  return Math.max(0, Math.min(1, 1 - remaining));
}
