/**
 * Phase 6 Academic Lesson for Faculty 2 (Structural Analysis — CE-200)
 * Group E (Topics 43–52): Energy Methods, Virtual Work, Unit-Load Theorem,
 * Castigliano's 1st & 2nd Theorems (incl. Least Work), Maxwell–Betti Reciprocity,
 * and Minimum Total Potential Energy.
 *
 * Follows the full 22-block lesson specification cleanly with zero placeholder content.
 */

import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC02_LAST_SCIENTIFIC_REVIEW } from './fac02_core_curriculum';

export const FAC02_BEAM_DEFLECTION_LAB_LESSONS: Record<string, StandardUniversityLesson> = {
  f2_energy_methods: {
    subtopicId: 'f2_energy_methods',
    facultyId: 'fac02',
    code: 'SA-220',
    titleFa: 'روش‌های انرژی (کار مجازی، بار واحد، کاستیلیانو، ماکسول–بتی و کمینه پتانسیل)',
    titleEn: 'Energy Methods (Virtual Work, Unit Load, Castigliano, Maxwell–Betti & Potential Energy)',
    prerequisitesFa: [
      'تعادل استاتیکی و ترسیم نمودارهای $N, V, M$ در تیرها، خرپاها و قاب‌های معین (SA-210 تا SA-212)',
      'قانون هوک، مدول الاستیسیته $E$، سختی محوری $EA$ و سختی خمشی $EI$',
      'انتگرال‌گیری پایه چندجمله‌ای‌ها و مشتق‌گیری جزئی تابع چندمتغیره ($\\partial U / \\partial P_i$)',
    ],
    prerequisitesEn: [
      'Static equilibrium and $N, V, M$ diagrams for determinate beams, trusses, and frames (SA-210–212)',
      'Hooke’s law, Young’s modulus $E$, axial rigidity $EA$, and flexural rigidity $EI$',
      'Basic polynomial definite integrals and partial derivatives ($\\partial U / \\partial P_i$)',
    ],
    learningObjectivesFa: [
      'تفکیک دقیق کار خارجی واقعی ($W_e = \\frac{1}{2}P\\Delta$) از انرژی کرنشی کشسان داخلی ($U$) و درک عامل $\\frac{1}{2}$ در بارگذاری شبه‌استاتیکی',
      'استفاده از اصل کار مجازی و قضیه بار واحد برای محاسبه خیز و دوران در تیرها، خرپاها ($\\sum nNL/EA$) و قاب‌ها ($\\int mM/EI\\,dx$)',
      'به‌کارگیری قضیه اول و دوم کاستیلیانو ($\\Delta_i = \\partial U/\\partial P_i$) و روش کمترین کار ($\\partial U/\\partial X_1 = 0$) در تحلیل سازه‌های نامعین ($D_s=1$)',
      'اثبات و کاربرد تقارن ماکسول–بتی ($\\delta_{ij} = \\delta_{ji}$) و اصل کمینه انرژی پتانسیل کل ($\\Pi = U + \\Omega, \\delta\\Pi = 0$)',
      'مقایسه کمی سهم انرژی خمشی در برابر محوری در قاب‌ها و کنترل مستقل تغییرشکل با روش‌های هندسی و تعادل کار–انرژی',
    ],
    learningObjectivesEn: [
      'Distinguish external real work ($W_e = \\frac{1}{2}P\\Delta$) from internal elastic strain energy ($U$) and explain the $1/2$ quasi-static factor',
      'Compute beam, truss ($\\sum nNL/EA$), and frame ($\\int mM/EI\\,dx$) deflections and slopes via the Unit-Load Virtual Work theorem',
      'Apply Castigliano’s 1st & 2nd theorems ($\\Delta_i = \\partial U/\\partial P_i$) and Least Work ($\\partial U/\\partial X_1 = 0$) to indeterminate structures',
      'Prove and verify Maxwell–Betti reciprocity ($\\delta_{ij} = \\delta_{ji}$) and Stationary Minimum Potential Energy ($\\Pi = U + \\Omega, \\delta\\Pi = 0$)',
      'Quantify axial vs. flexural strain energy contributions in frames and cross-check answers via Castigliano and work-energy balance',
    ],
    introductionFa:
      'روش‌های انرژی یکی از زیباترین و عام‌ترین ابزارهای تحلیل سازه هستند؛ زیرا به‌جای حل مستقیم معادلات دیفرانسیل پیوسته برای کل دهانه، یک کمیت اسکالر (انرژی یا کار) را محاسبه می‌کنند و با آن دقیقاً تغییرمکان یا دوران «همان نقطه و جهت دلخواه» را در تیر، خرپا، قاب یا حتی سازه قوسی به دست می‌آورند. علاوه بر این، ریشه ریاضی روش اجزای محدود (FEM) و تقارن تمام ماتریس‌های سختی و انعطاف‌پذیری در مهندسی سازه مستقیماً بر اصل کار مجازی و کمینه انرژی پتانسیل کل استوار است.',
    introductionEn:
      'Energy methods offer a unified, scalar framework across beams, trusses, frames, and arches: instead of solving piecewise differential equations across every span, virtual work and Castigliano theorems directly extract any target joint displacement or rotation, while Minimum Potential Energy provides the variational backbone of Finite Element Analysis (FEM).',
    conceptualExplanationFa: [
      '۱) کار واقعی در برابر انرژی کرنشی کشسان (مبحث ۴۳): اگر نیروی $P$ به‌تدریج و شبه‌استاتیکی از صفر تا مقدار نهایی افزایش یابد، نمودار نیرو–تغییرمکان یک مثلث است و کار خارجی واقعی برابر $W_e = \\frac{1}{2}P\\Delta$ می‌شود. در یک جسم خطی–کشسان بدون اتلاف، تمام این کار به انرژی کرنشی قابل بازیابی $U = \\int \\frac{M^2}{2EI}\\,dx + \\sum \\frac{N^2 L}{2EA}$ تبدیل می‌شود (بر خلاف کار مجازی که در آن بار واحد $P_v=1$ از پیش حضور دارد و با ضریب $1$ ضربدر تغییرمکان واقعی $\\Delta$ می‌شود!).',
      '۲) اصل کار مجازی و قضیه بار واحد (مباحث ۴۴ تا ۴۶ و ۵۰): برای یافتن جابه‌جایی یک نقطه در جهت دلخواه، دو سیستم مستقل را با هم زوج می‌کنیم: «سیستم واقعی» (تحت بارهای واقعی با نیروهای داخلی $M, N$ و انحنا/کرنش واقعی) و «سیستم مجازی» (فقط یک بار واحد $P_v=1$ یا لنگر واحد $M_v=1$ در نقطه و راستای مجهول، با نیروهای داخلی $m, n$). برابری کار مجازی خارجی و داخلی ($\\delta W_e = \\delta U$) رابطه طلایی $1\\cdot\\Delta = \\int \\frac{m M}{EI}\\,dx + \\sum \\frac{n N L}{EA}$ را می‌دهد.',
      '۳) قضایای کاستیلیانو و روش کمترین کار (مباحث ۴۷ و ۵۱): قضیه اول بیان می‌کند مشتق انرژی کرنشی بر حسب تغییرمکان گره، نیروی متناظر است ($P_i = \\partial U/\\partial \\Delta_i$) که پایه استخراج ماتریس سختی است. قضیه دوم کاستیلیانو در سازه‌های خطی بیان می‌کند مشتق انرژی کرنشی بر حسب نیروی خارجی $P_i$ دقیقاً تغییرمکان هم‌راستا با آن نیرو است ($\\Delta_i = \\partial U/\\partial P_i$). اگر سازه نامعین با مجهول اضافی $X_1$ (در تکیه‌گاه صلب یا برش در عضو) باشد، جابه‌جایی نسبی در محل مجهول صفر است؛ پس $\\partial U/\\partial X_1 = 0$ (اصل کمترین کار).',
      '۴) تقارن ماکسول–بتی و اصل کمینه انرژی پتانسیل کل (مباحث ۴۸ و ۴۹): در هر سازه خطی–کشسان، تغییرمکان نقطه $i$ بر اثر بار واحد در $j$ برابر با تغییرمکان نقطه $j$ بر اثر بار واحد در $i$ است ($\\delta_{ij} = \\delta_{ji}$). همچنین اگر کل تغییرمکان‌های سازگار هندسی را در نظر بگیریم، سازه تنها در نقطه‌ای به تعادل پایدار می‌رسد که پتانسیل کل $\\Pi = U + \\Omega$ کمینه باشد ($\\delta\\Pi = 0$ و $\\delta^2\\Pi > 0$).',
      '۵) مقایسه تغییرشکل خمشی، محوری و برشی در قاب‌ها و تیرها (مبحث ۵۲): در تیرهای لاغر با نسبت دهانه به عمق $L/h \\ge 10$، سهم انرژی کرنشی برشی کمتر از ۱٪ است و در قاب‌های خمشی متعارف سهم تغییرطول محوری ستون‌ها نیز اغلب کمتر از ۱٪ خیز خمشی است، اما در خرپاها و پایه‌های بسیار باریک باید جمله محوری $nNL/EA$ حتماً حفظ شود.',
    ],
    conceptualExplanationEn: [
      '1) Real External Work vs. Elastic Strain Energy (Topic 43): Under quasi-static loading from $0$ to $P$, external work equals the area under the linear $P\\text{-}\\Delta$ triangle ($W_e = \\frac{1}{2}P\\Delta$). In a conservative elastic body, $W_e$ converts completely into recoverable strain energy $U$. By contrast, virtual work applies a constant unit virtual load $P_v=1$ riding through the real deflection $\\Delta$, yielding $1\\cdot\\Delta$ without the $1/2$ factor.',
      '2) Principle of Virtual Work & Unit-Load Theorem (Topics 44–46, 50): Virtual work pairs an equilibrium virtual force system ($P_v=1 \\to m, n$) with a geometrically compatible real displacement field ($M, N \\to \\Delta, \\theta$). Equating external and internal virtual work ($\\delta W_e = \\delta U$) produces $1\\cdot\\Delta = \\int \\frac{m M}{EI}\\,dx + \\sum \\frac{n N L}{EA}$.',
      '3) Castigliano’s 1st & 2nd Theorems and Least Work (Topics 47, 51): Castigliano’s 1st theorem states $P_i = \\partial U/\\partial \\Delta_i$ (foundation of stiffness matrices). His 2nd theorem gives $\\Delta_i = \\partial U/\\partial P_i$ via $\\int \\frac{M}{EI}\\frac{\\partial M}{\\partial P_i}dx$. When a redundant $X_1$ acts at an immovable support or cut, $\\partial U/\\partial X_1 = 0$ (Least Work).',
      '4) Maxwell–Betti Reciprocity & Stationary Potential Energy (Topics 48–49): Commutativity of $\\int m_i m_j/EI\\,dx$ guarantees $\\delta_{ij} = \\delta_{ji}$ (symmetric $[F]$ and $[K]$). Total Potential Energy $\\Pi = U + \\Omega$ achieves equilibrium uniquely at stationary minimum $\\delta\\Pi = 0$ with positive second variation $\\delta^2\\Pi > 0$.',
      '5) Axial vs. Bending Energy & Independent Verification (Topic 52): In slender beams ($L/h \\ge 10$) and frames, bending dominates ($>99\\%$ of $\\Delta$), whereas trusses store $100\\%$ in axial bars ($nNL/EA$). Always verify signs, dimensions, work balance ($U = W_e$), and independent geometric/Castigliano checks.',
    ],
    definitions: [
      {
        termFa: 'انرژی کرنشی کشسان ($U$)',
        termEn: 'Elastic Strain Energy ($U$)',
        defFa: 'انرژی پتانسیل درونی ذخیره‌شده در جسم تغییرشکل‌یافته که در محدوده کشسان برابر $\\frac{1}{2}\\int (M^2/EI)\\,dx + \\frac{1}{2}\\sum (N^2L/EA)$ و همواره مثبت است.',
        defEn: 'Recoverable internal elastic energy stored during deformation; always strictly positive ($U \\ge 0$).',
      },
      {
        termFa: 'قضیه بار واحد (Unit-Load Theorem)',
        termEn: 'Unit-Load Virtual Work Theorem',
        defFa: 'روشی که با اعمال نیروی واحد مجازی ($P_v=1$) یا زوج‌نیروی واحد ($M_v=1$) در جهت تغییرمکان مجهول، انتگرال کار مجازی داخلی را مستقیماً برابر با خیز یا دوران می‌گذارد.',
        defEn: 'Applies a dummy unit load ($P_v=1$) or couple ($M_v=1$) along the target DOF to compute $\\Delta$ or $\\theta$ directly.',
      },
      {
        termFa: 'قضیه دوم کاستیلیانو و کمترین کار',
        termEn: 'Castigliano’s 2nd Theorem & Least Work',
        defFa: 'تغییرمکان هر نقطه برابر مشتق جزئی انرژی کرنشی کل بر حسب بار متمرکز متناظر در همان نقطه است ($\\Delta_i = \\partial U/\\partial P_i$) و برای نیروی اضافی سازه نامعین $\\partial U/\\partial X_1 = 0$ برقرار است.',
        defEn: 'Yields $\\Delta_i = \\partial U/\\partial P_i$; for redundant $X_1$, zero relative displacement enforces $\\partial U/\\partial X_1 = 0$.',
      },
      {
        termFa: 'اصل کمینه انرژی پتانسیل کل ($\\Pi = U + \\Omega$)',
        termEn: 'Minimum Total Potential Energy ($\\Pi = U + \\Omega$)',
        defFa: 'مجموع انرژی کرنشی درونی $U$ و پتانسیل بارهای خارجی $\\Omega = -\\sum P_i \\Delta_i$ که در وضعیت تعادل پایدار به مقدار کمینه می‌رسد ($\\delta\\Pi = 0$).',
        defEn: 'Sum of internal strain energy $U$ and load potential $\\Omega = -\\sum P_i\\Delta_i$; stationary minimum defines stable equilibrium.',
      },
    ],
    formulas: [
      {
        nameFa: 'قضیه کار مجازی (روش بار واحد برای تیر، خرپا و قاب)',
        nameEn: 'Unit-Load Virtual Work Equation (Beams, Trusses & Frames)',
        latex: '1\\cdot \\Delta \\;(\\text{or } 1\\cdot\\theta) = \\int_0^L \\frac{m(x)\\,M(x)}{EI}\\,dx + \\sum_{k=1}^{m} \\frac{n_k\\,N_k\\,L_k}{E_k A_k}',
        symbolsFa: '$M(x), N_k$: لنگر خمشی و نیروی محوری ناشی از بارهای واقعی؛ $m(x), n_k$: لنگر و نیروی محوری ناشی از بار واحد مجازی؛ $EI$: سختی خمشی؛ $EA$: سختی محوری.',
        symbolsEn: '$M(x), N_k$: real bending moment and axial force; $m(x), n_k$: virtual unit-load internal moment and axial force.',
      },
      {
        nameFa: 'قضیه دوم کاستیلیانو و اصل کمترین کار ($D_s \\ge 1$)',
        nameEn: 'Castigliano’s 2nd Theorem & Theorem of Least Work',
        latex: '\\Delta_i = \\frac{\\partial U}{\\partial P_i} = \\int_0^L \\frac{M}{EI}\\frac{\\partial M}{\\partial P_i}\\,dx + \\sum \\frac{N L}{EA}\\frac{\\partial N}{\\partial P_i}, \\qquad \\frac{\\partial U}{\\partial X_1} = 0',
        symbolsFa: '$U$: انرژی کرنشی کل بر حسب بارهای واقعی $P_i$ و مجهول اضافی $X_1$. اگر در نقطه هدف بار واقعی وجود نداشته باشد، بار مجازی $Q \\to 0$ تعریف می‌کنیم.',
        symbolsEn: '$U$: strain energy expressed in terms of applied loads $P_i$ and redundant $X_1$. Use a dummy load $Q \\to 0$ when no load acts at the DOF.',
      },
      {
        nameFa: 'اصل کمینه انرژی پتانسیل کل و تقارن ماکسول–بتی',
        nameEn: 'Minimum Total Potential Energy & Maxwell–Betti Reciprocity',
        latex: '\\Pi(\\mathbf{v}) = U(\\mathbf{v}) + \\Omega(\\mathbf{v}) = \\frac{1}{2}\\mathbf{v}^T\\mathbf{K}\\mathbf{v} - \\mathbf{P}^T\\mathbf{v}, \\quad \\delta\\Pi = 0 \\implies \\mathbf{K}\\mathbf{v}=\\mathbf{P}, \\quad \\delta_{ij}=\\delta_{ji}',
        symbolsFa: '$\\Pi$: انرژی پتانسیل کل؛ $\\Omega = -\\mathbf{P}^T\\mathbf{v}$: پتانسیل بارهای پایستار؛ $\\delta_{ij}$: تغییرمکان نقطه $i$ از بار واحد در $j$.',
        symbolsEn: '$\\Pi$: total potential energy; $\\Omega = -\\mathbf{P}^T\\mathbf{v}$: external load potential; $\\delta_{ij}$: flexibility reciprocity.',
      },
    ],
    units: [
      { quantityFa: 'کار و انرژی کرنشی ($W_e, U, \\Pi$)', quantityEn: 'Work & Strain Energy', siUnit: 'kN·m = kJ', noteFa: '1 kN·m دقیقاً برابر 1 kJ (کیلوژول) است', noteEn: '1 kN·m = 1 kJ' },
      { quantityFa: 'تغییرمکان انتقالی ($\\Delta$)', quantityEn: 'Linear Deflection', siUnit: 'm, mm', noteFa: 'حاصل انتگرال بر حسب m است؛ ضرب در ۱۰۰۰ ⇒ mm', noteEn: 'Result in m; ×1000 gives mm' },
      { quantityFa: 'دوران مقطع ($\\theta$)', quantityEn: 'Section Rotation', siUnit: 'rad, mrad', noteFa: 'حاصل با $M_v=1\\;\\text{kN}\\cdot\\text{m}$ به رادیان است', noteEn: 'Unit couple gives radians' },
      { quantityFa: 'سختی محوری ($EA$) و خمشی ($EI$)', quantityEn: 'Axial EA & Flexural EI', siUnit: 'kN , kN·m²', noteFa: 'ثبات واحد در تمام جملات حیاتی است', noteEn: 'Consistent kN & m prevents 10³ errors' },
    ],
    workedExample: {
      titleFa: 'خیز و دوران سر آزاد طره تحت بار گسترده و متمرکز با بار واحد و کنترل کاستیلیانو',
      titleEn: 'Cantilever Tip Deflection & Rotation via Unit-Load and Castigliano Verification',
      givenFa: 'یک تیر طره $AB$ به طول $L = 4\\;\\text{m}$ در انتهای $A$ گیردار و در $B$ آزاد است. بار گسترده $w = 6\\;\\text{kN/m}$ به سمت پایین و بار متمرکز $P = 20\\;\\text{kN}$ در سر آزاد $B$ وارد می‌شود. سختی خمشی $EI = 16000\\;\\text{kN}\\cdot\\text{m}^2$ ثابت است.',
      givenEn: 'Cantilever beam $AB$ ($L = 4\\;\\text{m}$, fixed at $A$, free at $B$) carries downward UDL $w = 6\\;\\text{kN/m}$ plus tip point load $P = 20\\;\\text{kN}$. $EI = 16000\\;\\text{kN}\\cdot\\text{m}^2$.',
      steps: [
        {
          fa: 'گام ۱: نوشتن معادله لنگر خمشی واقعی $M(s)$ با مبدأ $s=0$ در سر آزاد $B$',
          en: 'Step 1: Express real bending moment $M(s)$ with $s=0$ at free tip $B$',
          latex: 'M(s) = -P s - \\frac{w s^2}{2} = -20s - 3s^2\\;(\\text{kN}\\cdot\\text{m}),\\qquad 0 \\le s \\le 4\\;\\text{m}',
        },
        {
          fa: 'گام ۲: اعمال بار واحد مجازی رو به پایین $P_v = 1\\;\\text{kN}$ در $B$ و انتگرال‌گیری خیز $\\Delta_B$',
          en: 'Step 2: Apply virtual unit load $P_v=1\\;\\text{kN}$ downward at $B$ and integrate $\\Delta_B$',
          latex: 'm(s)=-s \\implies \\Delta_B = \\int_0^4 \\frac{(-20s-3s^2)(-s)}{16000}\\,ds = \\frac{1}{16000}\\left[\\frac{20(4)^3}{3} + \\frac{3(4)^4}{4}\\right] = \\frac{426.67+192.00}{16000} = 0.03867\\;\\text{m} = 38.67\\;\\text{mm}',
        },
        {
          fa: 'گام ۳: اعمال لنگر واحد ساعتگرد $M_v = 1\\;\\text{kN}\\cdot\\text{m}$ در $B$ برای محاسبه شیب $\\theta_B$',
          en: 'Step 3: Apply unit clockwise couple $M_v=1\\;\\text{kN}\\cdot\\text{m}$ at $B$ to obtain rotation $\\theta_B$',
          latex: 'm_\\theta(s)=-1 \\implies \\theta_B = \\int_0^4 \\frac{(-20s-3s^2)(-1)}{16000}\\,ds = \\frac{160.0 + 64.0}{16000} = 0.01400\\;\\text{rad} = 14.00\\;\\text{mrad}',
        },
        {
          fa: 'گام ۴: کنترل مستقل با قضیه دوم کاستیلیانو $\\partial U / \\partial P$',
          en: 'Step 4: Independent verification via Castigliano’s 2nd theorem $\\partial U / \\partial P$',
          latex: '\\frac{\\partial M}{\\partial P} = -s = m(s) \\implies \\frac{\\partial U}{\\partial P} = \\frac{P L^3}{3EI} + \\frac{w L^4}{8EI} = 26.67 + 12.00 = 38.67\\;\\text{mm}',
        },
      ],
      answerFa: 'پاسخ نهایی: خیز سر آزاد $\\Delta_B = 38.67\\;\\text{mm}$ رو به پایین و دوران $\\theta_B = 14.00\\;\\text{mrad}$ ساعتگرد است. علامت مثبت هر دو مقدار تأیید می‌کند که جهت فرض‌شده برای بار و کوپل واحد صحیح بوده است.',
      answerEn: 'Answer: $\\Delta_B = 38.67\\;\\text{mm}$ downward and $\\theta_B = 14.00\\;\\text{mrad}$ clockwise. Positive outputs confirm the assumed unit-load directions.',
    },
    diagramType: 'struct_energy_virtual_work',
    diagramCaptionFa: 'هم‌زمانی سیستم واقعی $M(x)$ با سیستم بار واحد مجازی $m(x)$ و ناحیه مثلث کار خارجی $W_e = U = \\frac{1}{2}P\\Delta$.',
    diagramCaptionEn: 'Paired real moment $M(x)$, virtual unit-load moment $m(x)$, and the real work-energy triangle $W_e = U = \\frac{1}{2}P\\Delta$.',
    visualFigures: [
      {
        src: '/images/mechanics/mech_beam_bending_rig.webp',
        titleFa: 'آزمایشگاه خمش تیر و سنجش تغییرمکان الاستیک تحت بار متمرکز',
        titleEn: 'Flexural Beam Rig Measuring Elastic Deflection Under Point Loading',
        captionFa:
          'کار انجام‌شده توسط جک بارگذاری روی تیر کشسان ($W_e = \\frac{1}{2}P\\Delta$) دقیقاً برابر با انرژی کرنشی ذخیره‌شده خمشی ($U = \\int M^2/2EI\\,dx$) در طول دهانه است.',
        captionEn:
          'Work performed by the actuator ($W_e = \\frac{1}{2}P\\Delta$) converts completely into stored flexural strain energy ($U = \\int M^2/2EI\\,dx$).',
        kind: 'lab_setup',
      },
      {
        src: '/images/mechanics/mech_tensile_utm_specimen.webp',
        titleFa: 'دستگاه آزمایش کشش تک‌محوری و ناحیه انرژی کرنشی کشسان زیر نمودار نیرو–تغییرطول',
        titleEn: 'Uniaxial Tensile Rig Showing Elastic Strain Energy Triangle Below Load-Elongation Curve',
        captionFa:
          'برای یک عضو محوری خرپا، انرژی کرنشی ذخیره شده $U_k = \\frac{N_k^2 L_k}{2E_k A_k}$ برابر سطح مثلث زیر منحنی خطی نیرو–کشیدگی بوده و پایه فرمول $\\sum nNL/EA$ است.',
        captionEn:
          'For an axial bar, stored elastic energy $U_k = N_k^2 L_k / (2E_k A_k)$ equals the linear load-elongation triangle, grounding $\\sum nNL/EA$.',
        kind: 'lab_setup',
      },
    ],
    commonMistakesFa: [
      'ضرب کردن عبارت کار مجازی در ضریب $\\frac{1}{2}$: عبارت $\\frac{1}{2}$ فقط متعلق به کار «واقعی» ($W_e = \\frac{1}{2}P\\Delta$) است و در کار مجازی بار واحد ($1\\cdot\\Delta = \\int mM/EI\\,dx$) ظاهر نمی‌شود.',
      'تغییر مبدأ یا جهت مختصات $s$ بین نمودار $M(s)$ واقعی و نمودار $m(s)$ مجازی که باعث منفی شدن یا غلط درآمدن انتگرال می‌شود.',
      'قرار ندادن صفر عددی یا بار مجازی $Q \\to 0$ در قضیه کاستیلیانو وقتی در نقطه مورد نظر نیروی واقعی عمل نمی‌کند؛ باید پیش از مشتق‌گیری $Q$ را در فرمول $M$ قرار داد و پس از مشتق‌گیری $Q=0$ گذاشت.',
      'فراموش کردن تبدیل $EI$ از $\\text{MN}\\cdot\\text{m}^2$ به $\\text{kN}\\cdot\\text{m}^2$ (ضریب $1000$) هنگام جمع‌زدن با $M$ بر حسب $\\text{kN}\\cdot\\text{m}$.',
    ],
    commonMistakesEn: [
      'Inserting a spurious $1/2$ factor into Virtual Work ($1\\cdot\\Delta = \\int mM/EI\\,dx$ has NO $1/2$; only real work $W_e = \\frac{1}{2}P\\Delta$ does).',
      'Switching local coordinate origin or sign conventions between real $M(s)$ and virtual $m(s)$ segments.',
      'Setting dummy load $Q=0$ BEFORE taking $\\partial M / \\partial Q$ in Castigliano’s 2nd theorem instead of differentiating first.',
      'Mixing $EI$ in $\\text{MN}\\cdot\\text{m}^2$ with loads in $\\text{kN}$, causing a $1000\\times$ scaling error.',
    ],
    practicalNotesFa: [
      'انتگرال $\\int mM\\,dx$ روی بازه‌های خطی یا سهموی با روش نموداری وِرِشچاگین (Vereshchagin: حاصل‌ضرب مساحت نمودار $M$ در مقدار $m$ زیر مرکز سطح آن) بدون نیاز به انتگرال‌گیری طولانی در چند ثانیه انجام می‌شود.',
      'در خرپاهای با نسبت طول به ارتفاع متعارف، روش کار مجازی نه‌تنها تغییرمکان هر گره را می‌دهد، بلکه بهترین راه محاسبه ضرایب انعطاف‌پذیری $f_{ij}$ در روش نیرو برای سازه‌های نامعین است.',
      'به‌محض ورود سازه به ناحیه غیرخطی پلاستیک یا تغییرشکل‌های بزرگ، انرژی کرنشی دیگر تابعی درجه‌دو نیست و تقارن ماکسول–بتی دیگر برقرار نمی‌ماند.',
    ],
    practicalNotesEn: [
      'Graphical Vereshchagin integration ($\\int mM\\,dx = A_M \\cdot m_{\\text{centroid}}$) evaluates beam/frame virtual work integrals rapidly without algebraic expansion.',
      'Virtual work directly supplies exact flexibility coefficients $f_{ij}$ required by the Force Method for indeterminate structures.',
      'Once yielding or large-displacement geometry nonlinearity occurs, Maxwell–Betti reciprocity and quadratic $U$ no longer hold.',
    ],
    exercises: [
      {
        id: 'ex_em_1',
        questionFa: 'در یک تیر ساده به طول $L = 6\\;\\text{m}$ با بار متمرکز وسط دهانه $P = 48\\;\\text{kN}$ ($EI = 24000\\;\\text{kN}\\cdot\\text{m}^2$)، انرژی کرنشی کل $U$ بر حسب $\\text{kJ}$ چقدر است و از $U = W_e$ خیز وسط دهانه چند $\\text{mm}$ به دست می‌آید؟',
        questionEn: 'For a $6\\;\\text{m}$ simple beam with midspan $P = 48\\;\\text{kN}$ ($EI = 24000\\;\\text{kN}\\cdot\\text{m}^2$), find total strain energy $U$ (kJ) and midspan deflection $\\Delta$ (mm) from $U = W_e$.',
        solutionFa: 'خیز وسط دهانه $\\Delta = PL^3/(48EI) = 48(216)/(48\\times 24000) = 0.0090\\;\\text{m} = 9.00\\;\\text{mm}$. بنابراین $U = W_e = \\frac{1}{2}P\\Delta = 0.5(48)(0.009) = 0.216\\;\\text{kJ}$.',
        solutionEn: '$\\Delta = PL^3/(48EI) = 9.00\\;\\text{mm}$, giving $U = W_e = \\frac{1}{2}(48)(0.009) = 0.216\\;\\text{kJ}$.',
        solutionLatex: '\\Delta = \\frac{48(6)^3}{48(24000)} = 9.00\\;\\text{mm}, \\qquad U = \\frac{1}{2}P\\Delta = 0.216\\;\\text{kJ}',
      },
      {
        id: 'ex_em_2',
        questionFa: 'طبق قضیه ماکسول–بتی، اگر بار $25\\;\\text{kN}$ در نقطه $A$ باعث خیز $6.4\\;\\text{mm}$ در نقطه $C$ شود، بار $40\\;\\text{kN}$ در نقطه $C$ چه خیزی در نقطه $A$ ایجاد می‌کند؟',
        questionEn: 'By Maxwell–Betti reciprocity, if $25\\;\\text{kN}$ at $A$ causes $6.4\\;\\text{mm}$ deflection at $C$, what deflection at $A$ does $40\\;\\text{kN}$ at $C$ produce?',
        solutionFa: 'ضریب انعطاف‌پذیری $\\delta_{CA} = 6.4 / 25 = 0.256\\;\\text{mm/kN}$. از تقارن $\\delta_{AC} = \\delta_{CA}$، خیز در $A$ برابر $40 \\times 0.256 = 10.24\\;\\text{mm}$ است.',
        solutionEn: 'Flexibility $\\delta_{CA} = 6.4/25 = 0.256\\;\\text{mm/kN} = \\delta_{AC}$, so $\\Delta_A = 40 \\times 0.256 = 10.24\\;\\text{mm}$.',
        solutionLatex: '\\delta_{AC} = \\delta_{CA} = \\frac{6.4}{25} = 0.256\\;\\frac{\\text{mm}}{\\text{kN}} \\implies \\Delta_A = 40(0.256) = 10.24\\;\\text{mm}',
      },
    ],
    summaryFa:
      'اصل کار مجازی و قضیه بار واحد هر تغییرمکان یا دوران مطلوب در تیر، خرپا و قاب را بدون حل معادله دیفرانسیل استخراج می‌کنند. قضیه دوم کاستیلیانو و روش کمترین کار ($\\partial U/\\partial X_1 = 0$) حل سازه‌های نامعین را به مشتق‌گیری انرژی فرو می‌کاهند و اصل کمینه انرژی پتانسیل کل ($\delta\\Pi = 0$) پایه تعادل، تقارن ماکسول–بتی و اجزای محدود است.',
    summaryEn:
      'Virtual Work (Unit Load), Castigliano’s Theorems (including Least Work $\\partial U/\\partial X_1=0$), Maxwell–Betti reciprocity ($\\delta_{ij}=\\delta_{ji}$), and Stationary Potential Energy ($\\delta\\Pi=0$) unify determinate deflection calculations, indeterminate analysis, and finite-element foundations.',
    references: [
      'Hibbeler, R. C. Structural Analysis — Chapters on Deflections Using Energy Methods (Virtual Work, Castigliano, Maxwell–Betti).',
      'Kassimali, A. Structural Analysis — Work-Energy & Strain Energy Principles for Beams, Trusses, and Frames.',
      'Ghali, A., Neville, A. M., & Brown, T. G. Structural Analysis: A Unified Classical and Matrix Approach — Energy & Variational Theorems.',
    ],
    recommendedCalcId: 'structural_lab',
    academicExt: {
      lastReviewedDate: FAC02_LAST_SCIENTIFIC_REVIEW,
      standardDisclaimerFa:
        'این درسنامه آموزشی بر پایه فرض مصالح خطی–کشسان همگن، قانون هوک و تغییرمکان‌های کوچک (مباحث ۴۳ تا ۵۲ نقشه راه) تدوین شده است. کنترل‌های آیین‌نامه‌ای تغییرشکل مجاز بهره‌برداری (مثل $L/360$ یا $L/240$ در مبحث ۹/۱۰ و ACI/AISC) در طراحی سازه انجام می‌شوند.',
      standardDisclaimerEn:
        'Educational linear-elastic analysis module (Topics 43–52). Serviceability deflection limits (e.g., $L/360$ under live load) must be checked against applicable design codes on real projects.',
      interactiveSandboxType: 'energy_methods_lab',
      interactiveSandboxDefaultTab: 'unit_load_beam_frame',
      beforeYouStartPrereqs: [
        {
          id: 'pre_em_work_factor',
          conceptFa: 'تمایز عامل $1/2$ در کار واقعی ($W_e = \\frac{1}{2}P\\Delta$) از عدم وجود $1/2$ در کار مجازی ($1\\cdot\\Delta$)',
          conceptEn: 'Why Real Work Has 1/2 While Unit-Load Virtual Work Does Not',
          quickCheckFa: 'اگر در معادله کار مجازی به اشتباه ضربدر $1/2$ بنویسیم ($\\frac{1}{2}\\cdot 1\\cdot\\Delta = \\int mM/EI\\,dx$) چه خطایی رخ می‌دهد؟',
          quickCheckEn: 'What happens if you accidentally include a $1/2$ factor on the LHS of the unit-load virtual work equation?',
          remedialTitleFa: 'مرور سریع: بار مجازی از پیش ثابت و کامل است',
          remedialTitleEn: 'Quick Refresher: Constant Virtual Unit Force Rides Through Full Δ',
          remedialBodyFa:
            'بار واحد مجازی $P_v=1$ «قبل از اعمال بار واقعی» به‌طور کامل روی سازه نشسته و هنگام اعمال بار واقعی، مقدارش ثابت $1$ می‌ماند؛ بنابراین سطح نمودار $P_v\\text{-}\\Delta$ مستطیلی به مساحت $1 \\times \\Delta$ است نه مثلث!',
          remedialBodyEn:
            'Because the virtual unit load $P_v=1$ is already at full magnitude before the real deflection $\\Delta$ occurs, its work is rectangular ($1\\times \\Delta$), not triangular ($\\frac{1}{2}P\\Delta$).',
          remedialLatex: 'W_{\\text{real}} = \\int_0^\\Delta (k x)\\,dx = \\frac{1}{2}P\\Delta, \\qquad W_{\\text{virtual}} = \\int_0^\\Delta (1)\\,dx = 1\\cdot\\Delta',
        },
        {
          id: 'pre_em_dummy',
          conceptFa: 'کاربرد بار مصنوعی $Q \\to 0$ در کاستیلیانو و تبدیل واحد $EI, EA$',
          conceptEn: 'Dummy Load Q → 0 in Castigliano & Unit Consistency (EI, EA)',
          quickCheckFa: 'برای محاسبه خیز سر آزاد تیر طره که فقط بار گسترده $w$ دارد ($P=0$)، آیا می‌توان از قضیه کاستیلیانو بدون قرار دادن بار مجازی $Q$ استفاده کرد؟',
          quickCheckEn: 'Can Castigliano’s 2nd theorem find tip deflection of a UDL-loaded cantilever ($P=0$) without introducing a dummy point load $Q$?',
          remedialTitleFa: 'مرور سریع: اول مشتق‌گیری بر حسب $Q$، بعد صفر گذاشتن $Q$',
          remedialTitleEn: 'Quick Refresher: Differentiate Wrt Q First, Then Set Q = 0',
          remedialBodyFa:
            'خیر! ابتدا باید یک بار مجازی $Q$ در سر آزاد در جهت خیز مطلوب قرار دهید، سپس $M(s) = -Qs - ws^2/2$ را بسازید، مشتق $\\partial M/\\partial Q = -s$ را بگیرید و در انتها $Q=0$ بگذارید.',
          remedialBodyEn:
            'No—you must first add dummy load $Q$ at the target DOF, compute $\\partial M/\\partial Q$ analytically, and ONLY afterwards substitute $Q = 0$.',
          remedialLatex: '\\Delta_B = \\left.\\int_0^L \\frac{M(s,Q)}{EI}\\frac{\\partial M}{\\partial Q}\\,ds\\right|_{Q=0} = \\frac{wL^4}{8EI}',
        },
      ],
      formulaDetails: [
        {
          formulaIndex: 0,
          derivationFa:
            'در یک عضو تیر/قاب، المان دیفرانسیل $dx$ تحت بار واقعی به زاویه $d\\theta = (M/EI)\\,dx$ خم می‌شود و تحت نیروی محوری واقعی به اندازه $du = (N/EA)\\,dx$ تغییرطول می‌یابد. بار واحد مجازی $P_v=1$ نیروهای داخلی تعادلی $m(x)$ و $n$ را پدید می‌آورد. کار مجازی داخلی برابر $\\delta U = \\int m\\,d\\theta + \\sum n\\,du$ و مساوی کار مجازی خارجی $1\\cdot\\Delta$ است.',
          derivationEn:
            'Real loading induces flexural curvature $d\\theta = (M/EI)dx$ and axial extension $du = (N/EA)dx$. Virtual equilibrium system ($P_v=1$) produces $m(x), n$; equating $\\delta W_e = \\delta U$ directly yields $1\\cdot\\Delta = \\int (mM/EI)dx + \\sum (nNL/EA)$.',
          assumptionsFa: [
            'تغییرشکل‌های کوچک (معادلات تعادل روی هندسه تغییرشکل‌نیافته برقرار است)',
            'رفتار کشسان خطی و برهم‌نهی؛ تغییرشکل برشی در تیرهای لاغر ناچیز است',
          ],
          assumptionsEn: [
            'Small-displacement kinematics and linear-elastic Euler–Bernoulli behavior',
            'Shear deformation energy ignored for slender members ($L/h \\ge 10$)',
          ],
          limitationsFa: [
            'اگر تغییرشکل‌های بزرگ ($P\\text{-}\\Delta$) یا ترک‌خوردگی غیرخطی بتن رخ دهد، انحنای $M/EI$ خطی نیست و کار مکمل جایگزین می‌شود',
          ],
          limitationsEn: [
            'Nonlinear materials require Complementary Virtual Work rather than linear $M/EI$',
          ],
          standardBasis: 'Principle of Virtual Work (Unit-Load Theorem, Topics 44–46)',
        },
        {
          formulaIndex: 1,
          derivationFa:
            'با مشتق‌گیری جزئی از انرژی کرنشی کل $U = \\int \\frac{M^2}{2EI}\\,dx + \\sum \\frac{N^2L}{2EA}$ بر حسب بار متمرکز $P_i$، ضریب $2$ در مخرج با مشتق توان دوم حذف می‌شود: $\\frac{\\partial U}{\\partial P_i} = \\int \\frac{M}{EI}\\frac{\\partial M}{\\partial P_i}\\,dx + \\sum \\frac{NL}{EA}\\frac{\\partial N}{\\partial P_i}$. در سازه خطی $\\frac{\\partial M}{\\partial P_i} \\equiv m_i$ است! برای مجهول اضافی $X_1$ با تغییرمکان نسبی صفر، $\\partial U/\\partial X_1 = 0$ همان کمینه انرژی کرنشی (Least Work) است.',
          derivationEn:
            'Differentiating $U = \\int M^2/(2EI)dx + \\sum N^2L/(2EA)$ wrt $P_i$ cancels the $1/2$ factor and exposes $\\partial M/\\partial P_i \\equiv m_i$. Setting $\\partial U/\\partial X_1 = 0$ enforces zero relative displacement at a redundant cut (Least Work).',
          assumptionsFa: [
            'در قضیه دوم کاستیلیانو فقط برای سازه خطی–کشسان و غیرحرارتی صادق است (در رفتار غیرخطی از انرژی مکمل $U^*$ استفاده می‌شود)',
            'تکیه‌گاه‌ها صلب هستند مگر آن‌که نشست $\\Delta_s$ در طرف مقابل قرار گیرد ($\\partial U/\\partial X_1 = \\Delta_s$)',
          ],
          assumptionsEn: [
            'Linear elasticity (otherwise Castigliano’s 2nd theorem uses complementary energy $U^*$)',
            'Rigid supports unless prescribed settlement $\\Delta_s$ enters as $\\partial U/\\partial X_1 = \\Delta_s$',
          ],
          limitationsFa: [
            'برخلاف روش کار مجازی، اعمال مستقیم تغییر دما یا خطای ساخت در کاستیلیانو بدون افزودن جمله کار حرارتی امکان‌پذیر نیست',
          ],
          limitationsEn: [
            'Virtual work handles thermal/fabrication strains more naturally than standard Castigliano',
          ],
          standardBasis: 'Castigliano’s 1st & 2nd Theorems + Theorem of Least Work (Topics 47 & 51)',
        },
        {
          formulaIndex: 2,
          derivationFa:
            'اگر پتانسیل بارهای ثابت محافظه‌کار را $\\Omega(\\mathbf{v}) = -\\mathbf{P}^T\\mathbf{v}$ و انرژی کرنشی را $U(\\mathbf{v}) = \\frac{1}{2}\\mathbf{v}^T\\mathbf{K}\\mathbf{v}$ تعریف کنیم، شرط ایستایی تغییر اول $\\delta\\Pi = \\nabla_{\\mathbf{v}}\\Pi\\cdot\\delta\\mathbf{v} = 0$ مستقیماً به دستگاه تعادل $\\mathbf{K}\\mathbf{v} = \\mathbf{P}$ می‌رسد و مثبت‌بودن ماتریس سختی $\\mathbf{K}$ تضمین می‌کند این نقطه یک کمینه سراسری پایدار است. همچنین تقارن انتگرال $\\int m_i m_j/EI\\,dx$ تقارن ماکسول–بتی $\\delta_{ij} = \\delta_{ji}$ را اثبات می‌کند.',
          derivationEn:
            'Setting first variation $\\delta\\Pi = \\delta(U+\\Omega) = 0$ on $\\Pi = \\frac{1}{2}\\mathbf{v}^T\\mathbf{K}\\mathbf{v} - \\mathbf{P}^T\\mathbf{v}$ yields $\\mathbf{K}\\mathbf{v} = \\mathbf{P}$, while symmetric positive-definite $\\mathbf{K}$ guarantees $\\delta^2\\Pi > 0$ (stable minimum) and Maxwell–Betti reciprocity $\\delta_{ij} = \\delta_{ji}$.',
          assumptionsFa: [
            'بارهای محافظه‌کار (مستقل از مسیر تغییرشکل) و میدان تغییرمکان‌های سازگار هندسی (Admissible Displacements)',
          ],
          assumptionsEn: [
            'Conservative load fields and kinematically admissible displacement functions',
          ],
          limitationsFa: [
            'در بارهای غیرمحافظه‌کار (مانند نیروهای پیرو یا اصطکاک لغزشی) پتانسیل $\\Omega$ تعریف نمی‌شود',
          ],
          limitationsEn: [
            'Not directly valid for non-conservative follower loads or dry Coulomb friction',
          ],
          standardBasis: 'Variational Minimum Potential Energy & Maxwell–Betti (Topics 48–49)',
        },
      ],
      physicalInterpretationFa:
        'چرا سازه در تغییرمکان تعادلی کمینه انرژی پتانسیل را انتخاب می‌کند؟ چون هر جابه‌جایی اضافی $\\delta v$ بیش از تعادل، انرژی کرنشی درونی $U$ را با آهنگ درجه‌دو ($Kv$) سریع‌تر از کار کاهشی بار خارجی ($P$) افزایش می‌دهد و یک نیروی بازگرداننده $Kv - P$ ایجاد می‌کند که سیستم را به ته دره سهمی $\\Pi(v)$ برمی‌گرداند. همچنین به همین دلیل در قاب‌های خمشی با لاغری معمولی، سختی محوری ستون بسیار بزرگ‌تر از سختی خمشی دهانه است و سهم تغییرطول محوری در خیز کل زیر ۱٪ باقی می‌ماند.',
      physicalInterpretationEn:
        'At equilibrium, any admissible perturbation increases quadratic internal strain energy faster than linear load potential reduction, generating a restoring force $Kv - P$ back to the valley of $\\Pi(v)$. Likewise, high axial rigidity $EA$ relative to flexural stiffness $EI/L^2$ explains why axial column shortening contributes $<1\\%$ of frame drift in typical slender portals.',
      methodComparisonFa:
        'در مقایسه با روش‌های هندسی (انتگرال دوگانه و لنگر–سطح)، روش بار واحد بسیار انعطاف‌پذیرتر است زیرا برای تیرهای مرکب با تغییر مقطع پله‌ای، خرپاها و قاب‌های چندعضوی به‌راحتی به کار می‌رود. بین روش بار واحد و قضیه دوم کاستیلیانو نیز در مسائل خطی معادلت ریاضی ($m_i \\equiv \\partial M/\\partial P_i$) کاملاً هم‌ارز هستند؛ اما بار واحد برای محاسبه تغییرمکان ناشی از دما و خطای ساخت و نیز در ترکیب با انتگرال‌گیری گرافیکی وِرِشچاگین سریع‌تر است.',
      methodComparisonEn:
        'Compared with geometric Moment-Area or Double-Integration methods, Unit-Load Virtual Work handles trusses, frames, and piecewise EI changes seamlessly. Unit-Load and Castigliano’s 2nd theorem are mathematically identical for linear systems ($m_i \\equiv \\partial M/\\partial P_i$), though Unit-Load accommodates thermal/fabrication strains directly.',
      tieredExamples: [
        {
          level: 'basic',
          levelFa: 'مثال سطح ۱ (مقدماتی): خیز و دوران طره با بار واحد + کنترل کاستیلیانو',
          levelEn: 'Level 1 (Basic): Cantilever Deflection & Rotation + Castigliano Audit',
          standardBasisFa: 'مباحث ۴۳ تا ۴۷ — تیر طره تحت UDL و بار نوک',
          standardBasisEn: 'Topics 43–47 — Cantilever Unit Load & Castigliano',
          titleFa: 'خیز و شیب انتهای آزاد تیر طره و مقایسه سهم بار نقطه‌ای و گسترده',
          titleEn: 'Cantilever Tip Deflection/Slope & Separation of P vs. UDL Shares',
          givenFa: '$L = 4\\;\\text{m}$, $w = 6\\;\\text{kN/m}$, $P = 20\\;\\text{kN}$ در سر آزاد $B$، $EI = 16000\\;\\text{kN}\\cdot\\text{m}^2$.',
          givenEn: '$L = 4\\;\\text{m}$, $w = 6\\;\\text{kN/m}$, $P = 20\\;\\text{kN}$ at free tip $B$, $EI = 16000\\;\\text{kN}\\cdot\\text{m}^2$.',
          assumptionsFa: ['تیر منشوری خطی–کشسان؛ تغییرشکل برشی ناچیز'],
          assumptionsEn: ['Prismatic linear-elastic beam; negligible shear distortion'],
          steps: [
            {
              fa: 'گام ۱: لنگر واقعی $M(s)$ و مجازی $m_\\Delta(s)$ از سر آزاد $B$ ($s=0$):',
              en: 'Step 1: Real $M(s)$ and virtual $m_\\Delta(s)$ measured from free tip $B$:',
              latex: 'M(s) = -20s - 3s^2,\\qquad m_\\Delta(s) = -s',
            },
            {
              fa: 'گام ۲: انتگرال خیز $\\Delta_B$ با تفکیک سهم $P$ و $w$:',
              en: 'Step 2: Integrate $\\Delta_B$ separating point load $P$ and UDL $w$:',
              latex: '\\Delta_B = \\frac{1}{16000}\\int_0^4 (20s^2 + 3s^3)\\,ds = 26.67 + 12.00 = 38.67\\;\\text{mm}',
            },
            {
              fa: 'گام ۳: انتگرال دوران با $m_\\theta(s)=-1$:',
              en: 'Step 3: Slope integral using unit couple $m_\\theta(s)=-1$:',
              latex: '\\theta_B = \\frac{1}{16000}\\int_0^4 (20s + 3s^2)\\,ds = 10.00 + 4.00 = 14.00\\;\\text{mrad}',
            },
          ],
          answerFa: 'خیز کل $\\Delta_B = 38.67\\;\\text{mm}$ و دوران $\\theta_B = 14.00\\;\\text{mrad}$ (دقیقاً مطابق آزمایشگاه مجازی تب ۱).',
          answerEn: '$\\Delta_B = 38.67\\;\\text{mm}$ and $\\theta_B = 14.00\\;\\text{mrad}$ (matches Virtual Lab Tab 1).',
        },
        {
          level: 'intermediate',
          levelFa: 'مثال سطح ۲ (متوسط): خرپای ۵ عضوی ۴ گرهی و تراز کار–انرژی ($U = W_e$)',
          levelEn: 'Level 2 (Intermediate): 5-Bar Truss Unit-Load Deflection & Energy Balance',
          standardBasisFa: 'مباحث ۴۳، ۴۵، ۵۰ و ۵۲ — جمع جبری $\\sum nNL/EA$',
          standardBasisEn: 'Topics 43, 45, 50, 52 — Truss Summation & $U = W_e$ Audit',
          titleFa: 'محاسبه تغییرمکان قائم گره بارگذاری‌شده $D$ و راستی‌آزمایی با تعادل انرژی',
          titleEn: 'Vertical Deflection at Loaded Joint D Verified Against $U = W_e$',
          givenFa: 'خرپای متقارن $A\\text{-}D\\text{-}C$ با نیم‌دهانه $a = 3\\;\\text{m}$، تاج $B$ در ارتفاع $H = 4\\;\\text{m}$ (طول مایل $d=5\\;\\text{m}$)، بار قائم گره $D$ برابر $P = 60\\;\\text{kN}$ و سختی همه اعضا $EA = 200000\\;\\text{kN}$.',
          givenEn: 'Symmetric truss with half-span $a=3\\;\\text{m}$, crown height $H=4\\;\\text{m}$ ($d=5\\;\\text{m}$), downward $P=60\\;\\text{kN}$ at $D$, and uniform $EA = 200000\\;\\text{kN}$.',
          assumptionsFa: ['مفصل‌های ایده‌آل بدون اصطکاک؛ بارگذاری فقط در گره‌ها'],
          assumptionsEn: ['Frictionless pin joints; purely nodal loading'],
          steps: [
            {
              fa: 'گام ۱: نیروهای واقعی اعضا ($+T$ کشش، $-C$ فشار) از تعادل گره‌ها:',
              en: 'Step 1: Real axial forces ($+T$ tension, $-C$ compression) via method of joints:',
              latex: 'N_{AD}=N_{DC}=+22.5\\;\\text{kN},\\quad N_{BD}=+60.0\\;\\text{kN},\\quad N_{AB}=N_{BC}=-37.5\\;\\text{kN}',
            },
            {
              fa: 'گام ۲: نیروهای مجازی از $P_v = 1\\;\\text{kN}$ رو به پایین در $D$ (معادل $N_k / 60$):',
              en: 'Step 2: Unit virtual forces from $P_v=1\\;\\text{kN}$ downward at $D$:',
              latex: 'n_{AD}=n_{DC}=+0.375,\\quad n_{BD}=+1.000,\\quad n_{AB}=n_{BC}=-0.625',
            },
            {
              fa: 'گام ۳: جمع‌زدن مشارکت اعضا و کنترل برابری انرژی کرنشی و کار خارجی:',
              en: 'Step 3: Sum member contributions and cross-check $U = W_e$:',
              latex: '\\Delta_{Dy} = \\frac{2(0.375)(22.5)(3) + 1(60)(4) + 2(-0.625)(-37.5)(5)}{200000} = \\frac{525}{200000} = 2.625\\;\\text{mm}',
            },
          ],
          answerFa: 'خیز گره $D$ برابر $2.625\\;\\text{mm}$ و انرژی کرنشی $U = \\sum \\frac{N^2 L}{2EA} = 0.07875\\;\\text{kJ}$ دقیقاً برابر با $W_e = \\frac{1}{2}(60)(0.002625) = 0.07875\\;\\text{kJ}$ است.',
          answerEn: '$\\Delta_{Dy} = 2.625\\;\\text{mm}$, with $U = 0.07875\\;\\text{kJ} = W_e$ exactly.',
        },
        {
          level: 'advanced',
          levelFa: 'مثال سطح ۳ (پیشرفته): خرپای نامعین $D_s=1$ با کمترین کار و کمینه پتانسیل ($\\delta\\Pi=0$)',
          levelEn: 'Level 3 (Advanced): Indeterminate 3-Bar Truss via Least Work & Minimum Potential Energy',
          standardBasisFa: 'مباحث ۴۹، ۵۱ و ۵۲ — نامعینی انرژی و مقایسه سهم محوری',
          standardBasisEn: 'Topics 49, 51, 52 — Castigliano Least Work & Stationary Potential',
          titleFa: 'حل سیستم نامعین سه‌میله‌ای متقارن با دو روش مستقل $\\partial U/\\partial X_1=0$ و $\\delta\\Pi=0$',
          titleEn: 'Dual Solution of a Symmetric 3-Bar Indeterminate Truss via Least Work & $\\delta\\Pi=0$',
          givenFa: 'سه میله هم‌جنس و هم‌سطح مقطع ($EA = 200000\\;\\text{kN}$) از سه تکیه‌گاه مفصلی $A(-3,4)$, $B(0,4)$, $C(+3,4)$ به گره $D(0,0)$ می‌رسند ($d=5\\;\\text{m}, H=4\\;\\text{m}$). بار قائم $P = 90\\;\\text{kN}$ به $D$ وارد می‌شود.',
          givenEn: 'Three equal-EA bars ($EA=200000\\;\\text{kN}$) connect pins $A(-3,4), B(0,4), C(+3,4)$ to joint $D(0,0)$ carrying $P=90\\;\\text{kN}$ downward.',
          assumptionsFa: ['سازه نامعین با درجه نامعینی $D_s = 1$؛ تغییرشکل کوچک بدون کمانش'],
          assumptionsEn: ['Static indeterminacy $D_s=1$; linear small-deflection response'],
          steps: [
            {
              fa: 'گام ۱: انتخاب $X_1 = N_{BD}$ و بیان نیروی دو عضو مایل بر حسب $X_1$ با $\\cos\\alpha = 4/5 = 0.8$:',
              en: 'Step 1: Choose $X_1 = N_{BD}$ and express diagonal forces via equilibrium ($\cos\\alpha = 0.8$):',
              latex: 'N_{AD}=N_{CD} = \\frac{P - X_1}{2\\cos\\alpha} = \\frac{90 - X_1}{1.6}',
            },
            {
              fa: 'گام ۲: اعمال قضیه کمترین کار ($\\partial U / \\partial X_1 = 0$):',
              en: 'Step 2: Apply Castigliano Least Work ($\\partial U / \\partial X_1 = 0$):',
              latex: '\\frac{X_1 H}{EA} + 2\\frac{P-X_1}{2\\cos\\alpha}\\left(-\\frac{1}{2\\cos\\alpha}\\right)\\frac{d}{EA} = 0 \\implies X_1 = \\frac{90}{1 + 2(0.8)^3} = \\frac{90}{2.024} = 44.466\\;\\text{kN}',
            },
            {
              fa: 'گام ۳: راستی‌آزمایی با اصل کمینه انرژی پتانسیل کل $\\Pi(v)$ بر حسب جابه‌جایی قائم $v$:',
              en: 'Step 3: Independent verification via Minimum Total Potential Energy $\\Pi(v)$:',
              latex: 'K_{\\text{eq}} = EA\\left(\\frac{1}{H}+\\frac{2\\cos^2\\alpha}{d}\\right) = 101200\\;\\frac{\\text{kN}}{\\text{m}} \\implies v_{\\text{eq}}=\\frac{90}{101200}=0.889\\;\\text{mm},\\; X_1=\\frac{EA}{H}v_{\\text{eq}}=44.466\\;\\text{kN}',
            },
          ],
          answerFa: 'نیروی عضو میانی $N_{BD} = 44.47\\;\\text{kN}$ و هر عضو مایل $N_{AD}=N_{CD}=28.46\\;\\text{kN}$ است؛ خیز گره $D$ با هر دو روش دقیقاً $0.889\\;\\text{mm}$ است (در آزمایشگاه تب ۲ قابل مشاهده).',
          answerEn: '$N_{BD}=44.47\\;\\text{kN}$, diagonals $=28.46\\;\\text{kN}$, and $\\Delta_{Dy}=0.889\\;\\text{mm}$ verified identically by Least Work and $\\delta\\Pi=0$.',
        },
      ],
      caseStudies: [
        {
          id: 'cs_truss_camber_audit',
          titleFa: 'مطالعه موردی: محاسبه پیش‌خیز (Camber) خرپای سقف سوله صنعتی پیش از نصب',
          titleEn: 'Case Study: Pre-Erection Camber Sizing of a Long-Span Roof Truss via Unit Load',
          contextFa: 'یک خرپای سقف فولادی با دهانه قابل‌توجه تحت بار مرده دائم و برف دارای خیز محاسبه‌شده توسط نرم‌افزار است و کارگاه ساخت باید اندازه دقیق «پیش‌خیز به بالا» (Camber) را روی خط تولید شابلون بزند.',
          contextEn: 'A steel roof truss requires upward workshop cambering before erection so dead-load deflection brings the finished soffit level.',
          isHypothetical: true,
          standardBasis: 'مبحث ۶ و ۱۰ مقررات ملی / محاسبه تغییرشکل خرپا با کار مجازی',
          problemFa: 'مهندس ناظر نیاز دارد بدون اتکا به خروجی جعبه‌سیاه نرم‌افزار، خیز تئوری وسط دهانه زیر بار مرده را کنترل کند و بفهمد کدام اعضای خرپا (وترها در برابر قطری‌ها) بیشترین سهم را در تغییرمکان وسط دهانه دارند.',
          problemEn: 'The site reviewer must independently audit midspan dead-load deflection and identify which member groups (chords vs. diagonals) dominate deflection sensitivity.',
          solutionSummaryFa: 'با تشکیل جدول $\\frac{n_k N_k L_k}{E A_k}$، مهندس بلافاصله مشاهده می‌کند که وترهای میانی بالا و پایین به‌طور معمول بیش از ۶۵٪ کل تغییرمکان وسط دهانه را تولید می‌کنند و با کنترل تعادل کار–انرژی $U = \\sum \\frac{1}{2}P_i \\Delta_i$ خطای مدل نرم‌افزار در واحد یا گره‌بندی آشکار می‌شود.',
          solutionSummaryEn: 'Tabulating $n_k N_k L_k/(EA_k)$ immediately reveals that midspan top/bottom chords contribute $>65\\%$ of total midspan sag, while $U = W_e$ detects unit or support mistakes in FE models.',
          lessonsLearnedFa: [
            'جدول کار مجازی سهم تک‌تک اعضا را در تغییرمکان یک گره مشخص آشكار می‌کند و بهترین راهنما برای بهینه‌سازی وزن خرپا است.',
            'کنترل اسکالر $U = W_e$ یک آزمون مستقل سریع برای رد خطای مقیاس $E$ یا $A$ در مدل‌های عددی است.',
          ],
          lessonsLearnedEn: [
            'The memberwise $nNL/EA$ table acts as a structural sensitivity map for stiffness optimization.',
            'Scalar work-energy balance ($U = W_e$) rapidly catches $E$ or $A$ unit-input errors in numerical models.',
          ],
        },
      ],
      interactiveWalkthroughs: [
        {
          id: 'wt_em_cantilever_vereshchagin',
          level: 'basic',
          titleFa: 'حل تعاملی ۱: خیز تیر طره تحت بار نقطه‌ای و گسترده با انتگرال کار مجازی',
          titleEn: 'Interactive Tutor 1: Cantilever Tip Deflection via Unit-Load Integration',
          contextFa: 'یک تیر طره به طول $L=5\\;\\text{m}$ و سختی $EI = 25000\\;\\text{kN}\\cdot\\text{m}^2$ فقط یک بار متمرکز $P = 30\\;\\text{kN}$ در سر آزاد خود دارد.',
          contextEn: 'A cantilever of length $L=5\\;\\text{m}$ ($EI=25000\\;\\text{kN}\\cdot\\text{m}^2$) carries a single tip load $P=30\\;\\text{kN}$.',
          steps: [
            {
              id: 'wt_em1_s1',
              promptFa: 'گام ۱: حداکثر لنگر واقعی در تکیه‌گاه گیردار ($s=5\\;\\text{m}$) چند $\\text{kN}\\cdot\\text{m}$ است (فقط بزرگی یا مقدار با علامت منفی)؟',
              promptEn: 'Step 1: What is the real bending moment magnitude $|M_{\\max}|$ at the fixed support ($\\text{kN}\\cdot\\text{m}$)?',
              inputType: 'number',
              unit: 'kN·m',
              expectedNumber: 150,
              tolerance: 1,
              hintFa: 'بار $P=30\\;\\text{kN}$ در فاصله $L=5\\;\\text{m}$ از تکیه‌گاه قرار دارد.',
              hintEn: 'Multiply tip load $P=30$ by span $L=5\\;\\text{m}$.',
              simplerExampleFa: 'برای طره ۳ متری با بار $10\\;\\text{kN}$، لنگر پایه برابر $10 \\times 3 = 30\\;\\text{kN}\\cdot\\text{m}$ است.',
              simplerExampleEn: 'For $L=3\\;\\text{m}$ and $P=10\\;\\text{kN}$, base moment is $30\\;\\text{kN}\\cdot\\text{m}$.',
              deeperNoteFa: 'نمودار $M(s) = -30s$ خطی است (یک مثلث به قاعده ۵ و ارتفاع ۱۵۰).',
              deeperNoteEn: '$M(s)=-30s$ forms a triangular diagram of base $5$ and height $150$.',
              remedialNoteFa: 'گشتاور در مقطع گیردار برابر نیرو ضربدر بازوی عمودی $P \\cdot L$ است.',
              remedialNoteEn: 'Fixed-end moment is simply $P \\times L$.',
              misconceptions: [
                {
                  matchValue: 30,
                  feedbackFa: 'شما مقدار نیرو را وارد کردید؛ باید در طول دهانه $L=5\\;\\text{m}$ ضرب شود ($30 \\times 5 = 150$).',
                  feedbackEn: 'You entered the force; multiply by span $L=5\\;\\text{m}$ to get $150\\;\\text{kN}\\cdot\\text{m}$.',
                },
              ],
              solutionFa: '$|M_{\\max}| = P \\cdot L = 30 \\times 5 = 150\\;\\text{kN}\\cdot\\text{m}$.',
              solutionEn: '$|M_{\\max}| = 30 \\times 5 = 150\\;\\text{kN}\\cdot\\text{m}$.',
              solutionLatex: '|M_{\\max}| = 30 \\times 5 = 150\\;\\text{kN}\\cdot\\text{m}',
            },
            {
              id: 'wt_em1_s2',
              promptFa: 'گام ۲: با انتگرال کار مجازی $\\Delta_B = \\frac{1}{EI}\\int_0^5 (-30s)(-s)\\,ds$، خیز سر آزاد بر حسب $\\text{mm}$ چند است؟',
              promptEn: 'Step 2: Using $\\Delta_B = \\frac{1}{EI}\\int_0^5 (-30s)(-s)\\,ds$, compute free-tip deflection in $\\text{mm}$:',
              inputType: 'number',
              unit: 'mm',
              expectedNumber: 50,
              tolerance: 0.5,
              hintFa: '$\\Delta_B = \\frac{PL^3}{3EI}$ را حساب کنید و بر حسب میلی‌متر (ضرب در ۱۰۰۰) بنویسید.',
              hintEn: 'Evaluate $PL^3/(3EI)$ in meters and multiply by $1000$ to get millimeters.',
              simplerExampleFa: 'مساحت مثلث $M$ برابر $\\frac{1}{2}(5)(150)=375$ و مقدار $m$ در مرکز ثقل آن ($\\frac{2}{3}(5)=3.333$) ضربدر $375$ می‌شود $1250$.',
              simplerExampleEn: 'By Vereshchagin: $A_M \\cdot m_{\\text{cg}} = [\\frac{1}{2}(5)(150)]\\cdot[\\frac{2}{3}(5)] = 1250\\;\\text{kN}\\cdot\\text{m}^3$.',
              deeperNoteFa: 'از کاستیلیانو نیز $\\partial U/\\partial P = PL^3/(3EI) = 50\\;\\text{mm}$ دقیقاً برابر است.',
              deeperNoteEn: 'Castigliano $\\partial U/\\partial P = PL^3/(3EI)$ reproduces $50.0\\;\\text{mm}$.',
              remedialNoteFa: 'عبارت $30(125)/(3\\times 25000) = 0.050\\;\\text{m} = 50.0\\;\\text{mm}$.',
              remedialNoteEn: '$30(125)/(3\\times 25000) = 0.050\\;\\text{m} = 50.0\\;\\text{mm}$.',
              misconceptions: [
                {
                  matchValue: 0.05,
                  feedbackFa: 'عدد $0.05$ بر حسب متر دقیق است! برای تبدیل به میلی‌متر در $1000$ ضرب کنید ($50\\;\\text{mm}$).',
                  feedbackEn: '$0.05$ is exact in meters! Multiply by $1000$ to convert to millimeters ($50\\;\\text{mm}$).',
                },
                {
                  matchValue: 150,
                  feedbackFa: 'تقسیم بر ضریب $3$ انتگرال مثلث در مثلث ($\\frac{1}{3}$) فراموش شده است!',
                  feedbackEn: 'You missed the $1/3$ integration factor from multiplying two triangles.',
                },
              ],
              solutionFa: '$\\Delta_B = \\frac{30 \\times 5^3}{3 \\times 25000} \\times 1000 = 50.0\\;\\text{mm}$.',
              solutionEn: '$\\Delta_B = \\frac{30 \\times 5^3}{3 \\times 25000} \\times 1000 = 50.0\\;\\text{mm}$.',
              solutionLatex: '\\Delta_B = \\frac{30(125)}{3(25000)} = 0.050\\;\\text{m} = 50.0\\;\\text{mm}',
            },
          ],
        },
        {
          id: 'wt_em_least_work_truss',
          level: 'advanced',
          titleFa: 'حل تعاملی ۲: تحلیل کمترین کار خرپای نامعین و کنترل تعادل انرژی',
          titleEn: 'Interactive Tutor 2: Indeterminate Truss Least Work & Potential Minimum',
          contextFa: 'در یک خرپای سه‌میله‌ای متقارن ($D_s=1$) با سه پایه مفصلی در بالا و گره مشترک $D$ در پایین، دو میله مایل طول $d=5\\;\\text{m}$ و زاویه $\\cos\\alpha = 4/5 = 0.8$ دارند و میله قائم وسط ($BD$) طول $H=4\\;\\text{m}$ دارد (سطح مقطع برابر).',
          contextEn: 'In the symmetric 3-bar $D_s=1$ fan truss ($d=5\\;\\text{m}, H=4\\;\\text{m}, \\cos\\alpha=0.8$, equal areas) carrying downward $P = 90\\;\\text{kN}$ at $D$:',
          steps: [
            {
              id: 'wt_em2_s1',
              promptFa: 'گام ۱: در تحلیل سازه نامعین با روش کاستیلیانو، شرط ریاضی حاکم بر مجهول اضافی $X_1 = N_{BD}$ چیست؟',
              promptEn: 'Step 1: Which variational condition determines the redundant member force $X_1 = N_{BD}$?',
              inputType: 'choice',
              optionsFa: [
                'مشتق انرژی کرنشی بر حسب مجهول اضافی برابر صفر است: $\\partial U / \\partial X_1 = 0$',
                'انرژی کرنشی همه اعضا باید با هم برابر باشد: $U_1 = U_2$',
                'مشتق انرژی کرنشی بر حسب بار خارجی صفر است: $\\partial U / \\partial P = 0$',
              ],
              optionsEn: [
                'Partial derivative of total strain energy wrt the redundant equals zero: $\\partial U / \\partial X_1 = 0$',
                'Every member stores identical strain energy: $U_1 = U_2$',
                'Derivative wrt the applied load vanishes: $\\partial U / \\partial P = 0$',
              ],
              correctIndex: 0,
              hintFa: 'میله $BD$ بدون قید باز یا درز ساخت است؛ بنابراین تغییرمکان نسبی در راستای برش صفر است.',
              hintEn: 'Since there is no gap or lack-of-fit along the redundant cut, relative displacement is zero.',
              simplerExampleFa: 'در تکیه‌گاه اضافی بدون نشست نیز $\\Delta_1 = \\partial U / \\partial R_B = 0$ برقرار است.',
              simplerExampleEn: 'At an unyielding redundant support, $\\partial U / \\partial R_B = 0$ identically.',
              deeperNoteFa: 'قضیه کمترین کار (Least Work) حالت خاص قضیه دوم کاستیلیانو است که نامعینی استاتیکی را به کمینه‌سازی انرژی کرنشی تبدیل می‌کند.',
              deeperNoteEn: 'Castigliano’s Theorem of Least Work converts compatibility at a redundant cut directly into energy minimization.',
              remedialNoteFa: 'جواب صحیح گزینه اول است: $\\partial U / \\partial X_1 = 0$.',
              remedialNoteEn: 'Correct option is the first: $\\partial U / \\partial X_1 = 0$.',
              misconceptions: [],
              solutionFa: 'به دلیل سازگاری هندسی (صفر بودن بازشدگی در محل برش فرضی عضو $BD$)، $\\partial U / \\partial X_1 = 0$ برقرار است.',
              solutionEn: 'Zero relative opening across the redundant cut yields $\\partial U / \\partial X_1 = 0$.',
              solutionLatex: '\\frac{\\partial U}{\\partial X_1} = 0',
            },
            {
              id: 'wt_em2_s2',
              promptFa: 'گام ۲: تحت بار $P = 90\\;\\text{kN}$، نیروی کششی عضو قائم وسط $N_{BD}$ از فرمول $P / (1 + 2\\cos^3\\alpha)$ چند $\\text{kN}$ می‌شود؟',
              promptEn: 'Step 2: Under $P = 90\\;\\text{kN}$, compute center bar force $N_{BD} = P / (1 + 2\\cos^3\\alpha)$ in $\\text{kN}$:',
              inputType: 'number',
              unit: 'kN',
              expectedNumber: 44.47,
              tolerance: 0.4,
              hintFa: '$\\cos\\alpha = 0.8 \\implies \\cos^3\\alpha = 0.512 \\implies 1 + 2(0.512) = 2.024$.',
              hintEn: '$0.8^3 = 0.512$, so denominator is $1 + 2(0.512) = 2.024$.',
              simplerExampleFa: 'اگر سه میله کاملاً هم‌طول و عمودی بودند، هر میله دقیقاً $\\frac{1}{3}(90) = 30\\;\\text{kN}$ می‌برد؛ اما میله وسط کوتاه‌تر و مستقیم‌تر است پس سهم بیشتری از $30$ می‌گیرد ($44.47\\;\\text{kN}$).',
              simplerExampleEn: 'Because the center bar is shorter and vertical, it attracts more than $1/3$ of the load ($44.47\\;\\text{kN}$).',
              deeperNoteFa: 'این نتیجه را در تب ۲ آزمایشگاه مجازی با تغییر نسبت مساحت عضو وسط مستقیماً ببینید.',
              deeperNoteEn: 'Verify this live in Tab 2 of the Virtual Lab by toggling center bar area ratio.',
              remedialNoteFa: '$N_{BD} = 90 / 2.024 = 44.466\\;\\text{kN}$.',
              remedialNoteEn: '$N_{BD} = 90 / 2.024 = 44.466\\;\\text{kN}$.',
              misconceptions: [
                {
                  matchValue: 30,
                  feedbackFa: 'تقسیم مساوی $90/3 = 30$ تنها در حالتی درست است که زاویه و طول هر سه عضو یکسان باشد؛ در سازه نامعین سختی محوری $(EA\\cos^2\\alpha)/L$ سهم نیرو را تعیین می‌کند!',
                  feedbackEn: 'Equal $90/3=30$ assumes identical geometry; indeterminate sharing depends on vertical stiffness $(EA\\cos^2\\alpha)/L$.',
                },
              ],
              solutionFa: '$N_{BD} = \\frac{90}{1 + 2(0.8)^3} = \\frac{90}{2.024} = 44.47\\;\\text{kN}$.',
              solutionEn: '$N_{BD} = 90 / 2.024 = 44.47\\;\\text{kN}$.',
              solutionLatex: 'X_1 = N_{BD} = \\frac{90}{1 + 2(0.8)^3} = 44.47\\;\\text{kN}',
            },
          ],
        },
      ],
      tieredExercises: [
        {
          id: 'tex_em_concept',
          category: 'conceptual',
          categoryFa: 'مفهومی',
          categoryEn: 'Conceptual',
          questionFa: 'چرا در یک قاب خمشی فولادی متعارف، هنگام محاسبه خیز افقی یا عمودی با روش بار واحد معمولاً فقط جمله خمشی $\\int mM/EI\\,dx$ را نگه می‌داریم و از جملات برشی و محوری صرف‌نظر می‌کنیم؟',
          questionEn: 'Why are axial and shear virtual-work integrals typically neglected relative to bending in slender steel frames?',
          solutionFa: 'زیرا برای مقاطع تیر و ستون متعارف، نسبت سختی خمشی به سختی محوری به صورت $I/A = r^2 \\ll L^2$ است و سهم تغییرطول محوری و اعوجاج برشی در تغییرمکان کلی معمولاً کمتر از ۱٪ است؛ ولی در خرپاها یا ستون‌های بسیار کوتاه/خرپایی‌شکل، سهم محوری غالب می‌شود.',
          solutionEn: 'Because $I/A = r^2 \\ll L^2$ in slender members makes axial and shear deformation contributions typically $<1\\%$ of total flexural deflection (unless the frame behaves truss-like or has deep short spans).',
        },
        {
          id: 'tex_em_numerical',
          category: 'numerical',
          categoryEn: 'Numerical',
          categoryFa: 'محاسباتی',
          questionFa: 'یک تیر ساده به طول $L=8\\;\\text{m}$ و سختی $EI=32000\\;\\text{kN}\\cdot\\text{m}^2$ تحت بار گسترده یکنواخت $w = 15\\;\\text{kN/m}$ است. دوران در تکیه‌گاه چپ $\\theta_A$ را با بار واحد ($M_v=1$ در $A$) بیابید.',
          questionEn: 'Find left-support slope $\\theta_A$ (in mrad) for an $8\\;\\text{m}$ simple beam ($EI = 32000\\;\\text{kN}\\cdot\\text{m}^2$) under uniform load $w = 15\\;\\text{kN/m}$ using unit virtual couple $M_v=1$ at $A$.',
          solutionFa: 'با $M(x) = \\frac{w}{2}(Lx - x^2)$ و $m(x) = 1 - \\frac{x}{L}$ داریم $\\theta_A = \\frac{wL^3}{24EI} = \\frac{15(8)^3}{24(32000)} = 0.0100\\;\\text{rad} = 10.00\\;\\text{mrad}$.',
          solutionEn: 'Integrating $\\frac{1}{EI}\\int_0^L \\frac{w}{2}(Lx-x^2)(1-x/L)\\,dx$ gives $\\theta_A = wL^3/(24EI) = 10.00\\;\\text{mrad}$.',
          solutionLatex: '\\theta_A = \\frac{w L^3}{24EI} = \\frac{15 \\times 512}{24 \\times 32000} = 0.0100\\;\\text{rad} = 10.00\\;\\text{mrad}',
        },
        {
          id: 'tex_em_combined',
          category: 'combined',
          categoryFa: 'ترکیبی (نامعین با انرژی)',
          categoryEn: 'Combined (Indeterminate Energy)',
          questionFa: 'تیر یک‌سرگیردار (A) و یک‌سرغلتک (B) به طول $L$ تحت بار گسترده یکنواخت $w$ را با «اصل کمترین کار کاستیلیانو» ($\partial U/\partial R_B = 0$) حل کنید و واکنش غلتک $R_B$ را بیابید.',
          questionEn: 'Solve a propped cantilever ($L$, UDL $w$) for roller reaction $R_B$ using Castigliano’s Theorem of Least Work ($\\partial U/\\partial R_B = 0$).',
          solutionFa: 'از سر آزاد $B$: $M(s) = R_B s - w s^2 / 2$ و $\\partial M/\\partial R_B = s$. شرط کمترین کار: $\\int_0^L (R_B s^2 - \\frac{w}{2}s^3)\\,ds = 0 \\implies \\frac{R_B L^3}{3} - \\frac{w L^4}{8} = 0 \\implies R_B = \\frac{3}{8}wL$.',
          solutionEn: 'With $M(s)=R_B s - ws^2/2$, $\\partial U/\\partial R_B = \\frac{1}{EI}\\int_0^L (R_B s^2 - \\frac{w}{2}s^3)\\,ds = 0 \\implies R_B = \\frac{3}{8}wL$.',
          solutionLatex: '\\int_0^L \\left(R_B s^2 - \\frac{w}{2}s^3\\right)ds = 0 \\implies R_B = \\frac{3}{8}wL',
        },
        {
          id: 'tex_em_quiz',
          category: 'quiz',
          categoryFa: 'آزمون ۴ گزینه‌ای',
          categoryEn: 'Multiple Choice',
          questionFa: 'در یک سیستم فنر خطی با سختی $K$ و بار $P$، انرژی پتانسیل کل $\\Pi(v) = \\frac{1}{2}Kv^2 - Pv$ در وضعیت تعادل چه ویژگی دارد؟',
          questionEn: 'For a linear elastic spring system with stiffness $K$ and load $P$, what characterizes $\\Pi(v) = \\frac{1}{2}Kv^2 - Pv$ at static equilibrium?',
          optionsFa: [
            '$\\delta\\Pi = 0$ و $\\delta^2\\Pi > 0$ (کمینه پایدار و $\\Pi_{\\min} = -\\frac{1}{2}Pv_{\\text{eq}} < 0$)',
            '$\\Pi = U = +\\frac{1}{2}Pv_{\\text{eq}}$ همیشه مثبت است',
            '$\\delta\\Pi > 0$ و پتانسیل کل به بیشینه می‌رسد',
          ],
          optionsEn: [
            '$\\delta\\Pi = 0$ and $\\delta^2\\Pi > 0$ (stable minimum with $\\Pi_{\\min} = -\\frac{1}{2}Pv_{\\text{eq}} < 0$)',
            '$\\Pi = U = +\\frac{1}{2}Pv_{\\text{eq}}$ is always positive',
            '$\\delta\\Pi > 0$ and total potential attains a maximum',
          ],
          correctIndex: 0,
          solutionFa: 'در تعادل $Kv_{\\text{eq}} = P$، داریم $U = \\frac{1}{2}Pv_{\\text{eq}}$ و $\\Omega = -Pv_{\\text{eq}}$؛ پس $\\Pi_{\\min} = -\\frac{1}{2}Pv_{\\text{eq}} < 0$ با تقعر مثبت $d^2\\Pi/dv^2 = K > 0$.',
          solutionEn: 'At $Kv_{\\text{eq}}=P$, $U=\\frac{1}{2}Pv_{\\text{eq}}$ and $\\Omega=-Pv_{\\text{eq}}$, giving $\\Pi_{\\min}=-\\frac{1}{2}Pv_{\\text{eq}}$ with $d^2\\Pi/dv^2=K>0$.',
          solutionLatex: '\\Pi_{\\min} = \\frac{1}{2}Kv_{\\text{eq}}^2 - Pv_{\\text{eq}} = -\\frac{1}{2}P v_{\\text{eq}} < 0',
        },
      ],
      glossaryAdditions: [
        { termFa: 'کار مجازی (Virtual Work)', termEn: 'Virtual Work', symbol: 'δW', noteFa: 'حاصل‌ضرب نیروی واقعی در جابه‌جایی فرضی، یا نیروی واحد مجازی در تغییرمکان واقعی', noteEn: 'Work of virtual unit loads moving through real deformations' },
        { termFa: 'روش بار واحد (Unit-Load Method)', termEn: 'Unit-Load Theorem', symbol: 'Pv=1, Mv=1', noteFa: 'ابزار مستقیم محاسبه جابه‌جایی و دوران هر نقطه از سازه', noteEn: 'Direct virtual-work deflection and slope calculator' },
        { termFa: 'انرژی کرنشی (Strain Energy)', termEn: 'Elastic Strain Energy', symbol: 'U', noteFa: 'انرژی پتانسیل داخلی ذخیره‌شده در مصالح تغییرشکل‌یافته', noteEn: 'Stored internal elastic deformation energy' },
        { termFa: 'قضیه کمترین کار (Least Work)', termEn: 'Theorem of Least Work', symbol: '∂U/∂X₁ = 0', noteFa: 'کاربرد قضیه دوم کاستیلیانو برای یافتن مجهول اضافی سازه نامعین', noteEn: 'Castigliano compatibility for indeterminate redundants' },
        { termFa: 'تقارن ماکسول–بتی (Reciprocity)', termEn: 'Maxwell–Betti Reciprocity', symbol: 'δ_ij = δ_ji', noteFa: 'تساوی ضرایب انعطاف‌پذیری متقاطع و تضمین تقارن [F] و [K]', noteEn: 'Cross-flexibility symmetry guaranteeing symmetric [F] & [K]' },
        { termFa: 'کمینه انرژی پتانسیل کل', termEn: 'Minimum Potential Energy', symbol: 'Π = U + Ω', noteFa: 'تعادل پایدار در کمینه تابع پتانسیل کل رخ می‌دهد', noteEn: 'Stable equilibrium at minimum total potential Π' },
      ],
      bibliographyIds: ['bib_hibbeler_sa', 'bib_kassimali_sa', 'bib_ghali_unified', 'bib_mit_ocw', 'bib_nptel_sa'],
      qualityRubric: {
        depth25: 25,
        fromZero20: 19,
        examples15: 15,
        practical15: 14,
        refs10: 9,
        practice10: 10,
        ux5: 5,
      },
    },
  },
};
