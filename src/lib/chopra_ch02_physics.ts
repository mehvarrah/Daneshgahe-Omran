/**
 * Pure, deterministic physics & analytical solver engine for
 * Chopra Chapter 2 — Free Vibration (Undamped, Viscously Damped, Energy & Coulomb Friction).
 * All SI units: m [kg], k [N/m], c [N·s/m], u [m], v [m/s], a [m/s²], E [J], t [s].
 */

export type DampingRegime = 'undamped' | 'underdamped' | 'critical' | 'overdamped';

export interface SdofDynamicParams {
  m: number; // mass [kg]
  k: number; // stiffness [N/m]
  c: number; // viscous damping coefficient [N·s/m]
  omegaN: number; // natural circular frequency [rad/s]
  fN: number; // natural cyclic frequency [Hz]
  Tn: number; // natural period [s]
  cCr: number; // critical damping coefficient [N·s/m]
  zeta: number; // damping ratio [-]
  regime: DampingRegime;
  omegaD: number | null; // damped circular frequency [rad/s], null if zeta >= 1
  fD: number | null; // damped cyclic frequency [Hz], null if zeta >= 1
  Td: number | null; // damped natural period [s], null if zeta >= 1
  logDecrement: number | null; // logarithmic decrement delta, null if zeta >= 1
}

export interface FreeVibrationSample {
  t: number;
  u: number; // displacement [m]
  v: number; // velocity [m/s]
  a: number; // acceleration [m/s²]
  envelope: number; // positive decay envelope [m]
  ek: number; // kinetic energy [J]
  es: number; // elastic strain potential energy [J]
  em: number; // total mechanical energy E_K + E_S [J]
  ed: number; // cumulative dissipated energy E_0 - E_M [J]
  powerD: number; // instantaneous viscous power dissipation c*v² [W]
}

export interface CoulombSample {
  t: number;
  u: number;
  v: number;
  a: number;
  envelope: number; // linear positive envelope [m]
  ek: number;
  es: number;
  em: number;
  ed: number;
  stopped: boolean;
  halfCycleIndex: number; // 1-based while moving, 0 when stopped
}

export interface CoulombStoppingSummary {
  frictionForce: number; // F = mu_f * m * g [N]
  uF: number; // friction displacement offset F / k [m]
  decayPerHalfCycle: number; // 2 * uF [m]
  decayPerCycle: number; // 4 * uF [m]
  activeHalfCycles: number; // integer count of moving half-cycles
  stopTime: number; // exact stopping time [s]
  permanentOffset: number; // residual resting displacement u_stop [m]
  omegaN: number;
  Tn: number;
}

export interface LogDecrementResult {
  jCycles: number;
  delta: number;
  zetaExact: number;
  zetaApprox: number;
  Td: number;
  Tn: number;
  omegaD: number;
  omegaN: number;
}

export const GRAVITY_SI = 9.81; // m/s²

export function computeSdofParams(m: number, k: number, c: number): SdofDynamicParams {
  const safeM = Math.max(1e-6, Number.isFinite(m) ? m : 1);
  const safeK = Math.max(1e-6, Number.isFinite(k) ? k : 1);
  const safeC = Math.max(0, Number.isFinite(c) ? c : 0);

  const omegaN = Math.sqrt(safeK / safeM);
  const fN = omegaN / (2 * Math.PI);
  const Tn = (2 * Math.PI) / omegaN;
  const cCr = 2 * safeM * omegaN;
  const zeta = safeC / cCr;

  let regime: DampingRegime;
  if (zeta <= 1e-9) {
    regime = 'undamped';
  } else if (Math.abs(zeta - 1) <= 1e-6) {
    regime = 'critical';
  } else if (zeta < 1) {
    regime = 'underdamped';
  } else {
    regime = 'overdamped';
  }

  let omegaD: number | null = null;
  let fD: number | null = null;
  let Td: number | null = null;
  let logDecrement: number | null = null;

  if (regime === 'undamped') {
    omegaD = omegaN;
    fD = fN;
    Td = Tn;
    logDecrement = 0;
  } else if (regime === 'underdamped') {
    const root = Math.sqrt(Math.max(0, 1 - zeta * zeta));
    omegaD = omegaN * root;
    fD = omegaD / (2 * Math.PI);
    Td = (2 * Math.PI) / omegaD;
    logDecrement = (2 * Math.PI * zeta) / root;
  }

  return {
    m: safeM,
    k: safeK,
    c: safeC,
    omegaN,
    fN,
    Tn,
    cCr,
    zeta,
    regime,
    omegaD,
    fD,
    Td,
    logDecrement,
  };
}

export function computeInitialEnergy(m: number, k: number, u0: number, v0: number): number {
  return 0.5 * m * v0 * v0 + 0.5 * k * u0 * u0;
}

export function computeUndampedAmplitudeAndPhase(
  omegaN: number,
  u0: number,
  v0: number
): { amplitude: number; phaseRad: number; phaseDeg: number } {
  const b = v0 / Math.max(1e-9, omegaN);
  const amplitude = Math.hypot(u0, b);
  const phaseRad = Math.atan2(b, u0);
  const phaseDeg = (phaseRad * 180) / Math.PI;
  return { amplitude, phaseRad, phaseDeg };
}

/**
 * Exact closed-form analytical evaluation of viscous free vibration
 * across all four regimes: undamped, underdamped, critically damped, overdamped.
 */
export function evaluateViscousFreeVibration(
  params: SdofDynamicParams,
  u0: number,
  v0: number,
  t: number
): FreeVibrationSample {
  const safeT = Math.max(0, Number.isFinite(t) ? t : 0);
  const { m, k, c, omegaN, zeta, regime } = params;
  const e0 = computeInitialEnergy(m, k, u0, v0);

  let u = 0;
  let v = 0;
  let a = 0;
  let envelope = 0;

  if (regime === 'undamped') {
    const A = u0;
    const B = v0 / omegaN;
    const cosT = Math.cos(omegaN * safeT);
    const sinT = Math.sin(omegaN * safeT);
    u = A * cosT + B * sinT;
    v = -A * omegaN * sinT + B * omegaN * cosT;
    a = -omegaN * omegaN * u;
    envelope = Math.hypot(A, B);
  } else if (regime === 'underdamped') {
    const omegaD = params.omegaD ?? omegaN * Math.sqrt(1 - zeta * zeta);
    const decay = Math.exp(-zeta * omegaN * safeT);
    const A = u0;
    const B = (v0 + zeta * omegaN * u0) / omegaD;
    const cosT = Math.cos(omegaD * safeT);
    const sinT = Math.sin(omegaD * safeT);
    const bracket = A * cosT + B * sinT;
    const bracketDot = -A * omegaD * sinT + B * omegaD * cosT;
    u = decay * bracket;
    v = decay * (-zeta * omegaN * bracket + bracketDot);
    a = -2 * zeta * omegaN * v - omegaN * omegaN * u;
    envelope = Math.hypot(A, B) * decay;
  } else if (regime === 'critical') {
    const decay = Math.exp(-omegaN * safeT);
    const C1 = u0;
    const C2 = v0 + omegaN * u0;
    u = (C1 + C2 * safeT) * decay;
    v = (C2 - omegaN * (C1 + C2 * safeT)) * decay;
    a = -2 * omegaN * v - omegaN * omegaN * u;
    envelope = Math.abs(u);
  } else {
    // Overdamped (zeta > 1)
    const root = Math.sqrt(Math.max(1e-12, zeta * zeta - 1));
    const s1 = omegaN * (-zeta + root);
    const s2 = omegaN * (-zeta - root);
    const denom = s1 - s2;
    const C1 = (v0 - s2 * u0) / denom;
    const C2 = (s1 * u0 - v0) / denom;
    const e1 = Math.exp(s1 * safeT);
    const e2 = Math.exp(s2 * safeT);
    u = C1 * e1 + C2 * e2;
    v = C1 * s1 * e1 + C2 * s2 * e2;
    a = -2 * zeta * omegaN * v - omegaN * omegaN * u;
    envelope = Math.abs(u);
  }

  const ek = 0.5 * m * v * v;
  const es = 0.5 * k * u * u;
  const em = ek + es;
  const ed = regime === 'undamped' ? 0 : Math.max(0, e0 - em);
  const powerD = c * v * v;

  return { t: safeT, u, v, a, envelope, ek, es, em, ed, powerD };
}

/**
 * Exact stopping summary for Coulomb dry-friction free vibration released from rest (u0, v0=0).
 */
export function computeCoulombStoppingSummary(
  m: number,
  k: number,
  muF: number,
  u0: number,
  g: number = GRAVITY_SI
): CoulombStoppingSummary {
  const safeM = Math.max(1e-6, m);
  const safeK = Math.max(1e-6, k);
  const safeMu = Math.max(0, muF);
  const omegaN = Math.sqrt(safeK / safeM);
  const Tn = (2 * Math.PI) / omegaN;
  const frictionForce = safeMu * safeM * g;
  const uF = frictionForce / safeK;
  const absU0 = Math.abs(u0);
  const sign0 = u0 < 0 ? -1 : 1;

  if (uF <= 1e-12) {
    return {
      frictionForce: 0,
      uF: 0,
      decayPerHalfCycle: 0,
      decayPerCycle: 0,
      activeHalfCycles: Number.POSITIVE_INFINITY,
      stopTime: Number.POSITIVE_INFINITY,
      permanentOffset: 0,
      omegaN,
      Tn,
    };
  }

  if (absU0 <= uF) {
    return {
      frictionForce,
      uF,
      decayPerHalfCycle: 2 * uF,
      decayPerCycle: 4 * uF,
      activeHalfCycles: 0,
      stopTime: 0,
      permanentOffset: u0,
      omegaN,
      Tn,
    };
  }

  // After n half-cycles, peak magnitude is absU0 - 2*n*uF.
  // Motion stops when absU0 - 2*n*uF <= uF => n >= (absU0 - uF) / (2*uF).
  const activeHalfCycles = Math.ceil((absU0 - uF - 1e-12) / (2 * uF));
  const stopTime = activeHalfCycles * (Tn / 2);
  const permanentOffset =
    sign0 * (activeHalfCycles % 2 === 0 ? 1 : -1) * (absU0 - 2 * activeHalfCycles * uF);

  return {
    frictionForce,
    uF,
    decayPerHalfCycle: 2 * uF,
    decayPerCycle: 4 * uF,
    activeHalfCycles,
    stopTime,
    permanentOffset,
    omegaN,
    Tn,
  };
}

/**
 * Exact piecewise analytical evaluation of Coulomb dry-friction free vibration (released from u0, v0 = 0).
 */
export function evaluateCoulombFreeVibration(
  m: number,
  k: number,
  muF: number,
  u0: number,
  t: number,
  g: number = GRAVITY_SI
): CoulombSample {
  const safeT = Math.max(0, Number.isFinite(t) ? t : 0);
  const summary = computeCoulombStoppingSummary(m, k, muF, u0, g);
  const { uF, omegaN, Tn, activeHalfCycles, stopTime, permanentOffset } = summary;
  const e0 = 0.5 * k * u0 * u0;
  const absU0 = Math.abs(u0);
  const sign0 = u0 < 0 ? -1 : 1;

  if (uF <= 1e-12) {
    const u = u0 * Math.cos(omegaN * safeT);
    const v = -u0 * omegaN * Math.sin(omegaN * safeT);
    const a = -omegaN * omegaN * u;
    const ek = 0.5 * m * v * v;
    const es = 0.5 * k * u * u;
    return {
      t: safeT,
      u,
      v,
      a,
      envelope: absU0,
      ek,
      es,
      em: ek + es,
      ed: 0,
      stopped: false,
      halfCycleIndex: Math.floor(safeT / (Tn / 2)) + 1,
    };
  }

  const linearEnvelope = Math.max(0, absU0 - (4 * uF * safeT) / Tn);

  if (activeHalfCycles === 0 || safeT >= stopTime - 1e-12) {
    const es = 0.5 * k * permanentOffset * permanentOffset;
    return {
      t: safeT,
      u: permanentOffset,
      v: 0,
      a: 0,
      envelope: linearEnvelope,
      ek: 0,
      es,
      em: es,
      ed: Math.max(0, e0 - es),
      stopped: true,
      halfCycleIndex: 0,
    };
  }

  const halfPeriod = Tn / 2;
  const n = Math.min(activeHalfCycles, Math.floor(safeT / halfPeriod) + 1);
  const amp = absU0 - (2 * n - 1) * uF;
  const centerSign = n % 2 === 1 ? 1 : -1;

  const u = sign0 * (amp * Math.cos(omegaN * safeT) + centerSign * uF);
  const v = -sign0 * amp * omegaN * Math.sin(omegaN * safeT);
  const a = -sign0 * amp * omegaN * omegaN * Math.cos(omegaN * safeT);
  const ek = 0.5 * m * v * v;
  const es = 0.5 * k * u * u;
  const em = ek + es;

  return {
    t: safeT,
    u,
    v,
    a,
    envelope: linearEnvelope,
    ek,
    es,
    em,
    ed: Math.max(0, e0 - em),
    stopped: false,
    halfCycleIndex: n,
  };
}

/**
 * Logarithmic decrement calculator for experimental pull-back free-vibration tests.
 */
export function solveLogarithmicDecrement(
  uFirst: number,
  uLater: number,
  jCycles: number,
  elapsedTimeSec: number
): LogDecrementResult {
  const safeU1 = Math.max(1e-9, Math.abs(uFirst));
  const safeU2 = Math.max(1e-9, Math.min(safeU1, Math.abs(uLater)));
  const safeJ = Math.max(1, Math.round(jCycles));
  const safeElapsed = Math.max(1e-6, elapsedTimeSec);

  const delta = Math.log(safeU1 / safeU2) / safeJ;
  const zetaExact = delta / Math.sqrt(4 * Math.PI * Math.PI + delta * delta);
  const zetaApprox = delta / (2 * Math.PI);
  const Td = safeElapsed / safeJ;
  const omegaD = (2 * Math.PI) / Td;
  const omegaN = omegaD / Math.sqrt(Math.max(1e-9, 1 - zetaExact * zetaExact));
  const Tn = (2 * Math.PI) / omegaN;

  return {
    jCycles: safeJ,
    delta,
    zetaExact,
    zetaApprox,
    Td,
    Tn,
    omegaD,
    omegaN,
  };
}

/**
 * Generates uniform time series for viscous free vibration plotting.
 */
export function sampleViscousSeries(
  params: SdofDynamicParams,
  u0: number,
  v0: number,
  tMax: number,
  steps = 240
): FreeVibrationSample[] {
  const safeSteps = Math.max(16, Math.min(1000, Math.floor(steps)));
  const safeTMax = Math.max(0.1, tMax);
  const out: FreeVibrationSample[] = [];
  for (let i = 0; i <= safeSteps; i++) {
    const t = (i / safeSteps) * safeTMax;
    out.push(evaluateViscousFreeVibration(params, u0, v0, t));
  }
  return out;
}

/**
 * Generates uniform time series for Coulomb free vibration plotting.
 */
export function sampleCoulombSeries(
  m: number,
  k: number,
  muF: number,
  u0: number,
  tMax: number,
  steps = 240
): CoulombSample[] {
  const safeSteps = Math.max(16, Math.min(1000, Math.floor(steps)));
  const safeTMax = Math.max(0.1, tMax);
  const out: CoulombSample[] = [];
  for (let i = 0; i <= safeSteps; i++) {
    const t = (i / safeSteps) * safeTMax;
    out.push(evaluateCoulombFreeVibration(m, k, muF, u0, t));
  }
  return out;
}
