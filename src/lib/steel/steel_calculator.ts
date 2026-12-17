/**
 * Structural Steel Design & Connections Solver Engine (Faculty 6 — Phase 7)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (mm, m, MPa = N/mm², kN, kN·m).
 * Educational Analysis — Not a substitute for official AISC 360 / National Steel Design Codes.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { SteelModeId } from '../../contracts/calculator_modes';
export type { SteelModeId };

export interface SteelLabInputs {
  // Common Material
  Fy_MPa?: number;
  Fu_MPa?: number;
  E_GPa?: number;
  // Tension Member
  Ag_mm2?: number;
  t_plate_mm?: number;
  n_bolts_sec?: number;
  d_bolt_mm?: number;
  U_lag?: number;
  Agv_mm2?: number;
  Anv_mm2?: number;
  Ant_mm2?: number;
  Ubs?: number;
  Tu_kN?: number;
  // Compression Member
  KL_m?: number;
  r_min_mm?: number;
  bf_mm?: number;
  tf_mm?: number;
  Pu_kN?: number;
  // Beam LTB & Shear
  Zx_1e3mm3?: number;
  Sx_1e3mm3?: number;
  ry_mm?: number;
  J_1e3mm4?: number;
  ho_mm?: number;
  rts_mm?: number;
  Lb_m?: number;
  Cb?: number;
  d_beam_mm?: number;
  tw_mm?: number;
  Mu_kNm?: number;
  // Bolted & Welded Connections
  Fnv_MPa?: number;
  shear_planes?: number;
  N_bolts_tot?: number;
  Lc_mm?: number;
  Fexx_MPa?: number;
  w_weld_mm?: number;
  L_weld_mm?: number;
  // Plate Girder & Composite Column
  hw_mm?: number;
  a_stiff_mm?: number;
  fc_MPa?: number;
  Ac_mm2?: number;
  As_comp_mm2?: number;
  Is_1e6mm4?: number;
  Ic_1e6mm4?: number;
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

export function calcSteelLab(mode: SteelModeId, raw: SteelLabInputs): CalcOutput {
  const Fy = raw.Fy_MPa ?? 240;
  const Fu = raw.Fu_MPa ?? 370;
  const E_GPa = raw.E_GPa ?? 200;
  const E_MPa = E_GPa * 1000;

  if (!allFinite([Fy, Fu, E_GPa]) || Fy <= 100 || Fu < Fy || E_GPa <= 50) {
    return invalid(
      'مقادیر مصالح فولادی نامعتبر است: F_y > 100 MPa، F_u >= F_y و E > 50 GPa الزامی است.',
      'Invalid steel material parameters: Fy > 100 MPa, Fu >= Fy, and E > 50 GPa required.'
    );
  }

  if (mode === 'tension_member') {
    const Ag = raw.Ag_mm2 ?? 2800;
    const t = raw.t_plate_mm ?? 12;
    const nSec = raw.n_bolts_sec ?? 2;
    const dBolt = raw.d_bolt_mm ?? 20;
    const U = raw.U_lag ?? 0.85;
    const Agv = raw.Agv_mm2 ?? 2200;
    const Anv = raw.Anv_mm2 ?? 1672;
    const Ant = raw.Ant_mm2 ?? 736;
    const Ubs = raw.Ubs ?? 1.0;
    const Tu = raw.Tu_kN ?? 450;

    if (!allFinite([Ag, t, nSec, dBolt, U, Agv, Anv, Ant, Ubs, Tu])) {
      return invalid('ورودی عددی نامعتبر در تحلیل عضو کششی.', 'Invalid numeric input for tension member.');
    }
    if (Ag <= 0 || t <= 0 || nSec < 0 || dBolt <= 0 || U <= 0 || U > 1 || Agv < Anv || Anv < 0 || Ant < 0 || Ubs <= 0 || Tu < 0) {
      return invalid(
        'سطوح مقطع مثبت، 0 < U <= 1 و A_gv >= A_nv باید برقرار باشد.',
        'Positive areas, 0 < U <= 1, and Agv >= Anv required.'
      );
    }

    // Standard bolt hole = d + 2 mm (clearance + damage allowance: d + 2 or d + 3; using d + 2 mm standard SI)
    const dEff = dBolt + 2;
    const An = Ag - nSec * dEff * t;
    if (An <= 0) {
      return invalid('مساحت خالص (A_n) منفی یا صفر است؛ تعداد یا قطر سوراخ‌ها را کاهش دهید.', 'Net area An <= 0; reduce holes or increase gross section.');
    }
    const Ae = U * An;

    const phiPn_yield = 0.90 * Fy * Ag * 1e-3;
    const phiPn_rupture = 0.75 * Fu * Ae * 1e-3;
    const Rn_bs_1 = (0.60 * Fu * Anv + Ubs * Fu * Ant) * 1e-3;
    const Rn_bs_2 = (0.60 * Fy * Agv + Ubs * Fu * Ant) * 1e-3;
    const phiPn_block = 0.75 * Math.min(Rn_bs_1, Rn_bs_2);

    const phiPn_gov = Math.min(phiPn_yield, phiPn_rupture, phiPn_block);
    const util = phiPn_gov > 1e-6 ? Tu / phiPn_gov : 999;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (util > 1.0) {
      warningsFa.push(`نیروی کششی تقاضا (T_u = ${Tu.toFixed(1)} kN) از ظرفیت حاکم (${phiPn_gov.toFixed(1)} kN) بیشتر است.`);
      warningsEn.push(`Factored tension demand Tu (${Tu.toFixed(1)} kN) exceeds governing capacity (${phiPn_gov.toFixed(1)} kN).`);
    }
    if (phiPn_block < phiPn_yield && phiPn_block < phiPn_rupture) {
      warningsFa.push('حالت گسیختگی برش بلوکی (Block Shear) بر تسلیم مقطع ناخالص و گسیختگی مقطع خالص حاکم شده است.');
      warningsEn.push('Block shear rupture governs over gross yielding and net section fracture.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'An', labelFa: 'مساحت خالص مقطع (A_n)', labelEn: 'Net Area A_n', value: An, unit: 'mm²', decimals: 0 },
        { id: 'Ae', labelFa: 'مساحت خالص مؤثر (A_e = U A_n)', labelEn: 'Effective Net Area A_e', value: Ae, unit: 'mm²', decimals: 0 },
        { id: 'phiYield', labelFa: 'ظرفیت تسلیم مقطع ناخالص (0.90 F_y A_g)', labelEn: 'Gross Yielding Capacity', value: phiPn_yield, unit: 'kN', decimals: 1 },
        { id: 'phiRupt', labelFa: 'ظرفیت گسیختگی خالص (0.75 F_u A_e)', labelEn: 'Net Fracture Capacity', value: phiPn_rupture, unit: 'kN', decimals: 1 },
        { id: 'phiBlock', labelFa: 'ظرفیت برش بلوکی (0.75 R_n,bs)', labelEn: 'Block Shear Capacity', value: phiPn_block, unit: 'kN', decimals: 1 },
        { id: 'phiGov', labelFa: 'ظرفیت طراحی حاکم کششی (φP_n)', labelEn: 'Governing Tension Capacity φP_n', value: phiPn_gov, unit: 'kN', decimals: 1, highlight: true },
        { id: 'util', labelFa: 'نسبت بهره‌برداری (T_u / φP_n)', labelEn: 'Utilization Ratio', value: util, unit: '', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مساحت خالص و مؤثر و کنترل تسلیم مقطع ناخالص و گسیختگی مقطع خالص',
          labelEn: '1. Net/Effective Area, Gross Yielding & Net Rupture Checks',
          eqLatex: `A_n = ${Ag.toFixed(0)} - ${nSec}(${dEff})(${t}) = ${An.toFixed(0)}\\;\\text{mm}^2,\\quad \\phi P_{n,y} = ${phiPn_yield.toFixed(1)}\\;\\text{kN},\\quad \\phi P_{n,u} = ${phiPn_rupture.toFixed(1)}\\;\\text{kN}`,
        },
        {
          labelFa: '۲. برش بلوکی (Block Shear) و انتخاب کمترین ظرفیت حاکم',
          labelEn: '2. Block Shear Strength & Governing Tension Resistance',
          eqLatex: `\\phi R_{n,\\text{bs}} = 0.75\\min(${Rn_bs_1.toFixed(1)},\\,${Rn_bs_2.toFixed(1)}) = ${phiPn_block.toFixed(1)}\\;\\text{kN} \\implies \\phi P_n = ${phiPn_gov.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'compression_member') {
    const Ag = raw.Ag_mm2 ?? 7680;
    const KL = raw.KL_m ?? 4.2;
    const rMin = raw.r_min_mm ?? 52;
    const bf = raw.bf_mm ?? 210;
    const tf = raw.tf_mm ?? 13.5;
    const Pu = raw.Pu_kN ?? 1100;

    if (!allFinite([Ag, KL, rMin, bf, tf, Pu]) || Ag <= 0 || KL <= 0 || rMin <= 0 || bf <= 0 || tf <= 0 || Pu < 0) {
      return invalid('پارامترهای ستون (A_g, KL, r_min, b_f, t_f > 0 و P_u >= 0) باید مثبت و معتبر باشند.', 'Valid positive compression geometry and Pu >= 0 required.');
    }

    const slenderness = (KL * 1000) / rMin;
    const Fe = (Math.PI * Math.PI * E_MPa) / (slenderness * slenderness);
    const limitSlend = 4.71 * Math.sqrt(E_MPa / Fy);
    const isInelastic = slenderness <= limitSlend;
    const Fcr = isInelastic ? Math.pow(0.658, Fy / Fe) * Fy : 0.877 * Fe;
    const Pn = Fcr * Ag * 1e-3;
    const phiPn = 0.90 * Pn;
    const util = phiPn > 1e-6 ? Pu / phiPn : 999;

    const lambdaFlange = bf / (2 * tf);
    const lambdaR_flange = 0.56 * Math.sqrt(E_MPa / Fy);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (slenderness > 200) {
      warningsFa.push(`ضریب لاغری ستون (KL/r = ${slenderness.toFixed(1)}) از سقف متعارف ۲۰۰ برای اعضای فشاری عبور کرده است.`);
      warningsEn.push(`Slenderness KL/r = ${slenderness.toFixed(1)} exceeds recommended compression limit of 200.`);
    }
    if (lambdaFlange > lambdaR_flange) {
      warningsFa.push(`نسبت پهنا به ضخامت بال (b_f/2t_f = ${lambdaFlange.toFixed(1)}) از حد غیرلاغر ${lambdaR_flange.toFixed(1)} بیشتر است؛ کاهش کمانش موضعی بال الزامی است.`);
      warningsEn.push(`Flange width-thickness ratio (${lambdaFlange.toFixed(1)}) exceeds non-slender limit (${lambdaR_flange.toFixed(1)}).`);
    }
    if (util > 1.0) {
      warningsFa.push(`بار محوری ضریب‌دار (P_u = ${Pu.toFixed(1)} kN) از ظرفیت طراحی ستون (${phiPn.toFixed(1)} kN) بیشتر است.`);
      warningsEn.push(`Axial demand Pu exceeds design column strength φPn.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'klr', labelFa: 'ضریب لاغری کلی (KL/r)', labelEn: 'Governing Slenderness KL/r', value: slenderness, unit: '', decimals: 1, highlight: true },
        { id: 'Fe', labelFa: 'تنش کمانش الاستیک اویلر (F_e)', labelEn: 'Euler Elastic Stress F_e', value: Fe, unit: 'MPa', decimals: 1 },
        { id: 'Fcr', labelFa: 'تنش بحرانی کمانش AISC (F_cr)', labelEn: 'AISC Critical Buckling Stress F_cr', value: Fcr, unit: 'MPa', decimals: 1, highlight: true },
        { id: 'Pn', labelFa: 'مقاومت فشاری اسمی (P_n)', labelEn: 'Nominal Compressive Strength P_n', value: Pn, unit: 'kN', decimals: 1 },
        { id: 'phiPn', labelFa: 'مقاومت فشاری طراحی (φ_c P_n = 0.90 P_n)', labelEn: 'Design Strength φ_c P_n', value: phiPn, unit: 'kN', decimals: 1, highlight: true },
        { id: 'flangeRatio', labelFa: 'لاغری موضعی بال (b_f / 2t_f)', labelEn: 'Flange Slenderness b_f/2t_f', value: lambdaFlange, unit: '', decimals: 1 },
        { id: 'util', labelFa: 'نسبت بهره‌برداری (P_u / φ_c P_n)', labelEn: 'Utilization Ratio', value: util, unit: '', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. ضریب لاغری و تنش کمانش الاستیک اویلر F_e',
          labelEn: '1. Slenderness Ratio & Elastic Buckling Stress F_e',
          eqLatex: `\\frac{KL}{r} = \\frac{${(KL * 1000).toFixed(0)}}{${rMin.toFixed(1)}} = ${slenderness.toFixed(1)},\\qquad F_e = \\frac{\\pi^2 E}{(KL/r)^2} = ${Fe.toFixed(1)}\\;\\text{MPa}`,
        },
        {
          labelFa: isInelastic
            ? '۲. کمانش غیرالاستیک (KL/r ≤ 4.71√(E/F_y)) و ظرفیت طراحی'
            : '۲. کمانش الاستیک (KL/r > 4.71√(E/F_y)) و ظرفیت طراحی',
          labelEn: isInelastic
            ? '2. Inelastic Flexural Buckling & Factored Strength'
            : '2. Elastic Flexural Buckling & Factored Strength',
          eqLatex: isInelastic
            ? `F_{cr} = \\left(0.658^{F_y/F_e}\\right)F_y = ${Fcr.toFixed(1)}\\;\\text{MPa},\\qquad \\phi_c P_n = 0.90\\,F_{cr}A_g = ${phiPn.toFixed(1)}\\;\\text{kN}`
            : `F_{cr} = 0.877\\,F_e = ${Fcr.toFixed(1)}\\;\\text{MPa},\\qquad \\phi_c P_n = 0.90\\,F_{cr}A_g = ${phiPn.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'beam_ltb') {
    const Zx_1e3 = raw.Zx_1e3mm3 ?? 980;
    const Sx_1e3 = raw.Sx_1e3mm3 ?? 865;
    const ry = raw.ry_mm ?? 41;
    const J_1e3 = raw.J_1e3mm4 ?? 480;
    const ho = raw.ho_mm ?? 348;
    const rts = raw.rts_mm ?? 48;
    const Lb = raw.Lb_m ?? 4.0;
    const Cb = raw.Cb ?? 1.0;
    const dBeam = raw.d_beam_mm ?? 360;
    const tw = raw.tw_mm ?? 8.0;
    const Mu = raw.Mu_kNm ?? 165;

    if (!allFinite([Zx_1e3, Sx_1e3, ry, J_1e3, ho, rts, Lb, Cb, dBeam, tw, Mu]) || Zx_1e3 <= 0 || Sx_1e3 <= 0 || ry <= 0 || J_1e3 <= 0 || ho <= 0 || rts <= 0 || Lb <= 0 || Cb < 1.0 || dBeam <= 0 || tw <= 0 || Mu < 0) {
      return invalid('پارامترهای تیر (Z_x, S_x, r_y, J, h_o, r_ts, L_b > 0 و C_b >= 1.0) نامعتبر است.', 'Invalid steel beam LTB parameters.');
    }

    const Zx = Zx_1e3 * 1e3;
    const Sx = Sx_1e3 * 1e3;
    const J = J_1e3 * 1e3;
    const Lb_mm = Lb * 1000;

    const Mp_kNm = Fy * Zx * 1e-6;
    const Mr_kNm = 0.7 * Fy * Sx * 1e-6;
    const Lp_mm = 1.76 * ry * Math.sqrt(E_MPa / Fy);

    // AISC F2-6 Lr exact form (c = 1 for doubly symmetric I-shapes)
    const term = (J * 1.0) / (Sx * ho);
    const ratioRatio = (0.7 * Fy) / E_MPa;
    const Lr_mm =
      1.95 *
      rts *
      (E_MPa / (0.7 * Fy)) *
      Math.sqrt(term + Math.sqrt(term * term + 6.76 * ratioRatio * ratioRatio));

    let Mn_kNm = Mp_kNm;
    let zoneFa = 'ناحیه ۱: پلاستیک کامل (بدون کمانش جانبی–پیچشی)';
    let zoneEn = 'Zone 1: Full Plastic Moment (Lb <= Lp)';

    if (Lb_mm > Lp_mm && Lb_mm <= Lr_mm) {
      Mn_kNm = Math.min(Mp_kNm, Cb * (Mp_kNm - (Mp_kNm - Mr_kNm) * ((Lb_mm - Lp_mm) / (Lr_mm - Lp_mm))));
      zoneFa = 'ناحیه ۲: کمانش جانبی–پیچشی غیرالاستیک';
      zoneEn = 'Zone 2: Inelastic LTB (Lp < Lb <= Lr)';
    } else if (Lb_mm > Lr_mm) {
      const slendRts = Lb_mm / rts;
      const Fcr =
        ((Cb * Math.PI * Math.PI * E_MPa) / (slendRts * slendRts)) *
        Math.sqrt(1 + 0.078 * term * slendRts * slendRts);
      Mn_kNm = Math.min(Mp_kNm, Fcr * Sx * 1e-6);
      zoneFa = 'ناحیه ۳: کمانش جانبی–پیچشی الاستیک';
      zoneEn = 'Zone 3: Elastic LTB (Lb > Lr)';
    }

    const phiMn_kNm = 0.90 * Mn_kNm;
    const Aw = dBeam * tw;
    const hOverTw = dBeam / tw;
    const webCompactLim = 2.24 * Math.sqrt(E_MPa / Fy);
    let phiV = 1.0;
    let Cv1 = 1.0;
    if (hOverTw > webCompactLim) {
      // AISC 360 G2.1(b) for unstiffened webs (kv = 5.34)
      phiV = 0.90;
      const kv = 5.34;
      const cvLim = 1.10 * Math.sqrt((kv * E_MPa) / Fy);
      Cv1 = hOverTw <= cvLim ? 1.0 : cvLim / hOverTw;
    }
    const phiVn_kN = phiV * 0.60 * Fy * Aw * Cv1 * 1e-3;
    const util = phiMn_kNm > 1e-6 ? Mu / phiMn_kNm : 999;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (util > 1.0) {
      warningsFa.push(`لنگر تقاضا (M_u = ${Mu.toFixed(1)} kN·m) از ظرفیت خمشی طراحی (φ_b M_n = ${phiMn_kNm.toFixed(1)} kN·m) بزرگ‌تر است.`);
      warningsEn.push(`Factored moment Mu exceeds design flexural strength φMn.`);
    }
    if (Lb_mm > Lp_mm) {
      warningsFa.push(`${zoneFa}: کاهش طول مهار نشده جانبی یا استفاده از C_b > 1 ظرفیت خمشی را تا M_p بازیابی می‌کند.`);
      warningsEn.push(`${zoneEn}: bracing compression flange closer to Lp recovers full plastic strength Mp.`);
    }
    if (hOverTw > webCompactLim) {
      warningsFa.push(`لاغری جان (d/t_w = ${hOverTw.toFixed(1)} > ${webCompactLim.toFixed(1)}) از حد فشردگی AISC G2.1 فراتر رفت؛ ضرایب φ_v = 0.90 و C_v1 = ${Cv1.toFixed(3)} اعمال شد.`);
      warningsEn.push(`Web slenderness (d/tw = ${hOverTw.toFixed(1)} > ${webCompactLim.toFixed(1)}) exceeds AISC G2.1(a); φv = 0.90 and Cv1 = ${Cv1.toFixed(3)} applied.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Mp', labelFa: 'لنگر پلاستیک مقطع (M_p = F_y Z_x)', labelEn: 'Plastic Moment M_p', value: Mp_kNm, unit: 'kN·m', decimals: 1 },
        { id: 'Lp', labelFa: 'طول حد مهار جانبی پلاستیک (L_p)', labelEn: 'Plastic Unbraced Limit L_p', value: Lp_mm / 1000, unit: 'm', decimals: 2 },
        { id: 'Lr', labelFa: 'طول حد کمانش الاستیک (L_r)', labelEn: 'Elastic LTB Limit L_r', value: Lr_mm / 1000, unit: 'm', decimals: 2 },
        { id: 'Mn', labelFa: 'مقاومت خمشی اسمی تیر (M_n)', labelEn: 'Nominal Flexural Capacity M_n', value: Mn_kNm, unit: 'kN·m', decimals: 1 },
        { id: 'phiMn', labelFa: 'مقاومت خمشی طراحی (0.90 M_n)', labelEn: 'Design Flexural Capacity φ_b M_n', value: phiMn_kNm, unit: 'kN·m', decimals: 1, highlight: true },
        { id: 'phiVn', labelFa: `ظرفیت برشی جان (φ_v V_n، C_v1=${Cv1.toFixed(2)})`, labelEn: `Web Shear Capacity (Cv1=${Cv1.toFixed(2)})`, value: phiVn_kN, unit: 'kN', decimals: 1 },
        { id: 'util', labelFa: 'نسبت بهره‌برداری (M_u / φ_b M_n)', labelEn: 'Utilization Ratio', value: util, unit: '', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. طول‌های مرزی L_p و L_r و لنگر پلاستیک M_p (AISC F2)',
          labelEn: '1. Plastic Moment M_p and LTB Unbraced Limits Lp & Lr',
          eqLatex: `M_p = F_y Z_x = ${Mp_kNm.toFixed(1)}\\;\\text{kN}\\cdot\\text{m},\\qquad L_p = ${(Lp_mm / 1000).toFixed(2)}\\;\\text{m},\\qquad L_r = ${(Lr_mm / 1000).toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. ارزیابی M_n با ضریب گرادیان لنگر C_b و برش جان V_n',
          labelEn: '2. Nominal LTB Moment Strength & Web Shear Capacity',
          eqLatex: `L_b = ${Lb.toFixed(2)}\\;\\text{m},\\; C_b=${Cb.toFixed(2)} \\implies \\phi_b M_n = ${phiMn_kNm.toFixed(1)}\\;\\text{kN}\\cdot\\text{m},\\qquad \\phi_v V_n = ${phiVn_kN.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'bolted_weld') {
    const dBolt = raw.d_bolt_mm ?? 20;
    const Fnv = raw.Fnv_MPa ?? 372;
    const mPlanes = raw.shear_planes ?? 1;
    const nBolts = raw.N_bolts_tot ?? 4;
    const tPlate = raw.t_plate_mm ?? 10;
    const Lc = raw.Lc_mm ?? 28;
    const Fexx = raw.Fexx_MPa ?? 480;
    const wWeld = raw.w_weld_mm ?? 8;
    const Lw = raw.L_weld_mm ?? 320;
    const Vu = raw.Pu_kN ?? 360;

    if (!allFinite([dBolt, Fnv, mPlanes, nBolts, tPlate, Lc, Fexx, wWeld, Lw, Vu]) || dBolt <= 0 || Fnv <= 0 || mPlanes < 1 || nBolts < 1 || tPlate <= 0 || Lc <= 0 || Fexx <= 0 || wWeld <= 0 || Lw <= 0 || Vu < 0) {
      return invalid('ابعاد پیچ، ساق جوش و تنش‌های اسمی اتصال باید مثبت و معتبر باشند.', 'Valid positive bolt/weld geometry and nominal strength inputs required.');
    }

    const Ab = (Math.PI * dBolt * dBolt) / 4;
    const phiRn_boltShear = 0.75 * mPlanes * Fnv * Ab * 1e-3;
    const phiRn_bearing = 0.75 * Math.min(1.2 * Lc * tPlate * Fu, 2.4 * dBolt * tPlate * Fu) * 1e-3;
    const phiRn_oneBolt = Math.min(phiRn_boltShear, phiRn_bearing);
    const phiRn_boltGroup = nBolts * phiRn_oneBolt;

    // Fillet weld capacity (AISC J2-4)
    const te = 0.7071 * wWeld;
    const qw_Nmm = 0.75 * 0.60 * Fexx * te; // N/mm = kN/m
    const phiRn_weld = qw_Nmm * Lw * 1e-3;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (phiRn_bearing < phiRn_boltShear) {
      warningsFa.push('لهیدگی/پارگی ورق (Bearing/Tearout) بر برش تک‌پیچ حاکم شده است؛ افزایش ضخامت ورق یا فاصله لبه‌ای L_c بررسی شود.');
      warningsEn.push('Plate bearing/tearout governs over bolt shear; verify plate thickness or edge distance Lc.');
    }
    if (Vu > phiRn_boltGroup) {
      warningsFa.push(`نیروی تقاضا (${Vu.toFixed(1)} kN) از ظرفیت گروه پیچ‌ها (${phiRn_boltGroup.toFixed(1)} kN) بیشتر است.`);
      warningsEn.push(`Applied shear exceeds bolted group capacity.`);
    }
    if (Vu > phiRn_weld) {
      warningsFa.push(`نیروی تقاضا (${Vu.toFixed(1)} kN) از ظرفیت جوش گوشه (${phiRn_weld.toFixed(1)} kN) بیشتر است.`);
      warningsEn.push(`Applied shear exceeds fillet weld capacity.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'phiBoltShear', labelFa: 'ظرفیت برشی یک پیچ (0.75 m F_nv A_b)', labelEn: 'Single Bolt Shear Strength', value: phiRn_boltShear, unit: 'kN', decimals: 1 },
        { id: 'phiBoltBear', labelFa: 'ظرفیت لهیدگی/پارگی یک پیچ', labelEn: 'Single Bolt Bearing Strength', value: phiRn_bearing, unit: 'kN', decimals: 1 },
        { id: 'phiBoltGroup', labelFa: 'ظرفیت کل گروه پیچ (φR_n,bolts)', labelEn: 'Total Bolt Group Capacity', value: phiRn_boltGroup, unit: 'kN', decimals: 1, highlight: true },
        { id: 'te_weld', labelFa: 'ضخامت گلوی مؤثر جوش (0.707 w)', labelEn: 'Fillet Weld Effective Throat t_e', value: te, unit: 'mm', decimals: 2 },
        { id: 'qw_weld', labelFa: 'مقاومت طراحی واحد طول جوش (q_w)', labelEn: 'Weld Capacity per mm', value: qw_Nmm / 1000, unit: 'kN/mm', decimals: 3 },
        { id: 'phiWeld', labelFa: 'ظرفیت کل خط جوش (φR_n,weld)', labelEn: 'Total Fillet Weld Capacity', value: phiRn_weld, unit: 'kN', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. ظرفیت برش و لهیدگی یک پیچ و کل گروه پیچ‌ها',
          labelEn: '1. Single-Bolt Shear vs. Bearing & Bolt Group Strength',
          eqLatex: `\\phi r_n = \\min(${phiRn_boltShear.toFixed(1)},\\,${phiRn_bearing.toFixed(1)}) = ${phiRn_oneBolt.toFixed(1)}\\;\\text{kN} \\implies \\phi R_{n,\\text{group}} = ${nBolts}\\times ${phiRn_oneBolt.toFixed(1)} = ${phiRn_boltGroup.toFixed(1)}\\;\\text{kN}`,
        },
        {
          labelFa: '۲. گلوی مؤثر جوش گوشه و ظرفیت کل برحسب طول جوش L_w',
          labelEn: '2. Fillet Weld Effective Throat & Total Weld Strength',
          eqLatex: `t_e = 0.707\\,w = ${te.toFixed(2)}\\;\\text{mm},\\qquad \\phi R_{n,\\text{weld}} = 0.75(0.60 F_{EXX})t_e L_w = ${phiRn_weld.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  // mode === 'composite_plate'
  const hw = raw.hw_mm ?? 1100;
  const tw = raw.tw_mm ?? 10;
  const aStiff = raw.a_stiff_mm ?? 1350;
  const bf = raw.bf_mm ?? 360;
  const tf = raw.tf_mm ?? 22;
  const fc = raw.fc_MPa ?? 30;
  const AsComp = raw.As_comp_mm2 ?? 9400;
  const Ac = raw.Ac_mm2 ?? 160000;
  const Is_1e6 = raw.Is_1e6mm4 ?? 210;
  const Ic_1e6 = raw.Ic_1e6mm4 ?? 3100;

  if (!allFinite([hw, tw, aStiff, bf, tf, fc, AsComp, Ac, Is_1e6, Ic_1e6]) || hw <= 0 || tw <= 0 || aStiff <= 0 || bf <= 0 || tf <= 0 || fc <= 10 || AsComp <= 0 || Ac <= 0 || Is_1e6 <= 0 || Ic_1e6 <= 0) {
    return invalid('ابعاد تیرورق و ستون مرکب باید همگی مثبت و معتبر باشند.', 'Valid positive plate girder and composite column inputs required.');
  }

  // Plate girder web slenderness & elastic/inelastic shear coefficient kv
  const hw_tw = hw / tw;
  const kv = aStiff / hw <= 3.0 ? 5 + 5 / Math.pow(aStiff / hw, 2) : 5.34;
  const lim1 = 1.10 * Math.sqrt((kv * E_MPa) / Fy);
  const lim2 = 1.37 * Math.sqrt((kv * E_MPa) / Fy);
  const Cv1 = hw_tw <= lim1 ? 1.0 : hw_tw <= lim2 ? lim1 / hw_tw : (1.51 * kv * E_MPa) / (hw_tw * hw_tw * Fy);
  const Aw = hw * tw;
  const phiVn_pg = 0.90 * 0.60 * Fy * Aw * Cv1 * 1e-3;
  const Mflange_kNm = bf * tf * Fy * (hw + tf) * 1e-6;

  // Composite column (AISC I2) squash load P_no and effective EI
  const Pno_kN = (Fy * AsComp + 0.85 * fc * Ac) * 1e-3;
  const Ec_MPa = 4700 * Math.sqrt(fc);
  const rho_s = AsComp / (AsComp + Ac);
  const C3 = Math.min(0.9, 0.45 + 3 * rho_s);
  const EI_eff_MNm2 = (E_MPa * Is_1e6 * 1e6 + C3 * Ec_MPa * Ic_1e6 * 1e6) * 1e-12; // N·mm² -> 1e12 -> MN·m²

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (hw_tw > 260) {
    warningsFa.push(`لاغری جان تیرورق (h_w/t_w = ${hw_tw.toFixed(0)}) از ۲۶۰ بزرگ‌تر است؛ سخت‌کننده عرضی یا افزایش ضخامت جان ضروری است.`);
    warningsEn.push(`Plate girder web slenderness hw/tw (${hw_tw.toFixed(0)}) exceeds 260 without stiffeners.`);
  }
  if (rho_s < 0.01) {
    warningsFa.push(`نسبت فولاد در مقطع مرکب (${(rho_s * 100).toFixed(2)}%) از حداقل متعارف ۱٪ کمتر است.`);
    warningsEn.push(`Composite steel ratio (${(rho_s * 100).toFixed(2)}%) is below typical 1% AISC minimum.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'hwtw', labelFa: 'لاغری جان تیرورق (h_w / t_w)', labelEn: 'Plate Girder Web h_w/t_w', value: hw_tw, unit: '', decimals: 1 },
      { id: 'kv', labelFa: 'ضریب کمانش برشی جان (k_v)', labelEn: 'Web Shear Buckling Coeff k_v', value: kv, unit: '', decimals: 2 },
      { id: 'Cv1', labelFa: 'ضریب ظرفیت برشی جان (C_v1)', labelEn: 'Web Shear Coeff C_v1', value: Cv1, unit: '', decimals: 3 },
      { id: 'phiVn_pg', labelFa: 'ظرفیت برشی جان تیرورق (φ_v V_n)', labelEn: 'Girder Web Design Shear φ_v V_n', value: phiVn_pg, unit: 'kN', decimals: 1, highlight: true },
      { id: 'Mflange', labelFa: 'ظرفیت خمشی تقریبی بال‌های تیرورق', labelEn: 'Flange-Only Flexural Capacity', value: Mflange_kNm, unit: 'kN·m', decimals: 0 },
      { id: 'Pno_comp', labelFa: 'مقاومت فشاری خالص ستون مرکب (P_no)', labelEn: 'Composite Column Squash Load P_no', value: Pno_kN, unit: 'kN', decimals: 0, highlight: true },
      { id: 'EIeff', labelFa: 'سختی خمشی مؤثر ستون مرکب ((EI)_eff)', labelEn: 'Effective Composite Stiffness (EI)_eff', value: EI_eff_MNm2, unit: 'MN·m²', decimals: 1, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. ضریب کمانش برشی جان تیرورق با سخت‌کننده عرضی a و ظرفیت برش',
        labelEn: '1. Stiffened Web Shear Buckling Coefficient kv & Girder Shear Strength',
        eqLatex: `k_v = ${kv.toFixed(2)},\\quad C_{v1} = ${Cv1.toFixed(3)},\\qquad \\phi_v V_n = 0.90(0.60 F_y)(h_w t_w)C_{v1} = ${phiVn_pg.toFixed(1)}\\;\\text{kN}`,
      },
      {
        labelFa: '۲. ظرفیت فشاری خالص و سختی خمشی مؤثر ستون مرکب (AISC I2)',
        labelEn: '2. Composite Column Squash Strength & Effective Stiffness',
        eqLatex: `P_{no} = F_y A_s + 0.85 f'_c A_c = ${Pno_kN.toFixed(0)}\\;\\text{kN},\\qquad (EI)_{\\text{eff}} = E_s I_s + ${C3.toFixed(2)}\\,E_c I_c = ${EI_eff_MNm2.toFixed(1)}\\;\\text{MN}\\cdot\\text{m}^2`,
      },
    ],
  };
}
