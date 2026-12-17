/**
 * Phase 7: Categorized SI Problem Bank (20 Problems across Ch. 1–14),
 * Interactive Self-Assessment Exams (Diagnostic, Midterm, Final — 24 Questions),
 * 9 Official Course Mastery Competencies, Verified Standards/Manuals, & Software Exercises.
 *
 * SCIENTIFIC INTEGRITY POLICY:
 * - Every numerical scenario uses SI units and is explicitly flagged `isHypotheticalData: true` («داده آموزشی فرضی»).
 * - Textbook references and engineering design standards/manuals are strictly separated.
 * - Only official, verifiable HTTPS publisher/agency URLs are included (zero fabricated DOIs or links).
 */

import type { FluidTrackId, FluidWorkbenchTabId } from './types';

export type FluidProblemCategory =
  | 'conceptual'
  | 'numerical'
  | 'combined'
  | 'diagram_sketch'
  | 'civil_applied';

export type FluidProblemDifficulty = 'foundation' | 'standard' | 'challenge';

export interface FluidPracticeProblem {
  id: string;
  code: string;
  chapterNumber: number;
  chapterId: string;
  category: FluidProblemCategory;
  difficulty: FluidProblemDifficulty;
  isHypotheticalData: boolean;
  titleFa: string;
  titleEn: string;
  promptFa: string;
  promptEn: string;
  formulaLatex: string;
  /** Optional numeric interactive checker (SI value & tolerance %) */
  numericCheck?: {
    targetLabelFa: string;
    targetLabelEn: string;
    expectedValue: number;
    unit: string;
    tolerancePct: number;
  };
  /** Strictly separated from problem prompt — hidden until requested */
  solutionStepsFa: string[];
  sanityCheckFa: string;
  commonTrapFa: string;
  liveWorkbenchTab?: FluidWorkbenchTabId;
}

export interface FluidExamQuestion {
  id: string;
  chapterNumber: number;
  chapterId: string;
  questionFa: string;
  questionEn: string;
  formulaLatex?: string;
  optionsFa: [string, string, string, string];
  optionsEn: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationFa: string;
  explanationEn: string;
  misconceptionTagFa: string;
}

export interface FluidSelfAssessmentExam {
  id: 'diag_prereq' | 'midterm_ch01_07' | 'final_ch08_14';
  code: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  scopeChapters: number[];
  recommendedMinutes: number;
  passPct: number;
  questions: FluidExamQuestion[];
}

export interface FluidMasteryCompetency {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  chapterNumbers: number[];
  problemIds: string[];
  examQuestionIds: string[];
}

export interface FluidOfficialStandardRef {
  id: string;
  kind: 'international_standard' | 'agency_manual' | 'iran_guideline';
  code: string;
  titleFa: string;
  titleEn: string;
  organization: string;
  editionOrYear: string;
  scopeFa: string;
  scopeEn: string;
  separationNoteFa: string;
  separationNoteEn: string;
  chapters: number[];
  officialUrl: string;
}

export interface FluidSoftwareExercise {
  softwareId: string;
  softwareName: string;
  scope: 'core_support' | 'intro_optional';
  chapterNumbers: number[];
  prerequisiteFa: string;
  prerequisiteEn: string;
  taskTitleFa: string;
  taskTitleEn: string;
  stepsFa: string[];
  deliverableFa: string;
  deliverableEn: string;
  boundaryReminderFa: string;
  officialDocsUrl: string;
}

// ============================================================================
// 1. CATEGORIZED SI PROBLEM BANK (20 PROBLEMS ACROSS ALL 14 CHAPTERS)
// ============================================================================
export const FLUID_PROBLEM_BANK: FluidPracticeProblem[] = [
  {
    id: 'prob_01_head_vs_pressure',
    code: 'PR-01',
    chapterNumber: 1,
    chapterId: 'fm_ch01',
    category: 'conceptual',
    difficulty: 'foundation',
    isHypotheticalData: false,
    titleFa: 'تمایز فشار (Pa)، هد فشاری (m) و انرژی ویژه بر واحد جرم (J/kg)',
    titleEn: 'Distinguishing Pressure (Pa), Pressure Head (m), and Specific Energy (J/kg)',
    promptFa:
      'چرا دو لوله حاوی آب (SG = 1.0) و نفت خام (SG = 0.85) در فشار گیج یکسان 200 kPa، ارتفاع پیزومتری (هد فشاری) یکسانی ندارند؟ تفاوت ابعادی p، p/ρ و p/γ را دقیق توضیح دهید.',
    promptEn:
      'Why do two pipes carrying water (SG = 1.0) and crude oil (SG = 0.85) at the same gage pressure of 200 kPa exhibit different piezometric pressure heads? Contrast dimensions of p, p/ρ, and p/γ.',
    formulaLatex: 'h_p = \\frac{p}{\\gamma} = \\frac{p}{\\rho g}\\;[\\text{m}], \\qquad e_p = \\frac{p}{\\rho}\\;[\\text{J/kg}]',
    solutionStepsFa: [
      'فشار p دارای بعد نیرو بر سطح [M L⁻¹ T⁻²] و واحد Pa است، اما هد فشاری h_p = p/γ دارای بعد طول [L] و واحد متر از همان سیال است.',
      'برای آب: h_p,w = 200 / 9.81 = 20.39 m ستون آب؛ برای نفت (γ = 0.85 × 9.81 = 8.34 kN/m³): h_p,oil = 200 / 8.34 = 23.98 m ستون نفت.',
      'کمیت p/ρ انرژی جریانی بر واحد جرم با واحد m²/s² یا J/kg است؛ جمع زدن مستقیم kPa با متر هد بدون تبدیل واحد کاملاً نامعتبر است.',
    ],
    sanityCheckFa: 'سیال سبک‌تر برای تولید همان فشار 200 kPa به ستون بلندتری نیاز دارد (23.98 m > 20.39 m).',
    commonTrapFa: 'مخلوط کردن مستقیم فشار (kPa) و هد (m) در معادله برنولی یا استفاده از γ آب برای سیال غیرآبی.',
    liveWorkbenchTab: 'manometer_continuity',
  },
  {
    id: 'prob_02_couette_viscosity',
    code: 'PR-02',
    chapterNumber: 2,
    chapterId: 'fm_ch02',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'نیروی برشی لزج بین دو صفحه موازی (جریان کوئت)',
    titleEn: 'Viscous Shear Force Between Parallel Plates (Couette Flow)',
    promptFa:
      'داده آموزشی فرضی: صفحه‌ای با مساحت A = 0.50 m² با سرعت ثابت V = 2.0 m/s روی لایه نازک روغن نیوتنی به ضخامت h = 2.5 mm و لزجت دینامیکی μ = 0.080 Pa·s حرکت می‌کند. نیروی افقی لازم برای حفظ سرعت ثابت (بر حسب N) چقدر است؟',
    promptEn:
      'Synthetic educational data: A plate of area A = 0.50 m² slides at V = 2.0 m/s over a 2.5 mm Newtonian oil film (μ = 0.080 Pa·s). Find the required horizontal drag force in N.',
    formulaLatex: '\\tau = \\mu\\frac{du}{dy} \\approx \\mu\\frac{V}{h}, \\qquad F = \\tau A',
    numericCheck: {
      targetLabelFa: 'نیروی برشی F',
      targetLabelEn: 'Shear Force F',
      expectedValue: 32.0,
      unit: 'N',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'فرضیات: سیال نیوتنی، جریان آرام پایا، توزیع سرعت خطی در فاصله بسیار کوچک h = 2.5 mm = 0.0025 m و شرط عدم لغزش روی هر دو مرز.',
      'تنش برشی: τ = μ (V / h) = 0.080 × (2.0 / 0.0025) = 64.0 Pa (N/m²).',
      'نیروی کل: F = τ × A = 64.0 × 0.50 = 32.0 N.',
    ],
    sanityCheckFa: 'تبدیل میلی‌متر به متر حیاتی است؛ اگر h = 2.5 m گذاشته می‌شد، نیرو ۱۰۰۰ برابر کوچک‌تر و غیرمنطقی می‌شد.',
    commonTrapFa: 'فراموش کردن تبدیل mm به m (خطای ضریب 10³) یا استفاده از لزجت سینماتیکی ν به‌جای μ.',
  },
  {
    id: 'prob_03_vertical_sluice_gate',
    code: 'PR-03',
    chapterNumber: 3,
    chapterId: 'fm_ch03',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'نیروی هیدرواستاتیکی بر دریچه مستطیلی قائم هم‌تراز سطح آب',
    titleEn: 'Hydrostatic Force on a Flush Vertical Rectangular Gate',
    promptFa:
      'داده آموزشی فرضی: یک دریچه مستطیلی قائم به عرض b = 2.0 m و ارتفاع L = 3.0 m به‌گونه‌ای نصب شده که لبه بالایی آن دقیقاً هم‌تراز سطح آزاد آب (γ = 9.81 kN/m³) است. برآیند نیروی هیدرواستاتیکی F_R (بر حسب kN) چقدر است؟',
    promptEn:
      'Synthetic educational data: A vertical rectangular gate (b = 2.0 m, L = 3.0 m) has its top edge flush with the water surface (γ = 9.81 kN/m³). Compute the resultant hydrostatic force F_R in kN.',
    formulaLatex: 'F_R = \\gamma h_c A, \\qquad y_p = y_c + \\frac{I_{xc}}{y_c A} = \\frac{2}{3}L',
    numericCheck: {
      targetLabelFa: 'نیروی برآیند F_R',
      targetLabelEn: 'Resultant Force F_R',
      expectedValue: 88.29,
      unit: 'kN',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'مساحت دریچه A = b × L = 2.0 × 3.0 = 6.0 m² و عمق مرکز هندسی h_c = L / 2 = 1.50 m.',
      'نیروی برآیند: F_R = γ h_c A = 9.81 × 1.50 × 6.0 = 88.29 kN.',
      'مرکز فشار: y_p = 1.50 + (2×3³/12) / (1.50×6.0) = 1.50 + 0.50 = 2.00 m = (2/3)L از سطح آزاد.',
    ],
    sanityCheckFa: 'منشور فشار مثلثی است: مساحت مثلث فشار = 0.5 × (9.81 × 3) × 3 = 44.145 kN/m، ضرب در عرض 2 m می‌شود 88.29 kN.',
    commonTrapFa: 'قرار دادن نقطه اثر نیرو در مرکز هندسی (1.5 m) به‌جای مرکز فشار (2.0 m)، که لنگر واژگونی را ۳۳٪ دست‌کم می‌گیرد.',
    liveWorkbenchTab: 'gate_buoyancy',
  },
  {
    id: 'prob_04_utube_manometer',
    code: 'PR-04',
    chapterNumber: 3,
    chapterId: 'fm_ch03',
    category: 'civil_applied',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'قرائت مانومتر U شکل جیوه‌ای متصل به مخزن ذخیره آب',
    titleEn: 'Mercury U-Tube Manometer Reading on a Water Storage Tank',
    promptFa:
      'داده آموزشی فرضی: مخزن باز ذخیره آب دارای عمق h = 4.0 m است (γ_w = 9.81 kN/m³). یک مانومتر U شکل با سیال سنجش جیوه (SG_m = 13.6) در تراز کف مخزن متصل شده و شاخه دیگر آن به اتمسفر باز است. اختلاف تراز دو شاخه جیوه Δh_m (بر حسب mm) چقدر است؟',
    promptEn:
      'Synthetic educational data: An open water tank has depth h = 4.0 m (γ_w = 9.81 kN/m³). A mercury U-tube manometer (SG_m = 13.6) connects at the tank bottom datum. Find the mercury deflection Δh_m in mm.',
    formulaLatex: 'p_{\\text{base}} = \\gamma_w h = \\gamma_m \\Delta h_m \\implies \\Delta h_m = \\frac{h}{SG_m}',
    numericCheck: {
      targetLabelFa: 'انحراف جیوه Δh_m',
      targetLabelEn: 'Mercury Deflection Δh_m',
      expectedValue: 294.1,
      unit: 'mm',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'فشار گیج در کف مخزن: p_g = γ_w h = 9.81 × 4.0 = 39.24 kPa.',
      'تعادل هیدرواستاتیکی در تراز مبنا: γ_m Δh_m = γ_w h ⇒ Δh_m = 4.0 / 13.6 = 0.2941 m.',
      'تبدیل به میلی‌متر: Δh_m = 294.1 mm.',
    ],
    sanityCheckFa: 'چون جیوه ۱۳.۶ برابر سنگین‌تر از آب است، ستون جیوه باید بسیار کوتاه‌تر از ۴ متر باشد (~0.29 m).',
    commonTrapFa: 'ضرب کردن عمق در SG_m به‌جای تقسیم، یا اشتباه گرفتن فشار گیج با فشار مطلق هنگام باز بودن هر دو طرف به اتمسفر.',
    liveWorkbenchTab: 'manometer_continuity',
  },
  {
    id: 'prob_05_streamline_sketch',
    code: 'PR-05',
    chapterNumber: 4,
    chapterId: 'fm_ch04',
    category: 'diagram_sketch',
    difficulty: 'foundation',
    isHypotheticalData: false,
    titleFa: 'ترسیم و تفسیر خطوط جریان، تراکم خطوط و شتاب همرفتی در نازل همگرا',
    titleEn: 'Sketching Streamlines & Interpreting Convective Acceleration in a Nozzle',
    promptFa:
      'در یک نازل همگرای پایا (∂V/∂t = 0) که قطر آن به نصف کاهش می‌یابد، الگوی خطوط جریان را رسم کنید و توضیح دهید چرا با وجود پایا بودن جریان، ذره سیال دچار شتاب مثبت می‌شود.',
    promptEn:
      'Sketch streamlines in a steady converging nozzle where diameter halves, and explain why a fluid particle accelerates despite ∂V/∂t = 0.',
    formulaLatex: 'a_s = \\underbrace{\\frac{\\partial V}{\\partial t}}_{0} + V\\frac{\\partial V}{\\partial s} > 0, \\qquad \\frac{V_2}{V_1} = \\left(\\frac{D_1}{D_2}\\right)^2 = 4',
    solutionStepsFa: [
      'در جریان پایا، خطوط جریان، خطوط مسیر و خطوط رگه بر هم منطبق‌اند و هیچ دو خط جریانی یکدیگر را قطع نمی‌کنند.',
      'با نصف شدن قطر، سطح مقطع یک‌چهارم می‌شود؛ بنابراین خطوط جریان به هم نزدیک‌تر (متراکم‌تر) می‌شوند و سرعت ۴ برابر می‌گردد.',
      'اگرچه شتاب محلی ∂V/∂t در هر نقطه ثابت برابر صفر است، ذره سیال هنگام حرکت از ناحیه کم‌سرعت به ناحیه پرسرعت دچار شتاب همرفتی V(∂V/∂s) > 0 می‌شود.',
    ],
    sanityCheckFa: 'هد سرعتی متناسب با V² است، بنابراین نصف شدن قطر هد سرعتی را ۱۶ برابر افزایش می‌دهد.',
    commonTrapFa: 'تصور اشتباه اینکه «جریان پایا به معنای شتاب صفر است».',
    liveWorkbenchTab: 'manometer_continuity',
  },
  {
    id: 'prob_06_convective_accel',
    code: 'PR-06',
    chapterNumber: 4,
    chapterId: 'fm_ch04',
    category: 'numerical',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'محاسبه شتاب همرفتی در میدان سرعت یک‌بعدی پایا',
    titleEn: 'Convective Acceleration in a 1D Steady Velocity Field',
    promptFa:
      'داده آموزشی فرضی: سرعت در محور یک مجرای همگرای پایا با رابطه u(x) = 3 + 4x (بر حسب m/s و x بر حسب m) تغییر می‌کند. شتاب ذره سیال a_x در مقطع x = 0.50 m (بر حسب m/s²) چقدر است؟',
    promptEn:
      'Synthetic educational data: Centerline velocity in a steady converging duct is u(x) = 3 + 4x (m/s, x in m). Compute fluid acceleration a_x at x = 0.50 m in m/s².',
    formulaLatex: 'a_x = \\frac{\\partial u}{\\partial t} + u\\frac{\\partial u}{\\partial x}',
    numericCheck: {
      targetLabelFa: 'شتاب همرفتی a_x',
      targetLabelEn: 'Convective Accel. a_x',
      expectedValue: 20.0,
      unit: 'm/s²',
      tolerancePct: 1,
    },
    solutionStepsFa: [
      'جریان پایاست، پس ∂u/∂t = 0.',
      'در x = 0.50 m داریم: u = 3 + 4(0.50) = 5.0 m/s و مشتق مکانی ∂u/∂x = 4.0 s⁻¹.',
      'شتاب همرفتی: a_x = u (∂u/∂x) = 5.0 × 4.0 = 20.0 m/s².',
    ],
    sanityCheckFa: 'ابعاد: (m/s) × (1/s) = m/s²؛ حدود 2g که برای نازل مهندسی کاملاً معقول است.',
    commonTrapFa: 'اکتفا به مشتق مکانی ∂u/∂x = 4 و فراموش کردن ضرب آن در سرعت u(x).',
    liveWorkbenchTab: 'manometer_continuity',
  },
  {
    id: 'prob_07_continuity_reducer',
    code: 'PR-07',
    chapterNumber: 5,
    chapterId: 'fm_ch05',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'معادله پیوستگی حجمی در تبدیل کاهنده خط انتقال آب',
    titleEn: 'Volumetric Continuity in a Water Main Reducer',
    promptFa:
      'داده آموزشی فرضی: آب با دبی Q = 120 L/s (0.12 m³/s) از لوله با قطر داخلی D₁ = 300 mm وارد تبدیل کاهنده به قطر D₂ = 150 mm می‌شود. سرعت متوسط در لوله خروجی V₂ (بر حسب m/s) چقدر است؟',
    promptEn:
      'Synthetic educational data: Water flows at Q = 120 L/s (0.12 m³/s) from a 300 mm pipe into a 150 mm reducer. Compute average exit velocity V₂ in m/s.',
    formulaLatex: 'Q = A_1 V_1 = A_2 V_2 \\implies V_2 = \\frac{4Q}{\\pi D_2^2}',
    numericCheck: {
      targetLabelFa: 'سرعت خروجی V₂',
      targetLabelEn: 'Exit Velocity V₂',
      expectedValue: 6.79,
      unit: 'm/s',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'فرضیات: جریان پایا، تراکم‌ناپذیر (ρ ثابت) و لوله پر.',
      'مساحت مقطع خروجی: A₂ = π (0.15)² / 4 = 0.01767 m².',
      'سرعت خروجی: V₂ = 0.12 / 0.01767 = 6.79 m/s (۴ برابر سرعت ورودی V₁ = 1.70 m/s).',
    ],
    sanityCheckFa: 'V₂ = 6.79 m/s بسیار بالاست و در طراحی واقعی شبکه آبرسانی (محدوده مجاز 0.6 تا 2.5 m/s) باعث افت و فرسایش شدید می‌شود.',
    commonTrapFa: 'قرار دادن شعاع به‌جای قطر یا جا گذاشتن تبدیل L/s به m³/s (تقسیم بر 1000).',
    liveWorkbenchTab: 'manometer_continuity',
  },
  {
    id: 'prob_08_venturi_bernoulli',
    code: 'PR-08',
    chapterNumber: 6,
    chapterId: 'fm_ch06',
    category: 'combined',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'افت فشار در گلوگاه ونتوری افقی و بررسی محدودیت برنولی',
    titleEn: 'Throat Pressure Drop in a Horizontal Venturi Meter',
    promptFa:
      'داده آموزشی فرضی: آب (ρ = 998 kg/m³) با دبی Q = 50 L/s از یک ونتوری افقی با قطر ورودی D₁ = 200 mm و قطر گلوگاه D₂ = 100 mm عبور می‌کند. با فرض جریان ایده‌آل بی‌افت، اختلاف فشار p₁ − p₂ (بر حسب kPa) چقدر است؟',
    promptEn:
      'Synthetic educational data: Water (ρ = 998 kg/m³) flows at Q = 50 L/s through a horizontal Venturi (D₁ = 200 mm, D₂ = 100 mm). Neglecting losses, find pressure drop p₁ − p₂ in kPa.',
    formulaLatex: 'p_1 - p_2 = \\frac{1}{2}\\rho\\left(V_2^2 - V_1^2\\right), \\qquad V_2 = 4V_1',
    numericCheck: {
      targetLabelFa: 'اختلاف فشار p₁ − p₂',
      targetLabelEn: 'Pressure Drop Δp',
      expectedValue: 18.96,
      unit: 'kPa',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'فرضیات برنولی: جریان پایا، تراکم‌ناپذیر، بی‌اصطکاک، بدون پمپ/توربین و در امتداد یک خط جریان افقی (z₁ = z₂).',
      'سرعت‌ها: A₁ = π(0.20)²/4 = 0.03142 m² ⇒ V₁ = 0.050/0.03142 = 1.592 m/s و V₂ = 4 V₁ = 6.366 m/s.',
      'اختلاف فشار: Δp = 0.5 × 998 × (6.366² − 1.592²) = 499 × 37.995 = 18960 Pa = 18.96 kPa.',
    ],
    sanityCheckFa: 'اگر فشار ورودی p₁ کمتر از 18.96 kPa باشد، فشار گلوگاه منفی (خلأ) شده و خطر کاویتاسیون باید نسبت به p_v بررسی شود.',
    commonTrapFa: 'استفاده از (V₂ − V₁)² به‌جای (V₂² − V₁²)، که خطای جبری بسیار رایج است.',
    liveWorkbenchTab: 'venturi_cavitation',
  },
  {
    id: 'prob_09_bernoulli_limits',
    code: 'PR-09',
    chapterNumber: 6,
    chapterId: 'fm_ch06',
    category: 'conceptual',
    difficulty: 'foundation',
    isHypotheticalData: false,
    titleFa: 'محدودیت‌های کاربرد معادله برنولی و تمایز آن با معادله انرژی',
    titleEn: 'Validity Limits of Bernoulli Equation vs. General Energy Equation',
    promptFa:
      'در سه حالت زیر، آیا استفاده از معادله برنولی کلاسیک مجاز است؟ (الف) خط انتقال ۲۰۰ متری با پمپ، (ب) عبور از میان پرش هیدرولیکی، (ج) فاصله کوتاه همگرای ورودی ونتوری در رینولدز بالا.',
    promptEn:
      'Is classical Bernoulli valid in: (a) a 200 m pumped pipeline, (b) across a hydraulic jump, (c) the short converging cone of a high-Re Venturi?',
    formulaLatex: '\\frac{p_1}{\\gamma} + \\alpha_1\\frac{V_1^2}{2g} + z_1 + h_p = \\frac{p_2}{\\gamma} + \\alpha_2\\frac{V_2^2}{2g} + z_2 + h_t + h_L',
    solutionStepsFa: [
      '(الف) غیرمجاز: هم کار مکانیکی پمپ (h_p) و هم افت اصطکاکی در طول ۲۰۰ متر (h_L) وجود دارد؛ باید از معادله کامل انرژی استفاده شود.',
      '(ب) غیرمجاز: در پرش هیدرولیکی اتلاف شدید انرژی مکانیکی به گرما و تلاطم (ΔE) رخ می‌دهد؛ حل از طریق مومنتوم ویژه انجام می‌شود.',
      '(ج) تقریباً مجاز (با ضریب تخلیه C_d ≈ 0.98): طول همگرا کوتاه است و گرادیان فشار مطلوب مانع جدایش جریان می‌شود.',
    ],
    sanityCheckFa: 'معادله برنولی حالت خاص معادله انرژی بدون پمپ، بدون توربین و بدون افت اصطکاکی/موضعی است.',
    commonTrapFa: 'به کار بردن برنولی بین دو طرف پرش هیدرولیکی یا دو طرف یک شیر نیمه‌باز و نادیده گرفتن افت شدید هد.',
    liveWorkbenchTab: 'venturi_cavitation',
  },
  {
    id: 'prob_10_pipe_bend_thrust',
    code: 'PR-10',
    chapterNumber: 7,
    chapterId: 'fm_ch07',
    category: 'civil_applied',
    difficulty: 'challenge',
    isHypotheticalData: true,
    titleFa: 'طراحی تکیه‌گاه بتنی (Thrust Block) برای زانویی افقی ۹۰ درجه',
    titleEn: 'Concrete Thrust Block Force on a 90° Horizontal Pipe Bend',
    promptFa:
      'داده آموزشی فرضی: خط لوله افقی با قطر یکنواخت D = 400 mm، دبی Q = 400 L/s آب (ρ = 998 kg/m³) را تحت فشار گیج p = 250 kPa از یک زانویی ۹۰ درجه عبور می‌دهد. از افت هد صرف‌نظر شود. برآیند نیروی وارد از سیال به زانویی R (بر حسب kN) چقدر است؟',
    promptEn:
      'Synthetic educational data: A horizontal 90° uniform bend (D = 400 mm) carries Q = 400 L/s of water (ρ = 998 kg/m³) at p = 250 kPa gage. Neglecting losses, find resultant thrust R in kN.',
    formulaLatex: 'F_x = pA + \\rho Q V, \\qquad F_y = pA + \\rho Q V, \\qquad R = \\sqrt{F_x^2 + F_y^2}',
    numericCheck: {
      targetLabelFa: 'برآیند نیروی رانش R',
      targetLabelEn: 'Resultant Thrust R',
      expectedValue: 46.23,
      unit: 'kN',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'مساحت مقطع A = π(0.40)²/4 = 0.12566 m² و سرعت V = Q/A = 0.40/0.12566 = 3.183 m/s.',
      'سهم فشار گیج در هر راستا: pA = 250 × 0.12566 = 31.42 kN؛ سهم شار مومنتوم: ρQV = 0.998 × 0.40 × 3.183 = 1.27 kN.',
      'مؤلفه‌های نیروی سیال بر زانویی: F_x = F_y = 31.42 + 1.27 = 32.69 kN ⇒ R = √2 × 32.69 = 46.23 kN در راستای نیمساز بیرونی زانویی.',
    ],
    sanityCheckFa: 'توجه کنید در خطوط لوله تحت فشار عمرانی، بیش از ۹۵٪ نیروی تکیه‌گاه بتنی ناشی از فشار هیدرواستاتیکی pA است نه فقط مومنتوم!',
    commonTrapFa: 'حذف نیروی فشار pA در حجم کنترل یا استفاده از فشار مطلق به‌جای فشار گیج (که نیروی اتمسفر روی بدنه بیرونی را دو بار حساب می‌کند).',
    liveWorkbenchTab: 'momentum_bend',
  },
  {
    id: 'prob_11_froude_model_scale',
    code: 'PR-11',
    chapterNumber: 8,
    chapterId: 'fm_ch08',
    category: 'numerical',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'تشابه فرود برای مدل آزمایشگاهی سرریز سد با مقیاس ۱:۲۵',
    titleEn: 'Froude Similitude for a 1:25 Dam Spillway Hydraulic Model',
    promptFa:
      'داده آموزشی فرضی: مدل هیدرولیکی یک سرریز با مقیاس هندسی L_r = L_p / L_m = 25 ساخته شده است. اگر دبی سیلاب طرح در نمونه واقعی Q_p = 500 m³/s باشد، دبی مورد نیاز در آزمایشگاه Q_m (بر حسب L/s) چقدر است؟',
    promptEn:
      'Synthetic educational data: A 1:25 geometric scale spillway model represents a prototype flood Q_p = 500 m³/s. Find the required laboratory discharge Q_m in L/s under Froude similarity.',
    formulaLatex: 'Fr_m = Fr_p \\implies Q_r = \\frac{Q_p}{Q_m} = L_r^{5/2}',
    numericCheck: {
      targetLabelFa: 'دبی مدل آزمایشگاهی Q_m',
      targetLabelEn: 'Model Discharge Q_m',
      expectedValue: 160,
      unit: 'L/s',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'در جریان‌های دارای سطح آزاد (سرریز، کانال، پرش هیدرولیکی)، نیروی ثقل حاکم است و عدد فرود باید یکسان باشد.',
      'نسبت دبی: Q_r = V_r A_r = L_r^{1/2} × L_r^2 = L_r^{5/2} = 25^{2.5} = 3125.',
      'دبی مدل: Q_m = 500 / 3125 = 0.160 m³/s = 160 L/s.',
    ],
    sanityCheckFa: '160 L/s در محدوده ظرفیت پمپاژ آزمایشگاه‌های هیدرولیک دانشگاهی است؛ تشابه هم‌زمان رینولدز و فرود با آب عملاً غیرممکن است.',
    commonTrapFa: 'استفاده از L_r² به‌جای L_r^{5/2} یا فراموش کردن تبدیل m³/s به L/s.',
    liveWorkbenchTab: 'drag_similitude',
  },
  {
    id: 'prob_12_darcy_weisbach_hf',
    code: 'PR-12',
    chapterNumber: 9,
    chapterId: 'fm_ch09',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'محاسبه افت هد اصطکاکی اصلی با معادله دارسی–ویسباخ',
    titleEn: 'Major Friction Head Loss via Darcy–Weisbach Equation',
    promptFa:
      'داده آموزشی فرضی: خط لوله‌ای به طول L = 500 m و قطر داخلی D = 250 mm آب را با سرعت متوسط V = 2.0 m/s انتقال می‌دهد. با فرض ضریب اصطکاک دارسی f = 0.020 (g = 9.81 m/s²)، افت هد اصطکاکی اصلی h_f (بر حسب m) چقدر است؟',
    promptEn:
      'Synthetic educational data: A 500 m pipeline (D = 250 mm) conveys water at V = 2.0 m/s with Darcy friction factor f = 0.020. Compute major friction head loss h_f in m.',
    formulaLatex: 'h_f = f\\frac{L}{D}\\frac{V^2}{2g}',
    numericCheck: {
      targetLabelFa: 'افت هد اصطکاکی h_f',
      targetLabelEn: 'Friction Head Loss h_f',
      expectedValue: 8.15,
      unit: 'm',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'نسبت طول به قطر: L/D = 500 / 0.25 = 2000.',
      'هد سرعتی: V²/(2g) = 2.0² / (2 × 9.81) = 0.2039 m.',
      'افت اصطکاکی: h_f = 0.020 × 2000 × 0.2039 = 8.155 m (شیب هیدرولیکی S_f = 16.3 m/km).',
    ],
    sanityCheckFa: 'برای لوله 250 mm با سرعت 2 m/s، شیب اصطکاک حدود 16 متر در کیلومتر از نظر مهندسی کاملاً معقول و کمی بالا است.',
    commonTrapFa: 'اشتباه گرفتن ضریب اصطکاک فنینگ (f_F = f/4) با ضریب دارسی، یا قرار دادن قطر بر حسب میلی‌متر بدون تبدیل به متر.',
    liveWorkbenchTab: 'pipe_egl_moody',
  },
  {
    id: 'prob_13_egl_hgl_sketch',
    code: 'PR-13',
    chapterNumber: 10,
    chapterId: 'fm_ch10',
    category: 'diagram_sketch',
    difficulty: 'standard',
    isHypotheticalData: false,
    titleFa: 'قواعد رسم EGL و HGL در خط انتقال دارای پمپ، شیر و نقطه اوج توپوگرافی',
    titleEn: 'Rules for Sketching EGL & HGL with Pump, Valve, and Topographic Summit',
    promptFa:
      'در یک خط انتقال با قطر ثابت که دارای پمپ در ابتدا، یک نقطه اوج در میانه مسیر و یک شیر در انتها است، رفتار خطوط EGL و HGL را در هر بخش شرح دهید و بگویید عبور HGL از زیر محور لوله چه خطری دارد.',
    promptEn:
      'Describe EGL and HGL behavior across a uniform pipeline containing an upstream pump, a mid-route summit, and a downstream valve, and explain the risk when HGL drops below the pipe centerline.',
    formulaLatex: '\\text{EGL} = z + \\frac{p}{\\gamma} + \\frac{V^2}{2g}, \\qquad \\text{HGL} = \\text{EGL} - \\frac{V^2}{2g}',
    solutionStepsFa: [
      'در طول لوله با قطر ثابت، EGL همواره به اندازه ثابت V²/(2g) بالاتر از HGL قرار دارد و هر دو در جهت جریان با شیب S_f = h_f/L افت می‌کنند.',
      'در محل پمپ، هر دو خط EGL و HGL جهش ناگهانی رو به بالا به اندازه H_p دارند؛ در محل شیر، افت ناگهانی رو به پایین به اندازه K_L V²/(2g) رخ می‌دهد.',
      'اگر HGL در نقطه اوج زیر محور لوله بیفتد، فشار گیج منفی (خلأ) می‌شود که باعث ورود هوا/آلودگی از درزها یا رسیدن به فشار بخار و کاویتاسیون (گسست ستون آب) می‌گردد.',
    ],
    sanityCheckFa: 'بدون وجود پمپ، خط EGL هرگز نمی‌تواند در جهت جریان بالا برود (قانون دوم ترمودینامیک)، اما HGL در یک واگرایی (افزایش قطر) می‌تواند بالا برود.',
    commonTrapFa: 'کشیدن EGL افقی روی لوله اصطکاک‌دار یا تصور اینکه HGL هرگز نمی‌تواند افزایش یابد.',
    liveWorkbenchTab: 'pipe_egl_moody',
  },
  {
    id: 'prob_14_pump_shaft_power',
    code: 'PR-14',
    chapterNumber: 10,
    chapterId: 'fm_ch10',
    category: 'combined',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'محاسبه توان محوری پمپ ایستگاه پمپاژ آب',
    titleEn: 'Shaft Power of a Water Pumping Station',
    promptFa:
      'داده آموزشی فرضی: یک ایستگاه پمپاژ باید دبی Q = 80 L/s آب (γ = 9.81 kN/m³) را با هد کل پمپ H_p = 30.0 m (شامل اختلاف تراز و افت‌ها) تأمین کند. اگر راندمان پمپ η = 80% باشد، توان محوری ورودی به پمپ (بر حسب kW) چقدر است؟',
    promptEn:
      'Synthetic educational data: A pumping station delivers Q = 80 L/s of water (γ = 9.81 kN/m³) at total dynamic head H_p = 30.0 m with pump efficiency η = 80%. Compute shaft power in kW.',
    formulaLatex: 'P_{\\text{water}} = \\gamma Q H_p, \\qquad P_{\\text{shaft}} = \\frac{\\gamma Q H_p}{\\eta}',
    numericCheck: {
      targetLabelFa: 'توان محوری پمپ P_shaft',
      targetLabelEn: 'Pump Shaft Power',
      expectedValue: 29.43,
      unit: 'kW',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'تبدیل دبی: Q = 80 L/s = 0.080 m³/s.',
      'توان هیدرولیکی منتقل‌شده به آب: P_water = γ Q H_p = 9.81 × 0.080 × 30.0 = 23.544 kW.',
      'توان محوری مورد نیاز با لحاظ راندمان: P_shaft = 23.544 / 0.80 = 29.43 kW.',
    ],
    sanityCheckFa: 'توان ورودی به پمپ همیشه باید بزرگ‌تر از توان مفید داده‌شده به سیال باشد (29.43 kW > 23.54 kW).',
    commonTrapFa: 'ضرب کردن توان آبی در راندمان η به‌جای تقسیم بر آن (که برای توربین درست است نه پمپ!).',
    liveWorkbenchTab: 'pipe_egl_moody',
  },
  {
    id: 'prob_15_manning_si_channel',
    code: 'PR-15',
    chapterNumber: 11,
    chapterId: 'fm_ch11',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'محاسبه دبی جریان یکنواخت در کانال مستطیلی بتنی با رابطه مانینگ (SI)',
    titleEn: 'Uniform Open-Channel Discharge via SI Manning Equation',
    promptFa:
      'داده آموزشی فرضی: یک کانال مستطیلی بتنی (n = 0.015) به عرض کف b = 4.0 m و شیب طولی S₀ = 0.0009 دارای جریان یکنواخت با عمق y = 1.50 m است. دبی عبوری کانال Q (بر حسب m³/s) چقدر است؟',
    promptEn:
      'Synthetic educational data: A rectangular concrete channel (n = 0.015, b = 4.0 m, S₀ = 0.0009) flows uniformly at depth y = 1.50 m. Calculate discharge Q in m³/s.',
    formulaLatex: 'Q = \\frac{1}{n} A R_h^{2/3} S_0^{1/2}, \\qquad R_h = \\frac{A}{P}',
    numericCheck: {
      targetLabelFa: 'دبی کانال Q',
      targetLabelEn: 'Channel Discharge Q',
      expectedValue: 10.83,
      unit: 'm³/s',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'مساحت مقطع خیس‌شده: A = b y = 4.0 × 1.50 = 6.00 m²؛ محیط خیس‌شده: P = b + 2y = 4.0 + 3.0 = 7.00 m.',
      'شعاع هیدرولیکی: R_h = A / P = 6.00 / 7.00 = 0.8571 m ⇒ R_h^{2/3} = 0.9023.',
      'رابطه مانینگ در SI (ضریب 1.0 نه 1.49): Q = (1 / 0.015) × 6.00 × 0.9023 × √0.0009 = 400 × 0.9023 × 0.03 = 10.83 m³/s.',
    ],
    sanityCheckFa: 'سرعت متوسط V = Q/A = 1.80 m/s بوده و برای کانال بتنی بدون فرسایش کاملاً مناسب است.',
    commonTrapFa: 'وارد کردن ضریب آمریکایی 1.49 در محاسبات SI یا قرار دادن عمق y به‌جای شعاع هیدرولیکی R_h در کانال غیرعریض.',
    liveWorkbenchTab: 'open_channel_jump',
  },
  {
    id: 'prob_16_critical_depth_rect',
    code: 'PR-16',
    chapterNumber: 11,
    chapterId: 'fm_ch11',
    category: 'numerical',
    difficulty: 'foundation',
    isHypotheticalData: true,
    titleFa: 'تعیین عمق بحرانی و حداقل انرژی مخصوص در کانال مستطیلی',
    titleEn: 'Critical Depth & Minimum Specific Energy in a Rectangular Channel',
    promptFa:
      'داده آموزشی فرضی: دبی Q = 18.0 m³/s از یک کانال مستطیلی به عرض b = 3.0 m عبور می‌کند (g = 9.81 m/s²). عمق بحرانی y_c (بر حسب m) چقدر است؟',
    promptEn:
      'Synthetic educational data: A discharge of Q = 18.0 m³/s flows through a 3.0 m wide rectangular channel (g = 9.81 m/s²). Find critical depth y_c in m.',
    formulaLatex: 'q = \\frac{Q}{b}, \\qquad y_c = \\left(\\frac{q^2}{g}\\right)^{1/3}, \\qquad E_{\\min} = \\frac{3}{2}y_c',
    numericCheck: {
      targetLabelFa: 'عمق بحرانی y_c',
      targetLabelEn: 'Critical Depth y_c',
      expectedValue: 1.54,
      unit: 'm',
      tolerancePct: 1.5,
    },
    solutionStepsFa: [
      'دبی در واحد عرض: q = Q / b = 18.0 / 3.0 = 6.00 m²/s.',
      'عمق بحرانی: y_c = (6.00² / 9.81)^{1/3} = (3.6697)^{1/3} = 1.542 m.',
      'حداقل انرژی مخصوص در این مقطع: E_min = 1.5 × 1.542 = 2.313 m.',
    ],
    sanityCheckFa: 'در عمق بحرانی داریم V_c = q/y_c = 3.89 m/s و Fr = V_c / √(g y_c) = 3.89 / 3.89 = 1.00 دقیق.',
    commonTrapFa: 'به کار بردن فرمول y_c = (q²/g)^{1/3} برای کانال ذوزنقه‌ای (که باید از شرط Q²T / (gA³) = 1 حل شود).',
    liveWorkbenchTab: 'open_channel_jump',
  },
  {
    id: 'prob_17_hydraulic_jump_belanger',
    code: 'PR-17',
    chapterNumber: 12,
    chapterId: 'fm_ch12',
    category: 'combined',
    difficulty: 'challenge',
    isHypotheticalData: true,
    titleFa: 'تحلیل پرش هیدرولیکی (معادله بلانژه) و عمق مزدوج در حوضچه آرامش',
    titleEn: 'Hydraulic Jump Conjugate Depth via Belanger Equation',
    promptFa:
      'داده آموزشی فرضی: جریان فوق‌بحرانی از زیر یک دریچه کشویی با عمق y₁ = 0.40 m و سرعت V₁ = 9.0 m/s وارد حوضچه آرامش مستطیلی افقی می‌شود (g = 9.81 m/s²). عمق مزدوج پایین‌دست y₂ (بر حسب m) چقدر است؟',
    promptEn:
      'Synthetic educational data: Supercritical flow leaves a sluice gate at y₁ = 0.40 m and V₁ = 9.0 m/s into a horizontal rectangular stilling basin. Find conjugate depth y₂ in m.',
    formulaLatex: 'Fr_1 = \\frac{V_1}{\\sqrt{g y_1}}, \\qquad \\frac{y_2}{y_1} = \\frac{1}{2}\\left(\\sqrt{1 + 8Fr_1^2} - 1\\right)',
    numericCheck: {
      targetLabelFa: 'عمق مزدوج y₂',
      targetLabelEn: 'Conjugate Depth y₂',
      expectedValue: 2.38,
      unit: 'm',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'عدد فرود بالادست: Fr₁ = 9.0 / √(9.81 × 0.40) = 9.0 / 1.981 = 4.543 (> 1، فوق‌بحرانی).',
      'معادله بلانژه: y₂ = (0.40 / 2) × (√(1 + 8 × 4.543²) − 1) = 0.20 × (12.890 − 1) = 2.378 m.',
      'اتلاف انرژی در پرش: ΔE = (y₂ − y₁)³ / (4 y₁ y₂) = 1.978³ / 3.805 = 2.03 m (~45% اتلاف انرژی E₁).',
    ],
    sanityCheckFa: 'چون Fr₁ = 4.54 در بازه 4.5 تا 9 قرار دارد، این پرش از نوع «پرش پایدار» و بسیار مناسب برای حوضچه آرامش است.',
    commonTrapFa: 'تلاش برای یافتن y₂ با مساوی قرار دادن انرژی مخصوص E₁ = E₂ (که عمق متناوب بی‌افت می‌دهد نه عمق مزدوج پرش!).',
    liveWorkbenchTab: 'open_channel_jump',
  },
  {
    id: 'prob_18_bed_step_diagram',
    code: 'PR-18',
    chapterNumber: 12,
    chapterId: 'fm_ch12',
    category: 'diagram_sketch',
    difficulty: 'standard',
    isHypotheticalData: false,
    titleFa: 'رسم منحنی E(y) و تفسیر افت سطح آب روی پله کف در جریان زیربحرانی',
    titleEn: 'Specific Energy E(y) Diagram for a Smooth Bed Step in Subcritical Flow',
    promptFa:
      'چرا وقتی جریان زیربحرانی (Fr₁ < 1) از روی یک پله برآمده ملایم کف کانال (Δz > 0) عبور می‌کند، تراز سطح آب به‌جای بالا رفتن، پایین می‌افتد؟ حالت انسداد (Choking) را روی منحنی E(y) نشان دهید.',
    promptEn:
      'Why does the water surface drop rather than rise when subcritical flow (Fr₁ < 1) passes over a smooth upward bed step (Δz > 0)? Explain choking on the E(y) diagram.',
    formulaLatex: 'E_2 = E_1 - \\Delta z, \\qquad \\Delta z_{\\max} = E_1 - E_{\\min}',
    solutionStepsFa: [
      'روی شاخه بالایی (زیربحرانی) منحنی E(y)، شیب dE/dy = 1 − Fr² > 0 است؛ بنابراین کاهش انرژی مخصوص به اندازه Δz سبب کاهش عمق y₂ می‌شود.',
      'از آنجا که تغییر تراز سطح آب برابر Δ(z + y) = Δz + (y₂ − y₁) است و کاهش عمق بیشتر از Δz است، سطح آزاد آب روی پله افت می‌کند.',
      'اگر Δz > E₁ − E_min باشد، انرژی کافی برای عبور دبی وجود ندارد (انسداد یا Choking) و سطح آب بالادست ناچار بالا می‌آید تا E₁ جدید تأمین شود.',
    ],
    sanityCheckFa: 'در جریان فوق‌بحرانی (Fr₁ > 1)، علامت dE/dy منفی است؛ پس پله کف باعث افزایش عمق و بالا رفتن سطح آب می‌شود.',
    commonTrapFa: 'تکیه بر شهود روزمره و تصور اینکه سطح آب روی برآمدگی کف همیشه بالا می‌رود.',
    liveWorkbenchTab: 'open_channel_jump',
  },
  {
    id: 'prob_19_bridge_pier_drag',
    code: 'PR-19',
    chapterNumber: 13,
    chapterId: 'fm_ch13',
    category: 'civil_applied',
    difficulty: 'standard',
    isHypotheticalData: true,
    titleFa: 'نیروی پسای هیدرودینامیکی سیلاب بر پایه استوانه‌ای پل',
    titleEn: 'Hydrodynamic Flood Drag Force on a Cylindrical Bridge Pier',
    promptFa:
      'داده آموزشی فرضی: یک پایه بتنی استوانه‌ای پل به قطر D = 1.20 m و ارتفاع مستغرق H = 5.0 m در معرض جریان سیلابی آب (ρ = 998 kg/m³) با سرعت V = 3.0 m/s قرار دارد. با فرض ضریب پسا C_D = 0.70، نیروی پسای هیدرودینامیکی F_D (بر حسب kN) چقدر است؟',
    promptEn:
      'Synthetic educational data: A cylindrical bridge pier (D = 1.20 m, submerged height H = 5.0 m) faces a 3.0 m/s flood flow (ρ = 998 kg/m³, C_D = 0.70). Compute drag force F_D in kN.',
    formulaLatex: 'F_D = \\frac{1}{2} C_D \\rho V^2 A_p, \\qquad A_p = D \\cdot H',
    numericCheck: {
      targetLabelFa: 'نیروی پسای هیدرودینامیکی F_D',
      targetLabelEn: 'Hydrodynamic Drag F_D',
      expectedValue: 18.86,
      unit: 'kN',
      tolerancePct: 2,
    },
    solutionStepsFa: [
      'سطح تصویرشده عمود بر جریان: A_p = D × H = 1.20 × 5.0 = 6.00 m².',
      'فشار دینامیکی: ½ ρ V² = 0.5 × 998 × 3.0² = 4491 Pa.',
      'نیروی پسا: F_D = 0.70 × 4491 × 6.00 = 18862 N = 18.86 kN (تقریباً معادل وزن ۱.۹ تن نیروی افقی).',
    ],
    sanityCheckFa: 'تجمع سرشاخه و آوار (Debris) در سیلاب می‌تواند سطح تصویرشده A_p را چند برابر کند و طراحی واقعی پل در درس هیدرولیک رودخانه و آیین‌نامه AASHTO بررسی می‌شود.',
    commonTrapFa: 'استفاده از سطح جانبی استوانه πDH به‌جای سطح تصویرشده فرونتال DH در رابطه پسای فشاری.',
    liveWorkbenchTab: 'drag_similitude',
  },
  {
    id: 'prob_20_lab_error_synthesis',
    code: 'PR-20',
    chapterNumber: 14,
    chapterId: 'fm_ch14',
    category: 'conceptual',
    difficulty: 'challenge',
    isHypotheticalData: false,
    titleFa: 'تحلیل خطای آزمایشگاهی و راستی‌آزمایی مهندسی داده‌ها (جمع‌بندی فصل ۱۴)',
    titleEn: 'Laboratory Error Analysis & Engineering Verification Synthesis (Ch. 14)',
    promptFa:
      'در آزمایش افت هد در لوله مستقیم (LAB-08)، چرا مقدار ضریب اصطکاک تجربی f_exp معمولاً ۳ تا ۷ درصد با مقدار نمودار مودی اختلاف دارد و چه چهار کنترل مهندسی باید پیش از نهایی کردن گزارش فنی انجام شود؟',
    promptEn:
      'In a straight-pipe head loss lab (LAB-08), why does measured f_exp typically differ by 3–7% from Moody predictions, and what four engineering checks must precede final reporting?',
    formulaLatex: 'f_{\\text{exp}} = \\frac{2 g D \\Delta h_f}{L V^2} = \\frac{\\pi^2 g D^5 \\Delta h_f}{8 L Q^2}',
    solutionStepsFa: [
      'به دلیل توان پنجم قطر (D⁵) در معادله، تنها ۱٪ خطا در اندازه‌گیری قطر داخلی لوله (یا رسوب‌گذاری دیواره) ۵٪ خطا در محاسبه f ایجاد می‌کند.',
      'عوامل فیزیکی دیگر: نوسان قرائت پیزومتر، نبود طول توسعه‌یافته کافی پیش از شیر برداشت فشار، و خطای دماسنجی که بر لزجت سینماتیکی ν و Re اثر می‌گذارد.',
      'چهار کنترل مهندسی گزارش فنی: (۱) کنترل همگنی ابعادی SI، (۲) بررسی محدوده معقول Re و ناحیه مودی، (۳) مقایسه با حد بالایی/پایینی تحلیلی، و (۴) تفکیک صریح داده مشاهده‌شده از فرضیات مدل.',
    ],
    sanityCheckFa: 'همبستگی خطی قوی (R² > 0.98) همراه با تبیین فیزیکی اختلاف درصدی نشانه گزارش آزمایشگاهی معتبر است، نه دستکاری اعداد!',
    commonTrapFa: 'پنهان کردن منابع خطای ابزار دقیق یا مقایسه داده خام با فرمول ایده‌آل بدون بررسی دمای آب و قطر واقعی.',
    liveWorkbenchTab: 'pipe_egl_moody',
  },
];

// ============================================================================
// 2. INTERACTIVE SELF-ASSESSMENT EXAMS (3 EXAMS, 24 VERIFIED QUESTIONS)
// ============================================================================
export const FLUID_SELF_ASSESSMENT_EXAMS: FluidSelfAssessmentExam[] = [
  {
    id: 'diag_prereq',
    code: 'EXAM-00',
    titleFa: 'آزمون تعیین سطح و سنجش پیش‌نیازها',
    titleEn: 'Prerequisite Readiness & Track Placement Quiz',
    subtitleFa: 'سنجش سریع واحدهای SI، بردارها، استاتیک نیرو، کار-انرژی و انتگرال پایه برای پیشنهاد مسیر یادگیری',
    subtitleEn: 'Quick diagnostic on SI units, vectors, statics, work-energy, and calculus to recommend your study track',
    scopeChapters: [1, 2, 3, 4],
    recommendedMinutes: 10,
    passPct: 67,
    questions: [
      {
        id: 'dq_01',
        chapterNumber: 1,
        chapterId: 'fm_ch01',
        questionFa: 'اگر دبی خط لوله 150 L/s و فشار گیج آن 3.5 bar باشد، معادل دقیق آن‌ها در واحدهای پایه SI چیست؟',
        questionEn: 'What are the exact SI equivalents of Q = 150 L/s and gage pressure p = 3.5 bar?',
        optionsFa: [
          'Q = 0.15 m³/s و p = 350 kPa',
          'Q = 1.5 m³/s و p = 35 kPa',
          'Q = 0.015 m³/s و p = 3500 kPa',
          'Q = 0.15 m³/s و p = 35 kPa',
        ],
        optionsEn: [
          'Q = 0.15 m³/s and p = 350 kPa',
          'Q = 1.5 m³/s and p = 35 kPa',
          'Q = 0.015 m³/s and p = 3500 kPa',
          'Q = 0.15 m³/s and p = 35 kPa',
        ],
        correctIndex: 0,
        explanationFa: 'هر 1000 لیتر برابر 1 m³ است (150/1000 = 0.15 m³/s) و هر 1 bar دقیقاً برابر 100 kPa است (3.5 bar = 350 kPa).',
        explanationEn: '1 m³ = 1000 L (0.15 m³/s) and 1 bar = 100 kPa (350 kPa).',
        misconceptionTagFa: 'تبدیل واحدهای SI',
      },
      {
        id: 'dq_02',
        chapterNumber: 1,
        chapterId: 'fm_ch01',
        questionFa: 'در دستگاه SI، ابعاد و واحد «لزجت سینماتیکی» ν = μ/ρ کدام است؟',
        questionEn: 'In SI units, what is the dimension and unit of kinematic viscosity ν = μ/ρ?',
        optionsFa: ['N·s/m²', 'm²/s', 'kg/(m·s)', 'm/s²'],
        optionsEn: ['N·s/m²', 'm²/s', 'kg/(m·s)', 'm/s²'],
        correctIndex: 1,
        explanationFa: 'لزجت دینامیکی μ بر حسب kg/(m·s) و چگالی ρ بر حسب kg/m³ است؛ نسبت آن‌ها واحد m²/s (ابعاد L²/T) دارد و فاقد بعد جرم است.',
        explanationEn: 'Dividing μ [kg/(m·s)] by ρ [kg/m³] cancels mass and yields m²/s [L²/T].',
        misconceptionTagFa: 'تمایز μ و ν',
      },
      {
        id: 'dq_03',
        chapterNumber: 2,
        chapterId: 'fm_ch02',
        questionFa: 'ویژگی تعریف‌کننده «سیال» در مقایسه با جامد الاستیک در برابر تنش برشی چیست؟',
        questionEn: 'What defines a fluid compared to an elastic solid under shear stress?',
        optionsFa: [
          'سیال هرگز نمی‌تواند فشار عمودی را تحمل کند',
          'سیال تحت هر تنش برشی هرچند کوچک به‌طور پیوسته تغییر شکل می‌دهد',
          'سیال همیشه تراکم‌ناپذیر است',
          'تنش برشی در سیال همیشه صفر است',
        ],
        optionsEn: [
          'A fluid cannot resist normal pressure',
          'A fluid deforms continuously under any nonzero shear stress',
          'A fluid is always incompressible',
          'Shear stress in a fluid is always zero',
        ],
        correctIndex: 1,
        explanationFa: 'جامد الاستیک در برابر تنش برشی ثابت به یک کرنش ثابت می‌رسد، اما سیال تحت هر تنش برشی پیوسته جاری می‌شود (τ متناسب با نرخ کرنش است).',
        explanationEn: 'Unlike an elastic solid that reaches finite strain, a fluid deforms continuously as long as shear stress acts.',
        misconceptionTagFa: 'تعریف فیزیکی سیال',
      },
      {
        id: 'dq_04',
        chapterNumber: 3,
        chapterId: 'fm_ch03',
        questionFa: 'اگر عمق آب پشت یک دیوار قائم بتنی دو برابر شود (از H به 2H)، نیروی کل هیدرواستاتیکی وارد بر دیوار چند برابر می‌شود؟',
        questionEn: 'If water depth behind a vertical retaining wall doubles (H → 2H), the total hydrostatic force multiplies by:',
        optionsFa: ['۲ برابر', '۳ برابر', '۴ برابر', '۸ برابر'],
        optionsEn: ['2×', '3×', '4×', '8×'],
        correctIndex: 2,
        explanationFa: 'چون F = ½ γ b H² است، دو برابر شدن H نیروی کل را ۴ برابر (و لنگر واژگونی M = (1/6)γbH³ را ۸ برابر!) می‌کند.',
        explanationEn: 'Since F = ½ γ b H², doubling H quadruples force (4×) and octuples overturning moment (8×).',
        misconceptionTagFa: 'مقیاس‌پذیری نیروی هیدرواستاتیک',
      },
      {
        id: 'dq_05',
        chapterNumber: 4,
        chapterId: 'fm_ch04',
        questionFa: 'مشتق کل (مادی) D/Dt در مکانیک سیالات از کدام دو بخش تشکیل شده است؟',
        questionEn: 'The material derivative D/Dt in fluid mechanics consists of which two parts?',
        optionsFa: [
          'تغییرات محلی با زمان (∂/∂t) + تغییرات همرفتی با مکان (V·∇)',
          'فشار استاتیک + فشار دینامیک',
          'نیروی اصطکاک + نیروی ثقل',
          'جریان آرام + جریان آشفته',
        ],
        optionsEn: [
          'Local time rate (∂/∂t) + convective spatial rate (V·∇)',
          'Static pressure + dynamic pressure',
          'Friction force + gravity force',
          'Laminar + turbulent components',
        ],
        correctIndex: 0,
        explanationFa: 'در دیدگاه اویلری، تغییر یک خاصیت برای ذره متحرک برابر مجموع تغییر محلی در نقطه ثابت (∂/∂t) و تغییر ناشی از جابه‌جایی در میدان فضایی (V·∇) است.',
        explanationEn: 'In Eulerian coordinates, D/Dt = ∂/∂t + (V·∇) combines local unsteady change and convective spatial transport.',
        misconceptionTagFa: 'دیدگاه اویلری و لاگرانژی',
      },
      {
        id: 'dq_06',
        chapterNumber: 3,
        chapterId: 'fm_ch03',
        questionFa: 'در یک دریچه مستطیلی مستغرق مایل، مرکز فشار (CP) نسبت به مرکز هندسی (CG) کجا قرار می‌گیرد؟',
        questionEn: 'On a submerged inclined rectangular gate, where does the center of pressure (CP) lie relative to the centroid (CG)?',
        optionsFa: [
          'همیشه بالاتر از مرکز هندسی',
          'دقیقاً منطبق بر مرکز هندسی',
          'همیشه پایین‌تر از مرکز هندسی (به سمت عمق بیشتر)',
          'تنها در دریچه‌های قائم پایین‌تر است',
        ],
        optionsEn: [
          'Always above the centroid',
          'Exactly at the centroid',
          'Always below the centroid (toward greater depth)',
          'Only below for vertical gates',
        ],
        correctIndex: 2,
        explanationFa: 'از رابطه y_p = y_c + I_xc/(y_c A) چون ممان اینرسی I_xc همیشه مثبت است، برای هر سطح مایل یا قائم مستغرق y_p > y_c است.',
        explanationEn: 'Because I_xc / (y_c A) is strictly positive, y_p > y_c for any non-horizontal submerged plane surface.',
        misconceptionTagFa: 'مرکز فشار در برابر مرکز هندسی',
      },
    ],
  },
  {
    id: 'midterm_ch01_07',
    code: 'EXAM-01',
    titleFa: 'آزمون میان‌ترم جامع (فصول ۱ تا ۷)',
    titleEn: 'Comprehensive Midterm Exam (Chapters 1–7)',
    subtitleFa: 'خواص سیالات، هیدرواستاتیک و شناوری، سینماتیک، پیوستگی، برنولی/کاویتاسیون و مومنتوم حجم کنترل',
    subtitleEn: 'Fluid properties, hydrostatics & buoyancy, kinematics, continuity, Bernoulli/cavitation, and CV momentum',
    scopeChapters: [1, 2, 3, 4, 5, 6, 7],
    recommendedMinutes: 25,
    passPct: 70,
    questions: [
      {
        id: 'mt_01',
        chapterNumber: 2,
        chapterId: 'fm_ch02',
        questionFa: 'با افزایش دمای آب از 10°C به 60°C، لزجت دینامیکی آب (μ) و فشار بخار (p_v) به ترتیب چه تغییری می‌کنند؟',
        questionEn: 'As water temperature rises from 10°C to 60°C, how do dynamic viscosity (μ) and vapor pressure (p_v) change?',
        optionsFa: [
          'μ کاهش می‌یابد و p_v به‌شدت افزایش می‌یابد',
          'هر دو افزایش می‌یابند',
          'μ افزایش می‌یابد و p_v کاهش می‌یابد',
          'هر دو تقریباً ثابت می‌مانند',
        ],
        optionsEn: [
          'μ decreases and p_v increases sharply',
          'Both increase',
          'μ increases and p_v decreases',
          'Both remain nearly constant',
        ],
        correctIndex: 0,
        explanationFa: 'در مایعات افزایش دما نیروی چسبندگی مولکولی را کاهش داده و μ کم می‌شود، ولی انرژی جنبشی مولکول‌ها بالا رفته و p_v (ریسک کاویتاسیون) به‌شدت افزایش می‌یابد.',
        explanationEn: 'Heating weakens liquid cohesion (lowering μ) while increasing vapor pressure p_v dramatically (raising cavitation risk).',
        misconceptionTagFa: 'اثر دما بر خواص آب',
      },
      {
        id: 'mt_02',
        chapterNumber: 2,
        chapterId: 'fm_ch02',
        questionFa: 'چرا در پیزومترهای آزمایشگاهی باید قطر داخلی لوله شیشه‌ای حداقل حدود 10 تا 15 mm انتخاب شود؟',
        questionEn: 'Why should glass piezometer tubes in hydraulics labs have an internal diameter of at least ~10–15 mm?',
        optionsFa: [
          'برای افزایش سرعت جریان در لوله',
          'برای به حداقل رساندن خطای صعود مویینگی (h_cap ∝ 1/D)',
          'برای جلوگیری از یخ زدن آب',
          'برای افزایش تنش برشی دیواره',
        ],
        optionsEn: [
          'To increase velocity inside the tube',
          'To minimize capillary rise error (h_cap ∝ 1/D)',
          'To prevent freezing',
          'To increase wall shear stress',
        ],
        correctIndex: 1,
        explanationFa: 'صعود مویینگی h = 4σ cosθ / (γD) با قطر نسبت معکوس دارد؛ در لوله 2 mm خطای مویینگی ~15 mm است، اما در D ≥ 15 mm به کمتر از 2 mm کاهش می‌یابد.',
        explanationEn: 'Capillary rise scales as 1/D; tubes below ~10–15 mm introduce multi-millimeter reading bias.',
        misconceptionTagFa: 'اثر مویینگی در ابزار دقیق',
      },
      {
        id: 'mt_03',
        chapterNumber: 3,
        chapterId: 'fm_ch03',
        questionFa: 'شرط پایداری دورانی یک کیسون شناور بتنی در برابر زاویه چرخش کوچک چیست؟',
        questionEn: 'What is the rotational stability criterion for a floating concrete caisson under small heel angles?',
        optionsFa: [
          'مرکز جرم G باید پایین‌تر از مرکز شناوری B باشد (تنها شرط کافی و لازم)',
          'ارتفاع متاسنتری GM = BM − BG باید مثبت باشد (M بالاتر از G)',
          'چگالی کیسون باید بزرگ‌تر از آب باشد',
          'مرکز شناوری B باید بالای خط آبخور باشد',
        ],
        optionsEn: [
          'Center of gravity G must always lie below center of buoyancy B',
          'Metacentric height GM = BM − BG > 0 (M above G)',
          'Caisson density must exceed water density',
          'Center of buoyancy B must lie above the waterline',
        ],
        correctIndex: 1,
        explanationFa: 'در اجسام شناور (برخلاف اجسام کاملاً مستغرق)، حتی اگر G بالاتر از B باشد، تا زمانی که M بالاتر از G باشد (GM = I_min/∀_sub − BG > 0) گشتاور بازگرداننده پایدار ایجاد می‌شود.',
        explanationEn: 'A floating body can have G above B and still be stable provided the metacenter M lies above G (GM > 0).',
        misconceptionTagFa: 'پایداری شناوری و متاسنتر',
      },
      {
        id: 'mt_04',
        chapterNumber: 3,
        chapterId: 'fm_ch03',
        questionFa: 'در محاسبه مؤلفه قائم نیروی هیدرواستاتیکی F_V روی یک دریچه استوانه‌ای (منحنی)، مقدار F_V برابر با چیست؟',
        questionEn: 'The vertical hydrostatic force component F_V on a curved gate equals:',
        optionsFa: [
          'فشار مرکز هندسی ضرب در سطح تصویرشده قائم',
          'وزن ستون سیال (واقعی یا معادل مجازی) واقع بین سطح منحنی تا تراز سطح آزاد',
          'نصف نیروی افقی F_H',
          'فشار کف ضرب در طول کمان دریچه',
        ],
        optionsEn: [
          'Centroid pressure times vertical projected area',
          'Weight of fluid column (real or imaginary equivalent) between the curved surface and free surface',
          'Half of the horizontal force F_H',
          'Bottom pressure times arc length',
        ],
        correctIndex: 1,
        explanationFa: 'مؤلفه افقی برابر نیرو روی تصویر قائم است، اما مؤلفه قائم دقیقاً برابر وزن سیال بالای سطح منحنی تا تراز سطح آزاد (یا تراز پیزومتری معادل) است.',
        explanationEn: 'F_V equals the weight of the fluid volume extending vertically from the curved surface to the free surface.',
        misconceptionTagFa: 'نیرو روی سطوح منحنی',
      },
      {
        id: 'mt_05',
        chapterNumber: 5,
        chapterId: 'fm_ch05',
        questionFa: 'قضیه انتقال رینولدز (RTT) چه ارتباطی برقرار می‌کند؟',
        questionEn: 'What does the Reynolds Transport Theorem (RTT) connect?',
        optionsFa: [
          'ارتباط بین جریان آرام و آشفته در نمودار مودی',
          'تبدیل قوانین بقای سیستم (لاگرانژی) به معادلات حجم کنترل (اویلری)',
          'تبدیل هد فشاری به هد سرعتی در ونتوری',
          'تبدیل معادله مانینگ از واحدهای آمریکایی به SI',
        ],
        optionsEn: [
          'Laminar and turbulent regimes on the Moody chart',
          'System (Lagrangian) conservation laws to Control Volume (Eulerian) balances',
          'Pressure head to velocity head in a Venturi',
          'Manning equation from US units to SI',
        ],
        correctIndex: 1,
        explanationFa: 'RTT پل بنیادی مکانیک سیالات است که نرخ تغییر خاصیت گسترده B در یک سیستم را به نرخ تغییر درون حجم کنترل به علاوه خالص شار خروجی از سطح کنترل تبدیل می‌کند.',
        explanationEn: 'RTT bridges Lagrangian system laws (mass, momentum, energy) to Eulerian control-volume formulations.',
        misconceptionTagFa: 'قضیه انتقال رینولدز',
      },
      {
        id: 'mt_06',
        chapterNumber: 6,
        chapterId: 'fm_ch06',
        questionFa: 'در یک لوله همگرا که فشار ورودی ثابت است، با افزایش بیش‌ازحد دبی، پدیده کاویتاسیون نخست در کدام نقطه و چه شرطی رخ می‌دهد؟',
        questionEn: 'In a Venturi with fixed inlet pressure, where and under what condition does cavitation initiate first?',
        optionsFa: [
          'در ورودی، زمانی که فشار مطلق به 101.3 kPa برسد',
          'در گلوگاه (حداکثر سرعت)، زمانی که فشار مطلق p_abs ≤ p_v(T) شود',
          'در خروجی، زمانی که سرعت صفر شود',
          'زمانی که فشار گیج برابر صفر شود',
        ],
        optionsEn: [
          'At the inlet when p_abs reaches 101.3 kPa',
          'At the throat (maximum velocity) when p_abs ≤ p_v(T)',
          'At the outlet when velocity drops to zero',
          'Whenever gage pressure hits zero',
        ],
        correctIndex: 1,
        explanationFa: 'کاویتاسیون زمانی رخ می‌دهد که فشار مطلق موضعی (معمولاً در باریک‌ترین مقطع/گلوگاه یا دهانه مکش پمپ) به فشار بخار سیال در همان دما کاهش یابد.',
        explanationEn: 'Cavitation occurs where minimum local absolute pressure drops to or below vapor pressure p_v(T).',
        misconceptionTagFa: 'شرط کاویتاسیون (فشار مطلق در برابر گیج)',
      },
      {
        id: 'mt_07',
        chapterNumber: 6,
        chapterId: 'fm_ch06',
        questionFa: 'تفاوت قرائت لوله پیزومتر و لوله پیتوت (ایستایی) در یک نقطه از جریان چیست؟',
        questionEn: 'What is the difference between a Pitot (stagnation) tube reading and a static piezometer reading at a point?',
        optionsFa: [
          'تراز ارتفاعی z',
          'هد سرعتی موضعی V²/(2g)',
          'افت اصطکاکی h_f',
          'فشار بخار p_v/γ',
        ],
        optionsEn: [
          'Elevation head z',
          'Local velocity head V²/(2g)',
          'Friction head loss h_f',
          'Vapor pressure head p_v/γ',
        ],
        correctIndex: 1,
        explanationFa: 'پیزومتر فقط هد پیزومتری (p/γ + z) را می‌خواند، ولی لوله پیتوت جریان را متوقف کرده و هد کل (p/γ + z + V²/2g) را نشان می‌دهد؛ پس اختلاف آن‌ها دقیقاً V²/(2g) است.',
        explanationEn: 'A Pitot tube measures stagnation head while a piezometer measures static head; their difference is V²/(2g).',
        misconceptionTagFa: 'فشار ایستایی و لوله پیتوت',
      },
      {
        id: 'mt_08',
        chapterNumber: 7,
        chapterId: 'fm_ch07',
        questionFa: 'در نوشتن معادله مومنتوم خطی برای یک زانویی تحت فشار، چرا از فشار گیج (به‌جای فشار مطلق) در مقاطع ورودی و خروجی استفاده می‌شود؟',
        questionEn: 'Why is gage pressure (rather than absolute pressure) used on inlet/outlet faces in a pipe-bend momentum balance?',
        optionsFa: [
          'چون فشار مطلق در لوله‌های آب تعریف نشده است',
          'چون فشار اتمسفر یکنواخت اطراف کل حجم کنترل خود را خنثی می‌کند',
          'چون فشار اتمسفر در سیالات تراکم‌ناپذیر صفر است',
          'برای افزایش ضریب اطمینان طراحی',
        ],
        optionsEn: [
          'Absolute pressure is undefined in water pipes',
          'Uniform atmospheric pressure acting over the closed control surface integrates to zero net force',
          'Atmospheric pressure is zero for incompressible fluids',
          'To add a factor of safety',
        ],
        correctIndex: 1,
        explanationFa: 'انتگرال فشار یکنواخت p_atm روی یک سطح بسته صفر است؛ بنابراین تفریق p_atm از تمام سطوح کنترل محاسبات را دقیقاً به فشار گیج مقاطع برش‌خورده تقلیل می‌دهد.',
        explanationEn: 'Uniform ambient p_atm over a closed control surface has zero resultant, so using gage pressure directly accounts for ambient pressure on the exterior.',
        misconceptionTagFa: 'قرارداد فشار گیج در حجم کنترل',
      },
      {
        id: 'mt_09',
        chapterNumber: 7,
        chapterId: 'fm_ch07',
        questionFa: 'در یک جریان آشفته توسعه‌یافته در لوله، ضریب تصحیح انرژی جنبشی (α) و مومنتوم (β) حدوداً چقدرند و در جریان آرام چه مقادیری دارند؟',
        questionEn: 'What are typical kinetic energy (α) and momentum (β) correction factors for fully developed turbulent vs. laminar pipe flow?',
        optionsFa: [
          'آشفته: α ≈ 1.05, β ≈ 1.02 | آرام: α = 2.0, β = 1.33',
          'آشفته: α = 2.0, β = 1.33 | آرام: α = 1.0, β = 1.0',
          'در هر دو رژیم α = β = 1.0 دقیق است',
          'آشفته: α = 0.5 | آرام: α = 1.0',
        ],
        optionsEn: [
          'Turbulent: α ≈ 1.05, β ≈ 1.02 | Laminar: α = 2.0, β = 1.33',
          'Turbulent: α = 2.0, β = 1.33 | Laminar: α = 1.0, β = 1.0',
          'Both regimes have α = β = 1.0 exactly',
          'Turbulent: α = 0.5 | Laminar: α = 1.0',
        ],
        correctIndex: 0,
        explanationFa: 'نیمرخ سرعت آشفته تخت‌تر است (α ≈ 1.05, β ≈ 1.02)، اما نیمرخ سهموی جریان آرام اختلاف سرعت شدیدی دارد و دقیقاً α = 2.0 و β = 4/3 ≈ 1.33 است.',
        explanationEn: 'Flatter turbulent profiles give α ≈ 1.05, β ≈ 1.02, while parabolic laminar Poiseuille flow yields α = 2.0 and β = 4/3.',
        misconceptionTagFa: 'ضرایب تصحیح نیمرخ سرعت α و β',
      },
    ],
  },
  {
    id: 'final_ch08_14',
    code: 'EXAM-02',
    titleFa: 'آزمون پایان‌ترم جامع عمرانی (فصول ۸ تا ۱۴)',
    titleEn: 'Comprehensive Final Exam (Chapters 8–14)',
    subtitleFa: 'تحلیل ابعادی، دارسی–ویسباخ و مودی، EGL/HGL، کانال باز و مانینگ، انرژی مخصوص، پرش هیدرولیکی و درگ',
    subtitleEn: 'Dimensional analysis, Darcy–Weisbach & Moody, EGL/HGL, Manning open channels, specific energy, hydraulic jump & drag',
    scopeChapters: [8, 9, 10, 11, 12, 13, 14],
    recommendedMinutes: 30,
    passPct: 70,
    questions: [
      {
        id: 'fn_01',
        chapterNumber: 8,
        chapterId: 'fm_ch08',
        questionFa: 'بر اساس قضیه پی باکینگهام، اگر مسئله‌ای شامل k = 6 متغیر فیزیکی و j = 3 بعد مستقل (M, L, T) باشد، تعداد گروه‌های بی‌بعد مستقل Π چقدر است؟',
        questionEn: 'By Buckingham Pi theorem, if k = 6 physical variables involve j = 3 independent dimensions (M, L, T), how many independent Π groups exist?',
        optionsFa: ['۲ گروه', '۳ گروه', '۴ گروه', '۹ گروه'],
        optionsEn: ['2 groups', '3 groups', '4 groups', '9 groups'],
        correctIndex: 1,
        explanationFa: 'تعداد گروه‌های بی‌بعد مستقل برابر k − r = 6 − 3 = 3 گروه است (مانند C_D, Re, ε/D).',
        explanationEn: 'The number of independent dimensionless groups is k − r = 6 − 3 = 3.',
        misconceptionTagFa: 'قضیه پی باکینگهام',
      },
      {
        id: 'fn_02',
        chapterNumber: 9,
        chapterId: 'fm_ch09',
        questionFa: 'در جریان آرام کاملاً توسعه‌یافته در لوله (Re < 2300)، ضریب اصطکاک دارسی f به کدام پارامتر وابسته است؟',
        questionEn: 'In fully developed laminar pipe flow (Re < 2300), Darcy friction factor f depends on:',
        optionsFa: [
          'فقط به عدد رینولدز (f = 64/Re) و مستقل از زبری نسبی ε/D است',
          'فقط به زبری نسبی ε/D',
          'به هر دو پارامتر Re و ε/D',
          'فقط به شیب لوله',
        ],
        optionsEn: [
          'Only Reynolds number (f = 64/Re), independent of relative roughness ε/D',
          'Only relative roughness ε/D',
          'Both Re and ε/D',
          'Only pipe slope',
        ],
        correctIndex: 0,
        explanationFa: 'در جریان آرام، لایه‌های سیال به‌آرامی روی زبری‌های کوچک دیواره می‌لغزند و از حل دقیق هاگن–پوازوی داریم f = 64/Re.',
        explanationEn: 'Laminar flow smooths over wall roughness; exact Hagen–Poiseuille theory yields f = 64/Re.',
        misconceptionTagFa: 'وابستگی f به زبری در جریان آرام',
      },
      {
        id: 'fn_03',
        chapterNumber: 9,
        chapterId: 'fm_ch09',
        questionFa: 'برای یک دبی ثابت Q در لوله، اگر قطر داخلی لوله ۲۰٪ افزایش یابد (با فرض f تقریباً ثابت)، افت اصطکاکی h_f چه تغییری می‌کند؟',
        questionEn: 'For fixed discharge Q in a pipe, increasing diameter D by 20% (constant f) changes friction loss h_f by roughly:',
        optionsFa: [
          'حدود ۲۰٪ کاهش می‌یابد',
          'حدود ۴۰٪ کاهش می‌یابد',
          'حدود ۶۰٪ کاهش می‌یابد (قانون توان پنجم D⁻⁵)',
          'تغییری نمی‌کند',
        ],
        optionsEn: [
          'Decreases by ~20%',
          'Decreases by ~40%',
          'Decreases by ~60% (inverse fifth-power law D⁻⁵)',
          'Remains unchanged',
        ],
        correctIndex: 2,
        explanationFa: 'چون h_f = (8 f L Q²) / (π² g D⁵) است، داریم 1 / 1.2⁵ = 0.402 یعنی حدود ۶۰٪ کاهش افت اصطکاکی تنها با ۲۰٪ افزایش قطر!',
        explanationEn: 'Since h_f ∝ Q²/D⁵, multiplying D by 1.2 reduces h_f by 1 − 1.2⁻⁵ ≈ 60%.',
        misconceptionTagFa: 'قانون توان پنجم قطر در لوله‌ها',
      },
      {
        id: 'fn_04',
        chapterNumber: 10,
        chapterId: 'fm_ch10',
        questionFa: 'در ناحیه «کاملاً آشفته زبر» در نمودار مودی (سمت راست خط‌چین مرزی)، ضریب اصطکاک f چگونه رفتار می‌کند؟',
        questionEn: 'In the fully rough turbulent zone of the Moody chart, how does friction factor f behave?',
        optionsFa: [
          'مستقل از عدد رینولدز شده و فقط تابع زبری نسبی ε/D است',
          'برابر 64/Re است',
          'با افزایش Re به‌سرعت صفر می‌شود',
          'به طول لوله وابسته است',
        ],
        optionsEn: [
          'Becomes independent of Re and depends solely on relative roughness ε/D',
          'Equals 64/Re',
          'Drops rapidly toward zero as Re rises',
          'Depends on pipe length L',
        ],
        correctIndex: 0,
        explanationFa: 'در رینولدز بسیار بالا، زیرلایه لزج آن‌قدر نازک می‌شود که زبری‌های دیواره کاملاً بیرون می‌زنند؛ خطوط نمودار مودی افقی شده و f فقط تابع ε/D می‌شود.',
        explanationEn: 'At high Re, roughness elements protrude fully through the viscous sublayer so Moody curves flatten horizontally.',
        misconceptionTagFa: 'تفسیر نواحی نمودار مودی',
      },
      {
        id: 'fn_05',
        chapterNumber: 11,
        chapterId: 'fm_ch11',
        questionFa: 'در جریان یکنواخت در کانال باز، رابطه بین شیب کف (S₀)، شیب سطح آب (S_w) و شیب خط انرژی (S_f) چیست؟',
        questionEn: 'In uniform open-channel flow, how are bed slope (S₀), water-surface slope (S_w), and energy slope (S_f) related?',
        optionsFa: [
          'S₀ = S_w = S_f (هر سه موازی و برابرند)',
          'S_f = 0 و فقط S₀ = S_w',
          'S_f > S₀ همیشه',
          'S_w = 0 همیشه',
        ],
        optionsEn: [
          'S₀ = S_w = S_f (all three are parallel and equal)',
          'S_f = 0 while S₀ = S_w',
          'S_f > S₀ always',
          'S_w = 0 always',
        ],
        correctIndex: 0,
        explanationFa: 'در جریان یکنواخت عمق y و سرعت V در طول کانال ثابت‌اند؛ بنابراین بستر، سطح آب (HGL) و خط انرژی (EGL) کاملاً موازی بوده و S₀ = S_w = S_f است.',
        explanationEn: 'Constant depth and velocity force bed, water surface (HGL), and EGL to stay strictly parallel (S₀ = S_w = S_f).',
        misconceptionTagFa: 'تفاوت جریان یکنواخت و متغیر در کانال باز',
      },
      {
        id: 'fn_06',
        chapterNumber: 11,
        chapterId: 'fm_ch11',
        questionFa: 'اگر در یک کانال باز، عمق نرمال بزرگ‌تر از عمق بحرانی باشد (y_n > y_c)، شیب کانال و رژیم جریان یکنواخت آن چگونه طبقه‌بندی می‌شود؟',
        questionEn: 'If normal depth exceeds critical depth (y_n > y_c), how are the channel slope and uniform regime classified?',
        optionsFa: [
          'شیب تند (Steep) و جریان فوق‌بحرانی',
          'شیب ملایم (Mild) و جریان زیربحرانی (Fr < 1)',
          'شیب بحرانی (Critical) و Fr = 1',
          'شیب معکوس (Adverse)',
        ],
        optionsEn: [
          'Steep slope and supercritical flow',
          'Mild slope and subcritical flow (Fr < 1)',
          'Critical slope and Fr = 1',
          'Adverse slope',
        ],
        correctIndex: 1,
        explanationFa: 'هرگاه y_n > y_c باشد، عدد فرود در جریان یکنواخت کمتر از ۱ (زیربحرانی) بوده و شیب بستر «ملایم (Mild, M)» نامیده می‌شود.',
        explanationEn: 'y_n > y_c implies Fr < 1 (subcritical uniform flow) on a Mild (M) slope.',
        misconceptionTagFa: 'طبقه‌بندی شیب ملایم و تند در کانال باز',
      },
      {
        id: 'fn_07',
        chapterNumber: 12,
        chapterId: 'fm_ch12',
        questionFa: 'در تحلیل پرش هیدرولیکی روی بستر افقی، کدام قانون بقا به‌طور مستقیم برای استخراج معادله بلانژه (نسبت y₂/y₁) به کار می‌رود؟',
        questionEn: 'Which conservation law is applied across a horizontal hydraulic jump to derive the Belanger equation (y₂/y₁)?',
        optionsFa: [
          'بقای انرژی مکانیکی (برنولی)',
          'بقای جرم و بقای مومنتوم خطی (تابع مومنتوم ویژه M₁ = M₂)',
          'معادله مانینگ',
          'قانون استوکس',
        ],
        optionsEn: [
          'Conservation of mechanical energy (Bernoulli)',
          'Conservation of mass and linear momentum (specific force M₁ = M₂)',
          'Manning equation',
          'Stokes law',
        ],
        correctIndex: 1,
        explanationFa: 'چون اتلاف انرژی ΔE در پرش هیدرولیکی ناشناخته و بسیار بزرگ است، از بقای انرژی نمی‌توان y₂ را یافت؛ بلکه با بقای مومنتوم خطی (M₁ = M₂) ابتدا y₂ محاسبه و سپس ΔE تعیین می‌شود.',
        explanationEn: 'Because energy dissipation ΔE is large and unknown a priori, momentum conservation (M₁ = M₂) determines y₂ first.',
        misconceptionTagFa: 'انتخاب معادله حاکم در پرش هیدرولیکی',
      },
      {
        id: 'fn_08',
        chapterNumber: 13,
        chapterId: 'fm_ch13',
        questionFa: 'در جریان پیرامون یک پایه استوانه‌ای پل در عدد رینولدز بالا (سیلاب)، سهم اصلی نیروی کل پسا ناشی از کدام مکانیزم است؟',
        questionEn: 'For high-Reynolds flood flow around a blunt cylindrical bridge pier, drag is dominated by:',
        optionsFa: [
          'کشش سطحی آب',
          'پسای فشاری (شکلی) ناشی از جدایش لایه مرزی و ناحیه کم‌فشار دنباله (Wake)',
          'فقط اصطکاک پوسته‌ای بدون جدایش',
          'نیروی شناوری ارشمیدس',
        ],
        optionsEn: [
          'Surface tension',
          'Form (pressure) drag due to boundary-layer separation and low-pressure wake',
          'Pure skin friction with no separation',
          'Archimedes buoyancy',
        ],
        correctIndex: 1,
        explanationFa: 'اجسام غیرآیرودینامیک (Bluff bodies) مانند پایه پل در Re بالا دچار جدایش لایه مرزی در پشت پایه شده و اختلاف فشار جلو و عقب پایه (پسای شکلی) بیش از ۹۰٪ پسا را می‌سازد.',
        explanationEn: 'Bluff bodies experience flow separation and a low-pressure wake, making form drag dominant over skin friction.',
        misconceptionTagFa: 'پسای شکلی در برابر پسای اصطکاکی',
      },
      {
        id: 'fn_09',
        chapterNumber: 14,
        chapterId: 'fm_ch14',
        questionFa: 'در تحلیل گزارش آزمایشگاهی سرریز لبه تیز مثلثی (V-notch)، کدام رابطه نظری بین دبی Q و هد روی تاج H حاکم است؟',
        questionEn: 'In a triangular (V-notch) sharp-crested weir lab, what is the theoretical scaling between discharge Q and head H?',
        optionsFa: ['Q ∝ H^{1/2}', 'Q ∝ H^{3/2}', 'Q ∝ H^{5/2}', 'Q ∝ H'],
        optionsEn: ['Q ∝ H^{1/2}', 'Q ∝ H^{3/2}', 'Q ∝ H^{5/2}', 'Q ∝ H'],
        correctIndex: 2,
        explanationFa: 'در سرریز مستطیلی Q ∝ H^{3/2} است، اما در سرریز مثلثی به دلیل افزایش خطی عرض با ارتفاع، Q = (8/15) C_d √(2g) tan(θ/2) H^{5/2} بوده و برای دبی‌های کم دقت بسیار بالاتری دارد.',
        explanationEn: 'Rectangular weirs scale as H^{3/2}, whereas V-notch weirs scale as H^{5/2}, improving low-flow accuracy.',
        misconceptionTagFa: 'مقایسه سرریز مستطیلی و مثلثی',
      },
    ],
  },
];

// ============================================================================
// 3. 9 OFFICIAL COURSE COMPETENCIES (FROM FINAL SUCCESS CRITERIA)
// ============================================================================
export const FLUID_COMPETENCY_OUTCOMES_9: FluidMasteryCompetency[] = [
  {
    id: 'comp_01_properties',
    number: 1,
    titleFa: 'تبیین خواص فیزیکی و رفتار پایه سیالات در SI',
    titleEn: 'Explain fundamental fluid properties & SI behavior',
    chapterNumbers: [1, 2],
    problemIds: ['prob_01_head_vs_pressure', 'prob_02_couette_viscosity'],
    examQuestionIds: ['dq_01', 'dq_02', 'dq_03', 'mt_01', 'mt_02'],
  },
  {
    id: 'comp_02_hydrostatics',
    number: 2,
    titleFa: 'حل مسائل هیدرواستاتیک، مانومتری، نیروی دریچه و شناوری',
    titleEn: 'Solve hydrostatics, manometry, gate force & buoyancy',
    chapterNumbers: [3],
    problemIds: ['prob_03_vertical_sluice_gate', 'prob_04_utube_manometer'],
    examQuestionIds: ['dq_04', 'dq_06', 'mt_03', 'mt_04'],
  },
  {
    id: 'comp_03_conservation',
    number: 3,
    titleFa: 'انتخاب و کاربرد صحیح پیوستگی، انرژی/برنولی و مومنتوم',
    titleEn: 'Select & apply continuity, energy/Bernoulli & momentum',
    chapterNumbers: [4, 5, 6, 7],
    problemIds: [
      'prob_05_streamline_sketch',
      'prob_06_convective_accel',
      'prob_07_continuity_reducer',
      'prob_08_venturi_bernoulli',
      'prob_09_bernoulli_limits',
      'prob_10_pipe_bend_thrust',
    ],
    examQuestionIds: ['dq_05', 'mt_05', 'mt_06', 'mt_07', 'mt_08', 'mt_09'],
  },
  {
    id: 'comp_04_pipe_losses',
    number: 4,
    titleFa: 'تحلیل جریان لوله، افت‌های اصلی/موضعی و نمودار مودی',
    titleEn: 'Analyze pipe flow, major/minor losses & Moody diagram',
    chapterNumbers: [9],
    problemIds: ['prob_12_darcy_weisbach_hf'],
    examQuestionIds: ['fn_02', 'fn_03', 'fn_04'],
  },
  {
    id: 'comp_05_egl_hgl',
    number: 5,
    titleFa: 'رسم و تفسیر خطوط انرژی (EGL)، هیدرولیکی (HGL) و پمپ',
    titleEn: 'Sketch & interpret EGL, HGL, summit vacuum & pumps',
    chapterNumbers: [10],
    problemIds: ['prob_13_egl_hgl_sketch', 'prob_14_pump_shaft_power'],
    examQuestionIds: ['fn_04'],
  },
  {
    id: 'comp_06_open_channel',
    number: 6,
    titleFa: 'حل مسائل پایه کانال باز، مانینگ، انرژی مخصوص و پرش هیدرولیکی',
    titleEn: 'Solve Manning uniform flow, specific energy & hydraulic jump',
    chapterNumbers: [11, 12],
    problemIds: [
      'prob_15_manning_si_channel',
      'prob_16_critical_depth_rect',
      'prob_17_hydraulic_jump_belanger',
      'prob_18_bed_step_diagram',
    ],
    examQuestionIds: ['fn_05', 'fn_06', 'fn_07'],
  },
  {
    id: 'comp_07_dimensional',
    number: 7,
    titleFa: 'کاربرد تحلیل ابعادی (باکینگهام) و تشابه مدل هیدرولیکی',
    titleEn: 'Apply dimensional analysis (Buckingham Pi) & similitude',
    chapterNumbers: [8],
    problemIds: ['prob_11_froude_model_scale'],
    examQuestionIds: ['fn_01'],
  },
  {
    id: 'comp_08_external_drag',
    number: 8,
    titleFa: 'برآورد لایه مرزی و نیروی پسای جریان بر پایه پل و اجسام',
    titleEn: 'Estimate boundary layer & hydrodynamic drag on bridge piers',
    chapterNumbers: [13],
    problemIds: ['prob_19_bridge_pier_drag'],
    examQuestionIds: ['fn_08'],
  },
  {
    id: 'comp_09_lab_verification',
    number: 9,
    titleFa: 'تحلیل داده آزمایشگاهی، منابع خطا و کنترل مهندسی جواب',
    titleEn: 'Analyze lab data, uncertainty & engineering sanity checks',
    chapterNumbers: [14],
    problemIds: ['prob_20_lab_error_synthesis'],
    examQuestionIds: ['fn_09'],
  },
];

// ============================================================================
// 4. VERIFIED STANDARDS & AGENCY MANUALS (STRICTLY SEPARATED FROM TEXTBOOKS)
// ============================================================================
export const FLUID_OFFICIAL_STANDARDS_AND_GUIDES: FluidOfficialStandardRef[] = [
  {
    id: 'std_iso_5167',
    kind: 'international_standard',
    code: 'ISO 5167 (Parts 1–4)',
    titleFa: 'اندازه‌گیری دبی سیال با ابزارهای اختلاف فشار (اوریفیس، نازل و لوله ونتوری)',
    titleEn: 'Measurement of fluid flow by means of pressure differential devices (Orifice, Nozzle, Venturi)',
    organization: 'ISO — International Organization for Standardization',
    editionOrYear: 'ISO 5167-1:2022 / ISO 5167-4:2022',
    scopeFa: 'استاندارد رسمی هندسه، ضریب تخلیه C_d و حدود عدم‌قطعیت ونتوری‌متر و اوریفیس‌متر.',
    scopeEn: 'Official metrology standard for Venturi and orifice geometry, C_d, and uncertainty bounds.',
    separationNoteFa: 'استاندارد اندازه‌گیری و آزمون — جایگزین کتاب درسی آموزش مبانی نیست.',
    separationNoteEn: 'Measurement standard — distinct from pedagogical fluid mechanics textbooks.',
    chapters: [6, 14],
    officialUrl: 'https://www.iso.org/standard/79179.html',
  },
  {
    id: 'std_astm_d445',
    kind: 'international_standard',
    code: 'ASTM D445',
    titleFa: 'روش آزمون استاندارد اندازه‌گیری لزجت سینماتیکی مایعات شفاف و کدر',
    titleEn: 'Standard Test Method for Kinematic Viscosity of Transparent and Opaque Liquids',
    organization: 'ASTM International',
    editionOrYear: 'ASTM D445-24',
    scopeFa: 'استاندارد مرجع آزمایشگاهی برای کالیبراسیون ویسکومترهای مویین و کنترل دمای حمام.',
    scopeEn: 'Reference lab test standard for capillary viscometer calibration and thermal bath control.',
    separationNoteFa: 'استاندارد آزمایشگاهی — برای مرجعیت بخش آزمایشگاه (LAB-01) و کنترل خطا.',
    separationNoteEn: 'Laboratory testing standard — referenced for LAB-01 instrumentation quality.',
    chapters: [2, 14],
    officialUrl: 'https://www.astm.org/d0445-24.html',
  },
  {
    id: 'std_usbr_wmm',
    kind: 'agency_manual',
    code: 'USBR Water Measurement Manual',
    titleFa: 'راهنمای رسمی اندازه‌گیری آب دفتر عمران آمریکا (سرریزها، فلوم‌ها و دریچه‌ها)',
    titleEn: 'USBR Water Measurement Manual (Weirs, Flumes & Flow Structures)',
    organization: 'U.S. Bureau of Reclamation (USBR)',
    editionOrYear: '3rd Ed. Revised (Official Online Edition)',
    scopeFa: 'مرجع معتبر رایگان برای ضرایب سرریز لبه تیز (مستطیلی و مثلثی)، فلوم پارشال و کنترل دبی کانال.',
    scopeEn: 'Authoritative public manual on sharp-crested weirs, flumes, and open-channel discharge measurement.',
    separationNoteFa: 'راهنمای فنی اجرایی — صرفاً جهت اتصال فصل ۱۲ و LAB-14 به عمل مهندسی آب.',
    separationNoteEn: 'Agency technical manual — bridges Ch. 12 & LAB-14 to hydraulic engineering practice.',
    chapters: [11, 12, 14],
    officialUrl: 'https://www.usbr.gov/tsc/techreferences/mands/wmm/',
  },
  {
    id: 'std_usbr_em25',
    kind: 'agency_manual',
    code: 'USBR Engineering Monograph No. 25',
    titleFa: 'طراحی هیدرولیکی حوضچه‌های آرامش و مستهلک‌کننده‌های انرژی (انواع I تا IV)',
    titleEn: 'Hydraulic Design of Stilling Basins and Energy Dissipators (EM-25)',
    organization: 'U.S. Bureau of Reclamation (Peterka / USBR)',
    editionOrYear: 'Revised Print (Official USBR Technical Reference)',
    scopeFa: 'منبع کلاسیک رده‌بندی پرش هیدرولیکی بر حسب عدد فرود و طول تقریبی پرش L_j.',
    scopeEn: 'Classic empirical reference for hydraulic jump classification vs. Fr₁ and jump length L_j.',
    separationNoteFa: 'طراحی تفصیلی حوضچه آرامش در درس سازه‌های هیدرولیکی (CE-805) تدریس می‌شود.',
    separationNoteEn: 'Detailed basin structural design belongs to Hydraulic Structures (CE-805).',
    chapters: [12],
    officialUrl: 'https://www.usbr.gov/tsc/techreferences/hydraulics_lab/pubs/EM/EM25.pdf',
  },
  {
    id: 'std_nist_webbook',
    kind: 'agency_manual',
    code: 'NIST Chemistry WebBook (IAPWS-95)',
    titleFa: 'پایگاه داده رسمی خواص ترموفیزیکی آب و سیالات (چگالی، لزجت، فشار بخار)',
    titleEn: 'NIST Thermophysical Properties of Fluid Systems (Water / IAPWS-95)',
    organization: 'National Institute of Standards and Technology (NIST)',
    editionOrYear: 'SRD 69 (Live Reference Database)',
    scopeFa: 'مرجع راستی‌آزمایی جداول چگالی، لزجت، کشش سطحی و فشار بخار آب در ۰ تا ۱۰۰ درجه سانتی‌گراد.',
    scopeEn: 'Authoritative verification source for water density, viscosity, surface tension & vapor pressure (0–100°C).',
    separationNoteFa: 'پایگاه داده مرجع فیزیکی — داده‌های جدول خواص آب استودیوی سیالات با آن هم‌خوان است.',
    separationNoteEn: 'Thermophysical reference database — benchmark for the Fluid Studio water table.',
    chapters: [1, 2, 6],
    officialUrl: 'https://webbook.nist.gov/chemistry/fluid/',
  },
  {
    id: 'std_iran_noor_water',
    kind: 'iran_guideline',
    code: 'نشریات فنی نظام فنی و اجرایی کشور (گروه مهندسی آب)',
    titleFa: 'ضوابط و نشریات رسمی سازمان برنامه و بودجه (از جمله نشریه ۱۱۷-۳ خطوط انتقال و شبکه‌های آب)',
    titleEn: 'Iran Plan & Budget Organization Technical Water Standards (e.g., Pub. 117-3)',
    organization: 'سازمان برنامه و بودجه کشور — دفتر نظام فنی و اجرایی (nezamfanni.ir)',
    editionOrYear: 'آخرین ویرایش ابلاغی در درگاه رسمی نظام فنی و اجرایی',
    scopeFa: 'مرجع ضوابط طراحی اجرایی خطوط انتقال، سرعت‌های مجاز و ضرایب در پروژه‌های عمرانی ایران (خارج از هسته تئوری پایه مکانیک سیالات).',
    scopeEn: 'Official Iranian civil design standards for water mains and allowable velocities (downstream engineering codes).',
    separationNoteFa: 'توجه مهم: ضابطه اجرایی است نه کتاب درسی؛ دانشجو ابتدا باید اصول مکانیک سیالات را بیاموزد و سپس در دروس آبرسانی/هیدرولیک نسخه رسمی ابلاغی را از درگاه nezamfanni.ir استعلام کند.',
    separationNoteEn: 'Design guideline, not a textbook — verify the latest official revision on nezamfanni.ir during applied design courses.',
    chapters: [9, 10, 11],
    officialUrl: 'https://nezamfanni.ir/',
  },
];

// ============================================================================
// 5. STRUCTURED SOFTWARE EXERCISES (STAGE 7 — HANDS-ON SI WORKFLOWS)
// ============================================================================
export const FLUID_SOFTWARE_EXERCISES: FluidSoftwareExercise[] = [
  {
    softwareId: 'sw_excel',
    softwareName: 'Microsoft Excel / LibreOffice Calc',
    scope: 'core_support',
    chapterNumbers: [9, 10, 11, 14],
    prerequisiteFa: 'حل دستی حداقل یک مسئله دارسی–ویسباخ و یک مسئله عمق نرمال مانینگ.',
    prerequisiteEn: 'Manual solution of at least one Darcy–Weisbach and one SI Manning problem.',
    taskTitleFa: 'تمرین ۱: حلگر تکراری کولبروک–وایت و جدول حساسیت قطر (D⁻⁵)',
    taskTitleEn: 'Exercise 1: Iterative Colebrook–White Solver & D⁻⁵ Sensitivity Table',
    stepsFa: [
      'ستون‌های Q, D, ε, L, ν را با واحدهای دقیق SI بسازید و Re و ε/D را فرمول‌نویسی کنید.',
      'تخمین اولیه f₀ را با فرمول صریح هالند (Haaland) حساب کرده و با Goal Seek یا ۳ ستون تکرار به معادله دقیق کولبروک همگرا کنید.',
      'نمودار افت هد h_f بر حسب قطر D (از 150 تا 400 mm) را رسم و قانون توان پنجم را روی نمودار تأیید کنید.',
    ],
    deliverableFa: 'کاربرگ SI + نمودار h_f در برابر D با خطای کمتر از 0.1% نسبت به استودیوی زنده.',
    deliverableEn: 'SI spreadsheet + h_f vs. D chart within 0.1% of the live Fluid Studio solver.',
    boundaryReminderFa: 'دانشجو باید پیش از استفاده از Goal Seek بتواند ناحیه مودی را دستی تشخیص دهد.',
    officialDocsUrl: 'https://support.microsoft.com/en-us/excel',
  },
  {
    softwareId: 'sw_python',
    softwareName: 'Python (NumPy / SciPy / Matplotlib)',
    scope: 'core_support',
    chapterNumbers: [8, 9, 11, 12, 14],
    prerequisiteFa: 'آشنایی پایه با توابع، آرایه و حل معادله غیرخطی تک‌متغیره.',
    prerequisiteEn: 'Basic Python functions, arrays, and 1D root finding.',
    taskTitleFa: 'تمرین ۲: رسم نمودار مودی، منحنی انرژی مخصوص E(y) و برازش داده‌های LAB-08',
    taskTitleEn: 'Exercise 2: Moody Chart, E(y) Curve & LAB-08 Error Plot in Python',
    stepsFa: [
      'تابع `colebrook_f(Re, rel_rough)` را با `scipy.optimize.brentq` بنویسید و برای ۵ مقدار ε/D منحنی‌های مودی را در مقیاس log-log رسم کنید.',
      'منحنی E(y) = y + Q²/(2gA²) را برای کانال ذوزنقه‌ای رسم کرده و نقطه حداقل (y_c, E_min) را عددی بیابید.',
      'داده‌های آموزشی فرضی LAB-08 را وارد کرده و نمودار مقایسه f_exp با منحنی مودی همراه با نوار خطای ±5% ترسیم کنید.',
    ],
    deliverableFa: 'اسکریپت تمیز پایتون + دو نمودار علمی دارای برچسب محور و واحد SI.',
    deliverableEn: 'Clean Python script + two publication-grade SI-labeled plots.',
    boundaryReminderFa: 'خروجی کد باید همیشه با کنترل ابعادی و یک نقطه دستی راستی‌آزمایی شود.',
    officialDocsUrl: 'https://docs.scipy.org/doc/scipy/',
  },
  {
    softwareId: 'sw_matlab',
    softwareName: 'MATLAB / GNU Octave',
    scope: 'core_support',
    chapterNumbers: [9, 11, 12],
    prerequisiteFa: 'تسلط بر معادلات مانینگ، انرژی مخصوص و پرش بلانژه روی کاغذ.',
    prerequisiteEn: 'Paper-and-pencil mastery of Manning, specific energy, and Belanger jump.',
    taskTitleFa: 'تمرین ۳: حلگر عمق نرمال ذوزنقه‌ای و مقایسه عمق مزدوج با عمق متناوب',
    taskTitleEn: 'Exercise 3: Trapezoidal Normal Depth (`fzero`) & Alternate vs. Conjugate Depth',
    stepsFa: [
      'تابع مانده معادله مانینگ را برای مقطع ذوزنقه‌ای نوشته و با `fzero` عمق نرمال y_n را محاسبه کنید.',
      'برای بازه Fr₁ ∈ [1.5, 10]، نسبت y₂/y₁ و درصد اتلاف انرژی ΔE/E₁ پرش هیدرولیکی را ترسیم کنید.',
    ],
    deliverableFa: 'فایل `.m` سازگار با MATLAB/Octave + نمودار راندمان اتلاف انرژی پرش.',
    deliverableEn: 'MATLAB/Octave `.m` script + hydraulic jump energy dissipation curve.',
    boundaryReminderFa: 'ابزار مکمل محاسبات عددی؛ جایگزین درک فیزیکی نمودار E(y) و M(y) نیست.',
    officialDocsUrl: 'https://www.mathworks.com/help/matlab/',
  },
  {
    softwareId: 'sw_epanet',
    softwareName: 'US EPA EPANET 2.2 (آشنایی مقدماتی)',
    scope: 'intro_optional',
    chapterNumbers: [9, 10],
    prerequisiteFa: 'تسلط کامل بر فصل ۹ (افت اصلی و موضعی) و فصل ۱۰ (EGL/HGL و پمپ).',
    prerequisiteEn: 'Full mastery of Ch. 9 (major/minor losses) and Ch. 10 (EGL/HGL & pumps).',
    taskTitleFa: 'تمرین ۴ (اختیاری): راستی‌آزمایی خط انتقال تک‌مسیره مخزن–پمپ–مخزن',
    taskTitleEn: 'Exercise 4 (Optional): Single-Line Reservoir–Pump–Reservoir Verification',
    stepsFa: [
      'یک خط انتقال ساده (دو مخزن، یک پمپ و یک لوله 700 m) با فرمول Darcy–Weisbach در EPANET تعریف کنید.',
      'هد پیزومتری گره‌ها و شیب هیدرولیکی خروجی نرم‌افزار را با حل دستی فصل ۱۰ و استودیوی زنده مقایسه کنید.',
    ],
    deliverableFa: 'جدول مقایسه هد گره‌ها بین حل دستی و EPANET (اختلاف < 1%).',
    deliverableEn: 'Node-head verification table comparing hand calc vs. EPANET (<1% diff).',
    boundaryReminderFa: 'مرز رسمی درس: طراحی شبکه حلقوی شهری و تحلیل کیفیت آب متعلق به درس آبرسانی (CE-807) است.',
    officialDocsUrl: 'https://www.epa.gov/water-research/epanet',
  },
  {
    softwareId: 'sw_hecras',
    softwareName: 'USACE HEC-RAS (آشنایی مقدماتی)',
    scope: 'intro_optional',
    chapterNumbers: [11, 12],
    prerequisiteFa: 'تسلط بر فصل ۱۱ (مانینگ و عمق بحرانی) و فصل ۱۲ (پروفیل‌های کیفی GVF و پرش).',
    prerequisiteEn: 'Mastery of Ch. 11 (Manning & y_c) and Ch. 12 (GVF profiles & hydraulic jump).',
    taskTitleFa: 'تمرین ۵ (اختیاری): مشاهده پروفیل M1/M2 و خط انرژی یک کانال منشوری',
    taskTitleEn: 'Exercise 5 (Optional): Observing M1/M2 Profiles in a Prismatic Channel',
    stepsFa: [
      'یک کانال مستطیلی منشوری به طول 500 m با z = 0، b = 4 m و n = 0.015 در حالت Steady Flow بسازید.',
      'عمق نرمال y_n، عمق بحرانی y_c و خط انرژی EGL خروجی را با مقادیر دستی فصل ۱۱ تطبیق دهید.',
    ],
    deliverableFa: 'تصویر پروفیل طولی سطح آب + تفسیر فیزیکی انحنای منحنی برگشت آب.',
    deliverableEn: 'Water-surface longitudinal profile + physical interpretation of backwater curvature.',
    boundaryReminderFa: 'مرز رسمی درس: مدل‌سازی دوبعدی سیلاب و پل متعلق به درس هیدرولیک کاربردی و رودخانه (CE-802/804) است.',
    officialDocsUrl: 'https://www.hec.usace.army.mil/software/hec-ras/documentation.aspx',
  },
];
