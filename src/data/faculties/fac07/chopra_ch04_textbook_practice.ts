/**
 * Independent Comparison Tables, SI Worked Examples, Tiered Exercises,
 * Misconceptions Clinic, Decision Criteria & Synthesis Sheet for
 * Chopra Chapter 4 (6th Ed., §§4.1–4.12):
 * "Response to Arbitrary, Step, and Pulse Excitations"
 *
 * Strictly pure LaTeX inside math delimiters (zero Persian inside KaTeX).
 * All numerical examples are independently authored and dimensionally checked in SI.
 */

export interface Ch04ReferenceTable {
  id: string;
  tableNum: string;
  titleFa: string;
  titleEn: string;
  headersFa: readonly string[];
  headersEn: readonly string[];
  rows: readonly { cellsFa: readonly string[]; cellsEn: readonly string[] }[];
}

export interface Ch04WorkedExample {
  id: string;
  number: string;
  part: number;
  titleFa: string;
  titleEn: string;
  problemStatementFa: string;
  problemStatementEn: string;
  givenDataFa: readonly string[];
  givenDataEn: readonly string[];
  unknownsFa: readonly string[];
  unknownsEn: readonly string[];
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  unitCheckFa: string;
  unitCheckEn: string;
  methodChoiceFa: string;
  methodChoiceEn: string;
  equationsTex: string;
  steps: readonly { titleFa: string; titleEn: string; tex: string }[];
  finalAnswerFa: string;
  finalAnswerEn: string;
  interpretationFa: string;
  interpretationEn: string;
  sanityCheckFa: string;
  sanityCheckEn: string;
}

export interface Ch04Exercise {
  id: string;
  code: string;
  kind: 'conceptual' | 'computational';
  level: 'easy' | 'medium' | 'advanced';
  promptFa: string;
  promptEn: string;
  solutionFa: string;
  solutionEn: string;
  solutionTex: string;
}

export interface Ch04Misconception {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  wrongFa: string;
  wrongEn: string;
  correctFa: string;
  correctEn: string;
  exampleFa: string;
  exampleEn: string;
  preventionFa: string;
  preventionEn: string;
}

export interface Ch04FormulaSheetItem {
  categoryFa: string;
  categoryEn: string;
  labelFa: string;
  labelEn: string;
  tex: string;
  scopeFa: string;
  scopeEn: string;
}

export interface Ch04DecisionRule {
  id: string;
  excitationTypeFa: string;
  excitationTypeEn: string;
  recommendedMethodFa: string;
  recommendedMethodEn: string;
  rationaleFa: string;
  rationaleEn: string;
  keyCheckTex: string;
}

export interface Ch04Chapter5Link {
  id: string;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
}

// ---------------------------------------------------------------------------
// 5 REQUIRED COMPARISON TABLES (Section 16)
// ---------------------------------------------------------------------------

export const CH04_REFERENCE_TABLES: readonly Ch04ReferenceTable[] = [
  {
    id: 'tbl_4_1',
    tableNum: 'جدول ۴.۱',
    titleFa: 'مقایسه پاسخ ضربه واحد، نیروی پله‌ای و نیروی دلخواه (انتگرال دوهامل)',
    titleEn: 'Comparison of Impulse, Step, and Arbitrary Force Responses',
    headersFa: ['معیار مقایسه', 'ضربه واحد $\\delta(t)$', 'نیروی پله‌ای $F_0 H(t)$', 'نیروی دلخواه $p(t)$'],
    headersEn: ['Criterion', 'Unit Impulse $\\delta(t)$', 'Step Force $F_0 H(t)$', 'Arbitrary Force $p(t)$'],
    rows: [
      {
        cellsFa: ['توصیف فیزیکی بار', 'تکانه واحد در مدت صفر ($I=1\\;\\text{N}\\cdot\\text{s}$)', 'اعمال آنی نیروی ثابت $F_0$ برای $t \\ge 0$', 'تاریخچه زمانی کلی، غیرتناوبی یا ناپیوسته'],
        cellsEn: ['Physical load', 'Unit impulse over zero time', 'Sudden constant $F_0$ for $t\\ge 0$', 'General non-periodic history'],
      },
      {
        cellsFa: ['پاسخ نامیرا ($\\zeta=0$)', '$h(t) = \\frac{1}{m\\omega_n}\\sin(\\omega_n t)$', '$u(t) = u_{\\text{st}}(1 - \\cos\\omega_n t)$', '$\\frac{1}{m\\omega_n}\\int_0^t p(\\tau)\\sin[\\omega_n(t-\\tau)]\\,d\\tau$'],
        cellsEn: ['Undamped ($\\zeta=0$)', '$h(t)=\\frac{1}{m\\omega_n}\\sin(\\omega_n t)$', '$u(t)=u_{\\text{st}}(1-\\cos\\omega_n t)$', '$\\frac{1}{m\\omega_n}\\int_0^t p(\\tau)\\sin[\\omega_n(t-\\tau)]\\,d\\tau$'],
      },
      {
        cellsFa: ['حالت ماندگار ($t \\to \\infty, \\zeta>0$)', 'صفر ($h(t) \\to 0$)', 'تغییرمکان استاتیکی $u_{\\text{st}} = F_0/k$', 'وابسته به رفتار $p(t)$ در زمان‌های بزرگ'],
        cellsEn: ['Long-time limit ($\\zeta>0$)', 'Zero ($h(t) \\to 0$)', 'Static deflection $u_{\\text{st}} = F_0/k$', 'Depends on $p(t)$ as $t\\to\\infty$'],
      },
      {
        cellsFa: ['رابطه ریاضی با یکدیگر', 'مشتق پله واحد: $\\delta(t) = dH/dt$', 'انتگرال پاسخ ضربه: $u = F_0\\int_0^t h(\\xi)\\,d\\xi$', 'کانولوشن $p(t) * h(t)$ برای هر سیستم خطی'],
        cellsEn: ['Mathematical link', 'Derivative of $H(t)$', 'Integral of $h(t)$', 'Convolution $p(t) * h(t)$ for LTI systems'],
      },
    ],
  },
  {
    id: 'tbl_4_2',
    tableNum: 'جدول ۴.۲',
    titleFa: 'مقایسه نیروی پله‌ای ناگهانی، رمپ خالص و پله با زمان خیز محدود ($t_r$)',
    titleEn: 'Comparison of Sudden Step, Pure Ramp, and Step with Finite Rise Time',
    headersFa: ['ویژگی دینامیکی', 'پله‌ای ناگهانی ($t_r = 0$)', 'رمپ خطی $F_0(t/t_r)$', 'پله با زمان خیز محدود ($t_r > 0$)'],
    headersEn: ['Dynamic Feature', 'Sudden Step ($t_r = 0$)', 'Linear Ramp $F_0(t/t_r)$', 'Step with Finite Rise ($t_r > 0$)'],
    rows: [
      {
        cellsFa: ['ضریب بیشینه نامیرا $R_d$', 'دقیقاً $2.0$ (بیشترین فراجهش)', 'نامحدود (رشد پیوسته همراه بار)', 'بین $1.0$ و $2.0$؛ کاهش شدید با افزایش $t_r/T_n$'],
        cellsEn: ['Undamped peak $R_d$', 'Exact $2.0$ (max overshoot)', 'Unbounded (tracks growing load)', 'Between $1.0$ and $2.0$; drops with $t_r/T_n$'],
      },
      {
        cellsFa: ['نوسان باقی‌مانده ($t > t_r, \\zeta=0$)', 'همواره با دامنه $1.0\\,u_{\\text{st}}$', 'نوسان دائمی با دامنه $T_n/(2\\pi t_r)$', 'صفرِ مطلق در $t_r/T_n = 1, 2, 3, \\dots$'],
        cellsEn: ['Residual oscillation ($\\zeta=0$)', 'Always amplitude $1.0\\,u_{\\text{st}}$', 'Continuous amplitude $T_n/(2\\pi t_r)$', 'Identically ZERO at integer $t_r/T_n$'],
      },
      {
        cellsFa: ['آستانه شبه‌استاتیکی', 'هرگز شبه‌استاتیکی نیست', '$t_r / T_n \\gg 1$ (دامنه نوسان ناچیز)', '$t_r / T_n \\ge 3 \\implies R_d \\le 1.11$'],
        cellsEn: ['Quasi-static threshold', 'Never quasi-static', '$t_r / T_n \\gg 1$', '$t_r / T_n \\ge 3 \\implies R_d \\le 1.11$'],
      },
      {
        cellsFa: ['اثر میرایی لزج ($\\zeta>0$)', '$R_d = 1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$', 'ایجاد تأخیر زمانی ثابت $\\Delta t_{\\text{lag}} = 2\\zeta/\\omega_n$', 'حذف نوسان باقی‌مانده و کاهش بیشتر فراجهش'],
        cellsEn: ['Viscous damping effect', '$R_d = 1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$', 'Steady time lag $2\\zeta/\\omega_n$', 'Damps residual & trims overshoot further'],
      },
    ],
  },
  {
    id: 'tbl_4_3',
    tableNum: 'جدول ۴.۳',
    titleFa: 'مقایسه سه شکل پالس کانونی: مستطیلی، نیم‌سینوسی و مثلثی متقارن (نامیرا)',
    titleEn: 'Comparison of Rectangular, Half-Sine, and Symmetrical Triangular Pulses (Undamped)',
    headersFa: ['مشخصه', 'پالس مستطیلی', 'پالس نیم‌سینوسی', 'پالس مثلثی متقارن'],
    headersEn: ['Property', 'Rectangular Pulse', 'Half-Cycle Sine Pulse', 'Symmetrical Triangular'],
    rows: [
      {
        cellsFa: ['تکانه کل $I = \\int_0^{t_d} p\\,dt$', '$F_0 t_d$', '$\\frac{2}{\\pi} F_0 t_d \\approx 0.637 F_0 t_d$', '$\\frac{1}{2} F_0 t_d = 0.500 F_0 t_d$'],
        cellsEn: ['Total impulse $I$', '$F_0 t_d$', '$(2/\\pi)F_0 t_d \\approx 0.637 F_0 t_d$', '$0.500 F_0 t_d$'],
      },
      {
        cellsFa: ['بیشینه مطلق $R_{d,\\max}$', '$2.00$ (برای کل $t_d/T_n \\ge 0.5$)', '$\\approx 1.77$ (در $t_d/T_n \\approx 0.81$)', '$\\approx 1.52$ (در $t_d/T_n \\approx 1.0$)'],
        cellsEn: ['Global peak $R_{d,\\max}$', '$2.00$ (for all $t_d/T_n \\ge 0.5$)', '$\\approx 1.77$ (at $t_d/T_n \\approx 0.81$)', '$\\approx 1.52$ (at $t_d/T_n \\approx 1.0$)'],
      },
      {
        cellsFa: ['حد پالس بسیار بلند ($t_d/T_n \\gg 1$)', '$R_d \\to 2.0$ (پرش ناگهانی در $t=0$)', '$R_d \\to 1.0$ (اعمال نرم و تدریجی)', '$R_d \\to 1.0$ (اعمال نرم و خطی)'],
        cellsEn: ['Long-pulse limit ($t_d/T_n\\gg 1$)', '$R_d \\to 2.0$ (sudden onset)', '$R_d \\to 1.0$ (smooth onset)', '$R_d \\to 1.0$ (linear onset)'],
      },
      {
        cellsFa: ['توقف کامل ارتعاش آزاد ($t>t_d$)', '$t_d/T_n = 1, 2, 3, \\dots$', '$t_d/T_n = 1.5, 2.5, 3.5, \\dots$', '$t_d/T_n = 2, 4, 6, \\dots$'],
        cellsEn: ['Zero residual free vibration', '$t_d/T_n = 1, 2, 3, \\dots$', '$t_d/T_n = 1.5, 2.5, 3.5, \\dots$', '$t_d/T_n = 2, 4, 6, \\dots$'],
      },
      {
        cellsFa: ['تقریب پالس کوتاه ($t_d/T_n \\le 0.25$)', '$R_d \\approx 2\\pi(t_d/T_n)$ (خطا $\\le 10\\%$)', '$R_d \\approx 4(t_d/T_n)$ (خطا $\\le 5\\%$)', '$R_d \\approx \\pi(t_d/T_n)$ (خطا $\\le 4\\%$)'],
        cellsEn: ['Short-pulse approx ($\\le 0.25$)', '$R_d \\approx 2\\pi(t_d/T_n)$ (err $\\le 10\\%$)', '$R_d \\approx 4(t_d/T_n)$ (err $\\le 5\\%$)', '$R_d \\approx \\pi(t_d/T_n)$ (err $\\le 4\\%$)'],
      },
    ],
  },
  {
    id: 'tbl_4_4',
    tableNum: 'جدول ۴.۴',
    titleFa: 'اثر میرایی لزج ($\\zeta$) بر پاسخ بارهای پله‌ای، پالسی و تحریک هارمونیک (تضاد فصل ۳ و ۴)',
    titleEn: 'Effect of Viscous Damping Across Step, Pulse, and Harmonic Excitations',
    headersFa: ['نوع تحریک', 'کاهش قله نخست در $\\zeta=5\\%$', 'کاهش قله نخست در $\\zeta=10\\%$', 'نقش اصلی میرایی لزج'],
    headersEn: ['Excitation', '1st Peak Drop ($\\zeta=5\\%$)', '1st Peak Drop ($\\zeta=10\\%$)', 'Dominant Role of Damping'],
    rows: [
      {
        cellsFa: ['تشدید هارمونیک فصل ۳ ($r=1$)', 'بسیار عظیم ($R_d = 10$ بجای $\\infty$)', 'عظیم ($R_d = 5$؛ نصف حالت ۵٪)', 'کنترل مطلق دامنه ماندگار در تشدید'],
        cellsEn: ['Ch. 3 Harmonic Resonance', 'Huge ($R_d=10$ vs $\\infty$)', 'Huge ($R_d=5$; half of 5%)', 'Governs steady-state resonant amplitude'],
      },
      {
        cellsFa: ['نیروی پله‌ای ناگهانی ($F_0 H(t)$)', 'فقط ۷.۳٪ ($R_d = 1.854$ بجای $2.0$)', 'فقط ۱۳.۵٪ ($R_d = 1.729$ بجای $2.0$)', 'خاموش‌کردن نوسان حول $u_{\\text{st}}$'],
        cellsEn: ['Sudden Step Force', 'Only 7.3% ($1.854$ vs $2.0$)', 'Only 13.5% ($1.729$ vs $2.0$)', 'Settles oscillation toward $u_{\\text{st}}$'],
      },
      {
        cellsFa: ['پالس کوتاه/میانی ($t_d/T_n \\le 0.5$)', 'اندک (حدود ۴٪ تا ۸٪)', 'محدود (حدود ۸٪ تا ۱۵٪)', 'استهلاک سریع ارتعاش آزاد پس از $t_d$'],
        cellsEn: ['Short/Mid Single Pulse', 'Small (~4–8%)', 'Modest (~8–15%)', 'Rapidly extinguishes post-pulse free decay'],
      },
      {
        cellsFa: ['پالس شتاب زلزله چندچرخه‌ای', 'متوسط تا چشمگیر (چند چرخه)', 'چشمگیر (تجمع انرژی اتلافی)', 'کاهش قله‌های متوالی و جلوگیری از تشدید'],
        cellsEn: ['Multi-Cycle Earthquake Record', 'Moderate to large', 'Large (cumulative dissipation)', 'Limits buildup across multiple cycles'],
      },
    ],
  },
  {
    id: 'tbl_4_5',
    tableNum: 'جدول ۴.۵',
    titleFa: 'مقایسه روش‌های تحلیلی و عددی حل معادله حرکت در فصل ۴ (معیار انتخاب روش)',
    titleEn: 'Comparison of Analytical and Numerical Solution Methods in Chapter 4',
    headersFa: ['روش حل', 'بهترین حوزه کاربرد', 'مزایا', 'محدودیت‌های اصلی'],
    headersEn: ['Solution Method', 'Best Use Case', 'Strengths', 'Key Limitations'],
    rows: [
      {
        cellsFa: ['روش کلاسیک ODE ($u_h + u_p$)', 'پله، رمپ، پالس مستطیلی و نیم‌سینوسی', 'فرمول بسته سریع، تفکیک شفاف گذرا و خصوصی', 'نیاز به تطبیق $(u,\\dot{u})$ در هر نقطه ناپیوستگی'],
        cellsEn: ['Classical ODE ($u_h+u_p$)', 'Step, ramp, rect & half-sine', 'Clean closed-form; splits $u_h$ and $u_p$', 'Must match $(u,\\dot{u})$ at every break'],
      },
      {
        cellsFa: ['برهم‌نهی توابع پایه (رمپ/پله)', 'پالس‌های چندضابطه‌ای خطی (پله خیزدار، مثلثی)', 'پاسخ دقیق میرا و نامیرا بدون تکرار حل ODE', 'محدود به سازه‌های خطی و بارهای چندخطی'],
        cellsEn: ['Superposition of Ramps/Steps', 'Piecewise-linear loads (finite-rise, triangular)', 'Exact damped & undamped response directly', 'Linear systems & piecewise-linear loads only'],
      },
      {
        cellsFa: ['انتگرال دوهامل (کانولوشن)', 'نیروهای دلخواه تحلیلی یا اثبات تقریب‌ها', 'فرمول واحد و جامع برای هر $p(t)$ خطی', 'انتگرال برای رکوردهای پیچیده دشوار؛ فقط خطی!'],
        cellsEn: ['Duhamel’s Integral', 'Analytic arbitrary loads & proofs', 'Universal single formula for linear SDOF', 'Tedious for complex loads; strictly linear!'],
      },
      {
        cellsFa: ['انتگرال‌گیری عددی گام‌به‌گام (تکمیلی — فصل ۵)', 'شتاب‌نگاشت‌های زلزله و سازه‌های غیرخطی', 'قابل اجرا روی هر رکورد گسسته و غیرخطی', 'وابسته به گام $\\Delta t/T_n$ (پایداری و دقت)'],
        cellsEn: ['Numerical Time-Stepping (Supp. Ch. 5)', 'Digitized earthquakes & nonlinear SDOF', 'Handles arbitrary tables & yielding', 'Requires small $\\Delta t/T_n$ for stability/accuracy'],
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// 5 COMPLETE SI WORKED NUMERICAL EXAMPLES (Section 14)
// ---------------------------------------------------------------------------

export const CH04_WORKED_EXAMPLES: readonly Ch04WorkedExample[] = [
  {
    id: 'ex_4_1',
    number: '۴.۱',
    part: 4,
    titleFa: 'پاسخ دقیق سازه زیرمیرا به نیروی پله‌ای ناگهانی (فراجهش، زمان قله و مقایسه با حالت نامیرا)',
    titleEn: 'Underdamped SDOF Response to a Sudden Step Force (Overshoot, Peak Time & Undamped Check)',
    problemStatementFa:
      'یک قاب فولادی یک‌طبقه با جرم متمرکز $m = 50{,}000\\;\\text{kg}$، سختی جانبی $k = 8{,}000\\;\\text{kN/m}$ و نسبت میرایی لزج $\\zeta = 0.05$ از حالت سکون تحت نیروی جانبی پله‌ای ناگهانی $F_0 = 120\\;\\text{kN}$ قرار می‌گیرد. (الف) دوره طبیعی $T_n$ و تغییرمکان استاتیکی $u_{\\text{st}}$؛ (ب) بیشینه تغییرمکان دینامیکی $u_{\\max}$، زمان وقوع آن $t_{\\max}$ و بیشینه نیروی برش پایه $V_{b,\\max}$ را بیابید؛ (ج) نتیجه را با حالت نامیرا مقایسه کنید.',
    problemStatementEn:
      'A single-story steel frame with lumped mass $m = 50{,}000\\;\\text{kg}$, lateral stiffness $k = 8{,}000\\;\\text{kN/m}$, and damping ratio $\\zeta = 0.05$ starts from rest under a sudden step force $F_0 = 120\\;\\text{kN}$. Find (a) $T_n$ and $u_{\\text{st}}$; (b) $u_{\\max}$, $t_{\\max}$, and peak base shear $V_{b,\\max}$; (c) compare with the undamped case.',
    givenDataFa: [
      '$m = 50{,}000\\;\\text{kg}$',
      '$k = 8{,}000\\;\\text{kN/m} = 8.0 \\times 10^6\\;\\text{N/m}$',
      '$\\zeta = 0.05$ (زیرمیرا)، $u(0) = 0,\\; \\dot{u}(0) = 0$',
      '$p(t) = F_0 H(t)$ با $F_0 = 120\\;\\text{kN} = 1.2 \\times 10^5\\;\\text{N}$',
    ],
    givenDataEn: [
      '$m = 50{,}000\\;\\text{kg}$, $k = 8.0 \\times 10^6\\;\\text{N/m}$',
      '$\\zeta = 0.05$, at rest ($u_0 = \\dot{u}_0 = 0$)',
      'Sudden step $F_0 = 1.2 \\times 10^5\\;\\text{N}$',
    ],
    unknownsFa: ['$T_n,\\; \\omega_n,\\; \\omega_d,\\; u_{\\text{st}}$', '$u_{\\max},\\; t_{\\max},\\; R_d,\\; V_{b,\\max}$'],
    unknownsEn: ['$T_n, \\omega_n, \\omega_d, u_{\\text{st}}$', '$u_{\\max}, t_{\\max}, R_d, V_{b,\\max}$'],
    assumptionsFa: ['رفتار کاملاً خطی الاستیک و میرایی ویسکوز کلاسیک', 'اعمال آنی بار ($t_r = 0$)'],
    assumptionsEn: ['Linear elastic response, classical viscous damping, instantaneous onset ($t_r=0$)'],
    unitCheckFa: 'تبدیل به واحدهای پایه SI: $[k/m] = (\\text{N/m})/\\text{kg} = \\text{s}^{-2} \\Rightarrow [\\omega_n]=\\text{rad/s}$ و $[F_0/k] = \\text{N}/(\\text{N/m}) = \\text{m}$.',
    unitCheckEn: 'Base SI consistency: $[k/m] = \\text{s}^{-2} \\Rightarrow [\\omega_n] = \\text{rad/s}$, $[F_0/k] = \\text{m}$.',
    methodChoiceFa: 'روش کلاسیک معادله دیفرانسیل (رابطه تحلیلی بسته بار پله‌ای میرا، معادله ۴.۳).',
    methodChoiceEn: 'Classical closed-form damped step solution (Eq. 4.3).',
    equationsTex: 'R_d = 1 + \\exp\\!\\left(-\\frac{\\pi\\zeta}{\\sqrt{1-\\zeta^2}}\\right), \\qquad t_{\\max} = \\frac{\\pi}{\\omega_d}, \\qquad V_{b,\\max} = k\\,u_{\\max}',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه پارامترهای طبیعی سازه و تغییرمکان استاتیکی:',
        titleEn: 'Step 1 — Compute natural frequency, period, and static deflection:',
        tex: '\\omega_n = \\sqrt{\\frac{8.0\\times 10^6}{50{,}000}} = \\sqrt{160} = 12.649\\;\\text{rad/s}, \\quad T_n = \\frac{2\\pi}{12.649} = 0.4967\\;\\text{s}',
      },
      {
        titleFa: 'گام ۲ — تغییرمکان استاتیکی و فرکانس میرا:',
        titleEn: 'Step 2 — Static deflection and damped frequency:',
        tex: 'u_{\\text{st}} = \\frac{F_0}{k} = \\frac{120\\;\\text{kN}}{8{,}000\\;\\text{kN/m}} = 0.0150\\;\\text{m} = 15.0\\;\\text{mm}, \\qquad \\omega_d = 12.649\\sqrt{1-0.05^2} = 12.633\\;\\text{rad/s}',
      },
      {
        titleFa: 'گام ۳ — ضریب پاسخ دینامیکی $R_d$، زمان قله $t_{\\max}$ و بیشینه تغییرمکان:',
        titleEn: 'Step 3 — Dynamic factor $R_d$, peak time $t_{\\max}$, and peak displacement:',
        tex: 'R_d = 1 + e^{-\\pi(0.05)/\\sqrt{1-0.05^2}} = 1 + e^{-0.15728} = 1.8545, \\qquad t_{\\max} = \\frac{\\pi}{12.633} = 0.2487\\;\\text{s}',
      },
      {
        titleFa: 'گام ۴ — بیشینه تغییرمکان و بیشینه نیروی برش پایه الاستیک:',
        titleEn: 'Step 4 — Maximum displacement and peak elastic base shear:',
        tex: 'u_{\\max} = 1.8545 \\times 15.0\\;\\text{mm} = 27.82\\;\\text{mm}, \\qquad V_{b,\\max} = k\\,u_{\\max} = 8{,}000 \\times 0.02782 = 222.5\\;\\text{kN}',
      },
    ],
    finalAnswerFa: '$u_{\\text{st}} = 15.0\\;\\text{mm}$، $u_{\\max} = 27.82\\;\\text{mm}$ در $t_{\\max} = 0.249\\;\\text{s}$، و $V_{b,\\max} = 222.5\\;\\text{kN}$ ($R_d = 1.855$).',
    finalAnswerEn: '$u_{\\text{st}} = 15.0\\;\\text{mm}$, $u_{\\max} = 27.82\\;\\text{mm}$ at $t_{\\max} = 0.249\\;\\text{s}$, and $V_{b,\\max} = 222.5\\;\\text{kN}$.',
    interpretationFa:
      'اگرچه نیروی اعمالی فقط $120\\;\\text{kN}$ است، اعمال ناگهانی آن موجب برش پایه $222.5\\;\\text{kN}$ (تقریباً $1.85$ برابر بار استاتیکی!) می‌شود. میرایی ۵٪ تنها $7.3\\%$ از قله نامیرا ($30.0\\;\\text{mm}$) کم کرده است.',
    interpretationEn:
      'Sudden application of $120\\;\\text{kN}$ develops $222.5\\;\\text{kN}$ base shear ($1.85\\times$ static); $5\\%$ damping trims the undamped $30.0\\;\\text{mm}$ peak by only $7.3\\%$.',
    sanityCheckFa: 'کران نظری: برای $\\zeta=0.05$ باید $1 < R_d < 2$ و $t_{\\max} \\approx T_n/2 = 0.248\\;\\text{s}$ باشد. مقادیر $1.855$ و $0.249\\;\\text{s}$ کاملاً سازگارند.',
    sanityCheckEn: 'Bounds check: $1 < R_d = 1.855 < 2$ and $t_{\\max} = 0.249\\;\\text{s} \\approx T_n/2$. Verified.',
  },
  {
    id: 'ex_4_2',
    number: '۴.۲',
    part: 8,
    titleFa: 'تحلیل دو‌فازه پالس مستطیلی (پاسخ فاز بارگذاری در برابر فاز ارتعاش آزاد و زمان واقعی قله)',
    titleEn: 'Two-Phase Rectangular Pulse Analysis (Forced vs. Free-Vibration Peak Timing)',
    problemStatementFa:
      'یک سازه نامیرا با دوره طبیعی $T_n = 0.80\\;\\text{s}$ و سختی $k = 5{,}000\\;\\text{kN/m}$ از سکون تحت پالس مستطیلی به بزرگی $F_0 = 100\\;\\text{kN}$ قرار می‌گیرد. بیشینه تغییرمکان و فاز وقوع آن را برای دو مدت پالس مقایسه کنید: حالت (الف) پالس کوتاه $t_d = 0.20\\;\\text{s}$ و حالت (ب) پالس بلند $t_d = 0.60\\;\\text{s}$.',
    problemStatementEn:
      'An undamped SDOF structure with $T_n = 0.80\\;\\text{s}$ and $k = 5{,}000\\;\\text{kN/m}$ starts from rest under a rectangular pulse $F_0 = 100\\;\\text{kN}$. Determine the global maximum displacement and the phase in which it occurs for (a) $t_d = 0.20\\;\\text{s}$ and (b) $t_d = 0.60\\;\\text{s}$.',
    givenDataFa: ['$T_n = 0.80\\;\\text{s} \\Rightarrow \\omega_n = 2\\pi/0.80 = 7.854\\;\\text{rad/s}$', '$k = 5{,}000\\;\\text{kN/m}$, $F_0 = 100\\;\\text{kN}$, $\\zeta = 0$'],
    givenDataEn: ['$T_n = 0.80\\;\\text{s}$, $k = 5{,}000\\;\\text{kN/m}$, $F_0 = 100\\;\\text{kN}$, $\\zeta = 0$'],
    unknownsFa: ['$u(t_d),\\; \\dot{u}(t_d)$ و $u_{\\max}$ در هر دو حالت (الف) و (ب)'],
    unknownsEn: ['$u(t_d)$, $\\dot{u}(t_d)$, and global $u_{\\max}$ for cases (a) and (b)'],
    assumptionsFa: ['سیستم خطی نامیرا ($\\zeta = 0$) برای درک شفاف مرز $t_d = T_n/2$'],
    assumptionsEn: ['Undamped linear SDOF to highlight the $t_d = T_n/2$ forced/free peak transition'],
    unitCheckFa: '$u_{\\text{st}} = 100/5{,}000 = 0.020\\;\\text{m} = 20.0\\;\\text{mm}$ و $[\\omega_n u_{\\text{st}}] = \\text{m/s}$.',
    unitCheckEn: '$u_{\\text{st}} = 100/5{,}000 = 0.020\\;\\text{m} = 20.0\\;\\text{mm}$; $[\\omega_n u_{\\text{st}}] = \\text{m/s}$.',
    methodChoiceFa: 'روش دو‌فازه کلاسیک + پیوستگی شرایط اولیه در $t = t_d$ و طیف شوک مستطیلی (معادله ۴.۶).',
    methodChoiceEn: 'Two-phase classical continuity at $t = t_d$ and rectangular shock spectrum (Eq. 4.6).',
    equationsTex: 'u_{\\text{forced}}(t) = u_{\\text{st}}(1-\\cos\\omega_n t), \\qquad R_{d,\\text{free}} = 2\\sin\\!\\left(\\frac{\\pi t_d}{T_n}\\right)',
    steps: [
      {
        titleFa: 'گام ۱ — حالت (الف) $t_d = 0.20\\;\\text{s} \\Rightarrow t_d / T_n = 0.25 < 0.5$ (پالس کوتاه‌تر از نیم‌دوره):',
        titleEn: 'Step 1 — Case (a) $t_d/T_n = 0.25 < 0.5$: end-of-pulse state:',
        tex: 'u(0.20) = 20(1 - \\cos\\tfrac{\\pi}{2}) = 20.0\\;\\text{mm}, \\qquad \\dot{u}(0.20) = \\omega_n u_{\\text{st}}\\sin\\tfrac{\\pi}{2} = 7.854(0.020) = 0.1571\\;\\text{m/s}',
      },
      {
        titleFa: 'گام ۲ — دامنه ارتعاش آزاد پس از قطع بار در حالت (الف):',
        titleEn: 'Step 2 — Free-vibration amplitude after load removal in Case (a):',
        tex: 'u_{\\max}^{(a)} = \\sqrt{u(t_d)^2 + \\left(\\frac{\\dot{u}(t_d)}{\\omega_n}\\right)^2} = \\sqrt{20^2 + 20^2} = 28.28\\;\\text{mm} \\quad \\Big(R_d = 2\\sin\\tfrac{\\pi}{4} = \\sqrt{2} = 1.414\\Big)',
      },
      {
        titleFa: 'گام ۳ — حالت (ب) $t_d = 0.60\\;\\text{s} \\Rightarrow t_d / T_n = 0.75 > 0.5$:',
        titleEn: 'Step 3 — Case (b) $t_d/T_n = 0.75 > 0.5$: forced peak vs. free amplitude:',
        tex: 't_{\\text{peak,forced}} = \\frac{T_n}{2} = 0.40\\;\\text{s} < 0.60\\;\\text{s} \\implies u_{\\max}^{(b)} = 2 u_{\\text{st}} = 40.0\\;\\text{mm}, \\quad A_{\\text{free}} = 2 u_{\\text{st}}|\\sin(0.75\\pi)| = 28.28\\;\\text{mm}',
      },
    ],
    finalAnswerFa: 'حالت (الف): $u_{\\max} = 28.28\\;\\text{mm}$ در **فاز ارتعاش آزاد** ($t = 0.30\\;\\text{s} > t_d$). حالت (ب): $u_{\\max} = 40.0\\;\\text{mm}$ در **فاز بارگذاری** ($t = 0.40\\;\\text{s} < t_d$).',
    finalAnswerEn: 'Case (a): $u_{\\max} = 28.28\\;\\text{mm}$ in FREE vibration ($t=0.30\\;\\text{s}$). Case (b): $u_{\\max} = 40.0\\;\\text{mm}$ in FORCED phase ($t=0.40\\;\\text{s}$).',
    interpretationFa:
      'در حالت (الف)، هنگام قطع بار در $t = 0.20\\;\\text{s}$ جابه‌جایی تنها $20\\;\\text{mm}$ بود، ولی انرژی جنبشی بالا جرم را پس از حذف نیرو تا $28.28\\;\\text{mm}$ جلو برد! برعکس، در حالت (ب)، سازه پیش از پایان پالس به قله $40\\;\\text{mm}$ رسید و هنگام قطع بار در حال بازگشت بود.',
    interpretationEn:
      'In Case (a), kinetic energy carries the mass 41% past $u(t_d)$ AFTER the load stops; in Case (b), the mass already peaked at $2 u_{\\text{st}}$ during loading.',
    sanityCheckFa: 'در حالت (الف) تقریب ضربه خالص $I/(m\\omega_n) = 2\\pi(0.25)u_{\\text{st}} = 31.42\\;\\text{mm}$ است که حدود ۱۱٪ محافظه‌کارانه‌تر از مقدار دقیق $28.28\\;\\text{mm}$ است (تأیید مرز $t_d/T_n = 0.25$).',
    sanityCheckEn: 'Pure-impulse check for Case (a): $I/(m\\omega_n) = 31.42\\;\\text{mm}$ (+11% conservative vs. exact $28.28\\;\\text{mm}$).',
  },
  {
    id: 'ex_4_3',
    number: '۴.۳',
    part: 3,
    titleFa: 'حل نیروی انفجاری نمایی $p(t) = F_0 e^{-\\alpha t}$ با انتگرال دوهامل (نیروی غیرپالسی دلخواه)',
    titleEn: 'Response to Exponentially Decaying Blast Load $p(t) = F_0 e^{-\\alpha t}$ via Duhamel’s Integral',
    problemStatementFa:
      'یک پانل سازه‌ای نامیرا با جرم $m = 2{,}000\\;\\text{kg}$ و فرکانس طبیعی $\\omega_n = 20\\;\\text{rad/s}$ از سکون تحت موج انفجار نمایی $p(t) = F_0 e^{-\\alpha t}$ با $F_0 = 80\\;\\text{kN}$ و نرخ افت $\\alpha = 20\\;\\text{s}^{-1}$ قرار می‌گیرد. با استفاده از انتگرال دوهامل، رابطه بسته $u(t)$ را استخراج کرده و جابه‌جایی در $t = 0.10\\;\\text{s}$ را محاسبه کنید.',
    problemStatementEn:
      'An undamped structural panel ($m = 2{,}000\\;\\text{kg}$, $\\omega_n = 20\\;\\text{rad/s}$) starts from rest under an exponential blast wave $p(t) = F_0 e^{-\\alpha t}$ with $F_0 = 80\\;\\text{kN}$ and $\\alpha = 20\\;\\text{s}^{-1}$. Use Duhamel’s integral to derive $u(t)$ and evaluate $u(0.10\\;\\text{s})$.',
    givenDataFa: ['$m = 2{,}000\\;\\text{kg}$, $\\omega_n = 20\\;\\text{rad/s} \\Rightarrow k = m\\omega_n^2 = 800\\;\\text{kN/m}$', '$F_0 = 80\\;\\text{kN}$, $\\alpha = 20\\;\\text{s}^{-1}$, $\\zeta = 0$'],
    givenDataEn: ['$m = 2{,}000\\;\\text{kg}$, $\\omega_n = 20\\;\\text{rad/s}$, $k = 800\\;\\text{kN/m}$, $F_0 = 80\\;\\text{kN}$, $\\alpha = 20\\;\\text{s}^{-1}$'],
    unknownsFa: ['فرمول بسته $u(t)$ از انتگرال دوهامل و مقدار عددی $u(0.10\\;\\text{s})$'],
    unknownsEn: ['Closed-form $u(t)$ via Duhamel’s integral and numerical $u(0.10\\;\\text{s})$'],
    assumptionsFa: ['سیستم خطی نامیرا با شرایط اولیه صفر'],
    assumptionsEn: ['Linear undamped SDOF starting from rest'],
    unitCheckFa: '$u_{\\text{st}} = F_0/k = 80/800 = 0.100\\;\\text{m} = 100\\;\\text{mm}$؛ نسبت بی‌بعد $\\alpha/\\omega_n = 20/20 = 1.0$.',
    unitCheckEn: '$u_{\\text{st}} = 80/800 = 0.100\\;\\text{m}$; dimensionless ratio $\\alpha/\\omega_n = 1.0$.',
    methodChoiceFa: 'انتگرال دوهامل با تغییر متغیر $s = t - \\tau$ برای پرهیز از بسط مثلثاتی اضافی.',
    methodChoiceEn: 'Duhamel’s integral with substitution $s = t - \\tau$ for clean exponential-trig integration.',
    equationsTex: 'u(t) = \\frac{F_0}{m\\omega_n}\\int_0^t e^{-\\alpha\\tau}\\sin\\big[\\omega_n(t-\\tau)\\big]\\,d\\tau',
    steps: [
      {
        titleFa: 'گام ۱ — تغییر متغیر $s = t - \\tau$ ($\\tau = t - s,\\; d\\tau = -ds$) و خارج کردن $e^{-\\alpha t}$:',
        titleEn: 'Step 1 — Substitute $s = t - \\tau$ and factor out $e^{-\\alpha t}$:',
        tex: 'u(t) = \\frac{F_0}{m\\omega_n}e^{-\\alpha t}\\int_0^t e^{\\alpha s}\\sin(\\omega_n s)\\,ds',
      },
      {
        titleFa: 'گام ۲ — استفاده از انتگرال استاندارد $\\int e^{\\alpha s}\\sin(\\omega_n s)\\,ds = \\frac{e^{\\alpha s}(\\alpha\\sin\\omega_n s - \\omega_n\\cos\\omega_n s)}{\\alpha^2 + \\omega_n^2}$:',
        titleEn: 'Step 2 — Evaluate standard exponential-sine integral:',
        tex: 'u(t) = \\frac{F_0}{m(\\alpha^2 + \\omega_n^2)}\\left[e^{-\\alpha t} - \\cos(\\omega_n t) + \\frac{\\alpha}{\\omega_n}\\sin(\\omega_n t)\\right]',
      },
      {
        titleFa: 'گام ۳ — جایگذاری عددی در $t = 0.10\\;\\text{s}$ ($\\omega_n t = 2.0\\;\\text{rad},\\; \\alpha t = 2.0,\\; \\alpha/\\omega_n = 1$):',
        titleEn: 'Step 3 — Numerical evaluation at $t = 0.10\\;\\text{s}$ ($\\omega_n t = 2.0\\;\\text{rad}$):',
        tex: 'u(0.10) = \\frac{80{,}000}{2{,}000(400+400)}\\big[e^{-2} - \\cos(2.0) + \\sin(2.0)\\big] = 0.050\\,[0.1353 - (-0.4161) + 0.9093] = 0.0730\\;\\text{m}',
      },
    ],
    finalAnswerFa: '$u(0.10\\;\\text{s}) = 73.0\\;\\text{mm}$ ($u/u_{\\text{st}} = 0.730$).',
    finalAnswerEn: '$u(0.10\\;\\text{s}) = 73.0\\;\\text{mm}$ ($u/u_{\\text{st}} = 0.730$).',
    interpretationFa:
      'اگرچه در لحظه $t = 0.10\\;\\text{s}$ نیروی انفجار به تنها $13.5\\%$ مقدار اولیه خود ($e^{-2}$) افت کرده، اما سازه به دلیل حافظه دینامیکی ضربه‌های گذشته در $0 \\le \\tau \\le 0.10\\;\\text{s}$ هنوز در نزدیکی بیشینه تغییرمکان خود قرار دارد.',
    interpretationEn:
      'Although the blast pressure has already decayed to $13.5\\%$ of $F_0$ at $t=0.10\\;\\text{s}$, structural memory of earlier impulses drives deflection to $73.0\\;\\text{mm}$.',
    sanityCheckFa: 'بررسی دو حد مرزی فرمول: (۱) در $t=0$: $u(0) = \\frac{F_0}{m(\\alpha^2+\\omega_n^2)}(1-1+0)=0$؛ (۲) در $\\alpha \\to 0$ (بار پله‌ای!): $u(t) \\to \\frac{F_0}{m\\omega_n^2}(1-\\cos\\omega_n t) = u_{\\text{st}}(1-\\cos\\omega_n t)$. کاملاً دقیق!',
    sanityCheckEn: 'Limit checks: $u(0)=0$, and as $\\alpha \\to 0$ the expression reduces identically to the undamped step response $u_{\\text{st}}(1-\\cos\\omega_n t)$.',
  },
  {
    id: 'ex_4_4',
    number: '۴.۴',
    part: 11,
    titleFa: 'پالس نیم‌سینوسی و مقایسه با تقریب ضربه خالص (بررسی کمی خطای تقریب پالس کوتاه)',
    titleEn: 'Half-Sine Pulse vs. Pure-Impulse Approximation (Quantitative Short-Pulse Error Check)',
    problemStatementFa:
      'یک دکل مخابراتی نامیرا با دوره طبیعی $T_n = 1.20\\;\\text{s}$ و سختی جانبی $k = 1{,}500\\;\\text{kN/m}$ تحت پالس نیم‌سینوسی $p(t) = F_0 \\sin(\\pi t/t_d)$ با دامنه $F_0 = 90\\;\\text{kN}$ و مدت $t_d = 0.24\\;\\text{s}$ قرار می‌گیرد. (الف) تکانه کل $I$ و برآورد ضربه خالص $u_{\\max,\\text{imp}}$ را حساب کنید؛ (ب) مقدار دقیق $u_{\\max}$ از رابطه بسته پالس نیم‌سینوسی را یافته و درصد خطای تقریب ضربه‌ای را تعیین کنید.',
    problemStatementEn:
      'An undamped tower ($T_n = 1.20\\;\\text{s}$, $k = 1{,}500\\;\\text{kN/m}$) experiences a half-sine pulse ($F_0 = 90\\;\\text{kN}$, $t_d = 0.24\\;\\text{s}$). Compute (a) total impulse $I$ and pure-impulse estimate $u_{\\max,\\text{imp}}$; (b) exact peak $u_{\\max}$ and the exact relative error of the short-pulse approximation.',
    givenDataFa: ['$T_n = 1.20\\;\\text{s} \\Rightarrow \\omega_n = 5.236\\;\\text{rad/s}$', '$k = 1{,}500\\;\\text{kN/m}$, $F_0 = 90\\;\\text{kN}$, $t_d = 0.24\\;\\text{s}$'],
    givenDataEn: ['$T_n = 1.20\\;\\text{s}$, $k = 1{,}500\\;\\text{kN/m}$, $F_0 = 90\\;\\text{kN}$, $t_d = 0.24\\;\\text{s}$'],
    unknownsFa: ['$I$, $u_{\\max,\\text{imp}}$, $u_{\\max,\\text{exact}}$ و درصد خطای تقریب'],
    unknownsEn: ['$I$, $u_{\\max,\\text{imp}}$, $u_{\\max,\\text{exact}}$, and percent error'],
    assumptionsFa: ['پالس کوتاه با نسبت $t_d/T_n = 0.24/1.20 = 0.20 \\le 0.25$، سیستم نامیرا'],
    assumptionsEn: ['Short pulse ($t_d/T_n = 0.20 \\le 0.25$), undamped linear SDOF'],
    unitCheckFa: '$[I] = \\text{kN}\\cdot\\text{s}$؛ $[I\\omega_n/k] = (\\text{kN}\\cdot\\text{s})(\\text{s}^{-1})/(\\text{kN/m}) = \\text{m}$.',
    unitCheckEn: '$[I\\omega_n/k] = (\\text{kN}\\cdot\\text{s})(\\text{s}^{-1})/(\\text{kN/m}) = \\text{m}$.',
    methodChoiceFa: 'مقایسه مستقیم فرمول ضربه خالص (معادله ۴.۹) با فرمول دقیق فاز ارتعاش آزاد پالس نیم‌سینوسی (معادله ۴.۷).',
    methodChoiceEn: 'Direct comparison of pure-impulse estimate (Eq. 4.9) against exact half-sine free-phase peak (Eq. 4.7).',
    equationsTex: 'I = \\frac{2}{\\pi}F_0 t_d, \\qquad u_{\\max,\\text{imp}} = \\frac{I\\omega_n}{k}, \\qquad R_{d,\\text{exact}}^{\\text{free}} = \\frac{2(t_d/T_n)}{1 - 4(t_d/T_n)^2}\\cdot 2\\cos\\!\\left(\\frac{\\pi t_d}{T_n}\\right)',
    steps: [
      {
        titleFa: 'گام ۱ — تکانه کل پالس نیم‌سینوسی و تغییرمکان استاتیکی:',
        titleEn: 'Step 1 — Total impulse and static deflection:',
        tex: 'I = \\frac{2}{\\pi}(90\\;\\text{kN})(0.24\\;\\text{s}) = 13.751\\;\\text{kN}\\cdot\\text{s}, \\qquad u_{\\text{st}} = \\frac{90}{1{,}500} = 60.0\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — تقریب ضربه خالص (بسیار سریع بدون حل انتگرال!):',
        titleEn: 'Step 2 — Pure-impulse approximation:',
        tex: 'u_{\\max,\\text{imp}} = \\frac{I\\omega_n}{k} = \\frac{13.751 \\times 5.236}{1{,}500} = 0.04800\\;\\text{m} = 48.00\\;\\text{mm} \\quad (R_{d,\\text{imp}} = 0.800)',
      },
      {
        titleFa: 'گام ۳ — پاسخ دقیق پالس نیم‌سینوسی برای $\\beta = t_d/T_n = 0.20 < 0.5$ (بیشینه در فاز ارتعاش آزاد):',
        titleEn: 'Step 3 — Exact half-sine free-vibration peak at $t_d/T_n = 0.20$:',
        tex: 'R_{d,\\text{exact}} = \\frac{4(0.20)\\cos(0.20\\pi)}{1 - 4(0.20)^2} = \\frac{0.80 \\times 0.80902}{0.84} = 0.7705 \\implies u_{\\max,\\text{exact}} = 0.7705 \\times 60.0 = 46.23\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۴ — درصد خطای نسبی تقریب ضربه خالص:',
        titleEn: 'Step 4 — Relative error of pure-impulse approximation:',
        tex: '\\text{Error} = \\frac{48.00 - 46.23}{46.23} \\times 100\\% = +3.83\\% \\quad (\\text{conservative!})',
      },
    ],
    finalAnswerFa: 'تقریب ضربه‌ای $48.00\\;\\text{mm}$ در برابر مقدار دقیق $46.23\\;\\text{mm}$ (تنها $+3.83\\%$ خطای محافظه‌کارانه).',
    finalAnswerEn: 'Pure-impulse estimate $48.00\\;\\text{mm}$ vs. exact $46.23\\;\\text{mm}$ (only $+3.83\\%$ conservative error).',
    interpretationFa:
      'این مثال نشان می‌دهد که در رژیم پالس کوتاه ($t_d/T_n = 0.20 \\le 0.25$) مهندس طراح می‌تواند با یک خط محاسبه تکانه $I$، پاسخ بیشینه را با دقت کمتر از ۴٪ خطا (و در سمت امن!) برآورد کند.',
    interpretationEn:
      'At $t_d/T_n = 0.20$, a one-line impulse calculation predicts exact peak displacement within $3.8\\%$ on the conservative side.',
    sanityCheckFa: 'تکانه برابر با پالس مستطیلی در همین $t_d/T_n=0.20$ خطای $6.6\\%$ دارد؛ چون پالس نیم‌سینوسی انرژی خود را در مرکز بازه متمرکز می‌کند، به ضربه متمرکز نزدیک‌تر است و خطای کمتری ($3.83\\%$) دارد.',
    sanityCheckEn: 'Because half-sine concentrates impulse near mid-pulse, its error ($3.83\\%$) is even smaller than a rectangular pulse ($6.6\\%$) at the same $t_d/T_n = 0.20$.',
  },
  {
    id: 'ex_4_5',
    number: '۴.۵',
    part: 13,
    titleFa: 'تحریک پالسی زمین (گسل نزدیک): تفکیک جابه‌جایی نسبی $u(t)$ از جابه‌جایی مطلق $u^t(t)$ و برش پایه',
    titleEn: 'Near-Fault Base Ground Motion Pulse: Relative Drift $u(t)$ vs. Absolute $u^t(t)$ & Base Shear',
    problemStatementFa:
      'یک سازه یک‌طبقه نامیرا با جرم $m = 40{,}000\\;\\text{kg}$ و دوره طبیعی $T_n = 1.00\\;\\text{s}$ تحت پالس شتاب زمین مستطیلی $\\ddot{u}_g(t) = a_0 = +2.5\\;\\text{m/s}^2$ در بازه $0 \\le t \\le t_d = 0.25\\;\\text{s}$ (و $\\ddot{u}_g = 0$ برای $t > 0.25\\;\\text{s}$) قرار می‌گیرد. (الف) جابه‌جایی زمین $u_g(t_d)$ و سرعت زمین $\\dot{u}_g(t_d)$ را در پایان پالس بیابید؛ (ب) جابه‌جایی نسبی $u(t_d)$ و جابه‌جایی مطلق $u^t(t_d)$ را در لحظه $t = 0.25\\;\\text{s}$ محاسبه کنید؛ (ج) بیشینه جابه‌جایی نسبی $u_{\\max}$ و بیشینه برش پایه $V_{b,\\max}$ را بیابید.',
    problemStatementEn:
      'An undamped frame ($m = 40{,}000\\;\\text{kg}$, $T_n = 1.00\\;\\text{s}$) undergoes a rectangular ground-acceleration pulse $\\ddot{u}_g(t) = +2.5\\;\\text{m/s}^2$ for $0 \\le t \\le 0.25\\;\\text{s}$. Find (a) ground displacement $u_g(t_d)$ and velocity $\\dot{u}_g(t_d)$; (b) relative drift $u(t_d)$ and total displacement $u^t(t_d)$; (c) global peak relative drift $u_{\\max}$ and peak base shear $V_{b,\\max}$.',
    givenDataFa: ['$m = 40{,}000\\;\\text{kg}$, $T_n = 1.00\\;\\text{s} \\Rightarrow \\omega_n = 2\\pi = 6.283\\;\\text{rad/s}$', '$a_0 = +2.5\\;\\text{m/s}^2$ روی $[0, 0.25\\;\\text{s}]$، شرایط اولیه صفر ($u_g(0)=\\dot{u}_g(0)=0$)'],
    givenDataEn: ['$m = 40{,}000\\;\\text{kg}$, $T_n = 1.00\\;\\text{s}$, $a_0 = +2.5\\;\\text{m/s}^2$ on $[0, 0.25\\;\\text{s}]$'],
    unknownsFa: ['$u_g(t_d),\\; \\dot{u}_g(t_d)$, $u(t_d),\\; u^t(t_d)$, $u_{\\max}$ و $V_{b,\\max}$'],
    unknownsEn: ['$u_g(t_d)$, $u(t_d)$, $u^t(t_d)$, $u_{\\max}$, and $V_{b,\\max}$'],
    assumptionsFa: ['سازه خطی نامیرا؛ قرارداد جهت مثبت زمین و بام به سمت راست'],
    assumptionsEn: ['Linear undamped SDOF; positive axis rightward for ground and roof'],
    unitCheckFa: '$[p_{\\text{eff}}/k] = [m a_0 / (m\\omega_n^2)] = [a_0/\\omega_n^2] = (\\text{m/s}^2)/\\text{s}^{-2} = \\text{m}$ (مستقل از جرم!).',
    unitCheckEn: '$[a_0/\\omega_n^2] = \\text{m}$ (relative displacement is mass-independent!).',
    methodChoiceFa: 'تبدیل حرکت پایه به نیروی زلزله مؤثر $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ (معادله ۴.۱۰) و استفاده از حل پالس مستطیلی.',
    methodChoiceEn: 'Effective seismic force $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ (Eq. 4.10) mapped directly to rectangular pulse solution.',
    equationsTex: 'p_{\\text{eff}}(t) = -m a_0, \\qquad u_{\\text{st,eff}} = -\\frac{a_0}{\\omega_n^2}, \\qquad u^t(t) = u(t) + u_g(t)',
    steps: [
      {
        titleFa: 'گام ۱ — سینماتیک زمین در $t_d = 0.25\\;\\text{s}$ (انتگرال‌گیری از $\\ddot{u}_g = +2.5\\;\\text{m/s}^2$):',
        titleEn: 'Step 1 — Ground velocity and displacement at $t_d = 0.25\\;\\text{s}$:',
        tex: '\\dot{u}_g(0.25) = a_0 t_d = 2.5(0.25) = +0.625\\;\\text{m/s}, \\qquad u_g(0.25) = \\frac{1}{2}a_0 t_d^2 = 0.5(2.5)(0.25)^2 = +78.13\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — جابه‌جایی نسبی سازه $u(t_d)$ تحت نیروی مؤثر منفی $p_{\\text{eff}} = -m a_0$ ($\\omega_n t_d = \\pi/2$):',
        titleEn: 'Step 2 — Relative drift $u(t_d)$ under effective force $-m a_0$:',
        tex: 'u_{\\text{st,eff}} = -\\frac{2.5}{(2\\pi)^2} = -63.33\\;\\text{mm} \\implies u(0.25) = -63.33\\big(1 - \\cos\\tfrac{\\pi}{2}\\big) = -63.33\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۳ — جابه‌جایی مطلق بام $u^t(0.25)$ (مجموع نسبی و زمین):',
        titleEn: 'Step 3 — Absolute roof displacement $u^t(0.25) = u + u_g$:',
        tex: 'u^t(0.25) = u(0.25) + u_g(0.25) = -63.33 + 78.13 = +14.80\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۴ — بیشینه جابه‌جایی نسبی در فاز ارتعاش آزاد ($t_d/T_n = 0.25$) و بیشینه نیروی برش پایه:',
        titleEn: 'Step 4 — Peak relative drift (in free vibration) and peak base shear:',
        tex: 'u_{\\max} = 2|u_{\\text{st,eff}}|\\sin\\!\\left(\\frac{\\pi t_d}{T_n}\\right) = 2(63.33)\\sin\\tfrac{\\pi}{4} = 89.56\\;\\text{mm}, \\qquad V_{b,\\max} = m\\omega_n^2 u_{\\max} = 40{,}000(4\\pi^2)(0.08956) = 141.4\\;\\text{kN}',
      },
    ],
    finalAnswerFa: 'در $t=0.25\\;\\text{s}$: $u_g = +78.1\\;\\text{mm}$، $u = -63.3\\;\\text{mm}$، $u^t = +14.8\\;\\text{mm}$. بیشینه دریفت نسبی $u_{\\max} = 89.6\\;\\text{mm}$ و بیشینه برش پایه $V_{b,\\max} = 141.4\\;\\text{kN}$.',
    finalAnswerEn: 'At $t=0.25\\;\\text{s}$: $u_g=+78.1\\;\\text{mm}$, $u=-63.3\\;\\text{mm}$, $u^t=+14.8\\;\\text{mm}$. Peak drift $u_{\\max}=89.6\\;\\text{mm}$, peak base shear $V_{b,\\max}=141.4\\;\\text{kN}$.',
    interpretationFa:
      'هنگامی که زمین ناگهان به سمت راست (+78.1 mm) جهش می‌کند، اینرسی جرم باعث می‌شود بام عقب بماند و فقط +14.8 mm به راست برود؛ لذا ستون‌ها به اندازه $-63.3\\;\\text{mm}$ به سمت چپ خم می‌شوند! برای طراحی ستون فقط همین $u(t)$ مهم است، نه $u^t(t)$ که برای $t > 0.25\\;\\text{s}$ حتی نامحدود رشد می‌کند.',
    interpretationEn:
      'As the ground lurches $+78.1\\;\\text{mm}$ right, roof inertia lags at $+14.8\\;\\text{mm}$, creating $-63.3\\;\\text{mm}$ leftward column drift. Column design uses $u(t)$ strictly, never $u^t(t)$.',
    sanityCheckFa: 'تأیید علامت فیزیکی: شتاب زمین مثبت (به راست) باید نیروی مؤثر منفی (به چپ) و دریفت اولیه منفی ایجاد کند؛ و $|u^t| < |u_g|$ در لحظات نخستین نشان‌دهنده عقب‌ماندگی اینرسی بام است.',
    sanityCheckEn: 'Physical sign check: rightward ground acceleration creates leftward relative drift ($u < 0$) and inertial lag ($0 < u^t < u_g$).',
  },
];

// ---------------------------------------------------------------------------
// TIERED CONCEPTUAL & COMPUTATIONAL EXERCISES (Section 14)
// ---------------------------------------------------------------------------

export const CH04_PRACTICE_EXERCISES: readonly Ch04Exercise[] = [
  {
    id: 'prob_4_1',
    code: 'تمرین ۴.۱',
    kind: 'conceptual',
    level: 'easy',
    promptFa:
      'چرا واحد تابع پاسخ ضربه واحد $h(t)$ برابر $\\text{m}$ (متر) نیست، بلکه $\\text{s/kg}$ (یا $\\text{m/(N}\\cdot\\text{s)}$) است؟ چگونه در انتگرال دوهامل واحد نهایی پاسخ دوباره به متر بازمی‌گردد؟',
    promptEn:
      'Why does the unit impulse response $h(t)$ have SI units of $\\text{s/kg}$ rather than meters, and how does Duhamel’s integral recover meters?',
    solutionFa:
      'زیرا $h(t)$ پاسخ به «یک واحد تکانه» ($1\\;\\text{N}\\cdot\\text{s}$) است، پس تغییرمکان تقسیم بر تکانه می‌شود: $\\text{m/(N}\\cdot\\text{s)} = \\text{s/kg}$. در انتگرال دوهامل، عبارت $p(\\tau)\\,d\\tau$ دارای واحد تکانه ($\\text{N}\\cdot\\text{s}$) است که در ضرب با $h(t-\\tau)$ واحد تکانه ساده شده و دقیقاً متر ($\\text{m}$) باقی می‌ماند.',
    solutionEn:
      '$h(t)$ is displacement per unit impulse ($\\text{m}/(\\text{N}\\cdot\\text{s}) = \\text{s/kg}$). Inside Duhamel’s integral, multiplying by $p(\\tau)\\,d\\tau$ ($\\text{N}\\cdot\\text{s}$) cancels impulse and recovers meters.',
    solutionTex: '[u(t)] = [h(t-\\tau)]\\cdot[p(\\tau)\\,d\\tau] = \\frac{\\text{m}}{\\text{N}\\cdot\\text{s}} \\cdot (\\text{N}\\cdot\\text{s}) = \\text{m}',
  },
  {
    id: 'prob_4_2',
    code: 'تمرین ۴.۲',
    kind: 'computational',
    level: 'easy',
    promptFa:
      'سیستم SDOF نامیرا با جرم $m = 10{,}000\\;\\text{kg}$ و سختی $k = 4{,}000\\;\\text{kN/m}$ از سکون تحت ضربه خالصی با تکانه $I = 2{,}500\\;\\text{N}\\cdot\\text{s}$ قرار می‌گیرد. سرعت آنی پس از ضربه $\\dot{u}(0^+)$ و بیشینه تغییرمکان $u_{\\max}$ را بیابید.',
    promptEn:
      'An undamped SDOF system ($m = 10{,}000\\;\\text{kg}$, $k = 4{,}000\\;\\text{kN/m}$) starts from rest under a pure impulse $I = 2{,}500\\;\\text{N}\\cdot\\text{s}$. Find $\\dot{u}(0^+)$ and $u_{\\max}$.',
    solutionFa:
      'سرعت آنی برابر $I/m = 2{,}500/10{,}000 = 0.250\\;\\text{m/s}$ و فرکانس طبیعی $\\omega_n = \\sqrt{4\\times 10^6 / 10^4} = 20\\;\\text{rad/s}$ است؛ بنابراین بیشینه تغییرمکان $u_{\\max} = \\dot{u}(0^+)/\\omega_n = 12.5\\;\\text{mm}$ خواهد بود.',
    solutionEn:
      '$\\dot{u}(0^+) = I/m = 0.250\\;\\text{m/s}$ and $\\omega_n = 20\\;\\text{rad/s}$, yielding $u_{\\max} = 0.250/20 = 12.5\\;\\text{mm}$.',
    solutionTex: '\\dot{u}(0^+) = \\frac{2{,}500}{10{,}000} = 0.250\\;\\text{m/s}, \\qquad u_{\\max} = \\frac{I}{m\\omega_n} = \\frac{0.250}{20} = 12.5\\;\\text{mm}',
  },
  {
    id: 'prob_4_3',
    code: 'تمرین ۴.۳',
    kind: 'conceptual',
    level: 'medium',
    promptFa:
      'در یک سازه نامیرا تحت نیروی پله‌ای با زمان خیز محدود $t_r$، چرا اگر دقیقاً $t_r = T_n$ انتخاب شود، نوسان باقی‌مانده برای $t > t_r$ کاملاً صفر می‌شود و سازه روی $u_{\\text{st}}$ بی‌حرکت می‌ایستد؟',
    promptEn:
      'In an undamped SDOF system under a finite-rise step force, why does residual vibration vanish identically for $t > t_r$ whenever $t_r = T_n$?',
    solutionFa:
      'زیرا در طول فاز رمپ ($0 \\le t \\le T_n$)، پاسخ برابر $u(t) = u_{\\text{st}}[t/T_n - \\frac{1}{2\\pi}\\sin(2\\pi t/T_n)]$ است. در لحظه $t = T_n$، جابه‌جایی دقیقاً برابر $u_{\\text{st}}$ و سرعت $\\dot{u}(T_n) = (u_{\\text{st}}/T_n)(1 - \\cos 2\\pi) = 0$ است! پس سازه دقیقاً در نقطه تعادل جدید با سرعت صفر به فاز نیروی ثابت تحویل داده می‌شود.',
    solutionEn:
      'At $t = T_n$, the ramp delivers the mass to $u(T_n) = u_{\\text{st}}$ with zero velocity $\\dot{u}(T_n) = (u_{\\text{st}}/T_n)(1-\\cos 2\\pi) = 0$, leaving zero energy for residual oscillation.',
    solutionTex: 'u(T_n) = u_{\\text{st}}, \\qquad \\dot{u}(T_n) = \\frac{u_{\\text{st}}}{T_n}(1 - \\cos 2\\pi) = 0 \\implies u(t) \\equiv u_{\\text{st}} \\;\\; (t \\ge T_n)',
  },
  {
    id: 'prob_4_4',
    code: 'تمرین ۴.۴',
    kind: 'computational',
    level: 'medium',
    promptFa:
      'دو سازه نامیرای یکسان ($T_n = 0.50\\;\\text{s},\\; k = 2{,}000\\;\\text{kN/m}$) تحت دو پالس با مدت یکسان $t_d = 0.40\\;\\text{s}$ و دامنه یکسان $F_0 = 60\\;\\text{kN}$ قرار می‌گیرند: سازه (۱) پالس مستطیلی و سازه (۲) پالس مثلثی متقارن. بیشینه تغییرمکان هر دو سازه را از روی طیف شوک مقایسه کنید.',
    promptEn:
      'Two identical undamped oscillators ($T_n = 0.50\\;\\text{s}$, $k = 2{,}000\\;\\text{kN/m}$) face equal-amplitude ($F_0 = 60\\;\\text{kN}$), equal-duration ($t_d = 0.40\\;\\text{s}$) rectangular and symmetrical triangular pulses. Compare their peak displacements.',
    solutionFa:
      'نسبت $t_d/T_n = 0.40/0.50 = 0.80$ و $u_{\\text{st}} = 60/2{,}000 = 30\\;\\text{mm}$ است. برای پالس مستطیلی چون $0.80 \\ge 0.5$، داریم $R_d = 2.00 \\Rightarrow u_{\\max} = 60.0\\;\\text{mm}$. برای پالس مثلثی در $t_d/T_n = 0.80$، بیشینه در فاز دوم/آزاد حدود $R_d \\approx 1.46 \\Rightarrow u_{\\max} \\approx 43.8\\;\\text{mm}$ (حدود ۲۷٪ کمتر).',
    solutionEn:
      'With $t_d/T_n = 0.80$ and $u_{\\text{st}} = 30\\;\\text{mm}$: rectangular gives $R_d = 2.00 \\Rightarrow 60.0\\;\\text{mm}$; symmetrical triangular gives $R_d \\approx 1.46 \\Rightarrow 43.8\\;\\text{mm}$ (~27% smaller).',
    solutionTex: 'u_{\\max}^{\\text{rect}} = 2.00 \\times 30 = 60.0\\;\\text{mm}, \\qquad u_{\\max}^{\\text{tri}} \\approx 1.46 \\times 30 = 43.8\\;\\text{mm}',
  },
  {
    id: 'prob_4_5',
    code: 'تمرین ۴.۵',
    kind: 'conceptual',
    level: 'advanced',
    promptFa:
      'چرا انتگرال دوهامل را نمی‌توان برای تحلیل یک قاب بتنی که در حین زلزله دچار تسلیم غیرالاستیک (Yielding) می‌شود به کار برد؟ در این حالت چه روشی جایگزین است؟',
    promptEn:
      'Why does Duhamel’s integral fail for a reinforced-concrete frame that yields inelastically during an earthquake, and what method replaces it?',
    solutionFa:
      'انتگرال دوهامل مستقیماً بر اصل برهم‌نهی خطی (Linear Superposition) و تغییرناپذیری سختی $k$ با زمان (LTI) استوار است. به محض تسلیم سازه، سختی مماسی $k_T(u)$ تغییر می‌کند و پاسخ به مجموع دو ضربه دیگر برابر مجموع پاسخ‌های تک‌تک آن‌ها نیست. تنها راه حل، انتگرال‌گیری عددی گام‌به‌گام (فصل ۵ و ۷، مانند روش نیومارک-بتا یا تفاضل مرکزی با به‌روزرسانی سختی در هر گام $\\Delta t$) است.',
    solutionEn:
      'Duhamel’s integral relies strictly on linear superposition and constant stiffness $k$. Once yielding alters tangent stiffness $k_T(u)$, superposition fails and step-by-step numerical time integration (Ch. 5 & 7) is mandatory.',
    solutionTex: 'f_S(u_1 + u_2) \\neq f_S(u_1) + f_S(u_2) \\implies \\text{Duhamel invalid; use incremental } \\Delta t \\text{ integration}',
  },
  {
    id: 'prob_4_6',
    code: 'تمرین ۴.۶',
    kind: 'computational',
    level: 'advanced',
    promptFa:
      'سازه SDOF نامیرا در حالت تشدید نیم‌سینوسی دقیق $t_d = T_n/2$ تحت پالس $p(t) = F_0\\sin(\\omega_n t)$ روی $[0, T_n/2]$ قرار می‌گیرد. با حدگیری لُهوپیتال از پاسخ فاز اجباری، مقدار دقیق $u(t_d)/u_{\\text{st}}$ و دامنه ارتعاش آزاد پس از $t_d$ را ثابت کنید.',
    promptEn:
      'For an undamped SDOF system under a resonant half-sine pulse ($t_d = T_n/2$), derive $u(t_d)/u_{\\text{st}}$ and the post-pulse free-vibration amplitude via L’Hôpital’s limit.',
    solutionFa:
      'برای $t_d = T_n/2$، پاسخ فاز اجباری برابر $u(t)/u_{\\text{st}} = \\frac{1}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)$ است. در پایان پالس ($\\omega_n t_d = \\pi$): $u(t_d)/u_{\\text{st}} = \\frac{1}{2}(0 - \\pi(-1)) = \\pi/2 \\approx 1.5708$ و سرعت $\\dot{u}(t_d) = \\frac{1}{2}\\omega_n u_{\\text{st}}(\\omega_n t_d\\sin\\pi) = 0$ است! بنابراین بیشینه مطلق دقیقاً در لحظه $t = t_d$ رخ داده و دامنه ارتعاش آزاد برابر همان $\\pi/2$ باقی می‌ماند.',
    solutionEn:
      'For $t_d = T_n/2$, $u(t)/u_{\\text{st}} = \\frac{1}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)$. At $\\omega_n t_d = \\pi$: $u(t_d)/u_{\\text{st}} = \\pi/2 \\approx 1.571$ with $\\dot{u}(t_d)=0$, so the free-vibration amplitude equals $\\pi/2$.',
    solutionTex: '\\frac{u(t_d)}{u_{\\text{st}}} = \\frac{1}{2}(\\sin\\pi - \\pi\\cos\\pi) = \\frac{\\pi}{2} \\approx 1.5708, \\qquad \\dot{u}(t_d) = 0',
  },
];

// ---------------------------------------------------------------------------
// 10 COMMON MISTAKES & EXAM TRAPS CLINIC (Section 17)
// ---------------------------------------------------------------------------

export const CH04_MISCONCEPTIONS: readonly Ch04Misconception[] = [
  {
    id: 'mis_4_1',
    number: 1,
    titleFa: 'فرض نادرست همیشگی‌بودن ضریب دینامیکی ۲ در هر بارگذاری',
    titleEn: 'Assuming the Dynamic Factor Is Always 2.0 for Every Dynamic Load',
    wrongFa: '«بیشینه پاسخ دینامیکی هر بار ناگهانی یا پالسی برابر $2 u_{\\text{st}}$ است.»',
    wrongEn: '“Peak dynamic displacement under any sudden or pulse load is always $2 u_{\\text{st}}$.”',
    correctFa:
      'مقدار $R_d = 2.0$ فقط حد بالای بار پله‌ای نامیرای با زمان خیز صفر (یا پالس مستطیلی با $t_d \\ge T_n/2$) است. در پالس‌های کوتاه $R_d$ می‌تواند بسیار کوچک‌تر از ۱ باشد، و در تحریک‌های چندچرخه‌ای هارمونیک می‌تواند به $10$ یا $20$ برسد!',
    correctEn:
      '$R_d = 2.0$ applies strictly to an undamped sudden step (or rectangular pulse with $t_d\\ge T_n/2$). Short pulses can have $R_d < 1$, whereas multi-cycle harmonic loads can reach $R_d \\gg 2$.',
    exampleFa: 'در پالس مثلثی با $t_d/T_n = 0.20$، داریم $R_d \\approx 0.61$ (کمتر از تغییرمکان استاتیکی!).',
    exampleEn: 'A triangular pulse at $t_d/T_n = 0.20$ produces only $R_d \\approx 0.61 < 1$.',
    preventionFa: 'همواره قبل از انتخاب $R_d$، شکل بار، نسبت $t_d/T_n$ (یا $t_r/T_n$) و میرایی $\\zeta$ را بررسی کنید.',
    preventionEn: 'Always check waveform shape, duration/rise ratio ($t_d/T_n$ or $t_r/T_n$), and $\\zeta$.',
  },
  {
    id: 'mis_4_2',
    number: 2,
    titleFa: 'نادیده‌گرفتن فاز ارتعاش آزاد پس از پایان پالس ($t > t_d$)',
    titleEn: 'Ignoring the Post-Pulse Free-Vibration Phase ($t > t_d$)',
    wrongFa: '«چون نیرو در $t = t_d$ صفر می‌شود، بیشینه پاسخ باید بین $0$ و $t_d$ رخ دهد.»',
    wrongEn: '“Since the load stops at $t = t_d$, maximum displacement must occur within $[0, t_d]$.”',
    correctFa:
      'در پالس‌های کوتاه ($t_d < T_n/2$)، جرم هنگام پایان پالس سرعت بالایی دارد و به حرکت در جهت مثبت ادامه می‌دهد؛ بنابراین بیشینه مطلق پس از قطع کامل نیرو و در فاز ارتعاش آزاد ($t > t_d$) رخ می‌دهد.',
    correctEn:
      'For short pulses ($t_d < T_n/2$), high momentum at $t = t_d$ drives the mass further after loading stops, placing the global peak in free vibration ($t > t_d$).',
    exampleFa: 'در مثال ۴.۲(الف) با $t_d/T_n=0.25$: $u(t_d)=20\\;\\text{mm}$ ولی قله واقعی در فاز آزاد $28.3\\;\\text{mm}$ است (+41% بیشتر!).',
    exampleEn: 'In Example 4.2(a): $u(t_d)=20\\;\\text{mm}$ but the true free-vibration peak is $28.3\\;\\text{mm}$ (+41%).',
    preventionFa: 'همیشه دو بیشینه را جداگانه چک کنید: $u_{\\max}^{\\text{forced}}$ روی $[0,t_d]$ و دامنه آزاد $\\sqrt{u(t_d)^2+(\\dot{u}(t_d)/\\omega_n)^2}$.',
    preventionEn: 'Always compare both forced peak on $[0, t_d]$ and post-pulse free-vibration amplitude.',
  },
  {
    id: 'mis_4_3',
    number: 3,
    titleFa: 'اشتباه در تفکیک متغیر $t$ (زمان مشاهده) و $\\tau$ (زمان اعمال ضربه) در دوهامل',
    titleEn: 'Confusing Observation Time $t$ with Integration Dummy Variable $\\tau$ in Duhamel',
    wrongFa: 'نوشتن $\\int_0^t p(t)\\,h(t-\\tau)\\,d\\tau$ یا بیرون آوردن $\\sin[\\omega_d(t-\\tau)]$ از انتگرال برحسب $\\tau$.',
    wrongEn: 'Writing $p(t)$ inside the $\\tau$-integral or pulling $\\tau$-dependent terms outside.',
    correctFa:
      'در انتگرال $\\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$، متغیر انتگرال‌گیری $\\tau$ است و $t$ در طول انتگرال‌گیری ثابت فرض می‌شود. تنها تابع‌های خالص $t$ (پس از بسط $\\sin[\\omega_d(t-\\tau)]$) می‌توانند بیرون از انتگرال بیایند.',
    correctEn:
      '$\\tau$ is the integration variable while $t$ is held fixed. Only pure functions of $t$ (after expanding $\\sin[\\omega_d(t-\\tau)]$) may factor outside.',
    exampleFa: '$e^{-\\zeta\\omega_n(t-\\tau)} = e^{-\\zeta\\omega_n t} \\cdot e^{+\\zeta\\omega_n\\tau}$؛ فقط $e^{-\\zeta\\omega_n t}$ بیرون می‌آید!',
    exampleEn: '$e^{-\\zeta\\omega_n(t-\\tau)} = e^{-\\zeta\\omega_n t}e^{+\\zeta\\omega_n\\tau}$: only $e^{-\\zeta\\omega_n t}$ pulls outside.',
    preventionFa: 'به‌عنوان آزمون سریع، مطمئن شوید در پاسخ نهایی هیچ اثری از متغیر مصنوعی $\\tau$ باقی نمانده باشد.',
    preventionEn: 'Quick sanity check: the dummy variable $\\tau$ must disappear completely from the final expression for $u(t)$.',
  },
  {
    id: 'mis_4_4',
    number: 4,
    titleFa: 'استفاده از انتگرال دوهامل برای سازه‌های غیرخطی یا دارای تغییر سختی',
    titleEn: 'Applying Duhamel’s Integral to Nonlinear or Yielding Structures',
    wrongFa: '«انتگرال دوهامل برای هر بار دلخواهی کار می‌کند، پس برای زلزله در سازه غیرخطی هم معتبر است.»',
    wrongEn: '“Duhamel’s integral works for any load, so it applies to nonlinear seismic structures.”',
    correctFa:
      'دوهامل به «هر بار دلخواه» تعمیم می‌یابد اما به‌شرطی که **سازه خطی و تغییرناپذیر با زمان (LTI)** بماند. در سازه غیرخطی اصل برهم‌نهی می‌شکند و باید از انتگرال‌گیری عددی گام‌به‌گام (فصل ۵ و ۷) استفاده کرد.',
    correctEn:
      'Duhamel handles arbitrary loads ONLY for linear time-invariant systems; once stiffness changes or yields, superposition fails.',
    exampleFa: 'یک قاب الاستو-پلاستیک پس از تسلیم، سختی $k_T=0$ دارد و پاسخ ضربه $h(t-\\tau)$ ثابت ندارد.',
    exampleEn: 'An elastoplastic frame changes tangent stiffness upon yielding, invalidating a fixed kernel $h(t-\\tau)$.',
    preventionFa: 'پیش از نوشتن دوهامل، فرض «خطی الاستیک با $m,c,k$ ثابت» را صریحاً بررسی کنید.',
    preventionEn: 'Verify constant linear $(m, c, k)$ before invoking convolution.',
  },
  {
    id: 'mis_4_5',
    number: 5,
    titleFa: 'به‌کارگیری تقریب ضربه خالص ($I\\,h(t)$) برای پالس‌های بلند ($t_d/T_n > 1/4$)',
    titleEn: 'Using the Pure-Impulse Approximation Outside the Short-Pulse Regime',
    wrongFa: 'استفاده از $u_{\\max} \\approx I/(m\\omega_n)$ برای پالس مستطیلی با $t_d/T_n = 1.0$.',
    wrongEn: 'Using $u_{\\max} \\approx I/(m\\omega_n)$ for a rectangular pulse at $t_d/T_n = 1.0$.',
    correctFa:
      'در $t_d/T_n = 1.0$ تقریب ضربه‌ای عدد $R_d = 2\\pi \\approx 6.28$ می‌دهد در حالی که پاسخ دقیق $R_d = 2.00$ است (بیش از ۲۱۴٪ خطا!). تقریب ضربه خالص فقط برای $t_d/T_n \\lesssim 1/4$ معتبر است.',
    correctEn:
      'At $t_d/T_n = 1.0$, pure-impulse predicts $R_d = 2\\pi = 6.28$ vs. exact $2.00$ (+214% error!). Limit its use strictly to $t_d/T_n \\lesssim 1/4$.',
    exampleFa: 'مرز کنترل: همواره اول نسبت بی‌بعد $t_d / T_n$ را حساب کنید؛ اگر بزرگ‌تر از $0.25$ بود از حل دقیق یا طیف شوک استفاده کنید.',
    exampleEn: 'Always check $t_d / T_n$ first: if $> 0.25$, use exact pulse equations or shock spectra.',
    preventionFa: 'شرط $t_d/T_n \\le 0.25$ را همیشه کنار فرمول $u_{\\max} \\approx I/(m\\omega_n)$ بنویسید.',
    preventionEn: 'Always annotate $t_d/T_n \\le 0.25$ alongside $u_{\\max} \\approx I/(m\\omega_n)$.',
  },
  {
    id: 'mis_4_6',
    number: 6,
    titleFa: 'اغراق در اثر میرایی معمول سازه‌ای بر کاهش نخستین قله یک پالس کوتاه',
    titleEn: 'Overestimating Structural Damping’s Effect on the First Peak of a Single Pulse',
    wrongFa: '«چون در تشدید هارمونیک میرایی ۵٪ دامنه را شدیداً کم می‌کند، در یک ضربه منفرد هم قله اول را نصف می‌کند.»',
    wrongEn: '“Since $5\\%$ damping drastically cuts harmonic resonance, it halves the first peak of a single shock pulse.”',
    correctFa:
      'در یک پالس منفرد، قله اول ظرف کمتر از نیم‌چرخه رخ می‌دهد و میراگر زمان کمی برای اتلاف انرژی دارد؛ لذا میرایی ۵٪ قله اول را تنها حدود ۵٪ تا ۸٪ کم می‌کند، اما نوسان‌های پس از پالس را سریع خاموش می‌سازد.',
    correctEn:
      'First-peak shock occurs in under half a cycle, so $5\\%$ damping reduces it by only ~5–8%, while strongly damping post-pulse free vibration.',
    exampleFa: 'در نیروی پله‌ای: $R_d(\\zeta=0)=2.00$ در برابر $R_d(\\zeta=0.05)=1.855$ (فقط ۷.۳٪ کاهش).',
    exampleEn: 'Step load: $R_d(0) = 2.00$ vs. $R_d(0.05) = 1.855$ (only 7.3% reduction).',
    preventionFa: 'بین «تشدید چندچرخه‌ای» (کنترل با میرایی) و «شوک تک‌پالسی» (کنترل با سختی و اینرسی) تمایز قائل شوید.',
    preventionEn: 'Distinguish multi-cycle resonance (damping-controlled) from single-pulse shock (stiffness/inertia-controlled).',
  },
  {
    id: 'mis_4_7',
    number: 7,
    titleFa: 'اشتباه‌گرفتن جابه‌جایی نسبی $u(t)$ با جابه‌جایی مطلق $u^t(t)$ در تحریک پایه',
    titleEn: 'Confusing Relative Drift $u(t)$ with Absolute Displacement $u^t(t)$ in Base Excitation',
    wrongFa: 'محاسبه نیروی برش پایه به صورت $V_b = k u^t(t)$ یا نوشتن $m\\ddot{u} + c\\dot{u} + ku = +m\\ddot{u}_g$.',
    wrongEn: 'Computing base shear as $V_b = k u^t(t)$ or dropping the minus sign in $-m\\ddot{u}_g$.',
    correctFa:
      'نیروی فنر و میراگر فقط تابع تغییرشکل نسبی ستون‌ها ($u = u^t - u_g$) است: $V_b = ku(t)$؛ اما اینرسی تابع شتاب مطلق $\\ddot{u}^t$ است که علامت منفی $-m\\ddot{u}_g(t)$ را در سمت راست ایجاد می‌کند.',
    correctEn:
      'Elastic shear depends strictly on relative drift $V_b = k u(t)$, while inertia uses $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$, creating $-m\\ddot{u}_g(t)$ on the RHS.',
    exampleFa: 'اگر زمین جابه‌جایی ماندگار $D_g = 20\\;\\text{cm}$ داشته باشد و سازه آرام بگیرد، $u^t = 20\\;\\text{cm}$ اما $u = 0$ و برش پایه صفر است!',
    exampleEn: 'At permanent ground offset $D_g = 20\\;\\text{cm}$ after settling, $u^t = 20\\;\\text{cm}$ yet column drift $u = 0$ and $V_b = 0$.',
    preventionFa: 'همیشه نمودار آزاد جرم را با فلش $u^t$ برای اینرسی و $u$ برای فنر/میراگر رسم کنید.',
    preventionEn: 'Always draw the FBD with $\\ddot{u}^t$ on inertia and $u, \\dot{u}$ on spring and damper.',
  },
  {
    id: 'mis_4_8',
    number: 8,
    titleFa: 'فراموشی پیوستگی جابه‌جایی و سرعت در نقاط تغییر ضابطه بارهای چندمرحله‌ای',
    titleEn: 'Forgetting Continuity of $u$ and $\\dot{u}$ Across Piecewise Load Boundaries',
    wrongFa: 'حل فاز دوم ($t > t_r$ یا $t > t_d$) با فرض شرایط اولیه صفر جدید در ابتدای فاز دوم.',
    wrongEn: 'Resetting $u = 0, \\dot{u} = 0$ when starting the second phase of a piecewise load.',
    correctFa:
      'چون جرم $m > 0$ دارد و بار در $t_r$ یا $t_d$ ضربه دیراک ندارد، هر دو کمیت $u(t)$ و $\\dot{u}(t)$ در مرز فازها پیوسته‌اند و مقادیر پایان فاز قبل دقیقاً شرایط اولیه فاز بعد هستند.',
    correctEn:
      'Unless a Dirac delta occurs at the boundary, both $u$ and $\\dot{u}$ are continuous: end values of phase 1 are the initial conditions of phase 2.',
    exampleFa: 'در پله با زمان خیز محدود، مقدارهای $u(t_r)$ و $\\dot{u}(t_r)$ از فاز رمپ تعیین‌کننده دامنه نوسان باقی‌مانده‌اند.',
    exampleEn: 'In finite-rise step loading, $u(t_r)$ and $\\dot{u}(t_r)$ from the ramp govern residual oscillation.',
    preventionFa: 'در روش چندفازه یا از برهم‌نهی رمپ/پله استفاده کنید یا حتماً کادر «شرایط پیوستگی در $t=t_1$» را جدا بنویسید.',
    preventionEn: 'Either use ramp/step superposition or explicitly compute a continuity box for $(u, \\dot{u})$ at every break.',
  },
  {
    id: 'mis_4_9',
    number: 9,
    titleFa: 'خطاهای واحدی رایج میان $\\text{kN}$، $\\text{N}$، $\\text{mm}$، $\\text{m}$ و $\\text{rad/s}$ در برابر $\\text{Hz}$',
    titleEn: 'Unit-Conversion Errors Between kN/N, mm/m, and rad/s vs. Hz',
    wrongFa: 'جایگذاری $k$ برحسب $\\text{kN/m}$ کنار $m$ برحسب $\\text{kg}$ در $\\sqrt{k/m}$ یا استفاده از $f_n$ به‌جای $\\omega_n = 2\\pi f_n$.',
    wrongEn: 'Mixing $k$ in $\\text{kN/m}$ with $m$ in $\\text{kg}$ inside $\\sqrt{k/m}$, or using $f_n$ instead of $\\omega_n$.',
    correctFa:
      'در معادله $\\omega_n = \\sqrt{k/m}$ باید $k$ برحسب $\\text{N/m}$ و $m$ برحسب $\\text{kg}$ (یا هر دو برحسب تن و $\\text{kN/m}$) باشند؛ و در تمام توابع مثلثاتی و ضرب $I\\omega_n/k$ حتماً فرکانس زاویه‌ای $\\omega_n$ ($\\text{rad/s}$) به کار می‌رود.',
    correctEn:
      'Match base SI units ($\\text{N/m}$ with $\\text{kg}$, or $\\text{kN/m}$ with metric tons) in $\\sqrt{k/m}$, and always use angular $\\omega_n$ ($\\text{rad/s}$) in trig functions and $I\\omega_n/k$.',
    exampleFa: 'اگر $k = 8{,}000\\;\\text{kN/m}$ را اشتباهاً بدون ضرب در $1000$ در $\\sqrt{k/m}$ بگذارید، $\\omega_n$ به اندازه $\\sqrt{1000} \\approx 31.6$ برابر کوچک‌تر می‌شود!',
    exampleEn: 'Omitting the $10^3$ factor on $\\text{kN/m}$ shrinks $\\omega_n$ by $\\sqrt{1000} \\approx 31.6\\times$.',
    preventionFa: 'در سطر اول حل هر مسئله، تمام ورودی‌ها را در یک کادر به واحدهای سازگار $(\\text{kg}, \\text{m}, \\text{s}, \\text{N})$ تبدیل کنید.',
    preventionEn: 'Convert all inputs to consistent base SI $(\\text{kg}, \\text{m}, \\text{s}, \\text{N})$ in line 1 of every solution.',
  },
  {
    id: 'mis_4_10',
    number: 10,
    titleFa: 'حذف شرایط اولیه غیرصفر ($u_0, \\dot{u}_0$) هنگام نوشتن پاسخ کامل دوهامل',
    titleEn: 'Omitting Non-Zero Initial Conditions When Applying Duhamel’s Integral',
    wrongFa: 'استفاده از $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$ برای سازه‌ای که در $t=0$ از پیش در حال حرکت بوده است.',
    wrongEn: 'Using pure Duhamel integral alone when $u(0) \\ne 0$ or $\\dot{u}(0) \\ne 0$.',
    correctFa:
      'انتگرال دوهامل فقط پاسخ از حالت سکون مطلق را تولید می‌کند. اگر سازه در $t=0$ دارای $u_0$ یا $\\dot{u}_0$ باشد، باید پاسخ ارتعاش آزاد ناشی از شرایط اولیه (فصل ۲) به آن اضافه گردد: $u(t) = u_{\\text{IC}}(t) + u_{\\text{Duhamel}}(t)$.',
    correctEn:
      'Duhamel’s integral assumes zero initial state. Non-zero ICs add the Ch. 2 free-vibration term linearly: $u(t) = u_{\\text{IC}}(t) + u_{\\text{Duhamel}}(t)$.',
    exampleFa: 'وقتی پالس دوم در حین نوسان باقی‌مانده پالس اول اعمال می‌شود، $u_{\\text{IC}}$ نقش حیاتی دارد.',
    exampleEn: 'A second shock hitting an already-oscillating frame requires $u_{\\text{IC}}(t)$ superposed with Duhamel.',
    preventionFa: 'همیشه صورت مسئله را از نظر عبارت «از حالت سکون» بررسی کنید؛ در غیر این صورت جمله $u_{\\text{IC}}(t)$ را اضافه نمایید.',
    preventionEn: 'Always check whether the system starts from rest before omitting $u_{\\text{IC}}(t)$.',
  },
];

// ---------------------------------------------------------------------------
// SECTION 18: FORMULA REVIEW SHEET, DECISION CRITERIA & CHAPTER 5 BRIDGE
// ---------------------------------------------------------------------------

export const CH04_FORMULA_SHEET: readonly Ch04FormulaSheetItem[] = [
  {
    categoryFa: '۱. ضربه واحد و دوهامل',
    categoryEn: '1. Impulse & Duhamel',
    labelFa: 'تابع پاسخ ضربه واحد زیرمیرا ($0 \\le \\zeta < 1$)',
    labelEn: 'Underdamped Unit Impulse Response',
    tex: 'h(t) = \\frac{1}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t), \\qquad [h] = \\frac{\\text{s}}{\\text{kg}}',
    scopeFa: 'سیستم SDOF خطی، $t \\ge 0$، شروع از سکون',
    scopeEn: 'Linear SDOF, $t \\ge 0$, zero ICs',
  },
  {
    categoryFa: '۱. ضربه واحد و دوهامل',
    categoryEn: '1. Impulse & Duhamel',
    labelFa: 'انتگرال دوهامل کامل (با شرایط اولیه دلخواه)',
    labelEn: 'Complete Duhamel Integral (with ICs)',
    tex: 'u(t) = e^{-\\zeta\\omega_n t}\\!\\left[u_0\\cos\\omega_d t + \\frac{\\dot{u}_0 + \\zeta\\omega_n u_0}{\\omega_d}\\sin\\omega_d t\\right] + \\int_0^t p(\\tau)\\,h(t-\\tau)\\,d\\tau',
    scopeFa: 'هر بار دلخواه $p(t)$ در سیستم خطی LTI',
    scopeEn: 'Any arbitrary $p(t)$ on linear LTI SDOF',
  },
  {
    categoryFa: '۲. پله، رمپ و زمان خیز',
    categoryEn: '2. Step, Ramp & Rise Time',
    labelFa: 'بیشینه پاسخ پله‌ای ناگهانی میرا ($R_d$ و $t_{\\max}$)',
    labelEn: 'Damped Sudden-Step Peak Factor',
    tex: 'R_d = 1 + \\exp\\!\\left(-\\frac{\\pi\\zeta}{\\sqrt{1-\\zeta^2}}\\right), \\qquad t_{\\max} = \\frac{\\pi}{\\omega_d}',
    scopeFa: '$p(t) = F_0 H(t)$، زیرمیرا ($\\zeta=0 \\Rightarrow R_d = 2$)',
    scopeEn: '$p(t)=F_0 H(t)$, underdamped ($\\zeta=0 \\Rightarrow R_d=2$)',
  },
  {
    categoryFa: '۲. پله، رمپ و زمان خیز',
    categoryEn: '2. Step, Ramp & Rise Time',
    labelFa: 'نیروی رمپی و پله با زمان خیز محدود ($\\zeta = 0$)',
    labelEn: 'Undamped Ramp & Finite-Rise Step',
    tex: '\\frac{u_{\\text{ramp}}(t)}{u_{\\text{st}}} = \\frac{t}{t_r} - \\frac{\\sin(\\omega_n t)}{\\omega_n t_r}, \\qquad u_{\\text{rise}}(t) = u_{\\text{ramp}}(t) - u_{\\text{ramp}}(t - t_r)\\,H(t-t_r)',
    scopeFa: 'نوسان باقی‌مانده در $t_r/T_n = 1, 2, 3, \\dots$ صفر است',
    scopeEn: 'Zero residual vibration at integer $t_r/T_n$',
  },
  {
    categoryFa: '۳. پالس‌های کانونی و تقریب ضربه',
    categoryEn: '3. Pulses & Impulse Approx',
    labelFa: 'طیف شوک پالس مستطیلی نامیرا ($t_d/T_n$)',
    labelEn: 'Undamped Rectangular-Pulse Shock Spectrum',
    tex: 'R_d^{\\text{rect}} = \\begin{cases} 2\\sin\\!\\left(\\dfrac{\\pi t_d}{T_n}\\right), & \\dfrac{t_d}{T_n} < \\dfrac{1}{2} \\\\[8pt] 2, & \\dfrac{t_d}{T_n} \\ge \\dfrac{1}{2} \\end{cases}',
    scopeFa: 'بیشینه در فاز آزاد برای $t_d < T_n/2$ و در فاز اجباری برای $t_d \\ge T_n/2$',
    scopeEn: 'Free-phase peak for $t_d<T_n/2$; forced peak for $t_d\\ge T_n/2$',
  },
  {
    categoryFa: '۳. پالس‌های کانونی و تقریب ضربه',
    categoryEn: '3. Pulses & Impulse Approx',
    labelFa: 'تقریب ضربه خالص برای پالس‌های کوتاه ($t_d/T_n \\lesssim 1/4$)',
    labelEn: 'Short-Pulse Pure-Impulse Approximation',
    tex: 'I = \\int_0^{t_d} p(\\tau)\\,d\\tau, \\qquad u(t) \\approx I\\,h(t), \\qquad u_{\\max}^{\\zeta=0} \\approx \\frac{I}{m\\omega_n} = \\frac{I\\omega_n}{k}',
    scopeFa: 'معتبر فقط برای $t_d/T_n \\lesssim 1/4$ (مستقل از شکل پالس)',
    scopeEn: 'Valid strictly for $t_d/T_n \\lesssim 1/4$ (shape-independent)',
  },
  {
    categoryFa: '۴. تحریک پایه (حرکت زمین)',
    categoryEn: '4. Ground Motion Excitation',
    labelFa: 'معادله حرکت لرزه‌ای، دوهامل لرزه‌ای و رابطه نسبی/مطلق',
    labelEn: 'Seismic EOM, Duhamel & Relative/Absolute Identity',
    tex: 'm\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t), \\qquad u^t(t) = u(t) + u_g(t), \\qquad V_b(t) = k\\,u(t)',
    scopeFa: 'برش پایه فقط از جابه‌جایی نسبی $u(t)$ محاسبه می‌شود',
    scopeEn: 'Base shear depends strictly on relative drift $u(t)$',
  },
];

export const CH04_DECISION_RULES: readonly Ch04DecisionRule[] = [
  {
    id: 'dec_1',
    excitationTypeFa: 'پالس کوتاه با $t_d / T_n \\le 0.25$ (هر شکلی)',
    excitationTypeEn: 'Any short pulse with $t_d/T_n \\le 0.25$',
    recommendedMethodFa: 'تقریب ضربه خالص ($I = \\int p\\,dt$)',
    recommendedMethodEn: 'Pure-Impulse Approximation ($I\\,h(t)$)',
    rationaleFa: 'پاسخ مستقل از شکل پالس است و با خطای محافظه‌کارانه کمتر از ۱۰٪ در یک سطر به دست می‌آید.',
    rationaleEn: 'Shape-independent estimate within <10% conservative error in one line.',
    keyCheckTex: 'u_{\\max} \\approx \\frac{I}{m\\omega_n}',
  },
  {
    id: 'dec_2',
    excitationTypeFa: 'پله، رمپ، پله خیزدار، پالس مستطیلی/مثلثی',
    excitationTypeEn: 'Step, ramp, finite-rise, rectangular/triangular pulse',
    recommendedMethodFa: 'روش کلاسیک ODE یا برهم‌نهی رمپ/پله + طیف شوک',
    recommendedMethodEn: 'Classical ODE / Ramp-Step Superposition + Shock Spectrum',
    rationaleFa: 'فرمول بسته دقیق دارد و برای بیشینه‌گیری سریع، منحنی طیف شوک $R_d(t_d/T_n)$ پاسخ مستقیم می‌دهد.',
    rationaleEn: 'Exact closed-form solutions and direct peak lookup via $R_d(t_d/T_n)$.',
    keyCheckTex: 'u_{\\max} = R_d\\,\\frac{F_0}{k}',
  },
  {
    id: 'dec_3',
    excitationTypeFa: 'نیروی تحلیلی پیوسته دلخواه ($e^{-\\alpha t}, t e^{-\\alpha t}, \\dots$) در سازه خطی',
    excitationTypeEn: 'Smooth analytical arbitrary force on linear SDOF',
    recommendedMethodFa: 'انتگرال دوهامل (کانولوشن)',
    recommendedMethodEn: 'Duhamel’s Integral (Convolution)',
    rationaleFa: 'بدون نیاز به حدس جواب خصوصی و اعمال پیوستگی چندفازه، مستقیماً $u(t)$ را می‌دهد.',
    rationaleEn: 'Direct unified integral without guessing particular solutions.',
    keyCheckTex: 'u(t) = \\int_0^t p(\\tau)\\,h(t-\\tau)\\,d\\tau',
  },
  {
    id: 'dec_4',
    excitationTypeFa: 'شتاب‌نگاشت ثبت‌شده زلزله یا سازه غیرخطی (تسلیم‌شونده)',
    excitationTypeEn: 'Digitized earthquake record or nonlinear yielding SDOF',
    recommendedMethodFa: 'انتگرال‌گیری عددی گام‌به‌گام (فصل ۵ چوپرا)',
    recommendedMethodEn: 'Step-by-Step Numerical Integration (Chopra Ch. 5)',
    rationaleFa: 'داده‌های جدولی گسسته و تغییر سختی غیرخطی امکان حل تحلیلی یا دوهامل ندارند؛ گام $\\Delta t/T_n \\le 0.1$ ضروری است.',
    rationaleEn: 'Discrete records and nonlinear stiffness require incremental time-stepping with small $\\Delta t/T_n$.',
    keyCheckTex: '\\Delta t \\le \\min\\!\\left(0.1\\,T_n,\\; \\Delta t_{\\text{record}}\\right)',
  },
];

export const CH04_CHAPTER5_BRIDGE: readonly Ch04Chapter5Link[] = [
  {
    id: 'ch5_1',
    titleFa: 'گسسته‌سازی تاریخچه بار و زمان ($t_i = i\\,\\Delta t$)',
    titleEn: 'Time & Load Discretization ($t_i = i\\,\\Delta t$)',
    summaryFa:
      'همان ایده‌ای که در انیمیشن دوهامل دیدید (تقسیم $p(t)$ به نوارهای $\\Delta\\tau$)، در فصل ۵ به روش‌های دقیق‌تر درون‌یابی خطی نیرو، تفاضل مرکزی (Central Difference) و خانواده نیومارک-بتا (Newmark-$\\beta$) تبدیل می‌شود.',
    summaryEn:
      'The discrete impulse slicing from Duhamel’s integral evolves in Chapter 5 into piecewise-linear interpolation, Central Difference, and Newmark-$\\beta$ algorithms.',
  },
  {
    id: 'ch5_2',
    titleFa: 'از طیف شوک پالس منفرد به طیف پاسخ زلزله (فصل ۶)',
    titleEn: 'From Single-Pulse Shock Spectra to Earthquake Response Spectra (Ch. 6)',
    summaryFa:
      'نمودار $R_d(t_d/T_n)$ که در فصل ۴ برای پالس‌های مستطیلی، نیم‌سینوسی و مثلثی ساختید، دقیقاً نیای مستقیم «طیف پاسخ تغییرمکان، سرعت و شتاب زلزله» ($S_d, S_v, S_a$) در فصل ۶ و آیین‌نامه‌های لرزه‌ای (ASCE 7 / استاندارد ۲۸۰۰) است.',
    summaryEn:
      'The shock spectrum $R_d(t_d/T_n)$ constructed here is the direct conceptual ancestor of Chapter 6 earthquake response spectra ($S_d, S_v, S_a$) and seismic design codes.',
  },
  {
    id: 'ch5_3',
    titleFa: 'گسترش به رفتار غیرالاستیک و شکل‌پذیری (فصل ۷)',
    titleEn: 'Extension to Inelastic Ductile Systems (Ch. 7)',
    summaryFa:
      'با کنار گذاشتن محدودیت خطی‌بودن دوهامل و به‌کارگیری روش‌های عددی فصل ۵، در فصل ۷ بررسی خواهید کرد که تسلیم کنترل‌شده چگونه نیروی برش پایه زلزله را کاهش داده و ضریب رفتار $R$ را تعریف می‌کند.',
    summaryEn:
      'Moving beyond Duhamel’s linearity limit via Chapter 5 numerical solvers prepares you for Chapter 7 inelastic response and seismic strength-reduction factors.',
  },
];
