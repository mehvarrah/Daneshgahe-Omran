/**
 * Pure TypeScript analytical engine for Phase 8:
 * Industrial & Special Steel Structures (ST-14, Topics 155–165)
 *
 * Codes & Standards:
 * - ANSI/AISC 360-22 (Chapter F5: Slender-Web Flexure Rpg; Chapter G2/G3: Plate Girder Shear & Tension Field Action)
 * - ASCE/SEI 7-22 (Roof Snow Load, Wind Uplift Velocity Pressure, Overhead Crane Impact/Lateral/Longitudinal Loads)
 * - AISC Design Guide 7 / MBMA (Industrial Buildings, Purlins with Sag Rods & Crane Runway Girders)
 * - AISI S100-20 (North American Specification for Cold-Formed Steel — Winter Effective Width Method)
 *
 * Zero React or DOM dependencies. Consistent SI units (mm, m, MPa, kN, kN·m).
 */

export type IndustrialDesignMethod = 'LRFD' | 'ASD';
export type CraneServiceClass = 'LIGHT_A_B' | 'MODERATE_C' | 'HEAVY_D';
export type SpecialSteelTypologyId =
  | 'INDUSTRIAL_SHED'
  | 'STEEL_BRIDGE'
  | 'SPACE_FRAME'
  | 'LATTICE_TOWER'
  | 'TUBULAR_SHELL'
  | 'COLD_FORMED_CFS';

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid input: ${name} must be a finite positive number (received ${value}).`);
  }
}

function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid input: ${name} must be a finite non-negative number (received ${value}).`);
  }
}

/* ============================================================================
 * 1. PLATE GIRDER SHEAR (G2/G3 + TENSION FIELD ACTION) & FLEXURE (F5 R_pg)
 * ========================================================================== */

export interface PlateGirderInput {
  designMethod: IndustrialDesignMethod;
  hwMm: number; // Clear web depth h_w (mm)
  twMm: number; // Web thickness t_w (mm)
  bfMm: number; // Flange width b_f (mm)
  tfMm: number; // Flange thickness t_f (mm)
  stiffenerSpacingAMm: number; // Transverse stiffener spacing a (mm); 0 = unstiffened
  FyMpa: number; // Yield stress F_y (MPa)
  EMpa?: number; // Elastic modulus (default 200000 MPa)
  useTensionFieldAction?: boolean; // Enable AISC G2.2 TFA for eligible interior panels
  isEndPanel?: boolean; // End panels cannot rely on TFA per AISC G2.2
  appliedShearKn: number; // V_u (LRFD) or V_a (ASD)
  appliedMomentKnm: number; // M_u (LRFD) or M_a (ASD)
}

export interface PlateGirderResult {
  designMethod: IndustrialDesignMethod;
  webSlendernessHwTw: number; // h_w / t_w
  panelAspectRatioAHw: number | null; // a / h_w (null if unstiffened)
  isStiffened: boolean;
  kv: number; // Plate shear buckling coefficient
  limitYield1: number; // 1.10 * sqrt(kv * E / Fy)
  limitElastic2: number; // 1.37 * sqrt(kv * E / Fy)
  shearRegime: 'YIELDING' | 'INELASTIC_BUCKLING' | 'ELASTIC_BUCKLING';
  Cv1: number; // AISC G2.1b coefficient (no TFA)
  Cv2: number; // AISC G2.2 coefficient (for TFA)
  tfaEligible: boolean;
  tfaActive: boolean;
  tfaEligibilityNoteFa: string;
  AwMm2: number;
  VnNoTfaKn: number; // Nominal shear without TFA
  VnTfaKn: number; // Nominal shear with TFA (equals VnNoTfa if ineligible)
  VnGoverningKn: number;
  designShearCapKn: number; // phi_v * Vn (0.90) or Vn / Omega_v (1.67)
  tfaBonusPct: number; // % gain from Tension Field Action
  // Flexural slender-web bend-buckling (AISC F5)
  awRatio: number; // h_w * t_w / (b_f * t_f)
  lambdaRw: number; // 5.70 * sqrt(E / Fy)
  Rpg: number; // Bend-buckling reduction factor <= 1.0
  IxMm4: number;
  SxcMm3: number;
  MnFlexureKnm: number; // R_pg * F_y * S_xc
  flangeCoupleMomentEstKnm: number; // b_f * t_f * F_y * (h_w + t_f)
  designMomentCapKnm: number; // phi_b * Mn or Mn / Omega_b
  shearDcr: number;
  momentDcr: number;
  webSlendernessOk: boolean; // h_w / t_w <= 260 (or AISC F13.2 limit)
  overallPass: boolean;
}

export function computePlateGirderDesign(input: PlateGirderInput): PlateGirderResult {
  assertPositive(input.hwMm, 'hwMm');
  assertPositive(input.twMm, 'twMm');
  assertPositive(input.bfMm, 'bfMm');
  assertPositive(input.tfMm, 'tfMm');
  assertNonNegative(input.stiffenerSpacingAMm, 'stiffenerSpacingAMm');
  assertPositive(input.FyMpa, 'FyMpa');
  assertNonNegative(input.appliedShearKn, 'appliedShearKn');
  assertNonNegative(input.appliedMomentKnm, 'appliedMomentKnm');

  const E = input.EMpa ?? 200000;
  assertPositive(E, 'EMpa');

  const hw = input.hwMm;
  const tw = input.twMm;
  const bf = input.bfMm;
  const tf = input.tfMm;
  const Fy = input.FyMpa;

  const webSlendernessHwTw = hw / tw;
  const isStiffened = input.stiffenerSpacingAMm > 0;
  const panelAspectRatioAHw = isStiffened ? input.stiffenerSpacingAMm / hw : null;

  // AISC 360-22 G2.1b(2): kv = 5.34 for unstiffened webs or a/h > 3.0; else 5 + 5/(a/h)^2
  const kv =
    !isStiffened || panelAspectRatioAHw === null || panelAspectRatioAHw > 3.0
      ? 5.34
      : 5.0 + 5.0 / (panelAspectRatioAHw * panelAspectRatioAHw);

  const limitYield1 = 1.10 * Math.sqrt((kv * E) / Fy);
  const limitElastic2 = 1.37 * Math.sqrt((kv * E) / Fy);

  let shearRegime: 'YIELDING' | 'INELASTIC_BUCKLING' | 'ELASTIC_BUCKLING';
  let Cv1: number;
  let Cv2: number;

  if (webSlendernessHwTw <= limitYield1) {
    shearRegime = 'YIELDING';
    Cv1 = 1.0;
    Cv2 = 1.0;
  } else if (webSlendernessHwTw <= limitElastic2) {
    shearRegime = 'INELASTIC_BUCKLING';
    Cv1 = limitYield1 / webSlendernessHwTw;
    Cv2 = limitYield1 / webSlendernessHwTw;
  } else {
    shearRegime = 'ELASTIC_BUCKLING';
    Cv1 = (1.51 * kv * E) / (webSlendernessHwTw * webSlendernessHwTw * Fy);
    Cv2 = (1.51 * kv * E) / (webSlendernessHwTw * webSlendernessHwTw * Fy);
  }

  const AwMm2 = hw * tw;
  const AfMm2 = bf * tf;
  const webToFlangeAreaRatio = AwMm2 / AfMm2; // 2*Aw / (Afc + Aft) = Aw / Af for symmetric girder
  const VpKn = (0.60 * Fy * AwMm2) / 1000;
  const VnNoTfaKn = VpKn * Cv1;

  // AISC G2.2 Tension Field Action eligibility:
  // Interior panel, stiffened with a/h <= 3.0, and 2*Aw/(Afc+Aft) <= 2.5
  let tfaEligible = true;
  let tfaEligibilityNoteFa = 'واجد شرایط کنش میدان کششی (پانل میانی با a/hw ≤ 3.0 و نسبت جان به بال ≤ 2.5)';
  if (input.isEndPanel) {
    tfaEligible = false;
    tfaEligibilityNoteFa = 'پانل انتهایی تکیه‌گاهی مجاز به استفاده از میدان کششی (TFA) نیست (AISC G2.2).';
  } else if (!isStiffened || panelAspectRatioAHw === null || panelAspectRatioAHw > 3.0) {
    tfaEligible = false;
    tfaEligibilityNoteFa = 'برای فعال‌شدن میدان کششی باید سخت‌کننده عرضی با نسبت a/hw ≤ 3.0 نصب شود.';
  } else if (webToFlangeAreaRatio > 2.5) {
    tfaEligible = false;
    tfaEligibilityNoteFa = 'نسبت مساحت جان به بال از ۲.۵ بیشتر است (بال‌ها قادر به مهار میدان کششی نیستند).';
  }

  let VnTfaKn = VnNoTfaKn;
  if (tfaEligible && panelAspectRatioAHw !== null && webSlendernessHwTw > limitYield1) {
    const tfaTerm = (1 - Cv2) / (1.15 * Math.sqrt(1 + panelAspectRatioAHw * panelAspectRatioAHw));
    VnTfaKn = VpKn * Math.min(1.0, Cv2 + tfaTerm);
  }

  const tfaActive = Boolean(input.useTensionFieldAction && tfaEligible);
  const VnGoverningKn = tfaActive ? VnTfaKn : VnNoTfaKn;
  const tfaBonusPct =
    VnNoTfaKn > 0 && tfaActive ? ((VnTfaKn - VnNoTfaKn) / VnNoTfaKn) * 100 : 0;

  // Flexural slender-web bend-buckling factor R_pg (AISC 360-22 Eq. F5-6)
  const awRatio = Math.min(10, AwMm2 / AfMm2);
  const lambdaRw = 5.70 * Math.sqrt(E / Fy);
  const Rpg =
    webSlendernessHwTw <= lambdaRw
      ? 1.0
      : Math.max(
          0.5,
          Math.min(
            1.0,
            1.0 - (awRatio / (1200 + 300 * awRatio)) * (webSlendernessHwTw - lambdaRw)
          )
        );

  // Doubly symmetric plate girder section properties
  const dTotal = hw + 2 * tf;
  const IxWeb = (tw * Math.pow(hw, 3)) / 12;
  const IxFlanges = 2 * ((bf * Math.pow(tf, 3)) / 12 + bf * tf * Math.pow((hw + tf) / 2, 2));
  const IxMm4 = IxWeb + IxFlanges;
  const SxcMm3 = IxMm4 / (dTotal / 2);

  const MnFlexureKnm = (Rpg * Fy * SxcMm3) / 1e6;
  const flangeCoupleMomentEstKnm = (bf * tf * Fy * (hw + tf)) / 1e6;

  // LRFD vs ASD safety factors (AISC 360-22: phi = 0.90, Omega = 1.67 for stiffened plate girders)
  const isLrfd = input.designMethod === 'LRFD';
  const designShearCapKn = isLrfd ? 0.90 * VnGoverningKn : VnGoverningKn / 1.67;
  const designMomentCapKnm = isLrfd ? 0.90 * MnFlexureKnm : MnFlexureKnm / 1.67;

  const shearDcr = designShearCapKn > 0 ? input.appliedShearKn / designShearCapKn : 99;
  const momentDcr = designMomentCapKnm > 0 ? input.appliedMomentKnm / designMomentCapKnm : 99;

  // AISC F13.2 maximum web slenderness check
  const maxHwTwLimit =
    !isStiffened || (panelAspectRatioAHw !== null && panelAspectRatioAHw > 1.5)
      ? Math.min(260, 11.7 * Math.sqrt(E / Fy))
      : 12.0 * Math.sqrt(E / Fy);
  const webSlendernessOk = webSlendernessHwTw <= maxHwTwLimit;

  return {
    designMethod: input.designMethod,
    webSlendernessHwTw,
    panelAspectRatioAHw,
    isStiffened,
    kv,
    limitYield1,
    limitElastic2,
    shearRegime,
    Cv1,
    Cv2,
    tfaEligible,
    tfaActive,
    tfaEligibilityNoteFa,
    AwMm2,
    VnNoTfaKn,
    VnTfaKn,
    VnGoverningKn,
    designShearCapKn,
    tfaBonusPct,
    awRatio,
    lambdaRw,
    Rpg,
    IxMm4,
    SxcMm3,
    MnFlexureKnm,
    flangeCoupleMomentEstKnm,
    designMomentCapKnm,
    shearDcr,
    momentDcr,
    webSlendernessOk,
    overallPass: webSlendernessOk && shearDcr <= 1.0 && momentDcr <= 1.0,
  };
}

/* ============================================================================
 * 2. INDUSTRIAL SHED SNOW/WIND UPLIFT & BIAXIAL SLOPED PURLIN WITH SAG RODS
 * ========================================================================== */

export interface ShedPurlinInput {
  designMethod: IndustrialDesignMethod;
  frameBaySpacingM: number; // Distance between portal frames B (m), e.g., 6.0 m
  purlinSpacingM: number; // Tributary width s_p (m), e.g., 1.5 m
  roofSlopeDeg: number; // Pitch angle theta (deg), typically 6°..25°
  deadLoadKnM2: number; // Roof sheeting + purlin + insulation D (kN/m^2), e.g., 0.25
  groundSnowPgKnM2: number; // Ground snow load p_g (kN/m^2), e.g., 1.5
  windSpeedMs: number; // Basic 3-sec gust wind speed V (m/s), e.g., 38 m/s
  windSuctionCp?: number; // Net roof wind suction coeff (magnitude, default 0.90)
  exposureFactorCe?: number; // Snow exposure factor (default 1.0)
  numSagRods: 0 | 1 | 2; // Intermediate sag rods dividing weak-axis span
  purlinSxCm3: number; // Strong-axis elastic modulus S_x (cm^3), e.g., 95 cm^3 (Z200/IPE160)
  purlinSyCm3: number; // Weak-axis elastic modulus S_y (cm^3), e.g., 16 cm^3
  purlinFyMpa: number; // Yield stress (MPa), e.g., 240 or 345
}

export interface ShedPurlinResult {
  roofSnowPsKnM2: number; // p_s = 0.7 * Ce * Ct * Is * pg * Cs
  windVelocityPressureQhKnM2: number; // q_h = 0.613 * Kz * Kzt * Kd * V^2 / 1000
  windUpliftSuctionKnM2: number; // q_h * |Cp|
  netUpliftComboKnM2: number; // Negative means net upward suction reversal!
  hasWindUpliftReversal: boolean;
  factoredGravitySurfaceKnM2: number; // 1.2D + 1.6S (LRFD) or D + S (ASD)
  purlinLineLoadKnPerM: number; // w = q_grav * s_p
  strongAxisLoadWyKnPerM: number; // w * cos(theta)
  weakAxisLoadWxKnPerM: number; // w * sin(theta)
  weakAxisSpanLyM: number; // B / (numSagRods + 1)
  momentMxKnm: number; // wy * B^2 / 8
  momentMyKnm: number; // wx * Ly^2 / 8
  momentMyNoSagKnm: number; // Reference weak-axis moment without sag rods
  weakMomentReductionPct: number; // % reduction due to sag rods (0%, 75%, 88.9%)
  capMxKnm: number;
  capMyKnm: number;
  biaxialInteractionIndex: number; // Mx/Mcx + My/Mcy
  pass: boolean;
}

export function computeIndustrialShedPurlin(input: ShedPurlinInput): ShedPurlinResult {
  assertPositive(input.frameBaySpacingM, 'frameBaySpacingM');
  assertPositive(input.purlinSpacingM, 'purlinSpacingM');
  assertNonNegative(input.deadLoadKnM2, 'deadLoadKnM2');
  assertNonNegative(input.groundSnowPgKnM2, 'groundSnowPgKnM2');
  assertNonNegative(input.windSpeedMs, 'windSpeedMs');
  assertPositive(input.purlinSxCm3, 'purlinSxCm3');
  assertPositive(input.purlinSyCm3, 'purlinSyCm3');
  assertPositive(input.purlinFyMpa, 'purlinFyMpa');
  if (!Number.isFinite(input.roofSlopeDeg) || input.roofSlopeDeg < 0 || input.roofSlopeDeg > 45) {
    throw new Error(`Invalid input: roofSlopeDeg must be between 0 and 45 deg (received ${input.roofSlopeDeg}).`);
  }

  const Ce = input.exposureFactorCe ?? 1.0;
  const Cp = Math.abs(input.windSuctionCp ?? 0.90);
  const thetaRad = (input.roofSlopeDeg * Math.PI) / 180;

  // ASCE 7 roof slope factor Cs (unobstructed slippery metal roof starts reducing above 15 deg)
  const Cs =
    input.roofSlopeDeg <= 15
      ? 1.0
      : Math.max(0.2, 1.0 - (input.roofSlopeDeg - 15) / 55);
  const roofSnowPsKnM2 = 0.7 * Ce * 1.0 * 1.0 * input.groundSnowPgKnM2 * Cs;

  // ASCE 7 Velocity pressure q_h (Kz=0.90 Exposure C ~9m eave, Kzt=1.0, Kd=0.85)
  const windVelocityPressureQhKnM2 =
    (0.613 * 0.90 * 1.0 * 0.85 * input.windSpeedMs * input.windSpeedMs) / 1000;
  const windUpliftSuctionKnM2 = windVelocityPressureQhKnM2 * Cp;

  const isLrfd = input.designMethod === 'LRFD';
  // Uplift reversal combination: 0.9D - 1.0W (LRFD) or 0.6D - 0.6W (ASD)
  const netUpliftComboKnM2 = isLrfd
    ? 0.9 * input.deadLoadKnM2 - 1.0 * windUpliftSuctionKnM2
    : 0.6 * input.deadLoadKnM2 - 0.6 * windUpliftSuctionKnM2;
  const hasWindUpliftReversal = netUpliftComboKnM2 < 0;

  // Controlling downward gravity load (1.2D + 1.6S vs D + S)
  const factoredGravitySurfaceKnM2 = isLrfd
    ? 1.2 * input.deadLoadKnM2 + 1.6 * roofSnowPsKnM2
    : input.deadLoadKnM2 + roofSnowPsKnM2;

  const purlinLineLoadKnPerM = factoredGravitySurfaceKnM2 * input.purlinSpacingM;
  const strongAxisLoadWyKnPerM = purlinLineLoadKnPerM * Math.cos(thetaRad);
  const weakAxisLoadWxKnPerM = purlinLineLoadKnPerM * Math.sin(thetaRad);

  const B = input.frameBaySpacingM;
  const weakAxisSpanLyM = B / (input.numSagRods + 1);

  const momentMxKnm = (strongAxisLoadWyKnPerM * B * B) / 8;
  const momentMyKnm = (weakAxisLoadWxKnPerM * weakAxisSpanLyM * weakAxisSpanLyM) / 8;
  const momentMyNoSagKnm = (weakAxisLoadWxKnPerM * B * B) / 8;
  const weakMomentReductionPct =
    momentMyNoSagKnm > 0 ? ((momentMyNoSagKnm - momentMyKnm) / momentMyNoSagKnm) * 100 : 0;

  // Elastic yield flexural capacity (conservative for cold-formed/rolled purlins)
  const MnxKnm = (input.purlinFyMpa * (input.purlinSxCm3 * 1000)) / 1e6;
  const MnyKnm = (input.purlinFyMpa * (input.purlinSyCm3 * 1000)) / 1e6;

  const capMxKnm = isLrfd ? 0.90 * MnxKnm : MnxKnm / 1.67;
  const capMyKnm = isLrfd ? 0.90 * MnyKnm : MnyKnm / 1.67;

  const biaxialInteractionIndex = momentMxKnm / capMxKnm + momentMyKnm / capMyKnm;

  return {
    roofSnowPsKnM2,
    windVelocityPressureQhKnM2,
    windUpliftSuctionKnM2,
    netUpliftComboKnM2,
    hasWindUpliftReversal,
    factoredGravitySurfaceKnM2,
    purlinLineLoadKnPerM,
    strongAxisLoadWyKnPerM,
    weakAxisLoadWxKnPerM,
    weakAxisSpanLyM,
    momentMxKnm,
    momentMyKnm,
    momentMyNoSagKnm,
    weakMomentReductionPct,
    capMxKnm,
    capMyKnm,
    biaxialInteractionIndex,
    pass: biaxialInteractionIndex <= 1.0,
  };
}

/* ============================================================================
 * 3. OVERHEAD BRIDGE CRANE RUNWAY GIRDER (AISC DESIGN GUIDE 7 / ASCE 7 4.9)
 * ========================================================================== */

export interface CraneGirderInput {
  designMethod: IndustrialDesignMethod;
  craneCapacityTon: number; // Lifted rated load Q (metric tons), e.g., 20 ton
  trolleyHoistTon: number; // Trolley + hoist weight Wt (metric tons), e.g., 3.5 ton
  bridgeSelfWeightTon: number; // Crane bridge beam weight Wb (metric tons), e.g., 9.0 ton
  wheelBaseM: number; // Distance between the 2 end-truck wheels s_w (m), e.g., 3.0 m
  runwaySpanM: number; // Column bay spacing L_c (m), e.g., 6.0 m
  girderIxCm4: number; // Strong-axis moment of inertia I_x (cm^4), e.g., 57900 cm^4 (IPE 500 + cap)
  girderSxCm3: number; // Elastic section modulus S_x (cm^3), e.g., 2250 cm^3
  girderFyMpa: number; // Yield stress (MPa)
  serviceClass: CraneServiceClass; // Governs vertical deflection limit (L/600 vs L/800)
}

export interface CraneGirderResult {
  staticMaxWheelKn: number; // P_static per wheel on governing rail
  impactFactorPct: number; // 25% vertical impact per ASCE 7 Sec 4.9
  verticalWheelWithImpactKn: number; // 1.25 * P_static
  lateralSideThrustPerWheelKn: number; // 20% of (Q + Wt) distributed to 2 wheels on rail
  longitudinalBrakingKn: number; // 10% of max wheel loads (2 * P_static)
  maxServiceMomentKnm: number; // Barré moving-load theorem (with impact)
  factoredDesignMomentKnm: number; // 1.6 * M_crane (LRFD) or 1.0 * M_crane (ASD)
  maxServiceShearKn: number; // Max support shear (with impact)
  designMomentCapKnm: number;
  momentDcr: number;
  staticDeflectionMm: number; // Service deflection WITHOUT impact (AISC DG7 convention)
  deflectionLimitMm: number; // L/600 (Class A/B/C) or L/800 (Class D)
  deflectionRatioDenom: number; // 600 or 800
  deflectionPass: boolean;
  overallPass: boolean;
}

export function computeOverheadCraneGirder(input: CraneGirderInput): CraneGirderResult {
  assertPositive(input.craneCapacityTon, 'craneCapacityTon');
  assertPositive(input.trolleyHoistTon, 'trolleyHoistTon');
  assertPositive(input.bridgeSelfWeightTon, 'bridgeSelfWeightTon');
  assertPositive(input.wheelBaseM, 'wheelBaseM');
  assertPositive(input.runwaySpanM, 'runwaySpanM');
  assertPositive(input.girderIxCm4, 'girderIxCm4');
  assertPositive(input.girderSxCm3, 'girderSxCm3');
  assertPositive(input.girderFyMpa, 'girderFyMpa');

  const g = 9.81; // kN per metric ton
  const Q_kn = input.craneCapacityTon * g;
  const Wt_kn = input.trolleyHoistTon * g;
  const Wb_kn = input.bridgeSelfWeightTon * g;

  // Governing rail reaction when trolley sits at minimum approach (~90% of Q+Wt + 50% of Wb), split to 2 wheels
  const staticRailTotalKn = 0.90 * (Q_kn + Wt_kn) + 0.50 * Wb_kn;
  const staticMaxWheelKn = staticRailTotalKn / 2;

  // ASCE 7 Section 4.9: Electric powered bridge crane impact = +25%, lateral = 20%*(Q+Wt), longitudinal = 10% of max wheel loads
  const impactFactorPct = 25;
  const verticalWheelWithImpactKn = staticMaxWheelKn * 1.25;
  const lateralSideThrustPerWheelKn = (0.20 * (Q_kn + Wt_kn)) / 2;
  const longitudinalBrakingKn = 0.10 * (2 * staticMaxWheelKn);

  const L = input.runwaySpanM;
  const sw = input.wheelBaseM;

  // Exact Barré theorem for 2 equal moving wheels spaced at s_w on simply supported span L
  const maxServiceMomentKnm =
    sw < 0.5858 * L
      ? (verticalWheelWithImpactKn / (2 * L)) * Math.pow(L - sw / 2, 2)
      : (verticalWheelWithImpactKn * L) / 4;

  const maxServiceShearKn =
    sw < L ? verticalWheelWithImpactKn * (2 - sw / L) : verticalWheelWithImpactKn;

  const isLrfd = input.designMethod === 'LRFD';
  const factoredDesignMomentKnm = isLrfd ? 1.6 * maxServiceMomentKnm : maxServiceMomentKnm;
  const MnKnm = (input.girderFyMpa * (input.girderSxCm3 * 1000)) / 1e6;
  const designMomentCapKnm = isLrfd ? 0.90 * MnKnm : MnKnm / 1.67;
  const momentDcr = factoredDesignMomentKnm / designMomentCapKnm;

  // Service vertical deflection WITHOUT impact (AISC DG7): two static wheels straddling midspan symmetrically
  // For two equal loads P at distance a = (L - sw)/2 from each support:
  // delta_mid = P * a * (3*L^2 - 4*a^2) / (24 * E * I)
  const E = 200000; // MPa = N/mm^2
  const IxMm4 = input.girderIxCm4 * 1e4;
  const Lmm = L * 1000;
  const swMm = sw * 1000;
  const PstaticN = staticMaxWheelKn * 1000;

  let staticDeflectionMm: number;
  if (swMm < Lmm) {
    const aMm = (Lmm - swMm) / 2;
    const deltaTwoWheels =
      (PstaticN * aMm * (3 * Lmm * Lmm - 4 * aMm * aMm)) / (24 * E * IxMm4);
    const deltaSingleWheel = (PstaticN * Math.pow(Lmm, 3)) / (48 * E * IxMm4);
    staticDeflectionMm = Math.max(deltaTwoWheels, deltaSingleWheel);
  } else {
    staticDeflectionMm = (PstaticN * Math.pow(Lmm, 3)) / (48 * E * IxMm4);
  }

  const deflectionRatioDenom = input.serviceClass === 'HEAVY_D' ? 800 : 600;
  const deflectionLimitMm = Lmm / deflectionRatioDenom;
  const deflectionPass = staticDeflectionMm <= deflectionLimitMm;

  return {
    staticMaxWheelKn,
    impactFactorPct,
    verticalWheelWithImpactKn,
    lateralSideThrustPerWheelKn,
    longitudinalBrakingKn,
    maxServiceMomentKnm,
    factoredDesignMomentKnm,
    maxServiceShearKn,
    designMomentCapKnm,
    momentDcr,
    staticDeflectionMm,
    deflectionLimitMm,
    deflectionRatioDenom,
    deflectionPass,
    overallPass: momentDcr <= 1.0 && deflectionPass,
  };
}

/* ============================================================================
 * 4. COLD-FORMED STEEL (AISI S100 WINTER EFFECTIVE WIDTH) + SPECIAL TYPOLOGIES
 * ========================================================================== */

export interface CfsEffectiveWidthInput {
  flatWidthBMm: number; // Flat element width w (mm), e.g., 150 mm
  thicknessTMm: number; // Sheet thickness t (mm), e.g., 1.5 mm
  FyMpa: number; // Yield stress (MPa), e.g., 345 MPa
  plateBucklingCoeffK?: number; // k = 4.0 stiffened web/flange, 0.43 unstiffened lip
  EMpa?: number; // 203000 MPa (AISI S100 standard) or 200000 MPa
}

export interface CfsEffectiveWidthResult {
  slendernessBT: number;
  elasticLocalBucklingFcrMpa: number;
  lambdaC: number; // sqrt(Fy / Fcr)
  rhoReductionFactor: number; // Winter rho <= 1.0
  effectiveWidthBeffMm: number; // rho * b
  ineffectiveCoreWidthMm: number; // b - b_eff (buckled central strip)
  grossCapacityKn: number; // b * t * Fy
  effectiveCapacityKn: number; // b_eff * t * Fy
  capacityRetentionPct: number;
  isFullyEffective: boolean;
}

export function computeCfsWinterEffectiveWidth(input: CfsEffectiveWidthInput): CfsEffectiveWidthResult {
  assertPositive(input.flatWidthBMm, 'flatWidthBMm');
  assertPositive(input.thicknessTMm, 'thicknessTMm');
  assertPositive(input.FyMpa, 'FyMpa');

  const k = input.plateBucklingCoeffK ?? 4.0;
  const E = input.EMpa ?? 203000;
  const nu = 0.30;
  assertPositive(k, 'plateBucklingCoeffK');
  assertPositive(E, 'EMpa');

  const slendernessBT = input.flatWidthBMm / input.thicknessTMm;
  const elasticLocalBucklingFcrMpa =
    (k * Math.PI * Math.PI * E) / (12 * (1 - nu * nu) * slendernessBT * slendernessBT);
  const lambdaC = Math.sqrt(input.FyMpa / elasticLocalBucklingFcrMpa);

  const isFullyEffective = lambdaC <= 0.673;
  const rhoReductionFactor = isFullyEffective
    ? 1.0
    : Math.min(1.0, (1.0 - 0.22 / lambdaC) / lambdaC);

  const effectiveWidthBeffMm = rhoReductionFactor * input.flatWidthBMm;
  const ineffectiveCoreWidthMm = Math.max(0, input.flatWidthBMm - effectiveWidthBeffMm);
  const grossCapacityKn = (input.flatWidthBMm * input.thicknessTMm * input.FyMpa) / 1000;
  const effectiveCapacityKn = (effectiveWidthBeffMm * input.thicknessTMm * input.FyMpa) / 1000;
  const capacityRetentionPct = rhoReductionFactor * 100;

  return {
    slendernessBT,
    elasticLocalBucklingFcrMpa,
    lambdaC,
    rhoReductionFactor,
    effectiveWidthBeffMm,
    ineffectiveCoreWidthMm,
    grossCapacityKn,
    effectiveCapacityKn,
    capacityRetentionPct,
    isFullyEffective,
  };
}

export interface SpecialSteelTypologyMeta {
  id: SpecialSteelTypologyId;
  titleFa: string;
  titleEn: string;
  typicalSpanRangeFa: string;
  primaryLoadMechanismFa: string;
  keyGoverningChecksFa: string;
}

export const SPECIAL_STEEL_TYPOLOGIES: SpecialSteelTypologyMeta[] = [
  {
    id: 'INDUSTRIAL_SHED',
    titleFa: 'سوله صنعتی با قاب شیبدار متغیرالمقطع',
    titleEn: 'Tapered Portal-Frame Industrial Shed',
    typicalSpanRangeFa: '۱۸ تا ۶۰ متر (تک‌دهانه یا چنددهانه)',
    primaryLoadMechanismFa: 'قاب خمشی دو یا سه مفصلی با ماهیچه کنج (Knee Haunch) برای تطبیق عمق مقطع با دیاگرام لنگر، به همراه لاپه، میل‌مهار و مهاربند ضربدری سقف.',
    keyGoverningChecksFa: 'کمانش جانبی بال زیرین رفتر تحت مکش باد (Uplift)، خمش دو محوره لاپه و کنترل دریفت تراز جرثقیل.',
  },
  {
    id: 'STEEL_BRIDGE',
    titleFa: 'پل فولادی تیرورقی و جعبه‌ای مرکب',
    titleEn: 'Composite Steel Plate-Girder & Box-Girder Bridge',
    typicalSpanRangeFa: '۳۰ تا ۱۲۰ متر (تیرورق) و تا ۲۵۰ متر (جعبه‌ای)',
    primaryLoadMechanismFa: 'تیرورق‌های عمیق سخت‌کننده‌دار متصل به دال بتنی از طریق برشگیر (گل‌میخ) به همراه دیافراگم‌های عرضی (Cross-Frames) و نئوپرن‌های تکیه‌گاهی.',
    keyGoverningChecksFa: 'خستگی چرخه‌ای بار ترافیکی (AASHTO)، میدان کششی جان، کمانش خمشی–موضعی ($R_{pg}$) و پایداری حین بتن‌ریزی عرشه.',
  },
  {
    id: 'SPACE_FRAME',
    titleFa: 'سازه فضاکار فولادی دولایه (MERO)',
    titleEn: 'Double-Layer Steel Space Frame (MERO Grid)',
    typicalSpanRangeFa: '۲۵ تا ۱۰۰+ متر (سالن‌های ورزشی، فرودگاه‌ها، نمایشگاه‌ها)',
    primaryLoadMechanismFa: 'شبکه سه‌بعدی لوله‌های فولادی متصل به گره‌های کروی که بارهای ثقلی را صرفاً به صورت نیروهای محوری کششی/فشاری با نامعینی بالا توزیع می‌کند.',
    keyGoverningChecksFa: 'کمانش اعضای فشاری لایه فوقانی، واژگونی پیش‌رونده (Progressive Collapse) و کنترل خیز کلی شبکه.',
  },
  {
    id: 'LATTICE_TOWER',
    titleFa: 'دکل‌ها و برج‌های مشبک مخابراتی و انتقال نیرو',
    titleEn: 'Self-Supporting & Guyed Lattice Steel Towers',
    typicalSpanRangeFa: 'ارتفاع ۳۰ تا ۳۰۰+ متر',
    primaryLoadMechanismFa: 'خرپای فضایی نبشی یا لوله‌ای (خودایستا یا مهاردار کابلی)؛ بار غالب نیروی درگ باد (مبتنی بر نسبت پُری Solidarity Ratio) و یخ‌زدگی است.',
    keyGoverningChecksFa: 'کمانش نبشی‌های ساقه و مهاربندهای فرعی، خستگی ناشی از گردابه‌ریزی باد (Vortex Shedding) و کشش پی در واژگونی.',
  },
  {
    id: 'TUBULAR_SHELL',
    titleFa: 'سازه‌های لوله‌ای (CHS/RHS) و پوسته‌ای (سیلو و مخزن)',
    titleEn: 'Tubular Hollow-Section & Steel Shell / Silo Structures',
    typicalSpanRangeFa: 'قطر ۶ تا ۴۰ متر (مخازن، سیلوها، سکوهای دریایی)',
    primaryLoadMechanismFa: 'تنش‌های غشایی (حلقوی و نصف‌النهاری) در پوسته‌های جدارنازک و اتصالات جوشی لوله به لوله (T/Y/K Joints).',
    keyGoverningChecksFa: 'کمانش پوسته‌ای «پای فیل» (Elephant-Foot Buckling) در زلزله، کمانش مکش باد در مخزن خالی و پانچینگ گره‌های لوله‌ای.',
  },
  {
    id: 'COLD_FORMED_CFS',
    titleFa: 'سازه‌های سبک فولادی سردنوردشده (CFS / LSF)',
    titleEn: 'Cold-Formed Thin-Walled Steel Structures (AISI S100)',
    typicalSpanRangeFa: 'ساختمان‌های ۱ تا ۵ طبقه سبک، لاپه‌های Z/C و دیوارهای باربر',
    primaryLoadMechanismFa: 'ورق‌های گالوانیزه نازک ($0.8$ تا $3.0\\;\\text{mm}$) شکل‌داده‌شده در دمای محیط با مقاطع لبه‌دار C و Z.',
    keyGoverningChecksFa: 'سه‌گانه کمانش موضعی (عرض مؤثر وینتر $b_{\\text{eff}}$)، کمانش اعوجاجی (Distortional) و کمانش پیچشی–خمشی کلی.',
  },
];
