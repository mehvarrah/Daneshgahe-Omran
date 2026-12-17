/**
 * Faculty 12 — Track G: Numerical Methods for Civil Engineering (مسیر G: محاسبات عددی)
 * Covers all 12 Track G topics across 6 full standard university lessons:
 * - f12_g1 (MATH-G1): Error Analysis, Rounding vs. Truncation Error, Stability & Conditioning
 * - f12_g2 (MATH-G2): Numerical Root-Finding: Bisection, Newton-Raphson & Secant Methods
 * - f12_g3 (MATH-G3): Interpolation, Function Approximation, Numerical Differentiation & Quadrature
 * - f12_g4 (MATH-G4): Numerical Linear Solvers, Iterative Methods & Convergence
 * - f12_g5 (MATH-G5): Numerical ODE Solvers: Euler, Runge-Kutta & Multistep/Time-Integration Methods
 * - f12_g6 (MATH-G6): Introductory Numerical PDE (FDM) & Engineering Software Verification
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'اعداد و سناریوهای به‌کاررفته در مثال‌ها و آزمایشگاه‌های این درس «داده آموزشی فرضی» برای آموزش محاسبات عددی در مهندسی عمران هستند و جایگزین تحلیل اجرایی پروژه نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Numerical examples and lab presets are hypothetical educational data for teaching engineering numerical methods and do not replace official design calculations.';

export const FAC12_TRACK_G_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-G1: Error Analysis, Rounding vs Truncation, Stability & Conditioning
  // =========================================================================
  f12_g1: {
    subtopicId: 'f12_g1',
    facultyId: 'fac12',
    code: 'MATH-G1',
    titleFa: 'خطا، دقت، خطای گردکردن و برش، پایداری و شرطی‌بودن مسئله',
    titleEn: 'Error Analysis, Rounding vs. Truncation Error, Stability & Conditioning',
    prerequisitesFa: [
      'انتگرال معین و بسط تیلور (درس MATH-B5)',
      'حذف گاوسی و دترمینان/وارون ماتریس (درس MATH-D2)',
    ],
    prerequisitesEn: [
      'Definite Integrals & Taylor Expansions (MATH-B5)',
      'Gaussian Elimination & Matrix Inverses (MATH-D2)',
    ],
    learningObjectivesFa: [
      'تفکیک دقیق خطای مطلق، خطای نسبی، خطای برش (Truncation) و خطای گردکردن (Round-off) در اعداد ممیز شناور IEEE-754.',
      'توضیح علت پیدایش گام بهینه $h^*$ در تقابل خطای برش و حذف فاجعه‌بار (Catastrophic Cancellation).',
      'تمایز میان «بدشرط بودن مسئله» ($\\kappa(K)$ بزرگ در ماتریس سختی سازه) و «ناپایداری الگوریتم عددی».',
    ],
    learningObjectivesEn: [
      'Distinguish absolute/relative error, truncation error, and IEEE-754 floating-point round-off error.',
      'Explain the optimal step size $h^*$ arising from the tradeoff between truncation and catastrophic cancellation.',
      'Differentiate problem ill-conditioning (large stiffness $\\kappa(K)$) from numerical algorithm instability.',
    ],
    introductionFa:
      'کامپیوتر اعداد حقیقی را با بی‌نهایت رقم ذخیره نمی‌کند؛ هر محاسبه در نرم‌افزارهای تحلیل سازه و هیدرولیک روی اعداد ممیز شناور محدود (دقت دوگانه $\\varepsilon_{\\text{mach}} \\approx 2.22 \\times 10^{-16}$) انجام می‌شود. وقتی یک تیر بسیار صلب ($k_1 = 10^8$) را به یک فنر بسیار نرم ($k_2 = 10^2$) متصل می‌کنید، حتی با دقیق‌ترین نرم‌افزار جهان تا ۶ رقم از دقت جابه‌جایی از دست می‌رود! شناخت خطای عددی، شرط اول مهندس محاسب هوشیار است.',
    introductionEn:
      'Computers store finite IEEE-754 floating-point numbers ($\\varepsilon_{\\text{mach}} \\approx 2.22 \\times 10^{-16}$). Connecting an ultra-stiff member ($k_1 = 10^8$) to a soft spring ($k_2 = 10^2$) can lose 6 digits of accuracy even in double precision. Mastering error analysis is the first defense of a responsible civil engineer.',
    conceptualExplanationFa: [
      '۱. خطای مطلق و نسبی: اگر مقدار دقیق $x$ و مقدار عددی $\\tilde{x}$ باشد، خطای مطلق $E_a = |x - \\tilde{x}|$ و خطای نسبی $E_r = |x - \\tilde{x}|/|x|$ است. خطای ۱ میلی‌متری در ضخامت ورق ۱۰ میلی‌متری فاجعه است ($10\\%$) اما در طول پل ۱۰۰ متری ناچیز ($0.001\\%$).',
      '۲. خطای برش در برابر خطای گردکردن: خطای برش ناشی از قطع کردن یک فرآیند ریاضی نامتناهی (مانند حذف جملات مرتبه بالاتر بسط تیلور در تفاضل محدود) است و با کوچک شدن گام $h$ کاهش می‌یابد. خطای گردکردن ناشی از نمایش محدود اعداد در حافظه است و در تفریق دو عدد بسیار نزدیک ($f(x+h)-f(x)$) با کوچک شدن بیش‌ازحد $h$ منفجر می‌شود.',
      '۳. بدشرطی مسئله در برابر ناپایداری الگوریتم: عدد شرطی $\\kappa(\\mathbf{K}) = \\|\\mathbf{K}\\|\\|\\mathbf{K}^{-1}\\|$ خاصیت ذاتی مدل فیزیکی-ریاضی است؛ اگر $\\kappa \\approx 10^p$ باشد، حدود $p$ رقم معنی‌دار در حل $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ از دست می‌رود. اما «ناپایداری» ویژگی روش حل است (مثلاً نبود محورگیری جزئی در حذف گاوسی یا گام زمانی بیش‌ازحد بزرگ در اویلر صریح).',
      '۴. تفاوت جواب دقیق، تقریبی و عددی: جواب دقیق از حل بسته تحلیلی می‌آید (فقط برای هندسه‌های ساده)؛ جواب تقریبی با ساده‌سازی فیزیکی یا بسط تحلیلی به دست می‌آید؛ جواب عددی با الگوریتم گسسته روی کامپیوتر محاسبه می‌شود و همیشه باید با کران خطا و آزمون همگرایی همراه باشد.',
    ],
    conceptualExplanationEn: [
      '1. Absolute vs. relative error: $E_a = |x - \\tilde{x}|$ and $E_r = |x - \\tilde{x}|/|x|$. Relative error scales properly across engineering magnitudes.',
      '2. Truncation vs. round-off: truncation comes from chopping infinite series/limits (shrinks with $h$); round-off/cancellation comes from finite precision and dividing nearly equal numbers (grows as $\\varepsilon_{\\text{mach}}/h$).',
      '3. Conditioning vs. stability: $\\kappa(\\mathbf{K})$ is intrinsic to the physical/mathematical problem (~$\\log_{10}\\kappa$ digits lost); stability is a property of the chosen numerical algorithm.',
      '4. Exact vs. approximate vs. numerical solutions: every numerical solution requires error bounds and convergence verification.',
    ],
    definitions: [
      {
        termFa: 'اپسیلون ماشین ($\\varepsilon_{\\text{mach}}$)',
        termEn: 'Machine Epsilon ($\\varepsilon_{\\text{mach}}$)',
        defFa: 'کوچک‌ترین عدد مثبتی که در ممیز شناور کامپیوتر شرط $1 + \\varepsilon_{\\text{mach}} > 1$ را برقرار کند؛ در دقت دوگانه IEEE-754 برابر $2^{-52} \\approx 2.22 \\times 10^{-16}$.',
        defEn: 'Smallest positive number satisfying $1 + \\varepsilon_{\\text{mach}} > 1$ in floating-point arithmetic ($\\approx 2.22 \\times 10^{-16}$ in IEEE-754 double).',
      },
      {
        termFa: 'حذف فاجعه‌بار (Catastrophic Cancellation)',
        termEn: 'Catastrophic Cancellation',
        defFa: 'از دست رفتن شدید ارقام معنی‌دار هنگام تفریق دو عدد تقریباً مساوی (مانند $f(x+h)-f(x)$ برای $h$ بسیار کوچک).',
        defEn: 'Severe loss of significant digits when subtracting two nearly equal floating-point numbers.',
      },
      {
        termFa: 'عدد شرطی ماتریس ($\\kappa_2(\\mathbf{K})$)',
        termEn: 'Matrix Condition Number ($\\kappa_2(\\mathbf{K})$)',
        defFa: 'برای ماتریس سختی متقارن مثبت معین برابر نسبت بزرگ‌ترین به کوچک‌ترین مقدار ویژه ($\\lambda_{\\max}/\\lambda_{\\min}$) که ضریب بزرگنمایی خطای نسبی است.',
        defEn: 'For symmetric positive definite stiffness matrices, $\\lambda_{\\max}/\\lambda_{\\min}$, bounding relative error amplification.',
      },
    ],
    formulas: [
      {
        nameFa: 'مجموع خطای برش و گردکردن در تفاضل مرکزی و گام بهینه',
        nameEn: 'Total Central-Difference Error & Optimal Step Size',
        latex: 'E_{\\text{tot}}(h) \\approx \\frac{|f\'\'\'(x)|}{6}h^2 + \\frac{2\\varepsilon_{\\text{mach}}|f(x)|}{h}, \\qquad h^*_{\\text{cen}} \\approx \\left(\\frac{3\\varepsilon_{\\text{mach}}|f|}{|f\'\'\'|}\\right)^{1/3}',
        symbolsFa: '$h$: گام مشتق‌گیری عددی؛ $\\varepsilon_{\\text{mach}}$: دقت نسبی ممیز شناور؛ $h^*_{\\text{cen}}$: گام بهینه حداقل‌کننده خطای کل.',
        symbolsEn: '$h$: step size; $\\varepsilon_{\\text{mach}}$: machine epsilon; $h^*_{\\text{cen}}$: optimal step minimizing total error.',
      },
      {
        nameFa: 'کران بزرگنمایی خطا در دستگاه معادلات خطی سازه',
        nameEn: 'Linear System Perturbation Bound (Conditioning)',
        latex: '\\frac{\\|\\delta \\mathbf{u}\\|}{\\|\\mathbf{u}\\|} \\le \\kappa(\\mathbf{K})\\,\\frac{\\|\\delta \\mathbf{F}\\|}{\\|\\mathbf{F}\\|}, \\qquad \\text{Digits lost} \\approx \\log_{10}\\!\\big(\\kappa(\\mathbf{K})\\big)',
        symbolsFa: '$\\mathbf{K}$: ماتریس سختی سازه؛ $\\delta\\mathbf{F}$: اختلال بار یا خطای گردکردن؛ $\\kappa(\\mathbf{K})$: عدد شرطی.',
        symbolsEn: '$\\mathbf{K}$: stiffness matrix; $\\delta\\mathbf{F}$: load/rounding perturbation; $\\kappa(\\mathbf{K})$: condition number.',
      },
    ],
    units: [
      { quantityFa: 'خطای نسبی و عدد شرطی', quantityEn: 'Relative Error & Condition Number', siUnit: 'dimensionless', noteFa: 'بی‌بعد (معمولاً به‌صورت درصد یا توان ۱۰ بیان می‌شود)', noteEn: 'Dimensionless ratio or powers of 10' },
      { quantityFa: 'نسبت سختی اعضا', quantityEn: 'Element Stiffness Ratio', siUnit: 'dimensionless', noteFa: 'نسبت $k_1/k_2$ در مدل سازه‌ای', noteEn: 'Ratio $k_1/k_2$ in structural models' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): اثر نسبت سختی $10^6$ در دو فنر متوالی سازه',
      titleEn: 'Worked Example (Hypothetical): Effect of $10^6$ Stiffness Ratio in Two Series Springs',
      givenFa: 'در یک مدل ساده‌شده اتصال تیر صلب به فنر نرم (داده آموزشی فرضی)، دو فنر متوالی با سختی‌های $k_1 = 10^8\\,\\text{kN/m}$ و $k_2 = 10^2\\,\\text{kN/m}$ داریم. عدد شرطی ماتریس سختی $\\mathbf{K}$ و تعداد ارقام ازدست‌رفته در محاسبات دقت دوگانه را برآورد کنید.',
      givenEn: 'Two series springs have $k_1 = 10^8\\,\\text{kN/m}$ and $k_2 = 10^2\\,\\text{kN/m}$ (hypothetical data). Estimate $\\kappa_2(\\mathbf{K})$ and digits of accuracy lost in double precision.',
      steps: [
        {
          fa: 'گام ۱ — تشکیل ماتریس سختی کل $2\\times 2$ سیستم دو فنر متوالی:',
          en: 'Step 1 — Assemble the $2\\times 2$ global stiffness matrix:',
          latex: '\\mathbf{K} = \\begin{bmatrix} k_1 + k_2 & -k_2 \\\\ -k_2 & k_2 \\end{bmatrix} = \\begin{bmatrix} 10^8 + 100 & -100 \\\\ -100 & 100 \\end{bmatrix}',
        },
        {
          fa: 'گام ۲ — تقریب مقادیر ویژه بزرگ‌ترین و کوچک‌ترین ($k_1 \\gg k_2$):',
          en: 'Step 2 — Estimate extreme eigenvalues for $k_1 \\gg k_2$:',
          latex: '\\lambda_{\\max} \\approx k_1 + k_2 \\approx 10^8, \\qquad \\lambda_{\\min} = \\frac{\\det(\\mathbf{K})}{\\lambda_{\\max}} = \\frac{k_1 k_2}{\\lambda_{\\max}} \\approx k_2 = 10^2',
        },
        {
          fa: 'گام ۳ — محاسبه عدد شرطی و ارقام دقت ازدست‌رفته:',
          en: 'Step 3 — Compute condition number and digits lost:',
          latex: '\\kappa_2(\\mathbf{K}) = \\frac{\\lambda_{\\max}}{\\lambda_{\\min}} \\approx \\frac{10^8}{10^2} = 10^6 \\;\\Longrightarrow\\; \\log_{10}(\\kappa_2) = 6\\text{ digits lost}',
        },
      ],
      answerFa: 'عدد شرطی $\\kappa_2(\\mathbf{K}) \\approx 10^6$ است؛ یعنی از ۱۶ رقم دقت دوگانه حدود ۶ رقم از دست می‌رود (اگر دقت تک‌دقت ۷رقمی باشد تقریباً کل جواب بی‌اعتبار می‌شود!).',
      answerEn: '$\\kappa_2(\\mathbf{K}) \\approx 10^6$, losing ~6 digits out of 16 in double precision (and destroying single-precision accuracy).',
    },
    diagramType: 'math_g_error_conditioning',
    diagramCaptionFa: 'سمت چپ: منحنی V تقابل خطای برش و گردکردن برای یافتن گام بهینه $h^*$؛ سمت راست: بزرگنمایی خطا در مدل سازه‌ای با اختلاف سختی $10^6$.',
    diagramCaptionEn: 'Left: V-curve showing optimal step $h^*$ between truncation and round-off; Right: error amplification for $k_1/k_2 = 10^6$.',
    commonMistakesFa: [
      'تصور اینکه هرچه گام مشتق‌گیری $h$ را کوچک‌تر کنیم (مثلاً $10^{-15}$) دقت همیشه بیشتر می‌شود؛ در عمل حذف فاجعه‌بار خطا را تا $100\\%$ افزایش می‌دهد.',
      'قرار دادن اعضای مصنوعی با سختی $E = 10^{12}$ به‌جای قید صلب (Rigid Diaphragm/Link) در نرم‌افزارهای سازه‌ای که موجب بدشرطی شدید و خطای صفرشدن محور (Zero Pivot) می‌شود.',
    ],
    commonMistakesEn: [
      'Assuming smaller finite-difference step $h$ always improves accuracy; below $h^*$, catastrophic cancellation destroys precision.',
      'Modeling rigid links with artificially huge $E$ instead of kinematic constraints, triggering ill-conditioning and pivot warnings.',
    ],
    practicalNotesFa: [
      'همیشه هشدارهای «Loss of Precision» یا «Ill-Conditioned Stiffness Matrix» نرم‌افزارهای ETABS/SAP2000/OpenSees را جدی بگیرید و نسبت سختی اعضای مجاور و مهاربندی گره‌ها را کنترل کنید.',
      'در محاسبات عددی، از تفاضل مرکزی $O(h^2)$ به‌جای تفاضل پیشرو $O(h)$ استفاده کنید؛ هم دقت بالاتر دارد و هم گام بهینه بزرگ‌تر ($h^* \\sim \\varepsilon^{1/3}$ در برابر $\\varepsilon^{1/2}$).',
    ],
    practicalNotesEn: [
      'Never ignore ill-conditioning or lost-digit warnings in structural software; check support restraints and extreme member stiffness contrasts.',
      'Prefer central differences $O(h^2)$ over forward differences $O(h)$ to attain higher accuracy at a safer optimal step $h^*$.',
    ],
    exercises: [
      {
        id: 'ex_g1_1',
        questionFa: 'اگر در دقت دوگانه ($\\varepsilon_{\\text{mach}} \\approx 2.2 \\times 10^{-16}$) ماتریس سختی یک پل دارای عدد شرطی $\\kappa_2(\\mathbf{K}) = 10^{11}$ باشد، تقریباً چند رقم معنی‌دار معتبر در بردار جابه‌جایی باقی می‌ماند؟',
        questionEn: 'In double precision ($\\sim 16$ digits), how many reliable digits remain if a bridge stiffness matrix has $\\kappa_2(\\mathbf{K}) = 10^{11}$?',
        solutionFa: 'تعداد ارقام ازدست‌رفته حدود $\\log_{10}(10^{11}) = 11$ رقم است؛ پس تنها حدود $16 - 11 = 5$ رقم معنی‌دار معتبر باقی می‌ماند و مدل نیاز به بازبینی قیدها/سختی‌ها دارد.',
        solutionEn: 'Roughly $\\log_{10}(10^{11}) = 11$ digits are lost, leaving only ~5 reliable digits; model conditioning should be improved.',
        solutionLatex: '\\text{Remaining digits} \\approx 16 - \\log_{10}(10^{11}) = 5',
      },
      {
        id: 'ex_g1_2',
        questionFa: 'چرا در تفاضل پیشرو $[f(x+h)-f(x)]/h$ اگر $h$ را از $10^{-2}$ به $10^{-3}$ کاهش دهیم خطای برش ۱۰ برابر کم می‌شود، اما از $10^{-10}$ به $10^{-12}$ خطا افزایش می‌یابد؟',
        questionEn: 'Why does shrinking $h$ from $10^{-2}$ to $10^{-3}$ cut forward-difference error 10x, whereas shrinking $h$ from $10^{-10}$ to $10^{-12}$ increases error?',
        solutionFa: 'در $h$های بزرگ خطای برش $O(h)$ غالب است و با کوچک شدن $h$ کم می‌شود؛ اما زیر $h^* \\approx \\sqrt{\\varepsilon_{\\text{mach}}} \\approx 10^{-8}$ خطای گردکردن $O(\\varepsilon_{\\text{mach}}/h)$ غالب شده و با کوچک‌تر شدن $h$ افزایش می‌یابد.',
        solutionEn: 'Above $h^* \\approx 10^{-8}$ truncation $O(h)$ dominates; below $h^*$ round-off cancellation $O(\\varepsilon_{\\text{mach}}/h)$ dominates and grows.',
      },
    ],
    summaryFa:
      'دقت عددی حاصل تعادل میان خطای برش و خطای گردکردن است؛ همچنین مهندس عمران باید تفاوت «بدشرطی ذاتی مدل» ($\\kappa(\\mathbf{K})$ بالا) و «ناپایداری الگوریتم حل» را بشناسد تا خروجی نرم‌افزارها را به درستی ارزیابی کند.',
    summaryEn:
      'Numerical accuracy balances truncation against round-off error; distinguishing intrinsic problem conditioning ($\\kappa$) from algorithmic instability is essential for auditing engineering software.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 3–4',
      'Burden, Faires & Burden, Numerical Analysis (10th Ed., 2016) — Chapter 1',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'numeric_error_lab',
      physicalInterpretationFa:
        'عدد شرطی بالا در سازه یعنی دو جهت با سختی کاملاً متفاوت (مثل عضو صلب در کنار مکانیزم نرم)؛ کوچک‌ترین خطای گردکردن در بار می‌تواند به حرکت بزرگ در جهت نرم ترجمه شود.',
      physicalInterpretationEn:
        'High stiffness conditioning means extreme contrast between stiff and soft modes, magnifying tiny load/rounding perturbations into large soft-mode displacements.',
      tieredExercises: [
        {
          id: 'te_g1_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'کدام گزینه بیانگر «بدشرطی مسئله» (و نه ناپایداری الگوریتم) است؟',
          questionEn: 'Which statement describes problem ill-conditioning rather than algorithmic instability?',
          optionsFa: [
            'اتصال یک فنر با سختی $10^9$ به فنری با سختی $10^2$ در مدل سازه‌ای',
            'انتخاب گام زمانی بزرگ‌تر از $2/k$ در روش اویلر صریح',
            'انجام حذف گاوسی بدون محورگیری جزئی روی ماتریس خوش‌شرط',
            'انتخاب تعداد تکرار کم در روش نیوتن-رافسون',
          ],
          optionsEn: [
            'Connecting a $10^9$ stiff spring to a $10^2$ soft spring in a structural model',
            'Choosing $\\Delta t > 2/k$ in explicit Euler time stepping',
            'Running Gaussian elimination without pivoting on a well-conditioned matrix',
            'Stopping Newton-Raphson after too few iterations',
          ],
          correctIndex: 0,
          solutionFa: 'گزینه ۱ خاصیت ذاتی مدل فیزیکی-ماتریسی است که عدد شرطی $\\kappa(\\mathbf{K})$ را بالا می‌برد؛ سه گزینه دیگر مربوط به انتخاب الگوریتم یا پارامتر حلگر هستند.',
          solutionEn: 'Option 1 is intrinsic to the matrix/model itself ($\\kappa(\\mathbf{K})$); the others are solver/algorithmic choices.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_burden_10e', 'bib_golub_4e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_stiffness',
          labelFa: 'عدد شرطی و بدشرطی ماتریس سختی سازه (fac02)',
          labelEn: 'Structural Stiffness Matrix Conditioning (fac02)',
          relationFa: 'کاربرد مستقیم عدد شرطی $\\kappa_2(\\mathbf{K})$ و خطای ارقام در تحلیل ماتریسی سازه‌ها',
          relationEn: 'Direct application of $\\kappa_2(\\mathbf{K})$ and lost digits in structural matrix analysis',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g1_1',
          category: 'comparison',
          frontFa: 'تفاوت خطای برش (Truncation) و خطای گردکردن (Round-off) چیست؟',
          frontEn: 'What is the difference between truncation and round-off error?',
          backFa: 'خطای برش از حذف جملات بسط ریاضی ناشی می‌شود (با کاهش $h$ کم می‌شود)؛ خطای گردکردن از محدودیت بیت‌های ممیز شناور ناشی می‌شود (در تفریق‌های $h$ بسیار کوچک افزایش می‌یابد).',
          backEn: 'Truncation comes from cutting infinite mathematical expansions (decreases with $h$); round-off comes from finite floating-point bits (grows as $1/h$ in finite differences).',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-G2: Numerical Root-Finding (Bisection, Newton-Raphson & Secant)
  // =========================================================================
  f12_g2: {
    subtopicId: 'f12_g2',
    facultyId: 'fac12',
    code: 'MATH-G2',
    titleFa: 'حل عددی معادلات غیرخطی: نصف‌کردن، نیوتن-رافسون و سکانت',
    titleEn: 'Numerical Root-Finding: Bisection, Newton-Raphson & Secant Methods',
    prerequisitesFa: ['تحلیل خطای عددی (درس MATH-G1)', 'مشتق و خط مماس (درس MATH-B2)'],
    prerequisitesEn: ['Numerical Error Analysis (MATH-G1)', 'Derivatives & Tangent Lines (MATH-B2)'],
    learningObjectivesFa: [
      'فرمول‌بندی معادلات ضمنی عمران (کلبروک-وایت، عمق نرمال مانینگ و تعادل غیرخطی سازه) به شکل استاندارد $f(x)=0$.',
      'اجرا و مقایسه سه الگوریتم پایه: نصف‌کردن (همگرایی تضمینی خطی)، نیوتن-رافسون (همگرایی سریع درجه دوم) و سکانت (بدون نیاز به مشتق تحلیلی).',
      'تشخیص شرایط شکست نیوتن-رافسون (مشتق صفر، حدس اولیه نامناسب) و کاربرد روش‌های ترکیبی امن.',
    ],
    learningObjectivesEn: [
      'Formulate implicit civil equations (Colebrook-White, Manning normal depth, nonlinear pushover) as $f(x)=0$.',
      'Compare Bisection (guaranteed linear), Newton-Raphson (fast quadratic), and Secant (derivative-free superlinear).',
      'Diagnose Newton-Raphson failure modes (zero tangent, poor initial guess) and use safeguarded bracketed methods.',
    ],
    introductionFa:
      'در مهندسی عمران بسیاری از معادلات کلیدی هیچ فرمول جبری بسته‌ای ندارند: ضریب اصطکاک لوله $f$ در معادله کلبروک-وایت دو طرف معادله در داخل لگاریتم و رادیکال ظاهر می‌شود؛ عمق نرمال $y_n$ در کانال ذوزنقه‌ای یک معادله غیرخطی با توان $5/3$ است؛ و در تحلیل پوش‌آور لرزه‌ای، تعادل سازه غیرخطی در هر گام بارگذاری فقط با تکرار نیوتن-رافسون حل می‌شود.',
    introductionEn:
      'Key civil engineering equations cannot be solved in closed form: Colebrook-White pipe friction $f$, trapezoidal open-channel normal depth $y_n$, and nonlinear pushover equilibrium all require iterative root-finding algorithms.',
    conceptualExplanationFa: [
      '۱. روش نصف‌کردن (Bisection): اگر $f(x)$ روی $[a,b]$ پیوسته باشد و $f(a)\\cdot f(b) < 0$، وجود حداقل یک ریشه تضمین است. در هر گام بازه نصف می‌شود؛ خطای پس از $n$ گام دقیقاً $(b-a)/2^n$ است (کند ولی شکست‌ناپذیر).',
      '۲. روش نیوتن-رافسون (Newton-Raphson): در نقطه $x_n$ خط مماس بر منحنی را رسم می‌کنیم و محل تقاطع آن با محور $x$ را به‌عنوان تقریب بعدی $x_{n+1} = x_n - f(x_n)/f\'(x_n)$ می‌گیریم. نزدیک ریشه ساده، تعداد ارقام درست در هر تکرار **دو برابر** می‌شود (همگرایی درجه دوم: $|e_{n+1}| \\approx C |e_n|^2$).',
      '۳. روش سکانت (Secant): وقتی محاسبه مشتق تحلیلی $f\'(x)$ دشوار یا پرهزینه است (مثلاً در شبیه‌سازهای پیچیده)، مشتق را با شیب خط قاطع دو گام اخیر جایگزین می‌کنیم؛ مرتبه همگرایی برابر نسبت طلایی $p \\approx 1.618$ است.',
      '۴. کاربرد در تحلیل غیرخطی سازه: در تحلیل پوش‌آور (Pushover)، معادله تعادل $\\mathbf{R}(\\mathbf{u}) - \\mathbf{F}_{\\text{ext}} = \\mathbf{0}$ با نسخه برداری نیوتن-رافسون حل می‌شود که در آن مشتق $f\'(x)$ همان **ماتریس سختی مماسی** $\\mathbf{K}_T$ است!',
    ],
    conceptualExplanationEn: [
      '1. Bisection: bracket $[a,b]$ with $f(a)f(b)<0$; halving guarantees error $(b-a)/2^n$ (slow but rock-solid).',
      '2. Newton-Raphson: $x_{n+1} = x_n - f(x_n)/f\'(x_n)$ gives quadratic convergence near simple roots (doubling accurate digits each step).',
      '3. Secant method: replaces $f\'(x_n)$ by the finite slope between $x_n$ and $x_{n-1}$, achieving superlinear order $\\phi \\approx 1.618$.',
      '4. Pushover link: multivariate Newton-Raphson uses the tangent stiffness matrix $\\mathbf{K}_T = \\partial \\mathbf{R}/\\partial \\mathbf{u}$ to eliminate unbalanced nodal forces.',
    ],
    definitions: [
      {
        termFa: 'همگرایی درجه دوم (Quadratic Convergence)',
        termEn: 'Quadratic Convergence',
        defFa: 'رفتاری که در آن خطای گام بعد با مجذور خطای گام فعلی متناسب است ($|e_{n+1}| \\le C|e_n|^2$)؛ یعنی اگر خطا $10^{-3}$ باشد در گام بعد به حدود $10^{-6}$ می‌رسد.',
        defEn: 'Error shrinks as the square of the previous error ($|e_{n+1}| \\le C|e_n|^2$), roughly doubling correct digits per iteration.',
      },
      {
        termFa: 'معیار توقف (Stopping Criterion)',
        termEn: 'Stopping Criterion',
        defFa: 'شرط خاتمه حلقه تکرار؛ در عمل بهتر است هر دو شرط کوچک‌شدن گام $|x_{n+1}-x_n| \\le \\varepsilon_x$ و کوچک‌شدن باقیمانده $|f(x_{n+1})| \\le \\varepsilon_f$ هم‌زمان کنترل شوند.',
        defEn: 'Iteration termination test; best practice checks both step tolerance $|x_{n+1}-x_n| \\le \\varepsilon_x$ and residual $|f(x_{n+1})| \\le \\varepsilon_f$.',
      },
    ],
    formulas: [
      {
        nameFa: 'رابطه تکرار نیوتن-رافسون و سکانت',
        nameEn: 'Newton-Raphson & Secant Iteration Formulas',
        latex: 'x_{n+1} = x_n - \\frac{f(x_n)}{f\'(x_n)}, \\qquad x_{n+1} = x_n - f(x_n)\\frac{x_n - x_{n-1}}{f(x_n) - f(x_{n-1})}',
        symbolsFa: '$x_n$: تقریب ریشه در تکرار $n$؛ $f\'(x_n)$: مشتق در نقطه فعلی (یا ماتریس ژاکوبین در سیستم‌های چندمتغیره).',
        symbolsEn: '$x_n$: iterate at step $n$; $f\'(x_n)$: local derivative (or Jacobian / tangent stiffness in multivariable systems).',
      },
      {
        nameFa: 'فرمول ضمنی کلبروک-وایت برای ضریب اصطکاک لوله',
        nameEn: 'Implicit Colebrook-White Pipe Friction Equation',
        latex: 'g(u) = u + 2\\log_{10}\\!\\left(\\frac{\\varepsilon/D}{3.7} + \\frac{2.51\\,u}{\\operatorname{Re}}\\right) = 0, \\qquad u = \\frac{1}{\\sqrt{f}}',
        symbolsFa: '$f$: ضریب اصطکاک دارسی-ویسباخ؛ $\\varepsilon/D$: زبری نسبی لوله؛ $\\operatorname{Re}$: عدد رینولدز جریان.',
        symbolsEn: '$f$: Darcy-Weisbach friction factor; $\\varepsilon/D$: relative pipe roughness; $\\operatorname{Re}$: Reynolds number.',
      },
    ],
    units: [
      { quantityFa: 'ضریب اصطکاک لوله و عدد رینولدز', quantityEn: 'Friction Factor & Reynolds Number', siUnit: 'dimensionless', noteFa: 'بی‌بعد ($f$ و $\\operatorname{Re}$)', noteEn: 'Dimensionless ($f$ and $\\operatorname{Re}$)' },
      { quantityFa: 'عمق نرمال جریان در کانال باز', quantityEn: 'Open-Channel Normal Depth', siUnit: 'm', noteFa: 'نماد: $y_n$', noteEn: 'Symbol: $y_n$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): حل معادله کلبروک-وایت با نیوتن-رافسون',
      titleEn: 'Worked Example (Hypothetical): Solving Colebrook-White via Newton-Raphson',
      givenFa: 'در یک لوله انتقال آب (داده آموزشی فرضی) با عدد رینولدز $\\operatorname{Re} = 10^5$ و زبری نسبی $\\varepsilon/D = 0.001$، با تغییر متغیر $u = 1/\\sqrt{f}$ و حدس اولیه $u_0 = 6.5$، دو تکرار نیوتن-رافسون انجام دهید و ضریب اصطکاک $f$ را بیابید.',
      givenEn: 'For a water pipe with $\\operatorname{Re} = 10^5$ and $\\varepsilon/D = 0.001$ (hypothetical), perform two Newton-Raphson steps on $u = 1/\\sqrt{f}$ starting from $u_0 = 6.5$ to find $f$.',
      steps: [
        {
          fa: 'گام ۱ — تعریف تابع $g(u)$ و مشتق دقیق $g\'(u)$:',
          en: 'Step 1 — Define $g(u)$ and its exact derivative $g\'(u)$:',
          latex: 'g(u) = u + 2\\log_{10}\\!\\left(2.7027\\times 10^{-4} + 2.51\\times 10^{-5}\\,u\\right), \\quad g\'(u) = 1 + \\frac{2}{\\ln 10}\\frac{2.51\\times 10^{-5}}{2.7027\\times 10^{-4} + 2.51\\times 10^{-5}u}',
        },
        {
          fa: 'گام ۲ — تکرار اول در $u_0 = 6.5$:',
          en: 'Step 2 — First iteration at $u_0 = 6.5$:',
          latex: 'g(6.5) \\approx 6.5 + 2\\log_{10}(4.3342\\times 10^{-4}) = -0.2262, \\quad g\'(6.5) \\approx 1.0503 \\;\\Rightarrow\\; u_1 = 6.5 - \\frac{-0.2262}{1.0503} \\approx 6.7154',
        },
        {
          fa: 'گام ۳ — تکرار دوم در $u_1 = 6.7154$ و تبدیل به $f = 1/u^2$:',
          en: 'Step 3 — Second iteration at $u_1 = 6.7154$ and recover $f = 1/u^2$:',
          latex: 'g(6.7154) \\approx -0.00059 \\;\\Rightarrow\\; u_2 \\approx 6.7159, \\qquad f = \\frac{1}{u_2^2} \\approx 0.02217',
        },
      ],
      answerFa: 'تنها در ۲ تکرار نیوتن-رافسون، ضریب اصطکاک لوله با دقت ۵ رقم معنی‌دار برابر $f \\approx 0.02217$ به دست آمد!',
      answerEn: 'In just 2 Newton-Raphson iterations, $f \\approx 0.02217$ converges to 5 significant digits.',
    },
    diagramType: 'math_g_root_quadrature',
    diagramCaptionFa: 'سمت چپ: هندسه همگرایی سریع خط مماس نیوتن-رافسون به ریشه $x^*$؛ سمت راست: نقاط گاوس در انتگرال‌گیری عددی.',
    diagramCaptionEn: 'Left: geometric quadratic convergence of Newton-Raphson tangents; Right: Gauss quadrature nodes.',
    commonMistakesFa: [
      'شروع نیوتن-رافسون نزدیک نقطه افقی ($f\'(x_0) \\approx 0$) که باعث پرتاب شدن تقریب بعدی به خارج از دامنه فیزیکی (مثلاً عمق آب منفی!) می‌شود.',
      'توقف الگوریتم تنها بر اساس $|x_{n+1}-x_n| < 10^{-4}$ بدون کنترل مقدار باقیمانده $|f(x)|$ یا برعکس.',
    ],
    commonMistakesEn: [
      'Starting Newton-Raphson near a flat slope ($f\'(x_0) \\approx 0$), shooting iterates outside the physical domain (e.g., negative water depth).',
      'Checking only step size $|\\Delta x|$ without verifying the residual $|f(x)|$.',
    ],
    practicalNotesFa: [
      'در حلگرهای صنعتی (مانند `scipy.optimize.brentq`) از ترکیب امن نصف‌کردن و سکانت/معکوس درجه‌دو (روش برنت) استفاده می‌شود تا هم سرعت بالا و هم تضمین همگرایی حفظ شود.',
      'برای معادله کلبروک-وایت، تقریب صریح هالند (Haaland) حدس اولیه فوق‌العاده‌ای می‌دهد که نیوتن-رافسون را در ۱ تا ۲ گام به دقت ماشین می‌رساند.',
    ],
    practicalNotesEn: [
      'Production solvers (like `scipy.optimize.brentq`) combine bracketing with superlinear steps for both speed and safety.',
      'Using the explicit Haaland formula as the initial guess lets Newton-Raphson solve Colebrook-White to machine precision in 1–2 steps.',
    ],
    exercises: [
      {
        id: 'ex_g2_1',
        questionFa: 'برای یافتن ریشه یک معادله روی بازه $[1, 3]$ با دقت خطای کمتر از $10^{-3}$ با روش نصف‌کردن، حداقل چند تکرار لازم است؟',
        questionEn: 'How many bisection iterations are needed on $[1, 3]$ to guarantee error below $10^{-3}$?',
        solutionFa: 'شرط $(3-1)/2^n < 10^{-3} \\Rightarrow 2^{n-1} > 1000 \\Rightarrow n - 1 \\ge 10 \\Rightarrow n = 11$ تکرار.',
        solutionEn: '$2/2^n < 10^{-3} \\Rightarrow 2^{n-1} > 1000 \\Rightarrow n = 11$ iterations.',
        solutionLatex: '\\frac{3 - 1}{2^n} < 10^{-3} \\;\\Rightarrow\\; n = 11',
      },
    ],
    summaryFa:
      'روش‌های نصف‌کردن، نیوتن-رافسون و سکانت ستون حل معادلات غیرخطی مهندسی عمران از هیدرولیک لوله‌ها تا تحلیل پوش‌آور سازه هستند؛ انتخاب حدس اولیه فیزیکی و معیار توقف دوگانه کلید پایداری آن‌هاست.',
    summaryEn:
      'Bisection, Newton-Raphson, and Secant methods solve implicit civil equations from pipe hydraulics to nonlinear pushover, relying on physical initial guesses and dual stopping criteria.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 5–6',
      'Burden, Faires & Burden, Numerical Analysis (10th Ed., 2016) — Chapter 2',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'numeric_error_lab',
      physicalInterpretationFa:
        'در هر تکرار نیوتن-رافسون، ما سیستم غیرخطی واقعی را به‌طور موضعی با یک سیستم خطی (خط مماس یا سختی مماسی $\\mathbf{K}_T$) تقریب می‌زنیم و بار نامتعادل را تا صفر شدن کاهش می‌دهیم.',
      physicalInterpretationEn:
        'Each Newton-Raphson step locally linearizes the nonlinear physics via tangent stiffness $\\mathbf{K}_T$ until unbalanced residual forces vanish.',
      tieredExercises: [
        {
          id: 'te_g2_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'در یک مسئله غیرخطی سازه، اگر نزدیک ریشه ساده خطای نیوتن-رافسون در گام ۳ برابر $10^{-3}$ باشد، خطای تقریبی گام ۴ چه مرتبه‌ای دارد؟',
          questionEn: 'Near a simple root, if Newton-Raphson error is $10^{-3}$ at step 3, what is its order at step 4?',
          optionsFa: ['$10^{-6}$ (همگرایی درجه دوم)', '$5 \\times 10^{-4}$ (نصف‌شدن خطی)', '$10^{-4}$ (کاهش ۱۰برابری)', '$10^{-9}$ (درجه سوم)'],
          optionsEn: ['$10^{-6}$ (quadratic convergence)', '$5 \\times 10^{-4}$ (linear halving)', '$10^{-4}$ (decade drop)', '$10^{-9}$ (cubic)'],
          correctIndex: 0,
          solutionFa: 'به دلیل همگرایی درجه دوم ($e_{n+1} \\propto e_n^2$)، مجذور $10^{-3}$ برابر $10^{-6}$ است.',
          solutionEn: 'Quadratic convergence ($e_{n+1} \\propto e_n^2$) maps $10^{-3}$ to order $10^{-6}$.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_burden_10e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac08',
          lessonId: 'f8_hydraulics',
          labelFa: 'معادله کلبروک-وایت و افت فشار لوله (fac08)',
          labelEn: 'Colebrook-White Pipe Friction (fac08)',
          relationFa: 'کاربرد عملی ریشه‌یابی عددی برای محاسبه ضریب اصطکاک دارسی-ویسباخ',
          relationEn: 'Direct application of root-finding for Darcy-Weisbach pipe friction',
          direction: 'application',
        },
        {
          facultyId: 'fac07',
          lessonId: 'f7_ductility',
          labelFa: 'تحلیل غیرخطی استاتیکی و پوش‌آور سازه (fac07)',
          labelEn: 'Nonlinear Pushover Analysis (fac07)',
          relationFa: 'تعمیم ماتریسی نیوتن-رافسون با سختی مماسی در تحلیل غیرخطی لرزه‌ای',
          relationEn: 'Matrix Newton-Raphson with tangent stiffness in seismic pushover analysis',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g2_1',
          category: 'comparison',
          frontFa: 'مرتبه همگرایی نصف‌کردن، سکانت و نیوتن-رافسون به ترتیب چیست؟',
          frontEn: 'What are the convergence orders of Bisection, Secant, and Newton-Raphson?',
          backFa: 'نصف‌کردن: خطی ($p=1$)؛ سکانت: ابرخطی ($p \\approx 1.618$)؛ نیوتن-رافسون: درجه دوم ($p=2$).',
          backEn: 'Bisection: linear ($p=1$); Secant: superlinear ($p \\approx 1.618$); Newton-Raphson: quadratic ($p=2$).',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-G3: Interpolation, Numerical Differentiation & Quadrature
  // =========================================================================
  f12_g3: {
    subtopicId: 'f12_g3',
    facultyId: 'fac12',
    code: 'MATH-G3',
    titleFa: 'درون‌یابی، تقریب تابع، مشتق‌گیری عددی و انتگرال‌گیری عددی',
    titleEn: 'Interpolation, Function Approximation, Numerical Differentiation & Quadrature',
    prerequisitesFa: ['تحلیل خطای عددی (درس MATH-G1)', 'انتگرال معین (درس MATH-B5)'],
    prerequisitesEn: ['Numerical Error Analysis (MATH-G1)', 'Definite Integrals (MATH-B5)'],
    learningObjectivesFa: [
      'درون‌یابی داده‌های جدولی (آیین‌نامه‌ای و آزمایشگاهی) با چندجمله‌ای لاگرانژ/نیوتن و درک برتری اسپلاین مکعبی در جلوگیری از پدیده رونگه.',
      'محاسبه مشتق عددی با فرمول‌های پیشرو $O(h)$ و مرکزی $O(h^2)$ برای استخراج انحنا، سرعت و گرادیان از داده‌های گسسته.',
      'اجرا و مقایسه قواعد انتگرال‌گیری ذوزنقه‌ای، سیمپسون $1/3$ و انتگرال‌گیری گاوس-لژاندر در احجام خاکی و ماتریس سختی FEM.',
    ],
    learningObjectivesEn: [
      'Interpolate tabular civil data via Lagrange/Newton polynomials and explain why cubic splines avoid Runge oscillation.',
      'Compute forward $O(h)$ and central $O(h^2)$ finite differences from discrete sensor/accelerogram data.',
      'Apply and compare Trapezoid, Simpson $1/3$, and Gauss-Legendre quadrature for earthwork volumes and FEM stiffness matrices.',
    ],
    introductionFa:
      'در پروژه‌های واقعی عمران، داده‌ها به شکل فرمول تحلیلی نیستند بلکه به شکل **جدول اعداد گسسته** در اختیار ما هستند: مساحت مقاطع عرضی جاده در کیلومتراژهای ۲۰متری، شتاب‌نگاشت زلزله هر $0.005$ ثانیه، یا مقادیر ضرایب آیین‌نامه‌ای! درون‌یابی، مشتق‌گیری عددی و انتگرال‌گیری عددی (به‌ویژه انتگرال‌گیری گاوس در المان‌های اجزای محدود) ابزار تبدیل این جداول به حجم خاک‌برداری، طیف سرعت/جابه‌جایی و ماتریس سختی المان هستند.',
    introductionEn:
      'Civil engineers constantly work with discrete tables—highway cross-section areas every 20 m, seismic accelerograms every 0.005 s, and FEM element integrands. Interpolation, finite differences, and numerical quadrature (Trapezoid, Simpson, Gauss-Legendre) turn discrete data into volumes, velocities, and element stiffness matrices.',
    conceptualExplanationFa: [
      '۱. درون‌یابی چندجمله‌ای و پدیده رونگه (Runge): از $n+1$ نقطه می‌توان یک چندجمله‌ای یکتا با درجه حداکثر $n$ (به شکل لاگرانژ یا نیوتن) گذراند. اما برای نقاط زیاد با فاصله یکنواخت ($n \\ge 10$)، چندجمله‌ای تکه‌واحد در لبه‌ها نوسان شدید (پدیده رونگه) پیدا می‌کند؛ راه‌حل مهندسی استفاده از **اسپلاین مکعبی تکه‌ای** (Cubic Spline) است که هم نرم ($C^2$) است و هم نوسان کاذب ندارد.',
      '۲. مشتق‌گیری عددی از داده گسسته: با بسط تیلور در $x \\pm h$، تفاضل مرکزی $f\'(x) \\approx [f(x+h)-f(x-h)]/(2h)$ دارای خطای $O(h^2)$ و مشتق دوم مرکزی $f\'\'(x) \\approx [f(x+h)-2f(x)+f(x-h)]/h^2$ نیز $O(h^2)$ است (اساس روش تفاضل محدود).',
      '۳. قاعده ذوزنقه‌ای ($O(h^2)$) و سیمپسون $1/3$ ($O(h^4)$): قاعده ذوزنقه‌ای هر زیربازه را خطی تقریب می‌زند (روش میانگین مقاطع در نقشه‌برداری) و قاعده سیمپسون هر جفت زیربازه را با سهمی می‌پوشاند (معادل فرمول منشوری احجام خاکی).',
      '۴. انتگرال‌گیری گاوس-لژاندر (قلب محاسبات FEM): به‌جای نقاط با فاصله مساوی، گاوس موقعیت نقاط نمونه‌برداری $\\xi_i$ و وزن‌های $w_i$ روی بازه استاندارد $[-1, 1]$ را بهینه انتخاب می‌کند؛ تنها با $n$ نقطه گاوس، هر چندجمله‌ای تا درجه **$2n - 1$** به‌طور **دقیق** انتگرال‌گیری می‌شود! (مثلاً ۲ نقطه گاوس $\\xi = \\pm 1/\\sqrt{3}$ برای چندجمله‌ای درجه ۳ دقیق است).',
    ],
    conceptualExplanationEn: [
      '1. Polynomial interpolation vs. splines: high-degree equispaced Lagrange polynomials suffer Runge edge oscillation; piecewise $C^2$ cubic splines stay smooth and accurate.',
      '2. Finite differences: central $O(h^2)$ formulas estimate first and second derivatives cleanly from equispaced grids.',
      '3. Trapezoid $O(h^2)$ & Simpson $1/3$ $O(h^4)$: standard quadrature rules for earthwork volumes and time-series integration.',
      '4. Gauss-Legendre quadrature: choosing optimal nodes $\\xi_i$ and weights $w_i$ on $[-1, 1]$ integrates polynomials up to degree $2n-1$ exactly with only $n$ evaluations—the core engine of FEM.',
    ],
    definitions: [
      {
        termFa: 'اسپلاین مکعبی (Cubic Spline)',
        termEn: 'Cubic Spline',
        defFa: 'تابع تکه‌ای متشکل از چندجمله‌ای‌های درجه ۳ روی هر زیربازه که در گره‌ها مقدار، شیب و انحنا ($C^2$) پیوسته دارند.',
        defEn: 'Piecewise cubic polynomial matching data points with continuous first and second derivatives ($C^2$).',
      },
      {
        termFa: 'نقاط گاوس (Gauss Integration Points)',
        termEn: 'Gauss Quadrature Points',
        defFa: 'نقاط بهینه در مختصات طبیعی المان $[-1, 1]$ که در روش اجزای محدود، ماتریس سختی $\\mathbf{K}_e = \\int \\mathbf{B}^T\\mathbf{D}\\mathbf{B}\\,dV$ و تنش‌های المان در آن‌ها ارزیابی می‌شود.',
        defEn: 'Optimal sampling points in natural element coordinates $[-1, 1]$ where FEM stiffness matrices and stresses are evaluated.',
      },
    ],
    formulas: [
      {
        nameFa: 'قاعده مرکب سیمپسون ۱/۳ (برای تعداد زیربازه زوج $N$)',
        nameEn: 'Composite Simpson 1/3 Rule (Even $N$)',
        latex: '\\int_{a}^{b} f(x)\\,dx \\approx \\frac{h}{3}\\!\\left[f(x_0) + 4\\sum_{i\\text{ odd}} f(x_i) + 2\\sum_{i\\text{ even}} f(x_i) + f(x_N)\\right], \\quad E = O(h^4)',
        symbolsFa: '$h = (b-a)/N$: فاصله نقاط (مثلاً فاصله مقاطع عرضی مسیر راه)؛ $N$ باید زوج باشد.',
        symbolsEn: '$h = (b-a)/N$: station spacing; $N$ must be even.',
      },
      {
        nameFa: 'انتگرال‌گیری گاوس-لژاندر دونقطه‌ای روی $[a, b]$',
        nameEn: '2-Point Gauss-Legendre Quadrature on $[a, b]$',
        latex: '\\int_{a}^{b} f(x)\\,dx \\approx \\frac{b-a}{2}\\!\\left[f\\!\\left(\\frac{a+b}{2} - \\frac{b-a}{2\\sqrt{3}}\\right) + f\\!\\left(\\frac{a+b}{2} + \\frac{b-a}{2\\sqrt{3}}\\right)\\right]',
        symbolsFa: 'دقیق برای تمام چندجمله‌ای‌ها تا درجه $2(2)-1 = 3$ (مناسب المان‌های تیر و ایزوپارامتریک خطی در FEM).',
        symbolsEn: 'Exact for all polynomials up to degree $2(2)-1 = 3$ (standard in linear isoparametric FEM elements).',
      },
    ],
    units: [
      { quantityFa: 'حجم عملیات خاکی انتگرال‌گیری‌شده', quantityEn: 'Integrated Earthwork Volume', siUnit: 'm^3', noteFa: 'انتگرال مساحت مقطع $A(x)$ بر حسب کیلومتراژ $x$', noteEn: 'Integral of cross-section area $A(x)$ over station $x$' },
      { quantityFa: 'مختصات طبیعی المان FEM', quantityEn: 'FEM Natural Coordinate', siUnit: 'dimensionless', noteFa: 'نماد: $\\xi \\in [-1, 1]$', noteEn: 'Symbol: $\\xi \\in [-1, 1]$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): مقایسه ذوزنقه‌ای و سیمپسون در حجم خاک‌برداری راه',
      titleEn: 'Worked Example (Hypothetical): Trapezoid vs. Simpson for Highway Earthwork Volume',
      givenFa: 'مساحت مقاطع خاک‌برداری یک قطعه ۸۰متری راه در فواصل $h = 20\\,\\text{m}$ (داده آموزشی فرضی) برابر $A = [12, 26, 34, 24, 14]\\,\\text{m}^2$ اندازه‌گیری شده است. حجم خاک‌برداری را با هر دو روش ذوزنقه‌ای و سیمپسون ۱/۳ حساب کنید.',
      givenEn: 'Cut cross-section areas along an 80 m road every $h = 20\\,\\text{m}$ are $A = [12, 26, 34, 24, 14]\\,\\text{m}^2$ (hypothetical). Compute volume via Trapezoid and Simpson 1/3.',
      steps: [
        {
          fa: 'گام ۱ — روش مرکب ذوزنقه‌ای ($N = 4$):',
          en: 'Step 1 — Composite Trapezoidal rule ($N = 4$):',
          latex: 'V_{\\text{trap}} = \\frac{20}{2}\\!\\left[12 + 2(26 + 34 + 24) + 14\\right] = 10 \\times 194 = 1940\\,\\text{m}^3',
        },
        {
          fa: 'گام ۲ — روش مرکب سیمپسون ۱/۳ ($N = 4$ زوج):',
          en: 'Step 2 — Composite Simpson 1/3 rule (even $N = 4$):',
          latex: 'V_{\\text{simp}} = \\frac{20}{3}\\!\\left[12 + 4(26 + 24) + 2(34) + 14\\right] = \\frac{20}{3}(294) = 1960\\,\\text{m}^3',
        },
      ],
      answerFa: 'حجم به روش ذوزنقه‌ای $1940\\,\\text{m}^3$ و به روش سیمپسون $1960\\,\\text{m}^3$ است؛ سیمپسون انحنای سهموی زمین را بهتر مدل کرده و از کم‌برآورد کردن حجم جلوگیری می‌کند.',
      answerEn: 'Trapezoid gives $1940\\,\\text{m}^3$ while Simpson 1/3 gives $1960\\,\\text{m}^3$, capturing ground curvature more accurately.',
    },
    diagramType: 'math_g_root_quadrature',
    diagramCaptionFa: 'سمت راست: انتگرال‌گیری عددی گاوس-لژاندر دونقطه‌ای در $\\xi = \\pm 1/\\sqrt{3}$ که اساس محاسبه ماتریس سختی المان‌های اجزای محدود است.',
    diagramCaptionEn: 'Right: 2-point Gauss-Legendre quadrature at $\\xi = \\pm 1/\\sqrt{3}$ powering FEM element stiffness integration.',
    commonMistakesFa: [
      'اعمال قاعده سیمپسون ۱/۳ روی تعداد زیربازه فرد بدون جدا کردن زیربازه آخر با قاعده ذوزنقه‌ای یا سیمپسون ۳/۸.',
      'استفاده از درون‌یابی چندجمله‌ای درجه بالا (مثلاً درجه ۱۰) برای برازش داده‌های نویزی آزمایشگاهی به جای رگرسیون یا اسپلاین نرم.',
    ],
    commonMistakesEn: [
      'Applying Simpson 1/3 to an odd number of intervals without handling the final subinterval separately.',
      'Fitting noisy lab data with high-degree interpolating polynomials instead of least-squares regression or splines.',
    ],
    practicalNotesFa: [
      'در اجزای محدود (FEM)، کاهش بیش‌ازحد تعداد نقاط گاوس (Reduced Integration) ممکن است مدهای انرژی صفر (Hourglassing) ایجاد کند و انتخاب صحیح نقاط گاوس کلید دقت تنش‌هاست.',
      'مشتق‌گیری عددی از شتاب‌نگاشت نویزی، نویز فرکانس بالا را تشدید می‌کند؛ اما انتگرال‌گیری عددی (شتاب $\\to$ سرعت $\\to$ جابه‌جایی) اثر هموارکننده دارد ولی نیازمند تصحیح خط مبنا (Baseline Correction) است.',
    ],
    practicalNotesEn: [
      'In FEM, insufficient Gauss points (reduced integration) can trigger zero-energy hourglass modes.',
      'Numerical differentiation amplifies high-frequency sensor noise, whereas numerical integration smooths noise but requires baseline drift correction.',
    ],
    exercises: [
      {
        id: 'ex_g3_1',
        questionFa: 'انتگرال $\\int_0^2 x^3\\,dx$ را با قاعده گاوس دونقطه‌ای محاسبه کرده و با مقدار دقیق مقایسه کنید.',
        questionEn: 'Evaluate $\\int_0^2 x^3\\,dx$ with 2-point Gauss-Legendre quadrature and compare to the exact value.',
        solutionFa: 'روی $[0,2]$ نقاط گاوس $x_{1,2} = 1 \\mp 1/\\sqrt{3}$ هستند؛ $(1-1/\\sqrt{3})^3 + (1+1/\\sqrt{3})^3 = 2(1 + 3(1/3)) = 4$ و ضرب در $(b-a)/2 = 1$ دقیقاً مقدار $4$ (برابر مقدار تحلیلی $2^4/4 = 4$) را می‌دهد!',
        solutionEn: 'With $x_{1,2} = 1 \\mp 1/\\sqrt{3}$, the 2-point Gauss sum equals $4.0000$, matching the exact value $2^4/4 = 4$ with zero error.',
        solutionLatex: '\\int_0^2 x^3\\,dx = 1\\cdot\\left[\\left(1-\\tfrac{1}{\\sqrt{3}}\\right)^3 + \\left(1+\\tfrac{1}{\\sqrt{3}}\\right)^3\\right] = 4',
      },
    ],
    summaryFa:
      'درون‌یابی اسپلاین، تفاضل مرکزی $O(h^2)$ و انتگرال‌گیری سیمپسون/گاوس ابزارهای بنیادین تبدیل داده‌های گسسته عمرانی و انتگرال‌های المان‌های اجزای محدود به مقادیر دقیق مهندسی هستند.',
    summaryEn:
      'Cubic splines, $O(h^2)$ central differences, and Simpson/Gauss quadrature transform discrete civil data and FEM integrals into accurate engineering outputs.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 18, 21–23',
      'Burden, Faires & Burden, Numerical Analysis (10th Ed., 2016) — Chapters 3–4',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'numeric_error_lab',
      physicalInterpretationFa:
        'نقاط گاوس مکان‌های هوشمندانه‌ای درون المان هستند که اندازه‌گیری رفتار ماده در آن‌ها، دقیق‌ترین میانگین وزنی کل انرژی کرنشی المان را بازتولید می‌کند.',
      physicalInterpretationEn:
        'Gauss points are optimal sampling locations inside an element whose weighted sum reproduces the exact strain-energy integral.',
      tieredExercises: [
        {
          id: 'te_g3_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'انتگرال‌گیری گاوس-لژاندر ۳نقطه‌ای، چندجمله‌ای‌ها را تا حداکثر چه درجه‌ای به‌طور دقیق انتگرال‌گیری می‌کند؟',
          questionEn: 'Up to what polynomial degree is 3-point Gauss-Legendre quadrature exact?',
          optionsFa: ['درجه ۵ ($2n-1$)', 'درجه ۳ ($n$)', 'درجه ۶ ($2n$)', 'درجه ۲ ($n-1$)'],
          optionsEn: ['Degree 5 ($2n-1$)', 'Degree 3 ($n$)', 'Degree 6 ($2n$)', 'Degree 2 ($n-1$)'],
          correctIndex: 0,
          solutionFa: 'برای $n=3$ نقطه گاوس، بالاترین درجه دقیق برابر $2(3)-1 = 5$ است.',
          solutionEn: 'With $n=3$ Gauss points, exactness holds up to degree $2(3)-1 = 5$.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_burden_10e', 'bib_tudelft_fem'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_fem_basics',
          labelFa: 'انتگرال‌گیری عددی گاوس در اجزای محدود (fac02)',
          labelEn: 'Gauss Quadrature in FEM (fac02)',
          relationFa: 'استفاده مستقیم از نقاط گاوس برای محاسبه ماتریس سختی المان‌ها',
          relationEn: 'Direct application of Gauss points in FEM element stiffness integration',
          direction: 'application',
        },
        {
          facultyId: 'fac09',
          lessonId: 'f9_volumes',
          labelFa: 'روش ذوزنقه‌ای و سیمپسون در احجام خاکی (fac09)',
          labelEn: 'Earthwork Volumes by Trapezoid & Simpson (fac09)',
          relationFa: 'محاسبه دقیق حجم خاک‌برداری و خاک‌ریزی از مقاطع عرضی جاده',
          relationEn: 'Computing cut-and-fill earthwork volumes from roadway cross-sections',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g3_1',
          category: 'formula',
          frontFa: 'چرا در مدل‌های FEM به‌جای قاعده ذوزنقه‌ای از انتگرال‌گیری گاوس-لژاندر استفاده می‌شود؟',
          frontEn: 'Why does FEM use Gauss-Legendre quadrature instead of the Trapezoidal rule?',
          backFa: 'زیرا گاوس با حداقل تعداد ارزیابی تابع ($n$ نقطه)، چندجمله‌ای‌ها را تا درجه $2n-1$ دقیق انتگرال می‌گیرد و سرعت مونتاژ میلیون‌ها المان را به‌شدت افزایش می‌دهد.',
          backEn: 'Gauss quadrature achieves exactness up to degree $2n-1$ with just $n$ evaluations, dramatically speeding up assembly across large meshes.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 15, practical15: 14, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-G4: Numerical Linear Solvers, Iterative Methods & Convergence
  // =========================================================================
  f12_g4: {
    subtopicId: 'f12_g4',
    facultyId: 'fac12',
    code: 'MATH-G4',
    titleFa: 'حل عددی دستگاه معادلات خطی و روش‌های تکراری و همگرایی',
    titleEn: 'Numerical Linear Solvers, Iterative Methods & Convergence',
    prerequisitesFa: [
      'تجزیه‌های LU و QR (درس MATH-D5)',
      'تحلیل خطا و عدد شرطی (درس MATH-G1)',
    ],
    prerequisitesEn: [
      'LU & QR Factorizations (MATH-D5)',
      'Error Analysis & Conditioning (MATH-G1)',
    ],
    learningObjectivesFa: [
      'مقایسه پیچیدگی محاسباتی و حافظه حلگرهای مستقیم (حذف گاوسی، چولسکی، حلگرهای نواری/تنک) با حلگرهای تکراری (ژاکوبی، گاوس-سایدل، SOR و گرادیان مزدوج CG).',
      'بررسی شرط کافی «غالبیت قطری اکید» و شرط لازم و کافی «شعاع طیفی $\\rho(\\mathbf{T}) < 1$» برای همگرایی روش‌های تکراری.',
      'شناخت پیوند روش تکراری گاوس-سایدل با روش کلاسیک توزیع لنگر (هاردی-کراس) در تحلیل قاب و شبکه آب.',
    ],
    learningObjectivesEn: [
      'Compare computational complexity and memory of direct sparse/Cholesky solvers vs. iterative solvers (Jacobi, Gauss-Seidel, SOR, Conjugate Gradient).',
      'Verify strict diagonal dominance and spectral radius $\\rho(\\mathbf{T}) < 1$ convergence criteria.',
      'Recognize the mathematical equivalence between Gauss-Seidel relaxation and Hardy-Cross moment distribution / pipe networks.',
    ],
    introductionFa:
      'یک مدل اجزای محدود سه‌بعدی برای سد بتنی یا برج بلند می‌تواند به سادگی $N = 200{,}000$ درجه آزادی داشته باشد. ذخیره ماتریس سختی کامل آن بیش از ۳۰۰ گیگابایت رم می‌خواهد و حذف گاوسی معمولی با هزینه $O(N^3)$ ساعت‌ها طول می‌کشد! در عمل، ماتریس سختی عمرانی **تنک (Sparse)**، **متقارن** و **مثبت معین** است؛ به همین دلیل حلگرهای مستقیم تنک (چولسکی نواری) و روش‌های تکراری مانند گاوس-سایدل و گرادیان مزدوج (CG) حل آن را در چند ثانیه ممکن می‌سازند.',
    introductionEn:
      'A 3D civil FEM model can easily reach $N = 200{,}000$ DOFs, where dense $O(N^3)$ elimination is impossible. Exploiting sparsity and symmetry via banded Cholesky or iterative solvers (Gauss-Seidel, Conjugate Gradient) solves such models in seconds.',
    conceptualExplanationFa: [
      '۱. حلگرهای مستقیم نواری و چولسکی: برای ماتریس سختی متقارن مثبت معین $\\mathbf{K} = \\mathbf{L}\\mathbf{L}^T$، تجزیه چولسکی نصف هزینه LU را دارد و بدون نیاز به محورگیری پایدار است. با شماره‌گذاری مناسب گره‌ها و کوچک کردن پهنای باند $b$، هزینه از $O(N^3)$ به $O(N b^2)$ سقوط می‌کند.',
      '۲. روش‌های تکراری ژاکوبی و گاوس-سایدل: ماتریس را به بخش قطری $\\mathbf{D}$، زیرقطری $\\mathbf{L}$ و بالای قطری $\\mathbf{U}$ می‌شکنیم ($\\mathbf{A} = \\mathbf{D} + \\mathbf{L} + \\mathbf{U}$). در ژاکوبی تمام مقادیر جدید از گام قبلی محاسبه می‌شوند، اما در **گاوس-سایدل** هر مؤلفه به‌محض به‌روزرسانی بلافاصله در معادلات بعدی استفاده می‌شود (معمولاً ۲ برابر سریع‌تر).',
      '۳. شرط همگرایی: اگر ماتریس **اکیداً غالب قطری** باشد ($|a_{ii}| > \\sum_{j\\ne i}|a_{ij}|$) هم ژاکوبی و هم گاوس-سایدل قطعا همگرا هستند. شرط کلی لازم و کافی این است که شعاع طیفی ماتریس تکرار $\\rho(\\mathbf{T}) < 1$ باشد.',
      '۴. گرادیان مزدوج پیش‌شرطی‌شده (PCG) و پیوند با هاردی-کراس: برای مدل‌های بسیار بزرگ متقارن مثبت معین، PCG استاندارد طلایی نرم‌افزارهای FEM است. جالب است بدانید روش کلاسیک توزیع لنگر (Cross) در سازه دقیقاً نسخه فیزیکی روش آسایش (Relaxation / Gauss-Seidel) روی گره‌های قاب است!',
    ],
    conceptualExplanationEn: [
      '1. Sparse/Banded Cholesky: $\\mathbf{K} = \\mathbf{L}\\mathbf{L}^T$ cuts LU cost in half and drops complexity from $O(N^3)$ to $O(Nb^2)$ for bandwidth $b$.',
      '2. Jacobi vs. Gauss-Seidel: Gauss-Seidel immediately uses updated components within the same sweep, typically halving iteration count.',
      '3. Convergence criteria: strict diagonal dominance guarantees convergence; the general necessary & sufficient condition is spectral radius $\\rho(\\mathbf{T}) < 1$.',
      '4. Preconditioned Conjugate Gradient (PCG) & Hardy-Cross: PCG dominates large SPD FEM solves, while classical moment distribution is physically equivalent to Gauss-Seidel relaxation.',
    ],
    definitions: [
      {
        termFa: 'ماتریس تنک و پهنای باند (Sparse Matrix & Bandwidth)',
        termEn: 'Sparse Matrix & Bandwidth',
        defFa: 'ماتریسی که اغلب درایه‌های آن صفر است (در FEM معمولاً بیش از ۹۹٪ درایه‌ها صفرند) و درایه‌های غیرصفر نزدیک قطر اصلی متمرکزند.',
        defEn: 'A matrix whose entries are mostly zeros (>99% in large FEM meshes), clustered within a narrow band around the main diagonal.',
      },
      {
        termFa: 'غالبیت قطری اکید (Strict Diagonal Dominance)',
        termEn: 'Strict Diagonal Dominance',
        defFa: 'ویژگی‌ای که در هر سطر قدرمطلق درایه قطری اکیداً بزرگ‌تر از جمع قدرمطلق سایر درایه‌های همان سطر است.',
        defEn: 'Property where $|a_{ii}| > \\sum_{j \\ne i}|a_{ij}|$ in every row, guaranteeing Jacobi and Gauss-Seidel convergence.',
      },
    ],
    formulas: [
      {
        nameFa: 'فرمول تکرار گاوس-سایدل برای دستگاه $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$',
        nameEn: 'Gauss-Seidel Iteration Formula',
        latex: 'x_i^{(k+1)} = \\frac{1}{a_{ii}}\\left(b_i - \\sum_{j=1}^{i-1} a_{ij} x_j^{(k+1)} - \\sum_{j=i+1}^{n} a_{ij} x_j^{(k)}\\right)',
        symbolsFa: '$x_i^{(k)}$: مقدار مؤلفه $i$ در تکرار $k$؛ $a_{ii} \\ne 0$: درایه قطری.',
        symbolsEn: '$x_i^{(k)}$: $i$-th component at iteration $k$; $a_{ii} \\ne 0$: diagonal pivot.',
      },
      {
        nameFa: 'شرط همگرایی طیفی و هزینه حلگر نواری',
        nameEn: 'Spectral Convergence & Banded Solver Complexity',
        latex: '\\rho(\\mathbf{T}) = \\max_i |\\lambda_i(\\mathbf{T})| < 1, \\qquad \\text{Cost}_{\\text{banded}} = O(N b^2) \\ll O(N^3)',
        symbolsFa: '$\\mathbf{T}$: ماتریس تکرار؛ $N$: تعداد درجات آزادی؛ $b$: نیم‌پهنای باند ماتریس سختی.',
        symbolsEn: '$\\mathbf{T}$: iteration matrix; $N$: number of DOFs; $b$: half-bandwidth of stiffness matrix.',
      },
    ],
    units: [
      { quantityFa: 'باقیمانده بی‌نهایت دستگاه', quantityEn: 'Infinity-Norm Residual', siUnit: 'kN (or equation unit)', noteFa: '$\\|\\mathbf{A}\\mathbf{x}^{(k)} - \\mathbf{b}\\|_\\infty$ برای کنترل تعادل نیروها', noteEn: '$\\|\\mathbf{A}\\mathbf{x}^{(k)} - \\mathbf{b}\\|_\\infty$ measuring force imbalance' },
      { quantityFa: 'شعاع طیفی ماتریس تکرار', quantityEn: 'Iteration Spectral Radius', siUnit: 'dimensionless', noteFa: 'برای همگرایی باید اکیداً کمتر از ۱ باشد', noteEn: 'Must be strictly $< 1$ for convergence' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): دو تکرار گاوس-سایدل روی دستگاه سختی $3\\times 3$ قاب',
      titleEn: 'Worked Example (Hypothetical): Two Gauss-Seidel Sweeps on a $3\\times 3$ Frame Stiffness System',
      givenFa: 'دستگاه معادلات جابه‌جایی یک قاب سه‌درجه‌آزادی (داده آموزشی فرضی) به‌صورت $4u_1 - u_2 = 15$، $-u_1 + 4u_2 - u_3 = 10$ و $-u_2 + 4u_3 = 10$ داده شده است. با حدس اولیه $\\mathbf{u}^{(0)}=(0,0,0)$ دو تکرار گاوس-سایدل انجام دهید.',
      givenEn: 'Solve the diagonally dominant 3-DOF system $4u_1-u_2=15$, $-u_1+4u_2-u_3=10$, $-u_2+4u_3=10$ (hypothetical) for two Gauss-Seidel iterations from $\\mathbf{u}^{(0)}=\\mathbf{0}$.',
      steps: [
        {
          fa: 'گام ۱ — کنترل غالبیت قطری: در هر سه سطر $|4| > 1+1 = 2$ پس همگرایی تضمینی است.',
          en: 'Step 1 — Verify diagonal dominance: $|4| > 2$ in every row, so convergence is guaranteed.',
        },
        {
          fa: 'گام ۲ — تکرار اول ($k=1$):',
          en: 'Step 2 — First iteration ($k=1$):',
          latex: 'u_1^{(1)} = \\frac{15 + 0}{4} = 3.75, \\quad u_2^{(1)} = \\frac{10 + 3.75 + 0}{4} = 3.4375, \\quad u_3^{(1)} = \\frac{10 + 3.4375}{4} = 3.3594',
        },
        {
          fa: 'گام ۳ — تکرار دوم ($k=2$):',
          en: 'Step 3 — Second iteration ($k=2$):',
          latex: 'u_1^{(2)} = \\frac{15 + 3.4375}{4} = 4.6094, \\quad u_2^{(2)} = \\frac{10 + 4.6094 + 3.3594}{4} = 4.4922, \\quad u_3^{(2)} = \\frac{10 + 4.4922}{4} = 3.6230',
        },
      ],
      answerFa: 'پس از ۲ تکرار به $(4.61, 4.49, 3.62)$ می‌رسیم که به‌سرعت به جواب دقیق $(4.9107, 4.6429, 3.6607)$ همگرا می‌شود (طی ۶ تکرار خطا زیر $10^{-4}$ می‌رود).',
      answerEn: 'After 2 sweeps we reach $(4.61, 4.49, 3.62)$, rapidly converging to the exact solution $(4.9107, 4.6429, 3.6607)$.',
    },
    diagramType: 'math_d_lu_least_squares',
    diagramCaptionFa: 'مقایسه حل مستقیم (تجزیه LU/چولسکی) و همگرایی تکراری در دستگاه‌های خطی بزرگ مهندسی عمران.',
    diagramCaptionEn: 'Direct factorization (LU/Cholesky) vs. iterative convergence for large civil linear systems.',
    commonMistakesFa: [
      'استفاده از معکوس صریح `inv(K) * F` به‌جای حلگر مستقیم `K \\ F` یا حلگر تکراری تنک؛ محاسبه وارون ماتریس تنک آن را پر (Dense) کرده و حافظه و دقت را نابود می‌کند.',
      'اجرای گاوس-سایدل بدون بازآرایی سطرها برای ایجاد غالبیت قطری (که می‌تواند باعث واگرایی سریع شود).',
    ],
    commonMistakesEn: [
      'Computing explicit matrix inverse `inv(K) * F`, which destroys sparsity, wastes memory, and increases round-off error.',
      'Running Gauss-Seidel without reordering rows for diagonal dominance, risking rapid divergence.',
    ],
    practicalNotesFa: [
      'در تحلیل سازه‌های بزرگ، پیش‌شرطی‌سازی (Preconditioning) عدد شرطی مؤثر را کاهش داده و تعداد تکرارهای گرادیان مزدوج را تا ده‌ها برابر کم می‌کند.',
      'همیشه پس از حل هر دستگاه بزرگ، باقیمانده نسبی $\\|\\mathbf{K}\\mathbf{u}-\\mathbf{F}\\|/\\|\\mathbf{F}\\|$ را بررسی کنید؛ در سازه این دقیقاً کنترل «تعادل نیروهای گرهی» است.',
    ],
    practicalNotesEn: [
      'Preconditioning drastically cuts Conjugate Gradient iterations on ill-conditioned structural meshes.',
      'Always verify relative residual $\\|\\mathbf{K}\\mathbf{u}-\\mathbf{F}\\|/\\|\\mathbf{F}\\|$—physically this confirms global nodal equilibrium.',
    ],
    exercises: [
      {
        id: 'ex_g4_1',
        questionFa: 'اگر تعداد درجات آزادی مدل سازه‌ای ۲ برابر شود، زمان اجرای حلگر متراکم $O(N^3)$ چند برابر و زمان حلگر نواری $O(Nb^2)$ (با پهنای باند ثابت $b$) چند برابر می‌شود؟',
        questionEn: 'If DOF count $N$ doubles, how much does solve time scale for dense $O(N^3)$ vs. fixed-bandwidth $O(Nb^2)$?',
        solutionFa: 'برای حلگر متراکم $2^3 = 8$ برابر می‌شود؛ اما برای حلگر نواری با پهنای باند ثابت تنها $2$ برابر می‌شود!',
        solutionEn: 'Dense elimination scales by $2^3 = 8\\times$, whereas fixed-bandwidth banded elimination scales only linearly by $2\\times$.',
      },
    ],
    summaryFa:
      'برای دستگاه‌های بزرگ عمرانی، بهره‌گیری از تنک‌بودن و تقارن از طریق تجزیه چولسکی نواری یا روش‌های تکراری همگرا (گاوس-سایدل و PCG) حل مسائل صدها هزار درجه‌آزادی را عملی و دقیق می‌سازد.',
    summaryEn:
      'Exploiting sparsity and symmetry via banded Cholesky or iterative solvers (Gauss-Seidel, PCG) makes hundred-thousand-DOF civil simulations practical and accurate.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 10–11',
      'Golub & Van Loan, Matrix Computations (4th Ed., 2013) — Chapters 4 & 11',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'numeric_error_lab',
      physicalInterpretationFa:
        'هر تکرار گاوس-سایدل مانند آزاد کردن یک گره سازه (یا یک حلقه لوله در هاردی-کراس) برای رسیدن به تعادل موضعی و سپس انتقال اثر آن به گره‌های همسایه است.',
      physicalInterpretationEn:
        'Each Gauss-Seidel update relaxes one structural joint (or pipe loop) into local equilibrium and propagates the adjustment to neighbors.',
      tieredExercises: [
        {
          id: 'te_g4_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'کدام تجزیه برای ماتریس سختی متقارن مثبت معین $\\mathbf{K}$ سریع‌ترین و پایدارترین روش مستقیم است؟',
          questionEn: 'Which direct factorization is fastest and naturally stable for a symmetric positive definite stiffness matrix $\\mathbf{K}$?',
          optionsFa: ['تجزیه چولسکی ($\\mathbf{K} = \\mathbf{L}\\mathbf{L}^T$)', 'محاسبه معکوس با کهاد و دترمینان (کرامر)', 'روش ژاکوبی بدون پیش‌شرطی', 'حذف گاوس-ژردن کامل'],
          optionsEn: ['Cholesky factorization ($\\mathbf{K} = \\mathbf{L}\\mathbf{L}^T$)', 'Explicit Cramer inverse via determinants', 'Unpreconditioned Jacobi', 'Full Gauss-Jordan inversion'],
          correctIndex: 0,
          solutionFa: 'تجزیه چولسکی تقارن و مثبت‌معین بودن $\\mathbf{K}$ را به کار می‌گیرد، نصف عملیات LU را نیاز دارد و محورگیری لازم ندارد.',
          solutionEn: 'Cholesky exploits symmetry and positive definiteness, halving LU operations with guaranteed stability.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_golub_4e', 'bib_burden_10e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_moment_dist',
          labelFa: 'روش تکراری توزیع لنگر هاردی-کراس (fac02)',
          labelEn: 'Iterative Hardy-Cross Moment Distribution (fac02)',
          relationFa: 'معادل فیزیکی روش تکراری گاوس-سایدل و آسایش در قاب‌های نامعین',
          relationEn: 'Physical structural counterpart of Gauss-Seidel iterative relaxation',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g4_1',
          category: 'definition',
          frontFa: 'شرط کافی ساده برای تضمین همگرایی ژاکوبی و گاوس-سایدل چیست؟',
          frontEn: 'What simple sufficient condition guarantees Jacobi and Gauss-Seidel convergence?',
          backFa: 'غالبیت قطری اکید: در هر سطر $|a_{ii}| > \\sum_{j \\ne i} |a_{ij}|$.',
          backEn: 'Strict diagonal dominance: $|a_{ii}| > \\sum_{j \\ne i} |a_{ij}|$ in every row.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-G5: Numerical ODE Solvers (Euler, RK4 & Time-Integration)
  // =========================================================================
  f12_g5: {
    subtopicId: 'f12_g5',
    facultyId: 'fac12',
    code: 'MATH-G5',
    titleFa: 'حل عددی ODE: روش‌های اویلر، رانگ-کوتا و روش‌های چندمرحله‌ای/زمانی',
    titleEn: 'Numerical ODE Solvers: Euler, Runge-Kutta & Multistep/Time-Integration Methods',
    prerequisitesFa: [
      'تحلیل خطای عددی (درس MATH-G1)',
      'معادلات دیفرانسیل مرتبه دوم و ارتعاش (درس MATH-E2)',
    ],
    prerequisitesEn: [
      'Numerical Error Analysis (MATH-G1)',
      'Second-Order ODEs & Vibration (MATH-E2)',
    ],
    learningObjectivesFa: [
      'مقایسه دقیق مرتبه خطای سراسری روش‌های اویلر صریح $O(h)$، هون/نقطه میانی $O(h^2)$ و رانگ-کوتا کلاسیک مرتبه چهارم $\\text{RK4}$ با دقت $O(h^4)$.',
      'تحلیل شرط پایداری عددی $|1 - kh| \\le 1$ برای اویلر صریح و شناخت علت نیاز به روش‌های ضمنی (اویلر ضمنی، نیومارک-بتا) در معادلات سفت و دینامیک سازه.',
      'تبدیل معادله دینامیک مرتبه دوم $m\\ddot{u}+c\\dot{u}+ku=p(t)$ به دستگاه مرتبه اول فضای حالت برای حل با RK4 و مقایسه آن با انتگرال‌گیری نیومارک-بتا.',
    ],
    learningObjectivesEn: [
      'Contrast global accuracy of Explicit Euler $O(h)$, Heun/Midpoint $O(h^2)$, and Classical RK4 $O(h^4)$.',
      'Analyze Euler stability $|1 - kh| \\le 1$ and explain why stiff systems and structural dynamics use implicit schemes (Backward Euler, Newmark-$\\beta$).',
      'Convert second-order dynamics $m\\ddot{u}+c\\dot{u}+ku=p(t)$ into first-order state-space form for RK4 and compare with Newmark-$\\beta$.',
    ],
    introductionFa:
      'هنگام وقوع زلزله واقعی، شتاب زمین $a_g(t)$ یک تابع سینوس ساده نیست بلکه جدولی از هزاران عدد ثبت‌شده در هر $0.01$ ثانیه است؛ در مخزن سد نیز آب‌نمود سیلاب ورودی $I(t)$ یک سری زمانی غیرتحلیلی است. بنابراین حل معادلات دیفرانسیل مهندسی عمران در عمل به‌صورت **گام‌به‌گام زمانی** انجام می‌شود. اگر گام زمانی $h = \\Delta t$ بیش‌ازحد بزرگ انتخاب شود، پاسخ عددی ممکن است با خطای شدید منحرف شده یا حتی به‌طور انفجاری واگرا شود!',
    introductionEn:
      'Real seismic ground motions $a_g(t)$ and flood hydrographs $I(t)$ are discrete time series without closed-form ODE solutions. Civil software integrates them step-by-step in time; choosing an oversized $\\Delta t$ causes severe drift or explosive numerical divergence.',
    conceptualExplanationFa: [
      '۱. روش اویلر صریح ($O(h)$): ساده‌ترین روش که شیب ابتدای گام را در کل بازه $h$ ثابت فرض می‌کند ($y_{n+1} = y_n + h f(t_n, y_n)$). خطای موضعی $O(h^2)$ و خطای سراسری $O(h)$ دارد (نصف کردن $h$ خطا را فقط نصف می‌کند).',
      '۲. پایداری مطلق و دام گام بزرگ: برای معادله آزمون $y\' = -k y$، اویلر صریح می‌دهد $y_{n+1} = (1 - kh) y_n$. اگر $1 < kh < 2$ پاسخ به‌صورت غیرفیزیکی نوسان علامتی می‌کند و اگر $kh > 2$ ($|1-kh| > 1$) پاسخ به‌سمت بی‌نهایت **واگرا** می‌شود! این محدودیت «پایداری مشروط» نام دارد.',
      '۳. روش هون (RK2، $O(h^2)$) و رانگ-کوتا کلاسیک (RK4، $O(h^4)$): RK4 در هر گام چهار شیب (ابتدا، دو بار میانه و انتهای گام) می‌سنجد و با وزن‌های $1, 2, 2, 1$ میانگین می‌گیرد. با نصف کردن $h$، خطای RK4 حدود **$2^4 = 16$ برابر** کاهش می‌یابد!',
      '۴. روش‌های چندمرحله‌ای (Adams) و نیومارک-بتا در دینامیک سازه: روش‌های ضمنی مانند اویلر ضمنی یا نیومارک-بتا با شتاب میانگین ($\\gamma=1/2, \\beta=1/4$) **بدون قید و شرط پایدار** (Unconditionally Stable) هستند و به همین دلیل موتور اصلی تحلیل تاریخچه زمانی لرزه‌ای در نرم‌افزارهای سازه به شمار می‌روند (معمولاً $\\Delta t \\le T_{\\min}/10$ برای دقت فاز و دامنه انتخاب می‌شود).',
    ],
    conceptualExplanationEn: [
      '1. Explicit Euler ($O(h)$): projects the initial tangent across the entire step; halving $h$ only halves global error.',
      '2. Stability limit: for $y\' = -ky$, Euler multiplies by $(1 - kh)$, oscillating for $kh > 1$ and blowing up for $kh > 2$.',
      '3. Heun ($O(h^2)$) and Classical RK4 ($O(h^4)$): RK4 combines four stage slopes; halving $h$ shrinks error by roughly $16\\times$.',
      '4. Implicit schemes & Newmark-$\\beta$: average-acceleration Newmark ($\\gamma=1/2, \\beta=1/4$) is unconditionally stable for linear structural dynamics, though accuracy still recommends $\\Delta t \\le T/10$.',
    ],
    definitions: [
      {
        termFa: 'خطای برش موضعی در برابر سراسری (Local vs. Global Error)',
        termEn: 'Local vs. Global Truncation Error',
        defFa: 'خطای موضعی خطای ایجادشده در یک گام واحد ($O(h^{p+1})$) و خطای سراسری جمع انباشته خطاها تا زمان نهایی $T$ ($O(h^p)$) است.',
        defEn: 'Local error occurs in a single step ($O(h^{p+1})$); global error accumulates across $T/h$ steps ($O(h^p)$).',
      },
      {
        termFa: 'معادله سفت (Stiff ODE)',
        termEn: 'Stiff ODE',
        defFa: 'معادله یا دستگاهی که در آن نرخ‌های تغییر بسیار سریع و بسیار کند هم‌زمان وجود دارند و روش‌های صریح را مجبور به انتخاب گام‌های بسیار ریز می‌کنند.',
        defEn: 'An ODE system containing widely separated time scales that forces explicit methods to take tiny stability-limited time steps.',
      },
    ],
    formulas: [
      {
        nameFa: 'الگوریتم کلاسیک رانگ-کوتا مرتبه ۴ (RK4)',
        nameEn: 'Classical 4th-Order Runge-Kutta (RK4)',
        latex: 'y_{n+1} = y_n + \\frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4), \\quad \\begin{cases} k_1 = f(t_n, y_n) \\\\ k_2 = f(t_n+\\frac{h}{2}, y_n+\\frac{h}{2}k_1) \\\\ k_3 = f(t_n+\\frac{h}{2}, y_n+\\frac{h}{2}k_2) \\\\ k_4 = f(t_n+h, y_n+h k_3) \\end{cases}',
        symbolsFa: '$h = \\Delta t$: گام زمانی؛ $k_1 \\dots k_4$: چهار تخمین شیب در نقاط ابتدا، میانه و انتهای گام.',
        symbolsEn: '$h = \\Delta t$: time step; $k_1 \\dots k_4$: four stage slope evaluations.',
      },
      {
        nameFa: 'شرط پایداری اویلر صریح و گام زمانی پیشنهادی دینامیک سازه',
        nameEn: 'Explicit Euler Stability & Seismic Time-Step Guideline',
        latex: '|1 - k h| \\le 1 \\;\\Longleftrightarrow\\; h \\le \\frac{2}{k}, \\qquad \\Delta t_{\\text{seismic}} \\le \\frac{T_n}{10}',
        symbolsFa: '$k$: نرخ افت معادله آزمون؛ $T_n$: پریود طبیعی مود مؤثر سازه در تحلیل تاریخچه زمانی.',
        symbolsEn: '$k$: decay rate; $T_n$: natural period of the relevant structural mode.',
      },
    ],
    units: [
      { quantityFa: 'گام زمانی انتگرال‌گیری', quantityEn: 'Integration Time Step', siUnit: 's (or hr / day)', noteFa: 'نماد: $h$ یا $\\Delta t$', noteEn: 'Symbol: $h$ or $\\Delta t$' },
      { quantityFa: 'ضریب تقویت پایداری', quantityEn: 'Stability Amplification Factor', siUnit: 'dimensionless', noteFa: 'بی‌بعد؛ برای پایداری باید $\\le 1$ باشد', noteEn: 'Dimensionless; must satisfy $\\le 1$ for stability' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): مقایسه یک گام اویلر و RK4 برای افت BOD',
      titleEn: 'Worked Example (Hypothetical): One Step of Euler vs. RK4 on River BOD Decay',
      givenFa: 'برای معادله افت آلاینده $y\' = -0.8y$ با شرط اولیه $y(0) = 100\\,\\text{mg/L}$ (داده آموزشی فرضی)، با گام بزرگ $h = 1.0\\,\\text{day}$ مقدار $y(1)$ را با اویلر صریح، RK4 و حل دقیق $100e^{-0.8}$ مقایسه کنید.',
      givenEn: 'For $y\' = -0.8y$ with $y(0) = 100\\,\\text{mg/L}$ (hypothetical) and large step $h = 1.0\\,\\text{day}$, compare Explicit Euler, RK4, and exact $100e^{-0.8}$.',
      steps: [
        {
          fa: 'گام ۱ — مقدار دقیق تحلیلی در $t = 1$:',
          en: 'Step 1 — Exact analytical value at $t = 1$:',
          latex: 'y_{\\text{exact}}(1) = 100\\,e^{-0.8} \\approx 44.9329\\,\\text{mg/L}',
        },
        {
          fa: 'گام ۲ — یک گام اویلر صریح ($h=1$):',
          en: 'Step 2 — One Explicit Euler step ($h=1$):',
          latex: 'y_{\\text{Euler}}(1) = 100 + 1.0(-0.8 \\times 100) = 20.0000\\,\\text{mg/L} \\quad (\\text{Error} = 24.93)',
        },
        {
          fa: 'گام ۳ — یک گام RK4 ($h=1$):',
          en: 'Step 3 — One Classical RK4 step ($h=1$):',
          latex: 'k_1 = -80,\\; k_2 = -48,\\; k_3 = -60.8,\\; k_4 = -31.36 \\;\\Rightarrow\\; y_{\\text{RK4}}(1) = 100 + \\frac{1}{6}(-328.96) = 45.1733\\,\\text{mg/L}',
        },
      ],
      answerFa: 'با همین گام درشت $h=1$، خطای اویلر $24.93\\,\\text{mg/L}$ ($55\\%$) اما خطای RK4 تنها $0.24\\,\\text{mg/L}$ ($0.5\\%$) یعنی بیش از **۱۰۰ برابر دقیق‌تر** است!',
      answerEn: 'Even at coarse $h=1$, Euler errs by $24.93\\,\\text{mg/L}$ (55%) whereas RK4 errs by only $0.24\\,\\text{mg/L}$ (0.5%)—over 100x more accurate.',
    },
    diagramType: 'math_g_ode_fdm',
    diagramCaptionFa: 'سمت چپ: مقایسه انحراف و نوسان اویلر $O(h)$ در برابر انطباق دقیق رانگ-کوتا مرتبه ۴ ($O(h^4)$) روی منحنی تحلیلی.',
    diagramCaptionEn: 'Left: Euler $O(h)$ drift/oscillation vs. RK4 $O(h^4)$ tracking of the exact analytical curve.',
    commonMistakesFa: [
      'اعتماد به خروجی تاریخچه زمانی بدون اجرای تست «نصف‌کردن گام زمانی» ($\\Delta t \\to \\Delta t/2$) برای اطمینان از همگرایی پاسخ.',
      'استفاده از اویلر صریح در مسائل سفت (مثل نرخ‌های واکنش بسیار سریع یا مودهای فرکانس بالای سازه) که منجر به واگرایی ناگهانی می‌شود.',
    ],
    commonMistakesEn: [
      'Trusting a time-history output without running a $\\Delta t \\to \\Delta t/2$ step-refinement convergence check.',
      'Applying explicit Euler to stiff systems or high-frequency structural modes, causing explosive divergence.',
    ],
    practicalNotesFa: [
      'در آزمایشگاه ۹ همین درس، حاصل‌ضرب $kh$ را بزرگ‌تر از ۲ کنید تا نوسان و واگرایی اویلر را با چشم ببینید و جدول نصف‌کردن گام (کاهش ۱۶برابری خطای RK4) را بررسی کنید.',
      'در تحلیل تاریخچه زمانی لرزه‌ای، حتی با روش بدون قید پایدار نیومارک، گام $\\Delta t$ باید کوچک‌تر از $T_n/10$ و همچنین کوچک‌تر از گام ثبت شتاب‌نگاشت باشد تا خطای کشیدگی پریود رخ ندهد.',
    ],
    practicalNotesEn: [
      'In Virtual Lab 9 below, push $kh > 2$ to watch Euler blow up while verifying the 16x RK4 error reduction in the step-halving table.',
      'Even with unconditionally stable Newmark-$\\beta$, keep $\\Delta t \\le T_n/10$ to avoid numerical period elongation.',
    ],
    exercises: [
      {
        id: 'ex_g5_1',
        questionFa: 'برای معادله خنک‌شدن بتن با نرخ $k = 2.5\\,\\text{day}^{-1}$، حداکثر گام زمانی $h$ برای آنکه روش اویلر صریح واگرا نشود چقدر است؟',
        questionEn: 'For a cooling ODE with $k = 2.5\\,\\text{day}^{-1}$, what is the maximum stable Explicit Euler step $h$?',
        solutionFa: 'شرط پایداری $kh \\le 2 \\Rightarrow h \\le 2 / 2.5 = 0.8\\,\\text{day}$. برای پرهیز از نوسان غیرفیزیکی علامتی نیز باید $h \\le 1/2.5 = 0.4\\,\\text{day}$ باشد.',
        solutionEn: 'Stability requires $h \\le 2/2.5 = 0.8\\,\\text{day}$, and non-oscillatory decay requires $h \\le 0.4\\,\\text{day}$.',
        solutionLatex: 'h_{\\max} = \\frac{2}{2.5} = 0.8\\,\\text{day}',
      },
    ],
    summaryFa:
      'حل عددی ODEها پلی مستقیم به تحلیل تاریخچه زمانی سازه و روندیابی سیلاب است؛ RK4 دقت $O(h^4)$ در گام‌های متوسط فراهم می‌کند و آزمون نصف‌کردن گام، ابزار استاندارد اطمینان از پایداری و همگرایی است.',
    summaryEn:
      'Numerical ODE solvers power seismic time-history and flood routing; RK4 provides $O(h^4)$ accuracy, while step-halving verifies stability and convergence.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 25–26',
      'Burden, Faires & Burden, Numerical Analysis (10th Ed., 2016) — Chapter 5',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'ode_numeric_lab',
      physicalInterpretationFa:
        'اویلر صریح مانند رانندگی در پیچ با ثابت نگه داشتن فرمان بر اساس جهت ابتدای مسیر است؛ RK4 پیش از حرکت، شیب مسیر را در میانه و انتهای گام هم پیش‌بینی و تصحیح می‌کند.',
      physicalInterpretationEn:
        'Explicit Euler drives around a curve holding the initial steering angle fixed; RK4 samples mid-step and end-step slopes before committing to the next state.',
      tieredExercises: [
        {
          id: 'te_g5_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'اگر گام زمانی $h$ را در روش RK4 نصف کنیم، خطای سراسری تقریباً چند برابر کمتر می‌شود؟',
          questionEn: 'If step size $h$ is halved in RK4, by approximately what factor does global error decrease?',
          optionsFa: ['حدود ۱۶ برابر ($2^4$)', 'حدود ۲ برابر ($2^1$)', 'حدود ۴ برابر ($2^2$)', 'حدود ۸ برابر ($2^3$)'],
          optionsEn: ['~16x ($2^4$)', '~2x ($2^1$)', '~4x ($2^2$)', '~8x ($2^3$)'],
          correctIndex: 0,
          solutionFa: 'چون خطای سراسری RK4 از مرتبه $O(h^4)$ است، نصف شدن $h$ خطا را به $(1/2)^4 = 1/16$ کاهش می‌دهد.',
          solutionEn: 'Since RK4 has $O(h^4)$ global error, halving $h$ scales error by $(1/2)^4 = 1/16$.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_burden_10e'],
      crossFacultyLinks: [
        {
          facultyId: 'fac07',
          lessonId: 'f7_modal_spec',
          labelFa: 'تحلیل تاریخچه زمانی و انتخاب گام Δt (fac07)',
          labelEn: 'Seismic Time-History & Δt Selection (fac07)',
          relationFa: 'انتقال مستقیم مفاهیم پایداری و گام زمانی عددی به دینامیک سازه‌های لرزه‌ای',
          relationEn: 'Direct link from ODE step-size stability to seismic time-history integration',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g5_1',
          category: 'formula',
          frontFa: 'شرط پایداری مطلق روش اویلر صریح روی $y\' = -ky$ چیست؟',
          frontEn: 'What is the absolute stability condition of Explicit Euler on $y\' = -ky$?',
          backFa: '$|1 - kh| \\le 1$ یعنی $0 < kh \\le 2$.',
          backEn: '$|1 - kh| \\le 1$, i.e. $0 < kh \\le 2$.',
        },
      ],
      qualityRubric: { depth25: 25, fromZero20: 19, examples15: 15, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },

  // =========================================================================
  // MATH-G6: Introductory Numerical PDE (FDM) & Software Verification
  // =========================================================================
  f12_g6: {
    subtopicId: 'f12_g6',
    facultyId: 'fac12',
    code: 'MATH-G6',
    titleFa: 'حل عددی مقدماتی PDE (تفاضل محدود) و تحلیل خطا و اعتبارسنجی نرم‌افزارهای مهندسی',
    titleEn: 'Introductory Numerical PDE (FDM) & Engineering Software Verification',
    prerequisitesFa: [
      'حل عددی ODE (درس MATH-G5)',
      'معادلات PDE کلاسیک عمران (درس MATH-F4)',
    ],
    prerequisitesEn: [
      'Numerical ODE Solvers (MATH-G5)',
      'Canonical Civil PDEs (MATH-F4)',
    ],
    learningObjectivesFa: [
      'گسسته‌سازی معادله لاپلاس دوبعدی (نشت زیر سد) با الگوی ۵نقطه‌ای تفاضل محدود (FDM) و تبدیل آن به دستگاه خطی گرهی.',
      'گسسته‌سازی معادله تحکیم یک‌بعدی ترزاقی با روش صریح (FTCS) و اعمال شرط پایداری $r = c_v \\Delta t / \\Delta z^2 \\le 1/2$.',
      'اجرای پروتکل حرفه‌ای «راستی‌آزمایی و اعتبارسنجی» (V&V) نتایج نرم‌افزارهای مهندسی عمران (تعادل، حساسیت مش، کنترل دستی و مقایسه تحلیلی).',
    ],
    learningObjectivesEn: [
      'Discretize 2D Laplace seepage with the 5-point Finite Difference stencil into a sparse nodal linear system.',
      'Discretize 1D Terzaghi consolidation via explicit FTCS and enforce the stability condition $r = c_v \\Delta t / \\Delta z^2 \\le 1/2$.',
      'Execute a rigorous Verification & Validation (V&V) QA protocol for commercial civil software models.',
    ],
    introductionFa:
      'وقتی هندسه پی زیر یک سد خاکی نامنظم است یا لایه‌های خاک خواص متفاوت دارند، جداسازی متغیرهای تحلیلی دیگر جواب نمی‌دهد؛ اینجا روش **تفاضل محدود (FDM)** مشتقات جزئی PDE را روی شبکه‌ای از گره‌ها به روابط جبری ساده تبدیل می‌کند. در گام دوم و حیاتی‌تر، مهندس عمران باید بداند «رنگارنگ بودن کانتورهای نرم‌افزار به معنای درستی پاسخ نیست!» و پروتکل استاندارد ممیزی و اعتبارسنجی مدل عددی را مسلط باشد.',
    introductionEn:
      'When dam foundations or layered soils have complex geometry, analytical PDE methods give way to the Finite Difference Method (FDM). Just as critical, civil engineers must master formal Verification & Validation (V&V) protocols because colorful software contours never guarantee physical truth.',
    conceptualExplanationFa: [
      '۱. الگوی ۵نقطه‌ای تفاضل محدود برای معادله لاپلاس (نشت ماندگار): با جایگذاری تقریب مرکزی مشتق دوم در $\\partial^2 h/\\partial x^2 + \\partial^2 h/\\partial y^2 = 0$ روی شبکه مربعی ($\\Delta x = \\Delta y$)، به قانون زیبای «میانگین ۴ همسایه» می‌رسیم: $h_{i,j} = \\frac{1}{4}(h_{i+1,j}+h_{i-1,j}+h_{i,j+1}+h_{i,j-1})$ که با گاوس-سایدل به‌راحتی حل می‌شود.',
      '۲. روش صریح FTCS برای معادله تحکیم/انتشار و شرط پایداری: در $\\partial u/\\partial t = c_v \\partial^2 u/\\partial z^2$، اگر گام زمانی صریح باشد داریم $u_i^{n+1} = u_i^n + r(u_{i+1}^n - 2u_i^n + u_{i-1}^n)$ با $r = c_v \\Delta t / \\Delta z^2$. برای جلوگیری از واگرایی انفجاری باید حتماً $r \\le 0.5$ باشد (نصف کردن اندازه مش $\\Delta z$ گام زمانی مجاز را ۴ برابر کوچک می‌کند!). روش ضمنی کرانک-نیکلسون (Crank-Nicolson) بدون قید پایدار و $O(\\Delta t^2 + \\Delta z^2)$ است.',
      '۳. تفاوت راستی‌آزمایی (Verification) و اعتبارسنجی (Validation): راستی‌آزمایی می‌پرسد «آیا معادلات را درست حل کرده‌ایم؟» (بررسی همگرایی مش، تعادل نیروها، مقایسه با حل بسته تحلیلی). اعتبارسنجی می‌پرسد «آیا معادلات درستی انتخاب کرده‌ایم؟» (مقایسه با رفتار واقعی سازه/آزمایشگاه).',
      '۴. چک‌لیست ۵مرحله‌ای ممیزی خروجی نرم‌افزار عمران: (۱) تعادل کل ($\\sum F = 0, \\sum M = 0$ و عکس‌العمل کل تکیه‌گاه = وزن کل)؛ (۲) کنترل مرتبه بزرگی و تغییرشکل با حل دستی ساده؛ (۳) آزمون حساسیت مش (Mesh Convergence) و گام زمانی؛ (۴) کنترل شرایط مرزی، واحدها و عدم وجود مکانیزم/بدشرطی؛ (۵) تست با یک مسئله مرجع تحلیلی (Benchmark).',
    ],
    conceptualExplanationEn: [
      '1. 5-point Laplace stencil: on a uniform grid ($\\Delta x = \\Delta y$), steady seepage reduces to averaging four neighbors, solvable by Gauss-Seidel.',
      '2. Explicit FTCS diffusion/consolidation: requires $r = c_v \\Delta t / \\Delta z^2 \\le 0.5$ for stability; Crank-Nicolson removes the step limit with $O(\\Delta t^2 + \\Delta z^2)$ accuracy.',
      '3. Verification vs. Validation: Verification asks "Did we solve the equations right?" (mesh convergence, equilibrium); Validation asks "Did we solve the right equations?" (physical reality).',
      '4. 5-step Civil Software QA Checklist: global equilibrium, hand-check order of magnitude, mesh/time-step convergence, units/BC/conditioning audit, and analytical benchmark check.',
    ],
    definitions: [
      {
        termFa: 'مطالعه همگرایی مش (Mesh Convergence Study)',
        termEn: 'Mesh Convergence Study',
        defFa: 'ریزتر کردن سیستماتیک شبکه عددی (مثلاً نصف کردن اندازه المان) و رصد تغییرات کمیت‌های بحرانی (خیز، تنش، دبی نشت) تا زمانی که پاسخ دیگر وابسته به مش نباشد.',
        defEn: 'Systematically refining grid/element size until critical outputs (deflection, stress, seepage) stabilize independent of mesh resolution.',
      },
      {
        termFa: 'عدد پایداری انتشار ($r = c_v \\Delta t / \\Delta z^2$)',
        termEn: 'Diffusion Stability Number ($r$)',
        defFa: 'کمیت بی‌بعد کنترل‌کننده پایداری روش تفاضل محدود صریح در مسائل تحکیم و انتقال حرارت ($r \\le 0.5$).',
        defEn: 'Dimensionless parameter governing explicit FTCS stability for consolidation/heat equations ($r \\le 0.5$).',
      },
    ],
    formulas: [
      {
        nameFa: 'الگوی ۵نقطه‌ای لاپلاس و گام صریح تحکیم ترزاقی',
        nameEn: '5-Point Laplace Stencil & Explicit FTCS Consolidation Step',
        latex: 'h_{i,j} = \\frac{h_{i+1,j}+h_{i-1,j}+h_{i,j+1}+h_{i,j-1}}{4}, \\qquad u_i^{n+1} = u_i^n + r(u_{i+1}^n - 2u_i^n + u_{i-1}^n), \\; r = \\frac{c_v \\Delta t}{\\Delta z^2} \\le \\frac{1}{2}',
        symbolsFa: '$h_{i,j}$: هد کل هیدرولیکی در گره $(i,j)$؛ $u_i^n$: فشار آب حفره‌ای در عمق $z_i$ و زمان $t_n$.',
        symbolsEn: '$h_{i,j}$: total hydraulic head at node $(i,j)$; $u_i^n$: excess pore pressure at depth $z_i$ and time $t_n$.',
      },
    ],
    units: [
      { quantityFa: 'ضریب تحکیم خاک ($c_v$)', quantityEn: 'Coefficient of Consolidation', siUnit: 'm^2/s (or m^2/yr)', noteFa: 'در $r = c_v \\Delta t / \\Delta z^2$ باید واحدها هم‌ساز باشند', noteEn: 'Units must match $\\Delta t$ and $\\Delta z$ so $r$ is dimensionless' },
      { quantityFa: 'هد کل هیدرولیکی ($h$)', quantityEn: 'Total Hydraulic Head', siUnit: 'm', noteFa: 'مجموع هد ارتفاعی و فشاری', noteEn: 'Sum of elevation and pressure heads' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تعیین حداکثر گام زمانی پایدار در تفاضل محدود تحکیم',
      titleEn: 'Worked Example (Hypothetical): Maximum Stable Time Step in FDM Consolidation',
      givenFa: 'یک لایه رس به ضخامت $H = 4\\,\\text{m}$ با $c_v = 2.0\\,\\text{m}^2/\\text{yr}$ (داده آموزشی فرضی) را به ۸ لایه مساوی ($\\Delta z = 0.5\\,\\text{m}$) تقسیم کرده‌ایم. حداکثر گام زمانی مجاز $\\Delta t_{\\max}$ برای روش صریح FTCS چقدر است و اگر مش را دو برابر ریزتر کنیم ($\\Delta z = 0.25\\,\\text{m}$) چه اتفاقی می‌افتد؟',
      givenEn: 'A 4 m clay layer with $c_v = 2.0\\,\\text{m}^2/\\text{yr}$ (hypothetical) is divided into $\\Delta z = 0.5\\,\\text{m}$ nodes. Find $\\Delta t_{\\max}$ for explicit FTCS, and see what happens if $\\Delta z$ is halved to $0.25\\,\\text{m}$.',
      steps: [
        {
          fa: 'گام ۱ — اعمال شرط پایداری $r = c_v \\Delta t / \\Delta z^2 \\le 0.5$ برای $\\Delta z = 0.5\\,\\text{m}$:',
          en: 'Step 1 — Enforce $r = c_v \\Delta t / \\Delta z^2 \\le 0.5$ for $\\Delta z = 0.5\\,\\text{m}$:',
          latex: '\\Delta t_{\\max} = \\frac{0.5\\,(\\Delta z)^2}{c_v} = \\frac{0.5 \\times 0.5^2}{2.0} = 0.0625\\,\\text{yr} \\approx 22.8\\,\\text{days}',
        },
        {
          fa: 'گام ۲ — نصف کردن اندازه مش به $\\Delta z = 0.25\\,\\text{m}$:',
          en: 'Step 2 — Halve spatial spacing to $\\Delta z = 0.25\\,\\text{m}$:',
          latex: '\\Delta t_{\\max,\\text{new}} = \\frac{0.5 \\times 0.25^2}{2.0} = 0.015625\\,\\text{yr} \\approx 5.7\\,\\text{days}',
        },
      ],
      answerFa: 'با نصف شدن $\\Delta z$، حداکثر گام زمانی پایدار دقیقاً ۴ برابر کاهش یافت (از ۲۲٫۸ روز به ۵٫۷ روز)؛ به همین دلیل در شبیه‌سازی‌های طولانی‌مدت از روش‌های ضمنی (کرانک-نیکلسون) استفاده می‌شود.',
      answerEn: 'Halving $\\Delta z$ reduces $\\Delta t_{\\max}$ by $4\\times$ (22.8 days $\\to$ 5.7 days), motivating unconditionally stable implicit schemes like Crank-Nicolson.',
    },
    diagramType: 'math_g_ode_fdm',
    diagramCaptionFa: 'سمت راست: الگوی ۵نقطه‌ای تفاضل محدود برای معادله لاپلاس نشت ماندگار زیر سد ($h_{i,j}$ میانگین چهار گره همسایه است).',
    diagramCaptionEn: 'Right: 5-point FDM stencil for 2D Laplace steady seepage under a dam.',
    commonMistakesFa: [
      'پذیرش پاسخ یک مدل عددی تنها با یک اندازه مش درشت (به‌ویژه در نواحی تمرکز تنش مانند گوشه بازشو یا پی نوار).',
      'فراموش کردن کنترل تعادل کل (مقایسه مجموع عکس‌العمل‌های تکیه‌گاهی با مجموع بارهای واردشده).',
    ],
    commonMistakesEn: [
      'Accepting a single coarse-mesh run without mesh convergence verification near stress concentrations.',
      'Skipping global equilibrium verification (sum of support reactions vs. sum of applied loads).',
    ],
    practicalNotesFa: [
      'در شبکه‌های تفاضل محدود و اجزای محدود، اگر ریز کردن مش پاسخ جابه‌جایی را زیر $1\\%$ تغییر دهد اما تنش در یک گوشه تیز همچنان رشد کند، با «تکینگی تنش هندسی» طرف هستید نه خطای همگرایی!',
      'پروتکل V&V این درس مقدمه مستقیم درس کنترل کیفیت مدل‌های نرم‌افزاری در دانشکده تحلیل سازه (`fac02`) است.',
    ],
    practicalNotesEn: [
      'If displacements converge within 1% upon mesh refinement while stress at a re-entrant corner grows unboundedly, you are observing a geometric stress singularity.',
      'This V&V workflow directly prepares you for software QA in Structural Analysis (`fac02`).',
    ],
    exercises: [
      {
        id: 'ex_g6_1',
        questionFa: 'در یک شبکه مربعی نشت ماندگار زیر سد، چهار همسایه گره داخلی $(i,j)$ دارای هدهای $12\\,\\text{m}$، $10\\,\\text{m}$، $8\\,\\text{m}$ و $6\\,\\text{m}$ هستند (داده فرضی). هد گره مرکزی در تکرار تفاضل محدود چقدر است؟',
        questionEn: 'In a uniform Laplace seepage grid, the four neighbors of node $(i,j)$ have heads $12, 10, 8, 6\\,\\text{m}$ (hypothetical). Find the central head.',
        solutionFa: 'طبق الگوی ۵نقطه‌ای لاپلاس: $h_{i,j} = (12 + 10 + 8 + 6)/4 = 9.0\\,\\text{m}$.',
        solutionEn: 'By the 5-point Laplace average: $h_{i,j} = (12 + 10 + 8 + 6)/4 = 9.0\\,\\text{m}$.',
        solutionLatex: 'h_{i,j} = \\frac{12 + 10 + 8 + 6}{4} = 9.0\\,\\text{m}',
      },
    ],
    summaryFa:
      'تفاضل محدود (FDM) معادلات PDE نشت و تحکیم را به جبر شبکه‌ای ساده تبدیل می‌کند، اما اعتبار هر تحلیل عددی در مهندسی عمران منوط به اجرای پروتکل V&V شامل تعادل کل، همگرایی مش و راستی‌آزمایی دستی است.',
    summaryEn:
      'FDM converts civil seepage and consolidation PDEs into nodal algebra, while engineering credibility demands formal V&V: global equilibrium, mesh convergence, and hand checks.',
    references: [
      'Chapra & Canale, Numerical Methods for Engineers (8th Ed., 2021) — Chapters 29–30',
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford, 2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_numerical_lab',
      interactiveSandboxDefaultTab: 'ode_numeric_lab',
      physicalInterpretationFa:
        'در نشت ماندگار (لاپلاس)، هیچ منبع یا چاهی داخل خاک نیست؛ پس هد هر نقطه نمی‌تواند بیشتر از بیشینه یا کمتر از کمینه همسایگانش باشد (اصل ماکزیمم).',
      physicalInterpretationEn:
        'In steady Laplace seepage with no internal sources, every interior head is the exact average of its neighbors (maximum principle).',
      tieredExercises: [
        {
          id: 'te_g6_1',
          category: 'quiz',
          categoryFa: 'آزمون مفهومی',
          categoryEn: 'Conceptual Quiz',
          questionFa: 'کدام اقدام جزو «راستی‌آزمایی عددی» (Verification) یک مدل نرم‌افزاری محسوب می‌شود؟',
          questionEn: 'Which action belongs to numerical Verification of a civil software model?',
          optionsFa: [
            'بررسی تساوی مجموع عکس‌العمل‌های تکیه‌گاهی با مجموع بارهای واردشده و اجرای آزمون همگرایی مش',
            'انتخاب رنگ‌بندی جذاب‌تر برای گزارش کارفرما',
            'حذف هشدارهای عدد شرطی از فایل گزارش خروجی',
            'تغییر مقاومت بتن بدون انجام آزمایش واقعی',
          ],
          optionsEn: [
            'Checking global reaction equilibrium against applied loads and running a mesh-convergence study',
            'Selecting brighter contour colors for the client report',
            'Suppressing conditioning warnings in the output log',
            'Altering concrete strength without lab test evidence',
          ],
          correctIndex: 0,
          solutionFa: 'راستی‌آزمایی یعنی اطمینان از اینکه مدل معادلات ریاضی را بدون خطای گسسته‌سازی یا نقض تعادل حل کرده است.',
          solutionEn: 'Verification confirms the mathematical equations were solved accurately with equilibrium and converged discretization.',
        },
      ],
      bibliographyIds: ['bib_chapra_8e', 'bib_heidarzadeh_2025', 'bib_tudelft_fem'],
      crossFacultyLinks: [
        {
          facultyId: 'fac02',
          lessonId: 'f2_software_workflows',
          labelFa: 'کنترل کیفیت و اعتبارسنجی مدل‌های نرم‌افزاری (fac02)',
          labelEn: 'Structural Software QA & Verification (fac02)',
          relationFa: 'پیاده‌سازی عملی پروتکل ممیزی مدل‌های عددی در تحلیل سازه',
          relationEn: 'Operationalizing numerical QA/V&V protocols in structural software models',
          direction: 'application',
        },
      ],
      flashcards: [
        {
          id: 'fc_g6_1',
          category: 'definition',
          frontFa: 'شرط پایداری روش تفاضل محدود صریح (FTCS) برای معادله تحکیم یک‌بعدی چیست؟',
          frontEn: 'What is the explicit FTCS stability criterion for 1D consolidation?',
          backFa: '$r = \\frac{c_v \\Delta t}{\\Delta z^2} \\le \\frac{1}{2}$.',
          backEn: '$r = \\frac{c_v \\Delta t}{\\Delta z^2} \\le \\frac{1}{2}$.',
        },
      ],
      qualityRubric: { depth25: 24, fromZero20: 19, examples15: 14, practical15: 15, refs10: 10, practice10: 9, ux5: 5 },
    },
  },
};
