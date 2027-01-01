import type {
  BeamLoadType,
  IntegralLoadType,
  LimitMode,
  RiemannRule,
  TrussLoadCase,
} from './auto_presentation_types';

/**
 * Computes a safe bounded watchdog timer (ms) so auto-advance never hangs
 * if the browser `<audio>` element fails to dispatch `'ended'`.
 */
export function computeWatchdogTimeoutMs(
  audioDurationSec: number | null | undefined,
  estimatedDurationSec: number,
  currentTimeSec = 0,
  isAudioActive = true
): number {
  const safeEstimated =
    Number.isFinite(estimatedDurationSec) && estimatedDurationSec > 0 ? estimatedDurationSec : 16;
  const baseSec =
    isAudioActive &&
    typeof audioDurationSec === 'number' &&
    Number.isFinite(audioDurationSec) &&
    audioDurationSec > 0.5
      ? audioDurationSec
      : safeEstimated;
  const elapsed = Number.isFinite(currentTimeSec) && currentTimeSec > 0 ? currentTimeSec : 0;
  const remainingSec = Math.max(0.5, baseSec - elapsed);
  const graceSec = isAudioActive ? 2.5 : 0.25;
  const totalMs = Math.round((remainingSec + graceSec) * 1000);
  return Math.min(180_000, Math.max(2_000, totalMs));
}

// =============================================================================
// 1. DERIVATIVE (f12_b2 — pilot deck unchanged)
// =============================================================================

export interface DerivativeSimState {
  x0: number;
  y0: number;
  dx: number;
  x1: number;
  y1: number;
  dy: number;
  secantSlope: number;
  tangentSlope: number;
  isCriticalPoint: boolean;
}

export function computeDerivativeState(x0: number, dx: number): DerivativeSimState {
  const clampedX0 = Math.max(-2.5, Math.min(2.5, Number.isFinite(x0) ? x0 : 0));
  const clampedDx = Math.max(0.05, Math.min(1.5, Number.isFinite(dx) ? dx : 0.5));
  const y0 = clampedX0 * clampedX0;
  const x1 = clampedX0 + clampedDx;
  const y1 = x1 * x1;
  const dy = y1 - y0;
  const secantSlope = dy / clampedDx;
  const tangentSlope = 2 * clampedX0;
  const isCriticalPoint = Math.abs(tangentSlope) < 0.15;
  return {
    x0: clampedX0,
    y0,
    dx: clampedDx,
    x1,
    y1,
    dy,
    secantSlope,
    tangentSlope,
    isCriticalPoint,
  };
}

// =============================================================================
// 2. STATICS BASICS (f1_statics_basics — pilot deck unchanged)
// =============================================================================

export interface StaticsSimState {
  force1KN: number;
  angleDeg: number;
  force2KN: number;
  leverArmM: number;
  fx1: number;
  fy1: number;
  sumFx: number;
  sumFy: number;
  resultantKN: number;
  momentKNm: number;
  isHorizontalBalanced: boolean;
  isFullyBalanced: boolean;
}

export function computeStaticsEquilibriumState(
  force1KN: number,
  angleDeg: number,
  force2KN: number,
  leverArmM: number
): StaticsSimState {
  const f1 = Math.max(0, Math.min(120, Number.isFinite(force1KN) ? force1KN : 50));
  const theta = Math.max(0, Math.min(75, Number.isFinite(angleDeg) ? angleDeg : 30));
  const f2 = Math.max(0, Math.min(120, Number.isFinite(force2KN) ? force2KN : 50));
  const d = Math.max(0.5, Math.min(5, Number.isFinite(leverArmM) ? leverArmM : 2));
  const rad = (theta * Math.PI) / 180;
  const fx1 = f1 * Math.cos(rad);
  const fy1 = f1 * Math.sin(rad);
  const sumFx = fx1 - f2;
  const sumFy = fy1;
  const resultantKN = Math.hypot(sumFx, sumFy);
  const momentKNm = fy1 * d;
  const isHorizontalBalanced = Math.abs(sumFx) <= 2.5;
  const isFullyBalanced = Math.abs(sumFx) <= 2.5 && Math.abs(sumFy) <= 2.5;
  return {
    force1KN: f1,
    angleDeg: theta,
    force2KN: f2,
    leverArmM: d,
    fx1,
    fy1,
    sumFx,
    sumFy,
    resultantKN,
    momentKNm,
    isHorizontalBalanced,
    isFullyBalanced,
  };
}

// =============================================================================
// 3. STRESS & STRAIN (f1_stress_strain — pilot deck unchanged)
// =============================================================================

export type MaterialRegime = 'elastic' | 'yielding' | 'plastic';

export interface StressStrainPoint {
  strainMilli: number;
  stressMPa: number;
}

export interface StressStrainSimState {
  loadKN: number;
  areaCm2: number;
  modulusGPa: number;
  yieldMPa: number;
  allowableMPa: number;
  stressMPa: number;
  yieldStrainMilli: number;
  strainMilli: number;
  elongationMm: number;
  utilizationRatio: number;
  regime: MaterialRegime;
  curvePoints: readonly StressStrainPoint[];
}

export function computeStressStrainState(
  loadKN: number,
  areaCm2: number,
  modulusGPa = 200,
  yieldMPa = 240
): StressStrainSimState {
  const P = Math.max(10, Math.min(360, Number.isFinite(loadKN) ? loadKN : 120));
  const A_cm2 = Math.max(4, Math.min(25, Number.isFinite(areaCm2) ? areaCm2 : 10));
  const E_GPa = Math.max(30, Math.min(220, Number.isFinite(modulusGPa) ? modulusGPa : 200));
  const fy = Math.max(120, Math.min(420, Number.isFinite(yieldMPa) ? yieldMPa : 240));

  const rawStressMPa = (P * 10) / A_cm2;
  const maxStressMPa = fy * 1.38;
  const stressMPa = Math.min(rawStressMPa, maxStressMPa);

  const yieldStrainMilli = fy / E_GPa;
  const tangentModulusGPa = E_GPa * 0.14;

  let strainMilli: number;
  let regime: MaterialRegime;
  if (stressMPa < fy * 0.96) {
    strainMilli = stressMPa / E_GPa;
    regime = 'elastic';
  } else if (stressMPa <= fy * 1.03) {
    const excess = Math.max(0, stressMPa - fy);
    strainMilli =
      yieldStrainMilli + (excess / tangentModulusGPa) * 1.2 + (stressMPa >= fy ? 0.35 : 0);
    regime = 'yielding';
  } else {
    const excess = stressMPa - fy;
    strainMilli = yieldStrainMilli + 0.45 + excess / tangentModulusGPa;
    regime = 'plastic';
  }

  const elongationMm = strainMilli;
  const allowableMPa = fy / 1.67;
  const utilizationRatio = stressMPa / fy;

  const curvePoints: StressStrainPoint[] = [
    { strainMilli: 0, stressMPa: 0 },
    { strainMilli: yieldStrainMilli, stressMPa: fy },
    { strainMilli: yieldStrainMilli + 0.45, stressMPa: fy * 1.01 },
    {
      strainMilli: yieldStrainMilli + 0.45 + (fy * 0.22) / tangentModulusGPa,
      stressMPa: fy * 1.22,
    },
    {
      strainMilli: yieldStrainMilli + 0.45 + (fy * 0.38) / tangentModulusGPa,
      stressMPa: maxStressMPa,
    },
  ];

  return {
    loadKN: P,
    areaCm2: A_cm2,
    modulusGPa: E_GPa,
    yieldMPa: fy,
    allowableMPa,
    stressMPa,
    yieldStrainMilli,
    strainMilli,
    elongationMm,
    utilizationRatio,
    regime,
    curvePoints,
  };
}

// =============================================================================
// 4. LIMITS & CONTINUITY (f12_b1 — manifest controls: x, c, gap, epsilon, k, mode)
// =============================================================================

export interface LimitContinuitySimState {
  targetC: number;
  x: number;
  distanceToC: number;
  gap: number;
  pwK: number;
  piecewiseLeftAt3: number;
  piecewiseRightAt3: number;
  piecewiseLocked: boolean;
  mode: LimitMode;
  fx: number | null;
  fc: number | null;
  leftLimit: number | null;
  rightLimit: number | null;
  limitValue: number | null;
  limitExists: boolean;
  isContinuousAtC: boolean;
  epsilon: number;
  delta: number | null;
  withinEpsilonBand: boolean;
  withinDeltaBand: boolean;
}

/**
 * Evaluates the interactive limit curve around configurable target point `c` and `gap`:
 * - continuous: f(x) = 0.5(x - c) + 2.0 (smooth slope 0.5, limit = f(c) = 2.0)
 * - removable:  f(x) = 0.5(x - c) + 2.0 for x != c, displaced dot at f(c) = 2.0 - gap
 * - jump:       left branch 0.4(x - c) + 1.5, right branch 0.4(x - c) + 1.5 + gap
 * - infinite:   f(x) = 0.8 / (x - c)^2 -> +infinity as x -> c
 */
export function evaluateLimitFunction(
  x: number,
  mode: LimitMode,
  targetC = 0,
  gap = 2.0
): number | null {
  const epsEq = 1e-6;
  const dx = x - targetC;
  if (mode === 'continuous') {
    return 0.5 * dx + 2.0;
  }
  if (mode === 'removable') {
    if (Math.abs(dx) < epsEq) return 2.0 - gap;
    return 0.5 * dx + 2.0;
  }
  if (mode === 'jump') {
    return dx < 0 ? 0.4 * dx + 1.5 : 0.4 * dx + 1.5 + gap;
  }
  const denom = dx * dx;
  if (denom < 1e-4) return null;
  return 0.8 / denom;
}

export function computeLimitContinuityState(
  xApproach: number,
  mode: LimitMode,
  epsilon = 0.6,
  targetC = 0,
  gap = 2.0,
  pwK = 0
): LimitContinuitySimState {
  const c = Math.max(-2, Math.min(2, Number.isFinite(targetC) ? targetC : 0));
  const x = Math.max(-4, Math.min(4, Number.isFinite(xApproach) ? xApproach : 1.2));
  const safeGap = Math.max(0, Math.min(3, Number.isFinite(gap) ? gap : 2.0));
  const safeEps = Math.max(0.2, Math.min(1.5, Number.isFinite(epsilon) ? epsilon : 0.6));
  const safeK = Math.max(0, Math.min(5, Number.isFinite(pwK) ? pwK : 0));

  const distanceToC = Math.abs(x - c);
  const fx = evaluateLimitFunction(x, mode, c, safeGap);
  const fc = evaluateLimitFunction(c, mode, c, safeGap);

  // Stage 6 civil engineering piecewise foundation problem at x = 3m:
  // Left: 2x + 1 -> 7 at x=3; Right: x^2 - k -> 9 - k at x=3 => continuous when k = 2
  const piecewiseLeftAt3 = 7;
  const piecewiseRightAt3 = 9 - safeK;
  const piecewiseLocked = Math.abs(piecewiseRightAt3 - piecewiseLeftAt3) < 1e-6;

  if (mode === 'continuous') {
    const L = 2.0;
    const delta = safeEps / 0.5;
    const withinDeltaBand = distanceToC < delta;
    const withinEpsilonBand = fx !== null && Math.abs(fx - L) < safeEps;
    return {
      targetC: c,
      x,
      distanceToC,
      gap: safeGap,
      pwK: safeK,
      piecewiseLeftAt3,
      piecewiseRightAt3,
      piecewiseLocked,
      mode,
      fx,
      fc,
      leftLimit: L,
      rightLimit: L,
      limitValue: L,
      limitExists: true,
      isContinuousAtC: true,
      epsilon: safeEps,
      delta,
      withinEpsilonBand,
      withinDeltaBand,
    };
  }

  if (mode === 'removable') {
    const L = 2.0;
    const delta = safeEps / 0.5;
    const isCont = safeGap < 1e-6;
    const withinDeltaBand = distanceToC > 1e-6 && distanceToC < delta;
    const withinEpsilonBand = fx !== null && distanceToC > 1e-6 && Math.abs(fx - L) < safeEps;
    return {
      targetC: c,
      x,
      distanceToC,
      gap: safeGap,
      pwK: safeK,
      piecewiseLeftAt3,
      piecewiseRightAt3,
      piecewiseLocked,
      mode,
      fx,
      fc,
      leftLimit: L,
      rightLimit: L,
      limitValue: L,
      limitExists: true,
      isContinuousAtC: isCont,
      epsilon: safeEps,
      delta,
      withinEpsilonBand,
      withinDeltaBand,
    };
  }

  if (mode === 'jump') {
    const lLim = 1.5;
    const rLim = 1.5 + safeGap;
    const exists = safeGap < 1e-6;
    return {
      targetC: c,
      x,
      distanceToC,
      gap: safeGap,
      pwK: safeK,
      piecewiseLeftAt3,
      piecewiseRightAt3,
      piecewiseLocked,
      mode,
      fx,
      fc,
      leftLimit: lLim,
      rightLimit: rLim,
      limitValue: exists ? lLim : null,
      limitExists: exists,
      isContinuousAtC: exists,
      epsilon: safeEps,
      delta: exists ? safeEps / 0.4 : null,
      withinEpsilonBand: exists && fx !== null && Math.abs(fx - lLim) < safeEps,
      withinDeltaBand: exists && distanceToC < safeEps / 0.4,
    };
  }

  return {
    targetC: c,
    x,
    distanceToC,
    gap: safeGap,
    pwK: safeK,
    piecewiseLeftAt3,
    piecewiseRightAt3,
    piecewiseLocked,
    mode,
    fx,
    fc: null,
    leftLimit: null,
    rightLimit: null,
    limitValue: null,
    limitExists: false,
    isContinuousAtC: false,
    epsilon: safeEps,
    delta: null,
    withinEpsilonBand: false,
    withinDeltaBand: false,
  };
}

// =============================================================================
// 5. DEFINITE INTEGRAL & RIEMANN SUMS (f12_b5 — manifest controls: loadType, n, b, rule)
// =============================================================================

export interface RiemannRect {
  x0: number;
  x1: number;
  sampleX: number;
  height: number;
  area: number;
}

export interface IntegralRiemannSimState {
  loadType: IntegralLoadType;
  lowerA: number;
  upperB: number;
  subdivisionsN: number;
  rule: RiemannRule;
  dx: number;
  riemannSum: number;
  exactIntegral: number;
  centroidXM: number;
  absError: number;
  relativeErrorPct: number;
  boundaryRateFOfB: number;
  rectangles: readonly RiemannRect[];
}

/** Manifest distributed load profiles w(x) in kN/m over x ∈ [0, 4] m. */
export function integralLoadFn(x: number, loadType: IntegralLoadType = 'parabolic'): number {
  if (loadType === 'linear') return 5 * x;
  if (loadType === 'sinusoidal') return 8 + 6 * Math.sin((Math.PI * x) / 4);
  return 2 * x * x; // parabolic default: w(x) = 2x²
}

/** Exact antiderivative F(x) = ∫_0^x w(t) dt in kN. */
export function integralExactArea(b: number, loadType: IntegralLoadType = 'parabolic'): number {
  if (loadType === 'linear') return 2.5 * b * b;
  if (loadType === 'sinusoidal') {
    return 8 * b + (24 / Math.PI) * (1 - Math.cos((Math.PI * b) / 4));
  }
  return (2 * b * b * b) / 3;
}

/** Exact first moment ∫_0^b x·w(x) dx in kN·m for resultant centroid x̄. */
export function integralFirstMoment(b: number, loadType: IntegralLoadType = 'parabolic'): number {
  if (loadType === 'linear') return (5 * b * b * b) / 3;
  if (loadType === 'sinusoidal') {
    const k = Math.PI / 4;
    // ∫_0^b 8x dx + 6 * [sin(kb)/k^2 - b*cos(kb)/k]
    return 4 * b * b + 6 * (Math.sin(k * b) / (k * k) - (b * Math.cos(k * b)) / k);
  }
  return 0.5 * b * b * b * b;
}

export function computeIntegralRiemannState(
  upperB: number,
  subdivisionsN: number,
  rule: RiemannRule = 'midpoint',
  loadType: IntegralLoadType = 'parabolic'
): IntegralRiemannSimState {
  const lowerA = 0;
  const b = Math.max(0.4, Math.min(4.0, Number.isFinite(upperB) ? upperB : 4.0));
  const n = Math.max(2, Math.min(60, Math.round(Number.isFinite(subdivisionsN) ? subdivisionsN : 8)));
  const dx = (b - lowerA) / n;

  const rectangles: RiemannRect[] = [];
  let riemannSum = 0;
  for (let i = 0; i < n; i += 1) {
    const x0 = lowerA + i * dx;
    const x1 = x0 + dx;
    const sampleX = rule === 'left' ? x0 : rule === 'right' ? x1 : (x0 + x1) * 0.5;
    const height = integralLoadFn(sampleX, loadType);
    const area = height * dx;
    riemannSum += area;
    rectangles.push({ x0, x1, sampleX, height, area });
  }

  const exactIntegral = integralExactArea(b, loadType);
  const firstMoment = integralFirstMoment(b, loadType);
  const centroidXM = exactIntegral > 1e-9 ? firstMoment / exactIntegral : b / 2;
  const absError = Math.abs(riemannSum - exactIntegral);
  const relativeErrorPct = exactIntegral > 1e-9 ? (absError / exactIntegral) * 100 : 0;
  const boundaryRateFOfB = integralLoadFn(b, loadType);

  return {
    loadType,
    lowerA,
    upperB: b,
    subdivisionsN: n,
    rule,
    dx,
    riemannSum,
    exactIntegral,
    centroidXM,
    absError,
    relativeErrorPct,
    boundaryRateFOfB,
    rectangles,
  };
}

// =============================================================================
// 6. 2D FORCE EQUILIBRIUM (f1_equilibrium — manifest 6m beam, P, θ, x, H, manual Ax/Ay/By)
// =============================================================================

export interface ForceEquilibrium2DSimState {
  spanM: number;
  force1KN: number;
  angleDeg: number;
  loadPosM: number;
  horizHKN: number;
  fx1KN: number;
  fy1DownKN: number;
  axKN: number; // +x right (negative = leftward resisting rightward Fx)
  ayKN: number; // +y up
  byKN: number; // +y up
  sumFxKN: number;
  sumFyKN: number;
  sumMaKNm: number; // CCW positive about A
  sumMbCheckKNm: number; // independent equilibrium check about B
  resultantKN: number;
  exactAxKN: number;
  exactAyKN: number;
  exactByKN: number;
  fxBalanced: boolean;
  fyBalanced: boolean;
  momentBalanced: boolean;
  isInEquilibrium: boolean;
}

/**
 * 6.0 m simply supported beam (Pin A at x=0, Roller B at x=6 m) matching manifest Stage 4 & 5:
 * Default P = 50 kN at θ = 53° (3-4-5 slope), x = 2.0 m, H = 0 =>
 * Fx ≈ 30 kN right, Fy ≈ 40 kN down => Ax ≈ -30 kN, By ≈ 13.33 kN, Ay ≈ 26.67 kN.
 */
export function computeForceEquilibrium2DState(
  force1KN: number,
  angleDeg: number,
  loadPosM: number,
  horizHKN = 0,
  manualCheck = false,
  manualAxKN = -30,
  manualAyKN = 27,
  manualByKN = 13
): ForceEquilibrium2DSimState {
  const spanM = 6.0;
  const f1 = Math.max(10, Math.min(120, Number.isFinite(force1KN) ? force1KN : 50));
  const theta = Math.max(0, Math.min(90, Number.isFinite(angleDeg) ? angleDeg : 53));
  const pos = Math.max(0.5, Math.min(5.5, Number.isFinite(loadPosM) ? loadPosM : 2.0));
  const H = Math.max(-60, Math.min(60, Number.isFinite(horizHKN) ? horizHKN : 0));

  const rad = (theta * Math.PI) / 180;
  const fx1KN = f1 * Math.cos(rad);
  const fy1DownKN = f1 * Math.sin(rad);

  const exactAxKN = -(fx1KN + H);
  const exactByKN = (fy1DownKN * pos) / spanM;
  const exactAyKN = fy1DownKN - exactByKN;

  const axKN = manualCheck
    ? Math.max(-150, Math.min(100, Number.isFinite(manualAxKN) ? manualAxKN : exactAxKN))
    : exactAxKN;
  const ayKN = manualCheck
    ? Math.max(-40, Math.min(150, Number.isFinite(manualAyKN) ? manualAyKN : exactAyKN))
    : exactAyKN;
  const byKN = manualCheck
    ? Math.max(-40, Math.min(150, Number.isFinite(manualByKN) ? manualByKN : exactByKN))
    : exactByKN;

  const sumFxKN = fx1KN + H + axKN;
  const sumFyKN = ayKN + byKN - fy1DownKN;
  const sumMaKNm = byKN * spanM - fy1DownKN * pos;
  // Independent check about B (CCW positive): +Fy*(L-x) - Ay*L
  const sumMbCheckKNm = fy1DownKN * (spanM - pos) - ayKN * spanM;
  const resultantKN = Math.hypot(sumFxKN, sumFyKN);

  const fxBalanced = Math.abs(sumFxKN) <= 1.2;
  const fyBalanced = Math.abs(sumFyKN) <= 1.2;
  const momentBalanced = Math.abs(sumMaKNm) <= 2.5;
  const isInEquilibrium = fxBalanced && fyBalanced && momentBalanced;

  return {
    spanM,
    force1KN: f1,
    angleDeg: theta,
    loadPosM: pos,
    horizHKN: H,
    fx1KN,
    fy1DownKN,
    axKN,
    ayKN,
    byKN,
    sumFxKN,
    sumFyKN,
    sumMaKNm,
    sumMbCheckKNm,
    resultantKN,
    exactAxKN,
    exactAyKN,
    exactByKN,
    fxBalanced,
    fyBalanced,
    momentBalanced,
    isInEquilibrium,
  };
}

// =============================================================================
// 7. 5-JOINT 7-MEMBER WARREN TRUSS (f1_trusses — manifest exact geometry!)
// =============================================================================

export type TrussMemberState = 'tension' | 'compression' | 'zero';

export interface TrussMemberResult {
  id: string;
  from: 'A' | 'B' | 'C' | 'D' | 'E';
  to: 'A' | 'B' | 'C' | 'D' | 'E';
  forceKN: number; // + Tension (کشش), - Compression (فشار), 0 Zero-force
  state: TrussMemberState;
}

export interface TrussJointsSimState {
  spanM: number;
  heightM: number;
  loadKN: number;
  loadCase: TrussLoadCase;
  reactionAyKN: number;
  reactionEyKN: number;
  reactionAxKN: number;
  detM: number;
  detR: number;
  detJ: number;
  determinacyStatus: 'determinate' | 'indeterminate' | 'unstable';
  members: readonly TrussMemberResult[];
  zeroForceMemberIds: readonly string[];
  maxTensionKN: number;
  maxCompressionKN: number;
}

function classifyTrussForce(forceKN: number): TrussMemberState {
  if (Math.abs(forceKN) < 1e-6) return 'zero';
  return forceKN > 0 ? 'tension' : 'compression';
}

/**
 * Exact statically determinate 5-joint, 7-member Warren truss matching manifest Stages 4, 5, 6:
 *   Bottom chord: A(0, 0) [Pin], C(4, 0), E(8, 0) [Roller]
 *   Top chord:    B(2, 3), D(6, 3)  (slope dx = 2 m, dy = 3 m, L_diag = √13 m)
 *   Members (7):  AB, BC, CD, DE, AC, CE, BD   (m + r = 7 + 3 = 10 = 2j)
 *
 * Benchmarks verified directly against manifest narration:
 * - LoadCase 'C' with P = 60 kN:
 *     R_Ay = R_Ey = 30 kN, N_AB = N_DE = -10√13 (-36.06 kN C),
 *     N_AC = N_CE = +20 kN (T), N_BC = N_CD = +10√13 (+36.06 kN T), N_BD = -40 kN (C)
 * - LoadCase 'BD' (symmetric P/2 on B & P/2 on D):
 *     Diagonals BC and CD are exact ZERO-FORCE members (N_BC = N_CD = 0)!
 */
export function computeTrussJointsState(
  loadKN: number,
  loadCase: TrussLoadCase = 'C',
  detM = 7,
  detR = 3,
  detJ = 5
): TrussJointsSimState {
  const spanM = 8.0;
  const heightM = 3.0;
  const halfPanel = 2.0;
  const diagLen = Math.hypot(halfPanel, heightM); // √13
  const sinT = heightM / diagLen;
  const cotT = halfPanel / heightM; // 2/3

  const P = Math.max(10, Math.min(100, Number.isFinite(loadKN) ? loadKN : 60));

  // External downward nodal loads (PB at B(2,3), PC at C(4,0), PD at D(6,3))
  const pB = loadCase === 'B' ? P : loadCase === 'BD' ? P / 2 : 0;
  const pC = loadCase === 'C' ? P : 0;
  const pD = loadCase === 'D' ? P : loadCase === 'BD' ? P / 2 : 0;

  const reactionAxKN = 0;
  const reactionEyKN = (pB * 2 + pC * 4 + pD * 6) / spanM;
  const reactionAyKN = pB + pC + pD - reactionEyKN;

  // Joint A (Pin): Ray up, AB (+cos, +sin), AC (+1, 0)
  const nAB = -reactionAyKN / sinT;
  const nAC = reactionAyKN * cotT;

  // Joint E (Roller): Rey up, DE (-cos, +sin), CE (-1, 0)
  const nDE = -reactionEyKN / sinT;
  const nCE = reactionEyKN * cotT;

  // Joint B (2, 3): pB down, AB (-cos, -sin), BC (+cos, -sin), BD (+1, 0)
  // ΣFy = 0 => -pB - nAB*sinT - nBC*sinT = 0 => nBC = (-pB + reactionAyKN) / sinT
  const nBC = (reactionAyKN - pB) / sinT;
  // ΣFx = 0 => -nAB*cosT + nBC*cosT + nBD = 0 => nBD = (nAB - nBC)*cosT
  const nBD = (nAB - nBC) * (halfPanel / diagLen);

  // Joint D (6, 3): pD down, DE (+cos, -sin), CD (-cos, -sin), BD (-1, 0)
  // ΣFy = 0 => -pD - nDE*sinT - nCD*sinT = 0 => nCD = (reactionEyKN - pD) / sinT
  const nCD = (reactionEyKN - pD) / sinT;

  const raw: Array<{
    id: string;
    from: TrussMemberResult['from'];
    to: TrussMemberResult['to'];
    forceKN: number;
  }> = [
    { id: 'AB', from: 'A', to: 'B', forceKN: nAB },
    { id: 'BC', from: 'B', to: 'C', forceKN: nBC },
    { id: 'CD', from: 'C', to: 'D', forceKN: nCD },
    { id: 'DE', from: 'D', to: 'E', forceKN: nDE },
    { id: 'AC', from: 'A', to: 'C', forceKN: nAC },
    { id: 'CE', from: 'C', to: 'E', forceKN: nCE },
    { id: 'BD', from: 'B', to: 'D', forceKN: nBD },
  ];

  const members: TrussMemberResult[] = raw.map((m) => {
    const clean = Math.abs(m.forceKN) < 1e-9 ? 0 : m.forceKN;
    return { ...m, forceKN: clean, state: classifyTrussForce(clean) };
  });

  const zeroForceMemberIds = members.filter((m) => m.state === 'zero').map((m) => m.id);
  const maxTensionKN = Math.max(0, ...members.map((m) => m.forceKN));
  const maxCompressionKN = Math.max(0, ...members.map((m) => -m.forceKN));

  const mVal = Math.max(3, Math.min(15, Math.round(detM)));
  const rVal = Math.max(2, Math.min(6, Math.round(detR)));
  const jVal = Math.max(3, Math.min(10, Math.round(detJ)));
  const diff = mVal + rVal - 2 * jVal;
  const determinacyStatus: TrussJointsSimState['determinacyStatus'] =
    diff === 0 ? 'determinate' : diff > 0 ? 'indeterminate' : 'unstable';

  return {
    spanM,
    heightM,
    loadKN: P,
    loadCase,
    reactionAyKN,
    reactionEyKN,
    reactionAxKN,
    detM: mVal,
    detR: rVal,
    detJ: jVal,
    determinacyStatus,
    members,
    zeroForceMemberIds,
    maxTensionKN,
    maxCompressionKN,
  };
}

export type TrussJointId = 'A' | 'B' | 'C' | 'D' | 'E';

/** Canonical table ordering matching the Gemini Warren truss specification. */
export const TRUSS_MEMBER_TABLE_ORDER: readonly string[] = [
  'AB',
  'AC',
  'BC',
  'BD',
  'CD',
  'CE',
  'DE',
];

const TRUSS_JOINT_COORDS: Record<TrussJointId, { x: number; y: number }> = {
  A: { x: 0, y: 0 },
  B: { x: 2, y: 3 },
  C: { x: 4, y: 0 },
  D: { x: 6, y: 3 },
  E: { x: 8, y: 0 },
};

export interface TrussJointMemberForce {
  memberId: string;
  otherJoint: TrussJointId;
  forceKN: number;
  state: TrussMemberState;
  /** Unit direction away from the selected joint toward `otherJoint` */
  ux: number;
  uy: number;
  /** Force components acting ON the selected joint (kN) */
  fxKN: number;
  fyKN: number;
}

export interface TrussJointFbdState {
  joint: TrussJointId;
  supportType: 'pin' | 'roller' | 'free';
  reactionAxKN: number;
  reactionAyKN: number;
  externalLoadFyKN: number; // downward negative (e.g., -60 kN)
  connectedMembers: readonly TrussJointMemberForce[];
  sumFxKN: number;
  sumFyKN: number;
  maxResidualKN: number;
}

/**
 * Computes exact Free-Body Diagram equilibrium at a selected joint (A–E)
 * of the 5-joint, 7-member Warren truss: support reactions, external nodal load,
 * connected member axial forces + x/y components, ΣFx, ΣFy, and max residual.
 */
export function computeTrussJointFbd(
  sim: TrussJointsSimState,
  joint: TrussJointId
): TrussJointFbdState {
  const origin = TRUSS_JOINT_COORDS[joint];
  const supportType: TrussJointFbdState['supportType'] =
    joint === 'A' ? 'pin' : joint === 'E' ? 'roller' : 'free';

  const reactionAxKN = joint === 'A' ? sim.reactionAxKN : 0;
  const reactionAyKN =
    joint === 'A' ? sim.reactionAyKN : joint === 'E' ? sim.reactionEyKN : 0;

  let externalLoadDownKN = 0;
  if (joint === 'C' && sim.loadCase === 'C') externalLoadDownKN = sim.loadKN;
  if (joint === 'B' && sim.loadCase === 'B') externalLoadDownKN = sim.loadKN;
  if (joint === 'D' && sim.loadCase === 'D') externalLoadDownKN = sim.loadKN;
  if ((joint === 'B' || joint === 'D') && sim.loadCase === 'BD') {
    externalLoadDownKN = sim.loadKN / 2;
  }
  const externalLoadFyKN = -externalLoadDownKN;

  const connectedMembers: TrussJointMemberForce[] = [];
  for (const m of sim.members) {
    if (m.from !== joint && m.to !== joint) continue;
    const otherJoint = (m.from === joint ? m.to : m.from) as TrussJointId;
    const target = TRUSS_JOINT_COORDS[otherJoint];
    const dx = target.x - origin.x;
    const dy = target.y - origin.y;
    const len = Math.hypot(dx, dy);
    const ux = len > 0 ? dx / len : 0;
    const uy = len > 0 ? dy / len : 0;
    // Tension (+) pulls away from joint (+u); Compression (-) pushes into joint (-u)
    const fxKN = m.forceKN * ux;
    const fyKN = m.forceKN * uy;
    connectedMembers.push({
      memberId: m.id,
      otherJoint,
      forceKN: m.forceKN,
      state: m.state,
      ux,
      uy,
      fxKN: Math.abs(fxKN) < 1e-10 ? 0 : fxKN,
      fyKN: Math.abs(fyKN) < 1e-10 ? 0 : fyKN,
    });
  }

  // Keep connected members in deterministic table order
  connectedMembers.sort(
    (a, b) =>
      TRUSS_MEMBER_TABLE_ORDER.indexOf(a.memberId) -
      TRUSS_MEMBER_TABLE_ORDER.indexOf(b.memberId)
  );

  const rawSumFx =
    reactionAxKN + connectedMembers.reduce((acc, m) => acc + m.fxKN, 0);
  const rawSumFy =
    reactionAyKN + externalLoadFyKN + connectedMembers.reduce((acc, m) => acc + m.fyKN, 0);

  const sumFxKN = Math.abs(rawSumFx) < 1e-10 ? 0 : rawSumFx;
  const sumFyKN = Math.abs(rawSumFy) < 1e-10 ? 0 : rawSumFy;
  const maxResidualKN = Math.max(Math.abs(sumFxKN), Math.abs(sumFyKN));

  return {
    joint,
    supportType,
    reactionAxKN,
    reactionAyKN,
    externalLoadFyKN,
    connectedMembers,
    sumFxKN,
    sumFyKN,
    maxResidualKN,
  };
}

// =============================================================================
// 8. BEAM BENDING (f1_bending / ch08 — manifest controls: L, w, P, b, h, loadType)
// =============================================================================

export interface BeamSamplePoint {
  xM: number;
  shearKN: number;
  momentKNm: number;
  deflectionMm: number;
}

export interface BeamBendingSimState {
  loadType: BeamLoadType;
  spanM: number;
  udlKNm: number;
  pointLoadKN: number;
  sectionWidthMm: number;
  sectionHeightMm: number;
  modulusGPa: number;
  inertiaMm4: number;
  sectionModulusMm3: number;
  reactionAKN: number;
  reactionBKN: number;
  fixedMomentAKNm: number;
  maxAbsShearKN: number;
  maxAbsMomentKNm: number;
  maxMomentSignedKNm: number;
  maxMomentPosM: number;
  maxDeflectionMm: number;
  maxBendingStressMPa: number;
  samples: readonly BeamSamplePoint[];
}

/**
 * Supports all 3 manifest load types (`udl`, `point`, `cantilever`) with configurable L, w, P, b, h:
 * Benchmark verified against manifest Stage 5 & 6:
 *   udl, L=6m, w=12 kN/m, b=200mm, h=400mm =>
 *   RA=RB=36 kN, Mmax=54 kN·m, I=1.0667e9 mm⁴, σmax=10.125 MPa!
 *   Flat (b=400, h=200) => I drops 4×, σmax=20.25 MPa!
 */
export function computeBeamBendingState(
  loadType: BeamLoadType = 'udl',
  spanM = 6,
  udlKNm = 12,
  pointLoadKN = 40,
  sectionWidthMm = 200,
  sectionHeightMm = 400
): BeamBendingSimState {
  const L = Math.max(2, Math.min(10, Number.isFinite(spanM) ? spanM : 6));
  const w = Math.max(5, Math.min(40, Number.isFinite(udlKNm) ? udlKNm : 12));
  const P = Math.max(10, Math.min(120, Number.isFinite(pointLoadKN) ? pointLoadKN : 40));
  const bWidthMm = Math.max(100, Math.min(400, Number.isFinite(sectionWidthMm) ? sectionWidthMm : 200));
  const hMm = Math.max(200, Math.min(700, Number.isFinite(sectionHeightMm) ? sectionHeightMm : 400));
  const E_GPa = 200;

  const inertiaMm4 = (bWidthMm * hMm * hMm * hMm) / 12;
  const cMm = hMm / 2;
  const sectionModulusMm3 = inertiaMm4 / cMm;
  const EI_kNm2 = E_GPa * inertiaMm4 * 1e-6;

  let reactionAKN = 0;
  let reactionBKN = 0;
  let fixedMomentAKNm = 0;

  if (loadType === 'udl') {
    reactionAKN = (w * L) / 2;
    reactionBKN = (w * L) / 2;
  } else if (loadType === 'point') {
    reactionAKN = P / 2;
    reactionBKN = P / 2;
  } else {
    // Cantilever fixed at A(x=0), free tip at B(x=L) with tip point load P
    reactionAKN = P;
    reactionBKN = 0;
    fixedMomentAKNm = -P * L;
  }

  const evalShear = (x: number, side: 'left' | 'right' = 'left'): number => {
    if (loadType === 'udl') return reactionAKN - w * x;
    if (loadType === 'point') {
      const mid = L / 2;
      const pastMid = side === 'right' ? x >= mid - 1e-9 : x > mid + 1e-9;
      return pastMid ? -P / 2 : P / 2;
    }
    return P; // constant positive shear along cantilever fixed at left with downward tip load P
  };

  const evalMoment = (x: number): number => {
    if (loadType === 'udl') return reactionAKN * x - 0.5 * w * x * x;
    if (loadType === 'point') {
      const mid = L / 2;
      return x <= mid ? (P / 2) * x : (P / 2) * (L - x);
    }
    // Cantilever hogging (negative) moment: M(x) = -P(L - x)
    return -P * (L - x);
  };

  const evalDeflectionMm = (x: number): number => {
    if (EI_kNm2 <= 0) return 0;
    if (loadType === 'udl') {
      return ((w * x * (L * L * L - 2 * L * x * x + x * x * x)) / (24 * EI_kNm2)) * 1000;
    }
    if (loadType === 'point') {
      const u = x <= L / 2 ? x : L - x;
      return ((P * u * (3 * L * L - 4 * u * u)) / (48 * EI_kNm2)) * 1000;
    }
    return ((P * x * x * (3 * L - x)) / (6 * EI_kNm2)) * 1000;
  };

  const steps = 48;
  const samples: BeamSamplePoint[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * L;
    if (loadType === 'point' && Math.abs(x - L / 2) < 1e-6) {
      samples.push({
        xM: x,
        shearKN: evalShear(x, 'left'),
        momentKNm: evalMoment(x),
        deflectionMm: evalDeflectionMm(x),
      });
      samples.push({
        xM: x,
        shearKN: evalShear(x, 'right'),
        momentKNm: evalMoment(x),
        deflectionMm: evalDeflectionMm(x),
      });
    } else {
      samples.push({
        xM: x,
        shearKN: evalShear(x, i === steps ? 'right' : 'left'),
        momentKNm: evalMoment(x),
        deflectionMm: evalDeflectionMm(x),
      });
    }
  }

  let maxAbsMomentKNm = 0;
  let maxMomentSignedKNm = 0;
  let maxMomentPosM = loadType === 'cantilever' ? 0 : L / 2;
  let maxDeflectionMm = 0;
  let maxAbsShearKN = 0;
  for (const pt of samples) {
    if (Math.abs(pt.momentKNm) > maxAbsMomentKNm) {
      maxAbsMomentKNm = Math.abs(pt.momentKNm);
      maxMomentSignedKNm = pt.momentKNm;
      maxMomentPosM = pt.xM;
    }
    if (pt.deflectionMm > maxDeflectionMm) {
      maxDeflectionMm = pt.deflectionMm;
    }
    if (Math.abs(pt.shearKN) > maxAbsShearKN) {
      maxAbsShearKN = Math.abs(pt.shearKN);
    }
  }

  const maxBendingStressMPa =
    sectionModulusMm3 > 0 ? (maxAbsMomentKNm * 1e6) / sectionModulusMm3 : 0;

  return {
    loadType,
    spanM: L,
    udlKNm: w,
    pointLoadKN: P,
    sectionWidthMm: bWidthMm,
    sectionHeightMm: hMm,
    modulusGPa: E_GPa,
    inertiaMm4,
    sectionModulusMm3,
    reactionAKN,
    reactionBKN,
    fixedMomentAKNm,
    maxAbsShearKN,
    maxAbsMomentKNm,
    maxMomentSignedKNm,
    maxMomentPosM,
    maxDeflectionMm,
    maxBendingStressMPa,
    samples,
  };
}
