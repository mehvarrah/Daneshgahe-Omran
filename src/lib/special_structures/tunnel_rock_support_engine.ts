/**
 * Pure SI Rock Tunnel Q-System & Liner Mechanics Engine (Faculty 11 · Phase 3 · CE-993)
 *
 * Mirrors `calcSpecialStructuresLab('tunnel_rock_support', ...)` in
 * `src/lib/civil_calculators/special_structures_calculator.ts` while providing:
 * - Full-precision Barton Q-System classification & single-parameter sensitivity analysis
 * - Explicit decomposition of Jn^(5/6) and Jr^(-4/3) double-leverage on P_roof
 * - Qualitative educational Ground–Support Interaction (NATM) stage model
 * - Clear empirical scope boundaries (rock masses only; symmetric hoop stress only)
 *
 * Pure DOM-free module (`src/lib/` layer boundary).
 */

import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

export type BartonQParamKey = 'RQD_pct' | 'Jn' | 'Jr' | 'Ja' | 'Jw' | 'SRF';

export interface TunnelQInput {
  RQD_pct: number;
  Jn: number;
  Jr: number;
  Ja: number;
  Jw: number;
  SRF: number;
  B_span_m: number;
  ESR: number;
  t_liner_mm: number;
  fc_liner_MPa: number;
}

export interface TunnelQResult {
  valid: boolean;
  error?: string;
  Q: number;
  qClassFa: string;
  qClassEn: string;
  blockSizeRatio: number;
  jointShearRatio: number;
  activeStressRatio: number;
  De_m: number;
  pRoof_kgcm2: number;
  pRoof_kPa: number;
  T_hoop_kNm: number;
  sigmaLiner_MPa: number;
  FS_liner: number;
  supportGuidanceFa: string;
  supportGuidanceEn: string;
}

export interface TunnelQParamSpec {
  key: BartonQParamKey;
  symbol: string;
  unit: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  /** Exponent of this parameter inside P_roof = (2/3) * Jn^(1/2) / Jr * Q^(-1/3) */
  pRoofExponent: string;
  labelFa: string;
  labelEn: string;
  roleFa: string;
  roleEn: string;
  presets: readonly { value: number; fa: string; en: string }[];
}

export interface TunnelQSensitivityRow {
  paramKey: BartonQParamKey;
  baseVal: number;
  testVal: number;
  baseQ: number;
  testQ: number;
  qRatio: number;
  basePRoof_kPa: number;
  testPRoof_kPa: number;
  pRoofDeltaPct: number;
  baseTHoop_kNm: number;
  testTHoop_kNm: number;
  baseFS: number;
  testFS: number;
}

export interface TunnelExcavationStage {
  id: 'in_situ' | 'heading' | 'primary' | 'invert' | 'final_monitor';
  stepNum: number;
  titleFa: string;
  titleEn: string;
  summaryFa: string;
  summaryEn: string;
  /** Normalized conceptual relaxation coordinate (0..1) along educational GRC */
  grcPointX: number;
  /** Normalized conceptual radial pressure (0..1) along educational GRC */
  grcPointY: number;
  supportNoteFa: string;
  supportNoteEn: string;
}

export const DEFAULT_TUNNEL_10_5M: TunnelQInput = {
  RQD_pct: 72,
  Jn: 9,
  Jr: 2.0,
  Ja: 2.0,
  Jw: 0.66,
  SRF: 2.5,
  B_span_m: 10.5,
  ESR: 1.0,
  t_liner_mm: 250,
  fc_liner_MPa: 30,
};

export const BARTON_Q_PARAM_SPECS: readonly TunnelQParamSpec[] = [
  {
    key: 'RQD_pct',
    symbol: 'RQD',
    unit: '%',
    defaultValue: 72,
    min: 10,
    max: 100,
    step: 2,
    pRoofExponent: 'RQD^(-1/3)',
    labelFa: 'شاخص کیفیت مغزه سنگ',
    labelEn: 'Rock Quality Designation',
    roleFa: 'بخش صورت نسبت اندازهٔ بلوک (RQD/Jn). کاهش RQD بلوک‌ها را ریزتر می‌کند و Q را خطی کاهش و فشار سقف را با توان ۱/۳- افزایش می‌دهد.',
    roleEn: 'Numerator of block-size ratio (RQD/Jn). Lower RQD means more fractured core, reducing Q linearly and raising P_roof as RQD^(-1/3).',
    presets: [
      { value: 90, fa: '۹۰٪ (بسیار سالم)', en: '90% (Very good)' },
      { value: 72, fa: '۷۲٪ (مبنای درس)', en: '72% (Baseline)' },
      { value: 35, fa: '۳۵٪ (بسیار خردشده)', en: '35% (Heavily fractured)' },
    ],
  },
  {
    key: 'Jn',
    symbol: 'J_n',
    unit: '—',
    defaultValue: 9,
    min: 1,
    max: 20,
    step: 1,
    pRoofExponent: 'J_n^(+5/6)',
    labelFa: 'ضریب تعداد دسته‌درزه‌ها',
    labelEn: 'Joint Set Number',
    roleFa: 'هم در مخرج Q و هم به‌صورت √Jn در صورت رابطهٔ P_roof ظاهر می‌شود؛ بنابراین افزایش Jn فشار سقف را با توان قوی‌تر 5/6 بالا می‌برد!',
    roleEn: 'Appears BOTH in Q denominator AND as √Jn in P_roof numerator, giving strong leverage P_roof ∝ Jn^(+5/6).',
    presets: [
      { value: 4, fa: '۴ (دو دسته‌درزه)', en: '4 (Two joint sets)' },
      { value: 9, fa: '۹ (سه دسته‌درزه · مبنا)', en: '9 (Three sets · Base)' },
      { value: 15, fa: '۱۵ (چهار دسته / خردشده)', en: '15 (Four+ / crushed)' },
    ],
  },
  {
    key: 'Jr',
    symbol: 'J_r',
    unit: '—',
    defaultValue: 2.0,
    min: 0.5,
    max: 4.0,
    step: 0.5,
    pRoofExponent: 'J_r^(-4/3)',
    labelFa: 'ضریب زبری سطوح درزه',
    labelEn: 'Joint Roughness Number',
    roleFa: 'هم در صورت Q و هم در مخرج P_roof ظاهر می‌شود؛ صاف و صیقلی شدن درزه (Jr = 1.0) مقاومت برشی قوس سنگ را به‌شدت افت می‌دهد (توان 4/3-).',
    roleEn: 'Appears BOTH in Q numerator AND P_roof denominator; smooth/slickensided joints (Jr = 1.0) raise support pressure steeply as Jr^(-4/3).',
    presets: [
      { value: 3.0, fa: '۳.۰ (زبر و موج‌دار)', en: '3.0 (Rough undulating)' },
      { value: 2.0, fa: '۲.۰ (صاف موج‌دار · مبنا)', en: '2.0 (Smooth undulating)' },
      { value: 1.0, fa: '۱.۰ (صاف و مسطح)', en: '1.0 (Smooth planar)' },
    ],
  },
  {
    key: 'Ja',
    symbol: 'J_a',
    unit: '—',
    defaultValue: 2.0,
    min: 0.75,
    max: 12.0,
    step: 0.5,
    pRoofExponent: 'J_a^(+1/3)',
    labelFa: 'ضریب هوازدگی و پرشدگی درزه',
    labelEn: 'Joint Alteration Number',
    roleFa: 'وجود پرشدگی رسی نرم در درزه‌ها (افزایش Ja) اصطکاک بین بلوک‌ها را کم کرده، Q را معکوساً کاهش و P_roof را با توان +1/3 افزایش می‌دهد.',
    roleEn: 'Clay fillings or weathered joint walls raise Ja, reducing inter-block friction (Q ∝ 1/Ja) and increasing P_roof as Ja^(+1/3).',
    presets: [
      { value: 1.0, fa: '۱.۰ (دیواره سالم)', en: '1.0 (Unaltered walls)' },
      { value: 2.0, fa: '۲.۰ (کمی هوازده · مبنا)', en: '2.0 (Slightly altered)' },
      { value: 6.0, fa: '۶.۰ (پرشدگی رسی نرم)', en: '6.0 (Soft clay filling)' },
    ],
  },
  {
    key: 'Jw',
    symbol: 'J_w',
    unit: '—',
    defaultValue: 0.66,
    min: 0.1,
    max: 1.0,
    step: 0.02,
    pRoofExponent: 'J_w^(-1/3)',
    labelFa: 'ضریب کاهش آب زیرزمینی',
    labelEn: 'Joint Water Reduction Factor',
    roleFa: 'فشار آب درزه‌ها تنش مؤثر عمود بر سطح درزه را می‌کاهد و پرشدگی‌ها را می‌شوید. نصف شدن Jw (مثلاً از 0.66 به 0.33) شاخص Q را نصف می‌کند.',
    roleEn: 'Water pressure lowers effective normal stress across joints and washes out fillings. Halving Jw (0.66 → 0.33) halves Q.',
    presets: [
      { value: 1.0, fa: '۱.۰ (حفاری خشک)', en: '1.0 (Dry excavation)' },
      { value: 0.66, fa: '۰.۶۶ (جریان متوسط · مبنا)', en: '0.66 (Medium inflow)' },
      { value: 0.33, fa: '۰.۳۳ (جریان شدید آب)', en: '0.33 (High inflow)' },
    ],
  },
  {
    key: 'SRF',
    symbol: 'SRF',
    unit: '—',
    defaultValue: 2.5,
    min: 0.5,
    max: 20.0,
    step: 0.5,
    pRoofExponent: 'SRF^(+1/3)',
    labelFa: 'ضریب کاهش تنش برجا و زون ضعف',
    labelEn: 'Stress Reduction Factor',
    roleFa: 'اثر زون‌های گسلی، فشارش سنگ (Squeezing) در عمق زیاد یا انفجار سنگی را وارد می‌کند. دو برابر شدن SRF شاخص Q را نصف می‌کند.',
    roleEn: 'Captures shear/fault zones, high-overburden squeezing, or rockburst potential. Doubling SRF halves Q.',
    presets: [
      { value: 1.0, fa: '۱.۰ (تنش متوسط و سالم)', en: '1.0 (Medium stress)' },
      { value: 2.5, fa: '۲.۵ (زون ضعف تکی · مبنا)', en: '2.5 (Single weakness)' },
      { value: 5.0, fa: '۵.۰ (فشارش / گسل فعال)', en: '5.0 (Fault / squeezing)' },
    ],
  },
];

export const TUNNEL_EXCAVATION_STAGES: readonly TunnelExcavationStage[] = [
  {
    id: 'in_situ',
    stepNum: 1,
    titleFa: '۱. توده‌سنگ برجا پیش از حفاری',
    titleEn: '1. Undisturbed In-Situ Rock Mass',
    summaryFa:
      'پیش از رسیدن جبههٔ کار، سنگ در تعادل سه‌محوره زیر تنش قائم و افقی برجا (σ_v و σ_h) است و تغییرشکل شعاعی u_r = 0 دارد.',
    summaryEn:
      'Ahead of the tunnel face, the rock mass sits in triaxial equilibrium under in-situ vertical and horizontal stresses (σ_v, σ_h) with zero radial convergence.',
    grcPointX: 0.05,
    grcPointY: 0.92,
    supportNoteFa: 'هنوز حفاری باز نشده است؛ اطلاعات گمانه‌ها و نقشه‌برداری درزه‌ها (RQD، Jn، Jr، Ja، Jw، SRF) پایهٔ برآورد اولیه است.',
    supportNoteEn: 'No opening exists yet; borehole logs and joint mapping (RQD, Jn, Jr, Ja, Jw, SRF) set initial ground expectations.',
  },
  {
    id: 'heading',
    stepNum: 2,
    titleFa: '۲. حفاری سینهٔ کار (Top Heading) و قوس‌زنی سنگ',
    titleEn: '2. Top-Heading Excavation & Rock Arching',
    summaryFa:
      'با باز شدن بخش بالایی مقطع، تنش‌ها دور دهانه منحرف شده و «قوس فشاری طبیعی» در توده‌سنگ شکل می‌گیرد. مقداری همگرایی کنترل‌شده بار روی نگهداری را کم می‌کند.',
    summaryEn:
      'Opening the upper heading redirects stresses around the cavity, forming a natural compressive rock arch. Controlled radial relaxation sheds load off the future support.',
    grcPointX: 0.28,
    grcPointY: 0.44,
    supportNoteFa: 'در روش NATM، نگهداری نه بلافاصله با صلبیت کامل (خردشدن زیر بار برجا) و نه خیلی دیر (شروع ریزش گوه و سست‌شدگی) نصب می‌شود.',
    supportNoteEn: 'In NATM, support is neither locked in rigidly at u=0 (crushing under full in-situ stress) nor delayed until loosening/wedge fallout begins.',
  },
  {
    id: 'primary',
    stepNum: 3,
    titleFa: '۳. نصب نگهداری اولیه (شاتکریت، راک‌بولت، قاب مشبک)',
    titleEn: '3. Primary Support (Shotcrete, Rock Bolts & Lattice Girders)',
    summaryFa:
      'پاشش شاتکریت و نصب راک‌بولت‌های شعاعی، بلوک‌های درزه‌دار را به هم قفل کرده و توده‌سنگ را به بخشی از سازهٔ باربر تبدیل می‌کند تا منحنی نگهداری با منحنی زمین به تعادل برسد.',
    summaryEn:
      'Shotcrete seals joint blocks while radial rock bolts stitch fractured zones into a reinforced arch until the Support Characteristic Curve intersects the Ground Reaction Curve.',
    grcPointX: 0.46,
    grcPointY: 0.24,
    supportNoteFa: 'هدف اصلی نگهداری اولیه حفظ محصورشدگی (Confinement) توده‌سنگ و جلوگیری از ریزش موضعی گوه‌هاست.',
    supportNoteEn: 'Primary support preserves ground confinement and prevents progressive wedge unraveling.',
  },
  {
    id: 'invert',
    stepNum: 4,
    titleFa: '۴. حفاری پله (Bench) و بستن کف (Invert Closure)',
    titleEn: '4. Bench Excavation & Invert Ring Closure',
    summaryFa:
      'بخش پایینی مقطع حفر شده و قوس کف (Invert) بسته می‌شود تا حلقهٔ کامل فشاری شکل بگیرد و پایه‌های قوس دچار نشست یا همگرایی جانبی نشوند.',
    summaryEn:
      'The lower bench is excavated and the invert arch is closed promptly to complete the compression ring and restrain footing convergence.',
    grcPointX: 0.56,
    grcPointY: 0.19,
    supportNoteFa: 'در سنگ‌های فشاری (SRF بالا)، تأخیر در بستن قوس کف یکی از علل اصلی ترک‌خوردگی شاتکریت تاج است.',
    supportNoteEn: 'In squeezing ground (high SRF), delaying invert closure causes severe crown shotcrete cracking.',
  },
  {
    id: 'final_monitor',
    stepNum: 5,
    titleFa: '۵. پایش تغییرشکل، آب‌بندی و پوشش نهایی بتنی',
    titleEn: '5. Convergence Monitoring, Waterproofing & Final Lining',
    summaryFa:
      'تا زمانی که نرخ همگرایی (میلی‌متر در روز) در ایستگاه‌های پایش به آستانهٔ پایداری نرسد، پوشش نهایی بتنی اجرا نمی‌شود. پس از تثبیت، لایهٔ آب‌بند و آستر نهایی اجرا می‌گردد.',
    summaryEn:
      'Optical convergence prisms and extensometers confirm deformation rate has stabilized before installing the waterproofing membrane and permanent cast-in-place lining.',
    grcPointX: 0.62,
    grcPointY: 0.18,
    supportNoteFa: 'ابزار دقیق (پین همگرایی، اکستنسومتر، پیزومتر) هستهٔ روش مشاهده‌ای NATM است و تصمیم افزایش یا کاهش نگهداری را مستند می‌کند.',
    supportNoteEn: 'Monitoring (convergence targets, extensometers, piezometers) drives the observational method and verifies long-term stability.',
  },
];

export function classifyBartonQ(Q: number): {
  classFa: string;
  classEn: string;
  guidanceFa: string;
  guidanceEn: string;
} {
  if (Q >= 40) {
    return {
      classFa: 'بسیار خوب تا عالی',
      classEn: 'Very Good to Extremely Good',
      guidanceFa: 'اغلب بدون نگهداری سیستماتیک یا فقط بولت موضعی برای گوه‌های منفرد (بررسی پایداری بلوک لازم است).',
      guidanceEn: 'Often unsupported or spot-bolted for isolated wedges (kinematic block check still required).',
    };
  }
  if (Q >= 10) {
    return {
      classFa: 'سنگ خوب',
      classEn: 'Good Rock',
      guidanceFa: 'راک‌بولت سیستماتیک با فاصلهٔ نسبتاً باز و لایهٔ نازک شاتکریت موضعی در تاج.',
      guidanceEn: 'Systematic bolting at wider spacing with light crown shotcrete where jointing demands.',
    };
  }
  if (Q >= 4) {
    return {
      classFa: 'سنگ متوسط',
      classEn: 'Fair Rock',
      guidanceFa: 'راک‌بولت سیستماتیک + شاتکریت الیافی در تاج و دیواره‌ها همراه با پایش همگرایی.',
      guidanceEn: 'Systematic rock bolts plus fiber-reinforced shotcrete in crown/walls with convergence monitoring.',
    };
  }
  if (Q >= 1) {
    return {
      classFa: 'سنگ ضعیف',
      classEn: 'Poor Rock',
      guidanceFa: 'راک‌بولت متراکم + شاتکریت الیافی ضخیم‌تر + گام پیشروی کوتاه‌تر و پایش مستمر.',
      guidanceEn: 'Closer rock bolts + thicker fiber-reinforced shotcrete + shorter advance rounds and continuous monitoring.',
    };
  }
  return {
    classFa: 'بسیار ضعیف تا بحرانی',
    classEn: 'Very / Extremely Poor Rock',
    guidanceFa: 'نگهداری فوری سنگین: شاتکریت الیافی، قاب فولادی مشبک، بولت سیستماتیک، پیش‌نگهداری (Forepoling) و بستن سریع کف.',
    guidanceEn: 'Immediate heavy primary support: fiber shotcrete, lattice girders, dense bolting, forepoling, and rapid invert closure.',
  };
}

/**
 * Pure SI Barton Q-System & circular hoop liner evaluation.
 * Uses exact `98.0665` conversion matching `calcSpecialStructuresLab('tunnel_rock_support', ...)`.
 */
export function evaluateTunnelRockSupport(input: TunnelQInput): TunnelQResult {
  const { RQD_pct, Jn, Jr, Ja, Jw, SRF, B_span_m, ESR, t_liner_mm, fc_liner_MPa } = input;
  const vals = [RQD_pct, Jn, Jr, Ja, Jw, SRF, B_span_m, ESR, t_liner_mm, fc_liner_MPa];
  if (
    vals.some((v) => !Number.isFinite(v) || v <= 0) ||
    RQD_pct > 100
  ) {
    return {
      valid: false,
      error: 'All Q-system inputs must be positive finite numbers with 0 < RQD <= 100.',
      Q: 0,
      qClassFa: 'نامعتبر',
      qClassEn: 'Invalid',
      blockSizeRatio: 0,
      jointShearRatio: 0,
      activeStressRatio: 0,
      De_m: 0,
      pRoof_kgcm2: 0,
      pRoof_kPa: 0,
      T_hoop_kNm: 0,
      sigmaLiner_MPa: 0,
      FS_liner: 0,
      supportGuidanceFa: '',
      supportGuidanceEn: '',
    };
  }

  const blockSizeRatio = RQD_pct / Jn;
  const jointShearRatio = Jr / Ja;
  const activeStressRatio = Jw / SRF;
  const Q = blockSizeRatio * jointShearRatio * activeStressRatio;
  const De_m = B_span_m / ESR;
  const pRoof_kgcm2 = (2 * Math.sqrt(Jn) * Math.pow(Q, -1 / 3)) / (3 * Jr);
  const pRoof_kPa = pRoof_kgcm2 * 98.0665;
  const T_hoop_kNm = pRoof_kPa * (B_span_m / 2);
  const tLinerM = t_liner_mm / 1000;
  const sigmaLiner_MPa = T_hoop_kNm / (1000 * tLinerM);
  const FS_liner = (0.85 * fc_liner_MPa) / sigmaLiner_MPa;

  const cls = classifyBartonQ(Q);
  return {
    valid: true,
    Q,
    qClassFa: cls.classFa,
    qClassEn: cls.classEn,
    blockSizeRatio,
    jointShearRatio,
    activeStressRatio,
    De_m,
    pRoof_kgcm2,
    pRoof_kPa,
    T_hoop_kNm,
    sigmaLiner_MPa,
    FS_liner,
    supportGuidanceFa: cls.guidanceFa,
    supportGuidanceEn: cls.guidanceEn,
  };
}

/**
 * Evaluates changing ONE Barton Q parameter at a time by running the actual
 * `calcSpecialStructuresLab('tunnel_rock_support', ...)` calculator engine so
 * students observe live 1-to-1 parity with Tool #28.
 */
export function evaluateSingleQParamSensitivity(
  paramKey: BartonQParamKey,
  testValue: number,
  base: TunnelQInput = DEFAULT_TUNNEL_10_5M
): TunnelQSensitivityRow {
  const baseCalc = calcSpecialStructuresLab('tunnel_rock_support', { ...base });
  const testInput: TunnelQInput = { ...base, [paramKey]: testValue };
  const testCalc = calcSpecialStructuresLab('tunnel_rock_support', { ...testInput });

  const pick = (res: ReturnType<typeof calcSpecialStructuresLab>, id: string) =>
    res.results.find((r) => r.id === id)?.value ?? 0;

  const baseQ = pick(baseCalc, 'q_val');
  const testQ = pick(testCalc, 'q_val');
  const basePRoof_kPa = pick(baseCalc, 'p_roof');
  const testPRoof_kPa = pick(testCalc, 'p_roof');
  const baseTHoop_kNm = pick(baseCalc, 't_hoop');
  const testTHoop_kNm = pick(testCalc, 't_hoop');
  const baseFS = pick(baseCalc, 'fs_l');
  const testFS = pick(testCalc, 'fs_l');

  return {
    paramKey,
    baseVal: base[paramKey],
    testVal: testValue,
    baseQ,
    testQ,
    qRatio: baseQ > 0 ? testQ / baseQ : 0,
    basePRoof_kPa,
    testPRoof_kPa,
    pRoofDeltaPct: basePRoof_kPa > 0 ? ((testPRoof_kPa - basePRoof_kPa) / basePRoof_kPa) * 100 : 0,
    baseTHoop_kNm,
    testTHoop_kNm,
    baseFS,
    testFS,
  };
}
