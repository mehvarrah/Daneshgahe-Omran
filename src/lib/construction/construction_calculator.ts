/**
 * Construction Engineering & Management Solver Engine (Faculty 10 — Phase 9)
 * Pure TypeScript analytical engine (no React/DOM dependencies).
 *
 * Units: SI & Financial (days, hr, m², m³, kg, ton, USD/M-unit, MPa).
 * Educational Analysis — Not a substitute for formal contractual claims or PMBOK audits.
 */

import type { CalcOutput } from '../mechanics/mechanics_calculators';

import type { ConstructionModeId } from '../../contracts/calculator_modes';
export type { ConstructionModeId };

export interface ConstructionLabInputs {
  // 1. CPM & PERT Probabilistic Scheduling
  t_opt?: number;
  t_likely?: number;
  t_pess?: number;
  ES_day?: number;
  LS_day?: number;
  path_mean_days?: number;
  path_sd_days?: number;
  target_days?: number;
  // 2. Earned Value Management (EVM)
  BAC_k?: number;
  PV_k?: number;
  EV_k?: number;
  AC_k?: number;
  // 3. Structural Quantity Take-Off (Concrete, Formwork, Rebar)
  n_cols?: number;
  b_col_m?: number;
  h_col_m?: number;
  H_col_m?: number;
  L_beam_tot_m?: number;
  b_beam_m?: number;
  d_beam_m?: number;
  rebar_kg_m3?: number;
  waste_pct?: number;
  // 4. Construction Equipment Fleet Cycle
  bucket_m3?: number;
  fill_factor?: number;
  cycle_sec?: number;
  eff_min_hr?: number;
  swell_pct?: number;
  truck_cap_m3?: number;
  haul_round_min?: number;
  // 5. Site HSE & Concrete QA/QC
  hours_worked?: number;
  recordables?: number;
  lost_time_cases?: number;
  fc_spec_MPa?: number;
  mean_fc_MPa?: number;
  std_dev_MPa?: number;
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

// Fast accurate Abramowitz-Stegun normal CDF approximation
function normCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-x * x);
  return 0.5 * (1 + sign * y);
}

export function calcConstructionLab(mode: ConstructionModeId, raw: ConstructionLabInputs): CalcOutput {
  if (mode === 'cpm_pert') {
    const to = raw.t_opt ?? 6;
    const tm = raw.t_likely ?? 10;
    const tp = raw.t_pess ?? 20;
    const es = raw.ES_day ?? 14;
    const ls = raw.LS_day ?? 18;
    const pathMean = raw.path_mean_days ?? 118;
    const pathSd = raw.path_sd_days ?? 6.5;
    const target = raw.target_days ?? 125;

    if (!allFinite([to, tm, tp, es, ls, pathMean, pathSd, target]) || to <= 0 || tm < to || tp < tm || es < 0 || pathMean <= 0 || pathSd <= 0 || target <= 0) {
      return invalid('مدت خوشبینانه/محتمل/بدبینانه (t_o ≤ t_m ≤ t_p) و انحراف معیار مسیر باید معتبر باشند.', 'Valid 0 < t_o <= t_m <= t_p and positive path standard deviation required.');
    }

    const te = (to + 4 * tm + tp) / 6;
    const sdAct = (tp - to) / 6;
    const varAct = sdAct * sdAct;
    const totalFloat = ls - es;
    const zScore = (target - pathMean) / pathSd;
    const probPct = normCdf(zScore) * 100;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (totalFloat === 0) {
      warningsFa.push('شناوری کل (TF = 0) است؛ این فعالیت روی مسیر بحرانی قرار دارد و هر تأخیری پروژه را عقب می‌اندازد.');
      warningsEn.push('Total float equals zero; this is a Critical Path activity.');
    }
    if (probPct < 70) {
      warningsFa.push(`احتمال اتمام به موقع پروژه (${probPct.toFixed(1)}٪) کمتر از ۷۰٪ است؛ فشرده‌سازی (Crashing) مسیر بحرانی توصیه می‌شود.`);
      warningsEn.push(`On-time completion probability (${probPct.toFixed(1)}%) < 70%; consider critical-path crashing.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'te', labelFa: 'مدت زمان مورد انتظار فعالیت PERT (t_e)', labelEn: 'PERT Expected Activity Duration t_e', value: te, unit: 'day', decimals: 2, highlight: true },
        { id: 'sd', labelFa: 'انحراف معیار فعالیت (σ = (t_p - t_o)/6)', labelEn: 'Activity Std. Deviation σ', value: sdAct, unit: 'day', decimals: 2 },
        { id: 'var', labelFa: 'واریانس فعالیت (σ²)', labelEn: 'Activity Variance σ²', value: varAct, unit: 'day²', decimals: 2 },
        { id: 'tf', labelFa: 'شناوری کل فعالیت (Total Float = LS - ES)', labelEn: 'Total Float TF', value: totalFloat, unit: 'day', decimals: 1, highlight: true },
        { id: 'z', labelFa: 'آماره استاندارد Z مسیر بحرانی تا هدف', labelEn: 'Schedule Z-Score', value: zScore, unit: '', decimals: 2 },
        { id: 'prob', labelFa: 'احتمال اتمام کل پروژه در زمان هدف T', labelEn: 'Probability of Meeting Target Date', value: probPct, unit: '%', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. میانگین وزنی بتا و انحراف معیار PERT فعالیت',
          labelEn: '1. Three-Point PERT Expected Duration & Standard Deviation',
          eqLatex: `t_e = \\frac{${to} + 4(${tm}) + ${tp}}{6} = ${te.toFixed(2)}\\;\\text{days},\\qquad \\sigma = \\frac{${tp} - ${to}}{6} = ${sdAct.toFixed(2)}\\;\\text{days}`,
        },
        {
          labelFa: '۲. شناوری کل CPM و احتمال تکمیل نرمال مسیر بحرانی',
          labelEn: '2. CPM Total Float & Normal Completion Probability',
          eqLatex: `\\text{TF} = ${ls} - ${es} = ${totalFloat}\\;\\text{days},\\qquad Z = \\frac{${target} - ${pathMean}}{${pathSd}} = ${zScore.toFixed(2)} \\implies P = ${probPct.toFixed(1)}\\%`,
        },
      ],
    };
  }

  if (mode === 'earned_value') {
    const bac = raw.BAC_k ?? 1200;
    const pv = raw.PV_k ?? 540;
    const ev = raw.EV_k ?? 480;
    const ac = raw.AC_k ?? 525;

    if (!allFinite([bac, pv, ev, ac]) || bac <= 0 || pv <= 0 || ev <= 0 || ac <= 0) {
      return invalid('بودجه مصوب BAC و مقادیر PV، EV و AC باید مثبت باشند.', 'Positive BAC, Planned Value PV, Earned Value EV, and Actual Cost AC required.');
    }

    const cv = ev - ac;
    const sv = ev - pv;
    const cpi = ev / ac;
    const spi = ev / pv;
    const eac = bac / cpi;
    const etc = eac - ac;
    const vac = bac - eac;
    const bacExhausted = ac >= bac;
    const tcpi =
      ev >= bac
        ? 0
        : bacExhausted
        ? (bac - ev) / Math.max(1e-6, eac - ac)
        : (bac - ev) / Math.max(1e-6, bac - ac);

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (bacExhausted) {
      warningsFa.push(`هزینه واقعی (AC = ${ac.toFixed(1)}) به بودجه مصوب اولیه (BAC = ${bac.toFixed(1)}) رسیده یا از آن عبور کرده است؛ شاخص TCPI بر مبنای برآورد جدید EAC محاسبه شد.`);
      warningsEn.push(`Actual Cost (AC = ${ac.toFixed(1)}) has reached or exceeded BAC (${bac.toFixed(1)}); TCPI is computed against revised EAC.`);
    }
    if (cpi < 1.0 || spi < 1.0) {
      const schedFa = spi < 1 ? 'با تأخیر زمانی' : 'جلوتر یا مطابق برنامه';
      const costFa = cpi < 1 ? 'با اضافه‌هزینه' : 'در محدوده بودجه';
      warningsFa.push(`پروژه دارای انحراف عملکرد (CPI = ${cpi.toFixed(2)}، SPI = ${spi.toFixed(2)}) است؛ وضعیت: ${schedFa} و ${costFa}.`);
      warningsEn.push(`Project is ${spi < 1 ? 'behind schedule' : 'on/ahead of schedule'} (SPI=${spi.toFixed(2)}) and ${cpi < 1 ? 'over budget' : 'on/under budget'} (CPI=${cpi.toFixed(2)}).`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'cpi', labelFa: 'شاخص عملکرد هزینه (CPI = EV / AC)', labelEn: 'Cost Performance Index (CPI)', value: cpi, unit: '', decimals: 3, highlight: true },
        { id: 'spi', labelFa: 'شاخص عملکرد زمان‌بندی (SPI = EV / PV)', labelEn: 'Schedule Performance Index (SPI)', value: spi, unit: '', decimals: 3, highlight: true },
        { id: 'cv', labelFa: 'انحراف هزینه (CV = EV - AC)', labelEn: 'Cost Variance CV', value: cv, unit: 'k-unit', decimals: 1 },
        { id: 'sv', labelFa: 'انحراف زمان‌بندی (SV = EV - PV)', labelEn: 'Schedule Variance SV', value: sv, unit: 'k-unit', decimals: 1 },
        { id: 'eac', labelFa: 'تخمین هزینه کل هنگام تکمیل (EAC = BAC/CPI)', labelEn: 'Estimate at Completion (EAC)', value: eac, unit: 'k-unit', decimals: 1, highlight: true },
        { id: 'vac', labelFa: 'انحراف بودجه نهایی (VAC = BAC - EAC)', labelEn: 'Variance at Completion (VAC)', value: vac, unit: 'k-unit', decimals: 1 },
        { id: 'tcpi', labelFa: 'شاخص عملکرد لازم برای حفظ بودجه (TCPI)', labelEn: 'To-Complete Performance Index (TCPI)', value: tcpi, unit: '', decimals: 3 },
      ],
      steps: [
        {
          labelFa: '۱. محاسبه انحراف‌ها و شاخص‌های عملکرد هزینه و برنامه (EVM)',
          labelEn: '1. Earned Value Cost & Schedule Performance Indices',
          eqLatex: `\\text{CPI} = \\frac{${ev}}{${ac}} = ${cpi.toFixed(3)},\\quad \\text{SPI} = \\frac{${ev}}{${pv}} = ${spi.toFixed(3)},\\quad \\text{CV}=${cv.toFixed(1)},\\; \\text{SV}=${sv.toFixed(1)}`,
        },
        {
          labelFa: '۲. پیش‌بینی هزینه اتمام کار (EAC، ETC و VAC)',
          labelEn: '2. Estimate at Completion (EAC) & Remaining Cost Forecast',
          eqLatex: `\\text{EAC} = \\frac{\\text{BAC}}{\\text{CPI}} = \\frac{${bac}}{${cpi.toFixed(3)}} = ${eac.toFixed(1)},\\qquad \\text{ETC} = ${etc.toFixed(1)},\\qquad \\text{VAC} = ${vac.toFixed(1)}`,
        },
      ],
    };
  }

  if (mode === 'takeoff_concrete') {
    const nCols = raw.n_cols ?? 16;
    const bCol = raw.b_col_m ?? 0.45;
    const hCol = raw.h_col_m ?? 0.45;
    const HCol = raw.H_col_m ?? 3.4;
    const LBeam = raw.L_beam_tot_m ?? 110;
    const bBeam = raw.b_beam_m ?? 0.35;
    const dBeam = raw.d_beam_m ?? 0.50;
    const rebarRatio = raw.rebar_kg_m3 ?? 135;
    const wastePct = raw.waste_pct ?? 4.0;

    if (!allFinite([nCols, bCol, hCol, HCol, LBeam, bBeam, dBeam, rebarRatio, wastePct]) || nCols < 0 || bCol <= 0 || hCol <= 0 || HCol <= 0 || LBeam < 0 || bBeam <= 0 || dBeam <= 0 || rebarRatio < 0 || wastePct < 0) {
      return invalid('ابعاد ستون و تیر، طول کل تیرها، مصرف میلگرد و درصد پرت باید نامنفی/معتبر باشند.', 'Valid positive dimensions, non-negative lengths, rebar ratio, and waste % required.');
    }

    const volCols = nCols * bCol * hCol * HCol;
    const volBeams = LBeam * bBeam * dBeam;
    const volNet = volCols + volBeams;
    const volOrder = volNet * (1 + wastePct / 100);
    const areaFormCols = nCols * 2 * (bCol + hCol) * HCol;
    const areaFormBeams = LBeam * (bBeam + 2 * dBeam);
    const areaFormTot = areaFormCols + areaFormBeams;
    const steelKg = volNet * rebarRatio;
    const steelTons = steelKg / 1000;

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (rebarRatio > 180) {
      warningsFa.push(`نسبت مصرف میلگرد (${rebarRatio} kg/m³) بسیار بالاست؛ احتمال تراکم آرماتور در گره‌ها و نیاز به ویبره ویژه وجود دارد.`);
      warningsEn.push(`High rebar intensity (${rebarRatio} kg/m³); inspect joint congestion and aggregate size.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'vNet', labelFa: 'حجم خالص بتن سازه (ستون‌ها + تیرها)', labelEn: 'Net Structural Concrete Volume', value: volNet, unit: 'm³', decimals: 2, highlight: true },
        { id: 'vOrd', labelFa: `حجم بتن سفارشی با پرت (${wastePct}٪)`, labelEn: `Order Concrete Volume (+${wastePct}% Waste)`, value: volOrder, unit: 'm³', decimals: 2, highlight: true },
        { id: 'aForm', labelFa: 'مساحت کل قالب‌بندی چوبی/فلزی', labelEn: 'Total Formwork Surface Area', value: areaFormTot, unit: 'm²', decimals: 1, highlight: true },
        { id: 'steelT', labelFa: 'وزن کل میلگرد برآوردی طبقه', labelEn: 'Estimated Reinforcement Tonnage', value: steelTons, unit: 'ton', decimals: 2 },
        { id: 'steelKg', labelFa: 'وزن میلگرد (کیلوگرم)', labelEn: 'Total Rebar Weight (kg)', value: steelKg, unit: 'kg', decimals: 0 },
      ],
      steps: [
        {
          labelFa: '۱. متره حجم بتن ستون‌ها و تیرها بعلاوه ضریب پرت اجرایی',
          labelEn: '1. Net Concrete Volume Take-Off & Order Allowance',
          eqLatex: `V_{\\text{net}} = ${volCols.toFixed(2)} + ${volBeams.toFixed(2)} = ${volNet.toFixed(2)}\\;\\text{m}^3 \\implies V_{\\text{order}} = ${volOrder.toFixed(2)}\\;\\text{m}^3`,
        },
        {
          labelFa: '۲. متره سطح قالب‌بندی و برآورد وزن آرماتور مصرفی',
          labelEn: '2. Formwork Contact Area & Reinforcement Weight',
          eqLatex: `A_{\\text{form}} = ${areaFormCols.toFixed(1)} + ${areaFormBeams.toFixed(1)} = ${areaFormTot.toFixed(1)}\\;\\text{m}^2,\\qquad W_{\\text{rebar}} = ${steelTons.toFixed(2)}\\;\\text{ton}`,
        },
      ],
    };
  }

  if (mode === 'equipment_prod') {
    const bucket = raw.bucket_m3 ?? 1.4;
    const fill = raw.fill_factor ?? 0.90;
    const cycSec = raw.cycle_sec ?? 24;
    const effMin = raw.eff_min_hr ?? 50;
    const swellPct = raw.swell_pct ?? 25;
    const truckCap = raw.truck_cap_m3 ?? 16;
    const haulMin = raw.haul_round_min ?? 18;

    if (!allFinite([bucket, fill, cycSec, effMin, swellPct, truckCap, haulMin]) || bucket <= 0 || fill <= 0 || fill > 1.3 || cycSec <= 0 || effMin <= 0 || effMin > 60 || swellPct < 0 || truckCap <= 0 || haulMin <= 0) {
      return invalid('ظرفیت باکت، ضریب پرشدگی، زمان چرخه، راندمان ساعتی (≤ ۶۰ دقیقه) و مشخصات کامیون باید معتبر باشند.', 'Valid bucket volume, fill factor, cycle time > 0, 0 < efficiency <= 60 min/hr, and haul time required.');
    }

    const cycPerHr = (effMin * 60) / cycSec;
    const qLoose = bucket * fill * cycPerHr; // LCM/hr
    const swellFactor = 1 / (1 + swellPct / 100);
    const qBank = qLoose * swellFactor; // BCM/hr

    const passesPerTruck = Math.max(1, Math.round(truckCap / (bucket * fill)));
    const loadTimeMin = (passesPerTruck * cycSec) / 60;
    const truckCycleMin = loadTimeMin + haulMin;
    const exactTrucks = truckCycleMin / loadTimeMin;
    const optTrucks = Math.ceil(exactTrucks);
    const fleetOutBank = (optTrucks >= exactTrucks ? qBank : qBank * (optTrucks / exactTrucks));

    const warningsFa: string[] = [];
    const warningsEn: string[] = [];
    if (effMin < 45) {
      warningsFa.push(`راندمان عملیاتی کارگاه (${effMin} دقیقه در ساعت) پایین است؛ انتظار نوبت کامیون یا چیدمان ناکارآمد جبهه حفاری را بررسی کنید.`);
      warningsEn.push(`Site efficiency (${effMin} min/hr < 45) indicates operational delays.`);
    }

    return {
      ok: true,
      warningsFa,
      warningsEn,
      results: [
        { id: 'qLoose', labelFa: 'بهره‌وری ساعتی بیل مکانیکی (سست LCM)', labelEn: 'Excavator Loose Output (LCM/hr)', value: qLoose, unit: 'm³/hr', decimals: 1 },
        { id: 'qBank', labelFa: 'بهره‌وری ساعتی خاکی درجا (BCM/hr)', labelEn: 'Excavator Bank Output (BCM/hr)', value: qBank, unit: 'BCM/hr', decimals: 1, highlight: true },
        { id: 'passes', labelFa: 'تعداد باکت پر کردن یک کامیون', labelEn: 'Loader Passes per Truck', value: passesPerTruck, unit: 'passes', decimals: 0 },
        { id: 'tCycle', labelFa: 'زمان چرخه کامل کامیون (بارگیری + حمل)', labelEn: 'Total Truck Cycle Time', value: truckCycleMin, unit: 'min', decimals: 1 },
        { id: 'trucks', labelFa: 'تعداد بهینه کامیون همگام با بیل', labelEn: 'Matched Number of Haul Trucks', value: optTrucks, unit: 'trucks', decimals: 0, highlight: true },
        { id: 'fleet', labelFa: 'تولید واقعی ناوگان همگام (BCM/hr)', labelEn: 'Balanced Fleet Production', value: fleetOutBank, unit: 'BCM/hr', decimals: 1, highlight: true },
      ],
      steps: [
        {
          labelFa: '۱. راندمان ساعتی بیل مکانیکی و تبدیل حجم سست (LCM) به درجا (BCM)',
          labelEn: '1. Excavator Cycles/hr, Loose Output & Bank Conversion',
          eqLatex: `Q_{\\text{LCM}} = ${bucket}(${fill})\\frac{60(${effMin})}{${cycSec}} = ${qLoose.toFixed(1)}\\;\\text{m}^3/\\text{hr},\\qquad Q_{\\text{BCM}} = \\frac{Q_{\\text{LCM}}}{1+${(swellPct / 100).toFixed(2)}} = ${qBank.toFixed(1)}\\;\\text{BCM/hr}`,
        },
        {
          labelFa: '۲. بالانس ناوگان بیل و کامیون (N = T_truck / t_load)',
          labelEn: '2. Loader-Truck Fleet Balance Matching',
          eqLatex: `t_{\\text{load}} = ${loadTimeMin.toFixed(2)}\\;\\text{min},\\quad T_{\\text{truck}} = ${truckCycleMin.toFixed(1)}\\;\\text{min} \\implies N_{\\text{trucks}} = \\left\\lceil\\frac{${truckCycleMin.toFixed(1)}}{${loadTimeMin.toFixed(2)}}\\right\\rceil = ${optTrucks}`,
        },
      ],
    };
  }

  // mode === 'safety_qc'
  const hrs = raw.hours_worked ?? 420000;
  const rec = raw.recordables ?? 4;
  const lt = raw.lost_time_cases ?? 1;
  const fcSpec = raw.fc_spec_MPa ?? 30;
  const meanFc = raw.mean_fc_MPa ?? 36.2;
  const sdFc = raw.std_dev_MPa ?? 3.4;

  if (!allFinite([hrs, rec, lt, fcSpec, meanFc, sdFc]) || hrs <= 0 || rec < 0 || lt < 0 || fcSpec <= 0 || meanFc <= 0 || sdFc <= 0) {
    return invalid('نفر-ساعت کارکرد مثبت، تعداد حوادث نامنفی و پارامترهای آمار بتن مثبت مورد نیاز است.', 'Positive man-hours, non-negative incidents, and positive concrete strength stats required.');
  }

  const trir = (rec * 200000) / hrs; // OSHA Total Recordable Incident Rate per 100 full-time workers/yr
  const ltifr = (lt * 1000000) / hrs; // Lost Time Injury Frequency Rate per 1M man-hrs
  const covPct = (sdFc / meanFc) * 100;
  const fcr1 = fcSpec + 1.34 * sdFc;
  // ACI 318 / ACI 301 SI: for fc' <= 35 MPa -> fc' + 2.33*s - 3.5; for fc' > 35 MPa -> 0.90*fc' + 2.33*s
  const fcr2 = fcSpec > 35 ? 0.90 * fcSpec + 2.33 * sdFc : fcSpec + 2.33 * sdFc - 3.5;
  const fcrReq = Math.max(fcr1, fcr2);
  const qcMargin = meanFc - fcrReq;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (qcMargin < 0) {
    warningsFa.push(`میانگین مقاومت نمونه‌ها (${meanFc.toFixed(1)} MPa) از مقاومت هدف ACI 214/318 (${fcrReq.toFixed(1)} MPa) کمتر است؛ طرح اختلاط یا کنترل بچینگ اصلاح شود.`);
    warningsEn.push(`Mean concrete strength (${meanFc.toFixed(1)} MPa) falls below required f'cr (${fcrReq.toFixed(1)} MPa).`);
  }
  if (covPct > 12) {
    warningsFa.push(`ضریب تغییرات نمونه‌ها (COV = ${covPct.toFixed(1)}%) بالای ۱۲٪ است؛ کنترل کیفیت کارگاهی بتن ضعیف ارزیابی می‌شود.`);
    warningsEn.push(`Strength COV (${covPct.toFixed(1)}%) > 12%; indicates poor field concrete batching control.`);
  }

  return {
    ok: true,
    warningsFa,
    warningsEn,
    results: [
      { id: 'trir', labelFa: 'شاخص حوادث قابل ثبت OSHA (TRIR)', labelEn: 'OSHA Incident Rate (TRIR per 200k hrs)', value: trir, unit: '', decimals: 2, highlight: true },
      { id: 'ltifr', labelFa: 'شاخص فراوانی حوادث اتلاف زمان (LTIFR)', labelEn: 'Lost-Time Rate (LTIFR per 1M hrs)', value: ltifr, unit: '', decimals: 2 },
      { id: 'cov', labelFa: 'ضریب پراکندگی مقاومت بتن (COV)', labelEn: 'Concrete Strength Coefficient of Variation', value: covPct, unit: '%', decimals: 1 },
      { id: 'fcr', labelFa: 'حداقل میانگین الزامی مقاومت طرح (ACI f′_cr)', labelEn: 'ACI Required Average Strength f′_cr', value: fcrReq, unit: 'MPa', decimals: 2, highlight: true },
      { id: 'margin', labelFa: 'حاشیه اطمینان کیفیت تولید (Mean - f′_cr)', labelEn: 'QA/QC Concrete Strength Margin', value: qcMargin, unit: 'MPa', decimals: 2, highlight: true },
    ],
    steps: [
      {
        labelFa: '۱. نرخ‌های ایمنی کارگاه HSE (TRIR و LTIFR)',
        labelEn: '1. Site Occupational Safety Indices (TRIR & LTIFR)',
        eqLatex: `\\text{TRIR} = \\frac{${rec}\\times 200{,}000}{${hrs}} = ${trir.toFixed(2)},\\qquad \\text{LTIFR} = \\frac{${lt}\\times 10^6}{${hrs}} = ${ltifr.toFixed(2)}`,
      },
      {
        labelFa: '۲. کنترل کیفیت آماری بتن ACI 214/318 و حاشیه اطمینان',
        labelEn: '2. ACI 214/318 Concrete Strength Target & COV Check',
        eqLatex: `f'_{cr} = \\max\\left(${fcSpec} + 1.34(${sdFc}),\\; ${
          fcSpec > 35
            ? `0.90(${fcSpec}) + 2.33(${sdFc})`
            : `${fcSpec} + 2.33(${sdFc}) - 3.5`
        }\\right) = ${fcrReq.toFixed(2)}\\;\\text{MPa},\\qquad \\text{COV} = ${covPct.toFixed(1)}\\%`,
      },
    ],
  };
}
