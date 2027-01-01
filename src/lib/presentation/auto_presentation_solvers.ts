import type { LimitMode, RiemannRule } from './auto_presentation_types';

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
// 1. DERIVATIVE (f12_b2)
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
// 2. STATICS BASICS (f1_statics_basics)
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
// 3. STRESS & STRAIN (f1_stress_strain)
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
// 4. LIMITS & CONTINUITY (f12_b1)
// =============================================================================

export interface LimitContinuitySimState {
  targetA: number;
  x: number;
  distanceToA: number;
  mode: LimitMode;
  fx: number | null;
  fa: number | null;
  leftLimit: number | null;
  rightLimit: number | null;
  limitValue: number | null;
  limitExists: boolean;
  isContinuousAtA: boolean;
  epsilon: number;
  delta: number | null;
  withinEpsilonBand: boolean;
  withinDeltaBand: boolean;
}

export function evaluateLimitFunction(x: number, mode: LimitMode): number | null {
  const a = 2;
  const epsEq = 1e-6;
  if (mode === 'continuous') {
    return 0.75 * x + 1.0; // at x=2 -> 2.5
  }
  if (mode === 'removable') {
    // f(x) = (x^2 - 4)/(x - 2) = x + 2 for x != 2; hole at (2, 4), defined dot at (2, 1.5)
    if (Math.abs(x - a) < epsEq) return 1.5;
    return (x * x - 4) / (x - 2);
  }
  if (mode === 'jump') {
    // Left branch: 0.4x + 0.7 (limit 1.5 at x=2-); Right branch: 0.4x + 2.7 (value 3.5 at x=2+)
    return x < a ? 0.4 * x + 0.7 : 0.4 * x + 2.7;
  }
  // infinite: f(x) = 0.6 / (x - 2)^2 -> +infinity as x -> 2
  const denom = (x - a) * (x - a);
  if (denom < 1e-4) return null;
  return 0.6 / denom;
}

export function computeLimitContinuityState(
  xApproach: number,
  mode: LimitMode,
  epsilon = 0.5
): LimitContinuitySimState {
  const targetA = 2;
  const x = Math.max(0.4, Math.min(3.6, Number.isFinite(xApproach) ? xApproach : 1.5));
  const safeEps = Math.max(0.15, Math.min(1.2, Number.isFinite(epsilon) ? epsilon : 0.5));
  const distanceToA = Math.abs(x - targetA);
  const fx = evaluateLimitFunction(x, mode);
  const fa = evaluateLimitFunction(targetA, mode);

  if (mode === 'continuous') {
    const L = 2.5; // 0.75*2 + 1
    // |0.75x + 1 - 2.5| = 0.75|x - 2| < eps => delta = eps / 0.75
    const delta = safeEps / 0.75;
    const withinDeltaBand = distanceToA < delta;
    const withinEpsilonBand = fx !== null && Math.abs(fx - L) < safeEps;
    return {
      targetA,
      x,
      distanceToA,
      mode,
      fx,
      fa,
      leftLimit: L,
      rightLimit: L,
      limitValue: L,
      limitExists: true,
      isContinuousAtA: true,
      epsilon: safeEps,
      delta,
      withinEpsilonBand,
      withinDeltaBand,
    };
  }

  if (mode === 'removable') {
    const L = 4.0; // lim (x^2 - 4)/(x - 2) = 4
    // |(x + 2) - 4| = |x - 2| < eps => delta = eps
    const delta = safeEps;
    const withinDeltaBand = distanceToA > 1e-6 && distanceToA < delta;
    const withinEpsilonBand = fx !== null && distanceToA > 1e-6 && Math.abs(fx - L) < safeEps;
    return {
      targetA,
      x,
      distanceToA,
      mode,
      fx,
      fa,
      leftLimit: L,
      rightLimit: L,
      limitValue: L,
      limitExists: true,
      isContinuousAtA: false,
      epsilon: safeEps,
      delta,
      withinEpsilonBand,
      withinDeltaBand,
    };
  }

  if (mode === 'jump') {
    return {
      targetA,
      x,
      distanceToA,
      mode,
      fx,
      fa,
      leftLimit: 1.5,
      rightLimit: 3.5,
      limitValue: null,
      limitExists: false,
      isContinuousAtA: false,
      epsilon: safeEps,
      delta: null,
      withinEpsilonBand: false,
      withinDeltaBand: false,
    };
  }

  // infinite discontinuity
  return {
    targetA,
    x,
    distanceToA,
    mode,
    fx,
    fa: null,
    leftLimit: null,
    rightLimit: null,
    limitValue: null,
    limitExists: false,
    isContinuousAtA: false,
    epsilon: safeEps,
    delta: null,
    withinEpsilonBand: false,
    withinDeltaBand: false,
  };
}

// =============================================================================
// 5. INTEGRAL & RIEMANN SUMS (f12_b4)
// =============================================================================

export interface RiemannRect {
  x0: number;
  x1: number;
  sampleX: number;
  height: number;
  area: number;
}

export interface IntegralRiemannSimState {
  lowerA: number;
  upperB: number;
  subdivisionsN: number;
  rule: RiemannRule;
  dx: number;
  riemannSum: number;
  exactIntegral: number;
  absError: number;
  relativeErrorPct: number;
  boundaryRateFOfB: number; // F'(b) = f(b) via Fundamental Theorem of Calculus
  rectangles: readonly RiemannRect[];
}

/** Integrand: f(x) = 0.5x² + 0.5 (smooth, positive, convex -> clear left/midpoint/right convergence). */
export function integralFn(x: number): number {
  return 0.5 * x * x + 0.5;
}

/** Exact antiderivative F(x) = x³/6 + 0.5x (with F(0) = 0). */
export function antiderivativeFn(x: number): number {
  return (x * x * x) / 6 + 0.5 * x;
}

export function computeIntegralRiemannState(
  upperB: number,
  subdivisionsN: number,
  rule: RiemannRule = 'midpoint'
): IntegralRiemannSimState {
  const lowerA = 0;
  const b = Math.max(0.5, Math.min(3.0, Number.isFinite(upperB) ? upperB : 2.0));
  const n = Math.max(2, Math.min(32, Math.round(Number.isFinite(subdivisionsN) ? subdivisionsN : 6)));
  const dx = (b - lowerA) / n;

  const rectangles: RiemannRect[] = [];
  let riemannSum = 0;
  for (let i = 0; i < n; i += 1) {
    const x0 = lowerA + i * dx;
    const x1 = x0 + dx;
    const sampleX = rule === 'left' ? x0 : rule === 'right' ? x1 : (x0 + x1) * 0.5;
    const height = integralFn(sampleX);
    const area = height * dx;
    riemannSum += area;
    rectangles.push({ x0, x1, sampleX, height, area });
  }

  const exactIntegral = antiderivativeFn(b) - antiderivativeFn(lowerA);
  const absError = Math.abs(riemannSum - exactIntegral);
  const relativeErrorPct = exactIntegral > 1e-9 ? (absError / exactIntegral) * 100 : 0;
  const boundaryRateFOfB = integralFn(b);

  return {
    lowerA,
    upperB: b,
    subdivisionsN: n,
    rule,
    dx,
    riemannSum,
    exactIntegral,
    absError,
    relativeErrorPct,
    boundaryRateFOfB,
    rectangles,
  };
}

// =============================================================================
// 6. 2D RIGID-BODY FORCE EQUILIBRIUM (f1_equilibrium)
// =============================================================================

export interface ForceEquilibrium2DSimState {
  spanM: number;
  force1KN: number;
  angleDeg: number;
  loadPosM: number;
  fx1KN: number; // +x (rightward)
  fy1DownKN: number; // downward magnitude
  haKN: number; // leftward reaction at A (-x)
  vaKN: number; // upward reaction at A (+y)
  vbKN: number; // upward reaction at B (+y)
  sumFxKN: number; // +x positive
  sumFyKN: number; // +y positive
  sumMoKNm: number; // CCW positive about A (x=0)
  resultantKN: number;
  exactHaKN: number;
  exactVaKN: number;
  exactVbKN: number;
  fxBalanced: boolean;
  fyBalanced: boolean;
  momentBalanced: boolean;
  isInEquilibrium: boolean;
}

/**
 * Rigid beam of span L = 4.0 m with pin A (x=0) and roller B (x=4 m).
 * Active force F1 pulls downward-right at angle θ below +x at x = loadPosM.
 * Right-hand sign convention: +x right, +y up, +M_A counter-clockwise.
 */
export function computeForceEquilibrium2DState(
  force1KN: number,
  angleDeg: number,
  loadPosM: number,
  haKN: number,
  vaKN: number,
  vbKN: number
): ForceEquilibrium2DSimState {
  const spanM = 4.0;
  const f1 = Math.max(10, Math.min(100, Number.isFinite(force1KN) ? force1KN : 60));
  const theta = Math.max(0, Math.min(90, Number.isFinite(angleDeg) ? angleDeg : 53));
  const pos = Math.max(0.5, Math.min(3.5, Number.isFinite(loadPosM) ? loadPosM : 2.0));
  const ha = Math.max(0, Math.min(100, Number.isFinite(haKN) ? haKN : 0));
  const va = Math.max(0, Math.min(100, Number.isFinite(vaKN) ? vaKN : 0));
  const vb = Math.max(0, Math.min(100, Number.isFinite(vbKN) ? vbKN : 0));

  const rad = (theta * Math.PI) / 180;
  const fx1KN = f1 * Math.cos(rad);
  const fy1DownKN = f1 * Math.sin(rad);

  const exactHaKN = fx1KN;
  const exactVbKN = (fy1DownKN * pos) / spanM;
  const exactVaKN = fy1DownKN - exactVbKN;

  const sumFxKN = fx1KN - ha;
  const sumFyKN = va + vb - fy1DownKN;
  const sumMoKNm = vb * spanM - fy1DownKN * pos;
  const resultantKN = Math.hypot(sumFxKN, sumFyKN);

  const fxBalanced = Math.abs(sumFxKN) <= 1.2;
  const fyBalanced = Math.abs(sumFyKN) <= 1.2;
  const momentBalanced = Math.abs(sumMoKNm) <= 2.5;
  const isInEquilibrium = fxBalanced && fyBalanced && momentBalanced;

  return {
    spanM,
    force1KN: f1,
    angleDeg: theta,
    loadPosM: pos,
    fx1KN,
    fy1DownKN,
    haKN: ha,
    vaKN: va,
    vbKN: vb,
    sumFxKN,
    sumFyKN,
    sumMoKNm,
    resultantKN,
    exactHaKN,
    exactVaKN,
    exactVbKN,
    fxBalanced,
    fyBalanced,
    momentBalanced,
    isInEquilibrium,
  };
}

// =============================================================================
// 7. DETERMINATE TRUSS — METHOD OF JOINTS & ZERO-FORCE MEMBER (f1_trusses)
// =============================================================================

export type TrussMemberState = 'tension' | 'compression' | 'zero';

export interface TrussMemberResult {
  id: string;
  from: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  to: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  forceKN: number; // + tension, - compression, 0 zero-force
  state: TrussMemberState;
}

export interface TrussJointsSimState {
  spanM: number;
  heightM: number;
  bottomLoadKN: number;
  topCenterLoadKN: number;
  angleDeg: number;
  reactionAyKN: number;
  reactionCyKN: number;
  reactionAxKN: number;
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
 * Exact statically determinate 6-joint, 9-member symmetric truss (m + r = 9 + 3 = 12 = 2j):
 *   A(0,0) [Pin], B(4,0), C(8,0) [Roller], D(2,H), E(4,H), F(6,H).
 * Vertical center post BE is a textbook zero-force member whenever topCenterLoadKN === 0.
 * Positive member force = Tension (کشش); Negative = Compression (فشار).
 */
export function computeTrussJointsState(
  bottomLoadKN: number,
  topCenterLoadKN: number,
  trussHeightM: number
): TrussJointsSimState {
  const spanM = 8.0;
  const H = Math.max(1.5, Math.min(4.0, Number.isFinite(trussHeightM) ? trussHeightM : 2.5));
  const PB = Math.max(0, Math.min(120, Number.isFinite(bottomLoadKN) ? bottomLoadKN : 60));
  const PE = Math.max(0, Math.min(60, Number.isFinite(topCenterLoadKN) ? topCenterLoadKN : 0));

  const halfPanel = 2.0;
  const diagLen = Math.hypot(halfPanel, H);
  const sinA = H / diagLen;
  const cotA = halfPanel / H;
  const angleDeg = (Math.atan2(H, halfPanel) * 180) / Math.PI;

  const reactionAxKN = 0;
  const reactionAyKN = (PB + PE) / 2;
  const reactionCyKN = (PB + PE) / 2;

  // Joint E: collinear horizontal DE & EF + vertical BE
  const nBE = -PE;
  // Joint A: pin support
  const nAD = -reactionAyKN / sinA;
  const nAB = reactionAyKN * cotA;
  // Joint C: roller support (symmetric)
  const nFC = -reactionCyKN / sinA;
  const nBC = reactionCyKN * cotA;
  // Joint D: equilibrium of upper-left node
  const nDB = reactionAyKN / sinA;
  const nDE = -2 * reactionAyKN * cotA;
  // Joint F: symmetric
  const nFB = reactionCyKN / sinA;
  const nEF = -2 * reactionCyKN * cotA;

  const raw: Array<{
    id: string;
    from: TrussMemberResult['from'];
    to: TrussMemberResult['to'];
    forceKN: number;
  }> = [
    { id: 'AB', from: 'A', to: 'B', forceKN: nAB },
    { id: 'BC', from: 'B', to: 'C', forceKN: nBC },
    { id: 'DE', from: 'D', to: 'E', forceKN: nDE },
    { id: 'EF', from: 'E', to: 'F', forceKN: nEF },
    { id: 'AD', from: 'A', to: 'D', forceKN: nAD },
    { id: 'DB', from: 'D', to: 'B', forceKN: nDB },
    { id: 'FB', from: 'F', to: 'B', forceKN: nFB },
    { id: 'FC', from: 'F', to: 'C', forceKN: nFC },
    { id: 'BE', from: 'B', to: 'E', forceKN: nBE },
  ];

  const members: TrussMemberResult[] = raw.map((m) => {
    const clean = Math.abs(m.forceKN) < 1e-9 ? 0 : m.forceKN;
    return { ...m, forceKN: clean, state: classifyTrussForce(clean) };
  });

  const zeroForceMemberIds = members.filter((m) => m.state === 'zero').map((m) => m.id);
  const maxTensionKN = Math.max(0, ...members.map((m) => m.forceKN));
  const maxCompressionKN = Math.max(0, ...members.map((m) => -m.forceKN));

  return {
    spanM,
    heightM: H,
    bottomLoadKN: PB,
    topCenterLoadKN: PE,
    angleDeg,
    reactionAyKN,
    reactionCyKN,
    reactionAxKN,
    members,
    zeroForceMemberIds,
    maxTensionKN,
    maxCompressionKN,
  };
}

// =============================================================================
// 8. BEAM BENDING — V(x), M(x), DEFLECTION & σ = My/I (f1_bending / ch08)
// =============================================================================

export interface BeamSamplePoint {
  xM: number;
  shearKN: number;
  momentKNm: number;
  deflectionMm: number;
}

export interface BeamBendingSimState {
  spanM: number;
  pointLoadKN: number;
  loadPosM: number;
  udlKNm: number;
  sectionWidthMm: number;
  sectionHeightMm: number;
  modulusGPa: number;
  inertiaMm4: number;
  sectionModulusMm3: number;
  reactionAKN: number;
  reactionBKN: number;
  maxAbsShearKN: number;
  maxMomentKNm: number;
  maxMomentPosM: number;
  maxDeflectionMm: number;
  maxBendingStressMPa: number;
  samples: readonly BeamSamplePoint[];
}

/**
 * Simply supported beam of span L = 6.0 m with point load P at x = a
 * plus uniformly distributed load w over the entire span.
 * Standard civil engineering sign convention:
 * - Positive shear V: upward on left cut face
 * - Positive moment M: sagging (compression on top fiber, tension on bottom fiber)
 * - Positive deflection v: downward displacement in mm
 */
export function computeBeamBendingState(
  pointLoadKN: number,
  loadPosM: number,
  udlKNm: number,
  sectionHeightMm = 300
): BeamBendingSimState {
  const L = 6.0;
  const P = Math.max(0, Math.min(60, Number.isFinite(pointLoadKN) ? pointLoadKN : 24));
  const a = Math.max(1.0, Math.min(5.0, Number.isFinite(loadPosM) ? loadPosM : 3.0));
  const w = Math.max(0, Math.min(20, Number.isFinite(udlKNm) ? udlKNm : 6));
  const bWidthMm = 200;
  const hMm = Math.max(150, Math.min(500, Number.isFinite(sectionHeightMm) ? sectionHeightMm : 300));
  const E_GPa = 200; // steel reference modulus (200,000 MPa)

  const inertiaMm4 = (bWidthMm * hMm * hMm * hMm) / 12;
  const cMm = hMm / 2;
  const sectionModulusMm3 = inertiaMm4 / cMm;
  // EI in N·m²: E [N/m²] = E_GPa * 1e9, I [m⁴] = inertiaMm4 * 1e-12 => EI [N·m²] = E_GPa * inertiaMm4 * 1e-3
  // In kN·m²: EI_kNm2 = E_GPa * inertiaMm4 * 1e-6
  const EI_kNm2 = E_GPa * inertiaMm4 * 1e-6;

  const bSpan = L - a;
  const reactionAKN = (P * bSpan) / L + (w * L) / 2;
  const reactionBKN = (P * a) / L + (w * L) / 2;

  const evalShear = (x: number, side: 'left' | 'right' = 'left'): number => {
    const pastP = side === 'right' ? x >= a - 1e-9 : x > a + 1e-9;
    return reactionAKN - w * x - (pastP ? P : 0);
  };

  const evalMoment = (x: number): number => {
    const base = reactionAKN * x - 0.5 * w * x * x;
    return x > a ? base - P * (x - a) : base;
  };

  const evalDeflectionMm = (x: number): number => {
    if (EI_kNm2 <= 0) return 0;
    const vUdlM = (w * x * (L * L * L - 2 * L * x * x + x * x * x)) / (24 * EI_kNm2);
    const vPointM =
      x <= a
        ? (P * bSpan * x * (L * L - bSpan * bSpan - x * x)) / (6 * L * EI_kNm2)
        : (P * a * (L - x) * (2 * L * x - x * x - a * a)) / (6 * L * EI_kNm2);
    return Math.max(0, (vUdlM + vPointM) * 1000);
  };

  // Sample grid including exact load point (left & right for clean shear jump!)
  const rawXs = new Set<number>();
  const steps = 48;
  for (let i = 0; i <= steps; i += 1) {
    rawXs.add(Number(((i / steps) * L).toFixed(4)));
  }
  rawXs.add(Number(a.toFixed(4)));
  if (w > 1e-6) {
    // Potential zero-shear location on left or right of load a
    const xZeroLeft = reactionAKN / w;
    if (xZeroLeft > 0 && xZeroLeft < a) rawXs.add(Number(xZeroLeft.toFixed(4)));
    const xZeroRight = (reactionAKN - P) / w;
    if (xZeroRight > a && xZeroRight < L) rawXs.add(Number(xZeroRight.toFixed(4)));
  }

  const sortedXs = Array.from(rawXs).sort((u, v) => u - v);
  const samples: BeamSamplePoint[] = [];
  for (const x of sortedXs) {
    if (Math.abs(x - a) < 1e-6 && P > 0) {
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
        shearKN: evalShear(x, x >= L - 1e-6 ? 'right' : 'left'),
        momentKNm: evalMoment(x),
        deflectionMm: evalDeflectionMm(x),
      });
    }
  }

  let maxMomentKNm = 0;
  let maxMomentPosM = L / 2;
  let maxDeflectionMm = 0;
  let maxAbsShearKN = 0;
  for (const pt of samples) {
    if (pt.momentKNm > maxMomentKNm) {
      maxMomentKNm = pt.momentKNm;
      maxMomentPosM = pt.xM;
    }
    if (pt.deflectionMm > maxDeflectionMm) {
      maxDeflectionMm = pt.deflectionMm;
    }
    if (Math.abs(pt.shearKN) > maxAbsShearKN) {
      maxAbsShearKN = Math.abs(pt.shearKN);
    }
  }

  // σ_max [MPa = N/mm²] = (M_max [kN·m] * 1e6 [N·mm / kN·m]) / S [mm³]
  const maxBendingStressMPa =
    sectionModulusMm3 > 0 ? (maxMomentKNm * 1e6) / sectionModulusMm3 : 0;

  return {
    spanM: L,
    pointLoadKN: P,
    loadPosM: a,
    udlKNm: w,
    sectionWidthMm: bWidthMm,
    sectionHeightMm: hMm,
    modulusGPa: E_GPa,
    inertiaMm4,
    sectionModulusMm3,
    reactionAKN,
    reactionBKN,
    maxAbsShearKN,
    maxMomentKNm,
    maxMomentPosM,
    maxDeflectionMm,
    maxBendingStressMPa,
    samples,
  };
}
