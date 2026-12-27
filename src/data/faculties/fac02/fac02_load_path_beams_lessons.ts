import type {
  AcademicModuleMetadata,
  StandardUniversityLesson,
} from '../../university_lessons_types';

export const FAC02_LOAD_PATH_BEAMS_LESSONS: Record<string, StandardUniversityLesson> = {
  f2_intro_foundations: {
    subtopicId: 'f2_intro_foundations',
    facultyId: 'fac02',
    code: 'SA-101',
    titleFa: 'آشنایی با تحلیل سازه از صفر: سیستم‌های باربر، بارها، تکیه‌گاه‌ها و قرارداد علامت',
    titleEn: 'Structural Analysis from Zero: Load Paths, Structural Forms, Loads, Supports & Sign Conventions',
    prerequisitesFa: [
      'دانش پایه فیزیک و ریاضی دبیرستان (مثلثات مقدماتی و مفهوم نیرو)',
      'هیچ پیش‌نیاز قبلی دانشگاهی فرض نشده است؛ تمام مفاهیم از پایه معرفی می‌شوند',
    ],
    prerequisitesEn: [
      'High-school physics & algebra (force intuition and basic trigonometry)',
      'Zero prior civil-engineering background assumed; all core terms are introduced from scratch',
    ],
    learningObjectivesFa: [
      'تمایز دقیق میان تحلیل سازه، طراحی سازه، استاتیک، مقاومت مصالح و دینامیک سازه‌ها در یک پروژه واقعی',
      'ردیابی کامل مسیر انتقال بار (Load Path) از دال سقف به تیر، ستون، پی و خاک در ساختمان و پل',
      'طبقه‌بندی سیستم‌های باربر (تیر، ستون، خرپا، قاب، قوس، شبکه و سازه فضاکار) و انواع بارهای مرده، زنده، متمرکز، گسترده، حرارتی و متحرک',
      'تشخیص تکیه‌گاه‌های غلتکی، مفصلی، گیردار و مفصل داخلی به همراه تعداد و جهت واکنش‌های تکیه‌گاهی',
      'اعمال دستگاه مختصات کلی و قرارداد علامت استاندارد خمشی/برشی در مسائل عددی بدون خطای علامت',
    ],
    learningObjectivesEn: [
      'Distinguish Structural Analysis from Structural Design, Statics, Mechanics of Materials, and Dynamics',
      'Trace gravity and lateral load paths through slab, joist, girder, column, footing, and foundation soil',
      'Classify structural forms (beam, column, truss, frame, arch, grid, space frame) and load types (dead, live, point, UDL, thermal, moving)',
      'Identify roller, pin, fixed supports and internal hinges with exact reaction components',
      'Apply consistent global coordinates and internal beam sign conventions without sign errors',
    ],
    introductionFa:
      'تحلیل سازه دانشی است که پیش از ساخت یک ساختمان، پل یا سوله به ما پاسخ می‌دهد: «وقتی وزن خود سازه، انسان‌ها، خودروها، باد یا زلزله به سازه وارد می‌شوند، هر تیر و ستون چه نیرویی تحمل می‌کند و چقدر تغییرمکان می‌دهد؟» انسان از قرن‌ها پیش با آزمون‌وخطا پل‌های سنگی می‌ساخت، اما از زمان گالیله، قانون هوک (Hooke)، نظریه تیر اویلر–برنولی (Euler–Bernoulli)، روش‌های کلاسیک ماکسول/مور/هاردی کراس و امروز روش‌های ماتریسی و اجزای محدود، تحلیل سازه به زبان کمی و مطمئن ایمنی تبدیل شده است.',
    introductionEn:
      'Structural analysis answers a vital engineering question before any concrete is poured or steel is erected: when gravity, occupancy, vehicles, wind, or earthquakes act on a structure, what forces and deformations develop in each component? From Galileo and Hooke through Euler–Bernoulli beam theory, classical energy/moment-distribution methods, and modern matrix FEM, structural analysis provides the quantitative foundation of safe civil infrastructure.',
    conceptualExplanationFa: [
      '۱) تفاوت تحلیل سازه و طراحی سازه (Analysis vs. Design): در «تحلیل سازه»، هندسه سازه، ابعاد تقریبی، نوع مصالح ($E, A, I$) و بارها معلوم هستند و ما به‌دنبال یافتن واکنش‌های تکیه‌گاهی، نیروهای داخلی ($N, V, M$) و تغییرشکل‌ها ($\\Delta, \\theta$) هستیم. در «طراحی سازه» (مانند طراحی بتنی یا فولادی بر اساس آیین‌نامه)، از خروجی‌های تحلیل استفاده می‌کنیم تا ابعاد اقتصادی مقطع، نمره میلگرد یا ضخامت ورق اتصال را تعیین و ایمنی را کنترل کنیم. استاتیک تعادل اجسام صلب را بررسی می‌کند؛ مقاومت مصالح رابطه تنش–کرنش و مقطع یک عضو را تحلیل می‌کند؛ تحلیل سازه کل مجموعه به‌هم‌پیوسته اعضا (خرپا، قاب، شبکه) را مدل‌سازی می‌کند؛ و دینامیک اثر زمان، جرم و شتاب زلزله را می‌افزاید.',
      '۲) مسیر انتقال بار و فرم‌های سازه‌ای (Load Path & Structural Forms): وقتی روی کف طبقه سوم می‌ایستید، وزن شما ابتدا به «دال سقف (Slab)» وارد می‌شود؛ دال بار را به «تیرهای فرعی و اصلی (Beams/Girders)» می‌دهد که با خمش و برش آن را حمل می‌کنند؛ تیرها نیرو را به «ستون‌ها (Columns)» منتقل می‌کنند که عمدتاً تحت فشار محوری هستند؛ و ستون‌ها بار را از طریق «پی (Footing)» به «خاک بستر» می‌رسانند. در دهانه‌های بلند یا کاربری‌های خاص، به‌جای تیر ساده از «خرپا (Truss)» با اعضای دوصله‌ای کششی/فشاری، «قاب (Frame)» با گره‌های صلب خمشی، «قوس (Arch)» با انتقال بار عمدتاً فشاری، «شبکه (Grid)» دوجهته یا «سازه فضاکار (Space Frame)» سه‌بعدی بهره می‌بریم.',
      '۳) دسته‌بندی بارها، تکیه‌گاه‌ها و قرارداد علامت: بارها به دو دسته ماهیت و توزیع تقسیم می‌شوند: بار مرده ($D$، وزن دائم سقف و دیوار)، بار زنده ($L$، افراد و مبلمان)، بار متمرکز ($P$، چرخ جرثقیل یا ستون روی تیر)، بار گسترده ($w$، وزن یکنواخت تیغه یا برف)، بار حرارتی ($\\Delta T$، انبساط تابستان/زمستان) و بار متحرک (عبور کامیون روی پل). سازه باید به زمین مهار شود: تکیه‌گاه «غلتکی (Roller)» تنها ۱ واکنش عمود بر سطح حرکت می‌دهد؛ «مفصلی (Pin)» ۲ واکنش افقی و قائم می‌دهد اما اجازه دوران دارد؛ «گیردار (Fixed)» ۳ قید ($R_x, R_y, M$) دارد؛ و «مفصل داخلی (Internal Hinge)» لنگر خمشی را در آن نقطه صفر می‌کند ($M = 0$). قرارداد علامت استاندارد در این درسنامه: محور $+X$ به راست، $+Y$ به بالا، دوران کلی پادساعتگرد ($+\\text{CCW}$)، و در مقطع تیر «لنگر مثبت ($+M$)» ایجادکننده کشش در تار پایینی (انحنای لبخندی / Sagging) و «نیروی محوری مثبت ($+N$)» کششی است.',
    ],
    conceptualExplanationEn: [
      '1) Analysis vs. Design & Core Disciplines: In Structural Analysis, geometry, support conditions, member stiffnesses ($E, A, I$), and applied loads are known, and we compute reactions, internal force diagrams ($N, V, M$), and displacements ($\\Delta, \\theta$). Structural Design then selects safe sections and code-compliant detailing using analysis results. Statics covers rigid-body equilibrium; Mechanics of Materials focuses on local stress–strain response; Structural Analysis solves interconnected systems; Dynamics adds inertia and time-varying seismic/wind loads.',
      '2) Load Paths & Structural Forms: Gravity loads flow sequentially along a clear load path: Floor Slab $\\to$ Joists/Beams (flexure & shear) $\\to$ Columns (axial compression + bending) $\\to$ Footings $\\to$ Soil. Beyond simple beams and columns, engineers deploy Trusses (triangulated axial members), Moment Frames (rigid joints), Arches (compression-dominated curved spans), Planar Grids, and 3D Space Frames for long roofs and bridges.',
      '3) Loads, Idealized Supports & Sign Conventions: Structural loads include Dead ($D$), Live ($L$), Point ($P$), Uniformly Distributed ($w$), Thermal ($\\Delta T$), and Moving loads. Idealized 2D supports map physical bearings to mathematical constraints: Roller ($1$ normal force), Pin ($R_x, R_y$, free rotation), Fixed ($R_x, R_y, M$), and Internal Hinge ($M=0$). Global coordinates use $+X$ right, $+Y$ up, $+\\text{CCW}$ moments; internal beam conventions use positive tension ($+N$) and sagging bending ($+M$, bottom fiber tension).',
    ],
    definitions: [
      {
        termFa: 'تحلیل سازه در برابر طراحی سازه',
        termEn: 'Structural Analysis vs. Structural Design',
        defFa: 'تحلیل یافتن نیروها و تغییرشکل‌ها برای سازه معلوم است؛ طراحی تعیین ابعاد و مصالح ایمن بر پایه نتایج تحلیل و آیین‌نامه است.',
        defEn: 'Analysis solves forces and deformations for a defined model; design selects code-compliant member dimensions and materials.',
      },
      {
        termFa: 'مسیر انتقال بار (Load Path)',
        termEn: 'Load Path',
        defFa: 'توالی پیوسته اعضایی که بار را از محل اثر (دال/بام) بدون قطع مسیر تا پی و خاک منتقل می‌کنند.',
        defEn: 'Continuous chain of structural elements transferring loads safely from point of application into foundation soil.',
      },
      {
        termFa: 'تکیه‌گاه غلتکی، مفصلی و گیردار',
        termEn: 'Roller, Pin, and Fixed Supports',
        defFa: 'مدل‌های آرمانی مهار سازه به ترتیب با ۱ واکنش عمودی، ۲ واکنش انتقالی و ۳ واکنش (همراه لنگر گیرداری).',
        defEn: 'Idealized 2D boundary restraints providing 1 force (roller), 2 orthogonal forces (pin), or 2 forces + 1 moment (fixed).',
      },
      {
        termFa: 'بار گسترده در برابر بار متمرکز و حرارتی',
        termEn: 'Distributed, Point, and Thermal Loads',
        defFa: 'بار گسترده ($w$ بر حسب $\\text{kN/m}$) روی طول پخش است؛ بار متمرکز ($P$ بر حسب $\\text{kN}$) در یک نقطه؛ بار حرارتی ($\\Delta T$) در سازه‌های مقید تنش ایجاد می‌کند.',
        defEn: 'UDL ($w$ in $\\text{kN/m}$) spreads over length; point load ($P$ in $\\text{kN}$) acts locally; thermal strain ($\\alpha\\Delta T$) generates forces when restrained.',
      },
      {
        termFa: 'قرارداد علامت داخلی تیر (N, V, M)',
        termEn: 'Beam Internal Sign Convention',
        defFa: 'کشش محوری مثبت، برش ساعتگردچرخان بخش جداشده مثبت، و لنگر خمش‌پایین (کشش تار زیرین) مثبت فرض می‌شود.',
        defEn: 'Axial tension positive, shear rotating cut segment clockwise positive, and sagging bending (bottom tension) positive.',
      },
      {
        termFa: 'تفاوت استاتیک، مقاومت مصالح، تحلیل سازه و دینامیک',
        termEn: 'Statics vs. MoM vs. Structural Analysis vs. Dynamics',
        defFa: 'استاتیک جسم صلب را بررسی می‌کند؛ مقاومت مصالح تنش داخلی مقطع را؛ تحلیل سازه کل شبکه اعضا و تغییرشکل را؛ دینامیک شتاب و ارتعاش را.',
        defEn: 'Statics studies rigid equilibrium; Mechanics of Materials studies section stresses; Structural Analysis solves multi-member systems; Dynamics adds inertia & damping.',
      },
    ],
    formulas: [
      {
        nameFa: 'جمع بار خطی روی تیر از بار سطحی دال (عرض بارگیر)',
        nameEn: 'Tributary Line Load from Floor Area Pressure',
        latex: 'w = (q_D + q_L) \\cdot B_{\\text{trib}} + w_{\\text{self}}',
        symbolsFa: '$q_D, q_L$: بار مرده و زنده سطحی ($\\text{kN/m}^2$)، $B_{\\text{trib}}$: عرض بارگیر تیر ($\\text{m}$)، $w_{\\text{self}}$: وزن خود تیر ($\\text{kN/m}$).',
        symbolsEn: '$q_D, q_L$: surface dead/live pressures ($\\text{kN/m}^2$), $B_{\\text{trib}}$: tributary width ($\\text{m}$), $w_{\\text{self}}$: beam self-weight ($\\text{kN/m}$).',
      },
      {
        nameFa: 'معادلات پایه تعادل ایستایی در صفحه دوبعدی',
        nameEn: '2D Planar Rigid-Body Equilibrium',
        latex: '\\sum F_x = 0, \\qquad \\sum F_y = 0, \\qquad \\sum M_O = 0',
        symbolsFa: '$\\sum F_x$: برآیند نیروهای افقی ($+\\to$)، $\\sum F_y$: برآیند نیروهای قائم ($+\\uparrow$)، $\\sum M_O$: مجموع لنگرها حول نقطه $O$ ($+\\text{CCW}$).',
        symbolsEn: '$\\sum F_x$: horizontal force sum, $\\sum F_y$: vertical force sum, $\\sum M_O$: moment sum about point $O$ ($+\\text{CCW}$).',
      },
      {
        nameFa: 'رابطه کرنش آزاد حرارتی در تغییر دما',
        nameEn: 'Free Thermal Strain Relation',
        latex: '\\varepsilon_T = \\alpha \\cdot \\Delta T, \\qquad \\Delta L_T = \\alpha \\cdot \\Delta T \\cdot L',
        symbolsFa: '$\\alpha$: ضریب انبساط حرارتی ($1/^\\circ\\text{C}$، برای فولاد حدود $1.2\\times 10^{-5}$)، $\\Delta T$: تغییر دما ($^\\circ\\text{C}$)، $L$: طول عضو ($\\text{m}$).',
        symbolsEn: '$\\alpha$: thermal expansion coefficient ($1/^\\circ\\text{C}$), $\\Delta T$: temperature change ($^\\circ\\text{C}$), $L$: member length ($\\text{m}$).',
      },
    ],
    units: [
      { quantityFa: 'نیرو و بار متمرکز ($P, R$)', quantityEn: 'Force / Point Load ($P, R$)', siUnit: 'kN', noteFa: '۱ کیلونیوتن = ۱۰۰۰ نیوتن (تقریباً وزن ۱۰۰ کیلوگرم)', noteEn: '1 kN = 1000 N' },
      { quantityFa: 'بار سطحی سقف ($q_D, q_L$)', quantityEn: 'Area Pressure ($q_D, q_L$)', siUnit: 'kN/m² (kPa)', noteFa: 'فشار قائم وارد بر دال', noteEn: 'Distributed slab pressure' },
      { quantityFa: 'بار گسترده خطی ($w$)', quantityEn: 'Line Load ($w$)', siUnit: 'kN/m', noteFa: 'نیرو بر واحد طول تیر', noteEn: 'Force per unit beam length' },
      { quantityFa: 'لنگر خمشی و گشتاور ($M$)', quantityEn: 'Bending Moment ($M$)', siUnit: 'kN·m', noteFa: 'حاصل‌ضرب نیرو در بازوی عمودی', noteEn: 'Force times perpendicular lever arm' },
    ],
    workedExample: {
      titleFa: 'ردیابی بار از دال یک‌طرفه تا تیر و محاسبه واکنش تکیه‌گاهی',
      titleEn: 'Tracing Load Path from One-Way Slab to Girder Reactions',
      givenFa: 'یک تیر ساده فولادی AB به دهانه $L = 6\\;\\text{m}$ (مفصل در A و غلتک در B) بار دال یک‌طرفه با عرض بارگیر $B_{\\text{trib}} = 3.0\\;\\text{m}$ را حمل می‌کند. بار مرده سطحی $q_D = 4.5\\;\\text{kN/m}^2$، بار زنده $q_L = 2.5\\;\\text{kN/m}^2$، وزن خود تیر $w_{\\text{self}} = 1.0\\;\\text{kN/m}$ و یک تجهیزات متمرکز در فاصله $x = 2.0\\;\\text{m}$ از A به مقدار $P = 18\\;\\text{kN}$ رو به پایین است.',
      givenEn: 'A simply supported steel beam AB ($L = 6\\;\\text{m}$, pin at A, roller at B) carries a one-way slab tributary width $B_{\\text{trib}} = 3.0\\;\\text{m}$. Surface loads are $q_D = 4.5\\;\\text{kN/m}^2$, $q_L = 2.5\\;\\text{kN/m}^2$, beam self-weight $w_{\\text{self}} = 1.0\\;\\text{kN/m}$, plus equipment point load $P = 18\\;\\text{kN}$ at $x = 2.0\\;\\text{m}$ from A.',
      steps: [
        {
          fa: 'گام ۱: تبدیل بار سطحی سقف به بار خطی روی تیر (پیش از ضریب‌دار کردن بار طراحی)',
          en: 'Step 1: Convert slab surface pressures to unfactored tributary line load on beam',
          latex: 'w = (4.5 + 2.5)(3.0) + 1.0 = 21.0 + 1.0 = 22.0\\;\\text{kN/m}',
        },
        {
          fa: 'گام ۲: تعادل لنگر حول مفصل A ($+\\text{CCW}$) برای یافتن واکنش غلتک $R_{By}$',
          en: 'Step 2: Moment equilibrium about Pin A ($+\\text{CCW}$) to solve Roller reaction $R_{By}$',
          latex: '\\sum M_A = 0:\\; R_{By}(6) - 18(2) - (22.0 \\times 6)(3) = 0 \\implies R_{By} = \\frac{36 + 396}{6} = 72.0\\;\\text{kN}',
        },
        {
          fa: 'گام ۳: کنترل تعادل قائم ($\\sum F_y = 0$) و افقی ($\\sum F_x = 0$)',
          en: 'Step 3: Solve $R_{Ay}, R_{Ax}$ and verify vertical equilibrium',
          latex: 'R_{Ax} = 0,\\qquad R_{Ay} = 18 + 22.0(6) - 72.0 = 150.0 - 72.0 = 78.0\\;\\text{kN}',
        },
      ],
      answerFa: 'نتیجه: کل بار وارد بر تیر $150.0\\;\\text{kN}$ است که بین ستون چپ ($R_{Ay} = 78.0\\;\\text{kN}$) و ستون راست ($R_{By} = 72.0\\;\\text{kN}$) تقسیم می‌شود ($78 + 72 = 150\\;\\text{kN}$؛ کنترل تعادل دقیق).',
      answerEn: 'Result: Total service load $150.0\\;\\text{kN}$ divides between $R_{Ay} = 78.0\\;\\text{kN}$ and $R_{By} = 72.0\\;\\text{kN}$ (exact equilibrium check $78+72=150\\;\\text{kN}$).',
    },
    diagramType: 'struct_load_path',
    diagramCaptionFa: 'مسیر سلسله‌مراتبی انتقال بار (دال $\\to$ تیر $\\to$ ستون $\\to$ پی $\\to$ خاک) به همراه دستگاه مختصات و قرارداد علامت.',
    diagramCaptionEn: 'Hierarchical structural load path (Slab → Beam → Column → Footing → Soil) paired with global coordinate and bending sign conventions.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'نمای پل و سازه مهندسی با ترکیب سیستم‌های باربر (عرشه، تیر و پایه)',
        titleEn: 'Bridge & Civil Structural System Showing Deck, Girder & Pier Load Transfer',
        captionFa: 'تصویر واقعی زیرساخت عمرانی جهت شهود مسیر انتقال بار از عرشه به شاه‌تیرها و پایه‌ها.',
        captionEn: 'Real civil structure illustrating deck-to-girder-to-pier load transfer.',
        kind: 'field_photo',
      },
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'مدل آزمایشگاهی خمش تیر و بررسی تغییرشکل تحت بار متمرکز',
        titleEn: 'Laboratory Beam Bending Setup Demonstrating Support Restraints & Deflection',
        captionFa: 'نمایش واقعی اثر نوع تکیه‌گاه و بار متمرکز روی خمش تیر که در تحلیل سازه مدل‌سازی می‌شود.',
        captionEn: 'Physical beam test demonstrating support idealization and bending deflection.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'یکسان پنداشتن تحلیل سازه با طراحی سازه: تحلیل صرفاً نیروها و تغییرشکل‌ها را می‌یابد؛ انتخاب ابعاد آیین‌نامه‌ای و ضرایب کاهش مقاومت در طراحی انجام می‌شود.',
      'فراموش کردن تبدیل بار سطحی ($\\text{kN/m}^2$) به بار خطی ($\\text{kN/m}$) از طریق ضرب در عرض بارگیر ($B_{\\text{trib}}$).',
      'نوشتن معادله تعادل بدون ترسیم کامل واکنش‌های تکیه‌گاهی روی نمودار جسم آزاد (مثل حذف لنگر تکیه‌گاه گیردار).',
    ],
    commonMistakesEn: [
      'Confusing structural analysis with code-based member design (analysis predicts demands; design verifies factored capacities).',
      'Forgetting to multiply floor pressure ($\\text{kN/m}^2$) by tributary width ($B_{\\text{trib}}$) before analyzing a beam.',
      'Writing equilibrium equations without first sketching all support reactions on the Free-Body Diagram.',
    ],
    practicalNotesFa: [
      'پیش از استفاده از هر نرم‌افزار تحلیل (مثل ETABS یا SAP2000)، مهندس باید مسیر انتقال بار را روی کاغذ ردیابی کند تا خطای مدل‌سازی تکیه‌گاه یا رهاسازی مفصل آشکار شود.',
      'اعداد واکنش‌های خروجی این مثال بر اساس بارهای بهره‌برداری بدون ضریب (Service Loads) محاسبه شده‌اند؛ در طراحی واقعی ترکیب بارهای آیین‌نامه‌ای (مثل مبحث ۶ یا ASCE 7) اعمال می‌شوند.',
    ],
    practicalNotesEn: [
      'Before trusting any FEM software output, trace the primary load path by hand to catch wrong support restraints or disconnected joints.',
      'Worked values above use unfactored service loads for educational clarity; real design requires code load combinations (ASCE 7 / EN 1990 / INBC Part 6).',
    ],
    exercises: [
      {
        id: 'ex_sa101_1',
        questionFa: 'یک تیر طره (یک‌سرگیردار در چپ و آزاد در راست) به طول $L = 3\\;\\text{m}$ دارای بار گسترده یکنواخت $w = 10\\;\\text{kN/m}$ است. واکنش قائم $R_A$ و لنگر گیرداری $M_A$ را بیابید.',
        questionEn: 'A 3 m cantilever fixed at left A carries downward UDL $w = 10\\;\\text{kN/m}$. Find reaction $R_A$ and fixed-end moment $M_A$.',
        solutionFa: 'کل بار $W = 10 \\times 3 = 30\\;\\text{kN}$ رو به پایین با برآیند در مرکز $1.5\\;\\text{m}$ است؛ پس $R_A = 30\\;\\text{kN}$ رو به بالا و $M_A = 30 \\times 1.5 = 45\\;\\text{kN}\\cdot\\text{m}$ (پادساعتگرد، کشش در تار بالایی).',
        solutionEn: 'Total load $W = 30\\;\\text{kN}$ at $1.5\\;\\text{m}$ yields $R_A = 30\\;\\text{kN}$ upward and $M_A = 45\\;\\text{kN}\\cdot\\text{m}$ CCW.',
        solutionLatex: 'R_A = wL = 30\\;\\text{kN},\\qquad M_A = \\frac{wL^2}{2} = \\frac{10(9)}{2} = 45\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'ex_sa101_2',
        questionFa: 'چرا یک ریل فولادی راه‌آهن بدون درز انبساط در تابستان ممکن است کمانش جانبی کند، حتی اگر هیچ قطاری از روی آن عبور نکند؟',
        questionEn: 'Why can a continuous welded rail buckle laterally in hot summer weather even with zero train load?',
        solutionFa: 'افزایش دما ($+\\Delta T$) تمایل به کرنش انبساطی $\\varepsilon_T = \\alpha \\Delta T$ ایجاد می‌کند؛ چون ریل توسط ریل‌های مجاور و تراورس‌ها در راستای طولی مقید است، نیروی فشاری محوری بزرگی درون آن حبس می‌شود تا حدی که به بار بحرانی کمانش می‌رسد.',
        solutionEn: 'Restraint against thermal expansion ($\\alpha\\Delta T$) locks in high axial compressive force until lateral buckling occurs.',
        solutionLatex: '\\sigma_T = -E\\,\\alpha\\,\\Delta T',
      },
    ],
    summaryFa:
      'تحلیل سازه با درک مسیر بار، تفکیک نقش آن از طراحی، شناسایی تکیه‌گاه‌ها (۱، ۲ یا ۳ واکنش)، طبقه‌بندی بارها و رعایت دقیق دستگاه مختصات و قرارداد علامت آغاز می‌شود.',
    summaryEn:
      'Structural analysis starts with clear load-path intuition, separating analysis from design, idealizing supports (1, 2, or 3 reactions), classifying loads, and enforcing strict sign conventions.',
    references: [
      'Hibbeler, R. C. Structural Analysis, Chapter 1 & Chapter 2 (Pearson).',
      'Kassimali, A. Structural Analysis, Chapters 1–2 (Cengage Learning).',
      'MIT OpenCourseWare — Structural Mechanics & Analysis Lecture Notes (ocw.mit.edu).',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: '2026-11-28',
      standardDisclaimerFa:
        'این درسنامه آموزشی از سطح صفر طراحی شده و محاسبات آن برای یادگیری مفاهیم پایه با بارهای بهره‌برداری فرضی است؛ پروژه‌های واقعی نیازمند اعمال ترکیب بارهای آیین‌نامه‌ای (مانند مبحث ۶ و ۲۸۰۰ یا ASCE 7) و کنترل مهندس مسئول است.',
      standardDisclaimerEn:
        'Designed for zero-prerequisite learning with unfactored educational loads; real projects require full code load combinations and licensed engineer verification.',
      interactiveSandboxType: 'support_dof_load',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sa101_trig',
          conceptFa: 'مثلثات پایه و تجزیه نیرو روی محورهای عمود بر هم',
          conceptEn: 'Basic Trigonometry & Force Components',
          quickCheckFa: 'اگر نیروی $10\\;\\text{kN}$ با زاویه $30^\\circ$ نسبت به افق وارد شود، آیا می‌توانید مولفه‌های افقی و قائم آن را پیدا کنید؟',
          quickCheckEn: 'Can you split a $10\\;\\text{kN}$ force inclined at $30^\\circ$ into $F_x$ and $F_y$?',
          remedialTitleFa: 'مرور سریع جبرانی: تجزیه بردار نیرو',
          remedialTitleEn: 'Quick Refresher: Vector Force Components',
          remedialBodyFa:
            'یک نیروی مایل به بزرگی $F$ و زاویه $\\theta$ نسبت به افق همیشه دو اثر مجزا دارد: اثر کشیدن در راستای افق ($F_x = F\\cos\\theta$) و اثر بالابردن/پایین‌بردن در راستای قائم ($F_y = F\\sin\\theta$). برای $F=10\\;\\text{kN}$ و $\\theta=30^\\circ$: $F_x = 8.66\\;\\text{kN}$ و $F_y = 5.0\\;\\text{kN}$.',
          remedialBodyEn:
            'An inclined force $F$ at angle $\\theta$ splits into horizontal $F_x = F\\cos\\theta$ and vertical $F_y = F\\sin\\theta$. For $10\\;\\text{kN}$ at $30^\\circ$, $F_x=8.66\\;\\text{kN}$ and $F_y=5.0\\;\\text{kN}$.',
          remedialLatex: 'F_x = F\\cos\\theta,\\qquad F_y = F\\sin\\theta,\\qquad F = \\sqrt{F_x^2 + F_y^2}',
        },
        {
          id: 'pre_sa101_moment',
          conceptFa: 'مفهوم گشتاور (لنگر) = نیرو × فاصله عمودی (بازوی لنگر)',
          conceptEn: 'Moment Intuition = Force × Perpendicular Distance',
          quickCheckFa: 'چرا باز کردن پیچ چرخ با آچار بلندتر بسیار آسان‌تر از آچار کوتاه است؟',
          quickCheckEn: 'Why is loosening a bolt much easier with a longer wrench?',
          remedialTitleFa: 'مرور سریع جبرانی: تعریف گشتاور حول یک نقطه',
          remedialTitleEn: 'Quick Refresher: Moment About a Point',
          remedialBodyFa:
            'تمایل به چرخش یک نیرو حول نقطه لولا برابر حاصل‌ضرب نیرو در «فاصله عمودی» خط اثر نیرو تا آن نقطه است ($M = F \\cdot d$). اگر جهت چرخش پادساعتگرد باشد علامت آن در صفحه $+M$ و اگر ساعتگرد باشد $-M$ می‌گیریم.',
          remedialBodyEn:
            'Rotational tendency about a pivot equals force times perpendicular lever arm ($M = F \\cdot d$). Counterclockwise (CCW) is taken positive in 2D equilibrium.',
          remedialLatex: 'M_O = \\pm F \\cdot d_{\\perp}',
        },
      ],
      beginnerOrientation: {
        whatAndWhyFa:
          'تحلیل سازه یعنی پیش‌بینی عددی رفتار ساختمان، پل یا سوله پیش از ساخته شدن آن تا مطمئن شویم هیچ عضوی نمی‌شکند و تغییرمکان از حد آسایش فراتر نمی‌رود.',
        whatAndWhyEn:
          'Structural analysis quantitatively predicts member forces and displacements before construction so buildings and bridges stay safe and serviceable.',
        whatEngineerDoesFa:
          'مهندس تحلیل‌گر سازه واقعیت پیچیده ساختمانی را به مدل ریاضی (گره، عضو، تکیه‌گاه و بار) تبدیل می‌کند، تعادل را برقرار می‌سازد و خروجی‌ها را با دست و نرم‌افزار کنترل می‌کند.',
        whatEngineerDoesEn:
          'The structural analyst idealizes real buildings into joints, members, supports, and loads, solves equilibrium/compatibility, and cross-checks results.',
        humanProblemSolvedFa:
          'پیشگیری از فروریزش سازه‌ها در برابر وزن خودشان، جمعیت زیاد، طوفان، برف سنگین و زلزله، و هم‌زمان جلوگیری از مصرف بیهوده فولاد و بتن.',
        humanProblemSolvedEn:
          'Preventing structural collapse under gravity, snow, wind, and earthquakes while avoiding wasteful over-sizing.',
        realProjectAppsFa: [
          'ساختمان مسکونی بتنی یا فولادی (توزیع بار دال سقف تا فونداسیون)',
          'پل جاده‌ای و عابر پیاده (اثر بار زنده متحرک وسایل نقلیه)',
          'سوله صنعتی و سقف دهانه‌بلند ورزشی (خرپا و قاب فضاکار سبک)',
        ],
        realProjectAppsEn: [
          'Multi-story residential/office buildings (slab-to-footing load path)',
          'Highway and pedestrian bridges (moving vehicle loads)',
          'Industrial hangars and stadium roofs (long-span trusses & space frames)',
        ],
        everydayExamplesFa: [
          'تخته‌شنای استخر: یک‌سرگیردار و یک‌سرآزاد (تیر طره) است که هرچه به لبه نزدیک‌تر شوید خمش ریشه بیشتر می‌شود.',
          'چهارپایه سه‌پایه در برابر میز چهارپایه: سه‌پایه روی زمین ناهموار هرگز لق نمی‌زند (معین استاتیکی)، اما میز چهارپایه روی کف ناهموار بار را نامتقارن توزیع می‌کند (نامعین).',
          'دوچرخه و داربست فلزی: وجود اعضای مثلثی (خرپایی) باعث می‌شود بدون نیاز به جوش صلب در مفاصل، سازه سخت و پایدار بماند.',
        ],
        everydayExamplesEn: [
          'Diving board: a classic fixed-free cantilever whose root bending moment rises linearly as you walk toward the tip.',
          'Three-legged stool vs. four-legged table: three points define a determinate plane; a fourth leg introduces redundancy.',
          'Bicycle frame triangles: triangulated bars achieve high stiffness purely through axial tension and compression.',
        ],
        foundationalTerms: [
          {
            termFa: 'گره (Node / Joint)',
            termEn: 'Node / Joint',
            defFa: 'نقطه اتصال دو یا چند عضو سازه‌ای یا محل قرارگیری تکیه‌گاه در مدل تحلیلی.',
            defEn: 'Connection point where structural members meet or boundary supports are attached.',
          },
          {
            termFa: 'بار بهره‌برداری در برابر بار ضریب‌دار',
            termEn: 'Service Load vs. Factored Load',
            defFa: 'بار بهره‌برداری مقدار واقعی مورد انتظار است؛ بار ضریب‌دار با ضرایب ایمنی آیین‌نامه (مثل ۱.۲D + ۱.۶L) برای کنترل مقاومت به کار می‌رود.',
            defEn: 'Service loads represent actual expected weights; factored loads include code safety factors for strength design.',
          },
        ],
        mathPhysicsPrereqsFa: [
          'مثلثات مقدماتی ($\\sin, \\cos$) و فیثاغورس برای تجزیه نیروها',
          'حل معادلات خطی یک و دو مجهولی برای استخراج واکنش‌های تکیه‌گاهی',
        ],
        mathPhysicsPrereqsEn: [
          'Basic trigonometry ($\\sin, \\cos$) for force resolution',
          'Solving 1- and 2-unknown linear equations for reactions',
        ],
        civilBranchesConnectionFa:
          'تحلیل سازه حلقه اتصال مکانیک پایه (استاتیک و مقاومت مصالح) و مکانیک خاک به درس‌های طراحی بتن آرمه، طراحی سازه‌های فولادی، مهندسی زلزله و مهندسی پل است.',
        civilBranchesConnectionEn:
          'Connects Statics, Mechanics of Materials, and Geotechnics directly to Concrete Design, Steel Design, Bridges, and Earthquake Engineering.',
        toolsAndSoftwareFa: [
          'آزمایشگاه تعاملی پایه همین صفحه (Lab 1 & Lab 2)',
          'تحلیلگر قاب و خرپای دوبعدی Frame2D در دانشگاه عمران',
        ],
        toolsAndSoftwareEn: [
          'Embedded Foundations Lab on this page (Supports/DOF & FBD)',
          'Platform 2D Frame & Truss FEM Analyzer',
        ],
        lessonRoadmapFa: [
          '۱. درک چرایی تحلیل سازه و تفاوت آن با طراحی، استاتیک و مقاومت مصالح',
          '۲. شناخت مسیر انتقال بار از دال تا خاک و آشنایی با انواع سیستم‌های باربر',
          '۳. مدل‌سازی بارها، تکیه‌گاه‌ها، واکنش‌ها و قرارداد علامت استاندارد',
          '۴. آزمایش عملی در آزمایشگاه تعاملی و حل گام‌به‌گام با مربی تشخیص خطا',
        ],
        lessonRoadmapEn: [
          '1. Why Structural Analysis exists vs. Design, Statics, and Mechanics of Materials',
          '2. Tracing load paths and classifying structural forms',
          '3. Modeling loads, supports, reactions, and sign conventions',
          '4. Interactive lab experimentation and misconception-guided step practice',
        ],
        readinessQuestions: [
          {
            id: 'sa101_rq_1',
            qFa: 'در یک پل عابر پیاده با یک تکیه‌گاه مفصلی در چپ و یک تکیه‌گاه غلتکی در راست، چند مولفه واکنش تکیه‌گاهی مجهول وجود دارد؟',
            qEn: 'How many unknown support reaction components exist on a bridge beam with 1 pin and 1 roller?',
            optionsFa: ['۲ مولفه', '۳ مولفه (Rx و Ry در مفصل + Ry در غلتک)', '۴ مولفه'],
            optionsEn: ['2 components', '3 components (Rx, Ry at pin + Ry at roller)', '4 components'],
            correctIndex: 1,
            explanationFa: 'تکیه‌گاه مفصلی ۲ مولفه ($R_x, R_y$) و غلتکی ۱ مولفه ($R_y$) تولید می‌کند؛ مجموعاً $r = 2 + 1 = 3$ که دقیقاً با ۳ معادله تعادل صفحه حل می‌شود.',
            explanationEn: 'Pin supplies 2 forces and roller supplies 1 vertical force, giving $r = 3$ solved cleanly by 3 planar equilibrium equations.',
          },
        ],
      },
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'اگر فاصله بین دو تیر موازی $S$ باشد، نیمی از عرض دهانه دال سمت چپ ($S/2$) و نیمی از سمت راست ($S/2$) روی تیر میانی می‌افتد؛ به این مجموع «عرض بارگیر ($B_{\\text{trib}}$)» می‌گوییم و ضرب فشار سطحی در این عرض مستقیماً بار خطی را می‌دهد.',
          derivationEn:
            'For parallel beams spaced at $S$, each beam collects half the slab span from adjacent bays, defining tributary width $B_{\\text{trib}}$ to convert area pressure into line load.',
          assumptionsFa: ['دال یک‌طرفه عمود بر تیرهای موازی کار می‌کند', 'توزیع بار روی عرض بارگیر یکنواخت فرض می‌شود'],
          assumptionsEn: ['One-way slab spanning perpendicular to beams', 'Uniform pressure over tributary strip'],
          limitationsFa: ['برای دال دوطرفه (نسبت دهانه کمتر از ۲) توزیع ذوزنقه‌ای/مثلثی به کار می‌رود'],
          limitationsEn: ['Two-way slabs require trapezoidal/triangular tributary distribution'],
          standardBasis: 'ASCE/SEI 7 & INBC Part 6 Tributary Load Concept',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'برگرفته از قوانین حرکت نیوتن برای جسم صلب در حالت شتاب صفر ($\\mathbf{a}=0, \\boldsymbol{\\alpha}=0$) در صفحه $XY$.',
          derivationEn:
            'Follows directly from Newton second law in planar static equilibrium ($\\mathbf{a}=0, \\boldsymbol{\\alpha}=0$).',
          assumptionsFa: ['تغییرشکل‌های سازه پیش از محاسبه واکنش‌ها ناچیز هستند (تئوری مرتبه اول)'],
          assumptionsEn: ['Small deformations (first-order equilibrium geometry)'],
          limitationsFa: ['در سازه‌های نامعین استاتیکی کافی نیست و باید به سازگاری تغییرشکل متوسل شد'],
          limitationsEn: ['Insufficient alone when unknown reactions exceed $3+c$ (indeterminate systems)'],
          standardBasis: 'Planar Newtonian Statics',
        },
      ],
      physicalInterpretationFa:
        'فیزیک تکیه‌گاه یعنی قید حرکت: تکیه‌گاه جایی که جلوی حرکت را بگیرد، واکنش می‌سازد و جایی که اجازه حرکت یا دوران بدهد، هیچ نیرویی در آن راستا منتقل نمی‌کند. به همین دلیل مفصل داخلی چون آزادانه می‌چرخد، لنگرش همیشه صفر است ($M=0$) و تکیه‌گاه گیردار چون اجازه چرخش نمی‌دهد، لنگر واکنشی قابل توجهی جذب می‌کند.',
      physicalInterpretationEn:
        'Physically, a reaction force only develops along a restrained direction. Free directions carry zero reaction: a roller moves horizontally so $R_x = 0$; a pin rotates freely so $M = 0$; a fixed base blocks all motion so it resists $R_x, R_y$, and $M$.',
      methodComparisonFa:
        'برای دال‌های یک‌طرفه مستطیلی، روش نوار عرض بارگیر سریع‌ترین راه رسیدن به بار خطی تیر است؛ در دال‌های دوطرفه یا بارگذاری نامنظم، تحلیل صفحه‌ای/اجزای محدود (FEM) دقیق‌تر است و توزیع تنش واقعی‌تری می‌دهد.',
      methodComparisonEn:
        'Rectangular tributary strips give fast accurate beam loads for one-way framing; two-way slabs or irregular openings benefit from triangular/trapezoidal yield lines or plate FEM.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تشخیص بار خطی و واکنش تیر ساده متقارن',
          levelEn: 'Example 1 (Basic): Uniform Load & Symmetric Simple Beam Reactions',
          standardBasisFa: 'مثال آموزشی پایه بر پایه استاتیک صفحه‌ای',
          standardBasisEn: 'Educational planar statics',
          titleFa: 'تیر ساده اتاق مسکونی تحت بار یکنواخت مرده و زنده',
          titleEn: 'Residential Floor Joist Under Uniform Dead + Live Load',
          givenFa: 'تیر ساده AB به طول $L = 4\\;\\text{m}$ دارای عرض بارگیر $B = 2\\;\\text{m}$ است. مجموع بار بهره‌برداری سقف $q = q_D + q_L = 5.0\\;\\text{kN/m}^2$ مفروض است (از وزن خود تیر صرف‌نظر کنید). واکنش‌های $R_{Ay}, R_{By}$ را بیابید.',
          givenEn: 'Simply supported joist AB ($L = 4\\;\\text{m}$) has tributary width $B = 2\\;\\text{m}$ and total floor pressure $q = 5.0\\;\\text{kN/m}^2$ (neglect self-weight). Find $R_{Ay}$ and $R_{By}$.',
          assumptionsFa: ['دال یک‌طرفه با توزیع یکنواخت', 'تکیه‌گاه مفصل و غلتک بدون اصطکاک'],
          assumptionsEn: ['Uniform one-way load distribution', 'Frictionless pin and roller'],
          steps: [
            {
              fa: 'گام ۱: محاسبه بار گسترده خطی $w$',
              en: 'Step 1: Compute uniform line load $w$',
              latex: 'w = q \\cdot B = 5.0 \\times 2.0 = 10.0\\;\\text{kN/m}',
            },
            {
              fa: 'گام ۲: کل بار قائم و تقسیم متقارن بین دو تکیه‌گاه',
              en: 'Step 2: Total gravity load and symmetric reaction split',
              latex: 'W = wL = 10.0 \\times 4 = 40.0\\;\\text{kN} \\implies R_{Ay} = R_{By} = \\frac{40.0}{2} = 20.0\\;\\text{kN}',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_{Ay} = 20.0\\;\\text{kN}$ و $R_{By} = 20.0\\;\\text{kN}$؛ کنترل تقارن و تعادل ($20 + 20 - 40 = 0$) برقرار است.',
          answerEn: 'Answer: $R_{Ay} = R_{By} = 20.0\\;\\text{kN}$ (verified by symmetry & equilibrium).',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): تیر یک‌سرطره با بار نامتقارن و بار متمرکز انتهایی',
          levelEn: 'Example 2 (Intermediate): Overhanging Beam Under UDL + Tip Point Load',
          standardBasisFa: 'مثال آموزشی تعادل جسم صلب (بدون لنگر داخلی اضافی)',
          standardBasisEn: 'Rigid-body statics educational example',
          titleFa: 'بالکن ساختمان با دهانه اصلی و کنسول',
          titleEn: 'Overhanging Balcony Girder Reactions',
          givenFa: 'تیر ABC در A مفصلی ($x=0$)، در B غلتکی ($x=5\\;\\text{m}$) و تا C ($x=7\\;\\text{m}$) پیش‌آمده است. بار گسترده $w = 12\\;\\text{kN/m}$ روی کل طول $7\\;\\text{m}$ و بار نرده انتهایی $P = 10\\;\\text{kN}$ در $x=7\\;\\text{m}$ وارد می‌شود.',
          givenEn: 'Beam ABC has pin at A ($x=0$), roller at B ($x=5\\;\\text{m}$), and overhang to C ($x=7\\;\\text{m}$). Total length carries $w = 12\\;\\text{kN/m}$ plus tip load $P = 10\\;\\text{kN}$ at $x=7\\;\\text{m}$.',
          assumptionsFa: ['قرارداد علامت: $+X$ راست، $+Y$ بالا، $+M$ پادساعتگرد', 'رفتار خطی و تغییرشکل کوچک'],
          assumptionsEn: ['Sign convention: $+X$ right, $+Y$ up, $+M$ CCW', 'Small deformations'],
          steps: [
            {
              fa: 'گام ۱: محاسبه برآیند بار گسترده در مرکز طول ($x = 3.5\\;\\text{m}$)',
              en: 'Step 1: Resultant of UDL acting at centroid $x = 3.5\\;\\text{m}$',
              latex: 'W = 12 \\times 7 = 84.0\\;\\text{kN}\\;(\\text{at } x = 3.5\\;\\text{m})',
            },
            {
              fa: 'گام ۲: لنگرگیری حول تکیه‌گاه A برای یافتن $R_{By}$',
              en: 'Step 2: Sum moments about A ($+\\text{CCW}$) to obtain $R_{By}$',
              latex: '\\sum M_A = 0:\\; R_{By}(5) - 84(3.5) - 10(7) = 0 \\implies R_{By} = \\frac{294 + 70}{5} = 72.8\\;\\text{kN}',
            },
            {
              fa: 'گام ۳: تعادل قائم و کنترل لنگر حول نقطه B',
              en: 'Step 3: Find $R_{Ay}$ and perform independent check $\\sum M_B = 0$',
              latex: 'R_{Ay} = (84 + 10) - 72.8 = 21.2\\;\\text{kN},\\quad \\sum M_B = -21.2(5) + 12(5)(2.5) - 12(2)(1) - 10(2) = -106 + 150 - 24 - 20 = 0',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_{Ax} = 0$، $R_{Ay} = 21.2\\;\\text{kN}$ و $R_{By} = 72.8\\;\\text{kN}$؛ کنترل مستقل حول B دقیقاً صفر شد ($\\sum M_B = 0$).',
          answerEn: 'Answer: $R_{Ax}=0, R_{Ay}=21.2\\;\\text{kN}, R_{By}=72.8\\;\\text{kN}$ (independently verified via $\\sum M_B = 0$).',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته): قاب سه‌مفصلی یا نیروی مایل همراه مقایسه دو روش تحلیل',
          levelEn: 'Example 3 (Advanced): Inclined Load on Fixed-Angle Bracket & Dual Verification',
          standardBasisFa: 'مقایسه روش تجزیه مولفه‌ای در برابر روش بازوی عمودی',
          standardBasisEn: 'Component decomposition vs. direct perpendicular lever-arm check',
          titleFa: 'تحلیل پایه دیوار حائل/تیر طره با نیروی مایل باد',
          titleEn: 'Cantilever Signpost Bracket Under Inclined Wind Load',
          givenFa: 'یک تیر طره افقی AB به طول $L = 4\\;\\text{m}$ در A گیردار است و در نوک B تحت بار مایل $F = 25\\;\\text{kN}$ با زاویه $36.87^\\circ$ رو به پایین و چپ ($\\cos\\theta = 0.8, \\sin\\theta = 0.6$) و بار گسترده قائم $w = 5\\;\\text{kN/m}$ قرار دارد.',
          givenEn: 'Horizontal cantilever AB ($L = 4\\;\\text{m}$, fixed at A) carries inclined tip load $F = 25\\;\\text{kN}$ pointing down-left at $36.87^\\circ$ ($\\cos\\theta = 0.8, \\sin\\theta = 0.6$) plus downward UDL $w = 5\\;\\text{kN/m}$.',
          assumptionsFa: ['بار در محور مرکزی مقطع اعمال شده است (بدون خروج از مرکز عمودی در A)'],
          assumptionsEn: ['Load acts along member centroidal axis'],
          steps: [
            {
              fa: 'گام ۱: تجزیه نیروی مایل $F$ در دستگاه جهانی ($+X$ راست، $+Y$ بالا)',
              en: 'Step 1: Decompose inclined force $F$ along global axes',
              latex: 'F_x = -25(0.8) = -20.0\\;\\text{kN},\\qquad F_y = -25(0.6) = -15.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: تعادل نیروهای افقی و قائم برای یافتن $R_{Ax}, R_{Ay}$',
              en: 'Step 2: Solve support force reactions $R_{Ax}$ and $R_{Ay}$',
              latex: 'R_{Ax} = +20.0\\;\\text{kN}\\;(\\text{right, tension}),\\qquad R_{Ay} = 15.0 + 5(4) = 35.0\\;\\text{kN}\\;(\\uparrow)',
            },
            {
              fa: 'گام ۳: لنگر گیرداری $M_A$ (کنترل با هر دو روش: مولفه‌ای و قضیه وارینیون)',
              en: 'Step 3: Solve fixed moment $M_A$ and verify via Varignon theorem',
              latex: 'M_A = 15.0(4) + (5\\times 4)(2) = 60 + 40 = +100.0\\;\\text{kN}\\cdot\\text{m}\\;(\\text{CCW})',
            },
          ],
          answerFa: 'پاسخ نهایی: $R_{Ax} = +20.0\\;\\text{kN}$، $R_{Ay} = +35.0\\;\\text{kN}$ و $M_A = +100.0\\;\\text{kN}\\cdot\\text{m}$ (پادساعتگرد؛ کشش در تار بالایی تیر).',
          answerEn: 'Answer: $R_{Ax} = 20.0\\;\\text{kN}$, $R_{Ay} = 35.0\\;\\text{kN}$, $M_A = 100.0\\;\\text{kN}\\cdot\\text{m}$ CCW.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sa101_1',
          titleFa: 'مطالعه آموزشی انتقال بار یک سقف تجاری با حذف یک ستون میانی (ستون‌گذاری روی تیر انتقال)',
          titleEn: 'Educational Case Study: Transfer Girder Load Path in a Commercial Lobby',
          contextFa: 'سناریوی آموزشی (فرضی) بر پایه اصول مسیر بار',
          contextEn: 'Hypothetical Educational Scenario — Load Path Engineering',
          isHypothetical: true,
          standardBasis: 'مبحث ۶ مقررات ملی (مفهوم بارگذاری) و اصول تحلیل سازه',
          problemFa:
            'در لابی همکف یک ساختمان، معمار می‌خواهد یک ستون میانی حذف شود تا سالن بدون ستون بماند؛ در حالی که ستون طبقات بالا تا تراز سقف اول ادامه دارد و بار $P = 420\\;\\text{kN}$ می‌آورد.',
          problemEn:
            'To create a column-free ground lobby, an upper column carrying $P = 420\\;\\text{kN}$ terminates on a first-floor transfer girder.',
          solutionSummaryFa:
            'با تبدیل بار ستون بالایی به یک بار متمرکز بزرگ روی «تیر انتقال (Transfer Girder)»، بار از مسیر جدید به دو ستون کناری هدایت می‌شود و تحلیل نشان می‌دهد برش و لنگر تیر انتقال بسیار شدید افزایش یافته و کنترل خیز درازمدت ضروری است.',
          solutionSummaryEn:
            'A deep transfer girder collects the terminated column as a heavy point load and redirects it to perimeter columns, dramatically amplifying shear, moment, and deflection checks.',
          lessonsLearnedFa: [
            'تغییر مسیر انتقال بار هرگز بار را «ناپدید» نمی‌کند؛ فقط به عضو دیگری منتقل و متمرکز می‌سازد.',
            'در محل قطع ستون، کنترل برش پانچ/مقطعی و تغییرشکل تکیه‌گاهی تیر انتقال حیاتی است.',
          ],
          lessonsLearnedEn: [
            'Rerouting a load path never eliminates force; it concentrates demands onto the transfer member.',
            'Transfer girders demand rigorous shear, moment, and deflection verification.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sa101_basic',
          level: 'basic',
          titleFa: 'تمرین تعاملی گام‌به‌گام ۱: ردیابی بار دال و واکنش تیر ساده',
          titleEn: 'Guided Practice 1: Slab Tributary Load & Simple Beam Equilibrium',
          contextFa:
            'یک تیر ساده به دهانه $L = 6\\;\\text{m}$ دارای عرض بارگیر $B = 2.5\\;\\text{m}$ و فشار کل سطحی دال $q = 6.0\\;\\text{kN/m}^2$ است. همچنین یک بار متمرکز $P = 20\\;\\text{kN}$ در فاصله $x = 1.5\\;\\text{m}$ از تکیه‌گاه مفصلی چپ ($A$) وارد می‌شود.',
          contextEn:
            'A simply supported beam ($L = 6\\;\\text{m}$) has tributary width $B = 2.5\\;\\text{m}$ under total slab pressure $q = 6.0\\;\\text{kN/m}^2$, plus a downward point load $P = 20\\;\\text{kN}$ at $x = 1.5\\;\\text{m}$ from left pin $A$.',
          steps: [
            {
              id: 'iw_sa101_b_s1',
              promptFa: 'گام ۱: شدت بار گسترده خطی $w$ روی تیر بر حسب $\\text{kN/m}$ چقدر است؟',
              promptEn: 'Step 1: Compute the uniform line load $w$ on the beam in $\\text{kN/m}$.',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 15,
              tolerance: 0.2,
              hintFa: 'بار سطحی ($q$) را در عرض بارگیر ($B$) ضرب کنید.',
              hintEn: 'Multiply floor surface pressure ($q$) by tributary width ($B$).',
              simplerExampleFa: 'اگر روی هر متر مربع $4\\;\\text{kN}$ باشد و تیر پهنای $2\\;\\text{m}$ را بگیرد، هر متر طول تیر $8\\;\\text{kN}$ تحمل می‌کند.',
              simplerExampleEn: 'If pressure is $4\\;\\text{kN/m}^2$ over a $2\\;\\text{m}$ strip, line load is $8\\;\\text{kN/m}$.',
              deeperNoteFa: 'این تبدیل بر فرض رفتار یک‌طرفه دال استوار است تا مجموع بار انتگرالی روی مساحت دقیقاً حفظ شود.',
              deeperNoteEn: 'Tributary conversion preserves total resultant force across a one-way strip.',
              remedialNoteFa: 'واحد: $(\\text{kN/m}^2) \\times \\text{m} = \\text{kN/m}$.',
              remedialNoteEn: 'Unit check: $(\\text{kN/m}^2) \\times \\text{m} = \\text{kN/m}$.',
              misconceptions: [
                {
                  matchValue: 6,
                  feedbackFa: 'شما فقط مقدار بار سطحی $q = 6$ را نوشتید؛ باید آن را در عرض بارگیر $B = 2.5\\;\\text{m}$ ضرب کنید.',
                  feedbackEn: 'You entered $q$ directly without multiplying by tributary width $B = 2.5\\;\\text{m}$.',
                },
                {
                  matchValue: 2.4,
                  feedbackFa: 'به‌جای ضرب $q \\times B$ تقسیم انجام داده‌اید؛ کنترل ابعادی نشان می‌دهد برای رسیدن به $\\text{kN/m}$ باید ضرب کنید.',
                  feedbackEn: 'Check units: you divided instead of multiplying $q \\cdot B$.',
                },
              ],
              solutionFa: '$w = q \\cdot B = 6.0 \\times 2.5 = 15.0\\;\\text{kN/m}$.',
              solutionEn: '$w = 6.0 \\times 2.5 = 15.0\\;\\text{kN/m}$.',
              solutionLatex: 'w = 6.0 \\times 2.5 = 15.0\\;\\text{kN/m}',
            },
            {
              id: 'iw_sa101_b_s2',
              promptFa: 'گام ۲: با استفاده از لنگرگیری حول $A$، مقدار واکنش غلتک راست $R_{By}$ بر حسب $\\text{kN}$ چقدر است؟',
              promptEn: 'Step 2: Taking moments about pin $A$, compute right roller reaction $R_{By}$ in $\\text{kN}$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 50,
              tolerance: 0.5,
              hintFa: 'برآیند $wL = 15 \\times 6 = 90\\;\\text{kN}$ در مرکز دهانه ($3\\;\\text{m}$) و بار $P=20$ در $1.5\\;\\text{m}$ لنگر ساعتگرد ایجاد می‌کنند.',
              hintEn: 'UDL resultant $90\\;\\text{kN}$ acts at $3\\;\\text{m}$ and $P=20$ acts at $1.5\\;\\text{m}$; divide total moment by $L=6\\;\\text{m}$.',
              simplerExampleFa: 'برای یک بار متمرکز تنها $P=20$ در $1.5\\;\\text{m}$، سهم تکیه‌گاه B برابر $(1.5/6)\\times 20 = 5\\;\\text{kN}$ است و سهم بار یکنواخت نصف $90$ یعنی $45\\;\\text{kN}$ است.',
              simplerExampleEn: 'Superpose $P(1.5/6) = 5\\;\\text{kN}$ and symmetric $wL/2 = 45\\;\\text{kN}$.',
              deeperNoteFa: 'در تئوری خطی، می‌توانید سهم هر بار را جدا حساب کرده و طبق اصل برهم‌نهی (Superposition) جمع بزنید.',
              deeperNoteEn: 'Linear superposition guarantees $R_{By}(w+P) = R_{By}(w) + R_{By}(P)$.',
              remedialNoteFa: '$\\sum M_A = R_{By}(6) - 90(3) - 20(1.5) = 0$.',
              remedialNoteEn: '$\\sum M_A = R_{By}(6) - 90(3) - 20(1.5) = 0$.',
              misconceptions: [
                {
                  matchValue: 55,
                  feedbackFa: 'تقارن را به بار متمرکز $P$ هم نسبت داده‌اید (نصف کل $110\\;\\text{kN}$)! چون $P$ به تکیه‌گاه چپ نزدیک‌تر است، سهم $R_{By}$ کمتر از $R_{Ay}$ است.',
                  feedbackEn: 'You split total load equally! Since $P$ is closer to $A$, $R_{By}$ carries less than half.',
                },
                {
                  matchValue: 60,
                  feedbackFa: 'احتمالاً بازوی $P$ را فاصله از $B$ یعنی $4.5\\;\\text{m}$ گرفته‌اید که در اصل مقدار $R_{Ay}$ را می‌دهد نه $R_{By}$!',
                  feedbackEn: 'You computed $R_{Ay}$ ($60\\;\\text{kN}$) instead of $R_{By}$ ($50\\;\\text{kN}$). Check which lever arm goes with which support.',
                },
              ],
              solutionFa: '$R_{By} = \\frac{90(3) + 20(1.5)}{6} = \\frac{270 + 30}{6} = 50.0\\;\\text{kN}$.',
              solutionEn: '$R_{By} = (270 + 30)/6 = 50.0\\;\\text{kN}$.',
              solutionLatex: 'R_{By} = \\frac{15(6)(3) + 20(1.5)}{6} = 50.0\\;\\text{kN}',
            },
            {
              id: 'iw_sa101_b_s3',
              promptFa: 'گام ۳: از تعادل نیروهای قائم ($\\sum F_y = 0$) مقدار $R_{Ay}$ بر حسب $\\text{kN}$ چقدر می‌شود؟',
              promptEn: 'Step 3: Solve $R_{Ay}$ in $\\text{kN}$ using vertical equilibrium $\\sum F_y = 0$.',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 60,
              tolerance: 0.5,
              hintFa: 'کل بار قائم رو به پایین برابر $wL + P = 90 + 20 = 110\\;\\text{kN}$ است.',
              hintEn: 'Subtract $R_{By}$ from total downward load $wL + P = 110\\;\\text{kN}$.',
              simplerExampleFa: 'اگر مجموع بار دو سر یک تیر $100\\;\\text{kN}$ و سهم یک سر $40$ باشد، سر دیگر $60$ تحمل می‌کند.',
              simplerExampleEn: 'Total downward force minus one reaction leaves the remaining reaction.',
              deeperNoteFa: 'کنترل نهایی مستقل: $\\sum M_B = 20(4.5) + 90(3) - 60(6) = 90 + 270 - 360 = 0$.',
              deeperNoteEn: 'Independent check: $\\sum M_B = 20(4.5) + 90(3) - 60(6) = 0$.',
              remedialNoteFa: '$R_{Ay} + R_{By} = \\sum F_{\\text{down}}$.',
              remedialNoteEn: '$R_{Ay} + R_{By} = \\sum F_{\\text{down}}$.',
              misconceptions: [
                {
                  matchValue: 40,
                  feedbackFa: 'کل بار $wL = 90\\;\\text{kN}$ را حساب کرده‌اید اما بار متمرکز $P = 20\\;\\text{kN}$ را در $\\sum F_y$ جا انداخته‌اید.',
                  feedbackEn: 'You forgot to include point load $P = 20\\;\\text{kN}$ in $\\sum F_y = 0$.',
                },
              ],
              solutionFa: '$R_{Ay} = (15\\times 6 + 20) - 50 = 110 - 50 = 60.0\\;\\text{kN}$.',
              solutionEn: '$R_{Ay} = 110 - 50 = 60.0\\;\\text{kN}$.',
              solutionLatex: 'R_{Ay} = 110 - 50 = 60.0\\;\\text{kN}',
            },
          ],
        },
        {
          id: 'iw_sa101_concept_signs',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی ۲: تشخیص رفتار تکیه‌گاه و قرارداد علامت',
          titleEn: 'Guided Practice 2: Support Idealization & Sign Convention Diagnostics',
          contextFa:
            'طراح می‌خواهد اتصال تیر به ستون در یک خرپای سقفی ساده به‌گونه‌ای باشد که فقط نیروی عمودی منتقل شود و در اثر انبساط حرارتی تابستان نیروی اضافی در تیر ایجاد نشود.',
          contextEn:
            'An engineer wants a roof truss end bearing that transfers vertical gravity reaction while permitting horizontal thermal expansion without locking in axial thermal stress.',
          steps: [
            {
              id: 'iw_sa101_c_s1',
              promptFa: 'کدام مدل تکیه‌گاهی باید در آن سر خرپا انتخاب شود و چند مولفه واکنش دارد؟',
              promptEn: 'Which support idealization matches that end bearing and how many reactions does it supply?',
              inputType: 'choice',
              optionsFa: [
                'تکیه‌گاه گیردار با ۳ واکنش ($R_x, R_y, M$)',
                'تکیه‌گاه غلتکی با ۱ واکنش عمودی ($R_y$)',
                'تکیه‌گاه مفصلی با ۲ واکنش ($R_x, R_y$)',
              ],
              optionsEn: [
                'Fixed support with 3 reactions ($R_x, R_y, M$)',
                'Roller support with 1 vertical reaction ($R_y$)',
                'Pin support with 2 reactions ($R_x, R_y$)',
              ],
              correctIndex: 1,
              hintFa: 'تکیه‌گاهی را انتخاب کنید که در راستای افقی (انبساط طولی) قید ایجاد نکند تا تنش حرارتی قفل نشود.',
              hintEn: 'Select the support that leaves horizontal translation free so thermal growth is unrestrained.',
              simplerExampleFa: 'پایه لغزنده پل فلزی روی نئوپرن یا غلتک اجازه می‌دهد طول پل در گرما آزادانه بلند شود.',
              simplerExampleEn: 'Elastomeric expansion bearings on bridges allow horizontal thermal sliding.',
              deeperNoteFa: 'در عمل یک سر پل مفصلی (برای مهار در برابر باد و ترمز) و سر دیگر غلتکی/لغزنده مدل می‌شود تا بدون تنش حرارتی پایدار بماند.',
              deeperNoteEn: 'Bridges combine one fixed/pinned pier with roller/sliding piers to remain stable without thermal lock-in.',
              remedialNoteFa: 'غلتک ($r=1$) مانع حرکت عمودی می‌شود اما حرکت افقی و دوران را آزاد می‌گذارد.',
              remedialNoteEn: 'A roller restrains normal translation while freeing longitudinal slide and rotation.',
              misconceptions: [
                {
                  matchOptionIndex: 0,
                  feedbackFa: 'تکیه‌گاه گیردار هم حرکت افقی و هم دوران را می‌بندد و در گرما نیروی فشاری بسیار بزرگی ایجاد می‌کند!',
                  feedbackEn: 'Fixed supports block both sliding and rotation, generating huge thermal stresses.',
                },
                {
                  matchOptionIndex: 2,
                  feedbackFa: 'اگر هر دو سر مفصلی باشند، تکیه‌گاه مفصلی جلوی حرکت افقی ($R_x$) را می‌گیرد و باز هم تنش حرارتی حبس می‌شود.',
                  feedbackEn: 'Two pins restrain horizontal movement ($R_x$), locking in thermal axial stress.',
                },
              ],
              solutionFa: 'گزینه صحیح: تکیه‌گاه غلتکی (با $1$ واکنش قائم)؛ حرکت افقی آزاد مانده و کرنش حرارتی بدون ایجاد نیروی محوری تخلیه می‌شود.',
              solutionEn: 'Correct: Roller support ($r=1$ vertical reaction) allows free horizontal thermal expansion.',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sa101_quiz1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی پایان فصل',
          categoryEn: 'End-of-Lesson Concept Quiz',
          questionFa: 'در تقسیم کار علوم مهندسی عمران، کدام عبارت رابطه میان «تحلیل سازه» و «مقاومت مصالح» را دقیق‌تر بیان می‌کند؟',
          questionEn: 'Which statement accurately distinguishes Structural Analysis from Mechanics of Materials?',
          optionsFa: [
            'تحلیل سازه فقط واحدها را تبدیل می‌کند و ربطی به تغییرشکل ندارد',
            'مقاومت مصالح رفتار تنش–کرنش یک مقطع/عضو منفرد را می‌کاود؛ تحلیل سازه نیروهای داخلی و تغییرشکل کل سیستم اعضای متصل به هم را می‌یابد',
            'تحلیل سازه بعد از اتمام بتن‌ریزی و نصب ساختمان انجام می‌شود',
          ],
          optionsEn: [
            'Structural analysis only converts units and ignores deformations',
            'Mechanics of Materials studies local member stress–strain; Structural Analysis solves interconnected multi-member systems',
            'Structural analysis occurs after building construction',
          ],
          correctIndex: 1,
          solutionFa: 'مقاومت مصالح ابزارهای پایه ($\\sigma = My/I, EA/L, EI$) را فراهم می‌کند و تحلیل سازه با ترکیب آن‌ها کل خرپا، تیر پیوسته یا قاب چندطبقه را حل می‌نماید.',
          solutionEn: 'Mechanics of Materials defines section stiffnesses ($EA, EI$); Structural Analysis solves whole interconnected systems.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'مسیر انتقال بار', termEn: 'Load Path', symbol: 'Slab → Beam → Col → Footing', noteFa: 'توالی ایمن هدایت بارهای ثقلی و جانبی تا خاک.', noteEn: 'Continuous member chain delivering loads to subgrade.' },
        { termFa: 'عرض بارگیر', termEn: 'Tributary Width', symbol: 'B_trib (m)', noteFa: 'عرضی از سقف که بار آن بر روی یک تیر مشخص اثر می‌گذارد.', noteEn: 'Floor strip width supported by a beam.' },
        { termFa: 'بار مرده و زنده', termEn: 'Dead Load & Live Load', symbol: 'D, L', noteFa: 'D وزن دائم اجزای سازه‌ای/غیرسازه‌ای و L بار متغیر بهره‌برداری است.', noteEn: 'D is permanent gravity weight; L is transient occupancy load.' },
        { termFa: 'بار حرارتی', termEn: 'Thermal Load', symbol: 'ΔT', noteFa: 'تغییر دمای ایجادکننده کرنش آزاد $\\alpha\\Delta T$ یا تنش در سیستم‌های مقید.', noteEn: 'Temperature shift causing strain or restrained thermal forces.' },
        { termFa: 'بار متحرک', termEn: 'Moving Load', symbol: 'P(x)', noteFa: 'باری که مکان اثر آن در طول پل یا تیر تغییر می‌کند.', noteEn: 'Load whose position varies across span (vehicles/cranes).' },
        { termFa: 'تکیه‌گاه غلتکی', termEn: 'Roller Support', symbol: 'r = 1', noteFa: 'فقط یک نیروی واکنشی عمود بر سطح اتکا ایجاد می‌کند.', noteEn: 'Provides 1 reaction normal to rolling plane.' },
        { termFa: 'تکیه‌گاه مفصلی', termEn: 'Pin / Hinge Support', symbol: 'r = 2', noteFa: 'دو واکنش متعامد ($R_x, R_y$) دارد و اجازه دوران آزاد می‌دهد.', noteEn: 'Restrains X and Y translations; allows rotation.' },
        { termFa: 'تکیه‌گاه گیردار', termEn: 'Fixed Support', symbol: 'r = 3', noteFa: 'هر سه حرکت انتقالی و دورانی را می‌بندد ($R_x, R_y, M$).', noteEn: 'Restrains X, Y translations and rotation.' },
        { termFa: 'مفصل داخلی', termEn: 'Internal Hinge', symbol: 'M = 0', noteFa: 'نقطه قطع انتقال لنگر بین اعضا با افزودن معادله شرطی $c=n-1$.', noteEn: 'Moment release joint adding $c=n-1$ condition equations.' },
        { termFa: 'سازه قوسی و فضاکار', termEn: 'Arch & Space Frame', symbol: '3D / Curve', noteFa: 'قوس بار را عمدتاً با فشار محوری و سازه فضاکار با شبکه سه‌بعدی حمل می‌کند.', noteEn: 'Arch transfers load largely by thrust; space frame acts in 3D triangulation.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_mit_ocw', 'bib_nptel_sa'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 19,
        examples15: 14,
        practical15: 14,
        refs10: 9,
        practice10: 9,
        ux5: 4,
      },
    },
  },

  f2_prereq_review: {
    subtopicId: 'f2_prereq_review',
    facultyId: 'fac02',
    code: 'SA-102',
    titleFa: 'مرور یکپارچه پیش‌نیازها: بردار، FBD، قانون هوک، دیفرانسیل تیر، ماتریس و خطای عددی',
    titleEn: 'Integrated Prerequisites Review: Vectors, FBD, Hooke Law, Beam Calculus, Matrices & Numerical Error',
    prerequisitesFa: [
      'گذراندن درس SA-101 (آشنایی با تحلیل سازه از صفر)',
      'نگرانی نداشته باشید: هر ابزار ریاضی و مکانیکی مورد نیاز تحلیل سازه همین‌جا با مثال مرور می‌شود',
    ],
    prerequisitesEn: [
      'SA-101 orientation completed',
      'No advanced background required: all math and mechanics prerequisites are reviewed here with worked examples',
    ],
    learningObjectivesFa: [
      'تجزیه سریع بردارهای نیرو، محاسبه برآیند و تشخیص گشتاور و زوج نیرو (Couple)',
      'رسم دقیق نمودار جسم آزاد (FBD) برای جسم صلب و برش‌های مقطعی بدون فراموشی واکنش یا نیروی داخلی',
      'پیوند دادن تنش، کرنش و قانون هوک ($\\sigma = E\\varepsilon$) به سختی محوری ($EA/L$) و خمشی ($EI$)',
      'به‌کارگیری زنجیره مشتق و انتگرال تیر ($w \\to V \\to M \\to \\theta \\to y$) و حل دستگاه معادلات خطی با ماتریس',
      'کنترل ابعادی واحدهای SI و پرهیز از خطاهای گرد کردن و دستگاه‌های بدشرط عددی',
    ],
    learningObjectivesEn: [
      'Resolve force vectors cleanly and distinguish single moments from pure force couples',
      'Sketch complete Free-Body Diagrams (FBDs) for whole structures and internal cuts',
      'Link stress, strain, and Hooke law ($\\sigma = E\\varepsilon$) to axial ($EA/L$) and flexural ($EI$) stiffnesses',
      'Apply the beam calculus ODE chain ($w \\to V \\to M \\to \\theta \\to y$) and solve linear matrix systems',
      'Verify SI dimensional consistency and recognize rounding / numerical conditioning pitfalls',
    ],
    introductionFa:
      'بسیاری از دشواری‌های دانشجویان در تحلیل سازه نه از پیچیدگی مفاهیم جدید سازه، بلکه از زنگ‌زدگی چند ابزار ریاضی و استاتیکی پایه ناشی می‌شود: جابه‌جا گرفتن $\\sin$ و $\\cos$، رسم ناقص نمودار جسم آزاد (FBD)، اشتباه در انتگرال رابطه بار–برش–لنگر، خطای علامت در معادلات ماتریسی $2\\times 2$ یا بی‌توجهی به تبدیل $\\text{mm}$ به $\\text{m}$ و $\\text{kN}$ به $\\text{N}$. این فصل به‌صورت هدفمند تمام آن پیش‌نیازها را به زبان دقیق تحلیل سازه یکپارچه می‌کند.',
    introductionEn:
      'Most struggles in Structural Analysis come not from advanced concepts, but from rusty foundational tools: swapped $\\sin/\\cos$ components, incomplete FBDs, mistakes integrating $w \\to V \\to M$, $2\\times 2$ matrix sign errors, or $\\text{mm}/\\text{m}$ unit mismatches. This lesson consolidates every required math and mechanics tool directly in structural engineering context.',
    conceptualExplanationFa: [
      '۱) بردارها، تعادل و نمودار جسم آزاد (Vectors, Couples & FBD): هر نیروی مایل در صفحه را با $F_x = F\\cos\\theta$ و $F_y = F\\sin\\theta$ تجزیه می‌کنیم. «زوج نیرو (Couple)» دو نیروی برابر، موازی و خلاف جهت با فاصله $d$ است که برآیند انتقالی آن‌ها صفر ($\\sum F = 0$) ولی گشتاور خالص $M = F\\cdot d$ ایجاد می‌کنند و به عنوان بردار آزاد در هر جای جسم یکسان عمل می‌نمایند. «نمودار جسم آزاد (FBD)» یعنی کشیدن یک حلقه بسته دور سازه یا بخشی از آن، حذف تکیه‌گاه‌ها و جایگزینی آن‌ها با فلش‌های واکنش و قراردادن تمام بارهای فعال.',
      '۲) از قانون هوک تا سختی اعضا و معادله دیفرانسیل تیر: بر اساس قانون هوک در محدوده خطی، $\\sigma = E\\varepsilon$. اگر این رابطه را در مساحت $A$ و طول $L$ یک میله خرپا اعمال کنیم، به قانون فنر محوری می‌رسیم: $P = (EA/L)\\,\\Delta$ که ضریب $k = EA/L$ «سختی محوری» است. در خمش تیر نیز توزیع تنش خطی معادله اویلر–برنولی را می‌دهد: $EI\\,y\'\'(x) = M(x)$. به این ترتیب با دو بار انتگرال‌گیری از بار $w(x)$ به برش $V(x)$ و لنگر $M(x)$ می‌رسیم ($dV/dx = -w,\\; dM/dx = V$) و با دو بار انتگرال‌گیری بعدی به شیب $\\theta(x)$ و خیز $y(x)$ دست می‌یابیم.',
      '۳) جبر خطی، ماتریس، کنترل ابعادی و خطای گرد کردن: در روش نیرو، شیب–افت و تحلیل ماتریسی، تمام معادلات سازگاری یا تعادل به شکل دستگاه خطی $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ در می‌آیند. اگر دترمینان ماتریس صفر شود ($\\det(\\mathbf{A}) = 0$)، از نظر فیزیکی یعنی سازه «مکانیسم / ناپایدار» است! همچنین از نظر ابعادی، تک‌تک جملات یک جمع باید هم‌واحد باشند (مثلاً نمی‌توان $\\text{kN}$ را با $\\text{kN}\\cdot\\text{m}$ جمع کرد). هنگام محاسبه دستی، اعداد میانی را با حداقل ۴ رقم بامعنا نگه دارید (از گرد کردن زودرس مثل گرد کردن $0.333$ به $0.3$ خودداری کنید)، وگرنه در تفریق دو عدد نزدیک به هم خطای فاحش و گمراه‌کننده رخ می‌دهد.',
      '۴) روابط کلیدی تنش-کرنش، حرارت و پیچش آزاد در کنکور ارشد عمران: در یک صفحهٔ نازک مربعی به ضلع $L$ تحت تنش دومحورهٔ $\\sigma_x, \\sigma_y$، کرنش در راستای قطر برابر $\\varepsilon_{45^\\circ} = \\frac{1-\\nu}{2E}(\\sigma_x+\\sigma_y)$ و تغییر طول مطلق قطر برابر $\\Delta d = \\frac{L(1-\\nu)}{E\\sqrt{2}}(\\sigma_x+\\sigma_y)$ است. برای حفظ حجم ثابت تحت تنش محوری و تغییر دما باید $e_v = \\frac{1-2\\nu}{E}(\\sigma_x+\\sigma_y+\\sigma_z) + 3\\alpha\\Delta T = 0$ شود. هنگام خم‌کردن تسمهٔ نازک به ضخامت $t$ به شکل حلقهٔ دایره‌ای به قطر $D$، حداکثر تنش خمشی برابر $\\sigma_{\\max} = E t / D$ است. در تحلیل تنش مسطح، حداکثر تنش برشی **مطلق سه‌بعدی** برابر $\\tau_{\\max,\\text{abs}} = \\frac{1}{2}\\max(|\\sigma_1-\\sigma_2|, |\\sigma_1|, |\\sigma_2|)$ است (چون $\\sigma_3 = 0$). همچنین در پیچش خالص آزاد سنت-ونان (بدون قید تابیدگی)، تنش عمودی محوری $\\sigma_x$ برای **هر شکل مقطعی** صفر است.',
    ],
    conceptualExplanationEn: [
      '1) Vectors, Couples & FBDs: Resolve inclined forces via $F_x = F\\cos\\theta$ and $F_y = F\\sin\\theta$. A Force Couple consists of two equal, opposite parallel forces separated by distance $d$, producing zero net force and a free moment $M = F\\cdot d$. A clean Free-Body Diagram isolates the structure, replaces physical supports with reaction vectors, and labels every load and dimension.',
      '2) Hooke Law & Beam Differential Chain: Elastic Hooke law ($\\sigma = E\\varepsilon$) directly integrates to axial stiffness $k = EA/L$ for trusses ($P = k\\Delta$) and flexural rigidity $EI$ for beams ($EI\\,y\'\' = M$). Thus load $w(x)$, shear $V(x)$, bending moment $M(x)$, slope $\\theta(x)$, and deflection $y(x)$ form a four-step calculus chain.',
      '3) Linear Systems, Units & Numerical Error: Matrix structural equations take the form $\\mathbf{K}\\mathbf{d} = \\mathbf{F}$. A zero determinant ($\\det\\mathbf{K} = 0$) physically signals an unstable mechanism or omitted support! Check units term-by-term ($\\text{kN}, \\text{m}, \\text{MPa}=10^3\\;\\text{kN/m}^2$), and retain at least 4 significant figures in intermediate steps to avoid catastrophic cancellation and rounding drift.',
      '4) High-Yield Konkoor 1264 Mechanics Identities: For a square plate ($L$) under biaxial stresses $\\sigma_x, \\sigma_y$, diagonal elongation is $\\Delta d = \\frac{L(1-\\nu)}{E\\sqrt{2}}(\\sigma_x+\\sigma_y)$. Zero volumetric strain requires $\\frac{1-2\\nu}{E}\\sum\\sigma + 3\\alpha\\Delta T = 0$. Bending a thin strip ($t$) into a ring of diameter $D$ produces $\\sigma_{\\max}=Et/D$. In plane stress ($\\sigma_3=0$), absolute 3D max shear is $\\tau_{\\max,\\text{abs}} = \\frac{1}{2}\\max(|\\sigma_1-\\sigma_2|,|\\sigma_1|,|\\sigma_2|)$, and in free Saint-Venant torsion $\\sigma_x=0$ for every cross-section.',
    ],
    definitions: [
      {
        termFa: 'زوج نیرو (Couple Moment)',
        termEn: 'Force Couple',
        defFa: 'دو نیروی هم‌اندازه، موازی و خلاف جهت با فاصله عمودی $d$ که نیروی خالص صفر و گشتاور خالص $M = Fd$ تولید می‌کنند.',
        defEn: 'Two equal, opposite parallel forces spaced by $d$, giving zero resultant force and pure moment $Fd$.',
      },
      {
        termFa: 'نمودار جسم آزاد (FBD)',
        termEn: 'Free-Body Diagram (FBD)',
        defFa: 'شکل ایزوله‌شده سازه یا قطعه برش‌خورده با تمام بارهای فعال، واکنش‌های جایگزین تکیه‌گاه و ابعاد.',
        defEn: 'Isolated sketch showing all active loads, replaced support reactions, internal cut forces, and dimensions.',
      },
      {
        termFa: 'قانون هوک و مدول الاستیسیته ($E$)',
        termEn: 'Hooke Law & Young Modulus ($E$)',
        defFa: 'تناسب خطی تنش و کرنش ($\\sigma = E\\varepsilon$) که شیب آن معیار سختی ذاتی مصالح است.',
        defEn: 'Linear stress-strain proportionality ($\\sigma = E\\varepsilon$); $E$ measures material stiffness.',
      },
      {
        termFa: 'کنترل ابعادی (Dimensional Consistency)',
        termEn: 'Dimensional Consistency Check',
        defFa: 'بررسی هم‌واحد بودن هر دو طرف معادله (مثلاً $[EI/L^3] = \\text{kN/m}$).',
        defEn: 'Verifying every term in an equation reduces to identical physical dimensions.',
      },
      {
        termFa: 'خطای گرد کردن و دستگاه بدشرط',
        termEn: 'Rounding Error & Ill-Conditioned System',
        defFa: 'کاهش دقت هنگام گرد کردن زودهنگام اعداد یا زمانی که اختلاف سختی اعضا (مثلاً $10^6$ برابر) ماتریس را نزدیک به تکین کند.',
        defEn: 'Loss of significant digits via premature rounding or extreme member-stiffness ratios causing near-singular matrices.',
      },
    ],
    formulas: [
      {
        nameFa: 'تجزیه نیرو، قانون هوک و تغییرطول محوری',
        nameEn: 'Vector Components & Axial Hooke Stiffness',
        latex: 'F_x = F\\cos\\theta,\\; F_y = F\\sin\\theta,\\qquad \\delta = \\frac{PL}{EA},\\; k = \\frac{EA}{L}',
        symbolsFa: '$\\delta$: تغییرطول محوری ($\\text{m}$)، $E$: مدول الاستیسیته ($\\text{kN/m}^2$)، $A$: مساحت مقطع ($\\text{m}^2$)، $L$: طول ($\\text{m}$).',
        symbolsEn: '$\\delta$: axial elongation, $E$: Young modulus, $A$: cross-section area, $L$: length.',
      },
      {
        nameFa: 'روابط دیفرانسیلی–انتگرالی تیر (بار تا خیز)',
        nameEn: 'Beam Calculus ODE Chain',
        latex: '\\frac{dV}{dx} = -w(x),\\quad \\frac{dM}{dx} = V(x),\\quad EI\\frac{d^2y}{dx^2} = M(x)',
        symbolsFa: '$w(x)$: بار گسترده رو به پایین ($\\text{kN/m}$)، $V(x)$: برش ($\\text{kN}$)، $M(x)$: لنگر ($\\text{kN}\\cdot\\text{m}$)، $y(x)$: خیز ($\\text{m}$).',
        symbolsEn: '$w(x)$: downward UDL, $V$: shear, $M$: moment, $y$: vertical deflection.',
      },
      {
        nameFa: 'حل دستگاه خطی ۲×۲ با دترمینان ماتریس',
        nameEn: '2×2 Matrix Linear System & Singularity Test',
        latex: '\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}\\begin{bmatrix} x_1 \\\\ x_2 \\end{bmatrix} = \\begin{bmatrix} f_1 \\\\ f_2 \\end{bmatrix} \\implies \\Delta = ad - bc \\ne 0',
        symbolsFa: '$\\Delta = ad - bc$: دترمینان ماتریس سختی/انعطاف‌پذیری؛ $\\Delta = 0$ نشانه نبود حل یکتا (ناپایداری).',
        symbolsEn: '$\\Delta = ad - bc$: matrix determinant; $\\Delta = 0$ indicates singular/unstable system.',
      },
      {
        nameFa: 'تغییر طول قطر صفحه، کرنش حجمی حرارتی، حلقه نازک و برش مطلق سه‌بعدی (کنکور ۱۲۶۴)',
        nameEn: 'Biaxial Diagonal Elongation, Thermal Zero-Volume Strain, Thin Ring & 3D Max Shear',
        latex: '\\Delta d = \\frac{L(1-\\nu)}{E\\sqrt{2}}(\\sigma_x+\\sigma_y),\\quad e_v = \\frac{1-2\\nu}{E}\\sum\\sigma + 3\\alpha\\Delta T,\\quad \\sigma_{\\text{ring}} = \\frac{Et}{D},\\quad \\tau_{\\max,\\text{abs}} = \\frac{\\max(|\\sigma_1-\\sigma_2|,|\\sigma_1|,|\\sigma_2|)}{2}',
        symbolsFa: 'کاربرد مستقیم در سؤالات تکراری مقاومت مصالح کنکور ارشد عمران (۱۴۰۱، ۱۴۰۲، ۱۴۰۴ و ۱۴۰۵).',
        symbolsEn: 'Core Code 1264 solid-mechanics identities recurring across 1401–1405 exams.',
      },
    ],
    units: [
      { quantityFa: 'مدول الاستیسیته ($E$)', quantityEn: 'Young Modulus ($E$)', siUnit: 'GPa, kN/m²', noteFa: '1 GPa = 1000 MPa = 10⁶ kN/m² (فولاد ≈ 200 GPa)', noteEn: '1 GPa = 10⁶ kN/m² (Steel ≈ 200 GPa)' },
      { quantityFa: 'ممان اینرسی مقطع ($I$)', quantityEn: 'Second Moment of Area ($I$)', siUnit: 'm⁴, cm⁴', noteFa: '1 cm⁴ = 10⁻⁸ m⁴ (واحد مرسوم جداول پروفیل)', noteEn: '1 cm⁴ = 10⁻⁸ m⁴' },
      { quantityFa: 'سختی خمشی ($EI$)', quantityEn: 'Flexural Rigidity ($EI$)', siUnit: 'kN·m²', noteFa: 'با تبدیل E به kN/m² و I به m⁴ به‌دست می‌آید', noteEn: 'Keep E in kN/m² and I in m⁴' },
      { quantityFa: 'خیز تیر ($y, \\Delta$)', quantityEn: 'Beam Deflection ($y$)', siUnit: 'm, mm', noteFa: '1 m = 1000 mm', noteEn: '1 m = 1000 mm' },
    ],
    workedExample: {
      titleFa: 'یکپارچه‌سازی زنجیره $w \\to V \\to M \\to y$ برای تیر یکنواخت طره',
      titleEn: 'Integrating the Complete $w \\to V \\to M \\to y$ Chain for a Cantilever',
      givenFa: 'تیر طره AB به طول $L = 3\\;\\text{m}$ در $x=0$ (تکیه‌گاه A) گیردار است و تحت بار گسترده رو به پایین $w = 8\\;\\text{kN/m}$ قرار دارد. سختی خمشی تیر $EI = 1.0\\times 10^4\\;\\text{kN}\\cdot\\text{m}^2$ مفروض است. معادلات $V(x), M(x)$ و خیز بیشینه انتهای آزاد ($x=3\\;\\text{m}$) را بیابید.',
      givenEn: 'Cantilever AB ($L = 3\\;\\text{m}$, fixed at $x=0$) carries downward UDL $w = 8\\;\\text{kN/m}$ with constant $EI = 1.0\\times 10^4\\;\\text{kN}\\cdot\\text{m}^2$. Integrate to obtain $V(x), M(x)$, and tip deflection $y(3)$.',
      steps: [
        {
          fa: 'گام ۱: انتگرال‌گیری برش با شرط مرزی نوک آزاد $V(L) = 0$',
          en: 'Step 1: Integrate shear ODE using tip boundary condition $V(3) = 0$',
          latex: 'V(x) = \\int (-w)\\,dx = -8x + C_1,\\quad V(3)=0 \\implies C_1 = 24 \\implies V(x) = 24 - 8x\\;(\\text{kN})',
        },
        {
          fa: 'گام ۲: انتگرال‌گیری لنگر خمشی با شرط مرزی نوک آزاد $M(L) = 0$',
          en: 'Step 2: Integrate moment ODE using tip boundary condition $M(3) = 0$',
          latex: 'M(x) = \\int V(x)\\,dx = 24x - 4x^2 + C_2,\\quad M(3)=0 \\implies C_2 = -36 \\implies M(x) = -4(3-x)^2\\;(\\text{kN}\\cdot\\text{m})',
        },
        {
          fa: 'گام ۳: انتگرال‌گیری دوگانه $EI\\,y\'\' = M(x)$ با شرایط مرزی گیردار $y(0)=0,\\; y\'(0)=0$',
          en: 'Step 3: Double integration with fixed BCs $y(0) = 0, y\'(0) = 0$ at $x=0$',
          latex: 'y(L) = -\\frac{wL^4}{8EI} = -\\frac{8(3^4)}{8(10000)} = -\\frac{81}{10000} = -0.0081\\;\\text{m} = -8.10\\;\\text{mm}',
        },
      ],
      answerFa: 'پاسخ نهایی: در ریشه گیردار $V(0) = +24\\;\\text{kN}$ و $M(0) = -36\\;\\text{kN}\\cdot\\text{m}$، و خیز نوک آزاد به سمت پایین دقیقاً $8.10\\;\\text{mm}$ است (کنترل ابعادی: $\\text{kN}\\cdot\\text{m}^3 / (\\text{kN}\\cdot\\text{m}^2) = \\text{m}$).',
      answerEn: 'Answer: $V(0)=24\\;\\text{kN}, M(0)=-36\\;\\text{kN}\\cdot\\text{m}$, and downward tip deflection $y(3)=-8.10\\;\\text{mm}$.',
    },
    diagramType: 'struct_prereq_fbd_chain',
    diagramCaptionFa: 'زنجیره کامل پیش‌نیازهای تحلیل سازه: از تجزیه بردار نیرو و FBD تا روابط دیفرانسیلی تیر.',
    diagramCaptionEn: 'Integrated prerequisites chain: vector decomposition, Free-Body Diagram, and load-shear-moment-deflection ODEs.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_tensile_utm_specimen.webp',
        titleFa: 'دستگاه آزمایش کشش برای اندازه‌گیری قانون هوک، تنش تسلیم و مدول الاستیسیته $E$',
        titleEn: 'Universal Testing Machine Measuring Hooke Law & Young Modulus $E$',
        captionFa: 'خروجی شیب نمودار خطی همین آزمایش ($E = \\sigma/\\varepsilon$) مستقیماً در سختی اعضا ($EA, EI$) استفاده می‌شود.',
        captionEn: 'Linear slope $E = \\sigma/\\varepsilon$ from tensile testing feeds structural axial and bending stiffnesses.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'وارد کردن $E$ بر حسب $\\text{GPa}$ و $I$ بر حسب $\\text{cm}^4$ در فرمول خیز بدون یکسان‌سازی به $\\text{kN}$ و $\\text{m}$ (خطای $10^6$ یا $10^8$ برابری!).',
      'فراموش کردن ثابت انتگرال‌گیری $C_1, C_2$ در معادله تیر هنگام انتگرال‌گیری از چپ یا راست.',
      'گرد کردن بیش از حد در میانه حل دستگاه معادلات خطی که باعث انحراف بزرگ یا برهم‌خوردن تعادل می‌شود.',
    ],
    commonMistakesEn: [
      'Mixing $E$ in $\\text{GPa}$ with $I$ in $\\text{cm}^4$ without converting consistently to $\\text{kN}$ and $\\text{m}$.',
      'Dropping integration constants $C_1, C_2$ instead of enforcing physical boundary conditions.',
      'Rounding intermediate matrix entries to 1–2 digits, magnifying cancellation errors.',
    ],
    practicalNotesFa: [
      'همیشه پیش از جایگذاری در فرمول خیز یا ماتریس سختی، واحد همه مقادیر ورودی را به خانواده استاندارد $\\text{kN}$ و $\\text{m}$ تبدیل کنید: مثلاً $E = 200\\;\\text{GPa} = 2.0\\times 10^8\\;\\text{kN/m}^2$ و $I = 8000\\;\\text{cm}^4 = 8.0\\times 10^{-5}\\;\\text{m}^4$.',
      'دترمینان ماتریس در نرم‌افزارها علاوه بر پایداری، خطای گرد کردن ناشی از اختلاف بزرگ سختی اعضای صلب و نرم را هم آشکار می‌سازد.',
    ],
    practicalNotesEn: [
      'Convert all inputs upfront to $\\text{kN}$ and $\\text{m}$ ($E = 200\\;\\text{GPa} = 2\\times 10^8\\;\\text{kN/m}^2$, $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$).',
      'Retain at least 4–5 significant figures during elimination or matrix inversion.',
    ],
    exercises: [
      {
        id: 'ex_sa102_1',
        questionFa: 'یک میله خرپای فولادی به طول $L = 4\\;\\text{m}$، مساحت $A = 20\\;\\text{cm}^2$ و $E = 200\\;\\text{GPa}$ نیروی کششی $P = 120\\;\\text{kN}$ را تحمل می‌کند. سختی محوری $k$ ($\text{kN/mm}$) و تغییرطول $\\delta$ ($\text{mm}$) را بیابید.',
        questionEn: 'A steel truss bar ($L = 4\\;\\text{m}, A = 20\\;\\text{cm}^2, E = 200\\;\\text{GPa}$) carries tension $P = 120\\;\\text{kN}$. Compute stiffness $k$ and elongation $\\delta$.',
        solutionFa: 'تبدیل واحدها: $A = 20 \\times 10^{-4} = 0.002\\;\\text{m}^2$، $E = 2\\times 10^8\\;\\text{kN/m}^2 \\implies EA = 4.0\\times 10^5\\;\\text{kN}$. بنابراین $k = EA/L = 1.0\\times 10^5\\;\\text{kN/m} = 100\\;\\text{kN/mm}$ و تغییرطول $\\delta = P/k = 120 / 100 = 1.20\\;\\text{mm}$.',
        solutionEn: '$EA = 4.0\\times 10^5\\;\\text{kN}$, $k = EA/L = 100\\;\\text{kN/mm}$, elongation $\\delta = 120/100 = 1.20\\;\\text{mm}$.',
        solutionLatex: '\\delta = \\frac{PL}{EA} = \\frac{120 \\times 4}{4.0 \\times 10^5} = 0.0012\\;\\text{m} = 1.20\\;\\text{mm}',
      },
    ],
    summaryFa:
      'تسلط بر تجزیه بردارها، رسم کامل FBD، پیوند قانون هوک به سختی $EA/L$ و $EI$، زنجیره دیفرانسیلی تیر، دستگاه‌های ماتریسی، یکسان‌سازی واحدهای SI و کنترل خطای گرد کردن، پایه بدون‌نقص تمام فصل‌های بعدی است.',
    summaryEn:
      'Mastering vector components, clean FBDs, $EA/L$ & $EI$ stiffnesses, beam calculus ODEs, linear matrix checks, SI conversion, and rounding control unlocks every subsequent Structural Analysis chapter.',
    references: [
      'Hibbeler, R. C. Engineering Mechanics: Statics & Mechanics of Materials (Pearson).',
      'Hibbeler, R. C. Structural Analysis, Chapters 1–2 & 8 (Pearson).',
      'MIT OpenCourseWare — Linear Algebra & Differential Equations Foundations (ocw.mit.edu).',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'rigid_eq',
    academicExt: {
      lastReviewedDate: '2026-11-28',
      standardDisclaimerFa:
        'این ماژول مرور پیش‌نیاز برای آماده‌سازی ورود بدون مشکل به تحلیل سازه‌های معین، نامعین و ماتریسی تدوین شده است.',
      standardDisclaimerEn:
        'Prerequisite refresher designed to bridge high-school/core mechanics into full Structural Analysis.',
      beforeYouStartPrereqs: [
        {
          id: 'pre_sa102_units',
          conceptFa: 'تبدیل واحدهای فشار و ممان اینرسی ($\\text{MPa}, \\text{GPa}, \\text{cm}^4$) به $\\text{kN}$ و $\\text{m}$',
          conceptEn: 'Converting $\\text{MPa}, \\text{GPa}, \\text{cm}^4$ into Consistent $\\text{kN}$ and $\\text{m}$',
          quickCheckFa: 'آیا می‌دانید $200\\;\\text{GPa}$ چند $\\text{kN/m}^2$ و $1000\\;\\text{cm}^4$ چند $\\text{m}^4$ است؟',
          quickCheckEn: 'Can you convert $200\\;\\text{GPa}$ to $\\text{kN/m}^2$ and $1000\\;\\text{cm}^4$ to $\\text{m}^4$ cleanly?',
          remedialTitleFa: 'جدول طلایی تبدیل واحد در تحلیل سازه (سیستم kN–m)',
          remedialTitleEn: 'Golden SI Unit Conversion Cheat-Sheet (kN–m)',
          remedialBodyFa:
            '۱ مگاپاسکال یعنی $1\\;\\text{N/mm}^2 = 1000\\;\\text{kN/m}^2$. بنابراین $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$. همچنین چون $1\\;\\text{cm} = 10^{-2}\\;\\text{m}$، پس $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$. این دو تبدیل ۸۰ درصد خطاهای عددی دانشجویان را حذف می‌کنند!',
          remedialBodyEn:
            '$1\\;\\text{MPa} = 10^3\\;\\text{kN/m}^2$, $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$, and $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$.',
          remedialLatex: 'E = 200\\;\\text{GPa} = 2\\times 10^8\\;\\text{kN/m}^2,\\qquad I = 1000\\;\\text{cm}^4 = 10^{-5}\\;\\text{m}^4',
        },
      ],
      interactiveSandboxType: 'support_dof_load',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'با جایگذاری $\\sigma = P/A$ و $\\varepsilon = \\delta/L$ در قانون هوک ($\\sigma = E\\varepsilon$) رابطه تغییرطول $\\delta = PL/(EA)$ مستقیماً به‌دست می‌آید.',
          derivationEn: 'Substituting $\\sigma = P/A$ and $\\varepsilon = \\delta/L$ into $\\sigma = E\\varepsilon$ gives $\\delta = PL/(EA)$.',
          assumptionsFa: ['عضو منشوری با سطح مقطع ثابت $A$', 'مصالح همگن و کشسان خطی'],
          assumptionsEn: ['Prismatic bar with uniform $A$', 'Homogeneous linear-elastic material'],
          limitationsFa: ['پس از تسلیم مصالح ($\\sigma > f_y$) یا کمانش فشاری دیگر خطی نیست'],
          limitationsEn: ['Invalid beyond yield stress or elastic buckling'],
          standardBasis: 'Euler–Hooke Linear Elasticity',
        },
        {
          formulaIndex: 1,
          derivationFa: 'از تعادل قائم و گشتاوری روی یک المان دیفرانسیلی کوچک تیر به طول $dx$ به‌دست می‌آید؛ تغییرات برش برابر منفی بار گسترده و تغییرات لنگر برابر برش است.',
          derivationEn: 'Derived from vertical and rotational equilibrium of an infinitesimal beam slice $dx$.',
          assumptionsFa: ['تیر لاغر اویلر–برنولی (صرف‌نظر از تغییرشکل برشی)', 'بار پیوسته بدون بار متمرکز در بازه $dx$'],
          assumptionsEn: ['Euler–Bernoulli slender beam kinematics', 'Continuous load inside open interval $dx$'],
          limitationsFa: ['در محل بارهای متمرکز یا لنگرهای متمرکز، پرش ناگهانی در $V(x)$ یا $M(x)$ رخ می‌دهد'],
          limitationsEn: ['Point loads and couples create jump discontinuities requiring piecewise integration'],
          standardBasis: 'Euler–Bernoulli Differential Beam Theory',
        },
      ],
      physicalInterpretationFa:
        'فیزیک رابطه $dM/dx = V$ به زبان ساده: شیب نمودار لنگر خمشی در هر نقطه دقیقاً برابر ارتفاع نمودار برش در همان نقطه است! بنابراین هرجا برش صفر شود ($V=0$)، لنگر خمشی به نقطه اکسترمم (بیشینه یا کمینه محلی) خود می‌رسد.',
      physicalInterpretationEn:
        'Physically, $dM/dx = V$ means the slope of the bending moment diagram equals the shear value at that cross section; wherever $V = 0$, $M(x)$ hits a local peak or valley.',
      methodComparisonFa:
        'برای یافتن $V, M$ دو روش اصلی وجود دارد: روش مقطع‌زنی (مناسب برای نقاط مشخص یا وجود بارهای متمرکز متعدد) و روش انتگرال/مساحت نمودارها (بسیار سریع‌تر برای رسم کامل نمودارها تحت بارهای یکنواخت و مثلثی).',
      methodComparisonEn:
        'Method of sections targets exact internal forces at isolated cuts; differential/area integration rapidly sketches complete shear and moment diagrams across continuous spans.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال ۱ (مقدماتی): تجزیه نیروی مایل و تشکیل بردار تعادل',
          levelEn: 'Example 1 (Basic): Inclined Brace Force Components',
          standardBasisFa: 'مثال آموزشی پایه بردارها',
          standardBasisEn: 'Basic Statics Vectors',
          titleFa: 'نیروی بادبند مایل در یک قاب صنعتی',
          titleEn: 'Diagonal Brace Axial Force Components',
          givenFa: 'یک مهاربند (بادبند) کششی با شیب افقی ۴ به عمودی ۳ ($3\\text{-}4\\text{-}5$ مثلث قائم‌الزاویه) نیروی محوری $T = 50\\;\\text{kN}$ را از گره بالا–راست می‌کشد. مولفه‌های افقی $T_x$ و قائم $T_y$ و زوج نیرو در فاصله $d = 2\\;\\text{m}$ کدامند؟',
          givenEn: 'A diagonal tension brace on a $3\\text{-}4\\text{-}5$ slope (4 horizontal : 3 vertical) pulls a joint with $T = 50\\;\\text{kN}$. Find $T_x, T_y$ and the moment of a $20\\;\\text{kN}$ force couple spaced $d = 2\\;\\text{m}$ apart.',
          assumptionsFa: ['گره مفصلی صلب بدون اصطکاک'],
          assumptionsEn: ['Frictionless pin joint'],
          steps: [
            {
              fa: 'گام ۱: نسبت مثلثاتی مثلث $3\\text{-}4\\text{-}5$ ($\\cos\\theta = 4/5,\\; \\sin\\theta = 3/5$)',
              en: 'Step 1: Use $3\\text{-}4\\text{-}5$ triangle ratios',
              latex: 'T_x = 50 \\times \\frac{4}{5} = 40.0\\;\\text{kN},\\qquad T_y = 50 \\times \\frac{3}{5} = 30.0\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: گشتاور زوج نیرو (مقدار خالص مستقل از محور انتخابی)',
              en: 'Step 2: Pure couple moment magnitude',
              latex: 'M_c = F \\cdot d = 20 \\times 2 = 40.0\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
          answerFa: 'پاسخ: $T_x = 40.0\\;\\text{kN},\\; T_y = 30.0\\;\\text{kN}$ (کنترل فیثاغورس: $\\sqrt{40^2 + 30^2} = 50\\;\\text{kN}$) و لنگر زوج نیرو برابر $40.0\\;\\text{kN}\\cdot\\text{m}$.',
          answerEn: 'Answer: $T_x = 40\\;\\text{kN}, T_y = 30\\;\\text{kN}$, couple $M_c = 40\\;\\text{kN}\\cdot\\text{m}$.',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال ۲ (متوسط): تبدیل واحد SI و محاسبه سختی خمشی $EI$',
          levelEn: 'Example 2 (Intermediate): SI Units & Flexural Rigidity $EI$',
          standardBasisFa: 'کنترل ابعادی مهندسی',
          standardBasisEn: 'SI Engineering Dimensional Check',
          titleFa: 'محاسبه سختی خمشی تیر فولادی IPE و کنترل واحد',
          titleEn: 'Computing Steel I-Beam $EI$ in Consistent $\\text{kN}\\cdot\\text{m}^2$',
          givenFa: 'یک تیر فولادی با $E = 210\\;\\text{GPa}$ و ممان اینرسی $I = 1943\\;\\text{cm}^4$ در تحلیل تیر پیوسته استفاده می‌شود. سختی خمشی $EI$ را بر حسب $\\text{kN}\\cdot\\text{m}^2$ بیابید.',
          givenEn: 'A steel beam has $E = 210\\;\\text{GPa}$ and $I = 1943\\;\\text{cm}^4$. Express flexural rigidity $EI$ in $\\text{kN}\\cdot\\text{m}^2$.',
          assumptionsFa: ['خمش حول محور قوی مقطع بدون پیچش'],
          assumptionsEn: ['Pure bending about major axis'],
          steps: [
            {
              fa: 'گام ۱: تبدیل $E$ و $I$ به واحدهای سازگار $\\text{kN}$ و $\\text{m}$',
              en: 'Step 1: Convert $E$ and $I$ to $\\text{kN/m}^2$ and $\\text{m}^4$',
              latex: 'E = 210 \\times 10^6\\;\\text{kN/m}^2,\\qquad I = 1943 \\times 10^{-8}\\;\\text{m}^4',
            },
            {
              fa: 'گام ۲: ضرب و کنترل ابعادی نهایی',
              en: 'Step 2: Multiply and verify dimensions',
              latex: 'EI = (210\\times 10^6)(1943\\times 10^{-8}) = 2.10 \\times 1943 = 4080.3\\;\\text{kN}\\cdot\\text{m}^2',
            },
          ],
          answerFa: 'پاسخ نهایی: $EI = 4080.3\\;\\text{kN}\\cdot\\text{m}^2$ (واحد: $(\\text{kN/m}^2)\\cdot \\text{m}^4 = \\text{kN}\\cdot\\text{m}^2$).',
          answerEn: 'Answer: $EI = 4080.3\\;\\text{kN}\\cdot\\text{m}^2$.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال ۳ (پیشرفته): حل دستگاه ماتریسی ۲×۲ و اثر خطای گرد کردن',
          levelEn: 'Example 3 (Advanced): 2×2 Matrix Stiffness System & Rounding Sensitivity',
          standardBasisFa: 'جبر خطی تحلیل سازه',
          standardBasisEn: 'Matrix Structural Linear Algebra',
          titleFa: 'حل سیستم فنر دوگرهی و مقایسه دقت عددی',
          titleEn: 'Two-DOF Spring System Matrix Solution & Conditioning Check',
          givenFa: 'یک سیستم دو درجه آزادی معادله $\\begin{bmatrix} 30 & -10 \\\\ -10 & 20 \\end{bmatrix}\\begin{bmatrix} u_1 \\\\ u_2 \\end{bmatrix} = \\begin{bmatrix} 50 \\\\ 0 \\end{bmatrix}$ ($\text{kN/m},\\;\\text{kN}$) را دارد. جابه‌جایی‌های $u_1, u_2$ را با تقریب دقیق بیابید.',
          givenEn: 'Solve the 2-DOF stiffness equation $\\begin{bmatrix} 30 & -10 \\\\ -10 & 20 \\end{bmatrix}\\begin{bmatrix} u_1 \\\\ u_2 \\end{bmatrix} = \\begin{bmatrix} 50 \\\\ 0 \\end{bmatrix}$ ($\text{kN/m},\\;\\text{kN}$).',
          assumptionsFa: ['دستگاه خوش‌شرط خطی کشسان'],
          assumptionsEn: ['Well-conditioned linear elastic system'],
          steps: [
            {
              fa: 'گام ۱: محاسبه دترمینان و بررسی غیرصفر بودن ($\\Delta \\ne 0$)',
              en: 'Step 1: Compute determinant and verify non-singularity',
              latex: '\\Delta = (30)(20) - (-10)(-10) = 600 - 100 = 500 \\ne 0',
            },
            {
              fa: 'گام ۲: حل دقیق با قاعده کرامر یا معکوس ماتریس',
              en: 'Step 2: Solve exact displacements via inverse matrix',
              latex: '\\begin{bmatrix} u_1 \\\\ u_2 \\end{bmatrix} = \\frac{1}{500}\\begin{bmatrix} 20 & 10 \\\\ 10 & 30 \\end{bmatrix}\\begin{bmatrix} 50 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 2.000 \\\\ 1.000 \\end{bmatrix}\\;\\text{m}',
            },
          ],
          answerFa: 'پاسخ: $u_1 = 2.000\\;\\text{m}$ و $u_2 = 1.000\\;\\text{m}$. توجه: اگر همین سیستم در یک قاب واقعی شامل یک عضو صلب $10^6$ برابر سخت‌تر بود، گرد کردن زودهنگام کل حل را مختل می‌کرد.',
          answerEn: 'Answer: $u_1 = 2.000\\;\\text{m}, u_2 = 1.000\\;\\text{m}$. Note: Extreme stiffness ratios would amplify premature rounding errors.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sa102_units',
          titleFa: 'درس‌آموخته خطای مقیاس واحد در مدل‌های تحلیلی و عددی',
          titleEn: 'Case Lesson: Unit Mismatch Pitfalls in Structural Calculation',
          contextFa: 'مرور مهندسی (درس‌آموخته عمومی خطاهای مدل‌سازی)',
          contextEn: 'General Engineering Verification Lesson',
          isHypothetical: true,
          standardBasis: 'کنترل مستقل دستی در برابر خروجی نرم‌افزار',
          problemFa:
            'کاربر هنگام ورود مقادیر مدول الاستیسیته بتن ($E \\approx 25\\;\\text{GPa}$) در حل یک تیر، آن را به‌جای $2.5\\times 10^7\\;\\text{kN/m}^2$ به‌صورت $25\\times 10^3$ (به $\\text{MPa}$) وارد می‌کند.',
          problemEn:
            'An analyst enters concrete modulus $E = 25000\\;\\text{MPa}$ directly into a $\\text{kN}$–$\\text{m}$ formula expecting $\\text{kN/m}^2$.',
          solutionSummaryFa:
            'خیز محاسبه‌شده $1000$ برابر بزرگ‌تر از واقعیت ظاهر می‌شود ($10\\;\\text{m}$ به‌جای $10\\;\\text{mm}$)! تنها راه ایمن، کنترل مرتبه بزرگی جواب و همگونی واحدها پیش از پذیرش هر خروجی عددی است.',
          solutionSummaryEn:
            'Computed deflection appears $1000\\times$ too large ($10\\;\\text{m}$ instead of $10\\;\\text{mm}$). Sanity-checking order of magnitude and unit homogeneity catches this immediately.',
          lessonsLearnedFa: [
            'خیز مجاز یک تیر واقعی ساختمان چند میلی‌متر تا چند سانتی‌متر است؛ دیدن خیز در حد متر همیشه نشانه خطای واحد ($10^3$ یا $10^6$) است.',
          ],
          lessonsLearnedEn: [
            'Real building beam deflections are on the order of millimeters; meter-scale output signals a $10^3$–$10^6$ unit error.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sa102_chain',
          level: 'basic',
          titleFa: 'تمرین تعاملی زنجیره پیش‌نیازها: از تبدیل واحد و هوک تا ماتریس ۲×۲',
          titleEn: 'Guided Practice: Hooke Axial Stiffness, Beam Slope & 2×2 Matrix Check',
          contextFa:
            'در این تمرین سه‌گامی مطمئن می‌شوید که سه پیش‌نیاز کلیدی (قانون هوک با تبدیل واحد، رابطه دیفرانسیلی $V \\to M$ و کنترل تکینی ماتریس) را مسلط هستید.',
          contextEn:
            'Verify mastery of three vital prerequisites: Hooke stiffness with SI conversion, $dM/dx = V$, and matrix determinant stability check.',
          steps: [
            {
              id: 'iw_sa102_s1',
              promptFa: 'گام ۱: اگر $E = 200\\;\\text{GPa}$ و $I = 5000\\;\\text{cm}^4$ باشد، مقدار سختی خمشی $EI$ بر حسب $\\text{kN}\\cdot\\text{m}^2$ چقدر است؟',
              promptEn: 'Step 1: Given $E = 200\\;\\text{GPa}$ and $I = 5000\\;\\text{cm}^4$, compute $EI$ in $\\text{kN}\\cdot\\text{m}^2$.',
              inputType: 'number',
              unit: 'kN·m²',
              expectedNumber: 10000,
              tolerance: 50,
              hintFa: '$E = 200 \\times 10^6\\;\\text{kN/m}^2$ و $I = 5000 \\times 10^{-8}\\;\\text{m}^4$. این دو را در هم ضرب کنید.',
              hintEn: 'Multiply $E = 200\\times 10^6\\;\\text{kN/m}^2$ by $I = 5000\\times 10^{-8}\\;\\text{m}^4$.',
              simplerExampleFa: '$10^6 \\times 10^{-8} = 10^{-2}$ است؛ پس فقط $200 \\times 5000 \\times 0.01$ را حساب کنید.',
              simplerExampleEn: 'Notice $10^6 \\times 10^{-8} = 10^{-2}$, leaving $200 \\times 5000 / 100$.',
              deeperNoteFa: 'با همین عدد $EI = 10000\\;\\text{kN}\\cdot\\text{m}^2$ می‌توانید مستقیم در فرمول‌هایی مثل $4EI/L$ و $wL^4/(8EI)$ کار کنید.',
              deeperNoteEn: 'Having $EI$ in $\\text{kN}\\cdot\\text{m}^2$ feeds directly into $4EI/L$ and $wL^4/(8EI)$.',
              remedialNoteFa: '$1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$ و $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$.',
              remedialNoteEn: '$1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$ and $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$.',
              misconceptions: [
                {
                  matchValue: 1000000,
                  feedbackFa: 'تبدیل $1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4$ را با $10^{-6}$ اشتباه گرفته‌اید (چون توان چهار است: $(10^{-2})^4 = 10^{-8}$).',
                  feedbackEn: 'Remember $(10^{-2}\\;\\text{m})^4 = 10^{-8}\\;\\text{m}^4$, not $10^{-6}$.',
                },
                {
                  matchValue: 10,
                  feedbackFa: '$E$ را بر حسب $\\text{MPa}$ گرفته‌اید یا $10^3$ کم ضرب کرده‌اید! یک $\\text{GPa}$ برابر یک میلیون $\\text{kN/m}^2$ است.',
                  feedbackEn: 'Check power of 10: $1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2$.',
                },
              ],
              solutionFa: '$EI = (200 \\times 10^6)(5000 \\times 10^{-8}) = 10\\,000\\;\\text{kN}\\cdot\\text{m}^2$.',
              solutionEn: '$EI = (200\\times 10^6)(5000\\times 10^{-8}) = 10\\,000\\;\\text{kN}\\cdot\\text{m}^2$.',
              solutionLatex: 'EI = (200\\times 10^6)(5000\\times 10^{-8}) = 10\\,000\\;\\text{kN}\\cdot\\text{m}^2',
            },
            {
              id: 'iw_sa102_s2',
              promptFa: 'گام ۲: اگر نمودار برش در نقطه‌ای تغییر علامت دهد ($V(x_0) = 0$)، مقدار لنگر خمشی $M(x)$ در $x_0$ چه ویژگی هندسی دارد؟',
              promptEn: 'Step 2: When shear force crosses zero ($V(x_0) = 0$), what occurs in $M(x)$ at $x_0$?',
              inputType: 'choice',
              optionsFa: [
                'لنگر خمشی حتماً در آن نقطه صفر است ($M=0$)',
                'شیب نمودار لنگر صفر است ($dM/dx = 0$) پس $M$ به مقدار اکسترمم (بیشینه/کمینه محلی) می‌رسد',
                'تیر در آن نقطه تکیه‌گاه مفصلی دارد',
              ],
              optionsEn: [
                'Bending moment must also equal zero ($M=0$)',
                'Slope of moment diagram vanishes ($dM/dx=0$), giving a local maximum/minimum $M$',
                'There must be an internal pin there',
              ],
              correctIndex: 1,
              hintFa: 'رابطه دیفرانسیلی $dM/dx = V$ را به یاد بیاورید.',
              hintEn: 'Recall $dM/dx = V(x)$ from calculus.',
              simplerExampleFa: 'در یک سهمی رو به پایین مثل نمودار لنگر تیر ساده، بیشترین ارتفاع قله جایی است که خط مماس افقی (شیب صفر) است.',
              simplerExampleEn: 'At the peak of a parabola, the tangent slope equals zero.',
              deeperNoteFa: 'در تیر ساده تحت بار گسترده $w$، برش در وسط دهانه صفر می‌شود و لنگر به بیشینه مقدار $wL^2/8$ می‌رسد.',
              deeperNoteEn: 'Under UDL on a simple beam, $V=0$ at midspan gives $M_{\\max} = wL^2/8$.',
              remedialNoteFa: 'در حساب دیفرانسیل، صفر شدن مشتق اول یک تابع نشانگر نقطه بحرانی (اکسترمم) است.',
              remedialNoteEn: 'Setting the first derivative $dM/dx$ to zero locates extrema.',
              misconceptions: [
                {
                  matchOptionIndex: 0,
                  feedbackFa: 'صفر شدن مشتق تابع (برش) به معنای صفر شدن خود تابع (لنگر) نیست! اتفاقاً وسط تیر ساده برش صفر است اما لنگر بیشینه ($wL^2/8$) است.',
                  feedbackEn: 'Zero derivative ($V=0$) does not mean zero value ($M=0$); midspan of a UDL beam has $V=0$ and peak $M=wL^2/8$.',
                },
              ],
              solutionFa: 'گزینه دوم درست است: طبق $dM/dx = V$، صفر شدن برش به معنای افقی شدن شیب نمودار لنگر و وقوع اکسترمم محلی است.',
              solutionEn: 'Correct: $dM/dx = V = 0$ locates a local extremum of bending moment.',
              solutionLatex: '\\frac{dM}{dx} = V(x_0) = 0 \\implies M(x_0)\\;\\text{extremum}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_sa102_q1',
          category: 'quiz',
          categoryFa: 'آزمون پایان فصل',
          categoryEn: 'End-of-Chapter Quiz',
          questionFa: 'اگر دترمینان ماتریس سختی یک قاب صفحه‌ای برابر صفر شود ($\\det(\\mathbf{K}) = 0$)، معنای مهندسی آن چیست؟',
          questionEn: 'What does $\\det(\\mathbf{K}) = 0$ signify physically for a structural stiffness matrix?',
          optionsFa: [
            'سازه بیش از حد محکم و ایمن است',
            'سازه از نظر هندسی ناپایدار (مکانیسم) یا فاقد تکیه‌گاه کافی است و جابه‌جایی نامحدود صلب دارد',
            'بارهای وارد بر سازه همگی صفر هستند',
          ],
          optionsEn: [
            'The structure is infinitely stiff and safe',
            'The structure is geometrically unstable (mechanism) or lacks sufficient boundary constraints',
            'All external loads equal zero',
          ],
          correctIndex: 1,
          solutionFa: 'ماتریس تکین یعنی بردار تغییرمکان غیرصفری وجود دارد که بدون هیچ نیروی مقاومتی ($\\mathbf{K}\\mathbf{d} = \\mathbf{0}$) رخ می‌دهد؛ یعنی حرکت جسم صلب یا مکانیسم.',
          solutionEn: 'A singular stiffness matrix admits non-zero displacement under zero force—rigid-body motion or an internal mechanism.',
          solutionLatex: '\\det(\\mathbf{K}) = 0 \\iff \\text{Unstable Mechanism / Insufficient Restraints}',
        },
      ],
      glossaryAdditions: [
        { termFa: 'زوج نیرو', termEn: 'Force Couple', symbol: 'M = F·d', noteFa: 'دو نیروی مساوی و هم‌موازات در جهت مخالف که فقط گشتاور خالص می‌سازند.', noteEn: 'Equal opposite parallel forces creating pure moment.' },
        { termFa: 'نمودار جسم آزاد', termEn: 'Free-Body Diagram', symbol: 'FBD', noteFa: 'جداسازی سازه از تکیه‌گاه‌ها برای نوشتن دقیق معادلات تعادل.', noteEn: 'Isolated body showing active forces and reactions.' },
        { termFa: 'سختی محوری', termEn: 'Axial Stiffness', symbol: 'k = EA/L', noteFa: 'نیروی لازم برای ایجاد واحد تغییرطول در عضو خرپایی.', noteEn: 'Axial force per unit elongation.' },
        { termFa: 'سختی خمشی', termEn: 'Flexural Rigidity', symbol: 'EI', noteFa: 'مقاومت ذاتی و هندسی مقطع تیر در برابر انحنا.', noteEn: 'Resistance of beam section to curvature.' },
        { termFa: 'تکینی ماتریس', termEn: 'Matrix Singularity', symbol: 'det(K) = 0', noteFa: 'حالتی که دستگاه معادلات حل یکتا ندارد (نشانه ناپایداری سازه).', noteEn: 'Zero determinant signifying structural instability.' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_mit_ocw'],
      qualityRubric: {
        depth25: 23,
        fromZero20: 19,
        examples15: 14,
        practical15: 13,
        refs10: 9,
        practice10: 9,
        ux5: 4,
      },
    },
  },
};

export const F2_DET_INDET_ACADEMIC_EXT: AcademicModuleMetadata = {
  lastReviewedDate: '2026-11-28',
  standardDisclaimerFa:
    'این فصل (SA-201) ادامه مستقیم SA-101 و SA-102 است و موضوعات ۷، ۸ و ۹ نقشه جامع سرفصل‌ها (درجات آزادی DOF، پایداری هندسی و درجه نامعینی استاتیکی/سینماتیکی) را به‌صورت عمیق و تعاملی تکمیل می‌کند.',
  standardDisclaimerEn:
    'Continues directly from SA-101 & SA-102, covering Topics 7–9 (DOFs, geometric stability, and static/kinematic indeterminacy) with interactive verification.',
  interactiveSandboxType: 'support_dof_load',
  beforeYouStartPrereqs: [
    {
      id: 'pre_sa201_supports',
      conceptFa: 'تعداد واکنش‌ها ($r$) برای تکیه‌گاه‌های غلتکی، مفصلی و گیردار',
      conceptEn: 'Support Reaction Counts ($r$) for Roller, Pin, and Fixed',
      quickCheckFa: 'آیا می‌توانید بلافاصله بگویید تکیه‌گاه مفصلی، غلتکی و گیردار به ترتیب چند واکنش و چند معادله شرطی مفصل داخلی دارند؟',
      quickCheckEn: 'Can you immediately recall reaction counts for pin, roller, fixed, and internal hinge condition equations?',
      remedialTitleFa: 'مرور سریع جبرانی: جدول واکنش‌های دوبعدی',
      remedialTitleEn: 'Quick Refresher: 2D Support Reaction Table',
      remedialBodyFa:
        'غلتکی: $r=1$ (فقط عمود بر سطح)؛ مفصلی: $r=2$ ($R_x, R_y$)؛ گیردار: $r=3$ ($R_x, R_y, M$). هر مفصل داخلی که $n$ عضو را به هم وصل کند $c = n - 1$ معادله شرطی ($\\sum M_{\\text{hinge}} = 0$) به سیستم می‌دهد.',
      remedialBodyEn:
        'Roller: $r=1$; Pin: $r=2$; Fixed: $r=3$. An internal hinge connecting $n$ members supplies $c = n - 1$ condition equations.',
      remedialLatex: 'r_{\\text{roller}}=1,\\quad r_{\\text{pin}}=2,\\quad r_{\\text{fixed}}=3,\\quad c_{\\text{hinge}}=n-1',
    },
  ],
  formulaDetails: [
    {
      formulaIndex: 0,
      derivationFa:
        'در خرپای صفحه‌ای هر عضو تنها ۱ نیروی محوری مجهول دارد ($m$ مجهول) و تکیه‌گاه‌ها $r$ مجهول می‌سازند؛ از سوی دیگر در هر گره مفصلی ۲ معادله تعادل ($\\sum F_x=0, \\sum F_y=0$) داریم که برای $j$ گره برابر $2j$ معادله است.',
      derivationEn:
        'Each truss bar carries 1 axial force unknown ($m$) plus $r$ support unknowns, balanced against $2j$ planar joint equilibrium equations.',
      assumptionsFa: ['بارها فقط به گره‌ها وارد می‌شوند', 'اعضا مستقیم و مفاصل بدون اصطکاک‌اند'],
      assumptionsEn: ['Loads act exclusively at joints', 'Frictionless pins and straight members'],
      limitationsFa: ['برقراری $D_s \\ge 0$ پایداری هندسی را تضمین نمی‌کند (مثل مستطیل بدون عضو قطری)'],
      limitationsEn: ['Algebraic $D_s \\ge 0$ never guarantees geometric stability (e.g., unbraced rectangular bay)'],
      standardBasis: 'Planar Truss Equilibrium Counting',
    },
    {
      formulaIndex: 1,
      derivationFa:
        'هر عضو قابی سه‌نیروی داخلی مستقل در انتها دارد ($N, V, M \\Rightarrow 3m$) و با $r$ واکنش جمعاً $3m+r$ مجهول می‌سازد. هر گره صلب ۳ معادله تعادل دارد ($3j$) و هر مفصل داخلی $c = n-1$ معادله لنگر صفر اضافه می‌کند.',
      derivationEn:
        'Each frame member has 3 independent end forces ($3m$) plus $r$ reactions vs. $3j$ rigid-joint equilibrium equations plus $c$ internal release equations.',
      assumptionsFa: ['قاب صفحه‌ای (درون صفحه $XY$)', 'مفاصل داخلی فقط لنگر خمشی را آزاد می‌کنند'],
      assumptionsEn: ['Planar 2D frame', 'Internal hinges release bending moment only'],
      limitationsFa: ['در صورت ناپایداری هندسی محلی (مانند یک طبقه تمام‌مفصلی)، فرمول $D_s$ ممکن است صفر یا مثبت شود در حالی که قاب فرومی‌ریزد'],
      limitationsEn: ['Local mechanism bays can yield positive $D_s$ while globally or locally unstable'],
      standardBasis: 'Planar Frame Indeterminacy',
    },
  ],
  physicalInterpretationFa:
    'نامعینی استاتیکی ($D_s$) به معنای وجود «مسیرهای بار جایگزین (Redundancy)» است؛ اگر یک عضو یا تکیه‌گاه اضافه از کار بیفتد، سازه با $D_s > 0$ می‌تواند بار را بازتوزیع کند، اما ساخت آن نیازمند دقت در برابر نشست و دماست. در مقابل، نامعینی سینماتیکی ($D_k$) تعداد حرکت‌های مستقل گره‌هاست که تعیین می‌کند ماتریس سختی چند سطر و ستون دارد!',
  physicalInterpretationEn:
    'Physically, $D_s$ counts load-path redundancy (allowing moment redistribution but inducing thermal/settlement stresses), whereas $D_k$ counts independent joint motions—defining the exact size of the Global Stiffness Matrix $[K]$!',
  methodComparisonFa:
    'وقتی $D_s < D_k$ است (مثلاً تیر دو دهانه با یک تکیه‌گاه میانی اضافی: $D_s=1, D_k=2$)، روش نیرو سریع‌تر است؛ اما در قاب‌های چندطبقه که $D_s$ بسیار بزرگ و $D_k$ با فرض صلبیت محوری کوچک است، روش تغییرمکان (شیب–افت یا ماتریس سختی) بسیار کارآمدتر است.',
  methodComparisonEn:
    'When $D_s < D_k$, the Force Method uses fewer unknowns; for multi-story frames where $D_s \\gg D_k$, Displacement/Stiffness methods dominate.',
  tieredExamples: [
    {
      level: 'basic',
      levelFa: 'مثال ۱ (مقدماتی): تشخیص ناپایداری هندسی با وجود r = 3',
      levelEn: 'Example 1 (Basic): Geometric Instability Despite r = 3',
      standardBasisFa: 'کنترل پایداری هندسی تکیه‌گاه‌ها',
      standardBasisEn: 'Support Line-of-Action Stability',
      titleFa: 'تیر دارای سه تکیه‌گاه غلتکی افقی',
      titleEn: 'Beam Supported on Three Parallel Vertical Rollers',
      givenFa: 'یک تیر صلب افقی روی ۳ غلتک در نقاط A، B و C قرار گرفته است ($r = 3$). آیا این تیر معین و پایدار است؟',
      givenEn: 'A horizontal beam rests on 3 rollers at A, B, and C ($r = 3$). Is it determinate and stable?',
      assumptionsFa: ['غلتک‌های بدون اصطکاک روی سطح افقی'],
      assumptionsEn: ['Frictionless rollers on horizontal plane'],
      steps: [
        {
          fa: 'گام ۱: شمارش جبری $r = 3$ در برابر ۳ معادله تعادل $\\Rightarrow D_s = 3 - 3 = 0$',
          en: 'Step 1: Naive count $r = 3$ gives $r - 3 = 0$',
          latex: 'r = 3,\\quad c = 0 \\implies r - 3 = 0\\;(\\text{algebraically only})',
        },
        {
          fa: 'گام ۲: بررسی خطوط اثر واکنش‌ها (موازی یا هم‌رس)',
          en: 'Step 2: Inspect support reaction lines of action',
          latex: '\\sum F_x = 0 \\implies 0 = F_{\\text{horiz}} \\neq 0\\;(\\text{Parallel reactions: Unstable!})',
        },
      ],
      answerFa: 'پاسخ نهایی: با وجود $r=3$، تیر **ناپایدار هندسی** است زیرا تمام واکنش‌ها عمودی و موازی هستند و کوچک‌ترین نیروی افقی سازه را می‌لغزاند.',
      answerEn: 'Answer: Geometrically **unstable**—all 3 reactions are parallel, giving zero horizontal resistance.',
    },
    {
      level: 'intermediate',
      levelFa: 'مثال ۲ (متوسط): خرپای چندعضوی و محاسبه $D_s$',
      levelEn: 'Example 2 (Intermediate): Planar Truss Indeterminacy',
      standardBasisFa: 'مثال استاندارد خرپای صفحه‌ای',
      standardBasisEn: 'Planar Truss Classification',
      titleFa: 'خرپای دودهانه با مهاربند ضربدری (X-Bracing)',
      titleEn: 'Two-Bay X-Braced Planar Truss',
      givenFa: 'یک خرپای دوبعدی شامل $j = 6$ گره، $m = 11$ عضو و تکیه‌گاه مفصل + غلتک ($r = 3$ غیرموازی و غیرهم‌رس) مفروض است. درجه نامعینی خارجی و داخلی را بیابید.',
      givenEn: 'A planar truss has $j = 6$ joints, $m = 11$ bars, and pin + roller supports ($r = 3$). Classify external and internal indeterminacy.',
      assumptionsFa: ['همه گره‌ها مفصل ایده‌آل هستند', 'تکیه‌گاه‌ها غیرموازی و غیرهم‌رس‌اند'],
      assumptionsEn: ['Ideal pinned joints', 'Non-parallel non-concurrent reactions'],
      steps: [
        {
          fa: 'گام ۱: نامعینی خارجی (واکنش‌ها نسبت به ۳ معادله تعادل کلی)',
          en: 'Step 1: External indeterminacy check',
          latex: 'D_{s,\\text{ext}} = r - 3 = 3 - 3 = 0\\;(\\text{externally determinate})',
        },
        {
          fa: 'گام ۲: نامعینی کل و داخلی خرپا',
          en: 'Step 2: Total & internal truss indeterminacy',
          latex: 'D_s = (m + r) - 2j = (11 + 3) - 2(6) = 14 - 12 = 2\\;(\\text{internally indeterminate of degree 2})',
        },
      ],
      answerFa: 'پاسخ: خرپا از بیرون معین ($r=3$) ولی از درون از درجه ۲ نامعین ($D_s = 2$) و پایدار است (۲ عضو قطری اضافی در هر دهانه X-شکل).',
      answerEn: 'Answer: Externally determinate ($r=3$), internally indeterminate to 2nd degree ($D_s = 2$) and stable.',
    },
    {
      level: 'advanced',
      levelFa: 'مثال ۳ (پیشرفته): قاب دارای مفصل داخلی چندشاخه ($n > 2$) و محاسبه $D_s$ و $D_k$',
      levelEn: 'Example 3 (Advanced): Multi-Branch Hinge Frame ($D_s$ and $D_k$)',
      standardBasisFa: 'قاب با معادله شرطی $c = n - 1$',
      standardBasisEn: 'Frame with $c = n - 1$ Internal Hinge Rule',
      titleFa: 'قاب دودهانه یک‌طبقه با مفصل چندعضوی در گره میانی',
      titleEn: 'Two-Bay Portal Frame with Multi-Member Internal Hinge',
      givenFa: 'یک قاب یک‌طبقه دودهانه شامل ۳ ستون و ۲ تیر ($m = 5$)، ۳ پایه گیردار ($r = 9$) و ۳ گره بالایی (جمعاً $j = 6$ گره) مفروض است. در گره بالای ستون میانی، یک مفصل داخلی هر ۳ عضو (تیر چپ، تیر راست و ستون وسط) را به هم وصل کرده است. $D_s$ و $D_k$ (با و بدون تغییرطول محوری) را بیابید.',
      givenEn: 'A two-bay single-story frame has 3 columns and 2 beams ($m = 5$), 3 fixed bases ($r = 9$), and 3 roof joints ($j = 6$ total). At the middle roof joint, an internal hinge connects all 3 members (left beam, right beam, center column). Find $D_s$ and $D_k$.',
      assumptionsFa: ['تغییرشکل کوچک', 'مفصل میانی لنگر انتهای هر ۳ عضو را آزاد می‌کند ($c = 3 - 1 = 2$)'],
      assumptionsEn: ['Small deformations', 'Middle 3-member hinge provides $c = 3 - 1 = 2$ condition equations'],
      steps: [
        {
          fa: 'گام ۱: شمارش معادلات شرطی مفصل سه-عضوی ($c = n - 1 = 3 - 1 = 2$)',
          en: 'Step 1: Count hinge condition equations ($c = n - 1 = 2$)',
          latex: 'D_s = (3m + r) - (3j + c) = (3\\times 5 + 9) - (3\\times 6 + 2) = 24 - 20 = 4',
        },
        {
          fa: 'گام ۲: درجات آزادی سینماتیکی $D_k$ (گره‌های پایه گیردار $0$؛ گره چپ و راست هرکدام ۳؛ گره میانی مفصلی ۲ انتقال + ۳ دوران مستقل اعضا)',
          en: 'Step 2: Kinematic DOFs $D_k$ (2 edge roof joints × 3 + middle hinge 2 translations + 3 independent rotations)',
          latex: 'D_k^{\\text{general}} = 3 + 3 + (2 + 3) = 11,\\qquad D_k^{\\text{inextensible}} = 1\\;(\\text{sway}) + 2\\;(\\text{edge }\\theta) + 3\\;(\\text{hinge }\\theta) = 6',
        },
      ],
      answerFa: 'پاسخ نهایی: قاب پایدار است با $D_s = 4$ (به‌جای ۶ در قاب بدون مفصل) و دارای ۱۱ درجه آزادی کلی (یا ۶ درجه آزادی با فرض صلبیت محوری).',
      answerEn: 'Answer: Stable frame with $D_s = 4$ and $D_k = 11$ general ($D_k = 6$ inextensible).',
    },
  ],
  caseStudies: [
    {
      id: 'cs_sa201_gerber',
      titleFa: 'پل‌های تیر گربر (تیرهای پیوسته دارای مفصل داخلی معین)',
      titleEn: 'Gerber Bridges: Designing Multi-Span Determinate Beams via Internal Hinges',
      contextFa: 'مفهوم مهندسی پل‌سازی کلاسیک',
      contextEn: 'Classical Bridge Engineering Architecture',
      isHypothetical: false,
      standardBasis: 'مفهوم تیر گربر در تحلیل سازه معین',
      problemFa:
        'در ساخت پل‌های چنددهانه روی بسترهای سست که احتمال نشست غیریکنواخت پایه‌ها بالاست، یک تیر پیوسته نامعین در اثر نشست تکیه‌گاه لنگرهای ترک‌خوردگی شدیدی پیدا می‌کند.',
      problemEn:
        'On compressible soils where differential pier settlement is likely, continuous indeterminate spans suffer severe locked-in bending moments.',
      solutionSummaryFa:
        'مهندسان با قراردادن دقیق مفاصل داخلی ($c = D_s$)، تیر نامعین چنددهانه را به سازه معین (تیر گربر) تبدیل می‌کنند تا نشست تکیه‌گاه هیچ تنش اضافی ایجاد نکند، ضمن آنکه بار لنگر دهانه همچنان متعادل بماند.',
      solutionSummaryEn:
        'Strategically placing $c = D_s$ internal hinges makes the multi-span bridge statically determinate (Gerber beam), eliminating settlement-induced stresses while keeping balanced span moments.',
      lessonsLearnedFa: [
        'قراردادن مفصل داخلی بدون بررسی بخش معلق می‌تواند مکانیسم ایجاد کند؛ باید همیشه یک بخش اصلی پایدار تکیه‌گاه بخش معلق باشد.',
      ],
      lessonsLearnedEn: [
        'Hinge placement must guarantee a stable anchor span supporting each suspended segment.',
      ],
    },
  ],
  interactiveWalkthroughs: [
    {
      id: 'iw_sa201_det',
      level: 'intermediate',
      titleFa: 'تمرین تعاملی تعیین $D_s, D_k$ و پایداری یک قاب با مفصل داخلی',
      titleEn: 'Guided Practice: Calculating $D_s, D_k$ & Stability of a Hinged Frame',
      contextFa:
        'یک قاب صفحه‌ای تک‌دهانه با $m = 3$ عضو، $j = 4$ گره، یک تکیه‌گاه گیردار در چپ ($A$) و یک تکیه‌گاه مفصلی در راست ($D$) و یک مفصل داخلی بین تیر و ستون راست (اتصال $2$ عضو) مفروض است.',
      contextEn:
        'A single-bay portal frame has $m = 3$ members, $j = 4$ joints, a fixed base at $A$, a pin base at $D$, and an internal hinge connecting 2 members at top-right joint $C$.',
      steps: [
        {
          id: 'iw_sa201_s1',
          promptFa: 'گام ۱: مجموع واکنش‌های تکیه‌گاهی $r$ و تعداد معادلات شرطی $c$ به ترتیب چند هستند؟ (مقدار $r + c$ را وارد کنید)',
          promptEn: 'Step 1: Find total support reactions $r$ and hinge condition equations $c$. Enter the sum $r + c$.',
          inputType: 'number',
          unit: '',
          expectedNumber: 6,
          tolerance: 0.05,
          hintFa: 'گیردار $3$ واکنش و مفصلی $2$ واکنش دارد؛ مفصل ۲-عضوی $c = 2 - 1 = 1$ معادله می‌سازد.',
          hintEn: 'Fixed gives $3$, pin gives $2$; a 2-member hinge adds $c = 2 - 1 = 1$.',
          simplerExampleFa: 'برای یک تیر با تکیه‌گاه گیردار و مفصل: $r = 3 + 2 = 5$.',
          simplerExampleEn: 'Fixed + pin alone supplies $r = 3 + 2 = 5$ reactions.',
          deeperNoteFa: 'مفصل ۲-عضوی همیشه فقط یک معادله $M=0$ می‌سازد؛ اگر ۳ عضو به هم می‌رسیدند $c=2$ می‌شد.',
          deeperNoteEn: 'An $n$-member hinge always adds $n-1$ condition equations.',
          remedialNoteFa: 'چک‌لیست: گیردار = ۳، مفصل تکیه‌گاهی = ۲، غلتک = ۱، مفصل داخلی دو عضوی = $c=1$.',
          remedialNoteEn: 'Fixed=3, Pin=2, Roller=1, 2-member hinge: $c=1$.',
          misconceptions: [
            {
              matchValue: 5,
              feedbackFa: 'فقط $r = 5$ را وارد کرده‌اید و معادله شرطی $c = 1$ مفصل داخلی را جمع نکرده‌اید.',
              feedbackEn: 'You entered $r = 5$ without adding $c = 1$ from the internal hinge.',
            },
            {
              matchValue: 7,
              feedbackFa: 'شاید تعداد واکنش پایه مفصلی را $3$ گرفته‌اید (درست آن $2$ است) یا $c$ را $2$ حساب کرده‌اید.',
              feedbackEn: 'Check pin support reactions ($r=2$, not $3$) and hinge conditions ($c=1$).',
            },
          ],
          solutionFa: '$r = 3 + 2 = 5$ و $c = 2 - 1 = 1 \\implies r + c = 6$.',
          solutionEn: '$r = 3 + 2 = 5, c = 1 \\implies r + c = 6$.',
          solutionLatex: 'r = 3 + 2 = 5,\\qquad c = 2 - 1 = 1',
        },
        {
          id: 'iw_sa201_s2',
          promptFa: 'گام ۲: درجه نامعینی استاتیکی قاب $D_s = (3m + r) - (3j + c)$ را محاسبه کنید.',
          promptEn: 'Step 2: Compute static degree of indeterminacy $D_s = (3m + r) - (3j + c)$.',
          inputType: 'number',
          unit: '',
          expectedNumber: 1,
          tolerance: 0.05,
          hintFa: 'اعداد $m=3, r=5, j=4, c=1$ را در فرمول جایگذاری کنید.',
          hintEn: 'Substitute $m=3, r=5, j=4, c=1$.',
          simplerExampleFa: 'مجهولات $3(3)+5 = 14$ منهای معادلات $3(4)+1 = 13$.',
          simplerExampleEn: 'Total unknowns $3(3)+5 = 14$ minus $3(4)+1 = 13$ equations.',
          deeperNoteFa: 'به‌خاطر وجود مفصل داخلی، نامعینی قاب از ۲ به ۱ کاهش یافته و از نظر فیزیکی ستون راست با بارگذاری تیر مثل عضو دوگرهی رفتار نمی‌کند اگر بار مستقیم داشته باشد.',
          deeperNoteEn: 'Releasing moment at $C$ lowers $D_s$ from 2 to 1.',
          remedialNoteFa: 'فرمول قاب: $D_s = (3m + r) - (3j + c)$.',
          remedialNoteEn: 'Frame formula: $D_s = (3m + r) - (3j + c)$.',
          misconceptions: [
            {
              matchValue: 2,
              feedbackFa: 'مقدار $c = 1$ مفصل داخلی را در مخرج معادلات تعادل ($3j + c$) جمع نکرده‌اید!',
              feedbackEn: 'You forgot to subtract the internal hinge condition equation $c = 1$!',
            },
            {
              matchValue: 0,
              feedbackFa: 'بررسی کنید آیا $3m + r$ را درست حساب کرده‌اید ($3\\times 3 + 5 = 14$).',
              feedbackEn: 'Re-check $3m + r = 3(3) + 5 = 14$ vs. $3j + c = 13$.',
            },
          ],
          solutionFa: '$D_s = (3\\times 3 + 5) - (3\\times 4 + 1) = 14 - 13 = 1$ (نامعین از درجه ۱ و پایدار).',
          solutionEn: '$D_s = 14 - 13 = 1$ (statically indeterminate to 1st degree and stable).',
          solutionLatex: 'D_s = (9 + 5) - (12 + 1) = 1',
        },
      ],
    },
  ],
  tieredExercises: [
    {
      id: 'tex_sa201_q1',
      category: 'quiz',
      categoryFa: 'آزمون مفهومی',
      categoryEn: 'Concept Quiz',
      questionFa: 'کدام وضعیت برای یک جسم صلب در صفحه دو‌بعدی حتی با داشتن ۳ واکنش ($r = 3$) به معنی «ناپایداری هندسی» است؟',
      questionEn: 'Which condition causes geometric instability for a 2D rigid body even when $r = 3$?',
      optionsFa: [
        'هر سه خط اثر واکنش‌های تکیه‌گاهی در یک نقطه مشترک هم‌رس شوند یا کاملاً موازی باشند',
        'یکی از تکیه‌گاه‌ها مفصلی و دیگری غلتکی عمود بر تیر باشد',
        'تیر دارای لنگر خمشی مثبت باشد',
      ],
      optionsEn: [
        'All three support reaction lines of action are concurrent at one point or strictly parallel',
        'One support is a pin and the other is a roller perpendicular to the beam',
        'The beam carries positive bending moment',
      ],
      correctIndex: 0,
      solutionFa: 'اگر تمام خطوط اثر از یک نقطه $O$ بگذرند، معادله $\\sum M_O = 0$ هیچ واکنشی را شامل نمی‌شود و جسم می‌تواند حول $O$ چرخش لحظه‌ای بکند؛ موازی بودن نیز تعادل عمود بر آن‌ها را ناممکن می‌سازد.',
      solutionEn: 'Concurrent lines allow instantaneous rotation about the intersection point ($\\sum M_O$ has zero reaction arm); parallel lines fail perpendicular force equilibrium.',
    },
  ],
  glossaryAdditions: [
    { termFa: 'درجه نامعینی استاتیکی', termEn: 'Static Indeterminacy', symbol: 'Ds', noteFa: 'تعداد نیروهای مجهول مازاد بر معادلات تعادل و شرطی.', noteEn: 'Excess unknown forces beyond independent statics + condition equations.' },
    { termFa: 'درجه نامعینی سینماتیکی', termEn: 'Kinematic Indeterminacy', symbol: 'Dk / DOF', noteFa: 'تعداد مولفه‌های جابه‌جایی و دوران مستقل گره‌ها.', noteEn: 'Independent unknown joint translations and rotations.' },
    { termFa: 'ناپایداری هندسی (هم‌رس/موازی)', termEn: 'Geometric Instability', symbol: 'Mechanism', noteFa: 'آرایش تکیه‌گاهی یا عضوی که با وجود $r \\ge 3$ امکان حرکت صلب لحظه‌ای می‌دهد.', noteEn: 'Concurrent or parallel constraints admitting instantaneous motion despite $r \\ge 3$.' },
  ],
  bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_ghali_unified'],
  qualityRubric: {
    depth25: 23,
    fromZero20: 18,
    examples15: 14,
    practical15: 14,
    refs10: 9,
    practice10: 9,
    ux5: 4,
  },
};
