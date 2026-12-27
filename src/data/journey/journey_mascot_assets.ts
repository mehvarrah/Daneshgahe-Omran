import type { Pair } from '../journey';
import type { MistakeCategoryId } from './journey_mastery_catalog';

export const OMRAN_C_ASSETS = {
  avatar: '/images/omran-c/avatar.webp',
  hero: '/images/omran-c/hero.webp',
  review: '/images/omran-c/review.webp',
  tutor: '/images/omran-c/tutor.webp',
} as const;

export type OmranCAssetKey = keyof typeof OMRAN_C_ASSETS;

export type SocraticCategoryKey = MistakeCategoryId | 'general';

export interface SocraticLadderSpec {
  category: SocraticCategoryKey;
  clue: Pair;
  explanation: Pair;
  fullSolutionLead: Pair;
}

/**
 * Deterministic, zero-paid-API 3-stage Socratic coaching prompts:
 * Stage 1: Short Clue (سرنخ) -> Stage 2: Conceptual Explanation (توضیح) -> Stage 3: Full Solution (حل کامل).
 */
export const SOCRATIC_COACHING_PROMPTS: Readonly<Record<SocraticCategoryKey, SocraticLadderSpec>> = {
  sign: {
    category: 'sign',
    clue: [
      'اگر این نیرو تیر را ساعت‌گرد بچرخاند، طبق قرارداد این تمرین علامتش چیست؟',
      'If this force tends to rotate the beam clockwise, what is its sign under this exercise’s convention?',
    ],
    explanation: [
      'جهت مثبت محورهای x و y و جهت مثبت لنگر (+M پادساعت‌گرد یا ساعت‌گرد) را اول کنار معادله بنویس و بعد علامت هر جمله را یکی‌یکی با آن بسنج.',
      'Write the positive (+x, +y, +M) convention beside the equation first, then match every force or moment term against it.',
    ],
    fullSolutionLead: [
      'بیا راه‌حل کامل و تطبیق دقیق علامت‌ها را گام‌به‌گام ببینیم:',
      'Let’s walk through the complete solution and verify every sign:',
    ],
  },
  unit: {
    category: 'unit',
    clue: [
      'قبل از ضرب و تقسیم، نگاه کن همهٔ داده‌ها هم‌واحدند؟ مثلاً kN·m به N·mm یا kN به N تبدیل شده؟',
      'Before multiplying or dividing, are all quantities in matching SI units (e.g., kN·m to N·mm, or kN to N)?',
    ],
    explanation: [
      'در محاسبات سازه، 1 MPa = 1 N/mm² و 1 kN·m = 10⁶ N·mm است. جا افتادن یک ضریب ۱۰³ یا ۱۰⁶ عدد نهایی را دقیقاً هزار برابر جابه‌جا می‌کند.',
      'In structural SI math, 1 MPa = 1 N/mm² and 1 kN·m = 10⁶ N·mm. Missing a 10³ or 10⁶ factor shifts the answer by orders of magnitude.',
    ],
    fullSolutionLead: [
      'حل کامل همراه با تبدیل دقیق واحدهای SI:',
      'Complete solution with explicit SI unit conversions:',
    ],
  },
  calculation: {
    category: 'calculation',
    clue: [
      'روش کلی درست به نظر می‌رسد — یک‌بار مرتبهٔ بزرگی عدد نهایی و جمع/تفریق میانی را چک کن.',
      'Your setup looks close — double-check the order of magnitude and the intermediate arithmetic.',
    ],
    explanation: [
      'یک تخمین سرانگشتی سریع (مثلاً سهم تکیه‌گاه نزدیک‌تر باید از نصف بار بیشتر باشد) فوراً خطای ماشین‌حساب را لو می‌دهد.',
      'A quick sanity bound (for example, the nearer support must carry more than half the load) immediately flags arithmetic slips.',
    ],
    fullSolutionLead: [
      'بیا جایگذاری عددی و محاسبهٔ کامل را ببینیم:',
      'Here is the complete numerical substitution step by step:',
    ],
  },
  conceptual: {
    category: 'conceptual',
    clue: [
      'فرمول را لحظه‌ای کنار بگذار: اگر به این عضو بار وارد شود، فیزیکی به کدام سمت خم یا جابه‌جا می‌شود؟',
      'Set the formula aside for a moment: physically, which way does this element bend or deform under load?',
    ],
    explanation: [
      'درک رفتار فیزیکی (تار کششی، مسیر انتقال بار، یا اثر آب حفره‌ای) همیشه جهت و شکل پاسخ را قبل از عددگذاری مشخص می‌کند.',
      'Physical intuition (tension fiber, load path, or pore pressure) predicts the direction and shape of the answer before crunching numbers.',
    ],
    fullSolutionLead: [
      'توضیح کامل فیزیکی و راه‌حل تشریحی:',
      'Full physical reasoning and step-by-step solution:',
    ],
  },
  formula_selection: {
    category: 'formula_selection',
    clue: [
      'آیا شرایط مرزی و نوع بار این مسئله (نقطه‌ای، گسترده، طره یا ساده) با فرمولی که انتخاب کردی یکی است؟',
      'Do the boundary conditions and load type (point load, UDL, cantilever vs. simple span) match the formula you picked?',
    ],
    explanation: [
      'هر فرمول مهندسی فقط زیر فرض‌های خودش معتبر است (مثلاً wL²/8 برای تیر ساده با بار گسترده و PL/4 برای بار نقطه‌ای میانی).',
      'Every engineering formula holds only under its own assumptions (e.g., wL²/8 for UDL on a simple span vs. PL/4 for a midspan point load).',
    ],
    fullSolutionLead: [
      'انتخاب رابطهٔ صحیح و حل کامل مسئله:',
      'Correct formula selection and complete derivation:',
    ],
  },
  prerequisite: {
    category: 'prerequisite',
    clue: [
      'این گام روی یک مفهوم پایه (مثل تعادل استاتیکی یا تبدیل هندسی) تکیه دارد؛ کدام معادلهٔ پایه را اول باید بنویسی؟',
      'This step builds on an earlier foundation (such as static equilibrium or geometry); which base equation comes first?',
    ],
    explanation: [
      'وقتی گام پیش‌نیاز واضح شود، بقیهٔ حل خیلی کوتاه‌تر می‌شود. بعد از این سؤال می‌توانی یک تمرین جبرانی کوتاه از پیش‌نیاز حل کنی.',
      'Once the prerequisite step is solid, the rest becomes straightforward. You can launch a 5-minute remedial drill right afterward.',
    ],
    fullSolutionLead: [
      'راه‌حل کامل از گام پیش‌نیاز تا پاسخ نهایی:',
      'Complete solution from the foundation step to the final answer:',
    ],
  },
  time: {
    category: 'time',
    clue: [
      'نفس عمیق بکش — بدون عجله یک‌بار دیگر فقط عدد داده‌شده و واحد خواسته‌شده در صورت سؤال را بخوان.',
      'Take a breath — reread just the given values and the requested target unit without rushing.',
    ],
    explanation: [
      'بخش بزرگی از خطاهای زمانی به‌خاطر پریدن از روی یک قید کوتاه (مثل «تار بالایی» یا «نصف دهانه») رخ می‌دهد. تمرین همیشه باز است و عجله‌ای نیست.',
      'Most time slips happen when a short constraint (like "top fiber" or "half span") gets skipped. Practice is always open — no rush.',
    ],
    fullSolutionLead: [
      'حل کامل و مرتب مسئله برای مرور آرام:',
      'Complete step-by-step solution to review calmly:',
    ],
  },
  general: {
    category: 'general',
    clue: [
      'اول داده‌های مسئله و واحد خواسته را مشخص کن و ببین کدام قانون پایه (تعادل، سازگاری یا مصالح) این دو را به هم وصل می‌کند.',
      'Identify the given values and target unit first, then pick the governing principle (equilibrium, compatibility, or constitutive law).',
    ],
    explanation: [
      'اگر این بار دقیق درنیامد اصلاً ایرادی ندارد — اشتباه بهترین سرنخ یادگیری است و هیچ محدودیتی برای تلاش مجدد وجود ندارد.',
      'Missing an item is completely fine — errors reveal what to sharpen next, and there is never any limit on practicing again.',
    ],
    fullSolutionLead: [
      'راه‌حل کامل گام‌به‌گام:',
      'Complete step-by-step solution:',
    ],
  },
};

export type OmranCReactionKind =
  | 'progress'
  | 'daily_goal_done'
  | 'retry'
  | 'comeback'
  | 'rest_day_saved'
  | 'welcome';

export interface OmranCReactionMessage {
  kind: OmranCReactionKind;
  asset: OmranCAssetKey;
  title: Pair;
  body: Pair;
}

export const OMRAN_C_REACTIONS: Readonly<Record<OmranCReactionKind, OmranCReactionMessage>> = {
  welcome: {
    kind: 'welcome',
    asset: 'hero',
    title: ['عمران‌سی کنارت است', 'Omran-C is with you'],
    body: [
      'حتی ۵ دقیقه تمرین دقیق امروز یک گام واقعی در مهندسی می‌سازد. تمرین همیشه آزاد است.',
      'Even 5 focused minutes today builds real engineering intuition. Practice is always unlimited.',
    ],
  },
  progress: {
    kind: 'progress',
    asset: 'avatar',
    title: ['قدم محکمی برداشتی!', 'Solid engineering step!'],
    body: [
      'پیشرفتت منظم ثبت شد. اگر دوست داشتی همین ریتم آرام را با یک تمرین کوتاه دیگر ادامه بده.',
      'Your progress is safely logged. Keep this steady rhythm going whenever you are ready.',
    ],
  },
  daily_goal_done: {
    kind: 'daily_goal_done',
    asset: 'hero',
    title: ['هدف امروزت کامل شد!', 'Daily goal complete!'],
    body: [
      'عالی بود مهندس! هدف روزانهٔ امروز را بستی؛ پاداش یک‌باره‌ات در بخش عمران‌سی و انگیزه آماده است.',
      'Well done, engineer! Today’s goal is complete — your one-time reward is ready in Omran-C & Motivation.',
    ],
  },
  retry: {
    kind: 'retry',
    asset: 'tutor',
    title: ['اشکالی ندارد — دوباره امتحان کنیم', 'No worries — let’s try again'],
    body: [
      'چند اشتباه پشت‌سرهم هیچ محدودیتی ایجاد نمی‌کند. اول سرنخ را ببین، علت خطا را پیدا کن و هرچقدر خواستی تمرین کن.',
      'Even several mistakes in a row never lock you out. Check the clue first, spot the cause, and practice freely.',
    ],
  },
  comeback: {
    kind: 'comeback',
    asset: 'review',
    title: ['خوش برگشتی مهندس!', 'Welcome back, engineer!'],
    body: [
      'بعد از چند روز فاصله، برگشتن از همه مهم‌تر است. با یک مرور ۵ دقیقه‌ای آرام دوباره روی ریل می‌افتیم.',
      'Coming back after a break matters most. One calm 5-minute review gets your momentum rolling again.',
    ],
  },
  rest_day_saved: {
    kind: 'rest_day_saved',
    asset: 'review',
    title: ['استمرار با فرصت استراحت حفظ شد', 'Streak protected by a Rest Day'],
    body: [
      'روز استراحتت ثبت شد تا استمرار یادگیری نشکند. امروز با آرامش یک تمرین کوتاه انجام بده.',
      'Your rest day kept your streak intact. Jump back in with one calm short drill today.',
    ],
  },
};

export type OmranCMoodId =
  | 'happy'
  | 'thinking'
  | 'teaching'
  | 'drafting'
  | 'lab_coat'
  | 'resting'
  | 'cheering'
  | 'celebrating';

export interface OmranCMoodSpec {
  id: OmranCMoodId;
  asset: OmranCAssetKey;
  accent: string;
  label: Pair;
  caption: Pair;
}

export const OMRAN_C_MOODS: readonly OmranCMoodSpec[] = [
  {
    id: 'happy',
    asset: 'avatar',
    accent: '#0864db',
    label: ['خوشحال', 'Happy'],
    caption: ['آماده برای یک قدم تازه و آرام در مهندسی عمران.', 'Ready for a calm new step in civil engineering.'],
  },
  {
    id: 'thinking',
    asset: 'review',
    accent: '#9161e9',
    label: ['متفکر', 'Thinking'],
    caption: ['بیا علت ریشه‌ای خطا یا ابهام را با دقت بررسی کنیم.', 'Let’s trace the root cause calmly and clearly.'],
  },
  {
    id: 'teaching',
    asset: 'tutor',
    accent: '#0ea5c6',
    label: ['در حال آموزش', 'Teaching'],
    caption: ['هر مفهوم پیچیده با یک سرنخ کوچک و مثال ساده روشن می‌شود.', 'Every tough concept unlocks with one clear clue.'],
  },
  {
    id: 'drafting',
    asset: 'hero',
    accent: '#0267db',
    label: ['در حال نقشه‌کشی', 'Drafting'],
    caption: ['خط‌به‌خط و با واحدهای دقیق SI سازهٔ دانشت را می‌چینیم.', 'Line by line in exact SI units, building solid mastery.'],
  },
  {
    id: 'lab_coat',
    asset: 'tutor',
    accent: '#00977d',
    label: ['لباس آزمایشگاه', 'Lab Coat'],
    caption: ['آزمایش خاک، دانه بندی و رفتار تیر را عملاً امتحان کن.', 'Test soil sieves, beams, and behavior hands-on.'],
  },
  {
    id: 'resting',
    asset: 'review',
    accent: '#64748b',
    label: ['در حال استراحت', 'Resting'],
    caption: ['استراحت بخشی از یادگیری پایدار است؛ استمرار تو حفظ می‌شود.', 'Rest sustains durable learning; your streak is safe.'],
  },
  {
    id: 'cheering',
    asset: 'avatar',
    accent: '#f57b21',
    label: ['تشویق‌کننده', 'Cheering'],
    caption: ['اشتباه بخشی از مسیر است — هرچقدر خواستی دوباره تمرین کن.', 'Mistakes are part of mastery — retry freely anytime.'],
  },
  {
    id: 'celebrating',
    asset: 'hero',
    accent: '#ea4b7f',
    label: ['جشن موفقیت', 'Celebrating'],
    caption: ['آفرین مهندس! هدف امروزت با تمرکز و دقت کامل شد.', 'Well done, engineer! Today’s goal is complete.'],
  },
] as const;

export interface WeeklyMissionSpec {
  id: string;
  rewardKey: string;
  title: Pair;
  description: Pair;
  targetCount: number;
  pointsReward: number;
  kind: 'correct_answers' | 'mistake_repairs' | 'interactive_labs' | 'independent_solves';
}

export const WEEKLY_MISSIONS_CATALOG: readonly WeeklyMissionSpec[] = [
  {
    id: 'wm_steady_solves',
    rewardKey: 'weekly_steady_solves',
    title: ['ریتم حل مسئلهٔ هفته', 'Weekly Problem-Solving Rhythm'],
    description: [
      'حداقل ۵ پاسخ درست در مسیر یادگیری یا تمرین‌های این هفته ثبت کن.',
      'Record at least 5 correct answers across missions or drills this week.',
    ],
    targetCount: 5,
    pointsReward: 30,
    kind: 'correct_answers',
  },
  {
    id: 'wm_mistake_repair',
    rewardKey: 'weekly_mistake_repair',
    title: ['مرمت دفترچهٔ اشتباهات', 'Mistake Notebook Repair'],
    description: [
      'حداقل ۱ اشتباه ثبت‌شده را با تمرین جبرانی یا علت‌یابی در دفترچه برطرف کن.',
      'Repair or classify at least 1 logged mistake in your Mistake Notebook.',
    ],
    targetCount: 1,
    pointsReward: 25,
    kind: 'mistake_repairs',
  },
  {
    id: 'wm_interactive_lab',
    rewardKey: 'weekly_interactive_lab',
    title: ['کارگاه آزمایشگاه تعاملی', 'Interactive Lab Bench'],
    description: [
      'حداقل ۱ آزمایشگاه تعاملی مهندسی (مثل تیر ۶ متری یا الک USCS) را کامل کن.',
      'Complete at least 1 interactive engineering lab (such as the 6 m beam or USCS sieve).',
    ],
    targetCount: 1,
    pointsReward: 35,
    kind: 'interactive_labs',
  },
  {
    id: 'wm_independent_focus',
    rewardKey: 'weekly_independent_focus',
    title: ['تلاش مستقل بدون راهنما', 'Independent No-Hint Focus'],
    description: [
      'حداقل ۳ مسئله را به‌صورت مستقل (بدون باز کردن راهنما و بدون حدس عجولانه) حل کن.',
      'Solve at least 3 problems independently without hints or rushed guessing.',
    ],
    targetCount: 3,
    pointsReward: 40,
    kind: 'independent_solves',
  },
];

export interface SpecialistBadgeSpec {
  id: string;
  rewardId: string;
  title: Pair;
  description: Pair;
  pointsReward: number;
  iconKey: 'statics' | 'units' | 'repair' | 'streak' | 'lab' | 'mastery';
}

export const SPECIALIST_BADGES_CATALOG: readonly SpecialistBadgeSpec[] = [
  {
    id: 'badge_statics_eye',
    rewardId: 'badge_claim_statics_eye',
    title: ['چشم تعادل استاتیکی', 'Equilibrium Eye'],
    description: [
      'حداقل ۲ پاسخ مستقل در مباحث پایه یا استاتیک ثبت کرده باشی.',
      'Record at least 2 independent solves in statics or foundations.',
    ],
    pointsReward: 25,
    iconKey: 'statics',
  },
  {
    id: 'badge_si_guardian',
    rewardId: 'badge_claim_si_guardian',
    title: ['نگهبان واحدهای SI', 'SI Units Guardian'],
    description: [
      'حداقل ۱ تمرین واحد/تنش یا آزمایشگاه تعاملی را با موفقیت کامل کنی.',
      'Complete at least 1 SI unit/stress drill or interactive lab.',
    ],
    pointsReward: 25,
    iconKey: 'units',
  },
  {
    id: 'badge_mistake_healer',
    rewardId: 'badge_claim_mistake_healer',
    title: ['مرمت‌گر اشتباهات', 'Mistake Healer'],
    description: [
      'حداقل ۱ اشتباه را علت‌یابی یا در تمرین جبرانی برطرف کرده باشی.',
      'Classify or repair at least 1 mistake in your Mistake Notebook.',
    ],
    pointsReward: 20,
    iconKey: 'repair',
  },
  {
    id: 'badge_steady_builder',
    rewardId: 'badge_claim_steady_builder',
    title: ['سازندهٔ پیوسته', 'Steady Builder'],
    description: [
      'به استمرار حداقل ۳ روز پیاپی (یا با کمک فرصت استراحت) برسی.',
      'Reach a 3-day study streak (rest-day grace supported).',
    ],
    pointsReward: 30,
    iconKey: 'streak',
  },
  {
    id: 'badge_lab_engineer',
    rewardId: 'badge_claim_lab_engineer',
    title: ['مهندس کارگاه تعاملی', 'Interactive Lab Engineer'],
    description: [
      'حداقل ۲ آزمایشگاه تعاملی مهندسی عمران را کامل کرده باشی.',
      'Complete at least 2 interactive civil engineering labs.',
    ],
    pointsReward: 40,
    iconKey: 'lab',
  },
  {
    id: 'badge_durable_master',
    rewardId: 'badge_claim_durable_master',
    title: ['استاد تسلط پایدار', 'Durable Mastery Scholar'],
    description: [
      'حداقل ۱ مهارت را پس از مرور ۲۴ ساعته به سطح ۵ (تسلط پایدار) برسانی.',
      'Reach Level 5 (Durable Mastery) in at least 1 skill after >=24h review.',
    ],
    pointsReward: 50,
    iconKey: 'mastery',
  },
];

export interface OmranCGearSpec {
  id: string;
  title: Pair;
  description: Pair;
  costPoints: number;
  slot: 'helmet' | 'vest' | 'tool';
  accentColor: string;
  unlockedByDefault?: boolean;
}

export const OMRAN_C_COSMETICS_CATALOG: readonly OmranCGearSpec[] = [
  {
    id: 'gear_classic_helmet',
    title: ['کلاه ایمنی سفید مهندسی', 'Classic White Hardhat'],
    description: ['تجهیز پایهٔ عمران‌سی در کارگاه دانشگاه عمران.', 'Omran-C’s classic civil engineering hardhat.'],
    costPoints: 0,
    slot: 'helmet',
    accentColor: '#0066D6',
    unlockedByDefault: true,
  },
  {
    id: 'gear_hi_vis_vest',
    title: ['جلیقهٔ شبرنگ سرپرست کارگاه', 'Hi-Vis Site Safety Vest'],
    description: ['جلیقهٔ ایمنی استاندارد بازدید کارگاه‌های عمرانی.', 'Standard high-visibility site inspection vest.'],
    costPoints: 20,
    slot: 'vest',
    accentColor: '#D97706',
  },
  {
    id: 'gear_blueprint_tube',
    title: ['لولهٔ نقشه‌های اجرایی سازه', 'Structural Blueprint Tube'],
    description: ['همراه همیشگی برای بررسی جزئیات تیر، ستون و پی.', 'Always ready for beam, column, and foundation details.'],
    costPoints: 25,
    slot: 'tool',
    accentColor: '#0284C7',
  },
  {
    id: 'gear_golden_helmet',
    title: ['کلاه ایمنی طلایی مهندس ارشد', 'Lead Engineer Gold Hardhat'],
    description: ['نشان افتخار برای پشتکار و دقت در حل مسائل مهندسی.', 'Awarded for steady engineering precision.'],
    costPoints: 40,
    slot: 'helmet',
    accentColor: '#B45309',
  },
  {
    id: 'gear_laser_level',
    title: ['تراز لیزری و دوربین نقشه‌برداری', 'Laser Level & Total Station'],
    description: ['ابزار دقیق ترازبندی و کنترل تغییرمکان سازه.', 'Precision surveying and deflection-check kit.'],
    costPoints: 50,
    slot: 'tool',
    accentColor: '#059669',
  },
  {
    id: 'gear_seismic_badge',
    title: ['نشان مهندس لرزه‌نگار', 'Seismic Specialist Crest'],
    description: ['نشان ویژهٔ تحلیل دینامیکی و طراحی لرزه‌ای.', 'Special crest for structural dynamics & seismic design.'],
    costPoints: 60,
    slot: 'vest',
    accentColor: '#4F46E5',
  },
];

export interface FriendlyLeaguePeer {
  id: string;
  alias: string;
  weeklyPoints: number;
  specialtyLabel: Pair;
}

/**
 * Local friendly cohort shown ONLY if the learner explicitly opts in with a pseudonym.
 * Never shown by default and never affects access to lessons or practice.
 */
export const FRIENDLY_LEAGUE_COHORT: readonly FriendlyLeaguePeer[] = [
  { id: 'peer_1', alias: 'پل‌ساز_۱۴۰۵', weeklyPoints: 95, specialtyLabel: ['سازه', 'Structures'] },
  { id: 'peer_2', alias: 'خاک_و_پی', weeklyPoints: 70, specialtyLabel: ['ژئوتکنیک', 'Geotech'] },
  { id: 'peer_3', alias: 'هیدرولیک_آرام', weeklyPoints: 50, specialtyLabel: ['آب', 'Water'] },
  { id: 'peer_4', alias: 'بتن_پایدار', weeklyPoints: 30, specialtyLabel: ['بتن و اجرا', 'Concrete'] },
];
