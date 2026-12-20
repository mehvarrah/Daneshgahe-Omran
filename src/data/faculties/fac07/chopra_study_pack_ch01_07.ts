import type { ChopraChapterStudyPack } from './chopra_study_pack_types';

export const CHOPRA_STUDY_PACK_CH01_07: Record<string, ChopraChapterStudyPack> = {
  f7_ch01: {
    lessonId: 'f7_ch01',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۱ چوپرا',
    chapterLabelEn: 'Chopra Ch. 1',
    summaryOverviewFa:
      'در فصل اول یاد می‌گیریم چگونه یک سازه واقعی (مانند قاب یک‌طبقه یا مخزن هوایی) را به یک سیستم یک‌درجه‌آزادی (SDOF) شامل جرم متمرکز $m$، سختی جانبی $k$ و میراگر ویسکوز $c$ تبدیل کنیم. قانون دوم نیوتن و اصل دالامبر معادله حاکم $m\\ddot{u} + c\\dot{u} + ku = p(t)$ را می‌سازند و برای زلزله، حرکت پایه به یک نیروی مؤثر معادل $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ تبدیل می‌شود.',
    summaryOverviewEn:
      'Chapter 1 idealizes simple structures into SDOF systems (m, k, c), derives the equation of motion via Newton/D’Alembert equilibrium, and maps ground shaking to p_eff(t) = -m·ü_g(t).',
    keyFormulas: [
      { formulaLatex: 'm\\ddot{u} + c\\dot{u} + ku = p(t)', meaningFa: 'معادله حرکت SDOF خطی تحت نیروی خارجی', unitsFa: 'kN' },
      { formulaLatex: 'm\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)', meaningFa: 'معادله حرکت زلزله بر حسب تغییرمکان نسبی $u$', unitsFa: 'kN' },
      { formulaLatex: 'k_{\\text{frame}} = \\sum \\frac{12EI_c}{h^3}', meaningFa: 'سختی جانبی قاب یک‌طبقه (تیر صلب و پایه گیردار)', unitsFa: 'kN/m' },
    ],
    examTrapsFa: [
      'در معادله زلزله، $u(t)$ تغییرمکان نسبی سقف نسبت به زمین است، اما نیروی اینرسی تابع شتاب کل $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ است.',
      'بار ثقلی ثابت فقط مبدا تعادل را جابه‌جا می‌کند و در معادله حرکت خطی افقی ظاهر نمی‌شود (مگر اثر $P\\text{-}\\Delta$).',
      'ستون با پایه مفصلی و تیر صلب سختی $3EI/h^3$ دارد (یک‌چهارم پایه گیردار).',
    ],
    audioTracks: [
      {
        id: 'a_ch01_1',
        titleFa: 'بخش ۱: از سازه واقعی تا مدل جرم–فنر–میراگر',
        durationEstMin: 2.2,
        narrationFa:
          'سلام و خوش آمدید به فصل اول دینامیک سازه‌ها. وقتی زلزله به یک ساختمان تک‌طبقه وارد می‌شود، شتاب حرکت جرم سقف نیروی اینرسی ایجاد می‌کند. برای تحلیل دقیق، تمام جرم سقف را در یک نقطه متمرکز می‌کنیم، سختی جانبی ستون‌ها را با فنر کا نشان می‌دهیم و تمام عوامل اتلاف انرژی را در یک میراگر ویسکوز معادل با ضریب سی خلاصه می‌کنیم.',
      },
      {
        id: 'a_ch01_2',
        titleFa: 'بخش ۲: راز نیروی زلزله مؤثر در معادله حرکت',
        durationEstMin: 2.0,
        narrationFa:
          'در زلزله هیچ نیروی خارجی به بام وارد نمی‌شود، بلکه زمین زیر پای سازه حرکت می‌کند. با جایگذاری شتاب کل برابر مجموع شتاب نسبی و شتاب زمین، جمله منفی جرم ضربدر شتاب زمین به سمت راست می‌رود. این یعنی حرکت زمین دقیقاً معادل اعمال نیروی افقی منفی ام ضربدر شتاب زمین روی بام یک سازه پایه‌ثابت است.',
      },
    ],
    flashcards: [
      { id: 'fc_01_1', category: 'conceptual', frontFa: 'چرا در زلزله افزایش جرم سقف باعث افزایش نیروی لرزه‌ای می‌شود؟', frontEn: 'Why does adding roof mass raise earthquake force?', hintFa: 'سمت راست معادله حرکت زلزله.', backFa: 'زیرا نیروی زلزله مؤثر $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ مستقیماً متناسب با جرم $m$ است.', backEn: 'p_eff(t) = -m·ü_g(t) scales directly with mass m.' },
      { id: 'fc_01_2', category: 'formula', frontFa: 'سختی جانبی ستون دوسرگیردار در برابر یک‌سرمفصل (تیر صلب) چقدر است؟', frontEn: 'Fixed-fixed vs. pinned-base column lateral stiffness?', hintFa: 'نسبت ۱۲ به ۳.', backFa: 'دوسرگیردار: $12EI/h^3$ | یک‌سرمفصل: $3EI/h^3$.', backEn: 'Fixed-fixed: 12EI/h³; pinned base: 3EI/h³.' },
      { id: 'fc_01_3', category: 'definition', frontFa: 'جابه‌جایی نسبی $u(t)$ در برابر کل $u^t(t)$ چگونه است؟', frontEn: 'Relative u(t) vs. total u^t(t)?', hintFa: 'کدام‌یک در ستون لنگر ایجاد می‌کند؟', backFa: '$u^t = u + u_g$؛ نیروهای داخلی ستون‌ها صرفاً تابع جابه‌جایی نسبی $u(t)$ هستند.', backEn: 'u^t = u + u_g; internal forces depend solely on relative u(t).' },
      { id: 'fc_01_4', category: 'comparison', frontFa: 'تفاوت سختی معادل فنرهای موازی و سری چیست؟', frontEn: 'Parallel vs. series spring stiffness?', hintFa: 'تغییرمکان برابر در موازی، نیروی برابر در سری.', backFa: 'موازی: $k_{eq} = k_1+k_2$ | سری: $1/k_{eq} = 1/k_1 + 1/k_2$.', backEn: 'Parallel sums k; series sums 1/k.' },
    ],
    mcqs: [
      { id: 'q_01_1', chapterId: 'f7_ch01', chapterLabelFa: 'فصل ۱', difficulty: 'easy', questionFa: 'نیروی زلزله مؤثر وارد بر یک سیستم SDOF با جرم $m$ تحت شتاب زمین $\\ddot{u}_g(t)$ کدام است؟', questionEn: 'Effective earthquake force on an SDOF system?', hintFa: 'علامت منفی و جرم.', optionsFa: ['$-m\\ddot{u}_g(t)$', '$+ku_g(t)$', '$-c\\dot{u}_g(t)$', '$+mu_g(t)$'], correctIndex: 0, explanationFa: 'از تعادل $m(\\ddot{u}+\\ddot{u}_g)+c\\dot{u}+ku=0$ نتیجه می‌شود $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$.' },
      { id: 'q_01_2', chapterId: 'f7_ch01', chapterLabelFa: 'فصل ۱', difficulty: 'medium', questionFa: 'اگر پای هر دو ستون قاب یک‌طبقه با تیر صلب از گیردار به مفصلی تبدیل شود، سختی جانبی قاب چه نسبتی از حالت اول می‌شود؟', questionEn: 'Stiffness ratio when both column bases change from fixed to pinned?', hintFa: 'نسبت ۳ به ۱۲.', optionsFa: ['یک‌چهارم ($0.25$)', 'نصف ($0.50$)', 'چهار برابر ($4.0$)', 'بدون تغییر'], correctIndex: 0, explanationFa: 'سختی هر ستون از $12EI/h^3$ به $3EI/h^3$ می‌رسد، پس سختی کل یک‌چهارم می‌شود.' },
      { id: 'q_01_3', chapterId: 'f7_ch01', chapterLabelFa: 'فصل ۱', difficulty: 'hard', questionFa: 'اثر بار محوری فشاری ثقلی $P$ روی سختی جانبی مؤثر قاب به ارتفاع $h$ (اثر $P\\text{-}\\Delta$) کدام است؟', questionEn: 'Effect of gravity axial load P on effective lateral stiffness?', hintFa: 'ممان واژگونی $P\\cdot u$.', optionsFa: ['کاهش سختی به اندازه $P/h$ ($k_{\\text{eff}}=k-P/h$)', 'افزایش سختی به اندازه $P/h$', 'افزایش میرایی ویسکوز', 'تغییر جرم سقف'], correctIndex: 0, explanationFa: 'بار فشاری $P$ یک سختی هندسی منفی $-P/h$ ایجاد کرده و سختی مؤثر را کم می‌کند.' },
    ],
    computationalProblem: {
      id: 'p_01',
      titleFa: 'تشکیل معادله حرکت قاب فولادی یک‌طبقه',
      statementFa: 'قاب یک‌طبقه‌ای با تیر صلب، وزن سقف $W=400\\,\\text{kN}$ و دو ستون دوسرگیردار به ارتفاع $h=4\\,\\text{m}$ و $EI=24000\\,\\text{kN}\\cdot\\text{m}^2$ مفروض است. جرم $m$ و سختی $k$ را بیابید.',
      givenFa: '$W=400\\,\\text{kN},\\; h=4\\,\\text{m},\\; EI=24000\\,\\text{kN}\\cdot\\text{m}^2$',
      stepsFa: [
        'گام ۱: $m = 400 / 9.81 = 40.77\\,\\text{ton}$.',
        'گام ۲: سختی هر ستون $k_c = 12(24000)/4^3 = 4500\\,\\text{kN/m}$.',
        'گام ۳: دو ستون موازی: $k = 2(4500) = 9000\\,\\text{kN/m}$.',
      ],
      finalAnswerFa: '$m = 40.77\\,\\text{ton}$ و $k = 9000\\,\\text{kN/m}$.',
    },
    essayQuestion: {
      id: 'e_01',
      questionFa: 'چرا در مدل‌سازی دینامیکی ساختمان‌ها، از میرایی ویسکوز معادل استفاده می‌کنیم؟',
      keyPointsFa: ['خطی نگه‌داشتن معادله حرکت', 'امکان برهم‌نهی و تحلیل مودال', 'تعیین تجربی ساده از آزمایش‌ها'],
      modelAnswerFa: 'مکانیزم‌های واقعی اتلاف انرژی غیرخطی و متنوع‌اند، اما میرایی ویسکوز معادل معادله حرکت را خطی نگه می‌دارد و اتلاف انرژی هر چرخه را با دقت مهندسی بازتولید می‌کند.',
    },
  },

  f7_ch02: {
    lessonId: 'f7_ch02',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۲ چوپرا',
    chapterLabelEn: 'Chopra Ch. 2',
    summaryOverviewFa:
      'فصل ۲ ارتعاش آزاد نامیرا، میرای ویسکوز (زیربحرانی، بحرانی و فوق‌بحرانی) و میرای اصطکاک کولمب را بررسی می‌کند. فرکانس طبیعی $\\omega_n=\\sqrt{k/m}$، دوره تناوب $T_n$، کاهش لگاریتمی $\\delta$ برای اندازه‌گیری تجربی $\\zeta$ و تفاوت زوال نمایی ویسکوز با زوال خطی کولمب محورهای کلیدی این فصل‌اند.',
    summaryOverviewEn:
      'Chapter 2 covers undamped, viscously damped, and Coulomb-damped free vibration, establishing ω_n, T_n, damping ratio ζ, and logarithmic decrement δ.',
    keyFormulas: [
      { formulaLatex: '\\omega_n = \\sqrt{\\frac{k}{m}}, \\quad T_n = \\frac{2\\pi}{\\omega_n}, \\quad \\omega_D = \\omega_n\\sqrt{1-\\zeta^2}', meaningFa: 'فرکانس طبیعی، دوره تناوب و فرکانس میرا', unitsFa: 'rad/s, s' },
      { formulaLatex: '\\delta = \\frac{1}{j}\\ln\\left(\\frac{u_i}{u_{i+j}}\\right) \\approx 2\\pi\\zeta', meaningFa: 'کاهش لگاریتمی طی $j$ چرخه کامل', unitsFa: 'بی‌بعد' },
      { formulaLatex: '\\Delta u_{\\text{Coulomb}} = \\frac{4F}{k} \\;(\\text{در هر چرخه})', meaningFa: 'کاهش خطی دامنه در اصطکاک خشک کولمب', unitsFa: 'm' },
    ],
    examTrapsFa: [
      'برای $\\zeta < 0.20$، دوره میرا $T_D$ کمتر از ۲٪ با $T_n$ اختلاف دارد.',
      'در میرایی کولمب، دوره تناوب دقیقاً برابر $T_n$ باقی می‌ماند و زوال دامنه خطی است.',
      'در محاسبه کاهش لگاریتمی طی $j$ چرخه، تقسیم بر $j$ را فراموش نکنید.',
    ],
    audioTracks: [
      {
        id: 'a_ch02_1',
        titleFa: 'بخش ۱: دوره تناوب طبیعی و سه رژیم میرایی',
        durationEstMin: 2.2,
        narrationFa:
          'وقتی سازه‌ای را کمی منحرف و رها می‌کنیم، با دوره تناوب طبیعی خودش نوسان می‌کند. هرچه سازه سنگین‌تر باشد کندتر و هرچه سخت‌تر باشد تندتر می‌لرزد. نسبت میرایی زتا مشخص می‌کند که آیا نوسان داریم یا نه: سازه‌های عمرانی زتایی بین دو تا پنج درصد دارند و در ناحیه زیربحرانی نوسان می‌کنند.',
      },
      {
        id: 'a_ch02_2',
        titleFa: 'بخش ۲: اندازه‌گیری میرایی با کاهش لگاریتمی',
        durationEstMin: 1.8,
        narrationFa:
          'در آزمایشگاه برای اندازه‌گیری میرایی کافی است نسبت قله اول به قله چند چرخه بعد را اندازه بگیریم، لگاریتم طبیعی آن را بگیریم و بر دو پی ضربدر تعداد چرخه‌ها تقسیم کنیم. این روش ساده پایه شناسایی دینامیکی سازه‌هاست.',
      },
    ],
    flashcards: [
      { id: 'fc_02_1', category: 'definition', frontFa: 'میرایی بحرانی $c_{cr}$ چیست؟', frontEn: 'What is critical damping c_cr?', hintFa: 'مرز بین نوسان و بازگشت غیرنوسانی.', backFa: '$c_{cr} = 2m\\omega_n = 2\\sqrt{km}$؛ کوچک‌ترین میرایی که مانع نوسان می‌شود.', backEn: 'c_cr = 2m·ω_n; minimum damping preventing oscillation.' },
      { id: 'fc_02_2', category: 'formula', frontFa: 'نسبت میرایی $\\zeta$ از نسبت دامنه‌ها پس از $j$ چرخه؟', frontEn: 'ζ from amplitude ratio after j cycles?', hintFa: 'لگاریتم تقسیم بر $2\\pi j$.', backFa: '$\\zeta \\approx \\frac{1}{2\\pi j}\\ln(u_i/u_{i+j})$.', backEn: 'ζ ≈ ln(u_i/u_{i+j}) / (2πj).' },
      { id: 'fc_02_3', category: 'comparison', frontFa: 'تفاوت زوال دامنه در میرایی ویسکوز و کولمب؟', frontEn: 'Viscous vs. Coulomb amplitude decay?', hintFa: 'نمایی در برابر خطی.', backFa: 'ویسکوز: نمایی و $T_D > T_n$ | کولمب: خطی ($4F/k$ هر چرخه)، دوره دقیقاً $T_n$ و توقف کامل.', backEn: 'Viscous: exponential; Coulomb: linear (4F/k per cycle) at exact period T_n.' },
      { id: 'fc_02_4', category: 'conceptual', frontFa: 'در $\\zeta = 5\\%$، نسبت $T_D / T_n$ چقدر است؟', frontEn: 'At ζ = 5%, what is T_D / T_n?', hintFa: '$1/\\sqrt{1-0.05^2}$.', backFa: '$1.00125$ (تنها $0.12\\%$ اختلاف؛ در عمل $T_D \\approx T_n$).', backEn: '1.00125 — negligible 0.12% difference.' },
    ],
    mcqs: [
      { id: 'q_02_1', chapterId: 'f7_ch02', chapterLabelFa: 'فصل ۲', difficulty: 'easy', questionFa: 'اگر پس از ۴ چرخه دامنه ارتعاش آزاد از $20\\,\\text{mm}$ به $5\\,\\text{mm}$ برسد، $\\zeta$ تقریباً چند درصد است؟', questionEn: 'Find ζ if amplitude drops 20→5 mm in 4 cycles.', hintFa: '$\\ln(4)/(2\\pi\\times 4)$.', optionsFa: ['۵.۵٪', '۱۱.۰٪', '۲.۲٪', '۲۲.۰٪'], correctIndex: 0, explanationFa: '$\\zeta \\approx 1.3863 / 25.133 = 5.5\\%$.' },
      { id: 'q_02_2', chapterId: 'f7_ch02', chapterLabelFa: 'فصل ۲', difficulty: 'medium', questionFa: 'دوره تناوب ارتعاش آزاد در میرایی اصطکاک کولمب چگونه است؟', questionEn: 'Free vibration period under Coulomb damping?', hintFa: 'سختی و جرم ثابت‌اند.', optionsFa: ['دقیقاً برابر $T_n$', 'بسیار بزرگ‌تر از $T_n$', 'نصف $T_n$', 'در هر چرخه افزایش می‌یابد'], correctIndex: 0, explanationFa: 'اصطکاک خشک فقط مرکز نوسان را در هر نیم‌چرخه جابه‌جا می‌کند و دوره تناوب $T_n$ می‌ماند.' },
      { id: 'q_02_3', chapterId: 'f7_ch02', chapterLabelFa: 'فصل ۲', difficulty: 'hard', questionFa: 'سیستمی با $\\zeta = 1.0$ و شرایط $u_0>0, \\dot{u}_0=0$ چگونه برمی‌گردد؟', questionEn: 'Behavior at ζ=1 released from rest?', hintFa: '$u(t)=u_0(1+\\omega_n t)e^{-\\omega_n t}$.', optionsFa: ['سریع‌ترین بازگشت غیرنوسانی بدون عبور از صفر', 'یک‌بار از صفر می‌گذرد', 'با دامنه ثابت نوسان می‌کند', 'واگرا می‌شود'], correctIndex: 0, explanationFa: 'عبارت $(1+\\omega_n t)e^{-\\omega_n t}$ همیشه مثبت است و سریع‌ترین میرایی بدون نوسان را دارد.' },
    ],
    computationalProblem: {
      id: 'p_02',
      titleFa: 'محاسبه $T_n$، $\\zeta$ و $c$ از آزمون ارتعاش آزاد',
      statementFa: 'ساختمانی با $m=50\\,\\text{ton}$ و $k=8000\\,\\text{kN/m}$ پس از کشش $30\\,\\text{mm}$ رها شده و پس از ۵ چرخه به $10\\,\\text{mm}$ می‌رسد. $T_n$، $\\zeta$ و $c$ را بیابید.',
      givenFa: '$m=50,\\; k=8000,\\; u_0=30,\\; u_5=10\\,\\text{mm}$',
      stepsFa: [
        'گام ۱: $\\omega_n = \\sqrt{8000/50} = 12.65\\,\\text{rad/s} \\Rightarrow T_n = 0.497\\,\\text{s}$.',
        'گام ۲: $\\zeta \\approx \\ln(3)/(10\\pi) = 3.5\\%$.',
        'گام ۳: $c = 2(0.035)(50)(12.65) = 44.3\\,\\text{kN}\\cdot\\text{s/m}$.',
      ],
      finalAnswerFa: '$T_n=0.497\\,\\text{s}$، $\\zeta=3.5\\%$ و $c=44.3\\,\\text{kN}\\cdot\\text{s/m}$.',
    },
    essayQuestion: {
      id: 'e_02',
      questionFa: 'چرا میرایی اندازه‌گیری‌شده در ارتعاشات کوچک محیطی کمتر از مقدار طراحی ۵٪ در زلزله شدید است؟',
      keyPointsFa: ['ترک‌خوردگی مصالح در دامنه‌های بزرگ', 'اصطکاک اتصالات و تیغه‌های غیرسازه‌ای', 'وابستگی میرایی مؤثر به سطح تغییرشکل'],
      modelAnswerFa: 'در دامنه‌های بسیار کوچک، سازه بدون ترک‌خوردگی و لغزش است ($\\zeta \\approx 1\\text{–}2\\%$)؛ در زلزله طراحی، اصطکاک اجزای غیرسازه‌ای و باز و بسته شدن ترک‌ها میرایی مؤثر را به حدود ۵٪ می‌رساند.',
    },
  },

  f7_ch03: {
    lessonId: 'f7_ch03',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۳ چوپرا',
    chapterLabelEn: 'Chopra Ch. 3',
    summaryOverviewFa:
      'فصل ۳ پاسخ هارمونیک و تناوبی، ضریب بزرگنمایی $R_d(\\beta, \\zeta)$، تشدید ($\\beta=1$)، زاویه فاز $\\phi$، پهنای باند نیم‌توان، ضریب انتقال‌پذیری $TR$ برای جداسازی ارتعاش ($\\beta>\\sqrt{2}$)، شتاب‌نگارها و میرایی ویسکوز معادل از حلقه هیسترزیس را تحلیل می‌کند.',
    summaryOverviewEn:
      'Chapter 3 derives harmonic DAF R_d(β,ζ), phase angle φ, half-power bandwidth, isolation transmissibility TR (β>√2), accelerometers, and equivalent viscous damping.',
    keyFormulas: [
      { formulaLatex: 'R_d = \\frac{1}{\\sqrt{(1-\\beta^2)^2 + (2\\zeta\\beta)^2}}, \\quad \\tan\\phi = \\frac{2\\zeta\\beta}{1-\\beta^2}', meaningFa: 'بزرگنمایی هارمونیک و تاخیر فاز', unitsFa: 'بی‌بعد' },
      { formulaLatex: 'TR = \\sqrt{\\frac{1+(2\\zeta\\beta)^2}{(1-\\beta^2)^2+(2\\zeta\\beta)^2}}', meaningFa: 'انتقال‌پذیری نیرو به تکیه‌گاه', unitsFa: 'بی‌بعد' },
      { formulaLatex: '\\zeta = \\frac{f_b-f_a}{2f_n}, \\quad \\zeta_{eq} = \\frac{E_D}{4\\pi E_{So}}', meaningFa: 'میرایی از پهنای نیم‌توان و حلقه هیسترزیس', unitsFa: 'بی‌بعد' },
    ],
    examTrapsFa: [
      'در ناحیه ایزولاسیون ($\\beta > \\sqrt{2}$)، افزایش میرایی ویسکوز ضریب انتقال نیرو $TR$ را **افزایش** می‌دهد.',
      'در تشدید دقیق ($\\beta=1$)، $\\phi=90^\\circ$ و $R_d=1/(2\\zeta)$ است.',
      'شتاب‌نگار نیازمند $\\beta \\ll 1$ و میرایی بهینه $\\zeta \\approx 0.70$ است.',
    ],
    audioTracks: [
      {
        id: 'a_ch03_1',
        titleFa: 'بخش ۱: تشدید، فاز و سه ناحیه پاسخ هارمونیک',
        durationEstMin: 2.2,
        narrationFa:
          'نسبت فرکانس تحریک به فرکانس طبیعی سازه، یعنی بتا، رفتار سازه را تعیین می‌کند. نزدیک بتا برابر یک، پدیده تشدید رخ می‌دهد و دامنه به یک تقسیم بر دو زتا می‌رسد و تغییرمکان نود درجه از نیرو عقب می‌افتد.',
      },
      {
        id: 'a_ch03_2',
        titleFa: 'بخش ۲: جداسازی ارتعاش ماشین‌آلات و دام میرایی بالا',
        durationEstMin: 2.0,
        narrationFa:
          'برای جلوگیری از انتقال لرزش دستگاه دوار به دال بتنی، باید نسبت فرکانس بتا بزرگ‌تر از رادیکال دو باشد. جالب است که در این ناحیه، افزایش میرایی ویسکوز انتقال نیرو را بیشتر می‌کند؛ پس باید میرایی متعادل انتخاب شود.',
      },
    ],
    flashcards: [
      { id: 'fc_03_1', category: 'formula', frontFa: 'ضریب بزرگنمایی در تشدید برای $\\zeta=2\\%$ و $\\zeta=5\\%$؟', frontEn: 'Resonant DAF at ζ=2% and 5%?', hintFa: '$1/(2\\zeta)$.', backFa: 'به ترتیب $25$ و $10$.', backEn: '25 and 10.' },
      { id: 'fc_03_2', category: 'conceptual', frontFa: 'شرط کاهش نیروی انتقالی ($TR < 1$) در جداسازی ارتعاش چیست؟', frontEn: 'Condition for TR < 1 in vibration isolation?', hintFa: 'نقطه تقاطع منحنی‌های $TR$.', backFa: '$\\beta = \\omega/\\omega_n > \\sqrt{2} \\approx 1.414$.', backEn: 'β > √2 ≈ 1.414.' },
      { id: 'fc_03_3', category: 'definition', frontFa: 'نقاط نیم‌توان (Half-Power) کجا هستند؟', frontEn: 'Where are Half-Power points?', hintFa: 'تقسیم پیک بر $\\sqrt{2}$.', backFa: 'دو فرکانس $f_a, f_b$ که در آن‌ها دامنه برابر $0.707$ مقدار اوج تشدید است.', backEn: 'Frequencies flanking resonance at peak / √2.' },
      { id: 'fc_03_4', category: 'comparison', frontFa: 'تفاوت فرکانس طبیعی شتاب‌نگار و لرزه‌سنج جابه‌جایی؟', frontEn: 'Accelerometer vs. displacement transducer ω_n?', hintFa: 'نسبت $\\beta$.', backFa: 'شتاب‌نگار: $\\omega_n$ خیلی بالا ($\\beta \\ll 1$) | جابه‌جایی‌سنج: $\\omega_n$ خیلی پایین ($\\beta \\gg 1$).', backEn: 'Accelerometer: high ω_n; displacement sensor: low ω_n.' },
    ],
    mcqs: [
      { id: 'q_03_1', chapterId: 'f7_ch03', chapterLabelFa: 'فصل ۳', difficulty: 'easy', questionFa: 'در تشدید دقیق ($\\beta=1$) با $\\zeta=5\\%$، زاویه فاز $\\phi$ و $R_d$ چقدر است؟', questionEn: 'Phase φ and DAF R_d at β=1, ζ=5%?', hintFa: '$\\phi=90^\\circ$ و $1/2\\zeta$.', optionsFa: ['$\\phi=90^\\circ$ و $R_d=10$', '$\\phi=0^\\circ$ و $R_d=20$', '$\\phi=180^\\circ$ و $R_d=5$', '$\\phi=45^\\circ$ و $R_d=10$'], correctIndex: 0, explanationFa: 'در $\\beta=1$، $\\phi=90^\\circ$ و $R_d = 1/(2\\times 0.05) = 10$.' },
      { id: 'q_03_2', chapterId: 'f7_ch03', chapterLabelFa: 'فصل ۳', difficulty: 'medium', questionFa: 'در ناحیه ایزولاسیون ($\\beta=2.5$)، افزایش میرایی از ۵٪ به ۲۰٪ چه اثری روی نیروی انتقالی دارد؟', questionEn: 'At β=2.5, raising ζ from 5% to 20% does what to TR?', hintFa: 'نیروی میراگر متناسب با $\\omega$ منتقل می‌شود.', optionsFa: ['نیروی انتقالی افزایش می‌یابد', 'نیروی انتقالی کاهش می‌یابد', 'صفر می‌شود', 'تغییر نمی‌کند'], correctIndex: 0, explanationFa: 'در $\\beta > \\sqrt{2}$، افزایش میرایی باعث افزایش $TR$ می‌شود.' },
      { id: 'q_03_3', chapterId: 'f7_ch03', chapterLabelFa: 'فصل ۳', difficulty: 'hard', questionFa: 'اگر در آزمایش چرخه‌ای $E_D=62.8\\,\\text{kJ}$ و $E_{So}=100\\,\\text{kJ}$ باشد، $\\zeta_{eq}$ چند درصد است؟', questionEn: 'Find ζ_eq for E_D=62.8 kJ, E_So=100 kJ.', hintFa: '$E_D/(4\\pi E_{So})$.', optionsFa: ['۵.۰٪', '۱۰.۰٪', '۲.۵٪', '۱۵.۷٪'], correctIndex: 0, explanationFa: '$\\zeta_{eq} = 62.8 / (4\\pi \\times 100) = 5.0\\%$.' },
    ],
    computationalProblem: {
      id: 'p_03',
      titleFa: 'طراحی پایه فنری ایزولاسیون ماشین دوار',
      statementFa: 'کمپرسوری با $m=500\\,\\text{kg}$ در $1200\\,\\text{rpm}$ کار می‌کند. برای $TR \\le 0.125$ با فرض $\\zeta \\approx 0$، حداکثر سختی فنر $k$ را بیابید.',
      givenFa: '$m=500\\,\\text{kg},\\; f=20\\,\\text{Hz},\\; TR=0.125$',
      stepsFa: [
        'گام ۱: $\\omega = 2\\pi(20) = 125.66\\,\\text{rad/s}$.',
        'گام ۲: $1/(\\beta^2-1) = 0.125 \\Rightarrow \\beta = 3.0 \\Rightarrow \\omega_n = 41.89\\,\\text{rad/s}$.',
        'گام ۳: $k = m\\omega_n^2 = 500(41.89)^2 = 877.3\\,\\text{kN/m}$.',
      ],
      finalAnswerFa: '$k \\le 877.3\\,\\text{kN/m}$.',
    },
    essayQuestion: {
      id: 'e_03',
      questionFa: 'چرا در تحریک تناوبی غیرسینوسی (سری فوریه)، حتی اگر فرکانس پایه دور از $\\omega_n$ باشد باز هم امکان تشدید وجود دارد؟',
      keyPointsFa: ['تجزیه به هارمونیک‌های $j\\omega_0$', 'انطباق هارمونیک‌های بالاتر با $\\omega_n$', 'بزرگنمایی انتخابی آن مؤلفه'],
      modelAnswerFa: 'نیروی تناوبی شامل هارمونیک‌های $j\\omega_0$ است؛ اگر یکی از هارمونیک‌های بالاتر با $\\omega_n$ منطبق شود، آن مؤلفه دچار تشدید شده و پاسخ را تسخیر می‌کند.',
    },
  },

  f7_ch04: {
    lessonId: 'f7_ch04',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۴ چوپرا',
    chapterLabelEn: 'Chopra Ch. 4',
    summaryOverviewFa:
      'فصل ۴ پاسخ ضربه واحد $h(t)$، انتگرال کانولوشن دوهامل، بارهای پله‌ای، شیب‌دار و پالس‌های مستطیلی، نیم‌سینوسی و مثلثی و طیف شوک را بررسی می‌کند. برای پالس‌های کوتاه ($t_d/T_n < 1/4$)، پاسخ صرفاً تابع مساحت ایمپالس $\\mathcal{I} = \\int p\\,dt$ است و میرایی اثر ناچیزی دارد.',
    summaryOverviewEn:
      'Chapter 4 establishes unit-impulse response, Duhamel’s integral, step/ramp/pulse excitations, and shock spectra proving impulse-area governance for short pulses.',
    keyFormulas: [
      { formulaLatex: 'u(t) = \\frac{1}{m\\omega_D}\\int_0^t p(\\tau)e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\omega_D(t-\\tau)\\,d\\tau', meaningFa: 'انتگرال دوهامل برای بار دلخواه (سیستم خطی)', unitsFa: 'm' },
      { formulaLatex: 'u_o \\approx \\frac{\\mathcal{I}}{m\\omega_n} \\quad (t_d/T_n < 0.25)', meaningFa: 'تقریب ضربه خالص برای پالس کوتاه', unitsFa: 'm' },
      { formulaLatex: 'R_{d,\\text{step}} = 2.0, \\quad R_{d,\\text{half-sine}} \\approx 1.77', meaningFa: 'بزرگنمایی بار پله‌ای و نیم‌سینوسی نامیرا', unitsFa: 'بی‌بعد' },
    ],
    examTrapsFa: [
      'بیشینه تغییرمکان پالس کوتاه معمولاً در فاز دوم (ارتعاش آزاد پس از قطع بار) رخ می‌دهد.',
      'انتگرال دوهامل فقط برای سیستم‌های خطی معتبر است.',
      'بار پله‌ای ناگهانی بدون میرایی دقیقاً بزرگنمایی $2.0$ می‌دهد.',
    ],
    audioTracks: [
      {
        id: 'a_ch04_1',
        titleFa: 'بخش ۱: منطق انتگرال دوهامل و بارهای پله‌ای',
        durationEstMin: 2.0,
        narrationFa:
          'ایده دوهامل ساده است: هر بار دلخواه را به رشته‌ای از ضربه‌های باریک می‌شکنیم؛ هر ضربه یک سرعت آنی می‌دهد و جمع پاسخ‌های آزاد تمام ضربه‌های قبلی، پاسخ کل سازه را می‌سازد.',
      },
      {
        id: 'a_ch04_2',
        titleFa: 'بخش ۲: قانون طلایی پالس‌های کوتاه در طیف شوک',
        durationEstMin: 1.8,
        narrationFa:
          'وقتی مدت پالس کمتر از یک‌چهارم دوره تناوب سازه باشد، شکل موج اهمیتی ندارد و فقط مساحت زیر نمودار نیرو یعنی ایمپالس کل، بیشینه تغییرمکان را تعیین می‌کند و میرایی فرصت اثرگذاری ندارد.',
      },
    ],
    flashcards: [
      { id: 'fc_04_1', category: 'formula', frontFa: 'سرعت اولیه ناشی از ضربه آنی $\\mathcal{I}$ روی جرم $m$؟', frontEn: 'Initial velocity from impulse I?', hintFa: 'تکانه خطی.', backFa: '$\\dot{u}(0^+) = \\mathcal{I}/m$ و $u(0^+)=0$.', backEn: 'u̇(0+) = I/m.' },
      { id: 'fc_04_2', category: 'conceptual', frontFa: 'چرا بار پله‌ای ناگهانی نامیرا $R_d = 2$ می‌دهد؟', frontEn: 'Why does sudden step load give R_d = 2?', hintFa: 'تعادل کار و انرژی کرنشی.', backFa: '$p_0 u_{\\max} = \\frac{1}{2}k u_{\\max}^2 \\Rightarrow u_{\\max} = 2 p_0/k$.', backEn: 'Work p_0·u = ½ku² ⇒ u = 2 u_st.' },
      { id: 'fc_04_3', category: 'comparison', frontFa: 'بیشینه $R_d$ برای پالس مستطیلی، نیم‌سینوسی و مثلثی؟', frontEn: 'Peak R_d for rect, half-sine, and triangular pulses?', hintFa: '۲، ۱.۷۷، ۱.۵۲.', backFa: 'مستطیلی: $2.0$ | نیم‌سینوسی: $1.77$ | مثلثی: $1.52$.', backEn: 'Rect: 2.0; Half-sine: 1.77; Triangular: 1.52.' },
      { id: 'fc_04_4', category: 'definition', frontFa: 'محورهای طیف شوک کدامند؟', frontEn: 'Shock spectrum axes?', hintFa: 'نسبت مدت پالس و $R_d$.', backFa: 'افقی: $t_d/T_n$ | عمودی: ضریب بزرگنمایی بیشینه $R_d$.', backEn: 'Horizontal: t_d/T_n; vertical: peak R_d.' },
    ],
    mcqs: [
      { id: 'q_04_1', chapterId: 'f7_ch04', chapterLabelFa: 'فصل ۴', difficulty: 'easy', questionFa: 'بیشینه تغییرمکان نامیرا تحت بار پله‌ای ناگهانی $p_0$ کدام است؟', questionEn: 'Peak undamped step displacement?', hintFa: 'دو برابر استاتیکی.', optionsFa: ['$2p_0/k$', '$p_0/k$', '$\\pi p_0/k$', '$0.5p_0/k$'], correctIndex: 0, explanationFa: 'در $t=T_n/2$ داریم $u_{\\max} = 2p_0/k$.' },
      { id: 'q_04_2', chapterId: 'f7_ch04', chapterLabelFa: 'فصل ۴', difficulty: 'medium', questionFa: 'پالس مثلثی با $t_d = 0.1 T_n$ و اوج $p_0$ چه بیشینه تغییرمکانی ایجاد می‌کند؟', questionEn: 'Peak disp. for short triangular pulse t_d=0.1 T_n?', hintFa: 'مساحت مثلث $\\frac{1}{2}p_0 t_d$.', optionsFa: ['$\\frac{0.5 p_0 t_d}{m\\omega_n}$', '$2p_0/k$', '$p_0/k$', '$0$'], correctIndex: 0, explanationFa: 'با تقریب پالس کوتاه: $u_o \\approx \\mathcal{I}/(m\\omega_n) = 0.5 p_0 t_d / (m\\omega_n)$.' },
      { id: 'q_04_3', chapterId: 'f7_ch04', chapterLabelFa: 'فصل ۴', difficulty: 'hard', questionFa: 'در پالس مستطیلی با $t_d = 0.5 T_n$، اوج پاسخ چه زمانی و با چه $R_d$ رخ می‌دهد؟', questionEn: 'Peak timing & R_d for rectangular pulse t_d = 0.5 T_n?', hintFa: 'پایان نیم‌چرخه اول.', optionsFa: ['در $t=t_d=T_n/2$ با $R_d=2.0$', 'در $t=T_n$ با $R_d=1.0$', 'در $t=0.25 T_n$', 'در $t=2T_n$'], correctIndex: 0, explanationFa: 'در $t=T_n/2$ پاسخ به اوج $2 u_{st}$ می‌رسد.' },
    ],
    computationalProblem: {
      id: 'p_04',
      titleFa: 'تحلیل پالس انفجاری کوتاه با تقریب ایمپالس',
      statementFa: 'دیواره‌ای با $m=20\\,\\text{ton}$ و $T_n=0.8\\,\\text{s}$ تحت پالس مثلثی با $p_0=600\\,\\text{kN}$ و $t_d=0.08\\,\\text{s}$ قرار می‌گیرد. $u_o$ را بیابید.',
      givenFa: '$m=20,\\; T_n=0.8,\\; p_0=600,\\; t_d=0.08$',
      stepsFa: [
        'گام ۱: $t_d/T_n = 0.10 < 0.25$ ← تقریب ایمپالس دقیق است.',
        'گام ۲: $\\mathcal{I} = 0.5(600)(0.08) = 24\\,\\text{kN}\\cdot\\text{s}$ و $\\omega_n = 7.854\\,\\text{rad/s}$.',
        'گام ۳: $u_o = 24/(20\\times 7.854) = 15.3\\,\\text{cm}$.',
      ],
      finalAnswerFa: '$u_o \\approx 15.3\\,\\text{cm}$.',
    },
    essayQuestion: {
      id: 'e_04',
      questionFa: 'افزایش زمان صعود بار پله‌ای ($t_r$) چگونه اثر دینامیکی را کاهش می‌دهد؟',
      keyPointsFa: ['کاهش $R_d$ از ۲ به سمت ۱', 'در $t_r/T_n = 1, 2, 3, \\dots$ پاسخ دقیقاً استاتیکی می‌شود', 'تبدیل بار ضربه‌ای به شبه‌استاتیکی'],
      modelAnswerFa: 'با بزرگ‌تر شدن $t_r/T_n$، اعمال بار نرم‌تر شده و بزرگنمایی به سمت ۱ میل می‌کند؛ در مضارب صحیح $T_n$، نوسان پس از صعود کاملاً حذف می‌شود.',
    },
  },

  f7_ch05: {
    lessonId: 'f7_ch05',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۵ چوپرا',
    chapterLabelEn: 'Chopra Ch. 5',
    summaryOverviewFa:
      'فصل ۵ روش‌های انتگرال‌گیری گام‌به‌گام عددی را برای شتاب‌نگاشت‌های واقعی و سیستم‌های غیرخطی معرفی می‌کند: درون‌یابی خطی تحریک، تفاضل مرکزی صریح ($\\Delta t/T_n < 1/\\pi$) و خانواده نیومارک (شتاب متوسط ثابت پایدار مطلق و شتاب خطی) با تکرار نیوتن–رافسون.',
    summaryOverviewEn:
      'Chapter 5 presents numerical time-stepping methods: piecewise-linear interpolation, explicit Central Difference, and Newmark’s methods with Newton–Raphson iteration.',
    keyFormulas: [
      { formulaLatex: '\\text{Central Diff: } \\frac{\\Delta t}{T_n} < \\frac{1}{\\pi} \\approx 0.318', meaningFa: 'آستانه پایداری صریح تفاضل مرکزی', unitsFa: 'بی‌بعد' },
      { formulaLatex: '\\text{Newmark Avg-Acc: } \\gamma=\\tfrac{1}{2},\\; \\beta=\\tfrac{1}{4} \\;(\\text{پایدار مطلق})', meaningFa: 'پارامترهای نیومارک شتاب متوسط بدون میرایی عددی', unitsFa: 'بی‌بعد' },
      { formulaLatex: '\\hat{k} = k + \\frac{\\gamma}{\\beta\\Delta t}c + \\frac{1}{\\beta(\\Delta t)^2}m', meaningFa: 'سختی مؤثر افزایشی نیومارک', unitsFa: 'kN/m' },
    ],
    examTrapsFa: [
      'برای سنجش دقت، گام زمانی را نصف کنید و تغییر کمیت هدف را بسنجید. پایداری به‌تنهایی دقت را تضمین نمی‌کند.',
      'در تفاضل مرکزی، مقدار شروع $u_{-1}$ را پیش از گام اول محاسبه کنید.',
      'در سیستم غیرخطی بدون تکرار نیوتن–رافسون، خطای نیروی نامتعادل انباشته می‌شود.',
    ],
    audioTracks: [
      {
        id: 'a_ch05_1',
        titleFa: 'بخش ۱: چرا به حلگرهای گام‌به‌گام عددی نیاز داریم؟',
        durationEstMin: 2.0,
        narrationFa:
          'رکورد زلزله مجموعه‌ای از اعداد گسسته است و در حالت غیرخطی سختی ستون‌ها مدام عوض می‌شود؛ پس راه‌حل تحلیلی ممکن نیست و پاسخ باید در گام‌های زمانی ریز دلتا تی به صورت عددی ساخته شود.',
      },
      {
        id: 'a_ch05_2',
        titleFa: 'بخش ۲: تفاضل مرکزی صریح در برابر نیومارک ضمنی',
        durationEstMin: 2.0,
        narrationFa:
          'تفاضل مرکزی سریع است اما اگر گام زمانی از دورهٔ تناوب تقسیم بر عدد پی بگذرد واگرا می‌شود. نیومارک شتاب متوسط با بتای یک‌چهارم پایدار مطلق است، اما برای دقت مهندسی بهتر است گام زمانی از یک‌دهم دوره تناوب بیشتر نشود.',
      },
    ],
    flashcards: [
      { id: 'fc_05_1', category: 'comparison', frontFa: 'حد پایداری تفاضل مرکزی، شتاب خطی و شتاب متوسط؟', frontEn: 'Stability limits of CD, Linear Acc, Avg Acc?', hintFa: '$0.318$، $0.551$ و $\\infty$.', backFa: 'تفاضل مرکزی: $0.318$ | شتاب خطی: $0.551$ | شتاب متوسط: پایدار مطلق.', backEn: 'CD: 0.318; Linear Acc: 0.551; Avg Acc: unconditional.' },
      { id: 'fc_05_2', category: 'definition', frontFa: 'کشیدگی دوره تناوب (Period Elongation) چیست؟', frontEn: 'What is numerical period elongation?', hintFa: 'طویل‌شدن مصنوعی دوره محاسباتی.', backFa: 'در ارتعاش آزاد بدون میرایی، دورهٔ محاسباتی نیومارک شتاب متوسط با ۱۰ گام در هر دوره حدود ۳٫۲۱ درصد بلندتر از دورهٔ واقعی است.', backEn: 'In undamped free vibration, Newmark average acceleration with ten steps per period elongates the period by about 3.21%.' },
      { id: 'fc_05_3', category: 'formula', frontFa: 'فرمول $u_{-1}$ در تفاضل مرکزی؟', frontEn: 'Starting u_{-1} formula in Central Difference?', hintFa: 'بسط تیلور در $t=0$.', backFa: '$u_{-1} = u_0 - \\Delta t\\dot{u}_0 + \\frac{\\Delta t^2}{2}\\ddot{u}_0$.', backEn: 'u_{-1} = u_0 - Δt·u̇_0 + ½Δt²·ü_0.' },
      { id: 'fc_05_4', category: 'conceptual', frontFa: 'کارکرد نیوتن–رافسون در نیومارک غیرخطی چیست؟', frontEn: 'Role of Newton–Raphson in nonlinear Newmark?', hintFa: 'حذف نیروی نامتعادل $\\Delta R$.', backFa: 'تکرار با سختی مماسی تا صفر شدن نیروی نامتعادل $\\Delta R$ در انتهای هر گام.', backEn: 'Iteratively eliminates residual unbalanced force ΔR.' },
    ],
    mcqs: [
      { id: 'q_05_1', chapterId: 'f7_ch05', chapterLabelFa: 'فصل ۵', difficulty: 'easy', questionFa: 'پارامترهای نیومارک شتاب متوسط ثابت کدامند؟', questionEn: 'Average Acceleration Newmark parameters?', hintFa: 'بدون میرایی عددی.', optionsFa: ['$\\gamma=1/2,\\; \\beta=1/4$', '$\\gamma=1/2,\\; \\beta=1/6$', '$\\gamma=1/2,\\; \\beta=0$', '$\\gamma=1,\\; \\beta=1/2$'], correctIndex: 0, explanationFa: 'جفت $(1/2, 1/4)$ پایداری مطلق و صفر میرایی عددی دارد.' },
      { id: 'q_05_2', chapterId: 'f7_ch05', chapterLabelFa: 'فصل ۵', difficulty: 'medium', questionFa: 'برای $T_n=0.5\\,\\text{s}$، حداکثر گام پایدار تفاضل مرکزی چقدر است؟', questionEn: 'Max stable Δt for CD if T_n = 0.5 s?', hintFa: '$T_n/\\pi$.', optionsFa: ['$0.159\\,\\text{s}$', '$0.275\\,\\text{s}$', '$0.500\\,\\text{s}$', '$0.050\\,\\text{s}$'], correctIndex: 0, explanationFa: '$0.5 / \\pi = 0.159\\,\\text{s}$.' },
      { id: 'q_05_3', chapterId: 'f7_ch05', chapterLabelFa: 'فصل ۵', difficulty: 'hard', questionFa: 'مزیت نیوتن–رافسون اصلاح‌شده نسبت به کامل چیست؟', questionEn: 'Advantage of Modified over Full Newton–Raphson?', hintFa: 'تعداد تجزیه ماتریس سختی.', optionsFa: ['تشکیل و تجزیه سختی مماسی فقط یک‌بار در ابتدای گام', 'حذف نیاز به کنترل تعادل', 'فقط برای سیستم خطی است', 'همواره در یک تکرار همگراست'], correctIndex: 0, explanationFa: 'از تجزیه مکرر سختی درون تکرارها جلوگیری می‌کند و در MDOF بسیار اقتصادی است.' },
    ],
    computationalProblem: {
      id: 'p_05',
      titleFa: 'محاسبه سختی مؤثر نیومارک',
      statementFa: 'با $m=10\\,\\text{ton}$، $k=1600\\,\\text{kN/m}$، $c=12.65\\,\\text{kN}\\cdot\\text{s/m}$ و $\\Delta t=0.05\\,\\text{s}$ در شتاب متوسط نیومارک، $\\hat{k}$ را بیابید.',
      givenFa: '$m=10,\\; k=1600,\\; c=12.65,\\; \\Delta t=0.05,\\; \\gamma=0.5,\\; \\beta=0.25$',
      stepsFa: [
        'گام ۱: $\\frac{\\gamma}{\\beta\\Delta t}=40$ و $\\frac{1}{\\beta\\Delta t^2}=1600$.',
        'گام ۲: $\\hat{k} = 1600 + 40(12.65) + 1600(10) = 18106\\,\\text{kN/m}$.',
      ],
      finalAnswerFa: '$\\hat{k} = 18106\\,\\text{kN/m}$.',
    },
    essayQuestion: {
      id: 'e_05',
      questionFa: 'چرا روش درون‌یابی خطی تحریک برای سازه خطی دقیق ولی برای سازه غیرخطی ناکارآمد است؟',
      keyPointsFa: ['استفاده از حل بسته خطی', 'ثابت بودن سختی در کل گام', 'تغییر سختی مماسی هنگام تسلیم'],
      modelAnswerFa: 'درون‌یابی خطی متکی به حل بسته معادله خطی با ضرایب ثابت است؛ با ورود به تسلیم و تغییر سختی، این فرمول بسته نامعتبر می‌شود.',
    },
  },

  f7_ch06: {
    lessonId: 'f7_ch06',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۶ چوپرا',
    chapterLabelEn: 'Chopra Ch. 6',
    summaryOverviewFa:
      'فصل ۶ طیف پاسخ تغییرمکان $D$، شبه‌سرعت $V=\\omega_n D$ و شبه‌شتاب $A=\\omega_n^2 D$، نمودار چهارطرفه سه‌گانه (Tripartite)، سه ناحیه شتاب/سرعت/تغییرمکان و طیف طرح هموار نیومارک–هال را آموزش می‌دهد.',
    summaryOverviewEn:
      'Chapter 6 develops D–V–A earthquake response spectra, tripartite logarithmic plots, spectral sensitivity zones, and smooth Newmark–Hall elastic design spectra.',
    keyFormulas: [
      { formulaLatex: 'V = \\omega_n D, \\quad A = \\omega_n^2 D, \\quad V_{bo} = \\frac{A}{g}W', meaningFa: 'روابط طیف سه‌گانه و برش پایه الاستیک', unitsFa: 'm/s, m/s², kN' },
      { formulaLatex: 'A(T_n \\to 0) \\to \\text{PGA}, \\quad D(T_n \\to \\infty) \\to \\text{PGD}', meaningFa: 'مقادیر حدی سازه کاملاً صلب و کاملاً نرم', unitsFa: 'g, m' },
    ],
    examTrapsFa: [
      'سازه کاملاً صلب ($T_n \\to 0$) تغییرمکان صفر ولی شتاب برابر $PGA$ دارد (برش پایه صفر نیست!).',
      'طیف پاسخ متعلق به یک زلزله خاص با نوسانات تند است؛ طیف طرح منحنی هموار آماری برای طراحی است.',
      'شبه‌شتاب $A$ مستقیماً نیروی الاستیک ستون $f_{So}=mA$ را می‌دهد.',
    ],
    audioTracks: [
      {
        id: 'a_ch06_1',
        titleFa: 'بخش ۱: طیف پاسخ چگونه ساخته و خوانده می‌شود؟',
        durationEstMin: 2.2,
        narrationFa:
          'اگر صد نوسانگر با دوره‌های تناوب مختلف را زیر یک زلزله قرار دهیم و بیشینه پاسخ هرکدام را ثبت کنیم، طیف پاسخ شکل می‌گیرد. با داشتن این نمودار، فقط با دانستن دوره تناوب سازه، برش پایه و تغییرمکان بیشینه فوراً به دست می‌آید.',
      },
      {
        id: 'a_ch06_2',
        titleFa: 'بخش ۲: سه قلمرو طیف و طیف طرح نیومارک–هال',
        durationEstMin: 1.8,
        narrationFa:
          'سازه‌های کوتاه‌دوره به شتاب زمین، سازه‌های میانی به سرعت زمین و سازه‌های بسیار بلند به تغییرمکان زمین حساس‌اند. طیف طرح نیومارک–هال با هموارسازی آماری رکوردهای متعدد، ابزار اصلی طراحی لرزه‌ای است.',
      },
    ],
    flashcards: [
      { id: 'fc_06_1', category: 'formula', frontFa: 'در $T_n=1.0\\,\\text{s}$ و $A=0.60g$، تغییرمکان طیفی $D$ چقدر است؟', frontEn: 'Find D if A=0.60g at T_n=1.0 s.', hintFa: '$D = A/\\omega_n^2$.', backFa: '$D = 0.60(9.81)/(2\\pi)^2 = 14.9\\,\\text{cm}$.', backEn: '14.9 cm.' },
      { id: 'fc_06_2', category: 'conceptual', frontFa: 'رفتار حدی سازه بسیار نرم ($T_n \\to \\infty$)؟', frontEn: 'Limiting behavior as T_n → ∞?', hintFa: 'جرم در فضا ثابت می‌ماند.', backFa: '$D \\to \\text{PGD}$ و برش پایه $A \\to 0$.', backEn: 'D → PGD and A → 0.' },
      { id: 'fc_06_3', category: 'comparison', frontFa: 'تفاوت طیف پاسخ با طیف طرح؟', frontEn: 'Response vs. Design Spectrum?', hintFa: 'یک رکورد در برابر آمار هموار.', backFa: 'طیف پاسخ پُرنوسان و مربوط به یک رکورد؛ طیف طرح هموار و آماری برای زلزله‌های آینده.', backEn: 'Jagged single-record vs. smooth statistical design envelope.' },
      { id: 'fc_06_4', category: 'definition', frontFa: 'چرا از شبه‌شتاب $A$ به جای شتاب کل استفاده می‌شود؟', frontEn: 'Why use pseudo-acceleration A?', hintFa: 'نیروی الاستیک ستون.', backFa: 'زیرا $f_{So} = kD = m(\\omega_n^2 D) = mA$ دقیقاً نیروی الاستیک سازه را می‌دهد.', backEn: 'f_So = kD = mA gives exact peak elastic spring force.' },
    ],
    mcqs: [
      { id: 'q_06_1', chapterId: 'f7_ch06', chapterLabelFa: 'فصل ۶', difficulty: 'easy', questionFa: 'برش پایه سازه‌ای با $W=1000\\,\\text{kN}$ و $A=0.45g$ چقدر است؟', questionEn: 'Elastic base shear for W=1000 kN, A=0.45g?', hintFa: '$(A/g)W$.', optionsFa: ['$450\\,\\text{kN}$', '$45\\,\\text{kN}$', '$2222\\,\\text{kN}$', '$981\\,\\text{kN}$'], correctIndex: 0, explanationFa: '$V_{bo} = 0.45 \\times 1000 = 450\\,\\text{kN}$.' },
      { id: 'q_06_2', chapterId: 'f7_ch06', chapterLabelFa: 'فصل ۶', difficulty: 'medium', questionFa: 'در کدام ناحیه طیف، میرایی کمترین اثر را دارد؟', questionEn: 'Where does damping have least effect?', hintFa: 'دو انتهای طیف.', optionsFa: ['بسیار صلب ($T_n \\to 0$) و بسیار نرم ($T_n \\to \\infty$)', 'فلات شتاب میانی', 'ناحیه سرعت‌حساس', 'همه‌جا یکسان است'], correctIndex: 0, explanationFa: 'در دو انتهای طیف، پاسخ به $PGA$ و $PGD$ قفل شده و میرایی بی‌اثر است.' },
      { id: 'q_06_3', chapterId: 'f7_ch06', chapterLabelFa: 'فصل ۶', difficulty: 'hard', questionFa: 'اگر در $T_n=0.5\\,\\text{s}$، $V=0.80\\,\\text{m/s}$ باشد، $A$ چند $g$ است؟', questionEn: 'Find A in g if V=0.80 m/s at T_n=0.5 s.', hintFa: '$A = \\omega_n V$.', optionsFa: ['$1.02g$', '$0.51g$', '$0.16g$', '$2.05g$'], correctIndex: 0, explanationFa: '$A = (4\\pi)(0.80)/9.81 = 1.025g$.' },
    ],
    computationalProblem: {
      id: 'p_06',
      titleFa: 'تعیین برش پایه، لنگر و تغییرمکان از طیف',
      statementFa: 'برج آبی با $h=15\\,\\text{m}$، $W=600\\,\\text{kN}$ و $T_n=0.8\\,\\text{s}$ در زلزله‌ای با $A=0.55g$ قرار دارد. $V_{bo}$، $M_{bo}$ و $D$ را بیابید.',
      givenFa: '$h=15,\\; W=600,\\; T_n=0.8,\\; A=0.55g$',
      stepsFa: [
        'گام ۱: $V_{bo} = 0.55(600) = 330\\,\\text{kN}$ و $M_{bo} = 330(15) = 4950\\,\\text{kN}\\cdot\\text{m}$.',
        'گام ۲: $\\omega_n = 7.854\\,\\text{rad/s} \\Rightarrow D = 0.55(9.81)/7.854^2 = 8.75\\,\\text{cm}$.',
      ],
      finalAnswerFa: '$V_{bo}=330\\,\\text{kN}$، $M_{bo}=4950\\,\\text{kN}\\cdot\\text{m}$، $D=8.75\\,\\text{cm}$.',
    },
    essayQuestion: {
      id: 'e_06',
      questionFa: 'چرا برای طراحی ساختمان جدید از طیف طرح هموار استفاده می‌کنیم نه طیف یک زلزله منفرد؟',
      keyPointsFa: ['قله‌ها و دره‌های تصادفی رکورد منفرد', 'خطر کم‌برآوردی در صورت افتادن $T_n$ در دره', 'پوشش آماری زلزله‌های آینده'],
      modelAnswerFa: 'طیف یک رکورد منفرد دره‌های موضعی عمیقی دارد که طراحی بر مبنای آن‌ها غیرایمن است؛ طیف طرح هموار میانگین آماری رکوردهای متعدد برای زلزله‌های آینده است.',
    },
  },

  f7_ch07: {
    lessonId: 'f7_ch07',
    partId: 'part1_sdof',
    chapterLabelFa: 'فصل ۷ چوپرا',
    chapterLabelEn: 'Chopra Ch. 7',
    summaryOverviewFa:
      'فصل ۷ رفتار سیستم الاستوپلاستیک (EPP)، ضریب کاهش مقاومت تسلیم $R_y = f_o/f_y$، شکل‌پذیری $\\mu = u_m/u_y$، طیف‌های غیرالاستیک با شکل‌پذیری ثابت، موازنه انرژی هیسترتیک و روابط نیومارک–هال ($R_y=1, \\sqrt{2\\mu-1}, \\mu$) را ارائه می‌دهد.',
    summaryOverviewEn:
      'Chapter 7 analyzes elastoplastic SDOF response, yield strength reduction R_y, ductility μ, constant-ductility spectra, hysteretic energy balance, and Newmark–Hall rules.',
    keyFormulas: [
      { formulaLatex: '\\mu = \\frac{u_m}{u_y}, \\quad R_y = \\frac{f_o}{f_y}, \\quad \\frac{u_m}{u_o} = \\frac{\\mu}{R_y}', meaningFa: 'شکل‌پذیری، ضریب کاهش و نسبت تغییرمکان', unitsFa: 'بی‌بعد' },
      { formulaLatex: 'R_y = \\sqrt{2\\mu-1} \\;(\\text{انرژی برابر}), \\quad R_y = \\mu \\;(\\text{تغییرمکان برابر})', meaningFa: 'روابط نیومارک–هال برای طیف غیرالاستیک', unitsFa: 'بی‌بعد' },
    ],
    examTrapsFa: [
      'قانون تغییرمکان برابر ($u_m \\approx u_o$) برای سازه‌های کوتاه‌دوره برقرار نیست و در آنجا $u_m \\gg u_o$ می‌شود.',
      'با افزایش شکل‌پذیری $\\mu$، اثر میرایی ویسکوز نسبت به استهلاک هیسترتیک کم‌رنگ‌تر می‌شود.',
      'تغییرمکان ماندگار پس از زلزله از پیامدهای مستقیم رفتار غیرالاستیک است.',
    ],
    audioTracks: [
      {
        id: 'a_ch07_1',
        titleFa: 'بخش ۱: فلسفه شکل‌پذیری و استهلاک هیسترتیک',
        durationEstMin: 2.0,
        narrationFa:
          'طراحی الاستیک در برابر زلزله شدید اقتصادی نیست. در مهندسی زلزله، به سازه اجازه می‌دهیم در نیروی پایین‌تر تسلیم شود و انرژی زلزله را با تغییرشکل شکل‌پذیر و حلقه‌های هیسترزیس مستهلک کند.',
      },
      {
        id: 'a_ch07_2',
        titleFa: 'بخش ۲: قانون تغییرمکان برابر و هشدار سازه‌های کوتاه‌دوره',
        durationEstMin: 1.8,
        narrationFa:
          'در دوره‌های میانی و بلند، بیشینه تغییرمکان غیرخطی تقریباً برابر تغییرمکان الاستیک است و آر‌وای برابر میو می‌شود. اما در سازه‌های کوتاه‌دوره، کاهش مقاومت سبب جهش خطرناک تقاضای شکل‌پذیری می‌گردد.',
      },
    ],
    flashcards: [
      { id: 'fc_07_1', category: 'formula', frontFa: 'در ناحیه انرژی برابر برای $\\mu=5$، ضریب $R_y$ چقدر است؟', frontEn: 'In equal-energy region for μ=5, find R_y.', hintFa: '$\\sqrt{2\\mu-1}$.', backFa: '$R_y = \\sqrt{9} = 3.0$.', backEn: '3.0.' },
      { id: 'fc_07_2', category: 'conceptual', frontFa: 'رابطه دقیق $u_m/u_o$ با $\\mu$ و $R_y$؟', frontEn: 'Identity linking u_m/u_o, μ, R_y?', hintFa: 'تقسیم دو تعریف.', backFa: '$u_m/u_o = \\mu / R_y$.', backEn: 'u_m/u_o = μ/R_y.' },
      { id: 'fc_07_3', category: 'comparison', frontFa: 'تفاوت میراگر ویسکوز با هیسترتیک از نظر فاز؟', frontEn: 'Phase difference of viscous vs. hysteretic dampers?', hintFa: 'سرعت صفر در اوج جابه‌جایی.', backFa: 'ویسکوز خارج از فاز با نیروی ستون (برش را زیاد نمی‌کند)؛ هیسترتیک هم‌فاز با جابه‌جایی.', backEn: 'Viscous acts out-of-phase; hysteretic adds stiffness in-phase.' },
      { id: 'fc_07_4', category: 'definition', frontFa: 'مقاومت تسلیم نرمال‌شده $\\bar{f}_y$ چیست؟', frontEn: 'Normalized yield strength f̄_y?', hintFa: 'معکوس $R_y$.', backFa: '$\\bar{f}_y = f_y/f_o = 1/R_y$.', backEn: 'f̄_y = 1/R_y.' },
    ],
    mcqs: [
      { id: 'q_07_1', chapterId: 'f7_ch07', chapterLabelFa: 'فصل ۷', difficulty: 'easy', questionFa: 'اگر $f_o=1200\\,\\text{kN}$ و $f_y=300\\,\\text{kN}$ باشد، $R_y$ چقدر است؟', questionEn: 'Find R_y for f_o=1200, f_y=300 kN.', hintFa: '$f_o/f_y$.', optionsFa: ['$4.0$', '$0.25$', '$3.0$', '$900$'], correctIndex: 0, explanationFa: '$R_y = 1200/300 = 4.0$.' },
      { id: 'q_07_2', chapterId: 'f7_ch07', chapterLabelFa: 'فصل ۷', difficulty: 'medium', questionFa: 'در ناحیه انرژی برابر با $R_y=3$، تقاضای $\\mu$ و نسبت $u_m/u_o$ کدام است؟', questionEn: 'Equal-energy region with R_y=3: find μ and u_m/u_o.', hintFa: '$\\mu=(R_y^2+1)/2$.', optionsFa: ['$\\mu=5$ و $u_m/u_o=1.67$', '$\\mu=3$ و $u_m/u_o=1$', '$\\mu=9$ و $u_m/u_o=3$', '$\\mu=2$ و $u_m/u_o=0.67$'], correctIndex: 0, explanationFa: '$\\mu = (9+1)/2 = 5$ و $u_m/u_o = 5/3 = 1.67$.' },
      { id: 'q_07_3', chapterId: 'f7_ch07', chapterLabelFa: 'فصل ۷', difficulty: 'hard', questionFa: 'در سازه فوق‌العاده صلب ($T_n \\to 0$) اگر $R_y > 1$ باشد چه رخ می‌دهد؟', questionEn: 'If R_y > 1 as T_n → 0?', hintFa: '$R_y \\to 1$ در $T_n < T_a$.', optionsFa: ['تقاضای شکل‌پذیری $\\mu$ به‌شدت به سمت بی‌نهایت می‌رود', 'تغییرمکان صفر می‌ماند', '$R_y = \\mu$ برقرار است', 'میرایی مانع تسلیم می‌شود'], correctIndex: 0, explanationFa: 'سازه خیلی صلب به محض تسلیم دچار تقاضای شکل‌پذیری بسیار بالا می‌شود.' },
    ],
    computationalProblem: {
      id: 'p_07',
      titleFa: 'طراحی غیرالاستیک برای شکل‌پذیری $\\mu=4$',
      statementFa: 'قابی با $T_n=1.1\\,\\text{s}$ (تغییرمکان برابر)، $W=800\\,\\text{kN}$ و $A=0.60g$ برای $\\mu=4$ طراحی می‌شود. $f_y$ و $u_m$ را بیابید.',
      givenFa: '$T_n=1.1,\\; W=800,\\; A=0.60g,\\; \\mu=4$',
      stepsFa: [
        'گام ۱: $f_o = 0.60(800)=480\\,\\text{kN}$ و $u_o = 18.0\\,\\text{cm}$.',
        'گام ۲: $R_y = \\mu = 4 \\Rightarrow f_y = 120\\,\\text{kN}$ و $u_m = u_o = 18.0\\,\\text{cm}$.',
      ],
      finalAnswerFa: '$f_y=120\\,\\text{kN}$ و $u_m=18.0\\,\\text{cm}$.',
    },
    essayQuestion: {
      id: 'e_07',
      questionFa: 'چرا در دوره‌های میانی افزایش مقاومت $f_y$ شکل‌پذیری را کم می‌کند ولی تغییرمکان کل $u_m$ را چندان کاهش نمی‌دهد؟',
      keyPointsFa: ['قانون تغییرمکان برابر $u_m \\approx u_o$', 'کاهش $\\mu$ به دلیل افزایش $u_y$', 'نقش افزایش سختی یا میراگر برای کاهش $u_m$'],
      modelAnswerFa: 'به دلیل قانون تغییرمکان برابر، افزایش $f_y$ فقط $u_y$ را بالا برده و $\\mu$ را کاهش می‌دهد ولی $u_m$ نزدیک $u_o$ می‌ماند؛ برای کاهش تغییرمکان باید سختی یا میرایی افزایش یابد.',
    },
  },
};
