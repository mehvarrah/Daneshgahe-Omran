import type { StandardUniversityLesson } from '../../university_lessons_types';
import { FAC02_MSC_LESSONS } from './fac02_msc_lessons';
import { FAC02_LOAD_PATH_BEAMS_LESSONS, F2_DET_INDET_ACADEMIC_EXT } from './fac02_load_path_beams_lessons';
import { FAC02_DETERMINATE_BEAMS_LESSONS } from './fac02_determinate_beams_lessons';
import { FAC02_INDETERMINATE_BEAM_UPGRADES } from './fac02_indeterminate_beam_extensions';
import { FAC02_BEAM_DEFLECTION_LAB_LESSONS } from './fac02_beam_deflection_lab_lessons';
import { FAC02_STIFFNESS_MATRIX_LESSONS } from './fac02_stiffness_matrix_lessons';
import { FAC02_MOVING_LOADS_BRIDGES_LESSONS } from './fac02_moving_loads_bridges_lessons';
import { FAC02_COLUMNS_BUCKLING_LESSONS } from './fac02_columns_buckling_lessons';
import { FAC02_DYNAMICS_DAMPING_LESSONS } from './fac02_dynamics_damping_lessons';
import { FAC02_FEM_MESH_LESSONS } from './fac02_fem_mesh_lessons';
import { FAC02_TRUSS_FRAME_CHECKS_LESSONS } from './fac02_truss_frame_checks_lessons';

const FAC02_STRUCTURAL_LESSONS_BASE: Record<string, StandardUniversityLesson> = {
  ...FAC02_LOAD_PATH_BEAMS_LESSONS,
  ...FAC02_DETERMINATE_BEAMS_LESSONS,
  ...FAC02_BEAM_DEFLECTION_LAB_LESSONS,
  ...FAC02_STIFFNESS_MATRIX_LESSONS,
  ...FAC02_MOVING_LOADS_BRIDGES_LESSONS,
  ...FAC02_COLUMNS_BUCKLING_LESSONS,
  ...FAC02_DYNAMICS_DAMPING_LESSONS,
  ...FAC02_FEM_MESH_LESSONS,
  ...FAC02_TRUSS_FRAME_CHECKS_LESSONS,
  f2_det_indet: {
    subtopicId: 'f2_det_indet',
    facultyId: 'fac02',
    code: 'SA-201',
    titleFa: 'سازه‌های معین و نامعین، درجه نامعینی و پایداری هندسی',
    titleEn: 'Statically Determinate vs. Indeterminate Structures & Geometric Stability',
    prerequisitesFa: ['تعادل اجسام صلب در استاتیک', 'تشخیص انواع تکیه‌گاه‌ها (مفصلی، غلتکی، گیردار، مفصل داخلی)'],
    prerequisitesEn: ['Rigid-body statics equilibrium', 'Support idealizations (pin, roller, fixed, internal hinge)'],
    learningObjectivesFa: [
      'محاسبه دقیق درجه نامعینی استاتیکی (Ds) برای تیرها، خرپاها و قاب‌های دوبعدی',
      'تمایز میان درجه نامعینی استاتیکی (نیروهای مجهول) و سینماتیکی (درجات آزادی گره‌ها)',
      'تشخیص ناپایداری هندسی ناشی از تکیه‌گاه‌های هم‌راستا یا هم‌رس با وجود شرط r ≥ 3',
    ],
    learningObjectivesEn: [
      'Compute static degree of indeterminacy (Ds) for beams, planar trusses, and 2D frames',
      'Distinguish static indeterminacy (redundant forces) from kinematic indeterminacy (joint DOFs)',
      'Identify geometric instability (concurrent or parallel reactions) even when r ≥ 3',
    ],
    introductionFa:
      'نخستین گام در تحلیل هر سازه عمرانی، تعیین این است که آیا معادلات استاتیک به‌تنهایی برای یافتن تمام واکنش‌ها و نیروهای داخلی کافی هستند (معین) یا به معادلات سازگاری تغییرشکل نیز نیاز داریم (نامعین). علاوه بر این، سازه پیش از تحلیل تنش باید از نظر هندسی پایدار باشد.',
    introductionEn:
      'The first step in structural analysis is classifying whether equilibrium equations alone determine all reactions and internal forces (statically determinate) or compatibility conditions are also required (indeterminate), while verifying geometric stability.',
    conceptualExplanationFa: [
      'در یک سازه دوبعدی، معادلات تعادل کلی ۳ معادله هستند (ΣFx = 0، ΣFy = 0، ΣM = 0) و هر مفصل داخلی یا قطع‌کننده لنگر در تیر یک معادله شرطی اضافه می‌سازد. اگر تعداد مجهولات از تعداد معادلات تعادل مستقل بیشتر باشد، سازه نامعین استاتیکی با درجه نامعینی Ds است.',
      'شرط جبری r ≥ 3 یا m + r ≥ 2j برای پایداری ضروری است اما کافی نیست! اگر تمام واکنش‌های تکیه‌گاهی یک جسم صلب با یکدیگر موازی باشند یا خطوط اثر آن‌ها از یک نقطه مشترک بگذرد، سازه حتی با بیش از ۳ واکنش نیز ناپایدار هندسی (مکانیسم) خواهد بود.',
    ],
    conceptualExplanationEn: [
      'In 2D planar analysis, global equilibrium supplies 3 equations plus any internal hinge condition equations (c). When unknown reactions and internal resultants exceed available independent equilibrium equations, the system is statically indeterminate to degree Ds.',
      'Algebraic counts (r ≥ 3 or m + r ≥ 2j) are necessary but NOT sufficient for stability. Concurrent or strictly parallel support lines of action produce geometric instability (instantaneous mechanism) regardless of reaction count.',
    ],
    definitions: [
      {
        termFa: 'درجه نامعینی استاتیکی (Ds)',
        termEn: 'Static Indeterminacy (Ds)',
        defFa: 'تعداد نیروهای اضافی (مجهولات مازاد بر معادلات تعادل و شرطی) که برای حل به سازگاری تغییرشکل نیاز دارند.',
        defEn: 'Number of redundant reactions/internal forces exceeding independent equilibrium and condition equations.',
      },
      {
        termFa: 'درجه نامعینی سینماتیکی (Dk)',
        termEn: 'Kinematic Indeterminacy (Dk / DOF)',
        defFa: 'تعداد مولفه‌های جابه‌جایی و دوران مستقل گره‌ها که وضعیت تغییرشکل‌یافته سازه را یکتا تعریف می‌کنند.',
        defEn: 'Number of independent joint translations and rotations defining the displaced configuration.',
      },
    ],
    formulas: [
      {
        nameFa: 'درجه نامعینی خرپای صفحه‌ای',
        nameEn: 'Planar Truss Static Indeterminacy',
        latex: 'D_s = (m + r) - 2j',
        symbolsFa: 'm: تعداد اعضا، r: تعداد مولفه‌های واکنش تکیه‌گاه، j: تعداد گره‌های مفصلی.',
        symbolsEn: 'm: members, r: support reaction components, j: pin joints.',
      },
      {
        nameFa: 'درجه نامعینی قاب صفحه‌ای',
        nameEn: 'Planar Frame Static Indeterminacy',
        latex: 'D_s = (3m + r) - (3j + c)',
        symbolsFa: 'm: تعداد اعضا، r: واکنش‌ها، j: تعداد گره‌ها، c: تعداد معادلات شرطی (مثلاً هر مفصل داخلی اتصال n عضو دارای n-1 معادله شرط است).',
        symbolsEn: 'm: members, r: reactions, j: joints, c: condition equations from internal hinges.',
      },
    ],
    units: [
      { quantityFa: 'درجه نامعینی (Ds, Dk)', quantityEn: 'Degrees Ds, Dk', siUnit: 'dimensionless', noteFa: 'عدد صحیح غیرمنفی برای سازه پایدار', noteEn: 'Non-negative integer for stable systems' },
      { quantityFa: 'مولفه نیروی واکنش', quantityEn: 'Reaction Force', siUnit: 'kN', noteFa: '۱۰۰۰ نیوتن', noteEn: '1000 N' },
    ],
    workedExample: {
      titleFa: 'تشخیص معینی یک قاب دوطبقه یا تک‌دهانه با پایه‌های گیردار',
      titleEn: 'Static & Kinematic Indeterminacy of a Fixed-Base Portal Frame',
      givenFa: 'یک قاب صفحه‌ای تک‌دهانه شامل ۲ ستون و ۱ تیر افقی (m = 3 عضو)، ۴ گره (j = 4) و دو تکیه‌گاه گیردار در پای ستون‌ها (هر پایه ۳ واکنش ⇒ r = 6) مفروض است؛ مفصل داخلی وجود ندارد (c = 0).',
      givenEn: 'A planar single-bay portal frame has 2 columns and 1 girder (m = 3), 4 joints (j = 4), two fixed bases (r = 6), and no internal hinges (c = 0).',
      steps: [
        {
          fa: 'گام ۱: اعمال فرمول درجه نامعینی قاب صفحه‌ای',
          en: 'Step 1: Apply planar frame indeterminacy formula',
          latex: 'D_s = (3m + r) - (3j + c) = (3\\times 3 + 6) - (3\\times 4 + 0) = 15 - 12 = 3',
        },
        {
          fa: 'گام ۲: شمارش درجات آزادی گره‌ها برای درجه نامعینی سینماتیکی (با صرف‌نظر از تغییرطول محوری یا کامل)',
          en: 'Step 2: Count independent joint DOFs (general 3 DOF/joint)',
          latex: 'D_k = 3j - r = 3(4) - 6 = 6\\;(\\text{general}),\\quad D_k^{\\text{inext}} = 3',
        },
      ],
      answerFa: 'پاسخ نهایی: قاب پایدار و از درجه ۳ نامعین استاتیکی است (Ds = 3) و در حالت کلی دارای ۶ درجه آزادی سینماتیکی (یا ۳ درجه آزادی با فرض صلبیت محوری اعضا) است.',
      answerEn: 'Answer: Stable frame, statically indeterminate to 3rd degree (Ds = 3) with 6 general DOFs (3 DOFs if inextensible).',
    },
    diagramType: 'struct_determinacy',
    diagramCaptionFa: 'مقایسه تیر معین، قاب نامعین از درجه ۳ و مکانیسم ناپایدار با سه تکیه‌گاه غلتکی موازی.',
    diagramCaptionEn: 'Comparison of determinate beam, 3rd-degree indeterminate frame, and unstable parallel-roller mechanism.',
    commonMistakesFa: [
      'نادیده گرفتن وضعیت ناپایداری هندسی (مثل تکیه‌گاه‌های موازی یا هم‌رس) فقط به دلیل برقراری r ≥ 3.',
      'شمارش نادرست معادلات شرطی c در مفصل‌های داخلی که بیش از ۲ عضو به هم می‌رسند (c = n - 1).',
    ],
    commonMistakesEn: [
      'Ignoring geometric instability (concurrent or parallel support lines) simply because r ≥ 3.',
      'Miscounting internal hinge condition equations c when n > 2 members meet (c = n - 1).',
    ],
    practicalNotesFa: [
      'سازه‌های نامعین در برابر بارگذاری اضافه ظرفیت بازتوزیع لنگر دارند اما در برابر نشست تکیه‌گاه و تغییرات دما تنش اضافی ایجاد می‌کنند.',
    ],
    practicalNotesEn: [
      'Indeterminate structures allow load redistribution before collapse but develop locked-in stresses from support settlements and thermal gradients.',
    ],
    exercises: [
      {
        id: 'ex_det_1',
        questionFa: 'یک تیر پیوسته با یک تکیه‌گاه مفصلی، دو غلتک و یک مفصل داخلی چه درجه نامعینی استاتیکی دارد؟',
        questionEn: 'Find Ds for a continuous beam supported by 1 pin, 2 rollers, and containing 1 internal hinge.',
        solutionFa: 'تعداد واکنش‌ها r = 2 + 1 + 1 = 4؛ معادلات تعادل ۳ + ۱ معادله شرطی مفصل داخلی ⇒ Ds = 4 - (3 + 1) = 0 (معین استاتیکی و از نوع تیر گربر).',
        solutionEn: 'Reactions r = 4; equilibrium + hinge equations = 3 + 1 = 4, so Ds = 0 (determinate Gerber beam).',
        solutionLatex: 'D_s = r - (3 + c) = 4 - (3 + 1) = 0',
      },
      {
        id: 'ex_det_2',
        questionFa: 'یک خرپای دوبعدی با j = 6 گره، m = 9 عضو و r = 3 واکنش غیرموازی و غیرهم‌رس بررسی کنید.',
        questionEn: 'Classify a 2D truss with j = 6 joints, m = 9 members, and r = 3 non-concurrent/non-parallel reactions.',
        solutionFa: 'مجموع مجهولات m + r = 9 + 3 = 12 و تعداد معادلات تعادل گره‌ها 2j = 12 است؛ پس Ds = 0 (معین و در صورت مثلث‌بندی صحیح، پایدار).',
        solutionEn: 'm + r = 12 equals 2j = 12, giving Ds = 0 (statically determinate if properly triangulated).',
        solutionLatex: 'D_s = (m + r) - 2j = (9 + 3) - 12 = 0',
      },
    ],
    summaryFa:
      'تشخیص دقیق Ds، Dk و پایداری هندسی تعیین می‌کند که آیا استاتیک کافی است یا باید از روش نیرو، روش تغییرمکان یا ماتریس سختی استفاده شود.',
    summaryEn:
      'Evaluating Ds, Dk, and geometric stability identifies whether pure statics suffices or flexibility/stiffness compatibility methods are required.',
    references: [
      'Hibbeler, R. C. (2022). Structural Analysis (11th Ed.), Chapter 2.',
      'Leet, K., Uang, C. M., & Gilbert, A. (2018). Fundamentals of Structural Analysis, Chapter 3.',
    ],
    recommendedCalcId: 'frame_2d',
    academicExt: F2_DET_INDET_ACADEMIC_EXT,
  },

  f2_force_method: {
    subtopicId: 'f2_force_method',
    facultyId: 'fac02',
    code: 'SA-202',
    titleFa: 'روش نیرو (سازگاری تغییرشکل‌ها و انعطاف‌پذیری)',
    titleEn: 'Force Method (Consistent Deformation & Flexibility)',
    prerequisitesFa: ['تغییرشکل تیرها (انتگرال‌گیری یا کار مجازی)', 'محاسبه درجه نامعینی Ds'],
    prerequisitesEn: ['Beam deflections (integration or virtual work)', 'Static indeterminacy Ds'],
    learningObjectivesFa: [
      'تبدیل سازه نامعین به سازه پایه معین با حذف مجهولات اضافی (Redundants)',
      'تشکیل معادلات سازگاری تغییرشکل با استفاده از ضرایب انعطاف‌پذیری f_ij',
      'حل سیستم‌های با نامعینی از درجه ۱ و ۲ تحت بار خارجی و نشست تکیه‌گاه',
    ],
    learningObjectivesEn: [
      'Release redundant forces to construct a stable statically determinate primary structure',
      'Formulate compatibility equations using flexibility coefficients f_ij',
      'Solve 1st- and 2nd-degree indeterminate beams/frames under loads and settlements',
    ],
    introductionFa:
      'روش نیرو یا روش تغییرشکل سازگار، کلاسیک‌ترین و مفهومی‌ترین روش تحلیل سازه‌های نامعین استاتیکی است. در این روش، نیروهای اضافی (Redundants) به‌عنوان مجهول انتخاب می‌شوند تا سازه به یک سازه پایه معین تبدیل شود و سپس شرط هندسی صفر بودن یا مقدار مشخص جابه‌جایی در محل آزادسازی، مجهولات را به‌دست می‌دهد.',
    introductionEn:
      'The Force Method (Method of Consistent Deformation) treats redundant reactions or internal moments as unknowns. Releasing them yields a determinate primary structure whose displacement compatibility restores the true indeterminate response.',
    conceptualExplanationFa: [
      'اگر یک تیر یک‌سرگیردار-یک‌سرغلتکی (درجه نامعینی ۱) داشته باشیم، با برداشتن تکیه‌گاه غلتکی B به‌عنوان مجهول اضافی X1، یک طره معین باقی می‌ماند. تحت بار واقعی، انتهای B به اندازه Δ10 تغییرمکان می‌دهد. سپس نیروی واحد X1 = 1 را در جهت مجهول وارد می‌کنیم تا جابه‌جایی f11 حاصل شود.',
      'با برهم‌نهی در محدوده رفتار خطی–کشسان، مجموع جابه‌جایی در محل تکیه‌گاه باید با قید واقعی (صفر یا نشست Δs) برابر شود. برای چند مجهول اضافی، ماتریس انعطاف‌پذیری [F] متقارن است (قضیه ماکسول–بتی: fij = fji).',
    ],
    conceptualExplanationEn: [
      'In a propped cantilever (Ds = 1), removing the roller reaction R_B as redundant X1 leaves a determinate cantilever. The real loads cause tip deflection Δ10, while a unit load X1 = 1 produces flexibility displacement f11.',
      'Linear elastic superposition enforces net tip displacement equal to zero (or prescribed settlement Δs). For multi-redundant systems, Maxwell–Betti reciprocity guarantees a symmetric flexibility matrix [F].',
    ],
    definitions: [
      {
        termFa: 'سازه پایه (Primary Structure)',
        termEn: 'Primary Determinate Structure',
        defFa: 'سازه معین و پایداری که با حذف دقیقاً Ds قید یا نیروی اضافی از سازه اصلی ساخته می‌شود.',
        defEn: 'Stable statically determinate structure formed by removing Ds redundant constraints.',
      },
      {
        termFa: 'ضریب انعطاف‌پذیری (f_ij)',
        termEn: 'Flexibility Coefficient (f_ij)',
        defFa: 'جابه‌جایی یا دوران در راستای مجهول اضافی i ناشی از اعمال بار یا لنگر واحد در راستای مجهول j.',
        defEn: 'Displacement along redundant DOF i due to a unit force/couple applied at DOF j.',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله سازگاری تک‌مجهولی و ماتریسی',
        nameEn: 'Compatibility Equations (Scalar & Matrix)',
        latex: '\\Delta_{10} + f_{11} X_1 = \\Delta_{1s}, \\qquad \\mathbf{F}\\mathbf{X} + \\mathbf{\\Delta}_0 = \\mathbf{\\Delta}_s',
        symbolsFa: 'Δ_10: تغییرمکان بار واقعی در سازه پایه، f_11: تغییرمکان بار واحد، X_1: نیروی اضافی، Δ_1s: نشست تکیه‌گاه در جهت X_1.',
        symbolsEn: 'Δ_10: primary displacement under real loads, f_11: unit-load flexibility, X_1: redundant, Δ_1s: prescribed settlement.',
      },
      {
        nameFa: 'انتگرال کار مجازی برای انعطاف‌پذیری خمشی',
        nameEn: 'Virtual Work Flexibility Integral',
        latex: 'f_{ij} = \\int_0^L \\frac{m_i(x)\\,m_j(x)}{EI}\\,dx',
        symbolsFa: 'm_i و m_j: لنگرهای خمشی ناشی از بارهای واحد مجازی i و j در سازه پایه.',
        symbolsEn: 'm_i, m_j: internal moments from unit virtual loads i and j on the primary structure.',
      },
    ],
    units: [
      { quantityFa: 'انعطاف‌پذیری انتقالی (f_ij)', quantityEn: 'Translational Flexibility', siUnit: 'm/kN, mm/kN', noteFa: 'تغییرمکان بر واحد نیرو', noteEn: 'Displacement per unit force' },
      { quantityFa: 'سختی خمشی (EI)', quantityEn: 'Flexural Rigidity (EI)', siUnit: 'kN·m², MN·m²', noteFa: '1 MN·m² = 1000 kN·m²', noteEn: '1 MN·m² = 1000 kN·m²' },
    ],
    workedExample: {
      titleFa: 'تحلیل تیر یک‌سرگیردار–یک‌سرغلتکی با بار گسترده یکنواخت',
      titleEn: 'Propped Cantilever Under Uniform Distributed Load w',
      givenFa: 'تیر AB به طول L = 6 m در A گیردار و در B روی غلتک است و بار گسترده w = 12 kN/m به سمت پایین را حمل می‌کند (EI ثابت).',
      givenEn: 'Beam AB of length L = 6 m is fixed at A, roller-supported at B, and carries downward UDL w = 12 kN/m (constant EI).',
      steps: [
        {
          fa: 'گام ۱: انتخاب R_B (رو به بالا مثبت) به عنوان مجهول اضافی X1 در طره معین',
          en: 'Step 1: Choose upward R_B as redundant X1 on determinate cantilever AB',
          latex: '\\Delta_{10} = -\\frac{wL^4}{8EI}, \\qquad f_{11} = +\\frac{L^3}{3EI}',
        },
        {
          fa: 'گام ۲: حل معادله سازگاری تغییرشکل صفر در B',
          en: 'Step 2: Solve compatibility condition at roller B',
          latex: '-\\frac{wL^4}{8EI} + \\frac{L^3}{3EI} R_B = 0 \\implies R_B = \\frac{3}{8}wL = \\frac{3}{8}(12)(6) = 27.0\\;\\text{kN}',
        },
        {
          fa: 'گام ۳: محاسبه واکنش تکیه‌گاه گیردار A از تعادل استاتیکی',
          en: 'Step 3: Compute reactions at fixed support A via equilibrium',
          latex: 'R_A = 12(6) - 27 = 45.0\\;\\text{kN},\\quad M_A = R_B L - \\frac{wL^2}{2} = 162 - 216 = -54.0\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: R_B = 27.0 kN، R_A = 45.0 kN و لنگر تکیه‌گاه گیردار A برابر 54.0 kN·m (کشش در تار بالایی = wL²/8) است.',
      answerEn: 'Answer: R_B = 27.0 kN, R_A = 45.0 kN, and hogging fixed-end moment at A is 54.0 kN·m (wL²/8).',
    },
    diagramType: 'struct_force_method',
    diagramCaptionFa: 'تبدیل تیر یک‌سرگیردار–یک‌سرغلتکی به طره معین و برهم‌نهی جابه‌جایی Δ₁₀ و انعطاف‌پذیری f₁₁.',
    diagramCaptionEn: 'Releasing roller B into a determinate primary cantilever and superposing Δ₁₀ + f₁₁·X₁ = 0.',
    commonMistakesFa: [
      'انتخاب نادرست مجهولات اضافی که باعث ناپایداری هندسی سازه پایه شود (مثلاً برداشتن هر دو قید چرخشی یک تیر ساده).',
      'ناهماهنگی علامت بین Δ10 (در جهت بار) و f11 (در جهت فرض‌شده برای مجهول X1).',
    ],
    commonMistakesEn: [
      'Selecting redundant releases that render the primary structure geometrically unstable (a mechanism).',
      'Inconsistent positive sign directions between primary displacement Δ10 and redundant unit load X1 = 1.',
    ],
    practicalNotesFa: [
      'روش نیرو برای سازه‌های با Ds کوچک (۱ تا ۳) در حل دستی سریع است، اما برای سازه‌های با Ds زیاد، روش تغییرمکان (سختی) سیستماتیک‌تر است.',
    ],
    practicalNotesEn: [
      'The Force Method shines for hand analysis of low-indeterminacy structures (Ds ≤ 3), whereas higher Ds favors computer-oriented displacement/stiffness methods.',
    ],
    exercises: [
      {
        id: 'ex_fm_1',
        questionFa: 'برای یک تیر یک‌سرگیردار–یک‌سرغلتکی به طول L = 4 m با بار متمرکز وسط دهانه P = 32 kN، واکنش غلتک R_B را بیابید (Δ10 = -5PL³/(48EI)).',
        questionEn: 'Find R_B for a 4 m propped cantilever with midspan point load P = 32 kN (Δ10 = -5PL³/(48EI)).',
        solutionFa: 'از سازگاری تغییرشکل: R_B = (5/48)/(1/3) P = (5/16) P = (5/16)(32) = 10.0 kN.',
        solutionEn: 'From compatibility: R_B = (5/16)P = (5/16)(32) = 10.0 kN.',
        solutionLatex: 'R_B = \\frac{5PL^3/(48EI)}{L^3/(3EI)} = \\frac{5}{16}P = 10.0\\;\\text{kN}',
      },
      {
        id: 'ex_fm_2',
        questionFa: 'اگر در تیر مثال حل‌شده (w = 12 kN/m, L = 6 m, EI = 30000 kN·m²)، تکیه‌گاه B به اندازه 10 mm به پایین نشست کند، مقدار تغییر R_B چقدر است؟',
        questionEn: 'If roller B settles downward by 10 mm in the worked example (EI = 30000 kN·m²), find the change in R_B.',
        solutionFa: 'با کاهش تغییرمکان به مقدار Δ_B = -0.01 m، مقدار R_B به اندازه ΔB / f11 = 0.01 × 3(30000)/6³ = 4.17 kN کاهش می‌یابد.',
        solutionEn: 'R_B decreases by ΔB / f11 = 0.01 × 3(30000)/216 = 4.17 kN.',
        solutionLatex: '\\Delta R_B = -\\frac{\\Delta_B}{L^3/(3EI)} = -\\frac{0.01\\times 90000}{216} = -4.17\\;\\text{kN}',
      },
    ],
    summaryFa:
      'روش نیرو با آزادسازی مجهولات اضافی و برقراری شرط سازگاری هندسی، نیروهای نامعین و عکس‌العمل‌ها را با دقت کامل استخراج می‌کند.',
    summaryEn:
      'The Force Method releases redundant forces and enforces geometric compatibility [F]{X}+{Δ₀}={Δs} to recover exact indeterminate responses.',
    references: [
      'Hibbeler, R. C. (2022). Structural Analysis (11th Ed.), Chapter 10.',
      'Ghali, A., Neville, A. M., & Brown, T. G. (2017). Structural Analysis: A Unified Classical and Matrix Approach.',
    ],
    recommendedCalcId: 'frame_2d',
    ...FAC02_INDETERMINATE_BEAM_UPGRADES.f2_force_method,
  },

  f2_disp_method: {
    subtopicId: 'f2_disp_method',
    facultyId: 'fac02',
    code: 'SA-203',
    titleFa: 'روش تغییرمکان و مبانی روش سختی مستقیم',
    titleEn: 'Displacement Method & Direct Stiffness Foundations',
    prerequisitesFa: ['روش نیرو و درجات آزادی سینماتیکی Dk', 'ماتریس‌ها و حل دستگاه معادلات خطی'],
    prerequisitesEn: ['Kinematic DOFs Dk', 'Linear algebra & matrix systems'],
    learningObjectivesFa: [
      'درک معکوس بودن منطق روش تغییرمکان نسبت به روش نیرو (مجهولات جابه‌جایی و معادلات تعادل)',
      'تشکیل بردار بارهای گرهی معادل از لنگرهای گیرداری (FEM) و جمع‌آوری ماتریس سختی کل [K]',
      'اتصال تئوری کلاسیک شیب–افت و هاردی کراس به تحلیلگر ماتریسی قاب دوبعدی (FEM)',
    ],
    learningObjectivesEn: [
      'Contrast the Displacement Method (unknown DOFs, equilibrium equations) with the Force Method',
      'Assemble the global stiffness matrix [K] and equivalent nodal load vector from fixed-end actions',
      'Connect classical Slope-Deflection/Hardy Cross to modern Direct Stiffness matrix FEA',
    ],
    introductionFa:
      'برخلاف روش نیرو که به انتخاب دلخواه سازه پایه معین وابسته است، روش تغییرمکان یک الگوریتم یکتا و کاملاً قابل برنامه‌نویسی دارد. تمام نرم‌افزارهای تحلیل سازه (از جمله تحلیلگر قاب دوبعدی همین سامانه) بر پایه همین روش کار می‌کنند.',
    introductionEn:
      'Unlike the Force Method, which depends on arbitrary primary releases, the Displacement Method has a unique, systematic formulation that underpins virtually all modern structural engineering software, including the built-in 2D Frame FEA engine.',
    conceptualExplanationFa: [
      'در روش تغییرمکان ابتدا تمام درجات آزادی گره‌ها (Dk) قفل می‌شوند تا تغییرمکان‌ها صفر شود (حالت گیردار کامل). در این حالت واکنش‌های قفل‌کننده (Fixed-End Forces) برای بارهای میانی دهانه به‌دست می‌آید.',
      'سپس تغییرمکان‌ها و دوران‌های گرهی مجهول {d} آزاد می‌شوند تا تعادل نیرو و لنگر در تمام گره‌های آزاد برقرار گردد: [K]{d} = {F_nodal} - {FEM}. پس از حل {d}، نیروهای انتهایی هر عضو به‌طور مستقیم محاسبه می‌شوند.',
    ],
    conceptualExplanationEn: [
      'All free nodal DOFs (Dk) are first restrained to obtain fixed-end forces for member loads. Releasing these restraints enforces nodal equilibrium [K]{d} = {F_external} - {F_fixed}.',
      'Once nodal displacements and rotations {d} are solved, member end forces follow directly from element stiffness equations.',
    ],
    definitions: [
      {
        termFa: 'سختی خمشی گره (4EI/L و 2EI/L)',
        termEn: 'Flexural Stiffness Terms (4EI/L, 2EI/L)',
        defFa: 'لنگر مورد نیاز برای ایجاد دوران واحد در انتهای نزدیک (4EI/L) و لنگر منتقل‌شده به انتهای دور گیردار (2EI/L).',
        defEn: 'Moment producing unit near-end rotation (4EI/L) and carried-over far-end moment (2EI/L).',
      },
      {
        termFa: 'ماتریس سختی کل [K]',
        termEn: 'Global Stiffness Matrix [K]',
        defFa: 'ماتریس متقارن و معین مثبت که بردار تغییرمکان‌های گرهی {d} را به بردار بارهای گرهی {F} مرتبط می‌کند.',
        defEn: 'Symmetric positive-definite matrix mapping free nodal DOFs {d} to equivalent nodal forces {F}.',
      },
    ],
    formulas: [
      {
        nameFa: 'دستگاه تعادل کل روش سختی',
        nameEn: 'Global Stiffness Equilibrium Equation',
        latex: '\\mathbf{K}\\,\\mathbf{d} = \\mathbf{F}_{\\text{ext}} - \\mathbf{F}_{\\text{FEM}}',
        symbolsFa: 'K: ماتریس سختی مونتاژشده، d: بردار دوران‌ها و جابه‌جایی‌های آزاد، F_ext: بارهای مستقیم گرهی، F_FEM: بارهای گیرداری.',
        symbolsEn: 'K: assembled stiffness matrix, d: free nodal DOFs, F_ext: direct nodal loads, F_FEM: fixed-end forces.',
      },
      {
        nameFa: 'ماتریس سختی خمشی عضو تیر (۲ گره بدون محوری)',
        nameEn: '4×4 Euler-Bernoulli Beam Stiffness Coefficients',
        latex: 'M_i = \\frac{2EI}{L}(2\\theta_i + \\theta_j), \\quad k_{\\text{rot,near}} = \\frac{4EI}{L},\\quad k_{\\text{rot,far}} = \\frac{2EI}{L}',
        symbolsFa: 'EI: سختی خمشی، L: طول المان، θ_i و θ_j: دوران گره‌های ابتدا و انتها.',
        symbolsEn: 'EI: flexural rigidity, L: span length, θ_i, θ_j: end rotations.',
      },
    ],
    units: [
      { quantityFa: 'سختی دورانی (k_θθ)', quantityEn: 'Rotational Stiffness', siUnit: 'kN·m/rad', noteFa: 'لنگر لازم برای یک رادیان دوران', noteEn: 'Moment per radian of rotation' },
      { quantityFa: 'سختی انتقالی (k_ΔΔ)', quantityEn: 'Translational Stiffness', siUnit: 'kN/m', noteFa: 'نیرو لازم برای واحد تغییرمکان', noteEn: 'Force per unit displacement' },
    ],
    workedExample: {
      titleFa: 'تحلیل گره میانی یک تیر پیوسته دوسرگیردار با کوپل گرهی',
      titleEn: '2-Span Fixed Beam Subjected to Joint Couple Moment at B',
      givenFa: 'تیر پیوسته A–B–C در A و C گیردار است (L1 = L2 = 4 m، EI = 20 MN·m² = 20000 kN·m²). یک کوپل پادساعتگرد M0 = +30 kN·m مستقیماً به گره B وارد می‌شود (بدون بار دهانه).',
      givenEn: 'Continuous beam A–B–C is fixed at A and C (L1 = L2 = 4 m, EI = 20000 kN·m²). A CCW couple M0 = +30 kN·m acts at joint B.',
      steps: [
        {
          fa: 'گام ۱: تشکیل سختی دورانی کل در تک درجه آزادی آزاد θ_B',
          en: 'Step 1: Assemble total rotational stiffness at sole free DOF θ_B',
          latex: 'K_{BB} = \\frac{4EI}{L_1} + \\frac{4EI}{L_2} = \\frac{8(20000)}{4} = 40000\\;\\text{kN}\\cdot\\text{m}/\\text{rad}',
        },
        {
          fa: 'گام ۲: حل تعادل گرهی K_BB · θ_B = M0',
          en: 'Step 2: Solve nodal equilibrium equation',
          latex: '\\theta_B = \\frac{30}{40000} = 7.5\\times 10^{-4}\\;\\text{rad} = 0.75\\;\\text{mrad}',
        },
        {
          fa: 'گام ۳: بازیابی لنگرهای انتهایی اعضا',
          en: 'Step 3: Recover member end moments',
          latex: 'M_{BA} = M_{BC} = \\frac{4EI}{4}\\theta_B = 15.0\\;\\text{kN}\\cdot\\text{m},\\quad M_{AB} = M_{CB} = 7.5\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: دوران گره B برابر +0.75 mrad و کوپل ۳۰ بین دو دهانه مساوی تقسیم می‌شود (۱۵ در B و ۷.۵ در تکیه‌گاه‌های گیردار A و C).',
      answerEn: 'Answer: θ_B = +0.75 mrad; the 30 kN·m couple splits equally (15 kN·m at B and 7.5 kN·m carried over to A and C).',
    },
    diagramType: 'struct_frame_sway_compare',
    diagramCaptionFa: 'قاب نامعین ۳ درجه آزادی (θ_B، θ_C و تغییرمکان جانبی Δ) و اثر نسبت سختی تیر به ستون (Ib/Ic) در توزیع لنگر.',
    diagramCaptionEn: '3-DOF sway portal frame (θ_B, θ_C, Δ) illustrating beam-to-column stiffness ratio (Ib/Ic) moment distribution.',
    commonMistakesFa: [
      'فراموش کردن معکوس‌سازی علامت لنگرهای گیرداری هنگام انتقال به سمت راست معادله [K]{d} = {F_ext} - {F_FEM}.',
      'تبدیل نکردن سختی EI از MN·m² به kN·m² که باعث خطای ضریب ۱۰۰۰ در دوران‌ها می‌شود.',
    ],
    commonMistakesEn: [
      'Forgetting to negate Fixed-End Forces when moving them to the right-hand side of [K]{d} = {F_ext} - {F_FEM}.',
      'Mixing EI in MN·m² with moments in kN·m without the 1000 unit factor, scaling rotations by 1000×.',
    ],
    practicalNotesFa: [
      'برای اجرای عددی چندضلعی‌ها و قاب‌های واقعی با چندین گره، از تحلیلگر قاب و خرپای دوبعدی (ابزار ۱۶) در همین بخش استفاده کنید.',
    ],
    practicalNotesEn: [
      'For multi-story frames and trusses with many DOFs, launch the built-in 2D Frame & Truss FEM Analyzer (Tool 16).',
    ],
    exercises: [
      {
        id: 'ex_dm_1',
        questionFa: 'در مثال حل‌شده، اگر دهانه AB دارای ممان اینرسی 2I باشد (L1 = L2 = 4 m)، سهم لنگر M_BA از کوپل 30 kN·m چقدر می‌شود؟',
        questionEn: 'If span AB has stiffness 2I while BC has I (equal spans), what share M_BA of the 30 kN·m couple does AB resist?',
        solutionFa: 'سختی‌ها به نسبت ۲ به ۱ است (k_BA = 2/3 کل، k_BC = 1/3 کل)؛ بنابراین M_BA = (2/3)(30) = 20.0 kN·m.',
        solutionEn: 'Stiffness ratio is 2:1, so span AB resists (2/3)(30) = 20.0 kN·m.',
        solutionLatex: 'M_{BA} = \\frac{4E(2I)/L}{4E(2I)/L + 4EI/L}\\times 30 = \\frac{2}{3}(30) = 20.0\\;\\text{kN}\\cdot\\text{m}',
      },
      {
        id: 'ex_dm_2',
        questionFa: 'اگر انتهای C به‌جای گیردار، مفصلی باشد، سختی دورانی دهانه BC از سمت B چه ضریبی می‌گیرد؟',
        questionEn: 'If far end C is pinned instead of fixed, what is the rotational stiffness of span BC at joint B?',
        solutionFa: 'با شرط M_CB = 0، سختی انتهای نزدیک به 3EI/L2 کاهش می‌یابد (ضریب ۳/۴ نسبت به حالت دوسرگیردار).',
        solutionEn: 'With M_CB = 0, near-end stiffness reduces to 3EI/L2 (75% of the fixed far-end stiffness).',
        solutionLatex: 'k_{BC}^{\\text{mod}} = \\frac{3EI}{L_2} = \\frac{3}{4}\\left(\\frac{4EI}{L_2}\\right)',
      },
    ],
    summaryFa:
      'روش تغییرمکان تغییرمکان‌های گرهی را به‌عنوان مجهولات اصلی حل کرده و با مونتاژ [K] پایه تمام تحلیل‌گرهای اجزای محدود مهندسی است.',
    summaryEn:
      'The Displacement Method solves nodal DOFs via [K]{d} = {F_ext} - {F_FEM}, serving as the universal engine for matrix structural analysis.',
    references: [
      'McGuire, W., Gallagher, R. H., & Ziemian, R. D. (2000). Matrix Structural Analysis (2nd Ed.).',
      'Kassimali, A. (2020). Structural Analysis (6th Ed.), Chapters 17–18.',
    ],
    recommendedCalcId: 'frame_2d',
    ...FAC02_INDETERMINATE_BEAM_UPGRADES.f2_disp_method,
  },

  f2_slope_deflection: {
    subtopicId: 'f2_slope_deflection',
    facultyId: 'fac02',
    code: 'SA-204',
    titleFa: 'روش شیب و افت (Slope-Deflection Method)',
    titleEn: 'Slope-Deflection Method for Continuous Beams & Frames',
    prerequisitesFa: ['روش تغییرمکان (Dk)', 'فرمول‌های تغییرشکل تیر و لنگرهای گیرداری (FEM)'],
    prerequisitesEn: ['Kinematic degrees of freedom', 'Beam flexure and Fixed-End Moments (FEM)'],
    learningObjectivesFa: [
      'نوشتن دقیق معادله شیب–افت بر حسب θ_i، θ_j، چرخش وتر ψ_ij و لنگر گیرداری FEM_ij',
      'تأثیر نشست تکیه‌گاه Δ (زاویه وتر ψ = Δ/L) و کاربرد معادله اصلاح‌شده برای انتهای مفصلی',
      'حل تیرهای پیوسته نامعین و کنترل کامل تعادل گره و واکنش تکیه‌گاه‌ها',
    ],
    learningObjectivesEn: [
      'Formulate slope-deflection equations in terms of θ_i, θ_j, chord rotation ψ_ij, and FEM_ij',
      'Incorporate support settlements Δ via chord rotation ψ = Δ/L and modified pin-end equations',
      'Solve indeterminate continuous beams and verify joint moment and force equilibrium',
    ],
    introductionFa:
      'روش شیب و افت نخستین فرمول‌بندی کلاسیک روش تغییرمکان است که توسط جرج منی در سال ۱۹۱۵ برای تحلیل قاب‌های صلب و تیرهای پیوسته توسعه یافت. این روش به‌ویژه هنگام بررسی اثر نشست تکیه‌گاه‌ها بسیار دقیق و شفاف است.',
    introductionEn:
      'Developed by George Maney in 1915, the Slope-Deflection Method expresses member end moments directly in terms of joint rotations and chord settlements, offering a crystal-clear formulation for continuous beams and sway/non-sway frames.',
    conceptualExplanationFa: [
      'در قرارداد استاندارد، لنگرهای انتهایی پادساعتگرد (CCW) و دوران‌های پادساعتگرد مثبت فرض می‌شوند. برای هر عضو منشوری، لنگر انتهای i مجموع چهار سهم است: دوران انتهای نزدیک (2θ_i)، دوران انتهای دور (θ_j)، چرخش محور عضو ناشی از نشست نسبی (-3ψ_ij) و لنگر گیرداری ناشی از بار میانی (FEM_ij).',
      'هنگامی که انتهای دور یک عضو روی غلتک یا مفصل انتهایی قرار داشته باشد و لنگری نگیرد (M_ji = 0)، می‌توان از معادله اصلاح‌شده با ضریب 3EI/L به‌جای 2EI/L(2θ_i+θ_j) استفاده کرد تا یک مجهول θ_j کمتر شود.',
    ],
    conceptualExplanationEn: [
      'Using CCW-positive sign convention, each end moment combines near-end rotation (2θ_i), far-end rotation (θ_j), relative support settlement chord rotation (-3ψ_ij), and Fixed-End Moment (FEM_ij).',
      'When a far end is pinned or roller-supported (M_ji = 0), eliminating θ_j upfront yields the modified 3EI/L slope-deflection equation, cutting unknown DOFs.',
    ],
    definitions: [
      {
        termFa: 'زاویه چرخش وتر (ψ_ij = Δ/L)',
        termEn: 'Chord Rotation Angle (ψ_ij)',
        defFa: 'زاویه چرخش خط واصل دو سر عضو بر اثر نشست نسبی تکیه‌گاه‌ها (پادساعتگرد مثبت).',
        defEn: 'Rigid rotation of the straight chord joining member ends due to relative settlement (CCW +).',
      },
      {
        termFa: 'لنگر گیرداری (FEM_ij)',
        termEn: 'Fixed-End Moment (FEM_ij)',
        defFa: 'لنگر انتهایی در حالتی که تمام دوران‌ها و نشست‌های گره صفر قفل شده باشند (برای بار یکنواخت wL²/12± و بار وسط دهانه PL/8±).',
        defEn: 'End moment with both ends fixed against rotation and translation (±wL²/12 for UDL, ±PL/8 for midspan P).',
      },
    ],
    formulas: [
      {
        nameFa: 'معادله عمومی شیب و افت (دو سر متصل)',
        nameEn: 'General Slope-Deflection Equation',
        latex: 'M_{ij} = \\frac{2EI}{L}\\left(2\\theta_i + \\theta_j - 3\\psi_{ij}\\right) + FEM_{ij}',
        symbolsFa: 'M_ij: لنگر انتهای i (CCW +)، ψ_ij: چرخش وتر عضو (CCW +)، FEM_ij: لنگر گیرداری.',
        symbolsEn: 'M_ij: end moment at i (CCW +), ψ_ij: chord rotation (CCW +), FEM_ij: fixed-end moment.',
      },
      {
        nameFa: 'معادله اصلاح‌شده برای انتهای دور مفصلی (M_ji = 0)',
        nameEn: 'Modified Equation for Pinned Far End j',
        latex: 'M_{ij} = \\frac{3EI}{L}\\left(\\theta_i - \\psi_{ij}\\right) + \\left(FEM_{ij} - \\frac{1}{2}FEM_{ji}\\right)',
        symbolsFa: 'برای بار متمرکز وسط دهانه P روی عضو BC با انتهای مفصلی C: لنگر گیرداری اصلاح‌شده برابر +3PL/16 است.',
        symbolsEn: 'For midspan load P on span BC with pinned C, modified FEM_BC equals +3PL/16.',
      },
    ],
    units: [
      { quantityFa: 'دوران گره (θ_B)', quantityEn: 'Joint Rotation (θ_B)', siUnit: 'rad, mrad', noteFa: '1 mrad = 0.001 rad ≈ 0.0573°', noteEn: '1 mrad = 0.001 rad' },
      { quantityFa: 'لنگر انتهایی (M_ij)', quantityEn: 'End Moment (M_ij)', siUnit: 'kN·m', noteFa: 'پادساعتگرد مثبت (CCW +)', noteEn: 'CCW positive convention' },
    ],
    workedExample: {
      titleFa: 'تحلیل تیر پیوسته دو دهانه A–B–C با روش شیب و افت',
      titleEn: '2-Span Continuous Beam A–B–C via Slope-Deflection',
      givenFa: 'تیر پیوسته A–B–C در A و C گیردار است (L1 = 6 m با بار w1 = 18 kN/m؛ L2 = 5 m با بار متمرکز وسط دهانه P2 = 40 kN). سختی خمشی EI1 = EI2 = 40 MN·m² و نشست ΔB = 0 است.',
      givenEn: 'Continuous beam A–B–C fixed at A and C has L1 = 6 m (UDL w1 = 18 kN/m), L2 = 5 m (midspan P2 = 40 kN), EI = 40 MN·m² = 40000 kN·m², ΔB = 0.',
      steps: [
        {
          fa: 'گام ۱: محاسبه لنگرهای گیرداری (FEM) با قرارداد پادساعتگرد مثبت',
          en: 'Step 1: Compute Fixed-End Moments (CCW +)',
          latex: 'FEM_{AB}=-FEM_{BA}=+\\frac{18(6)^2}{12}=+54.0,\\quad FEM_{BC}=-FEM_{CB}=+\\frac{40(5)}{8}=+25.0\\;\\text{kN}\\cdot\\text{m}',
        },
        {
          fa: 'گام ۲: تشکیل معادلات M_BA و M_BC بر حسب تنها مجهول θ_B و برقراری تعادل M_BA + M_BC = 0',
          en: 'Step 2: Write M_BA, M_BC in terms of θ_B and enforce M_BA + M_BC = 0',
          latex: '\\left(\\frac{4(40000)}{6} + \\frac{4(40000)}{5}\\right)\\theta_B - 54 + 25 = 0 \\implies 58666.7\\,\\theta_B = 29 \\implies \\theta_B = +0.4943\\;\\text{mrad}',
        },
        {
          fa: 'گام ۳: جایگذاری θ_B برای استخراج تمام لنگرهای انتهایی',
          en: 'Step 3: Back-substitute θ_B to obtain all end moments',
          latex: 'M_{AB}=+60.59,\\;M_{BA}=-40.82,\\;M_{BC}=+40.82,\\;M_{CB}=-17.09\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: دوران گره میانی θB = +0.4943 mrad و لنگر خمشی روی تکیه‌گاه B برابر 40.82 kN·m (منفی/کشش تار بالا) است. این اعداد را مستقیماً در آزمایشگاه ابزار ۱۸ ببینید.',
      answerEn: 'Answer: θB = +0.4943 mrad and interior hogging moment at B is 40.82 kN·m (matches Calculator Tool 18).',
    },
    diagramType: 'struct_slope_deflection',
    diagramCaptionFa: 'مدل تیر دو دهانه A–B–C، دوران گره θ_B، چرخش وتر ناشی از نشست Δ_B و قرارداد علامت پادساعتگرد لنگرها.',
    diagramCaptionEn: 'Two-span beam A–B–C showing joint rotation θ_B, settlement chord rotation, and CCW+ moments.',
    commonMistakesFa: [
      'اشتباه گرفتن علامت ψ هنگام نشست تکیه‌گاه میانی: اگر B نسبت به A پایین برود، وتر AB ساعتگرد می‌چرخد (ψ_AB منفی) ولی وتر BC پادساعتگرد می‌چرخد (ψ_BC مثبت).',
      'خلط قرارداد علامت خمشی تیر (کشش پایین +) با قرارداد علامت انتهایی گره (پادساعتگرد +).',
    ],
    commonMistakesEn: [
      'Reversing chord rotation signs under settlement: downward ΔB gives CW rotation on AB (ψ_AB < 0) and CCW rotation on BC (ψ_BC > 0).',
      'Confusing beam sagging sign convention with CCW-positive member-end moment convention.',
    ],
    practicalNotesFa: [
      'در تیر پیوسته، روی یک تکیه‌گاه میانی بدون کوپل متمرکز باید دقیقاً M_BA + M_BC = 0 برقرار باشد؛ این بهترین کنترل صحت حل است.',
    ],
    practicalNotesEn: [
      'Always verify M_BA + M_BC = 0 at interior supports with no applied couple as an immediate arithmetic check.',
    ],
    exercises: [
      {
        id: 'ex_sd_1',
        questionFa: 'در مثال حل‌شده، اگر تکیه‌گاه B به اندازه 15 mm به پایین نشست کند، مقدار چرخش وتر ψ_AB و ψ_BC بر حسب mrad چند است؟',
        questionEn: 'If support B settles downward by 15 mm in the worked example, find chord rotations ψ_AB and ψ_BC in mrad.',
        solutionFa: 'نشست پایین‌رونده در B باعث چرخش ساعتگرد دهانه AB و چرخش پادساعتگرد دهانه BC می‌شود: ψ_AB = -0.015/6 = -2.50 mrad و ψ_BC = +0.015/5 = +3.00 mrad.',
        solutionEn: 'Downward B rotates chord AB CW and chord BC CCW: ψ_AB = -2.50 mrad and ψ_BC = +3.00 mrad.',
        solutionLatex: '\\psi_{AB} = -\\frac{0.015}{6} = -2.50\\;\\text{mrad},\\quad \\psi_{BC} = +\\frac{0.015}{5} = +3.00\\;\\text{mrad}',
      },
      {
        id: 'ex_sd_2',
        questionFa: 'اگر در مثال حل‌شده انتهای C مفصلی باشد، معادله M_BC از چه FEM اصلاح‌شده و چه ضریب سختی استفاده می‌کند؟',
        questionEn: 'If end C is pinned in the worked example, what modified FEM_BC and rotational stiffness apply?',
        solutionFa: 'سختی BC برابر 3EI/L2 و FEM_BC اصلاح‌شده برابر 3*P2*L2/16 = 3(40)(5)/16 = +37.5 kN·m خواهد بود.',
        solutionEn: 'Stiffness becomes 3EI/L2 and modified FEM_BC = 3(40)(5)/16 = +37.5 kN·m.',
        solutionLatex: 'FEM_{BC}^{\\text{mod}} = \\frac{3P_2 L_2}{16} = \\frac{3(40)(5)}{16} = +37.5\\;\\text{kN}\\cdot\\text{m}',
      },
    ],
    summaryFa:
      'روش شیب و افت با حل دوران‌های گرهی از تعادل لنگرها، لنگرهای انتهایی تیرها و قاب‌ها را همراه با اثر دقیق نشست‌ها محاسبه می‌کند.',
    summaryEn:
      'Slope-Deflection converts kinematic unknowns (joint rotations and chord settlements) into closed-form end moments via joint equilibrium.',
    references: [
      'Hibbeler, R. C. (2022). Structural Analysis (11th Ed.), Chapter 11.',
      'Kassimali, A. (2020). Structural Analysis (6th Ed.), Chapter 15.',
    ],
    recommendedCalcId: 'structural_lab',
    recommendedStructuralMode: 'slope_deflection',
    ...FAC02_INDETERMINATE_BEAM_UPGRADES.f2_slope_deflection,
  },

  f2_moment_dist: {
    subtopicId: 'f2_moment_dist',
    facultyId: 'fac02',
    code: 'SA-205',
    titleFa: 'روش توزیع لنگر هاردی کراس (Moment Distribution)',
    titleEn: 'Moment Distribution Method (Hardy Cross)',
    prerequisitesFa: ['سختی خمشی نسبی I/L', 'لنگرهای گیرداری (FEM) و قرارداد علامت شیب–افت'],
    prerequisitesEn: ['Relative bending stiffness I/L', 'Fixed-End Moments (FEM) & sign conventions'],
    learningObjectivesFa: [
      'محاسبه سختی نسبی اعضا (با اعمال ضریب ۳/۴ برای انتهای مفصلی) و ضرایب توزیع DF در هر گره',
      'اجرای چرخه تکراری قفل‌کردن، بالانس نامتعادلی گره‌ها و انتقال نیمی از لنگر (COF = 0.5)',
      'راستی‌آزمایی همگرایی جدول توزیع لنگر در مقایسه با روش شیب و افت',
    ],
    learningObjectivesEn: [
      'Compute relative stiffnesses (with 3/4 factor for pinned far ends) and joint distribution factors DF',
      'Perform iterative locking, balancing, and carry-over (COF = 0.5) cycles cleanly',
      'Cross-verify converged Hardy Cross moments against exact Slope-Deflection solutions',
    ],
    introductionFa:
      'در سال ۱۹۳۰ هاردی کراس روش توزیع لنگر را معرفی کرد که بدون نیاز به حل دستگاه معادلات خطی، لنگرهای انتهایی تیرهای پیوسته و قاب‌های بدون جابه‌جایی جانبی را از طریق چرخه‌های متوالی تعادل‌بخشی به‌دست می‌آورد و شهود فیزیکی فوق‌العاده‌ای از توزیع بار میان اعضا ایجاد می‌کند.',
    introductionEn:
      'Introduced by Hardy Cross in 1930, Moment Distribution solves indeterminate beams and non-sway frames iteratively without simultaneous equation solvers—providing immediate physical intuition for how stiffness attracts bending moments.',
    conceptualExplanationFa: [
      'در گام اول تمام گره‌ها قفل فرض می‌شوند و FEM محاسبه می‌گردد. مجموع جبری لنگرها در هر گره آزاد، لنگر نامتعادل (ΔM) است. با باز کردن قفل گره، لنگری به اندازه -ΔM به تناسب ضرایب توزیع DF_ij = k_ij / Σk میان اعضا تقسیم می‌شود.',
      'بخش توزیع‌شده در یک سر عضو، ضریب انتقال COF = 0.5 را به سر دورِ قفل‌شده منتقل می‌کند (اگر سر دور گیردار یا گره پیوسته باشد). اگر سر دور یک انتهای مفصلی/غلتکی آزاد باشد و از همان ابتدا با سختی اصلاح‌شده 3I/(4L) مدل شود، هیچ انتقالی به آن سر انجام نمی‌شود.',
    ],
    conceptualExplanationEn: [
      'With all joints locked, FEMs are computed. Any unbalanced moment ΔM at a joint is balanced by applying -ΔM distributed across connected members in proportion to DF_ij = k_ij / Σk.',
      'Half of each distributed moment carries over (COF = 0.5) to a fixed far end. If a far end is an exterior pin/roller modeled with modified stiffness 3I/(4L), it stays at zero moment with zero carry-over.',
    ],
    definitions: [
      {
        termFa: 'ضریب توزیع (DF)',
        termEn: 'Distribution Factor (DF)',
        defFa: 'نسبت سختی خمشی عضو به مجموع سختی تمام اعضای متصل به آن گره (مجموع DFها در هر گره آزاد = ۱.۰).',
        defEn: 'Ratio of a member rotational stiffness to total joint rotational stiffness (sum of DFs = 1.0).',
      },
      {
        termFa: 'ضریب انتقال (COF = +0.5)',
        termEn: 'Carry-Over Factor (COF = 0.5)',
        defFa: 'سهمی از لنگر توزیع‌شده در انتهای نزدیک که هم‌علامت به انتهای دورِ گیردار منتقل می‌شود.',
        defEn: 'Fraction (1/2, same sign) of a distributed moment transferred to a fixed far end.',
      },
    ],
    formulas: [
      {
        nameFa: 'سختی اصلاح‌شده و ضریب توزیع',
        nameEn: 'Stiffness & Distribution Factor',
        latex: 'k_{ij} = \\alpha\\frac{I_{ij}}{L_{ij}}\\;(\\alpha=1\\;\\text{fixed},\\;\\alpha=\\tfrac{3}{4}\\;\\text{pinned}),\\qquad DF_{ij} = \\frac{k_{ij}}{\\sum_{m} k_{im}}',
        symbolsFa: 'I_ij: ممان اینرسی نسبی، L_ij: طول دهانه، α: ضریب شرط تکیه‌گاه دور.',
        symbolsEn: 'I_ij: relative inertia, L_ij: span, α: far-end boundary factor.',
      },
      {
        nameFa: 'بالانس و انتقال یک چرخه هاردی کراس',
        nameEn: 'Balancing & Carry-Over Step',
        latex: '\\text{Dist}_{ij} = -DF_{ij}\\sum M_i,\\qquad CO_{j\\leftarrow i} = \\frac{1}{2}\\,\\text{Dist}_{ij}',
        symbolsFa: 'ΣM_i: لنگر نامتعادل در گره i پیش از آزادسازی، CO: لنگر انتقالی به سر دور j.',
        symbolsEn: 'ΣM_i: unbalanced joint moment before release, CO: carried-over moment to far end j.',
      },
    ],
    units: [
      { quantityFa: 'ضریب توزیع (DF)', quantityEn: 'Distribution Factor', siUnit: 'dimensionless', noteFa: 'عددی بین ۰ تا ۱', noteEn: 'Scalar between 0 and 1' },
      { quantityFa: 'لنگر (M, FEM)', quantityEn: 'Moment', siUnit: 'kN·m', noteFa: 'پادساعتگرد مثبت', noteEn: 'CCW positive' },
    ],
    workedExample: {
      titleFa: 'حل تیر پیوسته دو دهانه با ممان اینرسی غیریکنواخت (I1 = 1.5I, I2 = I)',
      titleEn: '2-Span Beam with Non-Uniform Stiffness via Hardy Cross',
      givenFa: 'تیر پیوسته A–B–C در A و C گیردار است: دهانه AB (L1 = 6 m، I1 = 1.5، w1 = 20 kN/m) و دهانه BC (L2 = 5 m، I2 = 1.0، بار متمرکز وسط دهانه P2 = 48 kN).',
      givenEn: 'Continuous beam A–B–C fixed at A & C: span AB (L1=6 m, I1=1.5, w1=20 kN/m) and span BC (L2=5 m, I2=1.0, midspan P2=48 kN).',
      steps: [
        {
          fa: 'گام ۱: محاسبه سختی نسبی و ضرایب توزیع در گره B (تکیه‌گاه A و C گیردار ⇒ DF_A = DF_C = 0)',
          en: 'Step 1: Relative stiffnesses and distribution factors at B',
          latex: 'k_{BA}=\\frac{1.5}{6}=0.25,\\;k_{BC}=\\frac{1.0}{5}=0.20 \\implies DF_{BA}=\\frac{0.25}{0.45}=0.5556,\\;DF_{BC}=0.4444',
        },
        {
          fa: 'گام ۲: محاسبه FEM و بالانس گره B (تک‌گره آزاد ⇒ همگرایی دقیق در ۱ چرخه!)',
          en: 'Step 2: Fixed-End Moments & single exact balance cycle at B',
          latex: '\\Delta M_B = -60 + 30 = -30 \\implies \\text{Dist}_{BA}=+16.67,\\;\\text{Dist}_{BC}=+13.33,\\;CO_{AB}=+8.33,\\;CO_{CB}=+6.67',
        },
        {
          fa: 'گام ۳: جمع نهایی ستون‌های جدول هاردی کراس',
          en: 'Step 3: Sum columns to get final exact moments',
          latex: 'M_{AB}=+68.33,\\;M_{BA}=-43.33,\\;M_{BC}=+43.33,\\;M_{CB}=-23.33\\;\\text{kN}\\cdot\\text{m}',
        },
      ],
      answerFa: 'پاسخ نهایی: چون تنها گره B قابلیت چرخش داشت، جدول در ۱ چرخه دقیقاً همگرا شد و M_BA = -43.33, M_BC = +43.33 kN·m حاصل گردید.',
      answerEn: 'Answer: Since only joint B rotates, 1 cycle gives exact convergence: M_AB=+68.33, M_BA=-43.33, M_BC=+43.33, M_CB=-23.33 kN·m.',
    },
    diagramType: 'struct_moment_dist',
    diagramCaptionFa: 'ضرایب توزیع در گره میانی B و انتقال نصف لنگر توزیع‌شده (COF = 0.5) به تکیه‌گاه‌های مجاور.',
    diagramCaptionEn: 'Distribution factors at joint B and 50% carry-over arrows to adjacent supports.',
    commonMistakesFa: [
      'اعمال COF = -0.5 به‌جای +0.5 (لنگر انتقالی در روش توزیع همیشه هم‌علامت با لنگر توزیع‌شده است).',
      'فراموش کردن بستن گره با خط افقی پس از بالانس یا جمع زدن FEM در انتهای مفصلی آزاد هنگام استفاده از ضریب ۳/۴.',
    ],
    commonMistakesEn: [
      'Applying COF = -0.5 instead of +0.5 (carried-over moments retain the same CCW/CW sign as distributed moments).',
      'Carrying over moments to an exterior pin/roller after already applying the 3/4 modified stiffness reduction.',
    ],
    practicalNotesFa: [
      'برای سازه‌های دارای بیش از دو گره آزاد، ابتدا گره‌ای را آزاد کنید که بیشترین لنگر نامتعادل دارد تا همگرایی در ۳ تا ۴ چرخه با دقت زیر ۱٪ حاصل شود.',
    ],
    practicalNotesEn: [
      'In multi-joint continuous beams, balance the joint with the largest residual moment first for rapid convergence in 3–4 cycles.',
    ],
    exercises: [
      {
        id: 'ex_md_1',
        questionFa: 'در یک گره داخلی که سه عضو هم‌طول L و هم‌مقطع EI با انتهای دور گیردار به آن متصل‌اند، DF هر عضو چند است؟',
        questionEn: 'Three identical fixed-far-end members meet at an interior rigid joint. Find DF for each member.',
        solutionFa: 'سختی هر سه عضو مساوی است (I/L)؛ پس DF هر عضو برابر 1/3 ≈ 0.3333 است.',
        solutionEn: 'All three members have identical stiffness I/L, so DF = 1/3 ≈ 0.3333 each.',
        solutionLatex: 'DF_1 = DF_2 = DF_3 = \\frac{1}{3} = 0.3333',
      },
      {
        id: 'ex_md_2',
        questionFa: 'اگر در مثال حل‌شده انتهای C مفصلی باشد، DF_BA و DF_BC چه مقادیری می‌گیرند؟',
        questionEn: 'If end C in the worked example is pinned, recompute DF_BA and DF_BC using modified stiffness.',
        solutionFa: 'k_BC اصلاح‌شده برابر 0.75*(1.0/5) = 0.15 است. بنابراین DF_BA = 0.25/(0.25+0.15) = 0.625 و DF_BC = 0.375.',
        solutionEn: 'Modified k_BC = 0.75(1.0/5) = 0.15, yielding DF_BA = 0.625 and DF_BC = 0.375.',
        solutionLatex: 'DF_{BA} = \\frac{0.25}{0.25 + 0.15} = 0.625,\\quad DF_{BC} = 0.375',
      },
    ],
    summaryFa:
      'روش هاردی کراس با استفاده از سختی نسبی، ضریب توزیع و انتقال نصف لنگر، توزیع لنگر در تیرها و قاب‌ها را به‌صورت شفاف و تکرارپذیر محاسبه می‌کند.',
    summaryEn:
      'Hardy Cross Moment Distribution iteratively balances and carries over moments using DF and COF = 0.5 until joint equilibrium is reached.',
    references: [
      'Cross, H. (1932). Analysis of Continuous Frames by Distributing Fixed-End Moments, Trans. ASCE.',
      'Hibbeler, R. C. (2022). Structural Analysis (11th Ed.), Chapter 12.',
    ],
    recommendedCalcId: 'structural_lab',
    recommendedStructuralMode: 'moment_dist',
    ...FAC02_INDETERMINATE_BEAM_UPGRADES.f2_moment_dist,
  },
};

export const FAC02_STRUCTURAL_LESSONS: Record<string, StandardUniversityLesson> = {
  ...FAC02_STRUCTURAL_LESSONS_BASE,
  ...FAC02_MSC_LESSONS,
};
