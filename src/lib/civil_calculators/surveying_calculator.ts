/**
 * Surveying & Geomatics Engineering Solver Engine (Faculty 9 — Phase 9)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI (m, mm, km, m², m³, deg, ppm).
 * Educational Analysis — Not a substitute for certified cadastral/geodetic adjustment software.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { SurveyingModeId } from '../../contracts/calculator_modes';
export type { SurveyingModeId };

export interface SurveyingLabInputs {
  // 1. Differential leveling
  BM_A_m?: number;
  sum_BS_m?: number;
  sum_FS_m?: number;
  true_BM_B_m?: number;
  dist_km?: number;
  allow_k_mm?: number;
  // 2. Traverse & Coordinate Closure
  N_start?: number;
  E_start?: number;
  az1_deg?: number;
  d1_m?: number;
  az2_deg?: number;
  d2_m?: number;
  az3_deg?: number;
  d3_m?: number;
  // 3. Circular Route Curve Stakeout
  R_m?: number;
  Delta_deg?: number;
  PI_stat_m?: number;
  chord_sub_m?: number;
  // 4. Earthwork Prismoidal Volume
  A1_m2?: number;
  A2_m2?: number;
  Am_m2?: number;
  L_seg_m?: number;
  swell_pct?: number;
  shrink_pct?: number;
  // 5. Photogrammetry & GNSS Baseline
  f_mm?: number;
  H_agl_m?: number;
  h_obj_m?: number;
  r_img_mm?: number;
  px_um?: number;
  base_km?: number;
  gnss_a_mm?: number;
  gnss_b_ppm?: number;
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

export function calcSurveyingLab(mode: SurveyingModeId, raw: SurveyingLabInputs): CalcOutput {
  if (mode === 'diff_leveling') {
    const bmA = raw.BM_A_m ?? 1245.620;
    const bs = raw.sum_BS_m ?? 14.832;
    const fs = raw.sum_FS_m ?? 11.418;
    const trueB = raw.true_BM_B_m ?? 1249.020;
    const distKm = raw.dist_km ?? 2.4;
    const kAllow = raw.allow_k_mm ?? 12.0;

    if (!allFinite([bmA, bs, fs, trueB, distKm, kAllow]) || distKm <= 0 || kAllow <= 0) {
      return invalid('تمامی ارتفاعات، قرائت‌های تراز، طول مسیر (K > 0) و ضریب مجاز خطا باید معتبر باشند.', 'Valid elevations, backsight/foresight sums, loop distance K > 0, and k > 0 required.');
    }

    const elevB_raw = bmA + (bs - fs);
    const misclosure_m = elevB_raw - trueB;
    const misclosure_mm = misclosure_m * 1000;
    const allow_mm = kAllow * Math.sqrt(distKm);
    const precisionPerKm = Math.abs(misclosure_mm) / Math.sqrt(distKm);
    const passed = Math.abs(misclosure_mm) <= allow_mm;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (!passed) {
      warningsFa.push(`خطای بست تراز (${Math.abs(misclosure_mm).toFixed(1)} mm) از حد مجاز آیین‌نامه (±${allow_mm.toFixed(1)} mm) بیشتر است؛ تکرار ترازیابی لازم است.`);
      warningsEn.push(`Leveling misclosure (${Math.abs(misclosure_mm).toFixed(1)} mm) exceeds allowable limit (±${allow_mm.toFixed(1)} mm).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'dH', labelFa: 'اختلاف ارتفاع قرائتی $(\\sum \\mathrm{BS} - \\sum \\mathrm{FS})$', labelEn: 'Measured Elevation Difference ($\\Delta H$)', value: bs - fs, unit: 'm', decimals: 4 },
        { id: 'elevB', labelFa: 'تراز محاسبه‌شده ایستگاه پایانی $B$', labelEn: 'Computed Unadjusted Elev. $B$', value: elevB_raw, unit: 'm', decimals: 4, highlight: true },
        { id: 'errMm', labelFa: 'خطای بست تراز $(e_h = H_{B,\\mathrm{meas}} - H_{B,\\mathrm{true}})$', labelEn: 'Vertical Misclosure $e_h$', value: misclosure_mm, unit: 'mm', decimals: 1, highlight: true },
        { id: 'allowMm', labelFa: 'حد مجاز خطای بست آیین‌نامه $(\\pm k\\sqrt{K})$', labelEn: 'Allowable Tolerance ($\\pm k\\sqrt{K}$)', value: allow_mm, unit: 'mm', decimals: 1 },
        { id: 'prec', labelFa: 'شاخص دقت نسبی مسیر $(e/\\sqrt{K})$', labelEn: 'Achieved Precision Factor ($e/\\sqrt{K}$)', value: precisionPerKm, unit: 'mm/√km', decimals: 2 },
        { id: 'corrB', labelFa: 'تراز تعدیل‌شده ایستگاه پایانی $B$', labelEn: 'Adjusted Elevation at $B$', value: elevB_raw - misclosure_m, unit: 'm', decimals: 4, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. ارتفاع محاسبه‌شده از جمع قرائت‌های عقب و جلو $(\\sum \\mathrm{BS} - \\sum \\mathrm{FS})$',
          labelEn: '1. Arithmetic Elevation Check via $\\sum \\mathrm{BS} - \\sum \\mathrm{FS}$',
          eqLatex: `H_B = ${bmA.toFixed(3)} + (${bs.toFixed(3)} - ${fs.toFixed(3)}) = ${elevB_raw.toFixed(4)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. خطای بست و مقایسه با رواداری مرتبه مهندسی $\\pm k\\sqrt{K}$',
          labelEn: '2. Loop Misclosure vs. Permissible Tolerance $\\pm k\\sqrt{K}$',
          eqLatex: `e_h = ${misclosure_mm.toFixed(1)}\\;\\text{mm},\\qquad e_{\\text{allow}} = \\pm ${kAllow}\\sqrt{${distKm}} = \\pm ${allow_mm.toFixed(1)}\\;\\text{mm}`,
        },
      ],
    };
  }

  if (mode === 'traverse_coords') {
    const N0 = raw.N_start ?? 1000.0;
    const E0 = raw.E_start ?? 500.0;
    const az1 = raw.az1_deg ?? 38.5;
    const d1 = raw.d1_m ?? 125.0;
    const az2 = raw.az2_deg ?? 142.0;
    const d2 = raw.d2_m ?? 160.0;
    const az3 = raw.az3_deg ?? 276.2;
    const d3 = raw.d3_m ?? 176.8;

    if (!allFinite([N0, E0, az1, d1, az2, d2, az3, d3]) || d1 <= 0 || d2 <= 0 || d3 <= 0) {
      return invalid('طول اضلاع پیمایش باید مثبت و آزیموت‌ها معتبر باشند.', 'All traverse side distances must be positive.');
    }

    const r = Math.PI / 180;
    const dN1 = d1 * Math.cos(az1 * r);
    const dE1 = d1 * Math.sin(az1 * r);
    const dN2 = d2 * Math.cos(az2 * r);
    const dE2 = d2 * Math.sin(az2 * r);
    const dN3 = d3 * Math.cos(az3 * r);
    const dE3 = d3 * Math.sin(az3 * r);

    const N1 = N0 + dN1;
    const E1 = E0 + dE1;
    const eN = dN1 + dN2 + dN3;
    const eE = dE1 + dE2 + dE3;
    const perim = d1 + d2 + d3;
    const linearErr = Math.sqrt(eN * eN + eE * eE);
    const relDenom = linearErr > 1e-6 ? perim / linearErr : 999999;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (relDenom < 5000) {
      warningsFa.push(`دقت نسبی بست پیمایش (1 : ${Math.round(relDenom)}) از حد متعارف درجه ۱/۵۰۰۰ کمتر است؛ خطای زاویه یا طول کنترل شود.`);
      warningsEn.push(`Linear closure precision (1:${Math.round(relDenom)}) is coarser than 1:5000 engineering threshold.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'N1', labelFa: 'مختصات شمالی ایستگاه دوم (N₁)', labelEn: 'Station 1 Northing N₁', value: N1, unit: 'm', decimals: 3 },
        { id: 'E1', labelFa: 'مختصات شرقی ایستگاه دوم (E₁)', labelEn: 'Station 1 Easting E₁', value: E1, unit: 'm', decimals: 3 },
        { id: 'eN', labelFa: 'خطای بست در راستای شمال (e_N = ΣΔN)', labelEn: 'Northing Misclosure e_N', value: eN, unit: 'm', decimals: 3 },
        { id: 'eE', labelFa: 'خطای بست در راستای شرق (e_E = ΣΔE)', labelEn: 'Easting Misclosure e_E', value: eE, unit: 'm', decimals: 3 },
        { id: 'eLin', labelFa: 'خطای خطی بست کل حلقه (e_L)', labelEn: 'Total Linear Misclosure e_L', value: linearErr, unit: 'm', decimals: 3, highlight: true },
        { id: 'relP', labelFa: 'مخرج کسر دقت نسبی پیمایش (1 : K)', labelEn: 'Relative Closure Ratio (1 : K)', value: relDenom, unit: '', decimals: 0, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مولفه‌های مختصاتی هر ضلع (ΔN = D cos α , ΔE = D sin α)',
          labelEn: '1. Latitude (ΔN) and Departure (ΔE) Components',
          eqLatex: `\\Delta N_1 = ${d1}\\cos(${az1}^\\circ) = ${dN1.toFixed(3)}\\;\\text{m},\\quad \\Delta E_1 = ${d1}\\sin(${az1}^\\circ) = ${dE1.toFixed(3)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. خطای بست خطی پیمایش بسته و نسبت دقت 1 : (P / e_L)',
          labelEn: '2. Total Linear Misclosure & Relative Precision',
          eqLatex: `e_L = \\sqrt{(${eN.toFixed(3)})^2 + (${eE.toFixed(3)})^2} = ${linearErr.toFixed(3)}\\;\\text{m},\\qquad \\text{Precision} = 1 : ${Math.round(relDenom)}`,
        },
      ],
    };
  }

  if (mode === 'route_curves') {
    const R = raw.R_m ?? 320;
    const Delta = raw.Delta_deg ?? 38;
    const PI = raw.PI_stat_m ?? 2450;
    const chord = raw.chord_sub_m ?? 20;

    if (!allFinite([R, Delta, PI, chord]) || R <= 0 || Delta <= 0 || Delta >= 175 || chord <= 0) {
      return invalid('شعاع قوس (R > 0)، زاویه انحراف (0 < Δ < 175°) و گام وتری باید معتبر باشند.', 'Positive curve radius R, 0 < Delta < 175 deg, and chord step required.');
    }

    const dRad = (Delta * Math.PI) / 180;
    const T = R * Math.tan(dRad / 2);
    const Lc = R * dRad;
    const C = 2 * R * Math.sin(dRad / 2);
    const M = R * (1 - Math.cos(dRad / 2));
    const PC = PI - T;
    const PT = PC + Lc;
    const deflChordDeg = (90 * chord) / (Math.PI * R);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (chord / R > 0.1) {
      warningsFa.push(`طول وتر فرعی (${chord} m) بیش از ۱۰٪ شعاع است؛ برای دقت پیاده‌سازی قوس از وترهای کوتاه‌تر استفاده کنید.`);
      warningsEn.push(`Chord step (${chord} m) > 0.1 R; shorter sub-chords improve arc setting accuracy.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'T', labelFa: 'طول مماس قوس (T = R tan Δ/2)', labelEn: 'Tangent Length T', value: T, unit: 'm', decimals: 2, highlight: true },
        { id: 'Lc', labelFa: 'طول کمان قوس (L_c)', labelEn: 'Arc Length L_c', value: Lc, unit: 'm', decimals: 2, highlight: true },
        { id: 'C', labelFa: 'طول وتر بلند قوس (C)', labelEn: 'Long Chord Length C', value: C, unit: 'm', decimals: 2 },
        { id: 'PC', labelFa: 'کیلومتراژ نقطه شروع قوس (PC)', labelEn: 'Station of PC (m)', value: PC, unit: 'm', decimals: 2 },
        { id: 'PT', labelFa: 'کیلومتراژ نقطه پایان قوس (PT)', labelEn: 'Station of PT (m)', value: PT, unit: 'm', decimals: 2 },
        { id: 'defl', labelFa: 'زاویه انحراف تئودولیت در هر وتر (δ)', labelEn: 'Deflection Angle per Chord Step δ', value: deflChordDeg, unit: 'deg', decimals: 3, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مماس، طول قوس و کیلومتراژهای PC و PT (با قانون PI + Δ != PT)',
          labelEn: '1. Curve Elements & Stationing (PC = PI - T, PT = PC + L_c)',
          eqLatex: `T = ${R}\\tan(${(Delta / 2).toFixed(1)}^\\circ) = ${T.toFixed(2)}\\;\\text{m},\\quad L_c = ${Lc.toFixed(2)}\\;\\text{m},\\quad \\text{PC}=${PC.toFixed(2)}\\;\\text{m},\\; \\text{PT}=${PT.toFixed(2)}\\;\\text{m}`,
        },
        {
          labelFa: '۲. وتر بلند و زاویه انحراف پیاده‌سازی قوس برای گام وتری l',
          labelEn: '2. Long Chord & Incremental Deflection Angle',
          eqLatex: `C = 2R\\sin(\\Delta/2) = ${C.toFixed(2)}\\;\\text{m},\\quad M = ${M.toFixed(2)}\\;\\text{m},\\quad \\delta = \\frac{90\\,l}{\\pi R} = ${deflChordDeg.toFixed(3)}^\\circ`,
        },
      ],
    };
  }

  if (mode === 'earthwork_volume') {
    const A1 = raw.A1_m2 ?? 48;
    const A2 = raw.A2_m2 ?? 92;
    const Am = raw.Am_m2 ?? 67;
    const L = raw.L_seg_m ?? 40;
    const swellPct = raw.swell_pct ?? 22;
    const shrinkPct = raw.shrink_pct ?? 12;

    if (!allFinite([A1, A2, Am, L, swellPct, shrinkPct]) || A1 < 0 || A2 < 0 || Am < 0 || L <= 0 || swellPct < 0 || shrinkPct < 0 || shrinkPct >= 90) {
      return invalid('مساحت مقاطع عرضی (≥ 0)، فاصله L > 0 و درصد تورم/جمع‌شدگی باید معتبر باشند.', 'Non-negative section areas, L > 0, swell >= 0, and 0 <= shrink < 90% required.');
    }

    const V_end = 0.5 * (A1 + A2) * L;
    const V_prism = (L / 6) * (A1 + 4 * Am + A2);
    const Cp = V_end - V_prism; // prismoidal correction
    const V_loose = V_prism * (1 + swellPct / 100);
    const V_compacted = V_prism * (1 - shrinkPct / 100);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (Math.abs(A1 - A2) / Math.max(1, Math.min(A1, A2)) > 0.5) {
      warningsFa.push(`اختلاف دو سطح مقطع انتهایی زیاد است؛ فرمول میانگین دو انتها نسبت به منشوری (${Cp.toFixed(1)} m³) بیش‌برآورد دارد.`);
      warningsEn.push(`Large end-area difference; average-end-area differs from prismoidal volume by ${Cp.toFixed(1)} m³.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'Vend', labelFa: 'حجم به روش میانگین دو سطح انتهایی (V_end)', labelEn: 'Average-End-Area Volume V_end', value: V_end, unit: 'm³', decimals: 1 },
        { id: 'Vprism', labelFa: 'حجم دقیق منشوری (V_prism)', labelEn: 'Exact Prismoidal Volume V_prism', value: V_prism, unit: 'm³', decimals: 1, highlight: true },
        { id: 'Cp', labelFa: 'تصحیح منشوری (C_p = V_end - V_prism)', labelEn: 'Prismoidal Correction C_p', value: Cp, unit: 'm³', decimals: 2 },
        { id: 'Vloose', labelFa: 'حجم خاک سست حمل‌شده با کامیون (LCM)', labelEn: 'Loose Hauled Volume (LCM)', value: V_loose, unit: 'm³', decimals: 1, highlight: true },
        { id: 'Vcomp', labelFa: 'حجم خاکریز کوبیده‌شده حاصل از برش (CCM)', labelEn: 'Compacted Embankment Yield (CCM)', value: V_compacted, unit: 'm³', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. مقایسه حجم منشوری دقیق با تقریب میانگین دو انتها',
          labelEn: '1. Exact Prismoidal vs. Average-End-Area Volumes',
          eqLatex: `V_{\\text{end}} = \\frac{${A1}+${A2}}{2}(${L}) = ${V_end.toFixed(1)}\\;\\text{m}^3,\\qquad V_{\\text{prism}} = \\frac{${L}}{6}(${A1} + 4(${Am}) + ${A2}) = ${V_prism.toFixed(1)}\\;\\text{m}^3`,
        },
        {
          labelFa: '۲. تبدیل حجم درجا (BCM) به حجم سست حمل (LCM) و حجم کوبیده (CCM)',
          labelEn: '2. Bank-to-Loose Haul & Compacted Embankment Conversions',
          eqLatex: `V_{\\text{LCM}} = ${V_prism.toFixed(1)}(1 + ${(swellPct / 100).toFixed(2)}) = ${V_loose.toFixed(1)}\\;\\text{m}^3,\\qquad V_{\\text{CCM}} = ${V_prism.toFixed(1)}(1 - ${(shrinkPct / 100).toFixed(2)}) = ${V_compacted.toFixed(1)}\\;\\text{m}^3`,
        },
      ],
    };
  }

  if (mode === 'gnss_photogram') {
  const fmm = raw.f_mm ?? 35.0;
  const Hagl = raw.H_agl_m ?? 180;
  const hObj = raw.h_obj_m ?? 24;
  const rImg = raw.r_img_mm ?? 14.5;
  const pxUm = raw.px_um ?? 3.9;
  const baseKm = raw.base_km ?? 12.0;
  const aMm = raw.gnss_a_mm ?? 5.0;
  const bPpm = raw.gnss_b_ppm ?? 1.0;

  if (!allFinite([fmm, Hagl, hObj, rImg, pxUm, baseKm, aMm, bPpm]) || fmm <= 0 || Hagl <= 0 || hObj < 0 || rImg < 0 || pxUm <= 0 || baseKm < 0 || aMm < 0 || bPpm < 0) {
    return invalid('فاصله کانونی (f > 0)، ارتفاع پرواز UAV، اندازه پیکسل و مشخصات طول خط مبنای GNSS باید معتبر باشند.', 'Valid positive focal length f, flying height H, pixel size, and baseline >= 0 required.');
  }

  const scaleDenom = (Hagl * 1000) / fmm; // 1 : M
  const gsdCm = ((Hagl * (pxUm * 1e-6)) / (fmm * 1e-3)) * 100;
  const reliefDispMm = (rImg * hObj) / Hagl;
  const gnssRmseMm = Math.sqrt(aMm * aMm + Math.pow(bPpm * baseKm, 2));
  const gnssRssSum = aMm + bPpm * baseKm;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (hObj >= Hagl) {
    warningsFa.push(`ارتفاع عارضه (${hObj} m) نباید نزدیک یا بیشتر از ارتفاع پرواز (${Hagl} m) باشد.`);
    warningsEn.push(`Object height (${hObj} m) approaches or exceeds flying height (${Hagl} m).`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'scale', labelFa: 'مخرج مقیاس عکس هوایی (1 : S)', labelEn: 'Aerial Photo Scale Factor (1 : S)', value: scaleDenom, unit: '', decimals: 0, highlight: true },
      { id: 'gsd', labelFa: 'تفکیک‌پذیری زمینی تصویر پهپاد (GSD)', labelEn: 'Ground Sampling Distance (GSD)', value: gsdCm, unit: 'cm/px', decimals: 2, highlight: true },
      { id: 'dr', labelFa: 'جابه‌جایی شعاعی ناشی از ارتفاع روی عکس (Δr)', labelEn: 'Radial Relief Displacement Δr', value: reliefDispMm, unit: 'mm', decimals: 3 },
      { id: 'gnssLin', labelFa: 'حداکثر خطای مجموع خط مبنای GNSS (a + b·ppm)', labelEn: 'GNSS Linear Accuracy Spec (a + b·D)', value: gnssRssSum, unit: 'mm', decimals: 1 },
      { id: 'gnssRms', labelFa: 'خطای جذرمیانگین مربعات GNSS (σ_baseline)', labelEn: 'GNSS Combined RMSE Baseline Error', value: gnssRmseMm, unit: 'mm', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. مقیاس عکس هوایی 1 : (H / f) و تفکیک‌پذیری پیکسل زمینی GSD',
        labelEn: '1. Photo Scale Factor & Ground Sampling Distance (GSD)',
        eqLatex: `S = \\frac{${Hagl}\\;\\text{m}}{${(fmm / 1000).toFixed(4)}\\;\\text{m}} = ${scaleDenom.toFixed(0)},\\qquad \\text{GSD} = \\frac{H\\cdot p_x}{f} = ${gsdCm.toFixed(2)}\\;\\text{cm/px}`,
      },
      {
        labelFa: '۲. جابه‌جایی ارتفاعی Δr و خطای استاتیک خط مبنای GNSS برحسب کیلومتر',
        labelEn: '2. Photogrammetric Relief Displacement & GNSS Baseline Accuracy',
        eqLatex: `\\Delta r = \\frac{r\\,h}{H} = \\frac{${rImg}(${hObj})}{${Hagl}} = ${reliefDispMm.toFixed(3)}\\;\\text{mm},\\qquad \\sigma_{\\text{GNSS}} = \\sqrt{${aMm}^2 + (${bPpm}\\times${baseKm})^2} = ${gnssRmseMm.toFixed(2)}\\;\\text{mm}`,
      },
    ],
  };
  }

  return invalid(
    `حالت محاسباتی نقشه‌برداری نامعتبر است: ${String(mode)}`,
    `Unknown surveying calculator mode: ${String(mode)}`
  );
}
