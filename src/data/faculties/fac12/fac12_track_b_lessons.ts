/**
 * Faculty 12 — Track B: Calculus I / Single-Variable Calculus (مسیر B: ریاضی عمومی ۱)
 * Covers all 10 Track B topics across 5 full standard university lessons:
 * - f12_b1 (MATH-B1): Engineering Functions, Limits & Continuity
 * - f12_b2 (MATH-B2): Derivatives, Geometric/Physical Meaning, Rules & Higher-Order/Implicit Differentiation
 * - f12_b3 (MATH-B3): Applications of Derivatives: Rates, Extrema, Optimization & Curve Sketching
 * - f12_b4 (MATH-B4): Indefinite Integrals & Systematic Integration Techniques
 * - f12_b5 (MATH-B5): Definite Integrals, Fundamental Theorem & Civil Engineering Applications
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد به‌کاررفته در مثال‌ها و آزمایشگاه‌های این درس «داده آموزشی فرضی» برای درک حسابان مهندسی هستند و جایگزین محاسبات اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical examples and lab presets are hypothetical educational data for engineering calculus mastery and do not replace project calculations.';

export const FAC12_TRACK_B_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-B1: Engineering Functions, Limits & Continuity
  // =========================================================================
  f12_b1: {
    subtopicId: 'f12_b1',
    facultyId: 'fac12',
    code: 'MATH-B1',
    titleFa: 'توابع مهندسی، حد و پیوستگی',
    titleEn: 'Engineering Functions, Limits & Continuity',
    prerequisitesFa: ['بردارها و مفهوم تابع و نمودار (درس MATH-A3)'],
    prerequisitesEn: ['Vectors, Coordinate Systems & Functions (MATH-A3)'],
    learningObjectivesFa: [
      'شناخت خانواده توابع پرکاربرد عمران: چندجمله‌ای، گویا، مثلثاتی، نمایی، لگاریتمی و هیپربولیک ($\\cosh$ برای زنجیروار کابل).',
      'درک شهودی و دقیق حد یک‌طرفه و دوطرفه، رفع ابهام‌های $0/0$ و $\\infty/\\infty$ و تفسیر فیزیکی حدهای حدی.',
      'تشخیص انواع ناپیوستگی (پرشی، رفع‌شدنی، بی‌نهایت) و تفسیر دقیق پرش نمودار برش $V(x)$ زیر بار متمرکز در تیرها.',
    ],
    learningObjectivesEn: [
      'Classify core engineering function families: polynomial, rational, trigonometric, exponential, logarithmic, and hyperbolic (catenary cables).',
      'Evaluate one-sided and two-sided limits, resolve $0/0$ and $\\infty/\\infty$ forms, and interpret asymptotic limits physically.',
      'Identify jump, removable, and infinite discontinuities—linking jump discontinuities directly to shear diagrams under point loads.',
    ],
    introductionFa:
      'حسابان با یک پرسش ساده اما انقلابی شروع می‌شود: «وقتی به یک نقطه یا به زمان بسیار طولانی نزدیک می‌شویم، سیستم چگونه رفتار می‌کند؟» در مهندسی عمران، پیوستگی و ناپیوستگی فقط مفاهیم انتزاعی ریاضی نیستند: خیز تیر $v(x)$ در سراسر تیر پیوسته است (تیر ناگهان پاره نمی‌شود)، اما نیروی برشی $V(x)$ دقیقاً در محل یک بار متمرکز $P$ دچار «ناپیوستگی پرشی» به اندازه $-P$ می‌شود. همچنین وقتی زمان $t \\to \\infty$ می‌رود، نشست تحکیم خاک به نشست نهایی $S_\\infty$ میل می‌کند. «حد» کلید ورود به مشتق، انتگرال و کل تحلیل مهندسی است.',
    introductionEn:
      'Calculus begins by asking what happens as an input approaches a point or infinity. In civil engineering, beam deflection $v(x)$ is continuous everywhere, whereas internal shear $V(x)$ undergoes a jump discontinuity of $-P$ right beneath a concentrated load, and long-term consolidation settlement approaches an asymptote as $t \\to \\infty$.',
    conceptualExplanationFa: [
      '۱. تفاوت حیاتی مقدار تابع $f(a)$ با حد تابع $\\lim_{x\\to a} f(x)$: حد به «همسایگی» نقطه $a$ نگاه می‌کند، نه به خود نقطه! برای همین در محل بار متمرکز $x = a$ روی یک تیر، حد چپ برش $V(a^-)$ و حد راست برش $V(a^+)$ با هم متفاوتند ($V(a^+) - V(a^-) = -P$) و حد دوطرفه برش در آن نقطه وجود ندارد.',
      '۲. سه شرط پیوستگی در نقطه $a$: (الف) $f(a)$ تعریف شده باشد، (ب) حد دوطرفه وجود داشته باشد ($\\lim_{x\\to a^-} f(x) = \\lim_{x\\to a^+} f(x)$)، و (پ) مقدار حد با مقدار تابع برابر باشد.',
      '۳. توابع هیپربولیک در مهندسی پل و کابل: منحنی آویزان یک کابل با وزن یکنواخت در امتداد طول (مانند کابل پل معلق در حالت آزاد) یک تابع کسینوس هیپربولیک $y = a\\cosh(x/a)$ است که از ترکیب $e^u$ و $e^{-u}$ ساخته می‌شود.',
      '۴. قضیه مقدار میانی (IVT): اگر تابع پیوسته‌ای در یک سر بازه منفی و در سر دیگر مثبت باشد، حتماً حداقل در یک نقطه درون بازه صفر می‌شود؛ این دقیقاً منطق پشت روش عددی «نصف کردن» (Bisection) در مسیر G است.',
    ],
    conceptualExplanationEn: [
      '1. Limit vs. function value: $\\lim_{x\\to a} f(x)$ examines the neighborhood of $a$, explaining why left shear $V(a^-)$ and right shear $V(a^+)$ differ by $-P$ at a point load.',
      '2. Three conditions for continuity at $a$: $f(a)$ exists, $\\lim_{x\\to a} f(x)$ exists, and the two are equal.',
      '3. Hyperbolic functions model catenary cables ($y = a\\cosh(x/a)$) formed by self-weight.',
      '4. The Intermediate Value Theorem guarantees a root whenever a continuous function changes sign across $[a,b]$—the foundation of numerical bisection.',
    ],
    definitions: [
      {
        termFa: 'حد تابع (Limit of a Function)',
        termEn: 'Limit of a Function',
        defFa: 'نوشتار $\\lim_{x\\to a} f(x) = L$ یعنی هرچه $x$ به $a$ (از هر دو طرف، بدون لزوم برابر شدن با $a$) نزدیک‌تر شود، $f(x)$ به $L$ نزدیک‌تر می‌شود.',
        defEn: '$\\lim_{x\\to a} f(x) = L$ means $f(x)$ can be made arbitrarily close to $L$ by taking $x$ sufficiently close to $a$.',
      },
      {
        termFa: 'ناپیوستگی پرشی (Jump Discontinuity)',
        termEn: 'Jump Discontinuity',
        defFa: 'حالتی که حد چپ و حد راست هر دو متناهی هستند ولی با هم برابر نیستند؛ مانند پرش نمودار برش در محل بار متمرکز یا عکس‌العمل تکیه‌گاه.',
        defEn: 'Both one-sided limits exist and are finite, yet unequal—mirroring shear jumps at concentrated loads.',
      },
      {
        termFa: 'مجانب افقی (Horizontal Asymptote)',
        termEn: 'Horizontal Asymptote',
        defFa: 'مقدار حدی $\\lim_{t\\to\\infty} f(t) = L$ که بیانگر وضعیت پایدار بلندمدت یک سامانه مهندسی (مانند نشست نهایی خاک) است.',
        defEn: 'Steady-state long-term limit $\\lim_{t\\to\\infty} f(t) = L$ (e.g., ultimate soil consolidation settlement).',
      },
    ],
    formulas: [
      {
        nameFa: 'شرط پیوستگی تابع در نقطه $a$',
        nameEn: 'Continuity Condition at $x = a$',
        latex: '\\lim_{x \\to a^-} f(x) = \\lim_{x \\to a^+} f(x) = f(a)',
        symbolsFa: '$a^-$ نزدیک شدن از چپ، $a^+$ نزدیک شدن از راست.',
        symbolsEn: '$a^-$ approach from left, $a^+$ approach from right.',
      },
      {
        nameFa: 'حدهای بنیادین مثلثاتی و نمایی',
        nameEn: 'Fundamental Trigonometric & Exponential Limits',
        latex: '\\lim_{\\theta \\to 0} \\dfrac{\\sin\\theta}{\\theta} = 1 \\;(\\theta\\text{ in rad}), \\qquad \\lim_{n \\to \\infty}\\left(1 + \\dfrac{1}{n}\\right)^n = e',
        symbolsFa: '$\\theta$ زاویه بر حسب رادیان (مبنای تقریب زاویه کوچک $\\sin\\theta \\approx \\theta$ در تحلیل خطی سازه‌ها).',
        symbolsEn: '$\\theta$ in radians (justifies small-angle linearization $\\sin\\theta \\approx \\theta$ in structural mechanics).',
      },
      {
        nameFa: 'حد بلندمدت تحکیم یا افت نمایی',
        nameEn: 'Long-Term Asymptotic Limit',
        latex: '\\lim_{t \\to \\infty} S_\\infty\\left(1 - e^{-k t}\\right) = S_\\infty \\qquad (k > 0)',
        symbolsFa: '$S_\\infty$ نشست نهایی، $k > 0$ نرخ تحکیم.',
        symbolsEn: '$S_\\infty$ ultimate settlement, $k > 0$ rate constant.',
      },
    ],
    units: [
      {
        quantityFa: 'زاویه در تقریب زاویه کوچک ($\\sin\\theta \\approx \\theta$)',
        quantityEn: 'Small angle approximation',
        siUnit: 'rad (رادیان)',
        noteFa: 'برای $\\theta = 0.05\\,\\text{rad}$ ($\\approx 2.86^\\circ$)، مقدار $\\sin(0.05) = 0.049979$ (خطا کمتر از $0.05\\%$)؛ اگر درجه بگذارید کاملاً غلط می‌شود!',
        noteEn: 'At $\\theta = 0.05\\,\\text{rad}$, $\\sin(0.05)=0.049979$ ($<0.05\\%$ error); invalid in degrees.',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل حد چپ و راست نمودار برش زیر بار متمرکز و رفع ابهام $0/0$ (داده آموزشی فرضی)',
      titleEn: 'One-Sided Shear Limits & Resolving a 0/0 Limit (Hypothetical Data)',
      givenFa:
        '(الف) نیروی برشی یک تیر ساده $6\\,\\text{m}$ با بار متمرکز $P = 30\\,\\text{kN}$ در $x = 2\\,\\text{m}$ برابر $V(x) = 20\\,\\text{kN}$ برای $0 < x < 2$ و $V(x) = -10\\,\\text{kN}$ برای $2 < x < 6$ است (داده آموزشی فرضی). حد چپ، حد راست و پرش برش در $x=2$ را بیابید. (ب) حد $\\lim_{x\\to 3} \\dfrac{x^2 - 9}{x - 3}$ را محاسبه کنید.',
      givenEn:
        '(a) Compute one-sided shear limits and jump at $x=2\\,\\text{m}$ for $V(x)=20$ ($0<x<2$) and $V(x)=-10$ ($2<x<6$). (b) Evaluate $\\lim_{x\\to 3}(x^2-9)/(x-3)$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه حد چپ و راست برش در $x = 2\\,\\text{m}$:',
          en: 'Step 1 — One-sided shear limits at $x = 2\\,\\text{m}$:',
          latex: '\\lim_{x \\to 2^-} V(x) = +20\\,\\text{kN}, \\quad \\lim_{x \\to 2^+} V(x) = -10\\,\\text{kN}',
        },
        {
          fa: 'گام ۲ — اندازه پرش ناپیوستگی دقیقاً برابر بار متمرکز رو به پایین است:',
          en: 'Step 2 — Jump discontinuity magnitude equals $-P$:',
          latex: '\\Delta V = V(2^+) - V(2^-) = -10 - 20 = -30\\,\\text{kN} = -P',
        },
        {
          fa: 'گام ۳ — رفع ابهام $0/0$ در قسمت (ب) با اتحاد مزدوج:',
          en: 'Step 3 — Resolve $0/0$ via factoring:',
          latex: '\\lim_{x \\to 3} \\dfrac{(x-3)(x+3)}{x-3} = \\lim_{x \\to 3}(x + 3) = 6',
        },
      ],
      answerFa: 'برش در $x = 2\\,\\text{m}$ ناپیوستگی پرشی به اندازه $-30\\,\\text{kN}$ دارد؛ حد قسمت (ب) برابر $6$ است.',
      answerEn: 'Shear has a $-30\\,\\text{kN}$ jump at $x=2\\,\\text{m}$; part (b) limit equals $6$.',
    },
    diagramType: 'math_b_limit_deriv',
    diagramCaptionFa:
      'شکل B1: مفهوم حد و همگرایی خط قاطع به مماس در یک منحنی مهندسی.',
    diagramCaptionEn:
      'Fig. B1: Limit convergence from secant to tangent on an engineering curve.',
    commonMistakesFa: [
      'جایگذاری مستقیم در حالت ابهام $0/0$ و نتیجه‌گیری اشتباه مبنی بر اینکه حد وجود ندارد (در حالی که پس از ساده‌سازی ممکن است حد متناهی باشد).',
      'فراموش کردن بررسی هر دو حد چپ و راست برای توابع تکه‌ضابطه‌ای (مانند نمودارهای برش و لنگر).',
      'استفاده از تقریب $\\sin\\theta \\approx \\theta$ با زاویه بر حسب درجه به‌جای رادیان.',
    ],
    commonMistakesEn: [
      'Concluding a limit does not exist immediately upon seeing $0/0$ without algebraic cancellation.',
      'Checking only one side of a piecewise engineering function.',
      'Using $\\sin\\theta \\approx \\theta$ in degrees instead of radians.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در استاتیک (`fac01`) برای تفسیر پرش نمودار برش و لنگر زیر بارها و لنگرهای متمرکز، در تحلیل سازه (`fac02`) برای توجیه تقریب تغییرمکان‌های کوچک ($\\sin\\theta \\approx \\theta$)، و در مکانیک خاک (`fac03`) برای رفتار حدی نشست تحکیم.',
    ],
    practicalNotesEn: [
      'Applied in Statics (`fac01`) shear/moment jump conditions, Structural Analysis (`fac02`) small-rotation linearization, and Geotechnics (`fac03`) asymptotic settlement.',
    ],
    exercises: [
      {
        id: 'f12_b1_ex1',
        questionFa: 'مقدار حد $\\lim_{h \\to 0} \\dfrac{(5+h)^2 - 25}{h}$ را با بسط جبری محاسبه کنید.',
        questionEn: 'Evaluate $\\lim_{h\\to 0} [(5+h)^2 - 25]/h$ algebraically.',
        solutionFa: '$(5+h)^2 - 25 = 10h + h^2$. با تقسیم بر $h \\ne 0$ داریم $10 + h$ و وقتی $h \\to 0$ حاصل برابر $10$ می‌شود.',
        solutionEn: 'Expanding gives $(10h + h^2)/h = 10 + h \\to 10$.',
        solutionLatex: '\\lim_{h\\to 0} \\dfrac{10h + h^2}{h} = \\lim_{h\\to 0}(10 + h) = 10',
      },
      {
        id: 'f12_b1_ex2',
        questionFa: 'اگر خیز یک تیر در طول زمان تحت خزش بتن با مدل فرضی $u(t) = 12 + 18\\dfrac{t}{t + 30}$ (بر حسب $\\text{mm}$، $t$ بر حسب روز) داده شود، خیز آنی ($t=0$) و خیز حدی درازمدت ($t \\to \\infty$) را بیابید.',
        questionEn: 'Given hypothetical creep deflection $u(t) = 12 + 18t/(t+30)$ (mm, $t$ days), find instantaneous ($t=0$) and ultimate ($t\\to\\infty$) deflections.',
        solutionFa: 'در $t=0$ داریم $u(0) = 12\\,\\text{mm}$. وقتی $t\\to\\infty$، کسر $t/(t+30) = 1/(1 + 30/t) \\to 1$، پس $u(\\infty) = 12 + 18 = 30\\,\\text{mm}$.',
        solutionEn: '$u(0) = 12\\,\\text{mm}$ and $\\lim_{t\\to\\infty} u(t) = 12 + 18 = 30\\,\\text{mm}$.',
        solutionLatex: '\\lim_{t\\to\\infty}\\left(12 + \\dfrac{18}{1 + 30/t}\\right) = 30\\,\\text{mm}',
      },
    ],
    summaryFa:
      'مفهوم حد به ما ابزار بررسی همسایگی یک نقطه (پرش برش زیر بار متمرکز)، تقریب زاویه کوچک در تئوری تیرها ($\\sin\\theta/\\theta \\to 1$) و رفتار بلندمدت سازه ($t \\to \\infty$) را می‌دهد و پل مستقیم به تعریف مشتق است.',
    summaryEn:
      'Limits formalize jump discontinuities in shear diagrams, small-angle linearization, and long-term asymptotic behavior, providing the rigorous foundation for derivatives.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 2 (Limits and Derivatives)',
      'OpenStax Calculus Volume 1 (2016) — Chapter 2 (Limits) [Open Access]',
      'MIT OCW 18.01SC Single Variable Calculus — Unit 1 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'deriv_lab',
      physicalInterpretationFa:
        'در طبیعت پیوسته، جابه‌جایی سازه نمی‌تواند ناگهان بپرد (پیوستگی هندسی)، اما نیرو و تنش در مرز دو لایه خاک یا زیر یک بار متمرکز می‌توانند پرش لحظه‌ای داشته باشند (ناپیوستگی پرشی).',
      physicalInterpretationEn:
        'Displacements must remain continuous to avoid tearing a structure, whereas forces and stresses can exhibit jump discontinuities at point loads or soil layer interfaces.',
      tieredExercises: [
        {
          id: 'te_b1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در یک تیر ساده، زیر یک بار متمرکز $P$، کدام کمیت دچار ناپیوستگی پرشی می‌شود؟',
          questionEn: 'Directly beneath a concentrated load $P$ on a beam, which quantity has a jump discontinuity?',
          optionsFa: ['خیز $v(x)$', 'شیب $v\'(x)$', 'نیروی برشی $V(x)$', 'طول تیر $L$'],
          optionsEn: ['Deflection $v(x)$', 'Slope $v\'(x)$', 'Shear force $V(x)$', 'Span $L$'],
          correctIndex: 2,
          solutionFa: 'نیروی برشی $V(x)$ دقیقاً به اندازه $-P$ پرش می‌کند، در حالی که لنگر $M(x)$ (شکستگی شیب دارد ولی پیوسته است) و خیز $v(x)$ پیوسته باقی می‌مانند.',
          solutionEn: 'Shear $V(x)$ jumps by $-P$, while moment $M(x)$ and deflection $v(x)$ remain continuous.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_b1_lim',
          level: 'basic',
          titleFa: 'تمرین تعاملی: رفع ابهام حد و مجانب بلندمدت',
          titleEn: 'Interactive Walkthrough: Limit Evaluation & Asymptote',
          contextFa: 'مقدار حدی یک کسر جبری ساده را محاسبه کنید.',
          contextEn: 'Evaluate a classic $0/0$ rational limit.',
          steps: [
            {
              id: 'iw_b1_s1',
              promptFa: 'مقدار حد $\\lim_{x\\to 4} \\dfrac{x^2 - 16}{x - 4}$ چقدر است؟',
              promptEn: 'What is $\\lim_{x\\to 4} (x^2 - 16)/(x - 4)$?',
              inputType: 'number',
              unit: '',
              expectedNumber: 8,
              tolerance: 0.01,
              hintFa: 'صورت را به صورت $(x-4)(x+4)$ تجزیه کنید و عامل $(x-4)$ را ساده نمایید.',
              hintEn: 'Factor numerator as $(x-4)(x+4)$ and cancel $(x-4)$.',
              simplerExampleFa: 'پس از ساده کردن، عبارت تبدیل به $x + 4$ می‌شود.',
              simplerExampleEn: 'After canceling, you simply evaluate $x + 4$ as $x \\to 4$.',
              deeperNoteFa: 'در $x=4$ تابع یک «ناپیوستگی رفع‌شدنی» (حفره) دارد ولی حد آن کاملاً برابر $8$ است.',
              deeperNoteEn: 'The function has a removable hole at $x=4$, yet the limit equals $8$.',
              remedialNoteFa: '$4 + 4 = 8$.',
              remedialNoteEn: '$4 + 4 = 8$.',
              misconceptions: [
                { matchValue: 0, feedbackFa: 'حاصل $0/0$ برابر صفر نیست؛ ابتدا باید عامل مشترک $(x-4)$ را ساده کنید.', feedbackEn: '$0/0$ is indeterminate—factor and cancel $(x-4)$ first.' },
              ],
              solutionFa: '$\\lim_{x\\to 4}(x+4) = 8$.',
              solutionEn: '$\\lim_{x\\to 4}(x+4) = 8$.',
              solutionLatex: '\\lim_{x\\to 4}\\dfrac{(x-4)(x+4)}{x-4} = 8',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_openstax_calc1', 'bib_mit_1801sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_equilibrium',
          labelFa: 'تعادل و نمودارهای داخلی تیر (fac01)',
          labelEn: 'Equilibrium & Internal Beam Diagrams (fac01)',
          relationFa: 'تفسیر ناپیوستگی پرشی نمودار برش زیر بار متمرکز.',
          relationEn: 'Jump discontinuities in shear force diagrams under point loads.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_b1_1',
          category: 'formula',
          frontFa: 'مقدار $\\lim_{\\theta\\to 0}\\dfrac{\\sin\\theta}{\\theta}$ چیست و چه کاربردی در سازه دارد؟',
          frontEn: 'What is $\\lim_{\\theta\\to 0}\\sin\\theta/\\theta$ and its structural use?',
          backFa: 'برابر $1$ (بر حسب رادیان) است و مبنای تقریب خطی تغییرمکان‌های کوچک ($\\sin\\theta\\approx\\theta$) در تحلیل خطی سازه‌هاست.',
          backEn: 'Equals $1$ (in radians), justifying small-angle linearization in structural analysis.',
          latex: '\\lim_{\\theta\\to 0}\\dfrac{\\sin\\theta}{\\theta} = 1',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-B2: Derivatives, Rules & Higher-Order / Implicit Differentiation
  // =========================================================================
  f12_b2: {
    subtopicId: 'f12_b2',
    facultyId: 'fac12',
    code: 'MATH-B2',
    titleFa: 'مشتق، تفسیر هندسی-فیزیکی، قواعد مشتق‌گیری و مشتق ضمنی/مراتب بالا',
    titleEn: 'Derivatives, Geometric/Physical Meaning, Rules & Higher-Order/Implicit Differentiation',
    prerequisitesFa: ['توابع، حد و پیوستگی (درس MATH-B1)'],
    prerequisitesEn: ['Engineering Functions, Limits & Continuity (MATH-B1)'],
    learningObjectivesFa: [
      'درک شهودی مشتق به عنوان حد شیب خط قاطع (شیب مماس) و نرخ تغییر لحظه‌ای در مکان و زمان.',
      'تسلط کامل بر قواعد مشتق‌گیری (توان، ضرب، خارج‌قسمت، قاعده زنجیره‌ای، توابع مثلثاتی، نمایی و لگاریتمی).',
      'کاربرد مشتق ضمنی و مشتق‌های مراتب بالا در زنجیره دیفرانسیلی تیر اویلر-برنولی ($v \\to \\theta \\to M \\to V \\to w$) و سینماتیک دینامیک سازه ($u \\to \\dot{u} \\to \\ddot{u}$).',
    ],
    learningObjectivesEn: [
      'Interpret derivatives as both tangent slope (limit of secants) and instantaneous physical rate of change.',
      'Master power, product, quotient, chain, trigonometric, exponential, and logarithmic differentiation rules.',
      'Apply implicit and higher-order derivatives to Euler-Bernoulli beam chains ($v \\to \\theta \\to M \\to V \\to w$) and structural kinematics ($u \\to \\dot{u} \\to \\ddot{u}$).',
    ],
    introductionFa:
      'اگر یک مفهوم ریاضی را بتوان «قلب تپنده مکانیک و مهندسی عمران» نامید، آن مفهوم مشتق است. مهندسان عمران دائماً با نرخ تغییرات سر و کار دارند: نیروی برشی $V(x)$ نرخ تغییر لنگر خمشی نسبت به طول تیر است ($V = dM/dx$)؛ انحنای تیر $\\kappa \\approx d^2v/dx^2$ مشتق دوم خیز است؛ و در زلزله، سرعت $\\dot{u} = du/dt$ و شتاب $\\ddot{u} = d^2u/dt^2$ مشتق‌های اول و دوم جابه‌جایی نسبت به زمان هستند. در آزمایشگاه تعاملی همین درس می‌توانید همگرایی خط قاطع به مماس را با چشم خود ببینید.',
    introductionEn:
      'The derivative is the heartbeat of civil mechanics: shear is the spatial rate of change of bending moment ($V = dM/dx$), curvature is the second spatial derivative of deflection ($v\'\'$), and seismic velocity/acceleration are the first and second time derivatives of displacement. Use the embedded Derivative Lab below to watch secant lines converge into the tangent live.',
    conceptualExplanationFa: [
      '۰. از صفر، با یک تصویر ساده: مشتق یعنی «شیب در همین نقطه». روی سرسره، در هر نقطه شیب زیر پای شما فرق می‌کند؛ مشتق همان شیب لحظه‌ای است. مثال عددی: برای $y = x^2$ مشتق $y\' = 2x$ است؛ در $x = 3$ شیب $6$ (تند و رو به بالا) و در $x = -2$ شیب $-4$ (رو به پایین) است و در $x = 0$ شیب صفر است (کف سهمی). هر قاعدهٔ مشتق‌گیری در ادامه فقط راه میان‌بُر رسیدن به همین شیب است، بدون حد گرفتن هر بار.',
      '۱. از میانگین به لحظه‌ای: نرخ تغییر متوسط بین $x_0$ و $x_0 + \\Delta x$ برابر شیب خط قاطع $\\dfrac{f(x_0+\\Delta x) - f(x_0)}{\\Delta x}$ است. وقتی گام $\\Delta x \\to 0$ میل می‌کند، خط قاطع روی خط مماس می‌افتد و «مشتق» $f\'(x_0)$ به دست می‌آید.',
      '۲. قاعده زنجیره‌ای (Chain Rule) — مهم‌ترین قاعده مهندسی: هرگاه تابعی درون تابع دیگر باشد (مانند $u(t) = A\\sin(\\omega_n t)$ در ارتعاش سازه)، مشتق تابع بیرونی را در مشتق تابع درونی ضرب می‌کنیم: $\\dfrac{d}{dt}[\\sin(\\omega_n t)] = \\omega_n \\cos(\\omega_n t)$. فراموش کردن ضریب $\\omega_n$ یعنی فراموش کردن کل فرکانس سازه!',
      '۳. مشتق مراتب بالا و نردبان تیر اویلر-برنولی: با ۴ بار مشتق‌گیری از خیز تیر $v(x)$ از هندسه به بار می‌رسیم: $v$ (خیز) $\\xrightarrow{d/dx}$ $\\theta = v\'$ (شیب) $\\xrightarrow{EI\\,d/dx}$ $M = EI v\'\'$ (لنگر) $\\xrightarrow{d/dx}$ $V = EI v\'\'\'$ (برش) $\\xrightarrow{-d/dx}$ $w = -EI v^{(4)}$ (بار گسترده).',
      '۴. مشتق ضمنی (Implicit Differentiation): وقتی رابطه بین $x$ و $y$ به صورت بسته باشد (مثلاً معادله دایره یا قوس بیضوی $x^2/a^2 + y^2/b^2 = 1$)، بدون نیاز به حل صریح برای $y$، از دو طرف نسبت به $x$ مشتق می‌گیریم و هرجا از $y$ مشتق گرفتیم، در $dy/dx$ ضرب می‌کنیم.',
    ],
    conceptualExplanationEn: [
      '0. From zero, one picture: the derivative is the slope at this exact point, like the steepness under your feet on a slide. For $y=x^2$, $y\'=2x$: slope $6$ at $x=3$, $-4$ at $x=-2$, and $0$ at the vertex $x=0$. Every differentiation rule below is just a shortcut to that slope without taking limits each time.',
      '1. Secant to Tangent: shrinking $\\Delta x \\to 0$ turns average change into instantaneous derivative $f\'(x_0)$.',
      '2. Chain Rule: for composite functions like seismic oscillation $A\\sin(\\omega_n t)$, differentiating brings out the inner derivative $\\omega_n$.',
      '3. Higher-order derivatives form the Euler-Bernoulli beam ladder linking deflection $v$, slope $v\'$, moment $EIv\'\'$, shear $EIv\'\'\'$, and load $w$.',
      '4. Implicit differentiation finds slopes $dy/dx$ on closed curves like circles and ellipses without solving explicitly for $y$.',
    ],
    definitions: [
      {
        termFa: 'مشتق تابع (Derivative)',
        termEn: 'Derivative of a Function',
        defFa: 'حد نسبت تغییرات: $f\'(x) = \\lim_{\\Delta x\\to 0}\\dfrac{f(x+\\Delta x)-f(x)}{\\Delta x}$ مشروط بر وجود این حد متناهی.',
        defEn: 'Limit of the difference quotient $f\'(x) = \\lim_{\\Delta x\\to 0}[f(x+\\Delta x)-f(x)]/\\Delta x$.',
      },
      {
        termFa: 'قاعده زنجیره‌ای (Chain Rule)',
        termEn: 'Chain Rule',
        defFa: 'مشتق ترکیب دو تابع: $\\dfrac{d}{dx}[f(g(x))] = f\'(g(x)) \\cdot g\'(x)$.',
        defEn: 'Derivative of composite functions: $\\dfrac{d}{dx}[f(g(x))] = f\'(g(x))g\'(x)$.',
      },
      {
        termFa: 'مشتق مراتب بالا (Higher-Order Derivatives)',
        termEn: 'Higher-Order Derivatives',
        defFa: 'مشتق‌گیری متوالی از تابع؛ مانند مشتق دوم $f\'\'(x) = d^2f/dx^2$ که در هندسه بیانگر تقعر/انحنا و در دینامیک بیانگر شتاب است.',
        defEn: 'Repeated differentiation; $f\'\'(x)$ measures geometric concavity/curvature and dynamic acceleration.',
      },
    ],
    formulas: [
      {
        nameFa: 'تعریف حدی مشتق',
        nameEn: 'Limit Definition of Derivative',
        latex: 'f\'(x_0) = \\left.\\dfrac{df}{dx}\\right|_{x_0} = \\lim_{\\Delta x \\to 0} \\dfrac{f(x_0 + \\Delta x) - f(x_0)}{\\Delta x}',
        symbolsFa: '$x_0$ نقطه بررسی، $\\Delta x$ گام تغییر متغیر مستقل.',
        symbolsEn: '$x_0$ evaluation point, $\\Delta x$ increment.',
      },
      {
        nameFa: 'قواعد ضرب، خارج‌قسمت و زنجیره‌ای',
        nameEn: 'Product, Quotient & Chain Rules',
        latex: '(uv)\' = u\'v + uv\', \\quad \\left(\\dfrac{u}{v}\\right)\' = \\dfrac{u\'v - uv\'}{v^2}, \\quad \\dfrac{dy}{dx} = \\dfrac{dy}{du}\\cdot\\dfrac{du}{dx}',
        symbolsFa: '$u, v$ توابع مشتق‌پذیر ($v \\ne 0$).',
        symbolsEn: '$u, v$ differentiable functions ($v \\ne 0$).',
      },
      {
        nameFa: 'جدول قواعد پایه (توان، مثلثاتی، نمایی، لگاریتمی) — با مثال عددی',
        nameEn: 'Basic Rules Table (Power, Trigonometric, Exponential, Logarithmic)',
        latex: '(x^n)\' = n x^{n-1},\\quad (\\sin x)\' = \\cos x,\\quad (\\cos x)\' = -\\sin x,\\quad (e^x)\' = e^x,\\quad (\\ln x)\' = \\dfrac{1}{x},\\quad (a^x)\' = a^x \\ln a',
        symbolsFa: 'مثال‌ها: $(x^3)\' = 3x^2$ (در $x=2$ شیب $12$)؛ $(\\sin x)\'$ در $x=0$ برابر $\\cos 0 = 1$؛ $(e^{2t})\' = 2e^{2t}$ با قاعدهٔ زنجیره‌ای؛ $(\\ln(3x))\' = 1/x$. توجه: مشتق $\\sin/\\cos$ فقط وقتی زاویه بر حسب رادیان است همین فرم ساده را دارد.',
        symbolsEn: 'Examples: $(x^3)\'=3x^2$ (slope $12$ at $x=2$); $(\\sin x)\'$ at $0$ is $1$; $(e^{2t})\'=2e^{2t}$ by the chain rule; $(\\ln(3x))\'=1/x$. Trig derivatives take this simple form only in radians.',
      },
      {
        nameFa: 'ترکیب قواعد: ضرب + زنجیره‌ای (الگوی تمرین‌های این درس)',
        nameEn: 'Combining Rules: Product + Chain (pattern of this lesson\'s exercises)',
        latex: '\\left(e^{-0.5t}\\cos(4t)\\right)\' = -0.5e^{-0.5t}\\cos(4t) - 4e^{-0.5t}\\sin(4t) = -e^{-0.5t}\\left(0.5\\cos(4t) + 4\\sin(4t)\\right)',
        symbolsFa: 'گام‌ها: اول قاعدهٔ ضرب $(uv)\' = u\'v + uv\'$، بعد در هر جمله قاعدهٔ زنجیره‌ای برای توان و آرگومان مثلثاتی. همین الگو پاسخ ارتعاش میرای سازه است: دامنهٔ نمایی کاهنده ضرب‌در نوسان.',
        symbolsEn: 'Steps: product rule first, then chain rule inside each term. This is exactly the damped-vibration response shape: decaying exponential times oscillation.',
      },
      {
        nameFa: 'زنجیره مشتق در تیرها و دینامیک سازه',
        nameEn: 'Beam Differential Chain & Seismic Kinematics',
        latex: 'V(x) = \\dfrac{dM}{dx}, \\quad w(x) = -\\dfrac{dV}{dx}, \\quad \\dot{u}(t) = \\dfrac{du}{dt}, \\quad \\ddot{u}(t) = \\dfrac{d^2 u}{dt^2}',
        symbolsFa: '$M$ لنگر خمشی، $V$ برش، $w$ بار گسترده رو به پایین، $u$ تغییرمکان زمانی.',
        symbolsEn: '$M$ bending moment, $V$ shear, $w$ downward distributed load, $u$ displacement.',
      },
    ],
    units: [
      {
        quantityFa: 'مشتق یک کمیت ($dy/dx$)',
        quantityEn: 'Derivative ($dy/dx$)',
        siUnit: '[واحد y] / [واحد x]',
        noteFa: 'واحد $dM/dx$ برابر $(\\text{kN}\\cdot\\text{m})/\\text{m} = \\text{kN}$ یعنی دقیقاً واحد نیروی برشی $V$ است!',
        noteEn: 'Units of $dM/dx$ are $(\\text{kN}\\cdot\\text{m})/\\text{m} = \\text{kN}$, matching shear $V$.',
      },
      {
        quantityFa: 'مشتق دوم زمانی ($d^2u/dt^2$)',
        quantityEn: 'Second time derivative',
        siUnit: 'm/s²',
        noteFa: 'واحد شتاب لرزه‌ای سازه.',
        noteEn: 'Seismic structural acceleration.',
      },
    ],
    workedExample: {
      titleFa: 'استخراج برش و بار گسترده از معادله لنگر و شتاب لرزه‌ای با قاعده زنجیره‌ای (داده آموزشی فرضی)',
      titleEn: 'Beam Shear/Load from Moment & Seismic Acceleration via Chain Rule (Hypothetical Data)',
      givenFa:
        '(الف) لنگر خمشی تیری با دهانه $10\\,\\text{m}$ به صورت $M(x) = 20x - 2x^2$ ($\\text{kN}\\cdot\\text{m}$) داده شده است. $V(x)$ و $w(x)$ را بیابید. (ب) پاسخ ارتعاش آزاد نامیرای یک سازه $u(t) = 0.04\\cos(10t)$ ($\\text{m}$) است. سرعت و شتاب بیشینه را بیابید (داده آموزشی فرضی).',
      givenEn:
        '(a) Given $M(x) = 20x - 2x^2$ ($\\text{kN}\\cdot\\text{m}$), find $V(x)$ and $w(x)$. (b) Given $u(t) = 0.04\\cos(10t)$ ($\\text{m}$), find velocity and peak acceleration.',
      steps: [
        {
          fa: 'گام ۱ — مشتق اول لنگر برای یافتن برش و مشتق منفی آن برای بار گسترده:',
          en: 'Step 1 — Differentiate $M(x)$ for shear and load:',
          latex: 'V(x) = \\dfrac{dM}{dx} = 20 - 4x\\;(\\text{kN}), \\quad w(x) = -\\dfrac{dV}{dx} = 4\\;(\\text{kN/m})',
        },
        {
          fa: 'گام ۲ — کاربرد قاعده زنجیره‌ای برای سرعت $\\dot{u}(t)$:',
          en: 'Step 2 — Chain rule for velocity $\\dot{u}(t)$:',
          latex: '\\dot{u}(t) = 0.04\\bigl(-\\sin(10t)\\bigr)\\cdot 10 = -0.4\\sin(10t)\\;(\\text{m/s})',
        },
        {
          fa: 'گام ۳ — مشتق دوم برای شتاب $\\ddot{u}(t)$:',
          en: 'Step 3 — Second derivative for acceleration $\\ddot{u}(t)$:',
          latex: '\\ddot{u}(t) = -0.4\\cos(10t)\\cdot 10 = -4.0\\cos(10t)\\;(\\text{m/s}^2) \\implies |\\ddot{u}|_{\\max} = 4.0\\,\\text{m/s}^2',
        },
      ],
      answerFa: 'بار گسترده یکنواخت $w = 4\\,\\text{kN/m}$ و شتاب بیشینه سازه $4.0\\,\\text{m/s}^2 \\approx 0.41g$ است.',
      answerEn: 'Uniform load $w = 4\\,\\text{kN/m}$ and peak acceleration $4.0\\,\\text{m/s}^2 \\approx 0.41g$.',
    },
    diagramType: 'math_b_limit_deriv',
    diagramCaptionFa:
      'شکل B2: همگرایی خط قاطع (گام $\\Delta x$) به خط مماس در نقطه $x_0$ و تفسیر فیزیکی آن به عنوان نرخ تغییر لحظه‌ای.',
    diagramCaptionEn:
      'Fig. B2: Convergence of secant slope to tangent derivative at $x_0$.',
    commonMistakesFa: [
      'نوشتن $(u \\cdot v)\' = u\' \\cdot v\'$ (نادیده گرفتن قاعده ضرب $u\'v + uv\'$).',
      'فراموش کردن ضریب مشتق درونی در قاعده زنجیره‌ای؛ مثلاً نوشتن $\\dfrac{d}{dt}\\sin(\\omega t) = \\cos(\\omega t)$ بدون ضرب در $\\omega$.',
      'اشتباه علامت در مشتق $\\cos x$ (که $-\\sin x$ است) یا در قاعده خارج‌قسمت.',
    ],
    commonMistakesEn: [
      'Incorrectly writing $(uv)\' = u\'v\'$ instead of $u\'v + uv\'$.',
      'Dropping the inner factor $\\omega$ when differentiating $\\sin(\\omega t)$ via the chain rule.',
      'Sign errors on $(\\cos x)\' = -\\sin x$ or in the quotient rule numerator.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در استاتیک و مقاومت مصالح (`fac01`, `fac02`) برای روابط $V=dM/dx$ و $M=EIv\'\'$، در دینامیک سازه (`fac07`) برای سرعت و شتاب لرزه‌ای، و در محاسبات عددی (`fac12` مسیر G) برای ساخت تقریب‌های تفاضل متناهی و روش نیوتن-رافسون.',
    ],
    practicalNotesEn: [
      'Core tool in Statics/Mechanics (`fac01`, `fac02`), Structural Dynamics (`fac07`), and Numerical Methods (finite differences and Newton-Raphson).',
    ],
    exercises: [
      {
        id: 'f12_b2_ex1',
        questionFa: 'از تابع پاسخ میرای سازه $u(t) = e^{-0.5t}\\cos(4t)$ نسبت به $t$ مشتق بگیرید (با قاعده ضرب و زنجیره‌ای).',
        questionEn: 'Differentiate damped response $u(t) = e^{-0.5t}\\cos(4t)$ with respect to $t$.',
        solutionFa: 'با قاعده ضرب: $\\dot{u}(t) = (-0.5 e^{-0.5t})\\cos(4t) + e^{-0.5t}(-4\\sin(4t)) = -e^{-0.5t}[0.5\\cos(4t) + 4\\sin(4t)]$.',
        solutionEn: 'By product and chain rules: $\\dot{u}(t) = -e^{-0.5t}[0.5\\cos(4t) + 4\\sin(4t)]$.',
        solutionLatex: '\\dot{u}(t) = -e^{-0.5t}\\bigl(0.5\\cos(4t) + 4\\sin(4t)\\bigr)',
      },
      {
        id: 'f12_b2_ex2',
        questionFa: 'روی قوس دایره‌ای $x^2 + y^2 = 25$ (داده آموزشی فرضی)، با مشتق ضمنی شیب خط مماس $dy/dx$ را در نقطه $(3, 4)$ بیابید.',
        questionEn: 'Use implicit differentiation on $x^2 + y^2 = 25$ to find tangent slope $dy/dx$ at $(3, 4)$.',
        solutionFa: 'مشتق‌گیری از دو طرف: $2x + 2y\\,y\' = 0 \\implies y\' = -x/y$. در نقطه $(3,4)$ داریم $y\' = -3/4 = -0.75$.',
        solutionEn: 'Differentiating gives $2x + 2yy\' = 0 \\implies y\' = -x/y = -3/4 = -0.75$.',
        solutionLatex: '\\left.\\dfrac{dy}{dx}\\right|_{(3,4)} = -\\dfrac{3}{4} = -0.75',
      },
    ],
    summaryFa:
      'مشتق، نرخ تغییر لحظه‌ای و شیب مماس است. با تسلط بر قواعد ضرب، خارج‌قسمت، زنجیره‌ای، مشتق ضمنی و مشتق‌های مراتب بالا می‌توانید کل نردبان دیفرانسیلی تیرها ($v \\to \\theta \\to M \\to V \\to w$) و سینماتیک زلزله را به‌دقت تحلیل کنید.',
    summaryEn:
      'Derivatives quantify instantaneous rates and slopes; mastering product, quotient, chain, implicit, and higher-order rules unlocks beam mechanics and structural dynamics.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 3 (Differentiation Rules)',
      'Thomas\' Calculus (15th Ed., 2023) — Chapter 3',
      'OpenStax Calculus Volume 1 (2016) — Chapter 3 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'deriv_lab',
      physicalInterpretationFa:
        'مشتق اول شیب یا سرعت است و مشتق دوم میزان خمیدگی (انحنا) یا شتاب است. در تیر خمشی، لنگر متناسب با انحنا ($M = EI v\'\'$) و در دینامیک، نیروی اینرسی متناسب با شتاب ($F_I = m\\ddot{u}$) است.',
      physicalInterpretationEn:
        'First derivatives measure slope/velocity while second derivatives measure curvature ($M = EIv\'\'$) and inertial acceleration ($F_I = m\\ddot{u}$).',
      tieredExercises: [
        {
          id: 'te_b2_1',
          category: 'quiz',
          categoryFa: 'آزمونک سریع',
          categoryEn: 'Quick Quiz',
          questionFa: 'اگر $u(t) = 0.05\\sin(8t)$ باشد، مقدار $\\ddot{u}(t)$ کدام است؟',
          questionEn: 'If $u(t) = 0.05\\sin(8t)$, what is $\\ddot{u}(t)$?',
          optionsFa: ['$-0.4\\sin(8t)$', '$-3.2\\sin(8t)$', '$3.2\\cos(8t)$', '$-0.05\\sin(8t)$'],
          optionsEn: ['$-0.4\\sin(8t)$', '$-3.2\\sin(8t)$', '$3.2\\cos(8t)$', '$-0.05\\sin(8t)$'],
          correctIndex: 1,
          solutionFa: 'مشتق اول $0.4\\cos(8t)$ و مشتق دوم $-0.4 \\times 8\\sin(8t) = -3.2\\sin(8t)$ است (توجه به $\\omega^2 = 64$).',
          solutionEn: 'Differentiating twice pulls out $\\omega^2 = 64$ with a minus sign: $-0.05(64)\\sin(8t) = -3.2\\sin(8t)$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_b2_beam',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: مشتق‌گیری از نمودار لنگر تیر',
          titleEn: 'Interactive Walkthrough: Beam Moment to Shear',
          contextFa: 'معادله لنگر تیری برابر $M(x) = 30x - 3x^2$ ($\\text{kN}\\cdot\\text{m}$) است (داده آموزشی فرضی).',
          contextEn: 'Beam bending moment is $M(x) = 30x - 3x^2$ ($\\text{kN}\\cdot\\text{m}$, hypothetical).',
          steps: [
            {
              id: 'iw_b2_s1',
              promptFa: 'نیروی برشی $V(x) = dM/dx$ را در نقطه $x = 2\\,\\text{m}$ حساب کنید (بر حسب $\\text{kN}$):',
              promptEn: 'Evaluate shear $V(2) = M\'(2)$ in kN:',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 18,
              tolerance: 0.1,
              hintFa: 'ابتدا $V(x) = 30 - 6x$ را به دست آورید و سپس $x=2$ بگذارید.',
              hintEn: 'Differentiate to get $V(x) = 30 - 6x$, then plug in $x = 2$.',
              simplerExampleFa: 'مشتق $3x^2$ برابر $6x$ است (توان در ضریب ضرب و یکی کم می‌شود).',
              simplerExampleEn: 'The derivative of $3x^2$ is $6x$.',
              deeperNoteFa: 'مثبت بودن برش در $x=2\\,\\text{m}$ یعنی لنگر در این نقطه هنوز در حال افزایش است.',
              deeperNoteEn: 'Positive shear at $x=2\\,\\text{m}$ means bending moment is still rising.',
              remedialNoteFa: '$V(2) = 30 - 6(2) = 30 - 12 = 18\\,\\text{kN}$.',
              remedialNoteEn: '$V(2) = 30 - 12 = 18\\,\\text{kN}$.',
              misconceptions: [
                { matchValue: 48, feedbackFa: 'مقدار $48\\,\\text{kN}\\cdot\\text{m}$ خود لنگر $M(2)$ است، نه مشتق آن $V(2)$!', feedbackEn: '$48$ is the moment $M(2)$, not its derivative $V(2)$.' },
              ],
              solutionFa: '$V(x) = 30 - 6x \\implies V(2) = 18\\,\\text{kN}$.',
              solutionEn: '$V(x) = 30 - 6x \\implies V(2) = 18\\,\\text{kN}$.',
              solutionLatex: 'V(2) = 30 - 6(2) = 18\\,\\text{kN}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc1', 'bib_mit_1801sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_moments',
          labelFa: 'لنگر، برش و بار گسترده (fac01)',
          labelEn: 'Moment, Shear & Distributed Load (fac01)',
          relationFa: 'روابط $V=dM/dx$ و $w=-dV/dx$ در رسم نمودارهای داخلی تیر.',
          relationEn: 'Differential equilibrium relations $V=dM/dx$ and $w=-dV/dx$.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_dynamics',
          labelFa: 'سرعت و شتاب در دینامیک سازه (fac07)',
          labelEn: 'Structural Dynamics Kinematics (fac07)',
          relationFa: 'مشتق اول و دوم تغییرمکان زمانی تحت بار لرزه‌ای.',
          relationEn: 'First and second time derivatives of dynamic displacement.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_b2_1',
          category: 'formula',
          frontFa: 'رابطه دیفرانسیلی میان بار گسترده، برش و لنگر در تیر چیست؟',
          frontEn: 'What are the differential relations between load, shear, and moment?',
          backFa: '$V = dM/dx$ و $w = -dV/dx = -d^2M/dx^2$ (برای بار گسترده رو به پایین).',
          backEn: '$V = dM/dx$ and $w = -dV/dx$.',
          latex: 'V = \\dfrac{dM}{dx}, \\quad w = -\\dfrac{dV}{dx}',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-B3: Applications of Derivatives: Extrema, Optimization & Curve Sketching
  // =========================================================================
  f12_b3: {
    subtopicId: 'f12_b3',
    facultyId: 'fac12',
    code: 'MATH-B3',
    titleFa: 'کاربردهای مشتق: شیب، نرخ تغییر، اکسترمم، بهینه‌سازی و تحلیل نمودار',
    titleEn: 'Applications of Derivatives: Rates, Extrema, Optimization & Curve Sketching',
    prerequisitesFa: ['قواعد مشتق‌گیری و مشتق مراتب بالا (درس MATH-B2)'],
    prerequisitesEn: ['Differentiation Rules & Higher-Order Derivatives (MATH-B2)'],
    learningObjectivesFa: [
      'استفاده از نقاط بحرانی ($f\'(x)=0$) و آزمون مشتق اول و دوم برای یافتن حداکثر لنگر خمشی تیر ($V=0$) و حداکثر ظرفیت ترافیک.',
      'تشخیص تقعر، تحدب و نقاط عطف ($f\'\'(x)=0$) و معنای مهندسی آن‌ها (نقطه عطف تیر = محل صفر شدن لنگر خمشی).',
      'حل مسائل بهینه‌سازی تک‌متغیره مهندسی عمران (مانند مقطع هیدرولیکی بهینه کانال مستطیلی و بهینه‌سازی ابعاد مخزن).',
      'کاربرد قاعده هوپیتال برای رفع ابهام‌های حدی و رسم تحلیلی دقیق نمودار توابع.',
    ],
    learningObjectivesEn: [
      'Use critical points ($f\'(x)=0$) and first/second derivative tests to locate peak bending moments ($V=0$) and peak traffic capacity.',
      'Interpret concavity and inflection points ($f\'\'(x)=0$) physically (beam inflection point = zero bending moment).',
      'Solve single-variable civil optimization problems such as hydraulically optimal rectangular channels and minimum-material tanks.',
      'Apply L’Hôpital’s rule and systematic curve sketching to analyze engineering functions.',
    ],
    introductionFa:
      'در مهندسی عمران، طراحی همیشه به دنبال «بحرانی‌ترین نقطه» یا «بهینه‌ترین ابعاد» است: کجای تیر لنگر خمشی به حداکثر می‌رسد تا میلگرد کافی بگذاریم؟ کجای تیر انحنا تغییر علامت می‌دهد (نقطه عطف) تا طول قطع میلگرد را مشخص کنیم؟ چه نسبتی از عرض به عمق کانال آب، کمترین محیط خیس‌شده و کمترین هزینه بتن‌ریزی را دارد؟ تمام این مسائل با یک ابزار یکپارچه — کاربردهای مشتق اول و دوم — حل می‌شوند.',
    introductionEn:
      'Civil design constantly hunts for peaks and optima: where does bending moment peak so rebar is sized safely? Where does beam curvature flip sign (inflection point)? What width-to-depth ratio minimizes channel concrete lining for a given flow area? First and second derivative tests answer all of these directly.',
    conceptualExplanationFa: [
      '۱. چرا بیشینه لنگر خمشی در محل صفر شدن برش رخ می‌دهد؟ طبق قضیه فرما، هر اکسترمم داخلی یک تابع مشتق‌پذیر در نقطه‌ای رخ می‌دهد که $f\'(x) = 0$. چون $M\'(x) = V(x)$، شرط یافتن بیشینه لنگر دقیقاً $V(x) = 0$ است! همچنین برای اطمینان از بیشینه بودن (نه کمینه)، مشتق دوم را چک می‌کنیم: $M\'\'(x) = V\'(x) = -w < 0$ (تقعر رو به پایین ⇒ ماکزیمم موضعی).',
      '۲. نقطه عطف (Inflection Point) در تیرها و قاب‌ها: جایی که $v\'\'(x) = 0$ و علامت تقعر عوض می‌شود، انحنای تیر صفر است؛ بنابراین $M(x) = EI v\'\'(x) = 0$ است! مهندسان سازه به نقطه عطف، «مفصل مجازی» یا نقطه تغییر علامت لنگر (از مثبت به منفی) می‌گویند.',
      '۳. الگوریتم ۵ گامی بهینه‌سازی تک‌متغیره: (۱) تعریف تابع هدف (مثلاً محیط خیس‌شده $P$)، (۲) نوشتن قید مسئله (مثلاً مساحت ثابت $A = by$)، (۳) حذف یک متغیر با قید ($b = A/y$)، (۴) حل $dP/dy = 0$، و (۵) بررسی مشتق دوم ($d^2P/dy^2 > 0$) و مرزهای دامنه.',
      '۴. قاعده هوپیتال: برای حدود دارای ابهام $0/0$ یا $\\infty/\\infty$، می‌توان از صورت و مخرج به‌طور جداگانه مشتق گرفت: $\\lim f/g = \\lim f\'/g\'$ (مشروط به وجود حد جدید).',
    ],
    conceptualExplanationEn: [
      '1. Why peak moment occurs at $V = 0$: Fermat’s theorem states interior extrema require $M\'(x)=V(x)=0$, and $M\'\' = -w < 0$ confirms a maximum.',
      '2. Inflection points ($v\'\' = 0$ with concavity change) locate zero-moment points where beam bending switches between sagging and hogging.',
      '3. Five-step optimization workflow: write objective, impose constraint to reduce to one variable, set derivative to zero, verify second derivative and endpoints.',
      '4. L’Hôpital’s rule resolves $0/0$ and $\\infty/\\infty$ limits by differentiating numerator and denominator separately.',
    ],
    definitions: [
      {
        termFa: 'نقطه بحرانی (Critical Point)',
        termEn: 'Critical Point',
        defFa: 'نقطه‌ای درون دامنه تابع که در آن $f\'(c) = 0$ یا $f\'(c)$ موجود نباشد؛ نامزدهای اکسترمم موضعی در همین نقاط و مرزهای بازه هستند.',
        defEn: 'An interior domain point where $f\'(c)=0$ or $f\'(c)$ does not exist.',
      },
      {
        termFa: 'نقطه عطف (Inflection Point)',
        termEn: 'Inflection Point',
        defFa: 'نقطه‌ای روی منحنی پیوسته که جهت تقعر ($f\'\'$) در آن تغییر علامت می‌دهد؛ در تیرها متناظر با $M(x) = 0$ است.',
        defEn: 'Point where concavity ($f\'\'$) changes sign; in beams this corresponds to $M(x) = 0$.',
      },
    ],
    formulas: [
      {
        nameFa: 'آزمون مشتق دوم برای اکسترمم (ماکزیمم و مینیمم)',
        nameEn: 'Second Derivative Test for Local Extrema',
        latex: 'f\'(c) = 0 \\;\\land\\; f\'\'(c) < 0 \\implies \\text{Local Max}, \\qquad f\'(c) = 0 \\;\\land\\; f\'\'(c) > 0 \\implies \\text{Local Min}',
        symbolsFa: '$c$ نقطه بحرانی داخلی.',
        symbolsEn: '$c$ interior critical point.',
      },
      {
        nameFa: 'مقطع هیدرولیکی بهینه کانال مستطیلی (کمینه محیط خیس‌شده)',
        nameEn: 'Best Hydraulic Rectangular Channel Section',
        latex: 'P(y) = \\dfrac{A}{y} + 2y \\implies \\dfrac{dP}{dy} = -\\dfrac{A}{y^2} + 2 = 0 \\implies b = 2y, \\; R_h = \\dfrac{y}{2}',
        symbolsFa: '$A = by$ مساحت ثابت مقطع جریان، $P = b + 2y$ محیط خیس‌شده، $b$ عرض کف، $y$ عمق آب.',
        symbolsEn: '$A=by$ fixed flow area, $P=b+2y$ wetted perimeter, $b$ bottom width, $y$ flow depth.',
      },
      {
        nameFa: 'مدل گرینشیلدز ظرفیت بیشینه جریان ترافیک',
        nameEn: 'Greenshields Peak Traffic Flow Capacity',
        latex: 'q(k) = u_f k\\left(1 - \\dfrac{k}{k_j}\\right) \\implies \\dfrac{dq}{dk} = 0 \\implies k^* = \\dfrac{k_j}{2}, \\quad q_{\\max} = \\dfrac{u_f k_j}{4}',
        symbolsFa: '$q$ دبی ترافیک ($\\text{veh/h}$)، $k$ چگالی ($\\text{veh/km}$)، $u_f$ سرعت جریان آزاد، $k_j$ چگالی تراکم.',
        symbolsEn: '$q$ flow rate, $k$ density, $u_f$ free-flow speed, $k_j$ jam density.',
      },
    ],
    units: [
      {
        quantityFa: 'محیط خیس‌شده ($P$) و عمق ($y$)',
        quantityEn: 'Wetted perimeter & depth',
        siUnit: 'm',
        noteFa: 'کمینه کردن $P$ به معنای بیشینه کردن شعاع هیدرولیکی $R_h = A/P$ و بیشینه کردن دبی منینگ است.',
        noteEn: 'Minimizing $P$ maximizes hydraulic radius $R_h = A/P$ and Manning discharge.',
      },
    ],
    workedExample: {
      titleFa: 'طراحی ابعاد بهینه کانال مستطیلی بتنی با مساحت ثابت (داده آموزشی فرضی)',
      titleEn: 'Optimal Rectangular Concrete Channel Sizing (Hypothetical Data)',
      givenFa:
        'کانال روباز مستطیلی با مساحت مقطع جریان ثابت $A = 8\\,\\text{m}^2$ طراحی می‌شود (داده آموزشی فرضی). عرض $b$ و عمق $y$ را طوری بیابید که محیط خیس‌شده $P = b + 2y$ (متناسب با اصطکاک و هزینه لاینینگ بتن) کمینه شود.',
      givenEn:
        'An open rectangular channel requires fixed area $A = 8\\,\\text{m}^2$ (hypothetical). Find width $b$ and depth $y$ minimizing wetted perimeter $P = b + 2y$.',
      steps: [
        {
          fa: 'گام ۱ — حذف عرض $b$ با کمک قید مساحت $b = 8/y$:',
          en: 'Step 1 — Eliminate $b = 8/y$:',
          latex: 'P(y) = \\dfrac{8}{y} + 2y \\qquad (y > 0)',
        },
        {
          fa: 'گام ۲ — صفر قرار دادن مشتق اول:',
          en: 'Step 2 — Set first derivative to zero:',
          latex: 'P\'(y) = -\\dfrac{8}{y^2} + 2 = 0 \\implies y^2 = 4 \\implies y = 2.0\\,\\text{m}',
        },
        {
          fa: 'گام ۳ — تایید مینیمم بودن با آزمون مشتق دوم و محاسبه $b$:',
          en: 'Step 3 — Confirm minimum via second derivative and compute $b$:',
          latex: 'P\'\'(y) = \\dfrac{16}{y^3} > 0 \\;(\\text{Min } \\checkmark), \\quad b = \\dfrac{8}{2} = 4.0\\,\\text{m}, \\quad P_{\\min} = 8.0\\,\\text{m}',
        },
      ],
      answerFa: 'ابعاد بهینه برابر $b = 4.0\\,\\text{m}$ و $y = 2.0\\,\\text{m}$ ($b = 2y$) با کمینه محیط خیس‌شده $P_{\\min} = 8.0\\,\\text{m}$ است.',
      answerEn: 'Optimal dimensions: $b = 4.0\\,\\text{m}$, $y = 2.0\\,\\text{m}$ ($b = 2y$), $P_{\\min} = 8.0\\,\\text{m}$.',
    },
    diagramType: 'math_b_extrema_beam',
    diagramCaptionFa:
      'شکل B3: انطباق دقیق محل صفر شدن برش $V(x)=0$ با قله لنگر خمشی $M_{\\max}$ و نمایش نقطه عطف در تیر.',
    diagramCaptionEn:
      'Fig. B3: Exact alignment of zero shear $V(x)=0$ with peak moment $M_{\\max}$ and beam inflection behavior.',
    commonMistakesFa: [
      'متوقف شدن در گام $f\'(c) = 0$ بدون تایید اینکه نقطه بحرانی واقعاً ماکزیمم است یا مینیمم (یا اصلاً اکسترمم نیست!).',
      'فراموش کردن بررسی نقاط مرزی بازه $[a,b]$ در جستجوی اکسترمم مطلق (در تیر طره‌ای، بیشینه لنگر در تکیه‌گاه مرزی $x=0$ رخ می‌دهد نه جایی که $V=0$!).',
      'اعمال قاعده هوپیتال روی کسری که حالت ابهام $0/0$ یا $\\infty/\\infty$ ندارد.',
    ],
    commonMistakesEn: [
      'Stopping at $f\'(c)=0$ without checking whether the point is a max, min, or saddle.',
      'Forgetting boundary endpoints when seeking global extrema (e.g., cantilever max moment occurs at the fixed boundary!).',
      'Applying L’Hôpital’s rule when the limit is not an indeterminate form.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در هیدرولیک کانال باز (`fac08`) برای مقطع هیدرولیکی بهینه، در مهندسی ترافیک (`fac04`) برای حداکثر ظرفیت بزرگراه، در استاتیک و طراحی بتن (`fac01`, `fac05`) برای محل لنگر بیشینه و نقاط قطع میلگرد، و به عنوان پیش‌نیاز مستقیم بهینه‌سازی چندمتغیره (مسیر I).',
    ],
    practicalNotesEn: [
      'Applied in Open-Channel Hydraulics (`fac08`), Traffic Flow Capacity (`fac04`), Beam Design (`fac01`, `fac05`), and as the launchpad for Optimization (Track I).',
    ],
    exercises: [
      {
        id: 'f12_b3_ex1',
        questionFa: 'در یک بزرگراه با سرعت جریان آزاد $u_f = 100\\,\\text{km/h}$ و چگالی تراکم $k_j = 120\\,\\text{veh/km}$ (داده آموزشی فرضی)، با مشتق‌گیری از مدل گرینشیلدز بیشینه دبی ترافیک $q_{\\max}$ را بیابید.',
        questionEn: 'Find maximum traffic flow $q_{\\max}$ for $u_f = 100\\,\\text{km/h}$ and $k_j = 120\\,\\text{veh/km}$ (hypothetical) using Greenshields’ model.',
        solutionFa: '$q(k) = 100k - \\dfrac{100}{120}k^2$. از $dq/dk = 100 - \\dfrac{5}{3}k = 0$ نتیجه می‌شود $k^* = 60\\,\\text{veh/km}$ و $q_{\\max} = 100(60)(0.5) = 3000\\,\\text{veh/h}$.',
        solutionEn: 'Setting $dq/dk = 0$ yields $k^* = 60\\,\\text{veh/km}$ and $q_{\\max} = 3000\\,\\text{veh/h}$.',
        solutionLatex: 'q_{\\max} = \\dfrac{u_f k_j}{4} = \\dfrac{100 \\times 120}{4} = 3000\\,\\text{veh/h}',
      },
      {
        id: 'f12_b3_ex2',
        questionFa: 'تیر ساده‌ای تحت بار مثلثی دارای معادله لنگر $M(x) = 18x - \\dfrac{x^3}{2}$ ($0 \\le x \\le 6\\,\\text{m}$، داده آموزشی فرضی) است. محل و مقدار لنگر خمشی حداکثر را بیابید.',
        questionEn: 'A beam has $M(x) = 18x - x^3/2$ ($0 \\le x \\le 6\\,\\text{m}$, hypothetical). Find the location and value of maximum moment.',
        solutionFa: '$V(x) = M\'(x) = 18 - 1.5 x^2 = 0 \\implies x^2 = 12 \\implies x = \\sqrt{12} \\approx 3.464\\,\\text{m}$. چون $M\'\'(x) = -3x < 0$ ماکزیمم است: $M_{\\max} = 18(3.464) - (3.464)^3/2 \\approx 41.57\\,\\text{kN}\\cdot\\text{m}$.',
        solutionEn: '$M\'(x) = 18 - 1.5x^2 = 0 \\implies x = 2\\sqrt{3} \\approx 3.464\\,\\text{m}$, giving $M_{\\max} \\approx 41.57\\,\\text{kN}\\cdot\\text{m}$.',
        solutionLatex: 'x^* = 2\\sqrt{3} \\approx 3.464\\,\\text{m}, \\quad M_{\\max} = 24\\sqrt{3} \\approx 41.57\\,\\text{kN}\\cdot\\text{m}',
      },
    ],
    summaryFa:
      'با آزمون مشتق اول، آزمون مشتق دوم، بررسی نقاط مرزی و مفهوم نقطه عطف، می‌توانیم دقیقاً قله لنگر خمشی، ظرفیت بیشینه ترافیک و ابعاد هیدرولیکی بهینه سازه‌ها را تعیین کنیم.',
    summaryEn:
      'First/second derivative tests, boundary checks, and inflection points systematically locate peak moments, traffic capacities, and optimal civil cross-sections.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 4 (Applications of Differentiation)',
      'OpenStax Calculus Volume 1 (2016) — Chapter 4 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'deriv_lab',
      physicalInterpretationFa:
        'در یک نمودار فیزیکی، هرگاه نرخ تغییر ($f\'$) از مثبت به منفی عبور کند، حتماً از یک قله عبور کرده‌ایم؛ در تیرها این همان لحظه‌ای است که نیروی برشی از مثبت به منفی می‌رود و لنگر خمشی به سقف خود می‌رسد.',
      physicalInterpretationEn:
        'Whenever a rate of change switches from positive to negative, the cumulative quantity hits a peak—precisely why shear sign reversal marks maximum bending moment.',
      tieredExercises: [
        {
          id: 'te_b3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در یک کانال مستطیلی با مساحت مقطع ثابت، نسبت عرض کف به عمق آب ($b/y$) در حالت هیدرولیکی بهینه چقدر است؟',
          questionEn: 'For a hydraulically optimal rectangular channel of fixed area, what is the $b/y$ ratio?',
          optionsFa: ['$b/y = 0.5$', '$b/y = 1$', '$b/y = 2$', '$b/y = 4$'],
          optionsEn: ['$b/y = 0.5$', '$b/y = 1$', '$b/y = 2$', '$b/y = 4$'],
          correctIndex: 2,
          solutionFa: 'کمینه محیط خیس‌شده $P = A/y + 2y$ در $b = 2y$ رخ می‌دهد؛ یعنی $b/y = 2$.',
          solutionEn: 'Minimizing $P = A/y + 2y$ gives $b = 2y$, so $b/y = 2$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_b3_opt',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: یافتن قله لنگر خمشی تیر',
          titleEn: 'Interactive Walkthrough: Locating Peak Beam Moment',
          contextFa: 'معادله لنگر یک تیر $M(x) = 20x - 2x^2$ ($\\text{kN}\\cdot\\text{m}$) روی دهانه $[0, 10]\\,\\text{m}$ است (داده آموزشی فرضی).',
          contextEn: 'Beam bending moment is $M(x) = 20x - 2x^2$ ($\\text{kN}\\cdot\\text{m}$) on $[0, 10]\\,\\text{m}$.',
          steps: [
            {
              id: 'iw_b3_s1',
              promptFa: 'گام ۱: در چه فاصله‌ای $x^*$ نیروی برشی صفر ($V(x) = M\'(x) = 0$) می‌شود؟ (بر حسب متر)',
              promptEn: 'Step 1: At what $x^*$ does shear vanish ($M\'(x) = 0$)?',
              inputType: 'number',
              unit: 'm',
              expectedNumber: 5,
              tolerance: 0.05,
              hintFa: '$20 - 4x = 0$ را حل کنید.',
              hintEn: 'Solve $20 - 4x = 0$.',
              simplerExampleFa: '$4x = 20 \\implies x = 5\\,\\text{m}$.',
              simplerExampleEn: '$4x = 20 \\implies x = 5\\,\\text{m}$.',
              deeperNoteFa: 'در تیر ساده متقارن با بار یکنواخت، قله لنگر همیشه در وسط دهانه $L/2$ است.',
              deeperNoteEn: 'For symmetric uniform loading, maximum moment always occurs at midspan $L/2$.',
              remedialNoteFa: '$x^* = 20/4 = 5\\,\\text{m}$.',
              remedialNoteEn: '$x^* = 20/4 = 5\\,\\text{m}$.',
              misconceptions: [
                { matchValue: 10, feedbackFa: 'در $x = 10\\,\\text{m}$ لنگر صفر است (انتهای تیر)، نه برش!', feedbackEn: '$x=10\\,\\text{m}$ is the right support where $M=0$, not $V=0$.' },
              ],
              solutionFa: '$V(x) = 20 - 4x = 0 \\implies x^* = 5\\,\\text{m}$.',
              solutionEn: '$V(x) = 20 - 4x = 0 \\implies x^* = 5\\,\\text{m}$.',
              solutionLatex: 'x^* = 5\\,\\text{m}',
            },
            {
              id: 'iw_b3_s2',
              promptFa: 'گام ۲: مقدار لنگر حداکثر $M_{\\max} = M(5)$ چقدر است؟ (بر حسب $\\text{kN}\\cdot\\text{m}$)',
              promptEn: 'Step 2: What is maximum bending moment $M(5)$ in kN·m?',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 50,
              tolerance: 0.2,
              hintFa: '$M(5) = 20(5) - 2(5^2)$.',
              hintEn: 'Compute $M(5) = 20(5) - 2(5^2)$.',
              simplerExampleFa: 'این مقدار دقیقاً برابر فرمول مشهور $wL^2/8 = 4(10^2)/8 = 50$ است!',
              simplerExampleEn: 'Matches the classic $wL^2/8 = 4(10^2)/8 = 50\\,\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'فرمول $wL^2/8$ در حقیقت نتیجه مستقیم همین اکسترمم‌یابی حسابان است.',
              deeperNoteEn: 'The famous $wL^2/8$ formula comes directly from this calculus extremum.',
              remedialNoteFa: '$100 - 50 = 50\\,\\text{kN}\\cdot\\text{m}$.',
              remedialNoteEn: '$100 - 50 = 50\\,\\text{kN}\\cdot\\text{m}$.',
              misconceptions: [
                { matchValue: 100, feedbackFa: 'جمله $-2x^2 = -50$ را فراموش کردید کم کنید.', feedbackEn: 'Remember to subtract $2(5^2) = 50$.' },
              ],
              solutionFa: '$M_{\\max} = 20(5) - 2(25) = 50\\,\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$M_{\\max} = 50\\,\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: 'M_{\\max} = 20(5) - 2(25) = 50\\,\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc1'],
      crossFacultyLinks: [
        {
          facultyId: 'fac04',
          lessonId: 'f4_traffic',
          labelFa: 'ظرفیت بیشینه جریان ترافیک (fac04)',
          labelEn: 'Peak Traffic Flow Capacity (fac04)',
          relationFa: 'استخراج $q_{\\max} = u_f k_j/4$ با اکسترمم‌یابی مشتق اول.',
          relationEn: 'Deriving $q_{\\max} = u_f k_j/4$ via first-derivative optimization.',
          direction: 'application',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_open_channel',
          labelFa: 'مقطع هیدرولیکی بهینه کانال (fac08)',
          labelEn: 'Optimal Open-Channel Section (fac08)',
          relationFa: 'کمینه‌سازی محیط خیس‌شده با قید مساحت ثابت.',
          relationEn: 'Minimizing wetted perimeter for fixed flow area.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_b3_1',
          category: 'conceptual',
          frontFa: 'معنای فیزیکی نقطه عطف منحنی خیز تیر ($v\'\'(x) = 0$) چیست؟',
          frontEn: 'What is the physical meaning of a beam deflection inflection point ($v\'\'(x)=0$)?',
          backFa: 'محل صفر شدن لنگر خمشی ($M = EI v\'\' = 0$) و تغییر علامت خمش بین لنگر مثبت و منفی.',
          backEn: 'Zero bending moment ($M = 0$) where curvature switches sign between sagging and hogging.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-B4: Indefinite Integrals & Systematic Integration Techniques
  // =========================================================================
  f12_b4: {
    subtopicId: 'f12_b4',
    facultyId: 'fac12',
    code: 'MATH-B4',
    titleFa: 'انتگرال نامعین و روش‌های سیستماتیک انتگرال‌گیری',
    titleEn: 'Indefinite Integrals & Systematic Integration Techniques',
    prerequisitesFa: ['قواعد مشتق‌گیری و قاعده زنجیره‌ای (درس MATH-B2)'],
    prerequisitesEn: ['Differentiation Rules & Chain Rule (MATH-B2)'],
    learningObjectivesFa: [
      'درک انتگرال نامعین به عنوان پادمشتق و نقش حیاتی ثابت انتگرال‌گیری $C$ (تعیین‌شده توسط شرایط مرزی تکیه‌گاه در تیرها).',
      'تسلط بر چهار روش اصلی انتگرال‌گیری: تغییر متغیر ($u$-substitution)، جزبه‌جز (Integration by Parts)، تفکیک کسرهای جزئی و جایگذاری مثلثاتی.',
      'اجرای کامل روش انتگرال‌گیری دوگانه روی معادله تیر $EI v\'\'(x) = M(x)$ برای یافتن معادله شیب و خیز.',
    ],
    learningObjectivesEn: [
      'Understand indefinite integrals as antiderivatives and the physical role of integration constants $C$ set by structural boundary conditions.',
      'Master substitution ($u$-sub), integration by parts, partial fractions, and trigonometric substitution.',
      'Execute double integration of $EI v\'\'(x) = M(x)$ to derive closed-form beam slope and deflection equations.',
    ],
    introductionFa:
      'اگر مشتق مسیر رفتن از خیز به لنگر و برش است، انتگرال مسیر برگشت از بار و لنگر به شیب و خیز تیر است! در تحلیل سازه‌ها، وقتی معادله لنگر $M(x)$ را داریم و می‌خواهیم معادله خیز $v(x)$ را پیدا کنیم، باید دو بار از $M(x)/EI$ انتگرال بگیریم؛ هر بار یک «ثابت انتگرال‌گیری» ($C_1, C_2$) ظاهر می‌شود که دقیقاً از روی نوع تکیه‌گاه (مفصل، غلتک یا گیردار) تعیین می‌گردد. در کنار آن، روش‌های تغییر متغیر، جزبه‌جز و تفکیک کسرها ابزار ضروری حل انتگرال‌های انرژی کرنشی، تبدیل فوریه و معادلات دیفرانسیل هستند.',
    introductionEn:
      'While differentiation moves from beam deflection to shear and load, integration reverses the journey—recovering slope and deflection from bending moment. Each integration introduces a constant ($C_1, C_2$) fixed by support boundary conditions, while substitution, integration by parts, and partial fractions unlock strain energy integrals and differential equations.',
    conceptualExplanationFa: [
      '۱. ثابت انتگرال‌گیری $+C$ یک تشریفات نیست، شرط مرزی سازه است! اگر $v\'(x) = \\int (M/EI)\\,dx + C_1$ بنویسید و $C_1$ را جا بیندازید، عملاً فرض کرده‌اید شیب تیر در $x=0$ صفر است (یعنی تکیه‌گاه را بی‌اجازه گیردار کرده‌اید!).',
      '۲. روش تغییر متغیر ($u$-substitution) معکوس قاعده زنجیره‌ای است: هرگاه درون انتگرال عبارتی $g(x)$ همراه با مشتقش $g\'(x)dx$ دیده شود، قرار دهید $u = g(x)$ تا انتگرال فوراً ساده شود.',
      '۳. انتگرال‌گیری جزبه‌جز ($\\int u\\,dv = uv - \\int v\\,du$) معکوس قاعده ضرب است: در مهندسی برای انتگرال‌هایی مثل $\\int x\\sin(\\omega x)\\,dx$ (تبدیل فوریه) و $\\int t e^{-at}\\,dt$ (تبدیل لاپلاس و تحلیل پاسخ دینامیکی) بی‌بدیل است. اولویت انتخاب $u$ معمولاً LIATE است (لگاریتمی، معکوس مثلثاتی، جبری، مثلثاتی، نمایی).',
      '۴. تفکیک کسرهای جزئی: کسرهای گویا با مخرج تجزیه‌پذیر را به جمع کسرهای ساده درجه اول تبدیل می‌کند تا به راحتی به توابع $\\ln$ و $\\arctan$ انتگرال‌گیری شوند (کاربرد مستقیم در معکوس تبدیل لاپلاس و سینتیک مهندسی محیط زیست).',
    ],
    conceptualExplanationEn: [
      '1. The constant $+C$ represents physical boundary/initial conditions—dropping $C_1$ during beam double integration silently imposes a zero-slope fixed support.',
      '2. $u$-substitution reverses the chain rule whenever an inner expression $g(x)$ appears alongside $g\'(x)\\,dx$.',
      '3. Integration by parts reverses the product rule and powers Fourier/Laplace integrals like $\\int t e^{-at}\\,dt$.',
      '4. Partial fraction decomposition splits rational integrands into simple logarithmic/arctangent terms—essential for inverse Laplace transforms.',
    ],
    definitions: [
      {
        termFa: 'پادمشتق (Antiderivative)',
        termEn: 'Antiderivative',
        defFa: 'تابع $F(x)$ که مشتق آن برابر $f(x)$ باشد ($F\'(x) = f(x)$). خانواده کل پادمشتق‌ها $F(x) + C$ نام دارد.',
        defEn: 'A function $F(x)$ satisfying $F\'(x)=f(x)$; the general indefinite integral is $F(x)+C$.',
      },
      {
        termFa: 'انتگرال‌گیری جزبه‌جز (Integration by Parts)',
        termEn: 'Integration by Parts',
        defFa: 'تبدیل انتگرال حاصل‌ضرب دو تابع به یک عبارت مرزی و انتگرالی ساده‌تر: $\\int u\\,dv = uv - \\int v\\,du$.',
        defEn: 'Product-rule inversion identity $\\int u\\,dv = uv - \\int v\\,du$.',
      },
    ],
    formulas: [
      {
        nameFa: 'انتگرال‌های پایه پرکاربرد',
        nameEn: 'Core Antiderivative Table',
        latex: '\\int x^n\\,dx = \\dfrac{x^{n+1}}{n+1}+C\\;(n\\ne -1), \\quad \\int \\dfrac{dx}{x} = \\ln|x|+C, \\quad \\int e^{ax}\\,dx = \\dfrac{1}{a}e^{ax}+C',
        symbolsFa: '$C$ ثابت انتگرال‌گیری، $a \\ne 0$ ثابت حقیقی.',
        symbolsEn: '$C$ integration constant, $a \\ne 0$.',
      },
      {
        nameFa: 'روش تغییر متغیر و جزبه‌جز',
        nameEn: 'Substitution & Integration by Parts',
        latex: '\\int f(g(x))g\'(x)\\,dx = \\int f(u)\\,du, \\qquad \\int u\\,dv = u v - \\int v\\,du',
        symbolsFa: '$u = g(x)$ و $du = g\'(x)\\,dx$.',
        symbolsEn: '$u = g(x)$ and $du = g\'(x)\\,dx$.',
      },
      {
        nameFa: 'انتگرال‌گیری دوگانه تیر اویلر-برنولی',
        nameEn: 'Euler-Bernoulli Beam Double Integration',
        latex: 'EI\\,v\'(x) = \\int M(x)\\,dx + C_1, \\qquad EI\\,v(x) = \\iint M(x)\\,dx\\,dx + C_1 x + C_2',
        symbolsFa: '$EI$ سختی خمشی تیر ($\\text{N}\\cdot\\text{m}^2$)، $C_1, C_2$ ثابت‌های تعیین‌شده با شرایط مرزی تکیه‌گاه‌ها.',
        symbolsEn: '$EI$ flexural rigidity, $C_1, C_2$ boundary-condition constants.',
      },
    ],
    units: [
      {
        quantityFa: 'انتگرال یک کمیت ($\\int y\\,dx$)',
        quantityEn: 'Integral ($\\int y\\,dx$)',
        siUnit: '[واحد y] × [واحد x]',
        noteFa: 'مثلاً $\\int (M/EI)\\,dx$ دارای واحد $(\\text{N}\\cdot\\text{m} / (\\text{N}\\cdot\\text{m}^2))\\cdot\\text{m} = 1$ (رادیان = واحد شیب تیر!).',
        noteEn: '$\\int (M/EI)\\,dx$ carries dimensionless radian units (beam slope).',
      },
    ],
    workedExample: {
      titleFa: 'انتگرال‌گیری دوگانه برای یافتن معادله خیز تیر طره‌ای تحت بار متمرکز (داده آموزشی فرضی)',
      titleEn: 'Double Integration of a Cantilever Beam under Tip Load (Hypothetical Data)',
      givenFa:
        'تیر طره‌ای به طول $L$ در $x = 0$ گیردار ($v(0)=0, v\'(0)=0$) و در سر آزاد $x=L$ تحت بار متمرکز رو به پایین $P$ است؛ بنابراین $M(x) = -P(L - x)$. معادله خیز $v(x)$ و خیز انتهای آزاد را بیابید.',
      givenEn:
        'A cantilever beam fixed at $x=0$ ($v(0)=v\'(0)=0$) carries tip load $P$ at $x=L$, giving $M(x) = -P(L-x)$. Derive $v(x)$ and tip deflection.',
      steps: [
        {
          fa: 'گام ۱ — انتگرال اول برای شیب تیر:',
          en: 'Step 1 — First integration for slope:',
          latex: 'EI\\,v\'(x) = \\int (-PL + Px)\\,dx = -PLx + \\dfrac{Px^2}{2} + C_1',
        },
        {
          fa: 'گام ۲ — اعمال شرط مرزی گیردار $v\'(0) = 0 \\implies C_1 = 0$ و انتگرال دوم برای خیز:',
          en: 'Step 2 — Apply $v\'(0) = 0 \\implies C_1 = 0$ and integrate again:',
          latex: 'EI\\,v(x) = -\\dfrac{PLx^2}{2} + \\dfrac{Px^3}{6} + C_2',
        },
        {
          fa: 'گام ۳ — اعمال شرط $v(0) = 0 \\implies C_2 = 0$ و ارزیابی در سر آزاد $x = L$:',
          en: 'Step 3 — Apply $v(0)=0 \\implies C_2=0$ and evaluate at $x=L$:',
          latex: 'v(L) = \\dfrac{1}{EI}\\left(-\\dfrac{PL^3}{2} + \\dfrac{PL^3}{6}\\right) = -\\dfrac{PL^3}{3EI}',
        },
      ],
      answerFa: 'معادله خیز $v(x) = -\\dfrac{Px^2}{6EI}(3L - x)$ و خیز سر آزاد برابر $\\delta = \\dfrac{PL^3}{3EI}$ رو به پایین است.',
      answerEn: '$v(x) = -\\dfrac{Px^2}{6EI}(3L-x)$ and downward tip deflection $\\delta = \\dfrac{PL^3}{3EI}$.',
    },
    diagramType: 'math_b_integral_dam',
    diagramCaptionFa:
      'شکل B4: انتگرال‌گیری به عنوان فرآیند انباشت پیوسته و بازسازی منحنی خیز از لنگر خمشی.',
    diagramCaptionEn:
      'Fig. B4: Integration as continuous accumulation and recovery of deflection from moment.',
    commonMistakesFa: [
      'فراموش کردن ثابت $+C$ در انتگرال‌های نامعین و معادلات تیر.',
      'نوشتن $\\int (u\\cdot v)\\,dx = (\\int u\\,dx)(\\int v\\,dx)$ (انتگرال حاصل‌ضرب برابر حاصل‌ضرب انتگرال‌ها نیست!).',
      'فراموش کردن تبدیل دیفرانسیل $dx$ به $du/g\'(x)$ هنگام تغییر متغیر.',
    ],
    commonMistakesEn: [
      'Omitting $+C$ in antiderivatives and beam boundary-value integrations.',
      'Splitting products across an integral sign as if $\\int uv = (\\int u)(\\int v)$.',
      'Forgetting the Jacobian factor $dx = du/g\'(x)$ during $u$-substitution.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در تحلیل سازه (`fac02`) برای روش انتگرال‌گیری دوگانه و انرژی کرنشی/کار مجازی، در ریاضیات مهندسی (مسیر F) برای انتگرال‌های فوریه و لاپلاس، و در مکانیک جامدات برای تغییرطول اعضای مخروطی.',
      'راستی‌آزمایی تضمینی: همیشه از پاسخ انتگرال نامعین خود مشتق بگیرید؛ اگر به تابع زیر انتگرال نرسیدید، خطایی در محاسبه وجود دارد.',
    ],
    practicalNotesEn: [
      'Direct backbone of Structural Analysis (`fac02`) double-integration and virtual work, plus Fourier/Laplace transforms.',
      'Always differentiate your antiderivative to verify it recovers the integrand.',
    ],
    exercises: [
      {
        id: 'f12_b4_ex1',
        questionFa: 'انتگرال $\\int t\\,e^{-2t}\\,dt$ را با روش انتگرال‌گیری جزبه‌جز محاسبه کنید.',
        questionEn: 'Compute $\\int t\\,e^{-2t}\\,dt$ using integration by parts.',
        solutionFa: 'قرار می‌دهیم $u = t \\Rightarrow du = dt$ و $dv = e^{-2t}dt \\Rightarrow v = -\\tfrac{1}{2}e^{-2t}$. پس حاصل برابر $-\\tfrac{1}{2}te^{-2t} + \\tfrac{1}{2}\\int e^{-2t}dt = -\\tfrac{1}{4}e^{-2t}(2t + 1) + C$.',
        solutionEn: 'With $u=t, dv=e^{-2t}dt$, we obtain $-\\tfrac{1}{4}e^{-2t}(2t+1) + C$.',
        solutionLatex: '\\int t e^{-2t}\\,dt = -\\dfrac{e^{-2t}}{4}(2t + 1) + C',
      },
      {
        id: 'f12_b4_ex2',
        questionFa: 'انتگرال $\\int \\dfrac{dx}{x^2 - 4}$ را با تفکیک کسرهای جزئی بیابید.',
        questionEn: 'Evaluate $\\int \\dfrac{dx}{x^2 - 4}$ via partial fractions.',
        solutionFa: '$\\dfrac{1}{(x-2)(x+2)} = \\dfrac{1/4}{x-2} - \\dfrac{1/4}{x+2}$. بنابراین انتگرال برابر $\\dfrac{1}{4}\\ln\\left|\\dfrac{x-2}{x+2}\\right| + C$ است.',
        solutionEn: 'Splitting gives $\\tfrac{1}{4}\\ln\\left|\\dfrac{x-2}{x+2}\\right| + C$.',
        solutionLatex: '\\dfrac{1}{4}\\ln\\left|\\dfrac{x-2}{x+2}\\right| + C',
      },
    ],
    summaryFa:
      'انتگرال نامعین ابزار بازگشت از نرخ تغییر به کمیت اصلی است. با چهار تکنیک تغییر متغیر، جزبه‌جز، تفکیک کسرهای جزئی و کنترل دقیق ثابت‌های $C_1, C_2$ توسط شرایط مرزی، آماده محاسبه انتگرال‌های معین و کاربردهای تجمعی عمران هستیم.',
    summaryEn:
      'Mastering substitution, integration by parts, partial fractions, and boundary-condition constants $C_1, C_2$ prepares you for definite integrals and structural energy methods.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 7 (Techniques of Integration)',
      'OpenStax Calculus Volume 2 (2016) — Chapter 3 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'integral_lab',
      physicalInterpretationFa:
        'پادمشتق همان بازسازی مسیر تاریخچه یک سیستم است و ثابت $+C$ نقطه شروع یا وضعیت تکیه‌گاه آن سیستم را قفل می‌کند.',
      physicalInterpretationEn:
        'An antiderivative reconstructs system state history while $+C$ locks the initial or boundary support state.',
      tieredExercises: [
        {
          id: 'te_b4_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'برای محاسبه انتگرال $\\int x\\cos(3x)\\,dx$ مناسب‌ترین انتخاب در روش جزبه‌جز چیست؟',
          questionEn: 'For $\\int x\\cos(3x)\\,dx$, what is the best integration-by-parts choice?',
          optionsFa: [
            '$u = x,\\; dv = \\cos(3x)\\,dx$',
            '$u = \\cos(3x),\\; dv = x\\,dx$',
            '$u = 3x,\\; dv = \\cos(x)\\,dx$',
            'نیازی به جزبه‌جز نیست',
          ],
          optionsEn: [
            '$u = x,\\; dv = \\cos(3x)\\,dx$',
            '$u = \\cos(3x),\\; dv = x\\,dx$',
            '$u = 3x,\\; dv = \\cos(x)\\,dx$',
            'No parts needed',
          ],
          correctIndex: 0,
          solutionFa: 'با انتخاب $u = x$، مشتق آن $du = dx$ ساده می‌شود و انتگرال باقی‌مانده صرفاً $\\int \\sin(3x)\\,dx$ خواهد بود.',
          solutionEn: 'Choosing $u = x$ reduces the polynomial degree to $du = dx$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_b4_sub',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تغییر متغیر و بررسی ثابت',
          titleEn: 'Interactive Walkthrough: Substitution Factor',
          contextFa: 'انتگرال $\\int_0^1 e^{2x}\\,dx$ را به کمک پادمشتق آن ارزیابی می‌کنیم.',
          contextEn: 'Evaluate $\\int_0^1 e^{2x}\\,dx$ using its antiderivative.',
          steps: [
            {
              id: 'iw_b4_s1',
              promptFa: 'در پادمشتق $\\int e^{2x}\\,dx = k\\,e^{2x} + C$، مقدار ضریب $k$ چقدر است؟',
              promptEn: 'In $\\int e^{2x}\\,dx = k\\,e^{2x} + C$, what is the coefficient $k$?',
              inputType: 'number',
              unit: '',
              expectedNumber: 0.5,
              tolerance: 0.01,
              hintFa: 'از $k\\,e^{2x}$ مشتق بگیرید: باید برابر $e^{2x}$ شود ($2k = 1$).',
              hintEn: 'Differentiating $k e^{2x}$ yields $2k e^{2x}$; set $2k = 1$.',
              simplerExampleFa: 'مشتق $\\frac{1}{2}e^{2x}$ برابر $\\frac{1}{2}(2e^{2x}) = e^{2x}$ است.',
              simplerExampleEn: 'The derivative of $0.5 e^{2x}$ is $e^{2x}$.',
              deeperNoteFa: 'در انتگرال‌گیری، ضریب درونی $a$ به مخرج می‌رود ($1/a$)، برعکس مشتق‌گیری که ضرب می‌شد.',
              deeperNoteEn: 'Integration divides by the inner linear coefficient $a$, opposite to differentiation.',
              remedialNoteFa: '$k = 1/2 = 0.5$.',
              remedialNoteEn: '$k = 1/2 = 0.5$.',
              misconceptions: [
                { matchValue: 2, feedbackFa: 'ضریب $2$ مربوط به مشتق $e^{2x}$ است؛ در انتگرال باید بر $2$ تقسیم کنید ($0.5$).', feedbackEn: 'Multiplying by $2$ is differentiation; integration divides by $2$ ($0.5$).' },
              ],
              solutionFa: '$\\int e^{2x}\\,dx = 0.5\\,e^{2x} + C$.',
              solutionEn: '$\\int e^{2x}\\,dx = 0.5\\,e^{2x} + C$.',
              solutionLatex: '\\int e^{2x}\\,dx = \\dfrac{1}{2}e^{2x} + C',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_openstax_calc2', 'bib_mit_1801sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_energy_methods',
          labelFa: 'انتگرال‌های کار مجازی و انرژی کرنشی (fac02)',
          labelEn: 'Virtual Work & Strain Energy Integrals (fac02)',
          relationFa: 'محاسبه تغییرمکان سازه‌ها با انتگرال $\\int \\dfrac{M m}{EI}\\,dx$.',
          relationEn: 'Structural deflections via $\\int (Mm/EI)\\,dx$.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_b4_1',
          category: 'formula',
          frontFa: 'فرمول انتگرال‌گیری جزبه‌جز چیست؟',
          frontEn: 'What is the integration by parts formula?',
          backFa: '$\\int u\\,dv = u v - \\int v\\,du$.',
          backEn: '$\\int u\\,dv = uv - \\int v\\,du$.',
          latex: '\\int u\\,dv = uv - \\int v\\,du',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-B5: Definite Integrals, FTC & Civil Engineering Applications
  // =========================================================================
  f12_b5: {
    subtopicId: 'f12_b5',
    facultyId: 'fac12',
    code: 'MATH-B5',
    titleFa: 'انتگرال معین، قضیه بنیادی حسابان و کاربردهای تجمعی در عمران',
    titleEn: 'Definite Integrals, Fundamental Theorem & Civil Engineering Applications',
    prerequisitesFa: ['انتگرال نامعین و روش‌های انتگرال‌گیری (درس MATH-B4)'],
    prerequisitesEn: ['Indefinite Integrals & Integration Techniques (MATH-B4)'],
    learningObjectivesFa: [
      'درک شهودی انتگرال معین به عنوان حد مجموع ریمان (تجمع مقادیر بی‌نهایت نوار باریک) و پیوند آن با قضیه بنیادی حسابان (FTC).',
      'محاسبه نیروی هیدرواستاتیک روی بدنه سد، مرکز سطح ($\\bar{y}$)، ممان اینرسی ($I_x$)، کار متغیر ($\\int F\\,dx$) و حجم سیلاب زیر هیدروگراف ($\\int Q\\,dt$).',
      'درک مقدماتی تقریب عددی انتگرال (مستطیلی، ذوزنقه‌ای و سیمپسون ۱/۳) در آزمایشگاه تعاملی و کاربرد آن در محاسبه احجام عملیات خاکی.',
    ],
    learningObjectivesEn: [
      'Interpret definite integrals as limits of Riemann sums and evaluate them via the Fundamental Theorem of Calculus (FTC).',
      'Compute hydrostatic dam thrust, section centroids, moments of inertia, variable work, and flood hydrograph runoff volumes.',
      'Compare Riemann, Trapezoidal, and Simpson 1/3 numerical integration inside the interactive Integral Lab.',
    ],
    introductionFa:
      'تقریباً هر کمیت «کلی یا تجمعی» در مهندسی عمران، یک انتگرال معین است: وقتی فشار آب پشت سد با عمق خطی زیاد می‌شود ($p = \\gamma y$)، نیروی کل روی بدنه سد جمع نیروهای بی‌نهایت نوار افقی نازک است ($F = \\int_0^H \\gamma y b\\,dy$). حجم کل آب سیلاب که از یک رودخانه می‌گذرد مساحت زیر هیدروگراف دبی-زمان است ($V = \\int Q(t)\\,dt$). حجم خاک‌برداری راه، مرکز سطح مقاطع، ممان اینرسی $I = \\int y^2\\,dA$ و انرژی کرنشی تیر همگی جلوه‌های مهندسی همین درس هستند.',
    introductionEn:
      'Nearly every cumulative quantity in civil engineering is a definite integral: hydrostatic dam thrust sums horizontal pressure strips ($\\int_0^H \\gamma y b\\,dy$), flood runoff sums discharge over time ($\\int Q(t)\\,dt$), and section inertia sums $y^2\\,dA$. Explore exact vs. numerical sums directly in the Integral Lab below.',
    conceptualExplanationFa: [
      '۱. مجموع ریمان و تولد انتگرال معین: بازه $[a,b]$ را به $n$ زیربازه با عرض $\\Delta x = (b-a)/n$ تقسیم می‌کنیم، مساحت هر نوار را $f(x_i^*)\\Delta x$ می‌گیریم و جمع می‌زنیم. با میل دادن $n \\to \\infty$، مجموع ریمان به انتگرال معین $\\int_a^b f(x)\\,dx$ همگرا می‌شود.',
      '۲. قضیه بنیادی حسابان (FTC) — بزرگ‌ترین پل ریاضیات: به‌جای جمع زدن بی‌نهایت مستطیل، کافی است یک پادمشتق $F(x)$ بیابید و تفاضل دو سر بازه را حساب کنید: $\\int_a^b f(x)\\,dx = F(b) - F(a)$. در تیرها، این یعنی تغییر لنگر بین دو نقطه دقیقاً مساحت زیر نمودار برش بین آن دو نقطه است: $M(b) - M(a) = \\int_a^b V(x)\\,dx$.',
      '۳. استراتژی «نوار دیفرانسیلی» ($dA, dF, dV$) در عمران: برای یافتن نیروی آب روی سد، مرکز سطح یا ممان اینرسی، یک نوار نازک در فاصله $y$ با ضخامت $dy$ رسم کنید، مقدار جزئی آن را بنویسید ($dF = p(y)\\,b(y)\\,dy$) و روی کل ارتفاع انتگرال بگیرید.',
      '۴. چه زمانی از تقریب ذوزنقه‌ای و سیمپسون استفاده می‌کنیم؟ در داده‌های واقعی میدانی (مانند هیدروگراف ثبت‌شده هر ۱ ساعت یا سطح مقطع‌های جاده هر ۲۰ متر)، فرمول تحلیلی نداریم؛ بنابراین قاعده ذوزنقه‌ای و قاعده سیمپسون ۱/۳ (که در آزمایشگاه زیر تعاملی کار می‌کند) دقیقاً همان ابزاری است که در نقشه‌برداری (`fac09`) و هیدرولوژی (`fac08`) به کار می‌رود.',
    ],
    conceptualExplanationEn: [
      '1. Riemann Sums: slicing $[a,b]$ into $n$ strips of width $\\Delta x$ and letting $n \\to \\infty$ defines the definite integral.',
      '2. Fundamental Theorem of Calculus: $\\int_a^b f(x)\\,dx = F(b) - F(a)$ explains why $\\Delta M$ equals the area under the shear diagram.',
      '3. Differential Element Strategy: write $dF$, $dA$, or $dV$ for a thin slice and integrate across the domain.',
      '4. When field data are discrete (hourly hydrographs or 20 m road cross-sections), Trapezoidal and Simpson 1/3 rules directly compute volumes.',
    ],
    definitions: [
      {
        termFa: 'قضیه بنیادی حسابان (FTC)',
        termEn: 'Fundamental Theorem of Calculus',
        defFa: 'اگر $f$ روی $[a,b]$ پیوسته و $F\'=f$ باشد، آنگاه $\\int_a^b f(x)\\,dx = F(b) - F(a)$ و $\\dfrac{d}{dx}\\int_a^x f(t)\\,dt = f(x)$.',
        defEn: 'Links integration and differentiation: $\\int_a^b f(x)\\,dx = F(b)-F(a)$ when $F\'=f$.',
      },
      {
        termFa: 'مرکز سطح و ممان اینرسی (Centroid & Second Moment)',
        termEn: 'Centroid & Moment of Inertia',
        defFa: 'مختصات مرکز سطح $\\bar{y} = \\dfrac{1}{A}\\int y\\,dA$ و ممان اینرسی حول محور $x$ برابر $I_x = \\int y^2\\,dA$.',
        defEn: 'First moment centroid $\\bar{y} = (1/A)\\int y\\,dA$ and second moment $I_x = \\int y^2\\,dA$.',
      },
    ],
    formulas: [
      {
        nameFa: 'قضیه بنیادی حسابان و رابطه مساحت نمودار برش',
        nameEn: 'FTC & Beam Moment-Shear Area Law',
        latex: '\\int_a^b f(x)\\,dx = F(b) - F(a), \\qquad M(b) - M(a) = \\int_a^b V(x)\\,dx',
        symbolsFa: '$F\'(x) = f(x)$، $V(x)$ نیروی برشی، $M(x)$ لنگر خمشی.',
        symbolsEn: '$F\'(x)=f(x)$, $V(x)$ shear, $M(x)$ bending moment.',
      },
      {
        nameFa: 'نیروی هیدرواستاتیک روی دیوار قائم سد (در واحد عرض)',
        nameEn: 'Hydrostatic Force on a Vertical Dam Wall (per unit width)',
        latex: 'F = \\int_0^H \\gamma\\,y\\,dy = \\dfrac{1}{2}\\,\\gamma\\,H^2, \\qquad y_p = \\dfrac{\\int_0^H y\\,dF}{F} = \\dfrac{2}{3}H',
        symbolsFa: '$\\gamma = 9.81\\,\\text{kN/m}^3$ وزن مخصوص آب، $H$ عمق آب ($\\text{m}$)، $y_p$ عمق مرکز فشار از سطح آب.',
        symbolsEn: '$\\gamma = 9.81\\,\\text{kN/m}^3$ water unit weight, $H$ water depth, $y_p$ center of pressure.',
      },
      {
        nameFa: 'انتگرال مرکز سطح، ممان اینرسی و کار متغیر',
        nameEn: 'Centroid, Inertia & Variable Work Integrals',
        latex: '\\bar{y} = \\dfrac{\\int y\\,dA}{\\int dA}, \\quad I_x = \\int y^2\\,dA, \\quad W = \\int_{x_1}^{x_2} F(x)\\,dx',
        symbolsFa: '$dA$ المان سطح، $F(x)$ نیروی متغیر با جابه‌جایی.',
        symbolsEn: '$dA$ differential area, $F(x)$ position-dependent force.',
      },
    ],
    units: [
      {
        quantityFa: 'نیروی هیدرواستاتیک در واحد عرض ($F$)',
        quantityEn: 'Hydrostatic thrust per unit width',
        siUnit: 'kN/m',
        noteFa: 'حاصل $(\\text{kN/m}^3) \\times \\text{m}^2 = \\text{kN/m}$؛ برای نیروی کل سد در عرض $B$ ضرب می‌شود.',
        noteEn: '$(\\text{kN/m}^3)(\\text{m}^2) = \\text{kN/m}$; multiply by dam width $B$ for total kN.',
      },
      {
        quantityFa: 'حجم سیلاب ($\\int Q(t)\\,dt$)',
        quantityEn: 'Flood runoff volume',
        siUnit: 'm³',
        noteFa: 'اگر $Q$ بر حسب $\\text{m}^3/\\text{s}$ و $t$ بر حسب ساعت باشد، حتماً در $3600\\,\\text{s/h}$ ضرب کنید!',
        noteEn: 'If $Q$ is in $\\text{m}^3/\\text{s}$ and $t$ in hours, multiply by $3600\\,\\text{s/h}$.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه نیروی هیدرواستاتیک و مرکز فشار روی دیواره سد قائم (داده آموزشی فرضی)',
      titleEn: 'Hydrostatic Thrust & Center of Pressure on a Vertical Dam Wall (Hypothetical Data)',
      givenFa:
        'عمق آب پشت یک دیواره قائم سد $H = 6\\,\\text{m}$ و وزن مخصوص آب $\\gamma = 9.81\\,\\text{kN/m}^3$ است (داده آموزشی فرضی). نیروی کل در واحد عرض $F$ و عمق مرکز فشار $y_p$ را از انتگرال‌گیری مستقیم بیابید.',
      givenEn:
        'Water depth behind a vertical dam is $H = 6\\,\\text{m}$ with $\\gamma = 9.81\\,\\text{kN/m}^3$ (hypothetical). Integrate directly to find thrust per meter $F$ and center of pressure $y_p$.',
      steps: [
        {
          fa: 'گام ۱ — تعریف نوار افقی در عمق $y$ با ضخامت $dy$: $dF = \\gamma y\\,dy$:',
          en: 'Step 1 — Differential force on horizontal strip $dy$: $dF = \\gamma y\\,dy$:',
          latex: 'F = \\int_0^6 9.81\\,y\\,dy = 9.81\\left[\\dfrac{y^2}{2}\\right]_0^6 = 9.81 \\times 18 = 176.58\\,\\text{kN/m}',
        },
        {
          fa: 'گام ۲ — محاسبه لنگر نیروی هیدرواستاتیک حول سطح آب ($y=0$):',
          en: 'Step 2 — Integrate pressure moment about water surface ($y=0$):',
          latex: 'M_0 = \\int_0^6 y\\,dF = \\int_0^6 9.81\\,y^2\\,dy = 9.81\\left[\\dfrac{y^3}{3}\\right]_0^6 = 9.81 \\times 72 = 706.32\\,\\text{kN}\\cdot\\text{m/m}',
        },
        {
          fa: 'گام ۳ — تعیین عمق اثر نیروی برآیند (مرکز فشار):',
          en: 'Step 3 — Locate center of pressure:',
          latex: 'y_p = \\dfrac{M_0}{F} = \\dfrac{706.32}{176.58} = 4.00\\,\\text{m} = \\dfrac{2}{3}H',
        },
      ],
      answerFa: 'نیروی کل در واحد عرض $F = 176.58\\,\\text{kN/m}$ است که در عمق $y_p = 4.00\\,\\text{m}$ از سطح آب (یعنی $2.00\\,\\text{m}$ بالاتر از کف سد) وارد می‌شود.',
      answerEn: 'Thrust per unit width $F = 176.58\\,\\text{kN/m}$ acting at $y_p = 4.00\\,\\text{m}$ below water surface.',
    },
    diagramType: 'math_b_integral_dam',
    diagramCaptionFa:
      'شکل B5: تجزیه منشور فشار هیدرواستاتیک به نوارهای دیفرانسیلی $dF = \\gamma y\\,dy$ و تطابق آن با مساحت زیر منحنی.',
    diagramCaptionEn:
      'Fig. B5: Hydrostatic pressure prism sliced into differential strips $dF = \\gamma y\\,dy$.',
    commonMistakesFa: [
      'فراموش کردن تبدیل ساعت به ثانیه هنگام انتگرال‌گیری از هیدروگراف دبی ($\\text{m}^3/\\text{s}$ روی محور ساعت).',
      'اشتباه گرفتن «مساحت کل هندسی» ($\\int |f(x)|\\,dx$) با «انتگرال علامت‌دار» ($\\int f(x)\\,dx$) زمانی که تابع محور افقی را قطع می‌کند.',
      'اعمال قاعده سیمپسون ۱/۳ با تعداد زیربازه‌های فرد (سیمپسون ۱/۳ نیازمند $n$ زوج است).',
    ],
    commonMistakesEn: [
      'Forgetting the $3600\\,\\text{s/h}$ factor when integrating $\\text{m}^3/\\text{s}$ hydrographs over hours.',
      'Confusing signed net integral $\\int f\\,dx$ with total geometric area $\\int |f|\\,dx$.',
      'Using Simpson 1/3 rule with an odd number of subintervals $n$.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در مکانیک سیالات و هیدرولوژی (`fac08`) برای نیروی سد و حجم سیلاب، در نقشه‌برداری (`fac09`) برای احجام عملیات خاکی (روش میانگین مقاطع و منشوری سیمپسون)، در استاتیک و مقاومت مصالح (`fac01`, `fac02`) برای مرکز سطح، ممان اینرسی و کار مجازی.',
    ],
    practicalNotesEn: [
      'Directly underpins Fluid Mechanics & Hydrology (`fac08`), Surveying earthwork volumes (`fac09`), and Statics/Mechanics section properties (`fac01`, `fac02`).',
    ],
    exercises: [
      {
        id: 'f12_b5_ex1',
        questionFa: 'ممان اینرسی یک مقطع مستطیلی به عرض $b$ و ارتفاع $h$ حول محور مرکزی افقی ($-h/2 \\le y \\le h/2$) را با انتگرال‌گیری مستقیم $I_x = \\int y^2\\,b\\,dy$ اثبات کنید.',
        questionEn: 'Derive $I_x = bh^3/12$ for a rectangle by directly integrating $I_x = \\int_{-h/2}^{h/2} y^2 b\\,dy$.',
        solutionFa: '$I_x = b\\left[\\dfrac{y^3}{3}\\right]_{-h/2}^{h/2} = \\dfrac{b}{3}\\left(\\dfrac{h^3}{8} - \\left(-\\dfrac{h^3}{8}\\right)\\right) = \\dfrac{bh^3}{12}$.',
        solutionEn: 'Evaluating $b[y^3/3]_{-h/2}^{h/2}$ yields $bh^3/12$.',
        solutionLatex: 'I_x = \\int_{-h/2}^{h/2} b y^2\\,dy = \\dfrac{b h^3}{12}',
      },
      {
        id: 'f12_b5_ex2',
        questionFa: 'پروفیل دبی یک سیلاب آموزشی فرضی روی بازه $0 \\le t \\le 4\\,\\text{h}$ برابر $Q(t) = 12t - 3t^2$ ($\\text{m}^3/\\text{s}$) است. حجم کل رواناب سیلاب را بر حسب $\\text{m}^3$ حساب کنید.',
        questionEn: 'For hypothetical flood hydrograph $Q(t) = 12t - 3t^2$ ($\\text{m}^3/\\text{s}$, $0 \\le t \\le 4\\,\\text{h}$), find total runoff volume in $\\text{m}^3$.',
        solutionFa: 'ابتدا انتگرال روی ساعت: $\\int_0^4 (12t - 3t^2)\\,dt = [6t^2 - t^3]_0^4 = 96 - 64 = 32\\,(\\text{m}^3/\\text{s})\\cdot\\text{h}$. با ضرب در $3600\\,\\text{s/h}$: $V = 32 \\times 3600 = 115{,}200\\,\\text{m}^3$.',
        solutionEn: 'Integrating gives $32\\,(\\text{m}^3/\\text{s})\\cdot\\text{h} \\times 3600 = 115{,}200\\,\\text{m}^3$.',
        solutionLatex: 'V = 3600 \\int_0^4 (12t - 3t^2)\\,dt = 3600(32) = 115{,}200\\,\\text{m}^3',
      },
    ],
    summaryFa:
      'با قضیه بنیادی حسابان و نوارهای دیفرانسیلی، انتگرال معین تبدیل به ابزار همه‌کاره محاسبه نیروی هیدرواستاتیک سد، ممان اینرسی مقاطع، حجم سیلاب و کار نیروهای متغیر می‌شود. اکنون مسیر B (ریاضی عمومی ۱) کامل شده و آماده ورود به حسابان چندمتغیره (مسیر C) هستید.',
    summaryEn:
      'Definite integrals and the Fundamental Theorem unify hydrostatic forces, section inertia, runoff volumes, and numerical quadrature, completing single-variable Calculus I.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapters 5 & 8',
      'OpenStax Calculus Volume 1 (Ch. 5) & Volume 2 (Ch. 2) [Open Access]',
      'MIT OCW 18.01SC Single Variable Calculus — Units 3 & 4 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'integral_lab',
      physicalInterpretationFa:
        'انتگرال معین «اثر کل تجمعی» یک کمیت متغیر را جمع می‌زند: جمع فشار روی عمق می‌شود نیرو، جمع دبی روی زمان می‌شود حجم، و جمع برش روی طول تیر می‌شود تغییر لنگر خمشی.',
      physicalInterpretationEn:
        'Definite integration sums cumulative effects: pressure over depth gives force, discharge over time gives volume, and shear over span gives change in bending moment.',
      tieredExercises: [
        {
          id: 'te_b5_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'مساحت زیر نمودار نیروی برشی $V(x)$ بین دو مقطع $x=a$ و $x=b$ یک تیر (بدون لنگر متمرکز) برابر چیست؟',
          questionEn: 'The area under the shear diagram $V(x)$ between $a$ and $b$ (no concentrated couple) equals what?',
          optionsFa: ['تغییر بار گسترده $\\Delta w$', 'تغییر لنگر خمشی $M(b) - M(a)$', 'خیز وسط دهانه', 'تغییر شیب تیر'],
          optionsEn: ['Change in load $\\Delta w$', 'Change in bending moment $M(b) - M(a)$', 'Midspan deflection', 'Change in slope'],
          correctIndex: 1,
          solutionFa: 'چون $V = dM/dx$ است، طبق قضیه بنیادی حسابان $\\int_a^b V(x)\\,dx = M(b) - M(a)$.',
          solutionEn: 'By FTC on $V = dM/dx$, $\\int_a^b V(x)\\,dx = M(b) - M(a)$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_b5_dam',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: انتگرال نیروی هیدرواستاتیک سد',
          titleEn: 'Interactive Walkthrough: Hydrostatic Dam Integral',
          contextFa: 'پشت یک دیوار حائل آبی با عمق $H = 4\\,\\text{m}$ و وزن مخصوص ساده آموزشی $\\gamma = 10\\,\\text{kN/m}^3$ (داده آموزشی فرضی).',
          contextEn: 'Vertical water wall with $H = 4\\,\\text{m}$ and simplified educational $\\gamma = 10\\,\\text{kN/m}^3$.',
          steps: [
            {
              id: 'iw_b5_s1',
              promptFa: 'نیروی کل هیدرواستاتیک در واحد عرض $F = \\int_0^4 10y\\,dy$ چقدر است؟ (بر حسب $\\text{kN/m}$)',
              promptEn: 'Compute hydrostatic thrust per unit width $F = \\int_0^4 10y\\,dy$ (kN/m):',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 80,
              tolerance: 0.2,
              hintFa: '$[5y^2]_0^4 = 5(16) = ?$',
              hintEn: 'Evaluate $[5y^2]_0^4$.',
              simplerExampleFa: 'این دقیقاً برابر مساحت مثلث فشار $\\tfrac{1}{2} \\times 4 \\times 40 = 80$ است.',
              simplerExampleEn: 'Matches pressure triangle area $\\tfrac{1}{2}(4)(40) = 80$.',
              deeperNoteFa: 'برای عمق $6\\,\\text{m}$ در آزمایشگاه انتگرال زیر، با $\\gamma=9.81$ مقدار دقیق $176.58\\,\\text{kN/m}$ به دست می‌آید.',
              deeperNoteEn: 'Test $H=6\\,\\text{m}$ with $\\gamma=9.81$ in the Integral Lab below ($176.58\\,\\text{kN/m}$).',
              remedialNoteFa: '$0.5 \\times 10 \\times 4^2 = 80\\,\\text{kN/m}$.',
              remedialNoteEn: '$0.5 \\times 10 \\times 4^2 = 80\\,\\text{kN/m}$.',
              misconceptions: [
                { matchValue: 160, feedbackFa: 'ضریب $1/2$ در انتگرال $y\\,dy = y^2/2$ را فراموش کردید (شما مساحت مستطیل گرفتید نه مثلث فشار!).', feedbackEn: 'You omitted the $1/2$ factor from $\\int y\\,dy = y^2/2$.' },
              ],
              solutionFa: '$F = 5(4^2) = 80\\,\\text{kN/m}$.',
              solutionEn: '$F = 5(4^2) = 80\\,\\text{kN/m}$.',
              solutionLatex: 'F = \\int_0^4 10y\\,dy = 80\\,\\text{kN/m}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc1', 'bib_openstax_calc2'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'f8_fluids',
          labelFa: 'نیروی هیدرواستاتیک روی سطوح (fac08)',
          labelEn: 'Hydrostatic Force on Surfaces (fac08)',
          relationFa: 'انتگرال‌گیری فشار هیدرواستاتیک و مرکز فشار روی دریچه‌ها و سدها.',
          relationEn: 'Hydrostatic force and center of pressure on gates and dams.',
          direction: 'application',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_hydrology',
          labelFa: 'حجم رواناب و هیدروگراف سیلاب (fac08)',
          labelEn: 'Hydrology & Flood Runoff Volume (fac08)',
          relationFa: 'محاسبه حجم سیلاب با انتگرال زمانی هیدروگراف.',
          relationEn: 'Flood volume via time integration of discharge hydrographs.',
          direction: 'application',
        },
        {
          facultyId: 'fac09',
          lessonId: 'f9_volumes',
          labelFa: 'محاسبه مساحت و حجم عملیات خاکی (fac09)',
          labelEn: 'Earthwork Areas & Volumes (fac09)',
          relationFa: 'کاربرد قواعد ذوزنقه‌ای و سیمپسون در احجام خاک‌برداری/خاک‌ریزی.',
          relationEn: 'Trapezoidal and Simpson prismoidal earthwork volume formulas.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_b5_1',
          category: 'formula',
          frontFa: 'نیروی هیدرواستاتیک و عمق مرکز فشار روی دیوار قائم به عمق $H$ چیست؟',
          frontEn: 'What are hydrostatic thrust and center of pressure on a vertical wall of depth $H$?',
          backFa: '$F = \\tfrac{1}{2}\\gamma H^2$ در واحد عرض، واقع در عمق $y_p = \\tfrac{2}{3}H$ از سطح آب.',
          backEn: '$F = \\tfrac{1}{2}\\gamma H^2$ per unit width at $y_p = \\tfrac{2}{3}H$.',
          latex: 'F = \\dfrac{1}{2}\\gamma H^2, \\quad y_p = \\dfrac{2}{3}H',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
