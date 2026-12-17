/**
 * Faculty 12 — Track I: Engineering Optimization & Decision-Making (مسیر I: بهینه‌سازی و تصمیم‌گیری مهندسی)
 * Covers all 10 Track I topics across 5 full standard 16-section university lessons:
 * - f12_i1 (MATH-I1): Optimization Formulation, Objective, Constraints & Single/Multivariable Optima
 * - f12_i2 (MATH-I2): Linear Programming (LP) & Simplex Method
 * - f12_i3 (MATH-I3): Nonlinear Optimization: Gradient Descent & Newton Methods
 * - f12_i4 (MATH-I4): Constrained Optimization (KKT), Numerical Algorithms & Sensitivity Analysis
 * - f12_i5 (MATH-I5): Integrated Civil Optimization Case Studies (Structures, Water, Transport & Construction)
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'مسائل، هزینه‌ها و پارامترهای این درس «داده آموزشی فرضی» برای آموزش ریاضیات بهینه‌سازی مهندسی هستند و جایگزین ضوابط رسمی آیین‌نامه‌ها یا برآورد مالی پروژه اجرایی نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Costs, parameters, and presets in this lesson are hypothetical educational data for teaching engineering optimization and do not replace official design codes or commercial cost estimates.';

export const FAC12_TRACK_I_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-I1: Optimization Formulation, Objective & Single/Multivariable Optima
  // =========================================================================
  f12_i1: {
    subtopicId: 'f12_i1',
    facultyId: 'fac12',
    code: 'MATH-I1',
    titleFa: 'مدل‌سازی بهینه‌سازی: تابع هدف، قیود و بهینه‌سازی تک‌متغیره و چندمتغیره',
    titleEn: 'Optimization Formulation: Objective, Constraints & Single/Multivariable Optimization',
    prerequisitesFa: [
      'بهینه‌سازی چندمتغیره، ماتریس هسین و ضرایب لاگرانژ (درس MATH-C3)',
      'نقاط بحرانی، اکسترمم‌ها و تقعر توابع (درس MATH-B3)',
    ],
    prerequisitesEn: [
      'Multivariable Optimization, Hessian & Lagrange Multipliers (MATH-C3)',
      'Critical Points, Extrema & Concavity (MATH-B3)',
    ],
    learningObjectivesFa: [
      'ترجمه یک مسئله واقعی مهندسی عمران به فرم استاندارد بهینه‌سازی شامل متغیرهای تصمیم ($\\mathbf{x}$)، تابع هدف ($f(\\mathbf{x})$) و قیود تساوی/نامساوی.',
      'تشخیص بهینه محلی از بهینه سراسری و درک نقش کلیدی تحدب (Convexity) در تضمین جواب یکتا و قابل اعتماد.',
      'کاربرد شرط لازم مرتبه اول ($\\nabla f = \\mathbf{0}$) و شرط کافی مرتبه دوم (مثبت‌معین بودن هسین $\\mathbf{H}$) در مسائل طراحی تک‌متغیره و چندمتغیره.',
    ],
    learningObjectivesEn: [
      'Translate civil engineering design tasks into standard optimization form with decision variables, objective $f(\\mathbf{x})$, and equality/inequality constraints.',
      'Distinguish local vs. global optima and explain why convexity guarantees global optimality.',
      'Apply first-order ($\\nabla f=\\mathbf{0}$) and second-order (positive-definite Hessian $\\mathbf{H}$) optimality conditions.',
    ],
    introductionFa:
      'تقریباً هر تصمیم مهندسی عمران نوعی مسئله بهینه‌سازی است: چگونه تیری طراحی کنیم که کمترین وزن فولاد را داشته باشد ولی تنش و خیز آن از حد مجاز فراتر نرود؟ یا چه ابعادی برای مخزن بتنی انتخاب کنیم که برای حجم ثابت، کمترین سطح قالب‌بندی و بتن را مصرف کند؟ فرمول‌بندی دقیق مسئله نیمی از مسیر حل است.',
    introductionEn:
      'Nearly every civil engineering design task is an optimization problem: minimizing steel weight under stress and deflection limits, or proportioning a concrete tank to minimize wall area for a fixed volume.',
    conceptualExplanationFa: [
      '۱. چهار رکن هر مدل بهینه‌سازی مهندسی: (الف) متغیرهای تصمیم $\\mathbf{x} = (x_1,\\dots,x_n)^T$ مانند عرض و عمق تیر یا قطر لوله‌ها؛ (ب) تابع هدف $f(\\mathbf{x})$ که باید کمینه شود (برای بیشینه‌سازی کافی است $-f$ را کمینه کنیم)؛ (ج) قیود نامساوی $g_i(\\mathbf{x}) \\le 0$ مانند $\\sigma \\le \\sigma_{\\text{all}}$؛ و (د) قیود تساوی $h_j(\\mathbf{x}) = 0$ مانند معادلات تعادل یا حجم ثابت.',
      '۲. ناحیه شدنی (Feasible Region): مجموعه تمام بردارهای $\\mathbf{x}$ که همه قیود را همزمان ارضا می‌کنند. اگر ناحیه شدنی تهی باشد (Infeasible)، قیود با هم ناسازگارند و هیچ طرح اجرایی وجود ندارد.',
      '۳. شرط مرتبه اول و دوم در حالت نامقید: در نقطه کمینه داخلی، گرادیان صفر است ($\\nabla f(\\mathbf{x}^*) = \\mathbf{0}$). اما صفر شدن گرادیان می‌تواند نقطه بیشینه یا نقطه زینی (Saddle Point) نیز باشد؛ بنابراین بررسی ماتریس هسین $\\mathbf{H}_{ij} = \\partial^2 f / \\partial x_i \\partial x_j$ ضروری است. اگر تمام مقادیر ویژه $\\mathbf{H}$ مثبت باشند ($\\mathbf{H} \\succ 0$)، نقطه اکیداً کمینه محلی است.',
      '۴. موهبت تحدب (Convexity): اگر تابع هدف محدب و ناحیه شدنی نیز مجموعه‌ای محدب باشد، هر کمینه محلی قطعاً کمینه سراسری (Global Minimum) است. در مسائل غیرمحدب (مانند کالیبراسیون برخی مدل‌های خاک یا طراحی با مقاطع گسسته)، نقطه شروع الگوریتم اهمیت حیاتی دارد.',
    ],
    conceptualExplanationEn: [
      '1. Four pillars of formulation: decision variables $\\mathbf{x}$, objective $f(\\mathbf{x})$, inequality constraints $g_i(\\mathbf{x})\\le 0$, and equality constraints $h_j(\\mathbf{x})=0$.',
      '2. Feasible region $\\mathcal{F}$ contains all designs satisfying every constraint simultaneously.',
      '3. Unconstrained optimality requires $\\nabla f(\\mathbf{x}^*)=\\mathbf{0}$ (stationarity) and positive-definite Hessian $\\mathbf{H}(\\mathbf{x}^*)\\succ 0$ for a strict local minimum.',
      '4. Convexity guarantees that any local minimum is automatically the global minimum.',
    ],
    definitions: [
      {
        termFa: 'فرم استاندارد بهینه‌سازی',
        termEn: 'Standard Optimization Form',
        defFa: 'کمینه‌سازی $f(\\mathbf{x})$ به شرط $g_i(\\mathbf{x}) \\le 0$ و $h_j(\\mathbf{x}) = 0$ روی متغیرهای تصمیم $\\mathbf{x} \\in \\mathbb{R}^n$.',
        defEn: 'Minimize $f(\\mathbf{x})$ subject to $g_i(\\mathbf{x})\\le 0$ and $h_j(\\mathbf{x})=0$ over $\\mathbf{x}\\in\\mathbb{R}^n$.',
      },
      {
        termFa: 'بهینه محدب (Convex Problem)',
        termEn: 'Convex Optimization Problem',
        defFa: 'مسئله‌ای با تابع هدف محدب و ناحیه شدنی محدب که در آن هیچ دام محلی وجود ندارد و بهینه محلی همان بهینه سراسری است.',
        defEn: 'Problem with convex objective and convex feasible set, guaranteeing every local minimum is global.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرم استاندارد مسئله بهینه‌سازی مهندسی',
        nameEn: 'Standard Engineering Optimization Formulation',
        latex: '\\min_{\\mathbf{x} \\in \\mathbb{R}^n} f(\\mathbf{x}) \\quad \\text{s.t.} \\quad g_i(\\mathbf{x}) \\le 0,\\; i=1,\\dots,m; \\qquad h_j(\\mathbf{x}) = 0,\\; j=1,\\dots,p',
        symbolsFa: '$f$: تابع هدف؛ $g_i$: قیود نامساوی (تنش، خیز، منابع)؛ $h_j$: قیود تساوی (حجم ثابت، تعادل).',
        symbolsEn: '$f$: objective; $g_i$: inequality constraints; $h_j$: equality constraints.',
      },
      {
        nameFa: 'شرایط بهینگی نامقید مرتبه اول و دوم',
        nameEn: 'First- and Second-Order Unconstrained Conditions',
        latex: '\\nabla f(\\mathbf{x}^*) = \\mathbf{0}, \\qquad \\mathbf{d}^T \\mathbf{H}(\\mathbf{x}^*) \\mathbf{d} > 0 \\;\\;(\\forall\\, \\mathbf{d} \\ne \\mathbf{0})',
        symbolsFa: '$\\nabla f$: بردار گرادیان؛ $\\mathbf{H} = [\\partial^2 f/\\partial x_i \\partial x_j]$: ماتریس هسین متقارن.',
        symbolsEn: '$\\nabla f$: gradient vector; $\\mathbf{H}$: symmetric Hessian matrix.',
      },
    ],
    units: [
      { quantityFa: 'متغیرهای تصمیم (ابعاد/مقطع)', quantityEn: 'Design Variables (b, h, A)', siUnit: 'm, mm, cm²', noteFa: 'هم‌مقیاس‌سازی متغیرها همگرایی را بهبود می‌دهد', noteEn: 'Variable scaling improves numerical conditioning' },
      { quantityFa: 'تابع هدف (وزن، مساحت، هزینه)', quantityEn: 'Objective (Weight, Area, Cost)', siUnit: 'kg, m², currency', noteFa: 'کمیت اسکالر قابل مقایسه', noteEn: 'Scalar performance metric' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): ابعاد بهینه مخزن بتنی روباز با کمترین سطح بتن‌ریزی',
      titleEn: 'Worked Example (Hypothetical): Minimum-Surface Open-Top Square Concrete Water Tank',
      givenFa: 'مخزن آب بتنی روباز با قاعده مربعی به ضلع $x$ و ارتفاع $h$ باید حجم دقیق $V = 32\\,\\text{m}^3$ داشته باشد (داده آموزشی فرضی). ابعاد $(x^*, h^*)$ را طوری بیابید که سطح کل کف و چهار دیواره $A = x^2 + 4xh$ کمینه شود و نوع اکسترمم را اثبات کنید.',
      givenEn: 'An open-top square-base concrete water tank must hold $V = 32\\,\\text{m}^3$. Find $(x^*, h^*)$ minimizing total wetted surface $A = x^2 + 4xh$ and verify optimality.',
      steps: [
        {
          fa: 'گام ۱ — حذف متغیر $h$ با قید تساوی حجم ثابت $x^2 h = 32$:',
          en: 'Step 1 — Eliminate $h$ using the equality constraint $x^2 h = 32$:',
          latex: 'h = \\frac{32}{x^2} \\implies A(x) = x^2 + 4x\\left(\\frac{32}{x^2}\\right) = x^2 + \\frac{128}{x}, \\quad x > 0',
        },
        {
          fa: 'گام ۲ — اعمال شرط لازم مرتبه اول $A\'(x) = 0$:',
          en: 'Step 2 — Apply first-order stationarity $A\'(x) = 0$:',
          latex: 'A\'(x) = 2x - \\frac{128}{x^2} = 0 \\implies x^3 = 64 \\implies x^* = 4.0\\,\\text{m}, \\quad h^* = \\frac{32}{4^2} = 2.0\\,\\text{m}',
        },
        {
          fa: 'گام ۳ — کنترل شرط کافی مرتبه دوم و محاسبه کمترین سطح بتن‌ریزی:',
          en: 'Step 3 — Verify second-order sufficiency and compute minimum area:',
          latex: 'A\'\'(x) = 2 + \\frac{256}{x^3} \\implies A\'\'(4) = 2 + \\frac{256}{64} = 6 > 0 \\;(\\text{کمینه اکید}), \\qquad A_{\\min} = 4^2 + 4(4)(2) = 48.0\\,\\text{m}^2',
        },
      ],
      answerFa: 'ابعاد بهینه $x^* = 4.0\\,\\text{m}$ و $h^* = 2.0\\,\\text{m}$ (نسبت طلایی $h^*/x^* = 0.5$) با کمترین سطح بتن‌ریزی $A_{\\min} = 48.0\\,\\text{m}^2$.',
      answerEn: 'Optimal proportions $x^* = 4.0\\,\\text{m}$, $h^* = 2.0\\,\\text{m}$ ($h^*/x^*=0.5$) yielding minimum area $A_{\\min} = 48.0\\,\\text{m}^2$.',
    },
    diagramType: 'math_i_lp_feasible',
    diagramCaptionFa: 'نمایش شماتیک فضای متغیرهای تصمیم، مرزهای قیود، ناحیه شدنی و خطوط هم‌ارزش تابع هدف.',
    diagramCaptionEn: 'Schematic view of decision space, constraint boundaries, feasible region, and objective contours.',
    commonMistakesFa: [
      'اکتفا به صفر کردن مشتق اول بدون بررسی مشتق دوم یا ماتریس هسین (اشتباه گرفتن نقطه زینی یا بیشینه با کمینه).',
      'فراموش کردن قیود نامنفی یا عملیاتی (مانند $x > 0$ یا حداقل ضخامت دیواره) در مدل‌سازی ریاضی.',
    ],
    commonMistakesEn: [
      'Stopping at $\\nabla f=0$ without checking second-order Hessian definiteness.',
      'Omitting physical positivity or minimum-thickness bounds during formulation.',
    ],
    practicalNotesFa: [
      'در طراحی مخزن روباز با قاعده مربعی، مستقل از حجم $V$، همیشه نسبت ارتفاع به عرض بهینه دقیقاً برابر $h^*/x^* = 1/2$ است.',
      'در آزمایشگاه ۱۴ (پایین صفحه) می‌توانید اثر افزودن یک قید خطی بر جابه‌جایی نقطه بهینه تیر را به‌صورت زنده ببینید.',
    ],
    practicalNotesEn: [
      'For any open-top square tank volume $V$, the minimum-area ratio is always $h^*/x^* = 1/2$.',
      'Use Virtual Lab 14 below to observe how activating an engineering constraint shifts the optimal beam dimensions.',
    ],
    exercises: [
      {
        id: 'ex_i1_1',
        questionFa: 'برای تابع دو متغیره $f(x,y) = x^2 + 3y^2 - 4x - 6y + 10$ نقطه بحرانی را بیابید و با ماتریس هسین ثابت کنید کمینه سراسری است.',
        questionEn: 'Find the stationary point of $f(x,y)=x^2+3y^2-4x-6y+10$ and prove via the Hessian that it is the global minimum.',
        solutionFa: 'گرادیان: $f_x = 2x - 4 = 0 \\implies x^*=2$ و $f_y = 6y - 6 = 0 \\implies y^*=1$. ماتریس هسین ثابت و قطری است: $\\mathbf{H} = \\text{diag}(2, 6)$ با مقادیر ویژه مثبت $2, 6 > 0$؛ پس تابع اکیداً محدب و $(2,1)$ کمینه سراسری با $f^* = 3$ است.',
        solutionEn: '$x^*=2, y^*=1$, constant Hessian $\\mathbf{H}=\\text{diag}(2,6)\\succ 0$, hence global minimum $f^*=3$.',
        solutionLatex: '\\mathbf{x}^* = (2,1), \\quad \\mathbf{H} = \\begin{bmatrix}2 & 0\\\\0 & 6\\end{bmatrix} \\succ 0, \\quad f^* = 3',
      },
    ],
    summaryFa:
      'فرمول‌بندی شفاف متغیرهای تصمیم، تابع هدف و قیود به‌همراه بررسی تحدب و شروط مرتبه اول و دوم، زیربنای تمام روش‌های بهینه‌سازی خطی و غیرخطی در مهندسی عمران است.',
    summaryEn:
      'Clear formulation of decision variables, objectives, constraints, convexity, and first/second-order conditions forms the foundation of all civil engineering optimization.',
    references: [
      'Nocedal & Wright, Numerical Optimization (2nd Ed., 2006) — Chapters 1–2',
      'Bazaraa, Sherali & Shetty, Nonlinear Programming (3rd Ed., 2006) — Chapter 1',
      'Hillier & Lieberman, Introduction to Operations Research (11th Ed.) — Chapter 2',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_optimization_lab',
      interactiveSandboxDefaultTab: 'gd_contour_lab',
      beginnerOrientation: {
        whatAndWhyFa: 'طراحی ایمن کافی نیست؛ مهندس عمران باید میان هزاران طرح ایمن، اقتصادی‌ترین و کارآمدترین را بیابد.',
        whatAndWhyEn: 'Safe design is only the starting point; optimization finds the most economical and efficient safe design.',
        whatEngineerDoesFa: 'هزینه، وزن یا زمان پروژه را به‌صورت یک تابع ریاضی می‌نویسد و قیود آیین‌نامه‌ای را به نامساوی تبدیل می‌کند.',
        whatEngineerDoesEn: 'Expresses cost, weight, or duration mathematically alongside code-mandated inequality constraints.',
        humanProblemSolvedFa: 'کاهش چشمگیر مصرف فولاد، بتن و هزینه پروژه‌های زیربنایی بدون افت ایمنی سازه.',
        humanProblemSolvedEn: 'Reduces steel, concrete, and infrastructure costs while strictly preserving structural safety.',
        realProjectAppsFa: ['انتخاب سبک‌ترین مقطع فولادی تیر و ستون', 'ابعاد اقتصادی مخازن بتنی و کانال‌های آب'],
        realProjectAppsEn: ['Minimum-weight steel section selection', 'Economical concrete tank & channel sizing'],
        everydayExamplesFa: ['یافتن کوتاه‌ترین مسیر رفت‌وآمد با محدودیت ترافیک', 'خرید مصالح با بودجه محدود'],
        everydayExamplesEn: ['Shortest commute route under traffic limits', 'Budget-constrained material purchasing'],
        foundationalTerms: [
          { termFa: 'ناحیه شدنی', termEn: 'Feasible Region', defFa: 'مجموعه تمام طرح‌هایی که همه قیود را برآورده می‌کنند.', defEn: 'Set of all designs satisfying every constraint.' },
        ],
        mathPhysicsPrereqsFa: ['مشتق جزئی، گرادیان و ماتریس هسین'],
        mathPhysicsPrereqsEn: ['Partial derivatives, gradients, and Hessian matrices'],
        civilBranchesConnectionFa: 'پایه طراحی اقتصادی سازه‌های فولادی (fac06)، بتن (fac05) و مدیریت ساخت (fac10).',
        civilBranchesConnectionEn: 'Foundation for economical steel (fac06), concrete (fac05), and construction management (fac10).',
        toolsAndSoftwareFa: ['آزمایشگاه مجازی ۱۴ (بهینه‌سازی)', 'SciPy optimize و Solver اکسل'],
        toolsAndSoftwareEn: ['Virtual Lab 14 (Optimization)', 'SciPy optimize & spreadsheet solvers'],
        lessonRoadmapFa: ['۱. اجزای مدل بهینه‌سازی', '۲. تحدب و بهینه سراسری', '۳. شروط مرتبه اول و دوم', '۴. مثال مخزن بهینه و آزمایشگاه ۱۴'],
        lessonRoadmapEn: ['1. Formulation elements', '2. Convexity & global optima', '3. 1st/2nd-order checks', '4. Optimal tank & Lab 14'],
        readinessQuestions: [
          {
            id: 'rq_i1_1',
            qFa: 'اگر در نقطه‌ای $\\nabla f = 0$ و همه مقادیر ویژه ماتریس هسین مثبت باشند، آن نقطه چیست؟',
            qEn: 'If $\\nabla f = 0$ and all eigenvalues of the Hessian are strictly positive, what is that point?',
            optionsFa: ['بیشینه محلی', 'کمینه محلی اکید', 'نقطه زینی', 'نقطه ناشدنی'],
            optionsEn: ['Local maximum', 'Strict local minimum', 'Saddle point', 'Infeasible point'],
            correctIndex: 1,
            explanationFa: 'مثبت‌معین بودن ماتریس هسین ($\\mathbf{H} \\succ 0$) در نقطه بحرانی، شرط کافی کمینه محلی اکید است.',
            explanationEn: 'A positive-definite Hessian at a stationary point guarantees a strict local minimum.',
          },
        ],
      },
      bibliographyIds: ['bib_nocedal_2e', 'bib_bazaraa_3e', 'bib_hillier_11e'],
      crossFacultyLinks: [
        { facultyId: 'fac06', lessonId: 'f6_sections_geometry', labelFa: 'انتخاب بهینه مقطع فولادی', labelEn: 'Optimal Steel Section Selection', relationFa: 'کمینه‌سازی وزن واحد طول مقطع با قید مدول مقطع و کمانش', relationEn: 'Minimizing steel section weight subject to modulus and buckling constraints', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_i1_1', category: 'conceptual', frontFa: 'چرا تحدب (Convexity) در بهینه‌سازی مهندسی ارزشمند است؟', frontEn: 'Why is convexity prized in engineering optimization?', backFa: 'چون هر کمینه محلی قطعاً کمینه سراسری است و الگوریتم در دام بهینه‌های محلی ضعیف گیر نمی‌کند.', backEn: 'Because every local minimum is guaranteed to be the global minimum.' },
      ],
    },
  },

  // =========================================================================
  // MATH-I2: Linear Programming (LP) & Simplex Method
  // =========================================================================
  f12_i2: {
    subtopicId: 'f12_i2',
    facultyId: 'fac12',
    code: 'MATH-I2',
    titleFa: 'برنامه‌ریزی خطی (LP) و روش سیمپلکس در سطح مفهومی و کاربردی',
    titleEn: 'Linear Programming (LP) & Simplex Method',
    prerequisitesFa: [
      'مدل‌سازی بهینه‌سازی: تابع هدف و قیود (درس MATH-I1)',
      'دستگاه معادلات خطی و حذف گاوسی (درس MATH-D2)',
    ],
    prerequisitesEn: [
      'Optimization Formulation (MATH-I1)',
      'Linear Systems & Gaussian Elimination (MATH-D2)',
    ],
    learningObjectivesFa: [
      'ساخت مدل برنامه‌ریزی خطی (LP) برای تخصیص منابع کارگاه، اختلاط مصالح، حمل خاک و تخصیص آب.',
      'تفسیر هندسی ناحیه شدنی چندضلعی محدب و قضیه بنیادی برنامه‌ریزی خطی (قرار گرفتن بهینه روی رأس‌ها).',
      'درک منطق الگوریتم سیمپلکس (متغیرهای کمکی Slack، حرکت رأس‌به‌رأس و آزمون بهینگی) و تفسیر قیمت سایه.',
    ],
    learningObjectivesEn: [
      'Formulate LP models for batching plants, earthwork hauling, aggregate blending, and water allocation.',
      'Interpret convex feasible polygons and the Fundamental Theorem of LP (optimal corner vertices).',
      'Understand Simplex mechanics (slack variables, corner-to-corner pivoting) and shadow prices.',
    ],
    introductionFa:
      'بسیاری از مسائل تخصیص منابع در پروژه‌های عمرانی — از برنامه‌ریزی تولید بچینگ بتن و حمل خاک از معادن قرضه گرفته تا تخصیص ماشین‌آلات و آب سد — هم تابع هدف خطی دارند و هم قیود خطی. برنامه‌ریزی خطی (LP) و الگوریتم سیمپلکس یکی از پرکاربردترین ابزارهای تاریخ مهندسی برای حل سریع و دقیق این مسائل هستند.',
    introductionEn:
      'Resource allocation across batching plants, borrow-pit earthwork hauling, and reservoir operations often features linear objectives and linear constraints, solved exactly via Linear Programming and the Simplex method.',
    conceptualExplanationFa: [
      '۱. ساختار برنامه‌ریزی خطی: تابع هدف $Z = \\mathbf{c}^T\\mathbf{x}$ و قیود $\\mathbf{A}\\mathbf{x} \\le \\mathbf{b}$ و $\\mathbf{x} \\ge \\mathbf{0}$ همگی خطی‌اند. بنابراین خطوط هم‌ارزش هدف (Iso-profit/Iso-cost) دسته‌ای از خطوط موازی‌اند و ناحیه شدنی یک چندوجهی محدب (Polytope) است.',
      '۲. قضیه بنیادی LP: اگر مسئله جواب بهینه متناهی داشته باشد، حداقل در یکی از رأس‌های (Extreme Points) ناحیه شدنی رخ می‌دهد! بنابراین به‌جای جست‌وجوی بی‌نهایت نقطه درون ناحیه، کافی است فقط رأس‌ها بررسی شوند.',
      '۳. منطق الگوریتم سیمپلکس (Dantzig): در مسائل واقعی با صدها متغیر، شمارش همه رأس‌ها ناممکن است. سیمپلکس با افزودن متغیرهای کمکی $s_i \\ge 0$ نامساوی‌ها را به تساوی ($\\mathbf{A}\\mathbf{x} + \\mathbf{s} = \\mathbf{b}$) تبدیل می‌کند، از یک رأس شدنی شروع می‌کند و در هر تکرار در امتداد یالی حرکت می‌کند که بیشترین بهبود را در $Z$ ایجاد کند تا وقتی دیگر هیچ جهت بهبوددهنده‌ای باقی نماند.',
      '۴. متغیر کمکی (Slack) و قیمت سایه (Shadow Price): اگر در رأس بهینه قید $i$ کاملاً مصرف شود ($s_i = 0$)، آن قید «فعال» (Binding) است و گلوگاه کارگاه محسوب می‌شود. قیمت سایه $\\lambda_i = \\partial Z^*/\\partial b_i$ نشان می‌دهد افزودن یک واحد به منبع $i$ (مثلاً ۱ تن سیمان بیشتر) دقیقاً چقدر سود پروژه را افزایش می‌دهد!',
    ],
    conceptualExplanationEn: [
      '1. LP structure: linear objective $Z=\\mathbf{c}^T\\mathbf{x}$ over linear inequalities $\\mathbf{A}\\mathbf{x}\\le\\mathbf{b},\\; \\mathbf{x}\\ge 0$ forming a convex polytope.',
      '2. Fundamental Theorem of LP: any finite optimal solution occurs at a corner vertex of the feasible region.',
      '3. Simplex method introduces non-negative slack variables $\\mathbf{s}$ and pivots from vertex to adjacent improving vertex until no improving edge exists.',
      '4. Binding constraints ($s_i=0$) are project bottlenecks; their shadow price $\\lambda_i=\\partial Z^*/\\partial b_i$ quantifies marginal economic value of extra resource.',
    ],
    definitions: [
      {
        termFa: 'متغیر کمکی (Slack Variable)',
        termEn: 'Slack Variable ($s_i$)',
        defFa: 'مقدار مصرف‌نشده از یک منبع در قید $a_i^T x + s_i = b_i$؛ وقتی $s_i = 0$ است، قید فعال (گلوگاه) است.',
        defEn: 'Unused resource capacity in $a_i^T x + s_i = b_i$; $s_i = 0$ indicates a binding bottleneck.',
      },
      {
        termFa: 'قیمت سایه (Shadow Price)',
        termEn: 'Shadow Price ($\\lambda_i$)',
        defFa: 'نرخ تغییر مقدار بهینه تابع هدف به ازای یک واحد افزایش در سمت راست قید $b_i$؛ برای قیود غیرفعال همیشه صفر است.',
        defEn: 'Marginal change in optimal objective $Z^*$ per unit increase in resource limit $b_i$; zero for non-binding constraints.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرم استاندارد برنامه‌ریزی خطی با متغیرهای کمکی',
        nameEn: 'Standard LP Form with Slack Variables',
        latex: '\\max Z = \\mathbf{c}^T \\mathbf{x} \\quad \\text{s.t.} \\quad \\mathbf{A}\\mathbf{x} + \\mathbf{s} = \\mathbf{b}, \\qquad \\mathbf{x} \\ge \\mathbf{0},\\; \\mathbf{s} \\ge \\mathbf{0}',
        symbolsFa: '$\\mathbf{c}$: بردار سود/هزینه واحد؛ $\\mathbf{A}$: ماتریس مصرف منابع؛ $\\mathbf{b}$: موجودی منابع؛ $\\mathbf{s}$: متغیرهای کمکی.',
        symbolsEn: '$\\mathbf{c}$: unit profit/cost vector; $\\mathbf{A}$: resource matrix; $\\mathbf{b}$: capacities; $\\mathbf{s}$: slack variables.',
      },
      {
        nameFa: 'قیمت سایه و شرط بهینگی دوگان',
        nameEn: 'Shadow Price & Sensitivity Relation',
        latex: '\\lambda_i = \\frac{\\partial Z^*}{\\partial b_i}, \\qquad s_i > 0 \\implies \\lambda_i = 0',
        symbolsFa: 'افزایش منبعی که هم‌اکنون مازاد ($s_i>0$) دارد، هیچ سودی به $Z^*$ اضافه نمی‌کند.',
        symbolsEn: 'Expanding an already non-binding resource ($s_i>0$) yields zero marginal improvement.',
      },
    ],
    units: [
      { quantityFa: 'متغیر تولید/حمل ($x_1, x_2$)', quantityEn: 'Production/Haul Volume', siUnit: 'm³, t, trips/day', noteFa: 'کمیت نامنفی فعالیت‌ها', noteEn: 'Non-negative activity rates' },
      { quantityFa: 'قیمت سایه ($\\lambda_i$)', quantityEn: 'Shadow Price', siUnit: 'currency / resource unit', noteFa: 'ارزش اقتصادی هر واحد منبع اضافی', noteEn: 'Marginal value per resource unit' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): برنامه‌ریزی تولید بچینگ بتن (C25 و C35)',
      titleEn: 'Worked Example (Hypothetical): Concrete Batching Plant Linear Program',
      givenFa: 'یک بچینگ کارگاه روزانه دو رده بتن C25 ($x_1$) و C35 ($x_2$) بر حسب بسته‌های $10\\,\\text{m}^3$ تولید می‌کند (داده آموزشی فرضی). سود هر واحد به ترتیب $40$ و $55$ میلیون تومان است ($\\max Z = 40x_1 + 55x_2$). قیود روزانه عبارتند از: سیمان $2x_1 + 3x_2 \\le 24$، سنگدانه $2x_1 + x_2 \\le 16$ و ساعات میکسر $x_1 + x_2 \\le 10$ با $x_1, x_2 \\ge 0$. ترکیب تولید بهینه را بیابید.',
      givenEn: 'Maximize daily batching profit $Z = 40x_1 + 55x_2$ subject to cement $2x_1+3x_2\\le 24$, aggregate $2x_1+x_2\\le 16$, mixer $x_1+x_2\\le 10$, and $x_1, x_2 \\ge 0$.',
      steps: [
        {
          fa: 'گام ۱ — یافتن رأس‌های ناحیه شدنی (تقاطع خطوط قیود با محورها و یکدیگر):',
          en: 'Step 1 — Identify all feasible corner vertices of the convex polygon:',
          latex: 'V_1=(0,0), \\quad V_2=(8,0), \\quad V_3=(6,4)\\;\\text{(تقاطع سیمان و سنگدانه)}, \\quad V_4=(0,8)',
        },
        {
          fa: 'گام ۲ — ارزیابی تابع هدف $Z = 40x_1 + 55x_2$ در تمام رأس‌های شدنی:',
          en: 'Step 2 — Evaluate $Z = 40x_1 + 55x_2$ at every corner vertex:',
          latex: 'Z(0,0)=0, \\quad Z(8,0)=320, \\quad Z(6,4)=40(6)+55(4)=460, \\quad Z(0,8)=440',
        },
        {
          fa: 'گام ۳ — بررسی متغیرهای کمکی در رأس بهینه $(6, 4)$:',
          en: 'Step 3 — Check constraint slacks at optimal corner $(6, 4)$:',
          latex: '2(6)+3(4)=24\\;(s_1=0), \\quad 2(6)+4=16\\;(s_2=0), \\quad 6+4=10\\;(s_3=0)',
        },
      ],
      answerFa: 'تولید بهینه $x_1^* = 6$ ($60\\,\\text{m}^3$ بتن C25) و $x_2^* = 4$ ($40\\,\\text{m}^3$ بتن C35) با بیشینه سود $Z^* = 460$ میلیون تومان (در تب LP آزمایشگاه ۱۴ با تغییر $c_1, c_2, b_1$ حرکت رأس بهینه را ببینید).',
      answerEn: 'Optimal schedule $x_1^* = 6$ ($60\\,\\text{m}^3$ C25) and $x_2^* = 4$ ($40\\,\\text{m}^3$ C35) achieving max $Z^* = 460$ (verify interactively in Lab 14 LP tab).',
    },
    diagramType: 'math_i_lp_feasible',
    diagramCaptionFa: 'ناحیه شدنی چندضلعی، خطوط قیود، خط هم‌سود مماس بر رأس بهینه و منطق سیمپلکس.',
    diagramCaptionEn: 'Convex feasible polygon, constraint lines, optimal iso-objective line, and Simplex corner logic.',
    commonMistakesFa: [
      'بررسی فقط تقاطع‌های دو خط بدون کنترل اینکه آیا آن نقطه همه قیود دیگر را نیز ارضا می‌کند (شدنی بودن).',
      'فراموش کردن شرط نامنفی $x_i \\ge 0$ که می‌تواند باعث ایجاد جواب‌های بی‌معنای فیزیکی شود.',
    ],
    commonMistakesEn: [
      'Evaluating line intersections without checking whether the point satisfies all remaining constraints.',
      'Forgetting non-negativity bounds $x_i \\ge 0$.',
    ],
    practicalNotesFa: [
      'اگر شیب خط هدف دقیقاً برابر شیب یکی از اضلاع فعال ناحیه شدنی باشد، تمام نقاط روی آن ضلع جواب بهینه چندگانه (Alternative Optima) هستند.',
      'بخش دوم آزمایشگاه ۱۴ این مسئله بچینگ بتن و مسئله حمل خاک را به‌صورت تعاملی با محاسبه لحظه‌ای قیمت سایه حل می‌کند.',
    ],
    practicalNotesEn: [
      'When the objective line is parallel to a binding edge, every point along that edge yields an alternative optimal solution.',
      'Tab 2 of Virtual Lab 14 solves both concrete batching and earthwork haul LP problems with live shadow prices.',
    ],
    exercises: [
      {
        id: 'ex_i2_1',
        questionFa: 'در مثال بچینگ بالا اگر سود بتن C35 از $55$ به $70$ افزایش یابد ($Z = 40x_1 + 70x_2$)، آیا رأس بهینه همچنان $(6,4)$ می‌ماند یا تغییر می‌کند؟',
        questionEn: 'In the batching example, if C35 unit profit rises from $55$ to $70$ ($Z=40x_1+70x_2$), does the optimal corner remain $(6,4)$?',
        solutionFa: 'مقایسه رأس‌ها: $Z(6,4) = 40(6)+70(4)=520$ اما $Z(0,8) = 40(0)+70(8)=560 > 520$! پس رأس بهینه به $(0,8)$ پرش می‌کند (تمام ظرفیت سیمان به C35 اختصاص می‌یابد).',
        solutionEn: '$Z(6,4)=520$ vs. $Z(0,8)=560$, so the optimal vertex jumps to $(0,8)$.',
        solutionLatex: 'Z(6,4)=520 < Z(0,8)=560 \\implies (x_1^*,x_2^*)=(0,8)',
      },
    ],
    summaryFa:
      'برنامه‌ریزی خطی با تکیه بر تحدب ناحیه شدنی و حرکت رأس‌به‌رأس سیمپلکس، ابزار استاندارد تخصیص بهینه منابع در مدیریت ساخت، حمل خاک و مهندسی منابع آب است.',
    summaryEn:
      'Linear programming and the Simplex method leverage convex corner geometry and shadow prices to optimize construction, earthwork, and water resource allocations.',
    references: [
      'Hillier & Lieberman, Introduction to Operations Research (11th Ed.) — Chapters 3–4',
      'Nocedal & Wright, Numerical Optimization (2nd Ed.) — Chapter 13 (Simplex)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_optimization_lab',
      interactiveSandboxDefaultTab: 'lp_simplex_lab',
      bibliographyIds: ['bib_hillier_11e', 'bib_nocedal_2e'],
      crossFacultyLinks: [
        { facultyId: 'fac10', lessonId: 'f10_resources', labelFa: 'تخصیص و تسطیح منابع کارگاه', labelEn: 'Construction Resource Allocation', relationFa: 'کاربرد مستقیم LP و قیمت سایه در تخصیص ماشین‌آلات و مصالح کارگاه', relationEn: 'Direct application of LP and shadow prices to construction plant and material allocation', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_i2_1', category: 'definition', frontFa: 'قضیه بنیادی برنامه‌ریزی خطی چه می‌گوید؟', frontEn: 'What does the Fundamental Theorem of LP state?', backFa: 'اگر مسئله LP جواب بهینه متناهی داشته باشد، دست‌کم در یکی از رأس‌های ناحیه شدنی رخ می‌دهد.', backEn: 'If a finite LP optimum exists, it occurs at a corner vertex of the feasible polytope.' },
      ],
    },
  },

  // =========================================================================
  // MATH-I3: Nonlinear Optimization — Gradient Descent & Newton Methods
  // =========================================================================
  f12_i3: {
    subtopicId: 'f12_i3',
    facultyId: 'fac12',
    code: 'MATH-I3',
    titleFa: 'بهینه‌سازی غیرخطی: روش نزول گرادیان و روش نیوتن',
    titleEn: 'Nonlinear Optimization: Gradient Descent & Newton Methods',
    prerequisitesFa: [
      'مدل‌سازی بهینه‌سازی و ماتریس هسین (درس MATH-I1)',
      'مقادیر ویژه و عدد شرطی ماتریس‌ها (درس MATH-D4)',
    ],
    prerequisitesEn: [
      'Optimization Formulation & Hessians (MATH-I1)',
      'Eigenvalues & Matrix Conditioning (MATH-D4)',
    ],
    learningObjectivesFa: [
      'اجرای الگوریتم تکراری نزول گرادیان ($\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\alpha \\nabla f(\\mathbf{x}_k)$) و درک اثر نرخ گام $\\alpha$ بر همگرایی یا واگرایی.',
      'تبیین پدیده زیگزاگ نزول گرادیان در دره‌های باریک با عدد شرطی بالای هسین ($\\kappa = \\lambda_{\\max}/\\lambda_{\\min}$).',
      'کاربرد روش نیوتن چندمتغیره ($\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\mathbf{H}^{-1}\\nabla f$) و درک برتری سرعت همگرایی درجه دوم آن و ایده روش‌های شبه‌نیوتن (BFGS).',
    ],
    learningObjectivesEn: [
      'Execute gradient descent iterations and analyze how step size $\\alpha$ governs convergence vs. divergence.',
      'Explain steepest-descent zig-zagging when Hessian condition number $\\kappa = \\lambda_{\\max}/\\lambda_{\\min}$ is large.',
      'Apply multivariable Newton steps using $\\mathbf{H}^{-1}\\nabla f$ and understand quadratic convergence and BFGS.',
    ],
    introductionFa:
      'وقتی تابع هدف غیرخطی است — مانند کالیبراسیون پارامترهای مدل رفتاری خاک در ژئوتکنیک، جست‌وجوی سطح لغزش بحرانی شیروانی، یا کمینه‌سازی انرژی پتانسیل یک سازه غیرخطی — دیگر حل جبری بسته ممکن نیست. روش‌های تکراری نزول (Descent Methods) مانند نزول گرادیان و نیوتن، قلب حلگرهای مدرن مهندسی هستند.',
    introductionEn:
      'For nonlinear objectives—such as soil constitutive calibration, critical slip-surface search, or nonlinear structural energy minimization—iterative descent methods (Gradient Descent, Newton, BFGS) power modern engineering solvers.',
    conceptualExplanationFa: [
      '۱. هندسه نزول گرادیان (Steepest Descent): بردار گرادیان $\\nabla f(\\mathbf{x}_k)$ بر خط تراز عمود است و جهت بیشترین افزایش تابع را نشان می‌دهد؛ بنابراین جهت $-\\nabla f(\\mathbf{x}_k)$ جهت بیشترین کاهش موضعی است. با گام $\\alpha > 0$، رابطه به‌روزرسانی $\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\alpha \\nabla f(\\mathbf{x}_k)$ به دست می‌آید.',
      '۲. معضل انتخاب نرخ گام $\\alpha$ و شرط پایداری: اگر $\\alpha$ بیش از حد کوچک باشد، الگوریتم بسیار کند پیش می‌رود. اگر $\\alpha > 2/\\lambda_{\\max}(\\mathbf{H})$ باشد، نوسان کرده و واگرا می‌شود! در دره‌های کشیده و باریک ($\\kappa = \\lambda_{\\max}/\\lambda_{\\min} \\gg 1$)، نزول گرادیان به‌جای حرکت مستقیم به سمت کمینه، مسیر زیگزاگی طولانی طی می‌کند.',
      '۳. روش نیوتن (Newton Method): روش نیوتن از اطلاعات انحنا (مشتق دوم یا ماتریس هسین $\\mathbf{H}$) استفاده می‌کند و تابع را به‌صورت سهمی محلی تقریب می‌زند: $\\mathbf{p}_k = -\\mathbf{H}_k^{-1}\\nabla f(\\mathbf{x}_k)$. برای هر تابع درجه دوم محدب، نیوتن بدون توجه به عدد شرطی، در **یک گام واحد** دقیقاً به نقطه کمینه می‌رسد و برای توابع غیرخطی نزدیک جواب، همگرایی درجه دوم دارد.',
      '۴. روش‌های شبه‌نیوتن (Quasi-Newton / BFGS): در مسائل بزرگ مهندسی با هزاران متغیر، محاسبه و معکوس‌کردن دقیق هسین در هر گام پرهزینه است. الگوریتم BFGS (پیش‌فرض در SciPy و بسیاری از نرم‌افزارهای مهندسی) با استفاده از تغییر گرادیان در گام‌های متوالی، تقریب مثبت‌معین هسین را ارزان و پایدار می‌سازد.',
    ],
    conceptualExplanationEn: [
      '1. Steepest descent follows $-\\nabla f(\\mathbf{x}_k)$, orthogonal to level contours, with step size $\\alpha$.',
      '2. Stability demands $\\alpha < 2/\\lambda_{\\max}(\\mathbf{H})$; high condition number $\\kappa$ causes slow zig-zagging.',
      '3. Multivariable Newton incorporates curvature via $-\\mathbf{H}^{-1}\\nabla f$, solving convex quadratics in one step with local quadratic convergence.',
      '4. Quasi-Newton methods (BFGS) approximate $\\mathbf{H}^{-1}$ cheaply from successive gradient differences.',
    ],
    definitions: [
      {
        termFa: 'جهت نزول (Descent Direction)',
        termEn: 'Descent Direction ($\\mathbf{p}_k$)',
        defFa: 'برداری که با گرادیان زاویه منفرجه می‌سازد ($\\nabla f(\\mathbf{x}_k)^T \\mathbf{p}_k < 0$) و برای گام کوچک $\\alpha$ کاهش اکید $f$ را تضمین می‌کند.',
        defEn: 'Any direction $\\mathbf{p}_k$ with $\\nabla f(\\mathbf{x}_k)^T \\mathbf{p}_k < 0$, guaranteeing local objective decrease.',
      },
      {
        termFa: 'عدد شرطی هسین ($\\kappa(\\mathbf{H})$)',
        termEn: 'Hessian Condition Number ($\\kappa$)',
        defFa: 'نسبت بزرگ‌ترین به کوچک‌ترین مقدار ویژه هسین ($\\lambda_{\\max}/\\lambda_{\\min}$)؛ معیار کشیدگی خطوط تراز و کندی نزول گرادیان.',
        defEn: 'Ratio $\\lambda_{\\max}/\\lambda_{\\min}$ measuring contour elongation and steepest-descent difficulty.',
      },
    ],
    formulas: [
      {
        nameFa: 'گام نزول گرادیان و شرط پایداری نرخ گام',
        nameEn: 'Gradient Descent Update & Stability Bound',
        latex: '\\mathbf{x}_{k+1} = \\mathbf{x}_k - \\alpha \\nabla f(\\mathbf{x}_k), \\qquad 0 < \\alpha < \\frac{2}{\\lambda_{\\max}(\\mathbf{H})}',
        symbolsFa: '$\\alpha$: نرخ گام (طول گام)؛ $\\lambda_{\\max}$: بزرگ‌ترین مقدار ویژه ماتریس هسین.',
        symbolsEn: '$\\alpha$: step size; $\\lambda_{\\max}$: largest eigenvalue of the Hessian.',
      },
      {
        nameFa: 'گام روش نیوتن چندمتغیره',
        nameEn: 'Multivariable Newton Step',
        latex: '\\mathbf{H}(\\mathbf{x}_k)\\,\\mathbf{p}_k = -\\nabla f(\\mathbf{x}_k), \\qquad \\mathbf{x}_{k+1} = \\mathbf{x}_k + \\mathbf{p}_k',
        symbolsFa: 'به‌جای معکوس‌گیری صریح $\\mathbf{H}^{-1}$، دستگاه خطی $\\mathbf{H}\\mathbf{p}_k = -\\nabla f$ حل می‌شود.',
        symbolsEn: 'In practice, solve the linear system $\\mathbf{H}\\mathbf{p}_k = -\\nabla f$ instead of forming $\\mathbf{H}^{-1}$.',
      },
    ],
    units: [
      { quantityFa: 'نرم گرادیان $\\|\\nabla f\\|$', quantityEn: 'Gradient Norm', siUnit: '[f] / [x]', noteFa: 'در نقطه بهینه نامقید به صفر میل می‌کند', noteEn: 'Approaches zero at unconstrained optima' },
      { quantityFa: 'عدد شرطی $\\kappa$', quantityEn: 'Condition Number', siUnit: 'dimensionless (≥ 1)', noteFa: '$\\kappa = 1$ معادل خطوط تراز دایره‌ای ایده‌آل است', noteEn: '$\\kappa=1$ means ideal circular contours' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): مقایسه یک گام نزول گرادیان با یک گام نیوتن روی دره بیضوی',
      titleEn: 'Worked Example (Hypothetical): One Gradient Descent Step vs. One Newton Step',
      givenFa: 'تابع هدف بیضوی $f(x,y) = 0.5(x - 3)^2 + 4(y - 3)^2$ با عدد شرطی $\\kappa = 8$ و نقطه شروع $\\mathbf{x}_0 = (1, 4)$ داده شده است. یک گام نزول گرادیان با $\\alpha = 0.15$ را محاسبه کرده و با یک گام روش نیوتن مقایسه کنید.',
      givenEn: 'Given $f(x,y)=0.5(x-3)^2+4(y-3)^2$ ($\\kappa=8$) from $\\mathbf{x}_0=(1,4)$, compare one gradient descent step ($\\alpha=0.15$) with one Newton step.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه مقدار تابع، گرادیان و ماتریس هسین در $\\mathbf{x}_0 = (1, 4)$:',
          en: 'Step 1 — Evaluate objective, gradient, and Hessian at $\\mathbf{x}_0 = (1, 4)$:',
          latex: 'f(1,4) = 0.5(-2)^2 + 4(1)^2 = 6.0, \\quad \\nabla f(1,4) = \\begin{bmatrix} x-3 \\\\ 8(y-3) \\end{bmatrix} = \\begin{bmatrix} -2 \\\\ 8 \\end{bmatrix}, \\quad \\mathbf{H} = \\begin{bmatrix} 1 & 0 \\\\ 0 & 8 \\end{bmatrix}',
        },
        {
          fa: 'گام ۲ — اجرای یک گام نزول گرادیان با $\\alpha = 0.15$ (پایدار چون $\\alpha < 2/8 = 0.25$):',
          en: 'Step 2 — Perform one steepest-descent step with $\\alpha = 0.15 < 2/8 = 0.25$:',
          latex: '\\mathbf{x}_1^{\\text{GD}} = \\begin{bmatrix} 1 \\\\ 4 \\end{bmatrix} - 0.15\\begin{bmatrix} -2 \\\\ 8 \\end{bmatrix} = \\begin{bmatrix} 1.30 \\\\ 2.80 \\end{bmatrix} \\implies f(1.30, 2.80) = 0.5(-1.7)^2 + 4(-0.2)^2 = 1.605',
        },
        {
          fa: 'گام ۳ — اجرای یک گام روش نیوتن با مقیاس‌دهی انحنا:',
          en: 'Step 3 — Perform one Newton step incorporating curvature $\\mathbf{H}^{-1}$:',
          latex: '\\mathbf{x}_1^{\\text{Newton}} = \\begin{bmatrix} 1 \\\\ 4 \\end{bmatrix} - \\begin{bmatrix} 1 & 0 \\\\ 0 & 1/8 \\end{bmatrix}\\begin{bmatrix} -2 \\\\ 8 \\end{bmatrix} = \\begin{bmatrix} 1+2 \\\\ 4-1 \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ 3 \\end{bmatrix} \\implies f(3,3) = 0',
        },
      ],
      answerFa: 'نزول گرادیان مقدار $f$ را از $6.0$ به $1.605$ کاهش داد و از $y=3$ رد شد (شروع زیگزاگ)، اما روش نیوتن در همان گام اول دقیقاً به کمینه سراسری $(3, 3)$ رسید!',
      answerEn: 'Gradient descent dropped $f$ from $6.0$ to $1.605$ (overshooting $y=3$), whereas Newton landed directly on the exact optimum $(3,3)$ in a single step.',
    },
    diagramType: 'math_i_grad_kkt',
    diagramCaptionFa: 'مسیر زیگزاگی نزول گرادیان روی خطوط تراز بیضوی در کنار تفسیر هندسی بهینه‌سازی مقید.',
    diagramCaptionEn: 'Zig-zag gradient descent trajectory across elliptic contours alongside constrained KKT geometry.',
    commonMistakesFa: [
      'انتخاب نرخ گام $\\alpha$ بزرگ‌تر از $2/\\lambda_{\\max}$ که باعث جهش و واگرایی شدید الگوریتم می‌شود (در آزمایشگاه ۱۴ روی دره بیضوی $\\alpha=0.28$ را امتحان کنید!).',
      'هم‌مقیاس نکردن متغیرهایی که واحدهای بسیار متفاوت دارند (مثلاً عرض به متر و مدول الاستیسیته به پاسکال) که عدد شرطی هسین را میلیون‌ها برابر بدتر می‌کند.',
    ],
    commonMistakesEn: [
      'Choosing $\\alpha > 2/\\lambda_{\\max}$, causing immediate oscillation and divergence.',
      'Failing to normalize variables of vastly different orders of magnitude, blowing up Hessian conditioning.',
    ],
    practicalNotesFa: [
      'همیشه پیش از اجرای بهینه‌ساز غیرخطی، متغیرهای تصمیم را بی‌بعدسازی یا هم‌مقیاس کنید تا خطوط تراز به دایره نزدیک‌تر شوند.',
      'برای توابع غیرمحدب، ترکیب جست‌وجوی خطی (Backtracking Line Search) با BFGS استاندارد صنعتی مهندسی است.',
    ],
    practicalNotesEn: [
      'Normalize design variables prior to optimization so level sets are well-conditioned.',
      'BFGS paired with Armijo backtracking line search is the engineering workhorse for smooth nonlinear problems.',
    ],
    exercises: [
      {
        id: 'ex_i3_1',
        questionFa: 'در مثال بالا ($\\mathbf{H} = \\text{diag}(1, 8)$)، حداکثر نرخ گام مجاز $\\alpha_{\\max}$ برای پایداری نزول گرادیان چقدر است و اگر $\\alpha = 0.30$ بگذاریم چه رخ می‌دهد؟',
        questionEn: 'For $\\mathbf{H}=\\text{diag}(1,8)$, what is the stability limit $\\alpha_{\\max}$ for gradient descent, and what happens if $\\alpha=0.30$?',
        solutionFa: 'بزرگ‌ترین مقدار ویژه $\\lambda_{\\max} = 8$ است؛ پس $\\alpha_{\\max} = 2/8 = 0.25$. با $\\alpha = 0.30$، ضریب رشد خطای مؤلفه $y$ برابر $1 - 0.30(8) = -1.4$ می‌شود که قدرمطلق آن بزرگ‌تر از ۱ است و الگوریتم نوسانی واگرا می‌گردد.',
        solutionEn: '$\\alpha_{\\max}=2/8=0.25$. At $\\alpha=0.30$, the $y$-amplification factor is $1-2.4=-1.4$ ($|-1.4|>1$), causing oscillatory divergence.',
        solutionLatex: '\\alpha_{\\max} = \\frac{2}{\\lambda_{\\max}} = \\frac{2}{8} = 0.25, \\qquad |1 - 0.30 \\times 8| = 1.4 > 1 \\;(\\text{واگرا})',
      },
    ],
    summaryFa:
      'نزول گرادیان ساده و کم‌هزینه است اما به عدد شرطی $\\kappa$ و نرخ گام $\\alpha$ حساس است؛ روش‌های نیوتن و شبه‌نیوتن (BFGS) با بهره‌گیری از انحنا، همگرایی سریع‌تر و پایدارتری در مسائل غیرخطی عمران فراهم می‌کنند.',
    summaryEn:
      'Gradient descent is simple yet sensitive to $\\kappa$ and $\\alpha$, whereas Newton and quasi-Newton (BFGS) methods exploit curvature for fast, robust nonlinear engineering convergence.',
    references: [
      'Nocedal & Wright, Numerical Optimization (2nd Ed.) — Chapters 3 & 6 (Line Search & BFGS)',
      'Bazaraa, Sherali & Shetty, Nonlinear Programming (3rd Ed.) — Chapter 8',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_optimization_lab',
      interactiveSandboxDefaultTab: 'gd_contour_lab',
      bibliographyIds: ['bib_nocedal_2e', 'bib_bazaraa_3e'],
      crossFacultyLinks: [
        { facultyId: 'fac03', lessonId: 'f3_shear_strength', labelFa: 'جست‌وجوی بحرانی و کالیبراسیون پارامترهای ژئوتکنیک', labelEn: 'Critical Geotech Optimization & Calibration', relationFa: 'کاربرد نزول گرادیان و BFGS در یافتن ضریب اطمینان کمینه شیروانی و برازش مدل خاک', relationEn: 'Using gradient/BFGS methods to locate critical slip circles and calibrate soil models', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_i3_1', category: 'formula', frontFa: 'شرط پایداری نرخ گام $\\alpha$ در نزول گرادیان یک تابع درجه‌دوم چیست؟', frontEn: 'What is the gradient descent stability bound for a quadratic?', backFa: '$0 < \\alpha < 2/\\lambda_{\\max}(\\mathbf{H})$؛ فراتر از آن نوسان واگرا رخ می‌دهد.', backEn: '$0 < \\alpha < 2/\\lambda_{\\max}(\\mathbf{H})$; larger $\\alpha$ diverges.' },
      ],
    },
  },

  // =========================================================================
  // MATH-I4: Constrained Optimization (KKT), Stopping Criteria & Sensitivity
  // =========================================================================
  f12_i4: {
    subtopicId: 'f12_i4',
    facultyId: 'fac12',
    code: 'MATH-I4',
    titleFa: 'بهینه‌سازی مقید (KKT)، الگوریتم‌های عددی، معیار توقف و تحلیل حساسیت',
    titleEn: 'Constrained Optimization (KKT), Numerical Algorithms, Stopping Criteria & Sensitivity',
    prerequisitesFa: [
      'بهینه‌سازی غیرخطی: نزول گرادیان و نیوتن (درس MATH-I3)',
    ],
    prerequisitesEn: [
      'Nonlinear Optimization: Gradient & Newton Methods (MATH-I3)',
    ],
    learningObjectivesFa: [
      'نوشتن و تفسیر چهار شرط کاروش-کون-تاکر (KKT) برای مسائل بهینه‌سازی مقید با قیود نامساوی مهندسی.',
      'آشنایی با روش‌های عددی مقید (تابع جریمه Penalty، گرادیان تصویری، SQP و نقطه داخلی) و طراحی معیارهای توقف مطمئن.',
      'تفسیر ضرایب لاگرانژ $\\mu_i^*$ به‌عنوان نرخ حساسیت (قیمت سایه غیرخطی) طرح بهینه نسبت به تغییر قیود آیین‌نامه‌ای.',
    ],
    learningObjectivesEn: [
      'Formulate and interpret the four Karush-Kuhn-Tucker (KKT) conditions for inequality-constrained design.',
      'Understand penalty, projected-gradient, SQP, and interior-point solvers alongside proper stopping criteria.',
      'Interpret KKT multipliers $\\mu_i^*$ as design sensitivities to constraint tightening or relaxation.',
    ],
    introductionFa:
      'در دنیای واقعی مهندسی، نقطه بهینه تقریباً هیچ‌گاه درون ناحیه آزاد قرار نمی‌گیرد، بلکه روی **مرز یک یا چند قید آیین‌نامه‌ای** (مثل حداکثر خیز مجاز، حداقل آرماتور یا سقف بودجه) می‌نشیند! شرایط KKT تعمیم دقیق ضرایب لاگرانژ برای قیود نامساوی هستند و هم‌زمان به مهندس می‌گویند کدام قید گلوگاه اصلی طرح است.',
    introductionEn:
      'Real engineering optima almost always lie on active code boundaries (deflection limits, stress caps, or budgets). The KKT conditions generalize Lagrange multipliers to inequalities and directly identify design bottlenecks.',
    conceptualExplanationFa: [
      '۱. لاگرانژین و چهار شرط KKT: برای $\\min f(\\mathbf{x})$ با قیود $g_i(\\mathbf{x}) \\le 0$، تابع لاگرانژین $\\mathcal{L}(\\mathbf{x},\\boldsymbol{\\mu}) = f(\\mathbf{x}) + \\sum \\mu_i g_i(\\mathbf{x})$ تعریف می‌شود. در نقطه بهینه $\\mathbf{x}^*$: (الف) ایستایی: $\\nabla f(\\mathbf{x}^*) + \\sum \\mu_i^* \\nabla g_i(\\mathbf{x}^*) = \\mathbf{0}$؛ (ب) شدنی اولیه: $g_i(\\mathbf{x}^*) \\le 0$؛ (ج) شدنی دوگان: $\\mu_i^* \\ge 0$؛ و (د) مکمل بودن (Complementary Slackness): $\\mu_i^* g_i(\\mathbf{x}^*) = 0$.',
      '۲. تفسیر هندسی زیبا: شرط مکمل بودن می‌گوید یا قید غیرفعال است ($g_i < 0 \\implies \\mu_i^* = 0$) یا فعال است ($g_i = 0$ و $\\mu_i^* \\ge 0$). در حالت فعال، $-\\nabla f$ دقیقاً در جهت $\\nabla g_i$ (به سمت بیرون ناحیه شدنی) قرار می‌گیرد؛ یعنی هر حرکتی که تابع هدف را کمتر کند، قید را نقض می‌کند!',
      '۳. الگوریتم‌های عددی مقید و معیار توقف: روش‌های تابع جریمه ($f + \\rho \\sum \\max(0,g_i)^2$)، گرادیان تصویری (پیاده‌سازی‌شده در آزمایشگاه ۱۴) و SQP (برنامه‌ریزی درجه‌دوم متوالی) مسائل مقید را عددی حل می‌کنند. هرگز تنها به معیار $|f_{k+1}-f_k| < \\epsilon$ بسنده نکنید؛ معیار توقف استاندارد باید هم‌زمان نقض قید ($\\max g_i \\le \\epsilon_g$) و باقیمانده KKT ($\\|\\nabla_x \\mathcal{L}\\| \\le \\epsilon_k$) را کنترل کند.',
      '۴. قضیه حساسیت (Sensitivity Theorem): اگر سمت راست قید فعال $g_i(\\mathbf{x}) \\le b_i$ را به اندازه کوچک $\\Delta b_i$ آزادتر کنیم، تغییر تقریبی هزینه بهینه برابر $\\Delta f^* \\approx -\\mu_i^* \\Delta b_i$ است. این یعنی ضریب $\\mu_i^*$ ارزش اقتصادی دقیق تغییر هر قید آیین‌نامه‌ای را فاش می‌کند.',
    ],
    conceptualExplanationEn: [
      '1. The four KKT conditions: stationarity $\\nabla f + \\sum \\mu_i \\nabla g_i = 0$, primal feasibility $g_i \\le 0$, dual feasibility $\\mu_i \\ge 0$, and complementary slackness $\\mu_i g_i = 0$.',
      '2. Geometrically, at an active constraint, $-\\nabla f$ points strictly into the infeasible side along $\\nabla g_i$.',
      '3. Numerical solvers (Penalty, Projected Gradient, SQP, Interior-Point) require multi-part stopping checks covering feasibility violation and KKT residual.',
      '4. Sensitivity theorem: $\\partial f^*/\\partial b_i = -\\mu_i^*$ quantifies the exact marginal cost of tightening or relaxing constraint $i$.',
    ],
    definitions: [
      {
        termFa: 'شرط مکمل بودن (Complementary Slackness)',
        termEn: 'Complementary Slackness ($\\mu_i^* g_i(\\mathbf{x}^*) = 0$)',
        defFa: 'ضمانت می‌کند که قید غیرفعال ($g_i < 0$) ضریب لاگرانژ صفر دارد و تنها قیود فعال روی مرز ($g_i = 0$) می‌توانند ضریب مثبت داشته باشند.',
        defEn: 'Ensures inactive constraints carry zero multiplier while active boundary constraints may have $\\mu_i^* > 0$.',
      },
      {
        termFa: 'برنامه‌ریزی درجه‌دوم متوالی (SQP)',
        termEn: 'Sequential Quadratic Programming (SQP)',
        defFa: 'الگوریتم قدرتمند بهینه‌سازی غیرخطی مقید که در هر تکرار یک زیرمسئله درجه‌دوم با قیود خطی‌شده حل می‌کند.',
        defEn: 'Flagship constrained nonlinear solver solving a sequence of quadratic subproblems with linearized constraints.',
      },
    ],
    formulas: [
      {
        nameFa: 'دستگاه شرایط بهینگی کاروش-کون-تاکر (KKT)',
        nameEn: 'Karush-Kuhn-Tucker (KKT) Optimality Conditions',
        latex: '\\nabla f(\\mathbf{x}^*) + \\sum_{i=1}^m \\mu_i^* \\nabla g_i(\\mathbf{x}^*) = \\mathbf{0}, \\quad g_i(\\mathbf{x}^*) \\le 0, \\quad \\mu_i^* \\ge 0, \\quad \\mu_i^* g_i(\\mathbf{x}^*) = 0',
        symbolsFa: '$\\mu_i^*$: ضرایب KKT (لاگرانژ) متناظر با قیود نامساوی.',
        symbolsEn: '$\\mu_i^*$: KKT multipliers associated with inequality constraints.',
      },
      {
        nameFa: 'قضیه تحلیل حساسیت قید فعال',
        nameEn: 'Active Constraint Sensitivity Relation',
        latex: '\\text{for } g_i(\\mathbf{x}) \\le b_i: \\qquad \\frac{\\partial f^*}{\\partial b_i} = -\\mu_i^* \\implies \\Delta f^* \\approx -\\mu_i^* \\Delta b_i',
        symbolsFa: 'هر چه $\\mu_i^*$ بزرگ‌تر باشد، آزادسازی قید $i$ صرفه‌جویی بیشتری در تابع هدف ایجاد می‌کند.',
        symbolsEn: 'Larger $\\mu_i^*$ indicates greater objective reduction per unit relaxation of $b_i$.',
      },
    ],
    units: [
      { quantityFa: 'ضریب لاگرانژ $\\mu_i^*$', quantityEn: 'KKT Multiplier $\\mu_i^*$', siUnit: '[f] / [g_i]', noteFa: 'واحد تابع هدف تقسیم بر واحد قید $i$', noteEn: 'Objective units per unit of constraint $i$' },
      { quantityFa: 'تلورانس توقف ($\\epsilon_g, \\epsilon_k$)', quantityEn: 'Stopping Tolerances', siUnit: 'dimensionless / scaled', noteFa: 'معمولاً $10^{-6}$ تا $10^{-4}$ روی مقادیر بی‌بعد', noteEn: 'Typically $10^{-6}$ to $10^{-4}$ on scaled residuals' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): حل تحلیلی KKT و پیش‌بینی حساسیت تغییر قید',
      titleEn: 'Worked Example (Hypothetical): Analytical KKT Solution & Constraint Sensitivity',
      givenFa: 'تابع هزینه $f(x,y) = (x - 3)^2 + (y - 3)^2$ را تحت قید بودجه $g(x,y) = x + y - 4 \\le 0$ کمینه کنید، ضریب KKT ($\\mu^*$) را بیابید و کاهش هزینه را هنگام افزایش سقف بودجه از $4.0$ به $4.1$ برآورد نمایید.',
      givenEn: 'Minimize $f(x,y)=(x-3)^2+(y-3)^2$ subject to $x+y-4 \\le 0$. Find $(x^*, y^*, \\mu^*)$ and estimate $\\Delta f^*$ when budget rises from $4.0$ to $4.1$.',
      steps: [
        {
          fa: 'گام ۱ — بررسی بهینه نامقید $(3,3)$: چون $3 + 3 = 6 > 4$، نقطه نامقید خارج از ناحیه شدنی است؛ پس قید فعال است ($x + y = 4$).',
          en: 'Step 1 — Unconstrained optimum $(3,3)$ violates $3+3=6 > 4$, so the constraint is active ($x+y=4$).',
          latex: 'g(3,3) = 6 - 4 = +2 > 0 \\implies g(x^*, y^*) = x^* + y^* - 4 = 0',
        },
        {
          fa: 'گام ۲ — اعمال شرط ایستایی KKT ($\\nabla f + \\mu \\nabla g = 0$ با $\\nabla g = [1, 1]^T$):',
          en: 'Step 2 — Solve KKT stationarity with $\\nabla g = [1, 1]^T$:',
          latex: '2(x^*-3) + \\mu^* = 0, \\quad 2(y^*-3) + \\mu^* = 0 \\implies x^* = y^* = 2.0, \\quad \\mu^* = 2(3-2) = 2.0 > 0',
        },
        {
          fa: 'گام ۳ — مقدار بهینه و پیش‌بینی حساسیت برای $\\Delta b = +0.1$:',
          en: 'Step 3 — Optimal objective and sensitivity estimate for $\\Delta b = +0.1$:',
          latex: 'f^*(2,2) = (-1)^2 + (-1)^2 = 2.0, \\qquad \\Delta f^* \\approx -\\mu^* \\Delta b = -2.0(0.1) = -0.20 \\;\\;(\\text{دقیق: } 1.805 - 2.0 = -0.195)',
        },
      ],
      answerFa: 'نقطه بهینه مقید $(x^*, y^*) = (2.0, 2.0)$ با $f^* = 2.0$ و ضریب $\\mu^* = 2.0 > 0$؛ افزایش $0.1$ واحد بودجه هزینه را حدود $0.20$ واحد کاهش می‌دهد.',
      answerEn: 'Constrained optimum $(2.0, 2.0)$, $f^*=2.0$, $\\mu^*=2.0$; relaxing the limit by $+0.1$ saves $\\approx 0.20$ (exact $-0.195$).',
    },
    diagramType: 'math_i_grad_kkt',
    diagramCaptionFa: 'هم‌راستایی معکوس $\\nabla f$ و $\\nabla g$ روی مرز قید فعال در نقطه KKT (سمت راست).',
    diagramCaptionEn: 'Opposing alignment of $\\nabla f$ and $\\nabla g$ at an active boundary KKT point (right panel).',
    commonMistakesFa: [
      'پذیرش ضریب لاگرانژ منفی ($\\mu^* < 0$) برای قید کمینه‌سازی $g \\le 0$؛ منفی بودن $\\mu^*$ نشان می‌دهد قید به اشتباه فعال فرض شده است!',
      'توقف زودهنگام الگوریتم در یک قوس مسطح فقط به دلیل کوچک بودن $|f_{k+1}-f_k|$ در حالی که باقیمانده گرادیان هنوز بزرگ است.',
    ],
    commonMistakesEn: [
      'Accepting a negative multiplier $\\mu^* < 0$ for a minimization constraint $g \\le 0$.',
      'Stopping prematurely on flat valleys using only $|f_{k+1}-f_k|$ without checking KKT residuals.',
    ],
    practicalNotesFa: [
      'در تب ۱ آزمایشگاه ۱۴ تیک «اعمال قید مهندسی» را بزنید تا مقدار زنده ضریب لاگرانژ $\\mu^*$ را روی مرز قید ببینید.',
      'تحلیل حساسیت پس از حل بهینه‌سازی به مهندس کمک می‌کند بفهمد کدام قید بیشترین هزینه را به پروژه تحمیل کرده است.',
    ],
    practicalNotesEn: [
      'Toggle the constraint checkbox in Lab 14 to watch the live KKT multiplier $\\mu^*$ activate on the boundary.',
      'Post-optimality sensitivity reveals which code limit drives the largest project cost.',
    ],
    exercises: [
      {
        id: 'ex_i4_1',
        questionFa: 'در مثال بالا اگر قید بودجه به $x + y \\le 7$ تغییر یابد، نقطه بهینه $(x^*, y^*)$ و ضریب $\\mu^*$ چه می‌شوند؟',
        questionEn: 'If the constraint changes to $x + y \\le 7$, what are $(x^*, y^*)$ and $\\mu^*$?',
        solutionFa: 'بهینه نامقید $(3,3)$ دارای $3+3=6 < 7$ است؛ پس قید غیرفعال است ($g = -1 < 0$) و طبق شرط مکمل بودن $\\mu^* = 0$ و $(x^*, y^*) = (3,3)$ با $f^* = 0$ خواهد بود.',
        solutionEn: 'Unconstrained $(3,3)$ is feasible ($6<7$), so the constraint is inactive: $\\mu^*=0$, $(x^*,y^*)=(3,3)$, $f^*=0$.',
        solutionLatex: 'g(3,3) = 6 - 7 = -1 < 0 \\implies \\mu^* = 0, \\quad (x^*,y^*)=(3,3)',
      },
    ],
    summaryFa:
      'شرایط KKT چهارچوب دقیق تشخیص بهینگی در مسائل مقید مهندسی هستند و ضرایب $\\mu_i^*$ آن‌ها ابزار مستقیم تحلیل حساسیت و شناسایی گلوگاه‌های طراحی به‌شمار می‌آیند.',
    summaryEn:
      'KKT conditions rigorously characterize constrained engineering optima, while their multipliers $\\mu_i^*$ quantify sensitivity to code and resource limits.',
    references: [
      'Nocedal & Wright, Numerical Optimization (2nd Ed.) — Chapters 12 & 18 (KKT & SQP)',
      'Bazaraa, Sherali & Shetty, Nonlinear Programming (3rd Ed.) — Chapter 4 (KKT)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_optimization_lab',
      interactiveSandboxDefaultTab: 'gd_contour_lab',
      bibliographyIds: ['bib_nocedal_2e', 'bib_bazaraa_3e'],
      crossFacultyLinks: [
        { facultyId: 'fac10', lessonId: 'f10_planning', labelFa: 'زمان‌بندی و موازنه زمان-هزینه پروژه', labelEn: 'Time-Cost Trade-Off Scheduling', relationFa: 'بهینه‌سازی مقید زمان فشرده‌سازی پروژه با قیود مسیر بحرانی و بودجه', relationEn: 'Constrained project crashing under critical-path and budget limits', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_i4_1', category: 'conceptual', frontFa: 'ضریب لاگرانژ $\\mu_i^*$ یک قید فعال چه معنای مهندسی دارد؟', frontEn: 'What does an active KKT multiplier $\\mu_i^*$ signify?', backFa: 'نرخ کاهش تابع هدف به ازای یک واحد آزادسازی قید $i$ ($\\partial f^*/\\partial b_i = -\\mu_i^*$).', backEn: 'The rate of objective reduction per unit relaxation of constraint $i$.' },
      ],
    },
  },

  // =========================================================================
  // MATH-I5: Integrated Civil Optimization Case Studies
  // =========================================================================
  f12_i5: {
    subtopicId: 'f12_i5',
    facultyId: 'fac12',
    code: 'MATH-I5',
    titleFa: 'کاربردهای یکپارچه بهینه‌سازی در طراحی سازه، شبکه آب، حمل‌ونقل و مدیریت ساخت',
    titleEn: 'Civil Optimization Case Studies: Structures, Water Networks, Transport & Construction',
    prerequisitesFa: [
      'بهینه‌سازی مقید (KKT) و تحلیل حساسیت (درس MATH-I4)',
      'برنامه‌ریزی خطی (LP) و روش سیمپلکس (درس MATH-I2)',
    ],
    prerequisitesEn: [
      'Constrained Optimization & Sensitivity (MATH-I4)',
      'Linear Programming & Simplex (MATH-I2)',
    ],
    learningObjectivesFa: [
      'طراحی کمینه‌وزن یک سازه خرپایی/قابی با قیود تنش مجاز و تغییرمکان و تفکیک بهینه‌سازی ابعادی، شکلی و توپولوژی.',
      'فرمول‌بندی بهینه‌سازی اقتصادی قطر لوله‌های شبکه آبرسانی (قید افت فشار هیزن-ویلیامز) و تخصیص جریان در شبکه حمل‌ونقل.',
      'آشنایی با بهینه‌سازی چندهدفه (جبهه پارتو: هزینه در برابر ایمنی یا زمان در برابر هزینه) در تصمیم‌گیری کلان عمران.',
    ],
    learningObjectivesEn: [
      'Formulate minimum-weight truss/frame sizing under stress and drift limits, distinguishing sizing, shape, and topology optimization.',
      'Formulate economical pipe-network sizing and traffic network assignment optimization models.',
      'Apply multi-objective Pareto trade-offs (cost vs. reliability or time vs. cost) in civil decision-making.',
    ],
    introductionFa:
      'در این درس جمع‌بندی مسیر I، تمام ابزارهایی را که آموختیم — از مشتق و LP تا گرادیان و KKT — در چهار حوزه کلیدی مهندسی عمران کنار هم می‌گذاریم: طراحی سبک‌وزن سازه‌ها، شبکه‌های آبرسانی اقتصادی، تعادل ترافیک شهری و موازنه زمان-هزینه در مدیریت ساخت.',
    introductionEn:
      'This capstone Track I lesson unifies LP, gradient methods, and KKT theory across four flagship civil domains: minimum-weight structures, economical water pipe networks, urban traffic equilibrium, and time-cost construction trade-offs.',
    conceptualExplanationFa: [
      '۱. سه سطح بهینه‌سازی سازه: (الف) بهینه‌سازی ابعادی (Sizing): یافتن سطح مقطع بهینه اعضا ($A_i$) در هندسه ثابت؛ (ب) بهینه‌سازی شکلی (Shape): تغییر مختصات گره‌ها مانند ارتفاع بهینه خرپا $h^*$؛ (ج) بهینه‌سازی توپولوژی (Topology): یافتن چیدمان بهینه مصالح درون یک فضای طراحی (که اغلب فرم‌های خرپایی و قوسی کلاسیک را بازتولید می‌کند!).',
      '۲. بهینه‌سازی شبکه لوله‌کشی آب: هدف کمینه‌سازی هزینه کل لوله‌ها ($\\sum c(D_k) L_k$) و پمپاژ است، با قیود بقای جرم در گره‌ها ($\\sum Q = 0$)، حداقل فشار بهره‌برداری در مصرف‌کننده‌ها ($H_j \\ge H_{\\min}$) و انتخاب از قطرهای تجاری گسسته (MINLP).',
      '۳. بهینه‌سازی شبکه حمل‌ونقل (اصل واردروپ): توزیع جریان ترافیک بین مسیرهای جایگزین به‌صورت یک مسئله بهینه‌سازی محدب (مدل بکمن) فرموله می‌شود که در آن زمان سفر مسیرهای فعال برابر و کمینه می‌شود.',
      '۴. بهینه‌سازی چندهدفه و جبهه پارتو (Pareto Front): در پروژه‌های واقعی اغلب دو هدف متضاد داریم (مثلاً کمینه‌سازی هم‌زمان هزینه ساخت و زمان اجرا، یا هزینه و احتمال خرابی). مجموعه‌ای از طرح‌ها که در هیچ‌کدام نمی‌توان یک هدف را بدون بدتر کردن هدف دیگر بهبود داد، «جبهه پارتو» نامیده می‌شود و تصمیم نهایی مهندسی از میان نقاط روی این منحنی انتخاب می‌گردد.',
    ],
    conceptualExplanationEn: [
      '1. Structural optimization spans sizing ($A_i$), shape (nodal geometry like truss height $h^*$), and topology (material layout).',
      '2. Water distribution optimization minimizes pipe + pumping costs subject to nodal continuity, pressure heads $H_j \\ge H_{\\min}$, and discrete commercial diameters.',
      '3. Urban traffic assignment (Wardrop equilibrium) reduces to Beckmann convex optimization over link travel-time integrals.',
      '4. Multi-objective civil decisions (cost vs. time, cost vs. safety) yield a Pareto frontier of non-dominated optimal trade-offs.',
    ],
    definitions: [
      {
        termFa: 'جبهه پارتو (Pareto Frontier)',
        termEn: 'Pareto Frontier',
        defFa: 'مجموعه جواب‌های نامغلوب در بهینه‌سازی چندهدفه که بهبود هر هدف در آن‌ها مستلزم افت دست‌کم یک هدف دیگر است.',
        defEn: 'Set of non-dominated multi-objective designs where improving one metric requires worsening another.',
      },
      {
        termFa: 'طراحی با تنش یکنواخت (Fully Stressed Design)',
        termEn: 'Fully Stressed Design (FSD)',
        defFa: 'در خرپاهای معین استاتیکی تحت یک حالت بارگذاری، طرح کمینه‌وزن وقتی رخ می‌دهد که تمام اعضا دقیقاً به تنش مجاز خود برسند.',
        defEn: 'For determinate trusses under a single load case, minimum weight occurs when every bar reaches its allowable stress.',
      },
    ],
    formulas: [
      {
        nameFa: 'حجم کل خرپای دو میله‌ای متقارن بر حسب ارتفاع $h$',
        nameEn: 'Total Volume of a Symmetric Two-Bar Truss vs. Height $h$',
        latex: 'V(h) = 2\\,A\\,L = 2\\left(\\frac{P\\sqrt{a^2+h^2}}{2h\\,\\sigma_{\\text{all}}}\\right)\\sqrt{a^2+h^2} = \\frac{P}{\\sigma_{\\text{all}}}\\left(\\frac{a^2}{h} + h\\right)',
        symbolsFa: '$P$: بار قائم؛ $2a$: دهانه تکیه‌گاه‌ها؛ $h$: ارتفاع رأس خرپا؛ $\\sigma_{\\text{all}}$: تنش مجاز فولاد.',
        symbolsEn: '$P$: vertical load; $2a$: support span; $h$: truss apex height; $\\sigma_{\\text{all}}$: allowable stress.',
      },
      {
        nameFa: 'اسکالرسازی وزن‌دار برای تولید نقاط جبهه پارتو',
        nameEn: 'Weighted-Sum Scalarization for Pareto Front',
        latex: '\\min_{\\mathbf{x} \\in \\mathcal{F}} \\; w\\,\\tilde{f}_1(\\mathbf{x}) + (1 - w)\\,\\tilde{f}_2(\\mathbf{x}), \\qquad w \\in [0, 1]',
        symbolsFa: '$\\tilde{f}_1, \\tilde{f}_2$: اهداف بی‌بعدشده (مثلاً هزینه و زمان)؛ با تغییر وزن $w$ نقاط مختلف جبهه پارتو به دست می‌آید.',
        symbolsEn: '$\\tilde{f}_1, \\tilde{f}_2$: normalized objectives; sweeping $w\\in[0,1]$ traces convex Pareto points.',
      },
    ],
    units: [
      { quantityFa: 'حجم و جرم سازه بهینه', quantityEn: 'Optimal Structural Volume & Mass', siUnit: 'm³ / kg', noteFa: '$m = \\rho V$ با $\\rho_{\\text{steel}} \\approx 7850\\,\\text{kg/m}^3$', noteEn: '$m = \\rho V$ with $\\rho_{\\text{steel}} \\approx 7850\\,\\text{kg/m}^3$' },
      { quantityFa: 'تنش مجاز $\\sigma_{\\text{all}}$', quantityEn: 'Allowable Stress', siUnit: 'MPa (N/mm²)', noteFa: '$1\\,\\text{MPa} = 10^6\\,\\text{N/m}^2$', noteEn: '$1\\,\\text{MPa} = 10^6\\,\\text{N/m}^2$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): بهینه‌سازی هم‌زمان شکل و سطح مقطع خرپای دو میله‌ای',
      titleEn: 'Worked Example (Hypothetical): Combined Shape & Sizing Optimization of a Two-Bar Truss',
      givenFa: 'یک خرپای متقارن دو میله‌ای با نیم‌دهانه $a = 3.0\\,\\text{m}$ بار قائم $P = 100\\,\\text{kN}$ را تحمل می‌کند (داده آموزشی فرضی). تنش مجاز فولاد $\\sigma_{\\text{all}} = 150\\,\\text{MPa}$ و چگالی آن $\\rho = 7850\\,\\text{kg/m}^3$ است. ارتفاع بهینه $h^*$، کمترین حجم فولاد $V_{\\min}$ و کمترین جرم سازه $m_{\\min}$ را بیابید.',
      givenEn: 'A symmetric two-bar steel truss (half-span $a=3.0\\,\\text{m}$) carries vertical load $P=100\\,\\text{kN}$ with $\\sigma_{\\text{all}}=150\\,\\text{MPa}$ and $\\rho=7850\\,\\text{kg/m}^3$. Find optimal height $h^*$, minimum volume $V_{\\min}$, and mass $m_{\\min}$.',
      steps: [
        {
          fa: 'گام ۱ — کمینه‌سازی تابع حجم $V(h) = \\frac{P}{\\sigma_{\\text{all}}}\\left(\\frac{a^2}{h} + h\\right)$ با مشتق‌گیری نسبت به $h$:',
          en: 'Step 1 — Differentiate $V(h)$ with respect to truss height $h$:',
          latex: '\\frac{dV}{dh} = \\frac{P}{\\sigma_{\\text{all}}}\\left(-\\frac{a^2}{h^2} + 1\\right) = 0 \\implies h^* = a = 3.0\\,\\text{m} \\quad (\\theta^* = 45^\\circ)',
        },
        {
          fa: 'گام ۲ — کنترل شرط مرتبه دوم ($d^2V/dh^2 > 0$) و محاسبه کمترین حجم فولاد:',
          en: 'Step 2 — Verify convexity ($d^2V/dh^2 > 0$) and compute minimum steel volume:',
          latex: 'V_{\\min} = \\frac{100\\times 10^3\\,\\text{N}}{150\\times 10^6\\,\\text{N/m}^2}\\left(\\frac{3^2}{3} + 3\\right) = \\frac{1}{1500}\\times 6.0 = 0.0040\\,\\text{m}^3 = 4000\\,\\text{cm}^3',
        },
        {
          fa: 'گام ۳ — محاسبه سطح مقطع هر میله و جرم کل بهینه فولاد:',
          en: 'Step 3 — Compute bar cross-sectional area and total optimal steel mass:',
          latex: 'L^* = 3\\sqrt{2} \\approx 4.243\\,\\text{m}, \\quad A^* = \\frac{4000}{2\\times 424.3} \\approx 4.714\\,\\text{cm}^2, \\quad m_{\\min} = 7850 \\times 0.0040 = 31.4\\,\\text{kg}',
        },
      ],
      answerFa: 'ارتفاع بهینه $h^* = 3.0\\,\\text{m}$ (زاویه طلایی $45^\\circ$)، کمترین حجم $V_{\\min} = 4000\\,\\text{cm}^3$ و کمترین جرم فولاد $m_{\\min} = 31.4\\,\\text{kg}$.',
      answerEn: 'Optimal height $h^* = 3.0\\,\\text{m}$ ($45^\\circ$ bars), minimum volume $4000\\,\\text{cm}^3$, and minimum mass $m_{\\min} = 31.4\\,\\text{kg}$.',
    },
    diagramType: 'math_i_grad_kkt',
    diagramCaptionFa: 'بهینه‌سازی مقید سازه‌ای: جست‌وجوی کمینه‌وزن در فضای پارامترهای طراحی با رعایت قیود تنش و خیز.',
    diagramCaptionEn: 'Constrained structural optimization searching minimum weight inside stress and deflection limits.',
    commonMistakesFa: [
      'نادیده گرفتن کمانش اعضای فشاری در بهینه‌سازی وزن خرپا؛ در واقعیت برای اعضای فشاری $\\sigma_{\\text{all}}$ تابعی از لاغری $L/r$ است.',
      'انتخاب کورکورانه یک نقطه بدون رسم جبهه پارتو در مسائل چندهدفه که باعث از دست رفتن طرح‌های بسیار متعادل‌تر می‌شود.',
    ],
    commonMistakesEn: [
      'Ignoring Euler buckling in compression members during minimum-weight truss sizing.',
      'Picking a single weighted guess without inspecting the Pareto trade-off frontier.',
    ],
    practicalNotesFa: [
      'زاویه بهینه $45^\\circ$ برای خرپای دو میله‌ای متقارن نشان می‌دهد چرا مهاربندها و اعضای قطری خرپاها در عمل معمولاً حول زاویه ۴۵ درجه طراحی می‌شوند.',
      'پس از بهینه‌سازی پیوسته، مهندس مقاطع یا قطرهای لوله‌ها را به نزدیک‌ترین اندازه استاندارد تجاری رو به بالا گرد کرده و دوباره تمام قیود را کنترل می‌کند.',
    ],
    practicalNotesEn: [
      'The $45^\\circ$ optimum explains why real structural braces and truss diagonals cluster near $45^\\circ$.',
      'Always round continuous optima up to standard commercial sections/pipe diameters and re-verify all constraints.',
    ],
    exercises: [
      {
        id: 'ex_i5_1',
        questionFa: 'در مثال خرپای دو میله‌ای بالا، اگر محدودیت معماری ارتفاع را به $h = 1.5\\,\\text{m}$ محدود کند، حجم فولاد چند درصد نسبت به حالت بهینه ($h^* = 3.0\\,\\text{m}$) افزایش می‌یابد؟',
        questionEn: 'If architectural headroom restricts height to $h=1.5\\,\\text{m}$ in the two-bar truss, by what percentage does steel volume increase?',
        solutionFa: 'برای $h=1.5\\,\\text{m}$ عبارت $(a^2/h + h) = 9/1.5 + 1.5 = 6 + 1.5 = 7.5$ می‌شود که نسبت به مقدار بهینه $6.0$ دقیقاً $25\\%$ افزایش حجم و وزن فولاد ایجاد می‌کند!',
        solutionEn: '$(a^2/h + h) = 9/1.5 + 1.5 = 7.5$ vs. optimal $6.0$, a $25\\%$ increase in steel volume and weight.',
        solutionLatex: '\\frac{V(1.5) - V(3.0)}{V(3.0)} = \\frac{7.5 - 6.0}{6.0} = +25\\%',
      },
    ],
    summaryFa:
      'بهینه‌سازی یکپارچه عمران از طراحی کمینه‌وزن خرپا تا شبکه‌های آب، ترافیک و جبهه پارتو، پیوند زنده ریاضیات با اقتصاد و ایمنی زیرساخت‌هاست.',
    summaryEn:
      'Integrated civil optimization connects mathematical theory directly to minimum-weight structures, water/transport networks, and Pareto-optimal infrastructure decisions.',
    references: [
      'Nocedal & Wright, Numerical Optimization (2nd Ed.) — Practical Engineering Solvers',
      'Hillier & Lieberman, Introduction to Operations Research (11th Ed.) — Network & Multi-Objective Models',
      'Bazaraa, Sherali & Shetty, Nonlinear Programming (3rd Ed.) — Engineering Applications',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_optimization_lab',
      interactiveSandboxDefaultTab: 'gd_contour_lab',
      bibliographyIds: ['bib_nocedal_2e', 'bib_hillier_11e', 'bib_bazaraa_3e'],
      crossFacultyLinks: [
        { facultyId: 'fac04', lessonId: 'f4_intro', labelFa: 'برنامه‌ریزی و تخصیص شبکه حمل‌ونقل', labelEn: 'Transport Network Planning', relationFa: 'کاربرد بهینه‌سازی محدب در توزیع جریان ترافیک شبکه‌های راه', relationEn: 'Convex optimization in highway and urban traffic assignment', direction: 'application' },
        { facultyId: 'fac08', lessonId: 'f8_hydraulics', labelFa: 'طراحی اقتصادی شبکه‌های لوله‌کشی', labelEn: 'Optimal Pipe Network Design', relationFa: 'کمینه‌سازی هزینه قطر لوله‌ها با قیود افت فشار هیدرولیکی', relationEn: 'Minimum-cost pipe sizing under hydraulic head constraints', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_i5_1', category: 'comparison', frontFa: 'تفاوت بهینه‌سازی ابعادی، شکلی و توپولوژی در سازه چیست؟', frontEn: 'What distinguishes sizing, shape, and topology optimization?', backFa: 'ابعادی: تغییر مقطع اعضا؛ شکلی: تغییر مختصات گره‌ها؛ توپولوژی: تعیین چیدمان و حضور/عدم حضور اعضا و حفره‌ها.', backEn: 'Sizing tunes sections; shape moves nodes; topology decides material layout and connectivity.' },
      ],
    },
  },
};
