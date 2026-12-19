import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC01_STATICS_LESSONS_PART2 } from './fac01_statics_lessons_part2';

export const FAC01_STATICS_LESSONS: Record<string, StandardUniversityLesson> = {
  f1_statics_basics: {
    subtopicId: 'f1_statics_basics',
    facultyId: 'fac01',
    code: 'ST-101',
    titleFa: 'مبانی استاتیک، قوانین نیوتن و مدل جسم صلب',
    titleEn: 'Statics Fundamentals, Newton’s Laws & Rigid-Body Idealization',
    prerequisitesFa: ['فیزیک مکانیک دبیرستان', 'مثلثات پایه و هندسه اقلیدسی'],
    prerequisitesEn: ['High-school mechanics', 'Basic trigonometry and Euclidean geometry'],
    learningObjectivesFa: [
      'تمایز میان مکانیک اجسام صلب، تغییرشکل‌پذیر و سیالات در مهندسی عمران',
      'کاربرد قوانین اول و سوم نیوتن و اصل انتقال‌پذیری نیرو',
      'تبدیل دقیق جرم به وزن در سیستم واحدهای بین‌المللی (SI) و بررسی همگنی ابعادی',
    ],
    learningObjectivesEn: [
      'Distinguish rigid-body mechanics, deformable-body mechanics, and fluid mechanics',
      'Apply Newton’s First and Third Laws and the Principle of Transmissibility',
      'Convert mass to weight accurately in SI units and verify dimensional homogeneity',
    ],
    introductionFa:
      'استاتیک شاخه‌ای از مکانیک مهندسی است که شرایط تعادل اجسام ساکن یا در حال حرکت با سرعت ثابت را تحت اثر نیروها بررسی می‌کند. پیش از آنکه یک مهندس عمران تنش، کرنش یا آرماتور یک پل یا ساختمان را محاسبه کند، باید نیروهای خارجی و واکنش‌های تکیه‌گاهی را با اصول استاتیک به‌درستی تعیین نماید.',
    introductionEn:
      'Statics analyzes bodies at rest or moving with constant velocity under balanced forces. Before a civil engineer evaluates stresses, strains, or member reinforcement in bridges and buildings, external loads and support reactions must first be determined using statics.',
    conceptualExplanationFa: [
      'در استاتیک فرض می‌شود فاصله بین دو نقطه دلخواه از یک سازه تحت بار تغییر محسوسی نمی‌کند (مدل جسم صلب). این فرض تا زمانی که تغییرشکل‌ها کوچک و سازه معین استاتیکی باشد، برای یافتن واکنش‌های تکیه‌گاهی کفایت می‌کند.',
      'طبق اصل انتقال‌پذیری (Transmissibility)، اثر خارجی یک نیرو بر جسم صلب تغییر نمی‌کند اگر نقطه اثر آن را در امتداد خط اثر خودش جابه‌جا کنیم. با این حال، در مقاومت مصالح (تحلیل تنش داخلی)، جابه‌جایی نقطه اثر نیرو توزیع تنش داخلی را تغییر می‌دهد.',
    ],
    conceptualExplanationEn: [
      'Statics idealizes structural components as rigid bodies—assuming negligible deformation under load. For statically determinate systems with small deflections, this yields exact external support reactions.',
      'By the Principle of Transmissibility, the external motion/equilibrium effect of a force on a rigid body is unchanged if the force slides along its line of action (whereas internal stresses in deformable mechanics depend on the exact application point).',
    ],
    definitions: [
      {
        termFa: 'جسم صلب (Rigid Body)',
        termEn: 'Rigid Body',
        defFa: 'مدل ایده‌آلی که در آن فاصله میان هر دو ذره تحت بارگذاری ثابت فرض می‌شود.',
        defEn: 'An idealized body in which the distance between any two points remains constant under load.',
      },
      {
        termFa: 'اصل عکس‌العمل (قانون سوم نیوتن)',
        termEn: "Newton's Third Law",
        defFa: 'نیروهای کنش و واکنش میان دو جسم متمایز، هم‌اندازه، هم‌امتداد و خلاف جهت یکدیگرند.',
        defEn: 'Mutual forces of action and reaction between two contacting bodies are equal, collinear, and opposite.',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون گرانش و وزن در سطح زمین',
        nameEn: 'Gravitational Weight in SI',
        latex: 'W = m\\cdot g \\quad (g \\approx 9.81\\;\\text{m/s}^2)',
        symbolsFa: 'W: وزن بر حسب نیوتن (N)، m: جرم بر حسب کیلوگرم (kg)، g: شتاب ثقل استاندارد.',
        symbolsEn: 'W: weight (N), m: mass (kg), g: standard gravitational acceleration.',
      },
      {
        nameFa: 'شرط تعادل قانون اول نیوتن',
        nameEn: 'First Law Equilibrium Condition',
        latex: '\\sum \\mathbf{F} = \\mathbf{0}',
        symbolsFa: '∑F: برآیند برداری تمام نیروهای خارجی وارد بر ذره یا جسم صلب.',
        symbolsEn: '∑F: vector sum of all external forces acting on the particle/body.',
      },
    ],
    units: [
      { quantityFa: 'نیرو و وزن', quantityEn: 'Force & Weight', siUnit: 'N, kN', noteFa: '1 kN = 1000 N = 10³ kg·m/s²', noteEn: '1 kN = 1000 N' },
      { quantityFa: 'جرم', quantityEn: 'Mass', siUnit: 'kg, t', noteFa: '1 tonne = 1000 kg', noteEn: '1 metric ton = 1000 kg' },
      { quantityFa: 'طول', quantityEn: 'Length', siUnit: 'm, mm', noteFa: '1 m = 1000 mm', noteEn: '1 m = 1000 mm' },
    ],
    workedExample: {
      titleFa: 'وزن یک تیر پیش‌ساخته بتنی و کشش کابل‌های بالابر',
      titleEn: 'Weight of a Precast Concrete Beam & Equal Hoist Slings',
      givenFa: 'یک تیر بتنی با جرم m = 450 kg به‌صورت افقی و متقارن توسط دو کابل قائم آویزان است (g = 9.81 m/s²).',
      givenEn: 'A precast beam of mass m = 450 kg is hoisted symmetrically by two vertical slings (g = 9.81 m/s²).',
      steps: [
        {
          fa: 'گام ۱: تبدیل جرم به نیروی وزن بر حسب کیلونیوتن',
          en: 'Step 1: Convert mass to gravitational weight in kN',
          latex: 'W = m g = 450 \\times 9.81 = 4414.5\\;\\text{N} = 4.415\\;\\text{kN}',
        },
        {
          fa: 'گام ۲: اعمال تعادل قائم برای دو کابل متقارن',
          en: 'Step 2: Apply vertical equilibrium for symmetric cables',
          latex: '\\sum F_y = 2T - W = 0 \\implies T = \\frac{4.415}{2} = 2.207\\;\\text{kN}',
        },
      ],
      answerFa: 'وزن تیر W = 4.415 kN و نیروی کششی هر کابل T = 2.21 kN است.',
      answerEn: 'Beam weight W = 4.415 kN; tension in each sling T = 2.21 kN.',
    },
    diagramType: 'statics_fbd_intro',
    diagramCaptionFa: 'شکل ۱: جداسازی تیر (نمودار جسم آزاد) و تبدیل مدل واقعی به بردار وزن W و نیروهای کششی کابل‌ها',
    diagramCaptionEn: 'Fig. 1: Free-Body idealization replacing real crane slings with tension vectors T and weight W.',
    commonMistakesFa: [
      'جمع کردن جرم (kg) با نیرو (N یا kN) بدون ضرب در g = 9.81 m/s².',
      'اشتباه گرفتن نیروی عکس‌العمل قانون سوم نیوتن (روی دو جسم مختلف) با دو نیروی متعادل روی یک جسم.',
    ],
    commonMistakesEn: [
      'Mixing mass (kg) directly with force (N/kN) without multiplying by g = 9.81 m/s².',
      'Confusing action-reaction pairs (acting on two separate bodies) with balanced forces on a single body.',
    ],
    practicalNotesFa: [
      'در طراحی مهندسی همواره عدد خروجی را به ۳ تا ۴ رقم بامعنا گزارش و کنترل ابعادی فرمول را انجام دهید.',
      'این محاسبات آموزشی برای تعادل استاتیکی هستند و ضرایب دینامیکی بالابر یا آیین‌نامه‌ها باید جداگانه اعمال شوند.',
    ],
    practicalNotesEn: [
      'Report engineering outputs to 3–4 significant figures and verify dimensional consistency.',
      'Dynamic impact factors for hoisting must be applied per applicable crane/structural standards.',
    ],
    exercises: [
      {
        id: 'st101_ex1',
        questionFa: 'یک صفحه فولادی به جرم ۲۴۵ کیلوگرم توسط ۳ کابل قائم با فاصله‌های متقارن از مرکز ثقل نگه داشته شده است. نیروی هر کابل را بر حسب کیلونیوتن بیابید (g = 9.81 m/s²).',
        questionEn: 'A 245 kg steel plate is supported symmetrically by 3 vertical cables. Find the tension in each cable in kN.',
        solutionFa: 'وزن صفحه W = 245 × 9.81 = 2403.45 N ≈ 2.403 kN. از تعادل قائم 3T = W نتیجه می‌شود T = 0.801 kN.',
        solutionEn: 'W = 245 × 9.81 = 2.403 kN; symmetry gives 3T = W ⇒ T = 0.801 kN per cable.',
        solutionLatex: 'T = \\frac{245\\times 9.81}{3\\times 1000} = 0.801\\;\\text{kN}',
      },
    ],
    summaryFa: 'استاتیک پایه تمام تحلیل‌های سازه و مقاومت مصالح است: تعریف صحیح جسم صلب، قانون سوم نیوتن و تبدیل دقیق واحدهای SI گام نخست هر تحلیل مهندسی محسوب می‌شود.',
    summaryEn: 'Statics underpins all structural and mechanics calculations through rigid-body modeling, Newton’s laws, and consistent SI unit conversion.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 1: General Principles)',
      'F. P. Beer, E. R. Johnston, Vector Mechanics for Engineers: Statics (Ch. 1)',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'resultant',
  },

  f1_vectors: {
    subtopicId: 'f1_vectors',
    facultyId: 'fac01',
    code: 'ST-102',
    titleFa: 'بردارها، جمع متوازی‌الاضلاع و تجزیه نیروها',
    titleEn: 'Force Vectors, Parallelogram Law & Rectangular Resolution',
    prerequisitesFa: ['مبانی استاتیک (ST-101)', 'توابع مثلثاتی سینوس و کسینوس'],
    prerequisitesEn: ['Statics Fundamentals (ST-101)', 'Trigonometric functions'],
    learningObjectivesFa: [
      'تجزیه بردار نیرو در راستای محورهای متعامد دکارتی (x, y, z) و کسینوس‌های هادی',
      'یافتن برآیند چند نیروی هم‌رس با روش جمع مؤلفه‌ای',
      'تشخیص نیروی متعادل‌کننده (Equilibrant) برابر و هم‌خط با جهت مخالف برآیند',
    ],
    learningObjectivesEn: [
      'Resolve forces into orthogonal Cartesian components and direction cosines',
      'Compute the resultant of multiple concurrent forces by component summation',
      'Identify the equilibrant force equal in magnitude and opposite to the resultant',
    ],
    introductionFa:
      'نیرو یک کمیت برداری است که علاوه بر اندازه، دارای راستا، جهت و خط اثر است. تحلیل خرپاها، اتصالات بادبند، کابل‌ها و بارهای باد یا زلزله نیازمند تجزیه و ترکیب دقیق بردارهای نیرو در صفحه و فضاست.',
    introductionEn:
      'Force is a vector quantity defined by magnitude, direction, and line of action. Truss joints, bracing gusset plates, cables, and inclined loads rely directly on accurate vector addition and resolution.',
    conceptualExplanationFa: [
      'اگرچه جمع دو بردار با قانون متوازی‌الاضلاع یا مثلث برداری به‌صورت هندسی انجام می‌شود، برای سه یا چند نیرو دقیق‌ترین و مهندسی‌ترین روش، تصویر کردن تمام بردارها روی دستگاه مختصات متعامد x-y و جمع جبری مؤلفه‌هاست.',
      'اندازه برآیند از قضیه فیثاغورث و زاویه آن از تابع چهارربعی atan2(Ry, Rx) محاسبه می‌شود تا علامت ربع مثلثاتی گم نشود.',
    ],
    conceptualExplanationEn: [
      'While two forces can be added geometrically using the parallelogram law, resolving three or more concurrent forces into rectangular x–y components and summing algebraically avoids geometric drawing errors.',
      'Resultant magnitude follows the Pythagorean theorem and the exact quadrant angle is obtained via atan2(Ry, Rx).',
    ],
    definitions: [
      {
        termFa: 'بردار یکه (Unit Vector)',
        termEn: 'Unit Vector',
        defFa: 'برداری بی‌بعد با طول ۱ که صرفاً جهت یک نیرو یا خط عمل را مشخص می‌کند (u = r / |r|).',
        defEn: 'A dimensionless vector of magnitude 1 specifying direction along a line (u = r / |r|).',
      },
      {
        termFa: 'متعادل‌کننده (Equilibrant)',
        termEn: 'Equilibrant Force',
        defFa: 'نیرویی هم‌اندازه با برآیند R در جهت ۱۸۰ درجه مخالف که سیستم را به تعادل می‌رساند.',
        defEn: 'A single force equal in magnitude and 180° opposite to the resultant R that puts the particle in equilibrium.',
      },
    ],
    formulas: [
      {
        nameFa: 'تجزیه دکارتی و جمع برآیند در صفحه',
        nameEn: 'Planar Rectangular Resolution & Resultant',
        latex: 'R_x = \\sum F_i\\cos\\theta_i,\\quad R_y = \\sum F_i\\sin\\theta_i,\\quad R = \\sqrt{R_x^2 + R_y^2}',
        symbolsFa: 'θ_i: زاویه بردار F_i از محور مثبت +x (پادساعتگرد مثبت).',
        symbolsEn: 'θ_i: angle measured CCW from positive +x axis.',
      },
      {
        nameFa: 'نمایش سه‌بعدی با کسینوس‌های هادی',
        nameEn: '3D Direction Cosines',
        latex: '\\cos^2\\alpha + \\cos^2\\beta + \\cos^2\\gamma = 1',
        symbolsFa: 'α, β, γ: زوایای بردار نیرو به ترتیب با محورهای +x, +y, +z.',
        symbolsEn: 'α, β, γ: coordinate direction angles with +x, +y, +z axes.',
      },
    ],
    units: [
      { quantityFa: 'مؤلفه و برآیند نیرو', quantityEn: 'Force Components', siUnit: 'N, kN', noteFa: 'هم‌واحد با نیروهای ورودی', noteEn: 'Same force unit as inputs' },
      { quantityFa: 'زاویه جهت', quantityEn: 'Direction Angle', siUnit: 'deg (°), rad', noteFa: '180° = π rad', noteEn: '180° = π rad' },
    ],
    workedExample: {
      titleFa: 'برآیند دو نیروی متعامد مایل به گره اتصال بادبند',
      titleEn: 'Resultant of Two Forces at a Gusset Plate',
      givenFa: 'دو عضو کششی با نیروهای F₁ = 60 N (θ₁ = 30°) و F₂ = 40 N (θ₂ = 120°) به یک گره وارد می‌شوند.',
      givenEn: 'Two tension forces F₁ = 60 N (θ₁ = 30°) and F₂ = 40 N (θ₂ = 120°) act at a gusset joint.',
      steps: [
        {
          fa: 'گام ۱: محاسبه مؤلفه‌های افقی و قائم هر نیرو',
          en: 'Step 1: Compute x and y rectangular components',
          latex: 'R_x = 60\\cos 30^\\circ + 40\\cos 120^\\circ = 51.962 - 20.000 = 31.962\\;\\text{N}',
        },
        {
          fa: 'گام ۲: جمع مؤلفه‌های عمودی',
          en: 'Step 2: Sum vertical components',
          latex: 'R_y = 60\\sin 30^\\circ + 40\\sin 120^\\circ = 30.000 + 34.641 = 64.641\\;\\text{N}',
        },
        {
          fa: 'گام ۳: اندازه برآیند و زاویه آن از +x',
          en: 'Step 3: Resultant magnitude and angle',
          latex: 'R = \\sqrt{31.962^2 + 64.641^2} = 72.11\\;\\text{N},\\quad \\theta_R = \\operatorname{atan2}(64.641, 31.962) = 63.69^\\circ',
        },
      ],
      answerFa: 'نیروی برآیند R = 72.11 N با زاویه θ_R = 63.69° (در ربع اول) است.',
      answerEn: 'Resultant R = 72.11 N at θ_R = 63.69° CCW from +x.',
    },
    diagramType: 'vector_parallelogram',
    diagramCaptionFa: 'شکل ۲: قانون متوازی‌الاضلاع و تجزیه دکارتی مؤلفه‌های Rx و Ry در صفحه',
    diagramCaptionEn: 'Fig. 2: Parallelogram addition and orthogonal Cartesian component projections Rx, Ry.',
    commonMistakesFa: [
      'تنظیم نبودن ماشین‌حساب روی مد Degree یا Radian هنگام حساب کردن sin/cos.',
      'فراموش کردن علامت منفی مؤلفه x یا y در ربع‌های دوم، سوم و چهارم.',
    ],
    commonMistakesEn: [
      'Degree vs. radian calculator mode errors.',
      'Forgetting negative signs of x/y components in quadrants II, III, and IV.',
    ],
    practicalNotesFa: [
      'برای چک سریع صحت زاویه، همیشه جهت برآیند را روی نمودار چهارربعی بر اساس علامت (Rx, Ry) کنترل کنید.',
    ],
    practicalNotesEn: [
      'Always double-check quadrant placement using the signs of (Rx, Ry) before accepting arctan outputs.',
    ],
    exercises: [
      {
        id: 'st102_ex1',
        questionFa: 'نیروی F = 100 kN با زاویه ۳۶.۸۷ درجه نسبت به افق به یک پیچ تکیه‌گاهی وارد می‌شود (cos ≈ 0.8, sin ≈ 0.6). مؤلفه‌های برشی (افقی) و کششی (قائم) آن را محاسبه کنید.',
        questionEn: 'A 100 kN force pulls a bolt at 36.87° above horizontal (cos ≈ 0.8, sin ≈ 0.6). Find its Fx and Fy components.',
        solutionFa: 'Fx = 100 × 0.8 = 80 kN و Fy = 100 × 0.6 = 60 kN (کنترل فیثاغورث: √(80² + 60²) = 100 kN).',
        solutionEn: 'Fx = 100 × 0.8 = 80 kN; Fy = 100 × 0.6 = 60 kN.',
        solutionLatex: 'F_x = 80\\;\\text{kN},\\quad F_y = 60\\;\\text{kN}',
      },
    ],
    summaryFa: 'تجزیه تمام بردارهای نیرو به مؤلفه‌های متعامد و جمع جبری آن‌ها ساده‌ترین و کم‌خطاترین راه برای یافتن برآیند و کنترل هم‌رس بودن نیروهاست.',
    summaryEn: 'Orthogonal resolution into Cartesian components provides an exact, scalable method for adding arbitrary concurrent force systems.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 2: Force Vectors)',
      'J. L. Meriam, L. G. Kraige, Engineering Mechanics: Statics (Ch. 2)',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'resultant',
  },

  f1_equilibrium: {
    subtopicId: 'f1_equilibrium',
    facultyId: 'fac01',
    code: 'ST-104',
    titleFa: 'تعادل ذرات، اجسام صلب و نمودار جسم آزاد (FBD)',
    titleEn: 'Particle & Rigid-Body Equilibrium and Free-Body Diagrams (FBD)',
    prerequisitesFa: ['بردارها و تجزیه نیروها (ST-102)', 'گشتاور نیرو و زوج نیرو (ST-103)'],
    prerequisitesEn: ['Force Vectors (ST-102)', 'Moments & Force Couples (ST-103)'],
    learningObjectivesFa: [
      'ترسیم کامل نمودار جسم آزاد (FBD) برای ذره و جسم صلب دوبعدی',
      'شناخت درجات آزادی مقیدشده توسط غلتک (۱)، مفصل (۲) و گیردار (۳)',
      'حل ۳ معادله تعادل صفحه‌ای برای یافتن واکنش‌های تکیه‌گاهی و تشخیص سازه نامعین استاتیکی',
    ],
    learningObjectivesEn: [
      'Construct complete Free-Body Diagrams (FBDs) for 2D particles and rigid bodies',
      'Model support reactions accurately: Roller (1), Pin (2), Fixed Support (3)',
      'Solve the three 2D equilibrium equations and recognize statical indeterminacy',
    ],
    introductionFa:
      'رسم نمودار جسم آزاد مهم‌ترین گام حل هر مسئله مهندسی سازه است. در یک سیستم دوبعدی معین، تنها سه معادله مستقل تعادل وجود دارد و هر جسم صلب که دقیقاً سه واکنش مستقل و غیرمتلاقی داشته باشد از طریق استاتیک قابل حل است.',
    introductionEn:
      'Drawing a complete Free-Body Diagram (FBD) is the most critical step in structural mechanics. In 2D planar equilibrium, three independent equations determine up to three non-concurrent, non-parallel support reactions.',
    conceptualExplanationFa: [
      'برای رسم FBD، جسم را به‌طور ذهنی از تمام تکیه‌گاه‌ها و محیط اطراف جدا کرده، طرح کانتور آن را می‌کشیم، بارهای معلوم (وزن، بار متمرکز، گسترده) را روی آن قرار می‌دهیم و هر قید حذف‌شده را با نیروی واکنش متناظرش جایگزین می‌کنیم.',
      'تعداد معادلات تعادل صفحه‌ای برای ذره ۲ معادله (∑Fx=0, ∑Fy=0) و برای جسم صلب ۳ معادله (∑Fx=0, ∑Fy=0, ∑Mz=0) است. نوشتن معادله لنگر حول نقطه‌ای که دو مجهول از آن می‌گذرند، مجهول سوم را مستقیماً به دست می‌دهد.',
    ],
    conceptualExplanationEn: [
      'To build an FBD, isolate the body from supports and surroundings, draw all applied forces, and replace each removed constraint by its unknown reaction forces or couple moments.',
      'Taking moments about a pin where two unknown reactions intersect immediately isolates the third unknown, preventing algebraic mistakes.',
    ],
    definitions: [
      {
        termFa: 'تکیه‌گاه مفصلی (Pin Support)',
        termEn: 'Pin / Hinge Support',
        defFa: 'مانع دو جابه‌جایی خطی (x, y) می‌شود و دوران را آزاد می‌گذارد؛ دارای دو مجهول Ax و Ay است.',
        defEn: 'Restrains x and y translations while allowing rotation; introduces 2 unknown reaction components Ax, Ay.',
      },
      {
        termFa: 'تکیه‌گاه غلتکی (Roller Support)',
        termEn: 'Roller Support',
        defFa: 'تنها یک عکس‌العمل عمود بر سطح اتکا ایجاد می‌کند و جابه‌جایی مماسی و دوران آزادند.',
        defEn: 'Applies a single reaction force perpendicular to the supporting surface.',
      },
      {
        termFa: 'تکیه‌گاه گیردار (Fixed Support)',
        termEn: 'Fixed / Cantilever Support',
        defFa: 'مانع هر دو جابه‌جایی و دوران است؛ سه مجهول شامل Ax, Ay و لنگر گیرداری MA ایجاد می‌کند.',
        defEn: 'Restrains both translations and rotation; introduces 3 unknowns: Ax, Ay, and fixed-end moment MA.',
      },
    ],
    formulas: [
      {
        nameFa: 'سه معادله تعادل صفحه‌ای جسم صلب (2D)',
        nameEn: 'Planar Rigid-Body Equilibrium Equations',
        latex: '\\sum F_x = 0,\\qquad \\sum F_y = 0,\\qquad \\sum M_O = 0',
        symbolsFa: 'O: هر نقطه دلخواه در صفحه (حتی خارج از جسم).',
        symbolsEn: 'O: any chosen moment center in the plane.',
      },
      {
        nameFa: 'شرط عضو دونیرو (Two-Force Member)',
        nameEn: 'Two-Force Member Equilibrium',
        latex: '\\mathbf{F}_A + \\mathbf{F}_B = \\mathbf{0} \\implies \\text{collinear along } AB',
        symbolsFa: 'عضو بدون بار میانی که تنها در دو مفصل انتهایی بارگذاری شده، کششی یا فشاری خالص است.',
        symbolsEn: 'A pin-ended member loaded at only 2 points acts strictly collinearly along line AB.',
      },
    ],
    units: [
      { quantityFa: 'واکنش نیرویی', quantityEn: 'Force Reaction', siUnit: 'N, kN', noteFa: 'معمولاً kN در سازه‌ها', noteEn: 'Typically kN in structures' },
      { quantityFa: 'واکنش لنگری (گیردار)', quantityEn: 'Moment Reaction', siUnit: 'N·m, kN·m', noteFa: 'حاصل‌ضرب نیرو در طول', noteEn: 'Force × Length' },
    ],
    workedExample: {
      titleFa: 'محاسبه واکنش‌های تکیه‌گاهی یک تیر با بار متمرکز و گسترده',
      titleEn: 'Support Reactions of a Beam Under Combined Point & Uniform Loads',
      givenFa: 'تیر افقی AB به طول L = 6 m در A مفصل و در B غلتک دارد. بار متمرکز P = 30 kN در فاصله a = 2 m از A و بار گسترده یکنواخت w = 10 kN/m در کل دهانه اثر می‌کنند.',
      givenEn: 'Beam AB (L = 6 m) has a pin at A and roller at B, carrying P = 30 kN downward at a = 2 m and UDL w = 10 kN/m over the full span.',
      steps: [
        {
          fa: 'گام ۱: تعادل افقی روی FBD تیر',
          en: 'Step 1: Horizontal equilibrium',
          latex: '\\sum F_x = A_x = 0',
        },
        {
          fa: 'گام ۲: معادل‌سازی بار گسترده (W = w·L = 60 kN در x = 3 m) و لنگرگیری حول مفصل A',
          en: 'Step 2: Replace UDL with resultant 60 kN at L/2 = 3 m and sum moments about A',
          latex: '\\sum M_A = B_y(6) - 30(2) - 60(3) = 0 \\implies 6B_y = 240 \\implies B_y = 40\\;\\text{kN}\\;(\\uparrow)',
        },
        {
          fa: 'گام ۳: تعادل قائم برای یافتن واکنش A_y',
          en: 'Step 3: Vertical force balance',
          latex: '\\sum F_y = A_y + 40 - 30 - 60 = 0 \\implies A_y = 50\\;\\text{kN}\\;(\\uparrow)',
        },
      ],
      answerFa: 'واکنش‌ها: Ax = 0 kN، Ay = 50 kN (رو به بالا) و By = 40 kN (رو به بالا).',
      answerEn: 'Reactions: Ax = 0, Ay = 50 kN upward, By = 40 kN upward.',
    },
    diagramType: 'equilibrium_beam_fbd',
    diagramCaptionFa: 'شکل ۳: نمودار جسم آزاد تیر دوسرساده با بار گسترده، بار متمرکز مایل و واکنش‌های Ax, Ay, By',
    diagramCaptionEn: 'Fig. 3: Rigid-body FBD showing pin reactions (Ax, Ay), roller reaction (By), and applied loads.',
    commonMistakesFa: [
      'رسم واکنش مفصل یا غلتک بدون جهت‌گذاری صحیح یا از قلم انداختن لنگر واکنش در تکیه‌گاه گیردار.',
      'تبدیل نکردن بار گسترده به برآیند معادلِ مرکزِ سطحِ بارگذاری هنگام لنگرگیری تعادل کل.',
    ],
    commonMistakesEn: [
      'Omitting the moment reaction at a fixed support or misdrawing roller orientation.',
      'Misplacing the centroid of a distributed load when summing moments.',
    ],
    practicalNotesFa: [
      'همواره پس از حل معادلات، یک معادله کمکی (مثل ∑MB = 0) بنویسید تا صحت اعداد را کنترل کنید.',
      'اگر خروجی علامت منفی بدهد، جهت واقعی واکنش خلاف جهت فرضی اولیه‌تان است.',
    ],
    practicalNotesEn: [
      'Always verify answers using an independent moment check such as ∑MB = 0.',
      'A negative reaction value simply indicates direction opposite to the assumed FBD arrow.',
    ],
    exercises: [
      {
        id: 'st103_ex1',
        questionFa: 'گره C وزنه قائم W = 12 kN را حمل می‌کند و توسط کابل افقی CA به دیوار چپ و کابل مایل CB با زاویه ۴۵ درجه نسبت به افق به سقف راست بسته شده است. نیروی کششی هر دو کابل را بیابید.',
        questionEn: 'Joint C carries W = 12 kN downward via horizontal cable CA (left) and cable CB at 45° (up-right). Find T_CA and T_CB.',
        solutionFa: 'از تعادل قائم گره: T_CB·sin(45°) = 12 ⇒ T_CB = 16.97 kN. از تعادل افقی: T_CA = T_CB·cos(45°) = 12.00 kN.',
        solutionEn: '∑Fy = T_CB·sin(45°) - 12 = 0 ⇒ T_CB = 16.97 kN; ∑Fx = T_CB·cos(45°) - T_CA = 0 ⇒ T_CA = 12.00 kN.',
        solutionLatex: 'T_{CB} = 16.97\\;\\text{kN},\\quad T_{CA} = 12.00\\;\\text{kN}',
      },
    ],
    summaryFa: 'نمودار جسم آزاد دقیق و ۳ معادله تعادل صفحه‌ای پایه تعیین واکنش‌های تمام سازه‌های معین استاتیکی هستند.',
    summaryEn: 'Accurate FBDs combined with the three planar equilibrium equations solve all statically determinate structures.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 3 & Ch. 5)',
      'Beer & Johnston, Vector Mechanics for Engineers: Statics (Ch. 4)',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'rigid_eq',
  },

  f1_moments: {
    subtopicId: 'f1_moments',
    facultyId: 'fac01',
    code: 'ST-103',
    titleFa: 'گشتاور نیرو، اصل وارینیون و زوج نیرو',
    titleEn: "Moment of a Force, Varignon's Theorem & Force Couples",
    prerequisitesFa: ['بردارها و تجزیه نیروها (ST-102)'],
    prerequisitesEn: ['Force Vectors (ST-102)'],
    learningObjectivesFa: [
      'محاسبه گشتاور نیرو حول یک نقطه به‌روش بازوی عمودی و ضرب خارجی برداری (r × F)',
      'کاربرد اصل وارینیون برای ساده‌سازی گشتاور نیروهای مایل از طریق مؤلفه‌های x و y',
      'درک مفهوم زوج نیرو به‌عنوان بردار آزاد چرخاننده و انتقال معادل نیرو–زوج به نقطه دیگر',
    ],
    learningObjectivesEn: [
      'Compute moments using perpendicular moment arm and vector cross product r × F',
      "Apply Varignon's Theorem to decompose inclined force moments via rectangular components",
      'Analyze force couples as free vectors and build equivalent force-couple systems',
    ],
    introductionFa:
      'نیرو علاوه بر تمایل به جابه‌جا کردن جسم، می‌تواند باعث چرخش آن حول یک محور یا نقطه شود که به آن گشتاور یا لنگر (Moment) می‌گویند. در مهندسی عمران، طراحی پی‌های برون‌محور، تیرهای طره‌ای و اتصالات صلب تماماً به درک دقیق گشتاور و زوج نیرو وابسته است.',
    introductionEn:
      'Beyond translation, a force tends to rotate a body about a point or axis—quantified by its moment. Eccentric footings, cantilevers, and moment-resisting beam-column connections depend directly on moment and couple analysis.',
    conceptualExplanationFa: [
      'محاسبه مستقیم فاصله عمودی (d⊥) میان یک نقطه و خط اثر نیروی مایل غالباً دشوار است. اصل وارینیون این مشکل را حل می‌کند: لنگر یک نیرو حول نقطه O دقیقاً برابر مجموع لنگر مؤلفه‌های افقی و قائم آن (x·Fy − y·Fx) حول همان نقطه است.',
      'زوج نیرو از دو نیروی موازی، هم‌اندازه و خلاف جهت تشکیل می‌شود که با فاصله عمودی d از هم قرار دارند. برآیند نیرویی زوج صفر است و اثر آن یک گشتاور خالص آزاد M = F·d است که در هر نقطه از صفحه مقدار یکسانی دارد.',
    ],
    conceptualExplanationEn: [
      "Finding the perpendicular lever arm d⊥ to an inclined line of action can be tedious. Varignon's Theorem simplifies this: M_O = x·Fy − y·Fx equals the algebraic sum of component moments.",
      'A force couple consists of two equal, parallel, opposite forces separated by perpendicular distance d. Its net force is zero, creating a pure free moment M = F·d independent of reference point.',
    ],
    definitions: [
      {
        termFa: 'قضیه وارینیون (Varignon’s Theorem)',
        termEn: "Varignon's Theorem",
        defFa: 'لنگر برآیند نیروها حول یک نقطه برابر مجموع جبری لنگر تک‌تک مؤلفه‌های نیرو حول همان نقطه است.',
        defEn: 'The moment of a force about a point equals the sum of the moments of its components about that point.',
      },
      {
        termFa: 'زوج نیرو (Couple)',
        termEn: 'Force Couple',
        defFa: 'جفت نیروی مساوی، موازی و خلاف جهت با بازوی d که تنها دوران خالص M = F·d تولید می‌کند.',
        defEn: 'Two parallel, equal, opposite forces separated by d that produce pure rotation M = F·d.',
      },
    ],
    formulas: [
      {
        nameFa: 'گشتاور صفحه‌ای (قرارداد +CCW)',
        nameEn: '2D Scalar Moment (+CCW Positive)',
        latex: 'M_O = x F_y - y F_x = \\pm F \\cdot d_\\perp',
        symbolsFa: 'x, y: مختصات نقطه اثر نیرو نسبت به مبدأ لنگر O.',
        symbolsEn: 'x, y: coordinates of force application point relative to O.',
      },
      {
        nameFa: 'گشتاور برداری و گشتاور زوج نیرو',
        nameEn: '3D Vector Moment & Couple Magnitude',
        latex: '\\mathbf{M}_O = \\mathbf{r} \\times \\mathbf{F},\\qquad M_c = F \\cdot d',
        symbolsFa: 'r: بردار مکان از مبدأ O به هر نقطه روی خط اثر F؛ d: فاصله عمود بین دو نیروی زوج.',
        symbolsEn: 'r: position vector from O to line of action of F; d: perpendicular separation of couple.',
      },
    ],
    units: [
      { quantityFa: 'گشتاور / لنگر', quantityEn: 'Moment / Couple', siUnit: 'N·m, kN·m', noteFa: 'از ژول انرژی مجزا نگه دارید', noteEn: 'Keep distinct from Work (J)' },
      { quantityFa: 'بازوی لنگر', quantityEn: 'Moment Arm', siUnit: 'm, mm', noteFa: '1 kN·m = 10⁶ N·mm', noteEn: '1 kN·m = 10⁶ N·mm' },
    ],
    workedExample: {
      titleFa: 'محاسبه گشتاور نیروی مایل و بازوی عمودی مؤثر به کمک وارینیون',
      titleEn: "Moment & Perpendicular Lever Arm Using Varignon's Theorem",
      givenFa: 'نیروی F = (12i − 20j) kN در نقطه A با مختصات (x = 3 m, y = 1.5 m) نسبت به پایه ستون O(0,0) وارد می‌شود.',
      givenEn: 'Force F = (12i − 20j) kN acts at A(3 m, 1.5 m) relative to column base O(0,0).',
      steps: [
        {
          fa: 'گام ۱: اعمال فرمول وارینیون با قرارداد پادساعتگرد مثبت (+CCW)',
          en: "Step 1: Apply Varignon's relation (+CCW positive)",
          latex: 'M_O = x F_y - y F_x = (3)(-20) - (1.5)(12) = -60 - 18 = -78\\;\\text{kN}\\cdot\\text{m}',
        },
        {
          fa: 'گام ۲: یافتن اندازه نیرو و بازوی عمودی d⊥',
          en: 'Step 2: Compute force magnitude and perpendicular moment arm',
          latex: '\\|F\\| = \\sqrt{12^2 + (-20)^2} = 23.324\\;\\text{kN} \\implies d_\\perp = \\frac{|M_O|}{\\|F\\|} = \\frac{78}{23.324} = 3.344\\;\\text{m}',
        },
      ],
      answerFa: 'گشتاور حول مبدأ M_O = −78 kN·m (معادل 78 kN·m ساعتگرد) و بازوی عمودی d⊥ = 3.34 m است.',
      answerEn: 'Moment M_O = −78 kN·m (78 kN·m clockwise); perpendicular lever arm d⊥ = 3.34 m.',
    },
    diagramType: 'moment_varignon_couple',
    diagramCaptionFa: 'شکل ۴: تجزیه گشتاور نیروی F به x·Fy (ساعتگرد/پادساعتگرد) و y·Fx به‌همراه نماد زوج نیرو',
    diagramCaptionEn: 'Fig. 4: Varignon decomposition of M_O into x·Fy − y·Fx alongside a pure force couple.',
    commonMistakesFa: [
      'جابه‌جا نوشتن ترتیب ضرب در فرمول x·Fy − y·Fx که علامت ساعتگرد و پادساعتگرد را برعکس می‌کند.',
      'تبدیل نکردن فاصله سانتی‌متر یا میلی‌متر به متر هنگام محاسبه بر حسب kN·m.',
    ],
    commonMistakesEn: [
      'Reversing the subtraction order x·Fy − y·Fx, inverting moment sign.',
      'Forgetting mm-to-m conversion when mixing N·mm and kN·m.',
    ],
    practicalNotesFa: [
      'وقتی باری با خروج از محوریتی e به ستون وارد می‌شود، می‌توانید آن را به یک نیروی محوری در مرکز ستون به اضافه یک زوج لنگر معادل M = P·e تبدیل کنید.',
    ],
    practicalNotesEn: [
      'An eccentric column load P at offset e is statically equivalent to axial force P at the centroid plus couple M = P·e.',
    ],
    exercises: [
      {
        id: 'st104_ex1',
        questionFa: 'یک زوج نیرو متشکل از دو نیروی افقی ۱۵ کیلونیوتن با فاصله عمودی ۰.۸ متر به‌صورت پادساعتگرد عمل می‌کند. مقدار گشتاور آن چقدر است و اگر به نقطه دیگری روی دیوار منتقل شود چه تغییری می‌کند؟',
        questionEn: 'A CCW couple consists of two 15 kN forces separated by 0.8 m. Find Mc and its value if shifted to another point.',
        solutionFa: 'Mc = +15 × 0.8 = +12.0 kN·m (پادساعتگرد). چون زوج نیرو یک بردار آزاد است، با جابه‌جایی نقطه اثر در صفحه تغییر نمی‌کند.',
        solutionEn: 'Mc = +15 × 0.8 = +12.0 kN·m CCW; as a free vector, it remains invariant when shifted in the plane.',
        solutionLatex: 'M_c = 15\\times 0.8 = +12.0\\;\\text{kN}\\cdot\\text{m}',
      },
    ],
    summaryFa: 'قضیه وارینیون ابزار کلیدی محاسبه گشتاور بدون نیاز به هندسه پیچیده بازوی عمودی است و زوج نیرو اساس انتقال سیستم‌های نیرو–لنگر است.',
    summaryEn: "Varignon's theorem turns inclined lever-arm geometry into simple coordinate products, while couples allow equivalent force-moment reductions.",
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 4: Force System Resultants)',
      'Beer & Johnston, Vector Mechanics for Engineers: Statics (Ch. 3)',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'moment_couple',
  },

  f1_trusses: {
    subtopicId: 'f1_trusses',
    facultyId: 'fac01',
    code: 'ST-105',
    titleFa: 'تحلیل خرپاها (روش گره‌ها، روش مقاطع و اعضای صفرنیرو)',
    titleEn: 'Analysis of Planar Trusses (Method of Joints, Sections & Zero-Force Members)',
    prerequisitesFa: ['تعادل ذرات و اجسام صلب (ST-103)'],
    prerequisitesEn: ['Equilibrium & FBD (ST-103)'],
    learningObjectivesFa: [
      'تحلیل نیروهای کششی (T) و فشاری (C) اعضای خرپا با روش گره‌ها (Method of Joints)',
      'کاربرد روش مقاطع (Method of Sections) برای یافتن مستقیم نیروی حداکثر ۳ عضو داخلی',
      'شناسایی سریع اعضای صفرنیرو (Zero-Force Members) و کنترل معینی استاتیکی m + r = 2j',
    ],
    learningObjectivesEn: [
      'Determine axial Tension (T) / Compression (C) forces via the Method of Joints',
      'Use the Method of Sections to isolate up to three target truss members directly',
      'Spot zero-force members rapidly and check statical determinacy m + r = 2j',
    ],
    introductionFa:
      'خرپا سازه‌ای متشکل از اعضای مستقیم است که در دو سر مفصل شده‌اند و بارها فقط در گره‌ها وارد می‌شوند. خرپاها به دلیل انتقال نیروها به‌صورت محوری خالص (کشش یا فشار بدون خمش)، کارآمدترین سیستم برای دهانه‌های بزرگ سقف‌های صنعتی و پل‌ها هستند.',
    introductionEn:
      'Trusses consist of straight two-force members pinned at joints with external loads applied strictly at joints. Carrying loads through pure axial tension or compression makes trusses exceptionally efficient for long-span roofs and bridges.',
    conceptualExplanationFa: [
      'در روش گره‌ها، هر پین جدا شده و دو معادله تعادل (∑Fx=0, ∑Fy=0) برای آن نوشته می‌شود؛ بنابراین کار را از گره‌ای شروع می‌کنیم که حداکثر دو عضو مجهول داشته باشد.',
      'در روش مقاطع، برش فرضی سازه را به دو بخش تقسیم می‌کند و حداکثر از ۳ عضو با نیروهای مجهول می‌گذرد. با سه معادله جسم صلب می‌توان نیروی یک عضو خاص وسط پل را بدون حل تمام گره‌های قبلی به‌دست آورد.',
    ],
    conceptualExplanationEn: [
      'In the Method of Joints, each joint FBD has 2 equilibrium equations (∑Fx=0, ∑Fy=0), starting from a joint with at most 2 unknown member forces.',
      'In the Method of Sections, an imaginary cut passing through at most 3 non-concurrent unknown members lets you solve a target interior chord directly using 3 rigid-body equilibrium equations.',
    ],
    definitions: [
      {
        termFa: 'عضو کششی (Tension Member)',
        termEn: 'Tension Member (T)',
        defFa: 'عضوی که تحت کشش است؛ در FBD گره، بردار نیروی آن از گره به سمت بیرون (دور از پین) رسم می‌شود.',
        defEn: 'Pulled axially; on a joint FBD, the tension arrow pulls away from the joint.',
      },
      {
        termFa: 'عضو صفرنیرو (Zero-Force Member)',
        termEn: 'Zero-Force Member',
        defFa: 'عضوی که تحت بارگذاری فعلی نیرویی حمل نمی‌کند ولی برای پایداری هندسی و تغییر حالت بار ضروری است.',
        defEn: 'Carries zero axial force under the given load case while providing essential geometric stability.',
      },
    ],
    formulas: [
      {
        nameFa: 'شرط لازم معینی استاتیکی خرپای صفحه‌ای',
        nameEn: '2D Truss Determinacy Criterion',
        latex: 'm + r = 2j',
        symbolsFa: 'm: تعداد اعضای خرپا، r: تعداد واکنش‌های تکیه‌گاهی (معمولاً ۳)، j: تعداد گره‌ها.',
        symbolsEn: 'm: number of members, r: support reactions, j: number of joints.',
      },
      {
        nameFa: 'تشخیص عضو صفرنیرو در گره سه‌عضوی بدون بار',
        nameEn: 'Zero-Force Rule (3-Member Unloaded Joint)',
        latex: '\\text{Unloaded joint with 2 collinear members} \\implies F_3 = 0',
        symbolsFa: 'عضو سوم که هم‌امتداد دو عضو دیگر نیست حتماً صفرنیرو خواهد بود.',
        symbolsEn: 'The non-collinear third member at an unloaded joint carries zero force.',
      },
    ],
    units: [
      { quantityFa: 'نیروی محوری عضو', quantityEn: 'Member Axial Force', siUnit: 'kN (T / C)', noteFa: '+ برای کشش و − برای فشار', noteEn: '+ Tension, − Compression' },
    ],
    workedExample: {
      titleFa: 'تحلیل خرپای مثلثی سقف با روش گره‌ها',
      titleEn: 'Joint-by-Joint Analysis of a Triangular Roof Truss',
      givenFa: 'خرپای متقارن ABC با دهانه افقی AB = 8 m، ارتفاع تاج C برابر h = 3 m (شیب یال‌ها 3-4-5)، مفصل در A، غلتک در B و بار قائم P = 24 kN در راس C.',
      givenEn: 'Symmetric roof truss ABC has span AB = 8 m, height h = 3 m at C (3-4-5 slopes), pin A, roller B, and downward load P = 24 kN at C.',
      steps: [
        {
          fa: 'گام ۱: کنترل معینی (m=3, r=3, j=3 ⇒ 3+3 = 6 = 2×3) و محاسبه واکنش‌های متقارن',
          en: 'Step 1: Check determinacy (3+3 = 2×3) & compute reactions',
          latex: 'R_{Ay} = R_{By} = \\frac{24}{2} = 12\\;\\text{kN}\\;(\\uparrow),\\quad R_{Ax} = 0',
        },
        {
          fa: 'گام ۲: تعادل قائم گره A با sinα = 3/5 = 0.6 و cosα = 4/5 = 0.8',
          en: 'Step 2: Vertical balance at Joint A (sinα = 0.6, cosα = 0.8)',
          latex: '\\sum F_y = 12 + F_{AC}(0.6) = 0 \\implies F_{AC} = -20\\;\\text{kN}\\;(20\\;\\text{kN Compression})',
        },
        {
          fa: 'گام ۳: تعادل افقی گره A برای عضو افقی پایین',
          en: 'Step 3: Horizontal balance at Joint A',
          latex: '\\sum F_x = F_{AB} + (-20)(0.8) = 0 \\implies F_{AB} = +16\\;\\text{kN}\\;(16\\;\\text{kN Tension})',
        },
      ],
      answerFa: 'نیروهای اعضا: F_AB = 16 kN (کششی)، F_AC = F_BC = 20 kN (فشاری).',
      answerEn: 'Member forces: F_AB = 16 kN (Tension), F_AC = F_BC = 20 kN (Compression).',
    },
    diagramType: 'truss_joint_section',
    diagramCaptionFa: 'شکل ۵: برش گره و برش مقطع خرپای مثلثی با نمایش اعضای کششی (T) و فشاری (C)',
    diagramCaptionEn: 'Fig. 5: Joint FBD and section-cut method on a determinate roof truss.',
    commonMistakesFa: [
      'تبدیل نکردن مثلث متشابه هندسه عضو (مثلاً 3-4-5) به کسینوس و سینوس صحیح.',
      'فرض غلط جهت کشش در گره و برعکس خواندن فشاری/کششی هنگام مثبت یا منفی شدن جواب.',
    ],
    commonMistakesEn: [
      'Inverting cos and sin ratios from slope triangles (e.g., swapping 3/5 and 4/5).',
      'Misreading signs when an assumed tension arrow yields a negative result.',
    ],
    practicalNotesFa: [
      'اگر فرض اولیه روی تمام اعضای مجهول را «کششی (خارج‌شونده از گره)» قرار دهید، جواب مثبت همواره کشش و جواب منفی همواره فشار خواهد بود.',
      'می‌توانید این خرپا را در تحلیلگر قاب و خرپای دوبعدی (ابزار ۱۶) نیز مدل کرده و تغییرشکل گره‌ها را ببینید.',
    ],
    practicalNotesEn: [
      'Always assume unknown truss forces act in tension (pulling away from the joint) so (+) means Tension and (−) means Compression.',
    ],
    exercises: [
      {
        id: 'st105_ex1',
        questionFa: 'در یال پایینی یک خرپای پل، گره E فاقد هرگونه بار خارجی یا تکیه‌گاه است و سه عضو به آن متصل‌اند: دو عضو افقی DE و EF و یک عضو قائم CE. نیروی عضو قائم CE در این حالت چقدر است؟',
        questionEn: 'At an unloaded bottom-chord joint E, two collinear horizontal chords DE and EF meet a vertical post CE. Find F_CE.',
        solutionFa: 'چون گره E بدون بار خارجی بوده و DE و EF هم‌امتدادند، معادله تعادل عمود بر یال افقی (∑Fy = F_CE = 0) نشان می‌دهد CE عضو صفرنیرو است.',
        solutionEn: 'With no external load at E and DE/EF collinear, ∑Fy = 0 yields F_CE = 0 (zero-force member).',
        solutionLatex: 'F_{CE} = 0\\;\\text{kN}',
      },
    ],
    summaryFa: 'روش گره‌ها برای به‌دست آوردن تمام اعضا و روش مقاطع برای بررسی سریع اعضای داخلی میانی با حفظ فرض عضو دونیرو به‌کار می‌روند.',
    summaryEn: 'Method of Joints resolves entire trusses node by node, whereas Method of Sections targets specific interior members directly.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 6: Structural Analysis)',
      'Hibbeler, Structural Analysis (Trusses)',
    ],
    recommendedCalcId: 'frame_2d',
  },

  f1_frames_machines: {
    subtopicId: 'f1_frames_machines',
    facultyId: 'fac01',
    code: 'ST-106',
    titleFa: 'تحلیل قاب‌ها و ماشین‌ها (اعضای دونیرو و چندنیرو)',
    titleEn: 'Analysis of Frames & Machines (Two-Force & Multi-Force Members)',
    prerequisitesFa: ['تعادل اجسام صلب (ST-103)', 'تحلیل خرپاها (ST-105)'],
    prerequisitesEn: ['Rigid-Body Equilibrium (ST-103)', 'Truss Analysis (ST-105)'],
    learningObjectivesFa: [
      'تمایز قاب و ماشین (دارای حداقل یک عضو چندنیرو) از خرپا (تمام اعضا دونیرو)',
      'باز کردن (Disassembly) سازه در مفاصل داخلی و اعمال قانون سوم نیوتن با علامت معکوس روی پین مشترک',
      'شناسایی اعضای دونیرو در قاب‌ها برای کاهش تعداد مجهولات در مفاصل',
    ],
    learningObjectivesEn: [
      'Distinguish frames and machines (containing multi-force members) from trusses',
      'Disassemble pinned frames and enforce action–reaction sign reversal at shared pins',
      'Exploit two-force members to cut unknown pin reaction components in half',
    ],
    introductionFa:
      'برخلاف خرپا که اعضایش تنها در دو انتها بارگذاری می‌شوند، قاب‌ها (Frames) و ماشین‌ها (Machines) شامل حداقل یک عضو چندنیرو هستند؛ یعنی عضوی که بار در وسط دهانه آن وارد شده یا بیش از دو مفصل دارد و علاوه بر نیروی محوری، برش و خمش نیز تحمل می‌کند.',
    introductionEn:
      'Unlike trusses, frames and machines contain at least one multi-force member loaded between pins or connected at three or more points, carrying shear and bending alongside axial force.',
    conceptualExplanationFa: [
      'روش استاندارد حل قاب‌های مفصلی دو مرحله دارد: نخست نوشتن تعادل کل سازه برای یافتن واکنش‌های تکیه‌گاهی خارجی (در صورت معین بودن بیرونی)، و دوم از هم جدا کردن تک‌تک اعضا و رسم FBD هر عضو با اعمال واکنش‌های مساوی و خلاف جهت در پین‌های مشترک.',
      'عضوی که بدون بار میانی، تنها در دو نقطه مفصلی به سایر بخش‌ها متصل است همچنان یک «عضو دونیرو» باقی می‌ماند و جهت نیروی آن معلوم (در امتداد خط واصل دو مفصل) است.',
    ],
    conceptualExplanationEn: [
      'First check overall external equilibrium for support reactions, then dismember the frame into individual member FBDs while reversing pin force directions on adjacent contacting members.',
      'Any straight or curved link pinned at just two points with zero intermediate loads remains a two-force member whose line of action is known beforehand.',
    ],
    definitions: [
      {
        termFa: 'عضو چندنیرو (Multi-Force Member)',
        termEn: 'Multi-Force Member',
        defFa: 'عضوی با بیش از دو نقطه بارگذاری که نیروهای انتهایی آن لزوماً هم‌امتداد محور عضو نیستند (تیرها، تیر-ستون‌ها، اهرم‌ها).',
        defEn: 'A member loaded at three or more points or subjected to couples; pin forces are not aligned with the member axis.',
      },
      {
        termFa: 'مزیت مکانیکی در ماشین‌ها',
        termEn: 'Mechanical Advantage',
        defFa: 'نسبت نیروی خروجی مفید (فک انبر، پیستون پرس) به نیروی ورودی دسته‌اهرم.',
        defEn: 'Ratio of output clamping/lifting force to applied input effort force.',
      },
    ],
    formulas: [
      {
        nameFa: 'عکس‌العمل پین داخلی میان عضو ۱ و عضو ۲',
        nameEn: 'Internal Pin Action–Reaction Pair',
        latex: '\\mathbf{B}_{\\text{on }1} = -\\mathbf{B}_{\\text{on }2} \\implies (B_x^{(1)}, B_y^{(1)}) = (-B_x^{(2)}, -B_y^{(2)})',
        symbolsFa: 'اگر پین B روی خود جسم بماند و دو عضو و پین باز شوند، بار مستقیم روی پین نیز جداگانه لحاظ می‌شود.',
        symbolsEn: 'If an external load acts directly on pin B, include it in one member FBD or isolate the pin separately.',
      },
    ],
    units: [
      { quantityFa: 'نیروی پین و عضوی', quantityEn: 'Pin & Strut Force', siUnit: 'kN, N', noteFa: 'معمولاً kN برای قاب سازه‌ای', noteEn: 'kN for civil frames' },
    ],
    workedExample: {
      titleFa: 'تحلیل قاب دوعضوی با عضو مورب دونیرو',
      titleEn: 'Pinned Frame with Horizontal Beam & Two-Force Inclined Strut',
      givenFa: 'تیر افقی AB به طول 4 m در A به دیوار مفصل شده و در وسط خود (x = 2 m) بار قائم P = 30 kN را تحمل می‌کند. انتهای B توسط دستک مستقیم دونیرو BC به مفصل C روی دیوار (3 m پایین‌تر از A) مهار شده است (شیب BC برابر 3-4-5).',
      givenEn: 'Horizontal beam AB (4 m) is pinned at A(0,4), carries P = 30 kN downward at x = 2 m, and is supported at B(4,4) by a pinned two-force strut BC anchored at C(0,1) (3-4-5 slope).',
      steps: [
        {
          fa: 'گام ۱: تشخیص عضو BC به‌عنوان عضو دونیرو (در راستای شیب 4 افقی، 3 قائم ⇒ sinθ = 0.6, cosθ = 0.8)',
          en: 'Step 1: Strut BC is a two-force member (sinθ = 3/5 = 0.6, cosθ = 0.8)',
          latex: '\\mathbf{F}_{CB} = F_{BC}(0.8\\hat{i} + 0.6\\hat{j})\\;(\\text{Compression on B})',
        },
        {
          fa: 'گام ۲: رسم FBD تیر چندنیرو AB و لنگرگیری حول مفصل A',
          en: 'Step 2: FBD of beam AB — take moments about pin A',
          latex: '\\sum M_A = F_{BC}(0.6)(4) - 30(2) = 0 \\implies 2.4 F_{BC} = 60 \\implies F_{BC} = 25\\;\\text{kN}\\;(\\text{Comp.})',
        },
        {
          fa: 'گام ۳: تعادل x و y تیر AB برای یافتن واکنش‌های مفصل A',
          en: 'Step 3: Solve pin A reactions from beam equilibrium',
          latex: 'A_x = -25(0.8) = -20\\;\\text{kN},\\quad A_y = 30 - 25(0.6) = +15\\;\\text{kN}',
        },
      ],
      answerFa: 'فشار در دستک دونیرو F_BC = 25 kN؛ واکنش مفصل A_x = −20 kN (به چپ) و A_y = +15 kN (به بالا).',
      answerEn: 'Strut compression F_BC = 25 kN; pin A reactions Ax = −20 kN (left), Ay = +15 kN (up).',
    },
    diagramType: 'frame_two_force_member',
    diagramCaptionFa: 'شکل ۶: جداسازی تیر چندنیرو AB و عضو دونیرو BC در قاب مفصلی با مشخص‌کردن جهت عکس‌العمل پین B',
    diagramCaptionEn: 'Fig. 6: Exploded FBD separating multi-force beam AB from two-force strut BC.',
    commonMistakesFa: [
      'هم‌جهت کشیدن بردار Bx یا By روی هر دو عضو متصل به یک مفصل داخلی (نقض قانون سوم نیوتن).',
      'قرار دادن مجهول‌های Bx و By برای عضو دونیرو با زاویه اشتباه به جای استفاده از جهت خط واصل دو پین.',
    ],
    commonMistakesEn: [
      'Drawing pin reactions in the same direction on both separated contacting members.',
      'Treating a two-force member as having independent perpendicular shear components.',
    ],
    practicalNotesFa: [
      'پیش از جداسازی اعضا همیشه تعداد کل معادلات در دسترس (3 × تعداد اعضای چندنیرو) را با تعداد مجهولات مقایسه کنید.',
    ],
    practicalNotesEn: [
      'Check solvability before dismembering by counting 3 equations per multi-force body.',
    ],
    exercises: [
      {
        id: 'st106_ex1',
        questionFa: 'در یک گیره انبردستی، بازوی دسته از پین محوری L₁ = 160 mm و بازوی فک کار از همان پین L₂ = 40 mm فاصله دارد. اگر نیروی دست P = 50 N عمود بر دسته وارد شود، نیروی فشاری فک چقدر است؟',
        questionEn: 'Pliers have handle arm L₁ = 160 mm and jaw arm L₂ = 40 mm from the pivot pin. With P = 50 N grip force, find jaw clamping force.',
        solutionFa: 'از تعادل لنگر حول پین اهرم: F_jaw × 40 = 50 × 160 ⇒ F_jaw = 200 N (مزیت مکانیکی ۴ برابر).',
        solutionEn: 'Moment equilibrium around pivot: F_jaw × 40 = 50 × 160 ⇒ F_jaw = 200 N.',
        solutionLatex: 'F_{\\text{jaw}} = 50 \\times \\frac{160}{40} = 200\\;\\text{N}',
      },
    ],
    summaryFa: 'تحلیل قاب‌ها و ماشین‌ها با جداسازی اعضا در مفاصل، معکوس‌کردن بردارهای پین مشترک و شناسایی اعضای دونیرو انجام می‌شود و پایه طراحی تیر-ستون‌های قاب سازه‌ای است.',
    summaryEn: 'Frames and machines are solved by dismembering at pins, reversing internal pin forces, and utilizing two-force members.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 6.6: Frames & Machines)',
      'Meriam & Kraige, Statics (Ch. 4: Frames and Machines)',
    ],
    recommendedCalcId: 'frame_2d',
  },

  f1_friction: {
    subtopicId: 'f1_friction',
    facultyId: 'fac01',
    code: 'ST-107',
    titleFa: 'اصطکاک خشک کولمب، زاویه سکون، لغزش و واژگونی',
    titleEn: 'Coulomb Dry Friction, Angle of Repose, Slipping vs. Tipping',
    prerequisitesFa: ['تعادل اجسام صلب و FBD (ST-103)'],
    prerequisitesEn: ['Rigid-Body Equilibrium (ST-103)'],
    learningObjectivesFa: [
      'کاربرد قوانین اصطکاک خشک کولمب (ایستایی و جنبشی) و تمایز f_real با f_max = μ_s N',
      'بررسی شرط لغزش (Impending Slip) در برابر واژگونی (Tipping) برای اجسام دارای ابعاد',
      'محاسبه زاویه سکون (φ_s = arctan μ_s) و نیروهای حداقل برای نگهداری یا حرکت جسم روی سطح شیب‌دار',
    ],
    learningObjectivesEn: [
      'Apply Coulomb dry-friction laws and distinguish actual f from limiting F_s,max = μ_s N',
      'Evaluate impending slipping versus tipping for bodies of finite width and height',
      'Compute the angle of repose φ_s = arctan(μ_s) and limiting incline forces',
    ],
    introductionFa:
      'در تماس دو سطح خشک، علاوه بر نیروی عمودی تکیه‌گاه N، یک نیروی مماسی مقاوم در برابر تمایل به لغزش به نام اصطکاک f پدید می‌آید. پایداری دیوارهای حائل در برابر لغزش، مهاربندی موقت قالب‌بندی و گُوه‌های ترازبندی به محاسبات دقیق اصطکاک کولمب متکی هستند.',
    introductionEn:
      'Whenever two dry surfaces contact with a tendency to slide, tangential friction opposes relative motion. Retaining-wall sliding checks, falsework stability, and leveling wedges rely on Coulomb friction.',
    conceptualExplanationFa: [
      'نکته طلایی مسائل اصطکاک این است که فرمول F_max = μ_s N فقط در آستانه حرکت (Impending Motion) برقرار است! پیش از آن، نیروی اصطکاک دقیقاً به اندازه‌ای است که معادلات تعادل نیاز دارند (مشروط بر آنکه |f_req| ≤ μ_s N).',
      'برای اجسام صلب با ارتفاع مشخص (مثل دیوار یا کمد سنگین)، باید دو مکانیسم جداگانه را آزمود: (۱) آیا قبل از رسیدن f به μ_s N تعادل بهم می‌خورد؟ (لغزش) و (۲) آیا نیروی عمودی برآیند N به گوشه لبه اتکا می‌رسد؟ (واژگونی). رخداد با نیروی محرک کوچک‌تر حاکم است.',
    ],
    conceptualExplanationEn: [
      'Crucially, F_max = μ_s N holds ONLY at impending slip! Below that threshold, actual friction f equals whatever equilibrium requires provided |f| ≤ μ_s N.',
      'For tall bodies, compare the force required to cause sliding (f = μ_s N) against the force required to cause tipping (normal resultant N shifting to the corner edge); the smaller threshold governs.',
    ],
    definitions: [
      {
        termFa: 'ضریب اصطکاک ایستایی و جنبشی (μ_s, μ_k)',
        termEn: 'Static & Kinetic Friction Coefficients',
        defFa: 'نسبت بی‌بعد حداکثر نیروی اصطکاک به نیروی عمودی تماس؛ همواره در سطوح خشک μ_s ≥ μ_k.',
        defEn: 'Dimensionless ratio of tangential friction to normal force; normally μ_s ≥ μ_k.',
      },
      {
        termFa: 'زاویه سکون یا اصطکاک (Angle of Repose)',
        termEn: 'Angle of Repose (φ_s)',
        defFa: 'بیشترین زاویه سطح شیب‌دار که یک جسم تنها زیر وزن خود بدون لغزش روی آن پایدار می‌ماند (tan φ_s = μ_s).',
        defEn: 'Maximum incline angle at which an object remains at rest under self-weight alone (tan φ_s = μ_s).',
      },
    ],
    formulas: [
      {
        nameFa: 'قانون اصطکاک ایستایی و جنبشی کولمب',
        nameEn: 'Coulomb Friction Inequalities & Kinetic Law',
        latex: '|f| \\le F_{s,\\max} = \\mu_s N,\\qquad F_k = \\mu_k N',
        symbolsFa: 'N: نیروی عمود بر سطح تماس (نه لزوماً برابر وزن W در سطوح شیب‌دار!).',
        symbolsEn: 'N: normal reaction perpendicular to the contact surface.',
      },
      {
        nameFa: 'رابطه زاویه اصطکاک ایستایی',
        nameEn: 'Static Friction Angle',
        latex: '\\phi_s = \\arctan(\\mu_s)',
        symbolsFa: 'اگر شیب θ > φ_s باشد، جسم بدون نیروی نگه‌دارنده به پایین می‌لغزد.',
        symbolsEn: 'If incline slope θ > φ_s, self-weight alone initiates downhill sliding.',
      },
    ],
    units: [
      { quantityFa: 'نیروی عمودی و اصطکاک', quantityEn: 'Normal & Friction Force', siUnit: 'N, kN', noteFa: 'وابسته به وزن و زاویه سطح', noteEn: 'Depends on N' },
      { quantityFa: 'ضریب اصطکاک μ', quantityEn: 'Coefficient μ', siUnit: 'بی‌بعد (-)', noteFa: 'عموماً بین ۰.۰۵ تا ۰.۸', noteEn: 'Dimensionless' },
    ],
    workedExample: {
      titleFa: 'تحلیل پایداری بلوک روی سطح شیب‌دار و حداقل نیروی مهار',
      titleEn: 'Block Stability on an Incline & Minimum Restraint Force',
      givenFa: 'یک بلوک به جرم m = 50 kg روی سطح شیب‌دار با زاویه θ = 25°، μ_s = 0.35 و μ_k = 0.25 قرار دارد.',
      givenEn: 'A 50 kg block rests on a θ = 25° incline with μ_s = 0.35 and μ_k = 0.25.',
      steps: [
        {
          fa: 'گام ۱: وزن و تجزیه در دستگاه محورهای موازی و عمود بر سطح شیب‌دار',
          en: 'Step 1: Weight components perpendicular and parallel to the incline',
          latex: 'W = 50\\times 9.81 = 490.5\\;\\text{N},\\quad N = 490.5\\cos 25^\\circ = 444.54\\;\\text{N},\\quad W_\\parallel = 490.5\\sin 25^\\circ = 207.29\\;\\text{N}',
        },
        {
          fa: 'گام ۲: حداکثر اصطکاک ایستایی و مقایسه با مؤلفه رانشی وزن',
          en: 'Step 2: Compare maximum static friction with downhill weight component',
          latex: 'F_{s,\\max} = 0.35 \\times 444.54 = 155.59\\;\\text{N} < W_\\parallel = 207.29\\;\\text{N}\\;(\\text{slip})',
        },
        {
          fa: 'گام ۳: حداقل نیروی موازی سطح رو به بالا (P_min) برای جلوگیری از سر خوردن',
          en: 'Step 3: Minimum uphill parallel force P_min to prevent sliding',
          latex: 'P_{\\min} = W_\\parallel - F_{s,\\max} = 207.29 - 155.59 = 51.70\\;\\text{N}',
        },
      ],
      answerFa: 'بلوک بدون نیروی کمکی سر می‌خورد (θ=25° > φ_s=19.29°) و حداقل نیروی لازم برای مهار آن P_min = 51.70 N رو به بالاست.',
      answerEn: 'Without assistance the block slides down (θ = 25° > φ_s = 19.29°); minimum uphill pull P_min = 51.70 N.',
    },
    diagramType: 'friction_incline_wedge',
    diagramCaptionFa: 'شکل ۷: نمودار جسم آزاد بلوک روی سطح شیب‌دار θ با وزن W، عکس‌العمل عمودی N، اصطکاک f و نیروی کشش P',
    diagramCaptionEn: 'Fig. 7: FBD of a block on incline θ showing W, normal N, friction f, and uphill pull P.',
    commonMistakesFa: [
      'فرض همیشگی N = W بدون لحاظ کردن شیب سطح (cosθ) یا مؤلفه قائم نیروی خارجی.',
      'قرار دادن f = μ_s N در زمانی که سیستم هنوز در تعادل ساکن و زیر آستانه لغزش است.',
    ],
    commonMistakesEn: [
      'Assuming N = W automatically even on inclined planes or under vertical force components.',
      'Setting f = μ_s N when the body is well below impending motion.',
    ],
    practicalNotesFa: [
      'در کنترل پایداری دیوارهای حائل بتنی معمولاً ضریب اصطکاک بتن روی خاک دانه‌ای برابر tan(2φ/3) تا tan(φ) در نظر گرفته و ضریب اطمینان حداقل ۱.۵ طبق ضوابط ژئوتکنیکی کنترل می‌شود.',
    ],
    practicalNotesEn: [
      'Civil sliding checks on retaining walls apply an explicit factor of safety (typically FS ≥ 1.5 per applicable geotechnical design code).',
    ],
    exercises: [
      {
        id: 'st107_ex1',
        questionFa: 'صندوقی با وزن W = 400 N روی کف افقی بتن با ضریب اصطکاک ایستایی μ_s = 0.40 قرار دارد. اگر نیروی افقی ۱۵۰ نیوتن به آن وارد شود، آیا صندوق حرکت می‌کند و نیروی اصطکاک واقعی چقدر است؟',
        questionEn: 'A 400 N crate rests on a flat concrete floor with μ_s = 0.40. If pulled horizontally by 150 N, does it slide, and what is f?',
        solutionFa: 'N = 400 N، پس حداکثر اصطکاک ایستایی F_s,max = 0.40 × 400 = 160 N است. چون 150 N < 160 N، صندوق ساکن می‌ماند و نیروی اصطکاک واقعی دقیقاً برابر f = 150 N است (نه 160 N!).',
        solutionEn: 'F_s,max = 0.40 × 400 = 160 N. Since 150 N < 160 N, the crate stays at rest and actual friction f = 150 N.',
        solutionLatex: 'F_{s,\\max} = 160\\;\\text{N} > 150\\;\\text{N} \\implies f_{\\text{actual}} = 150\\;\\text{N}',
      },
    ],
    summaryFa: 'اصطکاک خشک تا آستانه μ_s N خودش را با معادلات تعادل تطبیق می‌دهد؛ برای حرکت جسم یا پایداری سازه‌های متکی بر خاک/بتن همواره هر دو حالت لغزش و واژگونی کنترل می‌شوند.',
    summaryEn: 'Dry friction adapts to satisfy equilibrium up to μ_s N; rigid blocks must be checked for both impending slipping and tipping.',
    references: [
      'R. C. Hibbeler, Engineering Mechanics: Statics (Ch. 8: Friction)',
      'Beer & Johnston, Vector Mechanics for Engineers: Statics (Ch. 8)',
    ],
    recommendedCalcId: 'statics_lab',
    recommendedStaticsMode: 'friction',
  },
  ...FAC01_STATICS_LESSONS_PART2,
};
