/**
 * Geotechnical & Foundation Engineering Solver Engine (Faculty 3 — Phase 4)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (kN, m, kPa = kN/m², kN/m³, mm, years).
 * Standard gravitational water unit weight: gamma_w = 9.81 kN/m³.
 * Educational Analysis — Not a substitute for site-specific geotechnical reports or code design.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { GeotechModeId } from '../../contracts/calculator_modes';
export type { GeotechModeId };

export interface GeotechLabInputs {
  // Phase & USCS
  Gs?: number;
  e?: number;
  w_pct?: number;
  LL?: number;
  PL?: number;
  // Effective Stress
  H1_m?: number;
  gamma1_kNm3?: number;
  H2_m?: number;
  gammaSat_kNm3?: number;
  q_kPa?: number;
  // Consolidation
  H_clay_m?: number;
  drainage?: string; // 'double' | 'single'
  e0?: number;
  Cc?: number;
  Cs?: number;
  sigma0_kPa?: number;
  sigmaP_kPa?: number;
  deltaSigma_kPa?: number;
  Cv_m2yr?: number;
  t_yr?: number;
  // Lateral Earth Pressure
  H_wall_m?: number;
  phi_deg?: number;
  c_kPa?: number;
  gamma_kNm3?: number;
  GWT_depth_m?: number;
  // Bearing Capacity
  shape?: string; // 'strip' | 'square' | 'circle'
  B_m?: number;
  Df_m?: number;
  FS?: number;
}

const GAMMA_W = 9.81; // kN/m^3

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

export function calcGeotechLab(mode: GeotechModeId, raw: GeotechLabInputs): CalcOutput {
  if (mode === 'phase_uscs') {
    const Gs = raw.Gs ?? 2.68;
    const e = raw.e ?? 0.65;
    const w_pct = raw.w_pct ?? 18;
    const LL = raw.LL ?? 42;
    const PL = raw.PL ?? 22;

    if (!allFinite([Gs, e, w_pct, LL, PL])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (Gs <= 0 || e <= 0) {
      return invalid('وزن مخصوص دانه Gs و نسبت پوکی e باید بزرگ‌تر از صفر باشند.', 'Specific gravity Gs and void ratio e must be > 0.');
    }
    if (w_pct < 0 || LL < 0 || PL < 0) {
      return invalid('درصد رطوبت و حدود اتربرگ نمی‌توانند منفی باشند.', 'Water content and Atterberg limits must be non-negative.');
    }

    const w = w_pct / 100;
    const n = e / (1 + e);
    const Sr_raw = (w * Gs) / e;
    const Sr_pct = Sr_raw * 100;

    const gamma_d = (Gs * GAMMA_W) / (1 + e);
    const gamma_moist = gamma_d * (1 + w);
    const gamma_sat = ((Gs + e) * GAMMA_W) / (1 + e);
    const gamma_sub = gamma_sat - GAMMA_W;

    const PI = LL - PL;
    const PI_A_line = 0.73 * (LL - 20);
    const fineClass =
      PL > LL || (LL === 0 && PL === 0)
        ? 'ML (NP — Non-Plastic Silt)'
        : LL < 50
        ? PI >= 4 && PI <= 7 && PI >= PI_A_line
          ? 'CL-ML (Silty Clay)'
          : PI > 7 && PI >= PI_A_line
          ? 'CL (Low-Plasticity Clay)'
          : 'ML (Low-Plasticity Silt)'
        : PI >= PI_A_line
        ? 'CH (High-Plasticity Clay)'
        : 'MH (High-Plasticity Silt)';

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Sr_pct > 100.01) {
      warningsFa.push(
        `توجه فیزیکی: مقدار S_r = ${Sr_pct.toFixed(1)}% بیشتر از ۱۰۰٪ شده است؛ ترکیب (w, e, G_s) از اشباع کامل فراتر رفته است.`
      );
      warningsEn.push(
        `Physical consistency warning: S_r = ${Sr_pct.toFixed(1)}% exceeds 100% for the entered (w, e, G_s) combination.`
      );
    }
    if (PL > LL) {
      warningsFa.push('حد خمیری (PL) بزرگ‌تر از حد روانی (LL) وارد شده است؛ خمیر غیرخمیری (NP) یا اصلاح ورودی را بررسی کنید.');
      warningsEn.push('Plastic Limit (PL) exceeds Liquid Limit (LL); verify input or treat soil as Non-Plastic (NP).');
    }

    warningsFa.push(`رده‌بندی تحلیلی بخش ریزدانه (USCS Plasticity Chart): ${fineClass}`);
    warningsEn.push(`Analytical Fine-Fraction Classification (USCS Chart): ${fineClass}`);

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'n_pct', labelFa: 'تخلخل خاک (n)', labelEn: 'Porosity n', value: n * 100, unit: '%', decimals: 2 },
        { id: 'Sr_pct', labelFa: 'درجه اشباع (S_r)', labelEn: 'Degree of Saturation S_r', value: Sr_pct, unit: '%', decimals: 2, highlight: true },
        { id: 'gamma_d', labelFa: 'وزن مخصوص خشک (γ_d)', labelEn: 'Dry Unit Weight γ_d', value: gamma_d, unit: 'kN/m³', decimals: 2, highlight: true },
        { id: 'gamma', labelFa: 'وزن مخصوص مرطوب (γ)', labelEn: 'Moist Unit Weight γ', value: gamma_moist, unit: 'kN/m³', decimals: 2 },
        { id: 'gamma_sat', labelFa: 'وزن مخصوص اشباع (γ_sat)', labelEn: 'Saturated Unit Weight γ_sat', value: gamma_sat, unit: 'kN/m³', decimals: 2 },
        { id: 'gamma_sub', labelFa: 'وزن مخصوص غوطه‌ور (γ′)', labelEn: 'Submerged Unit Weight γ′', value: gamma_sub, unit: 'kN/m³', decimals: 2 },
        { id: 'PI', labelFa: 'شاخص خمیری (PI = LL - PL)', labelEn: 'Plasticity Index PI', value: PI, unit: '%', decimals: 1, highlight: true },
        { id: 'PI_A', labelFa: 'مرز خط A کاساگرانده', labelEn: 'Casagrande A-Line PI_A', value: PI_A_line, unit: '%', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. روابط حجمی و اشباع (تخلخل n و درجه اشباع S_r)',
          labelEn: '1. Volumetric & Saturation Relations (n and S_r)',
          eqLatex: `n=\\frac{e}{1+e}=${(n * 100).toFixed(2)}\\%,\\qquad S_r=\\frac{w\\,G_s}{e}=\\frac{${w.toFixed(3)}\\times ${Gs.toFixed(2)}}{${e.toFixed(2)}}=${Sr_pct.toFixed(2)}\\%`,
        },
        {
          labelFa: '۲. وزن مخصوص خشک، مرطوب و اشباع (γ_w = 9.81 kN/m³)',
          labelEn: '2. Dry, Moist & Saturated Unit Weights',
          eqLatex: `\\gamma_d=\\frac{G_s\\gamma_w}{1+e}=${gamma_d.toFixed(2)},\\;\\gamma=\\gamma_d(1+w)=${gamma_moist.toFixed(2)},\\;\\gamma_{\\text{sat}}=\\frac{(G_s+e)\\gamma_w}{1+e}=${gamma_sat.toFixed(2)}\\;\\text{kN/m}^3`,
        },
        {
          labelFa: '۳. شاخص خمیری و موقعیت نسبت به خط A در نمودار کاساگرانده',
          labelEn: '3. Plasticity Index & Casagrande A-Line Check',
          eqLatex: `PI = LL - PL = ${LL.toFixed(1)} - ${PL.toFixed(1)} = ${PI.toFixed(1)}\\%,\\qquad PI_A = 0.73(LL - 20) = ${PI_A_line.toFixed(2)}\\%`,
        },
      ],
    };
  }

  if (mode === 'effective_stress') {
    const H1 = raw.H1_m ?? 2.5;
    const gamma1 = raw.gamma1_kNm3 ?? 17.5;
    const H2 = raw.H2_m ?? 4.0;
    const gammaSat = raw.gammaSat_kNm3 ?? 19.8;
    const q = raw.q_kPa ?? 20;
    const Gs = raw.Gs ?? 2.68;
    const e = raw.e ?? 0.65;

    if (!allFinite([H1, gamma1, H2, gammaSat, q, Gs, e])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (H1 < 0 || H2 < 0 || gamma1 <= 0 || gammaSat <= 0 || Gs <= 1 || e <= 0) {
      return invalid('ضخامت لایه‌ها غیرمنفی و وزن‌های مخصوص و Gs>1 و e>0 باید معتبر باشند.', 'Layer thicknesses must be >= 0 with positive unit weights, Gs > 1, and e > 0.');
    }

    const totalDepth = H1 + H2;
    const sigmaGWT = q + gamma1 * H1;
    const sigma_v = sigmaGWT + gammaSat * H2;
    const u = GAMMA_W * H2;
    const sigma_eff = sigma_v - u;
    const i_cr = (Gs - 1) / (1 + e);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (gammaSat <= GAMMA_W) {
      warningsFa.push('وزن مخصوص اشباع از ۹.۸۱ کمتر یا مساوی است که از نظر کانی‌شناسی غیرمعمول است.');
      warningsEn.push('Saturated unit weight <= 9.81 kN/m³ is physically unusual for mineral soils.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'z_tot', labelFa: 'عمق کل مقطع بررسی (z)', labelEn: 'Analysis Depth z', value: totalDepth, unit: 'm', decimals: 2 },
        { id: 'sigma_GWT', labelFa: 'تنش در تراز سطح ایستابی', labelEn: 'Stress at GWT Level', value: sigmaGWT, unit: 'kPa', decimals: 2 },
        { id: 'sigma_v', labelFa: 'تنش کل قائم در عمق z (σ_v)', labelEn: 'Total Vertical Stress σ_v', value: sigma_v, unit: 'kPa', decimals: 2, highlight: true },
        { id: 'u_pore', labelFa: 'فشار آب منفذی هیدرواستاتیک (u)', labelEn: 'Pore Water Pressure u', value: u, unit: 'kPa', decimals: 2 },
        { id: 'sigma_eff', labelFa: 'تنش مؤثر قائم (σ′_v = σ_v − u)', labelEn: 'Effective Vertical Stress σ′_v', value: sigma_eff, unit: 'kPa', decimals: 2, highlight: true },
        { id: 'i_cr', labelFa: 'گرادیان هیدرولیکی بحرانی جوشش (i_cr)', labelEn: 'Critical Gradient i_cr', value: i_cr, unit: '', decimals: 3, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. تنش کل قائم در عمق z = H₁ + H₂ با سربار سطحی q',
          labelEn: '1. Total Vertical Stress at Depth z = H₁ + H₂',
          eqLatex: `\\sigma_v = q + \\gamma_1 H_1 + \\gamma_{\\text{sat}} H_2 = ${q.toFixed(1)} + ${gamma1.toFixed(2)}(${H1.toFixed(2)}) + ${gammaSat.toFixed(2)}(${H2.toFixed(2)}) = ${sigma_v.toFixed(2)}\\;\\text{kPa}`,
        },
        {
          labelFa: '۲. فشار آب منفذی و اصل تنش مؤثر ترزاقی',
          labelEn: '2. Pore Pressure & Terzaghi Effective Stress Principle',
          eqLatex: `u = \\gamma_w H_2 = 9.81(${H2.toFixed(2)}) = ${u.toFixed(2)}\\;\\text{kPa},\\qquad \\sigma'_v = \\sigma_v - u = ${sigma_eff.toFixed(2)}\\;\\text{kPa}`,
        },
        {
          labelFa: '۳. گرادیان هیدرولیکی بحرانی (شرط رگاب / جوشش ماسه)',
          labelEn: '3. Critical Hydraulic Gradient (Quick Sand Condition)',
          eqLatex: `i_{cr} = \\frac{G_s - 1}{1 + e} = \\frac{${Gs.toFixed(2)} - 1}{1 + ${e.toFixed(2)}} = ${i_cr.toFixed(3)}`,
        },
      ],
    };
  }

  if (mode === 'consolidation') {
    const H = raw.H_clay_m ?? 3.0;
    const drainage = raw.drainage === 'single' ? 'single' : 'double';
    const e0 = raw.e0 ?? 0.85;
    const Cc = raw.Cc ?? 0.32;
    const Cs = raw.Cs ?? 0.06;
    const sigma0 = raw.sigma0_kPa ?? 100;
    const sigmaP = raw.sigmaP_kPa ?? 140;
    const dSigma = raw.deltaSigma_kPa ?? 80;
    const Cv = raw.Cv_m2yr ?? 2.5;
    const t = raw.t_yr ?? 1.0;

    if (!allFinite([H, e0, Cc, Cs, sigma0, sigmaP, dSigma, Cv, t])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (H <= 0 || e0 <= 0 || Cc < 0 || Cs < 0 || sigma0 <= 0 || sigmaP <= 0 || dSigma < 0 || Cv <= 0 || t < 0) {
      return invalid('ضخامت رس، نسبت پوکی اولیه، تنش‌ها و ضریب تحکیم Cv باید معتبر و مثبت باشند.', 'Clay thickness, e0, stresses, and Cv must be positive.');
    }

    const OCR = sigmaP / sigma0;
    const sigmaFinal = sigma0 + dSigma;
    let Sc_ult_m = 0;
    let regimeLabel = 'NC';

    if (sigma0 >= sigmaP) {
      // Normally consolidated
      regimeLabel = 'NC (Normally Consolidated)';
      Sc_ult_m = (Cc * H / (1 + e0)) * Math.log10(sigmaFinal / sigma0);
    } else if (sigmaFinal <= sigmaP) {
      // Overconsolidated staying entirely in recompression curve
      regimeLabel = 'OC-1 (σ′_0 + Δσ ≤ σ′_p)';
      Sc_ult_m = (Cs * H / (1 + e0)) * Math.log10(sigmaFinal / sigma0);
    } else {
      // Overconsolidated crossing sigma'_p into virgin compression
      regimeLabel = 'OC-2 (σ′_0 < σ′_p < σ′_0 + Δσ)';
      Sc_ult_m =
        (Cs * H / (1 + e0)) * Math.log10(sigmaP / sigma0) +
        (Cc * H / (1 + e0)) * Math.log10(sigmaFinal / sigmaP);
    }

    const Sc_ult_mm = Sc_ult_m * 1000;
    const Hdr = drainage === 'double' ? H / 2 : H;
    const Tv = (Cv * t) / (Hdr * Hdr);

    // Casagrande/Terzaghi inverse Tv->U approximation
    let U_pct = 0;
    if (Tv <= 0) {
      U_pct = 0;
    } else if (Tv <= 0.2827) {
      U_pct = 100 * Math.sqrt((4 * Tv) / Math.PI);
    } else {
      U_pct = Math.min(99.99, 100 - Math.pow(10, (1.781 - Tv) / 0.933));
    }

    const Sc_t_mm = (U_pct / 100) * Sc_ult_mm;
    const t90_yr = (0.848 * Hdr * Hdr) / Cv;

    return {
      ok: true,
      warningsFa: [`رژیم تنشی تحکیم خاک: ${regimeLabel}`],
      warningsEn: [`Consolidation Stress State: ${regimeLabel}`],
      results: [
        { id: 'OCR', labelFa: 'نسبت پیش‌تحکیمی (OCR)', labelEn: 'Overconsolidation Ratio OCR', value: OCR, unit: '', decimals: 2 },
        { id: 'Sc_ult', labelFa: 'نشست تحکیمی نهایی (S_c,ult)', labelEn: 'Ultimate Settlement S_c,ult', value: Sc_ult_mm, unit: 'mm', decimals: 1, highlight: true },
        { id: 'Hdr', labelFa: 'طول مسیر زهکشی (H_dr)', labelEn: 'Drainage Path H_dr', value: Hdr, unit: 'm', decimals: 2 },
        { id: 'Tv', labelFa: 'ضریب زمان بی‌بعد (T_v)', labelEn: 'Time Factor T_v', value: Tv, unit: '', decimals: 4 },
        { id: 'U_pct', labelFa: 'درجه تحکیم در زمان t (U%)', labelEn: 'Degree of Consolidation U%', value: U_pct, unit: '%', decimals: 1, highlight: true },
        { id: 'Sc_t', labelFa: 'نشست در زمان t (S_c(t))', labelEn: 'Settlement at Time t', value: Sc_t_mm, unit: 'mm', decimals: 1, highlight: true },
        { id: 't90', labelFa: 'زمان رسیدن به ۹۰٪ تحکیم (t_90)', labelEn: 'Time to 90% Consolidation t_90', value: t90_yr, unit: 'yr', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. نسبت پیش‌تحکیمی و نشست تحکیمی نهایی (فرمول ترزاقی بر مبنای لگاریتم پایه ۱۰)',
          labelEn: '1. OCR & Ultimate 1D Consolidation Settlement',
          eqLatex: `OCR=\\frac{${sigmaP.toFixed(1)}}{${sigma0.toFixed(1)}}=${OCR.toFixed(2)},\\qquad S_{c,\\text{ult}}=${Sc_ult_mm.toFixed(1)}\\;\\text{mm}`,
        },
        {
          labelFa: '۲. ضریب زمان و درجه تحکیم متوسط در زمان مفروض t',
          labelEn: '2. Time Factor T_v & Degree of Consolidation U%',
          eqLatex: `T_v=\\frac{C_v\\,t}{H_{dr}^2}=\\frac{${Cv.toFixed(2)}\\times ${t.toFixed(2)}}{${Hdr.toFixed(2)}^2}=${Tv.toFixed(4)} \\implies U=${U_pct.toFixed(1)}\\%`,
        },
        {
          labelFa: '۳. نشست لحظه‌ای در زمان t و زمان تحکیم ۹۰٪ (T_90 = 0.848)',
          labelEn: '3. Settlement at t & Time for 90% Consolidation',
          eqLatex: `S_c(t)=\\frac{U}{100}S_{c,\\text{ult}}=${Sc_t_mm.toFixed(1)}\\;\\text{mm},\\qquad t_{90}=\\frac{0.848\\,H_{dr}^2}{C_v}=${t90_yr.toFixed(2)}\\;\\text{yr}`,
        },
      ],
    };
  }

  if (mode === 'lateral_earth') {
    const H = raw.H_wall_m ?? 5.0;
    const phi_deg = raw.phi_deg ?? 32;
    const c = raw.c_kPa ?? 0;
    const gamma = raw.gamma_kNm3 ?? 18.5;
    const q = raw.q_kPa ?? 15;
    const z_gwt = raw.GWT_depth_m ?? 5.0;

    if (!allFinite([H, phi_deg, c, gamma, q, z_gwt])) {
      return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
    }
    if (H <= 0 || gamma <= 0 || q < 0 || c < 0 || z_gwt < 0) {
      return invalid('ارتفاع دیوار و وزن مخصوص مثبت و سربار/چسبندگی/عمق سطح آب باید غیرمنفی باشند.', 'Wall height and unit weight must be > 0; q, c, GWT depth >= 0.');
    }
    if (phi_deg < 0 || phi_deg >= 50) {
      return invalid('زاویه اصطکاک داخلی خاک φ باید در بازه منطقی ۰ تا ۴۹.۹ درجه باشد.', 'Friction angle φ must lie between 0° and 49.9°.');
    }

    const phi = (phi_deg * Math.PI) / 180;
    const Ka = Math.pow(Math.tan(Math.PI / 4 - phi / 2), 2);
    const Kp = Math.pow(Math.tan(Math.PI / 4 + phi / 2), 2);
    const K0 = 1 - Math.sin(phi);

    // Exact Rankine tension crack depth: sigma'_a(z) = (q + gamma*z)*Ka - 2*c*sqrt(Ka) = 0
    // => z_crack = (2*c/sqrt(Ka) - q) / gamma = (2*c - q*sqrt(Ka)) / (gamma*sqrt(Ka))
    const sqrtKa = Math.sqrt(Ka);
    const zw = Math.min(H, z_gwt);
    const hw = Math.max(0, H - zw);
    const gamma_eff_below = Math.max(0.1, gamma - GAMMA_W);

    const sigmaTop = q * Ka - 2 * c * sqrtKa;
    const sigmaGwt = (q + gamma * zw) * Ka - 2 * c * sqrtKa;
    const sigmaBot = (q + gamma * zw + gamma_eff_below * hw) * Ka - 2 * c * sqrtKa;

    let z_crack = 0;
    if (c > 0 && sigmaTop < 0) {
      if (sigmaGwt >= 0 && sigmaGwt > sigmaTop) {
        z_crack = (-sigmaTop / (sigmaGwt - sigmaTop)) * zw;
      } else if (hw > 0 && sigmaBot >= 0 && sigmaBot > sigmaGwt) {
        z_crack = zw + (-sigmaGwt / (sigmaBot - sigmaGwt)) * hw;
      } else {
        z_crack = Math.max(0, (2 * c - q * sqrtKa) / (gamma * sqrtKa));
      }
    }

    // Exact piecewise-linear integration of max(0, sigma'_a(z)) over [z1, z2] for thrust & moment about wall base z = H
    const integratePositiveSegment = (z1: number, z2: number, s1: number, s2: number) => {
      const dz = z2 - z1;
      if (dz <= 1e-12 || s2 <= 0) return { P: 0, M: 0 };
      if (s1 >= 0) {
        const P_rect = s1 * dz;
        const P_tri = 0.5 * (s2 - s1) * dz;
        const arm_rect = H - (z1 + dz / 2);
        const arm_tri = H - (z1 + (2 * dz) / 3);
        return { P: P_rect + P_tri, M: P_rect * arm_rect + P_tri * arm_tri };
      }
      // Crosses zero at z0 inside (z1, z2)
      const z0 = z1 + (-s1 / (s2 - s1)) * dz;
      const dzPos = z2 - z0;
      const P_tri = 0.5 * s2 * dzPos;
      const arm_tri = H - (z0 + (2 * dzPos) / 3);
      return { P: P_tri, M: P_tri * arm_tri };
    };

    const segAbove = integratePositiveSegment(0, zw, sigmaTop, sigmaGwt);
    const segBelow = integratePositiveSegment(zw, H, sigmaGwt, sigmaBot);
    const Pw = hw > 0 ? 0.5 * GAMMA_W * hw * hw : 0;
    const Pa_soil = segAbove.P + segBelow.P;
    const Pa_total = Pa_soil + Pw;

    // Moments about wall base for center of pressure z_bar
    const M_base = segAbove.M + segBelow.M + (hw > 0 ? Pw * (hw / 3) : 0);
    const z_bar = Pa_total > 1e-9 ? M_base / Pa_total : H / 3;

    // Passive resistance for dry soil column of height H (for toe check reference)
    const Pp_total = 0.5 * gamma * H * H * Kp + 2 * c * H * Math.sqrt(Kp);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (c > 0) {
      warningsFa.push(`عمق ترک کششی تئوری در خاک چسبنده حدود ${z_crack.toFixed(2)} متر است؛ در طراحی واقعی از کشش منفی در بالای ترک صرف‌نظر می‌شود.`);
      warningsEn.push(`Theoretical tension crack depth is ~${z_crack.toFixed(2)} m; real retaining design ignores tensile soil stress above the crack.`);
    }
    if (hw > 0) {
      warningsFa.push(`فشار هیدرواستاتیک آب پشت دیوار (${Pw.toFixed(1)} kN/m) به‌طور جداگانه به نیروی فعال خاک اضافه شده است.`);
      warningsEn.push(`Hydrostatic water thrust behind wall (${Pw.toFixed(1)} kN/m) has been added to effective active earth thrust.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Ka', labelFa: 'ضریب فشار فعال رانکین (K_a)', labelEn: 'Rankine Active Coeff K_a', value: Ka, unit: '', decimals: 4, highlight: true },
        { id: 'K0', labelFa: 'ضریب فشار در حالت سکون (K_0 = 1 - sin φ)', labelEn: 'At-Rest Coeff K_0', value: K0, unit: '', decimals: 4 },
        { id: 'Kp', labelFa: 'ضریب فشار مقاوم رانکین (K_p)', labelEn: 'Rankine Passive Coeff K_p', value: Kp, unit: '', decimals: 3 },
        { id: 'Pa_total', labelFa: 'نیروی رانش فعال کل در واحد طول (P_a + P_w)', labelEn: 'Total Active + Water Thrust', value: Pa_total, unit: 'kN/m', decimals: 2, highlight: true },
        { id: 'Pw', labelFa: 'سهم نیروی هیدرواستاتیک آب (P_w)', labelEn: 'Hydrostatic Water Thrust P_w', value: Pw, unit: 'kN/m', decimals: 2 },
        { id: 'z_bar', labelFa: 'ارتفاع اثر برآیند از پای دیوار (z̄)', labelEn: 'Resultant Height z̄ Above Base', value: z_bar, unit: 'm', decimals: 2, highlight: true },
        { id: 'Pp_ref', labelFa: 'ظرفیت مقاوم رانکین متناظر ارتفاع H (P_p)', labelEn: 'Reference Rankine Passive P_p', value: Pp_total, unit: 'kN/m', decimals: 2 },
      ],
      steps: [
        {
          labelFa: '۱. ضرایب فشار جانبی رانکین و ژاکی (K_a, K_0, K_p)',
          labelEn: '1. Rankine Active/Passive & Jaky At-Rest Coefficients',
          eqLatex: `K_a=\\tan^2\\left(45^\\circ-\\frac{\\phi}{2}\\right)=${Ka.toFixed(4)},\\quad K_0=1-\\sin\\phi=${K0.toFixed(4)},\\quad K_p=${Kp.toFixed(3)}`,
        },
        {
          labelFa: '۲. برآیند نیروی فعال کل روی یک متر طول دیوار و نقطه اثر از تراز پایه',
          labelEn: '2. Total Active Thrust per Meter & Line of Action Above Base',
          eqLatex: `P_{a,\\text{tot}}=${Pa_total.toFixed(2)}\\;\\text{kN/m}\\;(P_w=${Pw.toFixed(2)}\\;\\text{kN/m}),\\qquad \\bar{z}=${z_bar.toFixed(2)}\\;\\text{m}`,
        },
      ],
    };
  }

  if (mode === 'bearing_capacity') {
  const shape = raw.shape === 'square' ? 'square' : raw.shape === 'circle' ? 'circle' : 'strip';
  const B = raw.B_m ?? 2.0;
  const Df = raw.Df_m ?? 1.2;
  const gamma = raw.gamma_kNm3 ?? 18.0;
  const phi_deg = raw.phi_deg ?? 30;
  const c = raw.c_kPa ?? 15;
  const FS = raw.FS ?? 3.0;

  if (!allFinite([B, Df, gamma, phi_deg, c, FS])) {
    return invalid('ورودی نامعتبر: مقادیر عددی را بررسی کنید.', 'Invalid numeric input.');
  }
  if (B <= 0 || Df < 0 || gamma <= 0 || c < 0 || FS < 1) {
    return invalid('عرض پی B>0، عمق استقرار Df>=0، وزن مخصوص>0 و ضریب اطمینان FS>=1 الزامی است.', 'Width B>0, Df>=0, gamma>0, c>=0, and FS>=1 required.');
  }
  if (phi_deg < 0 || phi_deg >= 48) {
    return invalid('زاویه اصطکاک φ باید بین ۰ تا ۴۷.۹ درجه باشد.', 'Friction angle φ must lie between 0° and 47.9°.');
  }

  const phi = (phi_deg * Math.PI) / 180;
  // Exact closed-form Prandtl-Reissner (Nc, Nq) + Vesic (N_gamma) bearing capacity factors
  const Nq = Math.exp(Math.PI * Math.tan(phi)) * Math.pow(Math.tan(Math.PI / 4 + phi / 2), 2);
  const Nc = phi_deg < 1e-6 ? Math.PI + 2 : (Nq - 1) / Math.tan(phi);
  const Ngamma = 2 * (Nq + 1) * Math.tan(phi);

  // Terzaghi/Classical shape factors (sc, sq, s_gamma)
  const sc = shape === 'strip' ? 1.0 : 1.3;
  const sq = 1.0;
  const sgamma = shape === 'strip' ? 1.0 : shape === 'square' ? 0.8 : 0.6;

  const q_surcharge = gamma * Df;
  const q_ult = sc * c * Nc + sq * q_surcharge * Nq + sgamma * 0.5 * gamma * B * Ngamma;
  const q_net_ult = Math.max(0, q_ult - q_surcharge);
  const q_allow_gross = q_ult / FS;
  const q_allow_net = q_net_ult / FS + q_surcharge;
  const area_or_width = shape === 'strip' ? B : shape === 'square' ? B * B : (Math.PI * B * B) / 4;
  const Q_allow = q_allow_gross * area_or_width;

  return {
    ok: true,
    warningsFa: [
      'ضرایب ظرفیت باربری با فرمول تحلیلی بسته Prandtl–Vesic (N_c, N_q, N_γ) محاسبه شده‌اند؛ برای کنترل نشست، ماژول تحکیم را نیز بررسی کنید.',
    ],
    warningsEn: [
      'Factors computed using closed-form Prandtl–Vesic equations; always check foundation settlement independently.',
    ],
    results: [
      { id: 'Nc', labelFa: 'ضریب چسبندگی (N_c)', labelEn: 'Cohesion Factor N_c', value: Nc, unit: '', decimals: 2 },
      { id: 'Nq', labelFa: 'ضریب سربار (N_q)', labelEn: 'Surcharge Factor N_q', value: Nq, unit: '', decimals: 2 },
      { id: 'Ngamma', labelFa: 'ضریب وزن واحد (N_γ)', labelEn: 'Unit Weight Factor N_γ', value: Ngamma, unit: '', decimals: 2 },
      { id: 'q_ult', labelFa: 'ظرفیت باربری نهایی (q_u)', labelEn: 'Ultimate Bearing q_u', value: q_ult, unit: 'kPa', decimals: 1, highlight: true },
      { id: 'q_allow', labelFa: 'ظرفیت باربری مجاز کل (q_u / FS)', labelEn: 'Allowable Gross Bearing q_all', value: q_allow_gross, unit: 'kPa', decimals: 1, highlight: true },
      { id: 'q_allow_net', labelFa: 'ظرفیت باربری مجاز خالص + γDf', labelEn: 'Net-Based Allowable Bearing', value: q_allow_net, unit: 'kPa', decimals: 1 },
      { id: 'Q_allow', labelFa: shape === 'strip' ? 'بار مجاز ستون/دیوار (بر متر طول)' : 'بار محوری مجاز ستون (Q_all)', labelEn: shape === 'strip' ? 'Allowable Line Load' : 'Allowable Column Load Q_all', value: Q_allow, unit: shape === 'strip' ? 'kN/m' : 'kN', decimals: 1, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. ضرایب ظرفیت باربری Prandtl–Vesic برای زاویه اصطکاک φ',
        labelEn: '1. Closed-Form Prandtl–Vesic Bearing Capacity Factors',
        eqLatex: `N_q=e^{\\pi\\tan\\phi}\\tan^2\\left(45^\\circ+\\frac{\\phi}{2}\\right)=${Nq.toFixed(2)},\\quad N_c=${Nc.toFixed(2)},\\quad N_\\gamma=2(N_q+1)\\tan\\phi=${Ngamma.toFixed(2)}`,
      },
      {
        labelFa: '۲. ظرفیت باربری نهایی (با ضرایب شکل پی نواری/مربعی/دایره‌ای)',
        labelEn: '2. Ultimate Bearing Capacity Equation',
        eqLatex: `q_u = s_c\\,c\\,N_c + q\\,N_q + s_\\gamma\\,(0.5\\,\\gamma\\,B\\,N_\\gamma) = ${q_ult.toFixed(1)}\\;\\text{kPa}`,
      },
      {
        labelFa: '۳. ظرفیت مجاز با ضریب اطمینان FS و بار ستون قابل تحمل',
        labelEn: '3. Allowable Bearing Pressure & Column Load Capacity',
        eqLatex: `q_{\\text{all}} = \\frac{q_u}{FS} = \\frac{${q_ult.toFixed(1)}}{${FS.toFixed(2)}} = ${q_allow_gross.toFixed(1)}\\;\\text{kPa},\\qquad Q_{\\text{all}} = ${Q_allow.toFixed(1)}\\;${shape === 'strip' ? '\\text{kN/m}' : '\\text{kN}'}`,
      },
    ],
  };
  }

  return invalid(
    `حالت محاسباتی ژئوتکنیک نامعتبر است: ${String(mode)}`,
    `Unknown geotechnical calculator mode: ${String(mode)}`
  );
}
