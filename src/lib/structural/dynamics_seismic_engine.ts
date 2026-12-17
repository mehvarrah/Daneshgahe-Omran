/**
 * Phase 10 Structural Dynamics & Earthquake Analysis Engine (CE-200)
 * Covers:
 *  - Lab #15: MDOF 3-Story Shear Building Eigenvalue Modes, Modal Mass Participation, Rayleigh Damping & SRSS/CQC
 *  - Lab #16 & #17: SDOF Oscillator (m, k, c, zeta), Free/Harmonic Vibration, DAF Resonance Sweep & Duhamel Impulse
 *  - Lab #18 & #19: Newmark-Beta Direct Time-History Integration & Computed Elastic Response Spectra (Sd, Sv, Sa)
 *
 * Units (SI consistent with seismic_calculator.ts):
 *  - Mass m: tonnes (Mg = 10^3 kg)
 *  - Stiffness k: kN/m (= 10^3 N/m)  =>  k/m has exact units s^-2
 *  - Damping c: kN·s/m; Critical damping c_cr = 2*m*wn
 *  - Displacement u, Sd: mm; Velocity v, Sv: m/s (or mm/s); Acceleration a, Sa: m/s^2 or g (g = 9.81 m/s^2)
 *  - Period T: s; Angular frequency omega: rad/s; Cyclic frequency f: Hz
 */

export type NewmarkSchemeId = 'average_accel' | 'linear_accel';
export type GroundMotionPresetId = 'half_sine_pulse' | 'harmonic_sine' | 'synthetic_eq' | 'step_load';

const G_ACC = 9.81;

// ============================================================================
// MODULE A: SDOF Vibration, Harmonic DAF & Damping Comparison (Labs #16 & #17)
// ============================================================================

export interface SdofDynamicsInput {
  mass_t: number;
  stiffness_kNm: number;
  zetaRatio: number; // 0 .. 1.25
  u0_mm: number;
  v0_mps: number;
  forceAmp_kN: number;
  forceOmega_rads: number;
  impulse_kNs: number; // Duhamel instantaneous impulse check I0
}

export interface SdofTimePoint {
  t_s: number;
  uFree_mm: number;
  uZeroDamp_mm: number;
  uSteady_mm: number;
  uImpulse_mm: number;
}

export interface DafSweepPoint {
  beta: number;
  dafCurrent: number;
  daf0: number;
  daf2: number;
  daf5: number;
  daf20: number;
}

export interface SdofDynamicsResult {
  wn_rads: number;
  fn_Hz: number;
  Tn_s: number;
  wd_rads: number;
  cCritical_kNsm: number;
  cActual_kNsm: number;
  logDecrement: number;
  dampingRegime: 'undamped' | 'underdamped' | 'critical' | 'overdamped';
  betaRatio: number;
  uStatic_mm: number;
  dafHarmonic: number;
  phaseAngleDeg: number;
  uHarmonicAmp_mm: number;
  uImpulsePeak_mm: number;
  nearResonance: boolean;
  timeHistory: SdofTimePoint[];
  dafCurves: DafSweepPoint[];
}

function evalSdofFreeValue(
  u0_mm: number,
  v0_mms: number,
  wn: number,
  zeta: number,
  t: number
): number {
  if (zeta < 1e-6) {
    return u0_mm * Math.cos(wn * t) + (v0_mms / wn) * Math.sin(wn * t);
  }
  if (zeta < 0.999) {
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    const B = (v0_mms + zeta * wn * u0_mm) / wd;
    return Math.exp(-zeta * wn * t) * (u0_mm * Math.cos(wd * t) + B * Math.sin(wd * t));
  }
  if (zeta <= 1.001) {
    return Math.exp(-wn * t) * (u0_mm + (v0_mms + wn * u0_mm) * t);
  }
  const sq = wn * Math.sqrt(zeta * zeta - 1);
  const s1 = -zeta * wn + sq;
  const s2 = -zeta * wn - sq;
  const A1 = (v0_mms - s2 * u0_mm) / (s1 - s2);
  const A2 = u0_mm - A1;
  return A1 * Math.exp(s1 * t) + A2 * Math.exp(s2 * t);
}

export function evalDafFormula(beta: number, zeta: number): number {
  const t1 = 1 - beta * beta;
  const t2 = 2 * zeta * beta;
  const denom = Math.sqrt(t1 * t1 + t2 * t2);
  return denom > 1e-5 ? Math.min(25, 1 / denom) : 25;
}

export function solveSdofDynamicsDamping(raw: SdofDynamicsInput): SdofDynamicsResult {
  const m = Math.max(1, Math.min(5000, Number.isFinite(raw.mass_t) ? raw.mass_t : 45));
  const k = Math.max(50, Math.min(500000, Number.isFinite(raw.stiffness_kNm) ? raw.stiffness_kNm : 8000));
  const zeta = Math.max(0, Math.min(1.25, Number.isFinite(raw.zetaRatio) ? raw.zetaRatio : 0.05));
  const u0 = Math.max(-250, Math.min(250, Number.isFinite(raw.u0_mm) ? raw.u0_mm : 20));
  const v0 = Math.max(-5, Math.min(5, Number.isFinite(raw.v0_mps) ? raw.v0_mps : 0.15));
  const F0 = Math.max(0, Math.min(5000, Number.isFinite(raw.forceAmp_kN) ? raw.forceAmp_kN : 120));
  const omega = Math.max(0.1, Math.min(100, Number.isFinite(raw.forceOmega_rads) ? raw.forceOmega_rads : 11.0));
  const I0 = Math.max(0, Math.min(500, Number.isFinite(raw.impulse_kNs) ? raw.impulse_kNs : 15));

  const wn = Math.sqrt(k / m);
  const Tn = (2 * Math.PI) / wn;
  const fn = 1 / Tn;
  const cCritical = 2 * m * wn;
  const cActual = zeta * cCritical;
  const wd = zeta < 1 ? wn * Math.sqrt(1 - zeta * zeta) : 0;
  const logDecrement =
    zeta > 0 && zeta < 0.999 ? (2 * Math.PI * zeta) / Math.sqrt(1 - zeta * zeta) : 0;

  const dampingRegime: SdofDynamicsResult['dampingRegime'] =
    zeta < 1e-6 ? 'undamped' : zeta < 0.999 ? 'underdamped' : zeta <= 1.001 ? 'critical' : 'overdamped';

  const beta = omega / wn;
  const uStatic_mm = (F0 / k) * 1000;
  const dafHarmonic = evalDafFormula(beta, zeta);
  const phaseRad = Math.atan2(2 * zeta * beta, 1 - beta * beta);
  const phaseAngleDeg = (phaseRad * 180) / Math.PI;
  const uHarmonicAmp_mm = uStatic_mm * dafHarmonic;

  // Duhamel unit impulse velocity jump: v(0+) = I0 / m (m/s -> mm/s)
  const vImp_mms = (I0 / m) * 1000;
  let uImpulsePeak_mm: number;
  if (zeta < 0.999) {
    const rt = Math.sqrt(Math.max(1e-6, 1 - zeta * zeta));
    uImpulsePeak_mm = (vImp_mms / wn) * Math.exp((-zeta / rt) * Math.atan(rt / Math.max(1e-9, zeta)));
  } else if (zeta <= 1.001) {
    uImpulsePeak_mm = vImp_mms / (wn * Math.E);
  } else {
    // Exact overdamped peak: u'(t*) = 0 => t* = ln(r2/r1) / (r2 - r1)
    const sq = Math.sqrt(zeta * zeta - 1);
    const r1 = wn * (zeta - sq);
    const r2 = wn * (zeta + sq);
    const tStar = Math.log(r2 / r1) / (r2 - r1);
    uImpulsePeak_mm = evalSdofFreeValue(0, vImp_mms, wn, zeta, tStar);
  }

  const tMax = Math.max(1.5, Math.min(8, 5 * Tn));
  const nPts = 140;
  const timeHistory: SdofTimePoint[] = [];
  const v0_mms = v0 * 1000;
  for (let i = 0; i <= nPts; i++) {
    const t = (i / nPts) * tMax;
    const uFree = evalSdofFreeValue(u0, v0_mms, wn, zeta, t);
    const uZeroDamp = evalSdofFreeValue(u0, v0_mms, wn, 0, t);
    const uSteady = uHarmonicAmp_mm * Math.sin(omega * t - phaseRad);
    const uImp = evalSdofFreeValue(0, vImp_mms, wn, zeta, t);
    timeHistory.push({
      t_s: t,
      uFree_mm: uFree,
      uZeroDamp_mm: uZeroDamp,
      uSteady_mm: uSteady,
      uImpulse_mm: uImp,
    });
  }

  const dafCurves: DafSweepPoint[] = [];
  for (let i = 0; i <= 60; i++) {
    const b = 0.05 + (i / 60) * 2.45;
    dafCurves.push({
      beta: b,
      dafCurrent: evalDafFormula(b, zeta),
      daf0: evalDafFormula(b, 0),
      daf2: evalDafFormula(b, 0.02),
      daf5: evalDafFormula(b, 0.05),
      daf20: evalDafFormula(b, 0.2),
    });
  }

  return {
    wn_rads: wn,
    fn_Hz: fn,
    Tn_s: Tn,
    wd_rads: wd,
    cCritical_kNsm: cCritical,
    cActual_kNsm: cActual,
    logDecrement,
    dampingRegime,
    betaRatio: beta,
    uStatic_mm,
    dafHarmonic,
    phaseAngleDeg,
    uHarmonicAmp_mm,
    uImpulsePeak_mm: Number.isFinite(uImpulsePeak_mm) ? uImpulsePeak_mm : vImp_mms / wn,
    nearResonance: Math.abs(beta - 1) <= 0.18,
    timeHistory,
    dafCurves,
  };
}

// ============================================================================
// MODULE B: MDOF 3-Story Shear Building Modal, Rayleigh & SRSS/CQC (Lab #15)
// ============================================================================

export interface MdofModalInput {
  masses_t: [number, number, number]; // [m1, m2, m3] from bottom story 1 to roof 3
  stiffnesses_kNm: [number, number, number]; // [k1, k2, k3] story lateral stiffnesses
  zetaTarget12: number; // Target modal damping at Modes 1 & 2 (Rayleigh anchor)
  pga_g: number; // Design spectrum anchor
  Ts_s: number;
}

export interface MdofModeInfo {
  modeIndex: number;
  omega_rads: number;
  freq_Hz: number;
  period_s: number;
  shapeTopNorm: [number, number, number]; // [phi_1, phi_2, phi_3], top=1.0
  gammaFactor: number;
  effectiveMass_t: number;
  massParticipationPct: number;
  rayleighZetaPct: number;
  sa_g: number;
  modalTopDisp_mm: number;
  modalBaseShear_kN: number;
}

export interface MdofModalResult {
  totalMass_t: number;
  massMatrix: number[][];
  stiffnessMatrix: number[][];
  modes: MdofModeInfo[];
  cumulativeMassPct: number;
  rayleighAlpha_1s: number;
  rayleighBeta_s: number;
  rayleighCurve: { omega_rads: number; zetaPct: number }[];
  srssTopDisp_mm: number;
  cqcTopDisp_mm: number;
  absSumTopDisp_mm: number;
  srssBaseShear_kN: number;
  cqcBaseShear_kN: number;
  absSumBaseShear_kN: number;
  orthogonalityMaxErr: number;
}

function jacobiSymmetricEigen3x3(A_in: number[][]): {
  eigenvalues: number[];
  eigenvectors: number[][]; // columns are eigenvectors
} {
  const n = 3;
  const A = A_in.map((r) => [...r]);
  const V = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  for (let sweep = 0; sweep < 35; sweep++) {
    let p = 0;
    let q = 1;
    let maxOff = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.abs(A[i][j]) > maxOff) {
          maxOff = Math.abs(A[i][j]);
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-13) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    A[p][p] = app - t * apq;
    A[q][q] = aqq + t * apq;
    A[p][q] = 0;
    A[q][p] = 0;

    for (let r = 0; r < n; r++) {
      if (r !== p && r !== q) {
        const arp = A[r][p];
        const arq = A[r][q];
        A[r][p] = c * arp - s * arq;
        A[p][r] = A[r][p];
        A[r][q] = s * arp + c * arq;
        A[q][r] = A[r][q];
      }
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
  }

  return {
    eigenvalues: [A[0][0], A[1][1], A[2][2]],
    eigenvectors: V,
  };
}

export function evalEducationalSpectrumSa(T: number, pga_g: number, Ts_s: number): number {
  const T0 = 0.2 * Ts_s;
  const Bmax = 2.5;
  if (T <= 0) return pga_g;
  if (T < T0) return pga_g * (1 + (Bmax - 1) * (T / T0));
  if (T <= Ts_s) return pga_g * Bmax;
  const tail = Math.max(0.25, Math.pow(Ts_s / T, 1.0));
  return pga_g * Bmax * tail;
}

export function evalDerKiureghianRho(wi: number, wj: number, zi: number, zj: number): number {
  const r = Math.min(wi, wj) / Math.max(wi, wj);
  const num = 8 * Math.sqrt(zi * zj) * (zi + r * zj) * Math.pow(r, 1.5);
  const den =
    Math.pow(1 - r * r, 2) +
    4 * zi * zj * r * (1 + r * r) +
    4 * (zi * zi + zj * zj) * r * r;
  return den > 1e-12 ? Math.max(0, Math.min(1, num / den)) : r > 0.999 ? 1 : 0;
}

export function solveMdofShearBuildingModal(raw: MdofModalInput): MdofModalResult {
  const m1 = Math.max(5, Math.min(2000, Number.isFinite(raw.masses_t[0]) ? raw.masses_t[0] : 80));
  const m2 = Math.max(5, Math.min(2000, Number.isFinite(raw.masses_t[1]) ? raw.masses_t[1] : 80));
  const m3 = Math.max(5, Math.min(2000, Number.isFinite(raw.masses_t[2]) ? raw.masses_t[2] : 60));

  const k1 = Math.max(1000, Math.min(500000, Number.isFinite(raw.stiffnesses_kNm[0]) ? raw.stiffnesses_kNm[0] : 45000));
  const k2 = Math.max(1000, Math.min(500000, Number.isFinite(raw.stiffnesses_kNm[1]) ? raw.stiffnesses_kNm[1] : 36000));
  const k3 = Math.max(1000, Math.min(500000, Number.isFinite(raw.stiffnesses_kNm[2]) ? raw.stiffnesses_kNm[2] : 24000));

  const zetaTarget = Math.max(0.005, Math.min(0.25, Number.isFinite(raw.zetaTarget12) ? raw.zetaTarget12 : 0.05));
  const pga_g = Math.max(0.05, Math.min(1.0, Number.isFinite(raw.pga_g) ? raw.pga_g : 0.35));
  const Ts_s = Math.max(0.25, Math.min(1.2, Number.isFinite(raw.Ts_s) ? raw.Ts_s : 0.5));

  const masses = [m1, m2, m3];
  const totalMass_t = m1 + m2 + m3;

  const massMatrix = [
    [m1, 0, 0],
    [0, m2, 0],
    [0, 0, m3],
  ];

  const stiffnessMatrix = [
    [k1 + k2, -k2, 0],
    [-k2, k2 + k3, -k3],
    [0, -k3, k3],
  ];

  // Mass-normalize: K_tilde[i][j] = K[i][j] / sqrt(m_i * m_j)
  const kTilde = stiffnessMatrix.map((row, i) =>
    row.map((val, j) => val / Math.sqrt(masses[i] * masses[j]))
  );

  const { eigenvalues, eigenvectors } = jacobiSymmetricEigen3x3(kTilde);

  // Sort ascending eigenvalues omega^2
  const idxSorted = [0, 1, 2].sort((a, b) => eigenvalues[a] - eigenvalues[b]);
  const rawModes = idxSorted.map((colIdx) => {
    const lam = Math.max(1e-6, eigenvalues[colIdx]);
    const omega = Math.sqrt(lam);
    const phiUnscaled = [0, 1, 2].map((i) => eigenvectors[i][colIdx] / Math.sqrt(masses[i]));
    // Flip sign so roof (index 2) is positive
    const sign = phiUnscaled[2] >= 0 ? 1 : -1;
    const phiSigned = phiUnscaled.map((v) => v * sign);
    const roofVal = Math.abs(phiSigned[2]) > 1e-9 ? phiSigned[2] : 1;
    const shapeTopNorm: [number, number, number] = [
      phiSigned[0] / roofVal,
      phiSigned[1] / roofVal,
      phiSigned[2] / roofVal,
    ];
    return { omega, shapeTopNorm };
  });

  // Check M-orthogonality phi_i^T M phi_j / sqrt((phi_i^T M phi_i)(phi_j^T M phi_j))
  let orthogonalityMaxErr = 0;
  for (let a = 0; a < 3; a++) {
    for (let b = a + 1; b < 3; b++) {
      let num = 0;
      let na = 0;
      let nb = 0;
      for (let i = 0; i < 3; i++) {
        num += rawModes[a].shapeTopNorm[i] * masses[i] * rawModes[b].shapeTopNorm[i];
        na += rawModes[a].shapeTopNorm[i] * masses[i] * rawModes[a].shapeTopNorm[i];
        nb += rawModes[b].shapeTopNorm[i] * masses[i] * rawModes[b].shapeTopNorm[i];
      }
      orthogonalityMaxErr = Math.max(orthogonalityMaxErr, Math.abs(num / Math.sqrt(na * nb)));
    }
  }

  // Rayleigh damping coefficients matching zetaTarget at w1 and w2:
  const w1 = rawModes[0].omega;
  const w2 = rawModes[1].omega;
  const rayleighAlpha_1s = (2 * zetaTarget * w1 * w2) / (w1 + w2);
  const rayleighBeta_s = (2 * zetaTarget) / (w1 + w2);

  const modes: MdofModeInfo[] = rawModes.map((rm, idx) => {
    const phi = rm.shapeTopNorm;
    let L_n = 0;
    let M_n = 0;
    for (let i = 0; i < 3; i++) {
      L_n += masses[i] * phi[i];
      M_n += masses[i] * phi[i] * phi[i];
    }
    const gammaFactor = L_n / M_n;
    const effectiveMass_t = (L_n * L_n) / M_n;
    const massParticipationPct = (effectiveMass_t / totalMass_t) * 100;
    const period_s = (2 * Math.PI) / rm.omega;
    const freq_Hz = 1 / period_s;
    const rayleighZetaPct = 0.5 * (rayleighAlpha_1s / rm.omega + rayleighBeta_s * rm.omega) * 100;

    const sa_g = evalEducationalSpectrumSa(period_s, pga_g, Ts_s);
    const modalSd_m = (gammaFactor * sa_g * G_ACC) / (rm.omega * rm.omega);
    const modalTopDisp_mm = modalSd_m * phi[2] * 1000;
    const modalBaseShear_kN = effectiveMass_t * sa_g * G_ACC;

    return {
      modeIndex: idx + 1,
      omega_rads: rm.omega,
      freq_Hz,
      period_s,
      shapeTopNorm: phi,
      gammaFactor,
      effectiveMass_t,
      massParticipationPct,
      rayleighZetaPct,
      sa_g,
      modalTopDisp_mm,
      modalBaseShear_kN,
    };
  });

  const cumulativeMassPct = modes.reduce((acc, m) => acc + m.massParticipationPct, 0);

  // Rayleigh curve across frequencies
  const wMaxCurve = Math.max(w2 * 1.6, modes[2].omega_rads * 1.15);
  const rayleighCurve: { omega_rads: number; zetaPct: number }[] = [];
  for (let i = 0; i <= 40; i++) {
    const w = Math.max(0.5, (i / 40) * wMaxCurve);
    rayleighCurve.push({
      omega_rads: w,
      zetaPct: 0.5 * (rayleighAlpha_1s / w + rayleighBeta_s * w) * 100,
    });
  }

  // Modal combinations (SRSS, CQC, ABS)
  const srssTopDisp_mm = Math.sqrt(modes.reduce((s, m) => s + m.modalTopDisp_mm * m.modalTopDisp_mm, 0));
  const absSumTopDisp_mm = modes.reduce((s, m) => s + Math.abs(m.modalTopDisp_mm), 0);
  const srssBaseShear_kN = Math.sqrt(modes.reduce((s, m) => s + m.modalBaseShear_kN * m.modalBaseShear_kN, 0));
  const absSumBaseShear_kN = modes.reduce((s, m) => s + Math.abs(m.modalBaseShear_kN), 0);

  let cqcTopDispSq = 0;
  let cqcShearSq = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const rho = evalDerKiureghianRho(
        modes[i].omega_rads,
        modes[j].omega_rads,
        modes[i].rayleighZetaPct / 100,
        modes[j].rayleighZetaPct / 100
      );
      cqcTopDispSq += rho * modes[i].modalTopDisp_mm * modes[j].modalTopDisp_mm;
      cqcShearSq += rho * modes[i].modalBaseShear_kN * modes[j].modalBaseShear_kN;
    }
  }

  return {
    totalMass_t,
    massMatrix,
    stiffnessMatrix,
    modes,
    cumulativeMassPct,
    rayleighAlpha_1s,
    rayleighBeta_s,
    rayleighCurve,
    srssTopDisp_mm,
    cqcTopDisp_mm: Math.sqrt(Math.max(0, cqcTopDispSq)),
    absSumTopDisp_mm,
    srssBaseShear_kN,
    cqcBaseShear_kN: Math.sqrt(Math.max(0, cqcShearSq)),
    absSumBaseShear_kN,
    orthogonalityMaxErr,
  };
}

// ============================================================================
// MODULE C: Newmark-Beta Time-History & Elastic Response Spectrum (Labs #18 & #19)
// ============================================================================

export interface TimeHistoryInput {
  preset: GroundMotionPresetId;
  scheme: NewmarkSchemeId;
  periodTn_s: number;
  zetaRatio: number;
  dt_s: number;
  peakAccel_g: number; // excitation amplitude in g
  pulseDuration_s: number; // used for half_sine_pulse or harmonic frequency ratio
}

export interface TimeHistoryStep {
  t_s: number;
  ag_g: number;
  u_mm: number;
  v_mps: number;
  aRel_g: number;
}

export interface SpectrumPoint {
  T_s: number;
  Sd_z2_mm: number;
  Sd_z5_mm: number;
  Sd_z10_mm: number;
  Sa_z2_g: number;
  Sa_z5_g: number;
  Sa_z10_g: number;
  Sv_z5_mps: number;
}

export interface TimeHistorySpectrumResult {
  scheme: NewmarkSchemeId;
  dtRatioDtOverTn: number;
  stabilityLimitRatio: number; // Infinity (999) for avg accel, 0.5513 for linear accel
  isNumericallyStable: boolean;
  peakDisplacement_mm: number;
  peakVelocity_mps: number;
  peakTotalAccel_g: number;
  referenceFinePeak_mm: number;
  timeStepErrorPct: number;
  timeSeries: TimeHistoryStep[];
  spectrumCurve: SpectrumPoint[];
  structSpectrumSd_mm: number;
  structSpectrumSv_mps: number;
  structSpectrumSa_g: number;
}

export function evalExcitationG(preset: GroundMotionPresetId, t: number, ampG: number, td: number): number {
  const dur = Math.max(0.08, td);
  switch (preset) {
    case 'half_sine_pulse':
      return t >= 0 && t <= dur ? ampG * Math.sin((Math.PI * t) / dur) : 0;
    case 'step_load':
      return t >= 0 ? ampG : 0;
    case 'harmonic_sine': {
      const wEx = (2 * Math.PI) / dur; // td acts as forcing period
      return ampG * Math.sin(wEx * t);
    }
    case 'synthetic_eq': {
      // Modulated educational bi-modal ground motion wavelet (zero mean decay)
      if (t > 6.0) return 0;
      const env = Math.pow(Math.max(0, t / 1.4), 1.4) * Math.exp(1.4 * (1 - t / 1.4));
      const sig = 0.65 * Math.sin(13.5 * t) + 0.35 * Math.sin(26.2 * t + 0.6);
      return ampG * Math.min(1.15, env) * sig;
    }
  }
}

export function runNewmarkIntegration(
  Tn_s: number,
  zeta: number,
  dt: number,
  tTotal: number,
  scheme: NewmarkSchemeId,
  preset: GroundMotionPresetId,
  ampG: number,
  td: number
): { steps: TimeHistoryStep[]; peakDisp_mm: number; peakVel_mps: number; peakTotAcc_g: number; unstable: boolean } {
  const T = Math.max(0.04, Tn_s);
  const wn = (2 * Math.PI) / T;
  const k = wn * wn; // unit mass m = 1
  const c = 2 * zeta * wn;

  const gamma = 0.5;
  const beta = scheme === 'average_accel' ? 0.25 : 1 / 6;

  const a1 = 1 / (beta * dt * dt) + (gamma * c) / (beta * dt);
  const a2 = 1 / (beta * dt) + c * (gamma / beta - 1);
  const a3 = (1 / (2 * beta) - 1) + dt * c * (gamma / (2 * beta) - 1);
  const kHat = k + a1;

  const nSteps = Math.min(3000, Math.max(20, Math.round(tTotal / dt)));
  const steps: TimeHistoryStep[] = [];

  let u = 0; // meters (with unit mass)
  let v = 0; // m/s
  const ag0 = evalExcitationG(preset, 0, ampG, td) * G_ACC;
  let a = -ag0; // m/s^2 relative acceleration at t=0 (u=v=0)

  let peakDisp_mm = 0;
  let peakVel_mps = 0;
  let peakTotAcc_g = Math.abs(ag0 / G_ACC);
  let unstable = false;

  const decimate = Math.max(1, Math.floor(nSteps / 180));
  steps.push({ t_s: 0, ag_g: ag0 / G_ACC, u_mm: 0, v_mps: 0, aRel_g: a / G_ACC });

  for (let i = 1; i <= nSteps; i++) {
    const t = i * dt;
    const ag = evalExcitationG(preset, t, ampG, td) * G_ACC;
    const pNext = -ag;

    const pHat = pNext + a1 * u + a2 * v + a3 * a;
    const uNext = pHat / kHat;
    const vNext = (gamma / (beta * dt)) * (uNext - u) + (1 - gamma / beta) * v + dt * (1 - gamma / (2 * beta)) * a;
    const aNext = (1 / (beta * dt * dt)) * (uNext - u) - (1 / (beta * dt)) * v - (1 / (2 * beta) - 1) * a;

    u = uNext;
    v = vNext;
    a = aNext;

    if (!Number.isFinite(u) || Math.abs(u) > 50) {
      unstable = true;
      break;
    }

    const uAbs_mm = Math.abs(u * 1000);
    if (uAbs_mm > peakDisp_mm) peakDisp_mm = uAbs_mm;
    if (Math.abs(v) > peakVel_mps) peakVel_mps = Math.abs(v);
    const aTot_g = Math.abs((a + ag) / G_ACC);
    if (aTot_g > peakTotAcc_g) peakTotAcc_g = aTot_g;

    if (i % decimate === 0 || i === nSteps) {
      steps.push({
        t_s: t,
        ag_g: ag / G_ACC,
        u_mm: u * 1000,
        v_mps: v,
        aRel_g: a / G_ACC,
      });
    }
  }

  return { steps, peakDisp_mm, peakVel_mps, peakTotAcc_g, unstable };
}

export function solveNewmarkAndSpectrum(raw: TimeHistoryInput): TimeHistorySpectrumResult {
  const Tn_s = Math.max(0.08, Math.min(4.0, Number.isFinite(raw.periodTn_s) ? raw.periodTn_s : 0.6));
  const zeta = Math.max(0, Math.min(0.3, Number.isFinite(raw.zetaRatio) ? raw.zetaRatio : 0.05));
  const dt_s = Math.max(0.002, Math.min(0.6, Number.isFinite(raw.dt_s) ? raw.dt_s : 0.02));
  const ampG = Math.max(0.05, Math.min(1.5, Number.isFinite(raw.peakAccel_g) ? raw.peakAccel_g : 0.35));
  const td = Math.max(0.1, Math.min(2.0, Number.isFinite(raw.pulseDuration_s) ? raw.pulseDuration_s : 0.4));

  const tTotal = raw.preset === 'synthetic_eq' ? 5.5 : Math.max(3.5, Math.min(6.0, 5 * Tn_s));
  const dtRatioDtOverTn = dt_s / Tn_s;
  const stabilityLimitRatio = raw.scheme === 'average_accel' ? 999 : 0.5513;

  const mainRun = runNewmarkIntegration(Tn_s, zeta, dt_s, tTotal, raw.scheme, raw.preset, ampG, td);

  // Fine reference integration at dt_ref = min(0.004, Tn/120) for accuracy verification
  const dtRef = Math.max(0.001, Math.min(0.005, Tn_s / 100));
  const refRun = runNewmarkIntegration(Tn_s, zeta, dtRef, tTotal, 'average_accel', raw.preset, ampG, td);

  const isNumericallyStable = !mainRun.unstable && (raw.scheme === 'average_accel' || dtRatioDtOverTn <= 0.5513);
  const timeStepErrorPct =
    refRun.peakDisp_mm > 1e-4 && isNumericallyStable
      ? (Math.abs(mainRun.peakDisp_mm - refRun.peakDisp_mm) / refRun.peakDisp_mm) * 100
      : mainRun.unstable
      ? 999
      : 0;

  // Elastic Response Spectrum across T = 0.08 .. 3.0 s for zeta = 2%, 5%, 10%
  const tGrid: number[] = [];
  for (let T = 0.08; T <= 3.001; T += 0.12) {
    tGrid.push(Number(T.toFixed(2)));
  }

  const spectrumTWindow = raw.preset === 'synthetic_eq' ? 5.5 : 3.5;
  const spectrumCurve: SpectrumPoint[] = tGrid.map((T) => {
    const dtSpec = Math.min(0.01, T / 30);
    const wnT = (2 * Math.PI) / T;
    const r2 = runNewmarkIntegration(T, 0.02, dtSpec, spectrumTWindow, 'average_accel', raw.preset, ampG, td);
    const r5 = runNewmarkIntegration(T, 0.05, dtSpec, spectrumTWindow, 'average_accel', raw.preset, ampG, td);
    const r10 = runNewmarkIntegration(T, 0.10, dtSpec, spectrumTWindow, 'average_accel', raw.preset, ampG, td);

    return {
      T_s: T,
      Sd_z2_mm: r2.peakDisp_mm,
      Sd_z5_mm: r5.peakDisp_mm,
      Sd_z10_mm: r10.peakDisp_mm,
      Sa_z2_g: ((wnT * wnT) * (r2.peakDisp_mm / 1000)) / G_ACC,
      Sa_z5_g: ((wnT * wnT) * (r5.peakDisp_mm / 1000)) / G_ACC,
      Sa_z10_g: ((wnT * wnT) * (r10.peakDisp_mm / 1000)) / G_ACC,
      Sv_z5_mps: wnT * (r5.peakDisp_mm / 1000),
    };
  });

  const wnStruct = (2 * Math.PI) / Tn_s;
  const structSpectrumSd_mm = refRun.peakDisp_mm;
  const structSpectrumSv_mps = wnStruct * (structSpectrumSd_mm / 1000);
  const structSpectrumSa_g = ((wnStruct * wnStruct) * (structSpectrumSd_mm / 1000)) / G_ACC;

  return {
    scheme: raw.scheme,
    dtRatioDtOverTn,
    stabilityLimitRatio,
    isNumericallyStable,
    peakDisplacement_mm: mainRun.peakDisp_mm,
    peakVelocity_mps: mainRun.peakVel_mps,
    peakTotalAccel_g: mainRun.peakTotAcc_g,
    referenceFinePeak_mm: refRun.peakDisp_mm,
    timeStepErrorPct,
    timeSeries: mainRun.steps,
    spectrumCurve,
    structSpectrumSd_mm,
    structSpectrumSv_mps,
    structSpectrumSa_g,
  };
}
