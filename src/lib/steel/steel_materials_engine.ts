/**
 * Structural Steel Materials, Stress-Strain, Elevated Temperature & Weldability Engine
 * Faculty 6 (Steel Structures — Phase 3: Introductory Education & Material Behavior)
 *
 * Pure TypeScript analytical engine (zero React/DOM dependencies).
 * Units: SI (MPa = N/mm², GPa, mm, mm², m, kN, MJ/m³, °C).
 *
 * Educational Reference Models:
 * - Uniaxial room-temperature engineering stress-strain piecewise model (elastic, yield plateau,
 *   parabolic strain hardening, post-peak necking).
 * - Elevated-temperature reduction factors k_y,θ and k_E,θ per EN 1993-1-2 Table 3.1 (educational).
 * - Carbon Equivalent Value (CEV) per IIW (International Institute of Welding) formula.
 *
 * Disclaimer: Educational simulation only — not a substitute for mill test certificates,
 * official code checks, or licensed structural engineering judgment.
 */

export type SteelGradeId =
  | 'ST37_S235'
  | 'ASTM_A36'
  | 'ST52_S355'
  | 'ASTM_A992'
  | 'ASTM_A572_G65'
  | 'CUSTOM';

export interface SteelGradePreset {
  id: Exclude<SteelGradeId, 'CUSTOM'>;
  nameFa: string;
  nameEn: string;
  codeFamily: string;
  Fy_MPa: number;
  Fu_MPa: number;
  E_GPa: number;
  nu: number;
  eps_sh: number;      // Strain at onset of strain hardening
  eps_u: number;       // Strain at peak ultimate stress Fu
  eps_f: number;       // Fracture elongation strain
  typicalC_pct: number;
  typicalMn_pct: number;
  typicalUseFa: string;
  typicalUseEn: string;
}

export const STEEL_GRADE_PRESETS: SteelGradePreset[] = [
  {
    id: 'ST37_S235',
    nameFa: 'ST37 / S235 (فولاد ساختمانی معمولی)',
    nameEn: 'ST37 / S235 (Mild Carbon Steel)',
    codeFamily: 'DIN / EN 10025 / مبحث ۱۰',
    Fy_MPa: 240,
    Fu_MPa: 370,
    E_GPa: 200,
    nu: 0.3,
    eps_sh: 0.015,
    eps_u: 0.16,
    eps_f: 0.26,
    typicalC_pct: 0.17,
    typicalMn_pct: 0.85,
    typicalUseFa: 'ساختمان‌های متعارف، ورق‌ها، تیرورق‌های عمومی و پروفیل‌های IPE متداول',
    typicalUseEn: 'General buildings, rolled IPE sections, plates, and conventional welded frames',
  },
  {
    id: 'ASTM_A36',
    nameFa: 'ASTM A36 (کربنی استاندارد آمریکا)',
    nameEn: 'ASTM A36 (Carbon Structural Steel)',
    codeFamily: 'ASTM / AISC 360',
    Fy_MPa: 250,
    Fu_MPa: 400,
    E_GPa: 200,
    nu: 0.3,
    eps_sh: 0.014,
    eps_u: 0.15,
    eps_f: 0.23,
    typicalC_pct: 0.22,
    typicalMn_pct: 0.9,
    typicalUseFa: 'ورق‌های اتصال، نبشی‌ها، ناودانی‌ها، صفحه‌ستون‌ها و سازه‌های سبک',
    typicalUseEn: 'Connection plates, angles, channels, base plates, and general framing',
  },
  {
    id: 'ST52_S355',
    nameFa: 'ST52 / S355 (فولاد پرمقاومت کم‌آلیاژ)',
    nameEn: 'ST52 / S355 (High-Strength Low-Alloy)',
    codeFamily: 'DIN / EN 10025 / مبحث ۱۰',
    Fy_MPa: 355,
    Fu_MPa: 510,
    E_GPa: 200,
    nu: 0.3,
    eps_sh: 0.013,
    eps_u: 0.14,
    eps_f: 0.22,
    typicalC_pct: 0.19,
    typicalMn_pct: 1.4,
    typicalUseFa: 'ستون‌های باربر سنگین، تیرورق‌های پل، سوله‌های دهانه‌بلند و سازه‌های صنعتی',
    typicalUseEn: 'Heavy columns, bridge plate girders, long-span industrial sheds, and cranes',
  },
  {
    id: 'ASTM_A992',
    nameFa: 'ASTM A992 / Gr.50 (استاندارد پروفیل‌های W لرزه‌ای)',
    nameEn: 'ASTM A992 / Gr.50 (Standard W-Shape Steel)',
    codeFamily: 'ASTM / AISC 360 & 341',
    Fy_MPa: 345,
    Fu_MPa: 450,
    E_GPa: 200,
    nu: 0.3,
    eps_sh: 0.014,
    eps_u: 0.14,
    eps_f: 0.21,
    typicalC_pct: 0.18,
    typicalMn_pct: 1.25,
    typicalUseFa: 'پروفیل‌های بال‌پهن W در قاب‌های خمشی ویژه و مهاربندی‌شده لرزه‌ای (با سقف Fy/Fu کنترل‌شده)',
    typicalUseEn: 'Wide-flange W-shapes in seismic moment and braced frames (controlled Ry & Fy/Fu)',
  },
  {
    id: 'ASTM_A572_G65',
    nameFa: 'ASTM A572 Gr.65 (فولاد کم‌آلیاژ بسیار پرمقاومت)',
    nameEn: 'ASTM A572 Gr.65 (High-Strength HSLA)',
    codeFamily: 'ASTM / AISC 360',
    Fy_MPa: 450,
    Fu_MPa: 550,
    E_GPa: 200,
    nu: 0.3,
    eps_sh: 0.01,
    eps_u: 0.11,
    eps_f: 0.17,
    typicalC_pct: 0.21,
    typicalMn_pct: 1.45,
    typicalUseFa: 'ستون‌های برج‌های بلند و اعضای فشاری کوتاه که به کاهش وزن مقطع نیاز دارند (شکل‌پذیری کمتر)',
    typicalUseEn: 'High-rise gravity columns & heavy trusses needing weight reduction (lower ductility)',
  },
];

export interface StressStrainPoint {
  strain: number;     // dimensionless (e.g., 0.0012)
  stress_MPa: number;
  regime: 'elastic' | 'yield_plateau' | 'strain_hardening' | 'necking';
}

export interface SteelStressStrainInput {
  Fy_MPa: number;
  Fu_MPa: number;
  E_GPa?: number;
  nu?: number;
  eps_sh?: number;
  eps_u?: number;
  eps_f?: number;
}

export interface SteelStressStrainResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  Fy_MPa: number;
  Fu_MPa: number;
  E_GPa: number;
  G_GPa: number;
  nu: number;
  eps_y: number;
  eps_sh: number;
  eps_u: number;
  eps_f: number;
  Fu_to_Fy: number;
  ductilityIndex: number;
  resilience_MJm3: number;
  toughness_MJm3: number;
  meetsSeismicDuctility: boolean;
  seismicNoteFa: string;
  seismicNoteEn: string;
  points: StressStrainPoint[];
}

function isPositiveFinite(v: number): boolean {
  return typeof v === 'number' && Number.isFinite(v) && v > 0;
}

/**
 * Generates a physically grounded uniaxial engineering stress-strain curve
 * and calculates key mechanical metrics (ε_y, G, u_r, U_T, F_u/F_y, ductility).
 */
export function computeSteelStressStrain(input: SteelStressStrainInput): SteelStressStrainResult {
  const Fy = input.Fy_MPa;
  const Fu = input.Fu_MPa;
  const E_GPa = input.E_GPa ?? 200;
  const nu = input.nu ?? 0.3;
  const eps_sh = input.eps_sh ?? 0.014;
  const eps_u = input.eps_u ?? 0.15;
  const eps_f = input.eps_f ?? 0.22;

  const emptyErr = (fa: string, en: string): SteelStressStrainResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    Fy_MPa: 0,
    Fu_MPa: 0,
    E_GPa: 0,
    G_GPa: 0,
    nu: 0,
    eps_y: 0,
    eps_sh: 0,
    eps_u: 0,
    eps_f: 0,
    Fu_to_Fy: 0,
    ductilityIndex: 0,
    resilience_MJm3: 0,
    toughness_MJm3: 0,
    meetsSeismicDuctility: false,
    seismicNoteFa: '',
    seismicNoteEn: '',
    points: [],
  });

  if (!isPositiveFinite(Fy) || !isPositiveFinite(Fu) || !isPositiveFinite(E_GPa)) {
    return emptyErr(
      'مقادیر Fy، Fu و مدول الاستیسیته E باید عددی مثبت و معتبر باشند.',
      'Fy, Fu, and Elastic Modulus E must be positive finite numbers.'
    );
  }
  if (Fy < 120 || Fy > 1100) {
    return emptyErr(
      'تنش تسلیم فولاد ساختمانی باید بین 120 تا 1100 MPa باشد.',
      'Structural steel yield stress Fy must lie between 120 and 1100 MPa.'
    );
  }
  if (Fu < Fy * 1.02) {
    return emptyErr(
      'تنش نهایی Fu باید حداقل ۲٪ بزرگ‌تر از تنش تسلیم Fy باشد.',
      'Ultimate strength Fu must be at least 2% greater than yield stress Fy.'
    );
  }
  if (E_GPa < 150 || E_GPa > 250) {
    return emptyErr(
      'مدول الاستیسیته فولاد باید در بازه فیزیکی 150 تا 250 GPa باشد (مقدار استاندارد 200 GPa).',
      'Steel elastic modulus E must be in the physical range 150–250 GPa (standard 200 GPa).'
    );
  }
  if (!Number.isFinite(nu) || nu <= 0.1 || nu >= 0.49) {
    return emptyErr('ضریب پواسون باید بین 0.10 و 0.49 باشد.', 'Poisson ratio must be between 0.10 and 0.49.');
  }

  const E_MPa = E_GPa * 1000;
  const eps_y = Fy / E_MPa;
  const eff_sh = Math.max(eps_sh, eps_y * 1.5);
  const eff_u = Math.max(eps_u, eff_sh + 0.03);
  const eff_f = Math.max(eps_f, eff_u + 0.03);

  const points: StressStrainPoint[] = [];

  // 1. Elastic branch (0 -> eps_y)
  const nEl = 8;
  for (let i = 0; i <= nEl; i++) {
    const s = (eps_y * i) / nEl;
    points.push({ strain: s, stress_MPa: E_MPa * s, regime: 'elastic' });
  }

  // 2. Yield plateau (eps_y -> eff_sh)
  const nPl = 8;
  for (let i = 1; i <= nPl; i++) {
    const s = eps_y + ((eff_sh - eps_y) * i) / nPl;
    points.push({ strain: s, stress_MPa: Fy, regime: 'yield_plateau' });
  }

  // 3. Parabolic strain hardening (eff_sh -> eff_u): smooth concave-down peak at (eff_u, Fu)
  const nSh = 24;
  for (let i = 1; i <= nSh; i++) {
    const r = i / nSh; // 0 -> 1
    const s = eff_sh + (eff_u - eff_sh) * r;
    const sig = Fy + (Fu - Fy) * (1 - Math.pow(1 - r, 2.2));
    points.push({ strain: s, stress_MPa: sig, regime: 'strain_hardening' });
  }

  // 4. Post-peak necking descent (eff_u -> eff_f) to ~0.82 Fu at fracture
  const fractureStress = Math.max(Fy * 0.95, Fu * 0.82);
  const nNk = 12;
  for (let i = 1; i <= nNk; i++) {
    const r = i / nNk;
    const s = eff_u + (eff_f - eff_u) * r;
    const sig = Fu - (Fu - fractureStress) * Math.pow(r, 1.7);
    points.push({ strain: s, stress_MPa: sig, regime: 'necking' });
  }

  // Trapezoidal integration for total toughness U_T (MPa * strain = MJ/m³)
  let toughness = 0;
  for (let i = 1; i < points.length; i++) {
    const de = points[i].strain - points[i - 1].strain;
    const avgSig = 0.5 * (points[i].stress_MPa + points[i - 1].stress_MPa);
    toughness += avgSig * de;
  }

  const resilience = (Fy * Fy) / (2 * E_MPa); // MPa = MJ/m³
  const G_GPa = E_GPa / (2 * (1 + nu));
  const Fu_to_Fy = Fu / Fy;
  const ductilityIndex = eff_f / eps_y;
  const meetsSeismicDuctility = Fu_to_Fy >= 1.15 && eff_f >= 0.18;

  return {
    ok: true,
    Fy_MPa: Fy,
    Fu_MPa: Fu,
    E_GPa,
    G_GPa,
    nu,
    eps_y,
    eps_sh: eff_sh,
    eps_u: eff_u,
    eps_f: eff_f,
    Fu_to_Fy,
    ductilityIndex,
    resilience_MJm3: resilience,
    toughness_MJm3: toughness,
    meetsSeismicDuctility,
    seismicNoteFa: meetsSeismicDuctility
      ? 'دارای حاشیه سخت‌شوندگی و ازدیاد طول مناسب برای گسترش مفصل پلاستیک (شکل‌پذیری مطلوب آموزشی).'
      : 'حاشیه سخت‌شوندگی (Fu/Fy < 1.15) یا ازدیاد طول گسیختگی (< 18%) محدود است؛ برای اعضای فیوز لرزه‌ای نامناسب است.',
    seismicNoteEn: meetsSeismicDuctility
      ? 'Adequate strain-hardening margin (Fu/Fy ≥ 1.15) and elongation (≥ 18%) for ductile plastic hinge spread.'
      : 'Limited strain-hardening margin (Fu/Fy < 1.15) or fracture elongation (< 18%); avoid for ductile seismic fuses.',
    points,
  };
}

export interface GradeComparisonRow {
  preset: SteelGradePreset;
  eps_y: number;
  Fu_to_Fy: number;
  resilience_MJm3: number;
  elasticElongation_mm: number;
  yieldLoad_kN: number;
  lrfdGrossCapacity_kN: number;
  asdGrossCapacity_kN: number;
  dcrLRFD: number;
  serviceStress_MPa: number;
}

export interface GradeComparisonOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  rows: GradeComparisonRow[];
}

/**
 * Compares multiple steel grades on an identical tension member (Ag, L, service/factored load)
 * demonstrating that elastic elongation depends on E (invariant = 200 GPa) while yield capacity scales with Fy.
 */
export function compareSteelGradesAxial(
  gradeIds: Exclude<SteelGradeId, 'CUSTOM'>[],
  area_mm2: number,
  length_m: number,
  serviceLoad_kN: number,
  factoredLoad_kN: number
): GradeComparisonOutput {
  if (
    !isPositiveFinite(area_mm2) ||
    !isPositiveFinite(length_m) ||
    !Number.isFinite(serviceLoad_kN) ||
    serviceLoad_kN < 0 ||
    !Number.isFinite(factoredLoad_kN) ||
    factoredLoad_kN < 0
  ) {
    return {
      ok: false,
      errorFa: 'مساحت مقطع و طول باید مثبت و بارها غیرمنفی باشند.',
      errorEn: 'Area and length must be positive; loads must be non-negative.',
      rows: [],
    };
  }

  const selected = gradeIds
    .map((id) => STEEL_GRADE_PRESETS.find((g) => g.id === id))
    .filter((g): g is SteelGradePreset => Boolean(g));

  if (selected.length === 0) {
    return {
      ok: false,
      errorFa: 'حداقل یک رده فولاد معتبر انتخاب کنید.',
      errorEn: 'Select at least one valid steel grade.',
      rows: [],
    };
  }

  const rows: GradeComparisonRow[] = selected.map((preset) => {
    const E_MPa = preset.E_GPa * 1000;
    const eps_y = preset.Fy_MPa / E_MPa;
    const serviceStress_MPa = (serviceLoad_kN * 1000) / area_mm2;
    const elasticElongation_mm = (serviceLoad_kN * 1000 * (length_m * 1000)) / (E_MPa * area_mm2);
    const yieldLoad_kN = (preset.Fy_MPa * area_mm2) / 1000;
    const lrfdGrossCapacity_kN = 0.9 * yieldLoad_kN;
    const asdGrossCapacity_kN = yieldLoad_kN / 1.67;
    const dcrLRFD = lrfdGrossCapacity_kN > 0 ? factoredLoad_kN / lrfdGrossCapacity_kN : 0;
    return {
      preset,
      eps_y,
      Fu_to_Fy: preset.Fu_MPa / preset.Fy_MPa,
      resilience_MJm3: (preset.Fy_MPa * preset.Fy_MPa) / (2 * E_MPa),
      elasticElongation_mm,
      yieldLoad_kN,
      lrfdGrossCapacity_kN,
      asdGrossCapacity_kN,
      dcrLRFD,
      serviceStress_MPa,
    };
  });

  return { ok: true, rows };
}

/**
 * EN 1993-1-2 Table 3.1 piecewise-linear reduction factors for carbon steel at elevated temperatures.
 */
const EC3_TEMP_TABLE: { tempC: number; ky: number; kE: number }[] = [
  { tempC: 20, ky: 1.0, kE: 1.0 },
  { tempC: 100, ky: 1.0, kE: 1.0 },
  { tempC: 200, ky: 1.0, kE: 0.9 },
  { tempC: 300, ky: 1.0, kE: 0.8 },
  { tempC: 400, ky: 1.0, kE: 0.7 },
  { tempC: 500, ky: 0.78, kE: 0.6 },
  { tempC: 600, ky: 0.47, kE: 0.31 },
  { tempC: 700, ky: 0.23, kE: 0.13 },
  { tempC: 800, ky: 0.11, kE: 0.09 },
  { tempC: 900, ky: 0.06, kE: 0.0675 },
  { tempC: 1000, ky: 0.04, kE: 0.045 },
];

export interface SteelTempWeldInput {
  temp_C: number;
  Fy20_MPa: number;
  E20_GPa?: number;
  C_pct: number;
  Mn_pct: number;
  CrMoV_pct?: number;
  NiCu_pct?: number;
}

export interface SteelTempWeldResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  temp_C: number;
  ky: number;
  kE: number;
  Fy_temp_MPa: number;
  E_temp_GPa: number;
  fireStatusFa: string;
  fireStatusEn: string;
  cev: number;
  weldabilityClass: 'excellent' | 'moderate_preheat' | 'high_crack_risk';
  weldabilityFa: string;
  weldabilityEn: string;
  tempCurve: { tempC: number; ky: number; kE: number }[];
}

export function computeSteelTempAndWeldability(input: SteelTempWeldInput): SteelTempWeldResult {
  const { temp_C, Fy20_MPa, C_pct, Mn_pct } = input;
  const E20_GPa = input.E20_GPa ?? 200;
  const CrMoV_pct = input.CrMoV_pct ?? 0.05;
  const NiCu_pct = input.NiCu_pct ?? 0.1;

  const err = (fa: string, en: string): SteelTempWeldResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    temp_C: 20,
    ky: 0,
    kE: 0,
    Fy_temp_MPa: 0,
    E_temp_GPa: 0,
    fireStatusFa: '',
    fireStatusEn: '',
    cev: 0,
    weldabilityClass: 'excellent',
    weldabilityFa: '',
    weldabilityEn: '',
    tempCurve: EC3_TEMP_TABLE,
  });

  if (
    !Number.isFinite(temp_C) ||
    temp_C < 20 ||
    temp_C > 1000 ||
    !isPositiveFinite(Fy20_MPa) ||
    !isPositiveFinite(E20_GPa)
  ) {
    return err(
      'دما باید بین 20 تا 1000 درجه سانتی‌گراد و Fy و E مثبت باشند.',
      'Temperature must be between 20 and 1000 °C with positive Fy and E.'
    );
  }
  if (
    !Number.isFinite(C_pct) ||
    !Number.isFinite(Mn_pct) ||
    !Number.isFinite(CrMoV_pct) ||
    !Number.isFinite(NiCu_pct) ||
    C_pct < 0 ||
    C_pct > 1.2 ||
    Mn_pct < 0 ||
    Mn_pct > 2.5 ||
    CrMoV_pct < 0 ||
    NiCu_pct < 0
  ) {
    return err(
      'درصد عناصر شیمیایی نامعتبر است (C در بازه 0–1.2% و Mn در بازه 0–2.5%).',
      'Invalid chemical composition percentages (C: 0–1.2%, Mn: 0–2.5%).'
    );
  }

  // Piecewise linear interpolation on EN 1993-1-2 Table 3.1
  let ky = 1.0;
  let kE = 1.0;
  for (let i = 0; i < EC3_TEMP_TABLE.length - 1; i++) {
    const a = EC3_TEMP_TABLE[i];
    const b = EC3_TEMP_TABLE[i + 1];
    if (temp_C >= a.tempC && temp_C <= b.tempC) {
      const frac = (temp_C - a.tempC) / (b.tempC - a.tempC);
      ky = a.ky + frac * (b.ky - a.ky);
      kE = a.kE + frac * (b.kE - a.kE);
      break;
    }
  }

  const Fy_temp_MPa = Fy20_MPa * ky;
  const E_temp_GPa = E20_GPa * kE;

  let fireStatusFa = 'ناحیه پایدار دمایی (حفظ ۱۰۰٪ تنش تسلیم در دماهای زیر 400°C).';
  let fireStatusEn = 'Stable strength zone (100% effective yield retained up to 400 °C; stiffness begins dropping above 100 °C).';
  if (temp_C > 400 && temp_C < 550) {
    fireStatusFa = 'شروع افت سریع مقاومت و سختی — بدون پوشش ضدحریق خطر تغییرشکل شدید وجود دارد.';
    fireStatusEn = 'Rapid strength and stiffness softening zone — unprotected members develop large thermal deflections.';
  } else if (temp_C >= 550) {
    fireStatusFa = 'ناحیه بحرانی حریق (≥ 550°C): بیش از ۵۰٪ مقاومت تسلیم و سختی از دست رفته است؛ پوشش مقاوم حریق الزامی است.';
    fireStatusEn = 'Critical fire threshold (≥ 550 °C): over 50% of yield strength and elastic modulus lost; fireproofing is mandatory.';
  }

  // IIW Carbon Equivalent Value
  const cev = C_pct + Mn_pct / 6 + CrMoV_pct / 5 + NiCu_pct / 15;
  let weldabilityClass: SteelTempWeldResult['weldabilityClass'] = 'excellent';
  let weldabilityFa = 'جوش‌پذیری عالی (CEV ≤ 0.40): در ضخامت‌های متعارف معمولاً نیاز به پیش‌گرمایش خاص نیست (مطابق WPS کنترل شود).';
  let weldabilityEn = 'Excellent weldability (CEV ≤ 0.40): low hydrogen-cracking susceptibility at ordinary thicknesses (verify WPS).';

  if (cev > 0.4 && cev <= 0.45) {
    weldabilityClass = 'moderate_preheat';
    weldabilityFa = 'جوش‌پذیری متوسط (0.40 < CEV ≤ 0.45): استفاده از الکترود کم‌هیدروژن و کنترل پیش‌گرمایش در ورق‌های ضخیم ضروری است.';
    weldabilityEn = 'Moderate weldability (0.40 < CEV ≤ 0.45): low-hydrogen electrodes and preheat control required for thicker plates.';
  } else if (cev > 0.45) {
    weldabilityClass = 'high_crack_risk';
    weldabilityFa = 'حساسیت بالا به ترک هیدروژنی (CEV > 0.45): پیش‌گرمایش اجباری، کنترل دمای بین‌پاس و دستورالعمل WPS سخت‌گیرانه الزامی است.';
    weldabilityEn = 'High cold-cracking risk (CEV > 0.45): strict preheat, interpass temperature control, and qualified WPS mandatory.';
  }

  return {
    ok: true,
    temp_C,
    ky,
    kE,
    Fy_temp_MPa,
    E_temp_GPa,
    fireStatusFa,
    fireStatusEn,
    cev,
    weldabilityClass,
    weldabilityFa,
    weldabilityEn,
    tempCurve: EC3_TEMP_TABLE,
  };
}
