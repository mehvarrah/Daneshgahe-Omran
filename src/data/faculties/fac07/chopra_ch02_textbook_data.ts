/**
 * Comprehensive, independent university-level textbook curriculum for
 * Chopra Chapter 2: Free Vibration (ارتعاش آزاد) — Dynamics of Structures (4th & 5th Editions).
 *
 * Covers all 11 pedagogical mandates:
 * - Source provenance, edition differences & core/supplementary/advanced tagging
 * - 5 full theoretical parts with 7-step mathematical derivations & SI units
 * - 4 independent worked numerical examples with engineering interpretation
 * - 5 interactive animation storyboards (all 9 storyboard fields each)
 * - 7 engineering diagram specifications (title, explanation, components, learning goal)
 * - 6 structured academic comparison & SI symbol tables
 * - 5 Earthquake Engineering conceptual bridge pillars
 * - 8 Student Misconceptions Clinic cards
 * - Formula Review Sheet + 6 Conceptual Questions + 5 Computational Problems with separate worked solutions
 */

export type ContentTier = 'core_chopra' | 'supplementary' | 'advanced';

export interface Ch02EditionNote {
  editionLabelFa: string;
  editionLabelEn: string;
  scopeFa: string;
  scopeEn: string;
  differencesFa: string;
  differencesEn: string;
}

export interface Ch02DerivationBlock {
  id: string;
  tier: ContentTier;
  titleFa: string;
  titleEn: string;
  physicalConceptFa: string;
  physicalConceptEn: string;
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  governingTex: string;
  steps: readonly {
    labelFa: string;
    labelEn: string;
    tex: string;
  }[];
  finalResultTex: string;
  parameters: readonly {
    symbolTex: string;
    meaningFa: string;
    meaningEn: string;
    unit: string;
  }[];
  limitationsFa: string;
  limitationsEn: string;
}

export interface Ch02WorkedExample {
  id: string;
  code: string;
  partIndex: 2 | 3 | 4 | 5;
  titleFa: string;
  titleEn: string;
  problemStatementFa: string;
  problemStatementEn: string;
  givenDataFa: readonly string[];
  givenDataEn: readonly string[];
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  equationsTex: string;
  steps: readonly {
    titleFa: string;
    titleEn: string;
    tex: string;
  }[];
  finalAnswerFa: string;
  finalAnswerEn: string;
  interpretationFa: string;
  interpretationEn: string;
}

export interface Ch02DampingRegimeCard {
  id: 'underdamped' | 'critical' | 'overdamped';
  conditionTex: string;
  titleFa: string;
  titleEn: string;
  physicsFa: string;
  physicsEn: string;
  responseTex: string;
  comparisonFa: string;
  comparisonEn: string;
  structuralAppFa: string;
  structuralAppEn: string;
}

export interface Ch02AnimationStoryboard {
  id: 'undamped' | 'mass_stiffness' | 'three_regimes' | 'energy' | 'coulomb_vs_viscous';
  index: number;
  titleFa: string;
  titleEn: string;
  durationFa: string;
  durationEn: string;
  learningObjectiveFa: string;
  learningObjectiveEn: string;
  initialViewFa: string;
  initialViewEn: string;
  eventSequenceFa: readonly string[];
  eventSequenceEn: readonly string[];
  structuralMotionFa: string;
  structuralMotionEn: string;
  synchronizedChartsFa: string;
  synchronizedChartsEn: string;
  narrationFa: string;
  narrationEn: string;
  keyScienceHighlightsFa: readonly string[];
  keyScienceHighlightsEn: readonly string[];
  keyframes: readonly {
    timeLabel: string;
    descFa: string;
    descEn: string;
  }[];
}

export interface Ch02DiagramSpec {
  id:
    | 'building_to_sdof'
    | 'fbd_forces'
    | 'equilibrium_initial'
    | 'three_regimes_plot'
    | 'kinematics_phase'
    | 'energy_cycle'
    | 'coulomb_vs_viscous_envelope';
  figureNum: string;
  titleFa: string;
  titleEn: string;
  explanationFa: string;
  explanationEn: string;
  componentsFa: readonly string[];
  componentsEn: readonly string[];
  learningGoalFa: string;
  learningGoalEn: string;
}

export interface Ch02ReferenceTable {
  id: string;
  tableNumberFa: string;
  tableNumberEn: string;
  titleFa: string;
  titleEn: string;
  headersFa: readonly string[];
  headersEn: readonly string[];
  rows: readonly {
    cellsFa: readonly string[];
    cellsEn: readonly string[];
  }[];
}

export interface Ch02SeismicBridgeItem {
  id: string;
  questionFa: string;
  questionEn: string;
  explanationFa: string;
  explanationEn: string;
  keyRelationTex: string;
}

export interface Ch02MisconceptionItem {
  id: string;
  index: number;
  topicFa: string;
  topicEn: string;
  misconceptionFa: string;
  misconceptionEn: string;
  correctionFa: string;
  correctionEn: string;
  miniExampleFa: string;
  miniExampleEn: string;
}

export interface Ch02FormulaSheetGroup {
  id: string;
  titleFa: string;
  titleEn: string;
  items: readonly {
    nameFa: string;
    nameEn: string;
    tex: string;
    noteFa: string;
    noteEn: string;
  }[];
}

export interface Ch02AssessmentProblem {
  id: string;
  kind: 'conceptual' | 'computational';
  code: string;
  promptFa: string;
  promptEn: string;
  solutionSummaryFa: string;
  solutionSummaryEn: string;
  solutionSteps?: readonly {
    labelFa: string;
    labelEn: string;
    tex: string;
  }[];
  finalAnswerFa?: string;
  finalAnswerEn?: string;
}

export const CH02_EDITION_PROVENANCE: Ch02EditionNote = {
  editionLabelFa: 'مرجع اصلی: دینامیک سازه‌ها — آنیل ک. چوپرا (ویرایش چهارم ۲۰۱۲ و ویرایش پنجم ۲۰۱۷)',
  editionLabelEn: 'Primary Reference: Dynamics of Structures — Anil K. Chopra (4th Ed. 2012 & 5th Ed. 2017)',
  scopeFa:
    'فصل دوم با عنوان Free Vibration شامل چهار زیربخش اصلی است: بخش 2.1 ارتعاش آزاد بدون میرایی (Undamped Free Vibration)، بخش 2.2 ارتعاش آزاد با میرایی ویسکوز (Viscously Damped Free Vibration)، بخش 2.3 انرژی در ارتعاش آزاد (Energy in Free Vibration) و بخش 2.4 ارتعاش آزاد با میرایی اصطکاکی کولنی (Coulomb-Damped Free Vibration).',
  scopeEn:
    'Chapter 2 (Free Vibration) comprises four core sections: Sec. 2.1 Undamped Free Vibration, Sec. 2.2 Viscously Damped Free Vibration, Sec. 2.3 Energy in Free Vibration, and Sec. 2.4 Coulomb-Damped Free Vibration.',
  differencesFa:
    'ساختار تئوری و معادلات حاکم میان ویرایش‌های سوم، چهارم و پنجم یکسان است؛ در ویرایش چهارم و پنجم (به‌ویژه نسخه SI)، مثال‌های آزمایش کشش و رهاسازی (Pull-back Test) ساختمان‌های واقعی و واحدهای متریک بازبینی شده‌اند و در ویرایش پنجم تفکیک دقیق‌تر میان میرایی معادل خطی و میرایی واقعی سازه‌ها برجسته‌تر شده است.',
  differencesEn:
    'Core derivations remain consistent across 3rd, 4th, and 5th editions; 4th/5th editions refine SI-unit numerical illustrations, field pull-back decay examples, and clearer physical caveats on equivalent viscous damping.',
};

export const CH02_ACADEMIC_REFERENCES: readonly {
  citation: string;
  roleFa: string;
  roleEn: string;
}[] = [
  {
    citation: 'Chopra, A. K. (2012 / 2017). Dynamics of Structures: Theory and Applications to Earthquake Engineering (4th & 5th eds.), Pearson, Chapter 2.',
    roleFa: 'منبع اصلی ساختار فصل، نمادگذاری ($u, \\omega_n, T_n, \\zeta, \\omega_D, \\delta, u_F$) و کاربردهای مهندسی زلزله',
    roleEn: 'Primary authority for chapter architecture, notation, and earthquake engineering interpretation.',
  },
  {
    citation: 'Inman, D. J. (2014). Engineering Vibration (4th ed.), Pearson, Chapter 1.',
    roleFa: 'تکمیل تحلیل ریشه‌های معادله مشخصه، پایداری انرژی و تفسیر دقیق شرایط اولیه',
    roleEn: 'Supplemental rigor on characteristic roots, phase portraits, and initial-condition sensitivity.',
  },
  {
    citation: 'Rao, S. S. (2017). Mechanical Vibrations (6th ed.), Pearson, Chapter 2.',
    roleFa: 'تکمیل استخراج گام‌به‌گام میرایی کولنی، ناحیه توقف (Dead Zone) و تحلیل اتلاف انرژی در یک چرخه',
    roleEn: 'Supplemental analysis of piecewise Coulomb friction, dead-zone stopping, and cycle energy loss.',
  },
  {
    citation: 'Thomson, W. T., & Dahleh, M. D. (1998). Theory of Vibration with Applications (5th ed.), Prentice Hall, Chapter 2.',
    roleFa: 'تکمیل نمودارهای برداری فاز (Phasor) میان جابه‌جایی، سرعت و شتاب',
    roleEn: 'Supplemental phase-quadrature kinematics and harmonic vector representations.',
  },
  {
    citation: 'UC Berkeley CE 225 (Dynamics of Structures) & MIT OCW 1.050 / 1.571 Structural Dynamics Lecture Notes.',
    roleFa: 'چارچوب آزمایش‌های شناسایی دینامیکی سازه‌ها و پیوند ارتعاش آزاد با رفتار واقعی ساختمان‌ها',
    roleEn: 'University course perspectives on system identification and structural free-decay testing.',
  },
];

export const CH02_PART1_CONCEPTS: readonly {
  id: string;
  tier: ContentTier;
  titleFa: string;
  titleEn: string;
  bodyFa: string;
  bodyEn: string;
}[] = [
  {
    id: 'p1_def',
    tier: 'core_chopra',
    titleFa: 'تعریف ارتعاش آزاد (Free Vibration) و تفاوت آن با ارتعاش اجباری',
    titleEn: 'Free Vibration vs. Forced Vibration',
    bodyFa:
      'هنگامی که یک سازه در لحظه $t = 0$ از موقعیت تعادل خود به اندازه $u(0)$ جابه‌جا شود یا سرعت اولیه‌ای برابر $\\dot{u}(0)$ دریافت کند و سپس بدون اعمال هیچ نیروی خارجی ادامه‌داری ($p(t) = 0$) رها شود، حرکت نوسانی ایجادشده «ارتعاش آزاد» نامیده می‌شود. در مقابل، در «ارتعاش اجباری» (Forced Vibration) یک بار خارجی زمان‌متغیر مانند باد، ماشین دوار یا شتاب زمین پیوسته به سازه انرژی تزریق می‌کند. اهمیت بنیادی ارتعاش آزاد در آن است که «شناسنامه ذاتی سازه» یعنی بسامد طبیعی ($\\omega_n$) و نسبت میرایی ($\\zeta$) را بدون تداخل بار خارجی آشکار می‌کند.',
    bodyEn:
      'Free vibration occurs when a structure is disturbed from equilibrium by an initial displacement $u(0)$ and/or initial velocity $\\dot{u}(0)$ and then left to oscillate with zero sustained external forcing ($p(t)=0$). Forced vibration involves continuous external excitation. Studying free vibration reveals the structure’s intrinsic dynamic fingerprint: natural frequency $\\omega_n$ and damping ratio $\\zeta$.',
  },
  {
    id: 'p1_eq',
    tier: 'core_chopra',
    titleFa: 'تعادل استاتیکی در برابر موقعیت تعادل دینامیکی',
    titleEn: 'Static Equilibrium vs. Dynamic Equilibrium Position',
    bodyFa:
      'در یک سازه خطی الاستیک، وزن ثابت جرم ($W = mg$) در حالت سکون تغییرمکان استاتیکی $\\Delta_{\\text{st}} = mg/k$ ایجاد می‌کند؛ در این نقطه نیروی فنر دقیقاً وزن را خنثی می‌سازد ($k\\Delta_{\\text{st}} = mg$). اگر مختصه جابه‌جایی دینامیکی $u(t)$ را دقیقاً از همین موقعیت تعادل استاتیکی اندازه بگیریم، نیروی وزن در معادله حرکت عمودی حذف می‌شود (برای قاب‌های افقی نیز وزن عمودی بر حرکت افقی عمود است، مگر در اثر مرتبه دوم $P\\text{–}\\Delta$). بنابراین نوسان آزاد حول موقعیت تعادل استاتیکی رخ می‌دهد که در آن نیروی خالص بازگرداننده صفر است.',
    bodyEn:
      'In a linear elastic system, gravity produces a static deflection $\\Delta_{\\text{st}} = mg/k$ where static spring force balances weight. Measuring dynamic displacement $u(t)$ from this static equilibrium cancels gravity identically from the linear equation of motion, making the static equilibrium point the neutral center of free oscillation.',
  },
  {
    id: 'p1_mkc',
    tier: 'core_chopra',
    titleFa: 'نقش سه‌گانه جرم ($m$)، سختی ($k$) و میرایی ($c$)',
    titleEn: 'Triad of Mass ($m$), Stiffness ($k$), and Damping ($c$)',
    bodyFa:
      'سه خاصیت فیزیکی سرنوشت هر سازه مرتعش را رقم می‌زنند: «سختی» ($k$) نقش نیروی بازگرداننده را دارد و می‌خواهد سازه را به تعادل برگرداند؛ «جرم» ($m$) حامل اینرسی است و اجازه نمی‌دهد سازه در مرکز تعادل متوقف شود، بلکه از آن عبور می‌کند؛ و «میرایی» ($c$) تنها عنصر تلف‌کننده انرژی است که بتدریج دامنه حرکت را کاهش می‌دهد تا سازه به آرامش برسد. بدون سختی، بازگشتی نیست؛ بدون جرم، نوسانی شکل نمی‌گیرد؛ و بدون میرایی، ارتعاش تا ابد ادامه می‌یابد.',
    bodyEn:
      'Three physical properties govern oscillation: stiffness ($k$) restores the structure toward equilibrium, mass ($m$) carries momentum past equilibrium to sustain oscillation, and damping ($c$) irreversibly drains mechanical energy into heat until motion subsides.',
  },
  {
    id: 'p1_energy_why',
    tier: 'supplementary',
    titleFa: 'چرا سازه بدون نیروی خارجی به نوسان ادامه می‌دهد؟ (انرژی اولیه و پیوند با زلزله)',
    titleEn: 'Why Oscillation Persists Without External Force & Post-Earthquake Ring-Down',
    bodyFa:
      'جابه‌جایی اولیه $u(0)$ به شکل انرژی پتانسیل کرنشی ($\\frac{1}{2}ku(0)^2$) در ستون‌ها و سرعت اولیه $\\dot{u}(0)$ به شکل انرژی جنبشی ($\\frac{1}{2}m\\dot{u}(0)^2$) در جرم ذخیره می‌شود. پس از رهاسازی، این انرژی محبوس دائماً میان ستون‌ها و جرم دست‌به‌دست می‌شود. در ساختمان‌های واقعی نیز درست پس از پایان پالس اصلی زلزله (یا پس از یک تندباد ناگهانی)، سازه به‌مدت چند ثانیه تا ده‌ها ثانیه در حالت «ارتعاش آزاد پسازلزله» (Post-Earthquake Ring-Down) با زمان تناوب طبیعی خود می‌لرزد تا میرایی سازه این انرژی باقی‌مانده را مستهلک کند.',
    bodyEn:
      'Initial displacement stores elastic strain energy $\\frac{1}{2}ku(0)^2$ and initial velocity stores kinetic energy $\\frac{1}{2}m\\dot{u}(0)^2$. Once released, this trapped energy cycles continuously between columns and mass. Real buildings exhibit this exact phenomenon during post-earthquake ring-down once strong ground shaking ceases.',
  },
];

export const CH02_DERIVATIONS: readonly Ch02DerivationBlock[] = [
  {
    id: 'deriv_undamped',
    tier: 'core_chopra',
    titleFa: 'استخراج معادله حرکت و پاسخ ارتعاش آزاد نامیرا (بخش 2.1 چوپرا)',
    titleEn: 'Derivation of Undamped Free Vibration Equation & Solution (Chopra Sec. 2.1)',
    physicalConceptFa:
      'در یک قاب یک‌طبقه ایده‌آل‌شده بدون میرایی و بدون بار خارجی، هنگامی که دال سقف به اندازه $u$ به سمت راست جابه‌جا می‌شود، ستون‌ها نیروی بازگرداننده الاستیک $f_S = ku$ را به سمت چپ وارد می‌کنند. این نیروی بازگرداننده تنها نیروی افقی وارد بر جرم است و شتابی در خلاف جهت جابه‌جایی ایجاد می‌کند.',
    physicalConceptEn:
      'In an idealized undamped portal frame with zero external load, displacing the roof slab right by $u$ mobilizes a leftward elastic restoring force $f_S = ku$, producing an acceleration opposing displacement.',
    assumptionsFa: [
      'دال سقف کاملاً صلب است و تمام جرم سازه ($m$) در تراز بام متمرکز فرض می‌شود.',
      'ستون‌ها بدون جرم، دارای رفتار خطی الاستیک (قانون هوک $f_S = ku$) و تغییرشکل‌های کوچک هستند.',
      'میرایی صفر ($c = 0$) و نیروی خارجی صفر ($p(t) = 0$) در نظر گرفته می‌شود.',
    ],
    assumptionsEn: [
      'Roof slab is axially/flexurally rigid and carries the entire lumped mass $m$.',
      'Columns are massless, linearly elastic ($f_S = ku$), and undergo small displacements.',
      'Damping is neglected ($c = 0$) and external forcing is absent ($p(t) = 0$).',
    ],
    governingTex: 'm\\ddot{u}(t) + ku(t) = 0 \\quad \\Longleftrightarrow \\quad \\ddot{u}(t) + \\omega_n^2 u(t) = 0',
    steps: [
      {
        labelFa: 'گام ۱ — قانون دوم نیوتن روی دیاگرام آزاد جرم $m$:',
        labelEn: 'Step 1 — Newton’s second law on the free body of mass $m$:',
        tex: '\\sum F_x = m\\ddot{u} \\implies -ku = m\\ddot{u} \\implies m\\ddot{u} + ku = 0',
      },
      {
        labelFa: 'گام ۲ — تعریف فرکانس زاویه‌ای طبیعی $\\omega_n$ و تشکیل معادله مشخصه با فرض $u(t) = e^{st}$:',
        labelEn: 'Step 2 — Define natural angular frequency $\\omega_n$ and form characteristic equation via $u(t)=e^{st}$:',
        tex: '\\omega_n = \\sqrt{\\frac{k}{m}},\\qquad s^2 + \\omega_n^2 = 0 \\implies s_{1,2} = \\pm i\\omega_n',
      },
      {
        labelFa: 'گام ۳ — تبدیل حل نمایی مختلط به فرم مثلثاتی حقیقی (فرمول اویلر) و اعمال شرایط اولیه $u(0)$ و $\\dot{u}(0)$:',
        labelEn: 'Step 3 — Convert complex exponentials via Euler’s identity and apply $u(0), \\dot{u}(0)$:',
        tex: 'u(t) = A\\cos(\\omega_n t) + B\\sin(\\omega_n t) \\implies A = u(0),\\quad B = \\frac{\\dot{u}(0)}{\\omega_n}',
      },
      {
        labelFa: 'گام ۴ — بازنویسی به فرم دامنه و زاویه فاز (حرکت هارمونیک ساده — SHM) و مشتق‌گیری برای سرعت و شتاب:',
        labelEn: 'Step 4 — Express in amplitude–phase SHM form and differentiate for velocity & acceleration:',
        tex: 'u_o = \\sqrt{[u(0)]^2 + \\left(\\frac{\\dot{u}(0)}{\\omega_n}\\right)^2},\\quad \\phi = \\operatorname{atan2}\\!\\left(\\frac{\\dot{u}(0)}{\\omega_n},\\; u(0)\\right)',
      },
    ],
    finalResultTex:
      'u(t) = u(0)\\cos(\\omega_n t) + \\frac{\\dot{u}(0)}{\\omega_n}\\sin(\\omega_n t) = u_o\\cos(\\omega_n t - \\phi),\\qquad T_n = \\frac{2\\pi}{\\omega_n} = 2\\pi\\sqrt{\\frac{m}{k}},\\quad f_n = \\frac{1}{T_n}',
    parameters: [
      { symbolTex: 'm', meaningFa: 'جرم متمرکز مؤثر سازه', meaningEn: 'Effective lumped mass', unit: 'kg (یا t)' },
      { symbolTex: 'k', meaningFa: 'سختی جانبی معادل سیستم', meaningEn: 'Equivalent lateral stiffness', unit: 'N/m (یا kN/m)' },
      { symbolTex: '\\omega_n', meaningFa: 'فرکانس زاویه‌ای طبیعی', meaningEn: 'Natural circular frequency', unit: 'rad/s' },
      { symbolTex: 'f_n', meaningFa: 'فرکانس چرخه‌ای طبیعی', meaningEn: 'Natural cyclic frequency', unit: 'Hz (1/s)' },
      { symbolTex: 'T_n', meaningFa: 'دوره تناوب طبیعی', meaningEn: 'Natural period', unit: 's' },
      { symbolTex: 'u_o,\\; \\phi', meaningFa: 'دامنه ارتعاش و زاویه فاز', meaningEn: 'Oscillation amplitude & phase angle', unit: 'm · rad' },
    ],
    limitationsFa:
      'تنها برای رفتار خطی الاستیک، جابه‌جایی‌های کوچک و زمانی که میرایی صرف‌نظرپذیر باشد معتبر است؛ پیش‌بینی تداوم ابدی دامنه در دنیای واقعی به‌دلیل وجود میرایی رخ نمی‌دهد.',
    limitationsEn:
      'Valid strictly for linear-elastic small displacements with negligible damping; perpetual constant amplitude does not occur in real structures.',
  },
  {
    id: 'deriv_viscous',
    tier: 'core_chopra',
    titleFa: 'استخراج معادله حرکت، میرایی بحرانی، نسبت میرایی و کاهش لگاریتمی (بخش 2.2 چوپرا)',
    titleEn: 'Viscously Damped Free Vibration, Critical Damping & Logarithmic Decrement (Chopra Sec. 2.2)',
    physicalConceptFa:
      'در سازه‌های واقعی، اتلاف انرژی ناشی از اصطکاک در اتصالات، ریزترک‌های بتن، میانقاب‌ها و هیسترزیس مصالح با یک «میراگر ویسکوز معادل» مدل می‌شود که نیروی مقاومتی متناسب با سرعت و در خلاف جهت آن ($f_D = c\\dot{u}$) اعمال می‌کند.',
    physicalConceptEn:
      'Real structural energy loss (microcracking, joint slip, nonstructural partitions, material hysteresis) is modeled via an equivalent viscous dashpot resisting motion proportionally to velocity: $f_D = c\\dot{u}$.',
    assumptionsFa: [
      'نیروی میرایی خطی و صرفاً تابع سرعت لحظه‌ای ($f_D = c\\dot{u}$) با ضریب ثابت $c > 0$ است.',
      'سختی $k$ و جرم $m$ ثابت و مستقل از دامنه حرکت هستند.',
      'نیروی خارجی پس از $t = 0$ برابر صفر است.',
    ],
    assumptionsEn: [
      'Damping force is linear and purely velocity-proportional ($f_D = c\\dot{u}$) with constant $c > 0$.',
      'Mass $m$ and stiffness $k$ remain constant and amplitude-independent.',
      'No external load acts for $t > 0$.',
    ],
    governingTex:
      'm\\ddot{u} + c\\dot{u} + ku = 0 \\quad \\Longleftrightarrow \\quad \\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = 0',
    steps: [
      {
        labelFa: 'گام ۱ — تقسیم بر $m$ و تعریف میرایی بحرانی $c_{\\text{cr}}$ و نسبت میرایی بی‌بعد $\\zeta$:',
        labelEn: 'Step 1 — Divide by $m$ and define critical damping $c_{\\text{cr}}$ and damping ratio $\\zeta$:',
        tex: 'c_{\\text{cr}} = 2m\\omega_n = 2\\sqrt{km},\\qquad \\zeta = \\frac{c}{c_{\\text{cr}}} = \\frac{c}{2m\\omega_n} \\implies \\frac{c}{m} = 2\\zeta\\omega_n',
      },
      {
        labelFa: 'گام ۲ — حل معادله مشخصه $s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = 0$ برای تفکیک سه رژیم رفتاری:',
        labelEn: 'Step 2 — Solve characteristic equation $s^2 + 2\\zeta\\omega_n s + \\omega_n^2 = 0$:',
        tex: 's_{1,2} = \\omega_n\\left(-\\zeta \\pm \\sqrt{\\zeta^2 - 1}\\right)',
      },
      {
        labelFa: 'گام ۳ — در حالت زیربحرانی ($\\zeta < 1$)، تعریف فرکانس طبیعی میرا $\\omega_D$ و استخراج پاسخ زمانی:',
        labelEn: 'Step 3 — For underdamped systems ($\\zeta < 1$), define damped frequency $\\omega_D$ and response:',
        tex: '\\omega_D = \\omega_n\\sqrt{1 - \\zeta^2},\\qquad u(t) = e^{-\\zeta\\omega_n t}\\!\\left[u(0)\\cos(\\omega_D t) + \\frac{\\dot{u}(0) + \\zeta\\omega_n u(0)}{\\omega_D}\\sin(\\omega_D t)\\right]',
      },
      {
        labelFa: 'گام ۴ — استخراج کاهش لگاریتمی $\\delta$ از نسبت دو قله با فاصله $j$ چرخه کامل ($t_{i+j} - t_i = jT_D$):',
        labelEn: 'Step 4 — Derive logarithmic decrement $\\delta$ across $j$ complete cycles ($jT_D$):',
        tex: '\\frac{u_i}{u_{i+j}} = e^{\\zeta\\omega_n j T_D} = e^{\\frac{2\\pi\\zeta j}{\\sqrt{1-\\zeta^2}}} \\implies \\delta = \\frac{1}{j}\\ln\\!\\left(\\frac{u_i}{u_{i+j}}\\right) = \\frac{2\\pi\\zeta}{\\sqrt{1-\\zeta^2}}',
      },
    ],
    finalResultTex:
      '\\zeta = \\frac{\\delta}{\\sqrt{4\\pi^2 + \\delta^2}} \\approx \\frac{\\delta}{2\\pi}\\;(\\zeta < 0.20),\\qquad T_D = \\frac{T_n}{\\sqrt{1-\\zeta^2}}',
    parameters: [
      { symbolTex: 'c', meaningFa: 'ضریب میرایی ویسکوز', meaningEn: 'Viscous damping coefficient', unit: 'N·s/m' },
      { symbolTex: 'c_{\\text{cr}}', meaningFa: 'ضریب میرایی بحرانی', meaningEn: 'Critical damping coefficient', unit: 'N·s/m' },
      { symbolTex: '\\zeta', meaningFa: 'نسبت میرایی (بی‌بعد)', meaningEn: 'Damping ratio (dimensionless)', unit: '— (یا %)' },
      { symbolTex: '\\omega_D,\\; T_D', meaningFa: 'فرکانس و دوره تناوب طبیعی میرا', meaningEn: 'Damped frequency & damped period', unit: 'rad/s · s' },
      { symbolTex: '\\delta', meaningFa: 'کاهش لگاریتمی در هر چرخه', meaningEn: 'Logarithmic decrement per cycle', unit: '—' },
    ],
    limitationsFa:
      'میرایی ویسکوز یک مدل ریاضی معادل و بسیار کارآمد برای سازه‌های خطی است؛ در دامنه‌های بزرگ غیرخطی (تسلیم آرماتور یا کمانش مهاربند) اتلاف انرژی هیسترتیک جایگزین اصلی می‌شود و تقریب $\\zeta \\approx \\delta/(2\\pi)$ برای $\\zeta > 0.20$ خطای بیش از ۲٪ دارد.',
    limitationsEn:
      'Equivalent viscous damping is idealized; at large inelastic drifts hysteretic energy dissipation dominates, and $\\zeta \\approx \\delta/(2\\pi)$ loses accuracy above $\\zeta \\approx 0.20$.',
  },
  {
    id: 'deriv_energy',
    tier: 'core_chopra',
    titleFa: 'تحلیل موازنه و نرخ اتلاف انرژی در ارتعاش آزاد (بخش 2.3 چوپرا)',
    titleEn: 'Mechanical Energy Conservation & Viscous Dissipation Rate (Chopra Sec. 2.3)',
    physicalConceptFa:
      'هر گام از نوسان آزاد یک چرخه مبادله انرژی است: در بیشینه جابه‌جایی سرعت صفر و کل انرژی در فنر ذخیره است؛ هنگام عبور از نقطه تعادل، فنر بی‌کشش و کل انرژی به حرکت جرم منتقل شده است. حضور میراگر در هر لحظه که سرعت غیرصفر باشد، بخشی از این انرژی را به‌صورت برگشت‌ناپذیر به گرما تبدیل می‌کند.',
    physicalConceptEn:
      'Every oscillation cycle exchanges strain energy (peaks) and kinetic energy (equilibrium crossings). Whenever velocity is nonzero, the viscous dashpot irreversibly converts mechanical power into heat.',
    assumptionsFa: [
      'انرژی پتانسیل الاستیک نسبت به موقعیت تعادل استاتیکی ($u = 0$) سنجیده می‌شود.',
      'سیستم بدون بار خارجی ($p(t) = 0$) و با پارامترهای خطی $m, k, c$ است.',
    ],
    assumptionsEn: [
      'Elastic strain energy is measured from static equilibrium ($u = 0$).',
      'Zero external forcing ($p(t)=0$) with constant linear $m, k, c$.',
    ],
    governingTex:
      'E_K(t) = \\frac{1}{2}m\\dot{u}^2,\\qquad E_S(t) = \\frac{1}{2}ku^2,\\qquad E_M(t) = E_K(t) + E_S(t)',
    steps: [
      {
        labelFa: 'گام ۱ — ضرب طرفین معادله حرکت در سرعت $\\dot{u}(t)$ برای دستیابی به معادله توان:',
        labelEn: 'Step 1 — Multiply equation of motion by velocity $\\dot{u}(t)$ to obtain power balance:',
        tex: 'm\\dot{u}\\ddot{u} + c\\dot{u}^2 + ku\\dot{u} = 0 \\implies \\frac{d}{dt}\\!\\left(\\frac{1}{2}m\\dot{u}^2 + \\frac{1}{2}ku^2\\right) = -c\\dot{u}^2',
      },
      {
        labelFa: 'گام ۲ — حالت نامیرا ($c = 0$): پایستگی کامل انرژی مکانیکی کل در تمامی لحظات:',
        labelEn: 'Step 2 — Undamped case ($c = 0$): exact conservation of total mechanical energy:',
        tex: '\\frac{dE_M}{dt} = 0 \\implies E_K(t) + E_S(t) = E_0 = \\frac{1}{2}m\\dot{u}(0)^2 + \\frac{1}{2}ku(0)^2 = \\frac{1}{2}k u_o^2',
      },
      {
        labelFa: 'گام ۳ — حالت میرا ($c > 0$): انرژی تلف‌شده تجمعی و نسبت افت انرژی در یک چرخه کامل:',
        labelEn: 'Step 3 — Damped case ($c > 0$): cumulative dissipated energy & per-cycle energy loss ratio:',
        tex: 'E_D(t) = \\int_0^t c\\dot{u}(\\tau)^2\\,d\\tau = E_0 - E_M(t),\\qquad \\frac{\\Delta E_{\\text{cycle}}}{E_i} = 1 - e^{-2\\delta} \\approx 4\\pi\\zeta',
      },
    ],
    finalResultTex:
      '\\frac{dE_M}{dt} = -c\\dot{u}^2 \\le 0,\\qquad E_K(t) + E_S(t) + E_D(t) = E_0 = \\text{const.}',
    parameters: [
      { symbolTex: 'E_K(t)', meaningFa: 'انرژی جنبشی لحظه‌ای جرم', meaningEn: 'Instantaneous kinetic energy', unit: 'J (N·m)' },
      { symbolTex: 'E_S(t)', meaningFa: 'انرژی پتانسیل کرنشی فنر/ستون‌ها', meaningEn: 'Elastic strain potential energy', unit: 'J (N·m)' },
      { symbolTex: 'E_D(t)', meaningFa: 'انرژی کل مستهلک‌شده توسط میراگر تا لحظه $t$', meaningEn: 'Cumulative dissipated energy up to time $t$', unit: 'J (N·m)' },
      { symbolTex: 'P_D = c\\dot{u}^2', meaningFa: 'توان لحظه‌ای اتلاف انرژی', meaningEn: 'Instantaneous viscous dissipation power', unit: 'W (J/s)' },
    ],
    limitationsFa:
      'تقریب خطی $\\Delta E / E_i \\approx 4\\pi\\zeta$ برای میرایی‌های کوچک سازه‌ای ($\\zeta \\le 0.10$) دقیق است؛ برای میرایی‌های بزرگ باید از رابطه دقیق $1 - e^{-2\\delta}$ استفاده شود.',
    limitationsEn:
      'The linear approximation $\\Delta E / E_i \\approx 4\\pi\\zeta$ holds closely for $\\zeta \\le 0.10$; larger damping requires the exact $1 - e^{-2\\delta}$.',
  },
  {
    id: 'deriv_coulomb',
    tier: 'core_chopra',
    titleFa: 'حل تکه‌به‌تکه ارتعاش آزاد با میرایی اصطکاکی کولنی (بخش 2.4 چوپرا)',
    titleEn: 'Piecewise Exact Solution of Coulomb-Damped Free Vibration (Chopra Sec. 2.4)',
    physicalConceptFa:
      'هنگامی که جرم روی سطح خشکی با ضریب اصطکاک $\\mu_f$ می‌لغزد (یا سازه مجهز به میراگر اصطکاکی یا جداساز لغزشی است)، نیروی اصطکاک مقدار ثابتی برابر $F = \\mu_f N$ دارد و جهت آن صرفاً با تغییر علامت سرعت عوض می‌شود. این ناپیوستگی علامت، معادله را «غیرخطی تکه‌به‌تکه خطی» می‌سازد.',
    physicalConceptEn:
      'When a mass slides across a dry surface (or engages friction dampers / FPS isolators), dry friction maintains a constant magnitude $F = \\mu_f N$ opposing the velocity direction, yielding a piecewise-linear governing ODE.',
    assumptionsFa: [
      'ضریب اصطکاک جنبشی و ایستا برابر ($\\mu_k \\approx \\mu_s = \\mu_f$) و نیروی عمودی $N = mg$ ثابت فرض می‌شود.',
      'سیستم از جابه‌جایی اولیه $u(0) = u_0 > u_F$ و سرعت اولیه صفر ($\\dot{u}(0) = 0$) رها می‌شود.',
      'میرایی ویسکوز برابر صفر ($c = 0$) و فنر خطی الاستیک ($k$) است.',
    ],
    assumptionsEn: [
      'Static and kinetic friction coefficients are equal ($\\mu_f$) with constant normal force $N = mg$.',
      'System is released from rest ($\\dot{u}(0) = 0$) at $u(0) = u_0 > u_F$.',
      'Viscous damping is zero ($c = 0$) and spring stiffness $k$ is linear.',
    ],
    governingTex: 'm\\ddot{u} + ku + F\\operatorname{sgn}(\\dot{u}) = 0,\\qquad F = \\mu_f N,\\quad u_F = \\frac{F}{k}',
    steps: [
      {
        labelFa: 'گام ۱ — نیم‌چرخه اول ($0 \\le t \\le T_n/2$، حرکت به چپ $\\dot{u} < 0$، نیروی اصطکاک به راست $+F$):',
        labelEn: 'Step 1 — First half-cycle ($0 \\le t \\le T_n/2$, moving left $\\dot{u}<0$, friction $+F$):',
        tex: 'm\\ddot{u} + ku = +F \\implies u(t) = (u_0 - u_F)\\cos(\\omega_n t) + u_F \\implies u\\!\\left(\\frac{T_n}{2}\\right) = -(u_0 - 2u_F)',
      },
      {
        labelFa: 'گام ۲ — نیم‌چرخه دوم ($T_n/2 \\le t \\le T_n$، حرکت به راست $\\dot{u} > 0$، نیروی اصطکاک به چپ $-F$):',
        labelEn: 'Step 2 — Second half-cycle ($T_n/2 \\le t \\le T_n$, moving right $\\dot{u}>0$, friction $-F$):',
        tex: 'm\\ddot{u} + ku = -F \\implies u(t) = (u_0 - 3u_F)\\cos(\\omega_n t) - u_F \\implies u(T_n) = +(u_0 - 4u_F)',
      },
      {
        labelFa: 'گام ۳ — تعمیم به نیم‌چرخه $n$-ام و قانون کاهش خطی دامنه با حفظ دقیق دوره تناوب $T_n$:',
        labelEn: 'Step 3 — General $n$-th half-cycle formula showing constant period $T_n$ and linear decay:',
        tex: 'u(t) = \\bigl[u_0 - (2n-1)u_F\\bigr]\\cos(\\omega_n t) + (-1)^{n-1}u_F,\\qquad \\Delta u_{\\text{cycle}} = 4u_F,\\qquad T = T_n',
      },
      {
        labelFa: 'گام ۴ — شرط توقف کامل در نقطه بازگشت (ناحیه مرده $|u| \\le u_F$) و اتلاف انرژی اصطکاکی:',
        labelEn: 'Step 4 — Permanent dead-stop criterion ($|u| \\le u_F$) and frictional work loss:',
        tex: '|ku_{\\text{peak}}| \\le F \\iff |u_{\\text{peak}}| \\le u_F,\\qquad N_{\\text{half}} = \\left\\lceil \\frac{u_0 - u_F}{2u_F} \\right\\rceil,\\qquad \\Delta E_{\\text{half},n} = F\\cdot d_n',
      },
    ],
    finalResultTex:
      'u_{i+1} = u_i - 4u_F,\\qquad u_{\\text{env}}(t) = u_0 - \\frac{4u_F}{T_n}t,\\qquad t_{\\text{stop}} = N_{\\text{half}}\\frac{T_n}{2},\\qquad |u_{\\text{stop}}| \\le u_F',
    parameters: [
      { symbolTex: 'F = \\mu_f N', meaningFa: 'نیروی اصطکاک خشک ثابت', meaningEn: 'Constant dry friction force', unit: 'N' },
      { symbolTex: '\\mu_f', meaningFa: 'ضریب اصطکاک خشک بین سطوح تماس', meaningEn: 'Coefficient of dry friction', unit: '—' },
      { symbolTex: 'u_F = F/k', meaningFa: 'تغییرمکان معادل اصطکاک (نیم‌عرض ناحیه توقف)', meaningEn: 'Friction displacement offset (dead-zone half-width)', unit: 'm' },
      { symbolTex: '4u_F', meaningFa: 'کاهش ثابت خطی دامنه در هر چرخه کامل', meaningEn: 'Constant linear amplitude drop per full cycle', unit: 'm' },
      { symbolTex: 'N_{\\text{half}},\\; t_{\\text{stop}}', meaningFa: 'تعداد نیم‌چرخه‌های حرکت و زمان توقف کامل', meaningEn: 'Number of active half-cycles & stopping time', unit: '— · s' },
    ],
    limitationsFa:
      'در واقعیت $\\mu_s > \\mu_k$ است که می‌تواند توقف را اندکی زودتر از حد $u_F = \\mu_k N/k$ رقم بزند؛ همچنین در حضور هم‌زمان اصطکاک خشک و میرایی ویسکوز، حل بسته نیازمند ترکیب پوش خطی و نمایی یا انتگرال‌گیری عددی است.',
    limitationsEn:
      'Real surfaces typically have $\\mu_s > \\mu_k$, causing slightly earlier stick-stop; combined viscous + Coulomb damping requires hybrid analytical or step-by-step numerical integration.',
  },
];

export const CH02_DAMPING_REGIME_CARDS: readonly Ch02DampingRegimeCard[] = [
  {
    id: 'underdamped',
    conditionTex: '0 < \\zeta < 1 \\quad (c < c_{\\text{cr}})',
    titleFa: 'الف) سیستم زیربحرانی (Underdamped System)',
    titleEn: 'A) Underdamped System ($0 < \\zeta < 1$)',
    physicsFa:
      'نیروی میرایی آن‌قدر بزرگ نیست که جلوی نوسان را بگیرد؛ بنابراین سازه حول موقعیت تعادل رفت‌وبرگشت می‌کند اما دامنه هر چرخه به‌صورت نمایی ($e^{-\\zeta\\omega_n t}$) کاهش می‌یابد. ریشه‌های معادله مشخصه مختلط مزدوج هستند و دوره تناوب اندکی از $T_n$ بزرگ‌تر می‌شود.',
    physicsEn:
      'Damping is insufficient to suppress oscillation: the system oscillates back and forth around equilibrium while its amplitude decays exponentially ($e^{-\\zeta\\omega_n t}$) at damped frequency $\\omega_D$.',
    responseTex:
      'u(t) = e^{-\\zeta\\omega_n t}\\!\\left[u(0)\\cos(\\omega_D t) + \\frac{\\dot{u}(0) + \\zeta\\omega_n u(0)}{\\omega_D}\\sin(\\omega_D t)\\right],\\quad \\omega_D = \\omega_n\\sqrt{1-\\zeta^2}',
    comparisonFa:
      'تنها رژیم نوسانی میان سه حالت میرایی است؛ برخلاف دو حالت دیگر، پیوسته از محور تعادل ($u = 0$) عبور می‌کند و به صورت مجانبی آرام می‌گیرد.',
    comparisonEn:
      'The only oscillatory regime of the three; repeatedly crosses $u = 0$ with decaying peaks, unlike critical and overdamped return.',
    structuralAppFa:
      'تقریباً ۱۰۰٪ ساختمان‌ها، پل‌ها، برج‌ها و مخازن در مهندسی عمران در این رژیم قرار دارند (فولادی جوشکاری‌شده $\\zeta \\approx 2\\%$، بتنی ترک‌خورده $\\zeta \\approx 5\\%$، و سازه‌های مجهز به میراگر تکمیلی تا $\\zeta \\approx 15\\text{–}30\\%$).',
    structuralAppEn:
      'Virtually all civil structures belong here: welded steel ($\\zeta \\approx 2\\%$), reinforced concrete ($\\zeta \\approx 5\\%$), and structures with supplemental dampers ($\\zeta \\approx 15\\text{–}30\\%$).',
  },
  {
    id: 'critical',
    conditionTex: '\\zeta = 1 \\quad (c = c_{\\text{cr}} = 2m\\omega_n)',
    titleFa: 'ب) سیستم با میرایی بحرانی (Critically Damped System)',
    titleEn: 'B) Critically Damped System ($\\zeta = 1$)',
    physicsFa:
      'دقیقاً مرز باریک بین نوسان و عدم نوسان است. ریشه‌های معادله مشخصه حقیقی و مضاعف ($s_1 = s_2 = -\\omega_n$) هستند. اگر سیستم از سکون رها شود، بدون هیچ نوسانی و با سریع‌ترین سرعت ممکن به موقعیت تعادل بازمی‌گردد (با سرعت اولیه منفی شدید حداکثر یک‌بار می‌تواند از صفر عبور کند).',
    physicsEn:
      'Exact threshold between oscillatory and non-oscillatory motion with repeated real roots $s_{1,2}=-\\omega_n$. Released from rest, it returns to equilibrium as fast as possible without overshooting.',
    responseTex:
      'u(t) = \\Bigl[u(0) + \\bigl(\\dot{u}(0) + \\omega_n u(0)\\bigr)t\\Bigr]e^{-\\omega_n t}',
    comparisonFa:
      'در مقایسه با سیستم زیربحرانی، نوسان و overshoot ندارد؛ و در مقایسه با سیستم فوق‌بحرانی، بسیار سریع‌تر به حالت سکون در تعادل می‌رسد.',
    comparisonEn:
      'Eliminates oscillation compared to underdamped systems while settling much faster than overdamped systems.',
    structuralAppFa:
      'ساختمان‌های متعارف هرگز به $\\zeta = 1$ نمی‌رسند، اما $c_{\\text{cr}}$ «معیار مرجع جهانی» برای بی‌بعدسازی میرایی تمام سازه‌هاست؛ همچنین در طراحی شتاب‌سنج‌های مکانیکی، آرام‌بندها و سیستم‌های تعلیق ضربه‌گیر کاربرد کلیدی دارد.',
    structuralAppEn:
      'Conventional buildings never reach $\\zeta = 1$, yet $c_{\\text{cr}}$ serves as the universal benchmark defining $\\zeta$; directly targeted in shock absorbers, recoil brakes, and precision instrument mounts.',
  },
  {
    id: 'overdamped',
    conditionTex: '\\zeta > 1 \\quad (c > c_{\\text{cr}})',
    titleFa: 'ج) سیستم فوق‌بحرانی (Overdamped System)',
    titleEn: 'C) Overdamped System ($\\zeta > 1$)',
    physicsFa:
      'نیروی میرایی آن‌قدر سنگین و چسبناک است که مانع حرکت سریع جرم می‌شود. ریشه‌های معادله مشخصه دو عدد حقیقی منفی متمایز هستند؛ ریشه آهسته‌تر $s_1 = -\\omega_n(\\zeta - \\sqrt{\\zeta^2 - 1})$ بر دمِ پاسخ حاکم می‌شود و بازگشت سیستم به تعادل را کند و کش‌دار می‌کند.',
    physicsEn:
      'Excessive viscous resistance creates two distinct negative real roots; the slower root $s_1 = -\\omega_n(\\zeta - \\sqrt{\\zeta^2-1})$ dominates late-time response, making equilibrium return sluggish.',
    responseTex:
      'u(t) = C_1 e^{s_1 t} + C_2 e^{s_2 t},\\qquad s_{1,2} = \\omega_n\\!\\left(-\\zeta \\pm \\sqrt{\\zeta^2 - 1}\\right)',
    comparisonFa:
      'همانند حالت بحرانی بدون نوسان است، اما به‌علت مقاومت بیش‌ازحد سیال میراگر، بسیار دیرتر از سیستم بحرانی (و حتی در لحظات میانی دیرتر از پوش سیستم زیربحرانی با $\\zeta \\approx 0.7$) به تعادل نزدیک می‌شود.',
    comparisonEn:
      'Non-oscillatory like critical damping, but returns significantly slower because the smaller decay rate $|s_1| < \\omega_n$ delays settling.',
    structuralAppFa:
      'در میراگرهای ویسکوز سنگین درزهای انبساط پل‌ها، درب‌های هیدرولیک سنگین و برخی سیستم‌های کنترل حرکت با سیال بسیار غلیظ دیده می‌شود؛ در طراحی لرزه‌ای معمولاً مطلوب نیست چون بازگرداندن سازه به مرکز را بیش‌ازحد کند و نیروی میراگر را بزرگ می‌کند.',
    structuralAppEn:
      'Encountered in heavy hydraulic bridge lock-up devices and thick fluid dampers; generally avoided in buildings because large damper forces and sluggish recentering are undesirable.',
  },
];

export const CH02_WORKED_EXAMPLES: readonly Ch02WorkedExample[] = [
  {
    id: 'ex_2_1',
    code: 'مثال ۲.۱',
    partIndex: 2,
    titleFa: 'تحلیل کامل ارتعاش آزاد نامیرا در یک قاب فولادی صنعتی یک‌طبقه',
    titleEn: 'Undamped Free Vibration Analysis of a Single-Story Steel Industrial Frame',
    problemStatementFa:
      'یک قاب خمشی فولادی یک‌طبقه با دال بام صلب دارای وزن کل بام $W = 588.6\\,\\text{kN}$ و سختی جانبی کل ستون‌ها $k = 9600\\,\\text{kN/m}$ است. فرض کنید در اثر رهاسازی ناگهانی یک کابل کششی، بام در لحظه $t = 0$ دارای جابه‌جایی اولیه $u(0) = 18\\,\\text{mm}$ و سرعت اولیه $\\dot{u}(0) = 0.24\\,\\text{m/s}$ باشد. الف) جرم $m$، فرکانس زاویه‌ای $\\omega_n$، فرکانس چرخه‌ای $f_n$ و دوره تناوب $T_n$ را بیابید. ب) معادله حرکت $u(t)$، دامنه $u_o$، زاویه فاز $\\phi$، بیشینه سرعت و بیشینه شتاب را تعیین کنید. پ) اگر جرم بام دو برابر شود، $T_n$ چند درصد تغییر می‌کند؟',
    problemStatementEn:
      'A one-story steel portal frame with a rigid roof slab has roof weight $W = 588.6\\,\\text{kN}$ and total lateral column stiffness $k = 9600\\,\\text{kN/m}$. At $t=0$, it has $u(0) = 18\\,\\text{mm}$ and $\\dot{u}(0) = 0.24\\,\\text{m/s}$. Find (a) $m, \\omega_n, f_n, T_n$; (b) $u(t), u_o, \\phi, \\dot{u}_{\\max}, \\ddot{u}_{\\max}$; (c) percentage change in $T_n$ if roof mass doubles.',
    givenDataFa: [
      'وزن سقف: $W = 588.6\\,\\text{kN}$ (با $g = 9.81\\,\\text{m/s}^2$)',
      'سختی جانبی معادل: $k = 9600\\,\\text{kN/m} = 9.6 \\times 10^6\\,\\text{N/m}$',
      'شرایط اولیه: $u(0) = 0.018\\,\\text{m}$ و $\\dot{u}(0) = 0.24\\,\\text{m/s}$',
    ],
    givenDataEn: [
      'Roof weight: $W = 588.6\\,\\text{kN}$ ($g = 9.81\\,\\text{m/s}^2$)',
      'Lateral stiffness: $k = 9600\\,\\text{kN/m} = 9.6 \\times 10^6\\,\\text{N/m}$',
      'Initial conditions: $u(0) = 0.018\\,\\text{m}$, $\\dot{u}(0) = 0.24\\,\\text{m/s}$',
    ],
    assumptionsFa: [
      'رفتار ستون‌ها کاملاً خطی الاستیک و بدون میرایی ($c = 0$) در نظر گرفته می‌شود.',
      'جرم ستون‌ها نسبت به دال بام ناچیز است و سیستم یک‌درجه‌آزادی افقی است.',
    ],
    assumptionsEn: [
      'Columns remain linearly elastic with zero damping ($c = 0$).',
      'Column mass is negligible compared to the rigid roof slab (SDOF).',
    ],
    equationsTex:
      'm = \\frac{W}{g},\\quad \\omega_n = \\sqrt{\\frac{k}{m}},\\quad T_n = \\frac{2\\pi}{\\omega_n},\\quad u_o = \\sqrt{u(0)^2 + \\left(\\frac{\\dot{u}(0)}{\\omega_n}\\right)^2}',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه جرم مؤثر و پارامترهای فرکانسی:',
        titleEn: 'Step 1 — Effective mass and natural frequency parameters:',
        tex: 'm = \\frac{588.6}{9.81} = 60.0\\,\\text{t} = 60{,}000\\,\\text{kg},\\qquad \\omega_n = \\sqrt{\\frac{9600}{60.0}} = \\sqrt{160} = 12.649\\,\\text{rad/s}',
      },
      {
        titleFa: 'گام ۲ — فرکانس چرخه‌ای $f_n$ و دوره تناوب طبیعی $T_n$:',
        titleEn: 'Step 2 — Cyclic frequency $f_n$ and natural period $T_n$:',
        tex: 'f_n = \\frac{12.649}{2\\pi} = 2.013\\,\\text{Hz},\\qquad T_n = \\frac{1}{f_n} = 0.4967\\,\\text{s}',
      },
      {
        titleFa: 'گام ۳ — دامنه ارتعاش $u_o$، زاویه فاز $\\phi$ و پاسخ $u(t)$:',
        titleEn: 'Step 3 — Oscillation amplitude $u_o$, phase $\\phi$, and response $u(t)$:',
        tex: '\\frac{\\dot{u}(0)}{\\omega_n} = \\frac{0.24}{12.649} = 0.01897\\,\\text{m},\\qquad u_o = \\sqrt{0.018^2 + 0.01897^2} = 0.02615\\,\\text{m} = 26.15\\,\\text{mm}',
      },
      {
        titleFa: 'گام ۴ — زاویه فاز، بیشینه سرعت، بیشینه شتاب و اثر دو برابر شدن جرم:',
        titleEn: 'Step 4 — Phase angle, peak velocity/acceleration, and doubling-mass effect:',
        tex: '\\phi = \\arctan\\!\\left(\\frac{0.01897}{0.018}\\right) = 0.812\\,\\text{rad}\\;(46.5^\\circ),\\quad \\dot{u}_{\\max} = \\omega_n u_o = 0.331\\,\\text{m/s},\\quad \\ddot{u}_{\\max} = \\omega_n^2 u_o = 4.184\\,\\text{m/s}^2\\;(0.427g)',
      },
      {
        titleFa: 'گام ۵ — بررسی تغییر دوره تناوب با دو برابر شدن جرم ($m_2 = 2m$):',
        titleEn: 'Step 5 — Period change when roof mass doubles ($m_2 = 2m$):',
        tex: 'T_{n,2} = 2\\pi\\sqrt{\\frac{2m}{k}} = \\sqrt{2}\\,T_n = 1.4142 \\times 0.4967 = 0.7025\\,\\text{s} \\implies +41.4\\%',
      },
    ],
    finalAnswerFa:
      '$m = 60\\,\\text{t}$، $\\omega_n = 12.65\\,\\text{rad/s}$، $f_n = 2.01\\,\\text{Hz}$، $T_n = 0.497\\,\\text{s}$، دامنه $u_o = 26.15\\,\\text{mm}$، فاز $\\phi = 46.5^\\circ$، بیشینه شتاب $0.427g$؛ دو برابر شدن جرم دوره تناوب را $41.4\\%$ افزایش می‌دهد.',
    finalAnswerEn:
      '$m = 60\\,\\text{t}$, $\\omega_n = 12.65\\,\\text{rad/s}$, $f_n = 2.01\\,\\text{Hz}$, $T_n = 0.497\\,\\text{s}$, $u_o = 26.15\\,\\text{mm}$, $\\phi = 46.5^\\circ$, $\\ddot{u}_{\\max} = 0.427g$; doubling mass increases $T_n$ by $41.4\\%$.',
    interpretationFa:
      'با وجود آنکه جابه‌جایی اولیه تنها $18\\,\\text{mm}$ بود، وجود سرعت اولیه $0.24\\,\\text{m/s}$ دامنه کل نوسان را به $26.15\\,\\text{mm}$ رساند (۴۵٪ بزرگ‌تر از $u(0)$) و شتاب بیشینه معادل $42.7\\%$ شتاب ثقل تولید کرد. همچنین از آنجایی که $T_n \\propto \\sqrt{m}$ است، دو برابر شدن بار مرده سقف دوره تناوب را دو برابر نمی‌کند، بلکه به ضریب $\\sqrt{2} \\approx 1.414$ می‌رساند.',
    interpretationEn:
      'Initial velocity boosted total amplitude by 45% above $u(0)$ and generated $0.427g$ peak acceleration. Because $T_n \\propto \\sqrt{m}$, doubling gravity mass scales the period by $\\sqrt{2}$ (+41.4%), not 2×.',
  },
  {
    id: 'ex_2_2',
    code: 'مثال ۲.۲',
    partIndex: 3,
    titleFa: 'استخراج نسبت میرایی ویسکوز و سختی یک برج آب بتنی از آزمون کشش و رهاسازی',
    titleEn: 'System Identification of an RC Elevated Water Tower from Pull-Back Free-Decay Data',
    problemStatementFa:
      'یک مخزن آب هوایی بتنی به جرم مؤثر $m = 80\\,\\text{t}$ (مخزن پر) تحت آزمایش کشش با کابل و رهاسازی ناگهانی قرار می‌گیرد. حسگر جابه‌جایی در تراز مخزن قله اول $u_1 = 32.0\\,\\text{mm}$ و قله هفتم ($j = 6$ چرخه کامل بعد) را برابر $u_7 = 6.4\\,\\text{mm}$ ثبت می‌کند. کل زمان سپری‌شده بین قله اول و قله هفتم برابر $4.50\\,\\text{s}$ است. الف) $T_D$، $\\delta$، $\\zeta$ دقیق و تقریبی، $T_n$، $k$، $c_{\\text{cr}}$ و $c$ را محاسبه کنید. ب) بررسی کنید آیا تقریب $T_D \\approx T_n$ در این سازه موجه است؟',
    problemStatementEn:
      'A full RC elevated water tower ($m = 80\\,\\text{t}$) undergoes a pull-back release test. Measured peaks are $u_1 = 32.0\\,\\text{mm}$ and $u_7 = 6.4\\,\\text{mm}$ ($j=6$ cycles apart) over $4.50\\,\\text{s}$. Compute $T_D, \\delta, \\zeta, T_n, k, c_{\\text{cr}}, c$ and verify the accuracy of $T_D \\approx T_n$.',
    givenDataFa: [
      'جرم مؤثر مخزن پر: $m = 80\\,\\text{t} = 80{,}000\\,\\text{kg}$',
      'قله اول $u_1 = 32.0\\,\\text{mm}$، قله هفتم $u_7 = 6.4\\,\\text{mm}$، تعداد چرخه‌های میانی $j = 7 - 1 = 6$',
      'زمان ۶ چرخه کامل: $\\Delta t = 4.50\\,\\text{s}$',
    ],
    givenDataEn: [
      'Effective mass: $m = 80\\,\\text{t} = 80{,}000\\,\\text{kg}$',
      'Peaks: $u_1 = 32.0\\,\\text{mm}$, $u_7 = 6.4\\,\\text{mm}$, elapsed cycles $j = 6$',
      'Elapsed time for 6 cycles: $\\Delta t = 4.50\\,\\text{s}$',
    ],
    assumptionsFa: [
      'اتلاف انرژی سازه در دامنه آزمایش با مدل میرایی ویسکوز خطی قابل توصیف است.',
      'آزمایش در محدوده الاستیک انجام شده و پایه برج گیردار است.',
    ],
    assumptionsEn: [
      'Energy dissipation during the test follows linear equivalent viscous damping.',
      'Tower remains elastic with fixed foundation.',
    ],
    equationsTex:
      'T_D = \\frac{\\Delta t}{j},\\quad \\delta = \\frac{1}{j}\\ln\\!\\left(\\frac{u_1}{u_{1+j}}\\right),\\quad \\zeta = \\frac{\\delta}{\\sqrt{4\\pi^2 + \\delta^2}},\\quad T_n = T_D\\sqrt{1-\\zeta^2}',
    steps: [
      {
        titleFa: 'گام ۱ — دوره تناوب میرا $T_D$ و کاهش لگاریتمی $\\delta$:',
        titleEn: 'Step 1 — Damped period $T_D$ and logarithmic decrement $\\delta$:',
        tex: 'T_D = \\frac{4.50}{6} = 0.750\\,\\text{s},\\qquad \\delta = \\frac{1}{6}\\ln\\!\\left(\\frac{32.0}{6.4}\\right) = \\frac{\\ln 5}{6} = \\frac{1.6094}{6} = 0.2682',
      },
      {
        titleFa: 'گام ۲ — نسبت میرایی دقیق $\\zeta$ در مقایسه با تقریب $\\delta/(2\\pi)$:',
        titleEn: 'Step 2 — Exact damping ratio $\\zeta$ vs. small-damping approximation:',
        tex: '\\zeta = \\frac{0.2682}{\\sqrt{4\\pi^2 + 0.2682^2}} = \\frac{0.2682}{6.2889} = 0.04265\\;(4.27\\%),\\qquad \\zeta_{\\text{approx}} = \\frac{0.2682}{2\\pi} = 0.04269\\;(4.27\\%)',
      },
      {
        titleFa: 'گام ۳ — دوره تناوب نامیرا $T_n$ و فرکانس طبیعی $\\omega_n$:',
        titleEn: 'Step 3 — Undamped period $T_n$ and circular frequency $\\omega_n$:',
        tex: 'T_n = 0.750\\sqrt{1 - 0.04265^2} = 0.7493\\,\\text{s},\\qquad \\omega_n = \\frac{2\\pi}{0.7493} = 8.385\\,\\text{rad/s}',
      },
      {
        titleFa: 'گام ۴ — سختی جانبی $k$، میرایی بحرانی $c_{\\text{cr}}$ و ضریب میرایی $c$:',
        titleEn: 'Step 4 — Stiffness $k$, critical damping $c_{\\text{cr}}$, and viscous coefficient $c$:',
        tex: 'k = m\\omega_n^2 = 80(8.385)^2 = 5625\\,\\text{kN/m},\\quad c_{\\text{cr}} = 2(80)(8.385) = 1341.6\\,\\text{kN}\\cdot\\text{s/m},\\quad c = 0.04265 \\times 1341.6 = 57.22\\,\\text{kN}\\cdot\\text{s/m}',
      },
    ],
    finalAnswerFa:
      '$T_D = 0.750\\,\\text{s}$، $\\delta = 0.2682$، $\\zeta = 4.27\\%$، $T_n = 0.7493\\,\\text{s}$، $k = 5625\\,\\text{kN/m}$، $c_{\\text{cr}} = 1341.6\\,\\text{kN}\\cdot\\text{s/m}$ و $c = 57.22\\,\\text{kN}\\cdot\\text{s/m}$.',
    finalAnswerEn:
      '$T_D = 0.750\\,\\text{s}$, $\\delta = 0.2682$, $\\zeta = 4.27\\%$, $T_n = 0.7493\\,\\text{s}$, $k = 5625\\,\\text{kN/m}$, $c_{\\text{cr}} = 1341.6\\,\\text{kN}\\cdot\\text{s/m}$, $c = 57.22\\,\\text{kN}\\cdot\\text{s/m}$.',
    interpretationFa:
      'اختلاف بین $T_D$ و $T_n$ تنها $0.09\\%$ (کمتر از یک‌هزارم ثانیه) است؛ این ثابت می‌کند برای سازه‌های بتنی متعارف ($\\zeta \\approx 4\\text{–}5\\%$)، میرایی عملاً فرکانس طبیعی را تغییر نمی‌دهد، اما نقش حیاتی آن در کنترل دامنه چشمگیر است (کاهش ۸۰ درصدی دامنه تنها در ۶ چرخه). همچنین نسبت میرایی $4.27\\%$ کاملاً منطبق با محدوده استاندارد سازه‌های بتن‌آرمه بدون ترک‌خوردگی شدید است.',
    interpretationEn:
      'The difference between $T_D$ and $T_n$ is just $0.09\\%$, confirming that structural damping barely shifts frequency yet cuts amplitude by 80% in only 6 cycles—typical of mildly cracked RC towers.',
  },
  {
    id: 'ex_2_3',
    code: 'مثال ۲.۳',
    partIndex: 4,
    titleFa: 'بیلان انرژی در یک چرخه کامل ارتعاش آزاد میرا و نامیرا',
    titleEn: 'Full-Cycle Energy Audit in Undamped vs. Viscously Damped Free Vibration',
    problemStatementFa:
      'یک سازه یک‌طبقه با جرم $m = 50\\,\\text{t}$ و سختی $k = 5000\\,\\text{kN/m}$ از حالت سکون و جابه‌جایی اولیه $u(0) = 30\\,\\text{mm}$ رها می‌شود. الف) کل انرژی مکانیکی اولیه $E_0$ و بیشینه سرعت در عبور اول از مرکز (در حالت نامیرا) را بیابید. ب) اگر نسبت میرایی ویسکوز سازه $\\zeta = 5\\%$ باشد، چه مقدار انرژی (بر حسب ژول و درصد) پس از پایان چرخه اول ($t = T_D$) و پس از پایان چرخه سوم ($t = 3T_D$) به گرما تبدیل و مستهلک شده است؟',
    problemStatementEn:
      'An SDOF structure ($m = 50\\,\\text{t}$, $k = 5000\\,\\text{kN/m}$) is released from rest at $u(0) = 30\\,\\text{mm}$. (a) Find initial mechanical energy $E_0$ and undamped max velocity. (b) If $\\zeta = 5\\%$, compute the dissipated energy in Joules and percent after 1 cycle ($t=T_D$) and after 3 cycles ($t=3T_D$).',
    givenDataFa: [
      '$m = 50{,}000\\,\\text{kg}$، $k = 5.0 \\times 10^6\\,\\text{N/m}$',
      '$u(0) = 0.030\\,\\text{m}$، $\\dot{u}(0) = 0$',
      'نسبت میرایی حالت ب: $\\zeta = 0.05$',
    ],
    givenDataEn: [
      '$m = 50{,}000\\,\\text{kg}$, $k = 5.0 \\times 10^6\\,\\text{N/m}$',
      '$u(0) = 0.030\\,\\text{m}$, $\\dot{u}(0) = 0$',
      'Viscous damping ratio (part b): $\\zeta = 0.05$',
    ],
    assumptionsFa: [
      'در انتهای هر چرخه کامل (قله بعدی)، سرعت لحظه‌ای صفر است و کل انرژی مکانیکی باقی‌مانده از نوع کرنشی ($E_S = \\frac{1}{2}ku_{\\text{peak}}^2$) است.',
    ],
    assumptionsEn: [
      'At each subsequent peak, velocity is zero so remaining mechanical energy is purely elastic strain energy $\\frac{1}{2}k u_{\\text{peak}}^2$.',
    ],
    equationsTex:
      'E_0 = \\frac{1}{2}ku(0)^2,\\qquad E_M(jT_D) = E_0\\,e^{-2j\\delta},\\qquad E_D(jT_D) = E_0\\!\\left(1 - e^{-2j\\delta}\\right)',
    steps: [
      {
        titleFa: 'گام ۱ — انرژی مکانیکی اولیه و بیشینه سرعت حالت نامیرا:',
        titleEn: 'Step 1 — Initial stored energy and undamped maximum velocity:',
        tex: 'E_0 = \\frac{1}{2}(5.0\\times 10^6)(0.030)^2 = 2250\\,\\text{J},\\qquad \\frac{1}{2}m\\dot{u}_{\\max}^2 = E_0 \\implies \\dot{u}_{\\max} = \\sqrt{\\frac{2(2250)}{50{,}000}} = 0.300\\,\\text{m/s}',
      },
      {
        titleFa: 'گام ۲ — محاسبه کاهش لگاریتمی دقیق $\\delta$ برای $\\zeta = 0.05$:',
        titleEn: 'Step 2 — Exact logarithmic decrement $\\delta$ for $\\zeta = 0.05$:',
        tex: '\\delta = \\frac{2\\pi(0.05)}{\\sqrt{1 - 0.05^2}} = 0.31455',
      },
      {
        titleFa: 'گام ۳ — انرژی باقی‌مانده و تلف‌شده در پایان چرخه اول ($j = 1$):',
        titleEn: 'Step 3 — Remaining and dissipated energy after 1 cycle ($j = 1$):',
        tex: 'E_M(T_D) = 2250\\,e^{-2(0.31455)} = 2250(0.5331) = 1199.4\\,\\text{J} \\implies E_D(T_D) = 1050.6\\,\\text{J}\\;(46.7\\%)',
      },
      {
        titleFa: 'گام ۴ — انرژی باقی‌مانده و تلف‌شده در پایان چرخه سوم ($j = 3$):',
        titleEn: 'Step 4 — Remaining and dissipated energy after 3 cycles ($j = 3$):',
        tex: 'E_M(3T_D) = 2250\\,e^{-6(0.31455)} = 2250(0.1515) = 340.9\\,\\text{J} \\implies E_D(3T_D) = 1909.1\\,\\text{J}\\;(84.8\\%)',
      },
    ],
    finalAnswerFa:
      '$E_0 = 2250\\,\\text{J}$ و $\\dot{u}_{\\max} = 0.300\\,\\text{m/s}$؛ در حالت $\\zeta = 5\\%$، پس از یک چرخه $1050.6\\,\\text{J}$ ($46.7\\%$) و پس از سه چرخه $1909.1\\,\\text{J}$ ($84.8\\%$) از انرژی اولیه مستهلک می‌شود.',
    finalAnswerEn:
      '$E_0 = 2250\\,\\text{J}$, $\\dot{u}_{\\max} = 0.300\\,\\text{m/s}$; at $\\zeta=5\\%$, $1050.6\\,\\text{J}$ ($46.7\\%$) dissipates in 1 cycle and $1909.1\\,\\text{J}$ ($84.8\\%$) in 3 cycles.',
    interpretationFa:
      'دقت کنید که انرژی با مجذور دامنه ($E \\propto u^2$) متناسب است! بنابراین در چرخه اول، اگرچه دامنه حدود ۲۷٪ کاهش می‌یابد ($e^{-\\delta} = 0.730$)، انرژی مکانیکی نزدیک به ۴۷٪ افت می‌کند ($0.730^2 = 0.533$). همین رابطه مربعی دلیل اثربخشی بسیار بالای حتی ۵٪ میرایی در تخلیه سریع انرژی ارتعاشی سازه‌هاست.',
    interpretationEn:
      'Because energy scales with amplitude squared ($E \\propto u^2$), a 27% amplitude drop in one cycle ($e^{-\\delta}=0.73$) eliminates nearly 47% of the mechanical energy ($0.73^2=0.533$).',
  },
  {
    id: 'ex_2_4',
    code: 'مثال ۲.۴',
    partIndex: 5,
    titleFa: 'تحلیل ارتعاش آزاد یک عرشه پل روی تکیه‌گاه لغزشی با میرایی اصطکاکی کولنی',
    titleEn: 'Coulomb-Damped Free Vibration & Dead-Stop Analysis of a Sliding Bridge Deck',
    problemStatementFa:
      'یک عرشه صلب به جرم $m = 25\\,\\text{t}$ روی تکیه‌گاه‌های لغزشی با ضریب اصطکاک خشک $\\mu_f = 0.04$ قرار دارد و به‌وسیله فنرهای جانبی بازگرداننده با سختی کل $k = 2452.5\\,\\text{kN/m}$ مهار شده است. عرشه را به اندازه $u(0) = 42\\,\\text{mm}$ کشیده و از سکون رها می‌کنیم. الف) نیروی اصطکاک $F$، تغییرمکان اصطکاکی $u_F$ و دوره تناوب $T_n$ را بیابید. ب) افت دامنه در هر چرخه، تعداد نیم‌چرخه‌های حرکت، لحظه توقف کامل و تغییرمکان ماندگار نهایی را محاسبه کنید. پ) درصد انرژی اولیه که به گرمای اصطکاک تبدیل شده و درصد انرژی محبوس در فنر در لحظه توقف چقدر است؟',
    problemStatementEn:
      'A rigid deck ($m = 25\\,\\text{t}$) rests on dry sliding bearings ($\\mu_f = 0.04$) with recentering lateral stiffness $k = 2452.5\\,\\text{kN/m}$. It is pulled to $u(0) = 42\\,\\text{mm}$ and released from rest. Find (a) $F, u_F, T_n$; (b) decay per cycle, active half-cycles, stop time, and residual offset; (c) percentage of initial energy dissipated vs. trapped as residual strain energy.',
    givenDataFa: [
      '$m = 25{,}000\\,\\text{kg}$، $g = 9.81\\,\\text{m/s}^2$، $\\mu_f = 0.04$',
      '$k = 2452.5\\,\\text{kN/m} = 2.4525 \\times 10^6\\,\\text{N/m}$',
      '$u(0) = 0.042\\,\\text{m} = 42\\,\\text{mm}$، $\\dot{u}(0) = 0$',
    ],
    givenDataEn: [
      '$m = 25{,}000\\,\\text{kg}$, $g = 9.81\\,\\text{m/s}^2$, $\\mu_f = 0.04$',
      '$k = 2452.5\\,\\text{kN/m}$, $u(0) = 42\\,\\text{mm}$, $\\dot{u}(0) = 0$',
    ],
    assumptionsFa: [
      'میرایی ویسکوز صفر است و تنها اصطکاک خشک کولنی با ضریب ثابت $\\mu_f = 0.04$ عمل می‌کند.',
    ],
    assumptionsEn: [
      'Viscous damping is negligible; dry Coulomb friction with constant $\\mu_f = 0.04$ governs decay.',
    ],
    equationsTex:
      'F = \\mu_f mg,\\quad u_F = \\frac{F}{k},\\quad \\Delta u_{\\text{cycle}} = 4u_F,\\quad N_{\\text{half}} = \\left\\lceil \\frac{u_0 - u_F}{2u_F} \\right\\rceil',
    steps: [
      {
        titleFa: 'گام ۱ — نیروی اصطکاک خشک $F$، تغییرمکان $u_F$ و دوره تناوب دقیق $T_n$:',
        titleEn: 'Step 1 — Dry friction force $F$, offset $u_F$, and exact period $T_n$:',
        tex: 'F = 0.04(25{,}000)(9.81) = 9810\\,\\text{N} = 9.81\\,\\text{kN},\\qquad u_F = \\frac{9.81}{2452.5} = 0.0040\\,\\text{m} = 4.0\\,\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — بسامد طبیعی و دوره تناوب (بدون تغییر در میرایی کولنی):',
        titleEn: 'Step 2 — Natural frequency and period (unchanged by Coulomb friction):',
        tex: '\\omega_n = \\sqrt{\\frac{2452.5}{25}} = \\sqrt{98.1} = 9.905\\,\\text{rad/s},\\qquad T_n = \\frac{2\\pi}{9.905} = 0.6344\\,\\text{s}',
      },
      {
        titleFa: 'گام ۳ — افت دامنه در هر چرخه، تعداد نیم‌چرخه‌ها، زمان توقف و تغییرمکان ماندگار:',
        titleEn: 'Step 3 — Cycle decay, half-cycle count, stopping time, and permanent residual offset:',
        tex: '4u_F = 16.0\\,\\text{mm/cycle},\\quad N_{\\text{half}} = \\left\\lceil \\frac{42 - 4}{2 \\times 4} \\right\\rceil = \\lceil 4.75 \\rceil = 5\\,\\text{half-cycles}\\;(2.5\\,\\text{cycles})',
      },
      {
        titleFa: 'گام ۴ — محاسبه زمان دقیق توقف و مکان نهایی (دنباله قله‌ها: $+42 \\to -34 \\to +26 \\to -18 \\to +10 \\to -2\\,\\text{mm}$):',
        titleEn: 'Step 4 — Exact stop time and peak sequence ($+42 \\to -34 \\to +26 \\to -18 \\to +10 \\to -2\\,\\text{mm}$):',
        tex: 't_{\\text{stop}} = 5 \\times \\frac{0.6344}{2} = 1.586\\,\\text{s},\\qquad u_{\\text{stop}} = (-1)^5 (42 - 10 \\times 4) = -2.0\\,\\text{mm}\\;(|-2| \\le 4\\,\\text{mm})',
      },
      {
        titleFa: 'گام ۵ — بیلان انرژی اولیه، انرژی محبوس نهایی و انرژی تلف‌شده در اصطکاک:',
        titleEn: 'Step 5 — Energy balance at dead stop (trapped strain energy vs. frictional heat):',
        tex: 'E_0 = \\frac{1}{2}k(0.042)^2 = 2163.1\\,\\text{J},\\quad E_{S,\\text{stop}} = \\frac{1}{2}k(0.002)^2 = 4.91\\,\\text{J}\\;(0.23\\%),\\quad E_D = 2158.2\\,\\text{J}\\;(99.77\\%)',
      },
    ],
    finalAnswerFa:
      '$F = 9.81\\,\\text{kN}$، $u_F = 4.0\\,\\text{mm}$، $T_n = 0.634\\,\\text{s}$، افت $16\\,\\text{mm}$ در هر چرخه؛ عرشه دقیقاً پس از ۵ نیم‌چرخه در لحظه $t = 1.586\\,\\text{s}$ با تغییرمکان ماندگار $-2.0\\,\\text{mm}$ کاملاً متوقف می‌شود ($99.77\\%$ انرژی مستهلک و $0.23\\%$ در فنر محبوس می‌ماند).',
    finalAnswerEn:
      '$F = 9.81\\,\\text{kN}$, $u_F = 4.0\\,\\text{mm}$, $T_n = 0.634\\,\\text{s}$, $16\\,\\text{mm}$/cycle linear decay; stops dead after 5 half-cycles at $t = 1.586\\,\\text{s}$ with permanent offset $-2.0\\,\\text{mm}$ ($99.77\\%$ dissipated, $0.23\\%$ trapped).',
    interpretationFa:
      'برخلاف میرایی ویسکوز که به‌لحاظ ریاضی تا بی‌نهایت به نوسان ادامه می‌دهد و همیشه به $u = 0$ میل می‌کند، سیستم اصطکاکی در زمان متناهی $1.586\\,\\text{s}$ کاملاً قفل می‌شود و چون نیروی فنر در $-2\\,\\text{mm}$ ($4.905\\,\\text{kN}$) از نیروی اصطکاک ($9.81\\,\\text{kN}$) کمتر است، عرشه با تغییرمکان پسماند $-2\\,\\text{mm}$ متوقف می‌ماند. در طراحی جداسازهای آونگی اصطکاکی (FPS)، همین تغییرمکان پسماند حداکثری ($\\le u_F$) یک معیار کنترل کیفیت کلیدی است.',
    interpretationEn:
      'Unlike viscous damping (asymptotic decay to zero), Coulomb friction arrests motion in finite time ($1.586\\,\\text{s}$) with a permanent offset of $-2.0\\,\\text{mm}$ because $|ku| = 4.91\\,\\text{kN} < F = 9.81\\,\\text{kN}$—a critical recentering metric in Friction Pendulum Systems (FPS).',
  },
];

export const CH02_ANIMATION_STORYBOARDS: readonly Ch02AnimationStoryboard[] = [
  {
    id: 'undamped',
    index: 1,
    titleFa: 'انیمیشن ۱: حرکت آزاد سیستم نامیرا و هم‌زمانی با نمودار $u(t)$',
    titleEn: 'Animation 1: Undamped Free Vibration & Synchronized $u(t)$ Plot',
    durationFa: '۲۵ ثانیه (چرخه پیوسته + کنترل سرعت و گام)',
    durationEn: '25 seconds (continuous loop with step & speed controls)',
    learningObjectiveFa:
      'درک شهودی حرکت هارمونیک ساده (SHM)، تداوم ثابت دامنه بدون میرایی و تشخیص دقیق لحظه‌های بیشینه جابه‌جایی ($\\dot{u}=0$) در برابر بیشینه سرعت ($u=0$).',
    learningObjectiveEn:
      'Build physical intuition for simple harmonic motion, perpetual constant amplitude without damping, and exact instants of peak displacement vs. peak velocity.',
    initialViewFa:
      'یک قاب/بلوک جرم–فنر افقی با خط‌چین موقعیت تعادل ($u = 0$) در بالا و نمودار جابه‌جایی برحسب زمان $u(t)$ با خطوط افقی سقف دامنه ($\\pm u_o$) در پایین نمایش داده می‌شود.',
    initialViewEn:
      'Horizontal mass–spring rig with dashed equilibrium line ($u = 0$) paired synchronously with a live $u(t)$ chart bounded by $\\pm u_o$ amplitude rails.',
    eventSequenceFa: [
      '۱. جرم در جابه‌جایی اولیه $u(0)$ نگه داشته شده و فنر کشیده است.',
      '۲. رهاسازی سیستم در $t = 0$؛ نیروی بازگرداننده فنر جرم را به سمت مرکز شتاب می‌دهد.',
      '۳. عبور جرم از مرکز تعادل $u = 0$ با بیشینه سرعت و شتاب صفر.',
      '۴. فشرده‌شدن فنر تا قله منفی $-u_o$ و بازگشت مجدد با دامنه دقیقاً برابر در چرخه‌های پی‌درپی.',
    ],
    eventSequenceEn: [
      '1. Mass held at initial displacement $u(0)$ with stretched spring.',
      '2. Released at $t = 0$; elastic restoring force accelerates mass toward equilibrium.',
      '3. Crossing $u = 0$ at maximum velocity and zero acceleration.',
      '4. Reaching $-u_o$ and repeating indefinitely with constant peak amplitude.',
    ],
    structuralMotionFa:
      'جرم $m$ به نرمی حول خط تعادل رفت‌وبرگشت می‌کند؛ فنر متناوباً کشیده (رنگ آبی–فیروزه‌ای) و فشرده (رنگ کهربایی) می‌شود و بردار سرعت لحظه‌ای در مرکز تعادل بیشینه و در نقاط بازگشت ناپدید می‌شود.',
    structuralMotionEn:
      'Mass $m$ oscillates smoothly about $u=0$; spring coils visibly stretch/compress while the instantaneous velocity arrow peaks at $u=0$ and vanishes at turning points.',
    synchronizedChartsFa:
      'نقطه زنده روی منحنی سینوسی $u(t)$ هم‌گام با موقعیت افقی جرم پیش می‌رود و برچسب‌های لحظه‌ای $u$، $\\dot{u}$ و $\\ddot{u}$ به‌روز می‌شوند تا دانشجو هم‌ارزی حرکت مکانی و موج زمانی را ببیند.',
    synchronizedChartsEn:
      'A live cursor traces the $u(t)$ sinusoid in lockstep with the physical mass alongside live numeric readouts of $u, \\dot{u}, \\ddot{u}$.',
    narrationFa:
      '«با رهاکردن جرم از $u(0)$، نیروی فنر آن را به تعادل می‌کشد؛ اما اینرسی جرم اجازه توقف در مرکز را نمی‌دهد. چون میرایی صفر است، هیچ انرژی تلف نمی‌شود و دامنه در تمام چرخه‌ها ثابت می‌ماند.»',
    narrationEn:
      '“Released from $u(0)$, the spring pulls the mass back, yet inertia carries it past zero. With zero damping, no energy leaves the system and every cycle hits the exact same peak.”',
    keyScienceHighlightsFa: [
      'در نقاط بازگشت ($u = \\pm u_o$): سرعت صفر ($\\dot{u}=0$) و شتاب بیشینه است.',
      'در عبور از تعادل ($u = 0$): شتاب صفر و سرعت بیشینه ($\\pm\\omega_n u_o$) است.',
      'بدون میرایی، پوش دامنه دو خط افقی موازی و ابدی است.',
    ],
    keyScienceHighlightsEn: [
      'At turning points ($u=\\pm u_o$): velocity is zero and acceleration is maximum.',
      'At equilibrium ($u=0$): acceleration vanishes and velocity peaks at $\\pm\\omega_n u_o$.',
      'With $c=0$, the amplitude envelope consists of flat horizontal rails.',
    ],
    keyframes: [
      { timeLabel: 't = 0', descFa: 'بیشینه کشش فنر ($u = +u_o$)، سرعت صفر، شتاب بیشینه منفی.', descEn: 'Max positive stretch ($u=+u_o$), zero velocity, max negative acceleration.' },
      { timeLabel: 't = T_n / 4', descFa: 'عبور اول از تعادل ($u = 0$) با بیشینه سرعت به چپ ($-\\omega_n u_o$).', descEn: 'First equilibrium crossing ($u=0$) at max leftward velocity ($-\\omega_n u_o$).' },
      { timeLabel: 't = T_n / 2', descFa: 'بیشینه فشردگی فنر ($u = -u_o$)، توقف آنی و تغییر جهت حرکت.', descEn: 'Max compression ($u=-u_o$), instantaneous stop and reversal.' },
      { timeLabel: 't = T_n', descFa: 'تکمیل یک چرخه کامل و بازگشت دقیق به $+u_o$ بدون هیچ افت دامنه.', descEn: 'Completion of one full cycle returning identically to $+u_o$.' },
    ],
  },
  {
    id: 'mass_stiffness',
    index: 2,
    titleFa: 'انیمیشن ۲: اثر تغییر جرم ($m$) و سختی ($k$) بر فرکانس و دوره تناوب',
    titleEn: 'Animation 2: Effect of Mass ($m$) & Stiffness ($k$) on Period & Frequency',
    durationFa: '۳۰ ثانیه (مقایسه هم‌زمان دو جفت سیستم)',
    durationEn: '30 seconds (simultaneous paired system comparison)',
    learningObjectiveFa:
      'مشاهده مستقیم رابطه ریشه دوم $\\omega_n = \\sqrt{k/m}$ و $T_n = 2\\pi\\sqrt{m/k}$: چگونه سنگین‌تر شدن سازه آن را کندتر و سخت‌تر شدن آن را تندتر می‌کند.',
    learningObjectiveEn:
      'Directly visualize $\\omega_n = \\sqrt{k/m}$ and $T_n = 2\\pi\\sqrt{m/k}$: added mass slows oscillation whereas added stiffness accelerates it.',
    initialViewFa:
      'دو سیستم مقایسه هم‌زمان (سیستم مرجع A و سیستم متغیر B با کنترل مستقل نسبت جرم $m_B/m_A$ و نسبت سختی $k_B/k_A$) در کنار نمودار هم‌پوشان $u_A(t)$ و $u_B(t)$.',
    initialViewEn:
      'Dual stacked oscillators (Reference A vs. Tuned B with independent mass/stiffness ratio controls) above overlaid $u_A(t)$ and $u_B(t)$ plots.',
    eventSequenceFa: [
      '۱. هر دو سیستم از جابه‌جایی اولیه یکسان $u(0)$ هم‌زمان رها می‌شوند.',
      '۲. با افزایش جرم سیستم B (مثلاً $4m_A$)، سیستم B دقیقاً با نصف فرکانس (دوره تناوب دو برابر) نوسان می‌کند.',
      '۳. با افزایش سختی سیستم B (مثلاً $4k_A$)، سیستم B دقیقاً دو برابر سریع‌تر (نصف دوره تناوب) نوسان می‌کند.',
      '۴. نشانگر فاز لحظه‌ای اختلاف تدریجی چرخه‌ها را روی نمودار زمانی برجسته می‌سازد.',
    ],
    eventSequenceEn: [
      '1. Both systems release simultaneously from identical initial displacement $u(0)$.',
      '2. Increasing $m_B$ (e.g. $4m_A$) doubles $T_n$ and halves $\\omega_n$.',
      '3. Increasing $k_B$ (e.g. $4k_A$) halves $T_n$ and doubles $\\omega_n$.',
      '4. Overlaid waves clearly expose the cycle-count ratio.',
    ],
    structuralMotionFa:
      'ابعاد بصری بلوک جرم با $m$ و ضخامت حلقه‌های فنر با $k$ تغییر می‌کند تا دانشجو پیوند فیزیکی «سنگینی» و «سختی» را با سرعت رفت‌وبرگشت احساس کند.',
    structuralMotionEn:
      'Block width scales with mass $m$ and spring wire thickness scales with stiffness $k$, pairing physical weight/rigidity cues with oscillation speed.',
    synchronizedChartsFa:
      'دو منحنی سینوسی هم‌دامنه با رنگ‌های متمایز (سرمه‌ای برای مرجع A و فیروزه‌ای برای B) همراه با نسبت زنده $T_{n,B}/T_{n,A}$ و $f_{n,B}/f_{n,A}$.',
    synchronizedChartsEn:
      'Two equal-amplitude sinusoids in distinct colors (Navy for A, Teal for B) paired with live $T_{n,B}/T_{n,A}$ and $f_{n,B}/f_{n,A}$ ratios.',
    narrationFa:
      '«به‌جای حفظ‌کردن فرمول، ببینید: چهار برابر کردن جرم، سرعت نوسان را نصف می‌کند و چهار برابر کردن سختی، آن را دو برابر می‌کند؛ زیرا همیشه جذر نسبت $k/m$ حاکم است.»',
    narrationEn:
      '“Watch the square-root law in action: quadrupling mass halves the frequency, while quadrupling stiffness doubles it, because $\\omega_n = \\sqrt{k/m}$.”',
    keyScienceHighlightsFa: [
      'افزایش جرم $\\Rightarrow$ کاهش $\\omega_n$ و افزایش دوره تناوب $T_n$ (سازه نرم‌تر و کندتر).',
      'افزایش سختی $\\Rightarrow$ افزایش $\\omega_n$ و کاهش دوره تناوب $T_n$ (سازه صلب‌تر و تندتر).',
      'تغییر هم‌زمان $m$ و $k$ با یک ضریب یکسان، $T_n$ را بدون تغییر نگه می‌دارد.',
    ],
    keyScienceHighlightsEn: [
      'More mass $\\Rightarrow$ lower $\\omega_n$, longer $T_n$ (slower sway).',
      'More stiffness $\\Rightarrow$ higher $\\omega_n$, shorter $T_n$ (faster sway).',
      'Scaling both $m$ and $k$ equally leaves $T_n$ invariant.',
    ],
    keyframes: [
      { timeLabel: 't = 0', descFa: 'هر دو سیستم در قله یکسان $+u(0)$ هم‌فاز آغاز می‌کنند.', descEn: 'Both systems start in phase at $+u(0)$.' },
      { timeLabel: 't = T_A / 2', descFa: 'سیستم مرجع به $-u_0$ رسیده در حالی که سیستم سنگین‌تر هنوز در حال عبور از مرکز است.', descEn: 'Reference reaches $-u_0$ while heavier system lags near zero.' },
      { timeLabel: 't = T_A', descFa: 'سیستم مرجع یک چرخه کامل زده و اختلاف فاز کامل آشکار شده است.', descEn: 'Reference completes 1 full cycle; period ratio is visually unmistakable.' },
    ],
  },
  {
    id: 'three_regimes',
    index: 3,
    titleFa: 'انیمیشن ۳: مسابقه هم‌زمان سه حالت میرایی (زیربحرانی، بحرانی، فوق‌بحرانی)',
    titleEn: 'Animation 3: Simultaneous Race of Underdamped, Critically Damped & Overdamped Systems',
    durationFa: '۲۵ ثانیه (سه سیستم هم‌زمان با یک شرایط اولیه)',
    durationEn: '25 seconds (three systems released together from identical initial conditions)',
    learningObjectiveFa:
      'تشخیص فوری تفاوت رفتاری $\\zeta < 1$ (نوسان میرا)، $\\zeta = 1$ (سریع‌ترین بازگشت بدون نوسان) و $\\zeta > 1$ (بازگشت کند و کش‌دار) در یک دستگاه مختصات واحد.',
    learningObjectiveEn:
      'Distinguish underdamped oscillation ($\\zeta<1$), fastest non-oscillatory return ($\\zeta=1$), and sluggish return ($\\zeta>1$) on one shared coordinate system.',
    initialViewFa:
      'سه سیستم موازی جرم–فنر–میراگر با $m, k, u(0), \\dot{u}(0)$ کاملاً یکسان و تنها ضرایب میرایی متفاوت ($\\zeta_1 < 1$ قابل تنظیم، $\\zeta_2 = 1.0$، $\\zeta_3 > 1$ قابل تنظیم) بالای نمودار مقایسه‌ای واحد.',
    initialViewEn:
      'Three parallel mass–spring–damper rigs sharing identical $m, k, u(0), \\dot{u}(0)$ with $\\zeta_1 < 1$, $\\zeta_2 = 1.0$, and $\\zeta_3 > 1$ above a unified plot.',
    eventSequenceFa: [
      '۱. رهاسازی هم‌زمان هر سه جرم از $u(0)$.',
      '۲. جرم زیربحرانی با سرعت از خط صفر عبور کرده و نوسان میرا را آغاز می‌کند.',
      '۳. جرم بحرانی بدون عبور از صفر، سریع‌ترین فرود مستقیم روی خط تعادل را ثبت می‌کند.',
      '۴. جرم فوق‌بحرانی به‌وضوح عقب می‌ماند و بسیار دیرتر به صفر نزدیک می‌شود.',
    ],
    eventSequenceEn: [
      '1. All three masses release simultaneously from $u(0)$.',
      '2. Underdamped mass overshoots $u=0$ and oscillates with exponential decay.',
      '3. Critically damped mass drops smoothly and fastest to equilibrium without overshoot.',
      '4. Overdamped mass lags visibly behind due to heavy viscous resistance.',
    ],
    structuralMotionFa:
      'رنگ و ضخامت استوانه میراگر در سه ردیف شدت میرایی را نشان می‌دهد؛ ترازهای لحظه‌ای سه بلوک نسبت به خط عمودی تعادل $u = 0$ مقایسه بصری بی‌درنگ می‌دهند.',
    structuralMotionEn:
      'Dashpot density visually encodes damping magnitude while all three masses align vertically against a single shared $u=0$ equilibrium axis.',
    synchronizedChartsFa:
      'سه منحنی روی یک محور زمانی مشترک (آبی: زیربحرانی + پوش خط‌چین، زمردی: بحرانی، نارنجی: فوق‌بحرانی) با نشانگر زمان جاری.',
    synchronizedChartsEn:
      'Unified time-history graph plotting Underdamped (Blue + dashed envelope), Critical (Emerald), and Overdamped (Amber) curves.',
    narrationFa:
      '«بیشتر بودن میرایی همیشه به‌معنای سریع‌تر آرام‌گرفتن نیست! ببینید که سیستم بحرانی ($\\zeta=1$) زودتر از سیستم فوق‌بحرانی به تعادل می‌رسد، در حالی که سازه‌های ساختمانی همگی در ناحیه زیربحرانی نوسان می‌کنند.»',
    narrationEn:
      '“More damping does not always mean faster settling! Watch critical damping ($\\zeta=1$) reach rest far ahead of the sluggish overdamped system.”',
    keyScienceHighlightsFa: [
      'میرایی بحرانی ($\\zeta = 1$) سریع‌ترین بازگشت غیرنوسانی از سکون است.',
      'سیستم فوق‌بحرانی ($\\zeta > 1$) به‌علت ریشه آهسته $s_1$ دیرتر به صفر می‌رسد.',
      'پوش نمایی $e^{-\\zeta\\omega_n t}$ فقط در رژیم زیربحرانی بر قله‌های نوسان مماس است.',
    ],
    keyScienceHighlightsEn: [
      'Critical damping ($\\zeta = 1$) gives the fastest non-oscillatory return from rest.',
      'Overdamped systems ($\\zeta > 1$) settle slower due to the small negative root $s_1$.',
      'Exponential envelope $e^{-\\zeta\\omega_n t}$ bounds peaks in the underdamped regime.',
    ],
    keyframes: [
      { timeLabel: 't = 0', descFa: 'آغاز مشترک هر سه سیستم از $u(0) > 0$.', descEn: 'All three systems start together at $u(0) > 0$.' },
      { timeLabel: 't = T_n / 4', descFa: 'سیستم زیربحرانی از صفر عبور کرده؛ بحرانی در نیمه راه نزول و فوق‌بحرانی عقب‌تر است.', descEn: 'Underdamped crosses zero; critical drops rapidly; overdamped lags.' },
      { timeLabel: 't = T_n', descFa: 'سیستم بحرانی تقریباً در تعادل آرام گرفته ($<2\\%$)، فوق‌بحرانی هنوز فاصله دارد و زیربحرانی قله دوم را ثبت می‌کند.', descEn: 'Critical nearly settled ($<2\\%$); overdamped still elevated; underdamped hits 2nd peak.' },
    ],
  },
  {
    id: 'energy',
    index: 4,
    titleFa: 'انیمیشن ۴: تبدیل و اتلاف انرژی ($E_K \\leftrightarrow E_S \\to E_D$) در ارتعاش آزاد',
    titleEn: 'Animation 4: Energy Interchange ($E_K \\leftrightarrow E_S$) & Dissipation ($E_D$)',
    durationFa: '۲۵ ثانیه (مقایسه حالت نامیرا در برابر میرا)',
    durationEn: '25 seconds (toggleable Undamped vs. Damped energy conservation)',
    learningObjectiveFa:
      'تجسم زنده چگونگی تبدیل پیوسته انرژی کرنشی فنر به انرژی جنبشی جرم و چگونگی پله‌پله تخلیه‌شدن انرژی مکانیکی کل توسط میراگر (بیشترین نرخ اتلاف هنگام عبور از مرکز).',
    learningObjectiveEn:
      'Visualize continuous exchange between elastic strain and kinetic energy, plus stepwise viscous dissipation peaking at zero crossings.',
    initialViewFa:
      'سیستم جرم–فنر–میراگر همراه با سه ستون زنده سهم انرژی ($E_K$ جنبشی، $E_S$ کرنشی، $E_D$ گرمای تلف‌شده) و نمودار هم‌زمان $E_K(t), E_S(t), E_M(t), E_D(t)$.',
    initialViewEn:
      'Oscillator paired with live stacked energy bars ($E_K, E_S, E_D$) and real-time energy-vs-time curves.',
    eventSequenceFa: [
      '۱. در $t = 0$ (رهاسازی از سکون): ۱۰۰٪ انرژی از نوع پتانسیل کرنشی $E_S$ است.',
      '۲. با شتاب‌گیری به سمت مرکز، $E_S$ کاهش و $E_K$ افزایش می‌یابد.',
      '۳. در عبور از $u = 0$: $E_S = 0$ و $E_K$ بیشینه است؛ در حالت میرا، شیب سقوط انرژی مکانیکی ($-c\\dot{u}^2$) دقیقاً در همین لحظه بیشینه است.',
      '۴. در نقاط بازگشت ($\\dot{u}=0$): توان اتلاف آنی صفر است و منحنی $E_M(t)$ افقی (پله‌ای) می‌شود.',
    ],
    eventSequenceEn: [
      '1. At $t=0$ (released from rest): 100% elastic strain energy $E_S$.',
      '2. Accelerating toward equilibrium converts $E_S$ into kinetic energy $E_K$.',
      '3. At $u=0$: $E_S=0$, $E_K$ peaks, and viscous dissipation rate $-c\\dot{u}^2$ is steepest.',
      '4. At turning points ($\\dot{u}=0$): instantaneous dissipation pauses, creating plateaus in $E_M(t)$.',
    ],
    structuralMotionFa:
      'فنر هنگام بیشینه انرژی کرنشی درخشان‌تر و جرم هنگام بیشینه انرژی جنبشی با نشانگر سرعت برجسته می‌شود؛ در حالت میرا، گرمای آزادشده در استوانه میراگر به نوار $E_D$ اضافه می‌شود.',
    structuralMotionEn:
      'Spring highlights at peak $E_S$, mass highlights at peak $E_K$, and damper transfers energy cumulatively into the $E_D$ bar.',
    synchronizedChartsFa:
      'چهار منحنی هم‌زمان: $E_K(t)$ (آبی)، $E_S(t)$ (زمردی)، $E_M(t) = E_K + E_S$ (سرمه‌ای ضخیم — خط افقی در حالت نامیرا و پلکانی نزولی در حالت میرا) و $E_D(t)$ (نارنجی صعودی).',
    synchronizedChartsEn:
      'Four synchronized energy curves: $E_K(t)$ (blue), $E_S(t)$ (emerald), $E_M(t)$ (navy flat/staircase), and $E_D(t)$ (amber rising).',
    narrationFa:
      '«به خط سرمه‌ای انرژی کل $E_M$ دقت کنید: در سیستم نامیرا کاملاً افقی است، اما در سیستم میرا پله‌پله پایین می‌آید؛ چون بیشترین اتلاف انرژی هنگام عبور سریع از مرکز رخ می‌دهد و در نقاط بازگشت موقتاً صفر می‌شود.»',
    narrationEn:
      '“Watch the navy total-energy curve: perfectly flat without damping, yet descending in smooth steps with damping—steepest at zero crossings where speed peaks and flat at turning points where speed vanishes.”',
    keyScienceHighlightsFa: [
      'بسامد نوسان انرژی‌ها ($E_K$ و $E_S$) دقیقاً دو برابر بسامد جابه‌جایی ($2\\omega_n$) است.',
      'مجموع $E_K(t) + E_S(t) + E_D(t)$ در هر لحظه دقیقاً برابر $E_0$ باقی می‌ماند.',
      'توان اتلاف لحظه‌ای $P_D = c\\dot{u}^2$ در مرکز بیشینه و در قله‌ها صفر است.',
    ],
    keyScienceHighlightsEn: [
      '$E_K$ and $E_S$ oscillate at twice the displacement frequency ($2\\omega_n$).',
      '$E_K(t) + E_S(t) + E_D(t) = E_0$ identically at every instant.',
      'Dissipation power $c\\dot{u}^2$ peaks at $u=0$ and drops to zero at turning points.',
    ],
    keyframes: [
      { timeLabel: 't = 0', descFa: '$E_S = E_0$، $E_K = 0$، $E_D = 0$.', descEn: '$E_S = E_0$, $E_K = 0$, $E_D = 0$.' },
      { timeLabel: 't = T_n / 4', descFa: '$E_S = 0$، بیشینه $E_K$ و بیشترین شیب اتلاف $c\\dot{u}^2$.', descEn: '$E_S = 0$, peak $E_K$, steepest energy drain $c\\dot{u}^2$.' },
      { timeLabel: 't = T_n / 2', descFa: 'سرعت صفر $\\Rightarrow$ پله افقی لحظه‌ای روی منحنی $E_M(t)$.', descEn: 'Zero velocity $\\Rightarrow$ instantaneous horizontal plateau on $E_M(t)$.' },
    ],
  },
  {
    id: 'coulomb_vs_viscous',
    index: 5,
    titleFa: 'انیمیشن ۵: مقایسه میرایی کولنی (اصطکاک خشک) در برابر میرایی ویسکوز',
    titleEn: 'Animation 5: Coulomb Dry Friction vs. Viscous Damping Side-by-Side',
    durationFa: '۳۰ ثانیه (دو سیستم هم‌زمان با پوش خطی در برابر نمایی)',
    durationEn: '30 seconds (side-by-side linear vs. exponential envelope & dead-stop comparison)',
    learningObjectiveFa:
      'تشخیص عینی سه تفاوت بنیادین میرایی کولنی و ویسکوز: (۱) پوش خطی در برابر نمایی، (۲) ثابت ماندن دقیق دوره تناوب $T_n$، و (۳) توقف کامل در زمان متناهی با تغییرمکان پسماند درون ناحیه مرده $\\pm u_F$.',
    learningObjectiveEn:
      'Observe the three defining contrasts: linear vs. exponential decay envelope, exact period preservation $T_n$, and finite-time dead stop inside the $\\pm u_F$ stick zone.',
    initialViewFa:
      'در بالا بلوک لغزنده روی سطح خشک (با ناحیه توقف سایه‌دار $\\pm u_F$ و فلش تغییر علامت‌دهنده اصطکاک $F$) و درست زیر آن سیستم میراگر ویسکوز معادل؛ در پایین نمودار هم‌پوشان دو پاسخ همراه با پوش‌های خطی و نمایی.',
    initialViewEn:
      'Top rig: dry sliding block with shaded $\\pm u_F$ stick band and flipping friction arrow $F$; middle rig: viscous dashpot oscillator; bottom: overlaid curves with linear vs. exponential envelopes.',
    eventSequenceFa: [
      '۱. هر دو سیستم با $m, k$ و جابه‌جایی اولیه $u(0)$ یکسان از سکون رها می‌شوند.',
      '۲. در هر نیم‌چرخه، فلش اصطکاک کولنی در نقطه بازگشت ناگهان جهت عوض می‌کند و دامنه دقیقاً $2u_F$ کم می‌شود.',
      '۳. منحنی ویسکوز با پوش خمیده نمایی به صفر نزدیک می‌شود، اما قله‌های کولنی دقیقاً روی دو خط راست متقاطع قرار می‌گیرند.',
      '۴. به محض افتادن قله کولنی درون نوار $\\pm u_F$، بلوک خشک ناگهان قفل و متوقف می‌شود (با وضعیت «توقف کامل»)، در حالی که سیستم ویسکوز همچنان به نوسانات ریز ادامه می‌دهد.',
    ],
    eventSequenceEn: [
      '1. Both rigs share identical $m, k, u(0)$ and release from rest.',
      '2. At each reversal, dry friction flips direction instantly and peak amplitude drops by exactly $2u_F$.',
      '3. Viscous peaks follow a curved exponential decay while Coulomb peaks trace straight lines.',
      '4. Once a Coulomb reversal falls inside $\\pm u_F$, the block locks dead while the viscous system keeps oscillating.',
    ],
    structuralMotionFa:
      'در سیستم کولنی، نوار سایه‌دار $[-u_F, +u_F]$ روی ریل حرکت نمایش داده می‌شود؛ هنگام قفل‌شدن، برچسب صریح «قفل اصطکاکی ($|ku| \\le F$)» روشن می‌شود تا علت فیزیکی توقف با تغییرمکان پسماند آشکار شود.',
    structuralMotionEn:
      'The shaded $[-u_F, +u_F]$ dead zone sits directly on the track; upon arrest, an explicit “Friction Lock ($|ku| \\le F$)” badge activates showing the residual offset.',
    synchronizedChartsFa:
      'پاسخ کولنی (زرشکی/نارنجی + خطوط راست پوش خطی + نوار $\\pm u_F$) روی پاسخ ویسکوز (آبی + پوش نمایی خط‌چین) با علامت‌گذاری نقطه توقف $t_{\\text{stop}}$.',
    synchronizedChartsEn:
      'Coulomb curve (crimson/amber + straight linear envelope + $\\pm u_F$ band + $t_{\\text{stop}}$ marker) overlaid on Viscous curve (blue + curved exponential envelope).',
    narrationFa:
      '«ببینید چطور قله‌های میرایی اصطکاکی دقیقاً روی یک خط راست می‌نشینند و سرانجام درون نوار $\\pm u_F$ به‌طور کامل قفل می‌شوند؛ در حالی که سیستم ویسکوز هیچ‌گاه کاملاً نمی‌ایستد و همیشه به $u=0$ بازمی‌گردد.»',
    narrationEn:
      '“Notice how dry-friction peaks lie on a straight line and lock permanently inside $\\pm u_F$, whereas viscous damping decays along a smooth curve asymptotically toward zero.”',
    keyScienceHighlightsFa: [
      'در میرایی کولنی: افت دامنه خطی ($4u_F$/چرخه)، دوره تناوب دقیقاً $T_n$ و توقف در زمان متناهی با پسماند $|u_{\\text{stop}}| \\le u_F$.',
      'در میرایی ویسکوز: افت دامنه نمایی ($e^{-\\zeta\\omega_n t}$)، دوره تناوب $T_D > T_n$ و بازگشت مجانبی به $u = 0$.',
      'تشخیص آزمایشگاهی: شکل پوش قله‌ها بلافاصله مکانیزم غالب میرایی سازه را لو می‌دهد.',
    ],
    keyScienceHighlightsEn: [
      'Coulomb: linear decay ($4u_F$/cycle), exact period $T_n$, finite-time stop with $|u_{\\text{stop}}| \\le u_F$.',
      'Viscous: exponential decay, lengthened period $T_D$, asymptotic return to zero.',
      'Field diagnostic: peak envelope curvature immediately reveals dominant damping physics.',
    ],
    keyframes: [
      { timeLabel: 't = 0', descFa: 'آغاز هم‌زمان هر دو سیستم از $+u_0$ با سرعت صفر.', descEn: 'Both start simultaneously from $+u_0$ at rest.' },
      { timeLabel: 't = T_n', descFa: 'چرخه اول: سیستم کولنی دقیقاً $4u_F$ افت کرده؛ سیستم ویسکوز به ضریب $e^{-\\delta}$ افت کرده است.', descEn: 'Cycle 1: Coulomb drops by $4u_F$; viscous scales by $e^{-\\delta}$.' },
      { timeLabel: 't = t_stop', descFa: 'ورود قله کولنی به ناحیه $\\pm u_F$ و توقف دائمی در $u_{\\text{stop}}$ در حالی که ویسکوز هنوز نوسان می‌کند.', descEn: 'Coulomb enters $\\pm u_F$ and halts permanently while viscous continues oscillating.' },
    ],
  },
];

export const CH02_DIAGRAM_SPECS: readonly Ch02DiagramSpec[] = [
  {
    id: 'building_to_sdof',
    figureNum: 'نگاره ۲.۱',
    titleFa: 'ایده‌آل‌سازی ساختمان یک‌طبقه به مدل جرم، فنر و میراگر ($m\\text{–}k\\text{–}c$)',
    titleEn: 'Figure 2.1 · Idealizing a Single-Story Building into an $m\\text{–}k\\text{–}c$ SDOF Model',
    explanationFa:
      'نمایش گذار مفهومی از یک قاب ساختمانی واقعی (دال بام سنگین و ستون‌های خمشی روی فونداسیون گیردار) به مدل مکانیکی معادل با جرم متمرکز $m$، فنر خطی $k$ و میراگر ویسکوز $c$ که تنها یک درجه آزادی افقی $u(t)$ دارد.',
    explanationEn:
      'Conceptual mapping from a real portal-frame building (rigid heavy roof + flexural columns on fixed footings) to the equivalent $m\\text{–}k\\text{–}c$ SDOF system with horizontal coordinate $u(t)$.',
    componentsFa: [
      'جرم متمرکز $m$: تجمیع وزن بام، بار مرده و بخشی از بار زنده در یک تراز',
      'فنر معادل $k$: سختی خمشی جانبی مجموع ستون‌ها ($k = \\sum 12EI_c/h^3$)',
      'میراگر ویسکوز $c$: معادل تمام اتلاف‌های غیرالاستیک ریز و اصطکاکی سازه',
      'درجه آزادی $u(t)$: تغییرمکان افقی بام نسبت به پایه ثابت',
    ],
    componentsEn: [
      'Lumped mass $m$: tributary roof mass concentrated at slab level',
      'Equivalent spring $k$: aggregate lateral column flexural stiffness',
      'Viscous dashpot $c$: equivalent structural energy dissipation',
      'DOF coordinate $u(t)$: horizontal roof drift relative to base',
    ],
    learningGoalFa: 'توانایی تبدیل یک سازه عمرانی واقعی به مدل ریاضی استاندارد برای استخراج معادله حرکت.',
    learningGoalEn: 'Translate physical structural framing into an analyzable SDOF mechanical model.',
  },
  {
    id: 'fbd_forces',
    figureNum: 'نگاره ۲.۲',
    titleFa: 'دیاگرام آزاد نیروهای وارد بر سیستم در حالت ارتعاش آزاد ($p(t)=0$)',
    titleEn: 'Figure 2.2 · Free-Body Diagram of Forces in Free Vibration ($p(t)=0$)',
    explanationFa:
      'برش فرضی جرم $m$ در لحظه‌ای که جابه‌جایی $u > 0$ و سرعت $\\dot{u} > 0$ به سمت راست هستند: نیروی فنر $f_S = ku$ و نیروی میراگر $f_D = c\\dot{u}$ هر دو به سمت چپ (مخالف جهت حرکت) عمل می‌کنند و طبق اصل دالامبر با نیروی اینرسی $f_I = m\\ddot{u}$ در تعادل‌اند.',
    explanationEn:
      'Isolated mass $m$ at positive $u > 0$ and $\\dot{u} > 0$: elastic restoring force $f_S = ku$ and viscous damping force $f_D = c\\dot{u}$ both oppose rightward motion, balancing inertial force $f_I = m\\ddot{u}$.',
    componentsFa: [
      'نیروی بازگرداننده فنر: $f_S = ku$ (همیشه مخالف جهت جابه‌جایی $u$)',
      'نیروی میرایی ویسکوز: $f_D = c\\dot{u}$ (همیشه مخالف جهت سرعت $\\dot{u}$)',
      'نیروی اینرسی دالامبر: $f_I = m\\ddot{u}$ (مقاومت جرم در برابر شتاب)',
      'معادله تعادل دینامیکی: $f_I + f_D + f_S = 0$',
    ],
    componentsEn: [
      'Restoring spring force: $f_S = ku$ (opposes $u$)',
      'Viscous damping force: $f_D = c\\dot{u}$ (opposes $\\dot{u}$)',
      'd’Alembert inertial force: $f_I = m\\ddot{u}$',
      'Dynamic equilibrium: $f_I + f_D + f_S = 0$',
    ],
    learningGoalFa: 'تسلط کامل بر تعیین علامت نیروها و نوشتن بدون خطای معادله حرکت از روی دیاگرام آزاد.',
    learningGoalEn: 'Master force sign conventions to derive equations of motion cleanly from FBDs.',
  },
  {
    id: 'equilibrium_initial',
    figureNum: 'نگاره ۲.۳',
    titleFa: 'موقعیت تعادل استاتیکی ($\\Delta_{\\text{st}}$)، موقعیت تعادل دینامیکی و جابه‌جایی اولیه $u(0)$',
    titleEn: 'Figure 2.3 · Static Equilibrium ($\\Delta_{\\text{st}}$), Dynamic Equilibrium & Initial Displacement $u(0)$',
    explanationFa:
      'مقایسه سه وضعیت متوالی یک سیستم فنر–جرم: (۱) طول آزاد فنر بدون جرم، (۲) تعادل استاتیکی تحت وزن $mg$ با کشش $\\Delta_{\\text{st}} = mg/k$، و (۳) اعمال جابه‌جایی اولیه $u(0)$ نسبت به تعادل استاتیکی که نشان می‌دهد چرا $mg$ از معادله ارتعاش خطی حذف می‌شود.',
    explanationEn:
      'Three sequential states—undeformed spring, static equilibrium under gravity ($\\Delta_{\\text{st}}=mg/k$), and initial dynamic offset $u(0)$—proving why gravity cancels from the linear vibration ODE.',
    componentsFa: [
      'حالت ۱: فنر بی‌بار در طول آزاد طبیعی',
      'حالت ۲: تعادل استاتیکی ($k\\Delta_{\\text{st}} = mg$) — مبدأ مختصه دینامیکی $u = 0$',
      'حالت ۳: وضعیت رهاسازی در $t = 0$ با جابه‌جایی اولیه $u(0)$ و سرعت اولیه $\\dot{u}(0)$',
    ],
    componentsEn: [
      'State 1: Unstretched spring reference length',
      'State 2: Static equilibrium ($k\\Delta_{\\text{st}} = mg$) defining $u = 0$',
      'State 3: Release state at $t = 0$ with $u(0)$ and $\\dot{u}(0)$',
    ],
    learningGoalFa: 'رفع یکی از رایج‌ترین ابهامات دانشجویان درباره دلیل غیبت وزن $mg$ در معادله ارتعاش خطی.',
    learningGoalEn: 'Clarify why constant gravity $mg$ disappears when measuring $u(t)$ from static equilibrium.',
  },
  {
    id: 'three_regimes_plot',
    figureNum: 'نگاره ۲.۴',
    titleFa: 'مقایسه پاسخ زمانی سه حالت میرایی ویسکوز ($\\zeta < 1$، $\\zeta = 1$، $\\zeta > 1$)',
    titleEn: 'Figure 2.4 · Comparative Time Response of Underdamped, Critically Damped & Overdamped Systems',
    explanationFa:
      'رسم هم‌زمان منحنی‌های بدون‌بعد $u(t)/u(0)$ برحسب زمان بدون‌بعد $t/T_n$ برای شرایط اولیه یکسان ($\\dot{u}(0) = 0$) در چهار سطح میرایی ($\\zeta = 0.1, 0.25, 1.0, 2.0$) به‌همراه پوش نمایی $e^{-\\zeta\\omega_n t}$.',
    explanationEn:
      'Normalized displacement $u(t)/u(0)$ vs. dimensionless time $t/T_n$ from identical rest release across $\\zeta = 0.1, 0.25, 1.0, 2.0$ with exponential envelopes.',
    componentsFa: [
      'منحنی زیربحرانی ($\\zeta = 0.10$ و $0.25$): نوسانی با زوال نمایی',
      'منحنی بحرانی ($\\zeta = 1.00$): سریع‌ترین بازگشت بدون عبور از صفر',
      'منحنی فوق‌بحرانی ($\\zeta = 2.00$): بازگشت بدون نوسان اما بسیار کندتر از بحرانی',
    ],
    componentsEn: [
      'Underdamped curves ($\\zeta=0.10, 0.25$): decaying oscillations',
      'Critically damped curve ($\\zeta=1.00$): fastest non-oscillatory settling',
      'Overdamped curve ($\\zeta=2.00$): slow monotonic decay',
    ],
    learningGoalFa: 'مشاهده دقیق برتری سرعت آرامش میرایی بحرانی نسبت به فوق‌بحرانی و نقش $\\zeta$ در کنترل دامنه.',
    learningGoalEn: 'Compare settling speed and overshoot across all three viscous damping regimes.',
  },
  {
    id: 'kinematics_phase',
    figureNum: 'نگاره ۲.۵',
    titleFa: 'نمودارهای هم‌زمان جابه‌جایی $u(t)$، سرعت $\\dot{u}(t)$ و شتاب $\\ddot{u}(t)$ و اختلاف فاز $90^\\circ$ و $180^\\circ$',
    titleEn: 'Figure 2.5 · Synchronized Displacement, Velocity & Acceleration Curves + $90^\\circ / 180^\\circ$ Phase Quadrature',
    explanationFa:
      'سه نمودار هم‌محور زمانی در طول دو دوره تناوب کامل ($0 \\le t \\le 2T_n$) به‌همراه نمودار بردارهای چرخان (Phasor) که نشان می‌دهد سرعت $90^\\circ$ ($\\pi/2$) از جابه‌جایی پیش‌فاز و شتاب $180^\\circ$ ($\\pi$) دقیقاً در فاز مخالف جابه‌جایی است.',
    explanationEn:
      'Three vertically aligned kinematic plots over two periods paired with rotating phasor arrows proving velocity leads displacement by $90^\\circ$ and acceleration opposes displacement by $180^\\circ$.',
    componentsFa: [
      'جابه‌جایی $u(t) = u_o\\cos(\\omega_n t)$: قله در $t = 0,\\; \\frac{T_n}{2},\\; T_n$',
      'سرعت $\\dot{u}(t) = -\\omega_n u_o\\sin(\\omega_n t)$: پیش‌فاز $90^\\circ$، بیشینه در $u = 0$',
      'شتاب $\\ddot{u}(t) = -\\omega_n^2 u_o\\cos(\\omega_n t)$: اختلاف فاز $180^\\circ$ با $u(t)$',
      'دیاگرام بردار فاز (Phasor) نشان‌دهنده زوایای عمود و متقابل',
    ],
    componentsEn: [
      'Displacement $u(t) = u_o\\cos(\\omega_n t)$',
      'Velocity $\\dot{u}(t) = -\\omega_n u_o\\sin(\\omega_n t)$ ($+90^\\circ$ phase lead)',
      'Acceleration $\\ddot{u}(t) = -\\omega_n^2 u_o\\cos(\\omega_n t)$ ($180^\\circ$ out of phase)',
      'Rotating phasor diagram illustrating exact phase quadrature',
    ],
    learningGoalFa: 'حذف کامل خطای هم‌زمان پنداشتن بیشینه سرعت و بیشینه جابه‌جایی در تحلیل‌های دینامیکی.',
    learningGoalEn: 'Eliminate confusion between instants of peak displacement, velocity, and acceleration.',
  },
  {
    id: 'energy_cycle',
    figureNum: 'نگاره ۲.۶',
    titleFa: 'اینفوگرافیک و نمودار جریان تبدیل و اتلاف انرژی ($E_K$، $E_S$ و $E_D$) در یک چرخه کامل',
    titleEn: 'Figure 2.6 · Energy Interchange & Viscous Dissipation Infographic Over One Complete Cycle',
    explanationFa:
      'مقایسه دوقلو میان سیستم نامیرا (پایستگی مطلق $E_K + E_S = E_0$ با بسامد $2\\omega_n$) و سیستم میرا ($\\zeta = 0.08$) که تبدیل رفت‌وبرگشتی انرژی کرنشی و جنبشی و نزول پلکانی انرژی مکانیکی کل به سمت گرمای تلف‌شده $E_D$ را نشان می‌دهد.',
    explanationEn:
      'Side-by-side energy plots contrasting exact undamped conservation ($E_K+E_S=E_0$ oscillating at $2\\omega_n$) against viscous stepwise decay into dissipated thermal energy $E_D$.',
    componentsFa: [
      'منحنی انرژی کرنشی $E_S = \\frac{1}{2}ku^2$ (بیشینه در نقاط بازگشت)',
      'منحنی انرژی جنبشی $E_K = \\frac{1}{2}m\\dot{u}^2$ (بیشینه در عبور از تعادل)',
      'منحنی انرژی مکانیکی کل $E_M = E_K + E_S$ (ثابت در نامیرا، پله‌ای نزولی در میرا)',
      'ناحیه انرژی تلف‌شده $E_D = \\int c\\dot{u}^2 dt$ (تبدیل برگشت‌ناپذیر به گرما)',
    ],
    componentsEn: [
      'Elastic strain energy $E_S = \\frac{1}{2}ku^2$ (peaks at reversals)',
      'Kinetic energy $E_K = \\frac{1}{2}m\\dot{u}^2$ (peaks at zero crossings)',
      'Total mechanical energy $E_M$ (flat if undamped, stepwise descending if damped)',
      'Cumulative dissipated energy $E_D$ (irreversible thermal conversion)',
    ],
    learningGoalFa: 'درک عمیق علت فیزیکی کاهش دامنه ارتعاش از دیدگاه کار و انرژی.',
    learningGoalEn: 'Connect amplitude decay directly to mechanical work and viscous power dissipation.',
  },
  {
    id: 'coulomb_vs_viscous_envelope',
    figureNum: 'نگاره ۲.۷',
    titleFa: 'مقایسه علمی پوش دامنه در میرایی کولنی (خطی + ناحیه توقف $\\pm u_F$) و میرایی ویسکوز (نمایی)',
    titleEn: 'Figure 2.7 · Amplitude Envelope Comparison: Coulomb Linear Decay & Dead Zone vs. Viscous Exponential Decay',
    explanationFa:
      'قراردادن مستقیم دو پاسخ زمانی روی هم: میرایی کولنی با پوش دو خط راست با شیب $\\mp 4u_F/T_n$ و قفل‌شدن دائمی درون نوار $[-u_F, +u_F]$ در زمان متناهی، در مقابل میرایی ویسکوز با پوش منحنی نمایی $\\pm u_0 e^{-\\zeta\\omega_n t}$ که مجانباً به صفر میل می‌کند.',
    explanationEn:
      'Direct overlay of Coulomb response (straight-line envelope slope $\\mp 4u_F/T_n$, finite-time stop inside $\\pm u_F$) against viscous response (curved exponential envelope $\\pm u_0 e^{-\\zeta\\omega_n t}$).',
    componentsFa: [
      'پوش خطی میرایی کولنی: $u_{\\text{env}}(t) = u_0 - (4u_F/T_n)t$',
      'ناحیه مرده توقف ($[-u_F, +u_F]$) و تغییرمکان ماندگار نهایی $u_{\\text{stop}}$',
      'پوش نمایی میرایی ویسکوز: $u_{\\text{env}}(t) = u_0 e^{-\\zeta\\omega_n t}$',
      'تأکید بر هم‌زمانی قله‌ها (ثابت ماندن دوره تناوب $T_n$ در میرایی کولنی)',
    ],
    componentsEn: [
      'Coulomb straight-line envelope: $u_0 - (4u_F/T_n)t$',
      'Dead-stop friction zone $[-u_F, +u_F]$ and permanent residual offset $u_{\\text{stop}}$',
      'Viscous curved exponential envelope: $u_0 e^{-\\zeta\\omega_n t}$',
      'Exact period preservation $T = T_n$ in Coulomb friction',
    ],
    learningGoalFa: 'تشخیص چشمی و فوری نوع مکانیزم میرایی سازه از روی رکورد آزمایش ارتعاش آزاد.',
    learningGoalEn: 'Identify whether field decay records are governed by viscous or dry-friction damping.',
  },
];

export const CH02_REFERENCE_TABLES: readonly Ch02ReferenceTable[] = [
  {
    id: 'tbl_1_undamped_vs_damped',
    tableNumberFa: 'جدول ۱',
    tableNumberEn: 'Table 1',
    titleFa: 'مقایسه سیستم ارتعاش آزاد نامیرا و سیستم میرا (ویسکوز زیربحرانی)',
    titleEn: 'Comparison of Undamped vs. Viscously Damped (Underdamped) Free Vibration',
    headersFa: ['ویژگی', 'سیستم نامیرا ($c = 0$)', 'سیستم میرا ($0 < \\zeta < 1$)'],
    headersEn: ['Property', 'Undamped ($c = 0$)', 'Underdamped ($0 < \\zeta < 1$)'],
    rows: [
      {
        cellsFa: ['معادله حرکت', '$m\\ddot{u} + ku = 0$', '$m\\ddot{u} + c\\dot{u} + ku = 0$'],
        cellsEn: ['Equation of motion', '$m\\ddot{u} + ku = 0$', '$m\\ddot{u} + c\\dot{u} + ku = 0$'],
      },
      {
        cellsFa: ['فرکانس نوسان', '$\\omega_n = \\sqrt{k/m}$', '$\\omega_D = \\omega_n\\sqrt{1-\\zeta^2} < \\omega_n$'],
        cellsEn: ['Oscillation frequency', '$\\omega_n = \\sqrt{k/m}$', '$\\omega_D = \\omega_n\\sqrt{1-\\zeta^2} < \\omega_n$'],
      },
      {
        cellsFa: ['دوره تناوب', '$T_n = 2\\pi/\\omega_n$', '$T_D = T_n / \\sqrt{1-\\zeta^2} > T_n$'],
        cellsEn: ['Period', '$T_n = 2\\pi/\\omega_n$', '$T_D = T_n / \\sqrt{1-\\zeta^2} > T_n$'],
      },
      {
        cellsFa: ['تغییر دامنه با زمان', 'ثابت و ابدی ($u_o = \\text{const}$)', 'نزول نمایی با پوش $e^{-\\zeta\\omega_n t}$'],
        cellsEn: ['Amplitude behavior', 'Constant forever ($u_o$)', 'Exponential decay $e^{-\\zeta\\omega_n t}$'],
      },
      {
        cellsFa: ['انرژی مکانیکی کل', 'پایسته ($E_K + E_S = E_0$)', 'کاهشی با نرخ $-c\\dot{u}^2 \\le 0$'],
        cellsEn: ['Total mechanical energy', 'Conserved ($E_0$)', 'Decreasing at rate $-c\\dot{u}^2 \\le 0$'],
      },
      {
        cellsFa: ['واقعیت مهندسی', 'مدل ایده‌آل برای تعیین سریع $T_n$', 'مدل واقعی تمام ساختمان‌ها و پل‌ها'],
        cellsEn: ['Engineering reality', 'Idealization for quick $T_n$ calc', 'Realistic model of real structures'],
      },
    ],
  },
  {
    id: 'tbl_2_three_regimes',
    tableNumberFa: 'جدول ۲',
    tableNumberEn: 'Table 2',
    titleFa: 'مقایسه سه حالت میرایی ویسکوز: زیربحرانی، بحرانی و فوق‌بحرانی',
    titleEn: 'Comparison of Underdamped, Critically Damped & Overdamped Regimes',
    headersFa: ['معیار مقایسه', 'زیربحرانی (Underdamped)', 'بحرانی (Critically Damped)', 'فوق‌بحرانی (Overdamped)'],
    headersEn: ['Criterion', 'Underdamped', 'Critically Damped', 'Overdamped'],
    rows: [
      {
        cellsFa: ['محدوده $\\zeta$ و $c$', '$0 < \\zeta < 1$ ($c < c_{\\text{cr}}$)', '$\\zeta = 1$ ($c = c_{\\text{cr}}$)', '$\\zeta > 1$ ($c > c_{\\text{cr}}$)'],
        cellsEn: ['Range of $\\zeta, c$', '$0 < \\zeta < 1$ ($c < c_{\\text{cr}}$)', '$\\zeta = 1$ ($c = c_{\\text{cr}}$)', '$\\zeta > 1$ ($c > c_{\\text{cr}}$)'],
      },
      {
        cellsFa: ['ریشه‌های مشخصه $s_{1,2}$', 'مختلط مزدوج: $-\\zeta\\omega_n \\pm i\\omega_D$', 'حقیقی مضاعف: $-\\omega_n, -\\omega_n$', 'دو حقیقی منفی متمایز'],
        cellsEn: ['Characteristic roots', 'Complex conjugate $-\\zeta\\omega_n \\pm i\\omega_D$', 'Repeated real $-\\omega_n$', 'Two distinct negative reals'],
      },
      {
        cellsFa: ['ماهیت حرکت', 'نوسانی با زوال نمایی', 'غیرنوسانی — سریع‌ترین بازگشت', 'غیرنوسانی — بازگشت کند و کش‌دار'],
        cellsEn: ['Motion nature', 'Oscillatory decaying', 'Non-oscillatory, fastest return', 'Non-oscillatory, sluggish return'],
      },
      {
        cellsFa: ['عبور از صفر (از سکون)', 'بی‌نهایت بار با دامنه کاهشی', 'هیچ‌گاه از صفر عبور نمی‌کند', 'هیچ‌گاه از صفر عبور نمی‌کند'],
        cellsEn: ['Zero crossings (from rest)', 'Repeatedly with decaying peaks', 'Never crosses zero', 'Never crosses zero'],
      },
      {
        cellsFa: ['کاربرد سازه‌ای', 'کلیه ساختمان‌ها، پل‌ها و برج‌ها ($2\\text{–}10\\%$)', 'مرجع تعریف $\\zeta$، حسگرها و ضربه‌گیرها', 'میراگرهای سیال بسیار غلیظ / آرام‌بندها'],
        cellsEn: ['Engineering role', 'All buildings, bridges ($2\\text{–}10\\%$)', 'Benchmark $c_{\\text{cr}}$, sensors, dampers', 'Heavy fluid snubbers / door closers'],
      },
    ],
  },
  {
    id: 'tbl_3_viscous_vs_coulomb',
    tableNumberFa: 'جدول ۳',
    tableNumberEn: 'Table 3',
    titleFa: 'مقایسه جامع میرایی ویسکوز و میرایی اصطکاکی کولنی',
    titleEn: 'Comprehensive Comparison of Viscous vs. Coulomb Dry-Friction Damping',
    headersFa: ['معیار مقایسه', 'میرایی ویسکوز (Viscous)', 'میرایی کولنی (Coulomb Dry Friction)'],
    headersEn: ['Criterion', 'Viscous Damping', 'Coulomb Dry-Friction Damping'],
    rows: [
      {
        cellsFa: ['قانون نیروی میرایی', 'متناسب با سرعت: $f_D = c\\dot{u}$', 'مقدار ثابت مخالف سرعت: $F\\operatorname{sgn}(\\dot{u})$'],
        cellsEn: ['Force law', 'Proportional to velocity: $c\\dot{u}$', 'Constant opposing speed: $F\\operatorname{sgn}(\\dot{u})$'],
      },
      {
        cellsFa: ['خطی بودن معادله', 'خطی با ضرایب ثابت', 'غیرخطی (تکه‌به‌تکه خطی در هر نیم‌چرخه)'],
        cellsEn: ['Linearity', 'Linear constant-coefficient ODE', 'Nonlinear (piecewise linear per half-cycle)'],
      },
      {
        cellsFa: ['شکل پوش دامنه', 'منحنی نمایی ($u_0 e^{-\\zeta\\omega_n t}$)', 'خط راست ($u_0 - \\frac{4u_F}{T_n}t$)'],
        cellsEn: ['Amplitude envelope', 'Exponential curve ($u_0 e^{-\\zeta\\omega_n t}$)', 'Straight line ($u_0 - \\frac{4u_F}{T_n}t$)'],
      },
      {
        cellsFa: ['افت دامنه در هر چرخه', 'نسبت ثابت ($u_{i+1}/u_i = e^{-\\delta}$)', 'مقدار مطلق ثابت ($u_i - u_{i+1} = 4u_F$)'],
        cellsEn: ['Decay per cycle', 'Constant ratio ($e^{-\\delta}$)', 'Constant arithmetic drop ($4u_F$)'],
      },
      {
        cellsFa: ['اثر بر دوره تناوب', 'افزایش جزئی: $T_D = T_n/\\sqrt{1-\\zeta^2}$', 'بدون هیچ تغییری: دقیقاً $T = T_n$'],
        cellsEn: ['Effect on period', 'Lengthens slightly: $T_D > T_n$', 'No change whatsoever: exact $T = T_n$'],
      },
      {
        cellsFa: ['وضعیت نهایی و توقف', 'مجانبی تا $t \\to \\infty$ به مرکز $u = 0$', 'توقف کامل در زمان متناهی با پسماند $|u_{\\text{stop}}| \\le u_F$'],
        cellsEn: ['Final resting state', 'Asymptotic to $u = 0$ as $t \\to \\infty$', 'Finite-time dead stop with $|u_{\\text{stop}}| \\le u_F$'],
      },
    ],
  },
  {
    id: 'tbl_4_frequencies_periods',
    tableNumberFa: 'جدول ۴',
    tableNumberEn: 'Table 4',
    titleFa: 'مقایسه فرکانس طبیعی، فرکانس طبیعی میرا و دوره تناوب (و میزان حساسیت به $\\zeta$)',
    titleEn: 'Comparison of Natural Frequency, Damped Frequency & Period',
    headersFa: ['کمیت', 'فرمول', 'واحد SI', 'تأثیر در $\\zeta = 5\\%$', 'تأثیر در $\\zeta = 20\\%$'],
    headersEn: ['Quantity', 'Formula', 'SI Unit', 'At $\\zeta = 5\\%$', 'At $\\zeta = 20\\%$'],
    rows: [
      {
        cellsFa: ['فرکانس زاویه‌ای طبیعی', '$\\omega_n = \\sqrt{k/m}$', '$\\text{rad/s}$', 'مرجع ($1.000\\,\\omega_n$)', 'مرجع ($1.000\\,\\omega_n$)'],
        cellsEn: ['Natural circular freq.', '$\\omega_n = \\sqrt{k/m}$', '$\\text{rad/s}$', 'Ref. ($1.000\\,\\omega_n$)', 'Ref. ($1.000\\,\\omega_n$)'],
      },
      {
        cellsFa: ['فرکانس چرخه‌ای طبیعی', '$f_n = \\omega_n/(2\\pi)$', '$\\text{Hz}$', 'مرجع ($1.000\\,f_n$)', 'مرجع ($1.000\\,f_n$)'],
        cellsEn: ['Natural cyclic freq.', '$f_n = \\omega_n/(2\\pi)$', '$\\text{Hz}$', 'Ref. ($1.000\\,f_n$)', 'Ref. ($1.000\\,f_n$)'],
      },
      {
        cellsFa: ['دوره تناوب طبیعی', '$T_n = 2\\pi\\sqrt{m/k}$', '$\\text{s}$', 'مرجع ($1.000\\,T_n$)', 'مرجع ($1.000\\,T_n$)'],
        cellsEn: ['Natural period', '$T_n = 2\\pi\\sqrt{m/k}$', '$\\text{s}$', 'Ref. ($1.000\\,T_n$)', 'Ref. ($1.000\\,T_n$)'],
      },
      {
        cellsFa: ['فرکانس زاویه‌ای میرا', '$\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$', '$\\text{rad/s}$', '$0.9987\\,\\omega_n$ ($-0.13\\%$)', '$0.9798\\,\\omega_n$ ($-2.02\\%$)'],
        cellsEn: ['Damped circular freq.', '$\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$', '$\\text{rad/s}$', '$0.9987\\,\\omega_n$ ($-0.13\\%$)', '$0.9798\\,\\omega_n$ ($-2.02\\%$)'],
      },
      {
        cellsFa: ['دوره تناوب میرا', '$T_D = T_n/\\sqrt{1-\\zeta^2}$', '$\\text{s}$', '$1.0013\\,T_n$ ($+0.13\\%$)', '$1.0206\\,T_n$ ($+2.06\\%$)'],
        cellsEn: ['Damped natural period', '$T_D = T_n/\\sqrt{1-\\zeta^2}$', '$\\text{s}$', '$1.0013\\,T_n$ ($+0.13\\%$)', '$1.0206\\,T_n$ ($+2.06\\%$)'],
      },
    ],
  },
  {
    id: 'tbl_5_energy_behavior',
    tableNumberFa: 'جدول ۵',
    tableNumberEn: 'Table 5',
    titleFa: 'مقایسه رفتار و بیلان انرژی در سیستم‌های نامیرا، ویسکوز و کولنی',
    titleEn: 'Energy Behavior & Dissipation Comparison Across Free-Vibration Systems',
    headersFa: ['نوع سیستم', 'انرژی مکانیکی کل $E_M(t)$', 'نرخ اتلاف انرژی', 'انرژی نهایی در $t \\to \\infty$'],
    headersEn: ['System Type', 'Total Mechanical Energy $E_M(t)$', 'Dissipation Rate', 'Final Energy State'],
    rows: [
      {
        cellsFa: ['نامیرا ($c = 0$)', 'ثابت: $E_M(t) = E_0$', '$0$ (بدون اتلاف)', 'تبادل ابدی $E_K \\leftrightarrow E_S = E_0$'],
        cellsEn: ['Undamped ($c=0$)', 'Constant: $E_M(t) = E_0$', '$0$ (conserved)', 'Perpetual $E_K \\leftrightarrow E_S$ exchange'],
      },
      {
        cellsFa: ['ویسکوز زیربحرانی', 'نزولی پله‌ای نرم؛ کاهش $1-e^{-2\\delta}$ در هر چرخه', '$P_D = c\\dot{u}^2$ (بیشینه در $u=0$)', '$E_M \\to 0$ و کل $E_0$ به گرما تبدیل می‌شود'],
        cellsEn: ['Viscous underdamped', 'Smooth stepwise drop; $1-e^{-2\\delta}$/cycle', '$c\\dot{u}^2$ (peaks at $u=0$)', '$E_M \\to 0$; 100% converted to heat'],
      },
      {
        cellsFa: ['ویسکوز بحرانی / فوق‌بحرانی', 'نزول یکنواخت بدون نوسان انرژی', '$P_D = c\\dot{u}^2 \\ge 0$', '$E_M \\to 0$ بدون هیچ بازگشت انرژی کرنشی'],
        cellsEn: ['Critical / Overdamped', 'Monotonic decay without cycling', '$c\\dot{u}^2 \\ge 0$', '$E_M \\to 0$ monotonically'],
      },
      {
        cellsFa: ['اصطکاکی کولنی', 'کاهش به اندازه کار اصطکاک $F\\cdot d$ در هر نیم‌چرخه', '$P_D = F|\\dot{u}|$ (خطی با سرعت)', 'توقف در $t_{\\text{stop}}$ با انرژی کرنشی محبوس $\\frac{1}{2}ku_{\\text{stop}}^2$'],
        cellsEn: ['Coulomb friction', 'Drops by $F\\cdot d$ per half-cycle', '$F|\\dot{u}|$ (linear in speed)', 'Halts at $t_{\\text{stop}}$ with trapped $\\frac{1}{2}ku_{\\text{stop}}^2$'],
      },
    ],
  },
  {
    id: 'tbl_6_si_symbols',
    tableNumberFa: 'جدول ۶',
    tableNumberEn: 'Table 6',
    titleFa: 'فهرست جامع نمادها، تعریف فیزیکی و واحدهای استاندارد SI (فصل دوم چوپرا)',
    titleEn: 'Master Nomenclature, Physical Definitions & SI Units (Chopra Ch. 2)',
    headersFa: ['نماد', 'تعریف فیزیکی', 'واحد استاندارد SI', 'واحد رایج عمرانی'],
    headersEn: ['Symbol', 'Physical Definition', 'Standard SI Unit', 'Common Structural Unit'],
    rows: [
      { cellsFa: ['$u(t),\\; \\dot{u}(t),\\; \\ddot{u}(t)$', 'جابه‌جایی، سرعت و شتاب نسبی', '$\\text{m},\\; \\text{m/s},\\; \\text{m/s}^2$', '$\\text{mm},\\; \\text{m/s},\\; g$'], cellsEn: ['$u, \\dot{u}, \\ddot{u}$', 'Displacement, velocity, acceleration', '$\\text{m},\\; \\text{m/s},\\; \\text{m/s}^2$', '$\\text{mm},\\; \\text{m/s},\\; g$'] },
      { cellsFa: ['$m$', 'جرم متمرکز مؤثر سیستم', '$\\text{kg}$', '$\\text{t} = 10^3\\,\\text{kg}$'], cellsEn: ['$m$', 'Effective lumped mass', '$\\text{kg}$', '$\\text{t}$ ($10^3\\,\\text{kg}$)'] },
      { cellsFa: ['$k$', 'سختی الاستیک جانبی معادل', '$\\text{N/m}$', '$\\text{kN/m}$ یا $\\text{kN/mm}$'], cellsEn: ['$k$', 'Equivalent elastic lateral stiffness', '$\\text{N/m}$', '$\\text{kN/m}$'] },
      { cellsFa: ['$c,\\; c_{\\text{cr}}$', 'ضریب میرایی ویسکوز و میرایی بحرانی', '$\\text{N}\\cdot\\text{s/m}$', '$\\text{kN}\\cdot\\text{s/m}$'], cellsEn: ['$c, c_{\\text{cr}}$', 'Viscous & critical damping coeff.', '$\\text{N}\\cdot\\text{s/m}$', '$\\text{kN}\\cdot\\text{s/m}$'] },
      { cellsFa: ['$\\omega_n,\\; \\omega_D$', 'فرکانس زاویه‌ای طبیعی نامیرا و میرا', '$\\text{rad/s}$', '$\\text{rad/s}$'], cellsEn: ['$\\omega_n, \\omega_D$', 'Undamped & damped circular freq.', '$\\text{rad/s}$', '$\\text{rad/s}$'] },
      { cellsFa: ['$f_n,\\; f_D$', 'فرکانس چرخه‌ای طبیعی نامیرا و میرا', '$\\text{Hz}$ ($\\text{s}^{-1}$)', '$\\text{Hz}$'], cellsEn: ['$f_n, f_D$', 'Undamped & damped cyclic freq.', '$\\text{Hz}$', '$\\text{Hz}$'] },
      { cellsFa: ['$T_n,\\; T_D$', 'دوره تناوب طبیعی نامیرا و میرا', '$\\text{s}$', '$\\text{s}$'], cellsEn: ['$T_n, T_D$', 'Undamped & damped natural period', '$\\text{s}$', '$\\text{s}$'] },
      { cellsFa: ['$\\zeta,\\; \\delta$', 'نسبت میرایی و کاهش لگاریتمی', 'بی‌بعد (—)', 'درصد ($\\%$) برای $\\zeta$'], cellsEn: ['$\\zeta, \\delta$', 'Damping ratio & log decrement', 'Dimensionless', '$\%$ for $\\zeta$'] },
      { cellsFa: ['$E_K,\\; E_S,\\; E_D$', 'انرژی جنبشی، کرنشی و تلف‌شده', '$\\text{J}$ ($\\text{N}\\cdot\\text{m}$)', '$\\text{kJ}$ ($\\text{kN}\\cdot\\text{m}$)'], cellsEn: ['$E_K, E_S, E_D$', 'Kinetic, strain & dissipated energy', '$\\text{J}$', '$\\text{kJ}$'] },
      { cellsFa: ['$\\mu_f,\\; F,\\; u_F$', 'ضریب اصطکاک، نیروی اصطکاک و تغییرمکان $F/k$', '— · $\\text{N}$ · $\\text{m}$', '— · $\\text{kN}$ · $\\text{mm}$'], cellsEn: ['$\\mu_f, F, u_F$', 'Friction coeff., force & offset $F/k$', '— · $\\text{N}$ · $\\text{m}$', '— · $\\text{kN}$ · $\\text{mm}$'] },
    ],
  },
];

export const CH02_SEISMIC_BRIDGE: readonly Ch02SeismicBridgeItem[] = [
  {
    id: 'seis_1_freq',
    questionFa: '۱. چرا فرکانس طبیعی ($f_n$) و دوره تناوب ($T_n$) در مهندسی زلزله سرنوشت‌ساز است؟',
    questionEn: '1. Why are natural frequency ($f_n$) and period ($T_n$) decisive in earthquake engineering?',
    explanationFa:
      'امواج زلزله انرژی خود را به شکل یکنواخت در همه فرکانس‌ها توزیع نمی‌کنند، بلکه در بازه‌های خاصی از دوره تناوب (بسته به نوع خاک، فاصله از گسل و بزرگا) متمرکزند. اگر دوره تناوب طبیعی ساختمان $T_n$ نزدیک به دوره تناوب غالب زمین باشد، پدیده هم‌نوسانی و تشدید رخ می‌دهد و پاسخ سازه به‌شدت بزرگ‌نمایی می‌شود. به همین دلیل در تمام آیین‌نامه‌های لرزه‌ای، نخستین عددی که مهندس سازه برای تعیین نیروی زلزله محاسبه می‌کند $T_n$ است.',
    explanationEn:
      'Earthquake ground motions concentrate energy in specific period bands governed by soil and fault physics. When a building’s $T_n$ approaches the site’s dominant period, severe amplification occurs—making $T_n$ the very first parameter evaluated in seismic design.',
    keyRelationTex: 'T_n = 2\\pi\\sqrt{\\frac{m}{k}} \\quad \\text{(شناسه اصلی در ورود به ارزیابی لرزه‌ای)}',
  },
  {
    id: 'seis_2_mk',
    questionFa: '۲. جرم و سختی یک ساختمان چگونه شخصیت ارتعاشی آن را تعیین می‌کنند؟',
    questionEn: '2. How do a building’s mass and stiffness shape its vibrational character?',
    explanationFa:
      'ساختمان‌های کوتاه و دارای دیوار برشی (سختی $k$ زیاد، جرم $m$ کم) دوره تناوب کوتاه ($T_n \\approx 0.1\\text{–}0.4\\,\\text{s}$) و نوسان تند دارند؛ در مقابل، برج‌های بلند و قاب‌های خمشی منعطف (جرم زیاد و سختی جانبی کمتر) دوره تناوب بلند ($T_n \\approx 1.5\\text{–}5.0\\,\\text{s}$) و نوسان آهسته دارند. هرگونه تغییر معماری مانند افزودن تجهیزات سنگین روی بام (افزایش $m$) یا اضافه کردن مهاربند و دیوار برشی (افزایش $k$) مستقیماً شناسنامه ارتعاشی سازه را جابه‌جا می‌کند.',
    explanationEn:
      'Short shear-wall buildings (high $k$, low $m$) vibrate rapidly ($T_n \\approx 0.1\\text{–}0.4\\,\\text{s}$), whereas tall flexible frames sway slowly ($1.5\\text{–}5\\,\\text{s}$). Adding roof mass or stiffening with braces directly shifts this signature.',
    keyRelationTex: 'k\\uparrow \\implies T_n\\downarrow,\\qquad m\\uparrow \\implies T_n\\uparrow',
  },
  {
    id: 'seis_3_damping',
    questionFa: '۳. میرایی چه نقشی در رفتار دینامیکی سازه ایفا می‌کند؟',
    questionEn: '3. What role does damping play in real structural response?',
    explanationFa:
      'با وجود آنکه نسبت میرایی سازه‌های عمرانی کوچک است ($2\\%$ تا $5\\%$) و تقریباً هیچ تغییری در زمان تناوب ($T_D \\approx T_n$) ایجاد نمی‌کند، همین میرایی کوچک مهم‌ترین «ترمز انرژی» سازه است. میرایی هم جلوی رشد نامحدود دامنه در تشدید را می‌گیرد و هم تعداد چرخه‌های پس‌لرزش آسیب‌زا را پس از پایان پالس اصلی زلزله به‌شدت کاهش می‌دهد. افزودن میراگرهای ویسکوز یا اصطکاکی در مقاوم‌سازی لرزه‌ای دقیقاً با هدف افزایش این ظرفیت اتلاف انرژی انجام می‌شود.',
    explanationEn:
      'Although small ($2\\text{–}5\\%$) and negligible in shifting $T_n$, damping acts as the structure’s primary energy brake—capping peak amplifications and rapidly suppressing post-shock oscillations.',
    keyRelationTex: '\\zeta \\uparrow \\implies \\text{کاهش سریع دامنه و اتلاف انرژی } \\frac{\\Delta E}{E} \\approx 4\\pi\\zeta',
  },
  {
    id: 'seis_4_prereq',
    questionFa: '۴. چرا شناخت ارتعاش آزاد پیش‌نیاز اجباری تحلیل پاسخ لرزه‌ای است؟',
    questionEn: '4. Why is free vibration a mandatory prerequisite to seismic response analysis?',
    explanationFa:
      'در معادلات دیفرانسیل خطی، پاسخ کامل سازه تحت هر بار خارجی یا زلزله از ترکیب پاسخ همگن (ارتعاش آزاد) و پاسخ خصوصی تشکیل می‌شود. مهم‌تر از آن، تنها دو پارامتر استخراج‌شده در همین فصل یعنی $T_n$ (یا $\\omega_n$) و $\\zeta$ برای توصیف کامل پاسخ لرزه‌ای یک سازه خطی یک‌درجه‌آزادی کفایت می‌کنند؛ یعنی دو ساختمان با مصالح و ابعاد کاملاً متفاوت اما با $T_n$ و $\\zeta$ یکسان، تاریخچه جابه‌جایی لرزه‌ای یکسانی تجربه خواهند کرد.',
    explanationEn:
      'In linear dynamics, total forced response builds directly upon the homogeneous (free-vibration) solution. Crucially, the two parameters defined here—$T_n$ and $\\zeta$—uniquely govern the entire seismic response of any linear SDOF system.',
    keyRelationTex: '\\ddot{u} + 2\\zeta\\omega_n\\dot{u} + \\omega_n^2 u = -\\ddot{u}_g(t) \\quad \\text{(فقط تابع } \\omega_n, \\zeta\\text{)}',
  },
  {
    id: 'seis_5_testing',
    questionFa: '۵. آزمایش ارتعاش آزاد چگونه ویژگی‌های واقعی یک سازه ساخته‌شده را آشکار می‌کند؟',
    questionEn: '5. How does free-vibration testing measure real as-built structural properties?',
    explanationFa:
      'مدل‌های کامپیوتری معمولاً به‌دلیل نادیده‌گرفتن سختی دیوارهای غیرسازه‌ای، ترک‌خوردگی بتن و اندرکنش خاک، خطایی در برآورد $T_n$ و $\\zeta$ دارند. مهندسان با انجام «آزمون کشش و رهاسازی» (Pull-back Test) یا ثبت «ارتعاشات محیطی و پسازلزله» (Ambient / Ring-Down Monitoring) به کمک شتاب‌سنج، فاصله زمانی قله‌ها ($T_D \\approx T_n$) و نسبت افت قله‌ها (کاهش لگاریتمی $\\delta \\to \\zeta$) را مستقیماً اندازه‌گیری کرده و مدل تحلیلی را کالیبره می‌کنند.',
    explanationEn:
      'Analytical models miss partition stiffness, cracking, and soil flexibility. Pull-back release tests and post-event ring-down accelerometer records directly yield $T_D \\approx T_n$ and $\\zeta$ via logarithmic decrement to calibrate structural models.',
    keyRelationTex: 'T_n \\approx T_D = \\frac{\\Delta t}{j},\\qquad \\zeta \\approx \\frac{1}{2\\pi j}\\ln\\!\\left(\\frac{u_i}{u_{i+j}}\\right)',
  },
];

export const CH02_MISCONCEPTIONS: readonly Ch02MisconceptionItem[] = [
  {
    id: 'mis_1',
    index: 1,
    topicFa: 'اشتباه‌گرفتن فرکانس زاویه‌ای ($\\omega_n$) و فرکانس چرخه‌ای ($f_n$)',
    topicEn: 'Confusing Angular Frequency ($\\omega_n$) with Cyclic Frequency ($f_n$)',
    misconceptionFa:
      'دانشجو حاصل $\\sqrt{k/m}$ را مستقیماً به عنوان فرکانس بر حسب هرتز ($\\text{Hz}$) گزارش می‌کند یا در رابطه $T_n = 1/f_n$ به جای $f_n$ مقدار $\\omega_n$ را قرار می‌دهد.',
    misconceptionEn:
      'Reporting $\\sqrt{k/m}$ directly in Hertz or computing $T_n = 1/\\omega_n$ instead of $2\\pi/\\omega_n$.',
    correctionFa:
      'رابطه $\\sqrt{k/m}$ همیشه فرکانس زاویه‌ای $\\omega_n$ بر حسب رادیان بر ثانیه ($\\text{rad/s}$) می‌دهد. برای تبدیل به هرتز (چرخه بر ثانیه) باید حتماً بر $2\\pi$ تقسیم شود: $f_n = \\omega_n / (2\\pi)$ و $T_n = 2\\pi / \\omega_n$.',
    correctionEn:
      '$\\sqrt{k/m}$ always outputs $\\omega_n$ in $\\text{rad/s}$. Always divide by $2\\pi$ to obtain Hertz: $f_n = \\omega_n/(2\\pi)$.',
    miniExampleFa: 'اگر $\\omega_n = 12.57\\,\\text{rad/s}$ باشد، $f_n = 12.57 / (2\\pi) = 2.00\\,\\text{Hz}$ و $T_n = 0.50\\,\\text{s}$ است (نه $1/12.57 = 0.08\\,\\text{s}$!).',
    miniExampleEn: 'If $\\omega_n = 12.57\\,\\text{rad/s}$, then $f_n = 2.00\\,\\text{Hz}$ and $T_n = 0.50\\,\\text{s}$ (not $0.08\\,\\text{s}$!).',
  },
  {
    id: 'mis_2',
    index: 2,
    topicFa: 'اشتباه‌گرفتن فرکانس طبیعی نامیرا ($\\omega_n$) و فرکانس طبیعی میرا ($\\omega_D$)',
    topicEn: 'Confusing Undamped ($\omega_n$) and Damped ($\omega_D$) Natural Frequency',
    misconceptionFa:
      'تصور اینکه در معادله پاسخ زیربحرانی $u(t)$، عبارت داخل $\\cos$ و $\\sin$ همچنان $\\omega_n t$ است یا در نمایی $e^{-\\zeta\\omega_D t}$ از $\\omega_D$ استفاده می‌شود.',
    misconceptionEn:
      'Writing $\\cos(\\omega_n t)$ inside the damped solution or putting $\\omega_D$ inside the decay exponent $e^{-\\zeta\\omega_n t}$.',
    correctionFa:
      'نوسان واقعی با فرکانس میرا $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ رخ می‌دهد ($\\cos\\omega_D t$ و $\\sin\\omega_D t$)، اما نرخ زوال نمایی دقیقاً با $\\omega_n$ تعیین می‌شود ($e^{-\\zeta\\omega_n t}$).',
    correctionEn:
      'Oscillation occurs at $\\omega_D = \\omega_n\\sqrt{1-\\zeta^2}$ inside $\\cos/\\sin$, whereas the decay exponent always uses $\\omega_n$: $e^{-\\zeta\\omega_n t}$.',
    miniExampleFa: 'برای $\\omega_n = 10\\,\\text{rad/s}$ و $\\zeta = 0.6$: نرخ زوال $-\\zeta\\omega_n = -6\\,\\text{s}^{-1}$ اما بسامد نوسان $\\omega_D = 10\\sqrt{1-0.36} = 8\\,\\text{rad/s}$ است.',
    miniExampleEn: 'At $\\omega_n=10\\,\\text{rad/s}, \\zeta=0.6$: decay rate is $-6\\,\\text{s}^{-1}$, while oscillation frequency is $\\omega_D = 8\\,\\text{rad/s}$.',
  },
  {
    id: 'mis_3',
    index: 3,
    topicFa: 'درک نادرست از نسبت میرایی ($\\zeta$) و جایگذاری درصد به جای عدد اعشاری',
    topicEn: 'Misinterpreting Damping Ratio ($\\zeta$) & Plugging Percent Instead of Decimal',
    misconceptionFa:
      'قرار دادن عدد $5$ (به جای $0.05$) برای میرایی ۵ درصد در فرمول‌ها، یا تصور اینکه ضریب $c$ به‌تنهایی مشخص می‌کند سازه «کم‌میرا» است یا «پُرمیرا».',
    misconceptionEn:
      'Substituting $\\zeta = 5$ instead of $0.05$ for 5% damping, or judging damping severity from raw $c$ alone.',
    correctionFa:
      'مقدار $c$ بدون مقایسه با $c_{\\text{cr}} = 2\\sqrt{km}$ معنایی ندارد؛ ممکن است $c = 50\\,\\text{kN}\\cdot\\text{s/m}$ برای یک سازه سبک فوق‌بحرانی و برای یک پل سنگین زیربحرانی $1\\%$ باشد. همچنین $\\zeta$ در تمام فرمول‌ها عدد اعشاری بی‌بعد است.',
    correctionEn:
      'Raw $c$ is meaningless without $c_{\\text{cr}} = 2\\sqrt{km}$. Always insert decimal $\\zeta$ (e.g., $0.05$) into equations.',
    miniExampleFa: 'میرایی $5\\%$ یعنی $\\zeta = 0.05$ و $e^{-2\\pi(0.05)} = 0.730$؛ اگر اشتباهاً $5$ بگذارید $e^{-31.4} \\approx 2\\times 10^{-14}$ به دست می‌آید!',
    miniExampleEn: 'At 5% damping, $e^{-2\\pi(0.05)} = 0.730$; mistakenly entering $5$ gives $2\\times 10^{-14}$.',
  },
  {
    id: 'mis_4',
    index: 4,
    topicFa: 'اشتباه در تعیین شرایط اولیه و ضریب جمله $\\sin(\\omega_D t)$ در حالت میرا',
    topicEn: 'Errors in Initial Conditions & the Damped $\\sin(\\omega_D t)$ Coefficient',
    misconceptionFa:
      'فرض اینکه در سیستم میرا اگر $\\dot{u}(0) = 0$ باشد، ضریب $\\sin(\\omega_D t)$ صفر می‌شود و پاسخ به $u(0)e^{-\\zeta\\omega_n t}\\cos(\\omega_D t)$ ساده می‌شود.',
    misconceptionEn:
      'Assuming $\\dot{u}(0)=0$ eliminates the $\\sin(\\omega_D t)$ term in underdamped free vibration.',
    correctionFa:
      'خیر! چون مشتق $e^{-\\zeta\\omega_n t}\\cos(\\omega_D t)$ در $t=0$ برابر $-\\zeta\\omega_n u(0) \\ne 0$ است، برای آنکه سرعت اولیه دقیقاً صفر بماند، حتماً جمله $\\frac{\\zeta\\omega_n u(0)}{\\omega_D}\\sin(\\omega_D t)$ ضروری است!',
    correctionEn:
      'False! Because $\\frac{d}{dt}[e^{-\\zeta\\omega_n t}\\cos\\omega_D t]_{t=0} = -\\zeta\\omega_n \\ne 0$, the term $\\frac{\\zeta\\omega_n u(0)}{\\omega_D}\\sin(\\omega_D t)$ is mandatory to enforce $\\dot{u}(0)=0$.',
    miniExampleFa: 'برای $\\dot{u}(0)=0$، پاسخ دقیق $u(t) = u(0)e^{-\\zeta\\omega_n t}\\!\\left(\\cos\\omega_D t + \\frac{\\zeta}{\\sqrt{1-\\zeta^2}}\\sin\\omega_D t\\right)$ است.',
    miniExampleEn: 'With $\\dot{u}(0)=0$, exact response is $u(0)e^{-\\zeta\\omega_n t}(\\cos\\omega_D t + \\frac{\\zeta}{\\sqrt{1-\\zeta^2}}\\sin\\omega_D t)$.',
  },
  {
    id: 'mis_5',
    index: 5,
    topicFa: 'تفسیر اشتباه زاویه فاز ($\\phi$) و ناحیه تابع $\\arctan$',
    topicEn: 'Misinterpreting Phase Angle ($\\phi$) & Quadrant Ambiguity of $\\arctan$',
    misconceptionFa:
      'محاسبه $\\phi = \\arctan\\bigl(\\frac{\\dot{u}(0)}{\\omega_n u(0)}\\bigr)$ بدون توجه به علامت صورت و مخرج، که وقتی $u(0) < 0$ باشد زاویه فاز را $180^\\circ$ غلط می‌دهد.',
    misconceptionEn:
      'Evaluating $\\arctan(\\dot{u}(0)/(\\omega_n u(0)))$ blindly without checking quadrant signs when $u(0) < 0$.',
    correctionFa:
      'زاویه فاز $\\phi$ تعیین‌کننده جابه‌جایی زمانی قله اول است و باید از $\\operatorname{atan2}(\\dot{u}(0)/\\omega_n, u(0))$ تعیین شود تا در ربع صحیح قرار گیرد. همچنین قله اول در لحظه $t = \\phi/\\omega_n$ رخ می‌دهد.',
    correctionEn:
      'Always use two-argument $\\operatorname{atan2}(\\dot{u}(0)/\\omega_n, u(0))$ to place $\\phi$ in the exact quadrant.',
    miniExampleFa: 'اگر $u(0) = -10\\,\\text{mm}$ و $\\dot{u}(0) = 0$ باشد، $\\phi = \\pi$ ($180^\\circ$) است نه $0^\\circ$؛ زیرا $u(0) = u_o\\cos(\\pi) = -u_o$.',
    miniExampleEn: 'For $u(0)=-10\\,\\text{mm}, \\dot{u}(0)=0$, $\\phi = \\pi$ ($180^\\circ$), not $0^\\circ$.',
  },
  {
    id: 'mis_6',
    index: 6,
    topicFa: 'تصور نادرست درباره اثر زیاد میرایی ساختمانی بر کاهش فرکانس طبیعی',
    topicEn: 'Overestimating How Much Typical Structural Damping Shifts Frequency',
    misconceptionFa:
      'این باور که اگر نسبت میرایی ساختمانی از $2\\%$ به $10\\%$ (پنج برابر) افزایش یابد، فرکانس طبیعی آن نیز به‌طور محسوسی کاهش می‌یابد.',
    misconceptionEn:
      'Believing that increasing building damping from $2\\%$ to $10\\%$ significantly reduces natural frequency.',
    correctionFa:
      'چون $\\zeta$ به توان دو زیر رادیکال ظاهر می‌شود ($\\sqrt{1 - \\zeta^2}$)، در $\\zeta = 0.05$ تغییر فرکانس فقط $0.125\\%$ و حتی در $\\zeta = 0.10$ تنها $0.50\\%$ است! میرایی سازه‌ای بر دامنه اثر عظیم دارد، اما بر فرکانس تقریباً بی‌اثر است.',
    correctionEn:
      'Because $\\zeta$ appears squared inside $\\sqrt{1-\\zeta^2}$, at $\\zeta=5\\%$ frequency drops by $0.125\\%$ and at $\\zeta=10\\%$ by only $0.50\\%$.',
    miniExampleFa: 'برای $\\zeta = 0.10$: $\\omega_D / \\omega_n = \\sqrt{1 - 0.01} = 0.9950$ (تفاوت کمتر از نیم درصد!).',
    miniExampleEn: 'At $\\zeta=0.10$: $\\omega_D/\\omega_n = \\sqrt{0.99} = 0.9950$ ($<0.5\\%$ shift).',
  },
  {
    id: 'mis_7',
    index: 7,
    topicFa: 'اشتباه در تشخیص لحظه بیشینه سرعت و بیشینه جابه‌جایی',
    topicEn: 'Confusing the Instants of Maximum Velocity and Maximum Displacement',
    misconceptionFa:
      'تصور اینکه در لحظه بیشینه جابه‌جایی ($u = u_o$) سرعت نیز بیشینه است یا شتاب صفر می‌شود.',
    misconceptionEn:
      'Thinking peak velocity coincides with peak displacement, or that acceleration is zero at maximum displacement.',
    correctionFa:
      'دقیقاً برعکس! در بیشینه جابه‌جایی ($u = \\pm u_o$)، سازه لحظه‌ای می‌ایستد ($\\dot{u} = 0$) و نیروی فنر و شتاب هر دو بیشینه‌اند ($|\\ddot{u}| = \\omega_n^2 u_o$). هنگام عبور از تعادل ($u = 0$)، شتاب صفر و سرعت بیشینه ($|\\dot{u}| = \\omega_n u_o$) است.',
    correctionEn:
      'The exact opposite holds: at peak $u = \\pm u_o$, velocity is zero and acceleration peaks; at $u=0$, acceleration is zero and velocity peaks.',
    miniExampleFa: 'مثل تاب بازی در پارک: در بالاترین نقطه مکث می‌کنید ($\\dot{u}=0$) و در پایین‌ترین نقطه تندترین سرعت را دارید ($u=0$).',
    miniExampleEn: 'Just like a playground swing: you pause momentarily at the highest apex ($\\dot{u}=0$) and rush fastest through the bottom ($u=0$).',
  },
  {
    id: 'mis_8',
    index: 8,
    topicFa: 'درک نادرست از رفتار میرایی کولنی (دوره تناوب و نقطه توقف)',
    topicEn: 'Misunderstanding Coulomb Damping Period & Stopping Position',
    misconceptionFa:
      'تصور اینکه اصطکاک خشک مانند میرایی ویسکوز دوره تناوب را طولانی‌تر می‌کند و در نهایت جرم را دقیقاً در مرکز تعادل $u = 0$ متوقف می‌سازد.',
    misconceptionEn:
      'Assuming dry friction lengthens the natural period like viscous damping and always stops the mass at $u=0$.',
    correctionFa:
      'در میرایی کولنی: (۱) دوره تناوب دقیقاً برابر $T_n$ بدون کوچک‌ترین تغییر است؛ (۲) افت دامنه در هر چرخه خطی ($4u_F$) است؛ و (۳) سیستم معمولاً در یک موقعیت غیرصفر درون بازه $[-u_F, +u_F]$ قفل می‌شود.',
    correctionEn:
      'Under Coulomb friction: period remains identically $T_n$, amplitude drops linearly by $4u_F$/cycle, and motion halts anywhere inside $[-u_F, +u_F]$.',
    miniExampleFa: 'اگر $u_0 = 25\\,\\text{mm}$ و $u_F = 4\\,\\text{mm}$ باشد، قله‌ها $+25 \\to -17 \\to +9 \\to -1\\,\\text{mm}$ می‌شوند و سازه دقیقاً در $-1\\,\\text{mm}$ می‌ایستد!',
    miniExampleEn: 'With $u_0=25\\,\\text{mm}, u_F=4\\,\\text{mm}$, peaks go $+25\\to -17\\to +9\\to -1\\,\\text{mm}$, stopping permanently at $-1\\,\\text{mm}$.',
  },
];

export const CH02_FORMULA_SHEET: readonly Ch02FormulaSheetGroup[] = [
  {
    id: 'fs_undamped',
    titleFa: '۱. ارتعاش آزاد نامیرا (بخش 2.1)',
    titleEn: '1. Undamped Free Vibration (Sec. 2.1)',
    items: [
      {
        nameFa: 'فرکانس زاویه‌ای، چرخه‌ای و دوره تناوب',
        nameEn: 'Natural Frequencies & Period',
        tex: '\\omega_n = \\sqrt{\\frac{k}{m}},\\qquad f_n = \\frac{\\omega_n}{2\\pi},\\qquad T_n = \\frac{2\\pi}{\\omega_n} = 2\\pi\\sqrt{\\frac{m}{k}}',
        noteFa: 'مستقل از شرایط اولیه؛ تنها تابع خواص ذاتی $m$ و $k$.',
        noteEn: 'Intrinsic to $m$ and $k$; independent of initial amplitude.',
      },
      {
        nameFa: 'پاسخ زمانی، دامنه و فاز',
        nameEn: 'Time Response, Amplitude & Phase',
        tex: 'u(t) = u(0)\\cos\\omega_n t + \\frac{\\dot{u}(0)}{\\omega_n}\\sin\\omega_n t = u_o\\cos(\\omega_n t - \\phi),\\quad u_o = \\sqrt{u(0)^2 + (\\dot{u}(0)/\\omega_n)^2}',
        noteFa: 'بیشینه سرعت $\\dot{u}_{\\max} = \\omega_n u_o$، بیشینه شتاب $\\ddot{u}_{\\max} = \\omega_n^2 u_o$.',
        noteEn: 'Max velocity $\\omega_n u_o$; max acceleration $\\omega_n^2 u_o$.',
      },
    ],
  },
  {
    id: 'fs_viscous',
    titleFa: '۲. ارتعاش آزاد با میرایی ویسکوز (بخش 2.2)',
    titleEn: '2. Viscously Damped Free Vibration (Sec. 2.2)',
    items: [
      {
        nameFa: 'میرایی بحرانی، نسبت میرایی و فرکانس میرا',
        nameEn: 'Critical Damping, Ratio & Damped Frequency',
        tex: 'c_{\\text{cr}} = 2m\\omega_n = 2\\sqrt{km},\\qquad \\zeta = \\frac{c}{c_{\\text{cr}}},\\qquad \\omega_D = \\omega_n\\sqrt{1-\\zeta^2},\\qquad T_D = \\frac{T_n}{\\sqrt{1-\\zeta^2}}',
        noteFa: 'برای $\\zeta < 0.20$: $T_D \\approx T_n$ (خطا کمتر از ۲٪).',
        noteEn: 'For $\\zeta < 0.20$: $T_D \\approx T_n$ (error $< 2\\%$).',
      },
      {
        nameFa: 'پاسخ زیربحرانی ($\\zeta < 1$) و بحرانی ($\\zeta = 1$)',
        nameEn: 'Underdamped & Critically Damped Solutions',
        tex: 'u_{\\zeta<1}(t) = e^{-\\zeta\\omega_n t}\\!\\left[u(0)\\cos\\omega_D t + \\frac{\\dot{u}(0)+\\zeta\\omega_n u(0)}{\\omega_D}\\sin\\omega_D t\\right],\\quad u_{\\zeta=1}(t) = \\bigl[u(0) + (\\dot{u}(0)+\\omega_n u(0))t\\bigr]e^{-\\omega_n t}',
        noteFa: 'در حالت فوق‌بحرانی ($\\zeta > 1$): $u(t) = C_1 e^{s_1 t} + C_2 e^{s_2 t}$.',
        noteEn: 'Overdamped ($\\zeta > 1$): $u(t) = C_1 e^{s_1 t} + C_2 e^{s_2 t}$.',
      },
      {
        nameFa: 'کاهش لگاریتمی و تعیین آزمایشگاهی $\\zeta$',
        nameEn: 'Logarithmic Decrement',
        tex: '\\delta = \\frac{1}{j}\\ln\\!\\left(\\frac{u_i}{u_{i+j}}\\right) = \\frac{2\\pi\\zeta}{\\sqrt{1-\\zeta^2}} \\implies \\zeta = \\frac{\\delta}{\\sqrt{4\\pi^2 + \\delta^2}} \\approx \\frac{\\delta}{2\\pi}',
        noteFa: 'قانون سرانگشتی نصف‌شدن دامنه: $j_{50\\%} \\approx 0.11 / \\zeta$.',
        noteEn: 'Half-amplitude rule of thumb: $j_{50\\%} \\approx 0.11 / \\zeta$.',
      },
    ],
  },
  {
    id: 'fs_energy_coulomb',
    titleFa: '۳. انرژی و میرایی اصطکاکی کولنی (بخش‌های 2.3 و 2.4)',
    titleEn: '3. Energy Balance & Coulomb Friction (Sec. 2.3 & 2.4)',
    items: [
      {
        nameFa: 'موازنه و اتلاف انرژی ویسکوز',
        nameEn: 'Energy Conservation & Viscous Loss',
        tex: 'E_K = \\frac{1}{2}m\\dot{u}^2,\\quad E_S = \\frac{1}{2}ku^2,\\quad \\frac{d}{dt}(E_K + E_S) = -c\\dot{u}^2,\\quad \\frac{\\Delta E_{\\text{cycle}}}{E_i} = 1 - e^{-2\\delta} \\approx 4\\pi\\zeta',
        noteFa: 'در سیستم نامیرا $E_K + E_S = E_0 = \\text{const}$.',
        noteEn: 'Undamped: $E_K + E_S = E_0 = \\text{const}$.',
      },
      {
        nameFa: 'افت خطی و توقف در میرایی کولنی',
        nameEn: 'Coulomb Linear Decay & Dead Stop',
        tex: 'F = \\mu_f N,\\quad u_F = \\frac{F}{k},\\quad u_{i+1} = u_i - 4u_F,\\quad T = T_n,\\quad N_{\\text{half}} = \\left\\lceil \\frac{u_0 - u_F}{2u_F} \\right\\rceil,\\quad |u_{\\text{stop}}| \\le u_F',
        noteFa: 'پوش خطی: $u_{\\text{env}}(t) = u_0 - (4u_F/T_n)t$.',
        noteEn: 'Linear envelope: $u_{\\text{env}}(t) = u_0 - (4u_F/T_n)t$.',
      },
    ],
  },
];

export const CH02_ASSESSMENT_PROBLEMS: readonly Ch02AssessmentProblem[] = [
  // 6 Conceptual Questions
  {
    id: 'cq_1',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۱',
    promptFa:
      'اگر جابه‌جایی اولیه $u(0)$ یک سیستم ارتعاش آزاد نامیرا را سه برابر کنیم، دوره تناوب طبیعی $T_n$، بیشینه سرعت $\\dot{u}_{\\max}$ و انرژی مکانیکی کل $E_0$ هرکدام چند برابر می‌شوند؟',
    promptEn:
      'If initial displacement $u(0)$ of an undamped SDOF system is tripled (from rest), how do $T_n$, $\\dot{u}_{\\max}$, and $E_0$ scale?',
    solutionSummaryFa:
      'دوره تناوب $T_n$ کاملاً بدون تغییر ($1\\times$) می‌ماند چون مستقل از دامنه است؛ بیشینه سرعت $\\dot{u}_{\\max} = \\omega_n u_0$ دقیقاً $3\\times$ می‌شود؛ و انرژی کل $E_0 = \\frac{1}{2}ku_0^2$ دقیقاً $9\\times$ (مربع دامنه) افزایش می‌یابد.',
    solutionSummaryEn:
      '$T_n$ stays unchanged ($1\\times$); $\\dot{u}_{\\max} = \\omega_n u_0$ triples ($3\\times$); total energy $E_0 = \\frac{1}{2}ku_0^2$ increases $9\\times$.',
  },
  {
    id: 'cq_2',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۲',
    promptFa:
      'چرا نیروی وزن $mg$ در معادله حرکت عمودی یک سیستم جرم–فنر خطی ظاهر نمی‌شود، در حالی که جرم $m$ در جمله اینرسی $m\\ddot{u}$ حضور دارد؟',
    promptEn:
      'Why does gravity $mg$ vanish from the linear vertical spring–mass ODE while mass $m$ remains in $m\\ddot{u}$?',
    solutionSummaryFa:
      'زیرا مختصه $u(t)$ نسبت به موقعیت تعادل استاتیکی ($\\Delta_{\\text{st}} = mg/k$) سنجیده می‌شود؛ در نتیجه نیروی فنر کل برابر $k(\\Delta_{\\text{st}} + u) = mg + ku$ است و $mg$ با نیروی وزن خنثی می‌شود، اما جرم $m$ همچنان خاصیت اینرسی سیستم در برابر شتاب را تعیین می‌کند.',
    solutionSummaryEn:
      'Measuring $u(t)$ from static equilibrium ($k\\Delta_{\\text{st}}=mg$) cancels constant weight identically, while mass $m$ still governs inertial resistance $m\\ddot{u}$.',
  },
  {
    id: 'cq_3',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۳',
    promptFa:
      'دو سیستم یکسان از سکون رها می‌شوند: یکی بحرانی ($\\zeta = 1$) و دیگری فوق‌بحرانی ($\\zeta = 3$). کدام‌یک زودتر به موقعیت تعادل می‌رسد و علت فیزیکی آن چیست؟',
    promptEn:
      'Two identical systems are released from rest: $\\zeta=1$ vs. $\\zeta=3$. Which reaches equilibrium faster and why?',
    solutionSummaryFa:
      'سیستم بحرانی ($\\zeta = 1$) بسیار زودتر به تعادل می‌رسد. در حالت فوق‌بحرانی ($\\zeta = 3$)، میرایی بیش‌ازحد مانند روغن بسیار غلیظ مانع حرکت سریع جرم می‌شود و ریشه آهسته $s_1 = -\\omega_n(3 - \\sqrt{8}) \\approx -0.172\\omega_n$ سرعت بازگشت را به یک‌ششم حالت بحرانی ($-\\omega_n$) کاهش می‌دهد.',
    solutionSummaryEn:
      'Critically damped ($\\zeta=1$) settles much faster. At $\\zeta=3$, the dominant slow root $s_1 \\approx -0.172\\omega_n$ drags return to almost 6× slower than $-\\omega_n$.',
  },
  {
    id: 'cq_4',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۴',
    promptFa:
      'در یک سیستم با میرایی ویسکوز، منحنی انرژی مکانیکی کل $E_M(t)$ یک خط راست کاهشی نیست بلکه شبیه پله‌های نرم است. لحظات تخت‌شدن پله‌ها و لحظات بیشترین شیب نزول متناظر با کدام نقاط حرکت هستند؟',
    promptEn:
      'Why does $E_M(t)$ in viscous free vibration look like a smooth staircase rather than a straight line? Where are the flat shelves and steepest drops?',
    solutionSummaryFa:
      'چون $\\frac{dE_M}{dt} = -c\\dot{u}^2$ است: در نقاط بازگشت (بیشینه جابه‌جایی) سرعت لحظه‌ای صفر است، پس اتلاف متوقف شده و منحنی $E_M(t)$ لحظه‌ای افقی (تخت) می‌شود؛ در مقابل، هنگام عبور از مرکز تعادل ($u=0$) سرعت بیشینه و شیب سقوط انرژی تندترین مقدار را دارد.',
    solutionSummaryEn:
      'Because $dE_M/dt = -c\\dot{u}^2$: shelves occur at turning points where $\\dot{u}=0$, and steepest drops occur at equilibrium crossings where $|\\dot{u}|$ peaks.',
  },
  {
    id: 'cq_5',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۵',
    promptFa:
      'در آزمایش ارتعاش آزاد یک پل، چگونه تنها با نگاه کردن به نمودار جابه‌جایی برحسب زمان تشخیص می‌دهید که مکانیزم غالب اتلاف انرژی «ویسکوز» است یا «اصطکاک خشک کولنی»؟',
    promptEn:
      'From a bridge free-decay time history alone, how can you tell visually whether viscous damping or Coulomb dry friction dominates?',
    solutionSummaryFa:
      'سه نشانه چشمی قطعی وجود دارد: (۱) اگر خط وصل‌کننده قله‌ها منحنی نمایی بود ویسکوز و اگر خط راست بود کولنی است؛ (۲) اگر سازه در زمان متناهی ناگهان متوقف شد و تغییرمکان پسماند غیرصفر داشت کولنی است؛ (۳) نسبت افت قله‌های متوالی در ویسکوز ثابت اما در کولنی تفاضل آن‌ها ثابت است.',
    solutionSummaryEn:
      'Check envelope shape (curved exponential vs. straight line), stopping behavior (asymptotic to zero vs. abrupt finite-time stop with nonzero residual offset), and peak ratio vs. constant peak difference.',
  },
  {
    id: 'cq_6',
    kind: 'conceptual',
    code: 'پرسش مفهومی ۶',
    promptFa:
      'چرا مهندسان زلزله در بررسی سازه‌های متعارف ($\\zeta \\le 5\\%$) زمان تناوب اندازه‌گیری‌شده در آزمایش ارتعاش آزاد ($T_D$) را مستقیماً برابر زمان تناوب نامیرا ($T_n$) می‌گیرند؟',
    promptEn:
      'Why do earthquake engineers equate measured damped period $T_D$ directly to undamped $T_n$ for typical buildings ($\\zeta \\le 5\\%$)?',
    solutionSummaryFa:
      'زیرا $T_D = T_n / \\sqrt{1 - \\zeta^2}$ و برای $\\zeta = 0.05$ مقدار $\\sqrt{1 - 0.0025} = 0.99875$ است؛ یعنی خطا تنها $0.125\\%$ است که بسیار کوچک‌تر از عدم قطعیت مصالح، ابعاد و بارهای زنده ساختمان است.',
    solutionSummaryEn:
      'At $\\zeta=0.05$, $T_D/T_n = 1/\\sqrt{1-0.0025} = 1.00125$ — a $0.125\\%$ difference dwarfed by material and gravity-load uncertainties.',
  },

  // 5 Independent Computational Problems
  {
    id: 'cp_1',
    kind: 'computational',
    code: 'مسئله محاسباتی ۱',
    promptFa:
      'یک قاب یک‌طبقه با جرم $m = 45\\,\\text{t}$ دارای زمان تناوب طبیعی $T_n = 0.40\\,\\text{s}$ است. الف) سختی جانبی $k$ را بیابید. ب) اگر پس از مقاوم‌سازی با مهاربند فولادی، سختی جانبی به $k_{\\text{new}} = 2.25k$ افزایش یابد (بدون تغییر جرم)، زمان تناوب و فرکانس جدید چقدر خواهد بود؟',
    promptEn:
      'A one-story frame ($m = 45\\,\\text{t}$) has $T_n = 0.40\\,\\text{s}$. (a) Find $k$. (b) If steel bracing raises stiffness to $2.25k$ at constant mass, find the new $T_n$ and $f_n$.',
    solutionSummaryFa: 'استفاده از $\\omega_n = 2\\pi/T_n$، $k = m\\omega_n^2$ و نسبت $T_{\\text{new}} = T_n / \\sqrt{2.25}$.',
    solutionSummaryEn: 'Apply $\\omega_n = 2\\pi/T_n$, $k = m\\omega_n^2$, and $T_{\\text{new}} = T_n/\\sqrt{2.25}$.',
    solutionSteps: [
      {
        labelFa: 'گام ۱ — محاسبه $\\omega_n$ و سختی اولیه $k$:',
        labelEn: 'Step 1 — Natural frequency and initial stiffness $k$:',
        tex: '\\omega_n = \\frac{2\\pi}{0.40} = 15.708\\,\\text{rad/s},\\qquad k = 45(15.708)^2 = 11{,}103\\,\\text{kN/m}',
      },
      {
        labelFa: 'گام ۲ — زمان تناوب و فرکانس پس از مقاوم‌سازی ($k_{\\text{new}} = 2.25k$):',
        labelEn: 'Step 2 — Post-retrofit period and frequency:',
        tex: 'T_{n,\\text{new}} = \\frac{0.40}{\\sqrt{2.25}} = \\frac{0.40}{1.5} = 0.2667\\,\\text{s},\\qquad f_{n,\\text{new}} = \\frac{1}{0.2667} = 3.75\\,\\text{Hz}',
      },
    ],
    finalAnswerFa: '$k = 11{,}103\\,\\text{kN/m}$؛ پس از مقاوم‌سازی $T_{n,\\text{new}} = 0.267\\,\\text{s}$ و $f_{n,\\text{new}} = 3.75\\,\\text{Hz}$.',
    finalAnswerEn: '$k = 11{,}103\\,\\text{kN/m}$; retrofitted $T_n = 0.267\\,\\text{s}$, $f_n = 3.75\\,\\text{Hz}$.',
  },
  {
    id: 'cp_2',
    kind: 'computational',
    code: 'مسئله محاسباتی ۲',
    promptFa:
      'یک سازه نامیرا با $\\omega_n = 10\\,\\text{rad/s}$ در لحظه $t = 0$ دارای شرایط اولیه $u(0) = -12\\,\\text{mm}$ و $\\dot{u}(0) = 0.16\\,\\text{m/s}$ است. معادله $u(t)$، دامنه $u_o$، زاویه فاز دقیق $\\phi$ (در ربع صحیح) و زمان وقوع اولین قله مثبت را بیابید.',
    promptEn:
      'An undamped oscillator ($\\omega_n = 10\\,\\text{rad/s}$) starts with $u(0) = -12\\,\\text{mm}$ and $\\dot{u}(0) = 0.16\\,\\text{m/s}$. Find $u(t)$, $u_o$, exact quadrant phase $\\phi$, and time of the first positive peak.',
    solutionSummaryFa: 'تبدیل به فرم دامنه–فاز با ربع‌شناسی دقیق $\\operatorname{atan2}$ (ربع دوم چون $u(0) < 0$ و $\\dot{u}(0) > 0$).',
    solutionSummaryEn: 'Convert to amplitude–phase form placing $\\phi$ in Quadrant II ($u(0)<0, \\dot{u}(0)>0$).',
    solutionSteps: [
      {
        labelFa: 'گام ۱ — ضرایب $A, B$ و دامنه $u_o$:',
        labelEn: 'Step 1 — Coefficients $A, B$ and amplitude $u_o$:',
        tex: 'A = -12\\,\\text{mm},\\quad B = \\frac{160}{10} = +16\\,\\text{mm},\\quad u_o = \\sqrt{(-12)^2 + 16^2} = 20.0\\,\\text{mm}',
      },
      {
        labelFa: 'گام ۲ — زاویه فاز در ربع دوم و زمان اولین قله مثبت ($\\omega_n t_1 - \\phi = 0$):',
        labelEn: 'Step 2 — Quadrant II phase angle and first positive peak time:',
        tex: '\\phi = \\operatorname{atan2}(16, -12) = 2.2143\\,\\text{rad}\\;(126.87^\\circ),\\qquad t_1 = \\frac{\\phi}{\\omega_n} = \\frac{2.2143}{10} = 0.2214\\,\\text{s}',
      },
    ],
    finalAnswerFa: '$u(t) = 20\\cos(10t - 2.214)\\,\\text{mm}$، دامنه $20\\,\\text{mm}$، فاز $126.87^\\circ$ و اولین قله مثبت در $t = 0.221\\,\\text{s}$.',
    finalAnswerEn: '$u(t) = 20\\cos(10t - 2.214)\\,\\text{mm}$, $u_o = 20\\,\\text{mm}$, $\\phi = 126.87^\\circ$, first positive peak at $t = 0.221\\,\\text{s}$.',
  },
  {
    id: 'cp_3',
    kind: 'computational',
    code: 'مسئله محاسباتی ۳',
    promptFa:
      'در آزمایش ارتعاش آزاد یک ساختمان فولادی، دامنه پس از $j = 8$ چرخه کامل از $15.0\\,\\text{mm}$ به $5.0\\,\\text{mm}$ کاهش می‌یابد. نسبت میرایی $\\zeta$ را حساب کنید و بگویید پس از چند چرخه دیگر (از قله اول) دامنه به زیر $1.5\\,\\text{mm}$ (۱۰٪ دامنه اولیه) می‌رسد؟',
    promptEn:
      'During a steel building decay test, amplitude drops from $15.0\\,\\text{mm}$ to $5.0\\,\\text{mm}$ in $j=8$ cycles. Find $\\zeta$ and the number of cycles from peak 1 to fall below $1.5\\,\\text{mm}$ (10% of initial).',
    solutionSummaryFa: 'استخراج $\\delta$ و $\\zeta$ از کاهش لگاریتمی و سپس حل $e^{-j\\delta} = 0.10$.',
    solutionSummaryEn: 'Extract $\\delta, \\zeta$ via logarithmic decrement, then solve $e^{-j\\delta} = 0.10$.',
    solutionSteps: [
      {
        labelFa: 'گام ۱ — محاسبه $\\delta$ و نسبت میرایی $\\zeta$:',
        labelEn: 'Step 1 — Logarithmic decrement $\\delta$ and damping ratio $\\zeta$:',
        tex: '\\delta = \\frac{1}{8}\\ln\\!\\left(\\frac{15.0}{5.0}\\right) = \\frac{1.0986}{8} = 0.1373,\\qquad \\zeta = \\frac{0.1373}{\\sqrt{4\\pi^2 + 0.1373^2}} = 0.02185\\;(2.19\\%)',
      },
      {
        labelFa: 'گام ۲ — تعداد چرخه‌های لازم برای رسیدن به ۱۰٪ دامنه اولیه:',
        labelEn: 'Step 2 — Cycles required to reach 10% of initial amplitude:',
        tex: 'j_{10\\%} = \\frac{\\ln(10)}{\\delta} = \\frac{2.3026}{0.1373} = 16.77 \\implies 17\\,\\text{cycles}',
      },
    ],
    finalAnswerFa: '$\\zeta = 2.19\\%$؛ پس از $17$ چرخه کامل (یعنی $9$ چرخه پس از قله نهم)، دامنه به زیر $1.5\\,\\text{mm}$ می‌رسد.',
    finalAnswerEn: '$\\zeta = 2.19\\%$; amplitude drops below $1.5\\,\\text{mm}$ after $17$ full cycles.',
  },
  {
    id: 'cp_4',
    kind: 'computational',
    code: 'مسئله محاسباتی ۴',
    promptFa:
      'یک سیستم با $m = 20\\,\\text{t}$ و $k = 3200\\,\\text{kN/m}$ دارای میرایی بحرانی ($\\zeta = 1$) است و از $u(0) = 40\\,\\text{mm}$ و سرعت اولیه صفر رها می‌شود. ضریب میرایی $c_{\\text{cr}}$ و جابه‌جایی جرم در لحظه $t = 0.25\\,\\text{s}$ را محاسبه کنید.',
    promptEn:
      'A critically damped system ($m = 20\\,\\text{t}$, $k = 3200\\,\\text{kN/m}$, $\\zeta=1$) is released from rest at $u(0) = 40\\,\\text{mm}$. Compute $c_{\\text{cr}}$ and displacement at $t = 0.25\\,\\text{s}$.',
    solutionSummaryFa: 'استفاده از $\\omega_n = \\sqrt{k/m}$، $c_{\\text{cr}} = 2m\\omega_n$ و $u(t) = u(0)(1 + \\omega_n t)e^{-\\omega_n t}$.',
    solutionSummaryEn: 'Apply $\\omega_n = \\sqrt{k/m}$, $c_{\\text{cr}} = 2m\\omega_n$, and $u(t) = u(0)(1+\\omega_n t)e^{-\\omega_n t}$.',
    solutionSteps: [
      {
        labelFa: 'گام ۱ — بسامد طبیعی و ضریب میرایی بحرانی:',
        labelEn: 'Step 1 — Natural frequency and critical damping coefficient:',
        tex: '\\omega_n = \\sqrt{\\frac{3200}{20}} = 12.649\\,\\text{rad/s},\\qquad c_{\\text{cr}} = 2(20)(12.649) = 506.0\\,\\text{kN}\\cdot\\text{s/m}',
      },
      {
        labelFa: 'گام ۲ — جابه‌جایی در $t = 0.25\\,\\text{s}$ ($\\omega_n t = 3.1623$):',
        labelEn: 'Step 2 — Displacement at $t = 0.25\\,\\text{s}$:',
        tex: 'u(0.25) = 40(1 + 3.1623)e^{-3.1623} = 40(4.1623)(0.04233) = 7.05\\,\\text{mm}',
      },
    ],
    finalAnswerFa: '$c_{\\text{cr}} = 506.0\\,\\text{kN}\\cdot\\text{s/m}$ و جابه‌جایی در $t = 0.25\\,\\text{s}$ برابر $7.05\\,\\text{mm}$ است (بدون هیچ نوسانی).',
    finalAnswerEn: '$c_{\\text{cr}} = 506.0\\,\\text{kN}\\cdot\\text{s/m}$; $u(0.25\\,\\text{s}) = 7.05\\,\\text{mm}$.',
  },
  {
    id: 'cp_5',
    kind: 'computational',
    code: 'مسئله محاسباتی ۵',
    promptFa:
      'یک بلوک به وزن $W = 100\\,\\text{kN}$ روی سطحی با ضریب اصطکاک خشک $\\mu_f = 0.05$ به فنری با سختی $k = 1000\\,\\text{kN/m}$ متصل است. بلوک را به اندازه $u(0) = 33\\,\\text{mm}$ کشیده و رها می‌کنیم. الف) $u_F$ و تعداد نیم‌چرخه‌ها تا توقف کامل را بیابید. ب) تغییرمکان ماندگار نهایی چقدر است؟',
    promptEn:
      'A block ($W = 100\\,\\text{kN}$) slides on a surface with $\\mu_f = 0.05$ attached to a spring $k = 1000\\,\\text{kN/m}$. Released from rest at $u(0) = 33\\,\\text{mm}$, find (a) $u_F$ and number of half-cycles to stop; (b) final permanent offset.',
    solutionSummaryFa: 'محاسبه $u_F = \\mu_f W / k$، دنباله قله‌ها با افت $2u_F$ در هر نیم‌چرخه و شرط توقف $|u| \\le u_F$.',
    solutionSummaryEn: 'Compute $u_F = \\mu_f W / k$, step peaks by $2u_F$ per half-cycle, and check $|u| \\le u_F$.',
    solutionSteps: [
      {
        labelFa: 'گام ۱ — نیروی اصطکاک و تغییرمکان $u_F$:',
        labelEn: 'Step 1 — Friction force and displacement offset $u_F$:',
        tex: 'F = 0.05(100) = 5.0\\,\\text{kN},\\qquad u_F = \\frac{5.0}{1000} = 0.005\\,\\text{m} = 5.0\\,\\text{mm}',
      },
      {
        labelFa: 'گام ۲ — تعداد نیم‌چرخه‌ها و موقعیت توقف ($+33 \\to -23 \\to +13 \\to -3\\,\\text{mm}$):',
        labelEn: 'Step 2 — Half-cycle count and final stopping position:',
        tex: 'N_{\\text{half}} = \\left\\lceil \\frac{33 - 5}{2 \\times 5} \\right\\rceil = \\lceil 2.8 \\rceil = 3,\\qquad u_{\\text{stop}} = (-1)^3(33 - 6 \\times 5) = -3.0\\,\\text{mm}',
      },
    ],
    finalAnswerFa: '$u_F = 5.0\\,\\text{mm}$؛ بلوک دقیقاً پس از $3$ نیم‌چرخه ($1.5$ چرخه کامل) در تغییرمکان ماندگار $-3.0\\,\\text{mm}$ کاملاً متوقف می‌شود.',
    finalAnswerEn: '$u_F = 5.0\\,\\text{mm}$; stops permanently after $3$ half-cycles at $u_{\\text{stop}} = -3.0\\,\\text{mm}$.',
  },
];
