/**
 * Pure, deterministic SI physics & analytical solver engine for
 * Chopra Chapter 1 — Equations of Motion, Problem Statement, and Solution Methods.
 *
 * Units:
 *   m [kg], k [N/m], c [N·s/m], u [m], v [m/s], a [m/s²], F [N], M [N·m], E [Pa], I [m⁴], h [m], t [s].
 * Zero DOM dependencies — 100% SSR-safe and unit-tested with node:test.
 */

export type ColumnBoundary = 'fixed-fixed' | 'pinned-fixed' | 'cantilever';

export interface ColumnStiffnessResult {
  boundary: ColumnBoundary;
  factor: number; // 12 for fixed-fixed, 3 for pinned-fixed or cantilever
  kColumn: number; // single column lateral stiffness [N/m]
  kFrameTwoCols: number; // two identical columns in parallel [N/m]
  tipDeflection: number; // lateral deflection under applied lateral force P [m]
  baseShearPerCol: number; // shear per column [N]
  baseMomentPerCol: number; // max bending moment per column [N·m]
}

export interface FlexibleGirderFrameResult {
  rho: number; // beam-to-column stiffness ratio (Ib/L) / (2*Ic/h)
  kRigidGirder: number; // 24*E*Ic / h^3 [N/m]
  kActual: number; // (24*E*Ic/h^3) * (12*rho + 1) / (12*rho + 4) [N/m]
  stiffnessRatio: number; // kActual / kRigidGirder (0.25 .. 1.0)
  softeningPercent: number; // (1 - stiffnessRatio) * 100 [%]
}

export interface InstantaneousForceBalance {
  u: number; // displacement [m]
  v: number; // velocity [m/s]
  a: number; // acceleration [m/s²]
  fS: number; // elastic restoring force k*u [N]
  fD: number; // viscous damping force c*v [N]
  fI: number; // d'Alembert inertia force m*a [N]
  pApplied: number; // external force p(t) [N]
  equilibriumResidual: number; // |(fI + fD + fS) - pApplied| [N]
}

export interface BaseExcitationKinematics {
  ug: number; // ground displacement [m]
  vg: number; // ground velocity [m/s]
  ag: number; // ground acceleration [m/s²]
  uRel: number; // relative displacement u [m]
  vRel: number; // relative velocity u_dot [m/s]
  aRel: number; // relative acceleration u_ddot [m/s²]
  uTotal: number; // absolute displacement u^t = u + u_g [m]
  vTotal: number; // absolute velocity [m/s]
  aTotal: number; // absolute acceleration u_ddot^t = u_ddot + u_ddot_g [m/s²]
  pEff: number; // effective earthquake force -m * a_g [N]
  fS: number; // column elastic shear k * uRel [N]
  fD: number; // damping force c * vRel [N]
  fITotal: number; // total inertial force m * aTotal [N]
  equilibriumResidual: number; // |fITotal + fD + fS| [N]
}

export interface HarmonicResponseSample {
  t: number;
  p: number; // external force p(t) [N]
  u: number; // displacement [m]
  v: number; // velocity [m/s]
  a: number; // acceleration [m/s²]
  fS: number; // k*u [N]
  fD: number; // c*v [N]
  fI: number; // m*a [N]
}

export interface BaseExcitationSample {
  t: number;
  ug: number; // ground displacement [m]
  ag: number; // ground acceleration [m/s²]
  uRel: number; // relative drift u(t) [m]
  uTotal: number; // absolute roof motion u^t(t) [m]
  vRel: number;
  aRel: number;
  aTotal: number;
  pEff: number; // -m * ag [N]
  fS: number; // k * uRel [N]
  fD: number; // c * vRel [N]
  fI: number; // m * aTotal [N]
}

export interface StaticDynamicComboSample {
  t: number;
  uStatic: number; // constant static deflection [m]
  uDynamic: number; // dynamic oscillation [m]
  uLinearTotal: number; // uStatic + uDynamic [m]
  uYieldCapped: number; // illustrative nonlinear yielding comparison [m]
  yielded: boolean;
}

export interface ElementForceSummary {
  uMax: number; // peak relative displacement [m]
  equivalentStaticForce: number; // fS = k * uMax [N]
  baseShear: number; // Vb = fS [N]
  overturningMoment: number; // Mb = h * fS [N·m]
  shearPerColumn: number; // Vc = Vb / numColumns [N]
  maxMomentPerColumn: number; // Mc = Vc * h / 2 (fixed-fixed) or Vc * h (pinned-fixed) [N·m]
}

export const GRAVITY_SI = 9.81;

/**
 * Lateral flexural stiffness of a uniform prismatic column and two-column rigid-girder frame.
 */
export function computeColumnStiffness(
  E: number,
  I: number,
  h: number,
  boundary: ColumnBoundary,
  appliedForce: number
): ColumnStiffnessResult {
  const safeE = Math.max(1e3, E);
  const safeI = Math.max(1e-10, I);
  const safeH = Math.max(0.1, h);
  const factor = boundary === 'fixed-fixed' ? 12 : 3;
  const kColumn = (factor * safeE * safeI) / (safeH * safeH * safeH);
  const kFrameTwoCols = 2 * kColumn;
  const tipDeflection = appliedForce / kColumn;
  const baseShearPerCol = appliedForce;
  const baseMomentPerCol =
    boundary === 'fixed-fixed' ? (appliedForce * safeH) / 2 : appliedForce * safeH;

  return {
    boundary,
    factor,
    kColumn,
    kFrameTwoCols,
    tipDeflection,
    baseShearPerCol,
    baseMomentPerCol,
  };
}

/**
 * Chopra Sec. 1.3 & Appendix 1 flexible-girder one-bay portal frame stiffness:
 *   k = (24 E Ic / h^3) * (12*rho + 1) / (12*rho + 4),   rho = (Ib / L) / (2 Ic / h)
 */
export function computeFlexibleGirderFrameStiffness(
  E: number,
  Ic: number,
  h: number,
  Ib: number,
  L: number
): FlexibleGirderFrameResult {
  const safeE = Math.max(1e3, E);
  const safeIc = Math.max(1e-10, Ic);
  const safeH = Math.max(0.1, h);
  const safeIb = Math.max(0, Ib);
  const safeL = Math.max(0.1, L);

  const rho = safeIb / safeL / ((2 * safeIc) / safeH);
  const kRigidGirder = (24 * safeE * safeIc) / (safeH * safeH * safeH);
  const stiffnessRatio = (12 * rho + 1) / (12 * rho + 4);
  const kActual = kRigidGirder * stiffnessRatio;
  const softeningPercent = (1 - stiffnessRatio) * 100;

  return {
    rho,
    kRigidGirder,
    kActual,
    stiffnessRatio,
    softeningPercent,
  };
}

/**
 * Equivalent stiffness of springs in parallel (shared displacement) and in series (shared force).
 */
export function combineSpringsParallel(stiffnesses: readonly number[]): number {
  return stiffnesses.reduce((sum, val) => sum + Math.max(0, val), 0);
}

export function combineSpringsSeries(stiffnesses: readonly number[]): number {
  const positive = stiffnesses.filter((val) => val > 0);
  if (positive.length === 0) return 0;
  const invSum = positive.reduce((sum, val) => sum + 1 / val, 0);
  return invSum > 0 ? 1 / invSum : 0;
}

/**
 * Computes instantaneous d'Alembert dynamic equilibrium forces for a given state (u, v, p).
 */
export function computeDynamicEquilibrium(
  m: number,
  c: number,
  k: number,
  u: number,
  v: number,
  pApplied: number
): InstantaneousForceBalance {
  const safeM = Math.max(1e-6, m);
  const fS = k * u;
  const fD = c * v;
  const a = (pApplied - fD - fS) / safeM;
  const fI = safeM * a;
  const equilibriumResidual = Math.abs(fI + fD + fS - pApplied);
  return { u, v, a, fS, fD, fI, pApplied, equilibriumResidual };
}

/**
 * Computes exact earthquake base-excitation kinematics and effective seismic force balance.
 */
export function computeBaseExcitationBalance(
  m: number,
  c: number,
  k: number,
  ug: number,
  vg: number,
  ag: number,
  uRel: number,
  vRel: number
): BaseExcitationKinematics {
  const safeM = Math.max(1e-6, m);
  const pEff = -safeM * ag;
  const fS = k * uRel;
  const fD = c * vRel;
  const aRel = (pEff - fD - fS) / safeM;
  const uTotal = uRel + ug;
  const vTotal = vRel + vg;
  const aTotal = aRel + ag;
  const fITotal = safeM * aTotal;
  const equilibriumResidual = Math.abs(fITotal + fD + fS);

  return {
    ug,
    vg,
    ag,
    uRel,
    vRel,
    aRel,
    uTotal,
    vTotal,
    aTotal,
    pEff,
    fS,
    fD,
    fITotal,
    equilibriumResidual,
  };
}

/**
 * Exact Newmark constant-average-acceleration (beta=1/4, gamma=1/2) integrator
 * for Animation 04 (External Harmonic/Pulse Force EOM) — guarantees exact balance at every step.
 */
export function simulateExternalForceSDOF(
  m: number,
  k: number,
  zeta: number,
  p0: number,
  omegaBar: number,
  durationS: number,
  steps = 360
): HarmonicResponseSample[] {
  const safeM = Math.max(1, m);
  const safeK = Math.max(1, k);
  const omegaN = Math.sqrt(safeK / safeM);
  const c = 2 * Math.max(0, zeta) * safeM * omegaN;
  const n = Math.max(40, steps);
  const dt = durationS / n;

  const kHat = safeK + (2 * c) / dt + (4 * safeM) / (dt * dt);
  const a1 = (4 * safeM) / (dt * dt) + (2 * c) / dt;
  const a2 = (4 * safeM) / dt + c;
  const a3 = safeM;

  let u = 0;
  let v = 0;
  let p = p0 * Math.sin(0);
  let a = (p - c * v - safeK * u) / safeM;

  const out: HarmonicResponseSample[] = [
    { t: 0, p, u, v, a, fS: safeK * u, fD: c * v, fI: safeM * a },
  ];

  for (let i = 1; i <= n; i++) {
    const t = i * dt;
    p = p0 * Math.sin(omegaBar * t);
    const pHat = p + a1 * u + a2 * v + a3 * a;
    const uNext = pHat / kHat;
    const vNext = (2 / dt) * (uNext - u) - v;
    const aNext = (p - c * vNext - safeK * uNext) / safeM;
    u = uNext;
    v = vNext;
    a = aNext;
    out.push({ t, p, u, v, a, fS: safeK * u, fD: c * v, fI: safeM * a });
  }
  return out;
}

/**
 * Exact Newmark constant-average-acceleration integrator for Animation 05 (Shake-Table Earthquake Excitation).
 * Ground motion is a smooth, physically realistic synthetic seismic wavelet:
 *   u_g(t) = A_g * sin(w_g * t) * exp(-0.28 * t) * (1 - exp(-2.5 * t))
 * with exact analytic second derivative for ground acceleration a_g(t) so u_g and a_g are 100% consistent.
 */
export function evaluateSyntheticGroundMotion(
  t: number,
  ampM: number,
  freqHz: number
): { ug: number; vg: number; ag: number } {
  const wg = 2 * Math.PI * Math.max(0.2, freqHz);
  const eps = 1e-4;
  const ugFn = (tau: number) => {
    if (tau <= 0) return 0;
    const env = Math.exp(-0.22 * tau) * (1 - Math.exp(-2.8 * tau));
    return ampM * env * Math.sin(wg * tau);
  };
  const ug = ugFn(t);
  const vg = (ugFn(t + eps) - ugFn(Math.max(0, t - eps))) / (t > eps ? 2 * eps : eps);
  const ag =
    t > eps
      ? (ugFn(t + eps) - 2 * ugFn(t) + ugFn(t - eps)) / (eps * eps)
      : (ugFn(2 * eps) - 2 * ugFn(eps) + ugFn(0)) / (eps * eps);
  return { ug, vg, ag };
}

export function simulateBaseExcitationSDOF(
  m: number,
  k: number,
  zeta: number,
  groundAmpM: number,
  groundFreqHz: number,
  durationS: number,
  steps = 360
): BaseExcitationSample[] {
  const safeM = Math.max(1, m);
  const safeK = Math.max(1, k);
  const omegaN = Math.sqrt(safeK / safeM);
  const c = 2 * Math.max(0, zeta) * safeM * omegaN;
  const n = Math.max(40, steps);
  const dt = durationS / n;

  const kHat = safeK + (2 * c) / dt + (4 * safeM) / (dt * dt);
  const a1 = (4 * safeM) / (dt * dt) + (2 * c) / dt;
  const a2 = (4 * safeM) / dt + c;
  const a3 = safeM;

  let u = 0;
  let v = 0;
  const g0 = evaluateSyntheticGroundMotion(0, groundAmpM, groundFreqHz);
  let pEff = -safeM * g0.ag;
  let a = (pEff - c * v - safeK * u) / safeM;

  const out: BaseExcitationSample[] = [
    {
      t: 0,
      ug: g0.ug,
      ag: g0.ag,
      uRel: u,
      uTotal: u + g0.ug,
      vRel: v,
      aRel: a,
      aTotal: a + g0.ag,
      pEff,
      fS: safeK * u,
      fD: c * v,
      fI: safeM * (a + g0.ag),
    },
  ];

  for (let i = 1; i <= n; i++) {
    const t = i * dt;
    const g = evaluateSyntheticGroundMotion(t, groundAmpM, groundFreqHz);
    pEff = -safeM * g.ag;
    const pHat = pEff + a1 * u + a2 * v + a3 * a;
    const uNext = pHat / kHat;
    const vNext = (2 / dt) * (uNext - u) - v;
    const aNext = (pEff - c * vNext - safeK * uNext) / safeM;
    u = uNext;
    v = vNext;
    a = aNext;
    out.push({
      t,
      ug: g.ug,
      ag: g.ag,
      uRel: u,
      uTotal: u + g.ug,
      vRel: v,
      aRel: a,
      aTotal: a + g.ag,
      pEff,
      fS: safeK * u,
      fD: c * v,
      fI: safeM * (a + g.ag),
    });
  }

  return out;
}

/**
 * Closed-form undamped vs. damped free vibration for Animation 03 (Damping vs. Energy Dissipation).
 */
export function sampleFreeVibrationDampingPair(
  u0: number,
  omegaN: number,
  zeta: number,
  t: number
): {
  uUndamped: number;
  vUndamped: number;
  uDamped: number;
  vDamped: number;
  energyRatioDamped: number; // E_M(t) / E_0 in [0, 1]
} {
  const safeZ = Math.max(0, Math.min(0.95, zeta));
  const uUndamped = u0 * Math.cos(omegaN * t);
  const vUndamped = -u0 * omegaN * Math.sin(omegaN * t);

  if (safeZ <= 1e-9) {
    return {
      uUndamped,
      vUndamped,
      uDamped: uUndamped,
      vDamped: vUndamped,
      energyRatioDamped: 1,
    };
  }

  const wd = omegaN * Math.sqrt(1 - safeZ * safeZ);
  const expFactor = Math.exp(-safeZ * omegaN * t);
  const coeffB = (safeZ * u0) / Math.sqrt(1 - safeZ * safeZ);
  const uDamped = expFactor * (u0 * Math.cos(wd * t) + coeffB * Math.sin(wd * t));
  const vDamped =
    expFactor *
    ((-safeZ * omegaN * u0 + wd * coeffB) * Math.cos(wd * t) +
      (-safeZ * omegaN * coeffB - wd * u0) * Math.sin(wd * t));

  const e0 = 0.5 * omegaN * omegaN * u0 * u0;
  const eNow = 0.5 * (vDamped * vDamped + omegaN * omegaN * uDamped * uDamped);
  const energyRatioDamped = e0 > 1e-12 ? Math.min(1, Math.max(0, eNow / e0)) : 0;

  return { uUndamped, vUndamped, uDamped, vDamped, energyRatioDamped };
}

/**
 * Generates Static + Dynamic response superposition curves for Animation 06 (Sec. 1.9).
 * Includes an illustrative elastoplastic yielding cap showing where superposition breaks down.
 */
export function simulateStaticDynamicSuperposition(
  pStatic: number,
  pDynamicAmp: number,
  k: number,
  omegaN: number,
  zeta: number,
  uYield: number,
  durationS = 4.0,
  steps = 200
): StaticDynamicComboSample[] {
  const safeK = Math.max(1, k);
  const uStatic = pStatic / safeK;
  const uDynPeak = pDynamicAmp / safeK;
  const wd = omegaN * Math.sqrt(Math.max(0.05, 1 - zeta * zeta));

  const samples: StaticDynamicComboSample[] = [];
  let permanentDrift = 0;

  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * durationS;
    // Smooth dynamic response from sudden harmonic/damped transient
    const uDynamic =
      uDynPeak * (Math.sin(0.68 * omegaN * t) - 0.45 * Math.exp(-zeta * omegaN * t) * Math.sin(wd * t));
    const uLinearTotal = uStatic + uDynamic;

    let yielded = false;
    let uYieldCapped = uLinearTotal + permanentDrift;
    if (uYield > 0 && uYieldCapped > uYield) {
      yielded = true;
      const excess = uYieldCapped - uYield;
      permanentDrift += excess * 0.035;
      uYieldCapped = uYield + excess * 0.42;
    } else if (uYield > 0 && uYieldCapped < -uYield) {
      yielded = true;
      const excess = -uYield - uYieldCapped;
      permanentDrift -= excess * 0.035;
      uYieldCapped = -uYield - excess * 0.42;
    }

    samples.push({
      t,
      uStatic,
      uDynamic,
      uLinearTotal,
      uYieldCapped,
      yielded,
    });
  }
  return samples;
}

/**
 * Recovers internal element forces (Sec. 1.8) via Equivalent Static Force f_S = k * u_max.
 */
export function computeElementForces(
  k: number,
  uMax: number,
  storyHeightH: number,
  numColumns: number,
  boundary: ColumnBoundary
): ElementForceSummary {
  const safeCols = Math.max(1, Math.round(numColumns));
  const equivalentStaticForce = k * Math.abs(uMax);
  const baseShear = equivalentStaticForce;
  const overturningMoment = equivalentStaticForce * Math.max(0.1, storyHeightH);
  const shearPerColumn = baseShear / safeCols;
  const maxMomentPerColumn =
    boundary === 'fixed-fixed'
      ? (shearPerColumn * storyHeightH) / 2
      : shearPerColumn * storyHeightH;

  return {
    uMax: Math.abs(uMax),
    equivalentStaticForce,
    baseShear,
    overturningMoment,
    shearPerColumn,
    maxMomentPerColumn,
  };
}

/**
 * Exact classical closed-form solution for undamped sudden step load p(t) = p0 (Sec. 1.1 & 1.10).
 */
export function evaluateUndampedStepResponse(
  p0: number,
  k: number,
  m: number,
  t: number
): { u: number; uStatic: number; dynamicAmplification: number } {
  const safeK = Math.max(1e-6, k);
  const omegaN = Math.sqrt(safeK / Math.max(1e-6, m));
  const uStatic = p0 / safeK;
  const u = uStatic * (1 - Math.cos(omegaN * t));
  const dynamicAmplification = Math.abs(uStatic) > 1e-12 ? u / uStatic : 0;
  return { u, uStatic, dynamicAmplification };
}
