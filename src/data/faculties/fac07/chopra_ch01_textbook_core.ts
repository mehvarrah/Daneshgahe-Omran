/**
 * Independently authored university-level monograph data (Core Theory, Derivations,
 * Diagram Specs & Animation Storyboards) for Chopra Chapter 1:
 * "Equations of Motion, Problem Statement, and Solution Methods" (Sec. 1.1–1.11 + Appendix 1).
 *
 * All prose, formulations, numerical examples, diagrams, and storyboards are independently
 * crafted for «دانشکده مهندسی عمران» — zero verbatim reproduction of copyrighted text.
 */

export type Ch01ContentTier = 'core_chopra' | 'supplementary' | 'advanced';

export interface Ch01EditionProvenance {
  editionLabelFa: string;
  editionLabelEn: string;
  scopeFa: string;
  scopeEn: string;
  differencesFa: string;
  differencesEn: string;
  subsectionMap: ReadonlyArray<{
    sec: string;
    titleEn: string;
    titleFa: string;
    tier: Ch01ContentTier;
  }>;
}

export interface Ch01AcademicReference {
  citation: string;
  roleFa: string;
  roleEn: string;
}

export interface Ch01ConceptCard {
  id: string;
  partNumber: number;
  tier: Ch01ContentTier;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
}

export interface Ch01DerivationBlock {
  id: string;
  partNumber: number;
  tier: Ch01ContentTier;
  titleFa: string;
  titleEn: string;
  physicalConceptFa: string;
  physicalConceptEn: string;
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  governingTex: string;
  steps: ReadonlyArray<{
    labelFa: string;
    labelEn: string;
    tex: string;
  }>;
  finalResultTex: string;
  parameters: ReadonlyArray<{
    symbolTex: string;
    meaningFa: string;
    meaningEn: string;
    unit: string;
  }>;
  limitationsFa: string;
  limitationsEn: string;
}

export type Ch01DiagramId =
  | 'real_vs_ideal'
  | 'sdof_vs_mdof'
  | 'msd_complete'
  | 'force_disp_suite'
  | 'damping_velocity'
  | 'fbd_external_forces'
  | 'load_vs_response'
  | 'base_excitation_coords'
  | 'static_dynamic_combo'
  | 'problem_flowchart';

export interface Ch01DiagramSpec {
  id: Ch01DiagramId;
  figureNumberFa: string;
  figureNumberEn: string;
  titleFa: string;
  titleEn: string;
  objectiveFa: string;
  objectiveEn: string;
  componentsFa: readonly string[];
  componentsEn: readonly string[];
  captionFa: string;
  captionEn: string;
}

export interface Ch01AnimationStoryboard {
  id: string;
  code: string;
  titleFa: string;
  titleEn: string;
  objectiveFa: string;
  objectiveEn: string;
  durationFa: string;
  durationEn: string;
  initialViewFa: string;
  initialViewEn: string;
  sequenceFa: readonly string[];
  sequenceEn: readonly string[];
  motionMechanicsFa: string;
  motionMechanicsEn: string;
  cameraAngleFa: string;
  cameraAngleEn: string;
  graphicElementsFa: string;
  graphicElementsEn: string;
  syncedGraphsFa: string;
  syncedGraphsEn: string;
  narrationFa: string;
  narrationEn: string;
  keyFramesFa: readonly string[];
  keyFramesEn: readonly string[];
  scientificHighlightsFa: string;
  scientificHighlightsEn: string;
  learningOutcomeFa: string;
  learningOutcomeEn: string;
}

export interface Ch01SolutionMethodCard {
  id: string;
  nameFa: string;
  nameEn: string;
  tier: Ch01ContentTier;
  logicFa: string;
  logicEn: string;
  conditionsFa: string;
  conditionsEn: string;
  strengthsFa: string;
  strengthsEn: string;
  limitationsFa: string;
  limitationsEn: string;
  miniExampleFa: string;
  miniExampleEn: string;
  miniTex: string;
}

export interface Ch01RoadmapNode {
  chapter: string;
  titleEn: string;
  titleFa: string;
  buildsOnCh1Fa: string;
  buildsOnCh1En: string;
  governingTex: string;
}

export const CH01_EDITION_PROVENANCE: Ch01EditionProvenance = {
  editionLabelFa: 'تطبیق ویرایش ششم (۲۰۲۳) با ویرایش‌های چهارم (۲۰۱۲) و پنجم (۲۰۱۷) چوپرا',
  editionLabelEn: 'Alignment Across Chopra 6th Ed. (2023), 5th Ed. (2017) & 4th Ed. (2012)',
  scopeFa:
    'این درس‌نامه مستقل کل فصل اول کتاب «دینامیک سازه‌ها» اثر پروفسور آنیل کی. چوپرا (بخش‌های ۱.۱ تا ۱.۱۱ و ضمیمه ۱) را با بیان علمی جدید، استخراج‌های گام‌به‌گام بدون پرش، ۷ انیمیشن تعاملی مبتنی بر مکانیک واقعی، ۱۰ نگاره برداری مهندسی، ۹ جدول مقایسه‌ای و ۷ مثال عددی مستقل در سطح کارشناسی پیشرفته و کارشناسی ارشد مهندسی عمران پوشش می‌دهد.',
  scopeEn:
    'This independent university monograph covers all of Chopra Chapter 1 (Sec. 1.1–1.11 & Appendix 1) with freshly authored physical explanations, gap-free derivations, 7 physics-driven interactive animations, 10 vector engineering figures, 9 reference tables, and 7 independent SI worked examples.',
  differencesFa:
    'ساختار اصلی فصل ۱ در ویرایش‌های چهارم (۲۰۱۲)، پنجم (۲۰۱۷) و ششم (۲۰۲۳) کاملاً یکپارچه است و هر ۱۱ زیربخش (1.1 تا 1.11) به‌همراه ضمیمه ۱ (ضرایب سختی المان خمشی) بدون تغییر ترتیب حفظ شده‌اند. در ویرایش‌های پنجم و ششم، کاربرد سیستم‌های یکای بین‌المللی SI در کنار US Customary گسترش یافته، ارجاع به میراگرهای تکمیلی و جداسازی لرزه‌ای در بحث مدل‌سازی بخش ۱.۴–۱.۷ مدرن‌تر شده و مثال‌های ترکیبی سختی قاب‌ها و پل‌ها با جزئیات شفاف‌تری دسته‌بندی شده‌اند. در این درس‌نامه تمام معادلات با سیستم استاندارد SI ($\\text{kg}, \\text{N}, \\text{m}, \\text{s}$) تدوین شده و هم‌زمان پیوند کامل با آزمایشگاه زنده دوواحدی US/SI بالا حفظ گردیده است.',
  differencesEn:
    'The eleven-section architecture of Chapter 1 (Sec. 1.1–1.11) plus Appendix 1 (Flexural Element Stiffness Coefficients) remains structurally consistent across the 4th (2012), 5th (2017), and 6th (2023) editions. The 5th and 6th editions expand SI/US dual-unit coverage, sharpen commentary on supplemental dampers and nonlinear hysteresis in Sec. 1.3–1.4, and clarify the bridge to numerical integration in Sec. 1.10. This monograph standardizes derivations in SI ($\\text{kg}, \\text{N}, \\text{m}, \\text{s}$) while preserving our live US/SI simulator above.',
  subsectionMap: [
    { sec: '1.1', titleEn: 'Simple Structures', titleFa: 'شناخت سازه‌های ساده', tier: 'core_chopra' },
    { sec: '1.2', titleEn: 'Single-Degree-of-Freedom System', titleFa: 'سیستم یک‌درجه‌آزادی (SDOF)', tier: 'core_chopra' },
    { sec: '1.3', titleEn: 'Force–Displacement Relation', titleFa: 'رابطه نیرو و تغییرمکان (سختی خطی و غیرخطی)', tier: 'core_chopra' },
    { sec: '1.4', titleEn: 'Damping Force', titleFa: 'نیروی میرایی ویسکوز و اتلاف انرژی', tier: 'core_chopra' },
    { sec: '1.5', titleEn: 'Equation of Motion: External Force', titleFa: 'استخراج معادله حرکت تحت نیروی خارجی', tier: 'core_chopra' },
    { sec: '1.6', titleEn: 'Mass–Spring–Damper System', titleFa: 'مدل مکانیکی جرم–فنر–میراگر و ترکیب فنرها', tier: 'core_chopra' },
    { sec: '1.7', titleEn: 'Equation of Motion: Earthquake Excitation', titleFa: 'معادله حرکت تحت تحریک پایه و زلزله', tier: 'core_chopra' },
    { sec: '1.8', titleEn: 'Problem Statement and Element Forces', titleFa: 'صورت‌بندی مسئله و بازیابی نیروهای اعضا', tier: 'core_chopra' },
    { sec: '1.9', titleEn: 'Combining Static and Dynamic Responses', titleFa: 'ترکیب پاسخ‌های استاتیکی و دینامیکی', tier: 'core_chopra' },
    { sec: '1.10', titleEn: 'Methods of Solution of the Differential Equation', titleFa: 'روش‌های حل معادله دیفرانسیل حرکت', tier: 'core_chopra' },
    { sec: '1.11', titleEn: 'Study of SDF Systems: Organization', titleFa: 'سازمان‌دهی مطالعه سیستم‌های SDOF', tier: 'core_chopra' },
    { sec: 'App. 1', titleEn: 'Stiffness Coefficients for a Flexural Element', titleFa: 'ضمیمه ۱: ضرایب سختی المان خمشی', tier: 'supplementary' },
  ],
};

export const CH01_ACADEMIC_REFERENCES: readonly Ch01AcademicReference[] = [
  {
    citation: 'Chopra, A. K. (2023 / 2017 / 2012). Dynamics of Structures: Theory and Applications to Earthquake Engineering (6th, 5th & 4th Eds.), Pearson.',
    roleFa: 'منبع اصلی ساختار ۱۱ بخشی فصل ۱، قرارداد علامت‌ها، تعریف نیروی زلزله مؤثر و ضمیمه ۱ ضرایب سختی خمشی.',
    roleEn: 'Primary canonical syllabus for Sec. 1.1–1.11, sign conventions, effective seismic force, and Appendix 1.',
  },
  {
    citation: 'Inman, D. J. (2022). Engineering Vibration (5th Ed.), Pearson.',
    roleFa: 'اعتبارسنجی مدل‌سازی درجه آزادی، مختصات تعمیم‌یافته و تحلیل انرژی میرایی ویسکوز.',
    roleEn: 'Cross-validation of mechanical DOF definitions, generalized coordinates, and viscous dissipation.',
  },
  {
    citation: 'Rao, S. S. (2018). Mechanical Vibrations (6th Ed.), Pearson.',
    roleFa: 'تقویت تحلیل ترکیب فنرهای سری/موازی، نمودار جسم آزاد (FBD) و طبقه‌بندی روش‌های حل ODE.',
    roleEn: 'Supplementary reference on series/parallel spring modeling, FBD rigor, and ODE solution taxonomy.',
  },
  {
    citation: 'Thomson, W. T., & Dahleh, M. D. (1998). Theory of Vibration with Applications (5th Ed.), Prentice Hall.',
    roleFa: 'توضیح شهودی تعادل دینامیکی دالامبر، حرکت نسبی در تحریک تکیه‌گاهی و اصل برهم‌نهی.',
    roleEn: 'Physical intuition for d’Alembert equilibrium, base-excitation kinematics, and superposition.',
  },
  {
    citation: 'MIT OpenCourseWare 1.571 (Structural Analysis & Control) & 2.003SC (Engineering Dynamics).',
    roleFa: 'چارچوب آموزشی استخراج معادلات حرکت از اصول نخستین نیوتن و مدل‌سازی سازه‌های مهندسی.',
    roleEn: 'Pedagogical framing for first-principles Newton–Euler modeling of structural systems.',
  },
  {
    citation: 'UC Berkeley CE 225 (Dynamics of Structures — Lecture Notes & Earthquake Engineering Curriculum).',
    roleFa: 'پیوند مهندسی زلزله میان تغییرمکان نسبی، نیروی استاتیکی معادل و بازیابی برش/لنگر ستون‌ها.',
    roleEn: 'Earthquake engineering bridge linking relative drift, equivalent static force, and member design.',
  },
];

// ============================================================================
// CONCEPTUAL BLOCKS ACROSS PARTS 1, 2, 3, 4, 6, 8, 9 (with tier classification)
// ============================================================================
export const CH01_CONCEPT_CARDS: readonly Ch01ConceptCard[] = [
  // PART 1: Simple Structures (Sec. 1.1)
  {
    id: 'p1_what_is_dyn',
    partNumber: 1,
    tier: 'core_chopra',
    titleFa: 'دینامیک سازه‌ها چیست و مرز آن با استاتیک کجاست؟',
    titleEn: 'What Is Structural Dynamics vs. Static Analysis?',
    bodyFa:
      '**دینامیک سازه‌ها (Structural Dynamics)** شاخه‌ای از مکانیک سازه است که پاسخ تغییرمکانی و تنشی سازه را تحت بارهایی بررسی می‌کند که بزرگی، جهت یا محل اثر آن‌ها با زمان تغییر می‌کند ($p = p(t)$). در تحلیل استاتیکی، بار آن‌قدر آرام اعمال می‌شود که شتاب جرم ناچیز است و تنها سختی الاستیک با بار تعادل برقرار می‌کند ($ku = p$). اما در تحلیل دینامیکی، پاسخ یک تاریخچه زمانی است ($u(t), \\dot{u}(t), \\ddot{u}(t)$) و شتاب‌گیری جرم سازه **نیروی اینرسی** $f_I = m\\ddot{u}$ را وارد معادله تعادل می‌کند؛ به‌طوری که حتی اعمال ناگهانی یک بار ثابت $p_0$ می‌تواند خیز سازه را تا ۲ برابر مقدار استاتیکی افزایش دهد.',
    bodyEn:
      '**Structural Dynamics** determines how displacements, velocities, accelerations, and member stresses evolve when loads vary rapidly with time ($p = p(t)$). Static analysis ignores acceleration ($ku = p$), whereas dynamic loading mobilizes structural **inertia forces** ($f_I = m\\ddot{u}$) and damping resistance, making the response a time history that can significantly exceed static deflections.',
  },
  {
    id: 'p1_lumped_vs_dist',
    partNumber: 1,
    tier: 'core_chopra',
    titleFa: 'جرم متمرکز، جرم گسترده و فرض قاب بدون جرم',
    titleEn: 'Lumped Mass, Distributed Mass & Massless Frame Idealization',
    bodyFa:
      'در هر سازه واقعی، جرم به‌صورت پیوسته در ستون‌ها، تیرها، دیوارها و دال‌ها گسترده است (**Distributed Mass**). با این حال، در بسیاری از سازه‌های مهندسی عمران — مانند یک قاب ساختمانی تک‌طبقه با سقف سنگین بتنی یا یک مخزن آب هوایی مرتفع روی ستون باریک — بیش از ۸۵٪ تا ۹۵٪ کل جرم در تراز بام یا کاسه مخزن متمرکز شده است. بنابراین می‌توان جرم را به‌صورت **جرم متمرکز (Lumped Mass)** $m$ در تراز فوقانی جمع کرد و ستون‌ها را به‌صورت اعضای **بدون جرم اما دارای سختی جانبی** ($k$) مدل نمود.',
    bodyEn:
      'Real structures possess **distributed mass** throughout beams, columns, and slabs. Yet in one-story buildings with heavy roof slabs or elevated water towers, 85–95% of the mass resides at the top level. Idealizing that mass as a single **lumped mass** $m$ supported by a **massless lateral-stiffness frame** $k$ captures the governing dynamic response with remarkable accuracy.',
  },
  {
    id: 'p1_load_path',
    partNumber: 1,
    tier: 'supplementary',
    titleFa: 'مسیر انتقال نیروی جانبی و شکاف میان سازه واقعی و مدل تحلیلی',
    titleEn: 'Lateral Force Transfer Path & Real Structure vs. Analytical Model',
    bodyFa:
      'در اثر باد شدید یا زلزله، نیروی افقی ابتدا در تراز دال سقف (دیافراگم) تولید یا جمع‌آوری می‌شود، سپس از طریق اتصالات تیر–ستون به **سیستم باربر جانبی** (قاب‌های خمشی، دیوارهای برشی یا قاب‌های مهاربندی‌شده) منتقل گردیده و نهایتاً به‌صورت برش پایه ($V_b$) و لنگر واژگونی ($M_b$) به شالوده و خاک انتقال می‌یابد. **مدل تحلیلی (Analytical Model)** یک نمایش ساده‌شده ریاضی از سازه واقعی است که جزئیات فرعی (مانند نازک‌کاری، تغییرطول محوری ناچیز ستون‌ها و اندرکنش‌های درجه دوم) را حذف می‌کند تا رفتار فیزیکی غالب به‌صورت شفاف و قابل حل استخراج شود.',
    bodyEn:
      'Lateral forces generated at the roof diaphragm flow through beam–column joints into the **lateral force-resisting system** (moment frames, shear walls, or braces) and into the foundation as base shear $V_b$ and overturning moment $M_b$. An **analytical model** deliberately strips away secondary details to isolate the dominant physical behavior cleanly.',
  },
  {
    id: 'p1_kinematics',
    partNumber: 1,
    tier: 'core_chopra',
    titleFa: 'سه کمیت سینماتیکی پاسخ: جابه‌جایی، سرعت و شتاب',
    titleEn: 'Three Kinematic Quantities: Displacement, Velocity & Acceleration',
    bodyFa:
      'در هر لحظه $t$، حالت حرکتی سازه با سه کمیت وابسته به زمان توصیف می‌شود: **جابه‌جایی جانبی** $u(t)$ که میزان تغییرشکل و تنش خمشی ستون‌ها را تعیین می‌کند، **سرعت** $\\dot{u}(t) = du/dt$ که نرخ تغییر جابه‌جایی و اندازه نیروی میرایی ویسکوز را کنترل می‌کند، و **شتاب** $\\ddot{u}(t) = d^2u/dt^2$ که عامل مستقیم پیدایش نیروی اینرسی $m\\ddot{u}$ و نیروهای لرزه‌ای روی تجهیزات غیرسازه‌ای است.',
    bodyEn:
      'Structural motion at any instant $t$ is described by three linked quantities: **displacement** $u(t)$ governing elastic deformation and member stresses, **velocity** $\\dot{u}(t) = du/dt$ governing viscous energy dissipation, and **acceleration** $\\ddot{u}(t) = d^2u/dt^2$ governing inertial forces.',
  },

  // PART 2: Single-Degree-of-Freedom System (Sec. 1.2)
  {
    id: 'p2_dof_def',
    partNumber: 2,
    tier: 'core_chopra',
    titleFa: 'تعریف درجه آزادی (Degree of Freedom) و مختصات تعمیم‌یافته',
    titleEn: 'Degree of Freedom (DOF) & Generalized Coordinates',
    bodyFa:
      '**درجه آزادی (DOF)** برابر حداقل تعداد مختصات مستقل موردنیاز برای مشخص کردن دقیق موقعیت تمام نقاط جرم‌دار سازه در هر لحظه $t$ است. اگر کل پیکربندی دینامیکی سازه تنها با یک مختصات مستقل $u(t)$ (مثلاً جابه‌جایی افقی بام) تعیین شود، سیستم **یک‌درجه‌آزادی (SDOF)** نام دارد. در مکانیک تحلیلی (Inman و Rao)، هر مختصات مستقل که می‌تواند طولی ($u$) یا زاویه‌ای ($\\theta$) باشد و با قیود هندسی سازه سازگار است، **مختصات تعمیم‌یافته (Generalized Coordinate)** نامیده می‌شود.',
    bodyEn:
      'A **Degree of Freedom (DOF)** is the minimum number of independent coordinates required to locate every mass particle of a system at any instant $t$. When one independent coordinate $u(t)$ (translational or rotational — a **generalized coordinate**) suffices, the system is **Single-Degree-of-Freedom (SDOF)**.',
  },
  {
    id: 'p2_sdof_vs_mdof',
    partNumber: 2,
    tier: 'core_chopra',
    titleFa: 'مرز SDOF و MDOF و فرضیات مجازکننده مدل SDOF',
    titleEn: 'SDOF vs. MDOF Boundary & Key Idealization Assumptions',
    bodyFa:
      'اگر ساختمان دارای $N$ طبقه با جرم متمرکز در هر طبقه باشد، دست‌کم به $N$ جابه‌جایی افقی مستقل $u_1(t), \\dots, u_N(t)$ نیاز است و سیستم **چنددرجه‌آزادی (MDOF)** خواهد بود. تبدیل یک قاب یک‌طبقه واقعی به مدل SDOF متکی بر ۵ فرض کلیدی است: (۱) تمرکز جرم در تراز بام و صرف‌نظر از جرم ستون‌ها، (۲) صلبیت محوری تیر و ستون‌ها (تغییرطول محوری صفر)، (۳) صلبیت درون‌صفحه‌ای دال سقف (دیافراگم صلب)، (۴) حرکت یک‌جهته بدون پیچش پلان (تقارن جرم و سختی)، و (۵) پایه کاملاً صلب بدون اندرکنش خاک–سازه. هرگاه سازه نامتقارن (پیچشی)، چندطبقه، یا دارای جرم گسترده قابل‌توجه در ارتفاع باشد، مدل SDOF ساده به‌تنهایی کافی نیست.',
    bodyEn:
      'Multi-story buildings with $N$ lumped floor masses require at least $N$ independent coordinates (**MDOF**). Reducing a real frame to an SDOF model relies on five explicit assumptions: lumped roof mass, axially rigid members, rigid in-plane roof diaphragm, symmetric plan without torsion, and rigid foundation support.',
  },

  // PART 3: Force–Displacement Relation (Sec. 1.3)
  {
    id: 'p3_stiffness_def',
    partNumber: 3,
    tier: 'core_chopra',
    titleFa: 'سختی جانبی (Lateral Stiffness) و وابستگی آن به هندسه، مصالح و تکیه‌گاه',
    titleEn: 'Lateral Stiffness & Dependence on Geometry, Material & Supports',
    bodyFa:
      '**سختی ($k$)** برابر نیروی لازم برای ایجاد یک واحد تغییرمکان در امتداد درجه آزادی است ($k = f_S / u$ با واحد $\\text{N/m}$). برای یک ستون منشوری با مدول الاستیسیته $E$، ممان اینرسی $I$ و ارتفاع $h$، سختی جانبی به‌شدت به شرایط مرزی وابسته است: در ستون دو سر گیردار (تیر صلب و پای گیردار، انحنای دوگانه S-شکل) داریم $k = 12EI/h^3$، اما اگر پای ستون مفصلی شود (انحنای تک‌گانه)، سختی دقیقاً به یک‌چهارم سقوط می‌کند ($k = 3EI/h^3$). همچنین چون $h$ به توان ۳ در مخرج است، دو برابر شدن ارتفاع طبقه سختی را **۸ برابر کاهش می‌دهد**!',
    bodyEn:
      '**Stiffness ($k$)** is the force required per unit displacement ($k = f_S/u$, units $\\text{N/m}$). For a prismatic column ($E, I, h$), boundary conditions govern stiffness dramatically: fixed–fixed double curvature yields $k = 12EI/h^3$, whereas a pinned base drops stiffness by 75% to $3EI/h^3$. Because $h^3$ sits in the denominator, doubling story height cuts stiffness by a factor of 8.',
  },
  {
    id: 'p3_stiff_vs_strength_nl',
    partNumber: 3,
    tier: 'supplementary',
    titleFa: 'تفاوت حیاتی سختی (Stiffness) و مقاومت (Strength) و رفتار غیرخطی',
    titleEn: 'Stiffness vs. Strength & Nonlinear Force–Displacement Behavior',
    bodyFa:
      'یکی از رایج‌ترین خطاهای مهندسی، یکسان گرفتن **سختی** با **مقاومت** است. **سختی ($k$)** شیب منحنی نیرو–تغییرمکان در ناحیه الاستیک است و کنترل می‌کند سازه چقدر تغییرشکل می‌دهد؛ در حالی که **مقاومت ($f_y$ یا $f_{\\max}$)** حداکثر نیرویی است که سازه پیش از تسلیم یا گسیختگی تحمل می‌کند. دو قاب می‌توانند سختی اولیه یکسان اما مقاومت تسلیم کاملاً متفاوت داشته باشند (یا بالعکس). در زلزله‌های شدید، پس از عبور از تغییرمکان تسلیم $u_y$، رابطه نیرو–تغییرمکان غیرخطی می‌شود و در بارگذاری رفت‌وبرگشتی **حلقه هیسترزیس (Hysteresis Loop)** تشکیل می‌دهد که در آن سختی مماسی کاهش یافته و تغییرمکان ماندگار $u_p$ پدید می‌آید.',
    bodyEn:
      '**Stiffness ($k$)** is the elastic slope of the force–displacement curve controlling drift magnitude, whereas **strength ($f_y$)** is the peak force capacity before yielding or failure. Beyond yield ($u_y$), structural response becomes nonlinear and traces cyclic **hysteresis loops** with permanent plastic drift $u_p$.',
  },

  // PART 4: Damping Force (Sec. 1.4)
  {
    id: 'p4_viscous_damping',
    partNumber: 4,
    tier: 'core_chopra',
    titleFa: 'منشأ فیزیکی میرایی، مدل ویسکوز خطی و تمایز آن با سختی',
    titleEn: 'Physical Sources of Damping, Viscous Idealization & Contrast with Stiffness',
    bodyFa:
      'در سازه‌های واقعی انرژی مکانیکی ارتعاش از چند مسیر به گرما تبدیل می‌شود: اصطکاک داخلی مصالح (هیسترزیس مصالح)، لغزش در اتصالات پیچ‌ومهره‌ای، باز و بسته شدن ریزترک‌های بتن مسلح، اصطکاک دیوارهای جداکننده غیرسازه‌ای و اتلاف تشعشعی در خاک پی. مدل‌سازی جداگانه تک‌تک این مکانیزم‌ها در تحلیل خطی عملی نیست؛ بنابراین تمام آن‌ها را با یک **میراگر ویسکوز معادل (Equivalent Viscous Damper)** با رابطه $f_D = c\\dot{u}$ تجمیع می‌کنیم که در آن $c$ **ضریب میرایی ویسکوز** با واحد $\\text{N}\\cdot\\text{s/m} = \\text{kg/s}$ است. تأکید بنیادین: سختی در برابر **جابه‌جایی** ($u$) مقاومت می‌کند و انرژی را ذخیره می‌سازد، ولی میرایی ویسکوز صرفاً در برابر **سرعت نسبی** ($\\dot{u}$) مقاومت کرده و انرژی را به‌طور برگشت‌ناپذیر **تلف** می‌کند (در نقاط بازگشت که $\\dot{u}=0$ است، $f_D=0$).',
    bodyEn:
      'Real structures dissipate vibration energy via material hysteresis, connection friction, concrete microcracking, nonstructural partitions, and soil radiation. Rather than modeling each microscopic mechanism separately, linear dynamics condenses them into an **equivalent viscous dashpot** $f_D = c\\dot{u}$ ($c$ in $\\text{N}\\cdot\\text{s/m}$). Crucially, stiffness opposes **displacement** and stores elastic energy, whereas viscous damping opposes **velocity** and irreversibly dissipates energy.',
  },

  // PART 6: Mass–Spring–Damper System (Sec. 1.6)
  {
    id: 'p6_msd_model',
    partNumber: 6,
    tier: 'core_chopra',
    titleFa: 'آناتومی مدل کامل جرم–فنر–میراگر و ترکیب فنرهای سری و موازی',
    titleEn: 'Anatomy of the Mass–Spring–Damper System & Series/Parallel Springs',
    bodyFa:
      'مدل کانونی $m\\text{–}k\\text{–}c$ سه خاصیت فیزیکی مستقل هر سازه خطی را تفکیک می‌کند: (۱) **جرم $m$** صرفاً نماینده اینرسی و ذخیره انرژی جنبشی $E_K = \\frac{1}{2}m\\dot{u}^2$ است، (۲) **فنر خطی $k$** صرفاً نماینده سختی بازگرداننده و ذخیره انرژی کرنشی $E_P = \\frac{1}{2}ku^2$ است، و (۳) **میراگر $c$** صرفاً نماینده اتلاف انرژی با توان لحظه‌ای $P_D = c\\dot{u}^2$ است. هنگامی که چند عضو باربر هم‌زمان یک تغییرمکان برابر $u$ را تجربه کنند (مانند ستون‌ها و مهاربند یک طبقه زیر دیافراگم صلب)، **موازی** هستند ($k_{\\text{eq}} = \\sum k_i$). اما وقتی نیروی واحد از دو عضو پشت‌سرهم عبور کند و تغییرمکان کل برابر جمع تغییرمکان‌ها باشد (مانند تغییرشکل خمشی + برشی دیوار یا فنر خاک + ستون)، **سری** هستند ($1/k_{\\text{eq}} = \\sum 1/k_i$).',
    bodyEn:
      'The canonical $m\\text{–}k\\text{–}c$ idealization separates three pure physical roles: mass $m$ (inertia & kinetic energy), spring $k$ (elastic restoring force & strain energy), and dashpot $c$ (irreversible viscous dissipation). Elements sharing identical displacement act in **parallel** ($k_{\\text{eq}} = \\sum k_i$), whereas elements transmitting identical force in sequence act in **series** ($1/k_{\\text{eq}} = \\sum 1/k_i$).',
  },

  // PART 8: Problem Statement & Element Forces (Sec. 1.8)
  {
    id: 'p8_problem_statement',
    partNumber: 8,
    tier: 'core_chopra',
    titleFa: 'صورت‌بندی ریاضی مسئله دینامیکی و بازیابی نیروهای داخلی اعضا',
    titleEn: 'Mathematical Problem Statement & Internal Element Force Recovery',
    bodyFa:
      'هر مسئله تحلیل دینامیکی SDOF از ۴ ورودی مشخص تشکیل می‌شود: (۱) مشخصات سازه ($m, k, c$)، (۲) تاریخچه بارگذاری خارجی $p(t)$ یا شتاب زمین $\\ddot{u}_g(t)$، (۳) **شرایط اولیه** در لحظه $t=0$ یعنی $u(0)$ و $\\dot{u}(0)$، و (۴) معادله دیفرانسیل حاکم. خروجی مرحله اول، تاریخچه تغییرمکان نسبی $u(t)$ است. اما طراح سازه به **نیروهای داخلی اعضا (Element Forces)** یعنی برش پایه $V_b(t)$، برش ستون‌ها $V_c(t)$ و لنگرهای خمشی $M_c(t)$ نیاز دارد. طبق چوپرا (بخش ۱.۸)، در هر لحظه $t$ کافی است **نیروی استاتیکی معادل** $f_S(t) = k\\,u(t)$ را به‌صورت استاتیکی به مدل اعمال کنیم تا نیروهای دقیق داخلی اعضا بازیابی شوند؛ دقت کنید که نیروی میرایی $f_D$ در محاسبه تنش خمشی/برشی اعضای قاب وارد نمی‌شود.',
    bodyEn:
      'A well-posed SDOF dynamic problem specifies structural properties ($m, k, c$), excitation ($p(t)$ or $\\ddot{u}_g(t)$), and initial conditions ($u(0), \\dot{u}(0)$) to solve for $u(t)$. Engineers then recover **internal element forces** (base shear $V_b$, column shears $V_c$, and bending moments $M_c$) by statically applying the **equivalent static force** $f_S(t) = k\\,u(t)$ — excluding viscous damping force $f_D$ from elastic member stress recovery.',
  },

  // PART 9: Combining Static and Dynamic Responses (Sec. 1.9)
  {
    id: 'p9_superposition',
    partNumber: 9,
    tier: 'core_chopra',
    titleFa: 'اصل برهم‌نهی (Superposition) و مرز اعتبار آن در سازه‌های خطی و غیرخطی',
    titleEn: 'Combining Static & Dynamic Responses: Validity & Nonlinear Breakdown',
    bodyFa:
      'سازه واقعی همواره پیش از وقوع زلزله یا باد دینامیکی، زیر بارهای ثابت استاتیکی (وزن مرده، بار زنده ثقلی، باد پایدار) قرار دارد. در یک **سیستم خطی الاستیک** (که در آن $f_S = ku$ و تغییرشکل‌ها کوچک‌اند)، معادله حرکت یک معادله دیفرانسیل خطی است و **اصل برهم‌نهی (Principle of Superposition)** کاملاً معتبر است: می‌توان پاسخ استاتیکی $u_{\\text{st}}$ (و نیروهای داخلی ناشی از بار ثقلی) را جداگانه محاسبه کرد، پاسخ دینامیکی $u_{\\text{dyn}}(t)$ را حول موقعیت تعادل استاتیکی حل نمود و در نهایت آن‌ها را جمع جبری زد: $u_{\\text{tot}}(t) = u_{\\text{st}} + u_{\\text{dyn}}(t)$ و $M_{\\text{tot}}(t) = M_{\\text{st}} + M_{\\text{dyn}}(t)$. **هشدار پیشرفته**: به محض آنکه سازه وارد محدوده غیرخطی (تسلیم پلاستیک، ترک‌خوردگی پیشرونده یا اثر شدید $P\\text{-}\\Delta$) شود، اصل برهم‌نهی کاملاً **باطل** است و بارهای ثقلی باید از همان لحظه $t=0$ هم‌زمان در تحلیل تاریخچه زمانی غیرخطی حضور داشته باشند.',
    bodyEn:
      'For **linear elastic** systems with small deformations, the **Principle of Superposition** guarantees that static responses (e.g., gravity or steady wind) and dynamic responses can be solved independently and added algebraically: $u_{\\text{tot}}(t) = u_{\\text{st}} + u_{\\text{dyn}}(t)$. Once yielding, cracking, or significant $P\\text{-}\\Delta$ nonlinearity occurs, superposition **fails** and static gravity loads must be present simultaneously from $t=0$.',
  },
];

// ============================================================================
// STEP-BY-STEP MATHEMATICAL DERIVATIONS (Zero Skipped Steps)
// ============================================================================
export const CH01_DERIVATIONS: readonly Ch01DerivationBlock[] = [
  {
    id: 'deriv_stiffness_app1',
    partNumber: 3,
    tier: 'core_chopra',
    titleFa: 'استخراج سختی جانبی ستون‌ها و قاب با تیر انعطاف‌پذیر (بخش ۱.۳ و ضمیمه ۱)',
    titleEn: 'Derivation of Column & Flexible-Girder Frame Stiffness (Sec. 1.3 & Appendix 1)',
    physicalConceptFa:
      'سختی جانبی یک قاب یک‌طبقه مستقیماً از معادله خمش اویلر–برنولی تیر و ستون‌ها به دست می‌آید. با اعمال یک جابه‌جایی افقی واحد ($u = 1$) در تراز بام و یافتن نیروی افقی لازم برای حفظ آن تغییرمکان، ضریب سختی $k$ استخراج می‌شود.',
    physicalConceptEn:
      'Lateral frame stiffness follows directly from Euler–Bernoulli beam bending by imposing a unit roof displacement ($u=1$) and computing the resisting horizontal shear force.',
    assumptionsFa: [
      'مصالح خطی الاستیک با مدول $E$ ثابت و مقطع منشوری ستون ($I_c$) و تیر ($I_b$).',
      'صرف‌نظر از تغییرشکل برشی و تغییرطول محوری ستون‌ها و تیر.',
      'تغییرشکل‌های کوچک (بدون اثر غیرخطی هندسی $P\\text{-}\\Delta$).',
    ],
    assumptionsEn: [
      'Linear elastic homogeneous material ($E$) and prismatic column ($I_c$) and girder ($I_b$) sections.',
      'Negligible shear deformation and axial shortening.',
      'Small-deflection Euler–Bernoulli beam theory (neglecting $P\\text{-}\\Delta$).',
    ],
    governingTex: 'EI_c \\frac{d^4 v(y)}{dy^4} = 0, \\qquad k = \\frac{f_S}{u}',
    steps: [
      {
        labelFa: 'گام ۱ — ستون دو سر گیردار (تیر صلب و پای گیردار): قیود $v(0)=0, v\'(0)=0, v(h)=u, v\'(h)=0$',
        labelEn: 'Step 1 — Fixed–fixed column ($v(0)=v\'(0)=0, v(h)=u, v\'(h)=0$)',
        tex: 'v(y) = u\\left(3\\frac{y^2}{h^2} - 2\\frac{y^3}{h^3}\\right) \\implies V = -EI_c v\'\'\'(0) = \\frac{12EI_c}{h^3}\\,u \\implies k_{\\text{ff}} = \\frac{12EI_c}{h^3}',
      },
      {
        labelFa: 'گام ۲ — ستون پای مفصلی و سر گیردار (انحنای تک‌گانه): قیود $v(0)=0, v\'\'(0)=0, v(h)=u, v\'(h)=0$',
        labelEn: 'Step 2 — Pinned-base / fixed-top column ($v(0)=v\'\'(0)=0, v(h)=u, v\'(h)=0$)',
        tex: 'v(y) = \\frac{u}{2}\\left(3\\frac{y}{h} - \\frac{y^3}{h^3}\\right) \\implies V = \\frac{3EI_c}{h^3}\\,u \\implies k_{\\text{pf}} = \\frac{3EI_c}{h^3} = \\frac{1}{4}k_{\\text{ff}}',
      },
      {
        labelFa: 'گام ۳ — اثر انعطاف‌پذیری تیر سقف در قاب یک‌دهانه (تعادل لنگر در گره بام با دوران $\\theta$ و نسبت $\\rho = \\frac{I_b/L}{2I_c/h}$):',
        labelEn: 'Step 3 — Flexible roof girder joint rotation $\\theta$ with beam-to-column ratio $\\rho = \\frac{I_b/L}{2I_c/h}$:',
        tex: 'M_{\\text{col}} + M_{\\text{beam}} = 0 \\implies \\left(\\frac{4EI_c}{h} + \\frac{6EI_b}{L}\\right)\\theta = \\frac{6EI_c}{h^2}u \\implies \\theta = \\frac{3u}{h(2 + 6\\rho)}',
      },
      {
        labelFa: 'گام ۴ — جایگذاری دوران گره $\\theta$ در برش دو ستون قاب:',
        labelEn: 'Step 4 — Substitute joint rotation $\\theta$ into total two-column base shear:',
        tex: 'f_S = 2\\left(\\frac{12EI_c}{h^3}u - \\frac{6EI_c}{h^2}\\theta\\right) = \\frac{24EI_c}{h^3}\\left(1 - \\frac{3}{4 + 12\\rho}\\right)u',
      },
    ],
    finalResultTex:
      'k_{\\text{frame}} = \\frac{24EI_c}{h^3}\\,\\frac{12\\rho + 1}{12\\rho + 4}, \\qquad \\rho = \\frac{I_b / L}{2\\,I_c / h}',
    parameters: [
      { symbolTex: 'E', meaningFa: 'مدول الاستیسیته مصالح (فولاد $\\approx 200\\;\\text{GPa}$، بتن $\\approx 25\\text{–}35\\;\\text{GPa}$)', meaningEn: 'Young’s modulus of elasticity', unit: 'Pa (N/m²)' },
      { symbolTex: 'I_c,\\, I_b', meaningFa: 'ممان اینرسی مقطع ستون و تیر حول محور خمش', meaningEn: 'Second moment of area of column & beam', unit: 'm⁴' },
      { symbolTex: 'h,\\, L', meaningFa: 'ارتفاع آزاد ستون و دهانه قاب', meaningEn: 'Clear column height & bay span', unit: 'm' },
      { symbolTex: '\\rho', meaningFa: 'نسبت سختی خمشی تیر به مجموع دو ستون ($\\rho\\to\\infty$ تیر صلب، $\\rho\\to 0$ تیر مفصلی)', meaningEn: 'Beam-to-column stiffness ratio', unit: 'بی‌بعد (-)' },
    ],
    limitationsFa:
      'برای $\\rho \\to \\infty$ سختی به $24EI_c/h^3$ و برای $\\rho \\to 0$ به $6EI_c/h^3$ میل می‌کند. در ستون‌های کوتاه و دیوارهای برشی، تغییرشکل برشی ($GA_v$) نیز باید به‌صورت سری اضافه شود.',
    limitationsEn:
      'Limits recover $24EI_c/h^3$ as $\\rho\\to\\infty$ and $6EI_c/h^3$ as $\\rho\\to 0$. Short stocky columns or shear walls also require shear flexibility in series.',
  },
  {
    id: 'deriv_eom_external',
    partNumber: 5,
    tier: 'core_chopra',
    titleFa: 'استخراج کامل معادله حرکت تحت نیروی خارجی (بخش ۱.۵ — نیوتن و اصل دالامبر)',
    titleEn: 'Complete Derivation of Equation of Motion: External Force (Sec. 1.5)',
    physicalConceptFa:
      'هنگامی که نیروی متغیر با زمان $p(t)$ به جرم $m$ وارد می‌شود، فنر و میراگر در برابر حرکت مقاومت می‌کنند و تفاضل نیروها موجب شتاب‌گیری جرم طبق قانون دوم نیوتن می‌شود. با انتقال جمله $m\\ddot{u}$ به سمت چپ (دیدگاه دالامبر)، حرکت دینامیکی در هر لحظه به‌صورت یک تعادل نیروهای لحظه‌ای خوانده می‌شود.',
    physicalConceptEn:
      'Time-varying external force $p(t)$ is opposed by elastic spring and viscous damping forces; the net unbalanced force accelerates mass $m$ per Newton’s second law, or balances d’Alembert’s inertia force instantaneously.',
    assumptionsFa: [
      'قرارداد علامت مثبت: جهت راست برای جابه‌جایی $u(t)$، سرعت $\\dot{u}(t)$، شتاب $\\ddot{u}(t)$ و نیروی خارجی $p(t)$ مثبت فرض می‌شود.',
      'حرکت صرفاً افقی روی تکیه‌گاه ثابت ($u_g = 0$) و جرم $m$ ثابت با زمان.',
      'فنر خطی الاستیک ($f_S = ku$) و میراگر ویسکوز خطی ($f_D = c\\dot{u}$).',
    ],
    assumptionsEn: [
      'Positive sign convention: rightward $u(t)$, $\\dot{u}(t)$, $\\ddot{u}(t)$, and $p(t)$ are positive.',
      'Pure horizontal translation on a fixed base ($u_g = 0$) with constant mass $m$.',
      'Linear elastic restoring force ($f_S = ku$) and linear viscous damping ($f_D = c\\dot{u}$).',
    ],
    governingTex: '\\sum F_x = m\\ddot{u}(t)',
    steps: [
      {
        labelFa: 'گام ۱ — ترسیم نمودار جسم آزاد (FBD) جرم $m$ در وضعیت جابه‌جایی مثبت $u > 0$ و سرعت مثبت $\\dot{u} > 0$:',
        labelEn: 'Step 1 — Free Body Diagram of mass $m$ at positive displacement $u > 0$ and velocity $\\dot{u} > 0$:',
        tex: 'F_{\\text{right}} = p(t), \\qquad F_{\\text{left}} = f_S(t) + f_D(t)',
      },
      {
        labelFa: 'گام ۲ — اعمال مستقیم قانون دوم نیوتن در امتداد محور $x$:',
        labelEn: 'Step 2 — Apply Newton’s second law along horizontal axis $x$:',
        tex: 'p(t) - f_S(t) - f_D(t) = m\\ddot{u}(t)',
      },
      {
        labelFa: 'گام ۳ — تعریف نیروی اینرسی دالامبر $f_I(t) = m\\ddot{u}(t)$ در خلاف جهت شتاب و نوشتن تعادل دینامیکی:',
        labelEn: 'Step 3 — Introduce d’Alembert inertia force $f_I(t) = m\\ddot{u}(t)$ to state dynamic equilibrium:',
        tex: 'f_I(t) + f_D(t) + f_S(t) = p(t)',
      },
      {
        labelFa: 'گام ۴ — جایگذاری قوانین ساختاری خطی ($f_S = ku$ و $f_D = c\\dot{u}$):',
        labelEn: 'Step 4 — Substitute linear constitutive laws ($f_S = ku$ and $f_D = c\\dot{u}$):',
        tex: 'm\\ddot{u}(t) + c\\dot{u}(t) + k\\,u(t) = p(t)',
      },
    ],
    finalResultTex: 'm\\ddot{u}(t) + c\\dot{u}(t) + k\\,u(t) = p(t)',
    parameters: [
      { symbolTex: 'm', meaningFa: 'جرم متمرکز سازه (افزایش آن اینرسی و دوره تناوب را بیشتر می‌کند)', meaningEn: 'Lumped mass (higher $m$ increases inertia & period)', unit: 'kg' },
      { symbolTex: 'c', meaningFa: 'ضریب میرایی ویسکوز (افزایش آن نرخ استهلاک انرژی و کاهش دامنه را تشدید می‌کند)', meaningEn: 'Viscous damping coefficient (controls energy decay rate)', unit: 'N·s/m (kg/s)' },
      { symbolTex: 'k', meaningFa: 'سختی جانبی الاستیک (افزایش آن جابه‌جایی را کم و بسامد طبیعی را زیاد می‌کند)', meaningEn: 'Lateral elastic stiffness (reduces drift, raises frequency)', unit: 'N/m' },
      { symbolTex: 'u(t),\\, \\dot{u}(t),\\, \\ddot{u}(t)', meaningFa: 'جابه‌جایی، سرعت و شتاب جرم در لحظه $t$', meaningEn: 'Displacement, velocity & acceleration at time $t$', unit: 'm · m/s · m/s²' },
      { symbolTex: 'p(t)', meaningFa: 'نیروی دینامیکی خارجی متغیر با زمان', meaningEn: 'Time-varying applied external force', unit: 'N' },
    ],
    limitationsFa:
      'این معادله دیفرانسیل خطی مرتبه دوم با ضرایب ثابت فقط تا زمانی معتبر است که سازه در محدوده خطی باقی بماند؛ در رفتار غیرخطی جمله $ku(t)$ با تابع تاریخچه‌وابسته $f_S(u, \\dot{u})$ جایگزین می‌شود.',
    limitationsEn:
      'Valid for linear elastic response with constant mass; for yielding structures, $ku(t)$ is replaced by the path-dependent hysteretic restoring force $f_S(u, \\dot{u})$.',
  },
  {
    id: 'deriv_eom_earthquake',
    partNumber: 7,
    tier: 'core_chopra',
    titleFa: 'استخراج معادله حرکت تحت تحریک پایه و زلزله (بخش ۱.۷ — نیروی زلزله مؤثر)',
    titleEn: 'Derivation of Equation of Motion: Earthquake Base Excitation (Sec. 1.7)',
    physicalConceptFa:
      'در زلزله هیچ نیروی خارجی به بام ساختمان وارد نمی‌شود ($p(t)=0$)؛ بلکه فونداسیون همراه زمین جابه‌جایی $u_g(t)$ را تجربه می‌کند. راز کلیدی مهندسی زلزله این است که تغییرشکل و تنش ستون‌ها صرفاً تابع جابه‌جایی **نسبی** بام نسبت به زمین ($u$) است، اما قانون دوم نیوتن باید با شتاب **مطلق** جرم نسبت به چارچوب لخت ($\\ddot{u}^t$) نوشته شود.',
    physicalConceptEn:
      'During an earthquake no external force touches the roof ($p(t)=0$); instead, the foundation moves by $u_g(t)$. Member forces depend only on **relative** drift $u$, while Newton’s second law requires **absolute** roof acceleration $\\ddot{u}^t$ in an inertial frame.',
    assumptionsFa: [
      'حرکت افقی زمین $u_g(t)$ یکنواخت در پای تمام ستون‌ها (بدون موج ناهمزمان در پایه‌های نزدیک).',
      'جابه‌جایی کل بام نسبت به مرجع ثابت لخت: $u^t(t) = u(t) + u_g(t)$.',
      'نیروهای بازگرداننده فنری و میرایی تنها به تغییرشکل و سرعت نسبی بین بام و پی وابسته‌اند.',
    ],
    assumptionsEn: [
      'Uniform horizontal base translation $u_g(t)$ across all column supports.',
      'Total roof displacement relative to inertial reference: $u^t(t) = u(t) + u_g(t)$.',
      'Spring and damper forces depend solely on relative drift $u$ and relative velocity $\\dot{u}$.',
    ],
    governingTex: 'u^t(t) = u(t) + u_g(t) \\implies \\ddot{u}^t(t) = \\ddot{u}(t) + \\ddot{u}_g(t)',
    steps: [
      {
        labelFa: 'گام ۱ — نوشتن نیروهای مقاوم وارد بر جرم سقف (صرفاً تابع حرکت نسبی $u$ و $\\dot{u}$):',
        labelEn: 'Step 1 — Resisting forces on roof mass depend purely on relative motion ($u, \\dot{u}$):',
        tex: 'f_S(t) = k\\,u(t), \\qquad f_D(t) = c\\,\\dot{u}(t)',
      },
      {
        labelFa: 'گام ۲ — اعمال قانون دوم نیوتن با شتاب مطلق جرم $\\ddot{u}^t(t)$ و نیروی خارجی صفر:',
        labelEn: 'Step 2 — Apply Newton’s second law using absolute acceleration $\\ddot{u}^t(t)$ with zero external force:',
        tex: '-f_S(t) - f_D(t) = m\\ddot{u}^t(t) \\implies m\\ddot{u}^t(t) + c\\dot{u}(t) + k\\,u(t) = 0',
      },
      {
        labelFa: 'گام ۳ — جایگذاری رابطه سینماتیکی $\\ddot{u}^t(t) = \\ddot{u}(t) + \\ddot{u}_g(t)$:',
        labelEn: 'Step 3 — Substitute total acceleration kinematics $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$:',
        tex: 'm\\bigl(\\ddot{u}(t) + \\ddot{u}_g(t)\\bigr) + c\\dot{u}(t) + k\\,u(t) = 0',
      },
      {
        labelFa: 'گام ۴ — انتقال جمله معلوم شتاب زمین به سمت راست و تعریف نیروی زلزله مؤثر $p_{\\text{eff}}(t)$:',
        labelEn: 'Step 4 — Move known ground acceleration term to the RHS to define effective earthquake force:',
        tex: 'm\\ddot{u}(t) + c\\dot{u}(t) + k\\,u(t) = -m\\ddot{u}_g(t) \\equiv p_{\\text{eff}}(t)',
      },
    ],
    finalResultTex: 'm\\ddot{u}(t) + c\\dot{u}(t) + k\\,u(t) = -m\\ddot{u}_g(t) = p_{\\text{eff}}(t)',
    parameters: [
      { symbolTex: 'u(t)', meaningFa: 'جابه‌جایی نسبی بام نسبت به زمین (تعیین‌کننده برش و لنگر ستون‌ها)', meaningEn: 'Relative roof drift w.r.t. ground (drives column shear & moment)', unit: 'm' },
      { symbolTex: 'u_g(t),\\, \\ddot{u}_g(t)', meaningFa: 'جابه‌جایی و شتاب حرکت افقی زمین (ثبت‌شده توسط شتاب‌نگار)', meaningEn: 'Horizontal ground displacement & acceleration record', unit: 'm · m/s²' },
      { symbolTex: 'u^t(t),\\, \\ddot{u}^t(t)', meaningFa: 'جابه‌جایی و شتاب مطلق جرم نسبت به چارچوب لخت', meaningEn: 'Absolute mass displacement & acceleration', unit: 'm · m/s²' },
      { symbolTex: 'p_{\\text{eff}}(t)', meaningFa: 'نیروی زلزله مؤثر برابر $-m\\ddot{u}_g(t)$ (متناسب با جرم و در خلاف جهت شتاب زمین)', meaningEn: 'Effective earthquake force $-m\\ddot{u}_g(t)$', unit: 'N' },
    ],
    limitationsFa:
      'این فرمولاسیون برای تحریک افقی یکنواخت بدون چرخش پایه و بدون اندرکنش خاک–سازه دقیق است. در پل‌های طویل با تکیه‌گاه‌های با حرکت متفاوت (Multiple-Support Excitation) شکل تعمیم‌یافته فصل ۹ و ۱۰ به‌کار می‌رود.',
    limitationsEn:
      'Assumes uniform horizontal base motion without rocking or soil–structure interaction. Long-span bridges with asynchronous supports require multiple-support excitation theory.',
  },
];

// ============================================================================
// PART 10: METHODS OF SOLUTION OF THE DIFFERENTIAL EQUATION (Sec. 1.10)
// ============================================================================
export const CH01_SOLUTION_METHODS: readonly Ch01SolutionMethodCard[] = [
  {
    id: 'sol_classical',
    nameFa: '۱. روش تحلیلی کلاسیک (Classical ODE Solution)',
    nameEn: '1. Classical Analytical Solution',
    tier: 'core_chopra',
    logicFa:
      'پاسخ کل معادله دیفرانسیل خطی مرتبه دوم به دو بخش تقسیم می‌شود: **پاسخ همگن (مکمل)** $u_c(t)$ که ارتعاش آزاد سیستم را توصیف می‌کند و **پاسخ خصوصی** $u_p(t)$ که از شکل تابع بارگذاری $p(t)$ تبعیت می‌کند ($u(t) = u_c(t) + u_p(t)$). ثابت‌های انتگرال‌گیری از شرایط اولیه $u(0)$ و $\\dot{u}(0)$ تعیین می‌شوند.',
    logicEn:
      'Splits the linear ODE solution into complementary homogeneous response $u_c(t)$ plus particular response $u_p(t)$, enforcing $u(0)$ and $\\dot{u}(0)$ to find integration constants.',
    conditionsFa: 'سیستم خطی با ضرایب ثابت و بارگذاری ساده تحلیلی (پله، شیب‌دار، سینوسی یا کسینوسی).',
    conditionsEn: 'Linear constant-coefficient systems under elementary analytical loads (step, ramp, harmonic).',
    strengthsFa: 'دقیق (Exact)، دارای فرمول بسته برای درک فیزیکی اثر پارامترها و تشدید.',
    strengthsEn: 'Exact closed-form insight into physical scaling, phase, and resonance.',
    limitationsFa: 'برای بارهای دلخواه، رکوردهای واقعی زلزله و سیستم‌های غیرخطی کاربرد مستقیم ندارد.',
    limitationsEn: 'Cannot directly handle digitized earthquake accelerograms or nonlinear yielding.',
    miniExampleFa: 'برای سیستم بی‌میرا با سکون اولیه ($u(0)=\\dot{u}(0)=0$) تحت نیروی پله ثابت $p(t)=p_0$:',
    miniExampleEn: 'For an undamped system starting from rest under sudden step force $p(t)=p_0$:',
    miniTex: 'u_p = \\frac{p_0}{k}, \\quad u_c = A\\cos\\omega_n t + B\\sin\\omega_n t \\implies u(t) = \\frac{p_0}{k}(1 - \\cos\\omega_n t)',
  },
  {
    id: 'sol_duhamel',
    nameFa: '۲. روش انتگرال دوهامل (Duhamel’s Integral — معرفی پایه)',
    nameEn: '2. Duhamel’s Convolution Integral (Introductory)',
    tier: 'core_chopra',
    logicFa:
      'هر نیروی دلخواه $p(t)$ را می‌توان به‌صورت رشته‌ای پیوسته از ضربه‌های کوتاه‌مدت $p(\\tau)\\,d\\tau$ در لحظات $\\tau$ تجزیه کرد. با جمع‌زدن (انتگرال‌گیری) پاسخ‌های ناشی از تمام ضربه‌های گذشته بر اساس **اصل برهم‌نهی**، پاسخ در لحظه $t$ به‌دست می‌آید.',
    logicEn:
      'Decomposes arbitrary excitation $p(t)$ into infinitesimal impulses $p(\\tau)\\,d\\tau$ and integrates their unit-impulse responses via linear superposition.',
    conditionsFa: 'صرفاً برای سیستم‌های **خطی** با شرایط اولیه صفر (در صورت وجود شرایط اولیه، پاسخ ارتعاش آزاد به آن اضافه می‌شود).',
    conditionsEn: 'Strictly **linear** systems (superposing free-vibration response if initial conditions are nonzero).',
    strengthsFa: 'قادر به فرمول‌بندی پاسخ برای پالس‌های مثلثی، مستطیلی و بارهای تکه‌ای عمومی.',
    strengthsEn: 'Handles arbitrary pulse shapes (rectangular, triangular, half-sine) systematically.',
    limitationsFa: 'در سیستم‌های غیرخطی به‌دلیل شکست اصل برهم‌نهی کاملاً نامعتبر است؛ برای شتاب‌نگاشت‌های بلند به ارزیابی عددی نیاز دارد.',
    limitationsEn: 'Invalid for nonlinear systems; requires numerical quadrature for complex ground motions.',
    miniExampleFa: 'شکل انتگرال دوهامل برای سیستم خطی بی‌میرا با شرایط اولیه صفر (جزئیات اثبات در فصل ۴):',
    miniExampleEn: 'Duhamel’s integral for an undamped linear SDOF from rest (full derivation in Ch. 4):',
    miniTex: 'u(t) = \\frac{1}{m\\omega_n}\\int_0^t p(\\tau)\\,\\sin\\bigl[\\omega_n(t - \\tau)\\bigr]\\,d\\tau',
  },
  {
    id: 'sol_frequency',
    nameFa: '۳. روش حوزه فرکانس و تبدیل فوریه (Frequency-Domain — دید کلی)',
    nameEn: '3. Frequency-Domain / Fourier Method (Overview)',
    tier: 'supplementary',
    logicFa:
      'بارگذاری پیچیده $p(t)$ با تبدیل فوریه به طیف مؤلفه‌های هارمونیک $P(\\omega)$ شکسته می‌شود، هر مؤلفه در تابع پاسخ فرکانسی سیستم $H(\\omega)$ ضرب شده و با تبدیل فوریه معکوس به پاسخ زمانی $u(t)$ بازگردانده می‌شود.',
    logicEn:
      'Transforms $p(t)$ into harmonic components $P(\\omega)$, multiplies by the transfer function $H(\\omega)$, and applies inverse Fourier transform to recover $u(t)$.',
    conditionsFa: 'سیستم‌های خطی با پارامترهای ثابت یا وابسته به فرکانس (مانند اندرکنش خاک–سازه و باد تصادفی).',
    conditionsEn: 'Linear systems, especially wind engineering and frequency-dependent soil–structure interaction.',
    strengthsFa: 'معادله دیفرانسیل را به معادله جبری ساده تبدیل می‌کند و با الگوریتم FFT فوق‌العاده سریع است.',
    strengthsEn: 'Converts ODEs into simple algebra; ultra-fast via FFT and natural for spectral content.',
    limitationsFa: 'مانند دوهامل محدود به رفتار خطی است (در فصل ۳ و پیوست A به آن پرداخته می‌شود).',
    limitationsEn: 'Restricted to linear superposition; detailed further in Ch. 3 and Appendix A.',
    miniExampleFa: 'رابطه جبری میان تبدیل فوریه پاسخ و نیرو در حوزه فرکانس:',
    miniExampleEn: 'Algebraic input–output relation in the frequency domain:',
    miniTex: 'U(\\omega) = H(\\omega)\\,P(\\omega), \\qquad H(\\omega) = \\frac{1}{(k - m\\omega^2) + i\\,c\\omega}',
  },
  {
    id: 'sol_numerical',
    nameFa: '۴. روش‌های عددی گام‌به‌گام زمانی (Numerical Time-Stepping)',
    nameEn: '4. Numerical Time-Stepping Methods (e.g., Newmark)',
    tier: 'core_chopra',
    logicFa:
      'بازه زمانی به گام‌های ریز $\\Delta t$ (مثلاً $0.005\\;\\text{s}$) تقسیم می‌شود. با دانستن وضعیت $(u_i, \\dot{u}_i, \\ddot{u}_i)$ در لحظه $t_i$ و معادله تعادل در لحظه $t_{i+1} = t_i + \\Delta t$، وضعیت گام بعدی به‌صورت متوالی محاسبه می‌گردد.',
    logicEn:
      'Discretizes time into small steps $\\Delta t$ and marches from $(u_i, \\dot{u}_i, \\ddot{u}_i)$ to $t_{i+1} = t_i + \\Delta t$ while enforcing dynamic equilibrium.',
    conditionsFa: 'عمومی‌ترین روش: مناسب برای هر نوع شتاب‌نگاشت واقعی زلزله، بارگذاری دلخواه و **تنها روش عملی برای سازه‌های غیرخطی/تسلیم‌شونده**.',
    conditionsEn: 'Universal: works for real digitized accelerograms, arbitrary loads, and **inelastic/nonlinear structures**.',
    strengthsFa: 'بدون نیاز به برهم‌نهی؛ اساس تمام نرم‌افزارهای مهندسی سازه (OpenSees, SAP2000, ETABS) و آزمایشگاه زنده همین صفحه.',
    strengthsEn: 'Requires no superposition; powers all modern structural solvers (OpenSees, ETABS, SAP2000).',
    limitationsFa: 'پاسخ تقریبی است و نیازمند انتخاب صحیح گام زمانی $\\Delta t$ برای تضمین دقت و پایداری عددی (فصل ۵).',
    limitationsEn: 'Approximate solution requiring proper $\\Delta t$ selection for accuracy and stability (Ch. 5).',
    miniExampleFa: 'ایده پیشروی گام زمانی در روش شتاب متوسط ثابت نیومارک ($\\beta=1/4, \\gamma=1/2$):',
    miniExampleEn: 'Time-stepping equilibrium march in Newmark’s constant average acceleration method:',
    miniTex: 'm\\ddot{u}_{i+1} + c\\dot{u}_{i+1} + f_S(u_{i+1}) = p_{i+1}, \\qquad t_{i+1} = t_i + \\Delta t',
  },
];

// ============================================================================
// PART 11: STUDY OF SDOF SYSTEMS — ORGANIZATION ROADMAP (Sec. 1.11)
// ============================================================================
export const CH01_SDOF_ROADMAP: readonly Ch01RoadmapNode[] = [
  {
    chapter: 'Ch. 1',
    titleEn: 'Equations of Motion',
    titleFa: 'فصل ۱: معادلات حرکت و صورت‌بندی مسئله (همین فصل)',
    buildsOnCh1Fa: 'نقطه آغاز کل کتاب: ساخت مدل SDOF، استخراج $m\\ddot{u}+c\\dot{u}+ku=p(t)$ و $-m\\ddot{u}_g(t)$ و تعریف بازیابی نیروهای اعضا.',
    buildsOnCh1En: 'Foundation of Part I: idealization, governing equations, base excitation, and element force recovery.',
    governingTex: 'm\\ddot{u} + c\\dot{u} + ku = p(t)\\;\\text{or}\\;-m\\ddot{u}_g(t)',
  },
  {
    chapter: 'Ch. 2',
    titleEn: 'Free Vibration',
    titleFa: 'فصل ۲: ارتعاش آزاد ($p(t)=0$)',
    buildsOnCh1Fa: 'قراردادن سمت راست معادله فصل ۱ برابر صفر برای استخراج دوره تناوب طبیعی $T_n$، نسبت میرایی $\\zeta$ و کاهش لگاریتمی.',
    buildsOnCh1En: 'Sets RHS = 0 to discover intrinsic properties: natural period $T_n$, damping ratio $\\zeta$, and logarithmic decrement.',
    governingTex: 'm\\ddot{u} + c\\dot{u} + ku = 0',
  },
  {
    chapter: 'Ch. 3',
    titleEn: 'Harmonic & Periodic Excitation',
    titleFa: 'فصل ۳: تحریک هارمونیک و دوره‌ای',
    buildsOnCh1Fa: 'اعمال نیروی سینوسی $p_0\\sin\\omega t$ روی معادله فصل ۱ برای کشف پدیده تشدید ($\\omega = \\omega_n$)، ضریب بزرگ‌نمایی دینامیکی و انتقال‌پذیری.',
    buildsOnCh1En: 'Applies $p_0\\sin\\omega t$ to reveal resonance, dynamic amplification, and vibration isolation.',
    governingTex: 'm\\ddot{u} + c\\dot{u} + ku = p_0\\sin\\omega t',
  },
  {
    chapter: 'Ch. 4',
    titleEn: 'Arbitrary, Step & Pulse Excitation',
    titleFa: 'فصل ۴: بارهای ضربه‌ای، پله و دلخواه',
    buildsOnCh1Fa: 'توسعه انتگرال دوهامل معرفی‌شده در بخش ۱.۱۰ برای انفجار، بارهای پله و پالس‌های کوتاه‌مدت.',
    buildsOnCh1En: 'Develops Duhamel’s integral introduced in Sec. 1.10 for blast, step, and pulse loads.',
    governingTex: 'u(t) = \\frac{1}{m\\omega_D}\\int_0^t p(\\tau)e^{-\\zeta\\omega_n(t-\\tau)}\\sin\\omega_D(t-\\tau)\\,d\\tau',
  },
  {
    chapter: 'Ch. 5',
    titleEn: 'Numerical Evaluation of Dynamic Response',
    titleFa: 'فصل ۵: ارزیابی عددی پاسخ دینامیکی',
    buildsOnCh1Fa: 'پیاده‌سازی کامل روش‌های گام‌به‌گام معرفی‌شده در بخش ۱.۱۰ (تفاضل مرکزی و نیومارک) برای شتاب‌نگاشت‌های واقعی و رفتار غیرخطی.',
    buildsOnCh1En: 'Formalizes central-difference and Newmark time-stepping introduced in Sec. 1.10 for real earthquakes.',
    governingTex: '\\hat{k}\\,\\Delta u_i = \\Delta\\hat{p}_i',
  },
  {
    chapter: 'Ch. 6–7',
    titleEn: 'Earthquake Response & Inelastic Spectra',
    titleFa: 'فصل‌های ۶ و ۷: پاسخ لرزه‌ای، طیف پاسخ و سیستم‌های غیرالاستیک',
    buildsOnCh1Fa: 'حل معادله تحریک پایه بخش ۱.۷ برای بازه‌ای از $T_n$ جهت ساخت طیف پاسخ الاستیک (فصل ۶) و طیف شکل‌پذیری/تسلیم (فصل ۷).',
    buildsOnCh1En: 'Solves Sec. 1.7 base excitation across periods $T_n$ to build elastic (Ch. 6) and inelastic (Ch. 7) response spectra.',
    governingTex: 'V_b = \\frac{A(T_n, \\zeta)}{g}\\,W',
  },
  {
    chapter: 'Ch. 8',
    titleEn: 'Generalized SDOF Systems',
    titleFa: 'فصل ۸: سیستم‌های یک‌درجه‌آزادی تعمیم‌یافته',
    buildsOnCh1Fa: 'تعمیم مدل SDOF بخش ۱.۲ به سازه‌های با جرم گسترده پیوسته (دودکش‌ها، تیرها، قاب‌ها) از طریق تابع شکل $\\psi(x)$ و پارامترهای تعمیم‌یافته $\\tilde{m}, \\tilde{k}$.',
    buildsOnCh1En: 'Extends Sec. 1.2 SDOF modeling to distributed-mass structures via shape function $\\psi(x)$ and generalized $\\tilde{m}, \\tilde{k}$.',
    governingTex: '\\tilde{m}\\ddot{z} + \\tilde{c}\\dot{z} + \\tilde{k}z = \\tilde{p}(t)',
  },
];

// ============================================================================
// 10 PRECISION ENGINEERING DIAGRAM SPECIFICATIONS (Section 5 of Prompt)
// ============================================================================
export const CH01_DIAGRAM_SPECS: readonly Ch01DiagramSpec[] = [
  {
    id: 'real_vs_ideal',
    figureNumberFa: 'نگاره ۱.۱',
    figureNumberEn: 'Figure 1.1',
    titleFa: 'سازه‌های واقعی (قاب ساختمانی و مخزن مرتفع)، مسیر انتقال بار و مدل ایده‌آل‌شده',
    titleEn: 'Real Structures (Building Frame & Elevated Water Tank), Load Path & Idealized Model',
    objectiveFa: 'نشان‌دادن چگونگی انتقال بار جانبی از دال سقف به ستون‌ها و تبدیل سازه واقعی سه‌بعدی به مدل جرم–سختی.',
    objectiveEn: 'Illustrate lateral load transfer from roof slab to columns and the condensation of real structures into lumped-mass models.',
    componentsFa: ['دال سقف / کاسه مخزن (جرم غالب $m$)', 'مسیر انتقال برش از دیافراگم به ستون‌ها', 'ستون‌های باربر جانبی با سختی خمشی $k$', 'شالوده صلب و انتقال برش پایه $V_b$'],
    componentsEn: ['Roof slab / tank vessel (dominant mass $m$)', 'Diaphragm-to-column lateral load path', 'Lateral bending columns with stiffness $k$', 'Rigid foundation receiving base shear $V_b$'],
    captionFa: 'مقایسه رفتار جانبی یک قاب یک‌طبقه و یک مخزن آب مرتفع در کنار مدل تحلیلی ایده‌آل‌شده جرم متمرکز روی قاب بدون جرم.',
    captionEn: 'Lateral behavior of a one-story frame and elevated water tank paired with their lumped-mass, massless-frame analytical idealization.',
  },
  {
    id: 'sdof_vs_mdof',
    figureNumberFa: 'نگاره ۱.۲',
    figureNumberEn: 'Figure 1.2',
    titleFa: 'سیستم یک‌درجه‌آزادی (SDOF) در برابر چنددرجه‌آزادی (MDOF) و مختصات تعمیم‌یافته',
    titleEn: 'Single-Degree-of-Freedom (SDOF) vs. Multi-Degree-of-Freedom (MDOF) Systems',
    objectiveFa: 'تشخیص تعداد مختصات مستقل لازم برای توصیف کامل حرکت سازه در یک طبقه و چند طبقه.',
    objectiveEn: 'Distinguish the number of independent displacement coordinates required in one-story vs. multi-story buildings.',
    componentsFa: ['مختصات منفرد $u(t)$ در قاب یک‌طبقه (SDOF)', 'بردار مختصات $u_1(t), u_2(t), u_3(t)$ در قاب سه‌طبقه (MDOF)', 'مختصات زاویه‌ای تعمیم‌یافته $\\theta(t)$ در میله صلب مفصلی'],
    componentsEn: ['Single coordinate $u(t)$ in a one-story frame (SDOF)', 'Coordinate vector $u_1, u_2, u_3$ in a 3-story frame (MDOF)', 'Rotational generalized coordinate $\\theta(t)$'],
    captionFa: 'در مدل SDOF یک عدد در هر لحظه وضعیت کل جرم را مشخص می‌کند؛ در قاب سه‌طبقه MDOF سه مختصات مستقل لازم است.',
    captionEn: 'One coordinate uniquely defines the SDOF configuration, whereas a 3-story MDOF frame requires three independent coordinates.',
  },
  {
    id: 'msd_complete',
    figureNumberFa: 'نگاره ۱.۳',
    figureNumberEn: 'Figure 1.3',
    titleFa: 'دیاگرام مهندسی کامل سیستم مکانیکی جرم، فنر و میراگر (Mass–Spring–Damper)',
    titleEn: 'Complete Engineering Schematic of the Mass–Spring–Damper System',
    objectiveFa: 'تفکیک کامل نقش فیزیکی جرم ($m$)، فنر ($k$)، میراگر ویسکوز ($c$)، شرایط اولیه و ترکیب سری/موازی.',
    objectiveEn: 'Present the canonical $m$–$k$–$c$ mechanical system with coordinate origin, force vectors, initial conditions, and spring combinations.',
    componentsFa: ['بلوک جرم $m$ روی غلتک بدون اصطکاک', 'فنر خطی بدون جرم $k$ با نیروی $f_S = ku$', 'میراگر روغنی ویسکوز $c$ با نیروی $f_D = c\\dot{u}$', 'مرجع مبدأ تعادل $u=0$ و نیروی ورودی $p(t)$'],
    componentsEn: ['Rigid mass block $m$ on frictionless rollers', 'Massless linear spring $k$ ($f_S = ku$)', 'Viscous dashpot $c$ ($f_D = c\\dot{u}$)', 'Equilibrium datum $u=0$ and excitation $p(t)$'],
    captionFa: 'مدل استاندارد مکانیکی معادل هر سازه SDOF خطی به‌همراه نمایش شماتیک ترکیب فنرهای موازی و سری.',
    captionEn: 'Standard mechanical equivalent of a linear SDOF structure alongside parallel and series stiffness assembly schematics.',
  },
  {
    id: 'force_disp_suite',
    figureNumberFa: 'نگاره ۱.۴',
    figureNumberEn: 'Figure 1.4',
    titleFa: 'مجموعه نمودارهای نیرو–تغییرمکان: خطی، غیرخطی، مقایسه سختی و اثر تکیه‌گاه',
    titleEn: 'Force–Displacement Suite: Linear, Nonlinear, Stiffness Comparison & Boundary Effect',
    objectiveFa: 'درک مفهوم شیب منحنی ($k = df_S/du$)، مقایسه سختی دو سیستم، تمایز سختی و مقاومت، و اثر گیرداری تکیه‌گاه.',
    objectiveEn: 'Visualize stiffness as curve slope, compare stiff vs. flexible systems, contrast linear vs. nonlinear yielding, and show support effects.',
    componentsFa: ['منحنی خطی $f_S = ku$ و نمایش هندسی شیب $\\tan\\alpha = k$', 'مقایسه سیستم سخت ($k_1$) و نرم ($k_2$)', 'منحنی غیرخطی الاستوپلاستیک و حد تسلیم $(u_y, f_y)$', 'مقایسه ستون پای‌گیردار ($12EI/h^3$) با پای‌مفصلی ($3EI/h^3$)'],
    componentsEn: ['Linear curve $f_S = ku$ with geometric slope $k$', 'Stiff ($k_1$) vs. flexible ($k_2$) comparison', 'Nonlinear yielding & unloading hysteresis', 'Fixed-base ($12EI/h^3$) vs. pinned-base ($3EI/h^3$)'],
    captionFa: 'چهار نمودار مکمل بخش ۱.۳: هرچه شیب منحنی تندتر باشد سختی بیشتر است؛ تغییر تکیه‌گاه از گیردار به مفصلی شیب را به یک‌چهارم می‌رساند.',
    captionEn: 'Four complementary Sec. 1.3 plots illustrating elastic slope, nonlinear yielding, and the 4:1 fixed-vs.-pinned stiffness factor.',
  },
  {
    id: 'damping_velocity',
    figureNumberFa: 'نگاره ۱.۵',
    figureNumberEn: 'Figure 1.5',
    titleFa: 'رابطه نیروی میرایی ویسکوز با سرعت، جهت نیرو و مقایسه سیستم میرا و نامیرا',
    titleEn: 'Viscous Damping Force vs. Velocity, Force Direction & Damped vs. Undamped Decay',
    objectiveFa: 'تأکید بر وابستگی نیروی میرایی به سرعت نسبی ($\\dot{u}$) نه تغییرمکان ($u$) و نمایش کاهش نمایی دامنه.',
    objectiveEn: 'Highlight velocity proportionality ($f_D = c\\dot{u}$), opposition to velocity direction, and exponential amplitude decay.',
    componentsFa: ['خط راست $f_D = c\\dot{u}$ با شیب برابر ضریب میرایی $c$', 'بردار جهت $f_D$ همواره در خلاف جهت بردار سرعت $\\dot{u}$', 'مقایسه پاسخ زمانی نامیرا ($c=0$) در برابر میرا ($c>0$)'],
    componentsEn: ['Linear viscous law $f_D = c\\dot{u}$ with slope $c$', 'Vector diagram proving $f_D$ always opposes $\\dot{u}$', 'Time-history contrast: undamped vs. viscously damped'],
    captionFa: 'برخلاف فنر که تابع $u$ است، میراگر ویسکوز تابع سرعت $\\dot{u}$ بوده و همواره با جهت حرکت لحظه‌ای مخالفت می‌کند.',
    captionEn: 'Unlike spring force (a function of $u$), viscous damping depends on velocity $\\dot{u}$ and always opposes instantaneous motion.',
  },
  {
    id: 'fbd_external_forces',
    figureNumberFa: 'نگاره ۱.۶',
    figureNumberEn: 'Figure 1.6',
    titleFa: 'نمودار جسم آزاد کامل (FBD) و تعادل نیروهای اینرسی، میرایی و الاستیک',
    titleEn: 'Complete Free Body Diagram (FBD) & Dynamic Equilibrium Force Balance',
    objectiveFa: 'آموزش دقیق قرارداد علامت‌ها و نحوه تبدیل نمودار جسم آزاد به معادله حرکت $m\\ddot{u}+c\\dot{u}+ku=p(t)$.',
    objectiveEn: 'Demonstrate exact sign conventions and the direct translation from FBD to $m\\ddot{u}+c\\dot{u}+ku=p(t)$.',
    componentsFa: ['قرارداد محور مثبت ($+u, +\\dot{u}, +\\ddot{u}$ به راست)', 'نیروی خارجی $p(t)$ در جهت مثبت', 'نیروهای مقاوم $f_S = ku$ و $f_D = c\\dot{u}$ در جهت منفی', 'نیروی اینرسی دالامبر $f_I = m\\ddot{u}$ در خلاف جهت شتاب'],
    componentsEn: ['Positive rightward coordinate triad ($u, \\dot{u}, \\ddot{u}$)', 'Applied external force $p(t)$ in positive direction', 'Resisting forces $f_S = ku$ and $f_D = c\\dot{u}$', 'd’Alembert inertia force $f_I = m\\ddot{u}$'],
    captionFa: 'نمایش هم‌زمان دیدگاه قانون دوم نیوتن ($p - f_S - f_D = m\\ddot{u}$) و دیدگاه تعادل دینامیکی دالامبر ($f_I + f_D + f_S = p$).',
    captionEn: 'Side-by-side Newton’s 2nd law FBD and d’Alembert dynamic equilibrium diagram showing exact term-for-term correspondence.',
  },
  {
    id: 'load_vs_response',
    figureNumberFa: 'نگاره ۱.۷',
    figureNumberEn: 'Figure 1.7',
    titleFa: 'سیستم قبل و بعد از اعمال بارگذاری دینامیکی و نمودار بار در برابر پاسخ سازه',
    titleEn: 'System Before & After Dynamic Loading & Excitation vs. Response Time History',
    objectiveFa: 'نشان‌دادن تفاوت فاز، تأخیر اینرسی و بزرگ‌نمایی دینامیکی بین تاریخچه بار ورودی $p(t)$ و پاسخ خروجی $u(t)$.',
    objectiveEn: 'Show how inertial lag and dynamic amplification distinguish dynamic response $u(t)$ from quasi-static deflection $p(t)/k$.',
    componentsFa: ['پیکربندی تعادل اولیه ($t=0$) در برابر پیکربندی تغییرشکل‌یافته ($t>0$)', 'منحنی نیروی ورودی $p(t)$ (پله ناگهانی و پالس)', 'منحنی پاسخ استاتیکی $u_{\\text{st}} = p_0/k$ در برابر پاسخ دینامیکی $u(t)$ با پیک $2u_{\\text{st}}$'],
    componentsEn: ['Initial undeformed state vs. deformed dynamic state', 'Applied dynamic load history $p(t)$', 'Static deflection $p_0/k$ vs. dynamic response peaking at $2u_{\\text{st}}$'],
    captionFa: 'اعمال ناگهانی یک نیروی ثابت $p_0$ در سیستم بی‌میرا موجب جهش جابه‌جایی تا دو برابر مقدار استاتیکی ($2p_0/k$) می‌شود.',
    captionEn: 'Applying a constant force $p_0$ suddenly drives an undamped system to twice its static deflection ($2p_0/k$).',
  },
  {
    id: 'base_excitation_coords',
    figureNumberFa: 'نگاره ۱.۸',
    figureNumberEn: 'Figure 1.8',
    titleFa: 'تحریک پایه زلزله: مختصات مطلق و نسبی ($u^t = u + u_g$) و نیروی مؤثر $-m\\ddot{u}_g(t)$',
    titleEn: 'Earthquake Base Excitation: Absolute vs. Relative Coordinates & Effective Force',
    objectiveFa: 'ایجاد درک شفاف از اینکه چرا زلزله یک حرکت تکیه‌گاهی است و چگونه معادل نیروی $-m\\ddot{u}_g(t)$ روی پایه ثابت می‌شود.',
    objectiveEn: 'Clarify the distinction between ground motion $u_g$, relative drift $u$, total motion $u^t$, and fixed-base equivalence $p_{\\text{eff}} = -m\\ddot{u}_g$.',
    componentsFa: ['ساختمان روی زمین ثابت (مرجع لخت) در برابر زمین متحرک با $u_g(t)$', 'نمایش دقیق $u^t(t) = u_g(t) + u(t)$ روی قاب تغییرشکل‌یافته', 'نمودار جسم آزاد با شتاب مطلق $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$', 'سازه هم‌ارز روی پایه ثابت تحت نیروی زلزله مؤثر $p_{\\text{eff}} = -m\\ddot{u}_g(t)$'],
    componentsEn: ['Fixed reference vs. translating foundation $u_g(t)$', 'Geometric proof of $u^t(t) = u_g(t) + u(t)$', 'FBD showing absolute acceleration $\\ddot{u}^t$', 'Equivalent fixed-base structure under $p_{\\text{eff}} = -m\\ddot{u}_g(t)$'],
    captionFa: 'سازه روی زمین لرزان (چپ) دقیقاً همان تغییرشکل نسبی $u(t)$ سازه پایه‌ثابت تحت نیروی $-m\\ddot{u}_g(t)$ (راست) را تجربه می‌کند.',
    captionEn: 'A frame on shaking ground (left) develops the exact same relative drift $u(t)$ as a fixed-base frame loaded by $p_{\\text{eff}} = -m\\ddot{u}_g(t)$ (right).',
  },
  {
    id: 'static_dynamic_combo',
    figureNumberFa: 'نگاره ۱.۹',
    figureNumberEn: 'Figure 1.9',
    titleFa: 'ترکیب پاسخ استاتیکی و دینامیکی (اصل برهم‌نهی) و خطای برهم‌نهی غیرخطی',
    titleEn: 'Combining Static and Dynamic Responses via Linear Superposition',
    objectiveFa: 'تفکیک مؤلفه استاتیکی ثابت، مؤلفه نوسانی دینامیکی و پاسخ کل ترکیبی در کنار محدودیت تسلیم.',
    objectiveEn: 'Display static baseline, dynamic oscillation, and their linear algebraic sum alongside the yield threshold.',
    componentsFa: ['مؤلفه استاتیکی ثابت $u_{\\text{st}}$ (تغییرمکان ناشی از بار ثابت)', 'مؤلفه دینامیکی $u_{\\text{dyn}}(t)$ حول صفر', 'پاسخ ترکیبی کل $u_{\\text{tot}}(t) = u_{\\text{st}} + u_{\\text{dyn}}(t)$', 'خط آستانه تسلیم $u_y$ که پس از آن برهم‌نهی باطل می‌شود'],
    componentsEn: ['Constant static baseline $u_{\\text{st}}$', 'Zero-mean dynamic oscillation $u_{\\text{dyn}}(t)$', 'Combined total response $u_{\\text{tot}}(t)$', 'Yield threshold $u_y$ marking superposition breakdown'],
    captionFa: 'در ناحیه خطی، پاسخ دینامیکی دقیقاً حول خط پایه استاتیکی $u_{\\text{st}}$ نوسان می‌کند؛ اما عبور از حد تسلیم $u_y$ این تقارن را می‌شکند.',
    captionEn: 'Within the elastic range, dynamic response oscillates symmetrically about static offset $u_{\\text{st}}$; yielding breaks superposition.',
  },
  {
    id: 'problem_flowchart',
    figureNumberFa: 'نگاره ۱.۱۰',
    figureNumberEn: 'Figure 1.10',
    titleFa: 'فلوچارت ۷ مرحله‌ای تحلیل دینامیکی سازه‌ها و نقشه راه بخش اول کتاب چوپرا',
    titleEn: '7-Stage Dynamic Analysis Flowchart & Part I SDOF Study Roadmap',
    objectiveFa: 'نشان‌دادن مسیر یکپارچه از سازه واقعی تا استخراج برش و لنگر اعضا و پیوند فصل ۱ با فصل‌های ۲ تا ۸.',
    objectiveEn: 'Map the end-to-end engineering pipeline from real structure to element forces and connect Chapter 1 to Chapters 2–8.',
    componentsFa: ['Real Structure → Idealization → Mathematical Model', 'Equation of Motion + Initial Conditions → Dynamic Response $u(t)$', 'Equivalent Static Force $f_S=ku$ → Element Forces ($V_b, M_c$)', 'نقشه اتصال فصل ۱ به فصل‌های ۲ تا ۸ چوپرا'],
    componentsEn: ['Real Structure → Idealization → Mathematical Model', 'Equation of Motion + Initial Conditions → Dynamic Response $u(t)$', 'Equivalent Static Force $f_S=ku$ → Element Forces ($V_b, M_c$)', 'Part I curriculum roadmap (Ch. 1 → Ch. 8)'],
    captionFa: 'فرایند استاندارد مهندسی زلزله برای تبدیل یک سازه واقعی به پاسخ طراحی اعضا و جایگاه بنیادی فصل اول در کل دوره دینامیک سازه‌ها.',
    captionEn: 'Standard earthquake engineering workflow from physical building to member design forces and Chapter 1’s foundational role.',
  },
];

// ============================================================================
// 7 SCIENTIFIC ANIMATION STORYBOARDS (All 12 Required Metadata Fields Each)
// ============================================================================
export const CH01_ANIMATION_STORYBOARDS: readonly Ch01AnimationStoryboard[] = [
  {
    id: 'anim01_sdof_morph',
    code: 'Animation 01',
    titleFa: 'تبدیل تدریجی سازه واقعی به مدل یک‌درجه‌آزادی (SDOF)',
    titleEn: 'Stepwise Idealization: Real Building to SDOF Model',
    objectiveFa: 'درک شهودی اینکه کدام ویژگی‌های سازه واقعی در مدل SDOF حفظ و کدام جزئیات با چه فرضیاتی حذف می‌شوند.',
    objectiveEn: 'Build physical intuition for how a real multi-component building condenses into an $m$–$k$–$c$ SDOF model and which assumptions enable each step.',
    durationFa: '۷ مرحله تعاملی (پخش خودکار ~۲۱ ثانیه یا کنترل گام‌به‌گام دستی)',
    durationEn: '7 interactive stages (~21 s auto-play or manual step-through)',
    initialViewFa: 'نمای برش عرضی یک قاب ساختمانی واقعی شامل دال سقف، تیغه‌های غیرسازه‌ای، ستون‌ها و فونداسیون.',
    initialViewEn: 'Cross-sectional elevation of a real building frame with roof slab, architectural partitions, columns, and foundation.',
    sequenceFa: [
      'مرحله ۱: نمایش ساختمان واقعی با تمام جزئیات معماری و سازه‌ای.',
      'مرحله ۲: برجسته‌کردن جرم غالب دال سقف و بارهای مرده متمرکز در تراز بام.',
      'مرحله ۳: نمایش تغییرشکل جانبی واقعی قاب با انحنای دوگانه ستون‌ها.',
      'مرحله ۴: حذف جزئیات غیرسازه‌ای و صرف‌نظر از جرم ناچیز ستون‌ها و تغییرطول محوری.',
      'مرحله ۵: تجمیع جرم در بلوک $m$ و معادل‌سازی سختی خمشی ستون‌ها با فنر خطی $k$.',
      'مرحله ۶: افزودن المان میراگر ویسکوز معادل $c$ به‌عنوان نماینده کل اتلاف انرژی.',
      'مرحله ۷: نمایش مدل کامل و خالص SDOF با مختصات مستقل $u(t)$.',
    ],
    sequenceEn: [
      'Stage 1: Full real building with architectural and structural elements.',
      'Stage 2: Highlight dominant mass concentrated at roof level.',
      'Stage 3: Animate lateral double-curvature sway of columns.',
      'Stage 4: Strip nonstructural clutter and neglect column mass/axial shortening.',
      'Stage 5: Condense into lumped mass $m$ and equivalent elastic spring $k$.',
      'Stage 6: Attach equivalent viscous dashpot $c$ representing all energy dissipation.',
      'Stage 7: Final canonical SDOF model governed by single coordinate $u(t)$.',
    ],
    motionMechanicsFa: 'انتقال نرم بین پیکربندی‌ها همراه با انحنای واقعی مکعبی ستون‌ها $3(y/h)^2 - 2(y/h)^3$ در مرحله نوسان.',
    motionMechanicsEn: 'Smooth morphing coupled with exact cubic Hermite column deflection $3(y/h)^2 - 2(y/h)^3$.',
    cameraAngleFa: 'نمای قائم مهندسی دوبعدی (Elevation View) با خط تراز مرجع.',
    cameraAngleEn: 'Orthographic 2D structural elevation view with vertical datum.',
    graphicElementsFa: 'دال بام، ستون‌های خمشی، فنر مارپیچ دقیق، پیستون میراگر روغنی، بردار مختصات $u(t)$ و برچسب فرضیات.',
    graphicElementsEn: 'Roof slab, flexing columns, helical spring, hydraulic dashpot, coordinate arrow $u(t)$, and live assumption callouts.',
    syncedGraphsFa: 'نوار پیشرفت ۷ مرحله‌ای + جعبه زنده «فرضیات فعال و محدودیت‌های مدل» در هر مرحله.',
    syncedGraphsEn: '7-stage progress stepper synced with a live Assumptions & Limitations inspector.',
    narrationFa: 'برای تحلیل یک ساختمان واقعی، ابتدا جرم غالب را در تراز سقف متمرکز می‌کنیم، سختی جانبی ستون‌ها را با یک فنر معادل $k$ جایگزین می‌نماییم و تمام مکانیزم‌های استهلاک انرژی را در یک میراگر $c$ خلاصه می‌کنیم تا کل رفتار در یک معادله قابل حل متمرکز شود.',
    narrationEn: 'To analyze a real building dynamically, we lump dominant roof inertia into $m$, condense column flexural resistance into equivalent spring $k$, and represent distributed energy losses with dashpot $c$.',
    keyFramesFa: ['فریم ۱: سازه واقعی کامل', 'فریم ۳: نوسان جانبی با انحنای S-شکل', 'فریم ۵: تبدیل ستون‌ها به فنر $k$', 'فریم ۷: مدل نهایی $m$–$k$–$c$'],
    keyFramesEn: ['Frame 1: Real building', 'Frame 3: Double-curvature sway', 'Frame 5: Spring condensation', 'Frame 7: Final $m$–$k$–$c$ SDOF'],
    scientificHighlightsFa: 'تفکیک شفاف میان سازه واقعی و مدل تحلیلی + یادآوری اینکه این مدل در سازه‌های پیچشی یا چندطبقه کفایت نمی‌کند.',
    scientificHighlightsEn: 'Clarifies the boundary between physical reality and analytical abstraction, explicitly stating torsion/MDOF limitations.',
    learningOutcomeFa: 'دانشجو می‌تواند هر سازه ساده (سوله، مخزن آب، قاب یک‌طبقه) را آگاهانه به مدل SDOF تبدیل کرده و فرضیات آن را فهرست کند.',
    learningOutcomeEn: 'Students can idealize simple civil structures into SDOF models while explicitly stating underlying assumptions.',
  },
  {
    id: 'anim02_stiffness_compare',
    code: 'Animation 02',
    titleFa: 'مقایسه هم‌زمان سختی جانبی دو ستون تحت بار یکسان',
    titleEn: 'Side-by-Side Column Stiffness Comparison Under Equal Load',
    objectiveFa: 'مشاهده مستقیم اثر شرایط تکیه‌گاهی ($12EI/h^3$ در برابر $3EI/h^3$)، ممان اینرسی $I$ و ارتفاع $h^3$ بر تغییرمکان جانبی.',
    objectiveEn: 'Demonstrate directly how boundary conditions ($12EI/h^3$ vs. $3EI/h^3$), inertia $I$, and $h^3$ govern lateral deflection under equal load $P$.',
    durationFa: 'پخش پیوسته با بار چرخه‌ای یا بارگذاری استاتیکی قابل کنترل با اسلایدر',
    durationEn: 'Continuous cyclic load or interactive static-force slider',
    initialViewFa: 'دو ستون مجاور در کنار هم روی یک فونداسیون: ستون A (پای گیردار، تیر صلب) و ستون B (پای مفصلی یا ارتفاع/مقطع قابل تغییر).',
    initialViewEn: 'Two columns side-by-side: Column A (fixed–fixed) vs. Column B (pinned-base or customizable height/section).',
    sequenceFa: [
      'اعمال هم‌زمان نیروی افقی یکسان $P$ به بالای هر دو ستون.',
      'تغییرشکل هم‌زمان ستون A (انحنای دوگانه S-شکل) و ستون B (انحنای تک‌گانه با خیز ۴ برابر).',
      'ترسیم زنده نقطه کارکرد هر دو ستون روی نمودار مشترک نیرو–تغییرمکان ($f_S$ برحسب $u$).',
    ],
    sequenceEn: [
      'Apply identical lateral force $P$ simultaneously to both columns.',
      'Animate Column A (double curvature) and Column B (single curvature, 4× larger deflection).',
      'Plot live operating points for both columns on a shared $f_S$–$u$ stiffness chart.',
    ],
    motionMechanicsFa: 'تغییرمکان بر اساس تابع دقیق خمش تیر اویلر–برنولی محاسبه می‌شود ($u = P/k$).',
    motionMechanicsEn: 'Exact Euler–Bernoulli deflected shapes scaled by exact $u = P/k$.',
    cameraAngleFa: 'نمای مقایسه دوگانه کنار هم + نمودار هم‌زمان نیرو–تغییرمکان در کنار ستون‌ها.',
    cameraAngleEn: 'Split side-by-side elevation paired with synchronized $f_S$–$u$ plot.',
    graphicElementsFa: 'ستون‌های با بافت مهندسی، مفصل/گیرداری پایه، خطوط مرجع شبح اولیه، بردار نیروی $P$ و نسبت زنده $k_A/k_B$.',
    graphicElementsEn: 'Columns with explicit fixed/pinned base symbols, undeformed ghosts, load arrows $P$, and live ratio $k_A/k_B$.',
    syncedGraphsFa: 'نمودار هم‌زمان نیرو–تغییرمکان با دو خط با شیب‌های $k_A$ و $k_B$ و نشانگر متحرک.',
    syncedGraphsEn: 'Synchronized $f_S$–$u$ graph displaying slopes $k_A$ and $k_B$ with moving markers.',
    narrationFa: 'تحت نیروی افقی یکسان، ستون پای‌مفصلی دقیقاً ۴ برابر ستون پای‌گیردار خیز برمی‌دارد؛ همچنین افزایش ۲۵ درصدی ارتفاع ستون سختی را تقریباً نصف می‌کند زیرا $h$ به توان سه در مخرج قرار دارد.',
    narrationEn: 'Under equal lateral force, a pinned-base column deflects exactly 4× more than a fixed–fixed column; height enters as $h^3$, dramatically softening taller stories.',
    keyFramesFa: ['فریم ۱: بار صفر و دو ستون قائم', 'فریم ۲: اعمال بار $P$ و آشکار شدن نسبت ۴ به ۱ خیزها', 'فریم ۳: مقایسه شیب‌ها روی منحنی $f_S$–$u$'],
    keyFramesEn: ['Frame 1: Unloaded vertical columns', 'Frame 2: Peak load revealing 4:1 drift ratio', 'Frame 3: Slope comparison on $f_S$–$u$'],
    scientificHighlightsFa: 'قید دقیق تمام فرضیات (تیر صلب، رفتار خطی الاستیک، صرف‌نظر از تغییرشکل برشی) زیر نمودار.',
    scientificHighlightsEn: 'Explicitly states rigid-girder, linear-elastic, and negligible-shear assumptions alongside every readout.',
    learningOutcomeFa: 'درک کمی و بصری ارتباط شرایط تکیه‌گاهی و هندسه با سختی جانبی و انحنای ستون‌ها.',
    learningOutcomeEn: 'Quantitative and visual mastery of how supports and geometry dictate lateral stiffness.',
  },
  {
    id: 'anim03_damping_energy',
    code: 'Animation 03',
    titleFa: 'عملکرد سیستم جرم–فنر–میراگر: مقایسه نامیرا در برابر میرا و اتلاف انرژی',
    titleEn: 'Mass–Spring–Damper Behavior: Undamped vs. Damped & Energy Dissipation',
    objectiveFa: 'نشان‌دادن اینکه میرایی با سرعت نسبی متناسب است، همیشه در خلاف جهت سرعت عمل می‌کند و انرژی مکانیکی را مستهلک می‌سازد.',
    objectiveEn: 'Prove visually that viscous damping opposes velocity (not displacement) and progressively dissipates mechanical energy.',
    durationFa: 'حلقه تعاملی ۶ ثانیه‌ای با اسلایدر نسبت میرایی $\\zeta$',
    durationEn: 'Interactive 6-second loop with live damping ratio slider $\\zeta$',
    initialViewFa: 'دو سیستم همسان جرم–فنر روی هم: بالایی بدون میرایی ($\\zeta=0$) و پایینی با میراگر ویسکوز قابل تنظیم ($\\zeta=8\\%$).',
    initialViewEn: 'Two identical mass–spring oscillators stacked vertically: top undamped ($\\zeta=0$), bottom viscously damped (adjustable $\\zeta$).',
    sequenceFa: [
      'کشیدن هم‌زمان هر دو جرم به اندازه $u_0$ و رهاسازی از سکون.',
      'نوسان ابدی با دامنه ثابت در سیستم بی‌میرا.',
      'نمایش بردارهای زنده $f_S$ (همواره به سمت مبدأ) و $f_D$ (همواره در خلاف جهت سرعت $\\dot{u}$).',
      'کاهش پیوسته نوار انرژی مکانیکی ($E_K + E_P$) و رشد نوار انرژی اتلاف‌شده ($E_D$) در سیستم میرا.',
    ],
    sequenceEn: [
      'Release both masses simultaneously from initial displacement $u_0$.',
      'Top undamped oscillator sustains constant amplitude indefinitely.',
      'Bottom damped system shows live $f_S$ (toward origin) vs. $f_D$ (opposite $\\dot{u}$).',
      'Mechanical energy bar decays monotonically while dissipated heat $E_D$ grows.',
    ],
    motionMechanicsFa: 'حل دقیق تحلیلی $u(t) = e^{-\\zeta\\omega_n t}(u_0\\cos\\omega_D t + \\dots)$ با محاسبه دقیق انرژی لحظه‌ای.',
    motionMechanicsEn: 'Exact closed-form damped free vibration with exact instantaneous energy balance.',
    cameraAngleFa: 'نمای افقی دوطبقه (Stacked Comparison) به‌همراه نوارهای زنده انرژی و نمودار زمانی.',
    cameraAngleEn: 'Stacked horizontal mechanical schematic with live energy gauge and synchronized $u(t)$ traces.',
    graphicElementsFa: 'فنر مارپیچ با فشردگی/کشیدگی واقعی، پیستون میراگر، بردارهای رنگی $\\dot{u}, f_S, f_D$ و نمودار دوتایی.',
    graphicElementsEn: 'Deforming coil springs, moving dashpot piston, labeled vectors ($\\dot{u}, f_S, f_D$), and dual waveform plot.',
    syncedGraphsFa: 'نمودار زمانی هم‌پوشان $u_{\\text{undamped}}(t)$ و $u_{\\text{damped}}(t)$ + نوار تعادل انرژی $E_M / E_0$.',
    syncedGraphsEn: 'Overlaid undamped vs. damped time history + real-time energy ratio bar $E_M/E_0$.',
    narrationFa: 'به لحظه‌ای که جرم در انتهای مسیر متوقف می‌شود دقت کنید: نیروی فنر بیشینه است اما چون سرعت صفر شده، نیروی میرایی دقیقاً صفر می‌شود. در عبور از مبدأ، برعکس، نیروی فنر صفر و نیروی میرایی بیشینه است.',
    narrationEn: 'Watch the turnaround peak: spring force peaks while damping force vanishes because velocity is zero. Passing through equilibrium, spring force vanishes while damping peaks.',
    keyFramesFa: ['فریم ۱: رهاسازی از $u_0$ ($f_D=0$)', 'فریم ۲: عبور از مبدأ ($f_S=0, |f_D|=\\max$)', 'فریم ۳: میرایی کامل سیستم پایینی'],
    keyFramesEn: ['Frame 1: Release at $u_0$ ($f_D=0$)', 'Frame 2: Equilibrium crossing ($f_S=0, |f_D|=\\max$)', 'Frame 3: Energy fully dissipated'],
    scientificHighlightsFa: 'تفکیک ۹۰ درجه‌ای فاز میان نیروی فنر ($\\propto u$) و نیروی میرایی ($\\propto \\dot{u}$).',
    scientificHighlightsEn: 'Visualizes the 90° phase separation between elastic spring force and viscous damping force.',
    learningOutcomeFa: 'دانشجو هرگز میرایی را با سختی اشتباه نمی‌گیرد و جهت $f_D$ را در هر لحظه به‌درستی رسم می‌کند.',
    learningOutcomeEn: 'Students never confuse stiffness with damping and draw $f_D$ opposite to velocity every time.',
  },
  {
    id: 'anim04_eom_external',
    code: 'Animation 04',
    titleFa: 'استخراج زنده معادله حرکت تحت نیروی خارجی متغیر با زمان',
    titleEn: 'Live Equation of Motion & d’Alembert Equilibrium Under External Force',
    objectiveFa: 'پیوند مستقیم حرکت فیزیکی جرم، بردارهای FBD و تعادل عددی لحظه‌ای $m\\ddot{u} + c\\dot{u} + ku = p(t)$.',
    objectiveEn: 'Link real-time mass motion and FBD force vectors directly to the exact numerical balance $m\\ddot{u}+c\\dot{u}+ku=p(t)$.',
    durationFa: 'حلقه تعاملی ۵ ثانیه‌ای با حل عددی دقیق نیومارک',
    durationEn: 'Interactive 5-second loop solved via exact Newmark integration',
    initialViewFa: 'سیستم جرم–فنر–میراگر با عملگر نیروی خارجی $p(t) = p_0\\sin\\bar{\\omega}t$ و پنل تعادل زنده معادله.',
    initialViewEn: 'Mass–spring–damper driven by harmonic actuator $p(t)=p_0\\sin\\bar{\\omega}t$ paired with live term-by-term EOM readout.',
    sequenceFa: [
      'اعمال نیروی متغیر $p(t)$ و حرکت جرم $m$.',
      'نمایش هم‌زمان ۴ بردار مقیاس‌شده روی FBD جرم: $p(t)$، $f_S=ku$، $f_D=c\\dot{u}$ و $f_I=m\\ddot{u}$ به‌همراه جهت شتاب $\\ddot{u}$.',
      'نمایش عددی تک‌تک جملات معادله و اثبات تساوی دقیق $f_I + f_D + f_S = p(t)$ در هر فریم.',
    ],
    sequenceEn: [
      'Drive mass $m$ with time-varying external force $p(t)$.',
      'Display all 4 scaled vectors on the mass FBD ($p, f_S, f_D, f_I$) plus acceleration arrow $\\ddot{u}$.',
      'Show live numeric values verifying $f_I + f_D + f_S = p(t)$ at every instant.',
    ],
    motionMechanicsFa: 'انتگرال‌گیری نیومارک ($\\beta=1/4, \\gamma=1/2$) با خطای تعادل کمتر از $10^{-11}\\;\\text{N}$.',
    motionMechanicsEn: 'Exact Newmark ($\\beta=1/4, \\gamma=1/2$) integration maintaining residual $<10^{-11}\\;\\text{N}$.',
    cameraAngleFa: 'نمای مستقیم FBD + نمودار هم‌زمان نیرو $p(t)$ و پاسخ $u(t)$.',
    cameraAngleEn: 'Direct FBD stage paired with synchronized $p(t)$ and $u(t)$ traces.',
    graphicElementsFa: 'عملگر هیدرولیک نیرو، بردارهای ۴گانه با کدگذاری رنگ و متن، نشانگر جهت شتاب و معادله عددی زنده.',
    graphicElementsEn: 'Hydraulic force actuator, dual-coded force arrows, acceleration indicator, and live equation balance bar.',
    syncedGraphsFa: 'نمودار تاریخچه نیروی خارجی $p(t)$ و تغییرمکان $u(t)$ با مکان‌نمای زمان زنده.',
    syncedGraphsEn: 'Synchronized $p(t)$ and $u(t)$ time histories with moving time cursor.',
    narrationFa: 'در هر میلی‌ثانیه، مجموع جبری نیروی اینرسی $m\\ddot{u}$، نیروی میرایی $c\\dot{u}$ و نیروی فنر $ku$ دقیقاً برابر نیروی خارجی $p(t)$ است؛ حتی زمانی که جهت شتاب برعکس جهت جابه‌جایی می‌شود.',
    narrationEn: 'At every millisecond, inertia $m\\ddot{u}$, damping $c\\dot{u}$, and spring force $ku$ sum identically to $p(t)$ — even when acceleration opposes displacement.',
    keyFramesFa: ['فریم ۱: شروع بارگذاری ($u=0, f_I=p$)', 'فریم ۲: قله تغییرمکان ($f_D=0$)', 'فریم ۳: تغییر علامت نیرو و شتاب'],
    keyFramesEn: ['Frame 1: Load onset', 'Frame 2: Peak drift ($f_D=0$)', 'Frame 3: Force & acceleration reversal'],
    scientificHighlightsFa: 'تأیید عینی اصل دالامبر با تفکیک کامل چهار جمله معادله حرکت.',
    scientificHighlightsEn: 'Visual proof of d’Alembert’s principle with live numeric verification of all four EOM terms.',
    learningOutcomeFa: 'دانشجو ارتباط دقیق هر جمله ریاضی معادله حرکت را با بردار فیزیکی متناظر آن روی FBD می‌بیند.',
    learningOutcomeEn: 'Students map every mathematical EOM term directly to its physical vector on the FBD.',
  },
  {
    id: 'anim05_earthquake_base',
    code: 'Animation 05',
    titleFa: 'تحریک پایه و زلزله روی میز لرزه: تفکیک حرکت زمین، نسبی و مطلق',
    titleEn: 'Shake-Table Earthquake Excitation: Ground, Relative & Absolute Motion',
    objectiveFa: 'درک عمیق تفاوت تحریک زلزله با بار جانبی معمولی و مشاهده زنده اتحاد $u^t(t) = u_g(t) + u(t)$ و $p_{\\text{eff}} = -m\\ddot{u}_g(t)$.',
    objectiveEn: 'Show unmistakably why base shaking differs from an external roof force and animate $u^t = u_g + u$ and $p_{\\text{eff}} = -m\\ddot{u}_g$.',
    durationFa: 'پخش پیوسته ۶ ثانیه‌ای یا گام‌به‌گام ۸ مرحله‌ای (با کنترل بسامد و میرایی)',
    durationEn: 'Continuous 6-second shake-table simulation with adjustable frequency and damping',
    initialViewFa: 'قاب یک‌طبقه روی میز لرزه در وضعیت تعادل اولیه با خط مرجع ثابت لخت (Fixed Reference Line).',
    initialViewEn: 'One-story frame mounted on a shake table at rest alongside an inertial fixed reference line.',
    sequenceFa: [
      '۱. وضعیت تعادل اولیه ($u_g=0, u=0, u^t=0$).',
      '۲. شروع موج لرزه‌ای و حرکت افقی میز لرزه به اندازه $u_g(t)$.',
      '۳. عقب‌ماندن جرم بام به‌دلیل اینرسی و شکل‌گیری تغییرشکل نسبی ستون‌ها $u(t)$.',
      '۴. نمایش هم‌زمان سه خط اندازه: $u_g(t)$ (حرکت پی)، $u(t)$ (خمش نسبی ستون) و $u^t(t)$ (حرکت مطلق بام).',
      '۵. نمایش بردار شتاب زمین $\\ddot{u}_g(t)$ و نیروی مؤثر $-m\\ddot{u}_g(t)$ در خلاف جهت آن.',
      '۶. نمایش بردارهای زنده اینرسی $m\\ddot{u}^t$، میرایی $c\\dot{u}$ و سختی $ku$.',
      '۷. هم‌زمانی کامل با نمودار زنده $u_g(t)$، $u^t(t)$ و $u(t)$ برحسب زمان.',
    ],
    sequenceEn: [
      '1. Initial equilibrium ($u_g = u = u^t = 0$).',
      '2. Seismic ground pulse translates the shake table by $u_g(t)$.',
      '3. Roof mass lags due to inertia, bending columns by relative drift $u(t)$.',
      '4. Dimension callouts display $u_g(t)$, relative $u(t)$, and total $u^t(t)$ simultaneously.',
      '5. Ground acceleration $\\ddot{u}_g$ and opposing effective force $p_{\\text{eff}} = -m\\ddot{u}_g$ appear.',
      '6. Live FBD vectors $f_I = m\\ddot{u}^t$, $f_D = c\\dot{u}$, and $f_S = ku$ maintain zero net sum.',
      '7. Synchronized dual waveform plot compares $u_g(t)$, $u^t(t)$, and $u(t)$.',
    ],
    motionMechanicsFa: 'موج لرزه‌ای سازگار با مشتق دوم دقیق ($\\ddot{u}_g$) و حل عددی نیومارک برای پاسخ نسبی و مطلق.',
    motionMechanicsEn: 'Kinematically consistent seismic wavelet ($u_g, \\ddot{u}_g$) integrated via Newmark method.',
    cameraAngleFa: 'نمای مهندسی میز لرزه با مرجع ثابت لخت + نمودار زمانی هم‌زمان در پایین.',
    cameraAngleEn: 'Inertial-frame elevation of shake table + synchronized ground/total/relative time-history chart.',
    graphicElementsFa: 'میز لرزه هاشورخورده متحرک، خط شبح لخت، خط‌کش‌های رنگی $u_g, u, u^t$، بردارهای $p_{\\text{eff}}, f_S, f_D, f_I$.',
    graphicElementsEn: 'Moving hatched shake table, inertial datum line, dimension brackets for $u_g, u, u^t$, and force vectors.',
    syncedGraphsFa: 'نمودار هم‌زمان جابه‌جایی زمین $u_g(t)$، جابه‌جایی مطلق جرم $u^t(t)$ و تغییرمکان نسبی ستون $u(t)$.',
    syncedGraphsEn: 'Synchronized multi-trace chart of $u_g(t)$, $u^t(t)$, and $u(t)$.',
    narrationFa: 'دقت کنید هیچ نیرویی به سقف وارد نمی‌شود؛ این حرکت تند زمین زیر پا است که به‌دلیل اینرسی سقف، ستون‌ها را خم می‌کند. به همین دلیل نیروی مؤثر زلزله متناسب با جرم سقف و در خلاف جهت شتاب زمین است.',
    narrationEn: 'Notice no external force touches the roof — ground acceleration beneath the columns mobilizes roof inertia, creating an effective seismic force $-m\\ddot{u}_g(t)$ proportional to mass.',
    keyFramesFa: ['فریم ۱: شروع شتاب زمین به راست → عقب‌ماندن نسبی سقف به چپ', 'فریم ۲: قله دریفت نسبی $u_{\\max}$', 'فریم ۳: میرایی پس از پایان لرزش زمین'],
    keyFramesEn: ['Frame 1: Ground accelerates right → roof lags left', 'Frame 2: Peak relative drift $u_{\\max}$', 'Frame 3: Post-shaking free decay'],
    scientificHighlightsFa: 'تمایز قطعی میان $u$ (عامل برش ستون) و $u^t$ (عامل شتاب و اینرسی بام).',
    scientificHighlightsEn: 'Distinguishes relative drift $u$ (member stress driver) from total motion $u^t$ (inertial driver).',
    learningOutcomeFa: 'دانشجو به‌صورت کامل علت ظهور $-m\\ddot{u}_g(t)$ و اهمیت تغییرمکان نسبی در طراحی لرزه‌ای را درک می‌کند.',
    learningOutcomeEn: 'Students fully understand why $-m\\ddot{u}_g(t)$ governs seismic response and why relative drift dictates structural damage.',
  },
  {
    id: 'anim06_static_dynamic',
    code: 'Animation 06',
    titleFa: 'ترکیب پاسخ استاتیکی و دینامیکی (برهم‌نهی خطی در برابر شکست غیرخطی)',
    titleEn: 'Combining Static & Dynamic Responses (Linear Superposition vs. Yielding)',
    objectiveFa: 'نمایش بصری جمع جبری پاسخ استاتیکی ثابت و پاسخ دینامیکی متغیر و نشان‌دادن شکست برهم‌نهی هنگام تسلیم.',
    objectiveEn: 'Visualize algebraic addition of static and dynamic response components and illustrate breakdown upon plastic yielding.',
    durationFa: 'پخش تعاملی ۴ ثانیه‌ای با اسلایدر بار استاتیکی و سوئیچ حالت غیرخطی',
    durationEn: 'Interactive 4-second trace with static-load slider and linear/nonlinear toggle',
    initialViewFa: 'سه نمودار هم‌راستا: (۱) پاسخ استاتیکی $u_{\\text{st}}$، (۲) پاسخ دینامیکی $u_{\\text{dyn}}(t)$، (۳) پاسخ کل ترکیبی $u_{\\text{tot}}(t)$.',
    initialViewEn: 'Three aligned panels: static offset $u_{\\text{st}}$, dynamic oscillation $u_{\\text{dyn}}(t)$, and combined total $u_{\\text{tot}}(t)$.',
    sequenceFa: [
      'نمایش خط ثابت تغییرمکان استاتیکی $u_{\\text{st}} = P_{\\text{st}}/k$.',
      'نمایش نوسان دینامیکی خالص $u_{\\text{dyn}}(t)$ حول صفر.',
      'جمع لحظه‌به‌لحظه دو منحنی و تشکیل پاسخ کل خطی $u_{\\text{tot}} = u_{\\text{st}} + u_{\\text{dyn}}$.',
      'فعال‌سازی حالت غیرخطی (حد تسلیم $u_y$) برای نمایش انحراف پاسخ واقعی از جمع خطی و ایجاد جابه‌جایی ماندگار.',
    ],
    sequenceEn: [
      'Plot constant static baseline $u_{\\text{st}} = P_{\\text{st}}/k$.',
      'Plot dynamic response $u_{\\text{dyn}}(t)$ oscillating about zero.',
      'Sum point-by-point to form linear total $u_{\\text{tot}} = u_{\\text{st}} + u_{\\text{dyn}}$.',
      'Toggle nonlinear yield threshold $u_y$ to show permanent drift and breakdown of superposition.',
    ],
    motionMechanicsFa: 'مکان‌نمای زمانی متحرک که هم‌زمان مقادیر لحظه‌ای $u_{\\text{st}}, u_{\\text{dyn}}, u_{\\text{tot}}$ را جمع و کنترل می‌کند.',
    motionMechanicsEn: 'Synchronized time cursor updating instantaneous component readouts across all three graphs.',
    cameraAngleFa: 'نمای سه‌نمودار هم‌محور (Aligned Multi-Channel Scope).',
    cameraAngleEn: 'Three vertically aligned time-series channels with shared time axis.',
    graphicElementsFa: 'منحنی‌های تفکیک‌شده استاتیکی، دینامیکی و ترکیبی، خط چین حد تسلیم $u_y$ و هشدار عددی شکست برهم‌نهی.',
    graphicElementsEn: 'Distinct static, dynamic, and total traces, dashed yield line $u_y$, and live superposition validity indicator.',
    syncedGraphsFa: 'مقایسه مستقیم خطی در برابر غیرخطی روی کانال سوم.',
    syncedGraphsEn: 'Direct overlay of linear sum vs. yielded response on Channel 3.',
    narrationFa: 'تا زمانی که تغییرمکان کل از آستانه تسلیم $u_y$ عبور نکند، جمع پاسخ استاتیکی و دینامیکی دقیقاً معتبر است؛ اما به محض تسلیم، تغییرشکل ماندگار ایجاد شده و اصل برهم‌نهی از اعتبار ساقط می‌شود.',
    narrationEn: 'As long as total drift remains below $u_y$, static + dynamic superposition is exact; once yielding occurs, permanent plastic drift invalidates algebraic superposition.',
    keyFramesFa: ['فریم ۱: جمع دقیق خطی در ناحیه الاستیک', 'فریم ۲: افزایش بار استاتیکی و نزدیک‌شدن به $u_y$', 'فریم ۳: عبور از $u_y$ و واگرایی پاسخ غیرخطی'],
    keyFramesEn: ['Frame 1: Exact elastic superposition', 'Frame 2: Higher static offset approaching $u_y$', 'Frame 3: Yielding and nonlinear divergence'],
    scientificHighlightsFa: 'آموزش هم‌زمان کاربرد عملی اصل برهم‌نهی و مرز دقیق محدودیت آن در طراحی لرزه‌ای.',
    scientificHighlightsEn: 'Teaches both the power of linear superposition and its exact failure boundary in earthquake engineering.',
    learningOutcomeFa: 'دانشجو می‌داند چه زمانی مجاز به جمع‌زدن تحلیل ثقلی و لرزه‌ای است و چه زمانی تحلیل غیرخطی توأم لازم است.',
    learningOutcomeEn: 'Students know precisely when static+dynamic combination is valid vs. when coupled nonlinear analysis is required.',
  },
  {
    id: 'anim07_problem_pipeline',
    code: 'Animation 07',
    titleFa: 'فرآیند ۷ مرحله‌ای حل مسئله دینامیکی تا استخراج نیروهای اعضا',
    titleEn: '7-Stage Dynamic Analysis Pipeline: From Physical Frame to Member Forces',
    objectiveFa: 'یکپارچه‌سازی کل فصل اول در یک جریان کاری زنده از سازه واقعی تا نمودار برش و لنگر طراحی ستون‌ها.',
    objectiveEn: 'Unify all of Chapter 1 into a live workflow transforming a real frame into peak column shear and bending moment diagrams.',
    durationFa: '۷ ایستگاه تعاملی (پخش خودکار یا کلیک روی هر ایستگاه فلوچارت)',
    durationEn: '7 interactive pipeline stages (auto-play or click any stage)',
    initialViewFa: 'فلوچارت ۷ مرحله‌ای در بالا و صحنه تبدیل مهندسی یک قاب واقعی نمونه در پایین.',
    initialViewEn: 'Interactive 7-stage flowchart header coupled with a live engineering transformation canvas below.',
    sequenceFa: [
      '۱. سازه واقعی (قاب صنعتی یک‌طبقه با $W, E, I_c, h$).',
      '۲. ایده‌آل‌سازی (محاسبه $m = W/g$ و $k = 24EI_c/h^3$).',
      '۳. مدل ریاضی $m\\text{–}k\\text{–}c$ با میرایی $\\zeta$.',
      '۴. استخراج معادله حرکت $m\\ddot{u}+c\\dot{u}+ku = -m\\ddot{u}_g(t)$.',
      '۵. اعمال شرایط اولیه $u(0)=0, \\dot{u}(0)=0$.',
      '۶. حل تاریخچه پاسخ دینامیکی $u(t)$ و یافتن قله $u_{\\max}$.',
      '۷. اعمال نیروی استاتیکی معادل $f_{S,\\max}=k u_{\\max}$ و رسم نمودار برش و لنگر ستون‌ها.',
    ],
    sequenceEn: [
      '1. Real Structure (one-story frame with $W, E, I_c, h$).',
      '2. Idealization ($m = W/g$, $k = 24EI_c/h^3$).',
      '3. Mathematical $m$–$k$–$c$ model with damping $\\zeta$.',
      '4. Governing Equation of Motion $m\\ddot{u}+c\\dot{u}+ku=-m\\ddot{u}_g(t)$.',
      '5. Initial Conditions $u(0)=0, \\dot{u}(0)=0$.',
      '6. Dynamic Response history $u(t)$ and peak drift $u_{\\max}$.',
      '7. Equivalent Static Force $f_{S,\\max}=ku_{\\max}$ → Column Shear & Bending Moment Diagrams.',
    ],
    motionMechanicsFa: 'به‌روزرسانی لحظه‌ای دیاگرام برش پایه، لنگر دو سر ستون و نمودار پاسخ متناسب با مرحله فعال.',
    motionMechanicsEn: 'Live stage transitions illuminating exact inputs, equations, and outputs for a concrete frame.',
    cameraAngleFa: 'نمای ترکیبی فلوچارت مهندسی + صحنه محاسباتی زنده.',
    cameraAngleEn: 'Combined engineering flowchart + synchronized structural diagram stage.',
    graphicElementsFa: '۷ گره پیوسته فلوچارت، قاب نمونه، منحنی پاسخ $u(t)$ با نقطه پیک و نمودار BMD/SFD ستون‌ها.',
    graphicElementsEn: '7 linked flowchart nodes, sample frame, response curve with peak marker, and column BMD/SFD.',
    syncedGraphsFa: 'نمایش خروجی‌های عددی هر مرحله ($m, k, c, u_{\\max}, V_b, M_c$) به‌صورت پیوسته.',
    syncedGraphsEn: 'Live numerical output cards ($m, k, c, u_{\\max}, V_b, M_c$) accumulating across stages.',
    narrationFa: 'حل معادله حرکت پایان کار مهندس سازه نیست؛ هدف نهایی، تبدیل قله تغییرمکان نسبی $u_{\\max}$ به نیروی استاتیکی معادل $f_S = ku_{\\max}$ و طراحی مقاطع ستون‌ها در برابر برش و لنگر خمشی است.',
    narrationEn: 'Solving for $u(t)$ is only the midpoint; structural design completes when peak relative drift $u_{\\max}$ is converted via $f_S = ku_{\\max}$ into column shears and bending moments.',
    keyFramesFa: ['ایستگاه ۲: محاسبه $m, k$', 'ایستگاه ۴: تشکیل معادله حرکت', 'ایستگاه ۶: استخراج پیک $u_{\\max}$', 'ایستگاه ۷: دیاگرام لنگر خمشی ستون'],
    keyFramesEn: ['Stage 2: Compute $m, k$', 'Stage 4: Formulate EOM', 'Stage 6: Extract peak $u_{\\max}$', 'Stage 7: Column BMD/SFD'],
    scientificHighlightsFa: 'تأکید بر نقش نیروی استاتیکی معادل $f_S = ku$ به‌عنوان پل میان تحلیل دینامیکی و طراحی اعضای سازه.',
    scientificHighlightsEn: 'Emphasizes equivalent static force $f_S = ku$ as the bridge between dynamic analysis and member design.',
    learningOutcomeFa: 'دانشجو تصویر کلان و اجرایی کل فصل ۱ را به‌صورت یک الگوریتم مهندسی منسجم به خاطر می‌سپارد.',
    learningOutcomeEn: 'Students internalize the entire Chapter 1 workflow as a coherent, repeatable engineering algorithm.',
  },
];
