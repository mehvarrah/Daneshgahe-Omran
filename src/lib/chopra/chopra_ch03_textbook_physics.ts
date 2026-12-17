/**
 * Pure Physics & Mathematical Kernel for Chopra Chapter 3:
 * "Response to Harmonic and Periodic Excitations" (6th Ed., §§3.1–3.13 + App. 3)
 *
 * Zero React/DOM dependencies — 100% deterministic & unit-tested via node:test.
 * All units follow SI conventions (m, s, kg, N, N/m, N·s/m, rad/s, J, W).
 */

export interface HarmonicResponseMetrics {
  /** Frequency ratio r = ω / ω_n */
  r: number;
  /** Damping ratio ζ */
  zeta: number;
  /** Displacement Dynamic Magnification Factor R_d = U / u_st */
  Rd: number;
  /** Velocity response factor R_v = r * R_d */
  Rv: number;
  /** Acceleration response factor R_a = r^2 * R_d */
  Ra: number;
  /** Exact 4-quadrant phase lag φ ∈ [0, π] in radians using atan2(2ζr, 1 - r²) */
  phaseRad: number;
  /** Phase lag φ in degrees [0, 180] */
  phaseDeg: number;
  /** Force transmissibility T_F = F_T0 / F_0 (equals absolute displacement & accel transmissibility) */
  transmissibilityF: number;
  /** Relative displacement transmissibility under base motion: U / u_g0 = r² R_d */
  transmissibilityRel: number;
  /** Rotating eccentric mass dimensionless response: U / (m_e e / m) = r² R_d */
  unbalanceFactor: number;
}

/**
 * Exact steady-state harmonic response factors and 4-quadrant phase lag φ ∈ [0, π].
 * Never uses naive Math.atan() which wraps into (-π/2, π/2) for r > 1.
 */
export function computeHarmonicMetrics(r: number, zeta: number): HarmonicResponseMetrics {
  const safeR = Math.max(0, r);
  const safeZeta = Math.max(0, zeta);
  const oneMinusR2 = 1 - safeR * safeR;
  const twoZetaR = 2 * safeZeta * safeR;
  const denom = Math.hypot(oneMinusR2, twoZetaR);

  const Rd = denom < 1e-12 ? Number.POSITIVE_INFINITY : 1 / denom;
  const Rv = Number.isFinite(Rd) ? safeR * Rd : Number.POSITIVE_INFINITY;
  const Ra = Number.isFinite(Rd) ? safeR * safeR * Rd : Number.POSITIVE_INFINITY;

  let phaseRad: number;
  if (safeZeta === 0) {
    if (safeR < 1) phaseRad = 0;
    else if (safeR > 1) phaseRad = Math.PI;
    else phaseRad = Math.PI / 2;
  } else {
    phaseRad = Math.atan2(twoZetaR, oneMinusR2);
    if (phaseRad < 0) phaseRad += Math.PI;
  }

  const numerT = Math.hypot(1, twoZetaR);
  const transmissibilityF = denom < 1e-12 ? Number.POSITIVE_INFINITY : numerT / denom;

  return {
    r: safeR,
    zeta: safeZeta,
    Rd,
    Rv,
    Ra,
    phaseRad,
    phaseDeg: (phaseRad * 180) / Math.PI,
    transmissibilityF,
    transmissibilityRel: Ra,
    unbalanceFactor: Ra,
  };
}

/**
 * Exact peak displacement resonance frequency ratio and maximum R_d for viscous damping.
 * Exists for ζ < 1/√2 ≈ 0.7071; for ζ ≥ 1/√2 the curve decreases monotonically from R_d(0)=1.
 */
export function computeResonancePeak(zeta: number): {
  hasPeak: boolean;
  rPeak: number;
  RdMax: number;
  RdAtR1: number;
} {
  const safeZeta = Math.max(0, zeta);
  const RdAtR1 = safeZeta === 0 ? Number.POSITIVE_INFINITY : 1 / (2 * safeZeta);
  if (safeZeta === 0) {
    return {
      hasPeak: true,
      rPeak: 1,
      RdMax: Number.POSITIVE_INFINITY,
      RdAtR1,
    };
  }
  if (safeZeta >= Math.SQRT1_2) {
    return {
      hasPeak: false,
      rPeak: 0,
      RdMax: 1,
      RdAtR1,
    };
  }
  const rPeak = Math.sqrt(1 - 2 * safeZeta * safeZeta);
  const RdMax = 1 / (2 * safeZeta * Math.sqrt(1 - safeZeta * safeZeta));
  return { hasPeak: true, rPeak, RdMax, RdAtR1 };
}

export interface HarmonicTimeSample {
  t: number;
  /** Normalized forcing sin(ωt) */
  forceNorm: number;
  /** Total normalized displacement u(t) / u_st */
  uTotal: number;
  /** Steady-state normalized displacement u_p(t) / u_st */
  uSteady: number;
  /** Transient normalized displacement u_c(t) / u_st */
  uTransient: number;
}

/**
 * Closed-form exact total, steady-state, and transient response of an SDOF system
 * starting from rest u(0) = 0, u̇(0) = 0 under p(t) = F_0 sin(ωt), normalized by u_st = F_0 / k.
 *
 * Includes exact L'Hôpital resonant growth for undamped r = 1:
 *   u(t) / u_st = (1/2) [sin(ω_n t) - ω_n t cos(ω_n t)]
 */
export function simulateHarmonicTimeHistory(params: {
  omegaN: number;
  r: number;
  zeta: number;
  duration: number;
  steps: number;
}): HarmonicTimeSample[] {
  const { omegaN, r, zeta, duration, steps } = params;
  const safeSteps = Math.max(8, Math.floor(steps));
  const safeZeta = Math.max(0, Math.min(0.98, zeta));
  const omega = r * omegaN;
  const samples: HarmonicTimeSample[] = [];

  const isUndampedResonance = safeZeta < 1e-6 && Math.abs(r - 1) < 1e-4;

  // Steady-state sine/cosine coefficients: u_p / u_st = C cos(ωt) + D sin(ωt)
  const oneMinusR2 = 1 - r * r;
  const twoZetaR = 2 * safeZeta * r;
  const denom2 = oneMinusR2 * oneMinusR2 + twoZetaR * twoZetaR;
  const C = isUndampedResonance ? 0 : -twoZetaR / denom2;
  const D = isUndampedResonance ? 0 : oneMinusR2 / denom2;

  // Enforce zero initial conditions: u(0) = A + C = 0 => A = -C
  // u̇(0) = -ζω_n A + ω_D B + ω D = 0 => B = (ζω_n A - ω D) / ω_D
  const omegaD = omegaN * Math.sqrt(Math.max(1e-9, 1 - safeZeta * safeZeta));
  const A = -C;
  const B = isUndampedResonance ? 0 : (safeZeta * omegaN * A - omega * D) / omegaD;

  for (let i = 0; i <= safeSteps; i++) {
    const t = (i / safeSteps) * duration;
    const forceNorm = Math.sin(omega * t);

    if (isUndampedResonance) {
      const wnT = omegaN * t;
      const uTotal = 0.5 * (Math.sin(wnT) - wnT * Math.cos(wnT));
      samples.push({
        t,
        forceNorm,
        uTotal,
        uSteady: uTotal,
        uTransient: 0,
      });
    } else {
      const uSteady = C * Math.cos(omega * t) + D * Math.sin(omega * t);
      const decay = Math.exp(-safeZeta * omegaN * t);
      const uTransient = decay * (A * Math.cos(omegaD * t) + B * Math.sin(omegaD * t));
      samples.push({
        t,
        forceNorm,
        uTotal: uSteady + uTransient,
        uSteady,
        uTransient,
      });
    }
  }
  return samples;
}

/**
 * Rotating eccentric-mass vibration generator force and steady-state amplitude.
 * F_0 = m_e * e * ω²
 */
export function computeVibrationGenerator(params: {
  totalMassKg: number;
  eccentricMassKg: number;
  eccentricityM: number;
  stiffnessNm: number;
  zeta: number;
  omegaRadS: number;
}): {
  omegaN: number;
  r: number;
  forceAmplitudeN: number;
  dispAmplitudeM: number;
  phaseDeg: number;
  dimensionlessAmp: number;
} {
  const { totalMassKg, eccentricMassKg, eccentricityM, stiffnessNm, zeta, omegaRadS } = params;
  const omegaN = Math.sqrt(stiffnessNm / totalMassKg);
  const r = omegaRadS / omegaN;
  const metrics = computeHarmonicMetrics(r, zeta);
  const forceAmplitudeN = eccentricMassKg * eccentricityM * omegaRadS * omegaRadS;
  const dispAmplitudeM =
    Number.isFinite(metrics.Rd)
      ? (eccentricMassKg * eccentricityM * metrics.unbalanceFactor) / totalMassKg
      : Number.POSITIVE_INFINITY;
  return {
    omegaN,
    r,
    forceAmplitudeN,
    dispAmplitudeM,
    phaseDeg: metrics.phaseDeg,
    dimensionlessAmp: metrics.unbalanceFactor,
  };
}

/**
 * Exact half-power frequencies (where R_d = R_d,max / √2) and Half-Power Bandwidth
 * damping estimate ζ_hp = (ω_b - ω_a) / (2 ω_n) (valid for small damping ζ ≲ 0.15).
 */
export function computeHalfPowerBandwidth(omegaN: number, zeta: number): {
  rA: number;
  rB: number;
  omegaA: number;
  omegaB: number;
  RdPeak: number;
  RdHalfPower: number;
  zetaEstimatedApprox: number;
  relativeErrorPct: number;
} {
  const safeZeta = Math.max(0.002, Math.min(0.35, zeta));
  const peak = computeResonancePeak(safeZeta);
  const RdHalfPower = peak.RdMax * Math.SQRT1_2;
  // Exact roots of (1 - r²)² + (2ζr)² = 2 / RdMax² = 8 ζ² (1 - ζ²)
  // => (r² - (1 - 2ζ²))² = 4 ζ² (1 - ζ²)
  const center = 1 - 2 * safeZeta * safeZeta;
  const delta = 2 * safeZeta * Math.sqrt(1 - safeZeta * safeZeta);
  const rA = Math.sqrt(Math.max(0, center - delta));
  const rB = Math.sqrt(center + delta);
  const omegaA = rA * omegaN;
  const omegaB = rB * omegaN;
  const zetaEstimatedApprox = (rB - rA) / 2;
  const relativeErrorPct = ((zetaEstimatedApprox - safeZeta) / safeZeta) * 100;

  return {
    rA,
    rB,
    omegaA,
    omegaB,
    RdPeak: peak.RdMax,
    RdHalfPower,
    zetaEstimatedApprox,
    relativeErrorPct,
  };
}

/**
 * Viscous energy dissipated per harmonic steady-state cycle and equivalent viscous damping.
 * P_d(t) = c u̇(t)²,  ΔE = π c ω U² = 2π ζ k r U²,  E_So = 0.5 k U²,  ζ_eq = E_D / (4π E_So)
 */
export function computeViscousCycleEnergy(params: {
  k: number;
  c: number;
  omega: number;
  omegaN: number;
  amplitudeU: number;
}): {
  energyPerCycleJ: number;
  strainEnergyMaxJ: number;
  peakDampingPowerW: number;
  avgDampingPowerW: number;
  equivalentZetaAtResonance: number;
  equivalentZetaGeneral: number;
} {
  const { k, c, omega, omegaN, amplitudeU } = params;
  const energyPerCycleJ = Math.PI * c * omega * amplitudeU * amplitudeU;
  const strainEnergyMaxJ = 0.5 * k * amplitudeU * amplitudeU;
  const peakDampingPowerW = c * omega * omega * amplitudeU * amplitudeU;
  const avgDampingPowerW = 0.5 * peakDampingPowerW;
  const equivalentZetaAtResonance = energyPerCycleJ / (4 * Math.PI * strainEnergyMaxJ);
  const r = omega / omegaN;
  const equivalentZetaGeneral = r > 1e-9 ? equivalentZetaAtResonance / r : 0;

  return {
    energyPerCycleJ,
    strainEnergyMaxJ,
    peakDampingPowerW,
    avgDampingPowerW,
    equivalentZetaAtResonance,
    equivalentZetaGeneral,
  };
}

/**
 * Rate-independent (structural / hysteretic) damping response factor (Chopra §3.10):
 * R_d = 1 / √[(1 - r²)² + η²],  φ = atan2(η, 1 - r²)
 */
export function computeRateIndependentResponse(r: number, eta: number): {
  Rd: number;
  phaseDeg: number;
  energyPerCycleNormalized: number;
} {
  const safeR = Math.max(0, r);
  const safeEta = Math.max(0, eta);
  const denom = Math.hypot(1 - safeR * safeR, safeEta);
  const Rd = denom < 1e-12 ? Number.POSITIVE_INFINITY : 1 / denom;
  const phaseRad = Math.atan2(safeEta, 1 - safeR * safeR);
  return {
    Rd,
    phaseDeg: (phaseRad * 180) / Math.PI,
    // E_D / (k U²) = π η (frequency-independent!)
    energyPerCycleNormalized: Math.PI * safeEta,
  };
}

/**
 * Harmonic vibration with Coulomb dry friction (Chopra §3.11) — equivalent-energy
 * approximate steady-state response and exact unbounded resonance criterion:
 *   F_0 / F_friction > 4 / π ≈ 1.2732 => unbounded amplitude at r = 1!
 */
export function computeCoulombHarmonicApprox(params: {
  r: number;
  forceRatioFrictionToF0: number; // μN / F_0
  uStatic: number;
}): {
  coulombEnergyPerCycleFactor: number; // 4 μN U / (F_0 u_st)
  unboundedAtResonance: boolean;
  steadyStateAmplitude: number;
  equivalentZeta: number;
} {
  const { r, forceRatioFrictionToF0, uStatic } = params;
  const muNOverF0 = Math.max(0, forceRatioFrictionToF0);
  const term = (4 / Math.PI) * muNOverF0;
  // Unbounded at r = 1 whenever F_0 > (4/π) μN, i.e., term < 1
  const unboundedAtResonance = term < 1;

  if (term >= 1) {
    // Friction dominates or locks motion in approximate harmonic balance
    return {
      coulombEnergyPerCycleFactor: 0,
      unboundedAtResonance: false,
      steadyStateAmplitude: 0,
      equivalentZeta: Number.POSITIVE_INFINITY,
    };
  }

  const denom = Math.abs(1 - r * r);
  const steadyStateAmplitude =
    denom < 1e-9 ? Number.POSITIVE_INFINITY : (uStatic * Math.sqrt(1 - term * term)) / denom;

  // ζ_eq = 2 μN / (π k r U)
  const equivalentZeta =
    Number.isFinite(steadyStateAmplitude) && steadyStateAmplitude > 1e-12 && r > 1e-9
      ? (2 * muNOverF0 * uStatic) / (Math.PI * r * steadyStateAmplitude)
      : 0;

  return {
    coulombEnergyPerCycleFactor: Number.isFinite(steadyStateAmplitude)
      ? (4 * muNOverF0 * steadyStateAmplitude) / Math.max(1e-12, uStatic)
      : Number.POSITIVE_INFINITY,
    unboundedAtResonance,
    steadyStateAmplitude,
    equivalentZeta,
  };
}

/**
 * Numerical RK4 comparison of Viscous vs. Coulomb dry-friction SDOF systems
 * under identical harmonic excitation p(t) = F_0 sin(ωt).
 * Uses smooth tanh regularization only at microscopic velocity (|v| < 1e-3) to
 * maintain crisp dry-friction reversal without numerical chatter.
 */
export function simulateViscousVsCoulomb(params: {
  m: number;
  k: number;
  zeta: number;
  frictionForceN: number;
  F0: number;
  omega: number;
  duration: number;
  steps: number;
}): {
  t: number;
  uViscous: number;
  vViscous: number;
  fDampViscous: number;
  uCoulomb: number;
  vCoulomb: number;
  fDampCoulomb: number;
}[] {
  const { m, k, zeta, frictionForceN, F0, omega, duration, steps } = params;
  const omegaN = Math.sqrt(k / m);
  const c = 2 * zeta * m * omegaN;
  const dt = duration / Math.max(20, steps);
  const subSteps = 4;
  const h = dt / subSteps;

  let uv = 0;
  let vv = 0;
  let uc = 0;
  let vc = 0;
  const out = [];

  const signSmooth = (v: number) => Math.tanh(v / 0.002);

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    out.push({
      t,
      uViscous: uv,
      vViscous: vv,
      fDampViscous: c * vv,
      uCoulomb: uc,
      vCoulomb: vc,
      fDampCoulomb: frictionForceN * signSmooth(vc),
    });

    for (let s = 0; s < subSteps; s++) {
      const ts = t + s * h;
      // RK4 viscous
      const av = (tt: number, u: number, v: number) => (F0 * Math.sin(omega * tt) - c * v - k * u) / m;
      const k1u = vv;
      const k1v = av(ts, uv, vv);
      const k2u = vv + 0.5 * h * k1v;
      const k2v = av(ts + 0.5 * h, uv + 0.5 * h * k1u, vv + 0.5 * h * k1v);
      const k3u = vv + 0.5 * h * k2v;
      const k3v = av(ts + 0.5 * h, uv + 0.5 * h * k2u, vv + 0.5 * h * k2v);
      const k4u = vv + h * k3v;
      const k4v = av(ts + h, uv + h * k3u, vv + h * k3v);
      uv += (h / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
      vv += (h / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);

      // RK4 Coulomb
      const ac = (tt: number, u: number, v: number) =>
        (F0 * Math.sin(omega * tt) - frictionForceN * signSmooth(v) - k * u) / m;
      const c1u = vc;
      const c1v = ac(ts, uc, vc);
      const c2u = vc + 0.5 * h * c1v;
      const c2v = ac(ts + 0.5 * h, uc + 0.5 * h * c1u, vc + 0.5 * h * c1v);
      const c3u = vc + 0.5 * h * c2v;
      const c3v = ac(ts + 0.5 * h, uc + 0.5 * h * c2u, vc + 0.5 * h * c2v);
      const c4u = vc + h * c3v;
      const c4v = ac(ts + h, uc + h * c3u, vc + h * c3v);
      uc += (h / 6) * (c1u + 2 * c2u + 2 * c3u + c4u);
      vc += (h / 6) * (c1v + 2 * c2v + 2 * c3v + c4v);
    }
  }
  return out;
}

export type PeriodicWaveformKind = 'square' | 'triangle' | 'sawtooth' | 'rectified_pulse';

export interface FourierTerm {
  n: number;
  an: number;
  bn: number;
  amplitude: number;
  phaseRad: number;
}

/**
 * Analytical Fourier Series coefficients for canonical periodic excitations of amplitude P0:
 *   p(t) = a_0 / 2 + Σ_{n=1}^{N} [a_n cos(n ω_0 t) + b_n sin(n ω_0 t)]
 */
export function computeFourierSeries(
  kind: PeriodicWaveformKind,
  P0: number,
  maxHarmonic: number
): { a0: number; terms: FourierTerm[] } {
  const N = Math.max(1, Math.min(35, Math.floor(maxHarmonic)));
  let a0 = 0;
  const terms: FourierTerm[] = [];

  for (let n = 1; n <= N; n++) {
    let an = 0;
    let bn = 0;

    if (kind === 'square') {
      // Odd symmetric square wave: +P0 on (0, T/2), -P0 on (T/2, T)
      a0 = 0;
      bn = n % 2 === 1 ? (4 * P0) / (n * Math.PI) : 0;
    } else if (kind === 'triangle') {
      // Odd symmetric triangle wave peaking at +P0 at T/4 and -P0 at 3T/4
      a0 = 0;
      if (n % 2 === 1) {
        const sign = ((n - 1) / 2) % 2 === 0 ? 1 : -1;
        bn = (sign * 8 * P0) / (n * n * Math.PI * Math.PI);
      }
    } else if (kind === 'sawtooth') {
      // Ramp from 0 to P0 over (0, T): p(t) = P0 * (t/T)
      a0 = P0; // so a0/2 = P0/2
      bn = -P0 / (n * Math.PI);
    } else {
      // Asymmetric rectangular pulse: P0 on (0, T/2), 0 on (T/2, T)
      a0 = P0; // a0/2 = P0/2
      bn = n % 2 === 1 ? (2 * P0) / (n * Math.PI) : 0;
    }

    const amplitude = Math.hypot(an, bn);
    const phaseRad = Math.atan2(an, bn);
    terms.push({ n, an, bn, amplitude, phaseRad });
  }

  return { a0, terms };
}

/** Exact analytical target waveform value at phase θ = ω_0 t ∈ [0, 2π) */
export function evalExactPeriodicWave(kind: PeriodicWaveformKind, P0: number, theta: number): number {
  const twoPi = 2 * Math.PI;
  const phi = ((theta % twoPi) + twoPi) % twoPi;
  if (kind === 'square') {
    return phi < Math.PI ? P0 : -P0;
  }
  if (kind === 'triangle') {
    if (phi < Math.PI / 2) return P0 * (phi / (Math.PI / 2));
    if (phi < (3 * Math.PI) / 2) return P0 * (2 - phi / (Math.PI / 2));
    return P0 * (phi / (Math.PI / 2) - 4);
  }
  if (kind === 'sawtooth') {
    return P0 * (phi / twoPi);
  }
  return phi < Math.PI ? P0 : 0;
}

/**
 * Evaluate steady-state SDOF response to a periodic force via linear harmonic superposition:
 *   u(t) = (a_0 / 2k) + Σ_{n=1}^{N} (R_d(n r_1) / k) * [a_n cos(n ω_0 t - φ_n) + b_n sin(n ω_0 t - φ_n)]
 */
export function computePeriodicSDOFResponse(params: {
  kind: PeriodicWaveformKind;
  P0: number;
  k: number;
  zeta: number;
  r1: number; // Fundamental frequency ratio ω_0 / ω_n
  maxHarmonic: number;
  samples: number;
  cycles?: number;
}): {
  a0: number;
  harmonicResponses: {
    n: number;
    rn: number;
    forceAmp: number;
    Rd: number;
    phaseDeg: number;
    dispAmp: number;
  }[];
  waveform: {
    theta: number;
    forceExact: number;
    forceApprox: number;
    uTotal: number;
    uByHarmonic: number[];
  }[];
} {
  const { kind, P0, k, zeta, r1, maxHarmonic, samples, cycles = 2 } = params;
  const { a0, terms } = computeFourierSeries(kind, P0, maxHarmonic);
  const safeSamples = Math.max(32, Math.floor(samples));

  const harmonicMeta = terms.map((term) => {
    const rn = term.n * r1;
    const m = computeHarmonicMetrics(rn, zeta);
    const dispAmp = Number.isFinite(m.Rd) ? (term.amplitude / k) * m.Rd : 0;
    return {
      term,
      rn,
      Rd: Number.isFinite(m.Rd) ? m.Rd : 0,
      phaseRad: m.phaseRad,
      phaseDeg: m.phaseDeg,
      dispAmp,
    };
  });

  const waveform = [];
  for (let i = 0; i <= safeSamples; i++) {
    const theta = (i / safeSamples) * cycles * 2 * Math.PI;
    const forceExact = evalExactPeriodicWave(kind, P0, theta);
    let forceApprox = a0 / 2;
    let uTotal = a0 / (2 * k);
    const uByHarmonic: number[] = [];

    for (const h of harmonicMeta) {
      const nTheta = h.term.n * theta;
      forceApprox += h.term.an * Math.cos(nTheta) + h.term.bn * Math.sin(nTheta);
      const uH =
        (h.Rd / k) *
        (h.term.an * Math.cos(nTheta - h.phaseRad) + h.term.bn * Math.sin(nTheta - h.phaseRad));
      uByHarmonic.push(uH);
      uTotal += uH;
    }

    waveform.push({ theta, forceExact, forceApprox, uTotal, uByHarmonic });
  }

  return {
    a0,
    harmonicResponses: harmonicMeta.map((h) => ({
      n: h.term.n,
      rn: h.rn,
      forceAmp: h.term.amplitude,
      Rd: h.Rd,
      phaseDeg: h.phaseDeg,
      dispAmp: h.dispAmp,
    })),
    waveform,
  };
}
