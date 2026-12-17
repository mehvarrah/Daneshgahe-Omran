/**
 * Structural Steel Cross-Section Geometry, AISC 360-22 Compactness Classification
 * & LRFD vs. ASD Design Philosophy Analytical Engine
 * Faculty 6 (Steel Structures — Phase 4: Sections & Design Philosophy)
 *
 * Pure TypeScript analytical engine (zero React/DOM dependencies).
 * Units: SI (mm, mm², mm³, mm⁴, cm⁴, kg/m, MPa, GPa, kN, kN·m).
 *
 * Educational Standard Basis:
 * - Cross-section mechanics: Exact rectangular-element parallel-axis & plastic-modulus integration
 *   for doubly symmetric I/H sections, rectangular/square HSS boxes, and channels/angles.
 * - Local buckling classification: AISC 360-22 Table B4.1a (axial compression) & Table B4.1b (flexure).
 * - Safety formats & load combinations: ASCE 7-22 / AISC 360-22 LRFD vs. ASD (single consistent standard).
 *
 * Disclaimer: Educational computation only — built-up formulas omit hot-rolled fillet radii
 * (catalog nominal values are clearly tagged); not for final licensed structural design.
 */

export type SteelShapeFamily = 'I_SHAPE' | 'HSS_BOX';

export interface SteelProfilePreset {
  id: string;
  name: string;
  family: SteelShapeFamily;
  standard: 'EN / DIN (Stahl)' | 'ASTM / AISC';
  d_mm: number;
  bf_mm: number;
  tf_mm: number;
  tw_mm: number;
  useFa: string;
  useEn: string;
}

export const STEEL_PROFILE_PRESETS: SteelProfilePreset[] = [
  {
    id: 'IPE_200',
    name: 'IPE 200',
    family: 'I_SHAPE',
    standard: 'EN / DIN (Stahl)',
    d_mm: 200,
    bf_mm: 100,
    tf_mm: 8.5,
    tw_mm: 5.6,
    useFa: 'تیرهای فرعی سبک و لاپه‌های دهانه متوسط',
    useEn: 'Light secondary floor joists and medium-span rafters',
  },
  {
    id: 'IPE_300',
    name: 'IPE 300',
    family: 'I_SHAPE',
    standard: 'EN / DIN (Stahl)',
    d_mm: 300,
    bf_mm: 150,
    tf_mm: 10.7,
    tw_mm: 7.1,
    useFa: 'تیر اصلی متعارف ساختمان‌های فولادی ۵ تا ۸ طبقه',
    useEn: 'Standard primary girder in mid-rise steel frames',
  },
  {
    id: 'IPE_400',
    name: 'IPE 400',
    family: 'I_SHAPE',
    standard: 'EN / DIN (Stahl)',
    d_mm: 400,
    bf_mm: 180,
    tf_mm: 13.5,
    tw_mm: 8.6,
    useFa: 'تیر اصلی دهانه‌های ۷ تا ۹ متر با لنگر خمشی بالا',
    useEn: 'Long-span primary frame girder (7–9 m bays)',
  },
  {
    id: 'HEB_240',
    name: 'HEB 240 (IPB 240)',
    family: 'I_SHAPE',
    standard: 'EN / DIN (Stahl)',
    d_mm: 240,
    bf_mm: 240,
    tf_mm: 17.0,
    tw_mm: 10.0,
    useFa: 'ستون بال‌پهن متعارف با شعاع ژیراسیون قوی در هر دو محور',
    useEn: 'Wide-flange column with balanced strong/weak-axis buckling stiffness',
  },
  {
    id: 'HEB_300',
    name: 'HEB 300 (IPB 300)',
    family: 'I_SHAPE',
    standard: 'EN / DIN (Stahl)',
    d_mm: 300,
    bf_mm: 300,
    tf_mm: 19.0,
    tw_mm: 11.0,
    useFa: 'ستون سنگین قاب خمشی ویژه و طبقات پایین برج‌ها',
    useEn: 'Heavy seismic moment-frame column for lower stories',
  },
  {
    id: 'W310x97',
    name: 'W310×97 (W12×65)',
    family: 'I_SHAPE',
    standard: 'ASTM / AISC',
    d_mm: 308,
    bf_mm: 305,
    tf_mm: 15.4,
    tw_mm: 9.9,
    useFa: 'ستون استاندارد AISC (در A992 بال آن نزدیک مرز غیرفشرده خمشی است)',
    useEn: 'Classic AISC column shape (flange near flexure noncompact limit in A992)',
  },
  {
    id: 'W460x74',
    name: 'W460×74 (W18×50)',
    family: 'I_SHAPE',
    standard: 'ASTM / AISC',
    d_mm: 457,
    bf_mm: 190,
    tf_mm: 14.5,
    tw_mm: 9.0,
    useFa: 'تیر خمشی پرکاربرد در قاب‌های خمشی AISC',
    useEn: 'Popular deep flexural girder in AISC moment frames',
  },
  {
    id: 'HSS_200x200x10',
    name: 'HSS 200×200×10 (Box)',
    family: 'HSS_BOX',
    standard: 'EN / DIN (Stahl)',
    d_mm: 200,
    bf_mm: 200,
    tf_mm: 10.0,
    tw_mm: 10.0,
    useFa: 'ستون و مهاربند قوطی بسته با سختی پیچشی و کمانشی یکسان در دو محور',
    useEn: 'Closed square box column/brace with high torsional & biaxial stiffness',
  },
  {
    id: 'PG_800x260',
    name: 'Built-Up Plate Girder 800×260',
    family: 'I_SHAPE',
    standard: 'ASTM / AISC',
    d_mm: 800,
    bf_mm: 260,
    tf_mm: 16.0,
    tw_mm: 8.0,
    useFa: 'تیرورق ساخته‌شده با جان لاغر (مناسب بررسی کمانش موضعی جان)',
    useEn: 'Welded plate girder with slender web illustrating Table B4.1b limits',
  },
];

export type CompactnessClass = 'compact' | 'noncompact' | 'slender';
export type ElementMemberMode = 'flexure' | 'compression';

export interface SectionGeometryInput {
  family: SteelShapeFamily;
  d_mm: number;
  bf_mm: number;
  tf_mm: number;
  tw_mm: number;
  Fy_MPa?: number;
  E_GPa?: number;
  memberMode?: ElementMemberMode;
}

export interface ElementSlendernessCheck {
  ratio: number;
  lambda_p: number; // for compression mode, equals lambda_r (non-slender vs slender)
  lambda_r: number;
  classification: CompactnessClass;
}

export interface SectionGeometryResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  family: SteelShapeFamily;
  d_mm: number;
  bf_mm: number;
  tf_mm: number;
  tw_mm: number;
  h_clear_mm: number;
  A_mm2: number;
  weight_kgm: number;
  Ix_cm4: number;
  Iy_cm4: number;
  Sx_cm3: number;
  Sy_cm3: number;
  Zx_cm3: number;
  Zy_cm3: number;
  shapeFactorX: number;
  shapeFactorY: number;
  rx_mm: number;
  ry_mm: number;
  J_cm4: number;
  My_kNm: number;
  Mp_kNm: number;
  Py_kN: number;
  memberMode: ElementMemberMode;
  flangeCheck: ElementSlendernessCheck;
  webCheck: ElementSlendernessCheck;
  overallClass: CompactnessClass;
  summaryFa: string;
  summaryEn: string;
}

function pos(v: number): boolean {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

function worstClass(a: CompactnessClass, b: CompactnessClass): CompactnessClass {
  if (a === 'slender' || b === 'slender') return 'slender';
  if (a === 'noncompact' || b === 'noncompact') return 'noncompact';
  return 'compact';
}

/**
 * Computes exact cross-sectional properties (A, w, Ix, Iy, Sx, Sy, Zx, Zy, rx, ry, J, My, Mp)
 * and AISC 360-22 Table B4.1a / B4.1b local slenderness classification for I/H and Box shapes.
 */
export function computeSteelSectionProperties(input: SectionGeometryInput): SectionGeometryResult {
  const { family, d_mm, bf_mm, tf_mm, tw_mm } = input;
  const Fy = input.Fy_MPa ?? 240;
  const E_GPa = input.E_GPa ?? 200;
  const memberMode: ElementMemberMode = input.memberMode ?? 'flexure';

  const err = (fa: string, en: string): SectionGeometryResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    family,
    d_mm: 0,
    bf_mm: 0,
    tf_mm: 0,
    tw_mm: 0,
    h_clear_mm: 0,
    A_mm2: 0,
    weight_kgm: 0,
    Ix_cm4: 0,
    Iy_cm4: 0,
    Sx_cm3: 0,
    Sy_cm3: 0,
    Zx_cm3: 0,
    Zy_cm3: 0,
    shapeFactorX: 0,
    shapeFactorY: 0,
    rx_mm: 0,
    ry_mm: 0,
    J_cm4: 0,
    My_kNm: 0,
    Mp_kNm: 0,
    Py_kN: 0,
    memberMode,
    flangeCheck: { ratio: 0, lambda_p: 0, lambda_r: 0, classification: 'compact' },
    webCheck: { ratio: 0, lambda_p: 0, lambda_r: 0, classification: 'compact' },
    overallClass: 'compact',
    summaryFa: '',
    summaryEn: '',
  });

  if (!pos(d_mm) || !pos(bf_mm) || !pos(tf_mm) || !pos(tw_mm) || !pos(Fy) || !pos(E_GPa)) {
    return err(
      'تمام ابعاد مقطع (d, bf, tf, tw)، تنش تسلیم Fy و مدول E باید مثبت و معتبر باشند.',
      'All section dimensions (d, bf, tf, tw), Fy, and E must be positive finite numbers.'
    );
  }

  const h_clear = d_mm - 2 * tf_mm;
  if (h_clear <= 2) {
    return err(
      'ارتفاع کل مقطع d باید از مجموع ضخامت دو بال (2×tf) بزرگ‌تر باشد.',
      'Total depth d must exceed twice the flange thickness (2×tf).'
    );
  }
  if (family === 'HSS_BOX' && bf_mm - 2 * tw_mm <= 2) {
    return err(
      'در مقطع قوطی، عرض مقطع bf باید از مجموع ضخامت دو جان (2×tw) بزرگ‌تر باشد.',
      'For a box section, width bf must exceed twice the wall thickness (2×tw).'
    );
  }
  if (family === 'I_SHAPE' && tw_mm >= bf_mm) {
    return err(
      'ضخامت جان tw باید کوچک‌تر از عرض بال bf باشد.',
      'Web thickness tw must be smaller than flange width bf.'
    );
  }

  const E_MPa = E_GPa * 1000;
  const sqrtEFy = Math.sqrt(E_MPa / Fy);

  let A_mm2 = 0;
  let Ix_mm4 = 0;
  let Iy_mm4 = 0;
  let Zx_mm3 = 0;
  let Zy_mm3 = 0;
  let J_mm4 = 0;

  let flangeCheck: ElementSlendernessCheck;
  let webCheck: ElementSlendernessCheck;

  if (family === 'I_SHAPE') {
    const Af = bf_mm * tf_mm;
    const Aw = h_clear * tw_mm;
    A_mm2 = 2 * Af + Aw;

    // Exact parallel-axis Ix and Iy for rectangular-plate I-shape
    Ix_mm4 = (bf_mm * Math.pow(d_mm, 3) - (bf_mm - tw_mm) * Math.pow(h_clear, 3)) / 12;
    Iy_mm4 = (2 * tf_mm * Math.pow(bf_mm, 3) + h_clear * Math.pow(tw_mm, 3)) / 12;

    // Exact plastic section moduli Zx and Zy
    Zx_mm3 = bf_mm * tf_mm * (d_mm - tf_mm) + (tw_mm * h_clear * h_clear) / 4;
    Zy_mm3 = (tf_mm * bf_mm * bf_mm) / 2 + (h_clear * tw_mm * tw_mm) / 4;

    // Open-section St. Venant torsion constant J = sum(b*t^3)/3
    J_mm4 = (2 * bf_mm * Math.pow(tf_mm, 3) + h_clear * Math.pow(tw_mm, 3)) / 3;

    // AISC 360-22 Table B4.1a (Compression) & B4.1b (Flexure)
    const lam_f = bf_mm / (2 * tf_mm);
    const lam_w = h_clear / tw_mm;

    if (memberMode === 'flexure') {
      const lp_f = 0.38 * sqrtEFy;
      const lr_f = 1.0 * sqrtEFy;
      const lp_w = 3.76 * sqrtEFy;
      const lr_w = 5.7 * sqrtEFy;
      flangeCheck = {
        ratio: lam_f,
        lambda_p: lp_f,
        lambda_r: lr_f,
        classification: lam_f <= lp_f ? 'compact' : lam_f <= lr_f ? 'noncompact' : 'slender',
      };
      webCheck = {
        ratio: lam_w,
        lambda_p: lp_w,
        lambda_r: lr_w,
        classification: lam_w <= lp_w ? 'compact' : lam_w <= lr_w ? 'noncompact' : 'slender',
      };
    } else {
      // Uniform axial compression: Table B4.1a (only non-slender <= lr vs slender > lr)
      const lr_f = 0.56 * sqrtEFy;
      const lr_w = 1.49 * sqrtEFy;
      flangeCheck = {
        ratio: lam_f,
        lambda_p: lr_f,
        lambda_r: lr_f,
        classification: lam_f <= lr_f ? 'compact' : 'slender',
      };
      webCheck = {
        ratio: lam_w,
        lambda_p: lr_w,
        lambda_r: lr_w,
        classification: lam_w <= lr_w ? 'compact' : 'slender',
      };
    }
  } else {
    // HSS_BOX (closed rectangular/square hollow box section, sharp-corner educational model)
    const bi = bf_mm - 2 * tw_mm;
    const hi = h_clear;
    A_mm2 = bf_mm * d_mm - bi * hi;
    Ix_mm4 = (bf_mm * Math.pow(d_mm, 3) - bi * Math.pow(hi, 3)) / 12;
    Iy_mm4 = (d_mm * Math.pow(bf_mm, 3) - hi * Math.pow(bi, 3)) / 12;
    Zx_mm3 = (bf_mm * d_mm * d_mm - bi * hi * hi) / 4;
    Zy_mm3 = (d_mm * bf_mm * bf_mm - hi * bi * bi) / 4;

    // Closed thin-walled Bredt torsion constant J = 4 * Am^2 / sum(s/t)
    const Am = (bf_mm - tw_mm) * (d_mm - tf_mm);
    const perimeterOverT = (2 * (bf_mm - tw_mm)) / tf_mm + (2 * (d_mm - tf_mm)) / tw_mm;
    J_mm4 = (4 * Am * Am) / perimeterOverT;

    const lam_f = bi / tf_mm;
    const lam_w = hi / tw_mm;
    if (memberMode === 'flexure') {
      const lp_f = 1.12 * sqrtEFy;
      const lr_f = 1.4 * sqrtEFy;
      const lp_w = 2.42 * sqrtEFy;
      const lr_w = 5.7 * sqrtEFy;
      flangeCheck = {
        ratio: lam_f,
        lambda_p: lp_f,
        lambda_r: lr_f,
        classification: lam_f <= lp_f ? 'compact' : lam_f <= lr_f ? 'noncompact' : 'slender',
      };
      webCheck = {
        ratio: lam_w,
        lambda_p: lp_w,
        lambda_r: lr_w,
        classification: lam_w <= lp_w ? 'compact' : lam_w <= lr_w ? 'noncompact' : 'slender',
      };
    } else {
      const lr_box = 1.4 * sqrtEFy;
      flangeCheck = {
        ratio: lam_f,
        lambda_p: lr_box,
        lambda_r: lr_box,
        classification: lam_f <= lr_box ? 'compact' : 'slender',
      };
      webCheck = {
        ratio: lam_w,
        lambda_p: lr_box,
        lambda_r: lr_box,
        classification: lam_w <= lr_box ? 'compact' : 'slender',
      };
    }
  }

  const Sx_mm3 = Ix_mm4 / (d_mm / 2);
  const Sy_mm3 = Iy_mm4 / (bf_mm / 2);
  const rx_mm = Math.sqrt(Ix_mm4 / A_mm2);
  const ry_mm = Math.sqrt(Iy_mm4 / A_mm2);
  const shapeFactorX = Zx_mm3 / Sx_mm3;
  const shapeFactorY = Zy_mm3 / Sy_mm3;
  const weight_kgm = (A_mm2 * 1e-6) * 7850;
  const My_kNm = (Fy * Sx_mm3) / 1e6;
  const Mp_kNm = (Fy * Zx_mm3) / 1e6;
  const Py_kN = (Fy * A_mm2) / 1000;
  const overallClass = worstClass(flangeCheck.classification, webCheck.classification);

  let summaryFa = '';
  let summaryEn = '';
  if (memberMode === 'flexure') {
    if (overallClass === 'compact') {
      summaryFa = 'مقطع در خمش «فشرده (Compact)» است: قادر به رسیدن به تمام لنگر پلاستیک Mp بدون کمانش موضعی زودرس بال یا جان.';
      summaryEn = 'Compact flexural section: capable of reaching full plastic moment Mp prior to flange or web local buckling.';
    } else if (overallClass === 'noncompact') {
      summaryFa = 'مقطع «غیرفشرده (Noncompact)» است: به تنش تسلیم Fy می‌رسد اما پیش از پلاستیک کامل شدن مقطع دچار کمانش موضعی غیرالاستیک می‌شود (ظرفیت بین Mr و Mp).';
      summaryEn = 'Noncompact section: yields at extreme fiber but suffers inelastic local buckling before full Mp develops.';
    } else {
      summaryFa = 'مقطع دارای جزء «لاغر (Slender)» است: کمانش موضعی الاستیک پیش از تسلیم رخ می‌دهد و کاهش مقاومت (فصل F5/F4 آیین‌نامه AISC) الزامی است.';
      summaryEn = 'Slender element detected: elastic local buckling occurs prior to yielding, reducing nominal bending capacity.';
    }
  } else {
    if (overallClass === 'compact') {
      summaryFa = 'تمام اجزای مقطع در فشار محوری «غیرلاغر (Non-Slender)» هستند: کمانش کلی ستون بدون ضریب کاهش عرض مؤثر (E7) کنترل می‌شود.';
      summaryEn = 'All elements are Non-Slender in axial compression: column buckling proceeds without AISC E7 effective-width reduction.';
    } else {
      summaryFa = 'حداقل یک جزء در فشار محوری «لاغر (Slender)» است: طبق بخش E7 آیین‌نامه AISC 360 باید کاهش عرض مؤثر (be) اعمال شود.';
      summaryEn = 'Slender compression element detected: AISC 360 Section E7 effective-width reduction is required.';
    }
  }

  return {
    ok: true,
    family,
    d_mm,
    bf_mm,
    tf_mm,
    tw_mm,
    h_clear_mm: h_clear,
    A_mm2,
    weight_kgm,
    Ix_cm4: Ix_mm4 / 1e4,
    Iy_cm4: Iy_mm4 / 1e4,
    Sx_cm3: Sx_mm3 / 1e3,
    Sy_cm3: Sy_mm3 / 1e3,
    Zx_cm3: Zx_mm3 / 1e3,
    Zy_cm3: Zy_mm3 / 1e3,
    shapeFactorX,
    shapeFactorY,
    rx_mm,
    ry_mm,
    J_cm4: J_mm4 / 1e4,
    My_kNm,
    Mp_kNm,
    Py_kN,
    memberMode,
    flangeCheck,
    webCheck,
    overallClass,
    summaryFa,
    summaryEn,
  };
}

// ============================================================================
// LRFD vs. ASD Safety Format & ASCE 7-22 Load Combination Comparator
// ============================================================================
export type SteelLimitStateKind =
  | 'yielding_flexure_comp'
  | 'rupture_net_block'
  | 'weld_bolt_shear';

export interface LimitStateSafetyFactors {
  id: SteelLimitStateKind;
  nameFa: string;
  nameEn: string;
  phi: number;
  omega: number;
  noteFa: string;
  noteEn: string;
}

export const STEEL_LIMIT_STATE_FACTORS: Record<SteelLimitStateKind, LimitStateSafetyFactors> = {
  yielding_flexure_comp: {
    id: 'yielding_flexure_comp',
    nameFa: 'تسلیم شکل‌پذیر (کشش ناخالص، خمش، ستون، برش جان)',
    nameEn: 'Ductile Yielding / Buckling (Tension Yield, Flexure, Columns)',
    phi: 0.9,
    omega: 1.67,
    noteFa: 'حالت حدی نرم و هشداردهنده — ضریب کاهش مقاومت φ = 0.90 و ضریب اطمینان Ω = 1.67 (AISC 360).',
    noteEn: 'Ductile yielding/member limit state: φ = 0.90 (LRFD) and Ω = 1.67 (ASD) per AISC 360-22.',
  },
  rupture_net_block: {
    id: 'rupture_net_block',
    nameFa: 'گسیختگی ترد (مقطع خالص کششی، برش بلوکی، پیچ‌های پرمقاومت)',
    nameEn: 'Fracture Limit States (Net Rupture, Block Shear, Bolts)',
    phi: 0.75,
    omega: 2.0,
    noteFa: 'حالت حدی گسیختگی ناگهانی — حاشیه ایمنی بالاتر با φ = 0.75 و Ω = 2.00 (AISC 360).',
    noteEn: 'Brittle rupture limit state: higher safety margin with φ = 0.75 (LRFD) and Ω = 2.00 (ASD).',
  },
  weld_bolt_shear: {
    id: 'weld_bolt_shear',
    nameFa: 'جوش گوشه و برش اتصالات بحرانی',
    nameEn: 'Fillet Welds & Connection Rupture',
    phi: 0.75,
    omega: 2.0,
    noteFa: 'طراحی اتصالات حساس‌تر از بدنه عضو است (φ = 0.75 / Ω = 2.00) تا شکست پیش از تسلیم عضو رخ ندهد.',
    noteEn: 'Connections carry higher safety factors (φ = 0.75 / Ω = 2.00) so members yield before joints fracture.',
  },
};

export interface LrfdAsdInput {
  dead_D: number;
  live_L: number;
  wind_W: number;
  seismic_E: number;
  nominalStrength_Rn: number;
  limitState: SteelLimitStateKind;
}

export interface LoadComboRow {
  code: string;
  formula: string;
  demand: number;
  isGoverning: boolean;
}

export interface LrfdAsdCurvePoint {
  ldRatio: number;
  rnReqLrfdNorm: number; // Rn_req_LRFD / D
  rnReqAsdNorm: number;  // Rn_req_ASD / D
  lrfdToAsdRatio: number; // < 1 means LRFD is more economical
}

export interface LrfdAsdResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  factors: LimitStateSafetyFactors;
  lrfdCombos: LoadComboRow[];
  asdCombos: LoadComboRow[];
  govRu: number;
  govRa: number;
  govLrfdFormula: string;
  govAsdFormula: string;
  designCapacity_phiRn: number;
  allowableCapacity_RnOmega: number;
  dcrLRFD: number;
  dcrASD: number;
  rnReqLRFD: number;
  rnReqASD: number;
  equivSafetyFactorLRFD: number;
  ldRatioCurrent: number;
  economyVerdictFa: string;
  economyVerdictEn: string;
  ldEconomyCurve: LrfdAsdCurvePoint[];
}

/**
 * Evaluates ASCE 7-22 / AISC 360-22 LRFD and ASD load combinations on identical demands
 * and computes the L/D economy crossover curve (pure single-standard comparison).
 */
export function computeLrfdVsAsdDesign(input: LrfdAsdInput): LrfdAsdResult {
  const { dead_D: D, live_L: L, wind_W: W, seismic_E: E, nominalStrength_Rn: Rn, limitState } = input;
  const factors = STEEL_LIMIT_STATE_FACTORS[limitState] ?? STEEL_LIMIT_STATE_FACTORS.yielding_flexure_comp;

  const emptyErr = (fa: string, en: string): LrfdAsdResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    factors,
    lrfdCombos: [],
    asdCombos: [],
    govRu: 0,
    govRa: 0,
    govLrfdFormula: '',
    govAsdFormula: '',
    designCapacity_phiRn: 0,
    allowableCapacity_RnOmega: 0,
    dcrLRFD: 0,
    dcrASD: 0,
    rnReqLRFD: 0,
    rnReqASD: 0,
    equivSafetyFactorLRFD: 0,
    ldRatioCurrent: 0,
    economyVerdictFa: '',
    economyVerdictEn: '',
    ldEconomyCurve: [],
  });

  if (
    !Number.isFinite(D) ||
    !Number.isFinite(L) ||
    !Number.isFinite(W) ||
    !Number.isFinite(E) ||
    D < 0 ||
    L < 0 ||
    W < 0 ||
    E < 0 ||
    !pos(Rn)
  ) {
    return emptyErr(
      'مقادیر بارها باید غیرمنفی و مقاومت اسمی Rn عددی مثبت باشد.',
      'Loads must be non-negative finite values and nominal strength Rn must be positive.'
    );
  }
  if (D + L + W + E <= 0) {
    return emptyErr(
      'حداقل یکی از بارهای D، L، W یا E باید بزرگ‌تر از صفر باشد.',
      'At least one load component (D, L, W, or E) must be greater than zero.'
    );
  }

  // Standard ASCE 7-22 / AISC 360-22 Strength Combinations (Educational core subset)
  const rawLrfd = [
    { code: 'LRFD-1', formula: '1.4D', demand: 1.4 * D },
    { code: 'LRFD-2', formula: '1.2D + 1.6L', demand: 1.2 * D + 1.6 * L },
    { code: 'LRFD-4', formula: '1.2D + 1.0W + 0.5L', demand: 1.2 * D + 1.0 * W + 0.5 * L },
    { code: 'LRFD-5', formula: '1.2D + 1.0E + 0.5L', demand: 1.2 * D + 1.0 * E + 0.5 * L },
  ];

  // Standard ASCE 7-22 ASD Combinations (with 0.6W and 0.7E strength-level conversion)
  const rawAsd = [
    { code: 'ASD-1', formula: 'D', demand: D },
    { code: 'ASD-2', formula: 'D + L', demand: D + L },
    { code: 'ASD-5a', formula: 'D + 0.6W', demand: D + 0.6 * W },
    { code: 'ASD-5b', formula: 'D + 0.7E', demand: D + 0.7 * E },
    { code: 'ASD-6a', formula: 'D + 0.75L + 0.75(0.6W)', demand: D + 0.75 * L + 0.45 * W },
    { code: 'ASD-6b', formula: 'D + 0.75L + 0.75(0.7E)', demand: D + 0.75 * L + 0.525 * E },
  ];

  const govRu = Math.max(...rawLrfd.map((c) => c.demand));
  const govRa = Math.max(...rawAsd.map((c) => c.demand));

  const lrfdCombos: LoadComboRow[] = rawLrfd.map((c) => ({
    ...c,
    isGoverning: Math.abs(c.demand - govRu) < 1e-9,
  }));
  const asdCombos: LoadComboRow[] = rawAsd.map((c) => ({
    ...c,
    isGoverning: Math.abs(c.demand - govRa) < 1e-9,
  }));

  const govLrfdFormula = lrfdCombos.find((c) => c.isGoverning)?.formula ?? '1.2D + 1.6L';
  const govAsdFormula = asdCombos.find((c) => c.isGoverning)?.formula ?? 'D + L';

  const designCapacity_phiRn = factors.phi * Rn;
  const allowableCapacity_RnOmega = Rn / factors.omega;

  const dcrLRFD = govRu / designCapacity_phiRn;
  const dcrASD = govRa / allowableCapacity_RnOmega;

  const rnReqLRFD = govRu / factors.phi;
  const rnReqASD = govRa * factors.omega;
  const equivSafetyFactorLRFD = govRa > 0 ? rnReqLRFD / govRa : factors.omega;
  const ldRatioCurrent = D > 0 ? L / D : 0;

  let economyVerdictFa = '';
  let economyVerdictEn = '';
  const ratio = rnReqASD > 0 ? rnReqLRFD / rnReqASD : 1;
  if (ratio < 0.985) {
    economyVerdictFa = `در این ترکیب بار، روش LRFD حدود ${((1 - ratio) * 100).toFixed(1)}٪ اقتصادی‌تر از ASD است (مقاومت اسمی موردنیاز کمتر) زیرا عدم قطعیت پایین‌تر بار مرده D را با ضریب 1.2 تفکیک می‌کند.`;
    economyVerdictEn = `For these demands, LRFD is ${((1 - ratio) * 100).toFixed(1)}% more economical than ASD (lower required Rn) because it separates lower-uncertainty dead load (1.2D) from live load (1.6L).`;
  } else if (ratio > 1.015) {
    economyVerdictFa = `در این نسبت بالای بار متغیر (L/D بالا)، روش LRFD حدود ${((ratio - 1) * 100).toFixed(1)}٪ محافظه‌کارانه‌تر از ASD عمل می‌کند تا شاخص قابلیت اطمینان β ثابت بماند.`;
    economyVerdictEn = `At this high live-to-dead load ratio, LRFD requires ${((ratio - 1) * 100).toFixed(1)}% more nominal strength than ASD to maintain a uniform target reliability index β.`;
  } else {
    economyVerdictFa = 'روش‌های LRFD و ASD در این نقطه (نزدیک نقطه کالیبراسیون L/D ≈ 3) تقریباً مقاومت اسمی موردنیاز یکسانی تولید می‌کنند.';
    economyVerdictEn = 'LRFD and ASD converge to nearly identical required nominal strengths near the AISC calibration point (L/D ≈ 3).';
  }

  // Gravity L/D calibration curve (0.0 to 5.0)
  const ldEconomyCurve: LrfdAsdCurvePoint[] = [];
  for (let i = 0; i <= 20; i++) {
    const ld = i * 0.25;
    const ruNorm = Math.max(1.4, 1.2 + 1.6 * ld);
    const raNorm = 1.0 + ld;
    const rnLrfd = ruNorm / factors.phi;
    const rnAsd = raNorm * factors.omega;
    ldEconomyCurve.push({
      ldRatio: ld,
      rnReqLrfdNorm: rnLrfd,
      rnReqAsdNorm: rnAsd,
      lrfdToAsdRatio: rnLrfd / rnAsd,
    });
  }

  return {
    ok: true,
    factors,
    lrfdCombos,
    asdCombos,
    govRu,
    govRa,
    govLrfdFormula,
    govAsdFormula,
    designCapacity_phiRn,
    allowableCapacity_RnOmega,
    dcrLRFD,
    dcrASD,
    rnReqLRFD,
    rnReqASD,
    equivSafetyFactorLRFD,
    ldRatioCurrent,
    economyVerdictFa,
    economyVerdictEn,
    ldEconomyCurve,
  };
}
