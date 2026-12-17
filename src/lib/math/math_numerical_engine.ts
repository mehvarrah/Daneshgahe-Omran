/**
 * Pure Numerical Methods & Scientific Computing Engine for Faculty 12 (Phase 6 — Tracks G & J)
 * Powers Virtual Lab 9 (Euler vs. Heun vs. RK4 ODE Comparison) and
 * Virtual Lab 10 (Truncation vs. Round-off Error & Stiffness Conditioning),
 * plus unit-testable core algorithms (Root-Finding, Colebrook-White, Quadrature, Gauss-Seidel).
 *
 * All numerical presets represent hypothetical educational civil engineering data («داده آموزشی فرضی»).
 */

export type OdeNumericPresetId = 'bod_decay' | 'tank_relaxation' | 'stiff_cooling';

export interface OdeNumericPresetMeta {
  id: OdeNumericPresetId;
  titleFa: string;
  titleEn: string;
  equationLatex: string;
  exactLatex: string;
  civilContextFa: string;
  civilContextEn: string;
  y0Default: number;
  kDefault: number;
  kMin: number;
  kMax: number;
  kStep: number;
  tEnd: number;
  hDefault: number;
  yUnitFa: string;
  yUnitEn: string;
  tUnitFa: string;
  tUnitEn: string;
}

export const ODE_NUMERIC_PRESETS: OdeNumericPresetMeta[] = [
  {
    id: 'bod_decay',
    titleFa: 'افت آلاینده BOD در رودخانه (مرتبه اول)',
    titleEn: 'First-Order River BOD Decay',
    equationLatex: "\\frac{dy}{dt} = -k\\,y, \\quad y(0) = y_0",
    exactLatex: 'y(t) = y_0\\,e^{-kt}',
    civilContextFa: 'داده آموزشی فرضی: کاهش غلظت BOD (mg/L) در پایین‌دست تخلیه فاضلاب؛ برای تست آستانه ناپایداری اویلر (kh > 2).',
    civilContextEn: 'Hypothetical educational data: BOD concentration decay (mg/L) demonstrating Euler stability limit kh <= 2.',
    y0Default: 100,
    kDefault: 0.8,
    kMin: 0.2,
    kMax: 3.0,
    kStep: 0.1,
    tEnd: 6,
    hDefault: 0.5,
    yUnitFa: 'mg/L',
    yUnitEn: 'mg/L',
    tUnitFa: 'روز',
    tUnitEn: 'days',
  },
  {
    id: 'tank_relaxation',
    titleFa: 'تراز آب مخزن ذخیره با ورودی ثابت',
    titleEn: 'Storage Tank Level with Constant Inflow',
    equationLatex: "\\frac{dh}{dt} = k\\,(h_{\\infty} - h), \\quad h_{\\infty} = 8\\,\\text{m}",
    exactLatex: 'h(t) = 8 + (h_0 - 8)\\,e^{-kt}',
    civilContextFa: 'داده آموزشی فرضی: پر شدن مخزن تا تراز ماندگار 8 متر و مقایسه خطای انباشته اویلر با رانگ-کوتا.',
    civilContextEn: 'Hypothetical educational data: reservoir level approaching 8 m equilibrium comparing Euler vs. RK4 error.',
    y0Default: 2.0,
    kDefault: 0.6,
    kMin: 0.2,
    kMax: 2.5,
    kStep: 0.1,
    tEnd: 8,
    hDefault: 0.8,
    yUnitFa: 'm',
    yUnitEn: 'm',
    tUnitFa: 'ساعت',
    tUnitEn: 'hr',
  },
  {
    id: 'stiff_cooling',
    titleFa: 'خنک‌شدن سریع هسته بتن حجیم (معادله نسبتاً سفت)',
    titleEn: 'Rapid Mass Concrete Core Cooling (Moderately Stiff)',
    equationLatex: "\\frac{dT}{dt} = -k\\,(T - 20) + 12\\,e^{-0.5t}",
    exactLatex: 'T(t) = 20 + \\left(T_0 - 20 - \\frac{12}{k-0.5}\\right)e^{-kt} + \\frac{12}{k-0.5}e^{-0.5t}',
    civilContextFa: 'داده آموزشی فرضی: مدل ساده گرمایش هیدراتاسیون و خنک‌شدن بتن حجیم (دمای محیط 20°C)؛ مناسب مشاهده نوسان مصنوعی اویلر در گام بزرگ.',
    civilContextEn: 'Hypothetical educational data: simplified hydration heat + cooling model showing Euler oscillation at large step sizes.',
    y0Default: 55,
    kDefault: 2.0,
    kMin: 0.8,
    kMax: 4.0,
    kStep: 0.2,
    tEnd: 5,
    hDefault: 0.5,
    yUnitFa: '°C',
    yUnitEn: '°C',
    tUnitFa: 'روز',
    tUnitEn: 'days',
  },
];

export interface OdeNumericPoint {
  t: number;
  exact: number;
  euler: number;
  heun: number;
  rk4: number;
  errEuler: number;
  errHeun: number;
  errRk4: number;
}

export interface OdeComparisonResult {
  preset: OdeNumericPresetMeta;
  h: number;
  k: number;
  y0: number;
  stepsCount: number;
  eulerStabilityFactor: number; // |1 - k*h|
  isEulerOscillatory: boolean;  // 1 - k*h < 0
  isEulerUnstable: boolean;     // |1 - k*h| > 1
  exactCurve: { t: number; y: number }[];
  points: OdeNumericPoint[];
  maxErrEuler: number;
  maxErrHeun: number;
  maxErrRk4: number;
  finalErrEuler: number;
  finalErrHeun: number;
  finalErrRk4: number;
  convergenceTable: {
    h: number;
    errEuler: number;
    errHeun: number;
    errRk4: number;
  }[];
}

function makeOdeRhsAndExact(
  presetId: OdeNumericPresetId,
  y0: number,
  k: number
): { rhs: (t: number, y: number) => number; exact: (t: number) => number } {
  if (presetId === 'tank_relaxation') {
    const hInf = 8;
    return {
      rhs: (_t, y) => k * (hInf - y),
      exact: (t) => hInf + (y0 - hInf) * Math.exp(-k * t),
    };
  }
  if (presetId === 'stiff_cooling') {
    const tAmb = 20;
    const rhs = (t: number, y: number) => -k * (y - tAmb) + 12 * Math.exp(-0.5 * t);
    const exact = (t: number) => {
      if (Math.abs(k - 0.5) < 1e-9) {
        return tAmb + (y0 - tAmb + 12 * t) * Math.exp(-0.5 * t);
      }
      const c = 12 / (k - 0.5);
      return tAmb + (y0 - tAmb - c) * Math.exp(-k * t) + c * Math.exp(-0.5 * t);
    };
    return { rhs, exact };
  }
  // bod_decay
  return {
    rhs: (_t, y) => -k * y,
    exact: (t) => y0 * Math.exp(-k * t),
  };
}

function integrateSingleRun(
  rhs: (t: number, y: number) => number,
  exact: (t: number) => number,
  y0: number,
  tEnd: number,
  h: number
): OdeNumericPoint[] {
  const safeH = Math.max(0.02, Math.min(tEnd, h));
  const nSteps = Math.max(1, Math.min(400, Math.round(tEnd / safeH)));
  const dt = tEnd / nSteps;

  const pts: OdeNumericPoint[] = [];
  let yEuler = y0;
  let yHeun = y0;
  let yRk4 = y0;

  pts.push({
    t: 0,
    exact: y0,
    euler: y0,
    heun: y0,
    rk4: y0,
    errEuler: 0,
    errHeun: 0,
    errRk4: 0,
  });

  for (let i = 0; i < nSteps; i++) {
    const t = i * dt;
    const tNext = (i + 1) * dt;

    // Explicit Euler (O(h))
    const fE = rhs(t, yEuler);
    yEuler = yEuler + dt * fE;

    // Heun / Improved Euler (RK2, O(h^2))
    const k1H = rhs(t, yHeun);
    const yPred = yHeun + dt * k1H;
    const k2H = rhs(tNext, yPred);
    yHeun = yHeun + (dt / 2) * (k1H + k2H);

    // Classical Runge-Kutta (RK4, O(h^4))
    const k1 = rhs(t, yRk4);
    const k2 = rhs(t + 0.5 * dt, yRk4 + 0.5 * dt * k1);
    const k3 = rhs(t + 0.5 * dt, yRk4 + 0.5 * dt * k2);
    const k4 = rhs(tNext, yRk4 + dt * k3);
    yRk4 = yRk4 + (dt / 6) * (k1 + 2 * k2 + 2 * k3 + k4);

    // Clamp extreme divergence for chart stability while retaining numerical magnitude up to 1e6
    const clampVal = (v: number) => (Number.isFinite(v) ? Math.max(-1e6, Math.min(1e6, v)) : 1e6);
    yEuler = clampVal(yEuler);
    yHeun = clampVal(yHeun);
    yRk4 = clampVal(yRk4);

    const ex = exact(tNext);
    pts.push({
      t: tNext,
      exact: ex,
      euler: yEuler,
      heun: yHeun,
      rk4: yRk4,
      errEuler: Math.abs(yEuler - ex),
      errHeun: Math.abs(yHeun - ex),
      errRk4: Math.abs(yRk4 - ex),
    });
  }

  return pts;
}

export function solveOdeComparison(
  presetId: OdeNumericPresetId,
  y0: number,
  k: number,
  h: number
): OdeComparisonResult {
  const preset = ODE_NUMERIC_PRESETS.find((p) => p.id === presetId) || ODE_NUMERIC_PRESETS[0];
  const safeK = Math.max(0.05, Math.min(10, k));
  const safeH = Math.max(0.05, Math.min(preset.tEnd, h));
  const { rhs, exact } = makeOdeRhsAndExact(preset.id, y0, safeK);

  const points = integrateSingleRun(rhs, exact, y0, preset.tEnd, safeH);
  const actualDt = points.length > 1 ? points[1].t - points[0].t : safeH;

  // High-resolution exact reference curve
  const exactSamples = 120;
  const exactCurve: { t: number; y: number }[] = [];
  for (let i = 0; i <= exactSamples; i++) {
    const t = (i / exactSamples) * preset.tEnd;
    exactCurve.push({ t, y: exact(t) });
  }

  const maxErrEuler = Math.max(...points.map((p) => p.errEuler));
  const maxErrHeun = Math.max(...points.map((p) => p.errHeun));
  const maxErrRk4 = Math.max(...points.map((p) => p.errRk4));
  const last = points[points.length - 1];

  // Step-halving convergence table (h0, h0/2, h0/4, h0/8)
  const baseH = Math.min(preset.tEnd / 2, Math.max(0.4, actualDt));
  const convergenceTable = [1, 2, 4, 8].map((div) => {
    const hTry = baseH / div;
    const run = integrateSingleRun(rhs, exact, y0, preset.tEnd, hTry);
    const fin = run[run.length - 1];
    return {
      h: run.length > 1 ? run[1].t - run[0].t : hTry,
      errEuler: fin.errEuler,
      errHeun: fin.errHeun,
      errRk4: fin.errRk4,
    };
  });

  const amp = 1 - safeK * actualDt;
  return {
    preset,
    h: actualDt,
    k: safeK,
    y0,
    stepsCount: points.length - 1,
    eulerStabilityFactor: Math.abs(amp),
    isEulerOscillatory: amp < 0,
    isEulerUnstable: Math.abs(amp) > 1,
    exactCurve,
    points,
    maxErrEuler,
    maxErrHeun,
    maxErrRk4,
    finalErrEuler: last.errEuler,
    finalErrHeun: last.errHeun,
    finalErrRk4: last.errRk4,
    convergenceTable,
  };
}

// ============================================================================
// LAB 10A: Finite-Difference Truncation vs. Floating-Point Round-off Error
// ============================================================================

export interface FiniteDiffErrorPoint {
  log10H: number;
  h: number;
  forwardErr: number;
  centralErr: number;
  truncForwardTheory: number;
  truncCentralTheory: number;
  roundoffTheory: number;
}

export interface FiniteDiffErrorAnalysis {
  x0: number;
  sigDigits: number;
  machineEps: number;
  exactDeriv: number;
  selectedH: number;
  selectedForwardVal: number;
  selectedCentralVal: number;
  selectedForwardErr: number;
  selectedCentralErr: number;
  optimalHForward: number;
  optimalHCentral: number;
  dominantRegime: 'truncation' | 'optimal_zone' | 'roundoff';
  curve: FiniteDiffErrorPoint[];
}

/** Round a floating-point number to `sigDigits` base-10 significant digits to simulate finite precision. */
export function roundToSigDigits(val: number, sigDigits: number): number {
  if (val === 0 || !Number.isFinite(val)) return 0;
  if (sigDigits >= 15.5) return val;
  const clamped = Math.max(3, Math.min(15, Math.round(sigDigits)));
  return Number(val.toPrecision(clamped));
}

export function computeFiniteDiffErrorCurve(
  selectedLog10H: number,
  sigDigits: number,
  x0 = 1.0
): FiniteDiffErrorAnalysis {
  // Smooth test function: f(x) = sin(x) + 0.5 * exp(0.5*x)
  // f'(x) = cos(x) + 0.25 * exp(0.5*x)
  // f''(x) = -sin(x) + 0.125 * exp(0.5*x)
  // f'''(x) = -cos(x) + 0.0625 * exp(0.5*x)
  const f = (x: number) => Math.sin(x) + 0.5 * Math.exp(0.5 * x);
  const exactDeriv = Math.cos(x0) + 0.25 * Math.exp(0.5 * x0);
  const f2 = Math.abs(-Math.sin(x0) + 0.125 * Math.exp(0.5 * x0));
  const f3 = Math.abs(-Math.cos(x0) + 0.0625 * Math.exp(0.5 * x0));
  const fVal = Math.abs(f(x0));

  const safeDigits = Math.max(4, Math.min(16, Math.round(sigDigits)));
  const machineEps = safeDigits >= 16 ? Number.EPSILON : 0.5 * Math.pow(10, 1 - safeDigits);

  const evalAt = (h: number) => {
    const fPlus = roundToSigDigits(f(x0 + h), safeDigits);
    const fBase = roundToSigDigits(f(x0), safeDigits);
    const fMinus = roundToSigDigits(f(x0 - h), safeDigits);
    const fwd = (fPlus - fBase) / h;
    const cen = (fPlus - fMinus) / (2 * h);
    return {
      fwd,
      cen,
      fwdErr: Math.max(1e-16, Math.abs(fwd - exactDeriv)),
      cenErr: Math.max(1e-16, Math.abs(cen - exactDeriv)),
    };
  };

  const curve: FiniteDiffErrorPoint[] = [];
  for (let exp = -1; exp >= -14; exp -= 0.5) {
    const h = Math.pow(10, exp);
    const ev = evalAt(h);
    const truncFwd = 0.5 * f2 * h;
    const truncCen = (1 / 6) * f3 * h * h;
    const roundoff = (2 * machineEps * fVal) / h;
    curve.push({
      log10H: exp,
      h,
      forwardErr: ev.fwdErr,
      centralErr: ev.cenErr,
      truncForwardTheory: truncFwd,
      truncCentralTheory: truncCen,
      roundoffTheory: roundoff,
    });
  }

  const optimalHForward = Math.sqrt((4 * machineEps * fVal) / Math.max(1e-9, f2));
  const optimalHCentral = Math.cbrt((3 * machineEps * fVal) / Math.max(1e-9, f3));

  const clampedLogH = Math.max(-14, Math.min(-1, selectedLog10H));
  const selectedH = Math.pow(10, clampedLogH);
  const sel = evalAt(selectedH);

  let dominantRegime: 'truncation' | 'optimal_zone' | 'roundoff' = 'optimal_zone';
  const ratioToOpt = Math.log10(selectedH / optimalHCentral);
  if (ratioToOpt > 0.7) dominantRegime = 'truncation';
  else if (ratioToOpt < -0.7) dominantRegime = 'roundoff';

  return {
    x0,
    sigDigits: safeDigits,
    machineEps,
    exactDeriv,
    selectedH,
    selectedForwardVal: sel.fwd,
    selectedCentralVal: sel.cen,
    selectedForwardErr: sel.fwdErr,
    selectedCentralErr: sel.cenErr,
    optimalHForward,
    optimalHCentral,
    dominantRegime,
    curve,
  };
}

// ============================================================================
// LAB 10B: Ill-Conditioned 2-DOF Structural Stiffness System (k1/k2 Ratio)
// ============================================================================

export interface StiffnessConditioningResult {
  k1: number;
  k2: number;
  ratio: number; // k1 / k2
  lambdaMin: number;
  lambdaMax: number;
  conditionNumber: number;
  digitsLost: number;
  exactU: [number, number];
  perturbedU: [number, number];
  relForcePerturb: number;
  relDispError: number;
  amplificationFactor: number;
  severity: 'well_conditioned' | 'moderate' | 'ill_conditioned';
}

/**
 * Two springs in series: node 1 anchored via k1, node 2 attached to node 1 via k2.
 * K = [[k1 + k2, -k2], [-k2, k2]] (symmetric positive definite).
 * Force F = [0, 100] kN (exact u1 = F2/k1, u2 = F2*(1/k1 + 1/k2)).
 * Perturbation dF = [relPerturb * 100, 0] tests sensitivity along the stiff DOF!
 */
export function analyzeStiffnessConditioning(
  log10Ratio: number,
  relForcePerturb = 1e-4
): StiffnessConditioningResult {
  const clampedExp = Math.max(0, Math.min(7, log10Ratio));
  const ratio = Math.pow(10, clampedExp);
  const k2 = 100; // kN/m (soft element)
  const k1 = k2 * ratio; // kN/m (stiff element)

  // Symmetric 2x2 eigenvalues of K = [[k1+k2, -k2], [-k2, k2]]
  const tr = k1 + 2 * k2;
  const det = k1 * k2;
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
  const lambdaMax = 0.5 * (tr + disc);
  const lambdaMin = det / lambdaMax;
  const conditionNumber = lambdaMax / lambdaMin;
  const digitsLost = Math.log10(conditionNumber);

  // Solve K u = F with worst-case aligned force F along stiff eigenvector vs perturbation along soft eigenvector
  // For transparent civil meaning, load node 1 with F1 = 100 kN (small displacement u1 = 100/k1, u2 = 100/k1)
  // and add tiny perturbation dF2 = relForcePerturb * 100 kN on the soft tip node 2!
  const f1 = 100;
  const f2 = 0;
  const exactU1 = f1 / k1;
  const exactU2 = exactU1;

  const df2 = relForcePerturb * f1;
  const pertU1 = (f1 + df2) / k1;
  const pertU2 = pertU1 + df2 / k2;

  const normU = Math.hypot(exactU1, exactU2);
  const normDu = Math.hypot(pertU1 - exactU1, pertU2 - exactU2);
  const relDispError = normU > 0 ? normDu / normU : 0;
  const amplificationFactor = relForcePerturb > 0 ? relDispError / relForcePerturb : 0;

  let severity: 'well_conditioned' | 'moderate' | 'ill_conditioned' = 'well_conditioned';
  if (conditionNumber >= 1e5) severity = 'ill_conditioned';
  else if (conditionNumber >= 1e3) severity = 'moderate';

  return {
    k1,
    k2,
    ratio,
    lambdaMin,
    lambdaMax,
    conditionNumber,
    digitsLost,
    exactU: [exactU1, exactU2],
    perturbedU: [pertU1, pertU2],
    relForcePerturb,
    relDispError,
    amplificationFactor,
    severity,
  };
}

// ============================================================================
// Core Unit-Testable Numerical Algorithms (Track G Reference Implementations)
// ============================================================================

export interface RootFindingResult {
  root: number;
  iterations: number;
  residual: number;
  converged: boolean;
}

export function solveBisection(
  f: (x: number) => number,
  a0: number,
  b0: number,
  tol = 1e-8,
  maxIter = 80
): RootFindingResult {
  let a = a0;
  let b = b0;
  let fa = f(a);
  let fb = f(b);
  if (fa * fb > 0) {
    return { root: NaN, iterations: 0, residual: NaN, converged: false };
  }
  let mid = 0.5 * (a + b);
  let fm = f(mid);
  let iter = 0;
  while (iter < maxIter && 0.5 * (b - a) > tol && Math.abs(fm) > tol) {
    iter++;
    if (fa * fm <= 0) {
      b = mid;
      fb = fm;
    } else {
      a = mid;
      fa = fm;
    }
    mid = 0.5 * (a + b);
    fm = f(mid);
  }
  return { root: mid, iterations: iter, residual: Math.abs(fm), converged: Math.abs(fm) <= tol || 0.5 * (b - a) <= tol };
}

export function solveNewtonRaphson(
  f: (x: number) => number,
  df: (x: number) => number,
  x0: number,
  tol = 1e-10,
  maxIter = 50
): RootFindingResult {
  let x = x0;
  for (let iter = 1; iter <= maxIter; iter++) {
    const fx = f(x);
    if (Math.abs(fx) <= tol) {
      return { root: x, iterations: iter - 1, residual: Math.abs(fx), converged: true };
    }
    const dfx = df(x);
    if (Math.abs(dfx) < 1e-14) {
      return { root: x, iterations: iter, residual: Math.abs(fx), converged: false };
    }
    const xNext = x - fx / dfx;
    if (Math.abs(xNext - x) <= tol) {
      return { root: xNext, iterations: iter, residual: Math.abs(f(xNext)), converged: true };
    }
    x = xNext;
  }
  return { root: x, iterations: maxIter, residual: Math.abs(f(x)), converged: false };
}

/**
 * Solve implicit Colebrook-White pipe friction factor f for turbulent flow:
 * 1/sqrt(f) = -2 * log10( (eps/D)/3.7 + 2.51/(Re * sqrt(f)) )
 */
export function solveColebrookFriction(Re: number, relRoughness: number): RootFindingResult {
  // Let u = 1 / sqrt(f) -> g(u) = u + 2 * log10(relRoughness/3.7 + 2.51 * u / Re) = 0
  const ln10 = Math.LN10;
  const g = (u: number) => u + 2 * Math.log10(relRoughness / 3.7 + (2.51 * u) / Re);
  const dg = (u: number) => {
    const arg = relRoughness / 3.7 + (2.51 * u) / Re;
    return 1 + (2 / ln10) * ((2.51 / Re) / arg);
  };
  // Haaland initial guess for 1/sqrt(f)
  const u0 = -1.8 * Math.log10(Math.pow(relRoughness / 3.7, 1.11) + 6.9 / Re);
  const res = solveNewtonRaphson(g, dg, Math.max(2, u0), 1e-12, 30);
  const fVal = 1 / (res.root * res.root);
  return {
    root: fVal,
    iterations: res.iterations,
    residual: res.residual,
    converged: res.converged,
  };
}

export function integrateCompositeTrapezoid(
  f: (x: number) => number,
  a: number,
  b: number,
  n: number
): number {
  const N = Math.max(1, Math.round(n));
  const h = (b - a) / N;
  let sum = 0.5 * (f(a) + f(b));
  for (let i = 1; i < N; i++) {
    sum += f(a + i * h);
  }
  return sum * h;
}

export function integrateCompositeSimpson(
  f: (x: number) => number,
  a: number,
  b: number,
  nEven: number
): number {
  const N = Math.max(2, Math.round(nEven) % 2 === 0 ? Math.round(nEven) : Math.round(nEven) + 1);
  const h = (b - a) / N;
  let sum = f(a) + f(b);
  for (let i = 1; i < N; i++) {
    sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
  }
  return (sum * h) / 3;
}

export function integrateGaussLegendre2Pt(
  f: (x: number) => number,
  a: number,
  b: number
): number {
  const mid = 0.5 * (a + b);
  const half = 0.5 * (b - a);
  const gp = 1 / Math.sqrt(3);
  return half * (f(mid - half * gp) + f(mid + half * gp));
}

export function solveGaussSeidel(
  A: number[][],
  b: number[],
  tol = 1e-8,
  maxIter = 200
): { x: number[]; iterations: number; residualInf: number; converged: boolean } {
  const n = b.length;
  const x = new Array<number>(n).fill(0);
  for (let iter = 1; iter <= maxIter; iter++) {
    let maxDiff = 0;
    for (let i = 0; i < n; i++) {
      let sum = b[i];
      for (let j = 0; j < n; j++) {
        if (j !== i) sum -= A[i][j] * x[j];
      }
      const nextXi = sum / A[i][i];
      maxDiff = Math.max(maxDiff, Math.abs(nextXi - x[i]));
      x[i] = nextXi;
    }
    if (maxDiff <= tol) {
      let resInf = 0;
      for (let i = 0; i < n; i++) {
        let ax = 0;
        for (let j = 0; j < n; j++) ax += A[i][j] * x[j];
        resInf = Math.max(resInf, Math.abs(ax - b[i]));
      }
      return { x, iterations: iter, residualInf: resInf, converged: true };
    }
  }
  return { x, iterations: maxIter, residualInf: NaN, converged: false };
}
