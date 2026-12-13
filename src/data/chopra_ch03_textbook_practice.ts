/**
 * Independent Practice, Tables, Worked Examples, Seismic Bridge, Misconceptions
 * & Assessment Bank for Chopra Chapter 3 (6th Ed.):
 * "Response to Harmonic and Periodic Excitations"
 *
 * Strictly pure LaTeX inside math delimiters (zero Persian inside KaTeX \text{}).
 * All numerical examples are independently authored in SI units; hypothetical
 * experimental data are explicitly labeled as hypothetical.
 */

export interface Ch03ReferenceTable {
  id: string;
  tableNum: string;
  titleFa: string;
  titleEn: string;
  headersFa: readonly string[];
  headersEn: readonly string[];
  rows: readonly { cellsFa: readonly string[]; cellsEn: readonly string[] }[];
}

export interface Ch03WorkedExample {
  id: string;
  number: string;
  part: number;
  titleFa: string;
  titleEn: string;
  isHypotheticalLabData?: boolean;
  problemStatementFa: string;
  problemStatementEn: string;
  givenDataFa: readonly string[];
  givenDataEn: readonly string[];
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  diagramNoteFa: string;
  diagramNoteEn: string;
  equationsTex: string;
  steps: readonly { titleFa: string; titleEn: string; tex: string }[];
  finalAnswerFa: string;
  finalAnswerEn: string;
  interpretationFa: string;
  interpretationEn: string;
}

export interface Ch03SeismicBridgeItem {
  id: string;
  number: number;
  questionFa: string;
  questionEn: string;
  answerFa: string;
  answerEn: string;
  caveatFa: string;
  caveatEn: string;
  keyEquationTex: string;
}

export interface Ch03Misconception {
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

export interface Ch03FormulaSheetItem {
  categoryFa: string;
  categoryEn: string;
  labelFa: string;
  labelEn: string;
  tex: string;
  scopeFa: string;
  scopeEn: string;
}

export interface Ch03AssessmentProblem {
  id: string;
  code: string;
  kind: 'conceptual' | 'computational' | 'capstone_harmonic' | 'capstone_fourier';
  difficulty: 'standard' | 'advanced' | 'capstone';
  promptFa: string;
  promptEn: string;
  solutionFa: string;
  solutionEn: string;
  solutionTex: string;
}

export const CH03_REFERENCE_TABLES: readonly Ch03ReferenceTable[] = [
  {
    id: 'tbl_3_1',
    tableNum: 'جدول ۳.۱',
    titleFa: 'مقایسه تحریک هارمونیک (Harmonic) و تحریک تناوبی عمومی (Periodic)',
    titleEn: 'Comparison of Harmonic vs. General Periodic Excitation',
    headersFa: ['معیار مقایسه', 'تحریک هارمونیک', 'تحریک تناوبی عمومی'],
    headersEn: ['Criterion', 'Harmonic Excitation', 'General Periodic Excitation'],
    rows: [
      {
        cellsFa: ['شکل ریاضی', '$p(t) = F_0\\sin(\\omega t)$ یا $F_0\\cos(\\omega t)$', '$p(t + T_p) = p(t)$ (مربعی، مثلثی، پالسی، ...)'],
        cellsEn: ['Mathematical form', '$p(t) = F_0\\sin(\\omega t)$ or $F_0\\cos(\\omega t)$', '$p(t + T_p) = p(t)$ (square, triangular, pulse)'],
      },
      {
        cellsFa: ['محتوای فرکانسی', 'تک‌فرکانس خالص ($\\omega$)', 'فرکانس پایه $\\omega_0$ + بی‌نهایت هارمونیک $n\\omega_0$'],
        cellsEn: ['Frequency content', 'Single pure frequency ($\\omega$)', 'Fundamental $\\omega_0$ + higher harmonics $n\\omega_0$'],
      },
      {
        cellsFa: ['خطر تشدید', 'فقط در حوالی $\\omega = \\omega_n$', 'امکان تشدید در هر هارمونیک $n\\omega_0 = \\omega_n$ (مثل $r_1=1/3$)'],
        cellsEn: ['Resonance risk', 'Only near $\\omega = \\omega_n$', 'Possible at any harmonic $n\\omega_0 = \\omega_n$ (e.g. $r_1=1/3$)'],
      },
      {
        cellsFa: ['روش حل ماندگار', 'فرمول مستقیم $R_d(r, \\zeta)$ و $\\phi$', 'تجزیه فوریه + برهم‌نهی خطی پاسخ هارمونیک‌ها'],
        cellsEn: ['Steady-state method', 'Direct $R_d(r,\\zeta)$ and $\\phi$', 'Fourier expansion + linear superposition'],
      },
    ],
  },
  {
    id: 'tbl_3_2',
    tableNum: 'جدول ۳.۲',
    titleFa: 'مقایسه سیستم نامیرا و سیستم با میرایی ویسکوز تحت تحریک هارمونیک',
    titleEn: 'Undamped vs. Viscously Damped SDOF Harmonic Response',
    headersFa: ['ویژگی', 'سیستم نامیرا ($\\zeta = 0$)', 'سیستم میرا ($0 < \\zeta < 1$)'],
    headersEn: ['Property', 'Undamped ($\\zeta = 0$)', 'Viscously Damped ($0 < \\zeta < 1$)'],
    rows: [
      {
        cellsFa: ['پاسخ گذرا $u_c(t)$', 'هرگز محو نمی‌شود (ادامه همیشگی)', 'با عامل $e^{-\\zeta\\omega_n t}$ به‌سرعت میرا و محو می‌شود'],
        cellsEn: ['Transient $u_c(t)$', 'Never decays (persists forever)', 'Decays exponentially as $e^{-\\zeta\\omega_n t}$'],
      },
      {
        cellsFa: ['دامنه در تشدید ($r=1$)', 'بی‌نهایت با رشد خطی $\\propto \\omega_n t$', 'محدود و کراندار: $U = u_{\\text{st}}/(2\\zeta)$'],
        cellsEn: ['Amplitude at $r=1$', 'Unbounded linear growth $\\propto \\omega_n t$', 'Finite bounded peak $U = u_{\\text{st}}/(2\\zeta)$'],
      },
      {
        cellsFa: ['زاویه اختلاف فاز $\\phi$', 'پرش پله‌ای ناگهانی از $0^\\circ$ به $180^\\circ$ در $r=1$', 'تغییر پیوسته و نرم؛ عبور دقیق از $90^\\circ$ در $r=1$'],
        cellsEn: ['Phase angle $\\phi$', 'Discontinuous jump $0^\\circ \\to 180^\\circ$ at $r=1$', 'Smooth transition crossing $90^\\circ$ at $r=1$'],
      },
      {
        cellsFa: ['بسامد قله جابه‌جایی', 'دقیقاً $r_r = 1$', '$r_r = \\sqrt{1-2\\zeta^2} < 1$ (برای $\\zeta < 0.707$)'],
        cellsEn: ['Peak displacement $r_r$', 'Exact $r_r = 1$', '$r_r = \\sqrt{1-2\\zeta^2} < 1$ (for $\\zeta < 0.707$)'],
      },
    ],
  },
  {
    id: 'tbl_3_3',
    tableNum: 'جدول ۳.۳',
    titleFa: 'مقایسه رفتار سازه در سه ناحیه زیرتشدید، تشدید و فراتشدید',
    titleEn: 'Stiffness-, Damping-, and Mass-Controlled Frequency Regimes',
    headersFa: ['رژیم فرکانسی', 'عامل کنترل‌کننده', 'دامنه $R_d$ و فاز $\\phi$', 'کاربرد مهندسی'],
    headersEn: ['Regime', 'Governing Mechanism', 'Gain $R_d$ & Phase $\\phi$', 'Engineering Application'],
    rows: [
      {
        cellsFa: ['زیرتشدید ($r \\ll 1$)', 'سختی فنر ($k$)', '$R_d \\approx 1,\\; \\phi \\approx 0^\\circ$ (شبه استاتیکی)', 'طراحی شتاب‌سنج و بارهای کُند'],
        cellsEn: ['Sub-resonant ($r \\ll 1$)', 'Stiffness ($k$)', '$R_d \\approx 1,\\; \\phi \\approx 0^\\circ$ (quasi-static)', 'Accelerometers & slow loads'],
      },
      {
        cellsFa: ['نزدیک تشدید ($r \\approx 1$)', 'میرایی ($c, \\zeta$)', '$R_d \\approx 1/(2\\zeta),\\; \\phi = 90^\\circ$', 'آزمایش شناسایی مودال / خطر تخریب سازه'],
        cellsEn: ['Resonance ($r \\approx 1$)', 'Damping ($c, \\zeta$)', '$R_d \\approx 1/(2\\zeta),\\; \\phi = 90^\\circ$', 'Modal ID tests / structural hazard'],
      },
      {
        cellsFa: ['فراتشدید ($r \\gg 1$)', 'اینرسی جرم ($m$)', '$R_d \\approx 1/r^2 \\to 0,\\; \\phi \\to 180^\\circ$', 'جداسازی ارتعاش، جداسازی پایه و لرزه‌نگار'],
        cellsEn: ['Super-resonant ($r \\gg 1$)', 'Inertia ($m$)', '$R_d \\approx 1/r^2 \\to 0,\\; \\phi \\to 180^\\circ$', 'Vibration/base isolation & seismometers'],
      },
    ],
  },
  {
    id: 'tbl_3_4',
    tableNum: 'جدول ۳.۴',
    titleFa: 'اثر عددی نسبت میرایی $\\zeta$ بر قله $R_{d,\\max}$، بسامد قله $r_r$ و اختلاف فاز در $r=0.8$ و $r=1.5$',
    titleEn: 'Quantitative Impact of Damping Ratio $\\zeta$ on Peak $R_d$, $r_r$, and Phase $\\phi$',
    headersFa: ['نسبت میرایی $\\zeta$', 'بسامد قله $r_r$', 'بیشینه $R_{d,\\max}$', '$\\phi$ در $r=0.8$', '$\\phi$ در $r=1.5$'],
    headersEn: ['Damping $\\zeta$', 'Peak Ratio $r_r$', 'Peak $R_{d,\\max}$', '$\\phi$ at $r=0.8$', '$\\phi$ at $r=1.5$'],
    rows: [
      { cellsFa: ['$0.02$ (۲٪)', '$0.9996$', '$25.005$', '$5.1^\\circ$', '$177.3^\\circ$'], cellsEn: ['$0.02$ (2%)', '$0.9996$', '$25.005$', '$5.1^\\circ$', '$177.3^\\circ$'] },
      { cellsFa: ['$0.05$ (۵٪)', '$0.9975$', '$10.013$', '$12.5^\\circ$', '$173.2^\\circ$'], cellsEn: ['$0.05$ (5%)', '$0.9975$', '$10.013$', '$12.5^\\circ$', '$173.2^\\circ$'] },
      { cellsFa: ['$0.10$ (۱۰٪)', '$0.9899$', '$5.025$', '$24.0^\\circ$', '$166.5^\\circ$'], cellsEn: ['$0.10$ (10%)', '$0.9899$', '$5.025$', '$24.0^\\circ$', '$166.5^\\circ$'] },
      { cellsFa: ['$0.20$ (۲۰٪)', '$0.9592$', '$2.552$', '$41.6^\\circ$', '$154.4^\\circ$'], cellsEn: ['$0.20$ (20%)', '$0.9592$', '$2.552$', '$41.6^\\circ$', '$154.4^\\circ$'] },
      { cellsFa: ['$0.707$ ($1/\\sqrt{2}$)', '$0.000$ (بدون قله)', '$1.000$', '$72.3^\\circ$', '$120.5^\\circ$'], cellsEn: ['$0.707$ ($1/\\sqrt{2}$)', '$0.000$ (no peak)', '$1.000$', '$72.3^\\circ$', '$120.5^\\circ$'] },
    ],
  },
  {
    id: 'tbl_3_5',
    tableNum: 'جدول ۳.۵',
    titleFa: 'تمایز چهار فرکانس کلیدی در دینامیک سازه‌ها ($\\omega_n, \\omega_D, \\omega_r, \\omega$)',
    titleEn: 'Distinguishing Natural, Damped Natural, Resonance & Forcing Frequencies',
    headersFa: ['نماد و نام', 'رابطه دقیق', 'معنای فیزیکی', 'ترتیب برای $0 < \\zeta < 0.707$'],
    headersEn: ['Symbol & Name', 'Exact Formula', 'Physical Meaning', 'Ordering ($0<\\zeta<0.707$)'],
    rows: [
      {
        cellsFa: ['$\\omega_n$ (طبیعی نامیرا)', '$\\sqrt{k/m}$', 'ذات سازه؛ نقطه دقیق $\\phi = 90^\\circ$ و قله $R_v$', 'بزرگ‌ترین بین سه‌گانه ذاتی'],
        cellsEn: ['$\\omega_n$ (undamped natural)', '$\\sqrt{k/m}$', 'Intrinsic property; exact $\\phi=90^\\circ$ & $R_v$ peak', 'Largest of the 3 intrinsic freqs'],
      },
      {
        cellsFa: ['$\\omega_D$ (طبیعی میرا)', '$\\omega_n\\sqrt{1-\\zeta^2}$', 'بسامد نوسان در ارتعاش آزاد میرا و بخش گذرا', '$\\omega_r < \\omega_D < \\omega_n$'],
        cellsEn: ['$\\omega_D$ (damped natural)', '$\\omega_n\\sqrt{1-\\zeta^2}$', 'Free vibration & transient oscillation frequency', '$\\omega_r < \\omega_D < \\omega_n$'],
      },
      {
        cellsFa: ['$\\omega_r$ (قله تشدید جابه‌جایی)', '$\\omega_n\\sqrt{1-2\\zeta^2}$', 'بسامد بیشینه دامنه ماندگار $R_d$', 'کوچک‌ترین (فقط برای $\\zeta < 1/\\sqrt{2}$)'],
        cellsEn: ['$\\omega_r$ (displacement resonance)', '$\\omega_n\\sqrt{1-2\\zeta^2}$', 'Frequency maximizing steady-state $R_d$', 'Lowest (exists if $\\zeta < 1/\\sqrt{2}$)'],
      },
      {
        cellsFa: ['$\\omega$ (فرکانس تحریک)', 'متغیر مستقل خارجی', 'بسامد نیروی ورودی و پاسخ ماندگار', 'مستقل از سازه ($r = \\omega/\\omega_n$)'],
        cellsEn: ['$\\omega$ (forcing frequency)', 'Independent external input', 'Frequency of driving load & steady-state response', 'Independent ($r = \\omega/\\omega_n$)'],
      },
    ],
  },
  {
    id: 'tbl_3_6',
    tableNum: 'جدول ۳.۶',
    titleFa: 'مقایسه ضرایب انتقال در تحریک نیرویی و تحریک هارمونیک پایه',
    titleEn: 'Force Transmissibility vs. Base-Motion Displacement & Acceleration Transmissibilities',
    headersFa: ['ضریب انتقال', 'رابطه ریاضی', 'حد $r \\to 0$', 'حد $r \\to \\infty$', 'کاربرد طراحی'],
    headersEn: ['Transmissibility', 'Formula', 'Limit $r \\to 0$', 'Limit $r \\to \\infty$', 'Design Use'],
    rows: [
      {
        cellsFa: ['انتقال نیرو $T_F = F_{T0}/F_0$', '$\\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}$', '$1$', '$0$ (افت با $2\\zeta/r$)', 'جداسازی ماشین‌آلات روی دال'],
        cellsEn: ['Force $T_F = F_{T0}/F_0$', '$\\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}$', '$1$', '$0$ ($\\sim 2\\zeta/r$)', 'Machinery vibration isolation'],
      },
      {
        cellsFa: ['انتقال جابه‌جایی مطلق $T_{\\text{abs}}$', 'دقیقاً برابر $T_F$', '$1$', '$0$', 'حفاظت تجهیزات حساس روی پایه لرزان'],
        cellsEn: ['Absolute disp. $T_{\\text{abs}}$', 'Identical to $T_F$', '$1$', '$0$', 'Isolating sensitive instruments'],
      },
      {
        cellsFa: ['انتقال شتاب مطلق $T_{\\text{acc}}$', 'در هارمونیک برابر $T_F$', '$1$', '$0$', 'کاهش برش پایه در جداسازی لرزه‌ای'],
        cellsEn: ['Absolute accel. $T_{\\text{acc}}$', 'Equals $T_F$ (harmonic)', '$1$', '$0$', 'Reducing seismic base shear'],
      },
      {
        cellsFa: ['انتقال جابه‌جایی نسبی $T_{\\text{rel}}$', '$\\frac{r^2}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}$', '$0$', '$1$', 'محاسبه دریفت ستون و فاصله جداساز'],
        cellsEn: ['Relative drift $T_{\\text{rel}}$', '$\\frac{r^2}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}$', '$0$', '$1$', 'Column drift & seismic gap sizing'],
      },
    ],
  },
  {
    id: 'tbl_3_7',
    tableNum: 'جدول ۳.۷',
    titleFa: 'مقایسه جامع ابزارهای اندازه‌گیری ارتعاش (شتاب‌سنج، لرزه‌نگار و سرعت‌سنج)',
    titleEn: 'Comparison of Vibration-Measuring Instruments',
    headersFa: ['ابزار', 'بازه کاری $r = \\omega/\\omega_n$', 'مشخصات مکانیکی', 'میرایی بهینه', 'کمیت خروجی و کاربرد'],
    headersEn: ['Instrument', 'Operating Band $r$', 'Mechanical Tuning', 'Optimal $\\zeta$', 'Output & Typical Use'],
    rows: [
      {
        cellsFa: ['شتاب‌سنج (Accelerometer)', '$r \\ll 1$ ($0 \\le r \\le 0.6$)', 'فنر بسیار سخت، جرم سبک ($f_n$ بالا)', '$\\zeta \\approx 0.70$', 'شتاب $\\ddot{u}_g(t)$؛ شتاب‌نگاری زلزله و آزمایش سازه'],
        cellsEn: ['Accelerometer', '$r \\ll 1$ ($0 \\le r \\le 0.6$)', 'Very stiff spring, light mass (high $f_n$)', '$\\zeta \\approx 0.70$', 'Acceleration $\\ddot{u}_g$; strong-motion seismology'],
      },
      {
        cellsFa: ['لرزه‌نگار (Seismometer)', '$r \\gg 1$ ($r \\ge 2.5$)', 'فنر بسیار نرم، جرم سنگین ($f_n$ پایین)', '$\\zeta \\approx 0.65$', 'جابه‌جایی $u_g(t)$؛ ثبت امواج زمین در بسامد متوسط/بالا'],
        cellsEn: ['Seismometer', '$r \\gg 1$ ($r \\ge 2.5$)', 'Very soft spring, heavy mass (low $f_n$)', '$\\zeta \\approx 0.65$', 'Displacement $u_g$; ground motion monitoring'],
      },
      {
        cellsFa: ['ژئوفون / سرعت‌سنج (Velometer)', '$r > 1.5$ (القای الکترومغناطیسی)', 'سیم‌پیچ متحرک در میدان مغناطیسی', '$\\zeta \\approx 0.65\\text{–}0.70$', 'ولتاژ متناسب با سرعت نسبی $\\dot{u}$؛ لرزه‌نگاری مهندسی'],
        cellsEn: ['Geophone / Velometer', '$r > 1.5$ (electromagnetic)', 'Moving coil in magnetic field', '$\\zeta \\approx 0.65\\text{–}0.70$', 'Voltage $\\propto \\dot{u}$; field vibration & geophysical surveys'],
      },
    ],
  },
  {
    id: 'tbl_3_8',
    tableNum: 'جدول ۳.۸',
    titleFa: 'مقایسه میرایی ویسکوز، میرایی مستقل از نرخ ($\\eta$) و اصطکاک خشک کولنی',
    titleEn: 'Viscous vs. Rate-Independent ($\\eta$) vs. Coulomb Dry Friction Damping',
    headersFa: ['ویژگی', 'میرایی ویسکوز ($c$)', 'میرایی مستقل از نرخ ($\\eta$)', 'اصطکاک خشک کولنی ($\\mu N$)'],
    headersEn: ['Property', 'Viscous ($c$)', 'Rate-Independent ($\\eta$)', 'Coulomb Friction ($\\mu N$)'],
    rows: [
      {
        cellsFa: ['قانون نیرو', '$f_D = c\\dot{u}$ (خطی)', 'مختلط در حوزه فرکانس ($i\\eta k u$)', '$f_F = \\mu N\\,\\text{sgn}(\\dot{u})$ (غیرخطی)'],
        cellsEn: ['Force law', '$f_D = c\\dot{u}$ (linear)', 'Complex stiffness $k(1+i\\eta)$', '$f_F = \\mu N\\,\\text{sgn}(\\dot{u})$ (nonlinear)'],
      },
      {
        cellsFa: ['شکل حلقه هیسترزیس', 'بیضی هموار (کج‌شده حول $ku$)', 'بیضی با عرض مستقل از $\\omega$', 'مستطیل / متوازی‌الاضلاع با گوشه تیز'],
        cellsEn: ['Hysteresis loop', 'Smooth ellipse', 'Frequency-invariant ellipse', 'Sharp-cornered parallelogram'],
      },
      {
        cellsFa: ['انرژی تلف‌شده در هر چرخه', '$\\pi c\\omega U^2$ (وابسته به $\\omega$ و $U^2$)', '$\\pi \\eta k U^2$ (مستقل از $\\omega$)', '$4\\mu N U$ (خطی در $U$، مستقل از $\\omega$)'],
        cellsEn: ['Energy per cycle', '$\\pi c\\omega U^2$ ($\\propto \\omega U^2$)', '$\\pi\\eta k U^2$ ($\\omega$-independent)', '$4\\mu N U$ (linear in $U$)'],
      },
      {
        cellsFa: ['دامنه در تشدید ($r=1$)', 'همیشه محدود: $u_{\\text{st}}/(2\\zeta)$', 'همیشه محدود: $u_{\\text{st}}/\\eta$', 'نامحدود اگر $F_0 > \\frac{4}{\\pi}\\mu N$!'],
        cellsEn: ['Resonance ($r=1$)', 'Always bounded: $u_{\\text{st}}/(2\\zeta)$', 'Always bounded: $u_{\\text{st}}/\\eta$', 'Unbounded if $F_0 > (4/\\pi)\\mu N$!'],
      },
    ],
  },
  {
    id: 'tbl_3_9',
    tableNum: 'جدول ۳.۹',
    titleFa: 'مقایسه روش‌های نمایش سری فوریه و سرعت همگرایی شکل‌موج‌های متعارف',
    titleEn: 'Fourier Series Representations & Convergence Rates of Canonical Periodic Waves',
    headersFa: ['فرم یا شکل موج', 'رابطه استاندارد', 'نرخ افت هارمونیک‌ها', 'ویژگی کلیدی'],
    headersEn: ['Form / Waveform', 'Standard Expression', 'Decay Rate', 'Key Feature'],
    rows: [
      {
        cellsFa: ['فرم مثلثاتی', '$\\frac{a_0}{2}+\\sum(a_n\\cos n\\omega_0 t + b_n\\sin n\\omega_0 t)$', 'تابع همواری موج', 'تفکیک سریع زوج ($a_n$) و فرد ($b_n$)'],
        cellsEn: ['Trigonometric form', '$\\frac{a_0}{2}+\\sum(a_n\\cos n\\omega_0 t + b_n\\sin n\\omega_0 t)$', 'Depends on smoothness', 'Directly exploits even/odd symmetry'],
      },
      {
        cellsFa: ['فرم دامنه–فاز', '$\\frac{a_0}{2}+\\sum P_n\\sin(n\\omega_0 t + \\theta_n)$', '$P_n = \\sqrt{a_n^2+b_n^2}$', 'مناسب رسم طیف خطی فرکانسی و محاسبه $R_d$'],
        cellsEn: ['Amplitude–phase form', '$\\frac{a_0}{2}+\\sum P_n\\sin(n\\omega_0 t + \\theta_n)$', '$P_n = \\sqrt{a_n^2+b_n^2}$', 'Ideal for line spectra & $R_d$ scaling'],
      },
      {
        cellsFa: ['موج مربعی ($\\pm P_0$)', '$\\frac{4P_0}{\\pi}\\sum_{n=1,3,5,\\dots}\\frac{1}{n}\\sin(n\\omega_0 t)$', 'کند ($1/n$)', 'دارای پرش ناپیوسته و فراجهش گیبس (~۹٪)'],
        cellsEn: ['Square wave ($\\pm P_0$)', '$\\frac{4P_0}{\\pi}\\sum_{\\text{odd }n}\\frac{1}{n}\\sin(n\\omega_0 t)$', 'Slow ($1/n$)', 'Discontinuous jumps & ~9% Gibbs overshoot'],
      },
      {
        cellsFa: ['موج مثلثی ($\\pm P_0$)', '$\\frac{8P_0}{\\pi^2}\\sum_{n=1,3,5,\\dots}\\frac{(-1)^{(n-1)/2}}{n^2}\\sin(n\\omega_0 t)$', 'سریع ($1/n^2$)', 'پیوسته؛ با ۳ هارمونیک خطای زیر ۱٪ دارد'],
        cellsEn: ['Triangle wave ($\\pm P_0$)', '$\\frac{8P_0}{\\pi^2}\\sum_{\\text{odd }n}\\frac{(-1)^{(n-1)/2}}{n^2}\\sin(n\\omega_0 t)$', 'Fast ($1/n^2$)', 'Continuous; <1% error with 3 terms'],
      },
    ],
  },
  {
    id: 'tbl_3_10',
    tableNum: 'جدول ۳.۱۰',
    titleFa: 'جدول جامع نمادها، تعریف فیزیکی و واحدهای SI فصل سوم',
    titleEn: 'Complete Chapter 3 Nomenclature, Physical Definitions & SI Units',
    headersFa: ['نماد', 'تعریف فیزیکی', 'واحد SI', 'نکته ابعادی / یادآوری'],
    headersEn: ['Symbol', 'Physical Definition', 'SI Unit', 'Dimensional Note'],
    rows: [
      { cellsFa: ['$F_0,\\, p_0$', 'دامنه نیروی هارمونیک خارجی', '$\\text{N}$ یا $\\text{kN}$', '$u_{\\text{st}} = F_0/k$'], cellsEn: ['$F_0,\\, p_0$', 'Harmonic force amplitude', '$\\text{N}$ or $\\text{kN}$', '$u_{\\text{st}} = F_0/k$'] },
      { cellsFa: ['$\\omega,\\, f,\\, T_f$', 'فرکانس زاویه‌ای، چرخه‌ای و دوره تحریک', '$\\text{rad/s},\\; \\text{Hz},\\; \\text{s}$', '$\\omega = 2\\pi f = 2\\pi/T_f$'], cellsEn: ['$\\omega,\\, f,\\, T_f$', 'Forcing circular/cyclic freq & period', '$\\text{rad/s},\\; \\text{Hz},\\; \\text{s}$', '$\\omega = 2\\pi f = 2\\pi/T_f$'] },
      { cellsFa: ['$r = \\omega/\\omega_n$', 'نسبت فرکانسی (هم‌ارز $\\beta$)', 'بی‌بعد ($-$)', 'معیار تشدید ($r=1$) و جداسازی ($r>\\sqrt{2}$)'] , cellsEn: ['$r = \\omega/\\omega_n$', 'Frequency ratio', 'Dimensionless ($-$)', 'Resonance ($r=1$) & isolation ($r>\\sqrt{2}$)'] },
      { cellsFa: ['$R_d,\\, R_v,\\, R_a$', 'ضرایب بزرگنمایی جابه‌جایی، سرعت و شتاب', 'بی‌بعد ($-$)', '$R_v = r R_d,\\; R_a = r^2 R_d$'], cellsEn: ['$R_d,\\, R_v,\\, R_a$', 'Displacement, velocity & accel. factors', 'Dimensionless ($-$)', '$R_v = rR_d,\\; R_a = r^2 R_d$'] },
      { cellsFa: ['$\\phi$', 'اختلاف فاز (تأخیر جابه‌جایی از نیرو)', '$\\text{rad}$ یا $^\\circ$', '$\\operatorname{atan2}(2\\zeta r,\\, 1-r^2) \\in [0,\\pi]$'], cellsEn: ['$\\phi$', 'Phase lag behind excitation', '$\\text{rad}$ or $^\\circ$', '$\\operatorname{atan2}(2\\zeta r,\\, 1-r^2) \\in [0,\\pi]$'] },
      { cellsFa: ['$T_F,\\, T_{\\text{abs}},\\, T_{\\text{rel}}$', 'ضرایب انتقال نیرو، مطلق و نسبی', 'بی‌بعد ($-$)', '$T_F = T_{\\text{abs}} = T_{\\text{acc}}$ در هارمونیک'], cellsEn: ['$T_F,\\, T_{\\text{abs}},\\, T_{\\text{rel}}$', 'Force, absolute & relative transmissibility', 'Dimensionless ($-$)', '$T_F = T_{\\text{abs}} = T_{\\text{acc}}$ (harmonic)'] },
      { cellsFa: ['$m_e,\\, e$', 'جرم نامتعادل چرخان و خروج از مرکز', '$\\text{kg},\\; \\text{m}$', '$F_0 = m_e e\\omega^2$ ($\\text{kg}\\cdot\\text{m}/\\text{s}^2 = \\text{N}$)'] , cellsEn: ['$m_e,\\, e$', 'Rotating eccentric mass & radius', '$\\text{kg},\\; \\text{m}$', '$F_0 = m_e e\\omega^2$ ($\\text{N}$)'] },
      { cellsFa: ['$P_d,\\, \\Delta E,\\, E_{So}$', 'توان اتلافی، انرژی چرخه و انرژی کرنشی', '$\\text{W},\\; \\text{J},\\; \\text{J}$', '$\\zeta_{\\text{eq}} = \\Delta E/(4\\pi E_{So})$'], cellsEn: ['$P_d,\\, \\Delta E,\\, E_{So}$', 'Damping power, cycle loss & strain energy', '$\\text{W},\\; \\text{J},\\; \\text{J}$', '$\\zeta_{\\text{eq}} = \\Delta E/(4\\pi E_{So})$'] },
      { cellsFa: ['$\\eta,\\, \\mu N$', 'ضریب اتلاف سازه‌ای و نیروی اصطکاک خشک', 'بی‌بعد، $\\text{N}$', 'در تشدید ویسکوز معادل: $\\eta = 2\\zeta$'], cellsEn: ['$\\eta,\\, \\mu N$', 'Loss factor & Coulomb friction force', 'Dimensionless, $\\text{N}$', 'Resonance match: $\\eta = 2\\zeta$'] },
    ],
  },
];

export const CH03_WORKED_EXAMPLES: readonly Ch03WorkedExample[] = [
  {
    id: 'ex_3_1',
    number: 'مثال ۳.۱',
    part: 2,
    titleFa: 'پاسخ کل و ماندگار سیستم نامیرا تحت نیروی هارمونیک ($r < 1$ و $r > 1$)',
    titleEn: 'Example 3.1 — Undamped Harmonic Response ($r < 1$ vs. $r > 1$)',
    problemStatementFa:
      'یک قاب صنعتی سبک با جرم متمرکز $m = 40\\;\\text{t}$ و سختی جانبی $k = 6400\\;\\text{kN/m}$ (با فرض نامیرا $c=0$) از سکون تحت نیروی هارمونیک $p(t) = 32\\sin(\\omega t)\\;\\text{kN}$ قرار می‌گیرد. پاسخ کل و ماندگار را برای (الف) $\\omega = 8.0\\;\\text{rad/s}$ و (ب) $\\omega = 20.0\\;\\text{rad/s}$ محاسبه کنید.',
    problemStatementEn:
      'An undamped single-story frame ($m = 40\\;\\text{t}$, $k = 6400\\;\\text{kN/m}$) starts from rest under $p(t) = 32\\sin(\\omega t)\\;\\text{kN}$. Compute the steady-state and total response for (a) $\\omega = 8.0\\;\\text{rad/s}$ and (b) $\\omega = 20.0\\;\\text{rad/s}$.',
    givenDataFa: ['$m = 40{,}000\\;\\text{kg}$، $k = 6.4 \\times 10^6\\;\\text{N/m}$، $c = 0$', '$F_0 = 32\\;\\text{kN}$، $u(0) = 0$، $\\dot{u}(0) = 0$'],
    givenDataEn: ['$m = 40{,}000\\;\\text{kg}$, $k = 6.4 \\times 10^6\\;\\text{N/m}$, $c = 0$', '$F_0 = 32\\;\\text{kN}$, $u(0) = \\dot{u}(0) = 0$'],
    assumptionsFa: ['رفتار کاملاً خطی الاستیک و نامیرا در طول بررسی.'],
    assumptionsEn: ['Linear elastic, strictly undamped response.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۳ (رژیم زیرتشدید هم‌فاز در برابر فراتشدید پادفاز).',
    diagramNoteEn: 'See Figure 3.3 (in-phase sub-resonant vs. out-of-phase super-resonant regimes).',
    equationsTex: '\\omega_n = \\sqrt{\\frac{k}{m}}, \\qquad u_{\\text{st}} = \\frac{F_0}{k}, \\qquad u(t) = \\frac{u_{\\text{st}}}{1-r^2}\\bigl(\\sin\\omega t - r\\sin\\omega_n t\\bigr)',
    steps: [
      {
        titleFa: 'گام ۱ — فرکانس طبیعی و خیز استاتیکی مرجع:',
        titleEn: 'Step 1 — Natural frequency and static deflection:',
        tex: '\\omega_n = \\sqrt{\\frac{6400}{40}} = \\sqrt{160} = 12.649\\;\\text{rad/s}, \\qquad u_{\\text{st}} = \\frac{32}{6400} = 0.0050\\;\\text{m} = 5.00\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — حالت (الف) $\\omega = 8.0\\;\\text{rad/s}$ (زیرتشدید، هم‌فاز):',
        titleEn: 'Step 2 — Case (a) $\\omega = 8.0\\;\\text{rad/s}$ (sub-resonant, in-phase):',
        tex: 'r_a = \\frac{8.0}{12.649} = 0.6325 \\implies \\frac{1}{1 - r_a^2} = \\frac{1}{1 - 0.400} = +1.667 \\implies U_a = 8.33\\;\\text{mm}, \\quad \\phi_a = 0^\\circ',
      },
      {
        titleFa: 'گام ۳ — حالت (ب) $\\omega = 20.0\\;\\text{rad/s}$ (فراتشدید، پادفاز):',
        titleEn: 'Step 3 — Case (b) $\\omega = 20.0\\;\\text{rad/s}$ (super-resonant, out-of-phase):',
        tex: 'r_b = \\frac{20.0}{12.649} = 1.5811 \\implies \\frac{1}{1 - r_b^2} = \\frac{1}{1 - 2.500} = -0.667 \\implies U_b = 3.33\\;\\text{mm}, \\quad \\phi_b = 180^\\circ',
      },
    ],
    finalAnswerFa: 'حالت (الف): $u_a(t) = 8.33(\\sin 8t - 0.6325\\sin 12.65t)\\;\\text{mm}$ ($U_a=8.33\\;\\text{mm},\\; \\phi=0^\\circ$). حالت (ب): $u_b(t) = -3.33(\\sin 20t - 1.581\\sin 12.65t)\\;\\text{mm}$ ($U_b=3.33\\;\\text{mm},\\; \\phi=180^\\circ$).',
    finalAnswerEn: '(a) $U_a = 8.33\\;\\text{mm},\\; \\phi = 0^\\circ$; (b) $U_b = 3.33\\;\\text{mm},\\; \\phi = 180^\\circ$ (out of phase).',
    interpretationFa: 'در $r_b = 1.581$ دامنه پاسخ ماندگار حتی کمتر از خیز استاتیکی ($3.33 < 5.0\\;\\text{mm}$) است و علامت منفی نشان‌دهنده حرکت سازه در خلاف جهت نیروی اعمالی است.',
    interpretationEn: 'At $r_b = 1.581$, inertia suppresses steady-state amplitude below the static deflection ($3.33 < 5.0\\;\\text{mm}$) and reverses phase to $180^\\circ$.',
  },
  {
    id: 'ex_3_2',
    number: 'مثال ۳.۲',
    part: 3,
    titleFa: 'دامنه پاسخ میرا، ضریب بزرگنمایی و محاسبه دقیق فاز چهارربعی با $\\operatorname{atan2}$',
    titleEn: 'Example 3.2 — Damped Harmonic Amplitude, DMF & Exact Quadrant Phase ($r = 1.25$)',
    problemStatementFa:
      'سازه یک‌طبقه با $m = 50\\;\\text{t}$، $k = 8000\\;\\text{kN/m}$ و نسبت میرایی $\\zeta = 0.08$ تحت نیروی هارمونیک $p(t) = 60\\sin(15.81 t)\\;\\text{kN}$ قرار دارد. ضریب بزرگنمایی $R_d$، دامنه پاسخ ماندگار $U$، زاویه اختلاف فاز $\\phi$ و بیشینه برش پایه کشسان را بیابید.',
    problemStatementEn:
      'An SDOF building ($m = 50\\;\\text{t}$, $k = 8000\\;\\text{kN/m}$, $\\zeta = 0.08$) is driven by $p(t) = 60\\sin(15.81t)\\;\\text{kN}$. Find $R_d$, steady-state amplitude $U$, exact phase lag $\\phi$, and peak elastic base shear.',
    givenDataFa: ['$m = 50\\;\\text{t}$، $k = 8000\\;\\text{kN/m}$، $\\zeta = 0.08$', '$F_0 = 60\\;\\text{kN}$، $\\omega = 15.811\\;\\text{rad/s}$'],
    givenDataEn: ['$m = 50\\;\\text{t}$, $k = 8000\\;\\text{kN/m}$, $\\zeta = 0.08$', '$F_0 = 60\\;\\text{kN}$, $\\omega = 15.811\\;\\text{rad/s}$'],
    assumptionsFa: ['پاسخ گذرا میرا شده و سازه در ناحیه الاستیک باقی می‌ماند.'],
    assumptionsEn: ['Transient decayed; linear elastic steady-state motion.'],
    diagramNoteFa: 'رجوع به نگاره‌های ۳.۴ و ۳.۵ (بررسی نقطه $r=1.25$ در ربع دوم فاز).',
    diagramNoteEn: 'See Figures 3.4 & 3.5 (verifying $r=1.25$ in the second phase quadrant).',
    equationsTex: 'R_d = \\frac{1}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}, \\qquad \\phi = \\operatorname{atan2}(2\\zeta r,\\; 1-r^2)',
    steps: [
      {
        titleFa: 'گام ۱ — بسامد طبیعی، نسبت فرکانسی و خیز استاتیکی:',
        titleEn: 'Step 1 — Natural frequency, ratio $r$, and static deflection:',
        tex: '\\omega_n = \\sqrt{\\frac{8000}{50}} = 12.649\\;\\text{rad/s}, \\qquad r = \\frac{15.811}{12.649} = 1.250, \\qquad u_{\\text{st}} = \\frac{60}{8000} = 7.50\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — محاسبه مخرج، $R_d$ و دامنه ماندگار $U$:',
        titleEn: 'Step 2 — Evaluate $R_d$ and steady-state amplitude $U$:',
        tex: '1 - r^2 = -0.5625, \\quad 2\\zeta r = 0.2000 \\implies R_d = \\frac{1}{\\sqrt{(-0.5625)^2 + 0.200^2}} = \\frac{1}{0.5970} = 1.675 \\implies U = 1.675 \\times 7.50 = 12.56\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۳ — زاویه فاز چهارربعی (مراقب علامت منفی $1 - r^2$ باشید!) و نیروی فنر:',
        titleEn: 'Step 3 — Four-quadrant phase angle and elastic base shear:',
        tex: '\\phi = \\operatorname{atan2}(+0.200,\\; -0.5625) = 180^\\circ - 19.57^\\circ = 160.43^\\circ, \\qquad f_{S,\\max} = kU = 8000(0.01256) = 100.5\\;\\text{kN}',
      },
    ],
    finalAnswerFa: '$R_d = 1.675$، $U = 12.56\\;\\text{mm}$، $\\phi = 160.4^\\circ$ ($2.80\\;\\text{rad}$) و $f_{S,\\max} = 100.5\\;\\text{kN}$.',
    finalAnswerEn: '$R_d = 1.675$, $U = 12.56\\;\\text{mm}$, $\\phi = 160.4^\\circ$, and peak elastic force $f_{S,\\max} = 100.5\\;\\text{kN}$.',
    interpretationFa: 'اگر دانشجو از ماشین‌حساب ساده $\\tan^{-1}(0.200/-0.5625) = -19.57^\\circ$ را بدون افزودن $180^\\circ$ بنویسد، نتیجه غیرفیزیکی (پیش‌فاز به‌جای تأخیر) به دست می‌آورد!',
    interpretationEn: 'Naive $\\tan^{-1}(0.200/-0.5625) = -19.57^\\circ$ falsely implies phase lead; adding $180^\\circ$ via $\\operatorname{atan2}$ gives the true $160.4^\\circ$ lag.',
  },
  {
    id: 'ex_3_3',
    number: 'مثال ۳.۳',
    part: 3,
    titleFa: 'تحلیل رفتار نزدیک تشدید و مقایسه حساسیت به تغییر ۵٪ فرکانس و تغییر میرایی',
    titleEn: 'Example 3.3 — Near-Resonance Sensitivity to Frequency Detuning vs. Damping',
    problemStatementFa:
      'یک پل عابر پیاده با $f_n = 2.00\\;\\text{Hz}$ و میرایی ذاتی بسیار کم $\\zeta = 0.015$ تحت گام‌برداری هماهنگ عابران با $f = 2.00\\;\\text{Hz}$ ($r=1$) و $u_{\\text{st}} = 1.2\\;\\text{mm}$ قرار می‌گیرد. (الف) دامنه تشدید اولیه، (ب) اثر افزودن میراگر تا $\\zeta = 0.06$ و (ج) اثر افزایش سختی به نحوی که $r = 0.80$ شود را مقایسه کنید.',
    problemStatementEn:
      'A slender footbridge ($f_n = 2.00\\;\\text{Hz}$, $\\zeta = 0.015$) experiences pedestrian pacing at $f = 2.00\\;\\text{Hz}$ ($u_{\\text{st}} = 1.2\\;\\text{mm}$). Compare (a) baseline resonance, (b) added damping to $\\zeta = 0.06$, and (c) stiffening to $r = 0.80$ (keeping $\\zeta = 0.015$).',
    givenDataFa: ['$f_n = 2.00\\;\\text{Hz}$، $\\zeta_1 = 0.015$، $u_{\\text{st},1} = 1.2\\;\\text{mm}$', 'گزینه میراگر: $\\zeta_2 = 0.06$؛ گزینه سخت‌سازی: $r_3 = 0.80$ ($k_3 = k_1 / 0.8^2 = 1.5625 k_1$)'],
    givenDataEn: ['$f_n = 2.00\\;\\text{Hz}$, $\\zeta_1 = 0.015$, $u_{\\text{st},1} = 1.2\\;\\text{mm}$', 'Damper retrofit: $\\zeta_2 = 0.06$; Stiffening: $r_3 = 0.80$ ($k_3 = 1.5625 k_1$)'],
    assumptionsFa: ['جرم پل در هر دو گزینه بهسازی تقریباً ثابت فرض می‌شود.'],
    assumptionsEn: ['Bridge modal mass remains unchanged across both retrofit options.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۴ (حرکت عمودی به پایین با میراگر در برابر حرکت افقی به چپ با سخت‌سازی).',
    diagramNoteEn: 'See Figure 3.4 (vertical peak drop via damping vs. horizontal shift via stiffening).',
    equationsTex: 'R_d(1,\\zeta) = \\frac{1}{2\\zeta}, \\qquad u_{\\text{st},3} = \\frac{F_0}{k_3} = r_3^2\\,u_{\\text{st},1}',
    steps: [
      {
        titleFa: 'گام ۱ — حالت پایه در تشدید ($r=1,\\; \\zeta=0.015$):',
        titleEn: 'Step 1 — Baseline resonance ($r=1, \\zeta=0.015$):',
        tex: 'R_{d,1} = \\frac{1}{2(0.015)} = 33.33 \\implies U_1 = 33.33 \\times 1.2 = 40.0\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — افزودن میرایی تا $\\zeta_2 = 0.06$ در تشدید:',
        titleEn: 'Step 2 — Adding damping to $\\zeta_2 = 0.06$:',
        tex: 'R_{d,2} = \\frac{1}{2(0.06)} = 8.333 \\implies U_2 = 8.333 \\times 1.2 = 10.0\\;\\text{mm} \\quad (-75\\%)',
      },
      {
        titleFa: 'گام ۳ — سخت‌سازی پل به $r_3 = 0.80$ (توجه: هم $R_d$ کم می‌شود و هم $u_{\\text{st}}$ به $0.64 u_{\\text{st},1}$ افت می‌کند!):',
        titleEn: 'Step 3 — Stiffening to $r_3 = 0.80$ (both $R_d$ and $u_{\\text{st}}$ decrease):',
        tex: 'R_{d,3} = \\frac{1}{\\sqrt{(1-0.64)^2 + (2\\times 0.015\\times 0.8)^2}} = 2.772, \\quad u_{\\text{st},3} = 0.64(1.2) = 0.768\\;\\text{mm} \\implies U_3 = 2.13\\;\\text{mm} \\;(-94.7\\%)',
      },
    ],
    finalAnswerFa: 'دامنه پایه $40.0\\;\\text{mm}$ با میراگر به $10.0\\;\\text{mm}$ و با خروج از تشدید ($r=0.80$) به $2.13\\;\\text{mm}$ کاهش می‌یابد.',
    finalAnswerEn: 'Baseline $40.0\\;\\text{mm}$ drops to $10.0\\;\\text{mm}$ with damping and to $2.13\\;\\text{mm}$ via stiffening to $r=0.80$.',
    interpretationFa: 'خارج کردن سازه از باند تشدید (Detuning) زمانی که فرکانس تحریک مشخص است مؤثرترین راهکار است، اما اگر فرکانس تحریک متغیر باشد (مثل باد یا زلزله)، افزودن میرایی راهکار مطمئن‌تری است.',
    interpretationEn: 'Detuning is extraordinarily potent against fixed-frequency loads, whereas added damping protects across uncertain or variable excitation frequencies.',
  },
  {
    id: 'ex_3_4',
    number: 'مثال ۳.۴',
    part: 4,
    titleFa: 'تحریک با مولد ارتعاش جرم نامتعادل چرخان روی بام قاب آزمایشگاهی',
    titleEn: 'Example 3.4 — Rotating Eccentric-Mass Shaker on a Test Frame',
    problemStatementFa:
      'روی بام یک سازه آزمایشی با جرم کل $m = 12{,}000\\;\\text{kg}$، فرکانس طبیعی $f_n = 3.50\\;\\text{Hz}$ و میرایی $\\zeta = 0.04$، یک مولد ارتعاش با جرم نامتعادل کل $m_e = 60\\;\\text{kg}$ و خروج از مرکز $e = 0.18\\;\\text{m}$ نصب شده است. نیروی تحریک $F_0$ و دامنه جابه‌جایی بام $U$ را در (الف) تشدید $f = 3.50\\;\\text{Hz}$ و (ب) سرعت بالا $f = 10.5\\;\\text{Hz}$ ($r=3$) بیابید.',
    problemStatementEn:
      'A counter-rotating shaker ($m_e = 60\\;\\text{kg}$, $e = 0.18\\;\\text{m}$) excites a test frame ($m = 12{,}000\\;\\text{kg}$, $f_n = 3.50\\;\\text{Hz}$, $\\zeta = 0.04$). Find $F_0$ and roof amplitude $U$ at (a) resonance $f = 3.50\\;\\text{Hz}$ and (b) high speed $f = 10.5\\;\\text{Hz}$ ($r=3$).',
    givenDataFa: ['$m = 12{,}000\\;\\text{kg}$، $m_e = 60\\;\\text{kg}$، $e = 0.18\\;\\text{m}$', '$f_n = 3.50\\;\\text{Hz}$ ($\\omega_n = 21.991\\;\\text{rad/s}$)، $\\zeta = 0.04$'],
    givenDataEn: ['$m = 12{,}000\\;\\text{kg}$, $m_e = 60\\;\\text{kg}$, $e = 0.18\\;\\text{m}$', '$f_n = 3.50\\;\\text{Hz}$ ($\\omega_n = 21.991\\;\\text{rad/s}$), $\\zeta = 0.04$'],
    assumptionsFa: ['جرم کل $m$ شامل بدنه مولد ارتعاش است و مؤلفه عمودی گریز از مرکز خنثی می‌شود.'],
    assumptionsEn: ['Total mass $m$ includes the shaker; vertical centrifugal forces cancel.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۷ (مجانب غیرصفر $U \\to m_e e/m$).',
    diagramNoteEn: 'See Figure 3.7 (nonzero high-frequency asymptote $m_e e/m$).',
    equationsTex: 'F_0 = m_e e \\omega^2, \\qquad U = \\left(\\frac{m_e e}{m}\\right)\\frac{r^2}{\\sqrt{(1-r^2)^2 + (2\\zeta r)^2}}',
    steps: [
      {
        titleFa: 'گام ۱ — مقیاس جابه‌جایی ذاتی $m_e e / m$:',
        titleEn: 'Step 1 — Characteristic unbalance length $m_e e / m$:',
        tex: '\\frac{m_e e}{m} = \\frac{60 \\times 0.18}{12{,}000} = 0.00090\\;\\text{m} = 0.90\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — در تشدید ($r = 1.0,\\; \\omega = 21.991\\;\\text{rad/s}$):',
        titleEn: 'Step 2 — At resonance ($r = 1.0, \\omega = 21.991\\;\\text{rad/s}$):',
        tex: 'F_{0,a} = 60(0.18)(21.991)^2 = 5223\\;\\text{N} = 5.22\\;\\text{kN}, \\qquad U_a = \\frac{0.90}{2(0.04)} = 11.25\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۳ — در دور بالا ($r = 3.0,\\; \\omega = 65.973\\;\\text{rad/s}$):',
        titleEn: 'Step 3 — At high speed ($r = 3.0, \\omega = 65.973\\;\\text{rad/s}$):',
        tex: 'F_{0,b} = 9 \\times 5.223 = 47.01\\;\\text{kN}, \\qquad U_b = 0.90\\times\\frac{9}{\\sqrt{(-8)^2 + (0.24)^2}} = 0.90(1.1245) = 1.01\\;\\text{mm}',
      },
    ],
    finalAnswerFa: 'در تشدید: $F_0 = 5.22\\;\\text{kN}$ و $U = 11.25\\;\\text{mm}$. در $r=3$: با وجود ۹ برابر شدن نیرو ($F_0 = 47.01\\;\\text{kN}$)، دامنه به $U = 1.01\\;\\text{mm}$ افت می‌کند.',
    finalAnswerEn: 'At $r=1$: $F_0 = 5.22\\;\\text{kN}, U = 11.25\\;\\text{mm}$; at $r=3$: $F_0 = 47.01\\;\\text{kN}$ yet $U = 1.01\\;\\text{mm} \\approx m_e e/m$.',
    interpretationFa: 'در دورهای بسیار بالا دامنه به مقدار ثابت $0.90\\;\\text{mm}$ نزدیک می‌شود اما هرگز صفر نمی‌شود (برخلاف نیروی با دامنه ثابت).',
    interpretationEn: 'Even though force jumps 9-fold at $r=3$, displacement approaches the finite floor $0.90\\;\\text{mm}$.',
  },
  {
    id: 'ex_3_5',
    number: 'مثال ۳.۵',
    part: 5,
    isHypotheticalLabData: true,
    titleFa: 'شناسایی فرکانس طبیعی و میرایی از داده‌های آزمایش هارمونیک فرضی (روش نیم‌توان)',
    titleEn: 'Example 3.5 — System Identification from Hypothetical Harmonic Sweep Data',
    problemStatementFa:
      'در یک آزمایش جاروب هارمونیک با نیروی ثابت (داده‌های زیر صریحاً **فرضی و آموزشی** هستند)، دامنه جابه‌جایی ماندگار یک قاب بتنی در فرکانس‌های نزدیک تشدید ثبت شده است: قله $U_{\\max} = 14.20\\;\\text{mm}$ در $f_r = 4.18\\;\\text{Hz}$ و عبور زاویه فاز از $90^\\circ$ در $f_n = 4.20\\;\\text{Hz}$. دو نقطه با دامنه $0.707 U_{\\max} = 10.04\\;\\text{mm}$ در $f_a = 3.96\\;\\text{Hz}$ و $f_b = 4.42\\;\\text{Hz}$ قرائت شده‌اند. نسبت میرایی $\\zeta$ و سختی استاتیکی $k$ (برای $F_0 = 8.0\\;\\text{kN}$) را برآورد کنید.',
    problemStatementEn:
      'From a **hypothetical educational** constant-force harmonic sweep of a concrete frame: peak $U_{\\max} = 14.20\\;\\text{mm}$ at $f_r = 4.18\\;\\text{Hz}$, $90^\\circ$ phase crossing at $f_n = 4.20\\;\\text{Hz}$, and half-power points ($10.04\\;\\text{mm}$) at $f_a = 3.96\\;\\text{Hz}$ and $f_b = 4.42\\;\\text{Hz}$. Estimate $\\zeta$ and stiffness $k$ for $F_0 = 8.0\\;\\text{kN}$.',
    givenDataFa: ['داده‌های فرضی آزمایش: $f_n = 4.20\\;\\text{Hz}$، $f_r = 4.18\\;\\text{Hz}$، $U_{\\max} = 14.20\\;\\text{mm}$', 'نقاط نیم‌توان فرضی: $f_a = 3.96\\;\\text{Hz}$، $f_b = 4.42\\;\\text{Hz}$، $F_0 = 8.0\\;\\text{kN}$'],
    givenDataEn: ['Hypothetical test readings: $f_n = 4.20\\;\\text{Hz}$, $f_r = 4.18\\;\\text{Hz}$, $U_{\\max} = 14.20\\;\\text{mm}$', 'Half-power readings: $f_a = 3.96\\;\\text{Hz}$, $f_b = 4.42\\;\\text{Hz}$, $F_0 = 8.0\\;\\text{kN}$'],
    assumptionsFa: ['داده‌ها صرفاً فرضی برای تمرین روش هستند؛ پاسخ در محدوده خطی و میرایی کوچک ($\\zeta < 0.15$) بوده و مودهای مجاور تداخل ندارند.'],
    assumptionsEn: ['Data are explicitly hypothetical; linear light damping ($\\zeta < 0.15$) with well-separated modes.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۸ (قرائت $f_a, f_b$ روی تراز $0.707 U_{\\max}$).',
    diagramNoteEn: 'See Figure 3.8 (reading $f_a, f_b$ at the $0.707 U_{\\max}$ level).',
    equationsTex: '\\zeta \\approx \\frac{f_b - f_a}{2 f_n}, \\qquad U_{\\max} = \\frac{F_0 / k}{2\\zeta\\sqrt{1-\\zeta^2}}',
    steps: [
      {
        titleFa: 'گام ۱ — تخمین نسبت میرایی از پهنای باند نیم‌توان:',
        titleEn: 'Step 1 — Estimate damping ratio from half-power bandwidth:',
        tex: '\\zeta \\approx \\frac{4.42 - 3.96}{2 \\times 4.20} = \\frac{0.46}{8.40} = 0.0548 \\; (5.48\\%)',
      },
      {
        titleFa: 'گام ۲ — کنترل سازگاری با شیفت فرکانس قله $f_r / f_n = \\sqrt{1-2\\zeta^2}$:',
        titleEn: 'Step 2 — Cross-check consistency with peak shift $f_r = f_n\\sqrt{1-2\\zeta^2}$:',
        tex: 'f_{r,\\text{pred}} = 4.20\\sqrt{1 - 2(0.0548)^2} = 4.187\\;\\text{Hz} \\approx 4.18\\;\\text{Hz} \\quad (\\text{consistent})',
      },
      {
        titleFa: 'گام ۳ — استخراج سختی جانبی $k$ و جرم مؤثر $m$ از دامنه قله:',
        titleEn: 'Step 3 — Recover lateral stiffness $k$ and effective mass $m$:',
        tex: 'k = \\frac{F_0}{2\\zeta\\sqrt{1-\\zeta^2}\\,U_{\\max}} = \\frac{8.0}{2(0.0548)(0.9985)(0.01420)} = 5148\\;\\text{kN/m}, \\qquad m = \\frac{k}{(2\\pi f_n)^2} = 7.39\\;\\text{t}',
      },
    ],
    finalAnswerFa: '$\\zeta \\approx 5.48\\%$، $f_n = 4.20\\;\\text{Hz}$، $k \\approx 5148\\;\\text{kN/m}$ و $m \\approx 7.39\\;\\text{t}$.',
    finalAnswerEn: '$\\zeta \\approx 5.48\\%$, $f_n = 4.20\\;\\text{Hz}$, $k \\approx 5148\\;\\text{kN/m}$, and $m \\approx 7.39\\;\\text{t}$.',
    interpretationFa: 'در آزمایش‌های واقعی سازه، خطای رزولوشن فرکانسی و نویز محیطی روی $f_a$ و $f_b$ حساسیت بالایی دارد؛ بنابراین همیشه برازش منحنی کامل (Curve Fitting) در کنار روش نیم‌توان توصیه می‌شود.',
    interpretationEn: 'Real field tests suffer from frequency-step resolution and ambient noise; full complex-FRF curve fitting should accompany half-power checks.',
  },
  {
    id: 'ex_3_6',
    number: 'مثال ۳.۶',
    part: 6,
    titleFa: 'محاسبه نیروی منتقل‌شده به دال و بررسی شرط جداسازی ارتعاش (و پارادوکس میرایی)',
    titleEn: 'Example 3.6 — Force Transmissibility, Isolation Design & High-$r$ Damping Effect',
    problemStatementFa:
      'یک چیلر صنعتی به جرم $m = 1200\\;\\text{kg}$ با سرعت کاری $900\\;\\text{rpm}$ ($f = 15.0\\;\\text{Hz}$) نیروی نامتعادل هارمونیک به دامنه $F_0 = 2.40\\;\\text{kN}$ تولید می‌کند. می‌خواهیم آن را روی ۴ فنر جداساز نصب کنیم به‌طوری که حداقل ۸۰٪ از نیرو جداسازی شود ($T_F \\le 0.20$). با فرض $\\zeta = 0.05$، بیشینه سختی مجاز کل $k$ و نشست استاتیکی لازم را بیابید؛ سپس نشان دهید افزایش میرایی به $\\zeta = 0.30$ چه اثری بر $T_F$ دارد.',
    problemStatementEn:
      'An industrial chiller ($m = 1200\\;\\text{kg}$) runs at $900\\;\\text{rpm}$ ($15.0\\;\\text{Hz}$) producing $F_0 = 2.40\\;\\text{kN}$. Design mounts ($\zeta = 0.05$) for at least 80% force isolation ($T_F \\le 0.20$). Find max total stiffness $k$, static deflection, and evaluate $T_F$ if damping increases to $\\zeta = 0.30$.',
    givenDataFa: ['$m = 1200\\;\\text{kg}$، $f = 15.0\\;\\text{Hz}$ ($\\omega = 94.25\\;\\text{rad/s}$)، $F_0 = 2.40\\;\\text{kN}$', 'هدف: $T_F \\le 0.20$، میرایی اولیه $\\zeta_1 = 0.05$، مقایسه با $\\zeta_2 = 0.30$'],
    givenDataEn: ['$m = 1200\\;\\text{kg}$, $f = 15.0\\;\\text{Hz}$ ($\\omega = 94.25\\;\\text{rad/s}$), $F_0 = 2.40\\;\\text{kN}$', 'Target $T_F \\le 0.20$, $\\zeta_1 = 0.05$ vs. $\\zeta_2 = 0.30$'],
    assumptionsFa: ['حرکت عمودی تک‌درجه‌آزادی و دال زیرین صلب نسبت به جداساز.'],
    assumptionsEn: ['Pure vertical SDOF motion on a comparatively rigid floor slab.'],
    diagramNoteFa: 'رجوع به نگاره‌های ۳.۹ و ۳.۱۰ (تأیید $r > \\sqrt{2}$ و افزایش $T_F$ با افزایش $\\zeta$).',
    diagramNoteEn: 'See Figures 3.9 & 3.10 ($r > \\sqrt{2}$ zone and adverse damping effect).',
    equationsTex: 'T_F = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}} \\le 0.20, \\qquad \\Delta_{\\text{st}} = \\frac{mg}{k} = \\frac{g}{\\omega_n^2}',
    steps: [
      {
        titleFa: 'گام ۱ — تعیین حداقل نسبت فرکانسی $r$ برای $T_F = 0.20$ در $\\zeta = 0.05$:',
        titleEn: 'Step 1 — Solve required frequency ratio $r$ for $T_F = 0.20$ at $\\zeta = 0.05$:',
        tex: '\\frac{1 + 0.01 r^2}{(r^2 - 1)^2 + 0.01 r^2} = 0.04 \\implies 0.04(r^2-1)^2 - 0.9996\\cdot 0.01 r^2 - 1 \\approx 0 \\implies r \\ge 2.52',
      },
      {
        titleFa: 'گام ۲ — محاسبه سختی مجاز کل، سختی هر فنر، نشست استاتیکی و نیروی انتقالی:',
        titleEn: 'Step 2 — Compute max stiffness $k$, per-mount stiffness, static deflection, and $F_{T0}$:',
        tex: '\\omega_n \\le \\frac{94.25}{2.52} = 37.40\\;\\text{rad/s} \\implies k \\le m\\omega_n^2 = 1679\\;\\text{kN/m} \\; (420\\;\\text{kN/m/mount}), \\quad \\Delta_{\\text{st}} = \\frac{9.81}{37.40^2} = 7.01\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۳ — ارزیابی پارادوکس میرایی با افزایش $\\zeta$ به $0.30$ در همان $r = 2.52$:',
        titleEn: 'Step 3 — Check adverse damping impact at $\\zeta = 0.30$ and $r = 2.52$:',
        tex: 'T_F(2.52,\\, 0.30) = \\frac{\\sqrt{1 + (1.512)^2}}{\\sqrt{(5.350)^2 + (1.512)^2}} = \\frac{1.813}{5.560} = 0.326 \\implies F_{T0} = 0.782\\;\\text{kN} \\; (+63\\% \\text{ worse!})',
      },
    ],
    finalAnswerFa: 'لازم است $r \\ge 2.52$، $k \\le 1679\\;\\text{kN/m}$ ($\\Delta_{\\text{st}} \\ge 7.0\\;\\text{mm}$) که نیروی انتقالی را به $0.48\\;\\text{kN}$ کاهش می‌دهد. افزایش $\\zeta$ به $0.30$ نیروی انتقالی را ۶۳٪ افزایش داده و به $0.782\\;\\text{kN}$ می‌رساند!',
    finalAnswerEn: 'Need $r \\ge 2.52$, $k \\le 1679\\;\\text{kN/m}$ ($F_{T0}=0.48\\;\\text{kN}$). Raising $\\zeta$ to $0.30$ worsens $T_F$ to $0.326$ ($F_{T0}=0.782\\;\\text{kN}$, +63% higher!).',
    interpretationFa: 'در جداسازی تجهیزات پرسرعت، میرایی زیاد دشمن بازده جداسازی است؛ فنرهای فولادی کم‌میرا همراه با محدودکننده ضربه راه‌اندازی بهترین عملکرد را دارند.',
    interpretationEn: 'High viscous damping severely undermines isolation at $r > \\sqrt{2}$; low-damped springs with startup snubbers achieve superior performance.',
  },
  {
    id: 'ex_3_7',
    number: 'مثال ۳.۷',
    part: 7,
    titleFa: 'تحریک هارمونیک پایه و طراحی شتاب‌سنج در برابر جداسازی تجهیزات دقیق',
    titleEn: 'Example 3.7 — Base Excitation Transmissibilities & Accelerometer Bandwidth Check',
    problemStatementFa:
      'یک میز نوری حساس به جرم $m = 400\\;\\text{kg}$ روی پایه جداساز با فرکانس طبیعی $f_n = 2.0\\;\\text{Hz}$ و $\\zeta = 0.10$ قرار دارد و کف آزمایشگاه تحت ارتعاش هارمونیک با $f = 6.0\\;\\text{Hz}$ و دامنه جابه‌جایی $u_{g0} = 0.80\\;\\text{mm}$ می‌لرزد. (الف) جابه‌جایی مطلق میز $U^t$، جابه‌جایی نسبی جداساز $U$ و شتاب مطلق میز $\\ddot{U}^t$ را بیابید. (ب) اگر شتاب‌سنجی با $f_{n,\\text{acc}} = 40\\;\\text{Hz}$ و $\\zeta_{\\text{acc}} = 0.70$ روی کف نصب شود، درصد خطای قرائت آن در $6.0\\;\\text{Hz}$ چقدر است؟',
    problemStatementEn:
      'An optical table ($m=400\\;\\text{kg}$, $f_n=2.0\\;\\text{Hz}$, $\\zeta=0.10$) sits on a floor vibrating at $f=6.0\\;\\text{Hz}$ with $u_{g0}=0.80\\;\\text{mm}$. (a) Find $U^t$, relative $U$, and absolute acceleration $\\ddot{U}^t$. (b) Check amplitude error of an accelerometer ($f_{n,\\text{acc}}=40\\;\\text{Hz}$, $\\zeta_{\\text{acc}}=0.70$) measuring this $6.0\\;\\text{Hz}$ floor motion.',
    givenDataFa: ['میز جداساز: $f_n = 2.0\\;\\text{Hz}$، $\\zeta = 0.10$، تحریک کف: $f = 6.0\\;\\text{Hz}$، $u_{g0} = 0.80\\;\\text{mm}$', 'شتاب‌سنج: $f_{n,\\text{acc}} = 40\\;\\text{Hz}$، $\\zeta_{\\text{acc}} = 0.70$'],
    givenDataEn: ['Table: $f_n=2.0\\;\\text{Hz}$, $\\zeta=0.10$; Floor: $f=6.0\\;\\text{Hz}$, $u_{g0}=0.80\\;\\text{mm}$', 'Accelerometer: $f_{n,\\text{acc}}=40\\;\\text{Hz}$, $\\zeta_{\\text{acc}}=0.70$'],
    assumptionsFa: ['پاسخ هارمونیک ماندگار و رفتار خطی جداساز و حسگر.'],
    assumptionsEn: ['Linear steady-state harmonic response of both isolator and sensor.'],
    diagramNoteFa: 'رجوع به نگاره‌های ۳.۱۱ و ۳.۱۲.',
    diagramNoteEn: 'See Figures 3.11 and 3.12.',
    equationsTex: 'T_{\\text{abs}} = T_{\\text{acc}} = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}, \\qquad T_{\\text{rel}} = r^2 R_d',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه $r$ میز و ضرایب انتقال مطلق و نسبی:',
        titleEn: 'Step 1 — Table ratio $r$ and transmissibilities:',
        tex: 'r = \\frac{6.0}{2.0} = 3.0, \\quad 2\\zeta r = 0.60 \\implies T_{\\text{abs}} = \\frac{\\sqrt{1+0.36}}{\\sqrt{64+0.36}} = 0.1453, \\quad T_{\\text{rel}} = \\frac{9}{\\sqrt{64.36}} = 1.1219',
      },
      {
        titleFa: 'گام ۲ — مقادیر جابه‌جایی مطلق، نسبی و شتاب مطلق میز:',
        titleEn: 'Step 2 — Absolute displacement, relative stroke, and absolute acceleration:',
        tex: 'U^t = 0.1453(0.80) = 0.116\\;\\text{mm}, \\quad U = 1.1219(0.80) = 0.898\\;\\text{mm}, \\quad \\ddot{U}^t = 0.1453(2\\pi\\cdot 6)^2(0.0008) = 0.165\\;\\text{m/s}^2',
      },
      {
        titleFa: 'گام ۳ — دقت قرائت شتاب‌سنج در $r_{\\text{acc}} = 6/40 = 0.15$ و $\\zeta_{\\text{acc}} = 0.70$:',
        titleEn: 'Step 3 — Accelerometer fidelity at $r_{\\text{acc}} = 0.15, \\zeta = 0.70$:',
        tex: 'R_{d,\\text{acc}} = \\frac{1}{\\sqrt{(1-0.15^2)^2 + (2\\times 0.70\\times 0.15)^2}} = \\frac{1}{\\sqrt{0.9555 + 0.0441}} = 1.0002 \\implies \\text{Error} = +0.02\\%',
      },
    ],
    finalAnswerFa: '$U^t = 0.116\\;\\text{mm}$ (کاهش ۸۵.۵٪ لرزش میز)، تغییرمکان نسبی جداساز $U = 0.898\\;\\text{mm}$، شتاب مطلق $\\ddot{U}^t = 0.165\\;\\text{m/s}^2$؛ خطای شتاب‌سنج تنها $0.02\\%$ است.',
    finalAnswerEn: '$U^t = 0.116\\;\\text{mm}$ (85.5% reduction), $U = 0.898\\;\\text{mm}$, $\\ddot{U}^t = 0.165\\;\\text{m/s}^2$; accelerometer error is just $0.02\\%$.',
    interpretationFa: 'دقت کنید که در حالی که میز ۸۵.۵٪ آرام‌تر از کف است، خود فنر جداساز حتی کمی بیشتر از دامنه کف ($0.898 > 0.80\\;\\text{mm}$) جابه‌جا می‌شود — این دقیقاً همان منطق فاصله درز انقطاع در ساختمان‌های پایه‌جداساز است.',
    interpretationEn: 'While the table enjoys 85.5% isolation, the isolator itself strokes $0.898\\;\\text{mm} > u_{g0}$—the exact physics governing seismic moat clearances.',
  },
  {
    id: 'ex_3_8',
    number: 'مثال ۳.۸',
    part: 9,
    titleFa: 'محاسبه انرژی تلف‌شده ویسکوز، توان اتلافی و میرایی ویسکوز معادل از آزمایش چرخه‌ای',
    titleEn: 'Example 3.8 — Viscous Energy Loss per Cycle & Equivalent Viscous Damping',
    problemStatementFa:
      '(الف) یک سیستم با $k = 5000\\;\\text{kN/m}$، $c = 40\\;\\text{kN}\\cdot\\text{s/m}$ و $m = 20\\;\\text{t}$ تحت ارتعاش هارمونیک ماندگار با دامنه $U = 25\\;\\text{mm}$ در فرکانس $\\omega = 15\\;\\text{rad/s}$ نوسان می‌کند. انرژی تلف‌شده در هر چرخه و توان اوج اتلافی را بیابید. (ب) در یک آزمایش چرخه‌ای فرضی روی یک جداساز لاستیکی در دامنه $U = 100\\;\\text{mm}$ و سختی مؤثر $k_{\\text{eff}} = 1200\\;\\text{kN/m}$، مساحت حلقه هیسترزیس $E_D = 11.31\\;\\text{kJ}$ اندازه‌گیری شده است؛ $\\zeta_{\\text{eq}}$ را محاسبه کنید.',
    problemStatementEn:
      '(a) An SDOF rig ($k=5000\\;\\text{kN/m}$, $c=40\\;\\text{kN}\\cdot\\text{s/m}$, $m=20\\;\\text{t}$) oscillates at $U=25\\;\\text{mm}$ and $\\omega=15\\;\\text{rad/s}$; find cycle energy loss and peak power. (b) A hypothetical cyclic test on an isolator ($k_{\\text{eff}}=1200\\;\\text{kN/m}$, $U=100\\;\\text{mm}$) yields loop area $E_D=11.31\\;\\text{kJ}$; find $\\zeta_{\\text{eq}}$.',
    givenDataFa: ['بخش (الف): $c = 40{,}000\\;\\text{N}\\cdot\\text{s/m}$، $\\omega = 15\\;\\text{rad/s}$، $U = 0.025\\;\\text{m}$', 'بخش (ب) (آزمایش فرضی): $k_{\\text{eff}} = 1200\\;\\text{kN/m}$، $U = 0.10\\;\\text{m}$، $E_D = 11.31\\;\\text{kJ}$'],
    givenDataEn: ['(a) $c = 40{,}000\\;\\text{N}\\cdot\\text{s/m}$, $\\omega = 15\\;\\text{rad/s}$, $U = 0.025\\;\\text{m}$', '(b) Hypothetical test: $k_{\\text{eff}}=1200\\;\\text{kN/m}$, $U=0.10\\;\\text{m}$, $E_D=11.31\\;\\text{kJ}$'],
    assumptionsFa: ['پاسخ ماندگار با دامنه ثابت در یک چرخه کامل.'],
    assumptionsEn: ['Constant-amplitude steady-state cycle.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۱۴ (بیضی هیسترزیس و انرژی کرنشی $E_{So}$).',
    diagramNoteEn: 'See Figure 3.14 (hysteresis loop area and peak strain energy $E_{So}$).',
    equationsTex: '\\Delta E = \\pi c \\omega U^2, \\qquad P_{d,\\max} = c\\omega^2 U^2, \\qquad \\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}',
    steps: [
      {
        titleFa: 'گام ۱ — انرژی تلف‌شده و توان اوج بخش (الف):',
        titleEn: 'Step 1 — Viscous cycle energy and peak damping power for (a):',
        tex: '\\Delta E = \\pi (40{,}000)(15)(0.025)^2 = 1178.1\\;\\text{J} = 1.178\\;\\text{kJ/cycle}, \\qquad P_{d,\\max} = 40{,}000(15)^2(0.025)^2 = 5625\\;\\text{W} = 5.625\\;\\text{kW}',
      },
      {
        titleFa: 'گام ۲ — انرژی کرنشی بیشینه و میرایی ویسکوز معادل جداساز در بخش (ب):',
        titleEn: 'Step 2 — Strain energy $E_{So}$ and equivalent damping $\\zeta_{\\text{eq}}$ for (b):',
        tex: 'E_{So} = \\frac{1}{2} k_{\\text{eff}} U^2 = \\frac{1}{2}(1200)(0.10)^2 = 6.00\\;\\text{kJ} \\implies \\zeta_{\\text{eq}} = \\frac{11.31}{4\\pi(6.00)} = 0.1500 \\; (15.0\\%)',
      },
    ],
    finalAnswerFa: 'بخش (الف): $\\Delta E = 1.178\\;\\text{kJ}$ در هر چرخه و $P_{d,\\max} = 5.625\\;\\text{kW}$. بخش (ب): $\\zeta_{\\text{eq}} = 15.0\\%$.',
    finalAnswerEn: '(a) $\\Delta E = 1.178\\;\\text{kJ/cycle}$, $P_{d,\\max} = 5.625\\;\\text{kW}$; (b) $\\zeta_{\\text{eq}} = 15.0\\%$.',
    interpretationFa: 'جداسازهای لاستیکی با هسته سربی (LRB) معمولاً $\\zeta_{\\text{eq}}$ بین ۱۵٪ تا ۳۰٪ تولید می‌کنند، اما این عدد وابسته به دامنه تغییرمکان طراحی $U$ است.',
    interpretationEn: 'Lead-rubber bearings typically deliver $\\zeta_{\\text{eq}} \\approx 15\\%\\text{–}30\\%$, though this equivalent ratio depends on the target displacement amplitude $U$.',
  },
  {
    id: 'ex_3_9',
    number: 'مثال ۳.۹',
    part: 12,
    titleFa: 'تحلیل سیستم با اصطکاک خشک کولنی تحت تحریک هارمونیک و کنترل مرز تشدید نامحدود',
    titleEn: 'Example 3.9 — Coulomb Friction Harmonic Response & Resonant Blow-Up Criterion',
    problemStatementFa:
      'بلوکی به وزن $W = 50\\;\\text{kN}$ روی سطحی با ضریب اصطکاک خشک $\\mu = 0.12$ به فنری با سختی $k = 2000\\;\\text{kN/m}$ متصل است و تحت نیروی هارمونیک $p(t) = F_0\\sin(\\omega t)$ با $F_0 = 10.0\\;\\text{kN}$ قرار می‌گیرد. (الف) آیا در تشدید ($r=1$) اصطکاک کولنی می‌تواند دامنه را محدود نگه دارد؟ (ب) در $r = 0.75$ دامنه تقریبی ماندگار $U$ و میرایی ویسکوز معادل $\\zeta_{\\text{eq}}$ را بیابید.',
    problemStatementEn:
      'A $W=50\\;\\text{kN}$ block slides on a dry surface ($\\mu=0.12$) attached to a spring ($k=2000\\;\\text{kN/m}$) under $F_0=10.0\\;\\text{kN}$. (a) Can Coulomb friction bound resonance at $r=1$? (b) Estimate steady-state amplitude $U$ and $\\zeta_{\\text{eq}}$ at $r=0.75$.',
    givenDataFa: ['$W = N = 50\\;\\text{kN}$، $\\mu = 0.12 \\Rightarrow F_f = \\mu N = 6.0\\;\\text{kN}$', '$k = 2000\\;\\text{kN/m}$، $F_0 = 10.0\\;\\text{kN}$، $r = 0.75$'],
    givenDataEn: ['$N = 50\\;\\text{kN}$, $\\mu = 0.12 \\Rightarrow F_f = 6.0\\;\\text{kN}$', '$k = 2000\\;\\text{kN/m}$, $F_0 = 10.0\\;\\text{kN}$, $r = 0.75$'],
    assumptionsFa: ['حرکت لغزشی پیوسته و معتبر بودن تقریب تعادل انرژی هارمونیک ($4\\mu N / (\\pi F_0) < 1$).'],
    assumptionsEn: ['Continuous sliding motion; harmonic energy-balance approximation valid.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۱۵ (مقایسه حلقه مستطیلی کولنی با بیضی ویسکوز).',
    diagramNoteEn: 'See Figure 3.15 (rectangular Coulomb loop vs. viscous ellipse).',
    equationsTex: '\\text{Unbounded if } F_0 > \\frac{4}{\\pi}\\mu N, \\qquad U \\approx \\frac{F_0}{k}\\frac{\\sqrt{1 - (4\\mu N / \\pi F_0)^2}}{|1-r^2|}',
    steps: [
      {
        titleFa: 'گام ۱ — بررسی شرط بحرانی تشدید کولنی:',
        titleEn: 'Step 1 — Check critical Coulomb resonance bound:',
        tex: '\\frac{4}{\\pi}\\mu N = 1.2732 \\times 6.0 = 7.639\\;\\text{kN} < F_0 = 10.0\\;\\text{kN} \\implies \\text{Unbounded at } r = 1!',
      },
      {
        titleFa: 'گام ۲ — محاسبه دامنه تقریبی ماندگار در $r = 0.75$:',
        titleEn: 'Step 2 — Approximate steady-state amplitude at $r = 0.75$:',
        tex: '\\frac{4\\mu N}{\\pi F_0} = 0.7639, \\quad u_{\\text{st}} = \\frac{10}{2000} = 5.0\\;\\text{mm} \\implies U = 5.0\\frac{\\sqrt{1 - 0.7639^2}}{|1 - 0.75^2|} = 5.0\\frac{0.6453}{0.4375} = 7.37\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۳ — انرژی تلف‌شده در یک چرخه و میرایی معادل $\\zeta_{\\text{eq}}$:',
        titleEn: 'Step 3 — Cycle energy loss and equivalent viscous damping:',
        tex: 'E_D = 4(6.0)(0.00737) = 0.177\\;\\text{kJ}, \\qquad \\zeta_{\\text{eq}} = \\frac{2\\mu N}{\\pi k r U} = \\frac{2(6.0)}{\\pi(2000)(0.75)(0.00737)} = 0.345',
      },
    ],
    finalAnswerFa: 'در تشدید $r=1$ چون $10.0 > 7.64\\;\\text{kN}$ است، دامنه نامحدود رشد می‌کند. در $r=0.75$ دامنه تقریبی $U \\approx 7.37\\;\\text{mm}$ و $\\zeta_{\\text{eq}} \\approx 34.5\\%$ است.',
    finalAnswerEn: 'Unbounded at $r=1$ ($10.0 > 7.64\\;\\text{kN}$). At $r=0.75$, $U \\approx 7.37\\;\\text{mm}$ and $\\zeta_{\\text{eq}} \\approx 34.5\\%$.',
    interpretationFa: 'در میراگرهای اصطکاکی واقعی، همواره حضور میرایی ذاتی ویسکوز سازه یا افزایش نیروی لغزش مانع گریز بی‌نهایت می‌شود، اما طراح باید نسبت $F_0/(\\mu N)$ را دقیق کنترل کند.',
    interpretationEn: 'Real structures rely on supplemental viscous/hysteretic damping to prevent resonant runaway whenever $F_0 > (4/\\pi)\\mu N$.',
  },
  {
    id: 'ex_3_10',
    number: 'مثال ۳.۱۰',
    part: 13,
    titleFa: 'محاسبه مرحله‌به‌مرحله ضرایب سری فوریه برای یک نیروی تناوبی پالسی قطعه‌ای',
    titleEn: 'Example 3.10 — Step-by-Step Fourier Series of a Piecewise Periodic Force',
    problemStatementFa:
      'نیروی تناوبی نامتقارن یک دستگاه پرس ضربه‌ای با دوره تناوب $T_p = 0.40\\;\\text{s}$ به‌صورت زیر تعریف می‌شود: برای $0 < t < T_p/2$ برابر $p(t) = +P_0 = 20\\;\\text{kN}$ و برای $T_p/2 < t < T_p$ برابر $p(t) = 0$. ضرایب $a_0, a_n, b_n$ و سه جمله اول غیرصفر سری فوریه را استخراج کنید.',
    problemStatementEn:
      'A stamping press applies a periodic pulse ($T_p = 0.40\\;\\text{s}$): $p(t) = 20\\;\\text{kN}$ on $(0, T_p/2)$ and $0$ on $(T_p/2, T_p)$. Derive $a_0, a_n, b_n$ and the first three nonzero harmonics.',
    givenDataFa: ['$P_0 = 20\\;\\text{kN}$، $T_p = 0.40\\;\\text{s} \\Rightarrow \\omega_0 = 2\\pi/0.40 = 15.708\\;\\text{rad/s}$ ($f_0 = 2.50\\;\\text{Hz}$)'],
    givenDataEn: ['$P_0 = 20\\;\\text{kN}$, $T_p = 0.40\\;\\text{s} \\Rightarrow \\omega_0 = 15.708\\;\\text{rad/s}$ ($2.50\\;\\text{Hz}$)'],
    assumptionsFa: ['تابع تناوبی با شرایط دیریکله؛ همگرایی در نقطه پرش به مقدار میانی $P_0/2$.'],
    assumptionsEn: ['Dirichlet periodic function converging to midpoint $P_0/2$ at jumps.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۱۶ (مشابه موج مربعی شیفت‌یافته به بالا به اندازه $P_0/2$).',
    diagramNoteEn: 'See Figure 3.16 (identical to a square wave shifted upward by $P_0/2$).',
    equationsTex: 'a_0 = \\frac{2}{T_p}\\int_0^{T_p} p(t)\\,dt, \\qquad a_n = \\frac{2}{T_p}\\int_0^{T_p} p(t)\\cos(n\\omega_0 t)\\,dt, \\qquad b_n = \\frac{2}{T_p}\\int_0^{T_p} p(t)\\sin(n\\omega_0 t)\\,dt',
    steps: [
      {
        titleFa: 'گام ۱ — مؤلفه میانگین (ثابت استاتیکی) $a_0/2$:',
        titleEn: 'Step 1 — Static mean component $a_0/2$:',
        tex: 'a_0 = \\frac{2}{T_p}\\int_0^{T_p/2} P_0\\,dt = P_0 = 20\\;\\text{kN} \\implies \\frac{a_0}{2} = 10.0\\;\\text{kN}',
      },
      {
        titleFa: 'گام ۲ — محاسبه ضرایب کسینوسی $a_n$ (صفرشدن کامل به دلیل تقارن فرد حول میانگین $P_0/2$):',
        titleEn: 'Step 2 — Cosine coefficients $a_n$ (vanish by odd symmetry about mean $P_0/2$):',
        tex: 'a_n = \\frac{2P_0}{T_p}\\left[\\frac{\\sin(n\\omega_0 t)}{n\\omega_0}\\right]_0^{T_p/2} = \\frac{P_0}{n\\pi}\\sin(n\\pi) = 0 \\quad (\\forall n \\ge 1)',
      },
      {
        titleFa: 'گام ۳ — محاسبه ضرایب سینوسی $b_n$ (فقط هارمونیک‌های فرد باقی می‌مانند):',
        titleEn: 'Step 3 — Sine coefficients $b_n$ (only odd harmonics survive):',
        tex: 'b_n = \\frac{2P_0}{T_p}\\left[-\\frac{\\cos(n\\omega_0 t)}{n\\omega_0}\\right]_0^{T_p/2} = \\frac{P_0}{n\\pi}(1 - \\cos n\\pi) = \\begin{cases} \\dfrac{2P_0}{n\\pi} & n \\text{ odd} \\\\ 0 & n \\text{ even} \\end{cases}',
      },
    ],
    finalAnswerFa: '$p(t) = 10.0 + 12.732\\sin(\\omega_0 t) + 4.244\\sin(3\\omega_0 t) + 2.546\\sin(5\\omega_0 t) + \\cdots\\;\\text{kN}$ با $\\omega_0 = 15.71\\;\\text{rad/s}$.',
    finalAnswerEn: '$p(t) = 10.0 + 12.732\\sin(\\omega_0 t) + 4.244\\sin(3\\omega_0 t) + 2.546\\sin(5\\omega_0 t) + \\cdots\\;\\text{kN}$.',
    interpretationFa: 'تشخیص اینکه $p(t) - P_0/2$ یک تابع فرد است، محاسبه $a_n=0$ را بدون هیچ انتگرال‌گیری به ما می‌دهد و از خطاهای محاسباتی جلوگیری می‌کند.',
    interpretationEn: 'Recognizing odd symmetry around the mean $P_0/2$ immediately proves $a_n = 0$ without integration.',
  },
  {
    id: 'ex_3_11',
    number: 'مثال ۳.۱۱',
    part: 14,
    titleFa: 'پاسخ ماندگار سازه خطی به نیروی تناوبی مثال ۳.۱۰ و رخداد تشدید در هارمونیک سوم!',
    titleEn: 'Example 3.11 — Periodic SDOF Superposition & 3rd-Harmonic Resonance',
    problemStatementFa:
      'نیروی پالسی مثال ۳.۱۰ ($f_0 = 2.50\\;\\text{Hz}$) به دال خطی یک کارگاه با $k = 4000\\;\\text{kN/m}$، بسامد طبیعی $f_n = 7.50\\;\\text{Hz}$ و میرایی $\\zeta = 0.04$ وارد می‌شود. پاسخ ماندگار هر یک از مؤلفه‌های ثابت، هارمونیک اول، سوم و پنجم را بیابید و توضیح دهید کدام هارمونیک بر پاسخ مسلط است.',
    problemStatementEn:
      'The periodic press force from Example 3.10 ($f_0 = 2.50\\;\\text{Hz}$) drives a linear floor ($k = 4000\\;\\text{kN/m}$, $f_n = 7.50\\;\\text{Hz}$, $\\zeta = 0.04$). Find the steady-state response of the static term and harmonics $n=1, 3, 5$ and identify the dominant component.',
    givenDataFa: ['$f_0 = 2.50\\;\\text{Hz}$، $f_n = 7.50\\;\\text{Hz} \\Rightarrow r_1 = 2.50/7.50 = 1/3$', '$k = 4000\\;\\text{kN/m}$، $\\zeta = 0.04$، $a_0/2=10\\;\\text{kN}$، $b_1=12.732$، $b_3=4.244$، $b_5=2.546\\;\\text{kN}$'],
    givenDataEn: ['$r_1 = f_0/f_n = 1/3$, $k = 4000\\;\\text{kN/m}$, $\\zeta = 0.04$', '$a_0/2=10\\;\\text{kN}$, $b_1=12.732$, $b_3=4.244$, $b_5=2.546\\;\\text{kN}$'],
    assumptionsFa: ['دال خطی الاستیک باقی می‌ماند تا اصل برهم‌نهی معتبر باشد.'],
    assumptionsEn: ['Linear elastic slab ensuring exact validity of superposition.'],
    diagramNoteFa: 'رجوع به نگاره ۳.۱۷ (غلبه چشمگیر هارمونیک سوم در $r_1 = 1/3$).',
    diagramNoteEn: 'See Figure 3.17 (3rd harmonic dominating at $r_1 = 1/3$).',
    equationsTex: 'u_p(t) = \\frac{a_0}{2k} + \\sum_{n=1,3,5,\\dots} \\frac{b_n}{k} R_d(n r_1, \\zeta)\\sin(n\\omega_0 t - \\phi_n)',
    steps: [
      {
        titleFa: 'گام ۱ — پاسخ استاتیکی میانگین ($n=0$) و هارمونیک اول ($r_1 = 1/3$):',
        titleEn: 'Step 1 — Static mean ($n=0$) and 1st harmonic ($r_1 = 1/3$):',
        tex: 'u_0 = \\frac{10}{4000} = 2.50\\;\\text{mm}, \\qquad R_d(1/3) = \\frac{1}{\\sqrt{(8/9)^2 + (0.0267)^2}} = 1.124 \\implies U_1 = \\frac{12.732}{4000}(1.124) = 3.58\\;\\text{mm}, \\; \\phi_1 = 1.7^\\circ',
      },
      {
        titleFa: 'گام ۲ — هارمونیک سوم ($r_3 = 3 \\times 1/3 = 1.000$ — تشدید دقیق!):',
        titleEn: 'Step 2 — 3rd harmonic ($r_3 = 1.000$ — exact resonance!):',
        tex: 'R_d(1.0) = \\frac{1}{2(0.04)} = 12.50 \\implies U_3 = \\frac{4.244}{4000}(12.50) = 13.26\\;\\text{mm}, \\quad \\phi_3 = 90.0^\\circ',
      },
      {
        titleFa: 'گام ۳ — هارمونیک پنجم ($r_5 = 5/3 = 1.667$ — تضعیف فراتشدیدی):',
        titleEn: 'Step 3 — 5th harmonic ($r_5 = 5/3 = 1.667$ — super-resonant attenuation):',
        tex: 'R_d(5/3) = \\frac{1}{\\sqrt{(-16/9)^2 + (0.133)^2}} = 0.561 \\implies U_5 = \\frac{2.546}{4000}(0.561) = 0.36\\;\\text{mm}, \\quad \\phi_5 = 175.7^\\circ',
      },
    ],
    finalAnswerFa: '$u_p(t) \\approx 2.50 + 3.58\\sin(\\omega_0 t - 1.7^\\circ) + 13.26\\sin(3\\omega_0 t - 90^\\circ) + 0.36\\sin(5\\omega_0 t - 175.7^\\circ)\\;\\text{mm}$. هارمونیک سوم با $13.26\\;\\text{mm}$ کاملاً غالب است.',
    finalAnswerEn: '$u_p(t) \\approx 2.50 + 3.58\\sin(\\omega_0 t - 1.7^\\circ) + 13.26\\sin(3\\omega_0 t - 90^\\circ) + 0.36\\sin(5\\omega_0 t - 175.7^\\circ)\\;\\text{mm}$ ($n=3$ dominates).',
    interpretationFa: 'اگر مهندس فقط بسامد پایه $2.5\\;\\text{Hz}$ را با $7.5\\;\\text{Hz}$ مقایسه می‌کرد، به اشتباه گمان می‌کرد سیستم دور از تشدید است؛ در حالی که هارمونیک سوم تغییرمکانی تقریباً ۴ برابر هارمونیک اول ایجاد می‌کند!',
    interpretationEn: 'Checking only the fundamental ($2.5$ vs. $7.5\\;\\text{Hz}$) would completely miss a 3rd-harmonic resonance nearly 4× larger than the fundamental response.',
  },
  {
    id: 'ex_3_12',
    number: 'مثال ۳.۱۲',
    part: 11,
    titleFa: 'مقایسه پاسخ میرایی مستقل از نرخ ($\\eta$) با میرایی ویسکوز ($\\zeta$) در خارج از تشدید',
    titleEn: 'Example 3.12 — Rate-Independent ($\\eta$) vs. Viscous ($\\zeta$) Off-Resonance Comparison',
    problemStatementFa:
      'یک قاب فولادی دارای ضریب اتلاف سازه‌ای $\\eta = 0.10$ است. اگر آن را با یک مدل ویسکوز معادل در تشدید ($\\zeta = \\eta/2 = 0.05$) جایگزین کنیم، تفاوت ضریب بزرگنمایی $R_d$ و انرژی تلف‌شده در یک چرخه را در دو نسبت فرکانسی $r = 1.0$ و $r = 2.0$ (برای دامنه یکسان $U$) مقایسه کنید.',
    problemStatementEn:
      'A steel frame has structural loss factor $\\eta = 0.10$, approximated by resonance-matched viscous damping $\\zeta = \\eta/2 = 0.05$. Compare $R_d$ and cycle energy loss (at equal $U$) at $r = 1.0$ and $r = 2.0$.',
    givenDataFa: ['$\\eta = 0.10$، مدل ویسکوز معادل در تشدید: $\\zeta = 0.05$', 'دو نقطه ارزیابی: $r = 1.0$ و $r = 2.0$'],
    givenDataEn: ['$\\eta = 0.10$, resonance-matched $\\zeta = 0.05$', 'Evaluated at $r = 1.0$ and $r = 2.0$'],
    assumptionsFa: ['پاسخ هارمونیک ماندگار با دامنه $U$ یکسان برای مقایسه انرژی.'],
    assumptionsEn: ['Steady-state harmonic motion at equal amplitude $U$.'],
    diagramNoteFa: 'رجوع به جدول ۳.۸.',
    diagramNoteEn: 'See Table 3.8.',
    equationsTex: 'R_{d,\\eta} = \\frac{1}{\\sqrt{(1-r^2)^2 + \\eta^2}}, \\qquad \\frac{E_{D,\\text{viscous}}}{E_{D,\\eta}} = \\frac{2\\pi\\zeta r k U^2}{\\pi\\eta k U^2} = r',
    steps: [
      {
        titleFa: 'گام ۱ — مقایسه در تشدید ($r = 1.0$):',
        titleEn: 'Step 1 — Comparison at resonance ($r = 1.0$):',
        tex: 'R_{d,\\eta}(1) = \\frac{1}{0.10} = 10.0, \\quad R_{d,\\zeta}(1) = \\frac{1}{2(0.05)} = 10.0, \\qquad \\frac{E_{D,\\text{visc}}}{E_{D,\\eta}} = 1.00 \\; (\\text{identical})',
      },
      {
        titleFa: 'گام ۲ — مقایسه در فراتشدید ($r = 2.0$):',
        titleEn: 'Step 2 — Comparison at $r = 2.0$:',
        tex: 'R_{d,\\eta}(2) = \\frac{1}{\\sqrt{9 + 0.01}} = 0.3331, \\quad R_{d,\\zeta}(2) = \\frac{1}{\\sqrt{9 + 0.04}} = 0.3326, \\qquad \\frac{E_{D,\\text{visc}}}{E_{D,\\eta}} = 2.00 \\; (2\\times \\text{ energy!})',
      },
    ],
    finalAnswerFa: 'در $r=1$ هر دو مدل یکسان‌اند؛ در $r=2$ دامنه $R_d$ تقریباً یکسان ($0.333$) اما مدل ویسکوز ۲ برابر مدل مستقل از نرخ انرژی تلف می‌کند.',
    finalAnswerEn: 'Identical at $r=1$; at $r=2$ amplitudes match closely ($0.333$) while viscous damping predicts 2× the cycle energy loss.',
    interpretationFa: 'همین خطای ۲ برابری در انرژی اتلافی دور از تشدید توضیح می‌دهد چرا در تحلیل مودال، نسبت میرایی ویسکوز برای هر مود جداگانه تعریف می‌شود نه یک ضریب $c$ واحد.',
    interpretationEn: 'This off-resonance energy discrepancy explains why earthquake engineering specifies modal damping ratios $\\zeta_n$ per mode rather than a single frequency-dependent dashpot.',
  },
];

export const CH03_SEISMIC_BRIDGE: readonly Ch03SeismicBridgeItem[] = [
  {
    id: 'sb3_1',
    number: 1,
    questionFa: 'چرا شناخت پدیده تشدید در مهندسی زلزله حیاتی است (مثل زلزله ۱۹۸۵ مکزیکوسیتی)؟',
    questionEn: 'Why Is Resonance Crucial in Earthquake Engineering (e.g., 1985 Mexico City)?',
    answerFa:
      'هنگامی که امواج زلزله از لایه‌های خاک نرم و عمیق عبور می‌کنند (مانند بستر دریاچه قدیمی مکزیکوسیتی با دوره تناوب غالب $T_g \\approx 2.0\\;\\text{s}$)، حرکت سطح زمین حالتی شبه‌هارمونیک پیدا می‌کند. ساختمان‌های ۶ تا ۱۵ طبقه که دوره تناوب طبیعی آن‌ها نیز نزدیک ۲ ثانیه بود، وارد شبه-تشدید شدند و خسارت فاجعه‌بار دیدند، در حالی که سازه‌های بسیار کوتاه و بسیار بلند مجاور سالم ماندند.',
    answerEn:
      'Soft alluvial basins filter bedrock shaking into narrow-band, quasi-harmonic surface waves (e.g., $T_g \\approx 2.0\\;\\text{s}$ in 1985 Mexico City). Mid-rise buildings matching that period experienced severe quasi-resonance while shorter and taller neighbors survived.',
    caveatFa: 'توجه: زلزله واقعی یک موج سینوسی بی‌نهایت نیست؛ مدت زمان محدود زلزله معمولاً مانع رسیدن به پاسخ ماندگار کامل $1/(2\\zeta)$ می‌شود، اما همین چند چرخه هم‌فرکانس برای تسلیم و فروریزش کافی است.',
    caveatEn: 'Caveat: Real earthquakes have finite duration and broadband content, so steady-state $1/(2\\zeta)$ is rarely reached completely—yet even 4–6 resonant cycles can induce collapse.',
    keyEquationTex: 'T_n \\approx T_g \\implies r = \\frac{T_n}{T_g} \\approx 1 \\; (\\text{Quasi-Resonance Risk})',
  },
  {
    id: 'sb3_2',
    number: 2,
    questionFa: 'چرا مقایسه فرکانس تحریک و فرکانس طبیعی سازه نخستین گام طراحی لرزه‌ای است؟',
    questionEn: 'Why Must Site/Excitation Frequency Always Be Compared Against Structural $\\omega_n$?',
    answerFa:
      'پاسخ سازه هرگز تنها تابع بزرگی نیرو یا شتاب حداکثر زمین (PGA) نیست؛ بلکه تابع نسبت $r = \\omega/\\omega_n = T_n/T_f$ است. سازه‌ای با سختی بسیار زیاد روی خاک سخت می‌تواند به قله طیف شتاب بیفتد و سازه‌ای نرم روی خاک نرم ممکن است دقیقاً هم‌فرکانس زمین شود.',
    answerEn:
      'Structural demand depends not merely on peak load/PGA, but critically on the tuning ratio $r = \\omega/\\omega_n = T_n/T_f$ between excitation content and structural period.',
    caveatFa: 'در مهندسی زلزله این مقایسه به‌جای یک تک‌فرکانس، میان طیف فوریه/پاسخ زلزله و دوره تناوب‌های مودال سازه انجام می‌شود.',
    caveatEn: 'In seismic design this comparison is performed across the full response spectrum rather than a single forcing frequency.',
    keyEquationTex: 'r = \\frac{\\omega}{\\omega_n} = \\frac{T_n}{T_f}',
  },
  {
    id: 'sb3_3',
    number: 3,
    questionFa: 'میرایی چگونه پاسخ دینامیکی ساختمان را در برابر زلزله تغییر می‌دهد؟',
    questionEn: 'How Does Damping Alter Seismic Structural Response?',
    answerFa:
      'در ناحیه نزدیک تشدید (باند انرژی غالب زلزله)، افزایش میرایی از ۲٪ (سازه فولادی جوش‌کاری‌شده سبک) به ۵٪ یا ۱۵٪ (با میراگرهای ویسکوز افزوده) به‌طور چشمگیری دامنه دریفت و برش پایه را می‌کاهد و انرژی لرزه‌ای ورودی را به گرما تبدیل می‌کند.',
    answerEn:
      'Near dominant ground-motion frequencies, raising damping from 2% to 5% or 15% via supplemental dampers sharply reduces drift and base shear by dissipating input energy as heat.',
    caveatFa: 'میرایی ویسکوز اضافه در سازه‌های بسیار سخت ($r \\ll 1$) یا بسیار نرم ($r \\gg \\sqrt{2}$) اثر متفاوتی دارد و در جداسازهای پایه میرایی بیش از حد می‌تواند شتاب طبقات بالا را افزایش دهد.',
    caveatEn: 'Excessive viscous damping in very flexible base-isolated buildings can actually amplify high-frequency floor accelerations.',
    keyEquationTex: 'R_d(1, \\zeta) = \\frac{1}{2\\zeta}, \\qquad E_D = \\pi c\\omega U^2',
  },
  {
    id: 'sb3_4',
    number: 4,
    questionFa: 'مفهوم انتقال ارتعاش در ساختمان‌ها (تجهیزات مکانیکی، بیمارستان‌ها و مترو) چه کاربردی دارد؟',
    questionEn: 'How Is Vibration Transmissibility Applied Inside Modern Buildings?',
    answerFa:
      'چیلرها، ژنراتورهای بام، خطوط متروی زیرساختمان و دستگاه‌های MRI بیمارستانی مستقیماً از نظریه $T_F$ و $T_{\\text{abs}}$ پیروی می‌کنند. مهندس با انتخاب فنرها و بالشتک‌های الاستومری به‌گونه‌ای که $r > 2.5$ باشد، مانع انتقال لرزش ماشین به اسکلت یا لرزش زمین به تجهیزات دقیق می‌شود.',
    answerEn:
      'Rooftop chillers, subway-induced ground tremors, and hospital MRI rooms directly use $T_F$ and $T_{\\text{abs}}$ design ($r > 2.5$) to decouple machinery from slabs and protect precision equipment.',
    caveatFa: 'در انتخاب جداساز باید انعطاف‌پذیری خود دال زیرین نیز بررسی شود؛ دال نرم خودش یک درجه آزادی دوم ایجاد می‌کند.',
    caveatEn: 'Flexible floor slabs introduce a second degree of freedom that can erode single-DOF isolation predictions if ignored.',
    keyEquationTex: 'T_F = T_{\\text{abs}} = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}} < 1 \\iff r > \\sqrt{2}',
  },
  {
    id: 'sb3_5',
    number: 5,
    questionFa: 'جداسازی لرزه‌ای پایه (Seismic Base Isolation) چگونه از فیزیک بخش ۳.۶ بهره می‌برد؟',
    questionEn: 'How Does Seismic Base Isolation Exploit Section 3.6 Physics?',
    answerFa:
      'جداسازهای لاستیکی (LRB) یا پاندول اصطکاکی (FPS) دوره تناوب طبیعی ساختمان را از حدود $0.4\\;\\text{s}$ به $2.5\\text{–}3.5\\;\\text{s}$ افزایش می‌دهند. این کار نسبت $r = T_n/T_g$ را برای بخش عمده انرژی زلزله به ناحیه $r > \\sqrt{2}$ می‌برد، شتاب مطلق روبنا ($T_{\\text{acc}}$) را تا ۷۰–۸۰٪ کم می‌کند و تمام تغییرمکان نسبی ($T_{\\text{rel}} \\approx 1$) را در لایه جداساز متمرکز می‌نماید.',
    answerEn:
      'Lead-rubber or friction-pendulum bearings lengthen $T_n$ from ~0.4 s to 2.5–3.5 s, pushing dominant seismic energy into $r > \\sqrt{2}$ to cut superstructure accelerations by 70–80% while concentrating drift across the isolator moat.',
    caveatFa: 'در خاک‌های بسیار نرم با دوره تناوب بلند ($T_g > 2\\;\\text{s}$) یا پالس‌های نزدیک گسل، جداسازی پایه می‌تواند با خطر تشدید دوره بلند مواجه شود و نیاز به تحلیل غیرخطی تاریخچه زمانی دارد.',
    caveatEn: 'On deep soft soils ($T_g > 2\\;\\text{s}$) or near-fault velocity pulses, base isolation requires nonlinear time-history verification rather than simple harmonic formulas.',
    keyEquationTex: 'T_{\\text{acc}} \\ll 1 \\quad (r \\gg \\sqrt{2}), \\qquad U_{\\text{isolator}} \\approx u_{g0}',
  },
  {
    id: 'sb3_6',
    number: 6,
    questionFa: 'ابزارهای اندازه‌گیری (شتاب‌نگارها و مولدهای ارتعاش) چگونه مشخصات واقعی سازه را شناسایی می‌کنند؟',
    questionEn: 'How Do Transducers & Harmonic Tests Identify Real Structural Properties?',
    answerFa:
      'شتاب‌نگارهای سه‌محوره با $f_n > 50\\;\\text{Hz}$ و $\\zeta \\approx 0.70$ شتاب واقعی بام و پی را در زلزله یا آزمایش ارتعاش اجباری ثبت می‌کنند. از نسبت طیف بام به پی (تابع انتقال FRF)، بسامدهای طبیعی واقعی و نسبت میرایی عملیاتی ساختمان با روش نیم‌توان یا پایش سلامت سازه (SHM) استخراج می‌شود.',
    answerEn:
      'Triaxial accelerometers ($f_n > 50\\;\\text{Hz}$, $\\zeta \\approx 0.70$) capture roof and base motions during shakers or earthquakes; transfer-function peaks and bandwidths yield true in-situ $\\omega_n$ and $\\zeta$ for SHM.',
    caveatFa: 'در آزمایش‌های ارتعاش محیطی یا سطح پایین، میرایی اندازه‌گیری‌شده ($\sim 1\\text{–}2\\%$) کمتر از میرایی هنگام زلزله شدید ($5\\%+$) است که ترک‌خوردگی و اصطکاک غیرسازه‌ای فعال می‌شوند.',
    caveatEn: 'Low-amplitude ambient/shaker tests typically measure lower damping (~1–2%) than strong earthquakes (5%+) where cracking and nonstructural friction engage.',
    keyEquationTex: '-\\omega_{n,\\text{acc}}^2 u_{\\text{sensor}}(t) \\approx \\ddot{u}_g(t) \\quad (r \\ll 1)',
  },
  {
    id: 'sb3_7',
    number: 7,
    questionFa: 'چرا تجزیه فرکانسی (سری و تبدیل فوریه) برای درک تحریک‌های پیچیده و زلزله بنیادین است؟',
    questionEn: 'Why Is Frequency Decomposition Foundational for Complex Loads & Earthquakes?',
    answerFa:
      'سری فوریه در فصل ۳ نشان می‌دهد یک نیروی تناوبی پیچیده مجموعه‌ای از سینوسی‌های گسسته است. هنگامی که دوره تناوب به بی‌نهایت میل کند ($T_p \\to \\infty$)، سری فوریه به **تبدیل فوریه پیوسته (Fourier Transform)** تبدیل می‌شود که طیف فرکانسی یک شتاب‌نگاشت غیرتناوبی زلزله را آشکار کرده و نشان می‌دهد انرژی زلزله دقیقاً در کدام باندهای فرکانسی متمرکز است.',
    answerEn:
      'Letting period $T_p \\to \\infty$ generalizes the discrete Fourier series of Chapter 3 into the continuous Fourier Transform, exposing the exact frequency bands where a non-periodic earthquake concentrates its energy.',
    caveatFa: 'طیف فوریه فقط برای سیستم‌های خطی با تابع انتقال $H(\\omega)$ پاسخ مستقیم می‌دهد؛ سازه‌های تسلیم‌شونده به تحلیل حوزه زمان (فصل ۵ و ۷) نیاز دارند.',
    caveatEn: 'Frequency-domain transfer functions apply strictly to linear systems; inelastic yielding structures require step-by-step time integration (Chapters 5 & 7).',
    keyEquationTex: 'p(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty} P_n\\sin(n\\omega_0 t + \\theta_n) \\;\\xrightarrow{\\;T_p\\to\\infty\\;}\\; \\text{Fourier Integral}',
  },
  {
    id: 'sb3_8',
    number: 8,
    questionFa: 'مرز علمی میان تحریک هارمونیک/تناوبی فصل ۳ و زلزله واقعی چیست؟',
    questionEn: 'What Is the Exact Scientific Boundary Between Chapter 3 Loads and Real Earthquakes?',
    answerFa:
      'تحریک هارمونیک تک‌فرکانس، پیوسته و نامحدود در زمان است و پاسخ ماندگار آن مستقل از شرایط اولیه است. در مقابل، شتاب‌نگاشت زلزله **گذرا (Transient)، غیرتناوبی، پهن‌طیف (Broadband) و تصادفی** است؛ لذا پاسخ حداکثر زلزله ترکیبی از گذرا و تحریک‌های متعدد است که در فصل‌های ۴ و ۶ با انتگرال دوهامل و طیف پاسخ تحلیل می‌شود.',
    answerEn:
      'Harmonic/periodic excitations are endless and discrete-frequency, reaching steady state. Real earthquakes are finite-duration, transient, non-periodic, and broadband—requiring Duhamel’s integral and response spectra (Chapters 4 & 6).',
    caveatFa: 'هرگز نباید ضریب بزرگنمایی ماندگار $1/(2\\zeta)$ (مثلاً ۱۰ برای ۵٪ میرایی) را به‌طور مستقیم به‌عنوان ضریب بزرگنمایی طیف زلزله (که معمولاً حدود ۲.۵ تا ۳ است) به کار برد!',
    caveatEn: 'Never substitute steady-state $1/(2\\zeta) = 10$ (at 5% damping) directly for seismic spectral amplification (typically ~2.5–3.0) without accounting for finite duration and bandwidth!',
    keyEquationTex: '\\text{Harmonic } R_d(1, 0.05) = 10.0 \\;\\neq\\; \\text{Seismic Spectral Amplification} \\approx 2.5\\text{–}3.0',
  },
];

export const CH03_MISCONCEPTIONS: readonly Ch03Misconception[] = [
  {
    id: 'mc3_1',
    number: 1,
    titleFa: 'اشتباه‌گرفتن فرکانس تحریک ($\\omega$) با فرکانس طبیعی سازه ($\\omega_n$)',
    titleEn: 'Confusing Forcing Frequency ($\\omega$) with Natural Frequency ($\\omega_n$)',
    wrongFa: 'سازه در پاسخ ماندگار با فرکانس طبیعی خودش ($\\omega_n$) نوسان می‌کند.',
    wrongEn: 'The structure oscillates at its own natural frequency $\\omega_n$ in steady state.',
    correctFa: 'فرکانس طبیعی $\\omega_n = \\sqrt{k/m}$ تنها یک ویژگی ذاتی سازه است؛ در پاسخ ماندگار، سازه دقیقاً با فرکانس نیروی خارجی $\\omega$ نوسان می‌کند (بخش گذرا با $\\omega_D$ نوسان و محو می‌شود).',
    correctEn: 'In steady state, the structure is locked strictly to the external forcing frequency $\\omega$; $\\omega_n$ only sets the ratio $r = \\omega/\\omega_n$.',
    exampleFa: 'موتور $15\\;\\text{Hz}$ روی قاب $4\\;\\text{Hz}$ باعث نوسان ماندگار قاب با همان $15\\;\\text{Hz}$ (نه $4\\;\\text{Hz}$) می‌شود.',
    exampleEn: 'A $15\\;\\text{Hz}$ motor on a $4\\;\\text{Hz}$ frame forces steady-state vibration at $15\\;\\text{Hz}$, not $4\\;\\text{Hz}$.',
    preventionFa: 'همیشه دو نماد متمایز $\\omega$ (ورودی) و $\\omega_n$ (ذات سازه) را در ابتدای حل مسئله جداگانه یادداشت کنید.',
    preventionEn: 'Always list input $\\omega$ and structural $\\omega_n$ separately before computing $r = \\omega/\\omega_n$.',
  },
  {
    id: 'mc3_2',
    number: 2,
    titleFa: 'اشتباه‌گرفتن «پاسخ ماندگار» با «تشدید»',
    titleEn: 'Equating Steady-State Response with Resonance',
    wrongFa: 'هر وقت پاسخ ماندگار برقرار شود یعنی سیستم دچار تشدید شده است.',
    wrongEn: 'Whenever a system reaches steady state, it is in resonance.',
    correctFa: 'پاسخ ماندگار در **همه** نسبت‌های فرکانسی ($r = 0.1$ تا $r = 10$) پس از محو شدن پاسخ گذرا برقرار می‌شود؛ تشدید تنها حالت خاص نزدیک‌شدن $r$ به $1$ است.',
    correctEn: 'Steady state occurs at every frequency ratio $r$; resonance is solely the narrow band near $r \\approx 1$.',
    exampleFa: 'در $r=3$ پاسخ ماندگار با دامنه کوچک $R_d = 0.125$ برقرار است که کاملاً دور از تشدید است.',
    exampleEn: 'At $r=3$, steady state is calm with $R_d = 0.125$, far from resonance.',
    preventionFa: 'ابتدا نسبت $r$ را چک کنید؛ پاسخ ماندگار مربوط به محور زمان ($t \\gg 1/(\\zeta\\omega_n)$) است اما تشدید مربوط به محور فرکانس ($r \\approx 1$).',
    preventionEn: 'Steady state is a time condition ($t \\to \\infty$); resonance is a frequency condition ($r \\approx 1$).',
  },
  {
    id: 'mc3_3',
    number: 3,
    titleFa: 'درک اشتباه از پاسخ گذرا و فرض بی‌اهمیت بودن آن در همه مسائل',
    titleEn: 'Dismissing the Transient Response as Always Negligible',
    wrongFa: 'پاسخ گذرا همیشه خیلی کوچک است و در همان لحظه اول می‌توان از آن صرف‌نظر کرد.',
    wrongEn: 'Transient response is tiny and can always be ignored immediately.',
    correctFa: 'در سازه‌های کم‌میرا ($\\zeta = 1\\text{–}2\\%$) پاسخ گذرا ده‌ها چرخه دوام دارد و در لحظات اولیه می‌تواند باعث پیک کل بزرگ‌تر از دامنه ماندگار (تا نزدیک $2U$) یا پدیده زنش شود.',
    correctEn: 'In lightly damped structures ($\\zeta = 1\\text{–}2\\%$), transients persist for dozens of cycles and can momentarily push peaks well above the steady-state amplitude.',
    exampleFa: 'در $r = 0.9, \\zeta = 0.01$ بیشینه کل در چرخه‌های آغازین از دامنه ماندگار پیشی می‌گیرد.',
    exampleEn: 'At $r = 0.9, \\zeta = 0.01$, early beating peaks exceed steady-state $U$.',
    preventionFa: 'برای تحلیل راه‌اندازی دستگاه یا تحریک کوتاه‌مدت، حتماً مجموع $u_c(t) + u_p(t)$ را بررسی کنید.',
    preventionEn: 'Include $u_c(t) + u_p(t)$ whenever analyzing startup or short-duration excitation.',
  },
  {
    id: 'mc3_4',
    number: 4,
    titleFa: 'خطای ربع در محاسبه زاویه اختلاف فاز با $\\tan^{-1}$ ساده',
    titleEn: 'Quadrant Error from Using Plain $\\arctan$ for Phase Lag $\\phi$',
    wrongFa: 'برای $r = 1.5$ و $\\zeta = 0.1$، مقدار $\\phi = \\tan^{-1}(0.30 / -1.25) = -13.5^\\circ$ است.',
    wrongEn: 'For $r=1.5, \\zeta=0.1$, $\\phi = \\arctan(0.30/-1.25) = -13.5^\\circ$.',
    correctFa: 'چون $\\sin\\phi \\ge 0$ و برای $r>1$ داریم $\\cos\\phi < 0$، زاویه الزاماً در ربع دوم $[90^\\circ, 180^\\circ]$ است؛ پس $\\phi = 180^\\circ - 13.5^\\circ = 166.5^\\circ$.',
    correctEn: 'With $\\sin\\phi \\ge 0$ and $\\cos\\phi < 0$ for $r>1$, phase lies strictly in $[90^\\circ, 180^\\circ]$: $\\phi = 166.5^\\circ$.',
    exampleFa: 'همیشه از $\\operatorname{atan2}(2\\zeta r,\\; 1 - r^2)$ استفاده کنید.',
    exampleEn: 'Always evaluate $\\operatorname{atan2}(2\\zeta r,\\; 1 - r^2)$.',
    preventionFa: 'قاعده سریع کنترل: $r < 1 \\Rightarrow 0^\\circ \\le \\phi < 90^\\circ$؛ $r = 1 \\Rightarrow \\phi = 90^\\circ$؛ $r > 1 \\Rightarrow 90^\\circ < \\phi \\le 180^\\circ$.',
    preventionEn: 'Sanity check: $r<1 \\Rightarrow <90^\\circ$, $r=1 \\Rightarrow 90^\\circ$, $r>1 \\Rightarrow >90^\\circ$.',
  },
  {
    id: 'mc3_5',
    number: 5,
    titleFa: 'تفسیر وارونه نسبت فرکانسی $r = \\omega/\\omega_n$ با نسبت دوره تناوب‌ها',
    titleEn: 'Inverting Frequency Ratio $r = \\omega/\\omega_n$ When Using Periods',
    wrongFa: 'نوشتن $r = T_f / T_n$ به جای $T_n / T_f$.',
    wrongEn: 'Writing $r = T_f / T_n$ instead of $T_n / T_f$.',
    correctFa: 'چون $\\omega = 2\\pi/T_f$ و $\\omega_n = 2\\pi/T_n$ است، نسبت فرکانسی برابر $r = \\omega/\\omega_n = f/f_n = T_n / T_f$ است!',
    correctEn: 'Because frequency is inverse to period, $r = \\omega/\\omega_n = f/f_n = T_n / T_f$.',
    exampleFa: 'سازه با $T_n = 2.0\\;\\text{s}$ زیر بار با $T_f = 0.5\\;\\text{s}$ دارای $r = 2.0/0.5 = 4.0$ (ناحیه جداسازی) است نه $0.25$!',
    exampleEn: 'A $T_n=2.0\\;\\text{s}$ building under $T_f=0.5\\;\\text{s}$ loading has $r = 4.0$ (isolated), not $0.25$!',
    preventionFa: 'قبل از جایگذاری، همیشه هر دو را به $\\text{Hz}$ یا $\\text{rad/s}$ تبدیل کرده سپس تقسیم کنید.',
    preventionEn: 'Convert both quantities to $\\text{Hz}$ or $\\text{rad/s}$ before forming $r$.',
  },
  {
    id: 'mc3_6',
    number: 6,
    titleFa: 'تصور اینکه افزایش میرایی در همه شرایط نیروی انتقالی را کاهش می‌دهد',
    titleEn: 'Believing Higher Damping Always Reduces Transmitted Force',
    wrongFa: 'هرچه میرایی جداساز ارتعاش بیشتر باشد، نیروی کمتری به زمین منتقل می‌شود.',
    wrongEn: 'Adding more damping to an isolator always reduces force transmitted to the foundation.',
    correctFa: 'این گزاره فقط برای $r < \\sqrt{2}$ درست است! در ناحیه جداسازی ($r > \\sqrt{2}$)، افزایش میرایی ویسکوز ضریب انتقال $T_F$ را **افزایش** می‌دهد و جداسازی را بدتر می‌کند.',
    correctEn: 'True only for $r < \\sqrt{2}$! Inside the isolation band ($r > \\sqrt{2}$), higher viscous damping **increases** $T_F$ and degrades isolation.',
    exampleFa: 'در $r = 3.0$: با $\\zeta = 0.05$ داریم $T_F = 0.130$، اما با $\\zeta = 0.50$ می‌شود $T_F = 0.370$ (تقریباً ۳ برابر بدتر!).',
    exampleEn: 'At $r=3.0$: $T_F = 0.130$ at $\\zeta=0.05$ jumps to $0.370$ at $\\zeta=0.50$ (nearly 3× worse!).',
    preventionFa: 'همیشه منحنی $T_F$ را دو ناحیه مجزا در چپ و راست $r = \\sqrt{2}$ در نظر بگیرید.',
    preventionEn: 'Always split the $T_F$ chart mentally at the invariant crossover $r = \\sqrt{2}$.',
  },
  {
    id: 'mc3_7',
    number: 7,
    titleFa: 'اشتباه‌گرفتن $R_d$ با $T_F$ در محاسبه نیروی منتقل‌شده به تکیه‌گاه',
    titleEn: 'Confusing $R_d$ with Force Transmissibility $T_F$',
    wrongFa: 'نیروی منتقل‌شده به پایه برابر $kU = F_0 R_d$ است و سهم میراگر نادیده گرفته می‌شود.',
    wrongEn: 'Transmitted base force equals $kU = F_0 R_d$, ignoring the damper reaction.',
    correctFa: 'پایه هم نیروی فنر $ku$ و هم نیروی میراگر $c\\dot{u}$ را تحمل می‌کند؛ لذا $F_{T0} = F_0 R_d \\sqrt{1 + (2\\zeta r)^2} = F_0 T_F$.',
    correctEn: 'Both spring and damper react on the foundation in quadrature, giving $F_{T0} = F_0 R_d\\sqrt{1+(2\\zeta r)^2} = F_0 T_F$.',
    exampleFa: 'در $r=3, \\zeta=0.3$ مقدار $R_d = 0.122$ است ولی $T_F = 0.251$ (بیش از دو برابر سهم فنر!).',
    exampleEn: 'At $r=3, \\zeta=0.3$, $R_d = 0.122$ whereas $T_F = 0.251$ (more than double the spring force alone!).',
    preventionFa: 'دیاگرام آزاد فونداسیون را بکشید تا هر دو اتصال فنر و میراگر روی تکیه‌گاه دیده شوند.',
    preventionEn: 'Draw the foundation FBD showing both spring and dashpot reactions.',
  },
  {
    id: 'mc3_8',
    number: 8,
    titleFa: 'اشتباه‌گرفتن جابه‌جایی نسبی ($u$) و جابه‌جایی مطلق ($u^t$) در تحریک پایه',
    titleEn: 'Confusing Relative Drift ($u$) with Absolute Motion ($u^t$) Under Base Excitation',
    wrongFa: 'در جداسازی پایه ($r \\gg 1$) چون ساختمان تقریباً ساکن است، جداساز هم جابه‌جایی ندارد.',
    wrongEn: 'In base isolation ($r \\gg 1$), because the roof stays nearly still, the isolators barely deform.',
    correctFa: 'دقیقاً برعکس! وقتی سقف ساکن است ($u^t \\approx 0$) و زمین به اندازه $u_g$ حرکت می‌کند، تغییرمکان نسبی جداساز برابر $u = u^t - u_g \\approx -u_g$ (بیشینه!) است.',
    correctEn: 'Exactly the opposite: a stationary roof ($u^t \\approx 0$) forces the isolator to absorb the entire ground motion $u \\approx -u_g$ ($T_{\\text{rel}} \\to 1$).',
    exampleFa: 'به همین دلیل اطراف ساختمان‌های پایه‌جداساز خندق/درز انقطاع ۳۰ تا ۶۰ سانتی‌متری می‌سازند.',
    exampleEn: 'That is why base-isolated buildings require wide 30–60 cm perimeter seismic moats.',
    preventionFa: 'همیشه اتحاد $u^t = u + u_g$ را بالای صفحه حل بنویسید و هر دو ضریب $T_{\\text{abs}}$ و $T_{\\text{rel}}$ را تفکیک کنید.',
    preventionEn: 'Write $u^t = u + u_g$ upfront and distinguish $T_{\\text{abs}}$ from $T_{\\text{rel}}$.',
  },
  {
    id: 'mc3_9',
    number: 9,
    titleFa: 'اشتباه در شرط طراحی شتاب‌سنج و لرزه‌نگار (برعکس‌گرفتن $r \\ll 1$ و $r \\gg 1$)',
    titleEn: 'Swapping the Operating Bands of Accelerometers vs. Seismometers',
    wrongFa: 'شتاب‌سنج باید فنر نرم و بسامد طبیعی پایین داشته باشد تا حساس شود.',
    wrongEn: 'An accelerometer needs a soft spring and low natural frequency to be sensitive.',
    correctFa: 'شتاب‌سنج باید بسامد طبیعی **خیلی بالا** ($r \\ll 1$) داشته باشد تا $R_d \\approx 1$ بماند و $u \\propto -\\ddot{u}_g/\\omega_n^2$ شود؛ فنر نرم ($r \\gg 1$) ویژه لرزه‌نگار جابه‌جایی است.',
    correctEn: 'Accelerometers require **very high** $\\omega_n$ ($r \\ll 1$) so $R_d \\approx 1$; soft springs ($r \\gg 1$) belong to displacement seismometers.',
    exampleFa: 'شتاب‌نگار زلزله برای ثبت امواج $0.1\\text{–}25\\;\\text{Hz}$ معمولاً $f_n \\ge 50\\text{–}100\\;\\text{Hz}$ دارد.',
    exampleEn: 'Strong-motion accelerometers recording $0.1\\text{–}25\\;\\text{Hz}$ typically have $f_n \\ge 50\\text{–}100\\;\\text{Hz}$.',
    preventionFa: 'یادآور ذهنی: $U = r^2 R_d u_{g0} = (R_d/\\omega_n^2)\\ddot{u}_{g0}$؛ برای خطی‌شدن با شتاب باید $R_d \\approx 1$ ($r \\ll 1$) باشد.',
    preventionEn: 'Mnemonic: $U = (R_d/\\omega_n^2)\\ddot{u}_{g0}$ needs $R_d \\approx 1$ ($r \\ll 1$) for acceleration.',
  },
  {
    id: 'mc3_10',
    number: 10,
    titleFa: 'اشتباه در محاسبه انرژی تلف‌شده ویسکوز (فراموش‌کردن وابستگی به $\\omega$ و $U^2$)',
    titleEn: 'Miscomputing Viscous Energy Loss (Missing $\\omega$ or $U^2$ Scaling)',
    wrongFa: 'انرژی تلف‌شده در یک چرخه فقط تابع $c$ و دامنه خطی $U$ است یا با افزایش فرکانس تغییر نمی‌کند.',
    wrongEn: 'Viscous energy loss per cycle is linear in $U$ or independent of frequency $\\omega$.',
    correctFa: 'در میرایی ویسکوز $\\Delta E = \\pi c \\omega U^2$؛ دو برابر شدن دامنه انرژی تلف‌شده را **۴ برابر** و دو برابر شدن فرکانس آن را **۲ برابر** می‌کند (در حالی که در کولنی $\\Delta E = 4\\mu N U$ است).',
    correctEn: 'Viscous loss is $\\Delta E = \\pi c\\omega U^2$ (quadratic in $U$, linear in $\\omega$), unlike dry Coulomb friction $4\\mu N U$.',
    exampleFa: 'بررسی ابعادی: $(\\text{N}\\cdot\\text{s/m})(\\text{rad/s})(\\text{m}^2) = \\text{N}\\cdot\\text{m} = \\text{J}$.',
    exampleEn: 'Unit check: $(\\text{N}\\cdot\\text{s/m})(\\text{s}^{-1})(\\text{m}^2) = \\text{N}\\cdot\\text{m} = \\text{J}$.',
    preventionFa: 'همیشه کنترل ابعادی ژول را روی فرمول انرژی انجام دهید.',
    preventionEn: 'Always verify Joule dimensions on every energy formula.',
  },
  {
    id: 'mc3_11',
    number: 11,
    titleFa: 'اشتباه در ضریب ثابت سری فوریه ($a_0$ در برابر $a_0/2$) و حدود انتگرال',
    titleEn: 'Factor-of-2 Error in the Constant Fourier Term ($a_0$ vs. $a_0/2$)',
    wrongFa: 'جایگذاری مستقیم $a_0$ به جای $a_0/2$ (یا استفاده از $1/T_p$ در تعریف $a_0$ همراه با تقسیم مجدد بر ۲).',
    wrongEn: 'Substituting $a_0$ instead of $a_0/2$, doubling or halving the static mean force.',
    correctFa: 'مقدار جمله ثابت در سری فوریه همواره **میانگین زمانی تابع در یک دوره تناوب** است: $\\bar{p} = \\frac{1}{T_p}\\int_0^{T_p} p(t)\\,dt$. اگر $a_0 = \\frac{2}{T_p}\\int p\\,dt$ تعریف شود، در سری باید $a_0/2$ نوشت.',
    correctEn: 'The constant term must always equal the exact time average $\\bar{p} = \\frac{1}{T_p}\\int_0^{T_p} p(t)\\,dt$. With $a_0 = \\frac{2}{T_p}\\int p\\,dt$, the series uses $a_0/2$.',
    exampleFa: 'برای پالس $20\\;\\text{kN}$ در نیمی از دوره و $0$ در نیم دیگر، میانگین بدیهی $10\\;\\text{kN}$ است.',
    exampleEn: 'A $20\\;\\text{kN}$ half-cycle pulse obviously averages to $10\\;\\text{kN}$.',
    preventionFa: 'همیشه جمله ثابت سری فوریه را با میانگین هندسی مساحت زیر نمودار یک دوره مقایسه کنید.',
    preventionEn: 'Always visually check the constant term against the average area over one period.',
  },
  {
    id: 'mc3_12',
    number: 12,
    titleFa: 'تصور اینکه هر تحریک تناوبی یک موج سینوسی است (و فراموش‌کردن تشدید هارمونیک بالاتر)',
    titleEn: 'Assuming Every Periodic Load Is Sinusoidal & Ignoring Higher-Harmonic Resonance',
    wrongFa: 'اگر فرکانس کاری دستگاه $f_0$ از $f_n$ کمتر باشد (مثلاً $f_0 = f_n/3$)، هیچ خطری از تشدید وجود ندارد.',
    wrongEn: 'If operating frequency $f_0 < f_n$ (e.g. $f_0 = f_n/3$), resonance is impossible.',
    correctFa: 'موج‌های غیرسینوسی (مربعی، ضربه‌ای، موتورهای رفت‌وبرگشتی) حاوی هارمونیک‌های $2f_0, 3f_0, 5f_0$ هستند؛ اگر $n f_0 = f_n$ شود، تشدید شدید هارمونیک $n$-ام رخ می‌دهد!',
    correctEn: 'Non-sinusoidal periodic loads contain harmonics $2f_0, 3f_0, 5f_0$; whenever $n f_0 \\approx f_n$, severe higher-harmonic resonance occurs.',
    exampleFa: 'در مثال ۳.۱۱ با $f_0 = 2.5\\;\\text{Hz}$ و $f_n = 7.5\\;\\text{Hz}$، هارمونیک سوم تغییرمکان را ۴ برابر هارمونیک اول کرد.',
    exampleEn: 'In Example 3.11 ($f_0=2.5, f_n=7.5\\;\\text{Hz}$), the 3rd harmonic produced 4× the fundamental displacement.',
    preventionFa: 'برای بارهای تناوبی غیرسینوسی، نسبت $r_n = n f_0 / f_n$ را حداقل تا $n=5$ بررسی کنید.',
    preventionEn: 'Check $r_n = n f_0 / f_n$ at least through $n=5$ for non-sinusoidal periodic machinery.',
  },
];

export const CH03_FORMULA_SHEET: readonly Ch03FormulaSheetItem[] = [
  {
    categoryFa: 'پاسخ هارمونیک نامیرا',
    categoryEn: 'Undamped Harmonic',
    labelFa: 'پاسخ کل ($r \\neq 1$) و تشدید دقیق ($r = 1$)',
    labelEn: 'Total ($r \\neq 1$) & Exact Resonance ($r = 1$)',
    tex: 'u(t) = \\frac{u_{\\text{st}}}{1-r^2}(\\sin\\omega t - r\\sin\\omega_n t), \\qquad u(t)\\big|_{r=1} = \\frac{u_{\\text{st}}}{2}(\\sin\\omega_n t - \\omega_n t\\cos\\omega_n t)',
    scopeFa: 'شروع از سکون، $c=0$، خطی الاستیک',
    scopeEn: 'From rest, $c=0$, linear elastic',
  },
  {
    categoryFa: 'پاسخ هارمونیک میرا',
    categoryEn: 'Damped Harmonic',
    labelFa: 'ضریب بزرگنمایی $R_d$، سرعت $R_v$، شتاب $R_a$ و فاز $\\phi$',
    labelEn: 'Response Factors $R_d, R_v, R_a$ & Phase $\\phi$',
    tex: 'R_d = \\frac{1}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}, \\quad R_v = rR_d, \\quad R_a = r^2 R_d, \\quad \\phi = \\operatorname{atan2}(2\\zeta r,\\; 1-r^2)',
    scopeFa: 'همه $r \\ge 0$ و $\\zeta \\ge 0$؛ $\\phi \\in [0, \\pi]$',
    scopeEn: 'All $r \\ge 0, \\zeta \\ge 0$; exact quadrant $\\phi \\in [0,\\pi]$',
  },
  {
    categoryFa: 'قله تشدید و نیم‌توان',
    categoryEn: 'Resonance & Half-Power',
    labelFa: 'بسامد قله و برآورد میرایی آزمایشگاهی',
    labelEn: 'Peak Frequency & Half-Power Damping',
    tex: 'r_r = \\sqrt{1-2\\zeta^2}, \\qquad R_{d,\\max} = \\frac{1}{2\\zeta\\sqrt{1-\\zeta^2}}, \\qquad \\zeta \\approx \\frac{\\omega_b - \\omega_a}{2\\omega_n}',
    scopeFa: 'وجود قله: $\\zeta < 1/\\sqrt{2}$؛ نیم‌توان: $\\zeta \\lesssim 0.15$',
    scopeEn: 'Peak if $\\zeta < 0.707$; half-power accurate for $\\zeta \\lesssim 0.15$',
  },
  {
    categoryFa: 'مولد ارتعاش نامتعادل',
    categoryEn: 'Vibration Generator',
    labelFa: 'نیروی گریز از مرکز و دامنه جابه‌جایی',
    labelEn: 'Centrifugal Force & Response',
    tex: 'F_0 = m_e e\\omega^2, \\qquad U = \\left(\\frac{m_e e}{m}\\right) r^2 R_d',
    scopeFa: 'دو جرم خلاف‌گرد؛ مجانب بالا $U \\to m_e e/m$',
    scopeEn: 'Counter-rotating weights; high-$r$ asymptote $m_e e/m$',
  },
  {
    categoryFa: 'انتقال نیرو و تحریک پایه',
    categoryEn: 'Transmissibility & Base Motion',
    labelFa: 'ضرایب انتقال مطلق، نیرو و نسبی + شرط جداسازی',
    labelEn: 'Force, Absolute & Relative Transmissibility',
    tex: 'T_F = T_{\\text{abs}} = T_{\\text{acc}} = \\frac{\\sqrt{1+(2\\zeta r)^2}}{\\sqrt{(1-r^2)^2+(2\\zeta r)^2}}, \\qquad T_{\\text{rel}} = r^2 R_d, \\qquad T_F < 1 \\iff r > \\sqrt{2}',
    scopeFa: 'جداسازی مؤثر نیازمند $r > \\sqrt{2}$ و میرایی کنترل‌شده',
    scopeEn: 'Effective isolation requires $r > \\sqrt{2}$ and moderate $\\zeta$',
  },
  {
    categoryFa: 'ابزارهای اندازه‌گیری',
    categoryEn: 'Vibration Sensors',
    labelFa: 'رابطه شتاب‌سنج ($r \\ll 1$) و لرزه‌نگار ($r \\gg 1$)',
    labelEn: 'Accelerometer & Seismometer Laws',
    tex: '\\ddot{u}_g(t) \\approx -\\omega_n^2 u(t) \\;(r \\ll 1,\\; \\zeta\\approx 0.70), \\qquad u_g(t) \\approx -u(t) \\;(r \\gg 1,\\; \\zeta\\approx 0.65)',
    scopeFa: 'باند مسطح و تأخیر فاز خطی بدون اعوجاج موج',
    scopeEn: 'Flat gain & linear phase delay preserve waveform shape',
  },
  {
    categoryFa: 'انرژی و میرایی غیرویـسکوز',
    categoryEn: 'Energy & Nonviscous Damping',
    labelFa: 'توان ویسکوز، انرژی چرخه، $\\zeta_{\\text{eq}}$، مستقل از نرخ و کولنی',
    labelEn: 'Viscous Power, $\\zeta_{\\text{eq}}$, Rate-Independent & Coulomb',
    tex: '\\Delta E_{\\text{visc}} = \\pi c\\omega U^2, \\quad \\zeta_{\\text{eq}} = \\frac{E_D}{4\\pi E_{So}}, \\quad R_{d,\\eta} = \\frac{1}{\\sqrt{(1-r^2)^2+\\eta^2}}, \\quad \\Delta E_{\\text{Coul}} = 4\\mu N U',
    scopeFa: 'در کولنی: تشدید نامحدود اگر $F_0 > (4/\\pi)\\mu N$',
    scopeEn: 'Coulomb resonance unbounded whenever $F_0 > (4/\\pi)\\mu N$',
  },
  {
    categoryFa: 'سری فوریه و نیروی تناوبی',
    categoryEn: 'Fourier & Periodic Force',
    labelFa: 'بسط فوریه و برهم‌نهی ماندگار سیستم خطی',
    labelEn: 'Fourier Expansion & Linear Superposition',
    tex: 'p(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty}(a_n\\cos n\\omega_0 t + b_n\\sin n\\omega_0 t), \\qquad u_p(t) = \\frac{a_0}{2k} + \\frac{1}{k}\\sum_{n=1}^{\\infty} R_d(r_n,\\zeta)\\bigl[a_n\\cos(n\\omega_0 t-\\phi_n)+b_n\\sin(n\\omega_0 t-\\phi_n)\\bigr]',
    scopeFa: 'صرفاً برای سیستم خطی؛ کنترل تشدید در $r_n = n\\omega_0/\\omega_n = 1$',
    scopeEn: 'Strictly linear systems; check higher harmonics $r_n = 1$',
  },
];

export const CH03_ASSESSMENT_PROBLEMS: readonly Ch03AssessmentProblem[] = [
  {
    id: 'ap_3_1',
    code: 'Q3.1',
    kind: 'conceptual',
    difficulty: 'standard',
    promptFa: 'پرسش مفهومی ۱ — چرا در $r = 1$ زاویه اختلاف فاز $\\phi$ برای **هر** نسبت میرایی ویسکوز $\\zeta > 0$ دقیقاً برابر $90^\\circ$ است، اما بسامد قله دامنه جابه‌جایی ($r_r$) با افزایش میرایی به کمتر از ۱ می‌رود؟',
    promptEn: 'Conceptual Q1 — Why is phase lag $\\phi = 90^\\circ$ at $r = 1$ for every $\\zeta > 0$, whereas the displacement peak $r_r$ shifts below $1$ as $\\zeta$ increases?',
    solutionFa:
      'در $r = 1$ جمله سختی و اینرسی $(1 - r^2) = 0$ دقیقاً یکدیگر را خنثی می‌کنند؛ لذا تنها نیروی میرایی $2\\zeta r$ (که همواره $90^\\circ$ پیش‌فاز نسبت به جابه‌جایی است) در برابر نیروی خارجی باقی می‌ماند و $\\cos\\phi = 0 \\Rightarrow \\phi = 90^\\circ$. اما مخرج دامنه $(1-r^2)^2 + (2\\zeta r)^2$ دارای جمله افزایشی $4\\zeta^2 r^2$ است که کمینه کل را به چپ ($r_r = \\sqrt{1-2\\zeta^2}$) می‌کشد.',
    solutionEn:
      'At $r=1$, inertia cancels stiffness ($1-r^2=0$), leaving only quadrature damping so $\\phi = 90^\\circ$ identically. However, the $4\\zeta^2 r^2$ term grows with $r$, pulling the minimum of the denominator left to $r_r = \\sqrt{1-2\\zeta^2}$.',
    solutionTex: '\\cos\\phi\\big|_{r=1} = \\frac{1-1^2}{2\\zeta} = 0 \\implies \\phi = 90^\\circ, \\qquad \\frac{d}{d(r^2)}\\bigl[(1-r^2)^2+4\\zeta^2 r^2\\bigr] = 0 \\implies r_r = \\sqrt{1-2\\zeta^2}',
  },
  {
    id: 'ap_3_2',
    code: 'Q3.2',
    kind: 'conceptual',
    difficulty: 'standard',
    promptFa: 'پرسش مفهومی ۲ — دو مهندس درباره افزودن میراگرهای ویسکوز قوی به پایه‌های فنری یک کمپرسور صنعتی با $r = 3.2$ اختلاف نظر دارند. کدام استدلال علمی درست است و چه راهکار مهندسی ترکیبی پیشنهاد می‌کنید؟',
    promptEn: 'Conceptual Q2 — Two engineers debate adding heavy viscous dampers to a compressor mounted at $r = 3.2$. Which physics argument is right and what hybrid design is optimal?',
    solutionFa:
      'در سرعت کاری ($r = 3.2 > \\sqrt{2}$)، افزودن میرایی ویسکوز سنگین نیروی انتقالی به دال را افزایش می‌دهد و جداسازی را خراب می‌کند. اما هنگام راه‌اندازی و خاموشی دستگاه، سرعت از تشدید ($r=1$) عبور می‌کند و نبود میرایی باعث ضربه شدید می‌شود. راهکار بهینه: استفاده از میرایی کم در محدوده کاری ($\\zeta \\approx 0.05\\text{–}0.10$) به همراه ضربه‌گیرهای انتهایی (Snubbers) یا عبور سریع از سرعت بحرانی.',
    solutionEn:
      'At operating speed ($r=3.2 > \\sqrt{2}$), heavy viscous damping degrades isolation by transmitting velocity-proportional forces. Yet moderate damping ($\\zeta \\approx 0.05\\text{–}0.10$) plus startup snubbers safely control transient passage through $r=1$.',
    solutionTex: '\\frac{\\partial T_F}{\\partial \\zeta} > 0 \\quad \\forall\\, r > \\sqrt{2}, \\qquad \\frac{\\partial T_F}{\\partial \\zeta} < 0 \\quad \\forall\\, r < \\sqrt{2}',
  },
  {
    id: 'ap_3_3',
    code: 'Q3.3',
    kind: 'computational',
    difficulty: 'standard',
    promptFa: 'مسئله محاسباتی ۱ — یک شتاب‌سنج با جرم داخلی $0.05\\;\\text{kg}$ و میرایی $\\zeta = 0.70$ قرار است شتاب ارتعاشات تا بسامد $25\\;\\text{Hz}$ را با خطای دامنه کمتر از ۵٪ اندازه‌گیری کند ($r \\le 0.60$). حداقل بسامد طبیعی $f_n$ و سختی فنر داخلی $k$ آن چقدر باید باشد؟',
    promptEn: 'Problem 1 — An accelerometer ($m = 0.05\\;\\text{kg}$, $\\zeta = 0.70$) must measure vibrations up to $25\\;\\text{Hz}$ with $<5\\%$ amplitude error ($r \\le 0.60$). Find minimum $f_n$ and internal spring stiffness $k$.',
    solutionFa:
      'با شرط $r = f / f_n \\le 0.60$ برای $f = 25\\;\\text{Hz}$، حداقل بسامد طبیعی $f_n = 25 / 0.60 = 41.67\\;\\text{Hz}$ به دست می‌آید. در $r = 0.60$ و $\\zeta = 0.70$ مقدار $R_d = 0.946$ است (خطای ۵.۴٪؛ برای خطای اکیداً زیر ۵٪ انتخاب $f_n = 45\\;\\text{Hz}$ با $r = 0.556$ خطای $3.9\\%$ می‌دهد).',
    solutionEn:
      'Enforcing $r \\le 0.60$ gives $f_n \\ge 41.67\\;\\text{Hz}$; choosing $f_n = 45.0\\;\\text{Hz}$ ($r = 0.556$) gives $R_d = 0.961$ ($3.9\\% < 5\\%$ error) and $k = 3997\\;\\text{N/m}$.',
    solutionTex: 'f_n = 45.0\\;\\text{Hz} \\implies \\omega_n = 282.7\\;\\text{rad/s}, \\quad k = m\\omega_n^2 = 0.05(282.7)^2 = 3997\\;\\text{N/m}, \\quad R_d(0.556, 0.70) = 0.961',
  },
  {
    id: 'ap_3_4',
    code: 'Q3.4',
    kind: 'capstone_harmonic',
    difficulty: 'capstone',
    promptFa: 'مسئله جامع ۱ (پیوند تحریک هارمونیک، میرایی، تشدید، انرژی و انتقال نیرو) — یک توربین آزمایشی به جرم کل $m = 2500\\;\\text{kg}$ روی قاب فولادی با $k = 1000\\;\\text{kN/m}$ و $\\zeta = 0.06$ نصب شده و جرم نامتعادل $m_e = 12\\;\\text{kg}$ در $e = 0.10\\;\\text{m}$ دارد. (الف) در سرعت تشدید ($r=1$)، نیروی تحریک $F_0$، دامنه $U$، نیروی منتقل‌شده به پی $F_{T0}$ و انرژی تلف‌شده در هر چرخه را بیابید. (ب) اگر توربین در سرعت کاری $600\\;\\text{rpm}$ ($10\\;\\text{Hz}$) کار کند، نسبت $r$، ضریب انتقال $T_F$ و $F_{T0}$ را محاسبه کرده و ارزیابی کنید آیا سیستم در ناحیه جداسازی قرار دارد؟',
    promptEn: 'Capstone 1 (Harmonic + Damping + Resonance + Energy + Isolation) — A turbine ($m=2500\\;\\text{kg}$, $m_e=12\\;\\text{kg}$, $e=0.10\\;\\text{m}$) rests on mounts ($k=1000\\;\\text{kN/m}$, $\\zeta=0.06$). (a) At resonance ($r=1$), find $F_0, U, F_{T0}$ and cycle energy loss $\\Delta E$. (b) At operating speed $600\\;\\text{rpm}$ ($10\\;\\text{Hz}$), find $r, T_F, F_{T0}$ and assess isolation.',
    solutionFa:
      'ابتدا $\\omega_n = \\sqrt{10^6 / 2500} = 20.0\\;\\text{rad/s}$ ($f_n = 3.183\\;\\text{Hz}$) و $c = 2(0.06)(2500)(20) = 6000\\;\\text{N}\\cdot\\text{s/m}$. در تشدید ($r=1$): نیروی تحریک کوچک ($480\\;\\text{N}$) به $F_{T0} = 4029\\;\\text{N}$ (۸.۳۹ برابر!) بزرگنمایی می‌شود. در سرعت کاری $10\\;\\text{Hz}$ ($\\omega = 62.83\\;\\text{rad/s}$): داریم $r = 3.142 > \\sqrt{2}$، لذا $T_F = 0.120$ (۸۸٪ جداسازی!) و با وجود نیروی گریز از مرکز $4.737\\;\\text{kN}$، تنها $570\\;\\text{N}$ به پی منتقل می‌شود.',
    solutionEn:
      'With $\\omega_n = 20.0\\;\\text{rad/s}$ ($3.183\\;\\text{Hz}$), resonance magnifies $480\\;\\text{N}$ to $4.03\\;\\text{kN}$ ($T_F = 8.39$). At $600\\;\\text{rpm}$ ($r=3.142 > \\sqrt{2}$), $T_F = 0.120$ (88% isolation), cutting $4.737\\;\\text{kN}$ down to just $570\\;\\text{N}$.',
    solutionTex: '(a)\\; r=1: F_0 = 480\\;\\text{N},\\; U = 4.00\\;\\text{mm},\\; T_F = 8.393 \\Rightarrow F_{T0} = 4029\\;\\text{N},\\; \\Delta E = 6.03\\;\\text{J} \\quad | \\quad (b)\\; r=3.142: F_0=4737\\;\\text{N},\\; T_F=0.120 \\Rightarrow F_{T0}=570\\;\\text{N}',
  },
  {
    id: 'ap_3_5',
    code: 'Q3.5',
    kind: 'capstone_fourier',
    difficulty: 'capstone',
    promptFa: 'تمرین جامع ۲ (سری فوریه و پاسخ دینامیکی تناوبی) — نیروی متناوب مثلثی متقارن (فرد) با دامنه $P_0 = 30\\;\\text{kN}$ و دوره تناوب $T_p = 0.50\\;\\text{s}$ به یک قاب خطی با $k = 5000\\;\\text{kN/m}$، $f_n = 6.00\\;\\text{Hz}$ و $\\zeta = 0.05$ وارد می‌شود. (الف) ضرایب سری فوریه $b_1, b_3, b_5$ را با رابطه موج مثلثی بیابید. (ب) نسبت فرکانسی $r_1, r_3, r_5$ و دامنه جابه‌جایی ماندگار هر هارمونیک را محاسبه کرده و مقایسه کنید چرا با وجود تشدید در $n=3$، شدت آن نسبت به موج مربعی کمتر است.',
    promptEn: 'Capstone 2 (Fourier Series & Periodic SDOF Response) — An odd triangular wave ($P_0 = 30\\;\\text{kN}$, $T_p = 0.50\\;\\text{s}$) excites a linear frame ($k = 5000\\;\\text{kN/m}$, $f_n = 6.00\\;\\text{Hz}$, $\\zeta = 0.05$). (a) Compute $b_1, b_3, b_5$. (b) Compute $r_n$, $R_d(r_n)$, and steady-state amplitudes $U_1, U_3, U_5$, explaining why 3rd-harmonic resonance is milder than for a square wave.',
    solutionFa:
      'فرکانس پایه $f_0 = 1/0.50 = 2.00\\;\\text{Hz}$ پس $r_1 = 2/6 = 1/3$ و $r_3 = 1.00$ (تشدید هارمونیک سوم). چون ضرایب موج مثلثی با $1/n^2$ افت می‌کنند، $b_3$ تنها یک‌نهم $b_1$ است (در حالی که در موج مربعی یک‌سوم بود!). بنابراین با وجود $R_d(1)=10.0$، دامنه هارمونیک سوم ($5.40\\;\\text{mm}$) تنها کمی از هارمونیک اول ($5.47\\;\\text{mm}$) کمتر است و موج نهایی ترکیب دو بسامد $2\\;\\text{Hz}$ و $6\\;\\text{Hz}$ خواهد بود.',
    solutionEn:
      'With $f_0=2\\;\\text{Hz}$, $r_1=1/3$ and $r_3=1.0$. Because triangular harmonics decay as $1/n^2$, $|b_3| = |b_1|/9$ (vs. $1/3$ for square waves), yielding $U_3 = 5.40\\;\\text{mm}$ comparable to $U_1 = 5.47\\;\\text{mm}$ rather than 4× larger.',
    solutionTex: 'b_1 = 24.32\\;\\text{kN},\\; b_3 = -2.70\\;\\text{kN},\\; b_5 = +0.97\\;\\text{kN} \\implies U_1 = 5.47\\;\\text{mm}\\;(R_d=1.124),\\; U_3 = 5.40\\;\\text{mm}\\;(R_d=10.0),\\; U_5 = 0.11\\;\\text{mm}',
  },
];
