import type { StandardUniversityLesson } from '../../university_lessons_types';

/**
 * Faculty 11 (CE-990) · Phase 4 Complete Pedagogical Rewrite
 * Lesson: Tall Buildings — Core/Frame/Outrigger Lateral Systems, Roof vs. Inter-Story Drift & P-Delta Stability (CE-994)
 */
export const F11_TALL_LESSON: StandardUniversityLesson = {
  subtopicId: 'f11_tall',
  facultyId: 'fac11',
  code: 'CE-994',
  titleFa: 'ساختمان‌های بلندمرتبه: هسته برشی، قاب پیرامونی، Outrigger، خیز بام در برابر دریفت طبقه و پایداری P-Delta',
  titleEn: 'Tall Buildings: Shear Core, Perimeter Frame, Outrigger Systems, Roof vs. Inter-Story Drift & P-Delta',
  prerequisitesFa: [
    'پایداری، کمانش و تحلیل مرتبه دوم P-Δ (دانشکده ۲ و دانشکده ۶)',
    'دینامیک سازه و سیستم‌های چنددرجه آزادی MDOF (دانشکده ۷)',
  ],
  prerequisitesEn: [
    'Frame stability, buckling & second-order P-Δ analysis (Fac. 2 & Fac. 6)',
    'Structural dynamics & MDOF systems (Fac. 7)',
  ],
  learningObjectivesFa: [
    'تفکیک دقیق نقش رفتاری هستهٔ برشی مرکزی (خمش طره‌ای $\\propto H^4/EI$)، قاب پیرامونی (تغییرشکل برشی $\\propto H^2/GA$)، سیستم لوله‌ای (تأخیر برشی) و نقش کیفی خرپای بازویی–کمربندی (Outrigger + Belt Truss).',
    'تمایز روشن میان سه معیار جداگانه: تغییرمکان کل بام ($\\Delta_{\\text{top}}$ و $H/500$)، دریفت نسبی بین‌طبقه ($\\Delta_i/h_s$) و شاخص پایداری کلی $P\\text{-}\\Delta$ ($\\theta$ و $B_2$).',
    'بازبینی کامل مثال برج ۴۰ طبقه ($160\\;\\text{m}$) هم‌تراز با آزمایشگاه `tall_building_wind` و تبیین چرایی مستقل‌بودن $\\theta$ از فشار باد $w_{\\text{wind}}$.',
    'تحلیل حساسیت سختی‌های خمشی ($EI$) و برشی ($GA$) و تشخیص محدودیت‌های مدل پیوستهٔ یک‌بعدی در برابر ترک‌خوردگی هسته و گردابه‌های عمود بر باد (Vortex Shedding).',
  ],
  learningObjectivesEn: [
    'Distinguish the behavioral roles of a central shear core (flexural cantilever $\\propto H^4/EI$), perimeter moment frame (shear racking $\\propto H^2/GA$), framed tubes (shear lag), and qualitative outrigger-belt systems.',
    'Clearly separate three distinct response metrics: overall roof drift ($\\Delta_{\\text{top}}$ vs. $H/500$), peak inter-story drift ($\\Delta_i/h_s$), and global $P\\text{-}\\Delta$ stability ($\\theta$ and $B_2$).',
    'Audit the 40-story ($160\\;\\text{m}$) wind example at full precision in parity with `tall_building_wind` and prove algebraically why $\\theta$ is invariant to wind pressure $w_{\\text{wind}}$.',
    'Evaluate flexural ($EI$) vs. shear ($GA$) stiffness sensitivity and identify where simplified continuum roof models fail (story drift peaks, cracked $I_{\\text{eff}}$, and cross-wind vortex shedding).',
  ],
  introductionFa:
    '**سؤال آغازین:** فرض کن برج ۴۰ طبقه‌ای به ارتفاع $160\\;\\text{m}$ زیر بار باد، خیز بامی برابر $313.8\\;\\text{mm}$ دارد؛ یعنی نسبت خیز بام برابر $H/510$ است و معیار معروف $H/500$ را پاس می‌کند. آیا از این نتیجه می‌توان مطمئن شد که دریفت همهٔ ۴۰ طبقه نیز کمتر از $h_s/500$ است و نازک‌کاری نما ترک نمی‌خورد؟ **خیر!** به دلیل ترکیب منحنی خمشی هسته (بیشترین شیب در طبقات بالا) و منحنی برشی قاب (بیشترین شیب در طبقات پایین)، دریفت بین‌طبقه در طبقهٔ ۲۴ به $h_s/449$ می‌رسد — سخت‌گیرانه‌تر از میانگین بام! در ساختمان‌های بلند، سختی جانبی و کنترل همزمان سه معیار جداگانه (**خیز بام**، **دریفت طبقه** و **پایداری $P\\text{-}\\Delta$**) بر طراحی حاکم است.',
  introductionEn:
    '**Opening Question:** Suppose a 40-story, $160\\;\\text{m}$ tower under uniform wind shows a roof displacement of $313.8\\;\\text{mm}$ — an overall ratio of $H/510$, comfortably passing the classic $H/500$ guideline. Does that guarantee every individual story stays below $h_s/500$ so facade glazing remains uncracked? **No!** Because core cantilever bending peaks near the roof while perimeter-frame shear racking peaks at the base, the combined inter-story drift peaks at Story 24 at $h_s/449$ — stricter than the roof average. In tall buildings, lateral stiffness governs, and engineers must track **roof displacement**, **inter-story drift**, and **global $P\\text{-}\\Delta$ stability** separately.',
  conceptualExplanationFa: [
    '**۱. چرا ارتفاع بلند معادلهٔ طراحی را عوض می‌کند ($H^4$ در برابر $H^2$):** در ساختمان کوتاه، مقاومت اعضای ثقلی و برش پایه اولویت دارد؛ اما در برج ۴۰ طبقه، لنگر واژگونی باد با $H^2$ و تغییرمکان خمشی طره‌ای با **توان چهارم ارتفاع ($H^4$)** رشد می‌کند. تنها $+20\\%$ افزایش ارتفاع ($160 \\to 192\\;\\text{m}$) با سختی ثابت، جزء خمشی خیز را $1.2^4 = 2.074$ برابر می‌کند! به همین دلیل، مهندس سازه باید بازوی اهرمی مقاوم در برابر واژگونی را از عرض هستهٔ مرکزی به کل پلان برج گسترش دهد.',
    '**۲. نقش‌های متمایز هستهٔ برشی، قاب پیرامونی، لوله و Outrigger:**\n- **هستهٔ برشی مرکزی (Central Shear Core):** مانند یک تیر طره‌ای عمودی عمل می‌کند؛ منحنی تغییرمکان آن مقعر به سمت باد است و **بیشترین دریفت بین‌طبقه در طبقات فوقانی** رخ می‌دهد.\n- **قاب خمشی پیرامونی (Perimeter Frame):** عمدتاً با خمش تیر–ستون (تغییرشکل برشی یا Shear Racking) تغییرشکل می‌دهد؛ منحنی آن محدب است و **بیشترین دریفت در طبقهٔ اول** (جایی که برش طبقه بیشینه است) ظاهر می‌شود.\n- **لولهٔ قاب‌دار (Framed Tube):** همان‌گونه که فضل‌الرحمان خان نشان داد، نزدیک‌کردن ستون‌های نما و اتصال آن‌ها با تیرهای عمیق محیطی کل پلان برج را به یک لولهٔ توخالی تبدیل می‌کند؛ با این حال انعطاف‌پذیری تیرهای پیرامونی پدیدهٔ **تأخیر برشی (Shear Lag)** ایجاد می‌کند که تنش ستون‌های گوشه را بیشتر از ستون‌های میانی بال می‌سازد.\n- **خرپای بازویی و کمربندی (Outrigger + Belt Truss — نمایش کیفی):** در ترازهای تأسیساتی، بازوهای صلب افقی هسته را به ستون‌های محیطی قفل می‌کنند تا با ایجاد زوج‌نیروی کشش–فشار محوری در ستون‌های نما، چرخش هسته را مهار کرده و نقطهٔ عطف در منحنی خیز ایجاد کنند. *هشدار آموزشی:* در این درس رفتار Outrigger صرفاً به صورت **کیفی** نشان داده می‌شود؛ درصد کاهش عددی خیز هرگز عدد ثابتی نیست و به تراز نصب، سختی محوری ستون‌ها، صلبیت خرپا و تحلیل اجزای محدود سه‌بعدی پروژه بستگی دارد.',
    '**۳. جداسازی سه‌گانهٔ پاسخ (خیز بام، دریفت بین‌طبقه، پایداری $P\\text{-}\\Delta$):** یکی از خطاهای کلاسیک دانشجویان، یکی گرفتن این سه معیار است:\n- **تغییرمکان کل بام ($\\Delta_{\\text{top}}$):** معیار کلی سختی تحت باد خدماتی (معمولاً مقایسه با $H/500$ تا $H/400$).\n- **دریفت نسبی طبقه ($\\Delta_i/h_s = (u_i - u_{i-1})/h_s$):** مستقیماً کرنش برشی نما، شیشه‌ها و تیغه‌های داخلی را کنترل می‌کند. برای خمش خالص، بیشینهٔ دریفت طبقه $4/3$ برابر میانگین بام (در طبقهٔ آخر) و برای برش خالص، $2$ برابر میانگین بام (در طبقهٔ اول) است؛ بنابراین میانگین $H/510$ هرگز تضمینی برای قبولی همهٔ طبقات نیست.\n- **شاخص پایداری $P\\text{-}\\Delta$ ($\\theta$ و $B_2$):** نسبت لنگر ثانویهٔ وزن ثقلی ($W\\cdot\\Delta_{\\text{top}}$) به لنگر اولیهٔ بار جانبی ($V_{\\text{base}}\\cdot H$). اگر $\\theta \\le 0.10$ باشد اثرات مرتبه دوم خفیف است؛ با نزدیک‌شدن به $0.25$ ناپایداری کلی تهدیدکننده می‌شود.',
    '**۴. شگفتی جبری: چرا $\\theta$ مستقل از فشار باد $w_{\\text{wind}}$ است؟** در مدل خطی الاستیک، هم خیز بام $\\Delta_{\\text{top}}$ و هم برش پایه $V_{\\text{base}} = w\\,H$ به صورت خطی متناسب با بار خطی باد $w$ هستند. وقتی نسبت $\\theta = \\frac{W\\,\\Delta_{\\text{top}}}{V_{\\text{base}}\\,H}$ را می‌نویسیم، **$w$ از صورت و مخرج به‌طور کامل ساده می‌شود!** بنابراین $\\theta = W\\left(\\frac{H^2}{8\\,EI} + \\frac{1}{2\\,GA}\\right)$ یک ویژگی ذاتی **وزن ثقلی و سختی سازه** است، نه شدت باد! افزایش باد، خیز بام را زیاد می‌کند ولی $\\theta$ را در محدودهٔ الاستیک تغییر نمی‌دهد.',
    '**۵. مرز کاربرد مدل پیوستهٔ آزمایشگاه `tall_building_wind`:** مدل پیوستهٔ جمع‌شونده ($\\Delta_{\\text{top}} = \\Delta_{\\text{flex}} + \\Delta_{\\text{shear}}$) ابزاری عالی برای تخمین اولیه و تحلیل حساسیت است، اما سه محدودیت روشن دارد: (۱) در محاسبه‌گر `tall_building_wind`، ورودی عرض پلان در راستای باد ($B$) فقط نسبت لاغری $H/B$ را در گام ۱ محاسبه می‌کند و بر خیز یا $\\theta$ اثر نمی‌گذارد؛ (۲) دریفت طبقه به طبقه، ترک‌خوردگی هستهٔ بتنی ($0.5\\text{–}0.7\\,I_g$) و تغییر مقطع ستون‌ها در ارتفاع را مدل نمی‌کند؛ (۳) ارتعاش عرضی ناشی از **جداشدگی گردابه (Cross-Wind Vortex Shedding)** و شتاب آسایش ساکنان (میلی‌جی) نیازمند آزمایش تونل باد یا تحلیل دینامیکی مودال است.',
  ],
  conceptualExplanationEn: [
    '**1. Why Height Rewrites the Design Equation ($H^4$ vs. $H^2$):** In low-rise frames, member strength governs. In a 40-story tower, wind overturning moment grows as $H^2$, while cantilever bending deflection grows with the **fourth power of height ($H^4$)**. Increasing height by just $+20\\%$ ($160 \\to 192\\;\\text{m}$) at fixed stiffness multiplies flexural drift by $1.2^4 = 2.074\\times$! Designers must therefore expand the overturning lever arm from the interior core out to the entire building perimeter.',
    '**2. Distinct Behavioral Roles — Core, Perimeter Frame, Tube & Outrigger:**\n- **Central Shear Core:** Acts like a vertical cantilever beam; its deflected shape is concave windward, concentrating **maximum inter-story drift near the roof**.\n- **Perimeter Moment Frame:** Deforms predominantly by beam–column shear racking; its deflected shape is convex, concentrating **maximum inter-story drift at Story 1** where story shear peaks.\n- **Framed Tube & Shear Lag:** Pioneered by Fazlur Khan, closely spaced perimeter columns linked by deep spandrels mobilize the full footprint as a hollow cantilever tube, though spandrel flexibility causes **shear lag** (corner columns carry higher axial stress than center flange columns).\n- **Outrigger + Belt Truss (Qualitative Role):** Deep horizontal trusses at mechanical levels lock the core to perimeter mega-columns, generating an axial push–pull couple that restrains core rotation and creates an inflection kink in the deflection curve. *Pedagogical guard:* The outrigger effect is presented strictly **qualitatively** here — real percentage reductions vary widely with outrigger elevation, column axial stiffness, and 3D FE modeling, so no fabricated universal percentage is claimed.',
    '**3. Separating Three Metrics (Roof Drift, Inter-Story Drift & Global $P\\text{-}\\Delta$):** Never conflate these three checks:\n- **Overall Roof Displacement ($\\Delta_{\\text{top}}$):** Service wind stiffness benchmark (commonly checked against $H/500$ to $H/400$).\n- **Inter-Story Drift Ratio ($\\Delta_i/h_s = (u_i - u_{i-1})/h_s$):** Directly governs curtain-wall glazing and interior partition cracking. Pure flexural cantilever drift peaks at $4/3\\times$ the roof average (top story), while pure shear racking peaks at $2\\times$ the roof average (bottom story) — so passing $H/510$ at the roof never guarantees every story passes $h_s/500$.\n- **Global $P\\text{-}\\Delta$ Stability Index ($\\theta$ and $B_2$):** Ratio of second-order gravity overturning ($W\\Delta_{\\text{top}}$) to first-order wind overturning ($V_{\\text{base}}H$). Values $\\theta \\le 0.10$ indicate mild second-order amplification; approaching $0.25$ signals severe global instability risk.',
    '**4. Algebraic Insight — Why $\\theta$ Is Independent of Wind Pressure $w_{\\text{wind}}$:** In a linear-elastic model, both roof drift $\\Delta_{\\text{top}}$ and base shear $V_{\\text{base}} = w\\,H$ scale linearly with line wind load $w$. Dividing them in $\\theta = \\frac{W\\,\\Delta_{\\text{top}}}{V_{\\text{base}}\\,H}$ **cancels $w$ identically!** Hence $\\theta = W\\left(\\frac{H^2}{8\\,EI} + \\frac{1}{2\\,GA}\\right)$ is an intrinsic property of gravity weight and lateral stiffness — doubling wind pressure doubles roof drift yet leaves $\\theta$ and $B_2$ unchanged.',
    '**5. Scope Limits of the Continuum Model (`tall_building_wind`):** The additive flexural + shear continuum model is ideal for conceptual sizing and stiffness sensitivity, with three clear boundaries: (1) in `tall_building_wind`, plan depth parallel to wind ($B$) only evaluates aspect ratio $H/B$ in Step 1 and does not modify drift or $\\theta$; (2) it reports roof drift rather than story-by-story drift, cracked concrete core inertia ($0.5\\text{–}0.7\\,I_g$), or tapered column schedules; and (3) cross-wind **vortex shedding** and occupant comfort acceleration (milli-g) require dynamic wind-tunnel or modal analysis.',
  ],
  definitions: [
    {
      termFa: 'دریفت بین‌طبقه ($\\Delta_i / h_s$)',
      termEn: 'Inter-Story Drift Ratio',
      defFa: 'تفاضل تغییرمکان جانبی دو تراز متوالی تقسیم بر ارتفاع طبقه ($h_s$)؛ معیار اصلی کنترل آسیب نما و تیغه‌ها که می‌تواند از نسبت خیز بام سخت‌گیرانه‌تر باشد.',
      defEn: 'Relative lateral displacement between adjacent floors divided by story height $h_s$; governs facade/partition damage and can exceed the overall roof drift ratio.',
    },
    {
      termFa: 'سیستم بازویی و کمربندی (Outrigger & Belt Truss)',
      termEn: 'Outrigger & Belt Truss System',
      defFa: 'خرپاهای افقی عمیق در طبقات تأسیساتی که هستهٔ مرکزی را به ستون‌های پیرامونی قفل کرده و با زوج‌نیروی محوری کشش–فشار چرخش هسته را محدود می‌کنند.',
      defEn: 'Deep horizontal trusses at mechanical floors coupling the central core to perimeter columns via axial push–pull couples to restrain core rotation.',
    },
    {
      termFa: 'تأخیر برشی (Shear Lag)',
      termEn: 'Tubular Shear Lag',
      defFa: 'توزیع غیرخطی تنش محوری در بال لولهٔ قاب‌دار به علت انعطاف‌پذیری تیرهای محیطی، که باعث تمرکز تنش در ستون‌های گوشه و کاهش مشارکت ستون‌های میانی می‌شود.',
      defEn: 'Non-uniform axial stress across framed-tube flange columns due to spandrel flexibility, concentrating stress at corners while under-utilizing center columns.',
    },
    {
      termFa: 'شاخص پایداری $P\\text{-}\\Delta$ ($\\theta$ و $B_2$)',
      termEn: 'Global P-Delta Stability Index ($\\theta$ & $B_2$)',
      defFa: 'نسبت بی‌بعد لنگر ثانویهٔ ثقلی به لنگر اولیهٔ جانبی ($\\theta = W\\Delta/(VH)$) و ضریب بزرگنمایی لنگر $B_2 = 1/(1-\\theta)$ که در تحلیل الاستیک مستقل از شدت باد است.',
      defEn: 'Dimensionless ratio of second-order gravity moment to primary lateral moment ($\\theta = W\\Delta/(VH)$) and amplification $B_2 = 1/(1-\\theta)$, invariant to wind pressure in linear analysis.',
    },
  ],
  formulas: [
    {
      nameFa: 'خیز بام برج در مدل پیوستهٔ خمشی–برشی (هم‌تراز با tall_building_wind)',
      nameEn: 'Coupled Flexural-Shear Continuum Roof Drift',
      latex: '\\Delta_{\\text{top}} = \\underbrace{\\frac{w\\,H^4}{8\\,EI_{\\text{eff}}}}_{\\Delta_{\\text{flex}}\\text{ (Core)}} + \\underbrace{\\frac{w\\,H^2}{2\\,GA_{\\text{shear}}}}_{\\Delta_{\\text{shear}}\\text{ (Frame)}}, \\qquad w = w_{\\text{wind}}\\cdot D_{\\text{plan}}',
      symbolsFa: '$w$: بار خطی باد ($\\text{MN/m}$)، $H$: ارتفاع کل ($\\text{m}$)، $EI_{\\text{eff}}$: سختی خمشی معادل ($\\text{GN}\\cdot\\text{m}^2 = 10^3\\,\\text{MN}\\cdot\\text{m}^2$)، $GA_{\\text{shear}}$: سختی برشی قاب ($\\text{GN} = 10^3\\,\\text{MN}$).',
      symbolsEn: '$w$: wind line load ($\\text{MN/m}$), $H$: height ($\\text{m}$), $EI_{\\text{eff}}$: effective bending stiffness ($\\text{GN}\\cdot\\text{m}^2$), $GA_{\\text{shear}}$: frame shear stiffness ($\\text{GN}$).',
    },
    {
      nameFa: 'پروفیل تغییرمکان در ارتفاع $z$ و دریفت نسبی طبقهٔ $i$',
      nameEn: 'Elevation Deflection Profile $u(z)$ & Inter-Story Drift $\\Delta_i / h_s$',
      latex: 'u(z) = \\frac{w\\,z^2(6H^2 - 4Hz + z^2)}{24\\,EI_{\\text{eff}}} + \\frac{w\\,z(2H - z)}{2\\,GA_{\\text{shear}}}, \\qquad \\text{IDR}_i = \\frac{u(z_i) - u(z_{i-1})}{h_s}',
      symbolsFa: '$z$: تراز ارتفاعی از پایه ($0 \\le z \\le H$)، $h_s$: ارتفاع هر طبقه ($4.0\\;\\text{m}$ در برج ۴۰ طبقه). در $z=H$ رابطهٔ $u(H)$ دقیقاً برابر $\\Delta_{\\text{top}}$ می‌شود.',
      symbolsEn: '$z$: elevation above base ($0 \\le z \\le H$), $h_s$: story height ($4.0\\;\\text{m}$ for the 40-story tower). At $z=H$, $u(H)$ equals $\\Delta_{\\text{top}}$ identically.',
    },
    {
      nameFa: 'شاخص پایداری کلی $P\\text{-}\\Delta$ و اثبات استقلال آن از فشار باد',
      nameEn: 'Global P-Delta Stability Index & Wind-Invariance Identity',
      latex: '\\theta = \\frac{W_{\\text{grav}}\\,\\Delta_{\\text{top}}}{V_{\\text{base}}\\,H} = W_{\\text{grav}}\\left(\\frac{H^2}{8\\,EI_{\\text{eff}}} + \\frac{1}{2\\,GA_{\\text{shear}}}\\right), \\qquad B_2 = \\frac{1}{1 - \\theta}',
      symbolsFa: '$W_{\\text{grav}}$: مجموع وزن ثقلی کل طبقات ($\\text{MN}$)، $V_{\\text{base}} = wH$: برش پایه باد ($\\text{MN}$). بار باد $w$ از صورت و مخرج ساده می‌شود!',
      symbolsEn: '$W_{\\text{grav}}$: total gravity weight ($\\text{MN}$), $V_{\\text{base}} = wH$: wind base shear ($\\text{MN}$). Line wind load $w$ cancels completely!',
    },
  ],
  units: [
    { quantityFa: 'فشار باد معادل ($w_{\\text{wind}}$) و بار خطی ($w$)', quantityEn: 'Wind Pressure & Line Load', siUnit: 'kPa / MN·m⁻¹', noteFa: '$1\\;\\text{kPa} \\times 1\\;\\text{m} = 10^{-3}\\;\\text{MN/m}$', noteEn: '$1\\;\\text{kPa} \\times 1\\;\\text{m} = 10^{-3}\\;\\text{MN/m}$' },
    { quantityFa: 'لنگر واژگونی پایه ($M_{OT}$)', quantityEn: 'Base Overturning Moment', siUnit: 'MN·m', noteFa: '$M_{OT} = wH^2/2 = V_{\\text{base}}H/2$ (کنترل کشش پی و هسته)', noteEn: '$M_{OT} = wH^2/2 = V_{\\text{base}}H/2$ (governs mat/pile uplift)' },
    { quantityFa: 'سختی خمشی ($EI_{\\text{eff}}$) و برشی ($GA$)', quantityEn: 'Global $EI_{\\text{eff}}$ & $GA$', siUnit: 'GN·m² / GN', noteFa: '$1\\;\\text{GN} = 10^3\\;\\text{MN} = 10^6\\;\\text{kN}$', noteEn: '$1\\;\\text{GN} = 10^3\\;\\text{MN} = 10^6\\;\\text{kN}$' },
    { quantityFa: 'خیز بام ($\\Delta_{\\text{top}}$) و نسبت دریفت', quantityEn: 'Roof Drift & Drift Ratios', siUnit: 'mm / H÷N', noteFa: 'مقایسهٔ جداگانهٔ $H/\\Delta_{\\text{top}}$ با $\\min(h_s/\\Delta_i)$', noteEn: 'Check roof $H/\\Delta_{\\text{top}}$ separately from peak story $h_s/\\Delta_i$' },
  ],
  workedExample: {
    titleFa: 'بازبینی کامل برج ۴۰ طبقه (۱۶۰ متری): تفکیک خیز بام، دریفت بحرانی طبقهٔ ۲۴ و پایداری P-Delta',
    titleEn: 'Full-Precision Audit of a 40-Story (160 m) Tower: Roof Drift, Peak Story 24 Drift & P-Delta',
    givenFa:
      '**مدل و شرایط مرزی:** یک برج ۴۰ طبقه ($h_s = 4.0\\;\\text{m}$، ارتفاع کل $H = 160\\;\\text{m}$) با پلان $B = 32\\;\\text{m}$ (در راستای باد) و $D = 28\\;\\text{m}$ (عرض بادگیر) تحت فشار باد یکنواخت خدماتی $w_{\\text{wind}} = 1.85\\;\\text{kPa}$ قرار دارد. سختی‌های مؤثر سازه برابر $EI_{\\text{eff}} = 18{,}000\\;\\text{GN}\\cdot\\text{m}^2 = 1.80\\times 10^7\\;\\text{MN}\\cdot\\text{m}^2$ و $GA_{\\text{shear}} = 8.5\\;\\text{GN} = 8{,}500\\;\\text{MN}$ و مجموع وزن ثقلی کل ساختمان $W = 420\\;\\text{MN}$ است. با فرض گیرداری کامل پایه و مدل پیوستهٔ خمشی–برشی (هم‌تراز با `tall_building_wind`)، برش پایه، لنگر واژگونی، سهم هسته و قاب در خیز بام، بیشترین دریفت بین‌طبقه و شاخص‌های $\\theta$ و $B_2$ را بدون گردکردن میانی بیابید.',
    givenEn:
      '**Model & Boundary Conditions:** A 40-story tower ($h_s = 4.0\\;\\text{m}$, total height $H = 160\\;\\text{m}$) with plan dimensions $B = 32\\;\\text{m}$ (parallel to wind) and $D = 28\\;\\text{m}$ (windward face) resists uniform service wind pressure $w_{\\text{wind}} = 1.85\\;\\text{kPa}$. Effective continuum stiffnesses are $EI_{\\text{eff}} = 18{,}000\\;\\text{GN}\\cdot\\text{m}^2 = 1.80\\times 10^7\\;\\text{MN}\\cdot\\text{m}^2$ and $GA_{\\text{shear}} = 8.5\\;\\text{GN} = 8{,}500\\;\\text{MN}$, with total gravity weight $W = 420\\;\\text{MN}$. Assuming a fixed base and additive flexural + shear continuum model (exact parity with `tall_building_wind`), compute base shear, overturning moment, roof drift components, peak inter-story drift, and $\\theta, B_2$ without premature rounding.',
    steps: [
      {
        fa: '۱. تبدیل واحد بار باد به $\\text{MN/m}$، نسبت لاغری $H/B$ و برش/لنگر پایه:',
        en: '1. Convert wind load to $\\text{MN/m}$, check aspect ratio $H/B$, and compute base forces:',
        latex: 'w = 1.85\\times 10^{-3}\\times 28 = 0.0518\\;\\text{MN/m},\\quad \\frac{H}{B} = \\frac{160}{32} = 5.00,\\quad V_{\\text{base}} = 0.0518(160) = 8.288\\;\\text{MN} = 8{,}288\\;\\text{kN},\\quad M_{OT} = \\frac{wH^2}{2} = 663.04\\;\\text{MN}\\cdot\\text{m}',
      },
      {
        fa: '۲. محاسبهٔ جداگانهٔ سهم خمش طره‌ای هسته ($\\Delta_{\\text{flex}}$) و سهم برش قاب ($\\Delta_{\\text{shear}}$) در بام:',
        en: '2. Compute cantilever core flexural drift ($\\Delta_{\\text{flex}}$) and perimeter frame shear drift ($\\Delta_{\\text{shear}}$) at the roof:',
        latex: '\\Delta_{\\text{flex}} = \\frac{0.0518(160)^4}{8(1.80\\times 10^7)} = 0.23575\\;\\text{m} = 235.75\\;\\text{mm}\\;(75.1\\%),\\qquad \\Delta_{\\text{shear}} = \\frac{0.0518(160)^2}{2(8{,}500)} = 0.07800\\;\\text{m} = 78.00\\;\\text{mm}\\;(24.9\\%)',
      },
      {
        fa: '۳. مجموع تغییرمکان کل بام و کنترل معیار کلی $H/500$:',
        en: '3. Total roof displacement and overall $H/500$ service check:',
        latex: '\\Delta_{\\text{top}} = 235.75 + 78.00 = 313.75\\;\\text{mm} \\approx 313.8\\;\\text{mm},\\qquad \\frac{H}{\\Delta_{\\text{top}}} = \\frac{160{,}000}{313.75} = 509.96 \\approx 510 \\ge 500\\;(\\text{PASS at roof})',
      },
      {
        fa: '۴. پروفیل دریفت بین‌طبقه در ۴۰ طبقه ($h_s = 4.0\\;\\text{m}$) — یافتن طبقهٔ بحرانی:',
        en: '4. Inter-story drift across all 40 stories ($h_s = 4.0\\;\\text{m}$) — locating the critical floor:',
        latex: '\\text{Story 1: }\\frac{h_s}{1011}\\;(3.96\\;\\text{mm}),\\quad \\text{Story 24 (Peak): }\\frac{\\Delta_{24}}{h_s} = \\frac{8.92\\;\\text{mm}}{4{,}000\\;\\text{mm}} = \\frac{1}{449} > \\frac{1}{500},\\quad \\text{Story 40: }\\frac{h_s}{509}\\;(7.86\\;\\text{mm})',
      },
      {
        fa: '۵. کنترل پایداری کلی $P\\text{-}\\Delta$ با دقت کامل (بدون گردکردن میانی):',
        en: '5. Global $P\\text{-}\\Delta$ stability index and moment amplification at full precision:',
        latex: '\\theta = \\frac{420\\times 0.313753}{8.288\\times 160} = 0.09937 \\approx 0.0994 \\le 0.10,\\qquad B_2 = \\frac{1}{1 - 0.09937} = 1.1103 \\approx 1.110',
      },
    ],
    answerFa:
      'خیز کل بام برابر $313.8\\;\\text{mm}$ ($H/510$، که $75.1\\%$ آن ناشی از خمش هسته و $24.9\\%$ ناشی از برش قاب است) و شاخص پایداری برابر $\\theta = 0.0994$ ($B_2 = 1.110$) است. اما دریفت بین‌طبقه در **طبقهٔ ۲۴** به $8.92\\;\\text{mm}$ ($h_s/449$) می‌رسد که از سقف $h_s/500$ فراتر است؛ پس صرف قبولی خیز بام برای اطمینان از سلامت نمای میانی برج کافی نیست!',
    answerEn:
      'Roof displacement is $313.8\\;\\text{mm}$ ($H/510$ — $75.1\\%$ flexural core + $24.9\\%$ frame shear) with global stability index $\\theta = 0.0994$ ($B_2 = 1.110$). However, peak inter-story drift occurs at **Story 24** at $8.92\\;\\text{mm}$ ($h_s/449$), exceeding $h_s/500$ — proving roof drift compliance alone does not guarantee story-level cladding serviceability.',
  },
  diagramType: 'spec_tall_wind',
  diagramCaptionFa: 'مقایسهٔ پروفیل خمش طره‌ای هسته، تغییرشکل برشی قاب، ترکیب دوگانه و نقش کیفی کمربند خرپایی Outrigger.',
  diagramCaptionEn: 'Cantilever core bending, perimeter frame shear racking, coupled response, and qualitative outrigger belt-truss behavior.',
  commonMistakesFa: [
    'یکی گرفتن نسبت خیز بام ($H/510$) با دریفت تک‌تک طبقات: در برج ۱۶۰ متری، طبقهٔ ۲۴ دریفت $h_s/449$ دارد که سخت‌گیرانه‌تر از میانگین بام است.',
    'تصور اینکه دو برابر شدن فشار باد باعث دو برابر شدن $\\theta$ می‌شود: در مدل خطی، $w_{\\text{wind}}$ از صورت و مخرج $\\theta$ حذف می‌شود؛ برای کاهش $\\theta$ باید سختی ($EI$ یا $GA$) را افزایش داد یا وزن $W$ را کاهش داد.',
    'نسبت‌دادن یک عدد درصدی ثابت (مثلاً «همیشه ۴۰٪ کاهش خیز») به نمودار کیفی Outrigger بدون تحلیل عددی تراز نصب و سختی ستون‌های پیرامونی.',
    'استفاده از ممان اینرسی ترک‌نخورده ($I_g$) هستهٔ بتنی در کنترل خیز باد خدماتی یا نادیده‌گرفتن شتاب عرضی ناشی از گردابه‌های فون کارمن (Vortex Shedding).',
  ],
  commonMistakesEn: [
    'Assuming overall roof ratio ($H/510$) certifies every story: in the 160 m tower, Story 24 reaches $h_s/449$, stricter than the roof average.',
    'Believing doubling wind pressure doubles $\\theta$: in linear analysis $w_{\\text{wind}}$ cancels out of $\\theta$; reducing $\\theta$ requires higher stiffness ($EI, GA$) or lower gravity weight $W$.',
    'Attaching a fabricated universal drift-reduction percentage to a qualitative outrigger diagram instead of modeling outrigger levels and column axial stiffness.',
    'Using uncracked $I_g$ for concrete cores under service wind or overlooking cross-wind vortex-shedding acceleration in slender towers.',
  ],
  practicalNotesFa: [
    'در آزمایشگاه تعاملی بالا (تب ۲) جدول حساسیت سختی نشان می‌دهد چون $75.1\\%$ خیز بام سهم خمش هسته است، افزایش $+25\\%$ در $EI_{\\text{eff}}$ سه برابر مؤثرتر از $+25\\%$ افزایش در $GA$ خیز بام را کاهش می‌دهد.',
    'در آزمایشگاه سازه‌های خاص (`tall_building_wind`) ورودی $B$ فقط نسبت لاغری $H/B$ را گزارش می‌کند و مدل پیوسته خیز بام را می‌دهد؛ برای بررسی دریفت طبقه به طبقه از تب ۱ آزمایشگاه تعاملی همین درس استفاده کنید.',
    'در برج‌های لاغر با $H/B \\ge 5$، شتاب عرضی باد (Cross-Wind Acceleration) معمولاً پیش از مقاومت اعضا طراحی را کنترل می‌کند و راهکارهایی مانند پخ‌زدن گوشه‌های پلان (Corner Chamfering) یا پله‌ای‌کردن ارتفاع (Tapering) بسیار مؤثرتر از ضخیم‌کردن صرف ستون‌هاست.',
  ],
  practicalNotesEn: [
    'As Tab 2 of the interactive studio shows, because flexural core bending drives $75.1\\%$ of roof drift, a $+25\\%$ increase in $EI_{\\text{eff}}$ cuts roof drift roughly three times as effectively as a $+25\\%$ gain in $GA$.',
    'In the Special Structures Lab (`tall_building_wind`), plan depth $B$ only reports aspect ratio $H/B$, and the continuum model outputs roof drift; inspect story-by-story drift profiles directly in Tab 1 above.',
    'For slender towers ($H/B \\ge 5$), cross-wind vortex-shedding acceleration often governs comfort before strength — aerodynamic shaping (corner chamfers, setbacks, tapering) frequently outperforms raw structural stiffening.',
  ],
  exercises: [
    {
      id: 'f11_ex_tall1',
      questionFa: '۱. (مسئلهٔ عددی — اثر توان چهارم ارتفاع) اگر ارتفاع برج مثال ۱۶۰ متری با همان پلان ($D=28\\;\\text{m}$)، همان فشار باد ($1.85\\;\\text{kPa}$) و همان سختی‌های $EI$ و $GA$ به اندازهٔ $+20\\%$ افزایش یابد ($H = 192\\;\\text{m}$)، مقادیر جدید $\\Delta_{\\text{flex}}$، $\\Delta_{\\text{shear}}$، $\\Delta_{\\text{top}}$ و نسبت $H/\\Delta_{\\text{top}}$ را محاسبه کنید.',
      questionEn: '1. (Numerical — $H^4$ vs. $H^2$ Scaling) If the 160 m tower increases in height by $+20\\%$ to $H = 192\\;\\text{m}$ at fixed $D, w_{\\text{wind}}, EI, GA$, compute the new $\\Delta_{\\text{flex}}$, $\\Delta_{\\text{shear}}$, $\\Delta_{\\text{top}}$, and $H/\\Delta_{\\text{top}}$.',
      solutionFa:
        'سهم خمشی با $(1.20)^4 = 2.0736$ و سهم برشی با $(1.20)^2 = 1.44$ مقیاس می‌شود: $\\Delta_{\\text{flex}} = 235.75 \\times 2.0736 = 488.86\\;\\text{mm}$ و $\\Delta_{\\text{shear}} = 78.00 \\times 1.44 = 112.32\\;\\text{mm}$. مجموع خیز بام به $601.18\\;\\text{mm}$ ($+91.6\\%$ جهش!) می‌رسد و نسبت خیز بام به $H/319$ سقوط می‌کند (بسیار بدتر از $H/500$).',
      solutionEn:
        'Flexural drift scales by $(1.20)^4 = 2.0736$ ($235.75 \\times 2.0736 = 488.86\\;\\text{mm}$) and shear drift by $(1.20)^2 = 1.44$ ($78.00 \\times 1.44 = 112.32\\;\\text{mm}$). Total roof drift jumps $+91.6\\%$ to $601.18\\;\\text{mm}$, dropping the drift ratio to $H/319$ (failing $H/500$ badly).',
      solutionLatex: '\\Delta_{\\text{top},192} = 235.75(1.2)^4 + 78.00(1.2)^2 = 488.86 + 112.32 = 601.2\\;\\text{mm} \\implies \\frac{H}{\\Delta_{\\text{top}}} = 319',
    },
    {
      id: 'f11_ex_tall2',
      questionFa: '۲. (مسئلهٔ رفتاری — آزمون تغییر فشار باد بر $\\theta$) اگر فشار باد از $1.85\\;\\text{kPa}$ به $3.70\\;\\text{kPa}$ (دو برابر) برسد ولی وزن ثقلی $W$ و سختی‌ها ثابت بمانند، خیز بام $\\Delta_{\\text{top}}$، برش پایه $V_{\\text{base}}$ و شاخص پایداری $\\theta$ هر یک چند برابر می‌شوند؟ چرا؟',
      questionEn: '2. (Behavioral — Wind Pressure Scaling on $\\theta$) If wind pressure doubles from $1.85\\;\\text{kPa}$ to $3.70\\;\\text{kPa}$ while $W, EI, GA$ stay fixed, by what factor do $\\Delta_{\\text{top}}$, $V_{\\text{base}}$, and $\\theta$ change? Explain why.',
      solutionFa:
        'هم برش پایه ($8.288 \\to 16.576\\;\\text{MN}$) و هم خیز بام ($313.8 \\to 627.5\\;\\text{mm}$) دقیقاً **۲ برابر** می‌شوند؛ اما در $\\theta = \\frac{W\\Delta_{\\text{top}}}{V_{\\text{base}}H}$ عامل ۲ در صورت و مخرج ساده می‌شود و $\\theta = 0.0994$ ($B_2 = 1.110$) **دقیقاً بدون تغییر** می‌ماند. این نتیجه ثابت می‌کند پایداری $P\\text{-}\\Delta$ تابعی از وزن ثقلی و سختی سازه است نه شدت باد.',
      solutionEn:
        'Both base shear ($8.288 \\to 16.576\\;\\text{MN}$) and roof drift ($313.8 \\to 627.5\\;\\text{mm}$) double ($2\\times$). In $\\theta = \\frac{W\\Delta_{\\text{top}}}{V_{\\text{base}}H}$, the factor of $2$ cancels identically, leaving $\\theta = 0.0994$ and $B_2 = 1.110$ **strictly unchanged** — proving $P\\text{-}\\Delta$ stability is a gravity-and-stiffness property.',
      solutionLatex: '\\theta(2w) = \\frac{W(2\\Delta_{\\text{top}})}{(2V_{\\text{base}})H} = \\theta(w) = 0.0994',
    },
    {
      id: 'f11_ex_tall3',
      questionFa: '۳. (نقد مدل و تصمیم مهندسی) مهندسی پس از مشاهدهٔ خروجی $H/510$ و $\\theta = 0.0994$ در محاسبه‌گر `tall_building_wind` اعلام می‌کند که طراحی برج ۱۶۰ متری بدون نیاز به تحلیل بیشتر برای ساخت آماده است. سه نقص فنی این نتیجه‌گیری را نام ببرید.',
      questionEn: '3. (Model Critique) After seeing $H/510$ and $\\theta = 0.0994$ in `tall_building_wind`, an engineer signs off the 160 m tower as ready for construction. Identify three technical flaws in this conclusion.',
      solutionFa:
        '(۱) خیز بام $H/510$ دریفت تک‌تک طبقات را تضمین نمی‌کند — طبقهٔ ۲۴ دارای دریفت $h_s/449$ است که از سقف $h_s/500$ عبور می‌کند؛ (۲) ترک‌خوردگی هستهٔ بتنی ($0.5\\text{–}0.7\\,I_g$) سختی خمشی واقعی را کاهش داده و هم خیز و هم $\\theta$ را از $0.10$ فراتر می‌برد؛ (۳) با نسبت لاغری $H/B = 5.0$، گردابه‌های عمود بر باد (Vortex Shedding)، شتاب آسایش ساکنان و پیچش اتفاقی پلان اصلاً در مدل پیوستهٔ یک‌بعدی دیده نشده‌اند.',
      solutionEn:
        '(1) Passing roof drift $H/510$ masks Story 24 inter-story drift of $h_s/449$, which exceeds $h_s/500$; (2) concrete core cracking ($0.5\\text{–}0.7\\,I_g$) reduces true $EI_{\\text{eff}}$ and pushes $\\theta$ above $0.10$; (3) at $H/B = 5.0$, cross-wind vortex-shedding acceleration and plan torsion are completely absent from the 1D continuum model.',
    },
  ],
  summaryFa:
    'در ساختمان‌های بلندمرتبه، مهار رشد $H^4$ خیز خمشی از طریق ترکیب هستهٔ برشی، قاب پیرامونی، لولهٔ قاب‌دار و ترازهای Outrigger انجام می‌شود و مهندس باید خیز کل بام، دریفت بحرانی بین‌طبقه و پایداری $P\\text{-}\\Delta$ (که مستقل از فشار باد است) را به‌طور جداگانه پایش کند.',
  summaryEn:
    'Tall building lateral design tames $H^4$ bending drift by coordinating shear cores, perimeter frames, framed tubes, and outriggers — while checking roof drift, peak inter-story drift, and wind-invariant $P\\text{-}\\Delta$ stability as three separate criteria.',
  references: [
    'Taranath, B. S. (2017). Tall Building Design: Steel, Concrete, and Composite Systems. CRC Press.',
    'Smith, B. S. & Coull, A. (1991). Tall Building Structures: Analysis and Design. John Wiley & Sons.',
    'CTBUH (2013). Wind Tunnel Testing: A Guide for Building Designers. Council on Tall Buildings and Urban Habitat.',
  ],
  recommendedCalcId: 'special_structures_lab',
  recommendedSpecialMode: 'tall_building_wind',
  academicExt: {
    lastReviewedDate: '2026-12-20',
    standardDisclaimerFa:
      'مدل پیوستهٔ خمشی–برشی و نمایش کیفی Outrigger در این درس برای آموزش رفتار و برآورد مقدماتی است؛ طراحی اجرایی برج‌های بلند نیازمند تحلیل سه‌بعدی اجزای محدود، سختی ترک‌خورده و آزمایش تونل باد است.',
    standardDisclaimerEn:
      'The additive flexural–shear continuum model and qualitative outrigger sketch are educational preliminary tools; final tall-building design requires 3D FE analysis, cracked-section modifiers, and wind-tunnel testing.',
    interactiveSandboxType: 'special_tall_wind_lab',
    beforeYouStartPrereqs: [
      {
        id: 'f11_tall_pre1',
        conceptFa: 'تیر طره‌ای در برابر تغییرشکل برشی قاب',
        conceptEn: 'Cantilever Flexure vs. Frame Shear Racking',
        quickCheckFa: 'در یک تیر طره‌ای زیر بار گستردهٔ یکنواخت، شیب منحنی تغییرمکان ($du/dz$) در پایه بیشتر است یا در انتهای آزاد (بام)؟',
        quickCheckEn: 'In a cantilever beam under uniform lateral load, is the deflected slope ($du/dz$) steeper at the base or at the free tip (roof)?',
        remedialTitleFa: 'مرور سریع شکل تغییرشکل خمشی و برشی',
        remedialTitleEn: 'Quick Flexural vs. Shear Shape Refresher',
        remedialBodyFa:
          'در خمش طره‌ای، لنگر و انحنا در پایه بیشینه است اما چرخش انباشته ($\\int \\kappa\\,dz$) در بام به حداکثر می‌رسد؛ بنابراین شیب (دریفت طبقه) در بالاترین طبقه بیشینه است. برعکس، در تغییرشکل برشی قاب، شیب متناسب با نیروی برشی طبقه است و در طبقهٔ اول به حداکثر می‌رسد.',
        remedialBodyEn:
          'In cantilever flexure, curvature peaks at the base but accumulated rotation ($\\int \\kappa\\,dz$) peaks at the roof — so story drift is largest at the top floor. In shear racking, slope is proportional to story shear, peaking at Story 1.',
      },
      {
        id: 'f11_tall_pre2',
        conceptFa: 'اثر مرتبه دوم $P\\text{-}\\Delta$',
        conceptEn: 'Second-Order P-Delta Effect',
        quickCheckFa: 'وقتی بار ثقلی کل $W$ بر اثر تغییرمکان جانبی $\\Delta$ از محور اولیه خارج می‌شود، چه لنگر اضافی به پایه تحمیل می‌کند؟',
        quickCheckEn: 'When total gravity weight $W$ sways laterally by $\\Delta$, what additional overturning moment acts on the tower?',
        remedialTitleFa: 'مرور ضریب بزرگنمایی $B_2$',
        remedialTitleEn: 'Quick $B_2$ Amplification Refresher',
        remedialBodyFa:
          'خروج از مرکزیت ثقلی لنگر اضافی $W\\cdot\\Delta$ ایجاد می‌کند. نسبت این لنگر ثانویه به لنگر اولیهٔ $V\\cdot H$ همان $\\theta = W\\Delta/(VH)$ است و سری هندسی تکرار آن ضریب بزرگنمایی $B_2 = 1 + \\theta + \\theta^2 + \\cdots = 1/(1-\\theta)$ را می‌سازد.',
        remedialBodyEn:
          'Gravity eccentricity generates secondary moment $W\\cdot\\Delta$. Dividing by primary lateral moment $V\\cdot H$ defines $\\theta = W\\Delta/(VH)$, whose geometric series yields $B_2 = 1 + \\theta + \\theta^2 + \\cdots = 1/(1-\\theta)$.',
        remedialLatex: '\\theta = \\frac{W\\,\\Delta}{V\\,H},\\qquad B_2 = \\frac{1}{1-\\theta}',
      },
    ],
    formulaDetails: [
      {
        formulaIndex: 0,
        derivationFa:
          'تغییرمکان انتهای تیر طره‌ای با بار یکنواخت $w$ برابر $wH^4/(8EI)$ و تغییرمکان ناشی از تغییرشکل برشی یکنواخت ($\\gamma(z) = V(z)/GA = w(H-z)/GA$) پس از انتگرال‌گیری از $0$ تا $H$ برابر $wH^2/(2GA)$ است. در برآورد مقدماتی، جمع این دو سهم حد بالای مفیدی از خیز بام به دست می‌دهد.',
        derivationEn:
          'Integrating cantilever curvature gives $wH^4/(8EI)$, while integrating shear strain $\\gamma(z) = w(H-z)/GA$ from $0$ to $H$ yields $wH^2/(2GA)$. Summing both terms gives an intuitive preliminary continuum upper bound on roof drift.',
        assumptionsFa: [
          'سختی‌های $EI_{\\text{eff}}$ و $GA_{\\text{shear}}$ در ارتفاع ثابت فرض شده‌اند.',
          'بار باد معادل یکنواخت در کل ارتفاع و پایهٔ کاملاً گیردار.',
        ],
        assumptionsEn: [
          'Uniform global stiffnesses $EI_{\\text{eff}}$ and $GA_{\\text{shear}}$ over tower height.',
          'Uniform equivalent wind pressure and rigid fixed-base support.',
        ],
        limitationsFa: [
          'برهم‌کنش کوپل شدهٔ هسته–قاب (تغییر علامت نیروی برشی در طبقات بالا) و اثر کمربند Outrigger را به‌صورت عددی دقیق مدل نمی‌کند.',
          'ارتعاش عرضی ناشی از گردابه‌ها و پیچش پلان را در نظر نمی‌گیرد.',
        ],
        limitationsEn: [
          'Does not capture exact coupled wall–frame shear reversal near the roof or discrete outrigger kinks numerically.',
          'Excludes cross-wind vortex-shedding dynamics and torsional coupling.',
        ],
        standardBasis: 'Smith & Coull (1991); Taranath (2017)',
      },
    ],
    interactiveWalkthroughs: [
      {
        id: 'f11_tall_wt1',
        titleFa: 'آزمون درک حساسیت ارتفاع ($H^4$) و استقلال $\\theta$ از فشار باد در برج ۱۶۰ متری',
        titleEn: 'Test Height Scaling ($H^4$) & Wind-Invariance of $\\theta$ on the 160 m Tower',
        level: 'intermediate',
        contextFa:
          'برج مبنای ۱۶۰ متری ($\\Delta_{\\text{flex}} = 235.75\\;\\text{mm}$، $\\Delta_{\\text{shear}} = 78.00\\;\\text{mm}$، $\\Delta_{\\text{top}} = 313.8\\;\\text{mm}$، $\\theta = 0.0994$) را در نظر بگیر:',
        contextEn:
          'Consider the baseline 160 m tower ($\\Delta_{\\text{flex}} = 235.75\\;\\text{mm}$, $\\Delta_{\\text{shear}} = 78.00\\;\\text{mm}$, $\\Delta_{\\text{top}} = 313.8\\;\\text{mm}$, $\\theta = 0.0994$):',
        steps: [
          {
            id: 'f11_tall_wt1_s1',
            promptFa: 'گام ۱: اگر فقط سختی خمشی هسته ($EI_{\\text{eff}}$) به دلیل ترک‌خوردگی بتن $25\\%$ افت کند (یعنی $0.75\\,EI$)، خیز کل بام به چند میلی‌متر می‌رسد؟',
            promptEn: 'Step 1: If ONLY core flexural stiffness $EI_{\\text{eff}}$ drops by $25\\%$ due to cracking ($0.75\\,EI$), what is the new roof drift in mm?',
            inputType: 'number',
            expectedNumber: 392.3,
            tolerance: 2.5,
            unit: 'mm',
            hintFa: 'تنها $\\Delta_{\\text{flex}}$ بر $0.75$ تقسیم می‌شود؛ $\\Delta_{\\text{shear}} = 78.0\\;\\text{mm}$ ثابت می‌ماند!',
            hintEn: 'Only $\\Delta_{\\text{flex}}$ divides by $0.75$; $\\Delta_{\\text{shear}} = 78.0\\;\\text{mm}$ stays unchanged!',
            simplerExampleFa: 'اگر سهم خمش $200\\;\\text{mm}$ و برش $100\\;\\text{mm}$ باشد، افت $25\\%$ در $EI$ خیز کل را به $200/0.75 + 100 = 366.7\\;\\text{mm}$ می‌رساند.',
            simplerExampleEn: 'If flexure is $200\\;\\text{mm}$ and shear is $100\\;\\text{mm}$, a $25\\%$ drop in $EI$ yields $200/0.75 + 100 = 366.7\\;\\text{mm}$.',
            deeperNoteFa: 'با همین ترک‌خوردگی $25\\%$ هسته، نسبت خیز بام از $H/510$ به $H/408$ افت می‌کند و $\\theta$ به $0.1242 > 0.10$ می‌رسد!',
            deeperNoteEn: 'That single $25\\%$ cracking loss drops roof ratio from $H/510$ to $H/408$ and pushes $\\theta$ to $0.1242 > 0.10$!',
            remedialNoteFa: 'محاسبه کن: $\\Delta_{\\text{top}} = 235.75 / 0.75 + 78.00$.',
            remedialNoteEn: 'Compute $\\Delta_{\\text{top}} = 235.75 / 0.75 + 78.00$.',
            solutionFa: '$\\Delta_{\\text{flex,cr}} = 235.75/0.75 = 314.33\\;\\text{mm}$ و با جمع $78.00\\;\\text{mm}$، خیز کل بام برابر $392.3\\;\\text{mm}$ ($H/408$) می‌شود.',
            solutionEn: '$\\Delta_{\\text{flex,cr}} = 235.75/0.75 = 314.33\\;\\text{mm}$; adding $78.00\\;\\text{mm}$ gives $392.3\\;\\text{mm}$ ($H/408$).',
            solutionLatex: '\\Delta_{\\text{top}} = \\frac{235.75}{0.75} + 78.00 = 314.33 + 78.00 = 392.3\\;\\text{mm}',
            misconceptions: [
              {
                matchRange: [414, 424],
                feedbackFa: 'کل خیز بام ($313.8$) را بر $0.75$ تقسیم کردی! یادت باشد سختی برشی قاب ($GA$) تغییر نکرده، پس فقط جزء خمشی ($235.75\\;\\text{mm}$) بر $0.75$ تقسیم می‌شود.',
                feedbackEn: 'You divided the entire roof drift ($313.8$) by $0.75$! Frame shear stiffness $GA$ did not change, so only $\\Delta_{\\text{flex}} = 235.75\\;\\text{mm}$ divides by $0.75$.',
              },
            ],
          },
          {
            id: 'f11_tall_wt1_s2',
            promptFa: 'گام ۲: به برج مبنا برگرد ($\\theta = 0.0994$). اگر فشار باد $50\\%$ افزایش یابد ($1.85 \\to 2.775\\;\\text{kPa}$) ولی سختی و وزن ثابت بمانند، مقدار جدید $\\theta$ چند می‌شود؟',
            promptEn: 'Step 2: Return to the baseline tower ($\\theta = 0.0994$). If wind pressure rises by $+50\\%$ ($1.85 \\to 2.775\\;\\text{kPa}$) at fixed $W, EI, GA$, what is the new $\\theta$?',
            inputType: 'number',
            expectedNumber: 0.0994,
            tolerance: 0.002,
            unit: '—',
            hintFa: 'هم $\\Delta_{\\text{top}}$ و هم $V_{\\text{base}}$ در $1.5$ ضرب می‌شوند؛ نسبت آن‌ها چه تغییری می‌کند؟',
            hintEn: 'Both $\\Delta_{\\text{top}}$ and $V_{\\text{base}}$ multiply by $1.5$; what happens to their ratio?',
            simplerExampleFa: 'در کسر $W(1.5\\Delta) / [(1.5V)H]$ عدد $1.5$ از صورت و مخرج خط می‌خورد.',
            simplerExampleEn: 'In $W(1.5\\Delta) / [(1.5V)H]$, the factor $1.5$ cancels cleanly.',
            deeperNoteFa: 'به همین دلیل در کنترل پایداری قاب‌های بلند، مهندسان برای کاهش $\\theta$ سختی جانبی را بالا می‌برند نه ضریب باد را.',
            deeperNoteEn: 'That is why tall-building stability checks can only be improved by raising stiffness or lowering weight, never by wind load scaling.',
            remedialNoteFa: '$\\theta = W\\left(\\frac{H^2}{8EI} + \\frac{1}{2GA}\\right)$ هیچ وابستگی به $w_{\\text{wind}}$ ندارد.',
            remedialNoteEn: '$\\theta = W\\left(\\frac{H^2}{8EI} + \\frac{1}{2GA}\\right)$ contains no $w_{\\text{wind}}$ term.',
            solutionFa: 'مقدار $\\theta$ دقیقاً برابر $0.0994$ باقی می‌ماند (مستقل از فشار باد).',
            solutionEn: '$\\theta$ remains strictly $0.0994$ (invariant to wind pressure).',
            solutionLatex: '\\theta = \\frac{W(1.5\\,\\Delta_{\\text{top}})}{(1.5\\,V_{\\text{base}})H} = 0.0994',
            misconceptions: [
              {
                matchRange: [0.145, 0.155],
                feedbackFa: 'فقط صورت ($\\Delta_{\\text{top}}$) را در $1.5$ ضرب کردی و فراموش کردی برش پایه $V_{\\text{base}}$ در مخرج هم $1.5$ برابر می‌شود!',
                feedbackEn: 'You scaled the numerator ($\\Delta_{\\text{top}}$) by $1.5$ and forgot that base shear $V_{\\text{base}}$ in the denominator also scales by $1.5$!',
              },
            ],
          },
        ],
      },
    ],
    tieredExercises: [
      {
        id: 'f11_tall_q1',
        category: 'quiz',
        categoryFa: 'مفهومی — پروفیل دریفت',
        categoryEn: 'Conceptual — Drift Profiles',
        questionFa: 'در یک برج بلند تحت بار باد یکنواخت، بیشترین دریفت نسبی بین‌طبقه برای «هستهٔ خمشی طره‌ای خالص» و برای «قاب برشی خالص» به ترتیب در کدام طبقات رخ می‌دهد؟',
        questionEn: 'Under uniform wind on a tall tower, where does peak inter-story drift occur for a pure flexural cantilever core vs. a pure shear-racking frame?',
        optionsFa: [
          'هر دو در طبقهٔ اول (پایه)',
          'هسته در بالاترین طبقه (بام) و قاب در طبقهٔ اول (پایه)',
          'هسته در طبقهٔ اول و قاب در بالاترین طبقه',
          'هر دو دقیقاً در میانهٔ ارتفاع برج',
        ],
        optionsEn: [
          'Both at Story 1 (base)',
          'Core at the top story (roof) and frame at Story 1 (base)',
          'Core at Story 1 and frame at the top story',
          'Both strictly at mid-height',
        ],
        correctIndex: 1,
        solutionFa:
          'در خمش طره‌ای، چرخش انباشته در بام بیشینه است (دریفت در طبقهٔ آخر $= 4/3$ میانگین بام)، اما در برش قاب، دریفت متناسب با برش طبقه است و در طبقهٔ اول بیشینه می‌شود ($2\\times$ میانگین بام). ترکیب این دو باعث می‌شود بیشینهٔ دریفت به طبقات میانی–فوقانی (طبقهٔ ۲۴ در مثال ۱۶۰ متری) منتقل شود.',
        solutionEn:
          'Cantilever rotation accumulates to its maximum at the top story ($4/3\\times$ roof average), whereas frame shear racking tracks story shear and peaks at Story 1 ($2\\times$ roof average). Combining both shifts the peak to mid-upper levels (Story 24 in the 160 m tower).',
      },
      {
        id: 'f11_tall_q2',
        category: 'quiz',
        categoryFa: 'پایداری و حساسیت مدل',
        categoryEn: 'Stability & Model Scope',
        questionFa: 'در برج ۴۰ طبقه ($160\\;\\text{m}$) که $75.1\\%$ خیز بام آن از خمش هسته و $24.9\\%$ از برش قاب است، کدام اقدام بیشترین کاهش را هم در خیز بام و هم در شاخص $\\theta$ ایجاد می‌کند؟',
        questionEn: 'In the 40-story ($160\\;\\text{m}$) tower where core flexure drives $75.1\\%$ of roof drift and frame shear $24.9\\%$, which action yields the largest reduction in BOTH roof drift and $\\theta$?',
        optionsFa: [
          'کاهش فشار باد طراحی به نصف',
          'افزایش $+25\\%$ در سختی خمشی مؤثر هسته ($EI_{\\text{eff}}$)',
          'افزایش $+25\\%$ در سختی برشی قاب ($GA_{\\text{shear}}$)',
          'افزایش عرض پلان موازی باد ($B$) در محاسبه‌گر بدون تغییر $EI$ و $GA$',
        ],
        optionsEn: [
          'Cutting design wind pressure in half',
          'Increasing effective flexural stiffness $EI_{\\text{eff}}$ by $+25\\%$',
          'Increasing perimeter shear stiffness $GA_{\\text{shear}}$ by $+25\\%$',
          'Increasing plan depth $B$ in the calculator without changing $EI$ or $GA$',
        ],
        correctIndex: 1,
        solutionFa:
          'کاهش فشار باد اصلاً $\\theta$ را تغییر نمی‌دهد و تغییر $B$ به تنهایی فقط $H/B$ را عوض می‌کند. چون خمش هسته سه برابر سهم برش قاب است، $+25\\%$ افزایش $EI$ خیز بام و $\\theta$ را حدود $15\\%$ کاهش می‌دهد (در برابر حدود $5\\%$ برای $+25\\%$ افزایش $GA$).',
        solutionEn:
          'Cutting wind pressure leaves $\\theta$ untouched and changing $B$ alone only alters $H/B$. Because flexure is three times the shear share, $+25\\%$ in $EI_{\\text{eff}}$ reduces both roof drift and $\\theta$ by ~15% (vs. ~5% for $+25\\%$ in $GA$).',
      },
    ],
    crossFacultyLinks: [
      {
        facultyId: 'fac02',
        lessonId: 'f2_stability_buckling',
        labelFa: 'پایداری، کمانش و تحلیل مرتبه دوم P-Δ (دانشکده ۲)',
        labelEn: 'Stability, Buckling & Second-Order P-Δ Analysis (Fac. 2)',
        relationFa: 'مبنای تئوریک شاخص $\\theta$ و ضریب بزرگنمایی $B_2$',
        relationEn: 'Theoretical derivation of stability index $\\theta$ and amplification $B_2$',
        direction: 'prerequisite',
      },
      {
        facultyId: 'fac06',
        lessonId: 'f6_stability',
        labelFa: 'پایداری قاب‌های فولادی و تحلیل پیشرفته (دانشکده ۶)',
        labelEn: 'Steel Frame Stability & Advanced Analysis (Fac. 6)',
        relationFa: 'ضوابط طراحی مرتبه دوم و روش تحلیل مستقیم در برج‌های فولادی و مرکب',
        relationEn: 'Direct Analysis Method and second-order checks for tall steel/composite frames',
        direction: 'bidirectional',
      },
      {
        facultyId: 'fac07',
        lessonId: 'f7_mdof',
        labelFa: 'سیستم‌های چنددرجه آزادی MDOF (دانشکده ۷)',
        labelEn: 'Multi-Degree-of-Freedom (MDOF) Dynamics (Fac. 7)',
        relationFa: 'پریودهای مودال و تحلیل شتاب آسایش در برج‌های بلندمرتبه',
        relationEn: 'Modal periods and wind/seismic acceleration response of high-rise towers',
        direction: 'bidirectional',
      },
    ],
  },
};
