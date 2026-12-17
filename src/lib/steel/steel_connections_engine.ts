/**
 * Steel Structures Faculty (fac06) — Phase 6 Analytical Engine
 * Connections Design:
 *   1. Bolted Connections & Eccentric Bolt Groups (AISC 360-22 Chapter J3 & RCSC)
 *   2. Welded Connections, Effective Throat, Load Angle & Eccentric Weld Groups (AISC J2 & AWS D1.1)
 *   3. Beam-to-Column Force Path, Column Local Limit States, Panel Zone & Continuity/Doubler Plates (AISC J10)
 *   4. Column Base Plates & Concrete Bearing (AISC J8 & Design Guide 1)
 *
 * Pure TypeScript analytical engine (zero React/DOM dependencies).
 * Units: SI (mm, m, MPa = N/mm², kN, kN·m).
 * Single-Code Educational Basis: ANSI/AISC 360-22 (Chapter J) — cleanly supports LRFD & ASD without mixing.
 *
 * Educational Analysis — Not a substitute for official code verification by a licensed engineer.
 */

export type ConnectionDesignFormat = 'LRFD' | 'ASD';

function allFinite(vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

// ============================================================================
// 1. BOLTED CONNECTIONS & ECCENTRIC BOLT GROUPS (AISC 360-22 SECTION J3)
// ============================================================================

export interface BoltGradeSpec {
  id: 'A325_N' | 'A325_X' | 'A490_N' | 'A490_X' | 'A307';
  labelFa: string;
  labelEn: string;
  Fnt_MPa: number; // Nominal tensile strength (AISC Table J3.2)
  Fnv_MPa: number; // Nominal shear strength (AISC Table J3.2)
  isHighStrength: boolean;
  pretensionRatio: number; // ~0.70 * Fu * At/Ab approx (~0.525*Fu_bolt for A325/A490)
  FuBolt_MPa: number;
}

export const STEEL_BOLT_GRADES: BoltGradeSpec[] = [
  {
    id: 'A325_N',
    labelFa: 'A325-N (گروه A — رزوه در صفحه برش)',
    labelEn: 'A325-N (Group A — Threads Included)',
    Fnt_MPa: 620,
    Fnv_MPa: 372,
    isHighStrength: true,
    pretensionRatio: 0.70,
    FuBolt_MPa: 830,
  },
  {
    id: 'A325_X',
    labelFa: 'A325-X (گروه A — رزوه خارج صفحه برش)',
    labelEn: 'A325-X (Group A — Threads Excluded)',
    Fnt_MPa: 620,
    Fnv_MPa: 469,
    isHighStrength: true,
    pretensionRatio: 0.70,
    FuBolt_MPa: 830,
  },
  {
    id: 'A490_N',
    labelFa: 'A490-N (گروه B — رزوه در صفحه برش)',
    labelEn: 'A490-N (Group B — Threads Included)',
    Fnt_MPa: 780,
    Fnv_MPa: 469,
    isHighStrength: true,
    pretensionRatio: 0.70,
    FuBolt_MPa: 1040,
  },
  {
    id: 'A490_X',
    labelFa: 'A490-X (گروه B — رزوه خارج صفحه برش)',
    labelEn: 'A490-X (Group B — Threads Excluded)',
    Fnt_MPa: 780,
    Fnv_MPa: 579,
    isHighStrength: true,
    pretensionRatio: 0.70,
    FuBolt_MPa: 1040,
  },
  {
    id: 'A307',
    labelFa: 'A307 / 4.6 (پیچ معمولی ساختمانی)',
    labelEn: 'A307 / Grade 4.6 (Common Structural Bolt)',
    Fnt_MPa: 310,
    Fnv_MPa: 186,
    isHighStrength: false,
    pretensionRatio: 0,
    FuBolt_MPa: 415,
  },
];

// Standard metric high-strength minimum bolt pretension Tb (kN) aligned with RCSC/AISC Table J3.1M
export function getStandardBoltPretension_kN(grade: BoltGradeSpec, dBolt_mm: number): number {
  if (!grade.isHighStrength) return 0;
  // Tensile stress area At ≈ 0.75 * Ab; Tb ≈ 0.70 * Fu_bolt * At
  const Ab = (Math.PI * dBolt_mm * dBolt_mm) / 4;
  return 0.70 * 0.75 * grade.FuBolt_MPa * Ab * 1e-3;
}

export interface BoltGroupInput {
  format: ConnectionDesignFormat;
  gradeId: BoltGradeSpec['id'];
  connectionType: 'bearing' | 'slip_critical';
  fayingClass: 'A' | 'B'; // Class A: mu=0.30, Class B: mu=0.50
  dBolt_mm: number; // e.g., 16, 20, 22, 24, 27
  shearPlanes_m: number; // 1 (single) or 2 (double)
  nRows: number; // vertical rows (1..6)
  nCols: number; // horizontal columns (1..4)
  pitch_s_mm: number; // vertical spacing between rows
  gauge_g_mm: number; // horizontal spacing between columns
  plateThickness_t_mm: number;
  plateFu_MPa: number;
  clearEdge_Lc_mm: number; // clear distance to edge or hole
  appliedShear_P_kN: number; // vertical shear force (Vu or Va)
  eccentricity_ex_mm: number; // in-plane horizontal eccentricity from bolt group CG
  appliedTensionTotal_T_kN: number; // total direct tension shared evenly by bolts (Tu or Ta)
}

export interface BoltForceVector {
  index: number;
  row: number;
  col: number;
  x_mm: number; // relative to CG
  y_mm: number; // relative to CG
  rx_kN: number; // horizontal shear component from torsion
  ry_kN: number; // vertical shear component (direct + torsion)
  rv_kN: number; // resultant shear on this bolt
  isCritical: boolean;
}

export type BoltGoverningMode =
  | 'bolt_shear'
  | 'plate_bearing_tearout'
  | 'slip_critical'
  | 'combined_tension';

export interface BoltGroupOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  grade: BoltGradeSpec;
  format: ConnectionDesignFormat;
  nBolts: number;
  Ab_mm2: number;
  sumRSq_mm2: number;
  eccentricMoment_kNm: number;
  bolts: BoltForceVector[];
  maxBoltShear_kN: number;
  tensionPerBolt_kN: number;
  // Single-bolt nominal capacities (kN)
  rnShear_kN: number;
  rnBearing_kN: number;
  bearingControlledBy: 'tearout' | 'bearing';
  rnSlip_kN: number;
  Tb_kN: number;
  // Active format single-bolt capacities (kN)
  capShear_kN: number;
  capBearing_kN: number;
  capSlip_kN: number;
  capShearGov_kN: number;
  // Combined shear-tension check (AISC J3.7)
  frv_MPa: number;
  FntPrime_MPa: number;
  capTensionModified_kN: number;
  shearDcr: number;
  tensionDcr: number;
  governingDcr: number;
  governingMode: BoltGoverningMode;
  isAdequate: boolean;
  minSpacing_mm: number;
  spacingOk: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function computeBoltedConnectionDesign(inp: BoltGroupInput): BoltGroupOutput {
  const grade = STEEL_BOLT_GRADES.find((g) => g.id === inp.gradeId) ?? STEEL_BOLT_GRADES[0];

  const fail = (errorFa: string, errorEn: string): BoltGroupOutput => ({
    ok: false,
    errorFa,
    errorEn,
    grade,
    format: inp.format,
    nBolts: 0,
    Ab_mm2: 0,
    sumRSq_mm2: 0,
    eccentricMoment_kNm: 0,
    bolts: [],
    maxBoltShear_kN: 0,
    tensionPerBolt_kN: 0,
    rnShear_kN: 0,
    rnBearing_kN: 0,
    bearingControlledBy: 'bearing',
    rnSlip_kN: 0,
    Tb_kN: 0,
    capShear_kN: 0,
    capBearing_kN: 0,
    capSlip_kN: 0,
    capShearGov_kN: 0,
    frv_MPa: 0,
    FntPrime_MPa: 0,
    capTensionModified_kN: 0,
    shearDcr: 0,
    tensionDcr: 0,
    governingDcr: 0,
    governingMode: 'bolt_shear',
    isAdequate: false,
    minSpacing_mm: 0,
    spacingOk: false,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.dBolt_mm,
    inp.shearPlanes_m,
    inp.nRows,
    inp.nCols,
    inp.pitch_s_mm,
    inp.gauge_g_mm,
    inp.plateThickness_t_mm,
    inp.plateFu_MPa,
    inp.clearEdge_Lc_mm,
    inp.appliedShear_P_kN,
    inp.eccentricity_ex_mm,
    inp.appliedTensionTotal_T_kN,
  ];
  if (!allFinite(nums)) {
    return fail('ورودی عددی نامعتبر در محاسبه اتصال پیچی.', 'Invalid numeric input in bolted connection solver.');
  }
  if (inp.dBolt_mm < 10 || inp.dBolt_mm > 42) {
    return fail('قطر پیچ باید بین ۱۰ تا ۴۲ میلی‌متر باشد.', 'Bolt diameter must lie between 10 and 42 mm.');
  }
  if (inp.shearPlanes_m !== 1 && inp.shearPlanes_m !== 2) {
    return fail('تعداد صفحات برش باید ۱ (تک‌برشی) یا ۲ (دوبرشی) باشد.', 'Shear planes m must be 1 or 2.');
  }
  if (inp.nRows < 1 || inp.nRows > 8 || inp.nCols < 1 || inp.nCols > 6 || !Number.isInteger(inp.nRows) || !Number.isInteger(inp.nCols)) {
    return fail('تعداد ردیف‌ها (۱ تا ۸) و ستون‌ها (۱ تا ۶) باید عدد صحیح باشد.', 'Rows (1–8) and columns (1–6) must be integers.');
  }
  if (inp.plateThickness_t_mm <= 0 || inp.plateFu_MPa <= 150 || inp.clearEdge_Lc_mm <= 0) {
    return fail('ضخامت ورق، مقاومت Fu و فاصله آزاد پارگی Lc باید مثبت باشند.', 'Plate thickness, Fu, and clear tearout distance Lc must be positive.');
  }
  if (inp.appliedShear_P_kN < 0 || inp.eccentricity_ex_mm < 0 || inp.appliedTensionTotal_T_kN < 0) {
    return fail('نیروهای برش، کشش و برون‌مرکزی باید نامنفی باشند.', 'Applied shear, tension, and eccentricity must be non-negative.');
  }
  if (inp.nRows > 1 && inp.pitch_s_mm <= 0) {
    return fail('فاصله عمودی پیچ‌ها (گام s) باید مثبت باشد.', 'Vertical bolt pitch s must be positive.');
  }
  if (inp.nCols > 1 && inp.gauge_g_mm <= 0) {
    return fail('فاصله افقی ستون‌های پیچ (گِیج g) باید مثبت باشد.', 'Horizontal bolt gauge g must be positive.');
  }
  if (inp.connectionType === 'slip_critical' && !grade.isHighStrength) {
    return fail('اتصال اصطکاکی (لغزش‌بحرانی) فقط با پیچ‌های پرمقاومت (A325 / A490) مجاز است، نه پیچ معمولی A307.', 'Slip-critical connections require high-strength bolts (A325/A490), not common A307 bolts.');
  }

  const nBolts = inp.nRows * inp.nCols;
  const Ab_mm2 = (Math.PI * inp.dBolt_mm * inp.dBolt_mm) / 4;
  const eccentricMoment_kNm = (inp.appliedShear_P_kN * inp.eccentricity_ex_mm) / 1000;
  const M_kNmm = inp.appliedShear_P_kN * inp.eccentricity_ex_mm;

  // Build symmetric grid coordinates about CG
  const coords: { row: number; col: number; x: number; y: number }[] = [];
  for (let r = 0; r < inp.nRows; r++) {
    for (let c = 0; c < inp.nCols; c++) {
      const x = (c - (inp.nCols - 1) / 2) * inp.gauge_g_mm;
      const y = ((inp.nRows - 1) / 2 - r) * inp.pitch_s_mm;
      coords.push({ row: r, col: c, x, y });
    }
  }
  const sumRSq_mm2 = coords.reduce((acc, pt) => acc + pt.x * pt.x + pt.y * pt.y, 0);

  // Elastic vector method (clockwise moment M from downward P at +ex)
  const rawBolts = coords.map((pt, idx) => {
    const directY = inp.appliedShear_P_kN / nBolts; // downward positive
    const torsX = sumRSq_mm2 > 1e-6 ? (M_kNmm * pt.y) / sumRSq_mm2 : 0; // top bolts pushed +x
    const torsY = sumRSq_mm2 > 1e-6 ? (M_kNmm * pt.x) / sumRSq_mm2 : 0; // right bolts pushed +y (downward)
    const rx = torsX;
    const ry = directY + torsY;
    const rv = Math.hypot(rx, ry);
    return { index: idx, row: pt.row, col: pt.col, x_mm: pt.x, y_mm: pt.y, rx_kN: rx, ry_kN: ry, rv_kN: rv };
  });

  const maxBoltShear_kN = rawBolts.reduce((m, b) => Math.max(m, b.rv_kN), 0);
  const bolts: BoltForceVector[] = rawBolts.map((b) => ({
    ...b,
    isCritical: maxBoltShear_kN > 1e-6 ? Math.abs(b.rv_kN - maxBoltShear_kN) < 1e-4 : b.index === 0,
  }));

  const tensionPerBolt_kN = inp.appliedTensionTotal_T_kN / nBolts;

  // Nominal capacities per bolt (AISC 360-22 J3)
  const rnShear_kN = inp.shearPlanes_m * grade.Fnv_MPa * Ab_mm2 * 1e-3;
  const tearout_kN = 1.2 * inp.clearEdge_Lc_mm * inp.plateThickness_t_mm * inp.plateFu_MPa * 1e-3;
  const bearing_kN = 2.4 * inp.dBolt_mm * inp.plateThickness_t_mm * inp.plateFu_MPa * 1e-3;
  const bearingControlledBy: 'tearout' | 'bearing' = tearout_kN <= bearing_kN ? 'tearout' : 'bearing';
  const rnBearing_kN = Math.min(tearout_kN, bearing_kN);

  const Tb_kN = getStandardBoltPretension_kN(grade, inp.dBolt_mm);
  const mu = inp.fayingClass === 'B' ? 0.50 : 0.30;
  const Du = 1.13;
  const hf = 1.0;
  // Tension reduction factor ksc (AISC J3-5a/b) when slip-critical bolt also carries tension
  let ksc = 1.0;
  if (inp.connectionType === 'slip_critical' && tensionPerBolt_kN > 0 && Tb_kN > 1e-6) {
    const denom = Du * Tb_kN * (inp.format === 'LRFD' ? 1.0 : 1.0 / 1.5);
    ksc = Math.max(0.0, 1.0 - tensionPerBolt_kN / denom);
  }
  const rnSlip_kN = mu * Du * hf * Tb_kN * inp.shearPlanes_m * ksc;

  // Active format capacities (LRFD: phi=0.75 shear/bearing/tension, phi=1.00 slip std hole; ASD: Omega=2.00, 1.50 slip)
  const capShear_kN = inp.format === 'LRFD' ? 0.75 * rnShear_kN : rnShear_kN / 2.0;
  const capBearing_kN = inp.format === 'LRFD' ? 0.75 * rnBearing_kN : rnBearing_kN / 2.0;
  const capSlip_kN = inp.format === 'LRFD' ? 1.00 * rnSlip_kN : rnSlip_kN / 1.50;

  let capShearGov_kN = Math.min(capShear_kN, capBearing_kN);
  let shearGovType: 'bolt_shear' | 'plate_bearing_tearout' | 'slip_critical' =
    capShear_kN <= capBearing_kN ? 'bolt_shear' : 'plate_bearing_tearout';

  if (inp.connectionType === 'slip_critical' && capSlip_kN < capShearGov_kN) {
    capShearGov_kN = capSlip_kN;
    shearGovType = 'slip_critical';
  }

  // Combined shear + tension per bolt (AISC 360-22 J3.7 Eq. J3-3a / J3-3b)
  const frv_MPa = (maxBoltShear_kN * 1000) / (inp.shearPlanes_m * Ab_mm2);
  const fntRaw =
    inp.format === 'LRFD'
      ? 1.3 * grade.Fnt_MPa - (grade.Fnt_MPa / (0.75 * grade.Fnv_MPa)) * frv_MPa
      : 1.3 * grade.Fnt_MPa - ((2.0 * grade.Fnt_MPa) / grade.Fnv_MPa) * frv_MPa;
  const FntPrime_MPa = Math.max(0, Math.min(grade.Fnt_MPa, fntRaw));
  const rnTensionMod_kN = FntPrime_MPa * Ab_mm2 * 1e-3;
  const capTensionModified_kN = inp.format === 'LRFD' ? 0.75 * rnTensionMod_kN : rnTensionMod_kN / 2.0;

  const shearDcr = capShearGov_kN > 1e-6 ? maxBoltShear_kN / capShearGov_kN : maxBoltShear_kN > 0 ? 999 : 0;
  const tensionDcr =
    tensionPerBolt_kN <= 1e-9
      ? 0
      : capTensionModified_kN > 1e-6
      ? tensionPerBolt_kN / capTensionModified_kN
      : 999;

  const governingMode: BoltGoverningMode =
    tensionDcr > shearDcr ? 'combined_tension' : shearGovType;
  const governingDcr = Math.max(shearDcr, tensionDcr);

  const minSpacing_mm = 2.67 * inp.dBolt_mm;
  const spacingOk =
    (inp.nRows <= 1 || inp.pitch_s_mm >= minSpacing_mm) &&
    (inp.nCols <= 1 || inp.gauge_g_mm >= minSpacing_mm);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!spacingOk) {
    warningsFa.push(`فاصله مرکز تا مرکز پیچ‌ها از حداقل آیین‌نامه‌ای 2.67d (${minSpacing_mm.toFixed(1)} mm) کمتر است (ترجیح اجرایی: 3d = ${(3 * inp.dBolt_mm).toFixed(0)} mm).`);
    warningsEn.push(`Bolt spacing violates AISC J3.3 minimum 2.67d (${minSpacing_mm.toFixed(1)} mm; preferred 3d = ${(3 * inp.dBolt_mm).toFixed(0)} mm).`);
  }
  if (inp.eccentricity_ex_mm > 0 && nBolts === 1) {
    warningsFa.push('یک پیچ منفرد نمی‌تواند لنگر درون‌صفحه برون‌مرکز را تحمل کند؛ حداقل ۲ پیچ لازم است.');
    warningsEn.push('A single bolt cannot resist in-plane eccentric moment; provide at least 2 bolts.');
  }
  if (governingDcr > 1.0) {
    warningsFa.push(`نسبت تقاضا به ظرفیت بحرانی‌ترین پیچ (DCR = ${governingDcr.toFixed(2)}) از ۱.۰۰ عبور کرده است؛ تعداد/قطر پیچ یا ضخامت ورق را افزایش دهید.`);
    warningsEn.push(`Critical bolt DCR (${governingDcr.toFixed(2)}) exceeds 1.00; add bolts, upsize diameter, or thicken the plate.`);
  }
  if (inp.appliedTensionTotal_T_kN > 0) {
    warningsFa.push('در پیچ‌های تحت کشش با ورق‌های انعطاف‌پذیر، کنترل جداگانه اثر اهرمی (Prying Action) الزامی است.');
    warningsEn.push('Flexible bolted tees or end plates under tension require a separate prying-action check.');
  }

  return {
    ok: true,
    grade,
    format: inp.format,
    nBolts,
    Ab_mm2,
    sumRSq_mm2,
    eccentricMoment_kNm,
    bolts,
    maxBoltShear_kN,
    tensionPerBolt_kN,
    rnShear_kN,
    rnBearing_kN,
    bearingControlledBy,
    rnSlip_kN,
    Tb_kN,
    capShear_kN,
    capBearing_kN,
    capSlip_kN,
    capShearGov_kN,
    frv_MPa,
    FntPrime_MPa,
    capTensionModified_kN,
    shearDcr,
    tensionDcr,
    governingDcr,
    governingMode,
    isAdequate: governingDcr <= 1.0 && spacingOk && !(inp.eccentricity_ex_mm > 0 && nBolts === 1),
    minSpacing_mm,
    spacingOk,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 2. WELDED CONNECTIONS, THROAT, ANGLE FACTOR & ECCENTRIC WELDS (AISC J2)
// ============================================================================

export interface WeldedConnectionInput {
  format: ConnectionDesignFormat;
  electrodeFexx_MPa: number; // E60: 415, E70: 480, E80: 550
  weldLeg_w_mm: number;
  weldLength_Lw_mm: number; // length of one weld line (or total if concentric)
  nWeldLines: 1 | 2; // 1 = single vertical weld, 2 = symmetric pair of vertical welds
  lineSpacing_b_mm: number; // horizontal spacing between 2 vertical weld lines (for eccentric torsion)
  loadAngle_theta_deg: number; // 0 (longitudinal) to 90 (transverse)
  plateThickness_t_mm: number; // thinner connected plate (for w_max & base metal)
  thickerPlate_tMax_mm: number; // thicker connected plate (for AISC Table J2.4 w_min)
  baseFy_MPa: number;
  baseFu_MPa: number;
  appliedLoad_P_kN: number; // Pu or Pa
  eccentricity_ex_mm: number; // 0 for concentric, >0 for in-plane eccentric vertical bracket
}

export interface WeldedConnectionOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  format: ConnectionDesignFormat;
  effectiveThroat_te_mm: number;
  angleFactor_kTheta: number;
  betaLengthFactor: number;
  totalWeldLength_mm: number;
  // Unit capacities (kN/mm)
  unitWeldCap_kNmm: number;
  unitBaseYieldCap_kNmm: number;
  unitBaseRuptureCap_kNmm: number;
  unitGoverningCap_kNmm: number;
  governingElement: 'weld_metal' | 'base_metal_yield' | 'base_metal_rupture';
  // Total concentric capacities (kN)
  totalWeldCap_kN: number;
  totalBaseCap_kN: number;
  totalGoverningCap_kN: number;
  // Eccentric line-weld analysis (elastic vector)
  polarInertia_Ip_mm3: number;
  eccentricMoment_kNm: number;
  peakUnitDemand_qMax_kNmm: number;
  dcr: number;
  // Geometry limits (AISC Table J2.4 & J2.2b)
  wMin_mm: number;
  wMax_mm: number;
  legSizeOk: boolean;
  isAdequate: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function getMinFilletLegAisc_mm(thickerPlate_mm: number): number {
  if (thickerPlate_mm <= 6) return 3;
  if (thickerPlate_mm <= 13) return 5;
  if (thickerPlate_mm <= 19) return 6;
  return 8;
}

export function computeWeldedConnectionDesign(inp: WeldedConnectionInput): WeldedConnectionOutput {
  const fail = (errorFa: string, errorEn: string): WeldedConnectionOutput => ({
    ok: false,
    errorFa,
    errorEn,
    format: inp.format,
    effectiveThroat_te_mm: 0,
    angleFactor_kTheta: 1,
    betaLengthFactor: 1,
    totalWeldLength_mm: 0,
    unitWeldCap_kNmm: 0,
    unitBaseYieldCap_kNmm: 0,
    unitBaseRuptureCap_kNmm: 0,
    unitGoverningCap_kNmm: 0,
    governingElement: 'weld_metal',
    totalWeldCap_kN: 0,
    totalBaseCap_kN: 0,
    totalGoverningCap_kN: 0,
    polarInertia_Ip_mm3: 0,
    eccentricMoment_kNm: 0,
    peakUnitDemand_qMax_kNmm: 0,
    dcr: 0,
    wMin_mm: 0,
    wMax_mm: 0,
    legSizeOk: false,
    isAdequate: false,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.electrodeFexx_MPa,
    inp.weldLeg_w_mm,
    inp.weldLength_Lw_mm,
    inp.lineSpacing_b_mm,
    inp.loadAngle_theta_deg,
    inp.plateThickness_t_mm,
    inp.thickerPlate_tMax_mm,
    inp.baseFy_MPa,
    inp.baseFu_MPa,
    inp.appliedLoad_P_kN,
    inp.eccentricity_ex_mm,
  ];
  if (!allFinite(nums)) {
    return fail('ورودی عددی نامعتبر در محاسبه اتصال جوشی.', 'Invalid numeric input in welded connection solver.');
  }
  if (inp.electrodeFexx_MPa < 300 || inp.weldLeg_w_mm <= 0 || inp.weldLength_Lw_mm <= 0) {
    return fail('مقاومت الکترود (FEXX)، ساق جوش و طول جوش باید مثبت باشند.', 'Electrode strength FEXX, weld leg w, and length Lw must be positive.');
  }
  if (inp.plateThickness_t_mm <= 0 || inp.thickerPlate_tMax_mm < inp.plateThickness_t_mm || inp.baseFy_MPa <= 100 || inp.baseFu_MPa < inp.baseFy_MPa) {
    return fail('ضخامت ورق‌ها (t_max >= t_min > 0) و مصالح فلز پایه (Fu >= Fy) نامعتبر هستند.', 'Invalid plate thicknesses or base metal strengths.');
  }
  if (inp.loadAngle_theta_deg < 0 || inp.loadAngle_theta_deg > 90 || inp.appliedLoad_P_kN < 0 || inp.eccentricity_ex_mm < 0 || inp.lineSpacing_b_mm < 0) {
    return fail('زاویه بار باید بین ۰ تا ۹۰ درجه و بار/برون‌مرکزی نامنفی باشند.', 'Load angle must be 0–90° and loads/eccentricity non-negative.');
  }

  const effectiveThroat_te_mm = Math.SQRT1_2 * inp.weldLeg_w_mm;
  // Directional strength increase applies only when concentric (or pure angle test); conservative k=1.0 when eccentric torsion mixes directions
  const thetaRad = (inp.loadAngle_theta_deg * Math.PI) / 180;
  const angleFactor_kTheta =
    inp.eccentricity_ex_mm > 0 ? 1.0 : 1.0 + 0.5 * Math.pow(Math.sin(thetaRad), 1.5);

  // Long end-loaded fillet weld reduction beta (AISC J2.2b): L/w > 100
  const lwRatio = inp.weldLength_Lw_mm / inp.weldLeg_w_mm;
  const betaLengthFactor =
    lwRatio <= 100 ? 1.0 : Math.max(0.60, 1.2 - 0.002 * lwRatio);

  const totalWeldLength_mm = inp.nWeldLines * inp.weldLength_Lw_mm;

  // Unit weld metal capacity (kN/mm): phi = 0.75, Omega = 2.00
  const rnWeldUnit = 0.60 * inp.electrodeFexx_MPa * angleFactor_kTheta * effectiveThroat_te_mm * betaLengthFactor * 1e-3;
  const unitWeldCap_kNmm = inp.format === 'LRFD' ? 0.75 * rnWeldUnit : rnWeldUnit / 2.00;

  // Base metal shear yielding & rupture along one weld shear plane (AISC J4.2)
  // For double-sided fillet on a single plate of thickness t, each weld uses half-plate thickness t/2 if both sides share shear plane;
  // here we evaluate per shear plane on thickness t_eff = t_plate (single-sided lap / separate planes).
  const rnBaseYieldUnit = 0.60 * inp.baseFy_MPa * inp.plateThickness_t_mm * 1e-3;
  const rnBaseRuptureUnit = 0.60 * inp.baseFu_MPa * inp.plateThickness_t_mm * 1e-3;
  const unitBaseYieldCap_kNmm = inp.format === 'LRFD' ? 1.00 * rnBaseYieldUnit : rnBaseYieldUnit / 1.50;
  const unitBaseRuptureCap_kNmm = inp.format === 'LRFD' ? 0.75 * rnBaseRuptureUnit : rnBaseRuptureUnit / 2.00;

  let unitGoverningCap_kNmm = unitWeldCap_kNmm;
  let governingElement: 'weld_metal' | 'base_metal_yield' | 'base_metal_rupture' = 'weld_metal';
  if (unitBaseYieldCap_kNmm < unitGoverningCap_kNmm) {
    unitGoverningCap_kNmm = unitBaseYieldCap_kNmm;
    governingElement = 'base_metal_yield';
  }
  if (unitBaseRuptureCap_kNmm < unitGoverningCap_kNmm) {
    unitGoverningCap_kNmm = unitBaseRuptureCap_kNmm;
    governingElement = 'base_metal_rupture';
  }

  const totalWeldCap_kN = unitWeldCap_kNmm * totalWeldLength_mm;
  const totalBaseCap_kN = Math.min(unitBaseYieldCap_kNmm, unitBaseRuptureCap_kNmm) * totalWeldLength_mm;
  const totalGoverningCap_kN = unitGoverningCap_kNmm * totalWeldLength_mm;

  // Line-weld polar moment of inertia Ip (mm^3) for 1 or 2 vertical weld lines of height Lw
  const L = inp.weldLength_Lw_mm;
  const halfB = inp.nWeldLines === 2 ? inp.lineSpacing_b_mm / 2 : 0;
  const Ix_line = (inp.nWeldLines * Math.pow(L, 3)) / 12;
  const Iy_line = inp.nWeldLines === 2 ? 2 * L * halfB * halfB : 0;
  const polarInertia_Ip_mm3 = Ix_line + Iy_line;

  const eccentricMoment_kNm = (inp.appliedLoad_P_kN * inp.eccentricity_ex_mm) / 1000;
  const M_kNmm = inp.appliedLoad_P_kN * inp.eccentricity_ex_mm;
  const qDirectY = inp.appliedLoad_P_kN / totalWeldLength_mm;
  const qTorsX = polarInertia_Ip_mm3 > 1e-6 ? (M_kNmm * (L / 2)) / polarInertia_Ip_mm3 : 0;
  const qTorsY = polarInertia_Ip_mm3 > 1e-6 ? (M_kNmm * halfB) / polarInertia_Ip_mm3 : 0;
  const peakUnitDemand_qMax_kNmm = Math.hypot(qTorsX, qDirectY + qTorsY);

  const dcr = unitGoverningCap_kNmm > 1e-9 ? peakUnitDemand_qMax_kNmm / unitGoverningCap_kNmm : 999;

  const wMin_mm = getMinFilletLegAisc_mm(inp.thickerPlate_tMax_mm);
  const wMax_mm = inp.plateThickness_t_mm < 6 ? inp.plateThickness_t_mm : inp.plateThickness_t_mm - 2;
  const legSizeOk = inp.weldLeg_w_mm >= wMin_mm && inp.weldLeg_w_mm <= wMax_mm;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (inp.weldLeg_w_mm < wMin_mm) {
    warningsFa.push(`ساق جوش (${inp.weldLeg_w_mm} mm) از حداقل مجاز جدول J2.4 (${wMin_mm} mm) برای ورق ضخیم‌تر کمتر است (خطر سردشدن سریع و ترک هیدروژنی).`);
    warningsEn.push(`Weld leg (${inp.weldLeg_w_mm} mm) is below AISC Table J2.4 minimum (${wMin_mm} mm) for the thicker plate (quench-crack risk).`);
  }
  if (inp.weldLeg_w_mm > wMax_mm) {
    warningsFa.push(`ساق جوش (${inp.weldLeg_w_mm} mm) از حداکثر مجاز لبه ورق نازک‌تر (${wMax_mm.toFixed(1)} mm) بیشتر است (خطر ذوب شدن لبه ورق).`);
    warningsEn.push(`Weld leg (${inp.weldLeg_w_mm} mm) exceeds maximum along plate edge (${wMax_mm.toFixed(1)} mm).`);
  }
  if (inp.weldLength_Lw_mm < 4 * inp.weldLeg_w_mm) {
    warningsFa.push(`طول جوش از حداقل ۴ برابر ساق (4w = ${(4 * inp.weldLeg_w_mm).toFixed(0)} mm) کمتر است.`);
    warningsEn.push(`Weld length is below the AISC minimum 4w (${(4 * inp.weldLeg_w_mm).toFixed(0)} mm).`);
  }
  if (betaLengthFactor < 1.0) {
    warningsFa.push(`به دلیل بلند بودن خط جوش (L/w = ${lwRatio.toFixed(0)} > 100)، ضریب کاهش طول β = ${betaLengthFactor.toFixed(3)} اعمال شده است.`);
    warningsEn.push(`Long weld (L/w = ${lwRatio.toFixed(0)} > 100) triggers length reduction factor β = ${betaLengthFactor.toFixed(3)}.`);
  }
  if (dcr > 1.0) {
    warningsFa.push(`تقاضای خطی بحرانی جوش (${peakUnitDemand_qMax_kNmm.toFixed(3)} kN/mm) از ظرفیت مجاز (${unitGoverningCap_kNmm.toFixed(3)} kN/mm) بیشتر است (DCR = ${dcr.toFixed(2)}).`);
    warningsEn.push(`Peak weld line demand (${peakUnitDemand_qMax_kNmm.toFixed(3)} kN/mm) exceeds capacity (${unitGoverningCap_kNmm.toFixed(3)} kN/mm); DCR = ${dcr.toFixed(2)}.`);
  }

  return {
    ok: true,
    format: inp.format,
    effectiveThroat_te_mm,
    angleFactor_kTheta,
    betaLengthFactor,
    totalWeldLength_mm,
    unitWeldCap_kNmm,
    unitBaseYieldCap_kNmm,
    unitBaseRuptureCap_kNmm,
    unitGoverningCap_kNmm,
    governingElement,
    totalWeldCap_kN,
    totalBaseCap_kN,
    totalGoverningCap_kN,
    polarInertia_Ip_mm3,
    eccentricMoment_kNm,
    peakUnitDemand_qMax_kNmm,
    dcr,
    wMin_mm,
    wMax_mm,
    legSizeOk,
    isAdequate: dcr <= 1.0 && legSizeOk && inp.weldLength_Lw_mm >= 4 * inp.weldLeg_w_mm,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 3. BEAM-TO-COLUMN FORCE PATH, COLUMN LOCAL LIMIT STATES & PANEL ZONE (J10)
// ============================================================================

export type JointConfigurationType =
  | 'simple_shear'
  | 'flange_plate_moment'
  | 'extended_end_plate'
  | 'wuf_w_rbs';

export interface BeamColumnJointInput {
  format: ConnectionDesignFormat;
  jointType: JointConfigurationType;
  beamMoment_Mr_kNm: number; // Mu or Ma (0 for simple shear)
  beamShear_Vr_kN: number; // Vu or Va
  beamDepth_db_mm: number;
  beamFlangeThick_tfb_mm: number;
  // Column properties
  colDepth_dc_mm: number;
  colFlangeWidth_bfc_mm: number;
  colFlangeThick_tfc_mm: number;
  colWebThick_twc_mm: number;
  colFillet_kc_mm: number; // k_des distance from outer flange face to web toe
  colFy_MPa: number;
  colAxialRatio_PrPy: number; // Pr / Py (0..0.95) for panel zone reduction when > 0.40
  colStoryShear_Vcol_kN: number; // opposing column shear reducing net panel-zone shear
  nFramingSides: 1 | 2; // 1 = exterior joint, 2 = interior joint with opposing seismic moments
}

export interface BeamColumnJointOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  format: ConnectionDesignFormat;
  jointType: JointConfigurationType;
  flangeForce_Ff_kN: number; // Mr / (db - tfb)
  // Column local flange & web checks (AISC J10.1, J10.2, J10.3)
  capFlangeLocalBending_kN: number;
  capWebLocalYielding_kN: number;
  capWebCrippling_kN: number;
  flbDcr: number;
  wlyDcr: number;
  wlcDcr: number;
  needsContinuityPlates: boolean;
  continuityTriggerFa: string[];
  continuityTriggerEn: string[];
  // Panel zone shear (AISC J10.6, Eq. J10-9 / J10-10)
  panelZoneDemand_Vpz_kN: number;
  panelZoneCap_kN: number;
  panelZoneDcr: number;
  needsDoublerPlate: boolean;
  doublerThicknessReq_mm: number;
  overallAdequateUnstiffened: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function computeBeamColumnJointPanelZone(inp: BeamColumnJointInput): BeamColumnJointOutput {
  const fail = (errorFa: string, errorEn: string): BeamColumnJointOutput => ({
    ok: false,
    errorFa,
    errorEn,
    format: inp.format,
    jointType: inp.jointType,
    flangeForce_Ff_kN: 0,
    capFlangeLocalBending_kN: 0,
    capWebLocalYielding_kN: 0,
    capWebCrippling_kN: 0,
    flbDcr: 0,
    wlyDcr: 0,
    wlcDcr: 0,
    needsContinuityPlates: false,
    continuityTriggerFa: [],
    continuityTriggerEn: [],
    panelZoneDemand_Vpz_kN: 0,
    panelZoneCap_kN: 0,
    panelZoneDcr: 0,
    needsDoublerPlate: false,
    doublerThicknessReq_mm: 0,
    overallAdequateUnstiffened: false,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.beamMoment_Mr_kNm,
    inp.beamShear_Vr_kN,
    inp.beamDepth_db_mm,
    inp.beamFlangeThick_tfb_mm,
    inp.colDepth_dc_mm,
    inp.colFlangeWidth_bfc_mm,
    inp.colFlangeThick_tfc_mm,
    inp.colWebThick_twc_mm,
    inp.colFillet_kc_mm,
    inp.colFy_MPa,
    inp.colAxialRatio_PrPy,
    inp.colStoryShear_Vcol_kN,
  ];
  if (!allFinite(nums)) {
    return fail('ورودی عددی نامعتبر در محاسبه اتصال تیر به ستون.', 'Invalid numeric input in beam-to-column joint solver.');
  }
  if (
    inp.beamDepth_db_mm <= 2 * inp.beamFlangeThick_tfb_mm ||
    inp.colDepth_dc_mm <= 2 * inp.colFlangeThick_tfc_mm ||
    inp.colFlangeThick_tfc_mm <= 0 ||
    inp.colWebThick_twc_mm <= 0 ||
    inp.colFillet_kc_mm < inp.colFlangeThick_tfc_mm ||
    inp.colFy_MPa <= 100
  ) {
    return fail('ابعاد هندسی تیر/ستون (d > 2tf و kc >= tfc) یا مقاومت ستون نامعتبر است.', 'Invalid beam/column dimensions or column Fy.');
  }
  if (inp.beamMoment_Mr_kNm < 0 || inp.beamShear_Vr_kN < 0 || inp.colAxialRatio_PrPy < 0 || inp.colAxialRatio_PrPy >= 1.0 || inp.colStoryShear_Vcol_kN < 0) {
    return fail('بارهای تقاضا باید نامنفی و نسبت محوری ستون Pr/Py < 1.0 باشد.', 'Demands must be non-negative and column Pr/Py < 1.0.');
  }

  const E_MPa = 200000;
  const effectiveMoment_kNm = inp.jointType === 'simple_shear' ? 0 : inp.beamMoment_Mr_kNm;
  const leverArm_mm = inp.beamDepth_db_mm - inp.beamFlangeThick_tfb_mm;
  const flangeForce_Ff_kN = (effectiveMoment_kNm * 1000) / leverArm_mm;

  // 1) Column Flange Local Bending (AISC J10.1, phi=0.90, Omega=1.67)
  const rnFlb_kN = 6.25 * inp.colFy_MPa * inp.colFlangeThick_tfc_mm * inp.colFlangeThick_tfc_mm * 1e-3;
  const capFlangeLocalBending_kN = inp.format === 'LRFD' ? 0.90 * rnFlb_kN : rnFlb_kN / 1.67;

  // 2) Column Web Local Yielding at interior location (AISC J10.2, phi=1.00, Omega=1.50)
  const rnWly_kN = inp.colFy_MPa * inp.colWebThick_twc_mm * (5 * inp.colFillet_kc_mm + inp.beamFlangeThick_tfb_mm) * 1e-3;
  const capWebLocalYielding_kN = inp.format === 'LRFD' ? 1.00 * rnWly_kN : rnWly_kN / 1.50;

  // 3) Column Web Local Crippling at interior location (AISC J10.3 Eq. J10-4, phi=0.75, Omega=2.00)
  const lbOverD = inp.beamFlangeThick_tfb_mm / inp.colDepth_dc_mm;
  const twOverTf = inp.colWebThick_twc_mm / inp.colFlangeThick_tfc_mm;
  const rnWlc_kN =
    0.80 *
    inp.colWebThick_twc_mm *
    inp.colWebThick_twc_mm *
    (1 + 3 * lbOverD * Math.pow(twOverTf, 1.5)) *
    Math.sqrt((E_MPa * inp.colFy_MPa * inp.colFlangeThick_tfc_mm) / inp.colWebThick_twc_mm) *
    1e-3;
  const capWebCrippling_kN = inp.format === 'LRFD' ? 0.75 * rnWlc_kN : rnWlc_kN / 2.00;

  const flbDcr = capFlangeLocalBending_kN > 1e-6 ? flangeForce_Ff_kN / capFlangeLocalBending_kN : 0;
  const wlyDcr = capWebLocalYielding_kN > 1e-6 ? flangeForce_Ff_kN / capWebLocalYielding_kN : 0;
  const wlcDcr = capWebCrippling_kN > 1e-6 ? flangeForce_Ff_kN / capWebCrippling_kN : 0;

  const continuityTriggerFa: string[] = [];
  const continuityTriggerEn: string[] = [];
  if (flbDcr > 1.0) {
    continuityTriggerFa.push(`خمش موضعی بال ستون (J10.1: DCR = ${flbDcr.toFixed(2)})`);
    continuityTriggerEn.push(`Flange Local Bending (J10.1: DCR = ${flbDcr.toFixed(2)})`);
  }
  if (wlyDcr > 1.0) {
    continuityTriggerFa.push(`تسلیم موضعی جان ستون (J10.2: DCR = ${wlyDcr.toFixed(2)})`);
    continuityTriggerEn.push(`Web Local Yielding (J10.2: DCR = ${wlyDcr.toFixed(2)})`);
  }
  if (wlcDcr > 1.0) {
    continuityTriggerFa.push(`لهیدگی موضعی جان ستون (J10.3: DCR = ${wlcDcr.toFixed(2)})`);
    continuityTriggerEn.push(`Web Local Crippling (J10.3: DCR = ${wlcDcr.toFixed(2)})`);
  }
  const needsContinuityPlates = continuityTriggerFa.length > 0;

  // 4) Column Panel Zone Web Shear (AISC J10.6 — Eq. J10-9 / J10-10; phi=0.90, Omega=1.67)
  const panelZoneDemand_Vpz_kN = Math.max(0, inp.nFramingSides * flangeForce_Ff_kN - inp.colStoryShear_Vcol_kN);
  const axialFactor = inp.colAxialRatio_PrPy <= 0.40 ? 1.0 : Math.max(0.1, 1.4 - inp.colAxialRatio_PrPy);
  const rnPz_kN = 0.60 * inp.colFy_MPa * inp.colDepth_dc_mm * inp.colWebThick_twc_mm * axialFactor * 1e-3;
  const panelZoneCap_kN = inp.format === 'LRFD' ? 0.90 * rnPz_kN : rnPz_kN / 1.67;
  const panelZoneDcr = panelZoneCap_kN > 1e-6 ? panelZoneDemand_Vpz_kN / panelZoneCap_kN : 0;

  const needsDoublerPlate = panelZoneDcr > 1.0;
  const unitWebPzCapPerMm = panelZoneCap_kN / inp.colWebThick_twc_mm;
  const doublerThicknessReq_mm =
    needsDoublerPlate && unitWebPzCapPerMm > 1e-6
      ? Math.max(0, (panelZoneDemand_Vpz_kN - panelZoneCap_kN) / unitWebPzCapPerMm)
      : 0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (inp.jointType === 'simple_shear') {
    warningsFa.push('در اتصال ساده برشی (Shear Tab / Double Angle)، تنها برش جان منتقل می‌شود و لنگر خمشی بال صفر فرض شده است.');
    warningsEn.push('In a simple shear connection, only beam web shear transfers across the joint (flange couple = 0).');
  }
  if (needsContinuityPlates) {
    warningsFa.push('نصب ورق پیوستگی (Continuity Plate) هم‌تراز با هر دو بال تیر در داخل جان ستون الزامی است.');
    warningsEn.push('Full-depth Continuity Plates aligned with both beam flanges are required inside the column.');
  }
  if (needsDoublerPlate) {
    warningsFa.push(`برش چشمه اتصال از ظرفیت جان ستون عبور کرده است؛ ورق مضاعف (Doubler Plate) با حداقل ضخامت ${Math.ceil(doublerThicknessReq_mm)} mm الزامی است.`);
    warningsEn.push(`Panel-zone shear exceeds column web capacity; add a Doubler Plate of at least ${Math.ceil(doublerThicknessReq_mm)} mm thickness.`);
  }
  if (inp.colAxialRatio_PrPy > 0.40) {
    warningsFa.push(`به دلیل نیروی محوری بالای ستون (Pr/Py = ${inp.colAxialRatio_PrPy.toFixed(2)} > 0.40)، ظرفیت برشی چشمه اتصال با ضریب (1.4 - Pr/Py) = ${axialFactor.toFixed(2)} کاهش یافته است.`);
    warningsEn.push(`High column axial load (Pr/Py = ${inp.colAxialRatio_PrPy.toFixed(2)} > 0.40) reduces panel-zone shear capacity by (1.4 - Pr/Py) = ${axialFactor.toFixed(2)}.`);
  }

  return {
    ok: true,
    format: inp.format,
    jointType: inp.jointType,
    flangeForce_Ff_kN,
    capFlangeLocalBending_kN,
    capWebLocalYielding_kN,
    capWebCrippling_kN,
    flbDcr,
    wlyDcr,
    wlcDcr,
    needsContinuityPlates,
    continuityTriggerFa,
    continuityTriggerEn,
    panelZoneDemand_Vpz_kN,
    panelZoneCap_kN,
    panelZoneDcr,
    needsDoublerPlate,
    doublerThicknessReq_mm,
    overallAdequateUnstiffened: !needsContinuityPlates && !needsDoublerPlate,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 4. COLUMN BASE PLATE DESIGN (AISC J8 & DESIGN GUIDE 1)
// ============================================================================

export interface BasePlateInput {
  format: ConnectionDesignFormat;
  axialLoad_Pr_kN: number; // Pu or Pa
  colDepth_d_mm: number;
  colFlangeWidth_bf_mm: number;
  plateLength_N_mm: number; // parallel to column depth d
  plateWidth_B_mm: number; // parallel to column flange width bf
  plateThickness_tp_mm: number;
  plateFy_MPa: number;
  concreteFc_MPa: number;
  sqrtA2OverA1: number; // 1.0 to 2.0 (capped at 2.0 per AISC J8)
}

export interface BasePlateOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  format: ConnectionDesignFormat;
  plateArea_A1_mm2: number;
  bearingPressure_fp_MPa: number;
  concreteBearingCap_kN: number;
  bearingDcr: number;
  cantilever_m_mm: number;
  cantilever_n_mm: number;
  lambdaNPrime_mm: number;
  governingCantilever_l_mm: number;
  requiredThickness_tmin_mm: number;
  thicknessDcr: number; // (tmin / tp)^2 since M ∝ tp^2
  isAdequate: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function computeBasePlateDesign(inp: BasePlateInput): BasePlateOutput {
  const fail = (errorFa: string, errorEn: string): BasePlateOutput => ({
    ok: false,
    errorFa,
    errorEn,
    format: inp.format,
    plateArea_A1_mm2: 0,
    bearingPressure_fp_MPa: 0,
    concreteBearingCap_kN: 0,
    bearingDcr: 0,
    cantilever_m_mm: 0,
    cantilever_n_mm: 0,
    lambdaNPrime_mm: 0,
    governingCantilever_l_mm: 0,
    requiredThickness_tmin_mm: 0,
    thicknessDcr: 0,
    isAdequate: false,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.axialLoad_Pr_kN,
    inp.colDepth_d_mm,
    inp.colFlangeWidth_bf_mm,
    inp.plateLength_N_mm,
    inp.plateWidth_B_mm,
    inp.plateThickness_tp_mm,
    inp.plateFy_MPa,
    inp.concreteFc_MPa,
    inp.sqrtA2OverA1,
  ];
  if (!allFinite(nums)) {
    return fail('ورودی عددی نامعتبر در محاسبه صفحه‌ستون.', 'Invalid numeric input in base plate solver.');
  }
  if (
    inp.axialLoad_Pr_kN < 0 ||
    inp.colDepth_d_mm <= 0 ||
    inp.colFlangeWidth_bf_mm <= 0 ||
    inp.plateLength_N_mm < inp.colDepth_d_mm ||
    inp.plateWidth_B_mm < inp.colFlangeWidth_bf_mm ||
    inp.plateThickness_tp_mm <= 0 ||
    inp.plateFy_MPa <= 100 ||
    inp.concreteFc_MPa < 15
  ) {
    return fail('ابعاد صفحه‌ستون باید حداقل برابر ابعاد ستون (N >= d, B >= bf) و مصالح معتبر باشند.', 'Base plate must exceed column dimensions (N >= d, B >= bf) with valid material strengths.');
  }

  const confinement = Math.max(1.0, Math.min(2.0, inp.sqrtA2OverA1));
  const plateArea_A1_mm2 = inp.plateLength_N_mm * inp.plateWidth_B_mm;
  const bearingPressure_fp_MPa = (inp.axialLoad_Pr_kN * 1000) / plateArea_A1_mm2;

  // Concrete bearing strength AISC J8: Pp = 0.85 * f'c * A1 * sqrt(A2/A1) <= 1.7 * f'c * A1
  const Pp_kN = 0.85 * inp.concreteFc_MPa * plateArea_A1_mm2 * confinement * 1e-3;
  // phi_c = 0.65 (LRFD), Omega_c = 2.31 (ASD)
  const concreteBearingCap_kN = inp.format === 'LRFD' ? 0.65 * Pp_kN : Pp_kN / 2.31;
  const bearingDcr = concreteBearingCap_kN > 1e-6 ? inp.axialLoad_Pr_kN / concreteBearingCap_kN : 999;

  // Cantilever projections m, n, lambda*n' (AISC Design Guide 1)
  const cantilever_m_mm = (inp.plateLength_N_mm - 0.95 * inp.colDepth_d_mm) / 2;
  const cantilever_n_mm = (inp.plateWidth_B_mm - 0.80 * inp.colFlangeWidth_bf_mm) / 2;
  const nPrime = Math.sqrt(inp.colDepth_d_mm * inp.colFlangeWidth_bf_mm) / 4;
  const X_ratio = Math.min(
    1.0,
    ((4 * inp.colDepth_d_mm * inp.colFlangeWidth_bf_mm) / Math.pow(inp.colDepth_d_mm + inp.colFlangeWidth_bf_mm, 2)) *
      Math.min(1.0, bearingDcr)
  );
  const lambda = Math.min(1.0, (2 * Math.sqrt(X_ratio)) / (1 + Math.sqrt(Math.max(0, 1 - X_ratio))));
  const lambdaNPrime_mm = lambda * nPrime;
  const governingCantilever_l_mm = Math.max(cantilever_m_mm, cantilever_n_mm, lambdaNPrime_mm);

  // Required thickness: LRFD t_min = l * sqrt(2*Pu / (0.90*Fy*B*N)); ASD t_min = l * sqrt(3.33*Pa / (Fy*B*N))
  const requiredThickness_tmin_mm =
    inp.format === 'LRFD'
      ? governingCantilever_l_mm * Math.sqrt((2 * inp.axialLoad_Pr_kN * 1000) / (0.90 * inp.plateFy_MPa * plateArea_A1_mm2))
      : governingCantilever_l_mm * Math.sqrt((3.33 * inp.axialLoad_Pr_kN * 1000) / (inp.plateFy_MPa * plateArea_A1_mm2));

  const thicknessDcr = Math.pow(requiredThickness_tmin_mm / inp.plateThickness_tp_mm, 2);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (bearingDcr > 1.0) {
    warningsFa.push(`فشار اتکایی بتن (${bearingPressure_fp_MPa.toFixed(1)} MPa) از ظرفیت پی بیشتر است (DCR = ${bearingDcr.toFixed(2)})؛ ابعاد B و N را بزرگ کنید.`);
    warningsEn.push(`Concrete bearing demand exceeds capacity (DCR = ${bearingDcr.toFixed(2)}); enlarge plate dimensions B × N.`);
  }
  if (inp.plateThickness_tp_mm < requiredThickness_tmin_mm) {
    warningsFa.push(`ضخامت صفحه‌ستون (${inp.plateThickness_tp_mm} mm) کمتر از ضخامت لازم (${requiredThickness_tmin_mm.toFixed(1)} mm) است.`);
    warningsEn.push(`Base plate thickness (${inp.plateThickness_tp_mm} mm) is below required thickness (${requiredThickness_tmin_mm.toFixed(1)} mm).`);
  }
  if (inp.plateLength_N_mm - inp.colDepth_d_mm < 100 || inp.plateWidth_B_mm - inp.colFlangeWidth_bf_mm < 100) {
    warningsFa.push('حاشیه بیرون‌زدگی صفحه‌ستون کمتر از ۵۰ میلی‌متر در هر طرف است؛ فضای کافی برای نصب انکر بولت و آچار کنترل شود.');
    warningsEn.push('Plate overhang is under 50 mm per side; verify clearance for anchor rods and wrench swing.');
  }

  return {
    ok: true,
    format: inp.format,
    plateArea_A1_mm2,
    bearingPressure_fp_MPa,
    concreteBearingCap_kN,
    bearingDcr,
    cantilever_m_mm,
    cantilever_n_mm,
    lambdaNPrime_mm,
    governingCantilever_l_mm,
    requiredThickness_tmin_mm,
    thicknessDcr,
    isAdequate: bearingDcr <= 1.0 && inp.plateThickness_tp_mm >= requiredThickness_tmin_mm,
    warningsFa,
    warningsEn,
  };
}
