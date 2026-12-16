/**
 * Independent University Monograph Core Data — Chopra Chapter 4 (6th Ed.)
 * "Response to Arbitrary, Step, and Pulse Excitations" (§§4.1–4.12)
 *
 * Strictly pure ASCII/English LaTeX inside math delimiters (zero Persian inside KaTeX).
 * Independently authored explanations, derivations, diagrams, and animation specs.
 */

export type Ch04ContentTier = 'core_chopra' | 'supplementary' | 'advanced';

export type Ch04DiagramId =
  | 'sdof_arbitrary_input'
  | 'unit_impulse_response'
  | 'duhamel_superposition'
  | 'step_force_response'
  | 'ramp_force_response'
  | 'finite_rise_step'
  | 'three_pulses_compare'
  | 'equal_impulse_pulses'
  | 'shock_spectra_compare'
  | 'damping_effect_step_pulse'
  | 'base_motion_rel_abs';

export interface Ch04SubsectionRef {
  sec: string;
  titleFa: string;
  titleEn: string;
  part: number;
  noteFa: string;
  noteEn: string;
}

export interface Ch04NomenclatureRow {
  symbolTex: string;
  nameFa: string;
  nameEn: string;
  siUnit: string;
  noteFa: string;
  noteEn: string;
}

export interface Ch04ConceptCard {
  id: string;
  part: number;
  secRef: string;
  tier: Ch04ContentTier;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  keyTakeawayFa: string;
  keyTakeawayEn: string;
}

export interface Ch04DerivationStep {
  labelFa: string;
  labelEn: string;
  tex: string;
}

export interface Ch04DerivationParam {
  symbolTex: string;
  meaningFa: string;
  meaningEn: string;
  unit: string;
}

export interface Ch04Derivation {
  id: string;
  eqNumber: string;
  part: number;
  secRef: string;
  tier: Ch04ContentTier;
  titleFa: string;
  titleEn: string;
  physicalConceptFa: string;
  physicalConceptEn: string;
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  steps: readonly Ch04DerivationStep[];
  finalResultTex: string;
  parameters: readonly Ch04DerivationParam[];
  limitationsFa: string;
  limitationsEn: string;
}

export interface Ch04DiagramSpec {
  id: Ch04DiagramId;
  figNum: string;
  part: number;
  titleFa: string;
  titleEn: string;
  componentsFa: readonly string[];
  componentsEn: readonly string[];
  captionFa: string;
  captionEn: string;
  educationalGoalFa: string;
  educationalGoalEn: string;
}

export interface Ch04AnimationSpec {
  id: string;
  number: number;
  labIndex: number;
  titleFa: string;
  titleEn: string;
  objectiveFa: string;
  objectiveEn: string;
  physicsTakeawayFa: string;
  physicsTakeawayEn: string;
}

export const CH04_EDITION_PROVENANCE = {
  primaryBookFa:
    'دینامیک سازه‌ها — پروفسور آنیل کی. چوپرا، ویرایش ششم (۲۰۲۰ / ۲۰۲۳)، فصل چهارم: پاسخ به تحریک‌های دلخواه، پله‌ای و پالسی (بخش‌های ۴.۱ تا ۴.۱۲)',
  primaryBookEn:
    'Dynamics of Structures — Anil K. Chopra, 6th Edition, Chapter 4: Response to Arbitrary, Step, and Pulse Excitations (§§4.1–4.12)',
  differencesFa:
    'در ویرایش‌های چهارم تا ششم کتاب چوپرا، ساختار اصلی فصل چهارم شامل پاسخ به ضربه واحد ($\\S 4.1$)، انتگرال دوهامل ($\\S 4.2$)، نیروی پله‌ای ($\\S 4.3$)، نیروی رمپی ($\\S 4.4$)، پله‌ای با زمان خیز محدود ($\\S 4.5$)، روش‌های حل ($\\S 4.6$)، پالس‌های مستطیلی، نیم‌سینوسی و مثلثی متقارن ($\\S 4.7\\text{–}4.9$)، اثر شکل پالس و تقریب ضربه‌ای ($\\S 4.10$)، اثر میرایی لزج ($\\S 4.11$) و پاسخ به تحریک پالسی زمین ($\\S 4.12$) است. در برخی ویرایش‌های قدیمی‌تر، نیروی رمپی و پله‌ای با زمان خیز محدود با یکدیگر ادغام یا با شماره‌گذاری متفاوتی ارائه شده‌اند و چوپرا از نماد $p_o$ برای دامنه نیرو و $u_{st,o}$ برای تغییرمکان استاتیکی استفاده می‌کند؛ در این درس‌نامه برای یکدستی با مراجع ارتعاشات و فصل‌های قبل، از نماد $F_0$ (هم‌ارز $p_o$)، $u_{\\text{st}} = F_0/k$، $t_d$ (مدت پالس) و $t_r$ (زمان خیز) در کل متن استفاده شده است.',
  differencesEn:
    'In Chopra 4th–6th Editions, Chapter 4 spans unit impulse (§4.1), Duhamel’s integral (§4.2), step force (§4.3), ramp (§4.4), finite-rise step (§4.5), solution methods (§4.6), rectangular/half-sine/triangular pulses (§§4.7–4.9), pulse-shape effects & short-pulse impulse approximation (§4.10), viscous damping effects (§4.11), and pulse ground motion (§4.12). Earlier editions occasionally merged ramp and finite-rise step subsections. Throughout this monograph we unify notation using $F_0$ (equivalent to Chopra’s $p_o$), $u_{\\text{st}} = F_0/k$, $t_r$, and $t_d$.',
  subsections: [
    {
      sec: '§4.1',
      titleFa: 'پاسخ به ضربه واحد (Unit Impulse)',
      titleEn: 'Response to Unit Impulse',
      part: 2,
      noteFa: 'تابع دلتای دیراک $\\delta(t)$، تغییر لحظه‌ای سرعت $1/m$ و تابع پاسخ ضربه $h(t)$',
      noteEn: 'Dirac delta $\\delta(t)$, instantaneous velocity jump $1/m$, and impulse response $h(t)$',
    },
    {
      sec: '§4.2',
      titleFa: 'پاسخ به نیروی دلخواه — انتگرال دوهامل',
      titleEn: 'Response to Arbitrary Force — Duhamel’s Integral',
      part: 3,
      noteFa: 'برهم‌نهی خطی ضربه‌های متوالی: $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$',
      noteEn: 'Linear superposition of differential impulses: $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$',
    },
    {
      sec: '§4.3',
      titleFa: 'پاسخ به نیروی پله‌ای ناگهانی',
      titleEn: 'Step Force',
      part: 4,
      noteFa: 'تابع هویساید $H(t)$، بیشینه نامیرای $R_d = 2$ و فراجهش میرا $1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$',
      noteEn: 'Heaviside step $H(t)$, undamped peak $R_d = 2$, and damped overshoot $1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$',
    },
    {
      sec: '§4.4',
      titleFa: 'پاسخ به نیروی رمپی (خطی افزاینده)',
      titleEn: 'Ramp or Linearly Increasing Force',
      part: 5,
      noteFa: 'نوسان حول خط پاسخ شبه‌استاتیکی $u_{\\text{st}}(t) = F_0 t / (k t_r)$',
      noteEn: 'Oscillation about the quasi-static ramp path $u_{\\text{st}}(t) = F_0 t / (k t_r)$',
    },
    {
      sec: '§4.5',
      titleFa: 'نیروی پله‌ای با زمان خیز محدود ($t_r$)',
      titleEn: 'Step Force with Finite Rise Time ($t_r$)',
      part: 6,
      noteFa: 'کاهش شدید فراجهش دینامیکی با افزایش $t_r/T_n$ و حذف کامل نوسان باقی‌مانده در $t_r/T_n = 1, 2, 3, \\dots$',
      noteEn: 'Overshoot reduction with $t_r/T_n$ and zero residual vibration at integer $t_r/T_n$',
    },
    {
      sec: '§4.6',
      titleFa: 'روش‌های حل پاسخ بارهای پالسی و دلخواه',
      titleEn: 'Solution Methods',
      part: 7,
      noteFa: 'مقایسه روش کلاسیک ODE، انتگرال دوهامل و انتگرال‌گیری عددی گام‌به‌گام',
      noteEn: 'Comparison of classical ODE, Duhamel integral, and step-by-step numerical integration',
    },
    {
      sec: '§4.7–4.9',
      titleFa: 'پالس‌های مستطیلی، نیم‌سینوسی و مثلثی متقارن',
      titleEn: 'Rectangular, Half-Cycle Sine & Symmetrical Triangular Pulses',
      part: 8,
      noteFa: 'فاز بارگذاری اجباری ($0 \\le t \\le t_d$)، ارتعاش آزاد پس از پالس ($t > t_d$) و طیف شوک',
      noteEn: 'Forced phase ($0 \\le t \\le t_d$), free vibration ($t > t_d$), and shock spectra',
    },
    {
      sec: '§4.10',
      titleFa: 'اثر شکل پالس و تقریب بارهای ضربه‌ای کوتاه',
      titleEn: 'Effects of Pulse Shape & Approximate Analysis for Short Pulses',
      part: 11,
      noteFa: 'همگرایی تمام اشکال پالس با تکانه برابر $I$ به $u(t) \\approx I\\,h(t)$ برای $t_d / T_n \\lesssim 1/4$',
      noteEn: 'Shape-independent collapse to $u(t) \\approx I\\,h(t)$ for $t_d / T_n \\lesssim 1/4$',
    },
    {
      sec: '§4.11',
      titleFa: 'اثر میرایی لزج در بارهای پله‌ای و پالسی',
      titleEn: 'Effects of Viscous Damping',
      part: 12,
      noteFa: 'نقش محدود میرایی در نخستین قله پالس کوتاه در برابر اثر چشمگیر در فروکش ارتعاش آزاد',
      noteEn: 'Modest reduction on first peak of short pulses vs. strong decay of residual vibration',
    },
    {
      sec: '§4.12',
      titleFa: 'پاسخ به حرکت پالسی زمین (تحریک پایه)',
      titleEn: 'Response to Ground Motion',
      part: 13,
      noteFa: 'معادله $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ و تفکیک اکید $u(t)$ از $u^t(t) = u + u_g$',
      noteEn: 'Equation $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$ and strict separation of $u$ vs. $u^t = u + u_g$',
    },
  ] as readonly Ch04SubsectionRef[],
};

export const CH04_ACADEMIC_REFERENCES = [
  {
    citation: 'Chopra, A. K. (2020/2023). Dynamics of Structures: Theory and Applications to Earthquake Engineering (6th Ed.), Chapter 4 (§§4.1–4.12). Pearson.',
    roleFa: 'مرجع اصلی ساختار، طیف‌های شوک پالسی و پیوند به مهندسی زلزله',
    roleEn: 'Primary reference for chapter structure, pulse shock spectra, and seismic mechanics',
  },
  {
    citation: 'Clough, R. W., & Penzien, J. (2003). Dynamics of Structures (3rd Ed.), Chapters 6–7. Computers & Structures, Inc.',
    roleFa: 'مرجع کلاسیک انتگرال دوهامل، بارهای ضربه‌ای و مقایسه اشکال پالس',
    roleEn: 'Classic reference on Duhamel’s integral, impulsive loads, and shock spectra',
  },
  {
    citation: 'Inman, D. J. (2022). Engineering Vibration (5th Ed.), Chapter 3. Pearson.',
    roleFa: 'مرجع تکمیلی تابع پاسخ ضربه، تبدیل لاپلاس و تحلیل شرایط اولیه غیرصفر',
    roleEn: 'Supplementary text on impulse response, convolution, and non-zero initial conditions',
  },
  {
    citation: 'Rao, S. S. (2018). Mechanical Vibrations (6th Ed.), Chapter 4. Pearson.',
    roleFa: 'مرجع تکمیلی بارهای پله‌ای، رمپی و برهم‌نهی پالس‌های چندضابطه‌ای',
    roleEn: 'Supplementary reference on step, ramp, and piecewise pulse superposition',
  },
  {
    citation: 'Thomson, W. T., & Dahleh, M. D. (1998). Theory of Vibration with Applications (5th Ed.), Chapter 4; MIT OCW 2.003SC & UC Berkeley CE 225.',
    roleFa: 'مرجع دانشگاهی طیف شوک و گذار به روش‌های عددی گام‌به‌گام',
    roleEn: 'University reference for shock spectra and bridge to numerical time-stepping',
  },
] as const;

export const CH04_NOMENCLATURE: readonly Ch04NomenclatureRow[] = [
  {
    symbolTex: 'm,\\; c,\\; k',
    nameFa: 'جرم، ضریب میرایی لزج، سختی جانبی',
    nameEn: 'Mass, viscous damping coefficient, lateral stiffness',
    siUnit: 'kg, N·s/m, N/m',
    noteFa: 'پارامترهای ثابت سیستم خطی تغییرناپذیر با زمان (LTI)',
    noteEn: 'Constant physical parameters of a linear time-invariant SDOF system',
  },
  {
    symbolTex: '\\omega_n,\\; T_n,\\; \\zeta',
    nameFa: 'فرکانس طبیعی نامیرا، دوره تناوب طبیعی، نسبت میرایی',
    nameEn: 'Undamped natural frequency, natural period, damping ratio',
    siUnit: 'rad/s, s, —',
    noteFa: '$\\omega_n = \\sqrt{k/m}$، $T_n = 2\\pi/\\omega_n$ و $\\zeta = c/(2m\\omega_n)$',
    noteEn: '$\\omega_n = \\sqrt{k/m}$, $T_n = 2\\pi/\\omega_n$, $\\zeta = c/(2m\\omega_n)$',
  },
  {
    symbolTex: '\\omega_d,\\; T_d',
    nameFa: 'فرکانس طبیعی میرا و دوره تناوب میرا',
    nameEn: 'Damped natural frequency and damped period',
    siUnit: 'rad/s, s',
    noteFa: 'فقط برای زیرمیرا ($0 \\le \\zeta < 1$): $\\omega_d = \\omega_n\\sqrt{1-\\zeta^2}$ و $T_d = 2\\pi/\\omega_d$',
    noteEn: 'Underdamped only ($0 \\le \\zeta < 1$): $\\omega_d = \\omega_n\\sqrt{1-\\zeta^2}$, $T_d = 2\\pi/\\omega_d$',
  },
  {
    symbolTex: 'h(t)',
    nameFa: 'تابع پاسخ ضربه واحد (Unit Impulse Response)',
    nameEn: 'Unit impulse response function',
    siUnit: 'm/(N·s) = s/kg',
    noteFa: 'جابه‌جایی سازه ساکن به ازای یک ضربه واحد $I = 1\\;\\text{N}\\cdot\\text{s}$ در $t=0$',
    noteEn: 'Displacement from rest due to unit impulse $I = 1\\;\\text{N}\\cdot\\text{s}$ at $t=0$',
  },
  {
    symbolTex: 'p(t),\\; F_0,\\; I',
    nameFa: 'نیروی دلخواه، دامنه بیشینه نیرو، تکانه کل پالس',
    nameEn: 'Arbitrary force, peak force amplitude, total impulse',
    siUnit: 'N, N, N·s',
    noteFa: 'تکانه کل برابر سطح زیر نمودار نیرو–زمان است: $I = \\int_0^{t_d} p(\\tau)\\,d\\tau$',
    noteEn: 'Total impulse equals area under force–time curve: $I = \\int_0^{t_d} p(\\tau)\\,d\\tau$',
  },
  {
    symbolTex: 't,\\; \\tau',
    nameFa: 'زمان مشاهده پاسخ و متغیر ساختگی زمان اعمال بار',
    nameEn: 'Response observation time and dummy load-application time',
    siUnit: 's, s',
    noteFa: 'در انتگرال دوهامل $t$ ثابت نگه داشته شده و انتگرال‌گیری روی $0 \\le \\tau \\le t$ انجام می‌شود',
    noteEn: 'In Duhamel’s integral $t$ is held fixed while integrating over $0 \\le \\tau \\le t$',
  },
  {
    symbolTex: 't_r,\\; t_d',
    nameFa: 'زمان خیز بار پله‌ای و مدت کل پالس',
    nameEn: 'Finite rise time and total pulse duration',
    siUnit: 's, s',
    noteFa: 'نسبت‌های بی‌بعد $t_r/T_n$ و $t_d/T_n$ کنترل‌کننده اصلی رفتار دینامیکی هستند',
    noteEn: 'Dimensionless ratios $t_r/T_n$ and $t_d/T_n$ govern shock amplification',
  },
  {
    symbolTex: 'u_{\\text{st}},\\; R_d',
    nameFa: 'تغییرمکان استاتیکی مرجع و ضریب بزرگ‌نمایی دینامیکی',
    nameEn: 'Reference static deflection and Dynamic Magnification Factor',
    siUnit: 'm, —',
    noteFa: '$u_{\\text{st}} = F_0/k$ و $R_d = |u(t)|_{\\max} / u_{\\text{st}}$ (طیف شوک)',
    noteEn: '$u_{\\text{st}} = F_0/k$ and $R_d = |u(t)|_{\\max} / u_{\\text{st}}$ (shock spectrum)',
  },
  {
    symbolTex: 'u(t),\\; u_g(t),\\; u^t(t)',
    nameFa: 'جابه‌جایی نسبی سازه، جابه‌جایی زمین، جابه‌جایی مطلق',
    nameEn: 'Relative structural displacement, ground displacement, total absolute displacement',
    siUnit: 'm, m, m',
    noteFa: 'رابطه سینماتیکی بنیادی: $u^t(t) = u(t) + u_g(t)$؛ کرنش و نیروی داخلی فقط تابع $u(t)$ است',
    noteEn: 'Kinematic identity $u^t(t) = u(t) + u_g(t)$; internal member forces depend ONLY on $u(t)$',
  },
  {
    symbolTex: '\\ddot{u}_g(t),\\; p_{\\text{eff}}(t)',
    nameFa: 'شتاب زمین و نیروی زلزله مؤثر معادل',
    nameEn: 'Ground acceleration and equivalent effective earthquake force',
    siUnit: 'm/s², N',
    noteFa: '$p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$؛ علامت منفی ناشی از نیروی اینرسی در دستگاه شتاب‌دار پایه است',
    noteEn: '$p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$; negative sign arises from inertial lag of mass',
  },
];

export const CH04_CONCEPT_CARDS: readonly Ch04ConceptCard[] = [
  // SECTION 1: Prerequisites & Big Picture
  {
    id: 'c4_p1_1',
    part: 1,
    secRef: '§4.0',
    tier: 'core_chopra',
    titleFa: 'چرا بارهای دلخواه، پله‌ای و پالسی قلب دینامیک سازه‌ها هستند؟',
    titleEn: 'Why Arbitrary, Step, and Pulse Loads Are Central to Structural Dynamics',
    bodyFa:
      'در فصل ۲ دیدیم سازه پس از رهاسازی از شرایط اولیه چگونه آزادانه نوسان می‌کند (ارتعاش آزاد)، و در فصل ۳ رفتار سازه را تحت بارهای هارمونیک و تناوبی ماندگار بررسی کردیم. اما بسیاری از خطرناک‌ترین بارهای واقعی در مهندسی عمران — مانند موج انفجار (Blast Wave)، ضربه سقوط بار یا برخورد کشتی به پایه پل، ترمز ناگهانی جرثقیل سقفی، بازشدن آنی دریچه سد، و پالس‌های سرعت‌بالای گسل نزدیک در زلزله (Near-Fault Velocity Pulses) — نه تناوبی هستند و نه فرصت رسیدن به حالت ماندگار (Steady-State) دارند! این بارها گذرا (Transient)، غیرتناوبی و دارای مدت محدودند؛ از این رو پاسخ بیشینه سازه معمولاً در نخستین چرخه رخ می‌دهد و درک دقیق مکانیزم انتقال تکانه به سازه حیاتی است.',
    bodyEn:
      'Chapter 2 covered free vibration and Chapter 3 addressed steady-state harmonic/periodic loads. Yet many critical civil engineering loads—blast waves, ship-pier impacts, sudden crane braking, dam gate openings, and near-fault seismic pulses—are non-periodic and transient. Peak structural response occurs within the first cycle, making impulse-transfer mechanics essential.',
    keyTakeawayFa: 'در بارگذاری‌های پالسی و ضربه‌ای، برخلاف بار هارمونیک فصل ۳، تشدید چندچرخه‌ای فرصت شکل‌گیری ندارد و نسبت مدت بار به دوره طبیعی ($t_d/T_n$) نقش اصلی را بازی می‌کند.',
    keyTakeawayEn: 'Unlike Chapter 3 multi-cycle resonance, transient pulse peaks are governed by the pulse-duration ratio $t_d/T_n$ rather than steady-state damping.',
  },
  {
    id: 'c4_p1_2',
    part: 1,
    secRef: '§4.0',
    tier: 'core_chopra',
    titleFa: 'مرور مدل SDOF خطی، قرارداد علامت‌ها و تفکیک چهار نوع پاسخ',
    titleEn: 'Linear SDOF Review, Sign Conventions & Four Distinct Response Types',
    bodyFa:
      'معادله حرکت یک سیستم یک درجه آزادی خطی و تغییرناپذیر با زمان (Linear Time-Invariant SDOF) به صورت $m\\ddot{u} + c\\dot{u} + ku = p(t)$ است که در آن $u(t)$ مثبت در جهت محور مرجع (معمولاً راست یا بالا) و نیروی خارجی $p(t)$ در همان جهت مثبت تعریف می‌شود. برای جلوگیری از هرگونه سردرگمی در طول فصل باید چهار مفهوم را کاملاً از هم جدا کنیم: (۱) **پاسخ آزاد** ($u_{\\text{free}}$) صرفاً ناشی از شرایط اولیه $u(0), \\dot{u}(0)$ هنگام صفر بودن نیرو؛ (۲) **پاسخ اجباری از سکون** ($u_{\\text{forced}}$) ناشی از $p(t)$ با شرایط اولیه صفر (خروجی مستقیم انتگرال دوهامل)؛ (۳) **پاسخ کل** ($u_{\\text{total}} = u_{\\text{free}} + u_{\\text{forced}}$) در سیستم خطی؛ و (۴) **پاسخ ناشی از تحریک پایه** که در آن $u(t) = u^t(t) - u_g(t)$ جابه‌جایی نسبی سازه نسبت به زمین متحرک است.',
    bodyEn:
      'A linear time-invariant SDOF oscillator satisfies $m\\ddot{u} + c\\dot{u} + ku = p(t)$ with positive $u$ and $p$ aligned. Four concepts must remain distinct: (1) free response from initial conditions $u(0), \\dot{u}(0)$; (2) zero-IC forced response given directly by Duhamel’s integral; (3) total response $u_{\\text{free}} + u_{\\text{forced}}$; and (4) base-excitation relative drift $u = u^t - u_g$.',
    keyTakeawayFa: 'فرمول انتگرال دوهامل به تنهایی فرض می‌کند سیستم در $t=0$ کاملاً ساکن است ($u(0)=0, \\dot{u}(0)=0$). در غیر این صورت پاسخ آزاد شرایط اولیه باید به آن اضافه شود.',
    keyTakeawayEn: 'Duhamel’s integral assumes zero initial conditions; non-zero $u(0), \\dot{u}(0)$ require adding the homogeneous free-vibration response.',
  },

  // SECTION 2: Unit Impulse Response
  {
    id: 'c4_p2_1',
    part: 2,
    secRef: '§4.1',
    tier: 'core_chopra',
    titleFa: 'ضربه ایده‌آل، تابع دلتای دیراک و معنای فیزیکی پرش ناگهانی سرعت',
    titleEn: 'Ideal Impulse, Dirac Delta Function & Physical Meaning of Instantaneous Velocity Jump',
    bodyFa:
      'یک نیروی بسیار بزرگ که در بازه زمانی فوق‌العاده کوتاه $\\varepsilon \\to 0$ وارد می‌شود به‌گونه‌ای که مساحت زیر نمودار نیرو–زمان (تکانه کل $I = \\int_0^\\varepsilon p(t)\\,dt$) ثابت و برابر یک واحد ($1\\;\\text{N}\\cdot\\text{s}$) باقی بماند، «ضربه واحد ایده‌آل» (Unit Impulse) نامیده می‌شود و با تابع تعمیم‌یافته دلتای دیراک $\\delta(t)$ نمایش می‌یابد ($\\int_0^-{}^+ \\delta(t)\\,dt = 1$). تفاوت فیزیکی مهم: یک نیروی واقعی بسیار کوتاه (مانند برخورد چکش) همواره مدت متناهی $\\varepsilon > 0$ دارد و جابه‌جایی کوچکی در حین ضربه ایجاد می‌کند؛ اما در مدل ایده‌آل $\\delta(t)$، پیش از آنکه جرم فرصت حرکت پیدا کند ($u(0^+) = 0$)، تمام تکانه واحد صرف تغییر مومنتوم شده و سرعت سازه به‌طور آنی از صفر به $\\dot{u}(0^+) = I/m = 1/m$ جهش می‌یابد. از لحظه $t = 0^+$ به بعد دیگر هیچ نیروی خارجی وجود ندارد و سیستم وارد یک ارتعاش آزاد خالص می‌شود!',
    bodyEn:
      'An ideal unit impulse is the limit of a huge force acting over $\\varepsilon \\to 0$ with fixed impulse area $I = 1\\;\\text{N}\\cdot\\text{s}$, represented by Dirac’s delta $\\delta(t)$. Whereas a real hammer blow has finite duration $\\varepsilon > 0$, an ideal impulse imparts momentum instantaneously so $u(0^+) = 0$ and $\\dot{u}(0^+) = 1/m$, after which the system undergoes pure free vibration.',
    keyTakeawayFa: 'ضربه واحد در $t=0$ دقیقاً معادل ارتعاش آزاد با شرایط اولیه $u(0^+) = 0$ و $\\dot{u}(0^+) = 1/m$ است — و واحد $h(t)$ برابر $\\text{m}/(\\text{N}\\cdot\\text{s}) = \\text{s/kg}$ است، نه متر!',
    keyTakeawayEn: 'A unit impulse at $t=0$ is dynamically identical to free vibration from $u(0^+)=0, \\dot{u}(0^+)=1/m$, and $h(t)$ has SI units $\\text{s/kg}$, not meters.',
  },
  {
    id: 'c4_p2_2',
    part: 2,
    secRef: '§4.1',
    tier: 'supplementary',
    titleFa: 'وابستگی تابع پاسخ ضربه $h(t)$ به جرم، فرکانس طبیعی و میرایی',
    titleEn: 'Sensitivity of $h(t)$ to Mass, Natural Frequency, and Damping',
    bodyFa:
      'در سیستم خطی زیرمیرا ($0 \\le \\zeta < 1$)، تابع پاسخ ضربه برابر $h(t) = \\frac{1}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t)$ برای $t \\ge 0$ است. این رابطه سه حقیقت فیزیکی عمیق را آشکار می‌سازد: (۱) افزایش جرم $m$ یا افزایش سختی $k$ (چون $m\\omega_n = \\sqrt{mk}$) دامنه $h(t)$ را کوچک می‌کند، زیرا سازه سنگین‌تر سرعت اولیه کمتری می‌گیرد و سازه سخت‌تر زودتر حرکت را متوقف می‌کند؛ (۲) شیب اولیه نمودار $h(t)$ در $t=0^+$ برابر $\\dot{h}(0^+) = 1/m$ است که کاملاً مستقل از سختی $k$ و میرایی $c$ است! (۳) افزایش $\\zeta$ هم قله نخست را اندکی کاهش می‌دهد و هم با عامل $e^{-\\zeta\\omega_n t}$ نوسان‌های بعدی را سریع‌تر خاموش می‌کند. در حالت بحرانی ($\\zeta=1$) و فرامیرا ($\\zeta>1$) نوسان سینوسی کاملاً ناپدید شده و $h(t)$ همواره مثبت می‌ماند.',
    bodyEn:
      'For underdamped systems ($0 \\le \\zeta < 1$), $h(t) = \\frac{1}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t)$. Increasing $m$ or $k$ lowers peak $h(t)$ since $m\\omega_n = \\sqrt{mk}$; initial slope $\\dot{h}(0^+) = 1/m$ depends solely on mass; and higher $\\zeta$ accelerates exponential decay while modestly trimming the first peak.',
    keyTakeawayFa: 'فرمول سینوسی $h(t)$ صرفاً برای سیستم‌های زیرمیرا ($0 \\le \\zeta < 1$) معتبر است؛ در $\\zeta=1$ پاسخ به $(t/m)e^{-\\omega_n t}$ تبدیل می‌شود.',
    keyTakeawayEn: 'The sinusoidal form of $h(t)$ holds strictly for underdamped systems ($0 \\le \\zeta < 1$); at $\\zeta=1$ it transitions to $(t/m)e^{-\\omega_n t}$.',
  },

  // SECTION 3: Arbitrary Force & Duhamel's Integral
  {
    id: 'c4_p3_1',
    part: 3,
    secRef: '§4.2',
    tier: 'core_chopra',
    titleFa: 'ایده برهم‌نهی خطی، نقش دو متغیر $t$ و $\\tau$ و مفهوم حافظه دینامیکی',
    titleEn: 'Linear Superposition, Roles of $t$ vs. $\\tau$, and Dynamic Memory',
    bodyFa:
      'هر نیروی دلخواه $p(t)$ را می‌توان به زنجیره‌ای از نوارهای بسیار باریک به عرض $d\\tau$ تقسیم کرد. نوار واقع در لحظه گذشته $\\tau$ (با $0 \\le \\tau \\le t$) تکانه‌ای دیفرانسیلی برابر $dI = p(\\tau)\\,d\\tau$ به سازه وارد می‌کند. چون سیستم خطی و تغییرناپذیر با زمان است، این ضربه در لحظه حال $t$ — یعنی پس از گذشت تأخیر زمانی $(t - \\tau)$ — تغییرمکانی برابر $du(t) = [p(\\tau)\\,d\\tau]\\,h(t-\\tau)$ ایجاد می‌کند. جمع سهم تمام نوارهای گذشته از $\\tau = 0$ تا لحظه حاضر $\\tau = t$ به «انتگرال دوهامل» (Duhamel’s Integral) یا کانولوشن (Convolution) می‌انجامد: $u(t) = \\int_0^t p(\\tau)\\,h(t-\\tau)\\,d\\tau$. این انتگرال بیانگر «حافظه میراشونده سازه» است: بارهایی که خیلی قبل‌تر وارد شده‌اند (تأخیر $t-\\tau$ بزرگ)، به دلیل عامل $e^{-\\zeta\\omega_n(t-\\tau)}$ سهم کمتری در پاسخ لحظه فعلی دارند.',
    bodyEn:
      'An arbitrary force $p(t)$ is sliced into infinitesimal impulses $dI = p(\\tau)\\,d\\tau$ acting at past instant $\\tau \\in [0, t]$. By linearity and time-invariance, each impulse produces $du(t) = p(\\tau)h(t-\\tau)\\,d\\tau$ after elapsed time $(t-\\tau)$. Summing all past slices yields Duhamel’s integral $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$, encoding the structure’s exponentially fading memory.',
    keyTakeawayFa: 'در انتگرال دوهامل، $t$ زمان مشاهده پاسخ (ثابت در حین انتگرال‌گیری) و $\\tau$ زمان اعمال بار (متغیر انتگرال‌گیری از $0$ تا $t$) است. جابه‌جایی این دو متغیر یکی از رایج‌ترین خطاهای امتحانی است!',
    keyTakeawayEn: 'In Duhamel’s integral, $t$ is the fixed observation instant and $\\tau \\in [0, t]$ is the dummy integration variable; swapping them invalidates the integral.',
  },
  {
    id: 'c4_p3_2',
    part: 3,
    secRef: '§4.2',
    tier: 'supplementary',
    titleFa: 'شرایط اعتبار انتگرال دوهامل و ترکیب آن با شرایط اولیه غیرصفر',
    titleEn: 'Validity Conditions of Duhamel’s Integral & Non-Zero Initial Conditions',
    bodyFa:
      'انتگرال دوهامل تنها زمانی معتبر است که سیستم **خطی** باشد (اصل برهم‌نهی برقرار باشد) و **تغییرناپذیر با زمان** باشد ($m, c, k$ در طول بارگذاری تغییر نکنند). بنابراین اگر سازه وارد رفتار غیرخطی پلاستیک (تسلیم فولاد یا ترک‌خوردگی شدید بتن) شود، دیگر نمی‌توان از انتگرال دوهامل استفاده کرد و باید به روش‌های عددی گام‌به‌گام فصل ۵ و ۷ مراجعه نمود. همچنین اگر سازه در $t=0$ ساکن نباشد ($u(0)=u_0, \\dot{u}(0)=v_0$)، به دلیل خطی بودن معادله، پاسخ کل برابر جمع پاسخ آزاد ناشی از شرایط اولیه و انتگرال دوهامل است: $u(t) = u_{\\text{IC}}(t) + \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$.',
    bodyEn:
      'Duhamel’s integral strictly requires linearity (superposition) and time-invariance (constant $m, c, k$). Once a structure yields into inelastic behavior, Duhamel fails and step-by-step numerical integration (Chapters 5 & 7) is required. For non-zero initial conditions $u_0, v_0$, add the homogeneous free-vibration response linearly to Duhamel’s integral.',
    keyTakeawayFa: 'انتگرال دوهامل برای سیستم‌های غیرخطی یا تسلیم‌شونده کاملاً نامعتبر است، زیرا اصل برهم‌نهی در رفتار غیرخطی فرو می‌پاشد.',
    keyTakeawayEn: 'Duhamel’s integral cannot be applied to inelastic/nonlinear systems because superposition breaks down.',
  },

  // SECTION 4: Step Force
  {
    id: 'c4_p4_1',
    part: 4,
    secRef: '§4.3',
    tier: 'core_chopra',
    titleFa: 'نیروی پله‌ای ناگهانی، تابع هویساید و راز ضریب ۲ در بارگذاری آنی',
    titleEn: 'Sudden Step Force, Heaviside Function & Why Impact Factor Equals 2',
    bodyFa:
      'نیروی پله‌ای (Step Force) باری است که در لحظه $t=0$ به‌طور آنی از صفر به مقدار ثابت $F_0$ پرش کرده و سپس ثابت باقی می‌ماند: $p(t) = F_0 H(t)$ که $H(t)$ تابع پله واحد هویساید است. پاسخ سازه از دو بخش تشکیل می‌شود: یک **پاسخ ماندگار** ثابت برابر با تغییرمکان استاتیکی $u_{\\text{st}} = F_0/k$، و یک **پاسخ گذرای نوسانی** حول همان موقعیت تعادل جدید. در سیستم نامیرا ($\\zeta = 0$) داریم $u(t) = u_{\\text{st}}(1 - \\cos\\omega_n t)$؛ یعنی سازه نه‌تنها در $u_{\\text{st}}$ متوقف نمی‌شود، بلکه به دلیل انرژی جنبشی ذخیره‌شده هنگام عبور از موقعیت تعادل، تا **دو برابر** تغییرمکان استاتیکی ($R_d = 2.0$) در زمان $t = T_n/2$ پیشروی (Overshoot) می‌کند! حضور میرایی لزج قله اول را به $R_d = 1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$ کاهش می‌دهد و نوسان گذرا را در چند چرخه روی $u_{\\text{st}}$ آرام می‌کند.',
    bodyEn:
      'A step force jumps instantaneously to constant $F_0$ at $t=0$: $p(t) = F_0 H(t)$. The response combines a steady static offset $u_{\\text{st}} = F_0/k$ and a transient oscillation about it. Without damping, kinetic energy carries the mass to $R_d = 2.0$ at $t = T_n/2$; viscous damping lowers the first peak to $1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}$ and decays oscillations to $u_{\\text{st}}$.',
    keyTakeawayFa: 'اعمال ناگهانی یک بار ثابت (حتی بدون سرعت ضربه اولیه) در سیستم نامیرا دقیقاً ۲ برابر تغییرمکان و تنش استاتیکی ایجاد می‌کند! برای میرایی رایج ۵٪ ساختمان‌ها، این ضریب حدود $1.854$ است.',
    keyTakeawayEn: 'A suddenly applied constant load doubles static stress in an undamped elastic system ($R_d = 2.0$, or $1.854$ at $\\zeta = 5\\%$).',
  },

  // SECTION 5: Ramp Force
  {
    id: 'c4_p5_1',
    part: 5,
    secRef: '§4.4',
    tier: 'core_chopra',
    titleFa: 'نیروی رمپی (خطی افزاینده) و نوسان حول پاسخ شبه‌استاتیکی',
    titleEn: 'Ramp Force & Oscillation About the Quasi-Static Path',
    bodyFa:
      'در بارگذاری رمپی (Ramp Force)، نیرو از صفر به‌صورت خطی با نرخ ثابت افزایش می‌یابد: $p(t) = F_0 (t / t_r)$ برای $t \\ge 0$. اگر این بار فوق‌العاده آرام اعمال شود (پاسخ شبه‌استاتیکی)، سازه همواره خط مستقیم $u_{\\text{qs}}(t) = u_{\\text{st}}(t/t_r)$ را دنبال می‌کند. اما در واقعیت دینامیکی نامیرا، $u(t)/u_{\\text{st}} = t/t_r - \\sin(\\omega_n t)/(\\omega_n t_r)$ است؛ یعنی سازه پیوسته با دامنه ثابت $\\frac{1}{\\omega_n t_r} = \\frac{T_n}{2\\pi t_r}$ حول خط شبه‌استاتیکی نوسان می‌کند! هرچه زمان خیز $t_r$ نسبت به $T_n$ بزرگ‌تر باشد، این دامنه نوسان دینامیکی به صفر نزدیک شده و رفتار کاملاً استاتیکی می‌شود. در حضور میرایی لزج، پاسخ دینامیکی با یک تأخیر زمانی ثابت برابر $2\\zeta/\\omega_n$ پشت سر خط شبه‌استاتیکی حرکت می‌کند.',
    bodyEn:
      'A linear ramp $p(t) = F_0(t/t_r)$ produces undamped response $u(t)/u_{\\text{st}} = t/t_r - \\sin(\\omega_n t)/(\\omega_n t_r)$, oscillating with amplitude $T_n/(2\\pi t_r)$ about the quasi-static line. With viscous damping, oscillations die out leaving a steady time lag of $2\\zeta/\\omega_n$ behind the quasi-static curve.',
    keyTakeawayFa: 'نسبت $t_r/T_n$ معیار واقعی «آرام یا سریع بودن» بارگذاری است: یک بار ۱ ثانیه‌ای برای سد بتنی ($T_n=0.1\\;\\text{s}$) استاتیکی، اما برای برج بلند ($T_n=4\\;\\text{s}$) کاملاً ضربه‌ای است!',
    keyTakeawayEn: 'Slow vs. fast loading is always relative to $T_n$: a 1-second ramp is quasi-static for a stiff 0.1 s structure yet impulsive for a 4 s tall building.',
  },

  // SECTION 6: Step Force with Finite Rise Time
  {
    id: 'c4_p6_1',
    part: 6,
    secRef: '§4.5',
    tier: 'core_chopra',
    titleFa: 'نیروی پله‌ای با زمان خیز محدود ($t_r$) و پدیده حیرت‌انگیز حذف نوسان باقی‌مانده',
    titleEn: 'Step Force with Finite Rise Time ($t_r$) & Zero Residual Vibration',
    bodyFa:
      'در دنیای فیزیکی هیچ نیروی مکانیکی در مدت دقیقاً صفر به مقدار نهایی نمی‌رسد؛ بار ابتدا طی «زمان خیز» (Rise Time) $t_r$ به‌طور خطی از صفر به $F_0$ می‌رسد و سپس برای $t > t_r$ ثابت می‌ماند. این بار دقیقاً برابر تفاضل دو رمپ است: $p(t) = F_0\\frac{t}{t_r}H(t) - F_0\\frac{t-t_r}{t_r}H(t-t_r)$. سه رژیم کلیدی وجود دارد: (۱) **زمان خیز کوتاه** ($t_r/T_n < 0.25$): رفتار تقریباً مشابه پله ناگهانی با $R_d \\approx 2$؛ (۲) **زمان خیز میانی** ($0.25 < t_r/T_n < 3$): بیشینه پاسخ با کاهش قابل توجهی به سمت $1$ افت می‌کند؛ (۳) **زمان خیز بلند** ($t_r/T_n \\ge 3$): رفتار تقریباً استاتیکی با $R_d \\le 1.11$. شگفتی ریاضی و فیزیکی سیستم نامیرا: هرگاه $t_r/T_n = 1, 2, 3, \\dots$ (مضرب صحیح دوره طبیعی) باشد، در لحظه $t = t_r$ سازه دقیقاً در موقعیت تعادل $u = u_{\\text{st}}$ با سرعت صفر قرار می‌گیرد و **نوسان آزاد باقی‌مانده کاملاً صفر** ($R_d = 1.0$) می‌شود!',
    bodyEn:
      'Real loads ramp to $F_0$ over finite rise time $t_r$ before remaining constant, formed by subtracting a delayed ramp at $t=t_r$. For $t_r/T_n < 0.25$, response mimics a sudden step ($R_d \\approx 2$); for $t_r/T_n \\ge 3$, it is nearly static ($R_d \\le 1.11$). Remarkably, in an undamped system, whenever $t_r/T_n$ is an integer ($1, 2, 3, \\dots$), the mass arrives at $u_{\\text{st}}$ with zero velocity, yielding ZERO residual vibration!',
    keyTakeawayFa: 'با افزایش زمان خیز بار به $t_r \\ge 3 T_n$ می‌توان اثر دینامیکی بارگذاری ناگهانی را عملاً حذف کرد (پرهیز از ضربه دینامیکی ۲ برابری).',
    keyTakeawayEn: 'Extending load rise time to $t_r \\ge 3 T_n$ virtually eliminates the $2\\times$ dynamic overshoot of sudden loading.',
  },

  // SECTION 7: Solution Methods
  {
    id: 'c4_p7_1',
    part: 7,
    secRef: '§4.6',
    tier: 'core_chopra',
    titleFa: 'سه راهبرد اصلی حل پاسخ بارهای پالسی و دلخواه (کلاسیک، دوهامل، عددی)',
    titleEn: 'Three Primary Solution Strategies: Classical ODE, Duhamel & Numerical Time-Stepping',
    bodyFa:
      'برای یافتن پاسخ یک سازه SDOF تحت بارگذاری‌های غیرهارمونیک، سه خانواده روش وجود دارد: (۱) **روش کلاسیک معادله دیفرانسیل (Classical ODE)**: برای بارهای چندضابطه‌ای ساده (پله، رمپ، پالس مستطیلی یا نیم‌سینوسی) که جواب خصوصی $u_p(t)$ سریع حدس زده می‌شود، بسیار تمیز است؛ فقط باید در نقاط تغییر ضابطه (مثل $t=t_d$) پیوستگی جابه‌جایی و سرعت را به‌عنوان شرایط اولیه فاز بعد اعمال کرد. (۲) **انتگرال دوهامل**: ابزاری یکپارچه برای توابع تحلیلی پیوسته یا چندضابطه‌ای خطی بدون نیاز به حل مکرر ثوابت در هر بازه. (۳) **روش‌های عددی گام‌به‌گام (مطلب تکمیلی — پل به فصل ۵)**: زمانی که نیروی ورودی به‌صورت یک جدول عددی گسسته (مانند شتاب‌نگاشت زلزله ثبت‌شده با گام $\\Delta t = 0.005\\;\\text{s}$) داده شود یا سازه غیرخطی گردد، انتگرال‌گیری تحلیلی ناممکن است و گام زمانی $\\Delta t$ باید به اندازه‌ای کوچک (معمولاً $\\Delta t / T_n \\le 0.1$) انتخاب شود تا هم **پایداری عددی (Stability)** و هم **دقت (Accuracy)** تضمین و خطای گسسته‌سازی کنترل شود.',
    bodyEn:
      'Three methods solve arbitrary/pulse SDOF dynamics: (1) Classical ODE—fast for simple piecewise loads (step, ramp, rectangular/half-sine pulses) by matching $u$ and $\\dot{u}$ across phase boundaries; (2) Duhamel’s integral—unified analytical framework for linear systems; and (3) Step-by-step numerical integration (supplementary bridge to Ch. 5)—mandatory for digitized earthquake records or nonlinear structures, requiring small $\\Delta t / T_n$ for stability and accuracy.',
    keyTakeawayFa: 'تذکر تکمیلی: جزئیات الگوریتم‌های عددی (تفاضل مرکزی، نیومارک بتا) موضوع فصل ۵ چوپراست؛ در فصل ۴ تمرکز بر درک مفهومی گام زمانی $\\Delta t$، دقت و پایداری است.',
    keyTakeawayEn: 'Supplementary note: Full numerical time-stepping algorithms (Central Difference, Newmark-β) belong to Chapter 5; Chapter 4 builds conceptual criteria for choosing the right method.',
  },

  // SECTION 8: Rectangular Pulse
  {
    id: 'c4_p8_1',
    part: 8,
    secRef: '§4.7',
    tier: 'core_chopra',
    titleFa: 'پالس مستطیلی (Rectangular Pulse): فاز بارگذاری، فاز ارتعاش آزاد و طیف شوک',
    titleEn: 'Rectangular Pulse: Forced Phase, Free-Vibration Phase & Shock Spectrum',
    bodyFa:
      'پالس مستطیلی نیرویی ثابت به اندازه $F_0$ در بازه $0 \\le t \\le t_d$ و صفر برای $t > t_d$ است. در فاز اول (**فاز اجباری** $0 \\le t \\le t_d$)، سازه دقیقاً همانند نیروی پله‌ای رفتار می‌کند؛ یعنی $u(t) = u_{\\text{st}}(1 - \\cos\\omega_n t)$ در حالت نامیرا. در لحظه پایان پالس ($t = t_d$) بار حذف می‌شود و سازه با جابه‌جایی $u(t_d)$ و سرعت $\\dot{u}(t_d)$ وارد **فاز ارتعاش آزاد باقی‌مانده** ($t > t_d$) حول $u=0$ می‌گردد. نکته طلایی طیف شوک پالس مستطیلی نامیرا: اگر $t_d \\ge T_n/2$ باشد، سازه پیش از پایان پالس به قله $R_d = 2.0$ می‌رسد (بنابراین برای تمام $t_d/T_n \\ge 0.5$ داریم $R_d = 2.0$!). اما اگر $t_d < T_n/2$ باشد، بیشینه پاسخ پس از پایان پالس و در فاز ارتعاش آزاد رخ می‌دهد و دقیقاً برابر $R_d = 2\\sin(\\pi t_d / T_n)$ است. همچنین اگر $t_d = T_n, 2T_n, \\dots$ باشد، نوسان آزاد پس از پایان پالس کاملاً متوقف می‌شود!',
    bodyEn:
      'A rectangular pulse applies constant $F_0$ for $0 \\le t \\le t_d$ and zero thereafter. During the forced phase it matches a step force; for $t > t_d$ it enters free vibration about $u=0$. In an undamped shock spectrum, if $t_d/T_n \\ge 0.5$ the peak $R_d = 2.0$ occurs during loading, whereas if $t_d/T_n < 0.5$ the peak occurs during free vibration with $R_d = 2\\sin(\\pi t_d / T_n)$.',
    keyTakeawayFa: 'بسیاری از دانشجویان تنها بیشینه فاز بارگذاری ($0 \\le t \\le t_d$) را حساب می‌کنند و فراموش می‌کنند که برای پالس‌های کوتاه ($t_d < T_n/2$) بیشینه واقعی در فاز ارتعاش آزاد ($t > t_d$) اتفاق می‌افتد!',
    keyTakeawayEn: 'Never stop checking at $t = t_d$: for short pulses ($t_d < T_n/2$), the true maximum response occurs AFTER the load has ended!',
  },

  // SECTION 9: Half-Cycle Sine Pulse
  {
    id: 'c4_p9_1',
    part: 9,
    secRef: '§4.8',
    tier: 'core_chopra',
    titleFa: 'پالس نیم‌سینوسی (Half-Cycle Sine Pulse) و تشدید تک‌نیم‌چرخه‌ای در $t_d = T_n/2$',
    titleEn: 'Half-Cycle Sine Pulse & Single-Half-Cycle Tuning at $t_d = T_n/2$',
    bodyFa:
      'پالس نیم‌سینوسی به شکل $p(t) = F_0 \\sin(\\pi t / t_d)$ در بازه $0 \\le t \\le t_d$ (و صفر برای $t > t_d$) مدل بسیار واقع‌گرایانه‌تری برای ضربه‌های نرم‌تر (مانند ضربه چکش لاستیکی یا تک‌موج لرزه‌ای) نسبت به پالس مستطیلی است. بسامد مؤثر این پالس $\\omega_p = \\pi/t_d$ بوده و نسبت فرکانسی آن به سازه برابر $\\omega_p/\\omega_n = T_n/(2t_d)$ است. در مقایسه با پالس مستطیلی هم‌دامنه و هم‌مدت، چون بار نیم‌سینوسی به آرامی از صفر بالا می‌رود و به صفر برمی‌گردد (تکانه کل $I = \\frac{2}{\\pi}F_0 t_d \\approx 0.637 F_0 t_d$)، در مدت‌های طولانی پاسخ آن به $R_d \\to 1.0$ (به‌جای $2.0$ در پالس مستطیلی!) میل می‌کند. بیشینه مطلق طیف شوک پالس نیم‌سینوسی نامیرا در حدود $t_d/T_n \\approx 0.81$ رخ داده و به $R_d \\approx 1.77$ می‌رسد (در حالی که در تشدید فرکانسی دقیق $t_d/T_n = 0.5$، پاسخ پایان پالس $u(t_d)/u_{\\text{st}} = \\pi/2 \\approx 1.571$ است).',
    bodyEn:
      'The half-cycle sine pulse $p(t) = F_0 \\sin(\\pi t/t_d)$ on $[0, t_d]$ carries impulse $I = (2/\\pi)F_0 t_d$ and rises/falls smoothly. Unlike the rectangular pulse (which plateaus at $R_d = 2$), its undamped shock spectrum peaks at $R_d \\approx 1.77$ near $t_d/T_n \\approx 0.81$ and decays toward the quasi-static limit $R_d \\to 1.0$ for long durations.',
    keyTakeawayFa: 'تفاوت کلیدی در مدت‌های طولانی ($t_d/T_n \\gg 1$): پالس مستطیلی به دلیل پرش ناگهانی در $t=0$ همچنان $R_d = 2$ می‌دهد، اما پالس نیم‌سینوسی و مثلثی به دلیل شروع تدریجی به پاسخ استاتیکی $R_d = 1$ میل می‌کنند.',
    keyTakeawayEn: 'At large $t_d/T_n$, sudden-onset rectangular pulses keep $R_d = 2.0$, whereas smooth half-sine and triangular pulses converge to $R_d = 1.0$.',
  },

  // SECTION 10: Symmetrical Triangular Pulse
  {
    id: 'c4_p10_1',
    part: 10,
    secRef: '§4.9',
    tier: 'core_chopra',
    titleFa: 'پالس مثلثی متقارن (Symmetrical Triangular Pulse) و برهم‌نهی سه‌رمپ',
    titleEn: 'Symmetrical Triangular Pulse & Exact Three-Ramp Superposition',
    bodyFa:
      'پالس مثلثی متقارن در نیمه نخست ($0 \\le t \\le t_d/2$) به‌صورت خطی از صفر به $F_0$ افزایش یافته و در نیمه دوم ($t_d/2 \\le t \\le t_d$) خطی به صفر کاهش می‌یابد. تکانه کل آن برابر $I = \\frac{1}{2} F_0 t_d$ است (کمترین تکانه در میان سه پالس هم‌دامنه و هم‌مدت!). زیبایی تحلیلی این پالس آن است که پاسخ دقیق آن (چه نامیرا و چه با میرایی لزج!) بدون نیاز به حل سه معادله دیفرانسیل جداگانه، صرفاً با برهم‌نهی **سه نیروی رمپ** در زمان‌های $0$، $t_d/2$ (با ضریب $-2$) و $t_d$ به دست می‌آید. بیشینه طیف شوک نامیرای آن حدود $R_d \\approx 1.52$ در $t_d/T_n \\approx 1.0$ بوده و همانند پالس نیم‌سینوسی در مدت‌های طولانی به $1.0$ میل می‌کند؛ اما نوسان آزاد باقی‌مانده در $t_d/T_n = 2, 4, 6, \\dots$ کاملاً صفر می‌شود.',
    bodyEn:
      'A symmetrical triangular pulse ramps linearly to $F_0$ at $t_d/2$ and back to zero at $t_d$, with impulse $I = \\frac{1}{2}F_0 t_d$. Its exact damped and undamped response equals the superposition of three ramps at $t=0$, $t_d/2$ (factor $-2$), and $t_d$. Its undamped shock spectrum peaks near $R_d \\approx 1.52$ around $t_d/T_n \\approx 1.0$ and approaches $1.0$ for long pulses.',
    keyTakeawayFa: 'در دامنه و مدت یکسان ($F_0, t_d$)، ترتیب شدت بیشینه پاسخ همواره: پالس مستطیلی ($I = F_0 t_d$) > نیم‌سینوسی ($I = 0.637 F_0 t_d$) > مثلثی متقارن ($I = 0.50 F_0 t_d$) است.',
    keyTakeawayEn: 'For identical peak $F_0$ and duration $t_d$, maximum response ranks Rectangular > Half-Sine > Symmetrical Triangular.',
  },

  // SECTION 11: Pulse Shape & Short-Pulse Impulse Approximation
  {
    id: 'c4_p11_1',
    part: 11,
    secRef: '§4.10',
    tier: 'core_chopra',
    titleFa: 'اثر شکل پالس و تقریب ضربه‌ای بارهای کوتاه ($t_d / T_n \\lesssim 1/4$)',
    titleEn: 'Pulse-Shape Effects & Short-Pulse Pure-Impulse Approximation',
    bodyFa:
      'وقتی مدت پالس $t_d$ هم‌مرتبه یا بزرگ‌تر از دوره طبیعی سازه $T_n$ باشد ($t_d/T_n > 0.25$)، جزئیات شکل زمانی بار (تندی خیز، زمان قله و شیب افت) تأثیر چشمگیری بر بیشینه پاسخ دارد. اما اگر پالس بسیار کوتاه باشد ($t_d / T_n \\lesssim 1/4$)، سازه به دلیل اینرسی خود در طول مدت کوتاه $t_d$ فرصت تغییرمکان قابل توجهی ندارد و تمام بار صرف تولید سرعت اولیه $\\dot{u} \\approx I/m$ می‌شود! در این رژیم، **شکل دقیق پالس دیگر اهمیتی ندارد** و تمام پالس‌های با تکانه کل برابر $I = \\int_0^{t_d} p(t)\\,dt$ تقریباً پاسخ یکسانی مطابق با تقریب ضربه خالص تولید می‌کنند: $u(t) \\approx I\\,h(t)$ و بیشینه پاسخ نامیرا برابر $u_{\\max} \\approx \\frac{I}{m\\omega_n} = \\frac{I\\omega_n}{k}$ است. محدودیت حیاتی: این تقریب برای $t_d / T_n > 1/4$ به سرعت دقت خود را از دست داده و پاسخ واقعی را بیش‌برآورد (Overestimate) می‌کند و هرگز نباید خارج از بازه پالس کوتاه به کار رود.',
    bodyEn:
      'When $t_d/T_n > 0.25$, pulse waveform shape strongly governs peak response. However, for very short pulses ($t_d/T_n \\lesssim 1/4$), structural inertia prevents significant displacement during loading, so all pulses of equal total impulse $I$ collapse onto $u(t) \\approx I\\,h(t)$ with undamped peak $u_{\\max} \\approx I/(m\\omega_n)$. Beyond $t_d/T_n \\approx 0.25$, the pure-impulse formula increasingly overestimates response and becomes invalid.',
    keyTakeawayFa: 'قانون طلایی پالس کوتاه: اگر $t_d / T_n \\le 0.25$ باشد، پاسخ بیشینه عمدتاً تابع تکانه کل $I$ (مساحت زیر نمودار نیرو) است و به شکل جزئی پالس وابستگی ناچیزی دارد (خطای تقریب زیر حدود ۱۰٪ برای مستطیلی).',
    keyTakeawayEn: 'Golden short-pulse rule: for $t_d/T_n \\le 0.25$, peak response depends primarily on total impulse area $I$ rather than pulse shape.',
  },

  // SECTION 12: Effects of Viscous Damping
  {
    id: 'c4_p12_1',
    part: 12,
    secRef: '§4.11',
    tier: 'core_chopra',
    titleFa: 'نقش دوگانه میرایی لزج در بارهای پله‌ای و پالسی (قله اول در برابر فروکش آزاد)',
    titleEn: 'Dual Role of Viscous Damping: First Peak vs. Post-Pulse Decay',
    bodyFa:
      'یکی از شگفت‌انگیزترین تفاوت‌های فصل ۴ با فصل ۳ در اثر میرایی لزج ($\\zeta$) است: در تشدید هارمونیک فصل ۳، افزایش میرایی از ۲٪ به ۱۰٪ دامنه را ۵ برابر کاهش می‌داد! اما در یک پالس منفرد کوتاه، چون بیشینه پاسخ ظرف کسری از یک چرخه (پیش از آنکه میراگر فرصت اتلاف انرژی در چندین نوسان را بیابد) رخ می‌دهد، اثر میرایی‌های معمول سازه‌ای ($\\zeta = 2\\%\\text{–}10\\%$) بر **قله اول** بسیار محدود است (معمولاً فقط ۵٪ تا ۱۵٪ کاهش؛ برای مثال در بار پله‌ای، $R_d$ از $2.00$ در $\\zeta=0$ به $1.85$ در $\\zeta=5\\%$ و $1.73$ در $\\zeta=10\\%$ می‌رسد). در مقابل، نقش اصلی میرایی **پس از پایان پالس (در فاز ارتعاش آزاد)** آشکار می‌شود که با عامل نمایی $e^{-\\zeta\\omega_n t}$ نوسان‌های باقی‌مانده را به‌سرعت خاموش و از خستگی سازه جلوگیری می‌کند.',
    bodyEn:
      'Unlike Chapter 3 multi-cycle resonance (where $5\\times$ higher damping cuts peak response by $5\\times$), structural damping ($\\zeta = 2\\%\\text{–}10\\%$) reduces the FIRST peak of a single pulse by only ~5–15% because damping has less than half a cycle to dissipate energy. Its primary effect appears AFTER the pulse ends, rapidly extinguishing residual free vibration via $e^{-\\zeta\\omega_n t}$.',
    keyTakeawayFa: 'برای یک پالس انفجاری یا ضربه تک‌چرخه‌ای، افزودن میرایی معمول سازه‌ای به‌تنهایی جایگزین تأمین سختی/مقاومت کافی برای مهار قله نخست نمی‌شود، ولی نوسان‌های ثانویه را سریع متوقف می‌کند.',
    keyTakeawayEn: 'Modest structural damping barely trims the first peak of a single shock pulse, though it rapidly damps post-pulse oscillations.',
  },

  // SECTION 13: Response to Ground Motion
  {
    id: 'c4_p13_1',
    part: 13,
    secRef: '§4.12',
    tier: 'core_chopra',
    titleFa: 'تحریک پایه (حرکت زمین)، نیروی زلزله مؤثر و مرز مطلق میان $u(t)$ و $u^t(t)$',
    titleEn: 'Ground Motion Excitation, Effective Seismic Force & Strict $u(t)$ vs. $u^t(t)$ Distinction',
    bodyFa:
      'هنگامی که تکیه‌گاه (زمین) با تاریخچه زمانی $u_g(t)$ حرکت می‌کند و هیچ نیروی خارجی مستقیماً به بام وارد نمی‌شود، جابه‌جایی کل (مطلق) جرم نسبت به مرجع ساکن برابر $u^t(t) = u(t) + u_g(t)$ است که در آن $u(t)$ **جابه‌جایی نسبی** بام نسبت به پایه (تغییرشکل واقعی ستون‌ها!) است. نیروی اینرسی دالامبر متناسب با شتاب مطلق ($m\\ddot{u}^t = m\\ddot{u} + m\\ddot{u}_g$) است، در حالی که نیروهای فنر ($ku$) و میراگر ($c\\dot{u}$) صرفاً به تغییرشکل نسبی ستون‌ها وابسته‌اند. از تعادل دینامیکی، معادله مشهور مهندسی زلزله به دست می‌آید: $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$. سمت راست این معادله یعنی $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ «نیروی زلزله مؤثر» نامیده می‌شود و به ما اجازه می‌دهد کل ابزارهای فصل ۴ (انتگرال دوهامل و پاسخ پالسی) را مستقیماً برای تحلیل سازه تحت پالس‌های شتاب زمین (مانند پالس‌های گسل نزدیک) به کار بریم!',
    bodyEn:
      'Under base motion $u_g(t)$ with zero external roof force, total displacement is $u^t(t) = u(t) + u_g(t)$, where $u(t)$ is relative structural drift. Inertia depends on absolute acceleration $m\\ddot{u}^t$, whereas spring ($ku$) and damper ($c\\dot{u}$) depend ONLY on relative drift $u$. Dynamic equilibrium gives $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)$, defining effective earthquake force $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$.',
    keyTakeawayFa: 'هشدار مهندسی زلزله: نیروی برش پایه $V_b = k u(t)$ و لنگر ستون‌ها فقط از جابه‌جایی نسبی $u(t)$ محاسبه می‌شود، اما نیروی اینرسی کل و طراحی شتاب تجهیزات به شتاب مطلق $\\ddot{u}^t$ و جابه‌جایی مطلق $u^t$ وابسته است (به‌ویژه در حضور تغییرمکان ماندگار گسل $u_g \\ne 0$).',
    keyTakeawayEn: 'Base shear $V_b = ku(t)$ and member stresses depend strictly on relative drift $u(t)$, never $u^t(t)$—whereas absolute accelerations govern nonstructural equipment.',
  },
];

export const CH04_DERIVATIONS: readonly Ch04Derivation[] = [
  {
    id: 'der_4_1',
    eqNumber: 'معادله (۴.۱)',
    part: 2,
    secRef: '§4.1',
    tier: 'core_chopra',
    titleFa: 'استخراج تابع پاسخ ضربه واحد $h(t)$ برای سیستم خطی زیرمیرا',
    titleEn: 'Derivation of Unit Impulse Response Function $h(t)$ (Underdamped SDOF)',
    physicalConceptFa:
      'با انتگرال‌گیری از معادله حرکت روی بازه بی‌نهایت کوچک $[0^-, 0^+]$ در حضور ضربه واحد $\\delta(t)$، تغییر مومنتوم آنی را یافته و سپس معادله ارتعاش آزاد را برای $t > 0$ حل می‌کنیم.',
    physicalConceptEn:
      'Integrating the EOM across $[0^-, 0^+]$ under $\\delta(t)$ yields the instantaneous momentum jump, reducing $t > 0$ to pure free vibration.',
    assumptionsFa: [
      'سیستم خطی، تغییرناپذیر با زمان و زیرمیرا ($0 \\le \\zeta < 1$)',
      'شروع از سکون کامل پیش از ضربه: $u(0^-) = 0,\\; \\dot{u}(0^-) = 0$',
      'اعمال ضربه واحد ایده‌آل $p(t) = \\delta(t)$ با تکانه $I = 1\\;\\text{N}\\cdot\\text{s}$',
    ],
    assumptionsEn: [
      'Linear time-invariant underdamped SDOF ($0 \\le \\zeta < 1$)',
      'At rest prior to impulse: $u(0^-) = 0,\\; \\dot{u}(0^-) = 0$',
      'Unit Dirac delta excitation $p(t) = \\delta(t)$ with $I = 1\\;\\text{N}\\cdot\\text{s}$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — انتگرال‌گیری از معادله حرکت روی بازه بی‌نهایت کوتاه $[0^-, 0^+]$:',
        labelEn: 'Step 1 — Integrate EOM across $[0^-, 0^+]$:',
        tex: '\\int_{0^-}^{0^+} m\\ddot{u}\\,dt + \\int_{0^-}^{0^+} c\\dot{u}\\,dt + \\int_{0^-}^{0^+} ku\\,dt = \\int_{0^-}^{0^+} \\delta(t)\\,dt = 1',
      },
      {
        labelFa: 'گام ۲ — چون جابه‌جایی پیوسته ($u(0^+)=0$) و سرعت متناهی است، انتگرال جملات $c\\dot{u}$ و $ku$ روی بازه صفر برابر صفر می‌شود:',
        labelEn: 'Step 2 — Continuity of $u$ and finite $\\dot{u}$ vanish the $c$ and $k$ integrals:',
        tex: 'm\\big[\\dot{u}(0^+) - \\dot{u}(0^-)\\big] + 0 + 0 = 1 \\implies u(0^+) = 0,\\quad \\dot{u}(0^+) = \\frac{1}{m}',
      },
      {
        labelFa: 'گام ۳ — جایگذاری شرایط اولیه معادل در پاسخ ارتعاش آزاد زیرمیرا (فصل ۲):',
        labelEn: 'Step 3 — Substitute equivalent ICs into underdamped free vibration (Ch. 2):',
        tex: 'h(t) = e^{-\\zeta\\omega_n t}\\left[u(0^+)\\cos(\\omega_d t) + \\frac{\\dot{u}(0^+) + \\zeta\\omega_n u(0^+)}{\\omega_d}\\sin(\\omega_d t)\\right]',
      },
    ],
    finalResultTex: 'h(t) = \\frac{1}{m\\,\\omega_d}\\,e^{-\\zeta\\omega_n t}\\sin(\\omega_d t), \\qquad t \\ge 0 \\quad (0 \\le \\zeta < 1)',
    parameters: [
      { symbolTex: 'h(t)', meaningFa: 'تابع پاسخ ضربه واحد', meaningEn: 'Unit impulse response', unit: 'm/(N·s) = s/kg' },
      { symbolTex: 'm', meaningFa: 'جرم سیستم', meaningEn: 'System mass', unit: 'kg' },
      { symbolTex: '\\omega_n', meaningFa: 'فرکانس طبیعی نامیرا $\\sqrt{k/m}$', meaningEn: 'Undamped natural frequency', unit: 'rad/s' },
      { symbolTex: '\\omega_d', meaningFa: 'فرکانس طبیعی میرا $\\omega_n\\sqrt{1-\\zeta^2}$', meaningEn: 'Damped natural frequency', unit: 'rad/s' },
    ],
    limitationsFa:
      'این فرم سینوسی فقط برای $0 \\le \\zeta < 1$ و $t \\ge 0$ معتبر است (برای $t < 0$ به اصل علیت $h(t)=0$). برای $\\zeta=1$ داریم $h(t)=(t/m)e^{-\\omega_n t}$ و برای $\\zeta>1$ تابع $\\sinh$ جایگزین $\\sin$ می‌شود.',
    limitationsEn:
      'Valid strictly for $0 \\le \\zeta < 1$ and $t \\ge 0$ ($h(t)=0$ for $t<0$ by causality). For $\\zeta=1$, $h(t)=(t/m)e^{-\\omega_n t}$.',
  },
  {
    id: 'der_4_2',
    eqNumber: 'معادله (۴.۲)',
    part: 3,
    secRef: '§4.2',
    tier: 'core_chopra',
    titleFa: 'استخراج انتگرال دوهامل و ترکیب آن با شرایط اولیه غیرصفر',
    titleEn: 'Derivation of Duhamel’s Integral & Superposition with Non-Zero Initial Conditions',
    physicalConceptFa:
      'نیروی دلخواه $p(\\tau)$ به بی‌نهایت ضربه دیفرانسیلی $p(\\tau)\\,d\\tau$ تجزیه شده و پاسخ هر ضربه با تأخیر زمانی $(t-\\tau)$ روی بازه $[0, t]$ جمع بسته می‌شود.',
    physicalConceptEn:
      'Arbitrary force $p(\\tau)$ decomposes into differential impulses $p(\\tau)\\,d\\tau$ whose shifted responses $h(t-\\tau)$ sum over $[0, t]$.',
    assumptionsFa: [
      'خطی بودن سیستم (برقراری اصل برهم‌نهی)',
      'تغییرناپذیری زمانی سیستم (ثابت ماندن $m, c, k$)',
      'زیرمیرا بودن ($0 \\le \\zeta < 1$) برای فرم صریح سینوسی',
    ],
    assumptionsEn: [
      'Linear system (superposition holds)',
      'Time-invariant constant $m, c, k$',
      'Underdamped ($0 \\le \\zeta < 1$) for explicit trigonometric form',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — پاسخ دیفرانسیلی ناشی از نوار بار در زمان $\\tau$ به عرض $d\\tau$ در لحظه مشاهده $t \\ge \\tau$:',
        labelEn: 'Step 1 — Differential response at time $t \\ge \\tau$ due to impulse slice at $\\tau$:',
        tex: 'du(t) = \\big[p(\\tau)\\,d\\tau\\big]\\,h(t-\\tau)',
      },
      {
        labelFa: 'گام ۲ — انتگرال‌گیری از تمام سهم‌های گذشته از $\\tau = 0$ تا $\\tau = t$ (برای سیستم ساکن اولیه):',
        labelEn: 'Step 2 — Integrate all causal past slices from $\\tau=0$ to $\\tau=t$:',
        tex: 'u_{\\text{forced}}(t) = \\int_0^t p(\\tau)\\,h(t-\\tau)\\,d\\tau = \\frac{1}{m\\omega_d}\\int_0^t p(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\big[\\omega_d(t-\\tau)\\big]\\,d\\tau',
      },
      {
        labelFa: 'گام ۳ — در صورت وجود شرایط اولیه غیرصفر $u(0)=u_0,\\; \\dot{u}(0)=v_0$، پاسخ آزاد خطی اضافه می‌شود:',
        labelEn: 'Step 3 — Add homogeneous free-vibration response when $u_0, v_0 \\ne 0$:',
        tex: 'u(t) = e^{-\\zeta\\omega_n t}\\left[u_0\\cos(\\omega_d t) + \\frac{v_0 + \\zeta\\omega_n u_0}{\\omega_d}\\sin(\\omega_d t)\\right] + \\frac{1}{m\\omega_d}\\int_0^t p(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\big[\\omega_d(t-\\tau)\\big]\\,d\\tau',
      },
    ],
    finalResultTex: 'u(t) = u_{\\text{IC}}(t) + \\int_0^t p(\\tau)\\,h(t-\\tau)\\,d\\tau',
    parameters: [
      { symbolTex: 't', meaningFa: 'لحظه زمانی محاسبه پاسخ (پارامتر ثابت در انتگرال)', meaningEn: 'Observation instant (held constant during integration)', unit: 's' },
      { symbolTex: '\\tau', meaningFa: 'متغیر ساختگی زمان اعمال ضربه جزئی ($0 \\le \\tau \\le t$)', meaningEn: 'Dummy time variable of impulse application', unit: 's' },
      { symbolTex: 'p(\\tau)', meaningFa: 'تاریخچه نیروی خارجی اعمال‌شده', meaningEn: 'External forcing history', unit: 'N' },
    ],
    limitationsFa:
      'اگر سازه غیرخطی شود (مانند تسلیم الاستوپلاستیک)، اصل برهم‌نهی باطل شده و انتگرال دوهامل دیگر قابل استفاده نیست.',
    limitationsEn:
      'Invalid for nonlinear/inelastic systems where superposition fails; use numerical time-stepping instead.',
  },
  {
    id: 'der_4_3',
    eqNumber: 'معادله (۴.۳)',
    part: 4,
    secRef: '§4.3',
    tier: 'core_chopra',
    titleFa: 'استخراج پاسخ سیستم زیرمیرا به نیروی پله‌ای ناگهانی $p(t) = F_0 H(t)$',
    titleEn: 'Derivation of Underdamped Step Force Response & Exact Peak Overshoot',
    physicalConceptFa:
      'با اعمال نیروی ثابت $F_0$ از لحظه $t=0$ به سازه ساکن، پاسخ کل از ترکیب پاسخ ماندگار استاتیکی $u_{\\text{st}}=F_0/k$ و نوسان گذرای میراشونده به دست می‌آید.',
    physicalConceptEn:
      'Applying constant $F_0$ from rest combines static offset $u_{\\text{st}} = F_0/k$ with decaying free oscillation.',
    assumptionsFa: [
      'شروع از سکون: $u(0)=0,\\; \\dot{u}(0)=0$',
      'سیستم خطی زیرمیرا ($0 \\le \\zeta < 1$)',
      'اعمال آنی بار ثابت $p(t) = F_0$ برای $t > 0$',
    ],
    assumptionsEn: [
      'Zero initial conditions: $u(0)=0,\\; \\dot{u}(0)=0$',
      'Linear underdamped SDOF ($0 \\le \\zeta < 1$)',
      'Instantaneous step load $p(t) = F_0$ for $t > 0$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — جواب کل شامل جواب خصوصی ثابت $u_p = F_0/k = u_{\\text{st}}$ و جواب همگن زیرمیراست:',
        labelEn: 'Step 1 — Combine particular static solution $u_{\\text{st}}$ and homogeneous solution:',
        tex: 'u(t) = u_{\\text{st}} + e^{-\\zeta\\omega_n t}\\big[A\\cos(\\omega_d t) + B\\sin(\\omega_d t)\\big]',
      },
      {
        labelFa: 'گام ۲ — اعمال شرایط اولیه $u(0)=0$ و $\\dot{u}(0)=0$ برای تعیین $A$ و $B$:',
        labelEn: 'Step 2 — Enforce $u(0)=0$ and $\\dot{u}(0)=0$ to solve for $A$ and $B$:',
        tex: 'u(0) = u_{\\text{st}} + A = 0 \\implies A = -u_{\\text{st}}, \\qquad \\dot{u}(0) = -\\zeta\\omega_n A + \\omega_d B = 0 \\implies B = -\\frac{\\zeta}{\\sqrt{1-\\zeta^2}}\\,u_{\\text{st}}',
      },
      {
        labelFa: 'گام ۳ — مشتق‌گیری زمانی و صفر گذاشتن سرعت $\\dot{u}(t_p)=0$ برای یافتن زمان و مقدار قله نخست:',
        labelEn: 'Step 3 — Set $\\dot{u}(t_p)=0$ to locate exact first peak time and magnitude:',
        tex: '\\dot{u}(t) = \\frac{\\omega_n u_{\\text{st}}}{\\sqrt{1-\\zeta^2}}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t) = 0 \\implies t_p = \\frac{\\pi}{\\omega_d} = \\frac{T_d}{2}',
      },
    ],
    finalResultTex: '\\frac{u(t)}{u_{\\text{st}}} = 1 - e^{-\\zeta\\omega_n t}\\left[\\cos(\\omega_d t) + \\frac{\\zeta}{\\sqrt{1-\\zeta^2}}\\sin(\\omega_d t)\\right], \\qquad R_{d,\\max} = 1 + e^{-\\pi\\zeta/\\sqrt{1-\\zeta^2}}',
    parameters: [
      { symbolTex: 'u_{\\text{st}}', meaningFa: 'تغییرمکان استاتیکی $F_0/k$', meaningEn: 'Static deflection $F_0/k$', unit: 'm' },
      { symbolTex: 't_p', meaningFa: 'زمان رسیدن به نخستین قله ($\\pi/\\omega_d$)', meaningEn: 'Time to first peak ($\\pi/\\omega_d$)', unit: 's' },
      { symbolTex: 'R_{d,\\max}', meaningFa: 'ضریب بزرگ‌نمایی بیشینه بار پله‌ای', meaningEn: 'Peak dynamic amplification factor', unit: '—' },
    ],
    limitationsFa:
      'در حالت نامیرا ($\\zeta=0$)، رابطه به $u(t)/u_{\\text{st}} = 1 - \\cos(\\omega_n t)$ و $R_{d,\\max}=2.0$ ساده می‌شود. برای $\\zeta \\ge 1$ هیچ فراجهشی (Overshoot) بالای $u_{\\text{st}}$ رخ نمی‌دهد.',
    limitationsEn:
      'For $\\zeta=0$, simplifies to $1 - \\cos(\\omega_n t)$ with $R_{d,\\max}=2.0$. For $\\zeta \\ge 1$, response approaches $u_{\\text{st}}$ monotonically without overshoot.',
  },
  {
    id: 'der_4_4',
    eqNumber: 'معادله (۴.۴)',
    part: 5,
    secRef: '§4.4',
    tier: 'core_chopra',
    titleFa: 'استخراج پاسخ سیستم زیرمیرا و نامیرا به نیروی رمپی $p(t) = F_0 (t/t_r)$',
    titleEn: 'Derivation of Ramp Force Response (Undamped & Damped)',
    physicalConceptFa:
      'با حل معادله حرکت تحت بار خطی $p(t)=F_0(t/t_r)$ می‌بینیم سازه حول مسیر شبه‌استاتیکی نوسان کرده و در حضور میرایی یک تأخیر زمانی ثابت برابر $2\\zeta/\\omega_n$ پیدا می‌کند.',
    physicalConceptEn:
      'Solving the EOM under $p(t)=F_0(t/t_r)$ reveals oscillation around the quasi-static line and a steady damping lag of $2\\zeta/\\omega_n$.',
    assumptionsFa: [
      'شروع از سکون: $u(0)=0,\\; \\dot{u}(0)=0$',
      'سیستم خطی زیرمیرا ($0 \\le \\zeta < 1$)',
    ],
    assumptionsEn: [
      'Zero initial conditions',
      'Linear underdamped SDOF ($0 \\le \\zeta < 1$)',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — یافتن جواب خصوصی خطی $u_p(t) = C_1 t + C_0$ در $m\\ddot{u}+c\\dot{u}+ku = F_0(t/t_r)$:',
        labelEn: 'Step 1 — Determine linear particular solution $u_p(t) = C_1 t + C_0$:',
        tex: 'k C_1 = \\frac{F_0}{t_r} \\implies C_1 = \\frac{u_{\\text{st}}}{t_r}, \\qquad c C_1 + k C_0 = 0 \\implies C_0 = -\\frac{2\\zeta}{\\omega_n t_r}u_{\\text{st}}',
      },
      {
        labelFa: 'گام ۲ — اعمال شرایط اولیه $u(0)=0$ و $\\dot{u}(0)=0$ روی جواب کل $u_p + u_h$:',
        labelEn: 'Step 2 — Apply zero initial conditions to determine homogeneous constants:',
        tex: 'A = -C_0 = \\frac{2\\zeta}{\\omega_n t_r}u_{\\text{st}}, \\qquad B = \\frac{\\zeta\\omega_n A - C_1}{\\omega_d} = \\frac{2\\zeta^2 - 1}{\\omega_n t_r\\sqrt{1-\\zeta^2}}\\,u_{\\text{st}}',
      },
      {
        labelFa: 'گام ۳ — حالت خاص نامیرا ($\\zeta = 0$):',
        labelEn: 'Step 3 — Undamped special case ($\\zeta = 0$):',
        tex: '\\left.\\frac{u(t)}{u_{\\text{st}}}\\right|_{\\zeta=0} = \\frac{t}{t_r} - \\frac{\\sin(\\omega_n t)}{\\omega_n t_r}',
      },
    ],
    finalResultTex: '\\frac{u(t)}{u_{\\text{st}}} = \\frac{1}{\\omega_n t_r}\\left[\\omega_n t - 2\\zeta + e^{-\\zeta\\omega_n t}\\left(2\\zeta\\cos\\omega_d t + \\frac{2\\zeta^2 - 1}{\\sqrt{1-\\zeta^2}}\\sin\\omega_d t\\right)\\right]',
    parameters: [
      { symbolTex: 't_r', meaningFa: 'مدت زمان رسیدن نیرو به مقدار مرجع $F_0$', meaningEn: 'Reference rise duration to reach $F_0$', unit: 's' },
      { symbolTex: '2\\zeta/\\omega_n', meaningFa: 'تأخیر زمانی ماندگار نسبت به خط شبه‌استاتیکی', meaningEn: 'Steady damping time lag behind quasi-static path', unit: 's' },
    ],
    limitationsFa:
      'اگر نیروی رمپی تا بی‌نهایت ادامه یابد، تغییرمکان نیز بی‌کران رشد می‌کند؛ در کاربرد واقعی معمولاً در زمان $t_r$ به پله ثابت (بخش ۶) یا به صفر ختم می‌شود.',
    limitationsEn:
      'An unbounded ramp grows indefinitely; in practice it transitions into a constant plateau (finite-rise step) or triangular pulse.',
  },
  {
    id: 'der_4_5',
    eqNumber: 'معادله (۴.۵)',
    part: 6,
    secRef: '§4.5',
    tier: 'core_chopra',
    titleFa: 'نیروی پله‌ای با زمان خیز محدود ($t_r$) و شرط حذف کامل نوسان باقی‌مانده',
    titleEn: 'Step Force with Finite Rise Time via Two-Ramp Superposition',
    physicalConceptFa:
      'بار پله‌ای با زمان خیز $t_r$ حاصل جمع یک رمپ مثبت از $t=0$ و یک رمپ منفی هم‌شیب از $t=t_r$ است؛ بنابراین بدون حل مجدد ODE می‌توان پاسخ دقیق را با برهم‌نهی نوشت.',
    physicalConceptEn:
      'A finite-rise step equals a positive ramp at $t=0$ minus an identical ramp delayed by $t_r$, giving the exact solution directly by superposition.',
    assumptionsFa: [
      'سیستم خطی و تغییرناپذیر با زمان (برقراری برهم‌نهی)',
      'شروع از سکون کامل در $t=0$',
    ],
    assumptionsEn: [
      'Linear time-invariant SDOF system',
      'Zero initial conditions at $t=0$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — نمایش نیرو به صورت تفاضل دو رمپ:',
        labelEn: 'Step 1 — Express force as difference of two ramps:',
        tex: 'p(t) = F_0\\frac{t}{t_r}H(t) - F_0\\frac{t - t_r}{t_r}H(t - t_r)',
      },
      {
        labelFa: 'گام ۲ — پاسخ دقیق نامیرا در فاز خیز ($0 \\le t \\le t_r$) و فاز ثابت ($t \\ge t_r$):',
        labelEn: 'Step 2 — Exact undamped response in ramp phase ($t \\le t_r$) and plateau phase ($t \\ge t_r$):',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = \\begin{cases} \\dfrac{t}{t_r} - \\dfrac{\\sin(\\omega_n t)}{\\omega_n t_r}, & 0 \\le t \\le t_r \\\\[6pt] 1 - \\dfrac{\\sin(\\omega_n t) - \\sin[\\omega_n(t - t_r)]}{\\omega_n t_r}, & t \\ge t_r \\end{cases}',
      },
      {
        labelFa: 'گام ۳ — ساده‌سازی مثلثاتی برای فاز ثابت ($t \\ge t_r$) و یافتن ضریب بزرگ‌نمایی بیشینه نامیرا:',
        labelEn: 'Step 3 — Trigonometric identity for plateau ($t \\ge t_r$) and exact undamped $R_d$:',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = 1 - \\frac{\\sin(\\pi t_r / T_n)}{\\pi t_r / T_n}\\cos\\!\\left[\\omega_n\\!\\left(t - \\frac{t_r}{2}\\right)\\right] \\implies R_d = 1 + \\left|\\frac{\\sin(\\pi t_r / T_n)}{\\pi t_r / T_n}\\right|',
      },
    ],
    finalResultTex: 'u(t) = u_{\\text{ramp}}(t) - u_{\\text{ramp}}(t - t_r)\\,H(t - t_r), \\qquad R_d^{\\zeta=0} = 1 + \\left|\\frac{\\sin(\\pi t_r/T_n)}{\\pi t_r/T_n}\\right|',
    parameters: [
      { symbolTex: 't_r / T_n', meaningFa: 'نسبت زمان خیز به دوره طبیعی سازه', meaningEn: 'Rise-time to natural-period ratio', unit: '—' },
      { symbolTex: 'R_d^{\\zeta=0}', meaningFa: 'ضریب بزرگ‌نمایی دینامیکی بیشینه نامیرا', meaningEn: 'Undamped dynamic magnification factor', unit: '—' },
    ],
    limitationsFa:
      'فرمول بسته $R_d = 1 + |\\text{sinc}(\\pi t_r/T_n)|$ ویژه سیستم نامیراست و دقیقاً در $t_r/T_n = 1, 2, 3, \\dots$ مقدار $R_d=1$ (صفرشدن کامل نوسان پس از $t_r$) را پیش‌بینی می‌کند. در حضور میرایی، پاسخ از $u_{\\text{ramp}}(t) - u_{\\text{ramp}}(t-t_r)$ با معادله (۴.۴) محاسبه می‌شود.',
    limitationsEn:
      'The closed-form $1 + |\\sin(\\pi t_r/T_n)/(\\pi t_r/T_n)|$ holds for $\\zeta=0$; for damped systems use two-ramp superposition with Eq. (4.4).',
  },
  {
    id: 'der_4_6',
    eqNumber: 'معادله (۴.۶)',
    part: 8,
    secRef: '§4.7',
    tier: 'core_chopra',
    titleFa: 'پالس مستطیلی: تفکیک فاز اجباری و ارتعاش آزاد و استخراج طیف شوک نامیرا',
    titleEn: 'Rectangular Pulse Response & Exact Undamped Shock Spectrum',
    physicalConceptFa:
      'پالس مستطیلی حاصل تفاضل دو نیروی پله‌ای در $t=0$ و $t=t_d$ است. پس از $t_d$ سازه در ارتعاش آزاد قرار می‌گیرد که دامنه آن تعیین‌کننده بیشینه پاسخ برای پالس‌های کوتاه ($t_d < T_n/2$) است.',
    physicalConceptEn:
      'A rectangular pulse is the difference of two steps at $t=0$ and $t=t_d$; post-pulse free vibration governs peak response whenever $t_d < T_n/2$.',
    assumptionsFa: [
      'شروع از سکون: $u(0)=0,\\; \\dot{u}(0)=0$',
      'رابطه طیف شوک بسته ویژه سیستم نامیرا ($\\zeta=0$) است؛ برهم‌نهی دو پله برای هر $\\zeta < 1$ معتبر است',
    ],
    assumptionsEn: [
      'Zero initial conditions',
      'Two-step superposition holds for any $0 \\le \\zeta < 1$; closed-form $R_d$ is for $\\zeta=0$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — نمایش پالس مستطیلی به صورت دو پله معکوس و پاسخ دقیق نامیرا:',
        labelEn: 'Step 1 — Two-step superposition for undamped system:',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = \\begin{cases} 1 - \\cos(\\omega_n t), & 0 \\le t \\le t_d \\\\[6pt] \\cos\\big[\\omega_n(t - t_d)\\big] - \\cos(\\omega_n t), & t \\ge t_d \\end{cases}',
      },
      {
        labelFa: 'گام ۲ — تبدیل تفاضل کسینوس‌ها در فاز ارتعاش آزاد ($t \\ge t_d$) به یک موج سینوسی منفرد:',
        labelEn: 'Step 2 — Combine cosines in free-vibration phase ($t \\ge t_d$):',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = 2\\sin\\!\\left(\\frac{\\pi t_d}{T_n}\\right)\\sin\\!\\left[\\omega_n\\!\\left(t - \\frac{t_d}{2}\\right)\\right], \\qquad t \\ge t_d',
      },
      {
        labelFa: 'گام ۳ — مقایسه بیشینه فاز اجباری و بیشینه فاز ارتعاش آزاد برای تشکیل طیف شوک:',
        labelEn: 'Step 3 — Compare forced-phase peak vs. free-vibration amplitude:',
        tex: 'R_d^{\\zeta=0}\\!\\left(\\frac{t_d}{T_n}\\right) = \\begin{cases} 2\\sin\\!\\left(\\dfrac{\\pi t_d}{T_n}\\right), & \\dfrac{t_d}{T_n} \\le \\dfrac{1}{2} \\quad (\\text{peak in free vibration}) \\\\[8pt] 2, & \\dfrac{t_d}{T_n} \\ge \\dfrac{1}{2} \\quad (\\text{peak during forced phase}) \\end{cases}',
      },
    ],
    finalResultTex: 'u(t) = u_{\\text{step}}(t) - u_{\\text{step}}(t - t_d)\\,H(t - t_d), \\qquad R_{d,\\text{rect}}^{\\zeta=0} = \\begin{cases} 2\\sin(\\pi t_d/T_n), & t_d/T_n \\le 0.5 \\\\ 2, & t_d/T_n \\ge 0.5 \\end{cases}',
    parameters: [
      { symbolTex: 't_d', meaningFa: 'مدت کل اعمال پالس مستطیلی', meaningEn: 'Rectangular pulse duration', unit: 's' },
      { symbolTex: '2\\sin(\\pi t_d/T_n)', meaningFa: 'دامنه ارتعاش آزاد باقی‌مانده در $t \\ge t_d$', meaningEn: 'Residual free-vibration amplitude for $t \\ge t_d$', unit: '—' },
    ],
    limitationsFa:
      'توجه کنید که برای $t_d/T_n = 1, 2, 3, \\dots$ عبارت $\\sin(\\pi t_d/T_n)=0$ شده و ارتعاش آزاد پس از پالس کاملاً متوقف می‌شود، هرچند سازه در حین پالس به $R_d=2$ رسیده است!',
    limitationsEn:
      'At integer $t_d/T_n$, post-pulse free vibration vanishes even though peak response reached $2 u_{\\text{st}}$ during loading.',
  },
  {
    id: 'der_4_7',
    eqNumber: 'معادله (۴.۷)',
    part: 9,
    secRef: '§4.8',
    tier: 'core_chopra',
    titleFa: 'استخراج پاسخ نامیرای پالس نیم‌سینوسی و حد تشدید دقیق در $t_d = T_n/2$',
    titleEn: 'Derivation of Half-Cycle Sine Pulse Response & Exact $t_d = T_n/2$ Limit',
    physicalConceptFa:
      'پالس نیم‌سینوسی با بسامد $\\omega_p = \\pi/t_d$ در بازه $[0, t_d]$ وارد شده و سپس در $t=t_d$ قطع می‌شود. پیوستگی $u(t_d)$ و $\\dot{u}(t_d)$ پاسخ ارتعاش آزاد پس از پالس را می‌سازد.',
    physicalConceptEn:
      'A half-sine pulse with frequency $\\omega_p = \\pi/t_d$ excites the oscillator on $[0, t_d]$, after which $u(t_d), \\dot{u}(t_d)$ drive free vibration.',
    assumptionsFa: [
      'سیستم نامیرا ($\\zeta=0$) و شروع از سکون کامل برای فرم تحلیلی بسته زیر',
      'نسبت فرکانسی پالس: $r_p = \\omega_p / \\omega_n = T_n / (2 t_d)$',
    ],
    assumptionsEn: [
      'Undamped ($\\zeta=0$) starting from rest for the compact closed form',
      'Pulse frequency ratio $r_p = \\omega_p / \\omega_n = T_n / (2 t_d)$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — پاسخ فاز اجباری ($0 \\le t \\le t_d$) برای $t_d \\ne T_n/2$ ($r_p \\ne 1$):',
        labelEn: 'Step 1 — Forced-phase response ($0 \\le t \\le t_d$) for $t_d \\ne T_n/2$:',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = \\frac{1}{1 - r_p^2}\\left[\\sin(\\omega_p t) - r_p\\sin(\\omega_n t)\\right], \\qquad r_p = \\frac{T_n}{2t_d}',
      },
      {
        labelFa: 'گام ۲ — اعمال قاعده هوپیتال در تشدید دقیق $t_d = T_n/2$ ($r_p = 1, \\omega_p = \\omega_n$):',
        labelEn: 'Step 2 — L’Hôpital limit at exact tuning $t_d = T_n/2$ ($r_p = 1$):',
        tex: '\\left.\\frac{u(t)}{u_{\\text{st}}}\\right|_{t_d=T_n/2} = \\frac{1}{2}\\big[\\sin(\\omega_n t) - \\omega_n t\\cos(\\omega_n t)\\big] \\implies \\frac{u(t_d)}{u_{\\text{st}}} = \\frac{\\pi}{2} \\approx 1.571',
      },
      {
        labelFa: 'گام ۳ — دامنه ارتعاش آزاد پس از پایان پالس ($t \\ge t_d$):',
        labelEn: 'Step 3 — Residual free-vibration amplitude ($t \\ge t_d$):',
        tex: '\\frac{u(t)}{u_{\\text{st}}} = \\frac{2 r_p}{r_p^2 - 1}\\cos\\!\\left(\\frac{\\pi t_d}{T_n}\\right)\\sin\\!\\left[\\omega_n\\!\\left(t - \\frac{t_d}{2}\\right)\\right], \\qquad t \\ge t_d',
      },
    ],
    finalResultTex: '\\left.\\frac{u(t)}{u_{\\text{st}}}\\right|_{0\\le t\\le t_d} = \\frac{\\sin(\\pi t/t_d) - (T_n/2t_d)\\sin(\\omega_n t)}{1 - (T_n/2t_d)^2}, \\qquad R_{d,\\max}^{\\text{global}} \\approx 1.77 \\text{ at } t_d/T_n \\approx 0.81',
    parameters: [
      { symbolTex: '\\omega_p', meaningFa: 'فرکانس دایره‌ای پالس نیم‌سینوسی ($\\pi/t_d$)', meaningEn: 'Half-sine pulse frequency ($\\pi/t_d$)', unit: 'rad/s' },
      { symbolTex: 'r_p', meaningFa: 'نسبت فرکانسی پالس به سازه $T_n/(2t_d)$', meaningEn: 'Pulse-to-structure frequency ratio', unit: '—' },
    ],
    limitationsFa:
      'بسیاری از دانشجویان گمان می‌کنند بیشینه مطلق پالس نیم‌سینوسی در $t_d/T_n = 0.5$ رخ می‌دهد؛ در حالی که در $t_d/T_n=0.5$ داریم $R_d = \\pi/2 = 1.571$ ولی بیشینه جهانی حدود $1.77$ در $t_d/T_n \\approx 0.81$ رخ می‌دهد.',
    limitationsEn:
      'Global peak $R_d \\approx 1.77$ occurs around $t_d/T_n \\approx 0.81$, NOT at $t_d/T_n = 0.5$ (where $R_d = \\pi/2 \\approx 1.571$).',
  },
  {
    id: 'der_4_8',
    eqNumber: 'معادله (۴.۸)',
    part: 10,
    secRef: '§4.9',
    tier: 'core_chopra',
    titleFa: 'پالس مثلثی متقارن با روش فوق‌العاده سریع برهم‌نهی سه رمپ',
    titleEn: 'Symmetrical Triangular Pulse via Exact Three-Ramp Superposition',
    physicalConceptFa:
      'به جای حل سه معادله دیفرانسیل جداگانه برای بازه‌های $[0, t_d/2]$، $[t_d/2, t_d]$ و $t > t_d$، پالس مثلثی را از جمع سه رمپ خطی می‌سازیم تا پاسخ برای هر میرایی $0 \\le \\zeta < 1$ به سادگی به دست آید.',
    physicalConceptEn:
      'Constructing the triangular pulse from three ramps avoids solving three coupled ODE phases and yields exact damped and undamped solutions immediately.',
    assumptionsFa: [
      'سیستم خطی و تغییرناپذیر با زمان ($0 \\le \\zeta < 1$)',
      'تقارن کامل پالس: زمان قله دقیقاً در $t = t_d/2$',
    ],
    assumptionsEn: [
      'Linear time-invariant SDOF ($0 \\le \\zeta < 1$)',
      'Exact symmetry: peak force $F_0$ occurs at $t = t_d/2$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — تجزیه پالس مثلثی متقارن به سه نیروی رمپ با شیب پایه $2F_0/t_d$:',
        labelEn: 'Step 1 — Decompose symmetrical triangle into three linear ramps:',
        tex: 'p(t) = \\frac{2F_0}{t_d}\\Big[t\\,H(t) - 2\\left(t - \\frac{t_d}{2}\\right)H\\!\\left(t - \\frac{t_d}{2}\\right) + (t - t_d)\\,H(t - t_d)\\Big]',
      },
      {
        labelFa: 'گام ۲ — اعمال اصل برهم‌نهی با پاسخ رمپ پایه $u_{\\text{ramp}}(t; t_r = t_d/2)$:',
        labelEn: 'Step 2 — Apply linear superposition with base ramp response ($t_r = t_d/2$):',
        tex: 'u(t) = u_{\\text{ramp}}\\!\\left(t; \\tfrac{t_d}{2}\\right) - 2\\,u_{\\text{ramp}}\\!\\left(t - \\tfrac{t_d}{2}; \\tfrac{t_d}{2}\\right)H\\!\\left(t - \\tfrac{t_d}{2}\\right) + u_{\\text{ramp}}\\!\\left(t - t_d; \\tfrac{t_d}{2}\\right)H(t - t_d)',
      },
      {
        labelFa: 'گام ۳ — دامنه ارتعاش آزاد باقی‌مانده نامیرا برای $t \\ge t_d$:',
        labelEn: 'Step 3 — Residual undamped free-vibration amplitude for $t \\ge t_d$:',
        tex: '\\left.\\frac{u(t)}{u_{\\text{st}}}\\right|_{t\\ge t_d}^{\\zeta=0} = \\frac{2}{\\pi (t_d/T_n)}\\sin^2\\!\\left(\\frac{\\pi t_d}{2T_n}\\right)\\left[-2\\sin\\!\\left(\\omega_n\\!\\left(t - \\frac{t_d}{2}\\right)\\right)\\right]',
      },
    ],
    finalResultTex: 'u(t) = u_{\\text{ramp}}(t) - 2u_{\\text{ramp}}\\!\\left(t - \\frac{t_d}{2}\\right)H\\!\\left(t - \\frac{t_d}{2}\\right) + u_{\\text{ramp}}(t - t_d)H(t - t_d)',
    parameters: [
      { symbolTex: 'I_{\\text{tri}}', meaningFa: 'تکانه کل پالس مثلثی ($\\frac{1}{2}F_0 t_d$)', meaningEn: 'Total triangular impulse ($0.5 F_0 t_d$)', unit: 'N·s' },
      { symbolTex: 't_d / 2', meaningFa: 'زمان رسیدن نیرو به بیشینه $F_0$', meaningEn: 'Time to peak force $F_0$', unit: 's' },
    ],
    limitationsFa:
      'اگر پالس مثلثی نامتقارن باشد (مانند پالس انفجاری که در $t=0$ به $F_0$ پرش کرده و خطی به صفر می‌افتد)، این تقارن برقرار نیست و باید از ترکیب یک پله و یک رمپ منفی استفاده شود.',
    limitationsEn:
      'Asymmetric blast pulses (sudden jump to $F_0$ followed by linear decay) are not symmetrical and must instead combine a step plus a negative ramp.',
  },
  {
    id: 'der_4_9',
    eqNumber: 'معادله (۴.۹)',
    part: 11,
    secRef: '§4.10',
    tier: 'core_chopra',
    titleFa: 'تقریب ضربه خالص برای پالس‌های کوتاه ($t_d / T_n \\lesssim 1/4$) و معیار خطا',
    titleEn: 'Pure-Impulse Approximation for Short Pulses & Quantitative Validity Bounds',
    physicalConceptFa:
      'وقتی $t_d \\ll T_n$ باشد، در طول انتگرال دوهامل عبارت $h(t-\\tau)$ تقریباً ثابت و برابر $h(t)$ می‌ماند و از زیر انتگرال بیرون می‌آید تا تکانه کل $I = \\int_0^{t_d} p(\\tau)\\,d\\tau$ ظاهر شود.',
    physicalConceptEn:
      'When $t_d \\ll T_n$, $h(t-\\tau) \\approx h(t)$ pulls outside Duhamel’s integral, leaving total impulse $I$ multiplying $h(t)$.',
    assumptionsFa: [
      'پالس کوتاه نسبت به دوره طبیعی سازه: $t_d / T_n \\lesssim 1/4$',
      'ارزیابی پاسخ پس از پایان پالس ($t \\ge t_d$)',
    ],
    assumptionsEn: [
      'Short pulse relative to natural period: $t_d / T_n \\lesssim 1/4$',
      'Evaluation after pulse completion ($t \\ge t_d$)',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — برای $t \\ge t_d$، حد بالای انتگرال دوهامل از $t$ به $t_d$ کاهش می‌یابد (چون $p(\\tau)=0$ برای $\\tau > t_d$):',
        labelEn: 'Step 1 — Upper limit truncates to $t_d$ for $t \\ge t_d$:',
        tex: 'u(t) = \\int_0^{t_d} p(\\tau)\\,h(t - \\tau)\\,d\\tau',
      },
      {
        labelFa: 'گام ۲ — چون $\\omega_n \\tau \\le \\omega_n t_d = 2\\pi(t_d/T_n) \\ll 1$ است، تقریب $h(t-\\tau) \\approx h(t)$ برقرار می‌شود:',
        labelEn: 'Step 2 — For small $\\omega_n t_d$, pull $h(t-\\tau) \\approx h(t)$ outside the integral:',
        tex: 'u(t) \\approx h(t)\\int_0^{t_d} p(\\tau)\\,d\\tau = I\\,h(t) = \\frac{I}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t)',
      },
      {
        labelFa: 'گام ۳ — بیشینه تغییرمکان تقریبی در حالت نامیرا ($\\zeta=0$) و مقایسه با پاسخ دقیق مستطیلی:',
        labelEn: 'Step 3 — Undamped peak approximation vs. exact rectangular pulse peak:',
        tex: 'u_{\\max,\\text{imp}} = \\frac{I}{m\\omega_n} = \\frac{I\\omega_n}{k} \\implies \\frac{u_{\\max,\\text{exact}}^{\\text{rect}}}{u_{\\max,\\text{imp}}} = \\frac{\\sin(\\pi t_d/T_n)}{\\pi t_d/T_n}',
      },
    ],
    finalResultTex: 'u(t) \\approx I\\,h(t), \\qquad u_{\\max}^{\\zeta=0} \\approx \\frac{I}{m\\omega_n} = \\frac{2\\pi}{T_n}\\frac{I}{k} \\quad \\left(\\text{valid for } \\frac{t_d}{T_n} \\lesssim \\frac{1}{4}\\right)',
    parameters: [
      { symbolTex: 'I', meaningFa: 'تکانه کل پالس ($\\int_0^{t_d} p(\\tau)\\,d\\tau$)', meaningEn: 'Total pulse impulse', unit: 'N·s' },
      { symbolTex: 'u_{\\max,\\text{imp}}', meaningFa: 'برآورد ضربه‌ای بیشینه تغییرمکان', meaningEn: 'Pure-impulse peak displacement estimate', unit: 'm' },
    ],
    limitationsFa:
      'در $t_d/T_n = 0.25$ نسبت $\\sin(\\pi/4)/(\\pi/4) = 0.900$ است (خطای حدود ۱۰٪ محافظه‌کارانه برای مستطیلی و کمتر از ۴٪ برای مثلثی). اما برای $t_d/T_n = 0.5$ خطا به ۳۶٪ و برای $t_d/T_n = 1.0$ به بیش از ۵۰٪ می‌رسد؛ پس هرگز نباید برای پالس‌های بلند به کار رود.',
    limitationsEn:
      'At $t_d/T_n = 0.25$, error is ~10% conservative for rectangular (<4% for triangular), but grows rapidly above $t_d/T_n > 0.25$ and must not be extrapolated.',
  },
  {
    id: 'der_4_10',
    eqNumber: 'معادله (۴.۱۰)',
    part: 13,
    secRef: '§4.12',
    tier: 'core_chopra',
    titleFa: 'استخراج معادله حرکت تحت تحریک پایه و حل با انتگرال دوهامل',
    titleEn: 'Derivation of Base Ground-Motion Equation of Motion & Duhamel Solution',
    physicalConceptFa:
      'تفکیک دقیق نیروهای اینرسی (تابع شتاب مطلق $\\ddot{u}^t$) از نیروهای سختی و میرایی (تابع جابه‌جایی و سرعت نسبی $u, \\dot{u}$) معادله حرکت لرزه‌ای را می‌سازد.',
    physicalConceptEn:
      'Separating inertial force (driven by absolute acceleration $\\ddot{u}^t$) from stiffness/damping forces (driven by relative drift $u, \\dot{u}$) yields the seismic EOM.',
    assumptionsFa: [
      'جابه‌جایی کل: $u^t(t) = u(t) + u_g(t)$ با قرارداد جهت مثبت مشترک به سمت راست',
      'نبود نیروی خارجی روی جرم ($p(t)=0$) و خطی بودن سازه',
    ],
    assumptionsEn: [
      'Total displacement identity $u^t(t) = u(t) + u_g(t)$ with shared positive axis',
      'Zero external roof force ($p(t)=0$), linear elastic SDOF',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — نوشتن قانون دوم نیوتن با شتاب مطلق جرم $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$:',
        labelEn: 'Step 1 — Newton’s second law using absolute mass acceleration $\\ddot{u}^t$:',
        tex: 'f_I + f_D + f_S = 0 \\implies m\\ddot{u}^t(t) + c\\dot{u}(t) + ku(t) = 0',
      },
      {
        labelFa: 'گام ۲ — جایگذاری $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ و انتقال جمله شتاب زمین به سمت راست:',
        labelEn: 'Step 2 — Substitute $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ and move base term to RHS:',
        tex: 'm\\ddot{u}(t) + c\\dot{u}(t) + ku(t) = -m\\ddot{u}_g(t) \\equiv p_{\\text{eff}}(t)',
      },
      {
        labelFa: 'گام ۳ — حل مستقیم با انتگرال دوهامل (جرم $m$ از صورت و مخرج ساده می‌شود!):',
        labelEn: 'Step 3 — Solve via Duhamel’s integral (mass $m$ cancels identically!):',
        tex: 'u(t) = -\\frac{1}{\\omega_d}\\int_0^t \\ddot{u}_g(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\big[\\omega_d(t-\\tau)\\big]\\,d\\tau, \\qquad u^t(t) = u(t) + u_g(t)',
      },
    ],
    finalResultTex: 'm\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t), \\qquad u(t) = -\\frac{1}{\\omega_d}\\int_0^t \\ddot{u}_g(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\big[\\omega_d(t-\\tau)\\big]\\,d\\tau',
    parameters: [
      { symbolTex: 'u(t)', meaningFa: 'جابه‌جایی نسبی بام نسبت به زمین (تغییرشکل ستون)', meaningEn: 'Relative structural drift (governs internal forces)', unit: 'm' },
      { symbolTex: 'u_g(t)', meaningFa: 'جابه‌جایی مطلق زمین نسبت به مرجع ساکن', meaningEn: 'Absolute ground displacement', unit: 'm' },
      { symbolTex: 'u^t(t)', meaningFa: 'جابه‌جایی مطلق کل جرم ($u + u_g$)', meaningEn: 'Total absolute mass displacement ($u + u_g$)', unit: 'm' },
      { symbolTex: '\\ddot{u}_g(t)', meaningFa: 'شتاب‌نگاشت زمین (ورودی لرزه‌ای)', meaningEn: 'Ground acceleration history', unit: 'm/s²' },
    ],
    limitationsFa:
      'توجه حیاتی: در پاسخ به زلزله، $u(t)$ مستقل از جرم $m$ است و فقط به $\\omega_n$ (یا $T_n$) و $\\zeta$ وابسته است؛ اما نیروی برش پایه $V_b(t) = k u(t) = m\\omega_n^2 u(t)$ مستقیماً متناسب با جرم است!',
    limitationsEn:
      'Relative displacement $u(t)$ depends only on $(T_n, \\zeta)$ and is independent of mass $m$, whereas base shear $V_b = ku = m\\omega_n^2 u$ scales directly with mass.',
  },
];

export const CH04_DIAGRAM_SPECS: readonly Ch04DiagramSpec[] = [
  {
    id: 'sdof_arbitrary_input',
    figNum: 'نگاره ۴.۱',
    part: 1,
    titleFa: 'مدل شماتیک سیستم یک درجه آزادی (SDOF) تحت نیروی دلخواه و نقشه ورودی–خروجی',
    titleEn: 'Schematic Linear SDOF System Under Arbitrary Dynamic Force $p(t)$',
    componentsFa: ['جرم متمرکز $m$', 'فنر الاستیک خطی $k$', 'میراگر لزج $c$', 'ورودی غیرتناوبی $p(t)$', 'خروجی تغییرمکان $u(t)$'],
    componentsEn: ['Lumped mass $m$', 'Linear spring $k$', 'Viscous damper $c$', 'Arbitrary input $p(t)$', 'Output $u(t)$'],
    captionFa: 'مدل فیزیکی سیستم SDOF خطی با قرارداد جهت مثبت مشترک برای نیرو $p(t)$ و تغییرمکان $u(t)$ در کنار یک پالس نیروی غیرتناوبی دلخواه.',
    captionEn: 'Physical linear SDOF model showing positive sign convention for arbitrary force $p(t)$ and displacement $u(t)$.',
    educationalGoalFa: 'تثبیت قرارداد علامت‌ها و پیوند میان مدل مکانیکی سازه و تاریخچه نیروی دلخواه.',
    educationalGoalEn: 'Establish positive sign conventions and input-output mapping for arbitrary loads.',
  },
  {
    id: 'unit_impulse_response',
    figNum: 'نگاره ۴.۲',
    part: 2,
    titleFa: 'تابع پاسخ ضربه واحد $h(t)$ برای نسبت‌های میرایی مختلف ($\\zeta = 0, 0.05, 0.20, 1.0$)',
    titleEn: 'Unit Impulse Response Function $h(t)$ Across Damping Ratios',
    componentsFa: ['شیب اولیه یکسان $\\dot{h}(0^+) = 1/m$', 'نوسان نامیرا ($\\zeta=0$)', 'میرایی زیرمیرا ($\\zeta=0.05, 0.20$)', 'میرایی بحرانی بدون نوسان ($\\zeta=1.0$)'],
    componentsEn: ['Identical initial slope $\\dot{h}(0^+)=1/m$', 'Undamped ($\\zeta=0$)', 'Underdamped ($\\zeta=0.05, 0.20$)', 'Critically damped ($\\zeta=1.0$)'],
    captionFa: 'مقایسه هم‌مقیاس $h(t)$ برای چهار نسبت میرایی؛ همه منحنی‌ها از $h(0)=0$ با شیب دقیقاً برابر $1/m$ آغاز می‌شوند اما نرخ فروکش و شکل نوسان آن‌ها کاملاً متفاوت است.',
    captionEn: 'Comparison of $h(t)$ across damping levels: all start at $0$ with identical slope $1/m$, while decay rate depends strongly on $\\zeta$.',
    educationalGoalFa: 'درک شهودی شیب اولیه $1/m$ و اثر میرایی بر حافظه دینامیکی سیستم.',
    educationalGoalEn: 'Build intuition for initial slope $1/m$ and how damping shapes dynamic memory.',
  },
  {
    id: 'duhamel_superposition',
    figNum: 'نگاره ۴.۳',
    part: 3,
    titleFa: 'نمایش مرحله‌ای انتگرال دوهامل: تجزیه $p(\\tau)$ به ضربه‌های متوالی و برهم‌نهی پاسخ‌ها',
    titleEn: 'Step-by-Step Visual Mechanism of Duhamel’s Integral Convolution',
    componentsFa: ['نوارهای ضربه $I_j = p(\\tau_j)\\Delta\\tau$', 'پاسخ منفرد هر نوار $h(t-\\tau_j)$', 'جمع برهم‌نهی $u(t) = \\sum \\Delta u_j(t)$', 'لحظه مشاهده $t$ و متغیر $\\tau$'],
    componentsEn: ['Impulse slices $p(\\tau_j)\\Delta\\tau$', 'Shifted slice responses $h(t-\\tau_j)$', 'Superposed sum $u(t)$', 'Variables $t$ and $\\tau$'],
    captionFa: 'نحوه تبدیل یک بار دلخواه به مجموعه‌ای از نوارهای ضربه در زمان‌های گذشته $\\tau_j$ و جمع‌بندی سهم میراشونده هر نوار در لحظه حاضر $t$.',
    captionEn: 'Decomposition of arbitrary load $p(\\tau)$ into discrete impulse slices whose shifted damped responses sum to $u(t)$.',
    educationalGoalFa: 'فهم بصری عمیق معنای $(t-\\tau)$ و علت نام‌گذاری «انتگرال کانولوشن».',
    educationalGoalEn: 'Clarify the physical meaning of $(t-\\tau)$ and linear superposition in time.',
  },
  {
    id: 'step_force_response',
    figNum: 'نگاره ۴.۴',
    part: 4,
    titleFa: 'نیروی پله‌ای ناگهانی $F_0 H(t)$ و پاسخ دینامیکی $u(t)/u_{\\text{st}}$ (نامیرا در برابر میرا)',
    titleEn: 'Sudden Step Force $F_0 H(t)$ & Normalized Response $u(t)/u_{\\text{st}}$',
    componentsFa: ['خط تعادل استاتیکی $u/u_{\\text{st}} = 1$', 'بیشینه نامیرا $R_d = 2.0$ در $T_n/2$', 'فراجهش میرا ($\\zeta = 0.10, 0.25$)', 'تفکیک گذرا و ماندگار'],
    componentsEn: ['Static equilibrium line $1.0$', 'Undamped peak $2.0$ at $T_n/2$', 'Damped peaks ($\\zeta=0.10, 0.25$)', 'Transient vs. steady-state'],
    captionFa: 'نمایش هم‌زمان ورودی پله‌ای و نوسان پاسخ حول خط استاتیکی $1.0$ با بیشینه $2.0$ در حالت نامیرا و کاهش تدریجی فراجهش با افزایش میرایی.',
    captionEn: 'Step input alongside normalized response showing $2\\times$ undamped overshoot and damped convergence to $u_{\\text{st}}$.',
    educationalGoalFa: 'تثبیت دلیل فیزیکی ضریب دینامیکی ۲ در بارگذاری ناگهانی و تفکیک گذرا از ماندگار.',
    educationalGoalEn: 'Demonstrate why sudden loading doubles static deflection and how damping settles motion.',
  },
  {
    id: 'ramp_force_response',
    figNum: 'نگاره ۴.۵',
    part: 5,
    titleFa: 'نیروی رمپی $F_0(t/t_r)$: مقایسه پاسخ دینامیکی، پاسخ شبه‌استاتیکی و اثر میرایی',
    titleEn: 'Ramp Force $F_0(t/t_r)$: Dynamic vs. Quasi-Static Response & Damping Lag',
    componentsFa: ['پاسخ شبه‌استاتیکی $u_{\\text{qs}}(t) = u_{\\text{st}}(t/t_r)$', 'نوسان نامیرا با دامنه $T_n/(2\\pi t_r)$', 'پاسخ میرا با تأخیر $2\\zeta/\\omega_n$'],
    componentsEn: ['Quasi-static line $u_{\\text{qs}}(t)$', 'Undamped oscillation', 'Damped lag $2\\zeta/\\omega_n$'],
    captionFa: 'مقایسه پاسخ دینامیکی بار رمپی با خط شبه‌استاتیکی؛ در سیستم نامیرا نوسان پیوسته حول خط استاتیکی ادامه دارد و در سیستم میرا پاسخ با تأخیر ثابت $2\\zeta/\\omega_n$ موازی آن حرکت می‌کند.',
    captionEn: 'Dynamic ramp response compared to quasi-static line, highlighting undamped oscillation and steady viscous time lag.',
    educationalGoalFa: 'درک تفاوت بار آرام و سریع و معنای تأخیر زمانی میرایی در بار خطی.',
    educationalGoalEn: 'Contrast quasi-static tracking against dynamic oscillation and viscous phase lag.',
  },
  {
    id: 'finite_rise_step',
    figNum: 'نگاره ۴.۶',
    part: 6,
    titleFa: 'مقایسه بار پله‌ای با زمان خیزهای متفاوت ($t_r/T_n = 0.1, 0.5, 1.0, 2.5$)',
    titleEn: 'Step Force with Varying Rise Times ($t_r/T_n = 0.1, 0.5, 1.0, 2.5$)',
    componentsFa: ['خیز کوتاه $t_r/T_n=0.1$ ($R_d \\approx 1.98$)', 'خیز میانی $t_r/T_n=0.5$', 'خیز دقیق $t_r/T_n=1.0$ (نوسان باقی‌مانده صفر!)', 'خیز بلند $t_r/T_n=2.5$'],
    componentsEn: ['Short rise $0.1 T_n$', 'Intermediate rise $0.5 T_n$', 'Exact $1.0 T_n$ (zero residual!)', 'Long rise $2.5 T_n$'],
    captionFa: 'تأثیر چشمگیر افزایش زمان خیز $t_r/T_n$ بر کاهش فراجهش دینامیکی و پدیده شگفت‌انگیز توقف کامل نوسان باقی‌مانده در $t_r/T_n = 1.0$.',
    captionEn: 'Effect of finite rise time $t_r/T_n$ on peak overshoot, including exact cancellation of residual oscillation at $t_r/T_n=1.0$.',
    educationalGoalFa: 'نشان دادن راهکار مهندسی کاهش ضربه دینامیکی از طریق افزایش زمان اعمال بار.',
    educationalGoalEn: 'Show how extending load rise time suppresses dynamic overshoot and residual vibration.',
  },
  {
    id: 'three_pulses_compare',
    figNum: 'نگاره ۴.۷',
    part: 8,
    titleFa: 'مقایسه هم‌زمان پالس مستطیلی، نیم‌سینوسی و مثلثی متقارن (دامنه $F_0$ و مدت $t_d$ یکسان)',
    titleEn: 'Simultaneous Comparison of Rectangular, Half-Sine & Symmetrical Triangular Pulses',
    componentsFa: ['پالس مستطیلی ($I = F_0 t_d$)', 'پالس نیم‌سینوسی ($I = 0.637 F_0 t_d$)', 'پالس مثلثی ($I = 0.50 F_0 t_d$)', 'مرز پایان پالس $t = t_d$'],
    componentsEn: ['Rectangular ($I=F_0 t_d$)', 'Half-sine ($I=0.637 F_0 t_d$)', 'Triangular ($I=0.50 F_0 t_d$)', 'Pulse end $t=t_d$'],
    captionFa: 'مقایسه ورودی و پاسخ نامیرای سه پالس کانونی در $t_d/T_n = 0.60$ با دامنه و مدت برابر؛ پالس مستطیلی بیشترین انرژی و بیشینه تغییرمکان را القا می‌کند.',
    captionEn: 'Force and response traces for equal-amplitude, equal-duration pulses at $t_d/T_n = 0.60$.',
    educationalGoalFa: 'تشخیص تفاوت پاسخ در فاز اجباری و ارتعاش آزاد میان سه شکل اصلی پالس.',
    educationalGoalEn: 'Compare forced and free-vibration responses across the three canonical pulse waveforms.',
  },
  {
    id: 'equal_impulse_pulses',
    figNum: 'نگاره ۴.۸',
    part: 11,
    titleFa: 'مقایسه سه شکل پالس با تکانه کل برابر ($I$ یکسان) در رژیم پالس کوتاه ($t_d/T_n = 0.20$)',
    titleEn: 'Equal-Impulse Pulses ($I$ Matched) Collapsing to Pure Impulse at $t_d/T_n = 0.20$',
    componentsFa: ['تکانه یکسان $I$ (دامنه‌های تعدیل‌شده $1, \\pi/2, 2$)', 'تقریب ضربه خالص $I\\,h(t)$', 'همگرایی نزدیک هر سه پاسخ'],
    componentsEn: ['Matched impulse $I$', 'Pure-impulse curve $I\\,h(t)$', 'Shape-independent convergence'],
    captionFa: 'هنگامی که مدت پالس کوتاه ($t_d/T_n = 0.20$) و تکانه کل $I$ یکسان است، سه پالس کاملاً متفاوت پاسخ‌هایی تقریباً منطبق بر تقریب ضربه خالص $I\\,h(t)$ تولید می‌کنند.',
    captionEn: 'With equal total impulse $I$ at $t_d/T_n=0.20$, rectangular, half-sine, and triangular responses nearly coincide with $I\\,h(t)$.',
    educationalGoalFa: 'اثبات بصری اینکه در پالس‌های کوتاه ($t_d/T_n \\lesssim 1/4$) تکانه کل بر شکل پالس غلبه دارد.',
    educationalGoalEn: 'Visually confirm that total impulse governs short-pulse response regardless of pulse shape.',
  },
  {
    id: 'shock_spectra_compare',
    figNum: 'نگاره ۴.۹',
    part: 11,
    titleFa: 'طیف‌های شوک (Shock Spectra) $R_d$ برحسب $t_d/T_n$ برای سه پالس و بار پله‌ای خیزدار',
    titleEn: 'Undamped Shock Spectra $R_d(t_d/T_n)$ for Three Pulses & Finite-Rise Step',
    componentsFa: ['مستطیلی (سقف $2.0$ از $0.5$ به بعد)', 'نیم‌سینوسی (قله $1.77$ در $0.81$)', 'مثلثی (قله $1.52$ در $1.0$)', 'بازه پالس کوتاه $t_d/T_n \\le 0.25$'],
    componentsEn: ['Rectangular (plateaus at $2.0$)', 'Half-sine (peaks $1.77$)', 'Triangular (peaks $1.52$)', 'Short-pulse zone $\\le 0.25$'],
    captionFa: 'نمودار مرجع طیف شوک نامیرا که بیشینه مطلق پاسخ (اعم از فاز اجباری یا ارتعاش آزاد) را برحسب نسبت $t_d/T_n$ برای انتخاب سریع ضریب دینامیکی نشان می‌دهد.',
    captionEn: 'Canonical undamped shock spectra plotting global peak $R_d$ versus duration ratio $t_d/T_n$.',
    educationalGoalFa: 'ایجاد پل مستقیم بین طیف شوک فصل ۴ و مفهوم طیف پاسخ زلزله در فصل ۶.',
    educationalGoalEn: 'Bridge Chapter 4 shock spectra directly into Chapter 6 earthquake response spectra.',
  },
  {
    id: 'damping_effect_step_pulse',
    figNum: 'نگاره ۴.۱۰',
    part: 12,
    titleFa: 'اثر تغییر نسبت میرایی لزج ($\\zeta = 0, 0.05, 0.15, 0.30$) در پالس نیم‌سینوسی',
    titleEn: 'Effect of Viscous Damping ($\\zeta = 0, 0.05, 0.15, 0.30$) on Half-Sine Pulse',
    componentsFa: ['کاهش اندک نخستین قله در $\\zeta = 0.05$', 'فروکش شدید نوسان‌های پس از $t_d$', 'مقایسه هم‌مقیاس چهار سطح میرایی'],
    componentsEn: ['Modest 1st-peak drop at $\\zeta=5\\%$', 'Strong post-pulse decay', 'Four matched damping curves'],
    captionFa: 'مقایسه هم‌مقیاس چهار نسبت میرایی روی پالس نیم‌سینوسی ($t_d/T_n = 0.6$): قله اول با میرایی ۵٪ تنها چند درصد کم می‌شود، اما ارتعاش آزاد پس از $t_d$ به‌شدت مستهلک می‌گردد.',
    captionEn: 'Matched-scale damping comparison on a half-sine pulse ($t_d/T_n=0.6$), contrasting minor first-peak reduction with rapid post-pulse decay.',
    educationalGoalFa: 'تصحیح تصور غلط دانشجویان درباره نقش میرایی در ضربه‌های تک‌چرخه‌ای.',
    educationalGoalEn: 'Correct the misconception that typical structural damping dramatically cuts first-peak shock amplitude.',
  },
  {
    id: 'base_motion_rel_abs',
    figNum: 'نگاره ۴.۱۱',
    part: 13,
    titleFa: 'تحریک پالسی پایه (حرکت زمین): نمایش هم‌زمان $\\ddot{u}_g(t)$، $u_g(t)$، جابه‌جایی نسبی $u(t)$ و مطلق $u^t(t)$',
    titleEn: 'Pulse Ground Motion: $\\ddot{u}_g(t)$, Ground Shift $u_g(t)$, Relative $u(t)$ & Absolute $u^t(t)$',
    componentsFa: ['پالس شتاب تمام‌سینوسی زمین $\\ddot{u}_g(t)$', 'جابه‌جایی ماندگار زمین $u_g(t)$', 'دریفت نسبی ستون $u(t)$ حول صفر', 'جابه‌جایی مطلق بام $u^t(t) = u + u_g$'],
    componentsEn: ['Full-cycle ground accel pulse $\\ddot{u}_g(t)$', 'Permanent ground shift $u_g(t)$', 'Relative drift $u(t)$ about 0', 'Absolute roof motion $u^t(t)$'],
    captionFa: 'نمایش شفاف تفاوت $u(t)$ و $u^t(t)$ در یک پالس زمین با جابه‌جایی ماندگار گسل: جابه‌جایی نسبی $u(t)$ حول صفر نوسان کرده و میرا می‌شود، اما جابه‌جایی مطلق $u^t(t)$ حول موقعیت جدید زمین آرام می‌گیرد.',
    captionEn: 'Clear visual contrast between relative drift $u(t)$ (oscillating around 0) and absolute displacement $u^t(t)$ (settling at permanent ground offset $D_g$).',
    educationalGoalFa: 'ریشه‌کنی کامل اشتباه مخلوط کردن جابه‌جایی نسبی و مطلق در تحلیل لرزه‌ای.',
    educationalGoalEn: 'Eliminate confusion between relative structural deformation $u(t)$ and total motion $u^t(t)$.',
  },
];

export const CH04_ANIMATION_SPECS: readonly Ch04AnimationSpec[] = [
  {
    id: 'ch04_anim_1',
    number: 1,
    labIndex: 0,
    titleFa: 'انیمیشن ۱: کالبدشکافی زنده انتگرال دوهامل (تجزیه نیرو به ضربه‌ها و برهم‌نهی تجمعی)',
    titleEn: 'Animation 1: Live Duhamel’s Integral Convolution Builder',
    objectiveFa: 'نمایش زنده نحوه تقسیم نیروی دلخواه به $N$ نوار ضربه $p(\\tau_j)\\Delta\\tau$ و جمع شدن پاسخ‌های میراشونده تک‌تک نوارها برای ساخت پاسخ دقیق $u(t)$.',
    objectiveEn: 'Visualize slicing arbitrary load $p(\\tau)$ into $N$ differential impulses and accumulating their damped responses into $u(t)$.',
    physicsTakeawayFa: 'افزایش تعداد نوارها $N$ خطای تقریب مستطیلی را به صفر می‌رساند و میرایی حافظه ضربه‌های قدیمی‌تر را سریع‌تر محو می‌کند.',
    physicsTakeawayEn: 'Increasing slice count $N$ converges cleanly to the exact integral while damping fades older impulse contributions.',
  },
  {
    id: 'ch04_anim_2',
    number: 2,
    labIndex: 1,
    titleFa: 'انیمیشن ۲: نیروی پله‌ای ناگهانی در برابر زمان خیز محدود (فراجهش و رسیدن به تعادل)',
    titleEn: 'Animation 2: Sudden Step Force vs. Finite Rise Time SDOF Rig',
    objectiveFa: 'مشاهده هم‌زمان جرم–فنر–میراگر و نمودار تغییرمکان هنگام اعمال آنی بار ($R_d \\to 2$) و مقایسه با زمان خیز محدود ($t_r/T_n = 1 \\Rightarrow$ توقف کامل نوسان!).',
    objectiveEn: 'Watch the MSD block overshoot $2\\times$ static deflection under sudden loading, then eliminate residual oscillation at $t_r/T_n = 1$.',
    physicsTakeawayFa: 'تغییر $t_r/T_n$ و $\\zeta$ به دانشجو نشان می‌دهد چگونه بارگذاری تدریجی و میرایی هر یک به شیوه متفاوتی نوسان را کنترل می‌کنند.',
    physicsTakeawayEn: 'Interactive $t_r/T_n$ and $\\zeta$ sliders distinguish rise-time smoothing from viscous energy dissipation.',
  },
  {
    id: 'ch04_anim_3',
    number: 3,
    labIndex: 2,
    titleFa: 'انیمیشن ۳: مسابقه هم‌زمان سه پالس (مستطیلی، نیم‌سینوسی و مثلثی متقارن)',
    titleEn: 'Animation 3: Live 3-Pulse Comparator (Rectangular, Half-Sine & Triangular)',
    objectiveFa: 'مقایسه مستقیم پاسخ سه نوسانگر یکسان تحت سه پالس با قابلیت تغییر میان «دامنه برابر ($F_0$ یکسان)» و «تکانه برابر ($I$ یکسان)».',
    objectiveEn: 'Compare three identical oscillators side-by-side under rectangular, half-sine, and triangular pulses with Equal-Amplitude vs. Equal-Impulse toggle.',
    physicsTakeawayFa: 'مشاهده هم‌زمان فاز بارگذاری ($t \\le t_d$) و ارتعاش آزاد ($t > t_d$) و تشخیص زمان واقعی وقوع بیشینه پاسخ.',
    physicsTakeawayEn: 'See forced vs. post-pulse free vibration simultaneously and track where the true peak occurs.',
  },
  {
    id: 'ch04_anim_4',
    number: 4,
    labIndex: 3,
    titleFa: 'انیمیشن ۴: گذار به تقریب پالس کوتاه (از وابستگی به شکل تا همگرایی ضربه‌ای $I\\,h(t)$)',
    titleEn: 'Animation 4: Short-Pulse Impulse Approximation Convergence Lab',
    objectiveFa: 'کاهش پیوسته $t_d/T_n$ از $1.5$ به $0.05$ با تکانه کل ثابت $I$ و مشاهده روی‌هم‌افتادن هر سه شکل پالس روی منحنی ضربه خالص $I\\,h(t)$ همراه با درصد خطای دقیق.',
    objectiveEn: 'Sweep $t_d/T_n$ from $1.5$ down to $0.05$ at fixed impulse $I$ and observe all pulse shapes collapse onto $I\\,h(t)$ with live % error.',
    physicsTakeawayFa: 'مرز $t_d/T_n \\approx 0.25$ به صورت عددی و بصری برای دانشجو کاملاً ملموس می‌شود.',
    physicsTakeawayEn: 'Makes the $t_d/T_n \\lesssim 0.25$ impulse-approximation boundary visually unmistakable.',
  },
  {
    id: 'ch04_anim_5',
    number: 5,
    labIndex: 4,
    titleFa: 'انیمیشن ۵: تحریک پالسی زمین (حرکت تکیه‌گاه، قاب سازه‌ای و تفکیک $u$ از $u^t$)',
    titleEn: 'Animation 5: Base Ground-Motion Kinematics ($u_g$, Relative $u$ & Absolute $u^t$)',
    objectiveFa: 'نمایش متحرک صفحه زمین $u_g(t)$ و قاب یک‌طبقه با خط‌کش‌های زنده جابه‌جایی نسبی $u(t)$ (خمیدگی ستون) و جابه‌جایی مطلق $u^t(t)$ (موقعیت کل بام).',
    objectiveEn: 'Animate moving ground slab $u_g(t)$ and flexible portal frame with synchronized gauges for relative column drift $u(t)$ and absolute roof motion $u^t(t)$.',
    physicsTakeawayFa: 'حتی پس از آنکه گسل زمین را به اندازه $D_g$ جابه‌جا و متوقف می‌کند، جابه‌جایی نسبی $u(t)$ به صفر برمی‌گردد اما $u^t(t)$ روی $D_g$ می‌ماند.',
    physicsTakeawayEn: 'Even with permanent ground offset $D_g$, structural drift $u(t)$ decays to $0$ while total position $u^t(t)$ settles at $D_g$.',
  },
];
