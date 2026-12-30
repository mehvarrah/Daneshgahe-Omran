import type { FacultyId } from '../university_faculties';
import type { Pair } from '../journey';

export type InteractiveArchetype =
  | 'statics_beam_session'
  | 'symbol_unit_match'
  | 'formula_builder'
  | 'solution_completion'
  | 'connection_visual_id'
  | 'sieve_selection'
  | 'error_spotting'
  | 'deflection_prediction'
  | 'audio_with_transcript'
  | 'execution_decision';

export interface NumericTolerance {
  abs: number;
  rel: number;
}

export interface InteractiveExerciseBase {
  id: string;
  archetype: InteractiveArchetype;
  archetypeLabel: Pair;
  linkedItem: { id: string; slot: number };
  facultyId: FacultyId;
  lessonPath: string;
  title: Pair;
  objective: Pair;
  estimatedMinutes: number;
  signConvention: Pair;
  expectedUnitLabel: Pair;
  evaluationMethod: Pair;
  tolerance: NumericTolerance;
  hints: Pair[];
  dragFreeNote: Pair;
}

export interface StaticsBeamExercise extends InteractiveExerciseBase {
  archetype: 'statics_beam_session';
  spanM: number;
  loadKN: number;
  midspanPosM: number;
  transferPosM: number;
  unitOptionsForce: string[];
  unitOptionsMoment: string[];
}

export interface SymbolUnitPairSpec {
  id: string;
  symbolLatex: string;
  quantity: Pair;
  correctUnit: string;
  explanation: Pair;
}

export interface SymbolUnitMatchExercise extends InteractiveExerciseBase {
  archetype: 'symbol_unit_match';
  pairs: SymbolUnitPairSpec[];
  unitPool: string[];
}

export interface FormulaBuilderExercise extends InteractiveExerciseBase {
  archetype: 'formula_builder';
  targetPrompt: Pair;
  /** Valid token sequences (allows commutative numerator/denominator orderings) */
  acceptedSequences: string[][];
  tokens: Array<{ id: string; label: string; latex?: string }>;
  misconceptions: Array<{ pattern: string[]; feedback: Pair }>;
  solutionLatex: string;
  solutionSummary: Pair;
}

export interface SolutionBlankSpec {
  id: string;
  label: Pair;
  beforeText: Pair;
  afterText: Pair;
  expectedValue: number;
  expectedUnit: string;
  unitOptions: string[];
  commonWrongValues: Array<{ value: number; feedback: Pair }>;
}

export interface SolutionCompletionExercise extends InteractiveExerciseBase {
  archetype: 'solution_completion';
  scenario: Pair;
  givenLatex: string;
  blanks: SolutionBlankSpec[];
  solutionSummary: Pair;
}

export interface ConnectionVisualOption {
  id: string;
  svgKind: 'web_angle_shear' | 'welded_moment_rigid' | 'pinned_baseplate';
  label: Pair;
  behaviorSummary: Pair;
}

export interface ConnectionVisualExercise extends InteractiveExerciseBase {
  archetype: 'connection_visual_id';
  prompt: Pair;
  targetSvgKind: 'web_angle_shear' | 'welded_moment_rigid' | 'pinned_baseplate';
  options: ConnectionVisualOption[];
  correctOptionId: string;
  wrongFeedback: Record<string, Pair>;
  solutionSummary: Pair;
}

export interface SieveOptionSpec {
  id: string;
  sieveNumber: string;
  apertureMm: number;
  label: Pair;
}

export interface SieveSelectionExercise extends InteractiveExerciseBase {
  archetype: 'sieve_selection';
  prompt: Pair;
  sieves: SieveOptionSpec[];
  requiredSieveIds: string[];
  wrongFeedback: Record<string, Pair>;
  solutionSummary: Pair;
}

export interface ErrorSpottingLine {
  id: string;
  stepNumber: number;
  text: Pair;
  latex: string;
}

export interface ErrorSpottingExercise extends InteractiveExerciseBase {
  archetype: 'error_spotting';
  scenario: Pair;
  lines: ErrorSpottingLine[];
  wrongLineId: string;
  causeOptions: Array<{ id: string; label: Pair }>;
  correctCauseId: string;
  lineWrongFeedback: Pair;
  causeWrongFeedback: Pair;
  solutionSummary: Pair;
}

export interface DeflectionOptionSpec {
  id: string;
  curveKind: 'cantilever_down_convex' | 'cantilever_up_concave' | 'simply_supported_sag' | 's_curve_inflection';
  label: Pair;
  tensionFiber: 'top' | 'bottom';
}

export interface DeflectionPredictionExercise extends InteractiveExerciseBase {
  archetype: 'deflection_prediction';
  scenario: Pair;
  beamType: 'cantilever_tip_down';
  options: DeflectionOptionSpec[];
  correctOptionId: string;
  correctTensionFiber: 'top' | 'bottom';
  wrongCurveFeedback: Record<string, Pair>;
  wrongFiberFeedback: Pair;
  solutionSummary: Pair;
}

export interface AudioTranscriptExercise extends InteractiveExerciseBase {
  archetype: 'audio_with_transcript';
  audioTextEn: string;
  audioLang: 'en-US' | 'fa-IR';
  transcriptEn: string;
  transcriptFa: string;
  question: Pair;
  options: Array<{ id: string; label: Pair; feedback: Pair }>;
  correctOptionId: string;
  solutionSummary: Pair;
}

export interface ExecutionDecisionExercise extends InteractiveExerciseBase {
  archetype: 'execution_decision';
  siteScenario: Pair;
  codeReference: Pair;
  options: Array<{ id: string; label: Pair; consequence: Pair }>;
  correctOptionId: string;
  solutionSummary: Pair;
}

export type InteractiveExerciseSpec =
  | StaticsBeamExercise
  | SymbolUnitMatchExercise
  | FormulaBuilderExercise
  | SolutionCompletionExercise
  | ConnectionVisualExercise
  | SieveSelectionExercise
  | ErrorSpottingExercise
  | DeflectionPredictionExercise
  | AudioTranscriptExercise
  | ExecutionDecisionExercise;

export const INTERACTIVE_EXERCISES: readonly InteractiveExerciseSpec[] = [
  {
    id: 'ex_statics_beam_6m',
    archetype: 'statics_beam_session',
    archetypeLabel: ['جلسهٔ کامل استاتیک تیر', 'Complete Statics Beam Lab'],
    linkedItem: { id: 'f1_equilibrium', slot: 0 },
    facultyId: 'fac01',
    lessonPath: '/faculty/fac01?lesson=f1_equilibrium',
    title: [
      'تیر سادهٔ ۶ متری: تکیه‌گاه، واکنش و نمودار لنگر',
      '6 m Simply Supported Beam: Supports, Reactions & BMD',
    ],
    objective: [
      'مفصل و غلتک را انتخاب کن، جهت واکنش‌ها را مشخص کن و برای بار ۱۲ کیلونیوتنی، واکنش‌ها و بیشینهٔ لنگر را به دست بیاور. سپس محاسبات را با جابه‌جایی بار تکرار کن.',
      'Place pin and roller supports on a 6 m beam, predict reaction directions, find both reactions and peak moment for a 12 kN load, then repeat after moving the load.',
    ],
    estimatedMinutes: 6,
    signConvention: [
      'قرارداد علامت: راست مثبت (+x)، بالا مثبت (+y)، پاد ساعت‌گرد مثبت (+M)، لنگر خمشی شکم‌دهنده (کشش در تار پایین) مثبت است. وزن تیر ناچیز فرض می‌شود.',
      'Sign convention: right (+x), upward (+y), counter-clockwise (+M), sagging bending moment (bottom tension) positive. Beam self-weight is neglected.',
    ],
    expectedUnitLabel: [
      'واحد نیرو: kN · واحد طول: m · واحد لنگر: kN·m',
      'Force: kN · Length: m · Moment: kN·m',
    ],
    evaluationMethod: [
      'ارزیابی ۵ مرحله‌ای قطعی با بررسی پایداری تکیه‌گاه، جهت بردار، تلورانس عددی (±۰٫۱)، تفکیک خطای عدد از واحد، شکل نمودار لنگر و مسئلهٔ انتقال.',
      '5-stage deterministic evaluation checking support stability, vector direction, numeric tolerance (±0.1), unit vs. value separation, BMD shape, and load-shift transfer.',
    ],
    tolerance: { abs: 0.1, rel: 0.015 },
    hints: [
      [
        'گام ۱ (تکیه‌گاه‌ها): برای تیر ساده و معین استاتیکی به یک مفصل (۲ مجهول) و یک غلتک (۱ مجهول) نیاز داری تا جمع مجهولات ۳ شود و تیر در جهت افقی نلغزد.',
        'Step 1 (Supports): A statically determinate simply supported beam needs one pin (2 unknowns) and one roller (1 unknown) for 3 total reactions with horizontal restraint.',
      ],
      [
        'گام ۲ و ۳ (واکنش‌ها): چون بار افقی نداریم، R_Ax = 0 است. برای بار قائم ۱۲ kN در وسط دهانهٔ ۶ متری، تقارن ایجاب می‌کند هر تکیه‌گاه نصف بار یعنی ۶ kN رو به بالا تحمل کند.',
        'Steps 2–3 (Reactions): With no horizontal load, R_Ax = 0. For a 12 kN downward load at midspan of a 6 m beam, symmetry gives 6 kN upward at each support.',
      ],
      [
        'گام ۴ و ۵ (لنگر و انتقال): بیشینهٔ لنگر زیر بار نقطه‌ای برابر M_max = R_A · a = P·a·b / L است. در وسط دهانه (a=3) می‌شود ۱۸ kN·m و در a=2 m می‌شود R_A=8 kN، R_B=4 kN و M_max=16 kN·m.',
        'Steps 4–5 (Moment & Transfer): Peak moment under a point load is M_max = R_A · a = P·a·b / L. At midspan (a=3 m) M_max = 18 kN·m; at a=2 m, R_A=8 kN, R_B=4 kN, M_max=16 kN·m.',
      ],
    ],
    dragFreeNote: [
      'کاملاً قابل حل با لمس، کلیک و صفحه‌کلید (بدون نیاز به کشیدن و رها کردن). ارقام فارسی و انگلیسی پشتیبانی می‌شوند.',
      '100% usable via tap, click, and keyboard (no drag required). Accepts both Persian and English digits.',
    ],
    spanM: 6,
    loadKN: 12,
    midspanPosM: 3,
    transferPosM: 2,
    unitOptionsForce: ['kN', 'kN·m', 'N', 'MPa', 'm'],
    unitOptionsMoment: ['kN·m', 'kN', 'N·m', 'MPa', 'kN/m'],
  },
  {
    id: 'ex_symbol_unit_match',
    archetype: 'symbol_unit_match',
    archetypeLabel: ['تطبیق نماد و واحد', 'Symbol & Unit Matching'],
    linkedItem: { id: 'stress', slot: 0 },
    facultyId: 'fac01',
    lessonPath: '/faculty/fac01?lesson=f1_statics_basics',
    title: [
      'تطبیق نمادهای کلیدی عمران با واحد SI استاندارد',
      'Match Core Civil Symbols to Standard SI Units',
    ],
    objective: [
      'هر کمیت مهندسی (تنش، لنگر خمشی، ممان اینرسی و ضریب نفوذپذیری) را به واحد صحیح SI آن متصل کنی.',
      'Pair each engineering quantity (stress, bending moment, second moment of area, permeability) with its exact SI unit.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'متر و ثانیه از واحدهای پایهٔ SI هستند. نیوتن یکای مشتق‌شدهٔ نیرو است. برای تنش از رابطهٔ 1 MPa = 1 N/mm² استفاده کن.',
      'The metre and second are SI base units. The newton is a derived unit of force. For stress use 1 MPa = 1 N/mm².',
    ],
    expectedUnitLabel: ['MPa · kN·m · mm⁴ · m/s', 'MPa · kN·m · mm⁴ · m/s'],
    evaluationMethod: [
      'تطبیق جفت‌به‌جفت با تشخیص دقیق واحد جابه‌جاشده برای هر نماد (بدون نیاز به کشیدن).',
      'Pairwise exact-match check with per-symbol unit diagnostics (drag-free selection).',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'تنش برابر نیرو تقسیم بر مساحت است: N/mm² همان مگاپاسکال (MPa) است.',
        'Stress is force over area: N/mm² equals megapascal (MPa).',
      ],
      [
        'در قانون دارسی v = k·i، چون گرادیان هیدرولیکی i بی‌بُعد است، واحد k دقیقاً هم‌واحد سرعت (m/s) است.',
        'In Darcy’s law v = k·i, hydraulic gradient i is dimensionless, so k shares the unit of velocity (m/s).',
      ],
    ],
    dragFreeNote: [
      'ابتدا روی نماد و سپس روی واحد کلیک کن یا از منوی انتخاب کیبورد استفاده کن.',
      'Click a symbol then its unit, or pick directly via keyboard dropdowns.',
    ],
    pairs: [
      {
        id: 'sigma',
        symbolLatex: '\\sigma',
        quantity: ['تنش نرمال محوری', 'Normal axial stress'],
        correctUnit: 'MPa (N/mm²)',
        explanation: ['تنش = نیرو / سطح مقطع = N/mm² = MPa.', 'Stress = Force / Area = N/mm² = MPa.'],
      },
      {
        id: 'moment',
        symbolLatex: 'M',
        quantity: ['لنگر خمشی تیر', 'Beam bending moment'],
        correctUnit: 'kN·m',
        explanation: ['لنگر = نیرو × بازوی عمودی = kN·m.', 'Moment = Force × perpendicular arm = kN·m.'],
      },
      {
        id: 'inertia',
        symbolLatex: 'I',
        quantity: ['ممان اینرسی سطح مقطع', 'Second moment of area'],
        correctUnit: 'mm⁴',
        explanation: ['ممان اینرسی سطح از انتگرال y² dA به دست می‌آید و بُعد طول به توان ۴ دارد (mm⁴).', 'Second moment of area integrates y² dA, giving length⁴ (mm⁴).'],
      },
      {
        id: 'permeability',
        symbolLatex: 'k',
        quantity: ['ضریب نفوذپذیری دارسی', 'Darcy hydraulic conductivity'],
        correctUnit: 'm/s',
        explanation: ['چون i = Δh/L بی‌بُعد است، k هم‌واحد سرعت جریان (m/s) است.', 'Since hydraulic gradient i = Δh/L is dimensionless, k has velocity units (m/s).'],
      },
    ],
    unitPool: ['MPa (N/mm²)', 'kN·m', 'mm⁴', 'm/s', 'kN/m³'],
  },
  {
    id: 'ex_formula_builder',
    archetype: 'formula_builder',
    archetypeLabel: ['ساخت فرمول', 'Formula Builder'],
    linkedItem: { id: 'f6_compression', slot: 0 },
    facultyId: 'fac06',
    lessonPath: '/faculty/fac06?lesson=f6_compression',
    title: [
      'ساخت فرمول بار بحرانی کمانش اوئلر',
      'Build the Euler Critical Buckling Load Formula',
    ],
    objective: [
      'اجزای فرمول بار بحرانی کمانش الاستیک ستون را به ترتیب درست کنار هم بچینی و نقش توان دوم طول مؤثر را ببینی.',
      'Assemble the elastic Euler buckling load formula in correct algebraic order and verify the squared effective length.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'بار محوری فشاری مثبت، E مدول الاستیسیته، I کمترین ممان اینرسی، K ضریب طول مؤثر و L طول ستون است.',
      'Compression positive; E elastic modulus, I minimum moment of inertia, K effective length factor, L column length.',
    ],
    expectedUnitLabel: ['P_cr بر حسب kN یا N', 'P_cr in kN or N'],
    evaluationMethod: [
      'ارزیابی ترتیب توکن‌های جبری با پذیرش جابه‌جایی‌های معادل (E·I یا I·E) و تشخیص خطای فراموشی توان دوم.',
      'Algebraic token-order check allowing commutative equivalents (E·I or I·E) and detecting missing exponent misconceptions.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'سختی خمشی مقطع (E·I) و π² در صورت کسر قرار می‌گیرند: هرچه مقطع سخت‌تر باشد، بار کمانش بیشتر است.',
        'Flexural rigidity (E·I) and π² belong in the numerator: stiffer sections buckle at higher loads.',
      ],
      [
        'طول مؤثر ستون (KL) در مخرج با توان ۲ ظاهر می‌شود؛ دو برابر شدن طول مؤثر، بار کمانش را یک‌چهارم می‌کند.',
        'Effective length (KL) is squared in the denominator: doubling KL quarters the buckling capacity.',
      ],
    ],
    dragFreeNote: [
      'روی کاشی‌ها کلیک کن تا به فرمول اضافه شوند؛ با دکمه‌های حذف/پاک‌کردن و صفحه‌کلید کامل کنترل می‌شود.',
      'Click or press Enter on tiles to append; edit or undo anytime with keyboard buttons.',
    ],
    targetPrompt: [
      'فرمول بار بحرانی کمانش الاستیک اوئلر ($P_{\\text{cr}} = \\dots$) را با انتخاب کاشی‌ها بساز:',
      'Assemble the Euler elastic buckling load formula ($P_{\\text{cr}} = \\dots$) from the tiles:',
    ],
    acceptedSequences: [
      ['pi2', 'E', 'I', 'div', 'KL2'],
      ['pi2', 'I', 'E', 'div', 'KL2'],
      ['E', 'I', 'pi2', 'div', 'KL2'],
      ['I', 'E', 'pi2', 'div', 'KL2'],
    ],
    tokens: [
      { id: 'pi2', label: 'π²', latex: '\\pi^2' },
      { id: 'E', label: 'E', latex: 'E' },
      { id: 'I', label: 'I', latex: 'I' },
      { id: 'div', label: '÷', latex: '/' },
      { id: 'KL2', label: '(KL)²', latex: '(KL)^2' },
      { id: 'KL', label: '(KL)', latex: '(KL)' },
      { id: 'A', label: 'A', latex: 'A' },
    ],
    misconceptions: [
      {
        pattern: ['pi2', 'E', 'I', 'div', 'KL'],
        feedback: [
          'خیلی نزدیک شدی! اما طول مؤثر در مخرج باید به توان ۲ برسد: (KL)² نه (KL).',
          'Very close! Effective length in the denominator must be squared: (KL)², not (KL).',
        ],
      },
      {
        pattern: ['pi2', 'E', 'A', 'div', 'KL2'],
        feedback: [
          'کمانش پدیدهٔ خمشی است، بنابراین به ممان اینرسی (I) وابسته است نه مساحت مقطع (A).',
          'Buckling is flexural, so it depends on moment of inertia (I), not cross-sectional area (A).',
        ],
      },
    ],
    solutionLatex: 'P_{\\text{cr}} = \\dfrac{\\pi^2 E I}{(K L)^2}',
    solutionSummary: [
      'بار بحرانی اوئلر با سختی خمشی EI نسبت مستقیم و با مربع طول مؤثر (KL)² نسبت عکس دارد.',
      'Euler’s critical load is directly proportional to EI and inversely proportional to (KL)².',
    ],
  },
  {
    id: 'ex_solution_completion',
    archetype: 'solution_completion',
    archetypeLabel: ['تکمیل راه‌حل', 'Solution Completion'],
    linkedItem: { id: 'pressure', slot: 0 },
    facultyId: 'fac03',
    lessonPath: '/faculty/fac03?lesson=f3_effective_stress',
    title: [
      'تکمیل گام‌به‌گام تنش مؤثر در لایهٔ خاک اشباع',
      'Complete the Step-by-Step Effective Stress Solution',
    ],
    objective: [
      'جاهای خالی راه‌حل تنش کل، فشار آب حفره‌ای و تنش مؤثر در عمق ۵ متری خاک اشباع را با عدد و واحد دقیق پر کنی.',
      'Complete total stress, pore water pressure, and effective stress blanks at 5 m depth in saturated soil with SI units.',
    ],
    estimatedMinutes: 4,
    signConvention: [
      'در ژئوتکنیک تنش فشاری مثبت است. وزن مخصوص اشباع γ_sat = 20 kN/m³ و وزن مخصوص آب γ_w = 10 kN/m³ فرض شود.',
      'Compression is positive in geotechnics. Take γ_sat = 20 kN/m³ and γ_w = 10 kN/m³.',
    ],
    expectedUnitLabel: ['تنش و فشار آب: kPa', 'Stress & pore pressure: kPa'],
    evaluationMethod: [
      'بررسی مستقل هر جای خالی با ارقام فارسی/انگلیسی، تلورانس ±۰٫۵ و تفکیک خطای عدد از خطای واحد.',
      'Independent blank verification with Persian/English digits, ±0.5 tolerance, and unit-vs-value diagnostics.',
    ],
    tolerance: { abs: 0.5, rel: 0.01 },
    hints: [
      [
        'گام اول: تنش کل در عمق ۵ متر برابر σ = γ_sat × z = 20 × 5 است.',
        'Step 1: Total stress at 5 m depth is σ = γ_sat × z = 20 × 5.',
      ],
      [
        'گام دوم: چون سطح آب زیرزمینی در سطح زمین است، فشار آب حفره‌ای برابر u = γ_w × z = 10 × 5 است و σ′ = σ − u.',
        'Step 2: With groundwater at the ground surface, u = γ_w × z = 10 × 5 and σ′ = σ − u.',
      ],
    ],
    dragFreeNote: [
      'اعداد را با کیبورد فارسی یا انگلیسی بنویس و واحد هر سطر را انتخاب کن.',
      'Type numbers with Persian or English digits and select each line’s SI unit.',
    ],
    scenario: [
      'لایهٔ ماسهٔ اشباع با سطح آب زیرزمینی هم‌تراز سطح زمین ($z = 0$) داریم. در عمق $z = 5\\,\\text{m}$ با $\\gamma_{\\text{sat}} = 20\\,\\text{kN/m}^3$ و $\\gamma_w = 10\\,\\text{kN/m}^3$، راه‌حل زیر را کامل کن:',
      'A saturated sand layer has groundwater at the ground surface ($z = 0$). At depth $z = 5\\,\\text{m}$ with $\\gamma_{\\text{sat}} = 20\\,\\text{kN/m}^3$ and $\\gamma_w = 10\\,\\text{kN/m}^3$, complete the solution:',
    ],
    givenLatex: 'z = 5\\,\\text{m},\\quad \\gamma_{\\text{sat}} = 20\\,\\text{kN/m}^3,\\quad \\gamma_w = 10\\,\\text{kN/m}^3',
    blanks: [
      {
        id: 'sigma_total',
        label: ['تنش کل (σ)', 'Total stress (σ)'],
        beforeText: ['۱) تنش کل: $\\sigma = \\gamma_{\\text{sat}} \\cdot z = 20 \\times 5 =$', '1) Total stress: $\\sigma = \\gamma_{\\text{sat}} \\cdot z = 20 \\times 5 =$'],
        afterText: ['', ''],
        expectedValue: 100,
        expectedUnit: 'kPa',
        unitOptions: ['kPa', 'kN', 'kN/m³', 'm'],
        commonWrongValues: [
          {
            value: 50,
            feedback: [
              '۵۰ مقدار فشار آب حفره‌ای یا تنش مؤثر است؛ برای تنش کل باید وزن مخصوص اشباع (۲۰) را در عمق (۵) ضرب کنی.',
              '50 is pore pressure or effective stress; total stress uses γ_sat = 20 multiplied by 5 m = 100 kPa.',
            ],
          },
        ],
      },
      {
        id: 'pore_u',
        label: ['فشار آب حفره‌ای (u)', 'Pore water pressure (u)'],
        beforeText: ['۲) فشار آب حفره‌ای: $u = \\gamma_w \\cdot z = 10 \\times 5 =$', '2) Pore pressure: $u = \\gamma_w \\cdot z = 10 \\times 5 =$'],
        afterText: ['', ''],
        expectedValue: 50,
        expectedUnit: 'kPa',
        unitOptions: ['kPa', 'kN', 'kN/m³', 'm'],
        commonWrongValues: [
          {
            value: 100,
            feedback: [
              'برای فشار آب حفره‌ای از وزن مخصوص آب (γ_w = 10) استفاده می‌کنیم، نه وزن مخصوص اشباع خاک.',
              'Pore water pressure uses γ_w = 10 kN/m³, giving 50 kPa.',
            ],
          },
        ],
      },
      {
        id: 'sigma_eff',
        label: ['تنش مؤثر (σ′)', 'Effective stress (σ′)'],
        beforeText: ["۳) اصل ترزاقی: $\\sigma' = \\sigma - u =$", "3) Terzaghi's principle: $\\sigma' = \\sigma - u =$"],
        afterText: ['', ''],
        expectedValue: 50,
        expectedUnit: 'kPa',
        unitOptions: ['kPa', 'kN', 'kN/m³', 'm'],
        commonWrongValues: [
          {
            value: 150,
            feedback: [
              'علامت را برعکس گرفتی! فشار آب حفره‌ای از تنش کل کم می‌شود (σ′ = σ − u)، نه جمع.',
              'Reversed sign! Subtract pore water pressure from total stress (σ′ = σ − u), do not add.',
            ],
          },
        ],
      },
    ],
    solutionSummary: [
      'σ = 100 kPa، u = 50 kPa و طبق اصل ترزاقی σ′ = 100 − 50 = 50 kPa (معادل γ′·z = (20−10)×5).',
      'σ = 100 kPa, u = 50 kPa, and by Terzaghi’s principle σ′ = 100 − 50 = 50 kPa (same as γ′·z = 10×5).',
    ],
  },
  {
    id: 'ex_connection_visual_id',
    archetype: 'connection_visual_id',
    archetypeLabel: ['تشخیص تصویری اتصال', 'Visual Connection ID'],
    linkedItem: { id: 'f6_bolted', slot: 0 },
    facultyId: 'fac06',
    lessonPath: '/faculty/fac06?lesson=f6_bolted',
    title: [
      'تشخیص رفتار سازه‌ای اتصال تیر به ستون از روی شکل',
      'Identify Beam-to-Column Connection Behavior Visually',
    ],
    objective: [
      'از روی جزئیات اتصال بال و جان تیر به ستون تشخیص دهی که اتصال صرفاً برشی (مفصلی) است یا خمشی (صلب).',
      'Inspect flange and web detailing to distinguish a simple shear (pinned) connection from a rigid moment connection.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'در مدل ایده‌آل این تمرین، اتصال ساده دوران انتهای تیر را آزاد می‌گذارد و اتصال صلب دوران نسبی تیر و ستون را مهار می‌کند.',
      'In this idealization a simple connection allows beam-end rotation. A rigid connection restrains relative rotation between beam and column.',
    ],
    expectedUnitLabel: ['رفتار سازه‌ای: V (برش) و M (لنگر)', 'Structural actions: V (shear) & M (moment)'],
    evaluationMethod: [
      'تحلیل تصویری دیتیل مهندسی با بازخورد اختصاصی برای هر گزینهٔ نادرست.',
      'Visual engineering detail recognition with tailored misconception feedback per distractor.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'به بال‌های بالا و پایین تیر دقت کن: آیا ورق روسری/زیرسری یا جوش نفوذی بال به ستون وجود دارد؟',
        'Look closely at the top and bottom beam flanges: are they welded/bolted to the column flange?',
      ],
      [
        'اگر فقط جان تیر با نبشی (Double Web Angle) به ستون وصل شده باشد و بال‌ها آزاد باشند، لنگر منتقل نمی‌شود.',
        'If only the beam web is bolted via web angles while flanges remain unattached, moment is not transferred.',
      ],
    ],
    dragFreeNote: [
      'با کلیک یا صفحه‌کلید گزینهٔ منطبق با دیتیل نشان‌داده‌شده را انتخاب کن.',
      'Select the matching structural classification using click or keyboard.',
    ],
    prompt: [
      'در شکل زیر، تنها **جان تیر** با نبشی جان و پیچ به بال ستون متصل شده و بال‌های بالا و پایین تیر آزادند. این اتصال چه نوعی است و چه نیرویی منتقل می‌کند؟',
      'In the detail shown, only the **beam web** is bolted to the column via web angles while top and bottom flanges remain free. What type of connection is this?',
    ],
    targetSvgKind: 'web_angle_shear',
    options: [
      {
        id: 'shear_simple',
        svgKind: 'web_angle_shear',
        label: ['اتصال ساده (برشی / مفصلی) — انتقال‌دهندهٔ برش V با چرخش آزاد', 'Simple Shear (Pinned) Connection — transfers shear V, allows rotation'],
        behaviorSummary: ['جان تیر نیروی برشی را منتقل می‌کند و نبود اتصال بال‌ها اجازهٔ دوران جزئی می‌دهد.', 'Web transfers shear while unrestrained flanges allow small end rotation.'],
      },
      {
        id: 'moment_rigid',
        svgKind: 'welded_moment_rigid',
        label: ['اتصال صلب (خمشی) — انتقال‌دهندهٔ کامل لنگر M و برش V', 'Rigid Moment Connection — transfers full moment M and shear V'],
        behaviorSummary: ['نیازمند اتصال کامل بال‌های بالا و پایین تیر و ورق پیوستگی ستون است.', 'Requires full top/bottom flange attachment plus column continuity plates.'],
      },
      {
        id: 'pinned_base',
        svgKind: 'pinned_baseplate',
        label: ['کف‌ستون مفصلی با بولت‌های مهار در مرکز پی', 'Pinned Column Baseplate with centered anchor rods'],
        behaviorSummary: ['این دیتیل مربوط به پای ستون روی پی است، نه اتصال تیر به ستون.', 'That detail connects a column base to a concrete pedestal, not beam-to-column.'],
      },
    ],
    correctOptionId: 'shear_simple',
    wrongFeedback: {
      moment_rigid: [
        'دقت کن! در این دیتیل بال‌های تیر به ستون جوش یا پیچ نشده‌اند؛ بدون کوپل نیرو در بال‌ها، اتصال نمی‌تواند لنگر خمشی قابل‌توجهی منتقل کند.',
        'Look closely: the beam flanges are unattached. Without a flange tension–compression couple, the joint cannot develop full moment.',
      ],
      pinned_base: [
        'شکل نشان‌داده‌شده اتصال تیر افقی به ستون قائم است، نه کف‌ستون روی پی بتنی.',
        'The diagram shows a horizontal beam framing into a column, not a column baseplate.',
      ],
    },
    solutionSummary: [
      'اتصال با نبشی جان (Double Web Angle) نمونهٔ کلاسیک اتصال ساده (برشی) است که نیروی برشی V را منتقل کرده و دوران تکیه‌گاه را آزاد می‌گذارد.',
      'A double web-angle joint is a classic simple shear connection: it transfers vertical shear V while allowing end rotation.',
    ],
  },
  {
    id: 'ex_sieve_selection',
    archetype: 'sieve_selection',
    archetypeLabel: ['انتخاب الک (خاک)', 'USCS Sieve Selection'],
    linkedItem: { id: 'f3_classification', slot: 0 },
    facultyId: 'fac03',
    lessonPath: '/faculty/fac03?lesson=f3_classification',
    title: [
      'انتخاب الک‌های مرزی در طبقه‌بندی متحد خاک (USCS)',
      'Select Boundary Sieves in USCS Soil Classification',
    ],
    objective: [
      'دو الک اصلی تفکیک شن از ماسه و تفکیک خاک درشت‌دانه از ریزدانه را از ستون الک‌های استاندارد انتخاب کنی.',
      'Pick the two critical sieves that separate gravel from sand and coarse-grained from fine-grained soils in USCS.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'استاندارد ASTM D2487 (USCS): قطر چشمه بر حسب میلی‌متر (mm).',
      'ASTM D2487 (USCS): sieve opening sizes in millimetres (mm).',
    ],
    expectedUnitLabel: ['قطر چشمه الک: mm', 'Sieve aperture: mm'],
    evaluationMethod: [
      'بررسی انتخاب دقیق هر دو الک مرزی (شماره ۴ و شماره ۲۰۰) با توضیح کاربرد الک‌های دیگر.',
      'Exact two-sieve set check (#4 and #200) with diagnostic notes on other sieves.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'مرز بین شن (Gravel) و ماسه (Sand) قطر ۴٫۷۵ میلی‌متر است — این کدام شماره الک است؟',
        'The gravel/sand boundary is 4.75 mm — which USCS sieve number matches 4.75 mm?',
      ],
      [
        'مرز بین درشت‌دانه (ماسه) و ریزدانه (لای و رس) قطر ۰٫۰۷۵ میلی‌متر (۷۵ میکرون) یعنی الک شماره ۲۰۰ است.',
        'The coarse/fine boundary (sand vs. silt/clay) is 0.075 mm (75 µm), i.e. Sieve No. 200.',
      ],
    ],
    dragFreeNote: [
      'روی دقیقاً ۲ الک مرزی کلیک کن (یا با کلید Space/Enter انتخاب و لغو انتخاب کن).',
      'Toggle exactly 2 boundary sieves via click or keyboard Space/Enter.',
    ],
    prompt: [
      'در سیستم طبقه‌بندی متحد (USCS)، کدام **۲ الک** مرز «شن/ماسه» و مرز «درشت‌دانه/ریزدانه» را تعیین می‌کنند؟',
      'In the Unified Soil Classification System (USCS), which **2 sieves** define the gravel/sand and coarse/fine boundaries?',
    ],
    sieves: [
      { id: 'sieve_4', sieveNumber: 'No. 4', apertureMm: 4.75, label: ['الک شماره ۴ (۴٫۷۵ mm)', 'Sieve No. 4 (4.75 mm)'] },
      { id: 'sieve_10', sieveNumber: 'No. 10', apertureMm: 2.0, label: ['الک شماره ۱۰ (۲٫۰۰ mm)', 'Sieve No. 10 (2.00 mm)'] },
      { id: 'sieve_40', sieveNumber: 'No. 40', apertureMm: 0.425, label: ['الک شماره ۴۰ (۰٫۴۲۵ mm)', 'Sieve No. 40 (0.425 mm)'] },
      { id: 'sieve_200', sieveNumber: 'No. 200', apertureMm: 0.075, label: ['الک شماره ۲۰۰ (۰٫۰۷۵ mm)', 'Sieve No. 200 (0.075 mm)'] },
    ],
    requiredSieveIds: ['sieve_4', 'sieve_200'],
    wrongFeedback: {
      sieve_10: [
        'الک شماره ۱۰ (۲٫۰ mm) مرز شن و ماسه در سیستم AASHTO است، اما در USCS مرز شن و ماسه الک شماره ۴ (۴٫۷۵ mm) است.',
        'Sieve No. 10 (2.0 mm) is the AASHTO gravel/sand boundary; USCS uses No. 4 (4.75 mm).',
      ],
      sieve_40: [
        'الک شماره ۴۰ (۰٫۴۲۵ mm) برای تهیهٔ نمونهٔ آزمایش حدود اتربرگ (LL و PL) به کار می‌رود، نه مرز اصلی شن/ماسه یا درشت/ریزدانه.',
        'Sieve No. 40 (0.425 mm) prepares soil for Atterberg limits (LL/PL), not the primary gravel/sand or coarse/fine split.',
      ],
    },
    solutionSummary: [
      'اگر دست‌کم ۵۰٪ وزن خشک خاک از الک ۲۰۰ (۰٫۰۷۵ میلی‌متر) بگذرد، خاک ریزدانه است. در خاک درشت‌دانه، اگر بیش از نیمی از بخش درشت روی الک ۴ (۴٫۷۵ میلی‌متر) بماند، خاک شنی است و در غیر این صورت ماسه‌ای است.',
      'In USCS, soil is fine-grained if at least 50% by dry mass passes No. 200 (0.075 mm). For coarse soil, over half of the coarse fraction retained on No. 4 (4.75 mm) means gravel. Otherwise it is sand.',
    ],
  },
  {
    id: 'ex_error_spotting',
    archetype: 'error_spotting',
    archetypeLabel: ['کشف خطا', 'Error Spotting'],
    linkedItem: { id: 'bending', slot: 1 },
    facultyId: 'fac01',
    lessonPath: '/chapter/ch08',
    title: [
      'کشف خطای تبدیل واحد در محاسبهٔ تنش خمشی تیر',
      'Spot the Unit Conversion Error in a Bending Stress Calculation',
    ],
    objective: [
      'در یک راه‌حل ۴ خطی، دقیقاً خطی را که خطای مهندسی دارد پیدا کنی و علت دقیق خطا را تشخیص دهی.',
      'Inspect a 4-line bending stress calculation, pinpoint the exact line containing the error, and diagnose its cause.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      '۱ kN·m = 1000 N × 1000 mm = 10⁶ N·mm، و ۱ N/mm² = 1 MPa.',
      '1 kN·m = 1000 N × 1000 mm = 10⁶ N·mm, and 1 N/mm² = 1 MPa.',
    ],
    expectedUnitLabel: ['N·mm و MPa', 'N·mm and MPa'],
    evaluationMethod: [
      'تشخیص دوگانه: انتخاب خط غلط + انتخاب علت مهندسی خطا.',
      'Two-part diagnostic: select the faulty step line and identify the engineering root cause.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'به خط تبدیل واحد لنگر از kN·m به N·mm دقت کن: هم کیلو به نیوتن (×۱۰³) و هم متر به میلی‌متر (×۱۰³) ضرب می‌شود.',
        'Check the line converting kN·m to N·mm: kN→N adds ×10³ and m→mm adds another ×10³.',
      ],
      [
        'در خط ۲ به جای ۱۰⁶ عدد ۱۰³ نوشته شده؛ نتیجه ۱۰۰۰ برابر کوچک‌تر از واقعیت شده است!',
        'Line 2 used 10³ instead of 10⁶, underestimating bending stress by a factor of 1,000!',
      ],
    ],
    dragFreeNote: [
      'روی خط اشتباه کلیک کن و سپس علت خطا را انتخاب کن.',
      'Click the erroneous line, then choose the error cause.',
    ],
    scenario: [
      'دانشجویی می‌خواهد بیشینهٔ تنش خمشی تیر با $M = 12\\,\\text{kN}\\cdot\\text{m}$ و مدول مقطع $S = 200\\times 10^3\\,\\text{mm}^3$ را حساب کند. کدام خط غلط است و چرا؟',
      'A student calculates peak bending stress for $M = 12\\,\\text{kN}\\cdot\\text{m}$ and $S = 200\\times 10^3\\,\\text{mm}^3$. Which line is wrong and why?',
    ],
    lines: [
      {
        id: 'line_1',
        stepNumber: 1,
        text: ['رابطهٔ تنش خمشی الاستیک:', 'Elastic bending stress formula:'],
        latex: '\\sigma_{\\max} = \\dfrac{M}{S}',
      },
      {
        id: 'line_2',
        stepNumber: 2,
        text: ['تبدیل واحد لنگر به نیوتن‌میلی‌متر:', 'Convert moment to N·mm:'],
        latex: 'M = 12\\,\\text{kN}\\cdot\\text{m} = 12 \\times 10^3\\,\\text{N}\\cdot\\text{mm}',
      },
      {
        id: 'line_3',
        stepNumber: 3,
        text: ['جایگذاری در فرمول:', 'Substitute into formula:'],
        latex: '\\sigma_{\\max} = \\dfrac{12 \\times 10^3}{200 \\times 10^3}',
      },
      {
        id: 'line_4',
        stepNumber: 4,
        text: ['نتیجهٔ نهایی:', 'Final result:'],
        latex: '\\sigma_{\\max} = 0.06\\,\\text{MPa}',
      },
    ],
    wrongLineId: 'line_2',
    causeOptions: [
      {
        id: 'unit_factor_10e6',
        label: ['ضریب تبدیل kN·m به N·mm برابر ۱۰⁶ است نه ۱۰³ (پاسخ درست ۶۰ MPa می‌شود)', 'Conversion from kN·m to N·mm is 10⁶, not 10³ (correct stress is 60 MPa)'],
      },
      {
        id: 'wrong_formula_ms',
        label: ['فرمول باید M·S باشد نه M/S', 'Formula should be M·S instead of M/S'],
      },
      {
        id: 'missing_half',
        label: ['در فرمول تنش خمشی باید ضریب ۱/۲ ضرب شود', 'Bending stress needs a factor of 1/2'],
      },
    ],
    correctCauseId: 'unit_factor_10e6',
    lineWrongFeedback: [
      'خطی که انتخاب کردی منبع اصلی خطا نیست؛ خط ۲ را که تبدیل واحد kN·m به N·mm را انجام داده دوباره بررسی کن.',
      'That line is not where the mistake originated — recheck line 2 where kN·m is converted to N·mm.',
    ],
    causeWrongFeedback: [
      'خط درست را پیدا کردی! اما علتش فرمول نیست؛ به توان ۱۰ در تبدیل هم‌زمان kN→N و m→mm دقت کن.',
      'Right line, wrong reason! Check the power of 10 when converting both kN→N and m→mm.',
    ],
    solutionSummary: [
      'خط ۲ اشتباه است: 12 kN·m = 12 × 10⁶ N·mm، بنابراین σ_max = (12 × 10⁶) / (200 × 10³) = 60 MPa.',
      'Line 2 is wrong: 12 kN·m = 12 × 10⁶ N·mm, yielding σ_max = (12 × 10⁶) / (200 × 10³) = 60 MPa.',
    ],
  },
  {
    id: 'ex_deflection_prediction',
    archetype: 'deflection_prediction',
    archetypeLabel: ['پیش‌بینی تغییر شکل', 'Deflection Prediction'],
    linkedItem: { id: 'f2_det_beams_nvm', slot: 0 },
    facultyId: 'fac02',
    lessonPath: '/faculty/fac02?lesson=f2_det_beams_nvm',
    title: [
      'پیش‌بینی منحنی تغییر شکل و تار کششی تیر طره (کنسول)',
      'Predict Elastic Deflection Curve & Tension Fiber of a Cantilever',
    ],
    objective: [
      'شکل کیفی تغییر شکل تیر طره زیر بار رو به پایین را پیش‌بینی کنی و محل قرارگیری آرماتور اصلی (تار کششی) را درست تشخیص دهی.',
      'Predict the qualitative deflected shape of a cantilever under a downward tip load and identify which fiber is in tension.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'محور افقی از انتهای گیردار به سمت راست و جابه‌جایی قائم رو به بالا مثبت است. تغییرشکل‌ها کوچک فرض می‌شوند.',
      'Measure x to the right from the fixed end and take upward displacement as positive. Assume small deflections.',
    ],
    expectedUnitLabel: ['پاسخ کیفی شامل شکل منحنی و محل تار کششی', 'Qualitative response with curve shape and tension fiber'],
    evaluationMethod: [
      'ارزیابی هم‌زمان شرایط مرزی منحنی ارتجاعی و تشخیص تار کششی.',
      'Combined check of elastic curve boundary conditions and tension-fiber placement.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'در تکیه‌گاه گیردار، تیر با شیب افقی (صفر) خارج می‌شود و به تدریج رو به پایین خم می‌شود.',
        'At the fixed wall, the beam leaves horizontally (zero slope) and bends downward smoothly.',
      ],
      [
        'وقتی تیر کنسول رو به پایین خم می‌شود، تار بالایی کش می‌آید (کشش) و تار پایینی جمع می‌شود (فشار).',
        'As a cantilever bends downward, the top fiber stretches (tension) and the bottom fiber shortens (compression).',
      ],
    ],
    dragFreeNote: [
      'شکل منحنی درست و سپس تار کششی (بالا یا پایین) را با کلیک یا صفحه‌کلید انتخاب کن.',
      'Select the deflected shape and tension fiber via click or keyboard.',
    ],
    scenario: [
      'تیر طره (کنسول) سمت چپ گیردار است و در نوک آزاد سمت راست بار متمرکز قائم رو به پایین $P$ دارد. ۱) منحنی تغییر شکل درست کدام است؟ ۲) کدام تار تحت کشش قرار می‌گیرد؟',
      'A cantilever beam is fixed at the left end with a downward tip load $P$ at the free right end. 1) Which elastic curve is correct? 2) Which fiber is in tension?',
    ],
    beamType: 'cantilever_tip_down',
    options: [
      {
        id: 'cant_down_zero_slope',
        curveKind: 'cantilever_down_convex',
        label: ['مماس افقی در گیردار و خیز رو به پایین با افزایش قدر مطلق شیب', 'Leaves fixed wall horizontally and curves downward (hogging)'],
        tensionFiber: 'top',
      },
      {
        id: 'sag_both_ends',
        curveKind: 'simply_supported_sag',
        label: ['شکم‌دادن در وسط با شیب غیرصفر در تکیه‌گاه چپ', 'Midspan sag with nonzero slope at the left support'],
        tensionFiber: 'bottom',
      },
      {
        id: 's_curve',
        curveKind: 's_curve_inflection',
        label: ['منحنی S شکل با نقطهٔ عطف در وسط دهانه', 'S-shaped curve with an inflection point at midspan'],
        tensionFiber: 'top',
      },
    ],
    correctOptionId: 'cant_down_zero_slope',
    correctTensionFiber: 'top',
    wrongCurveFeedback: {
      sag_both_ends: [
        'در تکیه‌گاه گیردار شیب باید صفر باشد (خط مماس افقی) و انتهای راست آزاد است؛ این شکل مربوط به تیر ساده است.',
        'A fixed end enforces zero slope and the right tip is free to drop — that curve belongs to a simply supported beam.',
      ],
      s_curve: [
        'برای بار نقطه‌ای در نوک آزاد کنسول، لنگر در کل طول منفی است و تغییر علامت نمی‌دهد، پس نقطهٔ عطف نداریم.',
        'Under a tip load, moment stays negative along the entire cantilever — there is no inflection point.',
      ],
    },
    wrongFiberFeedback: [
      'در تیر طره زیر بار رو به پایین، لنگر منفی است و **تار بالایی** کشیده می‌شود (به همین دلیل آرماتور اصلی بالکن در بالا قرار می‌گیرد!).',
      'Under downward load on a cantilever, bending is negative (hogging), putting the **top fiber** in tension — that is why cantilever main rebar goes on top!',
    ],
    solutionSummary: [
      'در کنسول گیردار، منحنی با شیب صفر خارج شده و رو به پایین خم می‌شود؛ لنگر منفی بوده و تار بالایی در کشش است.',
      'The cantilever leaves the fixed support with zero slope and curves downward; hogging moment puts the top fiber in tension.',
    ],
  },
  {
    id: 'ex_audio_transcript',
    archetype: 'audio_with_transcript',
    archetypeLabel: ['تمرین شنیداری با متن', 'Audio & Transcript Drill'],
    linkedItem: { id: 'materials', slot: 0 },
    facultyId: 'fac13',
    lessonPath: '/faculty/fac13',
    title: [
      'گزارش صوتی کارگاه بتن (به همراه متن دوزبانه)',
      'Site Concrete Briefing: Audio Listening with Transcript',
    ],
    objective: [
      'گزارش کوتاه انگلیسی کارگاه دربارهٔ عمل‌آوری بتن و نسبت آب به سیمان را بشنوی (یا متن کامل را بخوانی) و تصمیم فنی درست را استخراج کنی.',
      'Listen to a short field concrete briefing (with full accessible bilingual transcript) and identify the key engineering requirement.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'عمل‌آوری مرطوب (Moist Curing) و کنترل نسبت آب به سیمان (w/c) عامل اصلی مقاومت و دوام بتن است.',
      'Moist curing and controlling water–cement ratio (w/c) govern concrete strength and durability.',
    ],
    expectedUnitLabel: ['نسبت بی‌بُعد w/c و زمان به روز (days)', 'Dimensionless w/c ratio & time in days'],
    evaluationMethod: [
      'ارزیابی درک شنیداری/متنی فنی با قابلیت پخش صوتی Web Speech و متن هم‌زمان برای دسترسی‌پذیری کامل.',
      'Technical comprehension check with browser Web Speech playback plus full bilingual transcript.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'در متن به دلیل ممنوعیت افزودن آب اضافی در محل کارگاه و حداقل مدت عمل‌آوری مرطوب دقت کن.',
        'Notice why adding extra water on site is prohibited and the minimum moist-curing duration mentioned.',
      ],
      [
        'افزودن آب به تراک میکسر نسبت w/c را بالا برده و مقاومت فشاری و دوام بتن را به‌شدت کاهش می‌دهد.',
        'Adding water at the truck raises the w/c ratio, lowering compressive strength and durability.',
      ],
    ],
    dragFreeNote: [
      'پخش صوتی اختیاری است؛ متن کامل انگلیسی و ترجمهٔ فارسی همیشه برای مطالعه و صفحه‌کلید در دسترس است.',
      'Audio playback is optional; full English and Persian transcripts are always accessible.',
    ],
    audioLang: 'en-US',
    audioTextEn:
      'Site concrete briefing: The ready-mix truck arrived with a slump of 90 millimetres and a water-to-cement ratio of 0.45. Do not add extra water on site, because raising the water-to-cement ratio reduces compressive strength and increases shrinkage cracking. Begin moist curing immediately after finishing and maintain it for at least 7 days.',
    transcriptEn:
      '“Site concrete briefing: The ready-mix truck arrived with a slump of 90 mm and a water-to-cement ratio of 0.45. Do not add extra water on site, because raising the water-to-cement ratio reduces compressive strength and increases shrinkage cracking. Begin moist curing immediately after finishing and maintain it for at least 7 days.”',
    transcriptFa:
      '«گزارش کارگاه بتن: تراک میکسر با اسلامپ ۹۰ میلی‌متر و نسبت آب به سیمان ۰٫۴۵ رسید. در کارگاه آب اضافه نکنید، زیرا افزایش نسبت آب به سیمان مقاومت فشاری را کم و ترک‌خوردگی جمع‌شدگی را زیاد می‌کند. بلافاصله پس از پرداخت سطح، عمل‌آوری مرطوب را شروع کرده و حداقل ۷ روز ادامه دهید.»',
    question: [
      'بر اساس گزارش کارگاه، چرا افزودن آب اضافی به تراک میکسر ممنوع اعلام شده است؟',
      'According to the site briefing, why is adding extra water to the ready-mix truck prohibited?',
    ],
    options: [
      {
        id: 'raises_wc',
        label: ['چون نسبت آب به سیمان (w/c) را بالا می‌برد، مقاومت فشاری را کم و ترک جمع‌شدگی را زیاد می‌کند', 'Because it raises the w/c ratio, reducing compressive strength and increasing shrinkage cracking'],
        feedback: ['دقیقاً درست است! کنترل w/c کلید اصلی مقاومت و دوام بتن است.', 'Spot on! Controlling w/c is essential for strength and durability.'],
      },
      {
        id: 'reduces_slump',
        label: ['چون اسلامپ را کم می‌کند و بتن سفت می‌شود', 'Because it lowers slump and makes concrete stiff'],
        feedback: ['برعکس! آب اضافی اسلامپ را زیاد (روان‌تر) می‌کند اما به بهای افت شدید مقاومت و دوام.', 'The opposite happens: extra water increases slump at the cost of strength and durability.'],
      },
      {
        id: 'replaces_curing',
        label: ['چون دیگر نیازی به عمل‌آوری ۷ روزه نخواهد بود', 'Because it eliminates the need for 7-day moist curing'],
        feedback: ['عمل‌آوری مرطوب برای تکمیل هیدراتاسیون سطحی ضروری است و با افزودن آب به مخلوط جایگزین نمی‌شود.', 'Moist curing prevents surface moisture loss during hydration and can never be replaced by adding mix water.'],
      },
    ],
    correctOptionId: 'raises_wc',
    solutionSummary: [
      'افزودن آب در پای کار نسبت w/c را افزایش می‌دهد، تخلخل مویینه را زیاد می‌کند و مقاومت فشاری و دوام بتن را کاهش می‌دهد. برای افزایش روانی مجاز باید از فوق‌روان‌کننده استفاده کرد.',
      'Adding site water raises w/c, increases capillary porosity, and reduces strength/durability; use approved superplasticizers if higher workability is needed.',
    ],
  },
  {
    id: 'ex_execution_decision',
    archetype: 'execution_decision',
    archetypeLabel: ['تصمیم اجرایی کارگاه', 'Field Execution Decision'],
    linkedItem: { id: 'f10_qc', slot: 0 },
    facultyId: 'fac10',
    lessonPath: '/faculty/fac10?lesson=f10_qc',
    title: [
      'تصمیم مهندس ناظر هنگام بتن‌ریزی دال در هوای گرم و بادخیز',
      'Field Engineer Decision: Slab Concreting in Hot, Windy Weather',
    ],
    objective: [
      'در شرایط واقعی کارگاه (دمای ۳۸ درجه و باد خشک) اقدام اجرایی ایمن و مطابق آیین‌نامه (مبحث نهم / ACI 305) را انتخاب کنی.',
      'Choose the code-compliant field action (ACI 305 / National Building Code Part 9) for slab placement in 38°C dry, windy weather.',
    ],
    estimatedMinutes: 3,
    signConvention: [
      'آیین‌نامه بتن‌ریزی در هوای گرم (ACI 305 / مبحث ۹): کنترل نرخ تبخیر و دمای بتن تازه زیر ۳۲°C.',
      'Hot-weather concreting (ACI 305): control evaporation rate and fresh concrete temperature below 32°C.',
    ],
    expectedUnitLabel: ['دما: °C · نرخ تبخیر: kg/m²/h', 'Temperature: °C · Evaporation: kg/m²/h'],
    evaluationMethod: [
      'ارزیابی سناریوی تصمیم‌گیری کارگاهی با توضیح پیامد فنی هر گزینه.',
      'Scenario-based site decision evaluation with engineering consequences per choice.',
    ],
    tolerance: { abs: 0, rel: 0 },
    hints: [
      [
        'در دمای ۳۸°C و باد خشک، آب سطحی بتن خیلی سریع‌تر از آب‌انداختن (Bleeding) تبخیر می‌شود و ترک‌های جمع‌شدگی پلاستیک ایجاد می‌کند.',
        'At 38°C with dry wind, surface evaporation exceeds bleeding rate, causing severe plastic shrinkage cracking.',
      ],
      [
        'مهندس مجری باید زمان بتن‌ریزی را به ساعات خنک‌تر منتقل کند، دمای مصالح/آب را خنک کند، بادشکن بگذارد و بلافاصله کیورینگ مرطوب را آغاز کند.',
        'Shift placement to cooler hours, cool mix water/aggregates, erect windbreaks/sunshades, and start fogging/moist curing immediately.',
      ],
    ],
    dragFreeNote: [
      'بهترین اقدام مهندسی را با کلیک یا صفحه‌کلید انتخاب کن تا پیامد اجرایی هر تصمیم را ببینی.',
      'Choose the safest field decision via click or keyboard to review engineering consequences.',
    ],
    siteScenario: [
      'ساعت ۱۳ ظهر تیرماه است؛ دمای محیط $38^\\circ\\text{C}$، رطوبت نسبی ۲۰٪ و باد گرم می‌وزد. پیمانکار می‌خواهد همین الان دال سقف ۳۰۰ مترمربعی را بدون بادشکن و با افزودن آب به میکسر بتن‌ریزی کند. تصمیم درست تو به‌عنوان مهندس اجرا/ناظر چیست؟',
      'It is 1:00 PM in midsummer: ambient temperature is $38^\\circ\\text{C}$, relative humidity 20%, with hot wind. The contractor wants to pour a 300 m² slab right now without windbreaks and by adding extra water to the truck. What is your engineering decision?',
    ],
    codeReference: [
      'مرجع: مبحث نهم مقررات ملی ساختمان (بخش بتن‌ریزی در هوای گرم) و ACI 305R',
      'Reference: National Building Code Part 9 (Hot-Weather Concreting) & ACI 305R',
    ],
    options: [
      {
        id: 'shift_cool_cure',
        label: [
          'توقف بتن‌ریزی ظهر، انتقال به ساعات خنک‌تر (بامداد/غروب)، خنک‌کردن آب/مصالح، نصب بادشکن و آغاز فوری مهپاشی و عمل‌آوری مرطوب',
          'Defer midday pour to cooler hours, cool mix water/aggregates, install windbreaks, and start immediate fogging & moist curing',
        ],
        consequence: [
          'تصمیم ایمن و آیین‌نامه‌ای! از گیرش کاذب، افت اسلامپ سریع و ترک‌های جمع‌شدگی پلاستیک جلوگیری می‌کند و مقاومت طراحی حفظ می‌شود.',
          'Code-compliant & safe! Prevents flash set, rapid slump loss, and plastic shrinkage cracks while preserving design strength.',
        ],
      },
      {
        id: 'add_water_continue',
        label: [
          'اجازهٔ ادامهٔ بتن‌ریزی در ظهر به شرط افزودن آب بیشتر به میکسر برای جبران تبخیر',
          'Allow the midday pour if extra water is added to the truck to compensate for evaporation',
        ],
        consequence: [
          'خطای بحرانی اجرایی! افزایش نسبت w/c مقاومت فشاری دال را به‌شدت کاهش می‌دهد و هم‌زمان جمع‌شدگی و ترک‌خوردگی سطحی را تشدید می‌کند.',
          'Critical field error! Extra water spikes the w/c ratio, severely lowering slab strength and worsening shrinkage cracking.',
        ],
      },
      {
        id: 'pour_cure_tomorrow',
        label: [
          'بتن‌ریزی سریع در ظهر و شروع آب‌پاشی از فردا صبح پس از سفت‌شدن کامل بتن',
          'Pour quickly at noon and begin water curing tomorrow morning after final set',
        ],
        consequence: [
          'بسیار دیر است! ترک‌های جمع‌شدگی پلاستیک در همان ۱ تا ۲ ساعت اول پس از ریختن بتن زیر باد گرم تشکیل می‌شوند و فردا قابل جبران نیستند.',
          'Too late! Plastic shrinkage cracks form within the first 1–2 hours under hot wind and cannot be healed the next day.',
        ],
      },
    ],
    correctOptionId: 'shift_cool_cure',
    solutionSummary: [
      'مطابق ACI 305 و مبحث نهم، در هوای گرم و بادخیز باید دمای بتن تازه کنترل شود، بتن‌ریزی به ساعات خنک‌تر منتقل شود، از افزودن آب در کارگاه خودداری شده و مهپاشی/عمل‌آوری مرطوب بلافاصله پس از پرداخت شروع شود.',
      'Per ACI 305, control fresh concrete temperature, shift pours to cooler hours, forbid extra site water, and start fogging/moist curing immediately after finishing.',
    ],
  },
];

export const INTERACTIVE_EXERCISE_MAP: Readonly<Record<string, InteractiveExerciseSpec>> = Object.fromEntries(
  INTERACTIVE_EXERCISES.map((ex) => [ex.id, ex])
);
