export interface ChapterParameterDef {
  symbol: string;
  nameFa: string;
  nameEn: string;
  unit: string;
  roleFa: string;
  roleEn: string;
}

export interface ChapterLessonSection {
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
  formula?: string;
  intuitionFa: string;
  intuitionEn: string;
}

export interface ChapterWorkedExample {
  titleFa: string;
  titleEn: string;
  givenFa: string;
  givenEn: string;
  stepsFa: string[];
  stepsEn: string[];
  resultFa: string;
  resultEn: string;
}

export interface ChapterFullLesson {
  parameters: ChapterParameterDef[];
  lessons: ChapterLessonSection[];
  workedExample: ChapterWorkedExample;
}

export const CHAPTER_FULL_LESSONS: Record<string, ChapterFullLesson> = {
  ch01: {
    parameters: [
      {
        symbol: '\\sigma',
        nameFa: 'تنش نرمال (عمودی)',
        nameEn: 'Normal Stress',
        unit: 'Pa , MPa (N/mm²)',
        roleFa: 'شدت توزیع نیروی داخلی عمود بر سطح مقطع است. مقدار مثبت (+) نشان‌دهنده کشش (تمایل به جدا کردن ذرات) و مقدار منفی (−) نشان‌دهنده فشار (له‌کردن ذرات) است. در واحدهای مهندسی: $1\\text{ MPa} = 1\\text{ N/mm}^2$.',
        roleEn: 'Intensity of internal force acting perpendicular to a cut surface. Positive (+) indicates tension; negative (−) indicates compression. Practically, $1\\text{ MPa} = 1\\text{ N/mm}^2$.',
      },
      {
        symbol: 'P \\; (\\text{یا } N)',
        nameFa: 'نیروی محوری داخلی',
        nameEn: 'Internal Axial Force',
        unit: 'N , kN',
        roleFa: 'برآیند نیروی داخلی هم‌راستا با محور طولی عضو است که با زدن یک برش فرضی و نوشتن معادله تعادل $\\sum F = 0$ به دست می‌آید. مراقب باشید گاهی نیروی خارجی با نیروی داخلی برابر نیست.',
        roleEn: 'Resultant internal force acting along the member centroidal axis, exposed by an imaginary cut and static equilibrium $\\sum F = 0$.',
      },
      {
        symbol: 'A \\; , \\; A_{\\text{net}}',
        nameFa: 'مساحت مقطع ناخالص و خالص',
        nameEn: 'Gross & Net Area',
        unit: 'mm² , m²',
        roleFa: 'مساحت سطح برش‌خورده عمود بر نیرو است. در بخش بدون سوراخ $A_{\\text{gross}} = b\\cdot t$ و در محل عبور از مرکز سوراخ پیچ یا پین، باید عرض سوراخ کسر شود: $A_{\\text{net}} = (b - d)t$.',
        roleEn: 'Cross-sectional area perpendicular to the load. Away from holes $A_{\\text{gross}} = b\\,t$; across a pin or bolt hole centerline, subtract hole diameter: $A_{\\text{net}} = (b-d)t$.',
      },
      {
        symbol: '\\tau_{\\text{avg}}',
        nameFa: 'تنش برشی میانگین',
        nameEn: 'Average Shear Stress',
        unit: 'MPa (N/mm²)',
        roleFa: 'شدت نیروی مماسی که سعی دارد دو صفحه مجاور را روی هم بلغزاند (مانند قیچی شدن پین یا پیچ). خلاف تنش نرمال، جهت آن هم‌صفحه با مقطع برش است.',
        roleEn: 'Tangential stress intensity trying to slide adjacent material planes past one another, such as across a loaded pin or bolt cross-section.',
      },
      {
        symbol: 'V \\; , \\; A_v',
        nameFa: 'نیروی برشی و مساحت برش',
        nameEn: 'Shear Force & Shear Area',
        unit: 'N , mm²',
        roleFa: '$V$ نیروی داخلی مماس بر سطح برش و $A_v$ مجموع مساحت صفحاتی است که هم‌زمان بریده می‌شوند. در برش یگانه $A_v = A_{\\text{pin}}$ و در برش مضاعف (چنگکی) $A_v = 2 A_{\\text{pin}}$.',
        roleEn: '$V$ is the tangential shear resultant and $A_v$ is the total area resisting shear: $A_{\\text{pin}}$ in single shear, or $2A_{\\text{pin}}$ in a double-shear clevis.',
      },
      {
        symbol: '\\sigma_b \\; , \\; d \\; , \\; t',
        nameFa: 'تنش اتکایی، قطر پین و ضخامت ورق',
        nameEn: 'Bearing Stress, Pin Diameter & Plate Thickness',
        unit: 'MPa , mm , mm',
        roleFa: 'تنش فشاری تماسی بین استوانه پین ($d$) و دیواره سوراخ ورق ($t$) است. طبق استاندارد مهندسی، روی تصویر مستطیلی صاف $A_b = d\\cdot t$ تعریف می‌شود نه نیم‌استوانه منحنی.',
        roleEn: 'Compressive contact stress where a pin of diameter $d$ presses against a plate of thickness $t$, standardized on the flat projected rectangle $A_b = d\\,t$.',
      },
      {
        symbol: '\\theta',
        nameFa: 'زاویه صفحه برش مایل',
        nameEn: 'Inclined Cut Angle',
        unit: 'deg (°) / rad',
        roleFa: 'زاویه بین بردار عمود (نرمال) بر صفحه برش مایل و محور طولی میله است. با تغییر $\\theta$، سهم تنش نرمال ($\\sigma_\\theta$) و برشی ($\\tau_\\theta$) روی همان بار ثابت تغییر می‌کند.',
        roleEn: 'Angle between the outward normal of an oblique cut plane and the longitudinal bar axis, governing how axial load splits into $\\sigma_\\theta$ and $\\tau_\\theta$.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا مفهوم تنش جایگزین نیرو می‌شود؟',
        titleEn: '1. Why Stress Replaces Force as the Failure Criterion',
        bodyFa:
          'اگر یک نیروی $50\\text{ kN}$ به یک سیم نازک به قطر $4\\text{ mm}$ وارد شود، سیم بلافاصله پاره می‌شود؛ اما همان نیرو روی یک ستون فولادی ضخیم به قطر $100\\text{ mm}$ تقریباً هیچ خطری ندارد! این مثال نشان می‌دهد «نیرو» به‌تنهایی معیار شکست نیست، بلکه «تراکم نیرو در واحد سطح» یعنی تنش ($\\sigma = P/A$) است که مشخص می‌کند اتم‌های ماده تحت چه فشاری قرار دارند.\nتنش نرمال میانگین تنها زمانی در کل مقطع یکنواخت است که خط اثر نیروی محوری $P$ دقیقاً از مرکز سطح (Centroid) مقطع عبور کند و از محل تمرکز تنش (مثل تکیه‌گاه نقطه‌ای یا لبه سوراخ) فاصله داشته باشد (اصل سنت‌ونان).',
        bodyEn:
          'A $50\\text{ kN}$ load easily snaps a $4\\text{ mm}$ wire yet barely loads a $100\\text{ mm}$ steel column. Materials fail when local atomic bond intensity exceeds a threshold, not when total force reaches a number—making stress ($\\sigma = P/A$) the universal strength metric.\nUniform stress distribution $\\sigma = P/A$ requires the axial resultant to pass through the cross-section centroid and applies away from abrupt load concentrations (Saint-Venant’s principle).',
        formula: '\\sigma = \\dfrac{P}{A} \\quad , \\quad 1\\text{ MPa} = 1\\,\\dfrac{\\text{N}}{\\text{mm}^2}',
        intuitionFa: 'مثل راه رفتن روی برف با کفش پاشنه‌بلند در برابر کفش اسکی: وزن شما (P) ثابت است، ولی با کوچک شدن سطح تماس (A)، تنش فشاری زیر پاشنه چند برابر شده و در برف فرو می‌روید!',
        intuitionEn: 'Like snowshoes vs. high heels on snow: your body weight $P$ is identical, yet smaller area $A$ spikes ground stress $\\sigma = P/A$.',
      },
      {
        titleFa: '۲. تفاوت مقطع ناخالص، مقطع خالص و برش مستقیم پین',
        titleEn: '2. Gross vs. Net Tension and Single vs. Double Pin Shear',
        bodyFa:
          'در یک اتصال پینی چنگکی (Clevis Joint)، یک نیروی کششی واحد سه محل بحرانی را هم‌زمان آزمایش می‌کند: اول، تنه اصلی ورق دور از سوراخ که تمام عرض $b$ در آن حضور دارد ($A_{\\text{gross}} = b t$). دوم، خط عبورکننده از مرکز سوراخ پین که ماده به اندازه قطر سوراخ $d$ برداشته شده و سطح باربر به $A_{\\text{net}} = (b-d)t$ کاهش یافته و تنش اوج می‌گیرد.\nسوم، خود پین فلزی است که اگر دو ورق روی هم (برش یگانه) را وصل کند، کل بار $P$ از یک مقطع دایره‌ای پین عبور می‌کند ($\\tau = P/A_{\\text{pin}}$). اما در اتصال چنگکی دوشاخه (برش مضاعف)، بار $P$ بین دو صفحه برشی بالا و پایین زبانه میانی تقسیم می‌شود و تنش برشی نصف می‌گردد ($\\tau = P/(2A_{\\text{pin}})$).',
        bodyEn:
          'A single load on a pinned clevis joint simultaneously challenges three critical zones: (1) gross plate width $b\\,t$ away from the hole, (2) net ligament width $(b-d)t$ right across the pin hole centerline, and (3) direct shear across the pin itself.\nIn a lap joint (single shear), one circular pin area carries all of $P$. In a symmetric clevis fork (double shear), two parallel shear planes share the load so each carries only $V = P/2$.',
        formula: '\\sigma_{\\text{net}} = \\dfrac{P}{(b - d)t} \\quad , \\quad \\tau_{\\text{double}} = \\dfrac{P}{2\\left(\\frac{\\pi d^2}{4}\\right)}',
        intuitionFa: 'اگر چنگکی دو گوشواره بالا و پایین دارد، برای بیرون کشیدن زبانه میانی باید پین از دو جا بریده شود (۲ قیچی هم‌زمان)؛ پس برش مضاعف است.',
        intuitionEn: 'Visualize pulling the middle tongue out of a fork: the pin must be sliced at two parallel cross-sections simultaneously (double shear).',
      },
      {
        titleFa: '۳. تنش اتکایی (تماسی) و سطوح مایل',
        titleEn: '3. Projected Bearing Stress & Stresses on Oblique Planes',
        bodyFa:
          'وقتی پین استوانه‌ای به دیواره سوراخ فشار می‌آورد، از له شدن لبه سوراخ یا پین باید جلوگیری شود. به‌جای انتگرال‌گیری توزیع سینوسی فشار روی نیم‌استوانه، استاندارد مهندسی تنش اتکایی اسمی را برابر تقسیم نیرو بر مساحت تصویر مستطیلی $A_b = d\\cdot t$ تعریف می‌کند.\nنکته جالب دیگر، برش زدن میله کششی با زاویه مایل $\\theta$ است: با نوشتن تعادل نیروها روی صفحه مایل ($A_\\theta = A/\\cos\\theta$)، نیروی $P$ به دو مؤلفه عمود بر برش ($P\\cos\\theta$) و موازی برش ($P\\sin\\theta$) تجزیه می‌شود. نتیجه شگفت‌انگیز است: حتی در کشش خالص محوری، روی صفحات مایل تنش برشی وجود دارد که در زاویه $\\theta = 45^\\circ$ به بیشینه مقدار $\\tau_{\\max} = P/(2A) = \\sigma_0/2$ می‌رسد!',
        bodyEn:
          'Contact between a cylindrical pin and a plate hole is characterized by average bearing stress over the flat projected rectangle $A_b = d\\cdot t$.\nWhen an axially loaded bar is cut at an oblique angle $\\theta$, equilibrium on the inclined area $A_\\theta = A/\\cos\\theta$ proves that pure tension generates both normal stress and shear stress on slanted planes—reaching maximum shear $\\tau_{\\max} = P/(2A)$ at $\\theta = 45^\\circ$.',
        formula: '\\sigma_b = \\dfrac{P}{d\\,t} \\quad , \\quad \\sigma_\\theta = \\dfrac{P}{A}\\cos^2\\theta \\quad , \\quad \\tau_\\theta = -\\dfrac{P}{A}\\sin\\theta\\cos\\theta',
        intuitionFa: 'به همین دلیل وقتی یک نمونه فولادی شکل‌پذیر را در دستگاه کشش می‌کشند، خطوط لغزش ۴۵ درجه (باندهای لودرز) روی سطح آن ظاهر می‌شود؛ چون بیشینه برش در ۴۵ درجه است!',
        intuitionEn: 'This explains why ductile steel bars pulled in pure tension develop 45° shear slip bands (Lüders lines) prior to fracture.',
      },
    ],
    workedExample: {
      titleFa: 'مثال جامع: کنترل ایمنی اتصال پینی چنگکی دوبرشی',
      titleEn: 'Worked Example: Double-Shear Clevis Joint Check',
      givenFa:
        'یک میله فولادی به عرض $b = 60\\text{ mm}$ و ضخامت $t = 12\\text{ mm}$ توسط یک چنگک و پینی به قطر $d = 20\\text{ mm}$ تحت نیروی کششی $P = 48\\text{ kN}$ قرار دارد. تنش نرمال خالص، تنش برشی پین و تنش اتکایی را بیابید.',
      givenEn:
        'A steel flat bar ($b = 60\\text{ mm}$, $t = 12\\text{ mm}$) is connected by a $d = 20\\text{ mm}$ pin in a double-shear clevis under $P = 48\\text{ kN}$. Find net normal stress, pin shear stress, and bearing stress.',
      stepsFa: [
        'تبدیل نیرو به نیوتن: $P = 48\\text{ kN} = 48{,}000\\text{ N}$.',
        'مساحت خالص ورق در مرکز سوراخ: $A_{\\text{net}} = (b - d)t = (60 - 20)\\times 12 = 480\\text{ mm}^2 \\Rightarrow \\sigma_{\\text{net}} = \\dfrac{48{,}000}{480} = 100.0\\text{ MPa}$.',
        'برش مضاعف پین (۲ مقطع): $A_{\\text{pin}} = \\dfrac{\\pi (20)^2}{4} = 314.16\\text{ mm}^2 \\Rightarrow \\tau_{\\text{pin}} = \\dfrac{48{,}000}{2 \\times 314.16} = 76.39\\text{ MPa}$.',
        'تنش اتکایی بین پین و میله میانی: $A_b = d\\cdot t = 20 \\times 12 = 240\\text{ mm}^2 \\Rightarrow \\sigma_b = \\dfrac{48{,}000}{240} = 200.0\\text{ MPa}$.',
      ],
      stepsEn: [
        'Convert force: $P = 48\\text{ kN} = 48{,}000\\text{ N}$.',
        'Net plate area: $A_{\\text{net}} = (60 - 20)(12) = 480\\text{ mm}^2 \\Rightarrow \\sigma_{\\text{net}} = \\dfrac{48{,}000}{480} = 100.0\\text{ MPa}$.',
        'Double-shear pin area: $A_{\\text{pin}} = \\dfrac{\\pi(20)^2}{4} = 314.16\\text{ mm}^2 \\Rightarrow \\tau_{\\text{pin}} = \\dfrac{48{,}000}{2(314.16)} = 76.39\\text{ MPa}$.',
        'Bearing area on blade: $A_b = 20 \\times 12 = 240\\text{ mm}^2 \\Rightarrow \\sigma_b = \\dfrac{48{,}000}{240} = 200.0\\text{ MPa}$.',
      ],
      resultFa: '$\\sigma_{\\text{net}} = 100.0\\text{ MPa}$، $\\tau_{\\text{pin}} = 76.39\\text{ MPa}$ و $\\sigma_b = 200.0\\text{ MPa}$ (اتکایی بحرانی‌ترین تنش است).',
      resultEn: '$\\sigma_{\\text{net}} = 100.0\\text{ MPa}$, $\\tau_{\\text{pin}} = 76.39\\text{ MPa}$, $\\sigma_b = 200.0\\text{ MPa}$ (bearing governs).',
    },
  },

  ch02: {
    parameters: [
      {
        symbol: '\\varepsilon',
        nameFa: 'کرنش نرمال (محوری)',
        nameEn: 'Normal Strain',
        unit: 'بی‌بعد (mm/mm یا με)',
        roleFa: 'نسبت تغییر طول به طول اولیه است و نشان می‌دهد هر یک میلی‌متر از ماده چقدر کشیده یا فشرده شده است. چون مقادیر مهندسی بسیار کوچکند، معمولاً در $10^6$ ضرب کرده و با میکروکرنش ($\\mu\\varepsilon$) بیان می‌کنند.',
        roleEn: 'Dimensionless ratio of elongation to original length. Because engineering strains are tiny (~$10^{-4}$), values are commonly reported in microstrain ($1\\,\\mu\\varepsilon = 10^{-6}$).',
      },
      {
        symbol: '\\delta \\; (\\Delta L)',
        nameFa: 'تغییر طول کل',
        nameEn: 'Total Elongation',
        unit: 'mm , m',
        roleFa: 'اختلاف طول نهایی و طول اولیه میله ($\\delta = L_f - L_0$). مقدار مثبت به معنای بلند شدن و مقدار منفی به معنای کوتاه شدن عضو است.',
        roleEn: 'Change in length $\\delta = L_f - L_0$. Positive means elongation; negative means contraction.',
      },
      {
        symbol: 'L_0 \\; , \\; L_f',
        nameFa: 'طول اولیه و طول نهایی',
        nameEn: 'Initial & Deformed Length',
        unit: 'mm , m',
        roleFa: 'طول اولیه بدون بارگذاری ($L_0$) مخرج کسر تعریف کرنش است و طول پس از اعمال بار ($L_f$) با هندسه مکانیزم تغییرشکل‌یافته محاسبه می‌شود.',
        roleEn: 'Original undeformed length $L_0$ (the denominator of engineering strain) and deformed length $L_f$.',
      },
      {
        symbol: '\\gamma',
        nameFa: 'کرنش برشی (مهندسی)',
        nameEn: 'Engineering Shear Strain',
        unit: 'rad (رادیان) یا μrad',
        roleFa: 'تغییر زاویه (بر حسب رادیان!) بین دو خطی است که پیش از بارگذاری دقیقاً بر هم عمود ($\\pi/2$) بوده‌اند. تندتر شدن گوشه ($\\theta\' < 90^\\circ$) کرنش برشی مثبت ایجاد می‌کند.',
        roleEn: 'Change in angle (strictly in radians) between two line segments that were originally perpendicular ($\\pi/2\\text{ rad}$).',
      },
      {
        symbol: '\\theta\'',
        nameFa: 'زاویه جدید بین دو ضلع',
        nameEn: 'Deformed Corner Angle',
        unit: 'rad , deg',
        roleFa: 'زاویه پس از اعوجاج المان مربعی است. برای به دست آوردن $\\gamma = \\frac{\\pi}{2} - \\theta\'$ حتماً باید زاویه را به رادیان تبدیل کنید.',
        roleEn: 'Angle between the two edges after shear distortion; always convert degrees to radians before evaluating $\\gamma = \\pi/2 - \\theta\'$.',
      },
      {
        symbol: 'u \\; , \\; v',
        nameFa: 'مؤلفه‌های جابجایی گره',
        nameEn: 'Nodal Displacements (x, y)',
        unit: 'mm',
        roleFa: 'جابجایی افقی ($u$) و عمودی ($v$) پین یا گره اتصال میله‌ها در صفحه که با تصویر کردن آن روی راستای میله، تغییرطول $\\delta$ به دست می‌آید.',
        roleEn: 'Horizontal ($u$) and vertical ($v$) translation components of a pin joint used to project small axial elongations.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. کرنش نرمال: هندسه محض بدون نیاز به جنس ماده',
        titleEn: '1. Normal Strain: Pure Geometry Independent of Material',
        bodyFa:
          'بر خلاف تنش که به نیرو وابسته است، «کرنش» یک کمیت ۱۰۰٪ هندسی است و ربطی به اینکه میله از فولاد است یا لاستیک ندارد. اگر دو میله با طول‌های متفاوت $1\\text{ m}$ و $4\\text{ m}$ هر دو $2\\text{ mm}$ کش بیایند، کرنش در میله کوتاه‌تر ۴ برابر بیشتر است! بنابراین کرنش معیار واقعی شدت کشیدگی موضعی ماده است.\nاز آنجا که کرنش‌ها در سازه‌های فلزی معمولاً کمتر از $0.002$ هستند، از واحد میکروکرنش استفاده می‌کنیم ($1\\,\\mu\\varepsilon = 10^{-6}$).',
        bodyEn:
          'Unlike stress, strain is purely geometric and independent of material stiffness. If a $1\\text{ m}$ rod and a $4\\text{ m}$ rod both stretch by $2\\text{ mm}$, the shorter rod experiences four times the strain intensity.\nBecause metallic structural strains rarely exceed $0.002$, engineers express them in microstrain ($1\\,\\mu\\varepsilon = 10^{-6}\\text{ mm/mm}$).',
        formula: '\\varepsilon_{\\text{avg}} = \\dfrac{\\delta}{L_0} = \\dfrac{L_f - L_0}{L_0} \\quad , \\quad 1\\,\\mu\\varepsilon = 10^{-6}',
        intuitionFa: 'یک کش ۱ متری را ۱ سانتی‌متر بکشید ($\\varepsilon = 1\\%$) و یک کش ۱۰ سانتی‌متری را ۱ سانتی‌متر بکشید ($\\varepsilon = 10\\%$): کش کوتاه‌تر در آستانه پاره‌شدن است!',
        intuitionEn: 'Stretching a $10\\text{ cm}$ rubber band by $1\\text{ cm}$ ($10\\%$) feels far harsher than stretching a $1\\text{ m}$ band by $1\\text{ cm}$ ($1\\%$).',
      },
      {
        titleFa: '۲. تقریب تغییرشکل‌های کوچک در خرپاها و مکانیزم‌ها',
        titleEn: '2. Small-Displacement Kinematics in Trusses & Linkages',
        bodyFa:
          'در یک خرپا یا مکانیزم پینی، وقتی پین $B$ چند دهم میلی‌متر جابجا می‌شود، اگر بخواهیم طول جدید هر میله را با قضیه کسینوس‌ها یا فیثاغورس حساب کنیم، تفریق دو عدد نزدیک به هم در ماشین‌حساب خطای گردکردن شدید ایجاد می‌کند و معادلات غیرخطی می‌شوند.\nبه دلیل کوچک بودن تغییرشکل‌ها ($\\delta \\ll L_0$)، چرخش آزاد میله عمود بر راستای خودش در مرتبه اول تغییرطولی ایجاد نمی‌کند؛ پس کل تغییر طول میله دقیقاً برابر تصویر بردار جابجایی گره در امتداد محور اولیه همان میله است.',
        bodyEn:
          'Computing $\\sqrt{(L\\cos\\theta + u)^2 + (L\\sin\\theta + v)^2} - L$ directly suffers severe numerical cancellation when $u,v \\ll L$.\nUnder small-deformation kinematics, swinging perpendicular to a bar produces zero first-order elongation; elongation simply equals the projection of end displacement onto the undeformed bar axis.',
        formula: '\\delta \\approx u\\cos\\theta + v\\sin\\theta \\quad \\text{(for } u, v \\ll L_0\\text{)}',
        intuitionFa: 'مثل یک پاندول ساعتی: وقتی وزنه چند میلی‌متر به چپ و راست تاب می‌خورد، طول نخ عملاً تغییر نمی‌کند؛ فقط حرکت در راستای خود نخ آن را می‌کشد.',
        intuitionEn: 'Just like a pendulum swinging slightly sideways doesn’t stretch its string, only motion parallel to the member axis causes axial strain.',
      },
      {
        titleFa: '۳. کرنش برشی: اعوجاج زاویه‌ای به رادیان',
        titleEn: '3. Shear Strain: Angular Distortion in Radians',
        bodyFa:
          'تنش برشی باعث تغییر طول المان نمی‌شود، بلکه مربع اولیه را به یک لوزی تبدیل می‌کند (زاویه $90^\\circ$ گوشه‌ها تغییر می‌کند). کرنش برشی $\\gamma$ به صورت کاهش زاویه بین دو ضلع عمود بر هم در مبدأ مختصات تعریف می‌شود: $\\gamma = \\frac{\\pi}{2} - \\theta\'$.\nاگر زاویه کوچک‌تر شود (تیزتر از $90^\\circ$)، $\\gamma > 0$ و اگر بازتر شود، $\\gamma < 0$ است. یادتان باشد در تمام روابط بعدی قانون هوک برشی ($\\tau = G\\gamma$)، $\\gamma$ حتماً باید بی‌بعد (رادیان) باشد، نه درجه!',
        bodyEn:
          'While normal strain changes edge lengths, shear strain distorts right angles into parallelograms. Engineering shear strain $\\gamma = \\pi/2 - \\theta\'$ measures the decrease in the original $90^\\circ$ corner angle.\nAcute corners correspond to $+\\gamma$, obtuse corners to $-\\gamma$. Always compute $\\gamma$ in radians so it remains dimensionless for Hooke’s law.',
        formula: '\\gamma = \\dfrac{\\pi}{2} - \\theta\'_{\\text{rad}} \\approx \\tan\\gamma \\approx \\dfrac{\\Delta x}{h}',
        intuitionFa: 'یک کتاب قطور را روی میز بگذارید و جلد رویی آن را به پهلو هل بدهید: ارتفاع کتاب عوض نمی‌شود، اما لبه عمودی آن کج می‌شود—این همان کرنش برشی $\\gamma$ است.',
        intuitionEn: 'Push the top cover of a thick book sideways: its pages stay the same length, but the vertical spine tilts by shear angle $\\gamma$.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: محاسبه کرنش نرمال میله مایل و کرنش برشی صفحه',
      titleEn: 'Worked Example: Pin-Jointed Rod Strain & Plate Shear',
      givenFa:
        'میله‌ای به طول $L_0 = 2.5\\text{ m}$ و زاویه $30^\\circ$ بالای افق به پین $B$ متصل است. تحت بار، پین $B$ به اندازه $u = +1.8\\text{ mm}$ به راست و $v = -2.4\\text{ mm}$ به پایین حرکت می‌کند. کرنش محوری میله را بیابید.',
      givenEn:
        'A bar of length $L_0 = 2.5\\text{ m}$ oriented $30^\\circ$ above horizontal attaches to pin $B$. Under load, $B$ displaces $u = +1.8\\text{ mm}$ right and $v = -2.4\\text{ mm}$ downward. Find the axial strain in the bar.',
      stepsFa: [
        'بردار واحد در راستای میله از تکیه‌گاه به $B$: $(\\cos 30^\\circ, \\sin 30^\\circ) = (0.866, 0.500)$.',
        'تصویر جابجایی پین روی محور میله: $\\delta = u\\cos 30^\\circ + v\\sin 30^\\circ = (1.8)(0.866) + (-2.4)(0.500) = 1.559 - 1.200 = +0.359\\text{ mm}$.',
        'محاسبه کرنش نرمال با تبدیل طول به میلی‌متر ($L_0 = 2500\\text{ mm}$): $\\varepsilon = \\dfrac{0.359}{2500} = 1.436 \\times 10^{-4} = +143.6\\,\\mu\\varepsilon$.',
      ],
      stepsEn: [
        'Unit vector along bar axis: $(\\cos 30^\\circ, \\sin 30^\\circ) = (0.866, 0.500)$.',
        'Project displacement: $\\delta = (1.8)(0.866) + (-2.4)(0.500) = 1.559 - 1.200 = +0.359\\text{ mm}$.',
        'Divide by $L_0 = 2500\\text{ mm}$: $\\varepsilon = \\dfrac{0.359}{2500} = 1.436 \\times 10^{-4} = +143.6\\,\\mu\\varepsilon$ (tension).',
      ],
      resultFa: 'میله به اندازه $\\delta = +0.359\\text{ mm}$ کشیده شده و کرنش آن $+143.6\\,\\mu\\varepsilon$ است.',
      resultEn: 'Elongation $\\delta = +0.359\\text{ mm}$, normal strain $\\varepsilon = +143.6\\,\\mu\\varepsilon$.',
    },
  },

  ch03: {
    parameters: [
      {
        symbol: 'E',
        nameFa: 'مدول الاستیسیته (مدول یانگ)',
        nameEn: 'Young’s Modulus',
        unit: 'GPa (1 GPa = 1000 MPa)',
        roleFa: 'شیب خط مستقیم در بخش آغازین نمودار تنش-کرنش است و سختی ذاتی ماده را در برابر کشش/فشار می‌سنجد. هر چه $E$ بزرگ‌تر باشد (مثل فولاد $200\\text{ GPa}$ در برابر آلومینیوم $69\\text{ GPa}$)، قطعه تحت بار یکسان کمتر کش می‌آید.',
        roleEn: 'Initial linear slope of the $\\sigma$-$\\varepsilon$ curve measuring intrinsic axial stiffness. Steel ($200\\text{ GPa}$) deflects ~3× less than aluminum ($69\\text{ GPa}$) under equal stress.',
      },
      {
        symbol: 'G',
        nameFa: 'مدول برشی (صلبیت برشی)',
        nameEn: 'Shear Modulus of Rigidity',
        unit: 'GPa',
        roleFa: 'شیب خط مستقیم در نمودار تنش برشی-کرنش برشی ($\\tau$-$\\gamma$) است و مقاومت ماده در برابر کج‌شدن زاویه‌ای و پیچش را تعیین می‌کند.',
        roleEn: 'Linear-elastic slope of the $\\tau$-$\\gamma$ diagram governing resistance to shear distortion and shaft twist.',
      },
      {
        symbol: '\\nu',
        nameFa: 'نسبت پواسون',
        nameEn: 'Poisson’s Ratio',
        unit: 'بی‌بعد (0 < ν ≤ 0.5)',
        roleFa: 'نسبت منفی کرنش عرضی به کرنش طولی در بارگذاری تک‌محوره است ($\\nu = -\\varepsilon_{\\text{lat}}/\\varepsilon_{\\text{long}}$). نشان می‌دهد یک میله هنگام کشیده شدن چقدر باریک‌تر می‌شود (برای فولاد حدود $0.30$ و آلومینیوم $0.33$).',
        roleEn: 'Ratio of lateral contraction strain to longitudinal elongation strain under uniaxial load ($0.27$–$0.34$ for most structural metals).',
      },
      {
        symbol: '\\sigma_Y \\; , \\; \\sigma_U',
        nameFa: 'تنش تسلیم و تنش نهایی',
        nameEn: 'Yield & Ultimate Strength',
        unit: 'MPa',
        roleFa: '$\\sigma_Y$ مرزی است که پس از آن تغییر شکل دائمی (پلاستیک) آغاز می‌شود و در روش آفست $0.2\\%$ با رسم خط موازی شیب $E$ از کرنش $0.002$ یافت می‌شود. $\\sigma_U$ قله بیشینه تنش قابل تحمل ماده پیش از گسیختگی است.',
        roleEn: '$\\sigma_Y$ marks onset of permanent plastic strain (often via $0.2\\%$ offset); $\\sigma_U$ is the peak engineering stress before necking and fracture.',
      },
      {
        symbol: '\\varepsilon_{\\text{lat}} \\; , \\; \\varepsilon_{\\text{long}}',
        nameFa: 'کرنش عرضی و کرنش طولی',
        nameEn: 'Lateral & Longitudinal Strain',
        unit: 'mm/mm (με)',
        roleFa: 'کرنش طولی هم‌جهت با نیروی محوری است و کرنش عرضی ($\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}}$) تغییر نسبی قطر یا ضخامت مقطع عمود بر نیرو را نشان می‌دهد.',
        roleEn: 'Longitudinal strain occurs along the load direction; lateral strain $\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}}$ governs width/diameter change.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. کالبدشکافی نمودار تنش-کرنش در آزمایش کشش',
        titleEn: '1. Anatomy of the Tension Test Stress-Strain Diagram',
        bodyFa:
          'وقتی نمونه استانداردی در دستگاه کشش کشیده می‌شود، چهار ناحیه متوالی ظاهر می‌شوند: ۱) ناحیه الاستیک خطی تا حد تناسب ($\\sigma_{\\text{PL}}$) که با برداشتن بار نمونه به طول اولیه برمی‌گردد؛ ۲) ناحیه تسلیم ($\\sigma_Y$) که کرنش بدون افزایش قابل توجه نیرو رشد کرده و تغییرشکل دائمی می‌ماند؛ ۳) سخت‌شدگی کرنشی تا اوج مقاومت نهایی ($\\sigma_U$)؛ ۴) گلویی‌شدن موضعی (Necking) و شکست در نقطه گسیختگی.\nمواد شکل‌پذیر (مثل فولاد نرم) قبل از شکست کشش زیاد ($> 5\\%$) و هشدار ظاهری می‌دهند، در حالی که مواد ترد (مثل چدن و شیشه) تقریباً بدون تسلیم ناگهان می‌شکنند.',
        bodyEn:
          'Pulling a tensile coupon reveals four distinct stages: (1) linear elastic region where unloading returns to zero strain, (2) yielding ($\\sigma_Y$) initiating permanent plastic flow, (3) strain hardening up to ultimate tensile strength ($\\sigma_U$), and (4) localized necking to fracture.\nDuctile metals deform substantially ($>5\\%$) before breaking, giving warning; brittle materials fracture abruptly near their linear limit.',
        formula: '\\text{Slope} = E = \\dfrac{\\Delta\\sigma}{\\Delta\\varepsilon} \\quad , \\quad \\%EL = \\dfrac{L_f - L_0}{L_0}\\times 100',
        intuitionFa: 'یک گیره کاغذ فلزی را کمی خم کنید برمی‌گردد (الاستیک)؛ زیادتر خم کنید کج می‌ماند (تسلیم پلاستیک)؛ چند بار خم و راست کنید سخت‌تر شده و سپس می‌شکند!',
        intuitionEn: 'Bend a paperclip slightly and it springs back (elastic); bend further and it stays bent (yield); keep bending and it work-hardens then snaps.',
      },
      {
        titleFa: '۲. قانون هوک و تفاوت استحکام با سختی',
        titleEn: '2. Hooke’s Law: Stiffness (E) vs. Strength (σ_Y)',
        bodyFa:
          'دو مفهوم که دانشجویان اغلب اشتباه می‌گیرند «سختی» ($E$) و «استحکام» ($\\sigma_Y$) است. یک فولاد پرکربن ممکن است استحکام تسلیم بسیار بالاتری از فولاد معمولی داشته باشد، اما مدول یانگ $E$ هر دو حدود $200\\text{ GPa}$ است! یعنی تا قبل از تسلیم، هر دو زیر بار برابر دقیقاً به یک اندازه کش می‌آیند.\nقانون هوک $\\sigma = E\\varepsilon$ و $\\tau = G\\gamma$ تنها در محدوده خطی معتبر است و پل اتصال محاسبات تنش (فصل ۱) و کرنش (فصل ۲) است.',
        bodyEn:
          'Students frequently confuse stiffness ($E$) and strength ($\\sigma_Y$). High-strength alloy steel and mild A36 steel both share $E \\approx 200\\text{ GPa}$—meaning identical elastic deflection under service loads—even though alloy steel yields at a much higher stress.\nHooke’s law ($\\sigma = E\\varepsilon$, $\\tau = G\\gamma$) bridges internal force mechanics and geometric deformation exclusively within the elastic limit.',
        formula: '\\sigma = E\\,\\varepsilon \\quad , \\quad \\tau = G\\,\\gamma \\qquad (\\sigma \\le \\sigma_{\\text{PL}})',
        intuitionFa: '$E$ نشان می‌دهد چقدر فنر سفت است (شیب خط)، و $\\sigma_Y$ نشان می‌دهد تا کجا می‌توان فنر را کشید بدون اینکه خراب شود (ارتفاع خط).',
        intuitionEn: '$E$ measures how stiff the spring is (slope); $\\sigma_Y$ measures how far you can load it before permanent damage (height).',
      },
      {
        titleFa: '۳. اثر پواسون و همبستگی سه ثابت الاستیک (E, G, ν)',
        titleEn: '3. Poisson’s Effect & Coupling of E, G, and ν',
        bodyFa:
          'وقتی یک استوانه لاستیکی یا فلزی را می‌کشید، حجم آن سعی می‌کند حفظ شود؛ بنابراین هم‌زمان با کش آمدن طولی ($+\\varepsilon_{\\text{long}}$)، قطر آن باریک‌تر می‌شود ($\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}}$). تغییر نسبی حجم در بارگذاری تک‌محوره برابر $e = \\varepsilon_x + \\varepsilon_y + \\varepsilon_z = \\varepsilon_{\\text{long}}(1 - 2\\nu)$ است؛ به همین دلیل ماده کاملاً تراکم‌ناپذیر دارای $\\nu = 0.5$ است.\nدر مصالح همسانگرد (Isotropic، خواص یکسان در همه جهات)، $E$، $G$ و $\\nu$ مستقل نیستند و فقط دانستن دو تا از آن‌ها سومی را مشخص می‌کند.',
        bodyEn:
          'Pulling a bar longitudinally causes transverse thinning: $\\varepsilon_{\\text{lat}} = -\\nu\\,\\varepsilon_{\\text{long}}$. Volumetric dilatation equals $e = \\varepsilon_{\\text{long}}(1 - 2\\nu)$, bounding isotropic materials at $\\nu \\le 0.5$ (incompressible).\nFor isotropic linear-elastic materials, only two elastic constants are independent because $E$, $G$, and $\\nu$ satisfy an exact compatibility identity.',
        formula: '\\nu = -\\dfrac{\\varepsilon_{\\text{lat}}}{\\varepsilon_{\\text{long}}} \\quad , \\quad G = \\dfrac{E}{2(1 + \\nu)}',
        intuitionFa: 'با کشیدن یک تیوب یا میله، حجم آن می‌خواهد ثابت بماند پس قطر کم می‌شود؛ به همین خاطر در آزمایش پیچش ($G$) نیز برهم‌کنش کشش و فشار ۴۵ درجه از $\\nu$ تبعیت می‌کند.',
        intuitionEn: 'Stretching a bar thins its waist to conserve volume; that same geometry links shear rigidity $G$ to $E$ and $\\nu$.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: محاسبه تغییر قطر و مدول برشی میله تحت کشش',
      titleEn: 'Worked Example: Diameter Contraction & Shear Modulus',
      givenFa:
        'میله‌ای از برنج به قطر اولیه $d = 25\\text{ mm}$ و طول $L = 1.6\\text{ m}$ تحت نیروی کششی $P = 40\\text{ kN}$ قرار دارد ($E = 100\\text{ GPa}$ و $\\nu = 0.34$). تغییر طول، تغییر قطر و مدول برشی $G$ را بیابید.',
      givenEn:
        'A brass rod ($d = 25\\text{ mm}$, $L = 1.6\\text{ m}$, $E = 100\\text{ GPa}$, $\\nu = 0.34$) carries $P = 40\\text{ kN}$ tension. Find elongation $\\Delta L$, diameter change $\\Delta d$, and $G$.',
      stepsFa: [
        'مساحت و تنش: $A = \\dfrac{\\pi(25)^2}{4} = 490.87\\text{ mm}^2 \\Rightarrow \\sigma = \\dfrac{40{,}000}{490.87} = 81.49\\text{ MPa}$.',
        'کرنش طولی و تغییر طول: $\\varepsilon_{\\text{long}} = \\dfrac{\\sigma}{E} = \\dfrac{81.49}{100{,}000} = 8.149\\times 10^{-4} \\Rightarrow \\Delta L = \\varepsilon_{\\text{long}} L = 8.149\\times 10^{-4}(1600) = +1.304\\text{ mm}$.',
        'کرنش عرضی و تغییر قطر: $\\varepsilon_{\\text{lat}} = -\\nu\\varepsilon_{\\text{long}} = -0.34(8.149\\times 10^{-4}) = -2.771\\times 10^{-4} \\Rightarrow \\Delta d = \\varepsilon_{\\text{lat}}\\,d = -0.00693\\text{ mm}$.',
        'مدول برشی: $G = \\dfrac{E}{2(1+\\nu)} = \\dfrac{100}{2(1+0.34)} = 37.31\\text{ GPa}$.',
      ],
      stepsEn: [
        'Area & stress: $A = \\dfrac{\\pi(25)^2}{4} = 490.87\\text{ mm}^2 \\Rightarrow \\sigma = \\dfrac{40{,}000}{490.87} = 81.49\\text{ MPa}$.',
        'Axial strain & stretch: $\\varepsilon_{\\text{long}} = \\dfrac{81.49}{100{,}000} = 8.149\\times 10^{-4} \\Rightarrow \\Delta L = 8.149\\times 10^{-4}(1600) = +1.304\\text{ mm}$.',
        'Lateral contraction: $\\varepsilon_{\\text{lat}} = -0.34(8.149\\times 10^{-4}) = -2.771\\times 10^{-4} \\Rightarrow \\Delta d = -0.00693\\text{ mm}$.',
        'Shear modulus: $G = \\dfrac{100}{2(1.34)} = 37.31\\text{ GPa}$.',
      ],
      resultFa: '$\\Delta L = +1.304\\text{ mm}$، کاهش قطر $\\Delta d = -6.93\\,\\mu\\text{m}$ و $G = 37.31\\text{ GPa}$.',
      resultEn: '$\\Delta L = +1.304\\text{ mm}$, $\\Delta d = -0.00693\\text{ mm}$, $G = 37.31\\text{ GPa}$.',
    },
  },

  ch04: {
    parameters: [
      {
        symbol: 'FS',
        nameFa: 'ضریب اطمینان (ایمنی)',
        nameEn: 'Factor of Safety',
        unit: 'بی‌بعد (FS > 1)',
        roleFa: 'نسبت ظرفیت شکست ماده یا سازه به بار/تنش واقعی بهره‌برداری است. برای پوشش عدم قطعیت بارگذاری، خطای ساخت و خوردگی در زمان سرویس همیشه بزرگ‌تر از ۱ انتخاب می‌شود (معمولاً $1.5$ تا $3$).',
        roleEn: 'Ratio of failure strength/capacity to actual working stress/load ($FS > 1$). Accounts for load variability, material scatter, and fabrication tolerances.',
      },
      {
        symbol: '\\sigma_{\\text{fail}} \\; (\\sigma_Y \\text{ یا } \\sigma_U)',
        nameFa: 'مقاومت مبنای گسیختگی',
        nameEn: 'Failure Strength Criterion',
        unit: 'MPa',
        roleFa: 'برای مصالح شکل‌پذیر (فولاد، آلومینیوم) مبنای شکست تنش تسلیم $\\sigma_Y$ است تا قطعه تغییرشکل دائمی ندهد؛ برای مصالح ترد (چدن، بتن، سرامیک) مقاومت نهایی $\\sigma_U$ مبنا قرار می‌گیرد.',
        roleEn: 'Equals yield strength $\\sigma_Y$ for ductile metals (to prevent permanent distortion) or ultimate strength $\\sigma_U$ for brittle materials.',
      },
      {
        symbol: '\\sigma_{\\text{allow}} \\; , \\; \\tau_{\\text{allow}}',
        nameFa: 'تنش نرمال و برشی مجاز',
        nameEn: 'Allowable Normal & Shear Stress',
        unit: 'MPa',
        roleFa: 'بیشترین تنشی است که آیین‌نامه یا طراح اجازه می‌دهد در شرایط سرویس در قطعه ایجاد شود: $\\sigma_{\\text{allow}} = \\sigma_{\\text{fail}}/FS$.',
        roleEn: 'Maximum working stress permitted under service loads: $\\sigma_{\\text{allow}} = \\sigma_{\\text{fail}} / FS$.',
      },
      {
        symbol: 'A_{\\text{req}}',
        nameFa: 'کمینه مساحت مورد نیاز',
        nameEn: 'Minimum Required Area',
        unit: 'mm²',
        roleFa: 'حداقل سطح مقطعی که برای پایین نگه داشتن تنش زیر حد مجاز لازم است ($A_{\\text{req}} = P/\\sigma_{\\text{allow}}$). هنگام انتخاب سایز واقعی همیشه به سمت بالا گرد می‌شود.',
        roleEn: 'Minimum cross-sectional area satisfying $\\sigma \\le \\sigma_{\\text{allow}}$. Always round dimensions or bolt counts UP.',
      },
      {
        symbol: 'P_{\\text{allow}}',
        nameFa: 'بیشینه بار مجاز سازه',
        nameEn: 'Allowable External Load',
        unit: 'N , kN',
        roleFa: 'بیشترین باری که کل سازه بدون شکست هیچ‌یک از اجزا تحمل می‌کند. برابر کمینه ظرفیت‌های به‌دست‌آمده از همه مودهای شکست است.',
        roleEn: 'Maximum safe load the assembly can carry, equal to the MINIMUM capacity across every member and failure mode.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. فلسفه طراحی بر مبنای تنش مجاز (ASD)',
        titleEn: '1. Philosophy of Allowable Stress Design (ASD)',
        bodyFa:
          'در عمل واقعی مهندسی، بارهای روی یک پل ثابت نیستند، ضخامت ورق‌ها کمی خطای نورد دارد و خواص فلز از نقطه‌ای به نقطه دیگر اندکی متفاوت است. بنابراین هرگز سازه را دقیقاً لب مرز شکست طراحی نمی‌کنیم.\nضریب اطمینان $FS$ حداکثر تنش مجاز کاری ($\\sigma_{\\text{allow}} = \\sigma_{\\text{fail}}/FS$) را کاهش می‌دهد. در هوافضا برای کاهش وزن $FS \\approx 1.25$–$1.5$، در سازه‌های متعارف $1.6$–$2.5$، و در کابل‌های آسانسور به دلیل ریسک جانی بالا $FS \\ge 8$ انتخاب می‌شود.',
        bodyEn:
          'Real loads fluctuate, rolled steel thicknesses vary slightly, and alloys exhibit statistical scatter. Engineers therefore enforce a Factor of Safety ($FS > 1$) so working stresses never approach failure.\nAerospace structures use tight margins ($1.25$–$1.5$) to save weight, building structures use $\\approx 1.6$–$2.5$, and passenger elevator cables use $FS \\ge 8$.',
        formula: 'FS = \\dfrac{\\sigma_{\\text{fail}}}{\\sigma_{\\text{actual}}} \\ge FS_{\\text{req}} \\quad \\Longleftrightarrow \\quad \\sigma_{\\text{actual}} \\le \\sigma_{\\text{allow}} = \\dfrac{\\sigma_{\\text{fail}}}{FS}',
        intuitionFa: 'اگر طنابی در آزمایشگاه در $300\\text{ kg}$ پاره شود و با ضریب اطمینان $FS=3$ استفاده شود، تابلوی روی آن می‌نویسد: حداکثر بار مجاز $100\\text{ kg}$!',
        intuitionEn: 'If a rope breaks at $300\\text{ kg}$ and you demand $FS = 3$, its safe working label is capped at $100\\text{ kg}$.',
      },
      {
        titleFa: '۲. دو مسئله معکوس: سایزینگ (Sizing) در برابر ظرفیت‌یابی (Rating)',
        titleEn: '2. Two Dual Design Tasks: Sizing vs. Load Rating',
        bodyFa:
          'در مسائل طراحی دو سناریوی متضاد داریم که جهت انتخاب در آن‌ها برعکس است:\nالف) **سایزینگ (تعیین ابعاد یا تعداد پیچ):** بار معلوم است و کمینه مساحت یا قطر را می‌خواهیم ($A \\ge P/\\sigma_{\\text{allow}}$). این جا همیشه ابعاد یا تعداد پیچ را به **بالا** گرد می‌کنیم (مثلاً $3.15$ پیچ $\\leftarrow 4$ پیچ) تا ایمنی حفظ شود.\nب) **ظرفیت‌یابی (یافتن بیشینه بار $P_{\\text{allow}}$):** ابعاد همه اجزا معلوم است. برای هر مکانیزم شکست (کشش میله، برش پین، اتکایی ورق) یک $P_{\\text{allow},i}$ حساب می‌کنیم و **کوچک‌ترین (ضعیف‌ترین)** آن‌ها ظرفیت کل سیستم است.',
        bodyEn:
          'Design problems split into two opposite decision rules:\n(A) **Sizing**: Given load $P$, solve $A_{\\text{req}} = P/\\sigma_{\\text{allow}}$ and always round **UP** to standard sizes or integer bolt counts.\n(B) **Load Rating**: Given geometry, compute $P_{\\text{allow},i}$ for each failure mode (bar tension, pin shear, plate bearing) and pick the **MINIMUM** value.',
        formula: 'P_{\\text{allow,sys}} = \\min_i\\{P_{\\text{allow},i}\\} \\qquad , \\qquad n_{\\text{bolts}} = \\left\\lceil \\dfrac{P}{\\tau_{\\text{allow}}\\,A_{\\text{bolt}}} \\right\\rceil',
        intuitionFa: 'زنجیر به اندازه ضعیف‌ترین حلقه‌اش مقاوم است: اگر کشش ورق در $60\\text{ kN}$ و برش پین در $42\\text{ kN}$ تسلیم شود، کل اتصال فقط $42\\text{ kN}$ ظرفیت دارد!',
        intuitionEn: 'A chain fails at its weakest link: if the plate holds $60\\text{ kN}$ but the pin shears at $42\\text{ kN}$, safe system capacity is $42\\text{ kN}$.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: یافتن بیشینه بار مجاز در تیر و آویزهای دوگانه',
      titleEn: 'Worked Example: Governing Load Capacity of a Two-Mode Joint',
      givenFa:
        'تیر صلب $ABC$ در $A$ مفصل شده، در $B$ ($x=1.2\\text{ m}$) توسط میله عمودی به مساحت $A_B = 300\\text{ mm}^2$ ($\\sigma_{\\text{allow}} = 140\\text{ MPa}$) نگه داشته شده و در $C$ ($x=2.0\\text{ m}$) بار $P$ تحمل می‌کند. اگر پین مفصل $A$ در برش دوطرفه دارای $A_{\\text{pin}} = 200\\text{ mm}^2$ و $\\tau_{\\text{allow}} = 80\\text{ MPa}$ باشد، بیشینه $P_{\\text{allow}}$ چقدر است؟',
      givenEn:
        'Rigid beam $ABC$ is pinned at $A$ (double-shear pin $A_{\\text{pin}}=200\\text{ mm}^2$, $\\tau_{\\text{allow}}=80\\text{ MPa}$), supported at $B$ ($1.2\\text{ m}$) by rod $BD$ ($A_B=300\\text{ mm}^2$, $\\sigma_{\\text{allow}}=140\\text{ MPa}$), and loaded by $P$ at $C$ ($2.0\\text{ m}$). Find $P_{\\text{allow}}$.',
      stepsFa: [
        'استاتیک حول $A$: $1.2 F_B - 2.0 P = 0 \\Rightarrow F_B = \\frac{5}{3}P$ و $A_y = F_B - P = \\frac{2}{3}P$.',
        'شرط ایمنی میله $BD$: $F_{B,\\text{max}} = \\sigma_{\\text{allow}} A_B = 140 \\times 300 = 42{,}000\\text{ N} = 42\\text{ kN} \\Rightarrow P_1 = \\frac{3}{5}(42) = 25.2\\text{ kN}$.',
        'شرط ایمنی پین دوبرشی $A$: $A_{y,\\text{max}} = 2\\tau_{\\text{allow}} A_{\\text{pin}} = 2(80)(200) = 32{,}000\\text{ N} = 32\\text{ kN} \\Rightarrow P_2 = \\frac{3}{2}(32) = 48.0\\text{ kN}$.',
        'انتخاب کمینه ظرفیت حاکم: $P_{\\text{allow}} = \\min(25.2, 48.0) = 25.2\\text{ kN}$.',
      ],
      stepsEn: [
        'Equilibrium about $A$: $1.2 F_B = 2.0 P \\Rightarrow F_B = \\frac{5}{3}P$ and $R_A = \\frac{2}{3}P$.',
        'Rod $BD$ limit: $F_{B,\\max} = 140(300) = 42\\text{ kN} \\Rightarrow P_1 = \\frac{3}{5}(42) = 25.2\\text{ kN}$.',
        'Double-shear pin $A$ limit: $R_{A,\\max} = 2(80)(200) = 32\\text{ kN} \\Rightarrow P_2 = \\frac{3}{2}(32) = 48.0\\text{ kN}$.',
        'Governing capacity: $P_{\\text{allow}} = \\min(25.2, 48.0) = 25.2\\text{ kN}$.',
      ],
      resultFa: 'بیشینه بار مجاز سیستم $P_{\\text{allow}} = 25.2\\text{ kN}$ (میله $BD$ حاکم است).',
      resultEn: 'Maximum safe load is $P_{\\text{allow}} = 25.2\\text{ kN}$ (governed by rod $BD$).',
    },
  },

  ch05: {
    parameters: [
      {
        symbol: '\\delta',
        nameFa: 'تغییر طول کل محوری',
        nameEn: 'Total Axial Deformation',
        unit: 'mm , m',
        roleFa: 'جمع جبری تغییر طول تمام بازه‌های پله‌ای و اثر دماست. مثبت یعنی افزایش طول و منفی یعنی کوتاه‌شدگی.',
        roleEn: 'Algebraic sum of mechanical and thermal elongations across all uniform bar segments.',
      },
      {
        symbol: 'N_i',
        nameFa: 'نیروی داخلی در بازه iام',
        nameEn: 'Internal Axial Force in Segment i',
        unit: 'N , kN',
        roleFa: 'نیروی داخلی کششی (+) یا فشاری (−) در هر قطعه یکنواخت است که از برش همان بازه به دست می‌آید.',
        roleEn: 'Internal axial resultant in segment $i$, positive in tension and negative in compression, found by cutting segment $i$.',
      },
      {
        symbol: 'AE / L',
        nameFa: 'سختی محوری بازه (k_a)',
        nameEn: 'Axial Stiffness',
        unit: 'N/mm , kN/mm',
        roleFa: 'نسبت نیرو به تغییر طول هر قطعه ($k_a = EA/L$) است که دقیقاً شبیه ثابت فنر در فیزیک عمل می‌کند.',
        roleEn: 'Effective axial spring constant $k_a = EA/L$ measuring force required per unit elongation.',
      },
      {
        symbol: '\\alpha',
        nameFa: 'ضریب انبساط حرارتی خطی',
        nameEn: 'Thermal Expansion Coefficient',
        unit: '1/°C (مثلاً 12×10⁻⁶)',
        roleFa: 'نشان می‌دهد به ازای هر ۱ درجه سلسیوس افزایش دما، یک متر از ماده چقدر آزادانه منبسط می‌شود (آلومینیوم حدود ۲ برابر فولاد منبسط می‌شود).',
        roleEn: 'Free unit strain per degree Celsius temperature change ($\\approx 12\\times 10^{-6}/^\\circ\\text{C}$ for steel, $\\approx 23\\times 10^{-6}/^\\circ\\text{C}$ for aluminum).',
      },
      {
        symbol: '\\Delta T',
        nameFa: 'تغییر دمای عضو',
        nameEn: 'Temperature Change',
        unit: '°C , K',
        roleFa: '$\\Delta T = T_{\\text{final}} - T_{\\text{initial}}$. افزایش دما ($+\\Delta T$) موجب تمایل به انبساط و سرد شدن ($-\\Delta T$) موجب انقباض می‌شود.',
        roleEn: 'Temperature rise ($+\\Delta T$) or drop ($-\\Delta T$) relative to the stress-free assembly temperature.',
      },
      {
        symbol: '\\Delta_{\\text{gap}}',
        nameFa: 'فاصله خالی یا خطای ساخت',
        nameEn: 'Initial Gap or Misfit',
        unit: 'mm',
        roleFa: 'فاصله اولیه بین انتهای میله و دیوار صلب یا اختلاف طول قطعه هنگام مونتاژ است. تا زمانی که تغییر طول از $\\Delta_{\\text{gap}}$ نگذرد، تکیه‌گاه دوم واکنشی نشان نمی‌دهد.',
        roleEn: 'Clearance before contact with a rigid stop, or fabrication length error forcing internal preload upon assembly.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. روش برش در اعضای پله‌ای و بارگذاری پیوسته',
        titleEn: '1. Segment Summation for Stepped Axial Bars',
        bodyFa:
          'وقتی میله‌ای از چند قطعه با سطح مقطع $A_i$، جنس $E_i$ یا نیروهای میانی مختلف تشکیل شده، باید در هر فاصله بین دو نقطه تغییر بار یا تغییر قطر یک برش بزنید. نیروی داخلی $N_i$ را از تعادل یک سمت برش پیدا کرده و با جمع جبری $\\delta_i = N_i L_i/(A_i E_i)$ تغییرطول کل را به دست آورید.\nدقت کنید هرگز بار خارجی نقطه میانی را مستقیماً به جای نیروی داخلی نگذارید؛ بلکه نیروی داخلی تجمعی تا سر آزاد را حساب کنید.',
        bodyEn:
          'Whenever cross-section $A$, modulus $E$, or internal force $N$ changes along a bar, slice it into uniform segments. Find each internal $N_i$ via section equilibrium and sum $\\delta = \\sum N_i L_i/(A_i E_i)$ algebraically.\nFor smoothly varying cross-sections or distributed axial loads, summation generalizes to $\\delta = \\int_0^L \\frac{N(x)}{E A(x)}\\,dx$.',
        formula: '\\delta = \\sum_{i=1}^{n} \\dfrac{N_i\\,L_i}{A_i\\,E_i} + \\sum_{i=1}^{n} \\alpha_i\\,\\Delta T\\,L_i',
        intuitionFa: 'در یک آسانسور عمودی که چند کابین به دنبال هم به یک کابل آویزانند، بالاترین تکه کابل مجموع وزن همه کابین‌های زیرین را می‌کشد، نه فقط وزن یک کابین را!',
        intuitionEn: 'Like links in a hanging chain, upper segments carry the sum of all loads hanging below them.',
      },
      {
        titleFa: '۲. روش سه‌ستونی برای سازه‌های نامعین استاتیکی',
        titleEn: '2. The 3-Pillar Method for Statically Indeterminate Bars',
        bodyFa:
          'وقتی میله‌ای بین دو دیوار صلب بسته شده یا یک تیر صلب به سه میله آویزان است، تعداد عکس‌العمل‌های مجهول بیشتر از معادلات تعادل استاتیکی ($\\sum F=0, \\sum M=0$) است. در این حالت استاتیک به‌تنهایی ناتوان است و حتماً باید تغییر شکل واقعی مصالح را وارد حل کنیم:\n۱) **تعادل استاتیکی** (ارتباط نیروهای مجهول)، ۲) **سازگاری هندسی (Compatibility)** (مثلاً جمع تغییرطول‌ها بین دو دیوار صلب برابر صفر است: $\\delta_1 + \\delta_2 = 0$ یا با وجود فاصله خالی برابر $\\Delta_{\\text{gap}}$)، ۳) **قانون نیرو-تغییرشکل** (جایگزینی هر $\\delta_i$ بر حسب $N_i$).',
        bodyEn:
          'When a bar is fixed between two walls or multiple rods hold a rigid beam, unknown forces outnumber equilibrium equations. Solving requires three coupled pillars:\n(1) **Equilibrium** ($\\sum F = 0, \\sum M = 0$), (2) **Geometric Compatibility** (e.g., $\\delta_1 + \\delta_2 = \\Delta_{\\text{gap}}$ between fixed walls, or $\\delta_B/b = \\delta_C/c$ on a pivoting rigid bar), and (3) **Force-Deformation** ($\\delta_i = N_i L_i/A_i E_i$).',
        formula: '\\delta_{\\text{total}} = \\delta_{\\text{mech}} + \\delta_{\\text{thermal}} = \\Delta_{\\text{gap}} \\quad (\\text{یا } 0)',
        intuitionFa: 'در یک عضو هم‌محور (مثلاً میلگرد فولادی داخل غلاف بتنی)، هر دو با هم کوتاه می‌شوند پس $\\delta_{\\text{steel}} = \\delta_{\\text{concrete}}$؛ ماده سفت‌تر ($EA/L$ بزرگ‌تر) سهم بیشتری از بار را می‌دزدد!',
        intuitionEn: 'In a composite sleeve-and-core column, both shorten identically ($\\delta_1 = \\delta_2$), so the stiffer material automatically attracts more load.',
      },
      {
        titleFa: '۳. تنش حرارتی: فقط وقتی که از انبساط جلوگیری شود!',
        titleEn: '3. Thermal Stress: Arising Only from Blocked Expansion',
        bodyFa:
          'گرما به‌خودی‌خود هیچ تنشی ایجاد نمی‌کند؛ اگر یک میله آزاد باشد، با افزایش دما صرفاً منبسط می‌شود ($\\delta_T = \\alpha\\,\\Delta T\\,L$) و تنش آن صفر می‌ماند. اما اگر دیوارها جلوی این انبساط را بگیرند، دیوارها به اندازه $\\delta_T$ میله را به زور فشرده می‌کنند تا طول ثابت بماند؛ نتیجه تنش فشاری شدید $\\sigma_T = -E\\alpha\\Delta T$ است. به همین دلیل روی پل‌های بزرگ درز انبساط می‌گذارند!',
        bodyEn:
          'Uniform heating of an unrestrained bar creates pure thermal strain $\\varepsilon_T = \\alpha\\Delta T$ with zero stress. Stress appears only when supports restrain that free motion: the walls apply a compressive mechanical shortening equal to the blocked thermal growth, producing $\\sigma = -E\\alpha\\Delta T$.',
        formula: '\\delta_T = \\alpha\\,\\Delta T\\,L \\quad , \\quad \\sigma_{\\text{fixed}} = -E\\,\\alpha\\,\\Delta T',
        intuitionFa: 'یک ریل ۱۰۰ متری فولادی با فقط $30^\\circ\\text{C}$ گرم‌تر شدن در تابستان می‌خواهد $3.6\\text{ cm}$ درازتر شود؛ اگر مهار شود تنشی حدود $72\\text{ MPa}$ فشار در آن جمع می‌شود و ریل کمانش می‌کند!',
        intuitionEn: 'Just a $30^\\circ\\text{C}$ summer rise creates $72\\text{ MPa}$ of compression in fully constrained steel rails—enough to buckle tracks without expansion joints.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: میله دو‌ماده‌ای بین دو دیوار صلب تحت گرمایش و بار محوری',
      titleEn: 'Worked Example: Composite Bar Between Fixed Walls with Heating',
      givenFa:
        'میله فولادی $AB$ ($L_1=0.6\\text{ m}, A_1=800\\text{ mm}^2, E_1=200\\text{ GPa}, \\alpha_1=12\\times 10^{-6}/^\\circ\\text{C}$) و میله آلومینیومی $BC$ ($L_2=0.4\\text{ m}, A_2=1200\\text{ mm}^2, E_2=70\\text{ GPa}, \\alpha_2=23\\times 10^{-6}/^\\circ\\text{C}$) بین دو دیوار صلب $A$ و $C$ بدون هیچ فاصله خالی نصب شده‌اند. اگر دما $\\Delta T = +40^\\circ\\text{C}$ بالا برود، تنش فشاری در هر میله چقدر است؟',
      givenEn:
        'Steel rod $AB$ ($L_1=0.6\\text{ m}, A_1=800\\text{ mm}^2, E_1=200\\text{ GPa}, \\alpha_1=12\\times 10^{-6}/^\\circ\\text{C}$) and aluminum rod $BC$ ($L_2=0.4\\text{ m}, A_2=1200\\text{ mm}^2, E_2=70\\text{ GPa}, \\alpha_2=23\\times 10^{-6}/^\\circ\\text{C}$) fit snugly between rigid walls. Temperature rises by $\\Delta T = +40^\\circ\\text{C}$. Find stress in each bar.',
      stepsFa: [
        'تعادل: چون بار خارجی میانی نداریم، نیروی فشاری در هر دو بازه برابر است: $F_1 = F_2 = P$ (فشار).',
        'انبساط حرارتی آزاد کل: $\\delta_T = (12\\times 10^{-6})(40)(600) + (23\\times 10^{-6})(40)(400) = 0.288 + 0.368 = 0.656\\text{ mm}$.',
        'سازگاری دیوارهای صلب ($\\delta_{\\text{total}} = 0$): $P\\left(\\dfrac{600}{800\\times 200{,}000} + \\dfrac{400}{1200\\times 70{,}000}\\right) = 0.656$.',
        'محاسبه ضریب انعطاف‌پذیری: $P(3.75\\times 10^{-6} + 4.762\\times 10^{-6}) = 0.656 \\Rightarrow P = \\dfrac{0.656}{8.512\\times 10^{-6}} = 77{,}068\\text{ N} = 77.07\\text{ kN}$.',
        'تنش‌های فشاری: $\\sigma_{\\text{st}} = -\\dfrac{77{,}068}{800} = -96.3\\text{ MPa}$ و $\\sigma_{\\text{al}} = -\\dfrac{77{,}068}{1200} = -64.2\\text{ MPa}$.',
      ],
      stepsEn: [
        'Equilibrium with no intermediate load: compressive force $P$ is identical in both segments.',
        'Free thermal expansion: $\\delta_T = (12\\times 10^{-6})(40)(600) + (23\\times 10^{-6})(40)(400) = 0.656\\text{ mm}$.',
        'Compatibility ($\\delta_T - \\delta_P = 0$): $P\\left(\\dfrac{600}{800(200{,}000)} + \\dfrac{400}{1200(70{,}000)}\\right) = 0.656$.',
        'Solve force: $P(8.512\\times 10^{-6}) = 0.656 \\Rightarrow P = 77{,}068\\text{ N}$.',
        'Compressive stresses: $\\sigma_{\\text{st}} = -96.3\\text{ MPa}$, $\\sigma_{\\text{al}} = -64.2\\text{ MPa}$.',
      ],
      resultFa: 'فشار کل $77.07\\text{ kN}$ بوده و $\\sigma_{\\text{st}} = -96.3\\text{ MPa}$، $\\sigma_{\\text{al}} = -64.2\\text{ MPa}$.',
      resultEn: 'Compressive force $P = 77.07\\text{ kN}$; $\\sigma_{\\text{st}} = -96.3\\text{ MPa}$, $\\sigma_{\\text{al}} = -64.2\\text{ MPa}$.',
    },
  },

  ch06: {
    parameters: [
      {
        symbol: 'T',
        nameFa: 'گشتاور پیچشی داخلی',
        nameEn: 'Internal Torque',
        unit: 'N·m , kN·m',
        roleFa: 'کوپل پیچشی حول محور طولی شفت است که با زدن برش و نوشتن تعادل پیچشی به دست می‌آید و با قانون دست راست جهت مثبت آن مشخص می‌شود.',
        roleEn: 'Internal twisting moment about the longitudinal shaft axis found from section equilibrium using the right-hand rule.',
      },
      {
        symbol: '\\rho \\; , \\; c',
        nameFa: 'فاصله شعاعی و شعاع بیرونی',
        nameEn: 'Radial Position & Outer Radius',
        unit: 'mm , m',
        roleFa: '$\\rho$ فاصله نقطه دلخواه از مرکز شفت ($0 \\le \\rho \\le c$) و $c = d_o/2$ شعاع سطح بیرونی است که بیشینه تنش برشی ($\\tau_{\\max}$) در آن رخ می‌دهد.',
        roleEn: '$\\rho$ is distance from the shaft centerline ($0\\le\\rho\\le c$); $c = d_o/2$ is the outer surface where maximum shear stress occurs.',
      },
      {
        symbol: 'J',
        nameFa: 'ممان اینرسی قطبی مقطع',
        nameEn: 'Polar Moment of Inertia',
        unit: 'mm⁴ , m⁴',
        roleFa: 'معیار مقاومت هندسی مقطع دایره‌ای در برابر پیچش است: برای دایره توپر $J = \\frac{\\pi c^4}{2} = \\frac{\\pi d^4}{32}$ و برای لوله توخالی $J = \\frac{\\pi(c_o^4 - c_i^4)}{2}$.',
        roleEn: 'Geometric torsional stiffness of a circular cross-section: $\\pi c^4/2$ (solid) or $\\pi(c_o^4 - c_i^4)/2$ (hollow tube).',
      },
      {
        symbol: '\\tau_{\\max}',
        nameFa: 'بیشینه تنش برشی پیچشی',
        nameEn: 'Maximum Torsional Shear Stress',
        unit: 'MPa',
        roleFa: 'تنش برشی روی سطح بیرونی شفت ($\\tau_{\\max} = T c/J$). از مرکز (صفر) به صورت خطی تا لبه بیرونی افزایش می‌یابد.',
        roleEn: 'Peak shear stress at outer radius $\\rho = c$, varying linearly from zero at the shaft centerline.',
      },
      {
        symbol: '\\varphi',
        nameFa: 'زاویه پیچش',
        nameEn: 'Angle of Twist',
        unit: 'rad (رادیان)',
        roleFa: 'زاویه چرخش نسبی یک مقطع شفت نسبت به مقطع دیگر ($\\varphi = TL/(GJ)$). خروجی فرمول همیشه بر حسب **رادیان** است (برای درجه در $180/\\pi$ ضرب کنید).',
        roleEn: 'Relative rotation between shaft ends in **radians** ($\\varphi = TL/GJ$). Multiply by $180/\\pi$ to convert to degrees.',
      },
      {
        symbol: 'P \\; , \\; \\omega',
        nameFa: 'توان انتقالی و سرعت زاویه‌ای',
        nameEn: 'Transmitted Power & Angular Speed',
        unit: 'W (یا kW) , rad/s',
        roleFa: 'در شفت‌های دوار، توان برابر $P = T\\omega$ است که $\\omega = \\frac{2\\pi\\cdot\\text{rpm}}{60}$ می‌باشد. با افزایش سرعت چرخش برای توان ثابت، گشتاور و تنش شفت کاهش می‌یابد!',
        roleEn: 'Power $P = T\\omega$ with $\\omega = 2\\pi(\\text{rpm})/60$. Higher rpm reduces torque $T$ for the same power.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا فرمول پیچش فقط برای مقاطع دایره‌ای دقیق است؟',
        titleEn: '1. Why Torsion Theory Applies Exclusively to Circular Shafts',
        bodyFa:
          'وقتی یک میله دایره‌ای می‌پیچد، به دلیل تقارن کامل محوری، هر مقطع دایره‌ای مانند یک دیسک صلب در صفحه خود می‌چرخد و کاملاً صاف باقی می‌ماند؛ بنابراین کرنش برشی دقیقاً متناسب با فاصله از مرکز ($\\gamma = \\rho\\,d\\varphi/dx$) و تنش برشی خطی ($\\tau = T\\rho/J$) است.\nاما در شفت مربعی یا مستطیلی، گوشه‌های بیرون‌زده هنگام پیچش از صفحه خود بیرون می‌زنند (اعوجاج یا Warping) و بیشینه تنش در وسط ضلع‌ها رخ می‌دهد نه در گوشه‌ها! پس هرگز $\\tau = T\\rho/J$ را برای مقطع مستطیلی ننویسید.',
        bodyEn:
          'Circular axisymmetry guarantees that cross-sections rotate rigidly in-plane without warping, making shear strain linear ($\\gamma = \\rho\\,d\\varphi/dx$) and giving $\\tau = T\\rho/J$.\nNon-circular bars (squares, rectangles, I-beams) warp out-of-plane when twisted; peak shear occurs at the midpoint of the long flat edge, not at the corners!',
        formula: '\\tau = \\dfrac{T\\,\\rho}{J} \\quad , \\quad \\varphi = \\dfrac{T\\,L}{G\\,J} \\quad (\\text{Circular only!})',
        intuitionFa: 'هسته مرکزی شفت تقریباً هیچ گشتاوری تحمل نمی‌کند ($\\rho \\approx 0 \\Rightarrow \\tau \\approx 0$). به همین دلیل شفت‌های گاردان خودرو و توربین‌ها را توخالی (لوله‌ای) می‌سازند تا با وزن کمتر، پیچش را بهتر تحمل کنند!',
        intuitionEn: 'Material near the center carries almost zero shear stress, which is why drive shafts are built as hollow tubes to maximize strength-to-weight.',
      },
      {
        titleFa: '۲. انتقال توان و قطار چرخ‌دنده‌ها (Gear Trains)',
        titleEn: '2. Power Transmission & Gear Train Kinematics',
        bodyFa:
          'موتورها بر اساس توان ($P$ بر حسب وات یا اسب بخار) و دور موتور ($\\text{rpm}$) مشخص می‌شوند. همیشه ابتدا سرعت زاویه‌ای را به رادیان بر ثانیه ببرید ($\\omega = 2\\pi f = 2\\pi\\cdot\\text{rpm}/60$) تا گشتاور داخلی شفت ($T = P/\\omega$) به دست آید.\nدر جفت چرخ‌دنده درگیر به شعاع‌های $r_1$ و $r_2$، نیروی مماسی روی دندانه مشترک برابر است پس گشتاور به نسبت شعاع‌ها تبدیل می‌شود ($T_2/T_1 = r_2/r_1$) و قوس چرخش دنده‌ها مساوی است ($r_1\\varphi_1 = r_2\\varphi_2$).',
        bodyEn:
          'Motors specify power $P$ and speed in rpm. Convert speed via $\\omega = 2\\pi(\\text{rpm})/60$ to get torque $T = P/\\omega$.\nAt meshing gears of radii $r_1$ and $r_2$, equal tangential tooth force scales torque ($T_2/T_1 = r_2/r_1$), while equal pitch-circle arc travel scales rotation ($r_1\\varphi_1 = r_2\\varphi_2$).',
        formula: 'T = \\dfrac{P}{\\omega} = \\dfrac{60\\,P}{2\\pi\\cdot\\text{rpm}} \\quad , \\quad \\dfrac{T_2}{T_1} = \\dfrac{r_2}{r_1} = \\dfrac{\\varphi_1}{\\varphi_2}',
        intuitionFa: 'دنده سنگین دوچرخه (چرخ‌دنده عقب بزرگ‌تر): سرعت چرخش چرخ کمتر می‌شود ولی گشتاور خروجی به همان نسبت چند برابر می‌گردد تا سربالایی را راحت بروید.',
        intuitionEn: 'Shifting to a larger rear bicycle cog lowers rotational speed while multiplying output torque by the radius ratio $r_2/r_1$.',
      },
      {
        titleFa: '۳. پیچش نامعین استاتیکی (دو سر گیردار یا هم‌محور)',
        titleEn: '3. Statically Indeterminate & Coaxial Torsion',
        bodyFa:
          'دقیقاً همانند فصل ۵ برای کشش محوری، در شفت دو‌سرگیردار که گشتاور میانی به آن وارد می‌شود: ۱) تعادل گشتاورها ($T_A + T_B = T_0$)، ۲) سازگاری زاویه پیچش ($\\varphi_1 + \\varphi_2 = 0$)، و ۳) قانون پیچش ($\\varphi_i = T_i L_i/(G_i J_i)$) را ترکیب می‌کنیم. در شفت کامپوزیت هم‌محور (مغزی در غلاف) نیز زاویه پیچش هر دو مساوی است ($\\varphi_{\\text{core}} = \\varphi_{\\text{sleeve}}$).',
        bodyEn:
          'Indeterminate shafts mirror Chapter 5’s 3-pillar recipe: combine torque equilibrium ($T_A + T_B = T_0$) with twist compatibility ($\\varphi_{A/B} = 0$ for fixed walls, or $\\varphi_{\\text{core}} = \\varphi_{\\text{sleeve}}$ for coaxial composites) and $\\varphi_i = T_i L_i/(G_i J_i)$.',
        formula: '\\sum_{i} \\dfrac{T_i\\,L_i}{G_i\\,J_i} = 0 \\quad (\\text{Fixed-Fixed}) \\qquad \\text{یا} \\qquad \\left(\\dfrac{TL}{GJ}\\right)_1 = \\left(\\dfrac{TL}{GJ}\\right)_2',
        intuitionFa: 'سمت کوتاه‌تر یا ضخیم‌تر شفت دو‌سرگیردار سختی پیچشی ($GJ/L$) بیشتری دارد، پس سهم بزرگ‌تری از گشتاور واکنش دیوار را جذب می‌کند.',
        intuitionEn: 'Whichever segment is shorter or thicker has higher torsional stiffness $GJ/L$ and carries a larger share of the applied torque.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: طراحی شفت توخالی انتقال توان با محدودیت تنش و زاویه پیچش',
      titleEn: 'Worked Example: Hollow Shaft Stress & Angle of Twist',
      givenFa:
        'یک شفت لوله‌ای فولادی ($G = 75\\text{ GPa}$) به طول $L = 1.5\\text{ m}$، قطر بیرونی $d_o = 60\\text{ mm}$ و قطر داخلی $d_i = 40\\text{ mm}$، توان $P = 90\\text{ kW}$ را در سرعت $300\\text{ rpm}$ منتقل می‌کند. بیشینه تنش برشی و زاویه پیچش (بر حسب درجه) را بیابید.',
      givenEn:
        'A hollow steel shaft ($G = 75\\text{ GPa}$, $L = 1.5\\text{ m}$, $d_o = 60\\text{ mm}$, $d_i = 40\\text{ mm}$) transmits $P = 90\\text{ kW}$ at $300\\text{ rpm}$. Find $\\tau_{\\max}$ and angle of twist in degrees.',
      stepsFa: [
        'سرعت زاویه‌ای و گشتاور: $\\omega = \\dfrac{2\\pi(300)}{60} = 10\\pi = 31.416\\text{ rad/s} \\Rightarrow T = \\dfrac{90{,}000}{31.416} = 2864.8\\text{ N}\\cdot\\text{m}$.',
        'ممان اینرسی قطبی ($c_o=30\\text{ mm}, c_i=20\\text{ mm}$): $J = \\dfrac{\\pi}{2}(30^4 - 20^4) = \\dfrac{\\pi}{2}(810{,}000 - 160{,}000) = 1.0210\\times 10^6\\text{ mm}^4$.',
        'تنش برشی بیشینه ($T = 2.8648\\times 10^6\\text{ N}\\cdot\\text{mm}$): $\\tau_{\\max} = \\dfrac{T\\,c_o}{J} = \\dfrac{(2.8648\\times 10^6)(30)}{1.0210\\times 10^6} = 84.18\\text{ MPa}$.',
        'زاویه پیچش ($G = 75{,}000\\text{ N/mm}^2, L = 1500\\text{ mm}$): $\\varphi = \\dfrac{(2.8648\\times 10^6)(1500)}{75{,}000(1.0210\\times 10^6)} = 0.05612\\text{ rad} = 3.22^\\circ$.',
      ],
      stepsEn: [
        'Speed & torque: $\\omega = \\frac{2\\pi(300)}{60} = 31.416\\text{ rad/s} \\Rightarrow T = \\frac{90{,}000}{31.416} = 2864.8\\text{ N}\\cdot\\text{m}$.',
        'Polar moment: $J = \\frac{\\pi}{2}(30^4 - 20^4) = 1.0210\\times 10^6\\text{ mm}^4$.',
        'Peak shear: $\\tau_{\\max} = \\frac{T\\,c_o}{J} = \\frac{2.8648\\times 10^6(30)}{1.0210\\times 10^6} = 84.18\\text{ MPa}$.',
        'Twist angle: $\\varphi = \\frac{(2.8648\\times 10^6)(1500)}{75{,}000(1.0210\\times 10^6)} = 0.05612\\text{ rad} = 3.22^\\circ$.',
      ],
      resultFa: '$\\tau_{\\max} = 84.18\\text{ MPa}$ و زاویه پیچش $\\varphi = 3.22^\\circ$.',
      resultEn: '$\\tau_{\\max} = 84.18\\text{ MPa}$ and angle of twist $\\varphi = 3.22^\\circ$.',
    },
  },

  ch07: {
    parameters: [
      {
        symbol: 'V(x)',
        nameFa: 'نیروی برشی داخلی در تیر',
        nameEn: 'Internal Shear Force',
        unit: 'N , kN',
        roleFa: 'نیروی داخلی عمود بر محور تیر در فاصله $x$ از تکیه‌گاه چپ است. در قرارداد استاندارد، روی وجه سمت چپ مقطع برش‌خورده رو به پایین مثبت است (تمایل به چرخش ساعت‌گرد المان).',
        roleEn: 'Internal transverse force perpendicular to the beam axis; positive when tending to rotate a differential beam slice clockwise.',
      },
      {
        symbol: 'M(x)',
        nameFa: 'لنگر خمشی داخلی',
        nameEn: 'Internal Bending Moment',
        unit: 'N·m , kN·m',
        roleFa: 'لنگری است که تیر را خم می‌کند. لنگر مثبت ($+M$) تیر را مانند لبخند به سمت بالا مقعر می‌کند (فشار در بالا، کشش در پایین) و اکسترمم آن معمولاً جایی است که $V = 0$ شود.',
        roleEn: 'Internal moment bending the beam; positive $+M$ bends the beam concave-up ("smiling"—compression on top, tension on bottom).',
      },
      {
        symbol: 'w(x)',
        nameFa: 'شدت بار گسترده',
        nameEn: 'Distributed Load Intensity',
        unit: 'N/m , kN/m',
        roleFa: 'مقدار نیرو در واحد طول تیر (مثلاً بار یکنواخت برف یا وزن سقف، یا بار مثلثی فشار آب). مساحت زیر نمودار بار برابر تغییر نیروی برشی ($\\Delta V$) است.',
        roleEn: 'Load per unit beam length ($\\text{kN/m}$). Area under $w(x)$ equals the change in shear $\\Delta V$.',
      },
      {
        symbol: '\\Delta V \\; , \\; \\Delta M',
        nameFa: 'تغییر یا جهش برش و لنگر',
        nameEn: 'Changes & Jumps in V and M',
        unit: 'kN , kN·m',
        roleFa: 'تغییر پیوسته با مساحت زیر نمودار قبلی محاسبه می‌شود، اما نیروهای متمرکز باعث جهش ناگهانی در $V$ و کوپل‌های متمرکز باعث جهش ناگهانی در $M$ می‌شوند.',
        roleEn: 'Continuous changes equal integrated diagram areas; point loads cause jumps in $V$, while point couples cause jumps in $M$.',
      },
      {
        symbol: 'x_0',
        nameFa: 'نقطه عبور برش از صفر',
        nameEn: 'Zero-Shear Crossing Point',
        unit: 'm',
        roleFa: 'مختصاتی که در آن $V(x_0) = 0$ است. چون $dM/dx = V$، این نقطه دقیقاً محل قله بیشینه (یا کمینه) لنگر خمشی در طراحی تیر است.',
        roleEn: 'Location where $V(x_0) = 0$, marking a horizontal tangent ($dM/dx=0$) and local peak in bending moment $M$.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. قرارداد علامت استاندارد ("تیر خندان") و روابط دیفرانسیلی',
        titleEn: '1. Beam Sign Convention & Differential Equilibrium',
        bodyFa:
          'در تحلیل یک المان کوچک به طول $dx$ از تیر تحت بار گسترده رو به پایین $w(x)$، نوشتن تعادل عمودی $\\sum F_y = 0$ و تعادل لنگر $\\sum M = 0$ دو رابطه طلایی را می‌سازد:\n۱) شیب نمودار برش در هر نقطه برابر منفی شدت بار گسترده است ($dV/dx = -w$).\n۲) شیب نمودار لنگر در هر نقطه دقیقاً برابر مقدار نیروی برشی است ($dM/dx = V$).',
        bodyEn:
          'Equilibrium of a slice $dx$ under downward distributed load $w(x)$ yields two exact differential rules:\n(1) Slope of the shear diagram equals $-w(x)$ ($dV/dx = -w$).\n(2) Slope of the bending moment diagram equals the shear value itself ($dM/dx = V$).',
        formula: '\\dfrac{dV}{dx} = -w(x) \\quad , \\quad \\dfrac{dM}{dx} = V(x)',
        intuitionFa: 'هر جا برش مثبت است ($V > 0$)، نمودار لنگر $M$ سربالایی دارد؛ هر جا برش منفی است، $M$ سرپایینی دارد؛ و هر جا $V$ از صفر عبور کند، $M$ به قله ماکزیمم یا دره مینیمم می‌رسد!',
        intuitionEn: 'Wherever $V > 0$, $M$ climbs upward; wherever $V < 0$, $M$ slopes down; wherever $V = 0$, $M$ hits an extremum peak!',
      },
      {
        titleFa: '۲. شش قانون گرافیکی رسم سریع نمودارهای V و M',
        titleEn: '2. The Six Graphical Rules for Fast V–M Plotting',
        bodyFa:
          'برای رسم سریع و بی‌خطای نمودار از چپ به راست: ۱) نیروی متمرکز رو به بالا جهش $+F$ و رو به پایین جهش $-F$ در $V$ می‌دهد. ۲) تغییر $V$ بین دو نقطه برابر مساحت زیر نمودار بار است ($\\Delta V = -\\int w\\,dx$). ۳) درجه منحنی $V$ یک درجه از بار $w$ بالاتر و درجه $M$ یک درجه از $V$ بالاتر است (بار ثابت ← برش خطی ← لنگر سهمی).\n۴) تغییر $M$ بین دو نقطه برابر مساحت زیر نمودار $V$ است ($\\Delta M = \\int V\\,dx$). ۵) کوپل متمرکز **ساعت‌گرد** روی تیر هنگام حرکت چپ به راست، جهش **مثبت (به سمت بالا)** در $M$ ایجاد می‌کند. ۶) در انتهای آزاد یا مفصلی بدون کوپل، نمودار باید دقیقاً به صفر بسته شود.',
        bodyEn:
          'Sweeping left-to-right: (1) Point forces jump $V$ vertically; (2) $\\Delta V$ equals area under the load; (3) Polynomial order rises by 1 from $w \\to V \\to M$; (4) $\\Delta M$ equals area under $V$; (5) Clockwise external couples jump $M$ UPWARD; (6) Diagrams must close to zero at free/pinned ends unless a couple is applied.',
        formula: '\\Delta V = -\\int_{x_1}^{x_2} w(x)\\,dx \\quad , \\quad \\Delta M = \\int_{x_1}^{x_2} V(x)\\,dx',
        intuitionFa: 'بسته‌شدن نمودار در انتهای تیر به عدد صفر یک خودکنترلی عالی است؛ اگر به صفر نرسید یعنی در عکس‌العمل‌ها یا مساحت‌ها خطایی رخ داده است!',
        intuitionEn: 'Closing back to zero at the right end of the beam acts as a built-in error check on your reactions and areas.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: رسم نمودار V و M تیر دوسرمفصل با بار گسترده و سرآویز',
      titleEn: 'Worked Example: Simply Supported Beam with Overhang',
      givenFa:
        'تیر $ABC$ در $A$ ($x=0$) مفصل، در $B$ ($x=4\\text{ m}$) غلتک دارد و تا $C$ ($x=6\\text{ m}$) ادامه می‌یابد. یک بار گسترده یکنواخت $w = 10\\text{ kN/m}$ روی دهانه $AB$ و یک بار متمرکز $P = 20\\text{ kN}$ رو به پایین در نوک $C$ وارد می‌شود. بیشینه برش و بیشینه لنگر مثبت/منفی را بیابید.',
      givenEn:
        'Beam $ABC$ is pinned at $A$ ($x=0$), roller-supported at $B$ ($x=4\\text{ m}$), and overhangs to $C$ ($x=6\\text{ m}$). A UDL $w = 10\\text{ kN/m}$ covers $AB$, and a $20\\text{ kN}$ downward point load acts at tip $C$. Find peak $V$ and peak positive/negative $M$.',
      stepsFa: [
        'عکس‌العمل‌ها: $\\sum M_A = 0 \\Rightarrow 4 B_y - (40)(2) - 20(6) = 0 \\Rightarrow B_y = 50\\text{ kN}\\uparrow$ و $A_y = 40 + 20 - 50 = 10\\text{ kN}\\uparrow$.',
        'نمودار $V$: در $x=0^+$ برابر $+10\\text{ kN}$، تا $x=4^-$ خطی افت کرده به $10 - 10(4) = -30\\text{ kN}$ می‌رسد. نقطه $V=0$: $x_0 = 10/10 = 1.0\\text{ m}$. در $B$ جهش $+50$ به $+20\\text{ kN}$ تا $C$ می‌رسد.',
        'نمودار $M$: در $x_0=1.0\\text{ m}$ مساحت مثلث مثبت: $M_{\\max,+} = \\frac{1}{2}(1)(10) = +5\\text{ kN}\\cdot\\text{m}$. تا $B$ مساحت ذوزنقه/مثلث منفی: $M_B = +5 - \\frac{1}{2}(3)(30) = -40\\text{ kN}\\cdot\\text{m}$. تا $C$: $-40 + 20(2) = 0$ (بسته شد!).',
      ],
      stepsEn: [
        'Reactions: $\\sum M_A = 0 \\Rightarrow 4B_y = 40(2) + 20(6) \\Rightarrow B_y = 50\\text{ kN}$, $A_y = 10\\text{ kN}$.',
        'Shear $V(x)$: Starts at $+10\\text{ kN}$, drops linearly at $-10\\text{ kN/m}$ to $-30\\text{ kN}$ at $B^-$ (crossing zero at $x_0 = 1.0\\text{ m}$). Jumps $+50$ at $B$ to constant $+20\\text{ kN}$ on $BC$.',
        'Moment $M(x)$: Peak positive $M(1) = \\frac{1}{2}(1)(10) = +5\\text{ kN}\\cdot\\text{m}$; at $B$, $M(4) = 5 - \\frac{1}{2}(3)(30) = -40\\text{ kN}\\cdot\\text{m}$; on $BC$, $+20(2)$ closes $M(6) = 0$.',
      ],
      resultFa: '$|V|_{\\max} = 30\\text{ kN}$، $M_{\\max,+} = +5\\text{ kN}\\cdot\\text{m}$ در $x=1\\text{ m}$ و $M_B = -40\\text{ kN}\\cdot\\text{m}$.',
      resultEn: '$|V|_{\\max} = 30\\text{ kN}$, $M_{\\max,+} = +5\\text{ kN}\\cdot\\text{m}$, $M_{\\max,-} = -40\\text{ kN}\\cdot\\text{m}$ at $B$.',
    },
  },

  ch08: {
    parameters: [
      {
        symbol: 'M',
        nameFa: 'لنگر خمشی در مقطع',
        nameEn: 'Bending Moment',
        unit: 'N·m , kN·m',
        roleFa: 'لنگر خمشی داخلی خوانده‌شده از نمودار لنگر است که با ایجاد انحنا، یک سمت مقطع را تحت فشار و سمت دیگر را تحت کشش قرار می‌دهد.',
        roleEn: 'Internal bending moment about the neutral axis inducing flexural compression on one side and tension on the other.',
      },
      {
        symbol: 'y \\; , \\; c',
        nameFa: 'فاصله از تار خنثی و دورترین فیبر',
        nameEn: 'Distance from Neutral Axis & Extreme Fiber',
        unit: 'mm , m',
        roleFa: '$y$ فاصله عمودی هر نقطه از محور خنثی (Neutral Axis) است که روی آن تنش صفر است. $c$ بیشترین $|y|$ به لبه بالا ($c_{\\text{top}}$) یا پایین ($c_{\\text{bot}}$) است.',
        roleEn: 'Signed distance $y$ measured perpendicular from the Neutral Axis (where $\\sigma = 0$); $c$ is the extreme distance to the top or bottom fiber.',
      },
      {
        symbol: 'I',
        nameFa: 'ممان اینرسی سطح مقطع',
        nameEn: 'Area Moment of Inertia',
        unit: 'mm⁴ , m⁴',
        roleFa: 'مقاومت هندسی مقطع در برابر خمش است. برای مستطیل $I = bh^3/12$ است؛ یعنی ارتفاع عمود بر محور خمش به توان ۳ می‌رسد (تیر ایستاده بسیار سخت‌تر از تیر خوابیده است).',
        roleEn: 'Flexural geometric stiffness about the centroidal axis ($bh^3/12$ for a rectangle, cubing the depth perpendicular to bending).',
      },
      {
        symbol: '\\bar{y}',
        nameFa: 'مختصات مرکز سطح (تار خنثی)',
        nameEn: 'Centroidal Neutral Axis Location',
        unit: 'mm',
        roleFa: 'فاصله تار خنثی از لبه مرجع پایین (یا بالا) که در مقاطع نامتقارن مثل T یا U باید ابتدا با $\\bar{y} = \\sum(\\tilde{y}_i A_i)/\\sum A_i$ پیدا شود.',
        roleEn: 'Location of the Neutral Axis from a reference datum, computed first for asymmetric sections (T, U, channel).',
      },
      {
        symbol: 'n = E_2 / E_1',
        nameFa: 'نسبت مدول الاستیسیته (تیر مرکب)',
        nameEn: 'Modular Ratio',
        unit: 'بی‌بعد',
        roleFa: 'در تیر دو‌ماده‌ای، عرض ماده ۲ را در $n$ ضرب می‌کنیم تا به ماده مرجع ۱ تبدیل شود و هنگام گزارش تنش واقعی ماده ۲، عدد خروجی را دوباره در $n$ ضرب می‌کنیم.',
        roleEn: 'Scales width of material 2 into an equivalent single-material section; true stress in material 2 is $n$ times the transformed stress.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. فرضیه برنولی و چرا تار خنثی از مرکز سطح می‌گذرد؟',
        titleEn: '1. Plane Sections Remain Plane & Why N.A. Passes Through Centroid',
        bodyFa:
          'در خمش خالص، آزمایش نشان می‌دهد مقاطع صاف تیر پس از خم‌شدن همچنان مسطح می‌مانند و فقط نسبت به هم می‌چرخند. بنابراین کرنش خطی است ($\\varepsilon_x = -y/\\rho$) و در ماده الاستیک خطی، تنش نیز خطی است ($\\sigma_x = -My/I$).\nچون نیروی محوری خالص روی مقطع صفر است ($\\int \\sigma\\,dA = 0 \\Rightarrow \\int y\\,dA = 0$)، محور خنثی (محل $\\sigma=0$) **حتماً از مرکز سطح مقطع** عبور می‌کند!',
        bodyEn:
          'Because plane cross-sections remain plane during pure bending, longitudinal strain and elastic stress vary linearly from zero at the Neutral Axis: $\\sigma_x = -My/I$.\nZero net axial force ($\\int \\sigma\\,dA = 0$) requires $\\int y\\,dA = 0$, proving the Neutral Axis must pass through the cross-section centroid in homogeneous beams.',
        formula: '\\sigma_x = -\\dfrac{M\\,y}{I} \\qquad , \\qquad \\sigma_{\\max} = \\dfrac{M\\,c}{I} = \\dfrac{M}{S}',
        intuitionFa: 'برای همین است که تیرآهن‌ها شکل I دارند: بیشترین تنش در دورترین لبه‌هاست و در وسط (نزدیک تار خنثی) تنش ناچیز است؛ پس ماده را در بال‌های بالا و پایین جمع می‌کنند!',
        intuitionEn: 'That is why steel beams are I-shaped: concentrating flange material far from the Neutral Axis maximizes $I$ and minimizes stress for a given weight.',
      },
      {
        titleFa: '۲. مقاطع نامتقارن و قضیه محورهای موازی',
        titleEn: '2. Asymmetric Sections & Parallel-Axis Theorem',
        bodyFa:
          'در یک مقطع T-شکل، مرکز سطح به سمت بال پهن‌تر متمایل است؛ پس فاصله تا لبه بالایی ($c_{\\text{top}}$) با فاصله تا لبه پایینی ($c_{\\text{bot}}$) برابر نیست. نتیجه مهم آن است که بیشینه تنش کششی و بیشینه تنش فشاری برابر نیستند و هر دو را باید محاسبه کرد (مخصوصاً برای چدن یا بتن که در کشش ضعیف‌اند!).\nبرای محاسبه ممان اینرسی کل حول تار خنثی، از قضیه محورهای موازی استفاده کنید: هر مستطیل علاوه بر ممان اینرسی ذاتی خودش ($\\bar{I}_i = b_i h_i^3/12$)، سهم انتقال $A_i d_i^2$ دارد.',
        bodyEn:
          'In asymmetric profiles (T, L, channel), $c_{\\text{top}} \\ne c_{\\text{bot}}$, producing unequal peak tensile and compressive stresses—crucial for materials like cast iron or concrete whose tensile and compressive strengths differ.\nAlways sum both local inertia and parallel-axis transfer terms about the common centroidal Neutral Axis.',
        formula: '\\bar{y} = \\dfrac{\\sum \\tilde{y}_i\\,A_i}{\\sum A_i} \\qquad , \\qquad I = \\sum \\left(\\dfrac{b_i\\,h_i^3}{12} + A_i\\,d_i^2\\right)',
        intuitionFa: 'هر چه یک قطعه از محور خنثی دورتر باشد، جمله $A d^2$ با مربع فاصله رشد کرده و مقاومت خمشی را منفجر می‌کند.',
        intuitionEn: 'Moving flange area twice as far from the Neutral Axis increases its $A d^2$ bending contribution fourfold.',
      },
      {
        titleFa: '۳. تیرهای مرکب (Transformed Section) و بارگذاری خارج‌ازمرکز',
        titleEn: '3. Composite Beams & Eccentric Axial-Bending',
        bodyFa:
          'اگر تیری از چوب و فولاد ساخته شده باشد، در مرز چسب‌خورده کرنش هر دو یکسان است ولی چون مدول یانگ فولاد حدود ۱۵–۲۰ برابر چوب است، فولاد تنش $n = E_{\\text{st}}/E_{\\text{w}}$ برابر بیشتر می‌گیرد! روش مقطع معادل عرض فولاد را به صورت افقی (موازی محور خمش، نه ارتفاعش!) در $n$ ضرب می‌کند تا یک مقطع چوبی همگن معادل بسازد.\nاگر علاوه بر خمش، نیروی محوری $N$ هم وجود داشته باشد (مثل ستون یا گیره C-شکل خارج از مرکز)، تنش‌ها جمع جبری می‌شوند و تار خنثی جابجا می‌گردد.',
        bodyEn:
          'In a composite wood-steel beam, bonded strains match at the interface, so the stiffer material carries $n = E_2/E_1$ times more stress. Scaling material 2’s width parallel to the bending axis by $n$ transforms it into a single equivalent material.\nWhen eccentric axial load $N$ also acts, superpose $\\sigma = N/A - My/I$.',
        formula: '\\sigma_1 = -\\dfrac{M\\,y}{I_{\\text{tr}}} \\; , \\; \\sigma_2 = n\\left(-\\dfrac{M\\,y}{I_{\\text{tr}}}\\right) \\qquad , \\qquad \\sigma = \\dfrac{N}{A} - \\dfrac{M\\,y}{I}',
        intuitionFa: 'تغییر عرض موازی با تار خنثی ارتفاع $y$ را عوض نمی‌کند؛ بنابراین فرضیه مسطح ماندن مقاطع و مکان کرنش کاملاً دست‌نخورده باقی می‌ماند.',
        intuitionEn: 'Scaling width parallel to the N.A. preserves vertical fiber distances $y$, keeping strain compatibility untouched.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: تنش کششی و فشاری در تیر T-شکل نامتقارن',
      titleEn: 'Worked Example: Peak Tensile & Compressive Stress in a T-Beam',
      givenFa:
        'تیر T-شکل دارای بال بالایی $120\\times 20\\text{ mm}$ و جان عمودی $20\\times 100\\text{ mm}$ (ارتفاع کل $120\\text{ mm}$) تحت لنگر مثبت لبخند $M = +15\\text{ kN}\\cdot\\text{m}$ قرار دارد. موقعیت تار خنثی، ممان اینرسی و تنش در دورترین فیبر بالا و پایین را بیابید.',
      givenEn:
        'A T-beam has a top flange $120\\times 20\\text{ mm}$ and vertical web $20\\times 100\\text{ mm}$ (total depth $120\\text{ mm}$) under positive moment $M = +15\\text{ kN}\\cdot\\text{m}$. Find $\\bar{y}$, $I$, and peak stresses.',
      stepsFa: [
        'مرکز سطح از لبه پایین: جان ($A_1=2000, \\tilde{y}_1=50$) و بال ($A_2=2400, \\tilde{y}_2=110$) $\\Rightarrow \\bar{y} = \\dfrac{2000(50) + 2400(110)}{4400} = 82.73\\text{ mm}$.',
        'فواصل تا تار خنثی: $c_{\\text{top}} = 120 - 82.73 = 37.27\\text{ mm}$ و $c_{\\text{bot}} = 82.73\\text{ mm}$.',
        'ممان اینرسی: $I = \\left(\\frac{20(100)^3}{12} + 2000(32.73)^2\\right) + \\left(\\frac{120(20)^3}{12} + 2400(27.27)^2\\right) = 3.809\\times 10^6 + 1.865\\times 10^6 = 5.674\\times 10^6\\text{ mm}^4$.',
        'تنش‌های بیشینه ($M = 15\\times 10^6\\text{ N}\\cdot\\text{mm}$): $\\sigma_{\\text{top}} = -\\dfrac{(15\\times 10^6)(37.27)}{5.674\\times 10^6} = -98.5\\text{ MPa}$ (فشار) و $\\sigma_{\\text{bot}} = +\\dfrac{(15\\times 10^6)(82.73)}{5.674\\times 10^6} = +218.7\\text{ MPa}$ (کشش).',
      ],
      stepsEn: [
        'Centroid from bottom: web ($A_1=2000, \\tilde{y}_1=50$) & flange ($A_2=2400, \\tilde{y}_2=110$) $\\Rightarrow \\bar{y} = \\frac{2000(50)+2400(110)}{4400} = 82.73\\text{ mm}$.',
        'Extreme fiber distances: $c_{\\text{top}} = 37.27\\text{ mm}$, $c_{\\text{bot}} = 82.73\\text{ mm}$.',
        'Inertia: $I = \\left(\\frac{20(100)^3}{12}+2000(32.73)^2\\right)+\\left(\\frac{120(20)^3}{12}+2400(27.27)^2\\right) = 5.674\\times 10^6\\text{ mm}^4$.',
        'Stresses ($M=15\\times 10^6\\text{ N}\\cdot\\text{mm}$): $\\sigma_{\\text{top}} = -98.5\\text{ MPa}$ (comp.), $\\sigma_{\\text{bot}} = +218.7\\text{ MPa}$ (tens.).',
      ],
      resultFa: 'فشار بالا $-98.5\\text{ MPa}$ و کشش پایین $+218.7\\text{ MPa}$.',
      resultEn: 'Top compression $-98.5\\text{ MPa}$; bottom tension $+218.7\\text{ MPa}$.',
    },
  },

  ch09: {
    parameters: [
      {
        symbol: 'V',
        nameFa: 'نیروی برشی مقطع',
        nameEn: 'Transverse Shear Force',
        unit: 'N , kN',
        roleFa: 'نیروی برشی عمودی در مقطع مورد بررسی است که از نمودار برش $V(x)$ به دست می‌آید.',
        roleEn: 'Internal vertical shear force acting on the beam cross-section.',
      },
      {
        symbol: 'Q = \\bar{y}\'\\,A\'',
        nameFa: 'گشتاور اول سطح ناحیه بریده',
        nameEn: 'First Moment of Area',
        unit: 'mm³ , m³',
        roleFa: 'مهم‌ترین پارامتر این فصل! مساحت $A\'$ **فقط قسمت جداشده** بین خط برش افقی و لبه آزاد (بالا یا پایین) است و $\\bar{y}\'$ فاصله مرکز سطح $A\'$ تا **تار خنثی کل مقطع** می‌باشد.',
        roleEn: 'First moment of ONLY the area $A\'$ lying between the cut line and the outer free edge, with $\\bar{y}\'$ measured from the full section Neutral Axis.',
      },
      {
        symbol: 't',
        nameFa: 'ضخامت مقطع در تراز برش',
        nameEn: 'Section Width at Cut Level',
        unit: 'mm , m',
        roleFa: 'پهنای واقعی ماده در محل عبور خط برش افقی است. در تیر I-شکل، وقتی از بال وارد جان می‌شویم $t$ ناگهان خیلی کوچک شده و تنش برشی در جان جهش می‌کند!',
        roleEn: 'Material thickness measured horizontally along the shear cut line (web thickness vs. flange width).',
      },
      {
        symbol: 'q = VQ / I',
        nameFa: 'جریان برشی',
        nameEn: 'Shear Flow',
        unit: 'N/mm , kN/m',
        roleFa: 'نیروی لغزش افقی در واحد طول تیر است و برای تعیین فاصله میخ‌ها، پیچ‌ها یا ضخامت جوش بین اجزای تیرهای مرکب و جعبه‌ای به کار می‌رود.',
        roleEn: 'Horizontal shear force transmitted per unit beam length across a longitudinal joint.',
      },
      {
        symbol: 's \\; , \\; n_{\\text{rows}}',
        nameFa: 'گام (فاصله) پیچ/میخ و تعداد ردیف',
        nameEn: 'Fastener Spacing & Fasteners per Row',
        unit: 'mm , عدد',
        roleFa: '$s$ حداکثر فاصله طولی مجاز بین اتصال‌دهنده‌ها ($s \\le n F_{\\text{allow}}/q$) و $n$ تعداد میخ یا پیچی است که در یک مقطع خط برش مورد نظر را می‌دوزند.',
        roleEn: 'Maximum longitudinal spacing $s$ between fasteners when $n$ fasteners cross the shear interface per row.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا تغییر لنگر خمشی در تیر، برش افقی تولید می‌کند؟',
        titleEn: '1. Why Varying Bending Moment Creates Horizontal Shear',
        bodyFa:
          'اگر یک تیر را از چند تخته چوب روی هم (بدون چسب یا میخ) بسازیم و رویش راه برویم، تخته‌ها روی هم می‌لغزند و خم می‌شوند! وقتی تخته‌ها را با چسب یا میخ به هم می‌بندیم، اتصال‌دهنده‌ها جلوی این لغزش افقی را می‌گیرند.\nاز نظر ریاضی، وقتی نیروی برشی وجود دارد ($V = dM/dx \\ne 0$)، لنگر خمشی در دو سمت یک المان $dx$ نابرابر است؛ بنابراین نیروی فشاری روی بخش بالایی سمت راست بزرگ‌تر از سمت چپ است و برای تعادل افقی، تنش برشی افقی باید ظاهر شود.',
        bodyEn:
          'Stack loose boards and step on them: they slide horizontally past one another! Bonding or nailing them resists this horizontal slip.\nMathematically, $V = dM/dx \\ne 0$ creates unequal bending forces on opposite faces of a slice $dx$, requiring horizontal shear stress $\\tau = VQ/(It)$ for equilibrium.',
        formula: '\\tau = \\dfrac{V\\,Q}{I\\,t} \\qquad , \\qquad Q = \\sum \\bar{y}\'_i\\,A\'_i',
        intuitionFa: 'در مقطع مستطیلی توزیع $\\tau$ سهموی است: در لبه‌های آزاد بالا و پایین صفر است (چون $Q=0$) و درست در تار خنثی به اوج $\\tau_{\\max} = 1.5\\,V/A$ می‌رسد (برعکس خمش!).',
        intuitionEn: 'Shear stress vanishes at free top/bottom fibers ($Q=0$) and peaks at the Neutral Axis ($\\tau_{\\max} = 1.5\\,V/A$ for a rectangle)—exact opposite of bending stress.',
      },
      {
        titleFa: '۲. جریان برشی و طراحی گام میخ، پیچ و جوش',
        titleEn: '2. Shear Flow & Built-Up Beam Fastener Design',
        bodyFa:
          'برای طراحی فاصله میخ‌ها در یک تیر جعبه‌ای یا تیر I مرکب، خط برش را دقیقاً در درز اتصال (مثلاً بین بال بالایی و جان‌ها) می‌کشیم. مساحت جداشده $A\'$ برابر بال بالایی (یا عضو چسبیده) است و جریان برشی $q = VQ/I$ نشان می‌دهد در هر میلی‌متر طول تیر چند نیوتن نیروی لغزشی در این درز وجود دارد.\nاگر یک ردیف اتصال شامل $n$ عدد پیچ/میخ با ظرفیت برشی $F_{\\text{allow}}$ باشد، ظرفیت کل هر ردیف برابر $n\\,F_{\\text{allow}}$ بوده و گام مجاز از تقسیم ظرفیت به جریان برشی به دست می‌آید.',
        bodyEn:
          'To size nails or bolts in a built-up beam, place the shear cut directly along the fastener plane separating the attached board from the rest of the section. Shear flow $q = VQ/I$ gives the horizontal force per unit length trying to shear the fasteners.\nIf $n$ fasteners cross that joint plane at each spacing interval, maximum spacing is $s_{\\max} = (n\\,F_{\\text{allow}})/q$.',
        formula: 'q = \\dfrac{V\\,Q}{I} \\qquad , \\qquad s_{\\max} = \\dfrac{n\\cdot F_{\\text{fastener}}}{q}',
        intuitionFa: 'در تیر جعبه‌ای که تخته بالایی با ۲ میخ (یکی در جان چپ و یکی در جان راست) بسته شده، اگر $Q$ مربوط به کل تخته بالا باشد، $n = 2$ است.',
        intuitionEn: 'In a box beam where two vertical webs hold the top board via one nail on each side, $Q$ of the whole top plank pairs with $n = 2$ nails per row.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: محاسبه گام میخ در تیر جعبه‌ای چوبی',
      titleEn: 'Worked Example: Nail Spacing in a Wooden Box Beam',
      givenFa:
        'تیر جعبه‌ای از دو بال افقی $150\\times 25\\text{ mm}$ (بالا و پایین) و دو جان عمودی $25\\times 150\\text{ mm}$ ساخته شده است (ممان اینرسی کل $I = 1.15\\times 10^8\\text{ mm}^4$). اگر نیروی برشی $V = 8\\text{ kN}$ و ظرفیت برشی هر میخ $F_{\\text{nail}} = 1.2\\text{ kN}$ باشد، حداکثر فاصله طولی $s$ بین ردیف‌های میخ چقدر است؟',
      givenEn:
        'A symmetric wooden box beam has top/bottom flanges $150\\times 25\\text{ mm}$ nailed to two webs ($I = 1.15\\times 10^8\\text{ mm}^4$). Under $V = 8\\text{ kN}$ and nail capacity $F_{\\text{nail}} = 1.2\\text{ kN}$, find maximum nail spacing $s$.',
      stepsFa: [
        'ناحیه جداشده بالای خط میخ (کل بال بالایی): $A\' = 150 \\times 25 = 3750\\text{ mm}^2$.',
        'فاصله مرکز بال تا تار خنثی (وسط جان $150\\text{ mm}$): $\\bar{y}\' = 75 + 12.5 = 87.5\\text{ mm}$.',
        'گشتاور اول سطح: $Q = \\bar{y}\' A\' = 87.5 \\times 3750 = 328{,}125\\text{ mm}^3$.',
        'جریان برشی کل درز: $q = \\dfrac{V Q}{I} = \\dfrac{8000 \\times 328{,}125}{1.15\\times 10^8} = 22.83\\text{ N/mm}$.',
        'چون $n = 2$ میخ (در دو سمت چپ و راست بال) با هم این درز را می‌دوزند: $s_{\\max} = \\dfrac{2 \\times 1200}{22.83} = 105.1\\text{ mm}$.',
      ],
      stepsEn: [
        'Isolated top flange area: $A\' = 150 \\times 25 = 3750\\text{ mm}^2$.',
        'Distance from N.A. to flange centroid: $\\bar{y}\' = 75 + 12.5 = 87.5\\text{ mm}$.',
        'First moment: $Q = 87.5 \\times 3750 = 328{,}125\\text{ mm}^3$.',
        'Shear flow: $q = \\frac{8000(328{,}125)}{1.15\\times 10^8} = 22.83\\text{ N/mm}$.',
        'Two nails resist slip per row ($n=2$): $s_{\\max} = \\frac{2(1200)}{22.83} = 105.1\\text{ mm}$ (use $100\\text{ mm}$).',
      ],
      resultFa: 'بیشینه فاصله مجاز میخ‌ها $s_{\\max} = 105.1\\text{ mm}$ (انتخاب عملی $100\\text{ mm}$).',
      resultEn: 'Maximum nail spacing $s_{\\max} = 105.1\\text{ mm}$ (specify $100\\text{ mm}$).',
    },
  },

  ch10: {
    parameters: [
      {
        symbol: 'v(x)',
        nameFa: 'خیز (جابجایی عمودی) تیر',
        nameEn: 'Transverse Deflection',
        unit: 'mm , m',
        roleFa: 'جابجایی عمودی خط مرکزی تیر در مختصات $x$ (مثبت رو به بالا، منفی رو به پایین). در طراحی ساختمانی معمولاً به $L/360$ محدود می‌شود.',
        roleEn: 'Vertical displacement of the beam centerline (+ upward, − downward), often limited to $L/360$ in building floors.',
      },
      {
        symbol: '\\theta(x) = dv/dx',
        nameFa: 'شیب خط الاستیک',
        nameEn: 'Beam Slope / Rotation',
        unit: 'rad (رادیان)',
        roleFa: 'زاویه چرخش مماس بر تیر تغییرشکل‌یافته بر حسب رادیان است. در نقطه بیشینه خیز، شیب برابر صفر است ($dv/dx = 0$).',
        roleEn: 'Slope angle (in radians) of the deflected elastic curve; equals zero at peak deflection locations.',
      },
      {
        symbol: 'EI',
        nameFa: 'صلبیت خمشی',
        nameEn: 'Flexural Rigidity',
        unit: 'N·m² , N·mm²',
        roleFa: 'حاصل‌ضرب مدول یانگ ماده ($E$) در ممان اینرسی مقطع ($I$). مراقب تبدیل واحدها باشید: $1\\text{ GPa}\\cdot\\text{mm}^4 = 10^{-3}\\text{ N}\\cdot\\text{m}^2$.',
        roleEn: 'Product of Young’s modulus $E$ and moment of inertia $I$. Watch unit consistency: $1\\text{ mm}^4 = 10^{-12}\\text{ m}^4$.',
      },
      {
        symbol: 'C_1 , C_2',
        nameFa: 'ثابت‌های انتگرال‌گیری',
        nameEn: 'Integration Constants',
        unit: 'بسته به معادله',
        roleFa: 'از دو بار انتگرال‌گیری معادله $EIv\'\' = M(x)$ ظاهر می‌شوند و با شرایط مرزی تکیه‌گاه‌ها (مفصل/غلتک $v=0$، گیردار $v=0, v\'=0$) تعیین می‌گردند.',
        roleEn: 'Constants arising from double integration, solved via support boundary and segment continuity conditions.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. معادله دیفرانسیل خط الاستیک و شرایط مرزی',
        titleEn: '1. Elastic Curve Differential Equation & Boundary Conditions',
        bodyFa:
          'انحنای تیر مستقیماً با لنگر خمشی متناسب و با صلبیت خمشی معکوس است: $EI\\,v\'\'(x) = M(x)$. اگر بارگذاری معادله پیوسته‌ای داشته باشد، یک بار انتگرال‌گیری شیب $EI\\theta(x)$ و بار دوم خیز $EIv(x)$ را می‌دهد.\nشرایط مرزی استاندارد: در مفصل و غلتک خیز صفر است ($v=0$) ولی تیر آزادانه می‌چرخد ($\\theta \\ne 0$)؛ در تکیه‌گاه گیردار هم خیز صفر است ($v=0$) و هم شیب صفر است ($\\theta=0$). بین دو بازه انتگرال جداگانه نیز باید پیوستگی شیب و خیز برقرار باشد.',
        bodyEn:
          'Small-slope beam curvature satisfies $EI(d^2v/dx^2) = M(x)$. Integrating once gives slope $EI\\theta(x)$ and twice gives deflection $EIv(x)$.\nPins and rollers enforce $v = 0$ (free to rotate); fixed supports enforce both $v = 0$ and $\\theta = 0$; segment interfaces require continuity of both $v$ and $\\theta$.',
        formula: 'EI\\dfrac{d^2 v}{dx^2} = M(x) \\quad , \\quad \\theta(x) = \\dfrac{dv}{dx}',
        intuitionFa: 'پیدا کردن ثابت‌های $C_1, C_2$ مثل قفل کردن تیر روی پایه‌هایش است؛ بدون شرایط مرزی، منحنی تیر در فضا معلق می‌ماند.',
        intuitionEn: 'Boundary conditions anchor the mathematically integrated elastic curve onto its real physical supports.',
      },
      {
        titleFa: '۲. روش برهم‌نهی و نکته طلایی سرآویزها (Overhangs)',
        titleEn: '2. Superposition & Cantilevered Overhangs',
        bodyFa:
          'چون معادله خطی است، اثر همزمان چند بار برابر جمع خیزهای جداگانه در **یک نقطه مشخص $x$** از جدول ضمائم است. اما در تیرهایی که سرآویز دارند، یک اشتباه رایج رخ می‌دهد: نوک سرآویز نه تنها خودش مثل تیر طره‌ای خم می‌شود، بلکه تکیه‌گاه میانی هم کج شده است ($\\theta_B \\ne 0$) و کل سرآویز را به صورت صلب به اندازه $\\theta_B \\cdot a$ بالا یا پایین می‌برد!',
        bodyEn:
          'Linearity lets us superpose tabulated single-load deflections evaluated at the same $x$. For overhanging beams, remember that support rotation $\\theta_B$ tilts the entire overhang rigidly by $\\theta_B\\cdot a$ in addition to the overhang’s own cantilever bending.',
        formula: 'v_{\\text{tip}} = \\theta_B\\cdot a + v_{\\text{cantilever}} \\qquad , \\qquad \\delta_{\\text{cant}}(P) = \\dfrac{PL^3}{3EI}',
        intuitionFa: 'مثل یک تخته شیرجه استخر که وسطش روی یک پایه است: اگر پشت تخته پایین برود، پایه می‌چرخد و نوک جلویی تخته خودش بالا می‌رود حتی قبل از اینکه خم شود!',
        intuitionEn: 'Like a diving board over a fulcrum: depressing the back span tilts the board at the support, raising the front tip before cantilever bending even starts.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: محاسبه خیز انتهای تیر طره‌ای با برهم‌نهی دو بار',
      titleEn: 'Worked Example: Cantilever Tip Deflection by Superposition',
      givenFa:
        'تیر طره‌ای به طول $L = 3\\text{ m}$ ($E = 200\\text{ GPa}$, $I = 40\\times 10^6\\text{ mm}^4$) زیر بار گسترده $w = 4\\text{ kN/m}$ در کل طول و بار متمرکز $P = 6\\text{ kN}$ در نوک آزاد است. خیز نوک آزاد را بر حسب میلی‌متر بیابید.',
      givenEn:
        'A $3\\text{ m}$ cantilever ($E = 200\\text{ GPa}$, $I = 40\\times 10^6\\text{ mm}^4$) carries $w = 4\\text{ kN/m}$ full span plus $P = 6\\text{ kN}$ tip load. Find tip deflection in mm.',
      stepsFa: [
        'محاسبه صلبیت خمشی در SI: $E = 200\\times 10^9\\text{ N/m}^2$، $I = 40\\times 10^{-6}\\text{ m}^4 \\Rightarrow EI = 8.0\\times 10^6\\text{ N}\\cdot\\text{m}^2$.',
        'خیز ناشی از بار گسترده: $\\delta_w = \\dfrac{w L^4}{8 EI} = \\dfrac{4000(3)^4}{8(8.0\\times 10^6)} = 0.00506\\text{ m} = 5.06\\text{ mm}$.',
        'خیز ناشی از بار نوک آزاد: $\\delta_P = \\dfrac{P L^3}{3 EI} = \\dfrac{6000(3)^3}{3(8.0\\times 10^6)} = 0.00675\\text{ m} = 6.75\\text{ mm}$.',
        'جمع برهم‌نهی: $\\delta_{\\text{total}} = 5.06 + 6.75 = 11.81\\text{ mm}$ رو به پایین.',
      ],
      stepsEn: [
        'Flexural rigidity: $EI = (200\\times 10^9)(40\\times 10^{-6}) = 8.0\\times 10^6\\text{ N}\\cdot\\text{m}^2$.',
        'UDL tip deflection: $\\delta_w = \\frac{4000(3)^4}{8(8.0\\times 10^6)} = 5.06\\text{ mm}$.',
        'Point-load tip deflection: $\\delta_P = \\frac{6000(3)^3}{3(8.0\\times 10^6)} = 6.75\\text{ mm}$.',
        'Superposition: $\\delta_{\\text{total}} = 5.06 + 6.75 = 11.81\\text{ mm}$ downward.',
      ],
      resultFa: 'خیز کل نوک تیر $\\delta = 11.81\\text{ mm}$ رو به پایین.',
      resultEn: 'Total tip deflection $\\delta = 11.81\\text{ mm}$ downward.',
    },
  },

  ch11: {
    parameters: [
      {
        symbol: 'R_B',
        nameFa: 'عکس‌العمل تکیه‌گاه اضافی (اضافه بر معین)',
        nameEn: 'Redundant Support Reaction',
        unit: 'N , kN',
        roleFa: 'نیروی تکیه‌گاهی است که اگر موقتاً حذف شود، سازه به یک تیر معین استاتیکی ساده تبدیل می‌شود و با شرط سازگاری خیز پیدا می‌گردد.',
        roleEn: 'Support force released temporarily to create a statically determinate primary beam, then solved via compatibility.',
      },
      {
        symbol: '\\delta_{\\text{load}} \\; , \\; \\delta_R',
        nameFa: 'خیزهای مجزای بار و عکس‌العمل',
        nameEn: 'Primary Beam Deflections',
        unit: 'mm , m',
        roleFa: 'خیز نقطه تکیه‌گاه رهاشده تحت اثر بار خارجی ($\\delta_{\\text{load}}$) و خیز همان نقطه تحت نیروی مجهول $R_B$ ($\\delta_R$).',
        roleEn: 'Deflections at the released support due separately to external loads and to the redundant reaction $R_B$.',
      },
      {
        symbol: 'k',
        nameFa: 'سختی فنر تکیه‌گاهی',
        nameEn: 'Elastic Spring Stiffness',
        unit: 'N/m , kN/mm',
        roleFa: 'اگر تکیه‌گاه به جای غلتک صلب یک فنر باشد، زیر نیروی $R_B$ به اندازه $R_B/k$ نشست می‌کند و خیز کل برابر $-R_B/k$ می‌شود.',
        roleEn: 'Spring constant of an elastic support; settles by $R_B/k$ under load rather than remaining strictly zero.',
      },
      {
        symbol: 'M_A \\; , \\; \\Delta_{\\text{settle}}',
        nameFa: 'لنگر گیردار اضافی و نشست تکیه‌گاه',
        nameEn: 'Redundant Wall Moment & Support Settlement',
        unit: 'kN·m , mm',
        roleFa: 'در تیرهای دو سر گیردار هم لنگر دیوار ($M_A$ یا $M_B$) می‌تواند به عنوان مجهول اضافی انتخاب شود. اگر تکیه‌گاهی به اندازه $\\Delta_{\\text{settle}}$ نشست کند، خیز کل مساوی $-\\Delta_{\\text{settle}}$ قرار داده می‌شود.',
        roleEn: 'Redundant support moment in fixed-fixed beams, or prescribed downward settlement $\\Delta_{\\text{settle}}$ enforced in compatibility.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. روش نیروها (Force Method) با رهاسازی تکیه‌گاه اضافی',
        titleEn: '1. Force Method: Releasing Redundant Supports',
        bodyFa:
          'در یک تیر طره‌ای دارای غلتک در انتهای آزاد (Propped Cantilever)، ۳ عکس‌العمل عمودی/لنگری در صفحه داریم ($A_y, M_A, B_y$) ولی فقط ۲ معادله تعادل داریم؛ پس ۱ درجه نامعین است. اگر غلتک $B$ را برداریم، یک تیر طره‌ای ساده داریم که بار خارجی آن را پایین می‌برد ($\\delta_{\\text{load}}$) و نیروی مجهول $R_B$ آن را بالا برمی‌گرداند ($\\delta_R$). تکیه‌گاه واقعی می‌گوید حرکت نهایی باید صفر باشد، پس $R_B$ دقیقاً به دست می‌آید!',
        bodyEn:
          'A propped cantilever has 3 vertical/moment reactions yet only 2 static equilibrium equations (1 degree indeterminate). Releasing roller $B$ reduces the beam to a simple cantilever. Setting total tip deflection from external loads plus upward redundant $R_B$ to zero uniquely solves $R_B$.',
        formula: '\\delta_{\\text{load}} + \\delta_R = 0 \\qquad \\text{یا برای فنر:} \\qquad \\delta_{\\text{down}}(P) - \\delta_{\\text{up}}(R_B) = \\dfrac{R_B}{k}',
        intuitionFa: 'تکیه‌گاه غلتکی مثل دستی است که زیر تیر طره‌ای می‌گیرید تا اصلاً تکان نخورد؛ هر چقدر تیر می‌خواست پایین بیاید، شما همان قدر به سمت بالا هُلش می‌دهید.',
        intuitionEn: 'The redundant roller acts like holding up a sagging diving board until its tip stays exactly level at zero.',
      },
      {
        titleFa: '۲. تیرهای ممتد چنددهانه‌ای، فنر تکیه‌گاهی و اثر نشست',
        titleEn: '2. Continuous Beams, Elastic Springs & Support Settlements',
        bodyFa:
          'در یک تیر ممتد روی ۳ تکیه‌گاه ($A, B, C$)، تکیه‌گاه میانی $B$ معمولاً بهترین انتخاب برای رهاسازی است؛ زیرا سازه پایه تبدیل به یک تیر دوسرمفصل $AC$ می‌شود. اگر به جای غلتک صلب یک فنر زیر $B$ باشد، فنر هنگام تحمل نیروی $R_B$ به اندازه $R_B/k$ پایین می‌نشیند و در نتیجه نیروی کمتری جذب می‌کند ($R_B$ کاهش می‌یابد و لنگر دهانه زیادتر می‌شود).\nهمچنین اگر یکی از پایه‌های پل در اثر نشست خاک $\\Delta$ پایین برود، شرط سازگاری به جای صفر برابر $-\\Delta$ گذاشته می‌شود که می‌تواند تنش‌های اضافی قابل توجهی در تیرهای نامعین ایجاد کند.',
        bodyEn:
          'In a three-support continuous beam, releasing the center roller $B$ leaves a simple beam $AC$. Replacing a rigid roller with a linear spring $k$ allows downward settlement $R_B/k$, reducing $R_B$ and shifting bending moment into the span. Prescribed foundation settlement $\\Delta$ similarly replaces $0$ with $-\\Delta$ in compatibility.',
        formula: 'v_B = \\delta_{B,\\text{load}} + \\delta_{B,R_B} = -\\dfrac{R_B}{k} \\quad \\text{(یا } -\\Delta_{\\text{settle}}\\text{)}',
        intuitionFa: 'یک تیر معین ساده اگر یکی از پایه‌هایش ۱ سانتی‌متر بنشیند، بدون هیچ تنشی کج می‌شود؛ اما در تیر نامعین ۳ تکیه‌گاهی، همین ۱ سانتی‌متر نشست کل تیر را تحت خمش شدید قرار می‌دهد!',
        intuitionEn: 'A determinate beam tilts stress-free if one support settles, whereas an indeterminate beam locks in huge bending moments under support settlement.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: یافتن عکس‌العمل تیر طره‌ای با فنر انتهایی',
      titleEn: 'Worked Example: Propped Cantilever on an Elastic Spring',
      givenFa:
        'تیر طره‌ای به طول $L$ تحت بار گسترده یکنواخت $w$ بوده و زیر نوک آزاد آن یک غلتک صلب قرار دارد. نیروی غلتک $R_B$ و لنگر دیوار $M_A$ را بیابید.',
      givenEn:
        'A propped cantilever of span $L$ carries uniform load $w$ with a rigid roller at the tip $B$. Find $R_B$ and wall moment $M_A$.',
      stepsFa: [
        'رها کردن غلتک $B$: خیز رو به پایین بار گسترده $\\delta_w = \\dfrac{w L^4}{8 EI}$ و خیز رو به بالای $R_B$: $\\delta_R = \\dfrac{R_B L^3}{3 EI}$.',
        'سازگاری غلتک صلب ($v_B = 0$): $\\dfrac{R_B L^3}{3 EI} = \\dfrac{w L^4}{8 EI} \\Rightarrow R_B = \\dfrac{3}{8} w L = 0.375\\,wL$.',
        'تعادل نیرو و لنگر: $A_y = wL - \\frac{3}{8}wL = \\frac{5}{8}wL$ و $M_A = \\frac{wL^2}{2} - (\\frac{3}{8}wL)L = \\frac{1}{8}wL^2$.',
      ],
      stepsEn: [
        'Release $B$: $\\delta_w = \\frac{wL^4}{8EI}$ down, $\\delta_R = \\frac{R_B L^3}{3EI}$ up.',
        'Compatibility ($v_B = 0$): $\\frac{R_B L^3}{3EI} = \\frac{wL^4}{8EI} \\Rightarrow R_B = \\frac{3}{8}wL$.',
        'Equilibrium: $A_y = \\frac{5}{8}wL$, wall moment $M_A = \\frac{wL^2}{2} - \\frac{3}{8}wL^2 = \\frac{1}{8}wL^2$.',
      ],
      resultFa: '$R_B = \\frac{3}{8}wL$، $A_y = \\frac{5}{8}wL$ و $M_A = \\frac{1}{8}wL^2$.',
      resultEn: '$R_B = \\frac{3}{8}wL$, $A_y = \\frac{5}{8}wL$, $M_A = \\frac{1}{8}wL^2$.',
    },
  },

  ch12: {
    parameters: [
      {
        symbol: '\\sigma_x \\; , \\; \\sigma_y',
        nameFa: 'تنش‌های نرمال محورهای x و y',
        nameEn: 'Normal Stresses (x, y)',
        unit: 'MPa',
        roleFa: 'تنش‌های عمود بر وجوه راست ($x$) و بالا ($y$) در المان اولیه پیش از چرخش. کشش مثبت و فشار منفی است.',
        roleEn: 'Normal stresses on the initial $x$ and $y$ faces (+ tension, − compression).',
      },
      {
        symbol: '\\tau_{xy}',
        nameFa: 'تنش برشی اولیه در صفحه',
        nameEn: 'In-Plane Shear Stress',
        unit: 'MPa',
        roleFa: 'تنش برشی روی وجه $+x$. در قرارداد استاندارد، اگر روی وجه $+x$ فلش برش به سمت بالا ($+y$) باشد، $\\tau_{xy}$ مثبت و اگر رو به پایین باشد، منفی است.',
        roleEn: 'Shear stress on the $+x$ face; positive when pointing $+y$ (tending to rotate the $+x$ face counter-clockwise).',
      },
      {
        symbol: 'C \\; (\\sigma_{\\text{avg}})',
        nameFa: 'مرکز دایره مور (تنش میانگین)',
        nameEn: 'Mohr’s Circle Center / Average Stress',
        unit: 'MPa',
        roleFa: 'مجموع دو تنش نرمال در هر چرخشی ثابت می‌ماند: $C = \\frac{\\sigma_x + \\sigma_y}{2}$. این همان تنش نرمالی است که همزمان روی صفحات بیشینه برش حضور دارد.',
        roleEn: 'Invariant mean normal stress $C = (\\sigma_x+\\sigma_y)/2$, which also acts on maximum in-plane shear planes.',
      },
      {
        symbol: 'R \\; (\\tau_{\\max,\\text{in}})',
        nameFa: 'شعاع دایره مور (بیشینه برش داخل صفحه)',
        nameEn: 'Mohr’s Circle Radius / Max In-Plane Shear',
        unit: 'MPa',
        roleFa: 'فاصله مرکز دایره تا نقاط محیط دایره و دقیقاً برابر بیشینه تنش برشی داخل صفحه $x$-$y$ است: $R = \\sqrt{\\left(\\frac{\\sigma_x-\\sigma_y}{2}\\right)^2 + \\tau_{xy}^2}$.',
        roleEn: 'Circle radius equal to peak in-plane shear stress $R = \\sqrt{[(\\sigma_x-\\sigma_y)/2]^2 + \\tau_{xy}^2}$.',
      },
      {
        symbol: '\\sigma_1 \\; , \\; \\sigma_2',
        nameFa: 'تنش‌های اصلی ماکزیمم و مینیمم',
        nameEn: 'Principal Normal Stresses',
        unit: 'MPa',
        roleFa: 'بزرگ‌ترین و کوچک‌ترین تنش‌های نرمال ممکن در نقطه ($\\sigma_{1,2} = C \\pm R$) که در زاویه اصلی $\\theta_p$ رخ می‌دهند و روی آن‌ها برش صفر است ($\\tau = 0$).',
        roleEn: 'Extreme normal stresses $\\sigma_{1,2} = C \\pm R$ occurring on principal planes where shear stress vanishes ($\\tau = 0$).',
      },
      {
        symbol: '\\tau_{\\max,\\text{abs}}',
        nameFa: 'بیشینه تنش برشی مطلق سه‌بعدی',
        nameEn: 'Absolute Maximum Shear Stress (3D)',
        unit: 'MPa',
        roleFa: 'با در نظر گرفتن بعد سوم $\\sigma_3 = 0$ در سطح آزاد: اگر $\\sigma_1$ و $\\sigma_2$ هم‌علامت باشند، بیشترین برش در صفحات خارج از صفحه رخ می‌دهد: $\\tau_{\\max,\\text{abs}} = \\frac{\\sigma_{\\max}-\\sigma_{\\min}}{2} > R$.',
        roleEn: 'Overall 3D maximum shear including $\\sigma_3 = 0$; equals $\\max(|\\sigma_1|,|\\sigma_2|)/2 > R$ whenever $\\sigma_1$ and $\\sigma_2$ share the same sign.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا باید المان تنش را بچرخانیم؟',
        titleEn: '1. Why Rotating the Stress Element Matters',
        bodyFa:
          'در یک نقطه خاص روی بال هواپیما یا درز جوش مایل، تنش حالتی واحد دارد اما مقادیر عددی آن با زاویه برش تغییر می‌کند. یک ماده شکل‌پذیر (مثل فولاد) در اثر **برش حداکثر ($\\tau_{\\max}$)** تسلیم می‌شود، در حالی که یک ماده ترد (مثل شیشه یا چدن) بر اثر **کشش اصلی ماکزیمم ($\\sigma_1$)** ترک می‌خورد!\nپس دانستن $(\\sigma_x, \\sigma_y, \\tau_{xy})$ کافی نیست؛ باید به صفحه‌ای بچرخیم که بیشترین کشش ($\\sigma_1$) یا بیشترین برش ($\\tau_{\\max}$) را دارد.',
        bodyEn:
          'A point’s physical stress state is fixed, yet its numeric components change with cut angle $\\theta$. Ductile metals yield along planes of maximum shear ($\\tau_{\\max}$), whereas brittle ceramics/cast iron fracture perpendicular to maximum principal tension ($\\sigma_1$).',
        formula: '\\sigma_{1,2} = \\dfrac{\\sigma_x+\\sigma_y}{2} \\pm \\sqrt{\\left(\\dfrac{\\sigma_x-\\sigma_y}{2}\\right)^2 + \\tau_{xy}^2} \\quad , \\quad \\tan(2\\theta_p) = \\dfrac{2\\tau_{xy}}{\\sigma_x - \\sigma_y}',
        intuitionFa: 'یک گچ تخته‌سیاه را بپیچانید: تنش برشی خالص پیچش ($\\tau$) معادل کشش و فشار در زاویه ۴۵ درجه است؛ به همین خاطر گچ دقیقاً با یک درز مارپیچی ۴۵ درجه می‌شکند!',
        intuitionEn: 'Twist a piece of blackboard chalk: pure shear creates $\\sigma_1 = +\\tau$ at $45^\\circ$, snapping the brittle chalk along a $45^\\circ$ helix.',
      },
      {
        titleFa: '۲. هندسه دایره مور و تله بزرگ تنش سه‌بعدی (σ₃ = 0)',
        titleEn: '2. Mohr’s Circle Geometry & The 3D Max Shear Trap',
        bodyFa:
          'کل معادلات تبدیل تنش دقیقاً معادله یک دایره به مرکز $(C, 0)$ و شعاع $R$ هستند! مهم‌ترین قانون: هر چرخش زاویه $\\theta$ در دنیای واقعی، برابر **چرخش $2\\theta$ در همان جهت** روی دایره مور است.\nیک تله بزرگ امتحانی: دایره مور دوبعدی فقط صفحه‌های عمود بر سطح آزاد را چک می‌کند. اما اگر $\\sigma_1 = +100\\text{ MPa}$ و $\\sigma_2 = +60\\text{ MPa}$ باشند، شعاع دایره داخل صفحه فقط $R = 20\\text{ MPa}$ است، در حالی که در ضخامت عمود بر صفحه ($\\sigma_3 = 0$) دایره‌ای بین $0$ و $100$ تشکیل می‌شود و برش واقعی مطلق $\\tau_{\\max,\\text{abs}} = 100/2 = 50\\text{ MPa}$ است!',
        bodyEn:
          'Every physical rotation $\\theta$ maps to $2\\theta$ in the SAME angular sense on Mohr’s circle. Crucially, plane stress means $\\sigma_3 = 0$ out-of-plane. Whenever $\\sigma_1$ and $\\sigma_2$ share the same sign, the largest 3D Mohr circle spans between $0$ and the extreme principal stress, giving $\\tau_{\\max,\\text{abs}} = \\max(|\\sigma_1|,|\\sigma_2|)/2 > R$.',
        formula: '\\tau_{\\max,\\text{in}} = R \\qquad , \\qquad \\tau_{\\max,\\text{abs}} = \\dfrac{\\max(\\sigma_1, \\sigma_2, 0) - \\min(\\sigma_1, \\sigma_2, 0)}{2}',
        intuitionFa: 'صفحات تنش اصلی همیشه $90^\\circ$ روی قطعه ($180^\\circ$ روی دایره) و صفحات بیشینه برش همیشه $45^\\circ$ با آن‌ها ($90^\\circ$ روی دایره) فاصله دارند.',
        intuitionEn: 'Principal planes are $90^\\circ$ apart physically ($180^\\circ$ on Mohr’s circle); max in-plane shear planes sit $45^\\circ$ away ($90^\\circ$ on Mohr’s circle).',
      },
    ],
    workedExample: {
      titleFa: 'مثال: یافتن تنش‌های اصلی و بیشینه برش سه‌بعدی با دایره مور',
      titleEn: 'Worked Example: Principal Stresses & 3D Max Shear',
      givenFa:
        'در یک المان تنش صفحه‌ای داریم: $\\sigma_x = +80\\text{ MPa}$، $\\sigma_y = +20\\text{ MPa}$ و $\\tau_{xy} = +40\\text{ MPa}$. مرکز و شعاع دایره مور، $\\sigma_1, \\sigma_2$، زاویه اصلی $\\theta_p$ و $\\tau_{\\max,\\text{abs}}$ را بیابید.',
      givenEn:
        'Given plane stress $\\sigma_x = +80\\text{ MPa}$, $\\sigma_y = +20\\text{ MPa}$, $\\tau_{xy} = +40\\text{ MPa}$. Find Mohr center/radius, $\\sigma_1, \\sigma_2$, $\\theta_p$, and 3D $\\tau_{\\max,\\text{abs}}$.',
      stepsFa: [
        'مرکز دایره: $C = \\sigma_{\\text{avg}} = \\dfrac{80 + 20}{2} = +50\\text{ MPa}$.',
        'شعاع دایره: $R = \\sqrt{\\left(\\dfrac{80 - 20}{2}\\right)^2 + 40^2} = \\sqrt{30^2 + 40^2} = 50\\text{ MPa}$ (پس $\\tau_{\\max,\\text{in}} = 50\\text{ MPa}$).',
        'تنش‌های اصلی: $\\sigma_1 = 50 + 50 = +100\\text{ MPa}$ و $\\sigma_2 = 50 - 50 = 0\\text{ MPa}$.',
        'زاویه اصلی: $\\tan(2\\theta_p) = \\dfrac{2(40)}{80 - 20} = \\dfrac{80}{60} \\Rightarrow 2\\theta_p = 53.13^\\circ \\Rightarrow \\theta_p = 26.57^\\circ$ (پادساعت‌گرد).',
        'بیشینه برش مطلق سه‌بعدی (مجموعه $\\{100, 0, 0\\}$): $\\tau_{\\max,\\text{abs}} = \\dfrac{100 - 0}{2} = 50\\text{ MPa}$.',
      ],
      stepsEn: [
        'Center: $C = \\frac{80+20}{2} = +50\\text{ MPa}$.',
        'Radius: $R = \\sqrt{30^2 + 40^2} = 50\\text{ MPa} = \\tau_{\\max,\\text{in}}$.',
        'Principal stresses: $\\sigma_1 = 50+50 = +100\\text{ MPa}$, $\\sigma_2 = 50-50 = 0\\text{ MPa}$.',
        'Angle: $2\\theta_p = \\tan^{-1}(40/30) = 53.13^\\circ \\Rightarrow \\theta_p = 26.57^\\circ$ CCW.',
        'Absolute 3D shear over $\\{100, 0, 0\\}$: $\\tau_{\\max,\\text{abs}} = 50\\text{ MPa}$.',
      ],
      resultFa: '$\\sigma_1 = 100\\text{ MPa}$، $\\sigma_2 = 0$ در $\\theta_p = 26.57^\\circ$ و $\\tau_{\\max} = 50\\text{ MPa}$.',
      resultEn: '$\\sigma_1 = 100\\text{ MPa}$, $\\sigma_2 = 0$, $\\theta_p = 26.57^\\circ$, $\\tau_{\\max} = 50\\text{ MPa}$.',
    },
  },

  ch13: {
    parameters: [
      {
        symbol: '\\varepsilon_a, \\varepsilon_b, \\varepsilon_c',
        nameFa: 'قرائت‌های سه‌گانه گل‌سنگ کرنش‌سنج',
        nameEn: 'Strain Gage Rosette Readings',
        unit: 'με (×10⁻⁶)',
        roleFa: 'سه کرنش خطی اندازه‌گیری‌شده توسط حسگرها در زوایای مشخص (معمولاً $0^\\circ/45^\\circ/90^\\circ$ یا $0^\\circ/60^\\circ/120^\\circ$) که کرنش برشی از ترکیب آن‌ها استخراج می‌شود.',
        roleEn: 'Linear normal strains measured experimentally along three gage orientations ($0^\\circ/45^\\circ/90^\\circ$ or $0^\\circ/60^\\circ/120^\\circ$).',
      },
      {
        symbol: '\\gamma_{xy} / 2',
        nameFa: 'نصف کرنش برشی مهندسی (محور قائم دایره مور کرنش)',
        nameEn: 'Half Engineering Shear Strain (Tensor Shear)',
        unit: 'μrad (×10⁻⁶)',
        roleFa: 'در معادلات تبدیل کرنش و دایره مور کرنش، جای $\\tau_{xy}$ را حتماً $\\gamma_{xy}/2$ می‌گیرد؛ بنابراین بیشینه کرنش برشی داخل صفحه برابر دو برابر شعاع دایره است ($\\gamma_{\\max,\\text{in}} = 2R$).',
        roleEn: 'Vertical coordinate on Mohr’s circle for strain—requiring $\\gamma_{\\max,\\text{in}} = 2R$.',
      },
      {
        symbol: '\\varepsilon_1, \\varepsilon_2',
        nameFa: 'کرنش‌های اصلی صفحه',
        nameEn: 'Principal Strains',
        unit: 'με',
        roleFa: 'بزرگ‌ترین و کوچک‌ترین کرنش‌های نرمال در نقطه که هم‌جهت با محورهای تنش اصلی هستند.',
        roleEn: 'Maximum and minimum normal strains oriented along the principal axes.',
      },
      {
        symbol: '\\varepsilon_z',
        nameFa: 'کرنش عمود بر سطح آزاد',
        nameEn: 'Out-of-Plane Normal Strain',
        unit: 'με',
        roleFa: 'اگرچه روی سطح آزاد $\\sigma_z = 0$ است، ولی به خاطر اثر پواسون ضخامت صفحه تغییر می‌کند: $\\varepsilon_z = -\\frac{\\nu}{1-\\nu}(\\varepsilon_x + \\varepsilon_y) \\ne 0$.',
        roleEn: 'Non-zero thickness strain caused by Poisson’s effect even when $\\sigma_z = 0$.',
      },
      {
        symbol: '\\theta_p',
        nameFa: 'زاویه محور اصلی کرنش و تنش',
        nameEn: 'Principal Strain / Stress Orientation',
        unit: 'deg (°)',
        roleFa: 'برای مصالح همسانگرد، جهت‌های اصلی کرنش دقیقاً با جهت‌های اصلی تنش منطبق هستند و از $\\tan(2\\theta_p) = \\frac{\\gamma_{xy}}{\\varepsilon_x - \\varepsilon_y}$ به دست می‌آیند.',
        roleEn: 'In isotropic materials, principal strain axes coincide with principal stress axes: $\\tan(2\\theta_p) = \\gamma_{xy}/(\\varepsilon_x - \\varepsilon_y)$.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا برای یافتن تنش واقعی از گل‌سنگ ۳تایی استفاده می‌کنیم؟',
        titleEn: '1. Why Three Strain Gages Are Needed to Recover Stress',
        bodyFa:
          'در آزمایشگاه هیچ دستگاهی نمی‌تواند مستقیماً «تنش» یا «کرنش برشی $\\gamma_{xy}$» را روی بدنه یک پل یا هواپیما بخواند؛ کرنش‌سنج مقاومتی فقط تغییر طول خطی در یک راستا را حس می‌کند! چون وضعیت کرنش صفحه‌ای ۳ مجهول دارد ($\\varepsilon_x, \\varepsilon_y, \\gamma_{xy}$)، با چسباندن ۳ کرنش‌سنج هم‌زمان (گل‌سنگ یا Rosette) در سه زاویه مختلف، ۳ معادله و ۳ مجهول حل می‌شود.\nپس از یافتن $\\varepsilon_1, \\varepsilon_2$، با قانون هوک دومحوره آن‌ها را به تنش‌های $\\sigma_1, \\sigma_2$ برمی‌گردانیم.',
        bodyEn:
          'Since stress and shear strain $\\gamma_{xy}$ cannot be measured directly, engineers bond 3-element strain rosettes to measure normal strain along three angles, uniquely solving $(\\varepsilon_x, \\varepsilon_y, \\gamma_{xy})$. Generalized Hooke’s law then converts measured principal strains back to stresses.',
        formula: '\\gamma_{xy}(45^\\circ) = 2\\varepsilon_b - (\\varepsilon_a + \\varepsilon_c) \\qquad , \\qquad \\sigma_1 = \\dfrac{E}{1-\\nu^2}(\\varepsilon_1 + \\nu\\varepsilon_2)',
        intuitionFa: 'نصف کردن $\\gamma_{xy}$ در دایره مور کرنش و سپس دو برابر کردن $R$ برای $\\gamma_{\\max}=2R$ مهم‌ترین تفاوت دایره مور کرنش با دایره مور تنش است.',
        intuitionEn: 'Remember the golden rule for strain Mohr’s circle: plot $\\gamma_{xy}/2$, and multiply radius $R$ by $2$ to get $\\gamma_{\\max}$.',
      },
      {
        titleFa: '۲. تفاوت گل‌سنگ ۴۵° مستطیلی و ۶۰° دلتا + قانون هوک تعمیم‌یافته',
        titleEn: '2. 45° Rectangular vs. 60° Delta Rosettes & Biaxial Hooke’s Law',
        bodyFa:
          'دو آرایش پرکاربرد صنعتی عبارتند از: گل‌سنگ مستطیلی ($0^\\circ, 45^\\circ, 90^\\circ$) که در آن محورها بر هم عمودند و مستقیماً $\\varepsilon_x = \\varepsilon_a$ و $\\varepsilon_y = \\varepsilon_c$ داریم؛ و گل‌سنگ دلتا ($0^\\circ, 60^\\circ, 120^\\circ$) که فشرده‌تر است و روابط $\\varepsilon_y = (2\\varepsilon_b + 2\\varepsilon_c - \\varepsilon_a)/3$ و $\\gamma_{xy} = \\frac{2}{\\sqrt{3}}(\\varepsilon_b - \\varepsilon_c)$ را می‌دهد.\nیک اشتباه بسیار رایج این است که پس از یافتن $\\varepsilon_1$ دانشجو می‌نویسد $\\sigma_1 = E\\varepsilon_1$! در تنش صفحه‌ای دومحوره، به دلیل اثر پواسون کشش در راستای ۲ باعث منقبض شدن در راستای ۱ می‌شود؛ بنابراین حتماً باید از مخرج $(1 - \\nu^2)$ و جمله $+\\nu\\varepsilon_2$ استفاده کنید.',
        bodyEn:
          'Rectangular ($0^\\circ/45^\\circ/90^\\circ$) and delta ($0^\\circ/60^\\circ/120^\\circ$) rosettes map three normal readings to $(\\varepsilon_x,\\varepsilon_y,\\gamma_{xy})$. Crucially, never use uniaxial $\\sigma_1 = E\\varepsilon_1$ in biaxial states—always apply $\\sigma_{1,2} = [E/(1-\\nu^2)](\\varepsilon_{1,2} + \\nu\\varepsilon_{2,1})$.',
        formula: '\\varepsilon_y(60^\\circ) = \\dfrac{2\\varepsilon_b + 2\\varepsilon_c - \\varepsilon_a}{3} \\quad , \\quad \\gamma_{xy}(60^\\circ) = \\dfrac{2}{\\sqrt{3}}(\\varepsilon_b - \\varepsilon_c)',
        intuitionFa: 'اگر ورقی را از چپ و راست هم‌زمان بکشید، به اندازه یک کشش تک‌محوره دراز نمی‌شود چون کشش عمودی مانع باریک‌شدن عرضی می‌شود (مخرج $1-\\nu^2$).',
        intuitionEn: 'Pulling simultaneously in two perpendicular directions resists lateral Poisson contraction, stiffening the effective stress-to-strain response by $1/(1-\\nu^2)$.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: استخراج تنش‌های اصلی از گل‌سنگ ۴۵ درجه',
      titleEn: 'Worked Example: Principal Stresses from a 45° Rosette',
      givenFa:
        'روی بدنه فولادی ($E = 200\\text{ GPa}, \\nu = 0.30$) یک گل‌سنگ $0^\\circ/45^\\circ/90^\\circ$ مقادیر $\\varepsilon_a = +400\\,\\mu\\varepsilon$، $\\varepsilon_b = +250\\,\\mu\\varepsilon$ و $\\varepsilon_c = -100\\,\\mu\\varepsilon$ را خوانده است. تنش‌های اصلی $\\sigma_1, \\sigma_2$ را بیابید.',
      givenEn:
        'A $0^\\circ/45^\\circ/90^\\circ$ rosette on steel ($E=200\\text{ GPa}, \\nu=0.30$) reads $\\varepsilon_a = +400\\,\\mu\\varepsilon$, $\\varepsilon_b = +250\\,\\mu\\varepsilon$, $\\varepsilon_c = -100\\,\\mu\\varepsilon$. Find $\\sigma_1, \\sigma_2$.',
      stepsFa: [
        'استخراج مؤلفه‌ها: $\\varepsilon_x = 400\\,\\mu\\varepsilon$، $\\varepsilon_y = -100\\,\\mu\\varepsilon$ و $\\gamma_{xy} = 2(250) - (400 - 100) = +200\\,\\mu\\text{rad}$.',
        'دایره مور کرنش: $C = \\frac{400 - 100}{2} = +150\\,\\mu\\varepsilon$ و $R = \\sqrt{\\left(\\frac{400+100}{2}\\right)^2 + \\left(\\frac{200}{2}\\right)^2} = \\sqrt{250^2 + 100^2} = 269.26\\,\\mu\\varepsilon$.',
        'کرنش‌های اصلی: $\\varepsilon_1 = 150 + 269.26 = +419.26\\,\\mu\\varepsilon$ و $\\varepsilon_2 = 150 - 269.26 = -119.26\\,\\mu\\varepsilon$.',
        'قانون هوک دومحوره ($\\frac{E}{1-\\nu^2} = \\frac{200\\times 10^3}{0.91} = 219{,}780\\text{ MPa}$): $\\sigma_1 = 219{,}780(419.26 + 0.3(-119.26))\\times 10^{-6} = +84.3\\text{ MPa}$ و $\\sigma_2 = 219{,}780(-119.26 + 0.3(419.26))\\times 10^{-6} = +1.43\\text{ MPa}$.',
      ],
      stepsEn: [
        'Components: $\\varepsilon_x = 400\\,\\mu\\varepsilon$, $\\varepsilon_y = -100\\,\\mu\\varepsilon$, $\\gamma_{xy} = 2(250)-(400-100) = 200\\,\\mu\\text{rad}$.',
        'Mohr strain circle: $C = 150\\,\\mu\\varepsilon$, $R = \\sqrt{250^2 + 100^2} = 269.26\\,\\mu\\varepsilon$.',
        'Principal strains: $\\varepsilon_1 = +419.26\\,\\mu\\varepsilon$, $\\varepsilon_2 = -119.26\\,\\mu\\varepsilon$.',
        'Generalized Hooke: $\\sigma_1 = \\frac{200\\times 10^3}{0.91}(419.26 - 35.78)\\times 10^{-6} = +84.3\\text{ MPa}$, $\\sigma_2 = +1.43\\text{ MPa}$.',
      ],
      resultFa: '$\\sigma_1 = +84.3\\text{ MPa}$ و $\\sigma_2 = +1.43\\text{ MPa}$.',
      resultEn: '$\\sigma_1 = +84.3\\text{ MPa}$, $\\sigma_2 = +1.43\\text{ MPa}$.',
    },
  },

  ch14: {
    parameters: [
      {
        symbol: 'p',
        nameFa: 'فشار داخلی پیمانه‌ای',
        nameEn: 'Internal Gage Pressure',
        unit: 'kPa , MPa',
        roleFa: 'اختلاف فشار سیال داخل مخزن با فشار جو بیرون است. باید مثبت (فشار داخلی) و هم‌واحد با MPa یا Pa جایگذاری شود.',
        roleEn: 'Internal fluid gage pressure (inside minus ambient outside pressure).',
      },
      {
        symbol: 'r \\; , \\; t',
        nameFa: 'شعاع داخلی و ضخامت دیواره',
        nameEn: 'Inner Radius & Wall Thickness',
        unit: 'mm , m',
        roleFa: '$r = D_i/2$ شعاع داخلی مخزن و $t$ ضخامت دیواره است. فرمول‌های جدارنازک به شرط $r/t \\ge 10$ معتبرند.',
        roleEn: 'Inner radius $r = D_i/2$ and wall thickness $t$; thin-walled membrane theory requires $r/t \\ge 10$.',
      },
      {
        symbol: '\\sigma_{\\text{hoop}} \\; (\\sigma_1)',
        nameFa: 'تنش محیطی (حلقوی)',
        nameEn: 'Hoop / Circumferential Stress',
        unit: 'MPa',
        roleFa: 'تنشی است که در راستای دور مخزن عمل می‌کند و می‌خواهد دیواره را از پهلو بشکافد ($\\sigma_{\\text{hoop}} = pr/t$). دقیقاً دو برابر تنش طولی است.',
        roleEn: 'Circumferential tension acting around the perimeter ($\\sigma_{\\text{hoop}} = pr/t$), twice the longitudinal stress.',
      },
      {
        symbol: '\\sigma_{\\text{axial}} \\; (\\sigma_2)',
        nameFa: 'تنش طولی (محوری) و کروی',
        nameEn: 'Longitudinal & Spherical Stress',
        unit: 'MPa',
        roleFa: 'تنشی است که در امتداد طول استوانه (یا در همه جهت‌های مخزن کروی) وارد می‌شود: $\\sigma_{\\text{axial}} = \\frac{pr}{2t}$.',
        roleEn: 'Axial tension along a closed cylinder ($pr/2t$), equal in magnitude to uniform spherical membrane stress.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. چرا لوله‌های تحت فشار همیشه از طول می‌ترکند نه از عرض؟',
        titleEn: '1. Why Pressurized Pipes Split Longitudinally',
        bodyFa:
          'یک برش طولی از مخزن استوانه‌ای نشان می‌دهد فشار روی مساحت $2rL$ عمل کرده و توسط دو دیواره به ضخامت $t$ تحمل می‌شود: $\\sigma_{\\text{hoop}}(2tL) = p(2rL) \\Rightarrow \\sigma_{\\text{hoop}} = pr/t$. اما در برش عرضی دایره‌ای، فشار روی سطح دایره $\\pi r^2$ را دیواره حلقوی به مساحت $2\\pi r t$ نگه می‌دارد: $\\sigma_{\\text{axial}} = pr/(2t)$.\nپس تنش حلقوی **۲ برابر** تنش طولی است و ترک همواره عمود بر تنش بزرگ‌تر یعنی در راستای طولی ایجاد می‌شود!',
        bodyEn:
          'Longitudinal equilibrium balances $p(2rL)$ against two walls $2tL$, giving $\\sigma_{\\text{hoop}} = pr/t$. Transverse equilibrium balances $p(\\pi r^2)$ against $2\\pi r t$, giving $\\sigma_{\\text{axial}} = pr/(2t)$—half as large! That is why pipes and hot dogs burst lengthwise.',
        formula: '\\sigma_{\\text{hoop}} = \\dfrac{p\\,r}{t} \\quad , \\quad \\sigma_{\\text{axial}} = \\sigma_{\\text{sphere}} = \\dfrac{p\\,r}{2t} \\qquad (r/t \\ge 10)',
        intuitionFa: 'سوسیس هنگام کباب‌شدن یا بادکنک استوانه‌ای هنگام ترکیدن همیشه از طول پاره می‌شود، نه از وسط به دو تکه؛ چون تنش دور کمری ۲ برابر تنش طولی است!',
        intuitionEn: 'Even a heated sausage splits along its length because hoop stress is twice axial stress.',
      },
      {
        titleFa: '۲. تفاوت حیاتی برش داخل صفحه و برش مطلق در مخازن',
        titleEn: '2. In-Plane Shear vs. Absolute 3D Shear in Tanks',
        bodyFa:
          'روی سطح بیرونی یک استوانه تحت فشار داریم: $\\sigma_1 = pr/t$، $\\sigma_2 = pr/(2t)$ و $\\sigma_3 = 0$. اگر فقط دایره مور داخل صفحه را بکشید، شعاع برابر $\\frac{\\sigma_1 - \\sigma_2}{2} = \\frac{pr}{4t}$ می‌شود. اما چون هر دو مثبت‌اند، بزرگ‌ترین دایره مور سه‌بعدی بین $0$ و $pr/t$ قرار دارد و بیشینه تنش برشی واقعی برابر $\\tau_{\\max,\\text{abs}} = \\frac{pr}{2t}$ است (دو برابر مقدار دوبعدی!).',
        bodyEn:
          'Because outer surface $\\sigma_3 = 0$ lies outside the tensile range $[pr/2t,\\, pr/t]$, the largest 3D Mohr circle spans $0$ to $pr/t$, yielding $\\tau_{\\max,\\text{abs}} = pr/(2t)$—double the in-plane shear $pr/(4t)$.',
        formula: '\\tau_{\\max,\\text{in}} = \\dfrac{p\\,r}{4t} \\qquad \\text{اما} \\qquad \\tau_{\\max,\\text{abs}} = \\dfrac{p\\,r}{2t}',
        intuitionFa: 'در کرنش محیطی استوانه هم اثر پواسون را فراموش نکنید: $\\varepsilon_{\\text{hoop}} = (\\sigma_{\\text{hoop}} - \\nu\\,\\sigma_{\\text{axial}})/E = \\frac{pr}{Et}(1 - \\frac{\\nu}{2})$.',
        intuitionEn: 'Also include Poisson coupling when predicting hoop strain: $\\varepsilon_{\\text{hoop}} = \\frac{pr}{Et}(1 - \\nu/2)$.',
      },
    ],
    workedExample: {
      titleFa: 'مثال: تنش روی بدنه و درز جوش مارپیچی مخزن استوانه‌ای',
      titleEn: 'Worked Example: Cylinder Stresses & Helical Weld Seam',
      givenFa:
        'مخزن استوانه‌ای جدارنازک با شعاع داخلی $r = 500\\text{ mm}$ و ضخامت $t = 10\\text{ mm}$ ($r/t = 50 \\ge 10$) تحت فشار داخلی $p = 1.6\\text{ MPa}$ است. تنش حلقوی، طولی، برش مطلق و تنش عمود بر درز جوش با زاویه $30^\\circ$ نسبت به محور طولی را بیابید.',
      givenEn:
        'A thin cylinder ($r=500\\text{ mm}$, $t=10\\text{ mm}$) carries $p = 1.6\\text{ MPa}$. Find hoop, axial, absolute max shear, and stress normal to a helical weld inclined $30^\\circ$ to the longitudinal axis.',
      stepsFa: [
        'تنش‌های اصلی غشایی: $\\sigma_1 = \\sigma_{\\text{hoop}} = \\dfrac{1.6(500)}{10} = 80\\text{ MPa}$ و $\\sigma_2 = \\sigma_{\\text{axial}} = 40\\text{ MPa}$.',
        'بیشینه تنش برشی مطلق سه‌بعدی: $\\tau_{\\max,\\text{abs}} = \\dfrac{80 - 0}{2} = 40\\text{ MPa}$.',
        'تنش عمود بر درز جوش (نرمال درز با محور حلقوی زاویه $30^\\circ$ یا با محور محوری $60^\\circ$ می‌سازد): $\\sigma_n = \\dfrac{80+40}{2} + \\dfrac{80-40}{2}\\cos(2\\times 30^\\circ) = 60 + 20(0.5) = 70\\text{ MPa}$.',
      ],
      stepsEn: [
        'Principal stresses: $\\sigma_{\\text{hoop}} = \\frac{1.6(500)}{10} = 80\\text{ MPa}$, $\\sigma_{\\text{axial}} = 40\\text{ MPa}$.',
        '3D absolute max shear: $\\tau_{\\max,\\text{abs}} = \\frac{80-0}{2} = 40\\text{ MPa}$.',
        'Normal stress across $30^\\circ$ weld: $\\sigma_n = 60 + 20\\cos 60^\\circ = 70\\text{ MPa}$.',
      ],
      resultFa: '$\\sigma_{\\text{hoop}} = 80\\text{ MPa}$، $\\sigma_{\\text{axial}} = 40\\text{ MPa}$، $\\tau_{\\max,\\text{abs}} = 40\\text{ MPa}$ و روی درز $\\sigma_n = 70\\text{ MPa}$.',
      resultEn: '$\\sigma_{\\text{hoop}}=80\\text{ MPa}$, $\\sigma_{\\text{axial}}=40\\text{ MPa}$, $\\tau_{\\max,\\text{abs}}=40\\text{ MPa}$, $\\sigma_n=70\\text{ MPa}$.',
    },
  },

  ch15: {
    parameters: [
      {
        symbol: 'N, V_y, V_z, T, M_y, M_z',
        nameFa: 'شش برآیند داخلی روی برش سه‌بعدی',
        nameEn: '6 Internal Stress Resultants',
        unit: 'N , N·m',
        roleFa: 'یک نیروی محوری ($N$)، دو برش عرضی ($V_y, V_z$)، یک گشتاور پیچشی ($T$) و دو لنگر خمشی ($M_y, M_z$) که از تعادل برش در نقطه بحرانی به دست می‌آیند.',
        roleEn: 'Axial ($N$), two transverse shears ($V_y, V_z$), torque ($T$), and two bending moments ($M_y, M_z$) exposed at the critical section.',
      },
      {
        symbol: 'K',
        nameFa: 'نقطه بحرانی بررسی‌شده روی مقطع',
        nameEn: 'Critical Inspection Point K',
        unit: 'مختصات مقطع',
        roleFa: 'نقطه‌ای روی محیط بیرونی مقطع که در آن برهم‌نهی تنش‌های نرمال و برشی بیشینه می‌شود (مثلاً نقطه بالا برای بیشینه $M$ یا نقطه کناری برای جمع $T\\rho/J + VQ/It$).',
        roleEn: 'Candidate point on the cross-section perimeter where combined normal and shear stresses maximize.',
      },
      {
        symbol: '\\sigma_{\\text{combined}}',
        nameFa: 'تنش نرمال برهم‌نهاده هم‌راستا',
        nameEn: 'Superposed Longitudinal Normal Stress',
        unit: 'MPa',
        roleFa: 'جمع جبری تنش محوری $N/A$ با تنش‌های خمشی حول محورهای $y$ و $z$ در مختصات نقطه $K$. برای کشش (+) و برای فشار (−) علامت‌گذاری می‌شود.',
        roleEn: 'Algebraic sum of axial stress $N/A$ and biaxial bending stresses at point $K$ (+ tension, − compression).',
      },
      {
        symbol: '\\tau_{\\text{combined}}',
        nameFa: 'تنش برشی برهم‌نهاده روی سطح مقطع',
        nameEn: 'Superposed Cross-Sectional Shear Stress',
        unit: 'MPa',
        roleFa: 'جمع برداری تنش پیچشی $T\\rho/J$ با تنش برشی عرضی $VQ/(It)$ در نقطه $K$. روی یک سمت مقطع هم‌جهت (جمع) و روی سمت مقابل خلاف‌جهت (تفریق) هستند.',
        roleEn: 'Vector sum of torsional shear $T\\rho/J$ and transverse shear $VQ/(It)$ at point $K$.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. روش‌شناسی ۴ مرحله‌ای تحلیل بارگذاری ترکیبی سه‌بعدی',
        titleEn: '1. The Unified 4-Step 3D Combined-Loading Workflow',
        bodyFa:
          'در سازه‌های واقعی مثل شفت گیربکس یا تابلوی بزرگراه تحت باد (Up Periscope)، همه بارها با هم عمل می‌کنند: ۱) یک برش سه‌بعدی در مقطع بحرانی بزنید و هر ۶ برآیند $(N, V_y, V_z, T, M_y, M_z)$ را بیابید.\n۲) سهم هر بار را در نقطه انتخابی $K$ حساب کنید: $N/A$ در کل مقطع یکنواخت است؛ $M_y, M_z$ روی محور خنثای خودشان صفر و در لبه‌ها بیشینه‌اند؛ $T\\rho/J$ در کل محیط بیرونی ثابت و هم‌جهت چرخش است؛ و $VQ/It$ روی لبه‌های بالا/پایین صفر و در تار خنثی بیشینه است!\n۳) تنش‌های نرمال هم‌جهت را با علامت کشش/فشار جمع ببندید و تنش‌های برشی هم‌راستا را با توجه به جهت پیکان جمع یا تفریق کنید. ۴) روی المان سطحی با دایره مور، $\\sigma_1, \\sigma_2, \\tau_{\\max}$ را استخراج کنید.',
        bodyEn:
          'Real 3D shafts and frames carry simultaneous loads. Follow four disciplined steps: (1) Cut at the critical section and solve all 6 internal resultants; (2) Compute each stress at candidate point $K$ using physical tension/compression signs and shear arrow senses; (3) Superpose collinear normal stresses and parallel shear vectors; (4) Construct the plane-stress element and solve Mohr’s circle.',
        formula: '\\sigma_x = \\dfrac{N}{A} \\pm \\dfrac{M_y z}{I_y} \\pm \\dfrac{M_z y}{I_z} \\qquad , \\qquad \\tau_{xy} = \\dfrac{T\\rho}{J} \\pm \\dfrac{V Q}{I t}',
        intuitionFa: 'در یک شفت گرد تحت پیچش و برش عرضی، روی یک سمت محور خنثی پیکان پیچش و پیکان برش عرضی هم‌جهت‌اند (جمع می‌شوند) و روی سمت دیگر خلاف جهت هم‌اند (از هم کم می‌شوند)!',
        intuitionEn: 'Across a circular shaft under torque + shear, $T\\rho/J$ and $VQ/It$ add on one side of the neutral axis and subtract on the opposite side.',
      },
      {
        titleFa: '۲. انتخاب نقاط بحرانی ( بالا/پایین در برابر محور خنثی )',
        titleEn: '2. Selecting Critical Points: Top/Bottom vs. Neutral Axis',
        bodyFa:
          'در یک شفت یا تیر تحت هم‌زمان خمش، برش و پیچش، بیشترین تنش در یک نقطه واحد جمع نمی‌شود: در لبه‌های بالا و پایین ($y = \\pm c$) تنش خمشی $Mc/I$ بیشینه است اما برش عرضی $VQ/It = 0$ است؛ برعکس در نقاط کناری روی تار خنثی ($y = 0$) تنش خمشی صفر است اما برش عرضی $VQ/It$ به اوج می‌رسد و با $T\\rho/J$ جمع می‌شود.\nپس همیشه باید هر دو نوع نقطه را جداگانه چک کنید و همچنین در خمش دو‌محوره مقاطع مستطیلی، هرگز $M_{\\text{total}} = \\sqrt{M_y^2+M_z^2}$ نگیرید بلکه هر لنگر را با $I$ متناظر خودش حساب کنید.',
        bodyEn:
          'Bending stress $Mc/I$ peaks at extreme top/bottom fibers where $VQ/It = 0$, whereas $VQ/It$ peaks at the Neutral Axis where $Mc/I = 0$. Evaluate both candidate locations separately. Moreover, only circular/square cross-sections ($I_y = I_z$) allow combining moments as $\\sqrt{M_y^2+M_z^2}$; rectangular or I-sections require computing $\\pm M_y z/I_y \\pm M_z y/I_z$ separately.',
        formula: '\\sigma_{1,2} = \\dfrac{\\sigma_x}{2} \\pm \\sqrt{\\left(\\dfrac{\\sigma_x}{2}\\right)^2 + \\tau_{xy}^2} \\qquad (\\sigma_y = 0 \\text{ on free surface})',
        intuitionFa: 'پیدا کردن نقطه $K$ یعنی پرسیدن این سؤال ساده: «کدام گوشه قطعه هم دارد زیر فشار/کشش خمشی له می‌شود و هم پیکان پیچش و برش در آن هم‌سو هستند؟»',
        intuitionEn: 'Finding critical point $K$ simply asks: where on the perimeter do bending tension/compression and parallel shear arrows reinforce each other most strongly?',
      },
    ],
    workedExample: {
      titleFa: 'مثال: تحلیل نقطه بحرانی میله تحت فشار، خمش و پیچش همزمان',
      titleEn: 'Worked Example: Combined Compression, Bending & Torsion',
      givenFa:
        'در نقطه بحرانی $K$ روی سطح بیرونی یک میله توپر به قطر $d = 50\\text{ mm}$ ($A=1963.5\\text{ mm}^2, I=3.068\\times 10^5\\text{ mm}^4, J=6.136\\times 10^5\\text{ mm}^4$)، بارهای $N = -40\\text{ kN}$ (فشار)، $M = 1.2\\text{ kN}\\cdot\\text{m}$ (کشش در $K$) و $T = 1.5\\text{ kN}\\cdot\\text{m}$ ($V \\approx 0$ در $K$) عمل می‌کنند. $\\sigma_1, \\sigma_2, \\tau_{\\max}$ را بیابید.',
      givenEn:
        'At critical outer point $K$ on a $d=50\\text{ mm}$ solid shaft, internal resultants are $N = -40\\text{ kN}$, $M = 1.2\\text{ kN}\\cdot\\text{m}$ (tension at $K$), and $T = 1.5\\text{ kN}\\cdot\\text{m}$. Find $\\sigma_1, \\sigma_2, \\tau_{\\max}$.',
      stepsFa: [
        'تنش نرمال ترکیبی در $K$: $\\sigma_x = -\\dfrac{40{,}000}{1963.5} + \\dfrac{(1.2\\times 10^6)(25)}{3.068\\times 10^5} = -20.37 + 97.78 = +77.41\\text{ MPa}$.',
        'تنش برشی پیچشی در $K$: $\\tau_{xy} = \\dfrac{(1.5\\times 10^6)(25)}{6.136\\times 10^5} = 61.11\\text{ MPa}$ (با $\\sigma_y = 0$).',
        'دایره مور ($C = 77.41/2 = 38.71\\text{ MPa}$): $R = \\sqrt{(38.71)^2 + (61.11)^2} = 72.34\\text{ MPa}$.',
        'تنش‌های اصلی: $\\sigma_1 = 38.71 + 72.34 = +111.1\\text{ MPa}$ و $\\sigma_2 = 38.71 - 72.34 = -33.6\\text{ MPa}$ و $\\tau_{\\max} = 72.34\\text{ MPa}$.',
      ],
      stepsEn: [
        'Combined normal stress at $K$: $\\sigma_x = -20.37 + 97.78 = +77.41\\text{ MPa}$.',
        'Torsional shear at $K$: $\\tau_{xy} = 61.11\\text{ MPa}$ ($\\sigma_y = 0$).',
        'Mohr radius: $R = \\sqrt{38.71^2 + 61.11^2} = 72.34\\text{ MPa}$.',
        'Principal stresses: $\\sigma_1 = +111.1\\text{ MPa}$, $\\sigma_2 = -33.6\\text{ MPa}$, $\\tau_{\\max} = 72.34\\text{ MPa}$.',
      ],
      resultFa: '$\\sigma_1 = +111.1\\text{ MPa}$، $\\sigma_2 = -33.6\\text{ MPa}$ و $\\tau_{\\max} = 72.34\\text{ MPa}$.',
      resultEn: '$\\sigma_1 = +111.1\\text{ MPa}$, $\\sigma_2 = -33.6\\text{ MPa}$, $\\tau_{\\max} = 72.34\\text{ MPa}$.',
    },
  },

  ch16: {
    parameters: [
      {
        symbol: 'A_i \\; , \\; (\\tilde{x}_i, \\tilde{y}_i)',
        nameFa: 'مساحت و مرکز سطح جزء iام',
        nameEn: 'Sub-Shape Area & Local Centroid',
        unit: 'mm² , mm',
        roleFa: 'مساحت و مختصات مرکز هر مستطیل، مثلث یا دایره ساده. برای حفره‌ها و سوراخ‌ها مساحت منفی ($-A_i$) قرار می‌دهیم.',
        roleEn: 'Area and local centroid of each elementary sub-shape (using negative $A_i$ for cutouts/holes).',
      },
      {
        symbol: '\\bar{x} \\; , \\; \\bar{y}',
        nameFa: 'مختصات مرکز سطح کل مقطع',
        nameEn: 'Composite Centroid Coordinates',
        unit: 'mm',
        roleFa: 'مرکز جرم هندسی مقطع مرکب که تمام محورهای خمش متعارف از آن عبور می‌کنند.',
        roleEn: 'Geometric center of the built-up cross-section.',
      },
      {
        symbol: 'I_x \\; , \\; I_y',
        nameFa: 'ممان اینرسی سطح حول محورهای x و y',
        nameEn: 'Moments of Inertia (x, y)',
        unit: 'mm⁴ , m⁴',
        roleFa: 'انتگرال $\\int y^2 dA$ و $\\int x^2 dA$ که سختی خمشی حول محور افقی و عمودی را نشان می‌دهند و همواره مثبت‌اند.',
        roleEn: 'Always-positive second moments of area ($\\int y^2 dA$, $\\int x^2 dA$) quantifying flexural resistance.',
      },
      {
        symbol: 'I_{xy}',
        nameFa: 'حاصل‌ضرب اینرسی',
        nameEn: 'Product of Inertia',
        unit: 'mm⁴ (می‌تواند مثبت، منفی یا صفر باشد)',
        roleFa: 'انتگرال $\\int xy\\,dA$ که میزان عدم تقارن مقطع را نشان می‌دهد. در مقاطع دارای محور تقارن دقیقاً صفر است، اما در نبشی L یا ناودانی Z غیرصفر است.',
        roleEn: 'Asymmetry integral $\\int xy\\,dA$ (can be $+$, $-$, or $0$). Vanishes along symmetry axes; non-zero for L-angles and Z-shapes.',
      },
      {
        symbol: 'I_1 \\; , \\; I_2',
        nameFa: 'ممان‌های اینرسی اصلی ماکزیمم و مینیمم',
        nameEn: 'Principal Moments of Inertia',
        unit: 'mm⁴',
        roleFa: 'بیشترین ($I_1$) و کمترین ($I_2$) مقاومت خمشی مقطع که با چرخش به محورهای اصلی ($I_{xy\'} = 0$) به دست می‌آیند. ستون‌ها همیشه حول محور ضعیف ($I_2$) کمانش می‌کنند!',
        roleEn: 'Maximum ($I_1$) and minimum ($I_2$) flexural inertias along principal axes where $I_{xy\'} = 0$. Columns buckle about $I_2$.',
      },
    ],
    lessons: [
      {
        titleFa: '۱. روش جدول‌سازی مرکز سطح و قضیه محورهای موازی',
        titleEn: '1. Tabular Centroids & Parallel-Axis Theorem',
        bodyFa:
          'برای جلوگیری از اشتباه محاسباتی در مقاطع مرکب، شکل را به اجزای استاندارد تقسیم کرده و حتماً یک جدول ۵ ستونه ($A_i, \\tilde{y}_i, A_i\\tilde{y}_i, \\bar{I}_i, A_i d_i^2$) بسازید. دقت کنید برای حفره دایره‌ای یا بریدگی مستطیلی، هم $A_i$ و هم $\\bar{I}_i$ باید با علامت منفی وارد جدول شوند!\nدر حاصل‌ضرب اینرسی $I_{xy} = \\sum(\\bar{I}_{xy,i} + A_i d_{xi} d_{yi})$، علامت مثبت و منفی فواصل $d_{xi} = \\tilde{x}_i - \\bar{x}$ و $d_{yi} = \\tilde{y}_i - \\bar{y}$ را هرگز بدون علامت نگذارید.',
        bodyEn:
          'Tabulate every sub-shape ($A_i, \\tilde{x}_i, \\tilde{y}_i$) with negative values for cutouts. For product of inertia $I_{xy} = \\sum(\\bar{I}_{xy,i} + A_i d_{xi} d_{yi})$, retain exact signed offsets $d_{xi} = \\tilde{x}_i - \\bar{x}$ and $d_{yi} = \\tilde{y}_i - \\bar{y}$.',
        formula: 'I_x = \\sum(\\bar{I}_{x,i} + A_i d_{yi}^2) \\quad , \\quad I_{xy} = \\sum(\\bar{I}_{xy,i} + A_i d_{xi} d_{yi})',
        intuitionFa: 'دایره مور ممان اینرسی دقیقاً هم‌شکل دایره مور تنش است؛ فقط به جای $(\\sigma_x, \\sigma_y, \\tau_{xy})$ مقادیر $(I_x, I_y, I_{xy})$ را قرار می‌دهید!',
        intuitionEn: 'Mohr’s circle for moments of inertia uses identical math to stress—simply swap $(\\sigma_x, \\sigma_y, \\tau_{xy}) \\to (I_x, I_y, I_{xy})$.',
      },
      {
        titleFa: '۲. محورهای اصلی ممان اینرسی ($I_1, I_2$) و کاربرد در کمانش ستون‌ها',
        titleEn: '2. Principal Moments of Inertia & Column Buckling Direction',
        bodyFa:
          'هنگامی که مقطع نامتقارن است (مثل نبشی L)، خمش حول محور افقی $x$ باعث انحراف جانبی تیر نیز می‌شود چون $I_{xy} \\ne 0$. با چرخاندن دستگاه مختصات به اندازه $\\theta_p$ روی دایره مور ممان اینرسی، به «محورهای اصلی» می‌رسیم که در آن حاصل‌ضرب اینرسی صفر شده و ممان‌های اینرسی به ماکزیمم ($I_1$) و مینیمم ($I_2$) می‌رسند.\nنکته حیاتی در طراحی ستون‌ها: هر ستونی همیشه حول ضعیف‌ترین محور خودش یعنی محور متناظر با **کمینه ممان اینرسی ($I_{\\min} = I_2$)** کمانش می‌کند!',
        bodyEn:
          'When $I_{xy} \\ne 0$ (such as L-angles or Z-channels), bending about a horizontal axis also induces sideways deflection. Rotating coordinates by $\\theta_p$ via Mohr’s circle of inertia zeroes out $I_{xy\'}$ and reveals maximum ($I_1$) and minimum ($I_2$) principal inertias. Crucially, slender columns always buckle about their weakest principal axis $I_{\\min} = I_2$.',
        formula: 'I_{1,2} = \\dfrac{I_x + I_y}{2} \\pm \\sqrt{\\left(\\dfrac{I_x - I_y}{2}\\right)^2 + I_{xy}^2} \\quad , \\quad \\tan(2\\theta_p) = \\dfrac{-2 I_{xy}}{I_x - I_y}',
        intuitionFa: 'یک خط‌کش فلزی باریک را بین دو دست فشار دهید: همیشه در راستای ضخامت نازک‌تر (حول محور ضعیف $I_2$) خم می‌شود، نه در راستای پهنای آن ($I_1$).',
        intuitionEn: 'Compress a flat plastic ruler from its ends—it always bows sideways perpendicular to its flat face (about minimum inertia $I_2$).',
      },
    ],
    workedExample: {
      titleFa: 'مثال: یافتن ممان‌های اینرسی اصلی از (I_x, I_y, I_xy)',
      titleEn: 'Worked Example: Principal Moments of Inertia via Mohr’s Circle',
      givenFa:
        'برای یک نبشی نامتقارن حول مرکز سطح آن مقادیر $I_x = 120\\times 10^4\\text{ mm}^4$، $I_y = 60\\times 10^4\\text{ mm}^4$ و $I_{xy} = -40\\times 10^4\\text{ mm}^4$ به دست آمده است. $I_1, I_2$ و زاویه محور اصلی را بیابید.',
      givenEn:
        'An L-angle has centroidal $I_x = 120\\times 10^4\\text{ mm}^4$, $I_y = 60\\times 10^4\\text{ mm}^4$, and $I_{xy} = -40\\times 10^4\\text{ mm}^4$. Find $I_1, I_2$, and $\\theta_p$.',
      stepsFa: [
        'مرکز دایره مور: $I_{\\text{avg}} = \\dfrac{120 + 60}{2} = 90\\times 10^4\\text{ mm}^4$.',
        'شعاع دایره: $R = \\sqrt{\\left(\\dfrac{120 - 60}{2}\\right)^2 + (-40)^2}\\times 10^4 = \\sqrt{30^2 + 40^2}\\times 10^4 = 50\\times 10^4\\text{ mm}^4$.',
        'ممان‌های اینرسی اصلی: $I_1 = (90 + 50)\\times 10^4 = 140\\times 10^4\\text{ mm}^4$ و $I_2 = (90 - 50)\\times 10^4 = 40\\times 10^4\\text{ mm}^4$.',
        'زاویه چرخش محورهای اصلی: $\\tan(2\\theta_p) = \\dfrac{-2 I_{xy}}{I_x - I_y} = \\dfrac{80}{60} \\Rightarrow 2\\theta_p = 53.13^\\circ \\Rightarrow \\theta_p = 26.57^\\circ$.',
      ],
      stepsEn: [
        'Center: $I_{\\text{avg}} = \\frac{120+60}{2} = 90\\times 10^4\\text{ mm}^4$.',
        'Radius: $R = \\sqrt{30^2 + (-40)^2}\\times 10^4 = 50\\times 10^4\\text{ mm}^4$.',
        'Principal inertias: $I_1 = 140\\times 10^4\\text{ mm}^4$, $I_2 = 40\\times 10^4\\text{ mm}^4$.',
        'Principal axis angle: $\\theta_p = 26.57^\\circ$.',
      ],
      resultFa: '$I_1 = 1.40\\times 10^6\\text{ mm}^4$، $I_2 = 0.40\\times 10^6\\text{ mm}^4$ (محور ضعیف در $\\theta_p = 26.57^\\circ$).',
      resultEn: '$I_1 = 1.40\\times 10^6\\text{ mm}^4$, $I_2 = 0.40\\times 10^6\\text{ mm}^4$ at $\\theta_p = 26.57^\\circ$.',
    },
  },
};
