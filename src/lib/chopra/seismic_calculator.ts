/**
 * Earthquake Engineering & Structural Dynamics Solver Engine (Faculty 7 — Phase 8)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (mm, m, s, rad/s, Hz, tonnes = Mg, kN, kN/m, kN·m, g = 9.81 m/s²).
 * Educational Analysis — Not a substitute for official seismic building codes (ASCE 7 / Iranian Std 2800 / EC8).
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { SeismicModeId } from '../../contracts/calculator_modes';
export type { SeismicModeId };

export interface SeismicLabInputs {
  // SDOF Free & Forced Vibration
  mass_t?: number;
  stiff_kNm?: number;
  zeta_pct?: number;
  u0_mm?: number;
  v0_mps?: number;
  F0_kN?: number;
  omega_exc_rads?: number;
  // MDOF 2-Story Shear Building
  m1_t?: number;
  m2_t?: number;
  k1_kNm?: number;
  k2_kNm?: number;
  Sa1_g?: number;
  Sa2_g?: number;
  // Equivalent Static & Spectrum
  W_total_kN?: number;
  H_m?: number;
  Ct_coeff?: number;
  x_exp?: number;
  PGA_g?: number;
  T0_s?: number;
  Ts_s?: number;
  B_max?: number;
  R_factor?: number;
  I_imp?: number;
  // Ductility & Torsion
  Vy_kN?: number;
  Ve_el_kN?: number;
  delta_y_mm?: number;
  delta_u_mm?: number;
  T_struct_s?: number;
  B_plan_m?: number;
  e_inherent_m?: number;
  V_story_kN?: number;
  // Base Isolation & Damping
  W_super_kN?: number;
  Kd_kNm?: number;
  Qy_kN?: number;
  D_design_mm?: number;
  zeta_sup_pct?: number;
}

const G_ACC = 9.81;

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

export function calcSeismicLab(mode: SeismicModeId, raw: SeismicLabInputs): CalcOutput {
  if (mode === 'sdof_vibration') {
    const m = raw.mass_t ?? 45;
    const k = raw.stiff_kNm ?? 8000;
    const zetaPct = raw.zeta_pct ?? 5.0;
    const u0 = raw.u0_mm ?? 20;
    const v0 = raw.v0_mps ?? 0.15;
    const F0 = raw.F0_kN ?? 120;
    const omega = raw.omega_exc_rads ?? 11.0;

    if (!allFinite([m, k, zetaPct, u0, v0, F0, omega]) || m <= 0 || k <= 0 || zetaPct < 0 || zetaPct >= 99 || F0 < 0 || omega < 0) {
      return invalid(
        'جرم (m > 0)، سختی (k > 0)، میرایی (0 ≤ ζ < 99%)، نیرو و بسامد تحریک باید معتبر باشند.',
        'Valid SDOF mass > 0, stiffness > 0, 0 <= zeta < 99%, force >= 0, and omega >= 0 required.'
      );
    }

    const zeta = zetaPct / 100;
    // m [tonnes = Mg = 10^3 kg], k [kN/m = 10^3 N/m] -> k/m has exact unit s^-2
    const wn = Math.sqrt(k / m);
    const Tn = (2 * Math.PI) / wn;
    const fn = 1 / Tn;
    const wd = wn * Math.sqrt(1 - zeta * zeta);
    const c_cr = 2 * m * wn; // kN·s/m
    const deltaLog = (2 * Math.PI * zeta) / Math.sqrt(1 - zeta * zeta);

    // Free vibration amplitude (u0 in mm -> convert to m or work cleanly in mm: v0 m/s = v0*1000 mm/s)
    const v0_mms = v0 * 1000;
    const B_free = (v0_mms + zeta * wn * u0) / wd;
    const A_free_mm = Math.sqrt(u0 * u0 + B_free * B_free);

    // Harmonic forced response
    const ust_mm = (F0 / k) * 1000;
    const beta = omega / wn;
    const denom = Math.sqrt(Math.pow(1 - beta * beta, 2) + Math.pow(2 * zeta * beta, 2));
    const daf = 1 / denom;
    const uSteady_mm = ust_mm * daf;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(beta - 1.0) <= 0.18) {
      warningsFa.push(`نسبت بسامد β = ${beta.toFixed(2)} در محدوده تشدید (Resonance: 0.82 ≤ β ≤ 1.18) است و بزرگنمایی دینامیکی شدید رخ می‌دهد.`);
      warningsEn.push(`Frequency ratio beta = ${beta.toFixed(2)} lies inside the near-resonance band (0.82 to 1.18).`);
    }
    if (zeta === 0 && Math.abs(beta - 1.0) < 1e-4) {
      return invalid('در میرایی صفر و β = 1.0 پاسخ تشدید به سمت بی‌نهایت واگرا می‌شود.', 'Undamped exact resonance (zeta=0, beta=1) diverges to infinity.');
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'wn', labelFa: 'بسامد دایره‌ای طبیعی (ω_n)', labelEn: 'Natural Circular Frequency ω_n', value: wn, unit: 'rad/s', decimals: 2 },
        { id: 'Tn', labelFa: 'زمان تناوب طبیعی (T_n)', labelEn: 'Natural Period T_n', value: Tn, unit: 's', decimals: 3, highlight: true },
        { id: 'wd', labelFa: 'بسامد میراشده (ω_d)', labelEn: 'Damped Frequency ω_d', value: wd, unit: 'rad/s', decimals: 2 },
        { id: 'ccr', labelFa: 'میرایی بحرانی (c_cr)', labelEn: 'Critical Damping c_cr', value: c_cr, unit: 'kN·s/m', decimals: 1 },
        { id: 'daf', labelFa: 'ضریب بزرگنمایی دینامیکی (DAF)', labelEn: 'Dynamic Amplification Factor (DAF)', value: daf, unit: '', decimals: 2, highlight: true },
        { id: 'uSteady', labelFa: 'دامنه پاسخ دائمی اجباری (u_max)', labelEn: 'Steady-State Forced Amplitude', value: uSteady_mm, unit: 'mm', decimals: 2, highlight: true },
        { id: 'A_free', labelFa: 'دامنه ارتعاش آزاد اولیه (A_free)', labelEn: 'Initial Free-Vibration Envelope', value: A_free_mm, unit: 'mm', decimals: 2 },
        { id: 'deltaLog', labelFa: 'کاهش لگاریتمی (δ)', labelEn: 'Logarithmic Decrement δ', value: deltaLog, unit: '', decimals: 3 },
      ],
      steps: [
        {
          labelFa: '۱. بسامد طبیعی ω_n، زمان تناوب T_n و بسامد میراشده ω_d',
          labelEn: '1. Natural Circular Frequency, Period & Damped Frequency',
          eqLatex: `\\omega_n = \\sqrt{\\frac{${k}}{${m}}} = ${wn.toFixed(2)}\\;\\text{rad/s},\\quad T_n = \\frac{2\\pi}{\\omega_n} = ${Tn.toFixed(3)}\\;\\text{s},\\quad f_n = ${fn.toFixed(2)}\\;\\text{Hz}`,
        },
        {
          labelFa: '۲. نسبت بسامد β، بزرگنمایی دینامیکی DAF و تغییرمکان بیشینه',
          labelEn: '2. Frequency Ratio beta, Dynamic Amplification Factor & Peak Amplitude',
          eqLatex: `\\beta = \\frac{${omega.toFixed(2)}}{${wn.toFixed(2)}} = ${beta.toFixed(3)},\\quad \\text{DAF} = \\frac{1}{\\sqrt{(1-\\beta^2)^2 + (2\\zeta\\beta)^2}} = ${daf.toFixed(2)},\\quad u_{\\max} = ${uSteady_mm.toFixed(2)}\\;\\text{mm}`,
        },
      ],
    };
  }

  if (mode === 'mdof_modal') {
    const m1 = raw.m1_t ?? 120;
    const m2 = raw.m2_t ?? 90;
    const k1 = raw.k1_kNm ?? 24000;
    const k2 = raw.k2_kNm ?? 16000;
    const Sa1 = raw.Sa1_g ?? 0.55;
    const Sa2 = raw.Sa2_g ?? 0.72;

    if (!allFinite([m1, m2, k1, k2, Sa1, Sa2]) || m1 <= 0 || m2 <= 0 || k1 <= 0 || k2 <= 0 || Sa1 < 0 || Sa2 < 0) {
      return invalid('جرم و سختی هر دو طبقه باید مثبت و شتاب طیفی غیرمنفی باشند.', 'Positive story masses/stiffnesses and non-negative spectral accelerations required.');
    }

    // Closed-form 2x2 generalized eigenvalue problem:
    // m1*m2*lam^2 - (m2*(k1+k2) + m1*k2)*lam + k1*k2 = 0
    const a = m1 * m2;
    const b = -(m2 * (k1 + k2) + m1 * k2);
    const c = k1 * k2;
    const disc = Math.sqrt(Math.max(0, b * b - 4 * a * c));
    const lam1 = (-b - disc) / (2 * a);
    const lam2 = (-b + disc) / (2 * a);

    const w1 = Math.sqrt(lam1);
    const w2 = Math.sqrt(lam2);
    const T1 = (2 * Math.PI) / w1;
    const T2 = (2 * Math.PI) / w2;

    // Mode shapes normalized so phi[0] = 1 -> phi_2 = (k1 + k2 - m1*lam)/k2
    const phi1_2 = (k1 + k2 - m1 * lam1) / k2;
    const phi2_2 = (k1 + k2 - m1 * lam2) / k2;

    const L1 = m1 * 1 + m2 * phi1_2;
    const Mgen1 = m1 * 1 + m2 * phi1_2 * phi1_2;
    const Gamma1 = L1 / Mgen1;
    const Meff1 = (L1 * L1) / Mgen1;

    const L2 = m1 * 1 + m2 * phi2_2;
    const Mgen2 = m1 * 1 + m2 * phi2_2 * phi2_2;
    const Gamma2 = L2 / Mgen2;
    const Meff2 = (L2 * L2) / Mgen2;

    const pct1 = (Meff1 / (m1 + m2)) * 100;
    const pct2 = (Meff2 / (m1 + m2)) * 100;

    // Modal base shears: Meff [t] * g [m/s^2] * Sa [g] -> kN
    const Vb1 = Meff1 * G_ACC * Sa1;
    const Vb2 = Meff2 * G_ACC * Sa2;
    const V_srss = Math.sqrt(Vb1 * Vb1 + Vb2 * Vb2);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (pct1 < 75) {
      warningsFa.push(`جرم مؤثر مود اول (${pct1.toFixed(1)}%) کمتر از ۷۵٪ است؛ مشارکت مود دوم (${pct2.toFixed(1)}%) در طراحی حیاتی است.`);
      warningsEn.push(`First-mode effective mass (${pct1.toFixed(1)}%) is below 75%; 2nd mode contribution is essential.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'T1', labelFa: 'زمان تناوب مود اول (T_1)', labelEn: 'Fundamental Mode Period T_1', value: T1, unit: 's', decimals: 3, highlight: true },
        { id: 'T2', labelFa: 'زمان تناوب مود دوم (T_2)', labelEn: 'Second Mode Period T_2', value: T2, unit: 's', decimals: 3 },
        { id: 'phi1', labelFa: 'نسبت تغییرمکان بام/طبقه ۱ در مود اول (φ_12)', labelEn: 'Mode 1 Shape Ratio φ_12', value: phi1_2, unit: '', decimals: 3 },
        { id: 'pct1', labelFa: 'درصد مشارکت جرمی مود اول', labelEn: 'Mode 1 Mass Participation', value: pct1, unit: '%', decimals: 1, highlight: true },
        { id: 'pct2', labelFa: 'درصد مشارکت جرمی مود دوم', labelEn: 'Mode 2 Mass Participation', value: pct2, unit: '%', decimals: 1 },
        { id: 'Vb1', labelFa: 'برش پایه مود اول (V_b1)', labelEn: 'Mode 1 Base Shear V_b1', value: Vb1, unit: 'kN', decimals: 1 },
        { id: 'Vsrss', labelFa: 'برش پایه ترکیبی SRSS', labelEn: 'Combined Base Shear V_SRSS', value: V_srss, unit: 'kN', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. حل معادله مشخصه |K - ω²M| = 0 و تعیین بسامدها و بردار مود',
          labelEn: '1. Generalized Eigenvalue Solution det(K - ω²M) = 0',
          eqLatex: `\\omega_1 = ${w1.toFixed(2)}\\;\\text{rad/s}\\;(T_1=${T1.toFixed(3)}\\;\\text{s}),\\quad \\omega_2 = ${w2.toFixed(2)}\\;\\text{rad/s}\\;(T_2=${T2.toFixed(3)}\\;\\text{s}),\\quad \\phi_1=\\begin{bmatrix}1\\\\${phi1_2.toFixed(3)}\\end{bmatrix}`,
        },
        {
          labelFa: '۲. ضریب مشارکت Γ_i، جرم مؤثر M*_i و ترکیب مودال SRSS',
          labelEn: '2. Modal Participation Factor, Effective Mass & SRSS Base Shear',
          eqLatex: `\\Gamma_1 = ${Gamma1.toFixed(3)},\\; M_1^* = ${Meff1.toFixed(1)}\\;\\text{t}\\;(${pct1.toFixed(1)}\\%),\\quad V_{\\text{SRSS}} = \\sqrt{${Vb1.toFixed(1)}^2 + ${Vb2.toFixed(1)}^2} = ${V_srss.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'equiv_static') {
    const W = raw.W_total_kN ?? 18000;
    const H = raw.H_m ?? 21.0;
    const Ct = raw.Ct_coeff ?? 0.05;
    const xExp = raw.x_exp ?? 0.75;
    const A = raw.PGA_g ?? 0.35;
    const T0 = raw.T0_s ?? 0.15;
    const Ts = raw.Ts_s ?? 0.60;
    const Bmax = raw.B_max ?? 2.50;
    const R = raw.R_factor ?? 6.5;
    const Iimp = raw.I_imp ?? 1.2;

    if (!allFinite([W, H, Ct, xExp, A, T0, Ts, Bmax, R, Iimp]) || W <= 0 || H <= 0 || Ct <= 0 || xExp <= 0 || A <= 0 || T0 <= 0 || Ts <= T0 || Bmax <= 1 || R < 1 || Iimp < 0.8) {
      return invalid(
        'وزن، ارتفاع، شتاب مبنا (A > 0)، ضرایب طیف (T_s > T_0 > 0) و ضریب رفتار (R ≥ 1) باید معتبر باشند.',
        'Valid positive building weight/height, PGA > 0, Ts > T0 > 0, and R >= 1.0 required.'
      );
    }

    const Ta = Ct * Math.pow(H, xExp);
    const B0 = 1.0;
    let B = Bmax;
    if (Ta <= T0) {
      B = B0 + (Bmax - B0) * (Ta / T0);
    } else if (Ta > Ts) {
      B = Math.max(0.4, Bmax * Math.pow(Ts / Ta, 2 / 3));
    }

    const C_raw = (A * B * Iimp) / R;
    const C_min = 0.12 * A * Iimp;
    const C_gov = Math.max(C_raw, C_min);
    const V = C_gov * W;
    const Ft = Ta > 0.7 ? Math.min(0.25 * V, 0.07 * Ta * V) : 0;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (C_raw < C_min) {
      warningsFa.push(`ضریب حداقل زلزله (C_min = 0.12 A I = ${C_min.toFixed(4)}) بر مقدار طیفی حاکم شده است.`);
      warningsEn.push(`Minimum seismic coefficient C_min (${C_min.toFixed(4)}) governs over calculated A*B*I/R.`);
    }
    if (Ft > 0) {
      warningsFa.push(`به دلیل T = ${Ta.toFixed(2)} > 0.7 s، نیروی متمرکز شلاقی F_t = ${Ft.toFixed(1)} kN باید به تراز بام اضافه شود.`);
      warningsEn.push(`Because T > 0.7 s, concentrated top whipping force Ft = ${Ft.toFixed(1)} kN applies at roof level.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Ta', labelFa: 'زمان تناوب تجربی ساختمان (T_a)', labelEn: 'Empirical Fundamental Period T_a', value: Ta, unit: 's', decimals: 3, highlight: true },
        { id: 'B_spec', labelFa: 'ضریب بازتاب طیف طرح (B)', labelEn: 'Spectral Amplification Factor B', value: B, unit: '', decimals: 3 },
        { id: 'Sa_el', labelFa: 'شتاب طیفی الاستیک (S_a = A B)', labelEn: 'Elastic Spectral Acceleration S_a', value: A * B, unit: 'g', decimals: 3 },
        { id: 'C_gov', labelFa: 'ضریب زلزله طراحی حاکم (C)', labelEn: 'Governing Seismic Coefficient C', value: C_gov, unit: '', decimals: 4, highlight: true },
        { id: 'V_base', labelFa: 'نیروی برش پایه طرح (V = C W)', labelEn: 'Design Base Shear V', value: V, unit: 'kN', decimals: 1, highlight: true },
        { id: 'Ft_top', labelFa: 'نیروی متمرکز شلاقی بام (F_t)', labelEn: 'Concentrated Roof Force F_t', value: Ft, unit: 'kN', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. زمان تناوب تجربی T_a و ضریب بازتاب طیف پاسخ B',
          labelEn: '1. Empirical Period T_a & Spectral Amplification Factor B',
          eqLatex: `T_a = ${Ct}\\,(${H.toFixed(1)})^{${xExp}} = ${Ta.toFixed(3)}\\;\\text{s} \\implies B = ${B.toFixed(3)},\\quad S_a = A B = ${(A * B).toFixed(3)}\\,g`,
        },
        {
          labelFa: '۲. ضریب زلزله C = max(A B I / R, 0.12 A I) و برش پایه V',
          labelEn: '2. Seismic Coefficient C & Design Base Shear V',
          eqLatex: `C = \\max\\left(\\frac{${A}(${B.toFixed(3)})(${Iimp})}{${R}},\\;${C_min.toFixed(4)}\\right) = ${C_gov.toFixed(4)} \\implies V = ${V.toFixed(1)}\\;\\text{kN}`,
        },
      ],
    };
  }

  if (mode === 'ductility_torsion') {
    const Vy = raw.Vy_kN ?? 2800;
    const Ve = raw.Ve_el_kN ?? 9200;
    const dy = raw.delta_y_mm ?? 22;
    const du = raw.delta_u_mm ?? 96;
    const Ts = raw.T_struct_s ?? 0.85;
    const Bplan = raw.B_plan_m ?? 24.0;
    const eInh = raw.e_inherent_m ?? 1.8;
    const Vstory = raw.V_story_kN ?? 2400;

    if (!allFinite([Vy, Ve, dy, du, Ts, Bplan, eInh, Vstory]) || Vy <= 0 || Ve < Vy || dy <= 0 || du < dy || Ts <= 0 || Bplan <= 0 || eInh < 0 || Vstory <= 0) {
      return invalid(
        'ظرفیت تسلیم و الاستیک (V_e ≥ V_y > 0)، تغییرمکان‌ها (δ_u ≥ δ_y > 0) و ابعاد پلان باید معتبر باشند.',
        'Valid Ve >= Vy > 0, delta_u >= delta_y > 0, T > 0, and B_plan > 0 required.'
      );
    }

    const mu = du / dy;
    const R_mu = Ts >= 0.5 ? mu : Math.sqrt(2 * mu - 1);
    const R_actual = Ve / Vy;
    const ea = 0.05 * Bplan;
    const e_design = eInh + ea;
    const e_amplified = 1.5 * eInh + ea; // extreme irregularity amplification reference
    const Mt = Vstory * e_design;
    // Reference torsional shear boost for perimeter lateral elements
    const torsBoostPct = ((3 * e_design) / Bplan) * 100;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (mu < 2.0) {
      warningsFa.push(`ضریب شکل‌پذیری (μ = ${mu.toFixed(2)}) پایین است؛ سازه رفتار نیمه‌ترد دارد.`);
      warningsEn.push(`Displacement ductility mu = ${mu.toFixed(2)} is low; limited inelastic energy dissipation.`);
    }
    if (eInh / Bplan > 0.15) {
      warningsFa.push(`برون‌مرکزیت ذاتی (${((eInh / Bplan) * 100).toFixed(1)}% عرض پلان) قابل‌توجه است؛ احتمال نامنظمی پیچشی و نیاز به ضریب تشدید A_x وجود دارد.`);
      warningsEn.push(`Inherent eccentricity exceeds 15% of plan width; check torsional irregularity amplification Ax.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'mu', labelFa: 'ضریب شکل‌پذیری تغییرمکان (μ = δ_u / δ_y)', labelEn: 'Displacement Ductility μ', value: mu, unit: '', decimals: 2, highlight: true },
        { id: 'Rmu', labelFa: 'ضریب کاهش شکل‌پذیری نیومارک–هال (R_μ)', labelEn: 'Newmark-Hall Reduction R_μ', value: R_mu, unit: '', decimals: 2, highlight: true },
        { id: 'Ract', labelFa: 'نسبت تقاضای الاستیک به تسلیم (V_e / V_y)', labelEn: 'Strength Demand Ratio Ve / Vy', value: R_actual, unit: '', decimals: 2 },
        { id: 'ea', labelFa: 'برون‌مرکزیت اتفاقی پلان (e_a = ±0.05 B)', labelEn: 'Accidental Eccentricity e_a', value: ea, unit: 'm', decimals: 2 },
        { id: 'ed', labelFa: 'برون‌مرکزیت طراحی (e + e_a)', labelEn: 'Design Eccentricity e_d', value: e_design, unit: 'm', decimals: 2, highlight: true },
        { id: 'Mt', labelFa: 'لنگر پیچشی طبقه (M_t = V e_d)', labelEn: 'Story Torsional Moment M_t', value: Mt, unit: 'kN·m', decimals: 1 },
        { id: 'boost', labelFa: 'افزایش برش مرجع لبه بحرانی پلان', labelEn: 'Perimeter Edge Shear Increase Est.', value: torsBoostPct, unit: '%', decimals: 1 },
      ],
      steps: [
        {
          labelFa: '۱. ضریب شکل‌پذیری μ و کاهش نیروی شکل‌پذیری R_μ (قانون نیومارک–هال)',
          labelEn: '1. Ductility Ratio μ & Newmark-Hall Reduction Factor R_μ',
          eqLatex: `\\mu = \\frac{${du.toFixed(1)}}{${dy.toFixed(1)}} = ${mu.toFixed(2)},\\qquad ${Ts >= 0.5 ? `T \\ge 0.5\\;\\text{s} \\implies R_{\\mu} = \\mu = ${R_mu.toFixed(2)}` : `T < 0.5\\;\\text{s} \\implies R_{\\mu} = \\sqrt{2\\mu - 1} = ${R_mu.toFixed(2)}`}`,
        },
        {
          labelFa: '۲. برون‌مرکزیت اتفاقی و ذاتی و لنگر پیچشی طراحی M_t',
          labelEn: '2. Design Eccentricity (e + 0.05 B) & Story Torsional Moment',
          eqLatex: `e_d = ${eInh.toFixed(2)} + 0.05(${Bplan.toFixed(1)}) = ${e_design.toFixed(2)}\\;\\text{m},\\qquad M_t = V\\,e_d = ${Mt.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}\\;(e_{\\text{amp}}=${e_amplified.toFixed(2)}\\;\\text{m})`,
        },
      ],
    };
  }

  // mode === 'base_isolation_damping'
  const Wsup = raw.W_super_kN ?? 12000;
  const Kd = raw.Kd_kNm ?? 9500;
  const Qy = raw.Qy_kN ?? 420;
  const D_mm = raw.D_design_mm ?? 220;
  const zetaSup = raw.zeta_sup_pct ?? 5.0;

  if (!allFinite([Wsup, Kd, Qy, D_mm, zetaSup]) || Wsup <= 0 || Kd <= 0 || Qy < 0 || D_mm <= 0 || zetaSup < 0 || zetaSup > 40) {
    return invalid(
      'وزن روسازه، سختی پس‌تسلیم جداساز (K_d > 0)، تغییرمکان طراحی (D > 0) و نیروی تسلیم Q_y ≥ 0 باید معتبر باشند.',
      'Valid positive superstructure weight, post-yield stiffness Kd > 0, D > 0, and Qy >= 0 required.'
    );
  }

  const D_m = D_mm / 1000;
  // LRB bilinear parameters: K1 = 10*Kd -> yield displacement Dy = Qy / (K1 - Kd) = Qy / (9*Kd)
  const Dy_m = Qy > 0 ? Qy / (9 * Kd) : 0;
  const isElastic = Qy > 0 && D_m <= Dy_m;
  const Keff = isElastic ? 10 * Kd : Kd + Qy / D_m; // kN/m
  const Teff = 2 * Math.PI * Math.sqrt(Wsup / (G_ACC * Keff));
  const Ed_kJm = isElastic ? 0 : 4 * Qy * Math.max(0, D_m - Dy_m); // energy dissipated per cycle (kJ = kN·m)
  const beta_hyst = Ed_kJm / (2 * Math.PI * Keff * D_m * D_m);
  const beta_eff = beta_hyst + zetaSup / 100;
  const beta_pct = beta_eff * 100;
  // Eurocode/ASCE damping reduction factor B_L = (beta_eff / 0.05)^0.30 (standard reference eta = sqrt(10/(5+beta_pct)))
  const B_L = Math.pow(Math.max(0.05, beta_eff) / 0.05, 0.30);
  const V_iso = Keff * D_m;
  const Cs_iso = V_iso / Wsup;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (isElastic) {
    warningsFa.push(`تغییرمکان طراحی (${D_mm.toFixed(1)} mm) کوچک‌تر یا مساوی تغییرمکان تسلیم هسته سربی (D_y = ${(Dy_m * 1000).toFixed(1)} mm) است؛ جداساز در ناحیه الاستیک باقی می‌ماند و استهلاک هیسترزیس صفر است.`);
    warningsEn.push(`Design displacement (${D_mm.toFixed(1)} mm) <= yield displacement Dy (${(Dy_m * 1000).toFixed(1)} mm); isolator remains elastic with zero hysteretic damping.`);
  }
  if (Teff < 2.0) {
    warningsFa.push(`زمان تناوب مؤثر سیستم جداسازشده (T_eff = ${Teff.toFixed(2)} s) کمتر از ۲.۰ ثانیه است؛ برای جداسازی مؤثر معمولاً T_eff ≥ 2.0–3.0 s هدف‌گذاری می‌شود.`);
    warningsEn.push(`Effective isolated period (${Teff.toFixed(2)} s) is under 2.0 s; softer isolators improve period-shift isolation.`);
  }
  if (beta_pct > 30) {
    warningsFa.push(`میرایی معادل مؤثر (${beta_pct.toFixed(1)}%) بالای ۳۰٪ است؛ در تحلیل دقیق پاسخ جداساز استفاده از تحلیل تاریخچه زمانی غیرخطی ضروری است.`);
    warningsEn.push(`Effective damping (${beta_pct.toFixed(1)}%) exceeds 30%; nonlinear time-history verification is advised.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'Keff', labelFa: 'سختی سکانتی مؤثر جداساز (K_eff)', labelEn: 'Effective Secant Stiffness K_eff', value: Keff, unit: 'kN/m', decimals: 0 },
      { id: 'Teff', labelFa: 'زمان تناوب مؤثر جداسازی (T_eff)', labelEn: 'Effective Isolated Period T_eff', value: Teff, unit: 's', decimals: 2, highlight: true },
      { id: 'Ed', labelFa: 'انرژی مستهلک‌شده در هر چرخه (E_D)', labelEn: 'Hysteretic Energy per Cycle E_D', value: Ed_kJm, unit: 'kJ', decimals: 1 },
      { id: 'betaPct', labelFa: 'میرایی ویسکوز معادل کل (β_eff)', labelEn: 'Equivalent Viscous Damping β_eff', value: beta_pct, unit: '%', decimals: 1, highlight: true },
      { id: 'BL', labelFa: 'ضریب کاهش طیفی میرایی (B_L)', labelEn: 'Damping Reduction Factor B_L', value: B_L, unit: '', decimals: 2 },
      { id: 'Viso', labelFa: 'برش پایه انتقالی به روسازه (V_iso)', labelEn: 'Isolated Base Shear Transmitted', value: V_iso, unit: 'kN', decimals: 1, highlight: true },
      { id: 'Cs_iso', labelFa: 'نسبت برش پایه لرزه‌ای جداسازشده (V_iso / W)', labelEn: 'Normalized Isolated Base Shear', value: Cs_iso, unit: 'g', decimals: 3 },
    ],
    steps: [
      {
        labelFa: '۱. سختی مؤثر سکانتی و زمان تناوب انتقال‌یافته جداساز T_eff',
        labelEn: '1. Effective Isolation Stiffness & Shifted Period T_eff',
        eqLatex: `K_{\\text{eff}} = K_d + \\frac{Q_y}{D} = ${Kd} + \\frac{${Qy}}{${D_m.toFixed(3)}} = ${Keff.toFixed(0)}\\;\\text{kN/m},\\qquad T_{\\text{eff}} = 2\\pi\\sqrt{\\frac{W}{g\\,K_{\\text{eff}}}} = ${Teff.toFixed(2)}\\;\\text{s}`,
      },
      {
        labelFa: '۲. اتلاف انرژی حلقوی E_D، میرایی معادل β_eff و برش انتقالی V_iso',
        labelEn: '2. Hysteretic Energy Dissipation, Effective Damping & Isolated Base Shear',
        eqLatex: `E_D = 4 Q_y (D - D_y) = ${Ed_kJm.toFixed(1)}\\;\\text{kJ},\\quad \\beta_{\\text{eff}} = ${beta_pct.toFixed(1)}\\%,\\quad B_L = ${B_L.toFixed(2)},\\quad V_{\\text{iso}} = ${V_iso.toFixed(1)}\\;\\text{kN}`,
      },
    ],
  };
}
