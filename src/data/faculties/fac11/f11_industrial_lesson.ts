import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 4 Complete Pedagogical Rewrite
 * Lesson: Industrial Structures — Crane Load Path, 2-Wheel Runway Girder (Barré), Fatigue & Serviceability (CE-995)
 */
export const F11_INDUSTRIAL_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_industrial',
  facultyId: 'fac11',
  code: 'CE-995',
  titleFa: 'سازه‌های صنعتی، سوله‌های قاب صلب، مسیر بار جرثقیل سقفی و تحلیل تیر حمال جرثقیل (مقاومت، خستگی و خیز)',
  titleEn: 'Industrial Structures: Portal Frames, Overhead Crane Load Path & Runway Girder Strength, Fatigue & Deflection',
  prerequisitesFa: [
    'تیرورق، کمانش جانبی–پیچشی و خستگی فولاد (دانشکده ۶)',
    'خطوط تأثیر و بارهای متحرک (دانشکده ۲)',
  ],
  prerequisitesEn: [
    'Plate girders, lateral-torsional buckling & steel fatigue (Fac. 6)',
    'Influence lines & moving loads (Fac. 2)',
  ],
  learningObjectivesFa: [
    'ترسیم مسیر ۶ گامی انتقال بار جرثقیل سقفی از چرخ و ریل تا تیر حمال (با ناودانی بال بالا)، کنسول ستون، قاب صلب/مهاربند طولی و پی.',
    'یافتن سه موقعیت بحرانی متمایز یک جرثقیل دوچرخ روی تیر حمال دوسر ساده: بیشینه برش تکیه‌گاهی ($x_1 = 0$)، بیشینه خیز میانی ($x_1 = (L-a)/2$) و بیشینه لنگر خمشی طبق قضیهٔ باره ($x_1^* = L/2 - a/4$).',
    'جداسازی دقیق سه کنترل مهندسی تیر حمال: مقاومت با ضربه ($+25\\%$) و ضربهٔ جانبی (خمش دومحوره بال بالا)، محدودهٔ تنش خستگی چرخه‌ای (استاتیکی بدون ضریب و بدون ضربه) و خیز خدماتی (استاتیکی بدون ضربه در برابر $L/600$ و $L/800$).',
    'تشخیص مرز میان سازه‌های صنعتی و سقف‌های کابلی/پوسته‌ای (که در درس `CE-997` بررسی می‌شوند) و درک رفتار سوله‌های قاب صلب با مقطع متغیر.',
  ],
  learningObjectivesEn: [
    'Trace the complete 6-step overhead crane load path from wheels and rail through the channel-capped runway girder, column corbel, portal frame/longitudinal bracing, and foundation.',
    'Locate the three distinct critical wheel positions of a 2-wheel crane on a simply supported runway girder: maximum support shear ($x_1 = 0$), maximum static deflection ($x_1 = (L-a)/2$), and Barré absolute maximum bending moment ($x_1^* = L/2 - a/4$).',
    'Separate the three crane girder checks cleanly: strength with $+25\\%$ impact and lateral surge (biaxial top flange), cyclic fatigue stress range (unfactored static, NO impact), and serviceability deflection (unfactored static, NO impact, vs. $L/600$ and $L/800$).',
    'Recognize tapered industrial portal frame stability and distinguish crane-bay industrial engineering from thin-shell/cable spatial roofs (covered separately in `CE-997`).',
  ],
  introductionFa:
    '**سؤال آغازین:** روی یک تیر حمال جرثقیل به دهانهٔ $12.0\\;\\text{m}$، دو چرخ مساوی جرثقیل با فاصلهٔ محوری $a = 3.2\\;\\text{m}$ حرکت می‌کنند. بسیاری از دانشجویان به‌طور شهودی هر دو چرخ را **متقارن حول وسط دهانه** ($x_1 = 4.40\\;\\text{m}$ و $x_2 = 7.60\\;\\text{m}$) می‌گذارند تا بیشینهٔ لنگر خمشی را بیابند. آیا این چیدمان متقارن بیشینهٔ لنگر را می‌دهد؟ **خیر!** موقعیت متقارن بیشینهٔ *خیز* میانی ($18.25\\;\\text{mm}$) را می‌دهد ولی لنگر آن $704.0\\;\\text{kN}\\cdot\\text{m}$ است؛ در حالی که طبق **قضیهٔ باره (Barré)**، وقتی چرخ جلو در $x_1^* = 5.20\\;\\text{m}$ قرار می‌گیرد لنگر به $721.1\\;\\text{kN}\\cdot\\text{m}$ می‌رسد! در سازه‌های صنعتی، شناخت دقیق **مسیر بار جرثقیل** و تفکیک **مقاومت (با ضربه)** از **خستگی و خیز (بدون ضربه)** خط قرمز ایمنی سالن تولید است.',
  introductionEn:
    '**Opening Question:** Two equal overhead crane wheels spaced $a = 3.2\\;\\text{m}$ apart roll across a $12.0\\;\\text{m}$ simply supported runway girder. Intuitively, many students center the two wheels **symmetrically about midspan** ($x_1 = 4.40\\;\\text{m},\\; x_2 = 7.60\\;\\text{m}$) to find maximum bending moment. Does symmetry maximize moment? **No!** Symmetry maximizes static *deflection* ($18.25\\;\\text{mm}$) with moment $704.0\\;\\text{kN}\\cdot\\text{m}$, whereas **Barré’s theorem** shifts the leading wheel to $x_1^* = 5.20\\;\\text{m}$ for the true peak moment of $721.1\\;\\text{kN}\\cdot\\text{m}$! Industrial structural engineering hinges on tracing the full **crane load path** and separating **strength (+impact)** from **fatigue and deflection (static, no impact)**.',
  conceptualExplanationFa: [
    '**۱. مسیر کامل انتقال بار جرثقیل سقفی (۶ گام از چرخ تا پی):** برخلاف بارهای یکنواخت ساختمانی، جرثقیل سقفی همزمان سه نیروی قائم، عرضی و طولی تولید می‌کند که از شش ایستگاه پیوسته می‌گذرند:\n1. **چرخ‌های پل جرثقیل (Crane Wheels):** بار قائم استاتیکی $P_w$ + ضربهٔ قائم ($+25\\%$ برای جرثقیل برقی کابین‌دار یا آویز) + ضربهٔ جانبی واگن ($H_{\\text{lat}}$) + ترمز طولی ($10\\%\\sum P_w$).\n2. **ریل و بست‌ها (Rail & Clips):** بار متمرکز چرخ را بدون جوش‌دادن ریل به بال تیر، روی جان توزیع می‌کند (جوش‌دادن ریل به بال کانون ترک خستگی است!).\n3. **تیر حمال جرثقیل + ناودانی بال بالا (Runway Girder + Channel Cap):** معمولاً **دوسر ساده** در هر دهانه (برای جلوگیری از حساسیت به نشست پی و وارونگی تنش خستگی روی تکیه‌گاه)؛ ناودانی افقی روی بال بالایی $I_y$ و $S_{y,\\text{top}}$ را دقیقاً در محل اثر ضربهٔ جانبی چند برابر می‌کند.\n4. **کنسول ستون یا ستون پله‌ای (Column Corbel / Stepped Column):** بار عمودی با خروج از مرکزیت ($e$) به ستون منتقل شده و لنگر متمرکز در بدنهٔ ستون می‌سازد.\n5. **قاب صلب عرضی و مهاربند طولی (Portal Frame & Longitudinal Bracing):** قاب‌های صلب عرضی (اغلب با تیرورق متغیر در گرهٔ زانو و تاج) ضربهٔ جانبی و باد را می‌برند، در حالی که **بادبند ضربدری طولی در دهانهٔ مهاربندی** نیروی ترمز طولی جرثقیل را بی‌واسطه به پی منتقل می‌کند.\n6. **صفحه‌ستون، بولت‌های مهار و پی (Base Plate & Foundation):** لنگر پایه، برش و کشش واژگونی را به خاک و شمع‌ها می‌رساند.',
    '**۲. سه موقعیت بحرانی متمایز برای جرثقیل دوچرخ (تلهٔ شهودی دانشجویان):** روی تیر دوسر ساده به دهانهٔ $L$ با دو چرخ مساوی به فاصلهٔ $a$:\n- **بیشینه برش تکیه‌گاهی ($x_1 = 0$):** یک چرخ دقیقاً کنار تکیه‌گاه چپ و چرخ دوم در فاصلهٔ $a$ قرار می‌گیرد: $V_{\\text{stat}} = P_w(2 - a/L)$.\n- **بیشینه لنگر خمشی — قضیهٔ باره ($x_1^* = L/2 - a/4$):** خط مرکزی دهانه باید دقیقاً وسط فاصلهٔ میان چرخ بحرانی و برآیند بارها باشد! لنگر زیر آن چرخ برابر $M_{\\text{stat}} = \\frac{P_w}{2L}(L - a/2)^2$ است که همیشه از لنگر چیدمان متقارن بزرگ‌تر است.\n- **بیشینه خیز میانی ($x_1 = (L - a)/2$):** هر دو چرخ متقارن حول وسط دهانه قرار می‌گیرند تا اثر توزیع خمش روی تمام دهانه بیشینه شود.',
    '**۳. تفکیک سه‌گانهٔ کنترل‌های طراحی (مقاومت در برابر خستگی در برابر خیز):** اشتباه در اعمال ضریب ضربه ($+25\\%$) یکی از رایج‌ترین خطاهای طراحی صنعتی است:\n- **کنترل مقاومت (Strength):** شامل بار قائم همراه با ضربه ($1.25\\,P_w$) + خمش عرضی بال بالایی ناشی از ضربهٔ جانبی ($M_y$) که در بال بالایی تنش خمشی دومحوره ($M_{x,\\text{imp}}/S_{x,\\text{top}} + M_y/S_{y,\\text{top}}$) تولید می‌کند.\n- **کنترل خستگی چرخه‌ای (Cyclic Fatigue — AISC Appendix 3 / DG7):** با **محدودهٔ تنش استاتیکی بدون ضریب بار و بدون ضربه** ($\\Delta\\sigma_{\\text{bot}} = M_{x,\\text{stat}}/S_{x,\\text{bot}}$) در بال کششی پایینی و اتصالات جوشی بررسی می‌شود! جوش‌های منقطع، بریدگی‌های تند و جوش‌دادن اتصالات فرعی به بال کششی عمر خستگی را به شدت سقوط می‌دهند.\n- **کنترل خیز خدماتی (Serviceability Deflection):** با **بارهای استاتیکی بدون ضریب و بدون ضربه** در چیدمان متقارن محاسبه و با حدود بهره‌برداری مانند $L/600$ (جرثقیل‌های کلاس A–C) یا $L/800$ (جرثقیل‌های سنگین کلاس D) مقایسه می‌شود تا حرکت جرثقیل روی ریل ناهموار یا قفل نشود.',
    '**۴. سوله‌های قاب صلب با مقطع متغیر (Tapered Portal Frames) و مرز درس:** در سوله‌های صنعتی دهانه‌بلند، بیشترین لنگر در زانوی اتصال تیر به ستون و در تاج سقف است؛ بنابراین افزایش ارتفاع جان در این نواحی (Haunch / Tapered Web) وزن فولاد را به‌طور چشمگیری کاهش می‌دهد، مشروط بر آنکه **بال پایینی فشاری** در ناحیهٔ لنگر منفی با دستک‌های زاویه‌دار (Fly Braces) از لاپه‌ها مهار جانبی شود. *(یادآوری مهم دامنهٔ درس: گنبدهای جدارنازک و سقف‌های معلق کابلی موضوع درس `CE-997` در بخش سازه‌های فضاکار هستند و نباید با محاسبات تیر حمال جرثقیل خلط شوند.)*',
  ],
  conceptualExplanationEn: [
    '**1. Complete 6-Step Overhead Crane Load Path:** Unlike static building floor loads, an overhead bridge crane generates simultaneous vertical, lateral, and longitudinal forces that travel through six linked structural elements:\n1. **Crane Bridge Wheels:** Static wheel load $P_w$ + vertical dynamic impact ($+25\\%$ for cab/pendant electric cranes) + lateral trolley surge ($H_{\\text{lat}}$) + longitudinal crane braking ($10\\%\\sum P_w$).\n2. **Crane Rail & Clips:** Distributes concentrated wheel bearing along the girder web without welding the rail directly to the flange (welded rail attachments trigger premature fatigue cracking).\n3. **Crane Runway Girder + Top Channel Cap:** Typically **simply supported** per bay (avoiding settlement sensitivity and negative-moment tension reversal at supports); a horizontal channel cap welded atop the top flange multiplies weak-axis $I_y$ and $S_{y,\\text{top}}$ right where lateral surge acts.\n4. **Column Corbel / Stepped Column:** Transfers vertical crane load at eccentricity $e$, inducing a concentrated moment in the industrial column.\n5. **Portal Frame & Longitudinal Bracing:** Tapered transverse portal frames carry wind and crane lateral thrust, while dedicated **longitudinal X-bracing bays** deliver longitudinal crane braking force directly to the foundation.\n6. **Base Plate, Anchor Rods & Foundation:** Transfers frame shear, overturning moment, and vertical reaction into the soil or pile cap.',
    '**2. Three Distinct Critical Wheel Positions for a 2-Wheel Crane:** On a simply supported girder of span $L$ with two equal wheels spaced by $a$:\n- **Max Support Shear ($x_1 = 0$):** Place Wheel 1 directly at the left support and Wheel 2 at $x_2 = a$: $V_{\\text{stat}} = P_w(2 - a/L)$.\n- **Absolute Max Bending Moment — Barré’s Theorem ($x_1^* = L/2 - a/4$):** Centerline of span bisects the distance between the critical wheel and the wheel resultant! Peak moment under the critical wheel is $M_{\\text{stat}} = \\frac{P_w}{2L}(L - a/2)^2$, strictly larger than symmetric midspan placement.\n- **Max Midspan Deflection ($x_1 = (L - a)/2$):** Symmetric placement about midspan maximizes integrated curvature and vertical sag.',
    '**3. Separating the Three Design Checks (Strength vs. Fatigue vs. Deflection):** Misapplying the $+25\\%$ vertical impact factor is a classic industrial design error:\n- **Strength Check:** Combines vertical wheel load **with $+25\\%$ impact** ($1.25\\,P_w$) plus top-flange lateral surge ($M_y$) for biaxial top-flange bending ($M_{x,\\text{imp}}/S_{x,\\text{top}} + M_y/S_{y,\\text{top}}$).\n- **Cyclic Fatigue Check (AISC Appendix 3 / DG7):** Checked using the **unfactored static stress range with NO impact** ($\\Delta\\sigma_{\\text{bot}} = M_{x,\\text{stat}}/S_{x,\\text{bot}}$) at the tension bottom flange and weld details. Intermittent fillet welds and notches destroy fatigue life.\n- **Serviceability Deflection Check:** Evaluated under **unfactored static wheel loads with NO impact** at the symmetric wheel position and checked against $L/600$ (CMAA Class A–C) or $L/800$ (heavy Class D cranes) to prevent rail binding and trolley crabbing.',
    '**4. Tapered Portal Frames & Lesson Scope Boundary:** Haunched/tapered web depths match portal moment envelopes efficiently, provided compression bottom flanges near knee haunches receive fly-brace lateral restraint from roof purlins. *(Scope note: Thin-shell domes and cable-suspended roofs belong to `CE-997` Spatial Structures rather than overhead crane runway design.)*',
  ],
  definitions: [
    {
      termFa: 'قضیهٔ باره (Barré’s Theorem)',
      termEn: 'Barré’s Absolute Maximum Moment Theorem',
      defFa: 'حداکثر مطلق لنگر خمشی در تیر دوسر ساده زیر قطار بار متحرک زمانی زیر یک چرخ رخ می‌دهد که محور میانی دهانه دقیقاً وسط فاصلهٔ آن چرخ و برآیند بارها باشد ($x_1^* = L/2 - a/4$ برای دو چرخ مساوی).',
      defEn: 'Absolute maximum moment under moving axles occurs beneath a wheel when the span centerline bisects the distance between that wheel and the axle resultant ($x_1^* = L/2 - a/4$ for two equal wheels).',
    },
    {
      termFa: 'تیر حمال با ناودانی بال بالا (Channel-Capped Crane Girder)',
      termEn: 'Channel-Capped Crane Runway Girder',
      defFa: 'مقطع نامتقارن Iشکل که یک ناودانی افقی روی بال بالایی آن جوش می‌شود تا ممان اینرسی محور ضعیف ($I_y$) را برای مقاومت در برابر ضربهٔ جانبی واگن افزایش دهد.',
      defEn: 'Singly symmetric I-girder topped with a horizontal channel cap to boost weak-axis stiffness $I_y$ against lateral trolley surge.',
    },
    {
      termFa: 'محدودهٔ تنش خستگی ($\\Delta\\sigma$)',
      termEn: 'Cyclic Fatigue Stress Range ($\\Delta\\sigma$)',
      defFa: 'دامنهٔ تغییر تنش کششی در هر چرخهٔ عبور جرثقیل تحت بار **استاتیکی بدون ضریب و بدون ضربه** که با آستانهٔ ردهٔ جزئیات جوش مقایسه می‌شود.',
      defEn: 'Peak-to-valley tension stress range per crane pass computed under **unfactored static loads (no impact)** and checked against weld detail category limits.',
    },
    {
      termFa: 'مهاربندی طولی ترمز جرثقیل (Longitudinal Crane Bracing)',
      termEn: 'Longitudinal Crane Bracing Bay',
      defFa: 'قاب بادبندی‌شده در صفحهٔ طولی ردیف ستون‌ها که نیروی ترمز طولی جرثقیل ($10\\%$ بار چرخ‌ها) را بدون ایجاد خمش ضعیف در ستون‌ها به پی منتقل می‌کند.',
      defEn: 'Vertical X-bracing bay in the column line that carries longitudinal crane braking ($10\\%$ of wheel loads) straight into the foundation.',
    },
  ],
  formulas: [
    {
      nameFa: 'بیشینه برش تکیه‌گاهی و بیشینه لنگر خمشی باره برای جرثقیل دوچرخ',
      nameEn: '2-Wheel Crane Critical Support Shear & Barré Maximum Moment',
      latex: 'V_{\\text{stat}} = P_w\\left(2 - \\frac{a}{L}\\right)\\;\\text{at }x_1=0, \\qquad M_{\\text{stat}} = \\frac{P_w}{2L}\\left(L - \\frac{a}{2}\\right)^2\\;\\text{at }x_1^* = \\frac{L}{2} - \\frac{a}{4}',
      symbolsFa: '$P_w$: بار استاتیکی هر چرخ ($\\text{kN}$)، $a$: فاصلهٔ محوری دو چرخ ($\\text{m}$)، $L$: دهانهٔ تیر حمال دوسر ساده ($\\text{m}$).',
      symbolsEn: '$P_w$: static wheel load ($\\text{kN}$), $a$: crane wheelbase ($\\text{m}$), $L$: simply supported girder span ($\\text{m}$).',
    },
    {
      nameFa: 'کنترل مقاومت بال بالا (ضربهٔ $+25\\%$ + ضربهٔ جانبی) در برابر خستگی بال پایین (بدون ضربه)',
      nameEn: 'Strength Top-Flange Biaxial Stress (+Impact) vs. Unfactored Static Fatigue Range',
      latex: '\\sigma_{\\text{top,unfact}} = \\frac{1.25\\,M_{\\text{stat}}}{S_{x,\\text{top}}} + \\frac{M_y}{S_{y,\\text{top}}}, \\qquad \\Delta\\sigma_{\\text{bot,fatigue}} = \\frac{M_{\\text{stat}}}{S_{x,\\text{bot}}}\\;\\text{(NO impact)}',
      symbolsFa: '$M_y = \\frac{H_{\\text{lat}}}{P_w}\\,M_{\\text{stat}}$: لنگر عرضی بال بالا ناشی از ضربهٔ جانبی واگن، $S_{x,\\text{top}}, S_{y,\\text{top}}, S_{x,\\text{bot}}$: اساس مقطع بال بالا و پایین.',
      symbolsEn: '$M_y = (H_{\\text{lat}}/P_w)M_{\\text{stat}}$: top-flange lateral bending moment from trolley surge; $S_{x,\\text{top}}, S_{y,\\text{top}}, S_{x,\\text{bot}}$: top/bottom section moduli.',
    },
    {
      nameFa: 'خیز خدماتی میانی در چیدمان متقارن (استاتیکی بدون ضربه)',
      nameEn: 'Serviceability Midspan Deflection at Symmetric Wheel Position (Static, No Impact)',
      latex: '\\delta_{\\text{mid}} = \\frac{P_w\\,b\\left(3L^2 - 4b^2\\right)}{24\\,E\\,I_x}, \\qquad b = \\frac{L - a}{2}, \\qquad \\delta_{\\text{mid}} \\le \\frac{L}{600}\\;\\text{(or }\\frac{L}{800}\\text{)}',
      symbolsFa: '$b = (L-a)/2$: فاصلهٔ هر یک از دو چرخ متقارن تا نزدیک‌ترین تکیه‌گاه، $E = 200\\;\\text{GPa}$، $I_x$: ممان اینرسی حول محور قوی (بدون ضربهٔ $+25\\%$).',
      symbolsEn: '$b = (L-a)/2$: distance from each symmetric wheel to its nearest support, $E = 200\\;\\text{GPa}$, $I_x$: strong-axis inertia (static, NO $+25\\%$ impact).',
    },
  ],
  units: [
    { quantityFa: 'بار چرخ استاتیکی ($P_w$) و ضربهٔ جانبی ($H_{\\text{lat}}$)', quantityEn: 'Static Wheel & Lateral Surge', siUnit: 'kN / wheel', noteFa: 'در کنترل مقاومت $1.25\\,P_w$؛ در خستگی و خیز $1.00\\,P_w$', noteEn: '$1.25\\,P_w$ for strength; $1.00\\,P_w$ (no impact) for fatigue & deflection' },
    { quantityFa: 'لنگر خمشی ($M_x, M_y$)', quantityEn: 'Vertical & Lateral Moments', siUnit: 'kN·m', noteFa: 'در بال بالا هر دو حول دو محور جمع می‌شوند', noteEn: 'Combined biaxially in the top flange + channel cap' },
    { quantityFa: 'محدودهٔ تنش خستگی ($\\Delta\\sigma$)', quantityEn: 'Fatigue Stress Range', siUnit: 'MPa', noteFa: 'مقایسه با ردهٔ جزئیات جوش در $N > 2\\times 10^6$ چرخه', noteEn: 'Checked against weld detail category at high cycles' },
    { quantityFa: 'خیز عمودی میانی ($\\delta_{\\text{mid}}$)', quantityEn: 'Vertical Midspan Deflection', siUnit: 'mm (L÷N)', noteFa: 'معیار خدماتی $L/600$ (معمولی) یا $L/800$ (سنگین)', noteEn: 'Service benchmark $L/600$ (standard) or $L/800$ (heavy Class D)' },
  ],
  workedExample: {
    titleFa: 'تحلیل کامل تیر حمال جرثقیل دوچرخ ۱۲ متری: موقعیت‌های بحرانی، مقاومت دومحوره، خستگی و خیز',
    titleEn: 'Complete Audit of a 12.0 m 2-Wheel Crane Runway Girder: Critical Positions, Biaxial Strength, Fatigue & Deflection',
    givenFa:
      '**مدل و شرایط مرزی:** یک تیر حمال جرثقیل دوسر ساده به دهانهٔ $L = 12.0\\;\\text{m}$ در سولهٔ صنعتی، بار یک جرثقیل سقفی برقی دوچرخ با فاصلهٔ محوری $a = 3.2\\;\\text{m}$ را حمل می‌کند. بار استاتیکی هر چرخ $P_w = 160\\;\\text{kN}$، ضریب ضربهٔ قائم $+25\\%$، ضربهٔ جانبی واگن $H_{\\text{lat}} = 12.0\\;\\text{kN}$ روی هر چرخ، ترمز طولی $10\\%$ کل بار چرخ‌ها و وزن خود تیر به همراه ریل $w_D = 2.8\\;\\text{kN/m}$ است. مشخصات مقطع مرکب با ناودانی بال بالا برابر $E = 200\\;\\text{GPa}$، $I_x = 2.85\\times 10^9\\;\\text{mm}^4$، $S_{x,\\text{bot}} = 5.20\\times 10^6\\;\\text{mm}^3$، $S_{x,\\text{top}} = 6.10\\times 10^6\\;\\text{mm}^3$ و $S_{y,\\text{top}} = 0.72\\times 10^6\\;\\text{mm}^3$ است. هر سه موقعیت بحرانی و سه کنترل مقاومت، خستگی و خیز را محاسبه کنید.',
    givenEn:
      '**Model & Boundary Conditions:** A simply supported industrial crane runway girder ($L = 12.0\\;\\text{m}$) carries a 2-wheel electric overhead crane ($a = 3.2\\;\\text{m}$, static wheel load $P_w = 160\\;\\text{kN/wheel}$, $+25\\%$ vertical impact, lateral surge $H_{\\text{lat}} = 12.0\\;\\text{kN/wheel}$, longitudinal braking $10\\%$ of total static wheel load, girder+rail self-weight $w_D = 2.8\\;\\text{kN/m}$). Channel-capped section properties: $E = 200\\;\\text{GPa}$, $I_x = 2.85\\times 10^9\\;\\text{mm}^4$, $S_{x,\\text{bot}} = 5.20\\times 10^6\\;\\text{mm}^3$, $S_{x,\\text{top}} = 6.10\\times 10^6\\;\\text{mm}^3$, and $S_{y,\\text{top}} = 0.72\\times 10^6\\;\\text{mm}^3$. Determine all three critical positions and separate strength, fatigue, and serviceability checks.',
    steps: [
      {
        fa: '۱. موقعیت بحرانی برش تکیه‌گاهی ($x_1 = 0.00\\;\\text{m},\\; x_2 = 3.20\\;\\text{m}$) و نیروی ترمز طولی:',
        en: '1. Critical support shear position ($x_1 = 0.00\\;\\text{m},\\; x_2 = 3.20\\;\\text{m}$) and longitudinal braking:',
        latex: 'V_{\\text{stat}} = 160\\left(2 - \\frac{3.2}{12.0}\\right) = 277.33\\;\\text{kN},\\quad V_{\\text{imp}} = 1.25(277.33) = 346.67\\;\\text{kN}\\;(+16.8\\;\\text{kN self-wt}),\\quad F_{\\text{braking}} = 0.10(320) = 32.0\\;\\text{kN}',
      },
      {
        fa: '۲. موقعیت بحرانی لنگر خمشی (قضیهٔ باره: $x_1^* = 12/2 - 3.2/4 = 5.20\\;\\text{m},\\; x_2^* = 8.40\\;\\text{m}$) در مقایسه با چیدمان متقارن ($x_1 = 4.40\\;\\text{m}$):',
        en: '2. Barré absolute maximum moment ($x_1^* = 5.20\\;\\text{m},\\; x_2^* = 8.40\\;\\text{m}$) compared with symmetric placement ($x_1 = 4.40\\;\\text{m}$):',
        latex: 'M_{\\text{stat,Barr\\acute{e}}} = \\frac{160}{2(12.0)}(12.0 - 1.6)^2 = 721.07\\;\\text{kN}\\cdot\\text{m} > M_{\\text{sym}} = 160(4.40) = 704.0\\;\\text{kN}\\cdot\\text{m},\\qquad M_{\\text{imp}} = 1.25(721.07) = 901.33\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        fa: '۳. لنگر عرضی بال بالا ($M_y$) و تنش دومحورهٔ بال بالایی (با ضربه، بدون ضریب بار LRFD برای مقایسهٔ شفاف):',
        en: '3. Top-flange lateral surge moment ($M_y$) and biaxial top-flange stress (with $+25\\%$ impact):',
        latex: 'M_y = \\frac{12.0}{160}(721.07) = 54.08\\;\\text{kN}\\cdot\\text{m},\\qquad \\sigma_{\\text{top}} = \\frac{901.33\\times 10^6}{6.10\\times 10^6} + \\frac{54.08\\times 10^6}{0.72\\times 10^6} = 147.8 + 75.1 = 222.9\\;\\text{MPa}',
      },
      {
        fa: '۴. کنترل خستگی چرخه‌ای در بال کششی پایینی (استاتیکی بدون ضریب و بدون ضربهٔ $+25\\%$):',
        en: '4. Bottom tension flange cyclic fatigue stress range (unfactored static, NO impact):',
        latex: '\\Delta\\sigma_{\\text{bot}} = \\frac{M_{\\text{stat}}}{S_{x,\\text{bot}}} = \\frac{721.07\\times 10^6}{5.20\\times 10^6} = 138.67\\;\\text{MPa} \\approx 138.7\\;\\text{MPa}\\;\\text{(compare to weld detail category)}',
      },
      {
        fa: '۵. کنترل خیز خدماتی میانی در چیدمان متقارن ($x_1 = b = 4.40\\;\\text{m},\\; x_2 = 7.60\\;\\text{m}$، استاتیکی بدون ضربه):',
        en: '5. Serviceability midspan deflection at symmetric position ($b = 4.40\\;\\text{m}$, static, NO impact):',
        latex: '\\delta_{\\text{mid}} = \\frac{(160\\times 10^3)(4{,}400)\\left[3(12{,}000)^2 - 4(4{,}400)^2\\right]}{24(200{,}000)(2.85\\times 10^9)} = 18.25\\;\\text{mm} = \\frac{L}{658}\\;(\\le L/600 = 20.0\\;\\text{mm},\\; > L/800 = 15.0\\;\\text{mm})',
      },
    ],
    answerFa:
      'سه موقعیت بحرانی کاملاً متفاوت‌اند: بیشینه برش در $x_1 = 0$ ($V_{\\text{imp}} = 346.7\\;\\text{kN}$)، بیشینه لنگر در $x_1^* = 5.20\\;\\text{m}$ ($M_{\\text{imp}} = 901.3\\;\\text{kN}\\cdot\\text{m}$ و تنش دومحورهٔ بال بالا $222.9\\;\\text{MPa}$؛ محدودهٔ خستگی استاتیکی بال پایین $\\Delta\\sigma_{\\text{bot}} = 138.7\\;\\text{MPa}$) و بیشینه خیز خدماتی در $x_1 = 4.40\\;\\text{m}$ ($\\delta_{\\text{mid}} = 18.25\\;\\text{mm} = L/658$ که معیار $L/600$ را پاس می‌کند ولی برای جرثقیل سنگین $L/800$ نیاز به افزایش $I_x$ دارد).',
    answerEn:
      'All three critical positions are distinct: max shear at $x_1 = 0$ ($V_{\\text{imp}} = 346.7\\;\\text{kN}$), Barré max moment at $x_1^* = 5.20\\;\\text{m}$ ($M_{\\text{imp}} = 901.3\\;\\text{kN}\\cdot\\text{m}$, top-flange biaxial stress $222.9\\;\\text{MPa}$, unfactored static bottom-flange fatigue range $\\Delta\\sigma_{\\text{bot}} = 138.7\\;\\text{MPa}$), and max static deflection at symmetric $x_1 = 4.40\\;\\text{m}$ ($\\delta_{\\text{mid}} = 18.25\\;\\text{mm} = L/658$, passing $L/600$ but exceeding $L/800$).',
  },
  diagramType: 'steel_industrial_shed_girder',
  diagramCaptionFa: 'مسیر بار جرثقیل سقفی روی سولهٔ صنعتی: تیر حمال با ناودانی بال بالا، کنسول ستون، قاب صلب متغیر و مهاربندی طولی.',
  diagramCaptionEn: 'Industrial portal frame and overhead crane runway load path: channel-capped girder, column corbel, haunched frame, and longitudinal bracing.',
  commonMistakesFa: [
    'قرار دادن دو چرخ جرثقیل به‌صورت متقارن وسط دهانه ($x_1 = 4.40\\;\\text{m}$) برای یافتن بیشینهٔ لنگر خمشی و از دست دادن $17.1\\;\\text{kN}\\cdot\\text{m}$ لنگر واقعی قضیهٔ باره ($x_1^* = 5.20\\;\\text{m}$).',
    'اعمال اشتباه ضریب ضربهٔ $+25\\%$ در کنترل خیز خدماتی یا برعکس حذف آن در کنترل مقاومت، یا اعمال ضرایب بار LRFD در محدودهٔ تنش خستگی چرخه‌ای.',
    'جوش‌دادن مستقیم ریل به بال تیر حمال یا استفاده از جوش‌های گوشهٔ منقطع روی بال کششی که عمر خستگی تیر را به‌شدت کاهش می‌دهد.',
    'ساختن تیر حمال پیوسته روی چند دهانه در سولهٔ صنعتی بدون بررسی نشست‌های نامتقارن پی و خستگی کششی بال بالایی روی تکیه‌گاه‌های میانی.',
  ],
  commonMistakesEn: [
    'Placing crane wheels symmetrically at midspan ($x_1 = 4.40\\;\\text{m}$) to compute maximum moment, underestimating the true Barré peak at $x_1^* = 5.20\\;\\text{m}$ by $17.1\\;\\text{kN}\\cdot\\text{m}$.',
    'Misapplying the $+25\\%$ vertical impact factor to serviceability deflection or applying LRFD load factors to cyclic fatigue stress ranges.',
    'Welding crane rails directly to the top flange or using intermittent fillet welds on the tension flange, creating severe fatigue crack initiators.',
    'Making runway girders continuous over multiple bays without accounting for differential foundation settlement and negative-moment top-flange fatigue.',
  ],
  practicalNotesFa: [
    'در آزمایشگاه تعاملی بالا (تب ۱)، با جابه‌جایی اسلایدر $x_1$ و سه دکمهٔ پرش بحرانی ببینید که چگونه $V$ در $0.00\\;\\text{m}$، خیز $\\delta$ در $4.40\\;\\text{m}$ و لنگر $M$ در $5.20\\;\\text{m}$ به بیشینه می‌رسند.',
    'در تب ۲ آزمایشگاه، با کلیک روی هر یک از ۶ ایستگاه مسیر بار می‌توانید نقش دقیق آن عضو را بررسی کنید و برای تحلیل قاب صلب عرضی سوله مستقیماً وارد «تحلیلگر قاب دوبعدی» (`frame_2d`) شوید.',
    'اگر کاربری سوله به جرثقیل سنگین کلاس D (سقف خیز $L/800 = 15.0\\;\\text{mm}$) ارتقا یابد، ممان اینرسی مورد نیاز حداقل به $I_x \\ge 2.85\\times (18.25/15.0) = 3.47\\times 10^9\\;\\text{mm}^4$ افزایش می‌یابد.',
  ],
  practicalNotesEn: [
    'In Tab 1 of the interactive studio above, toggle the three critical-position preset buttons to watch shear peak at $0.00\\;\\text{m}$, static deflection peak at $4.40\\;\\text{m}$, and Barré moment peak at $5.20\\;\\text{m}$.',
    'In Tab 2, click through all six load-path stations of the industrial portal frame, or launch the 2D Frame FEM Analyzer (`frame_2d`) directly to model the transverse portal frame.',
    'Upgrading the bay to heavy CMAA Class D service ($L/800 = 15.0\\;\\text{mm}$) requires increasing strong-axis inertia to at least $I_x \\ge 2.85\\times (18.25/15.0) = 3.47\\times 10^9\\;\\text{mm}^4$.',
  ],
  exercises: [
    {
      id: 'f11_ex_ind1',
      questionFa: '۱. (مسئلهٔ عددی — تلهٔ تقارن در برابر قضیهٔ باره) در تیر حمال ۱۲ متری مثال بالا ($a = 3.2\\;\\text{m},\\; P_w = 160\\;\\text{kN}$)، بیشینهٔ لنگر استاتیکی را یک‌بار در چیدمان متقارن ($x_1 = 4.40\\;\\text{m}$) و یک‌بار در موقعیت باره ($x_1^* = 5.20\\;\\text{m}$) محاسبه کنید و درصد خطای فرض متقارن را بیابید.',
      questionEn: '1. (Numerical — Symmetry Trap vs. Barré) For the $12.0\\;\\text{m}$ crane girder ($a = 3.2\\;\\text{m},\\; P_w = 160\\;\\text{kN}$), compute static bending moment at symmetric placement ($x_1 = 4.40\\;\\text{m}$) vs. Barré placement ($x_1^* = 5.20\\;\\text{m}$) and find the percent error of assuming symmetry.',
      solutionFa:
        'در حالت متقارن، عکس‌العمل هر تکیه‌گاه $160\\;\\text{kN}$ است و لنگر ثابت بین دو چرخ برابر $M_{\\text{sym}} = 160\\times 4.40 = 704.0\\;\\text{kN}\\cdot\\text{m}$ می‌شود. در موقعیت باره ($x_1^* = 5.20\\;\\text{m},\\; x_2^* = 8.40\\;\\text{m}$)، عکس‌العمل چپ برابر $R_L = 160(6.8+3.6)/12 = 138.67\\;\\text{kN}$ و لنگر زیر چرخ اول برابر $M_{\\text{Barr\\acute{e}}} = 138.67\\times 5.20 = 721.07\\;\\text{kN}\\cdot\\text{m}$ است. فرض متقارن لنگر واقعی را $17.07\\;\\text{kN}\\cdot\\text{m}$ ($2.37\\%$) دست‌کم می‌گیرد.',
      solutionEn:
        'At symmetry, each support reaction is $160\\;\\text{kN}$ and the constant mid-region moment is $M_{\\text{sym}} = 160\\times 4.40 = 704.0\\;\\text{kN}\\cdot\\text{m}$. At Barré ($x_1^* = 5.20\\;\\text{m}$), $R_L = 138.67\\;\\text{kN}$ and $M_{\\text{Barr\\acute{e}}} = 138.67\\times 5.20 = 721.07\\;\\text{kN}\\cdot\\text{m}$. Symmetry underestimates true peak moment by $17.07\\;\\text{kN}\\cdot\\text{m}$ ($2.37\\%$).',
      solutionLatex: '\\frac{721.07 - 704.0}{721.07} = 2.37\\%\\;\\text{underestimate if symmetric assumed}',
    },
    {
      id: 'f11_ex_ind2',
      questionFa: '۲. (مسئلهٔ رفتاری — ناودانی بال بالا و تفکیک ضربه) چرا در تیر حمال جرثقیل، یک ناودانی افقی روی بال بالایی جوش می‌شود ولی ضریب ضربهٔ $+25\\%$ فقط در کنترل مقاومت اعمال می‌گردد و در کنترل خستگی و خیز خدماتی وارد نمی‌شود؟',
      questionEn: '2. (Behavioral — Channel Cap & Impact Rules) Why is a horizontal channel cap welded atop the top flange of a crane girder, and why is $+25\\%$ vertical impact included in strength checks but omitted from cyclic fatigue and serviceability deflection?',
      solutionFa:
        'ضربهٔ جانبی واگن ($H_{\\text{lat}}$) دقیقاً در تراز ریل (بال بالایی) عمل می‌کند و بال بالایی را حول محور ضعیف خم می‌کند؛ افزودن ناودانی $I_y$ و $S_{y,\\text{top}}$ را بهینه افزایش می‌دهد. از نظر آیین‌نامه‌ای (AISC Design Guide 7)، ضربهٔ $+25\\%$ برای رویدادهای ضربه‌ای حدی در طراحی مقاومتی است، اما خستگی بر پایهٔ دامنهٔ چرخه‌های مکرر بار استاتیکی سرویس ($\\Delta\\sigma$) و خیز خدماتی برای ارزیابی حرکت روان جرثقیل تحت بار استاتیکی بدون ضربه تعریف شده‌اند.',
      solutionEn:
        'Lateral trolley surge acts directly at rail level, bending the top flange about its weak axis; a channel cap boosts $I_y$ and $S_{y,\\text{top}}$ right where needed. Under AISC Design Guide 7, $+25\\%$ impact captures peak dynamic strength demands, whereas high-cycle fatigue ($\\Delta\\sigma$) and serviceability sag ($L/600, L/800$) are calibrated to unfactored static wheel loads without impact.',
    },
    {
      id: 'f11_ex_ind3',
      questionFa: '۳. (نقد مدل و انتخاب سیستم سازه‌ای) دو تصمیم طراحی در یک سولهٔ صنعتی بررسی می‌شود: (الف) پیوسته‌کردن تیر حمال جرثقیل روی ۶ دهانهٔ ۱۲ متری؛ (ب) انتقال نیروی ترمز طولی $32.0\\;\\text{kN}$ با خمش حول محور ضعیف ستون‌ها به جای بادبند طولی. چرا هر دو تصمیم در مهندسی صنعتی نامطلوب‌اند؟',
      questionEn: '3. (Model Critique & Structural Decisions) Evaluate two industrial design proposals: (a) making the crane runway girder continuous across six 12 m bays; (b) resisting the $32.0\\;\\text{kN}$ longitudinal braking force via weak-axis column bending instead of longitudinal X-bracing. Why are both poor practice?',
      solutionFa:
        '(الف) تیر حمال پیوسته به کوچک‌ترین نشست نامتقارن پی ستون‌های سوله حساس است و روی تکیه‌گاه‌های میانی بال بالایی را تحت کشش چرخه‌ای قرار می‌دهد که در ترکیب با ضربهٔ جانبی و اتصال ریل، ریسک ترک خستگی را شدیداً بالا می‌برد؛ بنابراین تیر حمال تقریباً همیشه دوسر ساده ساخته می‌شود. (ب) ستون‌های سوله حول محور ضعیف سختی کمی دارند؛ انتقال نیروی ترمز طولی بدون بادبند ضربدری طولی باعث نوسان طولی ریل، ضربه‌زدن به اتصالات و تغییرمکان بیش‌ازحد می‌شود.',
      solutionEn:
        '(a) Continuous runway girders are highly sensitive to differential column-footing settlement and throw the top flange into cyclic tension over interior supports — combining poorly with lateral surge and rail clips for fatigue; hence simply supported spans are standard. (b) Columns have low weak-axis stiffness, so omitting longitudinal X-bracing causes excessive longitudinal sway, rail misalignment, and fatigue at corbel connections.',
    },
  ],
  summaryFa:
    'مهندسی سازه‌های صنعتی بر مسیر بار ۶ گامی جرثقیل سقفی، یافتن سه موقعیت بحرانی متمایز (برش، لنگر باره، خیز متقارن)، تفکیک مقاومت (+ضربه) از خستگی و خیز (استاتیکی بدون ضربه) و مهاربندی کامل قاب‌های صلب و بادبندهای طولی استوار است.',
  summaryEn:
    'Industrial structural design centers on the 6-step overhead crane load path, three distinct moving-wheel positions (shear, Barré moment, symmetric deflection), strict separation of strength (+impact) from unfactored static fatigue and serviceability checks, and braced portal stability.',
  references: [
    'Fisher, J. M. (2004). AISC Steel Design Guide 7: Industrial Buildings — Roofs to Anchor Rods (2nd ed.). AISC.',
    'AISC (2022). Specification for Structural Steel Buildings (ANSI/AISC 360-22), Appendix 3: Design for Fatigue.',
    'CMAA (2015). Specifications for Top Running Bridge & Gantry Type Multiple Girder Electric Overhead Traveling Cranes (No. 70).',
  ],
  recommendedCalcId: 'frame_2d',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'محاسبات تیر حمال در این درس برای آموزش مسیر بار، موقعیت‌های بحرانی و تفکیک کنترل‌های مقاومت/خستگی/خیز است؛ طراحی اجرایی نیازمند کنترل کمانش موضعی جان زیر چرخ (Web Crippling)، کمانش جانبی–پیچشی (LTB) و ترکیب‌های بارگذاری آیین‌نامهٔ مرجع است.',
    standardDisclaimerEn:
      'Crane girder computations here illustrate moving-load positioning and separation of strength, fatigue, and serviceability; final design also requires web crippling under wheel bearing, lateral-torsional buckling (LTB), and governing code load combinations.',
    interactiveSandboxType: 'special_crane_runway_lab',
    beforeYouStartPrereqs: [
      {
        id: 'f11_ind_pre1',
        conceptFa: 'خط تأثیر لنگر و برش در تیر دوسر ساده',
        conceptEn: 'Moment & Shear Influence Lines on a Simple Beam',
        quickCheckFa: 'در تیر دوسر ساده به دهانهٔ $L$، یک بار متمرکز $P$ در کدام نقطه بیشترین برش تکیه‌گاهی و در کدام نقطه بیشترین لنگر را ایجاد می‌کند؟',
        quickCheckEn: 'On a simply supported beam of span $L$, where does a single point load $P$ maximize support shear vs. bending moment?',
        remedialTitleFa: 'مرور سریع بار متمرکز در برابر دو چرخ متحرک',
        remedialTitleEn: 'Single Load vs. 2-Wheel Axle Refresher',
        remedialBodyFa:
          'برای یک چرخ تکی، بیشینه برش کنار تکیه‌گاه ($V=P$) و بیشینه لنگر دقیقاً وسط دهانه ($M=PL/4$) است؛ اما با دو چرخ به فاصلهٔ $a$، موقعیت بیشینه لنگر به اندازهٔ $a/4$ از وسط دهانه جابه‌جا می‌شود (قضیهٔ باره).',
        remedialBodyEn:
          'For a single load, shear peaks at the support ($V=P$) and moment peaks at midspan ($M=PL/4$); with two wheels spaced $a$ apart, the critical wheel shifts $a/4$ off center (Barré’s theorem).',
      },
      {
        id: 'f11_ind_pre2',
        conceptFa: 'خمش دومحوره در مقطع نامتقارن',
        conceptEn: 'Biaxial Bending in an Unsymmetric Top-Channel Section',
        quickCheckFa: 'اگر بال بالایی همزمان تحت لنگر عمودی $M_x$ و لنگر عرضی $M_y$ باشد، تنش بیشینهٔ گوشهٔ بال بالایی چگونه به دست می‌آید؟',
        quickCheckEn: 'When the top flange carries both vertical moment $M_x$ and lateral moment $M_y$, how is peak corner stress computed?',
        remedialTitleFa: 'اصل جمع آثار تنش خمشی دومحوره',
        remedialTitleEn: 'Biaxial Bending Superposition Refresher',
        remedialBodyFa:
          'تنش فشاری ناشی از $M_x$ در بال بالا برابر $M_x/S_{x,\\text{top}}$ است و تنش خمشی عرضی ناشی از ضربهٔ جانبی در گوشهٔ بال بالا برابر $M_y/S_{y,\\text{top}}$ است؛ در گوشهٔ بحرانی این دو تنش با هم جمع می‌شوند.',
        remedialBodyEn:
          'Vertical compression in the top flange is $M_x/S_{x,\\text{top}}$ and lateral surge adds $M_y/S_{y,\\text{top}}$ at the extreme flange tip; both superpose at the critical corner.',
        remedialLatex: '\\sigma_{\\text{top,corner}} = \\frac{M_x}{S_{x,\\text{top}}} + \\frac{M_y}{S_{y,\\text{top}}}',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 0,
        derivationFa:
          'اگر چرخ اول در فاصلهٔ $x$ از تکیه‌گاه چپ و چرخ دوم در $x+a$ باشد، عکس‌العمل چپ برابر $R_L = \\frac{P_w}{L}(2L - 2x - a)$ و لنگر زیر چرخ اول برابر $M_1(x) = R_L\\,x$ است. با مشتق‌گیری $dM_1/dx = 0$ به $2L - 4x - a = 0 \\implies x_1^* = L/2 - a/4$ می‌رسیم و با جایگذاری، $M_{\\max} = \\frac{P_w}{2L}(L - a/2)^2$ به دست می‌آید.',
        derivationEn:
          'With Wheel 1 at $x$ and Wheel 2 at $x+a$, left reaction is $R_L = \\frac{P_w}{L}(2L - 2x - a)$ and moment beneath Wheel 1 is $M_1(x) = R_L x$. Setting $dM_1/dx = 0$ yields $x_1^* = L/2 - a/4$ and $M_{\\max} = \\frac{P_w}{2L}(L - a/2)^2$.',
        assumptionsFa: [
          'دو چرخ مساوی ($P_1 = P_2 = P_w$) و فاصلهٔ محوری $a < 0.586\\,L$ (هر دو چرخ روی دهانه قرار دارند).',
          'تیر حمال دوسر ساده با مقطع منشوری در طول دهانه.',
        ],
        assumptionsEn: [
          'Two equal wheel loads ($P_1 = P_2 = P_w$) with wheelbase $a < 0.586\\,L$ so both wheels govern on-span.',
          'Simply supported prismatic crane runway girder.',
        ],
        limitationsFa: [
          'برای جرثقیل‌های ۴ چرخ یا دو جرثقیل همزمان روی یک دهانه باید پوش خط تأثیر کل قطار بار محاسبه شود.',
          'لنگر وزن خود تیر ($w_DL^2/8$) به صورت جداگانه جمع می‌شود و در خستگی چرخه‌ای وارد نمی‌گردد.',
        ],
        limitationsEn: [
          'Multi-wheel (4-wheel) bridges or tandem cranes require full moving-train influence-line envelopes.',
          'Dead-load moment ($w_DL^2/8$) adds to strength checks but does not contribute to cyclic fatigue stress range $\\Delta\\sigma$.',
        ],
        standardBasis: 'AISC Design Guide 7; Barré Moving-Load Theorem',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_ind_wt1',
        titleFa: 'یافتن موقعیت باره ($x_1^*$) و دامنهٔ تنش خستگی بدون ضربه در تیر حمال ۱۲ متری',
        titleEn: 'Locate Barré Position ($x_1^*$) & Compute Unfactored Fatigue Range on the 12 m Girder',
        level: 'intermediate',
        contextFa:
          'برای تیر حمال دوسر ساده با دهانهٔ $L = 12.0\\;\\text{m}$، فاصلهٔ دو چرخ $a = 3.2\\;\\text{m}$، بار استاتیکی $P_w = 160\\;\\text{kN}$ و اساس مقطع بال کششی $S_{x,\\text{bot}} = 5.20\\times 10^6\\;\\text{mm}^3$:',
        contextEn:
          'For the simply supported $L = 12.0\\;\\text{m}$ runway girder ($a = 3.2\\;\\text{m}$, static $P_w = 160\\;\\text{kN}$, tension bottom flange $S_{x,\\text{bot}} = 5.20\\times 10^6\\;\\text{mm}^3$):',
        steps: [
          {
            id: 'f11_ind_wt1_s1',
            promptFa: 'گام ۱: مطابق قضیهٔ باره، فاصلهٔ چرخ اول از تکیه‌گاه چپ ($x_1^*$) برای بیشینهٔ لنگر خمشی چند متر است؟',
            promptEn: 'Step 1: By Barré’s theorem, at what distance $x_1^*$ (m) from the left support does Wheel 1 maximize bending moment?',
            inputType: 'number',
            expectedNumber: 5.2,
            tolerance: 0.05,
            unit: 'm',
            hintFa: 'فرمول باره برای دو چرخ مساوی: $x_1^* = L/2 - a/4$.',
            hintEn: 'Barré formula for two equal wheels: $x_1^* = L/2 - a/4$.',
            simplerExampleFa: 'برای $L = 10\\;\\text{m}$ و $a = 2\\;\\text{m}$ داریم: $x_1^* = 5 - 0.5 = 4.5\\;\\text{m}$.',
            simplerExampleEn: 'For $L = 10\\;\\text{m}$ and $a = 2\\;\\text{m}$, $x_1^* = 5 - 0.5 = 4.5\\;\\text{m}$.',
            deeperNoteFa: 'در این موقعیت چرخ دوم در $5.20 + 3.20 = 8.40\\;\\text{m}$ و وسط فاصلهٔ چرخ اول تا برآیند ($6.80\\;\\text{m}$) دقیقاً روی مرکز دهانه ($6.00\\;\\text{m}$) است!',
            deeperNoteEn: 'Wheel 2 sits at $8.40\\;\\text{m}$ and the resultant sits at $6.80\\;\\text{m}$ — midspan ($6.00\\;\\text{m}$) bisects $5.20\\;\\text{m}$ and $6.80\\;\\text{m}$!',
            remedialNoteFa: 'محاسبه کن: $12.0/2 - 3.2/4 = 6.0 - 0.8 = 5.20\\;\\text{m}$.',
            remedialNoteEn: 'Compute $12.0/2 - 3.2/4 = 6.0 - 0.8 = 5.20\\;\\text{m}$.',
            solutionFa: '$x_1^* = 6.00 - 0.80 = 5.20\\;\\text{m}$ (و چرخ دوم در $8.40\\;\\text{m}$).',
            solutionEn: '$x_1^* = 6.00 - 0.80 = 5.20\\;\\text{m}$ (with Wheel 2 at $8.40\\;\\text{m}$).',
            solutionLatex: 'x_1^* = \\frac{12.0}{2} - \\frac{3.2}{4} = 5.20\\;\\text{m}',
            misconceptions: [
              {
                matchRange: [4.25, 4.55],
                feedbackFa: 'این موقعیت متقارن ($L/2 - a/2 = 4.40\\;\\text{m}$) است که بیشینهٔ خیز را می‌دهد نه بیشینهٔ لنگر! در قضیهٔ باره باید $a/4$ کم کنی تا به $5.20\\;\\text{m}$ برسی.',
                feedbackEn: 'That is the symmetric position ($L/2 - a/2 = 4.40\\;\\text{m}$), which maximizes deflection rather than moment! Subtract $a/4$ for Barré ($5.20\\;\\text{m}$).',
              },
            ],
          },
          {
            id: 'f11_ind_wt1_s2',
            promptFa: 'گام ۲: با دانستن $M_{\\text{stat}} = 721.07\\;\\text{kN}\\cdot\\text{m}$ و $M_{\\text{imp}} = 901.33\\;\\text{kN}\\cdot\\text{m}$، محدودهٔ تنش **خستگی** بال کششی پایینی ($\\Delta\\sigma_{\\text{bot}}$) چند مگاپاسکال است؟',
            promptEn: 'Step 2: Given $M_{\\text{stat}} = 721.07\\;\\text{kN}\\cdot\\text{m}$ and $M_{\\text{imp}} = 901.33\\;\\text{kN}\\cdot\\text{m}$, what is the bottom-flange cyclic **fatigue** stress range $\\Delta\\sigma_{\\text{bot}}$ in MPa?',
            inputType: 'number',
            expectedNumber: 138.7,
            tolerance: 1.5,
            unit: 'MPa',
            hintFa: 'یادآوری حیاتی: در کنترل خستگی چرخه‌ای، ضریب ضربهٔ $+25\\%$ اعمال **نمی‌شود**! از $M_{\\text{stat}}$ استفاده کن.',
            hintEn: 'Key rule: cyclic fatigue checks use **unfactored static** loads with NO $+25\\%$ impact! Use $M_{\\text{stat}}$.',
            simplerExampleFa: 'تقسیم $M$ بر حسب $\\text{kN}\\cdot\\text{m}$ بر $S_x$ بر حسب $10^6\\;\\text{mm}^3$ مستقیماً تنش بر حسب $\\text{MPa}$ می‌دهد.',
            simplerExampleEn: 'Dividing $M$ in $\\text{kN}\\cdot\\text{m}$ by $S_x$ in $10^6\\;\\text{mm}^3$ yields stress directly in $\\text{MPa}$.',
            deeperNoteFa: 'تنش $138.7\\;\\text{MPa}$ در ردهٔ جزئیات جوش پیوسته (Category B) ایمن است اما برای یک جوش گوشهٔ منقطع یا اتصال بد (Category D/E) ترک خستگی ایجاد می‌کند!',
            deeperNoteEn: '$138.7\\;\\text{MPa}$ can survive continuous web-to-flange welds (Category B), yet rapidly cracks poor transverse weld details (Category D/E)!',
            remedialNoteFa: 'محاسبه کن: $721.07 / 5.20 = 138.67\\;\\text{MPa}$.',
            remedialNoteEn: 'Compute $721.07 / 5.20 = 138.67\\;\\text{MPa}$.',
            solutionFa: '$\\Delta\\sigma_{\\text{bot}} = 721.07 / 5.20 = 138.7\\;\\text{MPa}$ (بدون ضربهٔ $+25\\%$).',
            solutionEn: '$\\Delta\\sigma_{\\text{bot}} = 721.07 / 5.20 = 138.7\\;\\text{MPa}$ (unfactored static, no impact).',
            solutionLatex: '\\Delta\\sigma_{\\text{bot}} = \\frac{721.07\\times 10^6}{5.20\\times 10^6} = 138.7\\;\\text{MPa}',
            misconceptions: [
              {
                matchRange: [170, 176],
                feedbackFa: 'از $M_{\\text{imp}} = 901.33$ استفاده کردی! در کنترل خستگی چرخه‌ای (AISC Appendix 3 / DG7) ضریب ضربهٔ $+25\\%$ وارد نمی‌شود؛ باید از لنگر استاتیکی $721.07$ استفاده کنی تا به $138.7\\;\\text{MPa}$ برسی.',
                feedbackEn: 'You used $M_{\\text{imp}} = 901.33$! Cyclic fatigue checks omit the $+25\\%$ vertical impact factor; divide static $721.07$ by $5.20$ to get $138.7\\;\\text{MPa}$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_ind_q1',
        category: 'quiz',
        categoryFa: 'مفهومی — تفکیک کنترل‌ها',
        categoryEn: 'Conceptual — Separating Checks',
        questionFa: 'در طراحی تیر حمال جرثقیل سقفی برقی، ضریب ضربهٔ قائم ($+25\\%$) در کدام یک از کنترل‌های زیر اعمال می‌شود؟',
        questionEn: 'In designing a runway girder for an electric overhead crane, where is the $+25\\%$ vertical impact factor applied?',
        optionsFa: [
          'در هر سه کنترل مقاومت، خستگی چرخه‌ای و خیز خدماتی',
          'فقط در کنترل مقاومت (و نه در خستگی چرخه‌ای و خیز خدماتی)',
          'فقط در کنترل خیز خدماتی $L/600$',
          'فقط برای محاسبهٔ نیروی ترمز طولی جرثقیل',
        ],
        optionsEn: [
          'In all three: strength, cyclic fatigue, and serviceability deflection',
          'Only in strength checks (omitted from cyclic fatigue and serviceability deflection)',
          'Only in serviceability $L/600$ deflection checks',
          'Only when computing longitudinal crane braking force',
        ],
        correctIndex: 1,
        solutionFa:
          'مطابق AISC Design Guide 7، ضریب ضربهٔ $+25\\%$ فقط روی بارهای قائم در کنترل‌های **مقاومت** اعمال می‌شود؛ محدودهٔ تنش خستگی ($\\Delta\\sigma$) و خیز خدماتی ($\\delta_{\\text{mid}}$) با بارهای استاتیکی بدون ضریب و بدون ضربه ارزیابی می‌شوند.',
        solutionEn:
          'Per AISC Design Guide 7, $+25\\%$ vertical impact applies to **strength** checks only; cyclic fatigue stress range ($\\Delta\\sigma$) and serviceability deflection ($\\delta_{\\text{mid}}$) use unfactored static wheel loads without impact.',
      },
      {
        id: 'f11_ind_q2',
        category: 'quiz',
        categoryFa: 'مسیر بار صنعتی',
        categoryEn: 'Industrial Load Path',
        questionFa: 'نیروی ترمز طولی جرثقیل سقفی ($10\\%$ کل بار چرخ‌ها) از طریق کدام عضو اصلی سوله باید به پی منتقل شود؟',
        questionEn: 'Which primary industrial building element should carry longitudinal crane braking forces ($10\\%$ of total wheel load) down to the foundation?',
        optionsFa: [
          'کابل‌های سقف معلق سالن',
          'بادبند ضربدری طولی در دهانهٔ مهاربندی ردیف ستون‌ها (Longitudinal Bracing Bay)',
          'خمش حول محور ضعیف کنسول ستون‌ها',
          'لاپه‌های سقفی (Purlins)',
        ],
        optionsEn: [
          'Suspended roof cables',
          'Dedicated longitudinal X-bracing bay in the column line',
          'Weak-axis bending of column corbels',
          'Roof purlins',
        ],
        correctIndex: 1,
        solutionFa:
          'نیروی ترمز طولی از ریل به تیر حمال و از طریق اتصالات طولی به دهانهٔ **بادبند ضربدری طولی** در ردیف ستون‌ها منتقل می‌شود تا مستقیماً و بدون تغییرمکان طولی شدید وارد پی شود.',
        solutionEn:
          'Longitudinal braking transfers from rail to runway girder and axially along the girder line into a dedicated **longitudinal X-bracing bay**, delivering the force directly to the foundation.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac06',
        lessonId: 'f6_plate_girder',
        labelFa: 'تیرورق و سخت‌کننده‌ها (دانشکده ۶)',
        labelEn: 'Steel Plate Girders & Stiffeners (Fac. 6)',
        relationFa: 'طراحی جان، کمانش برشی و سخت‌کننده‌های تکیه‌گاهی در تیر حمال جرثقیل',
        relationEn: 'Web slenderness, shear buckling, and bearing stiffeners in crane girders',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac06',
        lessonId: 'f6_fatigue',
        labelFa: 'خستگی چرخه‌ای و مکانیک شکست فولاد (دانشکده ۶)',
        labelEn: 'Cyclic Fatigue & Fracture Mechanics (Fac. 6)',
        relationFa: 'منحنی S-N و رده‌بندی جزئیات جوشی AISC Appendix 3 در تیر حمال',
        relationEn: 'S-N curves and AISC Appendix 3 weld detail categories for crane runways',
        direction: 'bidirectional',
      },
      {
        facultyId: 'fac02',
        lessonId: 'f2_influence_lines',
        labelFa: 'خطوط تأثیر و بارهای متحرک (دانشکده ۲)',
        labelEn: 'Influence Lines & Moving Loads (Fac. 2)',
        relationFa: 'مبنای تحلیلی قضیهٔ باره و موقعیت‌های بحرانی چرخ‌های متحرک',
        relationEn: 'Analytical basis for Barré’s theorem and moving wheel envelopes',
        direction: 'prerequisite',
      },
    ],
  },
};
