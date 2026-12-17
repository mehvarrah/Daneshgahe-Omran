/**
 * Pure TypeScript analytical engine for Phase 9:
 * Steel Fabrication, Erection, QA/QC (NDT), Corrosion, Fatigue & Fire Protection
 * (Modules ST-15 & ST-16, Topics 166–187; Virtual Labs #21 & #22)
 *
 * Standards & References:
 * - ANSI/AISC 303-22 (Code of Standard Practice — Erection Sequence, Temporary Bracing & Plumb Tolerances)
 * - ISO 9223 / ISO 12944 (Atmospheric Corrosivity Categories C2–CX & Protective Coating Life)
 * - ANSI/AISC 360-22 Appendix 3 (Design for Fatigue — Detail Categories A, B, C, D, E, E')
 * - Eurocode 3 Part 1-2 (EN 1993-1-2 Table 3.1) / AISC 360-22 Appendix 4 (Steel Elevated-Temperature Retention)
 * - AWS D1.1/D1.1M (Structural Welding Inspection & NDT Methods: VT, PT, MT, UT, RT)
 *
 * Zero React or DOM dependencies. Consistent SI units (mm, m, MPa, kN, kN·m, °C, yr).
 */

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid input: ${name} must be a finite positive number (received ${value}).`);
  }
}

function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid input: ${name} must be a finite non-negative number (received ${value}).`);
  }
}

/* ============================================================================
 * 1. STEEL ERECTION SEQUENCE, TEMPORARY STABILITY & PLUMB TOLERANCES (LAB #21)
 * ========================================================================== */

export type ErectionStageId =
  | 'ANCHOR_BASE_CHECK'
  | 'ERECT_BRACED_BAY_COLS'
  | 'INSTALL_TEMP_BRACING_BEAMS'
  | 'PLUMB_AND_LEVEL'
  | 'FINAL_BOLT_WELD_NDT'
  | 'REMOVE_TEMP_BRACING';

export interface ErectionStageMeta {
  id: ErectionStageId;
  idealOrder: number; // 1..6
  titleFa: string;
  titleEn: string;
  shortFa: string;
  keyCheckFa: string;
}

export const CANONICAL_ERECTION_STAGES: ErectionStageMeta[] = [
  {
    id: 'ANCHOR_BASE_CHECK',
    idealOrder: 1,
    titleFa: 'کنترل انکربولت‌ها، مقاومت بتن پی و تراز مهره‌های زیر صفحه ستون',
    titleEn: 'Verify Anchor Rods, Concrete Strength (≥75%) & Leveling Nuts/Shims',
    shortFa: 'انکربولت و تراز پی',
    keyCheckFa: 'تأیید کتبی مقاومت فشاری بتن (حداقل ۷۵٪ طبق OSHA) و موقعیت آکس‌بندی بولت‌ها پیش از نصب ستون.',
  },
  {
    id: 'ERECT_BRACED_BAY_COLS',
    idealOrder: 2,
    titleFa: 'نصب ستون‌های دهانه مهاربنددار با حداقل ۴ انکربولت سفت‌شده',
    titleEn: 'Erect Braced-Bay Columns Secured by ≥4 Anchor Rods',
    shortFa: 'ستون دهانه مهاربند',
    keyCheckFa: 'شروع نصب همواره از دهانه مهاربندی‌شده تا هسته پایدار اولیه شکل بگیرد.',
  },
  {
    id: 'INSTALL_TEMP_BRACING_BEAMS',
    idealOrder: 3,
    titleFa: 'نصب تیرهای رابط و مهاربند موقت (کابل/سیم‌بکسل) قبل از رهاکردن قلاب جرثقیل',
    titleEn: 'Install Tie Beams & Temporary Guy Bracing Before Crane Release',
    shortFa: 'تیر و مهاربند موقت',
    keyCheckFa: 'تکمیل پایداری سه‌بعدی با مهاربند موقت و حداقل ۲ پیچ نصب (Erection Bolts) در هر سر تیر.',
  },
  {
    id: 'PLUMB_AND_LEVEL',
    idealOrder: 4,
    titleFa: 'شاقولی‌کردن ستون‌ها و ترازکردن تیرها در محدوده رواداری AISC 303',
    titleEn: 'Plumb Columns & Level Beams Within AISC 303 Tolerances (H/500)',
    shortFa: 'شاقولی و تراز قاب',
    keyCheckFa: 'تنظیم نهایی شاقولی با دوربین توتال‌استیشن و گونیاکردن قاب پیش از سفت‌کاری/جوش نهایی.',
  },
  {
    id: 'FINAL_BOLT_WELD_NDT',
    idealOrder: 5,
    titleFa: 'پیش‌تنیدگی نهایی پیچ‌ها، جوشکاری کامل اتصالات و بازرسی NDT',
    titleEn: 'Final Bolt Pretensioning, Permanent Welding & AWS D1.1 NDT Inspection',
    shortFa: 'سفت‌کاری و جوش نهایی',
    keyCheckFa: 'تکمیل اتصالات دائمی باربر جانبی، گروت‌ریزی زیر صفحه‌ستون و تأیید بازرسی چشمی/UT/MT.',
  },
  {
    id: 'REMOVE_TEMP_BRACING',
    idealOrder: 6,
    titleFa: 'بازکردن مهاربندهای موقت پس از پایداری کامل سازه و اجرای عرشه',
    titleEn: 'Remove Temporary Bracing Only After Permanent Lateral System Is Active',
    shortFa: 'حذف مهاربند موقت',
    keyCheckFa: 'تنها پس از اطمینان از فعال‌شدن کامل سیستم باربر جانبی دائم و گروت‌ریزی، کابل‌های موقت باز می‌شوند.',
  },
];

export interface ErectionEvaluationInput {
  orderedIds: ErectionStageId[];
  buildingHeightM: number; // H (m) for AISC 303 plumbness check
  isExteriorColumn: boolean; // Exterior columns capped tighter (25mm toward / 50mm away)
  measuredOutOfPlumbMm: number; // Field measured deviation e (mm)
}

export interface ErectionHazard {
  code: string;
  severity: 'CRITICAL_COLLAPSE' | 'QUALITY_LOCKIN';
  messageFa: string;
  messageEn: string;
}

export interface ErectionEvaluationResult {
  isSafeSequence: boolean;
  sequenceScorePct: number; // 0..100
  correctStepCount: number; // out of 6
  hazards: ErectionHazard[];
  // AISC 303 Sec. 7.13.1.1 plumbness tolerance
  plumbLimitH500Mm: number; // H / 500
  plumbMaxCapMm: number; // 25 mm toward building line (exterior) or 50 mm (interior/away)
  governingPlumbLimitMm: number;
  plumbPass: boolean;
}

export function evaluateErectionSequence(input: ErectionEvaluationInput): ErectionEvaluationResult {
  assertPositive(input.buildingHeightM, 'buildingHeightM');
  assertNonNegative(input.measuredOutOfPlumbMm, 'measuredOutOfPlumbMm');

  if (input.orderedIds.length !== 6) {
    throw new Error(`Invalid input: orderedIds must contain all 6 erection stages (received ${input.orderedIds.length}).`);
  }

  const pos = (id: ErectionStageId): number => input.orderedIds.indexOf(id);
  const uniqueCount = new Set(input.orderedIds).size;
  if (uniqueCount !== 6) {
    throw new Error('Invalid input: orderedIds must not contain duplicate stage IDs.');
  }

  const hazards: ErectionHazard[] = [];

  if (pos('ANCHOR_BASE_CHECK') > pos('ERECT_BRACED_BAY_COLS')) {
    hazards.push({
      code: 'BASE_BEFORE_ANCHOR',
      severity: 'CRITICAL_COLLAPSE',
      messageFa: 'خطر واژگونی ستون: ستون‌ها پیش از کنترل انکربولت‌ها و رسیدن بتن پی به ۷۵٪ مقاومت نصب شده‌اند!',
      messageEn: 'Column overturning hazard: columns erected before anchor-rod & 75% footing concrete verification.',
    });
  }

  if (pos('ERECT_BRACED_BAY_COLS') > pos('INSTALL_TEMP_BRACING_BEAMS')) {
    hazards.push({
      code: 'BEAMS_BEFORE_COLS',
      severity: 'CRITICAL_COLLAPSE',
      messageFa: 'خطای توالی فیزیکی: تیرها و مهاربند موقت پیش از استقرار ستون‌های دهانه مهاربنددار قرار گرفته‌اند.',
      messageEn: 'Physical impossibility: tie beams/temp bracing scheduled before braced-bay columns.',
    });
  }

  if (pos('REMOVE_TEMP_BRACING') < pos('FINAL_BOLT_WELD_NDT')) {
    hazards.push({
      code: 'EARLY_TEMP_BRACING_REMOVAL',
      severity: 'CRITICAL_COLLAPSE',
      messageFa: 'بحران فروریزش دومینویی: مهاربندهای موقت پیش از تکمیل پیچ و جوش نهایی سیستم باربر جانبی باز شده‌اند!',
      messageEn: 'Domino collapse hazard: temporary bracing removed before permanent lateral connections are completed!',
    });
  }

  if (pos('PLUMB_AND_LEVEL') > pos('FINAL_BOLT_WELD_NDT')) {
    hazards.push({
      code: 'LOCKED_OUT_OF_PLUMB',
      severity: 'QUALITY_LOCKIN',
      messageFa: 'خطای قفل‌شدن کجی سازه: سفت‌کاری/جوش نهایی پیش از شاقولی‌کردن قاب انجام شده و اصلاح کجی غیرممکن می‌شود.',
      messageEn: 'Locked-in out-of-plumb error: final bolting/welding executed before plumbing the frame.',
    });
  }

  if (pos('INSTALL_TEMP_BRACING_BEAMS') > pos('PLUMB_AND_LEVEL')) {
    hazards.push({
      code: 'PLUMB_WITHOUT_BRACING',
      severity: 'CRITICAL_COLLAPSE',
      messageFa: 'ناپایداری حین شاقولی‌کردن: شاقولی‌کردن قاب بدون نصب تیرهای رابط و مهاربندهای موقت ناایمن است.',
      messageEn: 'Unstable plumbing: attempting to plumb free-standing columns before tie beams and temporary bracing.',
    });
  }

  let correctStepCount = 0;
  CANONICAL_ERECTION_STAGES.forEach((stage, idx) => {
    if (input.orderedIds[idx] === stage.id) {
      correctStepCount += 1;
    }
  });

  const criticalCount = hazards.filter((h) => h.severity === 'CRITICAL_COLLAPSE').length;
  const qualityCount = hazards.filter((h) => h.severity === 'QUALITY_LOCKIN').length;
  const rawScore = Math.max(0, Math.round((correctStepCount / 6) * 100 - criticalCount * 20 - qualityCount * 10));
  const isSafeSequence = hazards.length === 0 && correctStepCount === 6;

  // AISC 303-22 Section 7.13.1.1: Plumbness L/500, capped at 25 mm toward building line (exterior) or 50 mm
  const plumbLimitH500Mm = (input.buildingHeightM * 1000) / 500;
  const plumbMaxCapMm = input.isExteriorColumn ? 25 : 50;
  const governingPlumbLimitMm = Math.min(plumbLimitH500Mm, plumbMaxCapMm);
  const plumbPass = input.measuredOutOfPlumbMm <= governingPlumbLimitMm;

  return {
    isSafeSequence,
    sequenceScorePct: isSafeSequence ? 100 : Math.min(90, rawScore),
    correctStepCount,
    hazards,
    plumbLimitH500Mm,
    plumbMaxCapMm,
    governingPlumbLimitMm,
    plumbPass,
  };
}

/* ============================================================================
 * 2. CORROSION SECTION-LOSS & CAPACITY DECAY ENGINE (LAB #22 — ISO 9223)
 * ========================================================================== */

export type IsoCorrosivityClass = 'C2_LOW' | 'C3_MEDIUM' | 'C4_HIGH' | 'C5_MARINE' | 'CX_EXTREME';

export const ISO_CORROSIVITY_RATES: Record<
  IsoCorrosivityClass,
  { rateMmPerYr: number; labelFa: string; labelEn: string; envFa: string }
> = {
  C2_LOW: {
    rateMmPerYr: 0.015,
    labelFa: 'C2 — خورندگی کم (داخلی/روستایی خشک)',
    labelEn: 'C2 — Low (Dry Rural / Unheated Indoor)',
    envFa: 'مناطق خشک روستایی یا سوله‌های سرپوشیده غیرمرطوب',
  },
  C3_MEDIUM: {
    rateMmPerYr: 0.04,
    labelFa: 'C3 — خورندگی متوسط (شهری و صنعتی سبک)',
    labelEn: 'C3 — Medium (Urban / Light Industrial)',
    envFa: 'محیط شهری با آلودگی متوسط SO₂ یا نواحی ساحلی کم‌نمک',
  },
  C4_HIGH: {
    rateMmPerYr: 0.07,
    labelFa: 'C4 — خورندگی زیاد (صنعتی سنگین و ساحلی)',
    labelEn: 'C4 — High (Industrial / Coastal)',
    envFa: 'شهرک‌های صنعتی شیمیایی، استخرها و نواحی ساحلی مرطوب',
  },
  C5_MARINE: {
    rateMmPerYr: 0.15,
    labelFa: 'C5 — خورندگی بسیار زیاد (دریایی/پتروشیمی)',
    labelEn: 'C5 — Very High (Marine / Aggressive Industrial)',
    envFa: 'اسکله‌ها، بنادر جنوبی و واحدهای پتروشیمی با کلراید بالا',
  },
  CX_EXTREME: {
    rateMmPerYr: 0.25,
    labelFa: 'CX — خورندگی بحرانی (فراساحلی / پاشش آب دریا)',
    labelEn: 'CX — Extreme (Offshore Splash Zone)',
    envFa: 'ناحیه جزرومد سکوهای دریایی و محیط‌های اسیدی شدید',
  },
};

export interface CorrosionDecayInput {
  bfMm: number; // Initial flange width (mm)
  tfMm: number; // Initial flange thickness (mm)
  hwMm: number; // Clear web depth (mm)
  twMm: number; // Initial web thickness (mm)
  FyMpa: number;
  EMpa?: number;
  corrosivityClass: IsoCorrosivityClass;
  customRateMmPerYr?: number; // Optional override (mm/yr per exposed face)
  coatingLifeYears: number; // Years coating protects steel before breakdown
  serviceYears: number; // Total service age (years)
  exposedBothFaces: boolean; // True = corrosion attacks both faces (2 * dt), false = single face
}

export interface CorrosionYearPoint {
  year: number;
  areaRetentionPct: number;
  mpRetentionPct: number;
  ixRetentionPct: number;
}

export interface CorrosionDecayResult {
  ratePerFaceMmYr: number;
  effectiveUnprotectedYears: number;
  thicknessLossTotalMm: number; // Total loss per plate (2*dt if both faces, else dt)
  tfRemMm: number;
  twRemMm: number;
  isPerforated: boolean; // True if web or flange reduced to <= 0.5 mm
  initialAreaMm2: number;
  remainingAreaMm2: number;
  areaLossPct: number;
  initialIxCm4: number;
  remainingIxCm4: number;
  ixLossPct: number;
  initialMpKnm: number;
  remainingMpKnm: number;
  mpLossPct: number;
  initialFlangeSlenderness: number; // bf / (2*tf)
  corrodedFlangeSlenderness: number; // bf / (2*tf_rem)
  lambdaPf: number; // 0.38 * sqrt(E/Fy)
  lambdaRf: number; // 1.0 * sqrt(E/Fy)
  initialCompactness: 'COMPACT' | 'NONCOMPACT' | 'SLENDER';
  corrodedCompactness: 'COMPACT' | 'NONCOMPACT' | 'SLENDER';
  compactnessDowngraded: boolean;
  timeline: CorrosionYearPoint[];
}

function calcISectionProps(bf: number, tf: number, hw: number, tw: number) {
  const safeTf = Math.max(0.2, tf);
  const safeTw = Math.max(0.2, tw);
  const A = 2 * bf * safeTf + hw * safeTw;
  const IxFlange = 2 * ((bf * Math.pow(safeTf, 3)) / 12 + bf * safeTf * Math.pow((hw + safeTf) / 2, 2));
  const IxWeb = (safeTw * Math.pow(hw, 3)) / 12;
  const Ix = IxFlange + IxWeb;
  const Zx = bf * safeTf * (hw + safeTf) + (safeTw * hw * hw) / 4;
  return { A, Ix, Zx };
}

function classifyFlange(lambda: number, lp: number, lr: number): 'COMPACT' | 'NONCOMPACT' | 'SLENDER' {
  if (lambda <= lp) return 'COMPACT';
  if (lambda <= lr) return 'NONCOMPACT';
  return 'SLENDER';
}

export function computeCorrosionDecay(input: CorrosionDecayInput): CorrosionDecayResult {
  assertPositive(input.bfMm, 'bfMm');
  assertPositive(input.tfMm, 'tfMm');
  assertPositive(input.hwMm, 'hwMm');
  assertPositive(input.twMm, 'twMm');
  assertPositive(input.FyMpa, 'FyMpa');
  assertNonNegative(input.coatingLifeYears, 'coatingLifeYears');
  assertNonNegative(input.serviceYears, 'serviceYears');

  const E = input.EMpa ?? 200000;
  assertPositive(E, 'EMpa');

  const ratePerFaceMmYr =
    input.customRateMmPerYr !== undefined
      ? input.customRateMmPerYr
      : ISO_CORROSIVITY_RATES[input.corrosivityClass].rateMmPerYr;
  assertNonNegative(ratePerFaceMmYr, 'ratePerFaceMmYr');

  const faceFactor = input.exposedBothFaces ? 2 : 1;
  const effectiveUnprotectedYears = Math.max(0, input.serviceYears - input.coatingLifeYears);
  const thicknessLossTotalMm = effectiveUnprotectedYears * ratePerFaceMmYr * faceFactor;

  const tfRemMm = Math.max(0, input.tfMm - thicknessLossTotalMm);
  const twRemMm = Math.max(0, input.twMm - thicknessLossTotalMm);
  const isPerforated = tfRemMm <= 0.5 || twRemMm <= 0.5;

  const init = calcISectionProps(input.bfMm, input.tfMm, input.hwMm, input.twMm);
  const rem = isPerforated
    ? { A: 0, Ix: 0, Zx: 0 }
    : calcISectionProps(input.bfMm, tfRemMm, input.hwMm, twRemMm);

  const initialMpKnm = (init.Zx * input.FyMpa) / 1e6;
  const remainingMpKnm = (rem.Zx * input.FyMpa) / 1e6;

  const areaLossPct = init.A > 0 ? ((init.A - rem.A) / init.A) * 100 : 100;
  const ixLossPct = init.Ix > 0 ? ((init.Ix - rem.Ix) / init.Ix) * 100 : 100;
  const mpLossPct = initialMpKnm > 0 ? ((initialMpKnm - remainingMpKnm) / initialMpKnm) * 100 : 100;

  const lambdaPf = 0.38 * Math.sqrt(E / input.FyMpa);
  const lambdaRf = 1.0 * Math.sqrt(E / input.FyMpa);
  const initialFlangeSlenderness = input.bfMm / (2 * input.tfMm);
  const corrodedFlangeSlenderness = tfRemMm > 0.5 ? input.bfMm / (2 * tfRemMm) : 999;

  const initialCompactness = classifyFlange(initialFlangeSlenderness, lambdaPf, lambdaRf);
  const corrodedCompactness = classifyFlange(corrodedFlangeSlenderness, lambdaPf, lambdaRf);
  const rank = { COMPACT: 0, NONCOMPACT: 1, SLENDER: 2 };
  const compactnessDowngraded = rank[corrodedCompactness] > rank[initialCompactness];

  // Generate 0..60 year timeline for live SVG chart
  const maxChartYr = Math.max(50, Math.ceil(input.serviceYears / 10) * 10);
  const timeline: CorrosionYearPoint[] = [];
  for (let yr = 0; yr <= maxChartYr; yr += 5) {
    const effYr = Math.max(0, yr - input.coatingLifeYears);
    const loss = effYr * ratePerFaceMmYr * faceFactor;
    const tfY = Math.max(0, input.tfMm - loss);
    const twY = Math.max(0, input.twMm - loss);
    if (tfY <= 0.5 || twY <= 0.5) {
      timeline.push({ year: yr, areaRetentionPct: 0, mpRetentionPct: 0, ixRetentionPct: 0 });
    } else {
      const pY = calcISectionProps(input.bfMm, tfY, input.hwMm, twY);
      timeline.push({
        year: yr,
        areaRetentionPct: (pY.A / init.A) * 100,
        mpRetentionPct: (pY.Zx / init.Zx) * 100,
        ixRetentionPct: (pY.Ix / init.Ix) * 100,
      });
    }
  }

  return {
    ratePerFaceMmYr,
    effectiveUnprotectedYears,
    thicknessLossTotalMm,
    tfRemMm,
    twRemMm,
    isPerforated,
    initialAreaMm2: init.A,
    remainingAreaMm2: rem.A,
    areaLossPct,
    initialIxCm4: init.Ix / 1e4,
    remainingIxCm4: rem.Ix / 1e4,
    ixLossPct,
    initialMpKnm,
    remainingMpKnm,
    mpLossPct,
    initialFlangeSlenderness,
    corrodedFlangeSlenderness,
    lambdaPf,
    lambdaRf,
    initialCompactness,
    corrodedCompactness,
    compactnessDowngraded,
    timeline,
  };
}

/* ============================================================================
 * 3. CYCLIC FATIGUE S-N DETAIL CATEGORIES (AISC 360-22 APPENDIX 3)
 * ========================================================================== */

export type FatigueDetailCategory = 'A' | 'B' | 'C' | 'D' | 'E' | 'E_PRIME';

export interface FatigueCategorySpec {
  id: FatigueDetailCategory;
  label: string;
  CfMpa3: number; // SI AISC Table A-3.1 constant (MPa^3)
  FthMpa: number; // Constant-Amplitude Fatigue Threshold (MPa)
  descriptionFa: string;
  descriptionEn: string;
}

// Exact AISC 360-22 Table A-3.1 Metric (MPa^3 & MPa) equivalents:
// C_f(SI) = C_f(US, ksi^3) * (6.894757)^3 = C_f(US) * 327.76
export const FATIGUE_CATEGORIES: Record<FatigueDetailCategory, FatigueCategorySpec> = {
  A: {
    id: 'A',
    label: 'A',
    CfMpa3: 8.19e12,
    FthMpa: 165,
    descriptionFa: 'فلز پایه سالم نوردشده بدون جوش و بدون سوراخ (لبه تمیز)',
    descriptionEn: 'Plain rolled base metal with clean edges, no welds/holes',
  },
  B: {
    id: 'B',
    label: 'B',
    CfMpa3: 3.93e12,
    FthMpa: 110,
    descriptionFa: 'جوش طولی پیوسته تیرورق یا اتصال پیچی اصطکاکی (Slip-Critical)',
    descriptionEn: 'Continuous longitudinal plate-girder web-to-flange weld or SC bolt joint',
  },
  C: {
    id: 'C',
    label: 'C',
    CfMpa3: 1.44e12,
    FthMpa: 69,
    descriptionFa: 'سخت‌کننده عرضی جوش‌شده به جان/بال یا اتصال کوتاه (<50 mm)',
    descriptionEn: 'Transverse stiffener welded to web/flange or short welded attachment (<50 mm)',
  },
  D: {
    id: 'D',
    label: 'D',
    CfMpa3: 7.21e11,
    FthMpa: 48,
    descriptionFa: 'اتصال جوشی طولی متوسط (50–100 mm) یا بریدگی با شعاع میانی',
    descriptionEn: 'Medium-length longitudinal welded attachment (50–100 mm)',
  },
  E: {
    id: 'E',
    label: 'E',
    CfMpa3: 3.61e11,
    FthMpa: 31,
    descriptionFa: 'انتهای ورق تقویتی (Cover Plate) جوش‌شده به بال (t ≤ 20 mm) — بسیار حساس!',
    descriptionEn: 'Terminated welded cover plate on flange (t ≤ 20 mm) — high stress concentration',
  },
  E_PRIME: {
    id: 'E_PRIME',
    label: "E'",
    CfMpa3: 1.28e11,
    FthMpa: 18,
    descriptionFa: 'انتهای ورق تقویتی ضخیم (t > 20 mm) یا جوش گوشه متناوب شدیداً بحرانی',
    descriptionEn: 'Thick welded cover plate termination (t > 20 mm) — severe notch detail',
  },
};

export interface FatigueAssessmentInput {
  category: FatigueDetailCategory;
  stressRangeMpa: number; // Applied Δσ = σ_max - σ_min (MPa)
  designCyclesN: number; // Required cycles N (e.g., 2_000_000)
}

export interface FatigueAssessmentResult {
  categorySpec: FatigueCategorySpec;
  allowableStressRangeFsrMpa: number; // max((Cf / N)^(1/3), Fth)
  isInfiniteLife: boolean; // True when Δσ <= Fth
  allowableCyclesN: number | null; // null if infinite life
  fatigueDcr: number; // Δσ / Fsr
  pass: boolean;
  minerDamageRatio: number; // N_design / N_allow (0 if infinite life)
}

export function computeFatigueAssessment(input: FatigueAssessmentInput): FatigueAssessmentResult {
  assertPositive(input.stressRangeMpa, 'stressRangeMpa');
  assertPositive(input.designCyclesN, 'designCyclesN');

  const spec = FATIGUE_CATEGORIES[input.category];
  const finiteFsr = Math.pow(spec.CfMpa3 / input.designCyclesN, 1 / 3);
  const allowableStressRangeFsrMpa = Math.max(finiteFsr, spec.FthMpa);

  const isInfiniteLife = input.stressRangeMpa <= spec.FthMpa;
  const allowableCyclesN = isInfiniteLife
    ? null
    : spec.CfMpa3 / Math.pow(input.stressRangeMpa, 3);
  const fatigueDcr = input.stressRangeMpa / allowableStressRangeFsrMpa;
  const minerDamageRatio =
    isInfiniteLife || allowableCyclesN === null
      ? 0
      : input.designCyclesN / allowableCyclesN;

  return {
    categorySpec: spec,
    allowableStressRangeFsrMpa,
    isInfiniteLife,
    allowableCyclesN,
    fatigueDcr,
    pass: fatigueDcr <= 1.0,
    minerDamageRatio,
  };
}

/* ============================================================================
 * 4. FIRE TEMPERATURE DEGRADATION (EN 1993-1-2) & AWS D1.1 NDT MATRIX
 * ========================================================================== */

export type FireProtectionType = 'UNPROTECTED' | 'INTUMESCENT_PAINT' | 'SFRM_SPRAY' | 'GYPSUM_BOARD';

export interface SteelFireInput {
  steelTempC: number; // Current steel temperature θ_a (20..900 °C)
  loadUtilizationMu0: number; // Fire-limit load ratio μ_0 = E_fi / R_d (0.15..0.90)
  sectionFactorHpAM1: number; // Section factor H_p / A (m^-1), typically 80..300
  protectionType: FireProtectionType;
}

export interface SteelFireResult {
  kyTheta: number; // Yield strength retention factor (EN 1993-1-2 Table 3.1)
  kETheta: number; // Elastic modulus retention factor (EN 1993-1-2 Table 3.1)
  criticalTempC: number; // Steel collapse temperature θ_cr for utilization μ_0
  estimatedFireRatingMin: number; // Approximate ISO-834 time to reach θ_cr (min)
  isSafeAtCurrentTemp: boolean; // kyTheta >= loadUtilizationMu0
  safetyMarginPct: number;
}

// Exact EN 1993-1-2 Table 3.1 lookup points for carbon structural steel
const EC3_FIRE_TABLE: Array<{ temp: number; ky: number; kE: number }> = [
  { temp: 20, ky: 1.0, kE: 1.0 },
  { temp: 100, ky: 1.0, kE: 1.0 },
  { temp: 200, ky: 1.0, kE: 0.9 },
  { temp: 300, ky: 1.0, kE: 0.8 },
  { temp: 400, ky: 1.0, kE: 0.7 },
  { temp: 500, ky: 0.78, kE: 0.6 },
  { temp: 600, ky: 0.47, kE: 0.31 },
  { temp: 700, ky: 0.23, kE: 0.13 },
  { temp: 800, ky: 0.11, kE: 0.09 },
  { temp: 900, ky: 0.06, kE: 0.0675 },
  { temp: 1000, ky: 0.04, kE: 0.045 },
];

export function interpolateEc3SteelFire(tempC: number): { kyTheta: number; kETheta: number } {
  if (!Number.isFinite(tempC) || tempC < 20 || tempC > 1000) {
    throw new Error(`Invalid input: steelTempC must be between 20 and 1000 °C (received ${tempC}).`);
  }
  for (let i = 0; i < EC3_FIRE_TABLE.length - 1; i++) {
    const a = EC3_FIRE_TABLE[i];
    const b = EC3_FIRE_TABLE[i + 1];
    if (tempC >= a.temp && tempC <= b.temp) {
      const t = (tempC - a.temp) / (b.temp - a.temp);
      return {
        kyTheta: a.ky + t * (b.ky - a.ky),
        kETheta: a.kE + t * (b.kE - a.kE),
      };
    }
  }
  return { kyTheta: 0.04, kETheta: 0.045 };
}

export function computeSteelFireAssessment(input: SteelFireInput): SteelFireResult {
  if (!Number.isFinite(input.steelTempC) || input.steelTempC < 20 || input.steelTempC > 1000) {
    throw new Error(`Invalid input: steelTempC must be between 20 and 1000 °C (received ${input.steelTempC}).`);
  }
  if (!Number.isFinite(input.loadUtilizationMu0) || input.loadUtilizationMu0 <= 0.05 || input.loadUtilizationMu0 > 0.99) {
    throw new Error(`Invalid input: loadUtilizationMu0 must be in (0.05, 0.99] (received ${input.loadUtilizationMu0}).`);
  }
  assertPositive(input.sectionFactorHpAM1, 'sectionFactorHpAM1');

  const { kyTheta, kETheta } = interpolateEc3SteelFire(input.steelTempC);

  // EN 1993-1-2 Eq. 4.22 closed-form critical temperature θ_cr for load utilization μ_0
  const mu = input.loadUtilizationMu0;
  const criticalTempC = 39.19 * Math.log(1 / (0.9674 * Math.pow(mu, 3.833)) - 1) + 482;

  // Educational ISO-834 fire-resistance duration estimate scaled by section factor & protection
  const baseUnprotectedMin = Math.max(8, (criticalTempC - 200) / (0.28 * input.sectionFactorHpAM1));
  const protectionMultiplier: Record<FireProtectionType, number> = {
    UNPROTECTED: 1.0,
    INTUMESCENT_PAINT: 4.5, // ~60–90 min typical
    SFRM_SPRAY: 6.5, // ~90–120+ min mineral spray
    GYPSUM_BOARD: 7.5, // ~120–180 min board encasement
  };
  const estimatedFireRatingMin = Math.min(240, baseUnprotectedMin * protectionMultiplier[input.protectionType]);

  const isSafeAtCurrentTemp = kyTheta >= mu;
  const safetyMarginPct = ((kyTheta - mu) / mu) * 100;

  return {
    kyTheta,
    kETheta,
    criticalTempC,
    estimatedFireRatingMin,
    isSafeAtCurrentTemp,
    safetyMarginPct,
  };
}

export interface NdtMethodSpec {
  code: 'VT' | 'PT' | 'MT' | 'UT' | 'RT';
  nameFa: string;
  nameEn: string;
  depthCapabilityFa: string;
  bestWeldTypesFa: string;
  limitationsFa: string;
}

export const AWS_NDT_METHODS: NdtMethodSpec[] = [
  {
    code: 'VT',
    nameFa: 'بازرسی چشمی (Visual Testing)',
    nameEn: 'Visual Testing (VT)',
    depthCapabilityFa: 'فقط سطح (۱۰۰٪ تمام جوش‌ها اجباری)',
    bestWeldTypesFa: 'تمامی جوش‌های گوشه و شیاری (کنترل بعد ساق، بریدگی کنار جوش، ترک سطحی و تخلخل باز)',
    limitationsFa: 'قادر به کشف عیوب زیرسطحی و عدم نفوذ ریشه نیست.',
  },
  {
    code: 'PT',
    nameFa: 'آزمون مایعات نافذ (Liquid Penetrant)',
    nameEn: 'Liquid Penetrant Testing (PT)',
    depthCapabilityFa: 'ناپیوستگی‌های باز به سطح (میکروترک سطحی)',
    bestWeldTypesFa: 'جوش‌های گوشه، فلزات غیرمغناطیسی (فولاد ضدزنگ) و ترک‌های پنجه جوش',
    limitationsFa: 'نیاز به سطح کاملاً تمیز بدون رنگ/چربی؛ عیوب زیرسطحی را نمی‌بیند.',
  },
  {
    code: 'MT',
    nameFa: 'آزمون ذرات مغناطیسی (Magnetic Particle)',
    nameEn: 'Magnetic Particle Testing (MT)',
    depthCapabilityFa: 'سطحی و بسیار نزدیک به سطح (تا ۲–۳ میلی‌متر)',
    bestWeldTypesFa: 'جوش‌های گوشه بحرانی و ریشه/پاس نهایی جوش‌های شیاری در فولادهای کربنی فرومغناطیس',
    limitationsFa: 'تنها برای مواد فرومغناطیس؛ برای ترک‌های عمیق درون ضخامت کافی نیست.',
  },
  {
    code: 'UT',
    nameFa: 'آزمون فراصوت (Ultrasonic Testing)',
    nameEn: 'Ultrasonic Testing (UT)',
    depthCapabilityFa: 'حجمی کامل (داخل ضخامت جوش) — بسیار حساس به ترک‌های صفحه‌ای',
    bestWeldTypesFa: 'جوش‌های شیاری نفوذ کامل (CJP) اتصالات خمشی لرزه‌ای و ضخامت‌سنجی خوردگی',
    limitationsFa: 'نیازمند اپراتور سطح ۲ مجرب و سطح صاف؛ بدون فیلم رادیوگرافی مگر در Phased Array (PAUT).',
  },
  {
    code: 'RT',
    nameFa: 'آزمون پرتونگاری (Radiographic Testing)',
    nameEn: 'Radiographic Testing (RT)',
    depthCapabilityFa: 'حجمی کامل با ثبت فیلم ماندگار — عالی برای تخلخل و سرباره',
    bestWeldTypesFa: 'جوش‌های لب‌به‌لب CJP مخازن، پل‌ها و وصله بال تیرها',
    limitationsFa: 'خطر تشعشع (نیاز به تخلیه کارگاه)، دسترسی از دو سمت لازم است و حساسیت کمتر به ترک‌های عمود بر پرتو.',
  },
];
