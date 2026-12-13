/**
 * Independently authored university-level monograph data (9 Comparative Tables,
 * 7 Independent Worked Numerical Examples, Earthquake Engineering Bridge,
 * 11-Item Misconceptions Clinic, Formula Sheet, EOM Checklist & Assessment Bank)
 * for Chopra Chapter 1: "Equations of Motion, Problem Statement, and Solution Methods".
 */

export interface Ch01ReferenceTable {
  id: string;
  numberFa: string;
  numberEn: string;
  titleFa: string;
  titleEn: string;
  headersFa: readonly string[];
  headersEn: readonly string[];
  rows: ReadonlyArray<{
    cellsFa: readonly string[];
    cellsEn: readonly string[];
  }>;
}

export interface Ch01WorkedExample {
  id: string;
  code: string;
  partNumber: number;
  titleFa: string;
  titleEn: string;
  problemStatementFa: string;
  problemStatementEn: string;
  givenDataFa: readonly string[];
  givenDataEn: readonly string[];
  assumptionsFa: readonly string[];
  assumptionsEn: readonly string[];
  diagramNoteFa: string;
  diagramNoteEn: string;
  equationsTex: string;
  steps: ReadonlyArray<{
    titleFa: string;
    titleEn: string;
    tex: string;
  }>;
  finalAnswerFa: string;
  finalAnswerEn: string;
  interpretationFa: string;
  interpretationEn: string;
}

export interface Ch01SeismicBridgeItem {
  id: string;
  questionFa: string;
  questionEn: string;
  answerFa: string;
  answerEn: string;
  keyEquationTex: string;
}

export interface Ch01MisconceptionItem {
  id: string;
  number: number;
  titleFa: string;
  titleEn: string;
  wrongFa: string;
  wrongEn: string;
  correctFa: string;
  correctEn: string;
  exampleFa: string;
  exampleEn: string;
  avoidanceFa: string;
  avoidanceEn: string;
}

export interface Ch01FormulaEntry {
  groupFa: string;
  groupEn: string;
  labelFa: string;
  labelEn: string;
  tex: string;
  noteFa: string;
  noteEn: string;
}

export interface Ch01ChecklistStep {
  step: number;
  titleFa: string;
  titleEn: string;
  detailFa: string;
  detailEn: string;
}

export interface Ch01AssessmentProblem {
  id: string;
  code: string;
  kind: 'conceptual' | 'computational' | 'capstone';
  difficultyFa: string;
  difficultyEn: string;
  promptFa: string;
  promptEn: string;
  solutionFa: string;
  solutionEn: string;
  solutionTex?: string;
}

// ============================================================================
// 9 EDUCATIONAL REFERENCE TABLES (Section 6 of Prompt)
// ============================================================================
export const CH01_REFERENCE_TABLES: readonly Ch01ReferenceTable[] = [
  {
    id: 'tbl1_static_vs_dynamic',
    numberFa: 'جدول ۱',
    numberEn: 'Table 1',
    titleFa: 'تفاوت بنیادین تحلیل استاتیکی و تحلیل دینامیکی سازه‌ها',
    titleEn: 'Fundamental Differences Between Static and Dynamic Structural Analysis',
    headersFa: ['معیار مقایسه', 'تحلیل استاتیکی (Static)', 'تحلیل دینامیکی (Dynamic)'],
    headersEn: ['Criterion', 'Static Analysis', 'Dynamic Analysis'],
    rows: [
      {
        cellsFa: ['ماهیت بارگذاری', 'ثابت یا بسیار آهسته نسبت به $T_n$', 'متغیر سریع با زمان: $p(t)$ یا $\\ddot{u}_g(t)$'],
        cellsEn: ['Loading nature', 'Constant or very slow compared to $T_n$', 'Rapidly time-varying: $p(t)$ or $\\ddot{u}_g(t)$'],
      },
      {
        cellsFa: ['نیروهای اینرسی و میرایی', 'صرف‌نظر می‌شود ($m\\ddot{u} \\approx 0, c\\dot{u} \\approx 0$)', 'نقش تعیین‌کننده دارند ($f_I = m\\ddot{u}, f_D = c\\dot{u}$)'],
        cellsEn: ['Inertia & damping', 'Neglected ($m\\ddot{u} \\approx 0, c\\dot{u} \\approx 0$)', 'Essential ($f_I = m\\ddot{u}, f_D = c\\dot{u}$)'],
      },
      {
        cellsFa: ['نوع معادله حاکم', 'معادله جبری خطی یا غیرخطی: $ku = p$', 'معادله دیفرانسیل مرتبه دوم: $m\\ddot{u}+c\\dot{u}+ku=p(t)$'],
        cellsEn: ['Governing math', 'Algebraic equation: $ku = p$', '2nd-order ODE: $m\\ddot{u}+c\\dot{u}+ku=p(t)$'],
      },
      {
        cellsFa: ['خروجی تحلیل', 'یک عدد یکتا برای تغییرمکان و نیروهای اعضا', 'تاریخچه زمانی $u(t), V_b(t), M(t)$ و مقادیر پیک بحرانی'],
        cellsEn: ['Analysis output', 'Single unique deflection and force state', 'Full time histories $u(t), V_b(t), M(t)$ & peak envelopes'],
      },
      {
        cellsFa: ['نیاز به شرایط اولیه', 'ندارد', 'الزامی است: $u(0)$ و $\\dot{u}(0)$'],
        cellsEn: ['Initial conditions', 'Not required', 'Mandatory: $u(0)$ and $\\dot{u}(0)$'],
      },
    ],
  },
  {
    id: 'tbl2_sdof_vs_mdof',
    numberFa: 'جدول ۲',
    numberEn: 'Table 2',
    titleFa: 'مقایسه سیستم یک‌درجه‌آزادی (SDOF) و چنددرجه‌آزادی (MDOF)',
    titleEn: 'Comparison of Single-Degree-of-Freedom (SDOF) vs. Multi-Degree-of-Freedom (MDOF) Systems',
    headersFa: ['ویژگی', 'سیستم SDOF', 'سیستم MDOF'],
    headersEn: ['Property', 'SDOF System', 'MDOF System'],
    rows: [
      {
        cellsFa: ['تعداد مختصات مستقل', 'تنها ۱ مختصات $u(t)$', '$N$ مختصات مستقل در بردار $\\mathbf{u}(t)$'],
        cellsEn: ['Independent coordinates', 'Single scalar $u(t)$', '$N$ coordinates in vector $\\mathbf{u}(t)$'],
      },
      {
        cellsFa: ['شکل معادله حرکت', 'معادله دیفرانسیل اسکالر: $m\\ddot{u}+c\\dot{u}+ku=p(t)$', 'دستگاه معادلات ماتریسی: $\\mathbf{m}\\ddot{\\mathbf{u}}+\\mathbf{c}\\dot{\\mathbf{u}}+\\mathbf{k}\\mathbf{u}=\\mathbf{p}(t)$'],
        cellsEn: ['Equation form', 'Scalar ODE: $m\\ddot{u}+c\\dot{u}+ku=p(t)$', 'Matrix ODE system: $\\mathbf{m}\\ddot{\\mathbf{u}}+\\mathbf{c}\\dot{\\mathbf{u}}+\\mathbf{k}\\mathbf{u}=\\mathbf{p}(t)$'],
      },
      {
        cellsFa: ['بسامدها و مودهای طبیعی', 'یک دوره تناوب طبیعی $T_n$', '$N$ دوره تناوب طبیعی و $N$ شکل مود $\\boldsymbol{\\phi}_n$'],
        cellsEn: ['Natural modes', 'Single natural period $T_n$', '$N$ natural periods and $N$ mode shapes $\\boldsymbol{\\phi}_n$'],
      },
      {
        cellsFa: ['نمونه سازه‌های متناظر', 'مخزن آب مرتفع، سوله تک‌طبقه متقارن، پل تک‌دهانه ساده', 'ساختمان چندطبقه، برج بلند، سازه نامتقارن پیچشی'],
        cellsEn: ['Typical structures', 'Elevated water tank, symmetric 1-story portal hall', 'Multi-story buildings, tall towers, torsionally irregular plans'],
      },
    ],
  },
  {
    id: 'tbl3_m_k_c',
    numberFa: 'جدول ۳',
    numberEn: 'Table 3',
    titleFa: 'مقایسه فیزیکی و مهندسی سه پارامتر بنیادی جرم ($m$)، سختی ($k$) و میرایی ($c$)',
    titleEn: 'Physical & Engineering Comparison of Mass ($m$), Stiffness ($k$), and Damping ($c$)',
    headersFa: ['ویژگی', 'جرم ($m$)', 'سختی ($k$)', 'میرایی ویسکوز ($c$)'],
    headersEn: ['Attribute', 'Mass ($m$)', 'Stiffness ($k$)', 'Viscous Damping ($c$)'],
    rows: [
      {
        cellsFa: ['کمیت سینماتیکی وابسته', 'شتاب ($\\ddot{u}$ یا $\\ddot{u}^t$)', 'تغییرمکان نسبی ($u$)', 'سرعت نسبی ($\\dot{u}$)'],
        cellsEn: ['Coupled kinematics', 'Acceleration ($\\ddot{u}$ or $\\ddot{u}^t$)', 'Relative displacement ($u$)', 'Relative velocity ($\\dot{u}$)'],
      },
      {
        cellsFa: ['رابطه نیروی متناظر', '$f_I = m\\ddot{u}^t$', '$f_S = ku$', '$f_D = c\\dot{u}$'],
        cellsEn: ['Force law', '$f_I = m\\ddot{u}^t$', '$f_S = ku$', '$f_D = c\\dot{u}$'],
      },
      {
        cellsFa: ['نقش در انرژی', 'ذخیره انرژی جنبشی $\\frac{1}{2}m\\dot{u}^2$', 'ذخیره انرژی کرنشی $\\frac{1}{2}ku^2$', 'اتلاف برگشت‌ناپذیر انرژی ($P_D = c\\dot{u}^2$)'],
        cellsEn: ['Energy role', 'Stores kinetic energy $\\frac{1}{2}m\\dot{u}^2$', 'Stores strain energy $\\frac{1}{2}ku^2$', 'Dissipates energy irreversibly ($c\\dot{u}^2$)'],
      },
      {
        cellsFa: ['واحد استاندارد SI', '$\\text{kg}$ (یا $\\text{t} = 10^3\\;\\text{kg}$)', '$\\text{N/m}$ (یا $\\text{kN/m}$)', '$\\text{N}\\cdot\\text{s/m} = \\text{kg/s}$'],
        cellsEn: ['SI unit', '$\\text{kg}$ (or $\\text{t} = 10^3\\;\\text{kg}$)', '$\\text{N/m}$ (or $\\text{kN/m}$)', '$\\text{N}\\cdot\\text{s/m} = \\text{kg/s}$'],
      },
      {
        cellsFa: ['روش تعیین در پروژه', 'محاسبه از وزن مرده و بار مؤثر ($m=W/g$)', 'محاسبه از نقشه هندسی و مصالح ($E, I, h$)', 'تخمین تجربی از آزمایش ارتعاش آزاد و نوع سیستم'],
        cellsEn: ['How determined', 'Calculated from gravity weight ($m=W/g$)', 'Calculated from drawings & materials ($E, I, h$)', 'Measured experimentally from vibration tests'],
      },
    ],
  },
  {
    id: 'tbl4_stiffness_vs_strength',
    numberFa: 'جدول ۴',
    numberEn: 'Table 4',
    titleFa: 'تمایز مهندسی میان سختی (Stiffness) و مقاومت (Strength)',
    titleEn: 'Engineering Distinction Between Stiffness and Strength',
    headersFa: ['شاخص', 'سختی (Stiffness — $k$)', 'مقاومت (Strength — $f_y, f_u$)'],
    headersEn: ['Aspect', 'Stiffness ($k$)', 'Strength ($f_y, f_u$)'],
    rows: [
      {
        cellsFa: ['تعریف دقیق', 'نیروی لازم برای واحد تغییرمکان (شیب منحنی $f_S\\text{–}u$)', 'حداکثر نیروی قابل تحمل پیش از تسلیم یا گسیختگی'],
        cellsEn: ['Definition', 'Force per unit deformation (slope of $f_S$–$u$)', 'Peak force capacity before yielding or fracture'],
      },
      {
        cellsFa: ['واحد SI', '$\\text{N/m}$ (نیرو بر طول)', '$\\text{N}$ یا $\\text{kN}$ (نیرو) / $\\text{MPa}$ (تنش)'],
        cellsEn: ['SI Unit', '$\\text{N/m}$ (force/length)', '$\\text{N}$ or $\\text{kN}$ (force) / $\\text{MPa}$ (stress)'],
      },
      {
        cellsFa: ['پارامترهای کنترل‌کننده', 'مدول الاستیسیته $E$، ممان اینرسی $I$، طول $h^3$، تکیه‌گاه‌ها', 'تنش تسلیم $F_y$، مدول مقطع پلاستیک $Z$، جزئیات اتصالات'],
        cellsEn: ['Controlling parameters', 'Elastic modulus $E$, inertia $I$, height $h^3$, supports', 'Yield stress $F_y$, plastic modulus $Z$, detailing'],
      },
      {
        cellsFa: ['اثر در مهندسی زلزله', 'تعیین دوره تناوب $T_n$ و کنترل دریفت طبقات', 'تعیین آستانه شروع تسلیم و جلوگیری از فروریزش'],
        cellsEn: ['Seismic impact', 'Sets natural period $T_n$ and controls story drift', 'Sets yield onset and prevents collapse'],
      },
    ],
  },
  {
    id: 'tbl5_ext_vs_base',
    numberFa: 'جدول ۵',
    numberEn: 'Table 5',
    titleFa: 'مقایسه بارگذاری خارجی مستقیم ($p(t)$) و تحریک پایه زلزله ($\\ddot{u}_g(t)$)',
    titleEn: 'Comparison of External Force Loading ($p(t)$) vs. Earthquake Base Excitation ($\\ddot{u}_g(t)$)',
    headersFa: ['معیار', 'نیروی خارجی مستقیم $p(t)$', 'تحریک پایه زلزله $\\ddot{u}_g(t)$'],
    headersEn: ['Feature', 'Direct External Force $p(t)$', 'Earthquake Base Excitation $\\ddot{u}_g(t)$'],
    rows: [
      {
        cellsFa: ['محل اعمال تحریک', 'مستقیماً روی جرم سازه (تراز سقف/نما)', 'در تراز شالوده (حرکت زمین $u_g(t)$)'],
        cellsEn: ['Application point', 'Directly on superstructure mass', 'At foundation support (ground motion $u_g(t)$)'],
      },
      {
        cellsFa: ['سمت راست معادله حرکت', '$p(t)$ (مستقل از جرم سازه)', '$p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ (مستقیماً متناسب با جرم $m$)'],
        cellsEn: ['EOM right-hand side', '$p(t)$ (independent of structural mass)', '$p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ (proportional to mass $m$)'],
      },
      {
        cellsFa: ['اثر افزایش جرم سازه', 'نیروی ورودی $p(t)$ تغییر نمی‌کند', 'نیروی زلزله مؤثر متناسب با جرم افزایش می‌یابد!'],
        cellsEn: ['Effect of adding mass', 'Applied load $p(t)$ remains unchanged', 'Effective seismic force scales linearly with mass!'],
      },
      {
        cellsFa: ['نمونه‌های واقعی', 'تندباد، موج دریا، ماشین‌آلات دوار، انفجار', 'شتاب‌نگاشت‌های زلزله (مانند El Centro، طبس، بم)'],
        cellsEn: ['Real examples', 'Wind gusts, wave impact, rotating machinery, blast', 'Earthquake ground motions (El Centro, Kobe, Bam)'],
      },
    ],
  },
  {
    id: 'tbl6_rel_vs_abs',
    numberFa: 'جدول ۶',
    numberEn: 'Table 6',
    titleFa: 'مقایسه مختصات نسبی ($u$) و مختصات مطلق ($u^t$) در تحریک زلزله',
    titleEn: 'Relative Coordinates ($u$) vs. Absolute Coordinates ($u^t$) in Base Excitation',
    headersFa: ['کمیت', 'حرکت نسبی (Relative)', 'حرکت مطلق (Absolute / Total)'],
    headersEn: ['Quantity', 'Relative Motion', 'Absolute / Total Motion'],
    rows: [
      {
        cellsFa: ['مرجع اندازه‌گیری', 'نسبت به پایه (زمین متحرک)', 'نسبت به چارچوب ثابت لخت (فضای بی‌حرکت)'],
        cellsEn: ['Reference frame', 'Relative to moving foundation/ground', 'Relative to stationary inertial reference'],
      },
      {
        cellsFa: ['رابطه سینماتیکی', '$u(t) = u^t(t) - u_g(t)$', '$u^t(t) = u(t) + u_g(t)$'],
        cellsEn: ['Kinematic relation', '$u(t) = u^t(t) - u_g(t)$', '$u^t(t) = u(t) + u_g(t)$'],
      },
      {
        cellsFa: ['نیروی وابسته به آن', 'نیروی فنر ($ku$)، میراگر ($c\\dot{u}$)، برش و لنگر ستون‌ها', 'نیروی اینرسی کل جرم ($f_I = m\\ddot{u}^t$)'],
        cellsEn: ['Governing force', 'Spring ($ku$), damper ($c\\dot{u}$), column shear & moment', 'Total inertial force ($f_I = m\\ddot{u}^t$)'],
      },
      {
        cellsFa: ['کاربرد اصلی در طراحی', 'کنترل دریفت، کرنش، خسارت سازه‌ای و طراحی اعضای قاب', 'طراحی اتصالات تجهیزات حساس به شتاب (شتاب کف $\\ddot{u}^t$) و درز انقطاع'],
        cellsEn: ['Design application', 'Drift limits, member stresses, structural damage control', 'Acceleration-sensitive equipment anchorage & pounding clearance'],
      },
    ],
  },
  {
    id: 'tbl7_static_vs_dyn_resp',
    numberFa: 'جدول ۷',
    numberEn: 'Table 7',
    titleFa: 'مقایسه پاسخ استاتیکی ($u_{\\text{st}}$) و پاسخ دینامیکی ($u_{\\text{dyn}}(t)$)',
    titleEn: 'Comparison of Static Response ($u_{\\text{st}}$) vs. Dynamic Response ($u_{\\text{dyn}}(t)$)',
    headersFa: ['مشخصه', 'پاسخ استاتیکی', 'پاسخ دینامیکی'],
    headersEn: ['Characteristic', 'Static Response', 'Dynamic Response'],
    rows: [
      {
        cellsFa: ['وابستگی به زمان', 'ثابت در طول زمان ($\\dot{u}_{\\text{st}} = \\ddot{u}_{\\text{st}} = 0$)', 'نوسانی و متغیر با زمان $u_{\\text{dyn}}(t)$'],
        cellsEn: ['Time dependence', 'Time-invariant ($\\dot{u}_{\\text{st}} = \\ddot{u}_{\\text{st}} = 0$)', 'Oscillatory and time-dependent $u_{\\text{dyn}}(t)$'],
      },
      {
        cellsFa: ['وابستگی به $m$ و $c$', 'کاملاً مستقل از جرم و میرایی (فقط تابع $k$)', 'به‌شدت وابسته به $m$، $k$، $c$ و محتوای فرکانسی بار'],
        cellsEn: ['Dependence on $m, c$', 'Independent of $m$ and $c$ (depends only on $k$)', 'Strongly governed by $m, k, c$ and load frequency'],
      },
      {
        cellsFa: ['قابلیت جمع‌پذیری (برهم‌نهی)', 'در رفتار خطی قابل جمع جبری با پاسخ دینامیکی است', 'در رفتار غیرخطی نمی‌توان آن را جدا از بار ثابت حل کرد'],
        cellsEn: ['Superposition rule', 'Algebraically additive with dynamic part if linear', 'Must be coupled with static load from $t=0$ if nonlinear'],
      },
    ],
  },
  {
    id: 'tbl8_solution_methods',
    numberFa: 'جدول ۸',
    numberEn: 'Table 8',
    titleFa: 'مقایسه چهار خانواده روش‌های حل معادله حرکت (بخش ۱.۱۰)',
    titleEn: 'Comparison of the Four Families of Equation-of-Motion Solution Methods (Sec. 1.10)',
    headersFa: ['روش حل', 'دقت', 'بارگذاری مجاز', 'رفتار غیرخطی؟', 'کاربرد اصلی'],
    headersEn: ['Method', 'Accuracy', 'Permitted Loads', 'Nonlinear?', 'Primary Role'],
    rows: [
      {
        cellsFa: ['حل تحلیلی کلاسیک', 'دقیق (بسته)', 'ساده (پله، سینوسی، شیب)', 'خیر', 'درک فیزیکی، تشدید و معیار صحت‌سنجی'],
        cellsEn: ['Classical ODE', 'Exact (closed)', 'Simple (step, harmonic)', 'No', 'Physical insight, resonance & benchmarks'],
      },
      {
        cellsFa: ['انتگرال دوهامل', 'دقیق / نیمه‌تحلیلی', 'پالس و بار دلخواه $p(t)$', 'خیر (برهم‌نهی)', 'بارهای انفجاری و پالس‌های تکه‌ای (فصل ۴)'],
        cellsEn: ['Duhamel Integral', 'Exact / semi-analytic', 'Arbitrary pulses $p(t)$', 'No (superposition)', 'Blast & arbitrary pulse loads (Ch. 4)'],
      },
      {
        cellsFa: ['حوزه فرکانس (فوریه)', 'دقیق (FFT عددی)', 'دوره‌ای، باد، زلزله خطی', 'خیر', 'اندرکنش خاک–سازه و تحلیل طیفی'],
        cellsEn: ['Frequency Domain', 'Exact (FFT)', 'Periodic, wind, linear EQ', 'No', 'Soil–structure interaction & spectral work'],
      },
      {
        cellsFa: ['عددی گام‌به‌گام (نیومارک)', 'تقریبی (قابل کنترل با $\\Delta t$)', 'هر بار و شتاب‌نگاشت واقعی', 'بله (تنها روش)', 'تحلیل تاریخچه زمانی زلزله و سازه غیرخطی'],
        cellsEn: ['Numerical Stepping', 'Approx. (tunable $\\Delta t$)', 'Any load or real EQ record', 'Yes (essential)', 'Seismic time-history & inelastic design'],
      },
    ],
  },
  {
    id: 'tbl9_symbols_si',
    numberFa: 'جدول ۹',
    numberEn: 'Table 9',
    titleFa: 'فهرست جامع نمادها و واحدهای استاندارد SI در فصل اول',
    titleEn: 'Complete Glossary of Symbols & Standard SI Units for Chapter 1',
    headersFa: ['نماد', 'نام انگلیسی', 'تعریف مهندسی', 'واحد SI'],
    headersEn: ['Symbol', 'English Term', 'Engineering Definition', 'SI Unit'],
    rows: [
      { cellsFa: ['$m$', 'Lumped Mass', 'جرم متمرکز مؤثر در درجه آزادی', '$\\text{kg}$ یا $\\text{t}$'], cellsEn: ['$m$', 'Lumped Mass', 'Effective lumped mass along DOF', '$\\text{kg}$ or $\\text{t}$'] },
      { cellsFa: ['$k$', 'Lateral Stiffness', 'سختی جانبی الاستیک (نیرو بر واحد خیز)', '$\\text{N/m}$ یا $\\text{kN/m}$'], cellsEn: ['$k$', 'Lateral Stiffness', 'Elastic lateral stiffness ($f_S/u$)', '$\\text{N/m}$ or $\\text{kN/m}$'] },
      { cellsFa: ['$c$', 'Viscous Damping Coeff.', 'ضریب میرایی ویسکوز ($f_D/\\dot{u}$)', '$\\text{N}\\cdot\\text{s/m}$'], cellsEn: ['$c$', 'Viscous Damping Coeff.', 'Viscous damping coefficient ($f_D/\\dot{u}$)', '$\\text{N}\\cdot\\text{s/m}$'] },
      { cellsFa: ['$u, \\dot{u}, \\ddot{u}$', 'Relative Kinematics', 'جابه‌جایی، سرعت و شتاب نسبی نسبت به زمین', '$\\text{m}, \\text{m/s}, \\text{m/s}^2$'], cellsEn: ['$u, \\dot{u}, \\ddot{u}$', 'Relative Kinematics', 'Relative displacement, velocity, acceleration', '$\\text{m}, \\text{m/s}, \\text{m/s}^2$'] },
      { cellsFa: ['$u_g, \\ddot{u}_g$', 'Ground Motion', 'جابه‌جایی و شتاب افقی حرکت زمین در زلزله', '$\\text{m}, \\text{m/s}^2$ (یا $g$)'], cellsEn: ['$u_g, \\ddot{u}_g$', 'Ground Motion', 'Horizontal earthquake ground displacement & acceleration', '$\\text{m}, \\text{m/s}^2$ (or $g$)'] },
      { cellsFa: ['$u^t, \\ddot{u}^t$', 'Absolute / Total Motion', 'جابه‌جایی و شتاب مطلق جرم در مرجع لخت', '$\\text{m}, \\text{m/s}^2$'], cellsEn: ['$u^t, \\ddot{u}^t$', 'Absolute / Total Motion', 'Total roof displacement & acceleration in inertial frame', '$\\text{m}, \\text{m/s}^2$'] },
      { cellsFa: ['$f_I, f_D, f_S$', 'Internal Dynamic Forces', 'نیروهای اینرسی، میرایی ویسکوز و بازگرداننده فنری', '$\\text{N}$ یا $\\text{kN}$'], cellsEn: ['$f_I, f_D, f_S$', 'Internal Dynamic Forces', 'Inertia, viscous damping & elastic spring forces', '$\\text{N}$ or $\\text{kN}$'] },
      { cellsFa: ['$p(t), p_{\\text{eff}}(t)$', 'Applied / Effective Force', 'نیروی خارجی یا نیروی زلزله مؤثر $-m\\ddot{u}_g(t)$', '$\\text{N}$ یا $\\text{kN}$'], cellsEn: ['$p(t), p_{\\text{eff}}(t)$', 'Applied / Effective Force', 'External force or effective seismic force $-m\\ddot{u}_g(t)$', '$\\text{N}$ or $\\text{kN}$'] },
      { cellsFa: ['$V_b, M_b$', 'Base Shear & Moment', 'برش پایه و لنگر واژگونی کل در تراز شالوده', '$\\text{kN}, \\text{kN}\\cdot\\text{m}$'], cellsEn: ['$V_b, M_b$', 'Base Shear & Moment', 'Total base shear and overturning moment', '$\\text{kN}, \\text{kN}\\cdot\\text{m}$'] },
      { cellsFa: ['$E, I_c, I_b, \\rho$', 'Flexural Properties', 'مدول الاستیسیته، ممان اینرسی ستون/تیر و نسبت سختی', '$\\text{Pa}, \\text{m}^4, (-)$'], cellsEn: ['$E, I_c, I_b, \\rho$', 'Flexural Properties', 'Elastic modulus, section inertias & stiffness ratio', '$\\text{Pa}, \\text{m}^4, (-)$'] },
    ],
  },
];

// ============================================================================
// 7 INDEPENDENT WORKED NUMERICAL EXAMPLES (Section 7 of Prompt — Fresh SI Numbers)
// ============================================================================
export const CH01_WORKED_EXAMPLES: readonly Ch01WorkedExample[] = [
  {
    id: 'ex1_stiffness',
    code: 'مثال مستقل ۱.۱',
    partNumber: 3,
    titleFa: 'محاسبه سختی جانبی یک قاب صنعتی فولادی تحت شرایط تکیه‌گاهی متفاوت و تیر انعطاف‌پذیر',
    titleEn: 'Lateral Stiffness of a One-Story Steel Frame: Support Conditions & Flexible Girder',
    problemStatementFa:
      'یک قاب خمشی یک‌طبقه فولادی به ارتفاع آزاد $h = 5.0\\;\\text{m}$ و دهانه $L = 7.5\\;\\text{m}$ از دو ستون یکسان با $I_c = 1.25\\times 10^{-4}\\;\\text{m}^4$ و $E = 200\\;\\text{GPa}$ تشکیل شده است. سختی جانبی کل قاب را در سه حالت زیر محاسبه و مقایسه کنید: (الف) تیر صلب و هر دو پایه گیردار، (ب) تیر صلب با یک پایه گیردار و یک پایه مفصلی، (ج) هر دو پایه گیردار با تیر انعطاف‌پذیر دارای $I_b = 1.50\\times 10^{-4}\\;\\text{m}^4$.',
    problemStatementEn:
      'A one-story steel frame ($h=5.0\\;\\text{m}$, $L=7.5\\;\\text{m}$) has two identical columns ($I_c=1.25\\times 10^{-4}\\;\\text{m}^4$, $E=200\\;\\text{GPa}$). Find total lateral stiffness for (a) rigid girder & both bases fixed, (b) rigid girder with one fixed & one pinned base, and (c) fixed bases with flexible girder $I_b = 1.50\\times 10^{-4}\\;\\text{m}^4$.',
    givenDataFa: ['$h = 5.0\\;\\text{m}$، $L = 7.5\\;\\text{m}$', '$E = 2.0\\times 10^{11}\\;\\text{N/m}^2$', '$I_c = 1.25\\times 10^{-4}\\;\\text{m}^4$، $I_b = 1.50\\times 10^{-4}\\;\\text{m}^4$'],
    givenDataEn: ['$h = 5.0\\;\\text{m}$, $L = 7.5\\;\\text{m}$', '$E = 2.0\\times 10^{11}\\;\\text{N/m}^2$', '$I_c = 1.25\\times 10^{-4}\\;\\text{m}^4$, $I_b = 1.50\\times 10^{-4}\\;\\text{m}^4$'],
    assumptionsFa: ['رفتار خطی الاستیک، تغییرشکل برشی و محوری ناچیز', 'دیافراگم سقف صلب در صفحه (هر دو ستون جابه‌جایی افقی یکسان $u$ دارند — ترکیب موازی)'],
    assumptionsEn: ['Linear elastic Euler–Bernoulli bending, negligible shear/axial deformation', 'Rigid in-plane diaphragm enforcing identical lateral drift $u$ (parallel columns)'],
    diagramNoteFa: 'رجوع به نگاره ۱.۴ (اثر شرایط تکیه‌گاهی و انحنای دوگانه در برابر تک‌گانه).',
    diagramNoteEn: 'See Figure 1.4 (fixed vs. pinned curvature and stiffness slope comparison).',
    equationsTex: 'k_{\\text{ff}} = \\frac{12EI_c}{h^3}, \\quad k_{\\text{pf}} = \\frac{3EI_c}{h^3}, \\quad k_{\\text{flex}} = \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4}, \\quad \\rho = \\frac{I_b/L}{2I_c/h}',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه ضریب پایه $EI_c / h^3$:',
        titleEn: 'Step 1 — Compute base flexural factor $EI_c/h^3$:',
        tex: '\\frac{EI_c}{h^3} = \\frac{(2.0\\times 10^{11})(1.25\\times 10^{-4})}{5.0^3} = \\frac{2.50\\times 10^7}{125} = 200{,}000\\;\\text{N/m} = 200\\;\\text{kN/m}',
      },
      {
        titleFa: 'گام ۲ — حالت (الف) تیر صلب و دو پایه گیردار (موازی):',
        titleEn: 'Step 2 — Case (a) Rigid girder, both bases fixed:',
        tex: 'k_{(a)} = 2\\left(\\frac{12EI_c}{h^3}\\right) = 24 \\times 200 = 4800\\;\\text{kN/m}',
      },
      {
        titleFa: 'گام ۳ — حالت (ب) یک پایه گیردار + یک پایه مفصلی (موازی):',
        titleEn: 'Step 3 — Case (b) One fixed base + one pinned base:',
        tex: 'k_{(b)} = \\frac{12EI_c}{h^3} + \\frac{3EI_c}{h^3} = 2400 + 600 = 3000\\;\\text{kN/m} \\quad (-37.5\\%)',
      },
      {
        titleFa: 'گام ۴ — حالت (ج) محاسبه نسبت $\\rho$ و سختی قاب با تیر انعطاف‌پذیر:',
        titleEn: 'Step 4 — Case (c) Beam-to-column ratio $\\rho$ and flexible-girder stiffness:',
        tex: '\\rho = \\frac{1.50\\times 10^{-4}/7.5}{2(1.25\\times 10^{-4})/5.0} = \\frac{2.0\\times 10^{-5}}{5.0\\times 10^{-5}} = 0.40 \\implies k_{(c)} = 4800 \\times \\frac{12(0.40)+1}{12(0.40)+4} = 4800\\times\\frac{5.8}{8.8} = 3163.6\\;\\text{kN/m}',
      },
    ],
    finalAnswerFa: '$k_{(a)} = 4800\\;\\text{kN/m}$، $k_{(b)} = 3000\\;\\text{kN/m}$، و $k_{(c)} = 3163.6\\;\\text{kN/m}$.',
    finalAnswerEn: '$k_{(a)} = 4800\\;\\text{kN/m}$, $k_{(b)} = 3000\\;\\text{kN/m}$, and $k_{(c)} = 3163.6\\;\\text{kN/m}$.',
    interpretationFa:
      'مفصلی شدن حتی یک تکیه‌گاه، سختی جانبی کل قاب را $37.5\\%$ کاهش می‌دهد؛ همچنین فرض غیرواقعی تیر کاملاً صلب در حالی که $\\rho = 0.40$ است، سختی قاب را بیش از $51\\%$ بیش‌برآورد می‌کند که منجر به محاسبه نادرست دوره تناوب و نیروهای لرزه‌ای خواهد شد.',
    interpretationEn:
      'Pinning just one column base drops lateral stiffness by 37.5%; assuming an infinitely rigid girder when $\\rho=0.40$ overestimates stiffness by over 51%.',
  },
  {
    id: 'ex2_eom_external',
    code: 'مثال مستقل ۱.۲',
    partNumber: 6,
    titleFa: 'استخراج معادله حرکت سیستم جرم–فنر–میراگر معادل یک سالن صنعتی تحت بار خارجی',
    titleEn: 'Deriving the Governing Equation of Motion of an SDOF Hall Under External Force',
    problemStatementFa:
      'دال سقف یک سالن آزمایشگاهی دارای وزن مؤثر $W = 392.4\\;\\text{kN}$ است که روی ۴ ستون موازی با سختی جانبی هر ستون $k_c = 900\\;\\text{kN/m}$ قرار دارد. آزمایش ارتعاش نشان داده ضریب میرایی ویسکوز معادل سیستم برابر $c = 48\\;\\text{kN}\\cdot\\text{s/m}$ است. اگر نیروی باد دینامیکی افقی $p(t) = 60\\sin(8t)\\;\\text{kN}$ به بام وارد شود، معادله حرکت سیستم را در واحدهای استاندارد SI ($\\text{kg}, \\text{N}, \\text{m}, \\text{s}$) و شکل نرمال‌شده استخراج کنید.',
    problemStatementEn:
      'A laboratory hall roof weighs $W=392.4\\;\\text{kN}$ supported by 4 parallel columns ($k_c = 900\\;\\text{kN/m}$ each) with equivalent viscous damping $c=48\\;\\text{kN}\\cdot\\text{s/m}$. Derive the governing equation of motion under horizontal dynamic wind force $p(t)=60\\sin(8t)\\;\\text{kN}$.',
    givenDataFa: ['$W = 392.4\\;\\text{kN}$ ($g = 9.81\\;\\text{m/s}^2$)', '۴ ستون موازی هرکدام $k_c = 900\\;\\text{kN/m}$', '$c = 48\\;\\text{kN}\\cdot\\text{s/m}$، $p(t) = 60\\sin(8t)\\;\\text{kN}$'],
    givenDataEn: ['$W = 392.4\\;\\text{kN}$ ($g = 9.81\\;\\text{m/s}^2$)', '4 parallel columns, $k_c = 900\\;\\text{kN/m}$ each', '$c = 48\\;\\text{kN}\\cdot\\text{s/m}$, $p(t) = 60\\sin(8t)\\;\\text{kN}$'],
    assumptionsFa: ['جرم کاملاً در بام متمرکز و ستون‌ها بدون جرم هستند', 'فونداسیون ثابت ($u_g=0$) و حرکت یک‌جهته خطی بدون پیچش'],
    assumptionsEn: ['Lumped roof mass with massless columns', 'Fixed foundation ($u_g=0$) and symmetric linear horizontal sway'],
    diagramNoteFa: 'رجوع به نگاره‌های ۱.۳ و ۱.۶ (مدل کامل $m\\text{–}k\\text{–}c$ و FBD).',
    diagramNoteEn: 'See Figures 1.3 and 1.6 (Mass–Spring–Damper model & FBD).',
    equationsTex: 'm = \\frac{W}{g}, \\quad k_{\\text{eq}} = \\sum k_i, \\quad m\\ddot{u}(t) + c\\dot{u}(t) + k_{\\text{eq}}u(t) = p(t)',
    steps: [
      {
        titleFa: 'گام ۱ — تبدیل وزن بام به جرم در واحد $\\text{kg}$ (و $\\text{t}$):',
        titleEn: 'Step 1 — Convert roof weight to mass in $\\text{kg}$ (and metric tonnes):',
        tex: 'm = \\frac{W}{g} = \\frac{392.4\\times 10^3\\;\\text{N}}{9.81\\;\\text{m/s}^2} = 40{,}000\\;\\text{kg} = 40.0\\;\\text{t}',
      },
      {
        titleFa: 'گام ۲ — سختی معادل ۴ ستون موازی زیر دیافراگم صلب:',
        titleEn: 'Step 2 — Parallel lateral stiffness of 4 identical columns:',
        tex: 'k_{\\text{eq}} = 4 \\times 900\\;\\text{kN/m} = 3600\\;\\text{kN/m} = 3.60\\times 10^6\\;\\text{N/m}',
      },
      {
        titleFa: 'گام ۳ — جایگذاری در معادله تعادل دینامیکی (در واحدهای $\\text{N}$ و نیز $\\text{kN}$):',
        titleEn: 'Step 3 — Assemble governing equation of motion:',
        tex: '40{,}000\\,\\ddot{u} + 48{,}000\\,\\dot{u} + 3.60\\times 10^6\\,u = 60{,}000\\sin(8t) \\quad [\\text{N}]',
      },
      {
        titleFa: 'گام ۴ — تقسیم طرفین بر $m = 40{,}000\\;\\text{kg}$ برای استخراج فرم نرمال‌شده:',
        titleEn: 'Step 4 — Normalize by dividing through by $m = 40{,}000\\;\\text{kg}$:',
        tex: '\\ddot{u}(t) + 1.20\\,\\dot{u}(t) + 90.0\\,u(t) = 1.50\\sin(8t) \\quad [\\text{m/s}^2]',
      },
    ],
    finalAnswerFa: '$40\\ddot{u} + 48\\dot{u} + 3600u = 60\\sin(8t)$ (برحسب $\\text{kN}, \\text{m}, \\text{s}$) یا فرم نرمال $\\ddot{u} + 1.20\\dot{u} + 90u = 1.50\\sin(8t)$.',
    finalAnswerEn: '$40\\ddot{u} + 48\\dot{u} + 3600u = 60\\sin(8t)$ ($\\text{kN}, \\text{m}, \\text{s}$) or normalized $\\ddot{u} + 1.20\\dot{u} + 90u = 1.50\\sin(8t)$.',
    interpretationFa:
      'ضریب $u$ در فرم نرمال برابر $\\omega_n^2 = k/m = 90\\;\\text{rad}^2/\\text{s}^2$ ($\\omega_n = 9.49\\;\\text{rad/s}$) است. چون بسامد نیروی باد ($8\\;\\text{rad/s}$) به بسامد طبیعی سازه ($9.49\\;\\text{rad/s}$) نزدیک است، پاسخ دینامیکی بزرگ‌نمایی چشمگیری نسبت به حالت استاتیکی خواهد داشت.',
    interpretationEn:
      'In normalized form, $\\omega_n^2 = 90\\;\\text{rad}^2/\\text{s}^2$ ($\\omega_n = 9.49\\;\\text{rad/s}$), close to the $8\\;\\text{rad/s}$ excitation — signaling significant dynamic amplification.',
  },
  {
    id: 'ex3_spring_damper_forces',
    code: 'مثال مستقل ۱.۳',
    partNumber: 5,
    titleFa: 'محاسبه نیروی لحظه‌ای فنر، نیروی میرایی ویسکوز و بررسی تعادل دینامیکی دالامبر',
    titleEn: 'Instantaneous Elastic, Damping & Inertial Force Balance Calculation',
    problemStatementFa:
      'در سیستم SDOF مثال ۱.۲ ($m = 40\\;\\text{t}$، $k = 3600\\;\\text{kN/m}$، $c = 48\\;\\text{kN}\\cdot\\text{s/m}$)، در لحظه خاصی جابه‌جایی بام برابر $u = +0.025\\;\\text{m}$ (به راست)، سرعت آن $\\dot{u} = -0.30\\;\\text{m/s}$ (در حال بازگشت به چپ) و نیروی خارجی لحظه‌ای $p = +45.0\\;\\text{kN}$ است. نیروهای $f_S$، $f_D$، شتاب لحظه‌ای $\\ddot{u}$ و نیروی اینرسی $f_I$ را با جهت دقیق تعیین کنید.',
    problemStatementEn:
      'For the SDOF system ($m=40\\;\\text{t}$, $k=3600\\;\\text{kN/m}$, $c=48\\;\\text{kN}\\cdot\\text{s/m}$), at an instant where $u=+0.025\\;\\text{m}$, $\\dot{u}=-0.30\\;\\text{m/s}$, and $p=+45.0\\;\\text{kN}$, determine $f_S$, $f_D$, acceleration $\\ddot{u}$, and inertia force $f_I$.',
    givenDataFa: ['$m = 40\\;\\text{t}$، $k = 3600\\;\\text{kN/m}$، $c = 48\\;\\text{kN}\\cdot\\text{s/m}$', '$u = +0.025\\;\\text{m}$، $\\dot{u} = -0.30\\;\\text{m/s}$، $p = +45.0\\;\\text{kN}$'],
    givenDataEn: ['$m = 40\\;\\text{t}$, $k = 3600\\;\\text{kN/m}$, $c = 48\\;\\text{kN}\\cdot\\text{s/m}$', '$u = +0.025\\;\\text{m}$, $\\dot{u} = -0.30\\;\\text{m/s}$, $p = +45.0\\;\\text{kN}$'],
    assumptionsFa: ['قرارداد علامت: راست مثبت ($+$) و چپ منفی ($-$)'],
    assumptionsEn: ['Sign convention: rightward positive ($+$), leftward negative ($-$)'],
    diagramNoteFa: 'به جهت مخالف $f_S$ (به چپ) و $f_D$ (به راست، زیرا سرعت به چپ است) روی FBD دقت کنید.',
    diagramNoteEn: 'Note opposing directions on the FBD: $f_S$ pulls left while $f_D$ resists leftward velocity by pushing right.',
    equationsTex: 'f_S = ku, \\quad f_D = c\\dot{u}, \\quad m\\ddot{u} = p - f_S - f_D, \\quad f_I = m\\ddot{u}',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه نیروی بازگرداننده فنری $f_S$ (اثر روی جرم: $90.0\\;\\text{kN}$ به چپ):',
        titleEn: 'Step 1 — Elastic spring restoring force $f_S$ (acting leftward on mass):',
        tex: 'f_S = ku = (3600\\;\\text{kN/m})(+0.025\\;\\text{m}) = +90.0\\;\\text{kN} \\quad (\\text{leftward on mass})',
      },
      {
        titleFa: 'گام ۲ — محاسبه نیروی میرایی ویسکوز $f_D$ (تأکید بر علامت منفی سرعت؛ اثر روی جرم: $14.4\\;\\text{kN}$ به راست):',
        titleEn: 'Step 2 — Viscous damping force $f_D$ (note negative velocity; acting rightward on mass):',
        tex: 'f_D = c\\dot{u} = (48\\;\\text{kN}\\cdot\\text{s/m})(-0.30\\;\\text{m/s}) = -14.4\\;\\text{kN} \\quad (\\text{rightward on mass})',
      },
      {
        titleFa: 'گام ۳ — تعیین نیروی خالص و شتاب لحظه‌ای از قانون دوم نیوتن:',
        titleEn: 'Step 3 — Net force and instantaneous acceleration from Newton’s 2nd law:',
        tex: 'm\\ddot{u} = p - f_S - f_D = 45.0 - 90.0 - (-14.4) = -30.6\\;\\text{kN} \\implies \\ddot{u} = \\frac{-30.6}{40.0} = -0.765\\;\\text{m/s}^2',
      },
      {
        titleFa: 'گام ۴ — کنترل تعادل دینامیکی دالامبر:',
        titleEn: 'Step 4 — Verify d’Alembert dynamic equilibrium:',
        tex: 'f_I + f_D + f_S = (-30.6) + (-14.4) + (+90.0) = +45.0\\;\\text{kN} = p \\;\\checkmark',
      },
    ],
    finalAnswerFa: '$f_S = 90.0\\;\\text{kN}$ (مقاوم به چپ)، $f_D = -14.4\\;\\text{kN}$ (مقاوم به راست در خلاف سرعت چپ‌رونده)، $\\ddot{u} = -0.765\\;\\text{m/s}^2$ و $f_I = -30.6\\;\\text{kN}$.',
    finalAnswerEn: '$f_S = 90.0\\;\\text{kN}$ (pulling left), $f_D = -14.4\\;\\text{kN}$ (opposing leftward motion), $\\ddot{u} = -0.765\\;\\text{m/s}^2$, $f_I = -30.6\\;\\text{kN}$.',
    interpretationFa:
      'این مثال یک نکته حیاتی را اثبات می‌کند: فنر و میراگر همیشه هم‌جهت نیستند! در حالی که جرم هنوز در سمت راست مبدأ قرار دارد ($u>0$) اما به سمت مبدأ بازمی‌گردد ($\\dot{u}<0$)، فنر آن را به چپ می‌کشد ولی میراگر در برابر حرکت چپ‌رونده مقاومت کرده و نیرویی به سمت راست اعمال می‌کند.',
    interpretationEn:
      'Spring and damper forces do not always point the same way: when $u > 0$ while returning toward equilibrium ($\\dot{u} < 0$), the spring pulls left whereas the damper pushes right to resist the leftward speed.',
  },
  {
    id: 'ex4_earthquake_eom',
    code: 'مثال مستقل ۱.۴',
    partNumber: 7,
    titleFa: 'استخراج معادله حرکت یک برج مخزن آب مرتفع تحت تحریک پایه زلزله و نیروی زلزله مؤثر',
    titleEn: 'Equation of Motion & Effective Seismic Force of an Elevated Water Tower',
    problemStatementFa:
      'یک مخزن آب مرتفع بتنی به ارتفاع پایه $h = 18.0\\;\\text{m}$ دارای جرم کل (مخزن + آب پر) برابر $m = 85.0\\;\\text{t}$، سختی جانبی پایه $k = 2125\\;\\text{kN/m}$ و نسبت میرایی ویسکوز $\\zeta = 2.0\\%$ است. اگر پایه برج تحت شتاب‌نگاشت افقی زمین $\\ddot{u}_g(t)$ با بیشینه شتاب زمین $\\text{PGA} = 0.35g$ قرار گیرد، (الف) ضریب میرایی $c$ و معادله حرکت را استخراج کنید و (ب) بیشینه نیروی زلزله مؤثر $p_{\\text{eff},\\max}$ را بیابید.',
    problemStatementEn:
      'An elevated concrete water tower ($h=18.0\\;\\text{m}$) has total mass $m=85.0\\;\\text{t}$, lateral shaft stiffness $k=2125\\;\\text{kN/m}$, and damping ratio $\\zeta = 2.0\\%$. Under earthquake shaking with $\\text{PGA}=0.35g$, (a) compute $c$ and write the EOM, and (b) find peak effective earthquake force $p_{\\text{eff},\\max}$.',
    givenDataFa: ['$m = 85.0\\;\\text{t} = 85{,}000\\;\\text{kg}$', '$k = 2125\\;\\text{kN/m}$، $\\zeta = 0.02$', '$\\ddot{u}_{go} = 0.35g = 0.35 \\times 9.81 = 3.4335\\;\\text{m/s}^2$'],
    givenDataEn: ['$m = 85.0\\;\\text{t} = 85{,}000\\;\\text{kg}$', '$k = 2125\\;\\text{kN/m}$, $\\zeta = 0.02$', '$\\ddot{u}_{go} = 0.35g = 3.4335\\;\\text{m/s}^2$'],
    assumptionsFa: ['جرم آب در مدل ساده تک‌درجه‌آزادی با کاسه مخزن یکپارچه فرض می‌شود', 'تحریک افقی پایه یکنواخت بدون چرخش پی'],
    assumptionsEn: ['Water mass lumped rigidly with vessel for SDOF formulation', 'Uniform horizontal ground translation without rocking'],
    diagramNoteFa: 'رجوع به نگاره‌های ۱.۱ و ۱.۸ (برج آب مرتفع و معادل‌سازی تحریک پایه با $p_{\\text{eff}} = -m\\ddot{u}_g$).',
    diagramNoteEn: 'See Figures 1.1 and 1.8 (elevated tank and base-excitation equivalence).',
    equationsTex: '\\omega_n = \\sqrt{\\frac{k}{m}}, \\quad c = 2\\zeta\\sqrt{km}, \\quad m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t)',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه بسامد زاویه‌ای طبیعی $\\omega_n$ و دوره تناوب $T_n$:',
        titleEn: 'Step 1 — Natural circular frequency $\\omega_n$ and period $T_n$:',
        tex: '\\omega_n = \\sqrt{\\frac{2125}{85.0}} = \\sqrt{25.0} = 5.00\\;\\text{rad/s}, \\qquad T_n = \\frac{2\\pi}{5.00} = 1.257\\;\\text{s}',
      },
      {
        titleFa: 'گام ۲ — محاسبه ضریب میرایی ویسکوز $c$:',
        titleEn: 'Step 2 — Viscous damping coefficient $c$:',
        tex: 'c = 2\\zeta m\\omega_n = 2(0.02)(85.0\\;\\text{t})(5.00\\;\\text{rad/s}) = 17.0\\;\\text{kN}\\cdot\\text{s/m}',
      },
      {
        titleFa: 'گام ۳ — نگارش معادله حرکت تحت تحریک پایه برحسب جابه‌جایی نسبی $u(t)$:',
        titleEn: 'Step 3 — Governing base-excitation equation in relative drift $u(t)$:',
        tex: '85.0\\,\\ddot{u}(t) + 17.0\\,\\dot{u}(t) + 2125\\,u(t) = -85.0\\,\\ddot{u}_g(t) \\quad [\\text{kN}]',
      },
      {
        titleFa: 'گام ۴ — محاسبه بیشینه نیروی زلزله مؤثر در لحظه رخداد $\\text{PGA}$:',
        titleEn: 'Step 4 — Peak effective earthquake force at $\\text{PGA}$:',
        tex: 'p_{\\text{eff},\\max} = m\\,\\ddot{u}_{go} = 85.0\\;\\text{t} \\times 3.4335\\;\\text{m/s}^2 = 291.85\\;\\text{kN} \\;(= 0.35\\,W)',
      },
    ],
    finalAnswerFa: 'معادله حرکت: $85\\ddot{u} + 17\\dot{u} + 2125u = -85\\ddot{u}_g(t)\\;\\text{kN}$ و بیشینه نیروی زلزله مؤثر برابر $291.85\\;\\text{kN}$.',
    finalAnswerEn: 'EOM: $85\\ddot{u} + 17\\dot{u} + 2125u = -85\\ddot{u}_g(t)\\;\\text{kN}$; peak effective seismic force $291.85\\;\\text{kN}$.',
    interpretationFa:
      'اگر مخزن خالی باشد و جرم به یک‌چهارم کاهش یابد، بیشینه نیروی مؤثر نیز دقیقاً به یک‌چهارم کاهش می‌یابد! این نتیجه نشان می‌دهد چرا سبک‌سازی بام‌ها و کنترل جرم در ترازهای فوقانی، موثرترین راهبرد کاهش تقاضای لرزه‌ای است.',
    interpretationEn:
      'Emptying the tank reduces $p_{\\text{eff}}$ proportionally to mass — showing why lightweight roofs and minimizing elevated mass directly reduce seismic demand.',
  },
  {
    id: 'ex5_rel_abs_forces',
    code: 'مثال مستقل ۱.۵',
    partNumber: 8,
    titleFa: 'محاسبه جابه‌جایی و شتاب نسبی در برابر مطلق و استخراج برش و لنگر طراحی ستون‌ها',
    titleEn: 'Relative vs. Absolute Motion & Recovering Design Column Shear and Bending Moment',
    problemStatementFa:
      'یک قاب یک‌طبقه متقارن با دو ستون دو سر گیردار ($h = 4.0\\;\\text{m}$، $k = 3200\\;\\text{kN/m}$، $m = 50\\;\\text{t}$، $c = 20\\;\\text{kN}\\cdot\\text{s/m}$) تحت زلزله قرار دارد. در لحظه بحرانی $t^*$ مقادیر زیر ثبت شده‌اند: جابه‌جایی زمین $u_g = +0.060\\;\\text{m}$، شتاب زمین $\\ddot{u}_g = -2.40\\;\\text{m/s}^2$، جابه‌جایی نسبی بام $u = +0.035\\;\\text{m}$ و سرعت نسبی $\\dot{u} = 0$. (الف) جابه‌جایی مطلق $u^t$، شتاب نسبی $\\ddot{u}$ و شتاب مطلق بام $\\ddot{u}^t$ را بیابید. (ب) برش پایه، برش هر ستون و بیشینه لنگر خمشی هر ستون را استخراج کنید.',
    problemStatementEn:
      'A symmetric two-column fixed-base frame ($h=4.0\\;\\text{m}$, $k=3200\\;\\text{kN/m}$, $m=50\\;\\text{t}$, $c=20\\;\\text{kN}\\cdot\\text{s/m}$) experiences at $t^*$: $u_g=+0.060\\;\\text{m}$, $\\ddot{u}_g=-2.40\\;\\text{m/s}^2$, relative drift $u=+0.035\\;\\text{m}$, and $\\dot{u}=0$. Find (a) $u^t$, $\\ddot{u}$, $\\ddot{u}^t$, and (b) base shear, column shear, and max column bending moment.',
    givenDataFa: ['$h = 4.0\\;\\text{m}$، ۲ ستون دو سر گیردار، $k = 3200\\;\\text{kN/m}$، $m = 50\\;\\text{t}$', '$u_g = +0.060\\;\\text{m}$، $\\ddot{u}_g = -2.40\\;\\text{m/s}^2$، $u = +0.035\\;\\text{m}$، $\\dot{u} = 0$'],
    givenDataEn: ['$h = 4.0\\;\\text{m}$, 2 fixed–fixed columns, $k=3200\\;\\text{kN/m}$, $m=50\\;\\text{t}$', '$u_g=+0.060\\;\\text{m}$, $\\ddot{u}_g=-2.40\\;\\text{m/s}^2$, $u=+0.035\\;\\text{m}$, $\\dot{u}=0$'],
    assumptionsFa: ['تیر سقف صلب (نقطه عطف در میانه ارتفاع $h/2$)', 'رفتار خطی الاستیک جهت بازیابی نیروهای اعضا از $f_S = ku$'],
    assumptionsEn: ['Rigid roof girder (inflection point at mid-height $h/2$)', 'Linear elastic member force recovery via $f_S = ku$'],
    diagramNoteFa: 'رجوع به نگاره‌های ۱.۸ و ۱.۱۰ (تفکیک $u, u_g, u^t$ و بازیابی دیاگرام لنگر ستون‌ها).',
    diagramNoteEn: 'See Figures 1.8 and 1.10 (relative/absolute kinematics and column force recovery).',
    equationsTex: 'u^t = u + u_g, \\quad m\\ddot{u}^t + c\\dot{u} + ku = 0, \\quad V_b = f_S = ku, \\quad M_c = \\frac{V_c\\,h}{2}',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه جابه‌جایی مطلق بام $u^t$:',
        titleEn: 'Step 1 — Absolute roof displacement $u^t$:',
        tex: 'u^t = u + u_g = 0.035 + 0.060 = +0.095\\;\\text{m} = 95\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — محاسبه نیروی الاستیک (برش پایه) و شتاب مطلق بام از تعادل $m\\ddot{u}^t + c\\dot{u} + ku = 0$:',
        titleEn: 'Step 2 — Elastic base shear $f_S$ and absolute roof acceleration $\\ddot{u}^t$:',
        tex: 'f_S = ku = 3200(0.035) = 112.0\\;\\text{kN}, \\quad f_D = 0 \\implies \\ddot{u}^t = -\\frac{f_S}{m} = -\\frac{112.0}{50.0} = -2.24\\;\\text{m/s}^2',
      },
      {
        titleFa: 'گام ۳ — استخراج شتاب نسبی بام $\\ddot{u} = \\ddot{u}^t - \\ddot{u}_g$:',
        titleEn: 'Step 3 — Relative acceleration $\\ddot{u} = \\ddot{u}^t - \\ddot{u}_g$:',
        tex: '\\ddot{u} = (-2.24) - (-2.40) = +0.16\\;\\text{m/s}^2',
      },
      {
        titleFa: 'گام ۴ — بازیابی نیروهای داخلی اعضا (تأکید: از $u$ استفاده می‌شود، نه $u^t$!):',
        titleEn: 'Step 4 — Recover element forces (using relative drift $u$, NEVER $u^t$):',
        tex: 'V_b = 112.0\\;\\text{kN}, \\quad V_c = \\frac{V_b}{2} = 56.0\\;\\text{kN}, \\quad M_c = \\frac{V_c\\,h}{2} = \\frac{56.0 \\times 4.0}{2} = 112.0\\;\\text{kN}\\cdot\\text{m}',
      },
    ],
    finalAnswerFa: '$u^t = 95\\;\\text{mm}$، $\\ddot{u}^t = -2.24\\;\\text{m/s}^2$، $\\ddot{u} = +0.16\\;\\text{m/s}^2$؛ برش پایه $V_b = 112\\;\\text{kN}$، برش هر ستون $56\\;\\text{kN}$ و لنگر حداکثر دو سر هر ستون $112\\;\\text{kN}\\cdot\\text{m}$.',
    finalAnswerEn: '$u^t = 95\\;\\text{mm}$, $\\ddot{u}^t = -2.24\\;\\text{m/s}^2$, $\\ddot{u} = +0.16\\;\\text{m/s}^2$; $V_b = 112\\;\\text{kN}$, $V_c = 56\\;\\text{kN}$, $M_c = 112\\;\\text{kN}\\cdot\\text{m}$.',
    interpretationFa:
      'اگر دانشجو به‌اشتباه از جابه‌جایی مطلق $u^t = 0.095\\;\\text{m}$ استفاده می‌کرد، برش پایه را $304\\;\\text{kN}$ (تقریباً ۲.۷ برابر مقدار واقعی!) محاسبه می‌کرد. بخش $60\\;\\text{mm}$ حرکت صلب زمین هیچ خمشی در ستون ایجاد نمی‌کند.',
    interpretationEn:
      'Mistakenly using $u^t = 95\\;\\text{mm}$ would yield a fictitious $304\\;\\text{kN}$ base shear (2.7× too high). The $60\\;\\text{mm}$ rigid-body ground translation causes zero column bending.',
  },
  {
    id: 'ex6_static_dynamic_combo',
    code: 'مثال مستقل ۱.۶',
    partNumber: 9,
    titleFa: 'ترکیب پاسخ استاتیکی (باد پایدار) و دینامیکی (تندباد نوسانی) با کنترل مرز تسلیم',
    titleEn: 'Combining Static Steady Wind and Dynamic Gust Responses with Yield Check',
    problemStatementFa:
      'یک دکل ارتباطی سبک با مدل SDOF دارای سختی جانبی $k = 800\\;\\text{kN/m}$ و تغییرمکان تسلیم الاستیک $u_y = 32\\;\\text{mm}$ است. این دکل هم‌زمان تحت فشار باد ثابت استاتیکی $P_{\\text{st}} = 12.0\\;\\text{kN}$ و مؤلفه دینامیکی نوسانی با تاریخچه پاسخ محاسبه‌شده $u_{\\text{dyn}}(t) = 0.011\\sin(6t)\\;\\text{m}$ قرار می‌گیرد. (الف) پاسخ کل $u_{\\text{tot}}(t)$ و بیشینه نیروی پایه را بیابید و اعتبار برهم‌نهی را بررسی کنید. (ب) اگر مؤلفه دینامیکی دو برابر شود ($22\\;\\text{mm}$)، آیا برهم‌نهی همچنان معتبر است؟',
    problemStatementEn:
      'A communication tower modeled as an SDOF system ($k=800\\;\\text{kN/m}$, yield drift $u_y = 32\\;\\text{mm}$) carries steady wind $P_{\\text{st}}=12.0\\;\\text{kN}$ plus dynamic gust response $u_{\\text{dyn}}(t) = 0.011\\sin(6t)\\;\\text{m}$. (a) Find $u_{\\text{tot}}(t)$, peak base shear, and verify superposition. (b) Check validity if dynamic amplitude doubles to $22\\;\\text{mm}$.',
    givenDataFa: ['$k = 800\\;\\text{kN/m}$، $u_y = 32\\;\\text{mm}$', '$P_{\\text{st}} = 12.0\\;\\text{kN}$، $u_{\\text{dyn}}(t) = 11\\sin(6t)\\;\\text{mm}$'],
    givenDataEn: ['$k = 800\\;\\text{kN/m}$, $u_y = 32\\;\\text{mm}$', '$P_{\\text{st}} = 12.0\\;\\text{kN}$, $u_{\\text{dyn}}(t) = 11\\sin(6t)\\;\\text{mm}$'],
    assumptionsFa: ['رفتار تا $u_y = 32\\;\\text{mm}$ کاملاً خطی الاستیک است'],
    assumptionsEn: ['Strictly linear elastic behavior for $|u| \\le u_y = 32\\;\\text{mm}$'],
    diagramNoteFa: 'رجوع به نگاره ۱.۹ و انیمیشن ۰۶ (جمع مؤلفه ثابت و نوسانی + خط آستانه تسلیم).',
    diagramNoteEn: 'See Figure 1.9 and Animation 06 (linear sum vs. yield threshold).',
    equationsTex: 'u_{\\text{st}} = \\frac{P_{\\text{st}}}{k}, \\qquad u_{\\text{tot}}(t) = u_{\\text{st}} + u_{\\text{dyn}}(t) \\;(\\text{if } |u_{\\text{tot}}| \\le u_y)',
    steps: [
      {
        titleFa: 'گام ۱ — محاسبه مؤلفه جابه‌جایی استاتیکی ثابت:',
        titleEn: 'Step 1 — Constant static deflection:',
        tex: 'u_{\\text{st}} = \\frac{12.0\\;\\text{kN}}{800\\;\\text{kN/m}} = 0.015\\;\\text{m} = 15.0\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — ترکیب پاسخ کل و کنترل شرط خطی بودن (حالت الف):',
        titleEn: 'Step 2 — Superpose total response and check linearity (Part a):',
        tex: 'u_{\\text{tot}}(t) = 15.0 + 11.0\\sin(6t)\\;\\text{mm} \\implies u_{\\text{tot},\\max} = 26.0\\;\\text{mm} < u_y = 32\\;\\text{mm} \\;\\checkmark',
      },
      {
        titleFa: 'گام ۳ — محاسبه بیشینه برش پایه از مجموع خطی:',
        titleEn: 'Step 3 — Peak elastic base shear:',
        tex: 'V_{b,\\max} = k\\,u_{\\text{tot},\\max} = 800 \\times 0.026 = 20.8\\;\\text{kN} = 12.0 + 8.8\\;\\text{kN}',
      },
      {
        titleFa: 'گام ۴ — بررسی حالت (ب) با دامنه دینامیکی $22\\;\\text{mm}$ (تسلیم رخ داده و برهم‌نهی باطل است):',
        titleEn: 'Step 4 — Check Part (b) with doubled dynamic amplitude ($22\\;\\text{mm}$ — yielded, superposition invalid):',
        tex: 'u_{\\text{st}} + u_{\\text{dyn},\\max} = 15.0 + 22.0 = 37.0\\;\\text{mm} > u_y = 32.0\\;\\text{mm} \\implies \\text{Yielded (Superposition Invalid)}',
      },
    ],
    finalAnswerFa: 'در حالت (الف) پاسخ کل $u_{\\text{tot}}(t) = 15 + 11\\sin(6t)\\;\\text{mm}$ ($V_{b,\\max} = 20.8\\;\\text{kN}$) و برهم‌نهی کاملاً معتبر است. در حالت (ب) به‌علت عبور از $u_y = 32\\;\\text{mm}$ سازه تسلیم شده و برهم‌نهی خطی نامعتبر است.',
    finalAnswerEn: 'Part (a): $u_{\\text{tot}}(t) = 15 + 11\\sin(6t)\\;\\text{mm}$ ($V_{b,\\max} = 20.8\\;\\text{kN}$), superposition valid. Part (b): $37\\;\\text{mm} > u_y$, yielding invalidates superposition.',
    interpretationFa:
      'وجود بار ثابت اولیه $15\\;\\text{mm}$ حاشیه الاستیک سازه را در جهت بار کاهش می‌دهد؛ بنابراین هنگام تحلیل لرزه‌ای یا تندباد شدید همیشه باید مجموع تغییرمکان‌ها را با آستانه تسلیم مقایسه کرد.',
    interpretationEn:
      'A pre-existing static drift consumes part of the elastic margin in the loaded direction — always check combined drift against $u_y$ before trusting superposition.',
  },
  {
    id: 'ex7_classical_step',
    code: 'مثال مستقل ۱.۷',
    partNumber: 10,
    titleFa: 'حل تحلیلی کلاسیک معادله حرکت یک سیستم SDOF تحت اعمال ناگهانی بار پله',
    titleEn: 'Classical Analytical ODE Solution of an SDOF System Under Sudden Step Force',
    problemStatementFa:
      'یک سازه یک‌درجه‌آزادی بی‌میرا ($c=0$) با جرم $m = 25\\;\\text{t}$ و سختی $k = 1600\\;\\text{kN/m}$ در لحظه $t=0$ در حال سکون کامل ($u(0)=0, \\dot{u}(0)=0$) قرار دارد. در $t=0^+$ نیروی افقی ثابت $p(t) = p_0 = 40\\;\\text{kN}$ به‌طور ناگهانی اعمال می‌شود. با روش تحلیلی کلاسیک (مکمل + خصوصی) تاریخچه دقیق $u(t)$، بیشینه جابه‌جایی و زمان وقوع آن را بیابید.',
    problemStatementEn:
      'An undamped SDOF structure ($m=25\\;\\text{t}$, $k=1600\\;\\text{kN/m}$, $c=0$) starts from rest ($u(0)=\\dot{u}(0)=0$). At $t=0^+$ a constant horizontal force $p_0=40\\;\\text{kN}$ is applied suddenly. Use the classical ODE method to find $u(t)$, peak displacement, and time of peak.',
    givenDataFa: ['$m = 25\\;\\text{t}$، $k = 1600\\;\\text{kN/m}$، $c = 0$', '$p(t) = 40\\;\\text{kN}$ برای $t \\ge 0$، $u(0) = 0$، $\\dot{u}(0) = 0$'],
    givenDataEn: ['$m = 25\\;\\text{t}$, $k = 1600\\;\\text{kN/m}$, $c = 0$', '$p(t) = 40\\;\\text{kN}$ for $t\\ge 0$, $u(0)=0$, $\\dot{u}(0)=0$'],
    assumptionsFa: ['سیستم خطی بی‌میرا با بارگذاری پله ایده‌آل'],
    assumptionsEn: ['Linear undamped SDOF system under ideal step loading'],
    diagramNoteFa: 'رجوع به نگاره ۱.۷ (نمودار بار پله در برابر پاسخ دینامیکی با پیک $2u_{\\text{st}}$).',
    diagramNoteEn: 'See Figure 1.7 (step load vs. dynamic response peaking at $2u_{\\text{st}}$).',
    equationsTex: 'm\\ddot{u} + ku = p_0, \\qquad u(t) = u_c(t) + u_p(t)',
    steps: [
      {
        titleFa: 'گام ۱ — تعیین بسامد طبیعی $\\omega_n$ و تغییرمکان استاتیکی مرجع $u_{\\text{st}}$:',
        titleEn: 'Step 1 — Natural frequency $\\omega_n$ and static reference deflection $u_{\\text{st}}$:',
        tex: '\\omega_n = \\sqrt{\\frac{1600}{25}} = 8.00\\;\\text{rad/s}, \\quad T_n = \\frac{2\\pi}{8.00} = 0.785\\;\\text{s}, \\quad u_{\\text{st}} = \\frac{p_0}{k} = \\frac{40}{1600} = 0.025\\;\\text{m} = 25\\;\\text{mm}',
      },
      {
        titleFa: 'گام ۲ — تشکیل پاسخ خصوصی ($u_p$) و پاسخ همگن ($u_c$):',
        titleEn: 'Step 2 — Construct particular solution $u_p$ and homogeneous complementary solution $u_c$:',
        tex: 'u_p(t) = \\frac{p_0}{k} = 0.025\\;\\text{m}, \\qquad u_c(t) = A\\cos(8t) + B\\sin(8t)',
      },
      {
        titleFa: 'گام ۳ — اعمال شرایط اولیه $u(0)=0$ و $\\dot{u}(0)=0$ برای تعیین ثابت‌های $A$ و $B$:',
        titleEn: 'Step 3 — Enforce initial conditions $u(0)=0, \\dot{u}(0)=0$:',
        tex: 'u(0) = A + 0.025 = 0 \\implies A = -0.025\\;\\text{m}; \\qquad \\dot{u}(0) = 8B = 0 \\implies B = 0',
      },
      {
        titleFa: 'گام ۴ — نگارش پاسخ کامل و استخراج بیشینه جابه‌جایی:',
        titleEn: 'Step 4 — Closed-form response and maximum displacement:',
        tex: 'u(t) = 25\\bigl(1 - \\cos(8t)\\bigr)\\;\\text{mm} \\implies u_{\\max} = 50.0\\;\\text{mm} \\;(= 2u_{\\text{st}}) \\;\\text{at}\\; t^* = \\frac{T_n}{2} = 0.393\\;\\text{s}',
      },
    ],
    finalAnswerFa: '$u(t) = 25(1 - \\cos 8t)\\;\\text{mm}$؛ بیشینه تغییرمکان برابر $50.0\\;\\text{mm}$ (دقیقاً ۲ برابر خیز استاتیکی) در لحظه $t^* = 0.393\\;\\text{s}$ رخ می‌دهد.',
    finalAnswerEn: '$u(t) = 25(1 - \\cos 8t)\\;\\text{mm}$; peak drift is $50.0\\;\\text{mm}$ (exactly $2\\,u_{\\text{st}}$) at $t^* = 0.393\\;\\text{s}$.',
    interpretationFa:
      'این پاسخ دقیق کلاسیک علت نیاز به دینامیک سازه‌ها را در یک خط خلاصه می‌کند: اعمال ناگهانی یک بار ثابت، انرژی جنبشی تولید کرده و سازه را تا دو برابر تغییرمکان استاتیکی (و دو برابر برش پایه استاتیکی!) پرتاب می‌کند.',
    interpretationEn:
      'This exact closed-form result encapsulates why dynamics matters: sudden load application builds kinetic energy that overshoots static equilibrium by a factor of 2.',
  },
];

// ============================================================================
// EARTHQUAKE ENGINEERING BRIDGE (Section 8 of Prompt — 7 Core Questions)
// ============================================================================
export const CH01_SEISMIC_BRIDGE: readonly Ch01SeismicBridgeItem[] = [
  {
    id: 'sb1_why_dynamic',
    questionFa: '۱. چرا ساختمان‌ها در برابر زلزله پاسخ دینامیکی دارند؟',
    questionEn: '1. Why do buildings exhibit dynamic response during earthquakes?',
    answerFa:
      'امواج لرزه‌ای شتاب تند و متغیر با زمان ($\\ddot{u}_g(t)$ با فرکانس‌های $0.5\\text{–}15\\;\\text{Hz}$) به پی وارد می‌کنند. چون زمان تغییر این شتاب هم‌مرتبه دوره تناوب طبیعی ساختمان‌ها ($T_n \\approx 0.1\\text{–}3\\;\\text{s}$) است، جرم طبقات شتاب گرفته و نیروهای اینرسی عظیمی تولید می‌کند که پاسخ را کاملاً دینامیکی می‌سازد.',
    answerEn:
      'Seismic waves apply rapid base accelerations ($0.5\\text{–}15\\;\\text{Hz}$) comparable to building natural periods, mobilizing substantial floor inertia forces.',
    keyEquationTex: 'f_I(t) = m\\ddot{u}^t(t) \\neq 0',
  },
  {
    id: 'sb2_why_model',
    questionFa: '۲. چرا مدل‌سازی (ایده‌آل‌سازی) سازه پیش از تحلیل لرزه‌ای ضروری است؟',
    questionEn: '2. Why is structural idealization essential before seismic analysis?',
    answerFa:
      'یک ساختمان واقعی بی‌نهایت ذره جرم‌دار و جزئیات پیچیده دارد. بدون تبدیل آگاهانه آن به مدل ریاضی با درجات آزادی محدود ($m, k, c$) نمی‌توان معادله حرکت قابل حل نوشت و حساسیت سازه به سختی، جرم و میرایی را درک و کنترل کرد.',
    answerEn:
      'Real buildings have infinite particles; condensing them into disciplined $m$–$k$–$c$ DOF models makes governing equations solvable and exposes physical controls.',
    keyEquationTex: '\\text{Real Building} \\xrightarrow{\\text{Idealization}} (m, k, c, u)',
  },
  {
    id: 'sb3_role_mk',
    questionFa: '۳. جرم و سختی چه نقشی در رفتار لرزه‌ای ساختمان دارند؟',
    questionEn: '3. How do mass and stiffness shape seismic building behavior?',
    answerFa:
      'جرم $m$ هم نیروی زلزله مؤثر ($-m\\ddot{u}_g$) را بزرگ می‌کند و هم دوره تناوب ($T_n = 2\\pi\\sqrt{m/k}$) را افزایش می‌دهد. سختی $k$ میزان تغییرشکل جانبی (دریفت) را کنترل کرده و دوره تناوب را کوتاه‌تر می‌کند؛ تعادل بهینه میان جرم کم و سختی کافی کلید ایمنی لرزه‌ای است.',
    answerEn:
      'Mass $m$ scales effective seismic force $-m\\ddot{u}_g$ and lengthens $T_n$, while stiffness $k$ limits lateral drift and shortens $T_n$.',
    keyEquationTex: 'T_n = 2\\pi\\sqrt{\\frac{m}{k}}, \\quad p_{\\text{eff}} = -m\\ddot{u}_g(t)',
  },
  {
    id: 'sb4_why_ugdd',
    questionFa: '۴. چرا شتاب زمین $\\ddot{u}_g(t)$ (نه سرعت یا جابه‌جایی زمین) در معادله حرکت ظاهر می‌شود؟',
    questionEn: '4. Why does ground acceleration $\\ddot{u}_g(t)$ appear on the RHS of the EOM?',
    answerFa:
      'زیرا قانون دوم نیوتن نیروی اینرسی را به **شتاب مطلق** ($\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$) گره می‌زند؛ هنگامی که معادله را برحسب تغییرمکان نسبی $u$ (که تعیین‌کننده خمش ستون است) بازنویسی می‌کنیم، جمله $m\\ddot{u}_g(t)$ به سمت راست منتقل می‌شود و به شکل نیروی مؤثر $-m\\ddot{u}_g(t)$ ظاهر می‌گردد.',
    answerEn:
      'Newton’s 2nd law couples inertia to absolute acceleration $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$; rewriting in relative drift $u$ moves $m\\ddot{u}_g$ to the RHS.',
    keyEquationTex: 'm(\\ddot{u}+\\ddot{u}_g)+c\\dot{u}+ku=0 \\iff m\\ddot{u}+c\\dot{u}+ku = -m\\ddot{u}_g(t)',
  },
  {
    id: 'sb5_why_relative',
    questionFa: '۵. چرا تغییرمکان نسبی $u(t)$ معیار ارزیابی خسارت و رفتار سازه است؟',
    questionEn: '5. Why is relative drift $u(t)$ the decisive metric for structural damage?',
    answerFa:
      'اگر زمین و کل ساختمان هم‌زمان ۱۰ سانتی‌متر به راست حرکت کنند ($u_g = 10\\;\\text{cm}, u^t = 10\\;\\text{cm} \\Rightarrow u = 0$)، هیچ ستونی خم نمی‌شود و هیچ ترکی در دیوارها نمی‌افتد! خسارت سازه‌ای و غیرسازه‌ای منحصراً از اختلاف حرکت بین بام و پی ($u$) یعنی **نسبت دریفت طبقه** ($u/h$) ناشی می‌شود.',
    answerEn:
      'Rigid-body ground translation causes zero strain; column bending, yielding, and partition cracking depend exclusively on relative drift $u$ and drift ratio $u/h$.',
    keyEquationTex: '\\text{Drift Ratio} = \\frac{u(t)}{h}, \\qquad f_S(t) = k\\,u(t)',
  },
  {
    id: 'sb6_eom_to_seismic',
    questionFa: '۶. چگونه از معادله حرکت فصل ۱ برای تحلیل پاسخ لرزه‌ای استفاده می‌شود؟',
    questionEn: '6. How does Chapter 1’s EOM power earthquake response analysis?',
    answerFa:
      'با جایگذاری شتاب‌نگاشت یک زلزله واقعی در سمت راست معادله بخش ۱.۷ و حل عددی آن (فصل ۵)، کل تاریخچه $u(t)$ و بیشینه آن $u_o$ به‌دست می‌آید؛ تکرار این کار برای سازه‌های با $T_n$های گوناگون، **طیف پاسخ زلزله** (فصل ۶) و اساس نیروهای آیین‌نامه‌ای طراحی ساختمان‌ها را می‌سازد.',
    answerEn:
      'Solving Sec. 1.7 numerically for a recorded accelerogram yields peak drift $u_o(T_n, \\zeta)$; sweeping across $T_n$ constructs the Earthquake Response Spectrum (Ch. 6).',
    keyEquationTex: 'u_o(T_n, \\zeta) = \\max_t |u(t)|',
  },
  {
    id: 'sb7_element_forces',
    questionFa: '۷. چگونه پاسخ تغییرمکان دینامیکی به نیروهای داخلی طراحی اعضا تبدیل می‌شود؟',
    questionEn: '7. How is dynamic displacement translated into internal member design forces?',
    answerFa:
      'در هر لحظه (به‌ویژه لحظه پیک $t^*$) نیروی استاتیکی معادل $f_S(t) = k\\,u(t)$ برابر برش پایه الاستیک $V_b(t)$ است؛ با توزیع استاتیکی این نیرو بین ستون‌ها (متناسب با سختی آن‌ها) برش و لنگر خمشی هر عضو برای طراحی فولادی یا بتنی استخراج می‌شود.',
    answerEn:
      'At peak instant $t^*$, the equivalent static force $f_S = ku_o$ equals elastic base shear $V_b$, which distributes statically to columns in proportion to their stiffness.',
    keyEquationTex: 'V_b(t) = f_S(t) = k\\,u(t), \\qquad M_b(t) = h\\,V_b(t)',
  },
];

// ============================================================================
// 11-ITEM STUDENT MISCONCEPTIONS CLINIC (Section 9 of Prompt)
// ============================================================================
export const CH01_MISCONCEPTIONS: readonly Ch01MisconceptionItem[] = [
  {
    id: 'm1_stat_dyn',
    number: 1,
    titleFa: 'اشتباه‌گرفتن تحلیل استاتیکی و دینامیکی',
    titleEn: 'Confusing Static and Dynamic Analysis',
    wrongFa: 'تصور اینکه اگر بیشینه نیروی یک بار ضربه‌ای یا زلزله $p_0$ باشد، بیشینه خیز سازه همان $p_0/k$ است.',
    wrongEn: 'Assuming peak deflection under a dynamic load of peak $p_0$ simply equals static deflection $p_0/k$.',
    correctFa: 'نیروی اینرسی و انرژی جنبشی می‌توانند پاسخ دینامیکی را بسیار بزرگ‌تر (مثلاً ۲ برابر در بار پله و بیش از ۵ برابر نزدیک تشدید) یا حتی کوچک‌تر (در ضربه‌های فوق‌کوتاه) از $p_0/k$ کنند.',
    correctEn: 'Inertia and kinetic energy can amplify response far above $p_0/k$ (2× for sudden step, >5× near resonance) or attenuate it for ultra-short pulses.',
    exampleFa: 'اعمال ناگهانی $p_0 = 40\\;\\text{kN}$ به سیستم بی‌میرا خیز $50\\;\\text{mm}$ می‌دهد نه $25\\;\\text{mm}$.',
    exampleEn: 'Sudden $40\\;\\text{kN}$ step load causes $50\\;\\text{mm}$ peak drift, not $25\\;\\text{mm}$.',
    avoidanceFa: 'همیشه زمان اعمال بار $t_d$ را با دوره تناوب طبیعی $T_n$ مقایسه کنید؛ هرگاه بار سریع‌تر از چند برابر $T_n$ تغییر کند تحلیل باید دینامیکی باشد.',
    avoidanceEn: 'Compare load rise time $t_d$ against natural period $T_n$; rapid changes require dynamic analysis.',
  },
  {
    id: 'm2_stiff_strength',
    number: 2,
    titleFa: 'اشتباه‌گرفتن سختی (Stiffness) و مقاومت (Strength)',
    titleEn: 'Confusing Stiffness with Strength',
    wrongFa: 'تصور اینکه استفاده از فولاد با تنش تسلیم بالاتر ($F_y$ بیشتر) سختی جانبی قاب را افزایش می‌دهد.',
    wrongEn: 'Believing higher-strength steel ($F_y$) increases elastic lateral frame stiffness.',
    correctFa: 'مدول الاستیسیته تمام فولادهای سازه‌ای تقریباً یکسان است ($E \\approx 200\\;\\text{GPa}$). بنابراین تغییر $F_y$ مقاومت تسلیم را بالا می‌برد اما سختی $k \\propto EI/h^3$ و دوره تناوب $T_n$ را هیچ تغییری نمی‌دهد.',
    correctEn: 'All structural steels share $E \\approx 200\\;\\text{GPa}$; higher $F_y$ raises yield strength $f_y$ without altering elastic stiffness $k$ or period $T_n$.',
    exampleFa: 'جایگزینی فولاد ST37 با ST52 با همان مقطع IPE، سختی را صفر درصد تغییر می‌دهد ولی ظرفیت تسلیم را ~۵۰٪ بیشتر می‌کند.',
    exampleEn: 'Switching from A36 to Gr.50 steel with identical W-shapes changes $k$ by 0% while raising $f_y$ by ~39%.',
    avoidanceFa: 'واحدها را چک کنید: سختی $\\text{N/m}$ (شیب منحنی) و مقاومت $\\text{N}$ (ارتفاع قله منحنی) است.',
    avoidanceEn: 'Check units and geometry: stiffness is slope ($\\text{N/m}$), strength is peak force ($\\text{N}$).',
  },
  {
    id: 'm3_dof_concept',
    number: 3,
    titleFa: 'درک اشتباه مفهوم درجه آزادی (DOF)',
    titleEn: 'Misunderstanding Degree of Freedom (DOF)',
    wrongFa: 'شمارش تعداد اعضای سازه یا تعداد ستون‌ها به‌عنوان تعداد درجات آزادی.',
    wrongEn: 'Counting the number of columns or structural members as the number of DOFs.',
    correctFa: 'درجه آزادی به تعداد **مختصات حرکتی مستقل جرم‌ها** وابسته است نه تعداد ستون‌ها. یک سوله با ۱۲ ستون زیر یک دیافراگم صلب که فقط در یک جهت نوسان می‌کند، همچنان یک سیستم SDOF (یک درجه آزادی) است.',
    correctEn: 'DOF counts **independent mass displacement coordinates**, not members. A 12-column hall under a rigid diaphragm swaying in one plane is still 1-DOF.',
    exampleFa: 'قاب تک‌طبقه با ۶ ستون موازی: $k = \\sum_{i=1}^6 k_i$ و تعداد درجه آزادی برابر ۱ است.',
    exampleEn: 'A 6-column one-story rigid-diaphragm frame has 1 lateral DOF with $k = \\sum k_i$.',
    avoidanceFa: 'بپرسید: «برای مشخص کردن موقعیت دقیق تمام جرم‌ها در هر لحظه، حداقل چند عدد مستقل لازم است؟»',
    avoidanceEn: 'Ask: “What is the minimum number of independent numbers needed to locate all masses?”',
  },
  {
    id: 'm4_fbd_error',
    number: 4,
    titleFa: 'اشتباه در رسم نمودار جسم آزاد (FBD)',
    titleEn: 'Errors in Drawing the Free Body Diagram (FBD)',
    wrongFa: 'قرار دادن هم‌زمان نیروی اینرسی $m\\ddot{u}$ در سمت چپ FBD و نوشتن مجدد $= m\\ddot{u}$ در سمت راست معادله!',
    wrongEn: 'Drawing d’Alembert inertia force $m\\ddot{u}$ on the FBD AND still setting $\\sum F = m\\ddot{u}$ on the RHS (double-counting inertia).',
    correctFa: 'یا از **قانون دوم نیوتن** استفاده کنید (بدون $f_I$ روی FBD و $\\sum F = m\\ddot{u}$) یا از **اصل دالامبر** (با $f_I$ روی FBD و $\\sum F_{\\text{all}} = 0$). هرگز هر دو را هم‌زمان ترکیب نکنید.',
    correctEn: 'Use either Newton’s 2nd law (real forces only, $\\sum F = m\\ddot{u}$) OR d’Alembert (include $f_I$ and set $\\sum F = 0$) — never double-count.',
    exampleFa: 'نوشتن $p - ku - c\\dot{u} - m\\ddot{u} = m\\ddot{u}$ باعث ضریب غلط $2m\\ddot{u}$ می‌شود!',
    exampleEn: 'Writing $p - ku - c\\dot{u} - m\\ddot{u} = m\\ddot{u}$ falsely doubles the mass to $2m$.',
    avoidanceFa: 'ابتدا انتخاب کنید: «نیوتن» یا «دالامبر»، سپس جرم را کاملاً از تکیه‌گاه ببرید و فقط نیروهای بریده‌شده را رسم کنید.',
    avoidanceEn: 'Commit to either Newton or d’Alembert before writing $\\sum F$.',
  },
  {
    id: 'm5_sign_convention',
    number: 5,
    titleFa: 'انتخاب نادرست یا ناسازگار قرارداد علامت‌ها',
    titleEn: 'Inconsistent Coordinate Sign Conventions',
    wrongFa: 'گرفتن جهت مثبت $u$ به راست اما گرفتن جهت مثبت $\\ddot{u}$ یا $p(t)$ به چپ در میانه حل.',
    wrongEn: 'Defining $+u$ rightward while taking $+\\ddot{u}$ or $+p(t)$ leftward mid-derivation.',
    correctFa: 'تمام مشتقات ($u, \\dot{u}, \\ddot{u}$) و جهت مثبت نیروی ورودی $p(t)$ باید یکسان و در امتداد یک محور تعریف شوند تا علامت‌های $m\\ddot{u} + c\\dot{u} + ku = p(t)$ همواره همگی مثبت در سمت چپ بمانند.',
    correctEn: 'All kinematics ($u, \\dot{u}, \\ddot{u}$) and positive excitation must share the same positive axis so $m, c, k$ terms carry consistent positive signs.',
    exampleFa: 'اگر $u$ به راست مثبت باشد، $\\dot{u} = du/dt$ و $\\ddot{u} = d^2u/dt^2$ ذاتاً به راست مثبت هستند.',
    exampleEn: 'If $+u$ points right, calculus forces $+\\dot{u}$ and $+\\ddot{u}$ to point right as well.',
    avoidanceFa: 'در بالای هر FBD یک فلش واحد $+u, +\\dot{u}, +\\ddot{u}$ بکشید و تمام نیروها را بر اساس آن تصویر کنید.',
    avoidanceEn: 'Draw a single master coordinate arrow ($+u, +\\dot{u}, +\\ddot{u}$) beside every FBD.',
  },
  {
    id: 'm6_damping_dir',
    number: 6,
    titleFa: 'اشتباه در تشخیص جهت نیروی میرایی ویسکوز',
    titleEn: 'Misidentifying the Direction of Viscous Damping Force',
    wrongFa: 'فرض اینکه نیروی میرایی همیشه هم‌جهت نیروی فنر است و جرم را به سمت مبدأ می‌کشد.',
    wrongEn: 'Assuming damping always points toward the origin alongside the spring force.',
    correctFa: 'نیروی میرایی ویسکوز همواره در خلاف جهت **سرعت** $\\dot{u}$ عمل می‌کند نه جابه‌جایی $u$. وقتی جرم از قله به سمت مبدأ بازمی‌گردد، فنر آن را به سمت مبدأ می‌کشد اما میراگر در جهت عکس (دور از مبدأ) ترمز می‌کند.',
    correctEn: 'Viscous damping always opposes **velocity** $\\dot{u}$, not displacement $u$. During return toward origin, $f_D$ opposes the spring force.',
    exampleFa: 'در مثال ۱.۳ ($u=+25\\;\\text{mm}, \\dot{u}=-0.30\\;\\text{m/s}$)، $f_S$ به چپ و $f_D$ به راست بود.',
    exampleEn: 'In Example 1.3 ($u>0, \\dot{u}<0$), $f_S$ pulled left while $f_D$ pushed right.',
    avoidanceFa: 'هنگام رسم FBD حالت مرجع استاندارد ($u>0$ و $\\dot{u}>0$) را فرض کنید تا هر دو مقاوم به چپ باشند و علامت‌ها خودکار از جبر $c\\dot{u}$ درآیند.',
    avoidanceEn: 'Draw the reference FBD with $u>0, \\dot{u}>0$ and trust the algebraic sign of $c\\dot{u}$.',
  },
  {
    id: 'm7_eom_weight_mass',
    number: 7,
    titleFa: 'اشتباه در استخراج معادله حرکت (جایگذاری وزن به‌جای جرم یا خطای واحد)',
    titleEn: 'Substituting Weight Instead of Mass or Unit Inconsistency in EOM',
    wrongFa: 'نوشتن $W\\ddot{u} + c\\dot{u} + ku = p(t)$ با وزن برحسب $\\text{kN}$ به‌جای جرم $m = W/g$.',
    wrongEn: 'Plugging weight $W$ directly into the inertia term instead of mass $m = W/g$.',
    correctFa: 'وزن یک نیرو است ($\\text{N}$ یا $\\text{kN}$)، نه جرم! باید همواره $m = W/g$ با $g = 9.81\\;\\text{m/s}^2$ محاسبه شود و واحدهای $(m, c, k, p)$ کاملاً سازگار باشند ($\\text{t}, \\text{kN}\\cdot\\text{s/m}, \\text{kN/m}, \\text{kN}$ یا $\\text{kg}, \\text{N}\\cdot\\text{s/m}, \\text{N/m}, \\text{N}$).',
    correctEn: 'Weight is a force, not mass! Always divide $W$ by $g = 9.81\\;\\text{m/s}^2$ and pair $\\text{t}$ with $\\text{kN}$ (or $\\text{kg}$ with $\\text{N}$).',
    exampleFa: 'فراموش کردن تقسیم بر $9.81$، بسامد طبیعی $\\omega_n$ را بیش از ۳.۱ برابر کوچک‌تر نشان می‌دهد.',
    exampleEn: 'Forgetting to divide by $9.81$ underestimates $\\omega_n$ by $\\sqrt{9.81} \\approx 3.13\\times$.',
    avoidanceFa: 'بررسی ابعادی کنید: تمام جملات $m\\ddot{u}$، $c\\dot{u}$ و $ku$ باید دقیقاً واحد یکسان نیرو ($\\text{N}$ یا $\\text{kN}$) بدهند.',
    avoidanceEn: 'Run a dimensional check: $m\\ddot{u}$, $c\\dot{u}$, and $ku$ must all evaluate to identical force units.',
  },
  {
    id: 'm8_rel_vs_abs',
    number: 8,
    titleFa: 'اشتباه‌گرفتن حرکت نسبی ($u$) و حرکت مطلق ($u^t$)',
    titleEn: 'Confusing Relative ($u$) and Absolute ($u^t$) Motion',
    wrongFa: 'محاسبه نیروی فنر به صورت $k u^t$ یا نوشتن نیروی اینرسی به صورت $m\\ddot{u}$ در تحریک زلزله.',
    wrongEn: 'Computing spring shear from $k u^t$ or inertia from $m\\ddot{u}$ alone during base shaking.',
    correctFa: 'فنر و میراگر بین بام و زمین قرار دارند پس فقط تغییرمکان/سرعت **نسبی** ($u, \\dot{u}$) را حس می‌کنند؛ اما اینرسی قانون نیوتن به شتاب **مطلق** جرم ($\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$) وابسته است.',
    correctEn: 'Columns connect roof to ground so they feel relative $(u, \\dot{u})$, whereas inertia obeys inertial-frame acceleration $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$.',
    exampleFa: 'در حرکت صلب بدون خمش ($u=0, u^t=u_g$)، تنش ستون دقیقاً صفر است.',
    exampleEn: 'During rigid translation ($u=0, u^t=u_g$), column bending stress is identically zero.',
    avoidanceFa: 'به خاطر بسپارید: «تغییرشکل عضو = نسبی ($u$)؛ شتاب اینرسی = مطلق ($\\ddot{u}^t$).»',
    avoidanceEn: 'Memorize: “Deformation & stress = relative ($u$); inertia = absolute ($\\ddot{u}^t$).”',
  },
  {
    id: 'm9_base_excitation_sign',
    number: 9,
    titleFa: 'اشتباه در نوشتن معادله تحریک پایه و علامت نیروی مؤثر',
    titleEn: 'Sign & Formulation Mistakes in Base-Excitation EOM',
    wrongFa: 'نوشتن $+m\\ddot{u}_g(t)$ به‌جای $-m\\ddot{u}_g(t)$ یا اضافه‌کردن $ku_g$ به سمت راست در حالی که مجهول $u$ است.',
    wrongEn: 'Writing $+m\\ddot{u}_g(t)$ instead of $-m\\ddot{u}_g(t)$, or mixing $u$ and $u^t$ equations.',
    correctFa: 'چون $m(\\ddot{u} + \\ddot{u}_g) + c\\dot{u} + ku = 0$ است، انتقال $m\\ddot{u}_g$ به سمت راست حتماً علامت **منفی** می‌گیرد: $p_{\\text{eff}} = -m\\ddot{u}_g(t)$ (وقتی زمین به راست شتاب می‌گیرد، سقف نسبت به زمین به چپ عقب می‌ماند).',
    correctEn: 'Moving $+m\\ddot{u}_g$ from LHS to RHS yields $-m\\ddot{u}_g(t)$: rightward ground acceleration creates leftward relative roof lag.',
    exampleFa: 'شتاب ناگهانی اتوبوس به جلو باعث پرتاب شدن مسافر نسبت به کف اتوبوس به عقب می‌شود.',
    exampleEn: 'Forward bus acceleration throws passengers backward relative to the bus floor.',
    avoidanceFa: 'همیشه از $m\\ddot{u}^t + c\\dot{u} + ku = 0$ شروع کنید و $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ را جایگذاری نمایید.',
    avoidanceEn: 'Always derive from $m\\ddot{u}^t + c\\dot{u} + ku = 0$ and substitute $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$.',
  },
  {
    id: 'm10_superposition_nl',
    number: 10,
    titleFa: 'تصور نادرست از اعتبار همیشگی اصل برهم‌نهی',
    titleEn: 'Over-Applying the Principle of Superposition to Nonlinear Systems',
    wrongFa: 'جمع زدن پاسخ بار ثقلی با پاسخ تاریخچه زمانی غیرخطی زلزله پس از تسلیم ستون‌ها.',
    wrongEn: 'Adding static gravity results onto a separately solved inelastic seismic response.',
    correctFa: 'اصل برهم‌نهی **فقط و فقط** در معادلات دیفرانسیل خطی معتبر است. پس از تسلیم، سختی سیستم به تاریخچه بار وابسته است و بار ثقلی باعث تسلیم زودتر و تشدید اثر $P\\text{-}\\Delta$ می‌شود.',
    correctEn: 'Superposition holds strictly for linear ODEs. Once yielding begins, gravity loads alter yield sequence and amplify $P\\text{-}\\Delta$ collapse.',
    exampleFa: 'در مثال ۱.۶، با عبور جمع خیز از $u_y = 32\\;\\text{mm}$ پاسخ واقعی دچار تغییرشکل ماندگار شد.',
    exampleEn: 'In Example 1.6, crossing $u_y = 32\\;\\text{mm}$ caused permanent drift that linear addition missed.',
    avoidanceFa: 'پیش از جمع دو پاسخ، دو شرط را چک کنید: (۱) مصالح در ناحیه خطی الاستیک، (۲) تغییرشکل‌های کوچک.',
    avoidanceEn: 'Before superposing responses, verify both material linearity and small-deformation geometry.',
  },
  {
    id: 'm11_wrong_solver',
    number: 11,
    titleFa: 'انتخاب روش حل نامناسب برای معادله حرکت',
    titleEn: 'Selecting an Inappropriate Solution Method',
    wrongFa: 'تلاش برای حل شتاب‌نگاشت واقعی زلزله با روش کلاسیک بسته یا استفاده از انتگرال دوهامل برای سازه غیرخطی.',
    wrongEn: 'Trying to apply closed-form classical ODEs to real accelerograms or Duhamel’s integral to yielding frames.',
    correctFa: 'روش کلاسیک فقط برای توابع ساده خطی، دوهامل و فوریه فقط برای سیستم‌های خطی، و **روش‌های عددی گام‌به‌گام (مانند نیومارک)** برای شتاب‌نگاشت‌های واقعی و سیستم‌های غیرخطی هستند.',
    correctEn: 'Use classical ODEs for simple linear loads, Duhamel/Fourier strictly for linear arbitrary loads, and numerical time-stepping for real earthquakes & inelasticity.',
    exampleFa: 'رکورد El Centro 1940 شامل صدها نقطه گسسته شتاب است و باید با روش عددی (مانند آزمایشگاه زنده بالا) حل شود.',
    exampleEn: 'The digitized El Centro 1940 accelerogram requires step-by-step numerical integration.',
    avoidanceFa: 'از جدول ۸ برای انتخاب روش حل بر اساس خطی/غیرخطی بودن سیستم و شکل تابع بارگذاری استفاده کنید.',
    avoidanceEn: 'Consult Table 8 to match system linearity and load form to the proper solution family.',
  },
];

// ============================================================================
// FORMULA CHEAT SHEET, 7-STEP EOM CHECKLIST & ASSESSMENT BANK (Section 10)
// ============================================================================
export const CH01_FORMULA_SHEET: readonly Ch01FormulaEntry[] = [
  {
    groupFa: 'سختی و ترکیب فنرها',
    groupEn: 'Stiffness & Combinations',
    labelFa: 'سختی خطی، موازی و سری',
    labelEn: 'Linear, parallel & series stiffness',
    tex: 'f_S = ku, \\quad k_{\\text{par}} = \\sum k_i, \\quad \\frac{1}{k_{\\text{ser}}} = \\sum \\frac{1}{k_i}',
    noteFa: 'بخش‌های ۱.۳ و ۱.۶',
    noteEn: 'Sec. 1.3 & 1.6',
  },
  {
    groupFa: 'ضمیمه ۱ (خمش ستون و قاب)',
    groupEn: 'Appendix 1 (Flexure)',
    labelFa: 'ستون گیردار، مفصلی و قاب با تیر انعطاف‌پذیر',
    labelEn: 'Fixed, pinned & flexible-girder stiffness',
    tex: 'k_{\\text{ff}} = \\frac{12EI}{h^3}, \\quad k_{\\text{pf}} = \\frac{3EI}{h^3}, \\quad k = \\frac{24EI_c}{h^3}\\frac{12\\rho+1}{12\\rho+4}',
    noteFa: '$\\rho = (I_b/L)/(2I_c/h)$',
    noteEn: '$\\rho = (I_b/L)/(2I_c/h)$',
  },
  {
    groupFa: 'نیروی میرایی ویسکوز',
    groupEn: 'Viscous Damping',
    labelFa: 'قانون میراگر خطی و نسبت میرایی',
    labelEn: 'Viscous force & damping ratio',
    tex: 'f_D = c\\dot{u}, \\qquad \\zeta = \\frac{c}{2\\sqrt{km}} = \\frac{c}{2m\\omega_n}',
    noteFa: 'بخش ۱.۴ ($c$ به $\\text{N}\\cdot\\text{s/m}$)',
    noteEn: 'Sec. 1.4 ($c$ in $\\text{N}\\cdot\\text{s/m}$)',
  },
  {
    groupFa: 'معادله حرکت — بار خارجی',
    groupEn: 'EOM — External Force',
    labelFa: 'تعادل دینامیکی دالامبر و قانون دوم نیوتن',
    labelEn: 'd’Alembert & Newton EOM',
    tex: 'm\\ddot{u}(t) + c\\dot{u}(t) + k\\,u(t) = p(t) \\iff f_I + f_D + f_S = p(t)',
    noteFa: 'بخش ۱.۵ ($m = W/g$)',
    noteEn: 'Sec. 1.5 ($m = W/g$)',
  },
  {
    groupFa: 'معادله حرکت — زلزله',
    groupEn: 'EOM — Earthquake',
    labelFa: 'سینماتیک کل و نیروی زلزله مؤثر',
    labelEn: 'Total kinematics & effective seismic force',
    tex: 'u^t = u + u_g, \\qquad m\\ddot{u} + c\\dot{u} + ku = -m\\ddot{u}_g(t) = p_{\\text{eff}}(t)',
    noteFa: 'بخش ۱.۷',
    noteEn: 'Sec. 1.7',
  },
  {
    groupFa: 'نیروهای اعضا و برهم‌نهی',
    groupEn: 'Element Forces & Superposition',
    labelFa: 'نیروی استاتیکی معادل و برهم‌نهی خطی',
    labelEn: 'Equivalent static force & linear sum',
    tex: 'V_b(t) = f_S(t) = ku(t), \\quad M_b(t) = hV_b(t), \\quad u_{\\text{tot}} = u_{\\text{st}} + u_{\\text{dyn}}',
    noteFa: 'بخش‌های ۱.۸ و ۱.۹ (فقط سیستم خطی)',
    noteEn: 'Sec. 1.8 & 1.9 (linear only)',
  },
];

export const CH01_EOM_CHECKLIST: readonly Ch01ChecklistStep[] = [
  {
    step: 1,
    titleFa: 'ایده‌آل‌سازی هندسی و تشخیص درجه آزادی ($u$)',
    titleEn: 'Idealize Structure & Define Independent DOF ($u$)',
    detailFa: 'جرم غالب را مشخص کنید، فرضیات (تیر صلب/انعطاف‌پذیر، صلبیت محوری، عدم پیچش) را ثبت و مختصات مستقل $u(t)$ را تعریف کنید.',
    detailEn: 'Locate dominant mass, state assumptions explicitly, and select the independent coordinate $u(t)$.',
  },
  {
    step: 2,
    titleFa: 'تعیین پارامترهای سازگار ($m, k, c$) در واحد SI',
    titleEn: 'Compute Consistent SI Parameters ($m, k, c$)',
    detailFa: 'جرم را از $m = W/g$ بیابید، سختی معادل $k$ را از شرایط تکیه‌گاهی و ترکیب سری/موازی محاسبه کنید و ضریب $c$ را مشخص نمایید.',
    detailEn: 'Convert weight via $m = W/g$, compute equivalent $k$ from boundary/spring rules, and define $c$.',
  },
  {
    step: 3,
    titleFa: 'تعیین قرارداد علامت یکپارچه',
    titleEn: 'Establish a Single Positive Sign Convention',
    detailFa: 'جهت مثبت واحد برای $u, \\dot{u}, \\ddot{u}$ (و در زلزله برای $u_g, u^t$) انتخاب و روی شکل علامت‌گذاری کنید.',
    detailEn: 'Mark one unified positive direction for $u, \\dot{u}, \\ddot{u}$ (and $u_g, u^t$ for earthquakes).',
  },
  {
    step: 4,
    titleFa: 'جداسازی جرم و رسم نمودار جسم آزاد (FBD) در حالت مثبت',
    titleEn: 'Isolate Mass & Draw FBD at Positive ($u>0, \\dot{u}>0$)',
    detailFa: 'جرم را از فنر و میراگر ببرید و تمام نیروهای مقاوم ($f_S, f_D$) و ورودی ($p(t)$) را در جهت دقیق خود رسم کنید.',
    detailEn: 'Cut the mass free and show all restoring ($f_S$), damping ($f_D$), and applied ($p(t)$) forces.',
  },
  {
    step: 5,
    titleFa: 'اعمال قانون دوم نیوتن یا اصل دالامبر (بدون شمارش مضاعف!)',
    titleEn: 'Apply Newton’s 2nd Law or d’Alembert Equilibrium',
    detailFa: 'در بار خارجی از $\\ddot{u}$ و در تحریک پایه از شتاب مطلق $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ استفاده نمایید.',
    detailEn: 'Use $\\ddot{u}$ for fixed-base loads and absolute $\\ddot{u}^t = \\ddot{u} + \\ddot{u}_g$ for base shaking.',
  },
  {
    step: 6,
    titleFa: 'تنظیم استاندارد، کنترل ابعادی و ثبت شرایط اولیه',
    titleEn: 'Standardize Form, Verify Units & State Initial Conditions',
    detailFa: 'مجهولات ($m\\ddot{u}+c\\dot{u}+ku$) را در چپ و معلوم‌ها ($p(t)$ یا $-m\\ddot{u}_g(t)$) را در راست قرار دهید، ابعاد نیروها را چک کرده و $u(0), \\dot{u}(0)$ را بنویسید.',
    detailEn: 'Place unknowns on LHS and known forcing on RHS, verify dimensional homogeneity, and append $u(0), \\dot{u}(0)$.',
  },
  {
    step: 7,
    titleFa: 'انتخاب روش حل مناسب و بازیابی نیروهای اعضا',
    titleEn: 'Select Solution Method & Recover Element Forces',
    detailFa: 'بر اساس نوع بار و خطی/غیرخطی بودن، روش حل مناسب (جدول ۸) را انتخاب و از پیک $u_o$ نیروهای اعضا را با $f_S = ku_o$ بازیابی کنید.',
    detailEn: 'Choose the right solver (Table 8) and convert peak relative drift $u_o$ into member forces via $f_S = ku_o$.',
  },
];

export const CH01_ASSESSMENT_PROBLEMS: readonly Ch01AssessmentProblem[] = [
  // Conceptual Questions
  {
    id: 'ch01_q1',
    code: 'پرسش مفهومی ۱',
    kind: 'conceptual',
    difficultyFa: 'مفهومی · پایه',
    difficultyEn: 'Conceptual · Core',
    promptFa:
      'چرا دو ساختمان با هندسه و ستون‌های یکسان که یکی سقف بتنی سنگین و دیگری سقف سبک فولادی دارد، تحت یک شتاب‌نگاشت زلزله یکسان نیروهای مؤثر $p_{\\text{eff}}(t)$ کاملاً متفاوتی تجربه می‌کنند؟',
    promptEn:
      'Why do two identically framed buildings — one with a heavy concrete roof and one with a light steel deck — experience drastically different effective seismic forces under the same earthquake?',
    solutionFa:
      'زیرا نیروی زلزله مؤثر برابر $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ است و مستقیماً با جرم سقف $m$ متناسب می‌باشد. علاوه بر این، جرم بزرگ‌تر دوره تناوب طبیعی $T_n = 2\\pi\\sqrt{m/k}$ را نیز افزایش می‌دهد و جایگاه سازه را روی طیف پاسخ تغییر می‌دهد.',
    solutionEn:
      'Because $p_{\\text{eff}}(t) = -m\\ddot{u}_g(t)$ scales directly with roof mass $m$, while heavier mass also lengthens natural period $T_n = 2\\pi\\sqrt{m/k}$.',
    solutionTex: 'p_{\\text{eff}}(t) = -m\\ddot{u}_g(t) \\propto m',
  },
  {
    id: 'ch01_q2',
    code: 'پرسش مفهومی ۲',
    kind: 'conceptual',
    difficultyFa: 'مفهومی · تحلیلی',
    difficultyEn: 'Conceptual · Analytical',
    promptFa:
      'اگر در لحظه پیک تغییرمکان نسبی ($t^*$) یک سازه SDOF تحت زلزله، سرعت نسبی $\\dot{u}(t^*) = 0$ شود، درباره بزرگی نیروی میرایی $f_D(t^*)$ و رابطه میان برش پایه الاستیک $V_b(t^*)$ و نیروی اینرسی کل $m\\ddot{u}^t(t^*)$ چه نتیجه‌ای می‌گیرید؟',
    promptEn:
      'At the instant of peak relative displacement ($t^*$) during an earthquake where $\\dot{u}(t^*) = 0$, what can you conclude about $f_D(t^*)$ and the relation between elastic base shear $V_b(t^*)$ and total inertia force $m\\ddot{u}^t(t^*)$?',
    solutionFa:
      'در لحظه قله تغییرمکان، سرعت نسبی صفر است پس نیروی میرایی ویسکوز دقیقاً صفر می‌شود ($f_D = c\\dot{u} = 0$). از معادله تعادل $m\\ddot{u}^t + f_D + f_S = 0$ مستقیماً نتیجه می‌شود که در این لحظه برش پایه الاستیک دقیقاً هم‌اندازه و در خلاف جهت نیروی اینرسی کل است: $V_b(t^*) = f_S(t^*) = -m\\ddot{u}^t(t^*)$.',
    solutionEn:
      'Since $\\dot{u}(t^*)=0$, viscous damping vanishes ($f_D=0$). Dynamic equilibrium $m\\ddot{u}^t + f_D + f_S = 0$ immediately gives $V_b(t^*) = f_S(t^*) = -m\\ddot{u}^t(t^*)$.',
    solutionTex: '\\dot{u}(t^*) = 0 \\implies f_D(t^*) = 0 \\implies V_b(t^*) = -m\\ddot{u}^t(t^*)',
  },
  {
    id: 'ch01_q3',
    code: 'پرسش مفهومی ۳',
    kind: 'conceptual',
    difficultyFa: 'مفهومی · پیشرفته',
    difficultyEn: 'Conceptual · Advanced',
    promptFa:
      'چرا برای تحلیل تاریخچه زمانی یک ساختمان بتنی که در زلزله شدید انتظار ترک‌خوردگی و تسلیم مفاصل پلاستیک در آن می‌رود، استفاده از انتگرال دوهامل یا روش حوزه فرکانس (فوریه) از نظر ریاضی نامعتبر است؟',
    promptEn:
      'Why are Duhamel’s integral and Fourier frequency-domain methods mathematically invalid for a concrete building expected to yield during a severe earthquake?',
    solutionFa:
      'هر دو روش انتگرال دوهامل و تبدیل فوریه به‌طور بنیادی بر **اصل برهم‌نهی** استوارند که تنها برای معادلات دیفرانسیل خطی صادق است. با تسلیم مفاصل پلاستیک، رابطه نیرو–تغییرشکل غیرخطی و وابسته به تاریخچه بارگذاری (هیسترزیس) می‌شود؛ بنابراین تنها روش معتبر، انتگرال‌گیری عددی گام‌به‌گام (مانند نیومارک غیرخطی) است.',
    solutionEn:
      'Both Duhamel’s integral and Fourier analysis rely fundamentally on linear superposition. Yielding makes stiffness nonlinear and path-dependent, requiring step-by-step numerical integration.',
  },
  // Independent Computational Problems
  {
    id: 'ch01_p1',
    code: 'مسئله محاسباتی ۱',
    kind: 'computational',
    difficultyFa: 'محاسباتی · متوسط',
    difficultyEn: 'Computational · Intermediate',
    promptFa:
      'یک قاب یک‌طبقه با تیر صلب دارای سه ستون موازی به ارتفاع $h = 4.0\\;\\text{m}$ و $EI_c = 1.60\\times 10^7\\;\\text{N}\\cdot\\text{m}^2$ است؛ دو ستون کناری دارای پای گیردار و ستون میانی دارای پای مفصلی است. (الف) سختی جانبی کل قاب را بیابید. (ب) اگر جرم سقف $m = 60\\;\\text{t}$ و ضریب میرایی $c = 42\\;\\text{kN}\\cdot\\text{s/m}$ باشد، معادله حرکت تحت شتاب زمین $\\ddot{u}_g(t)$ را بنویسید.',
    promptEn:
      'A rigid-girder one-story frame ($h=4.0\\;\\text{m}$, $EI_c=1.60\\times 10^7\\;\\text{N}\\cdot\\text{m}^2$) has two outer fixed-base columns and one interior pinned-base column. (a) Find total lateral stiffness $k$. (b) For roof mass $m=60\\;\\text{t}$ and $c=42\\;\\text{kN}\\cdot\\text{s/m}$, write the earthquake EOM.',
    solutionFa:
      'ابتدا $EI_c/h^3 = 1.60\\times 10^7 / 64 = 250\\;\\text{kN/m}$. سختی دو ستون گیردار برابر $2(12\\times 250) = 6000\\;\\text{kN/m}$ و سختی ستون مفصلی برابر $3\\times 250 = 750\\;\\text{kN/m}$ است. در ترکیب موازی $k = 6750\\;\\text{kN/m}$ و معادله حرکت برابر $60\\ddot{u} + 42\\dot{u} + 6750u = -60\\ddot{u}_g(t)\\;\\text{kN}$ می‌شود.',
    solutionEn:
      '$EI_c/h^3 = 250\\;\\text{kN/m}$. Parallel sum: $k = 2(12\\times 250) + 3(250) = 6750\\;\\text{kN/m}$. EOM: $60\\ddot{u} + 42\\dot{u} + 6750u = -60\\ddot{u}_g(t)\\;\\text{kN}$.',
    solutionTex: 'k = (12+12+3)\\frac{EI_c}{h^3} = 27(250) = 6750\\;\\text{kN/m}, \\qquad 60\\ddot{u} + 42\\dot{u} + 6750u = -60\\ddot{u}_g(t)',
  },
  {
    id: 'ch01_p2',
    code: 'مسئله محاسباتی ۲',
    kind: 'computational',
    difficultyFa: 'محاسباتی · متوسط',
    difficultyEn: 'Computational · Intermediate',
    promptFa:
      'یک ستون بتنی با سختی خمشی $k_{\\text{flex}} = 6000\\;\\text{kN/m}$ روی یک شالوده منعطف با سختی انتقالی افقی خاک $k_{\\text{soil}} = 12000\\;\\text{kN/m}$ قرار دارد (تغییرمکان افقی بام برابر جمع تغییرمکان خاک و خمش ستون است). سختی معادل کل سیستم را محاسبه کرده و درصد کاهش سختی ناشی از انعطاف‌پذیری خاک را بیابید.',
    promptEn:
      'A concrete pier ($k_{\\text{flex}} = 6000\\;\\text{kN/m}$) rests on a compliant soil spring ($k_{\\text{soil}} = 12000\\;\\text{kN/m}$) acting in series. Compute equivalent lateral stiffness and the percentage softening caused by soil flexibility.',
    solutionFa:
      'چون یک نیروی افقی واحد از ستون به پی و سپس به خاک منتقل می‌شود و تغییرمکان کل برابر مجموع دو تغییرمکان است ($u = u_{\\text{flex}} + u_{\\text{soil}}$)، فنرها **سری** هستند: $k_{\\text{eq}} = (6000\\times 12000)/(6000+12000) = 4000\\;\\text{kN/m}$ که معادل $33.3\\%$ کاهش سختی نسبت به فرض پایه صلب است.',
    solutionEn:
      'Same lateral shear passes sequentially through pier and soil (series): $k_{\\text{eq}} = (6000\\times 12000)/18000 = 4000\\;\\text{kN/m}$ ($33.3\\%$ softer than fixed base).',
    solutionTex: 'k_{\\text{eq}} = \\frac{k_{\\text{flex}} k_{\\text{soil}}}{k_{\\text{flex}} + k_{\\text{soil}}} = \\frac{6000\\times 12000}{18000} = 4000\\;\\text{kN/m} \\quad (-33.3\\%)',
  },
  // Comprehensive Capstone Multi-Concept Problem
  {
    id: 'ch01_capstone',
    code: 'مسئله جامع پایان فصل (Capstone)',
    kind: 'capstone',
    difficultyFa: 'جامع · چندمفهومی (ترکیب بخش‌های ۱.۱ تا ۱.۱۰)',
    difficultyEn: 'Comprehensive Capstone (Integrating Sec. 1.1–1.10)',
    promptFa:
      'یک ایستگاه پایش یک‌طبقه فولادی متقارن ($h = 4.5\\;\\text{m}$، دهانه $L = 9.0\\;\\text{m}$) دارای دو ستون پای‌گیردار با $I_c = 9.0\\times 10^{-5}\\;\\text{m}^4$، تیر سقف انعطاف‌پذیر با $I_b = 1.80\\times 10^{-4}\\;\\text{m}^4$ و $E = 200\\;\\text{GPa}$ است. وزن مؤثر بام $W = 441.45\\;\\text{kN}$ و نسبت میرایی ویسکوز $\\zeta = 4\\%$ است. (۱) جرم $m$، نسبت $\\rho$ و سختی دقیق جانبی $k$ را بیابید. (۲) ضریب میرایی $c$ و معادله حرکت تحت تحریک پایه $\\ddot{u}_g(t)$ را استخراج کنید. (۳) اگر در لحظه بحرانی زلزله $u_{\\max} = 28\\;\\text{mm}$ (تغییرمکان تسلیم $u_y = 40\\;\\text{mm}$) و تغییرمکان استاتیکی باد هم‌زمان $u_{\\text{st}} = 6\\;\\text{mm}$ باشد، اعتبار اصل برهم‌نهی را بررسی کرده و بیشینه برش پایه و لنگر طراحی ستون‌ها را به‌دست آورید. (۴) کدام روش حل بخش ۱.۱۰ برای یافتن $u(t)$ زیر رکورد زلزله واقعی مناسب است؟',
    promptEn:
      'A symmetric one-story steel monitoring station ($h=4.5\\;\\text{m}$, $L=9.0\\;\\text{m}$) has two fixed-base columns ($I_c=9.0\\times 10^{-5}\\;\\text{m}^4$), a flexible girder ($I_b=1.80\\times 10^{-4}\\;\\text{m}^4$), $E=200\\;\\text{GPa}$, roof weight $W=441.45\\;\\text{kN}$, and $\\zeta=4\\%$. (1) Compute $m$, $\\rho$, and exact stiffness $k$. (2) Find $c$ and write the earthquake EOM. (3) If peak seismic drift is $28\\;\\text{mm}$ ($u_y = 40\\;\\text{mm}$) with concurrent static wind drift $6\\;\\text{mm}$, check superposition and compute peak base shear and overturning moment. (4) Specify the appropriate Sec. 1.10 solution method for a real accelerogram.',
    solutionFa:
      '**(۱) جرم و سختی:** $m = 441.45 / 9.81 = 45.0\\;\\text{t}$. نسبت سختی تیر به ستون $\\rho = (1.80\\times 10^{-4}/9.0)/(2\\times 9.0\\times 10^{-5}/4.5) = 0.50$. سختی با تیر صلب $24EI_c/h^3 = 24(2\\times 10^8)(9\\times 10^{-5})/91.125 = 4740.7\\;\\text{kN/m}$ و سختی دقیق $k = 4740.7 \\times (12(0.5)+1)/(12(0.5)+4) = 4740.7 \\times 0.70 = 3318.5\\;\\text{kN/m}$. **(۲) میرایی و معادله حرکت:** $\\omega_n = \\sqrt{3318.5/45.0} = 8.587\\;\\text{rad/s}$ و $c = 2(0.04)(45.0)(8.587) = 30.91\\;\\text{kN}\\cdot\\text{s/m}$، پس $45\\ddot{u} + 30.91\\dot{u} + 3318.5u = -45\\ddot{u}_g(t)\\;\\text{kN}$. **(۳) برهم‌نهی و نیروهای اعضا:** $u_{\\text{tot},\\max} = 28 + 6 = 34\\;\\text{mm} < u_y = 40\\;\\text{mm}$ پس رفتار خطی و برهم‌نهی معتبر است؛ بیشینه برش پایه کل $V_{b,\\max} = 3318.5 \\times 0.034 = 112.83\\;\\text{kN}$ و لنگر واژگونی کل $M_{b,\\max} = 112.83 \\times 4.5 = 507.7\\;\\text{kN}\\cdot\\text{m}$. **(۴) روش حل:** به‌دلیل گسسته و نامنظم بودن شتاب‌نگاشت واقعی زلزله، **روش‌های عددی گام‌به‌گام زمانی** (مانند نیومارک) مناسب‌ترین انتخاب است.',
    solutionEn:
      '(1) $m = 45.0\\;\\text{t}$, $\\rho = 0.50$, $k_{\\text{rigid}} = 4740.7\\;\\text{kN/m}$, $k = 0.70\\,k_{\\text{rigid}} = 3318.5\\;\\text{kN/m}$. (2) $\\omega_n = 8.587\\;\\text{rad/s}$, $c = 30.91\\;\\text{kN}\\cdot\\text{s/m}$, $45\\ddot{u}+30.91\\dot{u}+3318.5u = -45\\ddot{u}_g(t)$. (3) $u_{\\text{tot}} = 34\\;\\text{mm} < u_y = 40\\;\\text{mm}$ (superposition valid) $\\Rightarrow V_{b,\\max} = 112.83\\;\\text{kN}$, $M_{b,\\max} = 507.7\\;\\text{kN}\\cdot\\text{m}$. (4) Numerical time-stepping (Newmark) is required for real digitized ground motions.',
    solutionTex: 'm=45\\;\\text{t},\\; \\rho=0.50,\\; k=3318.5\\;\\text{kN/m},\\; V_{b,\\max}=112.83\\;\\text{kN},\\; M_{b,\\max}=507.7\\;\\text{kN}\\cdot\\text{m}',
  },
];
