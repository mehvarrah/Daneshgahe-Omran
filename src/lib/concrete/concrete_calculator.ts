/**
 * Concrete Technology & Reinforced Concrete Solver Engine (Faculty 5 — Phase 6)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (mm, m, MPa = N/mm², kN, kN·m, kg/m³).
 * Educational Analysis — Not a substitute for official ACI 318 / National Concrete Design Codes.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { ConcreteModeId } from '../../contracts/calculator_modes';
export type { ConcreteModeId };

export interface ConcreteLabInputs {
  // Mix Design
  fc_MPa?: number;
  wc_ratio?: number;
  W_water_kg?: number;
  W_CA_kg?: number;
  air_pct?: number;
  Gc?: number;
  G_CA?: number;
  G_FA?: number;
  // RC Beam Flexure & Shear
  b_mm?: number;
  d_mm?: number;
  fy_MPa?: number;
  As_mm2?: number;
  Mu_kNm?: number;
  Vu_kN?: number;
  Av_mm2?: number;
  // RC Column P-M
  h_mm?: number;
  dPrime_mm?: number;
  Ast_mm2?: number;
  c_na_mm?: number;
  // Anchorage, Deflection & Prestress
  db_mm?: number;
  psi_t?: number;
  psi_e?: number;
  confinement?: number;
  Ig_1e6mm4?: number;
  L_span_m?: number;
  w_ser_kNm?: number;
  xi_time?: number;
  rho_prime?: number;
  Pi_kN?: number;
  ep_mm?: number;
  Ac_mm2?: number;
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

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function getBeta1(fc: number): number {
  if (fc <= 28) return 0.85;
  return Math.max(0.65, 0.85 - (0.05 * (fc - 28)) / 7);
}

function getPhiFlexure(eps_t: number, eps_y: number): number {
  if (eps_t >= eps_y + 0.003) return 0.9;
  if (eps_t <= eps_y) return 0.65;
  return 0.65 + 0.25 * ((eps_t - eps_y) / 0.003);
}

export function calcConcreteLab(mode: ConcreteModeId, raw: ConcreteLabInputs): CalcOutput {
  if (mode === 'mix_design') {
    const fc = raw.fc_MPa ?? 30;
    const wc = raw.wc_ratio ?? 0.48;
    const Ww = raw.W_water_kg ?? 185;
    const Wca = raw.W_CA_kg ?? 1020;
    const airPct = raw.air_pct ?? 2.0;
    const Gc = raw.Gc ?? 3.15;
    const Gca = raw.G_CA ?? 2.68;
    const Gfa = raw.G_FA ?? 2.65;

    if (!allFinite([fc, wc, Ww, Wca, airPct, Gc, Gca, Gfa])) {
      return invalid('ورودی نامعتبر: مقادیر عددی طرح اختلاط را بررسی کنید.', 'Invalid numeric input for concrete mix design.');
    }
    if (fc <= 5 || wc <= 0.2 || wc > 0.9 || Ww <= 50 || Wca < 0 || airPct < 0 || airPct > 15 || Gc <= 1 || Gca <= 1 || Gfa <= 1) {
      return invalid(
        'مقاومت f′c > 5 MPa، نسبت آب به سیمان در (0.2, 0.9]، آب مخلوط > 50 kg و وزن‌های مخصوص > 1 الزامی است.',
        'f′c > 5 MPa, w/c in (0.2, 0.9], water > 50 kg/m³, and specific gravities > 1 required.'
      );
    }

    const Wc = Ww / wc;
    const Vc = Wc / (1000 * Gc);
    const Vw = Ww / 1000;
    const Vca = Wca / (1000 * Gca);
    const Vair = airPct / 100;
    const Vfa = 1 - (Vc + Vw + Vca + Vair);

    if (Vfa <= 0.05) {
      return invalid(
        'مجموع حجم خمیر، هوا و شن از ۰.۹۵ مترمکعب بیشتر شده و فضای کافی برای ماسه (سنگدانه ریز) باقی نمانده است.',
        'Paste + coarse aggregate + air exceeds 0.95 m³ leaving insufficient volume for fine aggregate.'
      );
    }

    const Wfa = Vfa * 1000 * Gfa;
    const unitWeight = Wc + Ww + Wca + Wfa;
    const Ec = 4700 * Math.sqrt(fc);
    const fr = 0.62 * Math.sqrt(fc);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (wc > 0.55) {
      warningsFa.push('نسبت آب به سیمان بیش از ۰.۵۵ است؛ در محیط‌های خورنده یا یخبندان نفوذپذیری و ریسک کاهش دوام بالاست.');
      warningsEn.push('w/c > 0.55 increases permeability and lowers durability in aggressive exposure.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'W_cement', labelFa: 'وزن سیمان مصرفی (W_c)', labelEn: 'Cement Mass W_c', value: Wc, unit: 'kg/m³', decimals: 1, highlight: true },
        { id: 'W_FA', labelFa: 'وزن ماسه SSD محاسبه‌شده (W_FA)', labelEn: 'Fine Aggregate (SSD) W_FA', value: Wfa, unit: 'kg/m³', decimals: 1, highlight: true },
        { id: 'unit_wt', labelFa: 'وزن مخصوص تئوریک بتن تازه', labelEn: 'Fresh Concrete Density', value: unitWeight, unit: 'kg/m³', decimals: 1 },
        { id: 'Ec', labelFa: 'مدول الاستیسیته ACI 318 (E_c)', labelEn: 'ACI Modulus of Elasticity E_c', value: Ec, unit: 'MPa', decimals: 0, highlight: true },
        { id: 'fr', labelFa: 'مدول گسیختگی کششی–خمشی (f_r)', labelEn: 'Modulus of Rupture f_r', value: fr, unit: 'MPa', decimals: 2 },
        { id: 'paste_vol', labelFa: 'حجم مطلق خمیر + هوا', labelEn: 'Paste + Air Volume', value: (Vc + Vw + Vair) * 100, unit: '%', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. وزن سیمان از نسبت w/c و روش حجم مطلق در ۱ مترمکعب (ACI 211)',
          labelEn: '1. Cement Content & ACI 211 Absolute Volume Balance in 1 m³',
          eqLatex: `W_c = \\frac{${Ww.toFixed(0)}}{${wc.toFixed(2)}} = ${Wc.toFixed(1)}\\;\\text{kg/m}^3,\\qquad V_{FA} = 1 - (${Vc.toFixed(3)} + ${Vw.toFixed(3)} + ${Vca.toFixed(3)} + ${Vair.toFixed(3)}) = ${Vfa.toFixed(3)}\\;\\text{m}^3`,
        },
        {
          labelFa: '۲. جرم ماسه SSD و خواص مکانیکی برآوردی (ACI 318)',
          labelEn: '2. Fine Aggregate Mass & Estimated Mechanical Properties',
          eqLatex: `W_{FA} = ${Wfa.toFixed(1)}\\;\\text{kg/m}^3,\\qquad E_c = 4700\\sqrt{${fc.toFixed(1)}} = ${Ec.toFixed(0)}\\;\\text{MPa},\\qquad f_r = ${fr.toFixed(2)}\\;\\text{MPa}`,
        },
      ],
    };
  }

  if (mode === 'rc_beam_flexure') {
    const b = raw.b_mm ?? 300;
    const d = raw.d_mm ?? 520;
    const fc = raw.fc_MPa ?? 30;
    const fy = raw.fy_MPa ?? 400;
    const As = raw.As_mm2 ?? 1570;
    const Mu = raw.Mu_kNm ?? 210;

    if (!allFinite([b, d, fc, fy, As, Mu])) {
      return invalid('ورودی نامعتبر: پارامترهای تیر بتن‌آرمه را بررسی کنید.', 'Invalid numeric input for RC beam flexure.');
    }
    if (b <= 0 || d <= 0 || fc <= 10 || fy <= 100 || As <= 0 || Mu < 0) {
      return invalid('عرض b، عمق مؤثر d، مقاومت f′c > 10، تنش تسلیم f_y > 100 و مساحت میلگرد > 0 باید باشند.', 'b, d, As > 0, f′c > 10 MPa, fy > 100 MPa, and Mu >= 0 required.');
    }

    const Es = 200000;
    const beta1 = getBeta1(fc);
    const rho = As / (b * d);
    const rhoMin = Math.max((0.25 * Math.sqrt(fc)) / fy, 1.4 / fy);
    const rhoBal = ((0.85 * beta1 * fc) / fy) * (600 / (600 + fy));
    const eps_y = fy / Es;

    // First assume yielding (fs = fy)
    let a = (As * fy) / (0.85 * fc * b);
    let c = a / beta1;
    let eps_t = 0.003 * ((d - c) / c);
    let fs = fy;

    if (eps_t < eps_y) {
      // Strain compatibility quadratic: 0.85*fc*beta1*b * c^2 + As*600 * c - 600*As*d = 0
      const A_q = 0.85 * fc * beta1 * b;
      const B_q = As * 600;
      const C_q = -600 * As * d;
      c = (-B_q + Math.sqrt(B_q * B_q - 4 * A_q * C_q)) / (2 * A_q);
      a = beta1 * c;
      eps_t = 0.003 * ((d - c) / c);
      fs = Es * eps_t;
    }

    const phi = getPhiFlexure(eps_t, eps_y);
    const Mn_kNm = (As * fs * (d - a / 2)) * 1e-6;
    const phiMn_kNm = phi * Mn_kNm;
    const util = phiMn_kNm > 1e-6 ? Mu / phiMn_kNm : 999;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (rho < rhoMin) {
      warningsFa.push(`درصد آرماتور کششی ρ = ${(rho * 100).toFixed(3)}% کمتر از حداقل آیین‌نامه‌ای ρ_min = ${(rhoMin * 100).toFixed(3)}% است (ریسک گسیختگی ترد هنگام ترک‌خوردگی).`);
      warningsEn.push(`Steel ratio ρ = ${(rho * 100).toFixed(3)}% is below ACI minimum ρ_min = ${(rhoMin * 100).toFixed(3)}%.`);
    }
    const epsTc = eps_y + 0.003;
    if (eps_t < epsTc) {
      warningsFa.push(`کرنش کششی میلگرد (ε_t = ${eps_t.toFixed(4)}) کمتر از آستانه کشش‌کنترل ACI 318-19 (ε_ty + 0.003 = ${epsTc.toFixed(4)}) است؛ مقطع در ناحیه انتقالی یا فشارکنترل قرار دارد.`);
      warningsEn.push(`Net tensile steel strain ε_t = ${eps_t.toFixed(4)} is below the ACI 318-19 tension-controlled limit (ε_ty + 0.003 = ${epsTc.toFixed(4)}).`);
    }
    if (util > 1.0) {
      warningsFa.push(`لنگر تقاضا (M_u = ${Mu.toFixed(1)} kN·m) از ظرفیت طراحی φM_n = ${phiMn_kNm.toFixed(1)} kN·m بیشتر است.`);
      warningsEn.push(`Factored demand M_u exceeds design capacity φM_n.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'rho_pct', labelFa: 'نسبت آرماتور کششی (ρ)', labelEn: 'Steel Ratio ρ', value: rho * 100, unit: '%', decimals: 3 },
        { id: 'rho_min_pct', labelFa: 'حداقل نسبت آرماتور (ρ_min)', labelEn: 'Minimum Steel Ratio ρ_min', value: rhoMin * 100, unit: '%', decimals: 3 },
        { id: 'a_mm', labelFa: 'ارتفاع بلوک فشاری ویتنی (a)', labelEn: 'Whitney Stress Block Depth a', value: a, unit: 'mm', decimals: 1 },
        { id: 'eps_t', labelFa: 'کرنش کششی میلگرد نهایی (ε_t)', labelEn: 'Net Tensile Strain ε_t', value: eps_t, unit: '', decimals: 4, highlight: true },
        { id: 'phi', labelFa: 'ضریب کاهش مقاومت خمشی (φ)', labelEn: 'Strength Reduction φ', value: phi, unit: '', decimals: 3 },
        { id: 'Mn', labelFa: 'ظرفیت لنگر اسمی مقطع (M_n)', labelEn: 'Nominal Moment Capacity M_n', value: Mn_kNm, unit: 'kN·m', decimals: 1 },
        { id: 'phiMn', labelFa: 'ظرفیت لنگر طراحی (φM_n)', labelEn: 'Design Flexural Capacity φM_n', value: phiMn_kNm, unit: 'kN·m', decimals: 1, highlight: true },
        { id: 'util', labelFa: 'نسبت بهره‌برداری (M_u / φM_n)', labelEn: 'Demand/Capacity Ratio', value: util, unit: '', decimals: 2, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. ارتفاع بلوک تنش معادل ویتنی (β₁) و عمق تار خنثی c',
          labelEn: '1. Whitney Stress Block Depth (a) & Neutral Axis Depth (c)',
          eqLatex: `\\beta_1 = ${beta1.toFixed(2)},\\qquad a = \\frac{A_s f_s}{0.85 f'_c b} = ${a.toFixed(1)}\\;\\text{mm},\\qquad c = \\frac{a}{\\beta_1} = ${c.toFixed(1)}\\;\\text{mm}`,
        },
        {
          labelFa: '۲. کنترل کرنش کششی ε_t و ضریب کاهش φ (ACI 318)',
          labelEn: '2. Tensile Strain Compatibility ε_t & Resistance Factor φ',
          eqLatex: `\\varepsilon_t = 0.003\\left(\\frac{d - c}{c}\\right) = ${eps_t.toFixed(4)},\\qquad \\phi = ${phi.toFixed(3)},\\qquad \\rho_b = ${(rhoBal * 100).toFixed(2)}\\%`,
        },
        {
          labelFa: '۳. ظرفیت خمشی اسمی و طراحی (φM_n)',
          labelEn: '3. Nominal and Design Flexural Strength',
          eqLatex: `M_n = A_s f_s\\left(d - \\frac{a}{2}\\right) = ${Mn_kNm.toFixed(1)}\\;\\text{kN}\\cdot\\text{m},\\qquad \\phi M_n = ${phiMn_kNm.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'rc_beam_shear') {
    const bw = raw.b_mm ?? 300;
    const d = raw.d_mm ?? 520;
    const fc = raw.fc_MPa ?? 30;
    const fyt = raw.fy_MPa ?? 400;
    const Vu = raw.Vu_kN ?? 240;
    const Av = raw.Av_mm2 ?? 157;

    if (!allFinite([bw, d, fc, fyt, Vu, Av])) {
      return invalid('ورودی نامعتبر: مقادیر طراحی برشی تیر را بررسی کنید.', 'Invalid numeric input for RC beam shear.');
    }
    if (bw <= 0 || d <= 0 || fc <= 10 || fyt <= 100 || Vu < 0 || Av <= 0) {
      return invalid('ابعاد جان b_w و d، مساحت خاموت A_v و مقاومت مصالح باید معتبر و مثبت باشند.', 'Positive bw, d, Av, fc > 10, fyt > 100, and Vu >= 0 required.');
    }

    const phiV = 0.75;
    const Vc = 0.17 * Math.sqrt(fc) * bw * d * 1e-3;
    const phiVc = phiV * Vc;
    const Vs_req = Math.max(0, Vu / phiV - Vc);
    const Vs_max = 0.66 * Math.sqrt(fc) * bw * d * 1e-3;
    const Vs_thresh = 0.33 * Math.sqrt(fc) * bw * d * 1e-3;

    const s_max_code = Vs_req > Vs_thresh ? Math.min(d / 4, 300) : Math.min(d / 2, 600);
    const s_min_steel = (Av * fyt) / Math.max(0.062 * Math.sqrt(fc) * bw, 0.35 * bw);
    const s_req = Vs_req > 0.01 ? (Av * fyt * d) / (Vs_req * 1000) : 9999;
    const s_gov = Math.min(s_req, s_min_steel, s_max_code);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Vs_req > Vs_max) {
      warningsFa.push(`هشدار بحرانی: برش موردنیاز خاموت (V_s = ${Vs_req.toFixed(1)} kN) از سقف مجاز خردشدگی قطری بتن (V_s,max = ${Vs_max.toFixed(1)} kN) عبور کرده است؛ ابعاد مقطع را بزرگ کنید!`);
      warningsEn.push(`CRITICAL: Required V_s (${Vs_req.toFixed(1)} kN) exceeds ACI section cap V_s,max (${Vs_max.toFixed(1)} kN). Enlarge beam cross-section.`);
    } else if (Vu <= 0.5 * phiVc) {
      warningsFa.push('تقاضای برشی از نصف φV_c کمتر است؛ طبق ضوابط حداقل خاموت ممکن است در اعضای کم‌بار الزامی نباشد ولی در تیرهای سازه‌ای توصیه می‌شود.');
      warningsEn.push('V_u <= 0.5 φV_c; minimum stirrups are recommended for ductility.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Vc', labelFa: 'ظرفیت برشی بتن (V_c)', labelEn: 'Concrete Shear Capacity V_c', value: Vc, unit: 'kN', decimals: 1 },
        { id: 'phiVc', labelFa: 'ظرفیت طراحی بتن (φV_c)', labelEn: 'Design Concrete Shear φV_c', value: phiVc, unit: 'kN', decimals: 1, highlight: true },
        { id: 'Vs_req', labelFa: 'برش موردنیاز خاموت (V_s)', labelEn: 'Required Steel Shear V_s', value: Vs_req, unit: 'kN', decimals: 1, highlight: true },
        { id: 'Vs_max', labelFa: 'سقف برشی مجاز مقطع (V_s,max)', labelEn: 'Max Allowed V_s,max', value: Vs_max, unit: 'kN', decimals: 1 },
        { id: 's_max_code', labelFa: 'حداکثر فاصله مجاز هندسی (s_max)', labelEn: 'Code Spacing Limit s_max', value: s_max_code, unit: 'mm', decimals: 0 },
        { id: 's_gov', labelFa: 'فاصله حاکم طراحی خاموت‌ها (s)', labelEn: 'Governing Stirrup Spacing s', value: s_gov, unit: 'mm', decimals: 0, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. سهم برشی بتن V_c و برش موردنیاز آرماتور عرضی V_s',
          labelEn: '1. Concrete Shear V_c & Required Stirrup Shear V_s (φ = 0.75)',
          eqLatex: `V_c = 0.17\\sqrt{${fc.toFixed(1)}}\\,b_w d = ${Vc.toFixed(1)}\\;\\text{kN},\\qquad V_s = \\max\\left(0, \\frac{V_u}{0.75} - V_c\\right) = ${Vs_req.toFixed(1)}\\;\\text{kN}`,
        },
        {
          labelFa: '۲. کنترل سقف مقطع (0.66√f′c) و فاصله حاکم خاموت',
          labelEn: '2. Cross-Section Cap Check & Governing Stirrup Spacing',
          eqLatex: `V_{s,\\max} = ${Vs_max.toFixed(1)}\\;\\text{kN},\\qquad s_{\\text{req}} = \\frac{A_v f_{yt} d}{V_s} = ${Vs_req > 0.01 ? s_req.toFixed(0) : '\\infty'}\\;\\text{mm} \\implies s = ${s_gov.toFixed(0)}\\;\\text{mm}`,
        },
      ],
    };
  }

  if (mode === 'rc_column_pm') {
    const b = raw.b_mm ?? 400;
    const h = raw.h_mm ?? 400;
    const dPrime = raw.dPrime_mm ?? 60;
    const fc = raw.fc_MPa ?? 35;
    const fy = raw.fy_MPa ?? 400;
    const Ast = raw.Ast_mm2 ?? 3217;
    const c = raw.c_na_mm ?? 220;

    if (!allFinite([b, h, dPrime, fc, fy, Ast, c])) {
      return invalid('ورودی نامعتبر: پارامترهای ستون بتن‌آرمه را بررسی کنید.', 'Invalid numeric input for RC column P-M.');
    }
    if (b <= 0 || h <= 2 * dPrime + 20 || dPrime <= 10 || fc <= 10 || fy <= 100 || Ast <= 0 || c <= 1) {
      return invalid('ابعاد ستون b و h > 2d′+20، مقاومت مصالح و عمق تار خنثی c > 1 mm الزامی است.', 'Valid geometry (h > 2d′+20), material strengths, and c > 1 mm required.');
    }

    const Es = 200000;
    const d = h - dPrime;
    const beta1 = getBeta1(fc);
    const eps_y = fy / Es;
    const a = Math.min(h, beta1 * c);

    // Concrete compression block
    const Cc = 0.85 * fc * a * b;
    const As_layer = Ast / 2;

    // Layer 1 (near compression face at d')
    const eps_s_comp = 0.003 * ((c - dPrime) / c);
    const fs_comp = clamp(Es * eps_s_comp, -fy, fy);
    const Cs = As_layer * (fs_comp - (a > dPrime ? 0.85 * fc : 0));

    // Layer 2 (near opposite face at d = h - d', positive = tension)
    const eps_t = 0.003 * ((d - c) / c);
    const fs_tens = clamp(Es * eps_t, -fy, fy);
    // If block covers d (a > d), subtract displaced concrete from compressive stress (-fs_tens)
    const Ts = As_layer * fs_tens + (a > d ? As_layer * 0.85 * fc : 0);

    const Pn_kN = (Cc + Cs - Ts) * 1e-3;
    const Mn_kNm = (Cc * (h / 2 - a / 2) + Cs * (h / 2 - dPrime) + Ts * (d - h / 2)) * 1e-6;

    const phi = getPhiFlexure(eps_t, eps_y);
    const P0_kN = (0.85 * fc * (b * h - Ast) + fy * Ast) * 1e-3;
    const phiPn_max_kN = 0.80 * 0.65 * P0_kN;
    const phiPn_raw = phi * Pn_kN;
    const phiPn = Math.min(phiPn_raw, phiPn_max_kN);
    const phiMn = phi * Mn_kNm;
    const c_bal = (600 / (600 + fy)) * d;
    const ecc_mm = Pn_kN > 1e-3 ? (Mn_kNm * 1000) / Pn_kN : 9999;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (c > c_bal) {
      warningsFa.push(`ناحیه کنترل‌شده با فشار (c = ${c.toFixed(0)} mm > c_b = ${c_bal.toFixed(0)} mm): شکست با خردشدگی بتن پیش از تسلیم میلگرد کششی رخ می‌دهد.`);
      warningsEn.push(`Compression-controlled zone (c > c_b = ${c_bal.toFixed(0)} mm): concrete crushes prior to tensile yielding.`);
    } else {
      warningsFa.push(`ناحیه انتقالی یا کنترل‌شده با کشش (c = ${c.toFixed(0)} mm ≤ c_b = ${c_bal.toFixed(0)} mm).`);
      warningsEn.push(`Transition or tension-controlled zone (c <= c_b = ${c_bal.toFixed(0)} mm).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'P0', labelFa: 'ظرفیت محوری خالص ستون (P_0)', labelEn: 'Pure Squash Capacity P_0', value: P0_kN, unit: 'kN', decimals: 0 },
        { id: 'phiPn_cap', labelFa: 'سقف مجاز بار محوری خاموت‌دار (0.80 φP_0)', labelEn: 'ACI Tied Column Cap 0.80 φP_0', value: phiPn_max_kN, unit: 'kN', decimals: 0 },
        { id: 'c_bal', labelFa: 'عمق تار خنثی حالت بالانس (c_b)', labelEn: 'Balanced Neutral Axis c_b', value: c_bal, unit: 'mm', decimals: 1 },
        { id: 'Pn', labelFa: 'نیروی محوری اسمی در c مفروض (P_n)', labelEn: 'Nominal Axial Force P_n', value: Pn_kN, unit: 'kN', decimals: 1 },
        { id: 'Mn', labelFa: 'لنگر اسمی در c مفروض (M_n)', labelEn: 'Nominal Moment M_n', value: Mn_kNm, unit: 'kN·m', decimals: 1 },
        { id: 'phiPn', labelFa: 'نیروی محوری طراحی (φP_n)', labelEn: 'Design Axial Capacity φP_n', value: phiPn, unit: 'kN', decimals: 1, highlight: true },
        { id: 'phiMn', labelFa: 'لنگر طراحی متناظر (φM_n)', labelEn: 'Design Moment Capacity φM_n', value: phiMn, unit: 'kN·m', decimals: 1, highlight: true },
        { id: 'ecc', labelFa: 'خروج از مرکزیت متناظر (e = M_n / P_n)', labelEn: 'Equivalent Eccentricity e', value: ecc_mm, unit: 'mm', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. کرنش‌های سازگاری در لایه‌های فولاد فشاری و کششی و ظرفیت فشاری محض P_0',
          labelEn: '1. Strain Compatibility in Steel Layers & Pure Axial Squash P_0',
          eqLatex: `P_0 = 0.85 f'_c(A_g - A_{st}) + f_y A_{st} = ${P0_kN.toFixed(0)}\\;\\text{kN},\\qquad \\varepsilon_t = 0.003\\left(\\frac{${d.toFixed(0)} - ${c.toFixed(0)}}{${c.toFixed(0)}}\\right) = ${eps_t.toFixed(4)}`,
        },
        {
          labelFa: '۲. برآیند نیروی محوری و لنگر حول محور پلاستیک مقطع (e = M_n / P_n)',
          labelEn: '2. Axial & Moment Equilibrium About Plastic Centroid',
          eqLatex: `P_n = ${Pn_kN.toFixed(1)}\\;\\text{kN},\\quad M_n = ${Mn_kNm.toFixed(1)}\\;\\text{kN}\\cdot\\text{m},\\quad \\phi = ${phi.toFixed(3)} \\implies (\\phi P_n, \\phi M_n) = (${phiPn.toFixed(1)}, ${phiMn.toFixed(1)})`,
        },
      ],
    };
  }

  // mode === 'rc_anchorage_service'
  const db = raw.db_mm ?? 20;
  const fc = raw.fc_MPa ?? 30;
  const fy = raw.fy_MPa ?? 400;
  const psi_t = raw.psi_t ?? 1.0;
  const psi_e = raw.psi_e ?? 1.0;
  const conf = raw.confinement ?? 2.0;
  const Ig_1e6 = raw.Ig_1e6mm4 ?? 3200;
  const L_m = raw.L_span_m ?? 6.5;
  const w_ser = raw.w_ser_kNm ?? 28;
  const xi = raw.xi_time ?? 2.0;
  const rhoPrime = raw.rho_prime ?? 0.005;
  const Pi = raw.Pi_kN ?? 850;
  const ep = raw.ep_mm ?? 140;
  const Ac = raw.Ac_mm2 ?? 180000;

  if (!allFinite([db, fc, fy, psi_t, psi_e, conf, Ig_1e6, L_m, w_ser, xi, rhoPrime, Pi, ep, Ac])) {
    return invalid('ورودی نامعتبر: پارامترهای طول مهاری، خیز یا پیش‌تنیدگی را بررسی کنید.', 'Invalid numeric input for anchorage/serviceability.');
  }
  if (db <= 0 || fc <= 10 || fy <= 100 || conf <= 0.5 || Ig_1e6 <= 0 || L_m <= 0 || w_ser < 0 || xi < 0 || rhoPrime < 0 || Ac <= 0 || Pi < 0) {
    return invalid('تمامی ابعاد مقطع، قطر میلگرد d_b، مقاومت‌ها و ضرایب باید در بازه فیزیکی مثبت باشند.', 'Dimensions, bar diameter, material strengths, and positive coefficients required.');
  }

  // ACI 318 tension development length (normalweight lambda=1)
  const psi_s = db <= 19 ? 0.8 : 1.0;
  const confCapped = Math.min(2.5, conf);
  const ld_raw = ((fy * psi_t * psi_e * psi_s) / (1.1 * Math.sqrt(fc) * confCapped)) * db;
  const ld = Math.max(300, ld_raw);
  const l_lap_B = 1.3 * ld;

  // Immediate & ACI long-term deflection estimate (educational I_eff ≈ 0.65 Ig)
  const Ec = 4700 * Math.sqrt(fc); // MPa = N/mm^2
  const Ig_mm4 = Ig_1e6 * 1e6;
  const Ieff_mm4 = 0.65 * Ig_mm4;
  const L_mm = L_m * 1000;
  const delta_i_mm = (5 * w_ser * Math.pow(L_mm, 4)) / (384 * Ec * Ieff_mm4);
  const lambdaDelta = xi / (1 + 50 * rhoPrime);
  const delta_total_mm = delta_i_mm * (1 + lambdaDelta);
  const delta_limit_mm = L_mm / 240;

  // Prestressed concrete fiber stresses at transfer (rectangular equivalent depth h_eq = sqrt(12*Ig/Ac))
  const h_eq = Math.sqrt((12 * Ig_mm4) / Ac);
  const y_edge = h_eq / 2;
  const P_N = Pi * 1000;
  const sigma_top = -P_N / Ac + (P_N * ep * y_edge) / Ig_mm4; // MPa (+ tension, - compression)
  const sigma_bot = -P_N / Ac - (P_N * ep * y_edge) / Ig_mm4;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (delta_total_mm > delta_limit_mm) {
    warningsFa.push(`خیز کل بلندمدت (${delta_total_mm.toFixed(1)} mm) از حد متعارف L/240 (${delta_limit_mm.toFixed(1)} mm) فراتر رفته است.`);
    warningsEn.push(`Total long-term deflection (${delta_total_mm.toFixed(1)} mm) exceeds L/240 limit (${delta_limit_mm.toFixed(1)} mm).`);
  }
  if (sigma_top > 0.25 * Math.sqrt(fc)) {
    warningsFa.push(`تنش کششی تار بالا در انتقال پیش‌تنیدگی (+${sigma_top.toFixed(2)} MPa) از حد مجاز 0.25√f′c بیشتر است (خروج از مرکزیت یا آرماتور غیرپیش‌تنیده را بررسی کنید).`);
    warningsEn.push(`Top fiber transfer tension (+${sigma_top.toFixed(2)} MPa) exceeds 0.25√f′c; check tendon eccentricity or top bonded steel.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'ld', labelFa: 'طول مهاری کششی مستقیم (l_d)', labelEn: 'Tension Development Length l_d', value: ld, unit: 'mm', decimals: 0, highlight: true },
      { id: 'lap_B', labelFa: 'طول وصله پوششی رده B (l_lap,B)', labelEn: 'Class B Tension Lap Splice', value: l_lap_B, unit: 'mm', decimals: 0, highlight: true },
      { id: 'delta_i', labelFa: 'خیز آنی سرویس با I_eff ≈ 0.65 I_g', labelEn: 'Immediate Deflection Δ_i', value: delta_i_mm, unit: 'mm', decimals: 2 },
      { id: 'lambda_delta', labelFa: 'ضریب افزایش خیز بلندمدت (λ_Δ)', labelEn: 'Long-Term Multiplier λ_Δ', value: lambdaDelta, unit: '', decimals: 2 },
      { id: 'delta_tot', labelFa: 'خیز کل با خزش و جمع‌شدگی (Δ_tot)', labelEn: 'Total Long-Term Deflection', value: delta_total_mm, unit: 'mm', decimals: 2, highlight: true },
      { id: 'sigma_top', labelFa: 'تنش تار بالای پیش‌تنیده (+کشش)', labelEn: 'Prestress Top Fiber Stress', value: sigma_top, unit: 'MPa', decimals: 2 },
      { id: 'sigma_bot', labelFa: 'تنش تار پایین پیش‌تنیده (−فشار)', labelEn: 'Prestress Bottom Fiber Stress', value: sigma_bot, unit: 'MPa', decimals: 2 },
    ],
    steps: [
      {
        labelFa: '۱. طول مهاری کششی ACI 318 و طول وصله پوششی رده B',
        labelEn: '1. ACI 318 Tension Development Length & Class B Lap Splice',
        eqLatex: `l_d = \\frac{f_y \\psi_t \\psi_e \\psi_s}{1.1\\sqrt{f'_c}\\,\\min(2.5, c_{\\text{conf}})} d_b = ${ld.toFixed(0)}\\;\\text{mm},\\qquad l_{\\text{lap},B} = 1.3\\,l_d = ${l_lap_B.toFixed(0)}\\;\\text{mm}`,
      },
      {
        labelFa: '۲. خیز آنی و ضریب خزش بلندمدت (ACI λ_Δ)',
        labelEn: '2. Immediate Deflection & ACI Long-Term Creep Multiplier',
        eqLatex: `\\Delta_i = ${delta_i_mm.toFixed(2)}\\;\\text{mm},\\qquad \\lambda_\\Delta = \\frac{${xi.toFixed(1)}}{1 + 50(${rhoPrime.toFixed(4)})} = ${lambdaDelta.toFixed(2)} \\implies \\Delta_{\\text{tot}} = ${delta_total_mm.toFixed(2)}\\;\\text{mm}`,
      },
      {
        labelFa: '۳. تنش الیاف پیش‌تنیده در لحظه انتقال (P_i با خروج از مرکزیت e_p)',
        labelEn: '3. Eccentric Prestress Transfer Fiber Stresses',
        eqLatex: `\\sigma_{\\text{top}} = -\\frac{P_i}{A_c} + \\frac{P_i e_p y}{I_g} = ${sigma_top.toFixed(2)}\\;\\text{MPa},\\qquad \\sigma_{\\text{bot}} = -\\frac{P_i}{A_c} - \\frac{P_i e_p y}{I_g} = ${sigma_bot.toFixed(2)}\\;\\text{MPa}`,
      },
    ],
  };
}
