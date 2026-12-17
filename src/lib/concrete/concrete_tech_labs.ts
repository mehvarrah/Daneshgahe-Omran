/**
 * Concrete Technology Virtual Labs Analytical Engine (Track A — fac05)
 * Pure TypeScript engineering logic, strictly separated from React UI.
 * SI Units throughout: mm, g, kg, kg/m³, MPa, %, °C.
 *
 * Phase 3 Engines:
 *  1. Lab 1 — Aggregate Sieve Gradation & Fineness Modulus (ASTM C33 / C136)
 *  2. Lab 2 — Aggregate Specific Gravity, Absorption & Exact SSD Moisture Adjustment (ASTM C127 / C128)
 *  3. Helper — Portland Clinker Bogue Potential Phase Estimator (ASTM C150)
 *
 * All outputs are educational engineering calculations and carry explicit assumptions/limitations.
 */

// ============================================================================
// 1. LAB 1: AGGREGATE SIEVE GRADATION & FINENESS MODULUS (ASTM C33 / C136)
// ============================================================================
export type AggregateGradationKind = 'fine_sand' | 'coarse_57';

export interface SieveSpecRow {
  label: string;
  sizeMm: number;
  minPassingPct: number;
  maxPassingPct: number;
  includedInFM: boolean;
}

export const FINE_AGG_C33_SIEVES: SieveSpecRow[] = [
  { label: '9.5 mm (3/8")', sizeMm: 9.5, minPassingPct: 100, maxPassingPct: 100, includedInFM: false },
  { label: '4.75 mm (#4)', sizeMm: 4.75, minPassingPct: 95, maxPassingPct: 100, includedInFM: true },
  { label: '2.36 mm (#8)', sizeMm: 2.36, minPassingPct: 80, maxPassingPct: 100, includedInFM: true },
  { label: '1.18 mm (#16)', sizeMm: 1.18, minPassingPct: 50, maxPassingPct: 85, includedInFM: true },
  { label: '0.60 mm (#30)', sizeMm: 0.6, minPassingPct: 25, maxPassingPct: 60, includedInFM: true },
  { label: '0.30 mm (#50)', sizeMm: 0.3, minPassingPct: 5, maxPassingPct: 30, includedInFM: true },
  { label: '0.15 mm (#100)', sizeMm: 0.15, minPassingPct: 0, maxPassingPct: 10, includedInFM: true },
];

// ASTM C33 Size Number 57 (25.0 mm to 4.75 mm)
export const COARSE_57_C33_SIEVES: SieveSpecRow[] = [
  { label: '37.5 mm (1.5")', sizeMm: 37.5, minPassingPct: 100, maxPassingPct: 100, includedInFM: false },
  { label: '25.0 mm (1")', sizeMm: 25.0, minPassingPct: 95, maxPassingPct: 100, includedInFM: false },
  { label: '19.0 mm (3/4")', sizeMm: 19.0, minPassingPct: 60, maxPassingPct: 90, includedInFM: false }, // reference guidance interpolation
  { label: '12.5 mm (1/2")', sizeMm: 12.5, minPassingPct: 25, maxPassingPct: 60, includedInFM: false },
  { label: '9.5 mm (3/8")', sizeMm: 9.5, minPassingPct: 15, maxPassingPct: 40, includedInFM: false }, // reference guidance interpolation
  { label: '4.75 mm (#4)', sizeMm: 4.75, minPassingPct: 0, maxPassingPct: 10, includedInFM: false },
  { label: '2.36 mm (#8)', sizeMm: 2.36, minPassingPct: 0, maxPassingPct: 5, includedInFM: false },
];

export interface SieveComputedRow extends SieveSpecRow {
  retained_g: number;
  retainedPct: number;
  cumRetainedPct: number;
  passingPct: number;
  inSpec: boolean;
}

export interface GradationAnalysisResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  kind: AggregateGradationKind;
  totalMass_g: number;
  panMass_g: number;
  rows: SieveComputedRow[];
  finenessModulus: number | null; // Defined formally for fine aggregate (ASTM C33: 2.30–3.10)
  outOfSpecCount: number;
  overallStatus: 'pass' | 'warning' | 'fail';
  diagnosisFa: string;
  diagnosisEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAggregateGradation(
  kind: AggregateGradationKind,
  retainedMasses_g: number[],
  panMass_g: number
): GradationAnalysisResult {
  const spec = kind === 'fine_sand' ? FINE_AGG_C33_SIEVES : COARSE_57_C33_SIEVES;

  if (retainedMasses_g.length !== spec.length) {
    return {
      ok: false,
      errorFa: 'تعداد داده‌های جرم مانده با تعداد الک‌های استاندارد همخوانی ندارد.',
      errorEn: 'Number of retained-mass entries does not match standard sieve count.',
      kind,
      totalMass_g: 0,
      panMass_g: 0,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  if (
    !Number.isFinite(panMass_g) ||
    panMass_g < 0 ||
    retainedMasses_g.some((m) => !Number.isFinite(m) || m < 0)
  ) {
    return {
      ok: false,
      errorFa: 'جرم مانده روی هر الک و سینی باید عددی غیرمنفی و معتبر باشد.',
      errorEn: 'Retained mass on every sieve and pan must be a finite non-negative number.',
      kind,
      totalMass_g: 0,
      panMass_g: 0,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  const totalMass_g = retainedMasses_g.reduce((acc, v) => acc + v, 0) + panMass_g;
  if (totalMass_g <= 0) {
    return {
      ok: false,
      errorFa: 'مجموع جرم نمونه الک‌شده باید بزرگ‌تر از صفر باشد.',
      errorEn: 'Total sieved sample mass must be strictly positive.',
      kind,
      totalMass_g: 0,
      panMass_g,
      rows: [],
      finenessModulus: null,
      outOfSpecCount: 0,
      overallStatus: 'fail',
      diagnosisFa: 'ورودی نامعتبر',
      diagnosisEn: 'Invalid input',
      warningsFa: [],
      warningsEn: [],
    };
  }

  let cumRetained = 0;
  let fmSum = 0;
  let outOfSpecCount = 0;
  let tooFineVotes = 0;
  let tooCoarseVotes = 0;

  const rows: SieveComputedRow[] = spec.map((s, idx) => {
    const m = retainedMasses_g[idx];
    const retainedPct = (m / totalMass_g) * 100;
    cumRetained += retainedPct;
    const passingPct = Math.max(0, 100 - cumRetained);
    const inSpec = passingPct >= s.minPassingPct - 0.05 && passingPct <= s.maxPassingPct + 0.05;
    if (!inSpec) {
      outOfSpecCount += 1;
      if (passingPct > s.maxPassingPct) tooFineVotes += 1;
      if (passingPct < s.minPassingPct) tooCoarseVotes += 1;
    }
    if (s.includedInFM) {
      fmSum += cumRetained;
    }
    return {
      ...s,
      retained_g: m,
      retainedPct,
      cumRetainedPct: cumRetained,
      passingPct,
      inSpec,
    };
  });

  const finenessModulus = kind === 'fine_sand' ? fmSum / 100 : null;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (kind === 'fine_sand' && finenessModulus !== null) {
    if (finenessModulus < 2.3) {
      warningsFa.push(
        `مدول نرمی (${finenessModulus.toFixed(2)}) کمتر از ۲.۳۰ است؛ ماسه بیش از حد ریز بوده و تقاضای آب و جمع‌شدگی بتن را بالا می‌برد.`
      );
      warningsEn.push(
        `Fineness modulus (${finenessModulus.toFixed(2)}) is below 2.30; overly fine sand increases water demand and drying shrinkage.`
      );
    } else if (finenessModulus > 3.1) {
      warningsFa.push(
        `مدول نرمی (${finenessModulus.toFixed(2)}) بیشتر از ۳.۱۰ است؛ ماسه خیلی درشت بوده و باعث خشکی مخلوط، سختی پرداخت و خطر آب‌انداختگی می‌شود.`
      );
      warningsEn.push(
        `Fineness modulus (${finenessModulus.toFixed(2)}) exceeds 3.10; overly coarse sand yields harsh mixes prone to bleeding and poor finishability.`
      );
    }
  }

  const panPct = (panMass_g / totalMass_g) * 100;
  if (kind === 'fine_sand' && panPct > 5) {
    warningsFa.push(
      `درصد ریزدانه ردشده از الک ۱۵۰ میکرون (${panPct.toFixed(1)}٪) قابل توجه است؛ انجام آزمون شست‌وشوی الک ۲۰۰ (ASTM C117) برای کنترل لای و رس ضروری است.`
    );
    warningsEn.push(
      `Material passing the 0.15 mm sieve is ${panPct.toFixed(1)}%; perform ASTM C117 #200 wash test to check clay/silt limits.`
    );
  }

  if (outOfSpecCount > 0) {
    warningsFa.push(
      `${outOfSpecCount} الک خارج از محدوده مرجع ASTM C33 قرار دارد؛ ممکن است مخلوط نیازمند اصلاح با اختلاط دو منبع سنگ‌دانه باشد.`
    );
    warningsEn.push(
      `${outOfSpecCount} sieve(s) fall outside ASTM C33 limits; consider blending aggregate sources.`
    );
  }

  let overallStatus: 'pass' | 'warning' | 'fail' = 'pass';
  if (outOfSpecCount > 0) {
    overallStatus = 'fail';
  } else if (warningsFa.length > 0) {
    overallStatus = 'warning';
  }

  let diagnosisFa = 'دانه‌بندی پیوسته و منطبق بر محدوده استاندارد ASTM C33.';
  let diagnosisEn = 'Well-graded aggregate conforming to ASTM C33 envelope limits.';

  if (overallStatus === 'fail') {
    if (tooFineVotes > tooCoarseVotes) {
      diagnosisFa = 'دانه‌بندی خارج از محدوده (گرایش به ریزدانگی بیش از حد — افزایش سطح ویژه و نیاز به آب).';
      diagnosisEn = 'Out of envelope (excessively fine — higher surface area and water demand).';
    } else if (tooCoarseVotes > tooFineVotes) {
      diagnosisFa = 'دانه‌بندی خارج از محدوده (گرایش به درشت‌دانگی — خطر خشکی و جداشدگی).';
      diagnosisEn = 'Out of envelope (excessively coarse — harsh workability and segregation risk).';
    } else {
      diagnosisFa = 'دانه‌بندی نامنظم یا گسسته (Gap-graded)؛ خارج از پوشش ASTM C33 در چند الک.';
      diagnosisEn = 'Irregular / gap-graded curve violating ASTM C33 limits on multiple sieves.';
    }
  } else if (overallStatus === 'warning') {
    diagnosisFa = 'در محدوده الک‌ها قرار دارد اما دارای هشدار کنترلی (مدول نرمی یا درصد ریزدانه).';
    diagnosisEn = 'Inside sieve bounds with advisory warnings (FM or fines fraction).';
  }

  return {
    ok: true,
    kind,
    totalMass_g,
    panMass_g,
    rows,
    finenessModulus,
    outOfSpecCount,
    overallStatus,
    diagnosisFa,
    diagnosisEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 2. LAB 2: SPECIFIC GRAVITY, ABSORPTION & EXACT SSD MOISTURE ADJUSTMENT
// ============================================================================
export type AggregateMoistureState = 'oven_dry' | 'air_dry' | 'ssd' | 'wet';

export interface AggregateSgMoistureInput {
  massOD_g: number; // A: Oven-dry mass in air (g)
  massSSD_g: number; // B: Saturated Surface-Dry mass in air (g)
  massSubmerged_g: number; // C: Apparent mass in water (g)
  batchAggSSD_kgm3: number; // Design SSD aggregate weight per 1 m³ (kg/m³)
  fieldMoisturePct: number; // Total field moisture content on OD basis (%)
  designWater_kgm3: number; // Design effective mixing water (kg/m³)
}

export interface AggregateSgMoistureResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  bulkSgOD: number;
  bulkSgSSD: number;
  apparentSg: number;
  absorptionPct: number;
  freeSurfaceMoisturePct: number;
  moistureState: AggregateMoistureState;
  batchAggOD_kgm3: number;
  batchAggField_kgm3: number;
  waterAdjustment_kgm3: number; // Positive = aggregate adds free water (subtract from mixer water); Negative = aggregate absorbs water (add to mixer water)
  adjustedMixerWater_kgm3: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAggregateSgMoisture(
  input: AggregateSgMoistureInput
): AggregateSgMoistureResult {
  const {
    massOD_g: A,
    massSSD_g: B,
    massSubmerged_g: C,
    batchAggSSD_kgm3,
    fieldMoisturePct,
    designWater_kgm3,
  } = input;

  const invalidResult = (errorFa: string, errorEn: string): AggregateSgMoistureResult => ({
    ok: false,
    errorFa,
    errorEn,
    bulkSgOD: 0,
    bulkSgSSD: 0,
    apparentSg: 0,
    absorptionPct: 0,
    freeSurfaceMoisturePct: 0,
    moistureState: 'ssd',
    batchAggOD_kgm3: 0,
    batchAggField_kgm3: 0,
    waterAdjustment_kgm3: 0,
    adjustedMixerWater_kgm3: 0,
    warningsFa: [],
    warningsEn: [],
  });

  if (
    ![A, B, C, batchAggSSD_kgm3, fieldMoisturePct, designWater_kgm3].every(Number.isFinite)
  ) {
    return invalidResult(
      'تمام ورودی‌های عددی باید معتبر باشند.',
      'All numerical inputs must be finite values.'
    );
  }
  if (A <= 0 || B <= 0 || C < 0) {
    return invalidResult(
      'جرم خشک آون (A) و جرم SSD (B) باید مثبت و جرم غوطه‌ور (C) غیرمنفی باشند.',
      'Oven-dry mass (A) and SSD mass (B) must be positive, and submerged mass (C) non-negative.'
    );
  }
  if (B < A) {
    return invalidResult(
      'جرم حالت اشباع با سطح خشک (B) نمی‌تواند از جرم خشک آون (A) کمتر باشد.',
      'SSD mass (B) cannot be less than Oven-Dry mass (A).'
    );
  }
  if (B <= C || A <= C) {
    return invalidResult(
      'جرم غوطه‌ور در آب (C) باید کوچکتر از جرم‌های هوایی A و B باشد.',
      'Submerged mass (C) must be strictly less than air masses A and B.'
    );
  }
  if (batchAggSSD_kgm3 <= 0 || designWater_kgm3 <= 0 || fieldMoisturePct < 0) {
    return invalidResult(
      'مقادیر طرح اختلاط (وزن سنگدانه و آب طرح) باید مثبت و رطوبت کل غیرمنفی باشد.',
      'Batch SSD aggregate and design water must be positive; total field moisture cannot be negative.'
    );
  }

  const bulkSgOD = A / (B - C);
  const bulkSgSSD = B / (B - C);
  const apparentSg = A / (A - C);
  const absorptionPct = ((B - A) / A) * 100;
  const freeSurfaceMoisturePct = fieldMoisturePct - absorptionPct;

  let moistureState: AggregateMoistureState = 'ssd';
  if (fieldMoisturePct < 0.05) {
    moistureState = 'oven_dry';
  } else if (freeSurfaceMoisturePct < -0.05) {
    moistureState = 'air_dry';
  } else if (freeSurfaceMoisturePct > 0.05) {
    moistureState = 'wet';
  }

  // Exact mass conservation relative to dry rock skeleton:
  // W_OD = W_SSD / (1 + w_abs)
  // W_Field = W_OD * (1 + w_field)
  // Free water contributed by aggregate = W_Field - W_SSD = W_OD * (w_field - w_abs)
  const wAbs = absorptionPct / 100;
  const wField = fieldMoisturePct / 100;
  const batchAggOD_kgm3 = batchAggSSD_kgm3 / (1 + wAbs);
  const batchAggField_kgm3 = batchAggOD_kgm3 * (1 + wField);
  const waterAdjustment_kgm3 = batchAggField_kgm3 - batchAggSSD_kgm3;
  const adjustedMixerWater_kgm3 = designWater_kgm3 - waterAdjustment_kgm3;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (bulkSgSSD < 2.35 || bulkSgSSD > 2.95) {
    warningsFa.push(
      `وزن مخصوص SSD محاسبه‌شده (${bulkSgSSD.toFixed(2)}) خارج از محدوده متداول سنگ‌دانه‌های معمولی (۲.۴ تا ۲.۹) است؛ ممکن است سنگ‌دانه سبک یا سنگین خاص باشد.`
    );
    warningsEn.push(
      `Computed SSD specific gravity (${bulkSgSSD.toFixed(2)}) lies outside typical normal-weight aggregate bounds (2.4–2.9).`
    );
  }
  if (absorptionPct > 3.0) {
    warningsFa.push(
      `جذب آب سنگدانه (${absorptionPct.toFixed(2)}٪) بالا است؛ کنترل دوام، یخبندان و احتمال افت سریع اسلامپ در کارگاه الزامی است.`
    );
    warningsEn.push(
      `High aggregate absorption (${absorptionPct.toFixed(2)}%); monitor durability, freeze-thaw resistance, and rapid slump loss.`
    );
  }
  if (adjustedMixerWater_kgm3 < 60) {
    warningsFa.push(
      'آب آزاد همراه سنگدانه بسیار زیاد است و آب قابل افزودن در میکسر به حد غیرعادی پایین رسیده؛ تخلیه آب دپوی ماسه و بررسی مجدد رطوبت الزامی است.'
    );
    warningsEn.push(
      'Excessive stockpile water leaves unusually low added mixer water; drain aggregate stockpiles and retest moisture.'
    );
  }

  return {
    ok: true,
    bulkSgOD,
    bulkSgSSD,
    apparentSg,
    absorptionPct,
    freeSurfaceMoisturePct,
    moistureState,
    batchAggOD_kgm3,
    batchAggField_kgm3,
    waterAdjustment_kgm3,
    adjustedMixerWater_kgm3,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 3. PORTLAND CLINKER BOGUE POTENTIAL PHASE ESTIMATOR (ASTM C150 EDUCATIONAL)
// ============================================================================
export interface BogueOxideInput {
  CaO_pct: number;
  SiO2_pct: number;
  Al2O3_pct: number;
  Fe2O3_pct: number;
  SO3_pct: number;
}

export interface BoguePhaseResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  aluminaIronRatio: number;
  C3S_pct: number;
  C2S_pct: number;
  C3A_pct: number;
  C4AF_pct: number;
  dominantTraitFa: string;
  dominantTraitEn: string;
  sulfateRiskFa: string;
  sulfateRiskEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeCementHydrationBogue(input: BogueOxideInput): BoguePhaseResult {
  const { CaO_pct: C, SiO2_pct: S, Al2O3_pct: A, Fe2O3_pct: F, SO3_pct: SO3 } = input;

  if (![C, S, A, F, SO3].every(Number.isFinite) || C <= 0 || S <= 0 || A <= 0 || F <= 0 || SO3 < 0) {
    return {
      ok: false,
      errorFa: 'درصد اکسیدهای کلینکر باید عددی مثبت و معتبر باشد.',
      errorEn: 'Clinker oxide weight percentages must be valid positive numbers.',
      aluminaIronRatio: 0,
      C3S_pct: 0,
      C2S_pct: 0,
      C3A_pct: 0,
      C4AF_pct: 0,
      dominantTraitFa: 'ورودی نامعتبر',
      dominantTraitEn: 'Invalid input',
      sulfateRiskFa: '',
      sulfateRiskEn: '',
      warningsFa: [],
      warningsEn: [],
    };
  }

  const oxideSum = C + S + A + F + SO3;
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (oxideSum > 100.5 || oxideSum < 85) {
    warningsFa.push(
      `مجموع ۵ اکسید اصلی (${oxideSum.toFixed(1)}٪) خارج از محدوده متداول کلینکر پرتلند (۹۰ تا ۹۸٪) است.`
    );
    warningsEn.push(
      `Sum of the 5 major oxides (${oxideSum.toFixed(1)}%) lies outside typical Portland cement ranges (90–98%).`
    );
  }

  const aluminaIronRatio = A / F;
  let C3S_pct: number;
  let C2S_pct: number;
  let C3A_pct: number;
  let C4AF_pct: number;

  if (aluminaIronRatio >= 0.64) {
    // Standard ASTM C150 Bogue formulas when A/F >= 0.64
    C3S_pct = 4.071 * C - 7.6 * S - 6.718 * A - 1.43 * F - 2.852 * SO3;
    C2S_pct = 2.867 * S - 0.7544 * C3S_pct;
    C3A_pct = 2.65 * A - 1.692 * F;
    C4AF_pct = 3.043 * F;
  } else {
    // Low A/F (< 0.64): no C3A forms; solid solution ss(C4AF + C2F)
    C3S_pct = 4.071 * C - 7.6 * S - 4.479 * A - 2.859 * F - 2.852 * SO3;
    C2S_pct = 2.867 * S - 0.7544 * C3S_pct;
    C3A_pct = 0;
    C4AF_pct = 2.1 * A + 1.702 * F;
    warningsFa.push('نسبت Al₂O₃/Fe₂O₃ کمتر از ۰.۶۴ است؛ بنابراین فاز C₃A تشکیل نمی‌شود (فرم خاص ASTM C150).');
    warningsEn.push('Al₂O₃/Fe₂O₃ < 0.64: zero C₃A forms under ASTM C150 low-ratio equations.');
  }

  if (C3S_pct < 0 || C2S_pct < 0) {
    warningsFa.push('ترکیب اکسیدی واردشده غیرواقعی است و درصد منفی برای سیلیکات‌ها تولید کرده است.');
    warningsEn.push('Entered oxide ratios are physically unrealistic and yield negative silicate phase values.');
  }

  let dominantTraitFa = 'معمولی (مشابه سیمان پرتلند تیپ ۱ — تعادل مقاومت زودرس و بلندمدت)';
  let dominantTraitEn = 'General Purpose (ASTM Type I profile — balanced early and late strength)';
  if (C3A_pct <= 5.0) {
    dominantTraitFa = 'مقاوم در برابر سولفات شدید (مشابه تیپ ۵ با C₃A ≤ 5%)';
    dominantTraitEn = 'High Sulfate Resistance (Type V profile with C₃A ≤ 5%)';
  } else if (C3S_pct >= 58) {
    dominantTraitFa = 'زودگیر و پرمقاومت اولیه (مشابه تیپ ۳ با C₃S بالا و گرمای هیدراتاسیون بیشتر)';
    dominantTraitEn = 'High Early Strength (Type III profile with elevated C₃S and heat)';
  } else if (C3S_pct <= 40 && C3A_pct <= 7) {
    dominantTraitFa = 'کم‌حرارت (مشابه تیپ ۴ مناسب بتن‌ریزی حجیم با C₂S بالا و C₃S پایین)';
    dominantTraitEn = 'Low Heat of Hydration (Type IV mass-concrete profile with high C₂S)';
  } else if (C3A_pct <= 8.0) {
    dominantTraitFa = 'مقاومت سولفاتی متوسط و حرارت متعادل (مشابه تیپ ۲ پرمصرف در ایران)';
    dominantTraitEn = 'Moderate Sulfate Resistance & Moderate Heat (Type II profile)';
  }

  const sulfateRiskFa =
    C3A_pct <= 5
      ? 'مقاومت بالا در برابر حمله سولفاتی (C₃A ≤ 5%)'
      : C3A_pct <= 8
      ? 'مقاومت متوسط در برابر سولفات (5% < C₃A ≤ 8%)'
      : 'حساس به محیط‌های سولفاتی (C₃A > 8% — نیازمند تیپ ۲/۵ یا مکمل پوزولانی)';
  const sulfateRiskEn =
    C3A_pct <= 5
      ? 'High sulfate resistance (C₃A ≤ 5%)'
      : C3A_pct <= 8
      ? 'Moderate sulfate resistance (5% < C₃A ≤ 8%)'
      : 'Vulnerable to sulfate attack (C₃A > 8% — use Type II/V or SCMs)';

  return {
    ok: true,
    aluminaIronRatio,
    C3S_pct,
    C2S_pct,
    C3A_pct,
    C4AF_pct,
    dominantTraitFa,
    dominantTraitEn,
    sulfateRiskFa,
    sulfateRiskEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// PHASE 4 — LAB 4: ACI 211.1 Complete Absolute-Volume Mix Design Engine (SI)
// ============================================================================

export type ExposureClassId =
  | 'indoor_mild'
  | 'moderate_wet'
  | 'freeze_thaw'
  | 'marine_chloride'
  | 'severe_sulfate';

export type ScmTypeId = 'none' | 'fly_ash_f' | 'ggbfs_slag' | 'silica_fume';

export type MaxAggSizeMm = 12.5 | 19 | 25 | 37.5;

export interface MixDesignACI211Input {
  fcSpecified_MPa: number;        // 15..65 MPa
  knownStdDev_MPa?: number;       // optional known plant s (MPa); if <=0 or omitted, unknown-s table used
  exposureClass: ExposureClassId;
  airEntrained: boolean;          // automatically enforced true for freeze_thaw if desired, or respected with warning
  slump_mm: number;               // 25..220 mm
  dMax_mm: MaxAggSizeMm;
  pceWaterReductionPct: number;   // 0..25 %
  scmType: ScmTypeId;
  scmReplacementPct: number;      // 0..50 % (silca fume capped <=15% warning)
  sandFM: number;                 // 2.2..3.2
  dryRoddedUnitWeightCA: number;  // 1350..1850 kg/m³
  gCement: number;                // default 3.15
  gCA: number;                    // SSD specific gravity coarse agg, e.g. 2.68
  gFA: number;                    // SSD specific gravity fine agg, e.g. 2.65
  gravelAbsPct: number;           // 0..6 %
  gravelTotalMoistPct: number;    // 0..10 %
  sandAbsPct: number;             // 0..6 %
  sandTotalMoistPct: number;      // 0..14 %
  trialBatchVolume_L: number;     // 5..200 L
}

export interface MixDesignACI211Result {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  fcr_MPa: number;
  fcrMethodFa: string;
  fcrMethodEn: string;
  wcmStrength: number;
  wcmDurability: number;
  governingWcm: number;
  governingCriterion: 'strength' | 'durability';
  targetAirPct: number;
  baseWater_kgm3: number;
  effectiveWater_kgm3: number;
  totalBinder_kgm3: number;
  cement_kgm3: number;
  scm_kgm3: number;
  scmSg: number;
  coarseBulkFactor: number;
  coarseOD_kgm3: number;
  coarseSSD_kgm3: number;
  fineOD_kgm3: number;
  fineSSD_kgm3: number;
  // Absolute volumes (m³ per 1.000 m³)
  vCement_m3: number;
  vScm_m3: number;
  vWater_m3: number;
  vAir_m3: number;
  vCoarse_m3: number;
  vFine_m3: number;
  volumeSum_m3: number;
  // Field moisture correction (exact dry-rock basis)
  coarseSurfaceWater_kgm3: number;
  fineSurfaceWater_kgm3: number;
  coarseField_kgm3: number;
  fineField_kgm3: number;
  adjustedMixerWater_kgm3: number;
  // Fresh density & ratios
  freshDensitySSD_kgm3: number;
  freshDensityField_kgm3: number;
  sandToTotalAggPct: number;
  pasteVolumePct: number;
  // Trial batch (scaled to trialBatchVolume_L)
  trialBatchVolume_L: number;
  trialCement_kg: number;
  trialScm_kg: number;
  trialWaterField_kg: number;
  trialCoarseField_kg: number;
  trialFineField_kg: number;
  warningsFa: string[];
  warningsEn: string[];
  trialBatchNoteFa: string;
  trialBatchNoteEn: string;
}

const SCM_SPECIFIC_GRAVITY: Record<ScmTypeId, number> = {
  none: 3.15,
  fly_ash_f: 2.35,
  ggbfs_slag: 2.90,
  silica_fume: 2.20,
};

const EXPOSURE_MAX_WCM: Record<ExposureClassId, number> = {
  indoor_mild: 0.65,
  moderate_wet: 0.50,
  freeze_thaw: 0.45,
  marine_chloride: 0.40,
  severe_sulfate: 0.45,
};

function interpPiecewise(x: number, points: [number, number][]): number {
  if (x <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return last[1];
}

export function designConcreteMixACI211(input: MixDesignACI211Input): MixDesignACI211Result {
  const fail = (errorFa: string, errorEn: string): MixDesignACI211Result => ({
    ok: false,
    errorFa,
    errorEn,
    fcr_MPa: 0,
    fcrMethodFa: '',
    fcrMethodEn: '',
    wcmStrength: 0,
    wcmDurability: 0,
    governingWcm: 0,
    governingCriterion: 'strength',
    targetAirPct: 0,
    baseWater_kgm3: 0,
    effectiveWater_kgm3: 0,
    totalBinder_kgm3: 0,
    cement_kgm3: 0,
    scm_kgm3: 0,
    scmSg: 3.15,
    coarseBulkFactor: 0,
    coarseOD_kgm3: 0,
    coarseSSD_kgm3: 0,
    fineOD_kgm3: 0,
    fineSSD_kgm3: 0,
    vCement_m3: 0,
    vScm_m3: 0,
    vWater_m3: 0,
    vAir_m3: 0,
    vCoarse_m3: 0,
    vFine_m3: 0,
    volumeSum_m3: 0,
    coarseSurfaceWater_kgm3: 0,
    fineSurfaceWater_kgm3: 0,
    coarseField_kgm3: 0,
    fineField_kgm3: 0,
    adjustedMixerWater_kgm3: 0,
    freshDensitySSD_kgm3: 0,
    freshDensityField_kgm3: 0,
    sandToTotalAggPct: 0,
    pasteVolumePct: 0,
    trialBatchVolume_L: 0,
    trialCement_kg: 0,
    trialScm_kg: 0,
    trialWaterField_kg: 0,
    trialCoarseField_kg: 0,
    trialFineField_kg: 0,
    warningsFa: [],
    warningsEn: [],
    trialBatchNoteFa: '',
    trialBatchNoteEn: '',
  });

  const {
    fcSpecified_MPa,
    knownStdDev_MPa,
    exposureClass,
    airEntrained,
    slump_mm,
    dMax_mm,
    pceWaterReductionPct,
    scmType,
    scmReplacementPct,
    sandFM,
    dryRoddedUnitWeightCA,
    gCement,
    gCA,
    gFA,
    gravelAbsPct,
    gravelTotalMoistPct,
    sandAbsPct,
    sandTotalMoistPct,
    trialBatchVolume_L,
  } = input;

  if (!Number.isFinite(fcSpecified_MPa) || fcSpecified_MPa < 15 || fcSpecified_MPa > 65) {
    return fail(
      'مقاومت مشخصه f\'c باید بین ۱۵ تا ۶۵ مگاپاسکال باشد.',
      'Specified strength f\'c must be between 15 and 65 MPa.'
    );
  }
  if (!Number.isFinite(slump_mm) || slump_mm < 25 || slump_mm > 220) {
    return fail(
      'اسلامپ هدف باید بین ۲۵ تا ۲۲۰ میلی‌متر باشد.',
      'Target slump must be between 25 and 220 mm.'
    );
  }
  if (!Number.isFinite(pceWaterReductionPct) || pceWaterReductionPct < 0 || pceWaterReductionPct > 25) {
    return fail(
      'درصد کاهش آب فوق‌روان‌کننده باید بین ۰ تا ۲۵٪ باشد.',
      'Water reduction from superplasticizer must be between 0% and 25%.'
    );
  }
  if (!Number.isFinite(scmReplacementPct) || scmReplacementPct < 0 || scmReplacementPct > 55) {
    return fail(
      'درصد جایگزینی مکمل سیمانی (SCM) باید بین ۰ تا ۵۵٪ باشد.',
      'SCM replacement percentage must be between 0% and 55%.'
    );
  }
  if (!Number.isFinite(sandFM) || sandFM < 2.2 || sandFM > 3.2) {
    return fail(
      'مدول نرمی ماسه (FM) باید بین ۲.۲ تا ۳.۲ باشد.',
      'Fine aggregate Fineness Modulus (FM) must be between 2.2 and 3.2.'
    );
  }
  if (!Number.isFinite(dryRoddedUnitWeightCA) || dryRoddedUnitWeightCA < 1300 || dryRoddedUnitWeightCA > 1900) {
    return fail(
      'وزن مخصوص توده‌ای میله‌زده خشک شن باید بین ۱۳۰۰ تا ۱۹۰۰ kg/m³ باشد.',
      'Dry-rodded unit weight of coarse aggregate must be between 1300 and 1900 kg/m³.'
    );
  }
  if (gCement < 2.8 || gCement > 3.3 || gCA < 2.2 || gCA > 3.1 || gFA < 2.2 || gFA > 3.1) {
    return fail(
      'وزن مخصوص نسبی سیمان (۲.۸–۳.۳) یا سنگ‌دانه‌ها (۲.۲–۳.۱) خارج از محدوده فیزیکی است.',
      'Specific gravities for cement (2.8–3.3) or aggregates (2.2–3.1) are out of physical range.'
    );
  }
  if (
    gravelAbsPct < 0 || gravelAbsPct > 8 || sandAbsPct < 0 || sandAbsPct > 8 ||
    gravelTotalMoistPct < 0 || gravelTotalMoistPct > 12 || sandTotalMoistPct < 0 || sandTotalMoistPct > 16
  ) {
    return fail(
      'درصد جذب آب (۰–۸٪) یا رطوبت کل سنگ‌دانه‌ها (۰–۱۶٪) نامعتبر است.',
      'Aggregate absorption (0–8%) or total moisture (0–16%) is out of range.'
    );
  }
  if (!Number.isFinite(trialBatchVolume_L) || trialBatchVolume_L < 5 || trialBatchVolume_L > 250) {
    return fail(
      'حجم بچ آزمایشی باید بین ۵ تا ۲۵۰ لیتر باشد.',
      'Trial batch volume must be between 5 and 250 L.'
    );
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  // 1. Required Average Compressive Strength f'cr (ACI 318 / ACI 301 SI)
  let fcr_MPa: number;
  let fcrMethodFa: string;
  let fcrMethodEn: string;
  if (knownStdDev_MPa !== undefined && Number.isFinite(knownStdDev_MPa) && knownStdDev_MPa > 0) {
    if (fcSpecified_MPa <= 35) {
      fcr_MPa = Math.max(fcSpecified_MPa + 1.34 * knownStdDev_MPa, fcSpecified_MPa + 2.33 * knownStdDev_MPa - 3.5);
      fcrMethodFa = `انحراف معیار کارخانه معلوم (s = ${knownStdDev_MPa.toFixed(1)} MPa، رابطه ACI 318 برای f'c ≤ 35 MPa)`;
      fcrMethodEn = `Known plant standard deviation (s = ${knownStdDev_MPa.toFixed(1)} MPa, ACI 318 for f'c ≤ 35 MPa)`;
    } else {
      fcr_MPa = Math.max(fcSpecified_MPa + 1.34 * knownStdDev_MPa, 0.90 * fcSpecified_MPa + 2.33 * knownStdDev_MPa);
      fcrMethodFa = `انحراف معیار کارخانه معلوم (s = ${knownStdDev_MPa.toFixed(1)} MPa، رابطه ACI 318 برای f'c > 35 MPa)`;
      fcrMethodEn = `Known plant standard deviation (s = ${knownStdDev_MPa.toFixed(1)} MPa, ACI 318 for f'c > 35 MPa)`;
    }
  } else {
    if (fcSpecified_MPa < 21) {
      fcr_MPa = fcSpecified_MPa + 7.0;
    } else if (fcSpecified_MPa <= 35) {
      fcr_MPa = fcSpecified_MPa + 8.3;
    } else {
      fcr_MPa = 1.10 * fcSpecified_MPa + 5.0;
    }
    fcrMethodFa = 'بدون سابقه آماری کارخانه (جدول ACI 318 بدون s معلوم)';
    fcrMethodEn = 'No plant test history (ACI 318 unknown-s margin table)';
  }

  // 2. Exposure & Air Content
  const useAirEntrainment = airEntrained;
  if (exposureClass === 'freeze_thaw' && !useAirEntrainment) {
    warningsFa.push(
      'هشدار دوام: برای محیط یخ‌بندان و ذوب، استفاده از بتن حباب‌هوادار (Air-Entrained) برای جلوگیری از پوسته‌شدن الزامی است.'
    );
    warningsEn.push(
      'Durability warning: Freeze-thaw exposure requires air-entrained concrete to prevent scaling and internal microcracking.'
    );
  }

  const waterTableNonAE: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[37.5, 199], [87.5, 216], [162.5, 228]],
    19: [[37.5, 190], [87.5, 205], [162.5, 216]],
    25: [[37.5, 179], [87.5, 193], [162.5, 202]],
    37.5: [[37.5, 166], [87.5, 181], [162.5, 190]],
  };
  const waterTableAE: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[37.5, 175], [87.5, 193], [162.5, 205]],
    19: [[37.5, 168], [87.5, 184], [162.5, 197]],
    25: [[37.5, 160], [87.5, 175], [162.5, 184]],
    37.5: [[37.5, 150], [87.5, 165], [162.5, 174]],
  };
  const airNonAE: Record<MaxAggSizeMm, number> = { 12.5: 2.5, 19: 2.0, 25: 1.5, 37.5: 1.0 };
  const airAE: Record<MaxAggSizeMm, number> = { 12.5: 6.5, 19: 6.0, 25: 5.5, 37.5: 5.0 };

  const targetAirPct = useAirEntrainment ? airAE[dMax_mm] : airNonAE[dMax_mm];
  const baseWater_kgm3 = interpPiecewise(
    Math.min(slump_mm, 175),
    useAirEntrainment ? waterTableAE[dMax_mm] : waterTableNonAE[dMax_mm]
  );
  const effectiveWater_kgm3 = baseWater_kgm3 * (1 - pceWaterReductionPct / 100);

  if (slump_mm > 150 && pceWaterReductionPct < 8) {
    warningsFa.push(
      'اسلامپ بالای ۱۵۰ میلی‌متر بدون فوق‌روان‌کننده کافی، خطر جداشدگی و آب‌انداختگی را تشدید می‌کند.'
    );
    warningsEn.push(
      'Slump above 150 mm without sufficient superplasticizer elevates segregation and bleeding risks.'
    );
  }

  // 3. Governing w/cm: min(strength w/cm, durability w/cm)
  const wcmNonAE: [number, number][] = [
    [15, 0.79], [20, 0.69], [25, 0.61], [30, 0.54], [35, 0.47], [40, 0.42], [45, 0.37], [55, 0.31], [70, 0.26],
  ];
  const wcmAE: [number, number][] = [
    [15, 0.70], [20, 0.60], [25, 0.52], [30, 0.45], [35, 0.39], [40, 0.34], [45, 0.30], [55, 0.26], [70, 0.24],
  ];
  const wcmStrength = interpPiecewise(fcr_MPa, useAirEntrainment ? wcmAE : wcmNonAE);
  const wcmDurability = EXPOSURE_MAX_WCM[exposureClass];
  const governingWcm = Math.min(wcmStrength, wcmDurability);
  const governingCriterion: 'strength' | 'durability' =
    wcmDurability < wcmStrength ? 'durability' : 'strength';

  // 4. Total Binder & SCM Split
  const totalBinder_kgm3 = effectiveWater_kgm3 / governingWcm;
  const effectiveScmPct = scmType === 'none' ? 0 : scmReplacementPct;
  const scm_kgm3 = totalBinder_kgm3 * (effectiveScmPct / 100);
  const cement_kgm3 = totalBinder_kgm3 - scm_kgm3;
  const scmSg = SCM_SPECIFIC_GRAVITY[scmType];

  if (scmType === 'silica_fume' && effectiveScmPct > 12) {
    warningsFa.push(
      'مصرف میکروسیلیس بیش از ۱۰ تا ۱۲٪ وزن سیمان باعث چسبندگی شدید، افزایش نیاز به فوق‌روان‌کننده و خطر ترک‌خوردگی جمع‌شدگی پلاستیک می‌شود.'
    );
    warningsEn.push(
      'Silica fume replacement above 10–12% increases stickiness, superplasticizer demand, and plastic shrinkage cracking risk.'
    );
  }
  if (totalBinder_kgm3 > 480) {
    warningsFa.push(
      'عیار کل مواد سیمانی از ۴۸۰ kg/m³ فراتر رفته است؛ گرمای هیدراتاسیون و جمع‌شدگی را بررسی کنید و از فوق‌روان‌کننده یا SCM بهره ببرید.'
    );
    warningsEn.push(
      'Total cementitious content exceeds 480 kg/m³; review thermal rise/shrinkage and consider water-reducing admixtures or SCMs.'
    );
  }
  if (totalBinder_kgm3 < 280 && exposureClass !== 'indoor_mild') {
    warningsFa.push(
      'عیار کل مواد سیمانی پایین‌تر از ۲۸۰ kg/m³ است؛ برای محیط‌های در معرض رطوبت یا کلرید، حداقل عیار آیین‌نامه‌ای را کنترل کنید.'
    );
    warningsEn.push(
      'Total binder is below 280 kg/m³; verify minimum cementitious content required by code for exposed environments.'
    );
  }

  // 5. Coarse Aggregate (ACI 211.1 Table 6.3.6)
  const bulkTable: Record<MaxAggSizeMm, [number, number][]> = {
    12.5: [[2.4, 0.59], [2.6, 0.57], [2.8, 0.55], [3.0, 0.53]],
    19: [[2.4, 0.66], [2.6, 0.64], [2.8, 0.62], [3.0, 0.60]],
    25: [[2.4, 0.71], [2.6, 0.69], [2.8, 0.67], [3.0, 0.65]],
    37.5: [[2.4, 0.75], [2.6, 0.73], [2.8, 0.71], [3.0, 0.69]],
  };
  const coarseBulkFactor = interpPiecewise(sandFM, bulkTable[dMax_mm]);
  const coarseOD_kgm3 = coarseBulkFactor * dryRoddedUnitWeightCA;
  const coarseSSD_kgm3 = coarseOD_kgm3 * (1 + gravelAbsPct / 100);

  // 6. Absolute Volumes -> Fine Aggregate (SSD)
  const vCement_m3 = cement_kgm3 / (gCement * 1000);
  const vScm_m3 = scm_kgm3 / (scmSg * 1000);
  const vWater_m3 = effectiveWater_kgm3 / 1000;
  const vAir_m3 = targetAirPct / 100;
  const vCoarse_m3 = coarseSSD_kgm3 / (gCA * 1000);
  const vFine_m3 = 1.0 - (vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3 + vCoarse_m3);

  if (vFine_m3 < 0.12) {
    return fail(
      'حجم باقی‌مانده برای ماسه کمتر از ۰.۱۲ m³ شده است (مخلوط غیرقابل‌تراکم). عیار آب/سیمان، اندازه دانه یا درصد هوا را اصلاح کنید.',
      'Remaining absolute volume for fine aggregate is under 0.12 m³ (unworkable). Adjust w/cm, dMax, or air content.'
    );
  }

  const fineSSD_kgm3 = vFine_m3 * gFA * 1000;
  const fineOD_kgm3 = fineSSD_kgm3 / (1 + sandAbsPct / 100);
  const volumeSum_m3 = vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3 + vCoarse_m3 + vFine_m3;

  // 7. Exact Dry-Rock Field Moisture Correction (Conserves Fresh Density Identically)
  const coarseField_kgm3 = coarseOD_kgm3 * (1 + gravelTotalMoistPct / 100);
  const fineField_kgm3 = fineOD_kgm3 * (1 + sandTotalMoistPct / 100);
  const coarseSurfaceWater_kgm3 = coarseField_kgm3 - coarseSSD_kgm3;
  const fineSurfaceWater_kgm3 = fineField_kgm3 - fineSSD_kgm3;
  const adjustedMixerWater_kgm3 = effectiveWater_kgm3 - coarseSurfaceWater_kgm3 - fineSurfaceWater_kgm3;

  if (adjustedMixerWater_kgm3 < 60) {
    warningsFa.push(
      'رطوبت سطحی سنگ‌دانه‌ها بسیار زیاد است و آب میکسر به‌شدت کاهش یافته؛ رطوبت انبار سنگ‌دانه را دوباره بسنجید.'
    );
    warningsEn.push(
      'Excessive surface moisture in stockpiles sharply reduced batch water; re-measure aggregate moisture.'
    );
  }

  const freshDensitySSD_kgm3 = cement_kgm3 + scm_kgm3 + effectiveWater_kgm3 + coarseSSD_kgm3 + fineSSD_kgm3;
  const freshDensityField_kgm3 = cement_kgm3 + scm_kgm3 + adjustedMixerWater_kgm3 + coarseField_kgm3 + fineField_kgm3;
  const sandToTotalAggPct = (fineSSD_kgm3 / (fineSSD_kgm3 + coarseSSD_kgm3)) * 100;
  const pasteVolumePct = (vCement_m3 + vScm_m3 + vWater_m3 + vAir_m3) * 100;

  if (sandToTotalAggPct < 30 || sandToTotalAggPct > 48) {
    warningsFa.push(
      `نسبت ماسه به کل سنگ‌دانه (${sandToTotalAggPct.toFixed(1)}٪) خارج از محدوده متعارف کارایی (۳۳ تا ۴۵٪) است؛ در بچ آزمایشی اصلاح کنید.`
    );
    warningsEn.push(
      `Sand-to-total-aggregate ratio (${sandToTotalAggPct.toFixed(1)}%) lies outside typical workability range (33–45%); verify in trial batch.`
    );
  }

  // 8. Trial Batch Scaling (L -> m³)
  const scale = trialBatchVolume_L / 1000;

  return {
    ok: true,
    fcr_MPa,
    fcrMethodFa,
    fcrMethodEn,
    wcmStrength,
    wcmDurability,
    governingWcm,
    governingCriterion,
    targetAirPct,
    baseWater_kgm3,
    effectiveWater_kgm3,
    totalBinder_kgm3,
    cement_kgm3,
    scm_kgm3,
    scmSg,
    coarseBulkFactor,
    coarseOD_kgm3,
    coarseSSD_kgm3,
    fineOD_kgm3,
    fineSSD_kgm3,
    vCement_m3,
    vScm_m3,
    vWater_m3,
    vAir_m3,
    vCoarse_m3,
    vFine_m3,
    volumeSum_m3,
    coarseSurfaceWater_kgm3,
    fineSurfaceWater_kgm3,
    coarseField_kgm3,
    fineField_kgm3,
    adjustedMixerWater_kgm3,
    freshDensitySSD_kgm3,
    freshDensityField_kgm3,
    sandToTotalAggPct,
    pasteVolumePct,
    trialBatchVolume_L,
    trialCement_kg: cement_kgm3 * scale,
    trialScm_kg: scm_kgm3 * scale,
    trialWaterField_kg: adjustedMixerWater_kgm3 * scale,
    trialCoarseField_kg: coarseField_kgm3 * scale,
    trialFineField_kg: fineField_kgm3 * scale,
    warningsFa,
    warningsEn,
    trialBatchNoteFa:
      'الزام مهندسی: طرح اختلاط محاسباتی تنها «نقطه شروع روی کاغذ» است. پیش از بتن‌ریزی کارگاهی، ساخت بچ آزمایشی، سنجش اسلامپ، وزن مخصوص تازه، هوا و شکست نمونه‌های استوانه‌ای ۲۸ روزه و اصلاح طرح الزامی است.',
    trialBatchNoteEn:
      'Engineering mandate: Paper mix proportions are strictly an initial starting estimate. Laboratory trial batching (slump, unit weight, air content, 28-day cylinders) and proportion refinement are mandatory before production.',
  };
}

// ============================================================================
// PHASE 4 — LAB 3: Fresh Concrete Workability, Slump, Segregation & Bleeding
// ============================================================================

export type AggShapeId = 'rounded' | 'subangular' | 'crushed';
export type SlumpProfileId = 'true' | 'shear' | 'collapse';
export type RiskLevelId = 'low' | 'moderate' | 'high';

export interface FreshSlumpInput {
  wcm: number;                 // 0.28..0.75
  water_kgm3: number;          // 135..240 kg/m³
  pceDosagePct: number;        // 0..2.2 % by binder weight
  dMax_mm: MaxAggSizeMm;
  aggShape: AggShapeId;
  sandRatioPct: number;        // 25..55 %
  airPct: number;              // 1..8 %
  ambientTemp_C: number;       // 5..45 °C
}

export interface FreshSlumpResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  estimatedSlump_mm: number;
  slumpClass: 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
  slumpProfile: SlumpProfileId;
  segregationRisk: RiskLevelId;
  bleedingRisk: RiskLevelId;
  pumpabilityFa: string;
  pumpabilityEn: string;
  slumpLoss30min_mm: number;
  slumpAfter30min_mm: number;
  recommendedElementsFa: string;
  recommendedElementsEn: string;
  warningsFa: string[];
  warningsEn: string[];
  scientificHonestyNoteFa: string;
  scientificHonestyNoteEn: string;
}

export function analyzeFreshSlumpWorkability(input: FreshSlumpInput): FreshSlumpResult {
  const fail = (errorFa: string, errorEn: string): FreshSlumpResult => ({
    ok: false,
    errorFa,
    errorEn,
    estimatedSlump_mm: 0,
    slumpClass: 'S1',
    slumpProfile: 'true',
    segregationRisk: 'low',
    bleedingRisk: 'low',
    pumpabilityFa: '',
    pumpabilityEn: '',
    slumpLoss30min_mm: 0,
    slumpAfter30min_mm: 0,
    recommendedElementsFa: '',
    recommendedElementsEn: '',
    warningsFa: [],
    warningsEn: [],
    scientificHonestyNoteFa: '',
    scientificHonestyNoteEn: '',
  });

  const { wcm, water_kgm3, pceDosagePct, dMax_mm, aggShape, sandRatioPct, airPct, ambientTemp_C } = input;

  if (!Number.isFinite(wcm) || wcm < 0.25 || wcm > 0.80) {
    return fail('نسبت آب به مواد سیمانی باید بین ۰.۲۵ تا ۰.۸۰ باشد.', 'w/cm must be between 0.25 and 0.80.');
  }
  if (!Number.isFinite(water_kgm3) || water_kgm3 < 130 || water_kgm3 > 250) {
    return fail('آب آزاد مخلوط باید بین ۱۳۰ تا ۲۵۰ kg/m³ باشد.', 'Free mixing water must be between 130 and 250 kg/m³.');
  }
  if (!Number.isFinite(pceDosagePct) || pceDosagePct < 0 || pceDosagePct > 2.5) {
    return fail('دوز فوق‌روان‌کننده باید بین ۰ تا ۲.۵٪ باشد.', 'Superplasticizer dosage must be between 0% and 2.5%.');
  }
  if (!Number.isFinite(sandRatioPct) || sandRatioPct < 24 || sandRatioPct > 56) {
    return fail('نسبت ماسه باید بین ۲۴ تا ۵۶٪ باشد.', 'Sand ratio must be between 24% and 56%.');
  }
  if (!Number.isFinite(airPct) || airPct < 0.5 || airPct > 10) {
    return fail('درصد هوای بتن باید بین ۰.۵ تا ۱۰٪ باشد.', 'Air content must be between 0.5% and 10%.');
  }
  if (!Number.isFinite(ambientTemp_C) || ambientTemp_C < 0 || ambientTemp_C > 50) {
    return fail('دمای محیط/بتن باید بین ۰ تا ۵۰ درجه سانتی‌گراد باشد.', 'Temperature must be between 0 and 50 °C.');
  }

  // Educational trend model calibrated around 90 mm reference (water=190, wcm=0.48, dMax=19, subangular, sand=39%, air=2%, T=20°C)
  const shapeDelta = aggShape === 'rounded' ? 22 : aggShape === 'subangular' ? 0 : -20;
  const dMaxDelta = dMax_mm === 12.5 ? -14 : dMax_mm === 19 ? 0 : dMax_mm === 25 ? 10 : 18;
  const sandPenalty = -Math.abs(sandRatioPct - 39) * 1.4;
  const rawSlump =
    88 +
    (water_kgm3 - 190) * 1.85 +
    (wcm - 0.48) * 130 +
    pceDosagePct * 68 +
    shapeDelta +
    dMaxDelta +
    (airPct - 2.0) * 6.5 +
    sandPenalty -
    Math.max(0, ambientTemp_C - 22) * 1.25;

  const estimatedSlump_mm = Math.max(5, Math.min(250, Math.round(rawSlump)));

  let slumpClass: 'S1' | 'S2' | 'S3' | 'S4' | 'S5';
  if (estimatedSlump_mm <= 40) slumpClass = 'S1';
  else if (estimatedSlump_mm <= 90) slumpClass = 'S2';
  else if (estimatedSlump_mm <= 150) slumpClass = 'S3';
  else if (estimatedSlump_mm <= 210) slumpClass = 'S4';
  else slumpClass = 'S5';

  // Profile determination (ASTM C143 qualitative form)
  let slumpProfile: SlumpProfileId = 'true';
  if (estimatedSlump_mm >= 195 && (wcm >= 0.56 || water_kgm3 >= 210 || pceDosagePct >= 1.6)) {
    slumpProfile = 'collapse';
  } else if (sandRatioPct < 31 || (wcm > 0.58 && estimatedSlump_mm > 130 && pceDosagePct < 0.3)) {
    slumpProfile = 'shear';
  }

  // Segregation & bleeding risks
  let segregationRisk: RiskLevelId = 'low';
  if (
    slumpProfile === 'collapse' ||
    slumpProfile === 'shear' ||
    (estimatedSlump_mm > 180 && water_kgm3 > 205) ||
    sandRatioPct < 30
  ) {
    segregationRisk = 'high';
  } else if (estimatedSlump_mm > 150 || sandRatioPct < 34 || pceDosagePct > 1.5) {
    segregationRisk = 'moderate';
  }

  let bleedingRisk: RiskLevelId = 'low';
  if (water_kgm3 > 208 || wcm > 0.58 || (wcm > 0.52 && sandRatioPct < 33)) {
    bleedingRisk = 'high';
  } else if (water_kgm3 > 192 || wcm > 0.50) {
    bleedingRisk = 'moderate';
  }

  // 30-min slump loss (accelerated by high ambient temperature & PCE)
  const tempFactor = Math.max(0.6, 1 + (ambientTemp_C - 20) * 0.045);
  const slumpLoss30min_mm = Math.min(
    estimatedSlump_mm - 5,
    Math.max(8, Math.round((14 + pceDosagePct * 12) * tempFactor))
  );
  const slumpAfter30min_mm = Math.max(5, estimatedSlump_mm - slumpLoss30min_mm);

  // Pumpability assessment
  let pumpabilityFa: string;
  let pumpabilityEn: string;
  if (
    estimatedSlump_mm >= 90 &&
    estimatedSlump_mm <= 180 &&
    segregationRisk !== 'high' &&
    sandRatioPct >= 35 &&
    sandRatioPct <= 46 &&
    dMax_mm <= 25
  ) {
    pumpabilityFa = 'مناسب برای پمپاژ (روانی کافی همراه با پیوستگی ملات)';
    pumpabilityEn = 'Pumpable (adequate fluidity with cohesive mortar phase)';
  } else if (estimatedSlump_mm < 75) {
    pumpabilityFa = 'نامناسب برای پمپاژ — اصطکاک خط لوله و خطر گرفتگی (Blockage)';
    pumpabilityEn = 'Poor pumpability — excessive line friction and blockage risk';
  } else if (segregationRisk === 'high' || sandRatioPct < 34) {
    pumpabilityFa = 'ریسک بالا در پمپاژ — احتمال جداشدگی و پس‌زدن آب تحت فشار پمپ';
    pumpabilityEn = 'High pumping risk — pressurized bleeding/segregation may plug line';
  } else {
    pumpabilityFa = 'قابل پمپاژ با کنترل دقیق (دانه درشت یا نسبت ماسه در مرز مجاز)';
    pumpabilityEn = 'Marginally pumpable — verify mortar cohesion & pipe diameter';
  }

  let recommendedElementsFa: string;
  let recommendedElementsEn: string;
  if (estimatedSlump_mm <= 50) {
    recommendedElementsFa = 'کف‌سازی‌های صنعتی، روسازی بتنی و مقاطع کم‌آرماتور با ویبراتور قوی';
    recommendedElementsEn = 'Pavements, mass foundations, and lightly reinforced slabs with heavy vibration';
  } else if (estimatedSlump_mm <= 100) {
    recommendedElementsFa = 'فونداسیون، دال‌ها، تیرها و دیوارهای متعارف ساختمانی';
    recommendedElementsEn = 'Footings, slabs, standard beams, and normal reinforced walls';
  } else if (estimatedSlump_mm <= 165) {
    recommendedElementsFa = 'ستون‌ها و تیرهای با تراکم آرماتور متوسط تا زیاد و بتن پمپی';
    recommendedElementsEn = 'Congested columns, heavily reinforced beams, and pumped concrete';
  } else {
    recommendedElementsFa = 'مقاطع بسیار پرآرماتور یا بتن بسیار روان (تنها در صورت پیوستگی کامل بدون جداشدگی)';
    recommendedElementsEn = 'Heavily congested sections or flowing concrete (only if cohesive without segregation)';
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (slumpProfile === 'collapse') {
    warningsFa.push(
      'اسلامپ فروریخته (Collapse): مخلوط بیش‌ازحد تر یا دچار دوز بالای افزودنی است؛ آزمون اسلامپ تکرار و نسبت آب/افزودنی اصلاح شود.'
    );
    warningsEn.push(
      'Collapse slump: mixture is overly wet or overdosed; retest and reduce water or superplasticizer dosage.'
    );
  }
  if (slumpProfile === 'shear') {
    warningsFa.push(
      'اسلامپ برشی (Shear): کمبود چسبندگی و ماسه کافی باعث لغزش نیمی از مخروط شده است؛ طبق ASTM C143 آزمون معتبر نیست و طرح باید اصلاح شود.'
    );
    warningsEn.push(
      'Shear slump: insufficient cohesion/fines caused half the cone to shear off; ASTM C143 requires retesting and cohesion adjustment.'
    );
  }
  if (ambientTemp_C >= 32) {
    warningsFa.push(
      `دمای بالا (${ambientTemp_C}°C) افت اسلامپ سریع (${slumpLoss30min_mm} mm در ۳۰ دقیقه) ایجاد می‌کند؛ هرگز برای جبران افت اسلامپ به میکسر «آب اضافه» نکنید.`
    );
    warningsEn.push(
      `High temperature (${ambientTemp_C}°C) drives rapid slump loss (${slumpLoss30min_mm} mm in 30 min); never retemper by adding water on site.`
    );
  }
  if (wcm > 0.55) {
    warningsFa.push(
      'نسبت w/cm بالا است؛ حتی اگر اسلامپ ظاهراً مناسب باشد، دوام و مقاومت فشاری ۲۸ روزه کاهش می‌یابد.'
    );
    warningsEn.push(
      'High w/cm reduces 28-day strength and durability even if the slump looks workable.'
    );
  }

  return {
    ok: true,
    estimatedSlump_mm,
    slumpClass,
    slumpProfile,
    segregationRisk,
    bleedingRisk,
    pumpabilityFa,
    pumpabilityEn,
    slumpLoss30min_mm,
    slumpAfter30min_mm,
    recommendedElementsFa,
    recommendedElementsEn,
    warningsFa,
    warningsEn,
    scientificHonestyNoteFa:
      'اصل کلیدی آزمایشگاه: عدد اسلامپ (ASTM C143) تنها شاخصی ساده از روانی/قوام است و «به‌تنهایی» هرگز کیفیت، مقاومت فشاری یا دوام بتن را ثابت نمی‌کند. دو بتن با اسلامپ یکسان ۱۲۰ میلی‌متر می‌توانند یکی با w/cm=0.38+PCE پرمقاومت و دیگری با w/cm=0.65 ضعیف و نفوذپذیر باشند.',
    scientificHonestyNoteEn:
      'Core lab principle: Slump (ASTM C143) is only a simple consistency index and NEVER proves concrete quality, strength, or durability by itself. Two mixes at 120 mm slump can have completely opposite performance (w/cm=0.38+PCE vs. w/cm=0.65).',
  };
}

// ============================================================================
// PHASE 4 — CT-06: Chemical Admixture & SCM Dosage Explorer (SI)
// ============================================================================

export type AdmixtureClassId =
  | 'type_a_wr'
  | 'type_f_pce'
  | 'type_b_retarder'
  | 'type_c_accel_noncl'
  | 'type_c_accel_cl'
  | 'c260_aea';

export interface AdmixtureScmInput {
  totalBinder_kgm3: number;     // 240..600 kg/m³
  scmType: ScmTypeId;
  scmReplacementPct: number;    // 0..55 %
  admixtureClass: AdmixtureClassId;
  dosagePctByBinder: number;    // 0..4.0 % by weight of total binder
  admixtureSg: number;          // 1.00..1.30
  admixtureSolidsPct: number;   // 10..55 %
}

export interface AdmixtureScmResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  cement_kgm3: number;
  scm_kgm3: number;
  admixtureMass_kgm3: number;
  admixtureVolume_Lm3: number;
  waterInAdmixture_Lm3: number;
  solidsMass_kgm3: number;
  estimatedCo2Saved_kgm3: number;
  mechanismFa: string;
  mechanismEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeAdmixtureScmDosage(input: AdmixtureScmInput): AdmixtureScmResult {
  const fail = (errorFa: string, errorEn: string): AdmixtureScmResult => ({
    ok: false,
    errorFa,
    errorEn,
    cement_kgm3: 0,
    scm_kgm3: 0,
    admixtureMass_kgm3: 0,
    admixtureVolume_Lm3: 0,
    waterInAdmixture_Lm3: 0,
    solidsMass_kgm3: 0,
    estimatedCo2Saved_kgm3: 0,
    mechanismFa: '',
    mechanismEn: '',
    warningsFa: [],
    warningsEn: [],
  });

  const {
    totalBinder_kgm3,
    scmType,
    scmReplacementPct,
    admixtureClass,
    dosagePctByBinder,
    admixtureSg,
    admixtureSolidsPct,
  } = input;

  if (!Number.isFinite(totalBinder_kgm3) || totalBinder_kgm3 < 200 || totalBinder_kgm3 > 650) {
    return fail('عیار کل مواد سیمانی باید بین ۲۰۰ تا ۶۵۰ kg/m³ باشد.', 'Total binder must be between 200 and 650 kg/m³.');
  }
  if (!Number.isFinite(scmReplacementPct) || scmReplacementPct < 0 || scmReplacementPct > 60) {
    return fail('درصد جایگزینی SCM باید بین ۰ تا ۶۰٪ باشد.', 'SCM replacement must be between 0% and 60%.');
  }
  if (!Number.isFinite(dosagePctByBinder) || dosagePctByBinder < 0 || dosagePctByBinder > 4.5) {
    return fail('دوز افزودنی شیمیایی باید بین ۰ تا ۴.۵٪ وزن مواد سیمانی باشد.', 'Admixture dosage must be 0–4.5% by binder mass.');
  }
  if (!Number.isFinite(admixtureSg) || admixtureSg < 0.98 || admixtureSg > 1.35) {
    return fail('چگالی نسبی افزودنی مایع باید بین ۰.۹۸ تا ۱.۳۵ باشد.', 'Liquid admixture SG must be 0.98–1.35.');
  }
  if (!Number.isFinite(admixtureSolidsPct) || admixtureSolidsPct < 5 || admixtureSolidsPct > 60) {
    return fail('درصد مواد جامد افزودنی باید بین ۵ تا ۶۰٪ باشد.', 'Admixture solids content must be 5–60%.');
  }

  const effScmPct = scmType === 'none' ? 0 : scmReplacementPct;
  const scm_kgm3 = totalBinder_kgm3 * (effScmPct / 100);
  const cement_kgm3 = totalBinder_kgm3 - scm_kgm3;

  const admixtureMass_kgm3 = totalBinder_kgm3 * (dosagePctByBinder / 100);
  const admixtureVolume_Lm3 = admixtureMass_kgm3 / admixtureSg;
  const solidsMass_kgm3 = admixtureMass_kgm3 * (admixtureSolidsPct / 100);
  const waterInAdmixture_Lm3 = admixtureMass_kgm3 * (1 - admixtureSolidsPct / 100);

  // Typical educational embodied CO2 saving (~0.82 kg CO2 saved per kg clinker replaced by low-carbon SCM)
  const co2Factor = scmType === 'none' ? 0 : scmType === 'ggbfs_slag' ? 0.78 : scmType === 'fly_ash_f' ? 0.82 : 0.80;
  const estimatedCo2Saved_kgm3 = scm_kgm3 * co2Factor;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (admixtureClass === 'type_c_accel_cl') {
    warningsFa.push(
      'ممنوعیت بحرانی دوام: زودگیرهای حاوی کلرید (مانند CaCl₂) به دلیل تخریب لایه پسیو و خوردگی سریع میلگرد در بتن مسلح و پیش‌تنیده ممنوع هستند.'
    );
    warningsEn.push(
      'Critical durability ban: Chloride-based accelerators (e.g., CaCl₂) depassivate steel and trigger severe corrosion; strictly prohibited in reinforced and prestressed concrete.'
    );
  }
  if (admixtureClass === 'type_f_pce' && dosagePctByBinder > 1.8) {
    warningsFa.push(
      'دوز بیش‌ازحد فوق‌روان‌کننده پلی‌کربوکسیلات (>۱.۸٪) می‌تواند باعث جداشدگی شدید، آب‌انداختگی و تاخیر غیرمنتظره در گیرش شود.'
    );
    warningsEn.push(
      'PCE over-dosage (>1.8%) can trigger severe segregation, bleeding, and unintended set retardation.'
    );
  }
  if (admixtureClass === 'type_b_retarder' && dosagePctByBinder > 0.8) {
    warningsFa.push(
      'دوز بالای دیرگیر (>۰.۸٪) می‌تواند گیرش سیمان را تا چندین ساعت یا حتی چند روز متوقف کند؛ تست سازگاری سیمان-افزودنی الزامی است.'
    );
    warningsEn.push(
      'Excessive retarder dosage (>0.8%) can stall setting for hours or days; cement-admixture compatibility testing is mandatory.'
    );
  }
  if (admixtureClass === 'c260_aea' && scmType === 'fly_ash_f' && effScmPct >= 15) {
    warningsFa.push(
      'نکته سازگاری: کربن نسوخته در خاکستر بادی (LOI بالا) حباب‌هواساز ASTM C260 را جذب می‌کند و ممکن است نیاز به تنظیم دوز AEA باشد.'
    );
    warningsEn.push(
      'Compatibility note: Unburned carbon (LOI) in fly ash adsorbs ASTM C260 air-entraining agents, often requiring higher AEA dosage.'
    );
  }
  if (scmType === 'silica_fume' && effScmPct > 12) {
    warningsFa.push(
      'دوز میکروسیلیس بالای ۱۲٪ معمولاً بدون صرفه اقتصادی است و کارایی را به‌شدت افت می‌دهد (بازه متعارف ۵ تا ۱۰٪).'
    );
    warningsEn.push(
      'Silica fume above 12% sharply reduces workability with diminishing returns (typical range 5–10%).'
    );
  }
  if (waterInAdmixture_Lm3 >= 2.5) {
    warningsFa.push(
      `آب موجود در افزودنی مایع (${waterInAdmixture_Lm3.toFixed(2)} لیتر بر مترمکعب) در محاسبه دقیق w/cm باید از آب اختلاط کم شود.`
    );
    warningsEn.push(
      `Liquid water carried by the admixture (${waterInAdmixture_Lm3.toFixed(2)} L/m³) should be deducted from batch mixing water for accurate w/cm control.`
    );
  }

  const mechMap: Record<AdmixtureClassId, { fa: string; en: string }> = {
    type_a_wr: {
      fa: 'روان‌کننده (ASTM C494 Type A): دافعه الکترواستاتیکی بین ذرات سیمان با کاهش آب ۵ تا ۱۰٪.',
      en: 'Water-Reducer (ASTM C494 Type A): electrostatic repulsion between cement grains, reducing water 5–10%.',
    },
    type_f_pce: {
      fa: 'فوق‌روان‌کننده پلی‌کربوکسیلات (ASTM C494 Type F/G): ممانعت فضایی (Steric Hindrance) زنجیره‌های جانبی با کاهش آب ۱۲ تا ۳۰٪.',
      en: 'Polycarboxylate Superplasticizer (ASTM C494 Type F/G): steric hindrance side-chains enabling 12–30% water reduction.',
    },
    type_b_retarder: {
      fa: 'دیرگیر (ASTM C494 Type B): کندکردن انحلال C₃S و C₃A در هوای گرم یا حمل طولانی بتن.',
      en: 'Retarder (ASTM C494 Type B): slows C₃S/C₃A dissolution for hot weather concreting or long haul times.',
    },
    type_c_accel_noncl: {
      fa: 'زودگیر غیرکلریدی (ASTM C494 Type C — نیترات/فرمات کلسیم): تسریع هیدراتاسیون در هوای سرد بدون خطر خوردگی میلگرد.',
      en: 'Non-Chloride Accelerator (ASTM C494 Type C — calcium nitrate/formate): speeds cold-weather hydration safely for RC.',
    },
    type_c_accel_cl: {
      fa: 'زودگیر کلریدی (CaCl₂): تسریع‌کننده قوی اما مخرب برای فولاد مسلح‌کننده (ممنوع در بتن مسلح و پیش‌تنیده).',
      en: 'Chloride Accelerator (CaCl₂): strong accelerator but destructive to reinforcing steel (banned in RC/prestressed concrete).',
    },
    c260_aea: {
      fa: 'حباب‌هواساز (ASTM C260): ایجاد میلیون‌ها ریزحباب پایدار (۱۰–۱۰۰۰ میکرون) برای تنفس یخ و مقاومت در برابر یخ‌بندان و ذوب.',
      en: 'Air-Entraining Agent (ASTM C260): stabilizes microscopic air voids (10–1000 µm) to relieve freeze-thaw hydraulic pressure.',
    },
  };

  return {
    ok: true,
    cement_kgm3,
    scm_kgm3,
    admixtureMass_kgm3,
    admixtureVolume_Lm3,
    waterInAdmixture_Lm3,
    solidsMass_kgm3,
    estimatedCo2Saved_kgm3,
    mechanismFa: mechMap[admixtureClass].fa,
    mechanismEn: mechMap[admixtureClass].en,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// PHASE 5: HARDENED CONCRETE, MICROSTRUCTURE (ITZ) & CONCRETE LABORATORY ENGINES
// ============================================================================

// --- Engine 7 (Lab 5): ASTM C39 Compression, L/D Correction & Cube vs Cylinder ---

export type SpecimenGeometryId =
  | 'cyl_150x300'
  | 'cyl_100x200'
  | 'cube_150'
  | 'cube_100'
  | 'core_custom';

export type AstmC39FractureType =
  | 'type_1'
  | 'type_2'
  | 'type_3'
  | 'type_4'
  | 'type_5'
  | 'type_6';

export interface CompressionSpecimenInput {
  specimenType: SpecimenGeometryId;
  /** Diameter (mm) for cylinder/core, or side length (mm) for cube */
  dimension_mm: number;
  /** Length / height (mm) for cylinder/core (ignored for cubes, equals dimension_mm) */
  length_mm: number;
  /** Peak axial failure load P (kN) */
  failureLoad_kN: number;
  /** Observed ASTM C39 fracture pattern */
  fractureType?: AstmC39FractureType;
  /** Optional specified cylinder design strength f'c (MPa) for comparison */
  specifiedFc_MPa?: number;
}

export interface CompressionSpecimenResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  specimenShape: 'cylinder' | 'cube' | 'core';
  area_mm2: number;
  aspectRatioLD: number;
  /** ASTM C39 / C42 L/D correction factor (1.0 for standard L/D >= 1.95 or cubes) */
  ldCorrectionFactor: number;
  /** Uncorrected axial stress P/A (MPa) */
  rawStress_MPa: number;
  /** Corrected specimen compressive strength (MPa) */
  correctedStrength_MPa: number;
  /** Approximate cylinder-to-cube conversion factor used (strength-dependent, NOT universal constant) */
  approxCylToCubeRatio: number;
  /** Estimated equivalent 150x300 cylinder strength (MPa) */
  equivCylinder150_MPa: number;
  /** Estimated equivalent 150mm cube strength (MPa) */
  equivCube150_MPa: number;
  /** Educational ACI 318 splitting tensile estimate f_ct = 0.56 * sqrt(f'c) (MPa) */
  estSplittingTensile_MPa: number;
  /** Educational ACI 318 modulus of rupture f_r = 0.62 * sqrt(f'c) (MPa) */
  estFlexuralMor_MPa: number;
  /** Educational ACI 318 normal-weight modulus E_c = 4700 * sqrt(f'c) (MPa) */
  estEcNormalWeight_MPa: number;
  fractureValid: boolean;
  fractureNoteFa: string;
  fractureNoteEn: string;
  meetsSpecifiedFc?: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

/**
 * ASTM C42 / C39 L/D correction factor lookup & linear interpolation for cylinders/cores.
 * Standard values: L/D = 1.00 -> 0.87, 1.25 -> 0.93, 1.50 -> 0.96, 1.75 -> 0.98, 2.00 -> 1.00.
 */
export function getAstmC42LdFactor(ld: number): number {
  if (ld >= 1.95) return 1.0;
  const table: [number, number][] = [
    [1.0, 0.87],
    [1.25, 0.93],
    [1.5, 0.96],
    [1.75, 0.98],
    [2.0, 1.0],
  ];
  if (ld <= 1.0) {
    // Extrapolate conservatively downward only for warning display; ASTM C42 prohibits L/D < 1.0
    return Math.max(0.75, 0.87 - (1.0 - ld) * 0.24);
  }
  for (let i = 0; i < table.length - 1; i++) {
    const [x0, y0] = table[i];
    const [x1, y1] = table[i + 1];
    if (ld >= x0 && ld <= x1) {
      const t = (ld - x0) / (x1 - x0);
      return Number((y0 + t * (y1 - y0)).toFixed(4));
    }
  }
  return 1.0;
}

/**
 * Strength-dependent approximate cylinder/cube ratio (EN 206 / INBR-9 educational trend).
 * Explicitly NOT a fixed constant: rises from ~0.80 (normal concrete <= 40 MPa) toward ~0.86 (HSC 90 MPa).
 */
function approxCylinderToCubeRatioFromCyl(fcCyl: number): number {
  if (fcCyl <= 40) return 0.8;
  if (fcCyl >= 90) return 0.86;
  return Number((0.8 + ((fcCyl - 40) / 50) * 0.06).toFixed(4));
}

export function analyzeCompressionSpecimenC39(
  input: CompressionSpecimenInput
): CompressionSpecimenResult {
  const { specimenType, failureLoad_kN, fractureType = 'type_1', specifiedFc_MPa } = input;
  const isCube = specimenType === 'cube_150' || specimenType === 'cube_100';
  const isCore = specimenType === 'core_custom';

  let dim = input.dimension_mm;
  let len = input.length_mm;
  if (specimenType === 'cyl_150x300') {
    dim = 150;
    len = 300;
  } else if (specimenType === 'cyl_100x200') {
    dim = 100;
    len = 200;
  } else if (specimenType === 'cube_150') {
    dim = 150;
    len = 150;
  } else if (specimenType === 'cube_100') {
    dim = 100;
    len = 100;
  }

  if (
    !Number.isFinite(dim) ||
    !Number.isFinite(len) ||
    !Number.isFinite(failureLoad_kN) ||
    dim < 40 ||
    dim > 400 ||
    len < 40 ||
    len > 800 ||
    failureLoad_kN <= 0 ||
    failureLoad_kN > 15000
  ) {
    return {
      ok: false,
      errorFa: 'ابعاد نمونه (۴۰ تا ۴۰۰ میلی‌متر) یا بار شکست (بیش از صفر تا ۱۵۰۰۰ کیلونیوتن) خارج از بازه معتبر است.',
      errorEn: 'Specimen dimensions (40–400 mm) or failure load (>0 to 15000 kN) are out of valid range.',
      specimenShape: isCube ? 'cube' : isCore ? 'core' : 'cylinder',
      area_mm2: 0,
      aspectRatioLD: 0,
      ldCorrectionFactor: 1,
      rawStress_MPa: 0,
      correctedStrength_MPa: 0,
      approxCylToCubeRatio: 0.8,
      equivCylinder150_MPa: 0,
      equivCube150_MPa: 0,
      estSplittingTensile_MPa: 0,
      estFlexuralMor_MPa: 0,
      estEcNormalWeight_MPa: 0,
      fractureValid: false,
      fractureNoteFa: '',
      fractureNoteEn: '',
      warningsFa: [],
      warningsEn: [],
    };
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  const area_mm2 = isCube ? dim * dim : (Math.PI * dim * dim) / 4;
  const aspectRatioLD = Number((len / dim).toFixed(3));
  const rawStress_MPa = (failureLoad_kN * 1000) / area_mm2;

  let ldCorrectionFactor = 1.0;
  if (!isCube) {
    if (isCore || aspectRatioLD < 1.75) {
      ldCorrectionFactor = getAstmC42LdFactor(aspectRatioLD);
    }
    if (aspectRatioLD < 1.0) {
      warningsFa.push(
        `نسبت L/D = ${aspectRatioLD.toFixed(2)} کمتر از ۱.۰ است! مطابق ASTM C42 مغزه با نسبت طول به قطر کمتر از ۱.۰ نباید برای ارزیابی استاندارد پذیرفته شود (اصطکاک فک‌ها مقاومت را به‌شدت بیش‌برآورد می‌کند).`
      );
      warningsEn.push(
        `Aspect ratio L/D = ${aspectRatioLD.toFixed(2)} < 1.0! Per ASTM C42, cores with L/D < 1.0 should not be tested for standard acceptance due to severe platen confinement.`
      );
    } else if (aspectRatioLD < 1.75) {
      warningsFa.push(
        `به دلیل نسبت L/D = ${aspectRatioLD.toFixed(2)} کمتر از ۱.۷۵، ضریب کاهش اصطکاک فک ASTM C42 برابر ${ldCorrectionFactor.toFixed(3)} اعمال شد.`
      );
      warningsEn.push(
        `Because L/D = ${aspectRatioLD.toFixed(2)} < 1.75, ASTM C42 platen-restraint reduction factor ${ldCorrectionFactor.toFixed(3)} was applied.`
      );
    } else if (aspectRatioLD > 2.1) {
      warningsFa.push(
        `نسبت L/D = ${aspectRatioLD.toFixed(2)} بیش از ۲.۱ است؛ پیش از آزمایش باید سر نمونه برش یا ساب استاندارد بخورد.`
      );
      warningsEn.push(
        `Aspect ratio L/D = ${aspectRatioLD.toFixed(2)} > 2.1; trim or grind ends to standard 2:1 proportion before testing.`
      );
    }
  }

  const correctedStrength_MPa = rawStress_MPa * ldCorrectionFactor;

  let equivCylinder150_MPa = correctedStrength_MPa;
  let equivCube150_MPa = correctedStrength_MPa;
  let approxCylToCubeRatio = 0.8;

  if (isCube) {
    // Size effect note for 100mm cube (~4% higher than 150mm cube on average)
    const cube150Base = specimenType === 'cube_100' ? correctedStrength_MPa / 1.04 : correctedStrength_MPa;
    if (specimenType === 'cube_100') {
      warningsFa.push(
        'مکعب ۱۰۰ میلی‌متری به‌دلیل اثر اندازه (Size Effect) معمولاً حدود ۳ تا ۵٪ مقاومت ظاهری بالاتری از مکعب استاندارد ۱۵۰ میلی‌متری نشان می‌دهد (ضریب تقریبی ۱.۰۴ لحاظ شده است).'
      );
      warningsEn.push(
        '100 mm cubes typically read ~3–5% higher than standard 150 mm cubes due to size effect (approx. 1.04 adjustment applied).'
      );
    }
    equivCube150_MPa = cube150Base;
    // Two-step fixed-point for strength-dependent ratio
    const estCyl0 = cube150Base * 0.8;
    approxCylToCubeRatio = approxCylinderToCubeRatioFromCyl(estCyl0);
    equivCylinder150_MPa = cube150Base * approxCylToCubeRatio;
  } else {
    // Small cylinder size note (100x200 vs 150x300)
    const cyl150Base = specimenType === 'cyl_100x200' ? correctedStrength_MPa / 1.02 : correctedStrength_MPa;
    if (specimenType === 'cyl_100x200') {
      warningsFa.push(
        'استوانه ۱۰۰×۲۰۰ میلی‌متری به‌طور متوسط حدود ۲ تا ۴٪ مقاومت بالاتری نسبت به استوانه ۱۵۰×۳۰۰ دارد و پراکندگی آن نیز اندکی بیشتر است (نیاز به حداقل ۳ نمونه در هر سن).'
      );
      warningsEn.push(
        '100×200 mm cylinders average ~2–4% higher strength with slightly higher scatter than 150×300 mm cylinders (use at least 3 specimens per test age).'
      );
    }
    equivCylinder150_MPa = cyl150Base;
    approxCylToCubeRatio = approxCylinderToCubeRatioFromCyl(equivCylinder150_MPa);
    equivCube150_MPa = equivCylinder150_MPa / approxCylToCubeRatio;
  }

  warningsFa.push(
    'یادآوری علمی: نسبت تبدیل مکعب به استوانه عدد ثابت جهانی نیست و به رده مقاومتی و سفتی سنگ‌دانه وابسته است؛ همچنین مقاومت نمونه آزمایشگاهی عمل‌آوری‌شده در حوضچه همیشه نشان‌دهنده مقاومت واقعی بتن درجا (تحت تراکم و عمل‌آوری کارگاهی) نیست.'
  );
  warningsEn.push(
    'Scientific reminder: Cube-to-cylinder ratio is NOT a universal constant (depends on strength grade & aggregate stiffness), and standard moist-cured lab cylinders measure potential mix quality—not exact in-place structural concrete strength.'
  );

  const estSplittingTensile_MPa = 0.56 * Math.sqrt(Math.max(1, equivCylinder150_MPa));
  const estFlexuralMor_MPa = 0.62 * Math.sqrt(Math.max(1, equivCylinder150_MPa));
  const estEcNormalWeight_MPa = 4700 * Math.sqrt(Math.max(1, equivCylinder150_MPa));

  const fractureMap: Record<
    AstmC39FractureType,
    { valid: boolean; fa: string; en: string }
  > = {
    type_1: {
      valid: true,
      fa: 'الگوی نوع ۱ (مخروط‌های متقارن در دو انتها): شکست ایده‌آل و هم‌محور؛ نتیجه آزمایش کاملاً معتبر است.',
      en: 'Type 1 (Well-formed cones at both ends): Ideal concentric compression failure; test result is valid.',
    },
    type_2: {
      valid: true,
      fa: 'الگوی نوع ۲ (مخروط مشخص در یک انتها + ترک قائم): شکست معتبر در بارگذاری محوری استاندارد.',
      en: 'Type 2 (Well-formed cone at one end with vertical cracks): Valid axial compression failure.',
    },
    type_3: {
      valid: true,
      fa: 'الگوی نوع ۳ (ترک‌های ستونی قائم بدون مخروط): در بتن پرمقاومت یا کلاهک‌گذاری نئوپرن رایج است؛ نتیجه معتبر اما کیفیت کلاهک و تختی سر نمونه بررسی شود.',
      en: 'Type 3 (Columnar vertical cracking, no cones): Common in HSC or unbonded pads; valid, but verify end flatness and capping.',
    },
    type_4: {
      valid: true,
      fa: 'الگوی نوع ۴ (شکست برشی مورب سرتاسری): معتبر؛ در صورت تکرار در چند نمونه، هم‌راستایی فک کروی جک بازبینی شود.',
      en: 'Type 4 (Diagonal shear fracture): Valid; if repeated across specimens, check spherical platen alignment.',
    },
    type_5: {
      valid: false,
      fa: 'الگوی نوع ۵ (خردشدگی جانبی در بالا یا پایین — هشدار!): معمولاً نشانه کلاهک‌گذاری نامناسب، ساب ناهموار یا خروج از مرکزیت بار است و مقاومت واقعی را کاهش می‌دهد.',
      en: 'Type 5 (Side fractures at top or bottom — Warning!): Typically indicates defective capping, uneven end grinding, or eccentric seating, artificially lowering strength.',
    },
    type_6: {
      valid: false,
      fa: 'الگوی نوع ۶ (شکست نوک‌تیز در یک انتها — هشدار!): نشانه خروج از مرکزیت شدید یا ضعف موضعی انتهای نمونه؛ آماده‌سازی نمونه باید بازبینی شود.',
      en: 'Type 6 (Pointed end fracture — Warning!): Indicates severe eccentricity or local end weakness; review specimen preparation.',
    },
  };

  const fracInfo = fractureMap[fractureType];
  if (!fracInfo.valid) {
    warningsFa.push(fracInfo.fa);
    warningsEn.push(fracInfo.en);
  }

  const meetsSpecifiedFc =
    typeof specifiedFc_MPa === 'number' && specifiedFc_MPa > 0
      ? equivCylinder150_MPa >= specifiedFc_MPa
      : undefined;

  return {
    ok: true,
    specimenShape: isCube ? 'cube' : isCore ? 'core' : 'cylinder',
    area_mm2,
    aspectRatioLD,
    ldCorrectionFactor,
    rawStress_MPa,
    correctedStrength_MPa,
    approxCylToCubeRatio,
    equivCylinder150_MPa,
    equivCube150_MPa,
    estSplittingTensile_MPa,
    estFlexuralMor_MPa,
    estEcNormalWeight_MPa,
    fractureValid: fracInfo.valid,
    fractureNoteFa: fracInfo.fa,
    fractureNoteEn: fracInfo.en,
    meetsSpecifiedFc,
    warningsFa,
    warningsEn,
  };
}

// --- Engine 8 (Lab 6): Nonlinear Concrete Stress-Strain Curve (Hognestad / Popovics / Confined Mander) ---

export type StressStrainModelId = 'hognestad' | 'popovics' | 'confined_mander';
export type ItzQualityId = 'poor_high_wcm' | 'standard' | 'dense_silica_fume';

export interface StressStrainInput {
  /** Specified unconfined cylinder strength f'c (MPa), 15..100 */
  fc_MPa: number;
  /** Unit weight of concrete w_c (kg/m³), 1500..2550 */
  unitWeight_kg_m3: number;
  /** Constitutive analytical model */
  model: StressStrainModelId;
  /** Effective transverse confinement ratio f'_l / f'_c (0.00..0.25), used in confined_mander */
  confinementRatio?: number;
  /** Microstructural ITZ density level (educational effect on stiffness & linear-elastic threshold) */
  itzQuality?: ItzQualityId;
}

export interface StressStrainPoint {
  strain: number;
  stress_MPa: number;
}

export interface StressStrainResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  /** Peak stress of active model (MPa) */
  peakStress_MPa: number;
  /** Strain at peak stress (dimensionless) */
  peakStrain: number;
  /** Ultimate plotted strain (dimensionless) */
  ultimateStrain: number;
  /** ACI 318 density-dependent secant modulus E_c = 0.043 * w_c^1.5 * sqrt(f'c) (MPa) */
  ecAciDensity_MPa: number;
  /** ACI 318 normal-weight reference E_c = 4700 * sqrt(f'c) (MPa) */
  ecNormalWeight_MPa: number;
  /** Effective secant modulus including educational ITZ factor (MPa) */
  ecEffective_MPa: number;
  /** Secant modulus at peak E_sec = peakStress / peakStrain (MPa) */
  eSecantPeak_MPa: number;
  /** Popovics curve shape parameter n */
  popovicsN: number;
  /** Approximate fracture toughness / energy under curve up to ultimateStrain (kJ/m³) */
  toughness_kJ_m3: number;
  /** Ratio of confined peak strength to unconfined f'c (1.0 for unconfined models) */
  confinementGainRatio: number;
  /** Ratio of post-peak strain at 50% stress (or ultimate) to peak strain */
  ductilityRatio: number;
  brittlenessLabelFa: string;
  brittlenessLabelEn: string;
  /** Primary active curve points */
  curvePoints: StressStrainPoint[];
  /** Unconfined Popovics reference curve on matching strain grid for direct visual comparison */
  unconfinedBaselinePoints: StressStrainPoint[];
  /** 4 educational microcracking stress thresholds (% of peakStress) */
  microcrackingStages: {
    stage: number;
    rangePct: string;
    titleFa: string;
    titleEn: string;
    descFa: string;
    descEn: string;
  }[];
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeStressStrainCurve(
  input: StressStrainInput
): StressStrainResult {
  const {
    fc_MPa,
    unitWeight_kg_m3,
    model,
    confinementRatio = 0.08,
    itzQuality = 'standard',
  } = input;

  if (
    !Number.isFinite(fc_MPa) ||
    !Number.isFinite(unitWeight_kg_m3) ||
    fc_MPa < 15 ||
    fc_MPa > 100 ||
    unitWeight_kg_m3 < 1500 ||
    unitWeight_kg_m3 > 2550
  ) {
    return {
      ok: false,
      errorFa: 'مقاومت فشاری باید بین ۱۵ تا ۱۰۰ مگاپاسکال و وزن مخصوص بتن بین ۱۵۰۰ تا ۲۵۵۰ کیلوگرم بر مترمکعب باشد.',
      errorEn: 'Compressive strength must be 15–100 MPa and unit weight 1500–2550 kg/m³.',
      peakStress_MPa: 0,
      peakStrain: 0,
      ultimateStrain: 0,
      ecAciDensity_MPa: 0,
      ecNormalWeight_MPa: 0,
      ecEffective_MPa: 0,
      eSecantPeak_MPa: 0,
      popovicsN: 0,
      toughness_kJ_m3: 0,
      confinementGainRatio: 1,
      ductilityRatio: 1,
      brittlenessLabelFa: '',
      brittlenessLabelEn: '',
      curvePoints: [],
      unconfinedBaselinePoints: [],
      microcrackingStages: [],
      warningsFa: [],
      warningsEn: [],
    };
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  const ecAciDensity_MPa = 0.043 * Math.pow(unitWeight_kg_m3, 1.5) * Math.sqrt(fc_MPa);
  const ecNormalWeight_MPa = 4700 * Math.sqrt(fc_MPa);

  const itzFactor =
    itzQuality === 'poor_high_wcm' ? 0.88 : itzQuality === 'dense_silica_fume' ? 1.07 : 1.0;
  const ecEffective_MPa = ecAciDensity_MPa * itzFactor;

  const popovicsN = 0.8 + fc_MPa / 17;
  const popovicsKPost = Math.max(1.0, 0.67 + fc_MPa / 62);
  // Collins-Mitchell peak strain for unconfined concrete
  const eps0Unconfined = Math.max(
    0.0018,
    Math.min(0.0032, (fc_MPa / ecEffective_MPa) * (popovicsN / (popovicsN - 1)))
  );

  const evalPopovics = (eps: number): number => {
    if (eps <= 0) return 0;
    const x = eps / eps0Unconfined;
    const k = x <= 1 ? 1.0 : popovicsKPost;
    const denom = popovicsN - 1 + Math.pow(x, popovicsN * k);
    return Math.max(0, (fc_MPa * popovicsN * x) / denom);
  };

  let peakStress_MPa = fc_MPa;
  let peakStrain = eps0Unconfined;
  let ultimateStrain = 0.006;
  let confinementGainRatio = 1.0;

  // Confined Mander (1988) parameters if selected
  const clampedConfRatio = Math.max(0.02, Math.min(0.25, confinementRatio));
  const fccMander =
    fc_MPa *
    (-1.254 +
      2.254 * Math.sqrt(1 + 7.94 * clampedConfRatio) -
      2 * clampedConfRatio);
  const epsCcMander = eps0Unconfined * (1 + 5 * (fccMander / fc_MPa - 1));
  const eSecMander = fccMander / epsCcMander;
  const rMander = Math.max(1.08, ecEffective_MPa / Math.max(500, ecEffective_MPa - eSecMander));

  if (model === 'hognestad') {
    peakStrain = Math.max(0.0018, Math.min(0.0028, (2 * fc_MPa) / ecEffective_MPa));
    ultimateStrain = 0.005;
  } else if (model === 'popovics') {
    peakStrain = eps0Unconfined;
    ultimateStrain = 0.006;
  } else {
    peakStress_MPa = fccMander;
    peakStrain = epsCcMander;
    confinementGainRatio = fccMander / fc_MPa;
    ultimateStrain = Math.min(0.022, Math.max(0.012, epsCcMander * 2.8));
  }

  const hogEpsU = Math.max(0.0030, Math.min(0.0038, 0.0038 - Math.max(0, fc_MPa - 30) * 0.000016));

  const evalActiveModel = (eps: number): number => {
    if (eps <= 0) return 0;
    if (model === 'hognestad') {
      if (eps <= peakStrain) {
        const x = eps / peakStrain;
        return Math.max(0, fc_MPa * (2 * x - x * x));
      }
      if (eps <= hogEpsU) {
        const t = (eps - peakStrain) / Math.max(0.0003, hogEpsU - peakStrain);
        return fc_MPa * (1 - 0.15 * t);
      }
      const tail = (eps - hogEpsU) / 0.0015;
      return Math.max(0.1 * fc_MPa, fc_MPa * (0.85 - 0.65 * Math.min(1, tail)));
    }
    if (model === 'popovics') {
      return evalPopovics(eps);
    }
    // Confined Mander
    const x = eps / epsCcMander;
    const denom = rMander - 1 + Math.pow(x, rMander);
    return Math.max(0, (fccMander * x * rMander) / denom);
  };

  const steps = 60;
  const curvePoints: StressStrainPoint[] = [];
  const unconfinedBaselinePoints: StressStrainPoint[] = [];

  for (let i = 0; i <= steps; i++) {
    const eps = (ultimateStrain * i) / steps;
    curvePoints.push({
      strain: Number(eps.toFixed(6)),
      stress_MPa: Number(evalActiveModel(eps).toFixed(3)),
    });
    unconfinedBaselinePoints.push({
      strain: Number(eps.toFixed(6)),
      stress_MPa: Number(evalPopovics(eps).toFixed(3)),
    });
  }

  // Trapezoidal integration for toughness (MPa * strain * 1000 = kJ/m³)
  let areaMPa = 0;
  for (let i = 0; i < curvePoints.length - 1; i++) {
    const dEps = curvePoints[i + 1].strain - curvePoints[i].strain;
    const avgS = 0.5 * (curvePoints[i].stress_MPa + curvePoints[i + 1].stress_MPa);
    areaMPa += avgS * dEps;
  }
  const toughness_kJ_m3 = areaMPa * 1000;

  // Estimate post-peak 50% strain for ductility ratio
  let eps50Post = ultimateStrain;
  for (let i = 1; i < curvePoints.length; i++) {
    if (curvePoints[i].strain > peakStrain && curvePoints[i].stress_MPa <= 0.5 * peakStress_MPa) {
      eps50Post = curvePoints[i].strain;
      break;
    }
  }
  const ductilityRatio = Number((eps50Post / Math.max(0.0005, peakStrain)).toFixed(2));

  let brittlenessLabelFa = 'رفتار غیرخطی متعادل (بتن معمولی محصورنشده)';
  let brittlenessLabelEn = 'Balanced Nonlinear Softening (Unconfined Normal-Strength)';
  if (model === 'confined_mander') {
    brittlenessLabelFa = `شکل‌پذیری بالا در اثر محصورشدگی خاموت (افزایش مقاومت ${(confinementGainRatio * 100 - 100).toFixed(0)}٪)`;
    brittlenessLabelEn = `High Ductility via Transverse Confinement (+${(confinementGainRatio * 100 - 100).toFixed(0)}% strength gain)`;
  } else if (fc_MPa >= 60) {
    brittlenessLabelFa = 'شاخه صعودی خطی‌تر اما شاخه نزولی بسیار تند و ترد (HSC — نیاز جدی به محصورشدگی)';
    brittlenessLabelEn = 'Linear Ascending Branch with Steep Brittle Post-Peak Drop (HSC — Confinement Critical)';
    warningsFa.push(
      `در بتن پرمقاومت (f'c = ${fc_MPa} MPa) شاخه نزولی بسیار تند و انفجاری است؛ بدون خاموت محصورکننده کافی، شکست ترد رخ می‌دهد.`
    );
    warningsEn.push(
      `High-strength concrete (f'c = ${fc_MPa} MPa) exhibits a steep, brittle post-peak drop; adequate transverse confinement is critical.`
    );
  }

  if (unitWeight_kg_m3 < 1900) {
    warningsFa.push(
      `وزن مخصوص ${unitWeight_kg_m3} kg/m³ (بتن سبک‌دانه) مدول الاستیسیته Ec را به‌شدت کاهش می‌دهد (${ecAciDensity_MPa.toFixed(0)} در برابر ${ecNormalWeight_MPa.toFixed(0)} MPa برای وزن معمولی).`
    );
    warningsEn.push(
      `Lightweight unit weight (${unitWeight_kg_m3} kg/m³) substantially reduces E_c (${ecAciDensity_MPa.toFixed(0)} vs. ${ecNormalWeight_MPa.toFixed(0)} MPa for normal-weight concrete).`
    );
  }

  warningsFa.push(
    'مدل تحلیلی آموزشی: شاخه نزولی واقعی بتن در آزمایشگاه به سختی قاب جک فشاری، کنترل کرنش و اندازه نمونه وابسته است.'
  );
  warningsEn.push(
    'Educational constitutive model: actual post-peak softening in physical tests depends on testing frame stiffness, strain-rate control, and specimen size.'
  );

  const microcrackingStages = [
    {
      stage: 1,
      rangePct: '0 – 30% f\'c',
      titleFa: 'مرحله ۱ · رفتار تقریباً خطی الاستیک',
      titleEn: 'Stage I · Nearly Linear-Elastic Behavior',
      descFa: 'ریزترک‌های اولیه در ناحیه انتقال ITZ پایدارند و رشد نمی‌کنند؛ منحنی تقریباً خطی است.',
      descEn: 'Pre-existing ITZ microcracks remain stable without propagation; response is nearly linear.',
    },
    {
      stage: 2,
      rangePct: '30 – 50% f\'c',
      titleFa: 'مرحله ۲ · رشد پایدار ریزترک‌های چسبندگی در ITZ',
      titleEn: 'Stage II · Stable ITZ Bond Microcracking',
      descFa: 'ریزترک‌ها در مرز سنگدانه–خمیر (ITZ) آغاز و گسترش می‌یابند اما در خمیر اصلی متوقف می‌شوند (آغاز خمیدگی منحنی).',
      descEn: 'Bond cracks initiate and extend along the aggregate-paste ITZ without entering bulk mortar (onset of nonlinearity).',
    },
    {
      stage: 3,
      rangePct: '50 – 75% f\'c',
      titleFa: 'مرحله ۳ · پل‌زدن ترک‌ها درون خمیر (ماتریس)',
      titleEn: 'Stage III · Matrix Crack Bridging',
      descFa: 'ترک‌های ITZ از طریق خمیر سیمان به هم متصل می‌شوند؛ نسبت پواسون ظاهری بالا می‌رود و خزش/خستگی تشدید می‌شود.',
      descEn: 'ITZ cracks bridge through the mortar matrix; apparent Poisson ratio rises and sustained loads risk long-term failure.',
    },
    {
      stage: 4,
      rangePct: '75 – 100%+ f\'c',
      titleFa: 'مرحله ۴ · ناپایداری، اتساع حجمی و نرم‌شوندگی پس‌ازاوج',
      titleEn: 'Stage IV · Unstable Cracking, Dilation & Post-Peak Softening',
      descFa: 'ترک‌های پیوسته باعث افزایش حجم ظاهری (Dilation) و رسیدن به اوج تنش و سپس افت باربری می‌شوند.',
      descEn: 'Continuous crack networks cause volumetric dilation, peak stress attainment, and post-peak softening.',
    },
  ];

  return {
    ok: true,
    peakStress_MPa,
    peakStrain,
    ultimateStrain,
    ecAciDensity_MPa,
    ecNormalWeight_MPa,
    ecEffective_MPa,
    eSecantPeak_MPa: peakStress_MPa / peakStrain,
    popovicsN,
    toughness_kJ_m3,
    confinementGainRatio,
    ductilityRatio,
    brittlenessLabelFa,
    brittlenessLabelEn,
    curvePoints,
    unconfinedBaselinePoints,
    microcrackingStages,
    warningsFa,
    warningsEn,
  };
}

// --- Engine 9 (CT-10 / CT-11): ACI 209R Conceptual Shrinkage & Creep + Core/NDT Diagnostic ---

export interface ShrinkageCreepNdtInput {
  /** Concrete cylinder strength f'c (MPa) */
  fc_MPa: number;
  /** Sustained service compressive stress ratio sigma_0 / f'c (0.10..0.50) */
  sustainedStressRatio: number;
  /** Ambient relative humidity (%) (30..95) */
  relativeHumidity_pct: number;
  /** Concrete age at first loading t_0 (days) (3..180) */
  ageAtLoading_days: number;
  /** Elapsed time under load / drying t (days) (1..3650) */
  duration_days: number;
  /** Member Volume-to-Surface ratio V/S (mm) (25..250) */
  volumeSurfaceRatio_mm: number;
  /** Schmidt Rebound Hammer reading R (ASTM C805, 18..55) */
  reboundNumber_R: number;
  /** Ultrasonic Pulse Velocity UPV (ASTM C597, km/s, 2.2..5.2) */
  upv_km_s: number;
  /** Three drilled core corrected compressive strengths (ASTM C42, MPa) */
  coreStrengths_MPa: [number, number, number];
  /** Whether concrete surface is carbonated/aged (> 3 months dry) — warns on Schmidt inflation */
  surfaceCarbonated?: boolean;
}

export interface TimeDeformationPoint {
  day: number;
  shrinkage_microstrain: number;
  creepCoeff: number;
  totalStrain_microstrain: number;
}

export interface ShrinkageCreepNdtResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  // Time-dependent ACI 209R conceptual outputs
  ec_MPa: number;
  sustainedStress_MPa: number;
  elasticStrain_microstrain: number;
  dryingShrinkage_microstrain: number;
  ultimateShrinkage_microstrain: number;
  creepCoefficient: number;
  ultimateCreepCoefficient: number;
  creepStrain_microstrain: number;
  totalStrain_microstrain: number;
  longTermMultiplier: number;
  timeSeries: TimeDeformationPoint[];
  // NDT & Core Diagnostic outputs
  upvQualityFa: string;
  upvQualityEn: string;
  upvRisk: RiskLevelId;
  reboundUncalibratedTrend_MPa: number;
  coreMean_MPa: number;
  coreMin_MPa: number;
  coreThreshold85_MPa: number;
  coreThreshold75_MPa: number;
  corePassesAvg85: boolean;
  corePassesMin75: boolean;
  coresAdequateAci318: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeShrinkageCreepAndNdt(
  input: ShrinkageCreepNdtInput
): ShrinkageCreepNdtResult {
  const {
    fc_MPa,
    sustainedStressRatio,
    relativeHumidity_pct,
    ageAtLoading_days,
    duration_days,
    volumeSurfaceRatio_mm,
    reboundNumber_R,
    upv_km_s,
    coreStrengths_MPa,
    surfaceCarbonated = false,
  } = input;

  if (
    !Number.isFinite(fc_MPa) ||
    fc_MPa < 15 ||
    fc_MPa > 100 ||
    !Number.isFinite(sustainedStressRatio) ||
    sustainedStressRatio < 0.05 ||
    sustainedStressRatio > 0.65 ||
    !Number.isFinite(relativeHumidity_pct) ||
    relativeHumidity_pct < 20 ||
    relativeHumidity_pct > 98 ||
    !Number.isFinite(ageAtLoading_days) ||
    ageAtLoading_days < 1 ||
    ageAtLoading_days > 365 ||
    !Number.isFinite(duration_days) ||
    duration_days < 1 ||
    duration_days > 7300 ||
    !Number.isFinite(volumeSurfaceRatio_mm) ||
    volumeSurfaceRatio_mm < 20 ||
    volumeSurfaceRatio_mm > 500 ||
    !Number.isFinite(reboundNumber_R) ||
    reboundNumber_R < 15 ||
    reboundNumber_R > 60 ||
    !Number.isFinite(upv_km_s) ||
    upv_km_s < 1.5 ||
    upv_km_s > 5.5 ||
    coreStrengths_MPa.some((c) => !Number.isFinite(c) || c <= 0 || c > 150)
  ) {
    return {
      ok: false,
      errorFa: 'برخی ورودی‌های جمع‌شدگی/خزش یا آزمایش‌های غیرمخرب/مغزه خارج از بازه مهندسی معتبر است.',
      errorEn: 'One or more shrinkage/creep or NDT/core diagnostic inputs are out of valid engineering range.',
      ec_MPa: 0,
      sustainedStress_MPa: 0,
      elasticStrain_microstrain: 0,
      dryingShrinkage_microstrain: 0,
      ultimateShrinkage_microstrain: 0,
      creepCoefficient: 0,
      ultimateCreepCoefficient: 0,
      creepStrain_microstrain: 0,
      totalStrain_microstrain: 0,
      longTermMultiplier: 1,
      timeSeries: [],
      upvQualityFa: '',
      upvQualityEn: '',
      upvRisk: 'high',
      reboundUncalibratedTrend_MPa: 0,
      coreMean_MPa: 0,
      coreMin_MPa: 0,
      coreThreshold85_MPa: 0,
      coreThreshold75_MPa: 0,
      corePassesAvg85: false,
      corePassesMin75: false,
      coresAdequateAci318: false,
      warningsFa: [],
      warningsEn: [],
    };
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  const ec_MPa = 4700 * Math.sqrt(fc_MPa);
  const sustainedStress_MPa = sustainedStressRatio * fc_MPa;
  const elasticStrain_microstrain = (sustainedStress_MPa / ec_MPa) * 1e6;

  // ACI 209R-92 educational drying shrinkage factors
  const rh = relativeHumidity_pct;
  const gammaShRh =
    rh <= 40
      ? 1.4 - 0.0102 * 40
      : rh <= 80
      ? 1.4 - 0.0102 * rh
      : Math.max(0.12, 3.0 - 0.03 * rh);
  const gammaShVs = 1.2 * Math.exp(-0.00472 * volumeSurfaceRatio_mm);
  const ultimateShrinkage_microstrain = 780 * gammaShRh * gammaShVs;

  // ACI 209R-92 educational creep factors
  const gammaCLa = 1.25 * Math.pow(ageAtLoading_days, -0.118);
  const gammaCRh = Math.max(0.55, 1.27 - 0.0067 * Math.max(40, rh));
  const gammaCVs = (2 / 3) * (1 + 1.13 * Math.exp(-0.0213 * volumeSurfaceRatio_mm));
  const ultimateCreepCoefficient = 2.35 * gammaCLa * gammaCRh * gammaCVs;

  const evalSh = (t: number) => (t / (35 + t)) * ultimateShrinkage_microstrain;
  const evalPhi = (t: number) =>
    (Math.pow(t, 0.6) / (10 + Math.pow(t, 0.6))) * ultimateCreepCoefficient;

  const dryingShrinkage_microstrain = evalSh(duration_days);
  const creepCoefficient = evalPhi(duration_days);
  const creepStrain_microstrain = creepCoefficient * elasticStrain_microstrain;
  const totalStrain_microstrain =
    elasticStrain_microstrain + creepStrain_microstrain + dryingShrinkage_microstrain;
  const longTermMultiplier = totalStrain_microstrain / Math.max(1, elasticStrain_microstrain);

  const sampleDays = [1, 7, 14, 28, 60, 90, 180, 365, 730, 1825, 3650];
  const timeSeries: TimeDeformationPoint[] = sampleDays.map((day) => {
    const sh = evalSh(day);
    const phi = evalPhi(day);
    const tot = elasticStrain_microstrain * (1 + phi) + sh;
    return {
      day,
      shrinkage_microstrain: Number(sh.toFixed(1)),
      creepCoeff: Number(phi.toFixed(3)),
      totalStrain_microstrain: Number(tot.toFixed(1)),
    };
  });

  if (sustainedStressRatio > 0.4) {
    warningsFa.push(
      `نسبت تنش پایدار (${(sustainedStressRatio * 100).toFixed(0)}٪ f'c) از حد خطی خزش (~۴۰٪) عبور کرده است؛ خزش غیرخطی تشدید شده و خطر ریزترک‌زایی بلندمدت وجود دارد.`
    );
    warningsEn.push(
      `Sustained stress ratio (${(sustainedStressRatio * 100).toFixed(0)}% f'c) exceeds the linear creep limit (~40%); nonlinear creep and microcracking accelerate.`
    );
  }

  if (rh < 45) {
    warningsFa.push(
      `رطوبت نسبی پایین (${rh}٪ — اقلیم خشک) جمع‌شدگی خشک‌شدن و خزش را به‌شدت افزایش می‌دهد؛ عمل‌آوری طولانی و کنترل درزهای انقباضی ضروری است.`
    );
    warningsEn.push(
      `Low ambient relative humidity (${rh}%) strongly amplifies drying shrinkage and creep; extended curing and contraction joints are critical.`
    );
  }

  // UPV qualitative integrity classification (ASTM C597 educational bands)
  let upvQualityFa = 'عالی — بتن بسیار متراکم و یکنواخت (> 4.5 km/s)';
  let upvQualityEn = 'Excellent — Very dense, uniform concrete (> 4.5 km/s)';
  let upvRisk: RiskLevelId = 'low';
  if (upv_km_s < 3.0) {
    upvQualityFa = 'ضعیف — احتمال تخلخل شدید، کرموشدگی یا ترک داخلی (< 3.0 km/s)';
    upvQualityEn = 'Poor — Likely severe voids, honeycombing, or internal cracking (< 3.0 km/s)';
    upvRisk = 'high';
  } else if (upv_km_s < 3.5) {
    upvQualityFa = 'مشکوک / متوسط — نیازمند بررسی تکمیلی و مغزه‌گیری (3.0–3.5 km/s)';
    upvQualityEn = 'Doubtful / Medium — Warrants follow-up inspection & coring (3.0–3.5 km/s)';
    upvRisk = 'moderate';
  } else if (upv_km_s <= 4.5) {
    upvQualityFa = 'خوب — بتن سازه‌ای سالم و یکنواخت (3.5–4.5 km/s)';
    upvQualityEn = 'Good — Sound, uniform structural concrete (3.5–4.5 km/s)';
    upvRisk = 'low';
  }

  // Educational uncalibrated Type-N rebound trend (explicitly NOT a code strength test)
  const reboundUncalibratedTrend_MPa = Math.max(
    8,
    0.024 * reboundNumber_R * reboundNumber_R + 0.35 * reboundNumber_R - 8
  );

  if (surfaceCarbonated) {
    warningsFa.push(
      'هشدار کربناته‌شدن سطحی: لایه سطحی کربناته سخت‌تر از مغز بتن است و عدد چکش اشمیت (ASTM C805) را می‌تواند ۲۰ تا ۵۰٪ بیش‌ازواقع نشان دهد!'
    );
    warningsEn.push(
      'Surface carbonation warning: Carbonated surface skin is harder than interior concrete and can inflate ASTM C805 rebound hammer estimates by 20–50%!'
    );
  }

  // Core acceptance criteria (ACI 318 conceptual educational rule: mean >= 0.85 f'c and no single core < 0.75 f'c)
  const coreMean_MPa =
    (coreStrengths_MPa[0] + coreStrengths_MPa[1] + coreStrengths_MPa[2]) / 3;
  const coreMin_MPa = Math.min(...coreStrengths_MPa);
  const coreThreshold85_MPa = 0.85 * fc_MPa;
  const coreThreshold75_MPa = 0.75 * fc_MPa;
  const corePassesAvg85 = coreMean_MPa >= coreThreshold85_MPa;
  const corePassesMin75 = coreMin_MPa >= coreThreshold75_MPa;
  const coresAdequateAci318 = corePassesAvg85 && corePassesMin75;

  if (!coresAdequateAci318) {
    warningsFa.push(
      `مغزه‌ها معیار پذیرش ساختاری ACI 318 (میانگین ≥ ${coreThreshold85_MPa.toFixed(1)} و حداقل تک‌مغزه ≥ ${coreThreshold75_MPa.toFixed(1)} MPa) را برآورده نکردند؛ بازتحلیل سازه‌ای یا بارگذاری آزمایشی لازم است.`
    );
    warningsEn.push(
      `Cores do NOT satisfy ACI 318 structural adequacy (mean ≥ ${coreThreshold85_MPa.toFixed(1)} MPa and every core ≥ ${coreThreshold75_MPa.toFixed(1)} MPa); structural re-evaluation or load testing is required.`
    );
  }

  warningsFa.push(
    'قاعده قطعی آزمایشگاه: روش‌های غیرمخرب (چکش اشمیت و پالس فراصوت) صرفاً برای ارزیابی یکنواختی و تخمین تقریبی پس از کالیبراسیون محلی کاربرد دارند و هرگز جایگزین قطعی آزمایش استوانه یا مغزه‌گیری ASTM C42 نیستند.'
  );
  warningsEn.push(
    'Laboratory rule: NDT methods (Rebound Hammer & UPV) assess uniformity and provide approximate estimates only after project-specific calibration—they NEVER replace ASTM C39 cylinders or ASTM C42 cores for code acceptance.'
  );

  return {
    ok: true,
    ec_MPa,
    sustainedStress_MPa,
    elasticStrain_microstrain,
    dryingShrinkage_microstrain,
    ultimateShrinkage_microstrain,
    creepCoefficient,
    ultimateCreepCoefficient,
    creepStrain_microstrain,
    totalStrain_microstrain,
    longTermMultiplier,
    timeSeries,
    upvQualityFa,
    upvQualityEn,
    upvRisk,
    reboundUncalibratedTrend_MPa,
    coreMean_MPa,
    coreMin_MPa,
    coreThreshold85_MPa,
    coreThreshold75_MPa,
    corePassesAvg85,
    corePassesMin75,
    coresAdequateAci318,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// PHASE 6 — EXECUTION, HOT/COLD WEATHER, CURING MATURITY (LAB 7) & QC (LAB 10)
// ============================================================================

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface WeatherPlacementInput {
  concreteTemp_C: number; // 5..45 °C
  airTemp_C: number; // -15..50 °C
  relativeHumidity_pct: number; // 5..100 %
  windSpeed_kmh: number; // 0..60 km/h
  transitTime_min: number; // 10..180 min
  memberMinDim_mm: number; // 100..2000 mm (for ACI 306R minimum temp table)
  mixCement_kg_m3?: number; // optional thermal balance inputs
  mixAgg_kg_m3?: number;
  mixWater_kg_m3?: number;
}

export interface WeatherPlacementResult {
  ok: boolean;
  evaporationRate_kg_m2_h: number;
  evaporationRisk: 'low' | 'caution' | 'high_plastic_shrinkage';
  weatherRegime: 'cold_weather' | 'normal' | 'hot_weather';
  aci306MinConcreteTemp_C: number;
  meetsColdMinTemp: boolean;
  exceedsHotLimit32C: boolean;
  exceedsTransit90Min: boolean;
  iceMassFor5CDrop_kg_m3: number;
  recommendationsFa: string[];
  recommendationsEn: string[];
  warningsFa: string[];
  warningsEn: string[];
}

/**
 * CT-12 Engine: Hot & Cold Weather Concreting (ACI 305R / ACI 306R / ASTM C94)
 * Uses Uno (1998) SI analytical approximation of the ACI 305R Menzel evaporation nomograph:
 *   E = 5 * [(T_c + 18)^2.5 - r*(T_a + 18)^2.5] * (V + 4) * 1e-6   [kg / (m^2 · h)]
 */
export function analyzeHotColdWeatherPlacement(
  input: WeatherPlacementInput
): WeatherPlacementResult {
  const Tc = clamp(Number.isFinite(input.concreteTemp_C) ? input.concreteTemp_C : 26, 2, 48);
  const Ta = clamp(Number.isFinite(input.airTemp_C) ? input.airTemp_C : 34, -20, 52);
  const rhPct = clamp(Number.isFinite(input.relativeHumidity_pct) ? input.relativeHumidity_pct : 30, 5, 100);
  const windKmh = clamp(Number.isFinite(input.windSpeed_kmh) ? input.windSpeed_kmh : 18, 0, 70);
  const transitMin = clamp(Number.isFinite(input.transitTime_min) ? input.transitTime_min : 60, 5, 240);
  const minDim = clamp(Number.isFinite(input.memberMinDim_mm) ? input.memberMinDim_mm : 350, 80, 2500);

  const r = rhPct / 100;
  // Uno (1998) SI equation for ACI 305R evaporation rate (kg/m^2/h)
  const termC = Math.pow(Math.max(0, Tc + 18), 2.5);
  const termA = Math.pow(Math.max(0, Ta + 18), 2.5);
  const rawEvap = 5 * (termC - r * termA) * (windKmh + 4) * 1e-6;
  const evaporationRate_kg_m2_h = Math.max(0, rawEvap);

  const evaporationRisk: WeatherPlacementResult['evaporationRisk'] =
    evaporationRate_kg_m2_h >= 1.0
      ? 'high_plastic_shrinkage'
      : evaporationRate_kg_m2_h >= 0.5
        ? 'caution'
        : 'low';

  const weatherRegime: WeatherPlacementResult['weatherRegime'] =
    Ta <= 5
      ? 'cold_weather'
      : Ta >= 32 || Tc >= 32 || evaporationRate_kg_m2_h >= 1.0
        ? 'hot_weather'
        : 'normal';

  // ACI 306R minimum placement concrete temperature by smallest member dimension
  const aci306MinConcreteTemp_C =
    minDim < 300 ? 13 : minDim < 900 ? 10 : minDim <= 1800 ? 7 : 5;
  const meetsColdMinTemp = Ta > 5 ? true : Tc >= aci306MinConcreteTemp_C;
  const exceedsHotLimit32C = Tc > 32;
  const exceedsTransit90Min = transitMin > 90;

  // ACI 305R thermal energy balance: ice needed to drop mix temperature by 5°C
  // Denominator heat capacity of 1 m^3 concrete ~ 0.22*(M_a + M_c) + M_w (kcal/°C)
  const mC = clamp(input.mixCement_kg_m3 ?? 360, 220, 600);
  const mA = clamp(input.mixAgg_kg_m3 ?? 1820, 1200, 2100);
  const mW = clamp(input.mixWater_kg_m3 ?? 175, 110, 240);
  const heatCap_kcal_C = 0.22 * (mA + mC) + mW;
  // Each 1 kg of shaved ice replacing 1 kg of water absorbs latent heat (~79.6 kcal/kg) + sensible heat (~Tc kcal/kg)
  const coolingPerKgIce_kcal = 79.6 + Math.max(10, Tc);
  const iceMassFor5CDrop_kg_m3 = (5 * heatCap_kcal_C) / coolingPerKgIce_kcal;

  const recommendationsFa: string[] = [];
  const recommendationsEn: string[] = [];
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (evaporationRisk === 'high_plastic_shrinkage') {
    warningsFa.push(
      `نرخ تبخیر سطحی (${evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h) از آستانه بحرانی ۱.۰ عبور کرده است؛ ریسک بسیار بالای ترک‌خوردگی جمع‌شدگی پلاستیک!`
    );
    warningsEn.push(
      `Surface evaporation rate (${evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h) exceeds the 1.0 kg/m²/h critical threshold—high plastic shrinkage cracking risk!`
    );
    recommendationsFa.push(
      'نصب بادشکن، مه‌پاشی هوای بالای سطح (Fogging)، استفاده از ترکیب تبخیرشکن (Evaporation Retarder) و شروع فوری عمل‌آوری مرطوب پس از پرداخت.'
    );
    recommendationsEn.push(
      'Deploy windbreaks, fog-spray the air above the slab, apply an evaporation retarder, and initiate immediate moist curing after finishing.'
    );
  } else if (evaporationRisk === 'caution') {
    warningsFa.push(
      `نرخ تبخیر (${evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h) در محدوده احتیاط (۰.۵ تا ۱.۰) است؛ برای بتن‌های کم‌آب‌انداختگی (دوده سیلیسی یا w/cm پایین) ریسک ترک پلاستیک فعال است.`
    );
    warningsEn.push(
      `Evaporation rate (${evaporationRate_kg_m2_h.toFixed(2)} kg/m²/h) is in the caution band (0.5–1.0); low-bleed mixes (silica fume / low w/cm) may already crack.`
    );
  } else {
    recommendationsFa.push('نرخ تبخیر سطحی در محدوده کم (< 0.50 kg/m²/h) است؛ با این حال شروع به‌موقع عمل‌آوری الزامی است.');
    recommendationsEn.push('Surface evaporation is low (< 0.50 kg/m²/h); timely curing remains mandatory.');
  }

  if (exceedsHotLimit32C) {
    warningsFa.push(
      `دمای بتن تازه (${Tc.toFixed(1)}°C) بالاتر از حد رایج ۳۲°C است؛ خطر گیرش کاذب/سریع، افت شدید اسلامپ و افت مقاومت ۲۸روزه وجود دارد.`
    );
    warningsEn.push(
      `Fresh concrete temperature (${Tc.toFixed(1)}°C) exceeds the common 32°C cap, risking rapid slump loss, flash/early stiffening, and lower 28-day strength.`
    );
    recommendationsFa.push(
      `خنک‌سازی سنگ‌دانه‌ها در سایه، جایگزینی بخشی از آب اختلاط با یخ پولکی (حدود ${iceMassFor5CDrop_kg_m3.toFixed(1)} kg/m³ به ازای هر ۵°C کاهش دما) و بتن‌ریزی شبانه.`
    );
    recommendationsEn.push(
      `Shade/sprinkle aggregates, replace part of mixing water with shaved ice (~${iceMassFor5CDrop_kg_m3.toFixed(1)} kg/m³ per 5°C cooling), and schedule night pours.`
    );
  }

  if (weatherRegime === 'cold_weather') {
    if (!meetsColdMinTemp) {
      warningsFa.push(
        `هشدار هوای سرد (ACI 306R): برای عضو با حداقل بُعد ${minDim} mm، دمای بتن تازه باید دست‌کم ${aci306MinConcreteTemp_C}°C باشد (دمای فعلی ${Tc.toFixed(1)}°C کمتر است).`
      );
      warningsEn.push(
        `Cold-weather alert (ACI 306R): For ${minDim} mm minimum dimension, fresh concrete temperature must be at least ${aci306MinConcreteTemp_C}°C (currently ${Tc.toFixed(1)}°C).`
      );
    }
    recommendationsFa.push(
      'محافظت از بتن تازه در برابر یخ‌زدگی تا کسب حداقل مقاومت اولیه ۳.۵ MPa (500 psi)؛ پوشاندن با پتوی عایق، گرمایش آب اختلاط و پرهیز از ریختن روی خاک یا قالب یخ‌زده.'
    );
    recommendationsEn.push(
      'Protect fresh concrete from freezing until it reaches at least 3.5 MPa (500 psi) compressive strength using insulated blankets, heated mixing water, and frost-free forms.'
    );
  }

  if (exceedsTransit90Min) {
    warningsFa.push(
      `مدت حمل و انتظار (${transitMin} دقیقه) از مرز استاندارد ۹۰ دقیقه (ASTM C94) عبور کرده است؛ احتمال درز سرد و افت کارایی شدید (هرگز آب آزاد اضافه نکنید!).`
    );
    warningsEn.push(
      `Elapsed transit time (${transitMin} min) exceeds the ASTM C94 90-minute benchmark; severe slump loss and cold-joint risk (never retemper with unauthorized water!).`
    );
  }

  return {
    ok: true,
    evaporationRate_kg_m2_h,
    evaporationRisk,
    weatherRegime,
    aci306MinConcreteTemp_C,
    meetsColdMinTemp,
    exceedsHotLimit32C,
    exceedsTransit90Min,
    iceMassFor5CDrop_kg_m3,
    recommendationsFa,
    recommendationsEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 7 (ct_lab_curing) — CURING REGIMES, TEMPERATURE & NURSE-SAUL MATURITY
// ============================================================================

export type CuringRegimeId =
  | 'continuous_moist'
  | 'moist_7d'
  | 'moist_3d'
  | 'air_dry'
  | 'steam_precast';

export type MaturityCementType = 'type_I' | 'type_III' | 'scm_pozzolan';

export interface CuringMaturityInput {
  fc28Ref_MPa: number; // 15..80 MPa (standard 20°C moist-cured 28d strength)
  curingTemp_C: number; // -5..85 °C
  curingRegime: CuringRegimeId;
  ageDays: number; // 0.5..90 days
  datumTemp_C?: number; // Nurse-Saul datum T0 (default -10 °C per ASTM C1074)
  cementType?: MaturityCementType;
}

export interface CuringAgePoint {
  ageDays: number;
  continuousMoistPct: number;
  moist7dPct: number;
  moist3dPct: number;
  airDryPct: number;
  activeRegimePct: number;
}

export interface CuringMaturityResult {
  ok: boolean;
  datumTemp_C: number;
  maturityIndex_C_hr: number;
  equivalentAge20C_days: number;
  estimatedStrength_MPa: number;
  strengthPctOf28d: number;
  earlyFreezeSafe35MPa: boolean;
  soffitStripping70PctReady: boolean;
  freezeRiskFlag: boolean;
  defRiskFlag: boolean;
  crossoverPenaltyFlag: boolean;
  comparisonCurves: CuringAgePoint[];
  warningsFa: string[];
  warningsEn: string[];
}

function evalConceptualMaturityPct(
  ageDays: number,
  curingTemp_C: number,
  datumTemp_C: number,
  regime: CuringRegimeId,
  cementType: MaturityCementType
): { maturity_C_hr: number; pctOf28dRef: number } {
  // Reference 28d Nurse-Saul maturity at 20°C
  const mRef28 = (20 - datumTemp_C) * 24 * 28; // 20,160 °C·hr for T0 = -10°C
  // Rate constant k_m (per °C·hr) calibrated so S(M)/S(M_28) matches classic Portland cement age curves
  const kRate =
    cementType === 'type_III' ? 0.00055 : cementType === 'scm_pozzolan' ? 0.00018 : 0.00028;

  const effTemp = regime === 'steam_precast' ? Math.max(curingTemp_C, 55) : curingTemp_C;
  // For steam_precast: first 18h (0.75 d) at elevated steam temp, remaining days at 20°C ambient
  let maturity_C_hr: number;
  if (regime === 'steam_precast') {
    const steamHrs = Math.min(ageDays * 24, 18);
    const postHrs = Math.max(0, ageDays * 24 - 18);
    maturity_C_hr =
      Math.max(0, effTemp - datumTemp_C) * steamHrs +
      Math.max(0, 20 - datumTemp_C) * postHrs;
  } else {
    maturity_C_hr = Math.max(0, curingTemp_C - datumTemp_C) * ageDays * 24;
  }

  // Hyperbolic ASTM C1074 shape normalized to 100% at M = mRef28
  const rawHyper = (m: number) => (kRate * m) / (1 + kRate * m);
  const normAt28 = rawHyper(mRef28);
  const basePct = (rawHyper(maturity_C_hr) / normAt28) * 100;

  // Moisture-cessation factor (classic Gonnerman / Kosmatka curing duration trends)
  let moistureFactor = 1.0;
  if (regime === 'moist_7d' && ageDays > 7) {
    // Hydration slows significantly after 7d drying; retains ~89-92% of 28d ref
    const moistAt7 = (rawHyper(Math.max(0, curingTemp_C - datumTemp_C) * 7 * 24) / normAt28) * 100;
    const extra = Math.max(0, basePct - moistAt7) * 0.42;
    return { maturity_C_hr, pctOf28dRef: moistAt7 + extra };
  }
  if (regime === 'moist_3d' && ageDays > 3) {
    const moistAt3 = (rawHyper(Math.max(0, curingTemp_C - datumTemp_C) * 3 * 24) / normAt28) * 100;
    const extra = Math.max(0, basePct - moistAt3) * 0.28;
    return { maturity_C_hr, pctOf28dRef: moistAt3 + extra };
  }
  if (regime === 'air_dry') {
    // Uncured air-dry concrete stalls severely (~52-60% of 28d continuous moist strength)
    const dryCap = 58;
    moistureFactor = 0.56;
    return { maturity_C_hr, pctOf28dRef: Math.min(dryCap, basePct * moistureFactor) };
  }

  // High-temperature crossover penalty (> 40°C early curing coarsens C-S-H pore structure long-term)
  let crossoverFactor = 1.0;
  if (effTemp > 40 && ageDays >= 7) {
    const excessT = Math.min(45, effTemp - 40);
    crossoverFactor = 1 - excessT * 0.0032; // up to ~14% long-term penalty at 85°C
  }
  // Severe freezing damage if curingTemp <= 0°C
  if (curingTemp_C <= 0 && regime !== 'steam_precast') {
    crossoverFactor *= 0.45;
  }

  return {
    maturity_C_hr,
    pctOf28dRef: Math.max(0, basePct * moistureFactor * crossoverFactor),
  };
}

/**
 * Lab 7 Engine (`ct_lab_curing`): Curing Regimes, Temperature & Nurse-Saul Maturity (ASTM C1074 / ACI 308R)
 */
export function analyzeCuringAndMaturityLab7(
  input: CuringMaturityInput
): CuringMaturityResult {
  const fc28 = clamp(Number.isFinite(input.fc28Ref_MPa) ? input.fc28Ref_MPa : 32, 15, 80);
  const tempC = clamp(Number.isFinite(input.curingTemp_C) ? input.curingTemp_C : 20, -5, 85);
  const ageDays = clamp(Number.isFinite(input.ageDays) ? input.ageDays : 7, 0.5, 90);
  const datumTemp_C = clamp(Number.isFinite(input.datumTemp_C ?? -10) ? (input.datumTemp_C ?? -10) : -10, -15, 0);
  const cementType: MaturityCementType = input.cementType ?? 'type_I';
  const regime = input.curingRegime;

  const activeEval = evalConceptualMaturityPct(ageDays, tempC, datumTemp_C, regime, cementType);
  const maturityIndex_C_hr = activeEval.maturity_C_hr;
  const equivalentAge20C_days = maturityIndex_C_hr / ((20 - datumTemp_C) * 24);
  const strengthPctOf28d = activeEval.pctOf28dRef;
  const estimatedStrength_MPa = (fc28 * strengthPctOf28d) / 100;

  const earlyFreezeSafe35MPa = estimatedStrength_MPa >= 3.5;
  const soffitStripping70PctReady = strengthPctOf28d >= 70;
  const freezeRiskFlag = tempC <= 0 && regime !== 'steam_precast';
  const effTemp = regime === 'steam_precast' ? Math.max(tempC, 55) : tempC;
  const defRiskFlag = effTemp > 70;
  const crossoverPenaltyFlag = effTemp > 40;

  const ageGrid = [1, 3, 7, 14, 28, 56, 90];
  const comparisonCurves: CuringAgePoint[] = ageGrid.map((d) => ({
    ageDays: d,
    continuousMoistPct: evalConceptualMaturityPct(d, 20, datumTemp_C, 'continuous_moist', cementType).pctOf28dRef,
    moist7dPct: evalConceptualMaturityPct(d, 20, datumTemp_C, 'moist_7d', cementType).pctOf28dRef,
    moist3dPct: evalConceptualMaturityPct(d, 20, datumTemp_C, 'moist_3d', cementType).pctOf28dRef,
    airDryPct: evalConceptualMaturityPct(d, 20, datumTemp_C, 'air_dry', cementType).pctOf28dRef,
    activeRegimePct: evalConceptualMaturityPct(d, tempC, datumTemp_C, regime, cementType).pctOf28dRef,
  }));

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (freezeRiskFlag) {
    warningsFa.push(
      'خطر بحرانی یخ‌زدگی اولیه! یخ‌زدن آب مویین پیش از رسیدن مقاومت به ۳.۵ MPa می‌تواند تا ۵۰٪ مقاومت نهایی بتن را به‌طور برگشت‌ناپذیر نابود کند.'
    );
    warningsEn.push(
      'Critical early-freezing hazard! Freezing before reaching 3.5 MPa can permanently destroy up to 50% of ultimate strength.'
    );
  }
  if (defRiskFlag) {
    warningsFa.push(
      `هشدار تشکیل اترینگایت تأخیری (DEF): دمای عمل‌آوری (${effTemp.toFixed(0)}°C) از سقف ایمنی ۷۰°C فراتر رفته است؛ در بتن‌های در معرض رطوبت باعث انبساط و ترک‌خوردگی دیررس می‌شود.`
    );
    warningsEn.push(
      `Delayed Ettringite Formation (DEF) risk: Curing temperature (${effTemp.toFixed(0)}°C) exceeds the 70°C safety cap, risking destructive late expansion in moist service.`
    );
  } else if (crossoverPenaltyFlag) {
    warningsFa.push(
      'اثر متقاطع دما (Crossover Effect): دمای بالای اولیه (> ۴۰°C) رشد مقاومت ۱ تا ۳ روزه را سریع می‌کند اما تخلخل C–S–H را درشت‌تر کرده و مقاومت نهایی ۲۸ تا ۹۰ روزه را اندکی کاهش می‌دهد.'
    );
    warningsEn.push(
      'Temperature crossover effect: Elevated early curing (> 40°C) speeds 1–3 day strength but coarsens C–S–H porosity, slightly lowering long-term 28–90 day strength.'
    );
  }
  if (regime === 'air_dry') {
    warningsFa.push(
      'بتن رهاشده در هوای خشک بدون عمل‌آوری مرطوب، هیدراتاسیون را متوقف کرده و ممکن است ۴۰٪ یا بیشتر از پتانسیل مقاومت ۲۸روزه خود را برای همیشه از دست بدهد!'
    );
    warningsEn.push(
      'Uncured air-dry concrete stalls hydration early and can permanently lose 40%+ of its potential 28-day strength!'
    );
  }
  warningsFa.push(
    'محدودیت ASTM C1074: منحنی بلوغ صرفاً آموزشی است؛ برای تصمیم بازکردن قالب یا انتقال پیش‌تنیدگی، کالیبراسیون اختصاصی همان طرح اختلاط و آزمون نمونه شاهد کارگاهی الزامی است.'
  );
  warningsEn.push(
    'ASTM C1074 disclaimer: Conceptual educational maturity curve; formwork stripping or prestress transfer requires mix-specific calibration and companion cylinder verification.'
  );

  return {
    ok: true,
    datumTemp_C,
    maturityIndex_C_hr,
    equivalentAge20C_days,
    estimatedStrength_MPa,
    strengthPctOf28d,
    earlyFreezeSafe35MPa,
    soffitStripping70PctReady,
    freezeRiskFlag,
    defRiskFlag,
    crossoverPenaltyFlag,
    comparisonCurves,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 10 (ct_lab_qc_aci214) — STATISTICAL QC (ACI 214R) & ACCEPTANCE (ACI 318)
// ============================================================================

export type Aci214RatingId = 'excellent' | 'very_good' | 'good' | 'fair' | 'poor';

export interface ConcreteQcInput {
  fcSpecified_MPa: number; // 15..80 MPa
  testResults_MPa: number[]; // consecutive 28-day strength test results (n >= 3)
}

export interface ConcreteQcSeriesPoint {
  testIndex: number; // 1-based
  value_MPa: number;
  avg3_MPa: number | null;
  failsAvg3: boolean;
  failsIndividual: boolean;
}

export interface ConcreteQcResult {
  ok: boolean;
  count: number;
  fcSpecified_MPa: number;
  mean_MPa: number;
  stdDev_MPa: number;
  cov_pct: number;
  minTest_MPa: number;
  maxTest_MPa: number;
  range_MPa: number;
  sampleModFactor: number; // ACI 318 modification factor for n < 30
  requiredFcr_MPa: number;
  lowIndividualThreshold_MPa: number;
  aci214Rating: Aci214RatingId;
  aci214RatingFa: string;
  aci214RatingEn: string;
  series: ConcreteQcSeriesPoint[];
  failedAvg3Count: number;
  failedIndividualCount: number;
  passesAci318Avg3: boolean;
  passesAci318Individual: boolean;
  passesAci318Overall: boolean;
  estimatedLowProbPct: number;
  warningsFa: string[];
  warningsEn: string[];
}

function approxNormalCdf(z: number): number {
  // Abramowitz & Stegun 7.1.26 erf approximation (max error < 1.5e-7)
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const poly =
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
  const erf = 1 - poly * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
}

/**
 * Lab 10 Engine (`ct_lab_qc_aci214`): Statistical Concrete QC (ACI 214R) & Acceptance (ACI 318)
 */
export function analyzeConcreteQcAci214Lab10(input: ConcreteQcInput): ConcreteQcResult {
  const fc = clamp(Number.isFinite(input.fcSpecified_MPa) ? input.fcSpecified_MPa : 30, 15, 80);
  const clean = (input.testResults_MPa || [])
    .filter((v) => Number.isFinite(v) && v > 2 && v < 150)
    .slice(0, 60);

  const values = clean.length >= 3 ? clean : [31.5, 33.0, 34.2, 32.1, 35.0, 33.4];
  const n = values.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean_MPa = sum / n;
  const sqDiffSum = values.reduce((acc, v) => acc + Math.pow(v - mean_MPa, 2), 0);
  const stdDev_MPa = Math.sqrt(sqDiffSum / (n - 1));
  const cov_pct = mean_MPa > 1e-6 ? (stdDev_MPa / mean_MPa) * 100 : 0;
  const minTest_MPa = Math.min(...values);
  const maxTest_MPa = Math.max(...values);
  const range_MPa = maxTest_MPa - minTest_MPa;

  // ACI 318 sample-size modification factor for standard deviation when n < 30
  const sampleModFactor =
    n >= 30 ? 1.0 : n >= 25 ? 1.03 : n >= 20 ? 1.08 : n >= 15 ? 1.16 : 1.25;
  const sMod = stdDev_MPa * sampleModFactor;

  const requiredFcr_MPa =
    fc <= 35
      ? Math.max(fc + 1.34 * sMod, fc + 2.33 * sMod - 3.5)
      : Math.max(fc + 1.34 * sMod, 0.9 * fc + 2.33 * sMod);

  // ACI 318 individual-test lower bound
  const lowIndividualThreshold_MPa = fc <= 35 ? fc - 3.5 : 0.9 * fc;

  // ACI 214R General Construction control standard rating
  let aci214Rating: Aci214RatingId;
  if (fc <= 35) {
    aci214Rating =
      stdDev_MPa < 2.8
        ? 'excellent'
        : stdDev_MPa < 3.4
          ? 'very_good'
          : stdDev_MPa < 4.1
            ? 'good'
            : stdDev_MPa < 4.8
              ? 'fair'
              : 'poor';
  } else {
    aci214Rating =
      cov_pct < 7.0
        ? 'excellent'
        : cov_pct < 9.0
          ? 'very_good'
          : cov_pct < 11.0
            ? 'good'
            : cov_pct < 14.0
              ? 'fair'
              : 'poor';
  }

  const ratingLabels: Record<Aci214RatingId, { fa: string; en: string }> = {
    excellent: { fa: 'عالی (Excellent)', en: 'Excellent' },
    very_good: { fa: 'بسیار خوب (Very Good)', en: 'Very Good' },
    good: { fa: 'خوب (Good)', en: 'Good' },
    fair: { fa: 'متوسط (Fair)', en: 'Fair' },
    poor: { fa: 'ضعیف — نیازمند اصلاح بچینگ (Poor)', en: 'Poor — Batching Audit Needed' },
  };

  let failedAvg3Count = 0;
  let failedIndividualCount = 0;
  const series: ConcreteQcSeriesPoint[] = values.map((v, idx) => {
    const avg3 =
      idx >= 2 ? (values[idx] + values[idx - 1] + values[idx - 2]) / 3 : null;
    const failsAvg3 = avg3 !== null && avg3 < fc - 1e-9;
    const failsIndividual = v < lowIndividualThreshold_MPa - 1e-9;
    if (failsAvg3) failedAvg3Count += 1;
    if (failsIndividual) failedIndividualCount += 1;
    return {
      testIndex: idx + 1,
      value_MPa: v,
      avg3_MPa: avg3,
      failsAvg3,
      failsIndividual,
    };
  });

  const passesAci318Avg3 = failedAvg3Count === 0;
  const passesAci318Individual = failedIndividualCount === 0;
  const passesAci318Overall = passesAci318Avg3 && passesAci318Individual;

  const estimatedLowProbPct =
    stdDev_MPa > 1e-6 ? approxNormalCdf((fc - mean_MPa) / stdDev_MPa) * 100 : mean_MPa < fc ? 100 : 0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (!passesAci318Avg3) {
    warningsFa.push(
      `عدم انطباق شرط ۱ (ACI 318): در ${failedAvg3Count} نقطه، میانگین ۳ آزمون متوالی کمتر از f'c (${fc} MPa) است؛ باید فوراً نسبت‌های طرح اختلاط برای افزایش میانگین اصلاح شود.`
    );
    warningsEn.push(
      `ACI 318 Criterion 1 FAILED: ${failedAvg3Count} running 3-test average(s) fell below f'c (${fc} MPa); immediate mix adjustment to raise mean strength is required.`
    );
  }
  if (!passesAci318Individual) {
    warningsFa.push(
      `عدم انطباق شرط ۲ (ACI 318): در ${failedIndividualCount} آزمون منفرد، مقاومت کمتر از حد پایین ${lowIndividualThreshold_MPa.toFixed(1)} MPa ثبت شده است؛ بررسی فنی سازه و در صورت لزوم مغزه‌گیری ASTM C42 الزامی است.`
    );
    warningsEn.push(
      `ACI 318 Criterion 2 FAILED: ${failedIndividualCount} individual test(s) dropped below ${lowIndividualThreshold_MPa.toFixed(1)} MPa; engineering investigation and potential ASTM C42 coring are required.`
    );
  }
  if (n < 15) {
    warningsFa.push(
      `تعداد داده‌ها (${n} آزمون) کمتر از حداقل آماری ۱۵ تا ۳۰ آزمون ACI 214 است؛ انحراف معیار برآوردی دارای عدم قطعیت نمونه کوچک بوده و با ضریب ${sampleModFactor.toFixed(2)} تعدیل شد.`
    );
    warningsEn.push(
      `Small sample size (n = ${n} < 15–30): estimated standard deviation carries statistical uncertainty and is scaled by ${sampleModFactor.toFixed(2)}.`
    );
  }
  if (mean_MPa < requiredFcr_MPa) {
    warningsFa.push(
      `میانگین تولید فعلی (${mean_MPa.toFixed(1)} MPa) کمتر از مقاومت هدف موردنیاز f'cr = ${requiredFcr_MPa.toFixed(1)} MPa است؛ یا باید پراکندگی بچینگ (s) کاهش یابد یا طرح اختلاط تقویت شود.`
    );
    warningsEn.push(
      `Current production mean (${mean_MPa.toFixed(1)} MPa) is below required target f'cr = ${requiredFcr_MPa.toFixed(1)} MPa; tighten batching variance s or raise mix strength.`
    );
  }

  return {
    ok: true,
    count: n,
    fcSpecified_MPa: fc,
    mean_MPa,
    stdDev_MPa,
    cov_pct,
    minTest_MPa,
    maxTest_MPa,
    range_MPa,
    sampleModFactor,
    requiredFcr_MPa,
    lowIndividualThreshold_MPa,
    aci214Rating,
    aci214RatingFa: ratingLabels[aci214Rating].fa,
    aci214RatingEn: ratingLabels[aci214Rating].en,
    series,
    failedAvg3Count,
    failedIndividualCount,
    passesAci318Avg3,
    passesAci318Individual,
    passesAci318Overall,
    estimatedLowProbPct,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// PHASE 7 — DURABILITY LAB 8 (ct_lab_durability), SCC LAB 9 (ct_lab_scc) &
// SPECIAL / SUSTAINABLE / MASS CONCRETE EXPLORER (CT-15 .. CT-24)
// ============================================================================

export type DurabilityBinderType =
  | 'opc'
  | 'flyash_25'
  | 'slag_35'
  | 'silica_fume_8'
  | 'lc3';

export type DurabilityExposureClass =
  | 'indoor_dry'
  | 'urban_carbonation'
  | 'marine_splash'
  | 'deicing_salts'
  | 'severe_sulfate';

export interface DurabilityServiceLifeInput {
  wcm: number; // 0.28..0.65
  binderType: DurabilityBinderType;
  cover_mm: number; // 20..100 mm
  exposureClass: DurabilityExposureClass;
  surfaceChloride_pct?: number; // % by binder mass (optional default by exposure)
  chlorideThreshold_pct?: number; // % by binder mass (default 0.40)
  targetDesignLife_yr?: number; // 20..120 yr (default 50)
}

export interface ChlorideProfilePoint {
  depth_mm: number;
  chlorideAtTarget_pct: number;
}

export interface DurabilityServiceLifeResult {
  ok: boolean;
  wcm: number;
  cover_mm: number;
  targetDesignLife_yr: number;
  surfaceChloride_pct: number;
  chlorideThreshold_pct: number;
  apparentDiffusivity_1e12_m2s: number; // D_app (x 10^-12 m^2/s)
  carbonationCoeff_mm_sqrtYr: number; // k_c (mm / sqrt(yr))
  chlorideAtCoverAtTarget_pct: number;
  carbonationDepthAtTarget_mm: number;
  chlorideInitiationTime_yr: number;
  carbonationInitiationTime_yr: number;
  governingMechanism: 'chloride' | 'carbonation' | 'sulfate_chemical' | 'benign';
  initiationTime_yr: number;
  propagationTime_yr: number;
  estimatedServiceLife_yr: number;
  meetsTargetLife: boolean;
  recommendedMinCover_mm: number;
  recommendedMaxWcm: number;
  profilePoints: ChlorideProfilePoint[];
  warningsFa: string[];
  warningsEn: string[];
}

function approxErfc(z: number): number {
  if (z <= 0) return 1.0;
  if (z > 6) return 0.0;
  // Abramowitz & Stegun 7.1.26 (max error < 1.5e-7)
  const t = 1 / (1 + 0.3275911 * z);
  const poly =
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t;
  return poly * Math.exp(-z * z);
}

function invertErfc(targetRatio: number): number {
  if (targetRatio >= 1) return 0;
  if (targetRatio <= 1e-9) return 4.5;
  let lo = 0;
  let hi = 4.5;
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    if (approxErfc(mid) > targetRatio) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

/**
 * Lab 8 Engine (`ct_lab_durability`): Chloride Diffusion (Fick's 2nd Law),
 * Carbonation Front (k * sqrt(t)), Tuutti Two-Stage Service Life & Cover Screening.
 */
export function analyzeDurabilityServiceLifeLab8(
  input: DurabilityServiceLifeInput
): DurabilityServiceLifeResult {
  const wcm = clamp(Number.isFinite(input.wcm) ? input.wcm : 0.45, 0.28, 0.65);
  const cover_mm = clamp(Number.isFinite(input.cover_mm) ? input.cover_mm : 50, 20, 100);
  const targetDesignLife_yr = clamp(
    Number.isFinite(input.targetDesignLife_yr ?? 50) ? (input.targetDesignLife_yr ?? 50) : 50,
    20,
    120
  );
  const chlorideThreshold_pct = clamp(
    Number.isFinite(input.chlorideThreshold_pct ?? 0.4) ? (input.chlorideThreshold_pct ?? 0.4) : 0.4,
    0.15,
    1.2
  );

  const defaultCs: Record<DurabilityExposureClass, number> = {
    indoor_dry: 0.05,
    urban_carbonation: 0.15,
    marine_splash: 3.2,
    deicing_salts: 2.4,
    severe_sulfate: 0.6,
  };
  const surfaceChloride_pct = clamp(
    Number.isFinite(input.surfaceChloride_pct ?? defaultCs[input.exposureClass])
      ? (input.surfaceChloride_pct ?? defaultCs[input.exposureClass])
      : defaultCs[input.exposureClass],
    0.05,
    6.0
  );

  // Life-365 long-term effective apparent diffusivity (incorporating time-aging reduction from 28-day D_28)
  const baseOpcDiff = 0.45 * Math.pow(10, -12.06 + 2.4 * wcm) * 1e12;
  const scmDiffFactor: Record<DurabilityBinderType, number> = {
    opc: 1.0,
    flyash_25: 0.40,
    slag_35: 0.34,
    silica_fume_8: 0.22,
    lc3: 0.28,
  };
  const apparentDiffusivity_1e12_m2s = baseOpcDiff * scmDiffFactor[input.binderType];
  const D_m2_s = apparentDiffusivity_1e12_m2s * 1e-12;
  const secPerYr = 365.25 * 24 * 3600;

  const expCarbFactor: Record<DurabilityExposureClass, number> = {
    indoor_dry: 0.75,
    urban_carbonation: 1.0,
    marine_splash: 0.45,
    deicing_salts: 0.70,
    severe_sulfate: 0.80,
  };
  const scmCarbFactor: Record<DurabilityBinderType, number> = {
    opc: 1.0,
    flyash_25: 1.18,
    slag_35: 1.15,
    silica_fume_8: 1.08,
    lc3: 1.22,
  };
  const baseKc = Math.max(0.8, 28.0 * Math.pow(Math.max(0.15, wcm - 0.22), 1.65));
  const carbonationCoeff_mm_sqrtYr =
    baseKc * expCarbFactor[input.exposureClass] * scmCarbFactor[input.binderType];

  const carbonationDepthAtTarget_mm = carbonationCoeff_mm_sqrtYr * Math.sqrt(targetDesignLife_yr);
  const carbonationInitiationTime_yr = Math.min(
    300,
    Math.pow(cover_mm / Math.max(0.2, carbonationCoeff_mm_sqrtYr), 2)
  );

  const cover_m = cover_mm / 1000;
  const denomTarget = 2 * Math.sqrt(D_m2_s * targetDesignLife_yr * secPerYr);
  const chlorideAtCoverAtTarget_pct =
    denomTarget > 0 ? surfaceChloride_pct * approxErfc(cover_m / denomTarget) : 0;

  let chlorideInitiationTime_yr = 300;
  if (surfaceChloride_pct > chlorideThreshold_pct) {
    const zCrit = invertErfc(chlorideThreshold_pct / surfaceChloride_pct);
    const tSec = (cover_m * cover_m) / (4 * D_m2_s * zCrit * zCrit);
    chlorideInitiationTime_yr = Math.min(300, tSec / secPerYr);
  }

  let governingMechanism: DurabilityServiceLifeResult['governingMechanism'] = 'benign';
  const initiationTime_yr = Math.min(chlorideInitiationTime_yr, carbonationInitiationTime_yr);
  if (input.exposureClass === 'marine_splash' || input.exposureClass === 'deicing_salts') {
    governingMechanism =
      chlorideInitiationTime_yr <= carbonationInitiationTime_yr ? 'chloride' : 'carbonation';
  } else if (input.exposureClass === 'severe_sulfate') {
    governingMechanism =
      chlorideInitiationTime_yr < 100 && chlorideInitiationTime_yr < carbonationInitiationTime_yr
        ? 'chloride'
        : 'sulfate_chemical';
  } else if (carbonationInitiationTime_yr < 150) {
    governingMechanism = 'carbonation';
  }

  const propagationTime_yr =
    input.exposureClass === 'marine_splash'
      ? 5
      : input.exposureClass === 'deicing_salts'
        ? 6
        : input.exposureClass === 'indoor_dry'
          ? 15
          : 8;

  const estimatedServiceLife_yr = Math.min(300, initiationTime_yr + propagationTime_yr);
  const meetsTargetLife = estimatedServiceLife_yr >= targetDesignLife_yr;

  const recTable: Record<DurabilityExposureClass, { minCover: number; maxWcm: number }> = {
    indoor_dry: { minCover: 25, maxWcm: 0.55 },
    urban_carbonation: { minCover: 35, maxWcm: 0.50 },
    marine_splash: { minCover: 65, maxWcm: 0.40 },
    deicing_salts: { minCover: 50, maxWcm: 0.42 },
    severe_sulfate: { minCover: 55, maxWcm: 0.40 },
  };
  const recommendedMinCover_mm = recTable[input.exposureClass].minCover;
  const recommendedMaxWcm = recTable[input.exposureClass].maxWcm;

  const profileDepths = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const profilePoints: ChlorideProfilePoint[] = profileDepths.map((d) => ({
    depth_mm: d,
    chlorideAtTarget_pct:
      denomTarget > 0 ? surfaceChloride_pct * approxErfc(d / 1000 / denomTarget) : 0,
  }));

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (wcm > recommendedMaxWcm + 1e-6) {
    warningsFa.push(
      `نسبت آب به سیمان (${wcm.toFixed(2)}) از حداکثر توصیه‌شده برای این محیط (${recommendedMaxWcm.toFixed(2)}) بالاتر است؛ تخلخل مویین پیوسته نفوذ کلرید و CO₂ را به‌شدت تسریع می‌کند.`
    );
    warningsEn.push(
      `Water-to-binder ratio (${wcm.toFixed(2)}) exceeds the exposure cap (${recommendedMaxWcm.toFixed(2)}); interconnected capillary pores accelerate chloride/CO₂ ingress.`
    );
  }
  if (cover_mm < recommendedMinCover_mm) {
    warningsFa.push(
      `ضخامت پوشش بتنی (${cover_mm} mm) کمتر از حداقل پیشنهادی این رده محیطی (${recommendedMinCover_mm} mm) است؛ به دلیل رابطه مجذوری (t ∝ c²)، کاهش پوشش عمر مفید را به‌شدت کم می‌کند.`
    );
    warningsEn.push(
      `Concrete cover (${cover_mm} mm) is below the recommended exposure minimum (${recommendedMinCover_mm} mm); because diffusion time scales with c², shallow cover drastically shortens life.`
    );
  }
  if (input.exposureClass === 'marine_splash' && input.binderType === 'opc') {
    warningsFa.push(
      'در محیط پاشش دریایی، استفاده از سیمان پرتلند خالص (OPC) بدون مکمل سیمانی (دوده سیلیسی، سرباره یا LC3) نفوذپذیری کلریدی بالایی دارد؛ جایگزینی با SCM قویاً توصیه می‌شود.'
    );
    warningsEn.push(
      'In marine splash zones, plain OPC exhibits high chloride diffusivity; incorporating silica fume, slag, fly ash, or LC3 is strongly recommended.'
    );
  }
  if (input.exposureClass === 'severe_sulfate' && input.binderType === 'opc') {
    warningsFa.push(
      'هشدار حمله سولفاتی شدید: استفاده از سیمان تیپ ۵ (C3A ≤ 5%) یا سیمان‌های پوزولانی/سرباره‌ای همراه با w/cm ≤ 0.40 الزامی است (در حضور کربنات و دمای سرد، خطر توماسایت نیز بررسی شود).'
    );
    warningsEn.push(
      'Severe sulfate exposure warning: Specify Type V cement (C3A ≤ 5%) or blended slag/pozzolan binders with w/cm ≤ 0.40 (check thaumasite risk in cold carbonate soils).'
    );
  }
  if (!meetsTargetLife) {
    warningsFa.push(
      `عمر مفید برآوردی (${estimatedServiceLife_yr.toFixed(1)} سال) کمتر از عمر طرح هدف (${targetDesignLife_yr} سال) است؛ کاهش w/cm، افزودن SCM یا افزایش پوشش بتنی لازم است.`
    );
    warningsEn.push(
      `Estimated service life (${estimatedServiceLife_yr.toFixed(1)} yr) falls short of the ${targetDesignLife_yr}-yr target; lower w/cm, add SCMs, or increase rebar cover.`
    );
  }
  warningsFa.push(
    'شفافیت علمی و ایمنی: این شبیه‌ساز از مدل آموزشی انتشار یک‌بعدی در بتن بدون ترک استفاده می‌کند؛ ترک‌های عرضی، چرخه تر و خشک شدن و کیفیت عمل‌آوری عمر واقعی را به‌شدت تغییر می‌دهند. در آزمایش واقعی کربناسیون با فنل‌فتالئین از دستکش و تهویه مناسب استفاده کنید.'
  );
  warningsEn.push(
    'Scientific honesty & safety: Educational 1D uncracked diffusion model; cracks, wetting-drying cycles, and curing defects strongly alter real service life. Wear gloves and ensure ventilation when handling phenolphthalein in carbonation tests.'
  );

  return {
    ok: true,
    wcm,
    cover_mm,
    targetDesignLife_yr,
    surfaceChloride_pct,
    chlorideThreshold_pct,
    apparentDiffusivity_1e12_m2s,
    carbonationCoeff_mm_sqrtYr,
    chlorideAtCoverAtTarget_pct,
    carbonationDepthAtTarget_mm,
    chlorideInitiationTime_yr,
    carbonationInitiationTime_yr,
    governingMechanism,
    initiationTime_yr,
    propagationTime_yr,
    estimatedServiceLife_yr,
    meetsTargetLife,
    recommendedMinCover_mm,
    recommendedMaxWcm,
    profilePoints,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 9 (ct_lab_scc) — SELF-CONSOLIDATING CONCRETE (EFNARC / ASTM C1611/C1621)
// ============================================================================

export interface SccLabInput {
  slumpFlow_mm: number; // 450..880 mm (ASTM C1611)
  t50_sec: number; // 0.8..12.0 s
  jRingDelta_mm: number; // 0..90 mm (SF - J-Ring, ASTM C1621)
  lBoxRatio: number; // 0.40..1.00 (H2/H1)
  vsi: 0 | 1 | 2 | 3; // Visual Stability Index (ASTM C1611)
  pourHeight_m?: number; // 1..10 m for full hydrostatic formwork pressure check
  concreteDensity_kg_m3?: number; // default 2380 kg/m^3
}

export interface SccLabResult {
  ok: boolean;
  flowClass: 'under_flow' | 'SF1' | 'SF2' | 'SF3' | 'over_flow';
  viscosityClass: 'VS1_low' | 'VS2_moderate' | 'high_viscous';
  jRingClass: 'no_blocking' | 'minimal_blocking' | 'noticeable_blocking';
  lBoxClass: 'PA2_pass' | 'PA1_borderline' | 'blocking_fail';
  stabilityStatus: 'highly_stable' | 'stable' | 'unstable_halo' | 'severe_segregation';
  overallSccPass: boolean;
  hydrostaticFormPressure_kPa: number;
  applicationFa: string;
  applicationEn: string;
  adjustmentAdviceFa: string[];
  adjustmentAdviceEn: string[];
  warningsFa: string[];
  warningsEn: string[];
}

/**
 * Lab 9 Engine (`ct_lab_scc`): Self-Consolidating Concrete (SCC) Flow, Passing Ability & Stability
 * Aligned with EFNARC Guidelines, ACI 237R, ASTM C1611 (Slump Flow & VSI) & ASTM C1621 (J-Ring).
 */
export function analyzeSccMixLab9(input: SccLabInput): SccLabResult {
  const sf = clamp(Number.isFinite(input.slumpFlow_mm) ? input.slumpFlow_mm : 690, 450, 900);
  const t50 = clamp(Number.isFinite(input.t50_sec) ? input.t50_sec : 2.8, 0.5, 15);
  const jDelta = clamp(Number.isFinite(input.jRingDelta_mm) ? input.jRingDelta_mm : 18, 0, 120);
  const lBox = clamp(Number.isFinite(input.lBoxRatio) ? input.lBoxRatio : 0.86, 0.3, 1.0);
  const vsi = clamp(Math.round(Number.isFinite(input.vsi) ? input.vsi : 0), 0, 3) as 0 | 1 | 2 | 3;
  const pourH = clamp(Number.isFinite(input.pourHeight_m ?? 3.5) ? (input.pourHeight_m ?? 3.5) : 3.5, 0.5, 12);
  const rho = clamp(
    Number.isFinite(input.concreteDensity_kg_m3 ?? 2380) ? (input.concreteDensity_kg_m3 ?? 2380) : 2380,
    1800,
    2600
  );

  const flowClass: SccLabResult['flowClass'] =
    sf < 550
      ? 'under_flow'
      : sf <= 650
        ? 'SF1'
        : sf <= 750
          ? 'SF2'
          : sf <= 850
            ? 'SF3'
            : 'over_flow';

  const viscosityClass: SccLabResult['viscosityClass'] =
    t50 <= 2.0 ? 'VS1_low' : t50 <= 5.0 ? 'VS2_moderate' : 'high_viscous';

  const jRingClass: SccLabResult['jRingClass'] =
    jDelta <= 25 ? 'no_blocking' : jDelta <= 50 ? 'minimal_blocking' : 'noticeable_blocking';

  const lBoxClass: SccLabResult['lBoxClass'] =
    lBox >= 0.8 ? 'PA2_pass' : lBox >= 0.75 ? 'PA1_borderline' : 'blocking_fail';

  const stabilityStatus: SccLabResult['stabilityStatus'] =
    vsi === 0
      ? 'highly_stable'
      : vsi === 1
        ? 'stable'
        : vsi === 2
          ? 'unstable_halo'
          : 'severe_segregation';

  const overallSccPass =
    (flowClass === 'SF1' || flowClass === 'SF2' || flowClass === 'SF3') &&
    jRingClass !== 'noticeable_blocking' &&
    lBoxClass !== 'blocking_fail' &&
    vsi <= 1;

  const hydrostaticFormPressure_kPa = (rho * 9.81 * pourH) / 1000;

  let applicationFa = 'نامناسب برای بتن‌ریزی خودتراکم تا پیش از اصلاح طرح اختلاط.';
  let applicationEn = 'Not suitable for vibration-free SCC placement until mix proportions are corrected.';
  if (overallSccPass) {
    if (flowClass === 'SF1') {
      applicationFa = 'مناسب دال‌ها، شمع‌ها و مقاطع با آرماتوربندی کم‌تراکم (SF1: 550–650 mm).';
      applicationEn = 'Suitable for lightly reinforced slabs, piles, and tunnel linings (SF1: 550–650 mm).';
    } else if (flowClass === 'SF2') {
      applicationFa = 'مناسب دیوارها، ستون‌ها و تیرهای سازه‌ای رایج (SF2: 660–750 mm — پرکاربردترین رده SCC).';
      applicationEn = 'Suitable for standard structural walls, columns, and beams (SF2: 660–750 mm — most common SCC class).';
    } else {
      applicationFa = 'مناسب گره‌های لرزه‌ای بسیار متراکم و قطعات معماری پیچیده (SF3: 760–850 mm — نیازمند کنترل سخت‌گیرانه جداشدگی).';
      applicationEn = 'Suitable for heavily congested seismic joints and architectural shapes (SF3: 760–850 mm — strict segregation control needed).';
    }
  }

  const adjustmentAdviceFa: string[] = [];
  const adjustmentAdviceEn: string[] = [];
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (flowClass === 'under_flow') {
    adjustmentAdviceFa.push('دوز فوق‌روان‌کننده PCE را اندکی افزایش دهید یا حجم خمیر (پودر + آب) را بهینه کنید تا اسلامپ جریان به بالای ۵۵۰ mm برسد.');
    adjustmentAdviceEn.push('Increase PCE superplasticizer dosage or paste volume to bring slump flow into 550–850 mm.');
  }
  if (flowClass === 'over_flow' || vsi >= 2) {
    warningsFa.push(
      `هشدار ناپایداری و جداشدگی (VSI = ${vsi}، SF = ${sf} mm): هاله ملات و ته‌نشینی شن مشاهده می‌شود؛ از افزودن آب خودداری کرده، دوز PCE را کاهش دهید و از اصلاح‌کننده ویسکوزیته (VMA) یا افزایش پودر (پودر سنگ‌آهک/پوزولان) بهره ببرید.`
    );
    warningsEn.push(
      `Segregation/stability failure (VSI = ${vsi}, SF = ${sf} mm): Mortar halo or aggregate pileup detected—reduce PCE, add VMA or fine powder (limestone filler/SCM), and never add water.`
    );
    adjustmentAdviceFa.push('کاهش ۰.۱ تا ۰.۲٪ فوق‌روان‌کننده و افزودن اصلاح‌کننده ویسکوزیته (VMA) یا افزایش حجم ریزدانه.');
    adjustmentAdviceEn.push('Trim PCE by 0.1–0.2% and add VMA or increase powder/fines content.');
  }
  if (jRingClass === 'noticeable_blocking' || lBoxClass === 'blocking_fail') {
    warningsFa.push(
      `هشدار انسداد بین میلگردها (Δ J-Ring = ${jDelta} mm، L-Box = ${lBox.toFixed(2)}): سنگ‌دانه‌های درشت در قفسه آرماتور گیر می‌کنند!`
    );
    warningsEn.push(
      `Rebar blocking hazard (J-Ring Δ = ${jDelta} mm, L-Box = ${lBox.toFixed(2)}): Coarse aggregates bridge across reinforcing bars!`
    );
    adjustmentAdviceFa.push('کاهش حداکثر اندازه اسمی سنگ‌دانه (مثلاً از ۱۹ به ۱۲.۵ mm) و کاهش کسر حجمی شن (به حدود ۲۸–۳۲٪ حجم بتن).');
    adjustmentAdviceEn.push('Reduce maximum aggregate size (e.g., 19 to 12.5 mm) and lower coarse aggregate volume fraction (~28–32%).');
  }
  if (viscosityClass === 'high_viscous') {
    adjustmentAdviceFa.push(`زمان T₅₀ (${t50.toFixed(1)} s) زیاد و مخلوط چسبناک است؛ افزایش اندک PCE یا کاهش نسبت دوده سیلیسی/VMA سرعت پرکنندگی را بهبود می‌دهد.`);
    adjustmentAdviceEn.push(`High viscosity (T₅₀ = ${t50.toFixed(1)} s): Slightly raise PCE or trim VMA/silica fume to improve filling speed.`);
  }
  if (adjustmentAdviceFa.length === 0) {
    adjustmentAdviceFa.push('موازنه پرکنندگی، عبورپذیری و پایداری در پنجره استاندارد SCC قرار دارد؛ رطوبت ماسه را پیش از هر بچ رصد کنید.');
    adjustmentAdviceEn.push('Filling, passing, and stability are well balanced; monitor fine-aggregate moisture closely for batch-to-batch stability.');
  }

  warningsFa.push(
    `ایمنی قالب‌بندی (ACI 347 / ACI 237R): بتن SCC به صورت سیال رفتار کرده و در ارتفاع ${pourH.toFixed(1)} m فشار هیدرواستاتیک کامل تا ${hydrostaticFormPressure_kPa.toFixed(1)} kPa به قالب وارد می‌کند؛ بولت‌ها و مهاربندی قالب باید برای فشار کامل سیال طراحی و کنترل شوند.`
  );
  warningsEn.push(
    `Formwork safety (ACI 347 / ACI 237R): Fluid SCC exerts full hydrostatic pressure up to ${hydrostaticFormPressure_kPa.toFixed(1)} kPa at ${pourH.toFixed(1)} m pour height; verify form ties and bracing for full liquid head.`
  );

  return {
    ok: true,
    flowClass,
    viscosityClass,
    jRingClass,
    lBoxClass,
    stabilityStatus,
    overallSccPass,
    hydrostaticFormPressure_kPa,
    applicationFa,
    applicationEn,
    adjustmentAdviceFa,
    adjustmentAdviceEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// CT-20..CT-24 EXPLORER — SPECIAL CONCRETES, MASS THERMAL & EMBODIED CO2 / LC3
// ============================================================================

export type SustainableBinderSystemId =
  | 'opc_100'
  | 'flyash_25'
  | 'slag_40'
  | 'lc3_45'
  | 'uhpc_sf';

export interface SpecialConcreteSustainabilityInput {
  totalBinder_kg_m3: number; // 240..700 kg/m^3
  scmSystem: SustainableBinderSystemId;
  rcaReplacementPct: number; // 0..100 % recycled coarse aggregate
  placementTemp_C: number; // 10..38 °C
  leastDimension_m: number; // 0.3..4.0 m (mass concrete > 0.9–1.0 m)
  density_kg_m3: number; // 1400..4000 kg/m^3
}

export interface SpecialConcreteSustainabilityResult {
  ok: boolean;
  clinker_kg_m3: number;
  scm_kg_m3: number;
  embodiedCo2_kg_m3: number;
  opcBaselineCo2_kg_m3: number;
  co2SavingsPct: number;
  peakCoreTemp_C: number;
  coreSurfaceDeltaT_C: number;
  exceedsMassDelta20C: boolean;
  exceedsDef70C: boolean;
  densityClass: 'lightweight_structural' | 'normalweight' | 'heavyweight_shielding';
  aciLambdaFactor: number;
  rcaExtraAbsorptionPct: number;
  warningsFa: string[];
  warningsEn: string[];
}

/**
 * CT-20..CT-24 Explorer: Mass Concrete Thermal Gradient (ACI 207.1R),
 * Embodied CO2 / LC3 Decarbonization, Recycled Aggregate (RCA) & Lightweight/Heavyweight Classification.
 */
export function analyzeSpecialConcreteSustainability(
  input: SpecialConcreteSustainabilityInput
): SpecialConcreteSustainabilityResult {
  const binder = clamp(Number.isFinite(input.totalBinder_kg_m3) ? input.totalBinder_kg_m3 : 380, 220, 750);
  const rcaPct = clamp(Number.isFinite(input.rcaReplacementPct) ? input.rcaReplacementPct : 0, 0, 100);
  const placeT = clamp(Number.isFinite(input.placementTemp_C) ? input.placementTemp_C : 22, 8, 40);
  const minDim = clamp(Number.isFinite(input.leastDimension_m) ? input.leastDimension_m : 1.5, 0.25, 4.5);
  const rho = clamp(Number.isFinite(input.density_kg_m3) ? input.density_kg_m3 : 2380, 1300, 4200);

  const binderSpecs: Record<
    SustainableBinderSystemId,
    { clinkerFrac: number; efBinder: number; heatFactor: number }
  > = {
    opc_100: { clinkerFrac: 0.95, efBinder: 0.84, heatFactor: 1.0 },
    flyash_25: { clinkerFrac: 0.71, efBinder: 0.65, heatFactor: 0.80 },
    slag_40: { clinkerFrac: 0.57, efBinder: 0.54, heatFactor: 0.72 },
    lc3_45: { clinkerFrac: 0.52, efBinder: 0.51, heatFactor: 0.78 },
    uhpc_sf: { clinkerFrac: 0.78, efBinder: 0.74, heatFactor: 0.92 },
  };
  const spec = binderSpecs[input.scmSystem];
  const clinker_kg_m3 = binder * spec.clinkerFrac;
  const scm_kg_m3 = binder * (1 - spec.clinkerFrac);

  const aggBaselineCo2 = 28 - (rcaPct / 100) * 3;
  const embodiedCo2_kg_m3 = binder * spec.efBinder + aggBaselineCo2;
  const opcBaselineCo2_kg_m3 = binder * binderSpecs.opc_100.efBinder + 28;
  const co2SavingsPct =
    opcBaselineCo2_kg_m3 > 0
      ? ((opcBaselineCo2_kg_m3 - embodiedCo2_kg_m3) / opcBaselineCo2_kg_m3) * 100
      : 0;

  const retentionFactor = clamp(0.45 + 0.52 * (1 - Math.exp(-minDim / 0.95)), 0.45, 0.96);
  const tempRise_C = (binder / 100) * 12.5 * spec.heatFactor * retentionFactor;
  const peakCoreTemp_C = placeT + tempRise_C;
  const gradFraction = clamp(0.28 + 0.42 * (1 - Math.exp(-minDim / 1.1)), 0.25, 0.72);
  const coreSurfaceDeltaT_C = tempRise_C * gradFraction;
  const exceedsMassDelta20C = coreSurfaceDeltaT_C > 20.0;
  const exceedsDef70C = peakCoreTemp_C > 70.0;

  let densityClass: SpecialConcreteSustainabilityResult['densityClass'] = 'normalweight';
  let aciLambdaFactor = 1.0;
  if (rho <= 1950) {
    densityClass = 'lightweight_structural';
    aciLambdaFactor = clamp(0.75 + ((rho - 1600) / (2160 - 1600)) * 0.25, 0.75, 1.0);
  } else if (rho >= 2800) {
    densityClass = 'heavyweight_shielding';
    aciLambdaFactor = 1.0;
  }

  const rcaExtraAbsorptionPct = (rcaPct / 100) * 4.5;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];

  if (exceedsDef70C) {
    warningsFa.push(
      `هشدار بحرانی بتن حجیم و DEF: دمای اوج هسته (${peakCoreTemp_C.toFixed(1)}°C) از مرز ۷۰°C عبور کرده است؛ جایگزینی با سرباره/پوزولان، خنک‌سازی با یخ پولکی یا لوله‌های خنک‌کننده الزامی است.`
    );
    warningsEn.push(
      `Critical Mass Concrete / DEF alert: Peak core temperature (${peakCoreTemp_C.toFixed(1)}°C) exceeds 70°C—use slag/pozzolan replacement, shaved-ice cooling, or embedded cooling pipes.`
    );
  }
  if (exceedsMassDelta20C) {
    warningsFa.push(
      `اختلاف دمای هسته تا سطح (${coreSurfaceDeltaT_C.toFixed(1)}°C) بیش از آستانه متداول ۲۰°C (ACI 207.1R) است؛ خطر ترک‌خوردگی حرارتی سطحی بالاست—از عایق حرارتی روی سطح و کاهش دمای بتن‌ریزی استفاده کنید.`
    );
    warningsEn.push(
      `Core-to-surface differential (${coreSurfaceDeltaT_C.toFixed(1)}°C) exceeds the classic 20°C ACI 207.1R guideline—high thermal cracking risk; insulate surfaces and lower placement temperature.`
    );
  }
  if (rcaPct > 30) {
    warningsFa.push(
      `جایگزینی بالای سنگ‌دانه بتنی بازیافتی (${rcaPct}% RCA): ملات قدیمی چسبیده به سنگ‌دانه حدود +${rcaExtraAbsorptionPct.toFixed(1)}% جذب آب اضافه و افزایش جمع‌شدگی خشک‌شدن ایجاد می‌کند؛ پیش‌اشباع سنگ‌دانه (SSD) و کنترل کلرید/سولفات الزامی است.`
    );
    warningsEn.push(
      `High Recycled Concrete Aggregate (${rcaPct}% RCA): Adhered mortar adds ~+${rcaExtraAbsorptionPct.toFixed(1)}% water absorption and higher drying shrinkage; pre-wet to SSD and screen for contaminants.`
    );
  }
  if (densityClass === 'lightweight_structural') {
    warningsFa.push(
      `بتن سبک سازه‌ای (${rho} kg/m³): در طراحی برش و مهاری ACI 318 / مبحث نهم باید ضریب تعدیل λ ≈ ${aciLambdaFactor.toFixed(2)} اعمال شود و سنگ‌دانه سبک پیش‌خیس‌خورده (Pre-wetted) مصرف گردد.`
    );
    warningsEn.push(
      `Structural lightweight concrete (${rho} kg/m³): Apply ACI 318 modification factor λ ≈ ${aciLambdaFactor.toFixed(2)} for shear/development and pre-wet porous aggregates to avoid slump loss.`
    );
  } else if (densityClass === 'heavyweight_shielding') {
    warningsFa.push(
      `بتن سنگین سپر تشعشع (${rho} kg/m³ — باریت/مگنتیت/هماتیت): خطر جداشدگی سنگ‌دانه‌های سنگین و افزایش شدید فشار روی قالب بالاست؛ اسلامپ را پایین نگه دارید و قالب‌ها را تقویت کنید.`
    );
    warningsEn.push(
      `Heavyweight radiation-shielding concrete (${rho} kg/m³ — barite/magnetite): High segregation tendency and elevated formwork pressure; keep slump low and strengthen formwork.`
    );
  }

  return {
    ok: true,
    clinker_kg_m3,
    scm_kg_m3,
    embodiedCo2_kg_m3,
    opcBaselineCo2_kg_m3,
    co2SavingsPct,
    peakCoreTemp_C,
    coreSurfaceDeltaT_C,
    exceedsMassDelta20C,
    exceedsDef70C,
    densityClass,
    aciLambdaFactor,
    rcaExtraAbsorptionPct,
    warningsFa,
    warningsEn,
  };
}



