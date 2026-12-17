/**
 * Pure Physics & Mathematical Kernel for Chopra Chapter 4:
 * "Response to Arbitrary, Step, and Pulse Excitations" (6th Ed., §§4.1–4.12)
 *
 * Zero React/DOM dependencies — 100% deterministic & unit-tested via node:test.
 * Strictly SI units throughout: m, s, kg, N, N/m, N·s/m, rad/s, N·s.
 */

export type PulseShapeKind = 'rectangular' | 'half_sine' | 'triangular';

/**
 * Exact Unit Impulse Response Function h(t) of a linear time-invariant SDOF system.
 * SI Unit: m / (N·s) = s / kg.
 *
 * Valid for all damping regimes:
 * - Undamped (ζ = 0):       h(t) = (1 / (m ω_n)) sin(ω_n t)
 * - Underdamped (0 < ζ < 1): h(t) = (1 / (m ω_d)) exp(-ζ ω_n t) sin(ω_d t)
 * - Critically damped (ζ = 1): h(t) = (t / m) exp(-ω_n t)
 * - Overdamped (ζ > 1):     h(t) = (1 / (m ω_n √(ζ²-1))) exp(-ζ ω_n t) sinh(ω_n √(ζ²-1) t)
 */
export function evalUnitImpulseResponse(
  t: number,
  m: number,
  omegaN: number,
  zeta: number
): number {
  if (t < 0) return 0;
  const safeM = Math.max(1e-12, m);
  const safeWn = Math.max(1e-12, omegaN);
  const safeZ = Math.max(0, zeta);

  if (safeZ < 1e-10) {
    return Math.sin(safeWn * t) / (safeM * safeWn);
  }
  if (safeZ < 1 - 1e-7) {
    const omegaD = safeWn * Math.sqrt(1 - safeZ * safeZ);
    return (Math.exp(-safeZ * safeWn * t) * Math.sin(omegaD * t)) / (safeM * omegaD);
  }
  if (Math.abs(safeZ - 1) <= 1e-7) {
    return (t / safeM) * Math.exp(-safeWn * t);
  }
  const s = safeWn * Math.sqrt(safeZ * safeZ - 1);
  return (Math.exp(-safeZ * safeWn * t) * Math.sinh(s * t)) / (safeM * s);
}

/**
 * Exact Free-Vibration response due to non-zero initial conditions u(0)=u0, u̇(0)=v0
 * for an underdamped/undamped SDOF system (0 ≤ ζ < 1).
 * Combined linearly with Duhamel's integral: u_total(t) = u_IC(t) + ∫ h(t-τ) p(τ) dτ.
 */
export function evalFreeVibrationIC(
  t: number,
  u0: number,
  v0: number,
  omegaN: number,
  zeta: number
): number {
  if (t < 0) return 0;
  const safeZ = Math.max(0, Math.min(0.9999, zeta));
  const omegaD = omegaN * Math.sqrt(1 - safeZ * safeZ);
  const decay = Math.exp(-safeZ * omegaN * t);
  return decay * (u0 * Math.cos(omegaD * t) + ((v0 + safeZ * omegaN * u0) / omegaD) * Math.sin(omegaD * t));
}

/**
 * Exact closed-form response of an underdamped/undamped SDOF system (0 ≤ ζ < 1)
 * starting from rest under sudden Step Force p(t) = F0 · H(t).
 *
 * Returns normalized u(t) / u_st where u_st = F0 / k:
 *   u(t) / u_st = 1 - exp(-ζ ω_n t) [ cos(ω_d t) + (ζ / √(1-ζ²)) sin(ω_d t) ]
 */
export function evalStepResponseNorm(t: number, omegaN: number, zeta: number): number {
  if (t <= 0) return 0;
  const safeZ = Math.max(0, Math.min(0.9999, zeta));
  const root = Math.sqrt(1 - safeZ * safeZ);
  const omegaD = omegaN * root;
  const decay = Math.exp(-safeZ * omegaN * t);
  return 1 - decay * (Math.cos(omegaD * t) + (safeZ / root) * Math.sin(omegaD * t));
}

/**
 * Exact peak Dynamic Magnification Factor and peak time for sudden Step Force (0 ≤ ζ < 1):
 *   t_peak = π / ω_d = T_d / 2
 *   R_d,step = u_max / u_st = 1 + exp(-π ζ / √(1 - ζ²))
 */
export function computeStepPeakMetrics(omegaN: number, zeta: number): {
  tPeak: number;
  RdMax: number;
  overshootPct: number;
} {
  const safeZ = Math.max(0, Math.min(0.999, zeta));
  const root = Math.sqrt(1 - safeZ * safeZ);
  const omegaD = omegaN * root;
  const tPeak = Math.PI / omegaD;
  const overshoot = Math.exp((-Math.PI * safeZ) / root);
  return {
    tPeak,
    RdMax: 1 + overshoot,
    overshootPct: overshoot * 100,
  };
}

/**
 * Exact closed-form response of an underdamped/undamped SDOF system (0 ≤ ζ < 1)
 * starting from rest under a Linearly Increasing Ramp Force p(t) = F0 · (t / t_r) for t ≥ 0.
 * Normalized by u_st = F0 / k (where F0 is force attained at t = t_r):
 *   u(t) / u_st = (1 / (ω_n t_r)) [ ω_n t - 2ζ + exp(-ζ ω_n t) (2ζ cos(ω_d t) + ((2ζ² - 1)/√(1-ζ²)) sin(ω_d t)) ]
 */
export function evalRampResponseNorm(
  t: number,
  tr: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  const safeTr = Math.max(1e-9, tr);
  const safeZ = Math.max(0, Math.min(0.9999, zeta));
  const root = Math.sqrt(1 - safeZ * safeZ);
  const omegaD = omegaN * root;
  const decay = Math.exp(-safeZ * omegaN * t);
  const bracket =
    omegaN * t -
    2 * safeZ +
    decay * (2 * safeZ * Math.cos(omegaD * t) + ((2 * safeZ * safeZ - 1) / root) * Math.sin(omegaD * t));
  return bracket / (omegaN * safeTr);
}

/**
 * Exact closed-form response to Step Force with Finite Rise Time t_r:
 *   p(t) = F0 · (t / t_r)  for 0 ≤ t ≤ t_r, and p(t) = F0 for t > t_r.
 * Obtained rigorously by linear superposition of two opposite ramps:
 *   u(t) = u_ramp(t) - u_ramp(t - t_r) · H(t - t_r).
 */
export function evalStepFiniteRiseNorm(
  t: number,
  tr: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  if (tr <= 1e-9) return evalStepResponseNorm(t, omegaN, zeta);
  return evalRampResponseNorm(t, tr, omegaN, zeta) - evalRampResponseNorm(t - tr, tr, omegaN, zeta);
}

/**
 * Exact closed-form response to Rectangular Pulse Force of amplitude F0 and duration t_d:
 *   p(t) = F0 for 0 ≤ t ≤ t_d, and p(t) = 0 for t > t_d.
 * Superposition of two opposite steps: u(t) = u_step(t) - u_step(t - t_d) · H(t - t_d).
 */
export function evalRectangularPulseNorm(
  t: number,
  td: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  return evalStepResponseNorm(t, omegaN, zeta) - evalStepResponseNorm(t - td, omegaN, zeta);
}

/**
 * Exact closed-form response to Symmetrical Triangular Pulse Force of peak F0 and total duration t_d:
 *   p(t) = F0 (2t/t_d) on [0, t_d/2], F0 (2 - 2t/t_d) on [t_d/2, t_d], 0 for t > t_d.
 * Exact linear superposition of three ramps with slope +2F0/t_d at t=0, -4F0/t_d at t=t_d/2, +2F0/t_d at t=t_d!
 * Valid for BOTH undamped and underdamped (0 ≤ ζ < 1) systems with zero approximation.
 */
export function evalSymTriangularPulseNorm(
  t: number,
  td: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  const halfTd = Math.max(1e-9, td / 2);
  return (
    evalRampResponseNorm(t, halfTd, omegaN, zeta) -
    2 * evalRampResponseNorm(t - halfTd, halfTd, omegaN, zeta) +
    evalRampResponseNorm(t - td, halfTd, omegaN, zeta)
  );
}

/**
 * Exact closed-form response to Half-Cycle Sine Pulse Force:
 *   p(t) = F0 sin(π t / t_d) on [0, t_d], 0 for t > t_d.
 * Uses exact analytical solution for undamped (including exact L'Hôpital resonance at t_d/T_n = 1/2)
 * and exact analytical forced + free solution for underdamped (0 < ζ < 1).
 */
export function evalHalfSinePulseNorm(
  t: number,
  td: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  const safeTd = Math.max(1e-9, td);
  const safeZ = Math.max(0, Math.min(0.9999, zeta));
  const omegaP = Math.PI / safeTd;
  const r = omegaP / omegaN; // Note: r = T_n / (2 t_d)

  // Helper returning [u/u_st, u̇/(u_st ω_n)] at any time t in [0, td]
  const forcedState = (tau: number): [number, number] => {
    if (safeZ < 1e-10 && Math.abs(r - 1) < 1e-6) {
      // Exact undamped resonance t_d = T_n / 2 (ω_p = ω_n)
      const wnTau = omegaN * tau;
      const u = 0.5 * (Math.sin(wnTau) - wnTau * Math.cos(wnTau));
      const vNorm = 0.5 * wnTau * Math.sin(wnTau);
      return [u, vNorm];
    }
    const oneMinusR2 = 1 - r * r;
    const twoZetaR = 2 * safeZ * r;
    const denom = oneMinusR2 * oneMinusR2 + twoZetaR * twoZetaR;
    const C = -twoZetaR / denom;
    const D = oneMinusR2 / denom;

    const root = Math.sqrt(1 - safeZ * safeZ);
    const omegaD = omegaN * root;
    // Zero initial conditions: A + C = 0 => A = -C;  -ζω_n A + ω_d B + ω_p D = 0
    const A = -C;
    const B = (safeZ * A - r * D) / root;

    const decay = Math.exp(-safeZ * omegaN * tau);
    const cosD = Math.cos(omegaD * tau);
    const sinD = Math.sin(omegaD * tau);
    const cosP = Math.cos(omegaP * tau);
    const sinP = Math.sin(omegaP * tau);

    const u = decay * (A * cosD + B * sinD) + C * cosP + D * sinP;
    const vNorm =
      decay * ((-safeZ * A + root * B) * cosD + (-safeZ * B - root * A) * sinD) +
      r * (-C * sinP + D * cosP);
    return [u, vNorm];
  };

  if (t <= safeTd) {
    return forcedState(t)[0];
  }
  const [uEnd, vEndNorm] = forcedState(safeTd);
  const dt = t - safeTd;
  return evalFreeVibrationIC(dt, uEnd, vEndNorm * omegaN, omegaN, safeZ);
}

/** Evaluates normalized force p(t) / F0 for any canonical pulse shape */
export function evalPulseForceNorm(kind: PulseShapeKind, t: number, td: number): number {
  if (t < 0 || t > td || td <= 0) return 0;
  if (kind === 'rectangular') return 1;
  if (kind === 'half_sine') return Math.sin((Math.PI * t) / td);
  const half = td / 2;
  return t <= half ? t / half : (td - t) / half;
}

/** Evaluates total impulse area I = ∫₀^{td} p(t) dt for peak amplitude F0 */
export function computePulseImpulseArea(kind: PulseShapeKind, F0: number, td: number): number {
  if (kind === 'rectangular') return F0 * td;
  if (kind === 'half_sine') return (2 / Math.PI) * F0 * td;
  return 0.5 * F0 * td;
}

/** Unified evaluator for normalized pulse displacement u(t) / (F0 / k) */
export function evalPulseResponseNorm(
  kind: PulseShapeKind,
  t: number,
  td: number,
  omegaN: number,
  zeta: number
): number {
  if (kind === 'rectangular') return evalRectangularPulseNorm(t, td, omegaN, zeta);
  if (kind === 'half_sine') return evalHalfSinePulseNorm(t, td, omegaN, zeta);
  return evalSymTriangularPulseNorm(t, td, omegaN, zeta);
}

/**
 * Pure-impulse approximation response u_imp(t) = I · h(t), normalized by (F0 / k)
 * when I = α F0 t_d (α = 1 rect, 2/π half-sine, 0.5 triangle):
 *   u_imp(t) / u_st = (I / F0) · (k / (m ω_d)) exp(-ζ ω_n t) sin(ω_d t)
 *                   = (I / F0) · (ω_n² / ω_d) exp(-ζ ω_n t) sin(ω_d t).
 */
export function evalPureImpulseApproxNorm(
  kind: PulseShapeKind,
  t: number,
  td: number,
  omegaN: number,
  zeta: number
): number {
  if (t <= 0) return 0;
  const alpha = kind === 'rectangular' ? 1 : kind === 'half_sine' ? 2 / Math.PI : 0.5;
  const impulseOverF0 = alpha * td;
  // m = 1, k = ω_n² => u_st = F0 / ω_n² => u / u_st = impulseOverF0 * ω_n² * h(t; m=1)
  return impulseOverF0 * omegaN * omegaN * evalUnitImpulseResponse(t, 1, omegaN, zeta);
}

/**
 * Computes exact peak Dynamic Magnification Factor (Shock Spectrum R_d = max|u(t)| / u_st)
 * across a grid of t_d / T_n ratios for any pulse shape or finite-rise step.
 */
export function computeShockSpectrum(params: {
  kind: PulseShapeKind | 'finite_rise_step';
  tdOverTnGrid: readonly number[];
  zeta: number;
}): { tdOverTn: number; RdMax: number; occursInForcedPhase: boolean }[] {
  const { kind, tdOverTnGrid, zeta } = params;
  const Tn = 1.0;
  const omegaN = 2 * Math.PI / Tn;

  return tdOverTnGrid.map((ratio) => {
    const td = Math.max(0.01, ratio * Tn);
    const totalTime = td + 1.35 * Tn;
    const steps = 220;
    let maxVal = 0;
    let maxT = 0;

    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * totalTime;
      const val =
        kind === 'finite_rise_step'
          ? evalStepFiniteRiseNorm(t, td, omegaN, zeta)
          : evalPulseResponseNorm(kind, t, td, omegaN, zeta);
      const absV = Math.abs(val);
      if (absV > maxVal) {
        maxVal = absV;
        maxT = t;
      }
    }
    return {
      tdOverTn: ratio,
      RdMax: maxVal,
      occursInForcedPhase: maxT <= td + 1e-6,
    };
  });
}

export interface DuhamelSliceContribution {
  index: number;
  tauMid: number;
  forceVal: number;
  impulseArea: number;
  /** Contribution to displacement at t = tTarget */
  uAtTarget: number;
  /** Time trace of this single impulse slice u_j(t) across sample grid */
  trace: number[];
}

/**
 * Discrete Duhamel Impulse Decomposition for visualizing convolution step-by-step:
 * Splits arbitrary force p(τ) on [0, tTarget] into N slices of width Δτ, computes each
 * slice's damped impulse response Δu_j(t) = p(τ_j) Δτ · h(t - τ_j), and superposes them.
 */
export function computeDuhamelDecomposition(params: {
  pFn: (t: number) => number;
  m: number;
  k: number;
  zeta: number;
  tTarget: number;
  tMaxPlot: number;
  numSlices: number;
  plotSteps: number;
}): {
  tGrid: number[];
  forceGrid: number[];
  slices: DuhamelSliceContribution[];
  uDuhamelApprox: number[];
  uExactRef: number[];
  uTargetApprox: number;
  uTargetExact: number;
} {
  const { pFn, m, k, zeta, tTarget, tMaxPlot, numSlices, plotSteps } = params;
  const omegaN = Math.sqrt(k / m);
  const N = Math.max(2, Math.min(40, Math.floor(numSlices)));
  const M = Math.max(40, Math.floor(plotSteps));
  const dTau = tTarget / N;

  const tGrid: number[] = [];
  const forceGrid: number[] = [];
  for (let i = 0; i <= M; i++) {
    const t = (i / M) * tMaxPlot;
    tGrid.push(t);
    forceGrid.push(pFn(t));
  }

  const slices: DuhamelSliceContribution[] = [];
  const uDuhamelApprox = new Array<number>(M + 1).fill(0);

  for (let j = 0; j < N; j++) {
    const tauMid = (j + 0.5) * dTau;
    const forceVal = pFn(tauMid);
    const impulseArea = forceVal * dTau;
    const uAtTarget = impulseArea * evalUnitImpulseResponse(tTarget - tauMid, m, omegaN, zeta);
    const trace = tGrid.map((t) =>
      t >= tauMid ? impulseArea * evalUnitImpulseResponse(t - tauMid, m, omegaN, zeta) : 0
    );
    for (let i = 0; i <= M; i++) uDuhamelApprox[i] += trace[i];
    slices.push({ index: j, tauMid, forceVal, impulseArea, uAtTarget, trace });
  }

  // High-resolution RK4 reference for exact comparison over [0, tMaxPlot]
  const c = 2 * zeta * m * omegaN;
  const uExactRef: number[] = [0];
  let u = 0;
  let v = 0;
  const dt = tMaxPlot / M;
  const sub = 6;
  const h = dt / sub;

  for (let i = 0; i < M; i++) {
    let t = i * dt;
    for (let s = 0; s < sub; s++) {
      const acc = (tt: number, uu: number, vv: number) => (pFn(tt) - c * vv - k * uu) / m;
      const k1u = v;
      const k1v = acc(t, u, v);
      const k2u = v + 0.5 * h * k1v;
      const k2v = acc(t + 0.5 * h, u + 0.5 * h * k1u, v + 0.5 * h * k1v);
      const k3u = v + 0.5 * h * k2v;
      const k3v = acc(t + 0.5 * h, u + 0.5 * h * k2u, v + 0.5 * h * k2v);
      const k4u = v + h * k3v;
      const k4v = acc(t + h, u + h * k3u, v + h * k3v);
      u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
      v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      t += h;
    }
    uExactRef.push(u);
  }

  const targetIdx = Math.min(M, Math.round((tTarget / tMaxPlot) * M));
  const uTargetApprox = slices.reduce((acc, s) => acc + s.uAtTarget, 0);
  const uTargetExact = uExactRef[targetIdx] ?? 0;

  return {
    tGrid,
    forceGrid,
    slices,
    uDuhamelApprox,
    uExactRef,
    uTargetApprox,
    uTargetExact,
  };
}

export interface BasePulseSample {
  t: number;
  /** Ground acceleration ü_g(t) [m/s²] */
  ag: number;
  /** Ground displacement u_g(t) [m] */
  ug: number;
  /** Structural relative displacement u(t) = u^t - u_g [m] */
  uRel: number;
  /** Structural total/absolute displacement u^t(t) = u + u_g [m] */
  uAbs: number;
  /** Effective earthquake force p_eff(t) / m = -ü_g(t) [m/s²] */
  pEffPerMass: number;
}

/**
 * Exact coupled RK4 simulation of a linear SDOF structure under a full-cycle sinusoidal
 * ground acceleration pulse:
 *   ü_g(t) = a_g0 sin(2π t / T_p)  for 0 ≤ t ≤ T_p, and 0 for t > T_p.
 *
 * Notice the physical elegance of a full-cycle sine acceleration pulse:
 * - Ground velocity: u̇_g(t) = (a_g0 T_p / 2π) [1 - cos(2π t / T_p)], returns cleanly to 0 at t = T_p!
 * - Ground displacement: u_g(t) = (a_g0 T_p / 2π) [t - (T_p / 2π) sin(2π t / T_p)], settles smoothly at permanent tectonic offset D_g = a_g0 T_p² / (2π) for t ≥ T_p!
 * This dramatically and unmistakably distinguishes relative drift u(t) (oscillates around 0)
 * from absolute total displacement u^t(t) = u(t) + u_g(t) (oscillates around permanent ground offset D_g)!
 */
export function simulateBasePulseGroundMotion(params: {
  ag0: number;
  pulsePeriodTp: number;
  omegaN: number;
  zeta: number;
  duration: number;
  steps: number;
}): BasePulseSample[] {
  const { ag0, pulsePeriodTp, omegaN, zeta, duration, steps } = params;
  const safeTp = Math.max(0.05, pulsePeriodTp);
  const safeSteps = Math.max(40, Math.floor(steps));
  const dt = duration / safeSteps;
  const sub = 6;
  const h = dt / sub;
  const omegaG = (2 * Math.PI) / safeTp;

  const evalAg = (t: number) => (t >= 0 && t <= safeTp ? ag0 * Math.sin(omegaG * t) : 0);
  const evalUg = (t: number) => {
    if (t <= 0) return 0;
    if (t <= safeTp) {
      return (ag0 / omegaG) * (t - Math.sin(omegaG * t) / omegaG);
    }
    return (ag0 / omegaG) * safeTp; // Permanent ground offset D_g = a_g0 T_p² / (2π)
  };

  let u = 0; // relative displacement u(t)
  let v = 0; // relative velocity u̇(t)
  const samples: BasePulseSample[] = [];

  for (let i = 0; i <= safeSteps; i++) {
    const t = i * dt;
    const ag = evalAg(t);
    const ug = evalUg(t);
    samples.push({
      t,
      ag,
      ug,
      uRel: u,
      uAbs: u + ug,
      pEffPerMass: -ag,
    });

    if (i < safeSteps) {
      let ts = t;
      for (let s = 0; s < sub; s++) {
        // Equation of motion: ü + 2ζω_n u̇ + ω_n² u = -ü_g(t)
        const acc = (tt: number, uu: number, vv: number) =>
          -evalAg(tt) - 2 * zeta * omegaN * vv - omegaN * omegaN * uu;
        const k1u = v;
        const k1v = acc(ts, u, v);
        const k2u = v + 0.5 * h * k1v;
        const k2v = acc(ts + 0.5 * h, u + 0.5 * h * k1u, v + 0.5 * h * k1v);
        const k3u = v + 0.5 * h * k2v;
        const k3v = acc(ts + 0.5 * h, u + 0.5 * h * k2u, v + 0.5 * h * k2v);
        const k4u = v + h * k3v;
        const k4v = acc(ts + h, u + h * k3u, v + h * k3v);
        u += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
        v += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        ts += h;
      }
    }
  }
  return samples;
}
