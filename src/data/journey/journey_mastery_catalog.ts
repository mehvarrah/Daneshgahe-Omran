import type { FacultyId } from '../university_faculties';
import type { Pair } from '../journey';

export type MasteryLevelId =
  | 'needs_assessment'
  | 'familiarity'
  | 'conceptual'
  | 'problem_solving'
  | 'engineering_application'
  | 'durable_mastery';

export interface MasteryLevelSpec {
  id: MasteryLevelId;
  rank: number;
  label: Pair;
  shortLabel: Pair;
  criteria: Pair;
}

export const MASTERY_LEVELS: readonly MasteryLevelSpec[] = [
  {
    id: 'needs_assessment',
    rank: 0,
    label: ['نیاز به سنجش بیشتر', 'Needs More Assessment'],
    shortLabel: ['نیاز به سنجش', 'Assess'],
    criteria: [
      'شواهد کافی وجود ندارد (پاسخ تکی، پاسخ حدسی خیلی سریع یا فقط پاسخ با راهنما).',
      'Insufficient independent evidence (single attempt, rushed guess, or hint-only).',
    ],
  },
  {
    id: 'familiarity',
    rank: 1,
    label: ['سطح ۱ · آشنایی', 'Level 1 · Familiarity'],
    shortLabel: ['آشنایی', 'Familiarity'],
    criteria: [
      'حداقل یک مواجههٔ موفق یا حل با راهنما؛ هنوز حل مستقل تأیید نشده است.',
      'Initial exposure or guided solve; independent mastery not yet confirmed.',
    ],
  },
  {
    id: 'conceptual',
    rank: 2,
    label: ['سطح ۲ · درک مفهوم', 'Level 2 · Conceptual'],
    shortLabel: ['درک مفهوم', 'Conceptual'],
    criteria: [
      'حداقل یک پاسخ درست مستقل (بدون راهنما و غیرحدسی) روی مفاهیم پایه.',
      'At least one independent, non-guessed correct response on core concepts.',
    ],
  },
  {
    id: 'problem_solving',
    rank: 3,
    label: ['سطح ۳ · حل مسئله', 'Level 3 · Problem Solving'],
    shortLabel: ['حل مسئله', 'Problem Solving'],
    criteria: [
      'حداقل ۲ مسئلهٔ مستقلِ متفاوت بدون راهنما با دقت قابل‌اتکا (بدون خطای بازنشده).',
      'At least 2 distinct problems solved independently without hints or open lapses.',
    ],
  },
  {
    id: 'engineering_application',
    rank: 4,
    label: ['سطح ۴ · کاربرد مهندسی', 'Level 4 · Engineering Application'],
    shortLabel: ['کاربرد مهندسی', 'Application'],
    criteria: [
      'حل مستقل مسائل چندمرحله‌ای یا انتقال (آزمایش تعاملی/کاربردی) بدون خطای واحد و علامت.',
      'Independent solution of multi-step/transfer problems without unit or sign errors.',
    ],
  },
  {
    id: 'durable_mastery',
    rank: 5,
    label: ['سطح ۵ · تسلط پایدار', 'Level 5 · Durable Mastery'],
    shortLabel: ['تسلط پایدار', 'Durable Mastery'],
    criteria: [
      'حل مستقل یک مسئلهٔ تازه پس از فاصلهٔ زمانی (حداقل ۲۴ ساعت) با پایداری FSRS و بدون فراموشی اخیر. امتیاز XP به‌تنهایی معیار تسلط نیست.',
      'Independent solve of a fresh item after a >= 24h time gap with FSRS stability and no recent lapse. XP alone never grants mastery.',
    ],
  },
];

export const MASTERY_LEVEL_MAP: Readonly<Record<MasteryLevelId, MasteryLevelSpec>> =
  Object.fromEntries(MASTERY_LEVELS.map((lvl) => [lvl.id, lvl])) as Record<
    MasteryLevelId,
    MasteryLevelSpec
  >;

export type MistakeCategoryId =
  | 'conceptual'
  | 'calculation'
  | 'unit'
  | 'sign'
  | 'formula_selection'
  | 'prerequisite'
  | 'time';

export type MistakeCategoryOrUnknown = MistakeCategoryId | 'unknown';

export interface MistakeCategorySpec {
  id: MistakeCategoryId;
  label: Pair;
  description: Pair;
  remedialTip: Pair;
}

export const MISTAKE_CATEGORIES: readonly MistakeCategorySpec[] = [
  {
    id: 'conceptual',
    label: ['خطای مفهومی', 'Conceptual'],
    description: [
      'برداشت نادرست از رفتار فیزیکی سازه، خاک یا سیال.',
      'Misunderstanding of underlying physical or structural behavior.',
    ],
    remedialTip: [
      'ابتدا نمودار جسم آزاد و خلاصهٔ درس را بدون فرمول مرور کن.',
      'Review the physical diagram and lesson summary before plugging numbers.',
    ],
  },
  {
    id: 'calculation',
    label: ['خطای محاسباتی', 'Calculation'],
    description: [
      'روش درست بود اما در عددگذاری یا عملیات جبری اشتباه شد.',
      'Right method, but arithmetic or substitution slipped.',
    ],
    remedialTip: [
      'محاسبه را با مرتبهٔ بزرگی (تخمین سریع) کنترل کن.',
      'Sanity-check the order of magnitude before submitting.',
    ],
  },
  {
    id: 'unit',
    label: ['خطای واحد (SI)', 'SI Unit'],
    description: [
      'جابه‌جایی kN با kN·m، MPa با kPa یا فراموشی ضریب تبدیل mm به m.',
      'Mixing kN with kN·m, MPa with kPa, or missing mm-to-m conversions.',
    ],
    remedialTip: [
      'پیش از محاسبه همهٔ ورودی‌ها را به N و mm یا kN و m هم‌واحد کن.',
      'Normalize all inputs to consistent N/mm or kN/m units first.',
    ],
  },
  {
    id: 'sign',
    label: ['خطای علامت', 'Sign Convention'],
    description: [
      'جهت بردار، لنگر ساعت‌گرد/پادساعت‌گرد یا کشش/فشار برعکس گرفته شد.',
      'Inverted vector direction, moment sign, or tension/compression sign.',
    ],
    remedialTip: [
      'قرارداد علامت (+x، +y، +M) را کنار مسئله بنویس و جهت هر نیرو را تطبیق بده.',
      'Write the (+x, +y, +M) convention explicitly beside each equation.',
    ],
  },
  {
    id: 'formula_selection',
    label: ['انتخاب فرمول', 'Formula Selection'],
    description: [
      'استفاده از فرمول حالت دیگر (مثلاً wL²/8 برای بار نقطه‌ای یا مساحت به‌جای ممان اینرسی).',
      'Applying a formula from a different case (e.g., wL²/8 for a point load).',
    ],
    remedialTip: [
      'فروض هر فرمول (نوع بار، شرایط مرزی، الاستیک/پلاستیک) را بررسی کن.',
      'Verify boundary conditions and load type before selecting a formula.',
    ],
  },
  {
    id: 'prerequisite',
    label: ['ضعف پیش‌نیاز', 'Prerequisite Gap'],
    description: [
      'گام قبلی (مثل تعادل استاتیکی یا مثلثات/هندسه) نیاز به تقویت دارد.',
      'An earlier foundation skill (such as equilibrium or geometry) needs reinforcement.',
    ],
    remedialTip: [
      'یک تمرین ۵ دقیقه‌ای از مهارت پیش‌نیاز انجام بده و سپس برگرد.',
      'Complete one focused 5-minute drill on the prerequisite skill first.',
    ],
  },
  {
    id: 'time',
    label: ['فشار زمان و عجله', 'Time / Rushed'],
    description: [
      'به دلیل کمبود وقت یا شتاب‌زدگی صورت سؤال کامل خوانده نشد.',
      'Rushed reading or time pressure led to a preventable slip.',
    ],
    remedialTip: [
      'ابتدا داده‌ها و خواسته را علامت بزن، سپس در راند سرعتی زمان‌بندی را تمرین کن.',
      'Mark given data and target unit first, then build pace in Speed Rounds.',
    ],
  },
];

export const MISTAKE_CATEGORY_MAP: Readonly<Record<MistakeCategoryId, MistakeCategorySpec>> =
  Object.fromEntries(MISTAKE_CATEGORIES.map((c) => [c.id, c])) as Record<
    MistakeCategoryId,
    MistakeCategorySpec
  >;

export interface PlacementQuestionSpec {
  id: string;
  tier: 1 | 2 | 3;
  tierLabel: Pair;
  prompt: Pair;
  options: [string[], string[]]; // [faOptions, enOptions]
  correctIndex: number;
  expectedMinMs: number;
  hint: Pair;
  explanation: Pair;
  likelyErrorCategory: MistakeCategoryId;
}

export interface PlacementSkillDomain {
  skillId: string;
  missionId: string;
  interactiveExerciseId?: string;
  facultyId: FacultyId;
  lessonUrl: string;
  title: Pair;
  prerequisiteSkillIds: string[];
  questions: PlacementQuestionSpec[];
}

export const PLACEMENT_SKILL_DOMAINS: readonly PlacementSkillDomain[] = [
  {
    skillId: 'skill_statics_equilibrium',
    missionId: 'f1_equilibrium',
    interactiveExerciseId: 'ex_statics_beam_6m',
    facultyId: 'fac01',
    lessonUrl: '#/faculty/fac01?lesson=f1_equilibrium',
    title: ['تعادل استاتیکی و واکنش تکیه‌گاه‌ها', 'Static Equilibrium & Support Reactions'],
    prerequisiteSkillIds: [],
    questions: [
      {
        id: 'pl_eq_t1',
        tier: 1,
        tierLabel: ['سطح پایه (مفهوم)', 'Tier 1 (Concept)'],
        prompt: [
          'برای آنکه یک تیر سادهٔ افقی در صفحه هم پایدار باشد و هم از خارج معین استاتیکی، چه ترکیبی از تکیه‌گاه‌ها لازم است؟',
          'Which support combination makes a horizontal beam both stable and externally statically determinate?',
        ],
        options: [
          ['یک مفصل و یک غلتک (۳ مجهول)', 'دو غلتک (۲ مجهول)', 'دو مفصل (۴ مجهول)', 'دو گیردار (۶ مجهول)'],
          ['One pin and one roller (3 unknowns)', 'Two rollers (2 unknowns)', 'Two pins (4 unknowns)', 'Two fixed supports (6 unknowns)'],
        ],
        correctIndex: 0,
        expectedMinMs: 2200,
        hint: [
          'در صفحه ۳ معادلهٔ تعادل (∑Fx=0، ∑Fy=0، ∑M=0) داریم و باید حرکت افقی مهار شود.',
          '2D equilibrium provides 3 equations (ΣFx, ΣFy, ΣM) and requires horizontal restraint.',
        ],
        explanation: [
          'یک مفصل (۲ مجهول) + یک غلتک (۱ مجهول) دقیقاً ۳ مجهول مستقل و پایدار می‌سازد.',
          'One pin (2 reactions) + one roller (1 reaction) gives 3 independent, stable unknowns.',
        ],
        likelyErrorCategory: 'conceptual',
      },
      {
        id: 'pl_eq_t2',
        tier: 2,
        tierLabel: ['سطح میانی (محاسبه)', 'Tier 2 (Solve)'],
        prompt: [
          'تیر سادهٔ ۶ متری بار قائم $P = 12\\,\\text{kN}$ را در فاصلهٔ $a = 2\\,\\text{m}$ از تکیه‌گاه A تحمل می‌کند. واکنش قائم $R_{Ay}$ چقدر است؟',
          'A 6 m simply supported beam carries a downward load $P = 12\\,\\text{kN}$ at $a = 2\\,\\text{m}$ from support A. What is $R_{Ay}$?',
        ],
        options: [
          ['8 kN رو به بالا', '4 kN رو به بالا', '6 kN رو به بالا', '12 kN·m'],
          ['8 kN upward', '4 kN upward', '6 kN upward', '12 kN·m'],
        ],
        correctIndex: 0,
        expectedMinMs: 3200,
        hint: [
          'از لنگرگیری حول B داریم: R_Ay = P·b / L که در آن b = 6 − 2 = 4 m است.',
          'Take moments about B: R_Ay = P·b / L where b = 6 − 2 = 4 m.',
        ],
        explanation: [
          'چون بار به A نزدیک‌تر است، سهم بزرگ‌تر به A می‌رسد: R_Ay = (12 × 4) / 6 = 8 kN و R_By = 4 kN.',
          'Because the load is closer to A, A carries the larger share: R_Ay = (12 × 4) / 6 = 8 kN.',
        ],
        likelyErrorCategory: 'calculation',
      },
      {
        id: 'pl_eq_t3',
        tier: 3,
        tierLabel: ['سطح انتقال (کاربرد)', 'Tier 3 (Transfer)'],
        prompt: [
          'در همان تیر ۶ متری با بار $P = 12\\,\\text{kN}$ در فاصلهٔ $a = 2\\,\\text{m}$ از A، بیشینهٔ لنگر خمشی مثبت چقدر و کجاست؟',
          'For the same 6 m beam with $P = 12\\,\\text{kN}$ at $a = 2\\,\\text{m}$ from A, what and where is the peak positive moment?',
        ],
        options: [
          ['16 kN·m در x = 2 m', '18 kN·m در x = 3 m', '24 kN·m در x = 2 m', '16 kN در x = 2 m'],
          ['16 kN·m at x = 2 m', '18 kN·m at x = 3 m', '24 kN·m at x = 2 m', '16 kN at x = 2 m'],
        ],
        correctIndex: 0,
        expectedMinMs: 3200,
        hint: [
          'بیشینهٔ لنگر زیر بار نقطه‌ای برابر M_max = R_Ay · a = P·a·b / L با واحد kN·m است.',
          'Peak moment under a point load is M_max = R_Ay · a = P·a·b / L in kN·m.',
        ],
        explanation: [
          'M_max = 8 kN × 2 m = 16 kN·m دقیقاً زیر بار در x = 2 m (واحد لنگر kN·m است نه kN).',
          'M_max = 8 kN × 2 m = 16 kN·m directly under the load at x = 2 m (unit is kN·m).',
        ],
        likelyErrorCategory: 'unit',
      },
    ],
  },
  {
    skillId: 'skill_stress_units',
    missionId: 'stress',
    interactiveExerciseId: 'ex_symbol_unit_match',
    facultyId: 'fac01',
    lessonUrl: '#/faculty/fac01?lesson=f1_statics_basics',
    title: ['تنش نرمال و تبدیل واحدهای SI', 'Axial Stress & SI Unit Consistency'],
    prerequisiteSkillIds: ['skill_statics_equilibrium'],
    questions: [
      {
        id: 'pl_st_t1',
        tier: 1,
        tierLabel: ['سطح پایه (واحد)', 'Tier 1 (Unit)'],
        prompt: [
          'در محاسبات سازه‌ای، کدام تساوی واحد SI دقیقاً درست است؟',
          'In structural calculations, which SI unit identity is exact?',
        ],
        options: [
          ['1 MPa = 1 N/mm²', '1 MPa = 1 kN/m²', '1 kN·m = 10³ N·mm', '1 GPa = 100 MPa'],
          ['1 MPa = 1 N/mm²', '1 MPa = 1 kN/m²', '1 kN·m = 10³ N·mm', '1 GPa = 100 MPa'],
        ],
        correctIndex: 0,
        expectedMinMs: 2000,
        hint: [
          '1 MPa = 10⁶ N/m² و هر متر مربع 10⁶ میلی‌متر مربع است.',
          '1 MPa = 10⁶ N/m² and 1 m² = 10⁶ mm².',
        ],
        explanation: [
          '10⁶ N / 10⁶ mm² = 1 N/mm² = 1 MPa. همچنین 1 kN·m = 10⁶ N·mm است.',
          '10⁶ N / 10⁶ mm² = 1 N/mm² = 1 MPa, and 1 kN·m = 10⁶ N·mm.',
        ],
        likelyErrorCategory: 'unit',
      },
      {
        id: 'pl_st_t2',
        tier: 2,
        tierLabel: ['سطح میانی (محاسبه)', 'Tier 2 (Solve)'],
        prompt: [
          'میله‌ای با سطح مقطع $A = 500\\,\\text{mm}^2$ زیر نیروی کششی $P = 100\\,\\text{kN}$ قرار دارد. تنش نرمال چقدر است؟',
          'A bar of area $A = 500\\,\\text{mm}^2$ carries an axial tensile force $P = 100\\,\\text{kN}$. What is the normal stress?',
        ],
        options: [
          ['200 MPa', '0.2 MPa', '20 MPa', '50 MPa'],
          ['200 MPa', '0.2 MPa', '20 MPa', '50 MPa'],
        ],
        correctIndex: 0,
        expectedMinMs: 3000,
        hint: [
          'ابتدا 100 kN را به نیوتن تبدیل کن (100,000 N) و سپس بر 500 mm² تقسیم کن.',
          'Convert 100 kN to 100,000 N first, then divide by 500 mm².',
        ],
        explanation: [
          'σ = (100 × 10³ N) / 500 mm² = 200 N/mm² = 200 MPa.',
          'σ = (100 × 10³ N) / 500 mm² = 200 N/mm² = 200 MPa.',
        ],
        likelyErrorCategory: 'unit',
      },
      {
        id: 'pl_st_t3',
        tier: 3,
        tierLabel: ['سطح انتقال (کشف خطا)', 'Tier 3 (Transfer)'],
        prompt: [
          'تیر با $M = 12\\,\\text{kN}\\cdot\\text{m}$ و مدول مقطع $S = 200\\times 10^3\\,\\text{mm}^3$ چه بیشینهٔ تنش خمشی دارد؟',
          'What is the peak bending stress for $M = 12\\,\\text{kN}\\cdot\\text{m}$ and section modulus $S = 200\\times 10^3\\,\\text{mm}^3$?',
        ],
        options: [
          ['60 MPa', '0.06 MPa', '6 MPa', '600 MPa'],
          ['60 MPa', '0.06 MPa', '6 MPa', '600 MPa'],
        ],
        correctIndex: 0,
        expectedMinMs: 3200,
        hint: [
          'تبدیل kN·m به N·mm ضرب در 10⁶ دارد: M = 12 × 10⁶ N·mm.',
          'Converting kN·m to N·mm multiplies by 10⁶: M = 12 × 10⁶ N·mm.',
        ],
        explanation: [
          'σ_max = (12 × 10⁶ N·mm) / (200 × 10³ mm³) = 60 MPa.',
          'σ_max = (12 × 10⁶ N·mm) / (200 × 10³ mm³) = 60 MPa.',
        ],
        likelyErrorCategory: 'unit',
      },
    ],
  },
  {
    skillId: 'skill_bending_deflection',
    missionId: 'bending',
    interactiveExerciseId: 'ex_deflection_prediction',
    facultyId: 'fac02',
    lessonUrl: '#/faculty/fac02?lesson=f2_det_beams_nvm',
    title: ['خمش، تار کششی و تغییر شکل تیرها', 'Bending, Tension Fiber & Deflection'],
    prerequisiteSkillIds: ['skill_statics_equilibrium', 'skill_stress_units'],
    questions: [
      {
        id: 'pl_bd_t1',
        tier: 1,
        tierLabel: ['سطح پایه (مفهوم)', 'Tier 1 (Concept)'],
        prompt: [
          'در یک تیر طره (کنسول) که زیر بار ثقلی رو به پایین قرار دارد، کدام تار تحت کشش است؟',
          'In a cantilever beam carrying a downward gravity load, which fiber is in tension?',
        ],
        options: [
          ['تار بالایی (آرماتور اصلی در بالا)', 'تار پایینی', 'هر دو تار در فشارند', 'تار خنثی بیشترین کشش را دارد'],
          ['Top fiber (main rebar on top)', 'Bottom fiber', 'Both fibers are in compression', 'Neutral axis has peak tension'],
        ],
        correctIndex: 0,
        expectedMinMs: 2200,
        hint: [
          'تیر طره رو به پایین خم می‌شود (تحدب رو به بالا / لنگر منفی).',
          'A downward-loaded cantilever hogs downward (negative bending moment).',
        ],
        explanation: [
          'انحنای منفی (hogging) تار بالایی را می‌کشد و تار پایینی را می‌فشارد.',
          'Negative (hogging) curvature stretches the top fiber and compresses the bottom fiber.',
        ],
        likelyErrorCategory: 'sign',
      },
      {
        id: 'pl_bd_t2',
        tier: 2,
        tierLabel: ['سطح میانی (فرمول)', 'Tier 2 (Formula)'],
        prompt: [
          'اگر طول مؤثر یک ستون لاغر ($KL$) دو برابر شود، بار بحرانی کمانش الاستیک اوئلر ($P_{\\text{cr}}$) چگونه تغییر می‌کند؟',
          'If a slender column’s effective length ($KL$) doubles, how does its Euler buckling load ($P_{\\text{cr}}$) change?',
        ],
        options: [
          ['یک‌چهارم می‌شود (۱/۴)', 'نصف می‌شود (۱/۲)', 'دو برابر می‌شود', 'تغییر نمی‌کند'],
          ['Drops to one-quarter (1/4)', 'Halves (1/2)', 'Doubles', 'Stays unchanged'],
        ],
        correctIndex: 0,
        expectedMinMs: 2800,
        hint: [
          'در فرمول اوئلر P_cr = π²EI / (KL)² طول مؤثر در مخرج به توان ۲ است.',
          'In P_cr = π²EI / (KL)², effective length is squared in the denominator.',
        ],
        explanation: [
          'چون P_cr با (KL)² نسبت عکس دارد، دو برابر شدن KL ظرفیت کمانش را ۱/۴ می‌کند.',
          'Since P_cr scales as 1/(KL)², doubling KL divides buckling capacity by 4.',
        ],
        likelyErrorCategory: 'formula_selection',
      },
      {
        id: 'pl_bd_t3',
        tier: 3,
        tierLabel: ['سطح انتقال (کاربرد)', 'Tier 3 (Transfer)'],
        prompt: [
          'در تیر ساده زیر بار گستردهٔ یکنواخت $w$ در کل دهانه $L$، شکل نمودار لنگر خمشی و بیشینهٔ آن کدام است؟',
          'For a simply supported beam under uniform distributed load $w$ over span $L$, what are the BMD shape and peak?',
        ],
        options: [
          ['سهمی مثبت با بیشینهٔ wL²/8 در وسط دهانه', 'مثلث مثبت با بیشینهٔ wL/4', 'سهمی منفی با بیشینهٔ wL²/2', 'مستطیل ثابت'],
          ['Positive parabola peaking at wL²/8 at midspan', 'Positive triangle peaking at wL/4', 'Negative parabola peaking at wL²/2', 'Constant rectangle'],
        ],
        correctIndex: 0,
        expectedMinMs: 3000,
        hint: [
          'برش زیر بار گسترده خطی است، پس انتگرال آن (لنگر) سهمی درجه ۲ می‌شود.',
          'Shear is linear under UDL, so its integral (moment) is parabolic.',
        ],
        explanation: [
          'برای بار گسترده روی تیر ساده، نمودار لنگر سهمی مثبت با بیشینهٔ wL²/8 در x = L/2 است.',
          'Under UDL on a simply supported beam, BMD is a positive parabola peaking at wL²/8.',
        ],
        likelyErrorCategory: 'formula_selection',
      },
    ],
  },
  {
    skillId: 'skill_geotech_effective_stress',
    missionId: 'pressure',
    interactiveExerciseId: 'ex_solution_completion',
    facultyId: 'fac03',
    lessonUrl: '#/faculty/fac03?lesson=f3_effective_stress',
    title: ['تنش مؤثر و طبقه‌بندی خاک (USCS)', 'Effective Stress & USCS Soil Classification'],
    prerequisiteSkillIds: ['skill_stress_units'],
    questions: [
      {
        id: 'pl_gt_t1',
        tier: 1,
        tierLabel: ['سطح پایه (مفهوم)', 'Tier 1 (Concept)'],
        prompt: [
          'در سیستم طبقه‌بندی متحد خاک (USCS)، کدام الک مرز خاک درشت‌دانه و ریزدانه (لای و رس) است؟',
          'In USCS, which sieve separates coarse-grained soils from fine-grained soils (silt & clay)?',
        ],
        options: [
          ['الک شماره ۲۰۰ (0.075 mm)', 'الک شماره ۴ (4.75 mm)', 'الک شماره ۱۰ (2.00 mm)', 'الک شماره ۴۰ (0.425 mm)'],
          ['Sieve No. 200 (0.075 mm)', 'Sieve No. 4 (4.75 mm)', 'Sieve No. 10 (2.00 mm)', 'Sieve No. 40 (0.425 mm)'],
        ],
        correctIndex: 0,
        expectedMinMs: 2200,
        hint: [
          'ذرات ریزتر از ۷۵ میکرون (0.075 mm) ریزدانه محسوب می‌شوند.',
          'Particles finer than 75 µm (0.075 mm) are classified as fines.',
        ],
        explanation: [
          'الک شماره ۲۰۰ (0.075 mm) مرز درشت‌دانه/ریزدانه و الک شماره ۴ (4.75 mm) مرز شن/ماسه است.',
          'Sieve No. 200 (0.075 mm) is the coarse/fine boundary; No. 4 (4.75 mm) splits gravel and sand.',
        ],
        likelyErrorCategory: 'conceptual',
      },
      {
        id: 'pl_gt_t2',
        tier: 2,
        tierLabel: ['سطح میانی (محاسبه)', 'Tier 2 (Solve)'],
        prompt: [
          'در عمق $5\\,\\text{m}$ از ماسهٔ اشباع با $\\gamma_{\\text{sat}}=20\\,\\text{kN/m}^3$ و سطح آب هم‌تراز زمین ($\\gamma_w=10\\,\\text{kN/m}^3$)، تنش مؤثر $\\sigma\'$ چقدر است؟',
          'At $5\\,\\text{m}$ depth in saturated sand ($\\gamma_{\\text{sat}}=20\\,\\text{kN/m}^3$) with water at the surface ($\\gamma_w=10\\,\\text{kN/m}^3$), what is $\\sigma\'$?',
        ],
        options: [
          ['50 kPa', '100 kPa', '150 kPa', '10 kPa'],
          ['50 kPa', '100 kPa', '150 kPa', '10 kPa'],
        ],
        correctIndex: 0,
        expectedMinMs: 3000,
        hint: [
          'طبق اصل ترزاقی: σ′ = σ − u = (20×5) − (10×5).',
          'By Terzaghi’s principle: σ′ = σ − u = (20×5) − (10×5).',
        ],
        explanation: [
          'تنش کل ۱۰۰ kPa و فشار آب حفره‌ای ۵۰ kPa است؛ بنابراین σ′ = 100 − 50 = 50 kPa.',
          'Total stress is 100 kPa and pore pressure is 50 kPa, leaving σ′ = 50 kPa.',
        ],
        likelyErrorCategory: 'sign',
      },
      {
        id: 'pl_gt_t3',
        tier: 3,
        tierLabel: ['سطح انتقال (کاربرد)', 'Tier 3 (Transfer)'],
        prompt: [
          'اگر سطح آب زیرزمینی ۲ متر پایین‌تر برود (از سطح زمین به عمق ۲ متر)، تنش مؤثر در عمق ۵ متر چه تغییری می‌کند؟',
          'If the groundwater table drops by 2 m (from the surface to 2 m depth), what happens to effective stress at 5 m depth?',
        ],
        options: [
          ['افزایش می‌یابد (نشست تحکیمی ممکن است رخ دهد)', 'کاهش می‌یابد', 'تغییری نمی‌کند', 'صفر می‌شود'],
          ['Increases (may trigger consolidation settlement)', 'Decreases', 'Remains unchanged', 'Drops to zero'],
        ],
        correctIndex: 0,
        expectedMinMs: 2800,
        hint: [
          'با افت سطح آب، فشار آب حفره‌ای u کم می‌شود، پس σ′ = σ − u بالا می‌رود.',
          'Lowering the water table reduces pore pressure u, increasing σ′ = σ − u.',
        ],
        explanation: [
          'کاهش فشار آب حفره‌ای u باعث افزایش تنش مؤثر σ′ می‌شود و در لایه‌های رسی نشست ایجاد می‌کند.',
          'Lower pore pressure increases effective stress σ′, which drives consolidation in clays.',
        ],
        likelyErrorCategory: 'conceptual',
      },
    ],
  },
];

export type StudySessionModeId =
  | 'daily'
  | 'deep'
  | 'quick_review'
  | 'mistake_repair'
  | 'speed'
  | 'free'
  | 'execution'
  | 'arshad';

export interface StudySessionModeSpec {
  id: StudySessionModeId;
  title: Pair;
  subtitle: Pair;
  estimatedMinutes: number;
  badge: Pair;
}

export const SESSION_MODES_CATALOG: readonly StudySessionModeSpec[] = [
  {
    id: 'daily',
    title: ['جلسهٔ روزانه', 'Daily Session'],
    subtitle: ['پیشنهاد هوشمند امروز در حدود ۵ دقیقه برای حفظ تداوم.', 'Today’s ~5-minute smart step to build steady momentum.'],
    estimatedMinutes: 5,
    badge: ['روزانه', 'Daily'],
  },
  {
    id: 'deep',
    title: ['جلسهٔ عمیق', 'Deep Focus'],
    subtitle: ['حل چندمسئله‌ای متمرکز برای ارتقای سطح از آشنایی به حل مسئله.', 'Multi-problem deep drill to move from Familiarity to Problem Solving.'],
    estimatedMinutes: 12,
    badge: ['عمیق', 'Deep'],
  },
  {
    id: 'quick_review',
    title: ['مرور سریع FSRS', 'Quick FSRS Review'],
    subtitle: ['مرور هوشمند کارت‌های موعددار برای رسیدن به تسلط پایدار.', 'Review due FSRS cards to cement Durable Mastery over time.'],
    estimatedMinutes: 4,
    badge: ['مرور', 'FSRS'],
  },
  {
    id: 'mistake_repair',
    title: ['رفع اشکال هدفمند', 'Mistake Repair'],
    subtitle: ['تمرین جبرانی دقیق روی اشتباه‌های ثبت‌شده در دفترچه.', 'Targeted remedial repair drawn directly from your Mistake Notebook.'],
    estimatedMinutes: 6,
    badge: ['جبرانی', 'Repair'],
  },
  {
    id: 'speed',
    title: ['تمرین سرعتی', 'Speed Round'],
    subtitle: ['چالش زمان‌دار برای کنترل استرس وقت و کاهش خطای عجله.', 'Timed challenge to train pacing and cut rushed mistakes.'],
    estimatedMinutes: 5,
    badge: ['سرعتی', 'Timed'],
  },
  {
    id: 'free',
    title: ['تمرین آزاد شاخه‌ها', 'Free Exploration'],
    subtitle: ['انتخاب آزاد از شاخه‌های خاک، آب، راه، سازه بدون قفل اجباری.', 'Jump freely into Soil, Water, Roads, or Structures with no lock.'],
    estimatedMinutes: 8,
    badge: ['آزاد', 'Open'],
  },
  {
    id: 'execution',
    title: ['آزمایشگاه اجرایی و کارگاه', 'Interactive & Field Lab'],
    subtitle: ['تیر ۶ متری، دیتیل اتصال، الک USCS و تصمیم کارگاهی ACI 305.', '6 m beam statics, steel joints, USCS sieves, and site ACI 305 calls.'],
    estimatedMinutes: 7,
    badge: ['اجرایی', 'Lab'],
  },
  {
    id: 'arshad',
    title: ['آزمون و بانک کنکور ارشد', 'M.Sc. Konkoor 1264'],
    subtitle: ['دفترچه‌های رسمی ۱۳۹۴ تا ۱۴۰۵ با نمرهٔ منفی ۳:۱ و تحلیل معکوس.', 'Official 1394–1405 booklets with 3:1 negative marking and analytics.'],
    estimatedMinutes: 15,
    badge: ['ارشد', 'Exam'],
  },
];
