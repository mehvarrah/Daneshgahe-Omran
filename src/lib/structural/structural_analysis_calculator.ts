/**
 * Classical Structural Analysis Solver Engine (Faculty 2 — Phase 3)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Sign Convention (Slope-Deflection & Moment Distribution):
 *  - Counter-Clockwise (CCW) end moments M_ij and joint rotations theta are positive (+).
 *  - Downward loads w (kN/m) and P (kN) are positive (+).
 *  - Downward settlement delta_B (mm) is positive (+).
 *
 * Influence Line Sign Convention:
 *  - Upward reactions R_A, R_B are positive (+).
 *  - Standard beam shear V (left side up / right side down) is positive (+).
 *  - Sagging bending moment M (compression on top) is positive (+).
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { StructuralLabModeId } from '../../contracts/calculator_modes';
export type { StructuralLabModeId };

export interface StructuralLabInputs {
  L1_m?: number;
  L2_m?: number;
  EI1_MNm2?: number;
  EI2_MNm2?: number;
  w1_kNm?: number;
  P2_kN?: number;
  deltaB_mm?: number;
  supportC?: string; // 'fixed' | 'pinned'
  // Influence line inputs
  L_m?: number;
  x0_m?: number;
  P_live_kN?: number;
  w_live_kNm?: number;
}

function invalid(fa: string, en: string): CalcOutput {
  return {
    ok: false,
    errorFa: fa,
    errorEn: en,
    results: [],
    steps: [],
    warningsFa: [],
    warningsEn: [],
  };
}

function allFinite(vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

export function calcStructuralLab(
  mode: StructuralLabModeId,
  raw: StructuralLabInputs
): CalcOutput {
  if (mode === 'slope_deflection') {
    const L1 = raw.L1_m ?? 6;
    const L2 = raw.L2_m ?? 5;
    const EI1 = raw.EI1_MNm2 ?? 40; // MN·m^2 = 1000 kN·m^2
    const EI2 = raw.EI2_MNm2 ?? 40;
    const w1 = raw.w1_kNm ?? 18;
    const P2 = raw.P2_kN ?? 40;
    const deltaB_mm = raw.deltaB_mm ?? 0;
    const supportC = raw.supportC === 'pinned' ? 'pinned' : 'fixed';

    if (!allFinite([L1, L2, EI1, EI2, w1, P2, deltaB_mm])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (L1 <= 0 || L2 <= 0) {
      return invalid('طول دهانه‌های L1 و L2 باید بزرگ‌تر از صفر باشند.', 'Span lengths L1 and L2 must be > 0.');
    }
    if (EI1 <= 0 || EI2 <= 0) {
      return invalid('سختی خمشی EI1 و EI2 باید مثبت باشند.', 'Flexural rigidities EI1 and EI2 must be > 0.');
    }

    // Convert EI from MN·m^2 to kN·m^2 (1 MN·m^2 = 1000 kN·m^2) and settlement from mm to m
    const EI1_kNm2 = EI1 * 1000;
    const EI2_kNm2 = EI2 * 1000;
    const dB = deltaB_mm / 1000; // m, downward +

    // Fixed-End Moments (CCW positive)
    const FEM_AB = (w1 * L1 * L1) / 12;
    const FEM_BA = -(w1 * L1 * L1) / 12;
    const FEM_BC_raw = (P2 * L2) / 8;
    const FEM_CB_raw = -(P2 * L2) / 8;

    // Chord rotations psi = delta / L (CCW positive)
    // Downward settlement at right end B of span AB => chord AB rotates CW => psi_AB = -dB / L1
    // Downward settlement at left end B of span BC => chord BC rotates CCW => psi_BC = +dB / L2
    const psi_AB = -dB / L1;
    const psi_BC = dB / L2;

    // Stiffness coefficients for M_BA(theta_B) + M_BC(theta_B) = 0
    // M_BA = (2*EI1/L1)*(2*theta_B + 0 - 3*psi_AB) + FEM_BA
    const k_BA = (4 * EI1_kNm2) / L1;
    const c_BA = -(6 * EI1_kNm2 * psi_AB) / L1 + FEM_BA;

    let k_BC: number;
    let c_BC: number;
    let FEM_BC_used: number;
    let FEM_CB_used: number;

    if (supportC === 'fixed') {
      // M_BC = (2*EI2/L2)*(2*theta_B + 0 - 3*psi_BC) + FEM_BC_raw
      k_BC = (4 * EI2_kNm2) / L2;
      c_BC = -(6 * EI2_kNm2 * psi_BC) / L2 + FEM_BC_raw;
      FEM_BC_used = FEM_BC_raw;
      FEM_CB_used = FEM_CB_raw;
    } else {
      // Modified slope-deflection for hinged far end C (M_CB = 0):
      // M_BC = (3*EI2/L2)*(theta_B - psi_BC) + (FEM_BC_raw - 0.5*FEM_CB_raw)
      k_BC = (3 * EI2_kNm2) / L2;
      FEM_BC_used = FEM_BC_raw - 0.5 * FEM_CB_raw; // 3*P2*L2/16
      FEM_CB_used = 0;
      c_BC = -(3 * EI2_kNm2 * psi_BC) / L2 + FEM_BC_used;
    }

    const thetaB_rad = -(c_BA + c_BC) / (k_BA + k_BC);
    const thetaB_mrad = thetaB_rad * 1000;
    const thetaC_rad =
      supportC === 'pinned'
        ? -0.5 * thetaB_rad + 1.5 * psi_BC - (FEM_CB_raw * L2) / (4 * EI2_kNm2)
        : 0;

    // End Moments (CCW +)
    const M_AB = ((2 * EI1_kNm2) / L1) * (thetaB_rad - 3 * psi_AB) + FEM_AB;
    const M_BA = ((2 * EI1_kNm2) / L1) * (2 * thetaB_rad - 3 * psi_AB) + FEM_BA;
    const M_BC =
      supportC === 'fixed'
        ? ((2 * EI2_kNm2) / L2) * (2 * thetaB_rad - 3 * psi_BC) + FEM_BC_raw
        : ((3 * EI2_kNm2) / L2) * (thetaB_rad - psi_BC) + FEM_BC_used;
    const M_CB =
      supportC === 'fixed'
        ? ((2 * EI2_kNm2) / L2) * (thetaB_rad - 3 * psi_BC) + FEM_CB_used
        : 0;

    // Support Reactions (upward +) by free-body equilibrium of each span
    // Span AB: sum M_B = 0 => R_A * L1 - w1*L1^2/2 - (M_AB + M_BA) = 0  [Wait: CCW moments M_AB + M_BA oppose CW R_A*L1!]
    const R_A = (w1 * L1) / 2 + (M_AB + M_BA) / L1;
    const R_B_left = w1 * L1 - R_A;
    // Span BC: sum M_C = 0 => R_B_right * L2 - P2*(L2/2) - (M_BC + M_CB) = 0
    const R_B_right = P2 / 2 + (M_BC + M_CB) / L2;
    const R_C = P2 - R_B_right;
    const R_B = R_B_left + R_B_right;

    const eqMomentB = M_BA + M_BC;
    const eqForceY = R_A + R_B + R_C - (w1 * L1 + P2);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(deltaB_mm) > 25) {
      warningsFa.push('نشست تکیه‌گاه B قابل‌توجه است؛ مقادیر لنگرهای ثانویه ناشی از Δ را با احتیاط مهندسی کنترل کنید.');
      warningsEn.push('Significant support B settlement applied; check induced secondary moments.');
    }
    if (R_A < 0 || R_C < 0) {
      warningsFa.push('واکنش منفی تکیه‌گاهی (برخاستن انتها) رخ داده است؛ مهار کششی تکیه‌گاه بررسی شود.');
      warningsEn.push('Negative support reaction (uplift) detected at an outer support.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'thetaB', labelFa: 'دوران گره B (پادساعتگرد +)', labelEn: 'Joint B Rotation θ_B', value: thetaB_mrad, unit: 'mrad', decimals: 4, highlight: true },
        { id: 'M_AB', labelFa: 'لنگر انتهایی M_AB (CCW +)', labelEn: 'End Moment M_AB', value: M_AB, unit: 'kN·m', decimals: 2 },
        { id: 'M_BA', labelFa: 'لنگر انتهایی M_BA (روی تکیه‌گاه B)', labelEn: 'End Moment M_BA', value: M_BA, unit: 'kN·m', decimals: 2, highlight: true },
        { id: 'M_BC', labelFa: 'لنگر انتهایی M_BC (روی تکیه‌گاه B)', labelEn: 'End Moment M_BC', value: M_BC, unit: 'kN·m', decimals: 2 },
        { id: 'M_CB', labelFa: 'لنگر انتهایی M_CB', labelEn: 'End Moment M_CB', value: M_CB, unit: 'kN·m', decimals: 2 },
        { id: 'R_A', labelFa: 'واکنش تکیه‌گاه A', labelEn: 'Reaction R_A', value: R_A, unit: 'kN', decimals: 2 },
        { id: 'R_B', labelFa: 'واکنش کل تکیه‌گاه میانی B', labelEn: 'Reaction R_B', value: R_B, unit: 'kN', decimals: 2, highlight: true },
        { id: 'R_C', labelFa: 'واکنش تکیه‌گاه C', labelEn: 'Reaction R_C', value: R_C, unit: 'kN', decimals: 2 },
        { id: 'thetaC', labelFa: 'دوران گره C', labelEn: 'Rotation θ_C', value: thetaC_rad * 1000, unit: 'mrad', decimals: 4 },
      ],
      steps: [
        {
          labelFa: '۱. لنگرهای گیرداری (FEM) و چرخش وتر دهانه‌ها (قرارداد پادساعتگرد +)',
          labelEn: '1. Fixed-End Moments (FEM) & Chord Rotations (CCW +)',
          eqLatex: `FEM_{AB}=-FEM_{BA}=${FEM_AB.toFixed(2)},\\;FEM_{BC}=${FEM_BC_raw.toFixed(2)},\\;\\psi_{AB}=${(psi_AB * 1000).toFixed(3)}\\;\\text{mrad},\\;\\psi_{BC}=${(psi_BC * 1000).toFixed(3)}\\;\\text{mrad}`,
        },
        {
          labelFa: '۲. معادله تعادل گره B و محاسبه مجهول سینماتیکی θ_B',
          labelEn: '2. Joint B Moment Equilibrium & Rotation θ_B',
          eqLatex: `M_{BA}+M_{BC}=0 \\implies (${k_BA.toFixed(1)}+${k_BC.toFixed(1)})\\theta_B+(${(c_BA + c_BC).toFixed(2)})=0 \\implies \\theta_B=${thetaB_mrad.toFixed(4)}\\;\\text{mrad}`,
        },
        {
          labelFa: '۳. جایگذاری θ_B در معادلات شیب و افت و کنترل تعادل',
          labelEn: '3. Back-Substitution & Equilibrium Residual Check',
          eqLatex: `M_{BA}+M_{BC}=${eqMomentB.toExponential(1)},\\quad \\sum F_y=${eqForceY.toExponential(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'moment_dist') {
    const L1 = raw.L1_m ?? 6;
    const L2 = raw.L2_m ?? 5;
    const I1 = raw.EI1_MNm2 ?? 1.5; // relative I1
    const I2 = raw.EI2_MNm2 ?? 1.0; // relative I2
    const w1 = raw.w1_kNm ?? 20;
    const P2 = raw.P2_kN ?? 48;
    const supportC = raw.supportC === 'pinned' ? 'pinned' : 'fixed';

    if (!allFinite([L1, L2, I1, I2, w1, P2])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (L1 <= 0 || L2 <= 0 || I1 <= 0 || I2 <= 0) {
      return invalid('طول دهانه‌ها و ممان‌های اینرسی نسبی باید مثبت باشند.', 'Spans and relative moments of inertia must be > 0.');
    }

    // Relative stiffnesses (using 3/4 factor at BC when C is pinned/roller)
    const k_BA = I1 / L1;
    const k_BC = supportC === 'pinned' ? 0.75 * (I2 / L2) : I2 / L2;
    const sumK = k_BA + k_BC;
    const DF_BA = k_BA / sumK;
    const DF_BC = k_BC / sumK;

    // Initial FEMs (CCW +)
    const FEM_AB = (w1 * L1 * L1) / 12;
    const FEM_BA = -(w1 * L1 * L1) / 12;
    const FEM_BC_raw = (P2 * L2) / 8;
    const FEM_CB_raw = -(P2 * L2) / 8;

    // If C is pinned, release C initially (carry over -0.5*FEM_CB to BC) so joint B is the sole active node
    const FEM_BC_init = supportC === 'pinned' ? FEM_BC_raw - 0.5 * FEM_CB_raw : FEM_BC_raw;
    const FEM_CB_init = supportC === 'pinned' ? 0 : FEM_CB_raw;

    const unbalanced_B = FEM_BA + FEM_BC_init;
    const dist_BA = -unbalanced_B * DF_BA;
    const dist_BC = -unbalanced_B * DF_BC;
    const co_AB = 0.5 * dist_BA;
    const co_CB = supportC === 'fixed' ? 0.5 * dist_BC : 0;

    const M_AB = FEM_AB + co_AB;
    const M_BA = FEM_BA + dist_BA;
    const M_BC = FEM_BC_init + dist_BC;
    const M_CB = FEM_CB_init + co_CB;

    const R_A = (w1 * L1) / 2 + (M_AB + M_BA) / L1;
    const R_B_left = w1 * L1 - R_A;
    const R_B_right = P2 / 2 + (M_BC + M_CB) / L2;
    const R_C = P2 - R_B_right;
    const R_B = R_B_left + R_B_right;

    return {
      ok: true,
      warningsFa: [],
      warningsEn: [],
      results: [
        { id: 'DF_BA', labelFa: 'ضریب توزیع DF_BA', labelEn: 'Distribution Factor DF_BA', value: DF_BA, unit: '', decimals: 4, highlight: true },
        { id: 'DF_BC', labelFa: 'ضریب توزیع DF_BC', labelEn: 'Distribution Factor DF_BC', value: DF_BC, unit: '', decimals: 4, highlight: true },
        { id: 'unbal', labelFa: 'لنگر نامتعادل گره B (قبل از توزیع)', labelEn: 'Initial Unbalanced Moment at B', value: unbalanced_B, unit: 'kN·m', decimals: 2 },
        { id: 'M_AB', labelFa: 'لنگر نهایی M_AB', labelEn: 'Final Moment M_AB', value: M_AB, unit: 'kN·m', decimals: 2 },
        { id: 'M_BA', labelFa: 'لنگر نهایی M_BA (تکیه‌گاه B)', labelEn: 'Final Moment M_BA', value: M_BA, unit: 'kN·m', decimals: 2, highlight: true },
        { id: 'M_BC', labelFa: 'لنگر نهایی M_BC (تکیه‌گاه B)', labelEn: 'Final Moment M_BC', value: M_BC, unit: 'kN·m', decimals: 2 },
        { id: 'M_CB', labelFa: 'لنگر نهایی M_CB', labelEn: 'Final Moment M_CB', value: M_CB, unit: 'kN·m', decimals: 2 },
        { id: 'R_A', labelFa: 'واکنش تکیه‌گاه A', labelEn: 'Reaction R_A', value: R_A, unit: 'kN', decimals: 2 },
        { id: 'R_B', labelFa: 'واکنش تکیه‌گاه B', labelEn: 'Reaction R_B', value: R_B, unit: 'kN', decimals: 2 },
        { id: 'R_C', labelFa: 'واکنش تکیه‌گاه C', labelEn: 'Reaction R_C', value: R_C, unit: 'kN', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. سختی خمشی نسبی و ضرایب توزیع در گره B',
          labelEn: '1. Relative Stiffnesses & Distribution Factors at B',
          eqLatex: `k_{BA}=${k_BA.toFixed(4)},\\;k_{BC}=${k_BC.toFixed(4)} \\implies DF_{BA}=${DF_BA.toFixed(4)},\\;DF_{BC}=${DF_BC.toFixed(4)}`,
        },
        {
          labelFa: '۲. بالانس گره B و انتقال نصف لنگر توزیع‌شده (COF = 0.5)',
          labelEn: '2. Joint B Balance & 50% Carry-Over Moments',
          eqLatex: `\\Delta M_B=${unbalanced_B.toFixed(2)},\\;Dist_{BA}=${dist_BA.toFixed(2)},\\;Dist_{BC}=${dist_BC.toFixed(2)},\\;CO_{BA\\to AB}=${co_AB.toFixed(2)}`,
        },
        {
          labelFa: '۳. جمع لنگرهای نهایی و کنترل تعادل گره B',
          labelEn: '3. Final End Moments & Joint B Equilibrium',
          eqLatex: `M_{AB}=${M_AB.toFixed(2)},\\;M_{BA}=${M_BA.toFixed(2)},\\;M_{BC}=${M_BC.toFixed(2)},\\;M_{CB}=${M_CB.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}`,
        },
      ],
    };
  }

  // mode === 'influence_line'
  const L = raw.L_m ?? 12;
  const x0 = raw.x0_m ?? 4;
  const P_live = raw.P_live_kN ?? 120;
  const w_live = raw.w_live_kNm ?? 15;

  if (!allFinite([L, x0, P_live, w_live])) {
    return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
  }
  if (L <= 0) {
    return invalid('طول دهانه L باید بزرگ‌تر از صفر باشد.', 'Span length L must be > 0.');
  }
  if (x0 <= 0 || x0 >= L) {
    return invalid('موقعیت مقطع x0 باید اکیداً بین ۰ و L باشد (0 < x0 < L).', 'Section position x0 must strictly satisfy 0 < x0 < L.');
  }

  const ilRA_at_x0 = (L - x0) / L;
  const ilRB_at_x0 = x0 / L;
  const ilV_left = -x0 / L;
  const ilV_right = (L - x0) / L;
  const ilM_peak = (x0 * (L - x0)) / L;

  // Area under IL(V) lobes and IL(M) triangle
  const areaV_neg = 0.5 * x0 * Math.abs(ilV_left);
  const areaV_pos = 0.5 * (L - x0) * ilV_right;
  const areaM_pos = 0.5 * L * ilM_peak;

  // Max envelopes from moving P_live + pattern uniform load w_live
  const V_pos_max = Math.abs(P_live) * ilV_right + Math.abs(w_live) * areaV_pos;
  const V_neg_max = -(Math.abs(P_live) * Math.abs(ilV_left) + Math.abs(w_live) * areaV_neg);
  const M_max = Math.abs(P_live) * ilM_peak + Math.abs(w_live) * areaM_pos;

  return {
    ok: true,
    warningsFa: [],
    warningsEn: [],
    results: [
      { id: 'ilRA', labelFa: 'مختصه خط تأثیر R_A در x₀', labelEn: 'IL(R_A) Ordinate at x₀', value: ilRA_at_x0, unit: 'kN/kN', decimals: 4 },
      { id: 'ilRB', labelFa: 'مختصه خط تأثیر R_B در x₀', labelEn: 'IL(R_B) Ordinate at x₀', value: ilRB_at_x0, unit: 'kN/kN', decimals: 4 },
      { id: 'ilV_left', labelFa: 'مختصه خط تأثیر V(x₀⁻)', labelEn: 'IL(V) Left Jump x₀⁻', value: ilV_left, unit: 'kN/kN', decimals: 4 },
      { id: 'ilV_right', labelFa: 'مختصه خط تأثیر V(x₀⁺)', labelEn: 'IL(V) Right Jump x₀⁺', value: ilV_right, unit: 'kN/kN', decimals: 4 },
      { id: 'ilM_peak', labelFa: 'قله خط تأثیر لنگر M(x₀)', labelEn: 'Peak IL(M) at x₀', value: ilM_peak, unit: 'm', decimals: 3, highlight: true },
      { id: 'V_pos_max', labelFa: 'بیشینه برش مثبت V⁺ در x₀', labelEn: 'Max Positive Shear V⁺', value: V_pos_max, unit: 'kN', decimals: 2, highlight: true },
      { id: 'V_neg_max', labelFa: 'بیشینه برش منفی V⁻ در x₀', labelEn: 'Max Negative Shear V⁻', value: V_neg_max, unit: 'kN', decimals: 2 },
      { id: 'M_max', labelFa: 'بیشینه لنگر خمشی M_max در x₀', labelEn: 'Max Bending Moment M_max', value: M_max, unit: 'kN·m', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. قله خط تأثیر برش در مقطع x₀ (پرش کل برابر ۱.۰)',
        labelEn: '1. Shear Influence Line Ordinates at x₀ (Total Jump = 1.0)',
        eqLatex: `IL_V(x_0^-)=-\\frac{x_0}{L}=${ilV_left.toFixed(4)},\\quad IL_V(x_0^+)=\\frac{L-x_0}{L}=${ilV_right.toFixed(4)},\\quad \\Delta=1.000`,
      },
      {
        labelFa: '۲. قله خط تأثیر لنگر خمشی و مساحت زیر نمودار',
        labelEn: '2. Moment Influence Line Peak & Area',
        eqLatex: `IL_M(x_0)=\\frac{x_0(L-x_0)}{L}=${ilM_peak.toFixed(3)}\\;\\text{m},\\quad A_M=\\frac{1}{2}L\\cdot IL_M=${areaM_pos.toFixed(3)}\\;\\text{m}^2`,
      },
      {
        labelFa: '۳. پوش حداکثر برش و لنگر تحت بار متمرکز و گسترده زنده',
        labelEn: '3. Maximum Live-Load Shear & Moment Envelopes',
        eqLatex: `V_{x_0}^+=${V_pos_max.toFixed(2)}\\;\\text{kN},\\quad V_{x_0}^-=${V_neg_max.toFixed(2)}\\;\\text{kN},\\quad M_{\\max}=${M_max.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}`,
      },
    ],
  };
}
