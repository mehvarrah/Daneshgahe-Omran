/**
 * Faculty 12 — Track K: Advanced Civil Engineering Mathematics (مسیر K: ریاضیات پیشرفته مهندسی عمران)
 * Covers all 8 Track K topics across 5 full standard 16-section university lessons:
 * - f12_k1 (MATH-K1): Tensors & Index Notation for Continuum Mechanics
 * - f12_k2 (MATH-K2): Calculus of Variations, Minimum Potential Energy & Virtual Work
 * - f12_k3 (MATH-K3): Advanced PDEs, Numerical PDE Solvers & Wave/Fourier Analysis
 * - f12_k4 (MATH-K4): Mathematical Foundations of Finite Element Methods (Weak Form, Galerkin & Convergence)
 * - f12_k5 (MATH-K5): Structural Reliability (FORM/Fragility) & Advanced Modeling / Buckingham Π
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC12_LAST_REVIEW_DATE } from './fac12_core_curriculum';

const STD_DISCLAIMER_FA =
  'مسائل، پارامترهای مصالح و مقیاس‌های این درس «داده آموزشی فرضی» برای آموزش ریاضیات پیشرفته مهندسی عمران هستند و جایگزین تحلیل اجرایی پروژه یا ضوابط رسمی آیین‌نامه‌ها نمی‌شوند.';
const STD_DISCLAIMER_EN =
  'Material parameters, loads, and model scales in this lesson are hypothetical educational data for teaching advanced civil engineering mathematics and do not replace certified project design or official codes.';

export const FAC12_TRACK_K_LESSONS: Record<string, StandardUniversityLesson> = {
  // =========================================================================
  // MATH-K1: Tensors & Index Notation for Continuum Mechanics
  // =========================================================================
  f12_k1: {
    subtopicId: 'f12_k1',
    facultyId: 'fac12',
    code: 'MATH-K1',
    titleFa: 'تانسورها و نمادگذاری اندیسی در مکانیک محیط پیوسته',
    titleEn: 'Tensors & Index Notation for Continuum Mechanics',
    prerequisitesFa: [
      'مقادیر ویژه، بردارهای ویژه و ماتریس‌های متقارن (درس MATH-D4)',
      'دیورژانس و قضیه گاوس در میدان‌های برداری (درس MATH-C5)',
    ],
    prerequisitesEn: [
      'Eigenvalues, Eigenvectors & Symmetric Matrices (MATH-D4)',
      'Divergence & Gauss Theorem in Vector Fields (MATH-C5)',
    ],
    learningObjectivesFa: [
      'تسلط بر قرارداد جمع انیشتین، دلتای کرونکر $\\delta_{ij}$ و نماد مشتق مکانی (ویرگول اندیسی) برای نگارش فشرده معادلات مکانیک محیط پیوسته.',
      'تفسیر فیزیکی تانسور تنش کوشی $\\sigma_{ij}$، تانسور کرنش کوچک $\\varepsilon_{ij}$ و قانون تبدیل تانسوری تحت دوران محورها.',
      'محاسبه نامتغیرهای تنش ($I_1, J_2$)، تجزیه هیدرواستاتیک–انحرافی و تنش معادل فون‌میزز برای ارزیابی تسلیم مصالح و خاک.',
    ],
    learningObjectivesEn: [
      'Use Einstein summation, Kronecker delta $\\delta_{ij}$, and comma-derivative notation for compact continuum equations.',
      'Interpret Cauchy stress $\\sigma_{ij}$, small-strain $\\varepsilon_{ij}$, and orthogonal tensor transformation laws.',
      'Compute stress invariants ($I_1, J_2$), hydrostatic–deviatoric decomposition, and von Mises equivalent stress.',
    ],
    introductionFa:
      'وقتی از تیرهای یک‌بعدی وارد تحلیل سد بتنی، تونل در توده سنگ، لایه‌های خاک سه‌بعدی یا پوسته‌های فضایی می‌شویم، یک عدد ساده دیگر وضعیت تنش یا کرنش را توصیف نمی‌کند. زبان استاندارد مکانیک محیط پیوسته، «تانسورها» و «نمادگذاری اندیسی» است که قوانین فیزیکی را مستقل از چرخش دستگاه مختصات بیان می‌کند.',
    introductionEn:
      'Moving from 1D beams to concrete dams, rock tunnels, 3D soil continua, or shell roofs requires tensors and index notation—the coordinate-independent language of continuum mechanics.',
    conceptualExplanationFa: [
      '۱. قرارداد جمع انیشتین و دلتای کرونکر: هر اندیسی که در یک جمله دقیقاً دو بار تکرار شود (اندیس ساختگی یا Dummy)، به‌طور خودکار از $1$ تا $3$ جمع می‌خورد؛ مثلاً $\\sigma_{kk} = \\sigma_{11}+\\sigma_{22}+\\sigma_{33}$. اندیسی که یک بار می‌آید (اندیس آزاد) نماینده ۳ مؤلفه است. دلتای کرونکر $\\delta_{ij}$ برای $i=j$ برابر $1$ و برای $i \\ne j$ برابر $0$ است.',
      '۲. تانسور تنش کوشی و تعادل محیط پیوسته: بردار تنش روی صفحه‌ای با بردار یکه عمود $n_j$ از فرمول کوشی $t_i = \\sigma_{ij} n_j$ به‌دست می‌آید. با اعمال قضیه دیورژانس گاوس بر حجم دلخواه، معادله تعادل دیفرانسیلی به‌شکل فشرده $\\sigma_{ij,j} + b_i = 0$ حاصل می‌شود (که ویرگول $j$ یعنی $\\partial / \\partial x_j$) و تعادل گشتاور تقارن تانسور تنش ($\\sigma_{ij} = \\sigma_{ji}$) را ثابت می‌کند.',
      '۳. نامتغیرها و تجزیه هیدرواستاتیک–انحرافی: هرچند مؤلفه‌های $\\sigma_{ij}$ با چرخش محورهای مختصات تغییر می‌کنند ($\\boldsymbol{\\sigma}\' = \\mathbf{Q}\\boldsymbol{\\sigma}\\mathbf{Q}^T$)، اما فیزیک تسلیم یا گسیختگی نباید به انتخاب محورها وابسته باشد! لذا تنش را به بخش میانگین هیدرواستاتیک $\\sigma_m = I_1/3$ (تغییر حجم) و تانسور انحرافی $s_{ij} = \\sigma_{ij} - \\sigma_m\\delta_{ij}$ (تغییر شکل برشی) تجزیه می‌کنیم.',
      '۴. پیوند با معیارهای گسیختگی عمران: معیار تسلیم فون‌میزز برای فولاد تنها تابع نامتغیر دوم انحرافی $J_2$ است ($\\sigma_{\\text{vm}} = \\sqrt{3 J_2}$)، در حالی که در خاک و بتن که مقاومت به فشار همه‌جانبه حساس است (معیارهای دراکر–پراگر و موهر–کولمب)، هر دو نامتغیر $I_1$ و $J_2$ نقش دارند.',
    ],
    conceptualExplanationEn: [
      '1. Einstein summation contracts repeated indices over 1..3; Kronecker delta $\\delta_{ij}$ acts as the index-substitution identity.',
      '2. Cauchy traction $t_i=\\sigma_{ij}n_j$ and equilibrium $\\sigma_{ij,j}+b_i=0$ with symmetry $\\sigma_{ij}=\\sigma_{ji}$.',
      '3. Orthogonal rotation $\\boldsymbol{\\sigma}\'=\\mathbf{Q}\\boldsymbol{\\sigma}\\mathbf{Q}^T$ preserves invariants ($I_1, J_2$) and hydrostatic/deviatoric split.',
      '4. Steel yielding (von Mises) depends on $J_2$ alone, while cohesive-frictional soils and concrete depend on both $I_1$ and $J_2$.',
    ],
    definitions: [
      {
        termFa: 'تانسور تنش انحرافی ($s_{ij}$)',
        termEn: 'Deviatoric Stress Tensor ($s_{ij}$)',
        defFa: 'بخش بدون اثر (Traceless) از تانسور تنش ($s_{ij} = \\sigma_{ij} - \\frac{1}{3}\\sigma_{kk}\\delta_{ij}$) که عامل اصلی تغییر شکل برشی و تسلیم پلاستیک فولاد است.',
        defEn: 'Traceless part of stress ($s_{ij}=\\sigma_{ij}-\\sigma_m\\delta_{ij}$) driving shear distortion and ductile yielding.',
      },
      {
        termFa: 'نامتغیرهای تنش ($I_1, J_2$)',
        termEn: 'Stress Invariants ($I_1, J_2$)',
        defFa: 'ترکیب‌های اسکالر از مؤلفه‌های تنش که مقدارشان تحت هر چرخش صلب دستگاه مختصات کاملاً ثابت می‌ماند.',
        defEn: 'Scalar combinations of stress components that remain strictly unchanged under coordinate rotations.',
      },
    ],
    formulas: [
      {
        nameFa: 'تعادل محیط پیوسته، کرنش کوچک و قانون هوک همسانگرد (نماد اندیسی)',
        nameEn: 'Continuum Equilibrium, Small Strain & Isotropic Hooke Law',
        latex: '\\sigma_{ij,j} + b_i = 0, \\qquad \\varepsilon_{ij} = \\frac{1}{2}(u_{i,j} + u_{j,i}), \\qquad \\sigma_{ij} = \\lambda\\,\\varepsilon_{kk}\\delta_{ij} + 2\\mu\\,\\varepsilon_{ij}',
        symbolsFa: '$b_i$: نیروی حجمی (مثل وزن مخصوص)؛ $u_i$: جابه‌جایی؛ $\\lambda, \\mu$: ثابت‌های لامه ($\\mu = G$).',
        symbolsEn: '$b_i$: body force; $u_i$: displacement; $\\lambda, \\mu$: Lamé constants ($\\mu=G$).',
      },
      {
        nameFa: 'تجزیه انحرافی، نامتغیر $J_2$ و تنش معادل فون‌میزز',
        nameEn: 'Deviatoric Split, Second Invariant $J_2$ & von Mises Stress',
        latex: 's_{ij} = \\sigma_{ij} - \\frac{I_1}{3}\\delta_{ij}, \\qquad J_2 = \\frac{1}{2}s_{ij}s_{ij}, \\qquad \\sigma_{\\text{vm}} = \\sqrt{3J_2}',
        symbolsFa: '$I_1 = \\sigma_{kk}$: نامتغیر اول؛ $J_2$: نامتغیر دوم انحرافی؛ $\\sigma_{\\text{vm}}$: تنش معادل برای مقایسه با $F_y$.',
        symbolsEn: '$I_1=\\sigma_{kk}$: first invariant; $J_2$: second deviatoric invariant; $\\sigma_{\\text{vm}}$: equivalent yield stress.',
      },
    ],
    units: [
      { quantityFa: 'تانسور تنش $\\sigma_{ij}$ و $\\sigma_{\\text{vm}}$', quantityEn: 'Stress Tensor & von Mises', siUnit: 'MPa (N/mm²)', noteFa: 'تنش‌های اصلی مستقل از زاویه محورها', noteEn: 'Principal stresses are coordinate-invariant' },
      { quantityFa: 'تانسور کرنش $\\varepsilon_{ij}$', quantityEn: 'Strain Tensor', siUnit: 'بی‌بعد (mm/mm)', noteFa: 'مؤلفه‌های برشی تانسوری نصف کرنش مهندسی‌اند ($\\varepsilon_{xy}=\\gamma_{xy}/2$)', noteEn: 'Tensor shear strain is half engineering shear strain' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): نامتغیرها، تنش‌های اصلی و تنش فون‌میزز در ورق فولادی تحت تنش صفحه‌ای',
      titleEn: 'Worked Example (Hypothetical): Invariants, Principal Stresses & von Mises in a Steel Plate',
      givenFa: 'در نقطه‌ای بحرانی از جان یک تیرورق فولادی (حالت تنش صفحه‌ای $\\sigma_{zz}=\\tau_{xz}=\\tau_{yz}=0$)، مؤلفه‌های تنش برابر $\\sigma_{xx} = 80\\,\\text{MPa}$، $\\sigma_{yy} = 20\\,\\text{MPa}$ و $\\tau_{xy} = 40\\,\\text{MPa}$ محاسبه شده‌اند (داده آموزشی فرضی). نامتغیر اول $I_1$، تنش میانگین $\\sigma_m$، تنش‌های اصلی $(\\sigma_1,\\sigma_2,\\sigma_3)$، نامتغیر $J_2$ و تنش فون‌میزز $\\sigma_{\\text{vm}}$ را بیابید.',
      givenEn: 'At a steel plate girder web point in plane stress, $\\sigma_{xx}=80\\,\\text{MPa}$, $\\sigma_{yy}=20\\,\\text{MPa}$, $\\tau_{xy}=40\\,\\text{MPa}$. Compute $I_1$, $\\sigma_m$, principal stresses, $J_2$, and $\\sigma_{\\text{vm}}$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه نامتغیر اول $I_1$ و تنش هیدرواستاتیک میانگین $\\sigma_m$:',
          en: 'Step 1 — Compute first invariant $I_1$ and mean hydrostatic stress $\\sigma_m$:',
          latex: 'I_1 = \\sigma_{kk} = 80 + 20 + 0 = 100\\,\\text{MPa}, \\qquad \\sigma_m = \\frac{I_1}{3} = 33.33\\,\\text{MPa}',
        },
        {
          fa: 'گام ۲ — محاسبه تنش‌های اصلی (مقادیر ویژه تانسور متقارن $\\boldsymbol{\\sigma}$):',
          en: 'Step 2 — Compute principal stresses (eigenvalues of symmetric $\\boldsymbol{\\sigma}$):',
          latex: '\\sigma_{1,2} = \\frac{80+20}{2} \\pm \\sqrt{\\left(\\frac{80-20}{2}\\right)^2 + 40^2} = 50 \\pm \\sqrt{900 + 1600} = 50 \\pm 50 \\implies \\sigma_1 = 100,\\; \\sigma_2 = 0,\\; \\sigma_3 = 0\\,\\text{MPa}',
        },
        {
          fa: 'گام ۳ — محاسبه نامتغیر انحرافی $J_2$ و تنش معادل فون‌میزز $\\sigma_{\\text{vm}}$:',
          en: 'Step 3 — Compute deviatoric invariant $J_2$ and von Mises equivalent stress:',
          latex: 'J_2 = \\frac{1}{6}\\left[(\\sigma_1-\\sigma_2)^2 + (\\sigma_2-\\sigma_3)^2 + (\\sigma_3-\\sigma_1)^2\\right] = \\frac{100^2 + 0 + 100^2}{6} = 3333.33\\,\\text{MPa}^2',
        },
        {
          fa: 'گام ۴ — استخراج تنش فون‌میزز و راستی‌آزمایی مستقیم با فرمول صفحه‌ای:',
          en: 'Step 4 — Evaluate von Mises stress and cross-check with plane-stress formula:',
          latex: '\\sigma_{\\text{vm}} = \\sqrt{3J_2} = \\sqrt{10{,}000} = 100.0\\,\\text{MPa} = \\sqrt{80^2 - 80(20) + 20^2 + 3(40)^2}',
        },
      ],
      answerFa: 'تنش‌های اصلی $(100, 0, 0)\\,\\text{MPa}$ (حالت تک‌محوری دوران‌یافته!)، $I_1 = 100\\,\\text{MPa}$، $J_2 = 3333.33\\,\\text{MPa}^2$ و تنش فون‌میزز دقیقاً $\\sigma_{\\text{vm}} = 100.0\\,\\text{MPa}$ است.',
      answerEn: 'Principal stresses $(100, 0, 0)\\,\\text{MPa}$, $I_1=100\\,\\text{MPa}$, $J_2=3333.33\\,\\text{MPa}^2$, and exact von Mises stress $\\sigma_{\\text{vm}}=100.0\\,\\text{MPa}$.',
    },
    diagramType: 'math_k_tensor_variational',
    diagramCaptionFa: 'مکعب تانسور تنش کوشی سه‌بعدی ($\\sigma_{ij}$) و پیوند آن با اصول انرژی و حساب تغییرات در مکانیک محیط پیوسته.',
    diagramCaptionEn: '3D Cauchy stress tensor cube ($\\sigma_{ij}$) paired with variational energy principles in continuum mechanics.',
    commonMistakesFa: [
      'اشتباه گرفتن کرنش برشی تانسوری $\\varepsilon_{xy}$ با کرنش برشی مهندسی $\\gamma_{xy} = 2\\varepsilon_{xy}$ در هنگام محاسبه مقادیر ویژه تانسور کرنش.',
      'تکرار یک اندیس بیش از دو بار در یک جمله اندیسی (مثلاً $a_i b_i c_i$) که در قرارداد جمع انیشتین بی‌معنی و نامعتبر است.',
    ],
    commonMistakesEn: [
      'Using engineering shear strain $\\gamma_{xy}$ directly in the strain tensor instead of $\\varepsilon_{xy} = \\gamma_{xy}/2$.',
      'Repeating an index more than twice in a single term, which violates Einstein summation syntax.',
    ],
    practicalNotesFa: [
      'در خروجی نرم‌افزارهای اجزای محدود (ABAQUS، ANSYS، PLAXIS)، کانتورهای `S, Mises` و `p, q` مستقیماً از نامتغیرهای $I_1$ و $J_2$ همین درس محاسبه می‌شوند.',
      'آزمایشگاه مقادیر ویژه (پایین صفحه) را باز کنید تا ماتریس‌های متقارن تنش را به‌صورت عددی قطری‌سازی کنید.',
    ],
    practicalNotesEn: [
      'In FEM suites (ABAQUS, ANSYS, PLAXIS), `S, Mises` and geotechnical `p–q` contours are computed directly from $I_1$ and $J_2$.',
      'Use the Eigenvalue Lab below to inspect principal directions of symmetric $2\\times 2$ matrices interactively.',
    ],
    exercises: [
      {
        id: 'ex_k1_1',
        questionFa: 'در فضای سه‌بعدی ($i,j \\in \\{1,2,3\\}$)، مقدار عبارات اندیسی $\\delta_{ii}$ و $\\delta_{ij}\\sigma_{jk}$ چیست؟',
        questionEn: 'In 3D ($i,j\\in\\{1,2,3\\}$), simplify the index expressions $\\delta_{ii}$ and $\\delta_{ij}\\sigma_{jk}$.',
        solutionFa: 'طبق قرارداد جمع انیشتین: $\\delta_{ii} = \\delta_{11}+\\delta_{22}+\\delta_{33} = 1+1+1 = 3$. همچنین دلتای کرونکر اندیس ساختگی $j$ را با $i$ جایگزین می‌کند: $\\delta_{ij}\\sigma_{jk} = \\sigma_{ik}$.',
        solutionEn: '$\\delta_{ii}=1+1+1=3$, and the Kronecker substitution property yields $\\delta_{ij}\\sigma_{jk}=\\sigma_{ik}$.',
        solutionLatex: '\\delta_{ii} = 3, \\qquad \\delta_{ij}\\sigma_{jk} = \\sigma_{ik}',
      },
    ],
    summaryFa:
      'تانسورها و نمادگذاری اندیسی زبان جهانی مکانیک محیط پیوسته‌اند: تعادل $\\sigma_{ij,j}+b_i=0$ و نامتغیرهای مستقل از محورها ($I_1, J_2$) ستون فقرات تحلیل سازه‌های سه‌بعدی، ژئوتکنیک پیشرفته و FEM هستند.',
    summaryEn:
      'Tensors and index notation provide the coordinate-free language of continuum mechanics, underpinning 3D equilibrium, stress invariants ($I_1, J_2$), and nonlinear constitutive models.',
    references: [
      'Angoshtari & Gerami Matin, Finite Element Methods in Civil and Mechanical Engineering (CRC Press, 2020) — Chapter 2',
      'K.-J. Bathe, Finite Element Procedures (2nd Ed., 2014) — Chapter 4',
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford Univ. Press, 2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'eigen_modal_lab',
      beginnerOrientation: {
        whatAndWhyFa: 'چطور وضعیت تنش در یک نقطه داخل سد بتنی یا توده خاک سه‌بعدی را طوری توصیف کنیم که اگر جهت شمال/شرق مدل را چرخاندیم، پیش‌بینی شکست تغییر نکند؟ پاسخ تانسورها هستند.',
        whatAndWhyEn: 'Tensors describe 3D stress and strain in dams, soils, and shells so failure predictions remain independent of coordinate rotation.',
        whatEngineerDoesFa: 'تنش‌های اصلی و معادل فون‌میزز را از مؤلفه‌های کارتزین استخراج می‌کند و مدل‌های رفتاری سه‌بعدی را در نرم‌افزار FEM می‌خواند.',
        whatEngineerDoesEn: 'Extracts principal stresses, $p$–$q$ invariants, and von Mises stress from 3D FEM outputs.',
        humanProblemSolvedFa: 'طراحی ایمن سدها، تونل‌ها و پوسته‌های بتنی تحت بارهای پیچیده چندمحوره.',
        humanProblemSolvedEn: 'Safe design of dams, tunnels, and shells under complex multiaxial loading.',
        realProjectAppsFa: ['تحلیل تسلیم اتصالات فولادی پیچیده با معیار فون‌میزز', 'مدل‌سازی توده خاک سه‌بعدی در پی عمیق و تونل'],
        realProjectAppsEn: ['Von Mises yielding in steel joints', '3D soil continuum modeling around tunnels'],
        everydayExamplesFa: ['فشار یکنواخت آب در عمق استخر (تنش هیدرواستاتیک) در برابر پیچش یک اسفنج (تنش انحرافی)'],
        everydayExamplesEn: ['Uniform pool water pressure (hydrostatic) vs. wringing a sponge (deviatoric shear)'],
        foundationalTerms: [
          { termFa: 'قرارداد جمع انیشتین', termEn: 'Einstein Summation', defFa: 'حذف علامت سیگما برای اندیس‌هایی که دقیقاً دو بار در یک جمله تکرار می‌شوند.', defEn: 'Implicit summation over any index repeated twice in a term.' },
        ],
        mathPhysicsPrereqsFa: ['ماتریس‌های متقارن و مقادیر ویژه', 'قضیه دیورژانس گاوس'],
        mathPhysicsPrereqsEn: ['Symmetric matrices & eigenvalues', 'Gauss divergence theorem'],
        civilBranchesConnectionFa: 'پلی مستقیم به پوسته‌ها و سازه‌های ویژه (fac11)، مکانیک خاک پیشرفته (fac03) و اجزای محدود.',
        civilBranchesConnectionEn: 'Direct bridge to special shell structures (fac11), geomechanics (fac03), and 3D FEM.',
        toolsAndSoftwareFa: ['آزمایشگاه مقادیر ویژه (اینجا)', 'ABAQUS، PLAXIS و OpenSees'],
        toolsAndSoftwareEn: ['Eigenvalue Lab (below)', 'ABAQUS, PLAXIS & OpenSees'],
        lessonRoadmapFa: ['۱. قرارداد انیشتین و دلتای کرونکر', '۲. تانسور تنش کوشی و تعادل', '۳. تجزیه انحرافی و نامتغیرها', '۴. مثال کامل تنش فون‌میزز'],
        lessonRoadmapEn: ['1. Einstein notation', '2. Cauchy stress & equilibrium', '3. Deviatoric split & invariants', '4. Complete von Mises example'],
        readinessQuestions: [
          {
            id: 'rq_k1_1',
            qFa: 'چرا در معیار تسلیم فون‌میزز برای فولاد، تنش هیدرواستاتیک ($I_1/3$) باعث تسلیم نمی‌شود؟',
            qEn: 'Why does pure hydrostatic stress ($I_1/3$) not cause yielding in the von Mises criterion for steel?',
            optionsFa: ['چون فولاد نامتراکم است و $J_2$ فقط به بخش انحرافی $s_{ij}$ وابسته است', 'چون تنش هیدرواستاتیک همیشه صفر است', 'چون معیار فون‌میزز فقط یک‌بعدی است', 'چون $I_1$ همیشه منفی است'],
            optionsEn: ['Because $J_2$ depends solely on the deviatoric shear part $s_{ij}$', 'Because hydrostatic stress is always zero', 'Because von Mises is 1D only', 'Because $I_1$ is always negative'],
            correctIndex: 0,
            explanationFa: 'تنش هیدرواستاتیک در تانسور انحرافی $s_{ij} = \\sigma_{ij} - \\sigma_m\\delta_{ij}$ حذف می‌شود، بنابراین $J_2$ و $\\sigma_{\\text{vm}}$ فقط به تنش‌های برشی انحرافی حساس‌اند.',
            explanationEn: 'Hydrostatic stress cancels out of $s_{ij}$, leaving $J_2$ purely governed by shear distortion.',
          },
        ],
      },
      bibliographyIds: ['bib_angoshtari_2020', 'bib_bathe_2e', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        { facultyId: 'fac11', lessonId: 'f11_special', labelFa: 'پوسته‌ها و سازه‌های فضایی پیوسته', labelEn: 'Shells & Spatial Continuum Structures', relationFa: 'کاربرد تانسور تنش و معادلات تعادل محیط پیوسته در پوسته‌های سه‌بعدی', relationEn: 'Continuum stress tensor and equilibrium in 3D shells', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_k1_1', category: 'formula', frontFa: 'معادله تعادل دیفرانسیلی محیط پیوسته در نمادگذاری اندیسی چیست؟', frontEn: 'What is the index-notation continuum equilibrium equation?', backFa: '$\\sigma_{ij,j} + b_i = 0$ (که در آن جمع روی $j=1,2,3$ انجام می‌شود و $\\sigma_{ij}=\\sigma_{ji}$).', backEn: '$\\sigma_{ij,j} + b_i = 0$ with implicit summation over $j=1,2,3$ and symmetric $\\sigma_{ij}=\\sigma_{ji}$.' },
      ],
    },
  },

  // =========================================================================
  // MATH-K2: Calculus of Variations, Minimum Potential Energy & Virtual Work
  // =========================================================================
  f12_k2: {
    subtopicId: 'f12_k2',
    facultyId: 'fac12',
    code: 'MATH-K2',
    titleFa: 'حساب تغییرات، اصل حداقل انرژی پتانسیل و مبنای کار مجازی',
    titleEn: 'Calculus of Variations, Minimum Potential Energy & Virtual Work',
    prerequisitesFa: [
      'تانسورها و نمادگذاری اندیسی (درس MATH-K1)',
      'مسائل مقدار مرزی و معادله خیز تیر (درس MATH-E3)',
    ],
    prerequisitesEn: [
      'Tensors & Index Notation (MATH-K1)',
      'Boundary Value Problems & Beam Deflection (MATH-E3)',
    ],
    learningObjectivesFa: [
      'تمایز میان «تابع» و «تابعک» (Functional) و کاربرد معادله اویلر–لاگرانژ برای یافتن تابع اکسترمال.',
      'استخراج معادلات حاکم تیرها و سازه‌های الاستیک و شرایط مرزی طبیعی از اصل کمینه‌سازی انرژی پتانسیل کل ($\\delta \\Pi = 0$).',
      'اجرای روش تقریب ریلی–ریتز (Rayleigh–Ritz) به‌عنوان پل مستقیم میان حساب تغییرات و روش اجزای محدود (FEM).',
    ],
    learningObjectivesEn: [
      'Distinguish functions from functionals and apply the Euler–Lagrange equation to find stationary curves.',
      'Derive beam governing equations and natural boundary conditions from minimum total potential energy ($\\delta\\Pi = 0$).',
      'Apply the Rayleigh–Ritz approximation as the direct bridge between variational calculus and FEM.',
    ],
    introductionFa:
      'طبیعت در بسیاری از پدیده‌های سازه‌ای «تنبل» یا بهینه‌جو است: یک تیر بارگذاری‌شده دقیقاً شکلی به خود می‌گیرد که انرژی پتانسیل کل آن ($\Pi = U - W$) کمینه شود! حساب تغییرات (Calculus of Variations) ریاضیاتِ بهینه‌سازی روی فضای «توابع» است و سرچشمه اصلی روش‌های انرژی، کار مجازی و روش اجزای محدود محسوب می‌شود.',
    introductionEn:
      'Loaded elastic structures deform into the exact shape that minimizes total potential energy ($\\Pi = U - W$). Calculus of Variations optimizes over spaces of functions, forming the mathematical bedrock of virtual work and FEM.',
    conceptualExplanationFa: [
      '۱. از تابع به تابعک (Functional): در حسابان معمولی یک عدد $x$ را به عدد $f(x)$ می‌نگاشتیم؛ در حساب تغییرات، ورودی یک «تابع کامل» مثل منحنی خیز تیر $y(x)$ است و خروجی یک عدد مثل کل انرژی پتانسیل $\\Pi[y]$ است. به چنین نگاشتی «تابعک» می‌گویند.',
      '۲. معادله اویلر–لاگرانژ: برای تابعکی به شکل $J[y] = \\int_a^b F(x, y, y\')\\,dx$، شرط لازم مانا بودن ($\\delta J = 0$) در برابر تغییر مجازی $\\delta y(x)$ به معادله اویلر–لاگرانژ منجر می‌شود: $\\frac{\\partial F}{\\partial y} - \\frac{d}{dx}\\left(\\frac{\\partial F}{\\partial y\'}\\right) = 0$. برای تیر که انرژی کرنشی شامل مشتق دوم $y\'\'$ است، نسخه مرتبه چهارم معادله اویلر–لاگرانژ دقیقاً معادله اویلر–برنولی $(EI y\'\')\'\' = w(x)$ را بازتولید می‌کند!',
      '۳. شرایط مرزی اساسی در برابر طبیعی: هنگام انتگرال‌گیری جزءبه‌جزء روی $\\delta\\Pi = 0$، شرایط مرزی به دو دسته تقسیم می‌شوند: شرایط هندسی/اساسی (Essential BCs مثل $y=0, y\'=0$ در تکیه‌گاه) که تابع آزمون باید حتماً ارضا کند، و شرایط نیرویی/طبیعی (Natural BCs مثل $M=0$ در انتهای آزاد) که به‌طور خودکار توسط اصل تغییرات ارضا می‌شوند.',
      '۴. روش ریلی–ریتز (Rayleigh–Ritz): به‌جای حل تحلیلی معادله دیفرانسیل، شکل تغییرمکان را ترکیب خطی از توابع پایه شدنی می‌گیریم: $y_N(x) = \\sum_{i=1}^N a_i \\phi_i(x)$. آنگاه تابعک $\\Pi[y]$ به یک تابع درجه‌دوم معمولی از ضرایب $\\mathbf{a}$ تبدیل می‌شود و شرط $\\partial \\Pi / \\partial a_i = 0$ یک دستگاه خطی $\\mathbf{K}\\mathbf{a} = \\mathbf{f}$ تولید می‌کند! از آنجا که فضای تقریب زیرفضایی از فضای واقعی است، جواب ریلی–ریتز همواره کران بالای انرژی (سختی بیشتر یا مساوی سازه واقعی) می‌دهد.',
    ],
    conceptualExplanationEn: [
      '1. A functional $\\Pi[y]$ maps an entire displacement field $y(x)$ to a scalar energy value.',
      '2. Setting first variation $\\delta\\Pi = 0$ yields the Euler–Lagrange governing differential equation (e.g., $(EI y\'\')\'\'=w$).',
      '3. Integration by parts cleanly separates essential (geometric) BCs from natural (force/moment) BCs.',
      '4. Rayleigh–Ritz expands $y(x)\\approx\\sum a_i\\phi_i(x)$, reducing $\\delta\\Pi=0$ to a symmetric linear system $\\mathbf{K}\\mathbf{a}=\\mathbf{f}$.',
    ],
    definitions: [
      {
        termFa: 'اصل حداقل انرژی پتانسیل کل ($\\delta \\Pi = 0$)',
        termEn: 'Principle of Minimum Total Potential Energy',
        defFa: 'از میان تمام میدان‌های تغییرمکان سازگار با تکیه‌گاه‌ها، میدان واقعی تعادل آن است که انرژی پتانسیل کل $\\Pi = U - W$ را کمینه کند.',
        defEn: 'Among all kinematically admissible displacement fields, the true equilibrium field minimizes $\\Pi = U - W$.',
      },
      {
        termFa: 'روش ریلی–ریتز (Rayleigh–Ritz)',
        termEn: 'Rayleigh–Ritz Method',
        defFa: 'تقریب میدان تغییرمکان با ترکیب خطی چند تابع پایه و تعیین ضرایب از شرط $\\partial \\Pi / \\partial a_i = 0$ — پیش‌درآمد مستقیم روش اجزای محدود.',
        defEn: 'Approximating displacements with a finite basis and solving $\\partial\\Pi/\\partial a_i=0$ — the direct precursor to FEM.',
      },
    ],
    formulas: [
      {
        nameFa: 'انرژی پتانسیل کل تیر اویلر–برنولی',
        nameEn: 'Total Potential Energy of an Euler–Bernoulli Beam',
        latex: '\\Pi[y] = \\frac{1}{2}\\int_0^L EI\\,\\big(y\'\'(x)\\big)^2\\,dx - \\int_0^L w(x)\\,y(x)\\,dx',
        symbolsFa: '$U = \\frac{1}{2}\\int EI(y\'\')^2dx$: انرژی کرنشی خمشی؛ $W = \\int w y\\,dx$: کار بار خارجی.',
        symbolsEn: '$U$: bending strain energy; $W$: external load potential.',
      },
      {
        nameFa: 'معادله اویلر–لاگرانژ برای تابعک مرتبه اول و دوم',
        nameEn: 'Euler–Lagrange Equation (1st & 2nd Order Functionals)',
        latex: '\\frac{\\partial F}{\\partial y} - \\frac{d}{dx}\\left(\\frac{\\partial F}{\\partial y\'}\\right) + \\frac{d^2}{dx^2}\\left(\\frac{\\partial F}{\\partial y\'\'}\\right) = 0',
        symbolsFa: 'برای تیر با $F = \\frac{1}{2}EI(y\'\')^2 - wy$ مستقیماً به $(EIy\'\')\'\' = w$ منجر می‌شود.',
        symbolsEn: 'For $F=\\frac{1}{2}EI(y\'\')^2-wy$, directly yields $(EIy\'\')\'\'=w$.',
      },
    ],
    units: [
      { quantityFa: 'انرژی پتانسیل کل $\\Pi$', quantityEn: 'Total Potential Energy $\\Pi$', siUnit: 'J (N·m) یا kN·m', noteFa: 'کمیت اسکالر هم‌بعد با کار', noteEn: 'Scalar work-equivalent unit' },
      { quantityFa: 'تغییر مجازی $\\delta y$', quantityEn: 'Virtual Displacement $\\delta y$', siUnit: 'm', noteFa: 'باید روی تکیه‌گاه‌های اساسی صفر باشد', noteEn: 'Must vanish on essential supports' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): خیز تیر دوسر ساده با یک جمله ریلی–ریتز و مقایسه با جواب دقیق',
      titleEn: 'Worked Example (Hypothetical): 1-Term Rayleigh–Ritz Deflection of a Simply Supported Beam',
      givenFa: 'تیر دوسر ساده به دهانه $L$ و سختی خمشی ثابت $EI$ تحت بار گسترده یکنواخت $w$ قرار دارد (داده آموزشی فرضی). با انتخاب تنها یک تابع آزمون سینوس‌شکل $y(x) = a\\sin\\!\\left(\\frac{\\pi x}{L}\\right)$ (که شرایط مرزی اساسی $y(0)=y(L)=0$ را ارضا می‌کند)، بیشترین خیز وسط دهانه $a^*$ را از اصل حداقل انرژی پتانسیل بیابید و با جواب دقیق $\\delta_{\\text{exact}} = \\frac{5wL^4}{384EI}$ مقایسه کنید.',
      givenEn: 'For a simply supported beam (length $L$, constant $EI$) under uniform load $w$, use the 1-term trial $y(x)=a\\sin(\\pi x/L)$ in $\\Pi(a)$ to find midspan deflection $a^*$ and compare with $\\frac{5}{384}\\frac{wL^4}{EI}$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه مشتق دوم $y\'\'(x)$ و انتگرال انرژی کرنشی $U(a)$:',
          en: 'Step 1 — Compute $y\'\'(x)$ and bending strain energy $U(a)$:',
          latex: 'y\'\'(x) = -a\\frac{\\pi^2}{L^2}\\sin\\!\\left(\\frac{\\pi x}{L}\\right) \\implies U(a) = \\frac{EI}{2}\\int_0^L a^2\\frac{\\pi^4}{L^4}\\sin^2\\!\\left(\\frac{\\pi x}{L}\\right)dx = \\frac{EI\\pi^4}{4L^3}\\,a^2',
        },
        {
          fa: 'گام ۲ — محاسبه پتانسیل بار خارجی $W(a)$ و تشکیل تابعک $\\Pi(a) = U - W$:',
          en: 'Step 2 — Evaluate load potential $W(a)$ and total potential energy $\\Pi(a)$:',
          latex: 'W(a) = \\int_0^L w\\,a\\sin\\!\\left(\\frac{\\pi x}{L}\\right)dx = \\frac{2wL}{\\pi}\\,a \\implies \\Pi(a) = \\frac{EI\\pi^4}{4L^3}\\,a^2 - \\frac{2wL}{\\pi}\\,a',
        },
        {
          fa: 'گام ۳ — اعمال شرط مانا بودن $d\\Pi/da = 0$ و محاسبه خطای نسبی:',
          en: 'Step 3 — Enforce $d\\Pi/da = 0$ and compare with the exact deflection:',
          latex: '\\frac{d\\Pi}{da} = \\frac{EI\\pi^4}{2L^3}a^* - \\frac{2wL}{\\pi} = 0 \\implies a^* = \\frac{4wL^4}{\\pi^5 EI} \\approx 0.013071\\frac{wL^4}{EI}',
        },
        {
          fa: 'گام ۴ — مقایسه با جواب دقیق تحلیلی $\\frac{5}{384} = 0.013021$:',
          en: 'Step 4 — Compare with exact $\\frac{5}{384} \\approx 0.013021$:',
          latex: '\\text{Relative Error} = \\frac{|0.013071 - 0.013021|}{0.013021} \\approx 0.38\\%',
        },
      ],
      answerFa: 'تنها با یک جمله سینوسی، خیز وسط دهانه $a^* = \\frac{4wL^4}{\\pi^5 EI} \\approx 0.013071\\frac{wL^4}{EI}$ با خطای حیرت‌انگیز فقط $0.38\\%$ نسبت به جواب دقیق به‌دست می‌آید!',
      answerEn: 'With just one sine mode, $a^* = \\frac{4wL^4}{\\pi^5 EI} \\approx 0.013071\\frac{wL^4}{EI}$ matches the exact midspan deflection within $0.38\\%$.',
    },
    diagramType: 'math_k_tensor_variational',
    diagramCaptionFa: 'نمایش تغییرات مجازی $\\delta y(x)$ پیرامون منحنی تعادل واقعی تیر و کمینه‌شدن انرژی پتانسیل کل $\\Pi[y]$.',
    diagramCaptionEn: 'Virtual variation $\\delta y(x)$ around the true equilibrium curve minimizing total potential energy $\\Pi[y]$.',
    commonMistakesFa: [
      'انتخاب تابع آزمون ریلی–ریتز که شرایط مرزی اساسی (تکیه‌گاهی) را نقض کند؛ این کار کل جواب انرژی را بی‌اعتبار می‌کند.',
      'انتظار داشتن دقت یکسان برای خیز $y$ و لنگر خمشی $M = -EI y\'\'$: در روش‌های انرژی، مشتق‌گیری دوم خطا را بزرگ‌تر می‌کند (اینجا خطای خیز $0.38\\%$ ولی خطای لنگر حدود $3.2\\%$ است).',
    ],
    commonMistakesEn: [
      'Selecting trial functions that violate essential (support) boundary conditions.',
      'Expecting identical accuracy for bending moments $M=-EIy\'\'$ as for deflection $y$ (differentiation amplifies approximation error).',
    ],
    practicalNotesFa: [
      'دقت کنید که با افزودن جمله دوم $a_3\\sin(3\\pi x/L)$ خطای خیز به کمتر از $0.02\\%$ می‌رسد. در روش اجزای محدود، به‌جای توابع سینوسی سراسری از چندجمله‌ای‌های محلی روی هر المان استفاده می‌کنیم!',
      'می‌توانید کمینه‌سازی تابع درجه‌دوم $\\Pi(\\mathbf{a})$ را در آزمایشگاه بهینه‌سازی ۱۴ (پایین صفحه) مشاهده کنید.',
    ],
    practicalNotesEn: [
      'Adding a second mode $a_3\\sin(3\\pi x/L)$ drops deflection error below $0.02\\%$; FEM generalizes this with piecewise-local basis functions.',
      'Visualize quadratic energy minimization directly in Optimization Lab 14 below.',
    ],
    exercises: [
      {
        id: 'ex_k2_1',
        questionFa: 'چرا در مثال بالا، خطای تخمین خیز ($0.38\\%$) بسیار کمتر از خطای تخمین لنگر خمشی وسط دهانه ($M(L/2) = -EI y\'\'(L/2)$) است؟ مقدار خطای لنگر را حساب کنید.',
        questionEn: 'Compute the midspan bending moment error for the 1-term Rayleigh–Ritz trial above and explain why it exceeds the deflection error.',
        solutionFa: '$M_{\\text{RR}}(L/2) = EI a^* (\\pi/L)^2 = \\frac{4}{\\pi^3} wL^2 \\approx 0.1290\\,wL^2$ در برابر مقدار دقیق $M_{\\text{exact}} = \\frac{1}{8}wL^2 = 0.1250\\,wL^2$؛ خطا برابر $+3.2\\%$ است. علت: هر بار مشتق‌گیری از تقریب، خطای شکل منحنی را تشدید می‌کند.',
        solutionEn: '$M_{\\text{RR}}(L/2)=\\frac{4}{\\pi^3}wL^2\\approx 0.1290\\,wL^2$ vs. exact $0.1250\\,wL^2$ ($+3.2\\%$ error), because differentiating an approximation amplifies shape errors.',
        solutionLatex: 'M_{\\text{RR}}(L/2) = \\frac{4}{\\pi^3}wL^2 \\approx 0.1290\\,wL^2 \\quad (\\text{vs. } 0.1250\\,wL^2, \\; \\text{error } 3.2\\%)',
      },
    ],
    summaryFa:
      'حساب تغییرات و اصل حداقل انرژی پتانسیل ($\\delta \\Pi = 0$) نه‌تنها معادلات دیفرانسیل سازه را به‌طور طبیعی تولید می‌کنند، بلکه از طریق روش ریلی–ریتز زیربنای مستقیم ماتریس سختی و روش اجزای محدود هستند.',
    summaryEn:
      'Calculus of variations and minimum potential energy ($\\delta\\Pi=0$) unify equilibrium PDEs, virtual work, and Rayleigh–Ritz approximations—forming the bridge directly into FEM.',
    references: [
      'Angoshtari & Gerami Matin, Finite Element Methods in Civil and Mechanical Engineering (CRC Press, 2020) — Chapter 3',
      'K.-J. Bathe, Finite Element Procedures (2nd Ed., 2014) — Chapter 4',
      'Zienkiewicz, Taylor & Zhu, The Finite Element Method: Its Basis and Fundamentals (7th Ed., 2013) — Chapter 3',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_civil_modeling_lab',
      interactiveSandboxDefaultTab: 'beam_modeling',
      beginnerOrientation: {
        whatAndWhyFa: 'به‌جای نوشتن تعادل نیروها برای تک‌تک ذرات یک سازه پیچیده، کافی است یک اسکالر (انرژی پتانسیل کل) را کمینه کنید تا تمام معادلات تعادل به‌طور خودکار ظاهر شوند.',
        whatAndWhyEn: 'Instead of balancing forces on every tiny piece of a complex structure, minimizing a single scalar energy functional generates the full equilibrium equations.',
        whatEngineerDoesFa: 'از اصل کار مجازی و ریلی–ریتز برای استخراج سختی تیرها، صفحات، بار کمانشی و المان‌های FEM استفاده می‌کند.',
        whatEngineerDoesEn: 'Uses virtual work and Rayleigh–Ritz to derive beam/plate stiffness, buckling loads, and finite elements.',
        humanProblemSolvedFa: 'ساخت روش‌های تقریبی دقیق و نظام‌مند برای تحلیل سازه‌های پیچیده‌ای که جواب تحلیلی بسته ندارند.',
        humanProblemSolvedEn: 'Enables systematic, accurate approximations for complex structures lacking closed-form solutions.',
        realProjectAppsFa: ['محاسبه فرکانس طبیعی و بار کمانشی تیرها و صفحات غیریکنواخت', 'فرمول‌بندی المان‌های پوسته و صفحه در نرم‌افزارهای سازه‌ای'],
        realProjectAppsEn: ['Buckling & natural frequencies of tapered beams/plates', 'Plate and shell finite element formulation'],
        everydayExamplesFa: ['زنجیر آویزان که خودبه‌خود شکل کمترین انرژی پتانسیل (زنجیره‌وار) می‌گیرد'],
        everydayExamplesEn: ['A hanging chain naturally settling into its minimum-potential-energy catenary curve'],
        foundationalTerms: [
          { termFa: 'تابعک (Functional)', termEn: 'Functional', defFa: 'تابعی که ورودی آن یک تابع کامل (مثل منحنی خیز) و خروجی آن یک عدد اسکالر (مثل انرژی) است.', defEn: 'A mapping from an entire function to a single scalar number.' },
        ],
        mathPhysicsPrereqsFa: ['انتگرال‌گیری جزءبه‌جزء و بهینه‌سازی چندمتغیره'],
        mathPhysicsPrereqsEn: ['Integration by parts & multivariable optimization'],
        civilBranchesConnectionFa: 'مبنای ریاضی روش‌های انرژی و کار مجازی در دانشکده تحلیل سازه (fac02).',
        civilBranchesConnectionEn: 'Mathematical foundation of Energy Methods in Structural Analysis (fac02).',
        toolsAndSoftwareFa: ['آزمایشگاه بهینه‌سازی ۱۴ (اینجا)', 'SymPy و Python برای انتگرال‌گیری نمادین ریلی–ریتز'],
        toolsAndSoftwareEn: ['Optimization Lab 14 (below)', 'SymPy for symbolic Rayleigh–Ritz integrals'],
        lessonRoadmapFa: ['۱. تابعک و تغییر اول', '۲. معادله اویلر–لاگرانژ', '۳. شرایط مرزی اساسی و طبیعی', '۴. مثال ۱جمله‌ای ریلی–ریتز'],
        lessonRoadmapEn: ['1. Functionals & first variation', '2. Euler–Lagrange equation', '3. Essential vs. natural BCs', '4. 1-term Rayleigh–Ritz beam'],
        readinessQuestions: [
          {
            id: 'rq_k2_1',
            qFa: 'در روش ریلی–ریتز، توابع آزمون انتخابی حتماً باید کدام دسته از شرایط مرزی را ارضا کنند؟',
            qEn: 'Which boundary conditions MUST Rayleigh–Ritz trial functions strictly satisfy?',
            optionsFa: ['فقط شرایط مرزی اساسی/هندسی (تکیه‌گاهی)', 'فقط شرایط مرزی طبیعی (نیرویی)', 'هیچ شرط مرزی لازم نیست', 'فقط شرط مشتق چهارم'],
            optionsEn: ['Essential/geometric (support) boundary conditions', 'Natural/force boundary conditions only', 'No boundary conditions', 'Fourth-derivative conditions only'],
            correctIndex: 0,
            explanationFa: 'توابع آزمون باید از نظر سینماتیکی شدنی باشند (شرایط مرزی اساسی مثل $y=0$ در تکیه‌گاه)؛ شرایط طبیعی به‌طور ضعیف در $\\delta\\Pi=0$ لحاظ می‌شوند.',
            explanationEn: 'Trial functions must be kinematically admissible (satisfying essential BCs); natural BCs are enforced weakly by $\\delta\\Pi=0$.',
          },
        ],
      },
      bibliographyIds: ['bib_angoshtari_2020', 'bib_bathe_2e', 'bib_zienkiewicz_7e'],
      crossFacultyLinks: [
        { facultyId: 'fac02', lessonId: 'f2_energy_methods', labelFa: 'روش‌های انرژی و کار مجازی در سازه', labelEn: 'Energy Methods & Virtual Work', relationFa: 'پیوند مستقیم حساب تغییرات و ریلی–ریتز با کار مجازی و قضایای کاستیلیانو', relationEn: 'Direct link from variational calculus to structural virtual work and Castigliano theorems', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_k2_1', category: 'comparison', frontFa: 'تفاوت شرط مرزی اساسی (Essential) و طبیعی (Natural) در تیر چیست؟', frontEn: 'What distinguishes essential vs. natural BCs for a beam?', backFa: 'اساسی به تغییرمکان و چرخش ($y, y\'$) مربوط است و باید در تابع آزمون ارضا شود؛ طبیعی به لنگر و برش ($M, V$) مربوط است و از $\\delta\\Pi=0$ نتیجه می‌شود.', backEn: 'Essential BCs prescribe $y, y\'$ and must be satisfied by trials; natural BCs prescribe $M, V$ and emerge automatically from $\\delta\\Pi=0$.' },
      ],
    },
  },

  // =========================================================================
  // MATH-K3: Advanced PDEs, Numerical PDE Solvers & Wave/Fourier Analysis
  // =========================================================================
  f12_k3: {
    subtopicId: 'f12_k3',
    facultyId: 'fac12',
    code: 'MATH-K3',
    titleFa: 'PDE پیشرفته، روش‌های عددی PDE و آنالیز موج و فوریه پیشرفته',
    titleEn: 'Advanced PDEs, Numerical PDE Solvers & Wave/Fourier Analysis',
    prerequisitesFa: [
      'معادلات PDE: انتشار، موج و لاپلاس (درس MATH-F4)',
      'حل عددی مقدماتی PDE با تفاضل محدود (درس MATH-G6)',
    ],
    prerequisitesEn: [
      'Canonical PDEs: Diffusion, Wave & Laplace (MATH-F4)',
      'Finite Difference PDEs & Verification (MATH-G6)',
    ],
    learningObjectivesFa: [
      'تحلیل پایداری فون‌نویمان برای طرح‌های صریح و ضمنی PDE و محاسبه دقیق شرط پایداری CFL ($c\\Delta t / \\Delta x \\le 1$) و شرط انتشار ($c_v\\Delta t/\\Delta z^2 \\le 0.5$).',
      'شناخت تفاوت روش‌های صریح (Explicit)، ضمنی (Implicit) و کرانک–نیکلسون (Crank–Nicolson) از نظر پایداری، دقت و هزینه محاسباتی.',
      'کاربرد رابطه پاشندگی موج (Wave Dispersion) و آنالیز فوریه در شبیه‌سازی امواج دریایی روی سازه‌های ساحلی، موج لرزه‌ای خاک و موج سیلاب سنت‌ونانت.',
    ],
    learningObjectivesEn: [
      'Perform von Neumann stability analysis and compute exact CFL ($c\\Delta t/\\Delta x\\le 1$) and diffusion ($c_v\\Delta t/\\Delta z^2\\le 0.5$) bounds.',
      'Compare explicit, implicit, and Crank–Nicolson PDE time-stepping schemes on stability, accuracy, and cost.',
      'Apply wave dispersion relations and Fourier analysis to ocean wave loading, seismic soil waves, and Saint-Venant flood routing.',
    ],
    introductionFa:
      'در دنیای واقعی عمران — از انتشار امواج زلزله در لایه‌های خاک و برخورد امواج دریا به سکوی نفتی گرفته تا سیلاب غیرماندگار در رودخانه و تحکیم سه‌بعدی پی — معادلات دیفرانسیل جزئی (PDE) تقریباً هرگز جواب تحلیلی ساده ندارند و عددی حل می‌شوند. اگر گام زمانی $\\Delta t$ شرط پایداری را نقض کند، مدل شما در چند ثانیه منفجر (NaN) می‌شود!',
    introductionEn:
      'Real-world seismic wave propagation, coastal ocean wave loading, unsteady river floods, and 3D consolidation require numerical PDE solvers. Violating stability limits causes rapid numerical blow-up.',
    conceptualExplanationFa: [
      '۱. دسته‌بندی فیزیکی و عددی PDEها: معادلات بیضوی (نشت ماندگار $\\nabla^2 h = 0$) مقدار مرزی‌اند و به یک دستگاه خطی بزرگ می‌رسند؛ معادلات سهموی (تحکیم $u_t = c_v u_{zz}$) با زمان هموار می‌شوند؛ و معادلات هذلولوی (موج لرزه‌ای $u_{tt} = c_s^2 u_{xx}$ یا موج سیلاب) اطلاعات را با سرعت محدود $c$ منتشر می‌کنند.',
      '۲. شرط پایداری CFL (کورانت–فریدریکس–لوی): در یک طرح صریح برای معادله موج، موج عددی در هر گام زمانی $\\Delta t$ حداکثر می‌تواند یک سلول مکانی $\\Delta x$ جلو برود. بنابراین دامنه وابستگی عددی باید دامنه وابستگی فیزیکی را در بر بگیرد: $\\text{CFL} = c\\,\\Delta t / \\Delta x \\le 1$. نقض این شرط باعث رشد نمایی خطای گردکردن در مدهای فرکانس بالا می‌شود.',
      '۳. شرط پایداری معادله انتشار و طرح کرانک–نیکلسون: در طرح صریح FTCS برای معادله تحکیم، ضریب همگرایی $r = c_v\\Delta t / \\Delta z^2$ باید $\\le 0.5$ باشد. اگر مش را نصف کنیم ($\\Delta z \\to \\Delta z/2$)، گام زمانی مجاز یک‌چهارم می‌شود! راه‌حل حرفه‌ای، استفاده از طرح‌های بی‌قیدوشرط پایدار مانند ضمنی پس‌رو (Backward Euler) یا کرانک–نیکلسون (مرتبه دوم $O(\\Delta t^2, \\Delta z^2)$) است.',
      '۴. آنالیز موج و رابطه پاشندگی (Dispersion): موج سطحی آب با فرکانس زاویه‌ای $\\omega$ و عدد موج $k = 2\\pi/L$ از رابطه پاشندگی $\\omega^2 = g k \\tanh(k d)$ تبعیت می‌کند. در آب عمیق سرعت موج به طول موج وابسته است (پاشنده)، در حالی که در آب کم‌عمق $c = \\sqrt{gd}$ مستقل از فرکانس می‌شود — دقیقاً همان سرعت موج گرانشی در کانال‌های باز و سونامی!',
    ],
    conceptualExplanationEn: [
      '1. Elliptic PDEs yield steady linear systems; parabolic PDEs smooth fields in time; hyperbolic PDEs propagate waves at finite speed $c$.',
      '2. The CFL condition ($c\\Delta t/\\Delta x\\le 1$) ensures the numerical stencil contains the physical wave cone of dependence.',
      '3. Explicit diffusion requires $r=c_v\\Delta t/\\Delta z^2\\le 0.5$ ($\\Delta t\\propto\\Delta z^2$), whereas implicit/Crank–Nicolson schemes are unconditionally stable.',
      '4. Ocean wave dispersion $\\omega^2 = gk\\tanh(kd)$ links frequency, wavelength, and water depth $d$, reducing to $c=\\sqrt{gd}$ in shallow water.',
    ],
    definitions: [
      {
        termFa: 'عدد کورانت (CFL Number)',
        termEn: 'Courant–Friedrichs–Lewy (CFL) Number',
        defFa: 'نسبت بی‌بعد $\\text{CFL} = c\\,\\Delta t / \\Delta x$ که کسر یک سلول مکانی طی‌شده توسط موج فیزیکی در یک گام زمانی است و برای طرح‌های صریح باید $\\le 1$ باشد.',
        defEn: 'Dimensionless ratio $c\\Delta t/\\Delta x$ measuring wave travel per grid cell per time step; must be $\\le 1$ for explicit stability.',
      },
      {
        termFa: 'طرح کرانک–نیکلسون (Crank–Nicolson)',
        termEn: 'Crank–Nicolson Scheme',
        defFa: 'میانگین‌گیری زمانی بین گام $n$ و $n+1$ برای PDE سهموی که هم بدون قید و شرط پایدار است و هم دقت مرتبه دوم در زمان و مکان دارد.',
        defEn: 'Time-centered trapezoidal PDE scheme that is unconditionally stable and second-order accurate in space and time.',
      },
    ],
    formulas: [
      {
        nameFa: 'شرط پایداری صریح موج (CFL) و انتشار (FTCS)',
        nameEn: 'Explicit Stability Limits: Wave (CFL) & Diffusion (FTCS)',
        latex: '\\text{Hyperbolic: } \\Delta t \\le \\frac{\\Delta x}{c}, \\qquad \\text{Parabolic: } \\Delta t \\le \\frac{\\Delta z^2}{2 c_v}',
        symbolsFa: '$c$: سرعت موج؛ $\\Delta x, \\Delta z$: گام شبکه مکانی؛ $c_v$: ضریب تحکیم/انتشار.',
        symbolsEn: '$c$: wave speed; $\\Delta x, \\Delta z$: grid spacing; $c_v$: diffusivity/consolidation coefficient.',
      },
      {
        nameFa: 'رابطه پاشندگی موج خطی اری (Airy Wave Dispersion)',
        nameEn: 'Linear Airy Surface Wave Dispersion Relation',
        latex: '\\omega^2 = g\\,k\\,\\tanh(k d), \\qquad k = \\frac{2\\pi}{L_{\\text{wave}}}, \\qquad c_{\\text{shallow}} = \\sqrt{g d}',
        symbolsFa: '$\\omega = 2\\pi/T$: فرکانس زاویه‌ای موج؛ $d$: عمق آب؛ $k$: عدد موج؛ $g = 9.81\\,\\text{m/s}^2$.',
        symbolsEn: '$\\omega=2\\pi/T$: angular frequency; $d$: water depth; $k$: wavenumber.',
      },
    ],
    units: [
      { quantityFa: 'عدد کورانت $\\text{CFL}$ و عدد فوریه شبکه $r$', quantityEn: 'CFL & Mesh Fourier Number $r$', siUnit: 'بی‌بعد', noteFa: 'معیار عددی پایداری حلگر صریح', noteEn: 'Dimensionless explicit stability criteria' },
      { quantityFa: 'سرعت موج برشی خاک $c_s$ و عدد موج $k$', quantityEn: 'Shear Wave Speed $c_s$ & Wavenumber $k$', siUnit: 'm/s, rad/m', noteFa: 'در مهندسی زلزله $c_s = \\sqrt{G/\\rho}$', noteEn: 'Seismic shear wave speed $c_s = \\sqrt{G/\\rho}$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): محاسبه حداکثر گام زمانی پایدار در شبیه‌سازی موج لرزه‌ای خاک و تحکیم رس',
      titleEn: 'Worked Example (Hypothetical): Maximum Stable Time Steps for Seismic Wave & Consolidation FDM',
      givenFa: 'مهندس ژئوتکنیک دو شبیه‌سازی تفاضل محدود صریح تنظیم می‌کند (داده آموزشی فرضی): (الف) انتشار موج برشی لرزه‌ای یک‌بعدی در لایه خاک با سرعت $c_s = 250\\,\\text{m/s}$ و شبکه مکانی $\\Delta x = 2.5\\,\\text{m}$؛ (ب) تحکیم یک‌بعدی لایه رس با $c_v = 2.0 \\times 10^{-3}\\,\\text{m}^2/\\text{day}$ و فاصله گره قائم $\\Delta z = 0.5\\,\\text{m}$. حداکثر گام زمانی پایدار $\\Delta t_{\\max}$ را برای هر دو مدل حساب کنید و اثر نصف کردن اندازه مش را بسنجید.',
      givenEn: 'Compute maximum stable explicit time steps $\\Delta t_{\\max}$ for: (a) 1D seismic shear wave ($c_s=250\\,\\text{m/s}$, $\\Delta x=2.5\\,\\text{m}$); (b) 1D clay consolidation ($c_v=2.0\\times 10^{-3}\\,\\text{m}^2/\\text{day}$, $\\Delta z=0.5\\,\\text{m}$), and evaluate halving the mesh.',
      steps: [
        {
          fa: 'گام ۱ — شرط پایداری CFL برای موج لرزه‌ای خاک ($u_{tt} = c_s^2 u_{xx}$):',
          en: 'Step 1 — CFL stability bound for seismic shear-wave propagation:',
          latex: '\\Delta t_{\\max,\\text{wave}} = \\frac{\\Delta x}{c_s} = \\frac{2.5\\,\\text{m}}{250\\,\\text{m/s}} = 0.010\\,\\text{s} = 10\\,\\text{ms}',
        },
        {
          fa: 'گام ۲ — شرط پایداری صریح FTCS برای تحکیم ترزاقی ($u_t = c_v u_{zz}$):',
          en: 'Step 2 — Explicit FTCS stability bound for 1D Terzaghi consolidation:',
          latex: '\\Delta t_{\\max,\\text{cons}} = \\frac{\\Delta z^2}{2 c_v} = \\frac{(0.5)^2}{2 \\times 2.0\\times 10^{-3}} = \\frac{0.25}{0.004} = 62.5\\,\\text{days}',
        },
        {
          fa: 'گام ۳ — مقایسه حساسیت به ریزتر کردن مش ($\\Delta x, \\Delta z \\to \\frac{1}{2}$):',
          en: 'Step 3 — Compare mesh-refinement penalty when halving grid spacing:',
          latex: '\\text{Wave (linear): } \\Delta t_{\\max} \\to 0.005\\,\\text{s} \\;(\\div 2), \\qquad \\text{Diffusion (quadratic): } \\Delta t_{\\max} \\to 15.625\\,\\text{days} \\;(\\div 4)',
        },
      ],
      answerFa: 'گام زمانی مجاز صریح برای موج لرزه‌ای $\\Delta t \\le 0.010\\,\\text{s}$ و برای تحکیم رس $\\Delta t \\le 62.5\\,\\text{days}$ است. با نصف کردن مش، مدل موج ۲ برابر و مدل انتشار ۴ برابر گام کوچک‌تری می‌طلبد.',
      answerEn: 'Stable explicit bounds are $\\Delta t \\le 0.010\\,\\text{s}$ (seismic wave) and $\\Delta t \\le 62.5\\,\\text{days}$ (consolidation); halving the mesh shrinks $\\Delta t$ by $2\\times$ for waves and $4\\times$ for diffusion.',
    },
    diagramType: 'math_k_fem_buckingham',
    diagramCaptionFa: 'مقایسه گسسته‌سازی PDE، شرط پایداری عددی و پیوند آن با روش‌های المان محدود و تحلیل ابعادی.',
    diagramCaptionEn: 'PDE discretization, numerical stability criteria, and connection to FEM & dimensional modeling.',
    commonMistakesFa: [
      'ریزتر کردن مش مکانی در حلگر صریح بدون کوچک کردن متناسب $\\Delta t$ که فوراً موجب ناپایداری و واگرایی جواب می‌شود.',
      'تفسیر «پایداری بی‌قیدوشرط» روش ضمنی به‌معنای «دقت بی‌قیدوشرط»: حتی در روش ضمنی، $\\Delta t$ خیلی بزرگ خطای فاز و میرایی عددی شدید ایجاد می‌کند.',
    ],
    commonMistakesEn: [
      'Refining spatial mesh in an explicit solver without reducing $\\Delta t$, causing immediate numerical blow-up.',
      'Equating unconditional implicit stability with unconditional accuracy—excessive $\\Delta t$ still introduces severe phase/damping error.',
    ],
    practicalNotesFa: [
      'در شبیه‌سازی موج لرزه‌ای (مثل FLAC، OpenSees، LS-DYNA) معمولاً حداقل ۸ تا ۱۰ گره در هر کوتاه‌ترین طول موج ($\\Delta x \\le \\lambda_{\\min}/10$) برای جلوگیری از پاشندگی عددی لازم است.',
      'در آزمایشگاه حل عددی ۹ (پایین صفحه) می‌توانید اثر بزرگ کردن گام زمانی را بر واگرایی روش صریح مشاهده کنید.',
    ],
    practicalNotesEn: [
      'Seismic wave solvers typically require 8–10 grid nodes per shortest wavelength ($\\Delta x \\le \\lambda_{\\min}/10$) to control numerical dispersion.',
      'Explore explicit step-size instability interactively in Numerical Lab 9 below.',
    ],
    exercises: [
      {
        id: 'ex_k3_1',
        questionFa: 'در یک رودخانه کم‌عمق با عمق آب $d = 4.0\\,\\text{m}$، سرعت انتشار موج سیلاب گرانشی $c = \\sqrt{gd}$ چقدر است و اگر فاصله ایستگاه‌های شبکه عددی $\\Delta x = 100\\,\\text{m}$ باشد، حداکثر گام زمانی CFL چقدر خواهد بود؟ ($g = 9.81\\,\\text{m/s}^2$)',
        questionEn: 'For a shallow river of depth $d=4.0\\,\\text{m}$ ($g=9.81\\,\\text{m/s}^2$), compute gravity wave celerity $c=\\sqrt{gd}$ and the CFL limit $\\Delta t_{\\max}$ for $\\Delta x=100\\,\\text{m}$.',
        solutionFa: '$c = \\sqrt{9.81 \\times 4.0} = \\sqrt{39.24} \\approx 6.264\\,\\text{m/s}$. بنابراین حداکثر گام زمانی پایدار: $\\Delta t_{\\max} = \\Delta x / c = 100 / 6.264 \\approx 15.96\\,\\text{s}$ (در عمل با ضریب اطمینان $\\text{CFL}=0.8$ حدود $12\\,\\text{s}$ انتخاب می‌شود).',
        solutionEn: '$c = \\sqrt{39.24}\\approx 6.264\\,\\text{m/s}$ and $\\Delta t_{\\max}=100/6.264\\approx 15.96\\,\\text{s}$.',
        solutionLatex: 'c = \\sqrt{9.81 \\times 4} \\approx 6.264\\,\\text{m/s}, \\qquad \\Delta t_{\\max} = \\frac{100}{6.264} \\approx 15.96\\,\\text{s}',
      },
    ],
    summaryFa:
      'حل عددی PDEهای عمرانی حول سه محور پایداری (CFL و $r \\le 0.5$)، دقت (مرتبه برش و پاشندگی عددی) و انتخاب هوشمندانه طرح صریح در برابر ضمنی/کرانک–نیکلسون می‌چرخد.',
    summaryEn:
      'Numerical PDE modeling hinges on stability bounds (CFL and $r\\le 0.5$), numerical dispersion control, and choosing between explicit and unconditionally stable implicit/Crank–Nicolson schemes.',
    references: [
      'W. A. Strauss, Partial Differential Equations: An Introduction (2nd Ed., 2007) — Chapter 8',
      'E. Kreyszig, Advanced Engineering Mathematics (11th Ed., 2025) — Chapter 21',
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford Univ. Press, 2025)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_civil_modeling_lab',
      interactiveSandboxDefaultTab: 'consolidation_modeling',
      beginnerOrientation: {
        whatAndWhyFa: 'چرا گاهی نرم‌افزارهای شبیه‌سازی موج، سیلاب یا تحکیم خاک خطای واگرایی می‌دهند؟ چون گام زمانی $\\Delta t$ از حد مجاز پایداری عددی فراتر رفته است.',
        whatAndWhyEn: 'Understanding CFL and diffusion stability explains why wave, flood, and consolidation solvers diverge when $\\Delta t$ is too large.',
        whatEngineerDoesFa: 'گام زمانی و ابعاد مش را با شرط پایداری و وضوح طول موج هماهنگ می‌کند تا شبیه‌سازی هم پایدار و هم سریع باشد.',
        whatEngineerDoesEn: 'Selects mesh spacing and time steps respecting stability limits and wavelength resolution.',
        humanProblemSolvedFa: 'شبیه‌سازی مطمئن پاسخ زمین‌لرزه در لایه‌های خاک، مسیریابی سیلاب‌های شهری و بارگذاری امواج بر سازه‌های ساحلی.',
        humanProblemSolvedEn: 'Reliable simulation of seismic site response, urban flood waves, and coastal wave forces.',
        realProjectAppsFa: ['مدل‌سازی هیدرولیکی سیلاب رودخانه در HEC-RAS (معادلات سنت‌ونانت)', 'تحلیل پاسخ ساختگاه لرزه‌ای و موج دریایی روی اسکله'],
        realProjectAppsEn: ['HEC-RAS unsteady Saint-Venant flood routing', 'Seismic site response & coastal wave loading'],
        everydayExamplesFa: ['فیلم‌برداری با نرخ فریم کم از پره پنکه که جهت چرخش را غلط نشان می‌دهد (پدیده پاشندگی و نمونه‌برداری)'],
        everydayExamplesEn: ['Low frame-rate video aliasing a fast-spinning fan blade'],
        foundationalTerms: [
          { termFa: 'پاشندگی موج (Dispersion)', termEn: 'Wave Dispersion', defFa: 'وابستگی سرعت انتشار موج به طول موج یا فرکانس آن.', defEn: 'Dependence of wave propagation speed on wavelength or frequency.' },
        ],
        mathPhysicsPrereqsFa: ['PDEهای پایه و سری/تبدیل فوریه', 'تفاضل محدود و تحلیل خطای برش'],
        mathPhysicsPrereqsEn: ['Canonical PDEs & Fourier analysis', 'Finite differences & truncation error'],
        civilBranchesConnectionFa: 'مستقیماً به سازه‌های دریایی و ساحلی (fac11) و جریان غیرماندگار کانال‌های باز (fac08) متصل است.',
        civilBranchesConnectionEn: 'Connects directly to offshore wave loading (fac11) and unsteady open-channel hydraulics (fac08).',
        toolsAndSoftwareFa: ['آزمایشگاه حل عددی ۹ (اینجا)', 'HEC-RAS، OpenFOAM و FLAC'],
        toolsAndSoftwareEn: ['Numerical Lab 9 (below)', 'HEC-RAS, OpenFOAM & FLAC'],
        lessonRoadmapFa: ['۱. دسته‌بندی PDEها', '۲. شرط پایداری CFL و انتشار', '۳. روش ضمنی و کرانک–نیکلسون', '۴. مثال دوگانه موج خاک و تحکیم'],
        lessonRoadmapEn: ['1. PDE classification', '2. CFL & diffusion stability', '3. Implicit & Crank–Nicolson', '4. Seismic wave & consolidation example'],
        readinessQuestions: [
          {
            id: 'rq_k3_1',
            qFa: 'در حل صریح معادله تحکیم یک‌بعدی، اگر اندازه مش مکانی $\\Delta z$ را نصف کنیم، حداکثر گام زمانی پایدار $\\Delta t_{\\max}$ چه تغییری می‌کند؟',
            qEn: 'In explicit 1D consolidation FDM, halving $\\Delta z$ changes $\\Delta t_{\\max}$ by what factor?',
            optionsFa: ['نصف می‌شود', 'یک‌چهارم می‌شود', 'دو برابر می‌شود', 'تغییر نمی‌کند'],
            optionsEn: ['Halves (1/2)', 'Quarters (1/4)', 'Doubles (2x)', 'Unchanged'],
            correctIndex: 1,
            explanationFa: 'چون $\\Delta t_{\\max} = \\Delta z^2 / (2 c_v)$ به توان دوم $\\Delta z$ وابسته است، نصف کردن مش، گام زمانی مجاز را به یک‌چهارم کاهش می‌دهد.',
            explanationEn: 'Because $\\Delta t_{\\max} \\propto \\Delta z^2$, halving $\\Delta z$ reduces the maximum stable time step to $1/4$.',
          },
        ],
      },
      bibliographyIds: ['bib_strauss_2e', 'bib_kreyszig_11e', 'bib_heidarzadeh_2025'],
      crossFacultyLinks: [
        { facultyId: 'fac11', lessonId: 'f11_offshore', labelFa: 'تئوری موج و بارگذاری سازه‌های دریایی', labelEn: 'Wave Theory & Offshore Loading', relationFa: 'کاربرد رابطه پاشندگی موج و آنالیز طیف فوریه در نیروهای دریایی', relationEn: 'Applying wave dispersion and Fourier spectra to offshore wave forces', direction: 'application' },
        { facultyId: 'fac08', lessonId: 'f8_open_channel', labelFa: 'موج سیلاب و جریان غیرماندگار کانال', labelEn: 'Unsteady Open-Channel Wave Flow', relationFa: 'کاربرد شرط CFL و سرعت موج $c=\\sqrt{gd}$ در حل معادلات سنت‌ونانت', relationEn: 'CFL stability and gravity wave celerity in Saint-Venant flood routing', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_k3_1', category: 'formula', frontFa: 'شرط پایداری صریح برای معادله موج (CFL) و معادله تحکیم (FTCS) چیست؟', frontEn: 'State explicit stability bounds for wave (CFL) and diffusion (FTCS) PDEs.', backFa: 'برای موج: $c\\Delta t / \\Delta x \\le 1$؛ برای تحکیم/انتشار: $c_v\\Delta t / \\Delta z^2 \\le 0.5$.', backEn: 'Wave: $c\\Delta t/\\Delta x \\le 1$; Diffusion: $c_v\\Delta t/\\Delta z^2 \\le 0.5$.' },
      ],
    },
  },

  // =========================================================================
  // MATH-K4: Mathematical Foundations of Finite Element Methods (FEM)
  // =========================================================================
  f12_k4: {
    subtopicId: 'f12_k4',
    facultyId: 'fac12',
    code: 'MATH-K4',
    titleFa: 'مبانی ریاضی روش اجزای محدود (شکل ضعیف، گالرکین، توابع شکل و همگرایی)',
    titleEn: 'Mathematical Foundations of Finite Element Methods (Weak Form, Galerkin & Convergence)',
    prerequisitesFa: [
      'حساب تغییرات و روش ریلی–ریتز (درس MATH-K2)',
      'ماتریس سختی، جرم و سیستم‌های خطی سازه‌ای (درس MATH-D6)',
    ],
    prerequisitesEn: [
      'Calculus of Variations & Rayleigh–Ritz (MATH-K2)',
      'Stiffness Matrices & Linear Structural Systems (MATH-D6)',
    ],
    learningObjectivesFa: [
      'تبدیل «شکل قوی» یک معادله دیفرانسیل (مثلاً میله محوری یا نشت) به «شکل ضعیف» (انتگرالی) با ضرب در تابع وزن $v(x)$ و انتگرال‌گیری جزءبه‌جزء.',
      'ساخت توابع شکل کلاهی محلی $N_i(x)$ (Lagrange Shape Functions)، استخراج ماتریس سختی المان $\\mathbf{k}_e = \\int \\mathbf{B}^T E \\mathbf{B}\\,dV$ و مونتاژ سراسری در روش گالرکین.',
      'درک معنای ریاضی همگرایی $h$-refinement در برابر $p$-refinement، برآورد خطای انرژی و تشخیص خطاهای کلاسیک مانند قفل‌شدگی برشی (Shear Locking).',
    ],
    learningObjectivesEn: [
      'Convert a PDE strong form into its integral weak form via test functions $v(x)$ and integration by parts.',
      'Construct local Lagrange hat shape functions $N_i(x)$, derive $\\mathbf{k}_e=\\int\\mathbf{B}^TE\\mathbf{B}\\,dV$, and assemble global Galerkin systems.',
      'Explain $h$- vs. $p$-refinement convergence rates, energy-norm error estimates, and pitfalls like shear locking.',
    ],
    introductionFa:
      'روش اجزای محدود (FEM) قلب تپنده نرم‌افزارهای مدرن عمران از ETABS و SAP2000 تا ABAQUS و PLAXIS است. اما FEM «جعبه سیاه جادویی» نیست؛ بلکه پنج گام شفاف ریاضی است: شکل قوی $\\to$ شکل ضعیف $\\to$ گسسته‌سازی گالرکین با توابع شکل محلی $\\to$ مونتاژ ماتریس سختی $\\to$ حل دستگاه خطی $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$.',
    introductionEn:
      'The Finite Element Method powers virtually every modern civil engineering solver. Rather than a black box, FEM follows five rigorous mathematical steps: strong form $\\to$ weak form $\\to$ Galerkin shape-function discretization $\\to$ assembly $\\to$ solving $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$.',
    conceptualExplanationFa: [
      '۱. از شکل قوی به شکل ضعیف (Weak Form): معادله دیفرانسیل محوری $-(EA u\')\' = f(x)$ برای پاسخ دقیق به مشتق دوم $u\'\'$ نیاز دارد (شکل قوی). با ضرب دو طرف در تابع آزمون دلخواه $v(x)$ (که روی تکیه‌گاه اساسی صفر است) و یک بار انتگرال‌گیری جزءبه‌جزء، مشتق به‌طور متقارن تقسیم می‌شود: $\\int_0^L EA\\, u\' v\'\\,dx = \\int_0^L f v\\,dx + [EA u\' v]_0^L$. اکنون کافی است $u$ فقط مشتق اول انتگرال‌پذیر داشته باشد و شرط نیروی انتهایی ($P = EA u\'$) به‌طور طبیعی در عبارت مرزی ظاهر می‌شود!',
      '۲. روش گالرکین و توابع شکل محلی (Hat Functions): دامنه را به المان‌هایی به طول $h$ تقسیم می‌کنیم و روی هر المان تغییرمکان را با توابع شکل خطی $N_1(\\xi) = \\frac{1-\\xi}{2}$ و $N_2(\\xi) = \\frac{1+\\xi}{2}$ درون‌یابی می‌کنیم ($u_h = \\sum u_j N_j$). در روش گالرکین، توابع آزمون $v$ را نیز از همین فضای توابع شکل انتخاب می‌کنیم؛ نتیجه، ماتریس سختی متقارن و تنک (Sparse) المان است: $k_{ij}^e = \\int_{\\Omega_e} EA\\, N_i\' N_j\'\\,dx$.',
      '۳. مونتاژ سراسری و اعمال قیود مرزی: ماتریس‌های کوچک المان‌ها بر اساس شماره گره‌های مشترک روی هم جمع می‌شوند (Direct Stiffness Assembly). پیش از اعمال تکیه‌گاه، $\\mathbf{K}$ تکین (Singular) است چون سازه می‌تواند حرکت جسم صلب داشته باشد. با اعمال تکیه‌گاه اساسی ($u_1 = 0$)، ماتریس کاهش‌یافته متقارن و مثبت‌معین (SPD) شده و جواب یکتا دارد.',
      '۴. همگرایی $h$/$p$ و قفل‌شدگی عددی: برای المان‌های چندجمله‌ای درجه $p$ روی مش با اندازه $h$ و جواب هموار، خطای نرم انرژی از مرتبه $O(h^p)$ و خطای تغییرمکان از مرتبه $O(h^{p+1})$ است! یعنی با نصف کردن مش در المان خطی ($p=1$)، خطای تنش نصف و خطای جابه‌جایی یک‌چهارم می‌شود. در تیرهای نازک یا مصالح تقریباً تراکم‌ناپذیر (رس زهکشی‌نشده $\\nu \\approx 0.495$)، المان‌های خطی ساده دچار «قفل‌شدگی برشی/حجمی» (سختی کاذب شدید) می‌شوند و نیاز به المان‌های مرتبه بالاتر یا انتگرال‌گیری کاهش‌یافته دارند.',
    ],
    conceptualExplanationEn: [
      '1. Weak form multiplies the PDE by test function $v(x)$ and integrates by parts, lowering smoothness requirements and embedding force BCs naturally.',
      '2. Galerkin discretization uses identical local shape functions $N_i$ for $u_h$ and $v_h$, creating sparse symmetric element matrices $\\mathbf{k}_e$.',
      '3. Global assembly sums element contributions by nodal connectivity; essential BCs eliminate rigid-body modes to produce an SPD system.',
      '4. Smooth solutions converge as $O(h^p)$ in energy/stress and $O(h^{p+1})$ in displacement; beware shear/volumetric locking in low-order elements.',
    ],
    definitions: [
      {
        termFa: 'شکل ضعیف (Weak / Variational Form)',
        termEn: 'Weak (Variational) Formulation',
        defFa: 'صورت انتگرالی معادل یک معادله دیفرانسیل که مرتبه مشتق مورد نیاز را نصف می‌کند و شرایط مرزی نیرویی را خودکار در بر می‌گیرد.',
        defEn: 'Integral restatement of a PDE via integration by parts that halves derivative order and incorporates natural BCs.',
      },
      {
        termFa: 'توابع شکل (Shape Functions $N_i$)',
        termEn: 'Finite Element Shape Functions ($N_i$)',
        defFa: 'توابع پایه محلی که در گره $i$ برابر $1$ و در سایر گره‌ها برابر $0$ هستند (خاصیت دلتای کرونکر $N_i(x_j)=\\delta_{ij}$) و میدان جابه‌جایی درون المان را می‌سازند.',
        defEn: 'Local interpolating polynomials satisfying $N_i(x_j)=\\delta_{ij}$ that reconstruct element displacements from nodal values.',
      },
    ],
    formulas: [
      {
        nameFa: 'شکل ضعیف و ماتریس سختی المان میله یک‌بعدی',
        nameEn: '1D Axial Bar Weak Form & Element Stiffness Matrix',
        latex: '\\int_0^L EA\\,u\'(x)v\'(x)\\,dx = \\int_0^L f(x)v(x)\\,dx + P\\,v(L), \\qquad \\mathbf{k}_e = \\frac{EA}{h}\\begin{bmatrix}1 & -1\\\\-1 & 1\\end{bmatrix}',
        symbolsFa: '$EA$: سختی محوری؛ $h$: طول المان؛ $P$: نیروی انتهایی در $x=L$؛ $v(0)=0$.',
        symbolsEn: '$EA$: axial rigidity; $h$: element length; $P$: tip load at $x=L$; $v(0)=0$.',
      },
      {
        nameFa: 'نرخ همگرایی مش $h$-refinement برای المان درجه $p$',
        nameEn: 'FEM $h$-Refinement Error Convergence Rates',
        latex: '\\|u - u_h\\|_{E} \\le C\\, h^p, \\qquad \\|u - u_h\\|_{L^2} \\le C\'\\, h^{p+1}',
        symbolsFa: '$h$: اندازه المان؛ $p$: درجه چندجمله‌ای شکل؛ نرم انرژی معادل دقت تنش/کرنش و نرم $L^2$ معادل دقت جابه‌جایی است.',
        symbolsEn: '$h$: element size; $p$: polynomial degree; energy norm tracks stress/strain error, $L^2$ tracks displacement.',
      },
    ],
    units: [
      { quantityFa: 'سختی المان $k_e = EA/h$', quantityEn: 'Element Stiffness $k_e$', siUnit: 'MN/m یا kN/mm', noteFa: 'ماتریس متقارن نیمه‌مثبت‌معین پیش از تکیه‌گاه', noteEn: 'Symmetric positive semi-definite before BCs' },
      { quantityFa: 'ماتریس کرنش–جابه‌جایی $\\mathbf{B} = \\mathbf{N}\'$', quantityEn: 'Strain–Displacement Matrix $\\mathbf{B}$', siUnit: '1/m', noteFa: 'مشتق مکانی توابع شکل', noteEn: 'Spatial derivative of shape functions' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): حل کامل گالرکین ۲المانی میله محوری و راستی‌آزمایی با جواب دقیق',
      titleEn: 'Worked Example (Hypothetical): 2-Element Galerkin FEM Axial Bar vs. Exact Solution',
      givenFa: 'یک میله مهاربند فولادی به طول کل $L = 4.0\\,\\text{m}$ و سختی محوری ثابت $EA = 200\\,\\text{MN}$ در گره ۱ ($x=0$) گیردار است و در انتهای آزاد گره ۳ ($x=4\\,\\text{m}$) نیروی کششی $P = 100\\,\\text{kN} = 0.1\\,\\text{MN}$ تحمل می‌کند (داده آموزشی فرضی). میله را به ۲ المان خطی مساوی با طول $h = 2.0\\,\\text{m}$ تقسیم کنید، ماتریس سختی سراسری را مونتاژ کنید و تغییرمکان گره‌های ۲ و ۳ و عکس‌العمل تکیه‌گاه $R_1$ را بیابید.',
      givenEn: 'A steel bar ($L=4.0\\,\\text{m}$, $EA=200\\,\\text{MN}$) fixed at $x=0$ carries tip tension $P=0.1\\,\\text{MN}$ at $x=4\\,\\text{m}$. Assemble a 2-element linear FEM mesh ($h=2.0\\,\\text{m}$), solve nodal displacements $u_2, u_3$ and reaction $R_1$, and check against $PL/EA$.',
      steps: [
        {
          fa: 'گام ۱ — محاسبه ماتریس سختی هر المان ($h = 2.0\\,\\text{m}$):',
          en: 'Step 1 — Compute element stiffness matrix for each element ($h=2.0\\,\\text{m}$):',
          latex: 'k_e = \\frac{EA}{h} = \\frac{200\\,\\text{MN}}{2.0\\,\\text{m}} = 100\\,\\text{MN/m} \\implies \\mathbf{k}^{(1)} = \\mathbf{k}^{(2)} = \\begin{bmatrix}100 & -100\\\\-100 & 100\\end{bmatrix}',
        },
        {
          fa: 'گام ۲ — مونتاژ سراسری روی ۳ گره ($u_1, u_2, u_3$) و اعمال قید اساسی $u_1 = 0$:',
          en: 'Step 2 — Assemble global $3\\times 3$ matrix and apply essential BC $u_1=0$:',
          latex: '\\mathbf{K}\\mathbf{u} = \\begin{bmatrix}100 & -100 & 0\\\\-100 & 200 & -100\\\\0 & -100 & 100\\end{bmatrix}\\begin{bmatrix}0\\\\u_2\\\\u_3\\end{bmatrix} = \\begin{bmatrix}R_1\\\\0\\\\0.1\\end{bmatrix}',
        },
        {
          fa: 'گام ۳ — حل دستگاه کاهش‌یافته $2\\times 2$ برای $(u_2, u_3)$:',
          en: 'Step 3 — Solve the reduced $2\\times 2$ SPD system for $(u_2, u_3)$:',
          latex: '\\begin{bmatrix}200 & -100\\\\-100 & 100\\end{bmatrix}\\begin{bmatrix}u_2\\\\u_3\\end{bmatrix} = \\begin{bmatrix}0\\\\0.1\\end{bmatrix} \\implies 100 u_2 = 0.1 \\implies u_2 = 0.001\\,\\text{m} = 1.0\\,\\text{mm}, \\quad u_3 = 2 u_2 = 2.0\\,\\text{mm}',
        },
        {
          fa: 'گام ۴ — استخراج عکس‌العمل تکیه‌گاه $R_1$ و راستی‌آزمایی با فرمول تحلیلی:',
          en: 'Step 4 — Recover support reaction $R_1$ and verify against exact $PL/EA$:',
          latex: 'R_1 = -100\\,u_2 = -0.1\\,\\text{MN} = -100\\,\\text{kN}, \\qquad u_{\\text{exact}}(L) = \\frac{PL}{EA} = \\frac{0.1\\times 4.0}{200} = 2.0\\,\\text{mm} \\;(\\text{تطابق کامل!})',
        },
      ],
      answerFa: 'تغییرمکان‌ها $u_2 = 1.0\\,\\text{mm}$ و $u_3 = 2.0\\,\\text{mm}$ و عکس‌العمل تکیه‌گاه $R_1 = -100\\,\\text{kN}$؛ از آنجا که پاسخ دقیق خطی است و فضای المان خطی آن را شامل می‌شود، جواب FEM دقیقاً با جواب تحلیلی برابر است!',
      answerEn: 'Nodal displacements $u_2=1.0\\,\\text{mm}$, $u_3=2.0\\,\\text{mm}$ and reaction $R_1=-100\\,\\text{kN}$—matching the exact analytical solution identically because the true displacement is linear.',
    },
    diagramType: 'math_k_fem_buckingham',
    diagramCaptionFa: 'توابع شکل کلاهی المان محدود، مونتاژ ماتریس سختی و پیوند با مدل‌سازی ریاضی و تحلیل ابعادی.',
    diagramCaptionEn: 'Finite element hat shape functions, stiffness assembly, and mathematical modeling workflow.',
    commonMistakesFa: [
      'فراموش کردن مطالعه حساسیت مش (Mesh Convergence Study) و اعتماد به یک مش درشت در ناحیه تمرکز تنش (مثل گوشه بازشو یا پی).',
      'تلاش برای حل $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ بدون اعمال شرایط مرزی اساسی کافی (ماتریس تکین و خطای «ناپایداری سازه» در نرم‌افزار).',
    ],
    commonMistakesEn: [
      'Skipping mesh convergence studies near stress concentrations such as slab openings or foundation edges.',
      'Attempting to solve $\\mathbf{K}\\mathbf{u}=\\mathbf{F}$ without sufficient essential restraints (singular stiffness matrix).',
    ],
    practicalNotesFa: [
      'چرا نرم‌افزارهای FEM در نقاط گرهی گاهی تنش‌های کمی متفاوت در دو المان مجاور می‌دهند؟ چون تغییرمکان $u_h$ پیوسته ($C^0$) است اما مشتق آن (کرنش و تنش) در مرز المان خطی پرش دارد!',
      'ماتریس‌های سختی $2\\times 2$ و دترمینان/وارون آن‌ها را در آزمایشگاه جبر خطی (پایین صفحه) بیازمایید.',
    ],
    practicalNotesEn: [
      'Because standard $C^0$ elements guarantee continuous displacements but discontinuous derivatives, raw stresses jump across element boundaries and are averaged at nodes.',
      'Experiment with $2\\times 2$ stiffness matrix transformations in the Linear Algebra Lab below.',
    ],
    exercises: [
      {
        id: 'ex_k4_1',
        questionFa: 'در یک تحلیل FEM با المان‌های چهارضلعی خطی ($p=1$) روی یک دیوار برشی بتنی، خطای محاسبه خیز نوک دیوار با مش $h = 1.0\\,\\text{m}$ برابر $4.0\\%$ است. اگر اندازه مش را به $h = 0.5\\,\\text{m}$ نصف کنیم، انتظار داریم خطای خیز و خطای تنش تقریباً به چند درصد برسند؟',
        questionEn: 'For a smooth shear-wall FEM model with linear elements ($p=1$), tip deflection error is $4.0\\%$ at $h=1.0\\,\\text{m}$. Estimate displacement and stress error reductions when halving $h$ to $0.5\\,\\text{m}$.',
        solutionFa: 'برای المان خطی ($p=1$)، خطای جابه‌جایی از مرتبه $O(h^{p+1}) = O(h^2)$ است؛ پس با نصف کردن $h$، خطای خیز یک‌چهارم شده و به حدود $1.0\\%$ می‌رسد. اما خطای تنش/انرژی از مرتبه $O(h^p) = O(h)$ است و نصف می‌شود.',
        solutionEn: 'Displacement error scales as $O(h^2)$ (drops by $4\\times$ to $\\approx 1.0\\%$), while stress/energy error scales as $O(h)$ (drops by $2\\times$).',
        solutionLatex: '\\text{Displacement: } (1/2)^2 \\times 4.0\\% = 1.0\\%, \\qquad \\text{Stress: } \\times (1/2)',
      },
    ],
    summaryFa:
      'روش اجزای محدود با تبدیل معادله دیفرانسیل به شکل ضعیف، استفاده از توابع شکل محلی گالرکین و مونتاژ ماتریس‌های تنک المان، دشوارترین مسائل هندسی و مصالح مهندسی عمران را به دستگاه‌های خطی قابل حل و قابل ممیزی تبدیل می‌کند.',
    summaryEn:
      'FEM transforms continuum PDEs via weak forms, local Galerkin shape functions, and sparse element assembly into solvable, verifiable linear systems with predictable $h/p$ convergence.',
    references: [
      'Angoshtari & Gerami Matin, Finite Element Methods in Civil and Mechanical Engineering (CRC Press, 2020) — Chapters 4–6',
      'TU Delft TeachBooks, Finite Elements in Civil Engineering and Geosciences (Open Access)',
      'K.-J. Bathe, Finite Element Procedures (2nd Ed., 2014) — Chapters 3–5',
      'Zienkiewicz, Taylor & Zhu, The Finite Element Method: Its Basis and Fundamentals (7th Ed., 2013)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_linalg_lab',
      interactiveSandboxDefaultTab: 'matrix_transform_lab',
      beginnerOrientation: {
        whatAndWhyFa: 'پشت دکمه «Run Analysis» در ETABS، SAP2000 و PLAXIS دقیقاً چه اتفاق ریاضی می‌افتد؟ این درس درِ جعبه سیاه اجزای محدود را کاملاً باز می‌کند.',
        whatAndWhyEn: 'Opens the mathematical black box behind Run Analysis in ETABS, SAP2000, ABAQUS, and PLAXIS.',
        whatEngineerDoesFa: 'مش مناسب انتخاب می‌کند، مطالعه همگرایی مش انجام می‌دهد و خطاهای عددی مثل قفل‌شدگی یا ناپایداری گرهی را تشخیص می‌دهد.',
        whatEngineerDoesEn: 'Designs quality meshes, runs convergence studies, and diagnoses locking or singular stiffness warnings.',
        humanProblemSolvedFa: 'طراحی مطمئن پل‌ها، سدها، برج‌ها و پی‌های پیچیده‌ای که هیچ فرمول دستی برای آن‌ها وجود ندارد.',
        humanProblemSolvedEn: 'Enables safe analysis of arbitrary 3D bridges, dams, towers, and foundations beyond hand formulas.',
        realProjectAppsFa: ['تحلیل دال بتنی با بازشوهای نامنظم و ستون‌های غیرمنظم', 'مدل‌سازی اندرکنش خاک و سازه در گودبرداری عمیق'],
        realProjectAppsEn: ['Irregular RC slabs with openings', 'Deep excavation soil–structure interaction'],
        everydayExamplesFa: ['تقریب زدن یک دایره با چندضلعی‌های ریزتر (مانند افزایش تعداد اضلاع تا رسیدن به شکل دقیق)'],
        everydayExamplesEn: ['Approximating a smooth curve with increasingly fine straight segments'],
        foundationalTerms: [
          { termFa: 'مونتاژ ماتریس سختی (Assembly)', termEn: 'Global Stiffness Assembly', defFa: 'جمع کردن ماتریس‌های سختی محلی المان‌ها در سطر و ستون‌های متناظر با درجات آزادی سراسری.', defEn: 'Summing local element stiffness matrices into global DOF positions.' },
        ],
        mathPhysicsPrereqsFa: ['حساب تغییرات و انتگرال‌گیری جزءبه‌جزء', 'جبر خطی و ماتریس‌های متقارن مثبت‌معین'],
        mathPhysicsPrereqsEn: ['Variational calculus & integration by parts', 'Linear algebra & SPD matrices'],
        civilBranchesConnectionFa: 'مستقیماً به درس پیاده‌سازی FEM در دانشکده تحلیل سازه (fac02) پیوند می‌خورد.',
        civilBranchesConnectionEn: 'Links directly to Structural FEM Implementation in Structural Analysis (fac02).',
        toolsAndSoftwareFa: ['آزمایشگاه جبر خطی (اینجا)', 'Python/NumPy، OpenSees، ABAQUS و PLAXIS'],
        toolsAndSoftwareEn: ['Linear Algebra Lab (below)', 'Python/NumPy, OpenSees, ABAQUS & PLAXIS'],
        lessonRoadmapFa: ['۱. شکل قوی در برابر شکل ضعیف', '۲. توابع شکل و گالرکین', '۳. مثال ۲المانی کامل', '۴. نرخ همگرایی و قفل‌شدگی'],
        lessonRoadmapEn: ['1. Strong vs. weak form', '2. Shape functions & Galerkin', '3. Complete 2-element bar', '4. Convergence & locking'],
        readinessQuestions: [
          {
            id: 'rq_k4_1',
            qFa: 'فایده اصلی تبدیل شکل قوی معادله دیفرانسیل به شکل ضعیف در روش اجزای محدود چیست؟',
            qEn: 'What is the main advantage of converting a PDE strong form into its weak form in FEM?',
            optionsFa: ['کاهش مرتبه مشتق مورد نیاز و امکان استفاده از توابع شکل خطی ساده', 'حذف کامل شرایط مرزی از مسئله', 'تبدیل معادله خطی به غیرخطی', 'عدم نیاز به مش‌بندی دامنه'],
            optionsEn: ['Reduces required derivative order so simple linear shape functions work', 'Eliminates all boundary conditions', 'Turns linear PDEs nonlinear', 'Removes the need for meshing'],
            correctIndex: 0,
            explanationFa: 'انتگرال‌گیری جزءبه‌جزء مشتق دوم را بین $u$ و $v$ تقسیم می‌کند، بنابراین توابع شکل خطی پیوسته ($C^0$) کاملاً قابل استفاده می‌شوند.',
            explanationEn: 'Integration by parts splits second derivatives between $u$ and $v$, allowing simple $C^0$ linear shape functions.',
          },
        ],
      },
      bibliographyIds: ['bib_angoshtari_2020', 'bib_tudelft_fem', 'bib_bathe_2e', 'bib_zienkiewicz_7e'],
      crossFacultyLinks: [
        { facultyId: 'fac02', lessonId: 'f2_fem_basics', labelFa: 'پیاده‌سازی اجزای محدود در دانشکده تحلیل سازه', labelEn: 'Structural FEM Implementation', relationFa: 'کاربرد مستقیم شکل ضعیف، ماتریس سختی المان و همگرایی مش در المان‌های سازه‌ای', relationEn: 'Direct application of weak-form stiffness assembly and mesh convergence to structural elements', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_k4_1', category: 'conceptual', frontFa: 'نرخ همگرایی خطای جابه‌جایی و تنش برای المان خطی ($p=1$) در FEM چقدر است؟', frontEn: 'What are the displacement and stress convergence rates for linear ($p=1$) FEM elements?', backFa: 'خطای جابه‌جایی از مرتبه $O(h^2)$ و خطای تنش/انرژی از مرتبه $O(h)$ است.', backEn: 'Displacement error is $O(h^2)$ while stress/energy error is $O(h)$.' },
      ],
    },
  },

  // =========================================================================
  // MATH-K5: Structural Reliability (FORM/Fragility) & Buckingham Π Modeling
  // =========================================================================
  f12_k5: {
    subtopicId: 'f12_k5',
    facultyId: 'fac12',
    code: 'MATH-K5',
    titleFa: 'روش‌های احتمالاتی و قابلیت اعتماد سازه + مدل‌سازی ریاضی و تحلیل ابعادی پیشرفته',
    titleEn: 'Structural Reliability (FORM/Fragility) & Advanced Mathematical Modeling / Dimensional Analysis',
    prerequisitesFa: [
      'قابلیت اعتماد، شاخص β و مبنای LRFD (درس MATH-H6)',
      'تبدیل واحدها و تحلیل ابعادی پایه (درس MATH-A4)',
    ],
    prerequisitesEn: [
      'Structural Reliability Index β & LRFD Basis (MATH-H6)',
      'SI Units & Dimensional Consistency (MATH-A4)',
    ],
    learningObjectivesFa: [
      'فرمول‌بندی روش مرتبه اول قابلیت اعتماد (FORM / هاسوفر–لیند) برای توابع حالت حدی غیرخطی، نقطه طراحی $\\mathbf{u}^*$ و ساخت منحنی شکنندگی لرزه‌ای (Fragility Curve).',
      'کاربرد دقیق قضیه پی باکینگهام ($\\Pi$ Theorem) برای استخراج اعداد بی‌بعد بنیادی عمران (فرود، رینولدز، استروهال) و کاهش تعداد پارامترهای آزمایشگاهی.',
      'طراحی قوانین تشابه مقیاس (Similitude Laws) برای مدل‌های فیزیکی سرریز سد در آزمایشگاه هیدرولیک و مدل برج‌های بلند در تونل باد.',
    ],
    learningObjectivesEn: [
      'Formulate FORM (Hasofer–Lind) reliability for nonlinear limit states, design point $\\mathbf{u}^*$, and lognormal seismic fragility curves.',
      'Apply the Buckingham $\\Pi$ theorem to derive governing dimensionless groups (Froude, Reynolds, Strouhal) and reduce experimental variables.',
      'Establish physical model similitude laws for hydraulic spillway flumes and tall-building wind-tunnel tests.',
    ],
    introductionFa:
      'در آخرین ایستگاه دانشکده ریاضیات، دو ابزار کلانِ مهندسان تراز اول جهان را کنار هم می‌گذاریم: (۱) روش‌های پیشرفته قابلیت اعتماد و منحنی شکنندگی برای تصمیم‌گیری تحت عدم قطعیت زلزله و بارهای حدی؛ و (۲) قضیه پی باکینگهام و تئوری تشابه که به ما می‌گوید چگونه یک سد ۱۰۰متری یا برج ۳۰۰متری را با مقیاس ۱:۲۵ در آزمایشگاه هیدرولیک یا تونل باد به‌دقت مدل‌سازی کنیم.',
    introductionEn:
      'Our capstone lesson unites two pinnacle tools of civil engineering science: advanced structural reliability (FORM and seismic fragility curves) and the Buckingham $\\Pi$ theorem governing hydraulic flume and wind-tunnel scale models.',
    conceptualExplanationFa: [
      '۱. روش FORM (هاسوفر–لیند) و نقطه طراحی: در حالت کلی که تابع حالت حدی $g(\\mathbf{X}) = 0$ غیرخطی یا متغیرها غیرنرمال‌اند، متغیرهای تصادفی را به فضای نرمال استاندارد مستقل $\\mathbf{U} \\sim \\mathcal{N}(\\mathbf{0},\\mathbf{I})$ نگاشت می‌کنیم. شاخص قابلیت اعتماد هاسوفر–لیند $\\beta_{\\text{HL}}$ کوتاه‌ترین فاصله اقلیدسی از مبدأ تا سطح شکست $g(\\mathbf{u})=0$ است: $\\beta_{\\text{HL}} = \\min_{g(\\mathbf{u})=0}\\|\\mathbf{u}\\|$. نقطه کمینه $\\mathbf{u}^*$ «نقطه محتمل‌ترین شکست» (MPP / Design Point) و احتمال شکست $P_f \\approx \\Phi(-\\beta_{\\text{HL}})$ است.',
      '۲. منحنی شکنندگی لرزه‌ای (Fragility Curve): برای ارزیابی ریسک پل‌ها و ساختمان‌ها در برابر شدت زلزله ($IM$ مثل $S_a$ یا $PGA$)، احتمال رسیدن یا عبور از یک سطح خرابی $DS$ معمولاً با تابع تجمعی لوگ‌نرمال مدل می‌شود: $P(D \\ge DS \\mid IM) = \\Phi\\!\\left(\\frac{\\ln(IM/\\theta)}{\\beta_{\\text{tot}}}\\right)$ که $\\theta$ میانه ظرفیت لرزه‌ای و $\\beta_{\\text{tot}}$ پراکندگی لگاریتمی کل است.',
      '۳. قضیه پی باکینگهام (Buckingham $\\Pi$ Theorem): اگر یک پدیده فیزیکی شامل $n$ متغیر ابعادی باشد که از $k$ بعد مستقل پایه (معمولاً جرم $M$، طول $L$، زمان $T$) ساخته شده‌اند، آنگاه قانون فیزیکی را می‌توان تنها بر حسب $p = n - k$ عدد بی‌بعد مستقل ($\\Pi_1, \\dots, \\Pi_p$) بازنویسی کرد! این کار هم آزمایش‌ها را به‌شدت ساده می‌کند و هم قوانین مقیاس‌گذاری مدل فیزیکی را دقیقاً مشخص می‌سازد.',
      '۴. تشابه فرود در هیدرولیک و رینولدز/استروهال در تونل باد: در جریان‌های سطح آزاد (سرریز سد، پل، موج دریا) نیروی ثقل غالب است؛ پس عدد فرود مدل و نمونه اصلی باید برابر باشد ($\\text{Fr}_m = \\text{Fr}_p$). اگر مقیاس طول $\\lambda_L = L_m/L_p$ باشد، بلافاصله مقیاس سرعت $\\lambda_V = \\lambda_L^{1/2}$، مقیاس زمان $\\lambda_t = \\lambda_L^{1/2}$ و مقیاس دبی $\\lambda_Q = \\lambda_V \\lambda_L^2 = \\lambda_L^{5/2}$ نتیجه می‌شود!',
    ],
    conceptualExplanationEn: [
      '1. FORM maps random variables into standard normal $\\mathbf{U}$-space; $\\beta_{\\text{HL}}=\\min_{g(\\mathbf{u})=0}\\|\\mathbf{u}\\|$ gives the most probable failure point $\\mathbf{u}^*$ and $P_f\\approx\\Phi(-\\beta_{\\text{HL}})$.',
      '2. Lognormal fragility curves $P(D\\ge DS\\mid IM)=\\Phi(\\ln(IM/\\theta)/\\beta_{\\text{tot}})$ quantify seismic vulnerability across intensity measures.',
      '3. Buckingham $\\Pi$ theorem reduces $n$ physical variables spanning $k$ fundamental dimensions into $n-k$ independent dimensionless $\\Pi$ groups.',
      '4. Froude similitude ($\\text{Fr}_m=\\text{Fr}_p$) governs gravity-driven free-surface hydraulics, yielding $\\lambda_V=\\lambda_L^{1/2}$ and $\\lambda_Q=\\lambda_L^{5/2}$.',
    ],
    definitions: [
      {
        termFa: 'شاخص قابلیت اعتماد هاسوفر–لیند ($\\beta_{\\text{HL}}$)',
        termEn: 'Hasofer–Lind Reliability Index ($\\beta_{\\text{HL}}$)',
        defFa: 'کوتاه‌ترین فاصله از مبدأ تا سطح حالت حدی $g(\\mathbf{u})=0$ در فضای متغیرهای نرمال استاندارد که مستقل از نحوه جبری نوشتن تابع شکست است.',
        defEn: 'Invariant shortest Euclidean distance from the origin to the limit-state surface $g(\\mathbf{u})=0$ in standard normal space.',
      },
      {
        termFa: 'قضیه پی باکینگهام (Buckingham $\\Pi$ Theorem)',
        termEn: 'Buckingham $\\Pi$ Theorem',
        defFa: 'قضیه بنیادین تحلیل ابعادی که رابطه میان $n$ کمیت فیزیکی با $k$ بعد مستقل را به رابطه‌ای میان $n-k$ گروه بی‌بعد کاهش می‌دهد.',
        defEn: 'Fundamental dimensional theorem reducing $n$ variables in $k$ independent dimensions to $n-k$ dimensionless $\\Pi$ groups.',
      },
    ],
    formulas: [
      {
        nameFa: 'شاخص FORM و منحنی شکنندگی لرزه‌ای لوگ‌نرمال',
        nameEn: 'FORM Reliability Index & Lognormal Fragility Curve',
        latex: '\\beta_{\\text{HL}} = \\min_{g(\\mathbf{u})=0}\\|\\mathbf{u}\\|_2, \\qquad P(D \\ge DS \\mid IM) = \\Phi\\!\\left(\\frac{\\ln(IM/\\theta)}{\\beta_{\\text{tot}}}\\right)',
        symbolsFa: '$\\mathbf{u}^*$: نقطه طراحی؛ $\\theta$: میانه ظرفیت؛ $\\beta_{\\text{tot}}$: انحراف معیار لگاریتمی کل؛ $\\Phi$: توزیع تجمعی نرمال استاندارد.',
        symbolsEn: '$\\mathbf{u}^*$: design point; $\\theta$: median capacity; $\\beta_{\\text{tot}}$: lognormal dispersion.',
      },
      {
        nameFa: 'قوانین تشابه فرود برای مدل‌های هیدرولیکی (با مقیاس هندسی $\\lambda_L = L_m/L_p$)',
        nameEn: 'Froude Similitude Scaling Laws ($\\lambda_L = L_m / L_p$)',
        latex: '\\text{Fr} = \\frac{V}{\\sqrt{gL}} \\implies \\lambda_V = \\lambda_L^{1/2}, \\quad \\lambda_t = \\lambda_L^{1/2}, \\quad \\lambda_Q = \\lambda_L^{5/2}, \\quad \\lambda_F = \\lambda_\\rho\\,\\lambda_L^3',
        symbolsFa: '$\\lambda_L$: مقیاس طول؛ $\\lambda_V$: مقیاس سرعت؛ $\\lambda_Q$: مقیاس دبی حجمی؛ $\\lambda_F$: مقیاس نیرو.',
        symbolsEn: '$\\lambda_L$: length scale; $\\lambda_V$: velocity scale; $\\lambda_Q$: discharge scale; $\\lambda_F$: force scale.',
      },
    ],
    units: [
      { quantityFa: 'اعداد بی‌بعد ($\\text{Fr}, \\text{Re}, \\text{St}$)', quantityEn: 'Dimensionless Groups ($\\text{Fr}, \\text{Re}, \\text{St}$)', siUnit: 'بی‌بعد (1)', noteFa: 'مقیاس‌ناپذیر و مستقل از سیستم واحد', noteEn: 'Unit-system invariant ratios of physical forces' },
      { quantityFa: 'دبی مدل $Q_m$ و نمونه اصلی $Q_p$', quantityEn: 'Model $Q_m$ & Prototype $Q_p$ Discharge', siUnit: 'm³/s یا L/s', noteFa: 'در تشابه فرود $Q_m = Q_p \\cdot \\lambda_L^{5/2}$', noteEn: 'Froude scaling gives $Q_m = Q_p\\,\\lambda_L^{5/2}$' },
    ],
    workedExample: {
      titleFa: 'مثال (داده آموزشی فرضی): تحلیل ابعادی باکینگهام و مقیاس‌گذاری مدل هیدرولیکی سرریز سد با تشابه فرود',
      titleEn: 'Worked Example (Hypothetical): Buckingham Π & Froude Scaling for a Dam Spillway Model',
      givenFa: 'جریان روی سرریز یک سد بتنی به $n=5$ متغیر وابسته است: سرعت جریان $V$ ($LT^{-1}$)، طول مشخصه $L$ ($L$)، شتاب ثقل $g$ ($LT^{-2}$)، چگالی آب $\\rho$ ($ML^{-3}$) و ویسکوزیته دینامیکی $\\mu$ ($ML^{-1}T^{-1}$) (داده آموزشی فرضی). (الف) با قضیه پی باکینگهام تعداد و فرم گروه‌های بی‌بعد را تعیین کنید. (ب) برای مدل آزمایشگاهی با مقیاس هندسی $\\lambda_L = 1/25$ تحت تشابه فرود، اگر سیلاب طراحی نمونه اصلی $Q_p = 625\\,\\text{m}^3/\\text{s}$ باشد، دبی لازم در کانال آزمایشگاه $Q_m$ و نسبت سرعت $\\lambda_V$ چقدر است؟',
      givenEn: 'Spillway flow involves $n=5$ variables ($V, L, g, \\rho, \\mu$) across $k=3$ dimensions ($M,L,T$). (a) Find the Buckingham $\\Pi$ groups. (b) For a $\\lambda_L=1/25$ Froude-scaled physical model of a $Q_p=625\\,\\text{m}^3/\\text{s}$ design flood, compute $\\lambda_V$, $\\lambda_Q$, and lab discharge $Q_m$.',
      steps: [
        {
          fa: 'گام ۱ — شمارش گروه‌های بی‌بعد با قضیه پی باکینگهام ($n=5$ متغیر، $k=3$ بعد پایه $M, L, T$):',
          en: 'Step 1 — Count dimensionless groups ($n=5$ variables, $k=3$ base dimensions $M,L,T$):',
          latex: 'p = n - k = 5 - 3 = 2 \\implies \\Pi_1 = \\text{Fr} = \\frac{V}{\\sqrt{gL}}, \\qquad \\Pi_2 = \\text{Re} = \\frac{\\rho V L}{\\mu}',
        },
        {
          fa: 'گام ۲ — اعمال تشابه فرود ($\\text{Fr}_m = \\text{Fr}_p$ با $g_m = g_p$) برای مقیاس $\\lambda_L = 1/25$:',
          en: 'Step 2 — Apply Froude similarity ($\\text{Fr}_m=\\text{Fr}_p$, same $g$) with $\\lambda_L=1/25$:',
          latex: '\\lambda_V = \\lambda_L^{1/2} = \\left(\\frac{1}{25}\\right)^{1/2} = \\frac{1}{5} = 0.20, \\qquad \\lambda_Q = \\lambda_V\\,\\lambda_L^2 = \\lambda_L^{5/2} = \\frac{1}{25^{2.5}} = \\frac{1}{3125}',
        },
        {
          fa: 'گام ۳ — محاسبه دبی مورد نیاز در فلوم آزمایشگاه هیدرولیک:',
          en: 'Step 3 — Compute required laboratory flume discharge $Q_m$:',
          latex: 'Q_m = Q_p \\cdot \\lambda_Q = \\frac{625\\,\\text{m}^3/\\text{s}}{3125} = 0.20\\,\\text{m}^3/\\text{s} = 200\\,\\text{L/s}',
        },
      ],
      answerFa: 'دو عدد بی‌بعد حاکم عدد فرود ($\\text{Fr}$) و عدد رینولدز ($\\text{Re}$) هستند. در مقیاس $1:25$، نسبت سرعت $\\lambda_V = 1/5$، نسبت دبی $\\lambda_Q = 1/3125$ و دبی آزمایشگاهی دقیقاً $Q_m = 200\\,\\text{L/s}$ است.',
      answerEn: 'Two governing groups emerge ($\\text{Fr}$ and $\\text{Re}$). At $1:25$ scale, $\\lambda_V=1/5$, $\\lambda_Q=1/3125$, and required laboratory flow is $Q_m = 0.20\\,\\text{m}^3/\\text{s} = 200\\,\\text{L/s}$.',
    },
    diagramType: 'math_k_fem_buckingham',
    diagramCaptionFa: 'قضیه پی باکینگهام، مقیاس‌گذاری تشابه فرود مدل سرریز و پیوند آن با مدل‌سازی ریاضی و قابلیت اعتماد.',
    diagramCaptionEn: 'Buckingham $\\Pi$ dimensional reduction, Froude spillway scaling, and reliability modeling.',
    commonMistakesFa: [
      'تلاش برای برقراری همزمان تشابه دقیق فرود و رینولدز با همان سیال آب روی زمین (عملاً غیرممکن است زیرا $\\text{Fr}$ می‌خواهد $\\lambda_V = \\lambda_L^{1/2}$ و $\\text{Re}$ می‌خواهد $\\lambda_V = \\lambda_L^{-1}$؛ لذا باید نیروی غالب را انتخاب و اثر مقیاس را کنترل کرد).',
      'استفاده از فرمول ساده $\\beta = \\mu_M / \\sigma_M$ برای توابع حالت حدی غیرخطی یا توزیع‌های غیرنرمال بدون تبدیل هاسوفر–لیند (FORM) یا مونت‌کارلو.',
    ],
    commonMistakesEn: [
      'Attempting simultaneous exact Froude and Reynolds similarity using water on Earth (incompatible velocity scalings $\\lambda_L^{1/2}$ vs. $\\lambda_L^{-1}$).',
      'Applying linear mean-value $\\beta=\\mu_M/\\sigma_M$ directly to nonlinear or non-normal limit states instead of FORM or Monte Carlo.',
    ],
    practicalNotesFa: [
      'در تونل باد برج‌های بلند (fac11)، عدد استروهال $\\text{St} = f D / V$ برای پدیده ریزش گردابه (Vortex Shedding) تعیین‌کننده است تا فرکانس تحریک باد مدل و برج اصلی هم‌مقیاس بمانند.',
      'می‌توانید مقایسه احتمال شکست FORM با شبیه‌سازی تصادفی را در آزمایشگاه مونت‌کارلو ۱۲ (پایین صفحه) امتحان کنید.',
    ],
    practicalNotesEn: [
      'In tall-building wind tunnels (fac11), Strouhal number $\\text{St}=fD/V$ governs vortex-shedding frequency scaling.',
      'Compare analytical reliability indices against direct sampling in Monte Carlo Lab 12 below.',
    ],
    exercises: [
      {
        id: 'ex_k5_1',
        questionFa: 'منحنی شکنندگی لرزه‌ای یک پل بتنی برای سطح خرابی گسترده دارای میانه $\\theta = 0.60g$ و پراکندگی $\\beta_{\\text{tot}} = 0.40$ است (داده آموزشی فرضی). احتمال عبور از این سطح خرابی در زلزله با شتاب طیفی $IM = 0.60g$ و نیز در $IM = 0.60\\,e^{0.40} \\approx 0.895g$ چقدر است؟',
        questionEn: 'A bridge seismic fragility curve has median $\\theta=0.60g$ and dispersion $\\beta_{\\text{tot}}=0.40$. Find the exceedance probability at $IM=0.60g$ and at $IM=0.60e^{0.40}\\approx 0.895g$.',
        solutionFa: 'در $IM = \\theta = 0.60g$: $z = \\ln(1)/0.40 = 0 \\implies P = \\Phi(0) = 50.0\\%$. در $IM = \\theta e^{0.40}$: $z = 0.40/0.40 = +1.0 \\implies P = \\Phi(1.0) \\approx 84.13\\%$.',
        solutionEn: 'At $IM=\\theta$: $z=0\\implies P=50.0\\%$; at $IM=\\theta e^{0.40}$: $z=+1.0\\implies P=\\Phi(1)\\approx 84.13\\%$.',
        solutionLatex: 'P(IM=0.60g)=\\Phi(0)=50.0\\%, \\qquad P(IM=0.895g)=\\Phi(1)\\approx 84.13\\%',
      },
    ],
    summaryFa:
      'روش FORM و منحنی‌های شکنندگی، ایمنی سازه‌ها را در برابر عدم قطعیت‌های زلزله و بار کمی‌سازی می‌کنند و قضیه پی باکینگهام قوانین ریاضی دقیق مدل‌سازی آزمایشگاهی هیدرولیک و تونل باد را بنیان می‌گذارد.',
    summaryEn:
      'FORM reliability and seismic fragility quantify structural risk under uncertainty, while Buckingham $\\Pi$ dimensional analysis provides the exact scaling laws behind hydraulic and wind-tunnel experiments.',
    references: [
      'A. H-S. Ang & W. H. Tang, Probability Concepts in Engineering (2nd Ed., 2007) — Reliability & FORM Chapters',
      'Heidarzadeh et al., A Practical Approach to Advanced Mathematical Modelling in Civil Engineering (Oxford Univ. Press, 2025)',
      'TU Delft TeachBooks, Finite Elements & Modeling in Civil Engineering (Open Access)',
    ],
    academicExt: {
      lastReviewedDate: FAC12_LAST_REVIEW_DATE,
      standardDisclaimerFa: STD_DISCLAIMER_FA,
      standardDisclaimerEn: STD_DISCLAIMER_EN,
      interactiveSandboxType: 'math_civil_modeling_lab',
      interactiveSandboxDefaultTab: 'channel_modeling',
      beginnerOrientation: {
        whatAndWhyFa: 'چگونه قبل از ساخت یک سد میلیاردی یا برج فوق‌بلند، رفتار واقعی آن را روی مدل آزمایشگاهی کوچک و نیز احتمال آسیب آن در زلزله آینده را دقیق پیش‌بینی کنیم؟ با تحلیل ابعادی باکینگهام و قابلیت اعتماد!',
        whatAndWhyEn: 'Buckingham $\\Pi$ scaling and FORM fragility let engineers validate mega-dams and supertall towers before a single cubic meter of concrete is poured.',
        whatEngineerDoesFa: 'مقیاس سرعت، زمان و دبی مدل‌های آزمایشگاهی را طراحی می‌کند و منحنی شکنندگی لرزه‌ای سازه‌های حیاتی را می‌سازد.',
        whatEngineerDoesEn: 'Designs similitude ratios for flume/wind-tunnel models and builds seismic fragility curves for critical infrastructure.',
        humanProblemSolvedFa: 'جلوگیری از شکست فاجعه‌بار سدها، پل‌ها و برج‌ها در برابر سیلاب‌های بزرگ، بادهای تند و زمین‌لرزه‌های شدید.',
        humanProblemSolvedEn: 'Prevents catastrophic failure of dams, bridges, and tall buildings under extreme floods, wind, and earthquakes.',
        realProjectAppsFa: ['آزمایش مدل فیزیکی ۱:۲۵ سرریز سد بتنی در آزمایشگاه هیدرولیک', 'ارزیابی ریسک و شکنندگی لرزه‌ای پل‌های بزرگراهی برای مقاوم‌سازی'],
        realProjectAppsEn: ['1:25 dam spillway hydraulic flume testing', 'Seismic fragility assessment for highway bridge retrofit'],
        everydayExamplesFa: ['تست مدل کوچک خودرو در تونل باد برای اندازه‌گیری دقیق نیروی پسا پیش از تولید انبوه'],
        everydayExamplesEn: ['Testing a scale car model in a wind tunnel to predict full-scale aerodynamic drag'],
        foundationalTerms: [
          { termFa: 'تشابه دینامیکی (Dynamic Similitude)', termEn: 'Dynamic Similitude', defFa: 'برابری نسبت نیروهای غالب (مثل نسبت اینرسی به ثقل در عدد فرود) میان مدل کوچک آزمایشگاهی و سازه اصلی.', defEn: 'Equality of governing force ratios (such as Froude or Strouhal numbers) between scale model and prototype.' },
        ],
        mathPhysicsPrereqsFa: ['تحلیل ابعادی SI و جبر خطی', 'توزیع نرمال/لوگ‌نرمال و شاخص قابلیت اعتماد β'],
        mathPhysicsPrereqsEn: ['Dimensional analysis & linear algebra', 'Normal/lognormal distributions & reliability index β'],
        civilBranchesConnectionFa: 'پل مستقیم میان دانشکده ریاضیات و ارزیابی شکنندگی لرزه‌ای (fac07) و مهندسی باد برج‌های بلند (fac11).',
        civilBranchesConnectionEn: 'Bridges mathematics directly to seismic fragility/retrofit (fac07) and tall-building wind engineering (fac11).',
        toolsAndSoftwareFa: ['آزمایشگاه مونت‌کارلو ۱۲ (اینجا)', 'Python/SciPy برای FORM و برازش منحنی شکنندگی'],
        toolsAndSoftwareEn: ['Monte Carlo Lab 12 (below)', 'Python/SciPy for FORM & fragility fitting'],
        lessonRoadmapFa: ['۱. فضای نرمال استاندارد و FORM', '۲. منحنی شکنندگی لرزه‌ای', '۳. قضیه پی باکینگهام', '۴. مثال کامل مدل ۱:۲۵ سرریز سد'],
        lessonRoadmapEn: ['1. Standard normal space & FORM', '2. Seismic fragility curves', '3. Buckingham Π theorem', '4. 1:25 dam spillway model example'],
        readinessQuestions: [
          {
            id: 'rq_k5_1',
            qFa: 'در یک مدل فیزیکی سرریز سد با تشابه فرود و مقیاس طول $\\lambda_L = 1/25$، نسبت سرعت آب در مدل به سرعت در سد اصلی ($\\lambda_V$) چقدر است؟',
            qEn: 'In a Froude-scaled spillway model with length scale $\\lambda_L = 1/25$, what is the velocity scale $\\lambda_V$?',
            optionsFa: ['1/25', '1/5', '1/625', '1/3125'],
            optionsEn: ['1/25', '1/5', '1/625', '1/3125'],
            correctIndex: 1,
            explanationFa: 'در تشابه فرود ($\\text{Fr} = V/\\sqrt{gL}$ با ثقل یکسان)، مقیاس سرعت برابر $\\lambda_V = \\sqrt{\\lambda_L} = \\sqrt{1/25} = 1/5$ است.',
            explanationEn: 'Froude similarity yields $\\lambda_V = \\sqrt{\\lambda_L} = \\sqrt{1/25} = 1/5$.',
          },
        ],
      },
      bibliographyIds: ['bib_ang_tang_2e', 'bib_heidarzadeh_2025', 'bib_tudelft_fem'],
      crossFacultyLinks: [
        { facultyId: 'fac07', lessonId: 'f7_retrofit', labelFa: 'ارزیابی آسیب‌پذیری و شکنندگی لرزه‌ای', labelEn: 'Seismic Vulnerability & Fragility', relationFa: 'کاربرد منحنی‌های شکنندگی لوگ‌نرمال و FORM در ارزیابی بهسازی لرزه‌ای', relationEn: 'Lognormal fragility curves and FORM reliability in seismic retrofit evaluation', direction: 'application' },
        { facultyId: 'fac11', lessonId: 'f11_tall', labelFa: 'مدل‌سازی تونل باد و سازه‌های بلند', labelEn: 'Wind-Tunnel Modeling for Tall Buildings', relationFa: 'کاربرد تحلیل ابعادی باکینگهام و اعداد بی‌بعد در آزمایش‌های تونل باد', relationEn: 'Buckingham Π dimensional analysis and Strouhal scaling in tall-building wind tunnels', direction: 'application' },
      ],
      flashcards: [
        { id: 'fc_k5_1', category: 'formula', frontFa: 'در تشابه فرود با مقیاس طول $\\lambda_L$، مقیاس سرعت $\\lambda_V$ و مقیاس دبی $\\lambda_Q$ چیست؟', frontEn: 'Under Froude similarity with length scale $\\lambda_L$, what are $\\lambda_V$ and $\\lambda_Q$?', backFa: '$\\lambda_V = \\lambda_L^{1/2}$ و $\\lambda_Q = \\lambda_V \\lambda_L^2 = \\lambda_L^{5/2}$.', backEn: '$\\lambda_V = \\lambda_L^{1/2}$ and $\\lambda_Q = \\lambda_V \\lambda_L^2 = \\lambda_L^{5/2}$.' },
      ],
    },
  },
};
