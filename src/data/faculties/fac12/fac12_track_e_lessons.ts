/**
 * Faculty 12 — Track E: Ordinary Differential Equations (مسیر E: معادلات دیفرانسیل معمولی)
 * Covers all 12 Track E topics across 6 full standard university lessons:
 * - f12_e1 (MATH-E1): ODE Modeling & First-Order ODEs (Separable, Linear, Exact & Integrating Factors)
 * - f12_e2 (MATH-E2): Second-Order Constant-Coefficient ODEs (Homogeneous & Particular Solutions)
 * - f12_e3 (MATH-E3): Initial Value Problems (IVP) & Boundary Value Problems (BVP)
 * - f12_e4 (MATH-E4): Systems of ODEs, State-Space Form & Qualitative Stability
 * - f12_e5 (MATH-E5): Laplace Transform Fundamentals & Impulsive/Step Loading
 * - f12_e6 (MATH-E6): Integrated Civil ODE Applications: Vibration, Transient Flow, Consolidation & Transport
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد و سناریوهای به‌کاررفته در مثال‌ها و آزمایشگاه‌های این درس «داده آموزشی فرضی» برای درک مفاهیم معادلات دیفرانسیل مهندسی عمران هستند و جایگزین تحلیل اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical examples and ODE lab presets are hypothetical educational data for teaching engineering differential equations and do not replace official design calculations.';

export const FAC12_TRACK_E_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-E1: ODE Modeling & 1st-Order ODEs
  // =========================================================================
  f12_e1: {
    subtopicId: 'f12_e1',
    facultyId: 'fac12',
    code: 'MATH-E1',
    titleFa: 'مدل‌سازی با معادلات دیفرانسیل و ODE مرتبه اول (جدایی‌پذیر، خطی، دقیق)',
    titleEn: 'ODE Modeling & First-Order ODEs (Separable, Linear, Exact & Integrating Factors)',
    prerequisitesFa: ['انتگرال معین و روش‌های انتگرال‌گیری (درس MATH-B5)'],
    prerequisitesEn: ['Definite Integrals & Integration Techniques (MATH-B5)'],
    learningObjectivesFa: [
      'تبدیل قوانین پایستگی جرم، آب و انرژی در مهندسی عمران به یک معادله دیفرانسیل معمولی مرتبه اول (ODE).',
      'تشخیص و حل تحلیلی چهار خانواده کلیدی مرتبه اول: جدایی‌پذیر، خطی (با عامل انتگرال‌ساز $\\mu(t)$) و معادلات دقیق.',
      'تفسیر هندسی میدان شیب (Slope Field)، نقاط تعادل ماندگار و مقایسه افت نمایی خطی (BOD) با تخلیه غیرخطی توریچلی.',
    ],
    learningObjectivesEn: [
      'Translate civil engineering conservation laws (mass, water volume, energy) into first-order ODEs.',
      'Classify and solve separable, first-order linear (via integrating factor $\\mu(t)$), and exact ODEs.',
      'Interpret slope fields, steady equilibria, and contrast exponential BOD decay with nonlinear Torricelli drainage.',
    ],
    introductionFa:
      'وقتی می‌خواهید بدانید غلظت آلاینده فاضلاب (BOD) پس از ۵ روز چقدر کاهش می‌یابد، یا یک مخزن آب ذخیره پس از باز شدن شیر در چه مدتی خالی می‌شود، با پدیده‌هایی سروکار دارید که **نرخ تغییر** یک کمیت به خود آن کمیت وابسته است. این دقیقاً تعریف معادله دیفرانسیل معمولی (ODE) است: زبان ریاضی تغییرات زمانی و مکانی در مهندسی آب، محیط‌زیست، ژئوتکنیک و سازه.',
    introductionEn:
      'Whenever the rate of change of a physical quantity depends on its current state—pollutant BOD decay in a river, water level dropping in a reservoir, or thermal cooling of mass concrete—nature writes an Ordinary Differential Equation (ODE).',
    conceptualExplanationFa: [
      '۱. مدل‌سازی از روی موازنه جرم: هر معادله دیفرانسیل مهندسی یک جمله ساده دارد: «نرخ انباشت = نرخ ورودی − نرخ خروجی ± نرخ تولید/مصرف». اگر $y(t)$ غلظت آلاینده با واکنش مرتبه اول باشد، $dy/dt = -k y$ که منجر به افت نمایی $y(t)=y_0 e^{-kt}$ می‌شود.',
      '۲. معادلات جدایی‌پذیر ($g(y)\\,dy = f(t)\\,dt$): هرگاه بتوان تمام متغیرهای $y$ را در یک سمت و $t$ را در سمت دیگر جدا کرد، با انتگرال‌گیری دو طرف به جواب می‌رسیم؛ مانند قانون تخلیه ثقلی توریچلی $dh/dt = -c\\sqrt{h}$.',
      '۳. معادلات خطی مرتبه اول ($y\' + P(t)y = Q(t)$) و عامل انتگرال‌ساز: با ضرب طرفین در عامل انتگرال‌ساز $\\mu(t) = e^{\\int P(t)\\,dt}$، سمت چپ دقیقاً به مشتق حاصل‌ضرب $(\\mu y)\'$ تبدیل می‌شود و با یک انتگرال ساده حل می‌گردد.',
      '۴. معادلات دقیق ($M(x,y)\\,dx + N(x,y)\\,dy = 0$): اگر شرط تساوی مشتقات جزئی متقاطع $M_y = N_x$ برقرار باشد، تابع پتانسیل $\\Psi(x,y) = C$ وجود دارد (درست مشابه خطوط هم‌پتانسیل و خطوط جریان در شبکه نشت!).',
    ],
    conceptualExplanationEn: [
      '1. Conservation modeling: Rate of accumulation = Inflow − Outflow ± Reaction. First-order BOD decay yields $dy/dt = -k y$.',
      '2. Separable ODEs: isolate $y$ and $t$ on opposite sides and integrate (e.g., Torricelli gravity tank drainage $dh/dt = -c\\sqrt{h}$).',
      '3. First-order linear ODEs: multiply $y\' + P(t)y = Q(t)$ by integrating factor $\\mu(t) = e^{\\int P(t)\\,dt}$ to collapse the LHS into $(\\mu y)\'$.',
      '4. Exact ODEs: when $\\partial M/\\partial y = \\partial N/\\partial x$, an implicit potential $\\Psi(x,y) = C$ solves the equation directly.',
    ],
    definitions: [
      {
        termFa: 'مرتبه و خطی بودن ODE',
        termEn: 'Order & Linearity of an ODE',
        defFa: 'مرتبه برابر بالاترین مشتق موجود در معادله است؛ معادله خطی است اگر $y$ و مشتقاتش فقط به توان ۱ باشند و در هم ضرب نشوند.',
        defEn: 'Order is the highest derivative present; an ODE is linear if $y$ and its derivatives appear only to the first power with no products.',
      },
      {
        termFa: 'عامل انتگرال‌ساز $\\mu(t)$ (Integrating Factor)',
        termEn: 'Integrating Factor $\\mu(t)$',
        defFa: 'تابعی که با ضرب آن در یک معادله خطی (یا غیردقیق)، سمت چپ به مشتق کامل تبدیل شده و انتگرال‌پذیر می‌شود.',
        defEn: 'A multiplier $\\mu(t)=\\exp(\\int P(t)\\,dt)$ that transforms a linear ODE into an exact derivative $(\\mu y)\' = \\mu Q$.',
      },
      {
        termFa: 'میدان شیب (Slope Field)',
        termEn: 'Slope Field (Direction Field)',
        defFa: 'نقشه‌ای از پاره‌خط‌های کوتاه با شیب $y\'=f(t,y)$ در صفحه $(t,y)$ که رفتار تمام جواب‌ها را حتی بدون حل تحلیلی آشکار می‌کند.',
        defEn: 'A grid of tangent line segments with slope $f(t,y)$ revealing solution behavior graphically before solving.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول حل معادله خطی مرتبه اول با عامل انتگرال‌ساز',
        nameEn: 'First-Order Linear ODE Solution via Integrating Factor',
        latex: 'y\' + P(t)y = Q(t) \\;\\Longrightarrow\\; \\mu(t) = e^{\\int P(t)\\,dt}, \\quad y(t) = \\frac{1}{\\mu(t)}\\!\\left(\\int \\mu(t)Q(t)\\,dt + C\\right)',
        symbolsFa: '$P(t), Q(t)$: توابع پیوسته روی بازه حل؛ $C$: ثابت انتگرال‌گیری تعیین‌شده از شرط اولیه $y(t_0)=y_0$.',
        symbolsEn: '$P(t), Q(t)$ continuous on interval; $C$ set by initial condition $y(t_0)=y_0$.',
      },
      {
        nameFa: 'شرط دقت معادله دیفرانسیل دقیق و زمان تخلیه توریچلی',
        nameEn: 'Exactness Criterion & Torricelli Drain Time',
        latex: '\\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x}, \\qquad \\frac{dh}{dt} = -c\\sqrt{h} \\;\\Rightarrow\\; t_{\\text{empty}} = \\frac{2\\sqrt{h_0}}{c}',
        symbolsFa: '$h_0$: ارتفاع اولیه آب در مخزن ($\\text{m}$)؛ $c$: ثابت هندسی روزنه ($\\text{m}^{1/2}/\\text{s}$).',
        symbolsEn: '$h_0$: initial tank head ($\\text{m}$); $c$: orifice constant ($\\text{m}^{1/2}/\\text{s}$).',
      },
    ],
    units: [
      { quantityFa: 'ضریب نرخ افت مرتبه اول', quantityEn: 'First-order decay rate', siUnit: '1/s or 1/day', noteFa: 'نماد: $k$', noteEn: 'Symbol: $k$' },
      { quantityFa: 'نیمه‌عمر افت نمایی', quantityEn: 'Exponential half-life', siUnit: 's or day', noteFa: 'نماد: $t_{1/2}$', noteEn: 'Symbol: $t_{1/2}$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): افت غلظت BOD و تراز مخزن آب با ورودی ثابت',
      titleEn: 'Worked Example (Hypothetical): Tank Level Relaxation with Constant Inflow',
      givenFa: 'یک مخزن ذخیره آب (داده آموزشی فرضی) دارای معادله موازنه $\\frac{dh}{dt} + 0.4\\,h = 3.2$ (با $h$ برحسب متر و $t$ برحسب ساعت) و ارتفاع اولیه $h(0) = 2.0\\,\\text{m}$ است. تابع $h(t)$ و تراز ماندگار نهایی را بیابید.',
      givenEn: 'A storage tank satisfies $dh/dt + 0.4h = 3.2$ with $h(0) = 2.0\\,\\text{m}$ (hypothetical data). Find $h(t)$ and the steady-state height.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل عامل انتگرال‌ساز برای معادله خطی با $P(t)=0.4$:',
          en: 'Step 1 — Compute integrating factor for $P(t)=0.4$:',
          latex: '\\mu(t) = e^{\\int 0.4\\,dt} = e^{0.4t}',
        },
        {
          fa: 'گام ۲ — ضرب معادله در $e^{0.4t}$ و انتگرال‌گیری دو طرف:',
          en: 'Step 2 — Multiply by $e^{0.4t}$ and integrate both sides:',
          latex: '\\frac{d}{dt}\\!\\left(e^{0.4t}h\\right) = 3.2\\,e^{0.4t} \\;\\Rightarrow\\; e^{0.4t}h = \\frac{3.2}{0.4}e^{0.4t} + C = 8e^{0.4t} + C',
        },
        {
          fa: 'گام ۳ — اعمال شرط اولیه $h(0)=2$ برای یافتن $C$:',
          en: 'Step 3 — Apply initial condition $h(0)=2$:',
          latex: 'h(t) = 8 + C e^{-0.4t} \\;\\xrightarrow{h(0)=2}\\; 2 = 8 + C \\Rightarrow C = -6',
        },
      ],
      answerFa: '$h(t) = 8 - 6e^{-0.4t}\\,\\text{m}$. با گذشت زمان ($t\\to\\infty$) تراز آب به‌طور مجانبی به تراز تعادل $8\\,\\text{m}$ همگرا می‌شود.',
      answerEn: '$h(t) = 8 - 6e^{-0.4t}\\,\\text{m}$, converging asymptotically to steady equilibrium $8\\,\\text{m}$.',
    },
    diagramType: 'math_e_slope_field',
    diagramCaptionFa: 'میدان شیب ODE مرتبه اول: هر دو شرط اولیه (بالاتر یا پایین‌تر از تعادل) به‌صورت نمایی به تراز تعادل ماندگار $y_\\infty = q/k$ میل می‌کنند.',
    diagramCaptionEn: 'First-order ODE slope field: initial values above or below equilibrium both converge exponentially to $y_\\infty = q/k$.',
    commonMistakesFa: [
      'فراموش کردن ثابت انتگرال‌گیری $C$ قبل از تقسیم بر عامل انتگرال‌ساز $\\mu(t)$ (که باعث خطای شدید در بخش گذرای پاسخ می‌شود).',
      'استفاده از فرمول افت نمایی برای تخلیه ثقلی مخزن، در حالی که سرعت خروجی با $\\sqrt{2gh}$ (غیرخطی) متناسب است نه با $h$.',
    ],
    commonMistakesEn: [
      'Adding $+C$ after dividing by $\\mu(t)$ instead of before dividing by $\\mu(t)$.',
      'Applying exponential decay to gravity orifice drainage where outflow is proportional to $\\sqrt{h}$, not $h$.',
    ],
    practicalNotesFa: [
      'همیشه پیش از حل جبری، تعادل ماندگار را با صفر گذاشتن مشتق ($dy/dt = 0$) بیابید تا جواب تحلیلی خود را در $t\\to\\infty$ راستی‌آزمایی کنید.',
      'ثابت زمانی $\\tau = 1/k$ معیار مهندسی سرعت پاسخ است: پس از $t = 5\\tau$ بیش از ۹۹٫۳٪ تغییر گذرا انجام شده است.',
    ],
    practicalNotesEn: [
      'Always set $dy/dt=0$ first to identify equilibrium points and verify your analytical limit as $t\\to\\infty$.',
      'Time constant $\\tau = 1/k$: after $5\\tau$, more than 99.3% of the transient adjustment is complete.',
    ],
    exercises: [
      {
        id: 'ex_e1_1',
        questionFa: 'غلظت آلاینده‌ای با نرخ $k = 0.25\\,\\text{day}^{-1}$ طبق $dy/dt = -k y$ کاهش می‌یابد (داده فرضی). نیمه‌عمر افت غلظت ($t_{1/2}$) چند روز است؟',
        questionEn: 'A pollutant decays via $dy/dt = -0.25y$ ($\\text{day}^{-1}$, hypothetical). Find its half-life $t_{1/2}$.',
        solutionFa: 'شرط نصف شدن: $e^{-0.25 t_{1/2}} = 0.5 \\Rightarrow t_{1/2} = \\ln(2)/0.25 \\approx 2.77\\,\\text{days}$.',
        solutionEn: '$t_{1/2} = \\ln(2)/0.25 \\approx 2.77\\,\\text{days}$.',
        solutionLatex: 't_{1/2} = \\frac{\\ln 2}{0.25} \\approx 2.77\\,\\text{days}',
      },
      {
        id: 'ex_e1_2',
        questionFa: 'آیا معادله $(2xy + 3)\\,dx + (x^2 - 1)\\,dy = 0$ دقیق است؟ تابع پتانسیل $\\Psi(x,y)=C$ آن را بنویسید.',
        questionEn: 'Is $(2xy + 3)\\,dx + (x^2 - 1)\\,dy = 0$ exact? Find its potential $\\Psi(x,y)=C$.',
        solutionFa: '$M_y = 2x$ و $N_x = 2x$ پس دقیق است! با انتگرال‌گیری داریم: $\\Psi(x,y) = x^2 y + 3x - y = C$.',
        solutionEn: '$M_y = 2x = N_x$ (exact), giving $\\Psi(x,y) = x^2 y + 3x - y = C$.',
        solutionLatex: '\\Psi(x,y) = x^2 y + 3x - y = C',
      },
    ],
    summaryFa:
      'معادلات دیفرانسیل مرتبه اول (جدایی‌پذیر، خطی با عامل انتگرال‌ساز و دقیق) ابزار اصلی مدل‌سازی افت آلاینده، تخلیه مخازن و فرآیندهای آرامش زمانی در عمران هستند و میدان شیب تصویر هندسی کاملی از همگرایی به تعادل ارائه می‌دهد.',
    summaryEn:
      'First-order ODEs (separable, linear integrating-factor, exact) model civil decay, storage routing, and relaxation, with slope fields visualizing stability.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations and Boundary Value Problems (12th Ed., 2022) — Chapter 2',
      'MIT OCW 18.03 Differential Equations — First-Order ODEs & Slope Fields [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'ode_slope_lab',
      physicalInterpretationFa:
        'مشتق $dy/dt$ سرعت تغییر سامانه و نقطه $dy/dt = 0$ حالت ماندگار است که سامانه بدون نیروی جدید در آن آرام می‌گیرد.',
      physicalInterpretationEn:
        '$dy/dt$ is the system rate of change; $dy/dt=0$ locates steady equilibria.',
      tieredExercises: [
        {
          id: 'te_e1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'عامل انتگرال‌ساز معادله خطی $y\' + 3y = 12$ کدام است؟',
          questionEn: 'What is the integrating factor for $y\' + 3y = 12$?',
          optionsFa: ['$3t$', '$e^{3t}$', '$e^{-3t}$', '$t^3$'],
          optionsEn: ['$3t$', '$e^{3t}$', '$e^{-3t}$', '$t^3$'],
          correctIndex: 1,
          solutionFa: 'چون $P(t)=3$ است، $\\mu(t) = e^{\\int 3\\,dt} = e^{3t}$.',
          solutionEn: 'With $P(t)=3$, $\\mu(t)=e^{3t}$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e1_torricelli',
          level: 'basic',
          titleFa: 'تمرین تعاملی: زمان تخلیه کامل مخزن توریچلی',
          titleEn: 'Interactive Walkthrough: Torricelli Tank Drain Time',
          contextFa: 'مخزنی با ارتفاع اولیه $h_0 = 9\\,\\text{m}$ و ثابت روزنه $c = 0.5\\,\\text{m}^{1/2}/\\text{min}$ (داده فرضی) از معادله $dh/dt = -c\\sqrt{h}$ تبعیت می‌کند.',
          contextEn: 'A tank has $h_0 = 9\\,\\text{m}$ and $c = 0.5\\,\\text{m}^{1/2}/\\text{min}$ under $dh/dt = -c\\sqrt{h}$.',
          steps: [
            {
              id: 'iw_e1_s1',
              promptFa: 'زمان تخلیه کامل مخزن $t_{\\text{empty}} = 2\\sqrt{h_0}/c$ چند دقیقه است؟',
              promptEn: 'Compute total empty time $t_{\\text{empty}} = 2\\sqrt{h_0}/c$ (min):',
              inputType: 'number',
              unit: 'min',
              expectedNumber: 12,
              tolerance: 0.05,
              hintFa: '$\\sqrt{9} = 3$؛ سپس $2 \\times 3 / 0.5$.',
              hintEn: '$\\sqrt{9} = 3$, then $2 \\times 3 / 0.5$.',
              simplerExampleFa: 'برای $h_0=4$ و $c=1$ زمان برابر $2(2)/1 = 4\\,\\text{min}$ است.',
              simplerExampleEn: 'For $h_0=4, c=1$, drain time is $4\\,\\text{min}$.',
              deeperNoteFa: 'می‌توانید همین مقدار را در آزمایشگاه ۶ (سناریوی توریچلی) مشاهده کنید.',
              deeperNoteEn: 'Verify this exact drain time directly inside Lab 6 above.',
              remedialNoteFa: '$2 \\times 3 / 0.5 = 6 / 0.5 = 12$.',
              remedialNoteEn: '$6 / 0.5 = 12$.',
              misconceptions: [
                { matchValue: 6, feedbackFa: 'ضریب $2$ ناشی از انتگرال $\\int h^{-1/2}dh = 2\\sqrt{h}$ را فراموش نکنید.', feedbackEn: 'Remember the factor of 2 from integrating $h^{-1/2}$.' },
              ],
              solutionFa: '$t_{\\text{empty}} = 2\\sqrt{9}/0.5 = 12\\,\\text{min}$.',
              solutionEn: '$12\\,\\text{min}$.',
              solutionLatex: 't_{\\text{empty}} = \\frac{2\\sqrt{9}}{0.5} = 12\\,\\text{min}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_mit_1803'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'f8_ww_treat',
          labelFa: 'سینتیک تصفیه فاضلاب و افت اکسیژن (fac08)',
          labelEn: 'Wastewater Kinetics & DO Sag (fac08)',
          relationFa: 'معادله افت BOD و استریتر-فلپس کاربرد مستقیم ODE خطی مرتبه اول است.',
          relationEn: 'BOD decay and Streeter-Phelps DO sag directly apply 1st-order linear ODEs.',
          direction: 'application',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_hydraulics',
          labelFa: 'هیدرولیک جریان گذرا در مخازن (fac08)',
          labelEn: 'Unsteady Tank & Pipe Hydraulics (fac08)',
          relationFa: 'موازنه حجمی مخازن و تخلیه روزنه بر پایه معادلات جدایی‌پذیر است.',
          relationEn: 'Reservoir routing and orifice draining rely on separable ODEs.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e1_1',
          category: 'formula',
          frontFa: 'عامل انتگرال‌ساز معادله خطی $y\' + P(t)y = Q(t)$ چیست؟',
          frontEn: 'What is the integrating factor for $y\' + P(t)y = Q(t)$?',
          backFa: '$\\mu(t) = e^{\\int P(t)\\,dt}$ که سمت چپ را به $\\frac{d}{dt}(\\mu y)$ تبدیل می‌کند.',
          backEn: '$\\mu(t) = e^{\\int P(t)\\,dt}$, converting LHS into $(\\mu y)\'$.',
          latex: '\\mu(t) = e^{\\int P(t)\\,dt}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-E2: Second-Order Constant-Coefficient ODEs
  // =========================================================================
  f12_e2: {
    subtopicId: 'f12_e2',
    facultyId: 'fac12',
    code: 'MATH-E2',
    titleFa: 'معادلات دیفرانسیل مرتبه دوم با ضرایب ثابت (پاسخ همگن و خصوصی)',
    titleEn: 'Second-Order Constant-Coefficient ODEs (Homogeneous & Particular Solutions)',
    prerequisitesFa: ['معادلات دیفرانسیل مرتبه اول (درس MATH-E1)'],
    prerequisitesEn: ['First-Order ODEs (MATH-E1)'],
    learningObjectivesFa: [
      'استخراج معادله مشخصه $m r^2 + c r + k = 0$ و ارتباط مستقیم علامت ممیز $\\Delta$ با چهار رژیم میرایی (نامیرا، زیربحرانی، بحرانی و فوق‌بحرانی).',
      'ساخت جواب عمومی $u(t) = u_h(t) + u_p(t)$ با روش ضرایب نامعین و تغییر پارامترها برای بارگذاری هارمونیک.',
      'تفسیر ریاضی پدیده تشدید (Resonance) در $\\omega = \\omega_n$ و نقش حیاتی نسبت میرایی $\\zeta$ در مهار دامنه ارتعاش سازه.',
    ],
    learningObjectivesEn: [
      'Derive the characteristic equation $m r^2 + c r + k = 0$ and link its discriminant to all four damping regimes.',
      'Construct general solutions $u(t) = u_h(t) + u_p(t)$ via undetermined coefficients and variation of parameters.',
      'Explain resonance mathematically at $\\omega = \\omega_n$ and quantify how damping ratio $\\zeta$ bounds amplification.',
    ],
    introductionFa:
      'مهم‌ترین معادله دیفرانسیل در تمام مهندسی زلزله و دینامیک سازه، یک ODE خطی مرتبه دوم با ضرایب ثابت است: $m\\ddot{u} + c\\dot{u} + ku = p(t)$. بخش همگن ($u_h$) رفتار ارتعاش آزاد و میرایی سازه را تعیین می‌کند و بخش خصوصی ($u_p$) پاسخ پایدار سازه به بارهای دوره‌ای ماشین‌آلات، باد یا زلزله را نشان می‌دهد.',
    introductionEn:
      'The single most iconic ODE in structural engineering is $m\\ddot{u} + c\\dot{u} + ku = p(t)$. Its homogeneous part $u_h$ governs free damped vibration, while its particular solution $u_p$ governs steady-state forced response and resonance.',
    conceptualExplanationFa: [
      '۱. معادله مشخصه و سه رژیم میرایی: با حدس $u = e^{rt}$ در $m\\ddot{u}+c\\dot{u}+ku=0$ به $mr^2+cr+k=0$ می‌رسیم. با تعریف $\\omega_n=\\sqrt{k/m}$ و $\\zeta = c/(2\\sqrt{km})$، ریشه‌ها برابر $r_{1,2} = -\\zeta\\omega_n \\pm \\omega_n\\sqrt{\\zeta^2 - 1}$ هستند: برای $0<\\zeta<1$ (ساختمان‌های واقعی با $\\zeta\\approx 0.02\\text{–}0.05$) ریشه‌ها مختلط مزدوج و پاسخ نوسانی میراشونده است؛ برای $\\zeta=1$ بحرانی (سریع‌ترین آرامش بدون نوسان)؛ و برای $\\zeta>1$ فوق‌بحرانی (بازگشت کند).',
      '۲. اصل برهم‌نهی و جواب کامل $u(t) = u_h(t) + u_p(t)$: در معادله خطی ناهمگن، پاسخ کامل برابر جمع «پاسخ گذرا» ($u_h$ که به دلیل میرایی پس از چند چرخه محو می‌شود) و «پاسخ پایدار» ($u_p$ که با فرکانس نیروی خارجی نوسان می‌کند) است.',
      '۳. ضرایب نامعین و تشدید (Resonance): اگر تحریک $p_0\\sin(\\omega t)$ دقیقاً هم‌فرکانس سازه نامیرا باشد ($\\omega=\\omega_n$)، حدس معمولی شکست می‌خورد و جواب خصوصی ضریب $t$ می‌گیرد ($u_p \\propto t\\cos\\omega_n t$) که دامنه را بی‌نهایت رشد می‌دهد! در سازه میرا، دامنه در تشدید محدود ولی برابر $R_d(\\beta=1) = \\frac{1}{2\\zeta}$ می‌شود (برای $\\zeta=5\\%$ یعنی ۱۰ برابر تغییرمکان استاتیکی!).',
    ],
    conceptualExplanationEn: [
      '1. Characteristic roots $r = -\\zeta\\omega_n \\pm \\omega_n\\sqrt{\\zeta^2 - 1}$ classify underdamped ($0<\\zeta<1$), critical ($\\zeta=1$), and overdamped ($\\zeta>1$) motion.',
      '2. Superposition: total motion $u = u_h + u_p$ combines decaying transient free vibration with sustained forced motion.',
      '3. Resonance: when $\\omega = \\omega_n$ and $\\zeta=0$, response grows linearly as $t\\cos\\omega_n t$; with damping $\\zeta$, peak amplification is $R_d = 1/(2\\zeta)$.',
    ],
    definitions: [
      {
        termFa: 'فرکانس طبیعی زاویه‌ای ($\\omega_n$) و میرا ($\\omega_d$)',
        termEn: 'Undamped ($\\omega_n$) & Damped ($\\omega_d$) Natural Frequencies',
        defFa: '$\\omega_n = \\sqrt{k/m}$ سرعت نوسان آزاد بدون میرایی و $\\omega_d = \\omega_n\\sqrt{1-\\zeta^2}$ فرکانس نوسان واقعی در حضور میرایی است.',
        defEn: '$\\omega_n = \\sqrt{k/m}$ is undamped natural frequency; $\\omega_d = \\omega_n\\sqrt{1-\\zeta^2}$ is damped oscillation frequency.',
      },
      {
        termFa: 'ضریب بزرگ‌نمایی دینامیکی $R_d$ (DAF)',
        termEn: 'Dynamic Amplification Factor $R_d$',
        defFa: 'نسبت حداکثر تغییرمکان پایدار دینامیکی به تغییرمکان استاتیکی $u_{st} = p_0/k$ تحت بار هارمونیک.',
        defEn: 'Ratio of steady-state harmonic amplitude to static deflection $p_0/k$.',
      },
    ],
    formulas: [
      {
        nameFa: 'پاسخ ارتعاش آزاد زیربحرانی ($0 < \\zeta < 1$)',
        nameEn: 'Underdamped Free Vibration Solution',
        latex: 'u(t) = e^{-\\zeta\\omega_n t}\\!\\left(u_0\\cos\\omega_d t + \\frac{v_0 + \\zeta\\omega_n u_0}{\\omega_d}\\sin\\omega_d t\\right), \\quad \\omega_d = \\omega_n\\sqrt{1-\\zeta^2}',
        symbolsFa: '$u_0, v_0$: تغییرمکان و سرعت اولیه؛ $\\zeta = c/(2\\sqrt{km})$: نسبت میرایی.',
        symbolsEn: '$u_0, v_0$: initial displacement and velocity; $\\zeta$: damping ratio.',
      },
      {
        nameFa: 'ضریب بزرگ‌نمایی دینامیکی تحت بار هارمونیک',
        nameEn: 'Harmonic Dynamic Amplification Factor (DAF)',
        latex: 'R_d(\\beta, \\zeta) = \\frac{1}{\\sqrt{(1 - \\beta^2)^2 + (2\\zeta\\beta)^2}}, \\qquad \\beta = \\frac{\\omega}{\\omega_n}',
        symbolsFa: '$\\beta = \\omega/\\omega_n$: نسبت فرکانس بار به فرکانس طبیعی سازه.',
        symbolsEn: '$\\beta = \\omega/\\omega_n$: frequency ratio.',
      },
    ],
    units: [
      { quantityFa: 'فرکانس طبیعی زاویه‌ای', quantityEn: 'Natural circular frequency', siUnit: 'rad/s', noteFa: 'نماد: $\\omega_n$', noteEn: 'Symbol: $\\omega_n$' },
      { quantityFa: 'ضریب میرایی ویسکوز', quantityEn: 'Viscous damping coefficient', siUnit: 'kN·s/m', noteFa: 'نماد: $c$', noteEn: 'Symbol: $c$' },
      { quantityFa: 'نسبت میرایی (بی‌بعد)', quantityEn: 'Damping ratio', siUnit: 'dimensionless', noteFa: 'نماد: $\\zeta$', noteEn: 'Symbol: $\\zeta$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تحلیل ریشه‌های مشخصه و تشدید یک قاب یک‌طبقه',
      titleEn: 'Worked Example (Hypothetical): Characteristic Roots & Resonance of a 1-Story Frame',
      givenFa: 'یک قاب یک‌درجه‌آزادی با $m = 10\\,\\text{t}$، سختی $k = 400\\,\\text{kN/m}$ و نسبت میرایی $\\zeta = 0.05$ (داده آموزشی فرضی) داریم. $\\omega_n$، $c$، ریشه‌های مشخصه و ضریب بزرگ‌نمایی در تشدید ($\\beta=1$) را بیابید.',
      givenEn: 'Given $m=10\\,\\text{t}$, $k=400\\,\\text{kN/m}$, $\\zeta=0.05$ (hypothetical), find $\\omega_n$, $c$, characteristic roots, and resonant $R_d$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه فرکانس طبیعی $\\omega_n$ و دوره تناوب $T_n$:',
          en: 'Step 1 — Compute natural frequency $\\omega_n$ and period $T_n$:',
          latex: '\\omega_n = \\sqrt{\\frac{400}{10}} = \\sqrt{40} \\approx 6.325\\,\\text{rad/s}, \\quad T_n = \\frac{2\\pi}{6.325} \\approx 0.993\\,\\text{s}',
        },
        {
          fa: 'گام ۲ — محاسبه ضریب میرایی $c$ و ریشه‌های مختلط مزدوج:',
          en: 'Step 2 — Compute damping coefficient $c$ and complex roots:',
          latex: 'c = 2\\zeta\\sqrt{km} = 2(0.05)\\sqrt{4000} \\approx 6.325\\,\\text{kN}\\cdot\\text{s/m}, \\quad r_{1,2} \\approx -0.316 \\pm 6.317i',
        },
        {
          fa: 'گام ۳ — بزرگ‌نمایی دینامیکی در تشدید ($\\beta = 1$):',
          en: 'Step 3 — Dynamic amplification factor at resonance ($\\beta=1$):',
          latex: 'R_d(1,\\,0.05) = \\frac{1}{2(0.05)} = 10.0',
        },
      ],
      answerFa: 'سازه‌ای با میرایی ۵٪ در تشدید دقیقاً **۱۰ برابر** پاسخ استاتیکی تغییر مکان می‌دهد؛ به همین دلیل همگرایی فرکانس ماشین‌آلات یا زلزله با $\\omega_n$ خطرناک است.',
      answerEn: 'At 5% damping, resonant displacement reaches **10×** the static deflection.',
    },
    diagramType: 'math_e_damping_regimes',
    diagramCaptionFa: 'مقایسه رفتار زمانی سه رژیم میرایی: زیربحرانی (نوسانی داخل پوش نمایی)، بحرانی (سریع‌ترین آرامش) و فوق‌بحرانی (بازگشت کند).',
    diagramCaptionEn: 'Comparison of underdamped, critically damped, and overdamped free responses.',
    commonMistakesFa: [
      'فراموش کردن تبدیل واحد جرم (در SI وقتی $k$ برحسب $\\text{kN/m}$ است، $m$ باید برحسب تن یا $\\text{kN}\\cdot\\text{s}^2/\\text{m}$ باشد نه کیلوگرم!).',
      'اعمال شرایط اولیه $u_0, v_0$ روی $u_h$ به‌تنهایی به‌جای اعمال روی جواب کامل $u_h + u_p$.',
    ],
    commonMistakesEn: [
      'Mixing kg with kN/m (when $k$ is in kN/m, $m$ must be in tonnes = $\\text{kN}\\cdot\\text{s}^2/\\text{m}$).',
      'Applying initial conditions to $u_h$ alone instead of the complete solution $u_h + u_p$.',
    ],
    practicalNotesFa: [
      'در میرایی‌های کوچک سازه‌ای ($\\zeta \\le 0.10$)، تفاوت $\\omega_d$ و $\\omega_n$ کمتر از ۰٫۵٪ است، اما اثر $\\zeta$ روی دامنه تشدید ($1/2\\zeta$) عظیم است!',
    ],
    practicalNotesEn: [
      'For typical civil damping ($\\zeta \\le 0.10$), $\\omega_d \\approx \\omega_n$ within 0.5%, yet $\\zeta$ dramatically controls resonant amplitude.',
    ],
    exercises: [
      {
        id: 'ex_e2_1',
        questionFa: 'ریشه‌های معادله مشخصه $u\'\' + 6u\' + 9u = 0$ چیست و سیستم در چه رژیم میرایی قرار دارد؟',
        questionEn: 'Find the characteristic roots of $u\'\' + 6u\' + 9u = 0$ and name the damping regime.',
        solutionFa: '$(r+3)^2 = 0 \\Rightarrow r_1=r_2=-3$ (ریشه حقیقی مضاعف؛ میرایی بحرانی $\\zeta=1$). جواب: $u(t)=(C_1+C_2 t)e^{-3t}$.',
        solutionEn: 'Repeated root $r=-3$ (critically damped, $\\zeta=1$); $u(t)=(C_1+C_2 t)e^{-3t}$.',
        solutionLatex: 'r_1 = r_2 = -3 \\;\\Rightarrow\\; u(t) = (C_1 + C_2 t)e^{-3t}',
      },
    ],
    summaryFa:
      'ریشه‌های معادله مشخصه $mr^2+cr+k=0$ به‌طور کامل رژیم نوسانی سازه را مشخص می‌کنند و ترکیب $u_h + u_p$ پایه تحلیل ارتعاش آزاد، اجباری و تشدید است.',
    summaryEn:
      'Characteristic roots of $mr^2+cr+k=0$ dictate damping regimes, while $u_h+u_p$ governs forced vibration and resonance.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations (12th Ed., 2022) — Chapter 3',
      'MIT OCW 18.03 — Second-Order Linear ODEs & Resonance [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'vibration_ode_lab',
      physicalInterpretationFa:
        'قسمت حقیقی ریشه ($-\\zeta\\omega_n$) سرعت میرا شدن انرژی و قسمت موهومی ($\\omega_d$) سرعت رفت‌وبرگشت نوسان سازه را کنترل می‌کند.',
      physicalInterpretationEn:
        'The real part $-\\zeta\\omega_n$ controls energy dissipation rate; the imaginary part $\\omega_d$ sets oscillation frequency.',
      tieredExercises: [
        {
          id: 'te_e2_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'اگر نسبت میرایی سازه‌ای از ۲٪ به ۱۰٪ (۵ برابر) افزایش یابد، دامنه تشدید $R_d(\\beta=1)$ چه تغییری می‌کند؟',
          questionEn: 'If damping ratio increases 5× from 2% to 10%, what happens to resonant $R_d(\\beta=1)$?',
          optionsFa: ['۵ برابر می‌شود', 'به یک‌پنجم کاهش می‌یابد (از ۲۵ به ۵)', 'تغییری نمی‌کند', 'نصف می‌شود'],
          optionsEn: ['Increases 5×', 'Drops to 1/5 (from 25 to 5)', 'Unchanged', 'Halves'],
          correctIndex: 1,
          solutionFa: 'زیرا در تشدید $R_d = 1/(2\\zeta)$ است: از $1/0.04=25$ به $1/0.20=5$ کاهش می‌یابد.',
          solutionEn: 'Since $R_d(1)=1/(2\\zeta)$, it drops from 25 to 5.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e2_daf',
          level: 'basic',
          titleFa: 'تمرین تعاملی: محاسبه ضریب بزرگ‌نمایی در تشدید',
          titleEn: 'Interactive Walkthrough: Resonant Amplification Factor',
          contextFa: 'یک عرشه پل پیاده‌رو (داده فرضی) دارای نسبت میرایی $\\zeta = 0.025$ است و تحت گام‌برداری هم‌فرکانس ($\\beta = 1$) قرار می‌گیرد.',
          contextEn: 'A footbridge has $\\zeta = 0.025$ under resonant excitation ($\\beta=1$).',
          steps: [
            {
              id: 'iw_e2_s1',
              promptFa: 'مقدار $R_d = 1/(2\\zeta)$ را محاسبه کنید:',
              promptEn: 'Compute $R_d = 1/(2\\zeta)$:',
              inputType: 'number',
              unit: '',
              expectedNumber: 20,
              tolerance: 0.1,
              hintFa: '$2 \\times 0.025 = 0.05$، سپس $1/0.05$.',
              hintEn: '$1 / (2 \\times 0.025) = 1 / 0.05$.',
              simplerExampleFa: 'برای $\\zeta=0.05$ مقدار $R_d=10$ است.',
              simplerExampleEn: 'For $\\zeta=0.05$, $R_d=10$.',
              deeperNoteFa: 'به همین دلیل پل‌های پیاده‌رو لاغر نیاز به میراگر جرمی تنظیم‌شده (TMD) دارند.',
              deeperNoteEn: 'This explains why slender footbridges frequently require Tuned Mass Dampers (TMDs).',
              remedialNoteFa: '$1 / 0.05 = 20$.',
              remedialNoteEn: '$1 / 0.05 = 20$.',
              misconceptions: [],
              solutionFa: '$R_d = 1/(2\\times 0.025) = 20$.',
              solutionEn: '$R_d = 20$.',
              solutionLatex: 'R_d = \\frac{1}{2(0.025)} = 20',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_mit_1803', 'bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch02',
          labelFa: 'فصل ۲ چوپرا: ارتعاش آزاد SDOF (fac07)',
          labelEn: 'Chopra Ch.2: Free Vibration (fac07)',
          relationFa: 'توسعه مستقیم معادله همگن مرتبه دوم به لگاریتم کاهش و آزمایش ارتعاش آزاد.',
          relationEn: 'Direct application of 2nd-order homogeneous ODEs to free structural vibration.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch03',
          labelFa: 'فصل ۳ چوپرا: پاسخ به تحریک هارمونیک (fac07)',
          labelEn: 'Chopra Ch.3: Harmonic Excitation (fac07)',
          relationFa: 'تفسیر مهندسی جواب خصوصی $u_p$ و تشدید در سازه‌ها.',
          relationEn: 'Structural application of particular solutions and resonance curves.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e2_1',
          category: 'conceptual',
          frontFa: 'تفاوت اصلی ریشه‌های معادله مشخصه در میرایی زیربحرانی، بحرانی و فوق‌بحرانی چیست؟',
          frontEn: 'How do characteristic roots differ across underdamped, critical, and overdamped regimes?',
          backFa: 'زیربحرانی: مختلط مزدوج (نوسان میرا)؛ بحرانی: حقیقی منفی مضاعف؛ فوق‌بحرانی: دو ریشه حقیقی منفی متمایز.',
          backEn: 'Underdamped: complex conjugates; critical: repeated negative real; overdamped: two distinct negative real roots.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-E3: Initial Value Problems (IVP) & Boundary Value Problems (BVP)
  // =========================================================================
  f12_e3: {
    subtopicId: 'f12_e3',
    facultyId: 'fac12',
    code: 'MATH-E3',
    titleFa: 'مسائل مقدار اولیه (IVP) و مسائل مقدار مرزی (BVP)',
    titleEn: 'Initial Value Problems (IVP) & Boundary Value Problems (BVP)',
    prerequisitesFa: ['معادلات دیفرانسیل مرتبه دوم (درس MATH-E2)'],
    prerequisitesEn: ['Second-Order ODEs (MATH-E2)'],
    learningObjectivesFa: [
      'تمایز بنیادین میان مسئله مقدار اولیه (IVP در زمان با جواب یکتا) و مسئله مقدار مرزی (BVP در مکان با امکان نبود جواب یا بی‌نهایت جواب/کمانش).',
      'تبدیل تکیه‌گاه‌های سازه‌ای (مفصلی، گیردار، آزاد) به شرایط مرزی ریاضی روی خیز $y$، شیب $y\'$، لنگر $EIy\'\'$ و برش $EIy\'\'\'$.',
      'حل مسئله مقدار مرزی کمانش اویلر $EIy\'\' + Py = 0$ و استخراج فرمول بار بحرانی $P_{cr} = \\pi^2 EI/(KL)^2$.',
    ],
    learningObjectivesEn: [
      'Contrast Initial Value Problems (time-domain uniqueness) with Boundary Value Problems (spatial supports & eigenvalues).',
      'Translate civil supports (pin, fixed, free) into mathematical boundary conditions on $y, y\', y\'\', y\'\'\'$.',
      'Solve the Euler column buckling BVP $EIy\'\' + Py = 0$ to derive $P_{cr} = \\pi^2 EI/(KL)^2$.',
    ],
    introductionFa:
      'در دینامیک سازه (IVP)، همه شرایط در یک لحظه آغازین $t=0$ داده می‌شوند و مسیر حرکت همیشه یکتاست. اما در استاتیک تیرها و پایداری ستون‌ها (BVP)، شرایط در **دو انتهای مکانی** $x=0$ و $x=L$ اعمال می‌شوند؛ همین تفاوت ظاهراً ساده باعث پدیده‌ای شگفت‌انگیز و حیاتی در عمران می‌شود: **کمانش ناگهانی ستون‌ها** در مقادیر ویژه خاص بار محوری!',
    introductionEn:
      'In dynamics (IVP), all conditions sit at $t=0$ guaranteeing a unique trajectory. In beams and columns (BVP), conditions sit at two ends $x=0$ and $x=L$—giving birth to discrete buckling eigenvalues!',
    conceptualExplanationFa: [
      '۱. تفاوت IVP و BVP: در یک IVP مرتبه دو ($y(0), y\'(0)$)، طبق قضیه وجود و یکتایی، همیشه دقیقاً یک جواب وجود دارد. اما در یک BVP ($y(0)=0, y(L)=0$) ممکن است جواب فقط صفر باشد، یا در مقادیر خاصی از پارامتر (مقادیر ویژه $\\lambda_n$) بی‌نهایت جواب غیرصفر (شکل مود کمانشی) ظاهر شود.',
      '۲. معادله مرتبه چهارم تیر اویلر-برنولی ($EI y^{(4)} = w(x)$) و شرایط مرزی تکیه‌گاه‌ها: تکیه‌گاه مفصلی ($y=0, M=EIy\'\'=0$)؛ گیردار ($y=0, y\'=0$)؛ انتهای آزاد طره ($M=EIy\'\'=0, V=EIy\'\'\'=0$). چهار شرط مرزی دقیقاً ۴ ثابت انتگرال‌گیری را تعیین می‌کنند.',
      '۳. استخراج کمانش اویلر به‌عنوان BVP: برای ستون دو سر مفصل تحت بار محوری $P$ داریم $EIy\'\' + Py = 0$ با $y(0)=y(L)=0$. جواب عمومی $y = A\\cos(kx)+B\\sin(kx)$ با $k=\\sqrt{P/EI}$ است. از $y(0)=0$ داریم $A=0$، و از $y(L)=B\\sin(kL)=0$ برای جواب غیرصفر باید $kL = n\\pi$ باشد؛ پس کمترین بار کمانش $P_{cr} = \\frac{\\pi^2 EI}{L^2}$ است!',
    ],
    conceptualExplanationEn: [
      '1. IVP guarantees uniqueness at $t=0$, whereas BVP conditions at $x=0$ and $x=L$ can admit nontrivial eigenfunctions only at critical eigenvalues.',
      '2. Euler-Bernoulli beam BVP $EIy^{(4)}=w(x)$ uses 4 support conditions: pin ($y=y\'\'=0$), fixed ($y=y\'=0$), free ($y\'\'=y\'\'\'=0$).',
      '3. Column buckling BVP $EIy\'\'+Py=0$ with $y(0)=y(L)=0$ requires $\\sin(kL)=0 \\Rightarrow P_{cr} = \\pi^2 EI/L^2$.',
    ],
    definitions: [
      {
        termFa: 'مسئله مقدار مرزی (BVP)',
        termEn: 'Boundary Value Problem (BVP)',
        defFa: 'معادله دیفرانسیلی که شرایط جانبی آن در بیش از یک نقطه (معمولاً دو سر عضو $x=0$ و $x=L$) تعریف شده است.',
        defEn: 'An ODE whose side conditions are prescribed at two or more spatial boundary points.',
      },
      {
        termFa: 'ضریب طول مؤثر $K$',
        termEn: 'Effective Length Factor $K$',
        defFa: 'ضریبی ناشی از شرایط مرزی دو سر ستون که فاصله میان نقاط عطف منحنی کمانش را برابر $KL$ تعیین می‌کند ($K=1$ مفصل-مفصل، $K=0.5$ گیردار-گیردار، $K=2$ طره).',
        defEn: 'Factor reflecting support BCs: $K=1$ (pin-pin), $K=0.5$ (fixed-fixed), $K=2$ (cantilever).',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله دیفرانسیل خیز تیر اویلر-برنولی',
        nameEn: 'Euler-Bernoulli Beam BVP',
        latex: 'EI\\,\\frac{d^4 y}{dx^4} = w(x), \\qquad M(x) = EI y\'\'(x), \\qquad V(x) = EI y\'\'\'(x)',
        symbolsFa: '$EI$: سختی خمشی مقطع ($\\text{kN}\\cdot\\text{m}^2$)؛ $w(x)$: بار گسترده ($\\text{kN/m}$).',
        symbolsEn: '$EI$: flexural rigidity; $w(x)$: distributed load.',
      },
      {
        nameFa: 'بار بحرانی کمانش اویلر (مقدار ویژه اول BVP)',
        nameEn: 'Euler Critical Buckling Load (First BVP Eigenvalue)',
        latex: 'EI\\,y\'\' + P\\,y = 0 \\;\\Longrightarrow\\; P_{\\text{cr}} = \\frac{\\pi^2 E I}{(K L)^2}',
        symbolsFa: '$P_{\\text{cr}}$: بار بحرانی کمانش ($\\text{kN}$)؛ $KL$: طول مؤثر ستون ($\\text{m}$).',
        symbolsEn: '$P_{\\text{cr}}$: Euler buckling load; $KL$: effective column length.',
      },
    ],
    units: [
      { quantityFa: 'سختی خمشی مقطع', quantityEn: 'Flexural rigidity', siUnit: 'kN·m²', noteFa: 'نماد: $EI$', noteEn: 'Symbol: $EI$' },
      { quantityFa: 'بار بحرانی کمانش', quantityEn: 'Critical buckling load', siUnit: 'kN', noteFa: 'نماد: $P_{\\text{cr}}$', noteEn: 'Symbol: $P_{\\text{cr}}$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): مقایسه بار کمانش ستون دو سر مفصل و دو سر گیردار',
      titleEn: 'Worked Example (Hypothetical): Pin-Pin vs. Fixed-Fixed Column Buckling',
      givenFa: 'ستونی فولادی با سختی خمشی $EI = 20000\\,\\text{kN}\\cdot\\text{m}^2$ و طول $L = 4\\,\\text{m}$ (داده آموزشی فرضی) داریم. بار بحرانی کمانش را برای دو حالت مرزی (الف) دو سر مفصل ($K=1$) و (ب) دو سر گیردار ($K=0.5$) محاسبه کنید.',
      givenEn: 'For a column with $EI=20000\\,\\text{kN}\\cdot\\text{m}^2$ and $L=4\\,\\text{m}$ (hypothetical), compute $P_{cr}$ for pin-pin ($K=1$) and fixed-fixed ($K=0.5$).',
      steps: [
        {
          fa: 'گام ۱ — حالت دو سر مفصل ($y(0)=y(L)=0 \\Rightarrow K=1$):',
          en: 'Step 1 — Pin-pin case ($K=1$):',
          latex: 'P_{\\text{cr,pin}} = \\frac{\\pi^2 (20000)}{(1 \\times 4)^2} = \\frac{197392}{16} \\approx 12337\\,\\text{kN}',
        },
        {
          fa: 'گام ۲ — حالت دو سر گیردار ($y(0)=y\'(0)=y(L)=y\'(L)=0 \\Rightarrow K=0.5$):',
          en: 'Step 2 — Fixed-fixed case ($K=0.5$):',
          latex: 'P_{\\text{cr,fix}} = \\frac{\\pi^2 (20000)}{(0.5 \\times 4)^2} = 4 \\times 12337 \\approx 49348\\,\\text{kN}',
        },
      ],
      answerFa: 'فقط تغییر شرایط مرزی دو سر ستون (بدون افزودن یک گرم فولاد!) بار کمانش الاستیک را **۴ برابر** می‌کند.',
      answerEn: 'Changing only the boundary conditions quadruples the elastic buckling load (**4×**).',
    },
    diagramType: 'math_e_bvp_laplace',
    diagramCaptionFa: 'مسئله مقدار مرزی کمانش اویلر (سمت چپ) در کنار نگاشت تبدیل لاپلاس برای IVPهای دینامیکی (سمت راست).',
    diagramCaptionEn: 'Euler buckling BVP eigenvalue problem (left) contrasted with Laplace IVP mapping (right).',
    commonMistakesFa: [
      'اعمال شرایط مرزی نادرست برای انتهای آزاد طره (در انتهای آزاد $y\\ne 0$ است، بلکه لنگر و برش یعنی $y\'\'=0$ و $y\'\'\'=0$ صفرند).',
    ],
    commonMistakesEn: [
      'Setting $y=0$ at a free cantilever tip instead of zero moment ($y\'\'=0$) and zero shear ($y\'\'\'=0$).',
    ],
    practicalNotesFa: [
      'در طراحی واقعی ستون‌های فولادی (دانشکده فولاد fac06)، بار کمانش اویلر مرز بالای رفتار الاستیک است و برای ستون‌های میان‌لاغر با تسلیم غیرالاستیک اصلاح می‌شود.',
    ],
    practicalNotesEn: [
      'In AISC steel design (fac06), Euler buckling defines the elastic limit and transitions to inelastic curves for stocky columns.',
    ],
    exercises: [
      {
        id: 'ex_e3_1',
        questionFa: 'شرایط مرزی یک تیر دو سر گیردار به طول $L$ برای حل $EI y^{(4)} = w_0$ کدام چهار معادله است؟',
        questionEn: 'Write the 4 boundary conditions for a fixed-fixed beam of span $L$.',
        solutionFa: 'در هر دو انتها خیز و چرخش صفر است: $y(0)=0,\\; y\'(0)=0,\\; y(L)=0,\\; y\'(L)=0$.',
        solutionEn: '$y(0)=0,\\; y\'(0)=0,\\; y(L)=0,\\; y\'(L)=0$.',
        solutionLatex: 'y(0)=0,\\; y\'(0)=0,\\; y(L)=0,\\; y\'(L)=0',
      },
    ],
    summaryFa:
      'شرایط مرزی در مسائل BVP تعیین‌کننده یکتایی، خیز تیرها و مقادیر ویژه کمانش ستون‌ها هستند؛ کوچک‌ترین تغییر در قیود تکیه‌گاهی می‌تواند ظرفیت کمانشی سازه را تا ۴ برابر تغییر دهد.',
    summaryEn:
      'Boundary conditions in BVPs govern beam deflections and discrete buckling eigenvalues, where support fixity changes $P_{cr}$ dramatically.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations and Boundary Value Problems (12th Ed., 2022) — Chapter 10',
      'Heidarzadeh, A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'ode_slope_lab',
      physicalInterpretationFa:
        'در BVP کمانش، مقدار ویژه $P_{cr}$ آستانه‌ای است که در آن سازه می‌تواند بدون بار جانبی به شکل منحنی پایدار جدید تغییر وضعیت دهد.',
      physicalInterpretationEn:
        'The buckling eigenvalue $P_{cr}$ marks the bifurcation threshold where lateral deflection becomes possible without lateral load.',
      tieredExercises: [
        {
          id: 'te_e3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'برای یک ستون طره‌ای (یک سر گیردار، یک سر آزاد، $K=2$) نسبت بار کمانش به ستون دو سر مفصل ($K=1$) چقدر است؟',
          questionEn: 'What is the ratio of $P_{cr}$ for a cantilever ($K=2$) vs. pin-pin ($K=1$) column?',
          optionsFa: ['۴ برابر', '۲ برابر', 'یک‌دوم', 'یک‌چهارم ($1/4$)'],
          optionsEn: ['4×', '2×', '1/2', '1/4'],
          correctIndex: 3,
          solutionFa: 'چون $P_{cr} \\propto 1/K^2$ است، با $K=2$ بار کمانش $1/2^2 = 1/4$ می‌شود.',
          solutionEn: 'Since $P_{cr} \\propto 1/K^2$, $K=2$ reduces $P_{cr}$ to $1/4$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e3_bvp',
          level: 'basic',
          titleFa: 'تمرین تعاملی: نسبت بار کمانش مود دوم به مود اول',
          titleEn: 'Interactive Walkthrough: 2nd vs. 1st Buckling Mode Ratio',
          contextFa: 'در ستون دو سر مفصل، مقادیر ویژه کمانش برابر $P_n = n^2 \\pi^2 EI / L^2$ برای $n=1,2,3,\\dots$ هستند.',
          contextEn: 'Pin-pin buckling eigenvalues are $P_n = n^2\\pi^2 EI/L^2$.',
          steps: [
            {
              id: 'iw_e3_s1',
              promptFa: 'اگر نقطه وسط ستون را به کمک مهاربند جانبی ببندیم تا ستون ناچار به کمانش در مود دوم ($n=2$) شود، بار کمانش چند برابر می‌شود؟',
              promptEn: 'If mid-height bracing forces mode $n=2$, by what factor does $P_{cr}$ increase?',
              inputType: 'number',
              unit: 'x',
              expectedNumber: 4,
              tolerance: 0.01,
              hintFa: 'نسبت $P_2/P_1 = 2^2/1^2$.',
              hintEn: '$P_2/P_1 = 2^2/1^2$.',
              simplerExampleFa: 'طول کمانش نصف می‌شود و در مخرج به توان ۲ می‌رسد.',
              simplerExampleEn: 'Halving unbraced length multiplies $P_{cr}$ by $2^2$.',
              deeperNoteFa: 'به همین دلیل مهاربندی جانبی در وسط ارتفاع ستون‌های بلند بسیار اقتصادی است.',
              deeperNoteEn: 'This is why mid-height lateral bracing is hugely cost-effective in tall steel columns.',
              remedialNoteFa: '$2^2 = 4$.',
              remedialNoteEn: '$2^2 = 4$.',
              misconceptions: [],
              solutionFa: 'بار کمانش ۴ برابر می‌شود.',
              solutionEn: 'Increases by a factor of 4.',
              solutionLatex: '\\frac{P_2}{P_1} = 2^2 = 4',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        {
          facultyId: 'fac06',
          lessonId: 'f6_compression',
          labelFa: 'کمانش ستون‌های فولادی و ضریب طول مؤثر (fac06)',
          labelEn: 'Steel Column Buckling & Effective Length (fac06)',
          relationFa: 'استفاده مستقیم از معادله BVP اویلر در طراحی اعضای فشاری فولادی.',
          relationEn: 'Direct use of Euler buckling BVP in steel compression member design.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e3_1',
          category: 'comparison',
          frontFa: 'فرق اصلی IVP و BVP چیست؟',
          frontEn: 'What is the core difference between an IVP and a BVP?',
          backFa: 'در IVP همه شرایط در یک نقطه (معمولاً $t=0$) است و جواب یکتاست؛ در BVP شرایط در دو مرز مکانی ($x=0, L$) است و می‌تواند مقادیر ویژه گسسته (مانند کمانش) تولید کند.',
          backEn: 'IVPs specify all conditions at one point (unique solution); BVPs specify conditions at multiple boundaries (allowing eigenvalues like buckling).',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-E4: Systems of ODEs, State-Space Form & Qualitative Stability
  // =========================================================================
  f12_e4: {
    subtopicId: 'f12_e4',
    facultyId: 'fac12',
    code: 'MATH-E4',
    titleFa: 'دستگاه معادلات دیفرانسیل، فضای حالت و پایداری کیفی جواب',
    titleEn: 'Systems of ODEs, State-Space Form & Qualitative Stability',
    prerequisitesFa: ['معادلات مرتبه دوم (MATH-E2) و مقادیر ویژه (MATH-D4)'],
    prerequisitesEn: ['Second-Order ODEs (MATH-E2) & Eigenvalues (MATH-D4)'],
    learningObjectivesFa: [
      'تبدیل هر ODE مرتبه بالا یا سامانه چنددرجه‌آزادی ($\\mathbf{M}\\ddot{\\mathbf{u}}+\\mathbf{C}\\dot{\\mathbf{u}}+\\mathbf{K}\\mathbf{u}=\\mathbf{p}$) به دستگاه مرتبه اول فضای حالت $\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z} + \\mathbf{b}$.',
      'تشخیص پایداری مجانبی، پایداری خنثی و ناپایداری از روی علامت قسمت حقیقی مقادیر ویژه ماتریس حالت $\\mathbf{A}$ ($\\text{Re}(\\lambda_i) < 0$).',
      'تحلیل کیفی صفحه فاز (Phase Plane: مرکز، کانون پایدار، گره و نقطه زینی) برای سیستم‌های ارتعاشی و کنترل سازه (TMD).',
    ],
    learningObjectivesEn: [
      'Convert higher-order and MDOF equations into first-order state-space form $\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z} + \\mathbf{b}$.',
      'Classify asymptotic stability, neutral stability, and instability from the real parts of eigenvalues of $\\mathbf{A}$.',
      'Read phase-plane portraits (center, spiral sink, node, saddle) for structural vibration and TMD control.',
    ],
    introductionFa:
      'حلگرهای عددی استاندارد (مانند `ode45` در MATLAB/Octave یا `solve_ivp` در Python) فقط دستگاه معادلات دیفرانسیل **مرتبه اول** $\\dot{\\mathbf{z}} = \\mathbf{f}(t,\\mathbf{z})$ را می‌فهمند! در این درس می‌آموزید چگونه معادله حرکت یک ساختمان چندطبقه یا میراگر جرمی تنظیم‌شده (TMD) را به فرم فضای حالت ببرید و پایداری کل سامانه را تنها با یک نگاه به مقادیر ویژه $\\mathbf{A}$ تشخیص دهید.',
    introductionEn:
      'Every modern ODE solver (`ode45`, `scipy.integrate.solve_ivp`) requires first-order state-space form $\\dot{\\mathbf{z}} = \\mathbf{f}(t,\\mathbf{z})$. State-space unites Linear Algebra eigenvalues (Track D) with ODE dynamics (Track E).',
    conceptualExplanationFa: [
      '۱. تبدیل مرتبه دوم به دستگاه فضای حالت: برای $m\\ddot{u}+c\\dot{u}+ku=0$ متغیرهای حالت $z_1 = u$ (تغییرمکان) و $z_2 = \\dot{u}$ (سرعت) را تعریف می‌کنیم. آنگاه $\\dot{z}_1 = z_2$ و $\\dot{z}_2 = -(k/m)z_1 - (c/m)z_2$ که ماتریس حالت $2\\times 2$ می‌سازد.',
      '۲. فرم بلوکی برای سازه‌های $N$ درجه آزادی: با بردار حالت $2N$-بعدی $\\mathbf{z} = [\\mathbf{u};\\; \\dot{\\mathbf{u}}]$ داریم $\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z} + \\mathbf{B}\\mathbf{p}(t)$ که در آن بلوک‌های $\\mathbf{A}$ از $-\\mathbf{M}^{-1}\\mathbf{K}$ و $-\\mathbf{M}^{-1}\\mathbf{C}$ ساخته می‌شوند (مبنای تحلیل میرایی غیرکلاسیک در فصل ۱۴ چوپرا!).',
      '۳. معیار طلایی پایداری خطی و صفحه فاز: اگر برای همه مقادیر ویژه $\\mathbf{A}$ داشته باشیم $\\text{Re}(\\lambda_i) < 0$، نقطه تعادل **مجانباً پایدار** است (مسیرهای فاز مانند مارپیچ به مبدأ می‌رسند). اگر $\\text{Re}(\\lambda_i) = 0$ (نامیرا) مدارها بیضی بسته (مرکز) هستند. اگر حتی یک مقدار ویژه $\\text{Re}(\\lambda_i) > 0$ داشته باشد، سامانه **ناپایدار** است (مانند فلاتر آیرودینامیکی پل‌های معلق!).',
    ],
    conceptualExplanationEn: [
      '1. State variables $z_1=u$, $z_2=\\dot{u}$ turn a 2nd-order ODE into a $2\\times 2$ linear system $\\dot{\\mathbf{z}}=\\mathbf{A}\\mathbf{z}$.',
      '2. For $N$-DOF structures, the $2N\\times 2N$ state matrix uses $-\\mathbf{M}^{-1}\\mathbf{K}$ and $-\\mathbf{M}^{-1}\\mathbf{C}$—essential for nonclassical damping and active control.',
      '3. Stability criterion: $\\text{Re}(\\lambda_i)<0$ for all $i$ guarantees asymptotic stability; any $\\text{Re}(\\lambda_i)>0$ signals exponential instability (e.g., bridge aerodynamic flutter).',
    ],
    definitions: [
      {
        termFa: 'بردار حالت (State Vector)',
        termEn: 'State Vector $\\mathbf{z}(t)$',
        defFa: 'حداقل مجموعه متغیرهایی (مانند جابه‌جایی و سرعت تمام طبقات) که دانستن آن‌ها در لحظه $t_0$ آینده کل سامانه را تعیین می‌کند.',
        defEn: 'Minimal set of variables (displacements and velocities) whose values at $t_0$ uniquely determine future evolution.',
      },
      {
        termFa: 'صفحه فاز (Phase Plane)',
        termEn: 'Phase Plane',
        defFa: 'نمودار سرعت $\\dot{u}$ برحسب جابه‌جایی $u$ که انرژی و پایداری سامانه را بدون محور زمان به تصویر می‌کشد.',
        defEn: 'Plot of velocity $\\dot{u}$ versus displacement $u$ visualizing energy dissipation and equilibrium type.',
      },
    ],
    formulas: [
      {
        nameFa: 'نمایش فضای حالت ماتریسی سامانه سازه‌ای MDOF',
        nameEn: 'Matrix State-Space Form of an MDOF Structure',
        latex: '\\frac{d}{dt}\\begin{bmatrix}\\mathbf{u}\\\\ \\dot{\\mathbf{u}}\\end{bmatrix} = \\begin{bmatrix}\\mathbf{0} & \\mathbf{I}\\\\ -\\mathbf{M}^{-1}\\mathbf{K} & -\\mathbf{M}^{-1}\\mathbf{C}\\end{bmatrix}\\begin{bmatrix}\\mathbf{u}\\\\ \\dot{\\mathbf{u}}\\end{bmatrix} + \\begin{bmatrix}\\mathbf{0}\\\\ \\mathbf{M}^{-1}\\mathbf{p}(t)\\end{bmatrix}',
        symbolsFa: '$\\mathbf{A}$: ماتریس حالت $2N\\times 2N$؛ $\\mathbf{I}$: ماتریس همانی $N\\times N$.',
        symbolsEn: '$\\mathbf{A}$: $2N\\times 2N$ state matrix; $\\mathbf{I}$: $N\\times N$ identity matrix.',
      },
      {
        nameFa: 'شرط پایداری مجانبی و رد-دترمینان در ۲×۲',
        nameEn: '2×2 Asymptotic Stability Criterion (Trace & Determinant)',
        latex: '\\text{Re}(\\lambda_i) < 0 \\;\\forall i \\quad\\Longleftrightarrow\\; \\text{tr}(\\mathbf{A}) < 0 \\;\\land\\; \\det(\\mathbf{A}) > 0',
        symbolsFa: 'برای ماتریس $2\\times 2$ حالت سازه: $\\text{tr}(\\mathbf{A}) = -c/m < 0$ و $\\det(\\mathbf{A}) = k/m > 0$.',
        symbolsEn: 'For a 2×2 structural state matrix, $\\text{tr}(\\mathbf{A})=-c/m<0$ and $\\det(\\mathbf{A})=k/m>0$.',
      },
    ],
    units: [
      { quantityFa: 'مقادیر ویژه ماتریس حالت', quantityEn: 'State-matrix eigenvalues', siUnit: '1/s', noteFa: 'نماد: $\\lambda_i$', noteEn: 'Symbol: $\\lambda_i$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): بررسی پایداری فضای حالت یک نوسانگر میرا',
      titleEn: 'Worked Example (Hypothetical): State-Space Stability Check',
      givenFa: 'نوسانگر $\\ddot{u} + 2\\dot{u} + 5u = 0$ (داده آموزشی فرضی) را به فرم فضای حالت $\\dot{\\mathbf{z}}=\\mathbf{A}\\mathbf{z}$ بنویسید و نوع نقطه تعادل را در صفحه فاز مشخص کنید.',
      givenEn: 'Convert $\\ddot{u}+2\\dot{u}+5u=0$ (hypothetical) to state-space $\\dot{\\mathbf{z}}=\\mathbf{A}\\mathbf{z}$ and classify the origin.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل ماتریس حالت $\\mathbf{A}$ با $z_1=u,\\; z_2=\\dot{u}$:',
          en: 'Step 1 — Assemble state matrix $\\mathbf{A}$:',
          latex: '\\mathbf{A} = \\begin{bmatrix} 0 & 1 \\\\ -5 & -2 \\end{bmatrix}',
        },
        {
          fa: 'گام ۲ — محاسبه رد، دترمینان و مقادیر ویژه:',
          en: 'Step 2 — Compute trace, determinant, and eigenvalues:',
          latex: '\\text{tr}(\\mathbf{A}) = -2 < 0,\\; \\det(\\mathbf{A}) = 5 > 0 \\;\\Rightarrow\\; \\lambda^2 + 2\\lambda + 5 = 0 \\Rightarrow \\lambda = -1 \\pm 2i',
        },
      ],
      answerFa: 'چون مقادیر ویژه مختلط با قسمت حقیقی منفی ($-1 < 0$) هستند، مبدأ یک **کانون مارپیچی پایدار (Stable Spiral Sink)** است و ارتعاشات به‌صورت نوسانی به صفر میل می‌کنند.',
      answerEn: 'Complex roots with negative real part ($-1<0$) confirm a **stable spiral sink**.',
    },
    diagramType: 'math_e_damping_regimes',
    diagramCaptionFa: 'رابطه علامت قسمت حقیقی مقادیر ویژه ماتریس حالت با میرا شدن دامنه ارتعاش در زمان و همگرایی به مبدأ در صفحه فاز.',
    diagramCaptionEn: 'Link between negative real parts of state eigenvalues and damped decay to equilibrium.',
    commonMistakesFa: [
      'فراموش کردن علامت منفی در سطر دوم ماتریس حالت ($-\\mathbf{M}^{-1}\\mathbf{K}$ و $-\\mathbf{M}^{-1}\\mathbf{C}$).',
    ],
    commonMistakesEn: [
      'Dropping the minus signs on $-\\mathbf{M}^{-1}\\mathbf{K}$ and $-\\mathbf{M}^{-1}\\mathbf{C}$ in the bottom block row.',
    ],
    practicalNotesFa: [
      'در میراگرهای هوشمند و تحلیل جداسازی پایه غیرکلاسیک، نمایش فضای حالت بهترین ابزار برای ترکیب معادله سازه با معادلات کنترلر و حلگرهای RK4 است.',
    ],
    practicalNotesEn: [
      'State-space form seamlessly couples nonclassically damped buildings, base isolators, and RK4 time-stepping solvers.',
    ],
    exercises: [
      {
        id: 'ex_e4_1',
        questionFa: 'اگر در مدل آیرودینامیکی یک پل معلق (داده فرضی)، ماتریس حالت دارای مقدار ویژه $\\lambda = +0.08 \\pm 3.5i$ شود، رفتار پل چگونه خواهد بود؟',
        questionEn: 'If a suspension bridge model has eigenvalue $\\lambda = +0.08 \\pm 3.5i$, what happens physically?',
        solutionFa: 'به دلیل مثبت بودن قسمت حقیقی ($+0.08 > 0$)، دامنه نوسان با نرخ $e^{+0.08t}$ رشد نمایی می‌کند (پدیده ناپایداری فلاتر).',
        solutionEn: 'Positive real part ($+0.08>0$) causes exponentially growing oscillation (aerodynamic flutter instability).',
        solutionLatex: 'u(t) \\propto e^{+0.08t}\\cos(3.5t) \\;\\longrightarrow\\; \\text{Unstable}',
      },
    ],
    summaryFa:
      'نمایش فضای حالت، پیوند مستقیم جبر خطی و معادلات دیفرانسیل است و امکان بررسی پایداری کیفی و اجرای حلگرهای عددی روی هر سیستم چنددرجه‌آزادی را فراهم می‌کند.',
    summaryEn:
      'State-space form bridges linear algebra and ODEs, enabling eigenvalue stability checks and numerical integration for arbitrary MDOF systems.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations (12th Ed., 2022) — Chapters 7 & 9',
      'MIT OCW 18.03 — Systems of ODEs & Phase Portraits [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'vibration_ode_lab',
      physicalInterpretationFa:
        'هرچه مقادیر ویژه در نیم‌صفحه چپ محور موهومی دورتر باشند، میرایی سریع‌تر و پایداری قوی‌تر است.',
      physicalInterpretationEn:
        'The further eigenvalues lie into the left half-plane, the faster disturbances decay.',
      tieredExercises: [
        {
          id: 'te_e4_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'برای یک ساختمان ۴ طبقه با ۴ درجه آزادی ($N=4$)، ابعاد ماتریس فضای حالت $\\mathbf{A}$ چقدر است؟',
          questionEn: 'For a 4-DOF building ($N=4$), what is the size of state-space matrix $\\mathbf{A}$?',
          optionsFa: ['$4\\times 4$', '$8\\times 8$', '$16\\times 16$', '$2\\times 4$'],
          optionsEn: ['$4\\times 4$', '$8\\times 8$', '$16\\times 16$', '$2\\times 4$'],
          correctIndex: 1,
          solutionFa: 'هر درجه آزادی ۲ متغیر حالت (تغییرمکان و سرعت) دارد؛ بنابراین $2N\\times 2N = 8\\times 8$.',
          solutionEn: 'Each DOF needs displacement and velocity, giving $2N\\times 2N = 8\\times 8$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e4_trace',
          level: 'basic',
          titleFa: 'تمرین تعاملی: بررسی رد ماتریس حالت',
          titleEn: 'Interactive Walkthrough: State Matrix Trace Check',
          contextFa: 'در یک سیستم با $m=10\\,\\text{t}$ و $c=20\\,\\text{kN}\\cdot\\text{s/m}$ (داده فرضی)، ماتریس حالت $\\mathbf{A} = \\begin{bmatrix}0 & 1\\\\ -k/m & -c/m\\end{bmatrix}$ است.',
          contextEn: 'Given $m=10$, $c=20$, state matrix has bottom-right entry $-c/m$.',
          steps: [
            {
              id: 'iw_e4_s1',
              promptFa: 'مقدار رد ماتریس $\\text{tr}(\\mathbf{A}) = 0 + (-c/m)$ چقدر است؟',
              promptEn: 'Compute $\\text{tr}(\\mathbf{A}) = -c/m$:',
              inputType: 'number',
              unit: '1/s',
              expectedNumber: -2,
              tolerance: 0.01,
              hintFa: '$-20 / 10 = -2$.',
              hintEn: '$-20 / 10 = -2$.',
              simplerExampleFa: 'رد برابر جمع درایه‌های قطر اصلی است.',
              simplerExampleEn: 'Trace equals the sum of diagonal entries.',
              deeperNoteFa: 'چون $\\text{tr}(\\mathbf{A}) = \\lambda_1 + \\lambda_2 = -2 < 0$ و $k/m > 0$، پایداری مجانبی تضمین است.',
              deeperNoteEn: 'Negative trace with positive determinant guarantees asymptotic stability.',
              remedialNoteFa: '$-20/10 = -2$.',
              remedialNoteEn: '$-20/10 = -2$.',
              misconceptions: [],
              solutionFa: '$\\text{tr}(\\mathbf{A}) = -2\\,\\text{s}^{-1}$.',
              solutionEn: '$-2\\,\\text{s}^{-1}$.',
              solutionLatex: '\\text{tr}(\\mathbf{A}) = -\\frac{20}{10} = -2\\,\\text{s}^{-1}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_mit_1803'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch09',
          labelFa: 'فصل ۹ چوپرا: دستگاه معادلات حرکت چندطبقه (fac07)',
          labelEn: 'Chopra Ch.9: MDOF Equations (fac07)',
          relationFa: 'معادله ماتریسی MDOF ورودی مستقیم مدل فضای حالت است.',
          relationEn: 'MDOF equations form the direct input to state-space formulation.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_isolators',
          labelFa: 'جداسازها و میراگرهای لرزه‌ای (fac07)',
          labelEn: 'Seismic Isolators & Dampers (fac07)',
          relationFa: 'تحلیل پایداری و میرایی غیرکلاسیک جداسازها با فضای حالت.',
          relationEn: 'Nonclassical isolator damping is analyzed via state-space eigenvalues.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e4_1',
          category: 'conceptual',
          frontFa: 'شرط لازم و کافی پایداری مجانبی دستگاه خطی $\\dot{\\mathbf{z}} = \\mathbf{A}\\mathbf{z}$ چیست؟',
          frontEn: 'What is the necessary and sufficient condition for asymptotic stability of $\\dot{\\mathbf{z}}=\\mathbf{A}\\mathbf{z}$?',
          backFa: 'قسمت حقیقی تمام مقادیر ویژه ماتریس $\\mathbf{A}$ اکیداً منفی باشد ($\\text{Re}(\\lambda_i) < 0$).',
          backEn: 'Every eigenvalue of $\\mathbf{A}$ must have strictly negative real part ($\\text{Re}(\\lambda_i)<0$).',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-E5: Laplace Transform Fundamentals & Impulsive/Step Loading
  // =========================================================================
  f12_e5: {
    subtopicId: 'f12_e5',
    facultyId: 'fac12',
    code: 'MATH-E5',
    titleFa: 'تبدیل لاپلاس پایه و حل معادلات با بارهای ضربه‌ای و پله‌ای',
    titleEn: 'Laplace Transform Fundamentals & Impulsive/Step Loading',
    prerequisitesFa: ['معادلات دیفرانسیل مرتبه دوم (درس MATH-E2)'],
    prerequisitesEn: ['Second-Order ODEs (MATH-E2)'],
    learningObjectivesFa: [
      'درک معنای تبدیل لاپلاس $\\mathcal{L}\\{f(t)\\}=F(s)$ به‌عنوان ابزاری که معادله دیفرانسیل با شرایط اولیه را به یک معادله جبری ساده در حوزه $s$ تبدیل می‌کند.',
      'مدل‌سازی بارهای ناگهانی پله‌ای (تابع پله واحد $u_c(t)$) و بار انفجاری/ضربه‌ای (دلتای دیراک $\\delta(t-c)$) و محاسبه تبدیل لاپلاس آن‌ها.',
      'استخراج تابع انتقال $H(s)$ و قضیه کانولوشن که مستقیماً به **انتگرال دوهامل** در دینامیک سازه (فصل ۴ چوپرا) می‌انجامد.',
    ],
    learningObjectivesEn: [
      'Use the Laplace transform to convert ODE IVPs directly into algebraic equations in the $s$-domain.',
      'Model sudden step loads ($u_c(t)$) and blast/impact impulses ($\\delta(t-c)$) cleanly using Laplace pairs.',
      'Derive transfer functions $H(s)$ and apply the Convolution Theorem to obtain Duhamel’s integral.',
    ],
    introductionFa:
      'وقتی یک بار انفجاری ناگهانی، ضربه برخورد خودرو به پایه پل یا بار پله‌ای ناگهانی به سازه وارد می‌شود، روش‌های کلاسیک ضرایب نامعین به‌سختی با ناپیوستگی کنار می‌آیند. **تبدیل لاپلاس** شاه‌کلید این مسائل است: مشتق‌گیری را به ضرب در $s$ تبدیل می‌کند، شرایط اولیه را خودکار وارد معادله می‌سازد و با قضیه کانولوشن، انتگرال دوهامل را برای هر بار دلخواه (از جمله زلزله) تولید می‌کند!',
    introductionEn:
      'When a blast impulse, vehicle impact, or sudden step load hits a structure, classical ODE methods struggle with discontinuities. The Laplace transform turns derivatives into multiplication by $s$, embeds initial conditions automatically, and yields Duhamel’s convolution integral.',
    conceptualExplanationFa: [
      '۱. جادوی مشتق در حوزه $s$: از انتگرال‌گیری جزءبه‌جزء داریم $\\mathcal{L}\\{y\'\\} = sY(s) - y(0)$ و $\\mathcal{L}\\{y\'\'\\} = s^2 Y(s) - s y(0) - y\'(0)$. بنابراین معادله $m\\ddot{u}+c\\dot{u}+ku=p(t)$ با شرایط اولیه صفر فوراً به $(ms^2+cs+k)U(s) = P(s)$ تبدیل می‌شود.',
      '۲. تابع انتقال $H(s)$ و پاسخ ضربه واحد $h(t)$: نسبت خروجی به ورودی در حوزه لاپلاس برابر $H(s) = \\frac{1}{ms^2+cs+k}$ است. اگر بار ورودی یک ضربه آنی $\\delta(t)$ باشد ($\\mathcal{L}\\{\\delta(t)\\}=1$)، پاسخ ضربه واحد دقیقاً $h(t) = \\mathcal{L}^{-1}\\{H(s)\\} = \\frac{1}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t)$ است.',
      '۳. قضیه کانولوشن = انتگرال دوهامل: از آنجا که ضرب در حوزه لاپلاس ($U(s)=H(s)P(s)$) معادل کانولوشن در حوزه زمان است، پاسخ سازه به هر بارگذاری دلخواه $p(t)$ برابر $u(t) = \\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$ است!',
      '۴. توابع متناوب، تقسیم بر $t$ و تبدیل انتگرال‌های پارامتریک (مبحث پرتکرار کنکور ارشد عمران): برای تابع متناوب با دورهٔ تناوب $T$ داریم $\\mathcal{L}\\{f(t)\\} = \\frac{1}{1-e^{-sT}}\\int_0^T e^{-st}f(t)\\,dt$ (مثلاً برای $|\\sin t|$ با دورهٔ $\\pi$ حاصل می‌شود $\\frac{1}{s^2+1}\\coth(\\frac{\\pi s}{2})$). همچنین قانون تقسیم بر $t$ بیان می‌کند $\\mathcal{L}\\{f(t)/t\\} = \\int_s^\\infty F(u)\\,du$ که از آن نتیجهٔ طلایی $\\int_0^\\infty \\frac{e^{-ax}\\sin(bx)}{x}\\,dx = \\tan^{-1}(b/a)$ و برای معکوس $\\ln\\!\\left(\\frac{s+1}{s}\\right)$ از طریق $-F\'(s) = \\mathcal{L}\\{t f(t)\\}$ تابع $\\frac{1-e^{-t}}{t}$ به دست می‌آید؛ و برای انتگرال‌هایی نظیر $f(t)=\\int_1^\\infty \\frac{e^{-tx}}{x}\\,dx$، تعویض ترتیب انتگرال‌گیری (فوبینی) بلافاصله $\\mathcal{L}\\{f(t)\\} = \\frac{1}{s}\\ln(s+1)$ را می‌دهد.',
    ],
    conceptualExplanationEn: [
      '1. Derivative rules $\\mathcal{L}\\{y\'\\}=sY-y(0)$ and $\\mathcal{L}\\{y\'\'\\}=s^2Y-sy(0)-y\'(0)$ reduce IVPs to algebra.',
      '2. Transfer function $H(s)=1/(ms^2+cs+k)$ inverts to the unit impulse response $h(t)=\\frac{1}{m\\omega_d}e^{-\\zeta\\omega_n t}\\sin(\\omega_d t)$.',
      '3. Convolution theorem: $U(s)=H(s)P(s)$ inverts to Duhamel’s integral $u(t)=\\int_0^t p(\\tau)h(t-\\tau)\\,d\\tau$.',
      '4. Periodic Functions, Division-by-$t$ & Fubini Integrals (Code 1264 Exam Topic): Periodic inputs satisfy $\\mathcal{L}\\{f\\} = \\frac{1}{1-e^{-sT}}\\int_0^T e^{-st}f(t)\\,dt$ (giving $\\frac{1}{s^2+1}\\coth(\\pi s/2)$ for $|\\sin t|$). Division by $t$ yields $\\mathcal{L}\\{f(t)/t\\}=\\int_s^\\infty F(u)\\,du$, which evaluates $\\int_0^\\infty e^{-ax}\\frac{\\sin bx}{x}\\,dx = \\tan^{-1}(b/a)$, while Fubini order-swapping turns $\\mathcal{L}\\{\\int_1^\\infty \\frac{e^{-tx}}{x}\\,dx\\}$ directly into $\\frac{1}{s}\\ln(s+1)$.',
    ],
    definitions: [
      {
        termFa: 'تبدیل لاپلاس $\\mathcal{L}\\{f(t)\\}$',
        termEn: 'Laplace Transform',
        defFa: 'تبدیل انتگرالی $F(s) = \\int_0^\\infty e^{-st}f(t)\\,dt$ که توابع حوزه زمان $t\\ge 0$ را به توابع جبری حوزه فرکانس مختلط $s$ می‌نگارد.',
        defEn: 'Integral transform $F(s)=\\int_0^\\infty e^{-st}f(t)\\,dt$ mapping time functions to complex $s$-domain functions.',
      },
      {
        termFa: 'تابع دلتای دیراک $\\delta(t-t_0)$',
        termEn: 'Dirac Delta Impulse $\\delta(t-t_0)$',
        defFa: 'مدل ریاضی ضربه آنی با مدت زمان بسیار کوتاه و تکانه واحد ($\\int \\delta = 1$)، که تبدیل لاپلاس آن $e^{-s t_0}$ است.',
        defEn: 'Idealized unit impulse at $t_0$ with unit area and Laplace transform $e^{-s t_0}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'تبدیل لاپلاس مشتق دوم و تابع انتقال سازه',
        nameEn: 'Second Derivative Rule & Structural Transfer Function',
        latex: '\\mathcal{L}\\{y\'\'\\} = s^2 Y(s) - s y(0) - y\'(0), \\qquad H(s) = \\frac{U(s)}{P(s)} = \\frac{1}{m s^2 + c s + k}',
        symbolsFa: '$U(s), P(s)$: تبدیل لاپلاس تغییرمکان و بار خارجی.',
        symbolsEn: '$U(s), P(s)$: Laplace transforms of displacement and load.',
      },
      {
        nameFa: 'قضیه کانولوشن (انتگرال دوهامل در دینامیک سازه)',
        nameEn: 'Convolution Theorem (Duhamel’s Integral)',
        latex: '\\mathcal{L}^{-1}\\{H(s)P(s)\\} = (h * p)(t) = \\frac{1}{m\\omega_d}\\int_0^t p(\\tau)\\,e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\!\\big(\\omega_d(t-\\tau)\\big)\\,d\\tau',
        symbolsFa: '$h(t-\\tau)$: پاسخ ضربه واحد سازه با تأخیر $\\tau$.',
        symbolsEn: '$h(t-\\tau)$: shifted unit-impulse response.',
      },
      {
        nameFa: 'تبدیل لاپلاس توابع متناوب، تقسیم بر $t$ و مشتق در حوزه $s$ (کنکور ارشد ۱۲۶۴)',
        nameEn: 'Periodic Laplace, Division-by-$t$ & $s$-Differentiation Rules',
        latex: '\\mathcal{L}\\{|\\sin t|\\} = \\frac{1}{s^2+1}\\coth\\!\\left(\\frac{\\pi s}{2}\\right),\\qquad \\mathcal{L}\\!\\left\\{\\frac{f(t)}{t}\\right\\} = \\int_s^\\infty F(u)\\,du,\\qquad \\mathcal{L}\\{t f(t)\\} = -F\'(s)',
        symbolsFa: 'کاربرد مستقیم در محاسبهٔ انتگرال‌های ناسره ($\\int_0^\\infty \\frac{e^{-ax}\\sin bx}{x}\\,dx = \\tan^{-1}\\frac{b}{a}$) و معکوس لاپلاس توابع لگاریتمی.',
        symbolsEn: 'Directly evaluates improper Dirichlet integrals and inverse Laplace transforms of logarithmic functions.',
      },
    ],
    units: [
      { quantityFa: 'متغیر فرکانس مختلط لاپلاس', quantityEn: 'Complex Laplace frequency', siUnit: '1/s', noteFa: 'نماد: $s$', noteEn: 'Symbol: $s$' },
      { quantityFa: 'تابع انتقال تغییرمکان به نیرو', quantityEn: 'Displacement/force transfer function', siUnit: 'm/kN', noteFa: 'نماد: $H(s)$', noteEn: 'Symbol: $H(s)$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): پاسخ سازه نامیرا به بار پله‌ای ناگهانی با تبدیل لاپلاس',
      titleEn: 'Worked Example (Hypothetical): Undamped SDOF Response to Sudden Step Load via Laplace',
      givenFa: 'سازه نامیرایی با $m\\ddot{u} + ku = P_0\\,u_0(t)$ (بار ثابت ناگهانی $P_0$ در $t\\ge 0$) از حالت سکون ($u(0)=0, \\dot{u}(0)=0$) شروع می‌شود. با تبدیل لاپلاس نشان دهید حداکثر تغییرمکان دینامیکی دقیقاً **۲ برابر** تغییرمکان استاتیکی است.',
      givenEn: 'Solve $m\\ddot{u}+ku=P_0$ from rest using Laplace transforms and prove dynamic peak equals 2× static deflection.',
      steps: [
        {
          fa: 'گام ۱ — اعمال تبدیل لاپلاس ($\\mathcal{L}\\{P_0\\} = P_0/s$):',
          en: 'Step 1 — Take Laplace transform:',
          latex: '(m s^2 + k) U(s) = \\frac{P_0}{s} \\;\\Longrightarrow\\; U(s) = \\frac{P_0}{m}\\cdot\\frac{1}{s(s^2 + \\omega_n^2)}',
        },
        {
          fa: 'گام ۲ — تفکیک کسر جزئی (با $\\omega_n^2 = k/m$):',
          en: 'Step 2 — Partial fraction expansion:',
          latex: 'U(s) = \\frac{P_0}{k}\\!\\left(\\frac{1}{s} - \\frac{s}{s^2 + \\omega_n^2}\\right)',
        },
        {
          fa: 'گام ۳ — تبدیل معکوس لاپلاس:',
          en: 'Step 3 — Inverse Laplace transform:',
          latex: 'u(t) = \\frac{P_0}{k}\\!\\left(1 - \\cos\\omega_n t\\right) \\;\\Longrightarrow\\; u_{\\max} = \\frac{2 P_0}{k} = 2\\,u_{\\text{st}}',
        },
      ],
      answerFa: 'بار ناگهانی پله‌ای بدون میرایی باعث **ضریب ضربه دینامیکی برابر ۲** می‌شود ($u_{\\max} = 2 P_0/k$) — یک نتیجه کلاسیک در طراحی تیر جرثقیل و بارهای ناگهانی!',
      answerEn: 'A suddenly applied constant load produces a dynamic amplification factor of exactly **2** ($u_{\\max}=2u_{st}$).',
    },
    diagramType: 'math_e_bvp_laplace',
    diagramCaptionFa: 'مسیر حل با تبدیل لاپلاس: تبدیل ODE به معادله جبری $Y(s)=H(s)F(s)$ و بازگشت با کسرهای جزئی یا کانولوشن دوهامل.',
    diagramCaptionEn: 'Laplace workflow: transform ODE to $Y(s)=H(s)F(s)$ and invert via partial fractions or Duhamel convolution.',
    commonMistakesFa: [
      'گم کردن جمله $-s y(0)$ یا $-y\'(0)$ در تبدیل لاپلاس مشتق دوم وقتی شرایط اولیه غیرصفر باشند.',
      'اشتباه گرفتن تبدیل لاپلاس بار پله‌ای ($P_0/s$) با تبدیل لاپلاس بار ضربه‌ای ($P_0$).',
    ],
    commonMistakesEn: [
      'Forgetting initial-condition terms $-sy(0)-y\'(0)$ when transforming $y\'\'$.',
      'Confusing the step transform ($P_0/s$) with the Dirac impulse transform ($P_0$).',
    ],
    practicalNotesFa: [
      'قطب‌های تابع انتقال $H(s)$ (ریشه‌های مخرج $ms^2+cs+k=0$) دقیقاً همان ریشه‌های معادله مشخصه و مقادیر ویژه فضای حالت هستند!',
    ],
    practicalNotesEn: [
      'The poles of $H(s)$ are identical to the characteristic roots and state-space eigenvalues.',
    ],
    exercises: [
      {
        id: 'ex_e5_1',
        questionFa: 'تبدیل لاپلاس بار ضربه‌ای $I_0\\,\\delta(t - 2)$ که در لحظه $t=2\\,\\text{s}$ وارد می‌شود چیست؟',
        questionEn: 'Find the Laplace transform of an impulse $I_0\\,\\delta(t-2)$ applied at $t=2\\,\\text{s}$.',
        solutionFa: 'طبق خاصیت انتقال زمانی دلتای دیراک: $\\mathcal{L}\\{I_0\\delta(t-2)\\} = I_0 e^{-2s}$.',
        solutionEn: '$\\mathcal{L}\\{I_0\\delta(t-2)\\} = I_0 e^{-2s}$.',
        solutionLatex: '\\mathcal{L}\\{I_0\\delta(t-2)\\} = I_0 e^{-2s}',
      },
    ],
    summaryFa:
      'تبدیل لاپلاس با تبدیل مشتق به جبر، حل مسائل با بارهای پله‌ای، ضربه‌ای و ناپیوسته را بسیار ساده می‌کند و پایه مستقیم انتگرال دوهامل در دینامیک سازه‌هاست.',
    summaryEn:
      'Laplace transforms convert discontinuous step/impulse ODEs into algebra and directly generate Duhamel’s convolution integral.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations (12th Ed., 2022) — Chapter 6',
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapter 6 (Laplace Transforms)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'vibration_ode_lab',
      physicalInterpretationFa:
        'تبدیل لاپلاس یک «آینه جبری» است: بارهای ضربه‌ای و پله‌ای پیچیده در زمان به کسرهای ساده در حوزه $s$ تبدیل می‌شوند.',
      physicalInterpretationEn:
        'Laplace is an algebraic mirror where impulsive and step loads become simple rational functions in $s$.',
      tieredExercises: [
        {
          id: 'te_e5_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'حداکثر نسبت تغییرمکان دینامیکی به استاتیکی برای یک سازه نامیرا تحت بار پله‌ای ناگهانی ثابت چقدر است؟',
          questionEn: 'What is the maximum dynamic-to-static deflection ratio for an undamped SDOF system under a sudden constant step load?',
          optionsFa: ['1', '1.5', '2', 'بی‌نهایت'],
          optionsEn: ['1', '1.5', '2', 'Infinity'],
          correctIndex: 2,
          solutionFa: 'از $u(t) = u_{st}(1 - \\cos\\omega_n t)$ حداکثر مقدار برابر $2 u_{st}$ است.',
          solutionEn: 'From $u_{st}(1-\\cos\\omega_n t)$, the peak is $2u_{st}$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e5_step',
          level: 'basic',
          titleFa: 'تمرین تعاملی: خیز حداکثر تحت بار ناگهانی',
          titleEn: 'Interactive Walkthrough: Peak Deflection Under Sudden Load',
          contextFa: 'یک تیر با سختی مؤثر $k = 500\\,\\text{kN/m}$ (داده فرضی) ناگهان تحت بار پله‌ای $P_0 = 25\\,\\text{kN}$ قرار می‌گیرد (بدون میرایی).',
          contextEn: 'A beam with stiffness $k=500\\,\\text{kN/m}$ receives a sudden step load $P_0=25\\,\\text{kN}$.',
          steps: [
            {
              id: 'iw_e5_s1',
              promptFa: 'حداکثر تغییرمکان دینامیکی $u_{\\max} = 2 P_0 / k$ چند میلی‌متر است؟',
              promptEn: 'Compute peak dynamic deflection $u_{\\max} = 2P_0/k$ in mm:',
              inputType: 'number',
              unit: 'mm',
              expectedNumber: 100,
              tolerance: 0.5,
              hintFa: '$u_{st} = 25/500 = 0.05\\,\\text{m} = 50\\,\\text{mm}$؛ سپس ضربدر ۲.',
              hintEn: '$u_{st} = 0.05\\,\\text{m} = 50\\,\\text{mm}$, then multiply by 2.',
              simplerExampleFa: 'خیز استاتیکی ۵۰ میلی‌متر است؛ بار ناگهانی آن را دو برابر می‌کند.',
              simplerExampleEn: 'Static deflection is 50 mm; sudden application doubles it.',
              deeperNoteFa: 'در صورت وجود میرایی ۵٪، ضریب ضربه از ۲ به حدود ۱٫۸۵ کاهش می‌یابد.',
              deeperNoteEn: 'With 5% damping, the step overshoot reduces from 2.0 to ~1.85.',
              remedialNoteFa: '$2 \\times 50 = 100\\,\\text{mm}$.',
              remedialNoteEn: '$2 \\times 50 = 100\\,\\text{mm}$.',
              misconceptions: [
                { matchValue: 50, feedbackFa: '۵۰ میلی‌متر خیز استاتیکی است؛ برای بار ناگهانی ضریب ۲ را اعمال کنید!', feedbackEn: '50 mm is static deflection—multiply by 2 for sudden loading!' },
              ],
              solutionFa: '$u_{\\max} = 2(25/500) = 0.10\\,\\text{m} = 100\\,\\text{mm}$.',
              solutionEn: '$100\\,\\text{mm}$.',
              solutionLatex: 'u_{\\max} = 2 \\times \\frac{25}{500} = 0.10\\,\\text{m} = 100\\,\\text{mm}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch04',
          labelFa: 'فصل ۴ چوپرا: پاسخ به بار ضربه‌ای و دلخواه (fac07)',
          labelEn: 'Chopra Ch.4: Arbitrary & Pulse Response (fac07)',
          relationFa: 'انتگرال دوهامل و طیف شوک بارهای پالسی کاربرد مستقیم لاپلاس و کانولوشن است.',
          relationEn: 'Duhamel’s integral and pulse shock spectra directly apply Laplace convolution.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e5_1',
          category: 'formula',
          frontFa: 'تابع انتقال سازه یک‌درجه‌آزادی در حوزه لاپلاس چیست؟',
          frontEn: 'What is the Laplace transfer function of an SDOF oscillator?',
          backFa: '$H(s) = \\frac{1}{m s^2 + c s + k}$ که تبدیل معکوس آن همان پاسخ ضربه واحد $h(t)$ است.',
          backEn: '$H(s) = 1/(ms^2+cs+k)$, whose inverse transform is the unit impulse response $h(t)$.',
          latex: 'H(s) = \\frac{1}{ms^2 + cs + k}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-E6: Integrated Civil ODE Applications
  // =========================================================================
  f12_e6: {
    subtopicId: 'f12_e6',
    facultyId: 'fac12',
    code: 'MATH-E6',
    titleFa: 'کاربردهای یکپارچه ODE در ارتعاش سازه، جریان گذرا، تحکیم و انتقال آلاینده',
    titleEn: 'Integrated Civil ODE Applications: Vibration, Transient Flow, Consolidation & Transport',
    prerequisitesFa: ['تبدیل لاپلاس و معادلات مرتبه ۱ و ۲ (درس MATH-E5)'],
    prerequisitesEn: ['Laplace Transforms & 1st/2nd-Order ODEs (MATH-E5)'],
    learningObjectivesFa: [
      'مشاهده وحدت ساختاری مدل‌های زمانی در چهار گرایش اصلی عمران (سازه، ژئوتکنیک، آب و محیط‌زیست) در قالب دو معادله بنیادی مرتبه ۱ و ۲.',
      'تحلیل پارامتریک حساسیت پاسخ به ثابت زمانی $\\tau$ (در تحکیم، هیدرولیک و آلاینده) و نسبت‌های $\\omega_n, \\zeta$ (در دینامیک سازه).',
      'ایجاد پل ذهنی روشن از معادلات دیفرانسیل معمولی (ODE) به معادلات دیفرانسیل جزئی (PDE) در مسیر F.',
    ],
    learningObjectivesEn: [
      'Recognize the structural unity of time-domain models across structural, geotechnical, hydraulic, and environmental engineering.',
      'Perform parametric sensitivity analysis using time constant $\\tau$ and dynamic parameters $(\\omega_n, \\zeta)$.',
      'Bridge lumped ODE approximations cleanly to distributed continuum PDEs in Track F.',
    ],
    introductionFa:
      'چرا یک مهندس عمران هم در طراحی لرزه‌ای، هم در برآورد نشست چندساله پی روی خاک رس، هم در هیدرولوژی سیلاب و هم در تصفیه فاضلاب با ریاضیات مشابهی روبه‌رو می‌شود؟ زیرا طبیعت در تمام این سامانه‌ها از دو الگوی ریاضی پایه پیروی می‌کند: **سامانه‌های اتلافی مرتبه اول** (آرامش نمایی بدون نوسان) و **سامانه‌های اینرسی-بازگرداننده مرتبه دوم** (نوسان و تشدید).',
    introductionEn:
      'Across earthquake engineering, geotechnical clay consolidation, flood routing, and wastewater kinetics, civil systems obey two universal ODE archetypes: first-order relaxation and second-order inertial oscillation.',
    conceptualExplanationFa: [
      '۱. خانواده مرتبه اول در عمران (بدون اینرسی ← بدون نوسان): شامل افت اکسیژن‌خواهی آلاینده ($dL/dt = -k_1 L$)، روندیابی مخزن خطی هیدرولوژی ($dS/dt = I(t) - S/K$)، و تقریب مد اول تحکیم ترزاقی ($dU/dt = \\alpha (1-U)$). ویژگی مشترک: یک ثابت زمانی $\\tau$ تعیین می‌کند سامانه در چه مدتی به تعادل می‌رسد.',
      '۲. خانواده مرتبه دوم در عمران (وجود جرم/اینرسی ← امکان نوسان): شامل ارتعاش سازه ($m\\ddot{u}+c\\dot{u}+ku=p(t)$) و نوسان تراز آب در تانک ضربه‌گیر (Surge Tank) نیروگاه برق‌آبی! هرجا دو شکل ذخیره انرژی (جنبشی و پتانسیل) با هم تبادل کنند، معادله مرتبه دوم و پدیده تشدید ظاهر می‌شود.',
      '۳. گذر از ODE متمرکز به PDE پیوسته: وقتی خواص علاوه بر زمان در **عمق یا طول** ($z, x$) نیز تغییر کنند (مثلاً توزیع فشار آب حفره‌ای در عمق لایه رس $u(z,t)$)، مدل ODE به معادله دیفرانسیل با مشتقات جزئی (PDE) ارتقا می‌یابد که موضوع مسیر F است.',
    ],
    conceptualExplanationEn: [
      '1. First-order civil archetype (dissipative, non-oscillatory): BOD decay, Muskingum/linear reservoir flood routing, and lumped consolidation.',
      '2. Second-order civil archetype (two energy stores → oscillation): structural vibration and hydraulic surge tanks.',
      '3. From lumped ODE to continuum PDE: adding spatial depth/length variation promotes ODEs into the PDEs of Track F.',
    ],
    definitions: [
      {
        termFa: 'مدل متمرکز (Lumped-Parameter Model)',
        termEn: 'Lumped-Parameter Model',
        defFa: 'مدلی که کل جرم یا ذخیره سامانه را در نقاط گسسته متمرکز می‌کند و منجر به ODE می‌شود (مانند ساختمان طبقه-متمرکز یا مخزن یکپارچه).',
        defEn: 'A model concentrating mass or storage at discrete nodes, yielding ODEs.',
      },
      {
        termFa: 'هم‌ارزی ریاضی سامانه‌ها (Mathematical Analogy)',
        termEn: 'Mathematical Analogy Across Disciplines',
        defFa: 'تشابه دقیق معادله دیفرانسیل دو پدیده فیزیکی متفاوت (مثلاً افت فشار حفره‌ای، سرد شدن بتن و افت آلاینده).',
        defEn: 'Structural equivalence of governing ODEs across distinct civil domains.',
      },
    ],
    formulas: [
      {
        nameFa: 'مقایسه دو الگوی جهانی ODE در مهندسی عمران',
        nameEn: 'Two Universal Civil Engineering ODE Archetypes',
        latex: '\\tau\\frac{dy}{dt} + y = y_{\\text{eq}}(t) \\quad (\\text{1st-order}), \\qquad \\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = \\frac{p(t)}{m} \\quad (\\text{2nd-order})',
        symbolsFa: '$\\tau$: ثابت زمانی سامانه اتلافی ($\\text{s}$ یا $\\text{day}$)؛ $\\omega_n, \\zeta$: مشخصات سامانه ارتعاشی.',
        symbolsEn: '$\\tau$: relaxation time constant; $\\omega_n, \\zeta$: oscillatory parameters.',
      },
    ],
    units: [
      { quantityFa: 'ثابت زمانی آرامش', quantityEn: 'Relaxation time constant', siUnit: 's or day', noteFa: 'نماد: $\\tau$', noteEn: 'Symbol: $\\tau$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): مقایسه ثابت زمانی مخزن سیلاب و دوره تناوب سازه',
      titleEn: 'Worked Example (Hypothetical): Flood Reservoir Time Constant vs. Structural Period',
      givenFa: 'یک حوضچه تأخیری سیلاب با ثابت ذخیره‌سازی $K = 4\\,\\text{hr}$ تحت ورودی پله‌ای ثابت $I_0 = 20\\,\\text{m}^3/\\text{s}$ (از تخلیه اولیه صفر، داده فرضی) طبق $K\\frac{dQ}{dt} + Q = I_0$ عمل می‌کند. پس از چه مدتی دبی خروجی $Q(t)$ به ۹۵٪ دبی ورودی می‌رسد؟',
      givenEn: 'A linear detention basin satisfies $4\\,dQ/dt + Q = 20$ with $Q(0)=0$ (hypothetical). When does $Q(t)$ reach 95% of inflow?',
      steps: [
        {
          fa: 'گام ۱ — نوشتن جواب تحلیلی مرتبه اول با $\\tau = K = 4\\,\\text{hr}$:',
          en: 'Step 1 — Closed-form solution with $\\tau=4\\,\\text{hr}$:',
          latex: 'Q(t) = 20\\!\\left(1 - e^{-t/4}\\right)',
        },
        {
          fa: 'گام ۲ — حل معادله $1 - e^{-t/4} = 0.95$:',
          en: 'Step 2 — Solve $1 - e^{-t/4} = 0.95$:',
          latex: 'e^{-t/4} = 0.05 \\;\\Rightarrow\\; t = -4\\ln(0.05) = 4\\ln(20) \\approx 11.98\\,\\text{hr} \\approx 3\\tau',
        },
      ],
      answerFa: 'پس از حدود $3\\tau \\approx 12\\,\\text{hr}$، خروجی حوضچه به ۹۵٪ دبی ورودی می‌رسد (قاعده طلایی $3\\tau \\to 95\\%$ در تمام سامانه‌های مرتبه اول!).',
      answerEn: 'Outflow reaches 95% of inflow at $t \\approx 3\\tau \\approx 12\\,\\text{hr}$.',
    },
    diagramType: 'math_e_slope_field',
    diagramCaptionFa: 'قانون جهانی ۳ ثابت زمانی ($t=3\\tau \\Rightarrow 95\\%$) در سامانه‌های اتلافی مرتبه اول مهندسی آب، محیط‌زیست و ژئوتکنیک.',
    diagramCaptionEn: 'Universal $3\\tau$ (95%) settling rule across first-order civil engineering systems.',
    commonMistakesFa: [
      'استفاده از مدل متمرکز مرتبه اول برای پدیده‌هایی که اینرسی قابل توجهی دارند (مانند ضربه قوچ یا ارتعاش سازه).',
    ],
    commonMistakesEn: [
      'Using a first-order lumped model where inertial effects cause oscillations (water hammer or building vibration).',
    ],
    practicalNotesFa: [
      'قاعده سرانگشتی مهندسان: در هر ODE مرتبه اول با ثابت زمانی $\\tau$، در $t=\\tau$ حدود ۶۳٫۲٪، در $t=3\\tau$ حدود ۹۵٪ و در $t=5\\tau$ حدود ۹۹٫۳٪ مسیر به تعادل طی شده است.',
    ],
    practicalNotesEn: [
      'Rule of thumb for any 1st-order ODE: $1\\tau \\to 63.2\\%$, $3\\tau \\to 95.0\\%$, $5\\tau \\to 99.3\\%$ of equilibrium.',
    ],
    exercises: [
      {
        id: 'ex_e6_1',
        questionFa: 'در یک مدل ساده رشد مقاومت حرارتی بتن (داده فرضی) با ثابت زمانی $\\tau = 2\\,\\text{days}$، پس از $t = 2\\,\\text{days}$ چند درصد اختلاف تا مقاومت نهایی طی شده است؟',
        questionEn: 'For a 1st-order curing model with $\\tau=2\\,\\text{days}$, what percentage of final change occurs at $t=2\\,\\text{days}$?',
        solutionFa: '$1 - e^{-1} \\approx 0.632 = 63.2\\%$.',
        solutionEn: '$1 - e^{-1} \\approx 63.2\\%$.',
        solutionLatex: '1 - e^{-1} \\approx 63.2\\%',
      },
    ],
    summaryFa:
      'تسلط بر دو الگوی مرتبه اول (ثابت زمانی $\\tau$) و مرتبه دوم ($\\omega_n, \\zeta$) به مهندس عمران زبان واحدی برای تحلیل سازه‌ها، شبکه‌های آب، خاک و محیط‌زیست می‌بخشد.',
    summaryEn:
      'Mastering the 1st-order ($\\tau$) and 2nd-order ($\\omega_n, \\zeta$) archetypes unifies modeling across all civil branches.',
    references: [
      'Boyce, DiPrima & Meade, Elementary Differential Equations (12th Ed., 2022)',
      'Heidarzadeh, A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'vibration_ode_lab',
      physicalInterpretationFa:
        'تعداد مشتقات زمانی در معادله دقیقاً برابر تعداد سازوکارهای مستقل ذخیره انرژی یا جرم در سامانه فیزیکی است.',
      physicalInterpretationEn:
        'The ODE order reflects the number of independent energy or mass storage mechanisms in the physical system.',
      tieredExercises: [
        {
          id: 'te_e6_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'چرا یک معادله دیفرانسیل مرتبه اول خطی با ضرایب ثابت هرگز نمی‌تواند پاسخ نوسانی سینوسی تولید کند؟',
          questionEn: 'Why can a real 1st-order constant-coefficient linear ODE never oscillate freely?',
          optionsFa: ['چون معادله مشخصه درجه ۱ فقط یک ریشه حقیقی دارد', 'چون میرایی همیشه صفر است', 'چون شرط اولیه ندارد', 'چون خطی است'],
          optionsEn: ['Its degree-1 characteristic equation has only one real root', 'Damping is always zero', 'No initial condition', 'Because it is linear'],
          correctIndex: 0,
          solutionFa: 'برای تولید نوسان سینوسی، وجود جفت ریشه مختلط مزدوج لازم است که حداقل به معادله درجه ۲ نیاز دارد.',
          solutionEn: 'Free oscillation requires complex conjugate roots, impossible in a real degree-1 polynomial.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_e6_tau',
          level: 'basic',
          titleFa: 'تمرین تعاملی: قانون ۳ ثابت زمانی',
          titleEn: 'Interactive Walkthrough: The 3-Tau Rule',
          contextFa: 'یک راکتور تصفیه با نرخ واکنش $k = 0.5\\,\\text{hr}^{-1}$ (داده فرضی) دارد.',
          contextEn: 'A treatment reactor has decay rate $k = 0.5\\,\\text{hr}^{-1}$.',
          steps: [
            {
              id: 'iw_e6_s1',
              promptFa: 'ثابت زمانی $\\tau = 1/k$ چند ساعت است؟',
              promptEn: 'Compute time constant $\\tau = 1/k$ (hr):',
              inputType: 'number',
              unit: 'hr',
              expectedNumber: 2,
              tolerance: 0.01,
              hintFa: '$1 / 0.5 = 2$.',
              hintEn: '$1 / 0.5 = 2$.',
              simplerExampleFa: 'ثابت زمانی معکوس ضریب نرخ است.',
              simplerExampleEn: 'Time constant is the reciprocal of rate $k$.',
              deeperNoteFa: 'پس در حدود $3\\tau = 6\\,\\text{hr}$ بیش از ۹۵٪ واکنش انجام می‌شود.',
              deeperNoteEn: 'Thus ~95% completion occurs in $3\\tau = 6\\,\\text{hr}$.',
              remedialNoteFa: '$1 / 0.5 = 2\\,\\text{hr}$.',
              remedialNoteEn: '$2\\,\\text{hr}$.',
              misconceptions: [],
              solutionFa: '$\\tau = 1/0.5 = 2\\,\\text{hr}$.',
              solutionEn: '$2\\,\\text{hr}$.',
              solutionLatex: '\\tau = \\frac{1}{0.5} = 2\\,\\text{hr}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_boyce_12e', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch01',
          labelFa: 'فصل ۱ چوپرا: معادله حرکت سازه (fac07)',
          labelEn: 'Chopra Ch.1: Equation of Motion (fac07)',
          relationFa: 'تنظیم دقیق معادله حرکت مرتبه دوم سازه‌های واقعی.',
          relationEn: 'Formulating 2nd-order equations of motion for real structures.',
          direction: 'application',
        },
        {
          facultyId: 'fac03',
          lessonId: 'f3_consolidation',
          labelFa: 'تحکیم یک‌بعدی و نشست زمانی خاک (fac03)',
          labelEn: '1D Soil Consolidation (fac03)',
          relationFa: 'گذار از تقریب زمانی تحکیم به معادله انتشار PDE ترزاقی.',
          relationEn: 'Transition from lumped consolidation timing to Terzaghi’s PDE.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_e6_1',
          category: 'conceptual',
          frontFa: 'در هر سامانه مرتبه اول خطی، زمان رسیدن به ۹۵٪ مقدار ماندگار تقریباً چند برابر ثابت زمانی $\\tau$ است؟',
          frontEn: 'Approximately how many time constants $\\tau$ are needed for a 1st-order linear system to reach 95% of steady state?',
          backFa: 'حدود $3\\tau$ (دقیقاً $\\ln(20)\\tau \\approx 2.996\\tau$).',
          backEn: 'Approximately $3\\tau$ ($\\ln(20)\\tau \\approx 2.996\\tau$).',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
