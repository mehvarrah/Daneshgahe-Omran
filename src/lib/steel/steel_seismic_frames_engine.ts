/**
 * Pure TypeScript analytical engine for Phase 7:
 * Seismic Design of Steel Structures, Bracing Systems & Lateral Stability
 *
 * Codes & Standards:
 * - ANSI/AISC 341-22 (Seismic Provisions for Structural Steel Buildings)
 * - ANSI/AISC 360-22 (Specification for Structural Steel Buildings — Chapter C & Appendix 6 & Appendix 8)
 * - ASCE/SEI 7-22 (Minimum Design Loads — Table 12.2-1 & Table 12.3-1)
 *
 * Zero React or DOM dependencies. Consistent SI units (mm, m, MPa, kN, kN·m, kJ).
 */

export type SeismicSystemType = 'SMF' | 'IMF' | 'OMF' | 'SCBF' | 'EBF' | 'BRBF';
export type SteelDesignMethod = 'LRFD' | 'ASD';
export type HysteresisFuseType = 'SMF_RBS' | 'SCBF_BRACE' | 'EBF_LINK' | 'BRB';
export type EbfLinkClass = 'SHEAR_LINK' | 'INTERMEDIATE_LINK' | 'FLEXURAL_LINK';
export type TorsionIrregularityClass = 'REGULAR' | 'TORSIONAL_IRREGULARITY' | 'EXTREME_TORSIONAL_IRREGULARITY';

export interface SeismicSystemMeta {
  id: SeismicSystemType;
  codeName: string;
  labelFa: string;
  R: number;
  Omega0: number;
  Cd: number;
  RmDirectAnalysis: number; // AISC 360 Eq. A-8-8: 0.85 for moment frames, 1.0 for braced frames
  driftLimitRatio: number; // Risk Category II typical limit (0.020)
  fuseMechanismFa: string;
}

export const SEISMIC_SYSTEM_SPECS: Record<SeismicSystemType, SeismicSystemMeta> = {
  SMF: {
    id: 'SMF',
    codeName: 'Special Moment Frame (SMF)',
    labelFa: 'قاب خمشی ویژه (SMF)',
    R: 8.0,
    Omega0: 3.0,
    Cd: 5.5,
    RmDirectAnalysis: 0.85,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'تشکیل مفاصل پلاستیک خمشی در انتهای تیرها (نظیر RBS) و تسلیم کنترل‌شده چشمه اتصال',
  },
  IMF: {
    id: 'IMF',
    codeName: 'Intermediate Moment Frame (IMF)',
    labelFa: 'قاب خمشی متوسط (IMF)',
    R: 4.5,
    Omega0: 3.0,
    Cd: 4.0,
    RmDirectAnalysis: 0.85,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'تسلیم خمشی محدود در تیرها با شکل‌پذیری متوسط (زاویه چرخش ۰.۰۲ رادیان)',
  },
  OMF: {
    id: 'OMF',
    codeName: 'Ordinary Moment Frame (OMF)',
    labelFa: 'قاب خمشی معمولی (OMF)',
    R: 3.5,
    Omega0: 3.0,
    Cd: 3.0,
    RmDirectAnalysis: 0.85,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'شکل‌پذیری کم؛ تکیه بیشتر بر مقاومت الاستیک نسبت به جذب انرژی پلاستیک',
  },
  SCBF: {
    id: 'SCBF',
    codeName: 'Special Concentrically Braced Frame (SCBF)',
    labelFa: 'قاب مهاربندی همگرای ویژه (SCBF)',
    R: 6.0,
    Omega0: 2.0,
    Cd: 5.0,
    RmDirectAnalysis: 1.00,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'تسلیم کششی و کمانش غیرالاستیک اعضای مهاری (و طراحی ظرفیتی تیر شورون برای نیروی نامتعادل)',
  },
  EBF: {
    id: 'EBF',
    codeName: 'Eccentrically Braced Frame (EBF)',
    labelFa: 'قاب مهاربندی واگرا (EBF)',
    R: 8.0,
    Omega0: 2.0,
    Cd: 4.0,
    RmDirectAnalysis: 1.00,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'تسلیم برشی شکل‌پذیر در تیر پیوند کوتاه (Shear Link) در حالی که مهارها و ستون‌ها الاستیک می‌مانند',
  },
  BRBF: {
    id: 'BRBF',
    codeName: 'Buckling-Restrained Braced Frame (BRBF)',
    labelFa: 'قاب مهاربندی کمانش‌تاب (BRBF)',
    R: 8.0,
    Omega0: 2.5,
    Cd: 5.0,
    RmDirectAnalysis: 1.00,
    driftLimitRatio: 0.020,
    fuseMechanismFa: 'تسلیم محوری متقارن هسته فولادی در کشش و فشار بدون کمانش سراسری',
  },
};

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
 * 1. LATERAL SYSTEM COMPARATOR + DIRECT ANALYSIS (AISC 360 Ch. C / App. 8)
 * ========================================================================== */

export interface LateralSystemInput {
  systemType: SeismicSystemType;
  storyHeightMm: number; // H (mm)
  bayWidthMm: number; // L (mm)
  columnIxMm4: number; // I_c per column (mm^4), 2 columns per bay
  beamIxMm4: number; // I_b (mm^4)
  braceAreaMm2: number; // A_br per diagonal brace (mm^2)
  braceSlenderness: number; // KL/r of brace (for SCBF buckling)
  linkLengthMm?: number; // e (mm) for EBF (default 900 mm)
  linkWebAreaMm2?: number; // A_w (mm^2) for EBF shear link (default 3600 mm^2)
  FyMpa: number; // MPa
  Ry?: number; // Expected yield factor (default 1.1)
  EMpa?: number; // Elastic modulus (default 200000 MPa)
  lateralShearKn: number; // Story shear V (kN)
  storyGravityKn: number; // Total story gravity load Y_i = P_story (kN)
  importanceFactor?: number; // I_e (default 1.0)
  designMethod?: SteelDesignMethod; // LRFD (alpha=1.0) or ASD (alpha=1.6)
  applyDirectAnalysisReduction?: boolean; // 0.8 * tau_b stiffness reduction for strength
  tauB?: number; // Stiffness reduction factor tau_b (0.8..1.0, default 1.0)
}

export interface LateralSystemSnapshot {
  systemType: SeismicSystemType;
  labelFa: string;
  R: number;
  Cd: number;
  Omega0: number;
  elasticStiffnessKnPerMm: number;
  reducedStiffnessKnPerMm: number;
  firstOrderDriftMm: number;
  inelasticSeismicDriftMm: number;
  inelasticDriftRatio: number;
  driftPass: boolean;
  B2: number;
  isUnstable: boolean;
}

export interface LateralSystemResult {
  meta: SeismicSystemMeta;
  designMethod: SteelDesignMethod;
  alphaFactor: number; // 1.0 LRFD, 1.6 ASD
  braceAngleDeg: number;
  braceLengthMm: number;
  kFrameKnPerMm: number;
  kBraceKnPerMm: number;
  elasticStiffnessKnPerMm: number; // Unreduced K_lat
  reducedStiffnessKnPerMm: number; // 0.8 * tau_b * K_lat when Direct Analysis enabled
  notionalLoadNiKn: number; // N_i = 0.002 * Y_i
  firstOrderDriftUnreducedMm: number; // Delta_1 using unreduced stiffness (for ASCE 7 drift)
  firstOrderDriftReducedMm: number; // Delta_H using reduced stiffness (for AISC 360 B2)
  inelasticSeismicDriftMm: number; // Delta_M = C_d * Delta_1 / I_e
  inelasticDriftRatio: number; // Delta_M / H
  driftLimitRatio: number;
  driftPass: boolean;
  peStoryKn: number; // P_e,story = R_M * H * K*_lat
  stabilityIndexRatio: number; // alpha * P_story / P_e,story
  B2: number; // 1 / (1 - alpha*P_story/P_e,story)
  isUnstable: boolean;
  secondOrderDriftMm: number; // B2 * Delta_H
  chevronUnbalancedForceKn: number; // P_unb = (R_y F_y A_g - 0.3 P_n,cr) sin(theta)
  chevronUnbalancedMomentKnm: number; // P_unb * L / 4
  braceExpectedTensionKn: number;
  braceExpectedBucklingKn: number;
  comparisonAllFour: LateralSystemSnapshot[];
}

function computeAiscE3Fcr(FyMpa: number, slenderness: number, EMpa: number): number {
  const Fe = (Math.PI * Math.PI * EMpa) / (slenderness * slenderness);
  const ratio = FyMpa / Fe;
  if (ratio <= 2.25) {
    return Math.pow(0.658, ratio) * FyMpa;
  }
  return 0.877 * Fe;
}

function evaluateSingleLateralSystem(
  systemType: SeismicSystemType,
  H: number,
  L: number,
  Ic: number,
  Ib: number,
  Abr: number,
  linkE: number,
  AwLink: number,
  E: number,
  V: number,
  Pstory: number,
  Ie: number,
  alpha: number,
  applyReduction: boolean,
  tauB: number
): {
  kFrameKnPerMm: number;
  kBraceKnPerMm: number;
  elasticStiffnessKnPerMm: number;
  reducedStiffnessKnPerMm: number;
  braceAngleDeg: number;
  braceLengthMm: number;
  firstOrderDriftUnreducedMm: number;
  firstOrderDriftReducedMm: number;
  inelasticSeismicDriftMm: number;
  inelasticDriftRatio: number;
  driftPass: boolean;
  peStoryKn: number;
  stabilityIndexRatio: number;
  B2: number;
  isUnstable: boolean;
} {
  const meta = SEISMIC_SYSTEM_SPECS[systemType];

  // Exact fixed-base 1-story symmetric portal frame stiffness (2 columns + 1 girder)
  // K_mrf = (24 * E * I_c / H^3) * ((1 + 6*kbar) / (4 + 6*kbar))
  const kbar = (Ib / L) / (Ic / H);
  const kFrameNPerMm = ((24 * E * Ic) / Math.pow(H, 3)) * ((1 + 6 * kbar) / (4 + 6 * kbar));
  const kFrameKnPerMm = kFrameNPerMm / 1000;

  // Chevron brace geometry (horizontal span = L/2 for SCBF/BRBF, (L-e)/2 for EBF)
  const effectiveLinkE = systemType === 'EBF' ? Math.min(Math.max(linkE, 250), L * 0.45) : 0;
  const horizProj = (L - effectiveLinkE) / 2;
  const braceLengthMm = Math.sqrt(horizProj * horizProj + H * H);
  const cosTheta = horizProj / braceLengthMm;
  const braceAngleDeg = (Math.atan2(H, horizProj) * 180) / Math.PI;

  // Two chevron diagonal braces axial lateral stiffness
  const kChevronPureKnPerMm = (2 * (E * Abr / braceLengthMm) * cosTheta * cosTheta) / 1000;

  let kBraceKnPerMm = 0;
  let elasticStiffnessKnPerMm = kFrameKnPerMm;

  if (systemType === 'SMF' || systemType === 'IMF' || systemType === 'OMF') {
    kBraceKnPerMm = 0;
    elasticStiffnessKnPerMm = kFrameKnPerMm;
  } else if (systemType === 'SCBF') {
    kBraceKnPerMm = kChevronPureKnPerMm;
    elasticStiffnessKnPerMm = kChevronPureKnPerMm;
  } else if (systemType === 'BRBF') {
    // BRB non-yielding end zones increase elastic axial stiffness by ~1.15 over pure core length
    kBraceKnPerMm = kChevronPureKnPerMm * 1.15;
    elasticStiffnessKnPerMm = kBraceKnPerMm;
  } else if (systemType === 'EBF') {
    // Series flexibility: braces + shear/flexural link virtual work
    const G = E / (2 * (1 + 0.3)); // ~76,923 MPa
    const invKBrace = 1 / kChevronPureKnPerMm; // mm/kN
    const linkShearFlexMmPerKn =
      Math.pow(H / L, 2) * ((effectiveLinkE / (G * AwLink)) * 1000);
    const linkBendFlexMmPerKn =
      Math.pow(H / L, 2) * ((Math.pow(effectiveLinkE, 3) / (12 * E * Ib)) * 1000);
    const kEbf = 1 / (invKBrace + linkShearFlexMmPerKn + linkBendFlexMmPerKn);
    kBraceKnPerMm = kEbf;
    elasticStiffnessKnPerMm = kEbf;
  }

  const redFactor = applyReduction ? 0.8 * tauB : 1.0;
  const reducedStiffnessKnPerMm = elasticStiffnessKnPerMm * redFactor;

  const firstOrderDriftUnreducedMm = V / elasticStiffnessKnPerMm;
  const firstOrderDriftReducedMm = V / reducedStiffnessKnPerMm;

  const inelasticSeismicDriftMm = (meta.Cd * firstOrderDriftUnreducedMm) / Ie;
  const inelasticDriftRatio = inelasticSeismicDriftMm / H;
  const driftPass = inelasticDriftRatio <= meta.driftLimitRatio;

  // AISC 360 Appendix 8 Eq. A-8-7: P_e,story = R_M * H * L / Delta_H = R_M * H * K*_lat
  const peStoryKn = meta.RmDirectAnalysis * H * reducedStiffnessKnPerMm;
  const stabilityIndexRatio = (alpha * Pstory) / peStoryKn;
  const isUnstable = stabilityIndexRatio >= 0.98;
  const B2 = isUnstable ? 99.9 : Math.max(1.0, 1 / (1 - stabilityIndexRatio));

  return {
    kFrameKnPerMm,
    kBraceKnPerMm,
    elasticStiffnessKnPerMm,
    reducedStiffnessKnPerMm,
    braceAngleDeg,
    braceLengthMm,
    firstOrderDriftUnreducedMm,
    firstOrderDriftReducedMm,
    inelasticSeismicDriftMm,
    inelasticDriftRatio,
    driftPass,
    peStoryKn,
    stabilityIndexRatio,
    B2,
    isUnstable,
  };
}

export function computeLateralSystemComparator(input: LateralSystemInput): LateralSystemResult {
  assertPositive(input.storyHeightMm, 'storyHeightMm');
  assertPositive(input.bayWidthMm, 'bayWidthMm');
  assertPositive(input.columnIxMm4, 'columnIxMm4');
  assertPositive(input.beamIxMm4, 'beamIxMm4');
  assertPositive(input.braceAreaMm2, 'braceAreaMm2');
  assertPositive(input.braceSlenderness, 'braceSlenderness');
  assertPositive(input.FyMpa, 'FyMpa');
  assertPositive(input.lateralShearKn, 'lateralShearKn');
  assertNonNegative(input.storyGravityKn, 'storyGravityKn');

  const E = input.EMpa ?? 200000;
  const Ry = input.Ry ?? 1.1;
  const Ie = input.importanceFactor ?? 1.0;
  const linkE = input.linkLengthMm ?? 900;
  const AwLink = input.linkWebAreaMm2 ?? 3600;
  const designMethod: SteelDesignMethod = input.designMethod ?? 'LRFD';
  const alphaFactor = designMethod === 'LRFD' ? 1.0 : 1.6;
  const applyReduction = input.applyDirectAnalysisReduction ?? true;
  const tauB = Math.min(1.0, Math.max(0.5, input.tauB ?? 1.0));

  assertPositive(E, 'EMpa');
  assertPositive(Ry, 'Ry');
  assertPositive(Ie, 'importanceFactor');
  assertPositive(linkE, 'linkLengthMm');
  assertPositive(AwLink, 'linkWebAreaMm2');

  const primary = evaluateSingleLateralSystem(
    input.systemType,
    input.storyHeightMm,
    input.bayWidthMm,
    input.columnIxMm4,
    input.beamIxMm4,
    input.braceAreaMm2,
    linkE,
    AwLink,
    E,
    input.lateralShearKn,
    input.storyGravityKn,
    Ie,
    alphaFactor,
    applyReduction,
    tauB
  );

  // Direct Analysis Notional Load (AISC 360 Eq. C2-1)
  const notionalLoadNiKn = 0.002 * input.storyGravityKn;

  // Chevron SCBF Unbalanced Vertical Beam Force (AISC 341 Section F2.3)
  const chevronHoriz = input.bayWidthMm / 2;
  const chevronLen = Math.sqrt(chevronHoriz * chevronHoriz + input.storyHeightMm * input.storyHeightMm);
  const sinThetaChevron = input.storyHeightMm / chevronLen;

  const expectedFy = Ry * input.FyMpa;
  const braceExpectedTensionKn = (expectedFy * input.braceAreaMm2) / 1000;
  const expectedFcr = computeAiscE3Fcr(expectedFy, input.braceSlenderness, E);
  const braceExpectedBucklingKn = (expectedFcr * input.braceAreaMm2) / 1000;

  // Analysis Case (ii): tension brace at R_y F_y A_g, compression brace degraded to 0.3 P_n,cr
  const chevronUnbalancedForceKn = Math.max(
    0,
    (braceExpectedTensionKn - 0.3 * braceExpectedBucklingKn) * sinThetaChevron
  );
  const chevronUnbalancedMomentKnm = (chevronUnbalancedForceKn * (input.bayWidthMm / 1000)) / 4;

  // Comparison across the 4 primary seismic archetypes
  const compareSystems: SeismicSystemType[] = ['SMF', 'SCBF', 'EBF', 'BRBF'];
  const comparisonAllFour: LateralSystemSnapshot[] = compareSystems.map((sys) => {
    const res = evaluateSingleLateralSystem(
      sys,
      input.storyHeightMm,
      input.bayWidthMm,
      input.columnIxMm4,
      input.beamIxMm4,
      input.braceAreaMm2,
      linkE,
      AwLink,
      E,
      input.lateralShearKn,
      input.storyGravityKn,
      Ie,
      alphaFactor,
      applyReduction,
      tauB
    );
    const spec = SEISMIC_SYSTEM_SPECS[sys];
    return {
      systemType: sys,
      labelFa: spec.labelFa,
      R: spec.R,
      Cd: spec.Cd,
      Omega0: spec.Omega0,
      elasticStiffnessKnPerMm: res.elasticStiffnessKnPerMm,
      reducedStiffnessKnPerMm: res.reducedStiffnessKnPerMm,
      firstOrderDriftMm: res.firstOrderDriftUnreducedMm,
      inelasticSeismicDriftMm: res.inelasticSeismicDriftMm,
      inelasticDriftRatio: res.inelasticDriftRatio,
      driftPass: res.driftPass,
      B2: res.B2,
      isUnstable: res.isUnstable,
    };
  });

  return {
    meta: SEISMIC_SYSTEM_SPECS[input.systemType],
    designMethod,
    alphaFactor,
    braceAngleDeg: primary.braceAngleDeg,
    braceLengthMm: primary.braceLengthMm,
    kFrameKnPerMm: primary.kFrameKnPerMm,
    kBraceKnPerMm: primary.kBraceKnPerMm,
    elasticStiffnessKnPerMm: primary.elasticStiffnessKnPerMm,
    reducedStiffnessKnPerMm: primary.reducedStiffnessKnPerMm,
    notionalLoadNiKn,
    firstOrderDriftUnreducedMm: primary.firstOrderDriftUnreducedMm,
    firstOrderDriftReducedMm: primary.firstOrderDriftReducedMm,
    inelasticSeismicDriftMm: primary.inelasticSeismicDriftMm,
    inelasticDriftRatio: primary.inelasticDriftRatio,
    driftLimitRatio: SEISMIC_SYSTEM_SPECS[input.systemType].driftLimitRatio,
    driftPass: primary.driftPass,
    peStoryKn: primary.peStoryKn,
    stabilityIndexRatio: primary.stabilityIndexRatio,
    B2: primary.B2,
    isUnstable: primary.isUnstable,
    secondOrderDriftMm: primary.B2 * primary.firstOrderDriftReducedMm,
    chevronUnbalancedForceKn,
    chevronUnbalancedMomentKnm,
    braceExpectedTensionKn,
    braceExpectedBucklingKn,
    comparisonAllFour,
  };
}

/* ============================================================================
 * 2. CYCLIC HYSTERESIS & ENERGY DISSIPATION ENGINE
 * ========================================================================== */

export interface CyclicHysteresisInput {
  fuseType: HysteresisFuseType;
  yieldForceKn: number; // V_y (kN)
  yieldDispMm: number; // Delta_y (mm)
  targetDuctility: number; // mu = Delta_max / Delta_y (1.5 .. 8.0)
  braceSlenderness?: number; // KL/r for SCBF pinching/buckling (default 90)
}

export interface HysteresisPoint {
  dispMm: number;
  forceKn: number;
}

export interface CyclicHysteresisResult {
  fuseType: HysteresisFuseType;
  labelFa: string;
  targetDuctility: number;
  maxDispMm: number;
  peakTensionKn: number;
  peakCompressionKn: number; // Magnitude (positive kN)
  symmetryRatio: number; // peakCompression / peakTension
  dissipatedEnergyKj: number; // Exact polygon loop area E_D (kJ)
  elasticStrainEnergyKj: number; // E_So (kJ)
  equivalentDampingPct: number; // Jacobsen zeta_eq = E_D / (4*pi*E_So) * 100
  pinchingSeverityFa: string;
  loopPoints: HysteresisPoint[];
}

function polygonAreaMmKn(points: HysteresisPoint[]): number {
  let sum = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    sum += p1.dispMm * p2.forceKn - p2.dispMm * p1.forceKn;
  }
  return Math.abs(sum) * 0.5;
}

export function computeCyclicHysteresisResponse(input: CyclicHysteresisInput): CyclicHysteresisResult {
  assertPositive(input.yieldForceKn, 'yieldForceKn');
  assertPositive(input.yieldDispMm, 'yieldDispMm');
  if (!Number.isFinite(input.targetDuctility) || input.targetDuctility < 1.2 || input.targetDuctility > 10) {
    throw new Error(`Invalid input: targetDuctility must be between 1.2 and 10 (received ${input.targetDuctility}).`);
  }

  const Vy = input.yieldForceKn;
  const dy = input.yieldDispMm;
  const mu = input.targetDuctility;
  const dMax = mu * dy;
  const slenderness = Math.min(200, Math.max(30, input.braceSlenderness ?? 90));

  let points: HysteresisPoint[] = [];
  let labelFa = '';
  let pinchingSeverityFa = '';

  if (input.fuseType === 'SMF_RBS') {
    labelFa = 'مفصل پلاستیک تیر با مقطع کاهش‌یافته (SMF — RBS)';
    pinchingSeverityFa = 'بدون فشردگی حلقه (حلقه دوکی کامل و پایدار تا چرخش ۰.۰۴ رادیان)';
    const b = 0.03; // kinematic strain hardening
    const vPeak = Vy * (1 + b * (mu - 1));
    const unloadShift = 2 * dy;
    const dYieldRev = dMax - unloadShift;
    const vYieldRev = vPeak - 2 * Vy;
    const dYieldPos = -dMax + unloadShift;
    const vYieldPos = -vPeak + 2 * Vy;

    // Stabilized smooth Bauschinger-rounded symmetric bilinear loop
    points = [
      { dispMm: dMax, forceKn: vPeak },
      { dispMm: dMax - 0.65 * dy, forceKn: vPeak - 0.65 * Vy },
      { dispMm: dMax - 1.35 * dy, forceKn: vPeak - 1.32 * Vy },
      { dispMm: dYieldRev, forceKn: vYieldRev * 0.94 },
      { dispMm: dYieldRev - 0.35 * (dYieldRev + dMax), forceKn: -Vy * (1 + b * (mu - 1) * 0.35) },
      { dispMm: -dMax, forceKn: -vPeak },
      { dispMm: -dMax + 0.65 * dy, forceKn: -vPeak + 0.65 * Vy },
      { dispMm: -dMax + 1.35 * dy, forceKn: -vPeak + 1.32 * Vy },
      { dispMm: dYieldPos, forceKn: vYieldPos * 0.94 },
      { dispMm: dYieldPos + 0.35 * (dMax - dYieldPos), forceKn: Vy * (1 + b * (mu - 1) * 0.35) },
      { dispMm: dMax, forceKn: vPeak },
    ];
  } else if (input.fuseType === 'EBF_LINK') {
    labelFa = 'تیر پیوند برشی کوتاه (EBF Shear Link)';
    pinchingSeverityFa = 'بسیار چاق و متقارن با سخت‌شوندگی کرنشی بالا (تا ۱.۲۵ تا ۱.۴ برابر برش تسلیم)';
    const overstrength = Math.min(1.38, 1.08 + 0.06 * (mu - 1));
    const vPeak = Vy * overstrength;
    const dUnload = dMax - 1.85 * dy;
    points = [
      { dispMm: dMax, forceKn: vPeak },
      { dispMm: dMax - 0.9 * dy, forceKn: vPeak - 1.05 * Vy },
      { dispMm: dUnload, forceKn: -0.92 * Vy },
      { dispMm: 0, forceKn: -1.06 * Vy },
      { dispMm: -dMax, forceKn: -vPeak },
      { dispMm: -dMax + 0.9 * dy, forceKn: -vPeak + 1.05 * Vy },
      { dispMm: -dUnload, forceKn: 0.92 * Vy },
      { dispMm: 0, forceKn: 1.06 * Vy },
      { dispMm: dMax, forceKn: vPeak },
    ];
  } else if (input.fuseType === 'BRB') {
    labelFa = 'مهاربند کمانش‌تاب (BRB — هسته فولادی محصور)';
    pinchingSeverityFa = 'کاملاً متقارن و بدون افت کمانشی (ضریب اضافه‌مقاومت فشاری β ≈ 1.08)';
    const omega = Math.min(1.25, 1.05 + 0.04 * (mu - 1));
    const beta = 1.08; // compression adjustment factor > 1.0 due to Poisson friction inside casing
    const vTens = Vy * omega;
    const vComp = Vy * omega * beta;
    const dUnload = dMax - 1.9 * dy;
    points = [
      { dispMm: dMax, forceKn: vTens },
      { dispMm: dMax - 0.95 * dy, forceKn: vTens - 1.0 * Vy },
      { dispMm: dUnload, forceKn: -0.95 * Vy * beta },
      { dispMm: 0, forceKn: -1.02 * Vy * beta },
      { dispMm: -dMax, forceKn: -vComp },
      { dispMm: -dMax + 0.95 * dy, forceKn: -vComp + 1.05 * Vy },
      { dispMm: -dUnload, forceKn: 0.92 * Vy },
      { dispMm: 0, forceKn: 1.0 * Vy },
      { dispMm: dMax, forceKn: vTens },
    ];
  } else {
    // SCBF_BRACE: Severe compression buckling degradation & pinched reloading (flag-shaped / asymmetric)
    labelFa = 'مهاربند همگرای ویژه (SCBF — تسلیم کششی و کمانش فشاری)';
    pinchingSeverityFa = 'فشردگی شدید حلقه (Pinching) و افت مقاومت فشاری به ۰.۳ مقاومت کمانش اولیه';
    // Buckling capacity drops as KL/r increases
    const buckRatio = Math.max(0.32, Math.min(0.88, 1.15 - 0.0052 * slenderness));
    const vPeakTens = Vy * (1 + 0.02 * (mu - 1));
    const vBuckleInit = Vy * buckRatio * 0.78; // degraded buckling peak on repeated cycle
    const vPostBuckle = Vy * buckRatio * 0.30; // AISC 341 F2.3 0.3*P_n residual compression

    points = [
      { dispMm: dMax, forceKn: vPeakTens },
      { dispMm: dMax - 0.95 * dy, forceKn: 0 },
      { dispMm: dMax - 1.35 * dy, forceKn: -vBuckleInit },
      { dispMm: 0, forceKn: -0.55 * vBuckleInit },
      { dispMm: -0.45 * dMax, forceKn: -1.15 * vPostBuckle },
      { dispMm: -dMax, forceKn: -vPostBuckle },
      // Reloading from buckled state: slack/pinched until brace straightens near +0.25*dMax
      { dispMm: -0.70 * dMax, forceKn: 0.08 * Vy },
      { dispMm: -0.15 * dMax, forceKn: 0.16 * Vy },
      { dispMm: 0.25 * dMax, forceKn: 0.42 * Vy },
      { dispMm: 0.55 * dMax, forceKn: 0.96 * Vy },
      { dispMm: dMax, forceKn: vPeakTens },
    ];
  }

  let peakTensionKn = 0;
  let peakCompressionKn = 0;
  for (const pt of points) {
    if (pt.forceKn > peakTensionKn) peakTensionKn = pt.forceKn;
    if (-pt.forceKn > peakCompressionKn) peakCompressionKn = -pt.forceKn;
  }

  const areaMmKn = polygonAreaMmKn(points);
  const dissipatedEnergyKj = areaMmKn / 1000; // mm * kN = J -> /1000 = kJ
  const avgPeakForceKn = 0.5 * (peakTensionKn + peakCompressionKn);
  const elasticStrainEnergyKj = (0.5 * avgPeakForceKn * dMax) / 1000;
  const equivalentDampingPct =
    elasticStrainEnergyKj > 0 ? (dissipatedEnergyKj / (4 * Math.PI * elasticStrainEnergyKj)) * 100 : 0;

  return {
    fuseType: input.fuseType,
    labelFa,
    targetDuctility: mu,
    maxDispMm: dMax,
    peakTensionKn,
    peakCompressionKn,
    symmetryRatio: peakTensionKn > 0 ? peakCompressionKn / peakTensionKn : 0,
    dissipatedEnergyKj,
    elasticStrainEnergyKj,
    equivalentDampingPct,
    pinchingSeverityFa,
    loopPoints: points,
  };
}

/* ============================================================================
 * 3. EBF LINK DESIGN (AISC 341 F3) + STRONG-COLUMN/WEAK-BEAM (AISC 341 E3.4a)
 * ========================================================================== */

export interface EbfLinkInput {
  linkLengthMm: number; // e (mm)
  dMm: number; // Section depth d (mm)
  tfMm: number; // Flange thickness t_f (mm)
  twMm: number; // Web thickness t_w (mm)
  ZxMm3: number; // Plastic section modulus Z_x (mm^3)
  FyMpa: number; // MPa
  Ry?: number; // Expected yield ratio (default 1.1)
}

export interface EbfLinkResult {
  VpKn: number; // 0.60 * F_y * (d - 2*t_f) * t_w
  MpKnm: number; // F_y * Z_x
  mpOverVpMm: number; // M_p / V_p (mm)
  rhoLengthRatio: number; // e / (M_p / V_p)
  shearLimitMm: number; // 1.6 * M_p / V_p
  flexuralLimitMm: number; // 2.6 * M_p / V_p
  linkClass: EbfLinkClass;
  linkClassFa: string;
  nominalShearVnKn: number; // min(V_p, 2*M_p / e)
  designShearPhiVnKn: number; // 0.90 * V_n (LRFD)
  capacityDesignShearKn: number; // 1.25 * R_y * V_n (for brace/column outside link)
  capacityDesignEndMomentKnm: number; // V_cap * e / 2
  maxInelasticRotationRad: number; // 0.08 shear, 0.02 flexural, interpolated intermediate
  maxStiffenerSpacingMm: number; // AISC 341 F3.5b guide
}

export function computeEbfLinkDesign(input: EbfLinkInput): EbfLinkResult {
  assertPositive(input.linkLengthMm, 'linkLengthMm');
  assertPositive(input.dMm, 'dMm');
  assertPositive(input.tfMm, 'tfMm');
  assertPositive(input.twMm, 'twMm');
  assertPositive(input.ZxMm3, 'ZxMm3');
  assertPositive(input.FyMpa, 'FyMpa');
  if (input.dMm <= 2 * input.tfMm) {
    throw new Error('Invalid input: section depth dMm must exceed 2 * tfMm.');
  }

  const Ry = input.Ry ?? 1.1;
  assertPositive(Ry, 'Ry');

  const webClearH = input.dMm - 2 * input.tfMm;
  const VpKn = (0.60 * input.FyMpa * webClearH * input.twMm) / 1000;
  const MpKnm = (input.FyMpa * input.ZxMm3) / 1e6;
  const mpOverVpMm = (MpKnm / VpKn) * 1000;
  const rhoLengthRatio = input.linkLengthMm / mpOverVpMm;

  const shearLimitMm = 1.6 * mpOverVpMm;
  const flexuralLimitMm = 2.6 * mpOverVpMm;

  let linkClass: EbfLinkClass;
  let linkClassFa: string;
  let maxInelasticRotationRad: number;

  if (rhoLengthRatio <= 1.6) {
    linkClass = 'SHEAR_LINK';
    linkClassFa = 'تیر پیوند برشی کوتاه (Shear Link — رفتار ایده‌آل و بیشینه شکل‌پذیری)';
    maxInelasticRotationRad = 0.08;
  } else if (rhoLengthRatio < 2.6) {
    linkClass = 'INTERMEDIATE_LINK';
    linkClassFa = 'تیر پیوند میانی (Intermediate Link — تسلیم توأم برش و خمش)';
    maxInelasticRotationRad = 0.08 - ((rhoLengthRatio - 1.6) / 1.0) * 0.06;
  } else {
    linkClass = 'FLEXURAL_LINK';
    linkClassFa = 'تیر پیوند خمشی بلند (Flexural Link — شکل‌پذیری محدود به ۰.۰۲ رادیان)';
    maxInelasticRotationRad = 0.02;
  }

  const eMeters = input.linkLengthMm / 1000;
  const nominalShearVnKn = Math.min(VpKn, (2 * MpKnm) / eMeters);
  const designShearPhiVnKn = 0.90 * nominalShearVnKn;
  const capacityDesignShearKn = 1.25 * Ry * nominalShearVnKn;
  const capacityDesignEndMomentKnm = (capacityDesignShearKn * eMeters) / 2;

  // AISC 341 F3.5b intermediate web stiffener spacing for shear/intermediate links
  const coeff =
    maxInelasticRotationRad >= 0.08
      ? 30
      : maxInelasticRotationRad <= 0.02
        ? 52
        : 30 + ((0.08 - maxInelasticRotationRad) / 0.06) * 22;
  const maxStiffenerSpacingMm = Math.max(80, coeff * input.twMm - input.dMm / 5);

  return {
    VpKn,
    MpKnm,
    mpOverVpMm,
    rhoLengthRatio,
    shearLimitMm,
    flexuralLimitMm,
    linkClass,
    linkClassFa,
    nominalShearVnKn,
    designShearPhiVnKn,
    capacityDesignShearKn,
    capacityDesignEndMomentKnm,
    maxInelasticRotationRad,
    maxStiffenerSpacingMm,
  };
}

export interface ScwbInput {
  colZxMm3: number; // Z_c per column (mm^3)
  colAgMm2: number; // A_gc per column (mm^2)
  colFycMpa: number; // F_yc (MPa)
  colAxialPucKn: number; // P_uc factored compressive axial load (kN)
  numColumns: 1 | 2; // 2 for interior/typical floor, 1 for roof
  beamZbMm3: number; // Z_b per beam (mm^3)
  beamFybMpa: number; // F_yb (MPa)
  beamRy?: number; // R_y (default 1.1)
  beamMuvKnm?: number; // Additional moment M_uv from hinge to column centerline (default 0)
  numBeams: 1 | 2; // 2 for interior joint, 1 for exterior joint
}

export interface ScwbResult {
  colAxialStressMpa: number;
  colAxialRatioPct: number;
  singleColMpcStarKnm: number;
  sumMpcStarKnm: number;
  singleBeamMpbStarKnm: number;
  sumMpbStarKnm: number;
  scwbRatio: number; // sumMpc* / sumMpb*
  pass: boolean; // >= 1.00
  statusFa: string;
}

export function computeScwbCheck(input: ScwbInput): ScwbResult {
  assertPositive(input.colZxMm3, 'colZxMm3');
  assertPositive(input.colAgMm2, 'colAgMm2');
  assertPositive(input.colFycMpa, 'colFycMpa');
  assertNonNegative(input.colAxialPucKn, 'colAxialPucKn');
  assertPositive(input.beamZbMm3, 'beamZbMm3');
  assertPositive(input.beamFybMpa, 'beamFybMpa');

  const beamRy = input.beamRy ?? 1.1;
  const beamMuvKnm = input.beamMuvKnm ?? 0;
  assertPositive(beamRy, 'beamRy');
  assertNonNegative(beamMuvKnm, 'beamMuvKnm');

  const colAxialStressMpa = (input.colAxialPucKn * 1000) / input.colAgMm2;
  const colAxialRatioPct = (colAxialStressMpa / input.colFycMpa) * 100;
  const effectiveColFy = Math.max(0, input.colFycMpa - colAxialStressMpa);

  const singleColMpcStarKnm = (input.colZxMm3 * effectiveColFy) / 1e6;
  const sumMpcStarKnm = input.numColumns * singleColMpcStarKnm;

  // AISC 341 Eq. E3-2: M*_pb = 1.1 * R_y * F_yb * Z_b + M_uv
  const singleBeamMpbStarKnm = (1.1 * beamRy * input.beamFybMpa * input.beamZbMm3) / 1e6 + beamMuvKnm;
  const sumMpbStarKnm = input.numBeams * singleBeamMpbStarKnm;

  const scwbRatio = sumMpbStarKnm > 0 ? sumMpcStarKnm / sumMpbStarKnm : 0;
  const pass = scwbRatio >= 1.0;

  return {
    colAxialStressMpa,
    colAxialRatioPct,
    singleColMpcStarKnm,
    sumMpcStarKnm,
    singleBeamMpbStarKnm,
    sumMpbStarKnm,
    scwbRatio,
    pass,
    statusFa: pass
      ? 'ضابطه ستون قوی ـ تیر ضعیف (SCWB ≥ 1.0) تأمین است؛ مفصل پلاستیک در تیر تشکیل می‌شود.'
      : 'هشدار بحرانی: خطر تشکیل مکانیسم طبقه نرم در ستون‌ها! مقطع ستون را افزایش یا تیر را کاهش دهید.',
  };
}

/* ============================================================================
 * 4. STABILITY BRACING (AISC 360 App. 6) + PLAN TORSIONAL IRREGULARITY
 * ========================================================================== */

export interface StabilityBracingInput {
  designMethod: SteelDesignMethod; // LRFD (phi=0.75) or ASD (Omega=2.00)
  colRequiredAxialPrKn: number; // P_r (kN)
  colUnbracedLengthLbMm: number; // L_br (mm)
  beamRequiredMomentMrKnm: number; // M_r (kN·m)
  beamFlangeCentroidHoMm: number; // h_o (mm)
  beamUnbracedLengthLbMm: number; // L_br,b (mm)
  isDoubleCurvature?: boolean; // C_d = 2.0 if inflection point, else 1.0
  providedBraceStrengthKn?: number;
  providedBraceStiffnessKnPerMm?: number;
}

export interface StabilityBracingResult {
  designMethod: SteelDesignMethod;
  stiffnessFactorLabel: string;
  colNodalStrengthKn: number; // 0.01 * P_r
  colNodalStiffnessKnPerMm: number; // (1/phi)*8*P_r/L_br or Omega*8*P_r/L_br
  colRelativeStrengthKn: number; // 0.004 * P_r
  colRelativeStiffnessKnPerMm: number; // (1/phi)*2*P_r/L_br or Omega*2*P_r/L_br
  CdFactor: number;
  beamNodalStrengthKn: number; // 0.02 * M_r * C_d / h_o
  beamNodalStiffnessKnPerMm: number; // (1/phi)*10*M_r*C_d/(L_br*h_o)
  governingStrengthKn: number;
  governingStiffnessKnPerMm: number;
  strengthPass: boolean;
  stiffnessPass: boolean;
  overallPass: boolean;
}

export function computeStabilityBracing(input: StabilityBracingInput): StabilityBracingResult {
  assertPositive(input.colRequiredAxialPrKn, 'colRequiredAxialPrKn');
  assertPositive(input.colUnbracedLengthLbMm, 'colUnbracedLengthLbMm');
  assertPositive(input.beamRequiredMomentMrKnm, 'beamRequiredMomentMrKnm');
  assertPositive(input.beamFlangeCentroidHoMm, 'beamFlangeCentroidHoMm');
  assertPositive(input.beamUnbracedLengthLbMm, 'beamUnbracedLengthLbMm');

  const isLrfd = input.designMethod === 'LRFD';
  // AISC 360 Appendix 6: phi = 0.75 (LRFD), Omega = 2.00 (ASD)
  const stiffnessMult = isLrfd ? 1 / 0.75 : 2.00;
  const CdFactor = input.isDoubleCurvature ? 2.0 : 1.0;

  // Column Nodal Bracing (A-6.2.2) & Relative Bracing (A-6.2.1)
  const colNodalStrengthKn = 0.01 * input.colRequiredAxialPrKn;
  const colNodalStiffnessKnPerMm =
    (stiffnessMult * 8 * input.colRequiredAxialPrKn) / input.colUnbracedLengthLbMm;

  const colRelativeStrengthKn = 0.004 * input.colRequiredAxialPrKn;
  const colRelativeStiffnessKnPerMm =
    (stiffnessMult * 2 * input.colRequiredAxialPrKn) / input.colUnbracedLengthLbMm;

  // Beam Compression-Flange Nodal Bracing (A-6.3.2)
  const MrKnMm = input.beamRequiredMomentMrKnm * 1000;
  const beamNodalStrengthKn = (0.02 * MrKnMm * CdFactor) / input.beamFlangeCentroidHoMm;
  const beamNodalStiffnessKnPerMm =
    (stiffnessMult * 10 * MrKnMm * CdFactor) /
    (input.beamUnbracedLengthLbMm * input.beamFlangeCentroidHoMm);

  const governingStrengthKn = Math.max(colNodalStrengthKn, beamNodalStrengthKn);
  const governingStiffnessKnPerMm = Math.max(colNodalStiffnessKnPerMm, beamNodalStiffnessKnPerMm);

  const provP = input.providedBraceStrengthKn ?? governingStrengthKn * 1.25;
  const provBeta = input.providedBraceStiffnessKnPerMm ?? governingStiffnessKnPerMm * 1.25;

  const strengthPass = provP >= governingStrengthKn;
  const stiffnessPass = provBeta >= governingStiffnessKnPerMm;

  return {
    designMethod: input.designMethod,
    stiffnessFactorLabel: isLrfd ? '1 / φ = 1 / 0.75 = 1.333 (LRFD)' : 'Ω = 2.00 (ASD)',
    colNodalStrengthKn,
    colNodalStiffnessKnPerMm,
    colRelativeStrengthKn,
    colRelativeStiffnessKnPerMm,
    CdFactor,
    beamNodalStrengthKn,
    beamNodalStiffnessKnPerMm,
    governingStrengthKn,
    governingStiffnessKnPerMm,
    strengthPass,
    stiffnessPass,
    overallPass: strengthPass && stiffnessPass,
  };
}

export interface LateralLineSpec {
  id: string;
  labelFa: string;
  posM: number; // x coordinate along plan width [0 .. planWidthM]
  stiffnessKnPerMm: number; // k_i (kN/mm)
}

export interface PlanTorsionInput {
  planWidthM: number; // B (m)
  cmPosM: number; // x_CM (m)
  storyShearKn: number; // V (kN)
  lines: LateralLineSpec[];
}

export interface PlanTorsionLineResult extends LateralLineSpec {
  leverArmM: number; // x_i - x_CR
  displacementMm: number;
  shearForceKn: number;
}

export interface PlanTorsionResult {
  totalStiffnessKnPerMm: number; // sum(k_i)
  crPosM: number; // x_CR
  eccentricityM: number; // e_x = x_CM - x_CR
  eccentricityPctOfB: number; // |e_x| / B * 100
  rotationalStiffnessJr: number; // sum(k_i * (x_i - x_CR)^2) [kN*m^2/mm]
  torsionalMomentKnm: number; // T = V * e_x
  leftEdgeDispMm: number;
  rightEdgeDispMm: number;
  maxEdgeDispMm: number;
  avgEdgeDispMm: number;
  torsionalAmplificationRatio: number; // Delta_max / Delta_avg
  irregularityClass: TorsionIrregularityClass;
  irregularityFa: string;
  lineResults: PlanTorsionLineResult[];
}

export function computePlanTorsion(input: PlanTorsionInput): PlanTorsionResult {
  assertPositive(input.planWidthM, 'planWidthM');
  assertPositive(input.storyShearKn, 'storyShearKn');
  if (!Array.isArray(input.lines) || input.lines.length < 2) {
    throw new Error('Invalid input: Plan torsion analysis requires at least 2 lateral resisting lines.');
  }

  let sumK = 0;
  let sumKX = 0;
  for (const line of input.lines) {
    assertPositive(line.stiffnessKnPerMm, `line(${line.id}).stiffnessKnPerMm`);
    sumK += line.stiffnessKnPerMm;
    sumKX += line.stiffnessKnPerMm * line.posM;
  }

  const crPosM = sumKX / sumK;
  const eccentricityM = input.cmPosM - crPosM;
  const eccentricityPctOfB = (Math.abs(eccentricityM) / input.planWidthM) * 100;

  let Jr = 0;
  for (const line of input.lines) {
    const dx = line.posM - crPosM;
    Jr += line.stiffnessKnPerMm * dx * dx;
  }
  if (Jr <= 1e-6) {
    throw new Error('Invalid input: lateral resisting lines are collinear (zero torsional stiffness J_R).');
  }

  const torsionalMomentKnm = input.storyShearKn * eccentricityM;
  const dispAt = (xM: number): number =>
    input.storyShearKn / sumK + (torsionalMomentKnm * (xM - crPosM)) / Jr;

  const leftEdgeDispMm = dispAt(0);
  const rightEdgeDispMm = dispAt(input.planWidthM);
  const maxEdgeDispMm = Math.max(Math.abs(leftEdgeDispMm), Math.abs(rightEdgeDispMm));
  const avgEdgeDispMm = 0.5 * (Math.abs(leftEdgeDispMm) + Math.abs(rightEdgeDispMm));
  const torsionalAmplificationRatio = avgEdgeDispMm > 0 ? maxEdgeDispMm / avgEdgeDispMm : 1.0;

  let irregularityClass: TorsionIrregularityClass;
  let irregularityFa: string;
  if (torsionalAmplificationRatio <= 1.20) {
    irregularityClass = 'REGULAR';
    irregularityFa = 'منظم پیچشی (Δmax / Δavg ≤ 1.20 — توزیع سختی متعادل در پلان)';
  } else if (torsionalAmplificationRatio <= 1.40) {
    irregularityClass = 'TORSIONAL_IRREGULARITY';
    irregularityFa = 'نامنظمی پیچشی (1.20 < Δmax / Δavg ≤ 1.40 — الزام اعمال ضریب تشدید پیچش تصادفی Ax)';
  } else {
    irregularityClass = 'EXTREME_TORSIONAL_IRREGULARITY';
    irregularityFa = 'نامنظمی پیچشی شدید (Δmax / Δavg > 1.40 — نیاز فوری به بازتوزیع مهاربندها در محیط پلان)';
  }

  const lineResults: PlanTorsionLineResult[] = input.lines.map((line) => {
    const d = dispAt(line.posM);
    return {
      ...line,
      leverArmM: line.posM - crPosM,
      displacementMm: d,
      shearForceKn: d * line.stiffnessKnPerMm,
    };
  });

  return {
    totalStiffnessKnPerMm: sumK,
    crPosM,
    eccentricityM,
    eccentricityPctOfB,
    rotationalStiffnessJr: Jr,
    torsionalMomentKnm,
    leftEdgeDispMm,
    rightEdgeDispMm,
    maxEdgeDispMm,
    avgEdgeDispMm,
    torsionalAmplificationRatio,
    irregularityClass,
    irregularityFa,
    lineResults,
  };
}
