import type { StandardUniversityLesson } from '../university_lessons_types';

/**
 * Phase 5 Reference-Grade Chapters 3 & 4 of Civil Engineering Fluid Mechanics (CE-801).
 * Strictly complies with the 7-part pedagogical contract (FLUID_SEVEN_PART_TEMPLATE),
 * primary SI metric units, explicit "داده آموزشی فرضی" labeling on synthetic datasets,
 * and strict KaTeX / Faculty 8 academic verification rules.
 */
export const FLUIDS_CH03_04_LESSONS: Record<string, StandardUniversityLesson> = {
  fm_ch03: {
    subtopicId: 'fm_ch03',
    facultyId: 'fac08',
    code: 'FM-03',
    titleFa: 'فصل ۳: استاتیک سیالات، فشارسنجی، نیروهای هیدرواستاتیکی و شناوری',
    titleEn: 'Chapter 3: Fluid Statics, Manometry, Hydrostatic Forces & Buoyancy Stability',
    prerequisitesFa: [
      'فصل ۲ مکانیک سیالات (FM-02: وزن مخصوص $\\gamma$، چگالی نسبی $SG$ و فشار مطلق/گیج)',
      'استاتیک عمران (مرکز سطح، ممان اینرسی سطح $I_{xc}$ و تعادل گشتاور)',
    ],
    prerequisitesEn: [
      'Chapter 2 (FM-02: Specific weight $\\gamma$, specific gravity $SG$, absolute vs. gauge pressure)',
      'Civil Statics (area centroids, second moment of area $I_{xc}$, moment equilibrium)',
    ],
    learningObjectivesFa: [
      'قانون پاسکال و معادله هیدرواستاتیک $p = p_0 + \\gamma h$ را برای تحلیل مانومترهای Uشکل و تفاضلی چندسیاله اعمال کنید.',
      'برآیند نیروی هیدرواستاتیکی ($F_R = \\gamma h_c A$) و محل دقیق مرکز فشار ($y_p = y_c + I_{xc}/(y_c A)$) را روی دریچه‌های مستغرق قائم و مایل محاسبه کنید.',
      'مؤلفه‌های افقی و قائم نیروی هیدرواستاتیکی روی سطوح منحنی (دریچه قطاعی و استوانه‌ای) و خط اثر برآیند را تعیین کنید.',
      'نیروی شناوری ارشمیدس و پایداری چرخشی سازه‌های شناور (صندوقه بتنی و پانتون) را با ارتفاع متاسنتریک ($GM > 0$) کنترل کنید.',
    ],
    learningObjectivesEn: [
      'Apply Pascal’s law and $p = p_0 + \\gamma h$ to solve multi-fluid U-tube and differential manometers.',
      'Compute resultant hydrostatic force ($F_R = \\gamma h_c A$) and exact center of pressure ($y_p = y_c + I_{xc}/(y_c A)$) on plane submerged gates.',
      'Resolve horizontal and vertical hydrostatic force components on curved radial/cylindrical gates.',
      'Verify Archimedes buoyancy and metacentric roll stability ($GM = I/V_{\\text{sub}} - BG > 0$) for floating caissons.',
    ],
    introductionFa:
      'پیش از آنکه قطره‌ای آب از روی سرریز یا داخل خط لوله حرکت کند، مهندس عمران باید بتواند دیوار حائل مخزن بتنی، دریچه کشویی سد، دریچه قطاعی سرریز و صندوقه شناور پایه پل را در برابر فشار عظیم آب ساکن ایمن طراحی کند. یک اشتباه کوچک — مانند اعمال نیروی آب در «مرکز سطح» دریچه به جای «مرکز فشار» پایین‌تر از آن — گشتاور واژگونی و نیروی جک بازکننده دریچه را دست‌کم می‌گیرد. این فصل تمام ابزارهای دقیق استاتیک سیالات را از مانومتری تا پایداری شناوری در سیستم SI یکپارچه می‌کند.',
    introductionEn:
      'Before water ever flows, civil engineers must safely design dam faces, submerged sluice gates, radial spillway gates, and floating bridge caissons against static hydrostatic pressure. Placing the resultant force at the area centroid instead of the deeper center of pressure underestimates overturning moments. This chapter masters manometry, plane and curved hydrostatic forces, and buoyancy stability in SI.',
    conceptualExplanationFa: [
      '۱. قانون پاسکال و توزیع خطی فشار با عمق: در سیال ساکن ($\\tau = 0$)، فشار در یک نقطه در تمام جهات برابر است (همسانگردی) و فقط با تراز قائم تغییر می‌کند ($dp/dz = -\\gamma$). در مایع تراکم‌ناپذیر با وزن مخصوص ثابت، فشار به‌طور خطی با عمق $h$ افزایش می‌یابد: $p = p_0 + \\gamma h$. نکته کلیدی مانومتر: در هر سیال پیوسته و ساکن، نقاط هم‌تراز دقیقاً هم‌فشارند.',
      '۲. نیروی هیدرواستاتیکی روی سطوح مسطح و چرا $y_p > y_c$ است؟ نیروی کل وارد بر هر سطح مسطح مستغرق برابر است با فشار در مرکز سطح ضربدر مساحت ($F_R = \\gamma h_c A$). اما چون فشار در نیمه پایینی دریچه بزرگ‌تر از نیمه بالایی است، نقطه اثر برآیند (مرکز فشار $P$) همواره پایین‌تر از مرکز سطح ($C$) قرار می‌گیرد: $y_p = y_c + \\frac{I_{xc}}{y_c A}$. فقط وقتی دریچه کاملاً افقی باشد یا عمق به بی‌نهایت میل کند، $P$ بر $C$ منطبق می‌شود.',
      '۳. سطوح منحنی (دریچه قطاعی و استوانه‌ای): به جای انتگرال‌گیری دشوار روی منحنی، از تعادل بلوک آب مجاور سطح استفاده می‌کنیم: مؤلفه افقی $F_H$ دقیقاً برابر نیروی هیدرواستاتیکی روی تصویر قائم منحنی است، و مؤلفه قائم $F_V$ دقیقاً برابر وزن ستون واقعی یا فرضی آبِ بالای سطح منحنی تا تراز سطح آزاد است. در سطوح استوانه‌ای دایره‌ای، چون هر نیروی فشار شعاعی و عمود بر کمان است، خط اثر برآیند $F_R$ همیشه از مرکز قوس می‌گذرد!',
      '۴. شناوری و پایداری متاسنتریک: نیروی شناوری $F_B = \\gamma V_{\\text{sub}}$ از مرکز حجم بخش مستغرق (مرکز شناوری $B$) به سمت بالا اثر می‌کند. برای جسم کاملاً مستغرق، پایداری ایجاب می‌کند $B$ بالاتر از مرکز جرم $G$ باشد؛ اما برای جسم شناور (مثل صندوقه بتنی پل)، حتی اگر $G$ بالاتر از $B$ باشد، به دلیل جابه‌جایی جانبی $B$ هنگام کج شدن، تا وقتی ارتفاع متاسنتریک $GM = \\frac{I_{\\min}}{V_{\\text{sub}}} - BG > 0$ باشد، سازه پایدار می‌ماند.',
    ],
    conceptualExplanationEn: [
      '1. Pascal’s Law & Hydrostatic Variation: Static fluids have $\\tau = 0$, isotropic pressure at any point, and linear pressure growth with depth $p = p_0 + \\gamma h$. Equal elevation inside a single continuous static fluid implies equal pressure.',
      '2. Plane Surfaces & Center of Pressure: Resultant force equals centroidal pressure times area ($F_R = \\gamma h_c A$). Because pressure intensifies downward, the center of pressure always sits below the centroid: $y_p = y_c + I_{xc}/(y_c A)$.',
      '3. Curved Surfaces: Decompose into $F_H$ (hydrostatic force on vertical projection) and $F_V$ (weight of real or imaginary fluid column above the arc to the free surface). On circular cylindrical gates, all pressure normals pass through the arc center.',
      '4. Buoyancy & Metacentric Stability: Archimedes buoyancy $F_B = \\gamma V_{\\text{sub}}$ acts through the submerged centroid $B$. Floating caissons remain roll-stable whenever $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$.',
    ],
    definitions: [
      {
        termFa: 'قانون پاسکال (Pascal’s Law)',
        termEn: 'Pascal’s Law',
        defFa: 'در سیال ساکن، فشار در هر نقطه یک کمیت اسکالر همسانگرد است (مستقل از جهت صفحه) و تغییر فشار در یک نقطه بدون کاهش به تمام نقاط سیال محصور منتقل می‌شود.',
        defEn: 'Pressure at a point in a static fluid is isotropic (direction-independent), and pressure changes transmit undiminished through an enclosed incompressible fluid.',
      },
      {
        termFa: 'مرکز فشار ($P$ یا $y_p$)',
        termEn: 'Center of Pressure ($y_p$)',
        defFa: 'نقطه اثر برآیند نیروی هیدرواستاتیکی روی سطح مستغرق که به دلیل افزایش خطی فشار با عمق، در سطوح غیر افقی همواره پایین‌تر از مرکز سطح $C$ است.',
        defEn: 'Point of action of the resultant hydrostatic force on a submerged plane, always lying below the geometric centroid $C$ for non-horizontal planes.',
      },
      {
        termFa: 'منشور فشار (Pressure Prism)',
        termEn: 'Pressure Prism',
        defFa: 'حجم هندسی شکل‌گرفته از توزیع فشار روی یک سطح مسطح؛ حجم منشور برابر $F_R$ و مرکز حجم آن تعیین‌کننده مرکز فشار است (در دیواره قائم با آب هم‌تراز تاج، در $2H/3$ از سطح آب).',
        defEn: 'Geometric volume of the pressure distribution over a plane wall; its volume equals $F_R$ and its centroid locates the center of pressure.',
      },
      {
        termFa: 'ارتفاع متاسنتریک ($GM$)',
        termEn: 'Metacentric Height ($GM$)',
        defFa: 'فاصله میان مرکز جرم $G$ و متاسنتر $M$ در اجسام شناور ($GM = BM - BG$)؛ شرط پایداری در برابر واژگونی زاویه‌های کوچک، $GM > 0$ است.',
        defEn: 'Distance from center of gravity $G$ to metacenter $M$ ($GM = I/V_{\\text{sub}} - BG$); $GM > 0$ guarantees small-angle floating stability.',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون هیدرواستاتیک و مانومتر تفاضلی',
        nameEn: 'Hydrostatic Pressure Law & Differential Manometer',
        latex: '\\frac{dp}{dz} = -\\gamma,\\qquad p = p_0 + \\gamma h,\\qquad \\Delta p = \\gamma_w\\,(SG_m - 1)\\,h_m',
        symbolsFa: '$z$: ارتفاع قائم رو به بالا ($\\text{m}$)، $h$: عمق از سطح آزاد ($\\text{m}$)، $SG_m$: چگالی نسبی سیال مانومتر، $h_m$: اختلاف ارتفاع دو شاخه مانومتر ($\\text{m}$).',
        symbolsEn: '$z$: upward elevation, $h$: depth below free surface, $SG_m$: manometer fluid specific gravity, $h_m$: manometer deflection ($\\text{m}$).',
      },
      {
        nameFa: 'برآیند نیروی هیدرواستاتیکی و مرکز فشار روی سطح مسطح مایل',
        nameEn: 'Resultant Force & Center of Pressure on Inclined Plane Gate',
        latex: 'F_R = \\gamma\\,h_c\\,A,\\qquad y_p = y_c + \\frac{I_{xc}}{y_c\\,A},\\qquad h_c = y_c\\sin\\theta',
        symbolsFa: '$h_c$: عمق قائم مرکز سطح ($\\text{m}$)، $y_c$: فاصله مرکز سطح تا سطح آزاد در امتداد صفحه ($\\text{m}$)، $I_{xc}$: ممان اینرسی حول محور افقی مرکزی ($\\text{m}^4$)، $A$: مساحت دریچه ($\\text{m}^2$).',
        symbolsEn: '$h_c$: vertical centroid depth, $y_c$: inclined distance to centroid, $I_{xc}$: centroidal second moment of area ($\\text{m}^4$), $A$: gate area.',
      },
      {
        nameFa: 'نیروی سطح منحنی، شناوری ارشمیدس و پایداری متاسنتریک',
        nameEn: 'Curved Surface Resultant, Buoyancy & Metacentric Stability',
        latex: 'F_R = \\sqrt{F_H^2 + F_V^2},\\qquad F_B = \\gamma\\,V_{\\text{sub}},\\qquad GM = \\frac{I_{\\min}}{V_{\\text{sub}}} - BG > 0',
        symbolsFa: '$F_H$: نیروی افقی روی تصویر قائم، $F_V$: وزن ستون سیال بالای قوس، $V_{\\text{sub}}$: حجم بخش مستغرق ($\\text{m}^3$)، $I_{\\min}$: کمترین ممان اینرسی مقطع خط آبخور ($\\text{m}^4$).',
        symbolsEn: '$F_H$: horizontal projection force, $F_V$: vertical fluid-column weight, $V_{\\text{sub}}$: displaced volume, $I_{\\min}$: minimum waterplane inertia.',
      },
    ],
    units: [
      {
        quantityFa: 'برآیند نیروی هیدرواستاتیکی ($F_R$)',
        quantityEn: 'Hydrostatic Resultant ($F_R$)',
        siUnit: 'kN · MN',
        noteFa: 'در صورت استفاده از $\\gamma = 9.81\\;\\text{kN/m}^3$ و ابعاد به متر، $F_R$ مستقیماً به $\\text{kN}$ به دست می‌آید',
        noteEn: 'Using $\\gamma = 9.81\\;\\text{kN/m}^3$ and meters yields $F_R$ directly in $\\text{kN}$',
      },
      {
        quantityFa: 'ممان اینرسی سطح ($I_{xc}$)',
        quantityEn: 'Second Moment of Area ($I_{xc}$)',
        siUnit: 'm⁴',
        noteFa: 'مستطیل: $bL^3/12$، دایره: $\\pi R^4/4$، مثلث: $bh^3/36$ (همواره حول محور مرکزی افقی)',
        noteEn: 'Rectangle $bL^3/12$, circle $\\pi R^4/4$, triangle $bh^3/36$ about centroidal axis',
      },
      {
        quantityFa: 'ارتفاع متاسنتریک ($GM, BM, BG$)',
        quantityEn: 'Metacentric Heights ($GM, BM, BG$)',
        siUnit: 'm',
        noteFa: '$GM > 0$ پایدار، $GM = 0$ خنثی، $GM < 0$ ناپایدار (واژگونی)',
        noteEn: '$GM > 0$ stable, $GM = 0$ neutral, $GM < 0$ unstable (capsizes)',
      },
    ],
    workedExample: {
      titleFa: 'مثال اصلی (چندمرحله‌ای عمران — داده آموزشی فرضی): نیروی هیدرواستاتیکی و مرکز فشار روی دریچه مستغرق مایل',
      titleEn: 'Primary Civil Example (Hypothetical Educational Data): Inclined Submerged Rectangular Sluice Gate',
      givenFa:
        '(داده آموزشی فرضی) یک دریچه مستطیلی مستغرق به عرض $b = 2.0\\;\\text{m}$ و طول مایل $L = 3.0\\;\\text{m}$ روی دیواره بتنی با زاویه $\\theta = 60^\\circ$ نسبت به افق نصب شده است. لبه بالایی دریچه در عمق قائم $d_1 = 1.50\\;\\text{m}$ زیر سطح آزاد آب ($\\gamma = 9.81\\;\\text{kN/m}^3$) قرار دارد. (الف) نیروی برآیند $F_R$ و (ب) موقعیت دقیق مرکز فشار $y_p$ در امتداد دیواره مایل را بیابید.',
      givenEn:
        '(Hypothetical educational data) A submerged rectangular gate ($b = 2.0\\;\\text{m}$, inclined length $L = 3.0\\;\\text{m}$) rests on a $60^\\circ$ wall with its top edge $d_1 = 1.50\\;\\text{m}$ vertically below free water ($\\gamma = 9.81\\;\\text{kN/m}^3$). Find (a) resultant force $F_R$ and (b) inclined center-of-pressure coordinate $y_p$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه مساحت دریچه، عمق قائم مرکز سطح ($h_c$) و فاصله مایل آن از سطح آزاد ($y_c$):',
          en: 'Step 1 — Compute gate area $A$, centroid vertical depth $h_c$, and inclined distance $y_c$:',
          latex: 'A = bL = 2.0 \\times 3.0 = 6.00\\;\\text{m}^2,\\quad h_c = 1.50 + \\frac{3.0}{2}\\sin 60^\\circ = 2.799\\;\\text{m},\\quad y_c = \\frac{h_c}{\\sin 60^\\circ} = 3.232\\;\\text{m}',
        },
        {
          fa: 'گام ۲ — محاسبه برآیند نیروی هیدرواستاتیکی $F_R$ عمود بر دریچه:',
          en: 'Step 2 — Compute resultant hydrostatic force $F_R$ normal to the gate:',
          latex: 'F_R = \\gamma\\,h_c\\,A = 9.81 \\times 2.799 \\times 6.00 = 164.75\\;\\text{kN}',
        },
        {
          fa: 'گام ۳ — محاسبه ممان اینرسی مرکزی $I_{xc}$ و مختصه مرکز فشار $y_p$:',
          en: 'Step 3 — Compute centroidal $I_{xc}$ and center of pressure $y_p$:',
          latex: 'I_{xc} = \\frac{b L^3}{12} = \\frac{2.0(3.0)^3}{12} = 4.50\\;\\text{m}^4 \\implies y_p = 3.232 + \\frac{4.50}{3.232 \\times 6.00} = 3.232 + 0.232 = 3.464\\;\\text{m}',
        },
      ],
      answerFa:
        'نیروی برآیند $F_R = 164.75\\;\\text{kN}$ عمود بر دریچه بوده و در فاصله $y_p = 3.464\\;\\text{m}$ از سطح آزاد در امتداد شیب (یعنی $0.232\\;\\text{m}$ پایین‌تر از مرکز سطح دریچه) اثر می‌کند. کنترل معقول بودن: $y_p > y_c$ و فاصله از لبه بالایی $3.464 - (1.50/\\sin 60^\\circ) = 1.732\\;\\text{m}$ است که در نیمه پایینی طول $3\\;\\text{m}$ دریچه قرار دارد.',
      answerEn:
        '$F_R = 164.75\\;\\text{kN}$ acts perpendicular to the gate at $y_p = 3.464\\;\\text{m}$ along the incline ($0.232\\;\\text{m}$ below centroid $C$, squarely inside the lower half of the $3\\;\\text{m}$ gate).',
    },
    diagramType: 'water_fm_ch03_hydrostatics',
    diagramCaptionFa:
      'توزیع ذوزنقه‌ای فشار هیدرواستاتیکی روی دریچه مستغرق مایل: نمایش عمق مرکز سطح $h_c = y_c\\sin\\theta$ و قرارگیری همیشگی مرکز فشار $P$ پایین‌تر از مرکز سطح $C$.',
    diagramCaptionEn:
      'Trapezoidal hydrostatic pressure distribution on an inclined submerged gate showing centroid $C$ and deeper center of pressure $P$ ($y_p > y_c$).',
    commonMistakesFa: [
      'جایگذاری عمق قائم $h_c$ به جای فاصله مایل $y_c$ در مخرج رابطه $y_p = y_c + I_{xc}/(y_c A)$ برای دریچه‌های شیب‌دار!',
      'فراموش کردن اینکه اگر فشار بالای سطح آب اتمسفریک (گیج صفر) نباشد و مخزن تحت فشار بسته باشد، باید فشار بالای مایع را با ارتفاع معادل $h_0 = p_0/\\gamma$ به سطح آزاد فرضی تبدیل کرد.',
      'محاسبه $F_R$ با فرض قرارگیری در وسط ارتفاع دریچه (مرکز سطح $C$) و ایجاد خطای خطرناک در محاسبه نیروی بازکننده لولا یا گشتاور واژگونی.',
      'اشتباه در انتخاب محور ممان اینرسی پایداری شناوری: برای واژگونی (Roll) صندوقه مستطیلی، باید از کوچک‌ترین ممان اینرسی خط آبخور ($I_{\\min} = L B^3/12$ که $B < L$) استفاده کرد نه $B L^3/12$!',
    ],
    commonMistakesEn: [
      'Plugging vertical depth $h_c$ instead of inclined coordinate $y_c$ into $y_p = y_c + I_{xc}/(y_c A)$ for sloped gates.',
      'Ignoring enclosed tank headspace pressure $p_0 \\neq 0$ instead of converting it to an equivalent free-surface offset $h_0 = p_0/\\gamma$.',
      'Applying $F_R$ at the area centroid $C$ instead of $P$, underestimating hinge moments.',
      'Using the larger waterplane inertia $B L^3/12$ instead of the critical minimum roll inertia $L B^3/12$ in $GM$ stability checks.',
    ],
    practicalNotesFa: [
      'برای هر دیواره قائم مستطیلی که آب تا لبه بالای آن می‌رسد، روش سریع منشور فشار مثلثی می‌دهد: $F_R = \\frac{1}{2}\\gamma b H^2$ در ارتفاع $H/3$ از کف (یعنی $2H/3$ از سطح آب).',
      'می‌توانید همین محاسبه دریچه مستغرق و پایداری متاسنتریک را به‌صورت زنده در آزمایشگاه تعاملی استودیوی سیالات (تب دریچه و شناوری) آزمایش کنید.',
    ],
    practicalNotesEn: [
      'For any vertical rectangular wall with water flush to its top, the triangular pressure prism directly gives $F_R = \\frac{1}{2}\\gamma b H^2$ acting $H/3$ above the base.',
      'Test live inclined gates and floating caissons directly inside the Fluid Mechanics Interactive Studio (Gate & Buoyancy tab).',
    ],
    exercises: [
      {
        id: 'fm_ch03_ex1',
        questionFa:
          '(داده آموزشی فرضی) دیواره قائم یک مخزن ذخیره آب بتنی به عرض $b = 5.0\\;\\text{m}$ تا ارتفاع $H = 4.0\\;\\text{m}$ پر از آب ($\\gamma = 9.81\\;\\text{kN/m}^3$) است. نیروی کل آب بر دیواره و گشتاور واژگونی حول پاشنه کف مخزن را بیابید.',
        questionEn:
          '(Hypothetical data) A vertical rectangular concrete tank wall ($b = 5.0\\;\\text{m}$) holds $H = 4.0\\;\\text{m}$ of water ($\\gamma = 9.81\\;\\text{kN/m}^3$). Find total hydrostatic force and overturning moment about the base.',
        solutionFa:
          'نیروی کل $F_R = \\frac{1}{2}\\gamma b H^2 = 0.5 \\times 9.81 \\times 5.0 \\times 16 = 392.4\\;\\text{kN}$ بوده و در ارتفاع $H/3 = 1.333\\;\\text{m}$ از کف اثر می‌کند؛ پس گشتاور واژگونی $M_O = 392.4 \\times (4/3) = 523.2\\;\\text{kN}\\cdot\\text{m}$ است.',
        solutionEn:
          '$F_R = 0.5(9.81)(5)(4^2) = 392.4\\;\\text{kN}$ acting at $H/3 = 1.333\\;\\text{m}$ above base, giving $M_O = 523.2\\;\\text{kN}\\cdot\\text{m}$.',
        solutionLatex: 'F_R = \\frac{1}{2}(9.81)(5)(4^2) = 392.4\\;\\text{kN},\\qquad M_O = F_R\\frac{H}{3} = 523.2\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'fm_ch03_ex2',
        questionFa:
          '(داده آموزشی فرضی) یک مانومتر تفاضلی Uشکل با مایع سنجش $SG = 1.80$ به دو نقطه هم‌تراز در یک خط لوله آب متصل است و اختلاف ارتفاع دو شاخه $h_m = 0.40\\;\\text{m}$ قرائت می‌شود. اختلاف فشار $\\Delta p$ بین دو نقطه چقدر است؟',
        questionEn:
          '(Hypothetical data) A differential U-tube manometer ($SG = 1.80$) connected across two equal-elevation taps in a water pipe reads $h_m = 0.40\\;\\text{m}$. Find $\\Delta p$.',
        solutionFa:
          'از رابطه مانومتر تفاضلی داریم: $\\Delta p = \\gamma_w (SG - 1) h_m = 9.81 \\times (1.80 - 1) \\times 0.40 = 3.14\\;\\text{kPa}$.',
        solutionEn:
          '$\\Delta p = \\gamma_w (SG - 1) h_m = 9.81 \\times 0.80 \\times 0.40 = 3.14\\;\\text{kPa}$.',
        solutionLatex: '\\Delta p = 9.81(1.80 - 1)(0.40) = 3.14\\;\\text{kPa}',
      },
    ],
    summaryFa:
      'در استاتیک سیالات، فشار تنها تابع عمق است ($p = p_0 + \\gamma h$). نیروی روی سطوح مسطح از $F_R = \\gamma h_c A$ و محل اثر آن از $y_p = y_c + I_{xc}/(y_c A)$، نیروی سطوح منحنی از تجزیه به $F_H$ و $F_V$، و ایمنی واژگونی سازه‌های شناور از شرط ارتفاع متاسنتریک $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$ به دست می‌آید.',
    summaryEn:
      'In static fluids pressure varies solely with depth ($p = p_0 + \\gamma h$). Plane gate loads obey $F_R = \\gamma h_c A$ at $y_p = y_c + I_{xc}/(y_c A)$, curved gates split into $F_H$ and $F_V$, and floating structures require $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$.',
    references: [
      'Çengel, Y. A., & Cimbala, J. M. (2024). Fluid Mechanics: Fundamentals and Applications (5th Ed. SI), Ch. 3. McGraw Hill.',
      'Munson, B. R., et al. (2021). Fundamentals of Fluid Mechanics (9th Ed. SI), Ch. 2. Wiley.',
      'White, F. M., & Xue, H. (2021). Fluid Mechanics (9th Ed. SI), Ch. 2. McGraw Hill.',
    ],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'pipe_hydraulics',
    academicExt: {
      lastReviewedDate: '2026-12-16',
      reviewStatus: 'published',
      version: '2.0-fm-phase5',
      waterGroupId: 'group_a',
      standardDisclaimerFa:
        'مثال‌های دریچه، مانومتر و صندوقه شناور این فصل صرفاً با «داده آموزشی فرضی» برای یادگیری اصول هیدرواستاتیک تدوین شده‌اند و جایگزین طراحی سازه‌ای و هیدرولیکی پروژه نیستند.',
      standardDisclaimerEn:
        'Gate, manometer, and floating-caisson examples use hypothetical educational data for Fluid Statics instruction and do not replace project structural/hydraulic design.',
      beforeYouStartPrereqs: [
        {
          id: 'fm03_pre_inertia',
          conceptFa: 'ممان اینرسی سطح حول محور مرکزی ($I_{xc}$)',
          conceptEn: 'Centroidal Second Moment of Area ($I_{xc}$)',
          quickCheckFa: 'برای مستطیلی به عرض $b$ و ارتفاع $L$ در جهت شیب، ممان اینرسی حول محور افقی مرکزی کدام است؟',
          quickCheckEn: 'For a rectangle of width $b$ and sloped height $L$, what is $I_{xc}$?',
          remedialTitleFa: 'یادآوری سریع ممان اینرسی اشکال پایه',
          remedialTitleEn: 'Quick Second Moment Review',
          remedialBodyFa: 'ممان اینرسی مستطیل $bL^3/12$ (توان ۳ همیشه روی بُعدِ عمود بر محور افقی است!) و دایره $\\pi R^4/4$ است.',
          remedialBodyEn: 'Rectangle $I_{xc} = bL^3/12$ (cube the dimension perpendicular to the horizontal axis); circle $I_{xc} = \\pi R^4/4$.',
          remedialLatex: 'I_{xc,\\text{rect}} = \\frac{bL^3}{12},\\qquad I_{xc,\\text{circle}} = \\frac{\\pi R^4}{4}',
        },
        {
          id: 'fm03_pre_trig',
          conceptFa: 'رابطه عمق قائم $h_c$ و مختصه مایل $y_c$',
          conceptEn: 'Vertical Depth $h_c$ vs. Inclined Coordinate $y_c$',
          quickCheckFa: 'اگر صفحه با افق زاویه $\\theta = 30^\\circ$ بسازد و $h_c = 2\\;\\text{m}$ باشد، $y_c$ چقدر است؟',
          quickCheckEn: 'At wall angle $\\theta = 30^\\circ$ and $h_c = 2\\;\\text{m}$, find $y_c$.',
          remedialTitleFa: 'مثلث قائم‌الزاویه صفحه شیب‌دار',
          remedialTitleEn: 'Inclined Plane Right Triangle',
          remedialBodyFa: 'چون $h_c = y_c \\sin\\theta$ است، با $\\sin 30^\\circ = 0.5$ داریم $y_c = 2 / 0.5 = 4.0\\;\\text{m}$.',
          remedialBodyEn: 'Since $h_c = y_c \\sin\\theta$, $y_c = 2 / 0.5 = 4.0\\;\\text{m}$.',
          remedialLatex: 'h_c = y_c\\sin\\theta \\implies y_c = \\frac{h_c}{\\sin\\theta}',
        },
      ],
      beginnerOrientation: {
        whatAndWhyFa: 'استاتیک سیالات پایه طراحی ایمن تمام سازه‌های نگهدارنده آب ساکن — از مخزن بتنی پشت‌بام و استخر تا سدها، دریچه‌ها و پانتون‌های دریایی — است.',
        whatAndWhyEn: 'Fluid statics underpins the structural loading of every water-retaining tank, dam, sluice gate, and floating marine caisson.',
        whatEngineerDoesFa: 'مهندس عمران نیروهای هیدرواستاتیکی، گشتاور واژگونی دیواره، نیروی جک دریچه و ایمنی شناورسازی صندوقه‌های پل را با این فصل محاسبه می‌کند.',
        whatEngineerDoesEn: 'Civil engineers compute hydrostatic wall loads, overturning moments, gate hoist forces, and caisson roll stability.',
        humanProblemSolvedFa: 'جلوگیری از شکست دیوار مخازن، واژگونی سدهای وزنی و غرق شدن صندوقه‌های شناور در عملیات عمرانی آبی.',
        humanProblemSolvedEn: 'Preventing tank wall failures, gravity dam overturning, and floating caisson capsizing.',
        realProjectAppsFa: [
          'طراحی دیوار مخازن ذخیره آب بتنی و تصفیه‌خانه‌ها',
          'محاسبه نیروی جک و تکیه‌گاه دریچه‌های کشویی و قطاعی سدها',
          'کنترل شناوری و پایداری صندوقه‌های بتنی پل در حین حمل آبی',
        ],
        realProjectAppsEn: [
          'Hydrostatic loading on reinforced-concrete water storage tanks',
          'Sizing hinges and hoists on sluice and radial spillway gates',
          'Checking buoyancy and roll stability of floated-in bridge caissons',
        ],
        everydayExamplesFa: [
          'افزایش محسوس فشار روی پرده گوش هنگام شیرجه در عمق استخر ($p = \\gamma h$)',
          'شناور ماندن کشتی فولادی عظیم به دلیل جابه‌جا کردن حجم بزرگی از آب ($F_B = \\gamma V_{\\text{sub}}$)',
        ],
        everydayExamplesEn: [
          'Ear pressure increasing linearly with diving depth ($p = \\gamma h$)',
          'Steel ships floating by displacing a large water volume ($F_B = \\gamma V_{\\text{sub}}$)',
        ],
        foundationalTerms: [
          {
            termFa: 'فشار نسبی (Gauge) در برابر مطلق (Absolute)',
            termEn: 'Gauge vs. Absolute Pressure',
            defFa: 'در محاسبه نیروی خالص آب روی دیواره یک سد که پشت آن هوای آزاد است، فشار اتمسفر از دو طرف حذف می‌شود و استفاده از فشار گیج ($p = \\gamma h$) کاملاً دقیق و ساده‌تر است.',
            defEn: 'When atmospheric pressure acts on both the free surface and the dry back face of a gate, $p_{\\text{atm}}$ cancels and gauge pressure $p = \\gamma h$ gives the exact net load.',
          },
        ],
        mathPhysicsPrereqsFa: ['ممان اینرسی سطح از استاتیک', 'مثلثات پایه', 'تعادل گشتاور $\\sum M = 0$'],
        mathPhysicsPrereqsEn: ['Second moment of area', 'Basic trigonometry', 'Moment equilibrium $\\sum M = 0$'],
        civilBranchesConnectionFa: 'مستقیماً به طراحی سازه‌های هیدرولیکی (CE-805)، طراحی مخازن بتنی (CE-500) و فشار آب حفره‌ای خاک (CE-300) متصل است.',
        civilBranchesConnectionEn: 'Feeds directly into Hydraulic Structures (CE-805), concrete tank design (CE-500), and pore-water pressure in Geotechnics (CE-300).',
        toolsAndSoftwareFa: ['استودیوی تعاملی دریچه و شناوری در همین دانشگاه', 'Excel برای کنترل پایداری واژگونی دیواره'],
        toolsAndSoftwareEn: ['Built-in Interactive Gate & Buoyancy Studio', 'Excel stability check worksheets'],
        lessonRoadmapFa: [
          'گام ۱: قانون پاسکال، فشار مطلق/گیج و مانومترهای چندسیاله',
          'گام ۲: نیروی هیدرواستاتیکی و مرکز فشار روی سطوح مسطح و منحنی',
          'گام ۳: شناوری ارشمیدس و پایداری متاسنتریک ($GM > 0$)',
        ],
        lessonRoadmapEn: [
          'Step 1: Pascal’s law, gauge/absolute pressure, and multi-fluid manometers',
          'Step 2: Plane & curved submerged gate forces and center of pressure',
          'Step 3: Archimedes buoyancy and metacentric stability ($GM > 0$)',
        ],
        readinessQuestions: [
          {
            id: 'fm03_rq1',
            qFa: 'برای یک دریچه قائم مستغرق، مرکز فشار ($P$) نسبت به مرکز سطح ($C$) کجا قرار دارد؟',
            qEn: 'For a vertical submerged gate, where does the center of pressure $P$ lie relative to centroid $C$?',
            optionsFa: ['بالاتر از مرکز سطح', 'دقیقاً روی مرکز سطح', 'همواره پایین‌تر از مرکز سطح'],
            optionsEn: ['Above the centroid', 'Exactly at the centroid', 'Always below the centroid'],
            correctIndex: 2,
            explanationFa: 'چون $I_{xc}/(y_c A) > 0$ است، همیشه $y_p > y_c$ بوده و مرکز فشار پایین‌تر از مرکز سطح قرار می‌گیرد.',
            explanationEn: 'Since $I_{xc}/(y_c A) > 0$, $y_p$ is always strictly greater (deeper) than $y_c$.',
          },
          {
            id: 'fm03_rq2',
            qFa: 'شرط پایداری یک پانتون شناور در برابر چرخش کوچک چیست؟',
            qEn: 'What ensures roll stability of a floating pontoon?',
            optionsFa: ['$GM > 0$', '$GM < 0$', '$KB > KG$ الزاماً'],
            optionsEn: ['$GM > 0$', '$GM < 0$', '$KB > KG$ strictly'],
            correctIndex: 0,
            explanationFa: 'در اجسام شناور حتی اگر $KG > KB$ باشد، تا وقتی $BM = I_{\\min}/V_{\\text{sub}} > BG$ (یعنی $GM > 0$) باشد جسم پایدار است.',
            explanationEn: 'Floating bodies remain stable even with $G$ above $B$ so long as $GM = BM - BG > 0$.',
          },
        ],
      },
      physicalInterpretationFa:
        'هرچه دریچه را عمیق‌تر در آب فرو ببرید، فشار روی لبه بالا و پایین آن نسبتاً یکنواخت‌تر می‌شود؛ به همین دلیل فاصله بین مرکز فشار و مرکز سطح ($e = I_{xc}/(y_c A)$) با افزایش عمق $y_c$ کوچک‌تر شده و به صفر میل می‌کند، اما خود نیروی کل $F_R$ به‌طور خطی بیشتر می‌شود!',
      physicalInterpretationEn:
        'As a gate is submerged deeper, pressure becomes relatively more uniform across its height, shrinking the eccentricity $e = I_{xc}/(y_c A)$ toward zero even while the total force $F_R$ grows linearly.',
      methodComparisonFa:
        'برای سطوح مستطیلی ساده، روش هندسی «منشور فشار» سریع‌ترین شهود را می‌دهد؛ اما برای دریچه‌های مایل، دایره‌ای یا مثلثی مستغرق، فرمول عمومی $y_p = y_c + I_{xc}/(y_c A)$ دقیق‌تر و کم‌خطاتر است.',
      methodComparisonEn:
        'The geometric pressure prism is fastest for vertical rectangles, whereas the analytical formula $y_p = y_c + I_{xc}/(y_c A)$ handles sloped, circular, and triangular gates cleanly.',
      formulaDetails: [
        {
          formulaIndex: 1,
          derivationFa: 'با انتگرال‌گیری از نیروی المان $dF = (\\gamma y\\sin\\theta)\\,dA$ روی سطح داریم $F_R = \\gamma\\sin\\theta\\int y\\,dA = \\gamma h_c A$. با گرفتن گشتاور حول محور سطح آزاد ($y_p F_R = \\gamma\\sin\\theta\\int y^2\\,dA$) و اعمال قضیه محورهای موازی ($I_x = I_{xc} + y_c^2 A$) به $y_p = y_c + I_{xc}/(y_c A)$ می‌رسیم.',
          derivationEn: 'Integrating $dF = (\\gamma y\\sin\\theta)dA$ yields $F_R = \\gamma h_c A$; taking moments about the free-surface intersection and applying the parallel-axis theorem gives $y_p = y_c + I_{xc}/(y_c A)$.',
          assumptionsFa: ['مایع همگن با وزن مخصوص ثابت $\\gamma$', 'فشار اتمسفر در هر دو سمت دریچه یکسان و حذف‌شده'],
          assumptionsEn: ['Homogeneous incompressible liquid ($\\gamma = \\text{const}$)', 'Atmospheric pressure cancels across both sides'],
          limitationsFa: ['برای مایعات لایه‌بندی‌شده با چگالی متفاوت (مثلاً آب و نفت)، باید فشار هر لایه جداگانه انتگرال‌گیری شود.'],
          limitationsEn: ['Multi-layer stratified liquids require piecewise integration per fluid layer.'],
          standardBasis: 'Çengel 5e §3-4 · Munson 9e §2.8',
        },
        {
          formulaIndex: 2,
          derivationFa: 'در کج شدن کوچک به زاویه $\\delta\\phi$، گوه آب غوطه‌ور شده در یک سمت و خارج‌شده در سمت دیگر گشتاور بازگرداننده $\\gamma I_{\\min}\\delta\\phi$ می‌سازند که با گشتاور واژگونی وزن ($\\gamma V_{\\text{sub}} BG\\,\\delta\\phi$) مقایسه شده و معیار $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$ را می‌دهد.',
          derivationEn: 'Small tilt $\\delta\\phi$ creates a buoyancy-wedge restoring moment $\\gamma I_{\\min}\\delta\\phi$ opposing the weight overturning moment $\\gamma V_{\\text{sub}}BG\\,\\delta\\phi$, yielding $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$.',
          assumptionsFa: ['زاویه انحراف کوچک ($\\delta\\phi < 10^\\circ$)', 'عدم جابه‌جایی بار آزاد داخل شناور (بدون اثر سطح آزاد داخلی)'],
          assumptionsEn: ['Small roll angles ($\\delta\\phi < 10^\\circ$)', 'No shifting internal cargo or liquid sloshing'],
          limitationsFa: ['برای زوایای بزرگ باید منحنی کامل بازوی بازگرداننده $GZ(\\phi)$ تحلیل شود (مبحث مهندسی دریا).'],
          limitationsEn: ['Large-angle stability requires full $GZ(\\phi)$ righting-arm curves (naval architecture).'],
          standardBasis: 'Munson 9e §2.11 · White 9e §2.8',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ — مثال عددی ساده (مانومتر تفاضلی)',
          levelEn: 'Level 1 — Basic Numerical Example (Differential Manometer)',
          standardBasisFa: 'معادله پیمایش فشار مانومتر (Çengel 5e §3-2)',
          standardBasisEn: 'Manometer Pressure-Marching Rule (Çengel 5e §3-2)',
          titleFa: 'قرائت اختلاف فشار بین دو نقطه یک لوله آب افقی با مانومتر جیوه‌ای',
          titleEn: 'Differential Pressure Across a Horizontal Water Pipe via Mercury U-Tube',
          givenFa:
            '(داده آموزشی فرضی) یک مانومتر تفاضلی Uشکل حاوی جیوه ($SG_{\\text{Hg}} = 13.6$) به دو نقطه هم‌تراز $A$ و $B$ در یک لوله افقی آب ($\\gamma_w = 9.81\\;\\text{kN/m}^3$) متصل است. اگر اختلاف تراز دو شاخه جیوه $h_m = 0.25\\;\\text{m}$ باشد، اختلاف فشار $p_A - p_B$ را بیابید.',
          givenEn:
            '(Hypothetical data) A mercury ($SG_{\\text{Hg}} = 13.6$) U-tube manometer spans equal-elevation taps $A$ and $B$ on a horizontal water pipe, reading $h_m = 0.25\\;\\text{m}$. Compute $p_A - p_B$.',
          assumptionsFa: ['مایعات در مانومتر کاملاً ساکن و بدون حباب هوا هستند'],
          assumptionsEn: ['Static, air-free manometer columns'],
          steps: [
            {
              fa: 'گام ۱ — پیمایش فشار از نقطه $A$ به پایین و عبور هم‌تراز درون جیوه تا نقطه $B$:',
              en: 'Step 1 — March pressure down from $A$, across the lower mercury datum, and up to $B$:',
              latex: 'p_A + \\gamma_w(a + h_m) - \\gamma_{\\text{Hg}} h_m - \\gamma_w a = p_B \\implies p_A - p_B = \\gamma_w(SG_{\\text{Hg}} - 1)h_m',
            },
            {
              fa: 'گام ۲ — جایگذاری اعداد SI:',
              en: 'Step 2 — Substitute SI values:',
              latex: 'p_A - p_B = 9.81 \\times (13.6 - 1) \\times 0.25 = 30.90\\;\\text{kPa}',
            },
          ],
          answerFa: 'اختلاف فشار دقیقاً $30.90\\;\\text{kPa}$ (معادل $3.15\\;\\text{m}$ ستون آب) است؛ توجه کنید که ارتفاع میانی $a$ خودبه‌خود حذف شد.',
          answerEn: '$\\Delta p = 30.90\\;\\text{kPa}$ ($3.15\\;\\text{m}$ of water); intermediate elevation $a$ cancels identically.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح ۲ — مثال چندمرحله‌ای عمران (سطح منحنی قطاعی)',
          levelEn: 'Level 2 — Multi-Step Civil Example (Curved Radial Gate)',
          standardBasisFa: 'تحلیل نیروی سطح استوانه‌ای (Munson 9e §2.10)',
          standardBasisEn: 'Cylindrical Gate Force Resolution (Munson 9e §2.10)',
          titleFa: 'محاسبه مؤلفه‌های افقی، قائم و برآیند نیروی آب روی دریچه ربع‌استوانه‌ای سرریز',
          titleEn: 'Horizontal, Vertical & Resultant Force on a Quarter-Cylinder Spillway Gate',
          givenFa:
            '(داده آموزشی فرضی) یک دریچه ربع‌استوانه‌ای به شعاع $R = 2.50\\;\\text{m}$ و عرض عمود بر صفحه $b = 4.00\\;\\text{m}$ آب را تا هم‌ترازی با لبه بالایی قوس نگه داشته است ($\\gamma = 9.81\\;\\text{kN/m}^3$). مؤلفه افقی $F_H$، مؤلفه قائم $F_V$، برآیند $F_R$ و زاویه خط اثر آن را بیابید.',
          givenEn:
            '(Hypothetical data) A quarter-cylinder gate of radius $R = 2.50\\;\\text{m}$ and width $b = 4.00\\;\\text{m}$ retains water flush with its top edge ($\\gamma = 9.81\\;\\text{kN/m}^3$). Find $F_H$, $F_V$, $F_R$, and line-of-action angle.',
          assumptionsFa: ['آب در سمت بالای قوس استوانه‌ای قرار دارد', 'اصطکاک در تکیه‌گاه دریچه ناچیز است'],
          assumptionsEn: ['Water rests on the upper concave/convex arc face', 'Negligible trunnion friction'],
          steps: [
            {
              fa: 'گام ۱ — مؤلفه افقی $F_H$ روی تصویر قائم به مساحت $b \\times R$:',
              en: 'Step 1 — Horizontal component $F_H$ on vertical projection $b \\times R$:',
              latex: 'F_H = \\gamma\\left(\\frac{R}{2}\\right)(bR) = 9.81 \\times 1.25 \\times (4.00 \\times 2.50) = 122.63\\;\\text{kN}',
            },
            {
              fa: 'گام ۲ — مؤلفه قائم $F_V$ برابر وزن ستون ربع‌استوانه‌ای آب بالای قوس:',
              en: 'Step 2 — Vertical component $F_V$ equals weight of quarter-cylinder water volume:',
              latex: 'F_V = \\gamma\\left(\\frac{\\pi R^2}{4}\\right)b = 9.81 \\times \\frac{\\pi(2.50)^2}{4} \\times 4.00 = 192.62\\;\\text{kN}',
            },
            {
              fa: 'گام ۳ — اندازه برآیند $F_R$ و زاویه آن با افق (خط اثر از مرکز قوس $O$ می‌گذرد):',
              en: 'Step 3 — Resultant magnitude $F_R$ and angle (passing through cylinder center $O$):',
              latex: 'F_R = \\sqrt{122.63^2 + 192.62^2} = 228.34\\;\\text{kN},\\qquad \\alpha = \\arctan\\left(\\frac{192.62}{122.63}\\right) = 57.5^\\circ',
            },
          ],
          answerFa: 'برآیند $F_R = 228.34\\;\\text{kN}$ با زاویه $57.5^\\circ$ زیر افق بوده و خط اثر آن دقیقاً از مرکز هندسی قوس $O$ عبور می‌کند (به همین دلیل در دریچه‌های قطاعی، قرار دادن لولا در مرکز $O$ گشتاور هیدرواستاتیکی را صفر می‌کند!).',
          answerEn: '$F_R = 228.34\\;\\text{kN}$ at $57.5^\\circ$ below horizontal, passing straight through arc center $O$ (giving zero hydrostatic torque on a trunnion pinned at $O$).',
        },
        {
          level: 'advanced',
          levelFa: 'سطح ۳ — مثال چالشی (پایداری متاسنتریک صندوقه پل)',
          levelEn: 'Level 3 — Challenging Example (Floating Caisson Metacentric Stability)',
          standardBasisFa: 'کنترل پایداری واژگونی سازه شناور (White 9e §2.8)',
          standardBasisEn: 'Floating Roll Stability Check (White 9e §2.8)',
          titleFa: 'کنترل عمق آبخور و پایداری چرخشی یک صندوقه بتنی پایه پل در حین شناورسازی',
          titleEn: 'Draft & Roll Metacentric Stability Check for a Concrete Bridge Caisson',
          givenFa:
            '(داده آموزشی فرضی) یک صندوقه بتنی مستطیلی به عرض $B = 6.0\\;\\text{m}$، طول $L = 12.0\\;\\text{m}$ و جرم کل $m = 216\\;\\text{t}$ در آب شیرین ($\\rho = 1000\\;\\text{kg/m}^3$) شناور است. اگر مرکز جرم سازه در ارتفاع $KG = 2.10\\;\\text{m}$ از کف صندوقه باشد، عمق آبخور $d$ و ارتفاع متاسنتریک $GM$ را محاسبه کرده و پایداری آن را قضاوت کنید.',
          givenEn:
            '(Hypothetical data) A rectangular concrete caisson ($B = 6.0\\;\\text{m}$, $L = 12.0\\;\\text{m}$, mass $m = 216\\;\\text{t}$, $KG = 2.10\\;\\text{m}$) floats in freshwater ($\\rho = 1000\\;\\text{kg/m}^3$). Compute draft $d$ and roll metacentric height $GM$.',
          assumptionsFa: ['بدنه صندوقه جدار قائم و آب‌بند است', 'چرخش‌های کوچک حول محور طولی (بحرانی‌ترین جهت) بررسی می‌شود'],
          assumptionsEn: ['Vertical watertight sides', 'Small roll perturbation about the weak longitudinal axis'],
          steps: [
            {
              fa: 'گام ۱ — محاسبه حجم جابه‌جاشده، عمق آبخور $d$ و فاصله $BG$:',
              en: 'Step 1 — Displaced volume, draft $d$, and distance $BG$:',
              latex: 'V_{\\text{sub}} = \\frac{216{,}000}{1000} = 216\\;\\text{m}^3 \\implies d = \\frac{216}{6.0 \\times 12.0} = 3.00\\;\\text{m},\\quad KB = \\frac{d}{2} = 1.50\\;\\text{m},\\quad BG = 2.10 - 1.50 = 0.60\\;\\text{m}',
            },
            {
              fa: 'گام ۲ — محاسبه کمترین ممان اینرسی خط آبخور $I_{\\min}$، شعاع متاسنتریک $BM$ و $GM$:',
              en: 'Step 2 — Minimum waterplane inertia $I_{\\min}$, $BM$, and $GM$:',
              latex: 'I_{\\min} = \\frac{L B^3}{12} = \\frac{12.0(6.0)^3}{12} = 216\\;\\text{m}^4 \\implies BM = \\frac{216}{216} = 1.00\\;\\text{m} \\implies GM = BM - BG = 1.00 - 0.60 = +0.40\\;\\text{m}',
            },
          ],
          answerFa: 'با وجود آنکه مرکز جرم ($2.10\\;\\text{m}$) بالاتر از مرکز شناوری ($1.50\\;\\text{m}$) است، به دلیل عرض کافی خط آبخور داریم $GM = +0.40\\;\\text{m} > 0$؛ پس صندوقه در برابر کج شدن‌های کوچک **پایدار** است.',
          answerEn: 'Even though $G$ sits $0.60\\;\\text{m}$ above $B$, adequate beam width yields $GM = +0.40\\;\\text{m} > 0$, confirming small-angle roll **stability**.',
        },
      ],
      caseStudies: [
        {
          id: 'fm03_case_gate_hoist',
          titleFa: 'مطالعه موردی فرضی: دست‌کم‌گرفتن نیروی جک دریچه مستغرق در تصفیه‌خانه',
          titleEn: 'Hypothetical Case Study: Underestimating Sluice-Gate Hinge Force',
          contextFa: 'دریچه مستغرق لولادار در دهانه حوضچه آبگیر با تراز آب متغیر فصلی (داده آموزشی فرضی).',
          contextEn: 'Bottom-hinged submerged intake gate subject to seasonal water-level surge (hypothetical data).',
          isHypothetical: true,
          standardBasis: 'Hydrostatic Center-of-Pressure Check · Munson 9e Ch. 2',
          problemFa:
            'طراح اولیه نیروی آب را در میانه ارتفاع دریچه ($y_c$) اعمال کرده بود؛ هنگام سیلاب، گشتاور واقعی ناشی از قرارگیری برآیند در مرکز فشار ($y_p > y_c$) از ظرفیت ترمز بالابر فراتر رفت.',
          problemEn:
            'Initial sizing placed $F_R$ at mid-height ($y_c$), underestimating base hinge reactions during flood surcharge.',
          solutionSummaryFa:
            'با بازمحاسبه دقیق $y_p = y_c + I_{xc}/(y_c A)$ در تراز سیلاب حداکثر و کنترل نیروی اصطکاک ریل دریچه، بالابر و پین‌های لولا با ضریب ایمنی مناسب بازطراحی شدند.',
          solutionSummaryEn:
            'Recalculating exact $y_p = y_c + I_{xc}/(y_c A)$ at maximum flood stage corrected hinge pin and actuator loads.',
          lessonsLearnedFa: [
            'مرکز فشار هرگز روی مرکز سطح دریچه قائم/مایل نیست و محاسبه گشتاور با $y_c$ خطای سیستماتیک دارد.',
            'طراحی تفصیلی سازه دریچه‌ها و بندها در درس سازه‌های هیدرولیکی (CE-805) تکمیل می‌شود.',
          ],
          lessonsLearnedEn: [
            'Never substitute $y_c$ for $y_p$ when computing gate hinge or overturning moments.',
            'Detailed structural design of gates and dams continues in Hydraulic Structures (CE-805).',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'fm03_wt_1',
          level: 'basic',
          titleFa: 'حل تعاملی گام‌به‌گام: نیروی آب و مرکز فشار روی دریچه قائم هم‌تراز سطح آب',
          titleEn: 'Interactive Walkthrough: Vertical Rectangular Gate Flush with Free Surface',
          contextFa: '(داده آموزشی فرضی) یک دریچه قائم مستطیلی به عرض $b = 3.0\\;\\text{m}$ و ارتفاع $H = 4.0\\;\\text{m}$ آب را دقیقاً تا لبه بالایی خود نگه داشته است ($\\gamma = 9.81\\;\\text{kN/m}^3$). دو گام زیر را حل کنید.',
          contextEn: '(Hypothetical data) A vertical rectangular gate ($b = 3.0\\;\\text{m}$, $H = 4.0\\;\\text{m}$) holds water flush with its top edge ($\\gamma = 9.81\\;\\text{kN/m}^3$). Solve both steps.',
          steps: [
            {
              id: 'fm03_wt_s1',
              promptFa: 'گام ۱: اندازه نیروی برآیند هیدرواستاتیکی $F_R$ بر حسب کیلونیوتن ($\\text{kN}$) چقدر است؟',
              promptEn: 'Step 1: Compute the resultant hydrostatic force $F_R$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 235.44,
              tolerance: 1.0,
              hintFa: 'از $F_R = \\gamma h_c A$ استفاده کنید که در آن $h_c = H/2 = 2.0\\;\\text{m}$ و $A = 3.0 \\times 4.0 = 12.0\\;\\text{m}^2$ است.',
              hintEn: 'Use $F_R = \\gamma h_c A$ with $h_c = H/2 = 2.0\\;\\text{m}$ and $A = 12.0\\;\\text{m}^2$.',
              simplerExampleFa: 'برای $b=1\\;\\text{m}$ و $H=2\\;\\text{m}$ داریم $F_R = 9.81 \\times 1 \\times 2 = 19.62\\;\\text{kN}$.',
              simplerExampleEn: 'For $b=1\\;\\text{m}, H=2\\;\\text{m}$, $F_R = 9.81(1)(2) = 19.62\\;\\text{kN}$.',
              deeperNoteFa: 'حجم منشور فشار مثلثی دقیقاً برابر $\\frac{1}{2}(\\gamma H)(H)(b) = \\frac{1}{2}\\gamma b H^2$ است.',
              deeperNoteEn: 'Triangular pressure-prism volume equals $\\frac{1}{2}\\gamma b H^2$, matching $\\gamma h_c A$.',
              remedialNoteFa: 'دقت کنید فشار میانگین در عمق $h_c = H/2$ است، نه فشار کف $\\gamma H$.',
              remedialNoteEn: 'Use average pressure at centroid depth $h_c = H/2$, not full bottom pressure $\\gamma H$.',
              misconceptions: [
                {
                  matchRange: [465, 476],
                  feedbackFa: 'از فشار کف ($\\gamma H$) به جای فشار مرکز سطح ($\\gamma H/2$) استفاده کرده‌اید که جواب را ۲ برابر کرده است!',
                  feedbackEn: 'You used bottom pressure $\\gamma H$ instead of centroid pressure $\\gamma H/2$ (2× too large).',
                },
              ],
              solutionFa: '$F_R = 9.81 \\times 2.0 \\times 12.0 = 235.44\\;\\text{kN}$.',
              solutionEn: '$F_R = 9.81 \\times 2.0 \\times 12.0 = 235.44\\;\\text{kN}$.',
              solutionLatex: 'F_R = 9.81 \\times 2.0 \\times (3.0 \\times 4.0) = 235.44\\;\\text{kN}',
            },
            {
              id: 'fm03_wt_s2',
              promptFa: 'گام ۲: عمق مرکز فشار $y_p$ اندازه‌گیری‌شده از سطح آزاد آب چند متر است؟ (تا دو رقم اعشار)',
              promptEn: 'Step 2: Find center-of-pressure depth $y_p$ measured downward from the free water surface (in meters).',
              inputType: 'number',
              unit: 'm',
              expectedNumber: 2.67,
              tolerance: 0.05,
              hintFa: 'برای توزیع مثلثی فشار از سطح آب تا عمق $H$، مرکز فشار در $y_p = \\frac{2}{3}H$ قرار دارد.',
              hintEn: 'For a triangular pressure prism of height $H$, the centroid sits at $y_p = \\frac{2}{3}H$ below the surface.',
              simplerExampleFa: 'اگر $H = 3\\;\\text{m}$ باشد، $y_p = (2/3)(3) = 2.0\\;\\text{m}$ از سطح آب.',
              simplerExampleEn: 'For $H = 3\\;\\text{m}$, $y_p = 2.0\\;\\text{m}$ below the surface.',
              deeperNoteFa: 'از فرمول عمومی نیز داریم: $y_p = 2 + \\frac{3(4^3)/12}{2 \\times 12} = 2 + 0.667 = 2.67\\;\\text{m}$.',
              deeperNoteEn: 'Formula check: $y_p = 2 + (16)/(24) = 2.67\\;\\text{m}$.',
              remedialNoteFa: '$2/3$ از سطح آب معادل $1/3$ از کف دریچه ($1.33\\;\\text{m}$) است.',
              remedialNoteEn: '$2H/3$ from the water surface equals $H/3$ ($1.33\\;\\text{m}$) above the base.',
              misconceptions: [
                {
                  matchRange: [1.95, 2.05],
                  feedbackFa: '$2.0\\;\\text{m}$ مرکز سطح ($y_c$) است، نه مرکز فشار ($y_p$)!',
                  feedbackEn: '$2.0\\;\\text{m}$ is the centroid $y_c$, not the deeper center of pressure $y_p$.',
                },
                {
                  matchRange: [1.3, 1.37],
                  feedbackFa: '$1.33\\;\\text{m}$ فاصله از کف دریچه ($H/3$) است؛ سؤال فاصله از سطح آب ($2H/3$) را خواسته است!',
                  feedbackEn: '$1.33\\;\\text{m}$ is height above the base ($H/3$); depth below the water surface is $2H/3 = 2.67\\;\\text{m}$.',
                },
              ],
              solutionFa: '$y_p = \\frac{2}{3}(4.0) = 2.67\\;\\text{m}$ زیر سطح آزاد آب.',
              solutionEn: '$y_p = \\frac{2}{3}(4.0) = 2.67\\;\\text{m}$ below the free surface.',
              solutionLatex: 'y_p = \\frac{2}{3}H = \\frac{2}{3}(4.0) = 2.67\\;\\text{m}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'fm03_te_1',
          category: 'conceptual',
          categoryFa: 'مفهومی (پارادوکس هیدرواستاتیکی)',
          categoryEn: 'Conceptual (Hydrostatic Paradox)',
          questionFa: 'سه مخزن با شکل‌های متفاوت (استوانه‌ای، مخروطی بازشونده به بالا و مخروطی باریک‌شونده به بالا) همگی مساحت کف یکسان و عمق آب برابر $H$ دارند. چرا نیروی هیدرواستاتیکی وارد بر کف هر سه مخزن دقیقاً یکسان است؟',
          questionEn: 'Three tanks of different wall shapes share identical base area and water depth $H$. Why is the hydrostatic force on all three bases identical?',
          solutionFa: 'چون فشار هیدرواستاتیکی کف فقط به عمق آب وابسته است ($p = \\gamma H$) و به حجم یا شکل جداره بستگی ندارد؛ در مخازن شیب‌دار، اختلاف وزن آب توسط مؤلفه قائم واکنش دیواره‌های مایل جبران می‌شود.',
          solutionEn: 'Base pressure depends solely on depth ($p = \\gamma H$); vertical force components from sloped walls balance the difference between total water weight and base force.',
        },
        {
          id: 'fm03_te_2',
          category: 'numerical',
          categoryFa: 'محاسباتی',
          categoryEn: 'Numerical',
          questionFa: '(داده آموزشی فرضی) یک دریچه دایره‌ای قائم به قطر $D = 2.0\\;\\text{m}$ روی دیواره سد نصب شده و مرکز آن در عمق $h_c = 5.0\\;\\text{m}$ زیر سطح آب است. نیروی $F_R$ و عمق مرکز فشار $y_p$ را بیابید.',
          questionEn: '(Hypothetical data) A vertical circular gate ($D = 2.0\\;\\text{m}$) has its center at depth $h_c = 5.0\\;\\text{m}$ below water. Find $F_R$ and $y_p$.',
          solutionFa: '$A = \\pi(1.0)^2 = 3.1416\\;\\text{m}^2$، $I_{xc} = \\pi(1.0)^4/4 = 0.7854\\;\\text{m}^4$. پس $F_R = 9.81 \\times 5.0 \\times 3.1416 = 154.1\\;\\text{kN}$ و $y_p = 5.0 + 0.7854/(5.0 \\times 3.1416) = 5.050\\;\\text{m}$.',
          solutionEn: '$F_R = 154.1\\;\\text{kN}$ and $y_p = 5.0 + R^2/(4 y_c) = 5.0 + 1/20 = 5.050\\;\\text{m}$.',
          solutionLatex: 'F_R = 154.1\\;\\text{kN},\\qquad y_p = y_c + \\frac{R^2}{4 y_c} = 5.0 + \\frac{1}{20} = 5.050\\;\\text{m}',
        },
        {
          id: 'fm03_te_3',
          category: 'combined',
          categoryFa: 'ترکیبی (شناوری + پایداری)',
          categoryEn: 'Combined (Buoyancy + Stability)',
          questionFa: '(داده آموزشی فرضی) یک بلوک مکعبی بتنی به ضلع $a = 1.0\\;\\text{m}$ و وزن مخصوص $\\gamma_c = 24.0\\;\\text{kN/m}^3$ کاملاً در آب شیرین ($\\gamma_w = 9.81\\;\\text{kN/m}^3$) زیر آب است. نیروی کشش کابل جرثقیل برای بلند نگه داشتن آن چقدر است؟',
          questionEn: '(Hypothetical data) A $1.0\\;\\text{m}$ concrete cube ($\\gamma_c = 24.0\\;\\text{kN/m}^3$) is fully submerged in freshwater. Find the crane cable tension required to suspend it.',
          solutionFa: 'وزن بلوک در هوا $W = 24.0\\;\\text{kN}$ و نیروی شناوری $F_B = 9.81 \\times 1.0 = 9.81\\;\\text{kN}$ است؛ پس کشش کابل برابر $T = W - F_B = 14.19\\;\\text{kN}$ (وزن غوطه‌ور) خواهد بود.',
          solutionEn: '$T = W - F_B = 24.0 - 9.81 = 14.19\\;\\text{kN}$.',
          solutionLatex: 'T = (\\gamma_c - \\gamma_w)V = (24.0 - 9.81)(1.0) = 14.19\\;\\text{kN}',
        },
        {
          id: 'fm03_te_4',
          category: 'quiz',
          categoryFa: 'خودسنجی چهارگزینه‌ای',
          categoryEn: 'Self-Check Quiz',
          questionFa: 'در یک دریچه قطاعی (استوانه‌ای دایره‌ای)، خط اثر برآیند نیروی هیدرواستاتیکی $F_R$ همواره از کدام نقطه عبور می‌کند؟',
          questionEn: 'For a circular cylindrical (radial) gate, the line of action of $F_R$ always passes through:',
          optionsFa: [
            'وسط قوس دریچه',
            'مرکز هندسی دایره (مرکز انحنای قوس)',
            'لبه پایینی دریچه',
            'سطح آزاد آب',
          ],
          optionsEn: [
            'The midpoint of the arc',
            'The geometric center of curvature of the circular arc',
            'The bottom lip of the gate',
            'The free water surface',
          ],
          correctIndex: 1,
          solutionFa: 'چون هر نیروی فشار المانی عمود بر سطح دایره‌ای (در امتداد شعاع) است، همه بردارهای نیرو از مرکز دایره می‌گذرند و برآیند آن‌ها نیز الزاماً از همان مرکز عبور می‌کند.',
          solutionEn: 'Every elemental hydrostatic pressure vector acts radially inward through the arc center, so their resultant must also pass through that center.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'مرکز فشار', termEn: 'Center of Pressure', symbol: 'y_p', noteFa: 'محل اثر برآیند نیروی آب روی سطح مستغرق ($y_p > y_c$)', noteEn: 'Point of action of resultant hydrostatic force ($y_p > y_c$)' },
        { termFa: 'متاسنتر', termEn: 'Metacenter', symbol: 'M / GM', noteFa: 'تقاطع خط عمل شناوری کج‌شده با محور تقارن شناور؛ $GM > 0$ شرط پایداری', noteEn: 'Stability pivot for floating vessels; $GM > 0$ ensures roll stability' },
        { termFa: 'مانومتر تفاضلی', termEn: 'Differential Manometer', symbol: 'Δp', noteFa: 'ابزار اندازه‌گیری اختلاف فشار بین دو نقطه جریان بدون نیاز به برق', noteEn: 'Passive U-tube gauge measuring pressure difference between two taps' },
      ],
      bibliographyIds: ['bib_w_cengel_fluids', 'bib_w_munson_fluids', 'bib_w_white_fluids'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch02',
          labelFa: 'فصل ۲: خواص فیزیکی سیالات (FM-02)',
          labelEn: 'Chapter 2: Fluid Properties (FM-02)',
          relationFa: 'پیش‌نیاز وزن مخصوص، چگالی نسبی و فشار مطلق/گیج',
          relationEn: 'Prerequisite for $\\gamma$, $SG$, and absolute/gauge pressure',
          direction: 'prerequisite',
        },
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch04',
          labelFa: 'فصل ۴: سینماتیک جریان سیال (FM-04)',
          labelEn: 'Chapter 4: Fluid Kinematics (FM-04)',
          relationFa: 'گام بعدی: گذار از سیال ساکن به توصیف ریاضی میدان سرعت و شتاب',
          relationEn: 'Next chapter: moving from static fluids to velocity & acceleration fields',
          direction: 'application',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_structures',
          labelFa: 'سازه‌های هیدرولیکی و سدها (CE-805)',
          labelEn: 'Hydraulic Structures & Dams (CE-805)',
          relationFa: 'کاربرد مستقیم نیروی هیدرواستاتیکی در پایداری سدهای وزنی و سرریزها',
          relationEn: 'Direct application to gravity dam stability and spillway design',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fm03_fc1',
          category: 'formula',
          frontFa: 'فرمول برآیند نیرو و مرکز فشار روی سطح مسطح مایل چیست؟',
          frontEn: 'Formulas for resultant force and center of pressure on an inclined plane?',
          backFa: '$F_R = \\gamma h_c A$ و $y_p = y_c + \\frac{I_{xc}}{y_c A}$ که $h_c = y_c \\sin\\theta$.',
          backEn: '$F_R = \\gamma h_c A$ and $y_p = y_c + I_{xc}/(y_c A)$ with $h_c = y_c\\sin\\theta$.',
          latex: 'F_R = \\gamma h_c A,\\qquad y_p = y_c + \\frac{I_{xc}}{y_c A}',
        },
        {
          id: 'fm03_fc2',
          category: 'conceptual',
          frontFa: 'نیروی قائم آب روی یک سطح منحنی چگونه محاسبه می‌شود؟',
          frontEn: 'How is the vertical hydrostatic force $F_V$ on a curved surface found?',
          backFa: 'دقیقاً برابر وزن ستون واقعی (یا فرضی) آبِ محصور بین سطح منحنی و تراز سطح آزاد آب است.',
          backEn: 'It equals the exact weight of the real or imaginary liquid column bounded between the curve and the free surface.',
        },
        {
          id: 'fm03_fc3',
          category: 'formula',
          frontFa: 'معیار پایداری چرخشی یک صندوقه شناور چیست؟',
          frontEn: 'Roll stability criterion for a floating caisson?',
          backFa: 'ارتفاع متاسنتریک باید مثبت باشد: $GM = \\frac{I_{\\min}}{V_{\\text{sub}}} - BG > 0$.',
          backEn: 'Metacentric height must be positive: $GM = I_{\\min}/V_{\\text{sub}} - BG > 0$.',
          latex: 'GM = \\frac{I_{\\min}}{V_{\\text{sub}}} - BG > 0',
        },
      ],
      qualityRubric: {
        depth25: 25,
        fromZero20: 19,
        examples15: 15,
        practical15: 15,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },

  fm_ch04: {
    subtopicId: 'fm_ch04',
    facultyId: 'fac08',
    code: 'FM-04',
    titleFa: 'فصل ۴: سینماتیک جریان سیال (میدان سرعت، شتاب همرفتی، خطوط جریان و پل RTT)',
    titleEn: 'Chapter 4: Fluid Kinematics (Velocity Fields, Material Acceleration, Streamlines & RTT Bridge)',
    prerequisitesFa: [
      'فصل ۱ مکانیک سیالات (FM-01: دیدگاه اویلری در برابر لاگرانژی، پایایی و یکنواختی)',
      'حساب دیفرانسیل چندمتغیره (مشتق جزئی و قاعده زنجیره‌ای)',
    ],
    prerequisitesEn: [
      'Chapter 1 (FM-01: Eulerian vs. Lagrangian descriptions, steady & uniform flows)',
      'Multivariable calculus (partial derivatives and chain rule)',
    ],
    learningObjectivesFa: [
      'میدان سرعت اویلری $\\mathbf{V}(x,y,z,t)$ را تحلیل کرده و تفاوت خط جریان (Streamline)، خط مسیر (Pathline) و خط رگه (Streakline) را توضیح دهید.',
      'شتاب ذره سیال را با مشتق مادی ($\\frac{D\\mathbf{V}}{Dt} = \\frac{\\partial\\mathbf{V}}{\\partial t} + (\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$) به شتاب «محلی» و «همرفتی» تفکیک و نشان دهید چرا جریان پایا در نازل همچنان شتاب دارد.',
      'مؤلفه‌های شتاب مماسی ($a_s$) و عمودی ($a_n = V^2/R$) را در قوس‌های سرریز و خم‌های کانال محاسبه و معنای تاوایی ($\\boldsymbol{\\zeta} = \\nabla\\times\\mathbf{V}$) را تفسیر کنید.',
      'قضیه انتقال رینولدز (RTT) را به‌عنوان پل ریاضی میان سیستم (لاگرانژی) و حجم کنترل (اویلری) برای فصول بقای جرم، انرژی و مومنتوم آماده کنید.',
    ],
    learningObjectivesEn: [
      'Analyze Eulerian velocity fields $\\mathbf{V}(x,y,z,t)$ and distinguish streamlines, pathlines, and streaklines.',
      'Decompose material acceleration $\\frac{D\\mathbf{V}}{Dt}$ into local and convective terms, proving steady converging flows still accelerate.',
      'Compute streamline-coordinate accelerations ($a_s, a_n = V^2/R$) and interpret vorticity $\\boldsymbol{\\zeta} = \\nabla\\times\\mathbf{V}$.',
      'Formulate the Reynolds Transport Theorem (RTT) bridging system laws to control-volume equations in Chapters 5–7.',
    ],
    introductionFa:
      'یکی از شگفت‌انگیزترین واقعیت‌های مکانیک سیالات برای دانشجویان عمران این است: اگر آب با دبی کاملاً ثابت (پایا) از داخل یک تبدیل کاهنده لوله یا روی تاج منحنی سرریز عبور کند، با آنکه سرعت در هر نقطه ثابت با زمان تغییر نمی‌کند ($\\partial V/\\partial t = 0$)، هر ذره آب در حین عبور شتاب عظیمی می‌گیرد! این شتابِ ناشی از تغییر مکان در میدان سرعت (شتاب همرفتی) همان عاملی است که افت فشار برنولی و نیروی واکنش روی زانویی را ایجاد می‌کند. این فصل زبان هندسی و ریاضی حرکت سیال را پیش از ورود به معادلات پیوستگی، انرژی و مومنتوم بنا می‌نهد.',
    introductionEn:
      'One of fluid mechanics’ central insights is that even in completely steady flow ($\\partial V/\\partial t = 0$), fluid parcels moving through a pipe reducer or curved spillway undergo strong convective and centripetal acceleration. Fluid kinematics builds the mathematical language of velocity fields, streamlines, vorticity, and the Reynolds Transport Theorem needed for Chapters 5–7.',
    conceptualExplanationFa: [
      '۱. میدان سرعت اویلری و خطوط توصیف جریان: در دیدگاه اویلری، سرعت به‌صورت تابع مکان و زمان بیان می‌شود: $\\mathbf{V}(x,y,z,t) = u\\mathbf{i} + v\\mathbf{j} + w\\mathbf{k}$. «خط جریان (Streamline)» منحنی لحظه‌ای است که در هر نقطه بر بردار سرعت مماس است ($dx/u = dy/v$) و هیچ جریانی از عرض آن عبور نمی‌کند. «خط مسیر (Pathline)» ردپای واقعی یک ذره در طول زمان و «خط رگه (Streakline)» مکان لحظه‌ای ذراتی است که از یک نقطه مشخص (مثل نازل جوهر) تزریق شده‌اند. در جریان «پایا»، هر سه خط دقیقاً بر هم منطبق می‌شوند.',
      '۲. مشتق مادی و تفکیک شتاب محلی از شتاب همرفتی: چون ذره سیال همزمان با گذر زمان به مکان جدیدی می‌رود، با قاعده زنجیره‌ای شتاب آن برابر است با $\\mathbf{a} = \\frac{D\\mathbf{V}}{Dt} = \\frac{\\partial\\mathbf{V}}{\\partial t} + u\\frac{\\partial\\mathbf{V}}{\\partial x} + v\\frac{\\partial\\mathbf{V}}{\\partial y} + w\\frac{\\partial\\mathbf{V}}{\\partial z}$. جمله اول «شتاب محلی» (ناشی از ناپایایی) و سه جمله بعدی «شتاب همرفتی» (ناشی از غیریکنواختی مکانی) هستند. در نازل پایا، شتاب محلی صفر اما شتاب همرفتی بسیار بزرگ است!',
      '۳. شتاب در دستگاه خط جریان ($s\\text{-}n$) و چرخش ذرات (تاوایی): در امتداد یک خط جریان منحنی با شعاع انحنای $R$، شتاب مماسی $a_s = \\partial V/\\partial t + V\\partial V/\\partial s$ سرعت را کم یا زیاد می‌کند، و شتاب عمودی $a_n = V^2/R$ به سمت مرکز انحنا باعث افزایش فشار در دیواره بیرونی قوس سرریز یا پیچ رودخانه می‌شود. همچنین بردار تاوایی $\\boldsymbol{\\zeta} = \\nabla\\times\\mathbf{V}$ دو برابر سرعت زاویه‌ای چرخش ذره سیال است؛ حتی جریان با خطوط مستقیم (مثل برش کوئت) می‌تواند چرخشی ($\\zeta_z \\neq 0$) باشد!',
      '۴. پل ریاضی حجم کنترل — قضیه انتقال رینولدز (RTT): قوانین بنیادی فیزیک (بقای جرم، نیوتن، انرژی) برای یک «سیستم» با جرم ثابت نوشته شده‌اند، اما مهندس عمران با «حجم کنترل» کار می‌کند. قضیه انتقال رینولدز نرخ تغییر هر خاصیت گسترده $B$ سیستم را به دو جمله حجم کنترل تبدیل می‌کند: نرخ انباشت درون CV به‌علاوه شار خالص خروجی از سطح کنترل CS.',
    ],
    conceptualExplanationEn: [
      '1. Eulerian Fields & Flow Lines: Velocity is mapped as $\\mathbf{V}(x,y,z,t)$. Streamlines are everywhere tangent to instantaneous velocity ($dx/u = dy/v$), pathlines trace a single particle over time, and streaklines connect parcels released from one injection point. All three coincide in steady flow.',
      '2. Material Derivative (Local + Convective Acceleration): By the chain rule, $\\mathbf{a} = \\partial\\mathbf{V}/\\partial t + (\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$. Unsteadiness drives local acceleration; spatial velocity gradients drive convective acceleration—non-zero even in steady nozzles.',
      '3. Streamline Coordinates & Vorticity: Along curved paths of radius $R$, normal acceleration $a_n = V^2/R$ elevates pressure along outer spillway/channel bends. Vorticity $\\boldsymbol{\\zeta} = \\nabla\\times\\mathbf{V}$ equals twice particle angular velocity; straight shear flows can still be rotational.',
      '4. Reynolds Transport Theorem (RTT): RTT rigorously converts Lagrangian system conservation laws into Eulerian control-volume accumulation plus net boundary flux, forming the direct engine of Chapters 5–7.',
    ],
    definitions: [
      {
        termFa: 'خط جریان (Streamline)',
        termEn: 'Streamline',
        defFa: 'منحنی لحظه‌ای که در تمام نقاط آن بردار سرعت سیال بر خط مماس است ($dx/u = dy/v = dz/w$)؛ دو خط جریان در میدان سرعت غیرصفر هرگز یکدیگر را قطع نمی‌کنند.',
        defEn: 'An instantaneous curve tangent everywhere to the velocity field ($dx/u = dy/v$); streamlines never cross where $\\mathbf{V} \\neq \\mathbf{0}$.',
      },
      {
        termFa: 'مشتق مادی یا کل ($D/Dt$)',
        termEn: 'Material (Substantial) Derivative ($D/Dt$)',
        defFa: 'نرخ زمانی تغییر یک خاصیت (سرعت، دما یا غلظت) همان‌گونه که توسط یک ذره متحرک سیال احساس می‌شود؛ مجموع نرخ محلی ($\\partial/\\partial t$) و نرخ همرفتی ($\\mathbf{V}\\cdot\\nabla$).',
        defEn: 'Time rate of change experienced following a moving fluid parcel, equal to local rate ($\\partial/\\partial t$) plus convective rate ($\\mathbf{V}\\cdot\\nabla$).',
      },
      {
        termFa: 'تاوایی (Vorticity — $\\boldsymbol{\\zeta}$)',
        termEn: 'Vorticity ($\\boldsymbol{\\zeta}$)',
        defFa: 'کرل میدان سرعت ($\\boldsymbol{\\zeta} = \\nabla\\times\\mathbf{V} = 2\\boldsymbol{\\omega}$) که معیار چرخش ذاتی ذره سیال حول محور خودش است؛ اگر $\\boldsymbol{\\zeta} = \\mathbf{0}$ باشد، جریان «غیرچرخشی» است.',
        defEn: 'Curl of velocity ($\\nabla\\times\\mathbf{V} = 2\\boldsymbol{\\omega}$) measuring local fluid parcel rotation; $\\boldsymbol{\\zeta} = \\mathbf{0}$ defines irrotational flow.',
      },
      {
        termFa: 'قضیه انتقال رینولدز (Reynolds Transport Theorem — RTT)',
        termEn: 'Reynolds Transport Theorem (RTT)',
        defFa: 'رابطه بنیادی تبدیل نرخ تغییرات در یک سیستم بسته به مجموع نرخ تغییرات داخل حجم کنترل و شار خالص عبوری از سطح کنترل.',
        defEn: 'Fundamental theorem relating system time derivatives to control-volume storage rate plus net flux across the control surface.',
      },
    ],
    formulas: [
      {
        nameFa: 'مشتق مادی شتاب ذره در دستگاه کارتزین و خط جریان',
        nameEn: 'Material Acceleration in Cartesian & Streamline Coordinates',
        latex: '\\mathbf{a} = \\frac{D\\mathbf{V}}{Dt} = \\frac{\\partial\\mathbf{V}}{\\partial t} + (\\mathbf{V}\\cdot\\nabla)\\mathbf{V},\\qquad a_s = \\frac{\\partial V}{\\partial t} + V\\frac{\\partial V}{\\partial s},\\qquad a_n = \\frac{V^2}{R}',
        symbolsFa: '$\\partial\\mathbf{V}/\\partial t$: شتاب محلی ($\\text{m/s}^2$)، $(\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$: شتاب همرفتی، $s$: مختصه در امتداد خط جریان، $R$: شعاع انحنای خط جریان ($\\text{m}$).',
        symbolsEn: '$\\partial\\mathbf{V}/\\partial t$: local acceleration, $(\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$: convective acceleration, $s$: streamwise distance, $R$: streamline radius of curvature.',
      },
      {
        nameFa: 'معادله خط جریان دوبعدی و مؤلفه تاوایی ($z$)',
        nameEn: '2D Streamline Equation & Z-Vorticity Component',
        latex: '\\frac{dy}{dx} = \\frac{v}{u},\\qquad \\zeta_z = \\frac{\\partial v}{\\partial x} - \\frac{\\partial u}{\\partial y} = 2\\omega_z',
        symbolsFa: '$u, v$: مؤلفه‌های سرعت در جهت $x, y$ ($\\text{m/s}$)، $\\zeta_z$: تاوایی حول محور $z$ ($\\text{s}^{-1}$)، $\\omega_z$: سرعت زاویه‌ای ذره ($\\text{rad/s}$).',
        symbolsEn: '$u, v$: Cartesian velocity components ($\\text{m/s}$), $\\zeta_z$: z-vorticity ($\\text{s}^{-1}$), $\\omega_z$: parcel angular velocity.',
      },
      {
        nameFa: 'قضیه انتقال رینولدز (RTT) برای حجم کنترل ثابت',
        nameEn: 'Reynolds Transport Theorem (RTT) for a Fixed Control Volume',
        latex: '\\frac{DB_{\\text{sys}}}{Dt} = \\frac{\\partial}{\\partial t}\\int_{\\text{CV}} \\rho\\,b\\,d\\forall + \\int_{\\text{CS}} \\rho\\,b\\,(\\mathbf{V}\\cdot\\mathbf{n})\\,dA',
        symbolsFa: '$B$: خاصیت گسترده (جرم، مومنتوم یا انرژی)، $b = B/m$: خاصیت ویژه در واحد جرم، $\\mathbf{n}$: بردار یکه عمود برون‌سوی سطح کنترل CS.',
        symbolsEn: '$B$: extensive property (mass, momentum, energy), $b = B/m$: intensive property, $\\mathbf{n}$: outward unit normal on CS.',
      },
    ],
    units: [
      {
        quantityFa: 'شتاب محلی و همرفتی ($a_s, a_n$)',
        quantityEn: 'Local & Convective Acceleration',
        siUnit: 'm/s²',
        noteFa: 'واحد هر دو جمله $\\partial V/\\partial t$ و $V\\partial V/\\partial s$ دقیقاً $\\text{m/s}^2$ است',
        noteEn: 'Both $\\partial V/\\partial t$ and $V\\partial V/\\partial s$ share dimension $\\text{m/s}^2$',
      },
      {
        quantityFa: 'تاوایی ($\\zeta$) و نرخ کرنش برشی',
        quantityEn: 'Vorticity ($\\zeta$) & Shear Rate',
        siUnit: 's⁻¹ (1/s)',
        noteFa: 'تاوایی برابر دو برابر سرعت زاویه‌ای چرخش میانگین محورهای المان سیال است',
        noteEn: 'Equals twice the mean angular rotation rate of a fluid element',
      },
      {
        quantityFa: 'شار حجمی خروجی ($\\mathbf{V}\\cdot\\mathbf{n}\\,dA$)',
        quantityEn: 'Boundary Volumetric Flux',
        siUnit: 'm³/s',
        noteFa: 'روی خروجی CV مثبت ($\\mathbf{V}\\cdot\\mathbf{n} > 0$) و روی ورودی CV منفی ($\\mathbf{V}\\cdot\\mathbf{n} < 0$) است',
        noteEn: 'Positive at CV outlets ($\\mathbf{V}\\cdot\\mathbf{n} > 0$) and negative at CV inlets ($\\mathbf{V}\\cdot\\mathbf{n} < 0$)',
      },
    ],
    workedExample: {
      titleFa: 'مثال اصلی (عددی پایه — داده آموزشی فرضی): شتاب همرفتی در جریان پایای یک آبرو/نازل همگرا',
      titleEn: 'Primary Example (Hypothetical Educational Data): Convective Acceleration in a Steady Converging Nozzle',
      givenFa:
        '(داده آموزشی فرضی) آب به‌طور پایا از داخل یک نازل همگرا به طول $L = 2.0\\;\\text{m}$ عبور می‌کند و توزیع سرعت روی محور آن به‌صورت $V(x) = 2.0 + 3.0\\,x\\;(\\text{m/s})$ مدل شده است ($0 \\le x \\le 2.0\\;\\text{m}$). (الف) شتاب محلی و شتاب همرفتی را در میانه نازل ($x = 1.0\\;\\text{m}$) بیابید و (ب) معنای فیزیکی نتیجه را توضیح دهید.',
      givenEn:
        '(Hypothetical educational data) Water flows steadily through a $2.0\\;\\text{m}$ converging nozzle with centerline velocity $V(x) = 2.0 + 3.0\\,x\\;(\\text{m/s})$. Find (a) local and convective acceleration at $x = 1.0\\;\\text{m}$ and (b) explain the physical meaning.',
      steps: [
        {
          fa: 'گام ۱ — بررسی شتاب محلی (جریان پایا، مستقل از زمان $t$):',
          en: 'Step 1 — Evaluate local acceleration (steady flow, independent of $t$):',
          latex: 'a_{\\text{local}} = \\frac{\\partial V}{\\partial t} = 0',
        },
        {
          fa: 'گام ۲ — محاسبه سرعت و گرادیان مکانی سرعت در $x = 1.0\\;\\text{m}$:',
          en: 'Step 2 — Evaluate velocity and spatial gradient at $x = 1.0\\;\\text{m}$:',
          latex: 'V(1.0) = 2.0 + 3.0(1.0) = 5.0\\;\\text{m/s},\\qquad \\frac{dV}{dx} = 3.0\\;\\text{s}^{-1}',
        },
        {
          fa: 'گام ۳ — محاسبه شتاب همرفتی و کل ذره سیال:',
          en: 'Step 3 — Compute convective and total acceleration:',
          latex: 'a_x = 0 + V\\frac{dV}{dx} = 5.0 \\times 3.0 = 15.0\\;\\text{m/s}^2 \\approx 1.53\\,g',
        },
      ],
      answerFa:
        'شتاب محلی صفر، اما شتاب همرفتی (و کل) در $x = 1.0\\;\\text{m}$ برابر $15.0\\;\\text{m/s}^2$ (حدود ۱.۵ برابر شتاب گرانش!) است. نتیجه کلیدی: جریان پایا به معنای شتاب صفر نیست؛ چون هر ذره در حین حرکت وارد ناحیه تنگ‌تر و پرسرعت‌تر می‌شود، شتاب مثبت بزرگی تجربه می‌کند.',
      answerEn:
        'Local acceleration is zero, yet total convective acceleration is $15.0\\;\\text{m/s}^2$ ($\\approx 1.53g$). Steady flow does NOT imply zero particle acceleration whenever flow is spatially non-uniform.',
    },
    diagramType: 'water_fm_ch04_kinematics',
    diagramCaptionFa:
      'نازل همگرا در جریان پایا: خطوط جریان به هم نزدیک می‌شوند و با وجود $\\partial V/\\partial t = 0$، بردار سرعت از $V_1$ به $V_2$ رشد کرده و شتاب همرفتی مثبت $V\\,dV/dx$ می‌سازد.',
    diagramCaptionEn:
      'Steady converging nozzle: streamlines converge and velocity increases from $V_1$ to $V_2$, generating positive convective acceleration $V\\,dV/dx$ despite $\\partial V/\\partial t = 0$.',
    commonMistakesFa: [
      'فرض اشتباه اینکه در جریان پایا ($\\partial\\mathbf{V}/\\partial t = 0$)، شتاب ذرات سیال نیز صفر است! این خطا شتاب همرفتی $(\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$ را حذف می‌کند.',
      'اشتباه گرفتن «حرکت روی مسیر منحنی» با «جریان چرخشی (تاوایی)»: گردابه آزاد (مثل چرخش آب بالای تخلیه کف) خطوط دایره‌ای دارد اما غیرچرخشی ($\\zeta = 0$) است، در حالی که جریان برشی کوئت خطوط کاملاً مستقیم دارد اما چرخشی ($\\zeta \\neq 0$) است!',
      'فراموش کردن جهت منفی $\\mathbf{V}\\cdot\\mathbf{n} < 0$ در ورودی‌های حجم کنترل هنگام نوشتن قضیه انتقال رینولدز (RTT).',
      'فراموش کردن شتاب عمودی $a_n = V^2/R$ در قوس‌های سرریز و خم‌های کانال که فشار هیدرودینامیکی کف را از فشار هیدرواستاتیکی ساده بسیار بیشتر می‌کند.',
    ],
    commonMistakesEn: [
      'Assuming steady flow ($\\partial\\mathbf{V}/\\partial t = 0$) means zero acceleration, overlooking convective terms $(\\mathbf{V}\\cdot\\nabla)\\mathbf{V}$.',
      'Equating curved streamlines with rotational flow: a free vortex is irrotational ($\\zeta = 0$) despite circular streamlines, whereas straight Couette shear flow is rotational ($\\zeta \\neq 0$).',
      'Dropping the negative sign on $\\mathbf{V}\\cdot\\mathbf{n} < 0$ at control-volume inlets in RTT.',
      'Neglecting centripetal acceleration $a_n = V^2/R$ on curved spillway flip buckets where floor pressures exceed hydrostatic values.',
    ],
    practicalNotesFa: [
      'در طراحی سرریزهای اوجی و حوضچه‌های جهشی (Flip Bucket)، شتاب عمودی $a_n = V^2/R$ فشار دینامیکی بسیار بزرگی به بتن کف قوس وارد می‌کند که باید به فشار هیدرواستاتیکی اضافه شود.',
      'قضیه انتقال رینولدز (RTT) را یک بار عمیق یاد بگیرید: با قرار دادن $b=1$ معادله پیوستگی (ف۵)، با $b=e$ معادله انرژی (ف۶) و با $b=\\mathbf{V}$ معادله مومنتوم (ف۷) مستقیماً از همین یک رابطه استخراج می‌شوند.',
    ],
    practicalNotesEn: [
      'On ogee spillway crests and flip buckets, normal acceleration $a_n = V^2/R$ adds substantial dynamic pressure onto the concrete invert.',
      'Mastering RTT once unlocks Chapters 5, 6, and 7 directly by setting $b = 1$ (mass), $b = e$ (energy), and $b = \\mathbf{V}$ (momentum).',
    ],
    exercises: [
      {
        id: 'fm_ch04_ex1',
        questionFa:
          '(داده آموزشی فرضی) میدان سرعت یک جریان پایا به‌صورت $u = 3x\\;(\\text{m/s})$ و $v = -3y\\;(\\text{m/s})$ داده شده است. بردار شتاب ذره را در نقطه $(x, y) = (2, 1)\\;\\text{m}$ محاسبه کنید.',
        questionEn:
          '(Hypothetical data) A steady 2D velocity field is $u = 3x\\;(\\text{m/s})$, $v = -3y\\;(\\text{m/s})$. Find the acceleration vector at $(2, 1)\\;\\text{m}$.',
        solutionFa:
          'از مشتق مادی داریم: $a_x = u\\frac{\\partial u}{\\partial x} = (3x)(3) = 9x$ و $a_y = v\\frac{\\partial v}{\\partial y} = (-3y)(-3) = 9y$. در نقطه $(2, 1)$ داریم $\\mathbf{a} = 18\\mathbf{i} + 9\\mathbf{j}\\;(\\text{m/s}^2)$ و اندازه آن $\\sqrt{18^2+9^2} = 20.12\\;\\text{m/s}^2$ است.',
        solutionEn:
          '$a_x = 9x = 18\\;\\text{m/s}^2$ and $a_y = 9y = 9\\;\\text{m/s}^2$, so $|\\mathbf{a}| = 20.12\\;\\text{m/s}^2$.',
        solutionLatex: '\\mathbf{a}(2,1) = 18\\mathbf{i} + 9\\mathbf{j}\\;\\text{m/s}^2,\\qquad |\\mathbf{a}| = 20.12\\;\\text{m/s}^2',
      },
      {
        id: 'fm_ch04_ex2',
        questionFa:
          '(داده آموزشی فرضی) آب با سرعت $V = 8.0\\;\\text{m/s}$ از روی قوس پایینی یک سرریز بتنی با شعاع انحنای $R = 16.0\\;\\text{m}$ عبور می‌کند. شتاب عمودی $a_n$ را حساب کرده و نسبت آن به $g$ را بیابید.',
        questionEn:
          '(Hypothetical data) Water flows at $V = 8.0\\;\\text{m/s}$ through a spillway bucket of radius $R = 16.0\\;\\text{m}$. Compute normal acceleration $a_n$ and its ratio to $g$.',
        solutionFa:
          'شتاب عمودی $a_n = V^2/R = 8.0^2 / 16.0 = 4.0\\;\\text{m/s}^2$ است که برابر $4.0 / 9.81 = 0.408\\,g$ (افزایش ۴۱ درصدی وزن ظاهری آب روی کف قوس!) می‌شود.',
        solutionEn:
          '$a_n = 64 / 16 = 4.0\\;\\text{m/s}^2 = 0.408\\,g$, increasing apparent invert pressure by ~41%.',
        solutionLatex: 'a_n = \\frac{V^2}{R} = \\frac{8.0^2}{16.0} = 4.0\\;\\text{m/s}^2 \\approx 0.41\\,g',
      },
    ],
    summaryFa:
      'سینماتیک سیالات حرکت جریان را بدون پرداختن به نیروها توصیف می‌کند: خطوط جریان جهت لحظه‌ای سرعت را نشان می‌دهند، مشتق مادی شتاب را به بخش محلی (زمانی) و همرفتی (مکانی) می‌شکند، تاوایی چرخش ذرات را می‌سنجد و قضیه انتقال رینولدز (RTT) پل مستقیم به معادلات پیوستگی، برنولی/انرژی و مومنتوم در فصول ۵ تا ۷ است.',
    summaryEn:
      'Fluid kinematics describes motion geometry: streamlines track instantaneous velocity, the material derivative splits acceleration into local and convective parts, vorticity measures parcel rotation, and RTT bridges directly to mass, energy, and momentum conservation in Chapters 5–7.',
    references: [
      'Çengel, Y. A., & Cimbala, J. M. (2024). Fluid Mechanics: Fundamentals and Applications (5th Ed. SI), Ch. 4. McGraw Hill.',
      'Munson, B. R., et al. (2021). Fundamentals of Fluid Mechanics (9th Ed. SI), Ch. 4. Wiley.',
      'White, F. M., & Xue, H. (2021). Fluid Mechanics (9th Ed. SI), Ch. 1 (§1.10) & Ch. 3 (§3.2). McGraw Hill.',
    ],
    recommendedCalcId: 'water_env_lab',
    recommendedWaterMode: 'pipe_hydraulics',
    academicExt: {
      lastReviewedDate: '2026-12-16',
      reviewStatus: 'published',
      version: '2.0-fm-phase5',
      waterGroupId: 'group_a',
      standardDisclaimerFa:
        'مدل‌های سینماتیکی و مثال‌های این فصل با «داده آموزشی فرضی» برای درک میدان سرعت، شتاب همرفتی و RTT طراحی شده‌اند؛ تحلیل تفصیلی سازه‌های سرریز در درس CE-805 ارائه می‌شود.',
      standardDisclaimerEn:
        'Kinematics examples use hypothetical educational data to teach velocity fields, convective acceleration, and RTT; detailed spillway design belongs to CE-805.',
      beforeYouStartPrereqs: [
        {
          id: 'fm04_pre_chain',
          conceptFa: 'قاعده زنجیره‌ای مشتق برای تابع $V(x(t), t)$',
          conceptEn: 'Multivariable Chain Rule for $V(x(t), t)$',
          quickCheckFa: 'اگر سرعت تابع مکان و زمان باشد، چرا مشتق کل آن نسبت به زمان فقط $\\partial V/\\partial t$ نیست؟',
          quickCheckEn: 'Why is $dV/dt$ not simply $\\partial V/\\partial t$ when $V = V(x, t)$?',
          remedialTitleFa: 'قاعده زنجیره‌ای برای ذره متحرک',
          remedialTitleEn: 'Chain Rule for a Moving Parcel',
          remedialBodyFa: 'چون مختصه $x$ خود ذره با نرخ $dx/dt = u$ تغییر می‌کند، داریم $\\frac{dV}{dt} = \\frac{\\partial V}{\\partial t} + \\frac{\\partial V}{\\partial x}\\frac{dx}{dt} = \\frac{\\partial V}{\\partial t} + u\\frac{\\partial V}{\\partial x}$.',
          remedialBodyEn: 'Because parcel position changes at $dx/dt = u$, the chain rule adds the convective term $u\\,\\partial V/\\partial x$.',
          remedialLatex: '\\frac{DV}{Dt} = \\frac{\\partial V}{\\partial t} + u\\frac{\\partial V}{\\partial x}',
        },
        {
          id: 'fm04_pre_dot',
          conceptFa: 'ضرب نقطه‌ای بردار سرعت و بردار یکه عمود بر سطح ($\\mathbf{V}\\cdot\\mathbf{n}$)',
          conceptEn: 'Dot Product Flux ($\\mathbf{V}\\cdot\\mathbf{n}$)',
          quickCheckFa: 'اگر جریان با سرعت $V$ عمود بر مقطع ورودی وارد حجم کنترل شود، علامت $\\mathbf{V}\\cdot\\mathbf{n}$ چیست؟',
          quickCheckEn: 'For flow entering normal to a control-volume inlet, what is the sign of $\\mathbf{V}\\cdot\\mathbf{n}$?',
          remedialTitleFa: 'قرارداد علامت سطح کنترل (CS)',
          remedialTitleEn: 'Control Surface Sign Convention',
          remedialBodyFa: 'چون بردار یکه $\\mathbf{n}$ همواره «برون‌سو» تعریف می‌شود، در ورودی زاویه بین $\\mathbf{V}$ و $\\mathbf{n}$ برابر $180^\\circ$ است؛ پس $\\mathbf{V}\\cdot\\mathbf{n} = -V < 0$.',
          remedialBodyEn: 'Because $\\mathbf{n}$ always points outward, at an inlet $\\mathbf{V}$ opposes $\\mathbf{n}$, giving $\\mathbf{V}\\cdot\\mathbf{n} = -V < 0$.',
          remedialLatex: '\\text{Inlet: } \\mathbf{V}\\cdot\\mathbf{n} = -V,\\qquad \\text{Outlet: } \\mathbf{V}\\cdot\\mathbf{n} = +V',
        },
      ],
      beginnerOrientation: {
        whatAndWhyFa: 'سینماتیک پلی است که از آب ساکن (فصل ۳) به آب در حال حرکت (پیوستگی، برنولی، مومنتوم) عبور می‌کند و به ما یاد می‌دهد سرعت و شتاب جریان را روی نقشه فضا بخوانیم.',
        whatAndWhyEn: 'Kinematics bridges hydrostatics (Ch. 3) to fluid dynamics (Ch. 5–7), teaching engineers how to read velocity, streamlines, and acceleration across space.',
        whatEngineerDoesFa: 'مهندس عمران با خطوط جریان شبکه تراوش زیر سد را تحلیل می‌کند، شتاب قوس سرریز را می‌سنجد و با RTT معادلات بقای حجم کنترل را می‌نویسد.',
        whatEngineerDoesEn: 'Civil engineers use streamlines for dam seepage nets, centripetal acceleration for curved spillways, and RTT for control-volume laws.',
        humanProblemSolvedFa: 'پیش‌بینی نواحی تمرکز سرعت، جدایش جریان پشت پایه‌های پل و فشارهای دینامیکی قوس سازه‌های آبی.',
        humanProblemSolvedEn: 'Predicting high-velocity zones, flow separation behind piers, and curved-channel dynamic loads.',
        realProjectAppsFa: [
          'تحلیل شتاب همرفتی در تبدیل‌های لوله، ونتوری‌متر و دهانه آبروها',
          'محاسبه شتاب گریزازمرکز و فشار قوس در حوضچه‌های جهشی سرریز سدها',
          'آماده‌سازی مستقیم معادلات حجم کنترل (RTT) برای پیوستگی، انرژی و مومنتوم',
        ],
        realProjectAppsEn: [
          'Convective acceleration in pipe reducers, Venturi meters, and culvert inlets',
          'Centripetal dynamic loads on curved spillway buckets and river bends',
          'Setting up RTT control-volume balances for Chapters 5–7',
        ],
        everydayExamplesFa: [
          'شتاب گرفتن ناگهانی قایق هنگام ورود از بخش عریض و آرام رودخانه به تنگه باریک و تندآب (شتاب همرفتی)',
          'دود برخاسته از دودکش در باد ثابت که هم‌زمان خط جریان، خط مسیر و خط رگه را نشان می‌دهد',
        ],
        everydayExamplesEn: [
          'A kayak accelerating as a steady river narrows into a gorge (convective acceleration)',
          'Steady chimney smoke tracing identical streamlines, pathlines, and streaklines',
        ],
        foundationalTerms: [
          {
            termFa: 'خط رگه (Streakline)',
            termEn: 'Streakline',
            defFa: 'مکان هندسی لحظه‌ای تمام ذراتی که پیش‌تر از یک نقطه تزریق ثابت (مانند سوزن رنگ در آزمایش رینولدز) عبور کرده‌اند.',
            defEn: 'Instantaneous locus of all fluid parcels that previously passed a fixed dye-injection point.',
          },
        ],
        mathPhysicsPrereqsFa: ['مشتق جزئی و قاعده زنجیره‌ای', 'ضرب نقطه‌ای بردارها', 'فصل ۱ (پایا/غیریکنواخت)'],
        mathPhysicsPrereqsEn: ['Partial derivatives & chain rule', 'Vector dot product', 'Chapter 1 steady/uniform concepts'],
        civilBranchesConnectionFa: 'مستقیماً به پیوستگی (ف۵)، برنولی/انرژی (ف۶)، مومنتوم (ف۷) و شبکه جریان تراوش در خاک (CE-300) وصل می‌شود.',
        civilBranchesConnectionEn: 'Directly prepares Continuity (Ch. 5), Bernoulli/Energy (Ch. 6), Momentum (Ch. 7), and geotechnical flow nets (CE-300).',
        toolsAndSoftwareFa: ['Python/Matplotlib برای ترسیم میدان برداری و خطوط جریان', 'فصل بعدی: معادله پیوستگی'],
        toolsAndSoftwareEn: ['Python/Matplotlib streamline & quiver plots', 'Next chapter: Continuity Equation'],
        lessonRoadmapFa: [
          'گام ۱: میدان اویلری، خطوط جریان، مسیر و رگه',
          'گام ۲: مشتق مادی (شتاب محلی + همرفتی) و مختصات خط جریان',
          'گام ۳: تاوایی و قضیه انتقال رینولدز (پل فصول ۵ تا ۷)',
        ],
        lessonRoadmapEn: [
          'Step 1: Eulerian fields, streamlines, pathlines, and streaklines',
          'Step 2: Material derivative (local + convective) and streamline coordinates',
          'Step 3: Vorticity and the Reynolds Transport Theorem bridge',
        ],
        readinessQuestions: [
          {
            id: 'fm04_rq1',
            qFa: 'در چه شرایطی خط جریان، خط مسیر و خط رگه دقیقاً بر هم منطبق می‌شوند؟',
            qEn: 'Under what condition do streamlines, pathlines, and streaklines coincide identically?',
            optionsFa: ['در هر جریان تراکم‌ناپذیر', 'در جریان پایا (Steady Flow)', 'فقط در جریان آرام'],
            optionsEn: ['Any incompressible flow', 'Steady flow', 'Laminar flow only'],
            correctIndex: 1,
            explanationFa: 'وقتی میدان سرعت با زمان ثابت بماند (پایا)، مسیر هر ذره دقیقاً روی خطوط جریان ثابت می‌لغزد و هر سه خط یکی می‌شوند.',
            explanationEn: 'When the velocity field is time-invariant (steady), particles follow fixed streamlines so all three lines coincide.',
          },
          {
            id: 'fm04_rq2',
            qFa: 'در جریان پایا داخل یک نازل همگرا، کدام جمله شتاب غیرصفر است؟',
            qEn: 'In steady flow through a converging nozzle, which acceleration component is non-zero?',
            optionsFa: ['شتاب محلی ($\\partial V/\\partial t$)', 'شتاب همرفتی ($V\\,\\partial V/\\partial s$)', 'هیچ‌کدام'],
            optionsEn: ['Local acceleration ($\\partial V/\\partial t$)', 'Convective acceleration ($V\\,\\partial V/\\partial s$)', 'Neither'],
            correctIndex: 1,
            explanationFa: 'چون جریان پایاست $\\partial V/\\partial t = 0$ است، اما سرعت در طول نازل افزایش می‌یابد؛ پس شتاب همرفتی $V\\,\\partial V/\\partial s > 0$ است.',
            explanationEn: 'Steadiness sets $\\partial V/\\partial t = 0$, while narrowing area creates positive convective acceleration $V\\,\\partial V/\\partial s > 0$.',
          },
        ],
      },
      physicalInterpretationFa:
        'تصور کنید دماسنجی را از پنجره قطار در حال حرکت به سمت کوهستان بیرون گرفته‌اید: حتی اگر دمای هر شهر در طول روز ثابت بماند ($\\partial T/\\partial t = 0$)، دماسنج شما با نزدیک شدن قطار به قله سردتر می‌شود! این تغییر دما ناشی از حرکت شما در میدان مکانی دماست — دقیقاً همان مفهوم «جمله همرفتی» در مشتق مادی.',
      physicalInterpretationEn:
        'Imagine driving uphill into the mountains while each town’s temperature stays steady ($\\partial T/\\partial t = 0$): your car thermometer still drops because you move through a spatial temperature gradient—that is convective rate of change.',
      methodComparisonFa:
        'مختصات کارتزین ($x, y, z$) برای مدل‌سازی عددی و CFD عمومی است، در حالی که مختصات خط جریان ($s, n$) بهترین شهود فیزیکی را برای درک افت فشار برنولی (در امتداد $s$) و فشار گریزازمرکز قوس سرریز (در امتداد $n$) در مهندسی عمران فراهم می‌کند.',
      methodComparisonEn:
        'Cartesian coordinates suit general numerical/CFD analysis, whereas streamline coordinates ($s, n$) give unmatched civil intuition along nozzles ($a_s$) and curved spillways ($a_n$).',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'برای ذره‌ای در موقعیت $(x(t), y(t), z(t))$، با اعمال قاعده زنجیره‌ای بر $\\mathbf{V}(x,y,z,t)$ و جایگذاری $dx/dt = u, dy/dt = v, dz/dt = w$، عملگر مشتق مادی $\\frac{D}{Dt} = \\frac{\\partial}{\\partial t} + u\\frac{\\partial}{\\partial x} + v\\frac{\\partial}{\\partial y} + w\\frac{\\partial}{\\partial z}$ به دست می‌آید.',
          derivationEn: 'Applying the multivariable chain rule to $\\mathbf{V}(x(t),y(t),z(t),t)$ with $dx/dt = u, dy/dt = v, dz/dt = w$ yields the material derivative operator.',
          assumptionsFa: ['فرض پیوستار و مشتق‌پذیری پیوسته میدان سرعت'],
          assumptionsEn: ['Continuum flow with continuously differentiable velocity fields'],
          limitationsFa: ['در ناپیوستگی‌های شدید مانند پرش هیدرولیکی (ف۱۲)، فرم انتگرالی حجم کنترل (RTT) جایگزین فرم دیفرانسیلی می‌شود.'],
          limitationsEn: ['Across sharp discontinuities like hydraulic jumps (Ch. 12), integral control-volume RTT replaces differential forms.'],
          standardBasis: 'Çengel 5e §4-1 · Munson 9e §4.2',
        },
        {
          formulaIndex: 2,
          derivationFa: 'با مقایسه سیستم و حجم کنترل منطبق بر آن در زمان $t$ و پس از بازه بی‌نهایت کوچک $\\Delta t$، تغییر $B_{\\text{sys}}$ برابر تغییر درون CV به علاوه مقدار خارج‌شده از مرز خروجی منهای مقدار واردشده از مرز ورودی است که در حد $\\Delta t \\to 0$ به انتگرال حجمی و سطحی RTT می‌انجامد.',
          derivationEn: 'Tracking a system coinciding with a fixed CV at time $t$ over $\\Delta t \\to 0$ equates $DB_{\\text{sys}}/Dt$ to CV storage rate plus net outward boundary flux across CS.',
          assumptionsFa: ['حجم کنترل ثابت و تغییرشکل‌ناپذیر در چارچوب مرجع لخت'],
          assumptionsEn: ['Fixed, non-deforming control volume in an inertial frame'],
          limitationsFa: ['برای حجم کنترل متحرک باید سرعت نسبی $\\mathbf{V}_r = \\mathbf{V} - \\mathbf{V}_{\\text{CS}}$ در انتگرال سطحی جایگزین شود.'],
          limitationsEn: ['Moving control volumes require relative velocity $\\mathbf{V}_r = \\mathbf{V} - \\mathbf{V}_{\\text{CS}}$ in the flux integral.'],
          standardBasis: 'Munson 9e §4.4 · White 9e §3.2',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ — مثال مفهومی/تحلیلی (معادله خط جریان)',
          levelEn: 'Level 1 — Basic Analytical Example (Streamline Equation)',
          standardBasisFa: 'ترسیم خطوط جریان در گوشه دیواره سرریز (Çengel 5e §4-2)',
          standardBasisEn: 'Corner Stagnation Streamlines (Çengel 5e §4-2)',
          titleFa: 'استخراج معادله خط جریان و بردار شتاب در جریان گوشه دیواره ($u = 2x, v = -2y$)',
          titleEn: 'Streamline Equation & Acceleration in a 2D Wall-Corner Flow ($u = 2x, v = -2y$)',
          givenFa:
            '(داده آموزشی فرضی) جریان پایای دوبعدی در نزدیکی گوشه یک دیواره بتنی با $u = 2x\\;(\\text{m/s})$ و $v = -2y\\;(\\text{m/s})$ مدل شده است. (الف) معادله خط جریان گذرنده از نقطه $(1, 3)\\;\\text{m}$ و (ب) بردار شتاب را بیابید.',
          givenEn:
            '(Hypothetical data) Steady 2D corner flow has $u = 2x\\;(\\text{m/s})$ and $v = -2y\\;(\\text{m/s})$. Find (a) the streamline through $(1, 3)\\;\\text{m}$ and (b) the acceleration field.',
          assumptionsFa: ['جریان پایا و دوبعدی در ربع اول ($x > 0, y > 0$) است'],
          assumptionsEn: ['Steady 2D flow in the first quadrant ($x > 0, y > 0$)'],
          steps: [
            {
              fa: 'گام ۱ — جداسازی متغیرها در معادله خط جریان $dy/dx = v/u$:',
              en: 'Step 1 — Separate variables in $dy/dx = v/u$:',
              latex: '\\frac{dy}{dx} = \\frac{-2y}{2x} = -\\frac{y}{x} \\implies \\frac{dy}{y} + \\frac{dx}{x} = 0 \\implies xy = C',
            },
            {
              fa: 'گام ۲ — تعیین ثابت $C$ برای نقطه $(1, 3)$ و محاسبه شتاب همرفتی:',
              en: 'Step 2 — Evaluate $C$ at $(1, 3)$ and compute convective acceleration:',
              latex: 'C = 1 \\times 3 = 3 \\implies xy = 3\\;\\text{m}^2,\\qquad a_x = u\\frac{\\partial u}{\\partial x} = 4x,\\quad a_y = v\\frac{\\partial v}{\\partial y} = 4y',
            },
          ],
          answerFa: 'خط جریان یک هذلولی به معادله $xy = 3\\;\\text{m}^2$ و بردار شتاب برابر $\\mathbf{a} = 4x\\mathbf{i} + 4y\\mathbf{j}\\;(\\text{m/s}^2)$ است (در نقطه سکون گوشه $(0,0)$ هم سرعت و هم شتاب صفرند).',
          answerEn: 'The streamline is hyperbola $xy = 3\\;\\text{m}^2$, and $\\mathbf{a} = 4x\\mathbf{i} + 4y\\mathbf{j}\\;(\\text{m/s}^2)$.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح ۲ — مثال چندمرحله‌ای عمران (ناپایا + همرفتی)',
          levelEn: 'Level 2 — Multi-Step Civil Example (Unsteady + Convective)',
          standardBasisFa: 'مجموع شتاب محلی و همرفتی در تخلیه آبگیر (Munson 9e §4.2)',
          standardBasisEn: 'Combined Local & Convective Acceleration (Munson 9e §4.2)',
          titleFa: 'محاسبه شتاب کل در دهانه همگرای یک کانال آبگیر هنگام کاهش دبی (جریان ناپایا و غیریکنواخت)',
          titleEn: 'Net Acceleration in a Draining Converging Channel Intake (Unsteady & Non-Uniform)',
          givenFa:
            '(داده آموزشی فرضی) هنگام بستن تدریجی دریچه بالادست، سرعت جریان در یک دهانه همگرا به‌صورت $V(x, t) = (1.5 + 0.5x)(1 - 0.1t)\\;(\\text{m/s})$ برای $0 \\le t \\le 5\\;\\text{s}$ تغییر می‌کند. در موقعیت $x = 2.0\\;\\text{m}$ و لحظه $t = 2.0\\;\\text{s}$، شتاب محلی، شتاب همرفتی و شتاب کل را بیابید.',
          givenEn:
            '(Hypothetical data) During gate closure, velocity in a converging intake follows $V(x,t) = (1.5 + 0.5x)(1 - 0.1t)\\;(\\text{m/s})$. At $x = 2.0\\;\\text{m}$ and $t = 2.0\\;\\text{s}$, compute local, convective, and total acceleration.',
          assumptionsFa: ['جریان یک‌بعدی در امتداد محور $x$ است'],
          assumptionsEn: ['One-dimensional flow along the $x$-axis'],
          steps: [
            {
              fa: 'گام ۱ — سرعت لحظه‌ای در $(x = 2.0\\;\\text{m}, t = 2.0\\;\\text{s})$:',
              en: 'Step 1 — Instantaneous velocity at $(2.0, 2.0)$:',
              latex: 'V(2, 2) = (1.5 + 0.5 \\times 2.0)(1 - 0.1 \\times 2.0) = 2.5 \\times 0.8 = 2.00\\;\\text{m/s}',
            },
            {
              fa: 'گام ۲ — محاسبه شتاب محلی (کاهنده به دلیل بستن دریچه):',
              en: 'Step 2 — Local acceleration (decelerating due to gate closure):',
              latex: 'a_{\\text{local}} = \\frac{\\partial V}{\\partial t} = (1.5 + 0.5x)(-0.1) = 2.5(-0.1) = -0.25\\;\\text{m/s}^2',
            },
            {
              fa: 'گام ۳ — محاسبه شتاب همرفتی (افزاینده به دلیل همگرایی) و شتاب کل:',
              en: 'Step 3 — Convective acceleration (converging) and net acceleration:',
              latex: 'a_{\\text{conv}} = V\\frac{\\partial V}{\\partial x} = 2.00 \\times [0.5(1 - 0.2)] = +0.80\\;\\text{m/s}^2 \\implies a_x = -0.25 + 0.80 = +0.55\\;\\text{m/s}^2',
            },
          ],
          answerFa: 'با آنکه دبی کل در حال کاهش است ($a_{\\text{local}} = -0.25\\;\\text{m/s}^2$)، به دلیل همگرایی قوی کانال ($a_{\\text{conv}} = +0.80\\;\\text{m/s}^2$) هر ذره عبوری همچنان با شتاب خالص $+0.55\\;\\text{m/s}^2$ تندتر می‌شود!',
          answerEn: 'Despite falling discharge ($a_{\\text{local}} = -0.25\\;\\text{m/s}^2$), strong spatial convergence ($+0.80\\;\\text{m/s}^2$) yields a positive net parcel acceleration of $+0.55\\;\\text{m/s}^2$.',
        },
        {
          level: 'advanced',
          levelFa: 'سطح ۳ — مثال چالشی (انحنای سرریز و تاوایی جریان مستقیم)',
          levelEn: 'Level 3 — Challenging Example (Spillway Bend & Straight-Flow Vorticity)',
          standardBasisFa: 'شتاب عمودی و تاوایی (White 9e §1.10 & Çengel 5e §4-4)',
          standardBasisEn: 'Normal Acceleration & Shear Vorticity (White 9e §1.10)',
          titleFa: 'تحلیل شتاب عمودی در قوس سرریز و اثبات چرخشی بودن جریان مستقیم کوئت',
          titleEn: 'Curved Spillway Centripetal Acceleration & Proof That Straight Couette Flow Is Rotational',
          givenFa:
            '(داده آموزشی فرضی) (الف) در قوس پایینی یک سرریز با شعاع $R = 9.0\\;\\text{m}$ و سرعت آب $V = 6.0\\;\\text{m/s}$، شتاب عمودی $a_n$ چقدر است؟ (ب) در جریان مستقیم کوئت $u = (U/h)y$ و $v = 0$ با $U = 1.2\\;\\text{m/s}$ و $h = 0.02\\;\\text{m}$، تاوایی $\\zeta_z$ و سرعت زاویه‌ای ذره $\\omega_z$ را محاسبه کنید.',
          givenEn:
            '(Hypothetical data) (a) Find normal acceleration $a_n$ for $V = 6.0\\;\\text{m/s}$ in a spillway bend of radius $R = 9.0\\;\\text{m}$. (b) Compute vorticity $\\zeta_z$ and angular velocity $\\omega_z$ for straight Couette flow $u = (U/h)y, v = 0$ with $U = 1.2\\;\\text{m/s}, h = 0.02\\;\\text{m}$.',
          assumptionsFa: ['جریان دوبعدی و بدون لغزش در دیواره‌ها'],
          assumptionsEn: ['2D incompressible flow with no-slip walls'],
          steps: [
            {
              fa: 'گام ۱ — محاسبه شتاب عمودی به سمت مرکز انحنای قوس سرریز:',
              en: 'Step 1 — Centripetal normal acceleration:',
              latex: 'a_n = \\frac{V^2}{R} = \\frac{6.0^2}{9.0} = 4.0\\;\\text{m/s}^2 \\approx 0.41\\,g',
            },
            {
              fa: 'گام ۲ — محاسبه تاوایی و سرعت زاویه‌ای در جریان مستقیم کوئت:',
              en: 'Step 2 — Vorticity and angular rotation rate in straight Couette flow:',
              latex: '\\zeta_z = \\frac{\\partial v}{\\partial x} - \\frac{\\partial u}{\\partial y} = 0 - \\frac{U}{h} = -\\frac{1.2}{0.02} = -60\\;\\text{s}^{-1} \\implies \\omega_z = \\frac{\\zeta_z}{2} = -30\\;\\text{rad/s}',
            },
          ],
          answerFa: '(الف) $a_n = 4.0\\;\\text{m/s}^2$؛ (ب) با آنکه خطوط جریان کوئت کاملاً مستقیم‌اند، گرادیان سرعت باعث چرخش ساعتگرد ذرات با $\\omega_z = -30\\;\\text{rad/s}$ می‌شود (جریان کاملاً چرخشی!).',
          answerEn: '(a) $a_n = 4.0\\;\\text{m/s}^2$; (b) despite perfectly straight streamlines, velocity shear spins parcels clockwise at $\\omega_z = -30\\;\\text{rad/s}$ (rotational flow!).',
        },
      ],
      caseStudies: [
        {
          id: 'fm04_case_flip_bucket',
          titleFa: 'مطالعه موردی فرضی: ترک‌خوردگی کف بتنی قوس سرریز به دلیل نادیده گرفتن شتاب عمودی $V^2/R$',
          titleEn: 'Hypothetical Case Study: Spillway Invert Cracking From Omitting Centripetal $V^2/R$ Load',
          contextFa: 'طراحی کف بتنی قوس انتهایی یک تندآب با سرعت بالا (داده آموزشی فرضی).',
          contextEn: 'Concrete lining of a high-velocity chute flip bucket (hypothetical data).',
          isHypothetical: true,
          standardBasis: 'Streamline Curvature Pressure · USBR / Munson Ch. 4',
          problemFa:
            'طراحی اولیه دال کف تنها بر اساس عمق هیدرواستاتیکی آب ($p = \\gamma y$) انجام شده بود، در حالی که سرعت $14\\;\\text{m/s}$ در قوس به شعاع $R = 12\\;\\text{m}$ شتاب عمودی $a_n = 16.3\\;\\text{m/s}^2 \\approx 1.66\\,g$ ایجاد می‌کرد.',
          problemEn:
            'Initial slab design used only hydrostatic pressure $\\gamma y$, omitting centripetal acceleration $a_n = 14^2/12 = 16.3\\;\\text{m/s}^2 \\approx 1.66g$.',
          solutionSummaryFa:
            'با اضافه کردن فشار دینامیکی انحنا ($\\Delta p \\approx \\rho y V^2 / R$) به بار هیدرواستاتیکی، ضخامت و آرماتوربندی دال کف قوس و مهاربندی آن به سنگ بستر اصلاح شد.',
          solutionSummaryEn:
            'Adding curvature pressure $\\rho y V^2/R$ to hydrostatic weight corrected slab thickness, reinforcement, and bedrock anchoring.',
          lessonsLearnedFa: [
            'هرجا خطوط جریان انحنای شدید دارند، توزیع فشار دیگر هیدرواستاتیکی نیست!',
            'در قوس مقعر (کف سرریز) فشار افزایش و در تاج محدب (تاج سرریز) فشار کاهش می‌یابد (ریسک کاویتاسیون!).',
          ],
          lessonsLearnedEn: [
            'Strong streamline curvature invalidates simple hydrostatic pressure distribution.',
            'Concave bends increase floor pressure; convex crests reduce pressure (raising cavitation risk).',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'fm04_wt_1',
          level: 'basic',
          titleFa: 'حل تعاملی گام‌به‌گام: سرعت و شتاب همرفتی در کانال همگرا',
          titleEn: 'Interactive Walkthrough: Velocity & Convective Acceleration in a Converging Channel',
          contextFa: '(داده آموزشی فرضی) جریان پایایی در یک تبدیل کانال با قانون سرعت $V(x) = 1.0 + 2.0\\,x\\;(\\text{m/s})$ برقرار است. مقادیر را در نقطه $x = 1.5\\;\\text{m}$ بیابید.',
          contextEn: '(Hypothetical data) Steady flow in a converging channel obeys $V(x) = 1.0 + 2.0\\,x\\;(\\text{m/s})$. Evaluate at $x = 1.5\\;\\text{m}$.',
          steps: [
            {
              id: 'fm04_wt_s1',
              promptFa: 'گام ۱: سرعت جریان $V$ در موقعیت $x = 1.5\\;\\text{m}$ چند متر بر ثانیه است؟',
              promptEn: 'Step 1: Compute velocity $V$ at $x = 1.5\\;\\text{m}$ in $\\text{m/s}$.',
              inputType: 'number',
              unit: 'm/s',
              expectedNumber: 4.0,
              tolerance: 0.05,
              hintFa: '$x = 1.5$ را مستقیماً در $V(x) = 1.0 + 2.0x$ جایگذاری کنید.',
              hintEn: 'Substitute $x = 1.5$ into $V(x) = 1.0 + 2.0x$.',
              simplerExampleFa: 'در $x = 0$ سرعت برابر $1.0\\;\\text{m/s}$ است.',
              simplerExampleEn: 'At $x = 0$, $V = 1.0\\;\\text{m/s}$.',
              deeperNoteFa: 'افزایش خطی سرعت در طول $x$ نشان‌دهنده کاهش پیوسته سطح مقطع جریان است.',
              deeperNoteEn: 'Linear spatial velocity growth reflects continuous cross-sectional contraction.',
              remedialNoteFa: '$1.0 + 2.0(1.5) = 1.0 + 3.0 = 4.0\\;\\text{m/s}$.',
              remedialNoteEn: '$1.0 + 2.0(1.5) = 4.0\\;\\text{m/s}$.',
              misconceptions: [],
              solutionFa: '$V(1.5) = 1.0 + 2.0(1.5) = 4.0\\;\\text{m/s}$.',
              solutionEn: '$V(1.5) = 4.0\\;\\text{m/s}$.',
              solutionLatex: 'V(1.5) = 1.0 + 2.0(1.5) = 4.0\\;\\text{m/s}',
            },
            {
              id: 'fm04_wt_s2',
              promptFa: 'گام ۲: شتاب کل ذره سیال $a_x$ در $x = 1.5\\;\\text{m}$ چند $\\text{m/s}^2$ است؟',
              promptEn: 'Step 2: Compute total parcel acceleration $a_x$ at $x = 1.5\\;\\text{m}$ in $\\text{m/s}^2$.',
              inputType: 'number',
              unit: 'm/s²',
              expectedNumber: 8.0,
              tolerance: 0.1,
              hintFa: 'چون جریان پایاست $a_x = V (dV/dx)$ است که در آن $dV/dx = 2.0\\;\\text{s}^{-1}$ است.',
              hintEn: 'For steady flow, $a_x = V(dV/dx)$ where $dV/dx = 2.0\\;\\text{s}^{-1}$.',
              simplerExampleFa: 'در $x = 0$ با $V = 1.0\\;\\text{m/s}$ داریم $a_x = 1.0 \\times 2.0 = 2.0\\;\\text{m/s}^2$.',
              simplerExampleEn: 'At $x = 0$, $a_x = 1.0 \\times 2.0 = 2.0\\;\\text{m/s}^2$.',
              deeperNoteFa: 'توجه کنید $dV/dx$ ثابت است اما چون در $V$ ضرب می‌شود، شتاب همرفتی در طول نازل رشد می‌کند.',
              deeperNoteEn: 'Even though $dV/dx$ is constant, multiplying by growing $V$ makes $a_x$ increase downstream.',
              remedialNoteFa: 'فراموش نکنید $dV/dx$ را در خود $V = 4.0$ ضرب کنید: $4.0 \\times 2.0 = 8.0\\;\\text{m/s}^2$.',
              remedialNoteEn: 'Multiply $V = 4.0$ by $dV/dx = 2.0$ to get $8.0\\;\\text{m/s}^2$.',
              misconceptions: [
                {
                  matchRange: [-0.05, 0.05],
                  feedbackFa: 'صفر شتاب «محلی» است نه شتاب کل! جریان پایای همگرا دارای شتاب همرفتی $V(dV/dx)$ است.',
                  feedbackEn: 'Zero is only local acceleration; steady converging flow has non-zero convective acceleration $V(dV/dx)$.',
                },
                {
                  matchRange: [1.9, 2.1],
                  feedbackFa: '$2.0\\;\\text{s}^{-1}$ فقط $dV/dx$ است؛ باید در $V = 4.0\\;\\text{m/s}$ ضرب شود!',
                  feedbackEn: '$2.0\\;\\text{s}^{-1}$ is just $dV/dx$; multiply by $V = 4.0\\;\\text{m/s}$!',
                },
              ],
              solutionFa: '$a_x = V\\frac{dV}{dx} = 4.0 \\times 2.0 = 8.0\\;\\text{m/s}^2$.',
              solutionEn: '$a_x = 4.0 \\times 2.0 = 8.0\\;\\text{m/s}^2$.',
              solutionLatex: 'a_x = V\\frac{dV}{dx} = 4.0 \\times 2.0 = 8.0\\;\\text{m/s}^2',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'fm04_te_1',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا دو خط جریان در یک میدان سرعت پیوسته (به جز در نقاط سکون $\\mathbf{V} = \\mathbf{0}$) هرگز نمی‌توانند یکدیگر را قطع کنند؟',
          questionEn: 'Why can two streamlines never intersect in a continuous flow (except at stagnation points $\\mathbf{V} = \\mathbf{0}$)?',
          solutionFa: 'اگر دو خط جریان یکدیگر را قطع می‌کردند، یک ذره سیال در نقطه تقاطع باید همزمان دو بردار سرعت با جهت‌های مختلف می‌داشت که از نظر فیزیکی غیرممکن است.',
          solutionEn: 'An intersection would assign two distinct velocity directions to a single fluid parcel simultaneously, which is physically impossible.',
        },
        {
          id: 'fm04_te_2',
          category: 'numerical',
          categoryFa: 'محاسباتی',
          categoryEn: 'Numerical',
          questionFa: '(داده آموزشی فرضی) اگر در یک جریان دوبعدی $u = 4y$ و $v = 0$ باشد، تاوایی $\\zeta_z$ و سرعت زاویه‌ای $\\omega_z$ چقدر است؟ آیا جریان غیرچرخشی است؟',
          questionEn: '(Hypothetical data) Given $u = 4y$ and $v = 0$, compute $\\zeta_z$ and $\\omega_z$. Is the flow irrotational?',
          solutionFa: '$\\zeta_z = \\partial v/\\partial x - \\partial u/\\partial y = 0 - 4 = -4\\;\\text{s}^{-1}$ و $\\omega_z = -2\\;\\text{rad/s}$. چون $\\zeta_z \\neq 0$ است، جریان چرخشی (Rotational) است.',
          solutionEn: '$\\zeta_z = -4\\;\\text{s}^{-1}$, $\\omega_z = -2\\;\\text{rad/s}$; rotational flow.',
          solutionLatex: '\\zeta_z = -4\\;\\text{s}^{-1},\\qquad \\omega_z = -2\\;\\text{rad/s}',
        },
        {
          id: 'fm04_te_3',
          category: 'combined',
          categoryFa: 'ترکیبی (قضیه انتقال رینولدز)',
          categoryEn: 'Combined (RTT Bridge)',
          questionFa: 'در قضیه انتقال رینولدز برای بقای جرم، خاصیت $B$ و $b$ را چه قرار می‌دهیم و حاصل آن برای حجم کنترل ثابت در جریان پایا چیست؟',
          questionEn: 'For conservation of mass in RTT, what are $B$ and $b$, and what does RTT reduce to for a steady fixed CV?',
          solutionFa: '$B = m$ و $b = 1$ قرار می‌دهیم. چون جرم سیستم ثابت است ($Dm/Dt = 0$) و در جریان پایا $\\partial/\\partial t = 0$ است، داریم $\\int_{\\text{CS}} \\rho(\\mathbf{V}\\cdot\\mathbf{n})\\,dA = 0$ یعنی دبی جرمی ورودی برابر خروجی است.',
          solutionEn: 'Setting $B = m, b = 1$ with steady flow yields $\\int_{\\text{CS}} \\rho(\\mathbf{V}\\cdot\\mathbf{n})\\,dA = 0$ (mass in equals mass out).',
          solutionLatex: '\\int_{\\text{CS}} \\rho(\\mathbf{V}\\cdot\\mathbf{n})\\,dA = 0 \\implies \\sum \\dot{m}_{\\text{in}} = \\sum \\dot{m}_{\\text{out}}',
        },
        {
          id: 'fm04_te_4',
          category: 'quiz',
          categoryFa: 'خودسنجی چهارگزینه‌ای',
          categoryEn: 'Self-Check Quiz',
          questionFa: 'کدام گزاره درباره شتاب ذرات سیال صحیح است؟',
          questionEn: 'Which statement about fluid parcel acceleration is correct?',
          optionsFa: [
            'در جریان پایا، شتاب همیشه صفر است',
            'در جریان یکنواخت، شتاب همرفتی صفر است اما شتاب محلی می‌تواند غیرصفر باشد',
            'شتاب همرفتی فقط در جریان‌های ناپایا ظاهر می‌شود',
            'شتاب عمودی $V^2/R$ در مسیر منحنی همیشه صفر است',
          ],
          optionsEn: [
            'In steady flow, acceleration is always zero',
            'In uniform flow, convective acceleration is zero while local acceleration may be non-zero',
            'Convective acceleration appears only in unsteady flows',
            'Normal acceleration $V^2/R$ is zero along curved paths',
          ],
          correctIndex: 1,
          solutionFa: 'در جریان یکنواخت ($\\partial\\mathbf{V}/\\partial s = 0$) جمله همرفتی صفر است؛ اما اگر دبی با زمان تغییر کند (مثل باز کردن شیر یک لوله مستقیم)، شتاب محلی $\\partial\\mathbf{V}/\\partial t \\neq 0$ خواهد بود.',
          solutionEn: 'Uniform flow eliminates spatial gradients (zero convective term), while unsteady flow rate changes still generate local acceleration $\\partial\\mathbf{V}/\\partial t \\neq 0$.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'شتاب همرفتی', termEn: 'Convective Acceleration', symbol: '(V·∇)V', noteFa: 'شتاب ناشی از تغییر مکانی سرعت؛ حتی در جریان پایا غیرصفر است', noteEn: 'Acceleration due to spatial velocity change; non-zero even in steady nozzles' },
        { termFa: 'تاوایی', termEn: 'Vorticity', symbol: 'ζ = ∇ × V', noteFa: 'دو برابر سرعت زاویه‌ای ذره سیال؛ معیار چرخشی یا غیرچرخشی بودن جریان', noteEn: 'Twice local angular velocity; distinguishes rotational vs. irrotational flow' },
        { termFa: 'قضیه انتقال رینولدز', termEn: 'Reynolds Transport Theorem', symbol: 'RTT', noteFa: 'پل ریاضی انتقال قوانین سیستم به معادلات حجم کنترل در فصول ۵ تا ۷', noteEn: 'Bridge converting system laws into control-volume equations (Ch. 5–7)' },
      ],
      bibliographyIds: ['bib_w_cengel_fluids', 'bib_w_munson_fluids', 'bib_w_white_fluids', 'bib_w_mit_1060'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'fm_ch03',
          labelFa: 'فصل ۳: استاتیک سیالات و نیروهای هیدرواستاتیکی (FM-03)',
          labelEn: 'Chapter 3: Fluid Statics & Hydrostatic Forces (FM-03)',
          relationFa: 'فصل قبلی در مسیر ۱۴ فصلی مکانیک سیالات',
          relationEn: 'Preceding chapter in the 14-chapter Fluid Mechanics sequence',
          direction: 'prerequisite',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_fluids',
          labelFa: 'بازگشت به نمای جامع ۱۴ فصل و استودیوی سیالات (CE-801)',
          labelEn: 'Return to 14-Chapter Course Hub & Studio (CE-801)',
          relationFa: 'دسترسی به نقشه فصول ۵ تا ۱۴ (پیوستگی، برنولی، مومنتوم و...) و آزمایشگاه تعاملی',
          relationEn: 'Access Chapters 5–14 roadmap and live interactive Fluid Studio',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fm04_fc1',
          category: 'formula',
          frontFa: 'رابطه شتاب در مختصات خط جریان ($s, n$) چیست؟',
          frontEn: 'Acceleration components in streamline coordinates ($s, n$)?',
          backFa: 'مماسی: $a_s = \\frac{\\partial V}{\\partial t} + V\\frac{\\partial V}{\\partial s}$ و عمودی به سمت مرکز انحنا: $a_n = \\frac{V^2}{R}$.',
          backEn: 'Tangential $a_s = \\partial V/\\partial t + V\\,\\partial V/\\partial s$ and normal $a_n = V^2/R$.',
          latex: 'a_s = \\frac{\\partial V}{\\partial t} + V\\frac{\\partial V}{\\partial s},\\qquad a_n = \\frac{V^2}{R}',
        },
        {
          id: 'fm04_fc2',
          category: 'conceptual',
          frontFa: 'آیا یک جریان با خطوط کاملاً مستقیم می‌تواند «چرخشی» ($\\zeta \\neq 0$) باشد؟',
          frontEn: 'Can a flow with perfectly straight streamlines be rotational ($\\zeta \\neq 0$)?',
          backFa: 'بله! در جریان برشی کوئت ($u = ky, v = 0$) خطوط جریان مستقیم‌اند اما گرادیان سرعت باعث چرخش ذرات ($\\zeta_z = -k \\neq 0$) می‌شود.',
          backEn: 'Yes—in straight Couette shear flow ($u = ky$), velocity shear rotates parcels with $\\zeta_z = -k \\neq 0$.',
        },
        {
          id: 'fm04_fc3',
          category: 'formula',
          frontFa: 'معادله قضیه انتقال رینولدز (RTT) برای حجم کنترل ثابت چیست؟',
          frontEn: 'Reynolds Transport Theorem for a fixed Control Volume?',
          backFa: 'نرخ تغییر $B$ سیستم برابر نرخ انباشت در CV به‌علاوه شار خالص خروجی از سطح کنترل CS است.',
          backEn: 'System rate equals CV storage rate plus net outward boundary flux across CS.',
          latex: '\\frac{DB_{\\text{sys}}}{Dt} = \\frac{\\partial}{\\partial t}\\int_{\\text{CV}}\\rho b\\,d\\forall + \\int_{\\text{CS}}\\rho b(\\mathbf{V}\\cdot\\mathbf{n})\\,dA',
        },
      ],
      qualityRubric: {
        depth25: 25,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 10,
        practice10: 10,
        ux5: 5,
      },
    },
  },
};
