/**
 * Pure SI Overhead Crane Runway Girder Engine (2 Moving Wheels)
 * Used by Faculty 11 (CE-995 — Industrial Structures & Crane Runway Girders).
 *
 * Computes exact simple-span reactions, shear, bending moment, Barré critical wheel
 * position, vertical impact (+25%), lateral trolley surge (top-flange weak-axis),
 * longitudinal braking, unfactored cyclic fatigue stress range (Δσ), and unfactored
 * static serviceability deflection (δ_service vs L/600 & L/800).
 */

export interface CraneRunwayInput {
  /** Runway girder simple span L (m) */
  span_m: number;
  /** Center-to-center crane bridge wheelbase a (m) */
  wheelbase_m: number;
  /** Unfactored static vertical load per wheel P_w (kN) */
  wheelLoadStatic_kN: number;
  /** Vertical dynamic impact factor (%) — e.g. 25% for electric cab/pendant crane */
  impactPct: number;
  /** Unfactored lateral trolley surge per wheel on top flange (kN) */
  lateralForcePerWheel_kN: number;
  /** Longitudinal crane braking percentage of total static wheels (%) — typically 10% */
  brakingPct: number;
  /** Girder + rail self-weight w_self (kN/m) */
  selfWeight_kNm: number;
  /** Strong-axis moment of inertia Ix (10^6 mm^4 = cm^4 * 100; entered in mm^4 * 1e-9 -> GN·mm^4? No, use 1e9 mm^4) */
  Ix_1e9mm4: number;
  /** Bottom-flange strong-axis section modulus Sx_bot (10^6 mm^3) */
  SxBot_1e6mm3: number;
  /** Top-flange + channel cap strong-axis section modulus Sx_top (10^6 mm^3) */
  SxTop_1e6mm3: number;
  /** Top-flange + channel cap weak-axis section modulus Sy_top (10^6 mm^3) */
  SyTop_1e6mm3: number;
  /** Steel Young's modulus E (MPa) */
  E_MPa: number;
}

export interface CraneWheelPositionResult {
  /** Position of leading/left wheel x1 from left support A (m), with wheel 2 at x2 = x1 + a */
  x1_m: number;
  x2_m: number;
  /** Unfactored static reactions at supports A and B (kN) */
  RA_static_kN: number;
  RB_static_kN: number;
  /** Maximum shear magnitude at this position (unfactored static, kN) */
  V_max_static_kN: number;
  /** Bending moment under wheel 1 and wheel 2 (unfactored static, kN·m) */
  M_underWheel1_kNm: number;
  M_underWheel2_kNm: number;
  /** Peak bending moment along span at this wheel position (unfactored static, kN·m) */
  M_peakAtPos_static_kNm: number;
  /** Exact midspan deflection under unfactored static wheels at this position (mm) */
  deltaMid_static_mm: number;
  /** Sampled bending moment curve (unfactored static) for SVG plotting */
  momentCurve: { x_m: number; M_kNm: number }[];
}

export interface CraneRunwayDesignEnvelope {
  input: CraneRunwayInput;
  /** Critical x1 for maximum support shear (x1 = 0, wheel 2 at a) */
  x1CritShear_m: number;
  Vmax_static_kN: number;
  Vmax_withImpact_kN: number;
  V_selfWeight_kN: number;
  /** Exact Barré critical x1 for maximum bending moment: x1* = L/2 − a/4 (when both wheels fit) */
  x1CritMoment_m: number;
  Mmax_static_kNm: number;
  Mmax_withImpact_kNm: number;
  /** Moment when wheels are naively centered symmetrically around midspan (x1 = L/2 − a/2) */
  M_symmetricMidspan_static_kNm: number;
  /** Lateral weak-axis moment on top flange + channel cap at critical moment position (kN·m) */
  My_topFlange_kNm: number;
  /** Longitudinal braking force along rail on this girder (kN) */
  F_braking_kN: number;
  /** Unfactored static bottom-flange cyclic fatigue stress range Δσ (MPa) — NO impact/load factor */
  fatigueStressRangeBot_MPa: number;
  /** Unfactored biaxial top-flange stress under vertical (with impact) + lateral surge (MPa) */
  topFlangeBiaxialServiceImp_MPa: number;
  /** Exact maximum static serviceability deflection at midspan (wheels symmetric at x1 = L/2 − a/2, NO impact) */
  deltaServiceMax_mm: number;
  /** Service deflection denominator L / δ (e.g. 658 for L/658) */
  serviceDeflectionInv: number;
  passesL600: boolean;
  passesL800: boolean;
}

export const DEFAULT_CRANE_GIRDER: CraneRunwayInput = {
  span_m: 12.0,
  wheelbase_m: 3.2,
  wheelLoadStatic_kN: 160,
  impactPct: 25,
  lateralForcePerWheel_kN: 12,
  brakingPct: 10,
  selfWeight_kNm: 2.8,
  Ix_1e9mm4: 2.85,
  SxBot_1e6mm3: 5.2,
  SxTop_1e6mm3: 6.1,
  SyTop_1e6mm3: 0.72,
  E_MPa: 200000,
};

/**
 * Midspan deflection (mm) of a simply supported beam (length L_m, EI_kNm2)
 * due to a single point load P_kN located at x_m in [0, L_m].
 */
export function singleLoadMidspanDeflection_mm(
  P_kN: number,
  x_m: number,
  L_m: number,
  EI_kNm2: number
): number {
  if (x_m <= 0 || x_m >= L_m) return 0;
  const c = Math.min(x_m, L_m - x_m);
  const delta_m = (P_kN * c * (3 * L_m * L_m - 4 * c * c)) / (48 * EI_kNm2);
  return delta_m * 1000;
}

export function evaluateCraneAtPosition(
  input: CraneRunwayInput,
  x1Raw_m: number
): CraneWheelPositionResult {
  const L = Math.max(3, input.span_m);
  const a = Math.min(L - 0.2, Math.max(0.4, input.wheelbase_m));
  const P = Math.max(1, input.wheelLoadStatic_kN);
  const x1 = Math.min(L - a, Math.max(0, x1Raw_m));
  const x2 = x1 + a;

  const RA = (P * (L - x1) + P * (L - x2)) / L;
  const RB = (P * x1 + P * x2) / L;

  const M1 = RA * x1;
  const M2 = RB * (L - x2);
  const Mpeak = Math.max(M1, M2);
  const Vmax = Math.max(RA, RB);

  // EI in kN·m²: E (MPa = kN/m² * 1e-3 -> E_kN/m² = E_MPa * 1000) * I (m^4 = Ix_1e9mm4 * 1e-3)
  // => EI_kNm2 = E_MPa * Ix_1e9mm4
  const EI_kNm2 = input.E_MPa * input.Ix_1e9mm4;
  const deltaMid_mm =
    singleLoadMidspanDeflection_mm(P, x1, L, EI_kNm2) +
    singleLoadMidspanDeflection_mm(P, x2, L, EI_kNm2);

  // Exact piecewise-linear bending moment curve (vertices at 0, x1, x2, L)
  const sampleXs = Array.from(
    new Set([0, x1, L / 2, x2, L].map((v) => Number(v.toFixed(4))))
  ).sort((u, v) => u - v);

  const momentCurve = sampleXs.map((x) => {
    let M = RA * x;
    if (x > x1) M -= P * (x - x1);
    if (x > x2) M -= P * (x - x2);
    return { x_m: x, M_kNm: Math.max(0, M) };
  });

  return {
    x1_m: x1,
    x2_m: x2,
    RA_static_kN: RA,
    RB_static_kN: RB,
    V_max_static_kN: Vmax,
    M_underWheel1_kNm: M1,
    M_underWheel2_kNm: M2,
    M_peakAtPos_static_kNm: Mpeak,
    deltaMid_static_mm: deltaMid_mm,
    momentCurve,
  };
}

export function evaluateCraneRunwayEnvelope(input: CraneRunwayInput): CraneRunwayDesignEnvelope {
  const L = Math.max(3, input.span_m);
  const a = Math.min(L - 0.2, Math.max(0.4, input.wheelbase_m));
  const P = Math.max(1, input.wheelLoadStatic_kN);
  const impFactor = 1 + Math.max(0, input.impactPct) / 100;

  // 1. Critical shear: wheel 1 at x = 0+, wheel 2 at x = a
  const shearPos = evaluateCraneAtPosition(input, 0);
  const Vmax_static_kN = shearPos.V_max_static_kN;
  const Vmax_withImpact_kN = Vmax_static_kN * impFactor;
  const V_selfWeight_kN = (input.selfWeight_kNm * L) / 2;

  // 2. Critical bending moment (Barré's theorem):
  //    2-wheel envelope: x1* = L/2 - a/4 (valid when a < (2 - sqrt(2))*L ≈ 0.5858 L)
  //    Single-wheel limit: M_1 = P*L/4 if a >= 0.5858 L
  const x1Barre = Math.max(0, L / 2 - a / 4);
  const twoWheelPos = evaluateCraneAtPosition(input, x1Barre);
  const M_twoWheel = twoWheelPos.M_peakAtPos_static_kNm;
  const M_singleWheel = (P * L) / 4;
  const useTwoWheel = M_twoWheel >= M_singleWheel;
  const x1CritMoment_m = useTwoWheel ? x1Barre : L / 2;
  const Mmax_static_kNm = useTwoWheel ? M_twoWheel : M_singleWheel;
  const Mmax_withImpact_kNm = Mmax_static_kNm * impFactor;

  // Symmetric midspan placement (x1 = L/2 - a/2, x2 = L/2 + a/2)
  const symPos = evaluateCraneAtPosition(input, (L - a) / 2);
  const M_symmetricMidspan_static_kNm = symPos.M_peakAtPos_static_kNm;

  // Lateral trolley surge moment on top flange + channel cap
  const My_topFlange_kNm = (input.lateralForcePerWheel_kN / P) * Mmax_static_kNm;

  // Longitudinal crane braking force along rail
  const F_braking_kN = (Math.max(0, input.brakingPct) / 100) * (2 * P);

  // Fatigue: UNFACTORED static wheel stress range at bottom tension flange (MPa)
  // M (kN·m) / S (1e6 mm^3) = (M * 1e6 N·mm) / (S * 1e6 mm^3) = M / S (MPa)!
  const fatigueStressRangeBot_MPa = Mmax_static_kNm / input.SxBot_1e6mm3;

  // Top-flange biaxial stress (unfactored static+impact vertical + lateral surge, excluding self-weight)
  const topFlangeBiaxialServiceImp_MPa =
    Mmax_withImpact_kNm / input.SxTop_1e6mm3 + My_topFlange_kNm / input.SyTop_1e6mm3;

  // Serviceability deflection: UNFACTORED static wheels symmetric around midspan (NO impact!)
  const deltaServiceMax_mm = symPos.deltaMid_static_mm;
  const serviceDeflectionInv =
    deltaServiceMax_mm > 1e-9 ? (L * 1000) / deltaServiceMax_mm : Infinity;

  return {
    input: { ...input, span_m: L, wheelbase_m: a, wheelLoadStatic_kN: P },
    x1CritShear_m: 0,
    Vmax_static_kN,
    Vmax_withImpact_kN,
    V_selfWeight_kN,
    x1CritMoment_m,
    Mmax_static_kNm,
    Mmax_withImpact_kNm,
    M_symmetricMidspan_static_kNm,
    My_topFlange_kNm,
    F_braking_kN,
    fatigueStressRangeBot_MPa,
    topFlangeBiaxialServiceImp_MPa,
    deltaServiceMax_mm,
    serviceDeflectionInv,
    passesL600: serviceDeflectionInv >= 600,
    passesL800: serviceDeflectionInv >= 800,
  };
}

export interface CraneLoadPathNode {
  id: 'wheel' | 'rail' | 'girder' | 'corbel' | 'column' | 'foundation';
  stepNum: number;
  titleFa: string;
  titleEn: string;
  forcesFa: string;
  forcesEn: string;
  detailFa: string;
  detailEn: string;
}

export const CRANE_LOAD_PATH_NODES: CraneLoadPathNode[] = [
  {
    id: 'wheel',
    stepNum: 1,
    titleFa: 'چرخ‌های جرثقیل و واگن (Wheels)',
    titleEn: 'Crane Bridge Wheels & Trolley',
    forcesFa: 'بار قائم متحرک (P_w + ۲۵٪ ضربه)، ضربهٔ جانبی واگن (۲۰٪) و ترمز طولی (۱۰٪)',
    forcesEn: 'Moving vertical wheel loads (P_w + 25% impact), lateral trolley surge (20%), longitudinal braking (10%)',
    detailFa: 'هر عبور جرثقیل یک چرخهٔ بارگذاری کامل می‌سازد؛ در سالن‌های سنگین، تعداد چرخه‌ها از ۲ میلیون عبور می‌کند و خستگی را حاکم می‌سازد.',
    detailEn: 'Every crane pass creates a full stress cycle; heavy industrial bays exceed 2 million cycles, making cyclic fatigue critical.',
  },
  {
    id: 'rail',
    stepNum: 2,
    titleFa: 'ریل فولادی و گیرهٔ ریل (Crane Rail)',
    titleEn: 'Crane Rail & Rail Clips',
    forcesFa: 'فشار موضعی تماس چرخ روی جان (Web Crippling) و انتقال برش جانبی به بال بالایی',
    forcesEn: 'Localized wheel-contact compression into girder web and lateral thrust transfer into top flange',
    detailFa: 'خروج از مرکزیت جزئی ریل نسبت به جان تیر باعث خمش موضعی جان می‌شود؛ به همین دلیل ریل با بالشتک الاستومری و گیرهٔ قابل تنظیم مهار می‌شود.',
    detailEn: 'Minor rail eccentricity over the web induces local web bending; rails use elastomeric pads and adjustable clips for alignment.',
  },
  {
    id: 'girder',
    stepNum: 3,
    titleFa: 'تیر حمال جرثقیل + ناودانی بال بالایی',
    titleEn: 'Crane Runway Girder + Top Channel Cap',
    forcesFa: 'خمش دومحوره (M_x + M_y)، پیچش بال بالایی، برش تکیه‌گاهی و خیز بهره‌برداری',
    forcesEn: 'Biaxial bending (M_x + M_y), top-flange torsion, end shear, and serviceability deflection',
    detailFa: 'افزودن ناودانی افقی روی بال بالایی، ممان اینرسی محور ضعیف (I_y) را درست در محل اعمال ضربهٔ جانبی بالا می‌برد و از کمانش پیچشی–جانبی جلوگیری می‌کند.',
    detailEn: 'Welding a horizontal channel cap atop the top flange boosts weak-axis inertia I_y right where lateral trolley surge acts.',
  },
  {
    id: 'corbel',
    stepNum: 4,
    titleFa: 'نشیمن کنسولی (Corbel) یا ستون پله‌ای',
    titleEn: 'Column Corbel / Stepped Column',
    forcesFa: 'واکنش قائم برون‌محور (ایجاد لنگر خمشی در ستون) و انتقال ضربهٔ جانبی به قاب عرضی',
    forcesEn: 'Eccentric vertical reaction (inducing column bending) + lateral surge into transverse portal frame',
    detailFa: 'در جرثقیل‌های سبک، نشیمن کنسولی (Bracket) به ستون وصل می‌شود؛ در ظرفیت‌های سنگین از ستون پله‌ای (Stepped Column) با سختی خمشی بیشتر در بخش پایینی استفاده می‌شود.',
    detailEn: 'Light cranes sit on column corbels; heavy mill cranes require stepped columns with enlarged lower-shaft stiffness.',
  },
  {
    id: 'column',
    stepNum: 5,
    titleFa: 'ستون قاب سوله و مهاربندی طولی',
    titleEn: 'Portal Frame Column & Longitudinal Bracing',
    forcesFa: 'خمش صفحه‌ای قاب از برون‌محوری و ضربهٔ جانبی + انتقال نیروی ترمز طولی به مهاربندی جانبی',
    forcesEn: 'In-plane portal bending from eccentricity/lateral surge + longitudinal braking into wall bracing',
    detailFa: 'نیروی ترمز طولی (۱۰٪ بار چرخ‌ها) از طریق تیر حمال به مهاربندی ضربدری طولی دیوارهٔ سوله می‌رود تا ستون‌ها حول محور ضعیف خم نشوند.',
    detailEn: 'Longitudinal braking (10% of wheel loads) flows into longitudinal wall X-bracing so portal columns are not bent about their weak axis.',
  },
  {
    id: 'foundation',
    stepNum: 6,
    titleFa: 'پایه‌ستون، فونداسیون و خاک بستر',
    titleEn: 'Column Base Plate, Pedestal & Foundation',
    forcesFa: 'نیروی محوری، برش پایه، لنگر واژگونی قاب و کنترل نشست نامتقارن ریل‌ها',
    forcesEn: 'Axial load, base shear, frame overturning moment, and differential settlement control',
    detailFa: 'نشست نامتقارن پیِ دو ردیف ستون باعث ناترازشدن ریل‌ها، گیرکردن چرخ‌ها و ایجاد نیروهای جانبی مضاعف در پل جرثقیل می‌شود.',
    detailEn: 'Differential footing settlement misaligns the two crane rails, causing wheel skewing and severe unintended lateral forces.',
  },
];
