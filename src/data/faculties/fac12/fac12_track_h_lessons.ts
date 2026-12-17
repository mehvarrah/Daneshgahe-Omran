/**
 * Faculty 12 — Track H: Engineering Probability & Statistics (مسیر H: آمار و احتمال مهندسی)
 * Covers all 13 Track H topics across 6 full standard 16-section university lessons:
 * - f12_h1 (MATH-H1): Descriptive Statistics, Probability Laws & Discrete/Continuous RVs
 * - f12_h2 (MATH-H2): Key Probability Distributions, Expectation, Variance & Covariance
 * - f12_h3 (MATH-H3): Sampling Distributions, Point Estimation & Confidence Intervals
 * - f12_h4 (MATH-H4): Hypothesis Testing, Regression, Correlation & Residual Analysis
 * - f12_h5 (MATH-H5): Engineering Time-Series Analysis & Monte Carlo Simulation
 * - f12_h6 (MATH-H6): Reliability, Uncertainty Analysis & Civil Engineering Applications
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد، مجموعه‌داده‌ها و سناریوهای آزمایشگاهی این درس «داده آموزشی فرضی» برای آموزش آمار، احتمال و قابلیت اعتماد در مهندسی عمران هستند و جایگزین تحلیل اجرایی پروژه یا ضرایب رسمی آیین‌نامه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Datasets, parameters, and lab presets in this lesson are hypothetical educational data for teaching engineering probability and statistics and do not replace official code-based design.';

export const FAC12_TRACK_H_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-H1: Descriptive Statistics, Probability Laws & Random Variables
  // =========================================================================
  f12_h1: {
    subtopicId: 'f12_h1',
    facultyId: 'fac12',
    code: 'MATH-H1',
    titleFa: 'آمار توصیفی، قوانین احتمال و متغیرهای تصادفی گسسته و پیوسته',
    titleEn: 'Descriptive Statistics, Probability Laws & Discrete/Continuous Random Variables',
    prerequisitesFa: [
      'تبدیل واحدها، تحلیل ابعادی و تخمین مهندسی (درس MATH-A4)',
      'انتگرال معین و قضیه بنیادی حسابان (درس MATH-B5)',
    ],
    prerequisitesEn: [
      'Units, Dimensional Analysis & Estimation (MATH-A4)',
      'Definite Integrals & Fundamental Theorem (MATH-B5)',
    ],
    learningObjectivesFa: [
      'خلاصه‌سازی داده‌های آزمایشگاهی بتن، خاک و ترافیک با شاخص‌های مرکزی، پراکندگی ($s$, $\\text{CoV}$) و نمودارهای هیستوگرام/جعبه‌ای.',
      'کاربرد اصول احتمال، احتمال شرطی، قانون احتمال کل و قضیه بیز در به‌روزرسانی ریسک ساختگاه پس از آزمایش جدید.',
      'تفکیک دقیق متغیر تصادفی گسسته (تابع جرم احتمال $p(x)$) و پیوسته (تابع چگالی $f(x)$ و توزیع تجمعی $F(x)$).',
    ],
    learningObjectivesEn: [
      'Summarize concrete, soil, and traffic test data via central tendency, dispersion ($s$, $\\text{CoV}$), and histograms.',
      'Apply probability axioms, conditional probability, total probability, and Bayes theorem to update site risk after new tests.',
      'Distinguish discrete random variables (PMF $p(x)$) from continuous random variables (PDF $f(x)$ and CDF $F(x)$).',
    ],
    introductionFa:
      'در دنیای واقعی مهندسی عمران هیچ دو آزمونه بتنی، هیچ دو لایه خاکی و هیچ دو سیلاب سالانه‌ای کاملاً یکسان نیستند! اگر مقاومت فشاری ۶ استوانه از یک میکسر بتن را بشکنید، ۶ عدد متفاوت می‌گیرید. آمار و احتمال زبانی دقیق برای اندازه‌گیری همین عدم قطعیت طبیعی و تصمیم‌گیری ایمن بدون اسراف در مصالح است.',
    introductionEn:
      'In real civil engineering, no two concrete cylinders, soil strata, or annual floods are identical. Probability and statistics provide the mathematical language to quantify natural scatter and make safe, economical engineering decisions.',
    conceptualExplanationFa: [
      '۱. آمار توصیفی در آزمایشگاه عمران: میانگین نمونه‌ای $\\bar{x}$ مرکز ثقل داده‌ها را نشان می‌دهد، اما به تنهایی برای قضاوت ایمنی کافی نیست! دو کارخانه بتن می‌توانند هر دو میانگین $35\\,\\text{MPa}$ داشته باشند، اما یکی با انحراف معیار $2\\,\\text{MPa}$ (کنترل کیفیت عالی) و دیگری با $6\\,\\text{MPa}$ (خطر شکست بالا). ضریب تغییرات بی‌بعد $\\text{CoV} = s/\\bar{x}$ بهترین معیار مقایسه پراکندگی میان کمیت‌های مختلف است.',
      '۲. اصول احتمال و ریسک در طول عمر سازه: برای هر پیشامد $A$، $0 \\le P(A) \\le 1$ و برای پیشامدهای مستقل، احتمال وقوع همزمان برابر حاصل‌ضرب احتمالات است. این قانون ساده نشان می‌دهد سیلاب ۱۰۰ساله ($p = 0.01$ در هر سال) در عمر ۵۰ساله یک پل به احتمال $1 - (1 - 0.01)^{50} \\approx 39.5\\%$ حداقل یک بار رخ می‌دهد!',
      '۳. احتمال شرطی و قضیه بیز: وقتی آزمایش غیرمخرب (مانند چکش اشمیت یا گمانه ژئوتکنیک) انجام می‌دهیم، دانش قبلی خود (احتمال پیشین) را با دقت دستگاه آزمایش (درست‌نمایی) ترکیب می‌کنیم تا احتمال پسین وضعیت واقعی سازه را به‌دست آوریم.',
      '۴. متغیر تصادفی گسسته در برابر پیوسته: تعداد خودروهای عبوری در یک دقیقه گسسته است ($P(X=k) = p(k)$) و مجموع احتمالات برابر ۱ است. اما مقاومت فشاری بتن پیوسته است؛ احتمال دقیق یک عدد واحد صفر است ($P(X = 35.000\\dots) = 0$) و احتمال تنها روی یک بازه از طریق انتگرال سطح زیر منحنی چگالی $P(a \\le X \\le b) = \\int_a^b f(x)\\,dx$ معنا دارد.',
    ],
    conceptualExplanationEn: [
      '1. Descriptive statistics: sample mean $\\bar{x}$ locates the center, while sample standard deviation $s$ and dimensionless $\\text{CoV} = s/\\bar{x}$ capture scatter—essential for concrete and soil QC.',
      '2. Probability & service-life risk: assuming independent annual maxima, a 100-year flood ($p=0.01$) has a $1-(1-0.01)^{50} \\approx 39.5\\%$ chance of occurring at least once in a 50-year bridge life.',
      '3. Conditional probability & Bayes rule update prior engineering beliefs using inspection or borehole test evidence.',
      '4. Discrete vs. continuous RVs: discrete counts use PMFs $\\sum p(x)=1$; continuous strengths/loads use PDFs where probabilities are areas $P(a\\le X\\le b)=\\int_a^b f(x)\\,dx$.',
    ],
    definitions: [
      {
        termFa: 'ضریب تغییرات ($\\text{CoV}$)',
        termEn: 'Coefficient of Variation ($\\text{CoV}$)',
        defFa: 'نسبت بی‌بعد انحراف معیار به میانگین ($s/\\bar{x}$ یا $\\sigma/\\mu$)؛ در مهندسی عمران معمولاً برای فولاد $\\approx 5\\text{--}8\\%$، بتن $\\approx 10\\text{--}15\\%$ و خاک $\\approx 20\\text{--}40\\%$ است.',
        defEn: 'Dimensionless dispersion ratio $s/\\bar{x}$ (typically ~5–8% for steel, 10–15% for concrete, 20–40% for soils).',
      },
      {
        termFa: 'تابع توزیع تجمعی ($F_X(x)$)',
        termEn: 'Cumulative Distribution Function ($F_X(x)$)',
        defFa: 'احتمال آنکه متغیر تصادفی $X$ کمتر یا مساوی $x$ باشد: $F_X(x) = P(X \\le x)$؛ همواره صعودی از $0$ تا $1$ است و در حالت پیوسته $f_X(x) = dF_X/dx$.',
        defEn: 'Probability $F_X(x) = P(X \\le x)$, non-decreasing from 0 to 1, with $f_X(x) = dF_X/dx$ for continuous variables.',
      },
      {
        termFa: 'قضیه بیز (Bayes Theorem)',
        termEn: 'Bayes Theorem',
        defFa: 'رابطه به‌روزرسانی احتمال یک فرضیه $A$ پس از مشاهده شواهد آزمایشگاهی $B$: $P(A|B) = P(B|A)P(A)/P(B)$.',
        defEn: 'Rule for updating hypothesis probability $A$ given test evidence $B$: $P(A|B)=P(B|A)P(A)/P(B)$.',
      },
    ],
    formulas: [
      {
        nameFa: 'میانگین، واریانس نمونه‌ای و ضریب تغییرات',
        nameEn: 'Sample Mean, Sample Variance & Coefficient of Variation',
        latex: '\\bar{x} = \\frac{1}{n}\\sum_{i=1}^n x_i, \\qquad s^2 = \\frac{1}{n-1}\\sum_{i=1}^n (x_i - \\bar{x})^2, \\qquad \\text{CoV} = \\frac{s}{\\bar{x}}',
        symbolsFa: '$n$: تعداد نمونه‌ها؛ تقسیم بر $n-1$ (تصحیح بسل) برآوردگر نااریب واریانس جامعه می‌دهد.',
        symbolsEn: '$n$: sample count; dividing by $n-1$ (Bessel correction) yields an unbiased variance estimator.',
      },
      {
        nameFa: 'احتمال وقوع در طول عمر مفید و تابع چگالی پیوسته',
        nameEn: 'Service-Life Exceedance Risk & Continuous PDF Integral',
        latex: 'P_e = 1 - \\left(1 - \\frac{1}{T}\\right)^L, \\qquad P(a \\le X \\le b) = \\int_a^b f_X(x)\\,dx = F_X(b) - F_X(a)',
        symbolsFa: '$T$: دوره بازگشت (سال)؛ $L$: عمر مفید سازه (سال)؛ $f_X(x)$: تابع چگالی احتمال.',
        symbolsEn: '$T$: return period (yr); $L$: design life (yr); $f_X(x)$: probability density function.',
      },
    ],
    units: [
      { quantityFa: 'میانگین و انحراف معیار', quantityEn: 'Mean & Standard Deviation', siUnit: 'same as X (MPa, kN, m³/s)', noteFa: 'هم‌واحد با کمیت اندازه‌گیری‌شده', noteEn: 'Same SI unit as the measured physical quantity' },
      { quantityFa: 'احتمال و ضریب تغییرات', quantityEn: 'Probability & CoV', siUnit: 'dimensionless (0–1 or %)', noteFa: 'کمیت بی‌بعد', noteEn: 'Dimensionless ratio or percentage' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تحلیل توصیفی ۶ نمونه استوانه بتن و کنترل پراکندگی',
      titleEn: 'Worked Example (Hypothetical): Descriptive QC Analysis of 6 Concrete Cylinders',
      givenFa: 'نتایج آزمایش فشار ۲۸روزه ۶ آزمونه استوانه‌ای بتن (داده آموزشی فرضی) بر حسب مگاپاسکال برابر است با: $30,\\,32,\\,34,\\,35,\\,37,\\,42\\,\\text{MPa}$. میانگین، میانه، انحراف معیار نمونه‌ای و ضریب تغییرات را محاسبه کنید.',
      givenEn: 'Six 28-day concrete cylinder tests (hypothetical) yield $30, 32, 34, 35, 37, 42\\,\\text{MPa}$. Compute the mean, median, sample standard deviation, and CoV.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه میانگین و میانه (میانگین دو داده میانی ۳۴ و ۳۵):',
          en: 'Step 1 — Compute sample mean and median (average of 3rd and 4th sorted values):',
          latex: '\\bar{x} = \\frac{30+32+34+35+37+42}{6} = \\frac{210}{6} = 35.0\\,\\text{MPa}, \\qquad \\tilde{x} = \\frac{34+35}{2} = 34.5\\,\\text{MPa}',
        },
        {
          fa: 'گام ۲ — محاسبه مجموع مربعات انحراف از میانگین و واریانس نمونه‌ای (با مخرج $n-1=5$):',
          en: 'Step 2 — Sum squared deviations and divide by $n - 1 = 5$:',
          latex: '\\sum (x_i - \\bar{x})^2 = (-5)^2 + (-3)^2 + (-1)^2 + 0^2 + 2^2 + 7^2 = 25 + 9 + 1 + 0 + 4 + 49 = 88',
        },
        {
          fa: 'گام ۳ — انحراف معیار نمونه‌ای و ضریب تغییرات:',
          en: 'Step 3 — Sample standard deviation and CoV:',
          latex: 's = \\sqrt{\\frac{88}{5}} = \\sqrt{17.6} \\approx 4.195\\,\\text{MPa}, \\qquad \\text{CoV} = \\frac{4.195}{35.0} = 11.99\\% \\approx 12.0\\%',
        },
      ],
      answerFa: 'میانگین $35.0\\,\\text{MPa}$، میانه $34.5\\,\\text{MPa}$، انحراف معیار $s = 4.20\\,\\text{MPa}$ و ضریب تغییرات $\\text{CoV} = 12.0\\%$ (در محدوده کنترل کیفیت قابل قبول بتن کارگاهی).',
      answerEn: 'Mean $35.0\\,\\text{MPa}$, median $34.5\\,\\text{MPa}$, $s = 4.20\\,\\text{MPa}$, and $\\text{CoV} = 12.0\\%$.',
    },
    diagramType: 'math_h_distributions',
    diagramCaptionFa: 'مقایسه تصویری سه خانواده کلیدی توزیع احتمال در عمران: نرمال/لوگ‌نرمال (مقاومت مصالح)، پواسون (رخدادهای گسسته) و گامبل (سیلاب‌های حدی).',
    diagramCaptionEn: 'Visual overview of the three cornerstone civil engineering probability families: Normal/Lognormal, Poisson, and Gumbel.',
    commonMistakesFa: [
      'تقسیم مجموع مربعات انحراف بر $n$ به‌جای $n-1$ هنگام محاسبه انحراف معیار نمونه‌های کوچک آزمایشگاهی (موجب کم‌برآوردی پراکندگی می‌شود).',
      'تصور اشتباه اینکه «سیلاب ۱۰۰ساله» پس از وقوع، تا ۱۰۰ سال دیگر رخ نمی‌دهد! در مدل مستقل سالانه، هر سال همچنان احتمال $1\\%$ وجود دارد.',
    ],
    commonMistakesEn: [
      'Dividing by $n$ instead of $n-1$ on small laboratory samples, systematically underestimating dispersion.',
      'Gambler fallacy: thinking a 100-year flood cannot happen again for another century; annual risk remains $1\\%$ each year.',
    ],
    practicalNotesFa: [
      'همیشه کنار میانگین، میانه و حداقل/حداکثر داده‌های آزمایشگاهی را گزارش کنید؛ یک داده پرت (مثلاً استوانه بدکوبیده‌شده) میانگین را به‌شدت جابه‌جا می‌کند ولی روی میانه اثر کمی دارد.',
      'مقدار عددی تابع چگالی $f_X(x)$ در یک نقطه می‌تواند بزرگ‌تر از ۱ باشد (مثلاً اگر بازه عرض $0.2$ داشته باشد)، اما انتگرال کل آن همیشه دقیقاً برابر ۱ است.',
    ],
    practicalNotesEn: [
      'Report median alongside mean for lab datasets; a single improperly compacted specimen skews the mean far more than the median.',
      'A PDF value $f_X(x)$ can exceed 1 locally if the support is narrow; only the integral over any interval must lie in $[0, 1]$.',
    ],
    exercises: [
      {
        id: 'ex_h1_1',
        questionFa: 'احتمال آنکه یک سیلاب با دوره بازگشت $T = 100$ سال حداقل یک‌بار در طول عمر مفید $L = 50$ ساله یک پل رخ دهد چقدر است؟',
        questionEn: 'What is the probability that a $T=100$-year flood is exceeded at least once during a $L=50$-year bridge service life?',
        solutionFa: 'احتمال عدم وقوع در یک سال برابر $1 - 0.01 = 0.99$ و در ۵۰ سال مستقل برابر $0.99^{50} \\approx 0.6050$ است؛ بنابراین احتمال حداقل یک‌بار وقوع برابر $1 - 0.6050 = 0.3950$ یعنی $39.5\\%$ خواهد بود.',
        solutionEn: 'Annual non-exceedance is $0.99$, so 50-year exceedance risk is $1 - 0.99^{50} = 0.3950$ ($39.5\\%$).',
        solutionLatex: 'P_e = 1 - (1 - 0.01)^{50} = 1 - 0.6050 = 39.50\\%',
      },
      {
        id: 'ex_h1_2',
        questionFa: 'چرا برای متغیر پیوسته مقاومت بتن $X$، عبارت $P(X \\le 30) = P(X < 30)$ برقرار است ولی برای متغیر گسسته تعداد خودروهای عبوری $N$، $P(N \\le 3) \\ne P(N < 3)$ است؟',
        questionEn: 'Why does $P(X \\le 30) = P(X < 30)$ hold for continuous concrete strength $X$, whereas $P(N \\le 3) \\ne P(N < 3)$ for discrete vehicle counts $N$?',
        solutionFa: 'در متغیر پیوسته احتمال یک نقطه منفرد (سطح زیر خط به عرض صفر) دقیقاً صفر است، اما در متغیر گسسته $P(N=3) > 0$ بوده و تفاوت دو عبارت دقیقاً برابر $P(N=3)$ است.',
        solutionEn: 'Continuous single-point probability has zero width ($P(X=30)=0$), whereas discrete $P(N=3) > 0$.',
      },
    ],
    summaryFa:
      'آمار توصیفی پراکندگی داده‌های کارگاهی را با $\\bar{x}$، $s$ و $\\text{CoV}$ خلاصه می‌کند و قوانین احتمال (استقلال، بیز، PMF و PDF) زیربنای کمی‌سازی ریسک سیلاب، زلزله و کیفیت مصالح در عمران هستند.',
    summaryEn:
      'Descriptive statistics quantify lab scatter via $\\bar{x}$, $s$, and $\\text{CoV}$, while probability axioms, Bayes updates, and PMF/PDF models underpin civil risk analysis.',
    references: [
      'Ang & Tang, Probability Concepts in Engineering (2nd Ed., 2007) — Chapters 1–3',
      'Devore, Probability and Statistics for Engineering and the Sciences (9th Ed.) — Chapters 1–4',
      'OpenStax, Introductory Statistics (Open Access)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'stats_dist_lab',
      beginnerOrientation: {
        whatAndWhyFa: 'مهندس عمران با مصالح و طبیعتی سروکار دارد که هیچ‌گاه عدد دقیق و ثابت ندارند؛ این درس الفبای خواندن داده‌های آزمایشگاهی و محاسبه ریسک است.',
        whatAndWhyEn: 'Civil materials and natural hazards are inherently variable; this lesson teaches the alphabet of lab data analysis and engineering risk.',
        whatEngineerDoesFa: 'از روی چند نمونه آزمایشگاهی کیفیت کل بتن‌ریزی یا لایه خاک را ارزیابی می‌کند و احتمال رخداد سیلاب در عمر سازه را حساب می‌کند.',
        whatEngineerDoesEn: 'Evaluates full-batch concrete/soil quality from limited samples and computes service-life hazard exceedance risk.',
        humanProblemSolvedFa: 'جلوگیری از طراحی ناایمن بر مبنای میانگین خوش‌بینانه و پرهیز از هزینه‌های غیرمنطقی در پروژه‌های عمرانی.',
        humanProblemSolvedEn: 'Prevents unsafe designs based on naive averages while avoiding wasteful over-design.',
        realProjectAppsFa: ['گزارش کنترل کیفیت بتن کارگاهی', 'تخمین ریسک سیلاب در عمر پل و سد'],
        realProjectAppsEn: ['Field concrete QC reporting', 'Bridge & dam service-life flood risk'],
        everydayExamplesFa: ['پراکندگی زمان رسیدن به دانشگاه در روزهای مختلف هفته', 'شانس بارندگی شدید در یک دوره ۵۰ساله'],
        everydayExamplesEn: ['Daily commute time variability', 'Chance of extreme rainfall over 50 years'],
        foundationalTerms: [
          { termFa: 'واریانس نمونه‌ای', termEn: 'Sample Variance', defFa: 'میانگین مربعات فاصله داده‌ها از میانگین با مخرج $n-1$.', defEn: 'Mean squared deviation with $n-1$ denominator.' },
        ],
        mathPhysicsPrereqsFa: ['جمع‌بندی $\\Sigma$ و انتگرال ساده سطح زیر منحنی'],
        mathPhysicsPrereqsEn: ['Summation notation $\\Sigma$ and basic definite integrals'],
        civilBranchesConnectionFa: 'پیش‌نیاز مستقیم کنترل کیفیت بتن (fac05)، داده‌های ژئوتکنیک (fac03) و هیدرولوژی (fac08).',
        civilBranchesConnectionEn: 'Direct foundation for Concrete QC (fac05), Geotechnical data (fac03), and Hydrology (fac08).',
        toolsAndSoftwareFa: ['آزمایشگاه مجازی ۱۱ (توزیع‌ها و نمونه‌گیری)', 'Python (NumPy/SciPy) و اکسل'],
        toolsAndSoftwareEn: ['Virtual Lab 11 (Distributions & Sampling)', 'Python (NumPy/SciPy) & spreadsheets'],
        lessonRoadmapFa: ['۱. آمار توصیفی و CoV', '۲. قوانین احتمال و بیز', '۳. متغیر گسسته و پیوسته', '۴. تمرین در آزمایشگاه ۱۱'],
        lessonRoadmapEn: ['1. Descriptive stats & CoV', '2. Probability & Bayes', '3. Discrete vs continuous RVs', '4. Lab 11 practice'],
        readinessQuestions: [
          {
            id: 'rq_h1_1',
            qFa: 'اگر میانگین مقاومت بتن $35\\,\\text{MPa}$ و انحراف معیار آن $3.5\\,\\text{MPa}$ باشد، ضریب تغییرات (CoV) چقدر است؟',
            qEn: 'If mean concrete strength is $35\\,\\text{MPa}$ and std is $3.5\\,\\text{MPa}$, what is CoV?',
            optionsFa: ['۵٪', '۱۰٪', '۲۰٪', '۳۵٪'],
            optionsEn: ['5%', '10%', '20%', '35%'],
            correctIndex: 1,
            explanationFa: 'ضریب تغییرات برابر $3.5 / 35 = 0.10 = 10\\%$ است.',
            explanationEn: '$\\text{CoV} = 3.5/35 = 10\\%$.',
          },
        ],
      },
      bibliographyIds: ['bib_ang_tang_2e', 'bib_devore_9e', 'bib_openstax_stats'],
      crossFacultyLinks: [
        { facultyId: 'fac05', lessonId: 'f5_qc_statistics', labelFa: 'کنترل کیفیت آماری بتن (ACI 214)', labelEn: 'Concrete Statistical QC (ACI 214)', relationFa: 'کاربرد مستقیم میانگین، انحراف معیار و CoV در پذیرش بتن کارگاهی', relationEn: 'Direct use of mean, std, and CoV in concrete acceptance', direction: 'application' },
        { facultyId: 'fac03', lessonId: 'f3_site_investigation', labelFa: 'پراکندگی داده‌های ژئوتکنیکی ساختگاه', labelEn: 'Geotechnical Site Data Variability', relationFa: 'تفسیر پراکندگی نتایج SPT و پارامترهای خاک در گمانه‌ها', relationEn: 'Interpreting borehole SPT and soil parameter scatter', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h1_1', category: 'formula', frontFa: 'فرمول احتمال وقوع حداقل یک‌بار سیلاب $T$-ساله در طول عمر $L$ سال چیست؟', frontEn: 'Formula for at least one $T$-year flood in an $L$-year life?', backFa: '$P_e = 1 - (1 - 1/T)^L$؛ برای $T=100, L=50$ برابر $39.5\\%$ است.', backEn: '$P_e = 1 - (1-1/T)^L$; equals $39.5\\%$ for $T=100, L=50$.', latex: 'P_e = 1 - (1 - 1/T)^L' },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-H2: Key Distributions, Expectation, Variance & Covariance
  // =========================================================================
  f12_h2: {
    subtopicId: 'f12_h2',
    facultyId: 'fac12',
    code: 'MATH-H2',
    titleFa: 'توزیع‌های مهم احتمال، امید ریاضی، واریانس و کوواریانس',
    titleEn: 'Key Probability Distributions, Expectation, Variance & Covariance',
    prerequisitesFa: ['آمار توصیفی، قوانین احتمال و متغیرهای تصادفی (درس MATH-H1)'],
    prerequisitesEn: ['Descriptive Statistics & Random Variables (MATH-H1)'],
    learningObjectivesFa: [
      'انتخاب توزیع مناسب برای هر پدیده عمرانی: نرمال، لوگ‌نرمال، پواسون، نمایی و گامبل (مقادیر حدی).',
      'محاسبه احتمالات و صدک‌های طراحی (مانند صدک ۵٪ مقاومت بتن و دبی سیلاب ۱۰۰ساله $Q_{100}$).',
      'کاربرد قوانین امید ریاضی، واریانس و کوواریانس در ترکیب بارها و پارامترهای همبسته خاک ($c$ و $\\phi$).',
    ],
    learningObjectivesEn: [
      'Select the physically appropriate distribution for civil phenomena: Normal, Lognormal, Poisson, Exponential, and Gumbel.',
      'Compute design fractiles such as 5% characteristic concrete strength and 100-year Gumbel flood discharge $Q_{100}$.',
      'Apply expectation, variance, and covariance rules to combined structural loads and correlated soil parameters ($c, \\phi$).',
    ],
    introductionFa:
      'چرا مقاومت بتن را معمولاً با نرمال، نفوذپذیری خاک را با لوگ‌نرمال، ورود خودرو به تقاطع را با پواسون و حداکثر سیلاب سالانه را با گامبل مدل می‌کنند؟ هر توزیع احتمال از یک مکانیزم فیزیکی مشخص زاده می‌شود؛ انتخاب توزیع اشتباه (مثلاً نرمال برای سیلاب حدی) می‌تواند خطر را چندین برابر کمتر از واقعیت نشان دهد!',
    introductionEn:
      'Why do engineers model concrete strength as Normal, soil permeability as Lognormal, traffic arrivals as Poisson, and peak annual floods as Gumbel? Every distribution reflects a physical generating mechanism—picking the wrong tail can severely underestimate failure risk.',
    conceptualExplanationFa: [
      '۱. توزیع نرمال و لوگ‌نرمال: طبق قضیه حد مرکزی، مجموع تعداد زیادی خطای کوچک مستقل به توزیع نرمال $N(\\mu, \\sigma^2)$ میل می‌کند (مناسب مقاومت بتن و ابعاد هندسی). اما کمیت‌هایی که ذاتاً مثبت و چوله به راست هستند (مانند ضریب نفوذپذیری خاک $k$ یا مقاومت مصالح با پراکندگی زیاد) با توزیع لوگ‌نرمال مدل می‌شوند ($\\ln X \\sim N(\\lambda, \\zeta^2)$) تا هرگز احتمال ناممکن مقدار منفی تولید نکنند.',
      '۲. توزیع پواسون و نمایی: اگر رخدادها (ورود خودرو به آزادراه یا وقوع زمین‌لرزه‌های بزرگ) به‌طور مستقل و با نرخ میانگین ثابت $\\lambda$ رخ دهند، تعداد رخداد در واحد زمان دارای توزیع پواسون $P(X=k)=\\lambda^k e^{-\\lambda}/k!$ و زمان انتظار بین دو رخداد متوالی دارای توزیع نمایی $f(t)=\\lambda e^{-\\lambda t}$ است.',
      '۳. توزیع گامبل (مقادیر حدی نوع ۱): حداکثر سالانه دبی رودخانه یا سرعت باد از توزیع نامتقارن گامبل با دنباله راست کشیده‌تر از نرمال پیروی می‌کند؛ بنابراین سیلاب با دوره بازگشت $T$ سال از رابطه $Q_T = u - \\frac{1}{\\alpha}\\ln(-\\ln(1-1/T))$ به‌دست می‌آید.',
      '۴. امید ریاضی، واریانس و کوواریانس: امید ریاضی خطی است ($E[aX+bY]=aE[X]+bE[Y]$)، اما واریانس ترکیب خطی به همبستگی وابسته است: $\\text{Var}(aX+bY)=a^2\\sigma_X^2+b^2\\sigma_Y^2+2ab\\,\\rho\\sigma_X\\sigma_Y$. در مکانیک خاک، چسبندگی $c$ و زاویه اصطکاک $\\phi$ اغلب همبستگی منفی ($\\rho < 0$) دارند که واریانس کل مقاومت برشی را نسبت به فرض استقلال کاهش می‌دهد!',
    ],
    conceptualExplanationEn: [
      '1. Normal & Lognormal: additive fluctuations produce Normal distributions (concrete strength), while strictly positive right-skewed quantities (soil permeability, large-CoV resistance) follow Lognormal ($\\ln X \\sim N(\\lambda,\\zeta^2)$).',
      '2. Poisson & Exponential: independent arrivals at constant mean rate $\\lambda$ yield Poisson counts and Exponential inter-arrival headways.',
      '3. Gumbel Type-I Extreme Value models annual maximum floods and winds whose heavy right tails govern return-period design $Q_T$.',
      '4. Covariance in linear combinations: $\\text{Var}(aX+bY)=a^2\\sigma_X^2+b^2\\sigma_Y^2+2ab\\rho\\sigma_X\\sigma_Y$; negative correlation between soil $c$ and $\\phi$ reduces total shear-strength variance.',
    ],
    definitions: [
      {
        termFa: 'صدک ۵٪ مشخصه ($x_{0.05}$)',
        termEn: '5% Characteristic Fractile ($x_{0.05}$)',
        defFa: 'مقداری که ۹۵٪ جمعیت از آن بزرگ‌تر است؛ در توزیع نرمال برابر $\\mu - 1.645\\sigma$ (مبنای تعریف مقاومت مشخصه بتن $f\'_c$).',
        defEn: 'Value exceeded by 95% of the population; for Normal distributions $x_{0.05} = \\mu - 1.645\\sigma$.',
      },
      {
        termFa: 'کوواریانس و ضریب همبستگی ($\\text{Cov}, \\rho$)',
        termEn: 'Covariance & Correlation ($\\text{Cov}, \\rho$)',
        defFa: 'معیار تغییر هم‌جهت یا خلاف‌جهت دو متغیر تصادفی: $\\rho = \\text{Cov}(X,Y)/(\\sigma_X\\sigma_Y) \\in [-1, 1]$.',
        defEn: 'Measure of linear co-variation between two random variables, normalized to $\\rho \\in [-1, 1]$.',
      },
    ],
    formulas: [
      {
        nameFa: 'استانداردسازی نرمال و توزیع پواسون',
        nameEn: 'Normal Standardization & Poisson PMF',
        latex: 'Z = \\frac{X - \\mu}{\\sigma} \\sim N(0,1), \\qquad P(N = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!}',
        symbolsFa: '$Z$: متغیر نرمال استاندارد؛ $\\lambda$: میانگین تعداد رخداد در بازه زمانی/مکانی.',
        symbolsEn: '$Z$: standard normal variate; $\\lambda$: mean event rate per interval.',
      },
      {
        nameFa: 'دبی سیلاب دوره بازگشت $T$ در توزیع گامبل و واریانس ترکیب خطی',
        nameEn: 'Gumbel Return-Period Quantile & Correlated Variance',
        latex: 'Q_T = u - \\frac{1}{\\alpha}\\ln\\!\\left(-\\ln\\!\\left(1 - \\frac{1}{T}\\right)\\right), \\qquad \\text{Var}(aX+bY) = a^2\\sigma_X^2 + b^2\\sigma_Y^2 + 2ab\\rho\\sigma_X\\sigma_Y',
        symbolsFa: '$\\alpha = \\pi/(\\sqrt{6}\\sigma)$، $u = \\mu - 0.5772/\\alpha$؛ $\\rho$: ضریب همبستگی میان $X$ و $Y$.',
        symbolsEn: '$\\alpha = \\pi/(\\sqrt{6}\\sigma)$, $u = \\mu - 0.5772/\\alpha$; $\\rho$: correlation coefficient.',
      },
    ],
    units: [
      { quantityFa: 'نرخ پواسون ($\\lambda$)', quantityEn: 'Poisson Rate ($\\lambda$)', siUnit: 'events / interval', noteFa: 'مثلاً خودرو در دقیقه یا زلزله در سال', noteEn: 'e.g., vehicles/min or earthquakes/yr' },
      { quantityFa: 'کوواریانس ($\\text{Cov}(X,Y)$)', quantityEn: 'Covariance', siUnit: 'unit(X)·unit(Y)', noteFa: 'حاصل‌ضرب یکای دو متغیر؛ $\\rho$ بی‌بعد است', noteEn: 'Product of X and Y units; $\\rho$ is dimensionless' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): کنترل مقاومت مشخصه بتن $f\'_c = 30\\,\\text{MPa}$ با توزیع نرمال',
      titleEn: 'Worked Example (Hypothetical): Checking Characteristic Concrete Strength $f\'_c = 30\\,\\text{MPa}$',
      givenFa: 'مقاومت فشاری ۲۸روزه بتن تولیدی یک بچینگ (داده آموزشی فرضی) از توزیع نرمال با میانگین $\\mu = 36.0\\,\\text{MPa}$ و انحراف معیار $\\sigma = 3.5\\,\\text{MPa}$ پیروی می‌کند. (الف) درصد نمونه‌های کمتر از مقاومت طرح $30\\,\\text{MPa}$ و (ب) مقاومت مشخصه صدک ۵٪ را بیابید.',
      givenEn: 'Batch 28-day concrete strength (hypothetical) follows $N(\\mu=36.0\\,\\text{MPa}, \\sigma=3.5\\,\\text{MPa})$. Find (a) $P(X < 30\\,\\text{MPa})$ and (b) the 5% characteristic fractile.',
      steps: [
        {
          fa: 'گام ۱ — تبدیل مقدار $x = 30\\,\\text{MPa}$ به نمره استاندارد $z$:',
          en: 'Step 1 — Standardize $x = 30\\,\\text{MPa}$ to $z$-score:',
          latex: 'z = \\frac{30.0 - 36.0}{3.5} = \\frac{-6.0}{3.5} = -1.7143',
        },
        {
          fa: 'گام ۲ — محاسبه احتمال از تابع توزیع تجمعی نرمال استاندارد $\\Phi(z)$:',
          en: 'Step 2 — Evaluate standard normal CDF $\\Phi(-1.7143)$:',
          latex: 'P(X < 30) = \\Phi(-1.7143) \\approx 0.0432 = 4.32\\% < 5\\%',
        },
        {
          fa: 'گام ۳ — محاسبه صدک ۵٪ ($z_{0.05} = -1.6449$):',
          en: 'Step 3 — Compute 5% characteristic strength ($z_{0.05} = -1.6449$):',
          latex: 'f\'_{c,0.05} = \\mu - 1.6449\\,\\sigma = 36.0 - 1.6449(3.5) = 30.24\\,\\text{MPa} \\ge 30\\,\\text{MPa}',
        },
      ],
      answerFa: 'تنها $4.32\\%$ نمونه‌ها زیر $30\\,\\text{MPa}$ قرار می‌گیرند و مقاومت مشخصه صدک ۵٪ برابر $30.24\\,\\text{MPa}$ است (شرط ۵٪ برآورده می‌شود).',
      answerEn: 'Only $4.32\\%$ fall below $30\\,\\text{MPa}$ and $f\'_{c,0.05} = 30.24\\,\\text{MPa} \\ge 30\\,\\text{MPa}$.',
    },
    diagramType: 'math_h_distributions',
    diagramCaptionFa: 'تطبیق هر توزیع احتمال با پدیده فیزیکی عمران: نرمال/لوگ‌نرمال برای مقاومت، پواسون برای شمارش رخداد و گامبل برای سیلاب‌های حدی.',
    diagramCaptionEn: 'Matching probability distributions to civil phenomena: Normal/Lognormal, Poisson, and Gumbel extremes.',
    commonMistakesFa: [
      'جمع کردن مستقیم انحراف معیارها ($\\sigma_{X+Y} = \\sigma_X + \\sigma_Y$) به‌جای جمع واریانس‌ها ($\\sigma_{X+Y} = \\sqrt{\\sigma_X^2 + \\sigma_Y^2}$ برای متغیرهای مستقل).',
      'استفاده از توزیع نرمال برای کمیت‌های اکیداً مثبت با $\\text{CoV} > 30\\%$ که منجر به اختصاص احتمال غیرفیزیکی به اعداد منفی می‌شود.',
    ],
    commonMistakesEn: [
      'Adding standard deviations directly ($\\sigma_X+\\sigma_Y$) instead of summing variances ($\\sqrt{\\sigma_X^2+\\sigma_Y^2}$ for independent variables).',
      'Using a Normal model when $\\text{CoV} > 30\\%$ on strictly positive quantities, producing unphysical negative tails.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه مجازی ۱۱ هر چهار توزیع نرمال، لوگ‌نرمال، پواسون و گامبل را با پارامترهای واقعی تغییر دهید و چولگی راست گامبل و لوگ‌نرمال را با نرمال مقایسه کنید.',
      'همیشه به یاد داشته باشید: استقلال صفر بودن کوواریانس را نتیجه می‌دهد ($\\rho=0$)، اما عکس آن در حالت غیرنرمال الزاماً برقرار نیست.',
    ],
    practicalNotesEn: [
      'Use Virtual Lab 11 to toggle between Normal, Lognormal, Poisson, and Gumbel and observe right-tail skewness directly.',
      'Independence implies zero covariance, though zero linear correlation does not guarantee independence for nonlinear relationships.',
    ],
    exercises: [
      {
        id: 'ex_h2_1',
        questionFa: 'ورود کامیون‌های سنگین به یک پل طبق توزیع پواسون با نرخ میانگین $\\lambda = 3$ کامیون در دقیقه است. احتمال آنکه در یک دقیقه هیچ کامیونی وارد نشود ($X=0$) و احتمال ورود حداکثر ۱ کامیون چقدر است؟',
        questionEn: 'Heavy trucks arrive at a bridge as a Poisson process with $\\lambda = 3\\,\\text{trucks/min}$. Find $P(X=0)$ and $P(X \\le 1)$.',
        solutionFa: '$P(X=0)=e^{-3} \\approx 0.0498$ و $P(X=1)=3e^{-3} \\approx 0.1494$؛ بنابراین $P(X \\le 1) = 4e^{-3} \\approx 0.1991 = 19.9\\%$.',
        solutionEn: '$P(X=0)=e^{-3} \\approx 0.0498$ and $P(X \\le 1)=4e^{-3} \\approx 0.1991$ ($19.9\\%$).',
        solutionLatex: 'P(X=0) = e^{-3} \\approx 0.0498, \\qquad P(X \\le 1) = (1+3)e^{-3} \\approx 0.1991',
      },
      {
        id: 'ex_h2_2',
        questionFa: 'بار مرده $D$ با $\\sigma_D = 12\\,\\text{kN}$ و بار زنده مستقل $L$ با $\\sigma_L = 16\\,\\text{kN}$ روی ستون وارد می‌شوند. انحراف معیار بار کل $D + L$ چقدر است؟',
        questionEn: 'Independent dead load $D$ ($\\sigma_D=12\\,\\text{kN}$) and live load $L$ ($\\sigma_L=16\\,\\text{kN}$) act on a column. Find $\\sigma_{D+L}$.',
        solutionFa: 'به علت استقلال ($\\rho=0$) واریانس‌ها جمع می‌شوند: $\\sigma_{D+L} = \\sqrt{12^2 + 16^2} = \\sqrt{144 + 256} = \\sqrt{400} = 20\\,\\text{kN}$ (نه $28\\,\\text{kN}$!).',
        solutionEn: 'Variances add for independent loads: $\\sigma_{D+L} = \\sqrt{12^2+16^2} = 20\\,\\text{kN}$.',
        solutionLatex: '\\sigma_{D+L} = \\sqrt{12^2 + 16^2} = 20\\,\\text{kN}',
      },
    ],
    summaryFa:
      'انتخاب توزیع متناسب (نرمال، لوگ‌نرمال، پواسون، گامبل) و به‌کارگیری صحیح قانون جمع واریانس و کوواریانس، سنگ بنای تحلیل فراوانی سیلاب، جریان ترافیک و طراحی ایمن مصالح است.',
    summaryEn:
      'Matching physical processes to Normal, Lognormal, Poisson, and Gumbel models—and properly propagating variance and covariance—anchors flood, traffic, and material engineering.',
    references: [
      'Ang & Tang, Probability Concepts in Engineering (2nd Ed., 2007) — Chapters 3–5',
      'Montgomery & Runger, Applied Statistics and Probability for Engineers (8th Ed.) — Chapters 3–5',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'stats_dist_lab',
      bibliographyIds: ['bib_ang_tang_2e', 'bib_montgomery_8e'],
      crossFacultyLinks: [
        { facultyId: 'fac04', lessonId: 'f4_traffic', labelFa: 'مدل پواسون در جریان ترافیک', labelEn: 'Poisson Arrivals in Traffic', relationFa: 'مدل‌سازی ورود تصادفی خودروها و سرفاصله زمانی نمایی', relationEn: 'Random vehicle arrivals and exponential headways', direction: 'application' },
        { facultyId: 'fac08', lessonId: 'f8_hydrology', labelFa: 'تحلیل فراوانی سیلاب و دوره بازگشت', labelEn: 'Flood Frequency & Return Period', relationFa: 'توزیع گامبل و دبی سیلاب $Q_{50}, Q_{100}$', relationEn: 'Gumbel extreme value model for $Q_{50}, Q_{100}$', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h2_1', category: 'comparison', frontFa: 'چه زمانی به جای توزیع نرمال باید از توزیع لوگ‌نرمال استفاده کرد؟', frontEn: 'When should Lognormal be preferred over Normal?', backFa: 'برای کمیت‌های ذاتاً مثبت و چوله به راست (مانند نفوذپذیری خاک یا مقاومت مصالح با CoV بالا) تا احتمال غیرفیزیکی مقادیر منفی حذف شود.', backEn: 'For strictly positive, right-skewed engineering variables (e.g., soil permeability or high-CoV strengths) to prevent negative tails.' },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-H3: Sampling Distributions, Point Estimation & Confidence Intervals
  // =========================================================================
  f12_h3: {
    subtopicId: 'f12_h3',
    facultyId: 'fac12',
    code: 'MATH-H3',
    titleFa: 'نمونه‌گیری، توزیع نمونه‌ای، برآورد نقطه‌ای و فاصله اطمینان',
    titleEn: 'Sampling Distributions, Point Estimation & Confidence Intervals',
    prerequisitesFa: ['توزیع‌های مهم احتمال و امید ریاضی/واریانس (درس MATH-H2)'],
    prerequisitesEn: ['Key Probability Distributions & Variance (MATH-H2)'],
    learningObjectivesFa: [
      'بیان قضیه حد مرکزی (CLT) و رفتار خطای استاندارد میانگین $\\text{SE} = \\sigma/\\sqrt{n}$.',
      'ساخت فاصله اطمینان دوطرفه و یک‌طرفه برای میانگین جامعه با توزیع $z$ (وقتی $\\sigma$ معلوم است) و توزیع $t$ استودنت (وقتی $s$ از نمونه برآورد می‌شود).',
      'محاسبه حداقل حجم نمونه آزمایشگاهی $n$ برای دستیابی به دقت حاشیه خطای مشخص در کارگاه عمران.',
    ],
    learningObjectivesEn: [
      'Explain the Central Limit Theorem (CLT) and standard error scaling $\\text{SE} = \\sigma/\\sqrt{n}$.',
      'Construct confidence intervals for the population mean using $z$ (known $\\sigma$) and Student-$t$ (estimated $s$).',
      'Determine minimum laboratory sample size $n$ required to meet a target margin of error in civil fieldwork.',
    ],
    introductionFa:
      'هیچ مهندسی نمی‌تواند تمام بتن یک سد یا کل خاک یک پروژه را آزمایش کند؛ ما تنها $n$ نمونه محدود (مثلاً ۶ یا ۲۵ استوانه بتن) داریم و باید با صداقت علمی بگوییم «میانگین واقعی کل بتن‌ریزی با ۹۵٪ اطمینان در چه بازه‌ای قرار دارد؟» این دقیقاً کار فاصله اطمینان و توزیع نمونه‌ای است.',
    introductionEn:
      'No engineer can crush every cubic meter of concrete in a dam. From a finite sample of $n$ specimens, sampling theory and confidence intervals let us rigorously bracket the true population mean and plan sample sizes.',
    conceptualExplanationFa: [
      '۱. توزیع نمونه‌ای میانگین و قضیه حد مرکزی (CLT): اگر از هر جامعه‌ای با میانگین $\\mu$ و انحراف معیار $\\sigma$ نمونه‌هایی به اندازه $n$ بگیریم، میانگین نمونه‌ای $\\bar{X}$ خود یک متغیر تصادفی است با میانگین $\\mu$ و انحراف معیار (خطای استاندارد) $\\sigma_{\\bar{X}} = \\sigma/\\sqrt{n}$. برای $n \\ge 30$ توزیع $\\bar{X}$ تقریباً نرمال است حتی اگر جامعه اصلی چوله باشد.',
      '۲. چرا قانون $1/\\sqrt{n}$ بسیار پرهزینه است؟ برای نصف کردن عرض فاصله اطمینان (دو برابر کردن دقت)، باید تعداد آزمایش‌ها را **چهار برابر** کنید ($n \\to 4n$)! این رابطه اساس موازنه هزینه آزمایشگاه و ریسک طراحی است.',
      '۳. توزیع $t$ استودنت در نمونه‌های واقعی: در عمل $\\sigma$ واقعی جامعه نامعلوم است و آن را با $s$ نمونه‌ای جایگزین می‌کنیم. این عدم قطعیت اضافی دنباله‌های توزیع را پهن‌تر می‌کند؛ بنابراین به جای $z_{\\alpha/2}$ از $t_{\\alpha/2,\\,n-1}$ با $n-1$ درجه آزادی استفاده می‌کنیم.',
      '۴. تفسیر صحیح فاصله اطمینان ۹۵٪: به این معناست که اگر روش نمونه‌گیری را ۱۰۰ بار مستقل تکرار کنیم، به‌طور میانگین در ۹۵ مورد بازه ساخته‌شده میانگین ثابت و واقعی $\\mu$ را در بر می‌گیرد.',
    ],
    conceptualExplanationEn: [
      '1. Central Limit Theorem (CLT): the sample mean $\\bar{X}$ has mean $\\mu$ and standard error $\\sigma/\\sqrt{n}$, approaching normality as $n$ grows.',
      '2. Cost of precision ($1/\\sqrt{n}$): halving the confidence interval width requires quadrupling the number of lab specimens ($4n$).',
      '3. Student-$t$ distribution: replacing unknown $\\sigma$ with sample $s$ adds uncertainty, widening critical values from $z_{\\alpha/2}$ to $t_{\\alpha/2,n-1}$.',
      '4. Proper 95% CI interpretation: 95% of identically constructed random intervals capture the fixed true mean $\\mu$.',
    ],
    definitions: [
      {
        termFa: 'خطای استاندارد میانگین ($\\text{SE}$)',
        termEn: 'Standard Error of the Mean ($\\text{SE}$)',
        defFa: 'انحراف معیار توزیع نمونه‌ای $\\bar{X}$ برابر $s/\\sqrt{n}$ که عدم قطعیت برآورد میانگین را می‌سنجد (با انحراف معیار ذاتی مصالح $s$ اشتباه نشود).',
        defEn: 'Standard deviation of the sample mean ($s/\\sqrt{n}$), distinct from intrinsic material scatter $s$.',
      },
      {
        termFa: 'درجه آزادی ($df = n - 1$)',
        termEn: 'Degrees of Freedom ($df = n - 1$)',
        defFa: 'تعداد داده‌های مستقل باقی‌مانده برای برآورد واریانس پس از مصرف یک قید برای محاسبه $\\bar{x}$.',
        defEn: 'Independent pieces of information remaining to estimate variance after estimating $\\bar{x}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'فاصله اطمینان $(1-\\alpha)$ با توزیع $t$ استودنت',
        nameEn: 'Two-Sided Student-t Confidence Interval',
        latex: '\\text{CI}_{1-\\alpha}(\\mu) = \\bar{x} \\pm t_{\\alpha/2,\\,n-1}\\,\\frac{s}{\\sqrt{n}}',
        symbolsFa: '$\\bar{x}$: میانگین نمونه؛ $s$: انحراف معیار نمونه؛ $n$: حجم نمونه؛ $t_{\\alpha/2,n-1}$: مقدار بحرانی جدول $t$.',
        symbolsEn: '$\\bar{x}$: sample mean; $s$: sample std; $n$: sample size; $t_{\\alpha/2,n-1}$: Student-$t$ critical quantile.',
      },
      {
        nameFa: 'حداقل حجم نمونه برای حاشیه خطای مجاز $E$',
        nameEn: 'Minimum Sample Size for Target Margin of Error $E$',
        latex: 'n \\ge \\left(\\frac{z_{\\alpha/2}\\,\\sigma}{E}\\right)^2',
        symbolsFa: '$E$: حداکثر نصف عرض مجاز فاصله اطمینان؛ $\\sigma$: برآورد اولیه انحراف معیار مصالح.',
        symbolsEn: '$E$: target half-width error; $\\sigma$: preliminary material standard deviation.',
      },
    ],
    units: [
      { quantityFa: 'خطای استاندارد و حاشیه خطا ($\\text{SE}, E$)', quantityEn: 'Standard Error & Margin of Error', siUnit: 'same as X (MPa, veh/day)', noteFa: 'هم‌واحد با متغیر اصلی', noteEn: 'Same SI unit as the measured quantity' },
      { quantityFa: 'حجم نمونه ($n$)', quantityEn: 'Sample Size ($n$)', siUnit: 'count (integer)', noteFa: 'همیشه به عدد صحیح بالا گرد می‌شود ($\\lceil n \\rceil$)', noteEn: 'Always rounded up to the next integer' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): فاصله اطمینان ۹۵٪ مقاومت بتن و تعیین حجم نمونه لازم',
      titleEn: 'Worked Example (Hypothetical): 95% Concrete Strength CI & Required Sample Size',
      givenFa: 'از یک پروژه بتن‌ریزی بزرگ (داده آموزشی فرضی)، $n = 25$ استوانه آزمایش شده و $\\bar{x} = 34.4\\,\\text{MPa}$ و $s = 4.0\\,\\text{MPa}$ به‌دست آمده است. (الف) فاصله اطمینان ۹۵٪ برای میانگین واقعی $\\mu$ را بیابید ($t_{0.025,\\,24} = 2.064$)؛ (ب) برای کاهش حاشیه خطا به $E \\le 1.0\\,\\text{MPa}$ (با $z_{0.025}=1.96$ و $\\sigma\\approx 4.0$) حداقل چند آزمونه لازم است؟',
      givenEn: 'From $n=25$ cylinders (hypothetical), $\\bar{x}=34.4\\,\\text{MPa}$ and $s=4.0\\,\\text{MPa}$. (a) Find the 95% $t$-CI ($t_{0.025,24}=2.064$); (b) find minimum $n$ for $E \\le 1.0\\,\\text{MPa}$ ($z=1.96$).',
      steps: [
        {
          fa: 'گام ۱ — محاسبه خطای استاندارد میانگین $\\text{SE}$:',
          en: 'Step 1 — Compute standard error of the mean:',
          latex: '\\text{SE} = \\frac{s}{\\sqrt{n}} = \\frac{4.0}{\\sqrt{25}} = \\frac{4.0}{5} = 0.80\\,\\text{MPa}',
        },
        {
          fa: 'گام ۲ — محاسبه حاشیه خطا و بازه اطمینان ۹۵٪:',
          en: 'Step 2 — Margin of error and 95% confidence interval:',
          latex: 'E = 2.064 \\times 0.80 = 1.651\\,\\text{MPa} \\;\\Longrightarrow\\; \\text{CI}_{95\\%} = [34.4 - 1.651,\\; 34.4 + 1.651] = [32.75,\\; 36.05]\\,\\text{MPa}',
        },
        {
          fa: 'گام ۳ — حداقل حجم نمونه برای $E \\le 1.0\\,\\text{MPa}$:',
          en: 'Step 3 — Required sample size for $E \\le 1.0\\,\\text{MPa}$:',
          latex: 'n \\ge \\left(\\frac{1.96 \\times 4.0}{1.0}\\right)^2 = (7.84)^2 = 61.47 \\;\\Longrightarrow\\; n_{\\min} = 62\\text{ specimens}',
        },
      ],
      answerFa: 'فاصله اطمینان ۹۵٪ میانگین برابر $[32.75,\\; 36.05]\\,\\text{MPa}$ است و برای دستیابی به دقت $\\pm 1.0\\,\\text{MPa}$ حداقل به $62$ نمونه نیاز است.',
      answerEn: '95% CI is $[32.75,\\; 36.05]\\,\\text{MPa}$; achieving $E \\le 1.0\\,\\text{MPa}$ requires at least $62$ cylinders.',
    },
    diagramType: 'math_h_ci_regression',
    diagramCaptionFa: 'سمت چپ: کوچک شدن عرض فاصله اطمینان متناسب با $1/\\sqrt{n}$ هنگام افزایش حجم نمونه از ۹ به ۳۶ و ۱۴۴؛ سمت راست: برازش کمترین مربعات.',
    diagramCaptionEn: 'Left: Confidence interval shrinking as $1/\\sqrt{n}$ from $n=9$ to $36$ and $144$; Right: OLS regression.',
    commonMistakesFa: [
      'اشتباه گرفتن فاصله اطمینان میانگین ($\\bar{x} \\pm t\\,s/\\sqrt{n}$) با بازه پیش‌بینی تک‌نمونه جدید! حتی با $n=1000$ که میانگین دقیق مشخص می‌شود، تک‌استوانه‌های بتن همچنان پراکندگی ذاتی $\\pm 1.645\\sigma$ دارند.',
      'استفاده از $z=1.96$ برای نمونه‌های خیلی کوچک (مثلاً $n=5$ که $t_{0.025,4} = 2.776$ است، یعنی ۴۲٪ پهن‌تر از $z$!).',
    ],
    commonMistakesEn: [
      'Confusing a confidence interval for the mean with a prediction interval for an individual future specimen.',
      'Using $z=1.96$ on small samples (e.g., $n=5$ where $t_{0.025,4}=2.776$, 42% wider!).',
    ],
    practicalNotesFa: [
      'در آزمایشگاه مجازی ۱۱ اسلایدر $n$ را از ۱۰ به ۴۰ و سپس ۱۶۰ ببرید و باریک شدن نوار طلایی فاصله اطمینان را به‌چشم ببینید؛ سپس چندین بار دکمه «نمونه‌گیری مجدد» را بزنید تا ببینید در حدود ۵٪ موارد (در سطح ۹۵٪) بازه به شکل طبیعی شامل $\\mu$ نیست.',
      'نمونه‌گیری باید تصادفی و بدون سوگیری باشد؛ انتخاب عمدی بهترین بچ بتن برای نمونه‌گیری کل اعتبار آماری فاصله اطمینان را نابود می‌کند.',
    ],
    practicalNotesEn: [
      'Slide $n$ in Virtual Lab 11 from 10 to 40 to 160 and click resample repeatedly to watch ~5% of 95% CIs naturally miss $\\mu$.',
      'Confidence intervals assume unbiased random sampling; cherry-picking field batches invalidates statistical guarantees.',
    ],
    exercises: [
      {
        id: 'ex_h3_1',
        questionFa: 'اگر در یک آزمایشگاه با $n=16$ نمونه عرض کل فاصله اطمینان ۹۵٪ برابر $4.0\\,\\text{MPa}$ باشد، برای کاهش عرض کل به $2.0\\,\\text{MPa}$ (با همان $s$) تقریباً چند نمونه لازم است؟',
        questionEn: 'If $n=16$ gives a 95% CI total width of $4.0\\,\\text{MPa}$, approximately how many samples are needed to halve the width to $2.0\\,\\text{MPa}$?',
        solutionFa: 'چون عرض بازه با $1/\\sqrt{n}$ متناسب است، نصف کردن عرض نیازمند $4\\times$ کردن حجم نمونه است: $n \\approx 4 \\times 16 = 64$ نمونه (و به علت کوچک‌تر شدن ضریب $t$ از $2.131$ به $1.998$، حدود $57$ نمونه کافی خواهد بود).',
        solutionEn: 'Halving width requires roughly $4\\times 16 = 64$ samples (slightly fewer, ~57, due to $t$ shrinking toward $z$).',
        solutionLatex: 'n_2 \\approx 4\\,n_1 = 64',
      },
    ],
    summaryFa:
      'قضیه حد مرکزی و توزیع $t$ استودنت ابزار تبدیل داده‌های محدود آزمایشگاهی به بازه‌های اطمینان علمی و طراحی تعداد بهینه آزمایش‌های کارگاهی هستند.',
    summaryEn:
      'The CLT and Student-$t$ distribution translate finite lab samples into rigorous confidence intervals and optimal field sampling plans.',
    references: [
      'Devore, Probability and Statistics for Engineering and the Sciences (9th Ed.) — Chapters 5–7',
      'Montgomery & Runger, Applied Statistics and Probability for Engineers (8th Ed.) — Chapters 7–8',
      'OpenStax, Introductory Statistics — Chapters 7–8 (Open Access)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'stats_dist_lab',
      bibliographyIds: ['bib_devore_9e', 'bib_montgomery_8e', 'bib_openstax_stats'],
      crossFacultyLinks: [
        { facultyId: 'fac05', lessonId: 'f5_concrete_lab_ndt', labelFa: 'آزمایشگاه بتن و پذیرش نمونه', labelEn: 'Concrete Lab Testing & Acceptance', relationFa: 'تعیین تعداد نمونه‌های لازم و فاصله اطمینان مقاومت بتن', relationEn: 'Sample sizing and confidence bounds in concrete lab tests', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h3_1', category: 'conceptual', frontFa: 'برای نصف کردن عرض فاصله اطمینان میانگین، حجم نمونه $n$ باید چند برابر شود؟', frontEn: 'By what factor must $n$ increase to halve a confidence interval width?', backFa: 'چهار برابر ($4n$)، زیرا خطای استاندارد به صورت $s/\\sqrt{n}$ کاهش می‌یابد.', backEn: 'Fourfold ($4n$), since standard error scales as $s/\\sqrt{n}$.' },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-H4: Hypothesis Testing, Regression, Correlation & Residuals
  // =========================================================================
  f12_h4: {
    subtopicId: 'f12_h4',
    facultyId: 'fac12',
    code: 'MATH-H4',
    titleFa: 'آزمون فرض، رگرسیون، همبستگی و تحلیل باقیمانده‌ها',
    titleEn: 'Hypothesis Testing, Regression, Correlation & Residual Analysis',
    prerequisitesFa: [
      'نمونه‌گیری و فاصله اطمینان (درس MATH-H3)',
      'تجزیه QR و روش کمترین مربعات ماتریسی (درس MATH-D5)',
    ],
    prerequisitesEn: [
      'Sampling & Confidence Intervals (MATH-H3)',
      'QR Factorization & Matrix Least Squares (MATH-D5)',
    ],
    learningObjectivesFa: [
      'تنظیم فرضیه صفر $H_0$ و مقابل $H_1$، تفسیر دقیق $p$-value و تفکیک خطای نوع اول ($\\alpha$) و خطای نوع دوم ($\\beta$).',
      'برازش مدل رگرسیون خطی و چندجمله‌ای به روش کمترین مربعات معمولی (OLS) و استخراج پارامترهای فیزیکی (مانند $c$ و $\\phi$ خاک).',
      'ارزیابی کیفیت برازش با $R^2$، $R^2_{\\text{adj}}$، $\\text{RMSE}$ و تشخیص داده‌های پرت یا غیرخطی از روی نمودار باقیمانده‌ها $e_i$.',
    ],
    learningObjectivesEn: [
      'Formulate $H_0$ vs. $H_1$, interpret $p$-values accurately, and balance Type I ($\\alpha$) vs. Type II ($\\beta$) engineering risks.',
      'Fit linear and polynomial OLS regression models and extract physical parameters such as Mohr-Coulomb $c$ and $\\phi$.',
      'Audit model adequacy using $R^2$, $R^2_{\\text{adj}}$, RMSE, and diagnostic residual plots $e_i = y_i - \\hat{y}_i$.',
    ],
    introductionFa:
      'مهندس ژئوتکنیک چهار نقطه آزمایش برش مستقیم دارد و می‌خواهد چسبندگی $c$ و زاویه اصطکاک $\\phi$ خاک را استخراج کند؛ یا مهندس بتن می‌پرسد آیا افزودنی جدید واقعاً مقاومت بتن را افزایش داده یا تفاوت مشاهده‌شده صرفاً تصادفی است؟ آزمون فرض و رگرسیون دو ابزار کلیدی برای استخراج قانون علمی از داده‌های پراکنده هستند.',
    introductionEn:
      'Whether fitting a Mohr-Coulomb shear envelope to triaxial soil tests or deciding if a concrete admixture truly improves strength beyond random scatter, hypothesis testing and OLS regression turn noisy lab measurements into defensible engineering laws.',
    conceptualExplanationFa: [
      '۱. منطق آزمون فرض و $p$-value: فرضیه صفر $H_0$ وضعیت پایه (مثلاً «افزودنی اثری ندارد: $\\mu = 35\\,\\text{MPa}$») است. آماره آزمون (مثلاً $t_0 = (\\bar{x}-\\mu_0)/(s/\\sqrt{n})$) فاصله داده از $H_0$ را بر حسب خطای استاندارد می‌سنجد. اگر $p$-value کمتر از سطح معناداری $\\alpha$ (معمولاً $0.05$) باشد، $H_0$ رد می‌شود. خطای نوع اول ($\\alpha$) یعنی رد کردن بتن سالم (ضرر پیمانکار) و خطای نوع دوم ($\\beta$) یعنی پذیرش بتن ضعیف (خطر ایمنی سازه!).',
      '۲. رگرسیون کمترین مربعات معمولی (OLS): بهترین خط $\\hat{y} = b_0 + b_1 x$ خطی است که مجموع مربعات خطاهای قائم $\\text{SSE} = \\sum (y_i - \\hat{y}_i)^2$ را کمینه کند. در برازش پوش گسیختگی موهر-کولمب $\\tau_f = c + \\sigma_n \\tan\\phi$، عرض از مبدأ $b_0$ همان چسبندگی $c$ و شیب $b_1$ برابر $\\tan\\phi$ است.',
      '۳. ضریب تعیین $R^2$ و دام همبستگی-علیت: $R^2 = 1 - \\text{SSE}/\\text{SST}$ سهم واریانس توضیح‌داده‌شده توسط مدل را نشان می‌دهد، اما دو تله خطرناک دارد: اول، افزایش درجه چندجمله‌ای همیشه $R^2$ را بالا می‌برد حتی اگر بیش‌برازش (Overfitting) رخ دهد (پس $R^2_{\\text{adj}}$ را بررسی کنید)؛ دوم، همبستگی آماری لزوماً به معنای رابطه علت و معلولی نیست.',
      '۴. تحلیل باقیمانده‌ها ($e_i = y_i - \\hat{y}_i$): در یک مدل درست، نقاط نمودار باقیمانده باید به‌صورت تصادفی و بدون الگو پیرامون خط صفر پخش شوند. اگر نمودار باقیمانده شکل قوسی (U-شکل) داشت یعنی مدل خطی ناکافی و رابطه غیرخطی است (مثل رابطه $w/c$ و مقاومت بتن)؛ و یک نقطه بسیار دور نشانه داده پرت (Outlier) است.',
    ],
    conceptualExplanationEn: [
      '1. Hypothesis testing: $t_0 = (\\bar{x}-\\mu_0)/(s/\\sqrt{n})$ tests $H_0$; Type I error ($\\alpha$) rejects good material (producer risk), while Type II error ($\\beta$) accepts deficient material (consumer/safety risk).',
      '2. OLS regression minimizes $\\text{SSE} = \\sum (y_i - \\hat{y}_i)^2$; in soil shear tests $\\tau_f = c + \\sigma_n\\tan\\phi$, $b_0=c$ and $b_1=\\tan\\phi$.',
      '3. $R^2$ vs. $R^2_{\\text{adj}}$: raw $R^2$ always rises when adding polynomial terms even under overfitting; inspect $R^2_{\\text{adj}}$ and RMSE.',
      '4. Residual diagnostics: random scatter around zero confirms linearity; curved patterns signal missing nonlinearity (like concrete $w/c$), and isolated spikes flag lab outliers.',
    ],
    definitions: [
      {
        termFa: 'مقدار $p$ ($p$-value)',
        termEn: '$p$-value',
        defFa: 'احتمال مشاهده آماره‌ای حداقل به اندازه نمونه فعلی افراطی، به شرط درست بودن فرضیه صفر $H_0$ (هرگز برابر احتمال درست بودن $H_0$ نیست!).',
        defEn: 'Probability of observing a test statistic at least as extreme as the sample assuming $H_0$ is true.',
      },
      {
        termFa: 'باقیمانده ($e_i = y_i - \\hat{y}_i$)',
        termEn: 'Residual ($e_i = y_i - \\hat{y}_i$)',
        defFa: 'اختلاف میان مقدار واقعی اندازه‌گیری‌شده در آزمایشگاه و مقدار پیش‌بینی‌شده توسط مدل رگرسیون.',
        defEn: 'Vertical discrepancy between observed lab value $y_i$ and model prediction $\\hat{y}_i$.',
      },
    ],
    formulas: [
      {
        nameFa: 'آماره آزمون $t$ و ضرایب رگرسیون خطی ساده OLS',
        nameEn: 'One-Sample t-Statistic & Simple Linear OLS Estimators',
        latex: 't_0 = \\frac{\\bar{x} - \\mu_0}{s/\\sqrt{n}}, \\qquad b_1 = \\frac{S_{xy}}{S_{xx}} = \\frac{\\sum (x_i-\\bar{x})(y_i-\\bar{y})}{\\sum (x_i-\\bar{x})^2}, \\qquad b_0 = \\bar{y} - b_1\\bar{x}',
        symbolsFa: '$S_{xx}$: مجموع مربعات $x$؛ $S_{xy}$: مجموع حاصل‌ضرب‌های متقاطع؛ $b_1$: شیب خط؛ $b_0$: عرض از مبدأ.',
        symbolsEn: '$S_{xx}$: sum of $x$ squares; $S_{xy}$: cross-product sum; $b_1$: slope; $b_0$: intercept.',
      },
      {
        nameFa: 'ضریب تعیین $R^2$، $R^2$ تعدیل‌شده و خطای استاندارد برآورد',
        nameEn: 'Coefficient of Determination $R^2$, Adjusted $R^2$ & RMSE',
        latex: 'R^2 = 1 - \\frac{\\text{SSE}}{\\text{SST}}, \\qquad R^2_{\\text{adj}} = 1 - (1-R^2)\\frac{n-1}{n-p}, \\qquad s_e = \\sqrt{\\frac{\\text{SSE}}{n-p}}',
        symbolsFa: '$p$: تعداد پارامترهای مدل (در خطی $p=2$)؛ $\\text{SSE}=\\sum e_i^2$؛ $\\text{SST}=\\sum (y_i-\\bar{y})^2$.',
        symbolsEn: '$p$: number of model parameters ($p=2$ for linear); $\\text{SSE}=\\sum e_i^2$; $\\text{SST}=\\sum (y_i-\\bar{y})^2$.',
      },
    ],
    units: [
      { quantityFa: 'شیب $b_1$ و عرض از مبدأ $b_0$', quantityEn: 'Slope $b_1$ & Intercept $b_0$', siUnit: 'unit(y)/unit(x) ; unit(y)', noteFa: 'در موهر-کولمب $b_1 = \\tan\\phi$ بی‌بعد و $b_0 = c$ بر حسب kPa است', noteEn: 'In Mohr-Coulomb, $b_1=\\tan\\phi$ is dimensionless and $b_0=c$ is in kPa' },
      { quantityFa: 'ضریب تعیین $R^2$ و همبستگی $r$', quantityEn: '$R^2$ & Pearson $r$', siUnit: 'dimensionless', noteFa: '$0 \\le R^2 \\le 1$ و $-1 \\le r \\le 1$', noteEn: 'Dimensionless goodness-of-fit measures' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): برازش خط موهر-کولمب روی ۴ آزمایش برش مستقیم خاک',
      titleEn: 'Worked Example (Hypothetical): Mohr-Coulomb OLS Fit to 4 Direct Shear Tests',
      givenFa: 'در ۴ آزمایش برش مستقیم خاک (داده آموزشی فرضی)، تنش قائم $\\sigma_n$ و مقاومت برشی $\\tau_f$ (بر حسب $\\text{kPa}$) برابرند با: $(50, 48)$، $(100, 76)$، $(150, 108)$ و $(200, 136)$. پارامترهای چسبندگی $c$، زاویه اصطکاک داخلی $\\phi$ و ضریب $R^2$ را محاسبه کنید.',
      givenEn: 'Four hypothetical soil direct shear tests give $(\\sigma_n, \\tau_f)$ in kPa: $(50,48), (100,76), (150,108), (200,136)$. Find cohesion $c$, friction angle $\\phi$, and $R^2$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه میانگین‌ها ($\\bar{x} = 125\\,\\text{kPa}$، $\\bar{y} = 92\\,\\text{kPa}$) و مجموع‌های $S_{xx}, S_{yy}, S_{xy}$:',
          en: 'Step 1 — Means ($\\bar{x}=125$, $\\bar{y}=92$) and centered sums:',
          latex: 'S_{xx} = (-75)^2 + (-25)^2 + 25^2 + 75^2 = 12{,}500, \\quad S_{xy} = (-75)(-44)+(-25)(-16)+(25)(16)+(75)(44) = 7{,}400',
        },
        {
          fa: 'گام ۲ — محاسبه شیب $\\tan\\phi$، زاویه اصطکاک $\\phi$ و چسبندگی $c$:',
          en: 'Step 2 — Slope $\\tan\\phi$, friction angle $\\phi$, and cohesion $c$:',
          latex: 'b_1 = \\tan\\phi = \\frac{7{,}400}{12{,}500} = 0.592 \\;\\Rightarrow\\; \\phi = \\arctan(0.592) = 30.63^\\circ, \\qquad c = b_0 = 92 - 0.592(125) = 18.0\\,\\text{kPa}',
        },
        {
          fa: 'گام ۳ — محاسبه باقیمانده‌ها و ضریب تعیین ($S_{yy} = 4{,}384$):',
          en: 'Step 3 — Residuals and $R^2$ ($S_{yy}=4{,}384$):',
          latex: 'R^2 = \\frac{S_{xy}^2}{S_{xx}S_{yy}} = \\frac{7{,}400^2}{12{,}500 \\times 4{,}384} = 0.9993, \\qquad \\text{SSE} = 0.4^2 + (-1.2)^2 + 1.2^2 + (-0.4)^2 = 3.20\\,\\text{kPa}^2',
        },
      ],
      answerFa: 'پوش گسیختگی خاک برابر $\\hat{\\tau}_f = 18.0 + 0.592\\,\\sigma_n$ با چسبندگی $c = 18.0\\,\\text{kPa}$، زاویه اصطکاک $\\phi = 30.63^\\circ$ و $R^2 = 0.9993$ است.',
      answerEn: 'Fitted Mohr-Coulomb line $\\hat{\\tau}_f = 18.0 + 0.592\\,\\sigma_n$ with $c = 18.0\\,\\text{kPa}$, $\\phi = 30.63^\\circ$, and $R^2 = 0.9993$.',
    },
    diagramType: 'math_h_ci_regression',
    diagramCaptionFa: 'سمت راست: برازش خط کمترین مربعات موهر-کولمب و نمایش خطاهای قائم (باقیمانده‌ها $e_i$) که مجموع مربعات آن‌ها کمینه می‌شود.',
    diagramCaptionEn: 'Right: Mohr-Coulomb OLS regression line illustrating vertical residuals $e_i$ whose squared sum is minimized.',
    commonMistakesFa: [
      'برون‌یابی کورکورانه مدل رگرسیون بسیار بیرون از بازه داده‌های آزمایشی (مثلاً استفاده از خط برازش‌شده در تنش کم برای تنش‌های بسیار زیاد که پوش خاک خمیده می‌شود).',
      'حذف بدون بررسی داده پرت یا برعکس، نادیده گرفتن اثر اهرمی یک خطای ثبت آزمایشگاهی روی زاویه اصطکاک $\\phi$.',
    ],
    commonMistakesEn: [
      'Blindly extrapolating a linear regression far outside the tested stress or $w/c$ range where physical curvature occurs.',
      'Deleting outliers without investigating lab errors—or ignoring how one leverage outlier distorts $\\phi$ and $c$.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه مجازی ۱۳ دکمه «افزودن یک داده پرت» را روی داده موهر-کولمب بزنید و ببینید چطور یک خطای ثبت واحد می‌تواند زاویه اصطکاک $\\phi$ و $R^2$ را تغییر دهد و در نمودار باقیمانده فوراً آشکار شود.',
      'در آزمایشگاه ۱۳ داده نسبت آب به سیمان بتن ($w/c$) را انتخاب کنید و تفاوت الگوی قوسی باقیمانده در برازش درجه ۱ را با درجه ۲ مقایسه کنید.',
    ],
    practicalNotesEn: [
      'Click "Inject Lab Outlier" in Virtual Lab 13 on Mohr-Coulomb data to see leverage distort $c, \\phi$, and spike the residual chart.',
      'Compare degree 1 vs. degree 2 on the concrete $w/c$ dataset in Lab 13 to see curved residuals disappear.',
    ],
    exercises: [
      {
        id: 'ex_h4_1',
        questionFa: 'در کنترل کیفیت یک کارخانه بتن، با $n=16$ نمونه، میانگین $\\bar{x}=33.2\\,\\text{MPa}$ و $s=3.2\\,\\text{MPa}$ ثبت شده است. برای آزمون فرض $H_0: \\mu = 35\\,\\text{MPa}$ در برابر $H_1: \\mu < 35\\,\\text{MPa}$ در سطح $\\alpha=0.05$ ($t_{0.05,15} = 1.753$) چه نتیجه‌ای می‌گیرید؟',
        questionEn: 'For $n=16$ concrete cylinders, $\\bar{x}=33.2\\,\\text{MPa}$, $s=3.2\\,\\text{MPa}$. Test $H_0: \\mu=35$ vs. $H_1: \\mu<35$ at $\\alpha=0.05$ ($t_{0.05,15}=1.753$).',
        solutionFa: 'آماره آزمون $t_0 = (33.2 - 35)/(3.2/4) = -1.8/0.8 = -2.25$ است. چون $t_0 = -2.25 < -1.753$، فرضیه صفر در سطح ۵٪ رد می‌شود و شواهد آماری معناداری از افت مقاومت وجود دارد.',
        solutionEn: '$t_0 = (33.2-35)/(3.2/4) = -2.25 < -1.753$, so reject $H_0$ at $\\alpha=0.05$: statistically significant strength drop.',
        solutionLatex: 't_0 = \\frac{33.2 - 35.0}{3.2/\\sqrt{16}} = -2.25 < -1.753',
      },
    ],
    summaryFa:
      'آزمون فرض تصمیم‌گیری علمی در برابر شانس تصادفی را ممکن می‌سازد و رگرسیون OLS همراه با نمودار باقیمانده‌ها، روش استاندارد استخراج روابط تجربی معتبر در ژئوتکنیک، بتن و ترافیک است.',
    summaryEn:
      'Hypothesis testing guards against random noise in engineering decisions, while OLS regression paired with residual diagnostics extracts defensible empirical laws.',
    references: [
      'Montgomery & Runger, Applied Statistics and Probability for Engineers (8th Ed.) — Chapters 9–12',
      'Devore, Probability and Statistics for Engineering and the Sciences (9th Ed.) — Chapters 8, 12–13',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'regression_lab',
      bibliographyIds: ['bib_montgomery_8e', 'bib_devore_9e'],
      crossFacultyLinks: [
        { facultyId: 'fac03', lessonId: 'f3_shear_strength', labelFa: 'برازش پارامترهای مقاومت برشی خاک', labelEn: 'Mohr-Coulomb Shear Fitting', relationFa: 'استخراج مستقیم $c$ و $\\phi$ با کمترین مربعات از آزمایش برش مستقیم و سه‌محوری', relationEn: 'Direct extraction of $c$ and $\\phi$ via OLS on shear test data', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h4_1', category: 'conceptual', frontFa: 'اگر نمودار باقیمانده‌های رگرسیون خطی شکل قوسی (U-شکل) داشته باشد چه معنایی دارد؟', frontEn: 'What does a U-shaped residual plot indicate in linear regression?', backFa: 'نشان می‌دهد رابطه واقعی غیرخطی است و مدل خطی دچار خطای ساختاری است؛ باید مدل غیرخطی یا چندجمله‌ای بررسی شود.', backEn: 'The underlying relationship is nonlinear; a curved or transformed model is needed.' },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-H5: Engineering Time-Series Analysis & Monte Carlo Simulation
  // =========================================================================
  f12_h5: {
    subtopicId: 'f12_h5',
    facultyId: 'fac12',
    code: 'MATH-H5',
    titleFa: 'تحلیل سری زمانی مهندسی و شبیه‌سازی مونت‌کارلو',
    titleEn: 'Engineering Time-Series Analysis & Monte Carlo Simulation',
    prerequisitesFa: ['آزمون فرض، رگرسیون و تحلیل باقیمانده‌ها (درس MATH-H4)'],
    prerequisitesEn: ['Hypothesis Testing, Regression & Residuals (MATH-H4)'],
    learningObjectivesFa: [
      'تفکیک مؤلفه‌های یک سری زمانی مهندسی (روند، فصلی‌بودن، خودهمبستگی و نویز) در داده‌های بارش، ترافیک و پایش نشست سازه.',
      'طراحی الگوریتم شبیه‌سازی مونت‌کارلو با تبدیل معکوس CDF و نمونه‌گیری باکس-مولر برای برآورد احتمال شکست $P_f$.',
      'محاسبه خطای استاندارد مونت‌کارلو $\\text{SE}(\\hat{P}_f)$ و تعداد تکرار لازم $N$ برای دقت هدف در ریسک سازه و پروژه.',
    ],
    learningObjectivesEn: [
      'Decompose engineering time series (trend, seasonality, autocorrelation, noise) in rainfall, traffic, and structural monitoring.',
      'Implement Monte Carlo simulation using inverse-CDF sampling and Box-Muller transforms to estimate failure probability $P_f$.',
      'Compute Monte Carlo standard error $\\text{SE}(\\hat{P}_f)$ and required trial count $N$ for target precision.',
    ],
    introductionFa:
      'بسیاری از مسائل واقعی عمران—مانند ترکیب ۱۰ فعالیت تصادفی در زمان‌بندی پروژه، پایداری شیروانی چندلایه یا پاسخ غیرخطی یک پل—فرمول بسته تحلیلی ندارند! در چنین مواردی، شبیه‌سازی مونت‌کارلو مانند یک «آزمایشگاه مجازی میلیون‌تایی» هزاران سناریوی ممکن را اجرا می‌کند و احتمال شکست را مستقیماً می‌شمارد.',
    introductionEn:
      'Many real civil systems—multi-layer slopes, stochastic construction schedules, and nonlinear bridges—lack closed-form probability integrals. Monte Carlo simulation acts as a virtual laboratory running thousands of realizations to estimate failure risk directly.',
    conceptualExplanationFa: [
      '۱. تحلیل سری زمانی در مهندسی عمران: برخلاف نمونه‌های مستقل آزمایشگاهی، داده‌های پایش نشست سد، دبی ماهانه رودخانه یا حجم ترافیک روزانه به زمان وابسته‌اند: $Y_t = T_t + S_t + \\varepsilon_t$ (روند بلندمدت + نوسان فصلی + جزء تصادفی). استفاده از میانگین متحرک (Moving Average) نویز کوتاه‌مدت را فیلتر کرده و روند واقعی نشست یا تغییر اقلیم را نمایان می‌کند؛ همچنین خودهمبستگی (Autocorrelation) نشان می‌دهد دبی امروز به دبی دیروز وابسته است.',
      '۲. ایده محوری شبیه‌سازی مونت‌کارلو: به جای حل انتگرال چندبعدی $P_f = \\iint_{g(\\mathbf{x})<0} f_{\\mathbf{X}}(\\mathbf{x})\\,d\\mathbf{x}$، در هر تکرار $i = 1 \\dots N$ مقادیر تصادفی از توزیع ورودی‌ها تولید می‌کنیم، تابع حد $g(\\mathbf{x}^{(i)}) = R^{(i)} - S^{(i)}$ را محاسبه می‌کنیم و نسبت موارد شکست را می‌شماریم: $\\hat{P}_f = N_f / N$.',
      '۳. تولید متغیر تصادفی از توزیع دلخواه: با یک مولد عدد تصادفی یکنواخت $U \\sim U(0,1)$ و روش تبدیل معکوس $X = F_X^{-1}(U)$ می‌توان از هر توزیعی (مانند گامبل یا نمایی) نمونه گرفت؛ برای نرمال استاندارد نیز تبدیل باکس-مولر $Z = \\sqrt{-2\\ln U_1}\\cos(2\\pi U_2)$ دقیق و سریع است.',
      '۴. نرخ همگرایی $1/\\sqrt{N}$ و چالش رویدادهای نادر: خطای استاندارد مونت‌کارلو مستقل از بُعد مسئله است (مزیت عظیم در مسائل چندمتغیره!) اما با نرخ کند $1/\\sqrt{N}$ کاهش می‌یابد: $\\text{CoV}(\\hat{P}_f) \\approx \\sqrt{(1-P_f)/(N P_f)}$. برای $P_f = 10^{-4}$ و خطای نسبی $10\\%$ به حدود $N \\approx 10^6$ تکرار (یا روش‌های کاهش واریانس مانند Latin Hypercube و Importance Sampling) نیاز است.',
    ],
    conceptualExplanationEn: [
      '1. Engineering time series ($Y_t = T_t + S_t + \\varepsilon_t$) exhibit trend, seasonality, and autocorrelation; moving averages expose long-term dam settlement or hydrologic trends.',
      '2. Monte Carlo replaces high-dimensional failure integrals with indicator counting $\\hat{P}_f = N_f / N$ over $N$ random realizations of $g(\\mathbf{x}) = R - S$.',
      '3. Random variates are generated from $U(0,1)$ via inverse-CDF $X = F^{-1}(U)$ or Box-Muller for normal variables.',
      '4. Convergence scales as $1/\\sqrt{N}$ independent of problem dimension, though very small $P_f$ demands huge $N$ or variance-reduction methods.',
    ],
    definitions: [
      {
        termFa: 'تابع حد (Limit State Function, $g(\\mathbf{x})$)',
        termEn: 'Limit State Function ($g(\\mathbf{x})$)',
        defFa: 'مرز ریاضی بین ناحیه ایمن ($g > 0$) و ناحیه شکست ($g \\le 0$)؛ در ساده‌ترین حالت $g = R - S$.',
        defEn: 'Boundary separating safe states ($g>0$) from failure ($g\\le 0$), canonically $g = R - S$.',
      },
      {
        termFa: 'خودهمبستگی تأخیر $k$ ($r_k$)',
        termEn: 'Lag-$k$ Autocorrelation ($r_k$)',
        defFa: 'همبستگی یک سری زمانی با نسخه تأخیریافته خودش ($Y_t$ و $Y_{t-k}$)؛ در دبی رودخانه‌ها و ترافیک بسیار مهم است.',
        defEn: 'Correlation between a time series $Y_t$ and its lagged copy $Y_{t-k}$.',
      },
    ],
    formulas: [
      {
        nameFa: 'برآوردگر مونت‌کارلو، خطای استاندارد و ضریب تغییرات تخمین',
        nameEn: 'Monte Carlo Estimator, Standard Error & Estimator CoV',
        latex: '\\hat{P}_f = \\frac{1}{N}\\sum_{i=1}^N I\\!\\big(g(\\mathbf{x}^{(i)}) < 0\\big) = \\frac{N_f}{N}, \\qquad \\text{SE}(\\hat{P}_f) = \\sqrt{\\frac{\\hat{P}_f(1-\\hat{P}_f)}{N}}, \\qquad \\text{CoV}(\\hat{P}_f) \\approx \\sqrt{\\frac{1-\\hat{P}_f}{N\\,\\hat{P}_f}}',
        symbolsFa: '$I(\\cdot)$: تابع نشانگر ($1$ در شکست و $0$ در ایمنی)؛ $N$: تعداد کل تکرارها؛ $N_f$: تعداد شکست‌ها.',
        symbolsEn: '$I(\\cdot)$: indicator function; $N$: total trials; $N_f$: observed failure count.',
      },
      {
        nameFa: 'روش تبدیل معکوس و تبدیل باکس-مولر',
        nameEn: 'Inverse-CDF Sampling & Box-Muller Transform',
        latex: 'X = F_X^{-1}(U), \\qquad Z = \\sqrt{-2\\ln U_1}\\cos(2\\pi U_2) \\sim N(0,1)',
        symbolsFa: '$U, U_1, U_2 \\sim U(0,1)$: اعداد تصادفی یکنواخت مستقل.',
        symbolsEn: '$U, U_1, U_2 \\sim U(0,1)$: independent uniform random numbers.',
      },
    ],
    units: [
      { quantityFa: 'تعداد تکرار ($N, N_f$)', quantityEn: 'Trials & Failures', siUnit: 'count', noteFa: 'عدد صحیح مثبت', noteEn: 'Positive integer' },
      { quantityFa: 'احتمال شکست ($\\hat{P}_f$)', quantityEn: 'Failure Probability', siUnit: 'dimensionless (0–1)', noteFa: 'اغلب به صورت درصد یا $10^{-k}$ گزارش می‌شود', noteEn: 'Reported as fraction, percent, or $10^{-k}$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): ارزیابی دقت شبیه‌سازی مونت‌کارلو با $N = 10{,}000$ تکرار',
      titleEn: 'Worked Example (Hypothetical): Assessing Precision of an $N=10{,}000$ Monte Carlo Run',
      givenFa: 'در یک شبیه‌سازی مونت‌کارلو برای پایداری شیروانی (داده آموزشی فرضی)، از $N = 10{,}000$ تکرار مستقل، در $N_f = 24$ مورد ضریب اطمینان کمتر از ۱ ($g < 0$) شده است. (الف) $\\hat{P}_f$ و خطای استاندارد آن و (ب) حداقل تعداد تکرار لازم برای رساندن ضریب تغییرات تخمین به $\\text{CoV}(\\hat{P}_f) \\le 10\\%$ را محاسبه کنید.',
      givenEn: 'A slope-stability Monte Carlo run (hypothetical) yields $N_f = 24$ failures out of $N=10{,}000$ trials. Compute (a) $\\hat{P}_f$ and $\\text{SE}(\\hat{P}_f)$ and (b) required $N$ for $\\text{CoV}(\\hat{P}_f) \\le 10\\%$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه احتمال شکست تجربی:',
          en: 'Step 1 — Empirical failure probability:',
          latex: '\\hat{P}_f = \\frac{24}{10{,}000} = 0.0024 = 0.24\\%',
        },
        {
          fa: 'گام ۲ — محاسبه خطای استاندارد و ضریب تغییرات فعلی تخمین:',
          en: 'Step 2 — Standard error and current estimator CoV:',
          latex: '\\text{SE}(\\hat{P}_f) = \\sqrt{\\frac{0.0024 \\times 0.9976}{10{,}000}} = 0.0004893, \\qquad \\text{CoV}(\\hat{P}_f) = \\frac{0.0004893}{0.0024} = 20.39\\%',
        },
        {
          fa: 'گام ۳ — حداقل تعداد تکرار $N_{\\text{req}}$ برای $\\text{CoV} \\le 0.10$:',
          en: 'Step 3 — Required trials $N_{\\text{req}}$ for $\\text{CoV} \\le 0.10$:',
          latex: 'N_{\\text{req}} = \\frac{1 - \\hat{P}_f}{\\hat{P}_f \\cdot (0.10)^2} = \\frac{0.9976}{0.0024 \\times 0.01} = 41{,}567\\text{ trials}',
        },
      ],
      answerFa: 'احتمال شکست $\\hat{P}_f = 0.24\\% \\pm 0.049\\%$ است (خطای نسبی $20.4\\%$) و برای رساندن خطای نسبی به $10\\%$ حداقل $41{,}567$ تکرار مونت‌کارلو لازم است.',
      answerEn: '$\\hat{P}_f = 0.24\\% \\pm 0.049\\%$ (relative CoV $20.4\\%$); reaching $10\\%$ CoV requires at least $41{,}567$ trials.',
    },
    diagramType: 'math_h_reliability_mc',
    diagramCaptionFa: 'شبیه‌سازی مونت‌کارلو با تولید هزاران زوج $(R,S)$ ناحیه تداخل $R<S$ (شکست قرمز) را مستقیماً نمونه‌برداری می‌کند.',
    diagramCaptionEn: 'Monte Carlo directly samples thousands of $(R, S)$ pairs to count the crimson failure tail $M = R - S < 0$.',
    commonMistakesFa: [
      'اعتماد به نتیجه مونت‌کارلو با $N=500$ وقتی احتمال شکست واقعی $0.001$ است (ممکن است صفر شکست مشاهده شود و مهندس به اشتباه گمان کند $P_f = 0$!).',
      'تولید متغیرهای ورودی مستقل در مونت‌کارلو هنگامی که در واقعیت همبسته هستند (مثلاً چسبندگی و اصطکاک خاک یا زمان فعالیت‌های موازی کارگاه).',
    ],
    commonMistakesEn: [
      'Trusting $N=500$ trials when true $P_f = 10^{-3}$: observing 0 failures does NOT mean $P_f = 0$.',
      'Sampling correlated civil inputs (e.g., soil $c$ and $\\phi$ or shared weather delays) as independent variables.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه مجازی ۱۲ تعداد تکرار را بین `500` و `10k` تغییر دهید و چند بار «اجرای مجدد مونت‌کارلو» را بزنید تا ثبات بالای تخمین در $N=10{,}000$ در برابر نوسان شدید در $N=500$ را ببینید.',
      'همیشه بذر تصادفی (Random Seed) شبیه‌سازی را در دفترچه محاسبات ثبت کنید تا نتایج مونت‌کارلو کاملاً بازتولیدپذیر باشند.',
    ],
    practicalNotesEn: [
      'Switch $N$ between `500` and `10k` in Virtual Lab 12 and re-run repeatedly to observe convergence stability.',
      'Always log the random seed in engineering calculation sheets so Monte Carlo outputs are 100% reproducible.',
    ],
    exercises: [
      {
        id: 'ex_h5_1',
        questionFa: 'نشست یک پی در ۴ ماه متوالی برابر $12,\\,15,\\,18,\\,23\\,\\text{mm}$ ثبت شده است. میانگین متحرک ۳ماهه (3-month moving average) برای دو پنجره متوالی چقدر است و چه روندی را نشان می‌دهد؟',
        questionEn: 'Monthly footing settlements over 4 months are $12, 15, 18, 23\\,\\text{mm}$. Compute the two 3-month moving averages.',
        solutionFa: 'پنجره اول: $(12+15+18)/3 = 15.0\\,\\text{mm}$؛ پنجره دوم: $(15+18+23)/3 = 18.67\\,\\text{mm}$. افزایش $+3.67\\,\\text{mm}$ بیانگر روند صعودی ادامه نشست است که نیازمند پایش بیشتر است.',
        solutionEn: 'Window 1: $15.0\\,\\text{mm}$; Window 2: $18.67\\,\\text{mm}$—showing a clear upward settlement trend.',
        solutionLatex: '\\text{MA}_1 = 15.0\\,\\text{mm}, \\qquad \\text{MA}_2 = \\frac{15+18+23}{3} = 18.67\\,\\text{mm}',
      },
    ],
    summaryFa:
      'سری‌های زمانی رفتار وابسته به زمان پدیده‌های عمرانی را آشکار می‌کنند و شبیه‌سازی مونت‌کارلو با کنترل تعداد تکرار $N$ و خطای استاندارد، ریسک سیستم‌های پیچیده و غیرخطی را بدون نیاز به انتگرال تحلیلی محاسبه می‌کند.',
    summaryEn:
      'Time-series analysis reveals trends and autocorrelation in civil monitoring, while Monte Carlo quantifies complex failure probabilities with explicit $1/\\sqrt{N}$ error bounds.',
    references: [
      'Ang & Tang, Probability Concepts in Engineering (2nd Ed., 2007) — Chapter 9 (Monte Carlo)',
      'Montgomery, Jennings & Kulahci, Introduction to Time Series Analysis and Forecasting',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'montecarlo_lab',
      bibliographyIds: ['bib_ang_tang_2e', 'bib_montgomery_8e'],
      crossFacultyLinks: [
        { facultyId: 'fac10', lessonId: 'f10_control', labelFa: 'تحلیل ریسک هزینه و زمان پروژه', labelEn: 'Project Cost & Schedule Risk', relationFa: 'کاربرد مونت‌کارلو در برآورد احتمال تأخیر و اضافه‌هزینه پروژه', relationEn: 'Monte Carlo risk simulation for project cost and schedule overruns', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h5_1', category: 'formula', frontFa: 'خطای استاندارد تخمین احتمال شکست در شبیه‌سازی مونت‌کارلو چیست؟', frontEn: 'What is the standard error of a Monte Carlo failure probability estimate?', backFa: '$\\text{SE}(\\hat{P}_f) = \\sqrt{\\hat{P}_f(1-\\hat{P}_f)/N}$؛ برای نصف کردن خطا باید $N$ را چهار برابر کرد.', backEn: '$\\text{SE}(\\hat{P}_f) = \\sqrt{\\hat{P}_f(1-\\hat{P}_f)/N}$; halving error requires $4N$ trials.', latex: '\\text{SE}(\\hat{P}_f) = \\sqrt{\\frac{\\hat{P}_f(1-\\hat{P}_f)}{N}}' },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-H6: Reliability, Uncertainty Analysis & Civil LRFD Applications
  // =========================================================================
  f12_h6: {
    subtopicId: 'f12_h6',
    facultyId: 'fac12',
    code: 'MATH-H6',
    titleFa: 'قابلیت اعتماد، تحلیل عدم قطعیت و کاربرد در بارگذاری، مقاومت و کنترل کیفیت',
    titleEn: 'Reliability, Uncertainty Analysis & Civil Engineering Applications',
    prerequisitesFa: ['تحلیل سری زمانی مهندسی و شبیه‌سازی مونت‌کارلو (درس MATH-H5)'],
    prerequisitesEn: ['Engineering Time-Series & Monte Carlo Simulation (MATH-H5)'],
    learningObjectivesFa: [
      'تفکیک عدم قطعیت تصادفی طبیعی (Aleatory) از عدم قطعیت معرفتی/مدل‌سازی (Epistemic) در مهندسی عمران.',
      'محاسبه شاخص قابلیت اعتماد $\\beta$، احتمال شکست $P_f = \\Phi(-\\beta)$ و نقطه محتمل‌ترین شکست (MPP) در روش‌های نرمال و لوگ‌نرمال.',
      'تبیین پیوند ریاضی شاخص $\\beta$ با فلسفه آیین‌نامه LRFD ($\\phi R_n \\ge \\sum \\gamma_i Q_i$) و تحلیل خطر لرزه‌ای احتمالاتی (PSHA).',
    ],
    learningObjectivesEn: [
      'Distinguish natural aleatory uncertainty from epistemic modeling uncertainty in civil engineering.',
      'Compute reliability index $\\beta$, failure probability $P_f = \\Phi(-\\beta)$, and Most Probable Point (MPP) for Normal and Lognormal limit states.',
      'Connect target $\\beta$ mathematically to LRFD load/resistance factors ($\\phi R_n \\ge \\sum \\gamma_i Q_i$) and seismic hazard analysis.',
    ],
    introductionFa:
      'چرا در آیین‌نامه‌های مدرن طراحی سازه (LRFD / مبحث نهم و دهم) ضریب بار مرده $1.2$، ضریب بار زنده $1.6$ و ضریب کاهش مقاومت خمش بتن $0.90$ ولی برش $0.75$ است؟ این اعداد تصادفی یا سلیقه‌ای نیستند! آن‌ها دقیقاً از تئوری قابلیت اعتماد و شاخص $\\beta$ کالیبره شده‌اند تا اعضای سازه‌ای با عدم قطعیت‌های متفاوت، همگی به یک سطح ایمنی یکنواخت برسند.',
    introductionEn:
      'Why does LRFD use $1.2D + 1.6L$ and resistance factors $\\phi = 0.90$ for ductile bending versus $\\phi = 0.75$ for brittle shear? Those numbers are calibrated directly from structural reliability index $\\beta$ to achieve uniform safety across different uncertainties.',
    conceptualExplanationFa: [
      '۱. عدم قطعیت تصادفی (Aleatory) در برابر معرفتی (Epistemic): نوسان ذاتی زلزله، باد و مقاومت بتن در کارگاه تصادفی و غیرقابل حذف است؛ اما خطای ناشی از کمبود گمانه خاک یا ساده‌سازی معادلات تحلیلی معرفتی است و با آزمایش بیشتر یا مدل دقیق‌تر کاهش می‌یابد.',
      '۲. شاخص قابلیت اعتماد کرنل ($\\beta$): اگر مقاومت $R$ و بار $S$ مستقل و نرمال باشند، حاشیه ایمنی $M = R - S$ نیز نرمال با میانگین $\\mu_M = \\mu_R - \\mu_S$ و انحراف معیار $\\sigma_M = \\sqrt{\\sigma_R^2 + \\sigma_S^2}$ است. شاخص قابلیت اعتماد $\\beta = \\mu_M / \\sigma_M$ تعداد انحراف معیارهایی است که میانگین ایمنی از مرز شکست $M=0$ فاصله دارد! احتمال شکست دقیقاً $P_f = \\Phi(-\\beta)$ است (مثلاً $\\beta = 3.0 \\Rightarrow P_f \\approx 0.00135$ و $\\beta = 3.5 \\Rightarrow P_f \\approx 0.00023$).',
      '۳. چرا ضریب ایمنی کلاسیک ($\text{FS} = \\mu_R / \\mu_S$) گمراه‌کننده است؟ دو تیر می‌توانند هر دو ضریب ایمنی مرکزی $\\text{FS} = 1.6$ داشته باشند، اما تیری که پراکندگی بار و مقاومتش دو برابر است، احتمال شکستش ده‌ها برابر بیشتر خواهد بود! تنها $\\beta$ همزمان میانگین و پراکندگی را لحاظ می‌کند.',
      '۴. کالیبراسیون LRFD و ضرایب حساسیت ($\\alpha_R, \\alpha_S$): نقطه محتمل‌ترین شکست (MPP) روی مرز $r^* = s^*$ برابر $r^* = \\mu_R - \\alpha_R \\beta \\sigma_R$ و $s^* = \\mu_S + \\alpha_S \\beta \\sigma_S$ است (که $\\alpha_R = \\sigma_R / \\sigma_M$ و $\\alpha_S = \\sigma_S / \\sigma_M$). به همین دلیل باری که $\\text{CoV}$ بالاتری دارد (بار زنده یا زلزله نسبت به بار مرده) ضریب بار $\\gamma$ بزرگ‌تری می‌گیرد و شکست ترد (برش/اتصال) به علت $\\beta_{\\text{target}}$ بالاتر، ضریب $\\phi$ کوچک‌تری دارد.',
    ],
    conceptualExplanationEn: [
      '1. Aleatory (inherent randomness) vs. epistemic (model/data ignorance) uncertainty guides whether more site tests or larger safety factors are needed.',
      '2. Cornell reliability index $\\beta = (\\mu_R - \\mu_S)/\\sqrt{\\sigma_R^2+\\sigma_S^2}$ measures how many standard deviations the mean margin sits from failure $M=0$, giving $P_f = \\Phi(-\\beta)$.',
      '3. Central safety factor $\\mu_R/\\mu_S$ ignores dispersion; two designs with identical $\\text{FS}=1.6$ can differ in failure risk by orders of magnitude.',
      '4. Sensitivity factors $\\alpha_R, \\alpha_S$ locate the Most Probable Point (MPP) and mathematically generate LRFD partial factors $\\phi$ and $\\gamma_i$.',
    ],
    definitions: [
      {
        termFa: 'شاخص قابلیت اعتماد ($\\beta$)',
        termEn: 'Reliability Index ($\\beta$)',
        defFa: 'معیار بی‌بعد ایمنی احتمالاتی برابر فاصله میانگین حاشیه ایمنی از مرز شکست بر حسب $\\sigma_M$؛ در ساختمان‌های معمول هدف $\\beta \\approx 3.0$ برای اعضای شکل‌پذیر و $\\beta \\approx 3.5\\text{--}4.0$ برای اتصالات است.',
        defEn: 'Dimensionless safety measure $\\beta = \\mu_M/\\sigma_M$; typical building targets are $\\beta \\approx 3.0$ for ductile members and $3.5\\text{--}4.0$ for connections.',
      },
      {
        termFa: 'نقطه محتمل‌ترین شکست (MPP / Design Point)',
        termEn: 'Most Probable Point (MPP)',
        defFa: 'نقطه‌ای روی مرز شکست $g(r^*, s^*)=0$ با بیشترین چگالی احتمال وقوع که مبنای استخراج ضرایب جزئی $\\phi$ و $\\gamma$ است.',
        defEn: 'Point on the limit state $g(r^*,s^*)=0$ with maximum probability density, defining partial factors $\\phi$ and $\\gamma$.',
      },
    ],
    formulas: [
      {
        nameFa: 'شاخص قابلیت اعتماد نرمال و لوگ‌نرمال و احتمال شکست',
        nameEn: 'Normal & Lognormal Reliability Index $\\beta$ and $P_f$',
        latex: '\\beta_N = \\frac{\\mu_R - \\mu_S}{\\sqrt{\\sigma_R^2 + \\sigma_S^2}}, \\qquad \\beta_{LN} = \\frac{\\lambda_R - \\lambda_S}{\\sqrt{\\zeta_R^2 + \\zeta_S^2}}, \\qquad P_f = \\Phi(-\\beta)',
        symbolsFa: '$\\mu_R, \\sigma_R$: میانگین و انحراف معیار مقاومت؛ $\\mu_S, \\sigma_S$: میانگین و انحراف معیار اثر بار؛ $\\lambda, \\zeta$: پارامترهای لوگ‌نرمال.',
        symbolsEn: '$\\mu_R,\\sigma_R$: resistance mean/std; $\\mu_S,\\sigma_S$: load mean/std; $\\lambda,\\zeta$: lognormal parameters.',
      },
      {
        nameFa: 'ضرایب حساسیت و نقطه طراحی (MPP) مبنای LRFD',
        nameEn: 'Sensitivity Factors & Design Point (MPP) for LRFD',
        latex: '\\alpha_R = \\frac{\\sigma_R}{\\sigma_M}, \\quad \\alpha_S = \\frac{\\sigma_S}{\\sigma_M}, \\qquad r^* = \\mu_R(1 - \\alpha_R \\beta V_R), \\quad s^* = \\mu_S(1 + \\alpha_S \\beta V_S)',
        symbolsFa: '$V_R = \\sigma_R/\\mu_R$ و $V_S = \\sigma_S/\\mu_S$ ضرایب تغییرات مقاومت و بار؛ در نقطه طراحی $r^* = s^*$.',
        symbolsEn: '$V_R, V_S$: resistance and load CoVs; at the design point $r^* = s^*$.',
      },
    ],
    units: [
      { quantityFa: 'مقاومت $R$، بار $S$ و حاشیه $M$', quantityEn: 'Resistance $R$, Load $S$, Margin $M$', siUnit: 'kN or kN·m', noteFa: 'همگی باید در یک واحد سازگار باشند', noteEn: 'Must share identical consistent SI units' },
      { quantityFa: 'شاخص $\\beta$ و ضرایب $\\alpha_R, \\alpha_S$', quantityEn: 'Reliability Index $\\beta$ & Sensitivity', siUnit: 'dimensionless', noteFa: '$\\alpha_R^2 + \\alpha_S^2 = 1$', noteEn: 'Unit-norm direction cosines $\\alpha_R^2 + \\alpha_S^2 = 1$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): محاسبه شاخص قابلیت اعتماد $\\beta$، $P_f$ و نقطه طراحی LRFD یک تیر',
      titleEn: 'Worked Example (Hypothetical): Computing Beam Reliability Index $\\beta$, $P_f$ & MPP',
      givenFa: 'ظرفیت خمشی یک تیر (داده آموزشی فرضی) برابر $R \\sim N(\\mu_R = 260\\,\\text{kN}\\cdot\\text{m},\\; V_R = 10\\%)$ و لنگر بار مستقل برابر $S \\sim N(\\mu_S = 160\\,\\text{kN}\\cdot\\text{m},\\; V_S = 15\\%)$ است. شاخص قابلیت اعتماد $\\beta$، احتمال شکست $P_f$ و نقطه طراحی $(r^*, s^*)$ را محاسبه کنید.',
      givenEn: 'A beam (hypothetical) has flexural capacity $R \\sim N(260\\,\\text{kN}\\cdot\\text{m},\\; V_R=0.10)$ and independent load moment $S \\sim N(160\\,\\text{kN}\\cdot\\text{m},\\; V_S=0.15)$. Find $\\beta$, $P_f$, and MPP $(r^*, s^*)$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه انحراف معیارها و مشخصات حاشیه ایمنی $M = R - S$:',
          en: 'Step 1 — Standard deviations and safety margin $M = R - S$:',
          latex: '\\sigma_R = 0.10(260) = 26\\,\\text{kN}\\cdot\\text{m}, \\quad \\sigma_S = 0.15(160) = 24\\,\\text{kN}\\cdot\\text{m}, \\quad \\mu_M = 260 - 160 = 100\\,\\text{kN}\\cdot\\text{m}',
        },
        {
          fa: 'گام ۲ — انحراف معیار حاشیه ایمنی، شاخص $\\beta$ و احتمال شکست $P_f$:',
          en: 'Step 2 — Margin std, reliability index $\\beta$, and $P_f$:',
          latex: '\\sigma_M = \\sqrt{26^2 + 24^2} = \\sqrt{1252} = 35.384\\,\\text{kN}\\cdot\\text{m} \\;\\Rightarrow\\; \\beta = \\frac{100}{35.384} = 2.826, \\quad P_f = \\Phi(-2.826) = 0.00236 = 0.236\\%',
        },
        {
          fa: 'گام ۳ — ضرایب حساسیت و نقطه محتمل‌ترین شکست (MPP):',
          en: 'Step 3 — Sensitivity cosines and design point (MPP):',
          latex: '\\alpha_R = \\frac{26}{35.384} = 0.7348, \\; \\alpha_S = \\frac{24}{35.384} = 0.6783 \\;\\Rightarrow\\; r^* = 260 - 0.7348(2.826)(26) = 206.0\\,\\text{kN}\\cdot\\text{m} = s^*',
        },
      ],
      answerFa: 'شاخص قابلیت اعتماد $\\beta = 2.83$، احتمال شکست $P_f = 0.236\\%$ و نقطه طراحی $r^* = s^* = 206.0\\,\\text{kN}\\cdot\\text{m}$ است (نسبت $r^*/\\mu_R = 0.792$ و $s^*/\\mu_S = 1.288$ مشابه منطق ضرایب $\\phi$ و $\\gamma$ در LRFD).',
      answerEn: '$\\beta = 2.83$, $P_f = 0.236\\%$, and MPP $r^* = s^* = 206.0\\,\\text{kN}\\cdot\\text{m}$ (implied partial factors $0.792$ on $\\mu_R$ and $1.288$ on $\\mu_S$).',
    },
    diagramType: 'math_h_reliability_mc',
    diagramCaptionFa: 'سمت چپ: هم‌پوشانی توزیع مقاومت $R$ و بار $S$؛ سمت راست: فاصله میانگین حاشیه ایمنی $\\mu_M$ از مرز شکست بر حسب $\\beta\\sigma_M$.',
    diagramCaptionEn: 'Left: Overlap of $R$ and $S$; Right: Safety margin $M=R-S$ separating $\\mu_M$ from failure by $\\beta\\sigma_M$.',
    commonMistakesFa: [
      'قضاوت صرف بر اساس ضریب ایمنی اسمی $\\text{FS} = \\mu_R/\\mu_S$ بدون توجه به ضریب تغییرات مصالح ($V_R$) و بار ($V_S$).',
      'فراموش کردن اینکه تغییر توزیع از نرمال به لوگ‌نرمال در دنباله‌های شدید ($\\beta > 3$) می‌تواند احتمال شکست $P_f$ را چندین برابر تغییر دهد.',
    ],
    commonMistakesEn: [
      'Relying solely on nominal safety factor $\\mu_R/\\mu_S$ while ignoring material and load CoVs ($V_R, V_S$).',
      'Ignoring tail sensitivity: switching between Normal and Lognormal models at $\\beta > 3$ can shift $P_f$ substantially.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه مجازی ۱۲ حالت «خمش تیر بتن مسلح» را انتخاب کنید، سپس تنها $V_S$ را از $15\\%$ به $35\\%$ ببرید و ببینید حتی بدون تغییر $\\text{FS}_0 = \\mu_R/\\mu_S$، شاخص $\\beta$ چقدر سقوط می‌کند و احتمال شکست چند برابر می‌شود!',
      'این درس پل مستقیم به فلسفه LRFD در دانشکده فولاد (fac06)، بتن (fac05) و تحلیل خطر لرزه‌ای (fac07) است.',
    ],
    practicalNotesEn: [
      'In Virtual Lab 12, raise $V_S$ while keeping $\\mu_R$ and $\\mu_S$ fixed to see $\\beta$ drop dramatically at identical central safety factor.',
      'Directly underpins LRFD philosophy in Steel (fac06), Concrete (fac05), and Seismic Hazard Analysis (fac07).',
    ],
    exercises: [
      {
        id: 'ex_h6_1',
        questionFa: 'چرا در آیین‌نامه LRFD ضریب بار مرده $1.2$ از ضریب بار زنده $1.6$ کوچک‌تر است؟ بر حسب ضریب تغییرات $V$ و ضریب حساسیت $\\alpha$ توضیح دهید.',
        questionEn: 'Why is the LRFD dead-load factor ($1.2$) smaller than the live-load factor ($1.6$)? Explain via CoV and sensitivity $\\alpha$.',
        solutionFa: 'بار مرده (وزن خود سازه) دارای پراکندگی بسیار کمتر ($V_D \\approx 8\\text{--}10\\%$) نسبت به بار زنده ($V_L \\approx 25\\text{--}30\\%$) است؛ بنابراین در نقطه طراحی $s^* = \\mu(1 + \\alpha\\beta V)$، ضریب متناظر بار زنده بزرگ‌تر به‌دست می‌آید.',
        solutionEn: 'Dead load has much smaller CoV (~8–10%) than live load (~25–30%), so $1 + \\alpha\\beta V$ produces a larger factor for live load.',
      },
    ],
    summaryFa:
      'قابلیت اعتماد مهندسی با تبدیل ایمنی به شاخص بی‌بعد $\\beta$ و احتمال شکست $P_f = \\Phi(-\\beta)$، مبنای ریاضی آیین‌نامه‌های مدرن LRFD و مدیریت ریسک در تمامی شاخه‌های مهندسی عمران است.',
    summaryEn:
      'Structural reliability unifies material and load scatter into $\\beta$ and $P_f=\\Phi(-\\beta)$, forming the mathematical foundation of modern LRFD codes and civil risk engineering.',
    references: [
      'Ang & Tang, Probability Concepts in Engineering (2nd Ed., 2007) — Chapters 6–7',
      'Nowak & Collins, Reliability of Structures (2nd Ed., 2012)',
      'ASCE/SEI 7-22, Minimum Design Loads and Associated Criteria (Appendix / Reliability Basis)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_stats_lab',
      interactiveSandboxDefaultTab: 'montecarlo_lab',
      bibliographyIds: ['bib_ang_tang_2e', 'bib_devore_9e', 'bib_montgomery_8e'],
      crossFacultyLinks: [
        { facultyId: 'fac06', lessonId: 'f6_design_philosophy', labelFa: 'فلسفه طراحی LRFD و قابلیت اعتماد', labelEn: 'LRFD Philosophy & Reliability', relationFa: 'پیوند مستقیم شاخص $\\beta$ و MPP با ضرایب $\\phi$ و $\\gamma$ در طراحی فولاد', relationEn: 'Direct link from $\\beta$ and MPP to LRFD $\\phi$ and $\\gamma$ factors', direction: 'application' },
        { facultyId: 'fac07', lessonId: 'f7_seismology', labelFa: 'تحلیل خطر لرزه‌ای احتمالاتی (PSHA)', labelEn: 'Probabilistic Seismic Hazard Analysis', relationFa: 'کاربرد نرخ رخداد و احتمال تجاوز لرزه‌ای در دوره بازگشت ۴۷۵ و ۲۴۷۵ ساله', relationEn: 'Probabilistic hazard exceedance over 475- and 2475-year return periods', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_h6_1', category: 'formula', frontFa: 'رابطه شاخص قابلیت اعتماد $\\beta$ برای مقاومت $R$ و بار $S$ مستقل و نرمال چیست؟', frontEn: 'What is the Cornell reliability index $\\beta$ for independent Normal $R$ and $S$?', backFa: '$\\beta = (\\mu_R - \\mu_S)/\\sqrt{\\sigma_R^2 + \\sigma_S^2}$ و احتمال شکست $P_f = \\Phi(-\\beta)$ است.', backEn: '$\\beta = (\\mu_R - \\mu_S)/\\sqrt{\\sigma_R^2 + \\sigma_S^2}$ with $P_f = \\Phi(-\\beta)$.', latex: '\\beta = \\frac{\\mu_R - \\mu_S}{\\sqrt{\\sigma_R^2 + \\sigma_S^2}}, \\quad P_f = \\Phi(-\\beta)' },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
