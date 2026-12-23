/**
 * Phase 1 Educational Roadmap & Curriculum Architecture
 * Faculty 6: Structural Steel Engineering (fac06 / CE-600) — Daneshgahe Omran (دانشگاه عمران)
 *
 * Covers:
 * 1. Beginner Zero-Prerequisite Orientation (11-point Freshman Bridge)
 * 2. Remedial Math, Statics & Mechanics Prerequisite Refreshers (P1..P4)
 * 3. Full 19-Unit (الف..ق) Curriculum Map covering all 228 Prompt Topics (1..228)
 * 4. 23 Virtual Interactive Labs Plan & Existing Engine Mapping (Tool 22 + Shared Tools)
 * 5. Assessment Spec, 22-Block Lesson Standard & 100-Point Quality Rubric (Section 12)
 * 6. Honest Verified Bibliography & Non-Mixed Code Families Registry (Sections 8 & 9)
 * 7. Core Bilingual Glossary Seed (FA/EN)
 */

import type {
  AcademicBibliographyEntry,
  BeginnerOrientation11,
} from '../../university_lessons_types';
import type { SteelModeId } from '../../../contracts/calculator_modes';

export const FAC06_LAST_SCIENTIFIC_REVIEW = '2026-12-01';

export type Fac06PhaseStatus =
  | 'existing_core'
  | 'shared_fac01'
  | 'shared_fac02'
  | 'shared_fac07'
  | 'planned_phase_3'
  | 'planned_phase_4'
  | 'planned_phase_5'
  | 'planned_phase_6'
  | 'planned_phase_7'
  | 'planned_phase_8'
  | 'planned_phase_9'
  | 'planned_phase_10'
  | 'planned_phase_11'
  | 'planned_phase_12';

export interface Fac06PrereqRefresher {
  id: string;
  num: string;
  titleFa: string;
  titleEn: string;
  highSchoolSourceFa: string;
  highSchoolSourceEn: string;
  whyNeededFa: string;
  whyNeededEn: string;
  conceptsFa: string[];
  conceptsEn: string[];
  keyFormulaLatex: string;
  formulaMeaningFa: string;
  formulaMeaningEn: string;
  miniExampleFa: string;
  miniExampleEn: string;
  miniExampleLatex: string;
  relatedAssetId?: string;
}

export interface Fac06RoadmapModule {
  order: number;
  groupId: string;
  groupLabelFa: string;
  groupLabelEn: string;
  code: string;
  titleFa: string;
  titleEn: string;
  coveredTopicNumbers: number[];
  targetPhase: number;
  status: Fac06PhaseStatus;
  prereqModuleCodes: string[];
  remedialRefresherIds: string[];
  learningObjectivesFa: string[];
  learningObjectivesEn: string[];
  visualTargetsFa: string[];
  visualTargetsEn: string[];
  interactiveTargetsFa: string[];
  interactiveTargetsEn: string[];
  existingLessonIds: string[];
  linkedCalcId?: 'steel_lab' | 'frame_2d' | 'column_buckling' | 'axial_stress';
  linkedSteelMode?: SteelModeId;
}

export interface Fac06VirtualLabPlan {
  labNum: number;
  id: string;
  titleFa: string;
  titleEn: string;
  targetPhase: number;
  status: 'existing_partial' | 'existing_core' | 'planned';
  hostAsset: string;
  lessonId: string;
  calcId?: 'steel_lab' | 'frame_2d' | 'column_buckling' | 'axial_stress';
  steelMode?: SteelModeId;
  inputsFa: string[];
  outputsFa: string[];
  visualModeFa: string;
  scientificLimitationFa: string;
  scientificLimitationEn: string;
}

export interface Fac06StandardFamilyNote {
  id: string;
  codeFamily: string;
  jurisdictionFa: string;
  jurisdictionEn: string;
  scopeFa: string;
  scopeEn: string;
  verificationNoteFa: string;
  verificationNoteEn: string;
}

export interface Fac06GlossaryTerm {
  id: string;
  termFa: string;
  termEn: string;
  symbol?: string;
  category: 'materials' | 'sections' | 'members' | 'connections' | 'seismic' | 'execution';
  defFa: string;
  defEn: string;
}

// ============================================================================
// 1. ZERO-PREREQUISITE FRESHMAN ORIENTATION (Section 2)
// ============================================================================
export const FAC06_CORE_ORIENTATION: BeginnerOrientation11 = {
  whatAndWhyFa:
    'مهندسی سازه‌های فولادی (Structural Steel Engineering) دانشی است که نشان می‌دهد چگونه از ورق‌ها و پروفیل‌های فولادی ساخته‌شده در کارخانه، اسکلت ساختمان‌های بلند، سوله‌های صنعتی، پل‌های دهانه‌بزرگ، برج‌ها و خرپاهایی بسازیم که در برابر وزن، باد، برف، جرثقیل و زلزله ایمن، شکل‌پذیر و اقتصادی باشند. برخلاف بتن که در محل پروژه ریخته می‌شود و در کشش ضعیف است، فولاد در هر دو حالت کشش و فشار بسیار قوی و انعطاف‌پذیر است؛ اما به دلیل نازک و لاغر بودن ورق‌ها، بزرگ‌ترین چالش آن کنترل کمانش، طراحی دقیق اتصالات پیچی و جوشی، و حفاظت در برابر خوردگی و حریق است.',
  whatAndWhyEn:
    'Structural Steel Engineering teaches how factory-rolled profiles and welded plates are assembled into safe, ductile, economical buildings, industrial halls, bridges, towers, and trusses. Unlike cast-in-place concrete, steel excels in both tension and compression, making buckling stability, connection detailing, fatigue, corrosion, and fire protection central design priorities.',
  whatEngineerDoesFa:
    'در چرخه یک سازه فولادی، هفت نقش مجزا ولی به‌هم‌پیوسته وجود دارد: (۱) تحلیل سازه برای یافتن نیروهای داخلی و جابه‌جایی‌ها؛ (۲) طراحی سازه و انتخاب سیستم باربر جانبی؛ (۳) طراحی اعضا (کششی، فشاری، خمشی و تیرستون) برای تمام حالات حدی؛ (۴) طراحی اتصالات پیچی، جوشی و صفحه‌ستون؛ (۵) تهیه نقشه‌های کارگاهی و ساخت قطعات در کارخانه؛ (۶) نصب مرحله‌به‌مرحله با حفظ پایداری موقت؛ و (۷) بازرسی جوش، پیچ، رنگ ضدخوردگی و پوشش ضدحریق.',
  whatEngineerDoesEn:
    'Steel engineering spans seven distinct yet linked stages: structural analysis, lateral-system selection, member limit-state design, bolted/welded connection design, shop detailing and factory fabrication, staged erection with temporary bracing, and QA/QC inspection of welds, bolts, and coatings.',
  humanProblemSolvedFa:
    'ساختن دهانه‌های عریض بدون ستون میانی (سوله و پل)، برج‌های سبک‌تر با بار لرزه‌ای کمتر و اجرای سریع در شرایط آب‌وهوایی دشوار بدون فولاد ساختمانی تقریباً ناممکن است. طراحی علمی فولاد از فروریزش کمانشی ناگهانی، پارگی ترد در محل سوراخ پیچ یا جوش معیوب، و آسیب حرارتی در آتش‌سوزی جلوگیری می‌کند.',
  humanProblemSolvedEn:
    'Long column-free spans, lightweight tall frames, and rapid all-weather erection rely on structural steel. Rigorous steel design prevents sudden buckling instability, brittle bolt/weld fracture, cyclic fatigue cracking, and fire-induced collapse.',
  realProjectAppsFa: [
    'ساختمان‌های اسکلت فلزی چندطبقه و برج‌ها با قاب خمشی یا مهاربندی‌شده.',
    'سوله‌های صنعتی و انبارهای دهانه‌بزرگ با قاب شیبدار، تیرورق و جرثقیل سقفی.',
    'پل‌های جاده‌ای و ریلی فولادی (تیرورقی، خرپایی و مرکب فولاد–بتن).',
    'دکل‌های مخابراتی، سازه‌های فضاکار سقف استادیوم‌ها و سازه‌های سبک سردنوردشده.',
  ],
  realProjectAppsEn: [
    'Multi-story steel moment and braced building frames.',
    'Long-span industrial sheds with tapered plate girders and overhead crane runways.',
    'Highway and railway steel girder, truss, and composite bridges.',
    'Transmission towers, long-span space trusses, and cold-formed lightweight framing.',
  ],
  everydayExamplesFa: [
    'قوطی نوشابه خالی زیر فشار: دیواره فلزی بسیار محکم است اما به محض ایجاد یک فرورفتگی کوچک ناگهان مچاله می‌شود — بهترین تصویر شهودی از کمانش موضعی ورق‌های نازک فولادی.',
    'خط‌کش فلزی روی لبه در برابر حالت تخت: همان میزان فلز وقتی عمودی قرار گیرد ده‌ها برابر سخت‌تر خم می‌شود، مشروط به آنکه به پهلو نچرخد (ایده اصلی شکل I و کمانش جانبی–پیچشی LTB).',
    'گیره کاغذ خم‌شده رفت‌وبرگشتی: اگر سیم فولادی را چند بار خم و راست کنید از محل خمش می‌شکند — نمونه‌ای ساده از خستگی و رفتار چرخه‌ای.',
    'پاره شدن کاغذ از خط پرفراژ (سوراخ‌چین): سوراخ‌های پیچ در ورق فولادی دقیقاً مانند خط پرفراژ عمل می‌کنند و محل بحرانی گسیختگی مقطع خالص هستند.',
  ],
  everydayExamplesEn: [
    'Empty soda can under compression: thin metal crumples suddenly once dented — visual proof of local plate buckling.',
    'Metal ruler on edge vs. flat: placing material far from the neutral axis multiplies bending stiffness, provided sideways twist (LTB) is braced.',
    'Bending a paperclip back and forth until it snaps: intuitive demonstration of low-cycle fatigue.',
    'Tearing paper along perforations: bolt holes act like perforations, governing net-section fracture.',
  ],
  foundationalTerms: [
    {
      termFa: 'فولاد ساختمانی (Structural Steel)',
      termEn: 'Structural Steel',
      defFa: 'آلیاژ آهن و مقدار اندک کربن (معمولاً زیر ۰.۲۵٪) با مدول الاستیسیته $E \\approx 200\\;\\text{GPa}$ و شکل‌پذیری بالا برای ساخت اعضای باربر، متفاوت از فولادهای زنگ‌نزن یا آلیاژی خاص.',
      defEn: 'Low-carbon iron alloy ($E \\approx 200\\;\\text{GPa}$) engineered for predictable yield strength, weldability, and high ductility.',
    },
    {
      termFa: 'تنش تسلیم ($F_y$) و مقاومت کششی نهایی ($F_u$)',
      termEn: 'Yield Stress ($F_y$) & Ultimate Strength ($F_u$)',
      defFa: '$F_y$ تنشی است که فولاد در آن شروع به تغییرشکل دائمی (پلاستیک) می‌کند و $F_u$ بیشترین تنش پیش از گسیختگی نهایی است.',
      defEn: '$F_y$ marks the onset of permanent plastic yielding; $F_u$ is peak tensile stress before fracture.',
    },
    {
      termFa: 'شکل‌پذیری و چقرمگی (Ductility & Toughness)',
      termEn: 'Ductility & Toughness',
      defFa: 'شکل‌پذیری توانایی تغییرشکل بزرگ پیش از شکست، و چقرمگی کل انرژی جذب‌شده (سطح زیر نمودار تنش–کرنش) پیش از گسیختگی است.',
      defEn: 'Ductility measures plastic deformation capacity before fracture; toughness is total absorbed strain energy prior to failure.',
    },
    {
      termFa: 'کمانش (Buckling)',
      termEn: 'Buckling',
      defFa: 'ناپایداری ناگهانی جانبی یا پیچشی یک عضو یا ورق تحت فشار که اغلب در تنشی بسیار کمتر از تنش تسلیم $F_y$ رخ می‌دهد.',
      defEn: 'Sudden geometric instability under compression that can occur well below material yield stress $F_y$.',
    },
    {
      termFa: 'حالات حدی مقاومت و بهره‌برداری (LRFD / ASD)',
      termEn: 'Strength & Serviceability Limit States (LRFD / ASD)',
      defFa: 'دو فلسفه ایمنی طراحی: در LRFD بارها بزرگ‌نمایی و مقاومت‌ها کاهش داده می‌شوند ($R_u \\le \\phi R_n$)؛ در ASD بارهای بهره‌برداری با مقاومت مجاز ($R_a \\le R_n / \\Omega$) مقایسه می‌شوند.',
      defEn: 'LRFD compares factored loads against reduced nominal strength ($R_u \\le \\phi R_n$); ASD compares service loads against allowable strength ($R_a \\le R_n/\\Omega$).',
    },
  ],
  mathPhysicsPrereqsFa: [
    'تعادل نیروهای دوبعدی، گشتاور نیرو و ترسیم نمودار جسم آزاد (FBD) و نمودارهای برش و لنگر ($V, M$).',
    'تعریف تنش عمودی $\\sigma = P/A$، تنش برشی $\\tau = V/A$، کرنش $\\varepsilon = \\Delta L/L$ و قانون هوک $\\sigma = E\\varepsilon$.',
    'محاسبه سطح مقطع، مرکز سطح، ممان اینرسی $I$، مدول مقطع $S = I/c$ و شعاع ژیراسیون $r = \\sqrt{I/A}$.',
    'تبدیل واحدهای SI ($\\text{N, kN, mm, m, MPa = N/mm}^2, \\text{GPa}$) و خواندن دقیق نمودارها.',
  ],
  mathPhysicsPrereqsEn: [
    '2D static equilibrium, moments, Free-Body Diagrams (FBD), and shear/moment diagrams ($V, M$).',
    'Normal/shear stress ($\\sigma = P/A, \\tau = V/A$), axial strain ($\\varepsilon = \\Delta L/L$), and Hooke’s law ($\\sigma = E\\varepsilon$).',
    'Cross-sectional area $A$, centroid, moment of inertia $I$, section modulus $S$, and radius of gyration $r = \\sqrt{I/A}$.',
    'Consistent SI units ($\\text{kN, mm, m, MPa = N/mm}^2, \\text{GPa}$).',
  ],
  civilBranchesConnectionFa:
    'دانشکده فولاد بر دوش استاتیک (دانشکده ۱)، مقاومت مصالح و تحلیل سازه (دانشکده ۲) ایستاده است و پیوند مستقیم با مهندسی زلزله (دانشکده ۷)، مقاطع مرکب بتنی (دانشکده ۵)، مهندسی پی و صفحه‌ستون (دانشکده ۳)، پل و سازه‌های خاص (دانشکده ۱۱) و مدیریت ساخت و کنترل کیفیت (دانشکده ۱۰) دارد.',
  civilBranchesConnectionEn:
    'Steel Design builds directly upon Statics (Fac. 1), Mechanics of Materials, and Structural Analysis (Fac. 2), while integrating tightly with Earthquake Engineering (Fac. 7), Composite Concrete (Fac. 5), Foundations (Fac. 3), Bridges (Fac. 11), and Construction QA/QC (Fac. 10).',
  toolsAndSoftwareFa: [
    'آزمایشگاه یکپارچه طراحی فولاد (ابزار ۲۲) و ۲۳ شبیه‌ساز مرحله‌ای تعاملی.',
    'جداول مشخصات مقاطع استاندارد (پروفیل‌های W، IPE، IPB/HEB، ناودانی، نبشی، قوطی و لوله).',
    'گردش کار حرفه‌ای و کنترل دستی نرم‌افزارهای ETABS، SAP2000، STAAD.Pro، Robot، Tekla Structures، IDEA StatiCa، OpenSees و ABAQUS/ANSYS.',
  ],
  toolsAndSoftwareEn: [
    'Integrated Steel Design Lab (Tool 22) and 23 staged interactive virtual laboratories.',
    'Standard rolled & built-up section tables (W-shapes, IPE, HEB/IPB, channels, angles, HSS, pipes).',
    'Professional workflow & hand-check auditing for ETABS, SAP2000, STAAD.Pro, Robot, Tekla, IDEA StatiCa, OpenSees, and ABAQUS/ANSYS.',
  ],
  lessonRoadmapFa: [
    'مرحله ۱ (فازهای ۳ و ۴): مبانی فولاد، متالورژی و رفتار تنش–کرنش، هندسه مقاطع و جداول، و فلسفه طراحی LRFD/ASD.',
    'مرحله ۲ (فازهای ۵ و ۶): طراحی کامل اعضا (کششی، فشاری، خمشی و تیرستون) و طراحی اتصالات پیچی، جوشی و تیر به ستون.',
    'مرحله ۳ (فازهای ۷ تا ۹): طراحی لرزه‌ای و مهاربندی، سوله و پل و سازه‌های خاص، ساخت و نصب، خوردگی و حریق.',
    'مرحله ۴ (فازهای ۱۰ تا ۱۲): تحلیل مرتبه دوم و غیرخطی و FEM، گردش کار نرم‌افزارها، ۲۳ آزمایشگاه و ۱۴ پروژه جامع.',
  ],
  lessonRoadmapEn: [
    'Stage 1 (Phases 3–4): Steel fundamentals, material mechanics, section properties/classification, and LRFD vs. ASD safety philosophy.',
    'Stage 2 (Phases 5–6): Member design (tension, compression, beams, beam-columns) and bolted, welded, & beam-to-column connections.',
    'Stage 3 (Phases 7–9): Seismic steel systems & bracing, industrial halls/bridges, fabrication, erection, corrosion & fire protection.',
    'Stage 4 (Phases 10–12): Second-order/nonlinear/FEM analysis, software workflows, 23 labs, and 14 capstone design projects.',
  ],
  readinessQuestions: [
    {
      id: 'f6_rq1',
      qFa: 'اگر فولاد معمولی ST37 ($F_y = 240\\;\\text{MPa}$) را با فولاد پرمقاومت A992 ($F_y = 345\\;\\text{MPa}$) در همان تیر با مقطع یکسان جایگزین کنیم، خیز الاستیک تیر زیر بار بهره‌برداری چه تغییری می‌کند؟',
      qEn: 'Replacing $F_y = 240\\;\\text{MPa}$ steel with $F_y = 345\\;\\text{MPa}$ steel in the exact same beam section changes elastic service deflection by:',
      optionsFa: [
        'حدود ۴۴٪ کاهش می‌یابد چون $F_y$ بیشتر شده است',
        'تقریباً بدون تغییر می‌ماند چون مدول الاستیسیته $E \\approx 200\\;\\text{GPa}$ برای هر دو یکسان است',
        'دو برابر می‌شود',
        'به صفر می‌رسد',
      ],
      optionsEn: [
        'Decreases by ~44% because $F_y$ increased',
        'Stays essentially unchanged because $E \\approx 200\\;\\text{GPa}$ is virtually identical',
        'Doubles',
        'Drops to zero',
      ],
      correctIndex: 1,
      explanationFa:
        'خیز الاستیک تیر تابع سختی خمشی $EI$ است و تمام فولادهای ساختمانی کربنی و کم‌آلیاژ مدول الاستیسیته تقریباً یکسان $E \\approx 200\\;\\text{GPa}$ دارند؛ بالا بردن $F_y$ ظرفیت مقاومت را زیاد می‌کند نه سختی الاستیک را.',
      explanationEn:
        'Elastic deflection depends on $EI$. Since structural steels share $E \\approx 200\\;\\text{GPa}$, increasing $F_y$ raises strength rather than elastic stiffness.',
    },
    {
      id: 'f6_rq2',
      qFa: 'چرا در ستون‌های فولادی لاغر، خطرناک‌ترین حالت شکست معمولاً کمانش است نه خرد شدن یا تسلیم فشاری؟',
      qEn: 'Why does buckling usually govern slender steel columns before material yielding?',
      optionsFa: [
        'چون فولاد در فشار مقاومتی ندارد',
        'چون به دلیل لاغری ($KL/r$ بالا)، عضو پیش از رسیدن تنش به $F_y$ دچار ناپایداری جانبی می‌شود',
        'چون وزن فولاد خیلی کم است',
        'چون پیچ‌ها همیشه قبل از ستون می‌برند',
      ],
      optionsEn: [
        'Steel has no compressive strength',
        'High slenderness ($KL/r$) causes lateral instability at a critical stress below $F_y$',
        'Steel is too lightweight',
        'Bolts always shear before column loading',
      ],
      correctIndex: 1,
      explanationFa:
        'تنش بحرانی اویلر $F_e = \\pi^2 E / (KL/r)^2$ با مجذور لاغری نسبت عکس دارد؛ بنابراین در ستون‌های بلند، $F_e$ می‌تواند بسیار کمتر از $F_y$ باشد.',
      explanationEn:
        'Euler critical stress $F_e = \\pi^2 E/(KL/r)^2$ drops quadratically with slenderness, triggering buckling well below $F_y$.',
    },
    {
      id: 'f6_rq3',
      qFa: 'تفاوت کلیدی «تحلیل سازه» با «طراحی عضو فولادی» چیست؟',
      qEn: 'What distinguishes structural analysis from steel member design?',
      optionsFa: [
        'هیچ تفاوتی ندارند و هر دو یک کارند',
        'تحلیل، نیروهای داخلی ($N, V, M$) و تغییرمکان‌ها را محاسبه می‌کند؛ طراحی، مقطع و اتصال مناسب را برای تحمل ایمن آن‌ها کنترل و انتخاب می‌کند',
        'تحلیل فقط برای بتن است و طراحی فقط برای فولاد',
        'طراحی قبل از شناخت بارها انجام می‌شود',
      ],
      optionsEn: [
        'They are identical tasks',
        'Analysis computes internal forces ($N, V, M$) and displacements; design selects and verifies sections/connections to resist them safely',
        'Analysis is only for concrete, design only for steel',
        'Design is performed without knowing loads',
      ],
      correctIndex: 1,
      explanationFa:
        'در گردش کار مهندسی، ابتدا مدل تحلیل نیروهای تقاضا را می‌دهد و سپس طراح فولاد ظرفیت حالات حدی اعضا و اتصالات را با تقاضا مقایسه و بهینه‌سازی می‌کند.',
      explanationEn:
        'Analysis delivers force/displacement demands; steel design verifies limit-state capacities and details members and joints.',
    },
    {
      id: 'f6_rq4',
      qFa: 'در یک تیر فولادی با مقطع I که زیر بار ثقلی خم می‌شود، کدام بال مستعد کمانش جانبی–پیچشی (LTB) است؟',
      qEn: 'In a simply supported steel I-beam under downward gravity load, which flange tends to buckle laterally (LTB)?',
      optionsFa: [
        'بال پایینی (کششی)',
        'بال بالایی (فشاری) در صورت نبود مهار جانبی کافی',
        'فقط محور خنثی',
        'هر دو بال فقط در تکیه‌گاه',
      ],
      optionsEn: [
        'Bottom (tension) flange',
        'Top (compression) flange when laterally unbraced',
        'Only the neutral axis',
        'Both flanges strictly at supports',
      ],
      correctIndex: 1,
      explanationFa:
        'در خمش مثبت، بال بالایی تحت فشار قرار می‌گیرد و شبیه یک ستون افقی می‌خواهد به پهلو کمانش کند، در حالی که بال پایینی کششی آن را عقب می‌کشد و در نتیجه پیچش همراه با جابه‌جایی جانبی (LTB) رخ می‌دهد.',
      explanationEn:
        'Under positive bending, the compressed top flange attempts to buckle sideways while the tension bottom flange restrains it, producing lateral-torsional buckling.',
    },
    {
      id: 'f6_rq5',
      qFa: 'در یک مثال طراحی فولاد، آیا مجاز است ضرایب بار LRFD آمریکا را با تنش مجاز ASD یا ضرایب جزئی Eurocode 3 مخلوط کنیم؟',
      qEn: 'Is it valid to mix LRFD load factors with ASD allowable stresses or Eurocode 3 partial factors in one calculation?',
      optionsFa: [
        'بله، برای اطمینان بیشتر همیشه باید مخلوط شوند',
        'خیر؛ هر محاسبه طراحی باید درون یک نظام آیین‌نامه‌ای و یک فلسفه ایمنی مشخص و یکپارچه (LRFD یا ASD) انجام شود',
        'فقط در اتصالات پیچی مجاز است',
        'تفاوتی در نتیجه ایجاد نمی‌کند',
      ],
      optionsEn: [
        'Yes, mixing always adds safety',
        'No; every design check must stay strictly within one consistent code system and safety format (LRFD or ASD)',
        'Only permitted for bolted connections',
        'It makes no difference to the result',
      ],
      correctIndex: 1,
      explanationFa:
        'ضرایب بار و مقاومت هر آیین‌نامه با هم کالیبره شده‌اند؛ اختلاط LRFD و ASD یا ترکیب آیین‌نامه‌های مختلف، مبنای آماری ایمنی را از بین می‌برد و خطای حرفه‌ای محسوب می‌شود.',
      explanationEn:
        'Load and resistance factors are statistically calibrated together within each code family; mixing formats invalidates reliability.',
    },
  ],
};

// ============================================================================
// 2. REMEDIAL PREREQUISITE REFRESHERS (P1..P4)
// ============================================================================
export const FAC06_PREREQ_REFRESHERS: Fac06PrereqRefresher[] = [
  {
    id: 'f6_pre_statics',
    num: 'P1',
    titleFa: 'مرور جبرانی ۱: تعادل استاتیکی، نمودار جسم آزاد (FBD) و برش–لنگر ($V, M$)',
    titleEn: 'Remedial 1: Static Equilibrium, FBD & Shear–Moment ($V, M$)',
    highSchoolSourceFa: 'فیزیک دبیرستان + استاتیک پایه (دانشکده ۱)',
    highSchoolSourceEn: 'High-School Physics + Statics (Fac. 1)',
    whyNeededFa:
      'پیش از انتخاب هر تیر، ستون یا پیچ، باید دقیقاً بدانیم چه مقدار نیروی محوری $N$، برش $V$ و لنگر $M$ به آن عضو یا اتصال می‌رسد.',
    whyNeededEn:
      'Every member and connection design begins by determining accurate internal axial force $N$, shear $V$, and bending moment $M$.',
    conceptsFa: [
      'معادلات تعادل دوبعدی: $\\sum F_x = 0$، $\\sum F_y = 0$ و $\\sum M_O = 0$.',
      'رابطه دیفرانسیلی بار، برش و لنگر: $dV/dx = -w$ و $dM/dx = V$؛ محل صفر شدن برش، محل لنگر بیشینه است.',
      'تبدیل یکنواخت واحدها: $1\\;\\text{kN} = 1000\\;\\text{N}$ و $1\\;\\text{kN}\\cdot\\text{m} = 10^6\\;\\text{N}\\cdot\\text{mm}$.',
    ],
    conceptsEn: [
      '2D equilibrium equations: $\\sum F_x = 0$, $\\sum F_y = 0$, $\\sum M_O = 0$.',
      'Differential relations $dV/dx = -w$ and $dM/dx = V$; zero shear locates peak moment.',
      'Consistent unit conversion: $1\\;\\text{kN}\\cdot\\text{m} = 10^6\\;\\text{N}\\cdot\\text{mm}$.',
    ],
    keyFormulaLatex: 'M_{\\max,\\text{UDL}} = \\frac{w L^2}{8}, \\qquad V_{\\max} = \\frac{w L}{2}',
    formulaMeaningFa: 'برای یک تیر دوسر ساده به دهانه $L$ زیر بار گسترده یکنواخت $w$، بیشترین لنگر در وسط دهانه و بیشترین برش در تکیه‌گاه‌ها رخ می‌دهد.',
    formulaMeaningEn: 'For a simply supported beam of span $L$ under uniform load $w$, peak moment occurs at midspan and peak shear at supports.',
    miniExampleFa: 'تیر ساده به طول $L = 6\\;\\text{m}$ زیر بار ضریب‌دار $w_u = 24\\;\\text{kN/m}$ چه $V_u$ و $M_u$ دارد؟',
    miniExampleEn: 'A $6\\;\\text{m}$ simple beam under $w_u = 24\\;\\text{kN/m}$ develops:',
    miniExampleLatex: 'V_u = \\frac{24 \\times 6}{2} = 72\\;\\text{kN}, \\qquad M_u = \\frac{24 \\times 6^2}{8} = 108\\;\\text{kN}\\cdot\\text{m}',
    relatedAssetId: 'f6_frame2d',
  },
  {
    id: 'f6_pre_mechanics',
    num: 'P2',
    titleFa: 'مرور جبرانی ۲: تنش، کرنش، مدول $E$، تسلیم $F_y$ و تنش برشی',
    titleEn: 'Remedial 2: Stress, Strain, Modulus $E$, Yield $F_y$ & Shear Stress',
    highSchoolSourceFa: 'مقاومت مصالح پایه (دانشکده ۱)',
    highSchoolSourceEn: 'Mechanics of Materials (Fac. 1)',
    whyNeededFa:
      'تمام روابط اعضای کششی، برش پیچ، جوش گوشه و ظرفیت خمشی از رابطه مستقیم نیرو با سطح مقطع و تنش‌های $F_y$ و $F_u$ می‌آیند.',
    whyNeededEn:
      'Tension checks, bolt shear, fillet welds, and flexural capacity all trace back to stress–strain relations and $F_y, F_u$.',
    conceptsFa: [
      'تنش عمودی $\\sigma = P/A$ و کرنش $\\varepsilon = \\Delta L / L$ با واحد $\\text{MPa} = \\text{N/mm}^2$.',
      'در ناحیه الاستیک خطی $\\sigma = E\\varepsilon$ با $E = 200{,}000\\;\\text{MPa}$ و $G \\approx 77{,}200\\;\\text{MPa}$.',
      'تنش تسلیم برشی فولاد طبق معیار فون‌میسز تقریباً $0.60\\,F_y$ در نظر گرفته می‌شود.',
    ],
    conceptsEn: [
      'Normal stress $\\sigma = P/A$ and strain $\\varepsilon = \\Delta L/L$ in $\\text{MPa} = \\text{N/mm}^2$.',
      'Linear elastic steel has $E = 200{,}000\\;\\text{MPa}$ and $G \\approx 77{,}200\\;\\text{MPa}$.',
      'Von Mises shear yield stress is approximated in steel codes as $0.60\\,F_y$.',
    ],
    keyFormulaLatex: '\\sigma = \\frac{P}{A} = E\\,\\varepsilon, \\qquad \\Delta L = \\frac{P L}{E A}, \\qquad \\tau_y \\approx 0.60\\,F_y',
    formulaMeaningFa: 'نیرو تقسیم بر مساحت برابر تنش است؛ اگر مساحت به $\\text{mm}^2$ و نیرو به $\\text{N}$ باشد، تنش مستقیم به $\\text{MPa}$ به‌دست می‌آید.',
    formulaMeaningEn: 'Force in $\\text{N}$ divided by area in $\\text{mm}^2$ yields stress directly in $\\text{MPa}$.',
    miniExampleFa: 'تسمه فولادی با $A_g = 1200\\;\\text{mm}^2$ و $F_y = 240\\;\\text{MPa}$ در چه نیروی محوری اسمی تسلیم می‌شود؟',
    miniExampleEn: 'Nominal yield load for a flat bar ($A_g = 1200\\;\\text{mm}^2, F_y = 240\\;\\text{MPa}$):',
    miniExampleLatex: 'P_{n,y} = F_y A_g = 240 \\times 1200 = 288{,}000\\;\\text{N} = 288\\;\\text{kN}',
    relatedAssetId: 'f6_calc_axial',
  },
  {
    id: 'f6_pre_section',
    num: 'P3',
    titleFa: 'مرور جبرانی ۳: ممان اینرسی $I$، مدول مقطع $S, Z$ و شعاع ژیراسیون $r$',
    titleEn: 'Remedial 3: Moment of Inertia $I$, Section Moduli $S, Z$ & Radius $r$',
    highSchoolSourceFa: 'هندسه مقاطع (مقاومت مصالح · پیوست B)',
    highSchoolSourceEn: 'Section Properties (Mechanics · Appendix B)',
    whyNeededFa:
      'انتخاب اقتصادی تیر و ستون فولادی به درک دقیق محور قوی ($x$)، محور ضعیف ($y$)، $S_x, Z_x$ (برای خمش) و $r_{\\min}$ (برای کمانش ستون) وابسته است.',
    whyNeededEn:
      'Economical steel selection relies on strong/weak axes ($x, y$), moduli $S_x, Z_x$ for bending, and $r_{\\min}$ for column buckling.',
    conceptsFa: [
      'قضیه محورهای موازی $I = \\sum (I_i + A_i d_i^2)$ توضیح می‌دهد چرا دور کردن بال‌ها از محور خنثی، سختی مقطع I را جهشی بالا می‌برد.',
      'مدول مقطع الاستیک $S = I/c$ برای لنگر تسلیم $M_y = F_y S$ و مدول مقطع پلاستیک $Z$ برای لنگر پلاستیک $M_p = F_y Z$.',
      'شعاع ژیراسیون $r = \\sqrt{I/A}$ معیار پخش‌شدگی جرم حول محور است؛ ستون همیشه حول محوری با کمترین $r$ (بیشترین $KL/r$) کمانش می‌کند.',
    ],
    conceptsEn: [
      'Parallel-axis theorem $I = \\sum(I_i + A_i d_i^2)$ explains why I-shape flanges sit far from the neutral axis.',
      'Elastic modulus $S = I/c$ gives yield moment $M_y = F_y S$; plastic modulus $Z$ gives plastic moment $M_p = F_y Z$.',
      'Radius of gyration $r = \\sqrt{I/A}$ controls buckling; columns buckle about the axis maximizing $KL/r$.',
    ],
    keyFormulaLatex: 'I = \\sum(I_i + A_i d_i^2), \\qquad S = \\frac{I}{c}, \\qquad r = \\sqrt{\\frac{I}{A}}',
    formulaMeaningFa: 'ممان اینرسی مقاومت در برابر خیز، مدول مقطع مقاومت خمشی و شعاع ژیراسیون معیار پایداری کمانشی است.',
    formulaMeaningEn: '$I$ governs stiffness/deflection, $S$ and $Z$ govern bending resistance, and $r$ governs column slenderness.',
    miniExampleFa: 'مقطعی با $A = 5380\\;\\text{mm}^2$ و $I_y = 6.04 \\times 10^6\\;\\text{mm}^4$ چه شعاع ژیراسیون ضعیفی دارد؟',
    miniExampleEn: 'Weak-axis radius of gyration for $A = 5380\\;\\text{mm}^2, I_y = 6.04\\times 10^6\\;\\text{mm}^4$:',
    miniExampleLatex: 'r_y = \\sqrt{\\frac{6.04 \\times 10^6}{5380}} \\approx 33.5\\;\\text{mm}',
    relatedAssetId: 'f6_shapes',
  },
  {
    id: 'f6_pre_stability',
    num: 'P4',
    titleFa: 'مرور جبرانی ۴: کمانش اویلری، طول مؤثر $KL$ و منطق ضرایب LRFD/ASD',
    titleEn: 'Remedial 4: Euler Buckling, Effective Length $KL$ & LRFD/ASD Logic',
    highSchoolSourceFa: 'پایداری پایه و تحلیل سازه (دانشکده ۲)',
    highSchoolSourceEn: 'Basic Stability & Structural Analysis (Fac. 2)',
    whyNeededFa:
      'بدون درک کمانش اویلر و تفاوت ضریب کاهش مقاومت $\\phi$ با ضریب اطمینان $\\Omega$، روابط فصل‌های ستون، تیر و اتصالات صرفاً حفظی به نظر می‌رسند.',
    whyNeededEn:
      'Understanding Euler buckling and the relationship between $\\phi$ (LRFD) and $\\Omega$ (ASD) turns code formulas into clear physics.',
    conceptsFa: [
      'بار بحرانی اویلر $P_e = \\pi^2 E I / (KL)^2$ و تنش اویلر $F_e = \\pi^2 E / (KL/r)^2$.',
      'ضریب طول مؤثر $K$: دوسر مفصل $K = 1.0$، دوسر گیردار $K = 0.5$ (تئوری) و ستون کنسول $K = 2.0$.',
      'در LRFD داریم $R_u \\le \\phi R_n$ (مثل $\\phi = 0.90$ برای تسلیم و $0.75$ برای گسیختگی ترد)؛ در ASD داریم $R_a \\le R_n/\\Omega$ (معمولاً $\\Omega \\approx 1.50/\\phi$).',
    ],
    conceptsEn: [
      'Euler load $P_e = \\pi^2 EI/(KL)^2$ and stress $F_e = \\pi^2 E/(KL/r)^2$.',
      'Theoretical effective length factors: pinned–pinned $K=1.0$, fixed–fixed $K=0.5$, flagpole $K=2.0$.',
      'LRFD checks $R_u \\le \\phi R_n$; ASD checks $R_a \\le R_n/\\Omega$ with $\\Omega \\approx 1.50/\\phi$.',
    ],
    keyFormulaLatex: 'F_e = \\frac{\\pi^2 E}{(KL/r)^2}, \\qquad R_u \\le \\phi R_n \\;(\\text{LRFD}), \\qquad R_a \\le \\frac{R_n}{\\Omega} \\;(\\text{ASD})',
    formulaMeaningFa: 'هرچه $KL/r$ بزرگ‌تر شود $F_e$ به‌سرعت افت می‌کند؛ شکست‌های نرم $\\phi$ بالاتر ($0.90$) و شکست‌های ترد $\\phi$ سخت‌گیرانه‌تر ($0.75$) دارند.',
    formulaMeaningEn: 'Ductile limit states receive higher $\\phi$ ($0.90$), whereas brittle rupture limit states receive stricter $\\phi$ ($0.75$).',
    miniExampleFa: 'برای ستونی با $KL/r = 100$ و $E = 200{,}000\\;\\text{MPa}$، تنش کمانش الاستیک اویلر چقدر است؟',
    miniExampleEn: 'Elastic Euler buckling stress for $KL/r = 100$ and $E = 200{,}000\\;\\text{MPa}$:',
    miniExampleLatex: 'F_e = \\frac{\\pi^2 (200{,}000)}{100^2} \\approx 197.4\\;\\text{MPa}',
    relatedAssetId: 'f6_calc_buckling',
  },
];

// ============================================================================
// 3. COMPLETE 19-UNIT CURRICULUM MAP COVERING ALL 228 TOPICS (1..228)
// ============================================================================
export const FAC06_CURRICULUM_MODULES: Fac06RoadmapModule[] = [
  {
    order: 1,
    groupId: 'sec_a',
    groupLabelFa: 'الف) مبانی مهندسی فولاد',
    groupLabelEn: 'A) Structural Steel Fundamentals',
    code: 'ST-01',
    titleFa: 'آشنایی با سازه فولادی، مسیر بار، سیستم‌ها و نقشه‌خوانی اجرایی/کارگاهی',
    titleEn: 'Steel Structures Overview, Load Path, Structural Systems & Shop Drawings',
    coveredTopicNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    targetPhase: 3,
    status: 'existing_core',
    prereqModuleCodes: [],
    remedialRefresherIds: ['f6_pre_statics'],
    learningObjectivesFa: [
      'مقایسه مزایا، محدودیت‌ها و کاربردهای سازه فولادی در برابر بتن و چوب.',
      'ردیابی مسیر انتقال بارهای ثقلی و جانبی از سقف و مهاربند تا صفحه‌ستون و پی.',
      'تفکیک دقیق مراحل تحلیل، طراحی، نقشه‌های معماری/سازه‌ای/کارگاهی، ساخت، نصب و بازرسی.',
    ],
    learningObjectivesEn: [
      'Compare structural steel advantages and limitations against concrete and timber.',
      'Trace gravity and lateral load paths from deck/bracing down to column base plates.',
      'Distinguish analysis, member/connection design, shop drawings, fabrication, erection, and QA inspection.',
    ],
    visualTargetsFa: [
      'شکل کامل اسکلت فولادی با برچسب تمام اجزا (ستون، تیر اصلی/فرعی، مهاربند، لاپه، صفحه‌ستون).',
      'نمودار مسیر انتقال بار و جدول علائم استاندارد نقشه‌های فولادی.',
    ],
    visualTargetsEn: [
      'Labeled steel frame anatomy diagram (columns, girders, joists, braces, base plates).',
      'Load-path schematic and standard structural steel drawing symbols chart.',
    ],
    interactiveTargetsFa: [
      'شناسایی تعاملی اجزای اسکلت فلزی و تشخیص نقش هر بخش.',
      'مرتب‌سازی چرخه واقعی طراحی تا بازرسی و تحویل سازه فولادی.',
    ],
    interactiveTargetsEn: [
      'Interactive steel frame component identifier with role explanations.',
      'Interactive sequencing of the design-to-inspection engineering lifecycle.',
    ],
    existingLessonIds: ['f6_intro_fundamentals'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 2,
    groupId: 'sec_b',
    groupLabelFa: 'ب) مصالح و رفتار مکانیکی فولاد',
    groupLabelEn: 'B) Steel Materials & Mechanical Behavior',
    code: 'ST-02',
    titleFa: 'متالورژی، رده‌های فولاد، منحنی تنش–کرنش، شکل‌پذیری، چقرمگی، دما و آزمون‌ها',
    titleEn: 'Metallurgy, Steel Grades, Stress–Strain Curve, Toughness, Temperature & Material Tests',
    coveredTopicNumbers: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
    targetPhase: 3,
    status: 'existing_core',
    prereqModuleCodes: ['ST-01'],
    remedialRefresherIds: ['f6_pre_mechanics'],
    learningObjectivesFa: [
      'تحلیل دقیق نواحی منحنی تنش–کرنش (الاستیک، فلات تسلیم، سخت‌شوندگی، گلویی‌شدن) برای رده‌های ST37/A36، ST52 و A992.',
      'تفسیر چقرمگی ضربه شارپی (CVN)، گذار شکست نرم به ترد، اثر دمای حریق و نرخ بارگذاری.',
      'بررسی گواهی مصالح کارخانه (Mill Test Certificate) و تفکیک فولاد ساختمانی، آلیاژی و زنگ‌نزن.',
    ],
    learningObjectivesEn: [
      'Analyze stress–strain regimes across structural steel grades (A36/ST37, ST52, A992, HSLA).',
      'Interpret Charpy V-Notch toughness, ductile-to-brittle transition, elevated temperature softening, and strain-rate effects.',
      'Audit mill test certificates and distinguish carbon, HSLA, alloy, and stainless steels.',
    ],
    visualTargetsFa: [
      'نمودار محاسباتی تنش–کرنش مقایسه‌ای چند رده فولاد با محورها و مقیاس واقعی.',
      'نمودار افت مقاومت و مدول $E$ فولاد در دمای حریق و نمودار انرژی ضربه–دما.',
    ],
    visualTargetsEn: [
      'Computed multi-grade structural steel stress–strain chart with true scale.',
      'Elevated-temperature strength/stiffness retention curve and Charpy transition graph.',
    ],
    interactiveTargetsFa: [
      'مقایسه زنده منحنی تنش–کرنش رده‌های مختلف فولاد و محاسبه انرژی جذب‌شده.',
      'تمرین مرحله‌به‌مرحله کنترل پذیرش گواهی مصالح و نسبت $F_u/F_y$.',
    ],
    interactiveTargetsEn: [
      'Interactive steel-grade stress–strain comparator computing yield strain and resilience.',
      'Step-by-step mill certificate acceptance and $F_u/F_y$ verification exercise.',
    ],
    existingLessonIds: ['f6_properties'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'tension_member',
  },
  {
    order: 3,
    groupId: 'sec_c',
    groupLabelFa: 'ج) هندسه مقاطع و ویژگی‌های سطح مقطع',
    groupLabelEn: 'C) Cross-Section Geometry & Classification',
    code: 'ST-03',
    titleFa: 'مقاطع نوردشده و ساخته‌شده، خواص $A, I, S, Z, r$، جداول اشتال و طبقه‌بندی فشردگی',
    titleEn: 'Rolled/Built-Up Profiles, Properties ($A, I, S, Z, r$), Stahl Tables & Local Slenderness Classification',
    coveredTopicNumbers: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35],
    targetPhase: 4,
    status: 'existing_core',
    prereqModuleCodes: ['ST-02'],
    remedialRefresherIds: ['f6_pre_section'],
    learningObjectivesFa: [
      'شناسایی و برچسب‌گذاری دقیق مقاطع I، H (IPE/HEB/W)، ناودانی، نبشی، سپری، قوطی، لوله، ورق و مقاطع ساخته‌شده/مرکب.',
      'محاسبه مرکز سطح، ممان اینرسی، مدول مقطع الاستیک و پلاستیک ($S, Z$)، ضریب شکل و شعاع ژیراسیون ($r_x, r_y$).',
      'طبقه‌بندی اجزای مقطع (فشرده، غیرفشرده، لاغر) بر اساس نسبت عرض به ضخامت ($b/t, h/t_w$) و کار با جداول استاندارد.',
    ],
    learningObjectivesEn: [
      'Identify rolled and built-up steel shapes (I/H, channel, angle, tee, HSS box, pipe, composite) with axis conventions.',
      'Compute centroid, $I$, elastic/plastic moduli ($S, Z$), shape factor, and $r_x, r_y$.',
      'Classify compact, noncompact, and slender compression elements via width-to-thickness ratios and section tables.',
    ],
    visualTargetsFa: [
      'شکل فنی تمام خانواده‌های مقطع با ابعاد $d, b_f, t_f, t_w, h$ و محورهای اصلی $x, y$.',
      'مقایسه نموداری توزیع تنش الاستیک ($M_y$) و پلاستیک ($M_p$) و مرزهای $\\lambda_p, \\lambda_r$.',
    ],
    visualTargetsEn: [
      'Dimensioned technical profiles for all major steel cross-section families.',
      'Elastic vs. plastic stress-block diagram and $\\lambda_p, \\lambda_r$ classification chart.',
    ],
    interactiveTargetsFa: [
      'انتخاب مقطع از کاتالوگ (W, IPE, IPB, HSS, UNP, L) و مشاهده زنده $A, I, S, Z, r$ و طبقه‌بندی بال و جان.',
      'تغییر ضخامت ورق و $F_y$ و مشاهده عبور مقطع از فشرده به غیرفشرده و لاغر.',
    ],
    interactiveTargetsEn: [
      'Interactive section explorer across W, IPE, HEB, HSS, channel, and angle shapes.',
      'Real-time width-to-thickness compactness classifier reacting to thickness and $F_y$.',
    ],
    existingLessonIds: ['f6_sections_geometry'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'compression_member',
  },
  {
    order: 4,
    groupId: 'sec_d',
    groupLabelFa: 'د) مبانی طراحی و فلسفه ایمنی',
    groupLabelEn: 'D) Design Philosophy & Safety Formats',
    code: 'ST-04',
    titleFa: 'بارگذاری، ترکیب بارها، طراحی LRFD در برابر ASD، حالات حدی و انتخاب نظام آیین‌نامه‌ای',
    titleEn: 'Loads, Load Combinations, LRFD vs. ASD, Serviceability & Code System Selection',
    coveredTopicNumbers: [36, 37, 38, 39, 40, 41, 42, 43, 44, 45],
    targetPhase: 4,
    status: 'existing_core',
    prereqModuleCodes: ['ST-03'],
    remedialRefresherIds: ['f6_pre_stability'],
    learningObjectivesFa: [
      'تفکیک حالات حدی مقاومت و بهره‌برداری (خیز، ارتعاش، دریفت) و کاربرد ترکیب بارها بدون اختلاط آیین‌نامه‌ای.',
      'مقایسه کمی و مفهومی روش مقاومت نهایی (LRFD: $R_u \\le \\phi R_n$) و تنش مجاز (ASD: $R_a \\le R_n/\\Omega$).',
      'تبیین مقاومت اسمی، طراحی و مجاز و محاسبه دقیق نسبت تقاضا به ظرفیت (DCR).',
    ],
    learningObjectivesEn: [
      'Distinguish strength vs. serviceability limit states (deflection, vibration, drift) within a consistent code system.',
      'Compare LRFD ($R_u \\le \\phi R_n$) and ASD ($R_a \\le R_n/\\Omega$) on identical structural demands.',
      'Separate nominal, design, and allowable strengths and evaluate Demand-to-Capacity Ratio (DCR).',
    ],
    visualTargetsFa: [
      'نمودار توزیع آماری بار و مقاومت و تفسیر ضریب قابلیت اطمینان $\\beta$.',
      'نمودار مقایسه مستقیم LRFD و ASD بر حسب نسبت بار زنده به بار مرده ($L/D$).',
    ],
    visualTargetsEn: [
      'Probability density plot of load $Q$ vs. resistance $R$ illustrating reliability index $\\beta$.',
      'Direct LRFD vs. ASD economy comparison curve across live-to-dead load ratios ($L/D$).',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مقایسه زنده LRFD و ASD روی یک عضو مشترک با تغییر نسبت $L/D$ و نوع حالت حدی.',
    ],
    interactiveTargetsEn: [
      'Interactive LRFD vs. ASD comparator on a shared structural member across varying $L/D$.',
    ],
    existingLessonIds: ['f6_design_philosophy'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'tension_member',
  },
  {
    order: 5,
    groupId: 'sec_e',
    groupLabelFa: 'هـ) اعضای کششی',
    groupLabelEn: 'E) Tension Members',
    code: 'ST-05',
    titleFa: 'تسلیم مقطع ناخالص، مقطع خالص و زیگزاگ، تأخیر برش، برش بلوکی و وصله کششی',
    titleEn: 'Gross Yielding, Net & Staggered Area, Shear Lag, Block Shear & Tension Splices',
    coveredTopicNumbers: [46, 47, 48, 49, 50, 51, 52, 53, 54],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['ST-03', 'ST-04'],
    remedialRefresherIds: ['f6_pre_mechanics'],
    learningObjectivesFa: [
      'محاسبه دقیق مساحت خالص $A_n$ با کسر سوراخ‌ها و مسیرهای زیگزاگ ($s^2/4g$) و تعیین مساحت مؤثر $A_e = U A_n$.',
      'کنترل هر سه حالت حدی کششی: تسلیم ناخالص، گسیختگی مقطع خالص و گسیختگی بلوکی (Block Shear) در LRFD و ASD.',
      'کنترل لاغری بهره‌برداری ($L/r \\le 300$) و طراحی کامل عضو کششی و وصله انتهایی آن.',
    ],
    learningObjectivesEn: [
      'Compute net area $A_n$ including staggered bolt paths ($s^2/4g$) and shear lag $A_e = U A_n$.',
      'Check gross yielding, net fracture, and block shear rupture under both LRFD and ASD.',
      'Apply serviceability slenderness guidance and design complete bolted/welded tension members.',
    ],
    visualTargetsFa: [
      'شکل صفحات گسیختگی مستقیم، زیگزاگ و بلوک برشی ($A_{gv}, A_{nv}, A_{nt}$) روی ورق و نبشی.',
      'نمودار تمرکز تنش پیرامون سوراخ پیچ و الگوی جریان تنش در تأخیر برش.',
    ],
    visualTargetsEn: [
      'Direct, staggered, and block-shear failure path diagrams on plates and angles.',
      'Hole stress-concentration and shear-lag force-flow visualization.',
    ],
    interactiveTargetsFa: [
      'تغییر تعداد، چیدمان و گام پیچ‌ها و مشاهده زنده حالت حدی حاکم و مسیر بحرانی شکست.',
    ],
    interactiveTargetsEn: [
      'Interactive bolt-pattern & stagger editor updating governing tension failure mode live.',
    ],
    existingLessonIds: ['f6_tension'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'tension_member',
  },
  {
    order: 6,
    groupId: 'sec_f',
    groupLabelFa: 'و) اعضای فشاری و ستون‌ها',
    groupLabelEn: 'F) Compression Members & Columns',
    code: 'ST-06',
    titleFa: 'کمانش خمشی، پیچشی و خمشی–پیچشی، تنش پسماند، ستون ساخته‌شده/مرکب و وصله ستون',
    titleEn: 'Flexural, Torsional & Flexural-Torsional Buckling, Residual Stress, Built-Up/Composite Columns & Splices',
    coveredTopicNumbers: [55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['ST-03', 'ST-04'],
    remedialRefresherIds: ['f6_pre_section', 'f6_pre_stability'],
    learningObjectivesFa: [
      'تحلیل تفاوت کمانش اویلری ایده‌آل با منحنی واقعی ستون فولادی (اثر نقص اولیه و تنش پسماند).',
      'تعیین ضریب طول مؤثر $K$ در قاب مهاربندی‌شده و نامهاربندی‌شده و کنترل کمانش خمشی، پیچشی و خمشی–پیچشی.',
      'طراحی ستون‌های نوردشده، قوطی/لوله، ساخته‌شده (با ورق بست/موازی) و ستون مرکب به همراه ضوابط وصله ستون.',
    ],
    learningObjectivesEn: [
      'Explain how geometric imperfections and residual stresses shift ideal Euler buckling to inelastic design curves.',
      'Evaluate effective length factor $K$ for braced/unbraced frames and check flexural, torsional, and flexural-torsional buckling.',
      'Design rolled, HSS, built-up, and composite columns plus column splices.',
    ],
    visualTargetsFa: [
      'منحنی محاسبه‌شده واقعی $F_{cr}$ بر حسب $KL/r$ در کنار منحنی اویلر و نقطه گذار $4.71\\sqrt{E/F_y}$.',
      'شکل مجزای مدهای کمانش خمشی، پیچشی، خمشی–پیچشی و الگوی تنش پسماند نورد.',
    ],
    visualTargetsEn: [
      'Computed $F_{cr}$ vs. $KL/r$ buckling curve overlaid with Euler curve and inelastic transition.',
      'Separate diagrams for flexural, torsional, flexural-torsional modes and residual stress distribution.',
    ],
    interactiveTargetsFa: [
      'تغییر $L$، شرایط انتهایی ($K$)، مقطع و بار فشاری و مشاهده آنی نقطه کار روی منحنی کمانش.',
    ],
    interactiveTargetsEn: [
      'Interactive column buckling lab updating $KL/r$, $F_e$, $F_{cr}$, and mode comparison live.',
    ],
    existingLessonIds: ['f6_compression', 'f6_composite_col'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'compression_member',
  },
  {
    order: 7,
    groupId: 'sec_g',
    groupLabelFa: 'ز) اعضای خمشی و تیرها',
    groupLabelEn: 'G) Flexural Members & Beams',
    code: 'ST-07',
    titleFa: 'لنگر پلاستیک، کمانش موضعی و LTB، برش جان، سوراخ جان، خیز و تیر پیوسته',
    titleEn: 'Plastic Moment, Local & Lateral-Torsional Buckling (LTB), Web Shear, Web Openings, Deflection & Continuous Beams',
    coveredTopicNumbers: [68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['ST-03', 'ST-04', 'ST-06'],
    remedialRefresherIds: ['f6_pre_statics', 'f6_pre_section'],
    learningObjectivesFa: [
      'ترسیم و محاسبه سه ناحیه کمانش پیچشی–جانبی (پلاستیک $L_b \\le L_p$، غیرالاستیک و الاستیک) با اثر ضریب گرادیان لنگر $C_b$.',
      'کنترل هم‌زمان کمانش موضعی بال و جان (FLB/WLB)، ظرفیت برشی جان و کمانش برشی با سخت‌کننده، و اندرکنش برش–خمش.',
      'کنترل خیز بهره‌برداری، تیرهای دارای ورق تقویتی یا سوراخ جان و اصول طراحی تیر پیوسته.',
    ],
    learningObjectivesEn: [
      'Evaluate all three LTB zones ($L_p, L_r$) including moment gradient factor $C_b$.',
      'Check flange/web local buckling, web shear buckling with stiffeners, and shear–moment interaction.',
      'Verify service deflection, cover-plated/web-opening beams, and continuous steel beams.',
    ],
    visualTargetsFa: [
      'منحنی واقعی محاسباتی $M_n$ بر حسب $L_b$ با نمایش $M_p, 0.7 F_y S_x, L_p, L_r$ و اثر $C_b$.',
      'شکل سه‌بعدی/شماتیک پیچش جانبی تیر (LTB) و جزئیات مهاربندی بال فشاری و سوراخ جان.',
    ],
    visualTargetsEn: [
      'Computed $M_n$ vs. $L_b$ curve highlighting $M_p, L_p, L_r$, and $C_b$ uplift.',
      'LTB deformation schematic, compression-flange bracing detail, and web-opening stress flow.',
    ],
    interactiveTargetsFa: [
      'تغییر $L_b$، الگوی لنگر ($C_b$) و لاغری جان و مشاهده فوری ناحیه حاکم و نسبت بهره‌برداری.',
    ],
    interactiveTargetsEn: [
      'Interactive beam LTB & shear simulator reacting to $L_b$, $C_b$, and $h/t_w$.',
    ],
    existingLessonIds: ['f6_beams'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'beam_ltb',
  },
  {
    order: 8,
    groupId: 'sec_h',
    groupLabelFa: 'ح) اعضای تحت نیروی محوری و خمش',
    groupLabelEn: 'H) Combined Axial Force & Bending (Beam-Columns)',
    code: 'ST-08',
    titleFa: 'اندرکنش $P\\text{–}M$ یک‌محوره و دومحوره، اثرات مرتبه دوم ($B_1, B_2$) و طراحی ستون قاب',
    titleEn: 'Uniaxial & Biaxial $P\\text{–}M$ Interaction, Second-Order Effects ($B_1, B_2$) & Frame Columns',
    coveredTopicNumbers: [85, 86, 87, 88, 89, 90, 91, 92, 93],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['ST-05', 'ST-06', 'ST-07'],
    remedialRefresherIds: ['f6_pre_stability'],
    learningObjectivesFa: [
      'کاربرد صحیح معادلات اندرکنش دوجمله‌ای برای اعضای فشاری–خمشی و کششی–خمشی حول یک و دو محور.',
      'محاسبه بزرگ‌نمایی لنگر مرتبه دوم ($P\\text{–}\\delta$ و $P\\text{–}\\Delta$) با ضرایب $B_1$ و $B_2$ و تفسیر فیزیکی آن.',
      'طراحی کامل ستون قاب فولادی با کنترل هم‌زمان مقاومت، پایداری و تغییرمکان.',
    ],
    learningObjectivesEn: [
      'Apply bilinear interaction equations for uniaxial and biaxial beam-columns and tension-bending members.',
      'Compute second-order $P\\text{–}\\delta$ and $P\\text{–}\\Delta$ moment amplification ($B_1, B_2$).',
      'Design frame steel columns integrating strength, stability, and drift checks.',
    ],
    visualTargetsFa: [
      'نمودار محاسبه‌شده سطح/منحنی اندرکنش $P/P_c$ در برابر $M/M_c$ با نقطه کار عضو.',
      'شکل مقایسه اثر $P\\text{–}\\delta$ (موضعی عضو) و $P\\text{–}\\Delta$ (جابه‌جایی طبقه).',
    ],
    visualTargetsEn: [
      'Computed $P/P_c$ vs. $M/M_c$ interaction envelope with live operating point.',
      'Schematic contrasting member $P\\text{–}\\delta$ vs. story sway $P\\text{–}\\Delta$.',
    ],
    interactiveTargetsFa: [
      'تغییر $P_u, M_{ux}, M_{uy}$ و مشاهده موقعیت نقطه روی نمودار اندرکنش دوجمله‌ای و کنترل DCR.',
    ],
    interactiveTargetsEn: [
      'Interactive $P\\text{–}M_x\\text{–}M_y$ interaction plotter computing live utilization ratio.',
    ],
    existingLessonIds: ['f6_columns'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'compression_member',
  },
  {
    order: 9,
    groupId: 'sec_i',
    groupLabelFa: 'ط) اتصالات پیچی',
    groupLabelEn: 'I) Bolted Connections',
    code: 'ST-09',
    titleFa: 'پیچ معمولی و پرمقاومت، اتصال اتکایی و اصطکاکی، برش–کشش، لهیدگی، گروه پیچ برون‌مرکز و وصله',
    titleEn: 'Common & High-Strength Bolts, Bearing vs. Slip-Critical, Combined Shear–Tension, Eccentric Bolt Groups & Splices',
    coveredTopicNumbers: [94, 95, 96, 97, 98, 99, 100, 101, 102, 103, 104, 105, 106, 107, 108],
    targetPhase: 6,
    status: 'existing_core',
    prereqModuleCodes: ['ST-05', 'ST-07'],
    remedialRefresherIds: ['f6_pre_statics', 'f6_pre_mechanics'],
    learningObjectivesFa: [
      'تفکیک رده‌های پیچ (معمولی و پرمقاومت)، رزوه در صفحه برش (N/X) و تفاوت عملکرد اتصال اتکایی با اصطکاکی لغزش‌بحرانی.',
      'کنترل برش پیچ، کشش، اندرکنش برش–کشش، لهیدگی و پارگی لبه ورق، گسیختگی بلوکی و فواصل حداقل/حداکثر پیچ‌ها.',
      'تحلیل گروه پیچ تحت برون‌مرکزی درون‌صفحه و برون‌صفحه و بررسی روش‌های پیش‌تنیدگی و کنترل نصب پیچ.',
    ],
    learningObjectivesEn: [
      'Distinguish bolt grades, thread conditions (N/X), and bearing vs. slip-critical connections.',
      'Check bolt shear, tension, shear–tension interaction, plate bearing/tearout, block shear, and spacing/edge limits.',
      'Analyze eccentric bolt groups (in-plane/out-of-plane) and specify pretensioning inspection methods.',
    ],
    visualTargetsFa: [
      'شکل تشریحی مجموعه پیچ، مهره، واشر، لقی سوراخ، صفحه برش و ناحیه لهیدگی/پارگی $L_c$.',
      'نمودار برداری توزیع نیرو در گروه پیچ برون‌مرکز و جزئیات وصله تیر و ستون.',
    ],
    visualTargetsEn: [
      'Exploded bolt–nut–washer assembly with shear planes and clear tearout distance $L_c$.',
      'Vector force distribution diagram for eccentric bolt groups and beam/column splices.',
    ],
    interactiveTargetsFa: [
      'تغییر تعداد، قطر، آرایش و برون‌مرکزی گروه پیچ و مشاهده بردار نیروی بحرانی‌ترین پیچ.',
    ],
    interactiveTargetsEn: [
      'Interactive bolt-group geometry and eccentricity lab displaying critical bolt force vectors.',
    ],
    existingLessonIds: ['f6_bolted'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'bolted_weld',
  },
  {
    order: 10,
    groupId: 'sec_j',
    groupLabelFa: 'ی) اتصالات جوشی',
    groupLabelEn: 'J) Welded Connections',
    code: 'ST-10',
    titleFa: 'جوش گوشه، شیاری و کام، نمادهای جوش، گلویی مؤثر، گروه جوش برون‌مرکز، عیوب و NDT',
    titleEn: 'Fillet, Groove & Plug Welds, Welding Symbols, Effective Throat, Eccentric Weld Groups, Defects & NDT',
    coveredTopicNumbers: [109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120],
    targetPhase: 6,
    status: 'existing_core',
    prereqModuleCodes: ['ST-05', 'ST-07'],
    remedialRefresherIds: ['f6_pre_statics', 'f6_pre_mechanics'],
    learningObjectivesFa: [
      'خواندن صحیح نمادهای جوش در نقشه‌های سازه‌ای و تشخیص جوش گوشه، شیاری نفوذ کامل (CJP)، نفوذ نسبی (PJP) و کام.',
      'محاسبه گلویی مؤثر، کنترل فلز جوش و فلز پایه، حدود حداقل و حداکثر ساق جوش و تحلیل گروه جوش برون‌مرکز.',
      'شناخت تفاوت جوش کارخانه‌ای و کارگاهی، عیوب متداول جوش، مدارک WPS/PQR و آزمون‌های غیرمخرب (VT, PT, MT, UT, RT).',
    ],
    learningObjectivesEn: [
      'Read AWS-style welding symbols and distinguish fillet, CJP/PJP groove, and plug/slot welds.',
      'Compute effective throat, weld vs. base-metal checks, min/max fillet sizes, and eccentric weld groups.',
      'Differentiate shop vs. field welding, common weld defects, WPS/PQR documentation, and NDT methods.',
    ],
    visualTargetsFa: [
      'شکل دقیق جوش گوشه، CJP و PJP با نمایش ساق، ریشه، گلویی مؤثر و ناحیه متأثر از حرارت (HAZ).',
      'راهنمای تصویری اجزای نماد جوش و جدول عیوب رایج (ترک، تخلخل، نفوذ ناقص، بریدگی کنار جوش).',
    ],
    visualTargetsEn: [
      'Detailed fillet, CJP, and PJP cross-sections labeling leg, root, effective throat, and HAZ.',
      'Visual guide to welding symbols and common weld defect morphologies.',
    ],
    interactiveTargetsFa: [
      'تغییر اندازه ساق جوش، الکترود ($F_{EXX}$)، طول و زاویه بارگذاری و مقایسه ظرفیت جوش و فلز پایه.',
    ],
    interactiveTargetsEn: [
      'Interactive fillet weld calculator comparing weld throat vs. base metal resistance.',
    ],
    existingLessonIds: ['f6_welded'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'bolted_weld',
  },
  {
    order: 11,
    groupId: 'sec_k',
    groupLabelFa: 'ک) اتصالات تیر به ستون و جزئیات ویژه',
    groupLabelEn: 'K) Beam-to-Column Connections & Special Details',
    code: 'ST-11',
    titleFa: 'اتصال ساده و گیردار، ورق انتهایی، روسری/زیرسری، چشمه اتصال، ورق پیوستگی و مضاعف',
    titleEn: 'Shear & Moment Connections, End-Plate, Flange-Plate, Panel Zone, Continuity & Doubler Plates',
    coveredTopicNumbers: [121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132],
    targetPhase: 6,
    status: 'existing_core',
    prereqModuleCodes: ['ST-09', 'ST-10'],
    remedialRefresherIds: ['f6_pre_statics'],
    learningObjectivesFa: [
      'ترسیم مسیر انتقال نیرو (زوج نیروی بال‌ها و برش جان) در اتصالات ساده، نیمه‌صلب و گیردار تیر به ستون.',
      'طراحی و کنترل اجزای اتصال ورق انتهایی، ورق روسری و زیرسری، و شناخت اصول اتصالات خمشی پیش‌تأییدشده.',
      'کنترل حالات حدی موضعی بال و جان ستون، برش چشمه اتصال (Panel Zone) و نیاز به ورق پیوستگی و ورق مضاعف.',
    ],
    learningObjectivesEn: [
      'Trace flange force-couple and web shear transfer in simple, PR, and FR beam-to-column joints.',
      'Detail end-plate, flange-plate, and prequalified moment connections (WUF-W, RBS, BUEEP/BSEEP principles).',
      'Check column flange/web local limit states, panel-zone shear, continuity plates, and doubler plates.',
    ],
    visualTargetsFa: [
      'شکل برچسب‌دار کامل اتصال گیردار تیر به ستون (ورق روسری/زیرسری، ورق جان، پیوستگی، مضاعف، چشمه اتصال).',
      'مقایسه نمودار لنگر–دوران ($M\\text{–}\\theta$) اتصالات مفصلی، نیمه‌صلب و گیردار.',
    ],
    visualTargetsEn: [
      'Annotated moment-connection detail showing flange plates, continuity plates, doubler plate, and panel zone.',
      'Moment–rotation ($M\\text{–}\\theta$) classification chart comparing simple, PR, and FR joints.',
    ],
    interactiveTargetsFa: [
      'انتخاب اجزای اتصال روی شکل تعاملی و مشاهده نقش سازه‌ای و خطاهای اجرایی رایج هر قطعه.',
      'آزمایشگاه چشمه اتصال و کنترل نیاز به ورق پیوستگی و ورق مضاعف.',
    ],
    interactiveTargetsEn: [
      'Interactive connection hotspot explorer inspecting each plate’s force role and common mistakes.',
      'Panel-zone shear and continuity-plate demand/capacity simulator.',
    ],
    existingLessonIds: ['f6_detailing'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'bolted_weld',
  },
  {
    order: 12,
    groupId: 'sec_l',
    groupLabelFa: 'ل) طراحی لرزه‌ای سازه‌های فولادی',
    groupLabelEn: 'L) Seismic Design of Steel Structures',
    code: 'ST-12',
    titleFa: 'رفتار چرخه‌ای، قاب خمشی (OMF/IMF/SMF)، مهاربند همگرا/واگرا/BRB، تیر پیوند و ناحیه حفاظت‌شده',
    titleEn: 'Cyclic Hysteresis, OMF/IMF/SMF, CBF/EBF/BRB, Shear Link Behavior & Protected Zones',
    coveredTopicNumbers: [133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 144, 145],
    targetPhase: 7,
    status: 'existing_core',
    prereqModuleCodes: ['ST-08', 'ST-11'],
    remedialRefresherIds: ['f6_pre_stability'],
    learningObjectivesFa: [
      'تفسیر حلقه‌های هیسترزیس، شکل‌پذیری، طراحی ظرفیتی (Capacity Design) و اصل ستون قوی–تیر ضعیف.',
      'مقایسه عملکرد لرزه‌ای قاب خمشی (معمولی، متوسط، ویژه)، مهاربند همگرا (OCBF/SCBF)، واگرا (EBF) و کمانش‌تاب (BRB).',
      'شناخت رفتار برشی/خمشی تیر پیوند در EBF، الزامات فشردگی لرزه‌ای، ناحیه حفاظت‌شده و کنترل دریفت.',
    ],
    learningObjectivesEn: [
      'Interpret cyclic hysteresis energy dissipation, capacity design, and strong-column/weak-beam hierarchy.',
      'Compare OMF/IMF/SMF, OCBF/SCBF, EBF, and BRB lateral seismic systems.',
      'Evaluate EBF link length/behavior, seismic compactness, protected-zone rules, and story drift control.',
    ],
    visualTargetsFa: [
      'مقایسه نموداری حلقه‌های هیسترزیس قاب خمشی ویژه، مهاربند همگرا (با کمانش) و BRB/EBF.',
      'شکل ناحیه حفاظت‌شده، محل تشکیل مفصل پلاستیک (RBS/تیر پیوند) و جزئیات ورق اتصال لرزه‌ای.',
    ],
    visualTargetsEn: [
      'Comparative hysteresis loops of SMF, buckling CBF, and balanced BRB/EBF systems.',
      'Protected-zone and plastic-hinge / EBF link formation schematics.',
    ],
    interactiveTargetsFa: [
      'مقایسه تعاملی رفتار لرزه‌ای قاب خمشی و مهاربندی‌شده و بررسی اثر طول تیر پیوند $e$ در EBF.',
    ],
    interactiveTargetsEn: [
      'Interactive seismic system comparator and EBF shear/flexural link classifier.',
    ],
    existingLessonIds: ['f6_frames'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 13,
    groupId: 'sec_m',
    groupLabelFa: 'م) مهاربندی و پایداری جانبی',
    groupLabelEn: 'M) Bracing Systems & Lateral Stability',
    code: 'ST-13',
    titleFa: 'آرایش مهاربندها، دیافراگم سقف، مهاربندی بال تیر و ستون، پیچش سازه و پایداری کلی',
    titleEn: 'Brace Configurations, Roof Diaphragms, Stability Bracing of Beams/Columns, Torsion & Overall Stability',
    coveredTopicNumbers: [146, 147, 148, 149, 150, 151, 152, 153, 154],
    targetPhase: 7,
    status: 'existing_core',
    prereqModuleCodes: ['ST-06', 'ST-07', 'ST-12'],
    remedialRefresherIds: ['f6_pre_stability'],
    learningObjectivesFa: [
      'مقایسه رفتار هندسی و باربری مهاربند ضربدری، قطری و شورون (هشتی/هفتی) و اثر نامتوازن بر تیر.',
      'درک عملکرد دیافراگم سقف، تیر جمع‌کننده (Collector) و الزامات سختی و مقاومت مهاربندی پایداری تیر و ستون.',
      'تحلیل مرکز جرم و مرکز سختی، پیچش سازه، نامنظمی‌ها و انتخاب سیستم باربر جانبی مناسب.',
    ],
    learningObjectivesEn: [
      'Compare X, diagonal, and chevron/V-bracing behavior including unbalanced post-buckling beam force.',
      'Explain roof/floor diaphragm action, collectors, and stability bracing stiffness/strength criteria.',
      'Evaluate torsional eccentricity, stiffness distribution, and overall lateral stability.',
    ],
    visualTargetsFa: [
      'شکل مسیر بار جانبی از باد/زلزله به دیافراگم، جمع‌کننده، مهاربند و شالوده.',
      'شکل نیروهای نامتوازن در مهاربند شورون و تفاوت مهاربندی گره‌ای و نسبی.',
    ],
    visualTargetsEn: [
      'Lateral load-path diagram through diaphragm, collector, bracing bay, and foundation.',
      'Chevron unbalanced-force free-body diagram and nodal vs. relative stability bracing.',
    ],
    interactiveTargetsFa: [
      'بررسی تعاملی سختی جانبی، مرکز سختی و مقایسه آرایش‌های مختلف مهاربندی در پلان.',
    ],
    interactiveTargetsEn: [
      'Interactive bracing layout & lateral-stiffness / torsional-balance explorer.',
    ],
    existingLessonIds: ['f6_frames'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 14,
    groupId: 'sec_n',
    groupLabelFa: 'ن) سازه‌های صنعتی و خاص',
    groupLabelEn: 'N) Industrial & Special Steel Structures',
    code: 'ST-14',
    titleFa: 'سوله و قاب شیبدار، تیرورق، لاپه و جرثقیل سقفی، پل فولادی، فضاکار، دکل و سازه سردنوردشده',
    titleEn: 'Industrial Sheds, Tapered Plate Girders, Crane Loads, Steel Bridges, Space Frames, Towers & Cold-Formed Steel',
    coveredTopicNumbers: [155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165],
    targetPhase: 8,
    status: 'existing_core',
    prereqModuleCodes: ['ST-07', 'ST-08', 'ST-13'],
    remedialRefresherIds: ['f6_pre_statics'],
    learningObjectivesFa: [
      'شناخت کامل اجزای سوله صنعتی (قاب شیبدار متغیرالمقطع، لاپه، استرات، میل‌مهار، وال‌پست، مهاربند سقف و دیوار).',
      'طراحی تیرورق سخت‌کننده‌دار با کنش میدان کششی (TFA) و تحلیل بارهای باد، برف و جرثقیل سقفی (قائم، جانبی، طولی).',
      'آشنایی مهندسی با اجزای پل‌های فولادی، سازه‌های فضاکار، دکل‌ها، پوسته‌های لوله‌ای و مقاطع سبک سردنوردشده (CFS).',
    ],
    learningObjectivesEn: [
      'Identify industrial portal-frame components (tapered rafters/columns, purlins, girts, sag rods, crane beams).',
      'Design stiffened plate girders with Tension Field Action and evaluate wind, snow, and overhead crane loads.',
      'Understand steel bridges, space trusses, towers, tubular shells, and cold-formed steel fundamentals.',
    ],
    visualTargetsFa: [
      'شکل پرسپکتیو و مقطعی سوله صنعتی با برچسب تمام اجزا و تیر حمال جرثقیل.',
      'شکل تیرورق سخت‌کننده‌دار (کنش میدان کششی) و مقطع عرضی پل فولادی مرکب.',
    ],
    visualTargetsEn: [
      'Labeled industrial steel shed framing and crane runway girder schematic.',
      'Plate girder tension-field action diagram and composite steel bridge cross-section.',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه ۴-تب سازه‌های صنعتی و خاص (SteelIndustrialStructuresLab): شبیه‌ساز تیرورق با TFA و Rpg، لاپه با میل‌مهار و مکش باد، تیر حمال جرثقیل سقفی (باره) و عرض مؤثر وینتر CFS.',
    ],
    interactiveTargetsEn: [
      '4-tab SteelIndustrialStructuresLab: plate-girder TFA & Rpg, shed snow/wind uplift & sag-rod purlins, overhead crane runway girder (Barré), and CFS Winter effective width.',
    ],
    existingLessonIds: ['f6_plate_girder'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'composite_plate',
  },
  {
    order: 15,
    groupId: 'sec_s',
    groupLabelFa: 'س) ساخت، نصب و کنترل کیفیت',
    groupLabelEn: 'O) Fabrication, Erection & Quality Control',
    code: 'ST-15',
    titleFa: 'نقشه کارگاهی، برش و مونتاژ، توالی نصب و پایداری موقت، رواداری، بازرسی، رنگ و حریق',
    titleEn: 'Shop Drawings, Cutting/Assembly, Staged Erection & Temporary Stability, Tolerances, QA/QC, Coatings & Fireproofing',
    coveredTopicNumbers: [166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178],
    targetPhase: 9,
    status: 'existing_core',
    prereqModuleCodes: ['ST-09', 'ST-10', 'ST-11'],
    remedialRefresherIds: [],
    learningObjectivesFa: [
      'تسلط بر فرآیند ساخت کارخانه‌ای (برشکاری، سوراخ‌کاری، آماده‌سازی لبه، فیت‌آپ، مونتاژ و رواداری‌ها).',
      'برنامه‌ریزی توالی ایمن نصب اسکلت، شاقولی و تراز، پایداری موقت در حین نصب و اصول ایمنی کار در ارتفاع و جرثقیل.',
      'تدوین چک‌لیست کنترل کیفیت جوش، پیچ، مدارک مصالح، پوشش ضدخوردگی و حفاظت حریق (معدنی و منبسط‌شونده).',
    ],
    learningObjectivesEn: [
      'Explain shop fabrication stages (cutting, drilling, edge prep, fit-up, assembly tolerances).',
      'Sequence safe steel erection with temporary bracing, plumbing/leveling tolerances, and crane/height safety.',
      'Apply QA/QC checklists for welds, bolts, material traceability, protective coatings, and fireproofing.',
    ],
    visualTargetsFa: [
      'فلوچارت و تصویر مرحله‌به‌مرحله توالی نصب قاب فولادی (صفحه‌ستون → ستون → تیر → مهاربند موقت → شاقولی → سفت‌کاری).',
      'شکل تلرانس‌های شاقولی/تراز نصب و لایه‌های پوشش ضدخوردگی و ضدحریق.',
    ],
    visualTargetsEn: [
      'Staged steel erection sequence diagram highlighting temporary bracing and plumbing.',
      'Erection tolerance schematic and protective coating / fireproofing layer details.',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۲۱ (تب ۱ SteelFabricationDurabilityLab): مرتب‌سازی تعاملی ۶ مرحله نصب اسکلت، تشخیص خطای فروریزش موقت و کنترل شاقولی AISC 303 ($H/500$) + ماتریس NDT (تب ۴).',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #21 (SteelFabricationDurabilityLab Tab 1): interactive 6-stage erection sequencer, temporary-collapse diagnostics & AISC 303 H/500 plumb check + AWS D1.1 NDT selector.',
    ],
    existingLessonIds: ['f6_corrosion', 'f6_detailing'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'bolted_weld',
  },
  {
    order: 16,
    groupId: 'sec_a2',
    groupLabelFa: 'ع) دوام، خستگی و آسیب‌شناسی',
    groupLabelEn: 'P) Durability, Fatigue & Forensic Assessment',
    code: 'ST-16',
    titleFa: 'خوردگی، پوشش‌های حفاظتی، خستگی و تمرکز تنش، شکست ترد/نرم، پایش سلامت و مقاوم‌سازی',
    titleEn: 'Corrosion, Surface Protection, Fatigue Details, Fracture, Structural Health Monitoring & Retrofitting',
    coveredTopicNumbers: [179, 180, 181, 182, 183, 184, 185, 186, 187],
    targetPhase: 9,
    status: 'existing_core',
    prereqModuleCodes: ['ST-02', 'ST-10', 'ST-15'],
    remedialRefresherIds: ['f6_pre_mechanics'],
    learningObjectivesFa: [
      'تشخیص مکانیسم‌های خوردگی عمومی، حفره‌ای، شکافی و گالوانیک و محاسبه اثر کاهش ضخامت بر ظرفیت عضو.',
      'تحلیل خستگی چرخه‌ای بر اساس رده جزئیات اتصال ($S\\text{–}N$) و جلوگیری از تمرکز تنش و شکست ترد.',
      'آشنایی با ارزیابی سازه‌های فولادی موجود (با محدودیت داده‌ها)، پایش سلامت (SHM) و روش‌های تعمیر و تقویت.',
    ],
    learningObjectivesEn: [
      'Identify uniform, pitting, crevice, and galvanic corrosion and quantify thickness-loss capacity decay.',
      'Assess fatigue life across welded/bolted detail categories ($S\\text{–}N$) and mitigate fracture triggers.',
      'Outline existing-structure evaluation under incomplete data, SHM basics, and steel retrofitting strategies.',
    ],
    visualTargetsFa: [
      'نمودار $S\\text{–}N$ رده‌های جزئیات خستگی و مقایسه جزئیات خوب و حساس به تمرکز تنش.',
      'شکل اثر افت ضخامت خوردگی روی مقطع I و روش‌های متداول تقویت (ورق تقویتی، ژاکتینگ، مهاربند اضافه).',
    ],
    visualTargetsEn: [
      'Log–log $S\\text{–}N$ detail category curves and good vs. fatigue-prone joint details.',
      'Section-loss corrosion diagram and steel member strengthening details.',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۲۲ (SteelFabricationDurabilityLab تب‌های ۲، ۳ و ۴): شبیه‌ساز خوردگی ISO 9223 و افت $M_p$، منحنی لگاریتمی خستگی S–N و افت مقاومت حریق EN 1993-1-2.',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #22 (SteelFabricationDurabilityLab Tabs 2–4): ISO 9223 corrosion decay, log–log AISC Appendix 3 S–N fatigue curves & EN 1993-1-2 fire degradation.',
    ],
    existingLessonIds: ['f6_corrosion'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'beam_ltb',
  },
  {
    order: 17,
    groupId: 'sec_f2',
    groupLabelFa: 'ف) تحلیل پیشرفته و روش‌های عددی',
    groupLabelEn: 'Q) Advanced Analysis & Computational Methods',
    code: 'ST-17',
    titleFa: 'تحلیل مرتبه دوم ($P\\text{–}\\Delta / P\\text{–}\\delta$)، کمانش ویژه‌مقداری، غیرخطی الاستوپلاستیک و FEM اتصال',
    titleEn: 'Second-Order Analysis, Eigenvalue Buckling, Geometric/Material Nonlinearity, Pushover/TH & Connection FEM',
    coveredTopicNumbers: [188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200],
    targetPhase: 10,
    status: 'existing_core',
    prereqModuleCodes: ['ST-08', 'ST-12'],
    remedialRefresherIds: ['f6_pre_stability'],
    learningObjectivesFa: [
      'تفکیک تحلیل مرتبه اول، تحلیل مرتبه دوم (Direct Analysis با نقص اولیه و کاهش سختی) و کمانش خطی ویژه‌مقداری.',
      'درک تحلیل غیرخطی هندسی و مصالح، تشکیل مفصل پلاستیک، مکانیزم خرابی، تحلیل بارافزون (Pushover) و تاریخچه زمانی.',
      'اصول مدل‌سازی اجزای محدود (FEM) در اتصالات فولادی (تماس، پیچ، جوش، همگرایی مش، تکینگی تنش و کنترل مستقل).',
    ],
    learningObjectivesEn: [
      'Distinguish first-order, second-order direct analysis (imperfections & reduced stiffness), and linear eigenvalue buckling.',
      'Explain geometric/material nonlinearity, plastic hinge mechanisms, pushover, and time-history analysis.',
      'Apply FEM best practices for steel joints: contact, bolt/weld modeling, mesh convergence, singularities, and verification.',
    ],
    visualTargetsFa: [
      'مقایسه منحنی بار–جابه‌جایی خطی، کمانش اویلر، تحلیل مرتبه دوم الاستیک و تحلیل کامل غیرخطی GMNIA.',
      'شکل همگرایی مش FEM و تشخیص تکینگی تنش مصنوعی در گوشه تیز جوش.',
    ],
    visualTargetsEn: [
      'Load–displacement comparison of linear, eigenvalue, elastic second-order, and full GMNIA responses.',
      'FEM mesh convergence curve and corner stress-singularity diagnostic diagram.',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۱۹ (SteelAdvancedAnalysisLab در f6_stability): شبیه‌ساز ۴تب مرتبه دوم P–Δ و نقص اولیه، مکانیزم پلاستیک و بارافزون، همگرایی مش FEM و سلسله‌مراتب LA تا GMNIA.',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #19 (SteelAdvancedAnalysisLab in f6_stability): 4-tab simulator for Second-Order P–Δ/Imperfection, Plastic Pushover, Connection FEM Convergence & LA→GMNIA hierarchy.',
    ],
    existingLessonIds: ['f6_stability', 'f6_frames'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 18,
    groupId: 'sec_s2',
    groupLabelFa: 'ص) نرم‌افزارها و گردش کار طراحی',
    groupLabelEn: 'R) Design Software & Verification Workflows',
    code: 'ST-18',
    titleFa: 'گردش کار ETABS، SAP2000، STAAD.Pro، Robot، Tekla، IDEA StatiCa، OpenSees، ABAQUS/ANSYS و کنترل دستی',
    titleEn: 'ETABS, SAP2000, STAAD.Pro, Robot, Tekla, IDEA StatiCa, OpenSees, ABAQUS/ANSYS & Independent Hand Verification',
    coveredTopicNumbers: [201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214],
    targetPhase: 11,
    status: 'existing_core',
    prereqModuleCodes: ['ST-11', 'ST-12', 'ST-17'],
    remedialRefresherIds: ['f6_pre_statics'],
    learningObjectivesFa: [
      'تدوین چک‌لیست مدل‌سازی پیش از نرم‌افزار (واحدها، رهاسازی انتهایی، طول مهارنشده $L_b$، ضرایب $K$ و $C_b$ و ترکیب بارها).',
      'انتخاب ابزار مناسب برای هر وظیفه: ساختمان (ETABS)، سوله/صنعتی (SAP2000/STAAD/Robot)، جزئیات (Tekla)، اتصال (IDEA StatiCa)، پژوهش (OpenSees/ABAQUS/ANSYS).',
      'تفسیر هشدارهای نرم‌افزار، مقایسه عددی خروجی با حل دستی مستقل، مستندسازی گزارش و شفافیت محدودیت نسخه/مجوز.',
    ],
    learningObjectivesEn: [
      'Follow pre-modeling checklists (units, end releases, unbraced length $L_b$, $K/C_b$ overrides, load combos).',
      'Match software roles: ETABS, SAP2000/STAAD/Robot, Tekla, IDEA StatiCa (within version limits), OpenSees, ABAQUS/ANSYS.',
      'Diagnose solver warnings, benchmark outputs against hand calculations, and document verifiable reports.',
    ],
    visualTargetsFa: [
      'نقشه گردش کار یکپارچه (مدل تحلیلی → طراحی عضو → طراحی اتصال → مدل کارگاهی BIM → کنترل دستی).',
      'جدول مقایسه نقش، ورودی/خروجی، خطاهای رایج و محدودیت نسخه نرم‌افزارهای فولاد.',
    ],
    visualTargetsEn: [
      'End-to-end digital steel workflow chart from analysis through detailing and independent hand audit.',
      'Comparative software capability, warning-diagnosis, and version-boundary matrix.',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۲۳ (SteelSoftwareWorkflowLab در f6_software_workflow): ممیزی ۴تب حل دستی در برابر نرم‌افزار، تعادل کلی ΣRz و هشدار حلگر، نقشه ۸ نرم‌افزار و چک‌لیست ۱۰گانه QA.',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #23 (SteelSoftwareWorkflowLab in f6_software_workflow): 4-tab Hand-vs-Software audit, global ΣRz & solver-log check, 8-tool stack matcher, and 10-gate QA auditor.',
    ],
    existingLessonIds: ['f6_software_workflow'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 19,
    groupId: 'sec_q',
    groupLabelFa: 'ق) پروژه‌های جامع',
    groupLabelEn: 'S) Capstone Engineering Projects',
    code: 'ST-19',
    titleFa: '۱۴ پروژه جامع طراحی آموزشی: از تک‌عضو و اتصالات تا سوله، ساختمان چندطبقه و گزارش نهایی',
    titleEn: '14 Capstone Educational Projects: Members, Connections, Industrial Shed, Multi-Story Frame & Final Calculation Report',
    coveredTopicNumbers: [215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227, 228],
    targetPhase: 12,
    status: 'existing_core',
    prereqModuleCodes: ['ST-05', 'ST-06', 'ST-07', 'ST-08', 'ST-09', 'ST-10', 'ST-11', 'ST-12', 'ST-14', 'ST-15', 'ST-18'],
    remedialRefresherIds: ['f6_pre_statics', 'f6_pre_stability'],
    learningObjectivesFa: [
      'انجام طراحی گام‌به‌گام عضو کششی، ستون، تیر (خمش/برش/LTB/خیز)، تیرستون، اتصال پیچی، اتصال جوشی و اتصال تیر به ستون.',
      'اجرای طراحی آموزشی یکپارچه قاب مهاربندی‌شده، قاب خمشی مفهومی، سوله فولادی و ساختمان چندطبقه با نقشه جزئیات اتصال.',
      'مقایسه سه‌گانه حل دستی، کدنویسی مهندسی و نرم‌افزار و تهیه دفترچه محاسبات ساختاریافته (با مرز روشن آموزشی).',
    ],
    learningObjectivesEn: [
      'Complete step-by-step member and connection capstone projects with full limit-state checklists.',
      'Execute integrated educational designs for braced/moment frames, an industrial shed, and a multi-story steel building.',
      'Cross-verify hand calculations, script solvers, and software outputs into a documented calculation report.',
    ],
    visualTargetsFa: [
      'نقشه شماتیک و جزئیات اجرایی آموزشی هر پروژه جامع با جدول کنترل DCR تمام حالات حدی.',
    ],
    visualTargetsEn: [
      'Schematic framing elevations, connection detail drawings, and complete DCR check tables per capstone.',
    ],
    interactiveTargetsFa: [
      'استودیوی پروژه‌های جامع با انتخاب مقطع پیشنهادی دانشجو، کنترل خودکار تمام حالات حدی و تولید خلاصه کنترل آموزشی.',
    ],
    interactiveTargetsEn: [
      'Interactive capstone design studio evaluating student-selected sections across every limit state.',
    ],
    existingLessonIds: ['f6_capstone_projects'],
    linkedCalcId: 'steel_lab',
    linkedSteelMode: 'beam_ltb',
  },
];

// ============================================================================
// 4. 23 VIRTUAL INTERACTIVE LABS PLAN (Section 7)
// ============================================================================
export const FAC06_VIRTUAL_LABS_PLAN: Fac06VirtualLabPlan[] = [
  {
    labNum: 1,
    id: 'st_lab_01_stress_strain',
    titleFa: 'منحنی تنش–کرنش فولاد ساختمانی',
    titleEn: 'Structural Steel Stress–Strain Curve',
    targetPhase: 3,
    status: 'existing_core',
    hostAsset: 'SteelMaterialsIntroLab (embedded in f6_properties) + 3D Tensile Studio',
    lessonId: 'f6_properties',
    inputsFa: ['تنش تسلیم Fy', 'تنش نهایی Fu', 'مدول E', 'کرنش گسیختگی'],
    outputsFa: ['کرنش تسلیم εy', 'مدول جهندگی ur', 'نسبت Fu/Fy', 'نمودار واقعی σ–ε'],
    visualModeFa: 'نمودار برداری محاسبه‌شده σ–ε با نواحی الاستیک، فلات تسلیم، سخت‌شوندگی و گلویی‌شدن',
    scientificLimitationFa: 'مدل تک‌محوره شبه‌استاتیک در دمای محیط؛ اثر نرخ کرنش بالا و سه‌محوری تنش مدل نمی‌شود.',
    scientificLimitationEn: 'Quasi-static uniaxial room-temperature model; high strain-rate and triaxial effects omitted.',
  },
  {
    labNum: 2,
    id: 'st_lab_02_grade_compare',
    titleFa: 'مقایسه رده‌های فولاد (ST37/A36، ST52، A992، HSLA)',
    titleEn: 'Steel Grade Comparator (ST37/A36, ST52, A992, HSLA)',
    targetPhase: 3,
    status: 'existing_core',
    hostAsset: 'SteelMaterialsIntroLab (embedded in f6_properties & f6_intro_fundamentals)',
    lessonId: 'f6_properties',
    inputsFa: ['انتخاب دو یا سه رده فولاد', 'بارگذاری محوری یا خمشی نمونه'],
    outputsFa: ['مقایسه Fy، Fu، Fu/Fy، کرنش تسلیم و ثابت ماندن سختی E'],
    visualModeFa: 'نمودار هم‌پوشان چندمنحنی تنش–کرنش و کارت مقایسه شکل‌پذیری',
    scientificLimitationFa: 'مقادیر اسمی استاندارد آموزشی؛ در پروژه واقعی گواهی مصالح کارخانه ملاک است.',
    scientificLimitationEn: 'Nominal educational grades; real projects require verified mill test reports.',
  },
  {
    labNum: 3,
    id: 'st_lab_03_section_props',
    titleFa: 'ویژگی‌های هندسی مقاطع (W، IPE، HEB، قوطی، ناودانی، نبشی)',
    titleEn: 'Cross-Section Geometric Properties Explorer',
    targetPhase: 4,
    status: 'existing_core',
    hostAsset: 'SteelSectionsDesignLab (embedded in f6_sections_geometry) + Appendix B',
    lessonId: 'f6_sections_geometry',
    inputsFa: ['نوع مقطع (نوردشده یا ورق‌ساخته)', 'ابعاد d, bf, tf, tw'],
    outputsFa: ['مساحت A، ممان اینرسی Ix/Iy، مدول Sx/Zx، ضریب شکل Z/S و شعاع rx/ry'],
    visualModeFa: 'مقطع برچسب‌گذاری‌شده با محورهای اصلی، ابعاد و نمایش توزیع تنش الاستیک/پلاستیک',
    scientificLimitationFa: 'مقاطع ساخته‌شده با گوشه قائم محاسبه می‌شوند (بدون شعاع فیلت نورد مگر در جدول کاتالوگ).',
    scientificLimitationEn: 'Built-up sections neglect rolling fillets unless selected from catalog tables.',
  },
  {
    labNum: 4,
    id: 'st_lab_04_compactness',
    titleFa: 'طبقه‌بندی اجزای مقطع بر اساس نسبت عرض به ضخامت',
    titleEn: 'Width-to-Thickness Section Compactness Classifier',
    targetPhase: 4,
    status: 'existing_core',
    hostAsset: 'SteelSectionsDesignLab (embedded in f6_sections_geometry & f6_design_philosophy)',
    lessonId: 'f6_sections_geometry',
    inputsFa: ['نوع عضو (خمش یا فشار)', 'ابعاد بال و جان bf, tf, h, tw', 'Fy و E'],
    outputsFa: ['نسبت‌های λ بال و جان', 'حدود λp و λr', 'رده فشرده / غیرفشرده / لاغر'],
    visualModeFa: 'نوار موقعیت λ نسبت به مرزهای λp و λr به همراه تصویر کمانش موضعی',
    scientificLimitationFa: 'بر اساس مقاطع I و قوطی متقارن در آیین‌نامه AISC 360 (آموزشی).',
    scientificLimitationEn: 'Covers doubly symmetric I-shapes and HSS per educational AISC 360 limits.',
  },
  {
    labNum: 5,
    id: 'st_lab_05_tension_net',
    titleFa: 'عضو کششی، مقطع خالص، زیگزاگ و برش بلوکی',
    titleEn: 'Tension Member, Net/Staggered Area & Block Shear',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_tension) + Tool 22',
    lessonId: 'f6_tension',
    calcId: 'steel_lab',
    steelMode: 'tension_member',
    inputsFa: ['Ag، ضخامت ورق، تعداد و قطر پیچ، گام/فاصله (s, g)، U، Agv/Anv/Ant، Tu/Ta و روش LRFD/ASD'],
    outputsFa: ['An مستقیم و زیگزاگ، Ae، تسلیم ناخالص، گسیختگی خالص، برش بلوکی، L/r و DCR'],
    visualModeFa: 'نمایش صفحه گسیختگی مستقیم، زیگزاگ و بلوک برشی روی ورق پیچ‌شده',
    scientificLimitationFa: 'برای یک الگوی اتصال مشخص؛ کنترل تمام مسیرهای زیگزاگ هندسی خاص بر عهده طراح است.',
    scientificLimitationEn: 'Evaluates specified path parameters; complex multi-row stagger combinations require full checking.',
  },
  {
    labNum: 6,
    id: 'st_lab_06_column_buckling',
    titleFa: 'کمانش ستون و اثر طول مؤثر (KL)',
    titleEn: 'Column Buckling & Effective Length (KL) Lab',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_compression) + Tool 22 + Calc 15',
    lessonId: 'f6_compression',
    calcId: 'steel_lab',
    steelMode: 'compression_member',
    inputsFa: ['پروفیل ستون، طول‌های Lx/Ly/Lz، ضرایب Kx/Ky/Kz، Fy، Pu/Pa و روش LRFD/ASD'],
    outputsFa: ['KL/r، Fe، Fcr، مقاومت اسمی/طراحی/مجاز، لاغری بال/جان و DCR'],
    visualModeFa: 'منحنی محاسبه‌شده واقعی Fcr–KL/r با خط‌چین اویلر و نقطه کار ستون',
    scientificLimitationFa: 'کمانش خمشی ستون با مقطع غیرلاغر؛ مقاطع با اجزای لاغر نیازمند کاهش عرض مؤثر (E7) هستند.',
    scientificLimitationEn: 'Flexural buckling for non-slender elements; slender elements require effective-width reduction.',
  },
  {
    labNum: 7,
    id: 'st_lab_07_buckling_modes',
    titleFa: 'مقایسه کمانش خمشی، پیچشی و خمشی–پیچشی',
    titleEn: 'Flexural vs. Torsional vs. Flexural-Torsional Buckling',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_compression)',
    lessonId: 'f6_compression',
    inputsFa: ['نوع مقطع (HEB، W، قوطی HSS، ناودانی UNP، صلیبی باز)', 'KLx, KLy, KLz', 'Fy و E'],
    outputsFa: ['Fex، Fey، Fez، Fe_FT و مد حاکم کمانش با Fcr'],
    visualModeFa: 'مقایسه سه‌ستونی مدهای کمانش همراه با منحنی محاسباتی Fcr',
    scientificLimitationFa: 'مبتنی بر تئوری الاستیک ولاسوف و تبدیل به Fcr آیین‌نامه‌ای AISC 360-22 E4 برای مقاطع متداول.',
    scientificLimitationEn: 'Based on elastic Vlasov warping theory mapped to AISC 360-22 E4 inelastic Fcr for common shapes.',
  },
  {
    labNum: 8,
    id: 'st_lab_08_beam_flexure',
    titleFa: 'تیر فولادی و ظرفیت خمشی (الاستیک تا پلاستیک)',
    titleEn: 'Steel Beam Flexural Capacity (Yield to Plastic)',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_beams) + Tool 22',
    lessonId: 'f6_beams',
    calcId: 'steel_lab',
    steelMode: 'beam_ltb',
    inputsFa: ['پروفیل IPE/W، Fy، Mu/Ma، دهانه و بار زنده سرویس'],
    outputsFa: ['My، Mp، ضریب شکل Zx/Sx، مقاومت طراحی/مجاز و خیز بار زنده در برابر L/360'],
    visualModeFa: 'منحنی زنده ظرفیت خمشی همراه با کنترل بهره‌برداری خیز',
    scientificLimitationFa: 'برای خمش یک‌محوره حول محور قوی بدون بار پیچشی مستقیم.',
    scientificLimitationEn: 'Uniaxial strong-axis bending without applied torsional loading.',
  },
  {
    labNum: 9,
    id: 'st_lab_09_beam_ltb',
    titleFa: 'کمانش پیچشی–جانبی (LTB) و اثر طول مهارنشده Lb و Cb',
    titleEn: 'Lateral-Torsional Buckling (LTB), Unbraced Length Lb & Cb',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_beams) + Tool 22',
    lessonId: 'f6_beams',
    calcId: 'steel_lab',
    steelMode: 'beam_ltb',
    inputsFa: ['پروفیل تیر، طول مهارنشده Lb، الگوی گرادیان لنگر Cb، Fy، Mu/Ma'],
    outputsFa: ['Lp، Lr، ناحیه ۱/۲/۳، Mn با Cb=1 و Cb فعال، φMn یا Mn/Ω و DCR'],
    visualModeFa: 'منحنی محاسبه‌شده واقعی Mn–Lb با خط برش Mp، مقایسه Cb و نقطه کار تیر',
    scientificLimitationFa: 'برای مقاطع I متقارن دوسویه فشرده طبق روابط پایه AISC 360-22 F2.',
    scientificLimitationEn: 'Compact doubly symmetric I-shapes per standard AISC 360-22 F2 equations.',
  },
  {
    labNum: 10,
    id: 'st_lab_10_web_shear',
    titleFa: 'کنترل برش، کمانش جان و سخت‌کننده تیرورق',
    titleEn: 'Web Shear Buckling & Plate Girder Stiffeners',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelIndustrialStructuresLab (embedded in f6_plate_girder) + SteelMembersDesignLab + Tool 22',
    lessonId: 'f6_plate_girder',
    calcId: 'steel_lab',
    steelMode: 'composite_plate',
    inputsFa: ['hw/tw، فاصله سخت‌کننده a، پانل میانی/انتهایی، TFA، لاپه و میل‌مهار، جرثقیل سقفی و عرض مؤثر CFS'],
    outputsFa: ['kv، Cv1/Cv2، جهش برش TFA، Rpg، اندرکنش لاپه، لنگر باره و خیز جرثقیل، عرض مؤثر وینتر'],
    visualModeFa: 'آزمایشگاه ۴-تب سازه‌های صنعتی و خاص در f6_plate_girder با نمودار زنده میدان کششی، سوله، جرثقیل و CFS',
    scientificLimitationFa: 'برای جان منشوری بدون سوراخ؛ کنترل سخت‌کننده تکیه‌گاهی و لهیدگی جان جداگانه است.',
    scientificLimitationEn: 'Prismatic web without openings; bearing stiffeners and web crippling checked separately.',
  },
  {
    labNum: 11,
    id: 'st_lab_11_pm_interaction',
    titleFa: 'اندرکنش نیروی محوری و خمش (P–Mx–My)',
    titleEn: 'Axial–Flexural Interaction (P–Mx–My)',
    targetPhase: 5,
    status: 'existing_core',
    hostAsset: 'SteelMembersDesignLab (embedded in f6_columns)',
    lessonId: 'f6_columns',
    inputsFa: ['Pr, Pc, Mnt_x, Mlt_x, Mry, Mcx, Mcy, Cm, Pe1, Pstory, Pe_story و وضعیت فشار/کشش'],
    outputsFa: ['ضرایب مرتبه دوم B1 و B2، لنگر بزرگ‌نمایی‌شده Mrx، شاخه حاکم H1-1a/b و شاخص اندرکنش'],
    visualModeFa: 'نمودار اندرکنش دوجمله‌ای AISC H1-1a/b با نقطه کار زنده و ناحیه مجاز/غیرمجاز',
    scientificLimitationFa: 'روش تقریبی بزرگ‌نمایی B1/B2 طبق پیوست ۸ AISC 360-22؛ برای قاب‌های با B2 > 1.5 تحلیل مستقیم مرتبه دوم الزامی است.',
    scientificLimitationEn: 'Approximate B1/B2 amplification per AISC 360-22 Appendix 8; frames with B2 > 1.5 require rigorous direct second-order analysis.',
  },
  {
    labNum: 12,
    id: 'st_lab_12_bolt_group',
    titleFa: 'گروه پیچ برون‌مرکز و توزیع نیرو',
    titleEn: 'Eccentric Bolt Group Force Distribution',
    targetPhase: 6,
    status: 'existing_core',
    hostAsset: 'SteelConnectionsDesignLab (embedded in f6_bolted) + Tool 22',
    lessonId: 'f6_bolted',
    calcId: 'steel_lab',
    steelMode: 'bolted_weld',
    inputsFa: ['تعداد ردیف و ستون پیچ، فواصل افقی/عمودی، نیروی P و برون‌مرکزی e'],
    outputsFa: ['مرکز ثقل گروه پیچ، ممان اینرسی قطبی Σr²، مؤلفه‌های مستقیم و پیچشی و نیروی بحرانی‌ترین پیچ'],
    visualModeFa: 'نقشه گروه پیچ با بردارهای نیروی برشی روی هر پیچ و هایلایت پیچ بحرانی',
    scientificLimitationFa: 'روش الاستیک برداری (محافظه‌کارانه)؛ روش مرکز آنی دوران (IC) ظرفیت بالاتری می‌دهد.',
    scientificLimitationEn: 'Elastic vector method (conservative); instantaneous center (IC) method yields higher capacity.',
  },
  {
    labNum: 13,
    id: 'st_lab_13_bolt_shear_tension',
    titleFa: 'اتصال پیچی تحت برش، کشش و لهیدگی ورق',
    titleEn: 'Bolted Joint Under Combined Shear, Tension & Bearing',
    targetPhase: 6,
    status: 'existing_core',
    hostAsset: 'SteelConnectionsDesignLab (embedded in f6_bolted) + Tool 22',
    lessonId: 'f6_bolted',
    calcId: 'steel_lab',
    steelMode: 'bolted_weld',
    inputsFa: ['قطر و رده پیچ، تعداد سطوح برش، Vu, Tu، ضخامت ورق، Lc'],
    outputsFa: ['برش پیچ، کشش تعدیل‌شده F′nt، لهیدگی/پارگی ورق و حالت حاکم'],
    visualModeFa: 'نمودار اندرکنش برش–کشش پیچ و شکل صفحه برش و لهیدگی ورق',
    scientificLimitationFa: 'اثر اهرمی (Prying Action) در کشش ورق‌های انعطاف‌پذیر نیازمند کنترل جداگانه ضخامت ورق است.',
    scientificLimitationEn: 'Prying action in flexible bolted tees/end-plates requires separate plate-flexure check.',
  },
  {
    labNum: 14,
    id: 'st_lab_14_weld_throat',
    titleFa: 'اتصال جوشی، گلویی مؤثر و اثر زاویه بارگذاری',
    titleEn: 'Fillet Weld Throat, Base Metal & Load-Angle Factor',
    targetPhase: 6,
    status: 'existing_core',
    hostAsset: 'SteelConnectionsDesignLab (embedded in f6_welded) + Tool 22',
    lessonId: 'f6_welded',
    calcId: 'steel_lab',
    steelMode: 'bolted_weld',
    inputsFa: ['ساق جوش w، الکترود Fexx، طول Lw، زاویه بار θ، ضخامت ورق و Fu پایه'],
    outputsFa: ['گلویی مؤثر te، مقاومت جوش (با ضریب زاویه)، مقاومت فلز پایه و ساق حداقل/حداکثر'],
    visualModeFa: 'مقطع جوش ۴۵ درجه با نمایش ساق w، گلویی te و اثر زاویه بارگذاری',
    scientificLimitationFa: 'توزیع یکنواخت تنش در خط جوش؛ اثر کاهش طول β در جوش‌های بسیار بلند (L > 100w) نمایش داده می‌شود.',
    scientificLimitationEn: 'Assumes uniform weld stress with long-weld reduction β flagged when L > 100w.',
  },
  {
    labNum: 15,
    id: 'st_lab_15_beam_col_joint',
    titleFa: 'اتصال تیر به ستون و مسیر انتقال نیرو',
    titleEn: 'Beam-to-Column Connection Force Path Explorer',
    targetPhase: 6,
    status: 'existing_core',
    hostAsset: 'SteelConnectionsDesignLab (embedded in f6_detailing)',
    lessonId: 'f6_detailing',
    inputsFa: ['نوع اتصال (ساده/ورق انتهایی/روسری–زیرسری)، لنگر Mu، برش Vu، عمق تیر d'],
    outputsFa: ['نیروی زوج بال Ff = Mu/(d−tf)، برش جان، نیروی پیچ/جوش بال و چشمه اتصال'],
    visualModeFa: 'شکل تعاملی اتصال تیر به ستون با فلش‌های رنگی مسیر انتقال کشش، فشار و برش',
    scientificLimitationFa: 'مدل آموزشی انتقال نیروی کلاسیک؛ طراحی کامل اتصال لرزه‌ای نیازمند کنترل تمام بندهای AISC 358 است.',
    scientificLimitationEn: 'Educational force-couple transfer model; full seismic joints require complete AISC 358 checks.',
  },
  {
    labNum: 16,
    id: 'st_lab_16_panel_zone',
    titleFa: 'چشمه اتصال (Panel Zone)، سخت‌کننده و ورق پیوستگی/مضاعف',
    titleEn: 'Panel Zone Shear, Continuity & Doubler Plate Lab',
    targetPhase: 6,
    status: 'existing_core',
    hostAsset: 'SteelConnectionsDesignLab (embedded in f6_detailing)',
    lessonId: 'f6_detailing',
    inputsFa: ['نیروی بال تیر Ff، مشخصات ستون (dc, twc, bfc, tfc, Fy)، بار محوری ستون'],
    outputsFa: ['برش تقاضای چشمه اتصال، مقاومت برشی چشمه، خمش موضعی بال، تسلیم/لهیدگی جان و ضخامت ورق مضاعف'],
    visualModeFa: 'شکل چشمه اتصال با نمایش برش مورب و محل نصب ورق پیوستگی و ورق مضاعف',
    scientificLimitationFa: 'برای اتصال دوطرفه یا یک‌طرفه متقارن در صفحه قاب؛ پیچش سه‌بعدی ستون لحاظ نمی‌شود.',
    scientificLimitationEn: 'Planar beam-to-column panel zone; 3D biaxial column torsion excluded.',
  },
  {
    labNum: 17,
    id: 'st_lab_17_mrf_vs_cbf',
    titleFa: 'مقایسه قاب خمشی (MRF) و قاب مهاربندی‌شده (CBF / EBF)',
    titleEn: 'Moment Frame (MRF) vs. Braced Frame (CBF/EBF) Comparator',
    targetPhase: 7,
    status: 'existing_core',
    hostAsset: 'SteelSeismicFramesLab (embedded in f6_frames) + 2D Frame FEM Solver (Tool 16)',
    lessonId: 'f6_frames',
    calcId: 'frame_2d',
    inputsFa: ['دهانه و ارتفاع قاب، بار جانبی و ثقلی، نوع سیستم (SMF/IMF/OMF/SCBF/EBF/BRBF)، طول تیر پیوند و لاغری مهاربند'],
    outputsFa: ['سختی جانبی Klat، بار فرضی Ni، ضریب B2، دریفت غیرالاستیک ΔM/H و نیروی نامتعادل تیر شورون Punb'],
    visualModeFa: 'مقایسه زنده تغییرشکل قاب، نمودار میله‌ای سختی جانبی چهار سیستم و کنترل دریفت/پایداری مرتبه دوم',
    scientificLimitationFa: 'تحلیل الاستیک خطی همراه با بزرگ‌نمایی مرتبه دوم B2 تحلیل مستقیم؛ تحلیل تاریخچه زمانی غیرخطی نیست.',
    scientificLimitationEn: 'Linear frame comparison with Direct Analysis B2 amplification, not nonlinear time-history.',
  },
  {
    labNum: 18,
    id: 'st_lab_18_cyclic_ductility',
    titleFa: 'رفتار چرخه‌ای، هیسترزیس و شکل‌پذیری اتصال/مهاربند',
    titleEn: 'Cyclic Hysteresis & Ductility Simulator',
    targetPhase: 7,
    status: 'existing_core',
    hostAsset: 'SteelSeismicFramesLab (embedded in f6_frames)',
    lessonId: 'f6_frames',
    inputsFa: ['نوع فیوز (SMF RBS / مهاربند کمانشی SCBF / تیر پیوند EBF / BRB)، Vy، Δy، شکل‌پذیری μ و لاغری KL/r'],
    outputsFa: ['منحنی زنده هیسترزیس V–Δ، انرژی مستهلک‌شده هر چرخه ED، میرایی معادل ζeq و نسبت تقارن کشش/فشار'],
    visualModeFa: 'نمودار حلقه هیسترزیس نیرو–جابه‌جایی با هاشور انرژی جذب‌شده و امکان مقایسه مستقیم با حلقه فشرده SCBF',
    scientificLimitationFa: 'مدل هیسترزیس پارامتریک آموزشی؛ برای ارزیابی واقعی شکست خستگی کم‌چرخه نیاز به کالیبراسیون آزمایشگاهی است.',
    scientificLimitationEn: 'Educational parametric hysteresis model; ultra-low-cycle fracture requires test calibration.',
  },
  {
    labNum: 19,
    id: 'st_lab_19_imperfection_pdelta',
    titleFa: 'نقص اولیه، تحلیل مرتبه دوم ($P\\text{–}\\Delta / P\\text{–}\\delta$)، بارافزون و FEM اتصال',
    titleEn: 'Initial Imperfection, Second-Order ($P\\text{–}\\Delta$), Pushover & Connection FEM Lab',
    targetPhase: 10,
    status: 'existing_core',
    hostAsset: 'SteelAdvancedAnalysisLab (embedded in f6_stability) + 2D Frame P-Delta Solver (Tool 16)',
    lessonId: 'f6_stability',
    calcId: 'frame_2d',
    inputsFa: ['ارتفاع ستون، بار محوری P، بار جانبی H، نقص اولیه Δ0/L، کاهش سختی 0.80τb، پارامترهای بارافزون و مش FEM اتصال'],
    outputsFa: ['ضرایب λcr و B2، لنگر M2، منحنی ۴گانه LA/LBA/GNA/GMNIA، مکانیزم پلاستیک، شیب پس از تسلیم و کرنش پلاستیک ۵٪ FEM'],
    visualModeFa: 'آزمایشگاه ۴تب تعاملی با نمودار زنده LA/LBA/GNA/GMNIA، منحنی بارافزون P–Δ و نمودار همگرایی مش در برابر تکینگی تنش',
    scientificLimitationFa: 'مدل تحلیلی–عددی آموزشی؛ پروژه‌های بلندمرتبه و اتصالات خاص نیازمند تحلیل غیرخطی سه‌بعدی کامل و کالیبراسیون مستقل هستند.',
    scientificLimitationEn: 'Educational analytical-numerical lab; complex structures require full 3D nonlinear FE verification.',
  },
  {
    labNum: 20,
    id: 'st_lab_20_lrfd_vs_asd',
    titleFa: 'مقایسه کمی LRFD و ASD با مثال مشترک',
    titleEn: 'LRFD vs. ASD Direct Side-by-Side Lab',
    targetPhase: 4,
    status: 'existing_core',
    hostAsset: 'SteelSectionsDesignLab Tab 3 (embedded in f6_design_philosophy)',
    lessonId: 'f6_design_philosophy',
    inputsFa: ['بار مرده D، بار زنده L، مقاومت اسمی Rn و نوع حالت حدی (تسلیم/گسیختگی/کمانش)'],
    outputsFa: ['DCR در LRFD، DCR در ASD، حاشیه ایمنی مؤثر و نسبت بار L/D نقطه تساوی'],
    visualModeFa: 'نمودار دوگانه مقایسه نسبت تقاضا به ظرفیت در طیف L/D از ۰ تا ۵',
    scientificLimitationFa: 'بر پایه ترکیب بار ثقلی اصلی (1.2D+1.6L در برابر D+L)؛ ترکیب‌های باد و زلزله جداگانه کنترل می‌شوند.',
    scientificLimitationEn: 'Compares primary gravity combinations (1.2D+1.6L vs. D+L); wind/seismic combinations checked separately.',
  },
  {
    labNum: 21,
    id: 'st_lab_21_erection_sequence',
    titleFa: 'توالی نصب اسکلت فولادی و پایداری موقت',
    titleEn: 'Steel Frame Erection Sequence & Temporary Stability',
    targetPhase: 9,
    status: 'existing_core',
    hostAsset: 'SteelFabricationDurabilityLab Tab 1 (embedded in f6_corrosion)',
    lessonId: 'f6_corrosion',
    inputsFa: ['چیدمان ۶ مرحله نصب اسکلت، ارتفاع ستون H، ستون پیرامونی/داخلی و انحراف شاقولی e'],
    outputsFa: ['بازخورد ایمنی مرحله‌به‌مرحله، تشخیص مکانیزم ناپایداری، امتیاز توالی و کنترل شاقولی AISC 303 (H/500)'],
    visualModeFa: 'نمایش زنده قاب در حال نصب با مهاربند موقت ایمن یا کج‌شدگی خطر فروریزش دومینویی',
    scientificLimitationFa: 'شبیه‌ساز آموزشی منطق پایداری نصب؛ طرح نصب واقعی پروژه نیازمند مهندسی ریگینگ و برنامه جرثقیل است.',
    scientificLimitationEn: 'Educational stability-logic trainer; real erection plans require licensed rigging engineering.',
  },
  {
    labNum: 22,
    id: 'st_lab_22_corrosion_decay',
    titleFa: 'خوردگی، افت ظرفیت مقطع، خستگی S–N و حریق فولاد',
    titleEn: 'Corrosion Decay, Fatigue S–N & Fire Degradation Lab',
    targetPhase: 9,
    status: 'existing_core',
    hostAsset: 'SteelFabricationDurabilityLab Tabs 2–4 (embedded in f6_corrosion)',
    lessonId: 'f6_corrosion',
    inputsFa: ['مقطع اولیه (bf, tf, hw, tw)، رده ISO 9223، عمر پوشش و سن سازه، رده خستگی A..E\' و دمای حریق'],
    outputsFa: ['ضخامت باقی‌مانده، درصد افت A/Ix/Mp، تنزل فشردگی بال، عمر خستگی FSR و دمای بحرانی حریق Tcr'],
    visualModeFa: 'مقایسه تصویری مقطع سالم و خورده‌شده، منحنی افت ظرفیت در زمان، نمودار لگاریتمی S–N و منحنی ky,θ حریق',
    scientificLimitationFa: 'مدل نرخ خوردگی یکنواخت آموزشی؛ خوردگی حفره‌ای موضعی می‌تواند افت بسیار شدیدتری ایجاد کند.',
    scientificLimitationEn: 'Uniform corrosion educational estimate; localized pitting can cause faster capacity loss.',
  },
  {
    labNum: 23,
    id: 'st_lab_23_hand_vs_software',
    titleFa: 'مقایسه حل دستی با خروجی نرم‌افزار و کشف خطای مدل',
    titleEn: 'Hand Calculation vs. Software Output Audit Lab',
    targetPhase: 11,
    status: 'existing_core',
    hostAsset: 'SteelSoftwareWorkflowLab (embedded in f6_software_workflow) + 2D Frame Solver (Tool 16)',
    lessonId: 'f6_software_workflow',
    calcId: 'frame_2d',
    inputsFa: ['عضو معیار (تیر IPE 360، ستون HEB 260 یا تیر قاب W310)، خطای مدل‌سازی تزریق‌شده (Lb، K، Cb، M33 یا واحد)، ΣRz، مشارکت مدال و ارقام از دست‌رفته حلگر'],
    outputsFa: ['مقایسه دو ستونه حل دستی و نرم‌افزار، درصد اختلاف DCR، کشف قبولی کاذب، ضریب هم‌پایه‌سازی برش پایه، زنجیره ابزار BIM و امتیاز چک‌لیست ۱۰گانه QA'],
    visualModeFa: 'آزمایشگاه ۴تب تعاملی با نمودار میله‌ای مقایسه DCR دستی/نرم‌افزار، داشبورد ۴ دروازه سلامت مدل، ماتریس ۸ نرم‌افزار و ممیزی QA',
    scientificLimitationFa: 'ممیزی آموزشی روی مدل‌های معیار؛ در پروژه‌های بزرگ کنترل‌های تعادل کلی، جرم مؤثر، کمانش موضعی اتصالات و بازبینی همتا نیز الزامی است.',
    scientificLimitationEn: 'Educational benchmark audit; full building projects also require base-shear, modal-mass, connection equilibrium & peer-review audits.',
  },
];

// ============================================================================
// 5. ASSESSMENT BLUEPRINT & 100-POINT QUALITY RUBRIC (Sections 6 & 12)
// ============================================================================
export const FAC06_COURSE_ASSESSMENT_SPEC = {
  minimumPassingQualityScore: 85,
  lessonMandatoryBlocksCount: 22,
  chapterAssessmentStagesFa: [
    '۱. آزمون تشخیصی پیش‌نیاز («قبل از شروع این فصل چه بدانم؟») با هدایت بدون سرزنش به کارت جبرانی P1..P4.',
    '۲. پرسش مفهومی میانی پس از هر ایده کلیدی با بازخورد فوری روی خطای رایج.',
    '۳. مسئله محاسباتی مرحله‌به‌مرحله تعاملی (گزینه حل توسط دانشجو یا مشاهده حل تشریحی، راهنمایی، مثال ساده‌تر، توضیح عمیق‌تر).',
    '۴. فعالیت تصویری یا شبیه‌ساز پارامتریک با تحلیل فیزیکی تغییر خروجی.',
    '۵. آزمون کوتاه پایانی مفهومی و محاسباتی + جمع‌بندی و تمرین تطبیقی.',
  ],
  chapterAssessmentStagesEn: [
    '1. Prerequisite diagnostic (“What do I need before starting?”) with judgment-free remedial routing (P1..P4).',
    '2. Mid-lesson conceptual check targeting common misconceptions.',
    '3. Interactive multi-step calculation tutor (student-first vs. worked mode, hints, simpler example, deeper note).',
    '4. Visual hotspot or parametric lab activity linking equations to physical response.',
    '5. Short conceptual/numerical quiz with adaptive closing review.',
  ],
  qualityRubric100: {
    scientificCodeAccuracy: 25,
    teachingDepth: 20,
    workedExamplesStepped: 15,
    visualsSectionsDetails: 10,
    interactionFeedback: 10,
    simulatorsComputations: 10,
    verifiedReferences: 5,
    uxAccessibility: 5,
  },
  engineeringSafetyBoundaryFa:
    'تمامی مثال‌ها، شبیه‌سازها و پروژه‌های این دانشکده صرفاً جنبه آموزشی دارند و جایگزین تحلیل و طراحی حرفه‌ای، نقشه اجرایی تأییدشده، بازرسی کارگاهی و امضای مهندس دارای صلاحیت در پروژه‌های واقعی نیستند.',
  engineeringSafetyBoundaryEn:
    'All examples, virtual labs, and capstone studies are strictly educational and never substitute for licensed structural engineering design, stamped construction drawings, or qualified field inspection.',
} as const;

// ============================================================================
// 6. HONEST VERIFIED BIBLIOGRAPHY & STANDARDS FAMILIES (Sections 8 & 9)
// ============================================================================
export const FAC06_BIBLIOGRAPHY: AcademicBibliographyEntry[] = [
  {
    id: 'bib_aisc_360',
    title: 'Specification for Structural Steel Buildings (ANSI/AISC 360)',
    authorsOrOrg: 'American Institute of Steel Construction (AISC)',
    publisher: 'AISC',
    year: '2022',
    edition: 'ANSI/AISC 360-22',
    isbnOrDoi: 'استاندارد رسمی AISC 360-22 (شماره بندها در هر مثال پس از بررسی قید می‌شود)',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'مرجع اصلی طراحی اعضای کششی، فشاری، خمشی، تیرستون، تیرورق، مرکب، اتصالات پیچی و جوشی (LRFD و ASD)',
    topicsEn: 'Primary U.S. specification for steel members, stability, composite design, and connections (LRFD/ASD)',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.aisc.org/publications/steel-standards/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_aisc_341',
    title: 'Seismic Provisions for Structural Steel Buildings (ANSI/AISC 341)',
    authorsOrOrg: 'American Institute of Steel Construction (AISC)',
    publisher: 'AISC',
    year: '2022',
    edition: 'ANSI/AISC 341-22',
    isbnOrDoi: 'استاندارد رسمی AISC 341-22',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'ضوابط لرزه‌ای قاب‌های خمشی (OMF/IMF/SMF)، مهاربند همگرا (SCBF)، واگرا (EBF)، BRB و نواحی حفاظت‌شده',
    topicsEn: 'Seismic provisions for steel moment frames, braced frames (SCBF/EBF/BRBF), and protected zones',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.aisc.org/publications/steel-standards/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_aisc_358',
    title: 'Prequalified Connections for Special and Intermediate Steel Moment Frames (ANSI/AISC 358)',
    authorsOrOrg: 'American Institute of Steel Construction (AISC)',
    publisher: 'AISC',
    year: '2022',
    edition: 'ANSI/AISC 358-22',
    isbnOrDoi: 'استاندارد رسمی AISC 358-22',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'اتصالات خمشی پیش‌تأییدشده (RBS، ورق انتهایی پیچی، ورق روسری–زیرسری و WUF-W) در قاب‌های SMF و IMF',
    topicsEn: 'Prequalified seismic moment connections for SMF and IMF frames',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.aisc.org/publications/steel-standards/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_aisc_303',
    title: 'Code of Standard Practice for Steel Buildings and Bridges (ANSI/AISC 303)',
    authorsOrOrg: 'American Institute of Steel Construction (AISC)',
    publisher: 'AISC',
    year: '2022',
    edition: 'ANSI/AISC 303-22',
    isbnOrDoi: 'استاندارد رسمی AISC 303-22',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'نقشه‌های کارگاهی، رواداری‌های ساخت و نصب، مسئولیت‌ها و تحویل سازه‌های فولادی',
    topicsEn: 'Shop drawings, fabrication/erection tolerances, and standard industry practice',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.aisc.org/publications/steel-standards/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_rcsc_bolts',
    title: 'Specification for Structural Joints Using High-Strength Bolts',
    authorsOrOrg: 'Research Council on Structural Connections (RCSC)',
    publisher: 'RCSC / AISC',
    year: '2020',
    edition: '2020 Edition (نسخه جدیدتر در وبگاه رسمی بررسی شود)',
    isbnOrDoi: 'استاندارد رسمی RCSC',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'اتصالات پیچی پرمقاومت، پیش‌تنیدگی، اتصال اتکایی و اصطکاکی لغزش‌بحرانی و روش‌های کنترل سفت‌کاری',
    topicsEn: 'High-strength structural bolting, pretensioning, slip-critical joints, and inspection',
    sourceType: 'Design Code / Manual',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.boltcouncil.org/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_aws_d11',
    title: 'Structural Welding Code — Steel (AWS D1.1/D1.1M)',
    authorsOrOrg: 'American Welding Society (AWS)',
    publisher: 'AWS',
    year: '2020',
    edition: 'D1.1/D1.1M (ویرایش جاری در وبگاه AWS راستی‌آزمایی شود)',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شماره ویرایش جاری در aws.org',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'جوشکاری سازه‌های فولادی، طراحی و پیش‌تأیید جوش، WPS/PQR، عیوب و بازرسی NDT',
    topicsEn: 'Structural steel welding design, prequalification, WPS/PQR, workmanship, and NDT inspection',
    sourceType: 'Design Code / Manual',
    accessType: 'Subscription / Standards Body',
    officialUrl: 'https://www.aws.org/standards/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_ec3_en1993',
    title: 'Eurocode 3: Design of Steel Structures (EN 1993 Family) & EN 1090 Execution',
    authorsOrOrg: 'European Committee for Standardization (CEN) / JRC Eurocodes',
    publisher: 'CEN',
    year: '2005–2024',
    edition: 'EN 1993-1-1 / 1-8 / 1-5 & EN 1090 (بازنگری نسل دوم در حال انتشار)',
    isbnOrDoi: 'استاندارد اروپایی EN 1993 & EN 1090',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'نظام اروپایی طراحی اعضا، اتصالات (روش اجزا)، صفحات لاغر، حریق و اجرای سازه‌های فولادی',
    topicsEn: 'European steel design code family (members, component-method joints, plated structures, execution)',
    sourceType: 'Design Code / Manual',
    accessType: 'Subscription / Standards Body',
    officialUrl: 'https://eurocodes.jrc.ec.europa.eu/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_iran_inbr_m10',
    title: 'مقررات ملی ساختمان ایران — مبحث دهم (طرح و اجرای ساختمان‌های فولادی)، مبحث ششم (بارها) و استاندارد ۲۸۰۰',
    authorsOrOrg: 'دفتر مقررات ملی و کنترل ساختمان و مرکز تحقیقات راه، مسکن و شهرسازی (BHRC)',
    publisher: 'وزارت راه و شهرسازی / BHRC',
    year: '۱۴۰۱–۱۴۰۲',
    edition: 'آخرین ویرایش ابلاغی در درگاه رسمی inbr.ir و bhrc.ac.ir بررسی شود',
    isbnOrDoi: 'انتشارات رسمی مقررات ملی ساختمان ایران',
    language: 'FA',
    level: 'Graduate / Code',
    topicsFa: 'ضوابط ملی طراحی LRFD/ASD سازه‌های فولادی ایران، بارگذاری، طراحی لرزه‌ای، جوش و اجرا',
    topicsEn: 'Iranian National Building Code Part 10 (Steel Structures), Part 6 (Loads), and Standard 2800 (Seismic)',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://inbr.ir/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_segui',
    title: 'Steel Design',
    authorsOrOrg: 'William T. Segui',
    publisher: 'Cengage Learning',
    year: '2018',
    edition: '6th Edition (ویرایش‌های جدیدتر در وبگاه ناشر بررسی شود)',
    isbnOrDoi: 'نیازمند راستی‌آزمایی ISBN بر اساس ویرایش چاپی/الکترونیکی',
    language: 'EN',
    level: 'Introductory',
    topicsFa: 'آموزش گام‌به‌گام و بسیار روان اعضای کششی، ستون‌ها، تیرها، تیرستون‌ها و اتصالات به دو روش LRFD و ASD',
    topicsEn: 'Clear undergraduate introduction to tension, compression, beams, beam-columns, and connections (LRFD/ASD)',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.cengage.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_salmon_johnson',
    title: 'Steel Structures: Design and Behavior',
    authorsOrOrg: 'Charles G. Salmon, John E. Johnson & Faris A. Malhas',
    publisher: 'Pearson',
    year: '2009',
    edition: '5th Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی ISBN بر اساس چاپ ناشر',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'تحلیل عمیق رفتار مکانیکی، پایداری کمانشی، LTB، تیرورق، اتصالات و سازه‌های مرکب',
    topicsEn: 'In-depth behavioral foundations of steel stability, LTB, plate girders, connections, and composite design',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.pearson.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_geschwindner',
    title: 'Unified Design of Steel Structures',
    authorsOrOrg: 'Louis F. Geschwindner, Joseph L. Ruddy & James L. B. Kennedy',
    publisher: 'Wiley',
    year: '2023',
    edition: '4th Edition (بر پایه AISC 360-22)',
    isbnOrDoi: 'نیازمند راستی‌آزمایی ISBN در وبگاه Wiley',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'رویکرد یکپارچه LRFD و ASD هم‌گام با آخرین ویرایش آیین‌نامه فولاد AISC',
    topicsEn: 'Unified LRFD/ASD structural steel design aligned with modern AISC specifications',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.wiley.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_ziemian_ssrc',
    title: 'Guide to Stability Design Criteria for Metal Structures',
    authorsOrOrg: 'Ronald D. Ziemian (Editor) — Structural Stability Research Council (SSRC)',
    publisher: 'Wiley',
    year: '2010',
    edition: '6th Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی ISBN در وبگاه Wiley',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'مرجع پیشرفته پایداری ستون‌ها، کمانش موضعی، LTB، قاب‌ها، تحلیل مرتبه دوم و تیرورق‌ها',
    topicsEn: 'Authoritative stability reference for columns, plates, beams, frames, and second-order analysis',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.wiley.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_bruneau_seismic',
    title: 'Ductile Design of Steel Structures',
    authorsOrOrg: 'Michel Bruneau, Chia-Ming Uang & Rafael Sabelli (2nd Ed.; 1st Ed. with A. Whittaker)',
    publisher: 'McGraw-Hill',
    year: '2011',
    edition: '2nd Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی ISBN در وبگاه ناشر',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'طراحی شکل‌پذیر لرزه‌ای قاب‌های خمشی، مهاربندهای همگرا و واگرا، BRB، اتصالات و رفتار چرخه‌ای',
    topicsEn: 'Ductile seismic steel design for moment frames, CBFs, EBFs, BRBs, and cyclic connection behavior',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.mhprofessional.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_blodgett_welded',
    title: 'Design of Welded Structures',
    authorsOrOrg: 'Omer W. Blodgett',
    publisher: 'James F. Lincoln Arc Welding Foundation',
    year: '1966 (Classic Reference)',
    edition: 'Reference Monograph',
    isbnOrDoi: 'مرجع کلاسیک مهندسی جوش — بررسی وضعیت چاپ در وبگاه بنیاد لینکلن',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'تحلیل و جزئیات عملی اتصالات جوشی، گروه جوش برون‌مرکز، تیرورق و جلوگیری از پیچیدگی حرارتی',
    topicsEn: 'Classic practical guide to welded joints, eccentric weld groups, plate girders, and distortion control',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.jflf.org/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_chen_lui_neal',
    title: 'Structural Stability of Steel (Chen & Lui) & Plastic Design of Steel Frames (B. G. Neal)',
    authorsOrOrg: 'Wai-Fah Chen & E. M. Lui / B. G. Neal',
    publisher: 'Elsevier / Chapman & Hall',
    year: 'Classic / Graduate References',
    edition: 'Reference Editions',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شماره چاپ در کاتالوگ ناشر',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'پایداری غیرخطی قاب‌های فولادی، تحلیل پلاستیک، مفصل پلاستیک و مکانیزم فروریزش',
    topicsEn: 'Nonlinear steel frame stability, plastic hinge theory, and collapse mechanism analysis',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.elsevier.com/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
  {
    id: 'bib_fhwa_fema_steel',
    title: 'FHWA Steel Bridge Design Handbook & FEMA/NEHRP Steel Seismic Guides',
    authorsOrOrg: 'Federal Highway Administration (FHWA) & FEMA / NEHRP',
    publisher: 'U.S. DOT FHWA & FEMA',
    year: '2015–2023',
    edition: 'Official Open Technical Handbooks',
    isbnOrDoi: 'گزارش‌های فنی آزاد دولتی آمریکا (FHWA / FEMA)',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'طراحی پل‌های فولادی، تیرورق، خستگی، خوردگی و دستورالعمل‌های لرزه‌ای قاب‌های فولادی',
    topicsEn: 'Open-access engineering handbooks for steel bridges, fatigue, and seismic steel guidelines',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.fhwa.dot.gov/bridge/steel/',
    verifiedDate: FAC06_LAST_SCIENTIFIC_REVIEW,
  },
];

export const FAC06_STANDARDS_FAMILIES: Fac06StandardFamilyNote[] = [
  {
    id: 'std_aisc_us',
    codeFamily: 'ANSI/AISC 360 · 341 · 358 · 303 + RCSC + AWS D1.1',
    jurisdictionFa: 'نظام آیین‌نامه‌ای آمریکا (AISC / AWS / RCSC / ASTM)',
    jurisdictionEn: 'United States Steel Standards (AISC / AWS / RCSC / ASTM)',
    scopeFa: 'پوشش یکپارچه هر دو روش LRFD و ASD برای ساختمان‌های فولادی، ضوابط لرزه‌ای، اتصالات پیش‌تأییدشده، پیچ پرمقاومت و جوشکاری.',
    scopeEn: 'Unified LRFD & ASD building design, seismic provisions, prequalified joints, bolting, and welding.',
    verificationNoteFa: 'در مثال‌های مبتنی بر AISC از ترکیب بارهای ASCE 7 و ضرایب φ یا Ω همان نظام استفاده می‌شود و هرگز با ضرایب جزئی یوروکد مخلوط نمی‌گردد.',
    verificationNoteEn: 'AISC examples strictly pair ASCE 7 load combinations with AISC φ/Ω factors—never mixed with Eurocode partial factors.',
  },
  {
    id: 'std_iran_m10',
    codeFamily: 'مقررات ملی ساختمان ایران (مبحث دهم، مبحث ششم و استاندارد ۲۸۰۰)',
    jurisdictionFa: 'نظام مقررات ملی ایران (دفتر مقررات ملی و BHRC)',
    jurisdictionEn: 'Iranian National Building Codes (Part 10, Part 6, Standard 2800)',
    scopeFa: 'چارچوب قانونی طراحی و اجرای ساختمان‌های فولادی در ایران؛ ساختار روابط اعضای فولادی هم‌راستا با AISC و با ضوابط بومی بارگذاری و زلزله ۲۸۰۰.',
    scopeEn: 'Statutory Iranian steel building design framework harmonized conceptually with AISC alongside local Part 6 & Std 2800 loads.',
    verificationNoteFa: 'برای پروژه‌های واقعی در ایران، استناد به آخرین ویرایش ابلاغی مبحث دهم، ششم و ۲۸۰۰ الزامی است.',
    verificationNoteEn: 'Real Iranian projects require verification against the latest official edition of Parts 6 & 10 and Standard 2800.',
  },
  {
    id: 'std_eurocode3',
    codeFamily: 'Eurocode 3 (EN 1993) + EN 1090',
    jurisdictionFa: 'نظام استانداردهای اروپا (CEN Eurocodes)',
    jurisdictionEn: 'European Standards (CEN Eurocode 3 & EN 1090)',
    scopeFa: 'طراحی بر پایه حالات حدی با ضرایب جزئی γM0, γM1, γM2، منحنی‌های کمانش a0..d، روش اجزای اتصال و رده‌های اجرایی EXC1..EXC4.',
    scopeEn: 'Partial-factor limit-state design (γM0/γM1/γM2), buckling curves a0..d, component-method joints, and execution classes.',
    verificationNoteFa: 'مثال‌های Eurocode 3 به‌صورت مستقل با بارگذاری EN 1990/1991 و ضرایب جزئی اروپایی ارائه و از AISC جدا نگه داشته می‌شوند.',
    verificationNoteEn: 'Eurocode 3 examples are kept strictly self-contained with EN 1990/1991 load factors and γM resistance factors.',
  },
];

// ============================================================================
// 7. FOUNDATIONAL BILINGUAL GLOSSARY SEED (24 CORE TERMS)
// ============================================================================
export const FAC06_GLOSSARY: Fac06GlossaryTerm[] = [
  { id: 'g_fy', termFa: 'تنش تسلیم مشخصه', termEn: 'Specified Minimum Yield Stress', symbol: 'F_y', category: 'materials', defFa: 'حداقل تنش تسلیم تضمین‌شده توسط استاندارد فولاد ساختمانی (مانند ۲۴۰ یا ۳۴۵ مگاپاسکال).', defEn: 'Minimum guaranteed yield stress specified by the material standard.' },
  { id: 'g_fu', termFa: 'مقاومت کششی نهایی', termEn: 'Specified Minimum Tensile Strength', symbol: 'F_u', category: 'materials', defFa: 'حداقل تنش کششی بیشینه فولاد پیش از گلویی‌شدن و گسیختگی.', defEn: 'Minimum guaranteed peak engineering tensile stress prior to fracture.' },
  { id: 'g_plateau', termFa: 'فلات تسلیم', termEn: 'Yield Plateau', symbol: 'ε_sh', category: 'materials', defFa: 'بازه کرنش پلاستیک با تنش تقریباً ثابت $F_y$ که شکل‌پذیری و بازتوزیع تنش را ممکن می‌سازد.', defEn: 'Flat plastic straining region at nearly constant $F_y$ enabling stress redistribution.' },
  { id: 'g_cvn', termFa: 'چقرمگی ضربه شارپی', termEn: 'Charpy V-Notch Toughness', symbol: 'CVN', category: 'materials', defFa: 'انرژی جذب‌شده در شکست ضربه‌ای نمونه شیاردار برای کنترل مقاومت در برابر شکست ترد در دمای پایین.', defEn: 'Impact energy absorbed by a notched specimen verifying resistance against brittle fracture.' },
  { id: 'g_zx', termFa: 'مدول مقطع پلاستیک', termEn: 'Plastic Section Modulus', symbol: 'Z_x', category: 'sections', defFa: 'مجموع لنگر اول مساحت دو نیمه مساوی مقطع حول محور خنثی پلاستیک ($M_p = F_y Z_x$).', defEn: 'First moment of equal-area halves about the plastic neutral axis ($M_p = F_y Z_x$).' },
  { id: 'g_rmin', termFa: 'شعاع ژیراسیون کمینه', termEn: 'Minimum Radius of Gyration', symbol: 'r_{\\min}', category: 'sections', defFa: 'کمترین مقدار $\\sqrt{I/A}$ در بین محورهای اصلی مقطع که محور کمانش ستون را تعیین می‌کند.', defEn: 'Smallest $\\sqrt{I/A}$ among principal axes governing column buckling.' },
  { id: 'g_compact', termFa: 'مقطع فشرده', termEn: 'Compact Section', symbol: 'λ ≤ λ_p', category: 'sections', defFa: 'مقطعی که پیش از وقوع کمانش موضعی بال یا جان می‌تواند به لنگر پلاستیک کامل $M_p$ و ظرفیت چرخش کافی برسد.', defEn: 'Cross-section capable of developing full plastic moment $M_p$ without local buckling.' },
  { id: 'g_lrfd', termFa: 'طراحی بر اساس ضرایب بار و مقاومت', termEn: 'Load and Resistance Factor Design', symbol: 'LRFD', category: 'members', defFa: 'روش حالت حدی مقاومت که در آن تقاضای ضریب‌دار با مقاومت کاهش‌یافته مقایسه می‌شود ($R_u \\le \\phi R_n$).', defEn: 'Strength limit-state format checking factored loads against reduced nominal resistance ($R_u \\le \\phi R_n$).' },
  { id: 'g_asd', termFa: 'طراحی بر اساس مقاومت/تنش مجاز', termEn: 'Allowable Strength Design', symbol: 'ASD', category: 'members', defFa: 'روش طراحی که بارهای بهره‌برداری بدون ضریب را با مقاومت اسمی تقسیم بر ضریب اطمینان مقایسه می‌کند ($R_a \\le R_n/\\Omega$).', defEn: 'Format comparing nominal service loads against nominal strength divided by safety factor $\\Omega$.' },
  { id: 'g_shear_lag', termFa: 'تأخیر برش', termEn: 'Shear Lag Factor', symbol: 'U', category: 'members', defFa: 'کاهش راندمان سطح مقطع خالص در اعضای کششی که همه اجزای مقطعشان به اتصال متصل نشده است ($A_e = U A_n$).', defEn: 'Reduction in effective net area when force transfers through only part of the cross-section.' },
  { id: 'g_block_shear', termFa: 'گسیختگی برش بلوکی', termEn: 'Block Shear Rupture', symbol: 'R_{n,bs}', category: 'members', defFa: 'جداشدن یک بلوک از انتهای ورق یا بال تیر در اثر ترکیب هم‌زمان گسیختگی کششی و برش در مسیر پیچ‌ها.', defEn: 'Combined tensile-rupture and shear-yielding/rupture tearout of a bolt-group end block.' },
  { id: 'g_klr', termFa: 'ضریب لاغری ستون', termEn: 'Column Slenderness Ratio', symbol: 'KL/r', category: 'members', defFa: 'نسبت طول مؤثر کمانش ستون به شعاع ژیراسیون مقطع حول محور کمانش.', defEn: 'Ratio of effective buckling length $KL$ to radius of gyration $r$.' },
  { id: 'g_ltb', termFa: 'کمانش پیچشی–جانبی', termEn: 'Lateral-Torsional Buckling', symbol: 'LTB', category: 'members', defFa: 'حرکت جانبی هم‌زمان با پیچش تیر خمشی زمانی که بال فشاری به اندازه کافی مهار جانبی نشده باشد.', defEn: 'Combined sideways deflection and twisting of an unbraced flexural member.' },
  { id: 'g_cb', termFa: 'ضریب گرادیان لنگر', termEn: 'Lateral-Torsional Buckling Modification Factor', symbol: 'C_b', category: 'members', defFa: 'ضریبی ($\\ge 1.0$) که اثر غیریکنواختی نمودار لنگر در طول مهارنشده $L_b$ را در افزایش ظرفیت LTB لحاظ می‌کند.', defEn: 'Factor ($\\ge 1.0$) accounting for nonuniform bending moment diagram within unbraced length $L_b$.' },
  { id: 'g_tfa', termFa: 'کنش میدان کششی', termEn: 'Tension Field Action', symbol: 'TFA', category: 'members', defFa: 'مکانیسم پساکمانشی در جان نازک تیرورق سخت‌کننده‌دار که بار برشی را مانند عضو قطری کششی خرپا منتقل می‌کند.', defEn: 'Post-buckling diagonal tension band developed in stiffened plate-girder webs.' },
  { id: 'g_bearing_sc', termFa: 'اتصال اتکایی در برابر اصطکاکی', termEn: 'Bearing vs. Slip-Critical Bolted Joint', symbol: 'SC', category: 'connections', defFa: 'در اتصال اتکایی بار از طریق تماس بدنه پیچ با دیواره سوراخ منتقل می‌شود؛ در اصطکاکی، اصطکاک سطوح پیش‌تنیده مانع لغزش است.', defEn: 'Bearing joints transfer load by bolt-to-hole contact; slip-critical joints rely on pretensioned friction.' },
  { id: 'g_throat', termFa: 'ضخامت گلویی مؤثر جوش', termEn: 'Effective Weld Throat', symbol: 't_e', category: 'connections', defFa: 'کمترین فاصله از ریشه تا سطح جوش گوشه ($t_e = 0.707\\,w$ برای ساق مساوی) که صفحه بحرانی برش جوش است.', defEn: 'Shortest distance from fillet root to face ($0.707\\,w$ for equal legs) governing weld shear.' },
  { id: 'g_panel_zone', termFa: 'چشمه اتصال', termEn: 'Panel Zone', symbol: 'PZ', category: 'connections', defFa: 'بخش جان ستون در محل تقاطع با بال‌های تیر در اتصال گیردار که تحت نیروی برشی بسیار شدید قرار می‌گیرد.', defEn: 'Column web region bounded by beam flange extensions subjected to intense joint shear.' },
  { id: 'g_continuity', termFa: 'ورق پیوستگی و ورق مضاعف', termEn: 'Continuity & Doubler Plates', symbol: 'CP / DP', category: 'connections', defFa: 'ورق پیوستگی سخت‌کننده افقی جان ستون هم‌تراز بال تیر، و ورق مضاعف ورق تقویتی موازی جان ستون برای برش چشمه اتصال است.', defEn: 'Horizontal stiffeners aligning with beam flanges (CP) and web-reinforcing plates boosting panel-zone shear (DP).' },
  { id: 'g_rbs', termFa: 'مقطع کاهش‌یافته تیر', termEn: 'Reduced Beam Section', symbol: 'RBS', category: 'seismic', defFa: 'تراش کنترل‌شده بال‌های تیر در فاصله‌ای مشخص از بر ستون برای هدایت مفصل پلاستیک به بیرون از جوش اتصال.', defEn: 'Intentional beam flange cut forcing seismic plastic hinge formation away from column face.' },
  { id: 'g_ebf_link', termFa: 'تیر پیوند قاب مهاربندی واگرا', termEn: 'EBF Ductile Link', symbol: 'e', category: 'seismic', defFa: 'قطعه کوتاه تیر بین محل اتصال مهاربندها در قاب EBF که به‌عنوان فیوز شکل‌پذیر انرژی زلزله را مستهلک می‌کند.', defEn: 'Short ductile beam segment in an Eccentrically Braced Frame acting as the seismic energy fuse.' },
  { id: 'g_protected_zone', termFa: 'ناحیه حفاظت‌شده لرزه‌ای', termEn: 'Seismic Protected Zone', symbol: 'PZ_s', category: 'seismic', defFa: 'محدوده مورد انتظار تسلیم شدید غیرالاستیک که جوشکاری متفرقه، سوراخ‌کاری یا نصب اتصالات فرعی در آن ممنوع است.', defEn: 'Expected inelastic yielding region where welding, holes, and attachments are strictly prohibited.' },
  { id: 'g_wps', termFa: 'دستورالعمل جوشکاری', termEn: 'Welding Procedure Specification', symbol: 'WPS', category: 'execution', defFa: 'سند فنی الزام‌آور مشخص‌کننده فرآیند، الکترود، آمپر، پیش‌گرمایش و توالی پاس‌های جوشکاری.', defEn: 'Formal technical specification governing welding process, consumables, preheat, and pass parameters.' },
  { id: 'g_ndt', termFa: 'آزمون‌های غیرمخرب جوش', termEn: 'Non-Destructive Testing', symbol: 'NDT', category: 'execution', defFa: 'روش‌های بازرسی کیفیت جوش بدون آسیب به قطعه شامل چشمی (VT)، مایعات نافذ (PT)، ذرات مغناطیسی (MT)، فراصوت (UT) و پرتونگاری (RT).', defEn: 'Weld inspection methods (VT, PT, MT, UT, RT) verifying integrity without damaging the structure.' },
];
