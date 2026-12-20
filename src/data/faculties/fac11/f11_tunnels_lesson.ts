import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 3 Complete Pedagogical Rewrite
 * Lesson: Rock Tunnels — Excavation Sequence, NATM Ground–Support Interaction & Barton Q-System (CE-993)
 */
export const F11_TUNNELS_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_tunnels',
  facultyId: 'fac11',
  code: 'CE-993',
  titleFa: 'تونل‌های سنگی: توالی حفاری، رفتار توده‌سنگ، روش NATM، سیستم Q بارتون و پایش تغییرشکل',
  titleEn: 'Rock Tunnels: Excavation Sequence, Rock-Mass Arching, NATM, Barton Q-System & Monitoring',
  prerequisitesFa: [
    'تنش‌های برجا و اصل تنش مؤثر (دانشکده ۳)',
    'تنش در مقطع حلقوی و دایرهٔ مور (دانشکده ۱)',
  ],
  prerequisitesEn: [
    'In-situ stresses & effective stress principle (Fac. 3)',
    'Ring compression & Mohr’s circle (Fac. 1)',
  ],
  learningObjectivesFa: [
    'ترسیم چرخهٔ کامل ساخت تونل سنگی از مقطع حفاری و قوس‌زنی توده‌سنگ تا توالی سینهٔ کار/پله/کف، نگهداری اولیه، پایش تغییرشکل و پوشش نهایی.',
    'توضیح منطق برهم‌کنش زمین–نگهداری (Ground Reaction Curve) در NATM و پیامدهای نصب خیلی زود (صلب) یا خیلی دیر نگهداری.',
    'محاسبهٔ شاخص کیفیت توده‌سنگ بارتون ($Q$)، فشار نگهداری سقف ($P_{\\text{roof}}$)، نیروی حلقوی آستر ($T_{\\text{hoop}}$) و تحلیل حساسیت تک‌پارامتری در آزمایشگاه `tunnel_rock_support`.',
    'تشخیص مرزهای روش تجربی $Q$ (مخصوص توده‌سنگ و غیرقابل تعمیم به خاک) و ناکافی‌بودن ضریب اطمینان فشاری خالص برای تضمین ایمنی خمشی آستر.',
  ],
  learningObjectivesEn: [
    'Trace the full rock-tunnel workflow from excavation profile and rock arching through heading/bench/invert sequence, primary support, convergence monitoring, and final lining.',
    'Explain NATM ground–support interaction and why installing support either too rigidly at zero convergence or too late increases liner demand or causes loosening.',
    'Compute Barton rock mass quality $Q$, empirical roof support pressure $P_{\\text{roof}}$, circular hoop thrust $T_{\\text{hoop}}$, and single-parameter Q sensitivity in `tunnel_rock_support`.',
    'Distinguish empirical Q-system limits (jointed rock masses only — never soft soil) and explain why axial compressive safety factor alone cannot certify asymmetric bending safety.',
  ],
  introductionFa:
    '**سؤال آغازین:** فرض کن تونلی به عرض $10.5\\;\\text{m}$ در دل کوه حفر می‌شود؛ اگر بلافاصله پس از انفجار، یک آستر بتنی فوق‌العاده صلب در تغییرشکل صفر ($u_r = 0$) نصب کنیم، آیا بار روی آستر کمترین مقدار ممکن خواهد بود؟ پاسخ در مهندسی تونل غافلگیرکننده است: **خیر!** در تونل سنگی، خود توده‌سنگ پیرامون هم «منبع بار» است و هم «اصلی‌ترین عضو باربر». با اجازه دادن به یک همگرایی کوچک و کنترل‌شده، قوس فشاری طبیعی در سنگ فعال می‌شود و بخش عمدهٔ وزن کوه را خود سنگ تحمل می‌کند؛ نگهداری اولیه فقط برای حفظ محصورشدگی (Confinement) و جلوگیری از ریزش گوه‌هاست.',
  introductionEn:
    '**Opening Question:** Suppose a $10.5\\;\\text{m}$ rock tunnel is excavated inside a mountain. If we lock in an infinitely stiff concrete lining immediately at zero radial movement ($u_r = 0$), does that minimize the load on the lining? Surprisingly, **no!** In rock tunneling, the surrounding rock mass is both the load source and the primary load-bearing arch. Controlled radial relaxation activates natural rock arching so the ground carries most overburden, while primary support preserves confinement and arrests wedge fallout.',
  conceptualExplanationFa: [
    '**۱. مقطع حفاری و رفتار توده‌سنگ (Rock Mass Behavior):** توده‌سنگ برخلاف فولاد یک محیط پیوسته و همگن نیست؛ شبکه‌ای از بلوک‌های سنگی جداشده با درزه‌ها، شکاف‌ها و آب زیرزمینی است. مقطع نعل‌اسبی یا دایره‌ای (Horseshoe / Circular) طوری انتخاب می‌شود که تنش‌های برجا بدون تمرکز کششی شدید دور حفره بچرخند و یک **قوس فشاری طبیعی (Rock Arch)** تشکیل دهند. در سنگ سالم و درزه‌دار، پایداری توسط لغزش گوه‌های سنگی (Wedge Fallout) کنترل می‌شود؛ در عمق زیاد و سنگ ضعیف، رفتار **فشارشی زمان‌مند (Squeezing)** حاکم می‌گردد.',
    '**۲. توالی حفاری و روش مشاهده‌ای NATM:** در دهانه‌های بزرگ (مانند تونل ۱۰.۵ متری مترو یا جاده)، کل مقطع یک‌جا باز نمی‌شود؛ ابتدا **سینهٔ کار بالایی (Top Heading)** حفر و بلافاصله با شاتکریت و راک‌بولت تثبیت می‌شود، سپس **پله (Bench)** برداشته شده و نهایتاً **قوس کف (Invert)** بسته می‌شود تا حلقهٔ فشاری کامل گردد. مطابق نمودار کیفی **منحنی واکنش زمین–نگهداری (Ground–Support Interaction)**، نگهداری خیلی زود و صلب زیر بار برجا خرد می‌شود و نگهداری خیلی دیر پس از شروع سست‌شدگی (Loosening) با ریزش سقف روبه‌رو می‌شود. این نمودار مفهومی برای درک رفتار است و جایگزین تحلیل عددی اختصاصی پروژه نیست.',
    '**۳. نگهداری اولیه، پایش تغییرشکل و پوشش نهایی:** **نگهداری اولیه (Primary Support)** شامل شاتکریت الیافی (Shotcrete)، راک‌بولت‌های شعاعی (Rock Bolts) و در سنگ ضعیف قاب فولادی مشبک (Lattice Girder) است که بلافاصله پس از حفاری نصب می‌شود. پیش از اجرای **پوشش نهایی بتنی (Final Lining)** و لایهٔ آب‌بندی، ایستگاه‌های **پایش تغییرشکل (Convergence Monitoring)** — شامل منشورهای نوری همگرایی، اکستنسومتر و پیزومتر — باید ثابت کنند که نرخ جابه‌جایی دیواره‌ها به آستانهٔ پایدار رسیده است. در حفاری مکانیزه با **TBM**، قطعات پیش‌ساختهٔ بتنی (Precast Segments) حلقهٔ نگهداری را بلافاصله پشت سپر می‌بندند.',
    '**۴. طبقه‌بندی تجربی Q بارتون و حساسیت تک‌پارامتری:** شاخص $Q$ کیفیت توده‌سنگ را از حاصل‌ضرب سه نسبت فیزیکی می‌سازد: اندازهٔ بلوک ($RQD/J_n$)، مقاومت برشی درزه ($J_r/J_a$) و شرایط آب و تنش فعال ($J_w/SRF$). یک نکتهٔ کلیدی در رابطهٔ تجربی فشار سقف $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}$ آن است که $J_n$ و $J_r$ **هم درون $Q$ و هم بیرون آن** ظاهر می‌شوند؛ بنابراین $P_{\\text{roof}}$ به تغییر زبری درزه ($J_r^{-4/3}$) و تعداد دسته‌درزه‌ها ($J_n^{+5/6}$) بسیار حساس‌تر از تغییر $RQD$ یا $SRF$ (با توان $\\pm 1/3$) است!',
    '**۵. محدودیت‌های روش تجربی و مرز تحلیل آموزشی:** سیستم $Q$ بر پایهٔ داده‌های تجربی **تونل‌های سنگی** توسعه یافته است و **هرگز نباید به خاک‌های آبرفتی یا گودبرداری‌های شهری تعمیم داده شود** (برای سازه‌های زیرزمینی در خاک، درس مستقل `CE-998` را ببین). افزون بر این، تبدیل $P_{\\text{roof}}$ به نیروی محوری حلقوی $T_{\\text{hoop}} = P_{\\text{roof}}(B/2)$ یک مدل آموزشی با فشار شعاعی یکنواخت است؛ ضریب اطمینان فشاری بالا (مثلاً $15.9$) به تنهایی مجوز اعلام ایمنی اجرایی نیست، زیرا بارگذاری نامتقارن گوه‌ها، لنگر خمشی و برش در شاتکریت نازک و فشار آب هیدرواستاتیک پشت پوشش نهایی باید جداگانه کنترل شوند.',
  ],
  conceptualExplanationEn: [
    '**1. Excavation Profile & Rock Mass Behavior:** Rock is not a homogeneous continuum; it is an interlocked mosaic of blocks separated by joints and groundwater. Horseshoe or circular profiles guide in-situ stresses smoothly around the opening to form a **natural compressive rock arch**. In jointed rock, discrete wedge fallout governs; in weak deep rock, time-dependent **squeezing** controls convergence.',
    '**2. Excavation Sequence & NATM Ground–Support Interaction:** Wide openings (such as a $10.5\\;\\text{m}$ highway or metro tunnel) are excavated sequentially: **Top Heading** advance and primary stabilization first, followed by **Bench** excavation and prompt **Invert Closure** to lock the compression ring. On the qualitative **Ground Reaction Curve (GRC)**, overly rigid support placed at zero displacement attracts crushing stress, while overly delayed support invites roof loosening. Note that the GRC diagram is a qualitative behavioral tool, not a substitute for site-specific numerical modeling.',
    '**3. Primary Support, Deformation Monitoring & Final Lining:** **Primary support** (fiber-reinforced shotcrete, radial rock bolts, and lattice girders in poor rock) stabilizes the newly exposed ground. Before installing waterproofing membranes and the permanent **final concrete lining**, **deformation monitoring** (optical convergence prisms, borehole extensometers, and piezometers) must confirm that convergence rates have stabilized. In mechanized **TBM** drives, precast segmental rings close the lining directly behind the shield.',
    '**4. Barton Empirical Q-System & Single-Parameter Leverage:** Barton’s $Q$ multiplies three physical ratios: block size ($RQD/J_n$), inter-block joint shear strength ($J_r/J_a$), and active water/stress regime ($J_w/SRF$). Critically, in the empirical roof pressure estimate $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}$, both $J_n$ and $J_r$ appear **inside $Q$ and explicitly outside $Q$** — giving joint roughness ($J_r^{-4/3}$) and joint-set count ($J_n^{+5/6}$) far stronger leverage than $RQD$, $J_a$, $J_w$, or $SRF$ ($\\pm 1/3$ power).',
    '**5. Empirical Limits & Educational vs. Execution Boundary:** Barton’s Q-System is strictly empirical for **jointed rock masses** and **must never be extrapolated to soft soils or urban cut-and-cover excavations** (covered independently in `CE-998`). Moreover, uniform ring thrust $T_{\\text{hoop}} = P_{\\text{roof}}(B/2)$ ignores asymmetric rock-wedge bending, high horizontal-to-vertical stress ratios, and external water pressure; a high pure-compression safety factor (e.g., $15.9$) is never sufficient by itself to certify final lining safety.',
  ],
  definitions: [
    {
      termFa: 'شاخص کیفیت توده‌سنگ بارتون ($Q$)',
      termEn: 'Barton Q-Index',
      defFa: 'معیار تجربی رده‌بندی توده‌سنگ (از $0.001$ تا $1000$) بر پایهٔ شش پارامتر $RQD, J_n, J_r, J_a, J_w, SRF$؛ فقط برای سنگ‌های درزه‌دار معتبر است.',
      defEn: 'Empirical rock mass quality rating ($0.001$ to $1000$) from six parameters ($RQD, J_n, J_r, J_a, J_w, SRF$); valid for jointed rock masses only.',
    },
    {
      termFa: 'نسبت نگهداری حفاری ($ESR$)',
      termEn: 'Excavation Support Ratio',
      defFa: 'ضریب اهمیت کاربری که دهانهٔ واقعی تونل ($B$) را به بعد معادل $D_e = B/ESR$ تبدیل می‌کند (برای تونل جاده و مترو معمولاً $ESR = 1.0$).',
      defEn: 'Usage-importance factor converting actual span $B$ into equivalent dimension $D_e = B/ESR$ ($ESR = 1.0$ for typical highway/metro tunnels).',
    },
    {
      termFa: 'منحنی واکنش زمین (GRC)',
      termEn: 'Ground Reaction Curve',
      defFa: 'رابطهٔ مفهومی میان فشار داخلی نگهداری ($P_i$) و همگرایی شعاعی دیواره ($u_r$) که زمان‌بندی بهینهٔ نصب نگهداری در روش NATM را توضیح می‌دهد.',
      defEn: 'Conceptual curve relating radial support pressure $P_i$ to inward tunnel wall convergence $u_r$, illustrating NATM support timing.',
    },
    {
      termFa: 'پایش همگرایی (Convergence Monitoring)',
      termEn: 'Deformation / Convergence Monitoring',
      defFa: 'اندازه‌گیری دوره‌ای تغییر فاصلهٔ نقاط نشانه روی دیواره و تاج تونل برای اطمینان از تثبیت تغییرشکل‌ها پیش از اجرای پوشش نهایی.',
      defEn: 'Periodic optical/extensometer measurement of tunnel wall inward movement to verify stabilization before casting the final lining.',
    },
  ],
  formulas: [
    {
      nameFa: 'شاخص کیفیت توده‌سنگ بارتون ($Q$) و بعد معادل دهانه',
      nameEn: 'Barton Rock Mass Quality ($Q$) & Equivalent Span',
      latex: 'Q = \\frac{RQD}{J_n} \\cdot \\frac{J_r}{J_a} \\cdot \\frac{J_w}{SRF}, \\qquad D_e = \\frac{B}{ESR}',
      symbolsFa: '$RQD$: درصد مغزه سالم (٪)، $J_n$: ضریب دسته‌درزه، $J_r$: زبری درزه، $J_a$: هوازدگی/پرشدگی، $J_w$: آب درزه، $SRF$: ضریب تنش برجا، $B$: دهانهٔ حفاری ($\\text{m}$).',
      symbolsEn: '$RQD$: Rock Quality Designation (%), $J_n$: joint sets, $J_r$: roughness, $J_a$: alteration, $J_w$: water factor, $SRF$: stress reduction factor, $B$: span (m).',
    },
    {
      nameFa: 'فشار تجربی نگهداری سقف بارتون ($P_{\\text{roof}}$)',
      nameEn: 'Barton Empirical Roof Support Pressure ($P_{\\text{roof}}$)',
      latex: 'P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}\\times 98.0665 \\quad (\\text{kPa})',
      symbolsFa: 'ضریب $98.0665$ واحد کلاسیک $\\text{kg/cm}^2$ را به $\\text{kPa}$ تبدیل می‌کند. توجه: $P_{\\text{roof}} \\propto J_n^{5/6}\\,J_r^{-4/3}\\,RQD^{-1/3}\\,J_a^{1/3}\\,J_w^{-1/3}\\,SRF^{1/3}$.',
      symbolsEn: 'Factor $98.0665$ converts classical $\\text{kg/cm}^2$ to $\\text{kPa}$. Note exact scaling: $P_{\\text{roof}} \\propto J_n^{5/6}\\,J_r^{-4/3}\\,RQD^{-1/3}\\,J_a^{1/3}\\,J_w^{-1/3}\\,SRF^{1/3}$.',
    },
    {
      nameFa: 'نیروی حلقوی و کنترل فشاری خالص آستر (مدل متقارن مقدماتی)',
      nameEn: 'Preliminary Symmetric Ring Hoop Thrust & Axial Stress Check',
      latex: 'T_{\\text{hoop}} = P_{\\text{roof}}\\left(\\frac{B}{2}\\right), \\qquad \\sigma_{\\text{liner}} = \\frac{T_{\\text{hoop}}}{1000\\,t_{\\text{liner}}}, \\qquad FS_{\\text{axial}} = \\frac{0.85\\,f\'_c}{\\sigma_{\\text{liner}}}',
      symbolsFa: '$T_{\\text{hoop}}$ بر حسب $\\text{kN/m}$، $t_{\\text{liner}}$ ضخامت آستر بر حسب $\\text{m}$، $f\'_c$ و $\\sigma_{\\text{liner}}$ بر حسب $\\text{MPa}$. صرفاً کنترل محوری بدون خمش نامتقارن.',
      symbolsEn: '$T_{\\text{hoop}}$ in $\\text{kN/m}$, $t_{\\text{liner}}$ in $\\text{m}$, $f\'_c$ and $\\sigma_{\\text{liner}}$ in $\\text{MPa}$. Axial compression check only (excludes asymmetric bending).',
    },
  ],
  units: [
    { quantityFa: 'شاخص $Q$ بارتون', quantityEn: 'Barton Q-Index', siUnit: '— (بدون بعد)', noteFa: 'مقیاس لگاریتمی از 0.001 تا 1000 (مخصوص توده‌سنگ)', noteEn: 'Logarithmic rock-mass scale from 0.001 to 1000' },
    { quantityFa: 'فشار نگهداری سقف ($P_{\\text{roof}}$)', quantityEn: 'Roof Support Pressure', siUnit: 'kPa', noteFa: 'فشار تجربی شعاعی در تاج تونل ($1\\;\\text{kg/cm}^2 = 98.0665\\;\\text{kPa}$)', noteEn: 'Empirical crown support pressure ($1\\;\\text{kg/cm}^2 = 98.0665\\;\\text{kPa}$)' },
    { quantityFa: 'نیروی حلقوی آستر ($T_{\\text{hoop}}$)', quantityEn: 'Liner Hoop Thrust', siUnit: 'kN/m', noteFa: 'نیروی فشاری محوری در هر متر طول محور تونل', noteEn: 'Axial compression per meter run of tunnel' },
    { quantityFa: 'تنش فشاری آستر ($\\sigma_{\\text{liner}}$)', quantityEn: 'Liner Compressive Stress', siUnit: 'MPa', noteFa: 'فقط جزء محوری؛ خمش گوه جداگانه بررسی شود', noteEn: 'Axial component only; check asymmetric bending separately' },
  ],
  workedExample: {
    titleFa: 'بازبینی کامل رده‌بندی Q و آستر شاتکریت تونل سنگی ۱۰.۵ متری (هم‌تراز با آزمایشگاه tunnel_rock_support)',
    titleEn: 'Full-Precision Barton Q-System & Liner Check for a 10.5 m Rock Tunnel (Parity with tunnel_rock_support)',
    givenFa:
      '**مدل و شرایط مرزی:** یک تونل سنگی با مقطع نعل‌اسبی/دایره‌ای به عرض $B = 10.5\\;\\text{m}$ ($R = B/2 = 5.25\\;\\text{m}$) و اهمیت $ESR = 1.0$ در توده‌سنگ درزه‌دار با پارامترهای $RQD = 72\\%،\\; J_n = 9،\\; J_r = 2.0،\\; J_a = 2.0،\\; J_w = 0.66،\\; SRF = 2.5$ حفر می‌شود. نگهداری اولیه شامل شاتکریت به ضخامت $t = 250\\;\\text{mm} = 0.25\\;\\text{m}$ و $f\'_c = 30\\;\\text{MPa}$ است. با فرض فشار شعاعی یکنواخت (جهت مثبت: فشار به داخل حلقه)، مقادیر $Q$، $P_{\\text{roof}}$، $T_{\\text{hoop}}$، $\\sigma_{\\text{liner}}$ و $FS_{\\text{axial}}$ را محاسبه و اعتبار مدل را نقد کنید.',
    givenEn:
      '**Model & Boundary Conditions:** A circular/horseshoe rock tunnel of span $B = 10.5\\;\\text{m}$ ($R = 5.25\\;\\text{m}$, $ESR = 1.0$) is driven through jointed rock ($RQD = 72\\%,\\; J_n = 9,\\; J_r = 2.0,\\; J_a = 2.0,\\; J_w = 0.66,\\; SRF = 2.5$). Primary shotcrete thickness is $t = 250\\;\\text{mm} = 0.25\\;\\text{m}$ with $f\'_c = 30\\;\\text{MPa}$. Assuming uniform radial inward pressure, compute $Q$, $P_{\\text{roof}}$, $T_{\\text{hoop}}$, $\\sigma_{\\text{liner}}$, and $FS_{\\text{axial}}$ without premature rounding, and critique the model limits.',
    steps: [
      {
        fa: '۱. محاسبهٔ سه نسبت فیزیکی و شاخص $Q$ بارتون (بدون گردکردن میانی):',
        en: '1. Compute the three physical ratios and exact Barton Q-index (no premature rounding):',
        latex: '\\frac{RQD}{J_n} = \\frac{72}{9} = 8.0,\\quad \\frac{J_r}{J_a} = \\frac{2.0}{2.0} = 1.0,\\quad \\frac{J_w}{SRF} = \\frac{0.66}{2.5} = 0.264 \\implies Q = 8.0\\times 1.0\\times 0.264 = 2.112\\;(\\text{Poor Rock})',
      },
      {
        fa: '۲. محاسبهٔ بعد معادل $D_e$ و فشار تجربی نگهداری سقف ($P_{\\text{roof}}$):',
        en: '2. Compute equivalent span $D_e$ and empirical roof support pressure $P_{\\text{roof}}$:',
        latex: 'D_e = \\frac{10.5}{1.0} = 10.50\\;\\text{m}, \\qquad P_{\\text{roof}} = \\frac{2\\sqrt{9}\\,(2.112)^{-1/3}}{3(2.0)}\\times 98.0665 = (2.112)^{-1/3}\\times 98.0665 = 76.435 \\approx 76.4\\;\\text{kPa}',
      },
      {
        fa: '۳. تعادل نیم‌حلقهٔ دایره‌ای ($2T_{\\text{hoop}} = P_{\\text{roof}}\\cdot B$) و کنترل تنش فشاری خالص آستر:',
        en: '3. Free-body equilibrium of a half-ring ($2T_{\\text{hoop}} = P_{\\text{roof}}\\cdot B$) and axial liner stress check:',
        latex: 'T_{\\text{hoop}} = 76.435 \\times 5.25 = 401.28 \\approx 401.3\\;\\text{kN/m},\\quad \\sigma_{\\text{liner}} = \\frac{401.28}{1000(0.25)} = 1.605 \\approx 1.61\\;\\text{MPa},\\quad FS_{\\text{axial}} = \\frac{0.85(30)}{1.605} = 15.89',
      },
      {
        fa: '۴. کنترل ابعادی و نقد مهندسی: $\\text{kPa}\\cdot\\text{m} = (\\text{kN/m}^2)\\cdot\\text{m} = \\text{kN/m}$ سازگار است و هر ۵ عدد دقیقاً با خروجی `tunnel_rock_support` برابرند. اما $FS_{\\text{axial}} = 15.89$ صرفاً مربوط به فشار متقارن است؛ در سنگ ضعیف ($Q = 2.11$)، ریزش گوهٔ نامتقارن یا بارگذاری یک‌طرفه می‌تواند لنگر خمشی و کشش موضعی در شاتکریت ایجاد کند که نیازمند الیاف/مش فولادی، راک‌بولت سیستماتیک و پایش همگرایی است.',
        en: '4. Dimensional & engineering critique: $\\text{kPa}\\cdot\\text{m} = \\text{kN/m}$ checks cleanly and all 5 values match `tunnel_rock_support` identically. However, $FS_{\\text{axial}} = 15.89$ evaluates uniform compression only; in Poor Rock ($Q = 2.11$), asymmetric wedge loads induce bending/tension in thin shotcrete, requiring reinforcement, systematic bolting, and convergence monitoring.',
      },
    ],
    answerFa:
      'توده‌سنگ در ردهٔ **ضعیف** ($Q = 2.11$) با $D_e = 10.50\\;\\text{m}$ و فشار سقف $P_{\\text{roof}} = 76.4\\;\\text{kPa}$ است؛ نیروی حلقوی $T_{\\text{hoop}} = 401.3\\;\\text{kN/m}$ تنش فشاری محوری $1.61\\;\\text{MPa}$ ($FS_{\\text{axial}} = 15.89$) می‌دهد که فقط بخش فشاری متقارن را تأیید می‌کند و جایگزین کنترل خمش نامتقارن، راک‌بولت و پایش همگرایی نیست.',
    answerEn:
      'Rock mass classifies as **Poor** ($Q = 2.11$, $D_e = 10.50\\;\\text{m}$, $P_{\\text{roof}} = 76.4\\;\\text{kPa}$); uniform hoop thrust is $T_{\\text{hoop}} = 401.3\\;\\text{kN/m}$ ($\\sigma = 1.61\\;\\text{MPa}$, $FS_{\\text{axial}} = 15.89$), verifying pure axial compression only — asymmetric bending, rock bolting, and convergence monitoring remain mandatory.',
  },
  diagramType: 'spec_tunnel_qsys',
  diagramCaptionFa: 'مقطع نعل‌اسبی تونل سنگی با راک‌بولت‌های شعاعی، شاتکریت اولیه و حلقهٔ فشاری آستر.',
  diagramCaptionEn: 'Horseshoe rock tunnel profile with radial rock bolts, primary shotcrete, and compressive liner ring.',
  commonMistakesFa: [
    'تعمیم دادن سیستم تجربی Q بارتون به خاک‌های آبرفتی، رس نرم یا گودبرداری‌های شهری (سیستم Q فقط برای توده‌سنگ درزه‌دار است!).',
    'فریب خوردن از عدد بزرگ ضریب اطمینان فشاری خالص ($FS = 15.89$) و نادیده گرفتن خمش نامتقارن گوه‌ها، برش پانچینگ اطراف بولت و آب‌بندی.',
    'تأخیر در بستن قوس کف (Invert Closure) در زون‌های گسلی با $SRF$ بالا که باعث ترک‌خوردگی شدید تاج و نشست پایه‌ها می‌شود.',
    'نصب آستر بسیار صلب در تغییرشکل صفر یا برعکس رها کردن سقف بدون پایش همگرایی تا شروع ریزش.',
  ],
  commonMistakesEn: [
    'Extrapolating Barton’s empirical Q-system to soft alluvial soils or urban cut-and-cover stations (Q applies strictly to jointed rock masses).',
    'Treating a high pure-compression axial safety factor ($FS = 15.89$) as full design certification while ignoring asymmetric rock-wedge bending and bolt punching.',
    'Delaying invert closure in squeezing fault zones (high $SRF$), causing crown shotcrete cracking and wall-foot convergence.',
    'Locking in overly rigid support at zero convergence or leaving the heading unmonitored until roof loosening develops.',
  ],
  practicalNotesFa: [
    'در آزمایشگاه سازه‌های خاص (`special_structures_lab`، حالت `tunnel_rock_support`) اثر تغییر تک‌تک پارامترهای $Q$ (به‌ویژه اثر شدید $J_r$ و $J_n$) را با تغییر ضخامت شاتکریت و دهانه مقایسه کن.',
    'برای سازه‌های زیرزمینی در محیط خاکی شهری (ایستگاه مترو با ساخت از سطح، فشار آب، شناوری و نشست همسایه) حتماً درس مستقل `CE-998` (سازه‌های زیرزمینی) را مطالعه کن.',
  ],
  practicalNotesEn: [
    'Use the canonical Special Structures Lab (`special_structures_lab`, mode `tunnel_rock_support`) to test single-parameter Q sensitivity (especially $J_r$ and $J_n$) alongside span and liner thickness.',
    'For urban underground structures in soil (cut-and-cover metro stations, hydrostatic uplift, buoyancy, and neighbor settlement), study the standalone lesson `CE-998` (Underground Structures).',
  ],
  exercises: [
    {
      id: 'f11_ex_tun_behavior',
      questionFa:
        '۱. (فهم رفتار — NATM و قوس‌زنی): چرا در روش NATM معمولاً پس از حفاری سینهٔ کار در سنگ متوسط، به‌جای اجرای فوری پوشش نهایی بتنی ضخیم و صلب، ابتدا نگهداری اولیهٔ شکل‌پذیرتر (شاتکریت + راک‌بولت) نصب می‌شود و پوشش نهایی تا تثبیت نرخ همگرایی به تعویق می‌افتد؟',
      questionEn:
        '1. (Behavioral — NATM & Arching): Why does NATM install relatively flexible primary support (shotcrete + rock bolts) first and delay the rigid final concrete lining until monitored convergence rates stabilize?',
      solutionFa:
        'اجازه دادن به همگرایی شعاعی کوچک و کنترل‌شده، قوس فشاری طبیعی توده‌سنگ را فعال می‌کند و بخش عمدهٔ تنش برجا را خود سنگ تحمل می‌کند. اگر پوشش نهایی ضخیم و صلب در تغییرشکل صفر بسته شود، بار بسیار بزرگی جذب کرده و ترک می‌خورد. پایش همگرایی تضمین می‌کند که قبل از شروع سست‌شدگی و پس از تثبیت کامل جابه‌جایی، پوشش نهایی اجرا شود.',
      solutionEn:
        'Controlled radial convergence mobilizes the natural compressive rock arch so the ground carries most in-situ stress. Locking in a thick rigid final lining at $u_r \\approx 0$ attracts excessive stress and cracking. Convergence monitoring verifies that deformation has stabilized before casting the permanent lining.',
    },
    {
      id: 'f11_ex_tun_numeric',
      questionFa:
        '۲. (محاسبه — ورود به زون گسلی و آبدار): در مثال تونل $10.5\\;\\text{m}$، اگر جبههٔ کار وارد یک زون خردشده با جریان شدید آب ($J_w = 0.33$) و فشارش سنگ ($SRF = 5.0$) شود (سایر پارامترها ثابت)، مقدار جدید $Q$، فشار سقف $P_{\\text{roof}}$ و نیروی حلقوی $T_{\\text{hoop}}$ چقدر می‌شود؟ نسبت رشد فشار سقف چند برابر است؟',
      questionEn:
        '2. (Numerical — Fault & High Water Inflow): In the $10.5\\;\\text{m}$ tunnel example, if the heading enters a fault zone with high water inflow ($J_w = 0.33$) and squeezing ($SRF = 5.0$) while other parameters stay unchanged, find the new $Q$, $P_{\\text{roof}}$, and $T_{\\text{hoop}}$, plus the pressure growth factor.',
      solutionFa:
        'نصف شدن $J_w$ و دو برابر شدن $SRF$ هرکدام $Q$ را نصف می‌کنند؛ بنابراین $Q$ به یک‌چهارم ($0.528$ — سنگ بسیار ضعیف) سقوط می‌کند. چون $P_{\\text{roof}} \\propto Q^{-1/3}$ است، فشار سقف به اندازهٔ $4^{1/3} = 1.587$ برابر رشد کرده و از $76.4$ به $121.3\\;\\text{kPa}$ می‌رسد و نیروی حلقوی به $637.0\\;\\text{kN/m}$ افزایش می‌یابد.',
      solutionEn:
        'Halving $J_w$ and doubling $SRF$ cuts $Q$ by $4\\times$ to $Q = 0.528$ (Very Poor Rock). Because $P_{\\text{roof}} \\propto Q^{-1/3}$, roof support pressure grows by $4^{1/3} = 1.587\\times$ from $76.4$ to $121.3\\;\\text{kPa}$, lifting hoop thrust to $637.0\\;\\text{kN/m}$.',
      solutionLatex: 'Q_{\\text{new}} = \\frac{2.112}{4} = 0.528, \\quad P_{\\text{roof,new}} = 76.435 \\times 4^{1/3} = 121.3\\;\\text{kPa}, \\quad T_{\\text{hoop,new}} = 121.33(5.25) = 637.0\\;\\text{kN/m}',
    },
    {
      id: 'f11_ex_tun_critique',
      questionFa:
        '۳. (نقد و انتخاب مدل): یک مهندس جوان برای طراحی ایستگاه مترویی که به روش ساخت از سطح در عمق ۱۶ متری «رس و ماسهٔ آبرفتی اشباع» حفر می‌شود، مقادیر $RQD = 10\\%$ و $J_n = 20$ را وارد سیستم $Q$ بارتون می‌کند و از روی $FS_{\\text{axial}} > 10$ نتیجه می‌گیرد سازه ایمن است. دو خطای بنیادین این استدلال چیست؟',
      questionEn:
        '3. (Model Critique): A junior engineer designs a $16\\;\\text{m}$ deep cut-and-cover metro station in saturated alluvial sand and clay by plugging $RQD = 10\\%$ and $J_n = 20$ into Barton’s Q-System and concludes the box is safe because $FS_{\\text{axial}} > 10$. Identify the two fundamental modeling errors.',
      solutionFa:
        'خطای اول (خروج از دامنهٔ مدل): سیستم $Q$ یک روش تجربی مخصوص **توده‌سنگ‌های درزه‌دار** است؛ در خاک آبرفتی اصلاً مفهوم مغزهٔ سنگی ($RQD$) و زبری درزه ($J_r$) وجود ندارد و باید از مکانیک خاک (فشار جانبی مؤثر $K_0/K_a$، فشار هیدرواستاتیک آب، کنترل شناوری و نشست گود در `CE-998`) استفاده کرد. خطای دوم: حتی در تونل سنگی، $FS_{\\text{axial}}$ فقط فشار محوری متقارن را می‌سنجد و خمش دیواره‌ها، شناوری کف و نشست ساختمان‌های همسایه را بررسی نمی‌کند.',
      solutionEn:
        'Error 1 (Out-of-scope extrapolation): Barton’s Q-system is strictly empirical for **jointed rock masses**; alluvial soil has neither rock core $RQD$ nor joint roughness $J_r$, and must be designed via soil mechanics (effective lateral earth pressure, hydrostatic water thrust, buoyancy, and settlement — see `CE-998`). Error 2: Pure axial hoop $FS$ ignores asymmetric wall/slab bending, uplift floatation, and adjacent ground movements.',
    },
  ],
  summaryFa:
    'پایداری تونل سنگی بر قوس‌زنی توده‌سنگ، توالی منظم حفاری (سینهٔ کار، پله، بستن کف)، زمان‌بندی درست نگهداری اولیه و پایش مداوم همگرایی استوار است. سیستم تجربی $Q$ بارتون ابزار ارزشمندی برای برآورد اولیه در توده‌سنگ است (با حساسیت مضاعف به $J_r$ و $J_n$) اما هرگز نباید به خاک تعمیم داده شود یا جایگزین کنترل خمش و پایش میدانی گردد.',
  summaryEn:
    'Rock tunnel stability depends on mobilizing the natural rock arch through staged excavation (heading, bench, invert closure), timely primary support, and convergence monitoring. Barton’s empirical Q-System provides valuable rock-mass guidance (especially sensitive to $J_r$ and $J_n$), but must never be extrapolated to soil or substituted for asymmetric bending checks and instrumentation.',
  references: [
    'Barton, N., Lien, R., & Lunde, J. (1974). Engineering classification of rock masses for the design of tunnel support. Rock Mechanics, 6(4), 189–236.',
    'Hoek, E. Practical Rock Engineering (Course Notes on Rock Mass Classification & Ground–Support Interaction).',
    'FHWA (2009). Technical Manual for Design and Construction of Road Tunnels — Civil Elements (FHWA-NHI-10-034).',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'tunnel_rock_support',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    interactiveSandboxType: 'special_tunnel_q_lab',
    standardDisclaimerFa:
      'روابط سیستم $Q$ بارتون و حلقهٔ فشاری این درس برای آموزش و برآورد مقدماتی تونل‌های سنگی ارائه شده‌اند؛ طراحی اجرایی تونل نیازمند برداشت زمین‌شناسی مهندسی، تحلیل عددی تنش–کرنش (مانند FEM/DEM)، کنترل پایداری گوه‌ها و پایش ابزاردقیق کارگاهی است.',
    standardDisclaimerEn:
      'Barton Q-System equations and uniform ring thrust here are for rock-tunnel education and preliminary sizing only; final execution requires engineering geological mapping, numerical stress–strain modeling, kinematic wedge analysis, and field instrumentation.',
    beforeYouStartPrereqs: [
      {
        id: 'f11_tun_pre1',
        conceptFa: 'تنش برجا و نقش فشار آب در درزه‌ها',
        conceptEn: 'In-Situ Stress & Joint Water Pressure',
        quickCheckFa: 'اگر فشار آب درون درزه‌های یک توده‌سنگ افزایش یابد، مقاومت برشی بین بلوک‌ها چه تغییری می‌کند؟',
        quickCheckEn: 'If water pressure rises inside rock joints, what happens to shear resistance between blocks?',
        remedialTitleFa: 'مرور سریع اصل تنش مؤثر',
        remedialTitleEn: 'Quick Effective Stress Refresher',
        remedialBodyFa:
          'فشار آب منفذی ($u$) تنش عمودی مؤثر روی سطح درزه ($\\sigma\'_n = \\sigma_n - u$) را کاهش می‌دهد و اصطکاک میان بلوک‌ها را افت می‌دهد؛ در سیستم بارتون این اثر با کاهش $J_w$ مدل می‌شود.',
        remedialBodyEn:
          'Pore water pressure $u$ reduces effective normal stress across joints ($\\sigma\'_n = \\sigma_n - u$), lowering inter-block friction — captured in Barton’s Q-system by a lower $J_w$.',
      },
      {
        id: 'f11_tun_pre2',
        conceptFa: 'تعادل حلقهٔ فشاری دایره‌ای',
        conceptEn: 'Circular Compression Ring Equilibrium',
        quickCheckFa: 'برای یک حلقهٔ دایره‌ای به شعاع $R$ زیر فشار شعاعی یکنواخت $P$، نیروی فشاری در دیواره چه رابطه‌ای با $P$ و $R$ دارد؟',
        quickCheckEn: 'For a circular ring of radius $R$ under uniform radial pressure $P$, how does hoop thrust $T$ relate to $P$ and $R$?',
        remedialTitleFa: 'تعادل نیم‌حلقه (دیگ جدارنازک)',
        remedialTitleEn: 'Half-Ring Equilibrium Refresher',
        remedialBodyFa:
          'با برش قطری حلقه، نیروی کل وارد بر قطر $B = 2R$ برابر $P\\cdot B$ است که توسط دو لبهٔ حلقه ($2T$) تحمل می‌شود؛ پس $T = P\\cdot R = P(B/2)$.',
        remedialBodyEn:
          'Cutting the ring across diameter $B = 2R$ balances projected load $P\\cdot B$ against two hoop forces $2T$, yielding $T = P\\cdot R = P(B/2)$.',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 1,
        derivationFa:
          'با جایگذاری $Q = (RQD/J_n)(J_r/J_a)(J_w/SRF)$ در $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}$، توان $J_n$ برابر $1/2 + 1/3 = +5/6$ و توان $J_r$ برابر $-1 - 1/3 = -4/3$ می‌شود؛ یعنی نصف شدن $J_r$ فشار سقف را $2^{4/3} \\approx 2.52$ برابر می‌کند.',
        derivationEn:
          'Substituting $Q = (RQD/J_n)(J_r/J_a)(J_w/SRF)$ into $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}$ yields $J_n^{5/6}$ and $J_r^{-4/3}$, so halving $J_r$ multiplies $P_{\\text{roof}}$ by $2^{4/3} \\approx 2.52$.',
        assumptionsFa: [
          'توده‌سنگ درزه‌دار در شرایط تونل سنگی با $J_n \\ge 1$.',
          'توزیع تقریباً هم‌سان فشار سقف برای برآورد اولیهٔ نگهداری.',
        ],
        assumptionsEn: [
          'Jointed rock mass with $J_n \\ge 1$ in rock tunneling conditions.',
          'Approximately uniform crown support demand for preliminary sizing.',
        ],
        limitationsFa: [
          'در خاک‌های بدون درزه (مانند ایستگاه‌های مترو در آبرفت) معتبر نیست.',
          'گوهٔ سنگی نامتقارن، لنگر خمشی آستر و سنگ‌های تورمی شدید را مستقیماً مدل نمی‌کند.',
        ],
        limitationsEn: [
          'Invalid in unjointed soils such as alluvial cut-and-cover metro stations.',
          'Does not capture asymmetric key-block wedge bending or heavily swelling ground.',
        ],
        standardBasis: 'Barton, Lien & Lunde (1974)',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_tun_wt1',
        titleFa: 'پیش‌بینی اثر نصف‌شدن زبری درزه ($J_r: 2.0 \\to 1.0$) روی فشار سقف',
        titleEn: 'Predict the Effect of Halving Joint Roughness ($J_r: 2.0 \\to 1.0$) on Roof Pressure',
        level: 'intermediate',
        contextFa:
          'در تونل $10.5\\;\\text{m}$ با مبنای $Q = 2.112$ و $P_{\\text{roof}} = 76.4\\;\\text{kPa}$، اگر فقط سطوح درزه‌ها از موج‌دار ($J_r = 2.0$) به صاف و مسطح ($J_r = 1.0$) تغییر کند:',
        contextEn:
          'In the $10.5\\;\\text{m}$ tunnel baseline ($Q = 2.112$, $P_{\\text{roof}} = 76.4\\;\\text{kPa}$), suppose ONLY joint roughness drops from smooth undulating ($J_r = 2.0$) to smooth planar ($J_r = 1.0$):',
        steps: [
          {
            id: 'f11_tun_wt1_s1',
            promptFa: 'گام ۱: مقدار جدید شاخص $Q$ چند می‌شود؟',
            promptEn: 'Step 1: What is the new Barton Q-index?',
            inputType: 'number',
            expectedNumber: 1.056,
            tolerance: 0.03,
            unit: '—',
            hintFa: '$J_r$ در صورت $Q$ با توان ۱ ظاهر می‌شود؛ پس نصف شدن $J_r$ شاخص $Q$ را نصف می‌کند.',
            hintEn: '$J_r$ enters $Q$ linearly in the numerator, so halving $J_r$ halves $Q$.',
            simplerExampleFa: 'اگر $Q = 4$ باشد و فقط $J_r$ نصف شود، $Q$ جدید برابر $2$ است.',
            simplerExampleEn: 'If $Q = 4$ and only $J_r$ is halved, the new $Q$ is $2$.',
            deeperNoteFa: 'مقدار $Q = 1.056$ درست بالای مرز $Q = 1.0$ میان «سنگ ضعیف» و «سنگ بسیار ضعیف» قرار می‌گیرد.',
            deeperNoteEn: '$Q = 1.056$ sits right at the $Q = 1.0$ boundary between Poor and Very Poor rock.',
            remedialNoteFa: 'در کسر $Q = (RQD/J_n)(J_r/J_a)(J_w/SRF)$، $J_r$ در صورت کسر دوم است.',
            remedialNoteEn: 'In $Q = (RQD/J_n)(J_r/J_a)(J_w/SRF)$, $J_r$ sits in the numerator of the second ratio.',
            solutionFa: '$Q_{\\text{new}} = 2.112 / 2 = 1.056$ (مرز سنگ ضعیف و بسیار ضعیف).',
            solutionEn: '$Q_{\\text{new}} = 2.112 / 2 = 1.056$ (borderline Very Poor Rock).',
            solutionLatex: 'Q_{\\text{new}} = \\frac{72}{9}\\times\\frac{1.0}{2}\\times\\frac{0.66}{2.5} = 1.056',
            misconceptions: [
              {
                matchRange: [4.0, 4.4],
                feedbackFa: 'برعکس شد! $J_r$ در صورت $Q$ است نه مخرج؛ کاهش زبری درزه کیفیت سنگ را کم می‌کند نه زیاد.',
                feedbackEn: 'Inverted! $J_r$ is in the numerator of $Q$; smoother joints weaken the rock mass.',
              },
            ],
          },
          {
            id: 'f11_tun_wt1_s2',
            promptFa: 'گام ۲: فشار سقف $P_{\\text{roof}}$ به چند کیلوپاسکال می‌رسد؟ (مراقب حضور دوگانهٔ $J_r$ باش!)',
            promptEn: 'Step 2: What is the new roof pressure $P_{\\text{roof}}$ in kPa? (Watch for $J_r$ appearing twice!)',
            inputType: 'number',
            expectedNumber: 192.6,
            tolerance: 2.0,
            unit: 'kPa',
            hintFa: 'چون $P_{\\text{roof}} \\propto J_r^{-4/3}$ است، با نصف شدن $J_r$ فشار سقف در $2^{4/3} \\approx 2.52$ ضرب می‌شود!',
            hintEn: 'Since $P_{\\text{roof}} \\propto J_r^{-4/3}$, halving $J_r$ multiplies $P_{\\text{roof}}$ by $2^{4/3} \\approx 2.52$!',
            simplerExampleFa: 'وقتی یک کمیت هم با توان $-1$ و هم با توان $-1/3$ اثر بگذارد، توان کل آن $-4/3$ می‌شود.',
            simplerExampleEn: 'Combining $-1$ and $-1/3$ exponents gives total exponent $-4/3$.',
            deeperNoteFa: 'در همین تونل، دو برابر کردن $SRF$ هم دقیقاً $Q$ را نصف می‌کند ولی فشار سقف را فقط $+26\\%$ ($96.3\\;\\text{kPa}$) بالا می‌برد!',
            deeperNoteEn: 'Doubling $SRF$ produces the exact same $Q = 1.056$, yet increases $P_{\\text{roof}}$ by only $+26\\%$ ($96.3\\;\\text{kPa}$)!',
            remedialNoteFa: 'در فرمول $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}\\times 98.0665$، $J_r$ را هم در $Q$ و هم در مخرج به‌روز کنید.',
            remedialNoteEn: 'Update $J_r$ both inside $Q$ and explicitly in the denominator of $P_{\\text{roof}} = \\frac{2\\sqrt{J_n}\\,Q^{-1/3}}{3\\,J_r}\\times 98.0665$.',
            solutionFa: '$P_{\\text{roof,new}} = 76.435 \\times 2^{4/3} = 192.6\\;\\text{kPa}$ ($+152\\%$ جهش نسبت به حالت مبنا).',
            solutionEn: '$P_{\\text{roof,new}} = 76.435 \\times 2^{4/3} = 192.6\\;\\text{kPa}$ ($+152\\%$ jump over baseline).',
            solutionLatex: 'P_{\\text{roof,new}} = \\frac{2\\sqrt{9}(1.056)^{-1/3}}{3(1.0)}\\times 98.0665 = 192.6\\;\\text{kPa}',
            misconceptions: [
              {
                matchRange: [93.0, 99.5],
                feedbackFa: 'فقط اثر $Q^{-1/3}$ ($\\times 1.26$) را حساب کردی و یادت رفت $J_r$ یک بار دیگر هم در مخرج فرمول $P_{\\text{roof}}$ ظاهر می‌شود! نتیجه باید ۲ برابر بزرگ‌تر ($192.6\\;\\text{kPa}$) باشد.',
                feedbackEn: 'You only applied $Q^{-1/3}$ ($\\times 1.26$) and missed the explicit $1/J_r$ in the denominator of $P_{\\text{roof}}$! Multiply by another factor of 2 to get $192.6\\;\\text{kPa}$.',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_tun_q1',
        category: 'quiz',
        categoryFa: 'مفهومی و حساسیت مدل',
        categoryEn: 'Conceptual & Model Sensitivity',
        questionFa: 'کدام تغییر تک‌پارامتری در سیستم Q بارتون بیشترین افزایش درصدی را در فشار نگهداری سقف ($P_{\\text{roof}}$) ایجاد می‌کند؟',
        questionEn: 'Which single-parameter halving of $Q$ causes the largest percentage jump in Barton roof support pressure $P_{\\text{roof}}$?',
        optionsFa: [
          'نصف شدن RQD (کیفیت مغزه)',
          'نصف شدن Jr (زبری سطوح درزه)',
          'دو برابر شدن SRF (ضریب تنش برجا)',
          'نصف شدن Jw (ضریب آب درزه)',
        ],
        optionsEn: [
          'Halving RQD (core quality)',
          'Halving Jr (joint surface roughness)',
          'Doubling SRF (stress reduction factor)',
          'Halving Jw (joint water factor)',
        ],
        correctIndex: 1,
        solutionFa:
          'هر چهار تغییر شاخص $Q$ را نصف می‌کنند، اما $J_r$ علاوه بر حضور در $Q$ به‌طور مستقیم در مخرج $P_{\\text{roof}}$ نیز هست ($P_{\\text{roof}} \\propto J_r^{-4/3}$) و فشار سقف را $2.52$ برابر می‌کند (در برابر $1.26$ برابر برای بقیه).',
        solutionEn:
          'All four halve $Q$, but $J_r$ also appears explicitly in the denominator of $P_{\\text{roof}}$ ($P_{\\text{roof}} \\propto J_r^{-4/3}$), raising roof pressure by $2.52\\times$ versus $1.26\\times$ for the others.',
      },
      {
        id: 'f11_tun_q2',
        category: 'quiz',
        categoryFa: 'توالی اجرا و پایش NATM',
        categoryEn: 'NATM Sequence & Monitoring',
        questionFa: 'در یک تونل سنگی NATM، چه زمانی اجرای پوشش نهایی بتنی (Final Lining) از نظر مهندسی مجاز است؟',
        questionEn: 'In an NATM rock tunnel, when is it appropriate to install the permanent final concrete lining?',
        optionsFa: [
          'بلافاصله پس از انفجار سینهٔ کار و پیش از هرگونه تغییرشکل',
          'تنها پس از آنکه ابزاردقیق پایش همگرایی تثبیت نرخ تغییرشکل دیواره را تأیید کند',
          'پیش از حفاری پله (Bench) و بستن قوس کف',
          'به محض آنکه ضریب اطمینان فشاری شاتکریت از ۱.۸ بیشتر شود',
        ],
        optionsEn: [
          'Immediately after blasting at zero radial deformation',
          'Only after convergence monitoring confirms wall deformation rates have stabilized',
          'Before bench excavation and invert closure',
          'As soon as axial shotcrete safety factor exceeds 1.8',
        ],
        correctIndex: 1,
        solutionFa:
          'در روش مشاهده‌ای NATM، نگهداری اولیه و بستن قوس کف ابتدا تغییرشکل‌ها را مهار می‌کنند و تنها پس از تأیید تثبیت نرخ همگرایی توسط پایش ابزاردقیق، لایهٔ آب‌بند و پوشش نهایی بتنی اجرا می‌شود.',
        solutionEn:
          'Under NATM, primary support and invert closure stabilize ground deformation first; waterproofing and the permanent final lining follow once convergence monitoring verifies stabilization.',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac11',
        lessonId: 'f11_underground',
        labelFa: 'سازه‌های زیرزمینی در خاک و ایستگاه مترو (CE-998)',
        labelEn: 'Underground Structures in Soil & Metro Stations (CE-998)',
        relationFa: 'تفاوت بنیادین تونل سنگی (Q-System) با گودبرداری خاکی و شناوری ایستگاه مترو',
        relationEn: 'Fundamental contrast between rock tunneling (Q-System) and soil cut-and-cover stations',
        direction: 'bidirectional',
      },
      {
        facultyId: 'fac03',
        lessonId: 'f3_effective_stress',
        labelFa: 'اصل تنش مؤثر و فشار آب منفذی (دانشکده ۳)',
        labelEn: 'Effective Stress & Pore Water Pressure (Fac. 3)',
        relationFa: 'مبنای فیزیکی اثر آب زیرزمینی ($J_w$) بر افت اصطکاک درزه‌ها',
        relationEn: 'Physical basis of groundwater pressure ($J_w$) reducing joint shear strength',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac01',
        lessonId: 'f1_mohr',
        labelFa: 'تبدیل تنش و دایرهٔ مور (دانشکده ۱)',
        labelEn: 'Stress Transformation & Mohr’s Circle (Fac. 1)',
        relationFa: 'تحلیل تنش‌های برجا و بازتوزیع تنش پیرامون مقطع حفرشده',
        relationEn: 'In-situ principal stresses and stress redistribution around an excavation',
        direction: 'prerequisite',
      },
    ],
  },
};
