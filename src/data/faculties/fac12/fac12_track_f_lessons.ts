/**
 * Faculty 12 — Track F: Engineering Mathematics (مسیر F: ریاضیات مهندسی)
 * Covers all 12 Track F topics across 6 full standard university lessons:
 * - f12_f1 (MATH-F1): Complex Numbers, Polar Form, Euler Formula & Complex Functions
 * - f12_f2 (MATH-F2): Infinite Series, Convergence & Fourier Series
 * - f12_f3 (MATH-F3): Fourier Transform, Frequency Spectra & Advanced Laplace Transforms
 * - f12_f4 (MATH-F4): Partial Differential Equations (PDE): Heat/Diffusion, Wave & Laplace Equations
 * - f12_f5 (MATH-F5): Separation of Variables, Eigenfunction Expansions & Special Functions (Bessel, erf)
 * - f12_f6 (MATH-F6): Continuum Applications: Vibrations, Wave Propagation, Heat Transfer & Groundwater
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد، طیف‌ها و نمونه‌های به‌کاررفته در مثال‌ها و آزمایشگاه‌های این درس «داده آموزشی فرضی» برای آموزش ریاضیات مهندسی عمران هستند و جایگزین تحلیل اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical examples, wave presets, and spectra are hypothetical educational data for teaching engineering mathematics and do not replace official design calculations.';

export const FAC12_TRACK_F_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-F1: Complex Numbers, Polar Form, Euler Formula & Complex Functions
  // =========================================================================
  f12_f1: {
    subtopicId: 'f12_f1',
    facultyId: 'fac12',
    code: 'MATH-F1',
    titleFa: 'اعداد مختلط، نمایش قطبی، فرمول اویلر و توابع مختلط مهندسی',
    titleEn: 'Complex Numbers, Polar Form, Euler Formula & Complex Functions',
    prerequisitesFa: ['معادلات دیفرانسیل مرتبه دوم (درس MATH-E2)'],
    prerequisitesEn: ['Second-Order ODEs (MATH-E2)'],
    learningObjectivesFa: [
      'تسلط بر تبدیل میان فرم دکارتی $z=x+iy$ و فرم قطبی/نمایی اویلر $z=re^{i\\theta}$ و محاسبه اندازه و فاز.',
      'به‌کارگیری تابع پاسخ فرکانسی مختلط $H(\\omega)=[(k-m\\omega^2)+ic\\omega]^{-1}$ برای محاسبه همزمان دامنه و تأخیر فاز ارتعاش سازه.',
      'درک معادلات کوشی-ریمان ($u_x=v_y,\\; u_y=-v_x$) و پیوند شگفت‌انگیز توابع تحلیلی مختلط با شبکه متعامد جریان نشت زیر سد ($\\nabla^2 \\phi=0, \\nabla^2 \\psi=0$).',
    ],
    learningObjectivesEn: [
      'Convert fluently between Cartesian $x+iy$ and Euler polar form $re^{i\\theta}$.',
      'Use complex frequency response $H(\\omega)$ to extract steady-state amplitude and phase lag simultaneously.',
      'Connect Cauchy-Riemann equations of analytic functions directly to orthogonal seepage flow nets under dams.',
    ],
    introductionFa:
      'بسیاری از دانشجویان تصور می‌کنند عدد موهومی $i=\\sqrt{-1}$ مفهومی صرفاً تخیلی است؛ اما در مهندسی عمران، اعداد مختلط دو معجزه محاسباتی خلق می‌کنند: اولاً **دامنه و فاز** ارتعاشات لرزه‌ای را در یک عدد واحد ($H(\\omega)$) فشرده می‌کنند، و ثانیاً هر تابع تحلیلی مختلط $f(z) = \\phi(x,y) + i\\psi(x,y)$ خودبه‌خود یک **شبکه جریان نشت متعامد** در خاک زیر سد می‌سازد!',
    introductionEn:
      'Far from imaginary, complex numbers empower civil engineers in two remarkable ways: encoding both amplitude and phase of seismic response in a single phasor $H(\\omega)$, and generating exact orthogonal seepage flow nets via analytic functions $f(z)=\\phi+i\\psi$.',
    conceptualExplanationFa: [
      '۱. فرمول اویلر ($e^{i\\theta} = \\cos\\theta + i\\sin\\theta$): هر عدد مختلط $z = x + iy$ را می‌توان به‌صورت برداری با طول $r=\\sqrt{x^2+y^2}$ و زاویه $\\theta=\\operatorname{atan2}(y,x)$ نوشت: $z = r e^{i\\theta}$. ضرب دو عدد مختلط یعنی ضرب اندازه‌ها و جمع زاویه‌ها!',
      '۲. فازور و تابع پاسخ فرکانسی سازه: اگر بار هارمونیک را به‌صورت $p_0 e^{i\\omega t}$ بنویسیم و پاسخ پایدار را $U e^{i\\omega t}$ بگیریم، معادله دیفرانسیل بلافاصله به جبر مختلط تبدیل می‌شود: $H(\\omega) = \\frac{1}{(k - m\\omega^2) + i c\\omega}$. اندازه $|H(\\omega)|$ همان دامنه بزرگ‌نمایی و زاویه آن تأخیر فاز سازه نسبت به بار است.',
      '۳. توابع تحلیلی مختلط و معادلات کوشی-ریمان: اگر تابع $f(z) = \\phi(x,y) + i\\psi(x,y)$ در صفحه مختلط مشتق‌پذیر (تحلیلی) باشد، قسمت حقیقی و موهومی آن در معادلات کوشی-ریمان صدق می‌کنند: $\\phi_x = \\psi_y$ و $\\phi_y = -\\psi_x$. نتیجه مستقیم؟ هر دو در معادله لاپلاس $\\nabla^2\\phi = 0, \\nabla^2\\psi = 0$ صدق می‌کنند و منحنی‌های هم‌پتانسیل و خطوط جریان دقیقاً بر هم عمودند ($\\nabla\\phi\\cdot\\nabla\\psi = 0$)!',
      '۴. مکان هندسی دایره آپولونیوس و شمارش ریشه‌های مختلط (مبحث پرتکرار کنکور ارشد عمران): نامساوی $\\left|\\frac{z-a}{z-b}\\right| < k$ ($k\\neq 1$) با به توان دو رساندن و کامل‌کردن مربع، ناحیهٔ داخل یا خارج دایره‌ای به نام **دایره آپولونیوس** می‌سازد (مثلاً برای $k>1$ و $a=3i, b=-3i$، نامساوی $|z-3i| < 2|z+3i|$ به خارج دایره‌ای به مرکز $(0,-5)$ و شعاع $4$ منجر می‌شود). در معادلات مختلط شامل مزدوج و اندازه مانند $\\bar{z}^m = z^n |z|^p$، ابتدا باید ریشهٔ بدیهی $z=0$ را جداگانه بررسی کرد و سپس برای $z = r e^{i\\theta}$ ($r>0$) با تساوی اندازه‌ها ($r^m = r^{n+p}$) و زاویه‌ها ($e^{i(m+n)\\theta} = 1$) مجموع ریشه‌های متمایز را برابر $1 + (m+n)$ به دست آورد.',
    ],
    conceptualExplanationEn: [
      '1. Euler’s identity $e^{i\\theta}=\\cos\\theta+i\\sin\\theta$ turns complex multiplication into scaling radii and adding angles.',
      '2. Frequency response $H(\\omega)=[(k-m\\omega^2)+ic\\omega]^{-1}$ gives steady amplitude $|H(\\omega)|$ and phase lag $\\arg H(\\omega)$ in one line.',
      '3. Cauchy-Riemann equations ($\\phi_x=\\psi_y, \\phi_y=-\\psi_x$) ensure harmonic potentials and orthogonal streamlines ($\\nabla\\phi\\cdot\\nabla\\psi=0$) for 2D seepage.',
      '4. Apollonius Circle Loci & Complex Root Counting (Code 1264 Exam Topic): Squaring $\\left|\\frac{z-a}{z-b}\\right| < k$ ($k\\neq 1$) defines the interior or exterior of an Apollonius circle. For conjugate-modulus equations $\\bar{z}^m = z^n |z|^p$, always count the trivial root $z=0$ first before setting $z=re^{i\\theta}$ ($r>0$) to obtain $m+n$ unit-circle roots (total $1+m+n$).',
    ],
    definitions: [
      {
        termFa: 'فرمول اویلر و نمایش قطبی',
        termEn: 'Euler Formula & Polar Representation',
        defFa: 'رابطه $z = r e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)$ که عدد مختلط را به قدرمطلق $r=|z|$ و آرگومان $\\theta=\\arg(z)$ پیوند می‌دهد.',
        defEn: 'Representation $z=re^{i\\theta}$ linking magnitude $|z|=r$ and phase angle $\\theta$.',
      },
      {
        termFa: 'معادلات کوشی-ریمان (Cauchy-Riemann)',
        termEn: 'Cauchy-Riemann Equations',
        defFa: 'شرایط $u_x = v_y$ و $u_y = -v_x$ که تحلیلی بودن تابع مختلط و هارمونیک بودن هر دو مؤلفه آن را تضمین می‌کند.',
        defEn: 'Conditions $u_x=v_y, u_y=-v_x$ guaranteeing analyticity and orthogonal harmonic conjugates.',
      },
    ],
    formulas: [
      {
        nameFa: 'تابع پاسخ فرکانسی مختلط سازه یک‌درجه‌آزادی',
        nameEn: 'Complex Frequency Response Function $H(\\omega)$',
        latex: 'H(\\omega) = \\frac{1}{(k - m\\omega^2) + i c\\omega}, \\qquad |H(\\omega)| = \\frac{1}{\\sqrt{(k-m\\omega^2)^2 + (c\\omega)^2}}',
        symbolsFa: '$\\omega$: فرکانس تحریک ($\\text{rad/s}$)؛ بخش حقیقی مخرج سختی دینامیکی و بخش موهومی نیروی میرایی است.',
        symbolsEn: '$\\omega$: excitation frequency; real part is dynamic stiffness, imaginary part is damping.',
      },
      {
        nameFa: 'معادلات کوشی-ریمان و پتانسیل مختلط جریان نشت',
        nameEn: 'Cauchy-Riemann Equations & Complex Seepage Potential',
        latex: 'W(z) = \\phi(x,y) + i\\psi(x,y), \\qquad \\frac{\\partial\\phi}{\\partial x} = \\frac{\\partial\\psi}{\\partial y}, \\quad \\frac{\\partial\\phi}{\\partial y} = -\\frac{\\partial\\psi}{\\partial x}',
        symbolsFa: '$\\phi$: پتانسیل سرعت/هد هیدرولیکی؛ $\\psi$: تابع جریان (خطوط $\\psi=\\text{const}$ مسیر حرکت آب در خاک).',
        symbolsEn: '$\\phi$: velocity/hydraulic potential; $\\psi$: stream function.',
      },
      {
        nameFa: 'دایره آپولونیوس و شمارش ریشه‌های مختلط (کنکور ارشد ۱۲۶۴)',
        nameEn: 'Apollonius Circle Locus & Conjugate-Power Root Counting',
        latex: '\\left|\\frac{z-a}{z-b}\\right| < k \\;(k>1) \\iff |z-c| > R,\\qquad \\bar{z}^m = z^n |z|^p \\;(m=n+p+1) \\implies N_{\\text{roots}} = 1 + (m+n)',
        symbolsFa: 'در معادلهٔ $\\bar{z}^m = z^n|z|^p$ یک ریشه $z=0$ و $(m+n)$ ریشه روی دایرهٔ واحد ($r=1$) وجود دارد.',
        symbolsEn: 'Always include $z=0$ plus the $(m+n)$ unit-circle roots when $r^m = r^{n+p}$ reduces to $r=1$.',
      },
    ],
    units: [
      { quantityFa: 'دامنه پاسخ فرکانسی', quantityEn: 'Frequency response magnitude', siUnit: 'm/kN', noteFa: 'نماد: $|H(\\omega)|$', noteEn: 'Symbol: $|H(\\omega)|$' },
      { quantityFa: 'زاویه فاز', quantityEn: 'Phase angle', siUnit: 'rad or deg', noteFa: 'نماد: $\\theta$', noteEn: 'Symbol: $\\theta$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): محاسبه دامنه و فاز پاسخ مختلط یک سازه در تشدید',
      titleEn: 'Worked Example (Hypothetical): Complex Frequency Response at Resonance',
      givenFa: 'سازه‌ای با $k=400\\,\\text{kN/m}$، $m=10\\,\\text{t}$ و $c=12.65\\,\\text{kN}\\cdot\\text{s/m}$ (داده فرضی) تحت تحریک با فرکانس $\\omega = \\omega_n = \\sqrt{40} \\approx 6.325\\,\\text{rad/s}$ قرار دارد. $H(\\omega_n)$، اندازه و زاویه فاز آن را بیابید.',
      givenEn: 'Given $k=400, m=10, c=12.65$ at $\\omega=\\omega_n=6.325\\,\\text{rad/s}$ (hypothetical), find $H(\\omega_n)$, $|H|$, and phase angle.',
      steps: [
        {
          fa: 'گام ۱ — جایگذاری در $H(\\omega_n)$ (توجه: $k - m\\omega_n^2 = 0$):',
          en: 'Step 1 — Substitute into $H(\\omega_n)$ (note $k - m\\omega_n^2 = 0$):',
          latex: 'H(\\omega_n) = \\frac{1}{0 + i(12.65)(6.325)} = \\frac{1}{80\\,i} = -0.0125\\,i\\;\\text{m/kN}',
        },
        {
          fa: 'گام ۲ — استخراج اندازه و زاویه فاز از فرم قطبی ($-i = e^{-i\\pi/2}$):',
          en: 'Step 2 — Read magnitude and phase lag ($-i = e^{-i\\pi/2}$):',
          latex: '|H(\\omega_n)| = 0.0125\\,\\text{m/kN}, \\qquad \\arg H(\\omega_n) = -90^\\circ',
        },
      ],
      answerFa: 'در نقطه تشدید، بخش حقیقی صفر می‌شود و پاسخ سازه دقیقاً **$90^\\circ$ تأخیر فاز** نسبت به نیروی خارجی دارد!',
      answerEn: 'At resonance, the real stiffness cancels inertia completely and the response lags the load by exactly **$90^\\circ$**.',
    },
    diagramType: 'math_f_complex_phasor',
    diagramCaptionFa: 'نمایش قطبی عدد مختلط روی صفحه آرگاند (چپ) و تفسیر دامنه و تأخیر فاز تابع پاسخ فرکانسی سازه $H(\\omega)$ (راست).',
    diagramCaptionEn: 'Complex polar phasor on the Argand plane (left) and structural frequency response function $H(\\omega)$ (right).',
    commonMistakesFa: [
      'استفاده از $\\arctan(y/x)$ بدون بررسی ربع صفحه مختلط (همیشه از $\\operatorname{atan2}(y,x)$ استفاده کنید).',
    ],
    commonMistakesEn: [
      'Using $\\arctan(y/x)$ without quadrant correction (always use $\\operatorname{atan2}(y,x)$).',
    ],
    practicalNotesFa: [
      'در آزمایش‌های لرزه‌نگاری ساختمان‌ها، رسیدن اختلاف فاز ورودی و خروجی به $90^\\circ$ دقیق‌ترین نشانه شناسایی فرکانس طبیعی سازه است.',
    ],
    practicalNotesEn: [
      'In vibration testing of buildings, a $90^\\circ$ phase crossing sharply identifies the natural frequency.',
    ],
    exercises: [
      {
        id: 'ex_f1_1',
        questionFa: 'بررسی کنید آیا $W(z) = z^2 = (x^2 - y^2) + i(2xy)$ در معادلات کوشی-ریمان صدق می‌کند؟ این تابع مدل چه جریانی در هیدرولیک است؟',
        questionEn: 'Verify Cauchy-Riemann for $W(z)=z^2=(x^2-y^2)+i(2xy)$ and identify the flow pattern.',
        solutionFa: '$\\phi_x = 2x = \\psi_y$ و $\\phi_y = -2y = -\\psi_x$؛ پس تحلیلی است و مدل جریان نشت در گوشه ۹۰ درجه (گوشه زیر دیواره سد) است.',
        solutionEn: '$\\phi_x=2x=\\psi_y$ and $\\phi_y=-2y=-\\psi_x$; analytic, modeling potential flow in a $90^\\circ$ corner.',
        solutionLatex: '\\phi_x = 2x = \\psi_y, \\quad \\phi_y = -2y = -\\psi_x',
      },
    ],
    summaryFa:
      'فرمول اویلر و توابع مختلط تحلیلی، هم محاسبه دامنه و فاز ارتعاشات سازه‌ای را ساده می‌کنند و هم زیربنای شبکه جریان نشت متعامد زیر سازه‌های آبی هستند.',
    summaryEn:
      'Euler’s formula and analytic complex functions simultaneously power frequency-domain structural dynamics and 2D seepage flow nets.',
    references: [
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapters 13 & 18',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'ضرب در $i$ معادل چرخش ۹۰ درجه است؛ به همین دلیل نیروی میرایی متناسب با سرعت ($i\\omega$) همیشه ۹۰ درجه با نیروی فنر اختلاف فاز دارد.',
      physicalInterpretationEn:
        'Multiplying by $i$ rotates by $90^\\circ$, explaining why velocity-proportional damping is always $90^\\circ$ out of phase with elastic stiffness.',
      tieredExercises: [
        {
          id: 'te_f1_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'قدرمطلق عدد مختلط $z = 3 - 4i$ چقدر است؟',
          questionEn: 'What is the modulus $|z|$ of $z = 3 - 4i$?',
          optionsFa: ['1', '5', '7', '25'],
          optionsEn: ['1', '5', '7', '25'],
          correctIndex: 1,
          solutionFa: '$|z| = \\sqrt{3^2 + (-4)^2} = \\sqrt{25} = 5$.',
          solutionEn: '$|z| = \\sqrt{9+16} = 5$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f1_euler',
          level: 'basic',
          titleFa: 'تمرین تعاملی: محاسبه قدرمطلق پاسخ فرکانسی',
          titleEn: 'Interactive Walkthrough: Complex Modulus Calculation',
          contextFa: 'مخرج تابع پاسخ فرکانسی در یک فرکانس خاص برابر $Z = 60 + 80i\\,\\text{kN/m}$ (داده فرضی) شده است.',
          contextEn: 'Dynamic stiffness denominator at a test frequency is $Z = 60 + 80i\\,\\text{kN/m}$.',
          steps: [
            {
              id: 'iw_f1_s1',
              promptFa: 'اندازه سختی دینامیکی $|Z| = \\sqrt{60^2 + 80^2}$ چقدر است؟',
              promptEn: 'Compute $|Z| = \\sqrt{60^2 + 80^2}$ (kN/m):',
              inputType: 'number',
              unit: 'kN/m',
              expectedNumber: 100,
              tolerance: 0.1,
              hintFa: 'مثلث فیثاغورثی $6\\text{-}8\\text{-}10$ ضربدر ۱۰.',
              hintEn: 'Pythagorean 6-8-10 scaled by 10.',
              simplerExampleFa: '$\\sqrt{3^2+4^2}=5$.',
              simplerExampleEn: '$\\sqrt{3^2+4^2}=5$.',
              deeperNoteFa: 'بنابراین دامنه پاسخ برابر $|H| = 1/100 = 0.01\\,\\text{m/kN}$ است.',
              deeperNoteEn: 'Thus $|H| = 1/100 = 0.01\\,\\text{m/kN}$.',
              remedialNoteFa: '$\\sqrt{3600 + 6400} = \\sqrt{10000} = 100$.',
              remedialNoteEn: '$\\sqrt{10000} = 100$.',
              misconceptions: [],
              solutionFa: '$|Z| = 100\\,\\text{kN/m}$.',
              solutionEn: '$100\\,\\text{kN/m}$.',
              solutionLatex: '|Z| = \\sqrt{60^2 + 80^2} = 100\\,\\text{kN/m}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch03',
          labelFa: 'پاسخ فرکانسی هارمونیک در دینامیک سازه (fac07)',
          labelEn: 'Harmonic Frequency Response (fac07)',
          relationFa: 'استفاده از $H(\\omega)$ مختلط در تحلیل فرکانسی سازه‌ها.',
          relationEn: 'Uses complex $H(\\omega)$ for steady-state frequency-domain dynamics.',
          direction: 'application',
        },
        {
          facultyId: 'fac03',
          lessonId: 'f3_permeability',
          labelFa: 'شبکه جریان نشت زیر سد (fac03)',
          labelEn: 'Seepage Flow Net Under Dam (fac03)',
          relationFa: 'تعامد خطوط هم‌پتانسیل و خطوط جریان حاصل مستقیم معادلات کوشی-ریمان است.',
          relationEn: 'Flow-net orthogonality directly stems from Cauchy-Riemann equations.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f1_1',
          category: 'formula',
          frontFa: 'رابطه اویلر برای نمایش نمایی عدد مختلط چیست؟',
          frontEn: 'State Euler’s formula.',
          backFa: '$e^{i\\theta} = \\cos\\theta + i\\sin\\theta$.',
          backEn: '$e^{i\\theta} = \\cos\\theta + i\\sin\\theta$.',
          latex: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-F2: Infinite Series, Convergence & Fourier Series
  // =========================================================================
  f12_f2: {
    subtopicId: 'f12_f2',
    facultyId: 'fac12',
    code: 'MATH-F2',
    titleFa: 'سری‌ها، آزمون‌های همگرایی و سری فوریه',
    titleEn: 'Infinite Series, Convergence & Fourier Series',
    prerequisitesFa: ['انتگرال معین (MATH-B5) و اعداد مختلط (MATH-F1)'],
    prerequisitesEn: ['Definite Integrals (MATH-B5) & Complex Numbers (MATH-F1)'],
    learningObjectivesFa: [
      'بررسی همگرایی سری‌های نامتناهی و سری‌های توانی با آزمون‌های کلیدی (نسبت، مقایسه و لایبنیتس) برای اطمینان از صحت بسط‌های تحلیلی.',
      'محاسبه ضرایب سری فوریه ($a_0, a_n, b_n$) با استفاده از تعامد توابع مثلثاتی و تقارن زوج و فرد.',
      'تفسیر پدیده گیبس (~۸٫۹٪ فراجهش در ناپیوستگی‌ها)، نرخ افت ضرایب ($1/n$ در برابر $1/n^2$) و قضیه انرژی پارسوال.',
    ],
    learningObjectivesEn: [
      'Verify convergence of infinite and power series using ratio, comparison, and alternating-series tests.',
      'Compute Fourier coefficients ($a_0, a_n, b_n$) via orthogonality and even/odd symmetry shortcuts.',
      'Explain the Gibbs phenomenon (~8.9% jump overshoot), harmonic decay rates, and Parseval’s energy theorem.',
    ],
    introductionFa:
      'چگونه یک بار متناوب مربعی ماشین‌آلات صنعتی، موج دریایی متناوب یا توزیع بار روی یک دال بتنی دوطرفه (روش ناویر) را تحلیل می‌کنیم؟ ایده انقلابی ژوزف فوریه این بود که **هر تابع متناوب مهندسی** را می‌توان به‌صورت مجموعی از موج‌های ساده سینوسی و کسینوسی نوشت و سپس با اصل برهم‌نهی، پاسخ سازه را برای هر هارمونیک جداگانه جمع زد!',
    introductionEn:
      'Joseph Fourier’s revolutionary insight lets civil engineers decompose any periodic load—machinery pulses, ocean waves, or Navier slab pressure—into pure sine and cosine harmonics and sum the linear structural response term by term.',
    conceptualExplanationFa: [
      '۱. تعامد توابع مثلثاتی: در بازه $[-L, L]$، انتگرال ضرب دو هارمونیک متفاوت ($\\sin(n\\pi x/L)$ و $\\sin(m\\pi x/L)$ برای $m\\ne n$) دقیقاً **صفر** است! همین تعامد (هم‌معنای تعامد بردارها در مسیر D) ضرایب فوریه را بدون حل دستگاه معادلات، مستقیم بیرون می‌کشد.',
      '۲. تقارن زوج و فرد (صرفه‌جویی ۵۰٪ در محاسبات): اگر بار متناوب زوج باشد ($f(-t)=f(t)$، مانند موج مثلثی یا یکسوشده) تمام $b_n=0$ هستند (سری کسینوسی). اگر فرد باشد ($f(-t)=-f(t)$، مانند موج مربعی یا دندانه‌اره‌ای) تمام $a_n=0$ هستند (سری سینوسی).',
      '۳. همگرایی، پدیده گیبس و پارسوال: اگر تابع پرش ناپیوسته داشته باشد (موج مربعی)، ضرایب به کندی با نرخ $1/n$ کم می‌شوند و در لبه پرش همیشه حدود **۸٫۹٪ فراجهش گیبس** باقی می‌ماند! اما اگر تابع پیوسته باشد (موج مثلثی)، ضرایب با نرخ $1/n^2$ افت می‌کنند و چند جمله اول بیش از ۹۹٪ انرژی کل (بر پایه تساوی پارسوال) را ثبت می‌کنند.',
    ],
    conceptualExplanationEn: [
      '1. Orthogonality of sines and cosines on $[-L,L]$ isolates each coefficient $a_n, b_n$ directly by inner-product integration.',
      '2. Even functions ($f(-t)=f(t)$) produce pure cosine series ($b_n=0$); odd functions ($f(-t)=-f(t)$) produce pure sine series ($a_n=0$).',
      '3. Jump discontinuities yield $O(1/n)$ decay and persistent ~8.9% Gibbs overshoot; continuous signals decay at $O(1/n^2)$ or faster with zero Gibbs overshoot.',
    ],
    definitions: [
      {
        termFa: 'سری فوریه (Fourier Series)',
        termEn: 'Fourier Series',
        defFa: 'بسط یک تابع متناوب با دوره $T=2L$ به ترکیب خطی میانگین ثابت $a_0/2$ و هارمونیک‌های $\\cos(n\\omega_0 t)$ و $\\sin(n\\omega_0 t)$.',
        defEn: 'Expansion of a $T$-periodic function into a DC mean $a_0/2$ plus harmonics $\\cos(n\\omega_0 t)$ and $\\sin(n\\omega_0 t)$.',
      },
      {
        termFa: 'پدیده گیبس (Gibbs Phenomenon)',
        termEn: 'Gibbs Phenomenon',
        defFa: 'فراجهش ~۸٫۹٪ مجموع جزئی سری فوریه در مجاورت هر ناپیوستگی پرشی که با افزایش $N$ باریک‌تر می‌شود اما ارتفاع آن صفر نمی‌شود.',
        defEn: 'Persistent ~8.9% overshoot of Fourier partial sums near jump discontinuities as $N\\to\\infty$.',
      },
    ],
    formulas: [
      {
        nameFa: 'بسط سری فوریه و فرمول ضرایب اویلر-فوریه',
        nameEn: 'Fourier Series & Euler-Fourier Coefficient Formulas',
        latex: 'f(t) = \\frac{a_0}{2} + \\sum_{n=1}^{\\infty}\\!\\left(a_n\\cos\\frac{n\\pi t}{L} + b_n\\sin\\frac{n\\pi t}{L}\\right), \\quad a_n = \\frac{1}{L}\\int_{-L}^{L} f(t)\\cos\\frac{n\\pi t}{L}\\,dt',
        symbolsFa: '$T = 2L$: دوره تناوب؛ $\\omega_0 = \\pi/L = 2\\pi/T$: فرکانس پایه؛ $b_n$ با $\\sin$ به‌دست می‌آید.',
        symbolsEn: '$T=2L$: period; $\\omega_0 = 2\\pi/T$: fundamental frequency; $b_n$ uses $\\sin$.',
      },
      {
        nameFa: 'تساوی انرژی پارسوال (Parseval Identity)',
        nameEn: 'Parseval’s Energy Theorem',
        latex: '\\frac{1}{2L}\\int_{-L}^{L} [f(t)]^2\\,dt = \\left(\\frac{a_0}{2}\\right)^2 + \\frac{1}{2}\\sum_{n=1}^{\\infty}\\left(a_n^2 + b_n^2\\right)',
        symbolsFa: 'مجموع انرژی هارمونیک‌ها در حوزه فرکانس دقیقاً برابر میانگین مربعات سیگنال در حوزه زمان است.',
        symbolsEn: 'Total harmonic energy in frequency equals the mean-square signal energy in time.',
      },
    ],
    units: [
      { quantityFa: 'فرکانس پایه هارمونیک', quantityEn: 'Fundamental angular frequency', siUnit: 'rad/s', noteFa: 'نماد: $\\omega_0$', noteEn: 'Symbol: $\\omega_0$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): سری فوریه موج مربعی و بررسی تشدید در هارمونیک سوم',
      titleEn: 'Worked Example (Hypothetical): Square-Wave Load Series & 3rd-Harmonic Resonance',
      givenFa: 'یک ماشین صنعتی بار مربعی متناوب با دامنه $A = 10\\,\\text{kN}$ و فرکانس پایه $\\omega_0 = 2\\,\\text{rad/s}$ (داده فرضی) به کف سازه‌ای با فرکانس طبیعی $\\omega_n = 6\\,\\text{rad/s}$ وارد می‌کند. سه هارمونیک اول را بنویسید و ریسک تشدید را ارزیابی کنید.',
      givenEn: 'A periodic square load of amplitude $10\\,\\text{kN}$ and $\\omega_0=2\\,\\text{rad/s}$ excites a floor with $\\omega_n=6\\,\\text{rad/s}$ (hypothetical). Write the first 3 nonzero harmonics and check resonance.',
      steps: [
        {
          fa: 'گام ۱ — بسط سری سینوسی موج مربعی فرد ($b_n = 4A/(n\\pi)$ برای $n$ فرد):',
          en: 'Step 1 — Odd square-wave Fourier sine series:',
          latex: 'p(t) = \\frac{40}{\\pi}\\!\\left(\\sin 2t + \\frac{1}{3}\\sin 6t + \\frac{1}{5}\\sin 10t + \\cdots\\right)\\,\\text{kN}',
        },
        {
          fa: 'گام ۲ — مقایسه فرکانس هارمونیک‌ها ($2, 6, 10\\,\\text{rad/s}$) با $\\omega_n = 6\\,\\text{rad/s}$:',
          en: 'Step 2 — Compare harmonic frequencies ($2, 6, 10$) against $\\omega_n = 6$:',
          latex: '\\omega_3 = 3\\omega_0 = 6\\,\\text{rad/s} = \\omega_n \\;\\Longrightarrow\\; \\text{Resonance in 3rd harmonic!}',
        },
      ],
      answerFa: 'با اینکه فرکانس پایه ماشین ($2\\,\\text{rad/s}$) یک‌سوم فرکانس طبیعی کف است، **هارمونیک سوم** با دامنه $40/(3\\pi) \\approx 4.24\\,\\text{kN}$ دقیقاً با سازه تشدید ایجاد می‌کند!',
      answerEn: 'Even though $\\omega_0 \\ne \\omega_n$, the **3rd harmonic** ($4.24\\,\\text{kN}$ at $6\\,\\text{rad/s}$) triggers direct structural resonance!',
    },
    diagramType: 'math_f_fourier_spectrum',
    diagramCaptionFa: 'تجزیه سیگنال حوزه زمان به طیف فرکانسی هارمونیک‌ها؛ همین اصل در آزمایشگاه ۸ به‌صورت زنده قابل آزمایش است.',
    diagramCaptionEn: 'Time-domain signal decomposed into its frequency-domain amplitude spectrum (interactive in Lab 8).',
    commonMistakesFa: [
      'فراموش کردن ضریب $1/2$ در جمله ثابت $a_0/2$ هنگام نوشتن سری فوریه.',
      'غفلت از تشدید هارمونیک‌های بالاتر ($2\\omega_0, 3\\omega_0$) در بارهای غیروسینوسی ماشین‌آلات.',
    ],
    commonMistakesEn: [
      'Forgetting the factor $1/2$ in the constant term $a_0/2$.',
      'Checking resonance only against $\\omega_0$ while ignoring higher harmonics ($2\\omega_0, 3\\omega_0$).',
    ],
    practicalNotesFa: [
      'آزمایشگاه ۸ بالا را روی موج مربعی و مثلثی با $N=1\\to 25$ تست کنید و تفاوت انرژی پارسوال و پدیده گیبس را به چشم ببینید.',
    ],
    practicalNotesEn: [
      'Test Square vs. Triangle waves in Lab 8 above to compare Parseval energy capture and Gibbs overshoot directly.',
    ],
    exercises: [
      {
        id: 'ex_f2_1',
        questionFa: 'طبق تساوی پارسوال، هارمونیک اول ($n=1$) موج مربعی واحد ($b_1 = 4/\\pi$) چند درصد کل انرژی موج را تشکیل می‌دهد؟',
        questionEn: 'By Parseval’s identity, what percentage of a unit square wave’s energy lies in the 1st harmonic ($b_1=4/\\pi$)?',
        solutionFa: 'انرژی کل برابر $1$ و انرژی هارمونیک اول برابر $\\frac{1}{2}b_1^2 = \\frac{8}{\\pi^2} \\approx 0.8106 = 81.1\\%$.',
        solutionEn: '$\\frac{1}{2}(4/\\pi)^2 = 8/\\pi^2 \\approx 81.1\\%$.',
        solutionLatex: '\\frac{1}{2}\\left(\\frac{4}{\\pi}\\right)^2 = \\frac{8}{\\pi^2} \\approx 81.1\\%',
      },
    ],
    summaryFa:
      'سری فوریه هر بار متناوب را به طیف گسسته هارمونیک‌ها تجزیه می‌کند و امکان کشف تشدید هارمونیک‌های بالاتر و ارزیابی سهم انرژی آن‌ها را فراهم می‌سازد.',
    summaryEn:
      'Fourier series decompose periodic civil loads into discrete harmonics, exposing hidden higher-harmonic resonances and energy content.',
    references: [
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapter 11 (Fourier Analysis)',
      'Boyce, DiPrima & Meade, Elementary Differential Equations (12th Ed., 2022) — Chapter 10',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'هرچه سیگنال بارگذاری تیزتر و ناپیوسته‌تر باشد، انرژی بیشتری در فرکانس‌های بالا پخش می‌شود.',
      physicalInterpretationEn:
        'Sharper discontinuities push more signal energy into high-frequency harmonics.',
      tieredExercises: [
        {
          id: 'te_f2_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'کدام موج در آزمایشگاه ۸ فاقد پدیده گیبس است و ضرایب آن با نرخ سریع $1/n^2$ افت می‌کند؟',
          questionEn: 'Which waveform in Lab 8 exhibits zero Gibbs overshoot and fast $1/n^2$ decay?',
          optionsFa: ['موج مربعی', 'موج دندانه‌اره‌ای', 'موج مثلثی پیوسته', 'پله واحد'],
          optionsEn: ['Square wave', 'Sawtooth wave', 'Continuous triangular wave', 'Step discontinuity'],
          correctIndex: 2,
          solutionFa: 'موج مثلثی پیوسته است (پرش ندارد) پس فاقد پدیده گیبس است و ضرایبش متناسب با $1/n^2$ افت می‌کنند.',
          solutionEn: 'The continuous triangle wave has no jumps, hence zero Gibbs overshoot and $1/n^2$ decay.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f2_parseval',
          level: 'basic',
          titleFa: 'تمرین تعاملی: سهم انرژی هارمونیک اول موج مربعی',
          titleEn: 'Interactive Walkthrough: 1st-Harmonic Energy of Square Wave',
          contextFa: 'موج مربعی با $A=1$ دارای $b_1 = 4/\\pi \\approx 1.2732$ است.',
          contextEn: 'Unit square wave has $b_1 = 4/\\pi \\approx 1.2732$.',
          steps: [
            {
              id: 'iw_f2_s1',
              promptFa: 'درصد انرژی هارمونیک اول $\\frac{8}{\\pi^2}\\times 100$ تقریباً چند درصد است؟',
              promptEn: 'Compute $(8/\\pi^2)\\times 100$ (%):',
              inputType: 'number',
              unit: '%',
              expectedNumber: 81.1,
              tolerance: 0.5,
              hintFa: '$\\pi^2 \\approx 9.87$؛ پس $8 / 9.87 \\approx 0.8106$.',
              hintEn: '$8 / 9.8696 \\approx 0.8106$.',
              simplerExampleFa: 'مقدار حدود ۸۱ درصد است.',
              simplerExampleEn: 'Roughly 81%.',
              deeperNoteFa: 'در آزمایشگاه ۸ وقتی $N=1$ را روی موج مربعی بگذارید دقیقاً ۸۱٫۰۶٪ نمایش داده می‌شود!',
              deeperNoteEn: 'Set N=1 on Square Wave in Lab 8 above to see 81.06% live!',
              remedialNoteFa: '$8 / 9.87 \\times 100 \\approx 81.1\\%$.',
              remedialNoteEn: '$81.1\\%$.',
              misconceptions: [],
              solutionFa: '۸۱٫۱٪ از کل انرژی موج در هارمونیک اول قرار دارد.',
              solutionEn: '81.1% of total energy is in the fundamental harmonic.',
              solutionLatex: '\\frac{8}{\\pi^2}\\times 100 \\approx 81.06\\%',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_kreyszig_11e', 'bib_boyce_12e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac11',
          lessonId: 'f11_offshore',
          labelFa: 'بارگذاری متناوب امواج دریایی (fac11)',
          labelEn: 'Periodic Offshore Wave Loading (fac11)',
          relationFa: 'تجزیه هارمونیکی امواج غیرخطی دریا بر سازه‌های فراساحلی.',
          relationEn: 'Harmonic decomposition of periodic marine wave forces.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f2_1',
          category: 'conceptual',
          frontFa: 'برای یک تابع متناوب زوج ($f(-t)=f(t)$)، کدام دسته از ضرایب فوریه صفر هستند؟',
          frontEn: 'For an even periodic function ($f(-t)=f(t)$), which Fourier coefficients vanish?',
          backFa: 'تمامی ضرایب سینوسی $b_n = 0$ هستند و سری فقط شامل جملات کسینوسی است.',
          backEn: 'All sine coefficients $b_n = 0$, leaving a pure cosine series.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-F3: Fourier Transform, Frequency Spectra & Advanced Laplace
  // =========================================================================
  f12_f3: {
    subtopicId: 'f12_f3',
    facultyId: 'fac12',
    code: 'MATH-F3',
    titleFa: 'تبدیل فوریه، طیف فرکانسی و تبدیل لاپلاس پیشرفته',
    titleEn: 'Fourier Transform, Frequency Spectra & Advanced Laplace Transforms',
    prerequisitesFa: ['سری فوریه (MATH-F2) و تبدیل لاپلاس پایه (MATH-E5)'],
    prerequisitesEn: ['Fourier Series (MATH-F2) & Basic Laplace (MATH-E5)'],
    learningObjectivesFa: [
      'گذار مفهومی از سری فوریه (سیگنال متناوب، طیف گسسته) به تبدیل فوریه (سیگنال غیرمتناوب مانند شتاب‌نگاشت زلزله، طیف پیوسته $F(\\omega)$).',
      'تفسیر طیف دامنه فوریه (FAS) شتاب‌نگاشت زلزله برای شناسایی فرکانس غالب زمین و طراحی فیلترهای پایش سلامت سازه (SHM).',
      'کاربرد قضایای پیشرفته لاپلاس (قضیه انتقال زمانی دوم، توابع متناوب و قضیه مقدار اولیه/نهایی) در تحلیل پاسخ گذرای سازه‌ها.',
    ],
    learningObjectivesEn: [
      'Transition from discrete Fourier series (periodic) to continuous Fourier transforms (aperiodic seismic records).',
      'Read Fourier Amplitude Spectra (FAS) of earthquake accelerograms and design frequency filters in SHM.',
      'Apply advanced Laplace theorems (time-shift, periodic transforms, initial/final value theorems).',
    ],
    introductionFa:
      'شتاب‌نگاشت یک زلزله (مانند رکورد بم یا السنترو) متناوب نیست؛ یک سیگنال گذرای ۳۰ ثانیه‌ای است! وقتی دوره تناوب $T\\to\\infty$ میل کند، فاصله هارمونیک‌ها ($\\Delta\\omega=2\\pi/T$) به صفر می‌رسد و سری فوریه به **تبدیل فوریه** (و نسخه گسسته سریع آن **FFT**) تبدیل می‌شود که مهم‌ترین ابزار پردازش سیگنال‌های لرزه‌ای و پایش سلامت پل‌ها و برج‌هاست.',
    introductionEn:
      'An earthquake accelerogram is non-periodic. Letting $T\\to\\infty$ collapses discrete harmonics into the continuous Fourier Transform (computed digitally via FFT)—the cornerstone of earthquake signal processing and Structural Health Monitoring (SHM).',
    conceptualExplanationFa: [
      '۱. جفت تبدیل فوریه پیوسته: $F(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt$. نمودار $|F(\\omega)|$ (طیف دامنه فوریه یا FAS) دقیقاً نشان می‌دهد زلزله بیشترین انرژی خود را در کدام بازه فرکانسی متمرکز کرده است (مثلاً خاک نرم انرژی را به فرکانس‌های پایین / دوره‌های بلند شیفت می‌دهد).',
      '۲. تحلیل در حوزه فرکانس ($U(\\omega) = H(\\omega)P(\\omega)$): به‌جای حل انتگرال دوهامل در حوزه زمان، مهندس زلزله با FFT بار را به حوزه فرکانس می‌برد، در $H(\\omega)$ ضرب می‌کند و با IFFT پاسخ $u(t)$ را در کسری از ثانیه می‌گیرد (ضمیمه A چوپرا در `fac07`!).',
      '۳. پیوند تبدیل لاپلاس و تبدیل فوریه + قضایای پیشرفته: اگر در تبدیل لاپلاس مقدار $s = i\\omega$ بگذاریم (برای سیگنال‌های پایدار علی)، دقیقاً تبدیل فوریه به‌دست می‌آید! همچنین قضایای مقدار نهایی $\\lim_{t\\to\\infty} f(t) = \\lim_{s\\to 0} sF(s)$ و انتقال زمانی $\\mathcal{L}\\{f(t-a)u_a(t)\\}=e^{-as}F(s)$ برای بارهای پالسی با مدت محدود حیاتی هستند.',
    ],
    conceptualExplanationEn: [
      '1. Fourier Transform $F(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt$ produces the Fourier Amplitude Spectrum $|F(\\omega)|$, pinpointing dominant seismic site frequencies.',
      '2. Frequency-domain structural dynamics: $U(\\omega) = H(\\omega)P(\\omega)$ replaces time convolution with multiplication via FFT/IFFT.',
      '3. Laplace reduces to Fourier along $s=i\\omega$; time-shift and Final Value Theorem $\\lim_{t\\to\\infty}f(t)=\\lim_{s\\to 0}sF(s)$ streamline finite-pulse transient analysis.',
    ],
    definitions: [
      {
        termFa: 'طیف دامنه فوریه (FAS)',
        termEn: 'Fourier Amplitude Spectrum (FAS)',
        defFa: 'قدر مطلق تبدیل فوریه شتاب‌نگاشت $|A_g(\\omega)|$ که توزیع انرژی زلزله برحسب فرکانس را نمایش می‌دهد.',
        defEn: 'Modulus $|A_g(\\omega)|$ of an accelerogram’s Fourier transform showing energy distribution across frequencies.',
      },
      {
        termFa: 'فرکانس نایکوئیست ($f_N = f_s/2$)',
        termEn: 'Nyquist Frequency ($f_N = f_s/2$)',
        defFa: 'بالاترین فرکانس قابل ثبت بدون خطای همپوشانی (Aliasing) هنگام نمونه‌برداری حسگر با نرخ $f_s$.',
        defEn: 'Maximum frequency resolvable without aliasing at sampling rate $f_s$.',
      },
    ],
    formulas: [
      {
        nameFa: 'جفت تبدیل فوریه و ضرب در حوزه فرکانس',
        nameEn: 'Fourier Transform Pair & Frequency-Domain Response',
        latex: 'F(\\omega) = \\int_{-\\infty}^{\\infty} f(t)e^{-i\\omega t}\\,dt, \\qquad U(\\omega) = H(\\omega)\\,P(\\omega)',
        symbolsFa: '$P(\\omega)$: تبدیل فوریه بار؛ $H(\\omega)$: تابع پاسخ فرکانسی سازه.',
        symbolsEn: '$P(\\omega)$: load transform; $H(\\omega)$: frequency response function.',
      },
      {
        nameFa: 'قضیه انتقال زمانی لاپلاس و قضیه مقدار نهایی',
        nameEn: 'Laplace Second Shifting & Final Value Theorems',
        latex: '\\mathcal{L}\\{f(t-a)u_a(t)\\} = e^{-as}F(s), \\qquad \\lim_{t\\to\\infty} f(t) = \\lim_{s\\to 0} s\\,F(s)',
        symbolsFa: 'شرط قضیه مقدار نهایی: تمام قطب‌های $sF(s)$ باید در نیم‌صفحه چپ ($\\text{Re}(s)<0$) باشند.',
        symbolsEn: 'Valid only when all poles of $sF(s)$ have strictly negative real parts.',
      },
    ],
    units: [
      { quantityFa: 'نرخ نمونه‌برداری شتاب‌سنج', quantityEn: 'Accelerometer sampling rate', siUnit: 'Hz', noteFa: 'نماد: $f_s$', noteEn: 'Symbol: $f_s$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تبدیل فوریه پالس مستطیلی و پهنای باند فرکانسی',
      titleEn: 'Worked Example (Hypothetical): Fourier Transform of a Rectangular Blast Pulse',
      givenFa: 'یک بار پالسی مستطیلی به دامنه $P_0$ و مدت $2a$ روی $[-a, a]$ (داده فرضی) وارد می‌شود. تبدیل فوریه آن را بیابید و نشان دهید چرا پالس کوتاه‌تر پهنای باند فرکانسی وسیع‌تری دارد.',
      givenEn: 'Find the Fourier transform of a rectangular pulse of amplitude $P_0$ on $[-a,a]$ and interpret its bandwidth.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه انتگرال تبدیل فوریه روی $[-a, a]$:',
          en: 'Step 1 — Evaluate Fourier integral over $[-a,a]$:',
          latex: 'P(\\omega) = \\int_{-a}^{a} P_0 e^{-i\\omega t}\\,dt = P_0\\left[\\frac{e^{-i\\omega t}}{-i\\omega}\\right]_{-a}^{a} = 2 P_0 a\\,\\frac{\\sin(\\omega a)}{\\omega a}',
        },
        {
          fa: 'گام ۲ — یافتن اولین صفر طیف ($\\omega_1 = \\pi/a$):',
          en: 'Step 2 — Locate first spectral zero at $\\omega_1 = \\pi/a$:',
          latex: '\\omega_1 = \\frac{\\pi}{a} \\;\\Longrightarrow\\; \\text{Shorter } a \\;\\Rightarrow\\; \\text{Wider bandwidth } \\omega_1',
        },
      ],
      answerFa: 'طیف پالس مستطیلی تابع $\\text{sinc}$ است و پهنای باند آن با مدت پالس $a$ **نسبت عکس** دارد (بار انفجاری کوتاه‌مدت فرکانس‌های بسیار بالا را نیز تحریک می‌کند!).',
      answerEn: 'The spectrum is a $\\text{sinc}$ function whose bandwidth scales inversely with duration $a$—brief blasts excite wide high-frequency bands.',
    },
    diagramType: 'math_f_fourier_spectrum',
    diagramCaptionFa: 'تبدیل فوریه شتاب‌نگاشت زلزله (FFT): تبدیل تاریخچه زمانی پیچیده به طیف دامنه و کشف فرکانس غالب $\\omega_{\\text{dom}}$.',
    diagramCaptionEn: 'FFT of an earthquake accelerogram revealing dominant frequency $\\omega_{\\text{dom}}$.',
    commonMistakesFa: [
      'اعمال قضیه مقدار نهایی روی توابع نوسانی بدون میرایی (مانند $\\sin\\omega t$ که قطب‌هایش روی محور موهومی است و حدی در بی‌نهایت ندارد!).',
    ],
    commonMistakesEn: [
      'Applying the Final Value Theorem to undamped sinusoidal responses whose poles lie on the imaginary axis.',
    ],
    practicalNotesFa: [
      'شتاب‌نگاشت‌های استاندارد لرزه‌ای معمولاً با نرخ $f_s = 100\\text{–}200\\,\\text{Hz}$ ($\\Delta t = 0.005\\text{–}0.01\\,\\text{s}$) ثبت می‌شوند تا فرکانس نایکوئیست $50\\text{–}100\\,\\text{Hz}$ تمام مودهای سازه‌ای را پوشش دهد.',
    ],
    practicalNotesEn: [
      'Standard seismic accelerometers sample at 100–200 Hz (Nyquist 50–100 Hz) to capture all structural modes without aliasing.',
    ],
    exercises: [
      {
        id: 'ex_f3_1',
        questionFa: 'اگر حسگر لرزه‌نگار پلی با نرخ $f_s = 50\\,\\text{Hz}$ نمونه‌برداری کند (داده فرضی)، بالاترین فرکانس قابل ثبت بدون Aliasing (فرکانس نایکوئیست) چند هرتز است؟',
        questionEn: 'At sampling rate $f_s=50\\,\\text{Hz}$, what is the Nyquist frequency?',
        solutionFa: '$f_N = f_s / 2 = 25\\,\\text{Hz}$.',
        solutionEn: '$f_N = 25\\,\\text{Hz}$.',
        solutionLatex: 'f_N = \\frac{f_s}{2} = 25\\,\\text{Hz}',
      },
    ],
    summaryFa:
      'تبدیل فوریه و FFT پل ارتباطی حوزه زمان و حوزه فرکانس برای شتاب‌نگاشت‌های زلزله و داده‌های SHM هستند و تبدیل لاپلاس پیشرفته تحلیل بارهای پالسی محدود و مقادیر نهایی را ممکن می‌سازد.',
    summaryEn:
      'Fourier transforms/FFT bridge seismic time histories to frequency spectra, while advanced Laplace theorems handle finite pulses and steady limits.',
    references: [
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapters 6 & 11',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'اصل عدم قطعیت زمان-فرکانس: هرچه رویداد ضربه‌ای در زمان کوتاه‌تر باشد، طیف فرکانسی آن پهن‌تر است.',
      physicalInterpretationEn:
        'Time-frequency duality: shorter impact pulses spread energy across a wider frequency band.',
      tieredExercises: [
        {
          id: 'te_f3_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در تحلیل دینامیکی خطی در حوزه فرکانس، کانولوشن زمانی $u(t) = (h * p)(t)$ تبدیل به چه عملی می‌شود؟',
          questionEn: 'In the frequency domain, time-domain convolution $u = h * p$ becomes:',
          optionsFa: ['مشتق‌گیری', 'ضرب ساده $U(\\omega) = H(\\omega)P(\\omega)$', 'تقسیم', 'انتگرال دوگانه'],
          optionsEn: ['Differentiation', 'Simple multiplication $U(\\omega)=H(\\omega)P(\\omega)$', 'Division', 'Double integration'],
          correctIndex: 1,
          solutionFa: 'قضیه کانولوشن فوریه، کانولوشن پیچیده زمانی را به ضرب نقطه‌ای در حوزه فرکانس تبدیل می‌کند.',
          solutionEn: 'The Fourier convolution theorem converts time convolution into pointwise multiplication.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f3_nyquist',
          level: 'basic',
          titleFa: 'تمرین تعاملی: انتخاب نرخ نمونه‌برداری شتاب‌سنج',
          titleEn: 'Interactive Walkthrough: Choosing Accelerometer Sampling Rate',
          contextFa: 'می‌خواهیم ارتعاشات یک پل را تا فرکانس $30\\,\\text{Hz}$ بدون پدیده همپوشانی (Aliasing) ثبت کنیم.',
          contextEn: 'We need alias-free recording up to $30\\,\\text{Hz}$.',
          steps: [
            {
              id: 'iw_f3_s1',
              promptFa: 'حداقل نرخ نمونه‌برداری تئوری ($f_s = 2 f_{\\max}$) چند هرتز است؟',
              promptEn: 'What is the theoretical minimum sampling rate $f_s = 2f_{\\max}$ (Hz)?',
              inputType: 'number',
              unit: 'Hz',
              expectedNumber: 60,
              tolerance: 0.1,
              hintFa: 'قضیه نایکوئیست-شانون: $f_s \\ge 2 f_{\\max}$.',
              hintEn: 'Nyquist-Shannon theorem: $f_s \\ge 2f_{\\max}$.',
              simplerExampleFa: '$2 \\times 30 = 60$.',
              simplerExampleEn: '$2 \\times 30 = 60$.',
              deeperNoteFa: 'در عمل مهندسی معمولاً $5$ تا $10$ برابر $f_{\\max}$ (مثلاً $200\\,\\text{Hz}$) انتخاب می‌شود تا شکل موج دقیق ثبت گردد.',
              deeperNoteEn: 'In practice, civil engineers sample at 5–10× $f_{\\max}$ (e.g., 200 Hz) for crisp waveform peaks.',
              remedialNoteFa: '$2 \\times 30 = 60\\,\\text{Hz}$.',
              remedialNoteEn: '$60\\,\\text{Hz}$.',
              misconceptions: [],
              solutionFa: '$f_s = 60\\,\\text{Hz}$.',
              solutionEn: '$60\\,\\text{Hz}$.',
              solutionLatex: 'f_s \\ge 2(30) = 60\\,\\text{Hz}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_spectrum',
          labelFa: 'طیف پاسخ و محتوای فرکانسی زلزله (fac07)',
          labelEn: 'Response & Frequency Spectra (fac07)',
          relationFa: 'مقایسه طیف دامنه فوریه (FAS) با طیف پاسخ لرزه‌ای.',
          relationEn: 'Compares Fourier Amplitude Spectra with earthquake response spectra.',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_seismology',
          labelFa: 'امواج لرزه‌ای و ثبت شتاب‌نگاشت (fac07)',
          labelEn: 'Seismic Waves & Accelerograms (fac07)',
          relationFa: 'پردازش و فیلترینگ رکوردهای لرزه‌ای با FFT.',
          relationEn: 'Processing and bandpass filtering of seismic records via FFT.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f3_1',
          category: 'comparison',
          frontFa: 'تفاوت اصلی طیف سری فوریه و تبدیل فوریه چیست؟',
          frontEn: 'How do the spectra of Fourier Series and Fourier Transform differ?',
          backFa: 'سری فوریه برای سیگنال متناوب است و طیف **گسسته** (میله‌ای) دارد؛ تبدیل فوریه برای سیگنال غیرمتناوب (مانند زلزله) است و طیف **پیوسته** دارد.',
          backEn: 'Fourier series yields a discrete line spectrum (periodic signals); Fourier transform yields a continuous spectrum (aperiodic signals).',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-F4: Partial Differential Equations (PDE): Heat, Wave & Laplace
  // =========================================================================
  f12_f4: {
    subtopicId: 'f12_f4',
    facultyId: 'fac12',
    code: 'MATH-F4',
    titleFa: 'معادلات دیفرانسیل با مشتقات جزئی (PDE): معادله گرما/انتشار، موج و لاپلاس',
    titleEn: 'Partial Differential Equations (PDE): Heat/Diffusion, Wave & Laplace Equations',
    prerequisitesFa: ['مشتقات جزئی (MATH-C2) و مسائل مقدار مرزی (MATH-E3)'],
    prerequisitesEn: ['Partial Derivatives (MATH-C2) & BVPs (MATH-E3)'],
    learningObjectivesFa: [
      'دسته‌بندی هر PDE خطی مرتبه دوم به سه نوع بنیادی **سهموی (انتشار)**، **هذلولوی (موج)** و **بیضوی (تعادل/لاپلاس)** از روی ممیز $B^2 - 4AC$.',
      'شناخت هم‌ریختی شگفت‌انگیز معادلات عمران: تحکیم یک‌بعدی ترزاقی و گرمای بتن حجیم (سهموی)، انتشار موج برشی زلزله در خاک (هذلولوی) و نشت ماندگار زیر سد (بیضوی).',
      'تعیین صحیح شرایط مرزی دیریکله (مقدار معلوم) و نویمان (شار/گرادیان معلوم، مانند لایه نفوذناپذیر) برای خوش‌طرح بودن PDE.',
    ],
    learningObjectivesEn: [
      'Classify linear 2nd-order PDEs into parabolic (diffusion), hyperbolic (wave), and elliptic (equilibrium) via $B^2-4AC$.',
      'Map canonical PDEs to civil systems: Terzaghi consolidation & concrete heat (parabolic), 1D soil shear waves (hyperbolic), steady seepage (elliptic).',
      'Prescribe Dirichlet (value) vs. Neumann (flux/impermeable) boundary conditions for well-posed civil PDEs.',
    ],
    introductionFa:
      'در دنیای واقعی مهندسی عمران، فشار آب حفره‌ای زیر پی هم با **عمق** $z$ و هم با **زمان** $t$ تغییر می‌کند؛ موج زلزله هم در عمق خاک حرکت می‌کند و هم در زمان نوسان دارد؛ و هد آب زیر یک سد خاکی در هر دو جهت $x$ و $y$ متغیر است. تقریباً تمام فیزیک پیوسته عمران در **سه معادله PDE مشهور تاریخ ریاضیات** خلاصه می‌شود: معادله انتشار (گرما)، معادله موج و معادله لاپلاس!',
    introductionEn:
      'Almost all continuum physics in civil engineering boils down to three canonical second-order PDEs: the diffusion (heat/consolidation) equation, the wave (seismic soil) equation, and Laplace’s (steady seepage) equation.',
    conceptualExplanationFa: [
      '۱. معادله سهموی (انتشار/گرما — $B^2-4AC = 0$): $\\frac{\\partial u}{\\partial t} = c_v\\frac{\\partial^2 u}{\\partial z^2}$. در ژئوتکنیک دقیقاً **معادله تحکیم یک‌بعدی ترزاقی** است ($u$ فشار آب حفره‌ای اضافی، $c_v$ ضریب تحکیم) و در مهندسی بتن دقیقاً **معادله انتقال حرارت بتن حجیم** است! ویژگی فیزیکی: تیزترین پرش‌ها را به‌سرعت هموار می‌کند و با گذشت زمان به تعادل می‌رسد.',
      '۲. معادله هذلولوی (موج — $B^2-4AC > 0$): $\\frac{\\partial^2 u}{\\partial t^2} = V_s^2 \\frac{\\partial^2 u}{\\partial z^2}$. در مهندسی زلزله مدل انتشار عمودی امواج برشی در لایه خاک با سرعت $V_s = \\sqrt{G/\\rho}$ است! ویژگی فیزیکی: اطلاعات و اغتشاش با سرعت متناهی $V_s$ بدون از بین رفتن شکل جابه‌جا می‌شوند.',
      '۳. معادله بیضوی (لاپلاس — $B^2-4AC < 0$): $\\frac{\\partial^2 h}{\\partial x^2} + \\frac{\\partial^2 h}{\\partial y^2} = 0$. مدل جریان نشت ماندگار زیر سدها و دیوارهای آب‌بند در خاک همگن و همسانگرد است! ویژگی فیزیکی: هیچ بیشینه یا کمینه داخلی ندارد (اصل ماکزیمم) و تغییر در یک مرز فوراً بر کل دامنه اثر می‌گذارد.',
    ],
    conceptualExplanationEn: [
      '1. Parabolic ($B^2-4AC=0$): $\\partial u/\\partial t = c_v \\partial^2 u/\\partial z^2$ governs Terzaghi consolidation and mass-concrete heat diffusion, smoothing sharp gradients rapidly.',
      '2. Hyperbolic ($B^2-4AC>0$): $\\partial^2 u/\\partial t^2 = V_s^2 \\partial^2 u/\\partial z^2$ propagates seismic shear waves at finite speed $V_s=\\sqrt{G/\\rho}$.',
      '3. Elliptic ($B^2-4AC<0$): $\\nabla^2 h = 0$ governs steady seepage; solutions obey the Maximum Principle and depend globally on all boundary conditions.',
    ],
    definitions: [
      {
        termFa: 'شرط مرزی دیریکله در برابر نویمان',
        termEn: 'Dirichlet vs. Neumann Boundary Conditions',
        defFa: 'شرط دیریکله مقدار خود تابع را روی مرز مشخص می‌کند (مثلاً لایه زهکش شنی با $u=0$)؛ شرط نویمان مشتق عمودی (شار) را مشخص می‌کند (مثلاً سنگ‌بستر نفوذناپذیر با $\\partial u/\\partial z = 0$).',
        defEn: 'Dirichlet fixes the field value (drained sand $u=0$); Neumann fixes normal flux/gradient (impermeable rock $\\partial u/\\partial z=0$).',
      },
    ],
    formulas: [
      {
        nameFa: 'سه معادله PDE کانونیکال مهندسی عمران',
        nameEn: 'The Three Canonical Civil Engineering PDEs',
        latex: '\\frac{\\partial u}{\\partial t} = c_v\\frac{\\partial^2 u}{\\partial z^2} \\;\\text{(Parabolic)}, \\qquad \\frac{\\partial^2 u}{\\partial t^2} = V_s^2\\frac{\\partial^2 u}{\\partial z^2} \\;\\text{(Hyperbolic)}, \\qquad \\nabla^2 h = 0 \\;\\text{(Elliptic)}',
        symbolsFa: '$c_v$: ضریب تحکیم ($\\text{m}^2/\\text{s}$)؛ $V_s = \\sqrt{G/\\rho}$: سرعت موج برشی خاک ($\\text{m/s}$)؛ $h$: هد کل هیدرولیکی ($\\text{m}$).',
        symbolsEn: '$c_v$: consolidation coefficient; $V_s$: shear-wave velocity; $h$: total hydraulic head.',
      },
    ],
    units: [
      { quantityFa: 'ضریب تحکیم / نفوذپذیری حرارتی', quantityEn: 'Consolidation / thermal diffusivity', siUnit: 'm²/s', noteFa: 'نماد: $c_v$', noteEn: 'Symbol: $c_v$' },
      { quantityFa: 'سرعت موج برشی در خاک', quantityEn: 'Soil shear-wave velocity', siUnit: 'm/s', noteFa: 'نماد: $V_s$', noteEn: 'Symbol: $V_s$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): سرعت موج برشی و دوره تناوب طبیعی یک لایه خاک',
      titleEn: 'Worked Example (Hypothetical): Soil Shear-Wave Speed & Site Natural Period',
      givenFa: 'یک لایه خاک رسی به ضخامت $H = 25\\,\\text{m}$ دارای مدول برشی $G = 72\\,\\text{MPa}$ و چگالی $\\rho = 1800\\,\\text{kg/m}^3$ (داده فرضی) روی سنگ‌بستر قرار دارد. سرعت موج برشی $V_s$ و دوره تناوب اصلی ساختگاه $T_s = 4H/V_s$ را بیابید.',
      givenEn: 'A $25\\,\\text{m}$ soil deposit has $G=72\\,\\text{MPa}$ and $\\rho=1800\\,\\text{kg/m}^3$ (hypothetical). Compute $V_s$ and fundamental site period $T_s = 4H/V_s$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه سرعت موج برشی $V_s = \\sqrt{G/\\rho}$ (تبدیل $G$ به پاسکال):',
          en: 'Step 1 — Compute shear-wave velocity $V_s = \\sqrt{G/\\rho}$:',
          latex: 'V_s = \\sqrt{\\frac{72 \\times 10^6}{1800}} = \\sqrt{40000} = 200\\,\\text{m/s}',
        },
        {
          fa: 'گام ۲ — محاسبه دوره تناوب اصلی لایه خاک (شرط مرزی یک‌سرگیر در سنگ‌بستر و یک‌سرآزاد در سطح زمین):',
          en: 'Step 2 — Fundamental period of the soil column ($T_s = 4H/V_s$):',
          latex: 'T_s = \\frac{4 H}{V_s} = \\frac{4(25)}{200} = 0.50\\,\\text{s}',
        },
      ],
      answerFa: 'ساختمان‌هایی با دوره تناوب نزدیک به $0.5\\,\\text{s}$ (حدود ۴ تا ۶ طبقه) روی این ساختگاه در معرض بیشترین خطر تشدید خاک-سازه قرار دارند!',
      answerEn: 'Buildings with $T_n \\approx 0.5\\,\\text{s}$ face severe site-structure resonance on this deposit.',
    },
    diagramType: 'math_f_pde_civil',
    diagramCaptionFa: 'مقایسه تصویری سه معادله PDE کلاسیک در عمران: سهموی (تحکیم ترزاقی)، هذلولوی (موج برشی خاک) و بیضوی (نشت لاپلاس زیر سد).',
    diagramCaptionEn: 'Visual taxonomy of the three canonical civil PDEs: parabolic consolidation, hyperbolic soil wave, and elliptic seepage.',
    commonMistakesFa: [
      'تبدیل نکردن مدول برشی $G$ از مگاپاسکال به پاسکال هنگام محاسبه $V_s = \\sqrt{G/\\rho}$ (که خطای ۱۰۰۰ برابری ایجاد می‌کند!).',
    ],
    commonMistakesEn: [
      'Forgetting to convert $G$ from MPa to Pa before dividing by $\\rho$ in $\\text{kg/m}^3$.',
    ],
    practicalNotesFa: [
      'در معادله تحکیم ترزاقی، اگر لایه رس فقط از بالا زهکشی شود (یک‌طرفه) مرز پایین شرط نویمان ($\\partial u/\\partial z = 0$) دارد و طول مسیر زهکشی $H_{dr}$ دو برابر حالت دوزهکشه است — یعنی زمان تحکیم **۴ برابر** می‌شود ($t \\propto H_{dr}^2$)!',
    ],
    practicalNotesEn: [
      'Single drainage (Neumann bottom BC) doubles $H_{dr}$, quadrupling consolidation time since $t \\propto H_{dr}^2$.',
    ],
    exercises: [
      {
        id: 'ex_f4_1',
        questionFa: 'نوع معادله PDE، $3 u_{xx} + 2 u_{xy} + u_{yy} = 0$ را از روی ممیز $B^2 - 4AC$ تعیین کنید.',
        questionEn: 'Classify $3u_{xx} + 2u_{xy} + u_{yy} = 0$ using $B^2 - 4AC$.',
        solutionFa: '$A=3, B=2, C=1 \\Rightarrow B^2 - 4AC = 4 - 12 = -8 < 0$؛ پس **بیضوی (Elliptic)** است.',
        solutionEn: '$B^2-4AC = -8 < 0$, so the PDE is **elliptic**.',
        solutionLatex: 'B^2 - 4AC = 2^2 - 4(3)(1) = -8 < 0 \\;\\Rightarrow\\; \\text{Elliptic}',
      },
    ],
    summaryFa:
      'سه نوع PDE سهموی (تحکیم/گرما)، هذلولوی (موج زلزله) و بیضوی (نشت ماندگار) همراه با شرایط مرزی دیریکله و نویمان، چارچوب ریاضی تمام مدل‌های پیوسته مهندسی عمران را تشکیل می‌دهند.',
    summaryEn:
      'Parabolic, hyperbolic, and elliptic PDEs with Dirichlet/Neumann BCs form the mathematical backbone of continuum civil engineering.',
    references: [
      'Strauss, Partial Differential Equations: An Introduction (2nd Ed., 2008) — Chapter 1',
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapter 12',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'سهموی = هموارسازی و افت در زمان؛ هذلولوی = حمل انرژی موجی با سرعت ثابت؛ بیضوی = تعادل فوری در سراسر دامنه.',
      physicalInterpretationEn:
        'Parabolic = smoothing diffusion; hyperbolic = finite-speed wave propagation; elliptic = instantaneous global equilibrium.',
      tieredExercises: [
        {
          id: 'te_f4_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'شرط مرزی «بستر سنگی کاملاً نفوذناپذیر» در کف یک لایه خاک برای معادله نشت یا تحکیم کدام است؟',
          questionEn: 'What boundary condition represents an impermeable rock base in seepage/consolidation?',
          optionsFa: ['دیریکله: $u = 0$', 'نویمان: $\\partial u/\\partial z = 0$', '$u = \\infty$', '$\\partial^2 u/\\partial t^2 = 0$'],
          optionsEn: ['Dirichlet: $u=0$', 'Neumann: $\\partial u/\\partial z = 0$', '$u=\\infty$', '$\\partial^2 u/\\partial t^2=0$'],
          correctIndex: 1,
          solutionFa: 'نفوذناپذیری یعنی سرعت جریان دارسی صفر است، بنابراین گرادیان عمودی $\\partial u/\\partial z = 0$ (شرط نویمان).',
          solutionEn: 'Zero Darcy flux across impermeable rock requires normal gradient $\\partial u/\\partial z=0$ (Neumann BC).',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f4_vs',
          level: 'basic',
          titleFa: 'تمرین تعاملی: دوره تناوب ساختگاه از معادله موج',
          titleEn: 'Interactive Walkthrough: Site Period from Wave PDE',
          contextFa: 'لایه خاکی به ضخامت $H = 30\\,\\text{m}$ و سرعت موج برشی $V_s = 300\\,\\text{m/s}$ (داده فرضی) داریم.',
          contextEn: 'Soil layer has thickness $H=30\\,\\text{m}$ and $V_s=300\\,\\text{m/s}$.',
          steps: [
            {
              id: 'iw_f4_s1',
              promptFa: 'دوره تناوب اصلی ساختگاه $T_s = 4H/V_s$ چند ثانیه است؟',
              promptEn: 'Compute site fundamental period $T_s = 4H/V_s$ (s):',
              inputType: 'number',
              unit: 's',
              expectedNumber: 0.4,
              tolerance: 0.01,
              hintFa: '$4 \\times 30 / 300 = 120 / 300$.',
              hintEn: '$120 / 300 = 0.4$.',
              simplerExampleFa: 'موج برای یک چرخه کامل ۴ برابر ضخامت لایه را طی می‌کند.',
              simplerExampleEn: 'One full cycle spans 4 layer thicknesses.',
              deeperNoteFa: 'در آیین‌نامه ۲۸۰۰ و ASCE 7، مقدار $V_{s30}$ معیار مستقیم تیپ‌بندی خاک ساختگاه است.',
              deeperNoteEn: 'Seismic codes classify soil sites directly via $V_{s30}$.',
              remedialNoteFa: '$120/300 = 0.4\\,\\text{s}$.',
              remedialNoteEn: '$0.4\\,\\text{s}$.',
              misconceptions: [],
              solutionFa: '$T_s = 0.40\\,\\text{s}$.',
              solutionEn: '$0.40\\,\\text{s}$.',
              solutionLatex: 'T_s = \\frac{4(30)}{300} = 0.40\\,\\text{s}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strauss_2e', 'bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac03',
          lessonId: 'f3_consolidation',
          labelFa: 'معادله PDE تحکیم ترزاقی (fac03)',
          labelEn: 'Terzaghi Consolidation PDE (fac03)',
          relationFa: 'توسعه کامل فیزیکی و مهندسی معادله سهموی تحکیم در مکانیک خاک.',
          relationEn: 'Full geotechnical development of Terzaghi’s parabolic PDE.',
          direction: 'application',
        },
        {
          facultyId: 'fac03',
          lessonId: 'f3_permeability',
          labelFa: 'معادله لاپلاس جریان نشت (fac03)',
          labelEn: 'Laplace Seepage Equation (fac03)',
          relationFa: 'ترسیم شبکه جریان و محاسبه دبی نشت زیر سد از معادله بیضوی لاپلاس.',
          relationEn: 'Flow-net construction and seepage discharge from Laplace’s elliptic PDE.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f4_1',
          category: 'comparison',
          frontFa: 'تحکیم ترزاقی، موج برشی خاک و نشت ماندگار زیر سد به ترتیب چه نوع PDE هستند؟',
          frontEn: 'Classify Terzaghi consolidation, soil shear wave, and steady seepage PDEs.',
          backFa: 'تحکیم = سهموی (Parabolic)؛ موج برشی = هذلولوی (Hyperbolic)؛ نشت ماندگار = بیضوی (Elliptic).',
          backEn: 'Consolidation = Parabolic; Shear wave = Hyperbolic; Steady seepage = Elliptic.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-F5: Separation of Variables, Sturm-Liouville & Special Functions
  // =========================================================================
  f12_f5: {
    subtopicId: 'f12_f5',
    facultyId: 'fac12',
    code: 'MATH-F5',
    titleFa: 'جداسازی متغیرها، مسائل مقدار ویژه اشتورم-لیوویل و توابع خاص عمران',
    titleEn: 'Separation of Variables, Eigenfunction Expansions & Special Functions',
    prerequisitesFa: ['معادلات PDE (MATH-F4) و سری فوریه (MATH-F2)'],
    prerequisitesEn: ['PDEs (MATH-F4) & Fourier Series (MATH-F2)'],
    learningObjectivesFa: [
      'اجرای روش جداسازی متغیرها ($u(z,t)=Z(z)T(t)$) برای تبدیل یک PDE به دو ODE و استخراج سری تحلیلی دقیق تحکیم ترزاقی $U(T_v)$.',
      'درک مسائل مقدار ویژه اشتورم-لیوویل و تعامد توابع ویژه (شکل مودهای پیوسته تیرها و لایه‌های خاک).',
      'کاربرد هدفمند دو تابع خاص ضروری در عمران: **تابع خطای گاوس $\\operatorname{erf}$** (نفوذ یون کلرید در بتن طبق قانون دوم فیک) و **توابع بسل $J_0$** (تحکیم شعاعی زهکش‌های قائم و ارتعاش پی‌های دایره‌ای).',
    ],
    learningObjectivesEn: [
      'Apply Separation of Variables ($u(z,t)=Z(z)T(t)$) to derive the exact Fourier series for Terzaghi consolidation $U(T_v)$.',
      'Interpret Sturm-Liouville eigenfunctions as orthogonal vibration modes of continuous beams and soil layers.',
      'Apply key civil special functions: error function $\\operatorname{erf}$ (chloride diffusion in RC) and Bessel functions $J_0$ (radial vertical drains & circular slabs).',
    ],
    introductionFa:
      'چگونه نمودار مشهور درجه تحکیم ترزاقی $U(T_v)$ در تمام کتاب‌های مکانیک خاک به دست می‌آید؟ پاسخ در **جداسازی متغیرها + سری فوریه** است! به‌علاوه، وقتی هندسه دایره‌ای می‌شود (مانند زهکش‌های قائم PVD در خاک نرم یا مخازن استوانه‌ای) یا نفوذ یون کلرید در بتن نیمه‌بی‌نهایت بررسی می‌شود، دو تابع خاص قدرتمند وارد میدان می‌شوند: **بسل ($J_0$)** و **تابع خطا ($\\operatorname{erf}$)**.',
    introductionEn:
      'The famous Terzaghi $U(T_v)$ chart in every soil mechanics textbook comes straight from Separation of Variables + Fourier series. When geometry becomes circular (vertical PVD drains, tanks) or semi-infinite (chloride ingress into concrete), Bessel ($J_0$) and error ($\\operatorname{erf}$) functions take center stage.',
    conceptualExplanationFa: [
      '۱. استخراج تحلیلی درجه تحکیم ترزاقی: با فرض $u(z,t) = Z(z)T(t)$ در $u_t = c_v u_{zz}$ و شرایط دوزهکشه $u(0,t)=u(2H_{dr},t)=0$ به مقادیر ویژه $M_m = \\frac{\\pi}{2}(2m+1)$ و توابع ویژه سینوسی می‌رسیم. با انتگرال‌گیری روی عمق، فرمول مشهور $U(T_v) = 1 - \\sum_{m=0}^{\\infty}\\frac{2}{M_m^2}e^{-M_m^2 T_v}$ (که $T_v = c_v t / H_{dr}^2$ عامل زمان بی‌بعد است) حاصل می‌شود!',
      '۲. تابع خطای گاوس ($\\operatorname{erf}$) و دوام بتن: نفوذ یون کلرید آب دریا به درون پوشش بتنی (قانون دوم فیک $\\partial C/\\partial t = D\\,\\partial^2 C/\\partial x^2$ در دامنه نیمه‌بی‌نهایت $x\\ge 0$) جواب دقیق $C(x,t) = C_s\\big(1 - \\operatorname{erf}\\!\\big(\\frac{x}{2\\sqrt{Dt}}\\big)\\big)$ دارد — مبنای محاسبه عمر خدمت سازه‌های بتنی دریایی!',
      '۳. توابع بسل ($J_0, Y_0$) در هندسه استوانه‌ای: هنگام جداسازی متغیرها در مختصات قطبی/استوانه‌ای (مانند جریان شعاعی چاه آب زیرزمینی، تحکیم شعاعی با زهکش‌های قائم و ارتعاش دال دایره‌ای)، معادله مکانی به معادله بسل تبدیل می‌شود که جواب‌های نوسانی-میراشونده آن $J_n(r)$ هستند.',
    ],
    conceptualExplanationEn: [
      '1. Separation of Variables on Terzaghi’s PDE yields eigenmodes $M_m = \\frac{\\pi}{2}(2m+1)$ and $U(T_v) = 1 - \\sum \\frac{2}{M_m^2}e^{-M_m^2 T_v}$.',
      '2. Error function $\\operatorname{erf}$ solves Fick’s 2nd law for chloride ingress into coastal concrete: $C(x,t) = C_s[1 - \\operatorname{erf}(x/(2\\sqrt{Dt}))]$.',
      '3. Cylindrical coordinates turn Laplace/diffusion PDEs into Bessel’s equation ($J_0$), essential for radial PVD soil consolidation and circular foundations.',
    ],
    definitions: [
      {
        termFa: 'تابع خطا $\\operatorname{erf}(\\eta)$ (Error Function)',
        termEn: 'Gauss Error Function $\\operatorname{erf}(\\eta)$',
        defFa: 'تابع خاص تعریف‌شده با $\\operatorname{erf}(\\eta) = \\frac{2}{\\sqrt{\\pi}}\\int_0^{\\eta} e^{-s^2}\\,ds$ که از $0$ تا $1$ رشد می‌کند و جواب کلیدی مسائل انتشار نیمه‌بی‌نهایت است.',
        defEn: 'Special function $\\operatorname{erf}(\\eta)=\\frac{2}{\\sqrt{\\pi}}\\int_0^\\eta e^{-s^2}\\,ds$ solving semi-infinite diffusion.',
      },
      {
        termFa: 'مسئله اشتورم-لیوویل (Sturm-Liouville)',
        termEn: 'Sturm-Liouville Eigenvalue Problem',
        defFa: 'چارچوب عمومی ODEهای خودالحاقی مرزی که تضمین می‌کند مقادیر ویژه حقیقی و توابع ویژه (مودهای پیوسته) بر هم عمودند.',
        defEn: 'Self-adjoint BVP framework guaranteeing real eigenvalues and orthogonal eigenfunctions.',
      },
    ],
    formulas: [
      {
        nameFa: 'سری تحلیلی درجه تحکیم متوسط ترزاقی $U(T_v)$',
        nameEn: 'Exact Terzaghi Average Consolidation Series $U(T_v)$',
        latex: 'U(T_v) = 1 - \\sum_{m=0}^{\\infty} \\frac{2}{M_m^2}\\,e^{-M_m^2 T_v}, \\qquad M_m = \\frac{\\pi}{2}(2m+1), \\quad T_v = \\frac{c_v t}{H_{dr}^2}',
        symbolsFa: '$T_v$: عامل زمان بی‌بعد؛ در $T_v=0.197$ مقدار $U=50\\%$ و در $T_v=0.848$ مقدار $U=90\\%$ است.',
        symbolsEn: '$T_v$: dimensionless time factor ($U=50\\%$ at $T_v=0.197$, $90\\%$ at $T_v=0.848$).',
      },
      {
        nameFa: 'قانون دوم فیک (نفوذ یون کلرید در پوشش بتنی)',
        nameEn: 'Fick’s Second Law (Chloride Ingress in Concrete)',
        latex: 'C(x,t) = C_s\\!\\left[1 - \\operatorname{erf}\\!\\left(\\frac{x}{2\\sqrt{D\\,t}}\\right)\\right]',
        symbolsFa: '$C_s$: غلظت سطحی کلرید؛ $D$: ضریب نفوذ مؤثر کلرید در بتن ($\\text{m}^2/\\text{s}$)؛ $x$: عمق پوشش روی میلگرد.',
        symbolsEn: '$C_s$: surface chloride concentration; $D$: apparent diffusion coefficient; $x$: concrete cover depth.',
      },
    ],
    units: [
      { quantityFa: 'عامل زمان بی‌بعد تحکیم', quantityEn: 'Dimensionless time factor', siUnit: 'dimensionless', noteFa: 'نماد: $T_v$', noteEn: 'Symbol: $T_v$' },
      { quantityFa: 'ضریب نفوذ کلرید در بتن', quantityEn: 'Chloride diffusion coefficient', siUnit: 'm²/s', noteFa: 'نماد: $D$', noteEn: 'Symbol: $D$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): محاسبه درجه تحکیم $U(T_v)$ با تک‌جمله اول سری فوریه',
      titleEn: 'Worked Example (Hypothetical): Terzaghi Consolidation $U(T_v)$ via First Fourier Term',
      givenFa: 'برای $T_v = 0.848$ (داده آموزشی مرجع تحکیم)، درجه تحکیم $U(T_v)$ را با جمله اول سری ($m=0, M_0 = \\pi/2$) محاسبه کنید و ببینید چرا در $T_v > 0.2$ تک‌جمله اول فوق‌العاده دقیق است.',
      givenEn: 'Evaluate Terzaghi’s series at $T_v=0.848$ using only the $m=0$ term ($M_0=\\pi/2$).',
      steps: [
        {
          fa: 'گام ۱ — محاسبه $M_0^2 = (\\pi/2)^2 \\approx 2.4674$:',
          en: 'Step 1 — Compute $M_0^2 = (\\pi/2)^2 \\approx 2.4674$:',
          latex: 'M_0^2 T_v = 2.4674 \\times 0.848 \\approx 2.0924',
        },
        {
          fa: 'گام ۲ — جایگذاری در جمله اول سری ($m=0$):',
          en: 'Step 2 — Evaluate $m=0$ term:',
          latex: 'U(0.848) \\approx 1 - \\frac{2}{2.4674}\\,e^{-2.0924} = 1 - (0.8106)(0.1234) \\approx 0.9000 = 90.0\\%',
        },
      ],
      answerFa: 'به دلیل افت نمایی شدید $e^{-M_m^2 T_v}$ (برای $m=1$ مقدار $M_1^2 = 9 M_0^2$ است!)، جمله دوم کمتر از $10^{-9}$ است و تک‌جمله اول دقتی در حد ۹۰٫۰٪ می‌دهد!',
      answerEn: 'Because $M_1^2 = 9M_0^2$, the second term is $<10^{-9}$ and the single leading eigenmode gives exact $90.0\\%$ consolidation!',
    },
    diagramType: 'math_f_pde_civil',
    diagramCaptionFa: 'همگرایی سریع سری توابع ویژه در معادله تحکیم ترزاقی: مود اول سینوسی ($m=0$) شکل فشار حفره‌ای را پس از $T_v>0.2$ به‌طور کامل کنترل می‌کند.',
    diagramCaptionEn: 'Rapid eigenmode decay in Terzaghi’s PDE: the first sine mode dominates pore-pressure dissipation for $T_v>0.2$.',
    commonMistakesFa: [
      'فراموش کردن ضریب ۲ در $2\\sqrt{Dt}$ داخل آرگومان تابع خطا $\\operatorname{erf}$ هنگام تخمین عمق نفوذ کلرید.',
    ],
    commonMistakesEn: [
      'Omitting the factor of 2 in $x/(2\\sqrt{Dt})$ inside $\\operatorname{erf}$.',
    ],
    practicalNotesFa: [
      'بخش $x \\propto \\sqrt{Dt}$ در قانون فیک نشان می‌دهد اگر پوشش بتن روی میلگرد را ۲ برابر کنید، زمان رسیدن کلرید به میلگرد **۴ برابر** می‌شود!',
    ],
    practicalNotesEn: [
      'Because $x \\propto \\sqrt{Dt}$, doubling concrete cover depth quadruples the time to corrosion initiation!',
    ],
    exercises: [
      {
        id: 'ex_f5_1',
        questionFa: 'در قانون فیک، اگر پوشش بتن روی میلگرد در اسکله دریایی از $35\\,\\text{mm}$ به $70\\,\\text{mm}$ افزایش یابد، زمان رسیدن غلظت بحرانی کلرید به سطح میلگرد چند برابر می‌شود؟',
        questionEn: 'By Fick’s 2nd law, if concrete cover doubles from 35 mm to 70 mm, by what factor does corrosion initiation time grow?',
        solutionFa: 'چون $x/(2\\sqrt{Dt}) = \\text{const}$ است، داریم $t \\propto x^2$؛ بنابراین دو برابر شدن پوشش زمان را **۴ برابر** می‌کند.',
        solutionEn: 'Since $t \\propto x^2$, doubling cover increases initiation time **4×**.',
        solutionLatex: '\\frac{t_2}{t_1} = \\left(\\frac{70}{35}\\right)^2 = 4',
      },
    ],
    summaryFa:
      'جداسازی متغیرها و توابع ویژه اشتورم-لیوویل جواب تحلیلی دقیق تحکیم ترزاقی و ارتعاش سازه‌های پیوسته را تولید می‌کنند و توابع خاص $\\operatorname{erf}$ و بسل ابزار دقیق دوام بتن و جریان شعاعی هستند.',
    summaryEn:
      'Separation of variables and Sturm-Liouville eigenmodes solve Terzaghi consolidation and continuous vibration, while $\\operatorname{erf}$ and Bessel functions govern concrete diffusion and radial flow.',
    references: [
      'Strauss, Partial Differential Equations (2nd Ed., 2008) — Chapter 4',
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapters 5 & 12',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'در هر PDE انتشاری، عمق نفوذ همیشه با ریشه دوم زمان ($\\sqrt{t}$) رشد می‌کند — چه در تحکیم خاک، چه در گرمای بتن و چه در نفوذ کلرید.',
      physicalInterpretationEn:
        'In all diffusion PDEs (consolidation, heat, chlorides), penetration depth scales universally with $\\sqrt{t}$.',
      tieredExercises: [
        {
          id: 'te_f5_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در تحکیم یک‌بعدی، اگر ضخامت لایه رس ۲ برابر شود (با همان ضریب $c_v$ و شرایط زهکشی)، زمان رسیدن به ۵۰٪ تحکیم چند برابر می‌شود؟',
          questionEn: 'If clay layer thickness doubles (same $c_v$ & drainage), how does the time to 50% consolidation change?',
          optionsFa: ['۲ برابر', '۴ برابر', 'نصف', 'تغییری نمی‌کند'],
          optionsEn: ['2×', '4×', '0.5×', 'Unchanged'],
          correctIndex: 1,
          solutionFa: 'از $T_v = c_v t / H_{dr}^2$ داریم $t \\propto H_{dr}^2$؛ پس ۲ برابر شدن ضخامت زمان تحکیم را ۴ برابر می‌کند.',
          solutionEn: 'From $T_v = c_v t/H_{dr}^2$, $t \\propto H_{dr}^2$, so $t$ quadruples.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f5_cover',
          level: 'basic',
          titleFa: 'تمرین تعاملی: قانون مقیاس‌گذاری مربعی در انتشار',
          titleEn: 'Interactive Walkthrough: Quadratic Time Scaling in Diffusion',
          contextFa: 'یک لایه رس با ضخامت $2\\,\\text{m}$ در ۶ ماه به ۵۰٪ تحکیم می‌رسد (داده فرضی).',
          contextEn: 'A $2\\,\\text{m}$ clay layer reaches 50% consolidation in 6 months.',
          steps: [
            {
              id: 'iw_f5_s1',
              promptFa: 'اگر ضخامت لایه $4\\,\\text{m}$ بود، زمان رسیدن به ۵۰٪ تحکیم چند ماه می‌شد؟',
              promptEn: 'For a $4\\,\\text{m}$ thick layer, how many months to 50% consolidation?',
              inputType: 'number',
              unit: 'months',
              expectedNumber: 24,
              tolerance: 0.1,
              hintFa: '$t_2 = 6 \\times (4/2)^2$.',
              hintEn: '$6 \\times (4/2)^2$.',
              simplerExampleFa: 'ضخامت ۲ برابر ← زمان $2^2 = 4$ برابر.',
              simplerExampleEn: 'Double thickness → $4\\times$ time.',
              deeperNoteFa: 'به همین دلیل در پروژه‌های بزرگراه روی رس ضخیم، با نصب زهکش قائم (PVD) طول مسیر $H_{dr}$ را کاهش می‌دهند تا زمان از سال‌ها به ماه‌ها کاهش یابد!',
              deeperNoteEn: 'Installing Prefabricated Vertical Drains (PVDs) slashes $H_{dr}$ and accelerates consolidation from years to months.',
              remedialNoteFa: '$6 \\times 4 = 24$ ماه.',
              remedialNoteEn: '$24$ months.',
              misconceptions: [
                { matchValue: 12, feedbackFa: 'زمان تحکیم با توان دوم ضخامت ($H^2$) متناسب است نه توان اول!', feedbackEn: 'Consolidation time scales with $H^2$, not $H$!' },
              ],
              solutionFa: '$t_2 = 6 \\times 4 = 24$ ماه.',
              solutionEn: '24 months.',
              solutionLatex: 't_2 = 6 \\times \\left(\\frac{4}{2}\\right)^2 = 24\\,\\text{months}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_strauss_2e', 'bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_ch13',
          labelFa: 'تحلیل مودال و سیستم‌های پیوسته (fac07)',
          labelEn: 'Modal Analysis & Continuous Systems (fac07)',
          relationFa: 'توابع ویژه متعامد اشتورم-لیوویل همتای پیوسته بردارهای ویژه مودال هستند.',
          relationEn: 'Orthogonal Sturm-Liouville eigenfunctions are the continuum counterpart of discrete modal vectors.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f5_1',
          category: 'formula',
          frontFa: 'در تحکیم ترزاقی، عامل زمان بی‌بعد $T_v$ چگونه تعریف می‌شود؟',
          frontEn: 'How is Terzaghi’s dimensionless time factor $T_v$ defined?',
          backFa: '$T_v = \\frac{c_v t}{H_{dr}^2}$ که در آن $H_{dr}$ طولانی‌ترین مسیر زهکشی آب حفره‌ای است.',
          backEn: '$T_v = c_v t / H_{dr}^2$, where $H_{dr}$ is the maximum drainage path.',
          latex: 'T_v = \\frac{c_v t}{H_{dr}^2}',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-F6: Continuum Applications of Engineering Mathematics
  // =========================================================================
  f12_f6: {
    subtopicId: 'f12_f6',
    facultyId: 'fac12',
    code: 'MATH-F6',
    titleFa: 'کاربردهای پیوسته ریاضیات مهندسی در ارتعاشات، موج، حرارت و آب زیرزمینی',
    titleEn: 'Continuum Applications: Vibrations, Wave Propagation, Heat Transfer & Groundwater',
    prerequisitesFa: ['جداسازی متغیرها و توابع خاص (درس MATH-F5)'],
    prerequisitesEn: ['Separation of Variables & Special Functions (MATH-F5)'],
    learningObjectivesFa: [
      'به‌کارگیری مدل تیر پیوسته طره‌ای ($EI\\frac{\\partial^4 u}{\\partial z^4} + \\bar{m}\\frac{\\partial^2 u}{\\partial t^2}=0$) برای تخمین فرکانس‌های طبیعی برج‌های بلند و دودکش‌ها.',
      'تحلیل جریان شعاعی چاه‌های آب زیرزمینی با معادله تیس (Theis) و تابع چاه $W(u)$ به‌عنوان کاربرد مستقیم PDE انتشار در مختصات قطبی.',
      'درک مرز میان حل‌های تحلیلی بسته PDE (مسیر F) و ضرورت گذار به روش‌های عددی تفاضل محدود و اجزای محدود (مسیرهای G و K) در هندسه‌های واقعی پیچیده.',
    ],
    learningObjectivesEn: [
      'Estimate natural frequencies of tall buildings and chimneys using the continuous Euler-Bernoulli cantilever beam PDE.',
      'Apply the Theis radial groundwater drawdown PDE solution in cylindrical coordinates.',
      'Recognize when closed-form PDE solutions serve as verification benchmarks for FEM/FDM numerical solvers.',
    ],
    introductionFa:
      'این درس پایانی مسیر F نشان می‌دهد چرا تسلط بر ریاضیات مهندسی (مختلط، فوریه، PDE و توابع خاص) یک مهندس طراح را به تحلیلگر تراز اول تبدیل می‌کند: چه هنگام مدل‌سازی برج ۵۰ طبقه به‌صورت تیر طره‌ای پیوسته، چه در محاسبه افت سطح آب زیرزمینی اطراف چاه پمپاژ، و چه هنگام **راستی‌آزمایی نرم‌افزارهای اجزای محدود** با جواب‌های تحلیلی مرجع!',
    introductionEn:
      'This Track F capstone unites complex analysis, Fourier spectra, and PDEs across continuous tall-building cantilevers, radial groundwater pumping wells (Theis equation), and analytical benchmarking of commercial FEM software.',
    conceptualExplanationFa: [
      '۱. ارتعاش پیوسته تیر طره‌ای (مدل مقدماتی برج‌ها و پایه‌های پل): معادله PDE مرتبه ۴ مکانی و ۲ زمانی $EI u_{zzzz} + \\bar{m} u_{tt} = 0$ با جداسازی متغیرها معادله مشخصه غیرخطی $\\cos(\\beta L)\\cosh(\\beta L) = -1$ را می‌دهد که اولین ریشه آن $\\beta_1 L = 1.8751$ است؛ از اینجا فرکانس پایه برج برابر $\\omega_1 = (1.8751)^2\\sqrt{EI/(\\bar{m}L^4)}$ به‌دست می‌آید.',
      '۲. جریان ناپایدار آب زیرزمینی به سمت چاه (معادله تیس): در سفره محصور با قابلیت انتقال $T$ و ضریب ذخیره $S$، معادله انتشار قطبی $\\frac{\\partial s}{\\partial t} = \\frac{T}{S}\\left(\\frac{\\partial^2 s}{\\partial r^2} + \\frac{1}{r}\\frac{\\partial s}{\\partial r}\\right)$ با پمپاژ ثابت $Q$ به جواب مشهور تیس $s(r,t) = \\frac{Q}{4\\pi T} W(u)$ می‌رسد.',
      '۳. پل به محاسبات عددی (فاز ۶): هندسه‌های واقعی عمران (سازه با بازشوهای نامنظم، خاک لایه‌لایه غیرهمگن، سد با هسته رسی مایل) جواب تحلیلی بسته ندارند؛ بنابراین در مسیر G (محاسبات عددی) و مسیر K (مبانی ریاضی FEM) همین PDEها را روی شبکه عددی گسسته‌سازی می‌کنیم و جواب تحلیلی مسیر F معیار طلایی اعتبارسنجی (Benchmark) کد عددی ما خواهد بود!',
    ],
    conceptualExplanationEn: [
      '1. Continuous cantilever beam PDE $EI u_{zzzz}+\\bar{m}u_{tt}=0$ gives $\\beta_1 L = 1.8751$, yielding an immediate closed-form benchmark for tall-building fundamental frequency.',
      '2. Radial groundwater drawdown obeys the polar diffusion PDE, solved by the Theis well function $s(r,t) = \\frac{Q}{4\\pi T}W(u)$.',
      '3. Analytical PDE benchmarks verify finite-difference and FEM numerical models built in Tracks G and K.',
    ],
    definitions: [
      {
        termFa: 'مسئله محک تحلیلی (Analytical Benchmark)',
        termEn: 'Analytical Verification Benchmark',
        defFa: 'جواب بسته و دقیق یک PDE در هندسه ساده که برای آزمودن صحت مش‌بندی، شرایط مرزی و حلگر نرم‌افزارهای مهندسی (ETABS, PLAXIS, GeoStudio) به کار می‌رود.',
        defEn: 'An exact closed-form PDE solution used to validate mesh convergence and solver setup in FEM software.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرکانس پایه ارتعاش خمشی تیر طره‌ای پیوسته',
        nameEn: 'Fundamental Flexural Frequency of a Continuous Cantilever',
        latex: '\\omega_1 = (1.8751)^2\\sqrt{\\frac{E I}{\\bar{m}\\,L^4}} \\approx 3.516\\sqrt{\\frac{E I}{\\bar{m}\\,L^4}}',
        symbolsFa: '$EI$: سختی خمشی برج/دودکش ($\\text{N}\\cdot\\text{m}^2$)؛ $\\bar{m}$: جرم واحد طول ($\\text{kg/m}$)؛ $L$: ارتفاع کل ($\\text{m}$).',
        symbolsEn: '$EI$: bending stiffness; $\\bar{m}$: mass per unit length; $L$: total height.',
      },
      {
        nameFa: 'معادله افت تراز آب زیرزمینی تیس (Theis) اطراف چاه پمپاژ',
        nameEn: 'Theis Radial Groundwater Drawdown Solution',
        latex: 's(r,t) = \\frac{Q}{4\\pi T}\\,W(u), \\qquad u = \\frac{r^2 S}{4 T t}, \\qquad W(u) = \\int_u^{\\infty} \\frac{e^{-\\xi}}{\\xi}\\,d\\xi',
        symbolsFa: '$s$: افت سطح پیزومتریک ($\\text{m}$)؛ $Q$: دبی پمپاژ ($\\text{m}^3/\\text{s}$)؛ $T$: قابلیت انتقال سفره ($\\text{m}^2/\\text{s}$)؛ $S$: ضریب ذخیره.',
        symbolsEn: '$s$: drawdown; $Q$: pumping rate; $T$: aquifer transmissivity; $S$: storativity.',
      },
    ],
    units: [
      { quantityFa: 'جرم بر واحد طول سازه پیوسته', quantityEn: 'Distributed mass per unit length', siUnit: 'kg/m', noteFa: 'نماد: $\\bar{m}$', noteEn: 'Symbol: $\\bar{m}$' },
      { quantityFa: 'قابلیت انتقال سفره آب زیرزمینی', quantityEn: 'Aquifer transmissivity', siUnit: 'm²/s or m²/day', noteFa: 'نماد: $T$', noteEn: 'Symbol: $T$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تخمین سریع دوره تناوب پایه یک دودکش بتنی پیوسته',
      titleEn: 'Worked Example (Hypothetical): Fundamental Period of a Continuous Concrete Chimney',
      givenFa: 'یک دودکش صنعتی بتنی به ارتفاع $L = 40\\,\\text{m}$ دارای سختی خمشی یکنواخت $EI = 1.6\\times 10^{10}\\,\\text{N}\\cdot\\text{m}^2$ و جرم واحد طول $\\bar{m} = 2500\\,\\text{kg/m}$ (داده فرضی) است. فرکانس طبیعی پایه $\\omega_1$ و دوره تناوب $T_1$ آن را حساب کنید.',
      givenEn: 'A $40\\,\\text{m}$ concrete chimney has $EI=1.6\\times 10^{10}\\,\\text{N}\\cdot\\text{m}^2$ and $\\bar{m}=2500\\,\\text{kg/m}$ (hypothetical). Compute $\\omega_1$ and $T_1$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه عبارت زیر رادیکال $\\frac{EI}{\\bar{m}L^4}$ ($L^4 = 40^4 = 2.56\\times 10^6\\,\\text{m}^4$):',
          en: 'Step 1 — Evaluate $EI / (\\bar{m}L^4)$:',
          latex: '\\frac{1.6\\times 10^{10}}{2500 \\times 2.56\\times 10^6} = \\frac{1.6\\times 10^{10}}{6.4\\times 10^9} = 2.5\\,\\text{s}^{-2}',
        },
        {
          fa: 'گام ۲ — محاسبه $\\omega_1$ و دوره تناوب $T_1 = 2\\pi/\\omega_1$:',
          en: 'Step 2 — Compute $\\omega_1$ and $T_1$:',
          latex: '\\omega_1 = 3.516\\sqrt{2.5} \\approx 5.56\\,\\text{rad/s}, \\qquad T_1 = \\frac{2\\pi}{5.56} \\approx 1.13\\,\\text{s}',
        },
      ],
      answerFa: 'تنها در دو سطر محاسبه دستی، دوره تناوب پایه $T_1 \\approx 1.13\\,\\text{s}$ به دست آمد — محکی طلایی برای بررسی مدل سه‌بعدی اجزای محدود دودکش!',
      answerEn: 'In two lines of hand math, $T_1 \\approx 1.13\\,\\text{s}$ provides an instant benchmark for validating a 3D FEM model!',
    },
    diagramType: 'math_f_pde_civil',
    diagramCaptionFa: 'کاربردهای یکپارچه PDEهای پیوسته در عمران (برج/دودکش، انتشار موج خاک و جریان آب زیرزمینی) به‌عنوان محک مدل‌های عددی.',
    diagramCaptionEn: 'Unified continuum PDE applications (tall cantilevers, soil waves, groundwater) as FEM verification benchmarks.',
    commonMistakesFa: [
      'اطمینان کورکورانه به خروجی نرم‌افزارهای FEM بدون کنترل مرتبه بزرگی جواب با یک مدل تحلیلی پیوسته ساده (مانند $T_1$ طره یا $T_s=4H/V_s$).',
    ],
    commonMistakesEn: [
      'Trusting FEM output blindly without an analytical continuum sanity check ($T_1$ cantilever or $T_s=4H/V_s$).',
    ],
    practicalNotesFa: [
      'از فرمول $\\omega_1 \\propto 1/L^2$ می‌بینیم که اگر ارتفاع برج خمشی ۲ برابر شود (با همان مقطع)، دوره تناوب پایه آن **۴ برابر** می‌شود ($T_1 \\propto L^2$).',
    ],
    practicalNotesEn: [
      'Because $\\omega_1 \\propto 1/L^2$, doubling a flexural cantilever’s height quadruples its fundamental period ($T_1 \\propto L^2$).',
    ],
    exercises: [
      {
        id: 'ex_f6_1',
        questionFa: 'در معادله تیس، اگر دبی پمپاژ چاه $Q$ دو برابر شود (در همان فاصله $r$ و زمان $t$)، افت سطح آب زیرزمینی $s(r,t)$ چه تغییری می‌کند؟',
        questionEn: 'In the Theis equation, if pumping rate $Q$ doubles at fixed $(r,t)$, how does drawdown $s(r,t)$ change?',
        solutionFa: 'چون $u = r^2 S/(4Tt)$ مستقل از $Q$ است و $s$ خطی برحسب $Q$ است، افت سطح آب دقیقاً **۲ برابر** می‌شود.',
        solutionEn: 'Because $u$ is independent of $Q$, drawdown $s(r,t)$ scales linearly and exactly **doubles**.',
        solutionLatex: 's(r,t) \\propto Q \\;\\Longrightarrow\\; s_2 = 2 s_1',
      },
    ],
    summaryFa:
      'ریاضیات مهندسی (مختلط، فوریه، لاپلاس و PDEها) به مهندس عمران هم قدرت حل تحلیلی سامانه‌های پیوسته را می‌دهد و هم معیار دقیق راستی‌آزمایی مدل‌های عددی فازهای بعدی را فراهم می‌آورد.',
    summaryEn:
      'Engineering mathematics equips civil engineers with closed-form continuum models and rigorous verification benchmarks for numerical methods.',
    references: [
      'Heidarzadeh, A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (2025)',
      'Kreyszig, Advanced Engineering Mathematics (11th Ed., 2020) — Chapter 12',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_ode_fourier_lab',
      interactiveSandboxDefaultTab: 'fourier_lab',
      physicalInterpretationFa:
        'همیشه یک حل تحلیلی ساده PDE، خط دفاع اول مهندس در برابر خطاهای واحد، تکیه‌گاه و مش‌بندی در نرم‌افزارهای عددی است.',
      physicalInterpretationEn:
        'A simple closed-form PDE benchmark is the engineer’s first defense against unit, boundary, and mesh errors in FEM software.',
      tieredExercises: [
        {
          id: 'te_f6_1',
          category: 'quiz',
          categoryFa: 'آزمونک مفهومی',
          categoryEn: 'Concept Quiz',
          questionFa: 'در مدل تیر خمشی طره‌ای پیوسته، دوره تناوب پایه $T_1$ با ارتفاع برج $L$ چه رابطه‌ای دارد؟',
          questionEn: 'In a continuous flexural cantilever beam, how does fundamental period $T_1$ scale with height $L$?',
          optionsFa: ['$T_1 \\propto L$', '$T_1 \\propto L^2$', '$T_1 \\propto \\sqrt{L}$', '$T_1 \\propto 1/L$'],
          optionsEn: ['$T_1 \\propto L$', '$T_1 \\propto L^2$', '$T_1 \\propto \\sqrt{L}$', '$T_1 \\propto 1/L$'],
          correctIndex: 1,
          solutionFa: 'چون $\\omega_1 \\propto \\sqrt{EI/(\\bar{m}L^4)} \\propto 1/L^2$ است، پس $T_1 = 2\\pi/\\omega_1 \\propto L^2$.',
          solutionEn: 'Since $\\omega_1 \\propto 1/L^2$, period scales as $T_1 \\propto L^2$.',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_f6_cantilever',
          level: 'basic',
          titleFa: 'تمرین تعاملی: اثر تغییر ارتفاع روی دوره تناوب دودکش',
          titleEn: 'Interactive Walkthrough: Height Scaling of Cantilever Period',
          contextFa: 'یک دودکش بتنی به ارتفاع $20\\,\\text{m}$ دارای دوره تناوب پایه $T_1 = 0.5\\,\\text{s}$ (داده فرضی) است.',
          contextEn: 'A $20\\,\\text{m}$ chimney has fundamental period $T_1 = 0.5\\,\\text{s}$.',
          steps: [
            {
              id: 'iw_f6_s1',
              promptFa: 'اگر دودکشی مشابه با همان مقطع اما ارتفاع $40\\,\\text{m}$ ساخته شود، دوره تناوب پایه $T_2$ چند ثانیه خواهد بود؟',
              promptEn: 'If height doubles to $40\\,\\text{m}$ with identical section, what is $T_2$ (s)?',
              inputType: 'number',
              unit: 's',
              expectedNumber: 2.0,
              tolerance: 0.05,
              hintFa: '$T_2 = T_1 (L_2/L_1)^2 = 0.5 \\times 2^2$.',
              hintEn: '$T_2 = 0.5 \\times (40/20)^2$.',
              simplerExampleFa: 'ارتفاع ۲ برابر ← دوره تناوب ۴ برابر.',
              simplerExampleEn: 'Double height → quadruple period.',
              deeperNoteFa: 'ساختارهای برشی خالص $T \\propto L$ دارند ولی سازه‌های خمشی خالص $T \\propto L^2$.',
              deeperNoteEn: 'Pure shear frames scale as $T \\propto L$, while pure flexural cantilevers scale as $T \\propto L^2$.',
              remedialNoteFa: '$0.5 \\times 4 = 2.0\\,\\text{s}$.',
              remedialNoteEn: '$2.0\\,\\text{s}$.',
              misconceptions: [
                { matchValue: 1, feedbackFa: 'برای تیر خمشی پیوسته $T_1 \\propto L^2$ است نه $L$!', feedbackEn: 'For a flexural cantilever, $T_1 \\propto L^2$, not $L$!' },
              ],
              solutionFa: '$T_2 = 0.5 \\times 2^2 = 2.0\\,\\text{s}$.',
              solutionEn: '$2.0\\,\\text{s}$.',
              solutionLatex: 'T_2 = 0.5 \\times \\left(\\frac{40}{20}\\right)^2 = 2.0\\,\\text{s}',
            },
          ],
        },
      ],
      bibliographyIds: ['bib_heidarzadeh_2025', 'bib_kreyszig_11e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'f8_hydrology',
          labelFa: 'آب زیرزمینی و هیدرولوژی مهندسی (fac08)',
          labelEn: 'Groundwater & Hydrology (fac08)',
          relationFa: 'معادله انتشار قطبی تیس مبنای هیدرولیک چاه‌های آب زیرزمینی است.',
          relationEn: 'Theis radial diffusion PDE underlies groundwater well hydraulics.',
          direction: 'application',
        },
        {
          facultyId: 'fac11',
          lessonId: 'f11_tall',
          labelFa: 'مدل تیر طره‌ای پیوسته برای برج‌ها (fac11)',
          labelEn: 'Continuous Cantilever Model for Tall Buildings (fac11)',
          relationFa: 'تحلیل مقدماتی باد و زلزله برج‌های بلند با مدل تیر پیوسته.',
          relationEn: 'Preliminary wind/seismic analysis of tall buildings via continuous cantilever PDEs.',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_f6_1',
          category: 'formula',
          frontFa: 'ضریب عددی فرکانس پایه تیر طره‌ای پیوسته ($(\\beta_1 L)^2$) تقریباً چقدر است؟',
          frontEn: 'What is the numerical constant $(\\beta_1 L)^2$ for the 1st mode of a continuous cantilever?',
          backFa: '$(1.8751)^2 \\approx 3.516$ در فرمول $\\omega_1 = 3.516\\sqrt{EI/(\\bar{m}L^4)}$.',
          backEn: '$(1.8751)^2 \\approx 3.516$ in $\\omega_1 = 3.516\\sqrt{EI/(\\bar{m}L^4)}$.',
          latex: '\\omega_1 \\approx 3.516\\sqrt{\\frac{EI}{\\bar{m}L^4}}',
        },
      ],
      qualityRubric: { depth25: 23, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
