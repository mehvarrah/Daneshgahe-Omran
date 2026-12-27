import { ADVANCED_TOPICS_EXTRA_GUIDES } from './advanced_topics_extra';
import type {
  AdvancedLessonSection,
  AdvancedParameterDef,
  AdvancedTopicRichGuide,
  AdvancedWorkedExample,
} from '../../contracts/advanced_topics';

export type {
  AdvancedLessonSection,
  AdvancedParameterDef,
  AdvancedTopicRichGuide,
  AdvancedWorkedExample,
};

export const ADVANCED_TOPICS_GUIDES: Record<string, AdvancedTopicRichGuide> = {
  buckling_columns: {
    parameters: [
      {
        symbol: 'P_{\\text{cr}}',
        nameFa: 'بار بحرانی کمانش اویلر',
        nameEn: 'Euler Critical Buckling Load',
        unit: 'N / kN',
        meaningFa: 'بیشترین نیروی محوری فشاری که ستون ایده آل قبل از ناپایداری جانبی و خمیدگی ناگهانی تحمل می کند.',
        meaningEn: 'Maximum concentric compressive axial force at which an ideal slender column loses lateral stability.',
      },
      {
        symbol: 'K',
        nameFa: 'ضریب طول مؤثر تکیه گاهی',
        nameEn: 'Effective-Length Factor',
        unit: 'بدون بعد',
        meaningFa: 'نسبت فاصله بین دو نقطه عطف منحنی کمانش به طول واقعی $L$ ($K=1$ دوسر مفصل، $0.5$ دوسر گیردار، $0.7$ گیردار-مفصل، $2.0$ طره آزاد).',
        meaningEn: 'Ratio of distance between inflection points to actual column length $L$ ($1.0$ pinned-pinned, $0.5$ fixed-fixed, $0.7$ fixed-pinned, $2.0$ cantilevered).',
      },
      {
        symbol: 'I_{\\min}, r_{\\min}',
        nameFa: 'حداقل ممان اینرسی و شعاع ژیراسیون',
        nameEn: 'Min Moment of Inertia & Radius of Gyration',
        unit: '\\text{mm}^4, \\text{mm}',
        meaningFa: 'ستون همواره حول محور اصلی ضعیف تر خود ($I_{\\min}$) کمانش می کند؛ $r_{\\min} = \\sqrt{I_{\\min}/A}$.',
        meaningEn: 'A column always buckles about its weakest principal axis ($I_{\\min}$); $r_{\\min} = \\sqrt{I_{\\min}/A}$.',
      },
      {
        symbol: '\\lambda = KL/r_{\\min}',
        nameFa: 'ضریب لاغری ستون',
        nameEn: 'Slenderness Ratio',
        unit: 'بدون بعد',
        meaningFa: 'معیار تمایز ستون های کوتاه (گسیختگی تسلیم)، میانی (کمانش غیرالاستیک جانسون) و لاغر (کمانش الاستیک اویلر، $\\lambda > C_c$).',
        meaningEn: 'Distinguishes short crushing columns, intermediate inelastic columns, and slender Euler columns ($\\lambda > C_c$).',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مفهوم فیزیکی ناپایداری و دوشاخه شدن تعادل',
        titleEn: '1. Physical Meaning of Elastic Instability & Bifurcation',
        bodyFa:
          'در یک میله کششی، افزایش بار تنها باعث ازدیاد طول بیشتر و افزایش مقاومت داخلی می شود تا زمانی که ماده تسلیم شود یا بشکند. اما در یک عضو فشاری لاغر، معادله تعادل روی پیکربندی تغییرشکل یافته ($M(x) = -P\\,v(x)$) نشان می دهد که با رسیدن بار به مقدار $P_{\\text{cr}}$، سختی خمشی بازگرداننده $EI$ دیگر قادر به بازگرداندن ستون به محور مستقیم نیست و ستون وارد حالت «تعادل خنثی» یا خمیدگی ناگهانی جانبی می شود.',
        bodyEn:
          'Unlike tension bars whose failure is governed purely by material strength, slender compression members fail by geometric instability. Writing internal bending equilibrium on the deflected axis gives $EI\\,v\'\'(x) + P\\,v(x) = 0$; at $P = P_{\\text{cr}}$, lateral stiffness vanishes and bifurcation occurs.',
        formula: 'EI\\,\\dfrac{d^2 v}{dx^2} + P\\,v = 0 \\;\\Longrightarrow\\; P_{\\text{cr}} = \\dfrac{\\pi^2 E I_{\\min}}{(K L)^2}',
      },
      {
        titleFa: '۲. سه ناحیه رفتاری: کوتاه، میانی و لاغر ($C_c$)',
        titleEn: '2. Short, Intermediate & Slender Column Regimes ($C_c$)',
        bodyFa:
          'رابطه اویلر تنها زمانی معتبر است که تنش بحرانی $\\sigma_{\\text{cr}} = P_{\\text{cr}}/A$ از حد تناسب ماده ($\\sigma_{\\text{PL}} \\approx \\sigma_Y$) تجاوز نکند. ضریب لاغری مرزی $C_c = \\sqrt{2\\pi^2 E / \\sigma_Y}$ (با معیار آئین نامه ای نیمه تنش تسلیم در انتقال پارابولیک جانسون) مرز بین کمانش الاستیک و غیرالاستیک را مشخص می کند. برای فولاد A36 ($E=200\\text{ GPa}, \\sigma_Y=250\\text{ MPa}$)، داریم $C_c \\approx 126$.',
        bodyEn:
          'Euler\'s hyperbola holds only while $\\sigma_{\\text{cr}} \\le \\sigma_{\\text{PL}}$. Below the critical slenderness transition $C_c = \\sqrt{2\\pi^2 E / \\sigma_Y}$ (where $\\sigma_{\\text{cr}}$ drops to $\\sigma_Y/2$ in the Johnson parabola / AISC transition), yielding initiates prior to elastic buckling and reduces the tangent modulus $E_t$.',
        formula: 'C_c = \\sqrt{\\dfrac{2\\pi^2 E}{\\sigma_Y}} \\;,\\qquad \\sigma_{\\text{cr}} = \\dfrac{\\pi^2 E}{(K L / r_{\\min})^2}',
      },
      {
        titleFa: '۳. اثر تکیه گاه ها و مهاربندی جانبی در جهات مختلف',
        titleEn: '3. Support Conditions & Directional Bracing',
        bodyFa:
          'از آنجا که $P_{\\text{cr}}$ با توان دوم $(KL)$ نسبت عکس دارد، تغییر تکیه گاه دوسر مفصل ($K=1$) به دوسر گیردار ($K=0.5$) ظرفیت کمانش را ۴ برابر می کند و تغییر به ستون طره ای ($K=2$) ظرفیت را به یک چهارم کاهش می دهد. در قاب های ساختمانی، اگر ستون در وسط ارتفاع فقط در صفحه ضعیف مهار جانبی شود، ممکن است $(KL/r)$ در دو محور $x$ و $y$ مقادیر متفاوتی داشته باشد و باید هر دو چک شوند.',
        bodyEn:
          'Because $P_{\\text{cr}} \\propto 1/(KL)^2$, clamping both ends ($K=0.5$) quadruples buckling capacity relative to pinned ends ($K=1$), whereas a free-top flagpole ($K=2$) cuts capacity by 4×. When lateral bracing exists only along one axis, evaluate $(KL/r)$ independently about both principal axes and govern by the larger ratio.',
      },
    ],
    solvingStepsFa: [
      'مساحت $A$ و هر دو ممان اینرسی اصلی $I_x, I_y$ مقطع را محاسبه کرده و مقادیر $r_x = \\sqrt{I_x/A}$ و $r_y = \\sqrt{I_y/A}$ را به دست آورید.',
      'ضریب $K$ و طول آزاد $L$ را در هر دو راستای کمانش مشخص کرده و بیشترین ضریب لاغری $(KL/r)_{\\max}$ را پیدا کنید.',
      'تنش بحرانی اویلر $\\sigma_{\\text{cr}} = \\pi^2 E / (KL/r)_{\\max}^2$ را حساب کرده و شرط الاستیک بودن ($\\sigma_{\\text{cr}} \\le \\sigma_Y$) را کنترل کنید.',
      'بار بحرانی $P_{\\text{cr}} = \\sigma_{\\text{cr}} \\cdot A$ و در صورت داشتن ضریب اطمینان $FS$، بار مجاز $P_{\\text{allow}} = P_{\\text{cr}} / FS$ را گزارش دهید.',
    ],
    solvingStepsEn: [
      'Compute cross-sectional area $A$, both principal inertias $I_x, I_y$, and radii of gyration $r_x, r_y$.',
      'Identify $K$ and unbraced length $L$ for each axis; select the maximum slenderness ratio $(KL/r)_{\\max}$.',
      'Compute $\\sigma_{\\text{cr}} = \\pi^2 E / (KL/r)_{\\max}^2$ and check whether $\\sigma_{\\text{cr}} \\le \\sigma_Y$ (elastic regime).',
      'Evaluate $P_{\\text{cr}} = \\sigma_{\\text{cr}} A$ and allowable load $P_{\\text{allow}} = P_{\\text{cr}} / FS$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: ظرفیت کمانش ستون فولادی با تکیه گاه گیردار-مفصل',
      titleEn: 'Worked Example: Buckling Capacity of a Fixed-Pinned Steel Column',
      problemFa:
        'یک ستون فولادی ($E = 200\\text{ GPa}$، $\\sigma_Y = 250\\text{ MPa}$) به طول $L = 4\\text{ m}$ و مشخصات مقطع $A = 4500\\text{ mm}^2$ و $I_{\\min} = 6.4 \\times 10^6\\text{ mm}^4$ در پایین گیردار و در بالا مفصلی ($K = 0.7$) است. بار بحرانی اویلر و بار مجاز با ضریب اطمینان $FS = 2.0$ را بیابید.',
      problemEn:
        'A $4\\text{ m}$ steel column ($E = 200\\text{ GPa}$, $\\sigma_Y = 250\\text{ MPa}$) with $A = 4500\\text{ mm}^2$ and $I_{\\min} = 6.4\\times 10^6\\text{ mm}^4$ is fixed-pinned ($K=0.7$). Find $P_{\\text{cr}}$ and $P_{\\text{allow}}$ for $FS = 2.0$.',
      steps: [
        {
          labelFa: '۱. طول مؤثر و شعاع ژیراسیون حداقل',
          labelEn: '1. Effective length and minimum radius of gyration',
          latex: 'L_e = K L = 0.7 \\times 4000 = 2800\\text{ mm} \\;,\\quad r_{\\min} = \\sqrt{\\dfrac{6.4\\times 10^6}{4500}} = 37.71\\text{ mm}',
        },
        {
          labelFa: '۲. ضریب لاغری و کنترل ناحیه اویلر',
          labelEn: '2. Slenderness ratio and elastic check',
          latex: '\\dfrac{L_e}{r_{\\min}} = \\dfrac{2800}{37.71} = 74.25 \\;,\\quad \\sigma_{\\text{cr}} = \\dfrac{\\pi^2 (200\\times 10^3)}{74.25^2} = 358.1\\text{ MPa} > \\sigma_Y',
        },
        {
          labelFa: '۳. اصلاح به دلیل تسلیم پیش از کمانش الاستیک',
          labelEn: '3. Elastic limit vs yield capacity cap',
          latex: 'P_{\\text{Euler}} = \\dfrac{\\pi^2 (200\\times 10^9)(6.4\\times 10^{-6})}{2.8^2} = 1611\\text{ kN} \\;,\\quad P_Y = \\sigma_Y A = 1125\\text{ kN}',
        },
      ],
      conclusionFa:
        'چون $\\sigma_{\\text{cr}} = 358.1\\text{ MPa}$ از $\\sigma_Y = 250\\text{ MPa}$ بزرگ تر است، کمانش غیرالاستیک رخ می دهد و فرمول خام اویلر نامعتبر است؛ ظرفیت تسلیم $1125\\text{ kN}$ و روش جانسون/آئین نامه حاکم خواهد بود.',
      conclusionEn:
        'Because $\\sigma_{\\text{cr}} = 358.1 > 250\\text{ MPa}$, the column lies in the inelastic regime—blindly using Euler ($1611\\text{ kN}$) would overestimate capacity; inelastic buckling ($< 1125\\text{ kN}$) governs.',
    },
    pitfallsFa: [
      'استفاده از $I_x$ (محور قوی) به جای $I_{\\min}$ هنگام محاسبه کمانش بدون مهاربندی جانبی.',
      'فراموش کردن کنترل $\\sigma_{\\text{cr}} \\le \\sigma_Y$؛ استفاده از فرمول اویلر برای ستون های کوتاه به جواب های غیرواقعی بسیار بزرگ منجر می شود.',
      'اعمال ضریب اطمینان روی استحکام تسلیم بدون توجه به این که کمانش به جای تنش به سختی $EI$ وابسته است (افزایش گرید فولاد به تنهایی $P_{\\text{cr}}$ اویلر ستون لاغر را تغییر نمی دهد!).',
    ],
    pitfallsEn: [
      'Using strong-axis $I_x$ instead of $I_{\\min}$ on unbraced columns.',
      'Omitting the $\\sigma_{\\text{cr}} \\le \\sigma_Y$ elastic limit check, yielding absurdly high loads on short columns.',
      'Assuming higher-strength steel increases slender Euler $P_{\\text{cr}}$—since $E \\approx 200\\text{ GPa}$ is nearly constant across steels, strength grade does NOT raise elastic buckling load.',
    ],
    applicationsFa: [
      'ستون های فولادی و خرپاهای فشاری پل ها و سوله های صنعتی',
      'شاتون های موتور احتراق داخلی و پیستون جک های هیدرولیکی بلند',
      'پوسته بدنه موشک ها و استرینگرهای بال هواپیما تحت فشار',
    ],
    applicationsEn: [
      'Slender structural steel columns and compression truss diagonals',
      'Hydraulic actuator piston rods and engine connecting rods',
      'Aerospace fuselage skins and wing stringers under compressive bending',
    ],
  },

  energy_methods: {
    parameters: [
      {
        symbol: 'u_0',
        nameFa: 'چگالی انرژی کرنشی (در واحد حجم)',
        nameEn: 'Strain Energy Density',
        unit: '\\text{J/m}^3\\;(\\text{Pa})',
        meaningFa: 'مساحت زیر منحنی تنش–کرنش در ناحیه خطی: $u_0 = \\frac{1}{2}\\sigma\\varepsilon = \\frac{\\sigma^2}{2E} = \\frac{1}{2}E\\varepsilon^2$.',
        meaningEn: 'Elastic energy stored per unit volume: $u_0 = \\frac{1}{2}\\sigma\\varepsilon = \\sigma^2/(2E)$.',
      },
      {
        symbol: 'U',
        nameFa: 'انرژی کرنشی کل سازه',
        nameEn: 'Total Elastic Strain Energy',
        unit: '\\text{J} = \\text{N}\\cdot\\text{m}',
        meaningFa: 'مجموع انرژی ذخیره شده در تمام المان های محوری ($N$)، پیچشی ($T$)، خمشی ($M$) و برشی ($V$).',
        meaningEn: 'Sum of stored elastic energy from axial ($N$), torsional ($T$), bending ($M$), and shear ($V$) internal resultants.',
      },
      {
        symbol: 'W_e',
        nameFa: 'کار نیروهای خارجی',
        nameEn: 'External Work',
        unit: '\\text{J}',
        meaningFa: 'برای بار متمرکز استاتیکی که به تدریج از صفر به $P$ می رسد: $W_e = \\frac{1}{2}P\\Delta$.',
        meaningEn: 'Work performed by a gradually applied load: $W_e = \\frac{1}{2}P\\,\\Delta$.',
      },
      {
        symbol: 'u, U_i',
        nameFa: 'انرژی ضربه و ضریب بار دینامیکی',
        nameEn: 'Impact Strain Energy & Amplification',
        unit: '\\text{J}',
        meaningFa: 'با برابر قرار دادن انرژی پتانسیل جرم سقوط کننده $m g (h + \\Delta_{\\max})$ با انرژی کرنشی $\\frac{1}{2}k\\Delta_{\\max}^2$، تنش ضربه به دست می آید.',
        meaningEn: 'Equating drop energy $W(h+\\Delta_{\\max})$ to elastic $U$ determines peak dynamic impact deflection and stress.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. اصل پایستگی کار و انرژی در اجسام تغییرشکل پذیر',
        titleEn: '1. Conservation of Work and Strain Energy',
        bodyFa:
          'در یک سازه الاستیک خطی بدون اصطکاک که به آرامی (شبه استاتیکی) بارگذاری می شود، کار انجام شده توسط بارهای خارجی ($W_e$) عیناً به شکل انرژی پتانسیل الاستیک در پیوندهای اتمی ماده ذخیره می شود ($W_e = U$). برخلاف نیروی استاتیکی، انرژی یک کمیت نرده ای است و بنابراین انرژی بخش های مختلف سازه مستقیماً با هم جمع می شوند.',
        bodyEn:
          'In a conservative, linearly elastic structure loaded quasi-statically, external work equals internal elastic strain energy ($W_e = U$). Because energy is a scalar, contributions from multiple members or loading modes add directly.',
        formula: 'U = \\sum \\dfrac{N_i^2 L_i}{2 E_i A_i} + \\int_0^L \\dfrac{T^2}{2 G J}\\,dx + \\int_0^L \\dfrac{M^2}{2 E I}\\,dx + \\int_0^L \\dfrac{f_s V^2}{2 G A}\\,dx',
      },
      {
        titleFa: '۲. کاربرد در بارگذاری ضربه ای (Impact Factor)',
        titleEn: '2. Dynamic Impact Amplification Factor',
        bodyFa:
          'اگر وزنه $W$ از ارتفاع $h$ روی تیری سقوط کند، پیش از توقف لحظه ای، تمام انرژی پتانسیل سقوط $W(h + \\Delta_{\\max})$ به انرژی کرنشی $U$ تبدیل می شود. حتی اگر ارتفاع سقوط صفر باشد ($h = 0$؛ یعنی بار به ناگهان رها شود)، بیشینه خیز و تنش دقیقاً ۲ برابر حالت بارگذاری استاتیکی آرام خواهد شد!',
        bodyEn:
          'When weight $W$ falls from height $h$, equating $W(h + \\Delta_{\\max}) = \\frac{1}{2}k\\Delta_{\\max}^2$ gives $\\Delta_{\\max} = \\Delta_{\\text{st}}\\left(1 + \\sqrt{1 + 2h/\\Delta_{\\text{st}}}\\right)$. Even for sudden release ($h=0$), dynamic stress doubles the static value!',
        formula: '\\Delta_{\\max} = \\Delta_{\\text{st}}\\left(1 + \\sqrt{1 + \\dfrac{2 h}{\\Delta_{\\text{st}}}}\\right) \\;,\\qquad \\sigma_{\\max} = \\sigma_{\\text{st}}\\left(1 + \\sqrt{1 + \\dfrac{2 h}{\\Delta_{\\text{st}}}}\\right)',
      },
      {
        titleFa: '۳. روش کار مجازی (Virtual Work / Unit-Load Method)',
        titleEn: '3. Method of Virtual Work (Unit Dummy Load)',
        bodyFa:
          'محدودیت اصل ساده $W_e = U$ این است که فقط تغییرمکان زیر یک تک بار را می دهد. در روش کار مجازی، یک بار واحد مجازی $1$ را در نقطه و راستای مجهول قرار داده، لنگر مجازی $m(x)$ را می یابیم و انتگرال $\\Delta = \\int \\frac{m(x) M(x)}{EI}\\,dx$ را می گیریم.',
        bodyEn:
          'Direct $W_e = U$ applies only to a single load point. Placing a virtual unit force $1$ at any target DOF generates internal virtual moment $m(x)$, yielding $\\Delta = \\int_0^L \\frac{m(x)M(x)}{EI}\\,dx$ for arbitrary loading.',
      },
    ],
    solvingStepsFa: [
      'نوع نیروهای داخلی غالب ($N, T, M$ و در تیرهای کوتاه $V$) را مشخص کنید.',
      'معادلات نیروهای داخلی را بر حسب $x$ در هر بازه هندسی به دست آورید.',
      'انرژی کرنشی کل $U$ را از انتگرال گیری یا جمع جبری روی کل اعضا محاسبه کنید.',
      'در حالت تک بار استاتیکی، از تساوی $\\frac{1}{2}P\\Delta = U$ یا $\\frac{1}{2}T\\varphi = U$ جابجایی متناظر را مستقیماً استخراج کنید.',
    ],
    solvingStepsEn: [
      'Identify dominant internal resultants ($N, T, M$, plus $V$ only in deep short beams).',
      'Express internal resultants piecewise as functions of $x$.',
      'Integrate elastic strain energy density across the structure to obtain total $U$.',
      'Equate $\\frac{1}{2}P\\Delta = U$ (static) or $W(h+\\Delta_{\\max}) = U$ (impact) to solve for displacement.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: خیز انتهای تیر طره ای با انرژی کرنشی و ضریب ضربه',
      titleEn: 'Worked Example: Cantilever Tip Deflection & Sudden-Load Stress via Energy',
      problemFa:
        'تیر طره ای به طول $L = 2\\text{ m}$ و سختی خمشی $EI = 4\\text{ MN}\\cdot\\text{m}^2$ تحت بار نوک $P = 20\\text{ kN}$ است. خیز نوک تیر را از روش انرژی بیابید و توضیح دهید اگر همین بار ناگهان ($h=0$) رها شود خیز بیشینه چند میلی متر خواهد شد؟',
      problemEn:
        'A $2\\text{ m}$ cantilever ($EI = 4\\text{ MN}\\cdot\\text{m}^2$) carries tip load $P = 20\\text{ kN}$. Find static tip deflection via $U = W_e$, and peak deflection if dropped from $h = 0$.',
      steps: [
        {
          labelFa: '۱. معادله لنگر خمشی و انتگرال انرژی کرنشی',
          labelEn: '1. Bending moment & strain energy integral',
          latex: 'M(x) = -P x \\;\\Longrightarrow\\; U = \\int_0^L \\dfrac{(-P x)^2}{2 E I}\\,dx = \\dfrac{P^2 L^3}{6 E I}',
        },
        {
          labelFa: '۲. جایگذاری عددی و تساوی کار خارجی',
          labelEn: '2. Equate external work W_e = U',
          latex: '\\dfrac{1}{2}P\\,\\Delta_{\\text{st}} = \\dfrac{P^2 L^3}{6 E I} \\;\\Longrightarrow\\; \\Delta_{\\text{st}} = \\dfrac{P L^3}{3 E I} = \\dfrac{20\\times 10^3 \\times 2^3}{3 \\times 4\\times 10^6} = 13.33\\text{ mm}',
        },
        {
          labelFa: '۳. حالت بارگذاری ناگهانی (h = 0)',
          labelEn: '3. Sudden load release (h = 0)',
          latex: '\\Delta_{\\max} = \\Delta_{\\text{st}}\\left(1 + \\sqrt{1 + 0}\\right) = 2\\,\\Delta_{\\text{st}} = 26.67\\text{ mm}',
        },
      ],
      conclusionFa:
        'انرژی کرنشی خیز استاتیکی دقیق $13.33\\text{ mm}$ را بازتولید کرد و در بارگذاری ناگهانی بدون ارتفاع سقوط، خیز و تنش خمشی دقیقاً دو برابر ($26.67\\text{ mm}$) می شوند.',
      conclusionEn:
        'Strain energy recovers $\\Delta_{\\text{st}} = 13.33\\text{ mm}$, and sudden engagement ($h=0$) instantaneously doubles peak displacement and bending stress to $26.67\\text{ mm}$.',
    },
    pitfallsFa: [
      'جمع زدن مستقیم تنش ها یا استفاده از اصل برهم نهی در محاسبه انرژی کرنشی! انرژی $U$ تابع درجه دوم از بارهاست ($U \\neq U_1 + U_2$ در بارهای هم زمان).',
      'فراموش کردن ضریب $\\frac{1}{2}$ در کار بار استاتیکی $W_e = \\frac{1}{2}P\\Delta$.',
      'نادیده گرفتن سهم انرژی برشی در تیرهای بسیار کوتاه یا ساندویچی با جان نازک.',
    ],
    pitfallsEn: [
      'Trying to superpose strain energies directly when two loads act together ($U$ is quadratic in load, not linear!).',
      'Forgetting the $\\frac{1}{2}$ factor in quasi-static work $W_e = \\frac{1}{2}P\\Delta$.',
      'Neglecting shear strain energy in very short deep beams or compliant-core sandwich beams.',
    ],
    applicationsFa: [
      'طراحی ضربه گیرها، فنرهای تخت و کابل های ترمز با ظرفیت جذب انرژی بالا',
      'تحلیل سازه های خرپایی و قاب های با تغییرشکل های پیچیده چندگانه',
      'محاسبه سختی معادل در تحلیل ارتعاشات مکانیکی',
    ],
    applicationsEn: [
      'Crash-energy absorbers, leaf springs, and arrester cables',
      'Deflection of multi-member trusses and frames',
      'Equivalent stiffness extraction for vibration natural frequencies',
    ],
  },

  castigliano: {
    parameters: [
      {
        symbol: '\\partial U / \\partial P_i',
        nameFa: 'مشتق جزئی انرژی نسبت به نیروی متمرکز',
        nameEn: 'Partial Derivative wrt Point Load',
        unit: '\\text{m}',
        meaningFa: 'برابر تغییرمکان خطی نقطه اثر نیروی $P_i$ در جهت همان نیرو است.',
        meaningEn: 'Equals linear displacement of load point $i$ along the positive sense of $P_i$.',
      },
      {
        symbol: '\\partial U / \\partial M_j',
        nameFa: 'مشتق جزئی انرژی نسبت به گشتاور متمرکز',
        nameEn: 'Partial Derivative wrt Couple Moment',
        unit: '\\text{rad}',
        meaningFa: 'برابر زاویه چرخش (شیب) نقطه اثر گشتاور $M_j$ در جهت چرخش همان گشتاور است.',
        meaningEn: 'Equals angular rotation (slope in radians) at couple $M_j$ in the sense of $M_j$.',
      },
      {
        symbol: 'Q_0',
        nameFa: 'بار موهومی (Dummy Load)',
        nameEn: 'Dummy Auxiliary Force/Moment',
        unit: '\\text{N} / \\text{N}\\cdot\\text{m}',
        meaningFa: 'بار مجازی ای که در نقطه فاقد بارگذاری قرار داده می شود، مشتق $M$ نسبت به آن گرفته شده و پس از مشتق گیری برابر صفر گذاشته می شود.',
        meaningEn: 'Fictitious load placed at an unloaded target DOF, differentiated with respect to inside the integral, then set to $Q_0 = 0$.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. قضیه دوم کاستیلیانو و مزیت مشتق گیری زیر علامت انتگرال',
        titleEn: '1. Castigliano\'s Second Theorem & Leibniz Differentiation',
        bodyFa:
          'کارلو آلبرتو کاستیلیانو اثبات کرد اگر انرژی کرنشی کل $U$ بر حسب نیروهای مستقل خارجی نوشته شود، مشتق جزئی $\\partial U / \\partial P_i$ تغییرمکان نقطه اثر $P_i$ است. به جای آن که ابتدا انتگرال سنگین $U = \\int \\frac{M^2}{2EI}\\,dx$ را ببندیم و سپس مشتق بگیریم، طبق قاعده لایبنیتس مستقیماً زیر انتگرال مشتق می گیریم تا توان دوم ساده شود و بار موهومی $Q_0=0$ پیش از انتگرال گیری حذف گردد!',
        bodyEn:
          'For a linearly elastic structure, $\\delta_i = \\partial U / \\partial P_i$. Applying Leibniz\'s rule to differentiate inside the integral converts $\\int \\frac{M^2}{2EI}\\,dx$ into $\\int \\frac{M}{EI}\\frac{\\partial M}{\\partial P_i}\\,dx$, eliminating squared terms and allowing dummy load $Q_0 = 0$ to be substituted *before* integrating.',
        formula: '\\delta_i = \\int_0^L \\dfrac{M(x)}{E I}\\dfrac{\\partial M(x)}{\\partial P_i}\\,dx + \\sum \\dfrac{N_k L_k}{E_k A_k}\\dfrac{\\partial N_k}{\\partial P_i} + \\int_0^L \\dfrac{T(x)}{G J}\\dfrac{\\partial T(x)}{\\partial P_i}\\,dx',
      },
      {
        titleFa: '۲. کاربرد طلایی در حل تیرهای نامعین استاتیکی',
        titleEn: '2. Solving Statically Indeterminate Beams & Frames',
        bodyFa:
          'در تیرهای یا قوس های نامعین درجه $1$ (مثلاً تیر یک سر گیردار با تکیه گاه غلتکی اضافی $R_B$ در انتها)، تکیه گاه اضافی را به عنوان نیروی مجهول $R_B$ فرض می کنیم. چون خیز واقعی تکیه گاه صلب صفر است، معادله سازگاری مستقیماً برابر است با: $\\partial U / \\partial R_B = 0$ (که قضیه کمترین کار یا Least Work نام دارد).',
        bodyEn:
          'For indeterminate beams with redundant reaction $R_B$ at an unyielding support, enforcement of zero displacement yields $\\partial U / \\partial R_B = 0$ (Castigliano\'s Theorem of Least Work), immediately solving the redundant reaction.',
        formula: '\\dfrac{\\partial U}{\\partial R_{\\text{redundant}}} = 0 \\;\\;(\\text{Theorem of Least Work})',
      },
    ],
    solvingStepsFa: [
      'اگر در نقطه و جهت مورد نظر بار متمرکز واقعی وجود ندارد، یک بار موهومی $Q_0$ (نیرو برای خیز و کوپل برای شیب) در آنجا قرار دهید.',
      'واکنش های تکیه گاهی و معادلات $M(x)$ و $N_k$ را بر حسب بارهای واقعی و $Q_0$ بنویسید.',
      'مشتق جزئی $\\partial M / \\partial Q_0$ و $\\partial N_k / \\partial Q_0$ را حساب کنید.',
      'اکنون مقدار عددی $Q_0 = 0$ را در $M(x)$ جایگذاری کرده و انتگرال $\\int \\frac{M}{EI}\\frac{\\partial M}{\\partial Q_0}\\,dx$ را ببندید.',
    ],
    solvingStepsEn: [
      'If no point load acts at the desired DOF, apply a dummy force/moment $Q_0$ there.',
      'Solve support reactions and piecewise internal moment $M(x)$ symbolically in terms of $Q_0$.',
      'Compute the partial derivatives $\\partial M(x)/\\partial Q_0$ on each segment.',
      'Set $Q_0 = 0$ inside $M(x)$ immediately, then evaluate $\\delta = \\int (M/EI)(\\partial M/\\partial Q_0)\\,dx$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: محاسبه شیب نوک تیر طره ای تحت بار گسترده $w$',
      titleEn: 'Worked Example: Tip Slope of a Cantilever Under Uniform Load $w$',
      problemFa:
        'تیر طره ای به طول $L = 3\\text{ m}$ و $EI = 10\\text{ MN}\\cdot\\text{m}^2$ زیر بار گسترده $w = 8\\text{ kN/m}$ است. با قرار دادن کوپل موهومی $M_0$ در نوک آزاد ($x=0$)، شیب نوک تیر را با قضیه کاستیلیانو بیابید.',
      problemEn:
        'A $3\\text{ m}$ cantilever ($EI = 10\\text{ MN}\\cdot\\text{m}^2$) carries $w = 8\\text{ kN/m}$. Place dummy couple $M_0$ at the free tip ($x=0$) to find tip slope $\\theta_{\\text{tip}}$.',
      steps: [
        {
          labelFa: '۱. لنگر داخلی و مشتق جزئی نسبت به کوپل موهومی',
          labelEn: '1. Internal moment & partial derivative',
          latex: 'M(x) = -M_0 - \\dfrac{w x^2}{2} \\;\\Longrightarrow\\; \\dfrac{\\partial M}{\\partial M_0} = -1',
        },
        {
          labelFa: '۲. صفر کردن $M_0 = 0$ و انتگرال کاستیلیانو',
          labelEn: '2. Substitute M_0 = 0 before integrating',
          latex: '\\theta_{\\text{tip}} = \\int_0^L \\dfrac{(-w x^2 / 2)(-1)}{E I}\\,dx = \\dfrac{w L^3}{6 E I}',
        },
        {
          labelFa: '۳. محاسبه عددی شیب',
          labelEn: '3. Numerical evaluation',
          latex: '\\theta_{\\text{tip}} = \\dfrac{8\\times 10^3 \\times 3^3}{6 \\times 10\\times 10^6} = 0.0036\\text{ rad} = 0.206^\\circ',
        },
      ],
      conclusionFa:
        'شیب به دست آمده کاملاً منطبق با جدول پیوست C ($\\theta = wL^3/6EI$) و مثبت است؛ یعنی چرخش در همان جهت ساعتگرد کوپل فرضی $M_0$ رخ داده است.',
      conclusionEn:
        'Matches Appendix C ($\\theta = wL^3/6EI = 0.0036\\text{ rad}$); positive sign confirms rotation matches the assumed sense of $M_0$.',
    },
    pitfallsFa: [
      'صفر کردن بار موهومی $Q_0 = 0$ پیش از گرفتن مشتق جزئی $\\partial M / \\partial Q_0$ که کل پاسخ را صفر می کند!',
      'فراموش کردن تاثیر بار موهومی روی واکنش های تکیه گاهی پیش از نوشتن $M(x)$ در تیرهای دوسر ساده.',
      'استفاده از قضیه دوم کاستیلیانو برای مصالح غیرخطی (در حالت غیرخطی باید از انرژی مکمل $U^*$ استفاده کرد، که قضیه انگلیسر است).',
    ],
    pitfallsEn: [
      'Setting dummy load $Q_0 = 0$ *before* differentiating $\\partial M / \\partial Q_0$.',
      'Forgetting to include $Q_0$ in support reaction equilibrium before expressing $M(x)$.',
      'Applying Castigliano\'s 2nd Theorem ($U$) to non-linear elastic systems where complementary energy $U^*$ is required.',
    ],
    applicationsFa: [
      'یافتن تغییرمکان قاب های فضایی، قوس های منحنی و فنرهای مارپیچی',
      'حل تیرهای نامعین با تکیه گاه فنری یا چند دهانه ای نامتقارن',
      'مبنای استخراج ماتریس سختی المان ها در روش اجزای محدود (FEM)',
    ],
    applicationsEn: [
      'Deflections of curved rings, pipe bends, and helical springs',
      'Solving indeterminate frames, trusses, and spring-supported beams',
      'Foundation for energy-based stiffness matrix derivation in FEM',
    ],
  },

  stress_concentration: {
    parameters: [
      {
        symbol: 'K_t',
        nameFa: 'ضریب تمرکز تنش تئوری (الاستیک)',
        nameEn: 'Theoretical Elastic Stress Concentration Factor',
        unit: 'بدون بعد',
        meaningFa: 'نسبت بیشینه تنش موضعی در ریشه ناپیوستگی هندسی به تنش اسمی مقطع خالص: $K_t = \\sigma_{\\max} / \\sigma_{\\text{nom}}$.',
        meaningEn: 'Ratio of peak local elastic stress at a geometric discontinuity to nominal net-section stress.',
      },
      {
        symbol: '\\sigma_{\\text{nom}}',
        nameFa: 'تنش اسمی (بر پایه مقطع خالص)',
        nameEn: 'Nominal Net-Section Stress',
        unit: '\\text{MPa}',
        meaningFa: 'تنش محاسبه شده با روابط ساده مقاومت مصالح روی کوچک ترین مقطع باقی مانده (مثلاً $(w-d)t$ در ورق سوراخ دار).',
        meaningEn: 'Elementary mechanics stress evaluated on the reduced net cross section (e.g., $P/[(w-d)t]$ for a holed strip).',
      },
      {
        symbol: 'q, K_f',
        nameFa: 'حساسیت به شیار و ضریب خستگی',
        nameEn: 'Notch Sensitivity & Fatigue Factor',
        unit: 'بدون بعد',
        meaningFa: 'در خستگی، اثر تمرکز تنش با $K_f = 1 + q(K_t - 1)$ تعدیل می شود که $0 \\le q \\le 1$.',
        meaningEn: 'Effective cyclic stress concentration is $K_f = 1 + q(K_t - 1)$ where $q$ depends on notch radius and material.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. علت فیزیکی جهش تنش در اطراف سوراخ و پله',
        titleEn: '1. Stress Flow Lines & Geometric Amplifications',
        bodyFa:
          'خطوط جریان نیرو (Force Flow Lines) در یک میله کششی منظم موازی اند. با ایجاد یک سوراخ دایره ای یا پله تند روی شفت، خطوط جریان مجبور به انحراف و فشردگی شدید در لبه سوراخ یا گوشه فیلت می شوند. در یک صفحه بینهایت بزرگ با سوراخ دایره ای، تئوری الاستیسیته نشان می دهد تنش درست در لبه سوراخ دقیقاً ۳ برابر تنش دوردست ($K_t = 3.0$) است و این گرادیان به سرعت در فاصله یک قطر فروکش می کند (اصل سن-ونان).',
        bodyEn:
          'Analogous to fluid streamlines squeezing around a cylinder, internal force flow lines crowd sharply at holes, grooves, and shoulder fillets. Elasticity gives $K_t = 3.0$ at the equator of a circular hole in an infinite plate, decaying rapidly within ~1 diameter per Saint-Venant\'s principle.',
        formula: '\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}} \\;,\\qquad K_t(\\text{hole}) \\approx 3.0 - 3.13\\left(\\frac{d}{w}\\right) + 3.66\\left(\\frac{d}{w}\\right)^2 - 1.53\\left(\\frac{d}{w}\\right)^3',
      },
      {
        titleFa: '۲. تفاوت رفتار مصالح شکل پذیر و ترد در برابر $K_t$',
        titleEn: '2. Ductile Static Yielding vs Brittle & Fatigue Failure',
        bodyFa:
          'در مواد شکل پذیر (مثل فولاد نرم) تحت بار **استاتیکی**، با رسیدن تنش لبه سوراخ به $\\sigma_Y$، تسلیم موضعی رخ می دهد و بار بین الیاف مجاور بازتوزیع می شود؛ بنابراین عملاً $K_t$ شکست استاتیکی فوری نمی سازد. اما در **مواد ترد** (مثل چدن یا شیشه) و نیز **در همه فلزات تحت بار خستگی چرخه ای**، تسلیم آرام وجود ندارد و ترک مستقیماً از لبه $K_t$ جوانه می زند.',
        bodyEn:
          'Under **static** loads, ductile metals yield locally at the notch root and redistribute load safely. Under **brittle** behavior or **cyclic fatigue** in ductile alloys, no safe redistribution occurs and $K_t$ (or $K_f$) directly slashes load capacity.',
      },
    ],
    solvingStepsFa: [
      'بخش بحرانی و مقطع خالص کاهش یافته ($A_{\\text{net}}$ یا $I_{\\text{net}}$ یا $J_{\\text{net}}$) را تشخیص دهید.',
      'نسبت های هندسی بدون بعد (مانند $d/w$ یا $D/d$ و $r/d$) را محاسبه کرده و $K_t$ را از نمودارهای پیترسون یا رابطه تحلیلی بخوانید.',
      'تنش اسمی $\\sigma_{\\text{nom}}$ را بر اساس مقطع خالص (و نه مقطع ناخالص!) حساب کنید.',
      'تنش پیک واقعی $\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}}$ را با تنش مجاز ماده مقایسه کنید.',
    ],
    solvingStepsEn: [
      'Determine the reduced net cross section ($A_{\\text{net}}, I_{\\text{net}}, J_{\\text{net}}$) at the discontinuity.',
      'Compute dimensionless geometry ratios ($d/w$, $r/d$, $D/d$) to evaluate $K_t$ from Peterson charts or formulas.',
      'Calculate $\\sigma_{\\text{nom}}$ using the net section (not gross width!).',
      'Multiply $\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}}$ and verify against allowable stress.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: تسمه فولادی با سوراخ مرکزی تحت کشش محوری',
      titleEn: 'Worked Example: Tension Strip with Central Circular Hole',
      problemFa:
        'تسمه ای به عرض $w = 100\\text{ mm}$ و ضخامت $t = 8\\text{ mm}$ دارای سوراخ مرکزی به قطر $d = 20\\text{ mm}$ تحت نیروی کششی $P = 64\\text{ kN}$ است. تنش اسمی خالص، ضریب تمرکز تنش و تنش ماکزیمم لبه سوراخ را بیابید.',
      problemEn:
        'A tension strip ($w = 100\\text{ mm}$, $t = 8\\text{ mm}$) with central hole $d = 20\\text{ mm}$ carries $P = 64\\text{ kN}$. Find $\\sigma_{\\text{nom}}$, $K_t$, and $\\sigma_{\\max}$.',
      steps: [
        {
          labelFa: '۱. مساحت مقطع خالص و تنش اسمی',
          labelEn: '1. Net area & nominal stress',
          latex: 'A_{\\text{net}} = (w - d)\\,t = (100 - 20)(8) = 640\\text{ mm}^2 \\;\\Longrightarrow\\; \\sigma_{\\text{nom}} = \\dfrac{64\\times 10^3}{640} = 100\\text{ MPa}',
        },
        {
          labelFa: '۲. ضریب تمرکز تنش برای $d/w = 0.2$',
          labelEn: '2. Stress concentration factor for d/w = 0.2',
          latex: 'K_t = 3.0 - 3.13(0.2) + 3.66(0.2)^2 - 1.53(0.2)^3 = 2.51',
        },
        {
          labelFa: '۳. بیشینه تنش موضعی لبه سوراخ',
          labelEn: '3. Peak stress at hole edge',
          latex: '\\sigma_{\\max} = K_t\\,\\sigma_{\\text{nom}} = 2.51 \\times 100 = 251\\text{ MPa}',
        },
      ],
      conclusionFa:
        'هرچند تنش اسمی تنها $100\\text{ MPa}$ است، تمرکز تنش هندسی تنش لبه سوراخ را به $251\\text{ MPa}$ (تجاوز از حد تسلیم فولاد معمولی ۲۵۰ مگاپاسکال) می رساند.',
      conclusionEn:
        'Even though net nominal stress is only $100\\text{ MPa}$, geometric amplification spikes the hole edge to $251\\text{ MPa}$ (right at A36 yield!).',
    },
    pitfallsFa: [
      'استفاده از مقطع ناخالص $w\\cdot t$ به جای مقطع خالص $(w-d)t$ در محاسبه $\\sigma_{\\text{nom}}$ (در نمودارهای استاندارد مرجع بر مقطع خالص است).',
      'ایجاد گوشه تیز با شعاع فیلت نزدیک به صفر ($r \\to 0 \\implies K_t \\to \\infty$) روی شفت های دوار.',
    ],
    pitfallsEn: [
      'Dividing load by gross area $w\\cdot t$ instead of net area $(w-d)t$ when the chart is normalized to $\\sigma_{\\text{net}}$.',
      'Machining sharp zero-radius corners ($r \\to 0$) on stepped shafts, causing crack initiation.',
    ],
    applicationsFa: [
      'افزایش شعاع پله شفت ها و استفاده از شیارهای تسکین تنش (Relief Grooves)',
      'سوراخ های پنجره هواپیما (طراحی گوشه های بیضوی با $K_t$ پایین مثل دریچه های کابین)',
      'اتصالات پیچ و پرچ در سازه های فولادی',
    ],
    applicationsEn: [
      'Shoulder fillets and stress-relief grooves on stepped rotating shafts',
      'Rounded oval aircraft cabin windows minimizing fuselage hoop $K_t$',
      'Bolted and riveted structural splice plates',
    ],
  },

  fatigue_sn: {
    parameters: [
      {
        symbol: '\\sigma_a, \\sigma_m',
        nameFa: 'دامنه تنش متناوب و تنش میانگین',
        nameEn: 'Alternating Stress Amplitude & Mean Stress',
        unit: '\\text{MPa}',
        meaningFa: 'تعریف چرخه سینوسی: $\\sigma_a = (\\sigma_{\\max}-\\sigma_{\\min})/2$ و $\\sigma_m = (\\sigma_{\\max}+\\sigma_{\\min})/2$.',
        meaningEn: 'Cyclic descriptors: $\\sigma_a = (\\sigma_{\\max}-\\sigma_{\\min})/2$, $\\sigma_m = (\\sigma_{\\max}+\\sigma_{\\min})/2$.',
      },
      {
        symbol: 'S_e',
        nameFa: 'حد دوام خستگی اصلاح شده (Endurance Limit)',
        nameEn: 'Modified Endurance Limit',
        unit: '\\text{MPa}',
        meaningFa: 'تنش دامنه ای که در فولادها پس از $N \\ge 10^6$ چرخه عمر نامحدود ایجاد می کند؛ $S_e = k_a k_b k_c k_d k_e S_e\'$ ($S_e\' \\approx 0.5 S_u$).',
        meaningEn: 'Stress amplitude below which ferrous alloys sustain infinite life ($N > 10^6$ cycles), adjusted for surface, size, reliability.',
      },
      {
        symbol: 'N',
        nameFa: 'تعداد چرخه های بارگذاری تا گسیختگی',
        nameEn: 'Fatigue Life Cycles',
        unit: 'Cycles',
        meaningFa: 'تعداد سیکل های تحمل شده در منحنی لگاریتمی $S\\text{–}N$ (قانون باسکین: $S_f = a\\,N^b$).',
        meaningEn: 'Cycles to failure on the log–log $S\\text{–}N$ curve (Basquin law $S_f = a\\,N^b$).',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مکانیزم سه مرحله ای خستگی و تفاوت فولاد با آلومینیوم',
        titleEn: '1. 3-Stage Fatigue Mechanism & Steel Knee vs Aluminum',
        bodyFa:
          'بیش از ۸۰٪ شکست های قطعات دوار ماشین آلات نه بر اثر بارگذاری تک لحظه ای بلکه بر اثر **خستگی** در تنش هایی بسیار پایین تر از $\\sigma_Y$ رخ می دهد. خستگی سه مرحله دارد: (۱) جوانه زنی ریزترک در نوارهای لغزش سطحی؛ (۲) رشد پایدار ترک با خطوط ساحلی (Beach Marks) در هر چرخه کشش؛ (۳) شکست ناگهانی ترد مقطع باقی مانده. فولادهای کربنی در حدود $10^6$ چرخه زانوی افقی ($S_e$) دارند، در حالی که آلیاژهای آلومینیوم فاقد حد دوام افقی اند و عمر آن ها برای $N = 5\\times 10^8$ تعریف می شود.',
        bodyEn:
          'Over 80% of mechanical service failures are fatigue-driven below yield. Fatigue proceeds via (1) crack nucleation at surface stress risers, (2) stable striation growth producing beach marks, and (3) sudden overload fracture. Steels exhibit an infinite-life knee near $10^6$ cycles ($S_e$), whereas aluminum curves keep sloping down.',
      },
      {
        titleFa: '۲. تاثیر تنش میانگین کششی و معیار گودمن اصلاح شده',
        titleEn: '2. Mean Stress Effect & Modified Goodman Line',
        bodyFa:
          'اگر یک شفت علاوه بر خمش متناوب ($\\sigma_a$) یک کشش ثابت یا پسماند کششی ($\\sigma_m > 0$) داشته باشد، ترک ها بیشتر باز نگه داشته شده و عمر خستگی به شدت افت می کند. برعکس، پیش تنش فشاری سطحی (مانند ساچمه زنی یا Shot Peening) $\\sigma_m < 0$ عمر خستگی را به طور چشمگیری بالا می برد. خط گودمن اصلاح شده ترکیب مجاز $(\\sigma_a, \\sigma_m)$ را کنترل می کند.',
        bodyEn:
          'Positive tensile mean stress ($\\sigma_m > 0$) holds microcracks open and sharply cuts fatigue resistance, while compressive residual stress (shot peening) extends life. Modified Goodman relates alternating and mean stress to endurance limit $S_e$ and ultimate strength $S_u$.',
        formula: '\\dfrac{\\sigma_a}{S_e} + \\dfrac{\\sigma_m}{S_u} = \\dfrac{1}{n} \\;\\;(\\sigma_m \\ge 0) \\;,\\qquad D = \\sum \\dfrac{n_i}{N_i} \\ge 1 \\;(\\text{Miner\'s Rule})',
      },
    ],
    solvingStepsFa: [
      'بیشترین و کمترین تنش چرخه را یافته ($\\sigma_{\\max}, \\sigma_{\\min}$) و $\\sigma_a$ و $\\sigma_m$ را محاسبه کنید (و در صورت وجود تمرکز تنش، ضرب در $K_f$ نمایید).',
      'حد دوام آزمایشگاهی $S_e\' \\approx 0.5 S_u$ را با ضرایب پرداخت سطح، اندازه و قابلیت اطمینان به $S_e$ تبدیل کنید.',
      'ضریب اطمینان خستگی $n$ را از رابطه گودمن اصلاح شده محاسبه کرده و ضمناً تسلیم در سیکل اول (خط لنگر $(\\sigma_a+\\sigma_m)/\\sigma_Y \\le 1$) را نیز چک کنید.',
    ],
    solvingStepsEn: [
      'Compute $\\sigma_a$ and $\\sigma_m$ from $\\sigma_{\\max}, \\sigma_{\\min}$, scaling alternating (or total) stress by $K_f$.',
      'Adjust $S_e\' \\approx 0.5 S_u$ via Marin modifying factors ($k_a, k_b, \\dots$) to obtain $S_e$.',
      'Evaluate Modified Goodman safety factor $n$ and check first-cycle yielding via Langer line.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: ضریب اطمینان خستگی شفت تحت بار متناوب نامتقارن',
      titleEn: 'Worked Example: Fatigue Safety Factor Under Fluctuating Axial Load',
      problemFa:
        'قطعه ای از فولاد با $S_u = 600\\text{ MPa}$، $S_Y = 450\\text{ MPa}$ و حد دوام اصلاح شده $S_e = 210\\text{ MPa}$ بین $\\sigma_{\\min} = 20\\text{ MPa}$ و $\\sigma_{\\max} = 180\\text{ MPa}$ نوسان می کند. ضریب اطمینان گودمن $n$ چقدر است؟',
      problemEn:
        'A steel link ($S_u = 600\\text{ MPa}$, $S_Y = 450\\text{ MPa}$, modified $S_e = 210\\text{ MPa}$) cycles between $\\sigma_{\\min} = 20\\text{ MPa}$ and $\\sigma_{\\max} = 180\\text{ MPa}$. Find Goodman safety factor $n$.',
      steps: [
        {
          labelFa: '۱. دامنه تنش و تنش میانگین',
          labelEn: '1. Alternating and mean stresses',
          latex: '\\sigma_a = \\dfrac{180 - 20}{2} = 80\\text{ MPa} \\;,\\qquad \\sigma_m = \\dfrac{180 + 20}{2} = 100\\text{ MPa}',
        },
        {
          labelFa: '۲. معیار گودمن اصلاح شده و تسلیم سیکل اول',
          labelEn: '2. Modified Goodman and Langer yield check',
          latex: '\\dfrac{1}{n} = \\dfrac{80}{210} + \\dfrac{100}{600} = 0.3810 + 0.1667 = 0.5476 \\;\\Longrightarrow\\; n = 1.83',
        },
        {
          labelFa: '۳. کنترل تسلیم استاتیکی',
          labelEn: '3. First-cycle yield factor',
          latex: 'n_Y = \\dfrac{S_Y}{\\sigma_{\\max}} = \\dfrac{450}{180} = 2.50 > 1.83',
        },
      ],
      conclusionFa:
        'ضریب اطمینان عمر نامحدود بر اساس گودمن برابر $n = 1.83$ است (حالت خستگی حاکم تر از تسلیم استاتیکی $2.50$ است).',
      conclusionEn:
        'Modified Goodman infinite-life factor of safety is $n = 1.83$ (fatigue governs over static yield $n_Y = 2.50$).',
    },
    pitfallsFa: [
      'استفاده از $S_e\' = 0.5 S_u$ خام بدون اعمال ضریب زبری سطح $k_a$ و ضریب اندازه $k_b$ که خطای غیرایمن تا ۵۰٪ ایجاد می کند.',
      'نادیده گرفتن عمر محدود آلومینیوم و تیتانیوم و فرض وجود حد دوام افقی بی نهایت برای آن ها.',
    ],
    pitfallsEn: [
      'Using raw specimen endurance $S_e\'$ without Marin surface/size knockdown factors.',
      'Assuming non-ferrous alloys like Aluminum 6061 possess an infinite-life horizontal endurance limit.',
    ],
    applicationsFa: [
      'محورهای دوار، میل لنگ ها و چرخ دنده های گیربکس',
      'پره های توربین و ملخ بالگرد تحت بارهای آیرودینامیکی متناوب',
      'کابین تحت فشار هواپیما (سیکل های فشارگذاری-تخلیه در هر پرواز)',
    ],
    applicationsEn: [
      'Rotating automotive axles, crankshafts, and transmission gears',
      'Helicopter rotor hubs and jet engine turbine blades',
      'Pressurized commercial aircraft fuselages',
    ],
  },

  fracture_mechanics: {
    parameters: [
      {
        symbol: 'K_I',
        nameFa: 'ضریب شدت تنش مد I (بازشدگی)',
        nameEn: 'Mode-I Stress Intensity Factor',
        unit: '\\text{MPa}\\sqrt{\\text{m}}',
        meaningFa: 'معیار شدت میدان تنش منفرد ($1/\\sqrt{r}$) در نوک ترک تحت کشش عمود بر صفحه ترک: $K_I = Y\\sigma\\sqrt{\\pi a}$.',
        meaningEn: 'Measures intensity of the singular $1/\\sqrt{r}$ crack-tip stress field under tensile opening.',
      },
      {
        symbol: 'K_{Ic}',
        nameFa: 'چقرمگی شکست کرنش صفحه ای ماده',
        nameEn: 'Plane-Strain Fracture Toughness',
        unit: '\\text{MPa}\\sqrt{\\text{m}}',
        meaningFa: 'خاصیت ذاتی ماده که مقاومت در برابر گسترش ناپایدار ترک موجود را نشان می دهد (فولاد سازه ای: ۴۰ تا ۱۰۰، شیشه: ۰.۷، چدن: ۶ تا ۲۰).',
        meaningEn: 'Intrinsic material resistance to rapid unstable crack propagation.',
      },
      {
        symbol: 'a, a_c',
        nameFa: 'طول ترک و طول بحرانی ترک',
        nameEn: 'Crack Length & Critical Crack Size',
        unit: '\\text{mm / m}',
        meaningFa: 'برای ترک لبه‌ای طول کل $a$ و برای ترک داخلی مرکزی نصف طول آن $a$ است ($2a$).',
        meaningEn: 'Total depth $a$ for edge cracks, or half-length $a$ for center through-cracks of total span $2a$.',
      },
      {
        symbol: 'Y',
        nameFa: 'ضریب تصحیح هندسی ترک',
        nameEn: 'Crack Geometry Factor',
        unit: 'بدون بعد',
        meaningFa: 'برای ورق بینهایت با ترک مرکزی $Y=1.0$ و برای ترک لبه ای کوچک در ورق نیمه بینهایت $Y \\approx 1.12$.',
        meaningEn: '$Y = 1.0$ for center crack in infinite plate; $Y \\approx 1.12$ for small edge crack.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. چرا با وجود ترک، نظریه کلاسیک $K_t$ ناکافی است؟',
        titleEn: '1. Why Classical $K_t$ Fails for Sharp Cracks',
        bodyFa:
          'برای یک ترک واقعی با شعاع نوک $\\rho \\to 0$، ضریب تمرکز تنش کلاسیک $K_t \\to \\infty$ می شود که پیش بینی می کند قطعه با هر بار جزئی فوراً می شکند—که در واقعیت درست نیست! اروین و گریفیث نشان دادند کل میدان تنش مجاور نوک ترک با یک تک عدد به نام **ضریب شدت تنش $K_I$** کنترل می شود و شکست زمانی رخ می دهد که $K_I$ به مقدار بحرانی آزمایشگاهی $K_{Ic}$ برسد.',
        bodyEn:
          'For a sharp crack ($\\rho \\to 0$), elastic $K_t \\to \\infty$, making classical strength criteria useless. Irwin demonstrated that the near-tip stress field scales universally as $\\sigma_{ij} \\propto K_I / \\sqrt{2\\pi r}$, so sudden fracture occurs strictly when $K_I \\ge K_{Ic}$.',
        formula: '\\sigma_{yy}(r,0) = \\dfrac{K_I}{\\sqrt{2\\pi r}} \\;,\\qquad K_I = Y\\,\\sigma\\,\\sqrt{\\pi\\,a} \\le \\dfrac{K_{Ic}}{FS}',
      },
      {
        titleFa: '۲. معیار طراحی Leak-Before-Break و تاثیر ضخامت',
        titleEn: '2. Thickness Constraint & Leak-Before-Break Design',
        bodyFa:
          'با ضخیم تر شدن قطعه، کرنش ضخامتی سرکوب شده و حالت «کرنش صفحه ای» (تنش سه محوره هیدروستاتیک در نوک ترک) رخ می دهد که مانع تسلیم پلاستیک می شود و چقرمگی را به حداقل خود یعنی $K_{Ic}$ می رساند. در مخازن تحت فشار اگر طول بحرانی ترک از ضخامت جداره بزرگ تر باشد ($2a_c > t$)، مخزن ابتدا با نشت سیال اخطار می دهد پیش از آنکه منفجر شود (Leak-Before-Break).',
        bodyEn:
          'Thicker plates restrict lateral Poisson contraction, inducing triaxial plane-strain constraint that suppresses plastic blunting and lowers toughness to $K_{Ic}$. Designing pressure vessels so $a_c > t$ guarantees safe leakage before catastrophic burst.',
      },
    ],
    solvingStepsFa: [
      'هندسه ترک (لبه ای با $a$ یا مرکزی با $2a$) و ضریب هندسی $Y$ متناسب را مشخص کنید.',
      'طول ترک را حتماً به **متر ($\\text{m}$)** تبدیل کنید زیرا واحد استاندارد $K_{Ic}$ بر حسب $\\text{MPa}\\sqrt{\\text{m}}$ است.',
      'مقدار $K_I = Y\\sigma\\sqrt{\\pi a}$ را محاسبه کرده و یا تنش/طول بحرانی $a_c = \\frac{1}{\\pi}(K_{Ic}/(Y\\sigma))^2$ را بیابید.',
      'کنترل کنید که تنش دور از ترک نیز کمتر از تسلیم باشد تا فرض تسلیم مقیاس کوچک (LEFM) برقرار بماند.',
    ],
    solvingStepsEn: [
      'Classify crack geometry (edge depth $a$ vs center length $2a$) and select $Y$.',
      'Convert crack size $a$ strictly to meters ($\\text{m}$) to match $\\text{MPa}\\sqrt{\\text{m}}$ units.',
      'Compute $K_I = Y\\sigma\\sqrt{\\pi a}$ or critical crack size $a_c = (K_{Ic}/(Y\\sigma))^2 / \\pi$.',
      'Verify $\\sigma < \\sigma_Y$ (small-scale yielding prerequisite for LEFM).',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: کنترل ایمنی مخزن با ترک لبه ای و یافتن اندازه بحرانی ترک',
      titleEn: 'Worked Example: Fracture Check & Critical Edge Crack Size in Alloy Plate',
      problemFa:
        'ورق پهن آلیاژ آلومینیوم هوافضا با $K_{Ic} = 34\\text{ MPa}\\sqrt{\\text{m}}$ و $\\sigma_Y = 420\\text{ MPa}$ تحت تنش کششی یکنواخت $\\sigma = 160\\text{ MPa}$ است. اگر ترک لبه ای به عمق $a = 8\\text{ mm}$ ($Y = 1.12$) در بازرسی اولتراسونیک دیده شود، آیا قطعه ایمن است و طول بحرانی ترک چقدر است؟',
      problemEn:
        'A wide aerospace aluminum plate ($K_{Ic} = 34\\text{ MPa}\\sqrt{\\text{m}}$, $\\sigma_Y = 420\\text{ MPa}$) carries $\\sigma = 160\\text{ MPa}$. An edge crack $a = 8\\text{ mm}$ ($Y=1.12$) is detected. Is it safe, and what is $a_c$?',
      steps: [
        {
          labelFa: '۱. ضریب شدت تنش فعلی $K_I$',
          labelEn: '1. Applied stress intensity factor',
          latex: 'K_I = 1.12 \\times 160 \\times \\sqrt{\\pi \\times 0.008} = 28.41\\text{ MPa}\\sqrt{\\text{m}} < K_{Ic}',
        },
        {
          labelFa: '۲. ضریب اطمینان در برابر شکست و طول ترک بحرانی',
          labelEn: '2. Fracture safety factor and critical crack size',
          latex: 'FS = \\dfrac{34}{28.41} = 1.20 \\;,\\qquad a_c = \\dfrac{1}{\\pi}\\left(\\dfrac{34}{1.12 \\times 160}\\right)^2 = 0.01146\\text{ m} = 11.5\\text{ mm}',
        },
      ],
      conclusionFa:
        'قطعه در حال حاضر ناپایدار نیست ($K_I = 28.4 < 34$)، اما حاشیه رشد ترک بسیار باریک است ($a_c = 11.5\\text{ mm}$) و باید تحت پایش دوره ای یا تعویض قرار گیرد.',
      conclusionEn:
        'Currently stable ($28.4 < 34\\text{ MPa}\\sqrt{\\text{m}}$), yet only $3.5\\text{ mm}$ of crack growth remains before catastrophic fracture at $a_c = 11.5\\text{ mm}$.',
    },
    pitfallsFa: [
      'جاگذاری طول ترک بر حسب میلی متر در فرمول $K_I = Y\\sigma\\sqrt{\\pi a}$ به جای متر! (خطای $\\sqrt{1000} \\approx 31.6$ برابری!).',
      'استفاده از طول کل $2a$ یک ترک داخلی به جای نصف طول $a$.',
    ],
    pitfallsEn: [
      'Plugging $a$ in millimeters instead of meters into $Y\\sigma\\sqrt{\\pi a}$ (creating a $\\sqrt{1000}\\approx 31.6\\times$ error!).',
      'Using full internal crack length $2a$ instead of half-length $a$.',
    ],
    applicationsFa: [
      'تعیین بازه های بازرسی غیرمخرب (NDT) بدنه و بال هواپیماها (Damage Tolerance)',
      'کنترل ایمنی لوله های انتقال گاز و راکتورهای هسته ای در دماهای سرد',
    ],
    applicationsEn: [
      'Damage-tolerant NDT inspection intervals in aerospace wings & fuselages',
      'Cold-weather integrity assessment of pipelines and nuclear pressure vessels',
    ],
  },

  failure_theories: {
    parameters: [
      {
        symbol: '\\sigma_1, \\sigma_2, \\sigma_3',
        nameFa: 'تنش های اصلی مرتب شده',
        nameEn: 'Ordered Principal Stresses',
        unit: '\\text{MPa}',
        meaningFa: 'مقادیر ویژه تانسور تنش؛ در حالت تنش صفحه ای یکی از آن ها $\\sigma_3 = 0$ است.',
        meaningEn: 'Principal stresses; for plane stress, the out-of-plane principal stress is $\\sigma_3 = 0$.',
      },
      {
        symbol: '\\sigma_{\\text{vM}}',
        nameFa: 'تنش معادل فون میسز',
        nameEn: 'von Mises Equivalent Stress',
        unit: '\\text{MPa}',
        meaningFa: 'تنش محوری معادلی که همان انرژی کرنشی اعوجاجی حالت تنش چندمحوره را تولید می کند.',
        meaningEn: 'Uniaxial stress producing the exact same distortion strain energy density as the multiaxial state.',
      },
      {
        symbol: '\\tau_{\\max,\\text{abs}}',
        nameFa: 'تنش برشی ماکزیمم مطلق (ترسکا)',
        nameEn: 'Absolute Max Shear Stress (Tresca)',
        unit: '\\text{MPa}',
        meaningFa: 'نصف بیشترین تفاضل بین سه تنش اصلی: $\\frac{1}{2}\\max(|\\sigma_1-\\sigma_2|, |\\sigma_2-\\sigma_3|, |\\sigma_3-\\sigma_1|)$.',
        meaningEn: 'Half the maximum difference among all three principal stresses (including $\\sigma_3=0$).',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مقایسه فیزیکی تئوری های مواد شکل پذیر (ترسکا در برابر فون میسز)',
        titleEn: '1. Ductile Yield Envelopes: Tresca vs von Mises',
        bodyFa:
          'آزمایش ها نشان می دهند فشار هیدروستاتیک یکنواخت ($\\sigma_1=\\sigma_2=\\sigma_3$) باعث تسلیم فلزات نمی شود؛ بلکه **اعوجاج شکل و لغزش برشی صفحات کریستالی** عامل تسلیم است. معیار ترسکا ($\\tau_{\\max} \\le \\sigma_Y/2$) یک شش ضلعی محاط بر بیضی هموار فون میسز می سازد. در برش خالص ($\\sigma_1 = -\\sigma_2 = \\tau$)، ترسکا پیش بینی می کند تسلیم در $\\tau_Y = 0.50\\,\\sigma_Y$ رخ می دهد، در حالی که فون میسز و آزمایش های واقعی فلزات به $\\tau_Y = \\sigma_Y/\\sqrt{3} \\approx 0.577\\,\\sigma_Y$ می رسند (پس ترسکا حداکثر ۱۵.۵٪ محافظه کارتر است).',
        bodyEn:
          'Hydrostatic stress alters volume without causing slip yielding in metals; distortion/shear drives ductile yield. Tresca\'s hexagon sits inside the smooth von Mises ellipse. Under pure shear ($\\sigma_1=-\\sigma_2=\\tau$), Tresca predicts yield at $0.50\\sigma_Y$, whereas von Mises predicts $0.577\\sigma_Y$—matching experiments closely while Tresca remains up to 15.5% conservative.',
        formula: '\\sigma_{\\text{vM}} = \\sqrt{\\dfrac{(\\sigma_1-\\sigma_2)^2 + (\\sigma_2-\\sigma_3)^2 + (\\sigma_3-\\sigma_1)^2}{2}} \\;\\xrightarrow{\\sigma_3=0}\\; \\sqrt{\\sigma_1^2 - \\sigma_1\\sigma_2 + \\sigma_2^2}',
      },
      {
        titleFa: '۲. معیارهای مواد ترد (رانکین و مور-کولمب اصلاح شده)',
        titleEn: '2. Brittle Fracture Theories (Rankine & Brittle Mohr)',
        bodyFa:
          'در مواد ترد مانند چدن، بتن یا سرامیک ها، استحکام فشاری $\\sigma_{uc}$ معمولاً چند برابر استحکام کششی $\\sigma_{ut}$ است. معیار بیشترین تنش نرمال (رانکین) شکست را هنگامی پیش بینی می کند که $\\sigma_1 \\ge \\sigma_{ut}$ یا $|\\sigma_2| \\ge \\sigma_{uc}$. در ربع های دوم و چهارم (کشش-فشار هم زمان)، مور اصلاح شده انحنای محافظه کارانه تری نسبت به مستطیل رانکین ارائه می دهد.',
        bodyEn:
          'Brittle solids fail by cleavage under peak tensile stress and are far stronger in compression ($\\sigma_{uc} \\gg \\sigma_{ut}$). Maximum Normal Stress (Rankine) encloses $[ -\\sigma_{uc}, +\\sigma_{ut} ]$, whereas Brittle Coulomb–Mohr linearly interpolates mixed tension–compression quadrants.',
      },
    ],
    solvingStepsFa: [
      'ماده را طبقه بندی کنید: شکل پذیر ($\\varepsilon_f \\ge 5\\% \\to$ فون میسز یا ترسکا) یا ترد ($\\to$ رانکین یا مور ترد).',
      'از نقطه بحرانی سازه (محل برهم نهی $N, M, T, V$) مقادیر $\\sigma_x, \\sigma_y, \\tau_{xy}$ را یافته و تنش های اصلی $\\sigma_1, \\sigma_2$ (با $\\sigma_3=0$) را محاسبه کنید.',
      'تنش معادل $\\sigma_{\\text{vM}}$ یا $\\max(|\\sigma_1|,|\\sigma_2|,|\\sigma_1-\\sigma_2|)$ را محاسبه کرده و ضریب اطمینان $FS = \\sigma_Y / \\sigma_{\\text{eq}}$ را بیابید.',
    ],
    solvingStepsEn: [
      'Classify material behavior: ductile ($\\ge 5\\%$ elongation: von Mises/Tresca) vs brittle (Rankine/Mohr).',
      'Determine stress tensor components at the critical point and compute plane principal stresses $\\sigma_1, \\sigma_2$ ($\\sigma_3=0$).',
      'Compute equivalent stress $\\sigma_{\\text{vM}}$ or Tresca $\\sigma_{\\text{Tr}}$ and solve $FS = \\sigma_Y / \\sigma_{\\text{eq}}$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: مقایسه ضریب اطمینان فون میسز و ترسکا در مخزن استوانه ای',
      titleEn: 'Worked Example: von Mises vs Tresca Safety Factors in Pressurized Cylinder',
      problemFa:
        'در بدنه یک دیگ فولادی جدارنازک با $\\sigma_Y = 300\\text{ MPa}$، تنش های اصلی در دیواره برابر $\\sigma_1 = 160\\text{ MPa}$ (محیطی) و $\\sigma_2 = 80\\text{ MPa}$ (طولی) است ($\\sigma_3 \\approx 0$). ضریب اطمینان تسلیم را با هر دو معیار فون میسز و ترسکا بیابید.',
      problemEn:
        'A thin steel vessel ($\\sigma_Y = 300\\text{ MPa}$) has $\\sigma_1 = 160\\text{ MPa}$, $\\sigma_2 = 80\\text{ MPa}$, $\\sigma_3 = 0$. Find $FS_{\\text{vM}}$ and $FS_{\\text{Tresca}}$.',
      steps: [
        {
          labelFa: '۱. تنش معادل فون میسز (انرژی اعوجاج)',
          labelEn: '1. von Mises distortion energy equivalent stress',
          latex: '\\sigma_{\\text{vM}} = \\sqrt{160^2 - (160)(80) + 80^2} = \\sqrt{19200} = 138.56\\text{ MPa} \\;\\Longrightarrow\\; FS_{\\text{vM}} = \\dfrac{300}{138.56} = 2.17',
        },
        {
          labelFa: '۲. تنش معادل ترسکا (برش ماکزیمم ۳ بعدی)',
          labelEn: '2. Tresca maximum shear stress',
          latex: '\\sigma_{\\text{Tr}} = \\max(|160|,\\,|80|,\\,|160-80|) = 160\\text{ MPa} \\;\\Longrightarrow\\; FS_{\\text{Tresca}} = \\dfrac{300}{160} = 1.88',
        },
      ],
      conclusionFa:
        'در کشش دو محوره ۲ به ۱ ($\\sigma_1 = 2\\sigma_2$)، فون میسز $\\sigma_{\\text{vM}} = \\frac{\\sqrt{3}}{2}\\sigma_1$ می دهد و ضریب اطمینان ۲.۱۷ بالاتر و واقعی تر از پیش بینی محافظه کارانه ۱.۸۸ ترسکا است.',
      conclusionEn:
        'Under 2:1 biaxial tension ($\\sigma_1 = 2\\sigma_2$), von Mises gives $\\frac{\\sqrt{3}}{2}\\sigma_1$ ($FS=2.17$), whereas Tresca conservatively yields $FS=1.88$.',
    },
    pitfallsFa: [
      'نادیده گرفتن تنش اصلی سوم $\\sigma_3 = 0$ در حالت تنش صفحه ای هم علامت (وقتی هر دو $\\sigma_1, \\sigma_2 > 0$ هستند، در ترسکا حتماً $|\\sigma_1 - 0|$ بزرگ تر از $|\\sigma_1 - \\sigma_2|$ است!).',
      'استفاده از معیار رانکین (تنش نرمال ماکزیمم) برای فولاد نرم یا آلومینیوم که در برش خالص ضریب خطای بزرگ ایجاد می کند.',
    ],
    pitfallsEn: [
      'Forgetting $\\sigma_3 = 0$ in Tresca when $\\sigma_1$ and $\\sigma_2$ share the same sign! Here $\\max$ shear comes from $|\\sigma_1 - 0|/2$, not $|\\sigma_1 - \\sigma_2|/2$.',
      'Applying Rankine max normal stress to ductile metals instead of distortion energy.',
    ],
    applicationsFa: [
      'پس پردازش تمام تحلیل های اجزای محدود (FEA) با نمودارهای رنگی تنش فون میسز',
      'طراحی شفت های انتقال قدرت تحت خمش و پیچش توام',
      'ارزیابی ایمنی بلوک های موتور چدنی یا قطعات سرامیکی با معیار ترد',
    ],
    applicationsEn: [
      'von Mises stress contour post-processing across commercial FEA software',
      'Combined bending–torsion–axial shaft sizing',
      'Cast iron housing and ceramic brake component checks',
    ],
  },

  composite_materials: {
    parameters: [
      {
        symbol: 'V_f, V_m',
        nameFa: 'کسر حجمی الیاف و ماتریس',
        nameEn: 'Fiber & Matrix Volume Fractions',
        unit: 'بدون بعد',
        meaningFa: 'نسبت حجمی اجزا در کامپوزیت بدون تخلخل: $V_f + V_m = 1$ (معمولاً $0.45 \\le V_f \\le 0.65$).',
        meaningEn: 'Constituent volume shares summing to $V_f + V_m = 1$ (typically $45\\text{--}65\\%$ fibers).',
      },
      {
        symbol: 'E_1, E_2',
        nameFa: 'مدول طولی (راستای الیاف) و مدول عرضی',
        nameEn: 'Longitudinal ($E_1$) & Transverse ($E_2$) Moduli',
        unit: '\\text{GPa}',
        meaningFa: 'سختی موازی با الیاف بسیار زیاد ($E_1$) و سختی عمود بر الیاف تحت تسلط رزین ماتریس کم ($E_2$) است.',
        meaningEn: 'Fiber-direction stiffness ($E_1$, fiber-dominated) vs perpendicular stiffness ($E_2$, matrix-dominated).',
      },
      {
        symbol: 'G_{12}, \\nu_{12}',
        nameFa: 'مدول برشی درون صفحه ای و ضریب پواسون اصلی',
        nameEn: 'In-Plane Shear Modulus & Major Poisson Ratio',
        unit: '\\text{GPa}, -',
        meaningFa: 'چهار ثابت مستقل برای یک لایه ارتوتروپیک در تنش صفحه ای ($E_1, E_2, G_{12}, \\nu_{12}$).',
        meaningEn: 'Four independent elastic constants governing a 2D orthotropic lamina.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. مدل ایزو-استرین (طولی) و ایزو-استرس (عرضی) در قانون مخلوط ها',
        titleEn: '1. Iso-Strain (Voigt) vs Iso-Stress (Reuss) Micromechanics',
        bodyFa:
          'در یک لایه تک جهته (UD) وقتی نیرو موازی الیاف وارد می شود، چسبندگی کامل باعث می شود الیاف و ماتریس تغییرطول یکسانی داشته باشند ($\\varepsilon_f = \\varepsilon_m = \\varepsilon_1$). از جمع نیروها به رابطه خطی $E_1 = E_f V_f + E_m V_m$ می رسیم که نشان می دهد الیاف بیش از ۹۵٪ بار را حمل می کنند. اما در بارگذاری عرضی ($E_2$)، هر دو جزء زیر تنش یکسان سری قرار می گیرند و رزین نرم باعث افت شدید سختی عرضی می شود.',
        bodyEn:
          'Along the fiber axis, perfect bonding enforces uniform strain ($\\varepsilon_f = \\varepsilon_m = \\varepsilon_1$), yielding the linear Voigt upper bound $E_1 = E_f V_f + E_m V_m$. Transversely, constituents carry identical stress in series, producing the Reuss lower bound $1/E_2 = V_f/E_f + V_m/E_m$ dominated by the softer matrix.',
        formula: 'E_1 = E_f V_f + E_m(1-V_f) \\;,\\qquad E_2 = \\dfrac{E_f E_m}{V_f E_m + (1-V_f)E_f} \\;,\\qquad \\nu_{12} = \\nu_f V_f + \\nu_m(1-V_f)',
      },
      {
        titleFa: '۲. قانون هوک ارتوتروپیک و چیدمان لمینت های چندزاویه',
        titleEn: '2. Orthotropic Hooke\'s Law & Multi-Angle Laminates',
        bodyFa:
          'چون لایه تک جهته در راستای عرضی بسیار ضعیف است ($E_1 / E_2 \\approx 15\\text{ تا }25$)، در سازه های واقعی ورق های نازک (پلای ها) را با زوایای متفاوت مثل $[0/\\pm 45/90]_s$ روی هم لمینت می کنند تا هم در کشش، هم برش و هم کمانش کارآمد باشد. لمینت متقارن ($[0/90]_s$) کوپلینگ ناخواسته کشش-خمش ($[B]=0$) را حذف می کند.',
        bodyEn:
          'Because UD plies are weak transversely ($E_1/E_2 \\approx 15\\text{--}25$), real structures stack plies at multiple orientations such as quasi-isotropic $[0/\\pm 45/90]_s$. Symmetric stacking eliminates extension–bending coupling ($[B]=0$).',
      },
    ],
    solvingStepsFa: [
      'کسر حجمی الیاف $V_f$ را یافته و $V_m = 1 - V_f$ را تعیین کنید.',
      'با استفاده از قانون مخلوط ها، مدول طولی $E_1$ و مدول عرضی $E_2$ و نسبت پواسون $\\nu_{12}$ را محاسبه کنید (توجه کنید $\\nu_{21}/E_2 = \\nu_{12}/E_1$).',
      'سهم نیروی انتقالی توسط الیاف را از نسبت $P_f / P = (E_f V_f) / E_1$ به دست آورید.',
    ],
    solvingStepsEn: [
      'Determine fiber volume fraction $V_f$ and matrix share $V_m = 1 - V_f$.',
      'Compute $E_1$, $E_2$, and $\\nu_{12}$ using Rule of Mixtures (with reciprocity $\\nu_{21} = \\nu_{12}E_2/E_1$).',
      'Extract load fraction carried by the fibers via $P_f/P = E_f V_f / E_1$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: خواص و سهم بار الیاف در کامپوزیت کربن-اپوکسی',
      titleEn: 'Worked Example: Carbon-Epoxy Lamina Stiffness & Load Sharing',
      problemFa:
        'یک لایه کامپوزیت کربن-اپوکسی با $V_f = 0.60$ دارای الیاف کربن با $E_f = 230\\text{ GPa}$ و ماتریس اپوکسی با $E_m = 3.5\\text{ GPa}$ است. مدول طولی $E_1$، مدول عرضی $E_2$ و درصد نیروی حمل شده توسط الیاف را بیابید.',
      problemEn:
        'A carbon-epoxy lamina ($V_f = 0.60$) has $E_f = 230\\text{ GPa}$ and $E_m = 3.5\\text{ GPa}$. Compute $E_1$, $E_2$, and percent load carried by fibers.',
      steps: [
        {
          labelFa: '۱. مدول طولی ایزو-استرین $E_1$',
          labelEn: '1. Longitudinal modulus E_1',
          latex: 'E_1 = (230)(0.60) + (3.5)(0.40) = 138.0 + 1.4 = 139.4\\text{ GPa}',
        },
        {
          labelFa: '۲. مدول عرضی ایزو-استرس $E_2$',
          labelEn: '2. Transverse modulus E_2',
          latex: '\\dfrac{1}{E_2} = \\dfrac{0.60}{230} + \\dfrac{0.40}{3.5} = 0.00261 + 0.11429 = 0.1169 \\;\\Longrightarrow\\; E_2 = 8.55\\text{ GPa}',
        },
        {
          labelFa: '۳. درصد بار حمل شده توسط الیاف در بارگذاری طولی',
          labelEn: '3. Fiber load-sharing fraction',
          latex: '\\dfrac{P_f}{P} = \\dfrac{E_f V_f}{E_1} = \\dfrac{138.0}{139.4} = 99.0\\%',
        },
      ],
      conclusionFa:
        'سختی طولی ($139.4\\text{ GPa}$) بیش از ۱۶ برابر سختی عرضی ($8.55\\text{ GPa}$) است و الیاف کربن ۹۹ درصد کل بار طولی را تحمل می کنند.',
      conclusionEn:
        'Longitudinal stiffness ($139.4\\text{ GPa}$) exceeds transverse stiffness ($8.55\\text{ GPa}$) by $16.3\\times$, with fibers carrying $99.0\\%$ of axial load.',
    },
    pitfallsFa: [
      'فرض خواص همسانگرد ($E = \\text{const}$) در تحلیل المان های کامپوزیتی که منجر به شکست لایه ای غیرمنتظره در جهات فرعی می شود.',
      'نادیده گرفتن تورق (Delamination) و تنش های برشی بین لایه ای در لبه های آزاد لمینت.',
    ],
    pitfallsEn: [
      'Modeling fiber-reinforced parts as isotropic materials instead of orthotropic laminates.',
      'Neglecting interlaminar shear and free-edge delamination stresses.',
    ],
    applicationsFa: [
      'بال ها و بدنه هواپیماهای مدرن (بوئینگ ۷۸۷ و ایرباس A350 با بیش از ۵۰٪ سازه کامپوزیتی)',
      'پره های توربین بادی بلند، شاسی خودروهای فرمول ۱ و مخازن هیدروژن تایپ IV',
    ],
    applicationsEn: [
      'Aircraft wings and fuselages (Boeing 787 / Airbus A350)',
      'Long offshore wind turbine blades, F1 monocoques, and Type-IV pressure vessels',
    ],
  },

  shear_center: {
    parameters: [
      {
        symbol: 'q(s)',
        nameFa: 'شار برشی در دیواره جدارنازک',
        nameEn: 'Thin-Walled Shear Flow',
        unit: '\\text{N/mm} \\;(\\text{kN/m})',
        meaningFa: 'نیروی برشی در واحد طول خط میانی جداره: $q(s) = \\tau(s)\\,t = \\frac{V Q(s)}{I_x}$.',
        meaningEn: 'Shear force per unit wall arc length: $q(s) = \\tau\\,t = VQ(s)/I_x$.',
      },
      {
        symbol: 'e',
        nameFa: 'فاصله مرکز برش تا خط میانی جان',
        nameEn: 'Shear Center Offset',
        unit: '\\text{mm}',
        meaningFa: 'فاصله ای که خط عمل نیروی برشی باید از آن عبور کند تا لنگر پیچشی ایجادشده توسط شار برشی بال ها خنثی شود.',
        meaningEn: 'Offset from the web centerline where applied transverse shear balances the torque of flange shear flows.',
      },
      {
        symbol: 'F_f',
        nameFa: 'برآیند نیروی افقی شار برشی در هر بال',
        nameEn: 'Flange Shear Flow Resultant Force',
        unit: '\\text{N / kN}',
        meaningFa: 'انتگرال خطی $q(s)$ روی طول بال؛ برای ناودانی یک جفت کوپل افقی به بازوی $h$ تولید می کند.',
        meaningEn: 'Integrated shear flow along a flange ($\\int_0^b q\\,ds$), forming a couple $F_f \\cdot h$.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. چرا بارگذاری در مرکز سطح ناودانی باعث پیچش می شود؟',
        titleEn: '1. Why Loading Through the Centroid Twists a Channel Beam',
        bodyFa:
          'در مقطع دوگانه متقارن مثل تیرآهن $I$، شار برشی بال چپ و بال راست یکدیگر را خنثی می کنند و مرکز سطح با مرکز برش منطبق است. اما در ناودانی $C$ (یا نبشی و سپری)، هر دو بال یک سمت جان قرار دارند! با وجودی که بار عمودی $V$ رو به پایین است، شار برشی $q(s)$ در بال بالا به چپ و در بال پایین به راست می رود و یک **کوپل پیچشی خالص $T = F_f\\,h$** تولید می کند. برای حذف پیچش، باید نیروی $V$ را به اندازه $e$ پشت جان (در جهت مخالف بال ها!) اعمال کرد.',
        bodyEn:
          'In doubly symmetric I-beams, flange shear flows cancel by symmetry. In a C-channel, both flanges lie on one side of the web: downward shear $V$ induces inward flow along the top flange and outward flow along the bottom flange, creating an internal couple $F_f\\,h$. Applying $V$ at offset $e$ *behind* the web cancels this twist so $V\\,e = F_f\\,h$.',
        formula: 'F_f = \\int_0^b \\dfrac{V\\,(t\\,s)(h/2)}{I_x}\\,ds = \\dfrac{V\\,b^2 h\\,t}{4 I_x} \\;\\Longrightarrow\\; V\\,e = F_f\\,h \\;\\Longrightarrow\\; e = \\dfrac{b^2 h^2 t}{4 I_x}',
      },
      {
        titleFa: '۲. فرمول ساده شده مرکز برش و مقاطع باز دیگر',
        titleEn: '2. Simplified Channel Offset & Other Open Sections',
        bodyFa:
          'با جایگذاری تقریب جدارنازک ممان اینرسی ناودانی ($I_x \\approx \\frac{t h^3}{12} + 2 b t (\\frac{h}{2})^2 = \\frac{t h^2}{12}(h + 6b)$)، ضخامت یکنواخت $t$ و ارتفاع $h$ تا حدی ساده می شوند و عبارت مشهور $e = \\frac{3 b^2}{6 b + h}$ به دست می آید. در مقاطع نبشی L یا تیرهای سپری T که تنها دو شاخه متقاطع دارند، مرکز برش دقیقاً در **محل تقاطع خط میانی دو بال** قرار دارد!',
        bodyEn:
          'Substituting the thin-wall inertia $I_x = \\frac{th^2}{12}(h + 6b)$ cancels $t$ and leaves $e = \\frac{3b^2}{6b+h}$. Notably, for any section composed of two intersecting straight walls (L-angles, T-sections, cruciforms), all shear forces pass through the junction, so the shear center lies right at their intersection!',
      },
    ],
    solvingStepsFa: [
      'ممان اینرسی کل مقطع را حول محور خنثی عمود بر نیروی برشی ($I_x$) حساب کنید (با استفاده از خط میانی دیواره ها).',
      'معادله خطی شار برشی در بال را بنویسید ($q(s) = \\frac{V(h/2)t\\,s}{I_x}$) و نیروی برآیند $F_f = \\int_0^b q(s)\\,ds$ را به دست آورید.',
      'تعادل گشتاور نیروها را حول خط میانی جان (نقطه O) نوشته تا $V\\cdot e = F_f \\cdot h$ و سپس $e$ استخراج شود.',
    ],
    solvingStepsEn: [
      'Calculate $I_x$ about the bending axis using wall midline dimensions.',
      'Write flange shear flow $q(s) = V Q(s)/I_x$ and integrate along the flange to find resultant $F_f$.',
      'Take moments about the web-flange axis or web centerline: $V\\cdot e = F_f\\cdot h$ to solve for $e$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: محل مرکز برش در تیر ناودانی سردنورد جدارنازک',
      titleEn: 'Worked Example: Shear Center Location of a Thin-Walled Channel',
      problemFa:
        'یک ناودانی $C$ با پهنای بال خط میانی $b = 75\\text{ mm}$، ارتفاع جان بین خطوط میانی $h = 150\\text{ mm}$ و ضخامت یکنواخت $t = 5\\text{ mm}$ تحت برش عمودی $V = 25\\text{ kN}$ قرار دارد. ممان اینرسی $I_x$، نیروی بال $F_f$ و فاصله مرکز برش $e$ را بیابید.',
      problemEn:
        'A uniform thin-walled C-channel ($b = 75\\text{ mm}$, $h = 150\\text{ mm}$, $t = 5\\text{ mm}$) carries $V = 25\\text{ kN}$. Find $I_x$, flange force $F_f$, and shear center offset $e$.',
      steps: [
        {
          labelFa: '۱. ممان اینرسی حول محور افقی x',
          labelEn: '1. Horizontal centroidal moment of inertia I_x',
          latex: 'I_x = \\dfrac{t h^3}{12} + 2(b t)\\left(\\dfrac{h}{2}\\right)^2 = \\dfrac{5(150)^3}{12} + 2(75)(5)(75)^2 = 5.625\\times 10^6\\text{ mm}^4',
        },
        {
          labelFa: '۲. نیروی برآیند شار برشی در یک بال',
          labelEn: '2. Resultant flange shear force F_f',
          latex: 'F_f = \\dfrac{V\\,b^2 h\\,t}{4 I_x} = \\dfrac{(25\\times 10^3)(75)^2(150)(5)}{4(5.625\\times 10^6)} = 4687.5\\text{ N} = 4.69\\text{ kN}',
        },
        {
          labelFa: '۳. فاصله مرکز برش $e$ بیرون از جان',
          labelEn: '3. Shear center offset e behind the web',
          latex: 'e = \\dfrac{F_f\\,h}{V} = \\dfrac{4687.5 \\times 150}{25000} = 28.13\\text{ mm} \\;=\\; \\dfrac{3(75)^2}{6(75)+150} = 28.13\\text{ mm}',
        },
      ],
      conclusionFa:
        'برای جلوگیری از پیچش هم زمان، خط عمل بار عمودی باید $28.13\\text{ mm}$ در سمت بیرون جان ناودانی قرار گیرد (معمولاً با گیره نبشی اتصالی).',
      conclusionEn:
        'To achieve pure bending without twist, the vertical load line must act $28.13\\text{ mm}$ to the left of the web centerline.',
    },
    pitfallsFa: [
      'اعمال بار ناودانی دقیقاً روی مرکز سطح ($\\bar{x}$ داخل دهانه $C$) که بیشترین پیچش ناخواسته را تولید می کند.',
      'فراموش کردن این نکته که برای مقاطع باز مثل ناودانی، سختی پیچشی $J \\approx \\frac{1}{3}\\sum L_i t_i^3$ بسیار ناچیز است و کوچک ترین خروج از مرکز برش، زاویه پیچش بزرگی می دهد.',
    ],
    pitfallsEn: [
      'Applying transverse loads through the centroid of a C-channel—which lies inside the open gap, far from the shear center.',
      'Forgetting that open profiles have minuscule torsional rigidity $J \\propto t^3$, so even small eccentricities cause severe twisting.',
    ],
    applicationsFa: [
      'طراحی پرلین های ناودانی $C$ و $Z$ سقف سوله ها (اتصال به جان یا تکیه گاه برش)',
      'تیرک های بال هواپیما (Spar Webs) و ناودانی های شاسی کامیون',
    ],
    applicationsEn: [
      'Cold-formed C/Z roof purlins and steel building girts',
      'Aircraft wing spar channels and heavy-truck chassis rails',
    ],
  },

  fem_basics: {
    parameters: [
      {
        symbol: '[k]^{(e)}',
        nameFa: 'ماتریس سختی محلی المان',
        nameEn: 'Element Local Stiffness Matrix',
        unit: '\\text{N/m} \\;(\\text{kN/mm})',
        meaningFa: 'رابطه بین بردار جابجایی های گرهی المان و نیروهای گرهی: $k = EA/L$ برای میله محوری $1\\text{D}$.',
        meaningEn: 'Maps element nodal DOFs to nodal forces; axial stiffness constant is $k = EA/L$.',
      },
      {
        symbol: '[K]',
        nameFa: 'ماتریس سختی سراسری مونتاژشده',
        nameEn: 'Assembled Global Stiffness Matrix',
        unit: '\\text{N/m}',
        meaningFa: 'ماتریس متقارن و نواری که از جمع ماتریس های تمام المان ها در گره های مشترک تشکیل می شود؛ پیش از اعمال شرایط مرزی تکین ($\\det[K]=0$) است.',
        meaningEn: 'Symmetric banded matrix formed by direct stiffness assembly; singular ($\\det[K]=0$) prior to enforcing boundary conditions.',
      },
      {
        symbol: '\\{u\\}, \\{F\\}',
        nameFa: 'بردار جابجایی های گرهی و بردار بارها',
        nameEn: 'Global Displacement & Force Vectors',
        unit: '\\text{mm}, \\text{kN}',
        meaningFa: 'حل سیستم معادلات جبری $[K]\\{u\\}=\\{F\\}$ پس از حذف سطر و ستون تکیه گاه های مقید ($u_i = 0$).',
        meaningEn: 'Nodal DOFs and applied loads solved after partitioning constrained boundary DOFs.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. روش سختی مستقیم (Direct Stiffness Method)',
        titleEn: '1. The Direct Stiffness Assembly Principle',
        bodyFa:
          'در روش اجزای محدود، پیوستار پیچیده به $n$ المان ساده تقسیم می شود. در هر المان خرپایی خطی با دو گره، تابع شکل خطی فرض شده و معادلات تعادل $k(u_i - u_j) = f_i$ ماتریس $2\\times 2$ المان را می سازد. در گره های مشترک دو المان، هم جابجایی گرهی برابر است (سازگاری) و هم مجموع نیروهای داخلی المان ها باید برابر بار خارجی گره باشد (تعادل)؛ بنابراین درایه های متناظر در ماتریس سراسری $[K]$ مستقیماً با هم جمع می شوند.',
        bodyEn:
          'FEM subdivides a continuum into finite elements with piecewise polynomial displacement fields. Compatibility at shared nodes forces equal nodal DOFs, while nodal equilibrium sums element forces—meaning global $[K]$ is assembled simply by adding overlapping $k^{(e)}$ entries.',
        formula: '[k]^{(e)} = \\dfrac{E A}{L}\\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix} \\;\\xrightarrow{\\text{2 Elements}}\\;[K] = \\begin{bmatrix} k_1 & -k_1 & 0 \\\\ -k_1 & k_1+k_2 & -k_2 \\\\ 0 & -k_2 & k_2 \\end{bmatrix}',
      },
      {
        titleFa: '۲. اعمال شرایط مرزی و پس پردازش تنش و واکنش تکیه گاه',
        titleEn: '2. Boundary Conditions, Reactions & Element Stress Recovery',
        bodyFa:
          'ماتریس $[K]$ پیش از مقید کردن تکیه گاه ها تغییر شکل صلب (Rigid-Body Motion) را مجاز می داند و دترمینان آن صفر است! با اعمال شرط مرزی مثلاً $u_1 = 0$ (حذف سطر و ستون اول)، زیرماتریس کاهش یافته معکوس پذیر و مثبت معین می شود. پس از حل $u_2, u_3$، واکنش تکیه گاهی از سطر اول کل ماتریس ($R_1 = k_1 u_1 - k_1 u_2$) و تنش هر المان از رابطه $\\sigma^{(e)} = E^{(e)}\\frac{u_j - u_i}{L^{(e)}}$ به دست می آید.',
        bodyEn:
          'Before fixing supports, $[K]$ permits rigid-body motion and is singular. Constraining $u_1 = 0$ leaves a symmetric positive-definite reduced system $[K_{\\text{red}}]\\{u_{\\text{free}}\\} = \\{F_{\\text{free}}\\}$. Afterward, support reaction $R_1$ comes from the discarded row, and element axial stress is $\\sigma^{(e)} = E^{(e)}(u_j - u_i)/L^{(e)}$.',
      },
    ],
    solvingStepsFa: [
      'سازگار با گره ها شماره گذاری کرده و سختی تک تک المان ها ($k_i = E_i A_i / L_i$) را محاسبه کنید.',
      'ماتریس های محلی را در ماتریس سراسری $[K]$ مونتاژ کنید.',
      'سطر و ستون مربوط به درجات آزادی صفر (تکیه گاه ها) را خط زده و زیرسیستم کاهش یافته را برای جابجایی های مجهول حل کنید.',
      'برای یافتن تنش هر المان و واکنش تکیه گاه ها، جابجایی های یافته شده را به معادلات المان برگردانید.',
    ],
    solvingStepsEn: [
      'Number nodes and compute individual element axial stiffnesses $k_i = E_i A_i / L_i$.',
      'Assemble all element matrices into global $[K]$.',
      'Partition out constrained DOFs ($u=0$) and solve the reduced system $[K_{\\text{red}}]\\{u\\}=\\{F\\}$.',
      'Recover support reactions from constrained rows and axial stress via $\\sigma^{(e)} = E(u_j - u_i)/L$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: تحلیل اجزای محدود یک میله پله ای دوالمانه با گره بارگذاری‌شده میانی',
      titleEn: 'Worked Example: 2-Element Stepped Axial Bar FEM Analysis',
      problemFa:
        'میله ای در گره ۱ صلب گیردار ($u_1=0$) است. المان ۱ ($k_1 = 60\\text{ kN/mm}$) بین گره ۱ و ۲ و المان ۲ ($k_2 = 40\\text{ kN/mm}$) بین گره ۲ و ۳ قرار دارد. نیروی $F_2 = 50\\text{ kN}$ در گره ۲ و $F_3 = 100\\text{ kN}$ در گره ۳ وارد می شود. جابجایی گره ها و واکنش تکیه گاه ۱ را بیابید.',
      problemEn:
        'A bar fixed at node 1 ($u_1=0$) has element 1 ($k_1 = 60\\text{ kN/mm}$, nodes 1–2) and element 2 ($k_2 = 40\\text{ kN/mm}$, nodes 2–3), with $F_2 = 50\\text{ kN}$ and $F_3 = 100\\text{ kN}$. Find $u_2, u_3, R_1$.',
      steps: [
        {
          labelFa: '۱. ماتریس کاهش یافته پس از حذف گره مقید ۱ ($u_1=0$)',
          labelEn: '1. Reduced stiffness system after u_1 = 0',
          latex: '\\begin{bmatrix} 60+40 & -40 \\\\ -40 & 40 \\end{bmatrix}\\begin{bmatrix} u_2 \\\\ u_3 \\end{bmatrix} = \\begin{bmatrix} 50 \\\\ 100 \\end{bmatrix}',
        },
        {
          labelFa: '۲. حل معادلات جابجایی گره ای (جمع دو سطر)',
          labelEn: '2. Solve nodal displacements',
          latex: '60\\,u_2 = 150 \\;\\Longrightarrow\\; u_2 = 2.50\\text{ mm} \\;,\\qquad 40(u_3 - 2.50) = 100 \\;\\Longrightarrow\\; u_3 = 5.00\\text{ mm}',
        },
        {
          labelFa: '۳. بازیافت واکنش تکیه گاهی از سطر اول کل سیستم',
          labelEn: '3. Reaction recovery from row 1',
          latex: 'R_1 = k_1 u_1 - k_1 u_2 = 0 - 60(2.50) = -150\\text{ kN}',
        },
      ],
      conclusionFa:
        'جابجایی گره ها دقیقاً $u_2 = 2.50\\text{ mm}$ و $u_3 = 5.00\\text{ mm}$ است و واکنش تکیه گاهی $-150\\text{ kN}$ مجموع کل نیروهای خارجی را با دقت کامل متعادل می کند.',
      conclusionEn:
        'Displacements are $u_2 = 2.50\\text{ mm}$, $u_3 = 5.00\\text{ mm}$, and reaction $R_1 = -150\\text{ kN}$ satisfies global equilibrium exactly.',
    },
    pitfallsFa: [
      'تلاش برای معکوس کردن ماتریس کل $[K]$ بدون اعمال شرایط مرزی (ماتریس همیشه تکین است!).',
      'استفاده از واحدهای ناهماهنگ بین $E$ (گیگاپاسکال)، $A$ (میلی متر مربع) و $L$ (متر).',
    ],
    pitfallsEn: [
      'Attempting to invert the unassembled or unrestrained global $[K]$ before setting supports (always singular!).',
      'Mixing units between $E$ ($\\text{GPa}$), $A$ ($\\text{mm}^2$), and $L$ ($\\text{m}$).',
    ],
    applicationsFa: [
      'نرم افزارهای صنعتی ANSYS، Abaqus، Nastran و SolidWorks Simulation',
      'تحلیل خرپاهای فضایی، بدنه خودرو، قطعات ریخته گری پیچیده و شبیه سازی حرارتی-مکانیکی',
    ],
    applicationsEn: [
      'Commercial solvers: ANSYS, Abaqus, Nastran, SolidWorks Simulation',
      'Space trusses, crashworthy automotive bodies, and coupled thermomechanical components',
    ],
  },

  unsymmetrical_bending: {
    parameters: [
      {
        symbol: 'M_y, M_z',
        nameFa: 'مولفه های لنگر خمشی حول محورهای اصلی',
        nameEn: 'Principal-Axis Bending Moments',
        unit: '\\text{kN}\\cdot\\text{m}',
        meaningFa: 'تجزیه بردار لنگر کل $M$ روی محورهای اصلی اینرسی $(z, y)$ که در آن ها حاصل ضرب اینرسی $I_{yz} = 0$ است.',
        meaningEn: 'Components of resultant moment $M$ projected onto centroidal principal axes ($I_{yz}=0$).',
      },
      {
        symbol: '\\theta',
        nameFa: 'زاویه بردار لنگر نسبت به محور افقی z',
        nameEn: 'Moment Vector Angle $\\theta$',
        unit: '^\\circ',
        meaningFa: 'زاویه ای که بردار لنگر (یا صفحه عمود بر آن یعنی صفحه بار) با محور اصلی افقی می سازد.',
        meaningEn: 'Angle of the moment vector relative to principal axis $z$.',
      },
      {
        symbol: '\\beta',
        nameFa: 'زاویه انحراف محور خنثی (Neutral Axis)',
        nameEn: 'Neutral Axis Tilt Angle $\\beta$',
        unit: '^\\circ',
        meaningFa: 'زاویه محور تنش صفر ($\\sigma = 0$)؛ تنها وقتی $I_z = I_y$ یا بار منطبق بر محور اصلی باشد، $\\beta = \\theta$ است!',
        meaningEn: 'Orientation of the zero-stress line; coincides with $\\theta$ only if $I_z = I_y$ or $\\theta = 0, 90^\\circ$.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. چرا در خمش نامتقارن محور خنثی بر صفحه بارگذاری عمود نیست؟',
        titleEn: '1. Why the Neutral Axis Tilts Away from the Moment Vector',
        bodyFa:
          'در یک تیر مستطیلی متداول ($h > b$)، سختی خمشی حول محور افقی $I_z$ بسیار بزرگ تر از سختی حول محور عمودی $I_y$ است. وقتی یک لنگر مایل تحت زاویه $\\theta$ اعمال می شود، چون تیر در راستای ضعیف تر خیلی آسان تر خم می شود، برهم نهی دو خمش اصلی $\\sigma(y, z) = -\\frac{M_z y}{I_z} + \\frac{M_y z}{I_y}$ خط تنش صفر را به سمت محور ضعیف تر می چرخاند: $\\tan\\beta = \\left(\\frac{I_z}{I_y}\\right)\\tan\\theta$. بنابراین تیر نه در صفحه بار، بلکه مایل و کج تغییرمکان می دهد!',
        bodyEn:
          'In rectangular or channel sections where $I_z \\gg I_y$, an oblique moment tilts the beam far more easily about its weak axis. Superposing the two principal bending stresses and setting $\\sigma = 0$ produces $\\tan\\beta = (I_z/I_y)\\tan\\theta$, rotating the neutral axis substantially away from the moment vector.',
        formula: '\\sigma(y,z) = -\\dfrac{M_z\\,y}{I_z} + \\dfrac{M_y\\,z}{I_y} \\;,\\qquad \\tan\\beta = \\dfrac{I_z}{I_y}\\,\\tan\\theta',
      },
      {
        titleFa: '۲. حالت کلی مقاطع فاقد محور تقارن ($I_{yz} \\neq 0$ مثل نبشی L و Z)',
        titleEn: '2. General Asymmetric Sections with $I_{yz} \\neq 0$ (Angles & Z-Sections)',
        bodyFa:
          'در مقاطعی نظیر نبشی غیرمتساوی یا مقطع $Z$ که محورهای افقی و عمودی $(y, z)$ محورهای اصلی نیستند ($I_{yz} \\neq 0$)، دو راه حل دقیق وجود دارد: (الف) ابتدا با دایره مور اینرسی، زاویه محورهای اصلی $\\theta_p$ و $I_u, I_v$ را یافته و سپس لنگر را روی $(u,v)$ تجزیه کنیم؛ یا (ب) مستقیماً از فرمول کلی کوپلر-اینرسی با حضور $I_{yz}$ در مخرج استفاده کنیم.',
        bodyEn:
          'For asymmetric profiles like Z-beams or unequal angles where $I_{yz} \\neq 0$, either rotate coordinates to principal axes $(u,v)$ via Mohr\'s circle of inertia and decompose $M$ along $(u,v)$, or apply the full general flexure equation incorporating $I_{yz}$.',
      },
    ],
    solvingStepsFa: [
      'اطمینان یابید محورهای مرجع $(y, z)$ محورهای اصلی هستند ($I_{yz}=0$)؛ در غیر این صورت ابتدا زاویه اصلی $\\theta_p$ و $I_1, I_2$ را محاسبه کنید.',
      'لنگر خمشی کل $M$ را به دو مولفه اصلی $M_z = M\\cos\\theta$ و $M_y = M\\sin\\theta$ (مطابق قاعده دست راست) تجزیه کنید.',
      'زاویه محور خنثی را از $\\tan\\beta = (I_z/I_y)\\tan\\theta$ یافته و با خط کشیدن آن روی مقطع، دو گوشه دورترین نسبت به محور خنثی را برای ماکزیمم کشش و فشار شناسایی کنید.',
      'تنش بیشینه گوشه های بحرانی را از $\\sigma = \\pm \\frac{|M_z y|}{I_z} \\pm \\frac{|M_y z|}{I_y}$ محاسبه کنید.',
    ],
    solvingStepsEn: [
      'Ensure reference axes are principal ($I_{yz}=0$); otherwise rotate to principal axes first.',
      'Decompose total moment $M$ into principal components $M_z$ and $M_y$ by the right-hand rule.',
      'Find neutral axis angle $\\tan\\beta = (I_z/I_y)\\tan\\theta$ to locate the two farthest stressed corners.',
      'Evaluate peak tensile and compressive corner stresses via superposition.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: خمش دو محوره و انحراف محور خنثی تیر مستطیلی سقف',
      titleEn: 'Worked Example: Biaxial Bending & Neutral-Axis Tilt in Timber Purlin',
      problemFa:
        'تیر چوبی با مقطع مستطیل $b = 60\\text{ mm}$ و $h = 120\\text{ mm}$ روی سقف شیب دار طوری نصب شده که لنگر خمشی $M = 2.4\\text{ kN}\\cdot\\text{m}$ با محور قوی $z$ زاویه $\\theta = 30^\\circ$ می سازد ($M_z = M\\cos 30^\\circ, M_y = M\\sin 30^\\circ$). زاویه محور خنثی $\\beta$ و ماکزیمم تنش خمشی را بیابید.',
      problemEn:
        'A rectangular $60\\text{ mm} \\times 120\\text{ mm}$ beam carries $M = 2.4\\text{ kN}\\cdot\\text{m}$ tilted at $\\theta = 30^\\circ$ to the strong $z$-axis. Find neutral axis angle $\\beta$ and maximum bending stress.',
      steps: [
        {
          labelFa: '۱. ممان اینرسی دو محور اصلی مقطع',
          labelEn: '1. Principal moments of inertia',
          latex: 'I_z = \\dfrac{60(120)^3}{12} = 8.64\\times 10^6\\text{ mm}^4 \\;,\\qquad I_y = \\dfrac{120(60)^3}{12} = 2.16\\times 10^6\\text{ mm}^4 \\;\\left(\\dfrac{I_z}{I_y} = 4\\right)',
        },
        {
          labelFa: '۲. زاویه انحراف شدید محور خنثی $\\beta$',
          labelEn: '2. Steep tilt of neutral axis',
          latex: '\\tan\\beta = 4\\tan 30^\\circ = 2.309 \\;\\Longrightarrow\\; \\beta = 66.6^\\circ \\;(\\text{vs } \\theta = 30^\\circ!)',
        },
        {
          labelFa: '۳. بیشینه تنش در گوشه های بحرانی ($|y|=60, |z|=30\\text{ mm}$)',
          labelEn: '3. Peak corner stress evaluation',
          latex: '\\sigma_{\\max} = \\dfrac{(2.4\\cos 30^\\circ\\times 10^6)(60)}{8.64\\times 10^6} + \\dfrac{(2.4\\sin 30^\\circ\\times 10^6)(30)}{2.16\\times 10^6} = 14.43 + 16.67 = 31.10\\text{ MPa}',
        },
      ],
      conclusionFa:
        'با وجود زاویه ۳۰ درجه لنگر، محور خنثی تا $66.6^\\circ$ می چرخد و سهم کوچک تر لنگر حول محور ضعیف ($16.67\\text{ MPa}$) بیشتر از سهم محور قوی تنش تولید می کند!',
      conclusionEn:
        'Although the moment is tilted only $30^\\circ$, the neutral axis swings to $66.6^\\circ$ and weak-axis bending produces more stress ($16.67\\text{ MPa}$) than strong-axis bending!',
    },
    pitfallsFa: [
      'فرض غلط $\\beta = \\theta$! در پرلین های سقف شیب دار اگر این خطا رخ دهد، تنش واقعی تا ۳۰۰٪ بیشتر از پیش بینی خواهد شد.',
      'اشتباه در علامت جبری تارهای گوشه؛ به یاد داشته باشید روی یک جفت گوشه قطری مقادیر هم علامت بوده و با هم جمع می شوند.',
    ],
    pitfallsEn: [
      'Assuming the neutral axis stays aligned with the moment ($\\beta = \\theta$) on slender rectangular sections.',
      'Canceling signs at the wrong corner instead of finding the two opposite corners where both bending terms add.',
    ],
    applicationsFa: [
      'پرلین های سقف های شیب دار و تیرهای نما در ساختمان ها',
      'تیرهای نبشی و مقاطع Z بارگذارده شده تحت باد و وزن هم زمان',
    ],
    applicationsEn: [
      'Purlins on pitched gable roofs subjected to vertical gravity loads',
      'Biaxial bending of crane girders and structural angle trusses',
    ],
  },

  elastic_stability: {
    parameters: [
      {
        symbol: 'e',
        nameFa: 'برون محوری اولیه اعمال بار',
        nameEn: 'Load Eccentricity',
        unit: '\\text{mm}',
        meaningFa: 'فاصله خط اثر نیروی فشاری $P$ تا محور مرکزی مقطع که حتی از صفر هم شروع شود لنگر اولیه $M_0 = P\\,e$ می سازد.',
        meaningEn: 'Offset between compressive load line of action and centroidal axis, producing primary moment $P\\,e$.',
      },
      {
        symbol: 'e c / r^2',
        nameFa: 'نسبت برون محوری بی بعد',
        nameEn: 'Eccentricity Ratio',
        unit: 'بدون بعد',
        meaningFa: 'معیار اهمیت خمش اولیه نسبت به تنش محوری میانگین $P/A$ در معادله غیرخطی سکانت.',
        meaningEn: 'Dimensionless ratio measuring bending magnification relative to axial $P/A$.',
      },
      {
        symbol: '\\delta_{\\max}',
        nameFa: 'خیز غیرخطی میانی (اثر مرتبه دوم $P\\text{–}\\delta$)',
        nameEn: 'Second-Order Midspan Lateral Deflection',
        unit: '\\text{mm}',
        meaningFa: 'با رشد $P$ نزدیک به $P_{\\text{cr}}$، خیز میانی به صورت غیرخطی و نمایی بر حسب $\\sec(\\dots)$ افزایش می یابد.',
        meaningEn: 'Amplifies non-linearly as $P \\to P_{\\text{cr}}$ according to $\\delta_{\\max} = e[\\sec(\\frac{L_e}{2}\\sqrt{P/EI}) - 1]$.',
      },
    ],
    lessonSections: [
      {
        titleFa: '۱. چرا هیچ ستون واقعی دقیقاً با فرمول ایده آل اویلر کمانش نمی کند؟',
        titleEn: '1. Why Real Columns Deviate from Ideal Euler Bifurcation',
        bodyFa:
          'در دنیای واقعی، نه محور ستون کاملاً مستقیم است و نه اتصال تیر-به-ستون دقیقاً هم محور بار وارد می کند؛ همواره برون محوری اجتناب ناپذیر $e$ وجود دارد. این برون محوری یک لنگر خمشی اولیه $P\\,e$ ایجاد می کند که خیز $v(x)$ می سازد، و خود این خیز بازوی لنگر را به $e + v(x)$ افزایش می دهد (اثر غیرخطی مرتبه دوم $P\\text{–}\\delta$). برخلاف تئوری ساده برهم نهی خطی ($\\sigma = \\frac{P}{A} + \\frac{P e c}{I}$)، رابطه سکانت افزایش غیرخطی خیز و تنش را تا آستانه تسلیم مدل سازی می کند.',
        bodyEn:
          'Real columns always possess unintended load eccentricity $e$ or initial bow. Bending produces deflection $v(x)$, which further increases internal bending moment to $P(e+v(x))$ (second-order $P\\text{–}\\delta$ feedback). Linear superposition ($P/A + Pec/I$) underpredicts stress near $P_{\\text{cr}}$; the Secant Formula captures the true asymptotic escalation toward yielding.',
        formula: '\\sigma_{\\max} = \\dfrac{P}{A}\\left[1 + \\dfrac{e\\,c}{r^2}\\sec\\left(\\dfrac{L_e}{2r}\\sqrt{\\dfrac{P}{E A}}\\right)\\right] \\le \\sigma_Y',
      },
      {
        titleFa: '۲. رفتار مجانبی فرمول سکانت و روش تکرار عددی برای طراحی',
        titleEn: '2. Asymptotic Limit & Iterative Load Sizing',
        bodyFa:
          'در آرگومان تابع سکانت، دقت کنید زاویه درون $\\sec(\\dots)$ حتماً **بر حسب رادیان** محاسبه شود! وقتی بار $P$ به بار اویلر $P_{\\text{cr}}$ نزدیک شود، آرگومان به $\\frac{\\pi}{2}$ میل می کند و $\\sec(\\pi/2) \\to \\infty$ می شود. چون $P$ هم بیرون کروشه و هم زیر رادیکال داخل سکانت ظاهر شده است، یافتن بار بحرانی تسلیم $P_y$ نیازمند آزمون و خطای سریع یا حل عددی (مثل اسلایدر همین صفحه!) است.',
        bodyEn:
          'Ensure the argument of $\\sec(\\dots)$ is strictly in **radians**! As $P \\to P_{\\text{cr}}$, $\\frac{L_e}{2r}\\sqrt{P/EA} \\to \\frac{\\pi}{2}$ and $\\sec \\to \\infty$. Because $P$ appears both outside and inside the nonlinear $\\sec$, finding allowable $P$ for a fixed $\\sigma_Y$ requires graphical lookup or numerical iteration.',
      },
    ],
    solvingStepsFa: [
      'طول مؤثر $L_e = KL$، مساحت $A$، فاصله دورترین تار $c$ و شعاع ژیراسیون در صفحه خمش $r = \\sqrt{I/A}$ را محاسبه کنید.',
      'تنش میانگین $\\sigma_{\\text{avg}} = P / A$ و زاویه $\\phi = \\frac{L_e}{2r}\\sqrt{\\sigma_{\\text{avg}}/E}$ را **بر حسب رادیان** بیابید (کنترل کنید $\\phi < \\pi/2$).',
      'تنش بیشینه سکانت $\\sigma_{\\max} = \\sigma_{\\text{avg}}[1 + (ec/r^2)/\\cos\\phi]$ را محاسبه کرده و بررسی کنید آیا از $\\sigma_Y$ فراتر رفته است یا خیر.',
    ],
    solvingStepsEn: [
      'Compute $L_e = KL$, area $A$, outer fiber distance $c$, and buckling-plane $r = \\sqrt{I/A}$.',
      'Evaluate $\\sigma_{\\text{avg}} = P/A$ and angle $\\phi = (L_e / 2r)\\sqrt{\\sigma_{\\text{avg}}/E}$ strictly in **radians** (ensure $\\phi < \\pi/2$).',
      'Compute $\\sigma_{\\max} = \\sigma_{\\text{avg}}[1 + (ec/r^2)/\\cos\\phi]$ and verify $\\sigma_{\\max} \\le \\sigma_Y$.',
    ],
    workedExample: {
      titleFa: 'مثال حل شده: کنترل ستون تحت بار فشاری برون محور با فرمول سکانت',
      titleEn: 'Worked Example: Eccentric Column Peak Stress via Secant Formula',
      problemFa:
        'یک ستون دوسر مفصل ($L_e = 4.0\\text{ m}$) از فولاد ($E = 200\\text{ GPa}, \\sigma_Y = 250\\text{ MPa}$) دارای مشخصات $A = 4000\\text{ mm}^2$، $I = 10\\times 10^6\\text{ mm}^4$ ($r = 50\\text{ mm}$) و $c = 80\\text{ mm}$ است. تحت بار $P = 320\\text{ kN}$ با برون محوری $e = 25\\text{ mm}$، تنش بیشینه فرمول سکانت را بیابید.',
      problemEn:
        'A pinned column ($L_e = 4.0\\text{ m}$, $E = 200\\text{ GPa}$, $\\sigma_Y = 250\\text{ MPa}$) has $A = 4000\\text{ mm}^2$, $r = 50\\text{ mm}$, $c = 80\\text{ mm}$. For $P = 320\\text{ kN}$ at eccentricity $e = 25\\text{ mm}$, compute peak compressive stress.',
      steps: [
        {
          labelFa: '۱. تنش میانگین و نسبت برون محوری بی بعد',
          labelEn: '1. Average stress and eccentricity ratio',
          latex: '\\sigma_{\\text{avg}} = \\dfrac{320\\times 10^3}{4000} = 80\\text{ MPa} \\;,\\qquad \\dfrac{e\\,c}{r^2} = \\dfrac{25 \\times 80}{50^2} = 0.80',
        },
        {
          labelFa: '۲. زاویه درون سکانت (رادیان!)',
          labelEn: '2. Secant angle in radians',
          latex: '\\phi = \\dfrac{4000}{2(50)}\\sqrt{\\dfrac{80}{200\\times 10^3}} = 40 \\times 0.02 = 0.80\\text{ rad} \\;\\Longrightarrow\\; \\sec(0.80\\text{ rad}) = \\dfrac{1}{\\cos(0.80)} = 1.4353',
        },
        {
          labelFa: '۳. بیشینه تنش فشاری غیرخطی',
          labelEn: '3. Nonlinear peak stress',
          latex: '\\sigma_{\\max} = 80\\left[1 + 0.80(1.4353)\\right] = 171.9\\text{ MPa} < \\sigma_Y = 250\\text{ MPa}',
        },
      ],
      conclusionFa:
        'فرمول خطی ساده مقدار $80(1+0.80) = 144\\text{ MPa}$ را می داد، اما بزرگ نمایی $P\\text{–}\\delta$ مرتبه دوم تنش واقعی را ۱۹٪ بالاتر برده و به $171.9\\text{ MPa}$ رسانده است (هنوز زیر حد تسلیم ایمن است).',
      conclusionEn:
        'First-order linear superposition would predict $144\\text{ MPa}$, underestimating true $P\\text{–}\\delta$ stress ($171.9\\text{ MPa}$) by 19%.',
    },
    pitfallsFa: [
      'قرار دادن ماشین حساب در مد درجه (DEG) به جای رادیان (RAD) هنگام محاسبه $\\sec(\\phi)$ — متداول ترین خطای امتحانی در کل فصل کمانش!',
      'فراموش کردن اینکه اصل برهم نهی خطی ($P_{\\text{allow}}$) برای فرمول سکانت برقرار نیست و ضریب اطمینان باید روی بار نهایی $P$ اعمال شود ($P_{\\text{design}} = P_{\\text{failure}}/FS$) و نه صرفاً تقسیم $\\sigma_Y$!',
    ],
    pitfallsEn: [
      'Evaluating $\\sec(\\phi)$ with a calculator in Degrees instead of Radians—the #1 exam mistake in column stability!',
      'Dividing $\\sigma_Y$ by $FS$ linearly: because $\\sigma_{\\max}$ is nonlinear in $P$, factor of safety must scale load $P_{\\text{fail}} = FS \\cdot P_{\\text{service}}$.',
    ],
    applicationsFa: [
      'ستون های کناری قاب ها و پایه های پل که تیرها با اتصال گونیایی برون محور روی آن ها نشسته اند',
      'تدوین منحنی های تجربی-نظری ستون های فولادی در آئین نامه های AISC و Eurocode 3',
    ],
    applicationsEn: [
      'Exterior building columns and bridge piers carrying bracketed eccentric girders',
      'Theoretical calibration basis for AISC and Eurocode structural column curves',
    ],
  },
  ...ADVANCED_TOPICS_EXTRA_GUIDES,
};
