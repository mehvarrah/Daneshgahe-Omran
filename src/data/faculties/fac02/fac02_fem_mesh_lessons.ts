/**
 * Phase 11 Academic Lessons for Faculty 2 (Structural Analysis — CE-200)
 * Group M (SA-410, Topics 137–148): Finite Element Method Fundamentals, Shape Functions & Mesh Convergence
 * Group N (SA-412, Topics 149–160): Engineering Software Workflows (ETABS, SAP2000, STAAD, Robot, OpenSees, ABAQUS/ANSYS), Diagnostics & Verification
 * Virtual Lab #21: FemSoftwareLab + frame_2d
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC02_LAST_SCIENTIFIC_REVIEW } from './fac02_core_curriculum';

export const FAC02_FEM_MESH_LESSONS: Record<string, StandardUniversityLesson> = {
  f2_fem_basics: {
    subtopicId: 'f2_fem_basics',
    facultyId: 'fac02',
    code: 'SA-410',
    titleFa: 'مبانی روش اجزای محدود (FEM): گسسته‌سازی، توابع شکل و همگرایی مش (گروه م)',
    titleEn: 'Finite Element Method Basics: Discretization, Shape Functions & Mesh Convergence (SA-410)',
    prerequisitesFa: [
      'تحلیل ماتریسی و روش سختی مستقیم ($[K]\\{d\\}=\\{F\\}$) برای میله، خرپا و قاب (SA-301)',
      'اصول کار مجازی و کمینه انرژی پتانسیل کل $\\Pi = U - W$ (SA-205)',
      'حساب دیفرانسیل، انتگرال معین و حل دستگاه‌های خطی متقارن',
    ],
    prerequisitesEn: [
      'Matrix stiffness assembly ($[K]\\{d\\}=\\{F\\}$) for bar, truss, and frame members (SA-301)',
      'Principle of Virtual Work and Minimum Total Potential Energy $\\Pi = U - W$ (SA-205)',
      'Integral calculus and symmetric linear algebraic solvers',
    ],
    learningObjectivesFa: [
      'درک ایده محوری FEM به‌عنوان بسط قطعه‌ای روش ریلی–ریتز و کمینه‌سازی پتانسیل $\\delta\\Pi = 0$ (مباحث ۱۳۷–۱۳۸)',
      'ساخت و ارزیابی توابع شکل خطی $C^0$ برای المان میله و توابع شکل مکعبی هرمیت $C^1$ برای المان تیر (مبحث ۱۳۹)',
      'استخراج ماتریس سختی $[k]^{(e)} = \\int_V [B]^T [D] [B]\\,dV$ و بردار بار گره‌ای سازگار $[f]^{(e)} = \\int [N]^T q\\,dx$ (مباحث ۱۴۰–۱۴۲)',
      'اجرای مطالعه همگرایی مش ($h$-refinement)، تفسیر پرش تنش بین‌المانی و خطاهای مدل‌سازی نظیر قفل‌شدگی برشی (مباحث ۱۴۳–۱۴۸)',
    ],
    learningObjectivesEn: [
      'Formulate the variational core of FEM as piecewise Rayleigh–Ritz minimization of total potential energy $\\Pi$ (Topics 137–138)',
      'Derive and evaluate $C^0$ linear bar shape functions and $C^1$ cubic Hermite Euler–Bernoulli beam shape functions (Topic 139)',
      'Integrate element stiffness $[k]^{(e)} = \\int_V [B]^T[D][B]\\,dV$ and work-equivalent consistent nodal load vectors (Topics 140–142)',
      'Conduct systematic $h$-refinement mesh convergence checks, interpret inter-element stress jumps, and detect shear locking (Topics 143–148)',
    ],
    introductionFa:
      'وقتی هندسه یک سد بتنی، دال سوراخ‌دار، اتصال ورق فولادی یا خرپای غیرمنشوری پیچیده باشد، یافتن حل بسته (Closed-Form) معادلات دیفرانسیل ناممکن می‌شود. روش اجزای محدود (FEM) به‌جای جست‌وجوی یک تابع پیچیده برای کل سازه، دامنه پیوسته را به تعداد زیادی زیرناحیه ساده یا «المان» می‌شکند و درون هر المان، میدان تغییرمکان را با چندجمله‌ای‌های ساده (توابع شکل) تقریب می‌زند. حاصل، تبدیل معادله دیفرانسیل بی‌نهایت‌بُعدی به یک دستگاه جبری آشنا و قابل‌حل در رایانه است: $[K]\\{d\\}=\\{F\\}$.',
    introductionEn:
      'Exact closed-form solutions of continuum elasticity PDEs rarely exist for irregular slabs, perforated shear walls, bolted steel gussets, or tapered bridges. The Finite Element Method (FEM) overcomes this by subdividing a continuous domain into discrete finite elements connected at nodes, approximating displacements piecewise via simple polynomial shape functions, and transforming differential equilibrium into the algebraic matrix equation $[K]\\{d\\}=\\{F\\}$.',
    conceptualExplanationFa: [
      '۱) ایده اصلی FEM و گسسته‌سازی (مباحث ۱۳۷–۱۳۸): در روش سختی ماتریسی (SA-301) هر تیر یا ستون یک عضو منشوری کامل بود؛ اما در FEM خود عضو یا جسم پیوسته را به $N$ المان کوچک‌تر تقسیم می‌کنیم (Mesh). درون هر المان، تغییرمکان با چندجمله‌ای ساده تقریب زده می‌شود و با اعمال شرط کمینه انرژی پتانسیل کل ($\\delta\\Pi = 0$) یا شکل ضعیف گالرکین، ماتریس سختی $[k]^{(e)}$ ساخته می‌شود.',
      '۲) توابع شکل و پیوستگی $C^0$ در برابر $C^1$ (مبحث ۱۳۹): برای المان میله محوری یا خرپا، فقط خود تغییرمکان $u(x)$ در گره‌ها باید پیوسته باشد ($C^0$)؛ پس دو تابع شکل خطی $N_1(\\xi)=1-\\xi$ و $N_2(\\xi)=\\xi$ کفایت می‌کنند. اما در تیر اویلر–برنولی چون انرژی خمش به مشتق دوم $v\'\'(x)$ وابسته است، هم خیز $v$ و هم شیب $\\theta=v\'$ باید در مرز گره‌ها پیوسته باشند ($C^1$)؛ بنابراین از ۴ چندجمله‌ای مکعبی هرمیت $H_1(\\xi)..H_4(\\xi)$ استفاده می‌شود.',
      '۳) استخراج $[k]^{(e)}$، شرایط مرزی و بار سازگار (مباحث ۱۴۰–۱۴۲): با تعریف ماتریس کرنش–تغییرمکان $[B] = \\mathcal{L}[N]$، ماتریس سختی عضو از انتگرال انرژی $[k]^{(e)} = \\int_V [B]^T [D] [B]\\,dV$ به‌دست می‌آید (در نرم‌افزارهای پیوسته به‌جای انتگرال تحلیلی از نقاط انتگرال‌گیری عددی گوس استفاده می‌شود). همچنین بار گسترده $w(x)$ از طریق کار مجازی $\\{f\\}^{(e)} = \\int_0^h [N]^T w(x)\\,dx$ به نیروهای گره‌ای و لنگرهای گیرداری معادل (Consistent Loads) تبدیل می‌شود.',
      '۴) انتخاب المان (مبحث ۱۴۱): المان خرپا/میله فقط $EA$ و نیروی محوری دارد؛ المان تیر و قاب دارای خمش، برش و دوران است؛ و المان‌های پوسته (Shell) یا ورق (Plate) برای دال‌ها، دیوارهای برشی و ورق‌های اتصال سه‌بعدی به‌کار می‌روند. انتخاب المان نامناسب (مثلاً المان خرپایی برای تیر خمشی بدون تکیه‌گاه میانی) منجر به مکانیسم یا خطای شدید سختی می‌شود.',
      '۵) همگرایی مش، کران پایین انرژی و قفل‌شدگی (مباحث ۱۴۳–۱۴۷): در FEM جابه‌جایی‌مبنا (Displacement-Based)، مدل با محدود کردن تغییرمکان به چندجمله‌ای‌های ساده همیشه کمی «سخت‌تر» از واقعیت است؛ لذا انرژی کرنشی عددی همواره کران پایین مقدار دقیق است ($U_{\\text{FEM}} \\le U_{\\text{exact}}$) و با ریز کردن مش ($h$-refinement) به‌صورت یکنوا از پایین به جواب دقیق همگرا می‌شود. با این حال، در المان‌های خطی تحت خمش خالص، کرنش برشی مصنوعی می‌تواند باعث «قفل‌شدگی برشی» (Shear Locking) و سفتی غیرواقعی شود که با المان‌های درجه بالاتر یا انتگرال‌گیری کاهشی درمان می‌گردد.',
      '۶) تفسیر تنش، خطاهای عددی و کنترل مستقل (مباحث ۱۴۶–۱۴۸): چون در المان خطی $u(x)$ خطی است، کرنش و تنش $\\sigma = E u\'(x)$ درون هر المان ثابت به‌دست می‌آید و روی مرز گره‌ها «پرش پله‌ای» (Stress Jump) دارد! از این‌رو تنش‌ها در نقاط گوس داخلی المان دقیق‌ترند و با میانگین‌گیری گره‌ای (Nodal Averaging) هموار می‌شوند. مهندس هرگز نباید بدون کنترل همگرایی مش، تعادل واکنش‌ها و بررسی حل تحلیلی ساده، خروجی رنگی تنش FEM را بپذیرد.',
    ],
    conceptualExplanationEn: [
      '1) Variational Core & Discretization (Topics 137–138): Whereas frame matrix analysis treats each full member as an exact analytic element, FEM partitions complex continua and non-prismatic bodies into meshes of $N$ simple sub-elements and minimizes total potential energy $\\Pi = U - W$ over piecewise polynomial approximations.',
      '2) Shape Functions & Continuity ($C^0$ vs $C^1$, Topic 139): Axial bar elements only enforce displacement continuity ($C^0$), satisfied by linear functions $N_1(\\xi)=1-\\xi, N_2(\\xi)=\\xi$. Euler–Bernoulli beams involve second derivatives $v\'\'(x)$ in curvature energy, requiring both displacement and slope continuity ($C^1$) via four cubic Hermite polynomials $H_1..H_4$.',
      '3) Stiffness Integration, BCs & Consistent Loads (Topics 140–142): Strain operator $[B] = \\mathcal{L}[N]$ produces $[k]^{(e)} = \\int_V [B]^T[D][B]\\,dV$ (typically evaluated via Gauss quadrature in 2D/3D). Essential boundary conditions restrain primary nodal DOFs directly, while distributed pressures map to consistent nodal forces and fixed-end moments via $\\{f\\}^{(e)} = \\int [N]^T w\\,dx$.',
      '4) Element Library Selection (Topic 141): Choosing between truss/bar (axial only), beam/frame ($v, \\theta$ bending + axial), membrane/plate/shell (walls, slabs, gussets), and 3D continuum solids dictates which deformation modes are captured accurately.',
      '5) Mesh Convergence, Lower-Bound Stiffness & Locking (Topics 143–147): Conforming displacement-based FEM imposes kinematic constraints, making coarse meshes artificially stiffer ($U_{\\text{FEM}} \\le U_{\\text{exact}}$) and guaranteeing monotonic convergence under $h$-refinement ($h \\to 0$) or $p$-refinement (higher polynomial order). Conversely, low-order elements under bending can suffer parasitic shear locking or excessive aspect-ratio distortion.',
      '6) Post-Processing Stress Jumps & Independent Verification (Topics 146–148): Because displacement derivatives drop one polynomial order, linear bars yield piecewise-constant element stresses with jumps across nodes, and raw Hermite beam curvature $EI v_h\'\'$ lags exact distributed-load moments unless fixed-end adjustments are recovered. Always verify equilibrium sums, mesh independence, and simple hand benchmarks.',
    ],
    definitions: [
      {
        termFa: 'گسسته‌سازی و مش‌بندی (Discretization & Mesh)',
        termEn: 'Discretization & Mesh Refinement',
        defFa: 'تقسیم هندسه پیوسته به $N$ المان با اندازه مشخصه $h$ و گره‌های مشترک؛ ریز کردن مش با کوچک‌سازی $h$ را $h$-refinement و افزایش درجه چندجمله‌ای را $p$-refinement می‌نامند.',
        defEn: 'Partitioning a continuous domain into $N$ elements of characteristic size $h$; shrinking $h$ is $h$-refinement, raising polynomial order is $p$-refinement.',
      },
      {
        termFa: 'توابع شکل (Shape Functions $[N]$)',
        termEn: 'Interpolation Shape Functions $[N]$',
        defFa: 'چندجمله‌ای‌هایی در مختصات محلی $\\xi \\in [0,1]$ که تغییرمکان درون المان را بین مقادیر گره‌ای درون‌یابی می‌کنند و شرط دلتای کرونکر را برآورده می‌سازند ($N_i(\\xi_j)=\\delta_{ij}$).',
        defEn: 'Local interpolation polynomials satisfying Kronecker-delta property ($N_i(\\xi_j)=\\delta_{ij}$) that map nodal DOFs to continuous element fields.',
      },
      {
        termFa: 'پرش تنش بین‌المانی و نقاط گوس',
        termEn: 'Inter-Element Stress Jumps & Gauss Points',
        defFa: 'از آنجا که تنش مشتق میدان تغییرمکان است، در المان‌های $C^0$ پیوستگی تنش روی مرز المان‌ها برقرار نیست و مقدار دقیق‌تر در نقاط انتگرال‌گیری گوس درون المان رخ می‌دهد.',
        defEn: 'Since stress depends on displacement gradients, $C^0$ elements exhibit discontinuous stress steps across boundaries; optimal accuracy occurs at interior Gauss points.',
      },
      {
        termFa: 'قفل‌شدگی برشی (Shear Locking)',
        termEn: 'Shear Locking',
        defFa: 'سفت شدن کاذب المان‌های چهارضلعی خطی دوخطی یا المان‌های تیر تیموشنکوی خطی هنگام خمش خالص به‌دلیل ناتوانی تابع شکل خطی در مدل‌سازی انحنای خالص بدون کرنش برشی مزاحم.',
        defEn: 'Artificial over-stiffening of low-order bilinear or shear-deformable elements in pure bending due to spurious parasitic shear strain modes.',
      },
    ],
    formulas: [
      {
        nameFa: 'ماتریس سختی المان، ماتریس کرنش $[B]$ و بار گره‌ای سازگار',
        nameEn: 'General FEM Element Stiffness & Work-Equivalent Nodal Force',
        latex: '[k]^{(e)} = \\int_{V^{(e)}} [B]^T [D] [B]\\,dV, \\qquad [f]^{(e)} = \\int_{L^{(e)}} [N]^T q(x)\\,dx',
        symbolsFa: '$[N]$: ماتریس توابع شکل؛ $[B] = \\partial [N]$: ماتریس کرنش–تغییرمکان؛ $[D]$: ماتریس ساختاری مصالح (مدول کشسانی).',
        symbolsEn: '$[N]$: shape function matrix; $[B]$: strain-displacement matrix; $[D]$: constitutive elasticity matrix.',
      },
      {
        nameFa: 'توابع شکل خطی میله ($C^0$) و مکعبی هرمیت تیر ($C^1$) روی $\\xi = x/h \\in [0,1]$',
        nameEn: 'Linear Bar ($C^0$) & Cubic Hermite Beam ($C^1$) Shape Functions',
        latex: 'N_1=1-\\xi,\\; N_2=\\xi; \\qquad H_1=1-3\\xi^2+2\\xi^3,\\; H_2=h(\\xi-2\\xi^2+\\xi^3),\\; H_3=3\\xi^2-2\\xi^3,\\; H_4=h(-\\xi^2+\\xi^3)',
        symbolsFa: '$h$: طول هر المان ($L/N$)؛ تغییرمکان عرضی $v(\\xi) = H_1 v_1 + H_2 \\theta_1 + H_3 v_2 + H_4 \\theta_2$.',
        symbolsEn: '$h$: element length $L/N$; transverse deflection $v(\\xi) = H_1 v_1 + H_2\\theta_1 + H_3 v_2 + H_4\\theta_2$.',
      },
      {
        nameFa: 'کران پایین انرژی پتانسیل و نرخ همگرایی مش در $h$-Refinement',
        nameEn: 'Strain Energy Lower Bound & Convergence Error Order',
        latex: 'U_{\\text{FEM}}(N) \\le U_{\\text{exact}}, \\qquad \\|u - u_h\\|_{L^2} = \\mathcal{O}(h^{p+1}), \\qquad \\|\\sigma - \\sigma_h\\| = \\mathcal{O}(h^{p})',
        symbolsFa: '$p$: درجه چندجمله‌ای تابع شکل؛ برای میله خطی ($p=1$) خطای انرژی و تنش به‌ترتیب با $O(h^2)$ و $O(h)$ کاهش می‌یابند.',
        symbolsEn: '$p$: polynomial degree; for linear bars ($p=1$), displacement/energy errors decay as $O(h^2)$ while stress error decays as $O(h)$.',
      },
    ],
    units: [
      { quantityFa: 'طول المان ($h = L/N$)', quantityEn: 'Element Mesh Size', siUnit: 'm', noteFa: 'هرچه $h$ کوچک‌تر شود تعداد درجات آزادی افزایش و خطای گسسته‌سازی کاهش می‌یابد', noteEn: 'Smaller $h$ increases DOF count and reduces discretization error' },
      { quantityFa: 'مختصه طبیعی المان ($\\xi$)', quantityEn: 'Normalized Local Coord.', siUnit: 'dimensionless', noteFa: 'در بازه [0, 1] یا [-1, 1] برای انتگرال‌گیری استاندارد گوس تعریف می‌شود', noteEn: 'Dimensionless local domain [0,1] or [-1,1] for quadrature' },
      { quantityFa: 'انرژی کرنشی کل ($U$)', quantityEn: 'Total Strain Energy', siUnit: 'J (N·m)', noteFa: 'در یک مدل kN–m مقدار انرژی 1 kN·m برابر 1000 J است', noteEn: '1 kN·m equals 1000 J in energy convergence checks' },
    ],
    workedExample: {
      titleFa: 'تحلیل میله کششی با بار گسترده یکنواخت توسط ۴ المان خطی و مقایسه با حل دقیق (آزمایشگاه ۲۱الف)',
      titleEn: '4-Element Linear Bar FEM Under Uniform Axial Body Load Checked Against Exact Theory (Lab #21A)',
      givenFa: 'یک میله فولادی به طول $L = 6\\;\\text{m}$، مدول $E = 200\\;\\text{GPa}$ و سطح مقطع $A = 40\\;\\text{cm}^2$ در $x=0$ گیردار و تحت بار محوری گسترده $q_0 = 20\\;\\text{kN/m}$ در راستای $+x$ است. میله را به $N = 4$ المان مساوی ($h = 1.5\\;\\text{m}$) تقسیم کنید.',
      givenEn: 'A steel bar ($L=6\\;\\text{m}, E=200\\;\\text{GPa}, A=40\\;\\text{cm}^2$), fixed at $x=0$, carries uniform axial body load $q_0 = 20\\;\\text{kN/m}$. Discretize into $N=4$ uniform linear elements ($h = 1.5\\;\\text{m}$).',
      steps: [
        {
          fa: 'گام ۱: محاسبه سختی محوری المان $k_e = EA/h$ و بار گره‌ای سازگار هر المان ($f_1 = f_2 = q_0 h / 2$):',
          en: 'Step 1: Compute element stiffness $k_e = EA/h$ and consistent nodal body forces:',
          latex: 'EA = (2\\times 10^8)(0.004) = 8\\times 10^5\\;\\text{kN} \\implies k_e = \\frac{8\\times 10^5}{1.5} = 533333.3\\;\\text{kN/m},\\quad f_1=f_2=\\frac{20(1.5)}{2}=15\\;\\text{kN}',
        },
        {
          fa: 'گام ۲: مونتاژ بردار بار گره‌های آزاد $1..4$ ($\{F\}=[30, 30, 30, 15]^T\\;\\text{kN}$) و حل دستگاه سه قطری:',
          en: 'Step 2: Assemble reduced global load vector and solve tridiagonal system:',
          latex: 'u_1=0.1969\\;\\text{mm},\\; u_2=0.3375\\;\\text{mm},\\; u_3=0.4219\\;\\text{mm},\\; u_4=0.4500\\;\\text{mm} = u_{\\text{exact}}(L)!',
        },
        {
          fa: 'گام ۳: محاسبه تنش ثابت المان اول ($e=1$) و انرژی کرنشی در برابر مقادیر تحلیلی دقیق:',
          en: 'Step 3: Recover piecewise-constant Element-1 stress and strain energy vs exact limits:',
          latex: '\\sigma^{(1)}_{\\text{FEM}} = E\\frac{u_1-0}{1.5} = 26.25\\;\\text{MPa}\\;\\;(\\text{vs }\\sigma_{\\text{exact}}(0)=30.00\\;\\text{MPa}),\\qquad U_{\\text{FEM}} = 17.719\\;\\text{J} \\le U_{\\text{exact}} = 18.00\\;\\text{J}',
        },
      ],
      answerFa: 'اگرچه تغییرمکان‌های گره‌ای در بار یکنواخت دقیقاً روی سهمی تحلیلی می‌افتند ($u_4 = 0.450\\;\\text{mm}$)، تنش المان پایه $26.25\\;\\text{MPa}$ برابر تنش وسط المان اول ($x=0.75\\;\\text{m}$) است و انرژی کرنشی FEM ($17.719\\;\\text{J}$) با خطای $1.56\\%$ از پایین به $18.00\\;\\text{J}$ همگرا می‌شود.',
      answerEn: 'Nodal displacements match exact parabola values ($u_4=0.450\\;\\text{mm}$), while Element-1 constant stress equals $26.25\\;\\text{MPa}$ (midpoint value, $-12.5\\%$ vs root $30.00\\;\\text{MPa}$) and strain energy $17.719\\;\\text{J}$ converges from below toward $18.00\\;\\text{J}$ ($1.56\\%$ error).',
    },
    diagramType: 'struct_fem_mesh_conv',
    diagramCaptionFa: 'توابع شکل مکعبی هرمیت در مش تیر و کاهش خطای همگرایی مش (h-refinement) با افزایش تعداد المان‌ها از ۱ به ۲۰.',
    diagramCaptionEn: 'Hermite cubic beam shape functions on an N-element mesh alongside monotonic h-refinement error decay.',
    visualFigures: [
      {
        src: '/images/lessons/geo_software_fem_mesh.webp',
        titleFa: 'گسسته‌سازی پیوسته و تراکم مش در نواحی تمرکز تنش',
        titleEn: 'Continuum Mesh Discretization & Local Refinement Around Stress Concentrations',
        captionFa: 'در نواحی با گرادیان شدید تنش (کنار تکیه‌گاه‌ها، بازشوها و محل بار متمرکز)، کوچک‌سازی اندازه المان h همگرایی سریع‌تر ایجاد می‌کند.',
        captionEn: 'Refining element size h near supports, openings, and concentrated loads captures steep stress gradients efficiently.',
        kind: 'cross_section',
      },
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'رفتار خمشی تیر آزمایشگاهی و تطبیق با مدل المان هرمیت',
        titleEn: 'Laboratory Flexural Beam Deflection & Hermite Element Calibration',
        captionFa: 'مقایسه خط کشسان پیوسته با چندجمله‌ای‌های تکه‌ای هرمیت در آزمایشگاه ۲۱ب به‌وضوح اثر بار سازگار و متمرکز را نشان می‌دهد.',
        captionEn: 'Comparing continuous elastic deflection against piecewise Hermite curves highlights consistent vs lumped load accuracy.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'قضاوت روی همگرایی مش فقط با دیدن نمودار جابه‌جایی! جابه‌جایی با نرخ $O(h^2)$ خیلی سریع همگرا می‌شود، اما تنش و لنگر مشتق آن هستند و برای همگرایی به مش بسیار ریزتر نیاز دارند.',
      'تبدیل بار گسترده به بار گره‌ای ساده (Lumped) بدون اعمال لنگرهای گیرداری سازگار در مش‌های درشت که باعث خطای شدید خیز (مثلاً $33.3\\%$ برای $N=1$ در تیر طره‌ای) می‌شود.',
      'تفسیر تنش پله‌ای المان اول روی گره تکیه‌گاه به‌عنوان تنش واقعی ریشه بدون برون‌یابی یا ریز کردن مش.',
    ],
    commonMistakesEn: [
      'Judging mesh adequacy solely from displacement convergence—stresses and curvatures converge slower than deflections and require finer refinement.',
      'Omitting consistent fixed-end moments when lumping distributed beam loads onto coarse meshes (causing +33.3% tip deflection error on a 1-element cantilever).',
      'Reading centroidal/constant element stress directly as peak boundary stress at a fixed root without refinement or extrapolation.',
    ],
    practicalNotesFa: [
      'همواره مطالعه استقلال از مش (Mesh Independence Study) انجام دهید: مش را دو برابر ریزتر کنید ($h \\to h/2$) تا زمانی که تغییر تنش یا خیز بحرانی کمتر از $2\\%$ شود.',
      'در آزمایشگاه ۲۱ب زیر همین درس، تفاوت چشمگیر «بار سازگار هرمیت» در برابر «بار متمرکز گره‌ای» و بازیابی دقیق لنگر در `solveFrame2D` را زنده آزمایش کنید.',
    ],
    practicalNotesEn: [
      'Always conduct a 2-step mesh-independence study ($h \\to h/2$): stop refining only when peak stresses/moments stabilize within <2%.',
      'Use Lab #21B below to toggle Consistent Hermite vs Lumped Nodal loading and compare raw $EIv_h\'\'$ recovery against exact Frame2D end forces.',
    ],
    exercises: [
      {
        id: 'ex_fem_1',
        questionFa: 'چرا در المان میله خطی ($N_1=1-\\xi, N_2=\\xi$) تنش درون هر المان ثابت است و برای مدل‌سازی تیر خمشی قابل استفاده نیست؟',
        questionEn: 'Why does a linear bar element produce constant axial stress and fail $C^1$ Euler–Bernoulli beam continuity?',
        solutionFa: 'زیرا مشتق اول تابع خطی ثابت است ($\\varepsilon = du/dx = \\text{const}$)؛ در حالی که انرژی خمش تیر شامل مشتق دوم $v\'\'(x)$ است و اگر فقط پیوستگی $C^0$ برقرار باشد، شیب در گره‌ها شکسته و انحنا بی‌نهایت می‌شود.',
        solutionEn: 'First derivatives of linear polynomials are constant ($\\varepsilon=u\'$). Beam bending requires continuous slopes $\\theta=v\'$ ($C^1$ continuity) so curvature $v\'\'$ stays finite across inter-element nodes.',
        solutionLatex: 'u(\\xi)=N_1 u_1 + N_2 u_2 \\implies \\sigma = E\\frac{u_2-u_1}{h} = \\text{const}',
      },
      {
        id: 'ex_fem_2',
        questionFa: 'در یک تیر طره‌ای به طول $L=6\\;\\text{m}$ با $w_0=12\\;\\text{kN/m}$ که به $N=2$ المان هرمیت با بار سازگار تقسیم شده، خیز نوک و لنگر خمشی خام $EI v_h\'\'$ پای تکیه‌گاه چند می‌شود؟',
        questionEn: 'For a 6 m cantilever under $12\\;\\text{kN/m}$ modeled with $N=2$ consistent Hermite elements, find tip deflection error and raw root curvature moment $EI v_h\'\'$.',
        solutionFa: 'با بار سازگار هرمیت خیز گره‌ای دقیق است (خطای $0\\%$، $116.27\\;\\text{mm}$). اما لنگر خمشی خام بدون تفریق لنگر گیرداری $w_0 h^2/12$ برابر $216 - 12(3)^2/12 = 207.00\\;\\text{kN}\\cdot\\text{m}$ ($4.17\\%$ خطا) است.',
        solutionEn: 'Consistent nodal loads give exact tip deflection ($0\\%$ error, $116.27\\;\\text{mm}$). Unadjusted curvature $EIv_h\'\'$ lags exact $216$ by $w_0 h^2/12 = 9$, giving $207.00\\;\\text{kN}\\cdot\\text{m}$ ($4.17\\%$ error).',
        solutionLatex: 'M_{\\text{raw}} = \\frac{w_0 L^2}{2} - \\frac{w_0 (L/2)^2}{12} = 216 - 9 = 207.00\\;\\text{kN}\\cdot\\text{m}',
      },
    ],
    summaryFa:
      'روش اجزای محدود با شکستن سازه به المان‌های دارای توابع شکل ساده ($C^0$ برای میله و $C^1$ هرمیت برای تیر)، انتگرال‌گیری $[k]^{(e)}=\\int B^T D B\\,dV$ و مونتاژ سراسری عمل می‌کند. در مدل‌های جابه‌جایی‌مبنا انرژی کرنشی همواره کران پایین پاسخ دقیق است و همگرایی مش باید هم برای تغییرمکان و هم برای تنش/لنگر کنترل شود.',
    summaryEn:
      'FEM converts continuous structural PDEs into $[K]\\{d\\}=\\{F\\}$ via piecewise shape functions ($C^0$ linear bars, $C^1$ Hermite beams) and energy minimization. Displacement FEM provides a stiff lower-bound strain energy that converges monotonically under $h$-refinement, requiring explicit stress/moment convergence checks.',
    references: [
      'Bathe, K.-J. (2014). Finite Element Procedures (2nd Ed.), Prentice Hall.',
      'Cook, R. D., Malkus, D. S., Plesha, M. E., & Witt, R. J. (2001). Concepts and Applications of Finite Element Analysis (4th Ed.), Wiley.',
      'Zienkiewicz, O. C., Taylor, R. L., & Zhu, J. Z. (2013). The Finite Element Method: Its Basis and Fundamentals (7th Ed.), Butterworth-Heinemann.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: FAC02_LAST_SCIENTIFIC_REVIEW,
      standardDisclaimerFa:
        'ماژول FEM آموزشی با المان‌های یک‌بعدی میله و تیر اویلر–برنولی؛ مدل‌های پیوسته دو/سه‌بعدی نیازمند المان‌های پوسته/حجمی و مطالعه همگرایی اختصاصی در پروژه‌های واقعی هستند.',
      standardDisclaimerEn:
        'Educational 1D bar and Euler–Bernoulli Hermite beam FEM sandbox; real continuum projects require 2D/3D shell/solid convergence studies and licensed engineering review.',
      interactiveSandboxType: 'fem_software_lab',
      interactiveSandboxDefaultTab: 'fem_bar_shapes',
      beginnerOrientation: {
        whatAndWhyFa:
          'وقتی تیر خمیده می‌شود یا یک صفحه فولادی شکل پیچیده دارد، حل یک فرمول واحد برای تمام جسم سخت است. FEM مثل ساختن یک منحنی یا مجسمه با آجرهای کوچکِ قابل محاسبه است.',
        whatAndWhyEn:
          'When geometry or loading is too irregular for one closed-form equation, FEM divides the structure into small computable elements stitched at shared nodes.',
        whatEngineerDoesFa:
          'مهندس نوع المان (خرپا، تیر، پوسته یا سالید)، تراکم مش در نقاط حساس و بارهای سازگار را تعریف می‌کند و سپس همگرایی پاسخ و تعادل نیروها را ممیزی می‌نماید.',
        whatEngineerDoesEn:
          'Structural engineers select appropriate element types, refine meshes around stress gradients, apply consistent BCs, and audit mesh convergence.',
        humanProblemSolvedFa:
          'پیش‌بینی دقیق تمرکز تنش کنار بازشوها، اتصالات و سازه‌های غیرمنشوری بدون نیاز به ساخت ده‌ها نمونه آزمایشگاهی پرهزینه.',
        humanProblemSolvedEn:
          'Accurate prediction of stress concentrations around openings, connections, and irregular bridges before fabrication.',
        realProjectAppsFa: [
          'تحلیل تنش در محل اتصال تیر به ستون و ورق‌های گاست پل',
          'مدل‌سازی دال‌های بتنی دوطرفه، دیوارهای برشی و پی‌های گسترده',
        ],
        realProjectAppsEn: [
          'Stress concentration modeling at bolted gusset plates and bridge diaphragms',
          'Two-way slab, shear-wall, and mat-foundation finite element modeling',
        ],
        everydayExamplesFa: [
          'مدل‌سازی یک منحنی دایره‌ای با تعداد زیادی خط راست کوچک (هرچه تعداد تکه‌ها بیشتر شود تقریب دقیق‌تر است)',
        ],
        everydayExamplesEn: [
          'Approximating a smooth curve using many short straight line segments that converge as N increases',
        ],
        foundationalTerms: [
          {
            termFa: 'همگرایی مش ($h$-Refinement)',
            termEn: 'Mesh Convergence',
            defFa: 'کاهش تدریجی اندازه المان‌ها ($h$) تا زمانی که تغییر خیز و تنش حداکثر ناچیز شود.',
            defEn: 'Progressively shrinking element size $h$ until displacements and stresses stabilize.',
          },
        ],
        mathPhysicsPrereqsFa: ['ماتریس سختی $4\\times 4$ تیر', 'انتگرال‌گیری روی بازه $[0,1]$'],
        mathPhysicsPrereqsEn: ['4×4 beam stiffness assembly', 'Polynomial integration over [0,1]'],
        civilBranchesConnectionFa: 'پایه مشترک تمام نرم‌افزارهای سازه (ETABS, SAP2000)، ژئوتکنیک (PLAXIS) و سدسازی.',
        civilBranchesConnectionEn: 'Shared numerical backbone of ETABS, SAP2000, PLAXIS, and dam/tunnel solvers.',
        toolsAndSoftwareFa: ['آزمایشگاه ۲۱الف و ۲۱ب (همین درس)', 'تحلیلگر Frame2D', 'OpenSees / ABAQUS'],
        toolsAndSoftwareEn: ['Lab #21A & #21B (embedded)', 'Frame2D Matrix Engine', 'OpenSees / ABAQUS'],
        lessonRoadmapFa: [
          '۱. درک ایده قطعه‌ای و توابع شکل $N_i(\\xi)$',
          '۲. استخراج $[k]^{(e)}$ و بار سازگار',
          '۳. بررسی آزمایشگاهی پرش تنش و منحنی همگرایی',
        ],
        lessonRoadmapEn: [
          '1. Variational idea and shape functions $N_i(\\xi)$',
          '2. Stiffness integration $[k]^{(e)}$ and consistent loads',
          '3. Interactive stress jumps and $h$-refinement studies',
        ],
        readinessQuestions: [
          {
            id: 'rq_fem_1',
            qFa: 'در FEM جابه‌جایی‌مبنا با مش درشت، سختی سازه و انرژی کرنشی $U_{\\text{FEM}}$ نسبت به پاسخ دقیق چه وضعیتی دارد؟',
            qEn: 'How do stiffness and strain energy $U_{\\text{FEM}}$ of a coarse conforming FEM mesh compare to the exact solution?',
            optionsFa: [
              'سخت‌تر است و انرژی کرنشی کمتر یا مساوی مقدار دقیق است ($U_{\\text{FEM}} \\le U_{\\text{exact}}$)',
              'نرم‌تر است و تغییرمکان بیش‌برآورد می‌شود',
              'همیشه دقیقاً برابر مقدار تحلیلی است',
            ],
            optionsEn: [
              'Artificially stiffer, giving a lower-bound strain energy ($U_{\\text{FEM}} \\le U_{\\text{exact}}$)',
              'Softer, overestimating strain energy',
              'Identical to exact continuum values for any N',
            ],
            correctIndex: 0,
            explanationFa: 'محدود کردن تغییرمکان به فضای زیرمجموعه چندجمله‌ای‌های ساده مثل گذاشتن قیدهای پنهان است؛ پس مدل سخت‌تر و انرژی کرنشی کران پایین مقدار دقیق است.',
            explanationEn: 'Restricting displacement fields to piecewise polynomials acts like extra kinematic constraints, making conforming FEM stiffer ($U_{\\text{FEM}} \\le U_{\\text{exact}}$).',
          },
        ],
      },
      beforeYouStartPrereqs: [
        {
          id: 'bys_fem_1',
          conceptFa: 'ماتریس سختی تیر اویلر–برنولی',
          conceptEn: 'Euler–Bernoulli Beam Stiffness Matrix',
          quickCheckFa: 'چرا ماتریس سختی عضو تیر ۴×۴ دارای ۴ درجه آزادی است؟',
          quickCheckEn: 'Why does a 1D Euler–Bernoulli beam element stiffness matrix have size 4×4?',
          remedialTitleFa: 'پیوستگی خیز و شیب ($C^1$) در گره‌های دو سر المان',
          remedialTitleEn: 'Nodal Deflection & Rotation Continuity ($C^1$)',
          remedialBodyFa: 'در هر دو انتهای المان تیر، جابه‌جایی عرضی $v$ و دوران $\\theta$ مجهول‌اند که با ۴ تابع شکل هرمیت متصل می‌شوند.',
          remedialBodyEn: 'Each end carries transverse deflection $v$ and slope $\\theta$, interpolated by 4 cubic Hermite shape functions.',
          remedialLatex: '[k] = \\int_0^h EI [H\'\']^T [H\'\']\\,dx',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_fem_1',
          level: 'intermediate',
          titleFa: 'گام‌به‌گام تشکیل بار سازگار و تنش المان میله خطی',
          titleEn: 'Step-by-Step Consistent Load Vector & Element Stress Recovery',
          contextFa: 'میله منشوری با $EA = 8\\times 10^5\\;\\text{kN}$، طول $L=6\\;\\text{m}$ و بار یکنواخت $q_0=20\\;\\text{kN/m}$ با $N=4$ المان ($h=1.5\\;\\text{m}$):',
          contextEn: 'Prismatic bar ($EA=8\\times 10^5\\;\\text{kN}, L=6\\;\\text{m}, q_0=20\\;\\text{kN/m}$) with $N=4$ ($h=1.5\\;\\text{m}$):',
          steps: [
            {
              id: 'iwf1',
              promptFa: 'بار گره‌ای سازگار انتهای آزاد (گره ۴) از یک المان با $q_0 h/2$ چند کیلونیوتن است؟',
              promptEn: 'What is the consistent nodal force at the free tip (node 4) equal to $q_0 h / 2$ (kN)?',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 15,
              tolerance: 0.2,
              hintFa: 'نصف بار کل روی آخرین المان ($20 \\times 1.5 = 30\\;\\text{kN}$) به گره آزاد می‌افتد.',
              hintEn: 'Half of the last element distributed load ($30\\;\\text{kN}$) goes to node 4.',
              simplerExampleFa: 'برای بار کل $10\\;\\text{kN}$ روی یک المان، هر دو سر $5\\;\\text{kN}$ سهم می‌برند.',
              simplerExampleEn: 'A $10\\;\\text{kN}$ total load splits $5\\;\\text{kN}$ to each node.',
              deeperNoteFa: 'گره‌های داخلی مشترک سهم دو المان مجاور ($15+15=30\\;\\text{kN}$) را دریافت می‌کنند.',
              deeperNoteEn: 'Shared interior nodes sum contributions from both adjacent elements ($15+15=30\\;\\text{kN}$).',
              remedialNoteFa: 'فرمول بار سازگار از انتگرال $\\int_0^h N_2(\\xi) q_0\\,dx = q_0 h/2$ می‌آید.',
              remedialNoteEn: 'Recall consistent nodal force $\\int_0^h (x/h) q_0\\,dx = q_0 h/2$.',
              misconceptions: [
                { matchRange: [28, 32], feedbackFa: 'کل بار المان $30\\;\\text{kN}$ است که بین گره ۳ و گره ۴ نصف می‌شود!', feedbackEn: '$30\\;\\text{kN}$ is total element load; divide by 2 for tip node 4.' },
              ],
              solutionFa: 'چون گره ۴ فقط به المان ۴ متصل است، بار گره‌ای آن $20\\times 1.5/2 = 15\\;\\text{kN}$ است.',
              solutionEn: 'Tip node 4 receives $20\\times 1.5/2 = 15\\;\\text{kN}$.',
              solutionLatex: 'F_4 = \\frac{q_0 h}{2} = \\frac{20 \\times 1.5}{2} = 15\\;\\text{kN}',
            },
            {
              id: 'iwf2',
              promptFa: 'اگر $u_1 = 0.196875\\;\\text{mm}$ باشد، تنش المان ۱ ($\\sigma_1 = E u_1 / h$ با $E=200\\;\\text{GPa}$) چند مگاپاسکال است؟',
              promptEn: 'Given $u_1 = 0.196875\\;\\text{mm}$ and $E=200\\;\\text{GPa}$, compute Element-1 axial stress (MPa):',
              inputType: 'number',
              unit: 'MPa',
              expectedNumber: 26.25,
              tolerance: 0.3,
              hintFa: 'تغییرطول $0.196875\\;\\text{mm}$ تقسیم بر $1500\\;\\text{mm}$ ضرب‌در $200000\\;\\text{MPa}$.',
              hintEn: 'Multiply strain $0.196875/1500$ by $200000\\;\\text{MPa}$.',
              simplerExampleFa: 'برای $\\Delta L=1\\;\\text{mm}$ روی $L=1000\\;\\text{mm}$ و $E=200000\\;\\text{MPa}$ تنش $200\\;\\text{MPa}$ است.',
              simplerExampleEn: 'Strain $10^{-3}$ times $200,000\\;\\text{MPa}$ equals $200\\;\\text{MPa}$.',
              deeperNoteFa: 'تنش پله‌ای المان اول دقیقاً با تنش میانی تحلیلی در $x=0.75\\;\\text{m}$ برابر است.',
              deeperNoteEn: 'Constant element stress matches exact analytical stress at midpoint $x=0.75\\;\\text{m}$.',
              remedialNoteFa: 'دقت کنید طول المان $h=1.5\\;\\text{m}=1500\\;\\text{mm}$ است نه کل $6\\;\\text{m}$.',
              remedialNoteEn: 'Divide by element length $h=1500\\;\\text{mm}$, not full bar length $6000\\;\\text{mm}$.',
              misconceptions: [
                { matchRange: [29, 31], feedbackFa: 'عدد $30\\;\\text{MPa}$ تنش دقیق در $x=0$ است؛ تنش ثابت المان ۱ از تقسیم بر $1500\\;\\text{mm}$ برابر $26.25\\;\\text{MPa}$ می‌شود.', feedbackEn: '$30\\;\\text{MPa}$ is exact root stress at $x=0$; Element-1 FEM stress is $26.25\\;\\text{MPa}$.' },
              ],
              solutionFa: 'مقدار $26.25\\;\\text{MPa}$ دقیقاً برابر تنش در وسط المان اول ($x=0.75\\;\\text{m}$) است!',
              solutionEn: '$26.25\\;\\text{MPa}$ matches exact stress at the element midpoint $x=0.75\\;\\text{m}$.',
              solutionLatex: '\\sigma_1 = 200000\\times \\frac{0.196875}{1500} = 26.25\\;\\text{MPa}',
            },
          ],
        },
      ],
      physicalInterpretationFa:
        'در آزمایشگاه ۲۱ب می‌توان یک حقیقت عمیق عددی را مشاهده کرد: در تیر طره‌ای با بار یکنواخت تحت «بار گره‌ای سازگار هرمیت»، تغییرمکان گره‌ای حتی برای $N=1$ دقیق است زیرا جواب دقیق درجه ۴ تنها به‌اندازهٔ یک جملهٔ حبابی صلب‌گره‌ای با چندجمله‌ای درجه ۳ اختلاف دارد؛ اما در «بار متمرکز گره‌ای (Lumped)»، نبودِ لنگرهای گیرداری باعث خطای خیز $33.3\\%$ در $N=1$ و کاهش مرتبه دوم خطا ($O(1/N^2)$) به $8.33\\%\\to 3.70\\%\\to 2.08\\%$ می‌شود.',
      physicalInterpretationEn:
        'Lab #21B illustrates a fundamental FEM insight: consistent Hermite loads produce exact nodal deflections for $N=1$ on uniform-UDL beams because fixed-end moments preserve virtual work, whereas nodal-only lumped loads incur a $+33.3\\%$ deflection error at $N=1$ that decays as $O(1/N^2)$ ($8.33\\%\\to 3.70\\%\\to 2.08\\%$).',
      methodComparisonFa:
        'مقایسه $h$-refinement (افزایش تعداد المان‌ها با درجه ثابت) در برابر $p$-refinement (افزایش درجه چندجمله‌ای تابع شکل): برای پاسخ‌های هموار، $p$-refinement همگرایی نمایی بسیار سریع‌تری دارد، در حالی که برای هندسه‌های گوشه‌دار و تمرکز تنش محلی، $h$-refinement تطبیقی کاربردی‌تر است.',
      methodComparisonEn:
        '$h$-Refinement shrinks element size $h$ with fixed interpolation order (robust near corners/re-entrant stress spikes), while $p$-refinement raises polynomial order (exponentially fast on smooth stress fields).',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'از نوشتن تغییرات انرژی کرنشی درونی $\\delta U = \\int \\delta\\boldsymbol{\\varepsilon}^T \\boldsymbol{\\sigma}\\,dV = \\delta\\mathbf{d}_e^T (\\int [B]^T[D][B]\\,dV)\\mathbf{d}_e$ به‌دست می‌آید.',
          derivationEn: 'Derived directly from internal virtual strain energy $\\delta U = \\delta\\mathbf{d}_e^T (\\int_V [B]^T[D][B]\\,dV)\\mathbf{d}_e$.',
          assumptionsFa: ['مصالح خطی الاستیک، تغییرمکان‌های کوچک و پیوستگی مناسب بین گره‌ها'],
          assumptionsEn: ['Linear elasticity, small-strain kinematics, and compatible inter-element shape functions'],
          limitationsFa: ['در المان‌های چهارضلعی خطی تحت خمش، باید از فرمولاسیون ناسازگار یا انتگرال‌گیری کاهشی جهت جلوگیری از قفل‌شدگی برشی استفاده شود'],
          limitationsEn: ['Bilinear quads in pure bending require incompatible modes or selective reduced integration to prevent shear locking'],
          standardBasis: 'Bathe §4.2, Cook Ch. 3–6',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح مقدماتی — محاسبه تابع شکل و درون‌یابی در المان میله',
          levelEn: 'Basic — Bar Shape Function Interpolation',
          standardBasisFa: 'مبحث ۱۳۹ (FEM $C^0$)',
          standardBasisEn: 'Topic 139 ($C^0$ Bar Element)',
          titleFa: 'درون‌یابی جابه‌جایی و کرنش در المان میله با تغییرمکان گره‌ای معلوم',
          titleEn: 'Interpolating Displacement & Strain in a Linear Bar Element',
          givenFa: 'طول المان $h = 2\\;\\text{m}$، تغییرمکان گره چپ $u_1 = 0.4\\;\\text{mm}$ و گره راست $u_2 = 1.0\\;\\text{mm}$ است ($E=200\\;\\text{GPa}$). مقدار $u$ در $\\xi = 0.25$ و تنش المان را بیابید.',
          givenEn: 'A $h=2\\;\\text{m}$ steel bar element ($E=200\\;\\text{GPa}$) has $u_1=0.4\\;\\text{mm}$ and $u_2=1.0\\;\\text{mm}$. Find $u(\\xi=0.25)$ and axial stress.',
          assumptionsFa: ['تغییرمکان خطی درون المان و سطح مقطع یکنواخت'],
          assumptionsEn: ['Linear displacement field and uniform cross-section'],
          steps: [
            {
              fa: 'مقادیر توابع شکل در $\\xi = 0.25$:',
              en: 'Shape functions at $\\xi=0.25$:',
              latex: 'N_1(0.25)=0.75,\\; N_2(0.25)=0.25 \\implies u = 0.75(0.4)+0.25(1.0) = 0.55\\;\\text{mm}',
            },
            {
              fa: 'کرنش و تنش ثابت درون المان:',
              en: 'Constant strain and stress across the element:',
              latex: '\\varepsilon = \\frac{1.0 - 0.4}{2000} = 3\\times 10^{-4} \\implies \\sigma = 200000 \\times 3\\times 10^{-4} = 60.0\\;\\text{MPa}',
            },
          ],
          answerFa: 'تغییرمکان در یک‌چهارم طول برابر $0.55\\;\\text{mm}$ و تنش ثابت المان $60.0\\;\\text{MPa}$ است.',
          answerEn: 'Displacement at $\\xi=0.25$ is $0.55\\;\\text{mm}$ and constant stress is $60.0\\;\\text{MPa}$.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح متوسط — همگرایی خیز تیر طره‌ای تحت بار سازگار در برابر متمرکز',
          levelEn: 'Intermediate — Consistent vs Lumped Beam Mesh Convergence',
          standardBasisFa: 'مباحث ۱۴۲–۱۴۳ (آزمایشگاه ۲۱ب)',
          standardBasisEn: 'Topics 142–143 (Lab #21B Verification)',
          titleFa: 'مقایسه خطای خیز نوک تیر طره‌ای ($L=6\\;\\text{m}, w_0=12\\;\\text{kN/m}$) در $N=1, 2, 4$',
          titleEn: 'Cantilever Tip Deflection Error Comparison Across $N=1, 2, 4$',
          givenFa: 'تیر فولادی $E=200\\;\\text{GPa}, I=8360\\;\\text{cm}^4$ با جواب دقیق $v_{\\text{tip}}=116.268\\;\\text{mm}$ تحت بار متمرکز گره‌ای (Lumped) بدون لنگرهای گیرداری مدل شده است.',
          givenEn: 'Steel cantilever ($E=200\\;\\text{GPa}, I=8360\\;\\text{cm}^4$, exact tip $116.268\\;\\text{mm}$) loaded via lumped nodal forces only.',
          assumptionsFa: ['تیر اویلر–برنولی منشوری، تکیه‌گاه چپ گیردار کامل'],
          assumptionsEn: ['Prismatic Euler–Bernoulli theory with rigid fixed support'],
          steps: [
            {
              fa: 'مقادیر خیز نوک و خطا برای $N=1, 2, 4$ از آزمایشگاه ۲۱ب:',
              en: 'Tip deflections and errors for $N=1, 2, 4$ from Lab #21B:',
              latex: 'N=1: 155.02\\;\\text{mm}\\;(33.33\\%),\\quad N=2: 125.96\\;\\text{mm}\\;(8.33\\%),\\quad N=4: 118.69\\;\\text{mm}\\;(2.08\\%)',
            },
          ],
          answerFa: 'با هر بار دو برابر شدن تعداد المان‌ها، خطا دقیقاً یک‌چهارم ($1/4$) می‌شود که نرخ همگرایی درجه دوم $\\mathcal{O}(1/N^2)$ را ثابت می‌کند.',
          answerEn: 'Doubling $N$ cuts tip error precisely by $4\\times$ ($33.33\\% \\to 8.33\\% \\to 2.08\\%$), confirming $\\mathcal{O}(1/N^2)$ convergence.',
        },
        {
          level: 'advanced',
          levelFa: 'سطح پیشرفته — همگرایی انرژی کرنشی در میله غیرمنشوری (Tapered Bar)',
          levelEn: 'Advanced — Non-Prismatic Tapered Bar Strain Energy Lower Bound',
          standardBasisFa: 'مباحث ۱۴۳ و ۱۴۷ (آزمایشگاه ۲۱الف)',
          standardBasisEn: 'Topics 143 & 147 (Lab #21A Verification)',
          titleFa: 'میله مخروطی با سطح مقطع متغیر $A(x)=A_0(1-0.5x/L)$ تحت بار نوک $P=300\\;\\text{kN}$',
          titleEn: 'Tapered Bar $A(x)=A_0(1-0.5x/L)$ Under Tip Force $P=300\\;\\text{kN}$',
          givenFa: 'طول $L=6\\;\\text{m}, E=200\\;\\text{GPa}, A_0=40\\;\\text{cm}^2$. تغییرمکان دقیق انتها برابر $u_{\\text{exact}} = \\frac{PL}{0.5EA_0}\\ln(2) = 3.119\\;\\text{mm}$ و انرژی دقیق $U_{\\text{exact}}=467.87\\;\\text{J}$ است.',
          givenEn: 'For $L=6\\;\\text{m}, E=200\\;\\text{GPa}, A_0=40\\;\\text{cm}^2$, exact tip displacement is $3.119\\;\\text{mm}$ and $U_{\\text{exact}}=467.87\\;\\text{J}$.',
          assumptionsFa: ['ارزیابی سطح مقطع هر المان در نقطه میانی $x_{\\text{mid}}$'],
          assumptionsEn: ['Piecewise constant element area evaluated at midpoint $x_{\\text{mid}}$'],
          steps: [
            {
              fa: 'با $N=4$ المان قطعه‌ای ($E A_{\\text{mid}}$)، نتیجه حل ماتریسی سه‌قطری:',
              en: 'Evaluating 4-element piecewise-constant FEM tridiagonal solution:',
              latex: 'u_{4,\\text{FEM}} = 3.1105\\;\\text{mm}\\;(\\text{Err}=0.28\\%),\\qquad U_{\\text{FEM}} = 466.57\\;\\text{J} < U_{\\text{exact}} = 467.87\\;\\text{J}',
            },
          ],
          answerFa: 'حتی با $N=4$ المان خطی پله‌ای، خطای تغییرمکان و انرژی کمتر از $0.28\\%$ است و انرژی همواره از پایین به حد تحلیلی نزدیک می‌شود.',
          answerEn: 'Even at $N=4$, both displacement and strain energy converge within $0.28\\%$ while satisfying $U_{\\text{FEM}} < U_{\\text{exact}}$.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_fem_1',
          titleFa: 'تأثیر نسبت منظری (Aspect Ratio) و مش نامناسب کنار بازشوهای دال',
          titleEn: 'Element Aspect Ratio & Skew Sensitivity Around Slab Openings',
          contextFa: 'ارزیابی حساسیت مش پوسته دال بتنی در اطراف بازشوی مستطیلی',
          contextEn: 'Mesh sensitivity check around a rectangular concrete slab opening',
          isHypothetical: true,
          standardBasis: 'Cook FEM Guidelines Ch. 9–11',
          problemFa: 'در مدل‌سازی پوسته یک دال بتنی، استفاده از المان‌های کشیده با نسبت طول به عرض $10:1$ در گوشه بازشو چه خطایی ایجاد کرد؟',
          problemEn: 'What numerical error resulted from meshing a slab corner with stretched 10:1 shell quads?',
          solutionSummaryFa:
            'تنش‌های خمشی گزارش‌شده بیش از $35\\%$ خطا داشتند و با چرخش جهت مش عوض می‌شدند؛ اصلاح به مربع‌های نزدیک ۱:۲ خطا را به کمتر از $2\\%$ رساند.',
          solutionSummaryEn:
            'Reported moments showed >35% directional bias; refining to aspect ratios <=2:1 stabilized moments within <2%.',
          lessonsLearnedFa: [
            'کیفیت هندسی مش (نسبت منظری نزدیک ۱ و زوایای نزدیک ۹۰ درجه) به اندازه تعداد المان‌ها مهم است.',
          ],
          lessonsLearnedEn: [
            'Element geometric quality (aspect ratio and orthogonality) is just as critical as element count.',
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'te_fem_1',
          category: 'conceptual',
          categoryFa: 'توابع شکل',
          categoryEn: 'Shape Functions',
          questionFa: 'مجموع دو تابع شکل هرمیت جابه‌جایی‌محور $H_1(\\xi)+H_3(\\xi)$ برای هر $\\xi \\in [0,1]$ برابر چه عددی است و معنای فیزیکی آن چیست؟',
          questionEn: 'What is $H_1(\\xi) + H_3(\\xi)$ for any $\\xi \\in [0,1]$, and what physical requirement does it guarantee?',
          solutionFa: '$H_1(\\xi)+H_3(\\xi) = (1-3\\xi^2+2\\xi^3)+(3\\xi^2-2\\xi^3) = 1$. این شرط «افراز یک» نام دارد و تضمین می‌کند المان قادر به انتقال صلب بدون ایجاد کرنش کاذب است.',
          solutionEn: '$H_1(\\xi)+H_3(\\xi) = 1$ identically (partition of unity), guaranteeing zero strain under rigid-body translation.',
          solutionLatex: 'H_1(\\xi)+H_3(\\xi) = 1',
        },
        {
          id: 'te_fem_2',
          category: 'numerical',
          categoryFa: 'همگرایی مش',
          categoryEn: 'Mesh Convergence',
          questionFa: 'در آزمایشگاه ۲۱ب، تیر گیردار–غلتک (`propped_udl`) با $L=6\\;\\text{m}, w_0=12\\;\\text{kN/m}$ و $N=4$ را مقایسه کنید. لنگر تکیه‌گاه گیردار از `solveFrame2D` چقدر است؟',
          questionEn: 'Check `propped_udl` ($L=6\\;\\text{m}, w_0=12\\;\\text{kN/m}, N=4$) in Lab #21B and state exact root moment recovered by `solveFrame2D`.',
          solutionFa: 'مقدار خیز وسط دهانه $4.844\\;\\text{mm}$ و لنگر گیرداری بازیابی‌شده در `solveFrame2D` دقیقاً $12\\times 6^2/8 = 54.00\\;\\text{kN}\\cdot\\text{m}$ است.',
          solutionEn: 'Midspan deflection equals $4.844\\;\\text{mm}$ and Frame2D recovers exact root moment $w_0 L^2/8 = 54.00\\;\\text{kN}\\cdot\\text{m}$.',
          solutionLatex: '|M_A| = \\frac{12\\times 6^2}{8} = 54.00\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      glossaryAdditions: [
        { termFa: 'افراز یک (Partition of Unity)', termEn: 'Partition of Unity', symbol: 'Σ N_i = 1', noteFa: 'شرط الزامی توابع شکل برای انتقال صلب بدون تنش کاذب', noteEn: 'Mandatory shape function property for zero-strain rigid translation' },
        { termFa: 'انتگرال‌گیری گوس', termEn: 'Gauss Quadrature', symbol: '∑ w_i f(ξ_i)', noteFa: 'روش عددی دقیق انتگرال‌گیری چندجمله‌ای‌های ماتریس سختی', noteEn: 'Exact numerical integration of stiffness polynomials at optimal points' },
      ],
      bibliographyIds: ['bib_bathe_fem', 'bib_zienkiewicz_fem', 'bib_cook_fem', 'bib_mcguire_msa'],
      qualityRubric: { depth25: 25, fromZero20: 20, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },

  f2_software_workflows: {
    subtopicId: 'f2_software_workflows',
    facultyId: 'fac02',
    code: 'SA-412',
    titleFa: 'گردش کار نرم‌افزارهای تحلیل سازه (ETABS, SAP2000, OpenSees, ABAQUS) و ممیزی مهندسی (گروه ن)',
    titleEn: 'Structural Software Workflows (ETABS, SAP2000, STAAD, Robot, OpenSees, ABAQUS/ANSYS) & QA Audit (SA-412)',
    prerequisitesFa: [
      'مبانی روش اجزای محدود، توابع شکل و همگرایی مش (SA-410)',
      'تحلیل ماتریسی و تغییرمکان سازه‌های نامعین و لرزه‌ای (SA-301, SA-402)',
      'تحلیل دستی پایه تیرها، خرپاها و قاب‌های پورتال (SA-210)',
    ],
    prerequisitesEn: [
      'FEM discretization, shape functions, and mesh convergence (SA-410)',
      'Matrix stiffness, P-Delta, and seismic modal analysis concepts (SA-301, SA-402)',
      'Manual statics, continuous-beam, and portal frame hand checks (SA-210)',
    ],
    learningObjectivesFa: [
      'تدوین مدل مفهومی پیش از باز کردن نرم‌افزار شامل مسیر بار، فرضیات تکیه‌گاهی و کران‌های تقریبی دستی (مبحث ۱۴۹)',
      'انتخاب بستر مناسب بین ETABS، SAP2000، STAAD.Pro، Robot، OpenSees و ABAQUS/ANSYS بر اساس نوع سازه و نیاز فیزیکی (مباحث ۱۵۰–۱۵۵)',
      'کنترل سازگاری واحدها، خطایابی هشدارهای ماتریسی (تکینگی/مکانیسم) و ممیزی خروجی نرم‌افزار با حل دستی (مباحث ۱۵۶–۱۵۸)',
      'تنظیم گزارش تحلیل مهندسی شفاف با ثبت دقیق نسخه نرم‌افزار، حدود مجوز و مرز بین شبیه‌سازی آموزشی و طراحی قانونی (مباحث ۱۵۹–۱۶۰)',
    ],
    learningObjectivesEn: [
      'Establish pre-software conceptual models, load paths, support idealizations, and manual upper/lower bounds before GUI modeling (Topic 149)',
      'Match structural problems across ETABS, SAP2000, STAAD.Pro, Robot, OpenSees, and ABAQUS/ANSYS accurately (Topics 150–155)',
      'Audit unit-system consistency, diagnose solver instability/zero-pivot warnings, and verify software results against hand benchmarks (Topics 156–158)',
      'Compile reproducible structural analysis reports logging software versions, licensing boundaries, and professional sign-off limits (Topics 159–160)',
    ],
    introductionFa:
      'نرم‌افزارهای مهندسی سازه ابزارهای فوق‌العاده قدرتمندی برای حل هزاران درجه آزادی در چند ثانیه هستند، اما قانون طلایی صنعت سازه تغییر نکرده است: «ورودی اشتباه مساوی با خروجی فاجعه‌بار و رنگارنگ!» (Garbage In, Garbage Out). مهندس خبره قبل از کلیک کردن روی آیکون نرم‌افزار، رفتار تقریبی سازه را روی کاغذ حدس می‌زند، نرم‌افزار متناسب با فیزیک مسئله را برمی‌گزیند و پس از اجرا، اعداد خروجی را از صافی تعادل، شکل تغییرشکل‌یافته و حل دستی عبور می‌دهد.',
    introductionEn:
      'Modern structural software solves thousands of coupled DOFs in seconds, yet the golden engineering axiom remains unchanged: "Garbage In, Garbage Out." Before launching any GUI or script, a competent engineer sketches hand-bound estimates, chooses a solver suited to the physics (frame building vs continuum gusset vs fiber seismic model), and rigorously audits solver output through equilibrium, deflected shape, and manual spot checks.',
    conceptualExplanationFa: [
      '۱) اصول مدل‌سازی پیش از نرم‌افزار (مبحث ۱۴۹): پیش از ایجاد مدل، سه چیز را روی کاغذ بنویسید: (الف) سیستم واحد ثابت (مثلاً kN و m)، (ب) بار ثقلی کل $\\sum W$ و واکنش تقریبی پی، و (ج) برش پایه، لنگر نمونه $wL^2/8$ و دوره تناوب تقریبی $T_1 \\approx 0.1 N$. این تخمین پیشینی فوراً خطاهای بزرگ‌مقیاس بعدی را آشکار می‌سازد.',
      '۲) شناخت تخصصی نرم‌افزارهای ساختمانی و عمومی (مباحث ۱۵۰–۱۵۳): ETABS ویژه ساختمان‌های طبقه‌ای با تعریف خودکار دیافراگم، جرم طبقه و دیوار برشی است؛ SAP2000 بستر همه‌کاره سه‌بعدی برای پل، خرپای فضایی، کابل، مخزن و بارهای متحرک محسوب می‌شود؛ STAAD.Pro در سازه‌های صنعتی و پالایشگاهی با فایل ورودی متنی شفاف STD پیشرو است؛ و Autodesk Robot با اتصال دوطرفه Revit برای هماهنگی مستقیم BIM کاربرد گسترده دارد.',
      '۳) نرم‌افزارهای پژوهشی و اجزای محدود پیوسته (مباحث ۱۵۴–۱۵۵): OpenSees (به‌ویژه پایتون OpenSeesPy) استاندارد پژوهش زلزله، مدل‌های الیافی غیرخطی (Fiber Sections) و تحلیل شکنندگی است که برخلاف ابزارهای تجاری «کاملاً بدون واحد داخلی» است. در نقطه مقابل، ABAQUS و ANSYS برای مکانیک پیوسته سه‌بعدی، تماس اصطکاکی پیچ‌ها، رشد ترک و کمانش موضعی ورق‌ها به‌کار می‌روند و نیازمند بررسی دقیق مش‌بندی هستند.',
      '۴) تله‌های ورود/خروج داده و تشخیص هشدارها (مباحث ۱۵۶–۱۵۷): ۹۰٪ خطاهای مرگبار مدل‌سازی در یکی از سه دسته رخ می‌دهد: (۱) اشتباه واحد (وارد کردن $E$ با عدد ۲۰۰ به‌جای $2\\times 10^8\\;\\text{kN/m}^2$ که خیز را یک‌میلیون برابر می‌کند ولی واکنش‌های معین تیر را عوض نمی‌کند!)، (۲) تکینگی ماتریس سختی (Zero Pivot) به‌دلیل نبود قید انتقالی یا رهاسازی هم‌زمان پیچش در دو سر تیر، و (۳) گره‌های ازهم‌گسسته (Disconnect) در مرز مش پوسته و دیوار.',
      '۵) ممیزی حل دستی و مستندسازی گزارش تحلیل (مباحث ۱۵۸–۱۵۹): هر گزارش حرفه‌ای تحلیل باید شامل نسخه دقیق نرم‌افزار، فرض‌های تکیه‌گاهی و رهاسازی‌ها، تراز تعادل کلی ($\\sum F_x, \\sum F_y, \\sum M_z \\approx 0$)، مقایسه با حداقل یک کنترل دستی، و بازبینی همتای مهندسی (Peer Review) باشد.',
      '۶) نسخه، مجوز و مرز قانونی کاربرد (مبحث ۱۶۰): قابلیت‌های غیرخطی یا طراحی آیین‌نامه‌ای در سطوح مختلف مجوز (Basic/Advanced/Student) متفاوت است؛ نسخه‌های دانشجویی اغلب محدودیت گره (Node Limit) دارند و مهم‌تر از همه: هیچ خروجی نرم‌افزاری یا ابزار آموزشی بدون بررسی و مهر مهندس محاسب دارای صلاحیت قانونی معتبر نیست.',
    ],
    conceptualExplanationEn: [
      '1) Pre-Software Conceptual Modeling (Topic 149): Before opening a solver, document on paper: (a) one consistent unit base (e.g., kN–m), (b) total gravity load $\\sum W$ and tributary column reactions, and (c) hand bounds like $wL^2/8$ and $T_1 \\approx 0.1N$.',
      '2) Production Building & General Frame Platforms (Topics 150–153): ETABS excels at multi-story building diaphragms and shear walls; SAP2000 handles bridges, cables, tanks, moving loads, and general 3D systems; STAAD.Pro dominates industrial pipe racks with scriptable .STD command decks; Autodesk Robot provides tight bidirectional Revit/BIM interoperability.',
      '3) Research & Continuum FEM Platforms (Topics 154–155): OpenSees/OpenSeesPy leads seismic nonlinear fiber-section and PBEE research (strictly unit-agnostic!), whereas ABAQUS and ANSYS solve 3D continuum bolted contact, local plate buckling, fracture mechanics, and multiphysics requiring rigorous mesh audits.',
      '4) Unit Traps, Warning Triage & Diagnostics (Topics 156–157): Classic fatal pitfalls include entering $E$ in MPa inside a kN–m model ($10^3\\text{–}10^6\\times$ false deflections while determinate reactions stay normal), unconstrained rigid-body translations triggering zero-pivot warnings, double-ended torsion releases causing spinning beams, and incompatible wall-slab meshes.',
      '5) Hand-vs-Software Cross-Audit & Reporting (Topics 158–159): Reproducible reports explicitly log software build/version, boundary/release idealizations, global equilibrium residuals ($\\sum F = 0$), deflected-shape sanity checks, and quantitative benchmark comparisons.',
      '6) Editions, Licensing & Engineering Scope (Topic 160): Advanced solvers vary by license tier (e.g., Basic vs Advanced nonlinear modules; student node limits). Crucially, software execution never replaces licensed structural engineering review and professional sign-off.',
    ],
    definitions: [
      {
        termFa: 'محیط بی‌واحد (Unit-Agnostic Solver)',
        termEn: 'Unit-Agnostic Solver (e.g., OpenSees, ABAQUS)',
        defFa: 'حل‌گری که هیچ تبدیل واحدی را به‌طور خودکار انجام نمی‌دهد؛ تمام ورودی‌های طول، نیرو، جرم و تنش باید توسط مهندس در یک سیستم سازگار (مثل N–mm–ton) وارد شوند.',
        defEn: 'A solver with no internal unit tracking (OpenSees, ABAQUS); the user must guarantee dimensional consistency across all inputs.',
      },
      {
        termFa: 'خطای محور صفر (Zero Pivot / Ill-Conditioned)',
        termEn: 'Zero Pivot / Stiffness Singularity',
        defFa: 'هشدار حل‌گر مبنی بر صفر شدن درایه قطری حین تجزیه ماتریس سختی، که معمولاً نشانه حرکت صلب مهارنشده یا مکانیسم موضعی ناشی از رهاسازی بیش‌ازحد است.',
        defEn: 'Solver diagnostic indicating zero or near-zero diagonal pivot during factorization due to rigid-body motion or local mechanism releases.',
      },
      {
        termFa: 'ممیزی متقابل (Cross-Audit / Benchmark)',
        termEn: 'Independent Verification Benchmark',
        defFa: 'مقایسه مستقیم یک خروجی نرم‌افزاری (مثلاً لنگر تکیه‌گاه میانی تیر پیوسته یا نیروی یال خرپا) با حل تحلیلی دقیق یا روش تقریبی پورتال.',
        defEn: 'Verifying solver forces/displacements against closed-form mechanics, joint equilibrium, or classical portal bounds.',
      },
    ],
    formulas: [
      {
        nameFa: 'سازگاری سیستم واحدهای پیوسته SI (کیلو‌نیوتن–متر در برابر نیوتن–میلی‌متر)',
        nameEn: 'Consistent SI Unit Triads for Matrix & FEM Software',
        latex: '1\\;\\text{GPa} = 10^6\\;\\text{kN/m}^2 = 10^3\\;\\text{N/mm}^2,\\qquad \\text{Mass}(\\text{ton}) = \\frac{W(\\text{kN})}{9.81\\;\\text{m/s}^2},\\qquad 1\\;\\text{cm}^4 = 10^{-8}\\;\\text{m}^4',
        symbolsFa: 'در مدل‌های دینامیکی بدون واحد (OpenSees) در سیستم $\\text{N–mm}$، جرم باید بر حسب $\\text{ton} = \\text{N}\\cdot\\text{s}^2/\\text{mm}$ باشد نه کیلوگرم!',
        symbolsEn: 'In unit-agnostic $\\text{N–mm}$ dynamic models (OpenSees), consistent mass is in $\\text{tonne} = \\text{N}\\cdot\\text{s}^2/\\text{mm}$, NOT $\\text{kg}$!',
      },
      {
        nameFa: 'معیارهای عددی ممیزی کلی مدل نرم‌افزاری',
        nameEn: 'Quantitative Software QA Acceptance Criteria',
        latex: '\\max\\!\\big(|\\sum F_x|,|\\sum F_y|,|\\sum M_z|\\big) < 10^{-4}, \\qquad \\epsilon_{\\text{rel}} = \\frac{|R_{\\text{FEM}} - R_{\\text{hand}}|}{|R_{\\text{hand}}|} \\times 100\\%',
        symbolsFa: '$R_{\\text{FEM}}$: واکنش یا لنگر خروجی نرم‌افزار؛ $R_{\\text{hand}}$: مقدار کنترل دستی؛ خطای تعادل کلی همیشه باید نزدیک صفر ماشینی باشد.',
        symbolsEn: 'Global equilibrium reaction residual must vanish near machine zero while hand-benchmark discrepancies stay within rational bounds.',
      },
    ],
    units: [
      { quantityFa: 'سیستم ساختمان رایج (kN–m)', quantityEn: 'Common Civil Triad', siUnit: 'kN, m, kPa, s', noteFa: 'مدول فولاد برابر 2e8 kN/m²؛ شتاب گرانش g = 9.81 m/s²', noteEn: 'Steel E = 2e8 kN/m²; consistent mass in tonnes' },
      { quantityFa: 'سیستم جزئیات و اتصالات (N–mm)', quantityEn: 'Continuum / Connection Triad', siUnit: 'N, mm, MPa, s', noteFa: 'مدول فولاد 200000 MPa؛ جرم سازگار برابر tonne = 1000 kg', noteEn: 'Steel E = 200000 MPa; consistent mass in tonnes' },
      { quantityFa: 'اختلاف ممیزی (٪)', quantityEn: 'Audit Discrepancy', siUnit: '%', noteFa: 'برای بنچمارک دقیق زیر ۰.۵٪ و برای تقریب پورتال زیر ۵٪', noteEn: '<0.5% for exact analytical benchmarks, <5% for Portal Method' },
    ],
    workedExample: {
      titleFa: 'ممیزی متقابل سه سازه معیار روی حل‌گر ماتریسی Frame2D در برابر حل دستی (آزمایشگاه ۲۱ — بخش ن)',
      titleEn: 'Cross-Audit of 3 Reference Benchmarks Comparing Live Matrix Frame2D vs Manual Calculations',
      givenFa: 'سه مدل معیار جهت راستی‌آزمایی یک نرم‌افزار قاب دوبعدی تعریف شده‌اند: (۱) تیر پیوسته متقارن دو دهانه ($L=6\\;\\text{m}, w=24\\;\\text{kN/m}$)، (۲) خرپای مثلثی متقارن با دهانه $8\\;\\text{m}$ و ارتفاع $3\\;\\text{m}$ زیر بار گره رأس $P=60\\;\\text{kN}$، و (۳) قاب خمشی تک‌دهانه تیر صلب ($H=4\\;\\text{m}, I_g/I_c=45, V=40\\;\\text{kN}$).',
      givenEn: 'Audit three benchmarks on Frame2D: (1) symmetric 2-span continuous beam ($L=6\\;\\text{m}, w=24\\;\\text{kN/m}$), (2) 8 m × 3 m pin-jointed truss under $P=60\\;\\text{kN}$ apex load, and (3) stiff-girder portal ($H=4\\;\\text{m}, V=40\\;\\text{kN}$).',
      steps: [
        {
          fa: 'گام ۱ (تیر پیوسته دو دهانه): با تقارن، گره میانی B بدون دوران بوده و هر دهانه مثل تیر مفصلی–گیردار عمل می‌کند:',
          en: 'Step 1 (2-Span Continuous Beam): Symmetry clamps rotation at B, giving exact negative moment:',
          latex: '|M_B|_{\\text{hand}} = \\frac{wL^2}{8} = \\frac{24\\times 6^2}{8} = 108.00\\;\\text{kN}\\cdot\\text{m} \\quad\\text{vs}\\quad |M_B|_{\\text{Frame2D}} = 108.00\\;\\text{kN}\\cdot\\text{m}\\;(0.00\\%)',
        },
        {
          fa: 'گام ۲ (خرپای مثلثی): واکنش تکیه‌گاه $R_A=30\\;\\text{kN}$؛ نسبت شیب یال مایل $3/4$ در گره A نیروی کششی یال پایینی AB را می‌دهد:',
          en: 'Step 2 (Triangular Truss): $R_A=30\\;\\text{kN}$ with 3:4 slope at A yields bottom-chord tension:',
          latex: 'N_{AB,\\text{hand}} = \\frac{4}{3}(30) = 40.00\\;\\text{kN} \\quad\\text{vs}\\quad N_{AB,\\text{Frame2D}} = 40.00\\;\\text{kN}\\;(0.00\\%)',
        },
        {
          fa: 'گام ۳ (قاب خمشی زیر بار جانبی): تقریب روش پورتال با فرض تیر صلب ($M_{\\text{base}} \\approx VH/4$):',
          en: 'Step 3 (Stiff-Girder Portal): Rigid-girder Portal Method lower bound vs elastic Frame2D:',
          latex: '|M_{\\text{base}}|_{\\text{portal}} = \\frac{40\\times 4}{4} = 40.00\\;\\text{kN}\\cdot\\text{m} \\quad\\text{vs}\\quad |M_{\\text{base}}|_{\\text{Frame2D}} = 40.28\\;\\text{kN}\\cdot\\text{m}\\;(0.70\\%)',
        },
      ],
      answerFa: 'هر سه مدل آزمایشی در تب سوم آزمایشگاه ۲۱ با باقیمانده تعادل نزدیک به صفر ($<10^{-12}$) و اختلاف زیر $1\\%$ تأیید می‌شوند!',
      answerEn: 'All three benchmarks pass live matrix audit in Tab 3 of Lab #21 with equilibrium residuals $<10^{-12}$ and $<1\\%$ discrepancy.',
    },
    diagramType: 'struct_software_workflow',
    diagramCaptionFa: 'چرخه استاندارد مهندسی سازه: برآورد دستی پیش از نرم‌افزار ← انتخاب حل‌گر مناسب ← دروازه ممیزی تعادل و خطایابی.',
    diagramCaptionEn: 'End-to-end engineering QA workflow: conceptual hand bounds -> targeted solver selection -> equilibrium & error triage audit.',
    visualFigures: [
      {
        src: '/images/lessons/geo_software_fem_mesh.webp',
        titleFa: 'بازبینی بصری مش، اتصال گره‌ها و هم‌محوری المان‌ها پیش از گزارش‌گیری',
        titleEn: 'Visual Mesh Continuity & Element Connectivity Inspection Before Reporting',
        captionFa: 'بررسی گرافیکی شکل تغییرشکل‌یافته بزرگ‌نمایی‌شده سریع‌ترین راه کشف گره‌های آزاد یا آزادسازی اشتباه تکیه‌گاه است.',
        captionEn: 'Inspecting magnified deformed shapes immediately exposes disconnected nodes and accidental hinge mechanisms.',
        kind: 'cross_section',
      },
      {
        src: '/images/mechanics/mech_combined_bridge_sections.webp',
        titleFa: 'تطبیق فرضیات مدل سه‌بعدی پل و قاب با واقعیت اجرایی مقاطع مرکب',
        titleEn: 'Aligning 3D Frame & Shell Software Assumptions with Real Composite Sections',
        captionFa: 'فواصل برون‌مرکزی دال و تیر و شرایط تکیه‌گاهی نئوپرن باید آگاهانه در مدل نرم‌افزاری بازتاب یابند.',
        captionEn: 'Deck-girder eccentricities and bearing stiffnesses must be explicitly idealized rather than left at GUI defaults.',
        kind: 'field_photo',
      },
    ],
    commonMistakesFa: [
      'اعتماد کورکورانه به تنظیمات پیش‌فرض نرم‌افزار (مثلاً ضرایب ترک‌خوردگی مقطع بتنی، سختی دیافراگم یا درصد جرم مشارکتی).',
      'فراموش کردن کنترل سازگاری واحدها هنگام کپی–پیست کردن خواص مصالح در کدهای متنی مثل OpenSees یا ANSYS APDL.',
      'نادیده گرفتن هشدارهای "Warning: Zero pivot / Negative eigenvalue" در فایل لاگ (.LOG) به دلیل اینکه نرم‌افزار به‌ظاهر یک عدد تولید کرده است!',
    ],
    commonMistakesEn: [
      'Blindly accepting GUI defaults (uncracked modifiers, automatic diaphragm assumptions, or unverified mass sources).',
      'Mixing N–mm and kN–m inputs inside unit-agnostic scripting tools such as OpenSeesPy or ANSYS APDL.',
      'Ignoring solver ".LOG" zero-pivot or negative-stiffness warnings simply because colorful contour plots rendered.',
    ],
    practicalNotesFa: [
      'همیشه پس از هر تغییر عمده در مدل، واکنش تکیه‌گاهی کل $\\sum R_y$ را با جمع کل بار ثقلی اعمالی روی دست‌نوشته مقایسه کنید.',
      'در تب سوم آزمایشگاه زیر، هر سه بنچمارک زنده را اجرا کنید و سناریوهای تشخیص خطای واحد و مکانیسم را حل نمایید.',
    ],
    practicalNotesEn: [
      'After every major model edit, sum total vertical reactions $\\sum R_y$ and confirm exact parity with your hand gravity takeoff.',
      'Run the live Frame2D audit benchmarks and warning-triage exercises in Tab 3 below to practice real QA auditing.',
    ],
    exercises: [
      {
        id: 'ex_sw_1',
        questionFa: 'چرا در مدل‌سازی فایل اسکریپتی OpenSeesPy، اگر تمام طول‌ها را بر حسب میلی‌متر و مدول کشسانی را بر حسب MPa وارد کنیم، وارد کردن جرم یک سقف ۳۰ تنی با عدد $30000\\;(\\text{kg})$ خطای فاحش ایجاد می‌کند؟',
        questionEn: 'In a unit-agnostic OpenSeesPy model using mm and N (MPa), why does entering a 30-tonne roof mass as 30,000 (kg) produce huge errors?',
        solutionFa: 'چون از قانون نیوتن $m = F/a$ در سیستم N و mm، واحد سازگار جرم برابر $\\text{N}\\cdot\\text{s}^2/\\text{mm} = 10^3\\;\\text{kg} = \\text{tonne}$ است! پس عدد صحیح جرم $30$ است و ورود $30000$ جرم را ۱۰۰۰ برابر و دوره تناوب $T_n$ را $\\sqrt{1000}\\approx 31.6$ برابر افزایش می‌دهد!',
        solutionEn: 'Consistent mass in N–mm–s is $\\text{N}\\cdot\\text{s}^2/\\text{mm} = \\text{tonne}$, not kg! Entering 30,000 instead of 30 inflates mass by $1000\\times$ and stretches $T_n$ by $\\sqrt{1000} \\approx 31.6\\times$.',
        solutionLatex: '[M]_{\\text{N-mm-s}} = \\frac{\\text{N}}{\\text{mm/s}^2} = 10^3\\;\\text{kg} = 1\\;\\text{tonne}',
      },
      {
        id: 'ex_sw_2',
        questionFa: 'برای تحلیل اتصال پیچ‌شده تیر به ستون و کمانش موضعی ورق جان با تماس اصطکاکی، بین ETABS و ABAQUS کدام انتخاب صحیح است و چرا؟',
        questionEn: 'Between ETABS and ABAQUS, which tool should be used to study bolted flange slip and local web buckling, and why?',
        solutionFa: 'ABAQUS (یا ANSYS)؛ زیرا ETABS از المان‌های خطی یک‌بعدی قاب استفاده می‌کند و قادر به مدل‌سازی توزیع تنش سه‌بعدی دور سوراخ پیچ، پیش‌تنیدگی پیچ و تماس اصطکاکی بین ورق‌ها نیست.',
        solutionEn: 'ABAQUS (or ANSYS), because ETABS models 1D frame members whereas bolted bearing, preload, frictional contact, and local plate buckling require 3D continuum/shell elements.',
        solutionLatex: '\\text{Global Building Drift } \\to \\text{ETABS}; \\quad \\text{3D Bolted Contact } \\to \\text{ABAQUS/ANSYS}',
      },
    ],
    summaryFa:
      'نرم‌افزارهای ETABS، SAP2000، STAAD.Pro، Robot، OpenSees و ABAQUS/ANSYS هر یک جایگاه مهندسی خاص خود را دارند. رمز تحلیل مطمئن، آغاز با مدل مفهومی و برآورد دستی، کنترل دقیق واحدها و هشدارهای تکینگی، ممیزی متقابل با حل دستی و مستندسازی نسخه و محدودیت‌های قانونی نرم‌افزار است.',
    summaryEn:
      'Effective structural simulation pairs conceptual hand bounds before modeling with the right platform (ETABS, SAP2000, STAAD, Robot, OpenSees, ABAQUS/ANSYS), strict unit consistency, zero-pivot triage, independent equilibrium audits, and transparent reporting of version/license boundaries.',
    references: [
      'Cook, R. D., Malkus, D. S., Plesha, M. E., & Witt, R. J. (2001). Concepts and Applications of Finite Element Analysis (4th Ed.), Wiley.',
      'McKenna, F., Fenves, G. L., & Scott, M. H. (OpenSees Framework Documentation, PEER / UC Berkeley).',
      'NIST GCR / ASCE SEI Guides on Nonlinear Structural Analysis & Verification.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: {
      lastReviewedDate: FAC02_LAST_SCIENTIFIC_REVIEW,
      standardDisclaimerFa:
        'مقایسه‌ها و ابزار ممیزی این درس جنبه آموزشی و راستی‌آزمایی مفاهیم مکانیکی دارند؛ انتخاب نسخه مجاز نرم‌افزار و مسئولیت محاسبات اجرایی تماماً بر عهده مهندس محاسب دارای پروانه است.',
      standardDisclaimerEn:
        'Benchmarks and QA diagnostics are strictly educational; licensed project design requires authorized software builds and stamped review by a qualified Structural Engineer.',
      interactiveSandboxType: 'fem_software_lab',
      interactiveSandboxDefaultTab: 'software_workflow_audit',
      beginnerOrientation: {
        whatAndWhyFa:
          'تفاوت بین «اپراتور کلیک‌کن نرم‌افزار» و «مهندس تحلیل‌گر سازه» در توانایی تشخیص درست یا غلط بودن خروجی رایانه است. این درس شیوه انتخاب ابزار درست و ممیزی خروجی را می‌آموزد.',
        whatAndWhyEn:
          'What separates a software button-pusher from a structural analyst is knowing how to verify whether computer output makes physical sense.',
        whatEngineerDoesFa:
          'پیش از مدل‌سازی تخمین دستی می‌زند، سیستم واحد یکتا تنظیم می‌کند، لاگ خطاها را می‌خواند و در پایان تعادل و مقادیر کلیدی را با حل دستی چک می‌کند.',
        whatEngineerDoesEn:
          'Engineers run hand estimates first, enforce consistent units, inspect solver warning logs, and audit final equilibrium and drift.',
        humanProblemSolvedFa:
          'جلوگیری از خطاهای چندبرابری ناشی از اشتباه واحد، تکیه‌گاه غلط یا مش گسسته پیش از رسیدن نقشه به کارگاه ساخت.',
        humanProblemSolvedEn:
          'Catching catastrophic order-of-magnitude unit traps or unstable boundary releases long before structural drawings reach the jobsite.',
        realProjectAppsFa: [
          'کنترل مستقل دفترچه محاسبات ساختمان بلند و پل پیش از تایید نظام مهندسی',
          'اتصال مدل‌های سه‌بعدی اتصالات ویژه به آزمایش‌های المان محدود پیوسته',
        ],
        realProjectAppsEn: [
          'Peer-reviewing high-rise and bridge structural calculation packages',
          'Sub-modeling critical steel joints in continuum FEM alongside global frame models',
        ],
        everydayExamplesFa: [
          'استفاده از برآورد ذهنی هنگام محاسبه فاکتور خرید با ماشین‌حساب (اگر عدد ۱۰ برابر بود فوراً متوجه اشتباه ممیز می‌شوید!)',
        ],
        everydayExamplesEn: [
          'Doing mental order-of-magnitude checks at checkout so a misplaced decimal point is spotted immediately',
        ],
        foundationalTerms: [
          {
            termFa: 'مدل معیار (Verification Benchmark)',
            termEn: 'Verification Benchmark',
            defFa: 'مسئله ساده‌ای با پاسخ تحلیلی معلوم که پیش از اعتماد به مدل پیچیده با نرم‌افزار تست می‌شود.',
            defEn: 'A simple closed-form problem solved first to verify solver conventions, signs, and units.',
          },
        ],
        mathPhysicsPrereqsFa: ['تیر پیوسته و خرپای پایه', 'تبدیل واحدهای SI'],
        mathPhysicsPrereqsEn: ['Basic continuous beams & trusses', 'Consistent SI unit conversions'],
        civilBranchesConnectionFa: 'کاربرد مستقیم در دفاتر طراحی، نظام مهندسی، پالایشگاه‌ها و پژوهشگاه‌های لرزه‌ای.',
        civilBranchesConnectionEn: 'Directly applied across structural consultancies, industrial EPCs, and seismic research labs.',
        toolsAndSoftwareFa: ['ETABS / SAP2000 / STAAD.Pro / Robot', 'OpenSeesPy / ABAQUS / ANSYS', 'تب ۳ آزمایشگاه ۲۱'],
        toolsAndSoftwareEn: ['ETABS / SAP2000 / STAAD.Pro / Robot', 'OpenSeesPy / ABAQUS / ANSYS', 'Lab #21 Tab 3'],
        lessonRoadmapFa: [
          '۱. برآورد دستی پیش از نرم‌افزار',
          '۲. انتخاب نرم‌افزار و سیستم واحد سازگار',
          '۳. خطایابی هشدارها و ممیزی متقابل',
        ],
        lessonRoadmapEn: [
          '1. Pre-software conceptual bounds',
          '2. Software platform selection & unit consistency',
          '3. Solver warning triage & hand cross-audit',
        ],
        readinessQuestions: [
          {
            id: 'rq_sw_1',
            qFa: 'اگر در مدل یک تیر ساده، واکنش‌های تکیه‌گاهی کاملاً درست باشد ولی خیز میانه دهانه ۱۰۰۰ برابر بزرگ‌تر نشان داده شود، محتمل‌ترین خطا چیست؟',
            qEn: 'If a simple beam reports exact support reactions yet 1000× excessive deflection, what is the likeliest input bug?',
            optionsFa: [
              'بارگذاری اشتباه وارد شده است',
              'خطای تبدیل واحد در مدول کشسانی $E$ یا ممان اینرسی $I$ رخ داده است (واکنش سازه معین مستقل از $EI$ است)',
              'نرم‌افزار نتوانسته معادلات تعادل را حل کند',
            ],
            optionsEn: [
              'Applied gravity load magnitude is wrong',
              'A unit-scaling error in $E$ or $I$ occurred (determinate reactions are independent of $EI$, whereas deflection scales with $1/EI$)',
              'The matrix solver failed to converge',
            ],
            correctIndex: 1,
            explanationFa: 'در سازه‌های معین استاتیکی واکنش‌های تکیه‌گاهی فقط به تعادل وابسته‌اند نه به $EI$؛ پس اشتباه در واحد $E$ یا $I$ فقط تغییرمکان را ۱۰۰۰ برابر خراب می‌کند.',
            explanationEn: 'Determinate reactions depend only on equilibrium, leaving $EI$ unit-errors invisible in reactions while blowing up deflections.',
          },
        ],
      },
      beforeYouStartPrereqs: [
        {
          id: 'bys_sw_1',
          conceptFa: 'روش پورتال و تیرهای پیوسته کلاسیک',
          conceptEn: 'Portal Approximation & Classic Continuous Beams',
          quickCheckFa: 'سریع‌ترین تخمین دستی لنگر تکیه‌گاه میانی تیر دو دهانه متقارن چیست؟',
          quickCheckEn: 'What is the fastest closed-form check for a symmetric 2-span continuous beam?',
          remedialTitleFa: 'کران‌های کنترلی دستی برای ممیزی نرم‌افزار',
          remedialTitleEn: 'Hand-Bound Audit Targets',
          remedialBodyFa: 'تیر دو دهانه متقارن دقیقاً $wL^2/8$ و قاب پورتال تیر صلب حدود $VH/4$ در پای ستون می‌دهد.',
          remedialBodyEn: 'Symmetric 2-span beams give exact $wL^2/8$ and stiff-girder portals yield $\\approx VH/4$ at column bases.',
          remedialLatex: '|M_B| = \\frac{wL^2}{8}, \\qquad |M_{\\text{col,base}}| \\approx \\frac{VH}{4}',
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'iw_sw_1',
          level: 'basic',
          titleFa: 'کنترل بنچمارک تیر پیوسته متقارن و قاب پورتال',
          titleEn: 'Hand Benchmark Check for 2-Span Beam & Portal Frame',
          contextFa: 'پیش از باز کردن نرم‌افزار دو مقدار مرجع را روی کاغذ حساب کنید:',
          contextEn: 'Compute two manual benchmark targets before launching your FEM solver:',
          steps: [
            {
              id: 'iwsw1',
              promptFa: 'تیر پیوسته متقارن دو دهانه هرکدام $L=6\\;\\text{m}$ زیر بار $w=24\\;\\text{kN/m}$: مقدار قدرمطلق لنگر تکیه‌گاه میانی ($wL^2/8$) چند kN·m است؟',
              promptEn: 'Symmetric 2-span continuous beam ($L=6\\;\\text{m}, w=24\\;\\text{kN/m}$): compute interior support moment $|M_B|$ (kN·m):',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 108,
              tolerance: 0.5,
              hintFa: '$24 \\times 36 / 8$.',
              hintEn: '$24 \\times 36 / 8$.',
              simplerExampleFa: 'برای $w=10, L=4$: $10\\times 16/8 = 20\\;\\text{kN}\\cdot\\text{m}$.',
              simplerExampleEn: 'For $w=10, L=4$: $10\\times 16/8 = 20\\;\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'در تب ۳ آزمایشگاه ۲۱ حل‌گر Frame2D دقیقاً همین $108.00\\;\\text{kN}\\cdot\\text{m}$ را خروجی می‌دهد.',
              deeperNoteEn: 'Lab #21 Tab 3 Frame2D audit yields exactly $108.00\\;\\text{kN}\\cdot\\text{m}$.',
              remedialNoteFa: 'چون گره وسط به دلیل تقارن نمی‌چرخد، هر دهانه مثل یک تیر یک‌سرگیردار–یک‌سرمفصل است.',
              remedialNoteEn: 'Symmetry clamps rotation at joint B, turning each half into a propped cantilever.',
              misconceptions: [
                { matchRange: [70, 75], feedbackFa: 'برای تیر ساده $wL^2/8$ لنگر میانه است، و در اینجا به خاطر گیرداری گره وسط لنگر منفی تکیه‌گاه $B$ نیز برابر $wL^2/8$ است نه $wL^2/12$!', feedbackEn: 'Symmetric 2-span interior moment is $wL^2/8$, not $wL^2/12$.' },
              ],
              solutionFa: 'هر نرم‌افزار قاب اویلر–برنولی باید دقیقاً $108.00\\;\\text{kN}\\cdot\\text{m}$ بدهد (همخوانی ۱۰۰٪ در تب ۳ آزمایشگاه ۲۱).',
              solutionEn: 'Any Euler–Bernoulli solver must return exactly $108.00\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: '|M_B| = \\frac{24 \\times 6^2}{8} = 108.00\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              id: 'iwsw2',
              promptFa: 'قاب خمشی تک‌دهانه با ارتفاع $H=4\\;\\text{m}$ و بار جانبی $V=40\\;\\text{kN}$: تقریب پورتال برای لنگر پای هر ستون ($VH/4$) چند kN·m است؟',
              promptEn: 'Single-bay portal frame ($H=4\\;\\text{m}, V=40\\;\\text{kN}$): compute Portal Method base moment bound $VH/4$ (kN·m):',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 40,
              tolerance: 0.5,
              hintFa: 'برش در دو ستون مساوی تقسیم شده ($20\\;\\text{kN}$) و نقطه عطف در نیمه ارتفاع ($2\\;\\text{m}$) است.',
              hintEn: 'Half the lateral shear ($20\\;\\text{kN}$) acts with inflection point at mid-height ($2\\;\\text{m}$).',
              simplerExampleFa: 'هر ستون $V/2=20\\;\\text{kN}$ برش و بازوی $H/2=2\\;\\text{m}$ دارد.',
              simplerExampleEn: 'Each column carries $V/2=20\\;\\text{kN}$ times half-height $2\\;\\text{m}$.',
              deeperNoteFa: 'اختلاف $0.7\\%$ نسبت به حل دقیق قاب به‌خاطر انعطاف‌پذیری غیرصفر تیر و تغییرطول محوری است.',
              deeperNoteEn: 'The small $0.7\\%$ difference vs exact Frame2D comes from finite girder stiffness.',
              remedialNoteFa: 'روش پورتال در قاب یک‌دهانه متقارن با پایه گیردار نقطه عطف را در وسط ارتفاع ستون قرار می‌دهد.',
              remedialNoteEn: 'Portal Method places inflection points at mid-height of fixed-base columns.',
              misconceptions: [
                { matchRange: [78, 82], feedbackFa: 'برش بین دو ستون تقسیم می‌شود ($20\\;\\text{kN}$) و نقطه عطف در وسط ارتفاع ($2\\;\\text{m}$) است؛ پس $20\\times 2 = 40$.', feedbackEn: 'Divide $V$ by 2 columns and $H$ by 2 for inflection height.' },
              ],
              solutionFa: 'جواب دقیق `solveFrame2D` با تیر صلب برابر $40.28\\;\\text{kN}\\cdot\\text{m}$ است که تنها $0.7\\%$ با تقریب پورتال اختلاف دارد.',
              solutionEn: 'Exact Frame2D with stiff girder yields $40.28\\;\\text{kN}\\cdot\\text{m}$, confirming a $0.7\\%$ Portal bound.',
              solutionLatex: '|M_{\\text{base}}| \\approx \\frac{40 \\times 4}{4} = 40.00\\;\\text{kN}\\cdot\\text{m}',
            },
          ],
        },
      ],
      physicalInterpretationFa:
        'مقیاس‌پذیری واحدها و تقریب‌های دستی مثل روش پورتال بهترین «نگهبان فیزیکی» در برابر خطاهای خاموش نرم‌افزار هستند؛ اگر برآورد سریع $wL^2/8$ یا $VH/4$ با خروجی جدولی مدل اختلاف شدید داشت، به جای پیش‌فرض گرفتن صحت کامپیوتر، بلافاصله شرایط مرزی، محورهای محلی و واحدهای ورودی را بررسی کنید.',
      physicalInterpretationEn:
        'Hand bounds ($wL^2/8$, $VH/4$, gravity sum) act as physical guardrails against silent software misconfigurations; whenever tabular FEM numbers depart sharply from hand bounds, audit local axes, boundary releases, and unit multipliers immediately.',
      methodComparisonFa:
        'تفاوت بین ابزارهای مهندسی ساختمان (ETABS/Robot)، مهندسی عمومی و پل (SAP2000/STAAD.Pro)، کدهای پژوهشی غیرخطی (OpenSees) و نرم‌افزارهای پیوسته 3D (ABAQUS/ANSYS) نشان می‌دهد هیچ تک‌نرم‌افزاری برای تمام مسائل مهندسی بهینه نیست.',
      methodComparisonEn:
        'No single software fits all problems: building/diaphragm frames favor ETABS/Robot, bridges/cables favor SAP2000/STAAD, fiber seismic research favors OpenSees, and 3D bolted contact/fracture requires ABAQUS/ANSYS.',
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa: 'هم‌ارزی ابعادی از $F = M\\cdot a$ و $\\sigma = F/A$ در سیستم مهندسی بدون تبدیل خودکار به‌دست می‌آید.',
          derivationEn: 'Derived from base Newtonian consistency $F = ma$ and $\\sigma = F/L^2$ in unitless solvers.',
          assumptionsFa: ['ثابت ماندن یک سه‌گانه واحد (نیرو، طول، زمان) در تمام کارت‌های ورودی'],
          assumptionsEn: ['Uniform adherence to one Force–Length–Time triad across geometry, sections, masses, and spectra'],
          limitationsFa: ['تغییر واحد شتاب گرانش $g$ هنگام ورود شتاب‌نگاشت (g vs m/s² vs mm/s²) بسیار رایج و خطرساز است'],
          limitationsEn: ['Mixing ground-motion units ($g$ vs $\\text{m/s}^2$ vs $\\text{mm/s}^2$) scales seismic forces drastically'],
          standardBasis: 'OpenSees / CSI Reference Manual',
        },
      ],
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'سطح مقدماتی — کنترل واحدهای سازگار در سیستم N–mm و kN–m',
          levelEn: 'Basic — Consistent Unit Verification Across Triads',
          standardBasisFa: 'مبحث ۱۵۶ (ورود و خروج داده)',
          standardBasisEn: 'Topic 156 (Unit Systems)',
          titleFa: 'تبدیل خواص تیر فولادی IPE300 ($I_x=8360\\;\\text{cm}^4, E=200\\;\\text{GPa}$) برای مدل OpenSees (N–mm)',
          titleEn: 'Converting IPE300 Properties ($I_x=8360\\;\\text{cm}^4, E=200\\;\\text{GPa}$) to OpenSees (N–mm)',
          givenFa: 'مشخصات استاندارد فولاد در کاتالوگ: $E=200\\;\\text{GPa}$ و $I_x=8360\\;\\text{cm}^4$. مقادیر صحیح جهت ورود به اسکریپت N–mm چیست؟',
          givenEn: 'Given $E=200\\;\\text{GPa}$ and $I_x=8360\\;\\text{cm}^4$, convert to consistent N–mm solver inputs.',
          assumptionsFa: ['سیستم مبنا: نیرو بر حسب N و طول بر حسب mm'],
          assumptionsEn: ['Consistent base units: Force = N, Length = mm'],
          steps: [
            {
              fa: 'تبدیل $E$ به $\\text{MPa} = \\text{N/mm}^2$ و $I_x$ به $\\text{mm}^4$ ($1\\;\\text{cm}^4 = 10^4\\;\\text{mm}^4$):',
              en: 'Convert $E$ to $\\text{N/mm}^2$ and $I_x$ to $\\text{mm}^4$:',
              latex: 'E = 200\\times 10^3 = 200000\\;\\text{N/mm}^2,\\qquad I_x = 8360 \\times 10^4 = 8.36\\times 10^7\\;\\text{mm}^4',
            },
          ],
          answerFa: 'اعداد ورودی صحیح: `E = 2.0e5` و `I = 8.36e7`. هر ضریب اشتباه در توان ۱۰ بلافاصله خیز را مضروب می‌کند.',
          answerEn: 'Correct OpenSees N–mm inputs are `E = 2.0e5` and `I = 8.36e7`.',
        },
        {
          level: 'intermediate',
          levelFa: 'سطح متوسط — عیب‌یابی اختلاف نرم‌افزار در مدل قاب پورتال با تکیه‌گاه مفصلی در برابر گیردار',
          levelEn: 'Intermediate — Diagnosing Support Idealization Discrepancy',
          standardBasisFa: 'مباحث ۱۵۷–۱۵۸',
          standardBasisEn: 'Topics 157–158',
          titleFa: 'افزایش ناگهانی دریفت جانبی در مقایسه دست‌و‌پا با ETABS',
          titleEn: 'Resolving a 4× Drift Mismatch Between Hand Portal Check and Software Output',
          givenFa: 'مدل قاب با فرض تکیه‌گاه گیردار روی کاغذ بررسی شد، اما در خروجی نرم‌افزار دریفت طبقه حدود ۴ برابر بزرگ‌تر و لنگر پای ستون صفر است.',
          givenEn: 'Manual portal calculation assumed fixed bases, yet software output yields ~4× drift and zero column-base moment.',
          assumptionsFa: ['ستون‌های هم‌سختی با تیر صلب؛ تفاوت فقط در قید دوران گره پایه'],
          assumptionsEn: ['Stiff girder; discrepancy isolated to base rotational restraint'],
          steps: [
            {
              fa: 'مقایسه سختی جانبی قاب یک‌طبقه با پایه گیردار ($12EI_c/H^3$) در برابر پایه مفصلی ($3EI_c/H^3$):',
              en: 'Compare lateral stiffness of fixed-base ($12EI_c/H^3$) vs pinned-base ($3EI_c/H^3$) portal columns:',
              latex: '\\frac{\\Delta_{\\text{pinned}}}{\\Delta_{\\text{fixed}}} = \\frac{12EI_c/H^3}{3EI_c/H^3} = 4.0',
            },
          ],
          answerFa: 'علت دقیقاً تعریف شدن پیش‌فرض تکیه‌گاه مفصلی (Pinned) در نرم‌افزار است که لنگر پایه را صفر و دریفت را دقیقاً ۴ برابر می‌کند.',
          answerEn: 'Default pinned bases in the software set base moment to zero and multiply lateral sway by exactly $4\\times$.',
        },
        {
          level: 'advanced',
          levelFa: 'سطح پیشرفته — مستندسازی و ممیزی گزارش تحلیلی پروژه (مباحث ۱۵۸–۱۶۰)',
          levelEn: 'Advanced — Reproducible Peer-Audit Checklist & Licensing Scope',
          standardBasisFa: 'مباحث ۱۵۸–۱۶۰',
          standardBasisEn: 'Topics 158–160',
          titleFa: 'تنظیم جدول خلاصه ممیزی فنی برای تحویل دفترچه تحلیل سازه',
          titleEn: 'Structuring an Auditable QA Sign-Off Table for Structural Submittals',
          givenFa: 'مهندس ناظر درخواست تایید صحت مدل کامپیوتری یک سوله خرپایی و قاب اداری مجاور آن را دارد.',
          givenEn: 'A peer reviewer requests verification evidence for a truss canopy and adjacent office frame model.',
          assumptionsFa: ['رعایت استقلال بررسی، شفافیت نسخه و کنترل تعادل'],
          assumptionsEn: ['Independent check, version logging, and global equilibrium bounds'],
          steps: [
            {
              fa: 'چهار ردیف اجباری گزارش: (۱) ثبت نام و Build دقیق نرم‌افزار، (۲) درصد جرم مشارکتی مودال $>90\\%$، (۳) باقیمانده تعادل $\\sum R_y \\approx \\sum W$ و (۴) مقایسه نمونه‌ای تیر و ستون با دست‌نوشته.',
              en: 'Log: (1) Exact software version/build, (2) $\\ge 90\\%$ modal mass participation, (3) $\\sum R_y = \\sum W$ within $<0.1\\%$, and (4) hand member spot-checks.',
              latex: '\\left|\\frac{\\sum R_y - \\sum W_{\\text{gravity}}}{\\sum W_{\\text{gravity}}}\\right| < 0.001,\\qquad |\\text{Diff}_{\\text{hand}}| < 2\\%',
            },
          ],
          answerFa: 'مستندسازی شفاف این چهار شاخص همراه با ذکر صریح مرز اختیارات نسخه نرم‌افزار و امضای مهندس مسئول، گزارش را از نظر فنی و حقوقی کامل می‌کند.',
          answerEn: 'Documenting these four quantitative gates alongside explicit software license/version bounds ensures peer-review readiness.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_sw_1',
          titleFa: 'درس‌آموخته واقعی از تداخل واحد kN–m و Tonf–m در وزن لرزه‌ای',
          titleEn: 'Real-World Lesson: Mixing Metric Tonf and kN in Gravity-to-Mass Conversion',
          contextFa: 'ممیزی کنترل وزن لرزه‌ای و برش پایه در یک ساختمان بتنی طبقه‌ای',
          contextEn: 'Gravity-to-mass base shear audit on a multi-story concrete frame',
          isHypothetical: true,
          standardBasis: 'NIST / ASCE SEI Verification Guidance',
          problemFa: 'یک مدل ساختمانی برش پایه حدود ۱۰ برابر کوچک‌تر از انتظار نشان داد زیرا چگالی بتن در واحد Tonf به‌جای kN وارد شده بود.',
          problemEn: 'Why did a building model report ~10× undersized seismic base shear despite correct geometry?',
          solutionSummaryFa:
            'مجموع واکنش ثقلی $\\sum R_y$ در کنترل اولیه ۱۰ برابر کمتر از برآورد دستی مساحت طبقات بود؛ اصلاح وزن واحد حجم از $2.4$ به $24\\;\\text{kN/m}^3$ وزن لرزه‌ای را اصلاح کرد.',
          solutionSummaryEn:
            'Total vertical reaction $\\sum R_y$ flagged 10% of expected dead weight; updating density from $2.4$ to $24\\;\\text{kN/m}^3$ restored valid seismic shear.',
          lessonsLearnedFa: [
            'کنترل جمع کل واکنش تکیه‌گاهی زیر بار ثقلی ($1.0 D$) سریع‌ترین و مطمئن‌ترین آزمون ضدخطای واحد در دنیاست.',
          ],
          lessonsLearnedEn: [
            'Checking total vertical support reactions under 1.0 Dead Load against hand floor-area takeoff instantly catches unit bugs.',
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'te_sw_1',
          category: 'conceptual',
          categoryFa: 'انتخاب نرم‌افزار',
          categoryEn: 'Software Selection',
          questionFa: 'برای تحلیل تاریخچه زمانی غیرخطی با مدل الیافی ستون‌ها (Fiber Hinge) و تکرار ۱۰۰ رکورد زلزله به‌صورت خودکار با پایتون، کدام نرم‌افزار از گروه ن بهینه‌تر است؟',
          questionEn: 'Which platform in Group N is purpose-built for scripted Python automation of 100 nonlinear fiber-section seismic time histories?',
          solutionFa: 'OpenSees / OpenSeesPy؛ زیرا امکان حلقه‌نویسی مستقیم پایتون، مصالح هیسترزیس و تغییر پارامتریک سریع را بدون محدودیت GUI فراهم می‌کند.',
          solutionEn: 'OpenSees / OpenSeesPy, offering native Python scripting, fiber beam-columns, and parametric batch execution.',
        },
        {
          id: 'te_sw_2',
          category: 'combined',
          categoryFa: 'عیب‌یابی خطا',
          categoryEn: 'Solver Diagnostics',
          questionFa: 'اگر در مدل قاب سه‌بعدی، تیر فرعی دو سر مفصل خطای "Spinning member about local axis 1" بدهد، کدام درجه آزادی بیش‌ازحد رها شده است؟',
          questionEn: 'If a pinned secondary beam in a 3D frame triggers a "Spinning member about local axis 1" warning, which end release caused the mechanism?',
          solutionFa: 'پیچش ($T / M_1 / R_x$) هم‌زمان در هر دو انتها رها شده است؛ برای تیر مفصلی فقط خمش $M_2$ و $M_3$ باید در دو سر آزاد شوند و پیچش حداقل در یک سر مقید بماند.',
          solutionEn: 'Torsion ($M_1 / R_x$) was released at BOTH ends simultaneously; keep torsion fixed at least at one end while releasing $M_2, M_3$.',
        },
      ],
      glossaryAdditions: [
        { termFa: 'فایل لاگ حل‌گر (.LOG / .E2K / .STD)', termEn: 'Solver Diagnostic Log', noteFa: 'گزارش عددی هشدارهای پیوت صفر، همگرایی و جرم مشارکتی', noteEn: 'Numerical run log exposing zero pivots, conditioning ratios, and convergence' },
        { termFa: 'بازبینی همتا (Peer Review)', termEn: 'Independent Peer Review', noteFa: 'ممیزی محاسبات و مدل توسط مهندس دوم پیش از صدور نقشه نهایی', noteEn: 'Independent verification by a second qualified structural engineer' },
      ],
      bibliographyIds: ['bib_cook_fem', 'bib_opensees_docs', 'bib_mit_ocw', 'bib_asce_sei_nist'],
      qualityRubric: { depth25: 25, fromZero20: 20, examples15: 15, practical15: 15, refs10: 10, practice10: 10, ux5: 5 },
    },
  },
};
