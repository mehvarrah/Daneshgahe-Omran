import type { StandardUniversityLesson } from '../../university_lessons_types';

export const FAC02_DETERMINATE_BEAMS_LESSONS: Record<string, StandardUniversityLesson> = {
  f2_det_beams_nvm: {
    subtopicId: 'f2_det_beams_nvm',
    facultyId: 'fac02',
    code: 'SA-210',
    titleFa: 'تیرهای معین، تیر گربر، نمودارهای N-V-M و شکل تغییرشکل‌یافته',
    titleEn: 'Determinate Beams, Gerber Compound Beams, N-V-M Diagrams & Elastic Deflected Shapes',
    prerequisitesFa: [
      'مبانی تکیه‌گاه‌ها، مسیر انتقال بار و قرارداد علامت استاندارد (SA-101)',
      'محاسبه واکنش‌های تکیه‌گاهی در تعادل صفحه‌ای و مشتق/انتگرال چندجمله‌ای‌ها (SA-102)',
      'تشخیص درجه نامعینی $D_s = 0$ و شرط $M=0$ در مفصل داخلی (SA-201)',
    ],
    prerequisitesEn: [
      'Support idealizations, load paths, and internal sign conventions (SA-101)',
      'Planar reaction equilibrium and polynomial calculus (SA-102)',
      'Static determinacy $D_s = 0$ and internal hinge release $M=0$ (SA-201)',
    ],
    learningObjectivesFa: [
      'محاسبه واکنش‌های تکیه‌گاهی و نیروی داخلی در تیرهای ساده، طره و تیرهای مرکب (گربر) با مفصل داخلی',
      'استخراج معادلات و رسم دقیق نمودارهای نیروی محوری ($N$)، برش ($V$) و لنگر خمشی ($M$) با استفاده از روابط دیفرانسیلی و سطح زیر نمودار',
      'تشخیص نقاط پرش در نمودار برش (زیر بار متمرکز) و پرش در نمودار لنگر (زیر کوپل خارجی $M_0$)',
      'رسم شکل تغییرشکل‌یافته کیفی (Elastic Curve) و تعیین نقاط عطف ($M=0$) سازگار با قیدهای تکیه‌گاهی',
      'انجام کنترل مستقل صحت پاسخ با معادله لنگر حول تکیه‌گاه دوم و بررسی صفر بودن لنگر در مفاصل و انتهاهای آزاد',
    ],
    learningObjectivesEn: [
      'Compute support reactions and hinge shear in simple, cantilever, and determinate compound (Gerber) beams',
      'Construct exact axial ($N$), shear ($V$), and bending moment ($M$) diagrams via ODE slopes and curve areas',
      'Identify discontinuities in $V(x)$ under point loads and in $M(x)$ under external couples $M_0$',
      'Sketch qualitatively accurate deflected shapes honoring inflection points ($M=0$) and boundary slopes',
      'Independently verify results via second-pivot moment equilibrium and boundary conditions',
    ],
    introductionFa:
      'وقتی تیر سقف یا عرشه یک پل تحت بار خودرو یا تیغه قرار می‌گیرد، فقط دانستن واکنش تکیه‌گاه‌ها کافی نیست؛ مهندس باید بداند در کدام سانتی‌متر از طول تیر بیشترین خطر گسیختگی برشی ($V_{\\max}$) یا شکست خمشی ($M_{\\max}$) رخ می‌دهد و کدام تار تیر (بالا یا پایین) کشیده می‌شود. نمودارهای $N\\text{-}V\\text{-}M$ نقش «اشعه ایکس مهندسی» را دارند که توزیع تمام نیروهای داخلی را در سرتاسر دهانه آشکار می‌سازند و مستقیماً مبنای انتخاب مقطع فولادی یا چیدمان میلگرد بتنی قرار می‌گیرند.',
    introductionEn:
      'Knowing support reactions alone never tells an engineer where a beam might fail in shear or bending. Axial, Shear, and Bending Moment ($N\\text{-}V\\text{-}M$) diagrams act as structural X-rays exposing peak internal demands, critical sections, tension faces (top vs. bottom fiber), and elastic curvature reversals along the entire span.',
    conceptualExplanationFa: [
      '۱) از برش مقطع تا نمودارهای سرتاسری ($N, V, M$): اگر تیر را در مختصات دلخواه $x$ برش بزنیم و قطعه سمت چپ را به‌عنوان جسم آزاد نگه داریم، برای حفظ تعادل در وجه برش‌خورده سه نیروی داخلی ظاهر می‌شوند: نیروی محوری $N(x)$ (کشش $+$)، نیروی برشی $V(x)$ (ساعتگردچرخان قطعه چپ $+$) و لنگر خمشی $M(x)$ (کشش در تار پایینی / خمش لبخندی $+$). به‌جای نوشتن ده‌ها برش تکراری، با تحلیل تعادل یک المان بسیار کوچک $dx$ به روابط انتگرالی طلایی می‌رسیم.',
      '۲) روابط دیفرانسیلی و انتگرالی و پرش‌های موضعی: شیب نمودار برش برابر منفی بار گسترده رو به پایین است ($dV/dx = -w(x)$) و شیب نمودار لنگر دقیقاً برابر مقدار برش است ($dM/dx = V(x)$). بنابراین تغییر برش بین دو نقطه برابر منفی مساحت نمودار بار، و تغییر لنگر برابر مساحت زیر نمودار برش است. نکته حیاتی: یک بار متمرکز رو به پایین $P$ در $x=a$ باعث پرش ناگهانی $\\Delta V = -P$ به پایین می‌شود (نمودار $M$ در آنجا پیوسته ولی دارای شکست زاویه است)، در حالی که یک کوپل ساعتگرد خارجی $M_0$ باعث پرش مستقیم $\\Delta M = +M_0$ رو به بالا در قرارداد لنگر لبخندی می‌شود!',
      '۳) تیرهای مرکب (گربر) و پیوند لنگر با تغییرشکل: در تیرهای چنددهانه دارای مفصل داخلی ($D_s = 0$)، ابتدا سازه را از محل مفصل $C$ به دو بخش «بخش معلق (Suspended Span)» و «بخش تکیه‌گاه اصلی (Anchor Span)» جدا می‌کنیم؛ شرط $M_C = 0$ واکنش سر معلق و نیروی برشی مفصل $V_C$ را می‌سازد، سپس $V_C$ با جهت معکوس روی بخش اصلی اثر می‌کند. سرانجام با توجه به رابطه $EI\\,y\'\'(x) = M(x)$، هر جا $M > 0$ باشد انحنای تیر رو به بالا (لبخندی / کشش زیر) و هر جا $M < 0$ باشد انحنای تیر رو به پایین (اخطاری / کشش رو) است و در نقطه تغییر علامت لنگر ($M=0$)، «نقطه عطف (Inflection Point)» در شکل تغییرشکل‌یافته شکل می‌گیرد.',
    ],
    conceptualExplanationEn: [
      '1) Section Cut Intuition to Continuous Diagrams: Cutting a beam at coordinate $x$ exposes three internal stress resultants on the left free body: axial $N(x)$ (tension $+$), shear $V(x)$ (downward on right face of left segment $+$), and moment $M(x)$ (sagging / bottom-fiber tension $+$).',
      '2) Differential & Integral Rules Plus Jump Conditions: Integrating equilibrium over infinitesimal slice $dx$ yields $dV/dx = -w(x)$ and $dM/dx = V(x)$. Thus $\\Delta M = \\int V\\,dx$. Downward point load $P$ produces a shear drop $\\Delta V = -P$ (a kink in $M$), whereas a clockwise external couple $M_0$ at $x=a$ produces an upward jump $\\Delta M = +M_0$ in sagging moment.',
      '3) Compound (Gerber) Beams & Elastic Deflected Shape: Splitting a compound beam at each internal hinge ($M_C = 0$) isolates a statically determinate suspended segment whose hinge shear $V_C$ reverses onto the anchor cantilever/span. Because curvature satisfies $y\'\' = M/EI$, regions with $+M$ bend concave upward (bottom tension), $-M$ bend concave downward (top tension), and sign crossings $M=0$ mark inflection points in the elastic curve.',
    ],
    definitions: [
      {
        termFa: 'نیروی برشی مثبت ($+V$)',
        termEn: 'Positive Beam Shear ($+V$)',
        defFa: 'برشی که روی وجه راست قطعهٔ سمت چپ برش رو به پایین و روی وجه چپ قطعهٔ سمت راست رو به بالا باشد؛ این زوج نیرو المان را ساعتگرد می‌چرخاند و با قرارداد $dV/dx=-w$ و لنگر لبخندی مثبت سازگار است.',
        defEn: 'Internal shear acting downward on the right face of a left-hand cut segment (clockwise rotation tendency).',
      },
      {
        termFa: 'لنگر خمشی مثبت / منفی ($+M / -M$)',
        termEn: 'Sagging ($+M$) vs. Hogging ($-M$) Moment',
        defFa: 'لنگر مثبت ($+M$) تار پایینی تیر را به کشش می‌اندازد (شکل $U$)؛ لنگر منفی ($-M$) تار بالایی را به کشش می‌اندازد (شکل $\\cap$، رایج روی تکیه‌گاه طره).',
        defEn: 'Positive (sagging) moment creates bottom-fiber tension; negative (hogging) moment creates top-fiber tension.',
      },
      {
        termFa: 'تیر مرکب / گربر (Gerber Beam)',
        termEn: 'Compound / Gerber Beam',
        defFa: 'تیر چنددهانه‌ای که با قراردادن $c = D_s$ مفصل داخلی به چند قطعه معین متصل شده و در برابر نشست تکیه‌گاه تنش اضافی نمی‌گیرد.',
        defEn: 'Multi-span beam made statically determinate by inserting internal hinges ($M=0$), eliminating settlement-induced stresses.',
      },
      {
        termFa: 'نقطه عطف خمشی (Inflection Point)',
        termEn: 'Inflection Point ($M=0$)',
        defFa: 'نقطه‌ای روی خط تغییرشکل‌یافته تیر که تقعر منحنی تغییر جهت می‌دهد ($y\'\'=0$) و لنگر خمشی در آن صفر می‌شود.',
        defEn: 'Location along the elastic curve where curvature changes sign ($y\'\'=M/EI=0$).',
      },
    ],
    formulas: [
      {
        nameFa: 'معادلات دیفرانسیل تعادل تیر',
        nameEn: 'Beam Equilibrium Differential Equations',
        latex: '\\frac{dV}{dx} = -w(x), \\qquad \\frac{dM}{dx} = V(x)',
        symbolsFa: '$w(x)$: بار گسترده رو به پایین ($\\text{kN/m}$)، $V(x)$: برش ($\\text{kN}$)، $M(x)$: لنگر خمشی ($\\text{kN}\\cdot\\text{m}$).',
        symbolsEn: '$w(x)$: downward distributed load ($\\text{kN/m}$), $V(x)$: shear ($\\text{kN}$), $M(x)$: bending moment ($\\text{kN}\\cdot\\text{m}$).',
      },
      {
        nameFa: 'روابط انتگرالی و پرش‌های نقطه‌ای',
        nameEn: 'Integral Area Relations & Point Jumps',
        latex: '\\Delta V = -\\int_{x_1}^{x_2} w(x)\\,dx - P_{\\downarrow}, \\qquad \\Delta M = \\int_{x_1}^{x_2} V(x)\\,dx + M_{0,\\text{CW}}',
        symbolsFa: '$P_{\\downarrow}$: بار متمرکز رو به پایین ($\\text{kN}$)، $M_{0,\\text{CW}}$: کوپل متمرکز ساعتگرد خارجی ($\\text{kN}\\cdot\\text{m}$).',
        symbolsEn: '$P_{\\downarrow}$: downward point load, $M_{0,\\text{CW}}$: external clockwise couple at section.',
      },
      {
        nameFa: 'رابطه لنگر و انحنای خط کشسان اویلر–برنولی',
        nameEn: 'Euler–Bernoulli Moment–Curvature ODE',
        latex: 'EI\\frac{d^2y}{dx^2} = M(x), \\qquad \\theta(x) = \\frac{dy}{dx}',
        symbolsFa: '$EI$: سختی خمشی ($\\text{kN}\\cdot\\text{m}^2$)، $y(x)$: خیز رو به بالا مثبت ($\\text{m}$ یا $\\text{mm}$)، $\\theta(x)$: شیب ($\\text{rad}$).',
        symbolsEn: '$EI$: flexural rigidity ($\\text{kN}\\cdot\\text{m}^2$), $y(x)$: upward deflection, $\\theta(x)$: beam slope.',
      },
    ],
    units: [
      { quantityFa: 'نیروی برشی ($V$)', quantityEn: 'Shear Force ($V$)', siUnit: 'kN', noteFa: 'در مقطع تیر با برش متوسط $\\tau_{\\text{avg}} = V/A_w$ کنترل می‌شود', noteEn: 'Design web shear stress driver' },
      { quantityFa: 'لنگر خمشی ($M$)', quantityEn: 'Bending Moment ($M$)', siUnit: 'kN·m', noteFa: 'تنش خمشی $\\sigma = My/I$ در طراحی فولاد/بتن', noteEn: 'Governs flexural stress $\\sigma = My/I$' },
      { quantityFa: 'خیز ($y$) و سختی ($EI$)', quantityEn: 'Deflection ($y$) & Rigidity ($EI$)', siUnit: 'mm / kN·m²', noteFa: 'تبدیل متر به میلی‌متر: ضرب در ۱۰۰۰', noteEn: '$1\\;\\text{m} = 1000\\;\\text{mm}$' },
    ],
    workedExample: {
      titleFa: 'حل کامل تیر ساده با بار گسترده و بار متمرکز میانی + کنترل تعادل و خیز',
      titleEn: 'Complete Simple Beam N-V-M & Peak Deflection Benchmark',
      givenFa: 'یک تیر ساده AB به دهانه $L = 8.0\\;\\text{m}$ و سختی $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$ تحت بار گسترده یکنواخت $w = 6.0\\;\\text{kN/m}$ و بار متمرکز وسط دهانه $P = 40.0\\;\\text{kN}$ در $x = 4.0\\;\\text{m}$ است.',
      givenEn: 'Simply supported beam AB ($L = 8.0\\;\\text{m}$, $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$) carries UDL $w = 6.0\\;\\text{kN/m}$ and midspan point load $P = 40.0\\;\\text{kN}$ at $x = 4.0\\;\\text{m}$.',
      steps: [
        {
          fa: 'گام ۱: واکنش‌های تکیه‌گاهی از تعادل کل و تقارن',
          en: 'Step 1: Support reactions by planar equilibrium & symmetry',
          latex: 'W_{\\text{tot}} = 6(8) + 40 = 88.0\\;\\text{kN} \\implies R_{Ay} = R_{By} = 44.0\\;\\text{kN},\\quad R_{Ax} = 0',
        },
        {
          fa: 'گام ۲: مقادیر کلیدی نمودار برش $V(x)$ از چپ به راست',
          en: 'Step 2: Key ordinates of Shear Force Diagram $V(x)$',
          latex: 'V(0^+) = +44.0,\\quad V(4^-) = 44 - 6(4) = +20.0,\\quad V(4^+) = 20 - 40 = -20.0,\\quad V(8^-) = -44.0\\;\\text{kN}',
        },
        {
          fa: 'گام ۳: مساحت زیر نمودار برش برای لنگر وسط دهانه $M_{\\max}$',
          en: 'Step 3: Bending moment via area under SFD trapezoid ($x=0 \\to 4$)',
          latex: 'M(4) = M(0) + \\frac{44 + 20}{2}\\times 4 = 0 + 128.0\\;\\text{kN}\\cdot\\text{m} = \\frac{wL^2}{8} + \\frac{PL}{4}',
        },
        {
          fa: 'گام ۴: کنترل خیز حداکثر وسط دهانه ($x=4\\;\\text{m}$) و علامت انحنا',
          en: 'Step 4: Midspan deflection benchmark & concave-up check',
          latex: '|y_{\\max}| = \\frac{5wL^4}{384EI} + \\frac{PL^3}{48EI} = \\frac{5(6)(8)^4}{384(12000)} + \\frac{40(8)^3}{48(12000)} = 0.02667 + 0.03556 = 0.0622\\;\\text{m} = 62.2\\;\\text{mm}',
        },
      ],
      answerFa: 'پاسخ نهایی: $R_{Ay}=R_{By}=44.0\\;\\text{kN}$، بیشینه برش $|V|_{\\max}=44.0\\;\\text{kN}$، بیشینه لنگر مثبت $M_{\\max}=+128.0\\;\\text{kN}\\cdot\\text{m}$ و خیز وسط دهانه $62.2\\;\\text{mm}$ رو به پایین است. همین اعداد را دقیقاً در آزمایشگاه بالای صفحه بررسی کنید!',
      answerEn: 'Answer: $R_{Ay}=R_{By}=44.0\\;\\text{kN}$, $|V|_{\\max}=44.0\\;\\text{kN}$, $M_{\\max}=+128.0\\;\\text{kN}\\cdot\\text{m}$, and midspan downward deflection is $62.2\\;\\text{mm}$.',
    },
    diagramType: 'struct_det_beam_nvm',
    diagramCaptionFa: 'هم‌ترازی ستونی بارگذاری، برش $V(x)$، لنگر خمشی $M(x)$ (کشش تار پایین $+$) و شکل تغییرشکل‌یافته $y(x)$ همراه با زاویه دوران $\\theta_A$.',
    diagramCaptionEn: 'Vertically aligned loading, SFD $V(x)$, BMD $M(x)$ (bottom tension $+$), and elastic curve $y(x)$ with end slope $\\theta_A$.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'آزمایشگاه خمش تیر تحت بار نقطه‌ای و سنجش تغییرشکل',
        titleEn: 'Laboratory Flexural Beam Test Rig Showing Load & Elastic Curvature',
        captionFa: 'مشاهده فیزیکی خمش لبخندی ($+M$) و تراز خیز وسط دهانه در مقایسه با محور بدون بار اولیه.',
        captionEn: 'Physical view of sagging curvature ($+M$) and midspan deflection under point load.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'رسم نمودار لنگر در سمت اشتباه یا قاطی کردن پرش کوپل خارجی: یک کوپل ساعتگرد در $x=a$ باعث پرش $+M_0$ (افزایش لنگر مثبت لبخندی) می‌شود، نه پرش در نمودار برش!',
      'فراموش کردن انتقال علامت برش مفصل ($V_C$) هنگام عبور از بخش معلق به بخش اصلی در تیرهای گربر.',
      'رسم منحنی تغییرشکل‌یافته با شیب صفر در تکیه‌گاه مفصلی/غلتکی (در مفصل و غلتک انتهایی $\\theta \\neq 0$ است و فقط در تکیه‌گاه گیردار $\\theta = 0$ می‌شود).',
    ],
    commonMistakesEn: [
      'Shifting the shear diagram at an external couple $M_0$ (couples jump $M(x)$ only, while leaving $V(x)$ continuous).',
      'Forgetting to reverse the hinge shear $V_C$ when transferring from suspended span to anchor span in Gerber beams.',
      'Drawing zero slope at pin/roller supports (only fixed supports enforce $\\theta = 0$; pins rotate freely).',
    ],
    practicalNotesFa: [
      'مقاطعی که در آن‌ها نمودار برش خط صفر را قطع می‌کند ($V=0$) یا پرش از علامت مثبت به منفی دارد، نامزدهای قطعی بیشینه لنگر خمشی ($M_{\\max}$) هستند.',
      'در تیرهای طویل بتنی یا فولادی، معمولاً کنترل خیز بهره‌برداری ($L/240$ یا $L/360$) بر ابعاد تیر حاکم می‌شود نه فقط مقاومت خمشی.',
    ],
    practicalNotesEn: [
      'Every zero-crossing or sign-reversal jump in $V(x)$ pinpoints a local extremum in bending moment $M(x)$.',
      'Serviceability deflection limits ($L/240$–$L/360$) frequently govern long-span beam depths alongside bending strength.',
    ],
    exercises: [
      {
        id: 'ex_sa210_1',
        questionFa: 'در یک تیر ساده به دهانه $L = 6\\;\\text{m}$ بدون هیچ بار عرضی ($P=0, w=0$)، یک کوپل ساعتگرد خالص $M_0 = 36\\;\\text{kN}\\cdot\\text{m}$ در وسط دهانه ($x=3\\;\\text{m}$) وارد می‌شود. واکنش‌ها و مقادیر لنگر بلافاصله قبل و بعد از $x=3\\;\\text{m}$ چند است؟',
        questionEn: 'A $6\\;\\text{m}$ simple beam has only a CW external couple $M_0 = 36\\;\\text{kN}\\cdot\\text{m}$ at midspan ($x=3\\;\\text{m}$). Find reactions and $M(3^-), M(3^+)$.',
        solutionFa: 'از $\\sum M_A = 0$: $R_{By}(6) - 36 = 0 \\implies R_{By} = +6.0\\;\\text{kN}$ ($\\uparrow$) و $R_{Ay} = -6.0\\;\\text{kN}$ ($\\downarrow$). برش سرتاسری ثابت $V(x) = -6.0\\;\\text{kN}$ است؛ پس $M(3^-) = -6(3) = -18.0\\;\\text{kN}\\cdot\\text{m}$ و پس از پرش $+36$: $M(3^+) = +18.0\\;\\text{kN}\\cdot\\text{m}$ که تا $x=6$ به صفر می‌رسد.',
        solutionEn: '$R_{By}=+6.0\\;\\text{kN}$ up, $R_{Ay}=-6.0\\;\\text{kN}$ down; constant $V=-6.0\\;\\text{kN}$, so $M(3^-)=-18.0$ jumps by $+36$ to $M(3^+)=+18.0\\;\\text{kN}\\cdot\\text{m}$.',
        solutionLatex: 'R_{By}=+6,\\; R_{Ay}=-6\\;\\text{kN} \\implies M(3^-)=-18\\;\\text{to}\\;M(3^+)=+18\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'ex_sa210_2',
        questionFa: 'چرا در تیر گربر AB با مفصل میانی $C$ در $x=5\\;\\text{m}$، لنگر در $C$ همیشه صفر است حتی اگر بار شدید روی دهانه معلق $CB$ قرار بگیرد؟',
        questionEn: 'Why does bending moment at hinge $C$ remain zero in a Gerber beam regardless of load magnitude on suspended span $CB$?',
        solutionFa: 'مفصل داخلی ایده‌آل بدون اصطکاک هیچ مقاومتی در برابر دوران نسبی دو قطعه ندارد؛ بنابراین با وجود انتقال برش $V_C \\neq 0$، لنگر خمشی در مرکز مفصل همیشه $M_C = 0$ است.',
        solutionEn: 'A frictionless internal hinge cannot transmit rotational couple across the pin, forcing $M_C = 0$ while still transferring vertical shear $V_C$.',
      },
    ],
    summaryFa:
      'رسم دقیق نمودارهای $N\\text{-}V\\text{-}M$ بر پایه زنجیره $dV/dx=-w$ و $dM/dx=V$، تشخیص پرش بارهای نقطه‌ای و کوپل‌ها، جداسازی مفاصل داخلی گربر و ترسیم خط تغییرشکل‌یافته هم‌خوان با نقاط عطف، پایه تحلیل تمام سازه‌های خطی است.',
    summaryEn:
      'Combining $dV/dx=-w$, $dM/dx=V$, point/couple jumps, Gerber hinge isolation, and moment-curvature inflection checks guarantees exact $N\\text{-}V\\text{-}M$ diagrams and elastic curves.',
    references: [
      'Hibbeler, R. C. Structural Analysis, Chapter 4 (Internal Loadings Developed in Structural Members).',
      'Kassimali, A. Structural Analysis, Chapter 5 (Shear and Bending Moment Diagrams for Beams and Frames).',
      'Beer, Johnston, DeWolf & Mazurek, Mechanics of Materials (Shear & Moment Relations).',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: '2026-11-28',
      standardDisclaimerFa:
        'این درسنامه آموزشی بر پایه تئوری تیر منشوری اویلر–برنولی در محدوده خطی–کشسان و تغییرشکل‌های کوچک است و جایگزین کنترل ضوابط طراحی فولاد/بتن نیست.',
      standardDisclaimerEn:
        'Educational content based on linear elastic Euler–Bernoulli beam theory; code member sizing requires formal design verification.',
      interactiveSandboxType: 'determinate_beams_trusses',
      interactiveSandboxDefaultTab: 'beam_nvm',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sa210_area',
          conceptFa: 'مساحت ذوزنقه و سهمی برای انتگرال‌گیری گرافیکی نمودار برش',
          conceptEn: 'Trapezoidal & Parabolic Areas Under Diagrams',
          quickCheckFa: 'اگر برش از $+44\\;\\text{kN}$ به $+20\\;\\text{kN}$ به‌صورت خطی در طول $4\\;\\text{m}$ کاهش یابد، تغییر لنگر خمشی چند است؟',
          quickCheckEn: 'If shear decreases linearly from $+44$ to $+20\\;\\text{kN}$ over $4\\;\\text{m}$, what is $\\Delta M$?',
          remedialTitleFa: 'مرور سریع: روش مساحت در نمودار برش و لنگر',
          remedialTitleEn: 'Quick Refresher: Area Method for BMD',
          remedialBodyFa:
            'مساحت ذوزنقه زیر نمودار برش برابر میانگین دو قاعده ضرب در طول است: $\\Delta M = \\frac{V_1 + V_2}{2}\\times \\Delta x = \\frac{44 + 20}{2}\\times 4 = +128\\;\\text{kN}\\cdot\\text{m}$.',
          remedialBodyEn:
            'Area of the shear trapezoid equals average shear times length: $\\Delta M = \\frac{44+20}{2}(4) = +128\\;\\text{kN}\\cdot\\text{m}$.',
          remedialLatex: '\\Delta M = \\frac{V_1 + V_2}{2}\\,\\Delta x',
        },
        {
          id: 'pre_sa210_curvature',
          conceptFa: 'ارتباط علامت لنگر خمشی با انحنای تیر (کشش بالا یا پایین)',
          conceptEn: 'Sign of Moment vs. Beam Curvature',
          quickCheckFa: 'در یک تیر طره با بار رو به پایین در نوک آزاد، تار کششی بالاست یا پایین؟',
          quickCheckEn: 'In a downward-loaded cantilever beam, is the top or bottom fiber in tension?',
          remedialTitleFa: 'مرور سریع: کشش تار بالا در طره (لنگر منفی)',
          remedialTitleEn: 'Quick Refresher: Hogging Curvature in Cantilevers',
          remedialBodyFa:
            'تیر طره رو به پایین خم می‌شود و پشت آن بالا قوز برمی‌دارد؛ پس تار بالایی کشیده و تار پایینی فشرده می‌شود ($M < 0$). در بتن آرمه میلگرد اصلی طره دقیقاً در بالا گذاشته می‌شود!',
          remedialBodyEn:
            'A cantilever hogs downward, stretching the top fiber ($-M$) and compressing the bottom fiber.',
          remedialLatex: 'M(x) < 0 \\iff \\text{Top Tension (Concave Down)}',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'از تعادل قائم المان $dx$ داریم $V - w\\,dx - (V + dV) = 0 \\Rightarrow dV/dx = -w$ و از تعادل لنگر حول لبه راست $(M + dM) - M - V\\,dx + (w\\,dx)(dx/2) = 0$ با حذف مرتبه دوم $(dx)^2$ نتیجه می‌شود $dM/dx = V$.',
          derivationEn:
            'Vertical equilibrium on slice $dx$ yields $dV/dx=-w$; moment equilibrium discarding $(dx)^2$ terms gives $dM/dx=V$.',
          assumptionsFa: ['تغییرشکل‌های کوچک، بار عرضی قائم بدون کوپل گسترده'],
          assumptionsEn: ['Small deflections, transverse loads without distributed couples'],
          limitationsFa: ['در نقاط دارای بار متمرکز $P$ یا کوپل $M_0$، مشتق پیوسته برقرار نیست و باید پرش مرزی اعمال شود'],
          limitationsEn: ['Not differentiable across point loads $P$ or couples $M_0$; apply jump conditions'],
          standardBasis: 'Euler–Bernoulli Beam Statics',
        },
        {
          formulaIndex: 2,
          derivationFa:
            'در خمش خالص کرنش طولی $\\varepsilon = -y_{\\text{fib}}/\\rho$ و تنش $\\sigma = E\\varepsilon$ با انتگرال $M = \\int (-\\sigma y_{\\text{fib}})\\,dA = EI/\\rho \\approx EI\\,y\'\'$ رابطه انحنا–لنگر را می‌دهد.',
          derivationEn:
            'Combining plane-sections kinematics $\\varepsilon = -y/\\rho$ with Hooke law integrates over cross-section to $M = EI\\,y\'\'$.',
          assumptionsFa: ['مقاطع صاف پس از خمش صاف و عمود بر محور می‌مانند (صرف‌نظر از تغییرشکل برشی)'],
          assumptionsEn: ['Plane sections remain plane (shear deformation neglected)'],
          limitationsFa: ['در تیرهای بسیار کوتاه/عمیق ($L/h < 4$) نظریه تیموشنکو برای برش لازم است'],
          limitationsEn: ['Deep beams ($L/h < 4$) require Timoshenko shear flexibility'],
          standardBasis: 'Linear Elastic Euler–Bernoulli Beam Theory',
        },
      ],
      physicalInterpretationFa:
        'نمودار $M(x)$ عملاً نقشه «تنش و میلگردگذاری» است: هرجا $M$ بزرگ‌ترین مقدار مثبت را دارد، تار زیرین بیشترین کشش را تجربه می‌کند و بیشترین مساحت مقطع یا میلگرد زیرین نیاز است؛ هرجا $M$ منفی است (مثل روی پایه طره)، کشش به تار بالا منتقل می‌شود. هم‌زمان سطح زیر نمودار $M/EI$ مساحت تغییر زاویه دوران تیر و گشتاور اول آن تغییرمکان است.',
      physicalInterpretationEn:
        'The BMD directly maps flexural tension demand: positive peaks govern bottom tensile reinforcement while negative peaks over supports govern top steel, and $M/EI$ area governs rotations and deflections.',
      methodComparisonFa:
        'روش معادلات برشی (قطعه به قطعه) برای محاسبه خیز تحلیلی $y(x)$ و یافتن ریشه دقیق $x$ ضروری است، اما برای رسم سریع $V$ و $M$ در امتحانات و کنترل مدل‌های نرم‌افزاری، روش گرافیکی مشتق–انتگرال (شیب و مساحت) بسیار سریع‌تر و کم‌خطاتر است.',
      methodComparisonEn:
        'Piecewise algebraic equations $V(x), M(x)$ excel for analytical integration of $y(x)$, whereas graphical slope/area rules construct critical SFD/BMD ordinates several times faster with immediate arithmetic cross-checks.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تیر ساده تحت بار گسترده یکنواخت و بار متمرکز وسط',
          levelEn: 'Example 1 (Basic): Simple Beam with UDL + Midspan Load',
          standardBasisFa: 'مبنای استاتیک و روابط مساحت SFD/BMD',
          standardBasisEn: 'Planar beam equilibrium & SFD area method',
          titleFa: 'استخراج $V_{\\max}$، $M_{\\max}$ و کنترل تقارن در تیر ساده $8\\;\\text{m}$',
          titleEn: 'Peak Shear, Moment & Deflection of $8\\;\\text{m}$ Simple Span',
          givenFa: 'تیر ساده AB به طول $L = 8\\;\\text{m}$ تحت $w = 6\\;\\text{kN/m}$ و $P = 40\\;\\text{kN}$ در وسط دهانه ($x=4\\;\\text{m}$) با $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$.',
          givenEn: 'Simple beam AB ($L = 8\\;\\text{m}$, $EI = 12000\\;\\text{kN}\\cdot\\text{m}^2$) with $w = 6\\;\\text{kN/m}$ and midspan $P = 40\\;\\text{kN}$.',
          assumptionsFa: ['تکیه‌گاه مفصل و غلتک ایده‌آل', 'مقطع منشوری در کل طول'],
          assumptionsEn: ['Ideal pin-roller supports', 'Constant $EI$'],
          steps: [
            {
              fa: 'گام ۱: واکنش‌های متقارن',
              en: 'Step 1: Symmetric reactions',
              latex: 'R_{Ay} = R_{By} = \\frac{6(8)+40}{2} = 44.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: مقادیر برش و مساحت ذوزنقه برای بیشینه لنگر',
              en: 'Step 2: Shear ordinates and area integration to midspan',
              latex: 'V(0^+)=+44,\\; V(4^-)=+20 \\implies M(4) = \\frac{44+20}{2}\\times 4 = +128.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'جواب: $|V|_{\\max}=44.0\\;\\text{kN}$، $M_{\\max}=+128.0\\;\\text{kN}\\cdot\\text{m}$ (کشش پایین) و کنترل پایان دهانه $M(8) = 128 - 128 = 0$ برقرار است.',
          answerEn: 'Answer: $|V|_{\\max}=44.0\\;\\text{kN}$, $M_{\\max}=+128.0\\;\\text{kN}\\cdot\\text{m}$, and end closure $M(8)=0$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): تیر طره با بار گسترده، بار نوک و کوپل متمرکز میانی',
          levelEn: 'Example 2 (Intermediate): Cantilever with UDL, Tip Load & Midspan Couple',
          standardBasisFa: 'پرش نمودار لنگر در اثر کوپل خارجی $M_0$',
          standardBasisEn: 'Bending moment discontinuity across external couple $M_0$',
          titleFa: 'تحلیل دقیق پرش کوپل در تیر طره $4\\;\\text{m}$',
          titleEn: 'Couple-Jump Verification on $4\\;\\text{m}$ Cantilever',
          givenFa: 'تیر طره AB به طول $L=4\\;\\text{m}$ در A گیردار است؛ بار گسترده $w=5\\;\\text{kN/m}$، بار انتهایی $P=10\\;\\text{kN}$ در $x=4\\;\\text{m}$ و کوپل ساعتگرد $M_0 = 24\\;\\text{kN}\\cdot\\text{m}$ در $x=2\\;\\text{m}$ اثر می‌کنند.',
          givenEn: 'Cantilever AB ($L=4\\;\\text{m}$, fixed at A) carries $w=5\\;\\text{kN/m}$, tip load $P=10\\;\\text{kN}$ at $x=4\\;\\text{m}$, and CW couple $M_0=24\\;\\text{kN}\\cdot\\text{m}$ at $x=2\\;\\text{m}$.',
          assumptionsFa: ['تکیه‌گاه A کاملاً گیردار ($y=0, \\theta=0$)', 'کوپل $M_0$ ساعتگرد مثبت در فرمول پرش $+M_0$'],
          assumptionsEn: ['Fully fixed at A', 'CW couple produces $+M_0$ sagging step'],
          steps: [
            {
              fa: 'گام ۱: واکنش‌ها و لنگر ریشه گیردار A',
              en: 'Step 1: Fixed-end reactions at A',
              latex: 'R_{Ay} = 5(4)+10 = 30.0\\;\\text{kN},\\quad M_A = 5(4)(2)+10(4)+24 = +104.0\\;\\text{kN}\\cdot\\text{m}\\;(\\text{CCW})',
            },
            {
              fa: 'گام ۲: برش و لنگر درست قبل و بعد از کوپل $x=2\\;\\text{m}$',
              en: 'Step 2: Bending moment immediately before & after $x=2\\;\\text{m}$',
              latex: 'M(0^+)=-104,\\quad M(2^-)=-104 + 30(2) - \\frac{5(2)^2}{2} = -54.0,\\quad M(2^+) = -54 + 24 = -30.0\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              fa: 'گام ۳: کنترل مستقل از انتهای آزاد راست ($x=4 \\to 2^+$)',
              en: 'Step 3: Independent check from free right end ($x=2 \\to 4$)',
              latex: 'M_{\\text{right}}(2^+) = -\\left(\\frac{5(2)^2}{2} + 10(2)\\right) = -(10 + 20) = -30.0\\;\\text{kN}\\cdot\\text{m}\\;(\\text{Exact Check!})',
            },
          ],
          answerFa: 'پاسخ نهایی: $M(0)=-104.0\\;\\text{kN}\\cdot\\text{m}$ و در $x=2\\;\\text{m}$ پرش ۲۴ واحدی از $-54.0$ به $-30.0\\;\\text{kN}\\cdot\\text{m}$ رخ می‌دهد که کنترل سمت راست آن را ۱۰۰٪ تایید کرد.',
          answerEn: 'Answer: $M(0)=-104.0\\;\\text{kN}\\cdot\\text{m}$ with $+24$ jump from $-54.0$ to $-30.0\\;\\text{kN}\\cdot\\text{m}$ at $x=2\\;\\text{m}$, verified from the free tip.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته): تیر مرکب گربر ۲ دهانه با مفصل داخلی میانی',
          levelEn: 'Example 3 (Advanced): 2-Span Compound Gerber Beam with Internal Hinge',
          standardBasisFa: 'جداسازی قطعه معلق در مفصل $M_C = 0$ و کنترل انحنای شکل تغییرشکل‌یافته',
          standardBasisEn: 'Gerber hinge separation ($M_C=0$) & inflection curve check',
          titleFa: 'تحلیل تیر مرکب گربر $10\\;\\text{m}$ (گیردار در A، مفصل در C، غلتک در B)',
          titleEn: 'Compound Gerber Beam ($L=10\\;\\text{m}$, Fixed A, Hinge C at $5\\;\\text{m}$, Roller B)',
          givenFa: 'تیر ACB به طول کل $L = 10\\;\\text{m}$ در A گیردار، در $C(x=5\\;\\text{m})$ دارای مفصل داخلی و در $B(x=10\\;\\text{m})$ روی غلتک است. بار یکنواخت $w = 8\\;\\text{kN/m}$ روی کل طول و بار $P = 30\\;\\text{kN}$ در $x = 7.5\\;\\text{m}$ وارد می‌شود.',
          givenEn: 'Compound beam ACB ($L=10\\;\\text{m}$) is fixed at A, hinged internally at $C(5\\;\\text{m})$, and roller-supported at $B(10\\;\\text{m})$, carrying full UDL $w=8\\;\\text{kN/m}$ plus $P=30\\;\\text{kN}$ at $x=7.5\\;\\text{m}$.',
          assumptionsFa: ['تیر پایدار و معین ($r=4, c=1 \\Rightarrow D_s=0$)', 'مفصل C برش را منتقل ولی لنگر را صفر می‌کند'],
          assumptionsEn: ['Determinate ($r=4,c=1\\Rightarrow D_s=0$)', 'Hinge C transfers shear $V_C$ with $M_C=0$'],
          steps: [
            {
              fa: 'گام ۱: جداسازی دهانه معلق CB ($5\\;\\text{m}$) و لنگرگیری حول مفصل C',
              en: 'Step 1: Isolate suspended span CB ($5\\;\\text{m}$) and take moments about C',
              latex: '\\sum M_C^{\\text{right}}=0 \\implies R_{By}(5) - (8\\times 5)(2.5) - 30(2.5) = 0 \\implies R_{By} = 35.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: یافتن نیروی برشی مفصل $V_C$ و انتقال معکوس به سر طره AC',
              en: 'Step 2: Solve hinge shear $V_C$ and apply downward onto anchor AC',
              latex: 'V_C = 8(5) + 30 - 35.0 = 35.0\\;\\text{kN} \\implies R_{Ay} = 8(5)+35 = 75.0\\;\\text{kN},\\quad M_A = 8(5)(2.5)+35(5) = 275.0\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              fa: 'گام ۳: کنترل لنگر وسط دهانه CB ($x=7.5\\;\\text{m}$) و لنگر مفصل C',
              en: 'Step 3: Compute sagging peak in CB and verify hinge closure $M_C = 0$',
              latex: 'M(5) = -275 + 75(5) - 4(25) = 0,\\qquad M_{\\max,CB} = 35(2.5) - \\frac{8(2.5)^2}{2} = +62.5\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_{Ay}=75.0\\;\\text{kN}$، $M_A=275.0\\;\\text{kN}\\cdot\\text{m}$ (منفی/کشش بالا در کل قطعه AC)، $R_{By}=35.0\\;\\text{kN}$ و بیشینه لنگر دهانه معلق $+62.5\\;\\text{kN}\\cdot\\text{m}$ است. تراز کل: $75+35 = 110\\;\\text{kN}$.',
          answerEn: 'Answer: $R_{Ay}=75.0\\;\\text{kN}$, $M_A=275.0\\;\\text{kN}\\cdot\\text{m}$ hogging at root, $R_{By}=35.0\\;\\text{kN}$, $M_{\\max,CB}=+62.5\\;\\text{kN}\\cdot\\text{m}$ ($75+35=110\\;\\text{kN}$ total load verified).',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sa210_gerber',
          titleFa: 'پل‌های شاه‌تیر گربر روی پایه‌های مستعد نشست',
          titleEn: 'Gerber Box-Girder Bridges on Differential-Settlement Piers',
          contextFa: 'طراحی مفهومی پل‌های بتنی/فولادی چنددهانه',
          contextEn: 'Multi-Span Bridge Articulation Concept',
          isHypothetical: false,
          standardBasis: 'مفهوم سازه‌های مرکب معین در مهندسی پل',
          problemFa:
            'در دهانه‌های رودخانه‌ای با خاک آبرفتی نرم، نشست یکی از پایه‌ها در یک پل پیوسته نامعین باعث ایجاد لنگرهای ترک‌خوردگی شدید روی تکیه‌گاه می‌شود.',
          problemEn:
            'Over soft alluvial riverbeds, pier settlement in a continuous indeterminate bridge induces severe cracking moments.',
          solutionSummaryFa:
            'قراردادن مفاصل گربر (معمولاً نزدیک نقاط عطف تقریبی $0.2L$ از پایه) سازه را به تیر مرکب معین ($D_s=0$) تبدیل می‌کند؛ در نتیجه پایه‌ها بدون ایجاد لنگر ثانویه نشست می‌کنند، گرچه کنترل برش و آب‌بندی در مفصل باید دقیق اجرا شود.',
          solutionSummaryEn:
            'Placing Gerber hinges near approximate inflection zones ($\\approx 0.2L$ from piers) converts the bridge to determinate articulation ($D_s=0$), shedding settlement stresses while concentrating shear detailing at hinge seats.',
          lessonsLearnedFa: [
            'طراح همیشه باید بین «مزایای بازتوزیع لنگر نامعین» و «آسیب‌ناپذیری در برابر نشست در سیستم گربر معین» موازنه مهندسی برقرار کند.',
          ],
          lessonsLearnedEn: [
            'Engineers balance indeterminate moment redistribution against Gerber settlement immunity and hinge seat maintenance.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sa210_sfd_bmd',
          level: 'basic',
          titleFa: 'تمرین تعاملی گام‌به‌گام ۱: رسم نمودار برش و لنگر یک تیر ساده نامتقارن',
          titleEn: 'Guided Practice 1: Step-by-Step SFD & BMD of Asymmetric Simple Beam',
          contextFa:
            'تیر ساده AB به طول $L = 6.0\\;\\text{m}$ دارای بار گسترده یکنواخت $w = 4.0\\;\\text{kN/m}$ در کل دهانه و یک بار متمرکز $P = 30.0\\;\\text{kN}$ در فاصله $a = 2.0\\;\\text{m}$ از تکیه‌گاه چپ A است.',
          contextEn:
            'Simple beam AB ($L = 6.0\\;\\text{m}$) carries full UDL $w = 4.0\\;\\text{kN/m}$ plus downward load $P = 30.0\\;\\text{kN}$ at $a = 2.0\\;\\text{m}$ from left pin A.',
          steps: [
            {
              id: 'iw_sa210_s1',
              promptFa: 'گام ۱: مقدار واکنش تکیه‌گاه چپ $R_{Ay}$ (بر حسب $\\text{kN}$) چقدر است؟',
              promptEn: 'Step 1: Compute left support reaction $R_{Ay}$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 32,
              tolerance: 0.3,
              hintFa: 'سهم بار متمرکز در A برابر $P(L-a)/L = 30(4/6) = 20\\;\\text{kN}$ و سهم بار گسترده $wL/2 = 12\\;\\text{kN}$ است.',
              hintEn: 'Share of $P$ at A is $30(4/6)=20\\;\\text{kN}$ plus symmetric UDL half $12\\;\\text{kN}$.',
              simplerExampleFa: 'برای بار وسط، نصف می‌شد؛ چون بار به A نزدیک‌تر است، سهم A دو-سوم از ۳۰ یعنی ۲۰ می‌شود.',
              simplerExampleEn: 'Closer loads shift larger reaction to A: $P(4/6)=20$.',
              deeperNoteFa: 'کل بار $4(6)+30 = 54\\;\\text{kN}$ است پس $R_{By} = 54 - 32 = 22.0\\;\\text{kN}$.',
              deeperNoteEn: 'Total load is $54\\;\\text{kN}$, leaving $R_{By}=22.0\\;\\text{kN}$.',
              remedialNoteFa: '$\\sum M_B = 0 \\implies R_{Ay}(6) - 30(4) - 24(3) = 0$.',
              remedialNoteEn: '$\\sum M_B = 0 \\implies 6R_{Ay} = 120 + 72$.',
              misconceptions: [
                {
                  matchValue: 27,
                  feedbackFa: 'شما کل بار ۵۴ را نصف کرده‌اید! چون بار $P$ در $x=2$ و نامتقارن است، تکیه‌گاه چپ سهم بیشتری می‌گیرد.',
                  feedbackEn: 'You split $54$ equally, ignoring asymmetry ($a = 2\\;\\text{m}$ vs $L = 6\\;\\text{m}$).',
                },
                {
                  matchValue: 22,
                  feedbackFa: 'مقدار $22$ واکنش تکیه‌گاه راست $R_{By}$ است؛ بازوی بار $P$ تا تکیه‌گاه $B$ برابر $4\\;\\text{m}$ است.',
                  feedbackEn: '$22\\;\\text{kN}$ is $R_{By}$, not $R_{Ay}$.',
                },
              ],
              solutionFa: '$R_{Ay} = \\frac{30(4) + 24(3)}{6} = 32.0\\;\\text{kN}$.',
              solutionEn: '$R_{Ay} = (120 + 72)/6 = 32.0\\;\\text{kN}$.',
              solutionLatex: 'R_{Ay} = 32.0\\;\\text{kN},\\qquad R_{By} = 22.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa210_s2',
              promptFa: 'گام ۲: مقدار برش درست پیش از بار متمرکز یعنی $V(2^-)$ بر حسب $\\text{kN}$ چقدر است؟',
              promptEn: 'Step 2: Compute shear just before point load $P$, i.e. $V(2^-)$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 24,
              tolerance: 0.3,
              hintFa: 'در $x=0^+$ برش با $+R_{Ay}=+32$ شروع می‌شود و با شیب $-w = -4\\;\\text{kN/m}$ تا $x=2$ افت می‌کند.',
              hintEn: 'Start at $V(0^+)=+32$ and subtract UDL over $2\\;\\text{m}$: $32 - 4(2)$.',
              simplerExampleFa: 'کم کردن بار گسترده ۲ متری از واکنش ابتدایی: $32 - 8$.',
              simplerExampleEn: 'Subtract $w \\times 2\\;\\text{m}$ from $R_{Ay}$.',
              deeperNoteFa: 'سپس درست پس از $x=2^+$ برش یکباره به اندازه $P=30$ افت می‌کند: $24 - 30 = -6.0\\;\\text{kN}$! چون علامت برش در $x=2$ عوض شد، حداکثر لنگر دقیقاً همین‌جا رخ می‌دهد.',
              deeperNoteEn: 'Right after $x=2^+$, shear drops by $30$ to $-6.0\\;\\text{kN}$, pinpointing $M_{\\max}$ right at $x=2$.',
              remedialNoteFa: '$V(2^-) = R_{Ay} - w(2)$.',
              remedialNoteEn: '$V(2^-) = R_{Ay} - w(2)$.',
              misconceptions: [
                {
                  matchValue: -6,
                  feedbackFa: 'مقدار $-6$ برشِ «بعد از بار» $V(2^+)$ است؛ قبل از اعمال پرش $P$ برش هنوز مثبت و برابر $24$ است.',
                  feedbackEn: '$-6$ is $V(2^+)$ right AFTER subtracting $P$; $V(2^-)$ is before the drop.',
                },
              ],
              solutionFa: '$V(2^-) = 32.0 - 4.0(2.0) = +24.0\\;\\text{kN}$.',
              solutionEn: '$V(2^-) = 32.0 - 8.0 = +24.0\\;\\text{kN}$.',
              solutionLatex: 'V(2^-) = 32 - 4(2) = +24.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa210_s3',
              promptFa: 'گام ۳: بیشینه لنگر خمشی تیر ($M(2)$) بر حسب $\\text{kN}\\cdot\\text{m}$ چقدر است؟',
              promptEn: 'Step 3: Compute maximum bending moment $M(2)$ in $\\text{kN}\\cdot\\text{m}$.',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 56,
              tolerance: 0.5,
              hintFa: 'مساحت ذوزنقه برش بین $x=0$ تا $x=2$ برابر $\\frac{32 + 24}{2}\\times 2$ است.',
              hintEn: 'Integrate SFD trapezoid from $0$ to $2$: $\\frac{32 + 24}{2}\\times 2$.',
              simplerExampleFa: 'میانگین ارتفاع برش ($28\\;\\text{kN}$) ضرب در عرض $2\\;\\text{m}$.',
              simplerExampleEn: 'Average shear ($28$) times $2\\;\\text{m}$.',
              deeperNoteFa: 'کنترل مساحت سمت راست ($x=2\\to 6$): برش از $-6$ به $-22$ می‌رسد؛ مساحت منفی $\\frac{-6-22}{2}\\times 4 = -56.0$ است و لنگر در $B$ دقیقاً به $56 - 56 = 0$ می‌بندد!',
              deeperNoteEn: 'Right-hand area check: $\\frac{-6+(-22)}{2}\\times 4 = -56.0 \\implies M(6) = 56 - 56 = 0$.',
              remedialNoteFa: '$M(2) = \\frac{V(0^+) + V(2^-)}{2}\\times 2$.',
              remedialNoteEn: '$M(2) = \\text{Area}_{0\\to 2}(V)$.',
              misconceptions: [
                {
                  matchValue: 64,
                  feedbackFa: 'احتمالاً مساحت مثلث فرض شده یا $32 \\times 2$ را مستقیم ضرب کرده‌اید؛ به‌خاطر وجود $w$ نمودار برش ذوزنقه‌ای است نه مستطیل.',
                  feedbackEn: 'Remember the UDL slopes the shear diagram downward from $32$ to $24$; use trapezoid area.',
                },
              ],
              solutionFa: '$M_{\\max} = M(2) = \\frac{32 + 24}{2}\\times 2 = +56.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$M_{\\max} = \\frac{32+24}{2}\\times 2 = +56.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: 'M_{\\max} = \\frac{32 + 24}{2}(2) = +56.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
        {
          id: 'iw_sa210_gerber',
          level: 'advanced',
          titleFa: 'تمرین تعاملی ۲: تحلیل بخش معلق و تکیه‌گاهی در تیر گربر',
          titleEn: 'Guided Practice 2: Gerber Compound Beam Hinge Equilibrium',
          contextFa:
            'در تیر گربر A-C-B با گیردار در A ($x=0$)، مفصل داخلی C ($x=4\\;\\text{m}$) و غلتک در B ($x=10\\;\\text{m}$)، دهانه معلق CB به طول $6\\;\\text{m}$ فقط یک بار متمرکز $P = 30\\;\\text{kN}$ در فاصله $2\\;\\text{m}$ از مفصل C دارد (از وزن تیر صرف‌نظر کنید).',
          contextEn:
            'Compound Gerber beam A-C-B has fixed A ($0$), hinge C ($4\\;\\text{m}$), and roller B ($10\\;\\text{m}$). Suspended span CB ($6\\;\\text{m}$) carries a single $P = 30\\;\\text{kN}$ point load $2\\;\\text{m}$ right of hinge C.',
          steps: [
            {
              id: 'iw_sa210_g1',
              promptFa: 'گام ۱: واکنش غلتک $R_{By}$ (بر حسب $\\text{kN}$) از تعادل دهانه معلق CB چند است؟',
              promptEn: 'Step 1: Solve roller reaction $R_{By}$ in $\\text{kN}$ from suspended span CB.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 10,
              tolerance: 0.2,
              hintFa: 'قطعه CB طول $6\\;\\text{m}$ دارد و $P=30$ در فاصله $2\\;\\text{m}$ از مفصل C است: $\\sum M_C = R_{By}(6) - 30(2) = 0$.',
              hintEn: 'Take moments about hinge C on right span CB ($6\\;\\text{m}$): $6 R_{By} = 30(2)$.',
              simplerExampleFa: 'مثل یک تیر ساده ۶ متری بین C و B عمل می‌کند.',
              simplerExampleEn: 'Suspended span CB acts like a $6\\;\\text{m}$ simple beam.',
              deeperNoteFa: 'نیروی برشی مفصل $V_C = 30 - 10 = 20\\;\\text{kN}$ است که به سر طره AC رو به پایین وارد می‌شود.',
              deeperNoteEn: 'Hinge shear $V_C = 20\\;\\text{kN}$ pushes downward on cantilever tip C.',
              remedialNoteFa: '$M_C = 0$ روی قطعه CB به طول $6\\;\\text{m}$.',
              remedialNoteEn: '$M_C = 0$ on $6\\;\\text{m}$ span CB.',
              misconceptions: [
                {
                  matchValue: 6,
                  feedbackFa: 'کل دهانه ۱۰ متر را در مخرج گذاشته‌اید! چون مفصل C قطعه معلق را جدا کرده، دهانه موثر قطعه CB فقط ۶ متر است.',
                  feedbackEn: 'You divided by total length $10\\;\\text{m}$ instead of suspended span $CB = 6\\;\\text{m}$!',
                },
              ],
              solutionFa: '$R_{By} = \\frac{30\\times 2}{6} = 10.0\\;\\text{kN}$.',
              solutionEn: '$R_{By} = 60/6 = 10.0\\;\\text{kN}$.',
              solutionLatex: 'R_{By} = \\frac{30(2)}{6} = 10.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa210_g2',
              promptFa: 'گام ۲: اندازه لنگر گیرداری در تکیه‌گاه A ($|M_A|$ بر حسب $\\text{kN}\\cdot\\text{m}$) چقدر است؟',
              promptEn: 'Step 2: Find magnitude of fixed-end moment $|M_A|$ at support A in $\\text{kN}\\cdot\\text{m}$.',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 80,
              tolerance: 0.5,
              hintFa: 'برش مفصل $V_C = 30 - 10 = 20\\;\\text{kN}$ رو به پایین در نوک طره AC به طول $4\\;\\text{m}$ اثر می‌کند.',
              hintEn: 'Downward hinge shear $V_C = 20\\;\\text{kN}$ acts at tip C ($4\\;\\text{m}$ from A).',
              simplerExampleFa: '$|M_A| = V_C \\times L_{AC} = 20 \\times 4$.',
              simplerExampleEn: '$|M_A| = V_C \\cdot L_{AC}$.',
              deeperNoteFa: 'کنترل تعادل کل تیر: $\\sum M_A = M_A + R_{By}(10) - P(6) = 80 + 10(10) - 30(6) = 180 - 180 = 0$!',
              deeperNoteEn: 'Global check: $M_A + 10(10) - 30(6) = 80 + 100 - 180 = 0$.',
              remedialNoteFa: 'طول بخش طره AC برابر $4\\;\\text{m}$ است.',
              remedialNoteEn: 'Cantilever AC length is $4\\;\\text{m}$.',
              misconceptions: [
                {
                  matchValue: 180,
                  feedbackFa: 'سهم بالا برنده تکیه‌گاه غلتک $R_{By}(10) = 100$ را از لنگر بار کم نکرده‌اید.',
                  feedbackEn: 'You forgot the upward reaction moment from roller B ($10 \\times 10 = 100$).',
                },
              ],
              solutionFa: '$V_C = 20\\;\\text{kN} \\implies |M_A| = 20 \\times 4 = 80.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$|M_A| = 20 \\times 4 = 80.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: '|M_A| = V_C \\cdot L_{AC} = 20(4) = 80.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sa210_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در یک نقطه از تیر که نیروی برشی خط صفر را قطع می‌کند ($V=0$) اما کوپل متمرکز وجود ندارد، نمودار لنگر خمشی و خط تغییرشکل‌یافته چه ویژگی دارند؟',
          questionEn: 'At a section where shear $V=0$ without an applied couple, what holds true for BMD and the elastic curve?',
          optionsFa: [
            'شیب نمودار لنگر افقی ($dM/dx=0$) و لنگر در اکسترمم محلی است؛ ولی الزامی به صفر بودن خیز نیست',
            'خیز تیر حتماً صفر است',
            'تنش برشی مقطع حداکثر است',
          ],
          optionsEn: [
            'BMD slope is zero ($dM/dx=0$) giving a local moment extremum; deflection is not necessarily zero',
            'Beam deflection must be zero there',
            'Shear stress is maximum there',
          ],
          correctIndex: 0,
          solutionFa: 'طبق رابطه $dM/dx = V$، صفر شدن برش به معنای اکسترمم محلی لنگر است (نه صفر شدن خیز و نه لزوماً نقطه عطف).',
          solutionEn: 'Since $dM/dx = V$, zero shear corresponds to horizontal tangent and local extremum of bending moment.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'تیر گربر (مرکب)', termEn: 'Gerber / Compound Beam', symbol: 'Mc = 0', noteFa: 'تیر چنددهانه معین با مفصل داخلی جداکننده بخش معلق و تکیه‌گاهی.', noteEn: 'Multi-span determinate beam articulated by internal hinges.' },
        { termFa: 'پرش برش / لنگر', termEn: 'Shear / Moment Jump', symbol: 'ΔV, ΔM', noteFa: 'تغییر پله‌ای $V$ در محل بار $P$ و تغییر پله‌ای $M$ در محل کوپل $M_0$.', noteEn: 'Step discontinuities at point loads ($P$) and couples ($M_0$).' },
        { termFa: 'نقطه عطف خمشی', termEn: 'Inflection Point', symbol: 'y\'\' = 0', noteFa: 'نقطه تغییر جهت انحنا ($M = 0$) در خط کشسان.', noteEn: 'Zero-moment point where beam curvature reverses sign.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 18,
        examples15: 15,
        practical15: 13,
        refs10: 9,
        practice10: 9,
        ux5: 5,
      },
    },
  },

  f2_truss_analysis: {
    subtopicId: 'f2_truss_analysis',
    facultyId: 'fac02',
    code: 'SA-211',
    titleFa: 'خرپاهای معین: روش گره‌ها، روش مقاطع، اعضای صفر و خرپاهای مرکب',
    titleEn: 'Determinate Planar Trusses: Zero-Force Members, Method of Joints & Method of Sections',
    prerequisitesFa: [
      'تجزیه بردار نیرو و مثلثات زاویه عضو ($\\cos\\theta, \\sin\\theta$) (SA-102)',
      'شرط معینی خرپای صفحه‌ای $m + r = 2j$ و تشخیص مثلث‌بندی پایدار (SA-201)',
    ],
    prerequisitesEn: [
      'Force vector resolution & geometry slopes (SA-102)',
      'Planar truss determinacy $m + r = 2j$ and stable triangulation (SA-201)',
    ],
    learningObjectivesFa: [
      'تشخیص فوری اعضای بدون نیرو (Zero-Force Members) پیش از شروع محاسبات عددی با دو قانون کلیدی گره‌ای',
      'تحلیل نیروی محوری تمامی اعضای خرپا با «روش گره‌ها (Method of Joints)» و قرارداد کشش/فشار',
      'محاسبه مستقیم نیروی چند عضو میانی خاص با «روش مقاطع (Method of Sections / مقطع ریتر)»',
      'تمیز دادن خرپاهای ساده، مرکب (متصل با تیر یا میله رابط) و پیچیده و کنترل نهایی تعادل گره آخر',
    ],
    learningObjectivesEn: [
      'Identify zero-force members by inspection using the 2-member and 3-member collinear joint rules',
      'Compute all member axial forces systematically via the Method of Joints (tension vs. compression)',
      'Extract interior chord or web forces directly via the Method of Sections (Ritter cut, $\\le 3$ unknowns)',
      'Analyze compound trusses and run an independent equilibrium check at the closing joint',
    ],
    introductionFa:
      'پل‌های خرپایی راه‌آهن، دکل‌های برق فشار قوی و سقف سوله‌های ورزشی دهانه‌های ۳۰ تا ۱۰۰ متری را با کمترین وزن فولاد پوشش می‌دهند. راز کارایی خرپا این است که با آرایش مثلثی و مفاصل آزاد، به‌جای خمش پرهزینه، بارها را منحصراً به نیروی محوری کششی ($+N$) و فشاری ($-N$) در طول میله‌ها تبدیل می‌کند. در این فصل یاد می‌گیرید پیش از دست به قلم شدن، اعضای صفر را کشف کنید و با دو ابزار قدرتمند «روش گره‌ها» و «روش مقاطع» نیروی هر عضو را دقیق به دست آورید.',
    introductionEn:
      'Long-span railway bridges, transmission towers, and arena roof trusses carry loads across vast spans with minimal steel weight by converting external forces into pure axial tension ($+N$) and compression ($-N$). Here you master zero-force inspection rules, the Method of Joints, and the Ritter Method of Sections with independent closure checks.',
    conceptualExplanationFa: [
      '۱) فرضیات مدل آرمانی خرپا و قرارداد کشش/فشار: فرض می‌کنیم: (الف) تمام اتصالات گره‌ها مفصل بدون اصطکاک‌اند؛ (ب) تمام بارهای خارجی و وزن اعضا فقط در گره‌ها وارد می‌شوند؛ و (ج) محور اعضا مستقیم و هم‌مرکز است. نتیجه حیرت‌انگیز این سه فرض این است که هر عضو خرپا یک «عضو دونیرومحوری (Two-Force Member)» با برش و لنگر صفر ($V=M=0$) است. در رسم جسم آزاد گره، اگر نیروی مجهول عضو را «بیرون از گره» فرض کنیم، معادل «کشش ($+N$, Tension)» است؛ لذا اگر در حل عددی منفی شد، عضو در «فشار ($-N$, Compression)» است و نیازمند کنترل کمانش خواهد بود.',
      '۲) دو قانون طلایی تشخیص اعضای صفر (Zero-Force Members): پیش از محاسبه، گره‌ها را اسکن کنید: قانون ۱) اگر در یک گره بدون بار خارجی و بدون واکنش تکیه‌گاهی فقط ۲ عضو غیرهم‌امتداد به هم برسند، نیروی هر دو عضو صفر است ($N_1 = N_2 = 0$). قانون ۲) اگر در یک گره بدون بار خارجی ۳ عضو به هم برسند به‌طوری که ۲ عضو روی یک خط راست باشند (هم‌امتداد)، عضو سومِ زاویه‌دار حتماً صفر است ($N_3 = 0$) و دو عضو هم‌امتداد نیروی برابر دارند! این اعضا در بارگذاری خاص بی‌بارند اما برای پایداری هندسی و کمانش یا تغییر جهت باد نگه داشته می‌شوند.',
      '۳) روش گره‌ها در برابر روش مقاطع (مقطع ریتر) و خرپاهای مرکب: در «روش گره‌ها» از گره‌ای شروع می‌کنیم که حداکثر ۲ مجهول دارد ($\\sum F_x=0, \\sum F_y=0$) و گره‌به‌گره پیش می‌رویم تا در آخرین گره تعادل اضافه برای کنترل صحت حل باقی بماند. اما اگر فقط نیروی عضو وسط دهانه پل را بخواهیم، روش گره‌ها طولانی و مستعد انباشت خطاست؛ «روش مقاطع (Ritter)» کل خرپا را با یک صفحه فرضی قطع می‌کند به‌شرطی که بیش از ۳ عضو مجهول قطع نشود، و با گرفتن لنگر حول نقطه تقاطع دو عضو مزاحم، مستقیماً عضو سوم را در یک سطر حل می‌کند. در خرپاهای مرکب (دو خرپای صلب متصل‌شده با ۳ میله غیرموازی/غیرهم‌رس یا یک مفصل و میله)، مقطع عبوری از میله‌های رابط آن‌ها را به دو خرپای ساده قابل حل تفکیک می‌کند.',
    ],
    conceptualExplanationEn: [
      '1) Ideal Truss Assumptions & Tension-First Convention: Assuming frictionless pins, centroidal straight bars, and purely nodal loads reduces every bar to a two-force axial member ($V=M=0$). Drawing unknown bar forces pulling AWAY from the isolated joint assumes Tension ($+N$); a negative numeric result unambiguously signifies Compression ($-N$).',
      '2) Two Zero-Force Member Inspection Rules: Before computing anything: Rule 1) At an unloaded joint with two non-collinear bars, both forces are zero. Rule 2) At an unloaded joint with three bars where two are collinear, the third non-collinear bar carries zero force ($N_3 = 0$). Zero-force members remain vital for bracing and alternate load cases (e.g., wind reversal).',
      '3) Method of Joints, Ritter Sections & Compound Trusses: Method of Joints marches joint-by-joint ($\\le 2$ unknowns/joint, $\\sum F_x=0, \\sum F_y=0$) leaving redundant checks at the final joint. Method of Sections slices the truss through at most 3 unknown bars and takes $\\sum M = 0$ about the intersection of two unknowns to isolate the third in one equation—also ideal for cutting link bars separating compound sub-trusses.',
    ],
    definitions: [
      {
        termFa: 'عضو کششی در برابر عضو فشاری (T vs. C)',
        termEn: 'Tension (+T) vs. Compression (-C)',
        defFa: 'در کشش ($+N$) عضو به بیرون از گره می‌کشد و ظرفیتش تابع تنش تسلیم سطح مقطع خالص است؛ در فشار ($-N$) عضو گره را هل می‌دهد و ممکن است قبل از تسلیم کمانش کند.',
        defEn: 'Tension ($+N$) pulls away from joints; compression ($-N$) pushes into joints and requires buckling stability checks.',
      },
      {
        termFa: 'عضو صفر (Zero-Force Member)',
        termEn: 'Zero-Force Member ($N=0$)',
        defFa: 'عضوی که تحت ترکیب بار فعلی نیروی محوری صفر دارد ولی برای پایداری هندسی یا کاهش طول کمانش اعضای دیگر وجودش ضروری است.',
        defEn: 'Bar carrying zero force under current loads yet essential for stability and unbraced length reduction.',
      },
      {
        termFa: 'مقطع ریتر (Method of Sections)',
        termEn: 'Method of Sections (Ritter Cut)',
        defFa: 'برش کامل خرپا به دو بخش صلب برای استفاده از ۳ معادله تعادل جسم صلب ($\\sum F_x, \\sum F_y, \\sum M$) و یافتن حداکثر ۳ نیروی مجهول.',
        defEn: 'Slicing the entire truss into two free bodies to apply 3 planar equilibrium equations across $\\le 3$ cut bars.',
      },
    ],
    formulas: [
      {
        nameFa: 'شرط معینی و تعادل گره‌ای در صفحه',
        nameEn: 'Determinacy & Nodal Equilibrium',
        latex: 'm + r = 2j, \\qquad \\sum F_x = 0, \\quad \\sum F_y = 0 \\;(\\text{at each joint})',
        symbolsFa: '$m$: تعداد اعضا، $r$: واکنش‌های تکیه‌گاهی (برای پایداری غیرموازی/غیرهم‌رس $r=3$)، $j$: تعداد گره‌ها.',
        symbolsEn: '$m$: bars, $r$: support reactions, $j$: pin joints.',
      },
      {
        nameFa: 'تجزیه نیروی محوری عضو مایل بر پایه شیب هندسی',
        nameEn: 'Geometric Slope Force Decomposition',
        latex: 'N_x = N\\frac{\\Delta x}{L}, \\qquad N_y = N\\frac{\\Delta y}{L}, \\qquad L = \\sqrt{\\Delta x^2 + \\Delta y^2}',
        symbolsFa: '$\\Delta x, \\Delta y$: اختلاف مختصات دو سر عضو، $L$: طول واقعی عضو ($\\text{m}$).',
        symbolsEn: '$\\Delta x, \\Delta y$: coordinate projections, $L$: true bar length.',
      },
    ],
    units: [
      { quantityFa: 'نیروی محوری عضو ($N$)', quantityEn: 'Member Axial Force ($N$)', siUnit: 'kN', noteFa: 'مثبت = کشش (T)، منفی = فشار (C)', noteEn: '+ Tension (T), - Compression (C)' },
      { quantityFa: 'تنش محوری عضو ($\\sigma = N/A$)', quantityEn: 'Axial Member Stress', siUnit: 'MPa', noteFa: '$1\\;\\text{kN} / \\text{cm}^2 = 10\\;\\text{MPa}$', noteEn: 'Used in preliminary bar sizing' },
    ],
    workedExample: {
      titleFa: 'تحلیل خرپای پرت ۳-دهانه با کنترل توأمان روش مقاطع ریتر و روش گره‌ها',
      titleEn: '3-Bay Pratt Truss: Zero-Force Check, Ritter Section & Joint Closure',
      givenFa: 'خرپای پرت ۳-دهانه ($j=6, m=9, r=3$) با عرض هر پانل $b = 3.0\\;\\text{m}$ (طول کل $9.0\\;\\text{m}$) و ارتفاع $h = 3.0\\;\\text{m}$ در A ($x=0,y=0$) مفصلی و در D ($x=9,y=0$) غلتکی است. بار متمرکز $P = 40.0\\;\\text{kN}$ رو به پایین در گره پایینی B ($x=3,y=0$) وارد می‌شود (راس‌های بالایی E در $(3,3)$ و F در $(6,3)$ بدون بارند).',
      givenEn: 'A 3-bay Pratt truss ($j=6, m=9, r=3$) has bay width $b=3.0\\;\\text{m}$, height $h=3.0\\;\\text{m}$, pin at A$(0,0)$, and roller at D$(9,0)$, loaded by downward $P=40.0\\;\\text{kN}$ at bottom joint B$(3,0)$ (top joints E$(3,3)$ and F$(6,3)$ unloaded).',
      steps: [
        {
          fa: 'گام ۱: واکنش‌های تکیه‌گاهی و تشخیص فوری عضو صفر در گره C',
          en: 'Step 1: Support reactions & instant zero-force check at C',
          latex: 'R_{Ay} = \\frac{40(6)}{9} = 26.67\\;\\text{kN},\\quad R_{Dy} = 13.33\\;\\text{kN},\\quad R_{Ax}=0,\\quad N_{CF} = 0\\;(\\text{Rule 2 at C})',
        },
        {
          fa: 'گام ۲: روش گره‌ها در A (زاویه مایل AE برابر $45^\\circ$)',
          en: 'Step 2: Method of Joints at A ($45^\\circ$ inclined end post AE)',
          latex: '\\sum F_y=0:\\; 26.67 + N_{AE}\\sin 45^\\circ = 0 \\implies N_{AE} = -37.71\\;\\text{kN}\\;(\\text{C}),\\qquad N_{AB} = +26.67\\;\\text{kN}\\;(\\text{T})',
        },
        {
          fa: 'گام ۳: مقطع ریتر از پانل میانی (برش اعضای EF، BF و BC) و لنگر حول B و F',
          en: 'Step 3: Ritter section through center panel (EF, BF, BC)',
          latex: '\\sum M_B = 0:\\; -26.67(3) - N_{EF}(3) = 0 \\implies N_{EF} = -26.67\\;\\text{kN}\\;(\\text{C})',
        },
        {
          fa: 'گام ۴: برش قائم روی مقطع ریتر برای قطر BF و لنگر حول F برای یال پایینی BC',
          en: 'Step 4: Vertical shear for diagonal BF and $\\sum M_F = 0$ for bottom chord BC',
          latex: 'N_{BF} = \\frac{40 - 26.67}{\\sin 45^\\circ} = +18.86\\;\\text{kN}\\;(\\text{T}),\\qquad N_{BC} = \\frac{26.67(6) - 40(3)}{3} = +13.33\\;\\text{kN}\\;(\\text{T})',
        },
      ],
      answerFa: 'پاسخ نهایی: یال بالایی EF در فشار ($-26.67\\;\\text{kN}$)، یال پایینی AB و BC در کشش ($+26.67$ و $+13.33\\;\\text{kN}$)، قطر مایل میانی BF کششی ($+18.86\\;\\text{kN}$) و عضو قائم C-F کاملاً بدون نیرو ($0$) است. در آزمایشگاه تب ۲ روی هر عضو کلیک کنید و همین اعداد را زنده ببینید!',
      answerEn: 'Answer: Top chord $N_{EF}=-26.67\\;\\text{kN}$ (C), bottom chords $N_{AB}=+26.67, N_{BC}=+13.33\\;\\text{kN}$ (T), diagonal $N_{BF}=+18.86\\;\\text{kN}$ (T), and $N_{CF}=0$ zero-force.',
    },
    diagramType: 'struct_truss_joints_sections',
    diagramCaptionFa: 'تفکیک تصویری روش گره‌ها (۲ معادله)، مقطع ریتر (حداکثر ۳ مجهول)، تشخیص عضو صفر و کدگذاری علامتی کشش (T) و فشار (C).',
    diagramCaptionEn: 'Method of Joints (2 eqns), Ritter section cut ($\\le 3$ unknowns), zero-force bar detection, and explicit Tension/Compression callouts.',
    visualFigures: [
      {
        src: '/images/lessons/truss_gusset_joint.webp',
        titleFa: 'خرپای سقفی فولادی پرات با اتصالات ورق گره (Gusset Plate) پیچی',
        titleEn: 'Wide-Span Steel Pratt Roof Truss with Bolted Gusset-Plate Joints',
        captionFa: 'اعضای یال بالا، یال پایین، قائم و قطری در گره‌ها از طریق ورق گره به یکدیگر می‌رسند؛ هم‌راستایی محورهای اعضا در مرکز گره، لنگر ثانویه را به حداقل می‌رساند.',
        captionEn: 'Top chord, bottom chord, verticals, and diagonals converge concentrically at bolted gusset plates to carry loads primarily through axial action.',
        kind: 'field_photo',
      },
    ],
    commonMistakesFa: [
      'فرض عضو کششی در گره اول ولی معکوس کردن جهت پیکان در گره مقابل روی همان عضو (قانون عمل و عکس‌العمل نیوتن: اگر میله AB گره A را می‌کشد، گره B را هم به سمت A می‌کشد).',
      'کشیدن صفحه مقطع ریتر به‌گونه‌ای که از ۴ عضو مجهول عبور کند و با ۳ معادله تعادل غیرقابل حل شود.',
      'نادیده گرفتن خطر کمانش اعضای فشاری یا تصور اینکه اعضای صفر «اضافی و قابل حذف» در اجرای واقعی هستند.',
    ],
    commonMistakesEn: [
      'Reversing tension/compression arrow assumptions inconsistently at opposite ends of the same member.',
      'Drawing a Ritter section cut slicing 4 unknown bars (leaving 4 unknowns for only 3 equations).',
      'Assuming zero-force bars can be deleted from real steel drawings without triggering geometric instability or unbraced-length buckling.',
    ],
    practicalNotesFa: [
      'اگر خروجی یک عضو در گره یا مقطع $N < 0$ (فشار) شد، با حفظ علامت منفی آن را وارد معادلات بعدی کنید تا در محاسبات بعدی خطای علامت پیش نیاید.',
      'در خرپاهای سقف واقعی، بار باد جانبی و برف نامتقارن اعضای صفرِ بار ثقلی را زیر بار می‌برند!',
    ],
    practicalNotesEn: [
      'Always keep unknown arrows drawn outward (+ Tension) and substitute negative numbers algebraically into subsequent joints to avoid sign flip errors.',
      'Asymmetric snow and reversing wind loads activate bars that appear zero-force under pure symmetric gravity.',
    ],
    exercises: [
      {
        id: 'ex_sa211_1',
        questionFa: 'در یک خرپای متقارن سقف شیروانی (خرپای سقفی Lab 6) با ۶ گره ($A,B,C$ پایین و $D,E,F$ بالا) و بار قائم فقط در راس $E$ ($P_1 = 30\\;\\text{kN}$، گره‌های $D,F$ بدون بار)، بدون حل ماتریسی چند عضو صفر در اعضای داخلی پیدا می‌کنید؟',
        questionEn: 'In the symmetric gable roof truss (Lab 6) loaded only at top apex E (joints D, F, B unloaded), how many interior zero-force bars appear by inspection?',
        solutionFa: '۳ عضو! در گره میانی یال چپ D که بدون بار است، دو یال سقف هم‌امتدادند پس عضو مایل DB صفر است ($N_{DB}=0$). مشابه آن در گره F داریم $N_{FB}=0$. اکنون در گره پایینی B فقط میله قائم BE عمود بر یال افقی ABC باقی می‌ماند که بدون بار است؛ پس $N_{BE}=0$ نیز صفر می‌شود!',
        solutionEn: 'Three zero-force bars! Collinear rules at unloaded D and F give $N_{DB}=N_{FB}=0$; once both are zero, unloaded bottom joint B leaves vertical post $BE$ isolated perpendicular to ABC, forcing $N_{BE}=0$ as well.',
        solutionLatex: 'N_{DB} = 0,\\quad N_{FB} = 0 \\implies N_{BE} = 0',
      },
      {
        id: 'ex_sa211_2',
        questionFa: 'چه زمانی استفاده از روش مقاطع ریتر بر روش گره‌ها ارجحیت مطلق دارد؟',
        questionEn: 'When does the Method of Sections outperform the Method of Joints?',
        solutionFa: 'هنگامی که هدف فقط محاسبه نیروی ۱ تا ۳ عضو میانی در یک خرپای بزرگ و چنددهانه است؛ روش مقاطع از عبور از ده‌ها گره قبلی و انباشت خطای گرد کردن جلوگیری می‌کند.',
        solutionEn: 'When only 1–3 interior chord/web forces of a long multi-bay truss are needed, avoiding sequential rounding accumulation across preceding joints.',
      },
    ],
    summaryFa:
      'تحلیل خرپای معین با اسکن اعضای صفر آغاز می‌شود، با گره‌ها یا مقطع ریتر ($\\le 3$ مجهول) نیروهای کششی ($+T$) و فشاری ($-C$) را محاسبه می‌کند و با کنترل تعادل گره پایانی قطعیت ریاضی می‌یابد.',
    summaryEn:
      'Determinate truss analysis starts with zero-force inspection, solves $+T/-C$ axial forces via Method of Joints or Ritter Sections ($\\le 3$ cuts), and validates accuracy via final joint equilibrium.',
    references: [
      'Hibbeler, R. C. Structural Analysis, Chapter 3 (Analysis of Statically Determinate Trusses).',
      'Kassimali, A. Structural Analysis, Chapter 4 (Trusses).',
      'Leet, K., Uang, C. M., & Gilbert, A. Fundamentals of Structural Analysis, Chapter 4.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: '2026-11-28',
      standardDisclaimerFa:
        'تحلیل خرپا بر پایه مفصل بدون اصطکاک و بارگذاری گره‌ای است؛ اثر لنگر ثانویه اتصالات صفحه‌ای صلب و کمانش اعضای فشاری در طراحی فولادی کنترل می‌شود.',
      standardDisclaimerEn:
        'Assumes idealized frictionless pin joints and nodal loads; gusset plate secondary bending and Euler buckling are checked in steel member design.',
      interactiveSandboxType: 'determinate_beams_trusses',
      interactiveSandboxDefaultTab: 'truss_2d',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sa211_345',
          conceptFa: 'نسبت مثلثاتی ۳-۴-۵ و زاویه ۴۵ درجه در اعضای مورب خرپا',
          conceptEn: '3-4-5 Triangles & 45-Degree Truss Diagonals',
          quickCheckFa: 'اگر عرض پانل خرپا $b = 4\\;\\text{m}$ و ارتفاع $h = 3\\;\\text{m}$ باشد، طول قطر مایل و مقادیر $\\cos\\theta, \\sin\\theta$ کدام‌اند؟',
          quickCheckEn: 'For a truss bay $b=4\\;\\text{m}, h=3\\;\\text{m}$, find diagonal length $L$, $\\cos\\theta$, and $\\sin\\theta$.',
          remedialTitleFa: 'مرور سریع: روش نسبت اضلاع به‌جای محاسبه زاویه بر حسب درجه',
          remedialTitleEn: 'Quick Refresher: Exact Slope Ratios Without Rounding Angles',
          remedialBodyFa:
            'به‌جای محاسبه $\\theta = \\arctan(3/4)$ و گرد کردن، مستقیم از فیثاغورس استفاده کنید: $L = \\sqrt{4^2 + 3^2} = 5\\;\\text{m}$، پس $\\cos\\theta = 4/5 = 0.8$ و $\\sin\\theta = 3/5 = 0.6$ دقیق و بدون خطای گرد کردن است.',
          remedialBodyEn:
            'Skip decimal angle conversions! Compute $L=\\sqrt{4^2+3^2}=5\\;\\text{m}$, giving exact $\\cos\\theta=0.8$ and $\\sin\\theta=0.6$.',
          remedialLatex: 'L = \\sqrt{\\Delta x^2 + \\Delta y^2} = 5,\\qquad \\cos\\theta = \\frac{4}{5},\\;\\sin\\theta = \\frac{3}{5}',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'در خرپای صفحه‌ای هر عضو فقط ۱ مجهول محوری دارد ($m$ مجهول) و با $r$ واکنش جمعاً $m+r$ مجهول داریم. از سوی دیگر هر گره در صفحه تنها ۲ معادله مستقل $\\sum F_x=0$ و $\\sum F_y=0$ تولید می‌کند ($2j$ معادله)، زیرا تمام خطوط اثر از یک نقطه می‌گذرند و $\\sum M = 0$ گره‌ای بدیهی است.',
          derivationEn:
            'Each bar introduces 1 axial force ($m$ total) plus $r$ support reactions, matched against $2j$ concurrent planar force equations.',
          assumptionsFa: ['همه بارها در گره‌ها اعمال می‌شوند', 'مثلث‌بندی پایدار بدون مکانیسم داخلی'],
          assumptionsEn: ['Purely nodal loads', 'Stable triangulated geometry'],
          limitationsFa: ['برقراری $m+r=2j$ در آرایش‌های مستطیلی بدون قطر یا مکانیسم‌های موضعی کافی برای پایداری نیست'],
          limitationsEn: ['Satisfying $m+r=2j$ does not guarantee stability if panels lack diagonal triangulation'],
          standardBasis: 'Planar Truss Equilibrium Statics',
        },
      ],
      physicalInterpretationFa:
        'در یک خرپای پل زیر بار ثقلی، یال بالایی همیشه مانند تار بالای تیر به هم فشرده می‌شود (فشار $-C$) و یال پایینی کشیده می‌شود (کشش $+T$). هرچه ارتفاع خرپا ($h$) بزرگ‌تر باشد، بازوی گشتاور بین یال بالا و پایین بیشتر شده و نیروهای کششی/فشاری یال‌ها کاهش می‌یابد ($N_{\\text{chord}} \\propto M_{\\text{beam}}/h$)!',
      physicalInterpretationEn:
        'A simple-span bridge truss mimics a deep I-beam: the top chord resists compression ($-C$) and the bottom chord resists tension ($+T$). Deeper trusses ($h$) enlarge the internal couple arm, lowering chord forces proportionally ($N_{\\text{chord}} \\approx M/h$).',
      methodComparisonFa:
        'روش گره‌ها برای گرفتن جدول کامل نیروهای همه اعضا عالی است؛ روش مقاطع ریتر برای یافتن فوری ۱ تا ۳ عضو میانی پل ایده‌آل است؛ و برای خرپاهای بزرگ و نامعین ($m+r > 2j$)، روش سختی مستقیم (فاز ۷ و ابزار ۱۶) بهترین انتخاب است.',
      methodComparisonEn:
        'Method of Joints maps every member sequentially; Ritter Sections extract interior bars in one step; Matrix Stiffness (Phase 7 / Tool 16) automates large or indeterminate trusses.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تشخیص اعضای صفر و حل خرپای سقفی متقارن',
          levelEn: 'Example 1 (Basic): Zero-Force Inspection & Symmetric Gable Roof Truss',
          standardBasisFa: 'قانون ۳ عضو هم‌امتداد در گره بدون بار',
          standardBasisEn: 'Unloaded 3-bar collinear joint rule',
          titleFa: 'خرپای سقفی شیروانی ۶-گرهی با بار راس $P_1 = 30\\;\\text{kN}$',
          titleEn: '6-Joint Symmetric Roof Truss Under Apex Load $P_1 = 30\\;\\text{kN}$',
          givenFa: 'خرپای سقفی با دهانه کل $2b = 8\\;\\text{m}$ ($b=4\\;\\text{m}$)، ارتفاع تاج $h = 3\\;\\text{m}$ و بار قائم $P_1 = 30\\;\\text{kN}$ فقط در تاج E است (گره‌های D, F, B بدون بار).',
          givenEn: 'Symmetric roof truss spanning $8\\;\\text{m}$ ($b=4\\;\\text{m}$, height $h=3\\;\\text{m}$) with single vertical apex load $P_1=30\\;\\text{kN}$ at E.',
          assumptionsFa: ['پین در A و غلتک افقی در C', 'وزن تیرهای سقف ناچیز'],
          assumptionsEn: ['Pin at A, roller at C', 'Negligible self-weight'],
          steps: [
            {
              fa: 'گام ۱: واکنش‌های متقارن و یافتن ۳ عضو صفر با بازرسی چشمی',
              en: 'Step 1: Symmetric reactions & 3 zero-force members by inspection',
              latex: 'R_{Ay} = R_{Cy} = 15.0\\;\\text{kN},\\qquad N_{DB} = N_{FB} = N_{BE} = 0',
            },
            {
              fa: 'گام ۲: تعادل گره A با شیب ۳-۴-۵ ($\\sin\\theta = 0.6, \\cos\\theta = 0.8$)',
              en: 'Step 2: Joint A equilibrium ($\\sin\\theta=0.6, \\cos\\theta=0.8$)',
              latex: 'N_{AD} = -\\frac{15.0}{0.6} = -25.0\\;\\text{kN}\\;(\\text{C}),\\qquad N_{AB} = +25.0(0.8) = +20.0\\;\\text{kN}\\;(\\text{T})',
            },
          ],
          answerFa: 'نتیجه: یال‌های سقف AD, DE, EF, FC تحت فشار $-25.0\\;\\text{kN}$، بند پایین AB, BC تحت کشش $+20.0\\;\\text{kN}$ و ۳ عضو داخلی DB, FB, BE صفرند (قابل آزمایش در Lab 6 با انتخاب پیش‌فرض Roof و $b=4,h=3,P_1=30,P_2=0$).',
          answerEn: 'Answer: Roof rafters carry $-25.0\\;\\text{kN}$ (C), bottom tie $AB=BC=+20.0\\;\\text{kN}$ (T), and web bars $DB, FB, BE$ are all zero-force.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): مقطع ریتر در خرپای پرت ۳-دهانه',
          levelEn: 'Example 2 (Intermediate): Ritter Section in 3-Bay Pratt Truss',
          standardBasisFa: 'روش مقاطع با لنگرگیری حول نقطه تلاقی دو مجهول',
          standardBasisEn: 'Method of Sections taking moments at concurrent unknowns',
          titleFa: 'استخراج مستقیم نیروهای EF، BF و BC با یک برش میانی',
          titleEn: 'Direct Solution of Chords EF, BC & Diagonal BF via Section Cut',
          givenFa: 'در خرپای پرت ۳-دهانه ($b=3\\;\\text{m}, h=3\\;\\text{m}$) با $R_{Ay}=26.67\\;\\text{kN}$ و $P=40\\;\\text{kN}$ در $B(3,0)$، بخش چپ برش میانی را رسم و حل کنید.',
          givenEn: 'Given the 3-bay Pratt truss ($b=3\\;\\text{m}, h=3\\;\\text{m}$, $R_{Ay}=26.67\\;\\text{kN}$, $P=40\\;\\text{kN}$ at B), isolate the left free body of the middle section cut.',
          assumptionsFa: ['برش از دقیقاً ۳ عضو میانی EF، BF و BC عبور می‌کند'],
          assumptionsEn: ['Section slices exactly 3 non-concurrent bars'],
          steps: [
            {
              fa: 'گام ۱: لنگرگیری حول B برای حذف مستقیم دو مجهول BF و BC',
              en: 'Step 1: $\\sum M_B = 0$ eliminates both $N_{BF}$ and $N_{BC}$',
              latex: '-R_{Ay}(3) - N_{EF}(3) = 0 \\implies N_{EF} = -26.67\\;\\text{kN}\\;(\\text{C})',
            },
            {
              fa: 'گام ۲: تعادل قائم $\\sum F_y = 0$ روی مقطع برای یافتن قطر BF و لنگر حول F برای BC',
              en: 'Step 2: $\\sum F_y = 0$ for diagonal BF and $\\sum M_F = 0$ for BC',
              latex: 'N_{BF} = +13.33\\sqrt{2} = +18.86\\;\\text{kN}\\;(\\text{T}),\\qquad N_{BC} = +13.33\\;\\text{kN}\\;(\\text{T})',
            },
          ],
          answerFa: 'کنترل مستقل $\\sum F_x = 0$: $N_{EF} + N_{BF}\\cos 45^\\circ + N_{BC} = -26.67 + 13.33 + 13.33 = 0$! صحت مقطع ریتر ۱۰۰٪ تایید شد.',
          answerEn: 'Independent $\\sum F_x$ check: $-26.67 + 13.33 + 13.33 = 0$ (verified).',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته): اثر هم‌زمان بار افقی باد و بار قائم در خرپای پل + تحلیل مرکب',
          levelEn: 'Example 3 (Advanced): Combined Wind + Gravity Load & Compound Link Cut',
          standardBasisFa: 'برهم‌نهی و کنترل تعادل در حضور واکنش افقی $R_{Ax}$',
          standardBasisEn: 'Non-zero horizontal support reaction $R_{Ax}$ under wind load',
          titleFa: 'خرپای پرت با بار قائم $P_1=40\\;\\text{kN}$ در B و بار افقی باد $P_2=15\\;\\text{kN}$ در E',
          titleEn: 'Pratt Truss Under Vertical $P_1=40\\;\\text{kN}$ + Top Horizontal Wind $P_2=15\\;\\text{kN}$',
          givenFa: 'در همان خرپای پرت ($b=3\\;\\text{m}, h=3\\;\\text{m}$)، علاوه بر $P_1=40\\;\\text{kN}$ رو به پایین در B، نیروی افقی باد $P_2=15\\;\\text{kN}$ رو به راست به گره بالایی E$(3,3)$ وارد می‌شود.',
          givenEn: 'Add horizontal wind load $P_2=15\\;\\text{kN}$ rightward at top joint E$(3,3)$ alongside $P_1=40\\;\\text{kN}$ downward at B.',
          assumptionsFa: ['پین A تمام نیروی افقی باد را تحمل می‌کند ($R_{Ax} = -15\\;\\text{kN}$)', 'غلتک D کاملاً بی‌اصطکاک است'],
          assumptionsEn: ['Left pin resists horizontal shear', 'Right roller moves freely along X'],
          steps: [
            {
              fa: 'گام ۱: واکنش‌های کلی تحت اثر جفت‌نیروی واژگونی باد ($15 \\times 3 = 45\\;\\text{kN}\\cdot\\text{m}$)',
              en: 'Step 1: Global reactions including wind overturning moment $15\\times 3$',
              latex: 'R_{Ax} = -15.0\\;\\text{kN}\\;(\\leftarrow),\\quad R_{Dy} = \\frac{40(3)+15(3)}{9} = 18.33\\;\\text{kN},\\quad R_{Ay} = 40 - 18.33 = 21.67\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: مقطع ریتر میانی (توجه کنید $P_2=15$ و $R_{Ax}=-15$ همدیگر را در $\\sum F_x$ خنثی می‌کنند ولی بازوی لنگر ۳ متر دارند!)',
              en: 'Step 2: Middle Ritter section showing net overturning moment shift',
              latex: 'N_{EF} = -21.67\\;\\text{kN}\\;(\\text{C}),\\quad N_{BC} = \\frac{21.67(6) - 40(3) + 15(0)}{3} = +3.33\\;\\text{kN}\\;(\\text{T})',
            },
            {
              fa: 'گام ۳: بررسی گره قائم زیرین B و قطر میانی BF ($N_{CF}$ همچنان صفر است)',
              en: 'Step 3: Check diagonal BF and zero-force post CF',
              latex: 'N_{BF} = \\frac{40 - 21.67}{\\sin 45^\\circ} = +25.93\\;\\text{kN}\\;(\\text{T}),\\qquad N_{AE} = -\\frac{21.67}{\\sin 45^\\circ} = -30.64\\;\\text{kN}\\;(\\text{C})',
            },
          ],
          answerFa: 'تفسیر مهم: بار باد افقی $15\\;\\text{kN}$ در راس E باعث شد یال کششی پایینی BC از $+13.33$ به $+3.33\\;\\text{kN}$ افت کند و اگر باد شدیدتر شود می‌تواند کشش یال پایینی را به فشار و کمانش تبدیل کند (تغییر جهت نیرو)!',
          answerEn: 'Key insight: Lateral wind cuts bottom-chord tension from $+13.33$ to $+3.33\\;\\text{kN}$; stronger wind could trigger tension-to-compression reversal in bottom chords!',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sa211_wind_reversal',
          titleFa: 'واژگونی نیروی اعضا (از کشش به فشار) در سوله‌ها و پل‌های خرپایی بر اثر باد',
          titleEn: 'Load Reversal Buckling Warning in Long-Span Roof Trusses Under Wind Uplift',
          contextFa: 'نکته طراحی ایمنی سازه‌های خرپایی',
          contextEn: 'Conceptual Structural Failure Prevention Note',
          isHypothetical: true,
          standardBasis: 'مبحث ۶ و ۱۰ مقررات ملی / ASCE 7 مفهوم بار مکش باد',
          problemFa:
            'در بسیاری از سقف‌های خرپایی سبک، یال پایینی زیر وزن مرده و برف همیشه در کشش است و با پروفیل بسیار لاغر ساخته می‌شود؛ اما در طوفان شدید، مکش باد رو به بالا جهت خمش کل خرپا را برعکس می‌کند.',
          problemEn:
            'Lightweight roof bottom chords are always in tension under gravity, tempting slender flat-bar sizing; severe wind uplift reverses whole-truss bending.',
          solutionSummaryFa:
            'برعکس شدن لنگر کل، یال پایینی لاغر را ناگهان تحت فشار شدید قرار می‌دهد و باعث کمانش آنی کل خرپا می‌شود. به همین دلیل اعضای کششی ثقلی نباید بدون بررسی بار مکش باد و بدون مهاربند جانبی مناسب به عنوان «بدون نیاز به کنترل کمانش» فرض شوند.',
          solutionSummaryEn:
            'Uplift reversal throws slender bottom chords into compression, causing sudden global buckling unless uplift load cases and lateral bracing are verified.',
          lessonsLearnedFa: [
            'یک عضو در یک حالت بارگذاری «کششی» یا «صفر» است، نه برای همیشه! تغییر جهت بار، نقش اعضا را عوض می‌کند.',
          ],
          lessonsLearnedEn: [
            'Tension or zero-force status depends strictly on the load pattern; wind reversal swaps compression and tension zones.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sa211_truss',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی گام‌به‌گام: مقطع ریتر و روش گره‌ها در خرپای معین',
          titleEn: 'Guided Practice: Zero-Force, Joint & Ritter Cut Verification',
          contextFa:
            'در خرپای پرت ۳-دهانه ($b = 3.0\\;\\text{m}, h = 3.0\\;\\text{m}$) با بار $P_1 = 60.0\\;\\text{kN}$ رو به پایین فقط در گره B$(3,0)$ (و بدون بار افقی $P_2 = 0$) مراحل زیر را حل کنید.',
          contextEn:
            'For the 3-bay Pratt truss ($b=3.0\\;\\text{m}, h=3.0\\;\\text{m}$) carrying downward $P_1=60.0\\;\\text{kN}$ at B$(3,0)$ only ($P_2=0$), solve each step below.',
          steps: [
            {
              id: 'iw_sa211_s1',
              promptFa: 'گام ۱: با لنگرگیری حول غلتک D ($x=9\\;\\text{m}$)، واکنش قائم پین A ($R_{Ay}$) بر حسب $\\text{kN}$ چقدر است؟',
              promptEn: 'Step 1: Taking moments about roller D, find left pin reaction $R_{Ay}$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 40,
              tolerance: 0.4,
              hintFa: 'فاصله بار $P_1=60$ در B تا غلتک D برابر $6\\;\\text{m}$ و کل دهانه $9\\;\\text{m}$ است: $R_{Ay} = 60 \\times (6/9)$.',
              hintEn: 'Distance from B to roller D is $6\\;\\text{m}$ out of $9\\;\\text{m}$: $60(6/9)$.',
              simplerExampleFa: 'اهرم بار در یک‌سوم دهانه: دوسوم کل بار به تکیه‌گاه نزدیک‌تر (A) می‌رسد.',
              simplerExampleEn: 'A load at $1/3$ span puts $2/3$ of the force on the closer support.',
              deeperNoteFa: 'واکنش راست $R_{Dy} = 60 - 40 = 20.0\\;\\text{kN}$ است.',
              deeperNoteEn: 'Right reaction $R_{Dy} = 20.0\\;\\text{kN}$.',
              remedialNoteFa: '$\\sum M_D = 0 \\implies 60(6) - R_{Ay}(9) = 0$.',
              remedialNoteEn: '$\\sum M_D = 0 \\implies 9R_{Ay} = 360$.',
              misconceptions: [
                {
                  matchValue: 30,
                  feedbackFa: 'شما کل بار ۶۰ را نصف کردید؛ بار در گره B ($x=3$) نامتقارن است و به A نزدیک‌تر است.',
                  feedbackEn: 'The load at $x=3$ is not at midspan ($4.5\\;\\text{m}$), so reactions are unequal.',
                },
                {
                  matchValue: 20,
                  feedbackFa: 'عدد ۲۰ مربوط به تکیه‌گاه دورتر $D$ است؛ چون $B$ در فاصله ۳ متری $A$ است سهم $A$ دو برابر است.',
                  feedbackEn: '$20\\;\\text{kN}$ is $R_{Dy}$, not $R_{Ay}$.',
                },
              ],
              solutionFa: '$R_{Ay} = 60 \\times \\frac{6}{9} = 40.0\\;\\text{kN}$.',
              solutionEn: '$R_{Ay} = 60(6/9) = 40.0\\;\\text{kN}$.',
              solutionLatex: 'R_{Ay} = 40.0\\;\\text{kN},\\qquad R_{Dy} = 20.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa211_s2',
              promptFa: 'گام ۲: با زدن مقطع ریتر در پانل میانی (برش EF, BF, BC) و لنگرگیری حول B، نیروی یال بالایی $N_{EF}$ (با علامت منفی برای فشار!) بر حسب $\\text{kN}$ چند است؟',
              promptEn: 'Step 2: Using a Ritter cut through EF, BF, BC and $\\sum M_B=0$, enter top chord force $N_{EF}$ in $\\text{kN}$ (negative for compression).',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: -40,
              tolerance: 0.5,
              hintFa: 'روی بخش چپ برش، $R_{Ay}=40$ ساعتگرد حول B لنگر $120\\;\\text{kN}\\cdot\\text{m}$ می‌سازد؛ یال بالایی $EF$ در ارتفاع $h=3\\;\\text{m}$ باید آن را با فشار هل دهد ($-40\\;\\text{kN}$).',
              hintEn: '$\\sum M_B = 0$ on left body: $-40(3) - N_{EF}(3) = 0 \\implies N_{EF} = -40\\;\\text{kN}$.',
              simplerExampleFa: 'بازوی $R_{Ay}$ و $N_{EF}$ نسبت به B هر دو ۳ متر است پس اندازه نیروی EF با $R_{Ay}$ برابر ولی فشاری (منفی) است.',
              simplerExampleEn: 'Equal $3\\;\\text{m}$ lever arms give $N_{EF} = -R_{Ay}$.',
              deeperNoteFa: 'با همین یک خط، بدون محاسبه اعضای AE, AB, BE مستقیماً نیروی یال میانی به‌دست آمد!',
              deeperNoteEn: 'Notice how Ritter sections bypass joints A and E completely!',
              remedialNoteFa: 'فشار = عدد منفی (-).',
              remedialNoteEn: 'Compression = negative sign (-).',
              misconceptions: [
                {
                  matchValue: 40,
                  feedbackFa: 'بزرگی ۴۰ درست است اما فراموش نکنید یال بالایی خرپای پل تحت بار ثقلی در «فشار» است و باید علامت منفی ($-40$) بگذارید!',
                  feedbackEn: 'Magnitude $40$ is right, but top chords resist bending via COMPRESSION ($-40$).',
                },
              ],
              solutionFa: '$\\sum M_B = 0 \\implies N_{EF} = -\\frac{40(3)}{3} = -40.0\\;\\text{kN}$ (فشار).',
              solutionEn: '$N_{EF} = -40.0\\;\\text{kN}$ (Compression).',
              solutionLatex: 'N_{EF} = -40.0\\;\\text{kN}\\;(\\text{C})',
            },
            {
              id: 'iw_sa211_s3',
              promptFa: 'گام ۳: کدام عضو در گره پایینی C (که هیچ بار خارجی ندارد) از قانون عضو صفر تبعیت کرده و نیروی محوری صفر دارد؟',
              promptEn: 'Step 3: Which member meeting at unloaded bottom joint C is strictly a zero-force bar?',
              inputType: 'choice',
              optionsFa: ['عضو قائم CF', 'عضو یال پایینی BC', 'عضو قطری مایل BF'],
              optionsEn: ['Vertical post CF', 'Bottom chord BC', 'Diagonal bar BF'],
              correctIndex: 0,
              hintFa: 'در گره C، دو عضو BC و CD افقی و هم‌امتداد هستند و گره بدون بار است؛ عضو سوم عمودی چیست؟',
              hintEn: 'At unloaded joint C, chords BC and CD are collinear; identify the 3rd non-collinear bar.',
              simplerExampleFa: 'شکل T در گره C: ساق عمودی T همیشه صفر است وقتی باری روی C نباشد.',
              simplerExampleEn: 'In a T-shaped unloaded joint, the perpendicular stem carries zero force.',
              deeperNoteFa: 'با $\\sum F_y = 0$ در گره C فوراً داریم $N_{CF} = 0$.',
              deeperNoteEn: '$\\sum F_y = 0$ at joint C directly yields $N_{CF} = 0$.',
              remedialNoteFa: 'قانون ۲ اعضای صفر: ۳ عضو در گره بدون بار که ۲ تایشان هم‌امتدادند $\\implies$ سومی صفر است.',
              remedialNoteEn: 'Rule 2: 3 bars at unloaded joint with 2 collinear $\\implies$ 3rd bar is zero.',
              misconceptions: [
                {
                  matchOptionIndex: 1,
                  feedbackFa: 'عضو BC بخشی از یال کششی پایینی است و نیروی $+20\\;\\text{kN}$ دارد، نه صفر!',
                  feedbackEn: 'Bottom chord BC carries $+20\\;\\text{kN}$ tension to resist span bending!',
                },
                {
                  matchOptionIndex: 2,
                  feedbackFa: 'قطر BF نیروی برشی پنل میانی را حمل می‌کند و اصلاً صفر نیست ($N_{BF} = +28.28\\;\\text{kN}$).',
                  feedbackEn: 'Diagonal BF carries the vertical panel shear ($+28.28\\;\\text{kN}$).',
                },
              ],
              solutionFa: 'عضو قائم CF در گره بدون بار C به دو عضو هم‌امتداد BC و CD عمود است پس $N_{CF} = 0$.',
              solutionEn: 'Vertical post CF is the 3rd non-collinear bar at unloaded joint C, so $N_{CF} = 0$.',
              solutionLatex: 'N_{CF} = 0',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sa211_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'چرا در مدل آرمانی خرپا، اگر باری دقیقاً وسط طول یک عضو (نه روی گره‌ها) وارد شود، معادله $N$ خالص دیگر کافی نیست؟',
          questionEn: 'Why does applying a load mid-span along a truss bar (instead of at a pin joint) invalidate pure axial analysis?',
          optionsFa: [
            'زیرا بار بین گره‌ای در همان عضو نیروی برشی و لنگر خمشی محلی ایجاد می‌کند و عضو به یک تیر-ستون تبدیل می‌شود',
            'زیرا تعداد گره‌ها دو برابر می‌شود',
            'زیرا مدول الاستیسیته فولاد نصف می‌شود',
          ],
          optionsEn: [
            'Because inter-nodal loading induces local bending moment and shear, turning the bar into a beam-column',
            'Because joint count doubles',
            'Because Young modulus halves',
          ],
          correctIndex: 0,
          solutionFa: 'برای اعمال بارهای بین گره‌ای در سقف، تیرهای فرعی بار را فقط به گره‌های خرپا می‌رسانند؛ اگر باری مستقیم روی یال بیفتد باید مثل قاب (خمش + محوری) تحلیل شود.',
          solutionEn: 'Purlins normally transfer roof loads solely to panel joints; direct member loads add local flexure requiring frame analysis.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'روش گره‌ها', termEn: 'Method of Joints', symbol: '∑Fx=0, ∑Fy=0', noteFa: 'جداسازی تک‌تک گره‌ها و حل متوالی حداکثر ۲ مجهول در هر گره.', noteEn: 'Sequential nodal FBD equilibrium solving up to 2 bars per joint.' },
        { termFa: 'روش مقاطع (ریتر)', termEn: 'Method of Sections', symbol: '≤ 3 cuts', noteFa: 'قطع کامل خرپا با یک مقطع و استفاده از لنگر حول تلاقی دو مجهول.', noteEn: 'Free-body slice through at most 3 bars utilizing $\\sum M=0$.' },
        { termFa: 'عضو صفر', termEn: 'Zero-Force Member', symbol: 'N = 0', noteFa: 'عضوی با نیروی صفر تحت بار فعلی که با قواعد گره ۲ و ۳ عضوی تشخیص داده می‌شود.', noteEn: 'Unloaded bar detected by inspection via joint collinearity rules.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 18,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 9,
        ux5: 5,
      },
    },
  },

  f2_frame_analysis: {
    subtopicId: 'f2_frame_analysis',
    facultyId: 'fac02',
    code: 'SA-212',
    titleFa: 'قاب‌های معین، قوس سه‌مفصلی و نمودارهای N-V-M و تغییرشکل در قاب',
    titleEn: 'Determinate Frames, 3-Hinged Arches, Frame N-V-M Diagrams & Deflected Shapes',
    prerequisitesFa: [
      'رسم نمودارهای N-V-M و انحنای خمشی تیرها (SA-210)',
      'شرط معینی قاب صفحه‌ای $D_s = (3m + r) - (3j + c) = 0$ (SA-201)',
    ],
    prerequisitesEn: [
      'Beam N-V-M diagrams & curvature sign convention (SA-210)',
      'Planar frame determinacy $D_s = (3m+r) - (3j+c) = 0$ (SA-201)',
    ],
    learningObjectivesFa: [
      'محاسبه واکنش‌ها در قاب‌های معین طره‌ای و قاب‌های سه‌مفصلی ($r = 4, c = 1 \\Rightarrow D_s = 0$)',
      'تجزیه نیروهای گرهی در گره‌های گوشه (Knee Joints) و رسم دقیق نمودارهای محوری $N$، برشی $V$ و لنگر $M$ روی تیر و ستون',
      'تحلیل قوس‌های سهموی سه‌مفصلی معین و اثبات کاهش شدید لنگر خمشی در مقایسه با تیر ساده هم‌دهانه به‌واسطه رانش افقی $H$',
      'ترسیم شکل تغییرشکل‌یافته کیفی قاب (حفظ زاویه $90^\\circ$ در گره‌های صلب در برابر شکست زاویه در مفصل داخلی)',
      'کنترل مستقل تعادل گره (به‌خصوص گره‌های L و T) و مرزگذاری روشن میان تحلیل مرتبه اول معین با تحلیل نامعین (فاز ۵) و $P\\text{-}\\Delta$ (فاز ۹)',
    ],
    learningObjectivesEn: [
      'Compute support reactions for cantilever and 3-hinged portal frames ($r=4, c=1 \\Rightarrow D_s=0$)',
      'Transfer axial/shear/moment across rigid knee joints to plot complete frame $N\\text{-}V\\text{-}M$ diagrams',
      'Analyze 3-hinged parabolic arches and quantify how horizontal thrust $H = M_{\\text{simple}}/h$ eliminates UDL bending',
      'Sketch frame deflected shapes preserving $90^\\circ$ corner angles at rigid joints while allowing kinks at internal hinges',
      'Audit joint equilibrium and recognize boundaries between Phase 4 1st-order determinate frames, Phase 5 indeterminate frames, and Phase 9 $P\\text{-}\\Delta$',
    ],
    introductionFa:
      'ساختمان‌ها و سوله‌های صنعتی مجموعه‌ای از تیرهای تنها نیستند؛ تیرها و ستون‌ها در گره‌ها به هم وصل شده و «قاب (Frame)» می‌سازند، یا برای پوشاندن دهانه‌های عریض در پل‌ها به شکل منحنی «قوس (Arch)» درمی‌آیند. تفاوت بنیادین قاب و خرپا در «انتقال لنگر در گره‌های صلب» است: در یک گره صلب زاویه بین تیر و ستون پیش و پس از بارگذاری ۹۰ درجه باقی می‌ماند و نیروی برشی ستون به نیروی محوری تیر تبدیل می‌شود! از سوی دیگر در قوس سه‌مفصلی معین ($D_s = 0$)، واکنش افقی تکیه‌گاه‌ها ($H$) بار قائم را به فشار محوری درون منحنی قوس تبدیل می‌کند تا لنگر خمشی به صفر نزدیک شود.',
    introductionEn:
      'Real buildings and bridges form interconnected rigid Frames and curved Arches rather than isolated beams. Unlike pin-connected trusses, rigid frame joints preserve their $90^\\circ$ corner angle under load, transferring bending moments seamlessly while swapping column shear into girder axial compression. Meanwhile, a 3-hinged parabolic arch uses horizontal thrust $H$ to carry uniform loads purely in axial compression with near-zero bending.',
    conceptualExplanationFa: [
      '۱) انتقال نیرو در گره‌های صلب و قرارداد رسم لنگر روی قاب: در یک قاب دوبعدی، باید هم‌زمان ۳ نمودار $N$ (محوری)، $V$ (برشی) و $M$ (خمشی) را برای هر عضو رسم کنیم. یک قاعده طلایی برای رسم $M$ در قاب و پرهیز از ابهام بالا/پایین در ستون‌های عمودی این است که «نمودار لنگر همواره در سمت تار کششی عضو (Tension Side)» رسم شود! در گوشه صلب بین دو عضو ($B$)، لنگر خمشی باید در هر دو عضو تعادل داشته باشد ($M_{BA} + M_{BC} = 0$) و «سمت کششی» (مثلاً وجه بیرونی یا درونی گوشه) به هم پیوسته باشد، در حالی که برش ستون چپ به نیروی محوری فشاری تیر افقی تبدیل می‌شود.',
      '۲) قاب سه‌مفصلی ($r=4, c=1 \\Rightarrow D_s = 0$) و شکل تغییرشکل‌یافته: اگر دو سر ستون‌های قاب مفصلی باشند ($r = 2 + 2 = 4$) و در وسط تیر یک مفصل تاج $C$ بگذاریم ($c = 1$)، قاب با ۴ واکنش مجهول ($A_x, A_y, B_x, B_y$) معین استاتیکی می‌شود! با جدا کردن نیمه راست قاب و لنگرگیری حول مفصل تاج $C$ ($M_C = 0$)، رابطه بین $B_x$ و $B_y$ فوری به دست می‌آید. در ترسیم شکل تغییرشکل‌یافته: در هر گره صلب ($B$ و $D$) دو عضو با هم می‌چرخند ولی زاویه بینشان ۹۰ درجه می‌ماند، اما در مفصل داخلی $C$ هر دو نیمه آزادند زاویه متفاوتی بگیرند (شکست شیب).',
      '۳) قوس سهموی سه‌مفصلی و جادوی رانش افقی $H$: یک قوس سه‌مفصلی با خیز $h$ و دهانه $L$ نیز دقیقاً دارای $r=4, c=1 \\Rightarrow D_s=0$ است. برای قوس هم‌تراز ($y_A = y_B = 0$) تحت بار قائم، لنگر در ارتفاع $y(x)$ از فرمول طلایی $M_{\\text{arch}}(x) = M_{\\text{simple beam}}(x) - H \\cdot y(x)$ به‌دست می‌آید که در آن رانش افقی برابر $H = M_{\\text{simple}}(L/2)/h$ است. شگفتی مکانیک سازه‌ها: چون منحنی لنگر بار گسترده یکنواخت در تیر ساده سهمی درجه ۲ ($\\frac{wx(L-x)}{2}$) است، اگر محور قوس هم سهمی $y(x) = \\frac{4hx(L-x)}{L^2}$ ساخته شود، لنگر در تمام نقاط قوس دقیقاً صفر ($M_{\\text{arch}}(x) \\equiv 0$) و کل بار با فشار محوری خالص منتقل می‌شود! (نکته مرز نقشه راه: قاب‌های نامعین در فاز ۵ و اثر غیرخطی هندسی مرتبه دوم $P\\text{-}\\Delta$ ناشی از بار محوری زیاد ستون‌ها در تغییرمکان جانبی بزرگ در فاز ۹ بررسی خواهند شد).',
    ],
    conceptualExplanationEn: [
      '1) Corner Equilibrium & Tension-Side BMD Plotting: Frame members carry coupled axial ($N$), shear ($V$), and bending ($M$) actions simultaneously. Plotting bending moment diagrams on the **tension fiber side** of every beam and column eliminates vertical-vs-horizontal sign confusion: moment magnitude balances across a 2-member rigid knee ($|M_{BA}|=|M_{BC}|$) with matching tension side, while column shear converts into girder axial force.',
      '2) Three-Hinged Frames & Deflected Shape Rules: A frame with two pinned bases ($r=4$) and one crown hinge $C$ ($c=1$) is statically determinate ($D_s=0$). Writing $\\sum M_C = 0$ on either half yields horizontal thrust reactions immediately. In elastic deflected shapes, rigid joints enforce $90^\\circ$ angle preservation between tangent lines, whereas crown hinges permit sharp slope kinks.',
      '3) Three-Hinged Parabolic Arches & Thrust Cancellation: At any section $(x, y)$ of a level-support 3-hinged arch under vertical gravity loads, bending reduces to $M(x) = M_{\\text{simple}}(x) - H\\cdot y(x)$ where $H = M_{\\text{simple}}(L/2)/h$. Because a UDL produces a parabolic simple-beam BMD, a parabolic arch profile $y(x)=4hx(L-x)/L^2$ cancels bending identically ($M \\equiv 0$), transferring loads purely by axial arch compression! Note: Phase 4 covers 1st-order determinate frames; indeterminate frames follow in Phase 5 and 2nd-order $P\\text{-}\\Delta$ stability in Phase 9.',
    ],
    definitions: [
      {
        termFa: 'گره صلب قاب (Rigid / Moment Joint)',
        termEn: 'Rigid Frame Joint',
        defFa: 'اتصالی که دوران تمام اعضای متصل به آن را یکسان نگه می‌دارد (زاویه ۹۰ درجه حفظ می‌شود) و لنگر خمشی را بین تیر و ستون منتقل می‌کند.',
        defEn: 'Connection preserving original member intersection angles while transferring bending moments across joints.',
      },
      {
        termFa: 'قضیه رسم لنگر در سمت تار کششی',
        termEn: 'Tension-Side BMD Convention',
        defFa: 'قرارداد استاندارد مهندسی که نمودار لنگر ستون و تیر را روی وجه کشیده‌شده عضو رسم می‌کند تا محل میلگرد/تقویت آشکار شود.',
        defEn: 'Drawing frame BMD ordinates on the tension face of each bar so reinforcement placement is unambiguous.',
      },
      {
        termFa: 'رانش افقی قوس ($H$)',
        termEn: 'Horizontal Arch Thrust ($H$)',
        defFa: 'واکنش افقی رو به داخل در پایه‌های قوس که با ایجاد لنگر منفی $-H\\cdot y(x)$، لنگر خمشی بارهای قائم دهانه را خنثی یا به‌شدت کم می‌کند.',
        defEn: 'Inward horizontal base reaction reducing span bending via $-H\\cdot y(x)$ counter-moment.',
      },
    ],
    formulas: [
      {
        nameFa: 'تعادل ۳-مفصلی برای یافتن رانش افقی (مفصل تاج C)',
        nameEn: '3-Hinged Crown Condition for Horizontal Thrust',
        latex: 'M_C = 0 \\implies H = \\frac{M_{\\text{simple}}(x_C)}{h}',
        symbolsFa: '$M_{\\text{simple}}(x_C)$: لنگر تیر ساده هم‌دهانه در مختصات افقی مفصل $C$، $h$: ارتفاع مفصل $C$ از خط پایه تکیه‌گاه‌ها.',
        symbolsEn: '$M_{\\text{simple}}(x_C)$: equivalent simple-beam moment at hinge $C$, $h$: arch/frame rise above base line.',
      },
      {
        nameFa: 'فرمول لنگر خمشی قوس در مقایسه با تیر ساده',
        nameEn: 'Arch vs. Equivalent Simple-Beam Moment',
        latex: 'M_{\\text{arch}}(x) = M_{\\text{simple}}(x) - H\\cdot y(x), \\qquad N_{\\text{arch}}(x) = -\\left(V_{\\text{simple}}(x)\\sin\\alpha + H\\cos\\alpha\\right)',
        symbolsFa: '$y(x)$: ارتفاع خط مرکزی قوس، $\\alpha$: شیب مماس قوس ($\\tan\\alpha = dy/dx$)؛ علامت منفی یعنی فشار محوری.',
        symbolsEn: '$y(x)$: arch centerline ordinate, $\\alpha$: tangent slope angle ($\\tan\\alpha = dy/dx$).',
      },
    ],
    units: [
      { quantityFa: 'رانش افقی قوس / واکنش پایه‌ها ($H, R_x, R_y$)', quantityEn: 'Thrust & Reactions ($H, R$)', siUnit: 'kN', noteFa: 'در قوس‌های دهانه بزرگ بسیار قابل توجه و نیازمند پی رانش‌گیر یا کلاف کششی است', noteEn: 'Requires abutment thrust blocks or tie rods' },
      { quantityFa: 'لنگر گره گوشه قاب ($M_{\\text{knee}}$)', quantityEn: 'Knee Moment ($M$)', siUnit: 'kN·m', noteFa: 'تعادل در گره ۲عضوی: $M_{\\text{col}} + M_{\\text{beam}} = 0$', noteEn: '2-member joint moment equilibrium' },
    ],
    workedExample: {
      titleFa: 'حل کامل قاب سه‌مفصلی ABCDE تحت بار قائم تاج و بار جانبی باد',
      titleEn: 'Complete 3-Hinged Portal Frame Under Crown & Lateral Wind Load',
      givenFa: 'یک قاب سه‌مفصلی متقارن ABCDE با دهانه $L = 12.0\\;\\text{m}$، ارتفاع ستون‌ها $h = 4.0\\;\\text{m}$ و مفصل تاج C در وسط تیر ($x=6.0\\;\\text{m}, y=4.0\\;\\text{m}$) در A و E مفصلی است. بار جانبی $F_h = 24.0\\;\\text{kN}$ رو به راست در گره B$(0,4)$ و بار قائم $P = 40.0\\;\\text{kN}$ رو به پایین در مفصل تاج C$(6,4)$ وارد می‌شود.',
      givenEn: 'A 3-hinged portal frame ABCDE ($L=12.0\\;\\text{m}, h=4.0\\;\\text{m}$, crown hinge C at $(6,4)$, pinned bases A and E) carries lateral load $F_h=24.0\\;\\text{kN}$ rightward at B$(0,4)$ and vertical load $P=40.0\\;\\text{kN}$ downward at C$(6,4)$.',
      steps: [
        {
          fa: 'گام ۱: واکنش‌های قائم از تعادل کل قاب ($\\sum M_A = 0$ و $\\sum F_y = 0$)',
          en: 'Step 1: Global vertical reactions ($\\sum M_A=0, \\sum F_y=0$)',
          latex: 'E_y(12) - 24(4) - 40(6) = 0 \\implies E_y = 28.0\\;\\text{kN}\\;(\\uparrow),\\qquad A_y = 40 - 28 = 12.0\\;\\text{kN}\\;(\\uparrow)',
        },
        {
          fa: 'گام ۲: جداسازی نیمه راست CDE و لنگرگیری حول مفصل C ($M_C = 0$) برای یافتن $E_x$ و $A_x$',
          en: 'Step 2: Isolate right half CDE and take $\\sum M_C = 0$ for horizontal thrusts',
          latex: 'E_y(6) + E_x(4) = 0 \\implies E_x = -\\frac{28(6)}{4} = -42.0\\;\\text{kN}\\;(\\leftarrow),\\qquad A_x = -24 - (-42) = +18.0\\;\\text{kN}\\;(\\rightarrow)',
        },
        {
          fa: 'گام ۳: کنترل مستقل روی نیمه چپ ABC ($\\sum M_C^{\\text{left}} = 0$) و نیروهای سر ستون B و D',
          en: 'Step 3: Independent left-half $\\sum M_C$ check and member peak knee moments',
          latex: 'A_x(4) - A_y(6) = 18(4) - 12(6) = 72 - 72 = 0,\\quad M_B = 18(4) = 72.0\\;\\text{kN}\\cdot\\text{m},\\quad M_D = 42(4) = 168.0\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: واکنش‌ها $A_x=+18, A_y=+12, E_x=-42, E_y=+28\\;\\text{kN}$؛ نیروی فشاری ستون راست $-28\\;\\text{kN}$ و ستون چپ $-12\\;\\text{kN}$؛ بیشینه لنگر در گره D برابر $168.0\\;\\text{kN}\\cdot\\text{m}$ (کشش در تار بیرونی ستون و بالایی تیر راست) است. در آزمایشگاه تب ۳ با $L=12, h=4, P=40, F_h=24$ کلیک و تایید کنید!',
      answerEn: 'Answer: $A=(+18, 12)\\;\\text{kN}, E=(-42, 28)\\;\\text{kN}$; knee moments $M_B=72.0, M_D=168.0\\;\\text{kN}\\cdot\\text{m}$ with exact left-half $\\sum M_C=0$ check.',
    },
    diagramType: 'struct_det_frame_arch',
    diagramCaptionFa: 'مقایسه قاب سه‌مفصلی تحت بار جانبی و قوس سه‌مفصلی معین ($r=4, c=1 \\Rightarrow D_s=0$) با نمایش رانش افقی $H$ و صفر بودن لنگر در مفصل تاج $C$.',
    diagramCaptionEn: 'Determinate 3-hinged portal frame vs. 3-hinged arch ($r=4,c=1 \\Rightarrow D_s=0$) illustrating crown hinge $M_C=0$ and horizontal thrust $H$.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'سازه پل و اعضای ترکیبی قاب-قوس تحت فشار محوری و خمش',
        titleEn: 'Real Civil Bridge Structure Combining Frame & Arch Axial-Flexural Members',
        captionFa: 'در پل‌های واقعی، انتقال هم‌زمان نیروی محوری، برش و لنگر در گره‌ها و پایه‌های رانش‌گیر طراحی مقطع را تعیین می‌کند.',
        captionEn: 'Real civil bridge deck, piers, and arches transferring coupled axial, shear, and bending actions.',
        kind: 'field_photo',
      },
    ],
    commonMistakesFa: [
      'گذاشتن جهت اشتباه برای $E_x$ هنگام لنگرگیری حول مفصل تاج C در نیمه راست قاب سه‌مفصلی (که منجر به خطای علامت در گام تعادل کل $\\sum F_x$ می‌شود).',
      'فراموش کردن تبدیل «برش انتهای ستون» به «نیروی محوری تیر متصل به آن» هنگام بستن جسم آزاد گره گوشه.',
      'رسم شکست زاویه تیز در گره‌های صلب (زاویه بین تیر و ستون در گره صلب هنگام خمش ثابت ۹۰ درجه می‌ماند و کل گره با هم دوران می‌کند).',
    ],
    commonMistakesEn: [
      'Misidentifying the sign of horizontal thrust $E_x$ in right-half $\\sum M_C=0$, corrupting knee moments.',
      'Forgetting that column shear at a 90° knee becomes girder axial compression/tension.',
      'Drawing a hinged angle change at a rigid knee joint in the deflected shape (90° corner angle must be preserved).',
    ],
    practicalNotesFa: [
      'تحلیل این بخش از نوع «مرتبه اول معین ($D_s = 0$)» است. در قاب‌های واقعی ساختمان‌های چندطبقه که گره‌های صلب و پایه‌های متعدد دارند ($D_s > 0$) از روش‌های فاز ۵ و ۷ استفاده می‌کنیم، و در ستون‌های لاغر با دریفت بالا اثر $P\\text{-}\\Delta$ (فاز ۹) کنترل می‌شود.',
      'برای اجرای قوس سه‌مفصلی روی خاک سست، باید دو پایه را با یک «کلاف کششی (Tie Rod)» در تراز زمین به هم بست تا رانش افقی $H$ پی‌ها را از هم باز نکند.',
    ],
    practicalNotesEn: [
      'Phase 4 strictly addresses 1st-order determinate frames ($D_s=0$); indeterminate frames appear in Phase 5/7 and geometric $P\\text{-}\\Delta$ amplification in Phase 9.',
      'On weak soils, 3-hinged arches require bottom tie rods or heavy thrust abutments to carry horizontal force $H$ safely.',
    ],
    exercises: [
      {
        id: 'ex_sa212_1',
        questionFa: 'چرا در یک قوس سهموی سه‌مفصلی ($y(x) = \\frac{4hx(L-x)}{L^2}$) با تکیه‌گاه‌های هم‌تراز، اگر فقط بار گسترده یکنواخت $w$ در کل دهانه باشد، لنگر خمشی در سرتاسر قوس صفر می‌شود؟',
        questionEn: 'Why does a 3-hinged parabolic arch under full-span uniform load $w$ have identically zero bending moment everywhere?',
        solutionFa: 'زیرا در تیر ساده هم‌دهانه $M_{\\text{simple}}(x) = \\frac{w}{2}x(L-x)$ و در مفصل تاج $H = \\frac{wL^2}{8h}$ است؛ با ضرب $H \\cdot y(x) = \\frac{wL^2}{8h}\\cdot\\frac{4hx(L-x)}{L^2} = \\frac{w}{2}x(L-x)$ دو عبارت کاملاً یکدیگر را خنثی کرده و $M_{\\text{arch}}(x) \\equiv 0$ می‌شود.',
        solutionEn: '$M_{\\text{simple}}(x)=\\frac{w}{2}x(L-x)$ matches $H\\cdot y(x)=\\frac{wL^2}{8h}\\frac{4hx(L-x)}{L^2}$ identically at every coordinate $x$, yielding $M_{\\text{arch}}(x) \\equiv 0$.',
        solutionLatex: 'M_{\\text{arch}}(x) = \\frac{w}{2}x(L-x) - \\left(\\frac{wL^2}{8h}\\right)\\frac{4hx(L-x)}{L^2} \\equiv 0',
      },
      {
        id: 'ex_sa212_2',
        questionFa: 'در یک قاب معین طره‌ای L-شکل (ستون عمودی AB گیردار در A به ارتفاع ۴ متر و تیر افقی BC به طول ۵ متر تحت بار متمرکز انتهایی $P=20\\;\\text{kN}$ در C)، نیروی محوری ستون و برش ستون چند است؟',
        questionEn: 'For a determinate cantilever L-frame (vertical column AB height $4\\;\\text{m}$ fixed at A, girder BC length $5\\;\\text{m}$ with tip load $P=20\\;\\text{kN}$ at C), find column axial force and column shear.',
        solutionFa: 'بدون بار افقی، $A_x = 0$ و $A_y = +20\\;\\text{kN}$ پس نیروی محوری ستون AB برابر $N = -20.0\\;\\text{kN}$ (فشار) و برش ستون صفر است ($V_{AB} = 0$)؛ در حالی که کل ستون لنگر ثابت $M = 20 \\times 5 = 100.0\\;\\text{kN}\\cdot\\text{m}$ (کشش در وجه راست/خارجی ستون) را حمل می‌کند!',
        solutionEn: 'With no horizontal load, column AB carries uniform compression $N=-20.0\\;\\text{kN}$, zero shear ($V_{AB}=0$), and constant bending moment $M=100.0\\;\\text{kN}\\cdot\\text{m}$ along its full $4\\;\\text{m}$ height.',
      },
    ],
    summaryFa:
      'تحلیل قاب معین و قوس سه‌مفصلی با تفکیک مفصل تاج ($M_C=0$)، کنترل تعادل در گره‌های گوشه، رسم نمودار لنگر روی تار کششی اعضا و درک کاهش شدید لنگر خمشی قوس توسط رانش افقی $H$ به نتیجه دقیق می‌رسد.',
    summaryEn:
      'Solving determinate frames and 3-hinged arches via crown release ($M_C=0$), knee-joint transfer, tension-side BMDs, and thrust reduction $H\\cdot y(x)$ builds the direct bridge to indeterminate analysis.',
    references: [
      'Hibbeler, R. C. Structural Analysis, Chapter 4 & Chapter 5 (Arches and Frames).',
      'Kassimali, A. Structural Analysis, Chapter 5 & Chapter 6.',
      'Timoshenko, S. P., & Young, D. H. Theory of Structures (Three-Hinged Arches).',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: '2026-11-28',
      standardDisclaimerFa:
        'تحلیل این درسنامه بر پایه تعادل مرتبه اول خطی قاب و قوس معین ($D_s=0$) است؛ اثر نامعینی و تغییرمکان جانبی بزرگ $P\\text{-}\\Delta$ در فازهای ۵ و ۹ و کنترل طراحی آیین‌نامه‌ای در بخش‌های طراحی انجام می‌شوند.',
      standardDisclaimerEn:
        'Covers 1st-order linear determinate frames and arches ($D_s=0$); indeterminate frames (Phase 5), $P\\text{-}\\Delta$ effects (Phase 9), and code checks reside in their respective stages.',
      interactiveSandboxType: 'determinate_beams_trusses',
      interactiveSandboxDefaultTab: 'frame_arch',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sa212_knee',
          conceptFa: 'تبدیل برش به نیروی محوری در گره گوشه ۹۰ درجه',
          conceptEn: 'Shear-to-Axial Swap at 90-Degree Knee Joints',
          quickCheckFa: 'اگر در ستون عمودی چپ واکنش افقی تکیه‌گاه $A_x = +18\\;\\text{kN}$ به راست باشد و بار افقی دیگری روی تیر نباشد، آیا تیر افقی در فشار است یا کشش؟',
          quickCheckEn: 'If left pin reaction $A_x = +18\\;\\text{kN}$ pushes right on column AB with no other horizontal force on the column, is girder BC in compression or tension?',
          remedialTitleFa: 'مرور سریع: تعادل گره گوشه B',
          remedialTitleEn: 'Quick Refresher: Knee Joint B FBD',
          remedialBodyFa:
            'وقتی نیروی افقی روی تیر به سمت چپ از گره می‌گذرد یا ستون با نیروی $18\\;\\text{kN}$ گره B را به راست فشار می‌دهد، تیر برای تعادل افقی باید به سمت داخل گره فشار وارد کند پس در فشار است ($N = -18\\;\\text{kN}$ یا بسته به بار باد $F_h$ جمع جبری می‌گیریم). همیشه FBD خود گره B را جدا بکشید!',
          remedialBodyEn:
            'Always isolate knee joint B as a small FBD: horizontal column shear entering B pushes onto the girder axis, requiring equal opposite axial girder force for $\\sum F_x=0$.',
          remedialLatex: '\\sum F_{x,\\text{joint }B} = V_{\\text{col}} + N_{\\text{beam}} = 0',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'در یک ساختار سه‌مفصلی با ارتفاع مفصل تاج $h$ در وسط دهانه $L$، معادله لنگر کل نیمه راست حول C بدون بار متمرکز روی ستون عبارت است از $B_y(L/2) - M_{\\text{load, right}} - H\\cdot h = 0$ که از جمع با لنگر تیر ساده هم‌دهانه مستقیماً $H = M_{\\text{simple}}(L/2)/h$ نتیجه می‌شود.',
          derivationEn:
            'Moment equilibrium of half-arch CB about crown hinge C where $M_C=0$ directly yields $H\\cdot h = M_{\\text{simple}}(x_C)$.',
          assumptionsFa: ['تکیه‌گاه‌های A و B هم‌تراز هستند', 'فقط بارهای قائم روی دهانه وارد می‌شوند'],
          assumptionsEn: ['Level hinge supports A and B', 'Purely vertical loads for $H=M/h$ shortcut'],
          limitationsFa: ['اگر تکیه‌گاه‌ها هم‌ارتفاع نباشند (Skew Arch)، لنگر حول C شامل ضربدر ارتفاع اختلاف پایه $H\\Delta h$ نیز می‌شود'],
          limitationsEn: ['Inclined/unequal abutment elevations add an extra $H\\Delta y$ term into $\\sum M_C=0$'],
          standardBasis: 'Three-Hinged Arch Statics',
        },
      ],
      physicalInterpretationFa:
        'فلسفه قوس سه‌مفصلی این است که مصالحی مانند سنگ، آجر و بتن در «فشار» بسیار قوی اما در «کشش خمشی» ضعیف‌اند. تبدیل بار به فشار محوری از طریق شکل سهموی قوس باعث شده پل‌های سنگی و بتنی باستانی و مدرن با ضخامت بسیار کم دهانه‌های عظیم را بدون فولاد کششی سنگین تحمل کنند.',
      physicalInterpretationEn:
        'Masonry and concrete excel in compression and fail easily in tension; parabolic arch geometry aligns the thrust line with the centerline, letting thin stone or concrete ribs bridge huge spans nearly free of flexural tension.',
      methodComparisonFa:
        'در قاب معین سه‌مفصلی (مثل سوله‌های سبک معین)، مزیت بزرگ مصونیت در برابر نشست پی است؛ اما قاب صلب نامعین (دوسرمفصلی بدون مفصل تاج یا دوسرگیردار) دارای جابه‌جایی جانبی کمتر و لنگرهای متعادل‌تر است که در فاز ۵ تحلیل می‌شود.',
      methodComparisonEn:
        'A 3-hinged portal frame is determinate and immune to support settlement, whereas a 2-hinged or fixed-base portal frame (Phase 5) achieves substantially higher lateral stiffness and smaller mid-girder deflection.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): قاب طره‌ای معین L-شکل با رسم N-V-M در ستون و تیر',
          levelEn: 'Example 1 (Basic): Determinate Cantilever L-Frame N-V-M & Knee Check',
          standardBasisFa: 'مبنای تعادل قاب طره‌ای معین ($r=3, m=2 \\Rightarrow D_s=0$)',
          standardBasisEn: 'Determinate cantilever frame equilibrium',
          titleFa: 'قاب طره L-شکل ($h=4\\;\\text{m}, L=5\\;\\text{m}$) با بار انتهایی $P=20\\;\\text{kN}$',
          titleEn: 'Cantilever L-Frame ($h=4\\;\\text{m}, L=5\\;\\text{m}$) Under Tip Load $P=20\\;\\text{kN}$',
          givenFa: 'ستون AB ($4\\;\\text{m}$) در A گیردار است و به تیر افقی BC ($5\\;\\text{m}$) در گره صلب B متصل است. بار قائم $P=20\\;\\text{kN}$ در نوک آزاد C وارد می‌شود.',
          givenEn: 'Vertical column AB ($4\\;\\text{m}$, fixed at A) connects rigidly at B to girder BC ($5\\;\\text{m}$) carrying $P=20\\;\\text{kN}$ downward at C.',
          assumptionsFa: ['تکیه‌گاه A گیردار صلب', 'اتصال B صلب ۹۰ درجه'],
          assumptionsEn: ['Fixed base at A', '90° rigid joint at B'],
          steps: [
            {
              fa: 'گام ۱: نمودار نیروهای تیر BC ($x$ از B تا C)',
              en: 'Step 1: Girder BC internal forces',
              latex: 'N_{BC} = 0,\\quad V_{BC} = +20.0\\;\\text{kN},\\quad M_{BC}(x) = -20(5 - x)\\;\\text{kN}\\cdot\\text{m}\\;(\\text{at B: } 100\\;\\text{top tension})',
            },
            {
              fa: 'گام ۲: انتقال به ستون AB و تعادل گره B',
              en: 'Step 2: Column AB actions transferred through rigid knee B',
              latex: 'N_{AB} = -20.0\\;\\text{kN}\\;(\\text{C}),\\quad V_{AB} = 0,\\quad M_{AB} = 100.0\\;\\text{kN}\\cdot\\text{m}\\;(\\text{outer right tension})',
            },
          ],
          answerFa: 'پاسخ: لنگر $100.0\\;\\text{kN}\\cdot\\text{m}$ در گره صلب B از وجه بالایی تیر به وجه بیرونی (راست) ستون دور می‌زند؛ زاویه $90^\\circ$ گره حفظ شده و نوک C به پایین و راست تغییرمکان می‌دهد.',
          answerEn: 'Answer: The $100.0\\;\\text{kN}\\cdot\\text{m}$ bending moment wraps cleanly from top tension on girder BC to right-face tension on column AB.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): قاب سه‌مفصلی معین تحت بار جانبی و بار تاج',
          levelEn: 'Example 2 (Intermediate): 3-Hinged Portal Frame Under Crown + Wind Load',
          standardBasisFa: 'مفصل تاج $M_C = 0$ و تعادل افقی/قائم',
          standardBasisEn: '3-Hinged crown release statics',
          titleFa: 'قاب سه‌مفصلی ABCDE ($L=12\\;\\text{m}, h=4\\;\\text{m}$) با $P=40, F_h=24\\;\\text{kN}$',
          titleEn: '3-Hinged Frame ($L=12\\;\\text{m}, h=4\\;\\text{m}$) with $P=40, F_h=24\\;\\text{kN}$',
          givenFa: 'مشخصات قاب مثال حل‌شده بالا: $L=12\\;\\text{m}, h=4\\;\\text{m}, P=40\\;\\text{kN}, F_h=24\\;\\text{kN}$.',
          givenEn: 'Same portal geometry ($L=12\\;\\text{m}, h=4\\;\\text{m}, P=40\\;\\text{kN}, F_h=24\\;\\text{kN}$) as interactive Tab 3.',
          assumptionsFa: ['پایه‌های مفصلی A و E بدون مقاومت لنگری', 'تیر و ستون منشوری'],
          assumptionsEn: ['Pinned bases at A and E', 'Prismatic members'],
          steps: [
            {
              fa: 'گام ۱: واکنش‌های پایه',
              en: 'Step 1: Support reactions',
              latex: 'A_x=+18.0,\\; A_y=+12.0,\\; E_x=-42.0,\\; E_y=+28.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: لنگر سر ستون‌ها و نیروی محوری تیر افقی (دقت در $F_h$ سر گره B!)',
              en: 'Step 2: Knee moments & girder axial compression',
              latex: 'M_B=72.0\\;\\text{kN}\\cdot\\text{m},\\quad M_D=168.0\\;\\text{kN}\\cdot\\text{m},\\quad N_{\\text{girder}}=E_x=-42.0\\;\\text{kN}\\;(\\text{C})',
            },
          ],
          answerFa: 'نکته جالب: در گره B نیروی $A_x=+18$ و باد $F_h=+24$ با هم جمع شده و تمام طول تیر افقی BC-CD را تحت فشار محوری یکنواخت $-42.0\\;\\text{kN}$ می‌گذارند!',
          answerEn: 'Note how $A_x=+18$ and lateral load $F_h=+24$ combine at B to put the entire girder in $-42.0\\;\\text{kN}$ compression.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته): مقایسه کمی قوس سهموی سه‌مفصلی با تیر ساده زیر بار ترکیبی $w+P$',
          levelEn: 'Example 3 (Advanced): Parabolic 3-Hinged Arch vs. Simple Beam Under $w + P$',
          standardBasisFa: 'فرمول قوس $M_{\\text{arch}} = M_{\\text{simple}} - H y(x)$',
          standardBasisEn: 'Arch moment cancellation theorem',
          titleFa: 'قوس سهموی سه‌مفصلی $L=20\\;\\text{m}, h=5\\;\\text{m}$ تحت $w=10\\;\\text{kN/m}$ و بار تاج $P=40\\;\\text{kN}$',
          titleEn: 'Parabolic 3-Hinged Arch ($L=20\\;\\text{m}, h=5\\;\\text{m}$) Under $w=10\\;\\text{kN/m}$ & $P=40\\;\\text{kN}$',
          givenFa: 'قوس سهموی $y(x)=\\frac{4hx(L-x)}{L^2}$ با $L=20\\;\\text{m}$ و $h=5\\;\\text{m}$ دارای بار گسترده $w=10\\;\\text{kN/m}$ و بار متمرکز تاج $P=40\\;\\text{kN}$ است. رانش افقی $H$ و لنگر ربع دهانه ($x=5\\;\\text{m}$) را با تیر ساده مقایسه کنید.',
          givenEn: 'A parabolic 3-hinged arch ($L=20\\;\\text{m}, h=5\\;\\text{m}$) carries UDL $w=10\\;\\text{kN/m}$ plus crown load $P=40\\;\\text{kN}$. Compare horizontal thrust $H$ and quarter-span moment ($x=5\\;\\text{m}$) with a simple beam.',
          assumptionsFa: ['تکیه‌گاه‌ها هم‌تراز ($y_A = y_B = 0$)', 'قوس سهموی خالص با تئوری مرتبه اول'],
          assumptionsEn: ['Level supports A and B', 'First-order parabolic centerline'],
          steps: [
            {
              fa: 'گام ۱: لنگر وسط تیر ساده معادل و رانش افقی $H$',
              en: 'Step 1: Equivalent simple-beam midspan moment & arch thrust $H$',
              latex: 'M_{\\text{simple,mid}} = \\frac{10(20)^2}{8} + \\frac{40(20)}{4} = 500 + 200 = 700\\;\\text{kN}\\cdot\\text{m} \\implies H = \\frac{700}{5} = 140.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: لنگر ربع دهانه در $x=5\\;\\text{m}$ ($y(5)=0.75h = 3.75\\;\\text{m}$)',
              en: 'Step 2: Quarter-span moment at $x=5\\;\\text{m}$ ($y=3.75\\;\\text{m}$)',
              latex: 'R_{Ay} = 120\\;\\text{kN},\\quad M_{\\text{simple}}(5)=120(5)-\\frac{10(25)}{2}=475\\;\\text{kN}\\cdot\\text{m} \\implies M_{\\text{arch}}(5)=475 - 140(3.75) = -50.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ حیرت‌انگیز: در تیر ساده حداکثر لنگر $700\\;\\text{kN}\\cdot\\text{m}$ بود، اما در قوس سه‌مفصلی به‌کمک رانش $H=140\\;\\text{kN}$ لنگر تاج به صفر و حداکثر لنگر ربع دهانه فقط به $-50.0\\;\\text{kN}\\cdot\\text{m}$ (بیش از ۹۲٪ کاهش لنگر!) افت کرد.',
          answerEn: 'Answer: Peak bending drops by $>92\\%$ from $700.0\\;\\text{kN}\\cdot\\text{m}$ (simple beam) to just $-50.0\\;\\text{kN}\\cdot\\text{m}$ at quarter-span thanks to $H=140.0\\;\\text{kN}$ thrust.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sa212_arch_ties',
          titleFa: 'نیاز حیاتی به کلاف کششی زیر عرشه یا پی رانش‌گیر در پل‌های قوسی سه‌مفصلی',
          titleEn: 'Tied-Arch Tension Decks vs. Abutment Thrust Blocks in Bridge Engineering',
          contextFa: 'طراحی مفهومی پل‌های قوسی دهانه بلند',
          contextEn: 'Real Arch Bridge Bearing & Soil Interaction',
          isHypothetical: false,
          standardBasis: 'اصول مکانیک قوس‌های سه‌مفصلی در پل‌سازی',
          problemFa:
            'قوس دهانه ۲۰ تا ۸۰ متری با رانش افقی عظیم $H$ لنگر خود را نزدیک صفر می‌کند، اما همین نیروی $H$ اگر روی خاک رس نرم بیفتد پایه‌ها را به بیرون می‌راند و مفصل تاج را فرومی‌ریزد.',
          problemEn:
            'Long-span arches slash bending via large thrust $H$, yet pushing $H$ horizontally into soft clay piers spreads supports outward.',
          solutionSummaryFa:
            'در بستر سنگی، پی مایل سنگ‌شکن نیرو را می‌گیرد؛ در بستر نرم شهری، خود عرشه پل به‌صورت یک «تیر کششی (Bowstring / Tied Arch)» دو پای قوس را به هم می‌دوزد تا واکنش خارجی روی پی قائم خالص شود.',
          solutionSummaryEn:
            'On rock abutments, angled footings resist $H$; on soft soils, a tied-arch deck balances $H$ internally as axial tension so foundations see purely vertical loads.',
          lessonsLearnedFa: [
            'کاهش لنگر در قوس رایگان نیست؛ هزینه آن ایجاد نیروی محوری فشاری در دنده قوس و نیروی افقی $H$ در تکیه‌گاه است.',
          ],
          lessonsLearnedEn: [
            'Arch moment reduction trades flexural stress for high axial thrust requiring secure horizontal restraint.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sa212_arch_frame',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی گام‌به‌گام: محاسبه رانش افقی قوس و لنگر گره قاب سه‌مفصلی',
          titleEn: 'Guided Practice: 3-Hinged Arch Thrust & Frame Knee Equilibrium',
          contextFa:
            'یک قوس سهموی سه‌مفصلی متقارن با دهانه $L = 16.0\\;\\text{m}$ و ارتفاع تاج $h = 4.0\\;\\text{m}$ صرفاً تحت بار گسترده یکنواخت $w = 12.0\\;\\text{kN/m}$ در کل دهانه قرار دارد ($P = 0$).',
          contextEn:
            'A symmetric 3-hinged parabolic arch ($L = 16.0\\;\\text{m}$, rise $h = 4.0\\;\\text{m}$) carries purely uniform vertical load $w = 12.0\\;\\text{kN/m}$ ($P = 0$).',
          steps: [
            {
              id: 'iw_sa212_s1',
              promptFa: 'گام ۱: واکنش قائم در هر تکیه‌گاه ($R_{Ay} = R_{By}$) بر حسب $\\text{kN}$ چقدر است؟',
              promptEn: 'Step 1: Find vertical support reaction $R_{Ay} = R_{By}$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 96,
              tolerance: 0.5,
              hintFa: 'کل بار برابر $wL = 12 \\times 16$ است که بین دو پایه مساوی تقسیم می‌شود.',
              hintEn: 'Symmetric load $wL = 12(16)$ splits equally between supports.',
              simplerExampleFa: '$R_{Ay} = wL/2 = 12(16)/2$.',
              simplerExampleEn: '$R_{Ay} = wL/2$.',
              deeperNoteFa: 'با وجود وجود مفصل تاج، چون بار متقارن است برش در مفصل تاج $V_C = 0$ است.',
              deeperNoteEn: 'By symmetry, crown hinge shear $V_C = 0$.',
              remedialNoteFa: '$R_{Ay} = 12 \\times 16 / 2$.',
              remedialNoteEn: '$R_{Ay} = wL/2$.',
              misconceptions: [
                {
                  matchValue: 192,
                  feedbackFa: 'عدد ۱۹۲ مجموع کل بار است؛ هر پایه نصف این مقدار را حمل می‌کند.',
                  feedbackEn: '$192$ is the total load; each support carries half.',
                },
              ],
              solutionFa: '$R_{Ay} = R_{By} = \\frac{12\\times 16}{2} = 96.0\\;\\text{kN}$.',
              solutionEn: '$R_{Ay} = 96.0\\;\\text{kN}$.',
              solutionLatex: 'R_{Ay} = R_{By} = 96.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa212_s2',
              promptFa: 'گام ۲: مقدار رانش افقی در پایه‌های قوس ($H = \\frac{wL^2}{8h}$) بر حسب $\\text{kN}$ چند است؟',
              promptEn: 'Step 2: Calculate horizontal arch thrust $H = \\frac{wL^2}{8h}$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 96,
              tolerance: 0.5,
              hintFa: 'ابتدا $M_{\\text{simple}} = \\frac{12(16)^2}{8} = 384\\;\\text{kN}\\cdot\\text{m}$ و سپس بر $h=4\\;\\text{m}$ تقسیم کنید.',
              hintEn: 'Divide $M_{\\text{simple}} = wL^2/8 = 384\\;\\text{kN}\\cdot\\text{m}$ by rise $h = 4\\;\\text{m}$.',
              simplerExampleFa: 'قوس هرچه کوتاه‌تر (خیز $h$ کمتر) باشد رانش افقی $H$ بزرگ‌تر می‌شود!',
              simplerExampleEn: 'Shallower rise $h$ increases horizontal thrust $H$.',
              deeperNoteFa: 'از تعادل نیمه چپ حول C: $96(8) - (12\\times 8)(4) - H(4) = 0 \\implies 768 - 384 - 4H = 0 \\implies H = 96\\;\\text{kN}$.',
              deeperNoteEn: '$\\sum M_C=0$ on left half: $96(8) - 96(4) - 4H = 0 \\implies H = 96.0\\;\\text{kN}$.',
              remedialNoteFa: '$H = M_{\\text{simple,mid}} / h$.',
              remedialNoteEn: '$H = (wL^2/8)/h$.',
              misconceptions: [
                {
                  matchValue: 384,
                  feedbackFa: 'فراموش کردید لنگر ۳۸۴ را بر ارتفاع تاج قوس $h = 4\\;\\text{m}$ تقسیم کنید!',
                  feedbackEn: 'You computed $M_{\\text{simple}} = 384$ without dividing by rise $h = 4\\;\\text{m}$.',
                },
              ],
              solutionFa: '$H = \\frac{12(256)}{8 \\times 4} = 96.0\\;\\text{kN}$.',
              solutionEn: '$H = 384 / 4 = 96.0\\;\\text{kN}$.',
              solutionLatex: 'H = \\frac{wL^2}{8h} = \\frac{384}{4} = 96.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa212_s3',
              promptFa: 'گام ۳: با توجه به سهموی بودن قوس و بار یکنواخت خالص، لنگر خمشی در ربع دهانه ($x=4\\;\\text{m}$) چند است؟',
              promptEn: 'Step 3: For this parabolic arch under pure UDL, what is the bending moment at quarter-span ($x=4\\;\\text{m}$)?',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 0,
              tolerance: 0.2,
              hintFa: 'ارتفاع قوس در ربع دهانه همیشه $0.75h = 3.0\\;\\text{m}$ است؛ مقایسه کنید $M_{\\text{simple}}(4) - H(3)$ چند می‌شود.',
              hintEn: 'At $x=4\\;\\text{m}$, $y=3.0\\;\\text{m}$; compute $M_{\\text{simple}}(4) - 96(3)$.',
              simplerExampleFa: '$96(4) - 12(16)/2 = 384 - 96 = 288$ منهای $96(3) = 288$.',
              simplerExampleEn: '$M_{\\text{simple}}(4) = 288$ minus $H\\cdot y = 96(3) = 288$.',
              deeperNoteFa: 'کل لنگر خمشی صفر است و بار به صورت فشار محوری خالص به پایه منتقل می‌شود.',
              deeperNoteEn: 'Pure compression arch action ($M \\equiv 0$).',
              remedialNoteFa: '$M_{\\text{arch}}(x) = M_{\\text{simple}}(x) - H\\cdot y(x)$.',
              remedialNoteEn: '$M_{\\text{arch}} = M_{\\text{simple}} - Hy$.',
              misconceptions: [
                {
                  matchValue: 288,
                  feedbackFa: '۲۸۸ لنگر تیر ساده بدون قوس است! اثر کاهشی رانش افقی ($-H \\cdot y = -96 \\times 3 = -288$) را کم نکرده‌اید.',
                  feedbackEn: '$288$ is the simple-beam moment before subtracting horizontal thrust counter-moment $-H\\cdot y$!',
                },
              ],
              solutionFa: '$M_{\\text{arch}}(4) = 288.0 - 96.0(3.0) = 0.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$M_{\\text{arch}}(4) = 288.0 - 288.0 = 0.0\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: 'M_{\\text{arch}}(4) = 288 - 288 = 0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sa212_q1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'هنگام رسم شکل تغییرشکل‌یافته یک قاب معین دارای «گره صلب B» و «مفصل تاج C»، کدام عبارت درست است؟',
          questionEn: 'When sketching the deflected shape of a determinate frame with rigid knee B and crown hinge C, which statement is true?',
          optionsFa: [
            'زاویه $90^\\circ$ بین تیر و ستون در گره صلب B حفظ می‌شود ولی در مفصل C شکست زاویه رخ می‌دهد',
            'زاویه گره صلب B باز می‌شود ولی در C پیوسته می‌ماند',
            'هیچ تغییر زاویه‌ای در هیچ نقطه قاب مجاز نیست',
          ],
          optionsEn: [
            'Rigid knee B preserves its $90^\\circ$ corner angle while hinge C exhibits a sharp slope kink',
            'Knee B opens freely while hinge C stays smooth',
            'No slope change is allowed anywhere',
          ],
          correctIndex: 0,
          solutionFa: 'تداوم چرخش گره صلب ($\\theta_{\\text{col}} = \\theta_{\\text{beam}}$) زاویه ۹۰ درجه را حفظ می‌کند، در حالی که مفصل داخلی اجازه چرخش مستقل دو قطعه را می‌دهد.',
          solutionEn: 'Rigid joints enforce equal end rotations (preserving 90° angles), whereas internal hinges allow independent rotations.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'گره صلب (قاب)', termEn: 'Rigid Frame Joint', symbol: 'θi = θj', noteFa: 'گره منتقل‌کننده لنگر با حفظ زاویه ۹۰ درجه میان اعضا.', noteEn: 'Moment-resisting corner preserving member intersection angles.' },
        { termFa: 'رانش افقی قوس', termEn: 'Arch Thrust', symbol: 'H = M/h', noteFa: 'واکنش افقی پایه‌های قوس که لنگر بارهای قائم را کاهش می‌دهد.', noteEn: 'Horizontal base reaction offsetting span bending.' },
        { termFa: 'نمودار سمت تار کششی', termEn: 'Tension-Side BMD', symbol: 'σ_t side', noteFa: 'رسم لنگر قاب روی وجه کشیده‌شده برای تیرها و ستون‌ها.', noteEn: 'Plotting bending moments consistently on each member tension side.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_timoshenko_stability'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 18,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 9,
        ux5: 5,
      },
    },
  },
};
