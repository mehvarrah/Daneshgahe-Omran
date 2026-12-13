/**
 * Independent University Monograph Data — Chopra Chapter 3 (6th Ed.)
 * "Response to Harmonic and Periodic Excitations" (§§3.1–3.13 + Appendix 3)
 *
 * Strictly pure LaTeX inside math delimiters (zero Persian inside KaTeX \text{}).
 * All explanations, derivations, diagrams, and storyboards are independently authored.
 */

export type Ch03ContentTier = 'core_chopra' | 'supplementary' | 'advanced';

export type Ch03DiagramId =
  | 'msd_harmonic_model'
  | 'input_output_phase'
  | 'undamped_resonance'
  | 'dmf_curves'
  | 'phase_angle_curves'
  | 'frf_tripartite'
  | 'vibration_generator'
  | 'half_power_bandwidth'
  | 'force_transmissibility'
  | 'vibration_isolation_dual'
  | 'base_excitation_system'
  | 'accelerometer_schematic'
  | 'seismometer_schematic'
  | 'viscous_energy_loop'
  | 'viscous_vs_coulomb'
  | 'fourier_square_wave'
  | 'harmonic_superposition';

export interface Ch03SubsectionRef {
  sec: string;
  titleFa: string;
  titleEn: string;
  part: number;
  noteFa: string;
  noteEn: string;
}

export interface Ch03ConceptCard {
  id: string;
  part: number;
  secRef: string;
  tier: Ch03ContentTier;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  keyTakeawayFa: string;
  keyTakeawayEn: string;
}

export interface Ch03DerivationStep {
  labelFa: string;
  labelEn: string;
  tex: string;
}

export interface Ch03DerivationParam {
  symbolTex: string;
  meaningFa: string;
  meaningEn: string;
  unit: string;
}

export interface Ch03Derivation {
  id: string;
  part: number;
  secRef: string;
  tier: Ch03ContentTier;
  titleFa: string;
  titleEn: string;
  physicalConceptFa: string;
  physicalConceptEn: string;
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  steps: readonly Ch03DerivationStep[];
  finalResultTex: string;
  parameters: readonly Ch03DerivationParam[];
  limitationsFa: string;
  limitationsEn: string;
}

export interface Ch03DiagramSpec {
  id: Ch03DiagramId;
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

export interface Ch03AnimationStoryboard {
  id: string;
  number: number;
  linkedLabIndex: number;
  titleFa: string;
  titleEn: string;
  objectiveFa: string;
  objectiveEn: string;
  durationSec: number;
  openingViewFa: string;
  openingViewEn: string;
  sequenceFa: readonly string[];
  sequenceEn: readonly string[];
  componentMotionFa: string;
  componentMotionEn: string;
  cameraFa: string;
  cameraEn: string;
  forceVizFa: string;
  forceVizEn: string;
  syncChartsFa: string;
  syncChartsEn: string;
  narrationFa: string;
  narrationEn: string;
  keyFramesFa: readonly string[];
  keyFramesEn: readonly string[];
  outcomeFa: string;
  outcomeEn: string;
}

export const CH03_EDITION_PROVENANCE = {
  primaryBookFa: 'دینامیک سازه‌ها — پروفسور آنیل کی. چوپرا، ویرایش ششم (۲۰۲۳ / ۲۰۲۰)، فصل سوم (بخش‌های ۳.۱ تا ۳.۱۳ + ضمیمه ۳)',
  primaryBookEn: 'Dynamics of Structures — Anil K. Chopra, 6th Edition, Chapter 3 (§§3.1–3.13 + Appendix 3)',
  differencesFa:
    'در ویرایش ششم چوپرا نسبت فرکانسی با $\\omega/\\omega_n$ و نیروی هارمونیک با $p_0 \\sin(\\omega t)$ بیان می‌شود، در حالی که مراجع مکانیک ارتعاشات (اینمن، رائو، تامسون) نماد $r = \\omega/\\omega_n$ و $F_0 \\sin(\\omega t)$ را به کار می‌برند. در این درس‌نامه برای پیوند شفاف میان مهندسی زلزله و مکانیک تحلیلی، از نماد $r = \\omega/\\omega_n$ (هم‌ارز با $\\beta$ در برخی منابع) و $F_0$ استفاده شده و هم‌ارزی کامل با نمادگذاری چوپرا ($p_0, u_0, R_d, R_v, R_a, \\text{TR}$) در سراسر متن حفظ شده است. همچنین در ویرایش‌های چهارم تا ششم، بخش میرایی مستقل از نرخ (۳.۱۰) و اصطکاک کولنی (۳.۱۱) پیش از سری فوریه (۳.۱۲–۳.۱۳) و کاغذ لگاریتمی چهارطرفه (ضمیمه ۳) سازمان‌دهی شده‌اند.',
  differencesEn:
    'Chopra (6th Ed.) writes the frequency ratio explicitly as $\\omega/\\omega_n$ and force amplitude as $p_0$, whereas vibration texts (Inman, Rao, Thomson & Dahleh) use $r = \\omega/\\omega_n$ and $F_0$. This monograph bridges both traditions seamlessly using $r = \\omega/\\omega_n$, $F_0$, and Chopra’s response factors $R_d, R_v, R_a, T_F$, while preserving all 13 sections plus Appendix 3.',
  subsections: [
    {
      sec: '§3.1',
      titleFa: 'ارتعاش هارمونیک سیستم‌های نامیرا',
      titleEn: 'Harmonic Vibration of Undamped Systems',
      part: 2,
      noteFa: 'پاسخ کل، گذرا، ماندگار و رشد خطی نامحدود در تشدید $r=1$',
      noteEn: 'Total, transient, steady-state response and unbounded linear growth at $r=1$',
    },
    {
      sec: '§3.2',
      titleFa: 'ارتعاش هارمونیک با میرایی ویسکوز',
      titleEn: 'Harmonic Vibration with Viscous Damping',
      part: 3,
      noteFa: 'پاسخ ماندگار، $R_d, R_v, R_a$، اختلاف فاز دقیق ربع‌دار با $\\text{atan2}$',
      noteEn: 'Steady-state response, $R_d, R_v, R_a$, and exact four-quadrant phase $\\phi$',
    },
    {
      sec: '§3.3',
      titleFa: 'پاسخ به مولد ارتعاش با جرم نامتعادل چرخان',
      titleEn: 'Response to Vibration Generator',
      part: 4,
      noteFa: 'نیروی گریز از مرکز $F_0 = m_e e \\omega^2$ و پاسخ بی‌بعد $r^2 R_d$',
      noteEn: 'Centrifugal excitation $F_0 = m_e e \\omega^2$ and response factor $r^2 R_d$',
    },
    {
      sec: '§3.4',
      titleFa: 'تعیین فرکانس طبیعی و میرایی از آزمایش هارمونیک',
      titleEn: 'Natural Frequency and Damping from Harmonic Tests',
      part: 5,
      noteFa: 'منحنی FRF، تمایز $\\omega_n$ و $\\omega_r$ و روش پهنای باند نیم‌توان',
      noteEn: 'FRF sweep, $\\omega_n$ vs. $\\omega_r$, and Half-Power Bandwidth method',
    },
    {
      sec: '§3.5',
      titleFa: 'انتقال نیرو و جداسازی ارتعاش',
      titleEn: 'Force Transmission and Vibration Isolation',
      part: 6,
      noteFa: 'ضریب انتقال $T_F$، شرط جداسازی $r > \\sqrt{2}$ و پارادوکس میرایی بالا',
      noteEn: 'Force transmissibility $T_F$, $r > \\sqrt{2}$ threshold, high-$r$ damping trade-off',
    },
    {
      sec: '§3.6',
      titleFa: 'پاسخ به حرکت هارمونیک زمین و جداسازی پایه',
      titleEn: 'Response to Ground Motion and Vibration Isolation',
      part: 7,
      noteFa: 'تفکیک انتقال جابه‌جایی مطلق، نسبی و شتاب مطلق در تحریک پایه',
      noteEn: 'Absolute displacement, relative drift, and absolute acceleration transmissibilities',
    },
    {
      sec: '§3.7',
      titleFa: 'ابزارهای اندازه‌گیری ارتعاش (شتاب‌سنج و لرزه‌نگار)',
      titleEn: 'Vibration-Measuring Instruments',
      part: 8,
      noteFa: 'طراحی دینامیکی شتاب‌سنج ($r \\ll 1$) و لرزه‌نگار ($r \\gg 1$) با $\\zeta \\approx 0.7$',
      noteEn: 'Dynamic tuning of accelerometers ($r \\ll 1$) & seismometers ($r \\gg 1$) at $\\zeta \\approx 0.7$',
    },
    {
      sec: '§3.8–3.9',
      titleFa: 'انرژی تلف‌شده در میرایی ویسکوز و میرایی ویسکوز معادل',
      titleEn: 'Energy Dissipated in Viscous Damping & Equivalent Viscous Damping',
      part: 9,
      noteFa: 'توان $P_d = c\\dot{u}^2$، انرژی چرخه‌ای $\\Delta E = \\pi c \\omega U^2$ و $\\zeta_{\\text{eq}}$',
      noteEn: 'Power $P_d = c\\dot{u}^2$, cycle loss $\\Delta E = \\pi c \\omega U^2$, and $\\zeta_{\\text{eq}}$',
    },
    {
      sec: '§3.10–3.11',
      titleFa: 'میرایی مستقل از نرخ و اصطکاک خشک کولنی',
      titleEn: 'Rate-Independent Damping & Coulomb Friction',
      part: 11,
      noteFa: 'ضریب اتلاف $\\eta$ و شرط نامحدودشدن تشدید کولنی $F_0 > (4/\\pi)\\mu N$',
      noteEn: 'Loss factor $\\eta$ and Coulomb unbounded resonance criterion $F_0 > (4/\\pi)\\mu N$',
    },
    {
      sec: '§3.12–3.13 + App. 3',
      titleFa: 'سری فوریه، پاسخ به نیروی تناوبی و نمودار لگاریتمی چهارطرفه',
      titleEn: 'Fourier Series, Periodic Force Response & Four-Way Log Paper',
      part: 13,
      noteFa: 'تجزیه هارمونیک، پدیده گیبس، اصل برهم‌نهی و تشدید هارمونیک‌های بالاتر',
      noteEn: 'Harmonic decomposition, Gibbs phenomenon, superposition & higher-harmonic resonance',
    },
  ] as readonly Ch03SubsectionRef[],
};

export const CH03_ACADEMIC_REFERENCES = [
  {
    citation: 'Chopra, A. K. (2020/2023). Dynamics of Structures: Theory and Applications to Earthquake Engineering (6th Ed.), Chapter 3 & Appendix 3. Pearson.',
    roleFa: 'مرجع اصلی ساختار و نظریه مهندسی زلزله (بخش‌های ۳.۱ تا ۳.۱۳)',
    roleEn: 'Primary structural dynamics & earthquake engineering backbone (§§3.1–3.13)',
  },
  {
    citation: 'Inman, D. J. (2022). Engineering Vibration (5th Ed.), Chapters 2–3. Pearson.',
    roleFa: 'مرجع تکمیلی تحلیل فاز ربع‌دار، جداسازی ارتعاش و شناسایی آزمایشگاهی',
    roleEn: 'Supplementary reference on phase analysis, isolation, and experimental ID',
  },
  {
    citation: 'Rao, S. S. (2018). Mechanical Vibrations (6th Ed.), Chapters 3–4. Pearson.',
    roleFa: 'مرجع تکمیلی مولدهای جرم نامتعادل، حسگرهای ارتعاش و سری فوریه',
    roleEn: 'Supplementary reference on rotating unbalance, transducers, and Fourier series',
  },
  {
    citation: 'Thomson, W. T., & Dahleh, M. D. (1998). Theory of Vibration with Applications (5th Ed.), Chapters 3–4. Prentice Hall.',
    roleFa: 'مرجع کلاسیک میرایی هیسترتیک، کولنی و تحلیل تعادل انرژی',
    roleEn: 'Classic reference on hysteretic/Coulomb damping and energy balance',
  },
  {
    citation: 'MIT OpenCourseWare (2.003SC / 1.57) & UC Berkeley (CE 225 — Structural Dynamics) Lecture Notes; Kelly, J. M. Earthquake-Resistant Design with Rubber.',
    roleFa: 'منابع دانشگاهی پیشرفته برای جداسازی لرزه‌ای پایه و پردازش فرکانسی',
    roleEn: 'University course notes & seismic base-isolation literature',
  },
] as const;

export const CH03_CONCEPT_CARDS: readonly Ch03ConceptCard[] = [
  // PART 1: Introduction to Harmonic Excitation
  {
    id: 'c3_p1_1',
    part: 1,
    secRef: '§3.0–3.1',
    tier: 'core_chopra',
    titleFa: 'تحریک هارمونیک چیست و چرا سنگ‌بنای دینامیک سازه‌هاست؟',
    titleEn: 'What Is Harmonic Excitation & Why Is It Foundational?',
    bodyFa:
      'تحریک هارمونیک (Harmonic Excitation) ساده‌ترین نیروی متغیر با زمان است که با یک تابع سینوسی یا کسینوسی تک‌فرکانس بیان می‌شود: $p(t) = F_0 \\sin(\\omega t)$ یا $p(t) = F_0 \\cos(\\omega t)$. در این رابطه $F_0$ دامنه نیرو (Amplitude)، $\\omega$ بسامد زاویه‌ای تحریک (Forcing Circular Frequency برحسب $\\text{rad/s}$)، $f = \\omega/(2\\pi)$ بسامد تحریک (برحسب $\\text{Hz}$) و $T_f = 2\\pi/\\omega$ دوره تناوب تحریک است. برخلاف ارتعاش آزاد فصل ۲ که انرژی صرفاً از شرایط اولیه تأمین می‌شد و پس از چند چرخه میرا می‌گشت، در ارتعاش اجباری هارمونیک یک منبع خارجی به‌طور پیوسته به سازه انرژی تزریق می‌کند.',
    bodyEn:
      'Harmonic excitation is a single-frequency sinusoidal force $p(t) = F_0 \\sin(\\omega t)$ or $F_0 \\cos(\\omega t)$, characterized by amplitude $F_0$, circular frequency $\\omega$, cyclic frequency $f = \\omega/(2\\pi)$, and forcing period $T_f = 2\\pi/\\omega$. Unlike Chapter 2 free vibration, an external energy source continuously feeds the structure.',
    keyTakeawayFa: 'هر تحریک تناوبی دلخواه (از ماشین‌آلات دوار تا ضربان باد) از طریق سری فوریه به مجموعه‌ای از تحریک‌های هارمونیک تجزیه می‌شود.',
    keyTakeawayEn: 'Any periodic load decomposes into harmonics via Fourier series, making harmonic response the building block of linear dynamics.',
  },
  {
    id: 'c3_p1_2',
    part: 1,
    secRef: '§3.1–3.2',
    tier: 'core_chopra',
    titleFa: 'تفکیک پاسخ گذرا (Transient) و پاسخ ماندگار (Steady-State) و اختلاف فاز',
    titleEn: 'Transient vs. Steady-State Response & Phase Lag',
    bodyFa:
      'پاسخ کل یک سیستم خطی تحت تحریک هارمونیک همواره جمع دو بخش است: $u(t) = u_c(t) + u_p(t)$. بخش اول یعنی پاسخ گذرا (Transient Response) با بسامد طبیعی میرای سازه $\\omega_D$ نوسان می‌کند، وابسته به شرایط اولیه $(u_0, \\dot{u}_0)$ است و به دلیل عامل $e^{-\\zeta \\omega_n t}$ در سازه‌های واقعی به‌تدریج محو می‌شود. بخش دوم یعنی پاسخ ماندگار (Steady-State Response) دقیقاً با بسامد نیروی ورودی $\\omega$ نوسان می‌کند، مستقل از شرایط اولیه است و با یک تأخیر زمانی ثابت معادل زاویه اختلاف فاز $\\phi$ پشت سر نیروی ورودی حرکت می‌کند: $u_p(t) = U \\sin(\\omega t - \\phi)$.',
    bodyEn:
      'The complete linear response splits into $u(t) = u_c(t) + u_p(t)$. The transient part oscillates at $\\omega_D$, depends on initial conditions, and decays as $e^{-\\zeta \\omega_n t}$. The steady-state part persists indefinitely at the forcing frequency $\\omega$, lagging the force by phase angle $\\phi$: $u_p(t) = U \\sin(\\omega t - \\phi)$.',
    keyTakeawayFa: 'تحریک خارجی مستقیم به جرم نیرو وارد می‌کند ($p(t)$)، اما تحریک پایه زمین را می‌لرزاند ($u_g(t)$) و از طریق اینرسی نیروی مؤثر $-m\\ddot{u}_g(t)$ می‌سازد.',
    keyTakeawayEn: 'External loading pushes the mass directly, while base motion accelerates the support to produce effective inertial loading $-m\\ddot{u}_g(t)$.',
  },

  // PART 2: Undamped Harmonic Vibration
  {
    id: 'c3_p2_1',
    part: 2,
    secRef: '§3.1',
    tier: 'core_chopra',
    titleFa: 'سه رژیم فیزیکی پاسخ هارمونیک نامیرا ($r < 1$، $r = 1$، $r > 1$)',
    titleEn: 'Three Physical Regimes of Undamped Harmonic Motion ($r < 1, r = 1, r > 1$)',
    bodyFa:
      'با تعریف نسبت فرکانسی $r = \\omega/\\omega_n$ و تغییرمکان استاتیکی مرجع $u_{\\text{st}} = F_0/k$، پاسخ ماندگار نامیرا برابر $u_p(t) = \\frac{u_{\\text{st}}}{1-r^2}\\sin(\\omega t)$ است. ۱) در ناحیه زیرتشدید ($r < 1$): سختی فنر غالب است، کسر $1/(1-r^2) > 0$ بوده و جرم کاملاً هم‌فاز با نیرو ($\\phi = 0^\\circ$) حرکت می‌کند؛ با نزدیک‌شدن به ۱ دامنه به‌شدت بزرگ می‌شود. ۲) در ناحیه تشدید دقیق ($r = 1$): فرکانس تحریک با فرکانس طبیعی منطبق می‌شود، پاسخ ماندگار کراندار وجود ندارد و از حد لوپیتال پاسخ با پوش خطی $u(t) = \\frac{u_{\\text{st}}}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)$ تا بی‌نهایت رشد می‌کند (تا تسلیم یا گسیختگی سازه واقعی). ۳) در ناحیه فراتشدید ($r > 1$): اینرسی جرم غالب می‌شود، علامت منفی می‌شود ($\\phi = 180^\\circ$ یعنی پادفاز کامل) و برای $r \\gg 1$ جرم تقریباً ساکن می‌ماند ($U \\to 0$).',
    bodyEn:
      'With $r = \\omega/\\omega_n$ and $u_{\\text{st}} = F_0/k$: (1) Sub-resonant ($r < 1$) is stiffness-controlled and in-phase ($\\phi = 0^\\circ$); (2) Exact resonance ($r = 1$) exhibits unbounded linear envelope growth $\\frac{u_{\\text{st}}}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)$; (3) Super-resonant ($r > 1$) is inertia-controlled and strictly out-of-phase ($\\phi = 180^\\circ$) with $U \\to 0$ as $r \\to \\infty$.',
    keyTakeawayFa: 'در سیستم نامیرا تغییر فاز ناگهانی و پله‌ای از $0^\\circ$ به $180^\\circ$ دقیقاً در $r = 1$ رخ می‌دهد و در نزدیک تشدید ($r \\approx 1$) پدیده «زنش» (Beating) شکل می‌گیرد.',
    keyTakeawayEn: 'Undamped phase jumps discontinuously from $0^\\circ$ to $180^\\circ$ at $r = 1$, and near-resonance ($r \\approx 1$) produces dramatic beating envelopes.',
  },

  // PART 3: Viscous Damped Harmonic Vibration
  {
    id: 'c3_p3_1',
    part: 3,
    secRef: '§3.2',
    tier: 'core_chopra',
    titleFa: 'چرا میرایی دامنه تشدید را محدود می‌کند و تغییر فاز را پیوسته می‌سازد؟',
    titleEn: 'Why Viscous Damping Caps Resonance & Smooths the Phase Shift',
    bodyFa:
      'در تشدید دقیق ($r = 1$)، نیروی اینرسی $-m\\omega_n^2 U$ و نیروی فنر $+k U$ دقیقاً یکدیگر را خنثی می‌کنند ($k - m\\omega_n^2 = 0$). در نبود میرایی هیچ نیروی مقاومی در برابر $F_0$ باقی نمی‌ماند و کار مثبت نیرو در هر چرخه انرژی جنبشی و پتانسیل را بی‌انتها بالا می‌برد. حضور میرایی ویسکوز $c\\dot{u}$ نیرویی با اختلاف فاز $90^\\circ$ نسبت به جابه‌جایی (دقیقاً هم‌فاز با نیروی ورودی در $r=1$) ایجاد می‌کند که انرژی ورودی را به گرما تبدیل می‌نماید تا در تعادل انرژی، دامنه در مقدار کراندار $U = u_{\\text{st}}/(2\\zeta)$ تثبیت شود. هم‌زمان زاویه فاز $\\phi = \\text{atan2}(2\\zeta r, 1 - r^2)$ به‌جای پرش ناگهانی، به‌صورت نرم از $0^\\circ$ تا $180^\\circ$ گذر کرده و برای هر مقدار $\\zeta > 0$ دقیقاً در $r = 1$ از $90^\\circ$ عبور می‌کند.',
    bodyEn:
      'At $r = 1$, inertia $-m\\omega_n^2 U$ and stiffness $+kU$ cancel identically. Viscous damping supplies a quadrature force $c\\omega U$ that balances $F_0$ directly, capping the amplitude at $U = u_{\\text{st}}/(2\\zeta)$ and smoothing phase $\\phi = \\text{atan2}(2\\zeta r, 1-r^2)$ continuously through $90^\\circ$ at $r = 1$.',
    keyTakeawayFa: 'همیشه از تابع چهارربعی $\\text{atan2}(2\\zeta r,\\, 1 - r^2)$ استفاده کنید؛ تابع ساده $\\arctan$ برای $r > 1$ زاویه منفی غلط می‌دهد که باید با $+\\pi$ اصلاح شود.',
    keyTakeawayEn: 'Always compute $\\phi = \\text{atan2}(2\\zeta r,\\, 1-r^2) \\in [0, \\pi]$; plain $\\arctan$ returns negative angles for $r > 1$ unless $+180^\\circ$ is added.',
  },
  {
    id: 'c3_p3_2',
    part: 3,
    secRef: '§3.2 + App. 3',
    tier: 'supplementary',
    titleFa: 'سه ضریب پاسخ $R_d, R_v, R_a$ و نمودار لگاریتمی چهارطرفه (ضمیمه ۳ چوپرا)',
    titleEn: 'Deformation, Velocity & Acceleration Response Factors ($R_d, R_v, R_a$) & Tripartite Paper',
    bodyFa:
      'چوپرا سه ضریب بی‌بعد هماهنگ را تعریف می‌کند: ضریب تغییرمکان $R_d = U / u_{\\text{st}}$، ضریب سرعت $R_v = r R_d$ و ضریب شتاب $R_a = r^2 R_d$. جالب آنکه قله $R_d$ کمی پایین‌تر از تشدید ($r = \\sqrt{1-2\\zeta^2}$)، قله $R_v$ دقیقاً در $r = 1$ و قله $R_a$ کمی بالاتر از تشدید ($r = 1/\\sqrt{1-2\\zeta^2}$) قرار می‌گیرد. از آنجا که $\\log R_v = \\log R_d + \\log r$ و $\\log R_a = \\log R_v + \\log r$، می‌توان هر سه منحنی را به‌طور هم‌زمان روی «کاغذ لگاریتمی چهارطرفه» (ضمیمه ۳) رسم کرد — دقیقاً همان ابزاری که در فصل ۶ برای طیف پاسخ سه‌گانه زلزله به کار می‌رود.',
    bodyEn:
      'Chopra unifies steady-state displacement, velocity, and acceleration via $R_v = r R_d$ and $R_a = r^2 R_d$. Their peaks occur at $r = \\sqrt{1-2\\zeta^2}$ (for $R_d$), $r = 1$ (for $R_v$), and $r = 1/\\sqrt{1-2\\zeta^2}$ (for $R_a$), enabling simultaneous plotting on four-way logarithmic graph paper (Appendix 3).',
    keyTakeawayFa: 'در $r \\ll 1$ سیستم «سختی‌کنترل»، در $r \\approx 1$ «میرایی‌کنترل» و در $r \\gg 1$ «جرم‌کنترل» است.',
    keyTakeawayEn: 'Response is stiffness-controlled for $r \\ll 1$, damping-controlled near $r \\approx 1$, and mass-controlled for $r \\gg 1$.',
  },

  // PART 4: Vibration Generator
  {
    id: 'c3_p4_1',
    part: 4,
    secRef: '§3.3',
    tier: 'core_chopra',
    titleFa: 'مولد ارتعاش با جرم نامتعادل چرخان (Eccentric-Mass Vibration Generator)',
    titleEn: 'Eccentric-Mass Vibration Generator & Quadratic Force Scaling',
    bodyFa:
      'برای آزمایش دینامیکی تمام‌مقیاس ساختمان‌ها و پل‌ها، معمولاً دو دیسک دارای جرم‌های نامتعادل هم‌اندازه که در خلاف جهت هم با سرعت زاویه‌ای $\\omega$ می‌چرخند روی بام نصب می‌شوند. مؤلفه‌های عمودی نیروهای گریز از مرکز یکدیگر را خنثی می‌کنند و مؤلفه‌های افقی جمع شده و نیروی هارمونیک خالص $p(t) = (m_e e \\omega^2) \\sin(\\omega t)$ ایجاد می‌کنند که در آن $m_e$ کل جرم نامتعادل چرخان و $e$ فاصله خروج از مرکز آن است. تفاوت حیاتی این تحریک با بار هارمونیک با دامنه ثابت آن است که دامنه نیرو با مربع فرکانس ($\\omega^2$) رشد می‌کند؛ بنابراین دامنه جابه‌جایی از رابطه $U = (m_e e / m) \\cdot r^2 R_d$ پیروی می‌کند.',
    bodyEn:
      'Counter-rotating eccentric masses cancel vertical centrifugal components and deliver a pure horizontal harmonic force $p(t) = (m_e e \\omega^2)\\sin(\\omega t)$. Because force amplitude grows quadratically with $\\omega^2$, the steady-state displacement scales with $R_a = r^2 R_d$ rather than $R_d$.',
    keyTakeawayFa: 'در بسامدهای بسیار بالا ($r \\to \\infty$)، برعکس نیروی ثابت که $U \\to 0$ می‌شود، در مولد جرم نامتعادل دامنه به مقدار ثابت $U \\to m_e e / m$ میل می‌کند.',
    keyTakeawayEn: 'As $r \\to \\infty$, rotating unbalance approaches a finite nonzero limit $U \\to m_e e / m$ instead of zero.',
  },

  // PART 5: Experimental Identification
  {
    id: 'c3_p5_1',
    part: 5,
    secRef: '§3.4',
    tier: 'core_chopra',
    titleFa: 'استخراج فرکانس طبیعی و میرایی از آزمایش جاروب فرکانسی و روش نیم‌توان',
    titleEn: 'Identifying $\\omega_n$ and $\\zeta$ from Harmonic Sweeps & Half-Power Bandwidth',
    bodyFa:
      'در آزمایش ارتعاش اجباری، بسامد مولد به‌آرامی در بازه‌ای پیرامون تشدید جاروب می‌شود و دامنه و فاز پاسخ ماندگار ثبت می‌گردد. برای سازه‌های با میرایی کم ($\\zeta \\lesssim 0.15$)، بسامد قله تشدید $\\omega_r = \\omega_n \\sqrt{1-2\\zeta^2}$ با دقت کمتر از ۲٪ برابر $\\omega_n$ است (و دقیق‌تر آن است که $\\omega_n$ را از نقطه عبور فاز از $90^\\circ$ بخوانیم!). برای تعیین میرایی بدون نیاز به دانستن سختی استاتیکی $k$، دو بسامد $\\omega_a$ و $\\omega_b$ در طرفین قله که دامنه آن‌ها برابر $U_{\\max}/\\sqrt{2} \\approx 0.707 U_{\\max}$ (نصف توان) است قرائت شده و میرایی از رابطه $\\zeta \\approx (\\omega_b - \\omega_a)/(2\\omega_n)$ برآورد می‌شود.',
    bodyEn:
      'Sweeping forcing frequency slowly around resonance yields the FRF. While $\\omega_r = \\omega_n\\sqrt{1-2\\zeta^2}$ approximates $\\omega_n$ for light damping, the exact $90^\\circ$ phase crossing pinpoints $\\omega_n$ directly. Reading the two half-power frequencies where $U = U_{\\max}/\\sqrt{2}$ yields $\\zeta \\approx (\\omega_b - \\omega_a)/(2\\omega_n)$ without needing static stiffness $k$.',
    keyTakeawayFa: 'محدودیت‌های عملی: در میرایی‌های زیاد ($\\zeta > 0.20$) تقریب خطی نیم‌توان خطای فزاینده دارد، نویز محیطی قله را پهن نشان می‌دهد (بیش‌برآورد $\\zeta$) و سرعت بالای جاروب قله را کوتاه و جابه‌جا می‌کند.',
    keyTakeawayEn: 'Practical limits: Half-power loses accuracy above $\\zeta \\approx 0.20$, ambient noise artificially broadens peaks, and fast sweeps distort resonance height.',
  },

  // PART 6: Force Transmission & Vibration Isolation
  {
    id: 'c3_p6_1',
    part: 6,
    secRef: '§3.5',
    tier: 'core_chopra',
    titleFa: 'انتقال نیرو ($T_F$)، شرط طلایی جداسازی ($r > \\sqrt{2}$) و پارادوکس میرایی',
    titleEn: 'Force Transmissibility ($T_F$), Isolation Threshold ($r > \\sqrt{2}$) & The Damping Paradox',
    bodyFa:
      'نیروی منتقل‌شده به فونداسیون مجموع برداری نیروی فنر و میراگر است: $f_T(t) = k u(t) + c\\dot{u}(t)$. از آنجا که این دو نیرو $90^\\circ$ اختلاف فاز دارند، دامنه نیروی انتقالی برابر $F_{T0} = U\\sqrt{k^2 + (c\\omega)^2}$ و ضریب انتقال نیرو برابر $T_F = F_{T0}/F_0 = \\sqrt{1+(2\\zeta r)^2}/\\sqrt{(1-r^2)^2+(2\\zeta r)^2}$ است. تمامی منحنی‌های $T_F$ برای هر مقدار میرایی $\\zeta$ دقیقاً از یک نقطه مشترک $(r = \\sqrt{2} \\approx 1.414,\\; T_F = 1)$ عبور می‌کنند! برای کاهش نیروی انتقالی به کمتر از نیروی تحریک (جداسازی واقعی) حتماً باید $r > \\sqrt{2}$ باشد. شگفت‌انگیزتر آنکه در ناحیه جداسازی ($r > \\sqrt{2}$)، افزایش میرایی نیروی انتقالی را بدتر (بیشتر) می‌کند، زیرا نیروی میراگر متناسب با سرعت ($c\\omega$) مستقیم به پایه منتقل می‌شود.',
    bodyEn:
      'Transmitted support force combines spring and damper in quadrature: $T_F = \\sqrt{1+(2\\zeta r)^2}/\\sqrt{(1-r^2)^2+(2\\zeta r)^2}$. All damping curves intersect identically at $(r = \\sqrt{2},\\, T_F = 1)$. True isolation ($T_F < 1$) strictly requires $r > \\sqrt{2}$, where higher viscous damping actually degrades isolation by bypassing stiffness through velocity-proportional force $c\\omega U$.',
    keyTakeawayFa: 'طراحی جداساز ارتعاش یک توازن مهندسی است: فنر نرم (برای $r \\gg \\sqrt{2}$) همراه با میرایی متوسط و کنترل‌شده (فقط به‌اندازه کنترل عبور ایمن از تشدید هنگام راه‌اندازی/توقف دستگاه).',
    keyTakeawayEn: 'Good isolator design pairs soft stiffness ($r \\gg \\sqrt{2}$) with moderate damping—enough to survive startup resonance without spoiling high-$r$ isolation.',
  },

  // PART 7: Base Excitation
  {
    id: 'c3_p7_1',
    part: 7,
    secRef: '§3.6',
    tier: 'core_chopra',
    titleFa: 'تحریک هارمونیک پایه: تمایز حیاتی میان جابه‌جایی مطلق، نسبی و شتاب مطلق',
    titleEn: 'Harmonic Base Motion: Absolute Displacement, Relative Drift & Absolute Acceleration',
    bodyFa:
      'هنگامی که تکیه‌گاه سازه با قانون هارمونیک $u_g(t) = u_{g0}\\sin(\\omega t)$ حرکت می‌کند، معادله حرکت بر حسب تغییرمکان نسبی $u = u^t - u_g$ به‌صورت $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t) = m\\omega^2 u_{g0}\\sin(\\omega t)$ است. در اینجا سه ضریب انتقال کاملاً متفاوت پدیدار می‌شوند: ۱) انتقال جابه‌جایی نسبی $T_{\\text{rel}} = U / u_{g0} = r^2 R_d$ که معیار تغییرشکل و تنش ستون‌هاست؛ ۲) انتقال جابه‌جایی مطلق $T_{\\text{abs}} = U^t / u_{g0} = \\sqrt{1+(2\\zeta r)^2} \\cdot R_d = T_F$ که دقیقاً با ضریب انتقال نیرو یکسان است و معیار آسایش تجهیزات حساس روی پایه جداساز است؛ ۳) انتقال شتاب مطلق $T_{\\text{acc}} = \\ddot{U}^t / \\ddot{u}_{g0} = T_F$ که در تحریک هارمونیک دقیقاً برابر $T_{\\text{abs}}$ است.',
    bodyEn:
      'Under harmonic base displacement $u_g(t) = u_{g0}\\sin(\\omega t)$, the relative EOM $m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g$ yields three distinct ratios: relative drift transmissibility $U/u_{g0} = r^2 R_d$ (governing column stresses), absolute displacement transmissibility $U^t/u_{g0} = T_F$, and absolute acceleration transmissibility $\\ddot{U}^t/\\ddot{u}_{g0} = T_F$.',
    keyTakeawayFa: 'جداسازی لرزه‌ای پایه (Base Isolation) با کاهش سختی (افزایش دوره تناوب $T_n$)، $r$ را به ناحیه $r > \\sqrt{2}$ می‌برد تا شتاب مطلق منتقل‌شده به روبنا افت کند، اما باید ظرفیت جابه‌جایی نسبی $U \\approx u_{g0}$ در تراز جداسازها تأمین شود!',
    keyTakeawayEn: 'Seismic base isolation lengthens $T_n$ into $r > \\sqrt{2}$ to cut superstructure accelerations, at the cost of concentrating relative displacement across the isolator gap.',
  },

  // PART 8: Vibration-Measuring Instruments
  {
    id: 'c3_p8_1',
    part: 8,
    secRef: '§3.7',
    tier: 'core_chopra',
    titleFa: 'فیزیک حسگرهای ارتعاش: چگونه یک جرم–فنر ساده هم شتاب‌سنج و هم لرزه‌نگار می‌شود؟',
    titleEn: 'Transducer Physics: Accelerometer ($r \\ll 1$) vs. Seismometer ($r \\gg 1$)',
    bodyFa:
      'قلب بسیاری از حسگرهای لرزه‌ای یک سیستم SDOF کوچک درون یک محفظه متصل به سازه است که تغییرمکان نسبی جرم حسگر نسبت به بدنه ($u$) را می‌خواند: $U = r^2 R_d u_{g0} = (R_d / \\omega_n^2) \\ddot{u}_{g0}$. دو رژیم طراحی متضاد از همین یک معادله متولد می‌شوند: ۱) **شتاب‌سنج (Accelerometer)**: فنر بسیار سخت و جرم بسیار کوچک انتخاب می‌شود تا $\\omega_n$ بسیار بالا باشد ($r = \\omega/\\omega_n \\ll 1$). در این صورت $R_d \\approx 1$ و لذا $u(t) \\approx -\\ddot{u}_g(t)/\\omega_n^2$؛ یعنی جابه‌جایی نسبی مستقیماً متناسب با شتاب است! با انتخاب میرایی بهینه $\\zeta \\approx 0.70$، پاسخ $R_d$ تا $r \\approx 0.6$ تقریباً کاملاً مسطح (خطای $< 2\\%$) و تاخیر فازی خطی (بدون اعوجاج موج) می‌ماند. ۲) **لرزه‌نگار جابه‌جایی (Seismometer)**: فنر بسیار نرم و جرم سنگین انتخاب می‌شود تا $\\omega_n$ بسیار پایین باشد ($r \\gg 1$). در این حالت $r^2 R_d \\approx 1$، جرم حسگر در فضا تقریباً ساکن می‌ماند و $u(t) \\approx -u_g(t)$ مستقیماً جابه‌جایی پایه را ثبت می‌کند.',
    bodyEn:
      'An internal SDOF transducer records relative motion $U = r^2 R_d u_{g0} = (R_d/\\omega_n^2)\\ddot{u}_{g0}$. Designing a stiff sensor ($r \\ll 1$, $\\zeta \\approx 0.70$) keeps $R_d \\approx 1$ flat up to $r \\approx 0.6$ with linear phase—creating an accelerometer ($u \\propto -\\ddot{u}_g$). Designing a very soft sensor ($r \\gg 1$, $\\zeta \\approx 0.65$) keeps $r^2 R_d \\approx 1$—creating a displacement seismometer ($u \\approx -u_g$).',
    keyTakeawayFa: 'انتخاب $\\zeta \\approx 0.70$ در حسگرها تصادفی نیست: در این میرایی هم دامنه $R_d$ بیشترین پهنای باند مسطح را دارد و هم شیب نمودار فاز $\\phi(r)$ تقریباً خطی است که از اعوجاج شکل موج چندفرکانسی جلوگیری می‌کند.',
    keyTakeawayEn: 'Choosing $\\zeta \\approx 0.70$ simultaneously maximizes flat amplitude bandwidth and keeps phase lag linear in frequency to preserve waveform fidelity.',
  },

  // PART 9 & 10: Viscous Energy & Equivalent Viscous Damping
  {
    id: 'c3_p9_1',
    part: 9,
    secRef: '§3.8',
    tier: 'core_chopra',
    titleFa: 'توان لحظه‌ای، انرژی تلف‌شده در یک چرخه و هندسه بیضی هیسترزیس ویسکوز',
    titleEn: 'Instantaneous Power, Cycle Energy Loss & The Viscous Hysteresis Ellipse',
    bodyFa:
      'نیروی میرایی ویسکوز $f_D = c\\dot{u}$ همواره در خلاف جهت سرعت عمل می‌کند و توان لحظه‌ای اتلاف انرژی برابر $P_d(t) = f_D \\dot{u} = c\\dot{u}^2 \\ge 0$ است (همیشه غیرمنفی و برگشت‌ناپذیر). با انتگرال‌گیری روی یک چرخه کامل ماندگار $u(t) = U\\sin(\\omega t - \\phi)$، انرژی تلف‌شده برابر $\\Delta E = E_D = \\pi c \\omega U^2$ به دست می‌آید. در صفحه $(u, f_D)$ این رابطه یک بیضی با نیم‌قطرهای $U$ و $c\\omega U$ تشکیل می‌دهد که مساحت آن دقیقاً برابر $\\pi (U)(c\\omega U) = \\pi c \\omega U^2$ است. با افزودن نیروی فنر $ku$، بیضی در صفحه $(u, f_S + f_D)$ به اندازه شیب $k$ کج می‌شود بدون آنکه مساحت آن تغییر کند!',
    bodyEn:
      'Viscous damping dissipates instantaneous power $P_d(t) = c\\dot{u}^2 \\ge 0$, integrating over one steady-state cycle to $\\Delta E = \\pi c \\omega U^2$. In the $(u, f_D)$ plane this traces an ellipse of area $\\pi (U)(c\\omega U)$; adding elastic spring force $ku$ shears the ellipse along slope $k$ while preserving its exact enclosed area.',
    keyTakeawayFa: 'انرژی تلف‌شده ویسکوز در هر چرخه با مربع دامنه ($U^2$) و به‌صورت خطی با فرکانس تحریک ($\\omega$) افزایش می‌یابد.',
    keyTakeawayEn: 'Viscous energy loss per cycle scales quadratically with amplitude ($U^2$) and linearly with forcing frequency ($\\omega$).',
  },
  {
    id: 'c3_p10_1',
    part: 10,
    secRef: '§3.9',
    tier: 'core_chopra',
    titleFa: 'میرایی ویسکوز معادل ($\\zeta_{\\text{eq}}$): پلی میان آزمایش واقعی و مدل خطی',
    titleEn: 'Equivalent Viscous Damping ($\\zeta_{\\text{eq}}$) & Its Modeling Limits',
    bodyFa:
      'سازه‌های واقعی انرژی را صرفاً از طریق اصطکاک ویسکوز تلف نمی‌کنند، بلکه ترک‌خوردگی بتن، لغزش اتصالات، جاری‌شدن فولاد و اندرکنش خاک–سازه حلقه‌های هیسترزیس غیربیضوی تولید می‌کنند. ایده جاکوبسن و چوپرا آن است که در تشدید ($\\omega = \\omega_n$)، یک میرایی ویسکوز معادل $\\zeta_{\\text{eq}}$ بیابیم که در همان دامنه $U$ دقیقاً همان مساحت انرژی $E_D$ را تلف کند: $\\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}$ که در آن $E_{So} = \\frac{1}{2}k U^2$ بیشینه انرژی کرنشی است. هشدار علمی مهم: هم‌ارزی انرژی در یک فرکانس و دامنه خاص به معنای یکسان‌بودن کامل تاریخچه زمانی یا رفتار در فرکانس‌های دیگر نیست!',
    bodyEn:
      'Real structures dissipate energy through non-elliptical mechanisms (cracking, yielding, slip). Equating real cycle loss $E_D$ to viscous loss at resonance yields $\\zeta_{\\text{eq}} = E_D / (4\\pi E_{So})$, where $E_{So} = \\frac{1}{2}kU^2$. Crucial caveat: equal cycle energy at one amplitude does not guarantee identical time histories or off-resonance behavior.',
    keyTakeawayFa: 'فرمول $\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$ اساس استانداردهای ارزیابی لرزه‌ای (نظیر ASCE 41 و طراحی جداسازهای لرزه‌ای) برای تبدیل حلقه‌های غیرخطی به میرایی مؤثر است.',
    keyTakeawayEn: '$\\zeta_{\\text{eq}} = E_D/(4\\pi E_{So})$ underpins modern seismic assessment codes (ASCE 41) and rubber/friction isolator design.',
  },

  // PART 11 & 12: Nonviscous & Coulomb Friction
  {
    id: 'c3_p11_1',
    part: 11,
    secRef: '§3.10',
    tier: 'core_chopra',
    titleFa: 'میرایی مستقل از نرخ (Rate-Independent / Structural Damping $\\eta$)',
    titleEn: 'Rate-Independent (Structural / Hysteretic) Damping',
    bodyFa:
      'آزمایش‌های چرخه‌ای روی مصالح ساختمانی نشان می‌دهد که در بازه وسیعی از فرکانس‌های سازه‌ای، انرژی تلف‌شده در هر چرخه تقریباً مستقل از فرکانس $\\omega$ است (برخلاف مدل ویسکوز که متناسب با $\\omega$ بود). برای مدل‌سازی این پدیده از ضریب اتلاف سازه‌ای $\\eta$ استفاده می‌شود به‌طوری که در هر چرخه $E_D = \\pi \\eta k U^2$ و ضریب بزرگنمایی برابر $R_d = 1/\\sqrt{(1-r^2)^2 + \\eta^2}$ می‌گردد. در تشدید ($r=1$) این مدل با میرایی ویسکوز معادل $\\zeta = \\eta/2$ هم‌ارز است، اما در $r = 0$ دارای اختلاف فاز غیرصفر $\\phi(0) = \\arctan(\\eta)$ است که نشان می‌دهد این مدل صرفاً در حوزه فرکانس (تحریک هارمونیک) دقیق است و علیت زمانی کامل ندارد.',
    bodyEn:
      'Experimental cyclic tests on structural materials reveal energy loss nearly independent of frequency $\\omega$: $E_D = \\pi \\eta k U^2$, yielding $R_d = 1/\\sqrt{(1-r^2)^2 + \\eta^2}$. Matching at resonance gives $\\eta = 2\\zeta$, though the nonzero static phase $\\arctan(\\eta)$ restricts strict validity to frequency-domain harmonic analysis.',
    keyTakeawayFa: 'در میرایی مستقل از نرخ، قله $R_d$ دقیقاً در $r = 1$ رخ می‌دهد (برخلاف میرایی ویسکوز که قله به چپ شیفت می‌کند).',
    keyTakeawayEn: 'Unlike viscous damping, rate-independent damping peaks at exact $r = 1$ rather than shifting left.',
  },
  {
    id: 'c3_p12_1',
    part: 12,
    secRef: '§3.11',
    tier: 'core_chopra',
    titleFa: 'ارتعاش هارمونیک با اصطکاک خشک کولنی: مستطیل اتلاف و بحران تشدید نامحدود!',
    titleEn: 'Harmonic Motion with Coulomb Friction: Rectangular Loop & Unbounded Resonance!',
    bodyFa:
      'در اصطکاک خشک کولنی (Coulomb Friction)، نیروی مقاوم اندازه ثابت $F_f = \\mu N$ دارد و تنها علامتش تابع جهت سرعت است: $f_D = \\mu N \\,\\text{sgn}(\\dot{u})$. انرژی تلف‌شده در یک چرخه برابر مساحت مستطیل $E_D = 4 \\mu N U$ است که به‌صورت خطی (نه مربعی!) با دامنه $U$ رشد می‌کند. پیامد فیزیکی تکان‌دهنده: کار نیروی هارمونیک در تشدید برابر $\\pi F_0 U$ است که آن هم خطی در $U$ است! پس اگر $F_0 > \\frac{4}{\\pi}\\mu N \\approx 1.273 \\mu N$ باشد، انرژی ورودی در هر چرخه همواره از انرژی اتلافی بیشتر می‌ماند و **اصطکاک کولنی به‌تنهایی نمی‌تواند دامنه تشدید را محدود کند** (پاسخ به سمت بی‌نهایت رشد می‌کند)!',
    bodyEn:
      'Dry Coulomb friction exerts constant magnitude $F_f = \\mu N$ opposing velocity: $f_D = \\mu N\\,\\text{sgn}(\\dot{u})$, tracing a rectangular loop of area $E_D = 4\\mu N U$ (linear in $U$). Because resonant input work $\\pi F_0 U$ is also linear in $U$, whenever $F_0 > (4/\\pi)\\mu N \\approx 1.273\\mu N$, Coulomb friction alone cannot bound resonant amplitude!',
    keyTakeawayFa: 'برخلاف میرایی ویسکوز که در هر تشدیدی دامنه را محدود نگه می‌دارد، در میرایی کولنی اگر $F_0 / (\\mu N) > 4/\\pi$ شود تشدید نامحدود رخ می‌دهد و اگر $F_0 / (\\mu N)$ کوچک باشد حرکت چسبندگی–لغزش (Stick-Slip) پدیدار می‌گردد.',
    keyTakeawayEn: 'Viscous damping always bounds resonance; Coulomb friction fails to bound resonance once $F_0 > (4/\\pi)\\mu N$, and exhibits stick-slip at low amplitudes.',
  },

  // PART 13 & 14: Fourier Series & Response to Periodic Force
  {
    id: 'c3_p13_1',
    part: 13,
    secRef: '§3.12',
    tier: 'core_chopra',
    titleFa: 'نمایش سری فوریه نیروهای تناوبی، تقارن زوج/فرد و پدیده گیبس',
    titleEn: 'Fourier Series Representation, Symmetry & Gibbs Phenomenon',
    bodyFa:
      'هر نیروی تناوبی $p(t)$ با دوره تناوب $T_p$ و بسامد پایه $\\omega_0 = 2\\pi/T_p$ (مانند موج مربعی، مثلثی، دندانه‌اره‌ای یا پالس ماشین‌آلات ضربه‌ای) که شرایط دیریکله را ارضا کند، به‌صورت مجموع یک جمله ثابت (میانگین) و بی‌نهایت مؤلفه هارمونیک با بسامدهای $n\\omega_0$ نوشته می‌شود: $p(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty}[a_n\\cos(n\\omega_0 t) + b_n\\sin(n\\omega_0 t)]$. تشخیص تقارن محاسبات را به‌شدت ساده می‌کند: برای تابع زوج ($p(-t)=p(t)$) همه $b_n = 0$ و برای تابع فرد ($p(-t)=-p(t)$) مقدار $a_0 = 0$ و همه $a_n = 0$ هستند. در نقاط پرش ناپیوسته (مثل لبه‌های موج مربعی)، مجموع جزئی سری فوریه همواره حدود ۹٪ از ارتفاع پرش فراجهش (Overshoot) دارد که به **پدیده گیبس (Gibbs Phenomenon)** معروف است.',
    bodyEn:
      'Any periodic force $p(t)$ of period $T_p$ and fundamental frequency $\\omega_0 = 2\\pi/T_p$ expands as $p(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty}[a_n\\cos(n\\omega_0 t)+b_n\\sin(n\\omega_0 t)]$. Even symmetry kills all $b_n$; odd symmetry kills $a_0$ and all $a_n$. At jump discontinuities (like square waves), partial sums retain a ~9% overshoot known as the Gibbs phenomenon.',
    keyTakeawayFa: 'هرچه شکل موج تناوبی هموارتر باشد (موج مثلثی با افت $1/n^2$ نسبت به موج مربعی با افت $1/n$)، سری فوریه آن بسیار سریع‌تر همگرا می‌شود.',
    keyTakeawayEn: 'Smoother waveforms converge far faster: triangular harmonics decay as $1/n^2$ versus $1/n$ for discontinuous square waves.',
  },
  {
    id: 'c3_p14_1',
    part: 14,
    secRef: '§3.13',
    tier: 'core_chopra',
    titleFa: 'پاسخ ماندگار سیستم خطی به نیروی تناوبی و خطر تشدید هارمونیک‌های بالاتر',
    titleEn: 'Periodic Steady-State Response via Superposition & Higher-Harmonic Resonance',
    bodyFa:
      'در یک سیستم خطی (و **فقط** در سیستم خطی!)، اصل برهم‌نهی اجازه می‌دهد پاسخ ماندگار به هر مؤلفه $n$-ام سری فوریه را به‌طور جداگانه با نسبت فرکانسی $r_n = n\\omega_0/\\omega_n$، ضریب بزرگنمایی $R_d(r_n, \\zeta)$ و زاویه فاز اختصاصی $\\phi_n$ محاسبه و سپس جمع کنیم. نکته مهندسی حیاتی: حتی اگر بسامد پایه تحریک $\\omega_0$ بسیار پایین‌تر از $\\omega_n$ باشد (مثلاً $r_1 = 1/3$)، هارمونیک سوم ($n=3$) دقیقاً به $r_3 = 3 r_1 = 1$ می‌رسد و می‌تواند سازه را وارد **تشدید شدید با شکل سینوسی خالص در بسامد $3\\omega_0$** کند! علاوه‌برآن، سازه مانند یک «فیلتر پایین‌گذر مکانیکی» عمل کرده و هارمونیک‌های بسیار بالا ($r_n \\gg 1$) را با عامل $1/r_n^2$ حذف می‌کند؛ لذا پاسخ سازه همواره بسیار نرم‌تر از نیروی ورودی است.',
    bodyEn:
      'By linear superposition, steady-state periodic response sums each harmonic independently with its own frequency ratio $r_n = n\\omega_0/\\omega_n$, gain $R_d(r_n, \\zeta)$, and phase $\\phi_n$. Crucially, even when $\\omega_0 = \\omega_n/3$ ($r_1 = 1/3$), the 3rd harmonic hits exact resonance ($r_3 = 1$) and dominates the motion! Meanwhile, high harmonics ($r_n \\gg 1$) are attenuated as $1/r_n^2$, so displacement is always smoother than the driving force. This method is strictly invalid for nonlinear yielding systems.',
    keyTakeawayFa: 'در طراحی سازه‌های صنعتی، باید بررسی تشدید نه فقط برای بسامد پایه $\\omega_0$، بلکه برای هارمونیک‌های قابل‌توجه $2\\omega_0, 3\\omega_0, \\dots$ نیز انجام شود.',
    keyTakeawayEn: 'Always check resonance not only at the fundamental frequency $\\omega_0$, but also at energetic higher harmonics $2\\omega_0, 3\\omega_0, \\dots$.',
  },
];

export const CH03_DERIVATIONS: readonly Ch03Derivation[] = [
  {
    id: 'drv_ch03_undamped',
    part: 2,
    secRef: '§3.1',
    tier: 'core_chopra',
    titleFa: 'استخراج ۱ — حل دقیق معادله حرکت هارمونیک نامیرا و حد تشدید خطی',
    titleEn: 'Derivation 1 — Undamped Harmonic EOM, Total Solution & Exact Resonance Limit',
    physicalConceptFa:
      'اعمال قانون دوم نیوتن روی سیستم نامیرا تحت نیروی سینوسی $F_0 \\sin(\\omega t)$ معادله دیفرانسیل خطی ناهمگن با ضرایب ثابت می‌دهد که پاسخ آن از جمع پاسخ همگن و خاص و اعمال شرایط سکون اولیه به دست می‌آید.',
    physicalConceptEn:
      'Newton’s second law under sinusoidal loading produces an inhomogeneous 2nd-order ODE whose total response sums homogeneous and particular integrals; the $r \\to 1$ resonance envelope follows from L’Hôpital’s rule.',
    assumptionsFa: [
      'سیستم خطی الاستیک ($f_S = ku$) و کاملاً بی‌میرا ($c = 0$)',
      'شروع از سکون کامل: $u(0) = 0,\\; \\dot{u}(0) = 0$',
      'نیروی هارمونیک خالص $p(t) = F_0 \\sin(\\omega t)$ با دامنه ثابت $F_0$',
    ],
    assumptionsEn: [
      'Linear elastic ($f_S = ku$) and zero damping ($c = 0$)',
      'Zero initial conditions: $u(0) = 0,\\; \\dot{u}(0) = 0$',
      'Pure sinusoidal load $p(t) = F_0 \\sin(\\omega t)$ with constant amplitude $F_0$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — معادله حرکت و تقسیم بر جرم $m$ با $\\omega_n = \\sqrt{k/m}$ و $u_{\\text{st}} = F_0/k$:',
        labelEn: 'Step 1 — Governing EOM normalized by mass $m$ with $\\omega_n^2 = k/m$:',
        tex: 'm\\ddot{u} + ku = F_0\\sin(\\omega t) \\implies \\ddot{u} + \\omega_n^2 u = \\frac{F_0}{m}\\sin(\\omega t) = \\omega_n^2 u_{\\text{st}}\\sin(\\omega t)',
      },
      {
        labelFa: 'گام ۲ — پاسخ همگن (ارتعاش آزاد) و پاسخ خاص برای $\\omega \\neq \\omega_n$ با $r = \\omega/\\omega_n$:',
        labelEn: 'Step 2 — Homogeneous and particular solutions for $r = \\omega/\\omega_n \\neq 1$:',
        tex: 'u_c(t) = A\\cos(\\omega_n t) + B\\sin(\\omega_n t), \\qquad u_p(t) = \\frac{u_{\\text{st}}}{1 - r^2}\\sin(\\omega t)',
      },
      {
        labelFa: 'گام ۳ — اعمال شرایط اولیه $u(0) = 0$ و $\\dot{u}(0) = 0$ جهت تعیین $A$ و $B$:',
        labelEn: 'Step 3 — Enforce rest initial conditions $u(0)=0, \\dot{u}(0)=0$:',
        tex: 'u(0)=A=0, \\qquad \\dot{u}(0) = \\omega_n B + \\frac{\\omega u_{\\text{st}}}{1-r^2} = 0 \\implies B = -\\frac{r\\,u_{\\text{st}}}{1-r^2}',
      },
      {
        labelFa: 'گام ۴ — پاسخ کل برای $r \\neq 1$ و گرفتن حد لوپیتال در تشدید دقیق $r \\to 1$:',
        labelEn: 'Step 4 — Total solution ($r \\neq 1$) and L’Hôpital limit as $r \\to 1$:',
        tex: 'u(t) = \\frac{u_{\\text{st}}}{1-r^2}\\bigl(\\sin\\omega t - r\\sin\\omega_n t\\bigr) \\;\\xrightarrow{\\;r \\to 1\\;}\\; \\lim_{r\\to 1}\\frac{\\frac{d}{dr}(\\sin r\\omega_n t - r\\sin\\omega_n t)}{\\frac{d}{dr}(1-r^2)} u_{\\text{st}}',
      },
    ],
    finalResultTex:
      'u(t)\\big|_{r=1,\\,\\zeta=0} = \\frac{u_{\\text{st}}}{2}\\bigl(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t\\bigr), \\qquad R_d(r,\\,0) = \\frac{1}{|1 - r^2|}',
    parameters: [
      { symbolTex: 'r', meaningFa: 'نسبت فرکانسی تحریک به طبیعی ($\\omega/\\omega_n$)', meaningEn: 'Frequency ratio ($\\omega/\\omega_n$)', unit: '-' },
      { symbolTex: 'u_{\\text{st}}', meaningFa: 'تغییرمکان استاتیکی مرجع ($F_0/k$)', meaningEn: 'Static deflection ($F_0/k$)', unit: 'm' },
      { symbolTex: 'R_d', meaningFa: 'ضریب بزرگنمایی دینامیکی جابه‌جایی', meaningEn: 'Dynamic Magnification Factor (DMF)', unit: '-' },
    ],
    limitationsFa: 'رشد خطی بی‌نهایت در $r=1$ صرفاً در مدل ایده‌آل نامیرا و خطی برقرار است؛ در سازه واقعی میرایی و تسلیم مصالح دامنه را محدود یا تخریب می‌کنند.',
    limitationsEn: 'Unbounded linear growth at $r=1$ holds only for ideal undamped linear models; real structures experience damping and yielding.',
  },
  {
    id: 'drv_ch03_damped',
    part: 3,
    secRef: '§3.2',
    tier: 'core_chopra',
    titleFa: 'استخراج ۲ — پاسخ ماندگار سیستم با میرایی ویسکوز، ضریب بزرگنمایی و فاز دقیق $\\text{atan2}$',
    titleEn: 'Derivation 2 — Viscously Damped Steady-State Amplitude & Four-Quadrant Phase',
    physicalConceptFa:
      'با افزودن میراگر ویسکوز، پاسخ خاص شامل هر دو جمله کسینوس و سینوس است؛ ترکیب برداری آن‌ها دامنه کراندار $U$ و تأخیر فازی پیوسته $\\phi \\in [0,\\pi]$ را تولید می‌کند.',
    physicalConceptEn:
      'Viscous damping couples sine and cosine particular terms; combining them yields a bounded steady-state amplitude $U$ and continuous phase lag $\\phi \\in [0, \\pi]$.',
    assumptionsFa: [
      'میرایی ویسکوز خطی $f_D = c\\dot{u}$ با نسبت میرایی $\\zeta = c/(2m\\omega_n)$',
      'پاسخ گذرا $u_c(t) = e^{-\\zeta\\omega_n t}(A\\cos\\omega_D t + B\\sin\\omega_D t)$ در زمان کافی محو شده است',
    ],
    assumptionsEn: [
      'Linear viscous damping $f_D = c\\dot{u}$ with ratio $\\zeta = c/(2m\\omega_n)$',
      'Transient term $u_c(t) = e^{-\\zeta\\omega_n t}(A\\cos\\omega_D t + B\\sin\\omega_D t)$ has decayed',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — معادله حرکت استاندارد با پارامترهای $\\zeta$ و $\\omega_n$:',
        labelEn: 'Step 1 — Standard normalized damped harmonic EOM:',
        tex: 'm\\ddot{u} + c\\dot{u} + ku = F_0\\sin(\\omega t) \\implies \\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = \\omega_n^2 u_{\\text{st}}\\sin(\\omega t)',
      },
      {
        labelFa: 'گام ۲ — فرض پاسخ ماندگار $u_p(t) = C\\cos(\\omega t) + D\\sin(\\omega t)$ و جایگذاری در معادله:',
        labelEn: 'Step 2 — Substitute trial solution $u_p(t) = C\\cos(\\omega t) + D\\sin(\\omega t)$:',
        tex: '\\begin{cases} (1 - r^2) C + (2\\zeta r) D = 0 \\\\ -(2\\zeta r) C + (1 - r^2) D = u_{\\text{st}} \\end{cases} \\implies C = \\frac{-2\\zeta r\\,u_{\\text{st}}}{(1-r^2)^2+(2\\zeta r)^2}, \\quad D = \\frac{(1-r^2)\\,u_{\\text{st}}}{(1-r^2)^2+(2\\zeta r)^2}',
      },
      {
        labelFa: 'گام ۳ — تبدیل به فرم دامنه و فاز $u_p(t) = U\\sin(\\omega t - \\phi) = U(\\sin\\omega t\\cos\\phi - \\cos\\omega t\\sin\\phi)$:',
        labelEn: 'Step 3 — Convert to amplitude–phase form $u_p(t) = U\\sin(\\omega t - \\phi)$:',
        tex: 'U = \\sqrt{C^2 + D^2} = \\frac{F_0 / k}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}, \\qquad \\sin\\phi = \\frac{-C}{U} = \\frac{2\\zeta r}{\\sqrt{\\cdots}} \\ge 0, \\quad \\cos\\phi = \\frac{D}{U} = \\frac{1-r^2}{\\sqrt{\\cdots}}',
      },
    ],
    finalResultTex:
      'R_d = \\frac{U}{F_0/k} = \\frac{1}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}, \\qquad \\phi = \\operatorname{atan2}(2\\zeta r,\\; 1 - r^2) \\in [0, \\pi]',
    parameters: [
      { symbolTex: '\\zeta', meaningFa: 'نسبت میرایی ویسکوز ($c / c_{\\text{cr}}$)', meaningEn: 'Viscous damping ratio ($c/c_{\\text{cr}}$)', unit: '-' },
      { symbolTex: 'U', meaningFa: 'دامنه جابه‌جایی پاسخ ماندگار', meaningEn: 'Steady-state displacement amplitude', unit: 'm' },
      { symbolTex: '\\phi', meaningFa: 'زاویه اختلاف فاز (تأخیر پاسخ نسبت به نیرو)', meaningEn: 'Phase lag of displacement behind force', unit: 'rad / deg' },
    ],
    limitationsFa: 'در صورت استفاده از تابع تک‌آرگومانی $\\tan^{-1}[2\\zeta r/(1-r^2)]$، برای $r > 1$ مقدار خروجی در ربع چهارم (منفی) خواهد بود و الزاماً باید $+\\pi$ ($+180^\\circ$) به آن اضافه شود.',
    limitationsEn: 'Single-argument $\\tan^{-1}[2\\zeta r/(1-r^2)]$ yields negative angles for $r > 1$; always use $\\operatorname{atan2}(2\\zeta r, 1-r^2)$ to keep $\\phi \\in [0, \\pi]$.',
  },
  {
    id: 'drv_ch03_unbalance',
    part: 4,
    secRef: '§3.3',
    tier: 'core_chopra',
    titleFa: 'استخراج ۳ — نیروی گریز از مرکز مولد ارتعاش و پاسخ جرم نامتعادل چرخان',
    titleEn: 'Derivation 3 — Rotating Eccentric-Mass Vibration Generator Response',
    physicalConceptFa:
      'شتاب مرکزگرای جرم نامتعادل چرخان $a_n = e\\omega^2$ نیروی گریز از مرکز افقی $F_0 = m_e e\\omega^2$ تولید می‌کند که جرم کل سیستم $m$ (شامل بدنه و جرم چرخان) را تحریک می‌نماید.',
    physicalConceptEn:
      'Centripetal acceleration $e\\omega^2$ of rotating mass $m_e$ creates horizontal force $F_0 = m_e e\\omega^2$ driving the total system mass $m$.',
    assumptionsFa: [
      'جرم کل سیستم $m$ شامل جرم نامتعادل $m_e$ است و حرکت افقی یک‌بعدی $u(t)$ دارد',
      'دو جرم هم‌اندازه در خلاف جهت هم می‌چرخند تا مؤلفه عمودی خنثی شود',
    ],
    assumptionsEn: [
      'Total vibrating mass $m$ includes eccentric mass $m_e$ with 1D horizontal motion $u(t)$',
      'Counter-rotating dual weights cancel vertical centrifugal forces',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — سینماتیک جرم نامتعادل $u_e(t) = u(t) + e\\sin(\\omega t)$ و معادله تعادل افقی:',
        labelEn: 'Step 1 — Kinematics of eccentric mass $u_e(t) = u(t) + e\\sin(\\omega t)$ and EOM:',
        tex: '(m - m_e)\\ddot{u} + m_e\\frac{d^2}{dt^2}\\bigl(u + e\\sin\\omega t\\bigr) + c\\dot{u} + ku = 0',
      },
      {
        labelFa: 'گام ۲ — انتقال جمله شتاب مرکزگرا به سمت راست معادله حرکت:',
        labelEn: 'Step 2 — Move centrifugal inertia term to the right-hand side:',
        tex: 'm\\ddot{u} + c\\dot{u} + ku = (m_e e\\omega^2)\\sin(\\omega t) \\implies F_0 = m_e e\\omega^2',
      },
      {
        labelFa: 'گام ۳ — جایگذاری $F_0$ در پاسخ ماندگار و بی‌بعدسازی با $k = m\\omega_n^2$:',
        labelEn: 'Step 3 — Substitute $F_0$ into damped steady-state amplitude with $k = m\\omega_n^2$:',
        tex: 'U = \\frac{m_e e\\omega^2 / k}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}} = \\left(\\frac{m_e e}{m}\\right)\\frac{r^2}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}',
      },
    ],
    finalResultTex:
      'F_0 = m_e e \\omega^2, \\qquad \\frac{m U}{m_e e} = r^2 R_d = \\frac{r^2}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}',
    parameters: [
      { symbolTex: 'm_e', meaningFa: 'مجموع جرم نامتعادل چرخان', meaningEn: 'Total rotating eccentric mass', unit: 'kg' },
      { symbolTex: 'e', meaningFa: 'فاصله خروج از مرکز تا محور دوران', meaningEn: 'Eccentricity radius', unit: 'm' },
      { symbolTex: 'm', meaningFa: 'جرم کل سیستم مرتعش (سازه + مولد)', meaningEn: 'Total vibrating mass (structure + shaker)', unit: 'kg' },
    ],
    limitationsFa: 'در سرعت‌های چرخش بسیار پایین، نیروی $m_e e\\omega^2$ بسیار کوچک است؛ بنابراین برای تحریک سازه‌های بسیار بلند با $\\omega_n$ کوچک، جرم نامتعادل سنگین‌تر یا $e$ بزرگ‌تر نیاز است.',
    limitationsEn: 'At very low speeds $m_e e\\omega^2$ becomes tiny, requiring large eccentric weights to excite tall, long-period structures.',
  },
  {
    id: 'drv_ch03_halfpower',
    part: 5,
    secRef: '§3.4',
    tier: 'core_chopra',
    titleFa: 'استخراج ۴ — بسامد قله تشدید و روش پهنای باند نیم‌توان (Half-Power Bandwidth)',
    titleEn: 'Derivation 4 — Resonance Peak Frequency & Half-Power Bandwidth Formula',
    physicalConceptFa:
      'پهنای قله منحنی پاسخ فرکانسی مستقیماً سنجه میرایی سیستم است: هرچه میرایی کمتر باشد قله تیزتر و باریک‌تر، و هرچه میرایی بیشتر باشد قله پهن‌تر و کوتاه‌تر می‌شود.',
    physicalConceptEn:
      'The sharpness of the FRF peak directly measures damping: half-power points where amplitude drops to $1/\\sqrt{2}$ of peak isolate $\\zeta$ independently of stiffness $k$.',
    assumptionsFa: [
      'میرایی زیربحرانی کم ($\\zeta < 1/\\sqrt{2}$ برای وجود قله و $\\zeta \\lesssim 0.15$ برای تقریب خطی نیم‌توان)',
      'پاسخ اندازه‌گیری‌شده کاملاً در رژیم ماندگار و خطی باشد',
    ],
    assumptionsEn: [
      'Underdamped peak existence ($\\zeta < 1/\\sqrt{2}$) and small damping ($\\zeta \\lesssim 0.15$) for the linear formula',
      'Measured data reflect true linear steady-state response',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — مشتق‌گیری از مخرج $R_d^2$ نسبت به $r^2$ برای یافتن بسامد قله تشدید جابه‌جایی:',
        labelEn: 'Step 1 — Differentiate denominator of $R_d^2$ w.r.t. $r^2$ to locate displacement peak:',
        tex: '\\frac{d}{d(r^2)}\\bigl[(1-r^2)^2 + 4\\zeta^2 r^2\\bigr] = -2(1-r^2) + 4\\zeta^2 = 0 \\implies r_r = \\sqrt{1 - 2\\zeta^2}, \\quad R_{d,\\max} = \\frac{1}{2\\zeta\\sqrt{1-\\zeta^2}}',
      },
      {
        labelFa: 'گام ۲ — تعریف نقاط نیم‌توان که در آن $R_d(r) = R_{d,\\max}/\\sqrt{2}$ (معادل $R_d^2 = R_{d,\\max}^2/2$):',
        labelEn: 'Step 2 — Set $R_d(r) = R_{d,\\max}/\\sqrt{2}$ to solve for half-power ratios $r_a, r_b$:',
        tex: '(1 - r^2)^2 + 4\\zeta^2 r^2 = 8\\zeta^2(1-\\zeta^2) \\implies r_{a,b}^2 = (1 - 2\\zeta^2) \\mp 2\\zeta\\sqrt{1-\\zeta^2}',
      },
      {
        labelFa: 'گام ۳ — بسط تیلور برای میرایی کوچک ($\\zeta \\ll 1$) جهت یافتن رابطه مهندسی نیم‌توان:',
        labelEn: 'Step 3 — Small-damping expansion ($\\zeta \\ll 1$) yielding the classic bandwidth formula:',
        tex: 'r_a \\approx 1 - \\zeta, \\quad r_b \\approx 1 + \\zeta \\implies r_b - r_a = \\frac{\\omega_b - \\omega_a}{\\omega_n} \\approx 2\\zeta',
      },
    ],
    finalResultTex:
      '\\omega_r = \\omega_n\\sqrt{1 - 2\\zeta^2}, \\qquad \\zeta \\approx \\frac{\\omega_b - \\omega_a}{2\\omega_n} = \\frac{f_b - f_a}{2 f_n}',
    parameters: [
      { symbolTex: '\\omega_r', meaningFa: 'فرکانس قله تشدید جابه‌جایی', meaningEn: 'Displacement resonance frequency', unit: 'rad/s' },
      { symbolTex: '\\omega_a,\\, \\omega_b', meaningFa: 'دو فرکانس نیم‌توان در طرفین قله ($0.707 U_{\\max}$)', meaningEn: 'Lower and upper half-power frequencies', unit: 'rad/s' },
      { symbolTex: '\\zeta', meaningFa: 'نسبت میرایی تخمین‌زده‌شده', meaningEn: 'Estimated damping ratio', unit: '-' },
    ],
    limitationsFa: 'برای $\\zeta = 0.05$ خطای تقریب نیم‌توان کمتر از ۰.۵٪ است، اما در $\\zeta = 0.25$ به بیش از ۷٪ می‌رسد و در حضور مودهای نزدیک (سیستم‌های MDOF) قله‌ها هم‌پوشانی پیدا می‌کنند.',
    limitationsEn: 'Error stays below 0.5% at $\\zeta=0.05$ but exceeds 7% at $\\zeta=0.25$; closely spaced modes in MDOF systems also bias bandwidth estimates.',
  },
  {
    id: 'drv_ch03_transmissibility',
    part: 6,
    secRef: '§3.5',
    tier: 'core_chopra',
    titleFa: 'استخراج ۵ — ضریب انتقال نیرو ($T_F$) و اثبات شرط جداسازی $r > \\sqrt{2}$',
    titleEn: 'Derivation 5 — Force Transmissibility ($T_F$) & Proof of the $r > \\sqrt{2}$ Isolation Criterion',
    physicalConceptFa:
      'نیروی وارد بر تکیه‌گاه جمع برداری نیروی کشسان فنر (هم‌فاز با $u$) و نیروی میراگر ویسکوز ($90^\\circ$ پیش‌فاز نسبت به $u$) است.',
    physicalConceptEn:
      'Support reaction sums elastic spring force (in phase with $u$) and viscous damper force ($90^\\circ$ ahead of $u$) in quadrature.',
    assumptionsFa: [
      'پاسخ ماندگار هارمونیک $u(t) = U\\sin(\\omega t - \\phi)$',
      'تکیه‌گاه صلب و جداساز خطی شامل فنر $k$ و میراگر $c$ به‌صورت موازی',
    ],
    assumptionsEn: [
      'Steady-state harmonic motion $u(t) = U\\sin(\\omega t - \\phi)$',
      'Rigid foundation supporting a parallel linear spring $k$ and viscous damper $c$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — نوشتن نیروی منتقل‌شده به تکیه‌گاه در پاسخ ماندگار:',
        labelEn: 'Step 1 — Write transmitted support force in steady state:',
        tex: 'f_T(t) = ku(t) + c\\dot{u}(t) = kU\\sin(\\omega t - \\phi) + c\\omega U\\cos(\\omega t - \\phi)',
      },
      {
        labelFa: 'گام ۲ — محاسبه دامنه برآیند برداری دو جمله عمود بر هم و تقسیم بر $F_0$:',
        labelEn: 'Step 2 — Combine orthogonal sine/cosine amplitudes and divide by $F_0$:',
        tex: 'F_{T0} = U\\sqrt{k^2 + (c\\omega)^2} = kU\\sqrt{1 + (2\\zeta r)^2} \\implies T_F = \\frac{F_{T0}}{F_0} = R_d\\sqrt{1 + (2\\zeta r)^2}',
      },
      {
        labelFa: 'گام ۳ — حل نامساوی جداسازی $T_F < 1$ برای یافتن آستانه نسبت فرکانسی:',
        labelEn: 'Step 3 — Solve isolation inequality $T_F < 1$:',
        tex: '\\frac{1 + (2\\zeta r)^2}{(1-r^2)^2 + (2\\zeta r)^2} < 1 \\iff (1 - r^2)^2 > 1 \\iff r^2(r^2 - 2) > 0 \\iff r > \\sqrt{2}',
      },
    ],
    finalResultTex:
      'T_F = \\frac{F_{T0}}{F_0} = \\frac{\\sqrt{1 + (2\\zeta r)^2}}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}, \\qquad T_F < 1 \\iff r > \\sqrt{2} \\approx 1.414',
    parameters: [
      { symbolTex: 'F_{T0}', meaningFa: 'دامنه نیروی منتقل‌شده به تکیه‌گاه', meaningEn: 'Amplitude of force transmitted to support', unit: 'N' },
      { symbolTex: 'T_F', meaningFa: 'ضریب انتقال نیرو (Force Transmissibility)', meaningEn: 'Force Transmissibility', unit: '-' },
      { symbolTex: '1 - T_F', meaningFa: 'بازده جداسازی ارتعاش (درصد کاهش نیرو)', meaningEn: 'Isolation efficiency (when $T_F < 1$)', unit: '-' },
    ],
    limitationsFa: 'در $r > \\sqrt{2}$، مشتق $\\partial T_F / \\partial \\zeta > 0$ است؛ بنابراین میرایی بیشتر انتقال نیرو را افزایش می‌دهد. این نتیجه به دلیل خطی و وابسته‌به‌سرعت بودن میراگر ویسکوز است.',
    limitationsEn: 'For $r > \\sqrt{2}$, $\\partial T_F/\\partial \\zeta > 0$, so extra viscous damping worsens isolation due to velocity-proportional force bypass.',
  },
  {
    id: 'drv_ch03_base',
    part: 7,
    secRef: '§3.6',
    tier: 'core_chopra',
    titleFa: 'استخراج ۶ — معادله تحریک هارمونیک پایه و سه ضریب انتقال ($T_{\\text{abs}}, T_{\\text{rel}}, T_{\\text{acc}}$)',
    titleEn: 'Derivation 6 — Harmonic Base Excitation & Three Distinct Transmissibilities',
    physicalConceptFa:
      'جابه‌جایی کل جرم برابر $u^t = u + u_g$ است؛ نیروهای داخلی فنر و میراگر فقط به $u$ نسبی وابسته‌اند اما نیروی اینرسی تابع شتاب کل $\\ddot{u}^t$ است.',
    physicalConceptEn:
      'Total motion $u^t = u + u_g$ couples internal elastic/damping forces (dependent on relative $u$) with total inertia $m\\ddot{u}^t$.',
    assumptionsFa: [
      'حرکت هارمونیک پایه $u_g(t) = u_{g0}\\sin(\\omega t)$ و لذا $\\ddot{u}_g(t) = -\\omega^2 u_{g0}\\sin(\\omega t)$',
      'قرارداد علامت مثبت $u^t, u, u_g$ در یک جهت افقی مشترک',
    ],
    assumptionsEn: [
      'Harmonic base motion $u_g(t) = u_{g0}\\sin(\\omega t) \\implies \\ddot{u}_g = -\\omega^2 u_{g0}\\sin(\\omega t)$',
      'Common positive sign convention for $u^t, u, u_g$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — معادله حرکت تحریک پایه بر حسب تغییرمکان نسبی $u$:',
        labelEn: 'Step 1 — Base excitation equation of motion in relative coordinate $u$:',
        tex: 'm\\ddot{u}^t + c\\dot{u} + ku = 0 \\implies m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t) = m\\omega^2 u_{g0}\\sin(\\omega t)',
      },
      {
        labelFa: 'گام ۲ — ضریب انتقال جابه‌جایی نسبی $T_{\\text{rel}} = U / u_{g0}$:',
        labelEn: 'Step 2 — Relative displacement transmissibility $T_{\\text{rel}}$:',
        tex: 'U = \\frac{m\\omega^2 u_{g0} / k}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}} \\implies T_{\\text{rel}} = \\frac{U}{u_{g0}} = \\frac{r^2}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}} = r^2 R_d',
      },
      {
        labelFa: 'گام ۳ — شتاب کل از تعادل $m\\ddot{u}^t = -(ku + c\\dot{u})$ و ضرایب انتقال مطلق:',
        labelEn: 'Step 3 — Total acceleration from $m\\ddot{u}^t = -(ku + c\\dot{u})$ yielding $T_{\\text{acc}}$ and $T_{\\text{abs}}$:',
        tex: 'm\\ddot{U}^t = U\\sqrt{k^2 + (c\\omega)^2} = kU\\sqrt{1+(2\\zeta r)^2} \\implies T_{\\text{acc}} = \\frac{\\ddot{U}^t}{\\omega^2 u_{g0}} = \\frac{U^t}{u_{g0}} = T_{\\text{abs}} = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}',
      },
    ],
    finalResultTex:
      'T_{\\text{abs}} = T_{\\text{acc}} = T_F = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}, \\qquad T_{\\text{rel}} = \\frac{r^2}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}',
    parameters: [
      { symbolTex: 'T_{\\text{abs}}', meaningFa: 'ضریب انتقال جابه‌جایی مطلق ($U^t / u_{g0}$)', meaningEn: 'Absolute displacement transmissibility', unit: '-' },
      { symbolTex: 'T_{\\text{rel}}', meaningFa: 'ضریب انتقال تغییرمکان نسبی ($U / u_{g0}$)', meaningEn: 'Relative displacement transmissibility', unit: '-' },
      { symbolTex: 'T_{\\text{acc}}', meaningFa: 'ضریب انتقال شتاب مطلق ($\\ddot{U}^t / \\ddot{u}_{g0}$)', meaningEn: 'Absolute acceleration transmissibility', unit: '-' },
    ],
    limitationsFa: 'تساوی $T_{\\text{abs}} = T_{\\text{acc}}$ ویژه تحریک هارمونیک تک‌فرکانس است؛ در زلزله واقعی با طیف پهن‌فرکانس، نسبت پیک شتاب و پیک جابه‌جایی متفاوت است.',
    limitationsEn: '$T_{\\text{abs}} = T_{\\text{acc}}$ is exact for single-frequency harmonic excitation; broadband earthquakes have distinct peak acceleration and displacement ratios.',
  },
  {
    id: 'drv_ch03_instruments',
    part: 8,
    secRef: '§3.7',
    tier: 'core_chopra',
    titleFa: 'استخراج ۷ — قانون تبدیل شتاب‌سنج (Accelerometer) و لرزه‌نگار (Seismometer)',
    titleEn: 'Derivation 7 — Accelerometer & Seismometer Dynamic Transfer Laws',
    physicalConceptFa:
      'خروجی ثبت‌شده در هر دو ابزار، جابه‌جایی نسبی جرم داخلی حسگر $u(t)$ است؛ تنها نسبت بسامد طبیعی حسگر به بسامد سیگنال ورودی ($r = \\omega/\\omega_n$) نوع کمیت اندازه‌گیری‌شده را تعیین می‌کند.',
    physicalConceptEn:
      'Both sensors measure internal relative motion $u(t)$; tuning the sensor natural frequency $\\omega_n$ far above or below signal frequency $\\omega$ selects acceleration vs. displacement measurement.',
    assumptionsFa: [
      'حسگر بسیار سبک‌تر از سازه است و بر حرکت بدنه میزبان اثر نمی‌گذارد',
      'میرایی داخلی حسگر حدود $\\zeta \\approx 0.65\\text{–}0.70$ تنظیم شده است',
    ],
    assumptionsEn: [
      'Sensor mass is negligible compared to the host structure',
      'Internal damping is tuned near $\\zeta \\approx 0.65\\text{–}0.70$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — رابطه کلی جابه‌جایی نسبی جرم حسگر با جابه‌جایی و شتاب بدنه:',
        labelEn: 'Step 1 — General relation between relative sensor deflection $U$, base displacement $u_{g0}$, and acceleration $\\ddot{u}_{g0}$:',
        tex: 'U = r^2 R_d\\, u_{g0} = \\frac{1}{\\omega_n^2}\\,R_d\\,\\ddot{u}_{g0}, \\qquad \\ddot{u}_{g0} = \\omega^2 u_{g0}',
      },
      {
        labelFa: 'گام ۲ — رژیم شتاب‌سنج ($r = \\omega/\\omega_n \\ll 1$ و $\\zeta \\approx 0.70$):',
        labelEn: 'Step 2 — Accelerometer regime ($r \\ll 1$, $\\zeta \\approx 0.70 \\implies R_d \\approx 1$):',
        tex: 'R_d \\approx 1 \\quad (0 \\le r \\le 0.6) \\implies u(t) \\approx -\\frac{1}{\\omega_n^2}\\,\\ddot{u}_g(t - t_d), \\qquad t_d = \\frac{\\phi}{\\omega} \\approx \\text{const}',
      },
      {
        labelFa: 'گام ۳ — رژیم لرزه‌نگار جابه‌جایی ($r = \\omega/\\omega_n \\gg 1$ و $\\zeta \\approx 0.65$):',
        labelEn: 'Step 3 — Displacement seismometer regime ($r \\gg 1$, $r^2 R_d \\approx 1$):',
        tex: 'r^2 R_d \\approx 1 \\quad (r \\ge 2.5) \\implies u(t) \\approx -u_g(t) \\quad (\\text{mass stays nearly stationary in space})',
      },
    ],
    finalResultTex:
      '\\text{Accelerometer: } -\\omega_n^2 u(t) \\approx \\ddot{u}_g(t) \\;(r \\ll 1), \\qquad \\text{Seismometer: } -u(t) \\approx u_g(t) \\;(r \\gg 1)',
    parameters: [
      { symbolTex: '\\omega_n', meaningFa: 'فرکانس طبیعی داخلی حسگر (زیاد در شتاب‌سنج، کم در لرزه‌نگار)', meaningEn: 'Internal natural frequency of transducer', unit: 'rad/s' },
      { symbolTex: 't_d', meaningFa: 'تأخیر زمانی خطی فاز ($\\phi / \\omega$)', meaningEn: 'Phase time delay ($\\phi/\\omega$)', unit: 's' },
    ],
    limitationsFa: 'اگر بسامد سیگنال از محدوده مسطح حسگر خارج شود (مثلاً نزدیک $r=1$)، هم خطای دامنه و هم اعوجاج فاز رخ می‌دهد و نیاز به کالیبراسیون و تصحیح طیف (Deconvolution) است.',
    limitationsEn: 'Signals outside the flat band suffer amplitude and phase distortion unless corrected via instrument deconvolution.',
  },
  {
    id: 'drv_ch03_energy',
    part: 9,
    secRef: '§3.8–3.9',
    tier: 'core_chopra',
    titleFa: 'استخراج ۸ — توان اتلافی، انرژی چرخه‌ای ویسکوز ($\\Delta E = \\pi c\\omega U^2$) و میرایی معادل $\\zeta_{\\text{eq}}$',
    titleEn: 'Derivation 8 — Viscous Damping Power, Cycle Energy $\\Delta E = \\pi c\\omega U^2$ & $\\zeta_{\\text{eq}}$',
    physicalConceptFa:
      'انتگرال نیروی میرایی روی یک چرخه کامل جابه‌جایی، مساحت حلقه هیسترزیس و کل انرژی تبدیل‌شده به گرما را به دست می‌دهد.',
    physicalConceptEn:
      'Integrating damping force over one steady-state cycle yields the exact hysteresis loop area and heat dissipated per cycle.',
    assumptionsFa: [
      'پاسخ ماندگار هارمونیک با دامنه ثابت $U$: $u(t) = U\\sin(\\omega t - \\phi)$',
      'میرایی ویسکوز خطی $f_D = c\\dot{u}$',
    ],
    assumptionsEn: [
      'Constant-amplitude steady-state harmonic response $u(t) = U\\sin(\\omega t - \\phi)$',
      'Linear viscous damping force $f_D = c\\dot{u}$',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — سرعت و توان لحظه‌ای اتلاف انرژی در میراگر ویسکوز:',
        labelEn: 'Step 1 — Velocity and instantaneous dissipated power $P_d(t)$:',
        tex: '\\dot{u}(t) = \\omega U\\cos(\\omega t - \\phi) \\implies P_d(t) = f_D\\dot{u} = c\\dot{u}^2 = c\\omega^2 U^2\\cos^2(\\omega t - \\phi)',
      },
      {
        labelFa: 'گام ۲ — انتگرال‌گیری روی یک دوره تناوب کامل $T_f = 2\\pi/\\omega$ (با میانگین $\\cos^2 = 1/2$):',
        labelEn: 'Step 2 — Integrate over one period $T_f = 2\\pi/\\omega$:',
        tex: '\\Delta E = E_D = \\int_0^{2\\pi/\\omega} c\\omega^2 U^2\\cos^2(\\omega t - \\phi)\\,dt = c\\omega^2 U^2 \\cdot \\frac{\\pi}{\\omega} = \\pi c \\omega U^2',
      },
      {
        labelFa: 'گام ۳ — معادله بیضی هیسترزیس و تعریف میرایی ویسکوز معادل در تشدید ($\\omega = \\omega_n$):',
        labelEn: 'Step 3 — Ellipse equation and equivalent viscous damping ratio at $\\omega = \\omega_n$:',
        tex: '\\left(\\frac{u}{U}\\right)^2 + \\left(\\frac{f_D}{c\\omega U}\\right)^2 = 1, \\qquad E_D = 2\\pi\\zeta_{\\text{eq}} k U^2 \\frac{\\omega}{\\omega_n} \\xrightarrow{\\omega=\\omega_n} \\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}, \\quad E_{So} = \\frac{1}{2}kU^2',
      },
    ],
    finalResultTex:
      'P_d(t) = c\\dot{u}^2, \\qquad \\Delta E = \\pi c \\omega U^2, \\qquad \\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}',
    parameters: [
      { symbolTex: 'P_d', meaningFa: 'توان لحظه‌ای اتلاف انرژی', meaningEn: 'Instantaneous damping power', unit: 'W (J/s)' },
      { symbolTex: '\\Delta E,\\, E_D', meaningFa: 'انرژی تلف‌شده در یک چرخه کامل', meaningEn: 'Energy dissipated per cycle', unit: 'J (N·m)' },
      { symbolTex: 'E_{So}', meaningFa: 'بیشینه انرژی کرنشی کشسان ($\\frac{1}{2}kU^2$)', meaningEn: 'Peak elastic strain energy', unit: 'J (N·m)' },
    ],
    limitationsFa: 'در صورت غیرخطی بودن شدید سیستم (شکل‌پذیری بالا)، فرمول خطی $\\zeta_{\\text{eq}}$ با سختی سکانت $k_{\\text{eff}}$ به‌کار می‌رود اما نباید پاسخ لحظه‌ای دو سیستم را یکسان پنداشت.',
    limitationsEn: 'For strongly nonlinear yielding systems, $\\zeta_{\\text{eq}}$ uses secant stiffness $k_{\\text{eff}}$ and matches energy per cycle rather than exact waveforms.',
  },
  {
    id: 'drv_ch03_coulomb',
    part: 12,
    secRef: '§3.10–3.11',
    tier: 'advanced',
    titleFa: 'استخراج ۹ — تعادل انرژی در اصطکاک کولنی و اثبات آستانه تشدید نامحدود $F_0 > (4/\\pi)\\mu N$',
    titleEn: 'Derivation 9 — Coulomb Friction Energy Balance & Unbounded Resonance Criterion',
    physicalConceptFa:
      'تساوی انرژی مستطیلی اتلافی در یک چرخه اصطکاک خشک با مدل ویسکوز معادل، دامنه تقریبی ماندگار و آستانه بحرانی گریز دامنه در تشدید را آشکار می‌سازد.',
    physicalConceptEn:
      'Equating rectangular Coulomb cycle energy $4\\mu N U$ to equivalent viscous energy yields the approximate steady-state amplitude and exact resonant blow-up threshold.',
    assumptionsFa: [
      'حرکت مداوم بدون توقف چسبندگی (Continuous sliding) و پاسخ تقریباً هارمونیک $u(t) \\approx U\\sin(\\omega t - \\phi)$',
      'نیروی اصطکاک خشک ثابت $F_f = \\mu N$ در خلاف جهت سرعت',
    ],
    assumptionsEn: [
      'Continuous sliding without stop-phases, approximated by $u(t) \\approx U\\sin(\\omega t - \\phi)$',
      'Constant dry friction force $F_f = \\mu N$ opposing velocity',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — انرژی تلف‌شده در یک چرخه کامل (مسافت کل $4U$) و میرایی ویسکوز معادل:',
        labelEn: 'Step 1 — Energy loss over total travel $4U$ and equivalent viscous damping:',
        tex: 'E_D = 4(\\mu N)U \\implies c_{\\text{eq}} = \\frac{E_D}{\\pi\\omega U^2} = \\frac{4\\mu N}{\\pi\\omega U} \\implies \\zeta_{\\text{eq}} = \\frac{2\\mu N}{\\pi k r U}',
      },
      {
        labelFa: 'گام ۲ — جایگذاری $\\zeta_{\\text{eq}}$ در معادله دامنه پاسخ ماندگار و حل برای $U$:',
        labelEn: 'Step 2 — Substitute $\\zeta_{\\text{eq}}$ into damped harmonic amplitude and solve for $U$:',
        tex: 'U = \\frac{u_{\\text{st}}}{\\sqrt{(1-r^2)^2 + \\left(\\frac{4\\mu N}{\\pi k U}\\right)^2}} \\implies (1-r^2)^2 U^2 = u_{\\text{st}}^2 - \\left(\\frac{4\\mu N}{\\pi k}\\right)^2',
      },
    ],
    finalResultTex:
      'U \\approx \\frac{F_0}{k}\\frac{\\sqrt{1 - \\left(\\frac{4\\mu N}{\\pi F_0}\\right)^2}}{|1 - r^2|} \\quad \\left(\\text{unbounded at } r=1 \\text{ if } F_0 > \\frac{4}{\\pi}\\mu N\\right)',
    parameters: [
      { symbolTex: '\\mu N', meaningFa: 'نیروی اصطکاک خشک کولنی', meaningEn: 'Dry Coulomb friction force', unit: 'N' },
      { symbolTex: 'c_{\\text{eq}}', meaningFa: 'ضریب میرایی ویسکوز معادل (وابسته به دامنه $U$)', meaningEn: 'Amplitude-dependent equivalent damper', unit: 'N·s/m' },
    ],
    limitationsFa: 'هنگامی که $\\mu N / F_0$ به $\\pi/4 \\approx 0.785$ نزدیک یا بزرگ‌تر از آن می‌شود، تقریب هارمونیک اعتبار خود را از دست می‌دهد و پدیده توقف‌های متناوب (Stick-Slip) تنها با انتگرال‌گیری عددی دقیق به دست می‌آید.',
    limitationsEn: 'Near or above $\\mu N/F_0 \\approx \\pi/4$, stick-slip pauses invalidate harmonic balance and require numerical time integration.',
  },
  {
    id: 'drv_ch03_fourier',
    part: 13,
    secRef: '§3.12–3.13',
    tier: 'core_chopra',
    titleFa: 'استخراج ۱۰ — ضرایب سری فوریه و پاسخ ماندگار سیستم خطی به نیروی تناوبی دلخواه',
    titleEn: 'Derivation 10 — Fourier Coefficients & Linear Periodic Superposition',
    physicalConceptFa:
      'تعامد توابع سینوس و کسینوس روی بازه $[0, T_p]$ هر ضریب فوریه را مستقل استخراج می‌کند و خطی‌بودن معادله حرکت امکان جمع‌پذیری پاسخ‌های ماندگار هارمونیک‌ها را فراهم می‌آورد.',
    physicalConceptEn:
      'Orthogonality of $\\cos(n\\omega_0 t)$ and $\\sin(n\\omega_0 t)$ over $[0, T_p]$ isolates each harmonic coefficient, and linearity superposes their steady-state responses.',
    assumptionsFa: [
      'تابع تناوبی $p(t + T_p) = p(t)$ با بسامد پایه $\\omega_0 = 2\\pi/T_p$',
      'سیستم کاملاً خطی (نامعتبر برای سازه‌های غیرخطی/تسلیم‌شونده!)',
    ],
    assumptionsEn: [
      'Periodic load $p(t + T_p) = p(t)$ with fundamental frequency $\\omega_0 = 2\\pi/T_p$',
      'Strictly linear SDOF system (superposition fails if yielding occurs)',
    ],
    steps: [
      {
        labelFa: 'گام ۱ — نمایش مثلثاتی سری فوریه و روابط انتگرالی ضرایب $a_0, a_n, b_n$:',
        labelEn: 'Step 1 — Trigonometric Fourier series and Euler–Fourier coefficient integrals:',
        tex: 'p(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty}\\bigl[a_n\\cos(n\\omega_0 t) + b_n\\sin(n\\omega_0 t)\\bigr], \\quad a_n = \\frac{2}{T_p}\\int_0^{T_p} p(t)\\cos(n\\omega_0 t)\\,dt, \\quad b_n = \\frac{2}{T_p}\\int_0^{T_p} p(t)\\sin(n\\omega_0 t)\\,dt',
      },
      {
        labelFa: 'گام ۲ — فرم دامنه–فاز برای هر هارمونیک $n$-ام:',
        labelEn: 'Step 2 — Amplitude–phase form of the $n$-th harmonic:',
        tex: 'p_n(t) = P_n\\sin(n\\omega_0 t + \\theta_n), \\qquad P_n = \\sqrt{a_n^2 + b_n^2}, \\qquad \\theta_n = \\operatorname{atan2}(a_n,\\, b_n)',
      },
      {
        labelFa: 'گام ۳ — پاسخ ماندگار به جمله ثابت و برهم‌نهی پاسخ‌های هارمونیک با $r_n = n\\omega_0/\\omega_n$:',
        labelEn: 'Step 3 — Superpose static mean deflection and all steady-state harmonic responses:',
        tex: 'u_p(t) = \\frac{a_0}{2k} + \\frac{1}{k}\\sum_{n=1}^{\\infty} R_d(r_n, \\zeta)\\Bigl[a_n\\cos(n\\omega_0 t - \\phi_n) + b_n\\sin(n\\omega_0 t - \\phi_n)\\Bigr]',
      },
    ],
    finalResultTex:
      'R_d(r_n,\\zeta) = \\frac{1}{\\sqrt{(1-r_n^2)^2 + (2\\zeta r_n)^2}}, \\qquad \\phi_n = \\operatorname{atan2}(2\\zeta r_n,\\; 1 - r_n^2), \\qquad r_n = n\\frac{\\omega_0}{\\omega_n}',
    parameters: [
      { symbolTex: '\\omega_0', meaningFa: 'فرکانس زاویه‌ای پایه تحریک تناوبی ($2\\pi/T_p$)', meaningEn: 'Fundamental circular forcing frequency', unit: 'rad/s' },
      { symbolTex: 'a_0/2', meaningFa: 'مؤلفه میانگین (استاتیکی) نیروی تناوبی', meaningEn: 'Static DC mean value of periodic force', unit: 'N' },
      { symbolTex: 'r_n', meaningFa: 'نسبت فرکانسی هارمونیک $n$-ام ($n\\omega_0/\\omega_n$)', meaningEn: '$n$-th harmonic frequency ratio', unit: '-' },
    ],
    limitationsFa: 'در سیستم‌های غیرخطی (مانند مصالح الاستوپلاستیک یا اصطکاک کولنی) اصل برهم‌نهی فرو می‌ریزد و نمی‌توان پاسخ‌های فوریه را جمع کرد؛ بلکه باید معادله را مستقیماً در حوزه زمان انتگرال‌گیری عددی نمود.',
    limitationsEn: 'For nonlinear systems (yielding steel/concrete or dry friction), superposition breaks down and direct time-stepping integration is required.',
  },
];

export const CH03_DIAGRAM_SPECS: readonly Ch03DiagramSpec[] = [
  {
    id: 'msd_harmonic_model',
    figNum: 'نگاره ۳.۱',
    part: 1,
    titleFa: 'سیستم جرم، فنر و میراگر تحت تحریک هارمونیک $p(t) = F_0\\sin(\\omega t)$ و نمودار نیرو–زمان',
    titleEn: 'Mass–Spring–Damper System Under Harmonic Force $p(t) = F_0\\sin(\\omega t)$',
    componentsFa: ['جرم متمرکز $m$', 'فنر سختی $k$ و میراگر $c$', 'نیروی ورودی $F_0\\sin(\\omega t)$', 'دامنه $F_0$ و دوره تناوب $T_f = 2\\pi/\\omega$'],
    componentsEn: ['Lumped mass $m$', 'Spring $k$ & damper $c$', 'Harmonic drive $F_0\\sin(\\omega t)$', 'Amplitude $F_0$ & period $T_f$'],
    captionFa: 'مدل فیزیکی SDOF به همراه نمودار نیروی سینوسی که دامنه $F_0$، دوره تناوب $T_f$ و فرکانس زاویه‌ای $\\omega$ را به‌طور شهودی معرفی می‌کند.',
    captionEn: 'Idealized SDOF oscillator paired with the sinusoidal forcing waveform marking $F_0$ and period $T_f$.',
    educationalGoalFa: 'ارتباط مستقیم میان مدل فیزیکی سازه و پارامترهای هندسی موج نیروی ورودی پیش از شروع معادلات.',
    educationalGoalEn: 'Link the physical SDOF model directly to amplitude, period, and frequency of the harmonic input.',
  },
  {
    id: 'input_output_phase',
    figNum: 'نگاره ۳.۲',
    part: 1,
    titleFa: 'مقایسه نیروی ورودی، پاسخ گذرا، پاسخ ماندگار و اختلاف فاز $\\phi$',
    titleEn: 'Input Force vs. Transient, Steady-State Response & Phase Lag $\\phi$',
    componentsFa: ['نیروی ورودی $p(t)/F_0$', 'پاسخ گذرا $u_c(t)$ (میراشونده)', 'پاسخ ماندگار $u_p(t)$', 'تأخیر زمانی $\\Delta t = \\phi/\\omega$'],
    componentsEn: ['Input force $p(t)/F_0$', 'Decaying transient $u_c(t)$', 'Steady-state $u_p(t)$', 'Time lag $\\Delta t = \\phi/\\omega$'],
    captionFa: 'نمایش دقیق محو شدن بخش گذرا با پوش $e^{-\\zeta\\omega_n t}$ و استقرار موج ماندگار با اختلاف فاز ثابت $\\phi$ پشت سر نیروی ورودی.',
    captionEn: 'Exact superposition showing decaying transient $u_c(t)$ and steady-state $u_p(t)$ lagging input by $\\phi/\\omega$.',
    educationalGoalFa: 'تشخیص بصری تفاوت پاسخ گذرا و ماندگار و معنای زمانی زاویه فاز $\\phi$.',
    educationalGoalEn: 'Distinguish transient decay from steady-state oscillation and visualize phase lag in time.',
  },
  {
    id: 'undamped_resonance',
    figNum: 'نگاره ۳.۳',
    part: 2,
    titleFa: 'پاسخ نامیرا در سه رژیم ($r < 1$، تشدید $r = 1$ با رشد خطی نامحدود، $r > 1$)',
    titleEn: 'Undamped Harmonic Response Across Regimes ($r=0.5$, Exact Resonance $r=1$, $r=2.0$)',
    componentsFa: ['زیرتشدید هم‌فاز ($r=0.5$)', 'تشدید نامحدود خطی ($\\pm \\frac{1}{2}\\omega_n t\\, u_{\\text{st}}$)', 'فراتشدید پادفاز ($r=2.0$)'],
    componentsEn: ['Sub-resonant in-phase ($r=0.5$)', 'Unbounded linear envelope ($r=1$)', 'Super-resonant out-of-phase ($r=2.0$)'],
    captionFa: 'در تشدید ایده‌آل نامیرا، دامنه در هر چرخه دقیقاً به اندازه $\\pi u_{\\text{st}}$ رشد می‌کند و هیچ کران بالایی در مدل خطی ندارد.',
    captionEn: 'At undamped resonance $r=1$, peaks grow by $\\pi u_{\\text{st}}$ per cycle along exact linear bounds $\\pm\\frac{1}{2}\\omega_n t\\,u_{\\text{st}}$.',
    educationalGoalFa: 'درک رفتار بحرانی تشدید نامیرا در برابر رفتار کراندار زیرتشدید و فراتشدید.',
    educationalGoalEn: 'Contrast unbounded linear growth at $r=1$ against bounded sub- and super-resonant motion.',
  },
  {
    id: 'dmf_curves',
    figNum: 'نگاره ۳.۴',
    part: 3,
    titleFa: 'منحنی ضریب بزرگنمایی دینامیکی $R_d(r, \\zeta)$ برای نسبت‌های میرایی مختلف',
    titleEn: 'Dynamic Magnification Factor $R_d(r, \\zeta)$ Family of Curves',
    componentsFa: ['منحنی نامیرا ($\\zeta = 0$)', 'منحنی‌های $\\zeta = 0.05, 0.10, 0.20, 0.40, 0.707$', 'مکان هندسی قله‌ها $r_r = \\sqrt{1-2\\zeta^2}$', 'سه ناحیه سختی، میرایی و جرم'],
    componentsEn: ['Undamped asymptote ($\\zeta=0$)', 'Damped curves ($\\zeta=0.05\\text{–}0.707$)', 'Peak locus $r_r=\\sqrt{1-2\\zeta^2}$', 'Stiffness/Damping/Mass zones'],
    captionFa: 'نمایش دقیق افت شدید قله تشدید با افزایش میرایی، شیفت تدریجی قله به چپ و از بین رفتن کامل قله برای $\\zeta \\ge 1/\\sqrt{2}$.',
    captionEn: 'Exact $R_d(r,\\zeta)$ family showing peak suppression, leftward shift $r_r=\\sqrt{1-2\\zeta^2}$, and monotonic roll-off for $\\zeta \\ge 0.707$.',
    educationalGoalFa: 'تسلط کامل بر خوانش منحنی اصلی فصل سوم و تشخیص ناحیه کنترل‌کننده پاسخ در هر $r$.',
    educationalGoalEn: 'Master reading the signature Chapter 3 curve and identifying stiffness-, damping-, and mass-controlled zones.',
  },
  {
    id: 'phase_angle_curves',
    figNum: 'نگاره ۳.۵',
    part: 3,
    titleFa: 'منحنی زاویه اختلاف فاز چهارربعی $\\phi = \\operatorname{atan2}(2\\zeta r,\\, 1-r^2)$',
    titleEn: 'Four-Quadrant Phase Angle $\\phi(r, \\zeta)$ Curves ($0^\\circ$ to $180^\\circ$)',
    componentsFa: ['گذر مشترک همه منحنی‌ها از $(r=1,\\, 90^\\circ)$', 'پله ناپیوسته نامیرا ($\\zeta=0$)', 'شیب خطی نزدیک $\\zeta \\approx 0.70$'],
    componentsEn: ['Common pivot at $(r=1,\\, 90^\\circ)$', 'Undamped step jump ($\\zeta=0$)', 'Near-linear slope at $\\zeta \\approx 0.70$'],
    captionFa: 'تمامی منحنی‌های میرایی در $r=1$ دقیقاً از $90^\\circ$ می‌گذرند؛ برای $r<1$ فاز در ربع اول و برای $r>1$ در ربع دوم ($90^\\circ$ تا $180^\\circ$) قرار دارد.',
    captionEn: 'All damping curves pivot through $(1, 90^\\circ)$, smoothly bridging in-phase ($0^\\circ$) to out-of-phase ($180^\\circ$).',
    educationalGoalFa: 'جلوگیری از خطای رایج ربع آرکتانژانت و درک علت خطی‌بودن فاز در $\\zeta \\approx 0.70$.',
    educationalGoalEn: 'Eliminate atan quadrant errors and understand linear phase design near $\\zeta \\approx 0.70$.',
  },
  {
    id: 'frf_tripartite',
    figNum: 'نگاره ۳.۶',
    part: 3,
    titleFa: 'مقایسه سه منحنی پاسخ فرکانسی $R_d$، $R_v = r R_d$ و $R_a = r^2 R_d$ (لگاریتمی)',
    titleEn: 'Tripartite Frequency Response Comparison: $R_d$, $R_v = rR_d$, and $R_a = r^2 R_d$',
    componentsFa: ['تغییرمکان $R_d$ (قله چپ ۱)', 'سرعت $R_v$ (قله دقیقاً در $r=1$)', 'شتاب $R_a$ (قله راست ۱)', 'تقارن لگاریتمی روی محور $\\log r$'],
    componentsEn: ['Displacement $R_d$', 'Velocity $R_v$ (exact peak at $r=1$)', 'Acceleration $R_a$', 'Log-frequency symmetry'],
    captionFa: 'در مقیاس لگاریتمی، $R_v$ متقارن نسبت به $r=1$ است و قله‌های $R_d$ و $R_a$ قرینه یکدیگر در دو طرف $r=1$ قرار می‌گیرند (پیش‌درآمد ضمیمه ۳ و فصل ۶).',
    captionEn: 'On logarithmic axes, $R_v$ is symmetric around $r=1$ while $R_d$ and $R_a$ mirror each other across resonance.',
    educationalGoalFa: 'ایجاد پل میان پاسخ هارمونیک فصل ۳ و طیف پاسخ سه‌گانه زلزله در فصل ۶.',
    educationalGoalEn: 'Connect harmonic response factors to the tripartite earthquake response spectrum of Chapter 6.',
  },
  {
    id: 'vibration_generator',
    figNum: 'نگاره ۳.۷',
    part: 4,
    titleFa: 'دستگاه مولد ارتعاش دوار (Counter-Rotating Eccentric Masses) و منحنی پاسخ $r^2 R_d$',
    titleEn: 'Eccentric-Mass Vibration Generator Schematic & Dimensionless Response $mU/(m_e e)$',
    componentsFa: ['دو دیسک چرخان در خلاف جهت', 'جرم‌های نامتعادل $m_e/2$ با خروج از مرکز $e$', 'خنثی‌شدن نیروی عمودی و جمع نیروی افقی $m_e e\\omega^2$', 'مجانب افقی $U \\to m_e e/m$ در $r \\to \\infty$'],
    componentsEn: ['Counter-rotating discs', 'Eccentric masses at radius $e$', 'Vertical cancel / horizontal $m_e e\\omega^2$', 'High-$r$ asymptote $m_e e/m$'],
    captionFa: 'شماتیک مولد ارتعاش نصب‌شده روی بام قاب به همراه منحنی $mU/(m_e e) = r^2 R_d$ که از صفر شروع شده و در $r \\to \\infty$ به ۱ میل می‌کند.',
    captionEn: 'Counter-rotating eccentric shaker mounted on a test frame paired with its $r^2 R_d$ frequency response curve.',
    educationalGoalFa: 'درک منبع نیروی $F_0 = m_e e\\omega^2$ و تفاوت مجانب فرکانس بالای آن با نیروی با دامنه ثابت.',
    educationalGoalEn: 'Visualize centrifugal force cancellation and the distinct high-frequency asymptote of rotating unbalance.',
  },
  {
    id: 'half_power_bandwidth',
    figNum: 'نگاره ۳.۸',
    part: 5,
    titleFa: 'منحنی آزمایشگاهی FRF و تعیین میرایی به روش پهنای باند نیم‌توان (Half-Power)',
    titleEn: 'Experimental FRF Peak & Half-Power Bandwidth Identification ($\\omega_a, \\omega_b$)',
    componentsFa: ['قله تشدید $U_{\\max}$', 'تراز نیم‌توان $U_{\\max}/\\sqrt{2} \\approx 0.707 U_{\\max}$', 'پهنای باند $\\Delta\\omega = \\omega_b - \\omega_a$', 'مقایسه قله تیز ($\\zeta=3\\%$) و پهن ($\\zeta=10\\%$)'],
    componentsEn: ['Resonant peak $U_{\\max}$', 'Half-power line $0.707 U_{\\max}$', 'Bandwidth $\\omega_b - \\omega_a$', 'Sharp vs. broad peak comparison'],
    captionFa: 'نحوه استخراج دو فرکانس $\\omega_a$ و $\\omega_b$ در ارتفاع $0.707 U_{\\max}$ برای محاسبه $\\zeta \\approx (\\omega_b - \\omega_a)/(2\\omega_n)$ بدون نیاز به دانستن $k$.',
    captionEn: 'Extracting $\\omega_a, \\omega_b$ at $0.707 U_{\\max}$ to estimate damping directly from a resonance sweep.',
    educationalGoalFa: 'آموزش عملی خوانش داده‌های آزمایش هارمونیک و ارتباط هندسی پهنای قله با نسبت میرایی.',
    educationalGoalEn: 'Train students to extract $\\omega_n$ and $\\zeta$ graphically from harmonic test data.',
  },
  {
    id: 'force_transmissibility',
    figNum: 'نگاره ۳.۹',
    part: 6,
    titleFa: 'منحنی ضریب انتقال نیرو $T_F(r, \\zeta)$: نقطه تقاطع $r=\\sqrt{2}$ و پارادوکس میرایی',
    titleEn: 'Force Transmissibility $T_F(r, \\zeta)$: Crossover at $r=\\sqrt{2}$ & Damping Trade-Off',
    componentsFa: ['ناحیه تشدید و تشدید نیرو ($T_F > 1,\\; r < \\sqrt{2}$)', 'نقطه تقاطع مشترک $(r=\\sqrt{2},\\, T_F=1)$', 'ناحیه جداسازی ارتعاش ($T_F < 1,\\; r > \\sqrt{2}$)', 'اثر معکوس میرایی در $r > \\sqrt{2}$'],
    componentsEn: ['Amplification zone ($r < \\sqrt{2}$)', 'Invariant pivot ($\\sqrt{2}, 1$)', 'Isolation zone ($r > \\sqrt{2}$)', 'Adverse damping effect for $r > \\sqrt{2}$'],
    captionFa: 'تمامی منحنی‌های میرایی در $r=\\sqrt{2}$ یکدیگر را قطع می‌کنند؛ در سمت چپ میرایی بیشتر مفید است، اما در سمت راست میرایی کمتر جداسازی بهتری می‌دهد.',
    captionEn: 'Every damping curve crosses $(\\sqrt{2}, 1)$: damping suppresses resonance on the left but increases transmitted force in the isolation band on the right.',
    educationalGoalFa: 'تثبیت شرط $r > \\sqrt{2}$ و اصلاح باور غلط «میرایی بیشتر همیشه بهتر است».',
    educationalGoalEn: 'Anchor the $r > \\sqrt{2}$ isolation threshold and dispel the myth that more damping always improves isolation.',
  },
  {
    id: 'vibration_isolation_dual',
    figNum: 'نگاره ۳.۱۰',
    part: 6,
    titleFa: 'مقایسه سیستم نصب مستقیم (صلب) در برابر سیستم مجهز به جداساز ارتعاش',
    titleEn: 'Direct Rigid Mount vs. Vibration-Isolated Machine Foundation Comparison',
    componentsFa: ['نصب مستقیم ($r \\ll 1 \\Rightarrow F_{T0} \\approx F_0$)', 'نصب روی جداساز نرم ($r = 3.0 \\Rightarrow T_F \\approx 0.14$)', 'نمودار مقایسه‌ای نیروی منتقل‌شده به دال'],
    componentsEn: ['Rigid mount ($F_{T0} \\approx F_0$)', 'Soft isolator mount ($r=3.0, T_F \\approx 0.14$)', 'Transmitted slab force comparison'],
    captionFa: 'مقایسه مهندسی مسیر انتقال نیروی یک ماشین دوار روی دال بتنی در دو حالت صلب (انتقال ۱۰۰٪ نیرو) و جداسازی‌شده با $r=3$ (کاهش ۸۶٪ نیروی پایه).',
    captionEn: 'Side-by-side comparison of direct vs. soft-isolated mounting demonstrating 86% force reduction at $r = 3$.',
    educationalGoalFa: 'نمایش کاربرد واقعی ضریب انتقال نیرو در حفاظت از دال‌ها، تجهیزات آزمایشگاهی و سازه‌ها.',
    educationalGoalEn: 'Show practical force attenuation achieved by tuning mount stiffness for $r \\gg \\sqrt{2}$.',
  },
  {
    id: 'base_excitation_system',
    figNum: 'نگاره ۳.۱۱',
    part: 7,
    titleFa: 'سیستم تحت تحریک هارمونیک پایه و مقایسه منحنی‌های $T_{\\text{abs}}$ و $T_{\\text{rel}}$',
    titleEn: 'Harmonic Base Excitation Model & Comparison of $T_{\\text{abs}}$ vs. $T_{\\text{rel}}$',
    componentsFa: ['پایه متحرک $u_g(t)$', 'جابه‌جایی نسبی ستون $u(t)$', 'جابه‌جایی مطلق سقف $u^t = u + u_g$', 'مقایسه مجانب‌ها ($T_{\\text{abs}}\\to 0$ اما $T_{\\text{rel}}\\to 1$)'],
    componentsEn: ['Moving base $u_g(t)$', 'Relative drift $u(t)$', 'Absolute roof motion $u^t$', 'Asymptotes ($T_{\\text{abs}}\\to 0$, $T_{\\text{rel}}\\to 1$)'],
    captionFa: 'در بسامدهای بالا ($r \\gg 1$)، جرم تقریباً ساکن می‌ماند ($T_{\\text{abs}} \\to 0$) ولی به همین دلیل جابه‌جایی نسبی پایه و سقف برابر خود حرکت زمین می‌شود ($T_{\\text{rel}} \\to 1$).',
    captionEn: 'At high $r$, total roof motion vanishes ($T_{\\text{abs}}\\to 0$) while relative isolator displacement approaches ground amplitude ($T_{\\text{rel}}\\to 1$).',
    educationalGoalFa: 'تفکیک کامل معنای فیزیکی جابه‌جایی مطلق و نسبی در تحریک پایه و جداسازی لرزه‌ای.',
    educationalGoalEn: 'Separate absolute acceleration/displacement reduction from relative isolator drift demand.',
  },
  {
    id: 'accelerometer_schematic',
    figNum: 'نگاره ۳.۱۲',
    part: 8,
    titleFa: 'شماتیک مهندسی شتاب‌سنج (Accelerometer) و باند مسطح $R_d \\approx 1$ در $r \\ll 1$',
    titleEn: 'Accelerometer Cutaway Schematic & Flat Bandwidth Curve ($r \\ll 1, \\zeta \\approx 0.70$)',
    componentsFa: ['محفظه متصل به سازه', 'جرم لرزه‌ای کوچک + فنر بسیار سخت ($f_n$ بالا)', 'میراگر داخلی $\\zeta \\approx 0.70$', 'باند خطی $0 \\le r \\le 0.6$ با خطای $< 2\\%$'],
    componentsEn: ['Rigid sensor housing', 'Small proof mass + stiff spring (high $f_n$)', 'Optimal damping $\\zeta \\approx 0.70$', 'Flat $R_d \\approx 1$ band ($r \\le 0.6$)'],
    captionFa: 'در شتاب‌سنج با بسامد طبیعی بسیار بالاتر از سیگنال، جابه‌جایی نسبی میکروسکوپی جرم داخلی مستقیماً شتاب مطلق بدنه را گزارش می‌دهد.',
    captionEn: 'High-frequency stiff transducer with $\\zeta \\approx 0.70$ maintains flat $R_d \\approx 1$ so relative deflection tracks base acceleration.',
    educationalGoalFa: 'توضیح دلیل انتخاب فنر سخت و میرایی ۰.۷۰ در شتاب‌نگارهای مهندسی زلزله.',
    educationalGoalEn: 'Explain why seismic accelerometers require high natural frequency and $\\zeta \\approx 0.70$.',
  },
  {
    id: 'seismometer_schematic',
    figNum: 'نگاره ۳.۱۳',
    part: 8,
    titleFa: 'شماتیک لرزه‌نگار جابه‌جایی (Seismometer) و مقایسه پاسخ فرکانسی دو ابزار',
    titleEn: 'Displacement Seismometer Schematic & Accelerometer vs. Seismometer Band Comparison',
    componentsFa: ['جرم لرزه‌ای سنگین + فنر بسیار نرم ($f_n$ پایین)', 'ساکن‌ماندن نسبی جرم در فضا ($u^t \\approx 0$)', 'باند کاری $r \\ge 2.5$ ($r^2 R_d \\approx 1$)', 'مقایسه مستقیم باند دو حسگر'],
    componentsEn: ['Heavy proof mass + soft spring (low $f_n$)', 'Inertial reference mass ($u^t \\approx 0$)', 'Flat band $r \\ge 2.5$ ($r^2 R_d \\approx 1$)', 'Direct sensor band comparison'],
    captionFa: 'لرزه‌نگار از ناحیه فراتشدید ($r \\gg 1$) استفاده می‌کند تا جرم داخلی به‌عنوان نقطه مرجع ساکن عمل کرده و حرکت زمین را مستقیماً ثبت نماید.',
    captionEn: 'Seismometers operate in the super-resonant band ($r \\gg 1$) where the proof mass remains nearly stationary to measure ground displacement.',
    educationalGoalFa: 'مقایسه عمیق سازوکار و محدودیت‌های شتاب‌سنج در برابر لرزه‌نگار.',
    educationalGoalEn: 'Contrast the operating frequency bands and physical mechanisms of seismometers vs. accelerometers.',
  },
  {
    id: 'viscous_energy_loop',
    figNum: 'نگاره ۳.۱۴',
    part: 9,
    titleFa: 'حلقه هیسترزیس ویسکوز (بیضی اتلاف انرژی) و نمودار توان لحظه‌ای $P_d(t) = c\\dot{u}^2$',
    titleEn: 'Viscous Hysteresis Ellipse ($f_S + f_D$ vs. $u$) & Instantaneous Damping Power $P_d(t)$',
    componentsFa: ['بیضی نیروی میراگر $f_D$ با مساحت $\\pi c\\omega U^2$', 'بیضی کج‌شده کل $f_S + f_D$ حول خط شیب $k$', 'انرژی کرنشی $E_{So} = \\frac{1}{2}kU^2$', 'موج غیرمنفی توان $P_d = c\\dot{u}^2$'],
    componentsEn: ['Damper ellipse (area $\\pi c\\omega U^2$)', 'Tilted total loop along slope $k$', 'Strain triangle $E_{So}$', 'Non-negative power $P_d = c\\dot{u}^2$'],
    captionFa: 'مساحت حلقه بسته نیرو–تغییرمکان دقیقاً برابر انرژی گرمایی تلف‌شده در یک چرخه است و توان اتلافی دو بار در هر چرخه (هنگام عبور از $u=0$) به قله می‌رسد.',
    captionEn: 'The enclosed loop area equals $\\Delta E = \\pi c\\omega U^2$, while instantaneous power pulses twice per cycle at peak velocity.',
    educationalGoalFa: 'پیوند هندسی مساحت حلقه هیسترزیس با توان اتلافی و تعریف میرایی معادل $\\zeta_{\\text{eq}}$.',
    educationalGoalEn: 'Connect hysteresis loop geometry to instantaneous power and equivalent viscous damping.',
  },
  {
    id: 'viscous_vs_coulomb',
    figNum: 'نگاره ۳.۱۵',
    part: 12,
    titleFa: 'مقایسه میرایی ویسکوز و اصطکاک خشک کولنی: قانون نیرو–سرعت، حلقه هیسترزیس و پاسخ زمانی',
    titleEn: 'Viscous vs. Coulomb Dry Friction: Force–Velocity Law, Hysteresis Loops & Time Response',
    componentsFa: ['خطی $f_D = c\\dot{u}$ در برابر پله‌ای $f_F = \\mu N\\,\\text{sgn}(\\dot{u})$', 'حلقه بیضوی در برابر حلقه مستطیلی/متوازی‌الاضلاع', 'مساحت ویسکوز $\\propto U^2$ در برابر کولنی $\\propto U$'],
    componentsEn: ['Linear $c\\dot{u}$ vs. step $\\mu N\\,\\text{sgn}(\\dot{u})$', 'Elliptical vs. parallelogram loop', 'Area $\\propto U^2$ vs. $\\propto U$'],
    captionFa: 'مقایسه مستقیم هندسه حلقه اتلاف و قانون نیرو–سرعت که توضیح می‌دهد چرا اصطکاک کولنی در دامنه‌های بزرگ از کنترل تشدید ناتوان می‌ماند.',
    captionEn: 'Direct visual comparison explaining why linear-in-$U$ Coulomb dissipation cannot outpace linear-in-$U$ resonant input when $F_0 > (4/\\pi)\\mu N$.',
    educationalGoalFa: 'تثبیت تفاوت بنیادین میرایی وابسته به سرعت و میرایی اصطکاکی خشک.',
    educationalGoalEn: 'Clarify the fundamental behavioral contrast between viscous and dry-friction damping.',
  },
  {
    id: 'fourier_square_wave',
    figNum: 'نگاره ۳.۱۶',
    part: 13,
    titleFa: 'تجزیه موج مربعی به سری فوریه ($N=1, 3, 9$)، طیف خطی ضرایب و پدیده گیبس',
    titleEn: 'Square Wave Fourier Approximation ($N=1, 3, 9$), Line Spectrum & Gibbs Overshoot',
    componentsFa: ['موج مربعی دقیق $\\pm P_0$', 'تقریب هارمونیک اول ($4P_0/\\pi$)', 'تقریب تا $n=3$ و $n=9$', 'فراجهش گیبس (~۹٪) و طیف خطی $|b_n| \\propto 1/n$'],
    componentsEn: ['Exact square wave $\\pm P_0$', '1st harmonic ($4P_0/\\pi$)', 'Partial sums $N=3, 9$', 'Gibbs ~9% overshoot & $1/n$ spectrum'],
    captionFa: 'نمایش همگرایی تدریجی جمع سینوسی‌های فرد به موج مربعی و نمایش هم‌زمان طیف دامنه‌های فرکانسی در کنار شکل موج زمانی.',
    captionEn: 'Progressive convergence of odd sinusoids toward a square wave alongside its discrete $1/n$ amplitude spectrum.',
    educationalGoalFa: 'ایجاد درک دوگانه حوزه زمان و حوزه فرکانس (طیف خطی فوریه).',
    educationalGoalEn: 'Build dual time-domain and frequency-domain intuition for Fourier series.',
  },
  {
    id: 'harmonic_superposition',
    figNum: 'نگاره ۳.۱۷',
    part: 14,
    titleFa: 'برهم‌نهی پاسخ SDOF به نیروی تناوبی (نمونه تشدید هارمونیک سوم در $r_1 = 1/3$)',
    titleEn: 'Periodic SDOF Superposition Highlighting 3rd-Harmonic Resonance ($r_1 = 1/3$)',
    componentsFa: ['موج مربعی ورودی با $r_1 = 1/3$', 'پاسخ مجزای هارمونیک اول ($r_1=0.33$)', 'تشدید هارمونیک سوم ($r_3=1.00$)', 'پاسخ کل جمع‌شده $u(t) = \\sum u_n(t)$'],
    componentsEn: ['Square wave at $r_1 = 1/3$', '1st harmonic response ($r_1=0.33$)', 'Resonant 3rd harmonic ($r_3=1.00$)', 'Superposed total response $u(t)$'],
    captionFa: 'با وجود آنکه بسامد پایه یک‌سوم بسامد طبیعی است، هارمونیک سوم ($n=3$) دقیقاً در تشدید قرار می‌گیرد و بر شکل پاسخ نهایی سازه مسلط می‌شود!',
    captionEn: 'Even at $r_1 = 1/3$, the 3rd harmonic hits $r_3 = 1$ resonance and dominates the combined SDOF displacement.',
    educationalGoalFa: 'نشان دادن اهمیت حیاتی بررسی هارمونیک‌های بالاتر در تحریک‌های تناوبی غیرسینوسی.',
    educationalGoalEn: 'Demonstrate why non-sinusoidal periodic loads can trigger severe resonance at sub-multiples of $\\omega_n$.',
  },
];

export const CH03_ANIMATION_STORYBOARDS: readonly Ch03AnimationStoryboard[] = [
  {
    id: 'sb_ch03_01',
    number: 1,
    linkedLabIndex: 0,
    titleFa: 'تحریک هارمونیک، گذار از پاسخ گذرا به ماندگار و اختلاف فاز',
    titleEn: 'Harmonic Excitation, Transient-to-Steady Transition & Phase Lag',
    objectiveFa: 'درک شهودی نحوه انتقال انرژی سینوسی، محو شدن پاسخ گذرا و تثبیت تأخیر فازی $\\phi$.',
    objectiveEn: 'Visualize sinusoidal energy input, transient decay, and steady-state phase lag $\\phi$.',
    durationSec: 28,
    openingViewFa: 'سیستم جرم–فنر–میراگر در سکون ($u=0$) به همراه نمودار خالی زمان در کنار آن.',
    openingViewEn: 'Resting mass–spring–damper alongside live time-history plots.',
    sequenceFa: [
      'اعمال موج سینوسی $p(t) = F_0\\sin(\\omega t)$ با پیکان پویا روی جرم',
      'آغاز حرکت نامنظم اولیه (هم‌پوشانی $u_c$ با بسامد $\\omega_D$ و $u_p$ با بسامد $\\omega$)',
      'محو شدن خط‌چین گذرا $u_c(t)$ با پوش نمایی و غلبه کامل پاسخ ماندگار $u_p(t)$',
      'نشانه‌گذاری قله نیرو و قله جابه‌جایی برای نمایش فاصله زمانی $\\Delta t = \\phi/\\omega$',
    ],
    sequenceEn: [
      'Apply dynamic sinusoidal force arrow $F_0\\sin(\\omega t)$ to the mass',
      'Initial irregular motion combining transient $u_c$ ($\\omega_D$) and steady $u_p$ ($\\omega$)',
      'Transient dashed curve decays exponentially; steady-state wave dominates',
      'Highlight peak-to-peak delay $\\Delta t = \\phi/\\omega$',
    ],
    componentMotionFa: 'نوسان افقی جرم، فشردگی/کشیدگی فنر زیگزاگی و حرکت پیستون میراگر هم‌گام با معادله دقیق تحلیلی.',
    componentMotionEn: 'Horizontal mass oscillation, spring compression/extension, and damper piston motion driven by exact analytical ODE.',
    cameraFa: 'نمای ثابت مهندسی دوپنجره‌ای (سمت چپ مدل مکانیکی، سمت راست نمودار زمان).',
    cameraEn: 'Static split-screen engineering camera (mechanical rig + synchronized chart).',
    forceVizFa: 'پیکان آبی متغیر با زمان برای نیروی خارجی $p(t)$ و فلش‌های قرمز/سبز برای $f_S$ و $f_D$.',
    forceVizEn: 'Dynamic blue arrow for external $p(t)$ with color-coded spring and damper forces.',
    syncChartsFa: 'سه منحنی هم‌زمان: نیروی ورودی $p(t)/F_0$، پاسخ گذرا $u_c(t)$ و پاسخ کل $u(t)$.',
    syncChartsEn: 'Synchronized traces of input force, transient component, and total response.',
    narrationFa: 'در لحظات آغازین سازه هم به صدای طبیعی خودش گوش می‌دهد و هم به نیروی بیرونی؛ اما میرایی صدای طبیعی را خاموش می‌کند و تنها نوسان ماندگار با بسامد نیرو و تأخیر فازی $\\phi$ باقی می‌ماند.',
    narrationEn: 'Initially the structure mixes its own natural frequency with the driving force; damping erases the transient until steady-state motion locks to $\\omega$ at phase lag $\\phi$.',
    keyFramesFa: ['فریم ۰s: سکون اولیه', 'فریم ۶s: اوج تداخل گذرا', 'فریم ۱۸s: استقرار کامل ماندگار', 'فریم ۲۵s: قفل‌شدن نشانگر فاز $\\phi$'],
    keyFramesEn: ['0s: Rest state', '6s: Peak transient interference', '18s: Steady-state lock', '25s: Phase lag callout $\\phi$'],
    outcomeFa: 'دانشجو پیش از فرمول‌نویسی، ماهیت دوگانه پاسخ گذرا/ماندگار و معنای فیزیکی فاز را می‌بیند.',
    outcomeEn: 'Students grasp transient vs. steady-state physics and phase delay before algebra.',
  },
  {
    id: 'sb_ch03_02',
    number: 2,
    linkedLabIndex: 1,
    titleFa: 'تشدید در سیستم نامیرا و رشد نامحدود خطی در $r = 1$',
    titleEn: 'Undamped Resonance Sweep & Unbounded Linear Growth at $r = 1$',
    objectiveFa: 'مشاهده مستقیم جهش دامنه هنگام نزدیک‌شدن $\\omega$ به $\\omega_n$ و رشد بدون کران در $r=1, \\zeta=0$.',
    objectiveEn: 'Observe amplitude blow-up as $\\omega \\to \\omega_n$ and exact unbounded linear envelope at $r=1, \\zeta=0$.',
    durationSec: 30,
    openingViewFa: 'سیستم نامیرا ($\\zeta = 0$) در $r = 0.4$ با نوسان هم‌فاز آرام.',
    openingViewEn: 'Undamped oscillator ($\\zeta=0$) oscillating calmly in phase at $r = 0.4$.',
    sequenceFa: [
      'افزایش تدریجی $r$ از $0.4$ به $0.85$ و مشاهده رشد دامنه و زنش',
      'توقف در $r = 1.00$ و نمایش رشد خطی واقعی $\\frac{u_{\\text{st}}}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)$ بدون سقف مصنوعی',
      'عبور به $r = 1.60$ و مشاهده وارونگی فوری فاز ($180^\\circ$) و افت دامنه',
    ],
    sequenceEn: [
      'Sweep $r$ from $0.4$ to $0.85$ showing rising amplitude and beating',
      'Lock at $r = 1.00$ displaying exact linear growth without artificial clamping',
      'Move past resonance to $r = 1.60$ showing instant $180^\\circ$ phase flip',
    ],
    componentMotionFa: 'مقیاس محور عمودی نمودار در $r=1$ به‌صورت خودکار باز می‌شود تا رشد خطی واقعی و پوش خط‌چین $\\pm \\frac{1}{2}\\omega_n t\\, u_{\\text{st}}$ دیده شود.',
    componentMotionEn: 'Dynamic vertical scaling reveals true unbounded linear envelope $\\pm\\frac{1}{2}\\omega_n t\\,u_{\\text{st}}$ at $r=1$.',
    cameraFa: 'نمای دوگانه پاسخ زمانی و نقطه متحرک روی منحنی $R_d(r, 0)$.',
    cameraEn: 'Dual view of time trace and live cursor along $R_d(r,0)$.',
    forceVizFa: 'در $r=1$ نیروی ورودی همواره هم‌جهت سرعت جرم است و در هر نیم‌چرخه کار مثبت تزریق می‌کند.',
    forceVizEn: 'At $r=1$, force stays in phase with velocity, pumping positive work every half-cycle.',
    syncChartsFa: 'نمودار زمانی $u(t)/u_{\\text{st}}$ در کنار نمودار $R_d$ با خط مجانب عمودی در $r=1$.',
    syncChartsEn: 'Time history alongside $R_d(r)$ curve with vertical asymptote at $r=1$.',
    narrationFa: 'وقتی میرایی صفر است و فرکانس نیرو با فرکانس طبیعی برابر می‌شود، هر هلِ خارجی دقیقاً در جهت سرعت جرم وارد می‌شود و دامنه در هر چرخه بدون توقف بالا می‌رود.',
    narrationEn: 'With zero damping at $r=1$, every push aligns with velocity, injecting unbounded energy cycle after cycle.',
    keyFramesFa: ['فریم ۰s: $r=0.4$ هم‌فاز', 'فریم ۱۰s: $r=0.9$ زنش', 'فریم ۱۸s: $r=1.0$ رشد خطی', 'فریم ۲۶s: $r=1.6$ پادفاز'],
    keyFramesEn: ['0s: $r=0.4$ in-phase', '10s: $r=0.9$ beating', '18s: $r=1.0$ linear blow-up', '26s: $r=1.6$ out-of-phase'],
    outcomeFa: 'درک عمیق علت فیزیکی تشدید و نقش حیاتی پرهیز از $r \\approx 1$.',
    outcomeEn: 'Deep physical grasp of resonance growth and why $r \\approx 1$ is hazardous.',
  },
  {
    id: 'sb_ch03_03',
    number: 3,
    linkedLabIndex: 1,
    titleFa: 'اثر میرایی ویسکوز بر محدودکردن تشدید و شیفت قله',
    titleEn: 'Effect of Viscous Damping on Resonance Peak & Frequency Shift',
    objectiveFa: 'نشان دادن کاهش سریع قله تشدید با افزایش $\\zeta$ و ناپدید شدن قله در $\\zeta \\ge 0.707$.',
    objectiveEn: 'Show rapid peak suppression as $\\zeta$ rises and disappearance of resonance above $\\zeta = 0.707$.',
    durationSec: 24,
    openingViewFa: 'منحنی $R_d(r, \\zeta)$ در $r=1$ همراه با لغزنده تعاملی $\\zeta$.',
    openingViewEn: '$R_d(r,\\zeta)$ plot anchored near $r=1$ with interactive $\\zeta$ slider.',
    sequenceFa: [
      'افزایش $\\zeta$ از $0.02$ ($R_d=25$) به $0.05$ ($R_d=10$) و $0.20$ ($R_d=2.5$)',
      'ردیابی حرکت نقطه قله $r_r = \\sqrt{1-2\\zeta^2}$ به سمت چپ',
      'رسیدن به $\\zeta = 0.707$ و مشاهده منحنی یکنواخت بدون قله تشدید',
    ],
    sequenceEn: [
      'Raise $\\zeta$ from $0.02$ ($R_d=25$) to $0.05$ ($R_d=10$) and $0.20$ ($R_d=2.5$)',
      'Track peak marker $r_r = \\sqrt{1-2\\zeta^2}$ drifting left',
      'Reach $\\zeta = 0.707$ where resonance peak disappears completely',
    ],
    componentMotionFa: 'کاهش فوری دامنه نوسان جرم و رشد نیروی مقاوم پیستون میراگر هم‌زمان با افزایش $\\zeta$.',
    componentMotionEn: 'Mass stroke shrinks immediately while damper force grows as $\\zeta$ increases.',
    cameraFa: 'نمای بزرگ‌نمایی‌شده ناحیه تشدید ($0.5 \\le r \\le 1.5$).',
    cameraEn: 'Zoomed resonance band ($0.5 \\le r \\le 1.5$) synced with rig.',
    forceVizFa: 'پیکان میرایی در $r=1$ دقیقاً معادل و هم‌خط نیروی خارجی می‌شود.',
    forceVizEn: 'Damper force arrow balances external force directly at $r=1$.',
    syncChartsFa: 'خانواده منحنی‌های $R_d$ با منحنی فعال پررنگ و برچسب دقیق $R_{d,\\max}$.',
    syncChartsEn: 'Active $R_d(r,\\zeta)$ curve highlighted over reference family.',
    narrationFa: 'افزودن تنها ۵ درصد میرایی، تشدید بی‌نهایت را به ضریب بزرگنمایی ۱۰ محدود می‌کند؛ اما در بیرون از ناحیه تشدید، اثر میرایی بر $R_d$ بسیار ناچیز است.',
    narrationEn: 'Just 5% damping caps infinite resonance to $R_d = 10$, whereas far from resonance damping barely alters $R_d$.',
    keyFramesFa: ['$\\zeta=0.02 \\Rightarrow R_d=25$', '$\\zeta=0.05 \\Rightarrow R_d=10$', '$\\zeta=0.20 \\Rightarrow R_d=2.55$', '$\\zeta=0.707 \\Rightarrow$ بدون قله'],
    keyFramesEn: ['$\\zeta=0.02 \\Rightarrow 25$', '$\\zeta=0.05 \\Rightarrow 10$', '$\\zeta=0.20 \\Rightarrow 2.55$', '$\\zeta=0.707 \\Rightarrow$ no peak'],
    outcomeFa: 'دانشجو می‌آموزد که میرایی عمدتاً در حوالی تشدید کارآمد است.',
    outcomeEn: 'Students learn damping is decisive near resonance and minor far from it.',
  },
  {
    id: 'sb_ch03_04',
    number: 4,
    linkedLabIndex: 1,
    titleFa: 'تغییر پیوسته اختلاف فاز $\\phi$ با افزایش فرکانس تحریک',
    titleEn: 'Continuous Phase Angle Evolution $\\phi(r, \\zeta)$ Across Frequency',
    objectiveFa: 'نمایش بصری گذر فاز از $0^\\circ$ (هم‌فاز) به $90^\\circ$ (تشدید) و $180^\\circ$ (پادفاز) با $\\operatorname{atan2}$.',
    objectiveEn: 'Visualize phase transitioning from $0^\\circ$ through $90^\\circ$ at $r=1$ to $180^\\circ$ via $\\operatorname{atan2}$.',
    durationSec: 22,
    openingViewFa: 'دیاگرام فازی دو بردار چرخان (نیرو و جابه‌جایی) در کنار منحنی $\\phi(r)$.',
    openingViewEn: 'Rotating phasor diagram beside the $\\phi(r)$ curve.',
    sequenceFa: [
      'در $r = 0.2$: بردار جابه‌جایی تقریباً منطبق بر بردار نیرو ($\\phi \\approx 0^\\circ$)',
      'در $r = 1.0$: بردار جابه‌جایی دقیقاً $90^\\circ$ عقب‌تر از نیرو برای هر مقدار $\\zeta$',
      'در $r = 2.5$: بردار جابه‌جایی تقریباً در جهت مخالف نیرو ($\\phi \\to 180^\\circ$)',
    ],
    sequenceEn: [
      'At $r=0.2$: displacement aligns nearly in phase with force',
      'At $r=1.0$: exact $90^\\circ$ lag regardless of $\\zeta$',
      'At $r=2.5$: nearly $180^\\circ$ opposition to driving force',
    ],
    componentMotionFa: 'مقایسه هم‌زمان موج نیرو و موج پاسخ برای دیدن عقب‌ماندگی تدریجی قله جابه‌جایی.',
    componentMotionEn: 'Live wave overlay tracking progressive rightward lag of displacement peaks.',
    cameraFa: 'نمای هماهنگ نمودار فاز و امواج زمانی.',
    cameraEn: 'Coordinated phase plot and time-wave overlay.',
    forceVizFa: 'نشانگر زاویه $\\phi$ بین بردار نیروی $F_0$ و جابه‌جایی $U$.',
    forceVizEn: 'Arc indicator displaying angle $\\phi$ between $F_0$ and $U$.',
    syncChartsFa: 'نمودار $\\phi(r)$ از $0^\\circ$ تا $180^\\circ$ با خط مرجع افقی $90^\\circ$.',
    syncChartsEn: '$\\phi(r)$ plot from $0^\\circ$ to $180^\\circ$ with $90^\\circ$ pivot line.',
    narrationFa: 'عبور فاز از ۹۰ درجه دقیق‌ترین شاخص آزمایشگاهی تشدید است، زیرا برخلاف قله دامنه هیچ‌گاه با تغییر میرایی جابه‌جا نمی‌شود.',
    narrationEn: 'The $90^\\circ$ phase crossing is the cleanest experimental marker of $\\omega_n$ because it never shifts with damping.',
    keyFramesFa: ['$r=0.2 \\Rightarrow \\phi \\approx 2^\\circ$', '$r=1.0 \\Rightarrow \\phi = 90^\\circ$', '$r=2.5 \\Rightarrow \\phi \\approx 175^\\circ$'],
    keyFramesEn: ['$r=0.2 \\Rightarrow 2^\\circ$', '$r=1.0 \\Rightarrow 90^\\circ$', '$r=2.5 \\Rightarrow 175^\\circ$'],
    outcomeFa: 'درک شهودی ربع اول و دوم فاز و کاربرد آن در آزمایش مودال.',
    outcomeEn: 'Intuitive mastery of quadrant-accurate phase and modal testing.',
  },
  {
    id: 'sb_ch03_05',
    number: 5,
    linkedLabIndex: 2,
    titleFa: 'مولد ارتعاش با جرم نامتعادل چرخان و رشد درجه دوم نیرو ($F_0 = m_e e\\omega^2$)',
    titleEn: 'Rotating Eccentric-Mass Vibration Generator & Quadratic Force Growth',
    objectiveFa: 'نشان دادن چگونگی تولید نیروی افقی خالص توسط دو جرم خلاف‌گرد و تغییر دامنه با سرعت چرخش.',
    objectiveEn: 'Demonstrate horizontal force synthesis from counter-rotating weights and $\\omega^2$ scaling.',
    durationSec: 26,
    openingViewFa: 'قاب یک‌طبقه با دو روتور نامتعادل هم‌سرعت خلاف‌گرد روی سقف.',
    openingViewEn: 'Single-story frame topped with twin counter-rotating eccentric rotors.',
    sequenceFa: [
      'چرخاندن روتورها با سرعت پایین ($r=0.4$): نیروی $m_e e\\omega^2$ کوچک و جابه‌جایی ناچیز',
      'افزایش سرعت به $r=1.0$: قله بزرگ جابه‌جایی $U \\approx (m_e e/m)/(2\\zeta)$',
      'افزایش سرعت به $r=2.5$: نیروی گریز از مرکز عظیم می‌شود اما جابه‌جایی به حد ثابت $m_e e/m$ میل می‌کند',
    ],
    sequenceEn: [
      'Low RPM ($r=0.4$): small $m_e e\\omega^2$ and tiny response',
      'Resonance ($r=1.0$): large peak $U \\approx (m_e e/m)/(2\\zeta)$',
      'High RPM ($r=2.5$): huge force yet displacement settles toward $m_e e/m$',
    ],
    componentMotionFa: 'دوران پیوسته دو جرم قرمز در زاویه‌های $+\\omega t$ و $-\\omega t$ همراه با نوسان افقی قاب.',
    componentMotionEn: 'Twin counter-rotating eccentric masses at $\\pm\\omega t$ driving frame sway.',
    cameraFa: 'نمای روبه‌رو از قاب و مولد در کنار منحنی $r^2 R_d$.',
    cameraEn: 'Front elevation of frame + shaker alongside $r^2 R_d$ curve.',
    forceVizFa: 'نمایش دو بردار گریز از مرکز مورب و جمع افقی خالص آن‌ها (با خط‌چین خنثی‌شدن عمودی).',
    forceVizEn: 'Diagonal centrifugal vectors resolving into pure horizontal resultant.',
    syncChartsFa: 'نمودار هم‌زمان $F_0(\\omega) \\propto \\omega^2$ و منحنی بی‌بعد $mU/(m_e e) = r^2 R_d$.',
    syncChartsEn: 'Simultaneous force growth $F_0 \\propto \\omega^2$ and response factor $r^2 R_d$.',
    narrationFa: 'در ماشین‌های دوار نامتعادل، نیرو خودش با مربع سرعت رشد می‌کند؛ به همین دلیل در دورهای خیلی بالا جابه‌جایی صفر نمی‌شود بلکه به $m_e e/m$ می‌رسد.',
    narrationEn: 'Because unbalance force grows as $\\omega^2$, high-speed amplitude levels off at $m_e e/m$ instead of dropping to zero.',
    keyFramesFa: ['دور پایین: $r=0.4$', 'تشدید: $r=1.0$', 'مجانب بالا: $r=2.5$ ($r^2 R_d \\to 1$)'],
    keyFramesEn: ['Low speed $r=0.4$', 'Resonance $r=1.0$', 'High-$r$ asymptote $\\to 1$'],
    outcomeFa: 'تمایز کامل میان تحریک با دامنه ثابت و تحریک جرم نامتعادل.',
    outcomeEn: 'Distinguish constant-amplitude forcing from rotating unbalance.',
  },
  {
    id: 'sb_ch03_06',
    number: 6,
    linkedLabIndex: 2,
    titleFa: 'آزمایش شناسایی فرکانس طبیعی و میرایی به روش پهنای باند نیم‌توان',
    titleEn: 'Harmonic Sweep Test & Half-Power Bandwidth Identification',
    objectiveFa: 'آموزش گام‌به‌گام قرائت $f_n, f_a, f_b$ از نقاط آزمایشگاهی فرضی و تخمین $\\zeta$.',
    objectiveEn: 'Walk through extracting $f_n, f_a, f_b$ and estimating $\\zeta$ from hypothetical sweep data.',
    durationSec: 25,
    openingViewFa: 'منحنی FRF با نقاط ثبت‌شده آزمایشگاهی (صریحاً فرضی) و خط افقی $0.707 U_{\\max}$.',
    openingViewEn: 'Hypothetical discrete FRF sweep points with $0.707 U_{\\max}$ reference line.',
    sequenceFa: [
      'ثبت قله پاسخ $U_{\\max}$ در بسامد تشدید $f_r$',
      'رسم خط افقی تراز نیم‌توان $0.707 U_{\\max}$ و تقاطع آن در $f_a$ و $f_b$',
      'محاسبه آنی $\\zeta \\approx (f_b - f_a)/(2 f_n)$ و مقایسه با مقدار واقعی مدل برای نمایش خطای تقریب در میرایی بالا',
    ],
    sequenceEn: [
      'Locate peak $U_{\\max}$ at $f_r$',
      'Draw horizontal $0.707 U_{\\max}$ line to intersect $f_a$ and $f_b$',
      'Compute $\\zeta_{\\text{est}} = (f_b-f_a)/(2f_n)$ and compare against exact $\\zeta$',
    ],
    componentMotionFa: 'تغییر پهنای باند سایه‌دار آبی به محض تغییر میرایی مدل توسط دانشجو.',
    componentMotionEn: 'Shaded bandwidth zone widens/narrows live as student varies $\\zeta$.',
    cameraFa: 'نمای دقیق تحلیلی قله پاسخ فرکانسی.',
    cameraEn: 'Analytical close-up of FRF resonance peak.',
    forceVizFa: 'نقاط ثبت آزمایشگاهی فرضی با خطاهای نمونه‌برداری واقع‌گرایانه.',
    forceVizEn: 'Discrete hypothetical sweep markers overlaid on theoretical FRF.',
    syncChartsFa: 'جدول زنده مقایسه $\\zeta_{\\text{true}}$، $\\zeta_{\\text{half-power}}$ و درصد خطای تقریب.',
    syncChartsEn: 'Live comparison of true $\\zeta$, half-power estimate, and approximation error.',
    narrationFa: 'روش نیم‌توان بدون نیاز به دانستن جرم یا سختی سازه، تنها از شکل هندسی قله، میرایی را آشکار می‌کند — به شرط آنکه میرایی کم و اندازه‌گیری دقیق باشد.',
    narrationEn: 'Half-power bandwidth extracts damping purely from peak geometry without knowing $m$ or $k$, provided damping is light.',
    keyFramesFa: ['قرائت $U_{\\max}$', 'تراز $0.707 U_{\\max}$', 'محاسبه $\\Delta f / (2 f_n)$'],
    keyFramesEn: ['Read $U_{\\max}$', 'Mark $0.707 U_{\\max}$', 'Compute $\\Delta f/(2f_n)$'],
    outcomeFa: 'مهارت عملی شناسایی دینامیکی و شناخت محدودیت‌های روش نیم‌توان.',
    outcomeEn: 'Practical system identification literacy and awareness of bandwidth limits.',
  },
  {
    id: 'sb_ch03_07',
    number: 7,
    linkedLabIndex: 3,
    titleFa: 'انتقال نیرو و مقایسه هم‌زمان نصب مستقیم در برابر جداساز ارتعاش',
    titleEn: 'Force Transmissibility & Side-by-Side Rigid vs. Isolated Mounts',
    objectiveFa: 'اثبات دیداری کاهش چشمگیر نیروی پایه در $r > \\sqrt{2}$ و اثر معکوس میرایی در ناحیه جداسازی.',
    objectiveEn: 'Visually prove force reduction for $r > \\sqrt{2}$ and demonstrate the high-$r$ damping paradox.',
    durationSec: 28,
    openingViewFa: 'دو ماشین همسان با نیروی $F_0\\sin(\\omega t)$: سمت راست نصب مستقیم، سمت چپ روی جداساز فنر–میراگر.',
    openingViewEn: 'Two identical machines: rigid mount vs. soft spring–damper isolator.',
    sequenceFa: [
      'تنظیم $r = 1.0$: نشان دادن فاجعه تشدید که نیروی انتقالی جداساز را چند برابر نصب مستقیم می‌کند',
      'تنظیم $r = \\sqrt{2}$: برابری دقیق نیروی منتقل‌شده در هر دو سیستم برای هر میرایی',
      'تنظیم $r = 3.0$ و $\\zeta = 0.05$: افت نیروی پایه به ۱۳٪ (بازده ۸۷٪)',
      'افزایش $\\zeta$ به $0.40$ در همان $r = 3.0$: افزایش ناخواسته نیروی پایه به ۳۱٪!',
    ],
    sequenceEn: [
      'At $r=1.0$: resonance makes the mount amplify force dangerously',
      'At $r=\\sqrt{2}$: transmitted force equals $F_0$ for all $\\zeta$',
      'At $r=3.0, \\zeta=0.05$: base force drops to 13% (87% isolation)',
      'Raise $\\zeta$ to $0.40$ at $r=3.0$: base force jumps back up to 31%!',
    ],
    componentMotionFa: 'پیکان واکنش تکیه‌گاه زیر هر دو دستگاه به‌صورت زنده مقیاس می‌گیرد و لرزش دال را مقایسه می‌کند.',
    componentMotionEn: 'Support reaction arrows scale live under both mounts to compare slab force.',
    cameraFa: 'نمای دوقلو از دو سیستم در کنار منحنی $T_F(r, \\zeta)$.',
    cameraEn: 'Side-by-side twin rigs paired with $T_F(r,\\zeta)$ curve.',
    forceVizFa: 'نوار مقایسه‌ای لحظه‌ای $F_{T0}/F_0$ برای هر دو سیستم.',
    forceVizEn: 'Live comparative bar gauges for $F_{T0}/F_0$.',
    syncChartsFa: 'نمودار $T_F(r,\\zeta)$ با خط عمودی $r=\\sqrt{2}$ و ناحیه سبز جداسازی.',
    syncChartsEn: '$T_F$ plot highlighting the $r=\\sqrt{2}$ crossover and green isolation zone.',
    narrationFa: 'برای جداسازی ارتعاش باید سختی پایه را آن‌قدر کم کرد که $r > \\sqrt{2}$ شود؛ در این ناحیه میرایی زیاد مانند یک پل صلب سرعت‌محور عمل کرده و نیرو را به زمین نشت می‌دهد.',
    narrationEn: 'Effective isolation demands $r > \\sqrt{2}$; inside this band excessive viscous damping leaks velocity-proportional force straight into the foundation.',
    keyFramesFa: ['$r=1.0$: تشدید خطرناک', '$r=1.414$: نقطه تقاطع', '$r=3.0, \\zeta=0.05$: جداسازی عالی', '$r=3.0, \\zeta=0.40$: افت بازده'],
    keyFramesEn: ['$r=1.0$: Danger', '$r=1.414$: Crossover', '$r=3.0, \\zeta=0.05$: Optimal', '$r=3.0, \\zeta=0.40$: Degraded'],
    outcomeFa: 'تسلط بر طراحی مهندسی جداسازهای ارتعاشی.',
    outcomeEn: 'Mastery of vibration isolation design trade-offs.',
  },
  {
    id: 'sb_ch03_08',
    number: 8,
    linkedLabIndex: 4,
    titleFa: 'تحریک هارمونیک پایه و تفکیک حرکت پایه، جابه‌جایی نسبی و مطلق',
    titleEn: 'Harmonic Base Motion: Base $u_g$, Relative Drift $u$ & Absolute $u^t$',
    objectiveFa: 'جداسازی رنگ‌بندی‌شده سه مؤلفه حرکت در یک قاب روی میز لرزه در فرکانس‌های پایین، تشدید و بالا.',
    objectiveEn: 'Color-code $u_g$, relative drift $u$, and total roof motion $u^t$ across frequency regimes.',
    durationSec: 26,
    openingViewFa: 'ساختمان یک‌طبقه روی میز لرزه متحرک با سه نشانگر رنگی $u_g$ (نارنجی)، $u$ (آبی) و $u^t$ (سبز).',
    openingViewEn: 'Single-story frame on a moving shake table with color-coded $u_g$, $u$, and $u^t$ markers.',
    sequenceFa: [
      'فرکانس پایین ($r=0.2$): سقف همراه پایه حرکت می‌کند ($u^t \\approx u_g,\\; u \\approx 0$)',
      'تشدید ($r=1.0$): دریفت نسبی $u$ و جابه‌جایی مطلق هر دو به‌شدت بزرگ می‌شوند',
      'فرکانس بالا / جداسازی پایه ($r=3.0$): سقف در فضا تقریباً ساکن ($u^t \\approx 0$) اما ستون‌ها/جداسازها تمام حرکت $u \\approx -u_g$ را تحمل می‌کنند',
    ],
    sequenceEn: [
      'Low $r=0.2$: roof rides rigidly with ground ($u^t \\approx u_g, u \\approx 0$)',
      'Resonance $r=1.0$: both relative drift and total sway amplify sharply',
      'High $r=3.0$: roof stays nearly stationary ($u^t \\approx 0$) while $u \\approx -u_g$',
    ],
    componentMotionFa: 'حرکت افقی صفحه زمین به همراه خمش واقعی ستون‌ها بر اساس تغییرمکان نسبی $u(t)$.',
    componentMotionEn: 'Translating shake-table foundation with cubic column bending driven strictly by relative $u(t)$.',
    cameraFa: 'نمای ثابت قاب روی میز لرزه همراه با سه نمودار هم‌زمان.',
    cameraEn: 'Fixed frame elevation synced with triple time-history traces.',
    forceVizFa: 'نمایش خط مرجع ثابت اینرسی برای آشکارسازی سکون نسبی بام در $r \\gg 1$.',
    forceVizEn: 'Fixed inertial datum line proving near-stationary roof motion at high $r$.',
    syncChartsFa: 'سه موج هم‌زمان: $u_g(t)$، $u(t)$ و $u^t(t)$ به همراه خوانش زنده $T_{\\text{abs}}$ و $T_{\\text{rel}}$.',
    syncChartsEn: 'Synchronized traces of $u_g, u, u^t$ with live $T_{\\text{abs}}$ and $T_{\\text{rel}}$ readouts.',
    narrationFa: 'تنها تغییرمکان نسبی $u$ است که در ستون‌ها لنگر و برش ایجاد می‌کند، اما تجهیزات و ساکنان داخل ساختمان شتاب مطلق $\\ddot{u}^t$ را حس می‌کنند.',
    narrationEn: 'Only relative drift $u$ bends columns, whereas building occupants and sensitive equipment feel total acceleration $\\ddot{u}^t$.',
    keyFramesFa: ['$r=0.2$: حرکت صلب', '$r=1.0$: تشدید کامل', '$r=3.0$: سکون بام و تمرکز دریفت در پایه'],
    keyFramesEn: ['$r=0.2$: Rigid ride', '$r=1.0$: Full resonance', '$r=3.0$: Isolated roof'],
    outcomeFa: 'درک عمیق تفاوت $u$ و $u^t$ و منطق جداسازی لرزه‌ای پایه.',
    outcomeEn: 'Crystal-clear separation of $u$ vs. $u^t$ and base-isolation mechanics.',
  },
  {
    id: 'sb_ch03_09',
    number: 9,
    linkedLabIndex: 4,
    titleFa: 'سازوکار درونی شتاب‌سنج (Accelerometer) در برابر لرزه‌نگار (Seismometer)',
    titleEn: 'Inside an Accelerometer vs. a Displacement Seismometer',
    objectiveFa: 'مشاهده اینکه چگونه تغییر نسبت فرکانسی $r$ همان مکانیزم جرم–فنر را از شتاب‌سنج به لرزه‌نگار تبدیل می‌کند.',
    objectiveEn: 'Show how switching $r$ turns the exact same internal mass–spring sensor from accelerometer to seismometer.',
    durationSec: 24,
    openingViewFa: 'برش عرضی حسگر روی پایه متحرک با کلید تغییر حالت شتاب‌سنج ($r=0.25$) و لرزه‌نگار ($r=4.0$).',
    openingViewEn: 'Sensor cutaway on vibrating base with mode toggle between Accelerometer and Seismometer.',
    sequenceFa: [
      'حالت شتاب‌سنج ($r=0.25, \\zeta=0.70$): جرم داخلی تقریباً همراه محفظه حرکت می‌کند و اختلاف کوچک $-\\omega_n^2 u(t)$ دقیقاً منطبق بر شتاب پایه $\\ddot{u}_g(t)$ است',
      'حالت لرزه‌نگار ($r=4.0, \\zeta=0.65$): جرم داخلی در فضا ساکن می‌ماند و حرکت نسبی $-u(t)$ دقیقاً برابر جابه‌جایی پایه $u_g(t)$ است',
    ],
    sequenceEn: [
      'Accelerometer mode ($r=0.25, \\zeta=0.70$): scaled $-\\omega_n^2 u(t)$ overlays true $\\ddot{u}_g(t)$',
      'Seismometer mode ($r=4.0, \\zeta=0.65$): stationary proof mass makes $-u(t)$ overlay true $u_g(t)$',
    ],
    componentMotionFa: 'نشانگر ثبت‌کننده متصل به جرم داخلی که تغییرمکان نسبی را روی مقیاس بدنه می‌نویسد.',
    componentMotionEn: 'Internal pointer tracing relative deflection against housing scale.',
    cameraFa: 'نمای نزدیک برش حسگر + منحنی دقت اندازه‌گیری.',
    cameraEn: 'Close-up transducer cutaway + live fidelity error meter.',
    forceVizFa: 'مقایسه روی‌هم‌افتاده سیگنال واقعی و سیگنال ثبت‌شده حسگر.',
    forceVizEn: 'Overlay of true ground quantity vs. sensor output showing error %.',
    syncChartsFa: 'نمودار تطابق سیگنال واقعی با خروجی حسگر و نمایش درصد خطای دامنه.',
    syncChartsEn: 'True vs. measured signal overlay plus live amplitude error percentage.',
    narrationFa: 'شتاب‌سنج با فنر بسیار سخت شتاب را از طریق نیروی اینرسی کوچک جرم داخلی حس می‌کند، در حالی که لرزه‌نگار با فنر نرم یک نقطه سکون در فضا می‌سازد.',
    narrationEn: 'A stiff accelerometer senses inertia via tiny deflection; a soft seismometer creates a stationary inertial anchor in space.',
    keyFramesFa: ['شتاب‌سنج ($r=0.25$): خطا $<1\\%$', 'لرزه‌نگار ($r=4.0$): خطا $<2\\%$'],
    keyFramesEn: ['Accelerometer ($r=0.25$): <1% error', 'Seismometer ($r=4.0$): <2% error'],
    outcomeFa: 'توانایی انتخاب و تحلیل مشخصات دینامیکی حسگرهای لرزه‌ای.',
    outcomeEn: 'Ability to specify and evaluate seismic vibration transducers.',
  },
  {
    id: 'sb_ch03_10',
    number: 10,
    linkedLabIndex: 5,
    titleFa: 'اتلاف انرژی در میرایی ویسکوز: رسم زنده بیضی هیسترزیس و توان $P_d = c\\dot{u}^2$',
    titleEn: 'Viscous Energy Dissipation: Live Hysteresis Ellipse & Power Trace',
    objectiveFa: 'ردیابی هم‌زمان نقطه $(u(t), f_S+f_D)$ روی بیضی هیسترزیس و مشاهده بیشینه‌شدن توان در سرعت اوج.',
    objectiveEn: 'Trace $(u(t), f_S+f_D)$ around the hysteresis ellipse synced with non-negative power $P_d = c\\dot{u}^2$.',
    durationSec: 22,
    openingViewFa: 'صفحه $(u, f)$ همراه با خط سختی $ku$ و موج توان $P_d(t)$.',
    openingViewEn: 'Force–displacement plane with elastic slope $ku$ and power plot.',
    sequenceFa: [
      'در نقاط بازگشت ($u = \\pm U$): سرعت صفر، نیروی میرایی صفر و توان اتلافی صفر است',
      'در عبور از مبدأ ($u = 0$): سرعت بیشینه، عرض بیضی بیشینه و توان $P_d = c\\omega^2 U^2$ در قله است',
      'تکمیل یک چرخه کامل و سایه‌زنی مساحت $\\Delta E = \\pi c \\omega U^2$',
    ],
    sequenceEn: [
      'At turning points ($u=\\pm U$): velocity, damping force, and power vanish',
      'At zero crossing ($u=0$): velocity and damping power peak',
      'Complete cycle shades enclosed area $\\Delta E = \\pi c\\omega U^2$',
    ],
    componentMotionFa: 'نقطه متحرک روی محیط بیضی هم‌گام با پیستون میراگر و نوار انرژی تجمعی.',
    componentMotionEn: 'Moving dot tracing the ellipse in lockstep with damper piston speed.',
    cameraFa: 'نمای دوقلو: حلقه هیسترزیس و موج توان لحظه‌ای.',
    cameraEn: 'Dual view of hysteresis loop and instantaneous power waveform.',
    forceVizFa: 'تفکیک عرض عمودی بیضی به سهم فنر و سهم میراگر.',
    forceVizEn: 'Vertical decomposition between elastic slope and damper offset.',
    syncChartsFa: 'حلقه هیسترزیس + نمودار $P_d(t) = c\\dot{u}^2$ + خوانش $\\Delta E$ و $\\zeta_{\\text{eq}}$.',
    syncChartsEn: 'Hysteresis loop + $P_d(t)$ trace + live $\\Delta E$ and $\\zeta_{\\text{eq}}$.',
    narrationFa: 'در تمام طول چرخه توان میراگر هرگز منفی نمی‌شود؛ انرژی مکانیکی تنها به گرما تبدیل می‌شود و مساحت بیضی دقیقاً همان انرژی تلف‌شده در هر چرخه است.',
    narrationEn: 'Damping power never turns negative; mechanical energy flows strictly one way into heat equal to the loop area.',
    keyFramesFa: ['بازگشت ($P_d=0$)', 'عبور از مبدأ ($P_{d,\\max}$)', 'بسته‌شدن بیضی ($\\Delta E$)'],
    keyFramesEn: ['Turnaround ($P_d=0$)', 'Zero crossing ($P_{d,\\max}$)', 'Closed ellipse ($\\Delta E$)'],
    outcomeFa: 'درک عینی انرژی تلف‌شده و محاسبه $\\zeta_{\\text{eq}}$ از مساحت حلقه.',
    outcomeEn: 'Concrete intuition for cycle dissipation and $\\zeta_{\\text{eq}}$.',
  },
  {
    id: 'sb_ch03_11',
    number: 11,
    linkedLabIndex: 5,
    titleFa: 'مقایسه زنده میرایی ویسکوز در برابر اصطکاک خشک کولنی تحت تحریک یکسان',
    titleEn: 'Live Viscous vs. Coulomb Friction Comparator Under Identical Drive',
    objectiveFa: 'مشاهده تفاوت شکل حلقه (بیضی در برابر مستطیل)، پرش ناگهانی نیروی اصطکاک و رفتار تشدید.',
    objectiveEn: 'Compare elliptical vs. rectangular loops, step-force reversals, and resonant behavior.',
    durationSec: 26,
    openingViewFa: 'دو سیستم هم‌جرم و هم‌سختی تحت نیروی $F_0\\sin(\\omega t)$ یکسان؛ یکی ویسکوز و دیگری کولنی.',
    openingViewEn: 'Identical-mass/stiffness viscous and Coulomb rigs under shared $F_0\\sin(\\omega t)$.',
    sequenceFa: [
      'مقایسه نمودار زمانی $u(t)$ هر دو مدل با انتگرال‌گیری دقیق RK4',
      'نمایش هم‌زمان حلقه بیضوی ویسکوز و حلقه متوازی‌الاضلاع کولنی با لبه‌های تیز در تغییر جهت سرعت',
      'نمایش هشدار فیزیکی هنگامی که $F_0 > (4/\\pi)\\mu N$ در تشدید ($r=1$) باعث رشد بی‌کران دامنه کولنی می‌شود',
    ],
    sequenceEn: [
      'Compare RK4 time histories of viscous vs. Coulomb oscillators',
      'Overlay viscous ellipse against sharp-cornered Coulomb parallelogram',
      'Flag resonant blow-up regime whenever $F_0 > (4/\\pi)\\mu N$ at $r=1$',
    ],
    componentMotionFa: 'حرکت روان بلوک ویسکوز در برابر لغزش با تغییر ناگهانی نیروی اصطکاک در بلوک کولنی.',
    componentMotionEn: 'Smooth viscous oscillation contrasted with sharp friction-reversal Coulomb motion.',
    cameraFa: 'نمای مقایسه‌ای دو حلقه و دو تاریخچه زمانی.',
    cameraEn: 'Comparative loop and time-series split screen.',
    forceVizFa: 'منحنی نیروی $f_D$ سینوسی در برابر نیروی پله‌ای $\\pm\\mu N$.',
    forceVizEn: 'Sinusoidal viscous force vs. square-wave $\\pm\\mu N$ friction force.',
    syncChartsFa: 'تاریخچه زمانی دوگانه + دو حلقه هیسترزیس هم‌مقیاس + نسبت $F_0 / (\\frac{4}{\\pi}\\mu N)$.',
    syncChartsEn: 'Dual time histories + co-scaled loops + $F_0 / ((4/\\pi)\\mu N)$ stability ratio.',
    narrationFa: 'میرایی ویسکوز با بزرگ‌شدن دامنه، چهار برابر سریع‌تر انرژی تلف می‌کند، اما اصطکاک خشک فقط دو برابر؛ همین تفاوت سرنوشت تشدید را عوض می‌کند.',
    narrationEn: 'Doubling amplitude quadruples viscous loss but only doubles Coulomb loss—fundamentally changing resonance stability.',
    keyFramesFa: ['تطابق انرژی در دامنه کم', 'پرش پله‌ای نیروی کولنی', 'گریز دامنه در $F_0 > 1.273\\mu N$'],
    keyFramesEn: ['Low-amplitude comparison', 'Step reversal in friction', 'Resonant blow-up above $1.273\\mu N$'],
    outcomeFa: 'تشخیص محدوده ایمن و ناایمن میراگرهای اصطکاکی در مهندسی سازه.',
    outcomeEn: 'Recognize safe vs. unbounded regimes of friction dampers.',
  },
  {
    id: 'sb_ch03_12',
    number: 12,
    linkedLabIndex: 6,
    titleFa: 'ساخت موج مربعی و مثلثی با افزودن تدریجی هارمونیک‌های سری فوریه',
    titleEn: 'Building Square & Triangular Waves via Progressive Fourier Harmonics',
    objectiveFa: 'مشاهده اینکه چگونه جمع چند موج سینوسی ساده یک نیروی تناوبی گوشه‌دار می‌سازد و پدیده گیبس شکل می‌گیرد.',
    objectiveEn: 'Watch odd sinusoids assemble sharp periodic waves and reveal the Gibbs phenomenon.',
    durationSec: 25,
    openingViewFa: 'موج مربعی خط‌چین هدف در کنار لغزنده تعداد هارمونیک $N = 1$ تا $15$.',
    openingViewEn: 'Dashed target periodic waveform with harmonic count control $N = 1..15$.',
    sequenceFa: [
      '$N=1$: تنها موج سینوسی پایه با دامنه $4P_0/\\pi \\approx 1.273 P_0$',
      '$N=3$ و $N=5$: صاف‌شدن قله و تیزشدن لبه‌ها با افزودن هارمونیک‌های فرد',
      '$N=15$: انطباق بسیار خوب به جز شاخک ~۹٪ گیبس در نقاط ناپیوستگی',
      'تغییر شکل موج به مثلثی: همگرایی فوق‌العاده سریع حتی در $N=3$ به دلیل افت $1/n^2$',
    ],
    sequenceEn: [
      '$N=1$: fundamental sine wave with amplitude $4P_0/\\pi$',
      '$N=3, 5$: flattening top and steepening edges',
      '$N=15$: tight fit except ~9% Gibbs ears at jumps',
      'Switch to triangle wave: ultra-fast $1/n^2$ convergence',
    ],
    componentMotionFa: 'نمایش امواج جزئی کم‌رنگ هر هارمونیک و جمع پررنگ آن‌ها.',
    componentMotionEn: 'Faint individual harmonics summing into the bold partial sum curve.',
    cameraFa: 'نمای زمان + نمودار میله‌ای طیف خطی ضرایب $P_n$.',
    cameraEn: 'Time-domain sum + bar chart of discrete Fourier spectrum $P_n$.',
    forceVizFa: 'برجسته‌سازی میله فعال جدیدترین هارمونیک اضافه‌شده.',
    forceVizEn: 'Highlight bar for the newest harmonic added to the sum.',
    syncChartsFa: 'شکل موج دقیق، مجموع جزئی $N$-جمله‌ای و طیف خطی فرکانسی.',
    syncChartsEn: 'Exact wave, $N$-term partial sum, and line spectrum.',
    narrationFa: 'هر بار که هارمونیک بالاتری اضافه می‌کنیم لبه‌ها تیزتر می‌شوند، اما در ناپیوستگی موج مربعی یک فراجهش ۹ درصدی هرگز کاملاً ناپدید نمی‌شود.',
    narrationEn: 'Adding harmonics sharpens edges, yet a ~9% Gibbs overshoot persists right beside every jump discontinuity.',
    keyFramesFa: ['$N=1$', '$N=3$', '$N=9$', '$N=15$ (گیبس ۹٪)'],
    keyFramesEn: ['$N=1$', '$N=3$', '$N=9$', '$N=15$ (9% Gibbs)'],
    outcomeFa: 'درک ملموس سری فوریه و تفاوت سرعت همگرایی امواج پیوسته و ناپیوسته.',
    outcomeEn: 'Tangible grasp of Fourier synthesis and convergence rates.',
  },
  {
    id: 'sb_ch03_13',
    number: 13,
    linkedLabIndex: 6,
    titleFa: 'ترکیب پاسخ سیستم خطی به هارمونیک‌های مختلف و تشدید هارمونیک سوم',
    titleEn: 'Harmonic Superposition of Periodic SDOF Response & 3rd-Harmonic Resonance',
    objectiveFa: 'ردیابی تفکیک نیروی تناوبی، پاسخ مجزای هر هارمونیک با $R_d(r_n)$ و $\\phi_n$ و جمع نهایی پاسخ سازه.',
    objectiveEn: 'Trace force decomposition, per-harmonic SDOF filtering, and linear superposition of total response.',
    durationSec: 30,
    openingViewFa: 'نیروی تناوبی مربعی با نسبت فرکانس پایه $r_1 = 0.333$ و میرایی $\\zeta = 0.05$.',
    openingViewEn: 'Square-wave drive at $r_1 = 0.333$ ($\\omega_0 = \\omega_n/3$) with $\\zeta = 0.05$.',
    sequenceFa: [
      'نمایش نیروی مربعی ورودی و ضرایب هارمونیک $n=1, 3, 5, 7$',
      'محاسبه $r_n = n r_1$: هارمونیک اول $r_1=0.33$ ($R_d=1.12$) اما هارمونیک سوم دقیقاً $r_3=1.00$ ($R_d=10.0$)!',
      'نمایش پاسخ جداگانه هر هارمونیک: هارمونیک سوم با وجود نیروی یک‌سوم، ۳ برابر بزرگ‌تر از هارمونیک اول پاسخ می‌دهد',
      'جمع خطی پاسخ‌ها: موج نهایی $u(t)$ تقریباً به‌شکل سینوسی خالص با بسامد $3\\omega_0$ درمی‌آید!',
    ],
    sequenceEn: [
      'Decompose square force into odd harmonics $n=1, 3, 5, 7$',
      'Evaluate $r_n = n r_1$: $n=1$ has $R_d=1.12$, while $n=3$ hits $r_3=1.00$ ($R_d=10.0$)!',
      'Plot individual harmonic displacements showing $n=3$ towering over $n=1$',
      'Sum components: total displacement oscillates almost purely at $3\\omega_0$!',
    ],
    componentMotionFa: 'قاب SDOF زیر بار مربعی با سه برابر بسامد نیرو به نوسان شدید می‌افتد.',
    componentMotionEn: 'SDOF mass oscillates vigorously at triple the forcing frequency.',
    cameraFa: 'نمای سه‌ردیفه: نیروی ورودی → پاسخ تک‌تک هارمونیک‌ها → پاسخ کل جمع‌شده.',
    cameraEn: 'Three-tier cascade: periodic force → individual harmonic responses → superposed total $u(t)$.',
    forceVizFa: 'جدول زنده $r_n, R_d(r_n), \\phi_n$ و دامنه جابه‌جایی هر هارمونیک.',
    forceVizEn: 'Live table of $r_n, R_d(r_n), \\phi_n$, and amplitude per harmonic.',
    syncChartsFa: 'نمودار نیرو، پاسخ‌های منفرد $u_1, u_3, u_5$ و پاسخ کل $u(t)$.',
    syncChartsEn: 'Force waveform, individual $u_1, u_3, u_5$ traces, and summed $u(t)$.',
    narrationFa: 'سازه مثل یک فیلتر هوشمند عمل می‌کند: بسامدهای دور را تضعیف می‌کند و دقیقاً آن هارمونیکی را که با بسامد طبیعی‌اش هم‌نواست، ده برابر بزرگ‌نمایی می‌نماید.',
    narrationEn: 'The structure acts as a selective resonator—attenuating distant harmonics while magnifying whichever harmonic matches $\\omega_n$.',
    keyFramesFa: ['تجزیه فوریه', 'تشدید $r_3 = 1.0$', 'جمع برهم‌نهی $u(t)$'],
    keyFramesEn: ['Fourier split', '$r_3=1.0$ resonance', 'Superposed $u(t)$'],
    outcomeFa: 'تسلط کامل بر تحلیل پاسخ سیستم‌های خطی به بارهای تناوبی غیرسینوسی.',
    outcomeEn: 'Complete command of periodic response analysis via Fourier superposition.',
  },
];
