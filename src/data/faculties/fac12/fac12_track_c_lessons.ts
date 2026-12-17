/**
 * Faculty 12 — Track C: Calculus II / Multivariable & Vector Calculus (مسیر C: ریاضی عمومی ۲)
 * Covers all 11 Track C topics across 5 full standard university lessons:
 * - f12_c1 (MATH-C1): Polar Coordinates, Curves & Multivariable Functions
 * - f12_c2 (MATH-C2): Partial Derivatives, Directional Derivatives, Gradient & Level Surfaces
 * - f12_c3 (MATH-C3): Total Differential, Linear Approximation, Multivariable Extrema & Lagrange Multipliers
 * - f12_c4 (MATH-C4): Double & Triple Integrals, Change of Variables & Jacobian
 * - f12_c5 (MATH-C5): Line/Surface Integrals, Vector Fields, Divergence, Curl & Green/Gauss/Stokes Theorems
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد به‌کاررفته در مثال‌ها و آزمایشگاه چندمتغیره این درس «داده آموزشی فرضی» برای آموزش ریاضیات عمران هستند و جایگزین محاسبات اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical values and multivariable lab presets are hypothetical educational data for civil math mastery and do not replace project calculations.';

export const FAC12_TRACK_C_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-C1: Polar Coordinates, Curves & Multivariable Functions
  // =========================================================================
  f12_c1: {
    subtopicId: 'f12_c1',
    facultyId: 'fac12',
    code: 'MATH-C1',
    titleFa: 'مختصات قطبی، منحنی‌ها و توابع چندمتغیره',
    titleEn: 'Polar Coordinates, Curves & Multivariable Functions',
    prerequisitesFa: ['انتگرال معین و کاربردهای حسابان ۱ (درس MATH-B5)'],
    prerequisitesEn: ['Definite Integrals & Calculus I (MATH-B5)'],
    learningObjectivesFa: [
      'تبدیل دقیق مختصات دکارتی $(x,y)$ به مختصات قطبی $(r,\\theta)$ و محاسبه مساحت در مختصات قطبی برای مقاطع دایره‌ای، پی‌ها و تونل‌ها.',
      'شناخت توابع چندمتغیره $z = f(x,y)$ و $u = f(x,y,z)$، دامنه دوبعدی، رویه‌های سه‌بعدی و منحنی‌های تراز (Contour Lines).',
      'تفسیر مهندسی رویه‌ها در مدل رقومی زمین (DEM)، پروفیل هد هیدرولیکی نشت آب و میدان تنش پیرامون تونل.',
    ],
    learningObjectivesEn: [
      'Convert cleanly between Cartesian $(x,y)$ and polar $(r,\\theta)$ coordinates and compute polar areas for circular footings and tunnels.',
      'Analyze multivariable functions $z = f(x,y)$, 2D domains, 3D surfaces, and contour (level) curves.',
      'Interpret scalar fields physically in terrain elevation models, hydraulic head distributions, and tunnel stress fields.',
    ],
    introductionFa:
      'دنیای واقعی مهندسی عمران یک‌بعدی نیست! ارتفاع زمین یک تابع دو متغیره $z(x,y)$ است (نقشه توپوگرافی)، فشار آب حفره‌ای زیر سد به موقعیت افقی و عمق وابسته است ($u(x,z)$)، و تنش پیرامون یک تونل دایره‌ای یا زیر یک پی دایره‌ای بسیار طبیعی‌تر در مختصات قطبی $(r,\\theta)$ بیان می‌شود تا مختصات دکارتی. این درس دروازه ورود شما از خط به صفحه و فضا است.',
    introductionEn:
      'Real civil systems are rarely one-dimensional: terrain elevation is a surface $z(x,y)$, dam seepage pressure depends on $(x,z)$, and stresses around circular tunnels or footings are far simpler in polar coordinates $(r,\\theta)$. This lesson opens the door from lines to 2D/3D engineering fields.',
    conceptualExplanationFa: [
      '۱. چرا مختصات قطبی $(r,\\theta)$؟ در هندسه‌های دایره‌ای (شمع بتنی، پی دایره‌ای، تونل TBM، لوله تحت فشار)، معادله مرز در دکارتی $x^2 + y^2 = R^2$ پیچیده و شامل رادیکال است، اما در قطبی صرفاً یک عدد ثابت $r = R$ می‌شود! تبدیل پایه: $x = r\\cos\\theta$, $y = r\\sin\\theta$ و $r^2 = x^2+y^2$.',
      '۲. مساحت در مختصات قطبی: المان مساحت یک قطاع باریک با زاویه $d\\theta$ برابر $dA = \\frac{1}{2}r^2\\,d\\theta$ است (دقت کنید نه $r\\,d\\theta$!).',
      '۳. توابع چندمتغیره و منحنی‌های تراز (Level Curves): چون کشیدن شکل سه‌بعدی $z = f(x,y)$ روی کاغذ سخت است، مهندسان سطح را با صفحات افقی $z = c$ برش می‌دهند و تصویر آن‌ها را روی صفحه $(x,y)$ می‌کشند. حاصل دقیقاً «نقشه توپوگرافی» یا «خطوط هم‌پتانسیل نشت» است: هرجا خطوط تراز به هم نزدیک‌ترند، شیب زمین یا گرادیان هیدرولیکی تندتر است.',
      '۴. حد و پیوستگی در دو متغیر: برخلاف تک‌متغیره که فقط از چپ و راست به نقطه نزدیک می‌شدیم، در صفحه $(x,y)$ از بی‌نهایت مسیر مختلف می‌توان به $(x_0,y_0)$ نزدیک شد؛ حد زمانی وجود دارد که مقدار آن در تمام مسیرها یکسان باشد.',
    ],
    conceptualExplanationEn: [
      '1. Polar coordinates turn circular tunnel/pile boundaries $x^2+y^2=R^2$ into the trivial equation $r = R$.',
      '2. Polar sector area element is $dA = \\frac{1}{2}r^2\\,d\\theta$.',
      '3. Level curves $f(x,y)=c$ slice a 3D surface horizontally, producing topographic contour maps and seepage equipotentials; tighter spacing means steeper slope.',
      '4. Two-variable limits require agreement along all approach paths to $(x_0,y_0)$.',
    ],
    definitions: [
      {
        termFa: 'مختصات قطبی (Polar Coordinates)',
        termEn: 'Polar Coordinates',
        defFa: 'نمایش هر نقطه صفحه با فاصله از مبدأ $r \\ge 0$ و زاویه پادساعتگرد $\\theta$ نسبت به محور مثبت $x$.',
        defEn: 'Location specified by radial distance $r \\ge 0$ and counterclockwise angle $\\theta$ from $+x$.',
      },
      {
        termFa: 'منحنی تراز / خط هم‌تراز (Level Curve / Contour)',
        termEn: 'Level Curve (Contour)',
        defFa: 'مکان هندسی تمام نقاط $(x,y)$ که در آن‌ها تابع اسکالر مقدار ثابت $f(x,y) = c$ دارد (مانند خطوط میزان در نقشه‌برداری).',
        defEn: 'Set of points $(x,y)$ satisfying $f(x,y) = c$ (e.g., topographic contour or equipotential line).',
      },
    ],
    formulas: [
      {
        nameFa: 'تبدیل دکارتی ↔ قطبی و مساحت قطبی',
        nameEn: 'Cartesian-Polar Conversion & Polar Area',
        latex: 'x = r\\cos\\theta, \\quad y = r\\sin\\theta, \\quad r = \\sqrt{x^2+y^2}, \\quad A = \\dfrac{1}{2}\\int_{\\alpha}^{\\beta} r(\\theta)^2\\,d\\theta',
        symbolsFa: '$r$ شعاع، $\\theta$ زاویه بر حسب رادیان، $A$ مساحت قطاع بین $\\alpha$ و $\\beta$.',
        symbolsEn: '$r$ radius, $\\theta$ angle in radians, $A$ sector area.',
      },
      {
        nameFa: 'فرمول کرش (Kirsch) تمرکز تنش پیرامون تونل دایره‌ای (نمونه تابع قطبی)',
        nameEn: 'Kirsch Tunnel Hoop Stress (Polar Multivariable Example)',
        latex: '\\sigma_\\theta(r, \\theta) = \\dfrac{p_0}{2}\\left(1 + \\dfrac{R^2}{r^2}\\right) - \\dfrac{p_0}{2}\\left(1 + \\dfrac{3R^4}{r^4}\\right)\\cos(2\\theta)',
        symbolsFa: '$R$ شعاع تونل، $r \\ge R$ فاصله از مرکز تونل، $p_0$ تنش قائم برجا (برای $K_0=0$ یک‌محوره آموزشی).',
        symbolsEn: '$R$ tunnel radius, $r \\ge R$ radial distance, $p_0$ uniaxial far-field stress.',
      },
    ],
    units: [
      {
        quantityFa: 'فاصله شعاعی ($r$) و ارتفاع سطح ($z$)',
        quantityEn: 'Radial coordinate ($r$) & elevation ($z$)',
        siUnit: 'm',
        noteFa: 'زاویه قطبی $\\theta$ در تمام انتگرال‌های قطبی باید بر حسب رادیان باشد.',
        noteEn: 'Polar angle $\\theta$ must be in radians inside polar integrals.',
      },
    ],
    workedExample: {
      titleFa: 'تحلیل تمرکز تنش دیواره تونل در مختصات قطبی (داده آموزشی فرضی)',
      titleEn: 'Tunnel Wall Stress Concentration in Polar Coordinates (Hypothetical Data)',
      givenFa:
        'برای تونل دایره‌ای به شعاع $R = 4\\,\\text{m}$ در سنگ الاستیک تحت تنش قائم یک‌محوره $p_0 = 10\\,\\text{MPa}$ (داده آموزشی فرضی)، با جایگذاری $r = R$ در فرمول کرش بالا، تنش محیطی $\\sigma_\\theta$ را در دیواره جانبی ($\\theta = 0^\\circ$) و تاج تونل ($\\theta = 90^\\circ$) حساب کنید.',
      givenEn:
        'For a circular tunnel ($R=4\\,\\text{m}$, $p_0=10\\,\\text{MPa}$, hypothetical), evaluate Kirsch hoop stress at the wall ($r=R$) for springline ($\\theta=0^\\circ$) and crown ($\\theta=90^\\circ$).',
      steps: [
        {
          fa: 'گام ۱ — ساده‌سازی فرمول روی دیواره تونل با قرار دادن $r = R$ (یعنی $R/r = 1$):',
          en: 'Step 1 — Simplify along tunnel boundary $r = R$:',
          latex: '\\sigma_\\theta(R, \\theta) = \\dfrac{p_0}{2}(2) - \\dfrac{p_0}{2}(4)\\cos(2\\theta) = p_0\\bigl(1 - 2\\cos(2\\theta)\\bigr)',
        },
        {
          fa: 'گام ۲ — محاسبه در تاج تونل ($\\theta = \\pi/2 \\implies \\cos\\pi = -1$):',
          en: 'Step 2 — Evaluate at $\\theta = \\pi/2$ (note $\\theta$ measured from load axis vs horizontal; here $\\cos(2\\cdot 90^\\circ)=-1$):',
          latex: '\\sigma_\\theta(R, 90^\\circ) = 10\\bigl(1 - 2(-1)\\bigr) = 30\\,\\text{MPa} = 3 p_0',
        },
        {
          fa: 'گام ۳ — محاسبه در $\\theta = 0^\\circ$ ($\\cos 0 = +1$):',
          en: 'Step 3 — Evaluate at $\\theta = 0^\\circ$:',
          latex: '\\sigma_\\theta(R, 0^\\circ) = 10(1 - 2) = -10\\,\\text{MPa} = -p_0',
        },
      ],
      answerFa: 'حفر تونل دایره‌ای باعث ضریب تمرکز تنش فشاری $3$ برابر ($30\\,\\text{MPa}$) در یک محور و تنش کششی $-10\\,\\text{MPa}$ در محور عمود بر آن می‌شود.',
      answerEn: 'The circular opening generates a $3\\times$ stress concentration ($30\\,\\text{MPa}$) and $-10\\,\\text{MPa}$ tension on perpendicular axes.',
    },
    diagramType: 'math_c_polar_surface',
    diagramCaptionFa:
      'شکل C1: نمایش مختصات قطبی $(r,\\theta)$ پیرامون مقطع تونل دایره‌ای و خطوط تراز یک سطح سه‌بعدی $z=f(x,y)$.',
    diagramCaptionEn:
      'Fig. C1: Polar coordinates $(r,\\theta)$ around a circular tunnel and contour map of $z=f(x,y)$.',
    commonMistakesFa: [
      'استفاده از $\\arctan(y/x)$ بدون توجه به ربع مثلثاتی نقطه (در ربع دوم و سوم باید $\\pi$ یا $180^\\circ$ اضافه کنید؛ در برنامه‌نویسی از `atan2(y,x)` استفاده می‌شود).',
      'نوشتن مساحت قطبی به صورت $\\int r\\,d\\theta$ به‌جای $\\frac{1}{2}\\int r^2\\,d\\theta$.',
    ],
    commonMistakesEn: [
      'Using $\\arctan(y/x)$ blindly without checking the quadrant (use `atan2(y, x)` in code).',
      'Forgetting the $\\frac{1}{2}r^2$ factor in polar area integrals.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در نقشه‌برداری (`fac09`) برای مختصات قطبی توتال‌استیشن (فاصله و آزیموت) و منحنی‌های میزان توپوگرافی، در تونل‌سازی (`fac11`) برای تحلیل تنش کرش، و در مکانیک خاک (`fac03`) برای پیاز تنش بوسینسک زیر پی‌ها.',
    ],
    practicalNotesEn: [
      'Used in Surveying (`fac09`) total-station polar shots & contours, Tunnel Engineering (`fac11`) Kirsch stress, and Geotechnics (`fac03`) Boussinesq stress bulbs.',
    ],
    exercises: [
      {
        id: 'f12_c1_ex1',
        questionFa: 'مختصات دکارتی یک ایستگاه نقشه‌برداری $(-3, 3\\sqrt{3})\\,\\text{m}$ است (داده آموزشی فرضی). مختصات قطبی $(r, \\theta)$ آن را با توجه به ربع صحیح بیابید.',
        questionEn: 'Convert Cartesian survey point $(-3, 3\\sqrt{3})\\,\\text{m}$ to polar $(r, \\theta)$ in the correct quadrant.',
        solutionFa: '$r = \\sqrt{9 + 27} = 6\\,\\text{m}$. چون $x < 0$ و $y > 0$ نقطه در ربع دوم است: $\\theta = 180^\\circ - 60^\\circ = 120^\\circ = \\dfrac{2\\pi}{3}\\,\\text{rad}$.',
        solutionEn: '$r = 6\\,\\text{m}$ and since $(x<0, y>0)$ lies in Quadrant II, $\\theta = 120^\\circ = 2\\pi/3\\,\\text{rad}$.',
        solutionLatex: '(r, \\theta) = \\left(6\\,\\text{m},\\; \\dfrac{2\\pi}{3}\\,\\text{rad}\\right)',
      },
    ],
    summaryFa:
      'مختصات قطبی هندسه‌های دایره‌ای (تونل و پی) را ساده می‌کند و توابع چندمتغیره همراه با منحنی‌های تراز، پایه بصری و ریاضی نقشه‌برداری توپوگرافی و میدان‌های فشار و تنش در مهندسی عمران هستند.',
    summaryEn:
      'Polar coordinates simplify circular civil geometries while multivariable functions and level curves underpin topography, seepage, and 2D/3D stress fields.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapters 10 & 14.1',
      'OpenStax Calculus Volume 2 (Ch. 7) & Volume 3 (Ch. 4.1) [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'multivar_lab',
      physicalInterpretationFa:
        'فاصله نزدیک بین خطوط تراز در یک نقشه توپوگرافی یعنی شیب تند کوهستان؛ و فاصله نزدیک خطوط هم‌پتانسیل زیر سد یعنی گرادیان هیدرولیکی بالا و خطر جوشش خاک!',
      physicalInterpretationEn:
        'Tightly packed contours signal steep terrain slope—or under a dam, high hydraulic gradient and piping risk.',
      tieredExercises: [
        {
          id: 'te_c1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در یک نقشه خطوط تراز (هم‌ارتفاع) $z = f(x,y)$، هرچه خطوط تراز به هم نزدیک‌تر باشند، به چه معناست؟',
          questionEn: 'On a contour map of $z=f(x,y)$, closely spaced contour lines indicate:',
          optionsFa: ['زمین کاملاً مسطح است', 'شیب سطح بسیار تند است', 'ارتفاع منفی است', 'داده نامعتبر است'],
          optionsEn: ['Flat terrain', 'Steep surface slope', 'Negative elevation', 'Invalid data'],
          correctIndex: 1,
          solutionFa: 'تغییر ارتفاع ثابت $\\Delta z$ در فاصله افقی کوچک $\\Delta s$ رخ داده، پس شیب $\\Delta z/\\Delta s$ بزرگ است.',
          solutionEn: 'The same elevation jump $\\Delta z$ occurs over a shorter horizontal distance $\\Delta s$, meaning a steeper gradient.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_c1_pol',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تبدیل قطبی به دکارتی',
          titleEn: 'Interactive Walkthrough: Polar to Cartesian',
          contextFa: 'دوربین توتال‌استیشن فاصله افقی $r = 100\\,\\text{m}$ و زاویه $\\theta = 60^\\circ$ را قرائت کرده است (داده آموزشی فرضی).',
          contextEn: 'A total station reads $r = 100\\,\\text{m}$ at $\\theta = 60^\\circ$ (hypothetical).',
          steps: [
            {
              id: 'iw_c1_s1',
              promptFa: 'مختصه افقی $x = r\\cos(60^\\circ)$ چقدر است؟ (بر حسب متر)',
              promptEn: 'What is $x = r\\cos(60^\\circ)$ in meters?',
              inputType: 'number',
              unit: 'm',
              expectedNumber: 50,
              tolerance: 0.2,
              hintFa: '$\\cos(60^\\circ) = 0.5$.',
              hintEn: '$\\cos(60^\\circ) = 0.5$.',
              simplerExampleFa: '$100 \\times 0.5 = 50\\,\\text{m}$.',
              simplerExampleEn: '$100 \\times 0.5 = 50\\,\\text{m}$.',
              deeperNoteFa: 'در نقشه‌برداری واقعی آزیموت از شمال ساعتگرد سنجیده می‌شود، پس $E = r\\sin(\\text{Az})$ و $N = r\\cos(\\text{Az})$ است.',
              deeperNoteEn: 'In surveying azimuths measured clockwise from North, $\\Delta E = r\\sin(\\text{Az})$ and $\\Delta N = r\\cos(\\text{Az})$.',
              remedialNoteFa: '$x = 100 \\times 0.5 = 50\\,\\text{m}$.',
              remedialNoteEn: '$x = 50\\,\\text{m}$.',
              misconceptions: [
                { matchRange: [85, 88], feedbackFa: '$86.6\\,\\text{m}$ مقدار $y = r\\sin 60^\\circ$ است، نه $x$!', feedbackEn: '$86.6\\,\\text{m}$ is $y = r\\sin 60^\\circ$, not $x$.' },
              ],
              solutionFa: '$x = 100\\cos(60^\\circ) = 50\\,\\text{m}$.',
              solutionEn: '$x = 50\\,\\text{m}$.',
              solutionLatex: 'x = 100 \\cos 60^\\circ = 50\\,\\text{m}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_openstax_calc3', 'bib_mit_1802sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac09',
          lessonId: 'f9_leveling',
          labelFa: 'مدل ارتفاعی و توپوگرافی زمین (fac09)',
          labelEn: 'Terrain Elevation & Contours (fac09)',
          relationFa: 'تفسیر خطوط تراز $z(x,y) = c$ در نقشه‌های مهندسی.',
          relationEn: 'Contour interpretation in topographic engineering maps.',
          direction: 'application',
        },
        {
          facultyId: 'fac11',
          lessonId: 'f11_tunnels',
          labelFa: 'هندسه و تنش پیرامون تونل دایره‌ای (fac11)',
          labelEn: 'Circular Tunnel Stress Field (fac11)',
          relationFa: 'استفاده از مختصات قطبی در معادله تنش پیرامون تونل.',
          relationEn: 'Polar stress representation around circular tunnels.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_c1_1',
          category: 'formula',
          frontFa: 'المان مساحت در مختصات قطبی برای محاسبه مساحت منحنی $r(\\theta)$ چیست؟',
          frontEn: 'What is the area formula for a polar curve $r(\\theta)$?',
          backFa: '$A = \\dfrac{1}{2}\\int_{\\alpha}^{\\beta} r(\\theta)^2\\,d\\theta$.',
          backEn: '$A = \\frac{1}{2}\\int_{\\alpha}^{\\beta} r(\\theta)^2\\,d\\theta$.',
          latex: 'A = \\dfrac{1}{2}\\int_{\\alpha}^{\\beta} r^2\\,d\\theta',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-C2: Partial Derivatives, Directional Derivatives, Gradient & Level Surfaces
  // =========================================================================
  f12_c2: {
    subtopicId: 'f12_c2',
    facultyId: 'fac12',
    code: 'MATH-C2',
    titleFa: 'مشتق جزئی، مشتق جهت‌دار، گرادیان و سطوح تراز',
    titleEn: 'Partial Derivatives, Directional Derivatives, Gradient & Level Surfaces',
    prerequisitesFa: ['توابع چندمتغیره و خطوط تراز (درس MATH-C1)'],
    prerequisitesEn: ['Multivariable Functions & Level Curves (MATH-C1)'],
    learningObjectivesFa: [
      'محاسبه دقیق مشتق‌های جزئی مرتبه اول و دوم ($\\partial f/\\partial x$, $\\partial^2 f/\\partial x\\partial y$) و درک تساوی مشتق‌های مختلط (قضیه کلرو).',
      'محاسبه بردار گرادیان $\\nabla f$ و مشتق جهت‌دار $D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}$ در هر جهت دلخواه.',
      'اثبات و مشاهده تعامد بردار گرادیان بر خطوط تراز در آزمایشگاه چندمتغیره و کاربرد مستقیم آن در قانون دارسی ($\\mathbf{q} = -k\\nabla h$) و شبکه جریان نشت.',
    ],
    learningObjectivesEn: [
      'Compute first/second partial derivatives and verify mixed partial symmetry (Clairaut’s theorem).',
      'Evaluate the gradient $\\nabla f$ and directional derivatives $D_{\\hat{\\mathbf{u}}}f = \\nabla f \\cdot \\hat{\\mathbf{u}}$.',
      'Observe gradient orthogonality to level curves in the Multivariable Lab and apply it directly to Darcy’s seepage law ($\\mathbf{q} = -k\\nabla h$).',
    ],
    introductionFa:
      'وقتی هد هیدرولیکی آب زیر یک سد خاکی تابع دو مختصه است ($h(x,y)$)، آب به کدام سمت حرکت می‌کند؟ پاسخ یک جمله ریاضی فوق‌العاده زیباست: آب همیشه در جهت «منفی گرادیان» ($-\\nabla h$) یعنی عمود بر خطوط هم‌پتانسیل و در راستای بیشترین افت فشار حرکت می‌کند! این دقیقاً دلیل عمود بودن خطوط جریان بر خطوط هم‌پتانسیل در شبکه جریان مکانیک خاک است. در آزمایشگاه گرادیان همین درس می‌توانید این تعامد را به‌صورت زنده در هر نقطه $(x,y)$ بررسی کنید.',
    introductionEn:
      'Which way does groundwater seep beneath a dam when hydraulic head is $h(x,y)$? Always along $-\\nabla h$, perpendicular to equipotential contours along steepest head drop! This single multivariable theorem explains why flow nets consist of orthogonal curvilinear squares. Test it live in the Multivariable Lab below.',
    conceptualExplanationFa: [
      '۱. مشتق جزئی یعنی «فریز کردن سایر متغیرها»: برای گرفتن $\\dfrac{\\partial f}{\\partial x}$، متغیر $y$ را مثل یک عدد ثابت در نظر می‌گیریم و فقط نسبت به $x$ مشتق می‌گیریم. از نظر هندسی، این شیب سطح در امتداد محور شرق-غرب ($x$) است.',
      '۲. بردار گرادیان $\\nabla f = (\\partial f/\\partial x, \\partial f/\\partial y)$ دو خاصیت طلایی دارد: (الف) جهت آن دقیقاً جهت «بیشترین نرخ افزایش» تابع است و اندازه آن $\\|\\nabla f\\|$ برابر بیشینه شیب است؛ (ب) بردار گرادیان در هر نقطه دقیقاً «عمود بر خط تراز» گذرنده از آن نقطه است.',
      '۳. مشتق جهت‌دار: اگر بخواهیم شیب جاده یا نرخ تغییر هد را در یک جهت دلخواه با بردار یکه $\\hat{\\mathbf{u}} = (\\cos\\theta, \\sin\\theta)$ بدانیم، کافی است ضرب داخلی بگیریم: $D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}} = \\|\\nabla f\\|\\cos\\alpha$. اگر در امتداد خط تراز حرکت کنیم ($\\alpha = 90^\\circ$)، مشتق جهت‌دار صفر می‌شود.',
      '۴. قانون دارسی دوبعدی و معادله لاپلاس: سرعت نشت دارسی برابر $\\mathbf{v} = -k\\nabla h$ است. اگر خاک همگن و جریان ماندگار باشد، $\\nabla\\cdot\\mathbf{v} = 0$ به معادله لاپلاس $\\dfrac{\\partial^2 h}{\\partial x^2} + \\dfrac{\\partial^2 h}{\\partial y^2} = 0$ منجر می‌شود که پایه کل تحلیل نشت سدهاست.',
    ],
    conceptualExplanationEn: [
      '1. Partial derivatives hold all other variables constant while differentiating along one axis.',
      '2. The gradient $\\nabla f$ points along steepest ascent (magnitude = maximum slope) and is strictly orthogonal to level curves $f(x,y)=c$.',
      '3. Directional derivative along unit vector $\\hat{\\mathbf{u}}$ is $D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}$.',
      '4. Darcy seepage velocity $\\mathbf{v} = -k\\nabla h$ moves strictly down-gradient, orthogonal to equipotential contours.',
    ],
    definitions: [
      {
        termFa: 'مشتق جزئی (Partial Derivative)',
        termEn: 'Partial Derivative',
        defFa: 'نرخ تغییر یک تابع چندمتغیره نسبت به یکی از متغیرها با ثابت نگه داشتن سایر متغیرها: $f_x = \\partial f/\\partial x$.',
        defEn: 'Rate of change with respect to one variable while holding all others fixed.',
      },
      {
        termFa: 'بردار گرادیان (Gradient Vector)',
        termEn: 'Gradient Vector',
        defFa: 'بردار مؤلفه‌های مشتق جزئی $\\nabla f = (\\partial f/\\partial x, \\partial f/\\partial y, \\partial f/\\partial z)$ که جهت بیشترین افزایش و عمود بر سطح تراز را نشان می‌دهد.',
        defEn: 'Vector of first partial derivatives pointing in the direction of steepest ascent, orthogonal to level surfaces.',
      },
    ],
    formulas: [
      {
        nameFa: 'گرادیان و مشتق جهت‌دار',
        nameEn: 'Gradient & Directional Derivative',
        latex: '\\nabla f = \\left(\\dfrac{\\partial f}{\\partial x},\\, \\dfrac{\\partial f}{\\partial y}\\right), \\qquad D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}} \\quad (\\|\\hat{\\mathbf{u}}\\| = 1)',
        symbolsFa: '$\\hat{\\mathbf{u}}$ بردار یکه در جهت دلخواه (حتماً نرمال‌شده به طول ۱).',
        symbolsEn: '$\\hat{\\mathbf{u}}$ unit direction vector ($\\|\\hat{\\mathbf{u}}\\| = 1$).',
      },
      {
        nameFa: 'قانون نشت دارسی در دو و سه بعد',
        nameEn: 'Multidimensional Darcy Seepage Law',
        latex: '\\mathbf{q} = -k\\,\\nabla h = -k\\left(\\dfrac{\\partial h}{\\partial x}\\mathbf{i} + \\dfrac{\\partial h}{\\partial y}\\mathbf{j}\\right)',
        symbolsFa: '$\\mathbf{q}$ بردار سرعت ظاهری نشت ($\\text{m/s}$)، $k$ ضریب نفوذپذیری ($\\text{m/s}$)، $h$ هد کل هیدرولیکی ($\\text{m}$).',
        symbolsEn: '$\\mathbf{q}$ Darcy flux velocity, $k$ hydraulic conductivity, $h$ total hydraulic head.',
      },
    ],
    units: [
      {
        quantityFa: 'گرادیان هیدرولیکی ($\\|\\nabla h\\|$)',
        quantityEn: 'Hydraulic gradient magnitude',
        siUnit: 'm/m (بی‌بعد)',
        noteFa: 'نسبت افت هد ($\\text{m}$) به طول مسیر ($\\text{m}$)؛ اگر در پای سد از گرادیان بحرانی ($i_c \\approx 1$) فراتر رود، خطر جوشش خاک رخ می‌دهد.',
        noteEn: 'Head drop per unit length (dimensionless); exceeding critical gradient $i_c \\approx 1$ triggers soil piping/boiling.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه گرادیان هیدرولیکی، جهت جریان نشت و مشتق جهت‌دار (داده آموزشی فرضی)',
      titleEn: 'Hydraulic Gradient, Seepage Direction & Directional Derivative (Hypothetical Data)',
      givenFa:
        'میدان هد هیدرولیکی یک مدل آموزشی نشت به صورت $h(x,y) = 10 - 0.5x^2 - 0.3y^2$ (بر حسب متر) داده شده است (داده آموزشی فرضی). در نقطه $(1.5, 1.2)\\,\\text{m}$، بردار گرادیان $\\nabla h$، جهت جریان آب ($-\\nabla h$)، اندازه گرادیان هیدرولیکی $i = \\|\\nabla h\\|$ و مشتق جهت‌دار در زاویه $45^\\circ$ را بیابید.',
      givenEn:
        'Given hypothetical head field $h(x,y) = 10 - 0.5x^2 - 0.3y^2$ (m), evaluate $\\nabla h$, seepage direction $-\\nabla h$, hydraulic gradient magnitude, and directional derivative along $45^\\circ$ at $(1.5, 1.2)$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه مشتق‌های جزئی $h_x$ و $h_y$:',
          en: 'Step 1 — Compute partial derivatives:',
          latex: '\\dfrac{\\partial h}{\\partial x} = -x, \\qquad \\dfrac{\\partial h}{\\partial y} = -0.6y',
        },
        {
          fa: 'گام ۲ — ارزیابی در نقطه $(1.5, 1.2)$:',
          en: 'Step 2 — Evaluate at $(1.5, 1.2)$:',
          latex: '\\nabla h(1.5, 1.2) = (-1.50,\\; -0.72), \\quad \\|\\nabla h\\| = \\sqrt{(-1.50)^2 + (-0.72)^2} \\approx 1.664\\,\\text{m/m}',
        },
        {
          fa: 'گام ۳ — جهت جریان نشت ($-\\nabla h = (+1.50, +0.72)$) و مشتق جهت‌دار در راستای $\\hat{\\mathbf{u}} = (\\cos 45^\\circ, \\sin 45^\\circ)$:',
          en: 'Step 3 — Seepage vector $-\\nabla h = (1.50, 0.72)$ and directional derivative at $45^\\circ$:',
          latex: 'D_{\\hat{\\mathbf{u}}} h = (-1.50)(0.7071) + (-0.72)(0.7071) \\approx -1.570\\,\\text{m/m}',
        },
      ],
      answerFa: 'گرادیان $\\nabla h = (-1.50, -0.72)$، آب در جهت $(+1.50, +0.72)$ جریان می‌یابد و گرادیان هیدرولیکی $1.664$ است (همین مثال به‌صورت پیش‌فرض در آزمایشگاه چندمتغیره زیر آماده اجراست!).',
      answerEn: '$\\nabla h = (-1.50, -0.72)$, seepage flows along $(+1.50, +0.72)$, $|\\nabla h| \\approx 1.664$, and $D_{\\hat{\\mathbf{u}}}h \\approx -1.570$.',
    },
    diagramType: 'math_c_gradient_seepage',
    diagramCaptionFa:
      'شکل C2: تعامد دقیق بردار گرادیان $\\nabla h$ و مسیر جریان نشت ($-\\nabla h$) بر خطوط هم‌پتانسیل $h(x,y)=c$.',
    diagramCaptionEn:
      'Fig. C2: Exact orthogonality of gradient $\\nabla h$ and seepage flow $-\\nabla h$ to equipotential contours.',
    commonMistakesFa: [
      'فراموش کردن نرمال‌سازی بردار جهت $\\mathbf{v}$ به بردار یکه $\\hat{\\mathbf{u}} = \\mathbf{v}/\\|\\mathbf{v}\\|$ در فرمول مشتق جهت‌دار!',
      'گمان کردن اینکه آب در جهت $+\\nabla h$ حرکت می‌کند؛ آب همیشه از هد زیاد به هد کم یعنی در جهت $-\\nabla h$ می‌رود.',
    ],
    commonMistakesEn: [
      'Using a non-unit vector $\\mathbf{v}$ directly in $\\nabla f \\cdot \\mathbf{v}$ without dividing by $\\|\\mathbf{v}\\|$.',
      'Forgetting the minus sign in Darcy’s law: flow moves down-gradient along $-\\nabla h$.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در مکانیک خاک (`fac03`) برای شبکه جریان نشت و کنترل جوشش خاک، در نقشه‌برداری (`fac09`) برای شیب حداکثر زهکشی اراضی، و در بهینه‌سازی (مسیر I) برای الگوریتم «نزول گرادیان» (Gradient Descent).',
    ],
    practicalNotesEn: [
      'Powers Geotechnical seepage flow nets (`fac03`), surface drainage slopes (`fac09`), and Gradient Descent optimization (Track I).',
    ],
    exercises: [
      {
        id: 'f12_c2_ex1',
        questionFa: 'برای سطح توپوگرافی فرضی $z(x,y) = 20 - 0.1x^2 - 0.2y^2$ (بر حسب متر)، در نقطه $(5, 2)$ جهت بیشترین شیب رو به بالا و اندازه آن را بیابید.',
        questionEn: 'For terrain surface $z(x,y) = 20 - 0.1x^2 - 0.2y^2$ (m), find the direction and magnitude of steepest ascent at $(5, 2)$.',
        solutionFa: '$\\nabla z = (-0.2x, -0.4y)$. در نقطه $(5,2)$ داریم $\\nabla z = (-1.0, -0.8)$ و اندازه شیب حداکثر $\\sqrt{1^2 + 0.8^2} \\approx 1.281$.',
        solutionEn: '$\\nabla z(5,2) = (-1.0, -0.8)$ with steepest slope magnitude $\\sqrt{1.64} \\approx 1.281$.',
        solutionLatex: '\\nabla z(5,2) = (-1.0, -0.8), \\quad \\|\\nabla z\\| = \\sqrt{1.64} \\approx 1.281',
      },
    ],
    summaryFa:
      'مشتق جزئی شیب در امتداد محورها، گرادیان بردار بیشترین افزایش و عمود بر خطوط تراز، و مشتق جهت‌دار شیب در هر مسیر دلخواه است. این ابزار ریاضی مستقیم زیربنای قانون دارسی و بهینه‌سازی چندمتغیره است.',
    summaryEn:
      'Partial derivatives, gradients, and directional derivatives formalize steepest slopes, contour orthogonality, and multidimensional Darcy seepage.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 14.3–14.6',
      'OpenStax Calculus Volume 3 (2016) — Chapter 4.3 & 4.6 [Open Access]',
      'MIT OCW 18.02SC Multivariable Calculus — Unit 2 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'multivar_lab',
      physicalInterpretationFa:
        'اگر یک قطره باران را روی نقشه توپوگرافی رها کنید، مسیر حرکت آن دقیقاً دنبال‌کننده $-\\nabla z$ و عمود بر تمام خطوط میزان است.',
      physicalInterpretationEn:
        'A raindrop released on terrain follows $-\\nabla z$, crossing every elevation contour at $90^\\circ$.',
      tieredExercises: [
        {
          id: 'te_c2_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'زاویه میان بردار گرادیان $\\nabla h$ و خط مماس بر خط هم‌پتانسیل $h(x,y)=c$ در هر نقطه غیربحرانی چقدر است؟',
          questionEn: 'What is the angle between $\\nabla h$ and the tangent to the equipotential $h(x,y)=c$?',
          optionsFa: ['$0^\\circ$', '$45^\\circ$', '$90^\\circ$', '$180^\\circ$'],
          optionsEn: ['$0^\\circ$', '$45^\\circ$', '$90^\\circ$', '$180^\\circ$'],
          correctIndex: 2,
          solutionFa: 'تغییر $h$ در امتداد خط تراز صفر است؛ بنابراین $\\nabla h \\cdot \\mathbf{T} = 0$ یعنی زاویه دقیقاً $90^\\circ$ است.',
          solutionEn: 'Since $h$ stays constant along its contour, $\\nabla h \\cdot \\mathbf{T} = 0$, proving a $90^\\circ$ angle.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_c2_grad',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: محاسبه مؤلفه گرادیان نشت',
          titleEn: 'Interactive Walkthrough: Seepage Gradient Component',
          contextFa: 'میدان هد $h(x,y) = 10 - 0.5x^2 - 0.3y^2$ در نقطه $(2, 1)$ داده شده است (داده آموزشی فرضی).',
          contextEn: 'Head field $h(x,y) = 10 - 0.5x^2 - 0.3y^2$ evaluated at $(2, 1)$.',
          steps: [
            {
              id: 'iw_c2_s1',
              promptFa: 'مقدار مشتق جزئی $\\dfrac{\\partial h}{\\partial x}$ را در نقطه $(2, 1)$ وارد کنید:',
              promptEn: 'Enter $\\partial h / \\partial x$ at $(2, 1)$:',
              inputType: 'number',
              unit: 'm/m',
              expectedNumber: -2,
              tolerance: 0.05,
              hintFa: 'هنگام مشتق‌گیری نسبت به $x$، جمله $-0.3y^2$ ثابت است و مشتقش صفر می‌شود: $\\partial h/\\partial x = -x$.',
              hintEn: 'Treat $y$ as constant: $\\partial h/\\partial x = -x$.',
              simplerExampleFa: 'مشتق $-0.5x^2$ برابر $-x$ است؛ در $x=2$ می‌شود $-2$.',
              simplerExampleEn: 'The derivative of $-0.5x^2$ is $-x = -2$.',
              deeperNoteFa: 'علامت منفی نشان می‌دهد با حرکت به سمت $+x$ هد در حال افت است، پس آب به سمت $+x$ جریان می‌یابد.',
              deeperNoteEn: 'Negative $\\partial h/\\partial x$ means head drops toward $+x$, driving flow toward $+x$.',
              remedialNoteFa: '$-(2) = -2$.',
              remedialNoteEn: '$-(2) = -2$.',
              misconceptions: [
                { matchValue: 2, feedbackFa: 'علامت منفی ضریب $-0.5x^2$ را حفظ کنید!', feedbackEn: 'Keep the minus sign from $-0.5x^2$.' },
              ],
              solutionFa: '$h_x(2,1) = -2$.',
              solutionEn: '$h_x(2,1) = -2$.',
              solutionLatex: '\\left.\\dfrac{\\partial h}{\\partial x}\\right|_{(2,1)} = -2',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc3', 'bib_mit_1802sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac03',
          lessonId: 'f3_permeability',
          labelFa: 'نفوذپذیری و شبکه جریان در خاک (fac03)',
          labelEn: 'Permeability & Seepage Flow Nets (fac03)',
          relationFa: 'تعامد خطوط جریان بر خطوط هم‌پتانسیل ناشی از $\\mathbf{q} = -k\\nabla h$.',
          relationEn: 'Flow-net orthogonality directly derived from $\\mathbf{q} = -k\\nabla h$.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_c2_1',
          category: 'formula',
          frontFa: 'فرمول مشتق جهت‌دار تابع $f$ در جهت بردار یکه $\\hat{\\mathbf{u}}$ چیست؟',
          frontEn: 'What is the directional derivative formula along unit vector $\\hat{\\mathbf{u}}$?',
          backFa: '$D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}$ (با شرط $\\|\\hat{\\mathbf{u}}\\| = 1$).',
          backEn: '$D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}$ with $\\|\\hat{\\mathbf{u}}\\|=1$.',
          latex: 'D_{\\hat{\\mathbf{u}}} f = \\nabla f \\cdot \\hat{\\mathbf{u}}',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-C3: Total Differential, Linear Approximation, Multivariable Extrema & Lagrange
  // =========================================================================
  f12_c3: {
    subtopicId: 'f12_c3',
    facultyId: 'fac12',
    code: 'MATH-C3',
    titleFa: 'دیفرانسیل کل، تقریب خطی، اکسترمم چندمتغیره و ضرایب لاگرانژ',
    titleEn: 'Total Differential, Linear Approximation, Multivariable Extrema & Lagrange Multipliers',
    prerequisitesFa: ['مشتق جزئی و گرادیان (درس MATH-C2)'],
    prerequisitesEn: ['Partial Derivatives & Gradient (MATH-C2)'],
    learningObjectivesFa: [
      'ساخت تقریب خطی (صفحه مماس) و دیفرانسیل کل $df = f_x\\,dx + f_y\\,dy$ برای تحلیل انتشار خطا در نقشه‌برداری و آزمایشگاه.',
      'یافتن و طبقه‌بندی نقاط بحرانی چندمتغیره (مینیمم، ماکزیمم، نقطه زینی) با آزمون دترمینان هسین $D = f_{xx}f_{yy} - f_{xy}^2$.',
      'حل مسائل بهینه‌سازی مقید مهندسی عمران با روش ضرایب لاگرانژ ($\\nabla f = \\lambda\\nabla g$) و تفسیر حساسیت ضریب $\\lambda$.',
    ],
    learningObjectivesEn: [
      'Use tangent-plane linear approximation and total differentials $df$ to quantify measurement error propagation in surveying and lab testing.',
      'Classify multivariable stationary points (min, max, saddle) using the Hessian discriminant $D = f_{xx}f_{yy} - f_{xy}^2$.',
      'Solve constrained civil sizing problems via Lagrange multipliers ($\\nabla f = \\lambda\\nabla g$) and interpret $\\lambda$ as constraint sensitivity.',
    ],
    introductionFa:
      'در عمل مهندسی، دو سؤال چندمتغیره دائماً مطرح است: (۱) «اگر طول دهانه را با خطای $\\pm 2\\,\\text{cm}$ و ارتفاع را با خطای $\\pm 1\\,\\text{cm}$ اندازه بگیریم، خطای کل حجم بتن یا مساحت چقدر می‌شود؟» پاسخ دقیق در «دیفرانسیل کل» است. (۲) «چگونه ابعاد عرض و ارتفاع یک تیر یا مخزن را طوری انتخاب کنیم که با قید حجم یا هزینه ثابت، بیشترین مقاومت یا کمترین سطح را داشته باشیم؟» پاسخ شاهکار هندسی «ضرایب لاگرانژ» است.',
    introductionEn:
      'Two multivariable questions arise daily in engineering: (1) How do measurement tolerances in length and width propagate into computed area or volume? (Total differential.) (2) How do we size width and depth to minimize cost or maximize stiffness under a fixed material constraint? (Lagrange multipliers.)',
    conceptualExplanationFa: [
      '۱. دیفرانسیل کل و انتشار خطا: تغییر کوچک $df \\approx \\dfrac{\\partial f}{\\partial x}\\Delta x + \\dfrac{\\partial f}{\\partial y}\\Delta y$ نشان می‌دهد خطای هر ورودی با «ضریب حساسیت» مشتق جزئی خود وارد خروجی می‌شود. برای کران بدترین خطا، قدر مطلق‌ها جمع می‌شوند: $|\\Delta f|_{\\max} \\approx |f_x||\\Delta x| + |f_y||\\Delta y|$ (و برای خطاهای تصادفی مستقل در نقشه‌برداری از جذر مجموع مربعات $\\sqrt{(f_x\\sigma_x)^2 + (f_y\\sigma_y)^2}$ استفاده می‌شود).',
      '۲. نقطه بحرانی و نقطه زینی (Saddle Point): در دو متغیر، علاوه بر قله (ماکزیمم) و دره (مینیمم)، حالت سومی به نام «نقطه زینی» (مثل گردنه کوه: در یک جهت مینیمم و در جهت عمود ماکزیمم) وجود دارد. دترمینان هسین $D = f_{xx}f_{yy} - f_{xy}^2$ این سه حالت را از هم تفکیک می‌کند: اگر $D < 0$ نقطه زینی است؛ اگر $D > 0$ و $f_{xx} > 0$ مینیمم؛ و اگر $D > 0$ و $f_{xx} < 0$ ماکزیمم است.',
      '۳. شهود هندسی ضرایب لاگرانژ: وقتی می‌خواهیم $f(x,y)$ را روی منحنی قید $g(x,y) = c$ بهینه کنیم، در نقطه بهینه باید خط تراز $f$ بر منحنی قید $g$ «مماس» شود! چون گرادیان‌ها بر خطوط تراز عمودند، مماس شدن دو منحنی دقیقاً معادل موازی شدن دو گرادیان است: $\\nabla f = \\lambda \\nabla g$.',
    ],
    conceptualExplanationEn: [
      '1. Total differential $df = f_x\\,dx + f_y\\,dy$ maps input tolerances to output error bounds via partial sensitivity coefficients.',
      '2. Hessian determinant $D = f_{xx}f_{yy}-f_{xy}^2$ distinguishes local minima ($D>0, f_{xx}>0$), maxima ($D>0, f_{xx}<0$), and saddle points ($D<0$).',
      '3. Lagrange multipliers capture tangency between objective contours and constraint curve: $\\nabla f = \\lambda\\nabla g$.',
    ],
    definitions: [
      {
        termFa: 'دیفرانسیل کل (Total Differential)',
        termEn: 'Total Differential',
        defFa: 'تقریب خطی تغییر تابع $f(x,y)$ به ازای تغییرات کوچک $dx, dy$: $df = f_x\\,dx + f_y\\,dy$.',
        defEn: 'First-order linear change approximation $df = f_x\\,dx + f_y\\,dy$.',
      },
      {
        termFa: 'ماتریس هسین و دترمینان $D$',
        termEn: 'Hessian Matrix & Discriminant $D$',
        defFa: 'ماتریس مشتق‌های جزئی مرتبه دوم که برای دو متغیر، دترمینان آن $D = f_{xx}f_{yy} - (f_{xy})^2$ نوع نقطه بحرانی را تعیین می‌کند.',
        defEn: 'Matrix of second partial derivatives whose determinant $D = f_{xx}f_{yy} - f_{xy}^2$ classifies stationary points.',
      },
    ],
    formulas: [
      {
        nameFa: 'دیفرانسیل کل و انتشار خطای اندازه‌گیری (نقشه‌برداری)',
        nameEn: 'Total Differential & Error Propagation',
        latex: '\\Delta f \\approx \\dfrac{\\partial f}{\\partial x}\\Delta x + \\dfrac{\\partial f}{\\partial y}\\Delta y, \\qquad \\sigma_f = \\sqrt{\\left(\\dfrac{\\partial f}{\\partial x}\\sigma_x\\right)^2 + \\left(\\dfrac{\\partial f}{\\partial y}\\sigma_y\\right)^2}',
        symbolsFa: '$\\sigma_x, \\sigma_y$ انحراف معیار اندازه‌گیری‌های مستقل، $\\sigma_f$ خطای استاندارد کمیت محاسبه‌شده.',
        symbolsEn: '$\\sigma_x, \\sigma_y$ independent measurement standard deviations, $\\sigma_f$ propagated standard error.',
      },
      {
        nameFa: 'دستگاه معادلات ضریب لاگرانژ',
        nameEn: 'Lagrange Multiplier Optimality System',
        latex: '\\nabla f(x,y) = \\lambda\\,\\nabla g(x,y), \\qquad g(x,y) = c',
        symbolsFa: '$f$ تابع هدف، $g(x,y)=c$ قید تساوی، $\\lambda$ ضریب لاگرانژ (نرخ تغییر مقدار بهینه نسبت به تغییر $c$).',
        symbolsEn: '$f$ objective, $g(x,y)=c$ equality constraint, $\\lambda$ shadow price / sensitivity.',
      },
    ],
    units: [
      {
        quantityFa: 'ضریب لاگرانژ ($\\lambda$)',
        quantityEn: 'Lagrange multiplier ($\\lambda$)',
        siUnit: '[واحد f] / [واحد g]',
        noteFa: 'ضریب $\\lambda$ نشان می‌دهد به ازای ۱ واحد آزاد کردن قید (مثلاً افزودن ۱ مترمکعب بتن)، تابع هدف چقدر بهبود می‌یابد.',
        noteEn: '$\\lambda$ gives the marginal improvement in objective $f$ per unit relaxation of constraint $g$.',
      },
    ],
    workedExample: {
      titleFa: 'بیشینه‌سازی مقاومت خمشی تیر چوبی بریده‌شده از تنه دایره‌ای با لاگرانژ (داده آموزشی فرضی)',
      titleEn: 'Maximizing Rectangular Beam Section Modulus Inside a Circular Log via Lagrange (Hypothetical)',
      givenFa:
        'می‌خواهیم از یک تنه چوب استوانه‌ای به قطر $D = 40\\,\\text{cm}$ ($b^2 + h^2 = D^2 = 1600$) تیری مستطیلی با بیشترین اساس مقطع خمشی $S = \\dfrac{bh^2}{6}$ (بیشترین مقاومت خمشی) ببریم (داده آموزشی فرضی). ابعاد بهینه $b$ و $h$ را با ضرایب لاگرانژ بیابید.',
      givenEn:
        'Cut a rectangular beam of maximum section modulus $S = bh^2/6$ from a circular log of diameter $D = 40\\,\\text{cm}$ ($b^2+h^2=1600$). Find optimal $b, h$ via Lagrange multipliers.',
      steps: [
        {
          fa: 'گام ۱ — تعریف تابع هدف $f(b,h) = bh^2$ (ضریب $1/6$ ثابت است) و قید $g(b,h) = b^2 + h^2 = D^2$:',
          en: 'Step 1 — Set objective $f(b,h)=bh^2$ and constraint $g(b,h)=b^2+h^2=D^2$:',
          latex: '\\nabla f = (h^2,\\; 2bh) = \\lambda (2b,\\; 2h)',
        },
        {
          fa: 'گام ۲ — حذف $\\lambda$ از دو معادله ($h > 0, b > 0$):',
          en: 'Step 2 — Eliminate $\\lambda$ from the two equations:',
          latex: '\\dfrac{h^2}{2b} = \\lambda = \\dfrac{2bh}{2h} = b \\implies h^2 = 2b^2 \\implies h = \\sqrt{2}\\,b',
        },
        {
          fa: 'گام ۳ — جایگذاری در قید $b^2 + 2b^2 = 1600$:',
          en: 'Step 3 — Substitute into $b^2 + 2b^2 = 1600$:',
          latex: '3b^2 = 1600 \\implies b = \\dfrac{40}{\\sqrt{3}} \\approx 23.09\\,\\text{cm}, \\quad h = \\sqrt{2}\\,b \\approx 32.66\\,\\text{cm}',
        },
      ],
      answerFa: 'نسبت بهینه ابعاد برابر $h/b = \\sqrt{2} \\approx 1.414$ با $b \\approx 23.1\\,\\text{cm}$ و $h \\approx 32.7\\,\\text{cm}$ است (قوی‌ترین تیر، نه مربع بلکه مستطیل عمیق‌تر است!).',
      answerEn: 'Optimal ratio $h/b = \\sqrt{2}$ giving $b \\approx 23.1\\,\\text{cm}$ and $h \\approx 32.7\\,\\text{cm}$.',
    },
    diagramType: 'math_c_gradient_seepage',
    diagramCaptionFa:
      'شکل C3: شرط مماس شدن خط تراز تابع هدف با منحنی قید ($\\nabla f \\parallel \\nabla g$) در روش ضرایب لاگرانژ.',
    diagramCaptionEn:
      'Fig. C3: Tangency of objective level curve and constraint curve ($\\nabla f = \\lambda\\nabla g$).',
    commonMistakesFa: [
      'فراموش کردن بررسی امکان $b=0$ یا $h=0$ هنگام تقسیم دو طرف معادلات لاگرانژ بر یک متغیر.',
      'اشتباه گرفتن شرط خطای بدترین حالت (جمع خطی $|f_x|\\Delta x + |f_y|\\Delta y$) با خطای استاندارد آماری (جذر مجموع مربعات).',
    ],
    commonMistakesEn: [
      'Dividing by a variable in Lagrange equations without checking whether it could be zero.',
      'Mixing worst-case linear error bounds with root-sum-square statistical error propagation.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در نقشه‌برداری (`fac09`) برای تئوری خطاها و محاسبه دقت مساحت و حجم، در طراحی سازه (`fac05`, `fac06`) برای نسبت بهینه ابعاد مقاطع، و به عنوان مقدمه مستقیم بهینه‌سازی مقید (KKT در مسیر I).',
    ],
    practicalNotesEn: [
      'Directly used in Surveying error theory (`fac09`), optimal beam sizing, and constrained nonlinear optimization (Track I KKT conditions).',
    ],
    exercises: [
      {
        id: 'f12_c3_ex1',
        questionFa: 'طول و عرض یک قطعه زمین مستطیلی به ترتیب $L = 50.00 \\pm 0.04\\,\\text{m}$ و $W = 30.00 \\pm 0.03\\,\\text{m}$ اندازه‌گیری شده است (داده آموزشی فرضی). خطای استاندارد مساحت $\\sigma_A$ را با فرمول انتشار خطا بیابید.',
        questionEn: 'A rectangular lot measures $L = 50.00 \\pm 0.04\\,\\text{m}$ and $W = 30.00 \\pm 0.03\\,\\text{m}$ (hypothetical). Find propagated standard error $\\sigma_A$.',
        solutionFa: '$A = LW$ پس $\\partial A/\\partial L = W = 30$ و $\\partial A/\\partial W = L = 50$. بنابراین $\\sigma_A = \\sqrt{(30\\times 0.04)^2 + (50\\times 0.03)^2} = \\sqrt{1.2^2 + 1.5^2} = \\sqrt{3.69} \\approx 1.92\\,\\text{m}^2$.',
        solutionEn: '$\\sigma_A = \\sqrt{(30\\cdot 0.04)^2 + (50\\cdot 0.03)^2} = \\sqrt{3.69} \\approx 1.92\\,\\text{m}^2$.',
        solutionLatex: '\\sigma_A = \\sqrt{(30\\times 0.04)^2 + (50\\times 0.03)^2} \\approx 1.92\\,\\text{m}^2',
      },
    ],
    summaryFa:
      'دیفرانسیل کل ستون فقرات تحلیل انتشار خطا در نقشه‌برداری و آزمایشگاه است؛ دترمینان هسین نقاط اکسترمم آزاد را از نقاط زینی تفکیک می‌کند؛ و ضرایب لاگرانژ مسائل بهینه‌سازی مقید مهندسی را با زیبایی هندسی حل می‌کنند.',
    summaryEn:
      'Total differentials govern error propagation, Hessian tests classify unconstrained extrema, and Lagrange multipliers solve constrained civil sizing.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 14.4, 14.7 & 14.8',
      'OpenStax Calculus Volume 3 (2016) — Chapter 4.4, 4.7 & 4.8 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'multivar_lab',
      physicalInterpretationFa:
        'در بهینه‌سازی مقید، نقطه بهینه جایی است که دیگر نمی‌توانید بدون خروج از مرز قید (مثلاً بودجه یا قطر تنه)، به خط تراز بالاتری از تابع هدف برسید.',
      physicalInterpretationEn:
        'At a constrained optimum, moving along the constraint boundary cannot cross into a higher objective contour.',
      tieredExercises: [
        {
          id: 'te_c3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در یک نقطه بحرانی ($f_x = f_y = 0$)، اگر دترمینان هسین $D = f_{xx}f_{yy} - f_{xy}^2 < 0$ باشد، آن نقطه چیست؟',
          questionEn: 'At a stationary point where $D = f_{xx}f_{yy} - f_{xy}^2 < 0$, the point is:',
          optionsFa: ['مینیمم موضعی', 'ماکزیمم موضعی', 'نقطه زینی (Saddle Point)', 'آزمون بی‌نتیجه است'],
          optionsEn: ['Local minimum', 'Local maximum', 'Saddle point', 'Inconclusive'],
          correctIndex: 2,
          solutionFa: '$D < 0$ همواره نشان‌دهنده نقطه زینی است (انحنا در دو جهت متعامد علامت مخالف دارد).',
          solutionEn: '$D < 0$ always identifies a saddle point.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_c3_err',
          level: 'basic',
          titleFa: 'تمرین تعاملی: تقریب خطی دیفرانسیل کل',
          titleEn: 'Interactive Walkthrough: Linear Error Approximation',
          contextFa: 'مساحت مستطیل $A = xy$ در $x = 10\\,\\text{m}, y = 4\\,\\text{m}$ با افزایش کوچک $\\Delta x = 0.1\\,\\text{m}, \\Delta y = 0.2\\,\\text{m}$ (داده آموزشی فرضی).',
          contextEn: 'Rectangle $A = xy$ at $(10, 4)\\,\\text{m}$ with $\\Delta x = 0.1\\,\\text{m}, \\Delta y = 0.2\\,\\text{m}$.',
          steps: [
            {
              id: 'iw_c3_s1',
              promptFa: 'تقریب خطی تغییر مساحت $dA = y\\,\\Delta x + x\\,\\Delta y$ چقدر است؟ (بر حسب $\\text{m}^2$)',
              promptEn: 'Compute linear area change $dA = y\\,\\Delta x + x\\,\\Delta y$ in $\\text{m}^2$:',
              inputType: 'number',
              unit: 'm²',
              expectedNumber: 2.4,
              tolerance: 0.05,
              hintFa: '$dA = 4(0.1) + 10(0.2)$.',
              hintEn: 'Evaluate $4(0.1) + 10(0.2)$.',
              simplerExampleFa: '$0.4 + 2.0 = 2.4\\,\\text{m}^2$.',
              simplerExampleEn: '$0.4 + 2.0 = 2.4\\,\\text{m}^2$.',
              deeperNoteFa: 'تغییر دقیق $(10.1)(4.2) - 40 = 2.42\\,\\text{m}^2$ است؛ یعنی تقریب خطی کمتر از $1\\%$ خطا دارد!',
              deeperNoteEn: 'Exact change is $2.42\\,\\text{m}^2$, so the linear differential is accurate to within $1\\%$.',
              remedialNoteFa: '$0.4 + 2.0 = 2.4$.',
              remedialNoteEn: '$0.4 + 2.0 = 2.4$.',
              misconceptions: [
                { matchValue: 0.02, feedbackFa: 'شما $\\Delta x \\cdot \\Delta y = 0.02$ را حساب کردید (گوشه مرتبه دوم) و دو نوار اصلی $y\\Delta x + x\\Delta y$ را جا انداختید!', feedbackEn: 'You computed the second-order corner $\\Delta x\\Delta y$ instead of $y\\Delta x + x\\Delta y$.' },
              ],
              solutionFa: '$dA = 4(0.1) + 10(0.2) = 2.4\\,\\text{m}^2$.',
              solutionEn: '$dA = 2.4\\,\\text{m}^2$.',
              solutionLatex: 'dA = 4(0.1) + 10(0.2) = 2.4\\,\\text{m}^2',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc3'],
      crossFacultyLinks: [
        {
          facultyId: 'fac09',
          lessonId: 'f9_basics',
          labelFa: 'تئوری خطاها و انتشار خطا در نقشه‌برداری (fac09)',
          labelEn: 'Surveying Error Propagation (fac09)',
          relationFa: 'کاربرد مستقیم دیفرانسیل کل در محاسبه دقت اندازه‌گیری‌های مهندسی.',
          relationEn: 'Direct application of total differentials to measurement accuracy.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_c3_1',
          category: 'formula',
          frontFa: 'شرط بهینگی ضریب لاگرانژ برای بهینه‌سازی $f(x,y)$ با قید $g(x,y)=c$ چیست؟',
          frontEn: 'What is the Lagrange multiplier optimality condition?',
          backFa: '$\\nabla f(x,y) = \\lambda\\,\\nabla g(x,y)$ همراه با $g(x,y) = c$.',
          backEn: '$\\nabla f = \\lambda\\nabla g$ and $g(x,y)=c$.',
          latex: '\\nabla f = \\lambda\\,\\nabla g, \\quad g(x,y) = c',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-C4: Double & Triple Integrals, Change of Variables & Jacobian
  // =========================================================================
  f12_c4: {
    subtopicId: 'f12_c4',
    facultyId: 'fac12',
    code: 'MATH-C4',
    titleFa: 'انتگرال دوگانه، سه‌گانه، تغییر متغیر و ژاکوبین',
    titleEn: 'Double & Triple Integrals, Change of Variables & Jacobian',
    prerequisitesFa: ['مشتق جزئی و گرادیان (درس MATH-C2)'],
    prerequisitesEn: ['Partial Derivatives & Gradient (MATH-C2)'],
    learningObjectivesFa: [
      'تنظیم و محاسبه انتگرال‌های دوگانه (حجم خاک‌برداری زیر یک سطح $z(x,y)$، ممان اینرسی و حاصل‌ضرب اینرسی $I_{xy}$) و سه‌گانه (جرم و مرکز جرم جسم ناهمگن).',
      'کاربرد قضیه فوبینی برای تغییر ترتیب انتگرال‌گیری و انتخاب مختصات قطبی ($dA = r\\,dr\\,d\\theta$)، استوانه‌ای و کروی.',
      'درک عمیق دترمینان ژاکوبین $|J| = |\\partial(x,y)/\\partial(\\xi,\\eta)|$ و نقش حیاتی آن در نگاشت المان‌های ایزوپارامتریک روش اجزای محدود (FEM).',
    ],
    learningObjectivesEn: [
      'Set up and compute double integrals (3D earthwork volumes, section inertia $I_x, I_{xy}$) and triple integrals (heterogeneous mass and center of gravity).',
      'Apply Fubini’s theorem and cylindrical/spherical coordinate Jacobians ($dA = r\\,dr\\,d\\theta$).',
      'Master the Jacobian determinant $|J|$ and its essential role in isoparametric Finite Element Method (FEM) mapping.',
    ],
    introductionFa:
      'وقتی در نرم‌افزارهای اجزای محدود (ETABS، SAP2000، ABAQUS، PLAXIS) یک مش نامنظم چهارضلعی برای دیوار برشی یا سد خاکی می‌کشید، نرم‌افزار چگونه روی آن شکل کج انتگرال سختی می‌گیرد؟ پاسخ در یک مفهوم کلیدی همین درس است: «نگاشت به مربع مرجع $[-1,1]\\times[-1,1]$ با دترمینان ژاکوبین $|\\det \\mathbf{J}|$»! افزون بر FEM، انتگرال‌های دوگانه و سه‌گانه ابزار دقیق محاسبه حجم عملیات خاکی روی مدل رقومی زمین، وزن پی‌های متغیرضخامت و ممان‌های اینرسی مقاطع نامتقارن هستند.',
    introductionEn:
      'Whenever FEM software (ETABS, SAP2000, PLAXIS) integrates stiffness matrices over skewed quadrilateral elements, it maps each distorted element onto a reference square $[-1,1]^2$ using the Jacobian determinant $|\\det \\mathbf{J}|$. Double and triple integrals also compute 3D earthwork volumes, footing self-weight, and unsymmetric section properties.',
    conceptualExplanationFa: [
      '۱. انتگرال دوگانه به عنوان حجم زیر رویه: $\\iint_R z(x,y)\\,dA$ مجموع حجم بی‌نهایت ستون باریک با سطح مقطع $dA = dx\\,dy$ و ارتفاع $z(x,y)$ است (دقیقاً منطق محاسبه حجم خاک‌برداری روی شبکه مش‌بندی نقشه‌برداری).',
      '۲. قضیه فوبینی و انتگرال مکرر: روی یک مستطیل، ترتیب انتگرال‌گیری ($dx\\,dy$ یا $dy\\,dx$) نتیجه یکسانی دارد؛ روی نواحی غیرمستطیلی، انتخاب ترتیب درست می‌تواند یک انتگرال غیرممکن را به یک انتگرال دوخطی ساده تبدیل کند!',
      '۳. تغییر متغیر و دترمینان ژاکوبین: هنگام تغییر مختصات از $(x,y)$ به $(u,v)$، مساحت المان ممکن است کشیده یا فشرده شود. نسبت مساحت جدید به قدیم دقیقاً قدرمطلق دترمینان ماتریس ژاکوبین است: $dA = |\\det\\mathbf{J}|\\,du\\,dv$. برای مختصات قطبی، $\\det\\mathbf{J} = r(\\cos^2\\theta + \\sin^2\\theta) = r$؛ به همین دلیل همیشه می‌نویسیم $dA = r\\,dr\\,d\\theta$!',
      '۴. هشدار ژاکوبین منفی در FEM: اگر هنگام مش‌بندی در نرم‌افزار اجزای محدود، گره‌های یک المان را بیش از حد کج کنید به طوری که $\\det\\mathbf{J} \\le 0$ شود، نرم‌افزار خطای "Negative/Zero Jacobian" می‌دهد؛ یعنی المان از نظر ریاضی «پشت‌ورو» شده و انتگرال‌گیری نامعتبر است!',
    ],
    conceptualExplanationEn: [
      '1. Double integrals sum vertical differential columns $z(x,y)\\,dA$ to give 3D earthwork or footing volumes.',
      '2. Fubini’s theorem lets us choose the easiest integration order ($dx\\,dy$ vs. $dy\\,dx$).',
      '3. The Jacobian determinant $|\\det \\mathbf{J}|$ measures local area/volume distortion under coordinate mapping, explaining why polar area carries the factor $r$ ($dA = r\\,dr\\,d\\theta$).',
      '4. In FEM, a heavily distorted mesh triggers $\\det\\mathbf{J} \\le 0$ ("Negative Jacobian error"), signaling an inverted invalid element.',
    ],
    definitions: [
      {
        termFa: 'ماتریس و دترمینان ژاکوبین (Jacobian)',
        termEn: 'Jacobian Matrix & Determinant',
        defFa: 'ماتریس مشتق‌های جزئی نگاشت مختصات $\\mathbf{J} = \\dfrac{\\partial(x,y)}{\\partial(u,v)}$؛ قدر مطلق دترمینان آن ضریب مقیاس مساحت در تغییر متغیر انتگرال دوگانه است.',
        defEn: 'Matrix of partial derivatives of a coordinate map; $|\\det\\mathbf{J}|$ is the area-scaling factor in 2D change of variables.',
      },
      {
        termFa: 'حاصل‌ضرب اینرسی ($I_{xy}$)',
        termEn: 'Product of Inertia ($I_{xy}$)',
        defFa: 'انتگرال دوگانه $I_{xy} = \\iint_A xy\\,dA$ که میزان عدم تقارن مقطع را می‌سنجد و در خمش نامتقارن نبشی‌ها و زدها کلیدی است.',
        defEn: 'Double integral $I_{xy} = \\iint_A xy\\,dA$ measuring cross-sectional asymmetry for unsymmetrical bending.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول تغییر متغیر در انتگرال دوگانه و ژاکوبین قطبی',
        nameEn: '2D Change of Variables & Polar Jacobian',
        latex: '\\iint_R f(x,y)\\,dx\\,dy = \\iint_S f(x(u,v), y(u,v))\\,\\left|\\dfrac{\\partial(x,y)}{\\partial(u,v)}\\right|\\,du\\,dv, \\qquad dA = r\\,dr\\,d\\theta',
        symbolsFa: '$|\\partial(x,y)/\\partial(u,v)|$ قدرمطلق دترمینان ژاکوبین $2\\times 2$.',
        symbolsEn: '$|\\partial(x,y)/\\partial(u,v)|$ absolute Jacobian determinant.',
      },
      {
        nameFa: 'ممان اینرسی قطبی مقطع دایره‌ای با انتگرال دوگانه قطبی',
        nameEn: 'Polar Moment of Inertia of a Circular Shaft/Column',
        latex: 'J_p = \\iint_A r^2\\,dA = \\int_0^{2\\pi}\\int_0^R r^2\\,(r\\,dr\\,d\\theta) = 2\\pi\\left[\\dfrac{r^4}{4}\\right]_0^R = \\dfrac{\\pi R^4}{2}',
        symbolsFa: '$R$ شعاع ستون یا شفت دایره‌ای، $J_p$ ممان اینرسی قطبی (مبنای تحلیل پیچش و $I_x = J_p/2 = \\pi R^4/4$).',
        symbolsEn: '$R$ circular radius, $J_p$ polar moment of inertia.',
      },
    ],
    units: [
      {
        quantityFa: 'انتگرال دوگانه ارتفاع روی مساحت ($\\iint z\\,dA$)',
        quantityEn: 'Double integral of elevation',
        siUnit: 'm³',
        noteFa: 'حجم خاک‌برداری/خاک‌ریزی یا حجم بتن فونداسیون.',
        noteEn: 'Earthwork or concrete footing volume.',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه حجم خاک‌برداری یک قطعه زمین با عمق متغیر توسط انتگرال دوگانه (داده آموزشی فرضی)',
      titleEn: '3D Earthwork Cut Volume via Double Integral (Hypothetical Data)',
      givenFa:
        'در یک کارگاه راه‌سازی، عمق خاک‌برداری روی قطعه مستطیلی $0 \\le x \\le 20\\,\\text{m}$ و $0 \\le y \\le 10\\,\\text{m}$ با سطح $z(x,y) = 2 + 0.05x + 0.1y$ (بر حسب متر، داده آموزشی فرضی) مدل شده است. حجم کل خاک‌برداری $V = \\iint_R z(x,y)\\,dA$ را حساب کنید.',
      givenEn:
        'Excavation depth over $0 \\le x \\le 20\\,\\text{m}$, $0 \\le y \\le 10\\,\\text{m}$ is $z(x,y) = 2 + 0.05x + 0.1y$ (m, hypothetical). Compute total cut volume.',
      steps: [
        {
          fa: 'گام ۱ — تنظیم انتگرال مکرر روی ناحیه مستطیلی:',
          en: 'Step 1 — Set up iterated integral:',
          latex: 'V = \\int_0^{10}\\int_0^{20} (2 + 0.05x + 0.1y)\\,dx\\,dy',
        },
        {
          fa: 'گام ۲ — انتگرال داخلی نسبت به $x$ (با فرض $y$ ثابت):',
          en: 'Step 2 — Integrate inner integral over $x$:',
          latex: '\\left[2x + 0.025x^2 + 0.1xy\\right]_0^{20} = 40 + 10 + 2y = 50 + 2y',
        },
        {
          fa: 'گام ۳ — انتگرال خارجی نسبت به $y$:',
          en: 'Step 3 — Integrate outer integral over $y$:',
          latex: 'V = \\int_0^{10} (50 + 2y)\\,dy = \\left[50y + y^2\\right]_0^{10} = 500 + 100 = 600\\,\\text{m}^3',
        },
      ],
      answerFa: 'حجم کل خاک‌برداری برابر $V = 600\\,\\text{m}^3$ است (بررسی سرانگشتی: عمق در مرکز $(10,5)$ برابر $2+0.5+0.5=3\\,\\text{m}$ و $3 \\times 200 = 600\\,\\text{m}^3$ ✓).',
      answerEn: 'Total excavation volume is $V = 600\\,\\text{m}^3$ (verified via centroidal depth $3\\,\\text{m} \\times 200\\,\\text{m}^2 = 600\\,\\text{m}^3$ ✓).',
    },
    diagramType: 'math_c_multiple_flux',
    diagramCaptionFa:
      'شکل C4: المان سطح $dA$، نگاشت ژاکوبین از مربع مرجع FEM به المان فیزیکی و تفسیر حجمی انتگرال دوگانه.',
    diagramCaptionEn:
      'Fig. C4: Differential area $dA$, FEM Jacobian mapping from reference square, and double-integral volume.',
    commonMistakesFa: [
      'جا انداختن ضریب ژاکوبین $r$ هنگام تبدیل انتگرال دوگانه به مختصات قطبی ($dx\\,dy = r\\,dr\\,d\\theta$).',
      'قرار دادن حدود متغیر در انتگرال بیرونی (حدود انتگرال بیرونی در یک انتگرال عددی همیشه باید عدد ثابت باشند!).',
    ],
    commonMistakesEn: [
      'Omitting the polar Jacobian factor $r$ when switching from $dx\\,dy$ to $r\\,dr\\,d\\theta$.',
      'Leaving variable limits on the outermost integral.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در اجزای محدود (`fac02`) برای نگاشت ایزوپارامتریک و ماتریس سختی المان، در نقشه‌برداری (`fac09`) برای احجام عملیات خاکی روی شبکه نقاط، و در مقاومت مصالح (`fac06`) برای ممان‌های اینرسی قطبی و حاصل‌ضرب اینرسی.',
    ],
    practicalNotesEn: [
      'Essential for FEM isoparametric mapping (`fac02`), gridded earthwork volumes (`fac09`), and polar/unsymmetric inertia (`fac06`).',
    ],
    exercises: [
      {
        id: 'f12_c4_ex1',
        questionFa: 'مساحت یک پی دایره‌ای به شعاع $R = 3\\,\\text{m}$ و ممان اینرسی قطبی $J_p = \\iint r^2\\,dA$ آن را با انتگرال دوگانه قطبی محاسبه کنید.',
        questionEn: 'Compute the area and polar moment of inertia $J_p$ of a circular footing of radius $R = 3\\,\\text{m}$ via polar double integration.',
        solutionFa: '$A = \\int_0^{2\\pi}\\int_0^3 r\\,dr\\,d\\theta = 9\\pi \\approx 28.27\\,\\text{m}^2$ و $J_p = \\frac{\\pi(3^4)}{2} = 40.5\\pi \\approx 127.23\\,\\text{m}^4$.',
        solutionEn: '$A = 9\\pi \\approx 28.27\\,\\text{m}^2$ and $J_p = 40.5\\pi \\approx 127.23\\,\\text{m}^4$.',
        solutionLatex: 'J_p = \\dfrac{\\pi (3)^4}{2} = 40.5\\pi \\approx 127.23\\,\\text{m}^4',
      },
    ],
    summaryFa:
      'انتگرال‌های دوگانه و سه‌گانه احجام و ممان‌های اینرسی واقعی را محاسبه می‌کنند و دترمینان ژاکوبین پل ریاضی میان مختصات قطبی/استوانه‌ای و نگاشت المان‌های روش اجزای محدود است.',
    summaryEn:
      'Multiple integrals compute 3D volumes and section properties, while the Jacobian determinant links coordinate transforms directly to FEM isoparametric elements.',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 15 (Multiple Integrals)',
      'OpenStax Calculus Volume 3 (2016) — Chapter 5 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'multivar_lab',
      physicalInterpretationFa:
        'ژاکوبین می‌گوید هنگام خم کردن یا کشیدن یک مربع کاغذی روی نقشه یا مش سازه‌ای، مساحت هر میلی‌متر مربع در آن نقطه دقیقاً چند برابر شده است.',
      physicalInterpretationEn:
        'The Jacobian measures the exact local area stretching factor when mapping a reference square onto a physical FEM element.',
      tieredExercises: [
        {
          id: 'te_c4_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در تبدیل انتگرال دوگانه از دکارتی به قطبی، $dx\\,dy$ معادل کدام عبارت است؟',
          questionEn: 'When converting a double integral from Cartesian to polar, $dx\\,dy$ becomes:',
          optionsFa: ['$dr\\,d\\theta$', '$r\\,dr\\,d\\theta$', '$r^2\\,dr\\,d\\theta$', '$\\frac{1}{2}r\\,dr\\,d\\theta$'],
          optionsEn: ['$dr\\,d\\theta$', '$r\\,dr\\,d\\theta$', '$r^2\\,dr\\,d\\theta$', '$\\frac{1}{2}r\\,dr\\,d\\theta$'],
          correctIndex: 1,
          solutionFa: 'دترمینان ماتریس ژاکوبین تبدیل قطبی برابر $r$ است؛ پس $dx\\,dy = r\\,dr\\,d\\theta$.',
          solutionEn: 'The polar Jacobian determinant equals $r$, so $dx\\,dy = r\\,dr\\,d\\theta$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_c4_dbl',
          level: 'basic',
          titleFa: 'تمرین تعاملی: انتگرال دوگانه ساده روی مستطیل',
          titleEn: 'Interactive Walkthrough: Simple Double Integral',
          contextFa: 'می‌خواهیم حجم $\\int_0^2 \\int_0^3 (x + y)\\,dx\\,dy$ را محاسبه کنیم.',
          contextEn: 'Compute $\\int_0^2 \\int_0^3 (x + y)\\,dx\\,dy$.',
          steps: [
            {
              id: 'iw_c4_s1',
              promptFa: 'مقدار نهایی انتگرال دوگانه $\\int_0^2 \\int_0^3 (x + y)\\,dx\\,dy$ چقدر است؟',
              promptEn: 'What is the value of $\\int_0^2 \\int_0^3 (x + y)\\,dx\\,dy$?',
              inputType: 'number',
              unit: '',
              expectedNumber: 15,
              tolerance: 0.05,
              hintFa: 'انتگرال داخلی روی $x$ می‌شود $[x^2/2 + xy]_0^3 = 4.5 + 3y$؛ حالا از $0$ تا $2$ نسبت به $y$ انتگرال بگیرید.',
              hintEn: 'Inner integral gives $4.5 + 3y$; now integrate over $y \\in [0, 2]$.',
              simplerExampleFa: '$[4.5y + 1.5y^2]_0^2 = 9 + 6 = 15$.',
              simplerExampleEn: '$[4.5y + 1.5y^2]_0^2 = 9 + 6 = 15$.',
              deeperNoteFa: 'مقدار میانگین $x+y$ در مرکز مستطیل $(1.5, 1)$ برابر $2.5$ است و ضرب در مساحت $6$ می‌شود $15$!',
              deeperNoteEn: 'Average value at centroid $(1.5, 1)$ is $2.5$; times area $6$ equals $15$.',
              remedialNoteFa: '$9 + 6 = 15$.',
              remedialNoteEn: '$9 + 6 = 15$.',
              misconceptions: [
                { matchValue: 10.5, feedbackFa: 'بررسی کنید در انتگرال داخلی $3y$ را به درستی روی $y$ به $1.5y^2$ انتگرال گرفته باشید.', feedbackEn: 'Check the $3y$ term: $\\int_0^2 3y\\,dy = 6$.' },
              ],
              solutionFa: '$\\int_0^2 (4.5 + 3y)\\,dy = 9 + 6 = 15$.',
              solutionEn: '$15$.',
              solutionLatex: '\\int_0^2 (4.5 + 3y)\\,dy = 15',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc3'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_fem_basics',
          labelFa: 'مبانی اجزای محدود و نگاشت المان (fac02)',
          labelEn: 'FEM Basics & Element Mapping (fac02)',
          relationFa: 'استفاده از دترمینان ژاکوبین برای انتگرال‌گیری عددی گاوس روی المان‌های ایزوپارامتریک.',
          relationEn: 'Jacobian determinant in Gauss quadrature over isoparametric FEM elements.',
          direction: 'application',
        },
        {
          facultyId: 'fac09',
          lessonId: 'f9_volumes',
          labelFa: 'حجم عملیات خاکی روی شبکه نقاط (fac09)',
          labelEn: '3D Earthwork Volumes (fac09)',
          relationFa: 'تعبیر حجمی انتگرال دوگانه در محاسبه خاک‌برداری و خاک‌ریزی.',
          relationEn: 'Volume interpretation of double integrals in earthworks.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_c4_1',
          category: 'conceptual',
          frontFa: 'خطای "Negative Jacobian" در نرم‌افزار اجزای محدود به چه معناست؟',
          frontEn: 'What does a "Negative Jacobian" error mean in FEM software?',
          backFa: 'المان مش‌بندی بیش از حد کج یا پشت‌ورو شده به طوری که $\\det\\mathbf{J} \\le 0$ و نگاشت انتگرال دوگانه از نظر ریاضی نامعتبر است.',
          backEn: 'The mesh element is overly distorted or inverted ($\\det\\mathbf{J} \\le 0$), making isoparametric integration invalid.',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-C5: Line/Surface Integrals, Vector Fields, Divergence, Curl & Green/Gauss/Stokes
  // =========================================================================
  f12_c5: {
    subtopicId: 'f12_c5',
    facultyId: 'fac12',
    code: 'MATH-C5',
    titleFa: 'انتگرال خطی و سطحی، میدان‌های برداری، دیورژانس، کرل و قضایای گرین، گاوس و استوکس',
    titleEn: 'Line/Surface Integrals, Vector Fields, Divergence, Curl & Green/Gauss/Stokes Theorems',
    prerequisitesFa: ['انتگرال دوگانه، سه‌گانه و ژاکوبین (درس MATH-C4)'],
    prerequisitesEn: ['Double/Triple Integrals & Jacobian (MATH-C4)'],
    learningObjectivesFa: [
      'محاسبه انتگرال خطی کار نیرو روی مسیر منحنی ($\\int_C \\mathbf{F}\\cdot d\\mathbf{r}$) و انتگرال سطحی شار سیال ($\\iint_S \\mathbf{v}\\cdot\\mathbf{n}\\,dS$).',
      'درک شهودی و محاسبه دیورژانس ($\\nabla\\cdot\\mathbf{F}$ = چشمه/چاه و بقای جرم) و کرل ($\\nabla\\times\\mathbf{F}$ = چرخش موضعی جریان سیال).',
      'درک وحدت قضایای گرین، دیورژانس گاوس و استوکس و کاربرد آن‌ها در معادله پیوستگی سیالات و تبدیل انتگرال حجمی به سطحی در مکانیک محیط پیوسته و FEM.',
    ],
    learningObjectivesEn: [
      'Compute line integrals for work along curved paths and surface integrals for fluid flux.',
      'Interpret divergence ($\\nabla\\cdot\\mathbf{F}$: source/sink & continuity) and curl ($\\nabla\\times\\mathbf{F}$: local rotation/vorticity).',
      'Unify Green’s, Gauss’s Divergence, and Stokes’s theorems and connect them to fluid control volumes and FEM weak formulations.',
    ],
    introductionFa:
      'این درس نقطه اوج و تاج حسابان چندمتغیره است: تمام قوانین بقای مکانیک سیالات، نشت آب زیرزمینی، انتقال حرارت در بتن حجیم و مکانیک محیط پیوسته (فرمول‌بندی ضعیف FEM) بر سه قضیه بزرگ برداری استوارند — قضایای گرین، گاوس و استوکس. هر سه در واقع یک ایده عمیق را بیان می‌کنند: «آنچه درون یک ناحیه تولید یا انباشته می‌شود، دقیقاً برابر شار خالصی است که از مرز آن ناحیه عبور می‌کند!»',
    introductionEn:
      'This capstone Calculus II lesson unites vector fields with conservation laws in civil engineering. Green’s, Gauss’s Divergence, and Stokes’s theorems all express one deep principle: what is generated inside a region equals the net flux crossing its boundary—underpinning fluid continuity, groundwater flow, and FEM weak forms.',
    conceptualExplanationFa: [
      '۱. میدان برداری و انتگرال خطی (کار نیرو): میدان برداری $\\mathbf{F}(x,y,z)$ به هر نقطه فضا یک بردار (مانند سرعت آب یا نیروی باد) نسبت می‌دهد. انتگرال خطی $\\int_C \\mathbf{F}\\cdot d\\mathbf{r}$ کار کل انجام‌شده هنگام حرکت در امتداد مسیر $C$ است. اگر میدان پایستار باشد ($\\mathbf{F} = \\nabla\\phi$ مانند گرانش)، کار مستقل از مسیر و برابر $\\phi(B) - \\phi(A)$ است.',
      '۲. شار (Flux) و دیورژانس ($\\nabla\\cdot\\mathbf{F}$): انتگرال سطحی $\\iint_S \\mathbf{v}\\cdot\\mathbf{n}\\,dS$ دبی حجمی آب خروجی از سطح $S$ است. دیورژانس $\\nabla\\cdot\\mathbf{v} = \\dfrac{\\partial v_x}{\\partial x} + \\dfrac{\\partial v_y}{\\partial y} + \\dfrac{\\partial v_z}{\\partial z}$ نرخ «انبساط یا خروج خالص در واحد حجم» است. برای سیال تراکم‌ناپذیر (آب)، بقای جرم دقیقاً می‌شود $\\nabla\\cdot\\mathbf{v} = 0$!',
      '۳. کرل ($\\nabla\\times\\mathbf{v}$): میزان چرخش موضعی (گردابگی) یک ذره سیال در نقطه را می‌سنجد. در جریان پتانسیل غیرچرخشی (مانند نشت آرام زیر سد یا جریان ایده‌آل)، $\\nabla\\times\\mathbf{v} = \\mathbf{0}$ است.',
      '۴. قضیه دیورژانس گاوس در حجم کنترل سیالات و FEM: $\\iiint_V (\\nabla\\cdot\\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F}\\cdot\\mathbf{n}\\,dS$. این قضیه در مکانیک سیالات (`fac08`) معادله دیفرانسیلی پیوستگی را به معادله حجم کنترل تبدیل می‌کند و در روش اجزای محدود (`fac02` و مسیر K)، انتگرال‌های حجمی تنش را از طریق انتگرال‌گیری جزبه‌جز چندبعدی به نیروهای مرزی (Tractions) گره می‌زند.',
    ],
    conceptualExplanationEn: [
      '1. Line integrals $\\int_C \\mathbf{F}\\cdot d\\mathbf{r}$ compute mechanical work along curves; conservative fields ($\\mathbf{F}=\\nabla\\phi$) are path-independent.',
      '2. Surface flux $\\iint_S \\mathbf{v}\\cdot\\mathbf{n}\\,dS$ measures net volumetric discharge; incompressible continuity requires $\\nabla\\cdot\\mathbf{v} = 0$.',
      '3. Curl $\\nabla\\times\\mathbf{v}$ measures local fluid rotation (vorticity); irrotational potential flow satisfies $\\nabla\\times\\mathbf{v} = \\mathbf{0}$.',
      '4. Gauss’s Divergence Theorem converts volume divergence into boundary surface flux—powering both hydraulic control volumes and FEM weak-form boundary terms.',
    ],
    definitions: [
      {
        termFa: 'دیورژانس میدان برداری (Divergence)',
        termEn: 'Divergence',
        defFa: 'کمیت اسکالر $\\nabla\\cdot\\mathbf{F} = \\partial F_x/\\partial x + \\partial F_y/\\partial y + \\partial F_z/\\partial z$ که شدت چشمه ($>0$) یا چاه ($<0$) را در هر نقطه می‌سنجد.',
        defEn: 'Scalar field $\\nabla\\cdot\\mathbf{F}$ measuring net outflow density (source $>0$, sink $<0$).',
      },
      {
        termFa: 'کرل میدان برداری (Curl / Vorticity)',
        termEn: 'Curl',
        defFa: 'کمیت برداری $\\nabla\\times\\mathbf{F}$ که جهت و شدت چرخش موضعی میدان (گردابه در جریان سیال) را بیان می‌کند.',
        defEn: 'Vector field $\\nabla\\times\\mathbf{F}$ quantifying local rotational circulation.',
      },
    ],
    formulas: [
      {
        nameFa: 'قضیه دیورژانس گاوس (Gauss Divergence Theorem)',
        nameEn: 'Gauss Divergence Theorem',
        latex: '\\iiint_V (\\nabla \\cdot \\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F} \\cdot \\mathbf{n}\\,dS',
        symbolsFa: '$V$ حجم کنترل بسته، $\\partial V$ سطح مرزی آن، $\\mathbf{n}$ بردار یکه عمود به بیرون.',
        symbolsEn: '$V$ closed control volume, $\\partial V$ boundary surface, $\\mathbf{n}$ outward unit normal.',
      },
      {
        nameFa: 'قضیه گرین (دوبعدی) و قضیه استوکس (سه‌بعدی)',
        nameEn: 'Green’s Theorem (2D) & Stokes’s Theorem (3D)',
        latex: '\\oint_{\\partial D} (P\\,dx + Q\\,dy) = \\iint_D \\left(\\dfrac{\\partial Q}{\\partial x} - \\dfrac{\\partial P}{\\partial y}\\right)dA, \\qquad \\oint_{\\partial S} \\mathbf{F}\\cdot d\\mathbf{r} = \\iint_S (\\nabla\\times\\mathbf{F})\\cdot\\mathbf{n}\\,dS',
        symbolsFa: '$\\partial D$ مرز بسته پادساعتگرد ناحیه $D$ (مبنای فرمول محاسبه مساحت زمین با مختصات گوشه‌ها در نقشه‌برداری!).',
        symbolsEn: '$\\partial D$ counterclockwise boundary of $D$ (basis of the surveying shoelace area formula).',
      },
    ],
    units: [
      {
        quantityFa: 'شار حجمی سیال ($\\iint \\mathbf{v}\\cdot\\mathbf{n}\\,dS$)',
        quantityEn: 'Volumetric fluid flux',
        siUnit: 'm³/s',
        noteFa: 'واحد سرعت ($\\text{m/s}$) ضرب در مساحت ($\\text{m}^2$) دقیقاً دبی حجمی ($\\text{m}^3/\\text{s}$) است.',
        noteEn: 'Velocity ($\\text{m/s}$) times area ($\\text{m}^2$) equals discharge $Q$ ($\\text{m}^3/\\text{s}$).',
      },
    ],
    workedExample: {
      titleFa: 'محاسبه دبی خروجی از یک حجم کنترل مکعبی با قضیه دیورژانس گاوس (داده آموزشی فرضی)',
      titleEn: 'Net Outflow Flux from a Control Volume via Gauss’s Theorem (Hypothetical Data)',
      givenFa:
        'میدان سرعت یک جریان سه‌بعدی آموزشی به صورت $\\mathbf{v}(x,y,z) = (2x)\\mathbf{i} + (y)\\mathbf{j} + (3z)\\mathbf{k}$ ($\\text{m/s}$) در مکعب حجم کنترل $V: [0,2]\\times[0,2]\\times[0,2]\\,\\text{m}$ داده شده است (داده آموزشی فرضی). دبی خالص خروجی از کل شش وجه مکعب را بدون محاسبه ۶ انتگرال سطحی جداگانه بیابید.',
      givenEn:
        'For hypothetical 3D velocity $\\mathbf{v} = (2x, y, 3z)$ ($\\text{m/s}$) on cube $[0,2]^3\\,\\text{m}$, find total outward flux using Gauss’s Divergence Theorem.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه دیورژانس میدان سرعت $\\nabla\\cdot\\mathbf{v}$:',
          en: 'Step 1 — Compute divergence $\\nabla\\cdot\\mathbf{v}$:',
          latex: '\\nabla \\cdot \\mathbf{v} = \\dfrac{\\partial(2x)}{\\partial x} + \\dfrac{\\partial(y)}{\\partial y} + \\dfrac{\\partial(3z)}{\\partial z} = 2 + 1 + 3 = 6\\;\\text{s}^{-1}',
        },
        {
          fa: 'گام ۲ — اعمال قضیه دیورژانس گاوس (چون دیورژانس ثابت است، کافی است در حجم مکعب ضرب شود):',
          en: 'Step 2 — Apply Gauss’s Theorem over cube volume $2^3 = 8\\,\\text{m}^3$:',
          latex: 'Q_{\\text{out}} = \\iiint_V 6\\,dV = 6 \\times (2 \\times 2 \\times 2) = 48\\,\\text{m}^3/\\text{s}',
        },
      ],
      answerFa: 'دبی خالص خروجی از شش وجه حجم کنترل دقیقاً برابر $48\\,\\text{m}^3/\\text{s}$ است (و چون $\\nabla\\cdot\\mathbf{v} = 6 \\ne 0$، در داخل حجم چشمه تزریق وجود دارد یا سیال تراکم‌پذیر است).',
      answerEn: 'Net outward discharge across all six faces is $48\\,\\text{m}^3/\\text{s}$ (nonzero divergence indicates an internal source or compressible flow).',
    },
    diagramType: 'math_c_multiple_flux',
    diagramCaptionFa:
      'شکل C5: حجم کنترل سه‌بعدی و تعادل میان دیورژانس داخلی $\\nabla\\cdot\\mathbf{v}$ و شار خروجی از مرز $\\mathbf{v}\\cdot\\mathbf{n}\\,dS$ (قضیه گاوس).',
    diagramCaptionEn:
      'Fig. C5: Control volume balance between internal divergence and boundary surface flux (Gauss’s Theorem).',
    commonMistakesFa: [
      'اشتباه گرفتن نوع خروجی: دیورژانس یک «عدد اسکالر» تولید می‌کند ولی کرل یک «بردار» تولید می‌کند.',
      'اعمال قضیه دیورژانس گاوس روی یک سطح «باز» (قضیه گاوس فقط برای سطوح کاملاً بسته $\\partial V$ معتبر است).',
    ],
    commonMistakesEn: [
      'Confusing types: divergence yields a scalar, whereas curl yields a vector.',
      'Applying Gauss’s theorem to an open surface instead of a closed boundary $\\partial V$.',
    ],
    practicalNotesFa: [
      'این مبحث در کدام درس‌ها و پروژه‌های عمران استفاده می‌شود؟ در مکانیک سیالات (`fac08`) برای حجم کنترل و معادله پیوستگی، در نقشه‌برداری (`fac09`) برای فرمول مساحت چندضلعی (Shoelace) که نتیجه مستقیم قضیه گرین است ($A = \\frac{1}{2}\\oint (x\\,dy - y\\,dx)$)، و در مکانیک محیط پیوسته و اجزای محدود (`fac02` و مسیر K).',
    ],
    practicalNotesEn: [
      'Foundation of Fluid Control Volumes (`fac08`), the Surveying Shoelace area formula via Green’s Theorem (`fac09`), and FEM weak-form derivation (`fac02`, Track K).',
    ],
    exercises: [
      {
        id: 'f12_c5_ex1',
        questionFa: 'بررسی کنید آیا میدان سرعت دوبعدی $\\mathbf{v} = (3x^2 - 3y^2)\\mathbf{i} - (6xy)\\mathbf{j}$ شرایط جریان تراکم‌ناپذیر ($\\nabla\\cdot\\mathbf{v}=0$) و غیرچرخشی ($\\nabla\\times\\mathbf{v}=\\mathbf{0}$) را دارد یا خیر.',
        questionEn: 'Check whether 2D velocity field $\\mathbf{v} = (3x^2 - 3y^2, -6xy)$ is incompressible ($\\nabla\\cdot\\mathbf{v}=0$) and irrotational ($\\nabla\\times\\mathbf{v}=\\mathbf{0}$).',
        solutionFa: 'دیورژانس: $\\dfrac{\\partial}{\\partial x}(3x^2-3y^2) + \\dfrac{\\partial}{\\partial y}(-6xy) = 6x - 6x = 0$ ✓ (تراکم‌ناپذیر). مؤلفه $z$ کرل: $\\dfrac{\\partial(-6xy)}{\\partial x} - \\dfrac{\\partial(3x^2-3y^2)}{\\partial y} = -6y - (-6y) = 0$ ✓ (غیرچرخشی).',
        solutionEn: '$\\nabla\\cdot\\mathbf{v} = 6x - 6x = 0$ (incompressible ✓) and $(\\nabla\\times\\mathbf{v})_z = -6y - (-6y) = 0$ (irrotational ✓).',
        solutionLatex: '\\nabla\\cdot\\mathbf{v} = 0, \\qquad \\nabla\\times\\mathbf{v} = \\mathbf{0}',
      },
    ],
    summaryFa:
      'انتگرال‌های خطی و سطحی همراه با دیورژانس، کرل و قضایای گرین، گاوس و استوکس کل مجموعه حسابان تک‌متغیره و چندمتغیره (مسیرهای A، B و C) را تکمیل می‌کنند. از اینجا به بعد آماده‌اید وارد جبر خطی و ماتریس‌ها (مسیر D) و معادلات دیفرانسیل (مسیرهای E و F) شوید.',
    summaryEn:
      'Line/surface integrals, divergence, curl, and Green/Gauss/Stokes theorems complete Tracks A–C, preparing you directly for Linear Algebra (Track D) and Differential Equations (Tracks E–F).',
    references: [
      'Stewart, Clegg & Watson, Calculus: Early Transcendentals (9th Ed., 2020) — Chapter 16 (Vector Calculus)',
      'Thomas\' Calculus (15th Ed., 2023) — Chapter 16 (Integrals and Vector Fields)',
      'OpenStax Calculus Volume 3 (2016) — Chapter 6 [Open Access]',
      'MIT OCW 18.02SC Multivariable Calculus — Units 3 & 4 [Open Access]',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_calculus_lab',
      interactiveSandboxDefaultTab: 'multivar_lab',
      physicalInterpretationFa:
        'قضیه دیورژانس گاوس نسخه سه‌بعدی یک قانون ساده حسابداری است: اگر در یک اتاق هیچ شیر آب یا چاهکی نباشد ($\\nabla\\cdot\\mathbf{v}=0$)، مجموع آبی که از درها و پنجره‌ها وارد می‌شود دقیقاً برابر آبی است که خارج می‌شود.',
      physicalInterpretationEn:
        'Gauss’s Divergence Theorem is 3D conservation accounting: with no interior sources or sinks ($\\nabla\\cdot\\mathbf{v}=0$), total inflow equals total outflow.',
      tieredExercises: [
        {
          id: 'te_c5_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'شرط ریاضی بقای جرم برای یک سیال تراکم‌ناپذیر (مانند آب) بدون چشمه و چاه چیست؟',
          questionEn: 'What is the differential continuity condition for steady incompressible water flow without sources/sinks?',
          optionsFa: ['$\\nabla\\cdot\\mathbf{v} = 0$', '$\\nabla\\cdot\\mathbf{v} = 1$', '$\\nabla\\times\\mathbf{v} = \\infty$', '$\\mathbf{v} = \\mathbf{0}$'],
          optionsEn: ['$\\nabla\\cdot\\mathbf{v} = 0$', '$\\nabla\\cdot\\mathbf{v} = 1$', '$\\nabla\\times\\mathbf{v} = \\infty$', '$\\mathbf{v} = \\mathbf{0}$'],
          correctIndex: 0,
          solutionFa: 'صفر بودن دیورژانس میدان سرعت ($\\nabla\\cdot\\mathbf{v} = 0$) دقیقاً معادله پیوستگی جریان تراکم‌ناپذیر است.',
          solutionEn: 'Zero divergence ($\\nabla\\cdot\\mathbf{v} = 0$) is the incompressible continuity equation.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_c5_div',
          level: 'intermediate',
          titleFa: 'تمرین تعاملی: محاسبه دیورژانس میدان سرعت',
          titleEn: 'Interactive Walkthrough: Velocity Field Divergence',
          contextFa: 'میدان سرعت $\\mathbf{v} = (3x)\\mathbf{i} + (-y)\\mathbf{j} + (2z)\\mathbf{k}$ ($\\text{m/s}$) داده شده است.',
          contextEn: 'Given velocity field $\\mathbf{v} = (3x, -y, 2z)$ ($\\text{m/s}$).',
          steps: [
            {
              id: 'iw_c5_s1',
              promptFa: 'مقدار اسکالر دیورژانس $\\nabla\\cdot\\mathbf{v}$ چقدر است؟ (بر حسب $\\text{s}^{-1}$)',
              promptEn: 'Evaluate scalar divergence $\\nabla\\cdot\\mathbf{v}$ ($\\text{s}^{-1}$):',
              inputType: 'number',
              unit: '1/s',
              expectedNumber: 4,
              tolerance: 0.01,
              hintFa: '$\\partial(3x)/\\partial x + \\partial(-y)/\\partial y + \\partial(2z)/\\partial z = 3 + (-1) + 2$.',
              hintEn: 'Sum the three matching partial derivatives: $3 + (-1) + 2$.',
              simplerExampleFa: '$3 - 1 + 2 = 4$.',
              simplerExampleEn: '$3 - 1 + 2 = 4$.',
              deeperNoteFa: 'چون حاصل مثبت ($+4$) است، در هر مترمکعب از حجم کنترل، $4\\,\\text{m}^3/\\text{s}$ خروج خالص (انبساط/چشمه) داریم.',
              deeperNoteEn: 'Positive divergence ($+4$) represents net outflow density of $4\\,\\text{m}^3/\\text{s}$ per $\\text{m}^3$.',
              remedialNoteFa: '$3 - 1 + 2 = 4$.',
              remedialNoteEn: '$3 - 1 + 2 = 4$.',
              misconceptions: [
                { matchValue: 6, feedbackFa: 'به علامت منفی مؤلفه $y$ ($-y$) دقت کنید: مشتق آن $-1$ است نه $+1$.', feedbackEn: 'Watch the sign on $-y$: its derivative is $-1$.' },
              ],
              solutionFa: '$\\nabla\\cdot\\mathbf{v} = 3 - 1 + 2 = 4\\,\\text{s}^{-1}$.',
              solutionEn: '$\\nabla\\cdot\\mathbf{v} = 4\\,\\text{s}^{-1}$.',
              solutionLatex: '\\nabla\\cdot\\mathbf{v} = 3 - 1 + 2 = 4\\,\\text{s}^{-1}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_stewart_9e', 'bib_thomas_15e', 'bib_openstax_calc3', 'bib_mit_1802sc'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'f8_fluids',
          labelFa: 'حجم کنترل و بقای جرم در سیالات (fac08)',
          labelEn: 'Control Volume & Fluid Continuity (fac08)',
          relationFa: 'تبدیل معادله پیوستگی دیفرانسیلی به فرم انتگرالی حجم کنترل با قضیه گاوس.',
          relationEn: 'Bridging differential continuity to integral control volumes via Gauss’s theorem.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_c5_1',
          category: 'formula',
          frontFa: 'معادله قضیه دیورژانس گاوس چیست؟',
          frontEn: 'State Gauss’s Divergence Theorem.',
          backFa: '$\\iiint_V (\\nabla\\cdot\\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F}\\cdot\\mathbf{n}\\,dS$.',
          backEn: '$\\iiint_V (\\nabla\\cdot\\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F}\\cdot\\mathbf{n}\\,dS$.',
          latex: '\\iiint_V (\\nabla\\cdot\\mathbf{F})\\,dV = \\iint_{\\partial V} \\mathbf{F}\\cdot\\mathbf{n}\\,dS',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
