/**
 * Pure analytical formulas for Advanced Mechanics of Materials,
 * Structural Stability, and Failure Criteria (Topics 01–18).
 * Decoupled from React UI for direct node:test verification.
 */

/** Exact normalized column buckling eigenmodes w(s) in [0, 1] for s in [0, 1]. */
export function evaluateBucklingModeShape(s: number, colK: number): number {
  if (colK === 0.5) {
    // Fixed-Fixed: w(s) = 0.5 * (1 - cos(2*pi*s))
    return 0.5 * (1 - Math.cos(2 * Math.PI * s));
  }
  if (colK === 2.0) {
    // Fixed-Free cantilever: w(s) = 1 - cos(pi*s/2)
    return 1 - Math.cos((Math.PI * s) / 2);
  }
  if (colK === 0.7) {
    // Exact Fixed-Pinned eigenmode: tan(kL) = kL => kL = 4.4934094579, peak raw = 1.39867318 at s ≈ 0.6013
    const kL = 4.4934094579;
    const raw = 1 - Math.cos(kL * s) + (Math.sin(kL * s) - kL * s) / kL;
    return raw / 1.39867318;
  }
  // Pinned-Pinned (K = 1.0): w(s) = sin(pi*s)
  return Math.sin(Math.PI * s);
}

/** Euler elastic hyperbola smoothly joined to the Johnson inelastic parabola at C_c. */
export function computeEulerJohnsonStress(
  slenderness: number,
  E_GPa: number,
  sigY_MPa: number
): {
  sigmaCr: number;
  Cc: number;
  regime: 'inelastic' | 'elastic';
} {
  const E_MPa = E_GPa * 1000;
  const Cc = Math.sqrt((2 * Math.PI * Math.PI * E_MPa) / sigY_MPa);
  if (slenderness <= 0) {
    return { sigmaCr: sigY_MPa, Cc, regime: 'inelastic' };
  }
  if (slenderness < Cc) {
    const ratio = slenderness / Cc;
    const sigmaCr = sigY_MPa * (1 - 0.5 * ratio * ratio);
    return { sigmaCr, Cc, regime: 'inelastic' };
  }
  const sigmaCr = (Math.PI * Math.PI * E_MPa) / (slenderness * slenderness);
  return { sigmaCr, Cc, regime: 'elastic' };
}

/** Secant formula for eccentrically loaded elastic column (second-order P-delta). */
export function computeSecantColumn(params: {
  P_kN: number;
  A_mm2: number;
  cOverR2_invMm: number;
  ecc_mm: number;
  slenderness: number;
  E_GPa: number;
}): {
  sigmaAvg: number;
  sigmaEuler: number;
  sigmaMax: number;
  deltaMax_mm: number;
  buckled: boolean;
} {
  const { P_kN, A_mm2, cOverR2_invMm, ecc_mm, slenderness, E_GPa } = params;
  const E_MPa = E_GPa * 1000;
  const sigmaAvg = (P_kN * 1000) / A_mm2;
  const sigmaEuler = (Math.PI * Math.PI * E_MPa) / Math.max(1, slenderness * slenderness);
  const rawArg = (slenderness / 2) * Math.sqrt(Math.max(0, sigmaAvg) / E_MPa);
  const buckled = rawArg >= Math.PI / 2 - 0.015;
  const safeArg = Math.min(Math.PI / 2 - 0.015, rawArg);
  const secVal = 1 / Math.cos(safeArg);
  const sigmaMax = sigmaAvg * (1 + ecc_mm * cOverR2_invMm * secVal);
  const deltaMax_mm = ecc_mm * (secVal - 1);
  return { sigmaAvg, sigmaEuler, sigmaMax, deltaMax_mm, buckled };
}

/** Plane-stress failure theories: von Mises, Tresca, Rankine, and Brittle Mohr–Coulomb. */
export function computeFailureCriteria(
  sig1: number,
  sig2: number,
  sigY: number,
  sigUcRatio = 2.0
): {
  vm: number;
  tresca: number;
  rankine: number;
  mcIndex: number;
  fsVM: number;
  fsTresca: number;
  fsRankine: number;
  fsMC: number;
} {
  const vm = Math.sqrt(sig1 * sig1 - sig1 * sig2 + sig2 * sig2);
  const tresca = Math.max(Math.abs(sig1), Math.abs(sig2), Math.abs(sig1 - sig2));
  const rankine = Math.max(Math.abs(sig1), Math.abs(sig2));

  const sut = Math.max(1, sigY);
  const suc = Math.max(1, sigY * Math.max(1, sigUcRatio));
  let mcIndex = 0;
  if (sig1 >= 0 && sig2 >= 0) {
    mcIndex = Math.max(sig1, sig2) / sut;
  } else if (sig1 <= 0 && sig2 <= 0) {
    mcIndex = Math.max(-sig1, -sig2) / suc;
  } else if (sig1 >= 0 && sig2 < 0) {
    mcIndex = sig1 / sut - sig2 / suc;
  } else {
    mcIndex = sig2 / sut - sig1 / suc;
  }

  return {
    vm,
    tresca,
    rankine,
    mcIndex,
    fsVM: vm > 1e-6 ? sigY / vm : 99,
    fsTresca: tresca > 1e-6 ? sigY / tresca : 99,
    fsRankine: rankine > 1e-6 ? sigY / rankine : 99,
    fsMC: mcIndex > 1e-6 ? 1 / mcIndex : 99,
  };
}

/** Finite-width tension strip with central circular hole (Howland / Peterson cubic fit). */
export function computeHoleKt(dw: number, nomStress: number): { kt: number; sigmaMax: number } {
  const kt = 3.0 - 3.13 * dw + 3.66 * dw * dw - 1.53 * dw * dw * dw;
  return { kt, sigmaMax: kt * nomStress };
}

/** Mode-I Linear Elastic Fracture Mechanics (LEFM) edge crack stress intensity & critical length. */
export function computeFractureLEFM(
  crackA_mm: number,
  remoteStress_MPa: number,
  KIc_MPaSqrtM: number,
  Y = 1.12
): {
  KI: number;
  aCrit_mm: number;
  ratio: number;
  fs: number;
  unstable: boolean;
} {
  const a_m = Math.max(0, crackA_mm) / 1000;
  const KI = Y * Math.max(0, remoteStress_MPa) * Math.sqrt(Math.PI * a_m);
  const denom = Y * Math.max(1e-3, remoteStress_MPa);
  const aCrit_mm = ((KIc_MPaSqrtM / denom) ** 2 / Math.PI) * 1000;
  const ratio = KIc_MPaSqrtM > 0 ? KI / KIc_MPaSqrtM : 0;
  const fs = KI > 1e-6 ? KIc_MPaSqrtM / KI : 99;
  return { KI, aCrit_mm, ratio, fs, unstable: KI >= KIc_MPaSqrtM };
}

/**
 * Timoshenko elastic Lateral-Torsional Buckling (LTB) critical moment M_cr (kN·m)
 * for a doubly-symmetric steel I-beam (default W310x74-like section properties).
 */
export function computeLTBMoment(params: {
  Lb_m: number;
  Cb: number;
  E_GPa?: number;
  G_GPa?: number;
  Iy_cm4?: number;
  J_cm4?: number;
  Cw_cm6?: number;
}): {
  Mcr_kNm: number;
  stVenantTerm: number;
  warpingTerm: number;
  ltbSlenderness: number;
} {
  const {
    Lb_m,
    Cb,
    E_GPa = 200,
    G_GPa = 77.2,
    Iy_cm4 = 2340,
    J_cm4 = 74.5,
    Cw_cm6 = 505000,
  } = params;
  const L = Math.max(0.8, Lb_m);
  const E = E_GPa * 1e9; // Pa
  const G = G_GPa * 1e9; // Pa
  const Iy = Iy_cm4 * 1e-8; // m^4
  const J = J_cm4 * 1e-8; // m^4
  const Cw = Cw_cm6 * 1e-12; // m^6

  const stVenantTerm = E * Iy * G * J;
  const warpingTerm = ((Math.PI * E) / L) ** 2 * Iy * Cw;
  const Mcr_Nm = Cb * (Math.PI / L) * Math.sqrt(stVenantTerm + warpingTerm);
  const Mcr_kNm = Mcr_Nm / 1000;
  // Normalized slenderness proxy for 3D visual amplitude (0.35..1.45)
  const ltbSlenderness = Math.min(1.45, Math.max(0.35, L / 5.5));
  return { Mcr_kNm, stVenantTerm, warpingTerm, ltbSlenderness };
}
