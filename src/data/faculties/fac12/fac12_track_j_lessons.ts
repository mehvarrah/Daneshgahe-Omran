/**
 * Faculty 12 — Track J: Scientific Computing & Engineering Programming (مسیر J: محاسبات علمی و برنامه‌نویسی ریاضی)
 * Covers all 9 Track J topics across 4 full standard university lessons:
 * - f12_j1 (MATH-J1): Algorithmic Thinking & Tool Selection for Civil Engineering
 * - f12_j2 (MATH-J2): Matrix Computations & Scientific Plotting in MATLAB / GNU Octave
 * - f12_j3 (MATH-J3): Scientific Python for Civil Engineers: NumPy, SciPy, SymPy & Matplotlib
 * - f12_j4 (MATH-J4): Numerical Analysis, Verification, Unit Checks & Reproducible Documentation
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اسکریپت‌ها، مقادیر عددی و سناریوهای این درس «داده آموزشی فرضی» برای آموزش برنامه‌نویسی علمی و محاسبات بازتولیدپذیر عمران هستند و جایگزین کنترل آیین‌نامه‌ای پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Scripts, numerical values, and presets are hypothetical educational examples for teaching scientific civil computing and do not replace official code design verification.';

export const FAC12_TRACK_J_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-J1: Algorithmic Thinking & Tool Selection
  // =========================================================================
  f12_j1: {
    subtopicId: 'f12_j1',
    facultyId: 'fac12',
    code: 'MATH-J1',
    titleFa: 'تفکر الگوریتمی و انتخاب ابزار محاسباتی متناسب با مسئله عمران',
    titleEn: 'Algorithmic Thinking & Tool Selection for Civil Engineering',
    prerequisitesFa: ['تبدیل واحدها و تحلیل ابعادی (درس MATH-A4)'],
    prerequisitesEn: ['Units, Dimensional Analysis & Estimation (MATH-A4)'],
    learningObjectivesFa: [
      'تجزیه یک مسئله مهندسی عمران (طراحی تیر، کنترل هیدرولیک، برآورد نشست) به ورودی‌های واحددار، الگوریتم گام‌به‌گام (شبه‌کد) و خروجی قابل آزمون.',
      'به‌کارگیری «نردبان انتخاب ابزار» (حل دستی $\\to$ صفحه‌گسترده $\\to$ اسکریپت Octave/Python $\\to$ نرم‌افزار تخصصی FEM) بدون وابستگی کورکورانه.',
      'طراحی موارد آزمون (Test Cases) شامل حالات مرزی و کنترل ابعادی پیش از نوشتن کد نهایی.',
    ],
    learningObjectivesEn: [
      'Decompose civil engineering problems into unit-annotated inputs, modular pseudocode, and testable outputs.',
      'Apply the computational tool ladder (hand check -> spreadsheet -> Octave/Python -> FEM) without over-engineering.',
      'Design boundary test cases and dimensional audits before writing production scripts.',
    ],
    introductionFa:
      'هدف یادگیری برنامه‌نویسی در مهندسی عمران، تبدیل شدن به برنامه‌نویس اپلیکیشن نیست؛ هدف این است که **تکرارهای خطاپذیر دستی را به الگوریتم‌های شفاف، سریع و قابل ممیزی تبدیل کنید**. مهندس حرفه‌ای می‌داند کی یک تخمین دستی ۵دقیقه‌ای کافی است، کی یک جدول صفحه‌گسترده مناسب است، کی باید یک اسکریپت ۳۰خطی در GNU Octave یا Python نوشت و کی زمان ورود به نرم‌افزارهای سه‌بعدی اجزای محدود است.',
    introductionEn:
      'Scientific computing in civil engineering is about turning error-prone manual repetition into transparent, auditable algorithms—and knowing precisely when a 5-minute hand check, spreadsheet, script, or full 3D FEM suite is the right tool.',
    conceptualExplanationFa: [
      '۱. چهار رکن تفکر الگوریتمی: (الف) **تجزیه** مسئله بزرگ به توابع کوچک و تک‌وظیفه (مثلاً تابع محاسبه ممان اینرسی، تابع برش، تابع کنترل خیز)؛ (ب) **انتزاع** و جداسازی داده‌های ورودی از منطق محاسبه؛ (ج) **الگوی تکرار و شرط** (حلقه‌ها برای تکرار مقاطع یا گام‌های زمانی و شرط‌ها برای بندهای آیین‌نامه‌ای)؛ (د) **تست‌پذیری** هر تابع با یک عدد معلوم دستی.',
      '۲. نردبان انتخاب ابزار محاسباتی: هر پله جایگاه خود را دارد: (۱) **حل دستی و تخمین** برای فهم فیزیک و کنترل مرتبه بزرگی؛ (۲) **صفحه‌گسترده** برای جداول تکراری کوتاه و متره؛ (۳) **اسکریپت Octave/Python** برای ماتریس‌ها، حلقه‌های تکرار، حل ODE، پردازش هزاران ردیف داده آزمایشگاهی و نمودار علمی؛ (۴) **نرم‌افزار FEM تجاری** برای هندسه‌های سه‌بعدی پیچیده.',
      '۳. پرهیز از وابستگی غیرضروری و «کد جعبه‌سیاه»: استفاده از نرم‌افزار پیچیده برای یک تیر ساده دو‌سر‌مفصل، یا ساخت فایل اکسل پر از فرمول‌های تودرتوی بدون برچسب واحد، هر دو منبع خطاهای پرهزینه کارگاهی هستند.',
      '۴. شبه‌کد استاندارد مهندسی: پیش از کدنویسی، قرارداد ورودی (نام، نماد، واحد SI و دامنه مجاز فیزیکی مثل $L > 0, E > 0$) و گام‌های منطقی را در ۱۰ خط شبه‌کد بنویسید.',
    ],
    conceptualExplanationEn: [
      '1. Four pillars of algorithmic thinking: modular decomposition, separating data from logic, structured loops/conditionals, and unit-level testability.',
      '2. Tool selection ladder: hand estimation -> spreadsheet -> Octave/Python scripts -> 3D FEM suites, each matched to problem complexity.',
      '3. Avoiding black-box dependency: never use heavy 3D software for a simple beam, and never trust unverified nested spreadsheet formulas.',
      '4. Engineering pseudocode: explicitly list SI units, physical bounds ($L > 0, E > 0$), and test cases before coding.',
    ],
    definitions: [
      {
        termFa: 'شبه‌کد (Pseudocode)',
        termEn: 'Pseudocode',
        defFa: 'توصیف شفاف و ساخت‌یافته گام‌های یک الگوریتم به زبان نزدیک به انسان و ریاضی، مستقل از قواعد نحوی یک زبان برنامه‌نویسی خاص.',
        defEn: 'Structured, language-independent description of an algorithm’s inputs, logic, and outputs prior to coding.',
      },
      {
        termFa: 'نگهبان ورودی فیزیکی (Input Guard / Assertion)',
        termEn: 'Physical Input Guard / Assertion',
        defFa: 'بررسی خودکار در ابتدای کد برای جلوگیری از ورود مقادیر غیرفیزیکی (مانند مدول الاستیسیته منفی، طول صفر یا تخلخل بزرگ‌تر از ۱).',
        defEn: 'Automatic runtime checks rejecting non-physical inputs such as negative stiffness, zero span, or porosity $> 1$.',
      },
    ],
    formulas: [
      {
        nameFa: 'معماری سه‌مرحله‌ای یک تابع مهندسی قابل آزمون',
        nameEn: 'Testable Engineering Function Contract',
        latex: '\\text{Input (SI, bounds)} \\;\\longrightarrow\\; \\text{Pure Math Kernel} \\;\\longrightarrow\\; \\text{Output + Residual/Unit Check}',
        symbolsFa: 'جداسازی هسته ریاضی خالص از ورودی/خروجی، امکان تست خودکار با مثال‌های تحلیلی را فراهم می‌کند.',
        symbolsEn: 'Decoupling pure math kernels from I/O enables fast automated verification against closed-form benchmarks.',
      },
    ],
    units: [
      { quantityFa: 'سیستم یکپارچه واحدها در کد', quantityEn: 'Consistent Internal SI Units', siUnit: 'N, m, s (or kN, m, s)', noteFa: 'تمام تبدیل واحدها فقط در مرز ورودی و خروجی انجام شود', noteEn: 'Convert units exclusively at I/O boundaries; keep kernel strictly consistent' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تبدیل کنترل تیر ساده به شبه‌کد و جدول آزمون مرزی',
      titleEn: 'Worked Example (Hypothetical): Turning Simple Beam Design into Pseudocode & Test Cases',
      givenFa: 'می‌خواهیم الگوریتمی برای محاسبه بیشینه لنگر $M_{\\max}$, تنش خمشی $\\sigma_{\\max}$ و نسبت خیز $\\delta_{\\max}/L$ یک تیر مستطیلی دو‌سر‌مفصل تحت بار گسترده $w$ (داده آموزشی فرضی) طراحی کنیم. شبه‌کد و دو آزمون مرزی آن را بنویسید.',
      givenEn: 'Design pseudocode and two boundary tests for a simply supported rectangular beam under uniform load $w$ computing $M_{\\max}$, $\\sigma_{\\max}$, and $\\delta_{\\max}/L$ (hypothetical).',
      steps: [
        {
          fa: 'گام ۱ — قرارداد ورودی با واحد SI یکسان و نگهبان فیزیکی: ورودی‌ها $L\\,(\\text{m}), b\\,(\\text{m}), h\\,(\\text{m}), E\\,(\\text{Pa}), w\\,(\\text{N/m})$ با شرط اکیداً مثبت بودن همه پارامترها.',
          en: 'Step 1 — SI input contract & guards: $L, b, h$ in m, $E$ in Pa, $w$ in N/m, asserting all strictly $> 0$.',
        },
        {
          fa: 'گام ۲ — هسته ریاضی خالص (بدون تبدیل واحد پنهان):',
          en: 'Step 2 — Pure math kernel (no hidden unit factors):',
          latex: 'I = \\frac{b h^3}{12}, \\quad M_{\\max} = \\frac{w L^2}{8}, \\quad \\sigma_{\\max} = \\frac{M_{\\max}(h/2)}{I}, \\quad \\delta_{\\max} = \\frac{5 w L^4}{384 E I}',
        },
        {
          fa: 'گام ۳ — طراحی ۲ آزمون مرزی: (آزمون ۱) $w = 0 \\Rightarrow M = \\sigma = \\delta = 0$؛ (آزمون ۲) دو برابر کردن $h$ باید $I$ را $8\\times$، $\\sigma$ را $4\\times$ کمتر و $\\delta$ را $8\\times$ کمتر کند.',
          en: 'Step 3 — Boundary tests: (Test 1) $w=0 \\Rightarrow M=\\sigma=\\delta=0$; (Test 2) doubling $h$ must scale $I$ by $8\\times$, $\\sigma$ by $1/4$, and $\\delta$ by $1/8$.',
        },
      ],
      answerFa: 'با همین ۳ گام، یک الگوریتم شفاف، عاری از خطای واحد ($\\text{kN}$ در برابر $\\text{N}$) و آماده پیاده‌سازی در Octave یا Python به دست می‌آید.',
      answerEn: 'This produces a clean, unit-safe, scaling-verified algorithm ready for Octave or Python implementation.',
    },
    diagramType: 'math_j_algorithm_tools',
    diagramCaptionFa: 'نردبان انتخاب ابزار محاسباتی در مهندسی عمران: از تخمین دستی تا مدل FEM سه‌بعدی با حفظ کنترل دستی در همه سطوح.',
    diagramCaptionEn: 'Civil computational tool selection ladder from hand checks to 3D FEM, keeping engineering verification at every rung.',
    commonMistakesFa: [
      'مخلوط کردن واحدهای $\\text{mm}$، $\\text{m}$، $\\text{MPa}$ و $\\text{kN}$ در میانه فرمول‌ها با ضرایب جادویی ($10^6$ یا $10^{-3}$) بدون توضیح و ایجاد خطای $1000$برابری.',
      'نوشتن یک اسکریپت ۲۰۰خطی یکپارچه بدون شکستن به توابع کوچک قابل آزمون.',
    ],
    commonMistakesEn: [
      'Mixing mm, m, MPa, and kN mid-formula via undocumented magic factors ($10^6$, $10^{-3}$), risking 1000x errors.',
      'Writing monolithic 200-line scripts without modular testable functions.',
    ],
    practicalNotesFa: [
      'قاعده طلایی: اگر کاری را بیش از ۳ بار در پروژه تکرار می‌کنید (مانند چک کردن ۵۰ مقطع ستون یا ۲۰ پرونده آزمایش خاک)، یک اسکریپت ۳۰خطی با تست خودکار بنویسید.',
      'همیشه نام متغیرها را شامل واحد کنید (مثلاً `L_m`, `E_Pa`, `w_N_per_m`) تا خواننده و خودتان ۶ ماه بعد دچار اشتباه واحد نشوید.',
    ],
    practicalNotesEn: [
      'Rule of thumb: automate any calculation repeated more than 3 times using a short tested script.',
      'Encode units directly in variable names (`L_m`, `E_Pa`, `w_N_per_m`) to eliminate ambiguity.',
    ],
    exercises: [
      {
        id: 'ex_j1_1',
        questionFa: 'برای تحلیل ۱۰٬۰۰۰ ردیف داده شتاب‌نگاشت زلزله و محاسبه طیف پاسخ، کدام پله از نردبان ابزار (حل دستی، اکسل، اسکریپت Python/Octave یا FEM سه‌بعدی) مناسب‌ترین است و چرا؟',
        questionEn: 'For processing 10,000 accelerogram rows and computing a response spectrum, which tool rung is optimal and why?',
        solutionFa: 'اسکریپت علمی (Python یا GNU Octave) بهترین گزینه است؛ چون پردازش برداری و حلقه‌های عددی را در کسری از ثانیه، بدون خطای کپی‌کردن سلول‌های اکسل و با قابلیت بازتولید کامل انجام می‌دهد.',
        solutionEn: 'A scientific script (Python or GNU Octave) handles vectorized arrays and ODE integration in milliseconds without fragile spreadsheet copy-paste errors.',
      },
    ],
    summaryFa:
      'تفکر الگوریتمی و انتخاب ابزار متناسب، مهندس عمران را از وابستگی کورکورانه به نرم‌افزار نجات داده و محاسبات را به فرآیندی ماژولار، واحددار و قابل آزمون تبدیل می‌کند.',
    summaryEn:
      'Algorithmic decomposition and right-sized tool selection turn civil calculations into modular, unit-safe, verifiable engineering workflows.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapter 2 (Programming & Software)',
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford, 2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'ode_numeric_lab',
      physicalInterpretationFa:
        'آزمون‌های مقیاس‌گذاری (مثل دو برابر کردن ارتفاع تیر و انتظار کاهش ۸برابری خیز) همان بررسی قوانین فیزیکی مکانیک درون کد هستند.',
      physicalInterpretationEn:
        'Scaling tests (doubling beam depth must cut deflection 8x) directly verify physical laws inside your code.',
      tieredExercises: [
        {
          id: 'te_j1_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'بهترین روش جلوگیری از خطای واحد در اسکریپت‌های مهندسی عمران چیست؟',
          questionEn: 'What is the cleanest way to prevent unit errors in civil scripts?',
          optionsFa: [
            'تبدیل تمام ورودی‌ها به یک دستگاه یکپارچه (مثلاً N و m) در مرز ورودی و درج واحد در نام متغیرها',
            'اعمال ضرایب دستی ۱۰۰۰ و ۱۰۰۰۰۰۰ در هر خط کد به‌صورت جداگانه',
            'حذف واحدها و نوشتن اعداد بی‌نام در کل کد',
            'اجرای کد بدون تست و اعتماد به خروجی اول',
          ],
          optionsEn: [
            'Converting all inputs to one consistent SI base (N, m, s) at I/O boundaries and naming variables with units',
            'Multiplying by ad-hoc 1000 / 1e6 factors inside every equation line',
            'Omitting units altogether',
            'Trusting the first numerical output without checks',
          ],
          correctIndex: 0,
          solutionFa: 'یکپارچه‌سازی واحد در مرز ورودی/خروجی و نام‌گذاری شفاف متغیرها (`L_m`, `fc_Pa`) خطای ضرایب پراکنده را حذف می‌کند.',
          solutionEn: 'Normalizing units at I/O boundaries and encoding units in variable names eliminates scattered conversion bugs.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_software_workflows',
          labelFa: 'جریان کار حرفه‌ای نرم‌افزارهای مهندسی سازه (fac02)',
          labelEn: 'Professional Structural Software Workflows (fac02)',
          relationFa: 'انتقال تفکر الگوریتمی به مدیریت مدل‌ها و گزارش‌های نرم‌افزاری',
          relationEn: 'Applying algorithmic workflow discipline to engineering software suites',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_j1_1',
          category: 'conceptual',
          frontFa: 'چهار پله نردبان انتخاب ابزار محاسباتی عمران کدام‌اند؟',
          frontEn: 'What are the four rungs of the civil computational tool ladder?',
          backFa: '۱. حل دستی و تخمین ← ۲. صفحه‌گسترده ← ۳. اسکریپت علمی (Octave/Python) ← ۴. نرم‌افزار FEM تخصصی.',
          backEn: '1. Hand check -> 2. Spreadsheet -> 3. Scientific script (Octave/Python) -> 4. Commercial FEM suite.',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 20, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-J2: MATLAB & GNU Octave Matrix Computations & Scientific Plotting
  // =========================================================================
  f12_j2: {
    subtopicId: 'f12_j2',
    facultyId: 'fac12',
    code: 'MATH-J2',
    titleFa: 'محاسبات ماتریسی و ترسیم نمودار علمی با MATLAB و GNU Octave',
    titleEn: 'Matrix Computations & Scientific Plotting in MATLAB / GNU Octave',
    prerequisitesFa: [
      'تفکر الگوریتمی (درس MATH-J1)',
      'حذف گاوسی و جبر ماتریسی (درس MATH-D2)',
    ],
    prerequisitesEn: [
      'Algorithmic Thinking (MATH-J1)',
      'Gaussian Elimination & Matrices (MATH-D2)',
    ],
    learningObjectivesFa: [
      'بکارگیری نحو مشترک MATLAB و نرم‌افزار آزاد و رایگان GNU Octave برای تعریف ماتریس‌ها، عملگرهای عنصربه‌عنصر (`.*`, `.^`) و حل سریع `u = K \\ F`.',
      'نوشتن اسکریپت کوتاه حلگر استاتیکی و مودال (`[V, D] = eig(K, M)`) برای قاب برشی و خرپای دوبعدی.',
      'ترسیم نمودارهای علمی استاندارد (نمودار برش/لنگر و پاسخ فرکانسی) با برچسب محور، واحد SI، شبکه (grid) و راهنما (legend).',
    ],
    learningObjectivesEn: [
      'Use shared MATLAB / free GNU Octave syntax for matrix algebra, elementwise operators (`.*`, `.^`), and backslash linear solve `u = K \\ F`.',
      'Write concise 20-line scripts for 2D structural stiffness and modal eigenanalysis (`[V, D] = eig(K, M)`).',
      'Generate publication-ready plots (shear/moment diagrams, spectra) with SI-unit labels, grids, and legends.',
    ],
    introductionFa:
      'زبان ماتریسی MATLAB و همتای کاملاً رایگان و متن‌باز آن **GNU Octave** به‌طور اختصاصی برای مهندسان طراحی شده‌اند تا فرمول‌های جبر خطی و دینامیک سازه را تقریباً عیناً همان‌گونه که روی تخته می‌نویسیم اجرا کنند. دستور تک‌خطی `u = K \\ F` به‌طور هوشمند تقارن، مثبت‌معین بودن و تنک‌بودن ماتریس سختی را تشخیص داده و بهترین الگوریتم (چولسکی یا LU) را اجرا می‌کند.',
    introductionEn:
      'MATLAB and its free open-source counterpart GNU Octave let civil engineers write matrix equations nearly verbatim. A single line `u = K \\ F` automatically detects symmetry, positive definiteness, or sparsity and selects the optimal solver.',
    conceptualExplanationFa: [
      '۱. تفاوت حیاتی `*` با `.*`: در Octave/MATLAB عملگر `*` ضرب ماتریسی است و `.*`، `./` و `.^` عملیات عنصربه‌عنصر روی بردارها هستند. برای رسم نمودار لنگر تیر $M(x) = \\frac{w}{2}(Lx - x^2)$ روی بردار `x = linspace(0, L, 200)` حتماً باید از `x.^2` استفاده کنید تا برداری و بدون حلقه `for` اجرا شود.',
      '۲. عملگر طلایی بک‌اسلش (`K \\ F`) به جای `inv(K) * F`: دستور `u = K \\ F` دستگاه خطی را بدون محاسبه معکوس صریح حل می‌کند؛ هم سریع‌تر است و هم در ماتریس‌های بدشرط دقت بسیار بالاتری دارد. همچنین با `cond(K)` عدد شرطی ماتریس سختی را در یک خط کنترل می‌کنید.',
      '۳. تحلیل مودال در ۲ خط: با `[Phi, Lam] = eig(K, M)` تمام شکل‌مودها و مجذور فرکانس‌های طبیعی $\\omega_i^2$ یک ساختمان چندطبقه محاسبه و با `T = 2*pi ./ sqrt(diag(Lam))` پریودهای ارتعاش استخراج می‌شوند.',
      '۴. استاندارد نمودار علمی مهندسی: یک نمودار بدون `xlabel`، `ylabel` (شامل واحد SI)، `title`، `grid on` و `legend` در گزارش مهندسی ناقص است. استفاده از `subplot` امکان نمایش هم‌زمان دیاگرام برش $V(x)$ و لنگر $M(x)$ زیر یکدیگر را می‌دهد.',
    ],
    conceptualExplanationEn: [
      '1. Matrix vs. elementwise operators: `*` is matrix product, while `.*`, `./`, `.^` act elementwise on vectors like `x = linspace(0, L, 200)` for fast vectorized evaluation.',
      '2. Backslash `u = K \\ F` over `inv(K) * F`: faster, more accurate, and sparsity-aware; check conditioning via `cond(K)`.',
      '3. Two-line modal analysis: `[Phi, Lam] = eig(K, M)` followed by `T = 2*pi ./ sqrt(diag(Lam))`.',
      '4. Scientific plotting standards: always include SI-labeled axes, title, grid, and legends (`subplot` for aligned $V(x)$ and $M(x)$).',
    ],
    definitions: [
      {
        termFa: 'برداری‌سازی (Vectorization)',
        termEn: 'Vectorization',
        defFa: 'انجام عملیات ریاضی روی کل یک بردار یا ماتریس به‌طور یکجا (مانند `M = w/2 * (L*x - x.^2)`) به‌جای نوشتن حلقه‌های `for` کند و طولانی.',
        defEn: 'Executing array operations natively across entire vectors/matrices instead of slow element-by-element loops.',
      },
      {
        termFa: 'عملگر بک‌اسلش (`A \\ b`)',
        termEn: 'Backslash Linear Solver (`A \\ b`)',
        defFa: 'عملگر هوشمند حل دستگاه خطی در MATLAB/Octave که بهترین تجزیه (چولسکی، LU یا QR کمترین مربعات) را خودکار انتخاب می‌کند.',
        defEn: 'Intelligent linear solver operator choosing Cholesky, LU, or QR automatically based on matrix structure.',
      },
    ],
    formulas: [
      {
        nameFa: 'الگوی اسکریپت استاتیکی و مودال قاب برشی ۲طبقه در Octave/MATLAB',
        nameEn: '2-Story Shear Building Static & Modal Script Pattern',
        latex: '\\mathbf{K}\\mathbf{u} = \\mathbf{F} \\;\\mapsto\\; \\texttt{u = K \\textbackslash F}, \\qquad \\mathbf{K}\\boldsymbol{\\phi} = \\omega^2 \\mathbf{M}\\boldsymbol{\\phi} \\;\\mapsto\\; \\texttt{[V, D] = eig(K, M)}',
        symbolsFa: '`K`: ماتریس سختی ($\\text{kN/m}$)؛ `M`: ماتریس جرم ($\\text{t}$)؛ `cond(K)`: عدد شرطی برای کنترل دقت.',
        symbolsEn: '`K`: stiffness matrix ($\\text{kN/m}$); `M`: mass matrix ($\\text{t}$); `cond(K)`: condition number audit.',
      },
    ],
    units: [
      { quantityFa: 'سختی و جرم در اسکریپت دینامیکی', quantityEn: 'Stiffness & Mass in Modal Scripts', siUnit: 'kN/m and t (10^3 kg)', noteFa: 'توجه: $1\\,\\text{kN} / 1\\,\\text{t} = 1\\,\\text{m/s}^2$ پس $\\omega = \\sqrt{k/m}$ مستقیماً برحسب $\\text{rad/s}$ درمی‌آید!', noteEn: 'Consistent pair: $1\\,\\text{kN}/1\\,\\text{t} = 1\\,\\text{m/s}^2$, so $\\omega = \\sqrt{k/m}$ is directly in $\\text{rad/s}$!' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): اسکریپت ۱۵خطی تحلیل استاتیکی و مودال ساختمان ۲طبقه در GNU Octave',
      titleEn: 'Worked Example (Hypothetical): 15-Line Static & Modal 2-Story Building Script in GNU Octave',
      givenFa: 'یک ساختمان برشی ۲طبقه (داده آموزشی فرضی) با $m_1 = m_2 = 100\\,\\text{t}$، $k_1 = 40{,}000\\,\\text{kN/m}$، $k_2 = 20{,}000\\,\\text{kN/m}$ و بار جانبی $\\mathbf{F} = [100, 200]^T\\,\\text{kN}$ را در Octave/MATLAB مدل کنید و جابه‌جایی، عدد شرطی و پریود مود اول را بیابید.',
      givenEn: 'Model a 2-story shear building ($m_1=m_2=100\\,\\text{t}$, $k_1=40000$, $k_2=20000\\,\\text{kN/m}$, $F=[100,200]^T\\,\\text{kN}$, hypothetical) in Octave/MATLAB to obtain displacements, $\\kappa(K)$, and fundamental period $T_1$.',
      steps: [
        {
          fa: 'گام ۱ — تعریف ماتریس‌ها و حل استاتیکی با بک‌اسلش و کنترل باقیمانده: `K = [60000, -20000; -20000, 20000]; M = diag([100, 100]); F = [100; 200]; u = K \\ F; res = norm(K*u - F);`',
          en: 'Step 1 — Assemble matrices, solve with backslash, and check residual: `K = [60000, -20000; -20000, 20000]; M = diag([100, 100]); F = [100; 200]; u = K \\ F;`',
          latex: '\\mathbf{u} = \\mathbf{K}^{-1}\\mathbf{F} = \\begin{bmatrix} 0.0075 \\\\ 0.0175 \\end{bmatrix}\\,\\text{m} = \\begin{bmatrix} 7.5 \\\\ 17.5 \\end{bmatrix}\\,\\text{mm}',
        },
        {
          fa: 'گام ۲ — کنترل عدد شرطی و تحلیل مودال: `kappa = cond(K); [Phi, Lam] = eig(K, M); omega = sqrt(diag(Lam)); T = 2*pi ./ omega;`',
          en: 'Step 2 — Conditioning and modal periods: `kappa = cond(K); [Phi, Lam] = eig(K, M); T = 2*pi ./ sqrt(diag(Lam));`',
          latex: '\\omega_1 \\approx 10.824\\,\\text{rad/s} \\Rightarrow T_1 \\approx 0.580\\,\\text{s}, \\qquad \\omega_2 \\approx 26.131\\,\\text{rad/s} \\Rightarrow T_2 \\approx 0.240\\,\\text{s}',
        },
        {
          fa: 'گام ۳ — راستی‌آزمایی دستی سریع: مجموع عکس‌العمل پایه $k_1 u_1 = 40000 \\times 0.0075 = 300\\,\\text{kN}$ دقیقاً برابر مجموع بار جانبی $100 + 200 = 300\\,\\text{kN}$ است!',
          en: 'Step 3 — Hand equilibrium check: base shear $k_1 u_1 = 40000 \\times 0.0075 = 300\\,\\text{kN} = F_1 + F_2$.',
        },
      ],
      answerFa: 'جابه‌جایی طبقات $7.5\\,\\text{mm}$ و $17.5\\,\\text{mm}$، عدد شرطی $\\kappa_2(\\mathbf{K}) \\approx 5.83$ (بسیار خوش‌شرط) و پریود مود اول $T_1 \\approx 0.580\\,\\text{s}$ است.',
      answerEn: 'Story displacements are $7.5\\,\\text{mm}$ and $17.5\\,\\text{mm}$, $\\kappa_2(\\mathbf{K}) \\approx 5.83$ (well-conditioned), and $T_1 \\approx 0.580\\,\\text{s}$.',
    },
    diagramType: 'math_j_scientific_stack',
    diagramCaptionFa: 'سمت چپ: هسته محاسبات ماتریسی و مودال در GNU Octave/MATLAB با دستورات کوتاه برداری.',
    diagramCaptionEn: 'Left: concise vectorized matrix and modal workflow in GNU Octave / MATLAB.',
    commonMistakesFa: [
      'فراموش کردن نقطه در ضرب و توان برداری (`x^2` به‌جای `x.^2`) که باعث خطای ابعاد ماتریس می‌شود.',
      'نوشتن `inv(K) * F` به‌جای `K \\ F` در سیستم‌های بزرگ.',
      'فراموش کردن سمی‌کالن (`;`) انتهای خط در تعریف بردارهای بزرگ و چاپ شدن هزاران عدد در کنسول.',
    ],
    commonMistakesEn: [
      'Omitting the dot in elementwise vector operations (`x^2` instead of `x.^2`).',
      'Using `inv(K) * F` instead of `K \\ F`.',
      'Forgetting trailing semicolons (`;`) when creating large arrays.',
    ],
    practicalNotesFa: [
      'GNU Octave به‌طور رایگان روی ویندوز، لینوکس و مک نصب می‌شود و بیش از ۹۵٪ اسکریپت‌های ماتریسی و نموداری پایه MATLAB را بدون تغییر اجرا می‌کند.',
      'برای ماتریس‌های سختی بزرگ، از `sparse(i, j, v)` استفاده کنید تا حافظه تا ۱۰۰ برابر کمتر مصرف شود.',
    ],
    practicalNotesEn: [
      'GNU Octave is completely free and runs over 95% of core MATLAB matrix/plotting scripts unchanged.',
      'Use `sparse(i, j, v)` for large structural stiffness matrices to save up to 100x memory.',
    ],
    exercises: [
      {
        id: 'ex_j2_1',
        questionFa: 'در Octave/MATLAB برای محاسبه بردار $y = x^2 / (1 + x)$ روی `x = 0:0.1:5` کدام دستور صحیح است؟',
        questionEn: 'In Octave/MATLAB, how do you correctly evaluate $y = x^2 / (1 + x)$ on `x = 0:0.1:5`?',
        solutionFa: 'باید هر دو توان و تقسیم به‌صورت عنصربه‌عنصر با نقطه نوشته شوند: `y = (x.^2) ./ (1 + x);`.',
        solutionEn: 'Both power and division must be elementwise: `y = (x.^2) ./ (1 + x);`.',
      },
    ],
    summaryFa:
      'MATLAB و GNU Octave محیطی سریع و ماتریس‌محور برای پیاده‌سازی تحلیل سازه، تحلیل مودال و رسم نمودارهای علمی استاندارد در مهندسی عمران فراهم می‌کنند.',
    summaryEn:
      'MATLAB and free GNU Octave offer a concise, matrix-native environment for structural solves, modal analysis, and publication-grade engineering plots.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — MATLAB/Octave Workflows',
      'Golub & Van Loan, Matrix Computations (4th Ed., 2013)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'eigen_modal_lab',
      physicalInterpretationFa:
        'دستور `eig(K, M)` دقیقاً همان تعادل دینامیکی بین نیروی بازگرداننده الاستیک و نیروی اینرسی در ارتعاش آزاد بدون میرایی سازه را حل می‌کند.',
      physicalInterpretationEn:
        '`eig(K, M)` directly solves the dynamic balance between elastic restoring forces and inertial forces in undamped free vibration.',
      tieredExercises: [
        {
          id: 'te_j2_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'چرا در MATLAB/Octave دستور `u = K \\ F` به `u = inv(K) * F` ترجیح داده می‌شود؟',
          questionEn: 'Why is `u = K \\ F` preferred over `u = inv(K) * F` in MATLAB/Octave?',
          optionsFa: [
            'هم سریع‌تر است، هم دقیق‌تر است و هم از ساختار متقارن/تنک ماتریس سختی بهره می‌برد',
            'هیچ تفاوتی ندارند و فقط کوتاه‌تر است',
            'بک‌اسلش فقط برای ماتریس‌های ۲×۲ کار می‌کند',
            'دستور `inv` فقط روی بردارها کار می‌کند',
          ],
          optionsEn: [
            'It is faster, more numerically accurate, and exploits symmetry/sparsity automatically',
            'They are identical; backslash is merely shorter',
            'Backslash only works for 2x2 matrices',
            '`inv` only works on vectors',
          ],
          correctIndex: 0,
          solutionFa: 'عملگر `\\` از تجزیه مستقیم مناسب (چولسکی/LU تنک) استفاده می‌کند و از خطا و هزینه گزاف تشکیل وارون صریح می‌پرهیزد.',
          solutionEn: 'Backslash uses direct factorizations (Cholesky/sparse LU) without the error and cost of forming an explicit inverse.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_golub_4e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_matrix',
          labelFa: 'پیاده‌سازی تحلیل ماتریسی سازه (fac02)',
          labelEn: 'Matrix Structural Analysis Implementation (fac02)',
          relationFa: 'تبدیل فرمول‌بندی ماتریسی سازه به اسکریپت‌های قابل اجرا',
          relationEn: 'Translating matrix structural formulations into executable scripts',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_j2_1',
          category: 'comparison',
          frontFa: 'تفاوت `*` و `.*` در Octave/MATLAB چیست؟',
          frontEn: 'What is the difference between `*` and `.*` in Octave/MATLAB?',
          backFa: '`*` ضرب ماتریسی استاندارد است؛ `.*` ضرب درایه‌به‌درایه دو آرایه هم‌اندازه است.',
          backEn: '`*` is matrix multiplication; `.*` is element-by-element multiplication of equal-sized arrays.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-J3: Scientific Python (NumPy, SciPy, SymPy, Matplotlib)
  // =========================================================================
  f12_j3: {
    subtopicId: 'f12_j3',
    facultyId: 'fac12',
    code: 'MATH-J3',
    titleFa: 'پایتون علمی برای مهندسان عمران: NumPy، SciPy، SymPy و Matplotlib',
    titleEn: 'Scientific Python for Civil Engineers: NumPy, SciPy, SymPy & Matplotlib',
    prerequisitesFa: [
      'تفکر الگوریتمی (درس MATH-J1)',
      'ریشه‌یابی عددی (درس MATH-G2)',
    ],
    prerequisitesEn: [
      'Algorithmic Thinking (MATH-J1)',
      'Numerical Root-Finding (MATH-G2)',
    ],
    learningObjectivesFa: [
      'تفکیک نقش چهار کتابخانه اصلی پایتون علمی: NumPy (آرایه‌ها و جبر خطی)، SciPy (ریشه‌یابی، ODE، انتگرال و بهینه‌سازی)، SymPy (مشتق و انتگرال نمادین) و Matplotlib (نمودار علمی).',
      'پیاده‌سازی حلگر ریشه (`scipy.optimize.brentq`) و حلگر ODE (`scipy.integrate.solve_ivp`) برای مسائل هیدرولیک و دینامیک.',
      'بهره‌گیری از SymPy برای راستی‌آزمایی نمادین فرمول‌های مشتق، انتگرال تیر و ژاکوبین پیش از کدنویسی عددی.',
    ],
    learningObjectivesEn: [
      'Distinguish the four core Python libraries: NumPy (arrays/linear algebra), SciPy (solvers/ODE/optimization), SymPy (symbolic checks), and Matplotlib (plots).',
      'Apply `scipy.optimize.brentq` and `scipy.integrate.solve_ivp` to hydraulic and dynamic civil problems.',
      'Use SymPy to symbolically verify beam integrals, derivatives, and Jacobians before numerical coding.',
    ],
    introductionFa:
      'پایتون علمی (Scientific Python) امروز زبان مشترک پژوهشگران و مهندسان محاسب عمران در سراسر جهان است: کاملاً رایگان است، مستقیم با OpenSeesPy (تحلیل سازه)، داده‌های GIS، آزمایشگاه بتن/خاک و یادگیری ماشین متصل می‌شود و اکوسیستم چهارگانه **NumPy + SciPy + SymPy + Matplotlib** تمام نیازهای ریاضی شما از جبر خطی تا PDE و مونت‌کارلو را پوشش می‌دهد.',
    introductionEn:
      'Scientific Python is the open-source lingua franca of modern civil engineering, connecting seamlessly with OpenSeesPy, GIS, lab datasets, and structural simulations through the four-pillar stack: NumPy, SciPy, SymPy, and Matplotlib.',
    conceptualExplanationFa: [
      '۱. NumPy (`import numpy as np`): موتور آرایه‌های چندبعدی سریع (نوشته‌شده به C). نکته کلیدی برای مهاجران از MATLAB: در NumPy عملگر `*` ضرب **عنصربه‌عنصر** است و عملگر **`@`** ضرب ماتریسی (`K @ u`)! حل دستگاه خطی با `np.linalg.solve(K, F)` و عدد شرطی با `np.linalg.cond(K)` انجام می‌شود.',
      '۲. SciPy (`scipy.optimize`, `scipy.integrate`, `scipy.linalg`): جعبه ابزار الگوریتم‌های عددی آزموده‌شده! `brentq` برای حل کلبروک-وایت و عمق نرمال، `solve_ivp(..., method="RK45")` برای حل ODEهای دینامیکی و مخازن، و `scipy.linalg.eigh(K, M)` برای تحلیل مودال ماتریس‌های متقارن.',
      '۳. SymPy (`import sympy as sp`): دستیار جبر نمادین شما! به جای اشتباه جبری در انتگرال‌گیری خط الاستیک تیر یا محاسبه مشتق معادله کلبروک-وایت، SymPy مشتق و انتگرال دقیق تحلیلی را به‌دست آورده و حتی آن را با `sp.lambdify` به تابع سریع NumPy تبدیل می‌کند.',
      '۴. Matplotlib (`import matplotlib.pyplot as plt`): رسم نمودارهای دو‌بعدی، منحنی‌های تراز (Contour) تنش یا نشت و ذخیره باکیفیت برداری (SVG/PDF) برای گزارش‌های مهندسی و مقالات دانشگاهی.',
    ],
    conceptualExplanationEn: [
      '1. NumPy: fast C-backed arrays. Crucial rule: `*` is elementwise, while `@` is matrix multiplication (`K @ u`); solve linear systems via `np.linalg.solve(K, F)`.',
      '2. SciPy: battle-tested numerical solvers—`brentq` for roots, `solve_ivp` (RK45/BDF) for ODEs, `scipy.linalg.eigh(K, M)` for symmetric modal problems.',
      '3. SymPy: exact symbolic differentiation/integration for beam equations and Jacobians, convertible to NumPy via `lambdify`.',
      '4. Matplotlib: vector-grade 2D/contour scientific charts for civil reports and publications.',
    ],
    definitions: [
      {
        termFa: 'عملگر ضرب ماتریسی `@` در پایتون',
        termEn: 'Python Matrix Multiplication Operator `@`',
        defFa: 'عملگر استاندارد پایتون (PEP 465) برای ضرب ماتریس در ماتریس یا ماتریس در بردار در NumPy؛ متفاوت از `*` که ضرب عنصربه‌عنصر است.',
        defEn: 'Standard matrix-product operator in Python/NumPy (`K @ u`), distinct from elementwise `*`.',
      },
      {
        termFa: 'حلگر تطبیقی گام `solve_ivp` (RK45)',
        termEn: 'Adaptive-Step ODE Solver `solve_ivp` (RK45)',
        defFa: 'حلگر پیش‌فرض ODE در SciPy (روش دورمند-پرینس) که گام زمانی $h$ را خودکار ریز یا درشت می‌کند تا خطا زیر تلرانس `rtol` و `atol` بماند.',
        defEn: 'SciPy’s default adaptive Dormand-Prince Runge-Kutta solver that automatically adjusts $h$ to satisfy `rtol`/`atol` tolerances.',
      },
    ],
    formulas: [
      {
        nameFa: 'نگاشت مفاهیم ریاضی عمران به توابع کلیدی پایتون علمی',
        nameEn: 'Mapping Civil Math Operations to Scientific Python',
        latex: '\\mathbf{K}\\mathbf{u}=\\mathbf{F} \\mapsto \\texttt{np.linalg.solve(K,F)}, \\quad f(x)=0 \\mapsto \\texttt{brentq}, \\quad y\'=f(t,y) \\mapsto \\texttt{solve\\_ivp}',
        symbolsFa: 'پیشنهاد استاندارد: برای مسائل سفت (Stiff) در `solve_ivp` از گزینه `method="Radau"` یا `"BDF"` استفاده کنید.',
        symbolsEn: 'Best practice: switch `solve_ivp` to `method="Radau"` or `"BDF"` for stiff ODE systems.',
      },
    ],
    units: [
      { quantityFa: 'تلرانس نسبی و مطلق حلگرهای SciPy', quantityEn: 'SciPy Solver Tolerances', siUnit: 'rtol: dimensionless / atol: state unit', noteFa: 'پیش‌فرض `rtol=1e-3, atol=1e-6`؛ برای محاسبات دقیق‌تر به `1e-8` کاهش دهید', noteEn: 'Defaults `rtol=1e-3, atol=1e-6`; tighten to `1e-8` for precision studies' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): محاسبه عمق نرمال کانال مستطیلی و راستی‌آزمایی با SciPy و SymPy',
      titleEn: 'Worked Example (Hypothetical): Rectangular Channel Normal Depth via SciPy & SymPy',
      givenFa: 'یک کانال بتنی مستطیلی (داده آموزشی فرضی) با عرض $b = 4\\,\\text{m}$، شیب کف $S_0 = 0.001$، زبری مانینگ $n = 0.015$ و دبی $Q = 12\\,\\text{m}^3/\\text{s}$ داریم. معادله مانینگ را برای پیاده‌سازی در `scipy.optimize.brentq` بنویسید و عمق نرمال $y_n$ را برآورد کنید.',
      givenEn: 'A concrete rectangular channel has $b = 4\\,\\text{m}$, $S_0 = 0.001$, $n = 0.015$, and $Q = 12\\,\\text{m}^3/\\text{s}$ (hypothetical). Formulate Manning’s equation for `scipy.optimize.brentq` and estimate $y_n$.',
      steps: [
        {
          fa: 'گام ۱ — نوشتن معادله مانینگ به شکل استاندارد $f(y) = 0$ با $A(y)=by$ و $R_h(y) = \\frac{by}{b+2y}$:',
          en: 'Step 1 — Write Manning’s equation as $f(y)=0$ with $A=by$ and $R_h = by/(b+2y)$:',
          latex: 'f(y) = \\frac{1}{n}\\,(b y)\\left(\\frac{b y}{b + 2y}\\right)^{2/3} S_0^{1/2} - Q = 0',
        },
        {
          fa: 'گام ۲ — انتخاب بازه مطمئن $[0.1, 10.0]\\,\\text{m}$ و فراخوانی `y_n = brentq(f, 0.1, 10.0, xtol=1e-10)`:',
          en: 'Step 2 — Bracket on $[0.1, 10.0]\\,\\text{m}$ and invoke `brentq(f, 0.1, 10.0, xtol=1e-10)`:',
          latex: 'f(1.5) \\approx -0.60 < 0, \\quad f(2.0) \\approx +4.87 > 0 \\;\\Longrightarrow\\; y_n \\approx 1.556\\,\\text{m}',
        },
        {
          fa: 'گام ۳ — راستی‌آزمایی معکوس: با جایگذاری $y_n = 1.556\\,\\text{m}$ داریم $A = 6.222\\,\\text{m}^2$، $R_h = 0.875\\,\\text{m}$ و $Q_{\\text{check}} = \\frac{1}{0.015}(6.222)(0.875)^{2/3}\\sqrt{0.001} \\approx 12.00\\,\\text{m}^3/\\text{s}$.',
          en: 'Step 3 — Back-substitution check: $y_n = 1.556\\,\\text{m} \\Rightarrow A = 6.222\\,\\text{m}^2$, $R_h = 0.875\\,\\text{m}$, giving $Q = 12.00\\,\\text{m}^3/\\text{s}$.',
        },
      ],
      answerFa: 'عمق نرمال $y_n \\approx 1.556\\,\\text{m}$ است و باقیمانده دبی زیر $10^{-10}\\,\\text{m}^3/\\text{s}$ کنترل می‌شود.',
      answerEn: 'Normal depth is $y_n \\approx 1.556\\,\\text{m}$ with discharge residual under $10^{-10}\\,\\text{m}^3/\\text{s}$.',
    },
    diagramType: 'math_j_scientific_stack',
    diagramCaptionFa: 'سمت راست: پشته چهارگانه پایتون علمی (NumPy, SciPy, SymPy, Matplotlib) برای محاسبات و تحلیل داده‌های آزمایشگاهی عمران.',
    diagramCaptionEn: 'Right: Scientific Python four-library stack (NumPy, SciPy, SymPy, Matplotlib) for civil computing & lab analysis.',
    commonMistakesFa: [
      'استفاده از `K * u` به جای `K @ u` در NumPy (که به جای ضرب ماتریسی، عمل پخش Broadcast و ضرب عنصربه‌عنصر انجام می‌دهد و بی‌سروصدا جواب غلط می‌سازد!).',
      'استفاده از اندیس ۱بنیاد (مانند MATLAB) در پایتون که اندیس‌گذاری آن از ۰ شروع می‌شود (`u[0]` طبقه اول است).',
    ],
    commonMistakesEn: [
      'Writing `K * u` instead of `K @ u` in NumPy, which silently performs broadcasted elementwise multiplication.',
      'Forgetting 0-based indexing in Python (compared to 1-based indexing in MATLAB/Octave).',
    ],
    practicalNotesFa: [
      'در آزمایشگاه‌های راهسازی، بتن و خاک (مثلاً تحلیل داده‌های مارشال یا دانه بندی)، ترکیب NumPy و Matplotlib در ۵ خط کد نمودار و خط رگرسیون را با $R^2$ دقیق تولید می‌کند.',
      'برای تست فرمول‌های پیچیده (مثلاً مشتق ماتریس شکل المان‌های FEM)، ابتدا با SymPy مشتق دقیق بگیرید و سپس با تفاضل مرکزی عددی راستی‌آزمایی کنید.',
    ],
    practicalNotesEn: [
      'For concrete, soil, and asphalt lab datasets, NumPy + Matplotlib fit curves and verify $R^2$ in a handful of reproducible lines.',
      'Always cross-check hand/SymPy derivatives against central finite differences before trusting a nonlinear solver.',
    ],
    exercises: [
      {
        id: 'ex_j3_1',
        questionFa: 'در NumPy اگر `K` ماتریس $3\\times 3$ و `u` بردار $3\\times 1$ باشد، کدام عبارت حاصل‌ضرب ماتریسی $\\mathbf{K}\\mathbf{u}$ را محاسبه می‌کند؟',
        questionEn: 'In NumPy, for a $3\\times 3$ array `K` and vector `u`, which expression computes matrix-vector product $\\mathbf{K}\\mathbf{u}$?',
        solutionFa: 'عبارت `K @ u` (یا `np.matmul(K, u)`). عبارت `K * u` ضرب عنصربه‌عنصر است و اشتباه است.',
        solutionEn: '`K @ u` (or `np.matmul(K, u)`). `K * u` is elementwise multiplication.',
      },
    ],
    summaryFa:
      'اکوسیستم NumPy، SciPy، SymPy و Matplotlib یک آزمایشگاه محاسباتی کامل، رایگان و بازتولیدپذیر برای حل معادلات غیرخطی، ODE، تحلیل داده آزمایشگاهی و مدل‌سازی عمران در اختیار مهندس قرار می‌دهد.',
    summaryEn:
      'NumPy, SciPy, SymPy, and Matplotlib provide a complete, free, reproducible computational suite for civil root-finding, ODEs, symbolic checks, and lab analytics.',
    references: [
      'Angoshtari & Gerami Matin, Finite Element Methods in Civil and Mechanical Engineering (CRC Press, 2020) — Python Implementations',
      'TU Delft TeachBooks, Finite Elements in Civil Engineering and Geosciences [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'ode_numeric_lab',
      physicalInterpretationFa:
        'استفاده هم‌زمان از SymPy (دقیق نمادین) و SciPy (عددی سریع) مانند داشتن یک همکار ریاضی‌دان در کنار ماشین‌حساب فوق‌سریع برای کشف فوری خطاهای جبری است.',
      physicalInterpretationEn:
        'Pairing SymPy (exact symbolic) with SciPy (fast numeric) acts as an instant algebraic auditor alongside a high-speed solver.',
      tieredExercises: [
        {
          id: 'te_j3_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'کدام کتابخانه پایتون برای محاسبه مشتق و انتگرال «نمادین دقیق» (فرمولی، نه عددی) به کار می‌رود؟',
          questionEn: 'Which Python library performs exact symbolic differentiation and integration?',
          optionsFa: ['SymPy', 'Matplotlib', 'NumPy', 'CSV'],
          optionsEn: ['SymPy', 'Matplotlib', 'NumPy', 'CSV'],
          correctIndex: 0,
          solutionFa: 'SymPy کتابخانه جبر رایانه‌ای نمادین (CAS) در پایتون است؛ NumPy و SciPy عددی هستند و Matplotlib برای رسم نمودار است.',
          solutionEn: 'SymPy is Python’s Computer Algebra System (CAS) for symbolic math.',
        },
      ],
      bibliographyIds: ['bib_angoshtari_2020', 'bib_tudelft_fem', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        {
          facultyId: 'fac04',
          lessonId: 'f4_tests',
          labelFa: 'تحلیل داده‌های آزمایشگاهی مهندسی راه و آسفالت (fac04)',
          labelEn: 'Engineering Lab Data Processing (fac04)',
          relationFa: 'کاربرد پایتون علمی در پردازش، برازش و کنترل کیفیت داده‌های آزمایشگاهی',
          relationEn: 'Using Scientific Python to process, fit, and audit laboratory engineering datasets',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_j3_1',
          category: 'definition',
          frontFa: 'در NumPy تفاوت `A * B` و `A @ B` چیست؟',
          frontEn: 'What is the difference between `A * B` and `A @ B` in NumPy?',
          backFa: '`A * B` ضرب عنصربه‌عنصر است؛ `A @ B` ضرب ماتریسی استاندارد است.',
          backEn: '`A * B` is elementwise multiplication; `A @ B` is matrix multiplication.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-J4: Verification, Unit Checks & Reproducible Documentation
  // =========================================================================
  f12_j4: {
    subtopicId: 'f12_j4',
    facultyId: 'fac12',
    code: 'MATH-J4',
    titleFa: 'حل عددی، تحلیل داده، کنترل صحت/واحدها و مستندسازی بازتولیدپذیر محاسبات',
    titleEn: 'Numerical Analysis, Verification, Unit Checks & Reproducible Documentation',
    prerequisitesFa: [
      'پایتون علمی (درس MATH-J3)',
      'تفاضل محدود و اعتبارسنجی نرم‌افزار (درس MATH-G6)',
    ],
    prerequisitesEn: [
      'Scientific Python (MATH-J3)',
      'FDM & Software Verification (MATH-G6)',
    ],
    learningObjectivesFa: [
      'ساختاردهی یک دفترچه محاسبات مهندسی بازتولیدپذیر (Reproducible Notebook) شامل فرضیات، واحدهای SI، کد، نمودار و نتیجه‌گیری قابل ممیزی.',
      'اجرای تست‌های خودکار واحد (Unit Tests) روی کدهای مهندسی با مقایسه خروجی عددی در برابر جواب‌های تحلیلی بسته (Analytical Benchmarks).',
      'ثبت شفاف بذر تصادفی (Random Seed)، نسخه کتابخانه‌ها و عدم قطعیت‌ها برای تضمین تکرارپذیری کامل نتایج توسط ناظر پروژه.',
    ],
    learningObjectivesEn: [
      'Structure an auditable, reproducible engineering calculation notebook with assumptions, SI units, code, figures, and conclusions.',
      'Write automated unit tests verifying numerical code against closed-form analytical benchmarks and conservation laws.',
      'Pin random seeds, software versions, and parameter ranges so reviewers can reproduce every number exactly.',
    ],
    introductionFa:
      'در دفتر مهندسی مشاور، محاسبه‌ای که ۶ ماه بعد نتوانید توضیح دهید «این عدد از کجا آمده و با چه فرضیاتی تولید شده» عملاً بی‌ارزش و از نظر حقوقی پرخطر است! **محاسبات بازتولیدپذیر (Reproducible Computing)** یعنی هر مهندس یا ناظر دیگر با اجرای دفترچه محاسبات شما بتواند دقیقاً همان اعداد، نمودارها و تست‌های راستی‌آزمایی را دوباره تولید و تأیید کند.',
    introductionEn:
      'In consulting practice, an unrepeatable calculation with undocumented assumptions is a liability. Reproducible engineering computing guarantees that any peer reviewer can re-run your calculation notebook and obtain the exact same verified numbers and plots.',
    conceptualExplanationFa: [
      '۱. کالبد یک دفترچه محاسبات مهندسی استاندارد (مثل Jupyter Notebook یا گزارش Markdown+Code): (الف) عنوان، تاریخ، نام محاسب و استاندارد مبنا؛ (ب) جدول ورودی‌ها با واحد SI و منبع داده (واقعی یا «داده آموزشی فرضی»)؛ (ج) فرضیات و محدوده اعتبار مدل؛ (د) کد تمیز ماژولار؛ (هـ) بلوک تست‌های خودکار (`assert`)؛ (و) نمودارهای واحددار و جمع‌بندی تصمیم طراحی.',
      '۲. چهار لایه کنترل صحت خودکار در کد: (۱) **کنترل ابعادی و محدوده فیزیکی** (مثلاً تنش تسلیم مثبت، نسبت پواسون در بازه $(-1, 0.5)$)؛ (۲) **قانون پایستگی / تعادل** ($\\|\\mathbf{K}\\mathbf{u}-\\mathbf{F}\\| < 10^{-10}$ یا $Q_{\\text{in}} = Q_{\\text{out}}$)؛ (۳) **تست حالت مرزی تحلیلی (Benchmark)** (مثلاً اجرای کد FEM روی تیر ساده با جواب $5wL^4/(384EI)$)؛ (۴) **تست همگرایی** (نصف کردن $h$ یا $\\Delta x$ و بررسی کاهش خطا با نرخ تئوری).',
      '۳. تکرارپذیری داده‌های تصادفی و کنترل نسخه: در شبیه‌سازی مونت‌کارلو همیشه بذر مولد تصادفی (`rng = np.random.default_rng(42)`) را ثبت کنید و تغییرات فایل محاسبات را با Git نسخه‌بندی کنید تا دیگر فایل‌هایی با نام `final_v2_REAL_final.xlsx` نداشته باشید!',
      '۴. شفافیت داده‌ها: هرگز داده‌های آزمایشگاهی واقعی را با اعداد فرضی آموزشی مخلوط نکنید؛ هر داده فرضی، میانگین‌گیری یا حذف داده پرت (Outlier) باید صراحتاً در گزارش ثبت شود.',
    ],
    conceptualExplanationEn: [
      '1. Anatomy of an auditable calculation notebook: metadata/codes, SI input table with provenance, assumptions, clean modular code, automated `assert` tests, labeled plots, and design verdict.',
      '2. Four automated verification layers: physical/unit guards, conservation/equilibrium residuals, closed-form analytical benchmarks, and mesh/step convergence rates.',
      '3. Determinism & version control: fix RNG seeds (`default_rng(42)`) and track revisions with Git instead of `final_v2_real.xlsx`.',
      '4. Data provenance: clearly distinguish measured site/lab data from hypothetical assumptions, and document every outlier decision.',
    ],
    definitions: [
      {
        termFa: 'بازتولیدپذیری محاسباتی (Computational Reproducibility)',
        termEn: 'Computational Reproducibility',
        defFa: 'توانایی تولید مجدد و دقیق همان نتایج و نمودارهای عددی توسط فرد دیگر در زمان دیگر با استفاده از همان داده‌ها، کد و محیط اجرایی مستندشده.',
        defEn: 'Ability for an independent reviewer to regenerate the exact numerical outputs and figures from the documented data, code, and environment.',
      },
      {
        termFa: 'آزمون مرجع تحلیلی (Analytical Benchmark Test)',
        termEn: 'Analytical Benchmark Test',
        defFa: 'اجرای یک کد عددی روی حالت ساده‌شده‌ای که جواب دقیق بسته دارد تا خطای نسبی الگوریتم پیش از اجرای مدل اصلی پروژه سنجیده شود.',
        defEn: 'Running numerical code on a simplified case with a known closed-form solution to confirm implementation accuracy before production runs.',
      },
    ],
    formulas: [
      {
        nameFa: 'نرخ همگرایی تجربی برای تأیید پیاده‌سازی الگوریتم مرتبه $p$',
        nameEn: 'Observed Order of Convergence ($p_{\\text{obs}}$) Verification',
        latex: 'p_{\\text{obs}} = \\frac{\\ln\\!\\big(E(h_1) / E(h_2)\\big)}{\\ln(h_1 / h_2)} \\;\\xrightarrow{h_2 = h_1/2}\\; \\log_2\\!\\left(\\frac{E(h)}{E(h/2)}\\right)',
        symbolsFa: '$E(h)$: خطای عددی با گام $h$؛ برای اویلر باید $p_{\\text{obs}} \\approx 1$، برای تفاضل مرکزی $p_{\\text{obs}} \\approx 2$ و برای RK4 باید $p_{\\text{obs}} \\approx 4$ شود.',
        symbolsEn: '$E(h)$: error at step $h$; observed order should approach $1$ for Euler, $2$ for central differences/Heun, and $4$ for RK4.',
      },
    ],
    units: [
      { quantityFa: 'نرخ همگرایی تجربی $p_{\\text{obs}}$', quantityEn: 'Observed Convergence Order', siUnit: 'dimensionless', noteFa: 'بی‌بعد؛ اختلاف آن با مرتبه تئوری معمولاً وجود باگ در کد را فاش می‌کند!', noteEn: 'Dimensionless; mismatch with theoretical order instantly exposes coding bugs!' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): کشف باگ پنهان در کد ODE با آزمون نرخ همگرایی $p_{\\text{obs}}$',
      titleEn: 'Worked Example (Hypothetical): Catching a Subtle Code Bug via Observed Order $p_{\\text{obs}}$',
      givenFa: 'مهندسی روش RK4 را پیاده‌سازی کرده (داده آموزشی فرضی) و با تست روی $y\'=-y$ می‌بیند در $h=0.2$ خطا برابر $E(0.2)=1.42\\times 10^{-5}$ و در $h=0.1$ خطا برابر $E(0.1)=8.90\\times 10^{-7}$ شده است. نرخ همگرایی تجربی $p_{\\text{obs}}$ را محاسبه و درستی پیاده‌سازی را قضاوت کنید.',
      givenEn: 'An engineer’s RK4 script yields $E(0.2)=1.42\\times 10^{-5}$ and $E(0.1)=8.90\\times 10^{-7}$ on $y\'=-y$ (hypothetical). Compute $p_{\\text{obs}}$ and judge correctness.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه نسبت خطاها با نصف شدن گام ($h_1/h_2 = 2$):',
          en: 'Step 1 — Compute error ratio upon step halving ($h_1/h_2 = 2$):',
          latex: '\\frac{E(0.2)}{E(0.1)} = \\frac{1.42 \\times 10^{-5}}{8.90 \\times 10^{-7}} \\approx 15.955',
        },
        {
          fa: 'گام ۲ — محاسبه مرتبه همگرایی تجربی $p_{\\text{obs}}$:',
          en: 'Step 2 — Compute observed order $p_{\\text{obs}}$:',
          latex: 'p_{\\text{obs}} = \\log_2(15.955) = \\frac{\\ln(15.955)}{\\ln 2} \\approx 3.996 \\approx 4',
        },
      ],
      answerFa: 'نرخ همگرایی تجربی $3.996 \\approx 4$ است که صحت پیاده‌سازی مرتبه چهارم RK4 را تأیید می‌کند (اگر مثلاً ضریب $2$ در $k_2$ اشتباه تایپ شده بود، $p_{\\text{obs}}$ به $1$ یا $2$ سقوط می‌کرد و باگ فوراً لو می‌رفت!).',
      answerEn: 'Observed order $3.996 \\approx 4$ confirms a bug-free 4th-order RK4 implementation (a typo in stage weights would drop $p_{\\text{obs}}$ to 1 or 2 immediately).',
    },
    diagramType: 'math_j_scientific_stack',
    diagramCaptionFa: 'بخش پایینی: چهار قفل بازتولیدپذیری و ممیزی کد مهندسی (واحدهای SI، آزمون تحلیلی، کنترل باقیمانده و مستندسازی نسخه‌بندی‌شده).',
    diagramCaptionEn: 'Bottom bar: four pillars of reproducible civil code QA (SI units, analytical benchmarks, residual checks, versioned notebooks).',
    commonMistakesFa: [
      'پاک کردن یا ویرایش دستی اعداد در جدول خروجی ورد/اکسل به‌جای تولید مستقیم جدول از کد؛ با تغییر یک ورودی، گزارش ناهماهنگ می‌شود.',
      'تست نکردن نرخ همگرایی $p_{\\text{obs}}$ که می‌تواند باگ‌های پنهان مرتبه خطا را سال‌ها مخفی نگه دارد.',
    ],
    commonMistakesEn: [
      'Hand-editing output numbers in reports instead of generating tables directly from the script, causing version drift.',
      'Skipping observed convergence order tests ($p_{\\text{obs}}$), letting subtle discretization bugs go unnoticed.',
    ],
    practicalNotesFa: [
      'در هر پروژه محاسباتی عمران، یک فایل کوتاه `test_benchmarks.py` بسازید که ۳ حالت تحلیلی ساده را در زیر ۱ ثانیه با `assert np.isclose(...)` چک کند.',
      'بایگانی فایل ورودی + اسکریپت + گزارش خروجی با شناسه نسخه، استاندارد طلایی مهندسی دیجیتال و BIM مدرن است.',
    ],
    practicalNotesEn: [
      'Keep a fast `test_benchmarks.py` verifying 3 closed-form analytical cases via `np.isclose` in under a second.',
      'Archiving inputs, scripts, and outputs under version control is the foundation of modern digital engineering and BIM.',
    ],
    exercises: [
      {
        id: 'ex_j4_1',
        questionFa: 'در یک کد تفاضل مرکزی (مرتبه تئوری $p=2$)، با نصف شدن گام $h$ خطا از $0.040$ به $0.020$ کاهش یافته است. $p_{\\text{obs}}$ چقدر است و چه نتیجه‌ای می‌گیرید؟',
        questionEn: 'In a supposed $O(h^2)$ central-difference script, halving $h$ drops error from $0.040$ to $0.020$. Find $p_{\\text{obs}}$ and interpret it.',
        solutionFa: '$p_{\\text{obs}} = \\log_2(0.040/0.020) = \\log_2(2) = 1.0$. چون $p_{\\text{obs}} = 1 \\ne 2$، به احتمال زیاد به‌اشتباه فرمول تفاضل پیشرو (یا شرط مرزی مرتبه ۱) در کد نوشته شده و باید اصلاح شود!',
        solutionEn: '$p_{\\text{obs}} = \\log_2(2) = 1.0 \\ne 2$, revealing a 1st-order bug (likely a forward difference or 1st-order boundary condition) in the code.',
        solutionLatex: 'p_{\\text{obs}} = \\log_2\\!\\left(\\frac{0.040}{0.020}\\right) = 1.0 \\neq 2',
      },
    ],
    summaryFa:
      'محاسبات علمی مهندسی زمانی قابل اتکاست که بازتولیدپذیر، واحددار، مستند و مجهز به آزمون‌های خودکار تعادل، حالت مرزی تحلیلی و نرخ همگرایی $p_{\\text{obs}}$ باشد.',
    summaryEn:
      'Engineering computing is trustworthy only when reproducible, unit-consistent, documented, and guarded by automated equilibrium, analytical benchmark, and convergence-order tests.',
    references: [
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford, 2025)',
      'TU Delft TeachBooks, Finite Elements in Civil Engineering and Geosciences [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'numeric_error_lab',
      physicalInterpretationFa:
        'تست نرخ همگرایی $p_{\\text{obs}}$ مانند کالیبراسیون ترازوی آزمایشگاه است: پیش از وزن‌کشی نمونه واقعی پروژه، مطمئن می‌شوید ابزار دقیقاً طبق قانون ریاضی خود رفتار می‌کند.',
      physicalInterpretationEn:
        'Testing $p_{\\text{obs}}$ calibrates your numerical instrument against known math laws before deploying it on a real project.',
      tieredExercises: [
        {
          id: 'te_j4_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'در یک شبیه‌سازی مونت‌کارلو، چرا تعیین «بذر تصادفی» (Random Seed) برای بازتولیدپذیری ضروری است؟',
          questionEn: 'Why is fixing a random seed essential for reproducibility in Monte Carlo simulations?',
          optionsFa: [
            'تا ناظر پروژه با اجرای مجدد کد دقیقاً همان دنباله اعداد و خروجی گزارش‌شده را تولید کند',
            'تا احتمال شکست سازه صفر شود',
            'تا سرعت CPU ده برابر شود',
            'تا نیازی به بررسی واحدهای SI نباشد',
          ],
          optionsEn: [
            'So a peer reviewer re-running the code reproduces the exact reported sequence and numbers',
            'To force failure probability to zero',
            'To make the CPU run 10x faster',
            'To eliminate SI unit checks',
          ],
          correctIndex: 0,
          solutionFa: 'ثبت بذر مولد تصادفی (مانند `default_rng(42)`) خروجی شبیه‌سازی را قابل تکرار و ممیزی می‌کند.',
          solutionEn: 'Pinning the RNG seed makes stochastic simulations deterministically repeatable for audit.',
        },
      ],
      bibliographyIds: ['bib_heidarzadeh_2025', 'bib_tudelft_fem', 'bib_chapra_8e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac10',
          lessonId: 'f10_modern',
          labelFa: 'مستندسازی دیجیتال و فناوری‌های نوین ساخت (fac10)',
          labelEn: 'Digital Documentation & Modern Construction Tech (fac10)',
          relationFa: 'پیوند دفترچه‌های محاسباتی بازتولیدپذیر با مدیریت دیجیتال و BIM پروژه',
          relationEn: 'Connecting reproducible calculation notebooks with digital project & BIM workflows',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_j4_1',
          category: 'formula',
          frontFa: 'فرمول نرخ همگرایی تجربی $p_{\\text{obs}}$ هنگام نصف کردن گام $h$ چیست؟',
          frontEn: 'What is the observed convergence order $p_{\\text{obs}}$ when halving step $h$?',
          backFa: '$p_{\\text{obs}} = \\log_2\\!\\big(E(h)/E(h/2)\\big)$.',
          backEn: '$p_{\\text{obs}} = \\log_2\\!\\big(E(h)/E(h/2)\\big)$.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
