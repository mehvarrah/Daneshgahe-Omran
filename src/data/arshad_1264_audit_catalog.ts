import type { ArshadChoice, ArshadSubjectId } from './arshad_1264_exams';
import type { Pair } from './journey';

export type ArshadKeyAlignmentStatus =
  | 'matched_final'
  | 'matched_preliminary'
  | 'solved_from_booklet'
  | 'mismatch'
  | 'missing_in_pdf';

export type ArshadScientificStatus =
  | 'verified'
  | 'discrepancy_flagged'
  | 'unreviewed';

export type ArshadTranslationStatus =
  | 'bilingual'
  | 'en_stem_fa_solution'
  | 'fa_only';

export type AuditDifficulty = 'easy' | 'medium' | 'hard';

export interface ArshadSubjectFacultyBridge {
  readonly subjectId: ArshadSubjectId;
  readonly primaryFacultyId: string;
  readonly primaryLessonId: string;
  readonly secondaryLinks: readonly {
    readonly facultyId: string;
    readonly lessonId: string;
    readonly label: Pair;
  }[];
  /** Guided Learning Journey mission ID (core syllabus lesson/drill) */
  readonly coreJourneyMissionId: string;
  /** Equivalent modern Konkoor mission ID for step-by-step practice */
  readonly konkoorPracticeMissionId: string;
  /** Representative formula IDs in Konkoor Reverse Engineering */
  readonly formulaIds: readonly string[];
  readonly bridgeNote: Pair;
}

/**
 * Connects every Arshad 1264 exam subject — especially the 1394–1399 PDF booklet
 * archive (810 questions, 620 officially keyed) — directly to Daneshgahe Omran
 * Faculties, University Lessons, and Learning Journey missions.
 */
export const ARSHAD_SUBJECT_FACULTY_BRIDGE: Readonly<
  Record<ArshadSubjectId, ArshadSubjectFacultyBridge>
> = {
  english: {
    subjectId: 'english',
    primaryFacultyId: 'fac13',
    primaryLessonId: 'eng_msc_1264',
    secondaryLinks: [
      {
        facultyId: 'fac13',
        lessonId: 'eng_gen_c1_c2',
        label: ['واژگان آکادمیک C1–C2', 'Academic C1–C2 Vocabulary'],
      },
    ],
    coreJourneyMissionId: 'loads',
    konkoorPracticeMissionId: 'k1405_english',
    formulaIds: [],
    bridgeNote: [
      'متصل به دانشکدهٔ زبان تخصصی عمران (مسیر ۳ · ارشد ۱۲۶۴) و گام‌های واژگان در مسیر یادگیری.',
      'Linked to Faculty 13 (M.Sc. 1264 English Track) and Engineering English Journey missions.',
    ],
  },
  math: {
    subjectId: 'math',
    primaryFacultyId: 'fac12',
    primaryLessonId: 'f12_b1',
    secondaryLinks: [
      {
        facultyId: 'fac12',
        lessonId: 'f12_e1',
        label: ['معادلات دیفرانسیل', 'Differential Equations'],
      },
      {
        facultyId: 'fac12',
        lessonId: 'f12_c2',
        label: ['انتگرال‌های چندگانه', 'Multiple Integrals'],
      },
    ],
    coreJourneyMissionId: 'f12_b1',
    konkoorPracticeMissionId: 'k1405_math',
    formulaIds: [],
    bridgeNote: [
      'متصل به دانشکدهٔ ریاضیات مهندسی عمران (حسابان، سری‌ها و معادلات دیفرانسیل) و گام‌های ریاضی مسیر یادگیری.',
      'Linked to Faculty 12 (Engineering Mathematics & ODEs) and Calculus Journey stages.',
    ],
  },
  solids: {
    subjectId: 'solids',
    primaryFacultyId: 'fac02',
    primaryLessonId: 'f2_det_beams_nvm',
    secondaryLinks: [
      {
        facultyId: 'fac01',
        lessonId: 'f1_equilibrium',
        label: ['استاتیک و تعادل', 'Statics & Equilibrium'],
      },
      {
        facultyId: 'fac02',
        lessonId: 'f2_influence_lines',
        label: ['خطوط تأثیر', 'Influence Lines'],
      },
    ],
    coreJourneyMissionId: 'f2_det_beams_nvm',
    konkoorPracticeMissionId: 'k1405_solids',
    formulaIds: [],
    bridgeNote: [
      'متصل به دانشکده‌های استاتیک/مقاومت مصالح (CE-100) و تحلیل سازه (CE-200) و گام‌های تحلیل مسیر یادگیری.',
      'Linked to Faculties CE-100 & CE-200 (Mechanics & Structural Analysis) and Journey missions.',
    ],
  },
  geotech: {
    subjectId: 'geotech',
    primaryFacultyId: 'fac03',
    primaryLessonId: 'f3_consolidation',
    secondaryLinks: [
      {
        facultyId: 'fac03',
        lessonId: 'f3_lateral_pressure',
        label: ['فشار جانبی خاک', 'Lateral Earth Pressure'],
      },
      {
        facultyId: 'fac03',
        lessonId: 'f3_bearing',
        label: ['ظرفیت باربری پی', 'Bearing Capacity'],
      },
    ],
    coreJourneyMissionId: 'f3_consolidation',
    konkoorPracticeMissionId: 'k1405_geotech',
    formulaIds: [
      'geo-phase-relations',
      'geo-uscs-cu-cc',
      'geo-consolidation-time',
      'geo-rankine-lateral',
      'geo-terzaghi-bearing',
      'geo-pile-capacity',
    ],
    bridgeNote: [
      'متصل به دانشکدهٔ مکانیک خاک و مهندسی پی (CE-300) و شاخهٔ ژئوتکنیک مسیر یادگیری.',
      'Linked to Faculty CE-300 (Soil Mechanics & Foundations) and Geotech Journey stages.',
    ],
  },
  fluids: {
    subjectId: 'fluids',
    primaryFacultyId: 'fac08',
    primaryLessonId: 'f8_open_channel',
    secondaryLinks: [
      {
        facultyId: 'fac08',
        lessonId: 'f8_fluids',
        label: ['مکانیک سیالات پایه', 'Fluid Mechanics'],
      },
      {
        facultyId: 'fac08',
        lessonId: 'f8_hydraulics',
        label: ['هیدرولیک لوله', 'Pipe Hydraulics'],
      },
    ],
    coreJourneyMissionId: 'f8_open_channel',
    konkoorPracticeMissionId: 'k1405_fluids',
    formulaIds: [
      'fluids-hydrostatic-gate',
      'fluids-bernoulli-energy',
      'fluids-momentum-vane',
    ],
    bridgeNote: [
      'متصل به دانشکدهٔ مهندسی آب و محیط‌زیست (CE-800) و شاخهٔ سیالات و کانال باز مسیر یادگیری.',
      'Linked to Faculty CE-800 (Water & Hydraulics) and Fluids Journey stages.',
    ],
  },
  design: {
    subjectId: 'design',
    primaryFacultyId: 'fac06',
    primaryLessonId: 'f6_beams',
    secondaryLinks: [
      {
        facultyId: 'fac05',
        lessonId: 'f5_beam_design',
        label: ['بتن‌آرمه (تیر و برش)', 'RC Beam Design'],
      },
      {
        facultyId: 'fac04',
        lessonId: 'f4_curves',
        label: ['راه‌سازی و قوس‌ها', 'Highway Curves'],
      },
    ],
    coreJourneyMissionId: 'f6_beams',
    konkoorPracticeMissionId: 'k1405_design',
    formulaIds: [],
    bridgeNote: [
      'متصل به دانشکده‌های فولاد (CE-600)، بتن‌آرمه (CE-500) و راه‌سازی (CE-400) و گام‌های طراحی مسیر یادگیری.',
      'Linked to Steel (CE-600), Concrete (CE-500), Roads (CE-400) Faculties & Journey missions.',
    ],
  },
};

export interface ScientificAuditItem {
  readonly questionId: string;
  readonly year: 1405;
  readonly bookletCode: '132A';
  readonly subjectId: 'geotech';
  readonly questionNumber: number;
  readonly pdfPage: number;
  readonly hasFigure: boolean;
  readonly figureRef?: string;
  readonly optionsCount: 4;
  readonly optionsVerified: boolean;
  readonly officialKey: ArshadChoice;
  /** Strictly separate from scientificStatus */
  readonly keyAlignmentStatus: 'matched_final';
  /** Presence of solution text NEVER grants verified status; requires independent calculation/check */
  readonly scientificStatus: 'verified' | 'discrepancy_flagged';
  readonly independentCalculationFa: string;
  readonly independentCalculationEn: string;
  readonly units: string;
  readonly availableLanguages: readonly ('fa' | 'en')[];
  readonly translationStatus: ArshadTranslationStatus;
  readonly difficulty: AuditDifficulty;
  readonly targetSeconds: number;
  readonly facultyId: string;
  readonly lessonId: string;
  readonly relatedFormulaIds: readonly string[];
  readonly discrepancyRefFa?: string;
  readonly discrepancyRefEn?: string;
  readonly discrepancyReasonFa?: string;
  readonly discrepancyReasonEn?: string;
}

/**
 * Phase 7 Deep-Audited Pilot Package:
 * 1405 (Booklet 132A · Final Sanjesh Key) — Soil Mechanics & Foundation Engineering (Q56–Q70, 15 items).
 * Every item has been independently checked for page, figure, options, official key, independent calculation,
 * SI units, honest translation status, difficulty, target solve time, university lesson, and formula links.
 * Discrepancies are explicitly flagged with booklet reference and engineering rationale.
 */
export const PHASE7_PILOT_PACKAGE_META = {
  packageId: 'pkg_1405_geotech_q56_q70',
  year: 1405 as const,
  bookletCode: '132A',
  subjectId: 'geotech' as const,
  fromQuestion: 56,
  toQuestion: 70,
  title: [
    'بستهٔ نمونهٔ پایش علمی: مکانیک خاک و پی‌سازی کنکور ۱۴۰۵ (سؤالات ۵۶ تا ۷۰ · دفترچه 132A)',
    'Pilot Scientific Audit Package: 1405 Geotechnics (Q56–Q70 · Booklet 132A)',
  ] as Pair,
  auditedDate: '2026-12-25',
};

export const PHASE7_PILOT_AUDIT_ITEMS: readonly ScientificAuditItem[] = [
  {
    questionId: 'q_1405_56',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 56,
    pdfPage: 13,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 4,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل مفهومی استاندارد ASTM D1194: آزمایش بارگذاری صفحه (PLT) منحنی فشار-نشست برجا تولید می‌کند که مستقیماً مدول عکس‌العمل بستر k_s = q/Δ و ظرفیت باربری مجاز را می‌دهد (نه زاویهٔ اصطکاک یا وزن مخصوص مستقیم). کلید ۴ تأیید شد.',
    independentCalculationEn:
      'ASTM D1194 conceptual verification: Plate Load Test yields an in-situ stress-settlement curve directly providing subgrade modulus k_s = q/Δ and bearing capacity. Key 4 verified.',
    units: 'kN/m³ (k_s), kPa (q)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 45,
    facultyId: 'fac03',
    lessonId: 'f3_site_investigation',
    relatedFormulaIds: ['geo-elastic-settlement-ratio', 'geo-terzaghi-bearing'],
  },
  {
    questionId: 'q_1405_57',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 57,
    pdfPage: 13,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 2,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل ASTM D2487 (USCS): با ریزدانهٔ F200 = 10% (در بازهٔ مرزی 5% تا 12%)، خاک ماسه‌ای الزاماً نماد دوگانهٔ {SW|SP}-{SM|SC} می‌گیرد. نماد SM-SC تنها برای ریزدانهٔ بالای 12% و محدودهٔ 4 ≤ PI ≤ 7 تعریف می‌شود. بنابراین گزینهٔ ۲ ناممکن و تأییدشده است.',
    independentCalculationEn:
      'ASTM D2487 (USCS) verification: 10% fines falls in the 5%–12% borderline range requiring dual symbols {SW|SP}-{SM|SC}. SM-SC applies only when fines > 12% and 4 <= PI <= 7. Key 2 verified.',
    units: '% (passing #200)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 60,
    facultyId: 'fac03',
    lessonId: 'f3_classification',
    relatedFormulaIds: ['geo-uscs-cu-cc'],
  },
  {
    questionId: 'q_1405_58',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 58,
    pdfPage: 13,
    hasFigure: true,
    figureRef: 'دفترچه 132A · ص ۱۳ · شکل سؤال ۵۸ (g1405_q58)',
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 4,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'محاسبهٔ مستقل رانکین: φ = 30° ⇒ K_a = tan²(45° − 15°) = 1/3 و √K_a = 1/√3 = 0.57735. در تاج دیوار (z = 0): σ_a = q·K_a − 2·c·√K_a = 8.5 kPa ⇒ q/3 − 2(10)(0.57735) = 8.5 ⇒ q/3 = 20.047 ⇒ q = 60.14 kN/m² ≈ 60. کلید ۴ تأیید شد.',
    independentCalculationEn:
      'Independent Rankine check: φ = 30° -> K_a = 1/3, sqrt(K_a) = 0.57735. At z = 0: q/3 - 2(10)(0.57735) = 8.5 -> q = 60.14 kN/m² ≈ 60. Key 4 verified.',
    units: 'kN/m², kPa, deg',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'medium',
    targetSeconds: 95,
    facultyId: 'fac03',
    lessonId: 'f3_lateral_pressure',
    relatedFormulaIds: ['geo-rankine-lateral'],
  },
  {
    questionId: 'q_1405_59',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 59,
    pdfPage: 14,
    hasFigure: true,
    figureRef: 'دفترچه 132A · ص ۱۴ · شکل سؤال ۵۹ (g1405_q59)',
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 1,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل مستقل پروفیل دولایه: لایهٔ بالا φ1 = 30° ⇒ K_a1 = 0.333، لایهٔ پایین φ2 = 36° ⇒ K_a2 = tan²(27°) = 0.260 < K_a1 ⇒ در مرز z = 2 m تنش افقی مؤثر پرش کاهشی به داخل دارد. زیر سطح آب γ′ = γ_sat − γ_w = 9 < 16 kN/m³ و K_a2 کوچک‌تر است، پس شیب dσ′_h/dz = γ′·K_a2 = 2.34 بسیار کمتر از 16×0.333 = 5.33 است. منطبق با شکل ۱.',
    independentCalculationEn:
      'Independent two-layer check: K_a1 = 0.333 > K_a2 = 0.260 causes an inward drop at z = 2 m; below GWT, dσ′_h/dz = 9×0.260 = 2.34 kPa/m < 5.33 kPa/m above. Matches diagram (1).',
    units: 'kPa, kN/m³, m',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'medium',
    targetSeconds: 85,
    facultyId: 'fac03',
    lessonId: 'f3_lateral_pressure',
    relatedFormulaIds: ['geo-rankine-lateral', 'geo-effective-stress'],
  },
  {
    questionId: 'q_1405_60',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 60,
    pdfPage: 14,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 4,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'محاسبهٔ مستقل تحکیم یک‌بعدی ترزاقی: برای U = 50% مقدار T_v = 0.197 ثابت است؛ t = T_v·H_dr²/C_v. با دوطرفه شدن زهکشی H_dr2 = H_dr1/2 و C_v2 = C_v1/2 ⇒ t2/t1 = (0.5)² / 0.5 = 0.5 ⇒ t2 = 6 × 0.5 = 3 ماه. کلید ۴ دقیق و تأییدشده است.',
    independentCalculationEn:
      'Independent Terzaghi 1D consolidation check: constant U = 50% -> T_v constant -> t2/t1 = (H_dr2/H_dr1)²·(C_v1/C_v2) = (0.5)²/0.5 = 0.5 -> t2 = 3 months. Key 4 verified.',
    units: 'month, m²/s',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 65,
    facultyId: 'fac03',
    lessonId: 'f3_consolidation',
    relatedFormulaIds: ['geo-consolidation-time'],
  },
  {
    questionId: 'q_1405_61',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 61,
    pdfPage: 14,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 1,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'محاسبهٔ مستقل ظرفیت باربری کوتاه‌مدت (φ_u = 0) برای پی سطحی (D_f = 0): N_γ = 0 و q = γ·D_f = 0 ⇒ q_u = s_c·c_u·N_c مستقل از وزن مخصوص γ است. کاهش ۵۰٪ در c_u دقیقاً باعث کاهش ۵۰٪ در q_u می‌شود و تغییر ۱۰٪ در γ بی‌اثر است. کلید ۱ تأیید شد.',
    independentCalculationEn:
      'Independent undrained bearing check (φ_u = 0, D_f = 0): N_γ = 0 and q = 0 -> q_u = s_c·c_u·N_c is independent of γ. Halving c_u reduces q_u by exactly 50%. Key 1 verified.',
    units: 'kPa, %',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 70,
    facultyId: 'fac03',
    lessonId: 'f3_bearing',
    relatedFormulaIds: ['geo-terzaghi-bearing'],
  },
  {
    questionId: 'q_1405_62',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 62,
    pdfPage: 14,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 3,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل مفهومی پی‌های عمیق: پایین رفتن تراز آب زیرزمینی در لایهٔ ریزدانه موجب افزایش تنش مؤثر (Δσ′ = γ_w·Δh_w) و تحکیم خاک اطراف شمع نسبت به بدنهٔ شمع می‌شود که نیروی کشش رو به پایین (اصطکاک منفی / downdrag) ایجاد می‌کند. کلید ۳ تأیید شد.',
    independentCalculationEn:
      'Deep foundation verification: GWT drawdown in fine-grained soil raises effective stress and causes surrounding soil settlement relative to the pile, inducing negative skin friction (downdrag). Key 3 verified.',
    units: 'conceptual (kN/m²)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 45,
    facultyId: 'fac03',
    lessonId: 'f3_piles',
    relatedFormulaIds: ['geo-pile-capacity', 'geo-effective-stress'],
  },
  {
    questionId: 'q_1405_63',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 63,
    pdfPage: 14,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 2,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل رفتاری شمع کوبشی در رس اشباع: حین کوبش Δu > 0 باعث افت موقت σ′ می‌شود؛ با گذشت زمان و استهلاک فشار حفره‌ای اضافی (تحکیم شعاعی و تیکسوتروپی)، σ′ و مقاومت جداره افزایش می‌یابد (پدیدهٔ Pile Setup). کلید ۲ تأیید شد.',
    independentCalculationEn:
      'Driven pile behavior in saturated clay: dissipation of driving-induced excess pore pressure (+Δu) increases radial effective stress and shaft capacity over time (pile setup). Key 2 verified.',
    units: 'conceptual (kPa)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 50,
    facultyId: 'fac03',
    lessonId: 'f3_piles',
    relatedFormulaIds: ['geo-pile-capacity', 'geo-effective-stress'],
  },
  {
    questionId: 'q_1405_64',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 64,
    pdfPage: 15,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 1,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل شاخص دانه‌بندی در خاک‌های درشت‌دانه (Youd 1973 / Das): با ثابت ماندن شکل ذرات، افزایش C_u = D60/D10 یعنی گسترده‌تر شدن توزیع اندازهٔ دانه‌ها؛ دانه‌های ریزتر فضاهای خالی بین دانه‌های درشت را پر کرده و هر دو حد e_max و e_min کاهش می‌یابند. کلید ۱ تأیید شد.',
    independentCalculationEn:
      'Granular packing verification (Youd 1973): for constant particle angularity, higher C_u = D60/D10 means wider gradation so smaller grains fill voids between larger grains, reducing e_max. Key 1 verified.',
    units: 'dimensionless (C_u, e_max)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'medium',
    targetSeconds: 55,
    facultyId: 'fac03',
    lessonId: 'f3_gradation',
    relatedFormulaIds: ['geo-uscs-cu-cc', 'geo-phase-relations'],
  },
  {
    questionId: 'q_1405_65',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 65,
    pdfPage: 15,
    hasFigure: true,
    figureRef: 'دفترچه 132A · ص ۱۵ · شکل سؤال ۶۵ (g1405_q65)',
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 4,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'discrepancy_flagged',
    independentCalculationFa:
      'محاسبهٔ مستقل پایداری شیروانی (φ_u = 0): M_d = W·d = 2100 × 3 = 6300 kN·m/m و طول قوس L = R·θ = 12 × (π/2) = 18.85 m. با مقادیر چاپ‌شده در شکل دفترچه (c_u = 6 kPa): M_r = 12 × 18.85 × 6 = 1357.2 ⇒ FS = 1357.2 / 6300 = 0.215 (نه ۲٫۱۵!). تنها با فرض خطای چاپی ۱۰ برابری (c_u = 60 kPa) مقدار FS = 2.154 ≈ 2.15 (گزینهٔ ۴) به دست می‌آید.',
    independentCalculationEn:
      'Independent undrained slope check: M_d = 2100×3 = 6300 kN·m/m, L = 12×(π/2) = 18.85 m. Using printed c_u = 6 kPa yields FS = 0.215 (10× below key 2.15); reaching 2.15 requires c_u = 60 kPa.',
    units: 'kN/m, m, kPa, dimensionless (FS)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'hard',
    targetSeconds: 120,
    facultyId: 'fac03',
    lessonId: 'f3_slope_stability',
    relatedFormulaIds: ['geo-mohr-coulomb-shear'],
    discrepancyRefFa: 'دفترچه رسمی سنجش ۱۴۰۵ (کد 132A)، صفحه ۱۵، برچسب‌های شکل سؤال ۶۵',
    discrepancyRefEn: 'Official 1405 Sanjesh Booklet (Code 132A), p. 15, Q65 figure labels',
    discrepancyReasonFa:
      'مغایرت عددی در برچسب چسبندگی چاپ‌شدهٔ دفترچه: با مقدار چاپ‌شدهٔ c_u = 6 kPa ضریب اطمینان ۰٫۲۱۵ به دست می‌آید که ۱۰ برابر کمتر از کلید رسمی (۲٫۱۵) است؛ نیاز به یادداشت اصلاحی صریح (c_u = 60 kPa) پیش از تأیید علمی.',
    discrepancyReasonEn:
      'Numerical print discrepancy on booklet figure: printed c_u = 6 kPa yields FS = 0.215 (10× smaller than official key 2.15). Requires explicit errata note (c_u = 60 kPa) before scientific sign-off.',
  },
  {
    questionId: 'q_1405_66',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 66,
    pdfPage: 15,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 2,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'محاسبهٔ مستقل بقای حجم جامدات: V_s = V1 / (1 + e1) = 100 / (1 + 1) = 50 m³. با کاهش ۵۰٪ نسبت منافذ، e2 = 0.5 ⇒ V2 = V_s·(1 + e2) = 50 × 1.5 = 75 m³. کلید ۲ دقیق و تأییدشده است.',
    independentCalculationEn:
      'Independent phase relation check: V_s = 100/(1+1) = 50 m³; with 50% reduction in e, e2 = 0.5 -> V2 = 50×(1+0.5) = 75 m³. Key 2 verified.',
    units: 'm³, dimensionless (e)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 45,
    facultyId: 'fac03',
    lessonId: 'f3_phase',
    relatedFormulaIds: ['geo-phase-relations'],
  },
  {
    questionId: 'q_1405_67',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 67,
    pdfPage: 15,
    hasFigure: true,
    figureRef: 'دفترچه 132A · ص ۱۵ · شکل سؤال ۶۷ (g1405_q67)',
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 4,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل مستقل دایرهٔ مور تنش: در حالت سکون σ_h = K_0·σ_v < σ_v (دایرهٔ II). با حرکت دیوار به سمت خاک (مقاوم)، σ_v ثابت می‌ماند و σ_h افزایش یافته از σ_v عبور می‌کند تا دایرهٔ سمت راست σ_v به پوش گسیختگی مماس شود (دایرهٔ IV). کلید ۴ تأیید شد.',
    independentCalculationEn:
      'Independent Mohr circle check: holding σ_v constant while pushing the wall into the backfill raises σ_h past σ_v until the right-side circle (IV) touches the Mohr-Coulomb failure envelope. Key 4 verified.',
    units: 'kPa (σ, τ)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'medium',
    targetSeconds: 60,
    facultyId: 'fac03',
    lessonId: 'f3_lateral_pressure',
    relatedFormulaIds: ['geo-mohr-coulomb-shear', 'geo-rankine-lateral'],
  },
  {
    questionId: 'q_1405_68',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 68,
    pdfPage: 15,
    hasFigure: true,
    figureRef: 'دفترچه 132A · ص ۱۵ · شکل سؤال ۶۸ (g1405_q68)',
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 2,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'discrepancy_flagged',
    independentCalculationFa:
      'محاسبهٔ مستقل: L = 200 / cos(30°) = 230.94 m، i = sin(30°) = 0.5، سرعت دارسی v_d = k·i = 5 × 0.5 = 2.5 m/s ⇒ t = L / v_d = 92.38 s ≈ 90 s (گزینهٔ ۲). اما از نظر فیزیکی-مهندسی زمان حرکت واقعی ذرهٔ آب تابع سرعت تراوشی v_s = v_d / n است در حالی که تخلخل n در صورت سؤال داده نشده (و k = 5 m/s برای خاک غیرواقعی است).',
    independentCalculationEn:
      'Independent check: L = 200/cos(30°) = 230.94 m, i = 0.5, Darcy velocity v_d = 2.5 m/s -> t = 92.38 s ≈ 90 s (Key 2). However, actual pore-water travel time requires seepage velocity v_s = v_d / n, yet porosity n is omitted from the exam statement.',
    units: 'm, m/s, s, deg',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'medium',
    targetSeconds: 95,
    facultyId: 'fac03',
    lessonId: 'f3_permeability',
    relatedFormulaIds: ['geo-seepage-force'],
    discrepancyRefFa: 'دفترچه رسمی سنجش ۱۴۰۵ (کد 132A)، صفحه ۱۵، سؤال ۶۸ (فرض سرعت دارسی به‌جای سرعت تراوشی)',
    discrepancyRefEn: 'Official 1405 Sanjesh Booklet (Code 132A), p. 15, Q68 (Darcy vs. seepage velocity)',
    discrepancyReasonFa:
      'صورت سؤال تخلخل (n) را ذکر نکرده و کلید رسمی (۹۰ ثانیه) با سرعت ظاهری دارسی v_d = k·i محاسبه شده است؛ در مکانیک خاک دقیق، زمان رسیدن آب باید با سرعت واقعی تراوش v_s = k·i/n سنجیده شود (و مقدار k = 5 m/s غیرفیزیکی است). نیازمند درج تذکر علمی کنار راه‌حل.',
    discrepancyReasonEn:
      'Porosity n is omitted and official key (90 s) relies on discharge velocity v_d = ki instead of true seepage velocity v_s = ki/n (and k = 5 m/s is non-physical for soil). Flagged for explicit scientific caveat.',
  },
  {
    questionId: 'q_1405_69',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 69,
    pdfPage: 16,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 1,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل استاندارد ASTM D2435 (آزمایش ادومتر): نمونهٔ رسی طی کل آزمایش غوطه‌ور در آب و کاملاً اشباع (S = 100%) نگه داشته می‌شود؛ با بارگذاری، آب خارج شده و w و e کاهش و γ_d افزایش می‌یابند. کلید ۱ تأیید شد.',
    independentCalculationEn:
      'ASTM D2435 oedometer verification: specimen remains submerged at S = 100% throughout consolidation while water content w and void ratio e decrease and dry unit weight increases. Key 1 verified.',
    units: '% (S = 100%)',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 40,
    facultyId: 'fac03',
    lessonId: 'f3_consolidation',
    relatedFormulaIds: ['geo-phase-relations', 'geo-consolidation-settlement'],
  },
  {
    questionId: 'q_1405_70',
    year: 1405,
    bookletCode: '132A',
    subjectId: 'geotech',
    questionNumber: 70,
    pdfPage: 16,
    hasFigure: false,
    optionsCount: 4,
    optionsVerified: true,
    officialKey: 3,
    keyAlignmentStatus: 'matched_final',
    scientificStatus: 'verified',
    independentCalculationFa:
      'کنترل استاندارد تراکم پراکتور (ASTM D698/D1557): افزایش انرژی تراکم w_opt را کاهش و γ_d,max را افزایش می‌دهد و G_s ذاتی کانی ثابت است؛ اما در آزمایش تراکم هرگز نمی‌توان با افزایش ضربات تمام هوای محبوس را خارج کرد و به منحنی ZAV (S = 100%) رسید. گزینهٔ ۳ نادرست و کلید تأییدشده است.',
    independentCalculationEn:
      'Proctor compaction verification (ASTM D698/D1557): higher energy lowers w_opt, raises γ_d,max, and leaves G_s unchanged, but mechanical compaction can never expel 100% of air to reach the ZAV curve. Option 3 is false; key verified.',
    units: 'kN/m³, %',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    difficulty: 'easy',
    targetSeconds: 50,
    facultyId: 'fac03',
    lessonId: 'f3_compaction',
    relatedFormulaIds: ['geo-phase-relations'],
  },
];
