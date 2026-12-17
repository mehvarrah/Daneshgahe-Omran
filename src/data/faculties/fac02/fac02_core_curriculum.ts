/**
 * Phase 1 Educational Roadmap & Curriculum Architecture
 * Faculty 2: Structural Analysis (fac02 / CE-200) — Daneshkade Omran (دانشکده عمران)
 *
 * Covers:
 * 1. Beginner Zero-Prerequisite Orientation (11-point Freshman Bridge)
 * 2. Remedial Math & Mechanics Prerequisite Refreshers (4 Modules)
 * 3. Full 15-Part Curriculum Map covering all 171 Prompt Topics (Sections 5.الف .. 5.س)
 * 4. 22 Virtual Interactive Labs Plan & Existing Engine Mapping (Tools 16, 18, Beam48)
 * 5. Assessment Design, 22-Block Lesson Standard & 100-Point Quality Rubric (Section 12)
 * 6. Honest Verified Bibliography & Standards Boundary Registry (Sections 8 & 9)
 */

import type {
  AcademicBibliographyEntry,
  BeginnerOrientation11,
} from '../../university_lessons_types';
import type { StructuralLabModeId } from '../../../contracts/calculator_modes';

export const FAC02_LAST_SCIENTIFIC_REVIEW = '2026-12-01';

export type Fac02PhaseStatus =
  | 'existing_core'
  | 'shared_fac01'
  | 'shared_fac07'
  | 'shared_fac11'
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

export interface Fac02PrereqRefresher {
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
  relatedFac01Asset?: string;
}

export interface Fac02RoadmapModule {
  order: number;
  groupId: string;
  groupLabelFa: string;
  groupLabelEn: string;
  code: string;
  titleFa: string;
  titleEn: string;
  coveredTopicNumbers: number[];
  targetPhase: number;
  status: Fac02PhaseStatus;
  prereqModuleCodes: string[];
  remedialRefresherIds: string[];
  learningObjectivesFa: string[];
  learningObjectivesEn: string[];
  visualTargetsFa: string[];
  visualTargetsEn: string[];
  interactiveTargetsFa: string[];
  interactiveTargetsEn: string[];
  existingLessonIds: string[];
  linkedCalcId?: 'frame_2d' | 'structural_lab' | 'beam_reactions' | 'seismic_lab' | 'special_structures_lab';
  linkedStructuralMode?: StructuralLabModeId;
}

export interface Fac02VirtualLabPlan {
  labNum: number;
  id: string;
  titleFa: string;
  titleEn: string;
  targetPhase: number;
  status: 'existing_partial' | 'existing_core' | 'planned';
  hostAsset: string;
  lessonId: string;
  calcId?: 'frame_2d' | 'structural_lab' | 'beam_reactions' | 'seismic_lab' | 'special_structures_lab';
  structuralMode?: StructuralLabModeId;
  inputsFa: string[];
  outputsFa: string[];
  visualModeFa: string;
  scientificLimitationFa: string;
  scientificLimitationEn: string;
}

export interface Fac02StandardFamilyNote {
  id: string;
  codeFamily: string;
  jurisdictionFa: string;
  jurisdictionEn: string;
  scopeFa: string;
  scopeEn: string;
  verificationNoteFa: string;
  verificationNoteEn: string;
}

export const FAC02_CORE_ORIENTATION: BeginnerOrientation11 = {
  whatAndWhyFa:
    'تحلیل سازه (Structural Analysis) دانشی است که پیش از ساخت یا حتی طراحی یک پل، ساختمان، سقف، برج یا سوله، پاسخ می‌دهد که اگر وزن خود سازه، جمعیت، برف، باد یا زلزله به آن وارد شود، هر تیر، ستون و مهاربند دقیقاً چه نیرویی تحمل می‌کند و چقدر جابه‌جا می‌شود یا خم می‌گردد. اگر استاتیک و مقاومت مصالح را الفبا و کلمات مکانیک بدانیم، تحلیل سازه هنر خواندن و محاسبه کل یک سازه به هم پیوسته است.',
  whatAndWhyEn:
    'Structural Analysis predicts the internal forces, support reactions, and deformations of interconnected structures (buildings, bridges, trusses, arches, and towers) under gravity, wind, thermal, moving, and seismic loads prior to member design.',
  whatEngineerDoesFa:
    'مهندس تحلیل سازه چهار کار اصلی انجام می‌دهد: (۱) تبدیل نقشه واقعی ساختمان یا پل به یک مدل ریاضی دقیق شامل گره‌ها، اعضا و تکیه‌گاه‌ها؛ (۲) برآورد انواع بارهای مرده، زنده، متحرک و جانبی؛ (۳) محاسبه واکنش‌های تکیه‌گاهی، نمودارهای نیروی محوری/برشی/لنگری و تغییرمکان‌ها با روش‌های دستی (معین، نیرو، تغییرمکان، انرژی) و ماتریسی؛ و (۴) راستی‌آزمایی نتایج نرم‌افزارهای مهندسی با کنترل تعادل، تقارن و تحلیل دستی ساده.',
  whatEngineerDoesEn:
    'A structural analyst (1) idealizes real framing into analytical nodes, members, and boundary conditions; (2) models gravity, moving, thermal, and lateral loads; (3) computes reactions, internal force diagrams, and displacements via classical and matrix stiffness methods; and (4) independently verifies software models against equilibrium, compatibility, and hand-check benchmarks.',
  humanProblemSolvedFa:
    'بدون تحلیل سازه یا باید از روی حدس و اسراف مصالح بسیار ضخیم ساخت که اقتصادی نیست، یا خطر فروریزش سقف، واژگونی پل زیر بار کامیون، کمانش ناگهانی ستون و تخریب در زلزله جان انسان‌ها را تهدید می‌کند. تفاوت تحلیل سازه و طراحی سازه نیز دقیقاً همین‌جاست: تحلیل «نیروها و تغییرمکان‌ها» را پیدا می‌کند، و طراحی (بتن، فولاد) «ابعاد مقطع و میلگرد یا پروفیل مناسب» را برای تحمل ایمن آن‌ها انتخاب می‌کند.',
  humanProblemSolvedEn:
    'Without structural analysis, engineers either waste materials through blind over-sizing or risk structural collapse under traffic, wind, buckling, or earthquakes. Analysis determines forces and deformations, whereas structural design (RC/Steel) selects member sections and detailing to resist them safely.',
  realProjectAppsFa: [
    'ساختمان‌های چندطبقه بتنی و فولادی: بررسی مسیر انتقال بار سقف به تیر، ستون و پی و کنترل تغییرمکان جانبی در باد و زلزله.',
    'پل‌های جاده‌ای و ریلی: یافتن بحرانی‌ترین موقعیت کامیون یا قطار روی دهانه پل با خطوط تأثیر.',
    'سوله‌های صنعتی و خرپاهای دهانه بزرگ: تحلیل نیروی کششی و فشاری هر عضو خرپا و کنترل پایداری و کمانش اعضای فشاری.',
    'ساختارهای خاص و مقاوم‌سازی: ارزیابی اثر نشست پی، تغییرات دمایی، رفتار غیرخطی و مودهای ارتعاشی.',
  ],
  realProjectAppsEn: [
    'Multi-story concrete & steel frames: tracing gravity and lateral load paths and controlling inter-story drift.',
    'Highway & railway bridges: locating critical moving-truck/train positions via influence lines.',
    'Long-span trusses & industrial halls: sizing axial tension/compression members and checking buckling stability.',
    'Special & retrofit structures: assessing support settlements, thermal stresses, plastic hinges, and vibration modes.',
  ],
  everydayExamplesFa: [
    'تیر و سقف اتاق: وزن مبل و سقف اول به تیرچه‌ها، بعد به تیرهای اصلی، بعد به ستون‌ها و در نهایت به خاک زیر پی می‌رسد (مسیر انتقال بار).',
    'صندلی سه‌پایه در برابر میز چهارپایه: سه‌پایه معین استاتیکی است (با استاتیک وزن هر پایه دقیق حساب می‌شود)، ولی میز چهارپایه نامعین است و اگر یک پایه‌اش کوتاه‌تر باشد سهم نیروها به سختی پایه‌ها وابسته می‌شود.',
    'خط‌کش پلاستیکی بین دو دست: وقتی دو سر خط‌کش را محکم نگه دارید (تکیه‌گاه گیردار) وسط آن خیلی کمتر از حالتی که فقط روی دو انگشت است (تکیه‌گاه ساده) خم می‌شود.',
    'عبور خودرو از روی پل چوبی: وقتی خودرو به وسط پل می‌رسد خم شدن وسط پل بیشینه است، ولی بیشترین فشار روی پایه چپ لحظه‌ای است که خودرو دقیقاً بالای پایه چپ است (مفهوم شهودی خط تأثیر).',
  ],
  everydayExamplesEn: [
    'Room slab & framing: floor loads flow sequentially from slab joists to girders, columns, and soil footings (load path).',
    '3-legged stool vs. 4-legged table: the stool is statically determinate, while a 4-legged table has a redundant leg making loads stiffness-dependent.',
    'Clamped vs. simply supported plastic ruler: restraining end rotations (fixed supports) cuts midspan deflection dramatically.',
    'Car crossing a footbridge: midspan bending peaks when the car is at midspan, while left pier reaction peaks right over the left pier (influence line intuition).',
  ],
  foundationalTerms: [
    {
      termFa: 'تحلیل سازه (Structural Analysis)',
      termEn: 'Structural Analysis',
      defFa: 'محاسبه واکنش‌ها، نیروهای داخلی ($N, V, M$) و تغییرمکان‌های سازه تحت بارهای مشخص، برای سازه‌ای با هندسه و سختی معلوم.',
      defEn: 'Determining support reactions, internal forces ($N, V, M$), and displacements for a structure of known geometry and stiffness.',
    },
    {
      termFa: 'طراحی سازه (Structural Design)',
      termEn: 'Structural Design',
      defFa: 'انتخاب ابعاد مقطع، مصالح، میلگرد یا اتصالات بر اساس نیروهای خروجی تحلیل سازه و ضوابط آیین‌نامه‌های معتبر ایمنی.',
      defEn: 'Proportioning member cross-sections, materials, reinforcement, and connections using analysis forces and code safety provisions.',
    },
    {
      termFa: 'درجه آزادی (DOF)',
      termEn: 'Degree of Freedom (DOF)',
      defFa: 'تعداد جابه‌جایی‌ها و دوران‌های مستقل مورد نیاز برای توصیف کامل وضعیت تغییرشکل‌یافته گره‌های سازه.',
      defEn: 'Number of independent joint translations and rotations defining the deformed configuration.',
    },
    {
      termFa: 'سازه معین در برابر نامعین ($D_s$)',
      termEn: 'Determinate vs. Indeterminate ($D_s$)',
      defFa: 'اگر معادلات تعادل استاتیکی ($\\sum F=0, \\sum M=0$) برای حل تمام نیروها کافی باشد سازه معین است ($D_s=0$)؛ در غیر این صورت نامعین است ($D_s > 0$) و به سازگاری تغییرشکل نیاز داریم.',
      defEn: 'Determinate if statics alone solves all forces ($D_s=0$); indeterminate ($D_s>0$) when deformation compatibility equations are also required.',
    },
  ],
  mathPhysicsPrereqsFa: [
    'ریاضی دبیرستان: مثلثات ($\\sin, \\cos, \\tan$) برای تجزیه نیروها، حل دستگاه دو یا چند معادله خطی، و مبانی ماتریس و بردار.',
    'حساب دیفرانسیل و انتگرال پایه: مشتق و انتگرال چندجمله‌ای‌ها برای رابطه بار–برش–لنگر ($dV/dx=-w, dM/dx=V$) و انتگرال‌های کار مجازی.',
    'فیزیک مکانیک پایه: قوانین نیوتن، مفهوم نیرو، گشتاور ($M = F\\cdot d$)، تعادل ایستایی و انرژی پتانسیل کشسان.',
    'پیش‌نیاز مهندسی (دانشکده ۱): استاتیک (نمودار جسم آزاد FBD و واکنش تکیه‌گاه) و مقاومت مصالح (تنش، کرنش، $E, A, I$ و قانون هوک).',
  ],
  mathPhysicsPrereqsEn: [
    'High-school algebra & geometry: trigonometry for force resolution, simultaneous linear equations, and matrix/vector operations.',
    'Basic calculus: differentiation/integration of polynomials for load-shear-moment ODEs and virtual work integrals.',
    'Introductory mechanics: Newton equilibrium, moments, and elastic strain energy.',
    'Engineering core (Faculty 1): Statics (FBD, equilibrium) and Mechanics of Materials (Hooke law, $E, A, I$).',
  ],
  civilBranchesConnectionFa:
    'تحلیل سازه ستون فقرات مهندسی سازه است: ورودی خود را از استاتیک و مقاومت مصالح (تعادل، $E, I, A$) و مکانیک خاک (سختی و نشست تکیه‌گاه) می‌گیرد و خروجی آن یعنی نیروهای داخلی و تغییرشکل‌ها مستقیماً مبنای طراحی سازه‌های بتنی، فولادی، پل‌ها و مقاوم‌سازی لرزه‌ای قرار می‌گیرد.',
  civilBranchesConnectionEn:
    'Structural analysis bridges Statics/Mechanics of Materials (equilibrium, $E, I, A$) and Geotechnics (support stiffness/settlements) directly into Reinforced Concrete, Steel Design, Bridges, and Seismic Engineering.',
  toolsAndSoftwareFa: [
    'آزمایشگاه‌های داخلی پلتفرم: تحلیلگر قاب و خرپای دوبعدی (`Frame2D` با حل‌گر ماتریسی و مرتبه دوم $P\\text{-}\\Delta$) و آزمایشگاه تحلیل کلاسیک (شیب–افت، هاردی کراس، خط تأثیر).',
    'نرم‌افزارهای حرفه‌ای معرفی‌شده در فازهای تکمیلی: `ETABS`، `SAP2000`، `STAAD.Pro`، `Robot Structural Analysis`، `OpenSees`، `ABAQUS` و `ANSYS`.',
  ],
  toolsAndSoftwareEn: [
    'Built-in platform solvers: 2D Frame & Truss Direct Stiffness + P-Delta Analyzer and Classical Structural Lab.',
    'Industry software workflows covered in later phases: ETABS, SAP2000, STAAD.Pro, Robot, OpenSees, ABAQUS, and ANSYS.',
  ],
  lessonRoadmapFa: [
    'گام ۱ (فازهای ۱–۳): از صفر تا مبانی تحلیل، مرور پیش‌نیازها و جبر خطی/دیفرانسیل پایه.',
    'گام ۲ (فازهای ۴–۶): تحلیل سازه‌های معین (تیر، قاب، خرپا، قوس)، روش‌های کلاسیک نامعین (نیرو، شیب–افت، هاردی کراس) و روش‌های انرژی.',
    'گام ۳ (فازهای ۷–۹): تحلیل ماتریسی و سختی مستقیم، خطوط تأثیر و بارهای متحرک، سازه‌های خاص، پایداری/کمانش و تحلیل غیرخطی.',
    'گام ۴ (فازهای ۱۰–۱۳): دینامیک سازه‌ها و تحلیل لرزه‌ای، روش اجزای محدود (FEM)، گردش کار نرم‌افزارها، آزمایشگاه‌ها و پروژه‌های جامع.',
  ],
  lessonRoadmapEn: [
    'Stage 1 (Phases 1–3): From-zero orientation, structural language, and math/mechanics prerequisites.',
    'Stage 2 (Phases 4–6): Determinate systems, classical indeterminate methods, and energy/virtual work theorems.',
    'Stage 3 (Phases 7–9): Matrix Direct Stiffness, moving loads & influence lines, special structures, buckling & nonlinear behavior.',
    'Stage 4 (Phases 10–13): Structural dynamics & seismic analysis, FEM basics, software verification workflows, virtual labs, and capstones.',
  ],
  readinessQuestions: [
    {
      id: 'f2_ready_1',
      qFa: 'تفاوت اصلی «تحلیل سازه» با «طراحی سازه» چیست؟',
      qEn: 'What is the fundamental distinction between Structural Analysis and Structural Design?',
      optionsFa: [
        'تحلیل فقط برای فولاد است و طراحی فقط برای بتن',
        'تحلیل نیروها و تغییرمکان‌های یک سازه معلوم را می‌یابد؛ طراحی ابعاد مقطع و مصالح ایمن را انتخاب می‌کند',
        'هر دو دقیقاً یک کار هستند و نام متفاوت دارند',
      ],
      optionsEn: [
        'Analysis is for steel only while design is for concrete',
        'Analysis computes forces and deformations of a defined system; design proportions safe sections and materials',
        'They are identical tasks with two names',
      ],
      correctIndex: 1,
      explanationFa: 'در تحلیل، هندسه، سختی و بار معلوم‌اند و نیرو/تغییرشکل مجهول است؛ در طراحی بر اساس آن نیروها مقطع و جزئیات آیین‌نامه‌ای انتخاب می‌شود.',
      explanationEn: 'Analysis solves responses for known stiffness and loads; design proportions safe members under those forces.',
    },
    {
      id: 'f2_ready_2',
      qFa: 'اگر در یک مسئله دوبعدی تعداد واکنش‌های تکیه‌گاهی برابر ۴ باشد و مفصل داخلی نداشته باشیم، چرا صرفاً با ۳ معادله تعادل استاتیک حل نمی‌شود؟',
      qEn: 'If a 2D structure has 4 support reactions and no internal hinges, why are the 3 planar equilibrium equations insufficient?',
      optionsFa: [
        'چون تعداد مجهولات (۴) از تعداد معادلات مستقل (۳) بیشتر است و یک معادله سازگاری تغییرشکل لازم است',
        'چون قانون نیوتن در ساختمان‌ها برقرار نیست',
        'چون واحد نیروها باید به میلی‌متر تبدیل شود',
      ],
      optionsEn: [
        'Because unknowns (4) exceed independent equilibrium equations (3), requiring one compatibility condition',
        'Because Newton’s laws fail in buildings',
        'Because units must be converted to millimeters first',
      ],
      correctIndex: 0,
      explanationFa: 'این سازه با درجه نامعینی $D_s = 4 - 3 = 1$ نامعین استاتیکی است و برای حل آن به شرط سازگاری تغییرشکل نیاز داریم.',
      explanationEn: 'This is statically indeterminate to degree Ds = 4 - 3 = 1 and requires deformation compatibility.',
    },
    {
      id: 'f2_ready_3',
      qFa: 'چرا قبل از رسم نمودار برش و لنگر تیر، ابتدا باید «نمودار جسم آزاد (FBD)» رسم کنیم؟',
      qEn: 'Why must a Free-Body Diagram (FBD) be drawn before computing reactions or shear/moment diagrams?',
      optionsFa: [
        'برای زیبایی نقشه و گرفتن نمره خطاطی',
        'برای اینکه سازه را از محیط جدا کنیم و تمام نیروهای فعال و واکنش‌های تکیه‌گاهی را بدون جا انداختن ببینیم',
        'برای حذف تمام نیروهای افقی از مسئله',
      ],
      optionsEn: [
        'Purely for aesthetic appearance',
        'To isolate the body and expose every applied load and support reaction explicitly without omissions',
        'To eliminate horizontal forces automatically',
      ],
      correctIndex: 1,
      explanationFa: 'نمودار جسم آزاد از فراموش شدن واکنش‌های تکیه‌گاهی یا نیروهای داخلی برش‌خورده جلوگیری می‌کند و پایه نوشتن معادلات تعادل است.',
      explanationEn: 'An FBD prevents missing hidden reaction components and directly anchors equilibrium equations.',
    },
  ],
};

export const FAC02_PREREQ_REFRESHERS: Fac02PrereqRefresher[] = [
  {
    id: 'pre_vectors_fbd',
    num: 'P1',
    titleFa: 'مرور جبرانی ۱: بردارها، گشتاور و نمودار جسم آزاد (FBD)',
    titleEn: 'Remedial 1: Vectors, Moments & Free-Body Diagrams',
    highSchoolSourceFa: 'فیزیک دهم و دوازدهم + استاتیک مقدماتی (دانشکده ۱)',
    highSchoolSourceEn: 'High-School Physics + Introductory Statics (Faculty 1)',
    whyNeededFa: 'هر تحلیل سازه با تجزیه نیروهای مایل، گرفتن لنگر حول تکیه‌گاه و کشیدن FBD بدون خطا شروع می‌شود.',
    whyNeededEn: 'Every structural analysis starts by resolving inclined forces, taking moments, and isolating clean FBDs.',
    conceptsFa: [
      'تجزیه نیروی $F$ با زاویه $\\theta$: $F_x = F\\cos\\theta$ و $F_y = F\\sin\\theta$.',
      'گشتاور نیرو حول نقطه $O$: حاصل‌ضرب مقدار نیرو در فاصله عمودی ($M_O = F \\cdot d_\\perp$) با قرارداد علامت مشخص (پادساعتگرد مثبت).',
      'واکنش تکیه‌گاه‌ها در 2D: غلتک (۱ واکنش عمود بر سطح)، مفصل (۲ واکنش $R_x, R_y$)، گیردار (۳ واکنش $R_x, R_y, M$).',
    ],
    conceptsEn: [
      'Force components: $F_x = F\\cos\\theta$, $F_y = F\\sin\\theta$.',
      'Moment about point $O$: $M_O = F\\cdot d_\\perp$ with consistent CCW(+) sign convention.',
      '2D supports: roller (1 unknown), pin (2 unknowns), fixed (3 unknowns including moment).',
    ],
    keyFormulaLatex: '\\sum F_x = 0,\\qquad \\sum F_y = 0,\\qquad \\sum M_O = 0',
    formulaMeaningFa: 'سه معادله مستقل تعادل ایستایی جسم صلب در صفحه دوبعدی.',
    formulaMeaningEn: 'Three independent planar rigid-body static equilibrium equations.',
    miniExampleFa: 'نیروی مایل $P=50\\;\\text{kN}$ با زاویه $\\theta=36.87^\\circ$ ($\\cos=0.8, \\sin=0.6$) در فاصله $4\\;\\text{m}$ عمل می‌کند:',
    miniExampleEn: 'An inclined force $P=50\\;\\text{kN}$ at $\\theta=36.87^\\circ$ ($\\cos=0.8, \\sin=0.6$) acts 4 m away:',
    miniExampleLatex: 'P_x=40\\;\\text{kN},\\quad P_y=30\\;\\text{kN} \\implies M_O = 30\\times 4 = 120\\;\\text{kN}\\cdot\\text{m}',
    relatedFac01Asset: 'f1_calc_statics',
  },
  {
    id: 'pre_mech_materials',
    num: 'P2',
    titleFa: 'مرور جبرانی ۲: تنش، کرنش، قانون هوک و سختی‌ها ($EA, EI, GJ$)',
    titleEn: 'Remedial 2: Stress, Strain, Hooke’s Law & Stiffnesses (EA, EI, GJ)',
    highSchoolSourceFa: 'فیزیک خواص کشسانی مواد + مقاومت مصالح (فصول ۱ تا ۸ دانشکده ۱)',
    highSchoolSourceEn: 'Elasticity Physics + Mechanics of Materials (Fac01 Ch. 1–8)',
    whyNeededFa: 'در سازه‌های نامعین و محاسبه خیز، میزان تغییرشکل اعضا مستقیماً به سختی محوری ($EA$) و سختی خمشی ($EI$) وابسته است.',
    whyNeededEn: 'Indeterminate load sharing and deflections depend directly on axial ($EA$) and flexural ($EI$) rigidities.',
    conceptsFa: [
      'قانون هوک تک‌محوری: $\\sigma = E\\varepsilon$ که در آن $E$ مدول الاستیسیته (برای فولاد $\\approx 200\\;\\text{GPa}$) است.',
      'سختی محوری $EA/L$ مقاومت عضو در برابر کشش/فشار؛ سختی خمشی $EI$ مقاومت تیر در برابر خمش.',
      'کنترل واحدهای مهندسی: تبدیل $\\text{GPa}, \\text{cm}^4, \\text{mm}$ به یک سیستم واحد سازگار (معمولاً $\\text{kN}, \\text{m}$).',
    ],
    conceptsEn: [
      'Hooke’s law: $\\sigma = E\\varepsilon$ ($E \\approx 200\\;\\text{GPa}$ for structural steel).',
      'Axial stiffness $EA/L$ resists extension; flexural rigidity $EI$ governs bending curvature.',
      'Dimensional consistency check across $\\text{kN}, \\text{m}, \\text{MPa}, \\text{cm}^4$.',
    ],
    keyFormulaLatex: '\\delta = \\frac{NL}{EA},\\qquad \\kappa = \\frac{1}{\\rho} = \\frac{M}{EI}',
    formulaMeaningFa: 'تغییرطول محوری عضو خرپا و انحنای خمشی تیر بر اساس بار و سختی مقطع.',
    formulaMeaningEn: 'Axial elongation of a bar and bending curvature of an Euler–Bernoulli beam.',
    miniExampleFa: 'اگر $E=200\\;\\text{GPa}=2\\times 10^8\\;\\text{kN/m}^2$ و $I=8000\\;\\text{cm}^4=8\\times 10^{-5}\\;\\text{m}^4$ باشد:',
    miniExampleEn: 'For $E=200\\;\\text{GPa}$ and $I=8000\\;\\text{cm}^4=8\\times 10^{-5}\\;\\text{m}^4$:',
    miniExampleLatex: 'EI = (2\\times 10^8)(8\\times 10^{-5}) = 16000\\;\\text{kN}\\cdot\\text{m}^2 = 16\\;\\text{MN}\\cdot\\text{m}^2',
    relatedFac01Asset: 'f1_ch03',
  },
  {
    id: 'pre_calculus_beams',
    num: 'P3',
    titleFa: 'مرور جبرانی ۳: مشتق، انتگرال و معادلات دیفرانسیل تیر',
    titleEn: 'Remedial 3: Calculus & Beam Differential Equations',
    highSchoolSourceFa: 'ریاضی یازدهم و دوازدهم (مشتق، انتگرال معین و نمودار تابع)',
    highSchoolSourceEn: 'High-School Calculus (Derivatives, Definite Integrals, Area Under Curves)',
    whyNeededFa: 'رابطه میان بار گسترده $w(x)$، برش $V(x)$، لنگر $M(x)$، شیب $\\theta(x)$ و خیز $y(x)$ یک زنجیره مشتق/انتگرال متوالی است.',
    whyNeededEn: 'Distributed load $w(x)$, shear $V(x)$, moment $M(x)$, slope $\\theta(x)$, and deflection $y(x)$ form an integral/derivative chain.',
    conceptsFa: [
      'شیب نمودار برش برابر منفی بار گسترده است و مساحت زیر نمودار برش برابر تغییر لنگر خمشی است.',
      'انتگرال معین حاصل‌ضرب دو تابع خطی مثلثی/ذوزنقه‌ای زیربنای روش کار مجازی (انتگرال $\\int m M/EI\\,dx$) است.',
      'معادله دیفرانسیل خط کشسان: $EI\\,y\'\'(x) = M(x)$ با دو شرط مرزی برای یافتن ثابت‌های انتگرال‌گیری.',
    ],
    conceptsEn: [
      '$dV/dx = -w(x)$ and $dM/dx = V(x)$ connect diagram slopes to areas.',
      'Definite integration of $m(x)M(x)/EI$ underpins Unit-Load virtual work.',
      'Euler–Bernoulli beam ODE: $EI\\,y\'\'(x) = M(x)$ solved via boundary conditions.',
    ],
    keyFormulaLatex: '\\frac{dV}{dx}=-w(x),\\quad \\frac{dM}{dx}=V(x),\\quad EI\\frac{d^2y}{dx^2}=M(x)',
    formulaMeaningFa: 'زنجیره بنیادی معادلات دیفرانسیل تعادل و تغییرشکل تیرها.',
    formulaMeaningEn: 'Fundamental load–shear–moment–deflection differential chain.',
    miniExampleFa: 'برای بار یکنواخت $w_0$، برش تابع خطی و لنگر تابع سهمی درجه ۲ است و خیز از درجه ۴:',
    miniExampleEn: 'For uniform load $w_0$, shear is linear ($x^1$), moment quadratic ($x^2$), and deflection quartic ($x^4$):',
    miniExampleLatex: '\\int_0^L x^2\\,dx = \\frac{L^3}{3}',
    relatedFac01Asset: 'f1_ch10',
  },
  {
    id: 'pre_matrices_linear',
    num: 'P4',
    titleFa: 'مرور جبرانی ۴: ماتریس‌ها، دستگاه معادلات خطی و خطای عددی',
    titleEn: 'Remedial 4: Matrices, Linear Systems & Numerical Conditioning',
    highSchoolSourceFa: 'ریاضی و هندسه دبیرستان (ماتریس، دترمینان، دستگاه $n$ معادله و $n$ مجهول)',
    highSchoolSourceEn: 'Linear Algebra Basics (Matrix Multiplication, Transpose, Linear Solvers)',
    whyNeededFa: 'تحلیل چندمجهولی در روش نیرو ($[F]\\{X\\}=-\\{\\Delta_0\\}$)، روش سختی ($[K]\\{d\\}=\\{F\\}$) و دینامیک مستقیماً با عملیات ماتریسی انجام می‌شود.',
    whyNeededEn: 'Multi-DOF flexibility, Direct Stiffness ($[K]\\{d\\}=\\{F\\}$), FEM, and modal eigenvalues rely directly on matrix algebra.',
    conceptsFa: [
      'ضرب ماتریس در بردار، ترانهاده $[T]^T$ (برای تبدیل مختصات عضو مایل) و شرط تقارن ماتریس سختی ($K_{ij} = K_{ji}$).',
      'حل دستگاه خطی با حذف گوسی/تجزیه چولسکی به‌جای محاسبه صریح معکوس ماتریس در سازه‌های بزرگ.',
      'تشخیص ماتریس تکین ($\\det[K]=0 \\Rightarrow$ ناپایداری یا قید ناکافی) و مسائل بدشرط (اختلاف شدید سختی اعضا).',
    ],
    conceptsEn: [
      'Matrix-vector products, transpose $[T]^T$ for coordinate rotation, and Maxwell–Betti symmetry ($K_{ij}=K_{ji}$).',
      'Solving linear systems cleanly and recognizing singular matrices ($\\det[K]=0$ = instability).',
      'Numerical conditioning and rounding control when stiff and flexible elements coexist.',
    ],
    keyFormulaLatex: '\\mathbf{K}\\,\\mathbf{d} = \\mathbf{F},\\qquad \\det(\\mathbf{K}) = 0 \\iff \\text{Instability / Mechanism}',
    formulaMeaningFa: 'دستگاه تعادل خطی و معیار جبری تشخیص ناپایداری یا فقدان تکیه‌گاه کافی.',
    formulaMeaningEn: 'Global linear equilibrium system and singularity test for instability.',
    miniExampleFa: 'حل یک دستگاه ۲×۲ متقارن سختی دو فنر سری:',
    miniExampleEn: 'Solving a coupled 2×2 spring stiffness equilibrium system:',
    miniExampleLatex: '\\begin{bmatrix} 30 & -10 \\\\ -10 & 20 \\end{bmatrix}\\begin{bmatrix} d_1 \\\\ d_2 \\end{bmatrix}=\\begin{bmatrix} 100 \\\\ 0 \\end{bmatrix} \\implies d_1=4,\\; d_2=2',
  },
];

/**
 * 15 Groups (A..O = Sections 5.الف .. 5.س) covering ALL 171 Prompt Topics without omissions.
 */
export const FAC02_CURRICULUM_MODULES: Fac02RoadmapModule[] = [
  // Group A (Topics 1–10)
  {
    order: 1,
    groupId: 'A',
    groupLabelFa: 'الف) مبانی و زبان تحلیل سازه',
    groupLabelEn: 'A) Fundamentals & Language of Structural Analysis',
    code: 'SA-101',
    titleFa: 'مقدمه‌ای بر تحلیل سازه، مسیر انتقال بار، تکیه‌گاه‌ها و بارگذاری',
    titleEn: 'Introduction to Structural Analysis, Load Paths, Supports & Loads',
    coveredTopicNumbers: [1, 2, 3, 4, 5, 6, 10],
    targetPhase: 3,
    status: 'existing_core',
    prereqModuleCodes: [],
    remedialRefresherIds: ['pre_vectors_fbd'],
    learningObjectivesFa: [
      'تمایز شفاف میان تحلیل سازه، طراحی سازه، استاتیک، مقاومت مصالح و دینامیک',
      'رسم مسیر انتقال بار ثقلی و جانبی از عرشه/سقف به تیر، ستون، دیوار برشی و پی',
      'مدل‌سازی دقیق انواع تکیه‌گاه‌ها، اتصالات مفصلی/صلب، قرارداد علامت و بارهای مرده/زنده/حرارتی/متحرک',
    ],
    learningObjectivesEn: [
      'Distinguish structural analysis from structural design, statics, mechanics of materials, and dynamics',
      'Trace gravity and lateral load paths from slabs to beams, columns, bracing, and foundations',
      'Idealize supports, releases, sign conventions, and dead/live/thermal/moving load types',
    ],
    visualTargetsFa: [
      'شماتیک انتقال بار در ساختمان واقعی، پل و خرپا با برچسب‌های فارسی/انگلیسی',
      'جدول تصویری تکیه‌گاه‌های واقعی در برابر مدل تحلیلی و بردارهای واکنش',
    ],
    visualTargetsEn: [
      'Real-building, bridge, and truss load-path diagrams with bilingual callouts',
      'Visual support-idealization table linking field bearings to analytical reaction vectors',
    ],
    interactiveTargetsFa: [
      'فعالیت انتخاب نوع تکیه‌گاه و مشاهده فوری واکنش‌های مجهول و درجات آزادی آزاد',
    ],
    interactiveTargetsEn: [
      'Interactive support selector updating reaction unknowns and active DOFs live',
    ],
    existingLessonIds: ['f2_intro_foundations'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 2,
    groupId: 'A',
    groupLabelFa: 'الف) مبانی و زبان تحلیل سازه',
    groupLabelEn: 'A) Fundamentals & Language of Structural Analysis',
    code: 'SA-201',
    titleFa: 'درجات آزادی، پایداری هندسی و سازه‌های معین و نامعین استاتیکی',
    titleEn: 'Degrees of Freedom, Geometric Stability & Static Indeterminacy',
    coveredTopicNumbers: [7, 8, 9],
    targetPhase: 3,
    status: 'existing_core',
    prereqModuleCodes: ['SA-101'],
    remedialRefresherIds: ['pre_vectors_fbd'],
    learningObjectivesFa: [
      'شمارش دقیق درجات نامعینی استاتیکی ($D_s$) و سینماتیکی ($D_k$) برای تیر، خرپا و قاب',
      'تشخیص مکانیسم و ناپایداری هندسی (واکنش‌های موازی یا هم‌رس) حتی با $r \\ge 3$',
    ],
    learningObjectivesEn: [
      'Compute static ($D_s$) and kinematic ($D_k$) indeterminacy for beams, trusses, and frames',
      'Detect geometric instability (parallel or concurrent reactions) even when $r \\ge 3$',
    ],
    visualTargetsFa: [
      'نمودار مقایسه‌ای تیر معین، قاب نامعین $D_s=3$ و مکانیسم غلتک‌های موازی',
    ],
    visualTargetsEn: [
      'Side-by-side comparison of determinate beam, $D_s=3$ frame, and parallel-roller mechanism',
    ],
    interactiveTargetsFa: [
      'تمرین مرحله‌به‌مرحله محاسبه $D_s, D_k$ با تشخیص خطای رایج مفصل داخلی ($c=n-1$)',
    ],
    interactiveTargetsEn: [
      'Step-checked $D_s, D_k$ classifier catching multi-member internal hinge counting errors',
    ],
    existingLessonIds: ['f2_det_indet'],
    linkedCalcId: 'frame_2d',
  },

  // Group B (Topics 11–20)
  {
    order: 3,
    groupId: 'B',
    groupLabelFa: 'ب) مرور پیش‌نیازها (جبرانی یکپارچه)',
    groupLabelEn: 'B) Integrated Prerequisite Review',
    code: 'SA-102',
    titleFa: 'پیش‌نیازهای ریاضی، مکانیک، دیفرانسیل، جبر ماتریسی و کنترل ابعادی',
    titleEn: 'Calculus, Rigid-Body Statics, Hooke’s Law, Linear Algebra & Units Bridge',
    coveredTopicNumbers: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    targetPhase: 3,
    status: 'existing_core',
    prereqModuleCodes: [],
    remedialRefresherIds: ['pre_vectors_fbd', 'pre_mech_materials', 'pre_calculus_beams', 'pre_matrices_linear'],
    learningObjectivesFa: [
      'حل بدون خطای تعادل ذره/جسم صلب، گشتاور، FBD و قانون هوک پیش از ورود به تحلیل',
      'تبدیل دقیق واحدهای SI، محاسبه انتگرال‌های تیر و کنترل خطاهای گرد کردن و بدشرطی عددی',
    ],
    learningObjectivesEn: [
      'Master FBD isolation, equilibrium, Hooke’s law, and load-shear-moment calculus before structural methods',
      'Perform dimensional consistency checks, linear system checks, and rounding error bounds',
    ],
    visualTargetsFa: [
      'توالی گام‌به‌گام تبدیل بار، FBD، برش و لنگر + شماتیک ماتریس سختی و خطاهای گرد کردن',
    ],
    visualTargetsEn: [
      'Step-by-step load-FBD-V-M visual chain and unit conversion reference cards',
    ],
    interactiveTargetsFa: [
      'آزمون تشخیصی ۱۰ سواله پیش‌نیاز با هدایت خودکار به درس جبرانی P1..P4 بدون سرزنش',
    ],
    interactiveTargetsEn: [
      'Diagnostic readiness gate routing missed concepts directly to remedial cards P1–P4',
    ],
    existingLessonIds: ['f2_prereq_review'],
  },

  // Group C (Topics 21–30)
  {
    order: 4,
    groupId: 'C',
    groupLabelFa: 'ج) تحلیل سازه‌های معین',
    groupLabelEn: 'C) Determinate Structural Analysis',
    code: 'SA-210',
    titleFa: 'تیرها و قاب‌های معین، نمودارهای N-V-M، قوس سه‌مفصلی و شکل تغییرشکل‌یافته',
    titleEn: 'Determinate Beams, Frames, Compound Structures, 3-Hinged Arches & Elastic Curves',
    coveredTopicNumbers: [21, 22, 26, 27, 28, 29, 30],
    targetPhase: 4,
    status: 'existing_core',
    prereqModuleCodes: ['SA-101', 'SA-102', 'SA-201'],
    remedialRefresherIds: ['pre_vectors_fbd', 'pre_calculus_beams'],
    learningObjectivesFa: [
      'رسم دقیق نمودارهای نیروی محوری ($N$)، برش ($V$) و لنگر ($M$) در تیر گربر، قاب معین و قوس سه‌مفصلی',
      'ترسیم کیفی و محاسباتی شکل تغییرشکل‌یافته سازگار با نقاط عطف و شرایط مرزی تکیه‌گاه‌ها',
      'کنترل مستقل پاسخ‌ها با تعادل بخش‌به-بخش و رابطه مشتق/انتگرال نمودارها',
    ],
    learningObjectivesEn: [
      'Construct exact N, V, and M diagrams for Gerber beams, determinate frames, and 3-hinged arches',
      'Sketch qualitatively accurate deflected shapes honoring inflection points and boundary conditions',
    ],
    visualTargetsFa: [
      'نمودارهای محاسبه‌شده واقعی FBD + AFD/SFD/BMD + خط تغییرشکل‌یافته کنار هم',
    ],
    visualTargetsEn: [
      'Computed multi-panel FBD, AFD/SFD/BMD, and deflected shape overlays',
    ],
    interactiveTargetsFa: [
      'تکمیل گام‌به‌گام نمودار برش و لنگر توسط دانشجو + آزمایشگر تغییر محل بار و مشاهده واکنش‌ها',
    ],
    interactiveTargetsEn: [
      'Interactive step-by-step SFD/BMD builder and live load-position explorer',
    ],
    existingLessonIds: ['f2_det_beams_nvm', 'f2_frame_analysis'],
    linkedCalcId: 'beam_reactions',
  },
  {
    order: 5,
    groupId: 'C',
    groupLabelFa: 'ج) تحلیل سازه‌های معین',
    groupLabelEn: 'C) Determinate Structural Analysis',
    code: 'SA-211',
    titleFa: 'خرپاهای معین: روش گره‌ها، روش مقاطع، اعضای صفر و خرپاهای مرکب',
    titleEn: 'Determinate Trusses: Method of Joints, Method of Sections & Zero-Force Members',
    coveredTopicNumbers: [23, 24, 25, 26, 30],
    targetPhase: 4,
    status: 'existing_core',
    prereqModuleCodes: ['SA-201', 'SA-102'],
    remedialRefresherIds: ['pre_vectors_fbd'],
    learningObjectivesFa: [
      'تشخیص فوری اعضای صفر (Zero-Force Members) پیش از شروع حل عددی',
      'حل نیروی تک‌تک اعضا با روش گره‌ها و استخراج سریع نیروی یک عضو خاص با روش مقاطع (مقطع ریتر)',
    ],
    learningObjectivesEn: [
      'Identify zero-force members by inspection before numerical analysis',
      'Solve all member axial forces via Method of Joints and target members cleanly via Method of Sections',
    ],
    visualTargetsFa: [
      'شماتیک برش گره، صفحه مقطع ریتر و نمایش کشش (آبی) در برابر فشار (قرمز) همراه با برچسب متنی',
    ],
    visualTargetsEn: [
      'Joint isolation and Ritter section cut schematics with accessible tension/compression callouts',
    ],
    interactiveTargetsFa: [
      'کلیک روی عضو خرپا برای مشاهده FBD گره/مقطع و نیروی محوری + تشخیص کشش یا فشار',
    ],
    interactiveTargetsEn: [
      'Clickable truss member inspector showing FBD isolation and axial tension/compression check',
    ],
    existingLessonIds: ['f2_truss_analysis'],
    linkedCalcId: 'frame_2d',
  },

  // Group D (Topics 31–42)
  {
    order: 6,
    groupId: 'D',
    groupLabelFa: 'د) سازه‌های نامعین و روش‌های کلاسیک',
    groupLabelEn: 'D) Indeterminate Structures & Classical Methods',
    code: 'SA-202',
    titleFa: 'روش نیرو (انعطاف‌پذیری): سازه پایه، مجهولات اضافی، نشست و تغییرات دما',
    titleEn: 'Force Method (Flexibility): Primary Structure, Redundants, Settlement & Thermal Loads',
    coveredTopicNumbers: [31, 32, 33, 39, 40, 41, 42],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['SA-201', 'SA-210', 'SA-211'],
    remedialRefresherIds: ['pre_calculus_beams', 'pre_mech_materials'],
    learningObjectivesFa: [
      'آزادسازی قیدهای اضافی بدون ناپایدار کردن سازه پایه ($D_s$ قید)',
      'تشکیل معادلات سازگاری $[F]\\{X\\}+\\{\\Delta_0\\}=\\{\\Delta_s\\}$ شامل نشست، تغییر دما ($\\alpha\\Delta T$) و خطای ساخت',
    ],
    learningObjectivesEn: [
      'Release Ds redundants safely without rendering the primary structure unstable',
      'Formulate compatibility equations including settlements, temperature gradients, and fabrication errors',
    ],
    visualTargetsFa: [
      'تصویر برهم‌نهی تغییرشکل‌های سازه پایه ($\\Delta_{10}$) با بار واحد ($f_{11}$)',
    ],
    visualTargetsEn: [
      'Superposition diagram pairing primary displacement $\\Delta_{10}$ with unit flexibility $f_{11}$',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه روش نیرو (Ds=1 با نشست و دما + Ds=2 با ماتریس [F]) + ۳ مثال سطح‌بندی‌شده و تمرین چندمرحله‌ای',
    ],
    interactiveTargetsEn: [
      'Force Method Virtual Lab (Ds=1 w/ settlement & thermal + Ds=2 [F] matrix), 3 leveled examples & step tutor',
    ],
    existingLessonIds: ['f2_force_method'],
    linkedCalcId: 'frame_2d',
  },
  {
    order: 7,
    groupId: 'D',
    groupLabelFa: 'د) سازه‌های نامعین و روش‌های کلاسیک',
    groupLabelEn: 'D) Indeterminate Structures & Classical Methods',
    code: 'SA-203..205',
    titleFa: 'روش تغییرمکان: شیب-افت (با و بدون تغییرمکان جانبی)، هاردی کراس و مقایسه روش‌ها',
    titleEn: 'Displacement Method, Slope-Deflection (Sway/Non-Sway), Hardy Cross & Method Comparison',
    coveredTopicNumbers: [34, 35, 36, 37, 38, 39, 40, 42],
    targetPhase: 5,
    status: 'existing_core',
    prereqModuleCodes: ['SA-202'],
    remedialRefresherIds: ['pre_matrices_linear', 'pre_mech_materials'],
    learningObjectivesFa: [
      'تحلیل تیرهای پیوسته و قاب‌های با تغییرمکان جانبی ($Sway$) و نشست با معادلات شیب–افت',
      'اجرای کامل جدول تکراری توزیع لنگر هاردی کراس همراه با اصلاح سختی ۳/۴ انتهای مفصلی و مقایسه با شیب–افت',
    ],
    learningObjectivesEn: [
      'Analyze continuous beams and sway/non-sway frames using Slope-Deflection equations',
      'Execute Hardy Cross tables cleanly and cross-verify against Slope-Deflection and Force Method',
    ],
    visualTargetsFa: [
      'نمودار تغییرشکل با نشست تکیه‌گاه، دیاگرام ضرایب توزیع و نمودار مقایسه دو روش روی یک تیر/قاب مشترک',
    ],
    visualTargetsEn: [
      'Deformed chord settlement diagrams, distribution factor boxes, and side-by-side method comparison plots',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه قاب ۳ درجه آزادی (اثر Ib/Ic و نشست) + جدول تعاملی هاردی کراس با کنترل شیب–افت + ابزار ۱۸',
    ],
    interactiveTargetsEn: [
      '3-DOF sway frame lab (Ib/Ic & settlement) + interactive Hardy Cross table vs. exact Slope-Deflection + Tool 18',
    ],
    existingLessonIds: ['f2_disp_method', 'f2_slope_deflection', 'f2_moment_dist'],
    linkedCalcId: 'structural_lab',
    linkedStructuralMode: 'slope_deflection',
  },

  // Group E (Topics 43–52)
  {
    order: 8,
    groupId: 'E',
    groupLabelFa: 'هـ) روش‌های انرژی و قضایای کلاسیک',
    groupLabelEn: 'E) Energy Methods & Classical Theorems',
    code: 'SA-220',
    titleFa: 'انرژی کرنشی، کار مجازی، بار واحد، کاستیلیانو، ماکسول-بتی و کمینه انرژی پتانسیل',
    titleEn: 'Strain Energy, Virtual Work, Unit Load, Castigliano, Maxwell–Betti & Minimum Potential Energy',
    coveredTopicNumbers: [43, 44, 45, 46, 47, 48, 49, 50, 51, 52],
    targetPhase: 6,
    status: 'existing_core',
    prereqModuleCodes: ['SA-210', 'SA-211', 'SA-202'],
    remedialRefresherIds: ['pre_calculus_beams', 'pre_mech_materials'],
    learningObjectivesFa: [
      'محاسبه تغییرمکان و دوران تیر، خرپا و قاب با روش بار واحد ($\\int m M/EI\\,dx + \\sum n N L/EA$)',
      'کاربرد قضایای کاستیلیانو، تقارن ماکسول–بتی و اصل کمینه انرژی پتانسیل کل ($\\delta\\Pi = 0$) در سازه‌های نامعین',
    ],
    learningObjectivesEn: [
      'Compute beam, truss, and frame deflections/rotations via the Unit-Load Virtual Work theorem',
      'Apply Castigliano’s 2nd theorem, Maxwell–Betti reciprocity, and stationary potential energy to indeterminate systems',
    ],
    visualTargetsFa: [
      'شماتیک بار واقعی در کنار سیستم مجازی $P_v=1$، منحنی کمینه $\\Pi(v)$ و نمودار انتگرال‌گیری حجم-سطح ($\\int m M$)',
    ],
    visualTargetsEn: [
      'Paired real-load vs. unit-virtual-load diagrams, $\\Pi(v)$ potential curve, and real-time moment product plots',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۸ (بار واحد تیر/قاب + ماکسول–بتی، خرپای معین/کمترین کار و منحنی Π(v)) + ۳ مثال سطح‌بندی‌شده',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #8 (Beam/Frame Unit Load + Maxwell–Betti, Truss Least Work, and Π(v) Potential Explorer) + 3 tiered examples',
    ],
    existingLessonIds: ['f2_energy_methods'],
    linkedCalcId: 'structural_lab',
  },

  // Group F (Topics 53–68)
  {
    order: 9,
    groupId: 'F',
    groupLabelFa: 'و) تحلیل ماتریسی سازه‌ها',
    groupLabelEn: 'F) Matrix Structural Analysis',
    code: 'SA-301',
    titleFa: 'روش سختی مستقیم (DSM): ماتریس عضو، تبدیل مختصات، مونتاژ [K]، قیود و کنترل عددی',
    titleEn: 'Direct Stiffness Method (DSM): Local/Global Matrices, Assembly, BCs & Conditioning',
    coveredTopicNumbers: [53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68],
    targetPhase: 7,
    status: 'existing_core',
    prereqModuleCodes: ['SA-203..205', 'SA-220'],
    remedialRefresherIds: ['pre_matrices_linear'],
    learningObjectivesFa: [
      'تشکیل صریح ماتریس سختی محلی عضو خرپا ($4\\times 4$) و قاب/تیر ($6\\times 6$) و تبدیل به مختصات کلی با $[T]^T[k\'][T]$',
      'مونتاژ گام‌به‌گام ماتریس سختی کل $[K]$، اعمال شرایط مرزی و فنرها، حل $\\{d\\}$ و بازیافت نیروها و واکنش‌ها',
      'کنترل تقارن، تعادل و انرژی و تشخیص مسائل بدشرط عددی ($\\kappa([K])$ بالا)',
    ],
    learningObjectivesEn: [
      'Derive truss ($4\\times 4$) and frame ($6\\times 6$) local matrices and transform via $[T]^T[k\'][T]$',
      'Assemble global $[K]$, enforce boundary conditions/elastic springs, solve nodal DOFs, and recover element forces',
      'Verify equilibrium, symmetry, strain-energy balance, and recognize ill-conditioned stiffness ratios',
    ],
    visualTargetsFa: [
      'نمایش رنگی-برچسب‌دار نقشه نگاشت درجات آزادی محلی به ماتریس کل $[K]$ و تبدیل بردار مختصات + منحنی افت دقت $\\kappa([K])$',
    ],
    visualTargetsEn: [
      'Labeled DOF-mapping visual highlighting local-to-global stiffness assembly and $\\kappa([K])$ conditioning loss curves',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۱۰ (تبدیل $[T]^T[k\'][T]$، مونتاژ Scatter-Add و حل $[K_{ff}]$ هم‌خوان با `frame2d_engine`، و تحلیل چولسکی $LDL^T$/بدشرطی)',
    ],
    interactiveTargetsEn: [
      'Virtual Lab #10 (Element Transform $[T]^T[k\'][T]$, Scatter-Add Assembly & Solve verified vs. `frame2d_engine`, and Cholesky $LDL^T$/Conditioning)',
    ],
    existingLessonIds: ['f2_matrix', 'f2_stiffness', 'f2_3d_structures'],
    linkedCalcId: 'frame_2d',
  },

  // Group G (Topics 69–77)
  {
    order: 10,
    groupId: 'G',
    groupLabelFa: 'ز) سازه‌های خاص و سیستم‌های سه‌بعدی',
    groupLabelEn: 'G) Special Structures & 3D Systems',
    code: 'SA-302',
    titleFa: 'خرپا و قاب فضایی، شبکه، قوس، کابل، پل، ساختمان بلند و سوله صنعتی',
    titleEn: 'Space Trusses/Frames, Grids, Arches, Cables, Bridges, Tall Lateral Systems & Portals',
    coveredTopicNumbers: [69, 70, 71, 72, 73, 74, 75, 76, 77],
    targetPhase: 8,
    status: 'existing_core',
    prereqModuleCodes: ['SA-211', 'SA-301'],
    remedialRefresherIds: ['pre_vectors_fbd', 'pre_matrices_linear'],
    learningObjectivesFa: [
      'تحلیل خرپای فضایی ($l,m,n$) و قاب فضایی $12\\times 12$ همراه با پیچش سن‌ونان و خمش دومحوره',
      'شناخت رفتار تحلیلی کابل‌های سهموی/زنجیری، قوس‌ها، عرشه پل، قاب‌های شیروانی (سوله) و سیستم‌های باربر جانبی ساختمان بلند',
    ],
    learningObjectivesEn: [
      'Analyze 3D space trusses ($l,m,n$) and 6-DOF/node space frames with Saint-Venant torsion',
      'Distinguish load-resisting mechanisms of arches, suspension cables, bridge decks, portals, and tall lateral systems',
    ],
    visualTargetsFa: [
      'شماتیک قوس سهموی (فشار طنابی $H=wL^2/(8h)$) در برابر کابل معلق و پروفیل دریفت دیوار ($H^4$) و قاب ($H^2$)',
    ],
    visualTargetsEn: [
      'Side-by-side parabolic arch compression vs. suspension cable tension & tall-building drift ($H^4$ vs. $H^2$)',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی `MovingLoadSpecialLab` (تب ۳: قوس/کابل/خرپای ۳بعدی/دریفت برج) + `Frame2D`',
    ],
    interactiveTargetsEn: [
      'Interactive `MovingLoadSpecialLab` (Tab 3: Arch/Cable, 3D Member & Tall Drift) + `Frame2D`',
    ],
    existingLessonIds: ['f2_3d_structures'],
    linkedCalcId: 'frame_2d',
  },

  // Group H (Topics 78–85)
  {
    order: 11,
    groupId: 'H',
    groupLabelFa: 'ح) بارهای متحرک و خطوط تأثیر',
    groupLabelEn: 'H) Moving Loads & Influence Lines',
    code: 'SA-206',
    titleFa: 'خطوط تأثیر، روش مولر-برسلو، قطار بار و پوش نیروهای داخلی در پل',
    titleEn: 'Influence Lines, Müller–Breslau Principle, Load Trains & Force Envelopes',
    coveredTopicNumbers: [78, 79, 80, 81, 82, 83, 84, 85],
    targetPhase: 8,
    status: 'existing_core',
    prereqModuleCodes: ['SA-210', 'SA-202'],
    remedialRefresherIds: ['pre_vectors_fbd'],
    learningObjectivesFa: [
      'تمایز قطعی میان نمودار $V/M$ (بار ثابت) و خط تأثیر $IL$ (بار واحد متحرک)',
      'رسم خط تأثیر در تیرها، خرپاهای پل و سازه‌های نامعین با قضیه مولر–برسلو',
      'تعیین موقعیت بحرانی چند محور متحرک (قطار بار) و رسم پوش حداکثر برش و لنگر',
    ],
    learningObjectivesEn: [
      'Separate SFD/BMD (fixed loads) from Influence Lines (moving unit load response at fixed section)',
      'Construct influence lines for beams, trusses, and indeterminate spans via Müller–Breslau',
      'Determine critical multi-axle truck/train positions and generate shear/moment envelopes',
    ],
    visualTargetsFa: [
      'نمودارهای هم‌زمان قطار بار متحرک روی عرشه پل، $IL(R_A), IL(V), IL(M)$، خرپای پنلی و پوش $V^\\pm, M_{\\max/\\min}$',
    ],
    visualTargetsEn: [
      'Synchronized moving truck deck, $IL(R), IL(V), IL(M)$, truss panel IL & full $V^\\pm, M_{\\max/\\min}$ envelopes',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی زنده #۱۲ (`MovingLoadSpecialLab`) برای تیر ساده، تیر گربر، تیر پیوسته دو دهانه (تطبیق `solveFrame2D`) و خرپای پل',
    ],
    interactiveTargetsEn: [
      'Live Virtual Lab #12 (`MovingLoadSpecialLab`) covering simple, Gerber, 2-span continuous (`solveFrame2D` parity) & bridge truss panel ILs',
    ],
    existingLessonIds: ['f2_influence_lines'],
    linkedCalcId: 'structural_lab',
    linkedStructuralMode: 'influence_line',
  },

  // Group I (Topics 86–96)
  {
    order: 12,
    groupId: 'I',
    groupLabelFa: 'ط) پایداری، کمانش و تحلیل مرتبه دوم',
    groupLabelEn: 'I) Stability, Buckling & Second-Order Analysis',
    code: 'SA-310',
    titleFa: 'کمانش اویلری، طول مؤثر، تحلیل مرتبه دوم P-Δ/P-δ، ماتریس سختی هندسی و نقص اولیه',
    titleEn: 'Euler Buckling, Effective Length, Second-Order P-Δ/P-δ, Geometric Stiffness & Imperfections',
    coveredTopicNumbers: [86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96],
    targetPhase: 9,
    status: 'existing_core',
    prereqModuleCodes: ['SA-203..205', 'SA-301'],
    remedialRefresherIds: ['pre_calculus_beams', 'pre_mech_materials'],
    learningObjectivesFa: [
      'استخراج بار بحرانی اویلر ($P_{\\text{cr}}=\\pi^2 EI/(KL)^2$) و اثر شرایط انتهایی بر طول مؤثر $K$',
      'تمایز اثرات مرتبه دوم $P\\text{-}\\Delta$ (جابه‌جایی گره‌ای قاب) و $P\\text{-}\\delta$ (خمیدگی طول عضو)',
      'درک ماتریس سختی هندسی $[K_g]$، کمانش خطی ویژه‌مقداری و حساسیت شدید سازه به نقص اولیه',
    ],
    learningObjectivesEn: [
      'Derive Euler critical load and effective length factors $K$ across column boundary conditions',
      'Distinguish global frame $P\\text{-}\\Delta$ sway amplification from local member $P\\text{-}\\delta$ curvature',
      'Formulate geometric stiffness $[K_g]$, eigenvalue buckling, and imperfection sensitivity limitations',
    ],
    visualTargetsFa: [
      'منحنی دوشاخه‌شدن تعادل (مقایسه ستون کامل در برابر نقص اولیه)، مودهای کمانش $K$ و دیاگرام $P\\text{-}\\Delta$',
    ],
    visualTargetsEn: [
      'Bifurcation vs. imperfect load-deflection equilibrium paths and $P\\text{-}\\Delta / P\\text{-}\\delta$ schematics',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه‌های مجازی ۱۳ و ۱۴ (`StabilityNonlinearLab`): کمانش ستون، کمانش ماتریسی $[K_e-PK_g]$ و مقایسه زنده `solveFrame2D` مرتبه اول با $P\\text{-}\\Delta$',
    ],
    interactiveTargetsEn: [
      'Live Virtual Labs #13 & #14 (`StabilityNonlinearLab`): Euler buckling, Hermitian `[Ke-PKg]` eigen-check & `solveFrame2D` 1st-order vs. P-Delta',
    ],
    existingLessonIds: ['f2_stability_buckling'],
    linkedCalcId: 'frame_2d',
  },

  // Group J (Topics 97–106)
  {
    order: 13,
    groupId: 'J',
    groupLabelFa: 'ی) مبانی تحلیل غیرخطی سازه‌ها',
    groupLabelEn: 'J) Nonlinear Structural Analysis Concepts',
    code: 'SA-320',
    titleFa: 'غیرخطی هندسی و مصالح، مفصل پلاستیک، تحلیل بارافزون (Pushover) و روش‌های تکراری حل',
    titleEn: 'Geometric & Material Nonlinearity, Plastic Hinges, Pushover & Iterative Solvers',
    coveredTopicNumbers: [97, 98, 99, 100, 101, 102, 103, 104, 105, 106],
    targetPhase: 9,
    status: 'existing_core',
    prereqModuleCodes: ['SA-310', 'SA-301'],
    remedialRefresherIds: ['pre_mech_materials', 'pre_matrices_linear'],
    learningObjectivesFa: [
      'تفکیک غیرخطی هندسی (تغییرشکل بزرگ) از غیرخطی مصالح (تسلیم، سخت‌شوندگی، تشکیل مفصل پلاستیک $M_p$)',
      'تحلیل مرحله‌به‌مرحله تشکیل مفاصل پلاستیک در تیر/قاب و خواندن منحنی ظرفیت پوش‌اور (Pushover)',
      'درک روش تکراری نیوتن–رافسون، معیار همگرایی نیرو/تغییرمکان و وابستگی رفتار غیرخطی به تاریخچه بار',
    ],
    learningObjectivesEn: [
      'Separate geometric nonlinearity from material yielding and plastic hinge formation ($M_p$)',
      'Trace sequential plastic-hinge collapse mechanisms and conceptualize a capacity Pushover curve',
      'Understand Newton–Raphson equilibrium iterations, convergence tolerances, and path-dependent loading',
    ],
    visualTargetsFa: [
      'مقایسه منحنی خطی با الاستوپلاستیک و توالی تشکیل مفاصل پلاستیک ۱، ۲، ۳ و ۴ روی قاب همراه اثر $P\\text{-}\\Delta$',
    ],
    visualTargetsEn: [
      'Elastic vs. elastoplastic Pushover curve and sequential plastic hinge formation map',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه مجازی ۲۰ (`StabilityNonlinearLab`): تشکیل گام‌به‌گام مفصل پلاستیک با `solveFrame2D`، پوش‌اور و جدول همگرایی نیوتن–رافسون',
    ],
    interactiveTargetsEn: [
      'Live Virtual Lab #20 (`StabilityNonlinearLab`): `solveFrame2D` event-to-event plastic hinges, Pushover & Newton-Raphson convergence trace',
    ],
    existingLessonIds: ['f2_nonlinear_analysis'],
    linkedCalcId: 'frame_2d',
  },

  // Group K & L (Topics 107–136)
  {
    order: 14,
    groupId: 'K-L',
    groupLabelFa: 'ک و ل) تحلیل دینامیکی و تحلیل لرزه‌ای سازه‌ها',
    groupLabelEn: 'K & L) Structural Dynamics & Seismic Analysis',
    code: 'SA-401..402',
    titleFa: 'دینامیک SDOF و MDOF، انتگرال دوهامل، تحلیل مودال، میرایی رایلی، تاریخچه زمانی و طیف لرزه‌ای',
    titleEn: 'SDOF/MDOF Dynamics, Duhamel Integral, Modal & Rayleigh Damping, Time-History & Seismic Spectra',
    coveredTopicNumbers: [
      107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120,
      121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 131, 132, 133, 134, 135, 136,
    ],
    targetPhase: 10,
    status: 'existing_core',
    prereqModuleCodes: ['SA-301', 'SA-320'],
    remedialRefresherIds: ['pre_calculus_beams', 'pre_matrices_linear'],
    learningObjectivesFa: [
      'فرمول‌بندی معادله حرکت SDOF ($m\\ddot{u}+c\\dot{u}+ku=p(t)$)، میرایی بحرانی $\\zeta$، بزرگنمایی هارمونیک و دوهامل',
      'تشکیل ماتریس جرم $[M]$، حل مقادیر ویژه $[K]\\phi=\\omega^2[M]\\phi$، جرم مؤثر مودال و ترکیب SRSS/CQC',
      'اجرای انتگرال‌گیری عددی زمانی (نیومارک خطی)، میرایی رایلی و درک مرز تحلیل طیفی/استاتیکی معادل با طراحی آیین‌نامه‌ای',
    ],
    learningObjectivesEn: [
      'Solve SDOF free/harmonic/impulse vibrations ($\\omega_n, \\zeta$, Duhamel integral, response spectra)',
      'Solve MDOF eigenvalue modes, effective modal mass participation, Rayleigh damping, and SRSS/CQC combinations',
      'Apply time-history integration concepts and distinguish educational seismic analysis from code-prescriptive design',
    ],
    visualTargetsFa: [
      'نمودارهای واقعی تاریخچه زمانی میرا/نامیرا، منحنی تشدید هارمونیک، طیف پاسخ و شکل مودهای ۱، ۲ و ۳ قاب چندطبقه',
    ],
    visualTargetsEn: [
      'Computed damped/undamped time-history plots, resonance curves, spectra, and MDOF mode shapes',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه‌های مجازی ۱۵ تا ۱۹ (`DynamicsSeismicLab` + `seismic_lab`): ارتعاش SDOF، هم‌پوشانی DAF، مودهای ۳طبقه Jacobi، میرایی رایلی، نیومارک–بتا و طیف پاسخ',
    ],
    interactiveTargetsEn: [
      'Virtual Labs #15–#19 (`DynamicsSeismicLab` + `seismic_lab`): SDOF vibration, multi-ζ DAF curves, 3-story Jacobi modes, Rayleigh damping, Newmark-β & response spectra',
    ],
    existingLessonIds: ['f2_structural_dynamics', 'f2_seismic_analysis'],
    linkedCalcId: 'seismic_lab',
  },

  // Group M, N, O (Topics 137–171)
  {
    order: 15,
    groupId: 'M-N-O',
    groupLabelFa: 'م، ن و س) روش اجزای محدود، نرم‌افزارها و ۱۱ پروژه جامع',
    groupLabelEn: 'M, N & O) Finite Element Method, Software Workflows & 11 Capstone Projects',
    code: 'SA-410..420',
    titleFa: 'اصول FEM (توابع شکل، گسسته‌سازی، همگرایی مش)، گردش کار نرم‌افزاری و پروژه‌های جامع مهندسی',
    titleEn: 'FEM Shape Functions & Mesh Convergence, Software Verification (ETABS/SAP/OpenSees) & Capstones',
    coveredTopicNumbers: [
      137, 138, 139, 140, 141, 142, 143, 144, 145, 146, 147, 148,
      149, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 160,
      161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171,
    ],
    targetPhase: 12,
    status: 'existing_core',
    prereqModuleCodes: ['SA-301', 'SA-320', 'SA-401..402'],
    remedialRefresherIds: ['pre_matrices_linear', 'pre_calculus_beams'],
    learningObjectivesFa: [
      'درک گسسته‌سازی، توابع شکل درون‌یابی $N_i(x)$، استخراج انتگرالی ماتریس سختی المان و مطالعه همگرایی مش',
      'تدوین چک‌لیست کنترل مستقل مدل‌های ETABS، SAP2000، STAAD.Pro، Robot، OpenSees، ABAQUS/ANSYS با حل دستی',
      'اجرا و گزارش‌نویسی ۱۱ پروژه جامع (تیر ساده، خرپای گرهی/ماتریسی، قاب چندطبقه، بار متحرک، مودال و مقایسه با کد)',
    ],
    learningObjectivesEn: [
      'Derive element stiffness matrices from shape functions $N_i(x)$ and execute mesh-convergence sensitivity studies',
      'Perform independent hand-calculation audits of ETABS, SAP2000, OpenSees, Robot, and ABAQUS/ANSYS models',
      'Complete all 11 integrated engineering capstones comparing manual, matrix-code, and software workflows',
    ],
    visualTargetsFa: [
      'نمودار توابع شکل هرمیت/خطی، منحنی همگرایی تنش و خیز برحسب تعداد مش و مثلث ممیزی سه‌جانبه پروژه‌های جامع',
    ],
    visualTargetsEn: [
      'Linear/Hermite shape function plots, mesh-refinement convergence curves, and tri-method capstone audit schematics',
    ],
    interactiveTargetsFa: [
      'آزمایشگاه ۲۱ (همگرایی مش FEM و ممیزی نرم‌افزارها) و آزمایشگاه ۲۲ (`CapstoneProjectsLab` — ۴ بنچمارک سه‌جانبه زنده + ۱۱ پروژه جامع + گزارش‌ساز QA)',
    ],
    interactiveTargetsEn: [
      'Lab #21 (FEM Mesh Convergence & Software Audit) + Lab #22 (`CapstoneProjectsLab`: 4 live tri-method benchmarks, 11 capstones & QA report builder)',
    ],
    existingLessonIds: ['f2_fem_basics', 'f2_software_workflows', 'f2_capstone_projects'],
    linkedCalcId: 'frame_2d',
  },
];

/**
 * All 22 Virtual Interactive Labs Plan (Section 7 of Prompt)
 * Reuses embedded lesson sandboxes + Frame2DAnalyzer & StructuralLab cleanly without duplicating engines.
 */
export const FAC02_VIRTUAL_LABS_PLAN: Fac02VirtualLabPlan[] = [
  { labNum: 1, id: 'lab_equilibrium', titleFa: '۱. تعادل و واکنش تکیه‌گاهی', titleEn: 'Equilibrium & Support Reactions', targetPhase: 4, status: 'existing_core', hostAsset: 'DeterminateStructuresLab / beam_reactions', lessonId: 'f2_det_beams_nvm', calcId: 'beam_reactions', inputsFa: ['نوع بار، محل بار، طول دهانه'], outputsFa: ['واکنش‌های R_A, R_B, M_A و باقیمانده تعادل'], visualModeFa: 'نمودار جسم آزاد (FBD) و بردارهای واکنش', scientificLimitationFa: 'محدود به سازه‌های خطی الاستیک دوبعدی آموزشی.', scientificLimitationEn: 'Educational 2D linear-elastic statics only.' },
  { labNum: 2, id: 'lab_supports_dof', titleFa: '۲. تغییر نوع تکیه‌گاه و درجات آزادی', titleEn: 'Support Types & Degrees of Freedom', targetPhase: 3, status: 'existing_core', hostAsset: 'StructuralIntroSandbox / frame_2d', lessonId: 'f2_intro_foundations', calcId: 'frame_2d', inputsFa: ['تغییر تکیه‌گاه مفصلی/غلتک/گیردار/فنر در گره‌ها'], outputsFa: ['تعداد واکنش‌ها r، درجه نامعینی Ds و Dk و تشخیص مکانیسم'], visualModeFa: 'نشانگر گرافیکی DOF قفل‌شده و آزاد در هر گره', scientificLimitationFa: 'تشخیص تکینگی عددی در ماتریس سختی صفحه‌ای.', scientificLimitationEn: 'Planar 2D stiffness singularity detection.' },
  { labNum: 3, id: 'lab_simple_beam', titleFa: '۳. تیر ساده با بار متمرکز و گسترده', titleEn: 'Simple Beam Under Point & Distributed Loads', targetPhase: 4, status: 'existing_core', hostAsset: 'DeterminateStructuresLab / beam_reactions', lessonId: 'f2_det_beams_nvm', calcId: 'beam_reactions', inputsFa: ['طول L، بار P، بار گسترده w، موقعیت x'], outputsFa: ['واکنش‌ها، معادلات V(x) و M(x) و نقاط بحرانی'], visualModeFa: 'بارگذاری تیر هم‌زمان با مقادیر واقعی واکنش', scientificLimitationFa: 'تیر اویلر-برنولی منشوری بدون تغییرشکل برشی.', scientificLimitationEn: 'Prismatic Euler–Bernoulli beam theory.' },
  { labNum: 4, id: 'lab_sfd_bmd', titleFa: '۴. نمودار برش و لنگر تعاملی', titleEn: 'Interactive Shear & Bending Moment Diagrams', targetPhase: 4, status: 'existing_core', hostAsset: 'DeterminateStructuresLab / frame_2d', lessonId: 'f2_det_beams_nvm', calcId: 'frame_2d', inputsFa: ['ترکیب بارهای نقطه‌ای، گسترده، ذوزنقه‌ای و لنگری'], outputsFa: ['نمودارهای دقیق V(x) و M(x) به همراه اکسترمم‌ها'], visualModeFa: 'رنگ‌بندی ناحیه مثبت/منفی با برچسب مقادیر بحرانی', scientificLimitationFa: 'بر پایه حل تحلیلی دقیق تیر و المان قاب.', scientificLimitationEn: 'Analytical segment integration.' },
  { labNum: 5, id: 'lab_deflected_beam', titleFa: '۵. شکل تغییرشکل‌یافته تیر', titleEn: 'Beam Deflected Shape & Elastic Curve', targetPhase: 4, status: 'existing_core', hostAsset: 'DeterminateStructuresLab / frame_2d', lessonId: 'f2_det_beams_nvm', calcId: 'frame_2d', inputsFa: ['سختی EI، نوع تکیه‌گاه و بارگذاری'], outputsFa: ['خیز حداکثر، شیب انتهاها و نقاط عطف'], visualModeFa: 'مقایسه محور اولیه و منحنی تغییرشکل‌یافته با ضریب بزرگ‌نمایی', scientificLimitationFa: 'فرض خیز کوچک (تئوری مرتبه اول).', scientificLimitationEn: 'Small-deflection linear curvature theory.' },
  { labNum: 6, id: 'lab_truss_2d', titleFa: '۶. خرپای دوبعدی و نیروی اعضا', titleEn: '2D Truss Member Axial Forces', targetPhase: 4, status: 'existing_core', hostAsset: 'DeterminateStructuresLab / frame_2d', lessonId: 'f2_truss_analysis', calcId: 'frame_2d', inputsFa: ['مختصات گره، سطح مقطع A، مدول E و بارهای گره‌ای'], outputsFa: ['نیروی محوری N هر عضو (کششی/فشاری)، تنش و جابه‌جایی گره'], visualModeFa: 'نمایش رنگی کشش/فشار + برچسب متنی T/C روی اعضا', scientificLimitationFa: 'بارگذاری فقط در گره‌ها و مفصل ایده‌آل بدون کمانش موضعی غیرخطی.', scientificLimitationEn: 'Pin-jointed nodal loading model.' },
  { labNum: 7, id: 'lab_frame_stiffness', titleFa: '۷. قاب دوبعدی و اثر سختی اعضا', titleEn: '2D Frame & Relative Member Stiffness Effect', targetPhase: 5, status: 'existing_core', hostAsset: 'IndeterminateStructuresLab / frame_2d', lessonId: 'f2_disp_method', calcId: 'frame_2d', inputsFa: ['نسبت ممان اینرسی تیر به ستون (I_beam / I_col)، بار جانبی و بار تیر'], outputsFa: ['تغییر توزیع لنگر بین تیر و ستون، دوران گره‌ها و دریفت جانبی'], visualModeFa: 'دیاگرام هم‌زمان قاب تغییرشکل‌یافته و بازرس لنگر اعضا', scientificLimitationFa: 'تحلیل خطی الاستیک صلب‌محوری در آزمایشگاه قاب و مرتبه دوم P-Delta در تحلیلگر ماتریسی.', scientificLimitationEn: 'Inextensible linear-elastic portal sway solver (P-Delta available in Frame2D).' },
  { labNum: 8, id: 'lab_unit_load', titleFa: '۸. تغییرمکان با روش بار واحد', titleEn: 'Deflection via Unit-Load Virtual Work', targetPhase: 6, status: 'existing_core', hostAsset: 'EnergyMethodsLab / structural_lab', lessonId: 'f2_energy_methods', calcId: 'structural_lab', structuralMode: 'slope_deflection', inputsFa: ['نوع سازه (تیر/خرپا/قاب)، بار واقعی و گره/جهت بار واحد، سختی K و جابه‌جایی آزمایشی v'], outputsFa: ['نمودار M واقعی، m مجازی، حاصل‌ضرب m·M، جدول ΣnNL/EA، کنترل کاستیلیانو/ماکسول و Π(v)'], visualModeFa: 'نمایش دوگانه سیستم واقعی و سیستم مجازی کنار هم + نمودار کمینه پتانسیل', scientificLimitationFa: 'صرف‌نظر از انرژی برشی در تیرهای لاغر (تئوری اویلر–برنولی).', scientificLimitationEn: 'Flexural/axial virtual work (shear neglected for slender Euler–Bernoulli spans).' },
  { labNum: 9, id: 'lab_moment_dist', titleFa: '۹. توزیع لنگر هاردی کراس', titleEn: 'Iterative Hardy Cross Moment Distribution', targetPhase: 5, status: 'existing_core', hostAsset: 'IndeterminateStructuresLab / structural_lab (moment_dist)', lessonId: 'f2_moment_dist', calcId: 'structural_lab', structuralMode: 'moment_dist', inputsFa: ['سختی نسبی دهانه‌ها I/L، بارها و شرط مفصلی/گیردار انتهاهای A و D'], outputsFa: ['جدول چرخه‌به‌چرخه بالانس (۱..۱۰)، COF=+0.5 و مقایسه زنده با حل دقیق شیب–افت'], visualModeFa: 'جدول چرخه‌های توزیع + مقایسه خط به خط با پاسخ دقیق شیب–افت', scientificLimitationFa: 'تیر پیوسته ۳ دهانه بدون تغییرمکان جانبی (قاب با حرکت جانبی در بخش دروس تحلیل شد).', scientificLimitationEn: '3-span continuous beam without sidesway (sway frames solved via 2-stage correction).' },
  { labNum: 10, id: 'lab_stiffness_assembly', titleFa: '۱۰. ماتریس سختی و مونتاژ [K]', titleEn: 'Stiffness Matrix Derivation & Global Assembly', targetPhase: 7, status: 'existing_core', hostAsset: 'MatrixStiffnessLab / frame_2d', lessonId: 'f2_matrix', calcId: 'frame_2d', inputsFa: ['انتخاب عضو، زاویه θ، مشخصات E, A, I, L، سختی فنر +k_s و نسبت سختی κ'], outputsFa: ['ماتریس محلی [k′]، تبدیل [T]، مونتاژ Scatter-Add، همخوانی solveFrame2D، پیوت‌های LDL^T و افت دقت κ'], visualModeFa: 'ماتریس تعاملی با هایلایت عضو/گره مشترک/فنر، تراز انرژی U=We و نمودار افت دقت عددی', scientificLimitationFa: 'نمایش آموزشی بهینه برای سازه‌های تا ~۱۲ درجه آزادی با ممیز شناور ۶۴ بیتی.', scientificLimitationEn: 'Pedagogical inspector optimized for ≤12 DOFs in 64-bit IEEE-754 arithmetic.' },
  { labNum: 11, id: 'lab_settlement', titleFa: '۱۱. نشست تکیه‌گاه در سازه نامعین', titleEn: 'Support Settlement Effects in Indeterminate Systems', targetPhase: 5, status: 'existing_core', hostAsset: 'IndeterminateStructuresLab / structural_lab (slope_deflection) + frame_2d', lessonId: 'f2_slope_deflection', calcId: 'structural_lab', structuralMode: 'slope_deflection', inputsFa: ['مقدار نشست Δ (mm)، گرادیان دمای ΔT و سختی خمشی EI'], outputsFa: ['لنگرهای ثانویه القایی و تغییر واکنش‌ها در برابر سازه معین'], visualModeFa: 'تغییر خط وتر ψ و هم‌پوشانی دیاگرام لنگر روی تکیه‌گاه', scientificLimitationFa: 'نشست شبه‌استاتیکی خطی بدون ترک‌خوردگی مصالح.', scientificLimitationEn: 'Linear elastic settlement and thermal response.' },
  { labNum: 12, id: 'lab_influence_moving', titleFa: '۱۲. بار متحرک و خط تأثیر', titleEn: 'Moving Loads, Load Trains & Influence Lines', targetPhase: 8, status: 'existing_core', hostAsset: 'MovingLoadSpecialLab / structural_lab (influence_line)', lessonId: 'f2_influence_lines', calcId: 'structural_lab', structuralMode: 'influence_line', inputsFa: ['نوع سازه (تیر ساده، پیوسته دو دهانه، گربر با مفصل داخلی، خرپای پل)، دهانه L، مقطع x0 و محورهای قطار بار P1..P3 + بار زنده الگویی w'], outputsFa: ['خط تأثیر IL(V)/IL(M)/خرپا، مختصات و موقعیت بحرانی قطار بار، پوش کامل V+/V-/M_max و تطبیق زنده با solveFrame2D'], visualModeFa: 'پخش پیوسته حرکت کامیون روی عرشه (Play/Pause) هم‌زمان با نمودار خط تأثیر و پوش کل دهانه', scientificLimitationFa: 'تحلیل خطی الاستیک بدون ضرایب ضربه دینامیکی و تغییرمکان بزرگ کابل.', scientificLimitationEn: 'Linear-elastic superposition without dynamic wheel impact or large-deflection cable nonlinearity.' },
  { labNum: 13, id: 'lab_buckling', titleFa: '۱۳. کمانش ستون و شرایط انتهایی', titleEn: 'Column Buckling & End Conditions (K)', targetPhase: 9, status: 'existing_core', hostAsset: 'StabilityNonlinearLab (buckling_euler) / frame_2d', lessonId: 'f2_stability_buckling', calcId: 'frame_2d', inputsFa: ['طول L، مدول E، ممان اینرسی I، نقص اولیه e0 و شرایط دو سر'], outputsFa: ['ضریب K، لاغری λ، بار اویلر P_cr، کمانش ماتریسی [Ke-PKg] و منحنی نقص اولیه'], visualModeFa: 'شکل مود کمانش همراه مسیر تعادل دوشاخه و غیرخطی نقص اولیه', scientificLimitationFa: 'کمانش الاستیک خطی و مسیر هذلولوی نقص؛ ناحیه غیرالاستیک با حد تسلیم fy علامت‌گذاری می‌شود.', scientificLimitationEn: 'Elastic Euler buckling & imperfect path; inelastic yield transitions flagged at fy.' },
  { labNum: 14, id: 'lab_p_delta', titleFa: '۱۴. اثر مرتبه دوم P-Delta', titleEn: 'Second-Order P-Delta Frame Amplification', targetPhase: 9, status: 'existing_core', hostAsset: 'StabilityNonlinearLab (p_delta_frame) / frame_2d', lessonId: 'f2_stability_buckling', calcId: 'frame_2d', inputsFa: ['ارتفاع H، دهانه L، بار محوری ثقلی ستون P + بار جانبی V و سختی Ic'], outputsFa: ['مقایسه مستقیم Δ1 و Δ2 با solveFrame2D، شاخص ثبات θ، ضریب B2 و ضریب کمانش λ_cr'], visualModeFa: 'هم‌پوشانی هم‌زمان قاب مرتبه اول (نقطه‌چین) و P-Delta مرتبه دوم (پیوسته قرمز)', scientificLimitationFa: 'تحلیل مرتبه دوم هندسی با مصالح خطی الاستیک.', scientificLimitationEn: 'Geometric stiffness P-Delta with elastic material.' },
  { labNum: 15, id: 'lab_mode_shapes', titleFa: '۱۵. مودهای ارتعاشی قاب چنددرجه آزادی', titleEn: 'MDOF Natural Vibration Mode Shapes', targetPhase: 10, status: 'existing_core', hostAsset: 'DynamicsSeismicLab (mdof_modal_rayleigh) / seismic_lab', lessonId: 'f2_structural_dynamics', calcId: 'seismic_lab', inputsFa: ['جرم طبقات m1..m3، سختی‌های جانبی k1..k3، میرایی هدف رایلی و طیف ساختگاه'], outputsFa: ['فرکانس‌های طبیعی ω_n، دوره‌های تناوب T_n، بردارهای مود Φ_n، جرم مؤثر M*، ضرایب رایلی و برش پایه SRSS/CQC'], visualModeFa: 'نمایش هم‌زمان و قابل مقایسه مود ۱، ۲ و ۳ با تعامد ژاکوبی', scientificLimitationFa: 'مدل قاب برشی (Shear Building) چندطبقه آموزشی.', scientificLimitationEn: 'Educational 2D shear-building MDOF model.' },
  { labNum: 16, id: 'lab_mass_stiffness_freq', titleFa: '۱۶. اثر جرم و سختی بر فرکانس طبیعی', titleEn: 'Mass & Stiffness Effects on Natural Frequency', targetPhase: 10, status: 'existing_core', hostAsset: 'DynamicsSeismicLab (sdof_freq_damping) / seismic_lab', lessonId: 'f2_structural_dynamics', calcId: 'seismic_lab', inputsFa: ['تغییر جرم m و سختی k، بار هارمونیک F0 و بسامد ω در سیستم SDOF'], outputsFa: ['فرکانس طبیعی f_n، دوره تناوب T_n، c_cr و منحنی ارتعاش آزاد میرا در برابر نامیرا'], visualModeFa: 'اسیلاتور جرم-فنر هم‌زمان با نمودار تاریخچه u(t)', scientificLimitationFa: 'سیستم خطی با پارامترهای ثابت در زمان.', scientificLimitationEn: 'Linear time-invariant SDOF system.' },
  { labNum: 17, id: 'lab_damping_response', titleFa: '۱۷. اثر میرایی بر پاسخ دینامیکی', titleEn: 'Damping Ratio (ζ) Effect on Dynamic Response', targetPhase: 10, status: 'existing_core', hostAsset: 'DynamicsSeismicLab (sdof_freq_damping) / seismic_lab', lessonId: 'f2_structural_dynamics', calcId: 'seismic_lab', inputsFa: ['نسبت میرایی ζ (۰ تا ۱.۲) و فرکانس بار هارمونیک ω'], outputsFa: ['پاسخ میرا، ضریب بزرگنمایی دینامیکی DAF، زاویه فاز φ و کاهش لگاریتمی δ'], visualModeFa: 'منحنی‌های هم‌پوشانی‌شدۀ ζ=0%, 2%, 5%, 20% در یک کادر با نقطه کار فعال', scientificLimitationFa: 'میرایی ویسکوز معادل خطی.', scientificLimitationEn: 'Equivalent linear viscous damping model.' },
  { labNum: 18, id: 'lab_response_spectrum', titleFa: '۱۸. طیف پاسخ الاستیک', titleEn: 'Elastic Response Spectrum Explorer', targetPhase: 10, status: 'existing_core', hostAsset: 'DynamicsSeismicLab (spectrum_newmark) / seismic_lab', lessonId: 'f2_seismic_analysis', calcId: 'seismic_lab', inputsFa: ['رکورد/پالس پایه (زلزله مصنوعی، نیم‌سینوسی، سینوسی، پله)، دوره تناوب Tn و میرایی ζ'], outputsFa: ['طیف تغییرمکان Sd، شبه‌سرعت Sv و شبه‌شتاب Sa بر حسب T برای ζ=2%, 5%, 10%'], visualModeFa: 'نمودار طیف پاسخ با هایلایت دوره تناوب سازه', scientificLimitationFa: 'برای طراحی واقعی باید از طیف آیین‌نامه محل پروژه استفاده شود.', scientificLimitationEn: 'Educational response spectra; real projects require local seismic codes.' },
  { labNum: 19, id: 'lab_time_history', titleFa: '۱۹. تحلیل تاریخچه زمانی نیومارک', titleEn: 'Numerical Time-History Integration (Newmark-β)', targetPhase: 10, status: 'existing_core', hostAsset: 'DynamicsSeismicLab (spectrum_newmark) / seismic_lab', lessonId: 'f2_seismic_analysis', calcId: 'seismic_lab', inputsFa: ['پالس ضربه‌ای/سینوسی/لرزه‌ای آموزشی، روش شتاب متوسط یا خطی و گام زمانی Δt'], outputsFa: ['تاریخچه کامل u(t)، خطای همگرایی Δt در برابر گام ریز و هشدار ناپایداری Δt/Tn > 0.551'], visualModeFa: 'نمودار هم‌زمان تغییرمکان سازه با بیشینه پاسخ', scientificLimitationFa: 'انتگرال‌گیری خطی گام‌زمانی برای درک پایداری Δt.', scientificLimitationEn: 'Linear Newmark integration demonstrating time-step convergence.' },
  { labNum: 20, id: 'lab_linear_vs_nonlinear', titleFa: '۲۰. مقایسه تحلیل خطی و غیرخطی (Pushover)', titleEn: 'Linear vs. Nonlinear Elastoplastic Behavior', targetPhase: 9, status: 'existing_core', hostAsset: 'StabilityNonlinearLab (nonlinear_pushover) / frame_2d', lessonId: 'f2_nonlinear_analysis', calcId: 'frame_2d', inputsFa: ['لنگر پلاستیک Mp تیر و ستون، نسبت سخت‌شوندگی α و بار ثقلی P-Δ'], outputsFa: ['منحنی پوش‌اور V_base–δ، توالی گام‌به‌گام مفاصل ۱..۴ با solveFrame2D، شکل‌پذیری μ و جدول نیوتن–رافسون'], visualModeFa: 'نقشه شماره مفاصل پلاستیک کنار منحنی ظرفیت خطی در برابر الاستوپلاستیک', scientificLimitationFa: 'مدل مفاصل پلاستیک متمرکز دوخطی با نرم‌کنندگی P-Δ آموزشی.', scientificLimitationEn: 'Bilinear lumped-plasticity educational model with event-to-event solveFrame2D.' },
  { labNum: 21, id: 'lab_fem_mesh', titleFa: '۲۱. مش‌بندی و همگرایی اجزای محدود', titleEn: 'FEM Discretization & Mesh Convergence Lab', targetPhase: 11, status: 'existing_core', hostAsset: 'FemSoftwareLab (fem_beam_convergence) / frame_2d', lessonId: 'f2_fem_basics', calcId: 'frame_2d', inputsFa: ['تعداد المان N (از ۱ تا ۲۰)، نوع بار سازگار/متمرکز، توابع شکل ξ و بنچمارک نرم‌افزار'], outputsFa: ['مقایسه خیز و لنگر عددی با حل دقیق، انرژی کرنشی U_FEM ≤ U_exact، تطبیق زنده Frame2D و خطای درصدی'], visualModeFa: 'منحنی همگرایی خطا بر حسب ریزشدن مش (h-refinement) + پرش تنش بین المان‌ها', scientificLimitationFa: 'المان‌های ۱بعدی میله خطی و تیر اویلر-برنولی هرمیت آموزشی.', scientificLimitationEn: 'Educational 1D linear bar and Hermite Euler–Bernoulli beam convergence benchmark.' },
  { labNum: 22, id: 'lab_hand_vs_software', titleFa: '۲۲. مقایسه حل دستی، کد ماتریسی و نرم‌افزار', titleEn: 'Hand Calculation vs. Matrix Solver Cross-Audit', targetPhase: 12, status: 'existing_core', hostAsset: 'CapstoneProjectsLab (Lab #22) / frame_2d', lessonId: 'f2_capstone_projects', calcId: 'frame_2d', inputsFa: ['۴ بنچمارک زنده (تیر پیوسته، خرپای پرات، قاب P-Δ، قاب لرزه‌ای ۳طبقه) + ۱۱ پروژه جامع'], outputsFa: ['جدول تطبیق اختلاف درصدی حل دستی با solveFrame2D و Jacobi MDOF، کنترل تعادل و گزارش Markdown'], visualModeFa: 'شماتیک زنده سازه + جدول ممیزی سه‌جانبه + گزارش‌ساز QA قابل کپی', scientificLimitationFa: 'جایگزین تأیید مهندس محاسب دارای صلاحیت برای پروژه‌های واقعی نیست.', scientificLimitationEn: 'Educational benchmark only; never substitutes for licensed engineering sign-off.' },
];

/**
 * Mandatory 22-Block Lesson Standard + 100-Point Audit Rubric (Sections 6 & 12)
 */
export const FAC02_COURSE_ASSESSMENT_SPEC = {
  lessonStructure22Fa: [
    '۱. عنوان و جایگاه در نقشه راه',
    '۲. اهداف یادگیری قابل سنجش',
    '۳. مقدمه شهودی و مثال واقعی',
    '۴. پیش‌نیازها و مرور جبرانی آن‌ها',
    '۵. اصطلاحات فارسی و انگلیسی',
    '۶. توضیح مفهومی از ساده به عمیق',
    '۷. تصویرها، نمودارها و شماتیک‌های برچسب‌دار',
    '۸. فرضیات و محدوده اعتبار روش',
    '۹. فرمول‌ها با تعریف نمادها، واحدها و قرارداد علامت',
    '۱۰. منشأ و استخراج فرمول',
    '۱۱. روش حل گام‌به‌گام',
    '۱۲. سه مثال حل‌شده: مقدماتی، متوسط، پیشرفته',
    '۱۳. نمایش کامل شکل، داده‌ها، مجهولات، فرضیات، واحدها و کنترل جواب در هر مثال',
    '۱۴. تفسیر فیزیکی نتیجه',
    '۱۵. خطاهای رایج و تشخیص آن‌ها',
    '۱۶. مقایسه روش‌ها و موارد استفاده',
    '۱۷. کاربرد مهندسی و محدودیت عملی',
    '۱۸. تمرین تعاملی مرحله‌به‌مرحله با دریافت پاسخ',
    '۱۹. آزمون مفهومی و محاسباتی + مسیر جبرانی',
    '۲۰. خلاصه نکات کلیدی',
    '۲۱. واژه‌نامه دوزبانه',
    '۲۲. منابع معتبر و سطح‌بندی‌شده',
  ],
  qualityRubric100: [
    { key: 'scientificAccuracy', weight: 25, labelFa: 'صحت علمی و ریاضی (تعادل، قرارداد علامت، واحدها، کنترل جواب)', labelEn: 'Scientific & Mathematical Accuracy' },
    { key: 'pedagogicalDepth', weight: 20, labelFa: 'عمق آموزش و شروع واقعی از صفر به همراه مرور پیش‌نیاز', labelEn: 'Pedagogical Depth & From-Zero Progression' },
    { key: 'workedExamplesQuality', weight: 15, labelFa: 'کیفیت ۳ مثال حل‌شده سطح‌بندی‌شده و حل مرحله‌ای', labelEn: 'Leveled Worked Examples & Step Derivation' },
    { key: 'visualDiagrams', weight: 10, labelFa: 'تصاویر، FBD، نمودارهای محاسباتی واقعی و مقایسه کنار هم', labelEn: 'Visuals, FBDs & Computed Diagrams' },
    { key: 'interactivityFeedback', weight: 10, labelFa: 'تعامل مرحله‌ای، دریافت پاسخ، تشخیص خطا و راهنمای تطبیقی', labelEn: 'Stepwise Interactivity & Misconception Feedback' },
    { key: 'simulatorsComputation', weight: 10, labelFa: 'آزمایشگاه‌ها و حل‌گرهای قابل راستی‌آزمایی و اعتبارسنجی ورودی', labelEn: 'Verified Solvers & Virtual Labs' },
    { key: 'verifiedBibliography', weight: 5, labelFa: 'منابع معتبر علمی و تمایز آموزش از طراحی آیین‌نامه‌ای', labelEn: 'Verified References & Code Boundaries' },
    { key: 'uxAccessibility', weight: 5, labelFa: 'تجربه کاربری راست‌چین، موبایل، کنتراست و دسترس‌پذیری', labelEn: 'RTL UX, Mobile & Accessibility' },
  ],
  minimumReleaseThreshold: 85,
};

/**
 * Verified Bibliography & Open Resources Registry (Section 8 Rules Strictly Honored)
 * Any unverified ISBN/edition/deep URL is explicitly marked "نیازمند راستی‌آزمایی".
 */
export const FAC02_BIBLIOGRAPHY: AcademicBibliographyEntry[] = [
  {
    id: 'bib_hibbeler_sa',
    title: 'Structural Analysis',
    authorsOrOrg: 'R. C. Hibbeler',
    publisher: 'Pearson',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: 'نیازمند راستی‌آزمایی آخرین ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Introductory',
    topicsFa: 'مبانی، معینی، خرپا، تیر و قاب، خطوط تأثیر، کار مجازی، روش نیرو، شیب–افت، هاردی کراس و تحلیل ماتریسی مقدماتی',
    topicsEn: 'Determinate trusses/beams/frames, influence lines, virtual work, force method, slope-deflection, moment distribution, basic matrix stiffness',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.pearson.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_kassimali_sa',
    title: 'Structural Analysis & Matrix Analysis of Structures',
    authorsOrOrg: 'Aslam Kassimali',
    publisher: 'Cengage Learning',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'سازه‌های معین و نامعین و فرمول‌بندی دقیق تحلیل ماتریسی خرپا و قاب دوبعدی و سه‌بعدی',
    topicsEn: 'Classical structural analysis and systematic matrix analysis of 2D/3D trusses, beams, and frames',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.cengage.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_mcguire_msa',
    title: 'Matrix Structural Analysis',
    authorsOrOrg: 'William McGuire, Richard H. Gallagher, Ronald D. Ziemian',
    publisher: 'John Wiley & Sons',
    year: '2000 (چاپ دوم؛ نسخه‌های بعدی نیازمند راستی‌آزمایی)',
    edition: '2nd Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'تحلیل ماتریسی، سختی هندسی، تحلیل غیرخطی هندسی/مصالح و نرم‌افزار آموزشی MASTAN2',
    topicsEn: 'Matrix stiffness, geometric stiffness matrix, nonlinear analysis foundations, and MASTAN2 pedagogy',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.wiley.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_ghali_unified',
    title: 'Structural Analysis: A Unified Classical and Matrix Approach',
    authorsOrOrg: 'Amin Ghali, Adam M. Neville, Tom G. Brown',
    publisher: 'CRC Press (Taylor & Francis)',
    year: 'نیازمند راستی‌آزمایی سال ویرایش',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'یکپارچه‌سازی روش نیرو و جابه‌جایی، تحلیل پلاستیک، پایداری و اجزای محدود سازه‌ها',
    topicsEn: 'Unified flexibility/stiffness formulation, plastic analysis, stability, and structural FEM',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.routledge.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_timoshenko_stability',
    title: 'Theory of Structures & Theory of Elastic Stability',
    authorsOrOrg: 'S. P. Timoshenko, D. H. Young, J. M. Gere',
    publisher: 'McGraw-Hill / Dover',
    year: 'متون کلاسیک مرجع (نسخه چاپ جدید نیازمند راستی‌آزمایی)',
    edition: 'Classic Reference',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'مبانی کلاسیک سازه‌ها، قوس و کابل، پایداری الاستیک، کمانش اویلری و کمانش قاب‌ها',
    topicsEn: 'Classical theory of structures, arches, elastic stability, column and frame buckling',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.mheducation.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_chopra_dynamics',
    title: 'Dynamics of Structures: Theory and Applications to Earthquake Engineering',
    authorsOrOrg: 'Anil K. Chopra',
    publisher: 'Pearson',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'دینامیک SDOF/MDOF، انتگرال دوهامل، طیف پاسخ، تحلیل مودال، میرایی رایلی و پاسخ لرزه‌ای',
    topicsEn: 'SDOF/MDOF dynamics, Duhamel integral, response spectra, modal analysis, Rayleigh damping, and earthquake response',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.pearson.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_paz_dynamics',
    title: 'Structural Dynamics: Theory and Computation',
    authorsOrOrg: 'Mario Paz, Young H. Kim',
    publisher: 'Springer',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'محاسبات ماتریسی دینامیک سازه‌ها و الگوریتم‌های انتگرال‌گیری عددی زمانی',
    topicsEn: 'Matrix structural dynamics and numerical time-stepping algorithms',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://link.springer.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_bathe_fem',
    title: 'Finite Element Procedures',
    authorsOrOrg: 'Klaus-Jürgen Bathe',
    publisher: 'Prentice Hall / Watertown',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: '2nd Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'فرمول‌بندی اجزای محدود، توابع شکل، انتگرال‌گیری عددی گاوس، تحلیل غیرخطی و روش‌های حل',
    topicsEn: 'FEM variational formulation, shape functions, Gauss quadrature, nonlinear and eigenvalue procedures',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://ocw.mit.edu',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_zienkiewicz_fem',
    title: 'The Finite Element Method: Its Basis and Fundamentals',
    authorsOrOrg: 'O. C. Zienkiewicz, R. L. Taylor, J. Z. Zhu',
    publisher: 'Butterworth-Heinemann (Elsevier)',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'مبانی جامع اجزای محدود، المان تیر، صفحه، پوسته و تحلیل خطای گسسته‌سازی',
    topicsEn: 'Comprehensive FEM fundamentals, beams, plates, shells, and discretization error estimation',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.elsevier.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_cook_fem',
    title: 'Concepts and Applications of Finite Element Analysis',
    authorsOrOrg: 'Robert D. Cook, David S. Malkus, Michael E. Plesha, Robert J. Witt',
    publisher: 'John Wiley & Sons',
    year: 'نیازمند راستی‌آزمایی دقیق نسخه',
    edition: '4th Edition (نیازمند راستی‌آزمایی چاپ جدید)',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Undergraduate',
    topicsFa: 'کاربرد عملی FEM، المان‌های میله/تیر/پوسته، قفل‌شدگی برشی و کنترل نتایج نرم‌افزار',
    topicsEn: 'Practical FEM modeling, bar/beam/shell elements, shear locking, and software verification',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://www.wiley.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_przemieniecki_matrix',
    title: 'Theory of Matrix Structural Analysis',
    authorsOrOrg: 'J. S. Przemieniecki',
    publisher: 'McGraw-Hill / Dover',
    year: 'نیازمند راستی‌آزمایی سال چاپ مجدد',
    edition: 'Reprint Edition',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'تئوری ماتریس سختی، انعطاف‌پذیری و جرم سازگار و زیرساختارها',
    topicsEn: 'Matrix stiffness, flexibility, consistent mass matrices, and substructuring theory',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://store.doverpublications.com',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_menon_adv',
    title: 'Advanced Structural Analysis',
    authorsOrOrg: 'Devdas Menon',
    publisher: 'Narosa / Alpha Science',
    year: 'نیازمند راستی‌آزمایی دقیق سال',
    edition: 'نیازمند راستی‌آزمایی ویرایش',
    isbnOrDoi: 'نیازمند راستی‌آزمایی شابک',
    language: 'EN',
    level: 'Graduate / Code',
    topicsFa: 'تحلیل ماتریسی پیشرفته، تیرهای منحنی، قوس‌ها، پایداری و تحلیل پلاستیک',
    topicsEn: 'Advanced matrix methods, arches, curved beams, stability, and plastic analysis',
    sourceType: 'Textbook',
    accessType: 'Commercial Print/eBook',
    officialUrl: 'https://nptel.ac.in',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_mit_ocw',
    title: 'MIT OpenCourseWare — Structural Analysis & Mechanics Courses',
    authorsOrOrg: 'Massachusetts Institute of Technology (MIT OCW)',
    publisher: 'MIT OpenCourseWare',
    year: 'پورتال فعال',
    edition: 'Open Access Courseware',
    isbnOrDoi: 'پورتال رسمی آزاد (بدون شابک)',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'جزوه‌ها، ویدئوها و تکالیف آزاد دانشگاهی تحلیل سازه، ماتریسی و FEM (رایگان)',
    topicsEn: 'Free university lecture notes and assignments for structural mechanics, matrix methods, and FEM',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://ocw.mit.edu',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_nptel_sa',
    title: 'NPTEL — Structural Analysis I, II, Matrix Methods & Structural Dynamics',
    authorsOrOrg: 'IITs / NPTEL (India)',
    publisher: 'NPTEL',
    year: 'پورتال فعال',
    edition: 'Open Video & PDF Courses',
    isbnOrDoi: 'پورتال رسمی آزاد',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'دوره‌های رایگان و کامل تحلیل سازه معین، نامعین، ماتریسی و دینامیک سازه‌ها (دسترسی آزاد با ثبت‌نام اختیاری آزمون)',
    topicsEn: 'Free full-semester university courses covering Structural Analysis I/II, Matrix Methods, and Dynamics',
    sourceType: 'Open Courseware',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://nptel.ac.in',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_opensees_docs',
    title: 'OpenSees Documentation — Open System for Earthquake Engineering Simulation',
    authorsOrOrg: 'Pacific Earthquake Engineering Research Center (PEER / UC Berkeley)',
    publisher: 'UC Berkeley / PEER',
    year: 'مستندات رسمی به‌روز',
    edition: 'Online Technical Docs',
    isbnOrDoi: 'مستندات نرم‌افزاری رسمی',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'مدل‌سازی غیرخطی مصالح و هندسی، تاریخچه زمانی، تحلیل بارافزون و راستی‌آزمایی عددی (رایگان و متن‌باز)',
    topicsEn: 'Open-source finite-element framework for nonlinear static pushover and seismic time-history verification',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://opensees.berkeley.edu',
    verifiedDate: '2026-11-28',
  },
  {
    id: 'bib_asce_sei_nist',
    title: 'ASCE / SEI, NIST & NEHRP Seismic & Structural Technical Resources',
    authorsOrOrg: 'ASCE / SEI / NIST / FEMA (NEHRP)',
    publisher: 'ASCE & US Federal Agencies',
    year: 'مستندات رسمی',
    edition: 'Portal & Technical Briefs',
    isbnOrDoi: 'پورتال سازمانی رسمی',
    language: 'EN',
    level: 'Reference Portal',
    topicsFa: 'راهنماهای فنی تحلیل لرزه‌ای غیرخطی (NIST/NEHRP رایگان) در کنار استانداردهای ASCE/SEI (دسترسی اشتراکی/خرید)',
    topicsEn: 'Free NIST/FEMA NEHRP seismic analysis guides alongside subscription-based ASCE/SEI standards',
    sourceType: 'Official Agency Portal',
    accessType: 'Official Free / Open Access',
    officialUrl: 'https://www.nist.gov',
    verifiedDate: '2026-11-28',
  },
];

export const FAC02_STANDARDS_FAMILIES: Fac02StandardFamilyNote[] = [
  {
    id: 'std_asce7',
    codeFamily: 'ASCE/SEI 7',
    jurisdictionFa: 'ایالات متحده و مرجع بین‌المللی بارگذاری',
    jurisdictionEn: 'USA / International Load Reference',
    scopeFa: 'تعیین بارهای مرده، زنده، باد، برف، زلزله و ترکیب بارها برای تحلیل سازه‌ها (دسترسی پولی/اشتراکی).',
    scopeEn: 'Minimum design loads (dead, live, wind, snow, seismic) and load combinations (commercial standard).',
    verificationNoteFa: 'شماره ویرایش معتبر هنگام پروژه واقعی (مثلاً 7-16 یا 7-22) باید توسط مهندس مسئول بررسی شود.',
    verificationNoteEn: 'Applicable edition (e.g., 7-16 vs. 7-22) must be verified per local jurisdiction.',
  },
  {
    id: 'std_aisc360_aci318',
    codeFamily: 'AISC 360 & ACI 318',
    jurisdictionFa: 'طراحی سازه‌های فولادی و بتن مسلح (تفاوت با تحلیل)',
    jurisdictionEn: 'Steel & Reinforced Concrete Design Standards',
    scopeFa: 'نحوه استفاده از خروجی‌های تحلیل سازه (نیروها، ضرایب $P\\text{-}\\Delta$ و لاغری) برای کنترل مقاومت اعضای فولادی و بتنی.',
    scopeEn: 'Design specifications consuming structural analysis demands (stability checks, capacity ratios).',
    verificationNoteFa: 'تحلیل سازه جایگزین کنترل ضوابط طراحی و جزئیات اجرایی در این استانداردها نیست.',
    verificationNoteEn: 'Analysis forces do not replace code-specific member resistance and detailing checks.',
  },
  {
    id: 'std_eurocode',
    codeFamily: 'Eurocode (EN 1990 & EN 1991)',
    jurisdictionFa: 'اتحادیه اروپا',
    jurisdictionEn: 'European Union Structural Eurocodes',
    scopeFa: 'مبانی طراحی سازه‌ها (EN 1990)، حالات حدی بهره‌برداری و نهایی، و بارهای وارد بر سازه (EN 1991).',
    scopeEn: 'Basis of structural design (EN 1990) and actions on structures (EN 1991).',
    verificationNoteFa: 'مقادیر ضرایب ملی در National Annex هر کشور باید کنترل شود؛ نیازمند راستی‌آزمایی پیوست ملی.',
    verificationNoteEn: 'National Annex parameters vary by country and require verification.',
  },
  {
    id: 'std_iran_mabahes',
    codeFamily: 'مقررات ملی ساختمان ایران (مباحث ۶، ۹، ۱۰ و آیین‌نامه ۲۸۰۰)',
    jurisdictionFa: 'ایران (وزارت راه و شهرسازی / مرکز تحقیقات)',
    jurisdictionEn: 'Iranian National Building Codes (INBC)',
    scopeFa: 'مبحث ۶ (بارهای وارد بر ساختمان)، مبحث ۹ (طرح و اجرای ساختمان‌های بتن آرمه)، مبحث ۱۰ (ساختمان‌های فولادی) و استاندارد ۲۸۰۰ (طراحی ساختمان‌ها در برابر زلزله).',
    scopeEn: 'Loads (Part 6), Concrete (Part 9), Steel (Part 10), and Iranian Seismic Standard 2800.',
    verificationNoteFa: 'در پروژه‌های واقعی، آخرین ویرایش ابلاغ‌شده رسمی و کنترل مهندس دارای پروانه اشتغال الزامی است.',
    verificationNoteEn: 'Always verify the latest officially mandated edition and obtain licensed engineer review for real projects.',
  },
];
