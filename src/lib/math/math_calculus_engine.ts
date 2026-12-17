/**
 * Pure Mathematical Engine for Faculty 12 — Phase 3 Virtual Labs
 * (Lab 1: Derivative & Secant-to-Tangent, Lab 2: Integral & Riemann/Trapezoid/Simpson,
 *  Lab 3: Multivariable Gradient, Contours & Directional Derivative)
 *
 * Strictly pure TypeScript (zero DOM/React dependencies) so every formula can be
 * independently verified against closed-form analytical benchmarks.
 */

export type DerivativePresetId = 'beam_moment' | 'quadratic_cable' | 'harmonic_disp' | 'exp_decay';

export interface DerivativePreset {
  id: DerivativePresetId;
  titleFa: string;
  titleEn: string;
  latex: string;
  derivLatex: string;
  xLabelFa: string;
  yLabelFa: string;
  xUnit: string;
  yUnit: string;
  slopeUnit: string;
  domain: [number, number];
  defaultX0: number;
  civilMeaningFa: string;
  civilMeaningEn: string;
  f: (x: number) => number;
  df: (x: number) => number;
}

export const DERIVATIVE_PRESETS: DerivativePreset[] = [
  {
    id: 'beam_moment',
    titleFa: 'لنگر خمشی تیر ساده (داده آموزشی فرضی)',
    titleEn: 'Simply Supported Beam Moment (Hypothetical)',
    latex: 'M(x) = 20x - 2x^2',
    derivLatex: 'V(x) = M\'(x) = 20 - 4x',
    xLabelFa: 'فاصله x (m)',
    yLabelFa: 'لنگر M(x) (kN·m)',
    xUnit: 'm',
    yUnit: 'kN·m',
    slopeUnit: 'kN',
    domain: [0, 10],
    defaultX0: 2.5,
    civilMeaningFa: 'شیب خط مماس بر نمودار لنگر خمشی دقیقاً برابر نیروی برشی V(x) است؛ در x=5 m برش صفر و لنگر بیشینه (50 kN·m) می‌شود.',
    civilMeaningEn: 'The tangent slope of bending moment M(x) equals shear force V(x); at x=5 m, shear vanishes and moment peaks at 50 kN·m.',
    f: (x) => 20 * x - 2 * x * x,
    df: (x) => 20 - 4 * x,
  },
  {
    id: 'quadratic_cable',
    titleFa: 'پروفیل کابل معلق سهموی (داده آموزشی فرضی)',
    titleEn: 'Parabolic Suspension Cable Profile (Hypothetical)',
    latex: 'y(x) = 0.08(x - 5)^2 + 1',
    derivLatex: 'y\'(x) = 0.16(x - 5)',
    xLabelFa: 'طول دهانه x (m)',
    yLabelFa: 'ارتفاع کابل y (m)',
    xUnit: 'm',
    yUnit: 'm',
    slopeUnit: 'm/m',
    domain: [0, 10],
    defaultX0: 7.5,
    civilMeaningFa: 'شیب خط مماس کابل برابر tan(θ) بوده و نسبت مؤلفه قائم به افقی کشش کابل را تعیین می‌کند.',
    civilMeaningEn: 'Tangent slope equals tan(θ), setting the vertical-to-horizontal tension ratio along the cable.',
    f: (x) => 0.08 * (x - 5) * (x - 5) + 1,
    df: (x) => 0.16 * (x - 5),
  },
  {
    id: 'harmonic_disp',
    titleFa: 'پاسخ تغییرمکان نوسانی سازه (داده آموزشی فرضی)',
    titleEn: 'Harmonic Structural Displacement (Hypothetical)',
    latex: 'u(t) = 4\\sin(0.8t)',
    derivLatex: '\\dot{u}(t) = 3.2\\cos(0.8t)',
    xLabelFa: 'زمان t (s)',
    yLabelFa: 'تغییرمکان u (cm)',
    xUnit: 's',
    yUnit: 'cm',
    slopeUnit: 'cm/s',
    domain: [0, 8],
    defaultX0: 1.5,
    civilMeaningFa: 'مشتق اول تغییرمکان نسبت به زمان، سرعت لحظه‌ای طبقه در ارتعاش لرزه‌ای است.',
    civilMeaningEn: 'First time-derivative of displacement gives instantaneous story velocity during oscillation.',
    f: (x) => 4 * Math.sin(0.8 * x),
    df: (x) => 3.2 * Math.cos(0.8 * x),
  },
  {
    id: 'exp_decay',
    titleFa: 'افت غلظت آلاینده یا اضافه فشار آب (داده آموزشی فرضی)',
    titleEn: 'First-Order Pollutant / Pore-Pressure Decay (Hypothetical)',
    latex: 'C(t) = 100e^{-0.35t}',
    derivLatex: 'C\'(t) = -35e^{-0.35t}',
    xLabelFa: 'زمان t (day)',
    yLabelFa: 'غلظت C (mg/L)',
    xUnit: 'day',
    yUnit: 'mg/L',
    slopeUnit: 'mg/(L·day)',
    domain: [0, 10],
    defaultX0: 2.0,
    civilMeaningFa: 'علامت منفی مشتق نشان‌دهنده نرخ کاهش غلظت آلاینده یا تخلیه فشار آب حفره‌ای در هر لحظه است.',
    civilMeaningEn: 'Negative tangent slope quantifies the instantaneous decay rate of pollutant concentration.',
    f: (x) => 100 * Math.exp(-0.35 * x),
    df: (x) => -35 * Math.exp(-0.35 * x),
  },
];

export interface DerivativeAnalysisResult {
  x0: number;
  dx: number;
  x1: number;
  y0: number;
  y1: number;
  secantSlope: number;
  exactSlope: number;
  absError: number;
  curvePoints: { x: number; y: number }[];
}

export function computeDerivativeAnalysis(
  presetId: DerivativePresetId,
  x0: number,
  dx: number
): DerivativeAnalysisResult {
  const preset = DERIVATIVE_PRESETS.find((p) => p.id === presetId) || DERIVATIVE_PRESETS[0];
  const [xMin, xMax] = preset.domain;
  const safeDx = Math.abs(dx) < 1e-5 ? 1e-5 : dx;
  const clampedX0 = Math.max(xMin, Math.min(xMax, x0));
  const x1 = clampedX0 + safeDx;
  const y0 = preset.f(clampedX0);
  const y1 = preset.f(x1);
  const secantSlope = (y1 - y0) / safeDx;
  const exactSlope = preset.df(clampedX0);
  const absError = Math.abs(secantSlope - exactSlope);

  const curvePoints: { x: number; y: number }[] = [];
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const x = xMin + ((xMax - xMin) * i) / N;
    curvePoints.push({ x, y: preset.f(x) });
  }

  return {
    x0: clampedX0,
    dx: safeDx,
    x1,
    y0,
    y1,
    secantSlope,
    exactSlope,
    absError,
    curvePoints,
  };
}

// ============================================================================
// LAB 2: DEFINITE INTEGRAL (RIEMANN, TRAPEZOID, SIMPSON 1/3)
// ============================================================================

export type IntegralPresetId = 'hydrostatic_dam' | 'parabolic_load' | 'flood_hydrograph' | 'cubic_beam_work';
export type IntegralMethodId = 'left' | 'right' | 'midpoint' | 'trapezoid' | 'simpson';

export interface IntegralPreset {
  id: IntegralPresetId;
  titleFa: string;
  titleEn: string;
  latex: string;
  xLabelFa: string;
  yLabelFa: string;
  xUnit: string;
  yUnit: string;
  areaUnit: string;
  defaultBounds: [number, number];
  domain: [number, number];
  civilMeaningFa: string;
  civilMeaningEn: string;
  f: (x: number) => number;
  antideriv: (x: number) => number;
}

export const INTEGRAL_PRESETS: IntegralPreset[] = [
  {
    id: 'hydrostatic_dam',
    titleFa: 'فشار هیدرواستاتیک روی دیوار سد (داده آموزشی فرضی)',
    titleEn: 'Hydrostatic Pressure on Dam Face (Hypothetical)',
    latex: 'p(y) = 9.81\\,y',
    xLabelFa: 'عمق آب y (m)',
    yLabelFa: 'فشار p(y) (kN/m²)',
    xUnit: 'm',
    yUnit: 'kN/m²',
    areaUnit: 'kN/m',
    defaultBounds: [0, 6],
    domain: [0, 8],
    civilMeaningFa: 'انتگرال فشار هیدرواستاتیک بر حسب عمق، نیروی کل افقی آب بر هر متر عرض سد (F = ½γH²) را می‌دهد.',
    civilMeaningEn: 'Integrating pressure over depth yields total hydrostatic thrust per unit width (F = ½γH²).',
    f: (y) => 9.81 * y,
    antideriv: (y) => 0.5 * 9.81 * y * y,
  },
  {
    id: 'parabolic_load',
    titleFa: 'بار گسترده سهموی روی دهانه تیر (داده آموزشی فرضی)',
    titleEn: 'Parabolic Distributed Load on Beam (Hypothetical)',
    latex: 'w(x) = 3x^2 + 4',
    xLabelFa: 'موقعیت x (m)',
    yLabelFa: 'شدت بار w(x) (kN/m)',
    xUnit: 'm',
    yUnit: 'kN/m',
    areaUnit: 'kN',
    defaultBounds: [0, 4],
    domain: [0, 5],
    civilMeaningFa: 'مساحت زیر منحنی بار گسترده برابر نیروی برآیند کل وارد بر تیر است.',
    civilMeaningEn: 'Area under distributed load w(x) equals the total resultant force on the beam.',
    f: (x) => 3 * x * x + 4,
    antideriv: (x) => x * x * x + 4 * x,
  },
  {
    id: 'flood_hydrograph',
    titleFa: 'هیدروگراف رواناب سیلاب سینوسی (داده آموزشی فرضی)',
    titleEn: 'Sinusoidal Flood Hydrograph (Hypothetical)',
    latex: 'Q(t) = 12\\sin\\!\\left(\\dfrac{\\pi t}{6}\\right) + 2',
    xLabelFa: 'زمان t (hr)',
    yLabelFa: 'دبی Q(t) (m³/s)',
    xUnit: 'hr',
    yUnit: 'm³/s',
    areaUnit: 'm³/s·hr',
    defaultBounds: [0, 6],
    domain: [0, 6],
    civilMeaningFa: 'انتگرال دبی بر حسب زمان (با ضرب در ۳۶۰۰ ثانیه) حجم کل آب سیلاب ورودی به مخزن را می‌دهد.',
    civilMeaningEn: 'Integrating discharge Q(t) over time yields total flood runoff volume entering a reservoir.',
    f: (t) => 12 * Math.sin((Math.PI * t) / 6) + 2,
    antideriv: (t) => -(72 / Math.PI) * Math.cos((Math.PI * t) / 6) + 2 * t,
  },
  {
    id: 'cubic_beam_work',
    titleFa: 'منحنی نیرو-تغییرمکان غیرخطی (کار کرنشی)',
    titleEn: 'Nonlinear Force–Displacement Curve (Strain Work)',
    latex: 'F(u) = 0.5u^3 + 2u',
    xLabelFa: 'تغییرمکان u (m)',
    yLabelFa: 'نیرو F(u) (kN)',
    xUnit: 'm',
    yUnit: 'kN',
    areaUnit: 'kN·m (kJ)',
    defaultBounds: [0, 4],
    domain: [0, 5],
    civilMeaningFa: 'انتگرال نیرو نسبت به تغییرمکان برابر کار انجام‌شده یا انرژی جذب‌شده توسط عضو سازه‌ای است (توجه: سیمپسون برای درجه ۳ دقیق است).',
    civilMeaningEn: 'Integrating force over displacement yields absorbed strain energy (Simpson 1/3 is exact for cubics).',
    f: (u) => 0.5 * u * u * u + 2 * u,
    antideriv: (u) => 0.125 * Math.pow(u, 4) + u * u,
  },
];

export interface IntegralSlice {
  x0: number;
  x1: number;
  yLeft: number;
  yRight: number;
  yMid: number;
}

export interface IntegralAnalysisResult {
  a: number;
  b: number;
  n: number;
  h: number;
  exactArea: number;
  approxArea: number;
  absError: number;
  relErrorPct: number;
  allMethods: Record<IntegralMethodId, number>;
  slices: IntegralSlice[];
  curvePoints: { x: number; y: number }[];
}

export function computeIntegralAnalysis(
  presetId: IntegralPresetId,
  method: IntegralMethodId,
  aInput: number,
  bInput: number,
  nInput: number
): IntegralAnalysisResult {
  const preset = INTEGRAL_PRESETS.find((p) => p.id === presetId) || INTEGRAL_PRESETS[0];
  const a = Math.min(aInput, bInput);
  const b = Math.max(aInput, bInput);
  const safeN = Math.max(2, Math.min(64, Math.round(nInput)));
  const evenN = safeN % 2 === 0 ? safeN : safeN + 1;
  const n = method === 'simpson' ? evenN : safeN;
  const h = (b - a) / n;

  const exactArea = preset.antideriv(b) - preset.antideriv(a);

  let leftSum = 0;
  let rightSum = 0;
  let midSum = 0;
  let trapSum = 0;
  const slices: IntegralSlice[] = [];

  for (let i = 0; i < n; i++) {
    const x0 = a + i * h;
    const x1 = x0 + h;
    const xm = 0.5 * (x0 + x1);
    const yL = preset.f(x0);
    const yR = preset.f(x1);
    const yM = preset.f(xm);
    leftSum += yL * h;
    rightSum += yR * h;
    midSum += yM * h;
    trapSum += 0.5 * (yL + yR) * h;
    slices.push({ x0, x1, yLeft: yL, yRight: yR, yMid: yM });
  }

  // Simpson 1/3 requires even intervals
  const hS = (b - a) / evenN;
  let simpSum = preset.f(a) + preset.f(b);
  for (let i = 1; i < evenN; i++) {
    const xi = a + i * hS;
    simpSum += (i % 2 === 0 ? 2 : 4) * preset.f(xi);
  }
  const simpsonArea = (hS / 3) * simpSum;

  const allMethods: Record<IntegralMethodId, number> = {
    left: leftSum,
    right: rightSum,
    midpoint: midSum,
    trapezoid: trapSum,
    simpson: simpsonArea,
  };

  const approxArea = allMethods[method];
  const absError = Math.abs(approxArea - exactArea);
  const relErrorPct = Math.abs(exactArea) > 1e-9 ? (absError / Math.abs(exactArea)) * 100 : 0;

  const [domMin, domMax] = preset.domain;
  const curvePoints: { x: number; y: number }[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = domMin + ((domMax - domMin) * i) / 80;
    curvePoints.push({ x, y: preset.f(x) });
  }

  return {
    a,
    b,
    n,
    h,
    exactArea,
    approxArea,
    absError,
    relErrorPct,
    allMethods,
    slices,
    curvePoints,
  };
}

// ============================================================================
// LAB 3: MULTIVARIABLE GRADIENT, CONTOURS & DIRECTIONAL DERIVATIVE
// ============================================================================

export type MultivarPresetId = 'seepage_head' | 'terrain_hill' | 'saddle_stress';

export interface MultivarPreset {
  id: MultivarPresetId;
  titleFa: string;
  titleEn: string;
  latex: string;
  gradLatex: string;
  unit: string;
  civilMeaningFa: string;
  civilMeaningEn: string;
  f: (x: number, y: number) => number;
  fx: (x: number, y: number) => number;
  fy: (x: number, y: number) => number;
}

export const MULTIVAR_PRESETS: MultivarPreset[] = [
  {
    id: 'seepage_head',
    titleFa: 'هد هیدرولیکی نشت آب زیرزمینی h(x,y) (داده آموزشی فرضی)',
    titleEn: 'Groundwater Seepage Head h(x,y) (Hypothetical)',
    latex: 'h(x,y) = 20 - 0.5x^2 - 0.3y^2',
    gradLatex: '\\nabla h = (-x,\\,-0.6y)',
    unit: 'm',
    civilMeaningFa: 'طبق قانون دارسی (v = -k∇h)، آب دقیقاً عمود بر خطوط هم‌پتانسیل و در جهت مخالف گرادیان جریان می‌یابد.',
    civilMeaningEn: 'By Darcy law (v = -k∇h), seepage flows perpendicular to equipotential contours opposite ∇h.',
    f: (x, y) => 20 - 0.5 * x * x - 0.3 * y * y,
    fx: (x) => -x,
    fy: (_, y) => -0.6 * y,
  },
  {
    id: 'terrain_hill',
    titleFa: 'سطح توپوگرافی تپه و شیب زهکشی z(x,y) (داده آموزشی فرضی)',
    titleEn: 'Topographic Elevation z(x,y) (Hypothetical)',
    latex: 'z(x,y) = 15 - 0.4(x-1)^2 - 0.6(y+0.5)^2',
    gradLatex: '\\nabla z = (-0.8(x-1),\\,-1.2(y+0.5))',
    unit: 'm',
    civilMeaningFa: 'بردار گرادیان جهت تندترین صعود روی نقشه توپوگرافی است و رواناب سطحی در جهت −∇z سرازیر می‌شود.',
    civilMeaningEn: 'Gradient points uphill along steepest ascent; stormwater drains downhill along -∇z.',
    f: (x, y) => 15 - 0.4 * (x - 1) * (x - 1) - 0.6 * (y + 0.5) * (y + 0.5),
    fx: (x) => -0.8 * (x - 1),
    fy: (_, y) => -1.2 * (y + 0.5),
  },
  {
    id: 'saddle_stress',
    titleFa: 'میدان تنش زینی اطراف بازشو/تونل σ(x,y) (داده آموزشی فرضی)',
    titleEn: 'Saddle Stress Field σ(x,y) (Hypothetical)',
    latex: '\\sigma(x,y) = 10 + 0.6x^2 - 0.6y^2',
    gradLatex: '\\nabla \\sigma = (1.2x,\\,-1.2y)',
    unit: 'MPa',
    civilMeaningFa: 'در نقطه زینی (0,0) گرادیان صفر است ولی نه بیشینه و نه کمینه است (تنش در یک محور افزایش و در محور عمود کاهش می‌یابد).',
    civilMeaningEn: 'At saddle point (0,0), ∇σ = 0 yet stress rises along x and falls along y.',
    f: (x, y) => 10 + 0.6 * x * x - 0.6 * y * y,
    fx: (x) => 1.2 * x,
    fy: (_, y) => -1.2 * y,
  },
];

export interface MultivarAnalysisResult {
  x: number;
  y: number;
  thetaDeg: number;
  value: number;
  fx: number;
  fy: number;
  gradMag: number;
  gradAngleDeg: number;
  ux: number;
  uy: number;
  directionalDeriv: number;
  grid: { x: number; y: number; val: number }[];
  minVal: number;
  maxVal: number;
}

export function computeMultivarAnalysis(
  presetId: MultivarPresetId,
  x: number,
  y: number,
  thetaDeg: number
): MultivarAnalysisResult {
  const preset = MULTIVAR_PRESETS.find((p) => p.id === presetId) || MULTIVAR_PRESETS[0];
  const value = preset.f(x, y);
  const fx = preset.fx(x, y);
  const fy = preset.fy(x, y);
  const gradMag = Math.hypot(fx, fy);
  const gradAngleDeg = (Math.atan2(fy, fx) * 180) / Math.PI;
  const rad = (thetaDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const directionalDeriv = fx * ux + fy * uy;

  const grid: { x: number; y: number; val: number }[] = [];
  let minVal = Infinity;
  let maxVal = -Infinity;
  const steps = 20;
  for (let iy = 0; iy <= steps; iy++) {
    const gy = -4 + (8 * iy) / steps;
    for (let ix = 0; ix <= steps; ix++) {
      const gx = -4 + (8 * ix) / steps;
      const val = preset.f(gx, gy);
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
      grid.push({ x: gx, y: gy, val });
    }
  }

  return {
    x,
    y,
    thetaDeg,
    value,
    fx,
    fy,
    gradMag,
    gradAngleDeg,
    ux,
    uy,
    directionalDeriv,
    grid,
    minVal,
    maxVal,
  };
}
