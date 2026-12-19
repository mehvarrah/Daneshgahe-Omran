/**
 * Pure physics & analytical computation helpers for all 11 interactive Statics diagrams
 * in CE-100 (Faculty 1 · Statics & Mechanics of Materials).
 *
 * Strictly DOM-independent so all diagram calculations can be unit-tested in Node.
 */

export interface FbdIntroResult {
  weight_kN: number;
  offsetFrac: number; // 0.15..0.85 along cable span (0.5 = symmetric)
  T1_kN: number;
  T2_kN: number;
  sumFy_kN: number;
}

export function computeFbdIntro(weight_kN: number, offsetFrac: number): FbdIntroResult {
  const W = Math.max(1, weight_kN);
  const f = Math.max(0.15, Math.min(0.85, offsetFrac));
  // Taking moments about cable 1: T2 * 1 - W * f = 0 => T2 = W * f, T1 = W * (1 - f)
  const T2 = W * f;
  const T1 = W - T2;
  return {
    weight_kN: W,
    offsetFrac: f,
    T1_kN: T1,
    T2_kN: T2,
    sumFy_kN: T1 + T2 - W,
  };
}

export interface VectorResultant2DResult {
  Rx_kN: number;
  Ry_kN: number;
  R_kN: number;
  theta_deg: number;
}

export function computeVectorResultant2D(
  f1: number,
  theta1Deg: number,
  f2: number,
  theta2Deg: number,
  f3 = 0,
  theta3Deg = -60
): VectorResultant2DResult {
  const t1 = (theta1Deg * Math.PI) / 180;
  const t2 = (theta2Deg * Math.PI) / 180;
  const t3 = (theta3Deg * Math.PI) / 180;
  const Rx_kN = f1 * Math.cos(t1) + f2 * Math.cos(t2) + f3 * Math.cos(t3);
  const Ry_kN = f1 * Math.sin(t1) + f2 * Math.sin(t2) + f3 * Math.sin(t3);
  const R_kN = Math.hypot(Rx_kN, Ry_kN);
  const theta_deg = (Math.atan2(Ry_kN, Rx_kN) * 180) / Math.PI;
  return { Rx_kN, Ry_kN, R_kN, theta_deg };
}

export interface VarignonMomentResult {
  M_O_kNm: number;
  forceMag_kN: number;
  leverArm_m: number;
}

export function computeVarignonMoment(
  x_m: number,
  y_m: number,
  fx_kN = 20,
  fy_kN = -35
): VarignonMomentResult {
  const M_O_kNm = x_m * fy_kN - y_m * fx_kN;
  const forceMag_kN = Math.hypot(fx_kN, fy_kN);
  const leverArm_m = forceMag_kN > 1e-9 ? Math.abs(M_O_kNm) / forceMag_kN : 0;
  return { M_O_kNm, forceMag_kN, leverArm_m };
}

export interface BeamEquilibriumResult {
  Ay_kN: number;
  By_kN: number;
  totalLoad_kN: number;
  momentAboutA_kNm: number;
}

export function computeBeamEquilibrium(
  L_m: number,
  a_m: number,
  P_kN = 40,
  w_kNpm = 10
): BeamEquilibriumResult {
  const L = Math.max(0.5, L_m);
  const a = Math.max(0, Math.min(L, a_m));
  const totalLoad_kN = P_kN + w_kNpm * L;
  const By_kN = (P_kN * a + w_kNpm * L * (L / 2)) / L;
  const Ay_kN = totalLoad_kN - By_kN;
  const momentAboutA_kNm = By_kN * L - P_kN * a - w_kNpm * L * (L / 2);
  return { Ay_kN, By_kN, totalLoad_kN, momentAboutA_kNm };
}

export interface TrussForcesResult {
  P_kN: number;
  span_m: number;
  height_m: number;
  angleDeg: number;
  Ay_kN: number;
  By_kN: number;
  F_AC_kN: number; // negative = compression
  F_BC_kN: number; // negative = compression
  F_AD_kN: number; // positive = tension
  F_BD_kN: number; // positive = tension
  F_CD_kN: number; // zero-force member when unloaded at D
}

export function computeTrussForces(
  P_kN: number,
  span_m = 8,
  height_m = 3
): TrussForcesResult {
  const P = Math.max(1, P_kN);
  const L = Math.max(2, span_m);
  const h = Math.max(1, height_m);
  const halfSpan = L / 2;
  const theta = Math.atan2(h, halfSpan);
  const Ay_kN = P / 2;
  const By_kN = P / 2;
  const F_AC_kN = -Ay_kN / Math.sin(theta);
  const F_BC_kN = F_AC_kN;
  const F_AD_kN = Ay_kN / Math.tan(theta);
  const F_BD_kN = F_AD_kN;
  return {
    P_kN: P,
    span_m: L,
    height_m: h,
    angleDeg: (theta * 180) / Math.PI,
    Ay_kN,
    By_kN,
    F_AC_kN,
    F_BC_kN,
    F_AD_kN,
    F_BD_kN,
    F_CD_kN: 0,
  };
}

export interface TwoForceFrameResult {
  P_kN: number;
  loadPos_m: number;
  span_m: number;
  wallH_m: number;
  strutAngleDeg: number;
  F_BC_comp_kN: number; // compression magnitude in two-force strut BC
  Ax_kN: number; // horizontal pin reaction at A (+right)
  Ay_kN: number; // vertical pin reaction at A (+up)
  A_mag_kN: number;
}

export function computeTwoForceFrame(
  P_kN: number,
  loadFrac: number,
  span_m = 4,
  wallH_m = 1.8
): TwoForceFrameResult {
  const P = Math.max(1, P_kN);
  const L = Math.max(1, span_m);
  const H = Math.max(0.6, wallH_m);
  const frac = Math.max(0.15, Math.min(0.95, loadFrac));
  const a = L * frac;
  const theta = Math.atan2(H, L);
  // Sum of moments about pin A: (F_BC * sin(theta)) * L - P * a = 0
  const F_BC_comp_kN = (P * a) / (L * Math.sin(theta));
  // Strut pushes on B up and right (+cos, +sin), so Ax balances leftward (-cos)
  const Ax_kN = -F_BC_comp_kN * Math.cos(theta);
  const Ay_kN = P - F_BC_comp_kN * Math.sin(theta);
  return {
    P_kN: P,
    loadPos_m: a,
    span_m: L,
    wallH_m: H,
    strutAngleDeg: (theta * 180) / Math.PI,
    F_BC_comp_kN,
    Ax_kN,
    Ay_kN,
    A_mag_kN: Math.hypot(Ax_kN, Ay_kN),
  };
}

export interface CompositeTCentroidResult {
  bf_mm: number;
  A1_mm2: number;
  A2_mm2: number;
  totalA_mm2: number;
  yBar_mm: number;
}

export function computeCompositeTCentroid(bf_mm: number): CompositeTCentroidResult {
  const bf = Math.max(40, Math.min(200, bf_mm));
  const A1_mm2 = 20 * 100; // web 20 x 100 mm, y1 = 50 mm
  const A2_mm2 = bf * 20; // top flange bf x 20 mm, y2 = 110 mm
  const totalA_mm2 = A1_mm2 + A2_mm2;
  const yBar_mm = (A1_mm2 * 50 + A2_mm2 * 110) / totalA_mm2;
  return { bf_mm: bf, A1_mm2, A2_mm2, totalA_mm2, yBar_mm };
}

export interface HollowBoxInertiaResult {
  H_mm: number;
  A_mm2: number;
  Ix_mm4: number;
  rx_mm: number;
}

export function computeHollowBoxInertia(H_mm: number): HollowBoxInertiaResult {
  const H = Math.max(120, Math.min(240, H_mm));
  const B = 100;
  const hIn = Math.max(60, H - 60);
  const bIn = 60;
  const A_mm2 = B * H - bIn * hIn;
  const Ix_mm4 = (B * H ** 3 - bIn * hIn ** 3) / 12;
  const rx_mm = Math.sqrt(Ix_mm4 / A_mm2);
  return { H_mm: H, A_mm2, Ix_mm4, rx_mm };
}

export interface VirtualWorkResult {
  theta_deg: number;
  P_kN: number;
}

export function computeVirtualWorkEquilibrium(thetaDeg: number, W_kN = 20): VirtualWorkResult {
  const deg = Math.max(20, Math.min(75, thetaDeg));
  const rad = (deg * Math.PI) / 180;
  return {
    theta_deg: deg,
    P_kN: (W_kN / 2) * (Math.cos(rad) / Math.sin(rad)),
  };
}

export interface RetainingWallResult {
  B_m: number;
  W_kNpm: number;
  fsOT: number;
  fsSlide: number;
  safe: boolean;
}

export function computeRetainingWallStability(
  B_m: number,
  H_m = 4.0,
  P_H_kNpm = 60,
  gamma_kNm3 = 24,
  muBase = 0.5
): RetainingWallResult {
  const B = Math.max(1.0, B_m);
  const W_kNpm = gamma_kNm3 * B * H_m;
  const fsOT = (W_kNpm * (B / 2)) / (P_H_kNpm * (H_m / 3));
  const fsSlide = (muBase * W_kNpm) / P_H_kNpm;
  return {
    B_m: B,
    W_kNpm,
    fsOT,
    fsSlide,
    safe: fsOT >= 1.5 && fsSlide >= 1.5,
  };
}

export interface InclineFrictionResult {
  theta_deg: number;
  mu_s: number;
  phi_s_deg: number;
  willSlip: boolean;
  demandRatio: number;
}

export function computeInclineFriction(thetaDeg: number, mu_s: number): InclineFrictionResult {
  const theta = Math.max(5, Math.min(55, thetaDeg));
  const mu = Math.max(0.05, mu_s);
  const phi_s_deg = (Math.atan(mu) * 180) / Math.PI;
  const rad = (theta * Math.PI) / 180;
  return {
    theta_deg: theta,
    mu_s: mu,
    phi_s_deg,
    willSlip: theta > phi_s_deg,
    demandRatio: Math.tan(rad) / mu,
  };
}

/**
 * Computes a deterministic ping-pong wave in [min, max] from elapsed seconds.
 * Used by interactive diagram animations when motion is enabled.
 */
export function oscillateRange(
  elapsedSec: number,
  min: number,
  max: number,
  periodSec = 4.2
): number {
  const half = (max - min) * 0.5;
  const mid = (min + max) * 0.5;
  return mid + half * Math.sin((2 * Math.PI * elapsedSec) / Math.max(0.2, periodSec));
}
