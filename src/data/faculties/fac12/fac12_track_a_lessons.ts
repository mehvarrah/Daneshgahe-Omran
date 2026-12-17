/**
 * Faculty 12 — Track A: Prerequisites & Foundational Bridge (مسیر A: پیش‌نیازها و جبران پایه)
 * Covers all 8 Track A topics across 4 full standard university lessons:
 * - f12_a1 (MATH-A1): Foundational Algebra, Exponents, Radicals & Logarithms
 * - f12_a2 (MATH-A2): Equations, Inequalities, Trigonometry & Analytic Geometry
 * - f12_a3 (MATH-A3): Vectors, Coordinate Systems & Function Concepts
 * - f12_a4 (MATH-A4): Unit Conversion, Scientific Notation, Dimensional Analysis & Estimation
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد به‌کاررفته در مثال‌ها و مطالعات موردی این درس «داده آموزشی فرضی» برای درک مفاهیم ریاضی و مهندسی هستند و جایگزین محاسبات اجرایی یا آیین‌نامه‌های رسمی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical values in worked examples and case studies are hypothetical educational data for mathematical mastery and do not replace official design codes or project calculations.';

export const FAC12_TRACK_A_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-A1: Foundational Algebra, Exponents, Radicals & Logarithms
  // =========================================================================
  f12_a1: {
    subtopicId: 'f12_a1',
    facultyId: 'fac12',
    code: 'MATH-A1',
    titleFa: 'جبر پایه، توان، رادیکال و لگاریتم در محاسبات مهندسی',
    titleEn: 'Foundational Algebra, Exponents, Radicals & Logarithms in Civil Engineering',
    prerequisitesFa: [
      'بدون پیش‌نیاز دانشگاهی (شروع کاملاً از صفر با چهار عمل اصلی و کسرها)',
    ],
    prerequisitesEn: [
      'Zero university prerequisites (starts from basic arithmetic and fractions)',
    ],
    learningObjectivesFa: [
      'تسلط بر بازآرایی جبری فرمول‌های مهندسی، اتحادهای پرکاربرد، فاکتورگیری و ساده‌سازی کسرهای پارامتری بدون خطای علامت.',
      'کاربرد بی‌نقص قوانین توان‌های گویا و رادیکال‌ها در روابط توانی هیدرولیک (منینگ) و مقاومت مصالح ($I = bh^3/12$).',
      'درک عمیق لگاریتم اعشاری ($\\log_{10}$) و طبیعی ($\\ln$) و کاربرد مستقیم آن‌ها در نمودار دانه‌بندی خاک، مقیاس بزرگی زلزله و افت نمایی.',
      'تشخیص سریع اشتباهات رایج جبری (مانند توزیع نادرست توان روی جمع) پیش از ورود به حسابان و نرم‌افزارهای مهندسی.',
    ],
    learningObjectivesEn: [
      'Rearrange parametric engineering formulas cleanly using factoring, algebraic identities, and fraction manipulation without sign errors.',
      'Apply rational exponent and radical rules accurately to power-law hydraulic (Manning) and structural formulas.',
      'Interpret base-10 and natural logarithms in soil gradation curves, earthquake magnitude scales, and exponential decay.',
      'Catch high-frequency algebraic pitfalls (such as distributing powers across sums) before moving into calculus and engineering software.',
    ],
    introductionFa:
      'بسیاری از خطاهایی که دانشجویان مهندسی عمران در درس‌های استاتیک، مقاومت مصالح، هیدرولیک و مکانیک خاک مرتکب می‌شوند، ناشی از ندانستن فیزیک سازه نیست؛ بلکه از یک خطای ساده در جبر پایه، توان کسری یا تبدیل لگاریتم سرچشمه می‌گیرد. وقتی مهندس هیدرولیک با رابطه منینگ ($R_h^{2/3} S^{1/2}$) قطر لوله را محاسبه می‌کند، یا مهندس ژئوتکنیک نمودار نیمه‌لگاریتمی دانه‌بندی خاک را می‌خواند و ضریب یکنواختی $C_u = D_{60}/D_{10}$ را استخراج می‌کند، یا مهندس زلزله تفاوت انرژی زلزله ۶ و ۷ ریشتری را می‌سنجد، دقیقاً در حال استفاده از ابزارهای همین درس است.',
    introductionEn:
      'Most calculation mistakes in Statics, Strength of Materials, Hydraulics, and Soil Mechanics stem not from misunderstanding physics, but from slips in algebraic rearrangement, fractional exponents, or logarithms. Whether computing Manning hydraulic radius $R_h^{2/3}$, reading semi-log soil gradation charts, or comparing earthquake magnitudes, this lesson builds the exact algebraic muscle every civil engineer relies on.',
    conceptualExplanationFa: [
      '۱. جبر یعنی «حفظ ترازو»: هر معادله مهندسی مانند یک ترازوی متعادل است. هر عملی (جمع، ضرب، توان‌رسانی یا لگاریتم‌گیری) که روی یک سمت تساوی انجام می‌دهید، باید عیناً روی سمت دیگر نیز اعمال شود. بازآرایی پارامتری (حل معادله بر حسب مجهول پیش از عددگذاری) دو مزیت بزرگ دارد: اولاً واحدها قابل کنترل می‌مانند و ثانیاً خطای گردکردن میانی حذف می‌شود.',
      '۲. توان و رادیکال در واقع یک مفهوم هستند: رادیکال با فرجه $n$ چیزی جز توان کسری $1/n$ نیست ($\\sqrt[n]{a^m} = a^{m/n}$). به همین دلیل در فرمول‌های عمران، مانند شعاع هیدرولیکی $R_h^{2/3}$ یا سرعت موج برشی $V_s = \\sqrt{G/\\rho} = (G/\\rho)^{1/2}$، همه قواعد یکسان توان عمل می‌کنند.',
      '۳. لگاریتم یعنی «پیدا کردن توان»: عبارت $y = \\log_b(x)$ دقیقاً معادل $b^y = x$ است. در مهندسی عمران، دو پایه بیش از همه به کار می‌روند: پایه $10$ ($\\log_{10}$) برای فشرده‌سازی بازه‌های بسیار بزرگ (مانند قطر ذرات خاک از $0.001\\,\\text{mm}$ تا $100\\,\\text{mm}$ یا دامنه موج زلزله) و پایه $e \\approx 2.71828$ ($\\ln$) برای پدیده‌های پیوسته زمانی (مانند رشد مقاومت بتن، تحکیم خاک و افت غلظت آلاینده).',
      '۴. رابطه میان مقیاس لگاریتمی و ضریب برابرشدن: هرگاه در مقیاس $\\log_{10}$ مقدار یک واحد افزایش یابد، کمیت اصلی ۱۰ برابر شده است! به همین دلیل در مقیاس بزرگی زلزله، افزایش ۱ واحد بزرگی به معنای ۱۰ برابر شدن دامنه ثبت‌شده موج و حدود $10^{1.5} \\approx 31.6$ برابر شدن انرژی آزادشده است.',
    ],
    conceptualExplanationEn: [
      '1. Algebra as a balanced scale: every valid operation performed on one side of an equation must be mirrored on the other. Solving symbolically before plugging in numbers prevents intermediate rounding drift and enables unit verification.',
      '2. Radicals are fractional exponents: $\\sqrt[n]{a^m} = a^{m/n}$. This unifies hydraulic power laws ($R_h^{2/3}$), wave speeds ($\\sqrt{G/\\rho}$), and beam inertia scaling ($bh^3/12$).',
      '3. Logarithms invert exponentiation: $y = \\log_b(x) \\iff b^y = x$. Civil engineering primarily uses $\\log_{10}$ to compress multi-decade scales (soil grain sizes, seismic amplitude) and $\\ln$ (base $e$) for continuous time-rate processes.',
      '4. Adding 1 on a base-10 log scale means multiplying the underlying physical quantity by 10, which explains why semi-log charts reveal both clay fines and gravel on the same axis.',
    ],
    definitions: [
      {
        termFa: 'اتحادهای جبری (Algebraic Identities)',
        termEn: 'Algebraic Identities',
        defFa: 'تساوی‌های جبری که برای همه مقادیر مجاز متغیرها برقرارند؛ مانند $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ و $a^2 - b^2 = (a-b)(a+b)$.',
        defEn: 'Equations true for all valid variable values, such as $(a \\pm b)^2 = a^2 \\pm 2ab + b^2$ and $a^2 - b^2 = (a-b)(a+b)$.',
      },
      {
        termFa: 'توان گویا و رادیکال (Rational Exponent)',
        termEn: 'Rational Exponent & Radical',
        defFa: 'برای $a > 0$ و اعداد صحیح $m, n$ ($n > 0$)، تعریف می‌کنیم $a^{m/n} = (\\sqrt[n]{a})^m = \\sqrt[n]{a^m}$.',
        defEn: 'For $a > 0$ and integers $m, n$ ($n > 0$), $a^{m/n} = (\\sqrt[n]{a})^m = \\sqrt[n]{a^m}$.',
      },
      {
        termFa: 'لگاریتم اعشاری و طبیعی (Common & Natural Log)',
        termEn: 'Common & Natural Logarithm',
        defFa: '$\\log_{10}(x)$ توان پایه $10$ برای رسیدن به $x$ است و $\\ln(x) = \\log_e(x)$ توان پایه $e \\approx 2.71828$ است (هر دو برای $x > 0$ تعریف می‌شوند).',
        defEn: '$\\log_{10}(x)$ is the exponent of $10$ yielding $x$, while $\\ln(x) = \\log_e(x)$ uses base $e \\approx 2.71828$ (defined for $x > 0$).',
      },
      {
        termFa: 'بازآرایی پارامتری (Symbolic Rearrangement)',
        termEn: 'Symbolic Formula Rearrangement',
        defFa: 'ایزوله کردن متغیر مجهول در یک سمت فرمول بر حسب نمادها، پیش از جایگذاری مقادیر عددی.',
        defEn: 'Isolating the target unknown symbolically on one side of an equation before substituting numerical values.',
      },
    ],
    formulas: [
      {
        nameFa: 'قوانین بنیادی توان‌ها',
        nameEn: 'Fundamental Laws of Exponents',
        latex: 'a^m \\cdot a^n = a^{m+n}, \\quad \\dfrac{a^m}{a^n} = a^{m-n}, \\quad (a^m)^n = a^{mn}, \\quad a^{-n} = \\dfrac{1}{a^n}',
        symbolsFa: '$a > 0$ پایه حقیقی مثبت، $m, n \\in \\mathbb{R}$ توان‌های حقیقی.',
        symbolsEn: '$a > 0$ positive real base, $m, n \\in \\mathbb{R}$ real exponents.',
      },
      {
        nameFa: 'قوانین بنیادی لگاریتم و تغییر پایه',
        nameEn: 'Logarithm Rules & Change of Base',
        latex: '\\log_b(xy) = \\log_b x + \\log_b y, \\quad \\log_b\\!\\left(\\dfrac{x}{y}\\right) = \\log_b x - \\log_b y, \\quad \\log_b(x^r) = r\\log_b x, \\quad \\log_b x = \\dfrac{\\ln x}{\\ln b}',
        symbolsFa: '$b > 0, b \\ne 1$ پایه لگاریتم، $x, y > 0$ مقادیر مثبت، $r \\in \\mathbb{R}$.',
        symbolsEn: '$b > 0, b \\ne 1$ base, $x, y > 0$ positive arguments, $r \\in \\mathbb{R}$.',
      },
      {
        nameFa: 'مدل رشد و افت نمایی در مهندسی',
        nameEn: 'Engineering Exponential Decay/Growth Model',
        latex: 'C(t) = C_0\\,e^{-k t} \\iff t = -\\dfrac{1}{k}\\ln\\!\\left(\\dfrac{C(t)}{C_0}\\right)',
        symbolsFa: '$C_0$ مقدار اولیه، $C(t)$ مقدار در زمان $t$، $k$ ثابت نرخ افت ($\\text{s}^{-1}$ یا $\\text{day}^{-1}$).',
        symbolsEn: '$C_0$ initial value, $C(t)$ value at time $t$, $k$ decay rate constant.',
      },
      {
        nameFa: 'معادله سرعت منینگ (نمونه کاربرد توان کسری در عمران)',
        nameEn: 'Manning Open-Channel Velocity (Fractional Exponent Application)',
        latex: 'V = \\dfrac{1}{n}\\,R_h^{2/3}\\,S^{1/2} \\implies R_h = \\left(\\dfrac{n\\,V}{S^{1/2}}\\right)^{3/2}',
        symbolsFa: '$V$ سرعت متوسط ($\\text{m/s}$)، $n$ ضریب زبری منینگ، $R_h$ شعاع هیدرولیکی ($\\text{m}$)، $S$ شیب طولی (بی‌بعد).',
        symbolsEn: '$V$ mean velocity ($\\text{m/s}$), $n$ Manning roughness, $R_h$ hydraulic radius ($\\text{m}$), $S$ bed slope (dimensionless).',
      },
    ],
    units: [
      {
        quantityFa: 'آرگومان تابع لگاریتم یا نمایی ($x/x_0$ یا $kt$)',
        quantityEn: 'Argument of log/exp functions',
        siUnit: 'بی‌بعد (1)',
        noteFa: 'در فرمول‌های فیزیکی صحیح، ورودی $\\ln$ و $e^{(\\cdot)}$ باید بی‌بعد باشد (نسبت دو کمیت هم‌واحد).',
        noteEn: 'Physically valid arguments to $\\ln$ and $\\exp$ must be dimensionless ratios.',
      },
      {
        quantityFa: 'ثابت نرخ افت ($k$)',
        quantityEn: 'Decay rate constant ($k$)',
        siUnit: '1/s یا 1/day',
        noteFa: 'واحد $k$ دقیقاً معکوس واحد زمان $t$ است تا حاصل‌ضرب $kt$ بی‌بعد شود.',
        noteEn: 'Units of $k$ are the inverse of time $t$ so $kt$ is dimensionless.',
      },
      {
        quantityFa: 'ممان اینرسی مستطیل ($I = bh^3/12$)',
        quantityEn: 'Rectangular Moment of Inertia',
        siUnit: 'm⁴ یا mm⁴',
        noteFa: 'چون $h$ به توان $3$ می‌رسد، دو برابر کردن ارتفاع تیر باعث $2^3 = 8$ برابر شدن سختی خمشی می‌شود.',
        noteEn: 'Because $h$ is cubed, doubling beam depth multiplies flexural stiffness by $2^3 = 8$.',
      },
    ],
    workedExample: {
      titleFa: 'بازآرایی فرمول منینگ و حل با توان کسری (داده آموزشی فرضی)',
      titleEn: 'Rearranging Manning Equation with Fractional Exponents (Hypothetical Data)',
      givenFa:
        'در یک کانال بتنی (داده آموزشی فرضی)، ضریب زبری $n = 0.015$، شیب بستر $S = 0.0009$ و سرعت هدف $V = 1.6\\,\\text{m/s}$ است. شعاع هیدرولیکی لازم $R_h$ را با بازآرایی پارامتری و قوانین توان محاسبه کنید.',
      givenEn:
        'In a concrete channel (hypothetical educational data), roughness $n = 0.015$, slope $S = 0.0009$, and target velocity $V = 1.6\\,\\text{m/s}$. Solve symbolically for $R_h$ and compute its value.',
      steps: [
        {
          fa: 'گام ۱ — بازآرایی پارامتری برای ایزوله کردن $R_h^{2/3}$:',
          en: 'Step 1 — Isolate $R_h^{2/3}$ symbolically:',
          latex: 'V = \\dfrac{1}{n} R_h^{2/3} S^{1/2} \\implies R_h^{2/3} = \\dfrac{n\\,V}{S^{1/2}}',
        },
        {
          fa: 'گام ۲ — به توان $3/2$ رساندن دو طرف معادله (چون $(2/3)(3/2) = 1$):',
          en: 'Step 2 — Raise both sides to the $3/2$ power:',
          latex: 'R_h = \\left(\\dfrac{n\\,V}{S^{1/2}}\\right)^{3/2}',
        },
        {
          fa: 'گام ۳ — محاسبه دقیق جذر شیب و کسر داخلی:',
          en: 'Step 3 — Compute $\\sqrt{S}$ and the interior ratio:',
          latex: 'S^{1/2} = \\sqrt{0.0009} = 0.03, \\quad \\dfrac{n\\,V}{S^{1/2}} = \\dfrac{0.015 \\times 1.6}{0.03} = \\dfrac{0.024}{0.03} = 0.8',
        },
        {
          fa: 'گام ۴ — محاسبه توان کسری $0.8^{3/2} = 0.8 \\times \\sqrt{0.8}$:',
          en: 'Step 4 — Evaluate $0.8^{3/2} = 0.8\\sqrt{0.8}$:',
          latex: 'R_h = (0.8)^{3/2} = 0.8 \\times 0.89443 \\approx 0.716\\,\\text{m}',
        },
      ],
      answerFa: 'شعاع هیدرولیکی موردنیاز برابر $R_h \\approx 0.716\\,\\text{m}$ است (بررسی معکوس: $(1/0.015)(0.7155)^{2/3}(0.03) = 1.60\\,\\text{m/s}$ ✓).',
      answerEn: 'Required hydraulic radius is $R_h \\approx 0.716\\,\\text{m}$ (verified by back-substitution).',
    },
    diagramType: 'math_a_algebra_log',
    diagramCaptionFa:
      'شکل A1: مقایسه مقیاس خطی با مقیاس نیمه‌لگاریتمی ($\\log_{10}$) در نمودار دانه‌بندی خاک و افت نمایی $C(t) = C_0 e^{-kt}$.',
    diagramCaptionEn:
      'Fig. A1: Linear vs. semi-logarithmic ($\log_{10}$) scaling in soil gradation and exponential decay $C(t) = C_0 e^{-kt}$.',
    commonMistakesFa: [
      'خطای کلاسیک «رویای سال اول»: نوشتن $(a + b)^2 = a^2 + b^2$ یا $\\sqrt{a^2 + b^2} = a + b$! در مهندسی عمران، برآیند دو نیروی عمود بر هم $\\sqrt{F_x^2 + F_y^2}$ هرگز برابر $F_x + F_y$ نیست.',
      'اشتباه گرفتن $\\log(x + y)$ با $\\log x + \\log y$: لگاریتم حاصل‌ضرب به جمع تبدیل می‌شود، نه لگاریتم مجموع.',
      'فراموش کردن شرط مثبت بودن آرگومان لگاریتم ($x > 0$): مقدار $\\ln(0)$ یا $\\ln(-5)$ در اعداد حقیقی تعریف نشده است.',
      'جایگذاری زودهنگام اعداد گردشده در میانه بازآرایی توان‌های کسری، که باعث انباشت خطای عددی می‌شود.',
    ],
    commonMistakesEn: [
      'Freshman dream error: writing $(a+b)^2 = a^2+b^2$ or $\\sqrt{a^2+b^2} = a+b$; resultant force $\\sqrt{F_x^2+F_y^2}$ is strictly smaller than $F_x+F_y$ for nonzero components.',
      'Confusing $\\log(x+y)$ with $\\log x + \\log y$: logarithms split products, not sums.',
      'Ignoring domain positivity $x > 0$ for real logarithms.',
      'Premature numerical rounding before symbolic rearrangement of fractional powers.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در مکانیک خاک (`fac03`) برای خواندن منحنی دانه‌بندی و شاخص فشردگی $C_c = \\Delta e / \\log_{10}(\\sigma_2/\\sigma_1)$، در هیدرولیک (`fac08`) برای روابط منینگ و هیزن-ویلیامز، در مهندسی زلزله (`fac07`) برای مقیاس بزرگی و طیف‌های لگاریتمی، و در محیط زیست برای سینتیک افت BOD.',
      'نکته محاسباتی: هنگام کار با ماشین‌حساب علمی، کلید `log` معمولاً به معنای $\\log_{10}$ و کلید `ln` به معنای $\\log_e$ است؛ اما در بسیاری از زبان‌های برنامه‌نویسی (مانند Python `math.log` و MATLAB `log`) تابع `log(x)` همان لگاریتم طبیعی $\\ln(x)$ است! همیشه مستندات ابزار را بررسی کنید.',
    ],
    practicalNotesEn: [
      'Where used in Civil Engineering? Soil Mechanics (`fac03`) semi-log gradation and compression index $C_c$, Hydraulics (`fac08`) Manning/Hazen-Williams power laws, Earthquake Engineering (`fac07`) magnitude scales, and Environmental Engineering BOD decay.',
      'Computing tip: on hand calculators `log` usually means $\\log_{10}$, whereas in Python/MATLAB `log()` denotes natural log $\\ln$. Always verify.',
    ],
    exercises: [
      {
        id: 'f12_a1_ex1',
        questionFa: 'رابطه ممان اینرسی مقطع مستطیلی $I = \\dfrac{bh^3}{12}$ را بر حسب ارتفاع $h$ بازآرایی کنید و اگر $I = 2.25\\times 10^{-3}\\,\\text{m}^4$ و $b = 0.30\\,\\text{m}$ باشد (داده آموزشی فرضی)، مقدار $h$ را بیابید.',
        questionEn: 'Rearrange $I = bh^3/12$ for $h$, and evaluate for $I = 2.25\\times 10^{-3}\\,\\text{m}^4$, $b = 0.30\\,\\text{m}$ (hypothetical data).',
        solutionFa: 'ابتدا دو طرف را در $12/b$ ضرب می‌کنیم و سپس ریشه سوم می‌گیریم: $h = (12I/b)^{1/3}$. با عددگذاری: $12I/b = 12(0.00225)/0.30 = 0.09\\,\\text{m}^3$ و $h = (0.09)^{1/3} \\approx 0.448\\,\\text{m} = 448\\,\\text{mm}$.',
        solutionEn: 'Multiply by $12/b$ and take the cube root: $h = (12I/b)^{1/3} = (0.09)^{1/3} \\approx 0.448\\,\\text{m}$.',
        solutionLatex: 'h = \\left(\\dfrac{12 I}{b}\\right)^{1/3} = (0.09)^{1/3} \\approx 0.448\\,\\text{m}',
      },
      {
        id: 'f12_a1_ex2',
        questionFa: 'در آزمایش افت غلظت کلر در شبکه آب (داده آموزشی فرضی)، $C(t) = C_0 e^{-0.25 t}$ با $t$ بر حسب ساعت است. پس از چند ساعت غلظت به نصف مقدار اولیه می‌رسد؟',
        questionEn: 'For chlorine decay $C(t) = C_0 e^{-0.25 t}$ ($t$ in hours, hypothetical data), find the half-life time when $C(t) = 0.5 C_0$.',
        solutionFa: 'قرار می‌دهیم $0.5 = e^{-0.25 t}$. از دو طرف لگاریتم طبیعی می‌گیریم: $\\ln(0.5) = -0.25 t \\implies t = \\dfrac{\\ln 2}{0.25} \\approx \\dfrac{0.6931}{0.25} \\approx 2.77\\,\\text{h}$.',
        solutionEn: 'Taking natural logs of $0.5 = e^{-0.25 t}$ gives $t = \\ln(2)/0.25 \\approx 2.77\\,\\text{h}$.',
        solutionLatex: 't_{1/2} = \\dfrac{\\ln 2}{0.25} \\approx 2.77\\,\\text{h}',
      },
      {
        id: 'f12_a1_ex3',
        questionFa: 'در رابطه تجربی انرژی زلزله $\\log_{10} E = 4.8 + 1.5 M$ (بر حسب ژول)، نشان دهید افزایش $2$ واحد در بزرگی $M$ انرژی آزادشده را چند برابر می‌کند.',
        questionEn: 'Using $\\log_{10} E = 4.8 + 1.5 M$, show by what factor energy $E$ multiplies when $M$ increases by $2$.',
        solutionFa: 'اختلاف دو معادله برابر است با $\\log_{10}(E_2/E_1) = 1.5(M_2 - M_1) = 1.5(2) = 3$. بنابراین $E_2/E_1 = 10^3 = 1000$ برابر.',
        solutionEn: 'Subtracting gives $\\log_{10}(E_2/E_1) = 1.5(2) = 3$, so $E_2/E_1 = 10^3 = 1000$.',
        solutionLatex: '\\dfrac{E_2}{E_1} = 10^{1.5 \\Delta M} = 10^{3} = 1000',
      },
    ],
    summaryFa:
      'در این درس، زیربنای جبری کل مهندسی عمران را محکم کردیم: بازآرایی پارامتری پیش از عددگذاری، قوانین یکپارچه توان‌های کسری و رادیکال‌ها، و دو لگاریتم کلیدی $\\log_{10}$ (برای مقیاس‌های چندمرتبه‌ای خاک و زلزله) و $\\ln$ (برای مدل‌های نمایی زمانی). با پرهیز از خطاهای توزیع توان و لگاریتم روی جمع، برای معادلات، مثلثات و حسابان آماده هستید.',
    summaryEn:
      'We built the algebraic foundation of civil engineering: symbolic rearrangement prior to numerical substitution, unified fractional-exponent rules, and base-10 vs. natural logarithms for multi-decade scales and exponential time processes.',
    references: [
      'OpenStax Precalculus 2e (2021) — Chapters 1 & 4 (Exponential and Logarithmic Functions) [Open Access]',
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Appendix A & Chapter 1',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      beforeYouStartPrereqs: [
        {
          id: 'a1_pre_frac',
          conceptFa: 'ساده‌سازی کسرها و اولویت عملیات (PEMDAS)',
          conceptEn: 'Fractions & Order of Operations',
          quickCheckFa: 'آیا مقدار $2 + 3 \\times 4^2$ را بلافاصله برابر $50$ محاسبه می‌کنید (و نه $80$ یا $400$)؟',
          quickCheckEn: 'Do you immediately evaluate $2 + 3 \\times 4^2 = 50$ (not $80$ or $400$)?',
          remedialTitleFa: 'یادآوری سریع اولویت عملیات',
          remedialTitleEn: 'Quick Order-of-Operations Refresher',
          remedialBodyFa: 'ترتیب همیشه پرانتز ← توان/رادیکال ← ضرب و تقسیم (از چپ به راست) ← جمع و تفریق است: ابتدا $4^2=16$، سپس $3\\times 16=48$ و در نهایت $2+48=50$.',
          remedialBodyEn: 'Always follow Parentheses → Exponents → Multiply/Divide → Add/Subtract: $4^2=16$, $3\\times 16=48$, $2+48=50$.',
          remedialLatex: '2 + 3 \\times 4^2 = 2 + 3 \\times 16 = 50',
        },
      ],
      physicalInterpretationFa:
        'توان‌ها میزان حساسیت فیزیکی سازه به ابعاد را نشان می‌دهند (مثلاً $h^3$ در سختی تیر یعنی تغییر کوچک ارتفاع اثر عظیمی بر خیز دارد)، و لگاریتم عدسی ریاضی است که به ما اجازه می‌دهد پدیده‌هایی با اختلاف ۱۰٬۰۰۰ برابری (مثل ذره رس در کنار سنگریزه) را روی یک نمودار واحد ببینیم.',
      physicalInterpretationEn:
        'Exponents quantify physical sensitivity to geometry (e.g., $h^3$ in beam stiffness), while logarithms act as a mathematical lens compressing 10,000-fold spans onto a single readable axis.',
      formulaDetails: [
        {
          formulaIndex: 1,
          derivationFa: 'از تعریف $x = b^p$ و $y = b^q$ نتیجه می‌شود $xy = b^{p+q}$؛ پس $\\log_b(xy) = p + q = \\log_b x + \\log_b y$. فرمول تغییر پایه نیز با گرفتن $\\ln$ از دو طرف $b^y = x$ به دست می‌آید.',
          derivationEn: 'From $x = b^p$ and $y = b^q$, $xy = b^{p+q}$, giving $\\log_b(xy) = \\log_b x + \\log_b y$.',
          assumptionsFa: ['پایه $b > 0$ و $b \\ne 1$', 'آرگومان‌های $x > 0$ و $y > 0$ در مجموعه اعداد حقیقی'],
          assumptionsEn: ['Base $b > 0, b \\ne 1$', 'Strictly positive real arguments $x, y > 0$'],
          limitationsFa: ['برای اعداد منفی یا صفر در حوزه حقیقی تعریف نمی‌شود؛ در محاسبات عددی برای $x$ بسیار نزدیک به صفر باید از سرریز/زیرریز ممیز شناور مراقبت کرد.'],
          limitationsEn: ['Undefined for $x \\le 0$ over reals; near $x \\to 0^+$ guard against floating-point underflow.'],
          standardBasis: 'OpenStax Precalculus 2e Ch. 4; Stewart 9e Ch. 1.5',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ · مقدماتی',
          levelEn: 'Level 1 · Basic',
          standardBasisFa: 'مبنای جبری پایه',
          standardBasisEn: 'Basic Algebra',
          titleFa: 'ساده‌سازی توان کسری و منفی',
          titleEn: 'Simplifying Negative & Fractional Exponents',
          givenFa: 'عبارت $E = \\dfrac{(16 x^6)^{1/2}}{2 x^{-1}}$ را برای $x > 0$ ساده کنید.',
          givenEn: 'Simplify $E = (16 x^6)^{1/2} / (2 x^{-1})$ for $x > 0$.',
          assumptionsFa: ['$x > 0$'],
          assumptionsEn: ['$x > 0$'],
          steps: [
            { fa: 'جذر صورت را روی ضریب و توان اعمال می‌کنیم:', en: 'Apply the $1/2$ power to numerator factors:', latex: '(16 x^6)^{1/2} = 4 x^{3}' },
            { fa: 'توان منفی مخرج به صورت منتقل می‌شود ($1/x^{-1} = x^1$):', en: 'Move negative exponent to numerator:', latex: 'E = \\dfrac{4 x^3}{2} \\cdot x^1 = 2 x^4' },
          ],
          answerFa: '$E = 2x^4$',
          answerEn: '$E = 2x^4$',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح ۲ · دانشگاهی',
          levelEn: 'Level 2 · Academic',
          standardBasisFa: 'معادلات لگاریتمی',
          standardBasisEn: 'Logarithmic Equations',
          titleFa: 'حل معادله نمایی-لگاریتمی دوطرفه',
          titleEn: 'Solving a Two-Sided Exponential Equation',
          givenFa: 'مقدار $x$ را در معادله $5 \\cdot 2^{x-1} = 40$ بیابید.',
          givenEn: 'Find $x$ satisfying $5 \\cdot 2^{x-1} = 40$.',
          assumptionsFa: ['$x \\in \\mathbb{R}$'],
          assumptionsEn: ['$x \\in \\mathbb{R}$'],
          steps: [
            { fa: 'تقسیم دو طرف بر $5$:', en: 'Divide both sides by $5$:', latex: '2^{x-1} = 8 = 2^3' },
            { fa: 'تساوی توان‌ها در پایه یکسان:', en: 'Equate exponents:', latex: 'x - 1 = 3 \\implies x = 4' },
          ],
          answerFa: '$x = 4$',
          answerEn: '$x = 4$',
        },
        {
          level: 'advanced',
          levelFa: 'سطح ۳ · کاربردی مهندسی عمران',
          levelEn: 'Level 3 · Civil Engineering',
          standardBasisFa: 'ژئوتکنیک — نشست تحکیمی (داده آموزشی فرضی)',
          standardBasisEn: 'Geotechnics — Consolidation Settlement (Hypothetical Data)',
          titleFa: 'محاسبه نشست خاک رس عادی‌تحکیم با لگاریتم اعشاری',
          titleEn: 'Normally Consolidated Clay Settlement via Base-10 Logarithm',
          givenFa: 'یک لایه رس با ضخامت $H = 4.0\\,\\text{m}$، نسبت تخلخل اولیه $e_0 = 0.80$، شاخص فشردگی $C_c = 0.30$، تنش مؤثر اولیه $\\sigma\'_0 = 80\\,\\text{kPa}$ و افزایش تنش $\\Delta \\sigma = 80\\,\\text{kPa}$ (داده آموزشی فرضی) داریم. نشست نهایی $S_c = \\dfrac{C_c H}{1 + e_0}\\log_{10}\\!\\left(\\dfrac{\\sigma\'_0 + \\Delta\\sigma}{\\sigma\'_0}\\right)$ را حساب کنید.',
          givenEn: 'Given $H=4.0\\,\\text{m}$, $e_0=0.80$, $C_c=0.30$, $\\sigma\'_0=80\\,\\text{kPa}$, $\\Delta\\sigma=80\\,\\text{kPa}$ (hypothetical), compute $S_c$.',
          assumptionsFa: ['خاک عادی‌تحکیم یکنواخت', 'داده آموزشی فرضی'],
          assumptionsEn: ['Uniform normally consolidated clay', 'Hypothetical educational data'],
          steps: [
            { fa: 'محاسبه نسبت تنش بی‌بعد داخل لگاریتم:', en: 'Compute dimensionless stress ratio:', latex: '\\dfrac{\\sigma\'_0 + \\Delta\\sigma}{\\sigma\'_0} = \\dfrac{80 + 80}{80} = 2' },
            { fa: 'جایگذاری $\\log_{10}(2) \\approx 0.3010$ در فرمول:', en: 'Substitute $\\log_{10}(2) \\approx 0.3010$:', latex: 'S_c = \\dfrac{0.30 \\times 4.0}{1 + 0.80} \\times 0.3010 = \\dfrac{1.20}{1.80} \\times 0.3010 \\approx 0.201\\,\\text{m} = 201\\,\\text{mm}' },
          ],
          answerFa: 'نشست تحکیمی برابر $S_c \\approx 201\\,\\text{mm}$ است.',
          answerEn: 'Consolidation settlement is $S_c \\approx 201\\,\\text{mm}$.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_a1_soil_log',
          titleFa: 'چرا نمودار دانه‌بندی خاک نیمه‌لگاریتمی است؟',
          titleEn: 'Why Soil Gradation Curves Use a Semi-Log Axis',
          contextFa: 'آزمایشگاه مکانیک خاک — طبقه‌بندی مصالح راه و پی (داده آموزشی فرضی)',
          contextEn: 'Geotechnical Lab — Road & Foundation Soil Classification (Hypothetical)',
          isHypothetical: true,
          standardBasis: 'مبانی مکانیک خاک و طبقه‌بندی USCS (اتصال به fac03)',
          problemFa: 'در یک نمونه خاک مخلوط، قطر دانه رس $0.002\\,\\text{mm}$ و قطر شن درشت $20\\,\\text{mm}$ است (نسبت ۱۰٬۰۰۰ به ۱). روی محور خطی ۲۰ سانتی‌متری، کل بخش رس و لای در کمتر از $0.02\\,\\text{mm}$ له می‌شود و دیده نمی‌شود.',
          problemEn: 'In mixed soils, clay ($0.002\\,\\text{mm}$) and gravel ($20\\,\\text{mm}$) span a 10,000:1 ratio, crushing fine fractions into invisibility on a linear axis.',
          solutionSummaryFa: 'با استفاده از محور $\\log_{10}(D)$، هر دهه ($0.001$ تا $0.01$، $0.01$ تا $0.1$، $0.1$ تا $1$، $1$ تا $10$) عرض بصری یکسان می‌گیرد و استخراج $D_{10}, D_{30}, D_{60}$ ممکن می‌شود.',
          solutionSummaryEn: 'Plotting $\\log_{10}(D)$ assigns equal visual width to every decade, exposing $D_{10}, D_{30}, D_{60}$ cleanly.',
          lessonsLearnedFa: ['تبدیل لگاریتمی داده‌ها را تحریف نمی‌کند؛ بلکه تغییرات نسبی (درصدی) را آشکار می‌سازد.'],
          lessonsLearnedEn: ['Log scaling preserves relative ratios across multiple orders of magnitude.'],
        },
      ],
      tieredExercises: [
        {
          id: 'te_a1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'کدام تساوی برای همه اعداد حقیقی مثبت $a, b > 0$ همواره درست است؟',
          questionEn: 'Which identity holds for all positive real numbers $a, b > 0$?',
          optionsFa: [
            '$\\sqrt{a^2 + b^2} = a + b$',
            '$\\ln(a + b) = \\ln a + \\ln b$',
            '$\\ln(a \\cdot b^2) = \\ln a + 2\\ln b$',
            '$(a + b)^{-1} = a^{-1} + b^{-1}$',
          ],
          optionsEn: [
            '$\\sqrt{a^2 + b^2} = a + b$',
            '$\\ln(a + b) = \\ln a + \\ln b$',
            '$\\ln(a \\cdot b^2) = \\ln a + 2\\ln b$',
            '$(a + b)^{-1} = a^{-1} + b^{-1}$',
          ],
          correctIndex: 2,
          solutionFa: 'طبق قوانین لگاریتم، لگاریتم حاصل‌ضرب برابر جمع لگاریتم‌هاست و توان بیرون می‌آید: $\\ln(a b^2) = \\ln a + 2\\ln b$. سه گزینه دیگر از رایج‌ترین خطاهای جبری هستند.',
          solutionEn: 'By log rules, $\\ln(a b^2) = \\ln a + 2\\ln b$. The other three are classic algebraic fallacies.',
        },
        {
          id: 'te_a1_2',
          category: 'combined',
          categoryFa: 'مسئله ترکیبی عمران',
          categoryEn: 'Combined Civil Problem',
          questionFa: 'اگر ارتفاع مقطع مستطیلی یک تیر بتنی را $25\\%$ افزایش دهیم (عرض ثابت)، ممان اینرسی $I = bh^3/12$ چند درصد افزایش می‌یابد؟',
          questionEn: 'If rectangular beam depth $h$ increases by $25\\%$ at constant width $b$, by what percentage does $I = bh^3/12$ grow?',
          solutionFa: 'نسبت جدید به قدیم برابر $(1.25)^3 = 1.953125$ است؛ یعنی حدود $95.3\\%$ افزایش سختی خمشی!',
          solutionEn: 'The ratio is $(1.25)^3 = 1.953125$, a $95.3\\%$ increase in flexural stiffness.',
          solutionLatex: '\\dfrac{I_{\\text{new}}}{I_{\\text{old}}} = (1.25)^3 \\approx 1.953 \\implies +95.3\\%',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_a1_log',
          level: 'basic',
          titleFa: 'تمرین تعاملی گام‌به‌گام: نیمه‌عمر و توان کسری',
          titleEn: 'Interactive Walkthrough: Logarithms & Fractional Powers',
          contextFa: 'با داده آموزشی فرضی، ابتدا نسبت تغییر سختی تیر و سپس زمان افت لگاریتمی را محاسبه کنید.',
          contextEn: 'Compute beam stiffness scaling and logarithmic decay time step by step.',
          steps: [
            {
              id: 'iw_a1_s1',
              promptFa: 'گام ۱: اگر ارتفاع یک تیر مستطیلی دو برابر شود ($h_2 = 2 h_1$)، ممان اینرسی $I = bh^3/12$ چند برابر می‌شود؟ (یک عدد وارد کنید)',
              promptEn: 'Step 1: If beam depth doubles ($h_2 = 2 h_1$), by what factor does $I = bh^3/12$ multiply?',
              inputType: 'number',
              unit: 'برابر',
              expectedNumber: 8,
              tolerance: 0.05,
              hintFa: 'ارتفاع در فرمول به توان $3$ رسیده است: $2^3 = ?$',
              hintEn: 'Depth is cubed in $I = bh^3/12$: evaluate $2^3$.',
              simplerExampleFa: 'برای مساحت $A=bh$ دو برابر شدن ارتفاع مساحت را $2^1=2$ برابر می‌کند، اما برای $I$ توان $3$ است.',
              simplerExampleEn: 'Area scales linearly ($2^1=2$), while inertia scales cubically ($2^3$).',
              deeperNoteFa: 'به همین دلیل تیرهای عمیق (I-Beam) از نظر خمشی بسیار کارآمدتر از تیرهای پهن هستند.',
              deeperNoteEn: 'This cubic scaling explains why deep I-beams maximize bending efficiency.',
              remedialNoteFa: 'مرور کنید: $(2h)^3 = 2^3 h^3 = 8 h^3$.',
              remedialNoteEn: 'Recall $(2h)^3 = 2^3 h^3 = 8 h^3$.',
              misconceptions: [
                { matchValue: 2, feedbackFa: 'شما اثر خطی در نظر گرفتید! در $I=bh^3/12$ ارتفاع به توان ۳ می‌رسد.', feedbackEn: 'That is linear scaling; $h$ is cubed in $I = bh^3/12$.' },
                { matchValue: 6, feedbackFa: 'دقت کنید: $2^3 = 2\\times 2\\times 2 = 8$ است، نه $2\\times 3 = 6$.', feedbackEn: 'Watch out: $2^3 = 8$, not $2\\times 3 = 6$.' },
              ],
              solutionFa: 'چون $I \\propto h^3$ است، با دو برابر شدن $h$ مقدار $I$ دقیقاً $2^3 = 8$ برابر می‌شود.',
              solutionEn: 'Since $I \\propto h^3$, doubling $h$ multiplies $I$ by $2^3 = 8$.',
              solutionLatex: '\\dfrac{I_2}{I_1} = \\left(\\dfrac{2h_1}{h_1}\\right)^3 = 8',
            },
            {
              id: 'iw_a1_s2',
              promptFa: 'گام ۲: مقدار $\\log_{10}(1000)$ چقدر است؟',
              promptEn: 'Step 2: What is $\\log_{10}(1000)$?',
              inputType: 'number',
              unit: '',
              expectedNumber: 3,
              tolerance: 0.01,
              hintFa: '$10$ به چه توانی برسد تا $1000$ شود؟',
              hintEn: 'What power of $10$ equals $1000$?',
              simplerExampleFa: '$\\log_{10}(100) = 2$ زیرا $10^2 = 100$.',
              simplerExampleEn: '$\\log_{10}(100) = 2$ because $10^2 = 100$.',
              deeperNoteFa: 'هر سه صفر در مقیاس اعشاری معادل ۳ دهه در نمودار نیمه‌لگاریتمی است.',
              deeperNoteEn: 'Each factor of $1000$ corresponds to 3 full log decades.',
              remedialNoteFa: '$1000 = 10^3 \\implies \\log_{10}(1000) = 3$.',
              remedialNoteEn: '$1000 = 10^3 \\implies \\log_{10}(1000) = 3$.',
              misconceptions: [
                { matchValue: 100, feedbackFa: 'لگاریتم تقسیم بر ۱۰ نیست؛ لگاریتم توان پایه ۱۰ است ($10^3 = 1000$).', feedbackEn: 'Log base 10 is the exponent, not division by 10.' },
              ],
              solutionFa: 'زیرا $10^3 = 1000$، پس $\\log_{10}(1000) = 3$.',
              solutionEn: 'Because $10^3 = 1000$, $\\log_{10}(1000) = 3$.',
              solutionLatex: '\\log_{10}(10^3) = 3',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_openstax_precalc', 'bib_stewart_9e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac03',
          lessonId: 'f3_classification',
          labelFa: 'طبقه‌بندی و منحنی دانه‌بندی خاک (fac03)',
          labelEn: 'Soil Classification & Gradation (fac03)',
          relationFa: 'استفاده مستقیم از مقیاس لگاریتمی $\\log_{10}$ برای رسم نمودار دانه‌بندی و شاخص‌های $C_u, C_c$.',
          relationEn: 'Direct application of $\\log_{10}$ scaling in soil gradation charts.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_seismology',
          labelFa: 'لرزه‌شناسی و مقیاس بزرگی زلزله (fac07)',
          labelEn: 'Seismology & Magnitude Scale (fac07)',
          relationFa: 'رابطه لگاریتمی بزرگی و انرژی آزادشده زلزله.',
          relationEn: 'Logarithmic relationship between earthquake magnitude and released energy.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_a1_1',
          category: 'formula',
          frontFa: 'رابطه تبدیل رادیکال به توان کسری چیست؟',
          frontEn: 'How do radicals convert to fractional exponents?',
          backFa: 'برای $a > 0$، $\\sqrt[n]{a^m} = a^{m/n}$. مثلاً $R_h^{2/3} = \\sqrt[3]{R_h^2}$.',
          backEn: 'For $a > 0$, $\\sqrt[n]{a^m} = a^{m/n}$.',
          latex: '\\sqrt[n]{a^m} = a^{m/n}',
        },
        {
          id: 'fc_a1_2',
          category: 'comparison',
          frontFa: 'تفاوت کاربردی $\\log_{10}$ و $\\ln$ در مهندسی عمران چیست؟',
          frontEn: 'When is $\\log_{10}$ vs $\\ln$ used in civil engineering?',
          backFa: '$\\log_{10}$ برای مقیاس‌های ده‌دهی (دانه‌بندی خاک، بزرگی زلزله، تحکیم $C_c$) و $\\ln$ برای معادلات نرخ پیوسته نمایی ($e^{-kt}$) به کار می‌رود.',
          backEn: '$\\log_{10}$ serves decade scales (soil gradation, earthquakes, $C_c$), while $\\ln$ serves continuous exponential rate equations.',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 9, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-A2: Equations, Inequalities, Trigonometry & Analytic Geometry
  // =========================================================================
  f12_a2: {
    subtopicId: 'f12_a2',
    facultyId: 'fac12',
    code: 'MATH-A2',
    titleFa: 'معادلات، نامعادلات، مثلثات و هندسه تحلیلی',
    titleEn: 'Equations, Inequalities, Trigonometry & Analytic Geometry',
    prerequisitesFa: ['تسلط بر جبر پایه، توان و لگاریتم (درس MATH-A1)'],
    prerequisitesEn: ['Foundational Algebra, Exponents & Logarithms (MATH-A1)'],
    learningObjectivesFa: [
      'حل دقیق معادلات خطی، درجه دوم و نامعادلات کنترلی طراحی (مانند شرط تنش مجاز $\\sigma \\le \\sigma_{\\text{allow}}$ و ضریب اطمینان $FS \\ge 1.5$).',
      'تبدیل بی‌خطای درجه و رادیان و به‌کارگیری نسبت‌های مثلثاتی، قانون سینوس‌ها و قانون کسینوس‌ها در تجزیه نیروها و نقشه‌برداری.',
      'استفاده از معادله خط، فاصله، دایره و سهمی در هندسه تحلیلی برای تحلیل قوس‌های راهسازی، دایره موهر و کابل‌های سهموی.',
    ],
    learningObjectivesEn: [
      'Solve linear, quadratic, and engineering design inequality checks (such as allowable stress and safety factor bounds).',
      'Convert cleanly between degrees and radians and apply trigonometric identities, Law of Sines, and Law of Cosines in statics and surveying.',
      'Use lines, distances, circles, and parabolas in analytic geometry for highway curves, Mohr circle geometry, and parabolic cables.',
    ],
    introductionFa:
      'مهندسی عمران سراسر هندسه، زاویه و نامعادله است. طراحی ایمن یک سازه تقریباً همیشه به شکل یک «نامعادله» بیان می‌شود: تقاضا باید کوچکتر یا مساوی ظرفیت باشد ($D \\le C$). از سوی دیگر، هیچ عضو مایل در خرپا، شیروانی، شیب خاک‌ریزی یا قوس جاده بدون مثلثات و هندسه تحلیلی قابل محاسبه نیست. این درس ارتباط مستقیم میان معادله درجه دوم، دایره، سهمی و نسبت‌های مثلثاتی را با استاتیک، راهسازی و نقشه‌برداری برقرار می‌کند.',
    introductionEn:
      'Civil engineering is built on geometry, angles, and inequalities. Safe structural design is always an inequality (Demand $\\le$ Capacity), and every inclined brace, slope, or highway curve depends on trigonometry and analytic geometry. This lesson links quadratics, lines, circles, parabolas, and trigonometric laws directly to statics, highways, and surveying.',
    conceptualExplanationFa: [
      '۱. معادلات درجه دوم و معنی فیزیکی دو ریشه: معادله $ax^2 + bx + c = 0$ ممکن است دو ریشه حقیقی داشته باشد (مثلاً محل صفر شدن لنگر یا عمق تار خنثی مقطع بتنی). مهندس پس از یافتن ریشه‌ها با فرمول دلتا، حتماً باید ریشه «دارای معنای فیزیکی» (مثلاً $x > 0$ داخل ارتفاع تیر) را انتخاب و ریشه غیرفیزیکی را حذف کند.',
      '۲. نامعادلات و قانون طلایی علامت: ضرب یا تقسیم دو طرف یک نامعادله در یک عدد «منفی»، جهت نامساوی را برعکس می‌کند. در کنترل‌های مهندسی، مجموعه جواب یک نامعادله معمولاً «بازه ایمن طراحی» را تعریف می‌کند.',
      '۳. درجه در برابر رادیان: دایره کامل $360^\\circ$ یا $2\\pi\\,\\text{rad}$ است. در نقشه‌برداری و نقشه ساختمانی معمولاً از درجه استفاده می‌شود، اما در کل حسابان (مشتق $\\sin x$)، دینامیک سازه ($\\omega_n$ بر حسب $\\text{rad/s}$) و طول قوس ($s = R\\theta$) استفاده از رادیان الزامی است.',
      '۴. هندسه تحلیلی دایره و سهمی در عمران: معادله دایره $(x-h)^2 + (y-k)^2 = R^2$ دقیقاً ساختار دایره موهر تنش و قوس افقی راه است؛ و معادله سهمی $y = ax^2 + bx + c$ پایه قوس‌های قائم جاده و نمودار لنگر خمشی تیر تحت بار گسترده یکنواخت است.',
    ],
    conceptualExplanationEn: [
      '1. Quadratic equations and physical root filtering: after computing roots via the quadratic formula, engineers must retain only roots within the valid physical domain (e.g., neutral axis depth $0 < c < d$).',
      '2. Inequalities represent engineering safety envelopes ($\\sigma \\le \\sigma_{\\text{allow}}$); remember that multiplying or dividing by a negative number reverses the inequality sign.',
      '3. Degrees vs. Radians: surveying plans use degrees, whereas calculus, angular frequency $\\omega$, and arc length $s = R\\theta$ strictly require radians.',
      '4. Analytic geometry of circles and parabolas underpins Mohr stress circles, circular horizontal highway curves, vertical parabolic road curves, and uniform-load bending moment diagrams.',
    ],
    definitions: [
      {
        termFa: 'ممیز معادله درجه دوم (Discriminant)',
        termEn: 'Quadratic Discriminant',
        defFa: 'مقدار $\\Delta = b^2 - 4ac$ که تعداد ریشه‌های حقیقی معادله $ax^2+bx+c=0$ را مشخص می‌کند ($\\Delta>0$ دو ریشه، $\\Delta=0$ یک ریشه مضاعف، $\\Delta<0$ بدون ریشه حقیقی).',
        defEn: 'Quantity $\\Delta = b^2 - 4ac$ determining real root count ($\\Delta>0$: two, $\\Delta=0$: one repeated, $\\Delta<0$: complex).',
      },
      {
        termFa: 'رادیان (Radian)',
        termEn: 'Radian',
        defFa: 'زاویه مرکزی مقابل کمانی به طول برابر با شعاع دایره: $1\\,\\text{rad} = \\dfrac{180^\\circ}{\\pi} \\approx 57.2958^\\circ$.',
        defEn: 'Central angle subtending an arc equal to the radius: $1\\,\\text{rad} = 180^\\circ/\\pi \\approx 57.2958^\\circ$.',
      },
      {
        termFa: 'قانون کسینوس‌ها (Law of Cosines)',
        termEn: 'Law of Cosines',
        defFa: 'تعمیم قضیه فیثاغورس برای مثلث‌های غیرقائم‌الزاویه: $c^2 = a^2 + b^2 - 2ab\\cos C$.',
        defEn: 'Generalization of Pythagoras to oblique triangles: $c^2 = a^2 + b^2 - 2ab\\cos C$.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول کلی حل معادله درجه دوم',
        nameEn: 'Quadratic Formula',
        latex: 'x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a} \\qquad (a \\ne 0)',
        symbolsFa: '$a, b, c$ ضرایب حقیقی معادله $ax^2 + bx + c = 0$.',
        symbolsEn: '$a, b, c$ real coefficients of $ax^2 + bx + c = 0$.',
      },
      {
        nameFa: 'تبدیل درجه و رادیان و طول قوس دایره‌ای',
        nameEn: 'Degree-Radian Conversion & Circular Arc Length',
        latex: '\\theta_{\\text{rad}} = \\theta_{\\text{deg}} \\cdot \\dfrac{\\pi}{180}, \\qquad s = R\\,\\theta_{\\text{rad}}',
        symbolsFa: '$R$ شعاع قوس ($\\text{m}$)، $\\theta_{\\text{rad}}$ زاویه مرکزی بر حسب رادیان، $s$ طول قوس ($\\text{m}$).',
        symbolsEn: '$R$ curve radius ($\\text{m}$), $\\theta_{\\text{rad}}$ central angle in radians, $s$ arc length ($\\text{m}$).',
      },
      {
        nameFa: 'اتحادهای کلیدی مثلثاتی و قانون کسینوس‌ها',
        nameEn: 'Key Trig Identities & Law of Cosines',
        latex: '\\sin^2\\theta + \\cos^2\\theta = 1, \\quad \\sin(2\\theta) = 2\\sin\\theta\\cos\\theta, \\quad c^2 = a^2 + b^2 - 2ab\\cos C',
        symbolsFa: '$\\theta$ زاویه دلخواه، $a, b, c$ اضلاع مثلث و $C$ زاویه مقابل ضلع $c$.',
        symbolsEn: '$\\theta$ angle, $a,b,c$ triangle side lengths, $C$ angle opposite $c$.',
      },
      {
        nameFa: 'معادله خط، فاصله دو نقطه و دایره در صفحه',
        nameEn: 'Line, Distance & Circle Equations',
        latex: 'm = \\dfrac{y_2 - y_1}{x_2 - x_1}, \\quad d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2}, \\quad (x-h)^2 + (y-k)^2 = R^2',
        symbolsFa: '$m$ شیب خط (در راهسازی: درصد شیب $G = 100m$)، $(h,k)$ مرکز دایره و $R$ شعاع آن.',
        symbolsEn: '$m$ line slope, $d$ Euclidean distance, $(h,k)$ circle center, $R$ radius.',
      },
    ],
    units: [
      {
        quantityFa: 'زاویه صفحه‌ای ($\\theta$)',
        quantityEn: 'Plane angle',
        siUnit: 'rad (یا درجه °)',
        noteFa: 'رادیان یکای بی‌بعد SI است ($\\text{m/m}$) و در فرمول‌های تحلیلی مانند $s=R\\theta$ الزامی است.',
        noteEn: 'Radian is the SI dimensionless angle unit required in $s = R\\theta$.',
      },
      {
        quantityFa: 'شیب طولی مسیر ($m$ یا $G$)',
        quantityEn: 'Longitudinal grade',
        siUnit: 'm/m یا %',
        noteFa: 'شیب $6\\%$ یعنی به ازای هر $100\\,\\text{m}$ حرکت افقی، $6\\,\\text{m}$ تغییر ارتفاع داریم ($m = 0.06$).',
        noteEn: 'A $6\\%$ grade equals $m = 0.06\\,\\text{m/m}$.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه طول قوس افقی راه و وتر آن با مثلثات (داده آموزشی فرضی)',
      titleEn: 'Horizontal Circular Highway Curve Length & Long Chord (Hypothetical Data)',
      givenFa:
        'در طراحی یک قوس افقی دایره‌ای راه (داده آموزشی فرضی)، شعاع قوس $R = 300\\,\\text{m}$ و زاویه انحراف مسیر $\\Delta = 36^\\circ$ است. (الف) طول قوس $L$، (ب) طول وتر بلند $C = 2R\\sin(\\Delta/2)$ و (پ) طول مماس $T = R\\tan(\\Delta/2)$ را محاسبه کنید.',
      givenEn:
        'For a circular highway curve (hypothetical data) with radius $R = 300\\,\\text{m}$ and deflection angle $\\Delta = 36^\\circ$, find arc length $L$, long chord $C$, and tangent length $T$.',
      steps: [
        {
          fa: 'گام ۱ — تبدیل زاویه مرکزی از درجه به رادیان برای فرمول طول قوس:',
          en: 'Step 1 — Convert $\\Delta$ from degrees to radians:',
          latex: '\\Delta_{\\text{rad}} = 36 \\times \\dfrac{\\pi}{180} = \\dfrac{\\pi}{5} \\approx 0.62832\\,\\text{rad}',
        },
        {
          fa: 'گام ۲ — محاسبه طول قوس $L = R\\,\\Delta_{\\text{rad}}$:',
          en: 'Step 2 — Compute arc length:',
          latex: 'L = 300 \\times 0.62832 \\approx 188.50\\,\\text{m}',
        },
        {
          fa: 'گام ۳ — محاسبه وتر بلند و طول مماس با $\\Delta/2 = 18^\\circ$:',
          en: 'Step 3 — Compute long chord and tangent with $\\Delta/2 = 18^\\circ$:',
          latex: 'C = 2(300)\\sin(18^\\circ) \\approx 600(0.30902) \\approx 185.41\\,\\text{m}, \\quad T = 300\\tan(18^\\circ) \\approx 97.48\\,\\text{m}',
        },
      ],
      answerFa: 'طول قوس $L = 188.50\\,\\text{m}$، وتر بلند $C = 185.41\\,\\text{m}$ و مماس $T = 97.48\\,\\text{m}$ (دقت کنید $C < L$ که از نظر هندسی کاملاً منطقی است).',
      answerEn: '$L = 188.50\\,\\text{m}$, $C = 185.41\\,\\text{m}$, $T = 97.48\\,\\text{m}$ ($C < L$ as geometrically expected).',
    },
    diagramType: 'math_a_trig_vectors',
    diagramCaptionFa:
      'شکل A2: مثلث تجزیه نیروهای مایل در استاتیک ($F_x = F\\cos\\theta$, $F_y = F\\sin\\theta$) و هندسه دایره و قوس.',
    diagramCaptionEn:
      'Fig. A2: Force resolution trigonometry ($F_x = F\\cos\\theta$, $F_y = F\\sin\\theta$) and circular geometry.',
    commonMistakesFa: [
      'قرار دادن ماشین‌حساب در حالت RAD هنگام وارد کردن زاویه بر حسب درجه (یا برعکس)؛ رایج‌ترین خطای امتحانی در استاتیک و نقشه‌برداری!',
      'جا انداختن علامت منفی هنگام استفاده از زاویه نسبت به محور قائم به‌جای افق (که جای $\\sin$ و $\\cos$ را عوض می‌کند).',
      'فراموش کردن برعکس کردن جهت نامعادله پس از ضرب در عدد منفی.',
    ],
    commonMistakesEn: [
      'Leaving calculator in RAD mode when inputting degrees (or vice versa).',
      'Mixing up $\\sin$ and $\\cos$ when an angle is measured from the vertical rather than horizontal axis.',
      'Forgetting to flip an inequality sign when multiplying by a negative value.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در استاتیک (`fac01`) برای تجزیه نیروهای خرپا و شیب‌ها، در راهسازی (`fac04`) و نقشه‌برداری (`fac09`) برای قوس‌های افقی دایره‌ای و قوس‌های قائم سهموی، و در مقاومت مصالح برای دایره موهر تنش.',
      'نکته شهودی سریع: همیشه پس از محاسبه مؤلفه‌ها چک کنید که هر مؤلفه از اندازه کل نیرو کوچکتر یا مساوی باشد و $F_x^2 + F_y^2 = F^2$ برقرار باشد.',
    ],
    practicalNotesEn: [
      'Used directly in Statics (`fac01`), Highway Geometric Design (`fac04`), Route Surveying (`fac09`), and Mohr Circle stress transformations.',
      'Quick sanity check: ensure $|F_x| \\le F$, $|F_y| \\le F$, and $F_x^2 + F_y^2 = F^2$.',
    ],
    exercises: [
      {
        id: 'f12_a2_ex1',
        questionFa: 'در یک تیر بتنی، معادله تعادل عمق تار خنثی به صورت $c^2 + 12c - 160 = 0$ (بر حسب $\\text{cm}$، داده آموزشی فرضی) به دست آمده است. عمق فیزیکی $c$ را بیابید.',
        questionEn: 'Solve $c^2 + 12c - 160 = 0$ (cm, hypothetical) for the physically valid neutral axis depth $c > 0$.',
        solutionFa: 'به صورت $(c+20)(c-8)=0$ تجزیه می‌شود؛ پس $c = -20$ (غیرفیزیکی) یا $c = 8\\,\\text{cm}$ (قابل قبول).',
        solutionEn: 'Factoring gives $(c+20)(c-8)=0$, so the physical depth is $c = 8\\,\\text{cm}$.',
        solutionLatex: 'c = \\dfrac{-12 + \\sqrt{144 + 640}}{2} = \\dfrac{-12 + 28}{2} = 8\\,\\text{cm}',
      },
      {
        id: 'f12_a2_ex2',
        questionFa: 'دو نیروی $F_1 = 60\\,\\text{kN}$ و $F_2 = 80\\,\\text{kN}$ با زاویه $60^\\circ$ میان خود به یک گره وارد می‌شوند (داده آموزشی فرضی). اندازه برآیند $R$ را با قانون کسینوس‌ها بیابید.',
        questionEn: 'Two forces $F_1 = 60\\,\\text{kN}$ and $F_2 = 80\\,\\text{kN}$ act with an included angle of $60^\\circ$ (hypothetical). Find resultant magnitude $R$.',
        solutionFa: 'در متوازی‌الاضلاع نیروها، زاویه مقابل برآیند برابر $180^\\circ - 60^\\circ = 120^\\circ$ است (یا مستقیم: $R^2 = F_1^2 + F_2^2 + 2F_1F_2\\cos 60^\\circ = 3600 + 6400 + 4800 = 14800$). پس $R = \\sqrt{14800} \\approx 121.66\\,\\text{kN}$.',
        solutionEn: 'Using $R^2 = F_1^2 + F_2^2 + 2F_1 F_2\\cos 60^\\circ = 14800$, we get $R \\approx 121.66\\,\\text{kN}$.',
        solutionLatex: 'R = \\sqrt{60^2 + 80^2 + 2(60)(80)\\cos 60^\\circ} \\approx 121.66\\,\\text{kN}',
      },
    ],
    summaryFa:
      'با تسلط بر حل معادله درجه دوم و غربال ریشه فیزیکی، نامعادلات کنترلی، تبدیل درجه/رادیان، قانون کسینوس‌ها و معادلات دایره و سهمی، زبان هندسی طراحی راه، نقشه‌برداری و تحلیل نیروها را در اختیار دارید.',
    summaryEn:
      'Mastering quadratic physical root selection, safety inequalities, radian conversions, trig laws, and circle/parabola geometry equips you for surveying, highways, and statics.',
    references: [
      'OpenStax Precalculus 2e (2021) — Chapters 5, 7 & 10 (Trigonometry & Analytic Geometry) [Open Access]',
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Appendices B, C & D',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      physicalInterpretationFa:
        'در دنیای سازه و نقشه‌برداری، $\\cos\\theta$ سهم هم‌راستا (مؤلفه موازی) و $\\sin\\theta$ سهم عمودی (مؤلفه قائم) یک بردار یا شیب است؛ و دایره مکان هندسی همه نقاطی است که فاصله ثابتی از یک مرکز چرخش یا محور تنش متوسط دارند.',
      physicalInterpretationEn:
        'Cosine extracts the parallel projection and sine extracts the perpendicular projection; circles encode constant-radius loci in both highway arcs and Mohr stress circles.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح ۱ · مقدماتی',
          levelEn: 'Level 1 · Basic',
          standardBasisFa: 'نامعادله تنش مجاز (داده آموزشی فرضی)',
          standardBasisEn: 'Allowable Stress Inequality (Hypothetical)',
          titleFa: 'تعیین کمینه مساحت مقطع کششی با نامعادله',
          titleEn: 'Minimum Tension Member Area via Inequality',
          givenFa: 'میله کششی تحت بار $P = 180\\,\\text{kN}$ و تنش مجاز $\\sigma_{\\text{allow}} = 150\\,\\text{MPa}$ است. کمینه مساحت $A$ را بیابید.',
          givenEn: 'Find minimum area $A$ for tension load $P = 180\\,\\text{kN}$ and $\\sigma_{\\text{allow}} = 150\\,\\text{MPa}$.',
          assumptionsFa: ['تنش یکنواخت $\\sigma = P/A$', '$1\\,\\text{MPa} = 1\\,\\text{N/mm}^2$'],
          assumptionsEn: ['Uniform stress $\\sigma = P/A$'],
          steps: [
            { fa: 'نوشتن نامعادله ایمنی:', en: 'Write safety inequality:', latex: '\\dfrac{P}{A} \\le \\sigma_{\\text{allow}} \\implies A \\ge \\dfrac{P}{\\sigma_{\\text{allow}}}' },
            { fa: 'جایگذاری با واحد یکسان ($180\\,\\text{kN} = 180{,}000\\,\\text{N}$):', en: 'Substitute consistent units:', latex: 'A \\ge \\dfrac{180{,}000\\,\\text{N}}{150\\,\\text{N/mm}^2} = 1200\\,\\text{mm}^2' },
          ],
          answerFa: 'کمینه مساحت ایمن $A \\ge 1200\\,\\text{mm}^2$ ($12\\,\\text{cm}^2$).',
          answerEn: 'Minimum safe area $A \\ge 1200\\,\\text{mm}^2$.',
        },
      ],
      tieredExercises: [
        {
          id: 'te_a2_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'زاویه $45^\\circ$ بر حسب رادیان کدام است؟',
          questionEn: 'What is $45^\\circ$ in radians?',
          optionsFa: ['$\\pi/6$', '$\\pi/4$', '$\\pi/3$', '$\\pi/2$'],
          optionsEn: ['$\\pi/6$', '$\\pi/4$', '$\\pi/3$', '$\\pi/2$'],
          correctIndex: 1,
          solutionFa: '$45 \\times \\pi/180 = \\pi/4 \\approx 0.7854\\,\\text{rad}$.',
          solutionEn: '$45 \\times \\pi/180 = \\pi/4$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_a2_trig',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تجزیه نیروی مهاربند مایل',
          titleEn: 'Interactive Walkthrough: Inclined Brace Resolution',
          contextFa: 'مهاربندی با زاویه $30^\\circ$ نسبت به افق نیروی کششی $200\\,\\text{kN}$ تحمل می‌کند (داده آموزشی فرضی).',
          contextEn: 'An inclined brace at $30^\\circ$ above horizontal carries $200\\,\\text{kN}$ tension (hypothetical).',
          steps: [
            {
              id: 'iw_a2_s1',
              promptFa: 'مؤلفه قائم $F_y = F\\sin(30^\\circ)$ چقدر است؟ (بر حسب $\\text{kN}$)',
              promptEn: 'What is vertical component $F_y = F\\sin(30^\\circ)$ in kN?',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 100,
              tolerance: 0.5,
              hintFa: '$\\sin(30^\\circ) = 0.5$.',
              hintEn: '$\\sin(30^\\circ) = 0.5$.',
              simplerExampleFa: 'برای زاویه $30^\\circ$ ضلع مقابل همیشه نصف وتر است.',
              simplerExampleEn: 'At $30^\\circ$, the opposite side is half the hypotenuse.',
              deeperNoteFa: 'این مؤلفه قائم مستقیماً به ستون مجاور به صورت نیروی محوری منتقل می‌شود.',
              deeperNoteEn: 'This vertical component transfers directly as axial load into the adjacent column.',
              remedialNoteFa: '$200 \\times 0.5 = 100\\,\\text{kN}$.',
              remedialNoteEn: '$200 \\times 0.5 = 100\\,\\text{kN}$.',
              misconceptions: [
                { matchRange: [170, 176], feedbackFa: 'مقدار $173.2\\,\\text{kN}$ مؤلفه افقی ($\\cos 30^\\circ$) است، نه مؤلفه قائم!', feedbackEn: '$173.2\\,\\text{kN}$ is the horizontal component ($\\cos 30^\\circ$), not vertical!' },
              ],
              solutionFa: '$F_y = 200 \\sin(30^\\circ) = 100\\,\\text{kN}$.',
              solutionEn: '$F_y = 200\\sin(30^\\circ) = 100\\,\\text{kN}$.',
              solutionLatex: 'F_y = 200 \\times 0.5 = 100\\,\\text{kN}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_openstax_precalc', 'bib_stewart_9e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_statics_basics',
          labelFa: 'مبانی استاتیک و تجزیه نیرو (fac01)',
          labelEn: 'Statics Basics & Forces (fac01)',
          relationFa: 'تجزیه مثلثاتی نیروها در تعادل خرپاها و تکیه‌گاه‌های مایل.',
          relationEn: 'Trigonometric force resolution in trusses and inclined supports.',
          direction: 'application',
        },
        {
          facultyId: 'fac04',
          lessonId: 'f4_curves',
          labelFa: 'قوس‌های افقی و قائم راه (fac04)',
          labelEn: 'Highway Horizontal & Vertical Curves (fac04)',
          relationFa: 'کاربرد مستقیم هندسه دایره و سهمی در طراحی مسیر.',
          relationEn: 'Direct application of circle and parabola geometry to highway alignment.',
          direction: 'application',
        },
        {
          facultyId: 'fac09',
          lessonId: 'f9_route',
          labelFa: 'نقشه‌برداری مسیر و پیاده‌سازی قوس (fac09)',
          labelEn: 'Route Surveying (fac09)',
          relationFa: 'محاسبه زاویه انحراف، وترها و مختصات نقاط قوس.',
          relationEn: 'Deflection angles, chords, and curve station coordinates.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_a2_1',
          category: 'formula',
          frontFa: 'رابطه طول قوس دایره‌ای چیست و واحد زاویه در آن چیست؟',
          frontEn: 'What is the circular arc length formula and its required angle unit?',
          backFa: '$s = R\\theta$ که در آن $\\theta$ حتماً باید بر حسب رادیان باشد.',
          backEn: '$s = R\\theta$ where $\\theta$ MUST be in radians.',
          latex: 's = R\\,\\theta_{\\text{rad}}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 9, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-A3: Vectors, Coordinate Systems & Function Concepts
  // =========================================================================
  f12_a3: {
    subtopicId: 'f12_a3',
    facultyId: 'fac12',
    code: 'MATH-A3',
    titleFa: 'بردارها، دستگاه مختصات و مفهوم تابع و نمودار',
    titleEn: 'Vectors, Coordinate Systems & Function Concepts',
    prerequisitesFa: ['تسلط بر مثلثات و هندسه تحلیلی پایه (درس MATH-A2)'],
    prerequisitesEn: ['Trigonometry & Analytic Geometry (MATH-A2)'],
    learningObjectivesFa: [
      'نمایش بردارهای نیرو، جابه‌جایی و مکان در دستگاه دکارتی دوبعدی و سه‌بعدی و محاسبه اندازه و بردار یکه.',
      'کاربرد ضرب داخلی ($\\mathbf{a}\\cdot\\mathbf{b}$) برای یافتن زاویه و تصویر نیرو و ضرب خارجی ($\\mathbf{r}\\times\\mathbf{F}$) برای محاسبه لنگر سه‌بعدی.',
      'درک دقیق مفهوم تابع، دامنه، برد، توابع تکه‌ضابطه‌ای (مانند منحنی تنش-کرنش مصالح) و خواندن فیزیکی نمودارها.',
    ],
    learningObjectivesEn: [
      'Represent 2D/3D force and position vectors in Cartesian coordinates and compute magnitudes and unit vectors.',
      'Apply dot products for angles/projections and cross products ($\\mathbf{r}\\times\\mathbf{F}$) for 3D moments.',
      'Understand functions, domain, range, piecewise models (stress-strain curves), and physical graph reading.',
    ],
    introductionFa:
      'در مهندسی عمران، بسیاری از کمیت‌ها تنها با یک عدد مشخص نمی‌شوند؛ یک نیروی $50\\,\\text{kN}$ اگر عمودی به پایین باشد یا افقی به راست، رفتار کاملاً متفاوتی در قاب ایجاد می‌کند. به همین دلیل «بردارها» زبان طبیعی فضا هستند. در کنار آن، «تابع» زبان توصیف روابط میان کمیت‌هاست: تنش به عنوان تابعی از کرنش $\\sigma(\\varepsilon)$، لنگر به عنوان تابعی از مکان $M(x)$، و دبی رودخانه به عنوان تابعی از زمان $Q(t)$.',
    introductionEn:
      'Many civil engineering quantities have both magnitude and direction—vectors are the native language of space. Alongside vectors, functions formalize input-output relationships: stress vs. strain $\\sigma(\\varepsilon)$, bending moment along a beam $M(x)$, and river discharge over time $Q(t)$.',
    conceptualExplanationFa: [
      '۱. بردار یکه ($\\hat{\\mathbf{u}}$) یعنی «جهت خالص»: اگر برداری را بر اندازه‌اش تقسیم کنیم، برداری با طول $1$ به دست می‌آید که فقط جهت را حمل می‌کند. در خرپاهای فضایی، نیروی کابل برابر حاصل‌ضرب اندازه کشش در بردار یکه امتداد کابل است: $\\mathbf{F} = F\\,\\hat{\\mathbf{u}}$.',
      '۲. ضرب داخلی (Dot Product) عدد اسکالر تولید می‌کند و ابزار سنجش تعامد ($\\mathbf{a}\\cdot\\mathbf{b} = 0$) و تصویر یک نیرو روی یک محور دلخواه است. همچنین کار انجام‌شده توسط نیرو برابر $W = \\mathbf{F}\\cdot\\mathbf{d}$ است.',
      '۳. ضرب خارجی (Cross Product) در فضای سه‌بعدی برداری عمود بر صفحه دو بردار اولیه می‌سازد و دقیقاً تعریف ریاضی گشتاور (لنگر) است: $\\mathbf{M} = \\mathbf{r}\\times\\mathbf{F}$. توجه کنید که ضرب خارجی خاصیت جابه‌جایی ندارد ($\\mathbf{r}\\times\\mathbf{F} = -\\mathbf{F}\\times\\mathbf{r}$).',
      '۴. تابع و توابع تکه‌ضابطه‌ای در عمران: تابع ماشینی است که به هر ورودی مجاز در «دامنه»، دقیقاً یک خروجی در «برد» نسبت می‌دهد. بسیاری از قوانین مهندسی «تکه‌ضابطه‌ای» (Piecewise) هستند؛ برای مثال در فولاد ساختمانی، تا کرنش تسلیم رفتار خطی ($\\sigma = E\\varepsilon$) و پس از آن رفتار پلاستیک ($\\sigma = f_y$) است.',
    ],
    conceptualExplanationEn: [
      '1. Unit vectors capture pure direction: $\\hat{\\mathbf{u}} = \\mathbf{v}/\\|\\mathbf{v}\\|$. In 3D trusses and cables, $\\mathbf{F} = F\\,\\hat{\\mathbf{u}}$.',
      '2. The dot product yields a scalar measuring alignment, orthogonality ($\\mathbf{a}\\cdot\\mathbf{b}=0$), force projection, and mechanical work $W = \\mathbf{F}\\cdot\\mathbf{d}$.',
      '3. The 3D cross product produces a vector perpendicular to both inputs and directly defines moment $\\mathbf{M} = \\mathbf{r}\\times\\mathbf{F}$ (non-commutative).',
      '4. Piecewise functions naturally model real civil behavior, such as elastic-perfectly-plastic steel stress-strain curves or piecewise beam loading.',
    ],
    definitions: [
      {
        termFa: 'بردار یکه (Unit Vector)',
        termEn: 'Unit Vector',
        defFa: 'برداری با طول دقیقاً برابر $1$ که جهت خط اثر را مشخص می‌کند: $\\hat{\\mathbf{u}} = \\mathbf{v}/\\|\\mathbf{v}\\|$.',
        defEn: 'A vector of magnitude $1$ specifying pure direction: $\\hat{\\mathbf{u}} = \\mathbf{v}/\\|\\mathbf{v}\\|$.',
      },
      {
        termFa: 'دامنه و برد تابع (Domain & Range)',
        termEn: 'Domain & Range of a Function',
        defFa: 'دامنه مجموعه تمام ورودی‌های مجاز (ریاضی و فیزیکی) تابع، و برد مجموعه تمام خروجی‌های حاصل است.',
        defEn: 'The domain is the set of valid inputs; the range is the set of resulting outputs.',
      },
      {
        termFa: 'تابع تکه‌ضابطه‌ای (Piecewise Function)',
        termEn: 'Piecewise Function',
        defFa: 'تابعی که در بازه‌های مختلف دامنه، با ضابطه‌های ریاضی متفاوت تعریف می‌شود (مانند نمودار لنگر تیر با بار متمرکز یا منحنی تنش-کرنش).',
        defEn: 'A function defined by different formulas over distinct sub-intervals of its domain.',
      },
    ],
    formulas: [
      {
        nameFa: 'اندازه بردار و بردار یکه در فضا',
        nameEn: '3D Vector Magnitude & Unit Vector',
        latex: '\\|\\mathbf{v}\\| = \\sqrt{v_x^2 + v_y^2 + v_z^2}, \\qquad \\hat{\\mathbf{u}} = \\dfrac{\\mathbf{v}}{\\|\\mathbf{v}\\|}',
        symbolsFa: '$v_x, v_y, v_z$ مؤلفه‌های دکارتی بردار $\\mathbf{v}$.',
        symbolsEn: '$v_x, v_y, v_z$ Cartesian components of $\\mathbf{v}$.',
      },
      {
        nameFa: 'ضرب داخلی و تصویر بردار',
        nameEn: 'Dot Product & Scalar Projection',
        latex: '\\mathbf{a}\\cdot\\mathbf{b} = a_x b_x + a_y b_y + a_z b_z = \\|\\mathbf{a}\\|\\|\\mathbf{b}\\|\\cos\\theta, \\qquad \\text{comp}_{\\mathbf{b}}\\mathbf{a} = \\dfrac{\\mathbf{a}\\cdot\\mathbf{b}}{\\|\\mathbf{b}\\|}',
        symbolsFa: '$\\theta$ زاویه بین دو بردار $\\mathbf{a}$ و $\\mathbf{b}$.',
        symbolsEn: '$\\theta$ angle between $\\mathbf{a}$ and $\\mathbf{b}$.',
      },
      {
        nameFa: 'ضرب خارجی (فرمول دترمینانی لنگر سه‌بعدی)',
        nameEn: 'Cross Product (3D Moment Determinant)',
        latex: '\\mathbf{M}_O = \\mathbf{r} \\times \\mathbf{F} = \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ r_x & r_y & r_z \\\\ F_x & F_y & F_z \\end{vmatrix}',
        symbolsFa: '$\\mathbf{r}$ بردار مکان از نقطه مرجع $O$ به نقطه اثر نیرو، $\\mathbf{F}$ بردار نیرو.',
        symbolsEn: '$\\mathbf{r}$ position vector from $O$ to force point, $\\mathbf{F}$ force vector.',
      },
    ],
    units: [
      {
        quantityFa: 'بردار یکه ($\\hat{\\mathbf{u}}$)',
        quantityEn: 'Unit vector',
        siUnit: 'بی‌بعد (1)',
        noteFa: 'واحد طول در صورت و مخرج ساده می‌شود؛ بنابراین بردار یکه بی‌بعد است.',
        noteEn: 'Length units cancel between numerator and denominator.',
      },
      {
        quantityFa: 'لنگر سه‌بعدی ($\\mathbf{r}\\times\\mathbf{F}$)',
        quantityEn: '3D Moment',
        siUnit: 'kN·m یا N·m',
        noteFa: 'حاصل‌ضرب واحد طول ($\\text{m}$) در واحد نیرو ($\\text{kN}$).',
        noteEn: 'Product of length ($\\text{m}$) and force ($\\text{kN}$).',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه بردار نیروی کابل سه‌بعدی و لنگر آن نسبت به پایه دکل (داده آموزشی فرضی)',
      titleEn: '3D Cable Force Vector & Base Moment (Hypothetical Data)',
      givenFa:
        'کابلی از نقطه $A(0, 0, 6)\\,\\text{m}$ روی یک دکل به مهار زمینی $B(2, 3, 0)\\,\\text{m}$ بسته شده و کشش آن $T = 14\\,\\text{kN}$ است (داده آموزشی فرضی). بردار نیروی $\\mathbf{T}$ و لنگر آن نسبت به مبدأ $O(0,0,0)$ را بیابید.',
      givenEn:
        'A cable runs from $A(0,0,6)\\,\\text{m}$ to $B(2,3,0)\\,\\text{m}$ with tension $T = 14\\,\\text{kN}$ (hypothetical). Find $\\mathbf{T}$ and moment $\\mathbf{M}_O = \\mathbf{r}_{OA}\\times\\mathbf{T}$.',
      steps: [
        {
          fa: 'گام ۱ — بردار مکان از $A$ به $B$ و طول کابل:',
          en: 'Step 1 — Position vector from $A$ to $B$ and cable length:',
          latex: '\\mathbf{r}_{AB} = (2, 3, -6)\\,\\text{m}, \\quad \\|\\mathbf{r}_{AB}\\| = \\sqrt{2^2 + 3^2 + (-6)^2} = \\sqrt{49} = 7\\,\\text{m}',
        },
        {
          fa: 'گام ۲ — بردار یکه و بردار نیروی کششی کابل:',
          en: 'Step 2 — Unit vector and tension vector:',
          latex: '\\hat{\\mathbf{u}}_{AB} = \\left(\\dfrac{2}{7}, \\dfrac{3}{7}, -\\dfrac{6}{7}\\right) \\implies \\mathbf{T} = 14\\,\\hat{\\mathbf{u}}_{AB} = (4, 6, -12)\\,\\text{kN}',
        },
        {
          fa: 'گام ۳ — لنگر نسبت به پایه $O$ با $\\mathbf{r}_{OA} = (0, 0, 6)\\,\\text{m}$:',
          en: 'Step 3 — Moment about origin $O$:',
          latex: '\\mathbf{M}_O = \\mathbf{r}_{OA} \\times \\mathbf{T} = \\begin{vmatrix} \\mathbf{i} & \\mathbf{j} & \\mathbf{k} \\\\ 0 & 0 & 6 \\\\ 4 & 6 & -12 \\end{vmatrix} = (-36, 24, 0)\\,\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'بردار نیرو $\\mathbf{T} = 4\\mathbf{i} + 6\\mathbf{j} - 12\\mathbf{k}\\,\\text{kN}$ و لنگر پایه $\\mathbf{M}_O = -36\\mathbf{i} + 24\\mathbf{j}\\,\\text{kN}\\cdot\\text{m}$ است (پیچش حول محور قائم $z$ صفر است ✓).',
      answerEn: '$\\mathbf{T} = (4, 6, -12)\\,\\text{kN}$ and $\\mathbf{M}_O = (-36, 24, 0)\\,\\text{kN}\\cdot\\text{m}$.',
    },
    diagramType: 'math_a_functions_units',
    diagramCaptionFa:
      'شکل A3: نمایش تابع تکه‌ضابطه‌ای تنش-کرنش مصالح (دامنه الاستیک و پلاستیک) و ساختار دستگاه مختصات.',
    diagramCaptionEn:
      'Fig. A3: Piecewise stress-strain function (elastic & plastic domains) and coordinate structure.',
    commonMistakesFa: [
      'جابه‌جا نوشتن ترتیب $\\mathbf{r}$ و $\\mathbf{F}$ در ضرب خارجی: نوشتن $\\mathbf{F}\\times\\mathbf{r}$ تمام علامت‌های لنگر را قرینه می‌کند.',
      'اشتباه گرفتن بردار مکان $A$ به $B$ ($B - A$) با $B$ به $A$ ($A - B$).',
      'فراموش کردن محدودیت دامنه فیزیکی تابع (مثلاً محاسبه کرنش منفی در فرمولی که فقط برای کشش معتبر است).',
    ],
    commonMistakesEn: [
      'Swapping $\\mathbf{r}$ and $\\mathbf{F}$ in cross products, flipping every moment sign.',
      'Computing $A - B$ instead of $B - A$ for the vector directed from $A$ to $B$.',
      'Applying a formula outside its physical domain of validity.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در استاتیک سه‌بعدی (`fac01`)، تحلیل سازه‌های فضایی و دکل‌ها (`fac02`)، مدل‌سازی منحنی تنش-کرنش فولاد و بتن (`fac05` و `fac06`) و تعریف هیدروگراف‌های سیلاب (`fac08`).',
      'نکته کنترلی: در محاسبه ضرب خارجی، همیشه بررسی کنید که $\\mathbf{M}_O \\cdot \\mathbf{r} = 0$ و $\\mathbf{M}_O \\cdot \\mathbf{F} = 0$ باشد؛ اگر ضرب داخلی صفر نشود، حتماً خطای حسابی در دترمینان رخ داده است!',
    ],
    practicalNotesEn: [
      'Directly used in 3D Statics (`fac01`), space frames (`fac02`), steel/concrete material laws (`fac05`/`fac06`), and flood hydrographs (`fac08`).',
      'Instant cross-product audit: verify $\\mathbf{M}_O \\cdot \\mathbf{r} = 0$ and $\\mathbf{M}_O \\cdot \\mathbf{F} = 0$.',
    ],
    exercises: [
      {
        id: 'f12_a3_ex1',
        questionFa: 'زاویه بین دو بردار $\\mathbf{a} = (3, 4, 0)$ و $\\mathbf{b} = (0, 5, 0)$ را با ضرب داخلی بیابید.',
        questionEn: 'Find the angle between $\\mathbf{a} = (3, 4, 0)$ and $\\mathbf{b} = (0, 5, 0)$ using the dot product.',
        solutionFa: '$\\mathbf{a}\\cdot\\mathbf{b} = 20$، $\\|\\mathbf{a}\\|=5$، $\\|\\mathbf{b}\\|=5$. بنابراین $\\cos\\theta = 20/25 = 0.8 \\implies \\theta \\approx 36.87^\\circ$.',
        solutionEn: '$\\cos\\theta = 20/(5\\times 5) = 0.8 \\implies \\theta \\approx 36.87^\\circ$.',
        solutionLatex: '\\theta = \\arccos(0.8) \\approx 36.87^\\circ',
      },
      {
        id: 'f12_a3_ex2',
        questionFa: 'تابع تکه‌ضابطه‌ای تنش-کرنش فولاد ایده‌آل با $E = 200{,}000\\,\\text{MPa}$ و $f_y = 240\\,\\text{MPa}$ را بنویسید و تنش را در $\\varepsilon = 0.0008$ و $\\varepsilon = 0.0020$ بیابید (داده آموزشی فرضی).',
        questionEn: 'Write the elastic-plastic piecewise stress-strain function for $E = 200{,}000\\,\\text{MPa}$, $f_y = 240\\,\\text{MPa}$ (hypothetical) and evaluate at $\\varepsilon = 0.0008$ and $0.0020$.',
        solutionFa: 'کرنش تسلیم $\\varepsilon_y = f_y/E = 240/200000 = 0.0012$ است. در $\\varepsilon = 0.0008 < 0.0012$ داریم $\\sigma = 160\\,\\text{MPa}$؛ و در $\\varepsilon = 0.0020 \\ge 0.0012$ داریم $\\sigma = 240\\,\\text{MPa}$.',
        solutionEn: 'Yield strain is $\\varepsilon_y = 0.0012$. At $0.0008$, $\\sigma = 160\\,\\text{MPa}$; at $0.0020$, $\\sigma = 240\\,\\text{MPa}$.',
        solutionLatex: '\\sigma(\\varepsilon) = \\begin{cases} 200{,}000\\,\\varepsilon & 0 \\le \\varepsilon < 0.0012 \\\\ 240 & \\varepsilon \\ge 0.0012 \\end{cases}',
      },
    ],
    summaryFa:
      'بردارها، ضرب داخلی و ضرب خارجی ابزار هندسی فضا هستند و توابع (به‌ویژه توابع تکه‌ضابطه‌ای) زبان توصیف رفتار مصالح و سازه‌ها. این مفاهیم مستقیماً در جبر خطی، حسابان و استاتیک به کار می‌آیند.',
    summaryEn:
      'Vectors, dot/cross products, and piecewise functions form the geometric and functional core linking prerequisites to Statics, Calculus, and Linear Algebra.',
    references: [
      'OpenStax Precalculus 2e (2021) — Chapters 1 & 8 (Functions & Vectors) [Open Access]',
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 12 (Vectors)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      physicalInterpretationFa:
        'ضرب داخلی می‌پرسد «چقدر از این دو بردار هم‌جهت‌اند؟» و ضرب خارجی می‌پرسد «این نیرو با چه شدت و حول کدام محور جسم را می‌چرخاند؟».',
      physicalInterpretationEn:
        'Dot product asks "how aligned are two vectors?", while cross product asks "how strongly and about which axis does this force twist the body?".',
      tieredExercises: [
        {
          id: 'te_a3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'اگر برای دو بردار غیرصفر داشته باشیم $\\mathbf{a}\\cdot\\mathbf{b} = 0$، آن دو بردار چه وضعیتی دارند؟',
          questionEn: 'If $\\mathbf{a}\\cdot\\mathbf{b} = 0$ for nonzero vectors, how are they oriented?',
          optionsFa: ['هم‌جهت هستند', 'عمود بر هم (متعامد) هستند', 'موازی و خلاف جهت‌اند', 'طول برابری دارند'],
          optionsEn: ['Parallel same direction', 'Orthogonal (perpendicular)', 'Antiparallel', 'Equal magnitude'],
          correctIndex: 1,
          solutionFa: 'چون $\\cos 90^\\circ = 0$، صفر بودن ضرب داخلی شرط لازم و کافی تعامد دو بردار غیرصفر است.',
          solutionEn: 'Because $\\cos 90^\\circ = 0$, a zero dot product means orthogonality.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_a3_vec',
          level: 'basic',
          titleFa: 'تمرین تعاملی: اندازه بردار و ضرب داخلی',
          titleEn: 'Interactive Walkthrough: Vector Magnitude & Dot Product',
          contextFa: 'بردار نیروی $\\mathbf{F} = (3, 4, 0)\\,\\text{kN}$ و بردار جابه‌جایی $\\mathbf{d} = (2, 1, 0)\\,\\text{m}$ داده شده است (داده آموزشی فرضی).',
          contextEn: 'Given force $\\mathbf{F} = (3, 4, 0)\\,\\text{kN}$ and displacement $\\mathbf{d} = (2, 1, 0)\\,\\text{m}$ (hypothetical).',
          steps: [
            {
              id: 'iw_a3_s1',
              promptFa: 'کار انجام‌شده $W = \\mathbf{F}\\cdot\\mathbf{d}$ چقدر است؟ (بر حسب $\\text{kN}\\cdot\\text{m}$)',
              promptEn: 'What is work $W = \\mathbf{F}\\cdot\\mathbf{d}$ in kN·m?',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 10,
              tolerance: 0.05,
              hintFa: '$F_x d_x + F_y d_y = 3(2) + 4(1)$.',
              hintEn: 'Compute $F_x d_x + F_y d_y = 3(2) + 4(1)$.',
              simplerExampleFa: 'ضرب داخلی مؤلفه‌های همنام را در هم ضرب و جمع می‌کند.',
              simplerExampleEn: 'Multiply matching components and sum them.',
              deeperNoteFa: 'کار یک کمیت اسکالر با واحد ژول (یا کیلوجول = $\\text{kN}\\cdot\\text{m}$) است.',
              deeperNoteEn: 'Work is a scalar quantity in kJ ($= \\text{kN}\\cdot\\text{m}$).',
              remedialNoteFa: '$3\\times 2 + 4\\times 1 = 6 + 4 = 10$.',
              remedialNoteEn: '$3\\times 2 + 4\\times 1 = 10$.',
              misconceptions: [
                { matchValue: 15, feedbackFa: 'به نظر می‌رسد اندازه نیرو ($5$) را در مجموع مؤلفه‌ها ($3$) ضرب کردید؛ از فرمول $F_x d_x + F_y d_y$ استفاده کنید.', feedbackEn: 'Use component-wise multiplication $F_x d_x + F_y d_y$.' },
              ],
              solutionFa: '$W = 3(2) + 4(1) = 10\\,\\text{kN}\\cdot\\text{m} = 10\\,\\text{kJ}$.',
              solutionEn: '$W = 3(2) + 4(1) = 10\\,\\text{kJ}$.',
              solutionLatex: 'W = \\mathbf{F}\\cdot\\mathbf{d} = 3(2) + 4(1) = 10\\,\\text{kJ}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_openstax_precalc', 'bib_stewart_9e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_vectors',
          labelFa: 'بردارها و برآیند نیروها (fac01)',
          labelEn: 'Force Vectors (fac01)',
          relationFa: 'ادامه مستقیم بردارهای سه‌بعدی در تعادل استاتیکی.',
          relationEn: 'Direct continuation of 3D vectors in static equilibrium.',
          direction: 'application',
        },
        {
          facultyId: 'fac06',
          lessonId: 'f6_properties',
          labelFa: 'منحنی تنش-کرنش فولاد (fac06)',
          labelEn: 'Steel Stress-Strain Curve (fac06)',
          relationFa: 'مدل‌سازی تابع تکه‌ضابطه‌ای رفتار مصالح فولادی.',
          relationEn: 'Piecewise modeling of structural steel behavior.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_a3_1',
          category: 'definition',
          frontFa: 'رابطه لنگر سه‌بعدی نیرو حول نقطه $O$ چیست؟',
          frontEn: 'What is the 3D moment formula about point $O$?',
          backFa: '$\\mathbf{M}_O = \\mathbf{r}\\times\\mathbf{F}$ که $\\mathbf{r}$ از $O$ به نقطه اثر نیرو رسم می‌شود.',
          backEn: '$\\mathbf{M}_O = \\mathbf{r}\\times\\mathbf{F}$ with $\\mathbf{r}$ directed from $O$ to the force.',
          latex: '\\mathbf{M}_O = \\mathbf{r} \\times \\mathbf{F}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 9, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-A4: Unit Conversion, Scientific Notation, Dimensional Analysis & Estimation
  // =========================================================================
  f12_a4: {
    subtopicId: 'f12_a4',
    facultyId: 'fac12',
    code: 'MATH-A4',
    titleFa: 'تبدیل واحدها، نماد علمی، تحلیل ابعادی و تخمین مهندسی',
    titleEn: 'Unit Conversion, Scientific Notation, Dimensional Analysis & Estimation',
    prerequisitesFa: ['تسلط بر توان‌های ده و جبر پایه (درس MATH-A1)'],
    prerequisitesEn: ['Powers of 10 and foundational algebra (MATH-A1)'],
    learningObjectivesFa: [
      'انجام تبدیل واحدهای مرکب SI در عمران (مانند $\\text{MPa} \\leftrightarrow \\text{kN/m}^2$، $\\text{mm}^4 \\leftrightarrow \\text{m}^4$ و $\\text{kN}\\cdot\\text{m} \\leftrightarrow \\text{N}\\cdot\\text{mm}$) با روش زنجیره ضریب یک.',
      'کاربرد نماد علمی و ارقام بامعنی برای جلوگیری از خطای مقیاس در نرم‌افزارهای تحلیل سازه (ETABS/SAP2000).',
      'استفاده از همگنی ابعادی ($[M, L, T]$) برای کشف غلط بودن فرمول‌ها و ساخت اعداد بی‌بعد (مانند عدد رینولدز و فرود).',
      'توسعه حس «تخمین مرتبه بزرگی» (Back-of-the-Envelope Estimation) برای تشخیص سریع جواب‌های غیرمنطقی نرم‌افزار.',
    ],
    learningObjectivesEn: [
      'Convert compound civil SI units ($\\text{MPa} \\leftrightarrow \\text{kPa}$, $\\text{mm}^4 \\leftrightarrow \\text{m}^4$, $\\text{kN}\\cdot\\text{m} \\leftrightarrow \\text{N}\\cdot\\text{mm}$) cleanly using factor-label chains.',
      'Use scientific notation and significant figures to prevent scaling bugs in structural software.',
      'Apply dimensional homogeneity ($[M, L, T]$) to audit formulas and interpret dimensionless numbers (Reynolds, Froude).',
      'Build order-of-magnitude estimation habits to flag unreasonable software output immediately.',
    ],
    introductionFa:
      'یکی از پرهزینه‌ترین خطاها در تاریخ مهندسی، نه خطای معادله دیفرانسیل، بلکه خطای واحد بوده است! در طراحی روزمره عمران، طول تیر را به متر ($\\text{m}$)، عرض مقطع را به میلی‌متر ($\\text{mm}$)، لنگر را به کیلونیوتن‌متر ($\\text{kN}\\cdot\\text{m}$) و مقاومت بتن را به مگاپاسکال ($\\text{MPa}$) می‌دهند. اگر نتوانید با سرعت و اطمینان ۱۰۰٪ این واحدها را هم‌جنس کنید و پیش از اعتماد به نرم‌افزار، مرتبه بزرگی خیز یا تنش را در ذهن تخمین بزنید، همیشه در معرض خطای ضریب $1000$ یا $10^6$ خواهید بود.',
    introductionEn:
      'Unit mismatches are among the costliest mistakes in engineering practice. Civil projects routinely mix meters for spans, millimeters for cross-sections, kN·m for moments, and MPa for material strength. Mastering factor-label conversions, dimensional homogeneity, and order-of-magnitude estimation protects you from factor-of-1000 errors.',
    conceptualExplanationFa: [
      '۱. روش زنجیره ضریب یک (Factor-Label Method): هر تبدیل واحد در واقع ضرب کردن در عدد $1$ است! مثلاً چون $1\\,\\text{m} = 1000\\,\\text{mm}$، کسر $\\dfrac{1000\\,\\text{mm}}{1\\,\\text{m}} = 1$ است. برای واحدهای توان‌دار مانند ممان اینرسی، کل کسر به توان $4$ می‌رسد: $1\\,\\text{m}^4 = (10^3\\,\\text{mm})^4 = 10^{12}\\,\\text{mm}^4$.',
      '۲. کلید طلایی واحدهای سازه در SI: همواره به خاطر بسپارید که $1\\,\\text{MPa} = 1\\,\\text{N/mm}^2 = 1000\\,\\text{kPa} = 1000\\,\\text{kN/m}^2$ و $1\\,\\text{kN}\\cdot\\text{m} = 10^6\\,\\text{N}\\cdot\\text{mm}$. این دو تبدیل به تنهایی جلوی ۸۰٪ خطاهای طراحی بتن و فولاد را می‌گیرند.',
      '۳. اصل همگنی ابعادی: در هر معادله فیزیکی معتبر، بعد دو طرف تساوی و تمام جملاتی که با هم جمع یا تفریق می‌شوند باید دقیقاً یکسان باشد ($[L], [M], [T]$). اگر در فرمول خیز تیر $\\delta = \\dfrac{5wL^4}{384EI}$ توان $L$ را اشتباهاً $3$ بنویسید، تحلیل ابعادی فوراً مچ شما را می‌گیرد (خروجی بی‌بعد می‌شود نه متر!).',
      '۴. تخمین مرتبه بزرگی (Sanity Check): مهندس حرفه‌ای هرگز عددی را بدون پرسیدن «آیا این عدد از نظر فیزیکی ممکن است؟» نمی‌پذیرد. خیز یک تیر $6\\,\\text{m}$ معمولی در حدود چند میلی‌متر تا دو سانتی‌متر است؛ اگر خروجی محاسبه شما $250\\,\\text{m}$ یا $0.0001\\,\\text{mm}$ شد، بی‌شک خطای واحد رخ داده است.',
    ],
    conceptualExplanationEn: [
      '1. Factor-Label Method: multiply by unit ratios equal to 1, raising the entire ratio to the required power: $1\\,\\text{m}^4 = (10^3\\,\\text{mm})^4 = 10^{12}\\,\\text{mm}^4$.',
      '2. Golden Civil SI Shortcuts: $1\\,\\text{MPa} = 1\\,\\text{N/mm}^2 = 1000\\,\\text{kN/m}^2$ and $1\\,\\text{kN}\\cdot\\text{m} = 10^6\\,\\text{N}\\cdot\\text{mm}$.',
      '3. Dimensional Homogeneity: both sides and every summed term must carry identical $[M, L, T]$ dimensions; checking dimensions catches algebra typos immediately.',
      '4. Order-of-Magnitude Sanity Checks: a typical 6 m building beam deflects millimeters, not meters or micrometers.',
    ],
    definitions: [
      {
        termFa: 'همگنی ابعادی (Dimensional Homogeneity)',
        termEn: 'Dimensional Homogeneity',
        defFa: 'شرط ضروری صحت هر معادله فیزیکی: تمام جملات جمع‌شونده و دو طرف معادله باید بعد یکسان بر حسب ابعاد پایه ($M, L, T$) داشته باشند.',
        defEn: 'Requirement that all additive terms and both sides of a physical equation share identical base dimensions ($M, L, T$).',
      },
      {
        termFa: 'عدد بی‌بعد (Dimensionless Group)',
        termEn: 'Dimensionless Number',
        defFa: 'ترکیبی از پارامترهای فیزیکی که واحدهای آن کاملاً ساده می‌شوند؛ مانند عدد رینولدز $\\text{Re} = \\rho V D / \\mu$ و عدد فرود $\\text{Fr} = V/\\sqrt{gy}$.',
        defEn: 'A parameter combination whose units cancel completely, such as Reynolds number $\\text{Re}$ or Froude number $\\text{Fr}$.',
      },
      {
        termFa: 'تخمین مرتبه بزرگی (Order-of-Magnitude Estimation)',
        termEn: 'Order-of-Magnitude Estimation',
        defFa: 'محاسبه تقریبی سریع با اعداد رند (توان‌های ۱۰) برای ارزیابی معقول بودن پاسخ دقیق یا خروجی نرم‌افزار.',
        defEn: 'Rapid rounded calculation (powers of 10) to validate whether an exact or software result is physically plausible.',
      },
    ],
    formulas: [
      {
        nameFa: 'تبدیل‌های طلایی تنش، لنگر و اینرسی در سیستم SI',
        nameEn: 'Golden Civil SI Conversions',
        latex: '1\\,\\text{MPa} = 1\\,\\dfrac{\\text{N}}{\\text{mm}^2} = 10^3\\,\\dfrac{\\text{kN}}{\\text{m}^2}, \\quad 1\\,\\text{kN}\\cdot\\text{m} = 10^6\\,\\text{N}\\cdot\\text{mm}, \\quad 1\\,\\text{m}^4 = 10^{12}\\,\\text{mm}^4',
        symbolsFa: 'یکاهای استاندارد مهندسی سازه و ژئوتکنیک در دستگاه SI.',
        symbolsEn: 'Standard SI structural and geotechnical conversion identities.',
      },
      {
        nameFa: 'ممیزی ابعادی فرمول خیز تیر ساده',
        nameEn: 'Dimensional Audit of Beam Deflection',
        latex: '\\left[\\dfrac{5 w L^4}{384 E I}\\right] = \\dfrac{(\\text{N/m})\\,\\text{m}^4}{(\\text{N/m}^2)\\,\\text{m}^4} = \\text{m}',
        symbolsFa: '$w$ بار گسترده ($\\text{N/m}$)، $L$ دهانه ($\\text{m}$)، $E$ مدول الاستیسیته ($\\text{N/m}^2$)، $I$ ممان اینرسی ($\\text{m}^4$).',
        symbolsEn: '$w$ distributed load, $L$ span, $E$ elastic modulus, $I$ moment of inertia.',
      },
      {
        nameFa: 'اعداد بی‌بعد رینولدز و فرود در هیدرولیک',
        nameEn: 'Reynolds & Froude Dimensionless Numbers',
        latex: '\\text{Re} = \\dfrac{\\rho V D}{\\mu}, \\qquad \\text{Fr} = \\dfrac{V}{\\sqrt{g y}}',
        symbolsFa: '$\\rho$ چگالی ($\\text{kg/m}^3$)، $V$ سرعت ($\\text{m/s}$)، $D, y$ طول مشخصه ($\\text{m}$)، $\\mu$ لزجت دینامیکی ($\\text{Pa}\\cdot\\text{s}$)، $g$ شتاب ثقل ($\\text{m/s}^2$).',
        symbolsEn: '$\\rho$ density, $V$ velocity, $D,y$ characteristic length/depth, $\\mu$ dynamic viscosity, $g$ gravity.',
      },
    ],
    units: [
      {
        quantityFa: 'نیرو ($F$)',
        quantityEn: 'Force',
        siUnit: 'N = kg·m/s² (و kN = 10³ N)',
        noteFa: 'وزن جرمی معادل $100\\,\\text{kg}$ تقریباً برابر $1\\,\\text{kN}$ ($981\\,\\text{N}$) است.',
        noteEn: 'A $100\\,\\text{kg}$ mass weighs approximately $1\\,\\text{kN}$ ($981\\,\\text{N}$).',
      },
      {
        quantityFa: 'تنش و فشار ($\\sigma, p$)',
        quantityEn: 'Stress & Pressure',
        siUnit: 'Pa = N/m² (kPa, MPa, GPa)',
        noteFa: 'مدول الاستیسیته فولاد $E = 200\\,\\text{GPa} = 200{,}000\\,\\text{MPa} = 2\\times 10^8\\,\\text{kN/m}^2$.',
        noteEn: 'Steel $E = 200\\,\\text{GPa} = 200{,}000\\,\\text{MPa} = 2\\times 10^8\\,\\text{kPa}$.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه بی‌خطای خیز تیر فولادی با واحدهای مختلط (داده آموزشی فرضی)',
      titleEn: 'Error-Free Steel Beam Deflection with Mixed Units (Hypothetical Data)',
      givenFa:
        'تیر ساده‌ای با دهانه $L = 6\\,\\text{m}$ تحت بار گسترده $w = 16\\,\\text{kN/m}$ قرار دارد. مدول الاستیسیته $E = 200\\,\\text{GPa}$ و ممان اینرسی مقطع $I = 80\\times 10^6\\,\\text{mm}^4$ است (داده آموزشی فرضی). خیز وسط دهانه $\\delta = \\dfrac{5wL^4}{384EI}$ را بر حسب میلی‌متر محاسبه و اعتبارسنجی کنید.',
      givenEn:
        'A simply supported beam ($L=6\\,\\text{m}$, $w=16\\,\\text{kN/m}$, $E=200\\,\\text{GPa}$, $I=80\\times 10^6\\,\\text{mm}^4$, hypothetical) deflects by $\\delta = 5wL^4/(384EI)$. Compute $\\delta$ in mm.',
      steps: [
        {
          fa: 'گام ۱ — هم‌واحد کردن کل داده‌ها به دستگاه $(\\text{N}, \\text{mm})$:',
          en: 'Step 1 — Convert all inputs into $(\\text{N}, \\text{mm})$:',
          latex: 'w = 16\\,\\dfrac{\\text{kN}}{\\text{m}} = 16\\,\\dfrac{\\text{N}}{\\text{mm}}, \\quad L = 6000\\,\\text{mm}, \\quad E = 200{,}000\\,\\dfrac{\\text{N}}{\\text{mm}^2}',
        },
        {
          fa: 'گام ۲ — جایگذاری با نماد علمی برای جلوگیری از خطای صفرها:',
          en: 'Step 2 — Substitute using scientific notation:',
          latex: '\\delta = \\dfrac{5 \\times 16 \\times (6\\times 10^3)^4}{384 \\times (2\\times 10^5) \\times (8\\times 10^7)} = \\dfrac{80 \\times 1.296\\times 10^{15}}{6.144\\times 10^{15}}',
        },
        {
          fa: 'گام ۳ — ساده کردن توان‌های ۱۰ ($10^{15}$ از صورت و مخرج حذف می‌شود!):',
          en: 'Step 3 — Cancel $10^{15}$ cleanly:',
          latex: '\\delta = \\dfrac{103.68}{6.144} = 16.875\\,\\text{mm}',
        },
      ],
      answerFa: 'خیز وسط دهانه برابر $\\delta = 16.88\\,\\text{mm}$ است (نسبت $L/\\delta = 6000/16.88 \\approx 355$ که کاملاً نزدیک به محدوده معمول $L/360$ و از نظر مهندسی معقول است ✓).',
      answerEn: 'Midspan deflection is $\\delta = 16.88\\,\\text{mm}$ ($L/\\delta \\approx 355$, physically reasonable ✓).',
    },
    diagramType: 'math_a_functions_units',
    diagramCaptionFa:
      'شکل A4: پل تبدیل واحدهای مرکب SI ($\\text{N, mm, MPa} \\leftrightarrow \\text{kN, m, kPa}$) و همگنی ابعادی.',
    diagramCaptionEn:
      'Fig. A4: Compound SI unit conversion bridge and dimensional homogeneity check.',
    commonMistakesFa: [
      'نوشتن $1\\,\\text{m}^2 = 1000\\,\\text{mm}^2$ به‌جای $10^6\\,\\text{mm}^2$ (فراموش کردن به توان رساندن ضریب تبدیل).',
      'نوشتن $1\\,\\text{kN/m} = 1000\\,\\text{N/mm}$! دقت کنید هر دو صورت و مخرج در $1000$ ضرب می‌شوند و ساده می‌شوند: $1\\,\\text{kN/m} = 1\\,\\text{N/mm}$.',
      'اعتماد کورکورانه به عدد خروجی نرم‌افزار بدون کنترل نسبت $L/\\delta$ یا مرتبه بزرگی تنش.',
    ],
    commonMistakesEn: [
      'Forgetting to raise conversion factors to the area/volume/inertia power ($1\\,\\text{m}^4 = 10^{12}\\,\\text{mm}^4$, not $10^3\\,\\text{mm}^4$).',
      'Assuming $1\\,\\text{kN/m} = 1000\\,\\text{N/mm}$; in fact $1000\\,\\text{N} / 1000\\,\\text{mm} = 1\\,\\text{N/mm}$.',
      'Accepting software output without an order-of-magnitude sanity check.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در تک‌تک دروس عمران (`fac01` تا `fac11`)! به‌ویژه کنترل مدل‌های ETABS/SAP2000/PLAXIS، طراحی بتن و فولاد با واحدهای ترکیبی و مکانیک سیالات (اعداد بی‌بعد رینولدز و فرود).',
      'قاعده کاربردی کارگاهی: یک متر مکعب آب دقیقاً $1000\\,\\text{kg}$ جرم و حدود $9.81\\,\\text{kN}$ وزن دارد؛ یک متر مکعب بتن مسلح حدود $24\\text{–}25\\,\\text{kN}$ وزن دارد. این دو عدد مبنای عالی برای تخمین سرانگشتی وزن ساختمان هستند.',
    ],
    practicalNotesEn: [
      'Used across every single civil engineering faculty (`fac01`–`fac11`) and every software QA check.',
      'Field benchmark: $1\\,\\text{m}^3$ of water weighs $\\approx 9.81\\,\\text{kN}$ and $1\\,\\text{m}^3$ of reinforced concrete weighs $\\approx 24\\text{–}25\\,\\text{kN}$.',
    ],
    exercises: [
      {
        id: 'f12_a4_ex1',
        questionFa: 'لنگر خمشی $M = 125\\,\\text{kN}\\cdot\\text{m}$ را به $\\text{N}\\cdot\\text{mm}$ تبدیل کنید و تنش خمشی $\\sigma = My/I$ را برای $y = 200\\,\\text{mm}$ و $I = 100\\times 10^6\\,\\text{mm}^4$ (داده آموزشی فرضی) بر حسب $\\text{MPa}$ بیابید.',
        questionEn: 'Convert $M = 125\\,\\text{kN}\\cdot\\text{m}$ to $\\text{N}\\cdot\\text{mm}$ and compute $\\sigma = My/I$ in MPa for $y=200\\,\\text{mm}$, $I=100\\times 10^6\\,\\text{mm}^4$ (hypothetical).',
        solutionFa: '$M = 125\\times 10^6\\,\\text{N}\\cdot\\text{mm}$. پس $\\sigma = \\dfrac{(125\\times 10^6)(200)}{100\\times 10^6} = 250\\,\\text{N/mm}^2 = 250\\,\\text{MPa}$.',
        solutionEn: '$M = 125\\times 10^6\\,\\text{N}\\cdot\\text{mm}$, giving $\\sigma = 250\\,\\text{MPa}$.',
        solutionLatex: '\\sigma = \\dfrac{(125\\times 10^6)(200)}{100\\times 10^6} = 250\\,\\text{MPa}',
      },
      {
        id: 'f12_a4_ex2',
        questionFa: 'با تحلیل ابعادی نشان دهید که عدد فرود $\\text{Fr} = V/\\sqrt{gy}$ بی‌بعد است.',
        questionEn: 'Prove via dimensional analysis that the Froude number $\\text{Fr} = V/\\sqrt{gy}$ is dimensionless.',
        solutionFa: '$[V] = L T^{-1}$ و $[\\sqrt{gy}] = \\sqrt{(L T^{-2})(L)} = \\sqrt{L^2 T^{-2}} = L T^{-1}$. نسبت دو کمیت هم‌بعد برابر $1$ (بی‌بعد) است.',
        solutionEn: '$[V] = LT^{-1}$ and $[\\sqrt{gy}] = \\sqrt{LT^{-2}\\cdot L} = LT^{-1}$, so their ratio is dimensionless.',
        solutionLatex: '[\\text{Fr}] = \\dfrac{L T^{-1}}{\\sqrt{(L T^{-2}) L}} = \\dfrac{L T^{-1}}{L T^{-1}} = 1',
      },
    ],
    summaryFa:
      'تبدیل زنجیره‌ای واحدها، نماد علمی، ممیزی همگنی ابعادی و تخمین مرتبه بزرگی چهار سپر دفاعی مهندس عمران در برابر خطاهای فاجعه‌بار عددی هستند. اکنون مسیر پیش‌نیاز A کامل شده و آماده ورود به حسابان (مسیر B) هستید.',
    summaryEn:
      'Factor-label unit chains, scientific notation, dimensional homogeneity, and order-of-magnitude checks form the civil engineer’s primary defense against catastrophic scaling errors.',
    references: [
      'OpenStax Precalculus 2e (2021) — Foundations & Modeling [Open Access]',
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 1 (Mathematical Models)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      physicalInterpretationFa:
        'تحلیل ابعادی مثل چک‌لیست ایمنی پرواز است: پیش از آنکه ماشین‌حساب را لمس کنید، به شما می‌گوید آیا فرمولتان اصلاً می‌تواند به یک کمیت فیزیکی معتبر منجر شود یا خیر.',
      physicalInterpretationEn:
        'Dimensional analysis is an engineering pre-flight check: before touching a calculator, it verifies whether a formula can produce the target physical quantity.',
      tieredExercises: [
        {
          id: 'te_a4_1',
          category: 'quiz',
          categoryFa: 'آزمونک سریع تبدیل واحد',
          categoryEn: 'Unit Conversion Quiz',
          questionFa: 'بار گسترده خطی $24\\,\\text{kN/m}$ دقیقاً معادل چند $\\text{N/mm}$ است؟',
          questionEn: 'A distributed load of $24\\,\\text{kN/m}$ equals how many $\\text{N/mm}$?',
          optionsFa: ['0.024 N/mm', '24 N/mm', '24,000 N/mm', '2.4 N/mm'],
          optionsEn: ['0.024 N/mm', '24 N/mm', '24,000 N/mm', '2.4 N/mm'],
          correctIndex: 1,
          solutionFa: '$24\\,\\dfrac{1000\\,\\text{N}}{1000\\,\\text{mm}} = 24\\,\\text{N/mm}$ (ضرایب $1000$ در صورت و مخرج با هم ساده می‌شوند).',
          solutionEn: 'Both numerator and denominator multiply by $1000$, canceling to $24\\,\\text{N/mm}$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_a4_units',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تبدیل سریع واحدهای سازه',
          titleEn: 'Interactive Walkthrough: Structural Unit Conversions',
          contextFa: 'با دو تبدیل پرکاربرد روزمره در دفتر طراحی سازه تمرین کنید.',
          contextEn: 'Practice two daily structural office unit conversions.',
          steps: [
            {
              id: 'iw_a4_s1',
              promptFa: 'مقاومت فشاری بتن $f\'_c = 30\\,\\text{MPa}$ برابر چند $\\text{kN/m}^2$ (کیلوپاسکال) است؟',
              promptEn: 'Concrete strength $f\'_c = 30\\,\\text{MPa}$ equals how many $\\text{kN/m}^2$?',
              inputType: 'number',
              unit: 'kN/m²',
              expectedNumber: 30000,
              tolerance: 1,
              hintFa: 'هر $1\\,\\text{MPa} = 1000\\,\\text{kN/m}^2$.',
              hintEn: 'Multiply MPa by $1000$ to obtain kPa ($\\text{kN/m}^2$).',
              simplerExampleFa: '$1\\,\\text{MPa} = 10^6\\,\\text{N/m}^2 = 1000\\,\\text{kN/m}^2$.',
              simplerExampleEn: '$1\\,\\text{MPa} = 1000\\,\\text{kPa}$.',
              deeperNoteFa: 'در تحلیل ژئوتکنیک و شالوده، تنش‌ها معمولاً بر حسب $\\text{kPa}$ بیان می‌شوند در حالی که مقاومت مصالح بر حسب $\\text{MPa}$ است.',
              deeperNoteEn: 'Geotechnical stresses use kPa while structural material strengths use MPa.',
              remedialNoteFa: '$30 \\times 1000 = 30{,}000\\,\\text{kN/m}^2$.',
              remedialNoteEn: '$30 \\times 1000 = 30{,}000\\,\\text{kN/m}^2$.',
              misconceptions: [
                { matchValue: 300, feedbackFa: 'ضریب تبدیل مگا به کیلو $1000$ است، نه $10$.', feedbackEn: 'Mega to kilo is a factor of $1000$, not $10$.' },
              ],
              solutionFa: '$30\\,\\text{MPa} = 30{,}000\\,\\text{kN/m}^2$.',
              solutionEn: '$30\\,\\text{MPa} = 30{,}000\\,\\text{kN/m}^2$.',
              solutionLatex: '30\\,\\text{MPa} \\times 1000 = 30{,}000\\,\\text{kN/m}^2',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_openstax_precalc', 'bib_stewart_9e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac01',
          lessonId: 'f1_statics_basics',
          labelFa: 'دستگاه یکاهای SI در استاتیک (fac01)',
          labelEn: 'SI Units in Statics (fac01)',
          relationFa: 'هماهنگی کامل واحدهای نیرو، طول و لنگر در تحلیل تعادل.',
          relationEn: 'Unit consistency for force, length, and moment in equilibrium.',
          direction: 'application',
        },
        {
          facultyId: 'fac08',
          lessonId: 'f8_fluids',
          labelFa: 'مکانیک سیالات و اعداد بی‌بعد (fac08)',
          labelEn: 'Fluid Mechanics & Dimensionless Groups (fac08)',
          relationFa: 'استفاده از تحلیل ابعادی برای اعداد رینولدز و فرود.',
          relationEn: 'Dimensional analysis behind Reynolds and Froude numbers.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_a4_1',
          category: 'formula',
          frontFa: '$1\\,\\text{kN}\\cdot\\text{m}$ برابر چند $\\text{N}\\cdot\\text{mm}$ است؟',
          frontEn: 'How many $\\text{N}\\cdot\\text{mm}$ equal $1\\,\\text{kN}\\cdot\\text{m}$?',
          backFa: '$10^6\\,\\text{N}\\cdot\\text{mm}$ ($10^3\\,\\text{N} \\times 10^3\\,\\text{mm}$).',
          backEn: '$10^6\\,\\text{N}\\cdot\\text{mm}$.',
          latex: '1\\,\\text{kN}\\cdot\\text{m} = 10^6\\,\\text{N}\\cdot\\text{mm}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 9, practice10: 9, ux5: 5 },
    },
  },
};
