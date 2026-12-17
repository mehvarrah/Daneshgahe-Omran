/**
 * Steel Structures Faculty (fac06) — Phase 5 Analytical Engine
 * Member Design: Tension Members, Compression Columns (Flexural/Torsional/FTB),
 * Flexural Beams (3-Zone LTB, Cb, Web Shear, Deflection) & Beam-Columns (B1/B2, H1-1a/b)
 *
 * Pure TypeScript analytical engine (zero React/DOM dependencies).
 * Units: SI (mm, m, MPa = N/mm², kN, kN·m).
 * Single-Code Educational Basis: ANSI/AISC 360-22 (Chapters D, E, F, G, H, J4 & Appendix 8)
 * Supports LRFD and ASD cleanly without mixing load/resistance factors.
 *
 * Educational Analysis — Not a substitute for official code verification by a licensed engineer.
 */

export type SteelDesignFormat = 'LRFD' | 'ASD';

function allFinite(vals: number[]): boolean {
  return vals.every((v) => typeof v === 'number' && Number.isFinite(v));
}

// ============================================================================
// 1. TENSION MEMBERS ENGINE (AISC 360-22 Chapter D & Section J4.3)
// ============================================================================

export interface TensionMemberInput {
  format: SteelDesignFormat;
  Fy_MPa: number;
  Fu_MPa: number;
  Ag_mm2: number;
  t_mm: number;
  dBolt_mm: number;
  holeAllowance_mm: number; // Standard SI: 2 or 3 mm (clearance + damage allowance)
  nHolesStraight: number;
  nHolesStagger: number;
  nDiagSegments: number;
  staggerPitch_s_mm: number;
  gauge_g_mm: number;
  U_lag: number; // Shear lag factor (0 < U <= 1)
  Agv_mm2: number;
  Anv_mm2: number;
  Ant_mm2: number;
  Ubs: number; // 1.0 uniform tension, 0.5 non-uniform
  memberLength_m: number;
  rMin_mm: number;
  demand_kN: number; // Tu (LRFD) or Ta (ASD)
}

export type TensionGoverningState = 'gross_yielding' | 'net_rupture' | 'block_shear';

export interface TensionMemberOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  format: SteelDesignFormat;
  dEff_mm: number;
  AnStraight_mm2: number;
  AnStagger_mm2: number;
  governingPath: 'straight' | 'staggered';
  An_mm2: number;
  Ae_mm2: number;
  // Nominal capacities (kN)
  PnYield_kN: number;
  PnRupture_kN: number;
  RnBlockShear_kN: number;
  blockShearShearGov: 'shear_rupture' | 'shear_yielding';
  // Factored LRFD capacities (kN)
  lrfdYield_kN: number;
  lrfdRupture_kN: number;
  lrfdBlock_kN: number;
  lrfdGoverning_kN: number;
  // Allowable ASD capacities (kN)
  asdYield_kN: number;
  asdRupture_kN: number;
  asdBlock_kN: number;
  asdGoverning_kN: number;
  // Active format outputs
  activeYield_kN: number;
  activeRupture_kN: number;
  activeBlock_kN: number;
  activeGoverning_kN: number;
  governingState: TensionGoverningState;
  dcr: number;
  isAdequate: boolean;
  slendernessRatio: number;
  slendernessOk: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function computeTensionMemberDesign(inp: TensionMemberInput): TensionMemberOutput {
  const err = (errorFa: string, errorEn: string): TensionMemberOutput => ({
    ok: false,
    errorFa,
    errorEn,
    format: inp.format,
    dEff_mm: 0,
    AnStraight_mm2: 0,
    AnStagger_mm2: 0,
    governingPath: 'straight',
    An_mm2: 0,
    Ae_mm2: 0,
    PnYield_kN: 0,
    PnRupture_kN: 0,
    RnBlockShear_kN: 0,
    blockShearShearGov: 'shear_yielding',
    lrfdYield_kN: 0,
    lrfdRupture_kN: 0,
    lrfdBlock_kN: 0,
    lrfdGoverning_kN: 0,
    asdYield_kN: 0,
    asdRupture_kN: 0,
    asdBlock_kN: 0,
    asdGoverning_kN: 0,
    activeYield_kN: 0,
    activeRupture_kN: 0,
    activeBlock_kN: 0,
    activeGoverning_kN: 0,
    governingState: 'gross_yielding',
    dcr: 0,
    isAdequate: false,
    slendernessRatio: 0,
    slendernessOk: false,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.Fy_MPa,
    inp.Fu_MPa,
    inp.Ag_mm2,
    inp.t_mm,
    inp.dBolt_mm,
    inp.holeAllowance_mm,
    inp.nHolesStraight,
    inp.nHolesStagger,
    inp.nDiagSegments,
    inp.staggerPitch_s_mm,
    inp.gauge_g_mm,
    inp.U_lag,
    inp.Agv_mm2,
    inp.Anv_mm2,
    inp.Ant_mm2,
    inp.Ubs,
    inp.memberLength_m,
    inp.rMin_mm,
    inp.demand_kN,
  ];
  if (!allFinite(nums)) {
    return err('ورودی عددی نامعتبر در محاسبه عضو کششی.', 'Invalid numeric input in tension member solver.');
  }
  if (inp.Fy_MPa <= 100 || inp.Fu_MPa < inp.Fy_MPa) {
    return err('مقادیر مصالح نامعتبر است: F_y > 100 MPa و F_u >= F_y الزامی است.', 'Invalid material strengths: Fy > 100 MPa and Fu >= Fy required.');
  }
  if (inp.Ag_mm2 <= 0 || inp.t_mm <= 0 || inp.dBolt_mm <= 0 || inp.holeAllowance_mm < 0) {
    return err('مساحت ناخالص، ضخامت ورق و قطر پیچ باید مثبت باشند.', 'Gross area, thickness, and bolt diameter must be positive.');
  }
  if (inp.nHolesStraight < 0 || inp.nHolesStagger < 0 || inp.nDiagSegments < 0) {
    return err('تعداد سوراخ‌ها و گام‌های زیگزاگ نمی‌تواند منفی باشد.', 'Hole counts and diagonal segments cannot be negative.');
  }
  if (inp.nDiagSegments > 0 && inp.gauge_g_mm <= 0) {
    return err('برای مسیر زیگزاگ، فاصله عرضی گِیج (g) باید مثبت باشد.', 'Gauge spacing g must be positive for staggered bolt paths.');
  }
  if (inp.U_lag <= 0 || inp.U_lag > 1.0) {
    return err('ضریب تأخیر برش U باید در بازه (0, 1.0] باشد.', 'Shear lag factor U must lie in (0, 1.0].');
  }
  if (inp.Agv_mm2 < inp.Anv_mm2 || inp.Anv_mm2 < 0 || inp.Ant_mm2 < 0 || inp.Ubs <= 0 || inp.Ubs > 1.0) {
    return err('در برش بلوکی باید Agv >= Anv >= 0، Ant >= 0 و 0 < Ubs <= 1 برقرار باشد.', 'Block shear requires Agv >= Anv >= 0, Ant >= 0, and 0 < Ubs <= 1.');
  }
  if (inp.memberLength_m <= 0 || inp.rMin_mm <= 0 || inp.demand_kN < 0) {
    return err('طول عضو و شعاع ژیراسیون باید مثبت و بار تقاضا نامنفی باشد.', 'Member length and r_min must be positive, and demand non-negative.');
  }

  const dEff_mm = inp.dBolt_mm + inp.holeAllowance_mm;
  const AnStraight_mm2 = inp.Ag_mm2 - inp.nHolesStraight * dEff_mm * inp.t_mm;
  const staggerBonus =
    inp.nDiagSegments > 0 && inp.gauge_g_mm > 0
      ? inp.nDiagSegments * ((inp.staggerPitch_s_mm * inp.staggerPitch_s_mm) / (4 * inp.gauge_g_mm)) * inp.t_mm
      : 0;
  const AnStagger_mm2 =
    inp.nHolesStagger > 0
      ? inp.Ag_mm2 - inp.nHolesStagger * dEff_mm * inp.t_mm + staggerBonus
      : AnStraight_mm2;

  const governingPath: 'straight' | 'staggered' =
    inp.nHolesStagger > 0 && AnStagger_mm2 < AnStraight_mm2 ? 'staggered' : 'straight';
  const An_mm2 = Math.min(AnStraight_mm2, AnStagger_mm2);

  if (An_mm2 <= 0) {
    return err(
      'مساحت خالص مقطع (An) صفر یا منفی شد؛ عرض ورق را افزایش یا تعداد/قطر سوراخ‌ها را کاهش دهید.',
      'Net area An <= 0; increase plate width or reduce bolt hole deduction.'
    );
  }

  const Ae_mm2 = inp.U_lag * An_mm2;

  // Nominal capacities (kN)
  const PnYield_kN = inp.Fy_MPa * inp.Ag_mm2 * 1e-3;
  const PnRupture_kN = inp.Fu_MPa * Ae_mm2 * 1e-3;
  const bsShearRupture = (0.60 * inp.Fu_MPa * inp.Anv_mm2 + inp.Ubs * inp.Fu_MPa * inp.Ant_mm2) * 1e-3;
  const bsShearYield = (0.60 * inp.Fy_MPa * inp.Agv_mm2 + inp.Ubs * inp.Fu_MPa * inp.Ant_mm2) * 1e-3;
  const blockShearShearGov: 'shear_rupture' | 'shear_yielding' =
    bsShearRupture <= bsShearYield ? 'shear_rupture' : 'shear_yielding';
  const RnBlockShear_kN = Math.min(bsShearRupture, bsShearYield);

  // LRFD (phi_y = 0.90, phi_u = 0.75, phi_bs = 0.75)
  const lrfdYield_kN = 0.90 * PnYield_kN;
  const lrfdRupture_kN = 0.75 * PnRupture_kN;
  const lrfdBlock_kN = 0.75 * RnBlockShear_kN;
  const lrfdGoverning_kN = Math.min(lrfdYield_kN, lrfdRupture_kN, lrfdBlock_kN);

  // ASD (Omega_y = 1.67, Omega_u = 2.00, Omega_bs = 2.00)
  const asdYield_kN = PnYield_kN / 1.67;
  const asdRupture_kN = PnRupture_kN / 2.00;
  const asdBlock_kN = RnBlockShear_kN / 2.00;
  const asdGoverning_kN = Math.min(asdYield_kN, asdRupture_kN, asdBlock_kN);

  const activeYield_kN = inp.format === 'LRFD' ? lrfdYield_kN : asdYield_kN;
  const activeRupture_kN = inp.format === 'LRFD' ? lrfdRupture_kN : asdRupture_kN;
  const activeBlock_kN = inp.format === 'LRFD' ? lrfdBlock_kN : asdBlock_kN;
  const activeGoverning_kN = Math.min(activeYield_kN, activeRupture_kN, activeBlock_kN);

  let governingState: TensionGoverningState = 'gross_yielding';
  if (activeBlock_kN <= activeYield_kN && activeBlock_kN <= activeRupture_kN) {
    governingState = 'block_shear';
  } else if (activeRupture_kN <= activeYield_kN) {
    governingState = 'net_rupture';
  }

  const dcr = activeGoverning_kN > 1e-6 ? inp.demand_kN / activeGoverning_kN : 999;
  const slendernessRatio = (inp.memberLength_m * 1000) / inp.rMin_mm;
  const slendernessOk = slendernessRatio <= 300;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (dcr > 1.0) {
    warningsFa.push(`نسبت تقاضا به ظرفیت (DCR = ${dcr.toFixed(2)}) از ۱.۰۰ عبور کرده است؛ مقطع یا جزئیات اتصال کافی نیست.`);
    warningsEn.push(`Demand-to-Capacity Ratio (DCR = ${dcr.toFixed(2)}) exceeds 1.00; member or end connection is inadequate.`);
  }
  if (!slendernessOk) {
    warningsFa.push(`لاغری عضو کششی (L/r = ${slendernessRatio.toFixed(0)}) از حد توصیه‌شده ۳۰۰ در AISC D1 بیشتر است (خطر افتادگی و لرزش).`);
    warningsEn.push(`Tension slenderness L/r = ${slendernessRatio.toFixed(0)} exceeds the AISC D1 advisory limit of 300 (sag/vibration risk).`);
  }
  if (governingState === 'block_shear') {
    warningsFa.push('گسیختگی برش بلوکی (ترد و موضعی) پیش از تسلیم بدنه حاکم شده است؛ افزایش فاصله لبه یا گام پیچ‌ها را بررسی کنید.');
    warningsEn.push('Brittle block shear rupture governs ahead of ductile gross yielding; consider increasing end/pitch distances.');
  }

  return {
    ok: true,
    format: inp.format,
    dEff_mm,
    AnStraight_mm2,
    AnStagger_mm2,
    governingPath,
    An_mm2,
    Ae_mm2,
    PnYield_kN,
    PnRupture_kN,
    RnBlockShear_kN,
    blockShearShearGov,
    lrfdYield_kN,
    lrfdRupture_kN,
    lrfdBlock_kN,
    lrfdGoverning_kN,
    asdYield_kN,
    asdRupture_kN,
    asdBlock_kN,
    asdGoverning_kN,
    activeYield_kN,
    activeRupture_kN,
    activeBlock_kN,
    activeGoverning_kN,
    governingState,
    dcr,
    isAdequate: dcr <= 1.0,
    slendernessRatio,
    slendernessOk,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 2. COMPRESSION MEMBERS & BUCKLING MODES ENGINE (AISC 360-22 Chapter E3 & E4)
// ============================================================================

export type ColumnSymmetry = 'doubly_symmetric' | 'singly_symmetric_x' | 'closed_box';

export interface ColumnSectionPreset {
  id: string;
  name: string;
  labelFa: string;
  labelEn: string;
  symmetry: ColumnSymmetry;
  Ag_mm2: number;
  Ix_mm4: number;
  Iy_mm4: number;
  rx_mm: number;
  ry_mm: number;
  J_mm4: number;
  Cw_mm6: number;
  xo_mm: number; // shear center offset along symmetry x-axis
  bf_mm: number;
  tf_mm: number;
  h_mm: number;
  tw_mm: number;
  flangeLimitFactor: number; // 0.56 for I/channel flanges, 1.40 for HSS walls, 0.45 for cruciform/angle legs
}

export const STEEL_COLUMN_PRESETS: ColumnSectionPreset[] = [
  {
    id: 'heb240',
    name: 'HEB 240',
    labelFa: 'HEB 240 (بال‌پهن متقارن دوسویه)',
    labelEn: 'HEB 240 (Doubly Symmetric Wide-Flange)',
    symmetry: 'doubly_symmetric',
    Ag_mm2: 10600,
    Ix_mm4: 112.6e6,
    Iy_mm4: 39.23e6,
    rx_mm: 103.1,
    ry_mm: 60.8,
    J_mm4: 1.027e6,
    Cw_mm6: 4.869e11,
    xo_mm: 0,
    bf_mm: 240,
    tf_mm: 17,
    h_mm: 170,
    tw_mm: 10,
    flangeLimitFactor: 0.56,
  },
  {
    id: 'w310x97',
    name: 'W310×97',
    labelFa: 'W310×97 (ستون ساختمانی استاندارد AISC)',
    labelEn: 'W310×97 (Standard AISC Column)',
    symmetry: 'doubly_symmetric',
    Ag_mm2: 12300,
    Ix_mm4: 222.0e6,
    Iy_mm4: 72.9e6,
    rx_mm: 134.0,
    ry_mm: 76.7,
    J_mm4: 0.912e6,
    Cw_mm6: 1.56e12,
    xo_mm: 0,
    bf_mm: 305,
    tf_mm: 15.4,
    h_mm: 249,
    tw_mm: 9.9,
    flangeLimitFactor: 0.56,
  },
  {
    id: 'hss200',
    name: 'HSS 200×200×10',
    labelFa: 'قوطی HSS 200×200×10 (مقطع بسته مقاوم به پیچش)',
    labelEn: 'HSS 200×200×10 (Closed Box — High Torsion Rigidity)',
    symmetry: 'closed_box',
    Ag_mm2: 7600,
    Ix_mm4: 45.6e6,
    Iy_mm4: 45.6e6,
    rx_mm: 77.5,
    ry_mm: 77.5,
    J_mm4: 72.2e6,
    Cw_mm6: 0,
    xo_mm: 0,
    bf_mm: 200,
    tf_mm: 10,
    h_mm: 170,
    tw_mm: 10,
    flangeLimitFactor: 1.40,
  },
  {
    id: 'unp240',
    name: 'UNP 240',
    labelFa: 'ناودانی UNP 240 (تک‌تقارن — کمانش خمشی–پیچشی)',
    labelEn: 'UNP 240 Channel (Singly Symmetric — Flexural-Torsional)',
    symmetry: 'singly_symmetric_x',
    Ag_mm2: 4230,
    Ix_mm4: 36.0e6,
    Iy_mm4: 2.48e6,
    rx_mm: 92.2,
    ry_mm: 24.2,
    J_mm4: 0.221e6,
    Cw_mm6: 2.46e10,
    xo_mm: 44.5,
    bf_mm: 85,
    tf_mm: 13,
    h_mm: 190,
    tw_mm: 9.5,
    flangeLimitFactor: 0.56,
  },
  {
    id: 'cruciform220',
    name: 'Cruciform 220×10',
    labelFa: 'مقطع صلیبی باز 220×10 (حساس به کمانش پیچشی خالص)',
    labelEn: 'Open Cruciform 220×10 (Pure Torsional Buckling Demo)',
    symmetry: 'doubly_symmetric',
    Ag_mm2: 4300,
    Ix_mm4: 17.16e6,
    Iy_mm4: 17.16e6,
    rx_mm: 63.2,
    ry_mm: 63.2,
    J_mm4: 0.143e6,
    Cw_mm6: 0,
    xo_mm: 0,
    bf_mm: 220,
    tf_mm: 10,
    h_mm: 220,
    tw_mm: 10,
    flangeLimitFactor: 0.45,
  },
];

export interface CompressionColumnInput {
  format: SteelDesignFormat;
  presetId: string;
  Fy_MPa: number;
  E_GPa?: number;
  Lx_m: number;
  Kx: number;
  Ly_m: number;
  Ky: number;
  Lz_m: number;
  Kz: number;
  demand_kN: number; // Pu (LRFD) or Pa (ASD)
}

export type ColumnBucklingMode =
  | 'flexural_x'
  | 'flexural_y'
  | 'torsional'
  | 'flexural_torsional';

export interface ColumnCurvePoint {
  slenderness: number;
  Fcr_MPa: number;
  Fe_MPa: number;
}

export interface CompressionColumnOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  preset: ColumnSectionPreset;
  format: SteelDesignFormat;
  klrX: number;
  klrY: number;
  slendernessGov: number;
  slendernessLimit: number; // 4.71 * sqrt(E / Fy)
  Fex_MPa: number;
  Fey_MPa: number;
  Fez_MPa: number;
  FeFT_MPa: number | null; // only for singly symmetric
  FeGov_MPa: number;
  governingMode: ColumnBucklingMode;
  regime: 'inelastic' | 'elastic';
  Fcr_MPa: number;
  Pn_kN: number;
  lrfdPn_kN: number;
  asdPn_kN: number;
  activeCapacity_kN: number;
  dcr: number;
  isAdequate: boolean;
  lambdaFlange: number;
  lambdaFlangeLimit: number;
  flangeIsSlender: boolean;
  lambdaWeb: number;
  lambdaWebLimit: number;
  webIsSlender: boolean;
  curve: ColumnCurvePoint[];
  warningsFa: string[];
  warningsEn: string[];
}

export function computeCompressionColumnDesign(inp: CompressionColumnInput): CompressionColumnOutput {
  const preset = STEEL_COLUMN_PRESETS.find((p) => p.id === inp.presetId) ?? STEEL_COLUMN_PRESETS[0];
  const E_MPa = (inp.E_GPa ?? 200) * 1000;
  const G_MPa = E_MPa / (2 * (1 + 0.3)); // ~76,923 MPa (AISC uses 77,200 MPa)

  const fail = (errorFa: string, errorEn: string): CompressionColumnOutput => ({
    ok: false,
    errorFa,
    errorEn,
    preset,
    format: inp.format,
    klrX: 0,
    klrY: 0,
    slendernessGov: 0,
    slendernessLimit: 0,
    Fex_MPa: 0,
    Fey_MPa: 0,
    Fez_MPa: 0,
    FeFT_MPa: null,
    FeGov_MPa: 0,
    governingMode: 'flexural_y',
    regime: 'inelastic',
    Fcr_MPa: 0,
    Pn_kN: 0,
    lrfdPn_kN: 0,
    asdPn_kN: 0,
    activeCapacity_kN: 0,
    dcr: 0,
    isAdequate: false,
    lambdaFlange: 0,
    lambdaFlangeLimit: 0,
    flangeIsSlender: false,
    lambdaWeb: 0,
    lambdaWebLimit: 0,
    webIsSlender: false,
    curve: [],
    warningsFa: [],
    warningsEn: [],
  });

  if (!allFinite([inp.Fy_MPa, E_MPa, inp.Lx_m, inp.Kx, inp.Ly_m, inp.Ky, inp.Lz_m, inp.Kz, inp.demand_kN])) {
    return fail('ورودی عددی نامعتبر در تحلیل ستون.', 'Invalid numeric input for column analysis.');
  }
  if (inp.Fy_MPa <= 100 || E_MPa <= 50000) {
    return fail('تنش تسلیم و مدول الاستیسیته نامعتبر است.', 'Invalid Fy or E.');
  }
  if (inp.Lx_m <= 0 || inp.Ly_m <= 0 || inp.Lz_m <= 0 || inp.Kx <= 0 || inp.Ky <= 0 || inp.Kz <= 0 || inp.demand_kN < 0) {
    return fail('طول‌ها و ضرایب K باید مثبت و بار محوری نامنفی باشند.', 'Lengths and K factors must be positive; demand >= 0.');
  }

  const klrX = (inp.Kx * inp.Lx_m * 1000) / preset.rx_mm;
  const klrY = (inp.Ky * inp.Ly_m * 1000) / preset.ry_mm;
  const slendernessLimit = 4.71 * Math.sqrt(E_MPa / inp.Fy_MPa);

  const Fex_MPa = (Math.PI * Math.PI * E_MPa) / (klrX * klrX);
  const Fey_MPa = (Math.PI * Math.PI * E_MPa) / (klrY * klrY);

  // Torsional & Flexural-Torsional (AISC 360-22 Section E4)
  const r0Sq = preset.xo_mm * preset.xo_mm + (preset.Ix_mm4 + preset.Iy_mm4) / preset.Ag_mm2;
  const KzLz = inp.Kz * inp.Lz_m * 1000;
  const Fez_MPa =
    ((Math.PI * Math.PI * E_MPa * preset.Cw_mm6) / (KzLz * KzLz) + G_MPa * preset.J_mm4) /
    (preset.Ag_mm2 * r0Sq);

  let FeFT_MPa: number | null = null;
  if (preset.symmetry === 'singly_symmetric_x') {
    const H = 1 - (preset.xo_mm * preset.xo_mm) / r0Sq;
    const sum = Fex_MPa + Fez_MPa;
    const disc = Math.max(0, 1 - (4 * Fex_MPa * Fez_MPa * H) / (sum * sum));
    FeFT_MPa = (sum / (2 * H)) * (1 - Math.sqrt(disc));
  }

  // Determine governing elastic buckling stress Fe and mode
  let FeGov_MPa = Fey_MPa;
  let governingMode: ColumnBucklingMode = 'flexural_y';

  if (Fex_MPa < FeGov_MPa) {
    FeGov_MPa = Fex_MPa;
    governingMode = 'flexural_x';
  }
  if (preset.symmetry === 'doubly_symmetric' && Fez_MPa < FeGov_MPa) {
    FeGov_MPa = Fez_MPa;
    governingMode = 'torsional';
  }
  if (preset.symmetry === 'singly_symmetric_x' && FeFT_MPa !== null && FeFT_MPa < FeGov_MPa) {
    FeGov_MPa = FeFT_MPa;
    governingMode = 'flexural_torsional';
  }

  // Equivalent slenderness corresponding to governing Fe
  const slendernessGov = Math.sqrt((Math.PI * Math.PI * E_MPa) / FeGov_MPa);
  const ratioFyFe = inp.Fy_MPa / FeGov_MPa;
  const regime: 'inelastic' | 'elastic' = ratioFyFe <= 2.25 ? 'inelastic' : 'elastic';
  const Fcr_MPa = regime === 'inelastic' ? Math.pow(0.658, ratioFyFe) * inp.Fy_MPa : 0.877 * FeGov_MPa;

  const Pn_kN = Fcr_MPa * preset.Ag_mm2 * 1e-3;
  const lrfdPn_kN = 0.90 * Pn_kN;
  const asdPn_kN = Pn_kN / 1.67;
  const activeCapacity_kN = inp.format === 'LRFD' ? lrfdPn_kN : asdPn_kN;
  const dcr = activeCapacity_kN > 1e-6 ? inp.demand_kN / activeCapacity_kN : 999;

  // Local slenderness check (Table B4.1a)
  const lambdaFlange =
    preset.symmetry === 'closed_box'
      ? (preset.bf_mm - 3 * preset.tf_mm) / preset.tf_mm
      : preset.symmetry === 'singly_symmetric_x'
      ? preset.bf_mm / preset.tf_mm
      : preset.bf_mm / (2 * preset.tf_mm);
  const lambdaFlangeLimit = preset.flangeLimitFactor * Math.sqrt(E_MPa / inp.Fy_MPa);
  const flangeIsSlender = lambdaFlange > lambdaFlangeLimit;

  const lambdaWeb = preset.h_mm / preset.tw_mm;
  const lambdaWebLimit = (preset.symmetry === 'closed_box' ? 1.40 : 1.49) * Math.sqrt(E_MPa / inp.Fy_MPa);
  const webIsSlender = lambdaWeb > lambdaWebLimit;

  // Build curve for plotting Fcr vs KL/r
  const curve: ColumnCurvePoint[] = [];
  for (let s = 10; s <= 220; s += 5) {
    const fe = (Math.PI * Math.PI * E_MPa) / (s * s);
    const fcr = inp.Fy_MPa / fe <= 2.25 ? Math.pow(0.658, inp.Fy_MPa / fe) * inp.Fy_MPa : 0.877 * fe;
    curve.push({ slenderness: s, Fcr_MPa: fcr, Fe_MPa: Math.min(fe, inp.Fy_MPa * 2.2) });
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (Math.max(klrX, klrY) > 200) {
    warningsFa.push(`لاغری هندسی ستون (${Math.max(klrX, klrY).toFixed(1)}) از حد متعارف ۲۰۰ (AISC E2) بیشتر است.`);
    warningsEn.push(`Column slenderness (${Math.max(klrX, klrY).toFixed(1)}) exceeds the recommended limit of 200.`);
  }
  if (flangeIsSlender || webIsSlender) {
    warningsFa.push('حداقل یک جزء مقطع در فشار «لاغر» است؛ کاهش مساحت مؤثر مطابق بخش E7 آیین‌نامه AISC 360-22 الزامی است.');
    warningsEn.push('At least one compression element is slender; AISC Section E7 effective-width reduction is required.');
  }
  if (governingMode === 'torsional' || governingMode === 'flexural_torsional') {
    warningsFa.push('کمانش پیچشی / خمشی–پیچشی بر کمانش خمشی ساده حاکم شده است — اهمیت مقطع بسته یا مهار پیچشی (KzLz) را بررسی کنید.');
    warningsEn.push('Torsional / Flexural-Torsional buckling governs over pure flexural buckling — evaluate torsional bracing or closed HSS.');
  }
  if (dcr > 1.0) {
    warningsFa.push(`بار محوری تقاضا از ظرفیت ستون بیشتر است (DCR = ${dcr.toFixed(2)} > 1.00).`);
    warningsEn.push(`Axial demand exceeds column capacity (DCR = ${dcr.toFixed(2)} > 1.00).`);
  }

  return {
    ok: true,
    preset,
    format: inp.format,
    klrX,
    klrY,
    slendernessGov,
    slendernessLimit,
    Fex_MPa,
    Fey_MPa,
    Fez_MPa,
    FeFT_MPa,
    FeGov_MPa,
    governingMode,
    regime,
    Fcr_MPa,
    Pn_kN,
    lrfdPn_kN,
    asdPn_kN,
    activeCapacity_kN,
    dcr,
    isAdequate: dcr <= 1.0,
    lambdaFlange,
    lambdaFlangeLimit,
    flangeIsSlender,
    lambdaWeb,
    lambdaWebLimit,
    webIsSlender,
    curve,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 3. FLEXURAL BEAMS, 3-ZONE LTB, WEB SHEAR & DEFLECTION (AISC Chapters F & G)
// ============================================================================

export interface BeamSectionPreset {
  id: string;
  name: string;
  labelFa: string;
  labelEn: string;
  d_mm: number;
  bf_mm: number;
  tf_mm: number;
  tw_mm: number;
  h_mm: number; // clear web depth for shear
  Ix_mm4: number;
  Sx_mm3: number;
  Zx_mm3: number;
  ry_mm: number;
  J_mm4: number;
  ho_mm: number;
  rts_mm: number;
}

export const STEEL_BEAM_PRESETS: BeamSectionPreset[] = [
  {
    id: 'ipe300',
    name: 'IPE 300',
    labelFa: 'IPE 300 (تیر فرعی/اصلی رایج ساختمانی)',
    labelEn: 'IPE 300 (Standard Building Beam)',
    d_mm: 300,
    bf_mm: 150,
    tf_mm: 10.7,
    tw_mm: 7.1,
    h_mm: 248.6,
    Ix_mm4: 83.56e6,
    Sx_mm3: 557.1e3,
    Zx_mm3: 628.4e3,
    ry_mm: 33.5,
    J_mm4: 201e3,
    ho_mm: 289.3,
    rts_mm: 39.2,
  },
  {
    id: 'ipe400',
    name: 'IPE 400',
    labelFa: 'IPE 400 (تیر اصلی دهانه متوسط)',
    labelEn: 'IPE 400 (Medium-Span Primary Girder)',
    d_mm: 400,
    bf_mm: 180,
    tf_mm: 13.5,
    tw_mm: 8.6,
    h_mm: 331.0,
    Ix_mm4: 231.3e6,
    Sx_mm3: 1156e3,
    Zx_mm3: 1307e3,
    ry_mm: 39.5,
    J_mm4: 511e3,
    ho_mm: 386.5,
    rts_mm: 46.6,
  },
  {
    id: 'w460x74',
    name: 'W460×74',
    labelFa: 'W460×74 (تیر بال‌پهن دهانه بلند AISC)',
    labelEn: 'W460×74 (Long-Span Wide-Flange Girder)',
    d_mm: 457,
    bf_mm: 190,
    tf_mm: 14.5,
    tw_mm: 9.0,
    h_mm: 408,
    Ix_mm4: 333.0e6,
    Sx_mm3: 1460e3,
    Zx_mm3: 1650e3,
    ry_mm: 41.9,
    J_mm4: 517e3,
    ho_mm: 442.5,
    rts_mm: 49.4,
  },
  {
    id: 'w360x57',
    name: 'W360×57',
    labelFa: 'W360×57 (تیر ساختمانی متعادل)',
    labelEn: 'W360×57 (Balanced Structural Beam)',
    d_mm: 358,
    bf_mm: 172,
    tf_mm: 13.1,
    tw_mm: 7.9,
    h_mm: 312,
    Ix_mm4: 161.0e6,
    Sx_mm3: 897e3,
    Zx_mm3: 1010e3,
    ry_mm: 39.6,
    J_mm4: 334e3,
    ho_mm: 344.9,
    rts_mm: 45.7,
  },
];

export interface BeamFlexureInput {
  format: SteelDesignFormat;
  presetId: string;
  Fy_MPa: number;
  E_GPa?: number;
  Lb_m: number;
  Cb: number;
  momentDemand_kNm: number; // Mu or Ma
  shearDemand_kN: number; // Vu or Va
  span_m: number; // for live-load deflection check
  serviceLiveUDL_kNm: number; // unfactored live load w_L (kN/m)
}

export interface BeamLtbCurvePoint {
  Lb_m: number;
  Mn_Cb1_kNm: number;
  Mn_CbActive_kNm: number;
}

export interface BeamFlexureOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  preset: BeamSectionPreset;
  format: SteelDesignFormat;
  Mp_kNm: number;
  Mr_kNm: number;
  shapeFactor: number;
  Lp_m: number;
  Lr_m: number;
  ltbZone: 'plastic' | 'inelastic_ltb' | 'elastic_ltb';
  Mn_Cb1_kNm: number;
  Mn_kNm: number;
  lrfdMn_kNm: number;
  asdMn_kNm: number;
  activeMomentCap_kNm: number;
  momentDcr: number;
  // Web Shear (AISC G2)
  hOverTw: number;
  webShearLimit: number;
  Cv1: number;
  phiV: number;
  omegaV: number;
  Vn_kN: number;
  activeShearCap_kN: number;
  shearDcr: number;
  // Serviceability Deflection (L/360)
  deflectionLive_mm: number;
  deflectionLimit_mm: number;
  deflectionOk: boolean;
  isAdequate: boolean;
  ltbCurve: BeamLtbCurvePoint[];
  warningsFa: string[];
  warningsEn: string[];
}

export function computeCbFromQuarterPoints(Mmax: number, Ma: number, Mb: number, Mc: number): number {
  const mMax = Math.abs(Mmax);
  if (!allFinite([Mmax, Ma, Mb, Mc]) || mMax <= 1e-9) return 1.0;
  const denom = 2.5 * mMax + 3 * Math.abs(Ma) + 4 * Math.abs(Mb) + 3 * Math.abs(Mc);
  if (denom <= 1e-9) return 1.0;
  return Math.max(1.0, (12.5 * mMax) / denom);
}

export function computeBeamFlexureLtbShear(inp: BeamFlexureInput): BeamFlexureOutput {
  const preset = STEEL_BEAM_PRESETS.find((p) => p.id === inp.presetId) ?? STEEL_BEAM_PRESETS[0];
  const E_MPa = (inp.E_GPa ?? 200) * 1000;

  const fail = (errorFa: string, errorEn: string): BeamFlexureOutput => ({
    ok: false,
    errorFa,
    errorEn,
    preset,
    format: inp.format,
    Mp_kNm: 0,
    Mr_kNm: 0,
    shapeFactor: 0,
    Lp_m: 0,
    Lr_m: 0,
    ltbZone: 'plastic',
    Mn_Cb1_kNm: 0,
    Mn_kNm: 0,
    lrfdMn_kNm: 0,
    asdMn_kNm: 0,
    activeMomentCap_kNm: 0,
    momentDcr: 0,
    hOverTw: 0,
    webShearLimit: 0,
    Cv1: 1,
    phiV: 1,
    omegaV: 1.5,
    Vn_kN: 0,
    activeShearCap_kN: 0,
    shearDcr: 0,
    deflectionLive_mm: 0,
    deflectionLimit_mm: 0,
    deflectionOk: false,
    isAdequate: false,
    ltbCurve: [],
    warningsFa: [],
    warningsEn: [],
  });

  if (
    !allFinite([
      inp.Fy_MPa,
      E_MPa,
      inp.Lb_m,
      inp.Cb,
      inp.momentDemand_kNm,
      inp.shearDemand_kN,
      inp.span_m,
      inp.serviceLiveUDL_kNm,
    ])
  ) {
    return fail('ورودی عددی نامعتبر در محاسبه تیر فولادی.', 'Invalid numeric input for steel beam design.');
  }
  if (inp.Fy_MPa <= 100 || E_MPa <= 50000 || inp.Lb_m <= 0 || inp.Cb < 1.0 || inp.span_m <= 0) {
    return fail('مقادیر مصالح، طول مهارنشده Lb > 0، دهانه L > 0 و Cb >= 1.0 الزامی است.', 'Valid Fy, E, Lb > 0, span > 0, and Cb >= 1.0 required.');
  }
  if (inp.momentDemand_kNm < 0 || inp.shearDemand_kN < 0 || inp.serviceLiveUDL_kNm < 0) {
    return fail('مقادیر تقاضای لنگر، برش و بار زنده باید نامنفی باشند.', 'Moment, shear, and live load demands must be non-negative.');
  }

  const Mp_kNm = inp.Fy_MPa * preset.Zx_mm3 * 1e-6;
  const Mr_kNm = 0.70 * inp.Fy_MPa * preset.Sx_mm3 * 1e-6;
  const shapeFactor = preset.Zx_mm3 / preset.Sx_mm3;

  const Lp_mm = 1.76 * preset.ry_mm * Math.sqrt(E_MPa / inp.Fy_MPa);
  const term = preset.J_mm4 / (preset.Sx_mm3 * preset.ho_mm); // c = 1.0 for doubly symmetric I-shape
  const stressRatio = (0.70 * inp.Fy_MPa) / E_MPa;
  const Lr_mm =
    1.95 *
    preset.rts_mm *
    (E_MPa / (0.70 * inp.Fy_MPa)) *
    Math.sqrt(term + Math.sqrt(term * term + 6.76 * stressRatio * stressRatio));

  const evalMnAt = (lbMm: number, cb: number): number => {
    if (lbMm <= Lp_mm) return Mp_kNm;
    if (lbMm <= Lr_mm) {
      return Math.min(Mp_kNm, cb * (Mp_kNm - (Mp_kNm - Mr_kNm) * ((lbMm - Lp_mm) / (Lr_mm - Lp_mm))));
    }
    const slend = lbMm / preset.rts_mm;
    const Fcr =
      ((cb * Math.PI * Math.PI * E_MPa) / (slend * slend)) *
      Math.sqrt(1 + 0.078 * term * slend * slend);
    return Math.min(Mp_kNm, Fcr * preset.Sx_mm3 * 1e-6);
  };

  const Lb_mm = inp.Lb_m * 1000;
  const ltbZone: 'plastic' | 'inelastic_ltb' | 'elastic_ltb' =
    Lb_mm <= Lp_mm ? 'plastic' : Lb_mm <= Lr_mm ? 'inelastic_ltb' : 'elastic_ltb';
  const Mn_Cb1_kNm = evalMnAt(Lb_mm, 1.0);
  const Mn_kNm = evalMnAt(Lb_mm, inp.Cb);

  const lrfdMn_kNm = 0.90 * Mn_kNm;
  const asdMn_kNm = Mn_kNm / 1.67;
  const activeMomentCap_kNm = inp.format === 'LRFD' ? lrfdMn_kNm : asdMn_kNm;
  const momentDcr = activeMomentCap_kNm > 1e-6 ? inp.momentDemand_kNm / activeMomentCap_kNm : 999;

  // Web Shear (AISC 360-22 G2.1)
  const hOverTw = preset.h_mm / preset.tw_mm;
  const webShearLimit = 2.24 * Math.sqrt(E_MPa / inp.Fy_MPa);
  let Cv1 = 1.0;
  let phiV = 1.00;
  let omegaV = 1.50;
  if (hOverTw > webShearLimit) {
    phiV = 0.90;
    omegaV = 1.67;
    const kv = 5.34;
    const lim = 1.10 * Math.sqrt((kv * E_MPa) / inp.Fy_MPa);
    Cv1 = hOverTw <= lim ? 1.0 : lim / hOverTw;
  }
  const Aw = preset.d_mm * preset.tw_mm;
  const Vn_kN = 0.60 * inp.Fy_MPa * Aw * Cv1 * 1e-3;
  const activeShearCap_kN = inp.format === 'LRFD' ? phiV * Vn_kN : Vn_kN / omegaV;
  const shearDcr = activeShearCap_kN > 1e-6 ? inp.shearDemand_kN / activeShearCap_kN : 999;

  // Serviceability live-load deflection (simply supported UDL: 5 w L^4 / 384 E I)
  // w in kN/m = N/mm; L in mm; E in N/mm²; I in mm⁴ -> delta in mm
  const L_mm = inp.span_m * 1000;
  const deflectionLive_mm =
    (5 * inp.serviceLiveUDL_kNm * Math.pow(L_mm, 4)) / (384 * E_MPa * preset.Ix_mm4);
  const deflectionLimit_mm = L_mm / 360;
  const deflectionOk = deflectionLive_mm <= deflectionLimit_mm;

  // Generate LTB curve points
  const maxPlotLb = Math.max(Lr_mm / 1000 * 1.45, inp.Lb_m * 1.25, 8.0);
  const ltbCurve: BeamLtbCurvePoint[] = [];
  const steps = 48;
  for (let i = 0; i <= steps; i++) {
    const lb = (maxPlotLb * i) / steps;
    const lbMm = Math.max(10, lb * 1000);
    ltbCurve.push({
      Lb_m: lb,
      Mn_Cb1_kNm: evalMnAt(lbMm, 1.0),
      Mn_CbActive_kNm: evalMnAt(lbMm, inp.Cb),
    });
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (momentDcr > 1.0) {
    warningsFa.push(`ظرفیت خمشی تحت LTB ناکافی است (DCR خمش = ${momentDcr.toFixed(2)} > 1.00)؛ مهاربندی جانبی یا مقطع بزرگ‌تر لازم است.`);
    warningsEn.push(`Flexural capacity under LTB is insufficient (DCR = ${momentDcr.toFixed(2)} > 1.00); add lateral bracing or upsize section.`);
  }
  if (shearDcr > 1.0) {
    warningsFa.push(`برش جان از ظرفیت طراحی عبور کرده است (DCR برش = ${shearDcr.toFixed(2)} > 1.00).`);
    warningsEn.push(`Web shear demand exceeds shear resistance (DCR = ${shearDcr.toFixed(2)} > 1.00).`);
  }
  if (!deflectionOk) {
    warningsFa.push(`خیز بار زنده (${deflectionLive_mm.toFixed(1)} mm) از حد بهره‌برداری L/360 (${deflectionLimit_mm.toFixed(1)} mm) بیشتر است — کنترل بهره‌برداری حاکم شده!`);
    warningsEn.push(`Live-load deflection (${deflectionLive_mm.toFixed(1)} mm) exceeds L/360 (${deflectionLimit_mm.toFixed(1)} mm) — serviceability governs!`);
  }

  return {
    ok: true,
    preset,
    format: inp.format,
    Mp_kNm,
    Mr_kNm,
    shapeFactor,
    Lp_m: Lp_mm / 1000,
    Lr_m: Lr_mm / 1000,
    ltbZone,
    Mn_Cb1_kNm,
    Mn_kNm,
    lrfdMn_kNm,
    asdMn_kNm,
    activeMomentCap_kNm,
    momentDcr,
    hOverTw,
    webShearLimit,
    Cv1,
    phiV,
    omegaV,
    Vn_kN,
    activeShearCap_kN,
    shearDcr,
    deflectionLive_mm,
    deflectionLimit_mm,
    deflectionOk,
    isAdequate: momentDcr <= 1.0 && shearDcr <= 1.0 && deflectionOk,
    ltbCurve,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 4. BEAM-COLUMNS & SECOND-ORDER INTERACTION (AISC 360-22 Chapter H & App. 8)
// ============================================================================

export interface BeamColumnInput {
  format: SteelDesignFormat;
  axialMode: 'compression' | 'tension';
  Pr_kN: number; // Required axial load (Pu or Pa)
  Pc_kN: number; // Available axial capacity (phi*Pn or Pn/Omega)
  Mnt_x_kNm: number; // First-order no-translation moment about x
  Mlt_x_kNm: number; // First-order lateral-translation moment about x
  Mry_kNm: number; // Required (amplified) moment about weak axis y
  Mcx_kNm: number; // Available flexural capacity about x
  Mcy_kNm: number; // Available flexural capacity about y
  Cm: number; // Equivalent uniform moment factor (e.g. 0.6 - 0.4 M1/M2 or 0.85/1.0)
  Pe1_kN: number; // Elastic Euler load in bending plane (pi^2 E I* / (K1 L)^2)
  Pstory_kN: number; // Total story gravity load for B2
  PeStory_kN: number; // Story elastic lateral buckling load for B2
}

export interface BeamColumnOutput {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  format: SteelDesignFormat;
  axialMode: 'compression' | 'tension';
  alpha: number; // 1.0 for LRFD, 1.6 for ASD (AISC Appendix 8)
  B1: number;
  B2: number;
  Mrx_kNm: number;
  axialRatio: number; // Pr / Pc
  mxRatio: number; // Mrx / Mcx
  myRatio: number; // Mry / Mcy
  totalMomentRatio: number; // mxRatio + myRatio
  governingEquation: 'H1-1a' | 'H1-1b';
  interactionIndex: number;
  isAdequate: boolean;
  reservePercent: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function computeBeamColumnInteraction(inp: BeamColumnInput): BeamColumnOutput {
  const alpha = inp.format === 'LRFD' ? 1.0 : 1.6;
  const fail = (errorFa: string, errorEn: string): BeamColumnOutput => ({
    ok: false,
    errorFa,
    errorEn,
    format: inp.format,
    axialMode: inp.axialMode,
    alpha,
    B1: 1,
    B2: 1,
    Mrx_kNm: 0,
    axialRatio: 0,
    mxRatio: 0,
    myRatio: 0,
    totalMomentRatio: 0,
    governingEquation: 'H1-1a',
    interactionIndex: 0,
    isAdequate: false,
    reservePercent: 0,
    warningsFa: [],
    warningsEn: [],
  });

  const nums = [
    inp.Pr_kN,
    inp.Pc_kN,
    inp.Mnt_x_kNm,
    inp.Mlt_x_kNm,
    inp.Mry_kNm,
    inp.Mcx_kNm,
    inp.Mcy_kNm,
    inp.Cm,
    inp.Pe1_kN,
    inp.Pstory_kN,
    inp.PeStory_kN,
  ];
  if (!allFinite(nums)) {
    return fail('ورودی عددی نامعتبر در محاسبه تیرستون.', 'Invalid numeric input for beam-column interaction.');
  }
  if (inp.Pc_kN <= 0 || inp.Mcx_kNm <= 0 || inp.Mcy_kNm <= 0 || inp.Pe1_kN <= 0 || inp.PeStory_kN <= 0) {
    return fail('ظرفیت‌های Pc, Mcx, Mcy و بارهای کمانش Pe1, Pe,story باید مثبت باشند.', 'Capacities Pc, Mcx, Mcy and Euler loads Pe1, Pe_story must be positive.');
  }
  if (inp.Pr_kN < 0 || inp.Mnt_x_kNm < 0 || inp.Mlt_x_kNm < 0 || inp.Mry_kNm < 0 || inp.Pstory_kN < 0 || inp.Cm <= 0) {
    return fail('نیروها و لنگرهای تقاضا باید نامنفی و Cm > 0 باشد.', 'Demand forces/moments must be non-negative and Cm > 0.');
  }

  let B1 = 1.0;
  let B2 = 1.0;
  if (inp.axialMode === 'compression') {
    const den1 = 1 - (alpha * inp.Pr_kN) / inp.Pe1_kN;
    const den2 = 1 - (alpha * inp.Pstory_kN) / inp.PeStory_kN;
    if (den1 <= 0.02) {
      return fail(
        'ناپایداری مرتبه دوم در عضو (α·Pr ≥ Pe1): ضریب B1 واگرا شده است؛ ستون در صفحه خمش کمانش می‌کند.',
        'Member second-order instability (alpha·Pr >= Pe1): B1 diverges; column buckles in bending plane.'
      );
    }
    if (den2 <= 0.02) {
      return fail(
        'ناپایداری جانبی طبقه (α·Pstory ≥ Pe,story): ضریب B2 واگرا شده است؛ سختی جانبی قاب را افزایش دهید.',
        'Story sidesway instability (alpha·Pstory >= Pe_story): B2 diverges; increase lateral frame stiffness.'
      );
    }
    B1 = Math.max(1.0, inp.Cm / den1);
    B2 = Math.max(1.0, 1.0 / den2);
  }

  const Mrx_kNm = B1 * inp.Mnt_x_kNm + B2 * inp.Mlt_x_kNm;
  const axialRatio = inp.Pr_kN / inp.Pc_kN;
  const mxRatio = Mrx_kNm / inp.Mcx_kNm;
  const myRatio = inp.Mry_kNm / inp.Mcy_kNm;
  const totalMomentRatio = mxRatio + myRatio;

  const governingEquation: 'H1-1a' | 'H1-1b' = axialRatio >= 0.20 ? 'H1-1a' : 'H1-1b';
  const interactionIndex =
    governingEquation === 'H1-1a'
      ? axialRatio + (8 / 9) * totalMomentRatio
      : axialRatio / 2 + totalMomentRatio;

  const isAdequate = interactionIndex <= 1.0 && axialRatio <= 1.0;
  const reservePercent = (1.0 - interactionIndex) * 100;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (B2 > 1.50) {
    warningsFa.push(`ضریب بزرگ‌نمایی جانبی B2 = ${B2.toFixed(2)} از ۱.۵۰ بیشتر است؛ حساسیت P-Delta طبقه بحرانی است و تحلیل دقیق مرتبه دوم الزامی است.`);
    warningsEn.push(`Story sway multiplier B2 = ${B2.toFixed(2)} exceeds 1.50; severe P-Delta sensitivity requires rigorous second-order analysis.`);
  }
  if (!isAdequate) {
    warningsFa.push(`نسبت اندرکنش ${governingEquation} برابر ${interactionIndex.toFixed(3)} (> 1.00) است؛ مقطع تیرستون پاسخگو نیست.`);
    warningsEn.push(`Interaction ratio (${governingEquation}) = ${interactionIndex.toFixed(3)} (> 1.00); beam-column section is overstressed.`);
  }
  if (inp.axialMode === 'tension') {
    warningsFa.push('در عضو کششی–خمشی (AISC H1.2)، کشش باعث کاهش انحنای مرتبه دوم می‌شود (B1 = B2 = 1.0)، اما کنترل LTB در وجه فشاری خمش همچنان الزامی است.');
    warningsEn.push('For tension + bending (AISC H1.2), tension stiffens against P-delta (B1 = B2 = 1.0), while compression-flange LTB must still be verified.');
  }

  return {
    ok: true,
    format: inp.format,
    axialMode: inp.axialMode,
    alpha,
    B1,
    B2,
    Mrx_kNm,
    axialRatio,
    mxRatio,
    myRatio,
    totalMomentRatio,
    governingEquation,
    interactionIndex,
    isAdequate,
    reservePercent,
    warningsFa,
    warningsEn,
  };
}
