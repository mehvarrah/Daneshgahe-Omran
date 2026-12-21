// ============================================================================
// CHOPRA STRUCTURAL DYNAMICS WORKSTATION — NUMERICAL PHYSICS & SOLVER ENGINE
// Covers Anil K. Chopra, "Dynamics of Structures" (Parts I, II, III — Ch. 1–23)
// Pure TypeScript, deterministic SI units (kN, m, s, ton = kN·s²/m, g = 9.81 m/s²)
// ============================================================================

export const GRAVITY = 9.81; // m/s^2

export type ChopraWorkbenchId =
  | 'sdof_free_harmonic'
  | 'sdof_pulse_num'
  | 'eq_spectra'
  | 'inelastic_sdof'
  | 'mdof_modal'
  | 'mdof_rha_rsa'
  | 'pushover_control_ssi';

export type HarmonicExcitationType = 'force' | 'base_accel' | 'rotating_unbalance';
export type PulseShapeId = 'rectangular' | 'half_sine' | 'triangular' | 'blast' | 'ramp_step';
export type NumericalMethodId = 'newmark_avg' | 'newmark_lin' | 'central_diff';
export type GroundMotionId = 'el_centro' | 'kobe' | 'northridge' | 'mexico_city' | 'chirp_sweep';
export type SoilClass2800 = 'I' | 'II' | 'III' | 'IV';
export type GeneralizedShapeId = 'exact_static' | 'parabolic' | 'cosine' | 'linear';
export type AdvancedSubLabId = 'pushover' | 'control_ab' | 'continuous_ssi';

export interface StoryInput {
  id: number;
  mass_ton: number;      // floor lumped mass m_i (ton = 10^3 kg = kN·s²/m)
  stiffness_kNm: number; // interstory lateral stiffness k_i (kN/m)
  height_m: number;      // story height h_i (m)
  yieldShear_kN: number; // story shear yield capacity V_yi (kN)
}

export interface ChopraStudioState {
  workbench: ChopraWorkbenchId;
  // Part I: SDOF Free & Harmonic (Ch. 1–3)
  sdofMass_ton: number;
  sdofStiff_kNm: number;
  sdofZeta: number;
  sdofU0_mm: number;
  sdofV0_mms: number;
  sdofUseCoulomb: boolean;
  sdofCoulombMu: number;
  harmonicType: HarmonicExcitationType;
  harmonicP0_kN: number;
  harmonicAg0_g: number;
  harmonicBeta: number; // omega / omega_n
  // Part I: Pulse & Numerical Integration (Ch. 4–5)
  pulseShape: PulseShapeId;
  pulseP0_kN: number;
  pulseTd_s: number;
  numMethod: NumericalMethodId;
  numDt_s: number;
  // Part I: Earthquake & Spectra (Ch. 6)
  eqRecordId: GroundMotionId;
  eqScalePga_g: number; // target PGA in g
  eqTn_s: number;
  eqZeta: number;
  soilClass: SoilClass2800;
  // Part I: Inelastic SDOF (Ch. 7)
  inelasticRy: number;     // yield strength reduction factor f_o / f_y
  inelasticAlpha: number;  // post-yield stiffness ratio k_p / k (0 = EPP)
  // Part II: MDOF Building & Modal (Ch. 9–13)
  stories: StoryInput[];
  rayleighModeI: number;   // 1-indexed
  rayleighModeJ: number;   // 1-indexed
  rayleighZetaI: number;
  rayleighZetaJ: number;
  useRayleighDamping: boolean;
  uniformModalZeta: number;
  activeModeCount: number; // number of modes included in RHA/RSA
  selectedModeIndex: number; // 0-indexed for mode-shape visualization
  // Part III: Control, Pushover, Continuous & SSI (Ch. 8, 17, 19–23)
  advancedSubLab: AdvancedSubLabId;
  enableBaseIsolation: boolean;
  isoPeriod_s: number;
  isoZeta: number;
  enableRoofTmd: boolean;
  tmdMassRatio: number;    // m_tmd / M_total
  tmdTuningRatio: number;  // f_tmd / f_1 (optimal ~ 1/(1+mu))
  tmdZeta: number;
  // Generalized SDOF & Continuous Beam (Ch. 8, 17)
  beamLength_m: number;
  beamEI_kNm2: number;
  beamMassPerM_ton: number;
  beamShapeId: GeneralizedShapeId;
  // Soil-Structure Interaction (Ch. 23)
  ssiVs_ms: number;        // soil shear wave velocity (m/s)
  ssiSoilDensity_tm3: number;
  ssiFoundRadius_m: number;
  ssiSoilZeta: number;
  ssiFixedPeriod_s: number;
  ssiEffHeight_m: number;
  ssiFixedZeta: number;
}

export const DEFAULT_CHOPRA_STATE: ChopraStudioState = {
  workbench: 'mdof_modal',
  sdofMass_ton: 100,
  sdofStiff_kNm: 3947.84, // T_n = 1.00 s exactly for m = 100 ton
  sdofZeta: 0.05,
  sdofU0_mm: 40,
  sdofV0_mms: 0,
  sdofUseCoulomb: false,
  sdofCoulombMu: 0.04,
  harmonicType: 'force',
  harmonicP0_kN: 120,
  harmonicAg0_g: 0.15,
  harmonicBeta: 0.85,
  pulseShape: 'half_sine',
  pulseP0_kN: 200,
  pulseTd_s: 0.6,
  numMethod: 'newmark_avg',
  numDt_s: 0.05,
  eqRecordId: 'el_centro',
  eqScalePga_g: 0.35,
  eqTn_s: 0.8,
  eqZeta: 0.05,
  soilClass: 'II',
  inelasticRy: 4.0,
  inelasticAlpha: 0.02,
  stories: [
    { id: 1, mass_ton: 100, stiffness_kNm: 36000, height_m: 3.6, yieldShear_kN: 950 },
    { id: 2, mass_ton: 100, stiffness_kNm: 32000, height_m: 3.3, yieldShear_kN: 820 },
    { id: 3, mass_ton: 95, stiffness_kNm: 27000, height_m: 3.3, yieldShear_kN: 680 },
    { id: 4, mass_ton: 90, stiffness_kNm: 22000, height_m: 3.3, yieldShear_kN: 520 },
    { id: 5, mass_ton: 80, stiffness_kNm: 16000, height_m: 3.3, yieldShear_kN: 360 },
  ],
  rayleighModeI: 1,
  rayleighModeJ: 3,
  rayleighZetaI: 0.05,
  rayleighZetaJ: 0.05,
  useRayleighDamping: true,
  uniformModalZeta: 0.05,
  activeModeCount: 5,
  selectedModeIndex: 0,
  advancedSubLab: 'pushover',
  enableBaseIsolation: false,
  isoPeriod_s: 2.5,
  isoZeta: 0.15,
  enableRoofTmd: false,
  tmdMassRatio: 0.05,
  tmdTuningRatio: 0.95,
  tmdZeta: 0.12,
  beamLength_m: 12,
  beamEI_kNm2: 180000,
  beamMassPerM_ton: 2.5,
  beamShapeId: 'exact_static',
  ssiVs_ms: 180,
  ssiSoilDensity_tm3: 1.85,
  ssiFoundRadius_m: 7.5,
  ssiSoilZeta: 0.06,
  ssiFixedPeriod_s: 0.55,
  ssiEffHeight_m: 16,
  ssiFixedZeta: 0.05,
};

// ============================================================================
// 1. SDOF FREE & HARMONIC VIBRATION SOLVER (CHOPRA CH. 1–3)
// ============================================================================

export interface SdofFreeHarmonicResult {
  wn: number;         // rad/s
  fn: number;         // Hz
  Tn: number;         // s
  cCrit: number;      // kN·s/m
  c: number;          // kN·s/m
  wd: number;         // rad/s (0 if zeta >= 1)
  Td: number;         // s (Infinity if zeta >= 1)
  logDec: number;     // logarithmic decrement delta
  cyclesToHalf: number;
  regime: 'undamped' | 'underdamped' | 'critical' | 'overdamped';
  // Harmonic properties at active beta
  omega: number;      // excitation rad/s
  Rd: number;
  Rv: number;
  Ra: number;
  phaseDeg: number;
  transmissibility: number;
  uStatic_mm: number;
  uSteadyAmp_mm: number;
  energyDissipatedCycle_kNm: number;
  halfPowerBetaA: number | null;
  halfPowerBetaB: number | null;
  // Time histories
  t: number[];
  uFree_mm: number[];
  vFree_mms: number[];
  uHarmTotal_mm: number[];
  uHarmSteady_mm: number[];
  pHarm_kN: number[];
  // Frequency response sweep (beta in [0.02, 3.0])
  freqCurve: { beta: number; Rd: number; RdZ02: number; RdZ10: number; phaseDeg: number; tr: number }[];
}

export function solveSdofFreeAndHarmonic(state: ChopraStudioState): SdofFreeHarmonicResult {
  const m = Math.max(0.1, state.sdofMass_ton);
  const k = Math.max(1, state.sdofStiff_kNm);
  const zeta = Math.max(0, Math.min(2.5, state.sdofZeta));
  const u0 = state.sdofU0_mm / 1000; // m
  const v0 = state.sdofV0_mms / 1000; // m/s

  const wn = Math.sqrt(k / m);
  const fn = wn / (2 * Math.PI);
  const Tn = (2 * Math.PI) / wn;
  const cCrit = 2 * m * wn;
  const c = zeta * cCrit;

  let regime: SdofFreeHarmonicResult['regime'] = 'underdamped';
  if (zeta < 1e-6) regime = 'undamped';
  else if (Math.abs(zeta - 1) < 1e-4) regime = 'critical';
  else if (zeta > 1) regime = 'overdamped';

  const wd = zeta < 1 ? wn * Math.sqrt(Math.max(0, 1 - zeta * zeta)) : 0;
  const Td = wd > 1e-9 ? (2 * Math.PI) / wd : Infinity;
  const logDec = zeta < 1 ? (2 * Math.PI * zeta) / Math.sqrt(Math.max(1e-9, 1 - zeta * zeta)) : Infinity;
  const cyclesToHalf = logDec > 1e-9 && Number.isFinite(logDec) ? Math.LN2 / logDec : Infinity;

  // Harmonic properties
  const beta = Math.max(0.02, Math.min(4.0, state.harmonicBeta));
  const omega = beta * wn;
  const denom = Math.sqrt((1 - beta * beta) ** 2 + (2 * zeta * beta) ** 2);
  const Rd = 1 / Math.max(1e-5, denom);
  const Rv = beta * Rd;
  const Ra = beta * beta * Rd;
  const phaseRad = Math.atan2(2 * zeta * beta, 1 - beta * beta);
  const phaseDeg = ((phaseRad < 0 ? phaseRad + Math.PI : phaseRad) * 180) / Math.PI;
  const transmissibility = Math.sqrt(1 + (2 * zeta * beta) ** 2) / Math.max(1e-5, denom);

  let effectiveP0_kN = state.harmonicP0_kN;
  if (state.harmonicType === 'base_accel') {
    effectiveP0_kN = m * state.harmonicAg0_g * GRAVITY;
  } else if (state.harmonicType === 'rotating_unbalance') {
    // Rotating unbalance: p_eff(w) = p0 * beta^2 (where p0 = m_e * e * w_n^2)
    effectiveP0_kN = state.harmonicP0_kN * beta * beta;
  }
  const uStatic_m = effectiveP0_kN / k;
  const uSteadyAmp_m = uStatic_m * Rd;
  const energyDissipatedCycle_kNm = Math.PI * c * omega * uSteadyAmp_m * uSteadyAmp_m;

  // Half-power points (valid for zeta < 1/sqrt(2))
  let halfPowerBetaA: number | null = null;
  let halfPowerBetaB: number | null = null;
  if (zeta > 0.001 && zeta < 0.35) {
    const rPeak = 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta));
    const targetSq = 2 / (rPeak * rPeak); // (1-b^2)^2 + 4*z^2*b^2 = targetSq
    // b^4 + (4z^2 - 2)b^2 + (1 - targetSq) = 0
    const B = 4 * zeta * zeta - 2;
    const C = 1 - targetSq;
    const disc = B * B - 4 * C;
    if (disc >= 0) {
      const b2a = (-B - Math.sqrt(disc)) / 2;
      const b2b = (-B + Math.sqrt(disc)) / 2;
      if (b2a > 0) halfPowerBetaA = Math.sqrt(b2a);
      if (b2b > 0) halfPowerBetaB = Math.sqrt(b2b);
    }
  }

  // Time vector: cover ~6 natural periods (clamped 2s to 20s)
  const duration = Math.max(2.0, Math.min(20.0, 6.0 * Tn));
  const nPts = 360;
  const dt = duration / (nPts - 1);
  const t: number[] = [];
  const uFree_mm: number[] = [];
  const vFree_mms: number[] = [];
  const uHarmTotal_mm: number[] = [];
  const uHarmSteady_mm: number[] = [];
  const pHarm_kN: number[] = [];

  // Steady-state coefficients: u_p(t) = C_s * sin(wt) + D_s * cos(wt)
  const den2 = Math.max(1e-8, (1 - beta * beta) ** 2 + (2 * zeta * beta) ** 2);
  const Cs = uStatic_m * ((1 - beta * beta) / den2);
  const Ds = uStatic_m * ((-2 * zeta * beta) / den2);

  // Free vibration (with optional Coulomb friction via RK4)
  if (state.sdofUseCoulomb && state.sdofCoulombMu > 0) {
    const fFric = state.sdofCoulombMu * m * GRAVITY; // kN
    let uCur = u0;
    let vCur = v0;
    const subSteps = 6;
    const h = dt / subSteps;
    const accel = (uVal: number, vVal: number) => {
      if (Math.abs(vVal) < 1e-5) {
        if (Math.abs(k * uVal) <= fFric) return 0;
        const signRest = uVal > 0 ? -1 : 1;
        return (-k * uVal - signRest * fFric) / m;
      }
      const sgn = vVal > 0 ? 1 : -1;
      return (-c * vVal - k * uVal - sgn * fFric) / m;
    };
    for (let i = 0; i < nPts; i++) {
      const ti = i * dt;
      t.push(ti);
      uFree_mm.push(uCur * 1000);
      vFree_mms.push(vCur * 1000);
      const up = Cs * Math.sin(omega * ti) + Ds * Math.cos(omega * ti);
      uHarmSteady_mm.push(up * 1000);
      uHarmTotal_mm.push((up + uCur) * 1000);
      pHarm_kN.push(effectiveP0_kN * Math.sin(omega * ti));
      for (let s = 0; s < subSteps; s++) {
        if (Math.abs(vCur) < 1e-5 && Math.abs(k * uCur) <= fFric) {
          vCur = 0;
          break;
        }
        const k1u = vCur;
        const k1v = accel(uCur, vCur);
        const k2u = vCur + 0.5 * h * k1v;
        const k2v = accel(uCur + 0.5 * h * k1u, k2u);
        const k3u = vCur + 0.5 * h * k2v;
        const k3v = accel(uCur + 0.5 * h * k2u, k3u);
        const k4u = vCur + h * k3v;
        const k4v = accel(uCur + h * k3u, k4u);
        const vNext = vCur + (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
        const uNext = uCur + (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
        if (vCur * vNext < 0 && Math.abs(k * uNext) <= fFric) {
          vCur = 0;
          uCur = uNext;
          break;
        }
        uCur = uNext;
        vCur = vNext;
      }
    }
  } else {
    // Exact analytical closed-form for Free AND Total Harmonic (starting from rest for total harmonic)
    const u0h = -Ds;
    const v0h = -Cs * omega;
    for (let i = 0; i < nPts; i++) {
      const ti = i * dt;
      t.push(ti);
      const freeEval = evalFreeAnalytical(ti, u0, v0, wn, zeta);
      uFree_mm.push(freeEval.u * 1000);
      vFree_mms.push(freeEval.v * 1000);

      const up = Cs * Math.sin(omega * ti) + Ds * Math.cos(omega * ti);
      const uh = evalFreeAnalytical(ti, u0h, v0h, wn, zeta).u;
      uHarmSteady_mm.push(up * 1000);
      uHarmTotal_mm.push((up + uh) * 1000);
      pHarm_kN.push(effectiveP0_kN * Math.sin(omega * ti));
    }
  }

  // Frequency response sweep
  const freqCurve: SdofFreeHarmonicResult['freqCurve'] = [];
  for (let i = 0; i <= 150; i++) {
    const b = 0.02 + (i / 150) * 2.98;
    const dActive = Math.sqrt((1 - b * b) ** 2 + (2 * zeta * b) ** 2);
    const d02 = Math.sqrt((1 - b * b) ** 2 + (2 * 0.02 * b) ** 2);
    const d10 = Math.sqrt((1 - b * b) ** 2 + (2 * 0.1 * b) ** 2);
    const pRad = Math.atan2(2 * zeta * b, 1 - b * b);
    const pDeg = ((pRad < 0 ? pRad + Math.PI : pRad) * 180) / Math.PI;
    freqCurve.push({
      beta: b,
      Rd: Math.min(18, 1 / Math.max(1e-4, dActive)),
      RdZ02: Math.min(18, 1 / Math.max(1e-4, d02)),
      RdZ10: Math.min(18, 1 / Math.max(1e-4, d10)),
      phaseDeg: pDeg,
      tr: Math.min(18, Math.sqrt(1 + (2 * zeta * b) ** 2) / Math.max(1e-4, dActive)),
    });
  }

  return {
    wn,
    fn,
    Tn,
    cCrit,
    c,
    wd,
    Td,
    logDec,
    cyclesToHalf,
    regime,
    omega,
    Rd,
    Rv,
    Ra,
    phaseDeg,
    transmissibility,
    uStatic_mm: uStatic_m * 1000,
    uSteadyAmp_mm: uSteadyAmp_m * 1000,
    energyDissipatedCycle_kNm,
    halfPowerBetaA,
    halfPowerBetaB,
    t,
    uFree_mm,
    vFree_mms,
    uHarmTotal_mm,
    uHarmSteady_mm,
    pHarm_kN,
    freqCurve,
  };
}

function evalFreeAnalytical(
  t: number,
  u0: number,
  v0: number,
  wn: number,
  zeta: number
): { u: number; v: number } {
  if (zeta < 0.9999) {
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    const A = u0;
    const B = (v0 + zeta * wn * u0) / wd;
    const env = Math.exp(-zeta * wn * t);
    const cosT = Math.cos(wd * t);
    const sinT = Math.sin(wd * t);
    const u = env * (A * cosT + B * sinT);
    const v = env * ((-zeta * wn * A + wd * B) * cosT + (-zeta * wn * B - wd * A) * sinT);
    return { u, v };
  }
  if (Math.abs(zeta - 1) <= 0.0001) {
    const A = u0;
    const B = v0 + wn * u0;
    const env = Math.exp(-wn * t);
    const u = env * (A + B * t);
    const v = env * (B - wn * (A + B * t));
    return { u, v };
  }
  const s = wn * Math.sqrt(zeta * zeta - 1);
  const r1 = -zeta * wn + s;
  const r2 = -zeta * wn - s;
  const C1 = (v0 - r2 * u0) / (r1 - r2);
  const C2 = (r1 * u0 - v0) / (r1 - r2);
  const e1 = Math.exp(r1 * t);
  const e2 = Math.exp(r2 * t);
  return { u: C1 * e1 + C2 * e2, v: C1 * r1 * e1 + C2 * r2 * e2 };
}

// ============================================================================
// 2. PULSE EXCITATION & NUMERICAL TIME-STEPPING SOLVER (CHOPRA CH. 4–5)
// ============================================================================

export function evalPulseForce(shape: PulseShapeId, p0: number, td: number, t: number): number {
  if (t < 0) return 0;
  const tdSafe = Math.max(1e-4, td);
  switch (shape) {
    case 'rectangular':
      return t <= tdSafe ? p0 : 0;
    case 'half_sine':
      return t <= tdSafe ? p0 * Math.sin((Math.PI * t) / tdSafe) : 0;
    case 'triangular': {
      if (t > tdSafe) return 0;
      const half = tdSafe / 2;
      return t <= half ? p0 * (t / half) : p0 * (1 - (t - half) / half);
    }
    case 'blast':
      return t <= tdSafe ? p0 * (1 - t / tdSafe) : 0;
    case 'ramp_step':
      return t <= tdSafe ? p0 * (t / tdSafe) : p0;
  }
}

export interface LinearTimeStepOutput {
  t: number[];
  u: number[];
  v: number[];
  a: number[];
  stable: boolean;
}

export function integrateLinearSdof(
  m: number,
  c: number,
  k: number,
  forceFn: (t: number) => number,
  dt: number,
  duration: number,
  method: NumericalMethodId,
  u0 = 0,
  v0 = 0
): LinearTimeStepOutput {
  const nSteps = Math.max(2, Math.min(4000, Math.ceil(duration / Math.max(1e-4, dt))));
  const t: number[] = new Array(nSteps + 1);
  const u: number[] = new Array(nSteps + 1);
  const v: number[] = new Array(nSteps + 1);
  const a: number[] = new Array(nSteps + 1);

  t[0] = 0;
  u[0] = u0;
  v[0] = v0;
  a[0] = (forceFn(0) - c * v0 - k * u0) / m;

  let stable = true;

  if (method === 'central_diff') {
    const kHat = m / (dt * dt) + c / (2 * dt);
    const aCoeff = m / (dt * dt) - c / (2 * dt);
    const bCoeff = k - (2 * m) / (dt * dt);
    let uPrev = u[0] - dt * v[0] + 0.5 * dt * dt * a[0];

    for (let i = 0; i < nSteps; i++) {
      const ti = i * dt;
      const pHat = forceFn(ti) - aCoeff * uPrev - bCoeff * u[i];
      const uNext = pHat / kHat;
      t[i + 1] = (i + 1) * dt;
      if (!Number.isFinite(uNext) || Math.abs(uNext) > 1e4) {
        stable = false;
        u[i + 1] = Math.sign(uNext || 1) * 1e4;
        v[i + 1] = 0;
        a[i + 1] = 0;
      } else {
        u[i + 1] = uNext;
        v[i + 1] = (uNext - uPrev) / (2 * dt);
        a[i + 1] = (uNext - 2 * u[i] + uPrev) / (dt * dt);
      }
      uPrev = u[i];
    }
    return { t, u, v, a, stable };
  }

  // Newmark-beta family
  const gamma = 0.5;
  const betaN = method === 'newmark_avg' ? 0.25 : 1 / 6;
  const a1 = m / (betaN * dt * dt) + (gamma * c) / (betaN * dt);
  const a2 = m / (betaN * dt) + (gamma / betaN - 1) * c;
  const a3 = (1 / (2 * betaN) - 1) * m + dt * (gamma / (2 * betaN) - 1) * c;
  const kHat = k + a1;

  for (let i = 0; i < nSteps; i++) {
    const tNext = (i + 1) * dt;
    t[i + 1] = tNext;
    const pHat = forceFn(tNext) + a1 * u[i] + a2 * v[i] + a3 * a[i];
    const uNext = pHat / kHat;
    if (!Number.isFinite(uNext) || Math.abs(uNext) > 1e4) {
      stable = false;
      u[i + 1] = Math.sign(uNext || 1) * 1e4;
      v[i + 1] = 0;
      a[i + 1] = 0;
    } else {
      const vNext =
        (gamma / (betaN * dt)) * (uNext - u[i]) +
        (1 - gamma / betaN) * v[i] +
        dt * (1 - gamma / (2 * betaN)) * a[i];
      const aNext =
        (1 / (betaN * dt * dt)) * (uNext - u[i]) -
        (1 / (betaN * dt)) * v[i] -
        (1 / (2 * betaN) - 1) * a[i];
      u[i + 1] = uNext;
      v[i + 1] = vNext;
      a[i + 1] = aNext;
    }
  }
  return { t, u, v, a, stable };
}

export interface PulseNumericalResult {
  Tn: number;
  wn: number;
  uStatic_mm: number;
  uPeakRef_mm: number;
  uPeakNum_mm: number;
  tPeakRef_s: number;
  RdRef: number;
  RdNum: number;
  tdOverTn: number;
  dtOverTn: number;
  stabilityLimit: number; // Infinity for newmark_avg
  isNumericallyStable: boolean;
  maxErrorPct: number;
  impulse_kNs: number;
  tRef: number[];
  uRef_mm: number[];
  pRef_kN: number[];
  tNum: number[];
  uNum_mm: number[];
  shockSpectrum: { ratio: number; Rd: number }[];
}

export function solvePulseAndNumerical(state: ChopraStudioState): PulseNumericalResult {
  const m = Math.max(0.1, state.sdofMass_ton);
  const k = Math.max(1, state.sdofStiff_kNm);
  const zeta = Math.max(0, Math.min(1.5, state.sdofZeta));
  const wn = Math.sqrt(k / m);
  const Tn = (2 * Math.PI) / wn;
  const c = 2 * zeta * m * wn;

  const p0 = state.pulseP0_kN;
  const td = Math.max(0.05, state.pulseTd_s);
  const uStatic_m = Math.abs(p0) / k;

  const duration = Math.max(td * 2.5, Tn * 3.5);
  const forceFn = (ti: number) => evalPulseForce(state.pulseShape, p0, td, ti);

  // Fine reference solution (dt = min(Tn/80, td/40))
  const dtRef = Math.max(0.002, Math.min(Tn / 80, td / 35, duration / 220));
  const ref = integrateLinearSdof(m, c, k, forceFn, dtRef, duration, 'newmark_avg');

  // User numerical method solution
  const dtUser = Math.max(0.005, Math.min(2.0, state.numDt_s));
  const num = integrateLinearSdof(m, c, k, forceFn, dtUser, duration, state.numMethod);

  let uPeakRef = 0;
  let tPeakRef = 0;
  for (let i = 0; i < ref.u.length; i++) {
    if (Math.abs(ref.u[i]) > uPeakRef) {
      uPeakRef = Math.abs(ref.u[i]);
      tPeakRef = ref.t[i];
    }
  }
  let uPeakNum = 0;
  for (let i = 0; i < num.u.length; i++) {
    if (Math.abs(num.u[i]) > uPeakNum) uPeakNum = Math.abs(num.u[i]);
  }

  const dtOverTn = dtUser / Tn;
  const stabilityLimit =
    state.numMethod === 'central_diff'
      ? 1 / Math.PI
      : state.numMethod === 'newmark_lin'
      ? Math.sqrt(3) / Math.PI
      : Infinity;
  const isNumericallyStable = num.stable && dtOverTn <= stabilityLimit;

  // Impulse (trapezoidal)
  let impulse = 0;
  for (let i = 1; i < ref.t.length; i++) {
    impulse += 0.5 * (forceFn(ref.t[i - 1]) + forceFn(ref.t[i])) * (ref.t[i] - ref.t[i - 1]);
  }

  // Shock spectrum: Rd vs td/Tn (60 ratios)
  const shockSpectrum: { ratio: number; Rd: number }[] = [];
  for (let i = 0; i <= 55; i++) {
    const ratio = 0.05 + (i / 55) * 2.95;
    const tdTest = ratio * Tn;
    const durTest = Math.max(tdTest * 1.4, tdTest + Tn * 1.1);
    const dtTest = Math.min(Tn / 32, tdTest / 14, durTest / 80);
    const sol = integrateLinearSdof(
      m,
      c,
      k,
      (ti) => evalPulseForce(state.pulseShape, p0, tdTest, ti),
      Math.max(0.003, dtTest),
      durTest,
      'newmark_avg'
    );
    let pk = 0;
    for (let j = 0; j < sol.u.length; j++) {
      const av = Math.abs(sol.u[j]);
      if (av > pk) pk = av;
    }
    shockSpectrum.push({ ratio, Rd: uStatic_m > 1e-9 ? pk / uStatic_m : 0 });
  }

  const maxErrorPct =
    uPeakRef > 1e-9 && isNumericallyStable
      ? (Math.abs(uPeakNum - uPeakRef) / uPeakRef) * 100
      : isNumericallyStable
      ? 0
      : 999;

  return {
    Tn,
    wn,
    uStatic_mm: uStatic_m * 1000,
    uPeakRef_mm: uPeakRef * 1000,
    uPeakNum_mm: Math.min(99999, uPeakNum * 1000),
    tPeakRef_s: tPeakRef,
    RdRef: uStatic_m > 1e-9 ? uPeakRef / uStatic_m : 0,
    RdNum: uStatic_m > 1e-9 ? Math.min(999, uPeakNum / uStatic_m) : 0,
    tdOverTn: td / Tn,
    dtOverTn,
    stabilityLimit,
    isNumericallyStable,
    maxErrorPct,
    impulse_kNs: impulse,
    tRef: ref.t,
    uRef_mm: ref.u.map((v) => v * 1000),
    pRef_kN: ref.t.map((ti) => forceFn(ti)),
    tNum: num.t,
    uNum_mm: num.u.map((v) => Math.max(-5000, Math.min(5000, v * 1000))),
    shockSpectrum,
  };
}

// ============================================================================
// 3. SYNTHETIC BENCHMARK EARTHQUAKE RECORDS & RESPONSE SPECTRA (CHOPRA CH. 6)
// ============================================================================

export interface GroundMotionRecord {
  id: GroundMotionId;
  nameFa: string;
  nameEn: string;
  descFa: string;
  descEn: string;
  defaultPga_g: number;
  dt: number;
  t: number[];
  ag_g: number[];    // acceleration in g
  ag_ms2: number[];  // acceleration in m/s^2
  pga_g: number;
  pgv_ms: number;
  pgd_m: number;
  arias_ms: number;
  d595_s: number;
}

export const GROUND_MOTION_META: Record<
  GroundMotionId,
  { nameFa: string; nameEn: string; descFa: string; descEn: string; defaultPga_g: number; duration: number }
> = {
  el_centro: {
    nameFa: 'السنترو ۱۹۴۰ (پهن‌باند، خاک سخت)',
    nameEn: 'El Centro 1940-Style (Broadband Stiff Soil)',
    descFa: 'رکورد کلاسیک فصل ۶ چوپرا با طیف فرکانسی گسترده (T ≈ 0.3–0.8s)',
    descEn: 'Classic Chopra Ch. 6 broadband record (dominant T ≈ 0.3–0.8s)',
    defaultPga_g: 0.35,
    duration: 20,
  },
  kobe: {
    nameFa: 'کوبه ۱۹۹۵ (حوزه نزدیک پالس‌دار)',
    nameEn: 'Kobe 1995-Style (Near-Fault Pulse)',
    descFa: 'شتاب‌نگاشت پالس سرعتی شدید حوزه نزدیک با انرژی زیاد در T ≈ 0.7–1.2s',
    descEn: 'Strong near-fault directivity velocity pulse (T ≈ 0.7–1.2s)',
    defaultPga_g: 0.65,
    duration: 18,
  },
  northridge: {
    nameFa: 'نورت‌ریج ۱۹۹۴ (فرکانس میانی پرانرژی)',
    nameEn: 'Northridge 1994-Style (Mid-Period Energetic)',
    descFa: 'رکورد پرشتاب با محتوای فرکانسی میانی تا بالا',
    descEn: 'High-acceleration record with energetic short-to-mid period content',
    defaultPga_g: 0.55,
    duration: 18,
  },
  mexico_city: {
    nameFa: 'مکزیکوسیتی ۱۹۸۵ (خاک نرم، تشدید T≈2s)',
    nameEn: 'Mexico City 1985-Style (Soft Clay Basin T≈2s)',
    descFa: 'مثال مشهور تشدید حوضه رسوبی نرم روی ساختمان‌های ۱۰ تا ۱۵ طبقه',
    descEn: 'Famous soft lake-bed resonance targeting T ≈ 2.0s buildings',
    defaultPga_g: 0.18,
    duration: 24,
  },
  chirp_sweep: {
    nameFa: 'موج آزمایشگاهی جاروب فرکانسی (Chirp)',
    nameEn: 'Laboratory Frequency Sweep (Chirp)',
    descFa: 'تحریک کنترل‌شده با افزایش پیوسته فرکانس برای مشاهده تشدید مودها',
    descEn: 'Controlled frequency-swept ground excitation for modal resonance',
    defaultPga_g: 0.25,
    duration: 16,
  },
};

const recordCache = new Map<string, GroundMotionRecord>();

export function getGroundMotionRecord(id: GroundMotionId, targetPga_g: number): GroundMotionRecord {
  const safePga = Math.max(0.02, Math.min(2.0, targetPga_g));
  const key = `${id}:${safePga.toFixed(4)}`;
  const cached = recordCache.get(key);
  if (cached) return cached;

  const meta = GROUND_MOTION_META[id];
  const dt = 0.02;
  const n = Math.floor(meta.duration / dt) + 1;
  const t: number[] = new Array(n);
  const raw: number[] = new Array(n);

  for (let i = 0; i < n; i++) {
    const ti = i * dt;
    t[i] = ti;
    let val = 0;

    if (id === 'el_centro') {
      // Multi-component Saragoni-Hart modulated broadband wave
      const env =
        Math.pow(Math.max(0, ti / 3.2), 1.35) * Math.exp(1.35 * (1 - ti / 3.2)) +
        0.48 * Math.exp(-Math.pow((ti - 11.2) / 2.6, 2));
      const comps = [
        [1.15, 0.72, 0.3],
        [1.82, 1.0, 1.2],
        [2.45, 0.95, 2.5],
        [3.35, 0.8, 0.8],
        [4.7, 0.65, 3.1],
        [6.4, 0.48, 1.9],
        [8.6, 0.35, 4.2],
        [0.62, 0.38, 0.5],
      ];
      for (const [freq, amp, ph] of comps) {
        val += amp * Math.sin(2 * Math.PI * freq * ti + ph);
      }
      val *= env;
    } else if (id === 'kobe') {
      // Near-fault Ricker/Gabor directivity pulse + broadband coda
      const pulse1 = 1.65 * Math.exp(-Math.pow((ti - 4.2) / 1.05, 2)) * Math.sin(2 * Math.PI * 0.95 * (ti - 4.2));
      const pulse2 = 0.85 * Math.exp(-Math.pow((ti - 5.6) / 0.9, 2)) * Math.cos(2 * Math.PI * 1.45 * (ti - 5.6));
      const env = Math.exp(-Math.pow((ti - 5.2) / 3.6, 2));
      const hf =
        0.55 * Math.sin(2 * Math.PI * 2.8 * ti + 0.7) +
        0.45 * Math.sin(2 * Math.PI * 4.3 * ti + 2.1) +
        0.3 * Math.sin(2 * Math.PI * 6.5 * ti + 1.1);
      val = pulse1 + pulse2 + env * hf;
    } else if (id === 'northridge') {
      const env = Math.pow(Math.max(0, ti / 2.8), 1.6) * Math.exp(1.6 * (1 - ti / 2.8));
      const comps = [
        [1.4, 0.85, 0.4],
        [2.2, 1.1, 1.6],
        [3.6, 0.95, 2.8],
        [5.2, 0.75, 0.2],
        [7.4, 0.5, 3.7],
        [0.85, 0.55, 1.1],
      ];
      for (const [freq, amp, ph] of comps) {
        val += amp * Math.sin(2 * Math.PI * freq * ti + ph);
      }
      val *= env;
    } else if (id === 'mexico_city') {
      // Narrowband soft clay basin centered around T = 2.0 s (f = 0.50 Hz)
      const env = Math.exp(-Math.pow((ti - 11.5) / 5.5, 2));
      val =
        env *
        (1.0 * Math.sin(2 * Math.PI * 0.5 * ti) +
          0.32 * Math.sin(2 * Math.PI * 0.46 * ti + 0.8) +
          0.25 * Math.sin(2 * Math.PI * 0.55 * ti + 2.1) +
          0.12 * Math.sin(2 * Math.PI * 1.45 * ti + 0.4));
    } else {
      // Chirp sweep 0.35 Hz -> 4.0 Hz with smooth Tukey taper
      const dur = meta.duration;
      const taper =
        ti < 1.2
          ? 0.5 * (1 - Math.cos((Math.PI * ti) / 1.2))
          : ti > dur - 1.5
          ? 0.5 * (1 - Math.cos((Math.PI * (dur - ti)) / 1.5))
          : 1;
      const f0 = 0.35;
      const f1 = 3.8;
      const phase = 2 * Math.PI * (f0 * ti + ((f1 - f0) / (2 * dur)) * ti * ti);
      val = taper * Math.sin(phase);
    }
    raw[i] = val;
  }

  // Baseline zero-mean removal & normalize to exact targetPga_g
  const mean = raw.reduce((s, v) => s + v, 0) / n;
  let maxAbs = 1e-9;
  for (let i = 0; i < n; i++) {
    raw[i] -= mean;
    if (Math.abs(raw[i]) > maxAbs) maxAbs = Math.abs(raw[i]);
  }
  const scale = safePga / maxAbs;
  const ag_g = raw.map((v) => v * scale);
  const ag_ms2 = ag_g.map((v) => v * GRAVITY);

  // Integrate for PGV, PGD, Arias Intensity, D5-95
  let vel = 0;
  let disp = 0;
  let pgv = 0;
  let pgd = 0;
  const ariasCum: number[] = new Array(n);
  ariasCum[0] = 0;
  for (let i = 1; i < n; i++) {
    const aAvg = 0.5 * (ag_ms2[i - 1] + ag_ms2[i]);
    const vNext = vel + aAvg * dt;
    disp += 0.5 * (vel + vNext) * dt;
    vel = vNext;
    if (Math.abs(vel) > pgv) pgv = Math.abs(vel);
    if (Math.abs(disp) > pgd) pgd = Math.abs(disp);
    ariasCum[i] = ariasCum[i - 1] + (Math.PI / (2 * GRAVITY)) * 0.5 * (ag_ms2[i - 1] ** 2 + ag_ms2[i] ** 2) * dt;
  }
  const ariasTotal = ariasCum[n - 1] || 1e-9;
  let t5 = 0;
  let t95 = meta.duration;
  for (let i = 0; i < n; i++) {
    const frac = ariasCum[i] / ariasTotal;
    if (frac >= 0.05 && t5 === 0) t5 = t[i];
    if (frac >= 0.95) {
      t95 = t[i];
      break;
    }
  }

  const rec: GroundMotionRecord = {
    id,
    nameFa: meta.nameFa,
    nameEn: meta.nameEn,
    descFa: meta.descFa,
    descEn: meta.descEn,
    defaultPga_g: meta.defaultPga_g,
    dt,
    t,
    ag_g,
    ag_ms2,
    pga_g: safePga,
    pgv_ms: pgv,
    pgd_m: pgd,
    arias_ms: ariasTotal,
    d595_s: Math.max(0.2, t95 - t5),
  };
  if (recordCache.size > 40) recordCache.clear();
  recordCache.set(key, rec);
  return rec;
}

/** Fast Newmark average-acceleration SDOF response to ground acceleration array ag_ms2 */
export function solveSdofGroundMotion(
  Tn: number,
  zeta: number,
  ag_ms2: number[],
  dt: number
): { u: number[]; v: number[]; aRel: number[]; aTot: number[]; peakU: number; peakV: number; peakATot: number } {
  const n = ag_ms2.length;
  const u = new Array<number>(n);
  const v = new Array<number>(n);
  const aRel = new Array<number>(n);
  const aTot = new Array<number>(n);

  const safeT = Math.max(0.015, Tn);
  const wn = (2 * Math.PI) / safeT;
  const c = 2 * zeta * wn; // unit mass m = 1
  const k = wn * wn;

  u[0] = 0;
  v[0] = 0;
  aRel[0] = -ag_ms2[0];
  aTot[0] = 0;

  // Sub-step if dt > Tn/12 for high accuracy on short periods
  const sub = Math.max(1, Math.min(8, Math.ceil((dt * 12) / safeT)));
  const h = dt / sub;
  const a1 = 4 / (h * h) + (2 * c) / h;
  const a2 = 4 / h + c;
  const kHat = k + a1;

  let uCur = 0;
  let vCur = 0;
  let aCur = aRel[0];
  let peakU = 0;
  let peakV = 0;
  let peakATot = Math.abs(ag_ms2[0]);

  for (let i = 0; i < n - 1; i++) {
    const ag0 = ag_ms2[i];
    const ag1 = ag_ms2[i + 1];
    for (let s = 1; s <= sub; s++) {
      const agS = ag0 + ((ag1 - ag0) * s) / sub;
      const pHat = -agS + a1 * uCur + a2 * vCur + aCur;
      const uNext = pHat / kHat;
      const vNext = (2 / h) * (uNext - uCur) - vCur;
      const aNext = (4 / (h * h)) * (uNext - uCur) - (4 / h) * vCur - aCur;
      uCur = uNext;
      vCur = vNext;
      aCur = aNext;
    }
    u[i + 1] = uCur;
    v[i + 1] = vCur;
    aRel[i + 1] = aCur;
    const at = aCur + ag1;
    aTot[i + 1] = at;
    if (Math.abs(uCur) > peakU) peakU = Math.abs(uCur);
    if (Math.abs(vCur) > peakV) peakV = Math.abs(vCur);
    if (Math.abs(at) > peakATot) peakATot = Math.abs(at);
  }
  return { u, v, aRel, aTot, peakU, peakV, peakATot };
}

/** Standard 2800 (4th Ed.) / Newmark-Hall smooth design spectrum B(T) * A (in g) */
export function evalDesignSpectrum_g(T: number, pga_g: number, soil: SoilClass2800): number {
  const params: Record<SoilClass2800, { T0: number; Ts: number; S: number; S0: number }> = {
    I: { T0: 0.1, Ts: 0.4, S: 1.5, S0: 1.0 },
    II: { T0: 0.1, Ts: 0.5, S: 1.5, S0: 1.0 },
    III: { T0: 0.15, Ts: 0.7, S: 1.75, S0: 1.1 },
    IV: { T0: 0.15, Ts: 1.0, S: 2.25, S0: 1.3 },
  };
  const { T0, Ts, S, S0 } = params[soil];
  const Bmax = S + 1.0; // Plateau amplification (~2.5 for I/II, 2.75 for III)
  let B: number;
  if (T <= 0.01) {
    B = S0;
  } else if (T < T0) {
    B = S0 + (Bmax - S0) * (T / T0);
  } else if (T <= Ts) {
    B = Bmax;
  } else {
    B = Bmax * Math.pow(Ts / T, 2 / 3);
  }
  return pga_g * B;
}

export interface SpectrumPoint {
  T: number;
  Sd_mm: number;
  Sv_ms: number;
  Sa_g: number;
  SaDesign_g: number;
}

export interface EarthquakeSpectraResult {
  record: GroundMotionRecord;
  activeHistory: {
    t: number[];
    u_mm: number[];
    v_ms: number[];
    aTot_g: number[];
  };
  activeSd_mm: number;
  activeSv_ms: number;
  activeSa_g: number;
  activeDesignSa_g: number;
  spectra: SpectrumPoint[];
  fourier: { freq_Hz: number; amp: number }[];
}

export function solveEarthquakeAndSpectra(state: ChopraStudioState): EarthquakeSpectraResult {
  const record = getGroundMotionRecord(state.eqRecordId, state.eqScalePga_g);
  const Tn = Math.max(0.05, Math.min(4.0, state.eqTn_s));
  const zeta = Math.max(0.005, Math.min(0.4, state.eqZeta));

  const active = solveSdofGroundMotion(Tn, zeta, record.ag_ms2, record.dt);
  const wn = (2 * Math.PI) / Tn;
  const activeSd_mm = active.peakU * 1000;
  const activeSv_ms = wn * active.peakU;
  const activeSa_g = (wn * wn * active.peakU) / GRAVITY;
  const activeDesignSa_g = evalDesignSpectrum_g(Tn, record.pga_g, state.soilClass);

  // Build period grid (dense at short periods, up to 4.0s)
  const periods: number[] = [];
  for (let T = 0.04; T <= 0.5; T += 0.04) periods.push(Number(T.toFixed(3)));
  for (let T = 0.55; T <= 1.5; T += 0.08) periods.push(Number(T.toFixed(3)));
  for (let T = 1.65; T <= 4.01; T += 0.15) periods.push(Number(T.toFixed(3)));

  const spectra: SpectrumPoint[] = periods.map((T) => {
    const sol = solveSdofGroundMotion(T, zeta, record.ag_ms2, record.dt);
    const w = (2 * Math.PI) / T;
    return {
      T,
      Sd_mm: sol.peakU * 1000,
      Sv_ms: w * sol.peakU,
      Sa_g: (w * w * sol.peakU) / GRAVITY,
      SaDesign_g: evalDesignSpectrum_g(T, record.pga_g, state.soilClass),
    };
  });

  // Fourier Amplitude Spectrum (DFT on 60 frequencies 0.1–8.0 Hz)
  const fourier: { freq_Hz: number; amp: number }[] = [];
  const N = record.ag_ms2.length;
  const stride = Math.max(1, Math.floor(N / 300));
  for (let k = 1; k <= 64; k++) {
    const f = (k / 64) * 7.5;
    let re = 0;
    let im = 0;
    const w = 2 * Math.PI * f;
    for (let i = 0; i < N; i += stride) {
      const ti = record.t[i];
      const ag = record.ag_ms2[i];
      re += ag * Math.cos(w * ti) * record.dt * stride;
      im -= ag * Math.sin(w * ti) * record.dt * stride;
    }
    fourier.push({ freq_Hz: f, amp: Math.hypot(re, im) });
  }

  return {
    record,
    activeHistory: {
      t: record.t,
      u_mm: active.u.map((x) => x * 1000),
      v_ms: active.v,
      aTot_g: active.aTot.map((x) => x / GRAVITY),
    },
    activeSd_mm,
    activeSv_ms,
    activeSa_g,
    activeDesignSa_g,
    spectra,
    fourier,
  };
}

// ============================================================================
// 4. INELASTIC SDOF, BILINEAR HYSTERESIS & DUCTILITY SPECTRA (CHOPRA CH. 7)
// ============================================================================

export interface InelasticSdofResult {
  Tn: number;
  Ry: number;
  alpha: number;
  uy_mm: number;
  uoElastic_mm: number;
  umInelastic_mm: number;
  residualDrift_mm: number;
  ductilityMu: number;
  fyOverW: number;
  foOverW: number;
  equalDispMu: number;   // R_y
  equalEnergyMu: number; // (R_y^2 + 1)/2
  yieldExcursions: number;
  // Histories
  t: number[];
  uElastic_mm: number[];
  uInelastic_mm: number[];
  fsOverW: number[];     // normalized restoring force f_s / (m*g)
  // Energy balance (per unit mass, J/kg = m^2/s^2)
  energyInput: number[];
  energyKinetic: number[];
  energyDamping: number[];
  energyStrain: number[];
  energyHysteretic: number[];
  energyErrorPct: number;
  // Constant-ductility inelastic spectrum preview
  ductilitySpectrum: { T: number; mu1: number; mu2: number; mu4: number; mu6: number }[];
}

/** Bilinear kinematic-hardening Newmark-beta solver (unit mass m = 1) */
export function solveBilinearSdof(
  Tn: number,
  zeta: number,
  fyPerMass: number, // f_y / m (m/s^2)
  alpha: number,
  ag_ms2: number[],
  dt: number
): {
  u: number[];
  v: number[];
  fs: number[]; // f_s / m
  eIn: number[];
  eKin: number[];
  eDamp: number[];
  eStrain: number[];
  eHyst: number[];
  peakU: number;
  yieldCount: number;
} {
  const n = ag_ms2.length;
  const wn = (2 * Math.PI) / Math.max(0.02, Tn);
  const k0 = wn * wn;
  const kp = alpha * k0;
  const c = 2 * zeta * wn;

  const u = new Array<number>(n).fill(0);
  const v = new Array<number>(n).fill(0);
  const fs = new Array<number>(n).fill(0);
  const eIn = new Array<number>(n).fill(0);
  const eKin = new Array<number>(n).fill(0);
  const eDamp = new Array<number>(n).fill(0);
  const eStrain = new Array<number>(n).fill(0);
  const eHyst = new Array<number>(n).fill(0);

  // Sub-stepping for crisp bilinear return-mapping & energy balance
  const sub = Math.max(2, Math.min(10, Math.ceil((dt * 24) / Math.max(0.04, Tn))));
  const h = dt / sub;
  const a1 = 4 / (h * h) + (2 * c) / h;
  const a2 = 4 / h + c;

  let uCur = 0;
  let vCur = 0;
  let aCur = -ag_ms2[0];
  let fsCur = 0;
  let backStress = 0; // center of elastic domain for kinematic hardening
  let prevYielding = false;
  let yieldCount = 0;
  let peakU = 0;

  let cumIn = 0;
  let cumDamp = 0;
  let plasticWork = 0;
  // Kinematic hardening modulus H gives the observed tangent alpha*k0 = k0 H / (k0 + H).
  const hardening = alpha > 0 && alpha < 1 ? (alpha * k0) / (1 - alpha) : 0;

  // Return mapping for bilinear kinematic hardening
  const evalBilinear = (uTrial: number, uOld: number, fsOld: number, bsOld: number) => {
    const du = uTrial - uOld;
    const fsTrial = fsOld + k0 * du;
    const rel = fsTrial - bsOld;
    if (Math.abs(rel) <= fyPerMass) {
      return { fsNew: fsTrial, kt: k0, bsNew: bsOld, yielding: false };
    }
    const sgn = rel > 0 ? 1 : -1;
    // Excess elastic force mapped onto post-yield slope alpha*k0
    const excess = Math.abs(rel) - fyPerMass;
    const fsNew = fsTrial - sgn * (1 - alpha) * excess;
    const bsNew = fsNew - sgn * fyPerMass;
    return { fsNew, kt: kp, bsNew, yielding: true };
  };

  for (let i = 0; i < n - 1; i++) {
    const ag0 = ag_ms2[i];
    const ag1 = ag_ms2[i + 1];

    for (let s = 1; s <= sub; s++) {
      const agS = ag0 + ((ag1 - ag0) * s) / sub;
      const pTarget = -agS;

      // Newton-Raphson iterations within sub-step (converges in 1-3 iters for piecewise linear)
      let uIter = uCur;
      let stateIter = evalBilinear(uIter, uCur, fsCur, backStress);
      for (let it = 0; it < 6; it++) {
        const du = uIter - uCur;
        const vIter = (2 / h) * du - vCur;
        const aIter = (4 / (h * h)) * du - (4 / h) * vCur - aCur;
        const res = pTarget - (aIter + c * vIter + stateIter.fsNew);
        if (Math.abs(res) < 1e-8 * Math.max(1, fyPerMass)) break;
        const kTan = stateIter.kt + a1;
        uIter += res / kTan;
        stateIter = evalBilinear(uIter, uCur, fsCur, backStress);
      }

      const du = uIter - uCur;
      const vNext = (2 / h) * du - vCur;
      const aNext = (4 / (h * h)) * du - (4 / h) * vCur - aCur;
      const fsNext = stateIter.fsNew;

      // Energy increments (trapezoidal work)
      const agMid = 0.5 * (ag0 + ((ag1 - ag0) * (s - 1)) / sub + agS);
      cumIn += -agMid * du;
      cumDamp += 0.5 * c * (vCur + vNext) * du;
      // Only the plastic increment dissipates energy. The back stress stores recoverable energy.
      if (stateIter.yielding) plasticWork += fyPerMass * Math.abs(du - (fsNext - fsCur) / k0);

      if (stateIter.yielding && !prevYielding) yieldCount++;
      prevYielding = stateIter.yielding;

      uCur = uIter;
      vCur = vNext;
      aCur = aNext;
      fsCur = fsNext;
      backStress = stateIter.bsNew;
    }

    u[i + 1] = uCur;
    v[i + 1] = vCur;
    fs[i + 1] = fsCur;
    const recoverable = (fsCur * fsCur) / (2 * k0) +
      (hardening > 0 ? (backStress * backStress) / (2 * hardening) : 0);
    eIn[i + 1] = cumIn;
    eKin[i + 1] = 0.5 * vCur * vCur;
    eDamp[i + 1] = cumDamp;
    eStrain[i + 1] = recoverable;
    eHyst[i + 1] = plasticWork;
    if (Math.abs(uCur) > peakU) peakU = Math.abs(uCur);
  }

  return { u, v, fs, eIn, eKin, eDamp, eStrain, eHyst, peakU, yieldCount };
}

export function solveInelasticSdof(state: ChopraStudioState): InelasticSdofResult {
  const record = getGroundMotionRecord(state.eqRecordId, state.eqScalePga_g);
  const Tn = Math.max(0.08, Math.min(3.5, state.eqTn_s));
  const zeta = Math.max(0.01, Math.min(0.25, state.eqZeta));
  const Ry = Math.max(1.0, Math.min(10.0, state.inelasticRy));
  const alpha = Math.max(0, Math.min(0.25, state.inelasticAlpha));

  const elastic = solveSdofGroundMotion(Tn, zeta, record.ag_ms2, record.dt);
  const wn = (2 * Math.PI) / Tn;
  const foPerMass = wn * wn * Math.max(1e-6, elastic.peakU);
  const fyPerMass = foPerMass / Ry;
  const uy_m = fyPerMass / (wn * wn);

  const inel = solveBilinearSdof(Tn, zeta, fyPerMass, alpha, record.ag_ms2, record.dt);
  const um = inel.peakU;
  const ductilityMu = uy_m > 1e-9 ? um / uy_m : 1;
  const residualDrift_mm = inel.u[inel.u.length - 1] * 1000;

  // Energy balance check at end
  const last = inel.u.length - 1;
  const eSum = inel.eKin[last] + inel.eDamp[last] + inel.eStrain[last] + inel.eHyst[last];
  const eRef = Math.max(1e-6, Math.abs(inel.eIn[last]));
  const energyErrorPct = (Math.abs(inel.eIn[last] - eSum) / eRef) * 100;

  // Constant-ductility inelastic design spectrum (Newmark-Hall + Chopra Ch. 7.10 R_y-mu-Tn)
  const ductilitySpectrum: InelasticSdofResult['ductilitySpectrum'] = [];
  const Tc = state.soilClass === 'I' ? 0.4 : state.soilClass === 'II' ? 0.5 : state.soilClass === 'III' ? 0.7 : 1.0;
  const rFactor = (T: number, mu: number) => {
    if (mu <= 1.01) return 1;
    if (T >= Tc) return mu; // Equal displacement
    const rEnergy = Math.sqrt(2 * mu - 1);
    if (T <= 0.05) return 1;
    if (T <= 0.25 * Tc) return 1 + ((rEnergy - 1) * (T - 0.05)) / Math.max(0.05, 0.25 * Tc - 0.05);
    return rEnergy + ((mu - rEnergy) * (T - 0.25 * Tc)) / Math.max(0.05, 0.75 * Tc);
  };
  for (let i = 1; i <= 32; i++) {
    const T = i * 0.1;
    const saEl = evalDesignSpectrum_g(T, record.pga_g, state.soilClass);
    ductilitySpectrum.push({
      T,
      mu1: saEl,
      mu2: saEl / rFactor(T, 2),
      mu4: saEl / rFactor(T, 4),
      mu6: saEl / rFactor(T, 6),
    });
  }

  return {
    Tn,
    Ry,
    alpha,
    uy_mm: uy_m * 1000,
    uoElastic_mm: elastic.peakU * 1000,
    umInelastic_mm: um * 1000,
    residualDrift_mm,
    ductilityMu,
    fyOverW: fyPerMass / GRAVITY,
    foOverW: foPerMass / GRAVITY,
    equalDispMu: Ry,
    equalEnergyMu: (Ry * Ry + 1) / 2,
    yieldExcursions: inel.yieldCount,
    t: record.t,
    uElastic_mm: elastic.u.map((x) => x * 1000),
    uInelastic_mm: inel.u.map((x) => x * 1000),
    fsOverW: inel.fs.map((x) => x / GRAVITY),
    energyInput: inel.eIn,
    energyKinetic: inel.eKin,
    energyDamping: inel.eDamp,
    energyStrain: inel.eStrain,
    energyHysteretic: inel.eHyst,
    energyErrorPct,
    ductilitySpectrum,
  };
}

// ============================================================================
// 5. MDOF BUILDING BUILDER, JACOBI EIGENVALUE SOLVER & RAYLEIGH DAMPING (CH. 9–11)
// ============================================================================

export interface ModalModeInfo {
  mode: number;              // 1-indexed
  omega: number;             // rad/s
  freq_Hz: number;
  period_s: number;
  phiMassNorm: number[];     // mass-normalized mode shape (phi^T M phi = 1)
  phiRoofNorm: number[];     // normalized so top structural floor = +1
  gamma: number;             // modal participation factor Gamma_n = L_n / M_n
  effMass_ton: number;       // M_n* = L_n^2 / M_n
  effMassPct: number;        // 100 * M_n* / M_total
  cumMassPct: number;
  zeta: number;              // active damping ratio for this mode
}

export interface MdofModalResult {
  nDof: number;
  dofLabelsFa: string[];
  dofLabelsEn: string[];
  hasBaseIsolator: boolean;
  hasRoofTmd: boolean;
  M: number[][];
  K: number[][];
  C: number[][];
  totalMass_ton: number;
  modes: ModalModeInfo[];
  rayleighA0: number;
  rayleighA1: number;
  rayleighCurve: { omega: number; zeta: number }[];
  orthogonalityError: number;
  eigenResidual: number;
  modesFor90Pct: number;
}

/** Exact Jacobi cyclic eigenvalue solver for symmetric real matrix A (N <= 14) */
export function jacobiSymmetricEigen(A_in: number[][]): { values: number[]; vectors: number[][] } {
  const n = A_in.length;
  const A = A_in.map((row) => [...row]);
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );

  for (let sweep = 0; sweep < 80; sweep++) {
    let maxOff = 0;
    let p = 0;
    let q = 1;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const av = Math.abs(A[i][j]);
        if (av > maxOff) {
          maxOff = av;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-12) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const tau = (aqq - app) / (2 * apq);
    const tVal =
      tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + tVal * tVal);
    const s = tVal * c;

    A[p][p] = app - tVal * apq;
    A[q][q] = aqq + tVal * apq;
    A[p][q] = 0;
    A[q][p] = 0;

    for (let k = 0; k < n; k++) {
      if (k !== p && k !== q) {
        const akp = A[k][p];
        const akq = A[k][q];
        A[k][p] = c * akp - s * akq;
        A[p][k] = A[k][p];
        A[k][q] = s * akp + c * akq;
        A[q][k] = A[k][q];
      }
    }
    for (let k = 0; k < n; k++) {
      const vkp = V[k][p];
      const vkq = V[k][q];
      V[k][p] = c * vkp - s * vkq;
      V[k][q] = s * vkp + c * vkq;
    }
  }

  const pairs = Array.from({ length: n }, (_, i) => ({
    val: Math.max(0, A[i][i]),
    vec: V.map((row) => row[i]),
  })).sort((a, b) => a.val - b.val);

  return {
    values: pairs.map((p) => p.val),
    vectors: pairs.map((p) => p.vec), // vectors[modeIndex][dofIndex]
  };
}

export function buildBuildingMatrices(
  stories: StoryInput[],
  options?: {
    enableBaseIsolation?: boolean;
    isoPeriod_s?: number;
    enableRoofTmd?: boolean;
    tmdMassRatio?: number;
    tmdTuningRatio?: number;
  }
): {
  M: number[][];
  K: number[][];
  dofLabelsFa: string[];
  dofLabelsEn: string[];
  hasBaseIsolator: boolean;
  hasRoofTmd: boolean;
  structStartIdx: number;
  structCount: number;
} {
  const safeStories = stories.length > 0 ? stories : DEFAULT_CHOPRA_STATE.stories;
  const nS = safeStories.length;
  const structMassSum = safeStories.reduce((s, st) => s + Math.max(1, st.mass_ton), 0);

  const hasBaseIsolator = Boolean(options?.enableBaseIsolation);
  const hasRoofTmd = Boolean(options?.enableRoofTmd);

  // Build chain of lumped masses & inter-level shear springs
  const masses: number[] = [];
  const stiffs: number[] = [];
  const dofLabelsFa: string[] = [];
  const dofLabelsEn: string[] = [];

  if (hasBaseIsolator) {
    const mBase = Math.max(10, structMassSum * 0.12);
    const totalIsoMass = structMassSum + mBase;
    const tIso = Math.max(1.2, Math.min(4.5, options?.isoPeriod_s ?? 2.5));
    const wIso = (2 * Math.PI) / tIso;
    const kIso = totalIsoMass * wIso * wIso;
    masses.push(mBase);
    stiffs.push(kIso);
    dofLabelsFa.push('دال جداساز (پایه)');
    dofLabelsEn.push('Isolator Slab (Base)');
  }

  for (let i = 0; i < nS; i++) {
    masses.push(Math.max(1, safeStories[i].mass_ton));
    stiffs.push(Math.max(10, safeStories[i].stiffness_kNm));
    dofLabelsFa.push(`طبقه ${i + 1}`);
    dofLabelsEn.push(`Floor ${i + 1}`);
  }

  if (hasRoofTmd) {
    // First find fundamental omega1 of bare superstructure for accurate TMD tuning
    const bareM = safeStories.map((st, i) =>
      safeStories.map((_, j) => (i === j ? Math.max(1, st.mass_ton) : 0))
    );
    const bareK = Array.from({ length: nS }, () => new Array<number>(nS).fill(0));
    for (let i = 0; i < nS; i++) {
      const ki = Math.max(10, safeStories[i].stiffness_kNm);
      const kNext = i < nS - 1 ? Math.max(10, safeStories[i + 1].stiffness_kNm) : 0;
      bareK[i][i] = ki + kNext;
      if (i < nS - 1) {
        bareK[i][i + 1] = -kNext;
        bareK[i + 1][i] = -kNext;
      }
    }
    const bareA = Array.from({ length: nS }, (_, i) =>
      Array.from({ length: nS }, (_, j) => bareK[i][j] / Math.sqrt(bareM[i][i] * bareM[j][j]))
    );
    const bareEig = jacobiSymmetricEigen(bareA);
    const w1 = Math.sqrt(Math.max(1e-6, bareEig.values[0]));

    const mu = Math.max(0.01, Math.min(0.15, options?.tmdMassRatio ?? 0.05));
    const tuning = Math.max(0.7, Math.min(1.25, options?.tmdTuningRatio ?? 0.95));
    const mTmd = mu * structMassSum;
    const wTmd = w1 * tuning;
    const kTmd = mTmd * wTmd * wTmd;
    masses.push(mTmd);
    stiffs.push(kTmd);
    dofLabelsFa.push('میراگر جرمی بام (TMD)');
    dofLabelsEn.push('Roof TMD');
  }

  const n = masses.length;
  const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? masses[i] : 0)));
  const K = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    const ki = stiffs[i];
    const kAbove = i < n - 1 ? stiffs[i + 1] : 0;
    K[i][i] = ki + kAbove;
    if (i < n - 1) {
      K[i][i + 1] = -kAbove;
      K[i + 1][i] = -kAbove;
    }
  }

  return {
    M,
    K,
    dofLabelsFa,
    dofLabelsEn,
    hasBaseIsolator,
    hasRoofTmd,
    structStartIdx: hasBaseIsolator ? 1 : 0,
    structCount: nS,
  };
}

export function solveMdofModal(
  state: ChopraStudioState,
  overrideOpts?: { enableBaseIsolation?: boolean; enableRoofTmd?: boolean }
): MdofModalResult {
  const enableIso = overrideOpts?.enableBaseIsolation ?? state.enableBaseIsolation;
  const enableTmd = overrideOpts?.enableRoofTmd ?? state.enableRoofTmd;

  const built = buildBuildingMatrices(state.stories, {
    enableBaseIsolation: enableIso,
    isoPeriod_s: state.isoPeriod_s,
    enableRoofTmd: enableTmd,
    tmdMassRatio: state.tmdMassRatio,
    tmdTuningRatio: state.tmdTuningRatio,
  });

  const { M, K } = built;
  const n = M.length;
  const totalMass_ton = M.reduce((s, row, i) => s + row[i], 0);

  // Transform generalized eigenproblem K*phi = w^2*M*phi to standard A*y = w^2*y, A = M^(-1/2) K M^(-1/2)
  const invSqrtM = M.map((row, i) => 1 / Math.sqrt(Math.max(1e-9, row[i])));
  const A = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => K[i][j] * invSqrtM[i] * invSqrtM[j])
  );
  const eig = jacobiSymmetricEigen(A);

  // Rayleigh damping coefficients a0, a1
  const omegas = eig.values.map((v) => Math.sqrt(Math.max(1e-9, v)));
  const idxI = Math.max(0, Math.min(n - 1, state.rayleighModeI - 1));
  const idxJ = Math.max(0, Math.min(n - 1, state.rayleighModeJ - 1));
  const wi = omegas[idxI];
  const wj = omegas[idxJ === idxI && n > 1 ? Math.min(n - 1, idxI + 1) : idxJ];
  const zi = Math.max(0.002, Math.min(0.4, state.rayleighZetaI));
  const zj = Math.max(0.002, Math.min(0.4, state.rayleighZetaJ));

  let a0 = 0;
  let a1 = 0;
  if (n === 1 || Math.abs(wj - wi) < 1e-6) {
    a0 = zi * wi;
    a1 = zi / wi;
  } else {
    // 2*zi = a0/wi + a1*wi ; 2*zj = a0/wj + a1*wj
    a1 = (2 * (wj * zj - wi * zi)) / (wj * wj - wi * wi);
    a0 = 2 * wi * zi - a1 * wi * wi;
  }

  // Build C matrix
  const C = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => a0 * M[i][j] + a1 * K[i][j])
  );

  // Assemble mode info
  const modes: ModalModeInfo[] = [];
  let cumMass = 0;
  let maxResidual = 0;
  const roofIdx = built.structStartIdx + built.structCount - 1;

  for (let mIdx = 0; mIdx < n; mIdx++) {
    const w = omegas[mIdx];
    const phiRaw = eig.vectors[mIdx].map((y, i) => y * invSqrtM[i]);

    // Make top structural floor positive for clean visual consistency
    const signFix = phiRaw[roofIdx] < 0 ? -1 : 1;
    const phiMassNorm = phiRaw.map((v) => v * signFix);
    const roofVal = Math.abs(phiMassNorm[roofIdx]) > 1e-9 ? phiMassNorm[roofIdx] : 1;
    const phiRoofNorm = phiMassNorm.map((v) => v / roofVal);

    // L_n = phi^T M 1 ; M_n = phi^T M phi = 1
    let Ln = 0;
    let Mn = 0;
    for (let i = 0; i < n; i++) {
      Ln += phiMassNorm[i] * M[i][i];
      Mn += phiMassNorm[i] * phiMassNorm[i] * M[i][i];
    }
    const gamma = Ln / Math.max(1e-12, Mn);
    const effMass_ton = (Ln * Ln) / Math.max(1e-12, Mn);
    const effMassPct = (effMass_ton / totalMass_ton) * 100;
    cumMass += effMassPct;

    // Eigenvalue residual ||K*phi - w^2*M*phi|| / (w^2 * ||M*phi||)
    let numSq = 0;
    let denSq = 0;
    for (let i = 0; i < n; i++) {
      let kphi = 0;
      for (let j = 0; j < n; j++) kphi += K[i][j] * phiMassNorm[j];
      const mphi = M[i][i] * phiMassNorm[i];
      const r = kphi - w * w * mphi;
      numSq += r * r;
      denSq += (w * w * mphi) ** 2;
    }
    const relRes = Math.sqrt(numSq) / Math.max(1e-9, Math.sqrt(denSq));
    if (relRes > maxResidual) maxResidual = relRes;

    // Effective modal damping
    let zetaMode = state.useRayleighDamping
      ? Math.max(0.005, Math.min(0.45, 0.5 * (a0 / w + a1 * w)))
      : Math.max(0.005, Math.min(0.45, state.uniformModalZeta));

    // Incorporate isolator or TMD supplemental damping into fundamental/coupled modes
    if (enableIso && mIdx === 0) {
      zetaMode = Math.max(zetaMode, state.isoZeta);
    }
    if (enableTmd && (mIdx === 0 || mIdx === 1)) {
      zetaMode = Math.max(zetaMode, Math.min(0.3, zetaMode + 0.5 * state.tmdZeta));
    }

    modes.push({
      mode: mIdx + 1,
      omega: w,
      freq_Hz: w / (2 * Math.PI),
      period_s: (2 * Math.PI) / w,
      phiMassNorm,
      phiRoofNorm,
      gamma,
      effMass_ton,
      effMassPct,
      cumMassPct: Math.min(100, cumMass),
      zeta: zetaMode,
    });
  }

  // Orthogonality check max |Phi^T M Phi - I|
  let orthogonalityError = 0;
  for (let a = 0; a < n; a++) {
    for (let b = 0; b < n; b++) {
      let sum = 0;
      for (let i = 0; i < n; i++) sum += modes[a].phiMassNorm[i] * M[i][i] * modes[b].phiMassNorm[i];
      const err = Math.abs(sum - (a === b ? 1 : 0));
      if (err > orthogonalityError) orthogonalityError = err;
    }
  }

  const modesFor90Pct = modes.find((m) => m.cumMassPct >= 90)?.mode ?? n;

  // Rayleigh damping curve across frequency range
  const wMax = Math.max(omegas[n - 1] * 1.35, omegas[0] * 3);
  const wMin = Math.max(0.4, omegas[0] * 0.45);
  const rayleighCurve: { omega: number; zeta: number }[] = [];
  for (let i = 0; i <= 80; i++) {
    const w = wMin + ((wMax - wMin) * i) / 80;
    const zVal = Math.max(0, Math.min(0.4, 0.5 * (a0 / w + a1 * w)));
    rayleighCurve.push({ omega: w, zeta: zVal });
  }

  return {
    nDof: n,
    dofLabelsFa: built.dofLabelsFa,
    dofLabelsEn: built.dofLabelsEn,
    hasBaseIsolator: built.hasBaseIsolator,
    hasRoofTmd: built.hasRoofTmd,
    M,
    K,
    C,
    totalMass_ton,
    modes,
    rayleighA0: a0,
    rayleighA1: a1,
    rayleighCurve,
    orthogonalityError,
    eigenResidual: maxResidual,
    modesFor90Pct,
  };
}

// ============================================================================
// 6. MDOF MODAL RHA vs. RSA (SRSS / CQC / ABSSUM) (CHOPRA CH. 12–13)
// ============================================================================

export interface StoryEnvelopeRow {
  dofIndex: number;
  labelFa: string;
  labelEn: string;
  height_m: number;
  rhaDisp_mm: number;
  srssDisp_mm: number;
  cqcDisp_mm: number;
  abssumDisp_mm: number;
  rhaDriftPct: number;
  srssDriftPct: number;
  cqcDriftPct: number;
  rhaShear_kN: number;
  srssShear_kN: number;
  cqcShear_kN: number;
  abssumShear_kN: number;
  rhaAccel_g: number;
}

export interface MdofRhaRsaResult {
  modal: MdofModalResult;
  record: GroundMotionRecord;
  includedModes: number;
  t: number[];
  // Full time histories for live animated building sway: uDof_mm[dofIdx][timeIdx]
  uDof_mm: number[][];
  storyShearHistory_kN: number[][];
  baseShearHistory_kN: number[];
  roofModalContrib_mm: number[][]; // [modeIdx][timeIdx]
  cqcRhoMatrix: number[][];        // Der Kiureghian correlation matrix rho_in
  envelope: StoryEnvelopeRow[];
  peakRoofDisp_mm: number;
  peakBaseShearRha_kN: number;
  peakBaseShearCqc_kN: number;
  peakBaseShearSrss_kN: number;
  peakBaseShearAbssum_kN: number;
  peakOverturningRha_kNm: number;
  maxDriftRatioPct: number;
  criticalDriftStory: number; // 1-indexed
}

/** Exact Der Kiureghian (1981) CQC modal cross-correlation coefficient rho_{in} (Chopra Eq. 13.7.4) */
export function computeCqcRho(wi: number, wn: number, zi: number, zn: number): number {
  const beta = wn / Math.max(1e-9, wi);
  const num = 8 * Math.sqrt(zi * zn) * (zi + beta * zn) * Math.pow(beta, 1.5);
  const den =
    Math.pow(1 - beta * beta, 2) +
    4 * zi * zn * beta * (1 + beta * beta) +
    4 * (zi * zi + zn * zn) * beta * beta;
  return Math.max(0, Math.min(1, num / Math.max(1e-12, den)));
}

export function solveMdofRhaAndRsa(
  state: ChopraStudioState,
  overrideOpts?: { enableBaseIsolation?: boolean; enableRoofTmd?: boolean }
): MdofRhaRsaResult {
  const modal = solveMdofModal(state, overrideOpts);
  const record = getGroundMotionRecord(state.eqRecordId, state.eqScalePga_g);
  const nDof = modal.nDof;
  const nTime = record.t.length;
  const includedModes = Math.max(1, Math.min(nDof, state.activeModeCount));

  // Solve modal SDOF coordinate D_n(t) for each mode (unit participation; q_n(t) = Gamma_n * D_n(t))
  const modalSols = modal.modes.slice(0, includedModes).map((m) =>
    solveSdofGroundMotion(m.period_s, m.zeta, record.ag_ms2, record.dt)
  );

  // Story heights array aligned to DOFs
  const heights: number[] = [];
  if (modal.hasBaseIsolator) heights.push(0.5);
  for (const st of state.stories) heights.push(Math.max(1.5, st.height_m));
  if (modal.hasRoofTmd) heights.push(1.0);

  // Superpose time-histories u_j(t), a_tot_j(t)
  const uDof_m: number[][] = Array.from({ length: nDof }, () => new Array<number>(nTime).fill(0));
  const aTotDof: number[][] = Array.from({ length: nDof }, () => new Array<number>(nTime).fill(0));
  const roofIdx = (modal.hasBaseIsolator ? 1 : 0) + state.stories.length - 1;
  const roofModalContrib_mm: number[][] = [];

  for (let mIdx = 0; mIdx < includedModes; mIdx++) {
    const mode = modal.modes[mIdx];
    const sol = modalSols[mIdx];
    const roofTrack = new Array<number>(nTime);
    for (let ti = 0; ti < nTime; ti++) {
      const qn = mode.gamma * sol.u[ti];
      const qddTot = mode.gamma * (sol.aRel[ti]);
      roofTrack[ti] = mode.phiMassNorm[roofIdx] * qn * 1000;
      for (let j = 0; j < nDof; j++) {
        uDof_m[j][ti] += mode.phiMassNorm[j] * qn;
        aTotDof[j][ti] += mode.phiMassNorm[j] * qddTot;
      }
    }
    roofModalContrib_mm.push(roofTrack);
  }
  for (let j = 0; j < nDof; j++) {
    for (let ti = 0; ti < nTime; ti++) {
      aTotDof[j][ti] += record.ag_ms2[ti];
    }
  }

  // Story shear histories V_i(t) = sum_{k=i}^{nDof-1} f_s_k(t) where f_s = K * u
  const storyShearHistory_kN: number[][] = Array.from({ length: nDof }, () => new Array<number>(nTime).fill(0));
  const overturningHistory_kNm = new Array<number>(nTime).fill(0);
  const elevs: number[] = [];
  let zRun = 0;
  for (let j = 0; j < nDof; j++) {
    zRun += heights[j];
    elevs.push(zRun);
  }

  for (let ti = 0; ti < nTime; ti++) {
    // Equivalent static elastic forces f_s(t) = K * u(t)
    const fsVec = new Array<number>(nDof).fill(0);
    for (let i = 0; i < nDof; i++) {
      let s = 0;
      for (let j = 0; j < nDof; j++) s += modal.K[i][j] * uDof_m[j][ti];
      fsVec[i] = s;
    }
    let vCum = 0;
    let mCum = 0;
    for (let i = nDof - 1; i >= 0; i--) {
      vCum += fsVec[i];
      storyShearHistory_kN[i][ti] = vCum;
      mCum += fsVec[i] * elevs[i];
    }
    overturningHistory_kNm[ti] = mCum;
  }

  // CQC cross-correlation matrix rho_{in}
  const cqcRhoMatrix: number[][] = Array.from({ length: includedModes }, (_, i) =>
    Array.from({ length: includedModes }, (_, j) =>
      computeCqcRho(modal.modes[i].omega, modal.modes[j].omega, modal.modes[i].zeta, modal.modes[j].zeta)
    )
  );

  const combineRsa = (modalVals: number[]) => {
    let abssum = 0;
    let srssSq = 0;
    let cqcSq = 0;
    for (let i = 0; i < modalVals.length; i++) {
      abssum += Math.abs(modalVals[i]);
      srssSq += modalVals[i] * modalVals[i];
      for (let j = 0; j < modalVals.length; j++) {
        cqcSq += cqcRhoMatrix[i][j] * modalVals[i] * modalVals[j];
      }
    }
    return {
      abssum,
      srss: Math.sqrt(Math.max(0, srssSq)),
      cqc: Math.sqrt(Math.max(0, cqcSq)),
    };
  };

  // Per-mode peak RSA responses using exact Dn = peakU, An = wn^2 * Dn from SAME ground motion
  const modalDispPeak: number[][] = [];  // [mode][dof] in mm
  const modalDriftPeak: number[][] = []; // [mode][dof] in %
  const modalShearPeak: number[][] = []; // [mode][dof] in kN

  for (let mIdx = 0; mIdx < includedModes; mIdx++) {
    const mode = modal.modes[mIdx];
    const Dn = modalSols[mIdx].peakU; // m
    const An = mode.omega * mode.omega * Dn; // m/s^2
    const uPeak = mode.phiMassNorm.map((p) => mode.gamma * p * Dn * 1000);
    const dPeak = uPeak.map((u, j) => {
      const below = j > 0 ? uPeak[j - 1] : 0;
      return ((u - below) / (heights[j] * 1000)) * 100;
    });
    // Modal equivalent static lateral forces f_jn = Gamma_n * m_j * phi_jn * A_n
    const fModal = mode.phiMassNorm.map((p, j) => mode.gamma * modal.M[j][j] * p * An);
    const vModal = new Array<number>(nDof).fill(0);
    let vc = 0;
    for (let j = nDof - 1; j >= 0; j--) {
      vc += fModal[j];
      vModal[j] = vc;
    }
    modalDispPeak.push(uPeak);
    modalDriftPeak.push(dPeak);
    modalShearPeak.push(vModal);
  }

  // Build Story Envelope table
  const envelope: StoryEnvelopeRow[] = [];
  let maxDriftRatioPct = 0;
  let criticalDriftStory = 1;

  for (let j = 0; j < nDof; j++) {
    let rhaDisp = 0;
    let rhaDrift = 0;
    let rhaShear = 0;
    let rhaAccel = 0;
    for (let ti = 0; ti < nTime; ti++) {
      const uj = uDof_m[j][ti];
      const uBelow = j > 0 ? uDof_m[j - 1][ti] : 0;
      const dPct = (Math.abs(uj - uBelow) / heights[j]) * 100;
      if (Math.abs(uj) * 1000 > rhaDisp) rhaDisp = Math.abs(uj) * 1000;
      if (dPct > rhaDrift) rhaDrift = dPct;
      if (Math.abs(storyShearHistory_kN[j][ti]) > rhaShear) rhaShear = Math.abs(storyShearHistory_kN[j][ti]);
      if (Math.abs(aTotDof[j][ti]) / GRAVITY > rhaAccel) rhaAccel = Math.abs(aTotDof[j][ti]) / GRAVITY;
    }

    const dispComb = combineRsa(modalDispPeak.map((arr) => arr[j]));
    const driftComb = combineRsa(modalDriftPeak.map((arr) => arr[j]));
    const shearComb = combineRsa(modalShearPeak.map((arr) => arr[j]));

    // Track critical drift among actual superstructure stories
    const isStructStory =
      j >= (modal.hasBaseIsolator ? 1 : 0) &&
      j < (modal.hasBaseIsolator ? 1 : 0) + state.stories.length;
    if (isStructStory && rhaDrift > maxDriftRatioPct) {
      maxDriftRatioPct = rhaDrift;
      criticalDriftStory = j - (modal.hasBaseIsolator ? 1 : 0) + 1;
    }

    envelope.push({
      dofIndex: j,
      labelFa: modal.dofLabelsFa[j],
      labelEn: modal.dofLabelsEn[j],
      height_m: heights[j],
      rhaDisp_mm: rhaDisp,
      srssDisp_mm: dispComb.srss,
      cqcDisp_mm: dispComb.cqc,
      abssumDisp_mm: dispComb.abssum,
      rhaDriftPct: rhaDrift,
      srssDriftPct: driftComb.srss,
      cqcDriftPct: driftComb.cqc,
      rhaShear_kN: rhaShear,
      srssShear_kN: shearComb.srss,
      cqcShear_kN: shearComb.cqc,
      abssumShear_kN: shearComb.abssum,
      rhaAccel_g: rhaAccel,
    });
  }

  let peakOverturning = 0;
  for (let ti = 0; ti < nTime; ti++) {
    if (Math.abs(overturningHistory_kNm[ti]) > peakOverturning) {
      peakOverturning = Math.abs(overturningHistory_kNm[ti]);
    }
  }

  return {
    modal,
    record,
    includedModes,
    t: record.t,
    uDof_mm: uDof_m.map((arr) => arr.map((v) => v * 1000)),
    storyShearHistory_kN,
    baseShearHistory_kN: storyShearHistory_kN[0],
    roofModalContrib_mm,
    cqcRhoMatrix,
    envelope,
    peakRoofDisp_mm: envelope[roofIdx]?.rhaDisp_mm ?? 0,
    peakBaseShearRha_kN: envelope[0]?.rhaShear_kN ?? 0,
    peakBaseShearCqc_kN: envelope[0]?.cqcShear_kN ?? 0,
    peakBaseShearSrss_kN: envelope[0]?.srssShear_kN ?? 0,
    peakBaseShearAbssum_kN: envelope[0]?.abssumShear_kN ?? 0,
    peakOverturningRha_kNm: peakOverturning,
    maxDriftRatioPct,
    criticalDriftStory,
  };
}

// ============================================================================
// 7. PUSHOVER (CH. 19–21), SEISMIC CONTROL A/B (CH. 20), CONTINUOUS & SSI (CH. 8, 17, 23)
// ============================================================================

export interface PushoverResult {
  curve: { uRoof_mm: number; baseShear_kN: number; sd_mm: number; sa_g: number; yieldedStories: number[] }[];
  demandAdrs: { sd_mm: number; sa_g: number; T: number }[];
  yieldEvents: { step: number; story: number; uRoof_mm: number; baseShear_kN: number }[];
  firstYieldRoof_mm: number;
  firstYieldShear_kN: number;
  ultimateShear_kN: number;
  perfPointSd_mm: number;
  perfPointSa_g: number;
  perfPointRoof_mm: number;
  perfPointShear_kN: number;
  globalDuctility: number;
  finalStoryDriftsPct: number[];
}

export function solveModalPushover(state: ChopraStudioState): PushoverResult {
  // Run first-mode incremental pushover on bare superstructure
  const modal = solveMdofModal(state, { enableBaseIsolation: false, enableRoofTmd: false });
  const n = state.stories.length;
  const mode1 = modal.modes[0];
  const postYieldRatio = Math.max(0.02, state.inelasticAlpha || 0.03);

  // First-mode lateral force pattern s_1 = M * phi_1, normalized so sum = 1
  const rawPat = state.stories.map((st, i) => Math.max(1, st.mass_ton) * Math.abs(mode1.phiMassNorm[i]));
  const patSum = rawPat.reduce((s, v) => s + v, 0) || 1;
  const fPat = rawPat.map((v) => v / patSum);

  // Cumulative shear pattern in each story i for unit base shear Vb = 1
  const vPat = new Array<number>(n).fill(0);
  let vc = 0;
  for (let i = n - 1; i >= 0; i--) {
    vc += fPat[i];
    vPat[i] = vc;
  }

  // Modal conversion factors (Chopra Ch. 19 / ATC-40)
  const pf1 = mode1.gamma * mode1.phiMassNorm[n - 1]; // Gamma_1 * phi_{roof,1}
  const effMass1 = mode1.effMass_ton;

  const curve: PushoverResult['curve'] = [];
  const yieldEvents: PushoverResult['yieldEvents'] = [];
  const yieldedSet = new Set<number>();

  // Find maximum base shear capacity before all stories yield
  const vYieldBase = state.stories.map((st, i) => Math.max(50, st.yieldShear_kN) / Math.max(1e-6, vPat[i]));
  const maxYieldVb = Math.max(...vYieldBase) * 1.18;
  const nSteps = 90;

  let prevVb = 0;
  const storyDrift_m = new Array<number>(n).fill(0);
  const storyShear = new Array<number>(n).fill(0);

  for (let s = 0; s <= nSteps; s++) {
    const vb = (s / nSteps) * maxYieldVb;
    const dVb = vb - prevVb;
    for (let i = 0; i < n; i++) {
      const dVi = dVb * vPat[i];
      const vy = Math.max(50, state.stories[i].yieldShear_kN);
      const ki = Math.max(10, state.stories[i].stiffness_kNm);
      const isYielded = storyShear[i] + dVi >= vy;
      if (isYielded && !yieldedSet.has(i + 1)) {
        yieldedSet.add(i + 1);
        const uRoofNow = storyDrift_m.reduce((acc, x) => acc + x, 0) * 1000;
        yieldEvents.push({ step: s, story: i + 1, uRoof_mm: uRoofNow, baseShear_kN: vb });
      }
      const kEff = isYielded ? ki * postYieldRatio : ki;
      storyDrift_m[i] += dVi / kEff;
      storyShear[i] += dVi;
    }
    prevVb = vb;

    const uRoof_m = storyDrift_m.reduce((acc, x) => acc + x, 0);
    const sd_m = uRoof_m / Math.max(0.1, pf1);
    const sa_g = vb / (Math.max(1, effMass1) * GRAVITY);

    curve.push({
      uRoof_mm: uRoof_m * 1000,
      baseShear_kN: vb,
      sd_mm: sd_m * 1000,
      sa_g,
      yieldedStories: Array.from(yieldedSet).sort((a, b) => a - b),
    });
  }

  // ADRS Demand Spectrum from current soil class & PGA
  const demandAdrs: PushoverResult['demandAdrs'] = [];
  for (let i = 1; i <= 50; i++) {
    const T = i * 0.08;
    const sa = evalDesignSpectrum_g(T, state.eqScalePga_g, state.soilClass);
    const sd_mm = (sa * GRAVITY * (T / (2 * Math.PI)) ** 2) * 1000;
    demandAdrs.push({ sd_mm, sa_g: sa, T });
  }

  // Find Performance Point (intersection of Capacity ADRS and Demand ADRS via radial search)
  let perfIdx = curve.length - 1;
  let bestDiff = Infinity;
  for (let i = 1; i < curve.length; i++) {
    const cPt = curve[i];
    if (cPt.sd_mm <= 0.1 || cPt.sa_g <= 0.001) continue;
    const tEff = 2 * Math.PI * Math.sqrt((cPt.sd_mm / 1000) / (cPt.sa_g * GRAVITY));
    // Apply inelastic damping reduction factor B_eff (ATC-40 style) when beyond first yield
    const firstY = yieldEvents[0]?.uRoof_mm ?? cPt.uRoof_mm;
    const muEst = Math.max(1, cPt.uRoof_mm / Math.max(1, firstY));
    const dampRed = 1 / (1 + 0.22 * Math.max(0, muEst - 1));
    const saDem = evalDesignSpectrum_g(tEff, state.eqScalePga_g, state.soilClass) * Math.max(0.45, dampRed);
    const diff = Math.abs(cPt.sa_g - saDem);
    if (diff < bestDiff) {
      bestDiff = diff;
      perfIdx = i;
    }
  }

  const perf = curve[perfIdx];
  const firstY = yieldEvents[0];
  const firstYieldRoof_mm = firstY?.uRoof_mm ?? perf.uRoof_mm;
  const firstYieldShear_kN = firstY?.baseShear_kN ?? perf.baseShear_kN;
  const finalStoryDriftsPct = storyDrift_m.map((d, i) => (d / Math.max(1.5, state.stories[i].height_m)) * 100);

  return {
    curve,
    demandAdrs,
    yieldEvents,
    firstYieldRoof_mm,
    firstYieldShear_kN,
    ultimateShear_kN: curve[curve.length - 1].baseShear_kN,
    perfPointSd_mm: perf.sd_mm,
    perfPointSa_g: perf.sa_g,
    perfPointRoof_mm: perf.uRoof_mm,
    perfPointShear_kN: perf.baseShear_kN,
    globalDuctility: firstYieldRoof_mm > 0.1 ? perf.uRoof_mm / firstYieldRoof_mm : 1,
    finalStoryDriftsPct,
  };
}

export interface ControlComparisonResult {
  fixed: { T1: number; baseShear_kN: number; maxDriftPct: number; roofDisp_mm: number; roofAccel_g: number; roofHistory_mm: number[] };
  isolated: { T1: number; baseShear_kN: number; maxDriftPct: number; roofDisp_mm: number; roofAccel_g: number; shearRedPct: number; driftRedPct: number; roofHistory_mm: number[] };
  tmd: { T1: number; baseShear_kN: number; maxDriftPct: number; roofDisp_mm: number; roofAccel_g: number; shearRedPct: number; driftRedPct: number; roofHistory_mm: number[] };
  t: number[];
}

export function solveControlComparison(state: ChopraStudioState): ControlComparisonResult {
  const fixedRes = solveMdofRhaAndRsa(state, { enableBaseIsolation: false, enableRoofTmd: false });
  const isoRes = solveMdofRhaAndRsa(state, { enableBaseIsolation: true, enableRoofTmd: false });
  const tmdRes = solveMdofRhaAndRsa(state, { enableBaseIsolation: false, enableRoofTmd: true });

  const nS = state.stories.length;
  const fixedRoofIdx = nS - 1;
  const isoRoofIdx = nS; // index 0 is base slab, 1..nS are stories
  const tmdRoofIdx = nS - 1; // index nS is TMD

  const fVb = Math.max(1e-6, fixedRes.peakBaseShearRha_kN);
  const fDr = Math.max(1e-6, fixedRes.maxDriftRatioPct);

  return {
    t: fixedRes.t,
    fixed: {
      T1: fixedRes.modal.modes[0].period_s,
      baseShear_kN: fixedRes.peakBaseShearRha_kN,
      maxDriftPct: fixedRes.maxDriftRatioPct,
      roofDisp_mm: fixedRes.envelope[fixedRoofIdx].rhaDisp_mm,
      roofAccel_g: fixedRes.envelope[fixedRoofIdx].rhaAccel_g,
      roofHistory_mm: fixedRes.uDof_mm[fixedRoofIdx],
    },
    isolated: {
      T1: isoRes.modal.modes[0].period_s,
      baseShear_kN: isoRes.peakBaseShearRha_kN,
      maxDriftPct: isoRes.maxDriftRatioPct,
      roofDisp_mm: isoRes.envelope[isoRoofIdx].rhaDisp_mm,
      roofAccel_g: isoRes.envelope[isoRoofIdx].rhaAccel_g,
      shearRedPct: ((fVb - isoRes.peakBaseShearRha_kN) / fVb) * 100,
      driftRedPct: ((fDr - isoRes.maxDriftRatioPct) / fDr) * 100,
      roofHistory_mm: isoRes.uDof_mm[isoRoofIdx],
    },
    tmd: {
      T1: tmdRes.modal.modes[0].period_s,
      baseShear_kN: tmdRes.peakBaseShearRha_kN,
      maxDriftPct: tmdRes.maxDriftRatioPct,
      roofDisp_mm: tmdRes.envelope[tmdRoofIdx].rhaDisp_mm,
      roofAccel_g: tmdRes.envelope[tmdRoofIdx].rhaAccel_g,
      shearRedPct: ((fVb - tmdRes.peakBaseShearRha_kN) / fVb) * 100,
      driftRedPct: ((fDr - tmdRes.maxDriftRatioPct) / fDr) * 100,
      roofHistory_mm: tmdRes.uDof_mm[tmdRoofIdx],
    },
  };
}

export interface ContinuousAndSsiResult {
  // Generalized SDOF (Ch. 8) & Continuous Euler-Bernoulli Cantilever (Ch. 17)
  mTilde_ton: number;
  kTilde_kNm: number;
  LTilde_ton: number;
  wRayleigh: number;
  tRayleigh_s: number;
  rayleighErrorPct: number;
  continuousModes: { mode: number; betaL: number; omega: number; period_s: number; shape: number[] }[];
  chosenShapeSamples: number[];
  // Soil-Structure Interaction (Ch. 23 — Veletsos-Meek / ASCE 7-16 Ch. 19)
  shearModulusG_MPa: number;
  kx_kNm: number;
  kTheta_kNmRad: number;
  waveParamSigma: number;
  periodLengtheningRatio: number; // T_tilde / T
  tFlexible_s: number;
  foundationRadiationZeta: number;
  effectiveSystemZeta: number;    // zeta_tilde
  saFixed_g: number;
  saFlexible_g: number;
  baseShearChangePct: number;
}

export function solveContinuousAndSsi(state: ChopraStudioState): ContinuousAndSsiResult {
  const L = Math.max(2, state.beamLength_m);
  const EI = Math.max(500, state.beamEI_kNm2);
  const mBar = Math.max(0.1, state.beamMassPerM_ton);

  // Exact cantilever Euler-Bernoulli eigenvalues beta_n * L
  const betaLs = [1.875104, 4.694091, 7.854757];
  const nPts = 41;
  const continuousModes = betaLs.map((bL, idx) => {
    const beta = bL / L;
    const omega = bL * bL * Math.sqrt(EI / (mBar * Math.pow(L, 4)));
    const sigma =
      (Math.sinh(bL) - Math.sin(bL)) / (Math.cosh(bL) + Math.cos(bL));
    const shape: number[] = [];
    for (let i = 0; i < nPts; i++) {
      const xi = i / (nPts - 1);
      const x = xi * L;
      const val = Math.cosh(beta * x) - Math.cos(beta * x) - sigma * (Math.sinh(beta * x) - Math.sin(beta * x));
      shape.push(val);
    }
    const tip = shape[shape.length - 1] || 1;
    return {
      mode: idx + 1,
      betaL: bL,
      omega,
      period_s: (2 * Math.PI) / omega,
      shape: shape.map((v) => v / tip),
    };
  });

  // Rayleigh Quotient numerical integration for chosen psi(x) on cantilever
  const evalPsiAndDD = (xi: number): { psi: number; ddPsi: number } => {
    switch (state.beamShapeId) {
      case 'exact_static':
        // Deflection of cantilever under uniform load: (xi^4 - 4*xi^3 + 6*xi^2)/3
        return {
          psi: (Math.pow(xi, 4) - 4 * Math.pow(xi, 3) + 6 * xi * xi) / 3,
          ddPsi: (12 * xi * xi - 24 * xi + 12) / (3 * L * L),
        };
      case 'parabolic':
        // psi = xi^2
        return { psi: xi * xi, ddPsi: 2 / (L * L) };
      case 'cosine':
        // psi = 1 - cos(pi*xi/2)
        return {
          psi: 1 - Math.cos((Math.PI * xi) / 2),
          ddPsi: ((Math.PI * Math.PI) / (4 * L * L)) * Math.cos((Math.PI * xi) / 2),
        };
      case 'linear':
        // Linear approximation (slightly stiffened via cubic tip curvature)
        return {
          psi: 0.7 * xi + 0.3 * xi * xi,
          ddPsi: 0.6 / (L * L) + 1.8 / (L * L),
        };
    }
  };

  let mTilde = 0;
  let kTilde = 0;
  let LTilde = 0;
  const chosenShapeSamples: number[] = [];
  const dx = L / (nPts - 1);
  for (let i = 0; i < nPts; i++) {
    const xi = i / (nPts - 1);
    const { psi, ddPsi } = evalPsiAndDD(xi);
    chosenShapeSamples.push(psi);
    const wTrap = i === 0 || i === nPts - 1 ? 0.5 : 1;
    mTilde += wTrap * mBar * psi * psi * dx;
    kTilde += wTrap * EI * ddPsi * ddPsi * dx;
    LTilde += wTrap * mBar * psi * dx;
  }

  const wRayleigh = Math.sqrt(kTilde / Math.max(1e-9, mTilde));
  const tRayleigh_s = (2 * Math.PI) / wRayleigh;
  const wExact1 = continuousModes[0].omega;
  const rayleighErrorPct = ((wRayleigh - wExact1) / wExact1) * 100;

  // Soil-Structure Interaction (Veletsos & Meek, Chopra Ch. 23)
  const Vs = Math.max(60, state.ssiVs_ms);
  const rho = Math.max(1.2, state.ssiSoilDensity_tm3); // ton/m^3
  const r = Math.max(2, state.ssiFoundRadius_m);
  const hEff = Math.max(3, state.ssiEffHeight_m);
  const Tfix = Math.max(0.1, state.ssiFixedPeriod_s);
  const zFix = Math.max(0.01, state.ssiFixedZeta);
  const zSoil = Math.max(0.01, state.ssiSoilZeta);
  const nu = 0.33;

  const G_kPa = rho * Vs * Vs; // ton/m^3 * m^2/s^2 = kN/m^2 = kPa
  const kx = (8 * G_kPa * r) / (2 - nu); // kN/m
  const kTheta = (8 * G_kPa * Math.pow(r, 3)) / (3 * (1 - nu)); // kN·m/rad

  // Effective structure mass & stiffness from building total mass (or 500 ton default)
  const mStar = Math.max(150, state.stories.reduce((s, st) => s + st.mass_ton, 0) * 0.75);
  const kStar = mStar * Math.pow((2 * Math.PI) / Tfix, 2);

  // Chopra Eq. 23.4 / Veletsos period lengthening:
  // T_tilde / T = sqrt(1 + k*/kx + k* * h*^2 / kTheta)
  const ratioSq = 1 + kStar / Math.max(1, kx) + (kStar * hEff * hEff) / Math.max(1, kTheta);
  const periodLengtheningRatio = Math.sqrt(ratioSq);
  const tFlexible_s = Tfix * periodLengtheningRatio;
  const waveParamSigma = (Vs * Tfix) / hEff;

  // Foundation radiation + soil hysteretic damping (Veletsos / FEMA 440 approximation)
  const rRatio = periodLengtheningRatio;
  const betaRad = Math.min(0.22, Math.max(0.005, 0.36 * (rRatio - 1) * Math.exp(-0.25 * (hEff / r))));
  const beta0 = betaRad + zSoil * (1 - 1 / (rRatio * rRatio));
  const effectiveSystemZeta = Math.min(0.35, beta0 + zFix / Math.pow(rRatio, 3));

  const saFixed_g = evalDesignSpectrum_g(Tfix, state.eqScalePga_g, state.soilClass);
  const dampAdj = Math.pow(0.05 / Math.max(0.02, effectiveSystemZeta), 0.35);
  const saFlexible_g = evalDesignSpectrum_g(tFlexible_s, state.eqScalePga_g, state.soilClass) * Math.min(1.15, Math.max(0.55, dampAdj));
  const baseShearChangePct = ((saFlexible_g - saFixed_g) / Math.max(1e-6, saFixed_g)) * 100;

  return {
    mTilde_ton: mTilde,
    kTilde_kNm: kTilde,
    LTilde_ton: LTilde,
    wRayleigh,
    tRayleigh_s,
    rayleighErrorPct,
    continuousModes,
    chosenShapeSamples,
    shearModulusG_MPa: G_kPa / 1000,
    kx_kNm: kx,
    kTheta_kNmRad: kTheta,
    waveParamSigma,
    periodLengtheningRatio,
    tFlexible_s,
    foundationRadiationZeta: betaRad,
    effectiveSystemZeta,
    saFixed_g,
    saFlexible_g,
    baseShearChangePct,
  };
}

// ============================================================================
// 8. CHOPRA TEXTBOOK PRESETS (10 CLASSIC BENCHMARK EXAMPLES)
// ============================================================================

export interface ChopraPreset {
  id: string;
  chapterTag: string;
  nameFa: string;
  nameEn: string;
  descFa: string;
  descEn: string;
  patch: Partial<ChopraStudioState>;
}

export const CHOPRA_PRESETS: ChopraPreset[] = [
  {
    id: 'ex_2_free_underdamped',
    chapterTag: 'Ch. 2',
    nameFa: 'مثال فصل ۲: ارتعاش آزاد میرا و کاهش لگاریتمی',
    nameEn: 'Ch. 2: Underdamped Free Vibration & Log Decrement',
    descFa: 'سیستم یک‌درجه با T=1.0s و ζ=5% برای بررسی میرایی، دوره میرا و نمودار فاز',
    descEn: 'SDOF with T=1.0s, ζ=5% to inspect logarithmic decrement and phase plane',
    patch: {
      workbench: 'sdof_free_harmonic',
      sdofMass_ton: 100,
      sdofStiff_kNm: 3947.84,
      sdofZeta: 0.05,
      sdofU0_mm: 60,
      sdofV0_mms: 0,
      sdofUseCoulomb: false,
      harmonicBeta: 0.8,
    },
  },
  {
    id: 'ex_3_resonance',
    chapterTag: 'Ch. 3',
    nameFa: 'مثال فصل ۳: پدیده تشدید هارمونیک (β = 1.0)',
    nameEn: 'Ch. 3: Harmonic Resonance Peak (β = 1.0)',
    descFa: 'تحریک در فرکانس طبیعی با ζ=3%؛ بزرگ‌نمایی دینامیکی Rd ≈ 16.7 و تغییر فاز ۹۰ درجه',
    descEn: 'Excitation at natural frequency with ζ=3%; Rd ≈ 16.7 and 90° phase shift',
    patch: {
      workbench: 'sdof_free_harmonic',
      sdofMass_ton: 80,
      sdofStiff_kNm: 3158.27,
      sdofZeta: 0.03,
      harmonicType: 'force',
      harmonicP0_kN: 50,
      harmonicBeta: 1.0,
      sdofUseCoulomb: false,
    },
  },
  {
    id: 'ex_4_5_pulse_instability',
    chapterTag: 'Ch. 4–5',
    nameFa: 'مثال فصل ۴ و ۵: پالس نیم‌سینوسی و ناپایداری تفاضل مرکزی',
    nameEn: 'Ch. 4–5: Half-Sine Pulse & Central Difference Limit',
    descFa: 'مقایسه گام زمانی بحرانی Δt/Tn با حد پایداری 1/π در روش تفاضل مرکزی و نیومارک',
    descEn: 'Compare Δt/Tn against the 1/π Central Difference stability boundary',
    patch: {
      workbench: 'sdof_pulse_num',
      sdofMass_ton: 100,
      sdofStiff_kNm: 3947.84,
      sdofZeta: 0.05,
      pulseShape: 'half_sine',
      pulseP0_kN: 250,
      pulseTd_s: 0.75,
      numMethod: 'central_diff',
      numDt_s: 0.28,
    },
  },
  {
    id: 'ex_6_mexico_resonance',
    chapterTag: 'Ch. 6',
    nameFa: 'مثال فصل ۶: تشدید زلزله مکزیکوسیتی ۱۹۸۵ (خاک نرم)',
    nameEn: 'Ch. 6: Mexico City 1985 Soft-Soil Resonance',
    descFa: 'اثر مخرب خاک رسوبی نرم بر سازه‌های با زمان تناوب نزدیک به ۲ ثانیه در طیف الاستیک',
    descEn: 'Devastating soft-basin spectral amplification near T = 2.0 s',
    patch: {
      workbench: 'eq_spectra',
      eqRecordId: 'mexico_city',
      eqScalePga_g: 0.18,
      eqTn_s: 2.0,
      eqZeta: 0.05,
      soilClass: 'IV',
    },
  },
  {
    id: 'ex_7_inelastic_epp',
    chapterTag: 'Ch. 7',
    nameFa: 'مثال فصل ۷: هیسترزیس غیرالاستیک EPP و توازن انرژی',
    nameEn: 'Ch. 7: Inelastic EPP Hysteresis & Energy Balance',
    descFa: 'بررسی حلقه هیسترزیس، تغییرمکان پسماند، شکل‌پذیری μ و اتلاف انرژی پلاستیک با Ry=4',
    descEn: 'Explore EPP hysteresis loops, residual drift, ductility μ, and plastic energy',
    patch: {
      workbench: 'inelastic_sdof',
      eqRecordId: 'el_centro',
      eqScalePga_g: 0.4,
      eqTn_s: 0.9,
      eqZeta: 0.05,
      inelasticRy: 4.0,
      inelasticAlpha: 0.0,
    },
  },
  {
    id: 'ex_10_chopra_2dof',
    chapterTag: 'Ch. 10',
    nameFa: 'مثال ۱۰.۴ چوپرا: قاب برشی ۲ طبقه کلاسیک',
    nameEn: 'Chopra Ex. 10.4: Classic 2-Story Shear Frame',
    descFa: 'مدل کلاسیک دو طبقه با جرم طبقه اول 2m و بام m برای تسلط بر مقادیر و بردارهای ویژه',
    descEn: 'Classic 2-DOF system (m1=2m, m2=m, k1=2k, k2=k) for eigenanalysis mastery',
    patch: {
      workbench: 'mdof_modal',
      enableBaseIsolation: false,
      enableRoofTmd: false,
      stories: [
        { id: 1, mass_ton: 200, stiffness_kNm: 40000, height_m: 4.0, yieldShear_kN: 1200 },
        { id: 2, mass_ton: 100, stiffness_kNm: 20000, height_m: 3.5, yieldShear_kN: 700 },
      ],
      rayleighModeI: 1,
      rayleighModeJ: 2,
      activeModeCount: 2,
      selectedModeIndex: 0,
    },
  },
  {
    id: 'ex_12_chopra_5story',
    chapterTag: 'Ch. 12–13',
    nameFa: 'مثال ۱۲.۸ چوپرا: ساختمان ۵ طبقه یکنواخت (RHA و RSA)',
    nameEn: 'Chopra Ex. 12.8: 5-Story Uniform Shear Building',
    descFa: 'مقایسه دقیق تحلیل تاریخچه زمانی مودال (RHA) با ترکیب‌های طیفی SRSS، CQC و ABSSUM',
    descEn: 'Exact Modal RHA vs. RSA (SRSS, CQC, ABSSUM) comparison on 5-story frame',
    patch: {
      workbench: 'mdof_rha_rsa',
      eqRecordId: 'el_centro',
      eqScalePga_g: 0.35,
      enableBaseIsolation: false,
      enableRoofTmd: false,
      stories: [
        { id: 1, mass_ton: 100, stiffness_kNm: 31500, height_m: 3.5, yieldShear_kN: 950 },
        { id: 2, mass_ton: 100, stiffness_kNm: 31500, height_m: 3.5, yieldShear_kN: 850 },
        { id: 3, mass_ton: 100, stiffness_kNm: 31500, height_m: 3.5, yieldShear_kN: 720 },
        { id: 4, mass_ton: 100, stiffness_kNm: 31500, height_m: 3.5, yieldShear_kN: 550 },
        { id: 5, mass_ton: 100, stiffness_kNm: 31500, height_m: 3.5, yieldShear_kN: 360 },
      ],
      activeModeCount: 5,
      rayleighModeI: 1,
      rayleighModeJ: 3,
    },
  },
  {
    id: 'ex_soft_story',
    chapterTag: 'Ch. 19–21',
    nameFa: 'ساختمان ۵ طبقه با طبقه اول نرم (Soft First Story)',
    nameEn: '5-Story Soft First Story Irregular Building',
    descFa: 'تمرکز خطرناک دریفت و تشکیل مفصل پلاستیک در همکف (سختی طبقه ۱ معادل ۳۵٪ طبقه ۲)',
    descEn: 'Severe drift concentration & first-story plastic collapse mechanism',
    patch: {
      workbench: 'pushover_control_ssi',
      advancedSubLab: 'pushover',
      eqRecordId: 'kobe',
      eqScalePga_g: 0.5,
      enableBaseIsolation: false,
      enableRoofTmd: false,
      stories: [
        { id: 1, mass_ton: 110, stiffness_kNm: 11000, height_m: 4.5, yieldShear_kN: 520 },
        { id: 2, mass_ton: 105, stiffness_kNm: 32000, height_m: 3.2, yieldShear_kN: 880 },
        { id: 3, mass_ton: 100, stiffness_kNm: 30000, height_m: 3.2, yieldShear_kN: 780 },
        { id: 4, mass_ton: 95, stiffness_kNm: 26000, height_m: 3.2, yieldShear_kN: 640 },
        { id: 5, mass_ton: 85, stiffness_kNm: 22000, height_m: 3.2, yieldShear_kN: 480 },
      ],
      activeModeCount: 5,
    },
  },
  {
    id: 'ex_20_base_isolated_hospital',
    chapterTag: 'Ch. 20',
    nameFa: 'بیمارستان ۴ طبقه با جداسازی لرزه‌ای پایه (LRB)',
    nameEn: 'Ch. 20: 4-Story Base-Isolated Hospital (LRB)',
    descFa: 'مقایسه مستقیم پایه‌ثابت، جداسازی پایه و TMD بام تحت زلزله پالس‌دار کوبه',
    descEn: 'Direct A/B/C comparison of Fixed, Base-Isolated, and Roof-TMD under Kobe',
    patch: {
      workbench: 'pushover_control_ssi',
      advancedSubLab: 'control_ab',
      eqRecordId: 'kobe',
      eqScalePga_g: 0.55,
      enableBaseIsolation: true,
      isoPeriod_s: 2.8,
      isoZeta: 0.16,
      enableRoofTmd: false,
      tmdMassRatio: 0.06,
      tmdTuningRatio: 0.94,
      tmdZeta: 0.14,
      stories: [
        { id: 1, mass_ton: 140, stiffness_kNm: 68000, height_m: 3.8, yieldShear_kN: 1400 },
        { id: 2, mass_ton: 135, stiffness_kNm: 62000, height_m: 3.6, yieldShear_kN: 1200 },
        { id: 3, mass_ton: 130, stiffness_kNm: 54000, height_m: 3.6, yieldShear_kN: 980 },
        { id: 4, mass_ton: 120, stiffness_kNm: 45000, height_m: 3.6, yieldShear_kN: 720 },
      ],
      activeModeCount: 5,
    },
  },
  {
    id: 'ex_23_ssi_soft_soil',
    chapterTag: 'Ch. 8, 17, 23',
    nameFa: 'فصول ۸، ۱۷ و ۲۳: تیر پیوسته و اندرکنش خاک-سازه (SSI)',
    nameEn: 'Ch. 8, 17, 23: Continuous Beam & Soft-Soil SSI',
    descFa: 'بررسی دقت نسبت رایلی در برابر حل دقیق پیوسته و افزایش زمان تناوب در خاک نرم (Vs=130 m/s)',
    descEn: 'Rayleigh quotient vs. exact Euler-Bernoulli modes & soft-soil SSI lengthening',
    patch: {
      workbench: 'pushover_control_ssi',
      advancedSubLab: 'continuous_ssi',
      ssiVs_ms: 130,
      ssiFoundRadius_m: 6.0,
      ssiFixedPeriod_s: 0.45,
      ssiEffHeight_m: 18,
      ssiSoilZeta: 0.08,
      beamShapeId: 'exact_static',
    },
  },
];

// ============================================================================
// 9. GUIDED STUDENT MASTERY CHALLENGES (AUTO-VERIFIED)
// ============================================================================

export interface MasteryChallenge {
  id: string;
  chapter: string;
  workbench: ChopraWorkbenchId;
  titleFa: string;
  titleEn: string;
  goalFa: string;
  goalEn: string;
  hintFa: string;
  hintEn: string;
  check: (ctx: {
    state: ChopraStudioState;
    sdof: SdofFreeHarmonicResult;
    pulse: PulseNumericalResult;
    eq: EarthquakeSpectraResult;
    inel: InelasticSdofResult;
    modal: MdofModalResult;
    rha: MdofRhaRsaResult;
    control: ControlComparisonResult;
    ssi: ContinuousAndSsiResult;
  }) => { passed: boolean; metricFa: string; metricEn: string };
}

export const CHOPRA_MASTERY_CHALLENGES: MasteryChallenge[] = [
  {
    id: 'ch_resonance_control',
    chapter: 'Ch. 3',
    workbench: 'sdof_free_harmonic',
    titleFa: 'مهار تشدید هارمونیک با میرایی',
    titleEn: 'Tame Harmonic Resonance with Damping',
    goalFa: 'در حالت تشدید (0.95 ≤ β ≤ 1.05)، میرایی ζ را طوری تنظیم کنید که ضریب بزرگ‌نمایی Rd ≤ 3.5 شود.',
    goalEn: 'At resonance (0.95 ≤ β ≤ 1.05), adjust damping ζ so dynamic magnification Rd ≤ 3.5.',
    hintFa: 'در تشدید Rd ≈ 1/(2ζ) است؛ بنابراین ζ ≥ 0.15 نیاز دارید.',
    hintEn: 'At resonance Rd ≈ 1/(2ζ), so try ζ ≥ 0.15.',
    check: ({ state, sdof }) => {
      const atRes = state.harmonicBeta >= 0.95 && state.harmonicBeta <= 1.05;
      const passed = atRes && sdof.Rd <= 3.5;
      return {
        passed,
        metricFa: `β = ${state.harmonicBeta.toFixed(2)} | Rd = ${sdof.Rd.toFixed(2)}`,
        metricEn: `β = ${state.harmonicBeta.toFixed(2)} | Rd = ${sdof.Rd.toFixed(2)}`,
      };
    },
  },
  {
    id: 'ch_central_diff_stability',
    chapter: 'Ch. 5',
    workbench: 'sdof_pulse_num',
    titleFa: 'پایداری عددی تفاضل مرکزی',
    titleEn: 'Central Difference Numerical Stability',
    goalFa: 'روش تفاضل مرکزی را انتخاب کنید و Δt را طوری تنظیم کنید که حل پایدار و خطای پیک کمتر از ۳٪ باشد.',
    goalEn: 'Select Central Difference and tune Δt so the solution is stable with < 3% peak error.',
    hintFa: 'شرط پایداری Δt/Tn < 1/π ≈ 0.318 است؛ برای دقت بالا Δt ≤ Tn/15 انتخاب کنید.',
    hintEn: 'Stability requires Δt/Tn < 1/π ≈ 0.318; for <3% error use Δt ≤ Tn/15.',
    check: ({ state, pulse }) => {
      const passed =
        state.numMethod === 'central_diff' && pulse.isNumericallyStable && pulse.maxErrorPct < 3.0;
      return {
        passed,
        metricFa: `Δt/Tn = ${pulse.dtOverTn.toFixed(3)} | خطا = ${pulse.maxErrorPct.toFixed(1)}%`,
        metricEn: `Δt/Tn = ${pulse.dtOverTn.toFixed(3)} | Err = ${pulse.maxErrorPct.toFixed(1)}%`,
      };
    },
  },
  {
    id: 'ch_inelastic_ductility',
    chapter: 'Ch. 7',
    workbench: 'inelastic_sdof',
    titleFa: 'کنترل شکل‌پذیری غیرالاستیک (μ ≤ 4)',
    titleEn: 'Control Inelastic Ductility Demand (μ ≤ 4)',
    goalFa: 'برای سازه غیرالاستیک (Ry ≥ 2.5)، پارامترها را طوری تنظیم کنید که تقاضای شکل‌پذیری بین 2.0 تا 4.0 بماند.',
    goalEn: 'With yield reduction Ry ≥ 2.5, achieve a controlled ductility demand 2.0 ≤ μ ≤ 4.0.',
    hintFa: 'با تنظیم Ry حدود 3 تا 4 و زمان تناوب مناسب Tn در ناحیه تغییرمکان برابر، μ ≈ Ry می‌شود.',
    hintEn: 'Set Ry around 3–4 and Tn in the equal-displacement range so μ ≈ Ry.',
    check: ({ state, inel }) => {
      const passed = state.inelasticRy >= 2.5 && inel.ductilityMu >= 2.0 && inel.ductilityMu <= 4.0;
      return {
        passed,
        metricFa: `Ry = ${state.inelasticRy.toFixed(1)} | μ = ${inel.ductilityMu.toFixed(2)}`,
        metricEn: `Ry = ${state.inelasticRy.toFixed(1)} | μ = ${inel.ductilityMu.toFixed(2)}`,
      };
    },
  },
  {
    id: 'ch_modal_mass_90',
    chapter: 'Ch. 13',
    workbench: 'mdof_modal',
    titleFa: 'شرط مشارکت جرمی ۹۰٪ آیین‌نامه ۲۸۰۰',
    titleEn: 'ASCE 7 / Std 2800 90% Modal Mass Rule',
    goalFa: 'مدل حداقل ۵ طبقه بسازید و تعداد مودهای فعال را طوری انتخاب کنید که مجموع جرم مؤثر ≥ 90% باشد.',
    goalEn: 'Build a ≥5-story structure and include enough modes so cumulative effective mass ≥ 90%.',
    hintFa: 'در جدول مودال، تعداد مودهای فعال (Active Modes) را افزایش دهید تا مجموع جرم از ۹۰٪ عبور کند.',
    hintEn: 'Increase Active Modes until cumulative modal mass participation exceeds 90%.',
    check: ({ state, modal }) => {
      const inc = Math.max(1, Math.min(modal.nDof, state.activeModeCount));
      const cum = modal.modes[inc - 1]?.cumMassPct ?? 0;
      const passed = state.stories.length >= 5 && cum >= 90;
      return {
        passed,
        metricFa: `${state.stories.length} طبقه | ${inc} مود: ${cum.toFixed(1)}%`,
        metricEn: `${state.stories.length}F | ${inc} modes: ${cum.toFixed(1)}%`,
      };
    },
  },
  {
    id: 'ch_drift_limit_2pct',
    chapter: 'Ch. 12–13',
    workbench: 'mdof_rha_rsa',
    titleFa: 'اصلاح دریفت طبقات زیر ۲٪ در تاریخچه زمانی',
    titleEn: 'Keep Peak Interstory Drift Below 2.0%',
    goalFa: 'برای ساختمان چندطبقه (≥4 طبقه) تحت PGA ≥ 0.35g، سختی طبقات را طوری طراحی کنید که حداکثر دریفت < 2.0% شود.',
    goalEn: 'For a ≥4-story building at PGA ≥ 0.35g, size story stiffnesses so max drift < 2.0%.',
    hintFa: 'طبقه بحرانی را در جدول دریفت پیدا کنید و سختی k آن طبقه (و طبقات پایین‌تر) را افزایش دهید.',
    hintEn: 'Locate the critical drift story and increase k_i for that story and below.',
    check: ({ state, rha }) => {
      const passed =
        state.stories.length >= 4 && state.eqScalePga_g >= 0.35 && rha.maxDriftRatioPct < 2.0;
      return {
        passed,
        metricFa: `Max Drift = ${rha.maxDriftRatioPct.toFixed(2)}% (طبقه ${rha.criticalDriftStory})`,
        metricEn: `Max Drift = ${rha.maxDriftRatioPct.toFixed(2)}% (Story ${rha.criticalDriftStory})`,
      };
    },
  },
  {
    id: 'ch_base_isolation_60pct',
    chapter: 'Ch. 20',
    workbench: 'pushover_control_ssi',
    titleFa: 'طراحی جداساز پایه با کاهش برش ≥ ۶۰٪',
    titleEn: 'Design Base Isolation for ≥ 60% Shear Cut',
    goalFa: 'در آزمایشگاه مقایسه کنترل لرزه‌ای، T_iso و ζ_iso را طوری تنظیم کنید که برش پایه حداقل ۶۰٪ کاهش یابد.',
    goalEn: 'In the Seismic Control A/B lab, tune T_iso & ζ_iso to reduce Base Shear by ≥ 60%.',
    hintFa: 'افزایش زمان تناوب جداساز به T_iso ≈ 2.8–3.5s و میرایی ζ_iso ≈ 15–20% برش پایه را به شدت کاهش می‌دهد.',
    hintEn: 'Increase isolator period T_iso ≈ 2.8–3.5s and damping ζ_iso ≈ 15–20%.',
    check: ({ control }) => {
      const passed = control.isolated.shearRedPct >= 60;
      return {
        passed,
        metricFa: `کاهش برش جداساز: ${control.isolated.shearRedPct.toFixed(1)}%`,
        metricEn: `Iso Shear Cut: ${control.isolated.shearRedPct.toFixed(1)}%`,
      };
    },
  },
  {
    id: 'ch_ssi_period_lengthening',
    chapter: 'Ch. 23',
    workbench: 'pushover_control_ssi',
    titleFa: 'مشاهده افزایش زمان تناوب SSI روی خاک نرم',
    titleEn: 'Observe Soft-Soil SSI Period Lengthening',
    goalFa: 'در آزمایشگاه SSI، شرایط خاک نرم را طوری تنظیم کنید که نسبت افزایش زمان تناوب T̃/T ≥ 1.20 شود.',
    goalEn: 'In the SSI lab, configure soft-soil conditions so period lengthening T̃/T ≥ 1.20.',
    hintFa: 'سرعت موج برشی Vs را به زیر ۱۵۰ m/s کاهش دهید و سازه صلب‌تر (T کوچک‌تر) انتخاب کنید.',
    hintEn: 'Lower shear wave velocity Vs below 150 m/s with a stiffer fixed-base period T.',
    check: ({ ssi }) => {
      const passed = ssi.periodLengtheningRatio >= 1.2;
      return {
        passed,
        metricFa: `T̃ / T = ${ssi.periodLengtheningRatio.toFixed(3)} | ζ̃ = ${(ssi.effectiveSystemZeta * 100).toFixed(1)}%`,
        metricEn: `T̃ / T = ${ssi.periodLengtheningRatio.toFixed(3)} | ζ̃ = ${(ssi.effectiveSystemZeta * 100).toFixed(1)}%`,
      };
    },
  },
];

// ============================================================================
// 10. PERSISTENCE, JSON VALIDATION, CSV & HTML ENGINEERING REPORT
// ============================================================================

const CHOPRA_STORAGE_KEY = 'civil_uni_chopra_studio_v1';

export function saveChopraDraft(state: ChopraStudioState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CHOPRA_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore quota errors
  }
}

export function loadChopraDraft(): ChopraStudioState | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CHOPRA_STORAGE_KEY);
    if (!raw) return null;
    const parsed = parseAndValidateChopraJson(raw);
    return parsed.ok ? parsed.state : null;
  } catch {
    return null;
  }
}

export function clearChopraDraft(): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(CHOPRA_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function parseAndValidateChopraJson(
  rawJson: string
): { ok: true; state: ChopraStudioState } | { ok: false; errorFa: string; errorEn: string } {
  try {
    const obj = JSON.parse(rawJson);
    if (!obj || typeof obj !== 'object') {
      return { ok: false, errorFa: 'ساختار فایل JSON نامعتبر است.', errorEn: 'Invalid JSON object.' };
    }
    const merged: ChopraStudioState = { ...DEFAULT_CHOPRA_STATE, ...obj };
    if (!Array.isArray(merged.stories) || merged.stories.length < 1 || merged.stories.length > 10) {
      return {
        ok: false,
        errorFa: 'تعداد طبقات ساختمان باید بین ۱ تا ۱۰ طبقه باشد.',
        errorEn: 'Building stories must be between 1 and 10.',
      };
    }
    merged.stories = merged.stories.map((s, idx) => ({
      id: idx + 1,
      mass_ton: Math.max(1, Number(s.mass_ton) || 100),
      stiffness_kNm: Math.max(10, Number(s.stiffness_kNm) || 25000),
      height_m: Math.max(1.5, Math.min(12, Number(s.height_m) || 3.4)),
      yieldShear_kN: Math.max(50, Number(s.yieldShear_kN) || 600),
    }));
    merged.activeModeCount = Math.max(1, Math.min(merged.stories.length + 2, Number(merged.activeModeCount) || merged.stories.length));
    return { ok: true, state: merged };
  } catch {
    return { ok: false, errorFa: 'خطا در خواندن متن JSON.', errorEn: 'Failed to parse JSON syntax.' };
  }
}

export function buildModalTableCsv(modal: MdofModalResult): string {
  const header = 'Mode,Period_s,Freq_Hz,Omega_rad_s,Gamma_n,EffMass_ton,EffMass_pct,CumMass_pct,Zeta_pct';
  const rows = modal.modes.map((m) =>
    [
      m.mode,
      m.period_s.toFixed(4),
      m.freq_Hz.toFixed(4),
      m.omega.toFixed(4),
      m.gamma.toFixed(4),
      m.effMass_ton.toFixed(2),
      m.effMassPct.toFixed(2),
      m.cumMassPct.toFixed(2),
      (m.zeta * 100).toFixed(2),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function buildRhaRsaComparisonCsv(rha: MdofRhaRsaResult): string {
  const header =
    'DOF,Level,RHA_Disp_mm,CQC_Disp_mm,SRSS_Disp_mm,RHA_Drift_pct,CQC_Drift_pct,RHA_Shear_kN,CQC_Shear_kN,SRSS_Shear_kN,ABSSUM_Shear_kN,RHA_Accel_g';
  const rows = rha.envelope.map((r) =>
    [
      r.dofIndex + 1,
      `"${r.labelEn}"`,
      r.rhaDisp_mm.toFixed(2),
      r.cqcDisp_mm.toFixed(2),
      r.srssDisp_mm.toFixed(2),
      r.rhaDriftPct.toFixed(3),
      r.cqcDriftPct.toFixed(3),
      r.rhaShear_kN.toFixed(1),
      r.cqcShear_kN.toFixed(1),
      r.srssShear_kN.toFixed(1),
      r.abssumShear_kN.toFixed(1),
      r.rhaAccel_g.toFixed(3),
    ].join(',')
  );
  return [header, ...rows].join('\n');
}

export function generateChopraReportHtml(
  state: ChopraStudioState,
  sdof: SdofFreeHarmonicResult,
  modal: MdofModalResult,
  rha: MdofRhaRsaResult,
  inel: InelasticSdofResult,
  isRtl: boolean
): string {
  const dir = isRtl ? 'rtl' : 'ltr';
  const title = isRtl
    ? 'گزارش جامع تحلیل دینامیک سازه‌ها (چوپرا) — دانشکده عمران'
    : 'Comprehensive Chopra Structural Dynamics Report — Civil Engineering University';

  const modalRows = modal.modes
    .map(
      (m) => `<tr>
      <td>${m.mode}</td>
      <td>${m.period_s.toFixed(3)}</td>
      <td>${m.freq_Hz.toFixed(3)}</td>
      <td>${m.omega.toFixed(2)}</td>
      <td>${m.gamma.toFixed(3)}</td>
      <td>${m.effMassPct.toFixed(1)}%</td>
      <td>${m.cumMassPct.toFixed(1)}%</td>
      <td>${(m.zeta * 100).toFixed(2)}%</td>
    </tr>`
    )
    .join('');

  const envRows = rha.envelope
    .map(
      (r) => `<tr>
      <td>${isRtl ? r.labelFa : r.labelEn}</td>
      <td>${r.rhaDisp_mm.toFixed(1)}</td>
      <td>${r.cqcDisp_mm.toFixed(1)}</td>
      <td>${r.rhaDriftPct.toFixed(2)}%</td>
      <td>${r.rhaShear_kN.toFixed(1)}</td>
      <td>${r.cqcShear_kN.toFixed(1)}</td>
      <td>${r.srssShear_kN.toFixed(1)}</td>
      <td>${r.abssumShear_kN.toFixed(1)}</td>
    </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="${isRtl ? 'fa' : 'en'}" dir="${dir}">
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  body { font-family: Tahoma, system-ui, sans-serif; color: #1A242D; background: #fff; margin: 28px; line-height: 1.65; }
  h1 { color: #173B59; border-bottom: 2px solid #007AFF; padding-bottom: 8px; font-size: 20px; }
  h2 { color: #173B59; margin-top: 22px; font-size: 15px; }
  .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 14px 0; }
  .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; background: #f8fafc; }
  .kpi .lbl { font-size: 11px; color: #64748b; }
  .kpi .val { font-size: 16px; font-weight: 700; color: #0f273b; font-family: monospace; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
  th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: center; font-family: monospace; }
  th { background: #173B59; color: #fff; font-family: inherit; }
  footer { margin-top: 26px; font-size: 11px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 8px; }
</style>
</head>
<body>
  <h1>${title}</h1>
  <div class="kpi-grid">
    <div class="kpi"><div class="lbl">${isRtl ? 'دوره تناوب اصلی T₁' : 'Fundamental Period T₁'}</div><div class="val">${modal.modes[0].period_s.toFixed(3)} s</div></div>
    <div class="kpi"><div class="lbl">${isRtl ? 'بیشینه برش پایه RHA' : 'Peak Base Shear (RHA)'}</div><div class="val">${rha.peakBaseShearRha_kN.toFixed(1)} kN</div></div>
    <div class="kpi"><div class="lbl">${isRtl ? 'حداکثر دریفت طبقه' : 'Max Interstory Drift'}</div><div class="val">${rha.maxDriftRatioPct.toFixed(2)} %</div></div>
    <div class="kpi"><div class="lbl">${isRtl ? 'شکل‌پذیری SDOF (فصل ۷)' : 'SDOF Ductility μ (Ch.7)'}</div><div class="val">${inel.ductilityMu.toFixed(2)}</div></div>
  </div>
  <h2>${isRtl ? '۱. خلاصه سیستم SDOF (فصول ۱–۳)' : '1. SDOF Summary (Ch. 1–3)'}</h2>
  <p>m = ${state.sdofMass_ton} ton | k = ${state.sdofStiff_kNm.toFixed(1)} kN/m | ζ = ${(state.sdofZeta * 100).toFixed(1)}% | Tₙ = ${sdof.Tn.toFixed(3)} s | R_d(β=${state.harmonicBeta.toFixed(2)}) = ${sdof.Rd.toFixed(2)} | φ = ${sdof.phaseDeg.toFixed(1)}°</p>
  <h2>${isRtl ? '۲. جدول مشخصات مودال ساختمان MDOF (فصول ۱۰–۱۱)' : '2. MDOF Modal Properties (Ch. 10–11)'}</h2>
  <table>
    <thead><tr><th>Mode</th><th>T (s)</th><th>f (Hz)</th><th>ω (rad/s)</th><th>Γₙ</th><th>Mₙ* (%)</th><th>Cum (%)</th><th>ζₙ (%)</th></tr></thead>
    <tbody>${modalRows}</tbody>
  </table>
  <p>${isRtl ? 'خطای تعامد مودال' : 'Modal orthogonality error'}: ${modal.orthogonalityError.toExponential(2)} | ${isRtl ? 'مانده مقدار ویژه' : 'Eigenvalue residual'}: ${modal.eigenResidual.toExponential(2)}</p>
  <h2>${isRtl ? '۳. مقایسه پوشش پاسخ تاریخچه زمانی (RHA) و طیفی (RSA)' : '3. RHA vs. RSA Envelope Comparison'} (${isRtl ? rha.record.nameFa : rha.record.nameEn}, PGA=${rha.record.pga_g.toFixed(2)}g)</h2>
  <table>
    <thead><tr><th>${isRtl ? 'تراز' : 'Level'}</th><th>u_RHA (mm)</th><th>u_CQC (mm)</th><th>Drift RHA</th><th>V_RHA (kN)</th><th>V_CQC (kN)</th><th>V_SRSS (kN)</th><th>V_ABS (kN)</th></tr></thead>
    <tbody>${envRows}</tbody>
  </table>
  <footer>${isRtl ? 'تولید شده توسط استودیوی جامع دینامیک سازه‌های چوپرا — دانشکده عمران (مرتضی عبدی)' : 'Generated by Chopra Structural Dynamics Studio — Civil Engineering University'}</footer>
</body>
</html>`;
}
