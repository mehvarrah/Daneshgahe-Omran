/**
 * Pure, DOM-free engineering & mathematical solvers for the 5 Gemini Canvas
 * interactive presentations:
 *   1. Differential Equations & SDOF (f12_e1)
 *   2. Centroid & Moment of Inertia (f1_centroid)
 *   3. Shear Stress & Torsion (f1_torsion / ch06)
 *   4. Soil Phases & Proctor Compaction (f3_compaction)
 *   5. Road Pavement & Stress Bulb (f4_flex_pave)
 */

import type { ProctorEnergyMode, ShaftSectionType } from './auto_presentation_types';

function clamp(v: number, min: number, max: number): number {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, v));
}

// ============================================================================
// 1. DIFFERENTIAL EQUATIONS (f12_e1)
// ============================================================================

export type DampingRegime = 'undamped' | 'underdamped' | 'critical' | 'overdamped';

export interface TimeSeriesPoint {
  t: number;
  y: number;
}

export interface DifferentialEquationsState {
  sepLambda: number;
  sepHalfLifeSec: number;
  sepDecayCurve: TimeSeriesPoint[];
  massTon: number;
  massKg: number;
  stiffnessKNm: number;
  stiffnessNm: number;
  dampingZeta: number;
  omegaN: number;
  periodTn: number;
  omegaD: number;
  periodTd: number | null;
  criticalDampingCcr: number;
  dampingC: number;
  regime: DampingRegime;
  /** Amplitude after 1 full damped cycle starting from x0 = 10 cm (for underdamped), or at t = Tn otherwise. */
  afterOneCycleCm: number;
  cycleDropPct: number;
  responseCurve: TimeSeriesPoint[];
  envelopeUpper: TimeSeriesPoint[];
}

export function computeDifferentialEquationsState(
  sepLambdaInput: number,
  massTonInput: number,
  stiffnessKNmInput: number,
  dampingZetaInput: number,
  x0Cm = 10
): DifferentialEquationsState {
  const sepLambda = clamp(sepLambdaInput, 0.05, 0.6);
  const sepHalfLifeSec = Math.LN2 / sepLambda;
  const sepDecayCurve: TimeSeriesPoint[] = [];
  for (let i = 0; i <= 60; i += 1) {
    const t = (i / 60) * 15;
    sepDecayCurve.push({ t, y: 10 * Math.exp(-sepLambda * t) });
  }

  const massTon = clamp(massTonInput, 5, 60);
  const stiffnessKNm = clamp(stiffnessKNmInput, 200, 2000);
  const dampingZeta = clamp(dampingZetaInput, 0, 1.8);

  const massKg = massTon * 1000;
  const stiffnessNm = stiffnessKNm * 1000;
  const omegaN = Math.sqrt(stiffnessNm / massKg);
  const periodTn = (2 * Math.PI) / omegaN;
  const criticalDampingCcr = 2 * Math.sqrt(stiffnessNm * massKg);
  const dampingC = dampingZeta * criticalDampingCcr;

  let regime: DampingRegime;
  if (dampingZeta < 0.005) {
    regime = 'undamped';
  } else if (dampingZeta < 0.995) {
    regime = 'underdamped';
  } else if (dampingZeta <= 1.005) {
    regime = 'critical';
  } else {
    regime = 'overdamped';
  }

  const omegaD = dampingZeta < 1 ? omegaN * Math.sqrt(Math.max(0, 1 - dampingZeta * dampingZeta)) : 0;
  const periodTd = omegaD > 1e-6 ? (2 * Math.PI) / omegaD : null;

  const evalSdof = (t: number): number => {
    if (regime === 'undamped') {
      return x0Cm * Math.cos(omegaN * t);
    }
    if (regime === 'underdamped') {
      const root = Math.sqrt(Math.max(1e-9, 1 - dampingZeta * dampingZeta));
      return (
        x0Cm *
        Math.exp(-dampingZeta * omegaN * t) *
        (Math.cos(omegaD * t) + (dampingZeta / root) * Math.sin(omegaD * t))
      );
    }
    if (regime === 'critical') {
      return x0Cm * (1 + omegaN * t) * Math.exp(-omegaN * t);
    }
    const s = Math.sqrt(Math.max(1e-9, dampingZeta * dampingZeta - 1));
    const r1 = omegaN * (-dampingZeta + s);
    const r2 = omegaN * (-dampingZeta - s);
    return (x0Cm * (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t))) / (r2 - r1);
  };

  const tCycle = periodTd ?? periodTn;
  const afterOneCycleCm = Math.abs(evalSdof(tCycle));
  const cycleDropPct = clamp(((x0Cm - afterOneCycleCm) / x0Cm) * 100, 0, 100);

  const tMax = 6;
  const responseCurve: TimeSeriesPoint[] = [];
  const envelopeUpper: TimeSeriesPoint[] = [];
  for (let i = 0; i <= 120; i += 1) {
    const t = (i / 120) * tMax;
    responseCurve.push({ t, y: evalSdof(t) });
    envelopeUpper.push({ t, y: x0Cm * Math.exp(-Math.min(dampingZeta, 1) * omegaN * t) });
  }

  return {
    sepLambda,
    sepHalfLifeSec,
    sepDecayCurve,
    massTon,
    massKg,
    stiffnessKNm,
    stiffnessNm,
    dampingZeta,
    omegaN,
    periodTn,
    omegaD,
    periodTd,
    criticalDampingCcr,
    dampingC,
    regime,
    afterOneCycleCm,
    cycleDropPct,
    responseCurve,
    envelopeUpper,
  };
}

// ============================================================================
// 2. CENTROID & MOMENT OF INERTIA — T-SECTION (f1_centroid)
// ============================================================================

export interface CentroidInertiaState {
  bfMm: number;
  tfMm: number;
  twMm: number;
  hwMm: number;
  totalHeightMm: number;
  areaWebMm2: number;
  areaFlangeMm2: number;
  totalAreaMm2: number;
  yWebMm: number;
  yFlangeMm: number;
  yBarMm: number;
  cBotMm: number;
  cTopMm: number;
  icWebMm4: number;
  icFlangeMm4: number;
  ad2WebMm4: number;
  ad2FlangeMm4: number;
  ixMm4: number;
  rxMm: number;
  sBotMm3: number;
  sTopMm3: number;
  momentKNm: number;
  sigmaBotMPa: number;
  sigmaTopMPa: number;
}

export function computeCentroidInertiaState(
  bfMmInput: number,
  tfMmInput: number,
  twMmInput: number,
  hwMmInput: number,
  momentKNmInput = 15
): CentroidInertiaState {
  const bfMm = clamp(bfMmInput, 60, 240);
  const tfMm = clamp(tfMmInput, 10, 40);
  const twMm = clamp(twMmInput, 10, 40);
  const hwMm = clamp(hwMmInput, 60, 200);
  const momentKNm = clamp(momentKNmInput, 1, 60);

  const totalHeightMm = hwMm + tfMm;
  const areaWebMm2 = twMm * hwMm;
  const areaFlangeMm2 = bfMm * tfMm;
  const totalAreaMm2 = areaWebMm2 + areaFlangeMm2;

  const yWebMm = hwMm / 2;
  const yFlangeMm = hwMm + tfMm / 2;
  const yBarMm = (areaWebMm2 * yWebMm + areaFlangeMm2 * yFlangeMm) / totalAreaMm2;

  const cBotMm = yBarMm;
  const cTopMm = totalHeightMm - yBarMm;

  const icWebMm4 = (twMm * Math.pow(hwMm, 3)) / 12;
  const icFlangeMm4 = (bfMm * Math.pow(tfMm, 3)) / 12;
  const dWeb = yWebMm - yBarMm;
  const dFlange = yFlangeMm - yBarMm;
  const ad2WebMm4 = areaWebMm2 * dWeb * dWeb;
  const ad2FlangeMm4 = areaFlangeMm2 * dFlange * dFlange;

  const ixMm4 = icWebMm4 + ad2WebMm4 + icFlangeMm4 + ad2FlangeMm4;
  const rxMm = Math.sqrt(ixMm4 / totalAreaMm2);
  const sBotMm3 = ixMm4 / Math.max(1e-6, cBotMm);
  const sTopMm3 = ixMm4 / Math.max(1e-6, cTopMm);

  const momentNmm = momentKNm * 1e6;
  const sigmaBotMPa = momentNmm / sBotMm3;
  const sigmaTopMPa = momentNmm / sTopMm3;

  return {
    bfMm,
    tfMm,
    twMm,
    hwMm,
    totalHeightMm,
    areaWebMm2,
    areaFlangeMm2,
    totalAreaMm2,
    yWebMm,
    yFlangeMm,
    yBarMm,
    cBotMm,
    cTopMm,
    icWebMm4,
    icFlangeMm4,
    ad2WebMm4,
    ad2FlangeMm4,
    ixMm4,
    rxMm,
    sBotMm3,
    sTopMm3,
    momentKNm,
    sigmaBotMPa,
    sigmaTopMPa,
  };
}

// ============================================================================
// 3. SHEAR STRESS & TORSION (f1_torsion)
// ============================================================================

export interface ShearTorsionState {
  // Stage 4: shear flow q = 20 kN/m & nail spacing s
  spacingMm: number;
  shearFlowKNm: number;
  nailForceKN: number;
  // Rectangular beam shear
  shearVKN: number;
  beamBMm: number;
  beamHMm: number;
  beamAreaMm2: number;
  beamIMm4: number;
  tauAvgMPa: number;
  tauMaxMPa: number;
  // Circular shaft torsion
  shaftType: ShaftSectionType;
  torqueKNm: number;
  shaftDoMm: number;
  shaftDiMm: number;
  effectiveDiMm: number;
  shaftLM: number;
  modulusGGPa: number;
  polarJM4: number;
  polarJMm4: number;
  torsionTauMaxMPa: number;
  torsionTauInnerMPa: number;
  twistRad: number;
  twistDeg: number;
}

export function computeShearTorsionState(params: {
  spacingMm: number;
  shearVKN: number;
  beamBMm: number;
  beamHMm: number;
  torqueKNm: number;
  shaftDoMm: number;
  shaftDiMm: number;
  shaftLM: number;
  modulusGGPa: number;
  shaftType: ShaftSectionType;
}): ShearTorsionState {
  const spacingMm = clamp(params.spacingMm, 50, 400);
  const shearFlowKNm = 20;
  const nailForceKN = shearFlowKNm * (spacingMm / 1000);

  const shearVKN = clamp(params.shearVKN, 5, 120);
  const beamBMm = clamp(params.beamBMm, 50, 300);
  const beamHMm = clamp(params.beamHMm, 100, 500);
  const beamAreaMm2 = beamBMm * beamHMm;
  const beamIMm4 = (beamBMm * Math.pow(beamHMm, 3)) / 12;
  const tauAvgMPa = (shearVKN * 1000) / beamAreaMm2;
  const tauMaxMPa = 1.5 * tauAvgMPa;

  const torqueKNm = clamp(params.torqueKNm, 0.2, 6);
  const shaftDoMm = clamp(params.shaftDoMm, 20, 120);
  const shaftDiMm = clamp(params.shaftDiMm, 10, 90);
  const effectiveDiMm = params.shaftType === 'hollow' ? Math.min(shaftDiMm, shaftDoMm - 6) : 0;
  const shaftLM = clamp(params.shaftLM, 0.4, 3);
  const modulusGGPa = clamp(params.modulusGGPa, 20, 100);

  const doM = shaftDoMm / 1000;
  const diM = effectiveDiMm / 1000;
  const polarJM4 = (Math.PI * (Math.pow(doM, 4) - Math.pow(diM, 4))) / 32;
  const polarJMm4 = polarJM4 * 1e12;

  const torqueNm = torqueKNm * 1000;
  const torsionTauMaxMPa = ((torqueNm * (doM / 2)) / polarJM4) / 1e6;
  const torsionTauInnerMPa =
    params.shaftType === 'hollow' ? ((torqueNm * (diM / 2)) / polarJM4) / 1e6 : 0;
  const twistRad = (torqueNm * shaftLM) / (modulusGGPa * 1e9 * polarJM4);
  const twistDeg = (twistRad * 180) / Math.PI;

  return {
    spacingMm,
    shearFlowKNm,
    nailForceKN,
    shearVKN,
    beamBMm,
    beamHMm,
    beamAreaMm2,
    beamIMm4,
    tauAvgMPa,
    tauMaxMPa,
    shaftType: params.shaftType,
    torqueKNm,
    shaftDoMm,
    shaftDiMm,
    effectiveDiMm,
    shaftLM,
    modulusGGPa,
    polarJM4,
    polarJMm4,
    torsionTauMaxMPa,
    torsionTauInnerMPa,
    twistRad,
    twistDeg,
  };
}

// ============================================================================
// 4. SOIL PHASES & PROCTOR COMPACTION (f3_compaction)
// ============================================================================

export type AtterbergState = 'solid' | 'plastic' | 'liquid';
export type CompactionSide = 'dry' | 'optimum' | 'wet';

export interface ProctorCurvePoint {
  w: number;
  gammaD: number;
  zav: number;
}

export interface SoilCompactionState {
  // Stage 2: 3-phase diagram
  p2E: number;
  p2SPct: number;
  p2PorosityPct: number;
  p2SolidFrac: number;
  p2WaterFrac: number;
  p2AirFrac: number;
  // Stage 3: phase formulas (S*e = w*Gs)
  f3W: number;
  f3E: number;
  f3Gs: number;
  f3PorosityPct: number;
  f3SatPct: number;
  f3GammaD: number;
  f3GammaTotal: number;
  // Stage 4: Atterberg limits
  attW: number;
  attPL: number;
  attLL: number;
  attPI: number;
  attLI: number;
  attState: AtterbergState;
  // Stage 6: Proctor curve
  proctorMode: ProctorEnergyMode;
  proctorW: number;
  proctorOmc: number;
  proctorGammaDMax: number;
  proctorGammaD: number;
  proctorZavAtW: number;
  proctorSatPct: number;
  proctorSide: CompactionSide;
  standardCurve: ProctorCurvePoint[];
  modifiedCurve: ProctorCurvePoint[];
  // Stage 7: Field relative compaction
  fieldGamma: number;
  fieldW: number;
  proctorMax: number;
  fieldGammaD: number;
  relativeCompactionPct: number;
  fieldPasses95: boolean;
  fieldVoidRatio: number;
  fieldSatPct: number;
}

const GAMMA_W = 9.81;

function evalZav(wPct: number, gs = 2.7): number {
  return (gs * GAMMA_W) / (1 + (wPct / 100) * gs);
}

function evalProctorGammaD(wPct: number, mode: ProctorEnergyMode, gs = 2.7): number {
  const omc = mode === 'standard' ? 15.5 : 12.2;
  const gMax = mode === 'standard' ? 17.6 : 19.4;
  const curvature = mode === 'standard' ? 0.048 : 0.062;
  const raw = gMax - curvature * Math.pow(wPct - omc, 2);
  const zavCap = evalZav(wPct, gs) - 0.18;
  return Math.max(12.5, Math.min(raw, zavCap));
}

export function computeSoilCompactionState(params: {
  voidRatioE: number;
  saturationPct: number;
  waterContentPct: number;
  gs: number;
  attW: number;
  attPL: number;
  attLL: number;
  proctorW: number;
  proctorMode: ProctorEnergyMode;
  fieldGamma: number;
  fieldW: number;
  proctorMax: number;
}): SoilCompactionState {
  // Stage 2
  const p2E = clamp(params.voidRatioE, 0.3, 1.1);
  const p2SPct = clamp(params.saturationPct, 0, 100);
  const vt = 1 + p2E;
  const vw = (p2SPct / 100) * p2E;
  const va = p2E - vw;
  const p2PorosityPct = (p2E / vt) * 100;
  const p2SolidFrac = 1 / vt;
  const p2WaterFrac = vw / vt;
  const p2AirFrac = va / vt;

  // Stage 3
  const f3W = clamp(params.waterContentPct, 5, 30);
  const f3E = clamp(params.voidRatioE, 0.35, 1.0);
  const f3Gs = clamp(params.gs, 2.6, 2.8);
  const f3PorosityPct = (f3E / (1 + f3E)) * 100;
  const f3SatPct = clamp((f3W * f3Gs) / f3E, 0, 100);
  const f3GammaD = (f3Gs * GAMMA_W) / (1 + f3E);
  const f3GammaTotal = f3GammaD * (1 + f3W / 100);

  // Stage 4
  const attW = clamp(params.attW, 5, 60);
  const attPL = clamp(params.attPL, 10, 30);
  const attLL = Math.max(attPL + 2, clamp(params.attLL, 25, 55));
  const attPI = attLL - attPL;
  const attLI = (attW - attPL) / attPI;
  const attState: AtterbergState = attW < attPL ? 'solid' : attW <= attLL ? 'plastic' : 'liquid';

  // Stage 6
  const proctorMode = params.proctorMode;
  const proctorW = clamp(params.proctorW, 8, 24);
  const proctorOmc = proctorMode === 'standard' ? 15.5 : 12.2;
  const proctorGammaDMax = proctorMode === 'standard' ? 17.6 : 19.4;
  const proctorGammaD = evalProctorGammaD(proctorW, proctorMode, 2.7);
  const proctorZavAtW = evalZav(proctorW, 2.7);
  const eAtW = Math.max(0.05, (2.7 * GAMMA_W) / proctorGammaD - 1);
  const proctorSatPct = clamp(((proctorW / 100) * 2.7 * 100) / eAtW, 0, 100);
  const proctorSide: CompactionSide =
    Math.abs(proctorW - proctorOmc) <= 0.6
      ? 'optimum'
      : proctorW < proctorOmc
        ? 'dry'
        : 'wet';

  const standardCurve: ProctorCurvePoint[] = [];
  const modifiedCurve: ProctorCurvePoint[] = [];
  for (let w = 8; w <= 24.001; w += 0.5) {
    const rw = Number(w.toFixed(1));
    const zav = evalZav(rw, 2.7);
    standardCurve.push({ w: rw, gammaD: evalProctorGammaD(rw, 'standard', 2.7), zav });
    modifiedCurve.push({ w: rw, gammaD: evalProctorGammaD(rw, 'modified', 2.7), zav });
  }

  // Stage 7
  const fieldGamma = clamp(params.fieldGamma, 17, 22);
  const fieldW = clamp(params.fieldW, 8, 25);
  const proctorMax = clamp(params.proctorMax, 16.5, 20);
  const fieldGammaD = fieldGamma / (1 + fieldW / 100);
  const relativeCompactionPct = (fieldGammaD / proctorMax) * 100;
  const fieldPasses95 = relativeCompactionPct >= 95;
  const fieldVoidRatio = Math.max(0.05, (2.7 * GAMMA_W) / fieldGammaD - 1);
  const fieldSatPct = clamp(((fieldW / 100) * 2.7 * 100) / fieldVoidRatio, 0, 100);

  return {
    p2E,
    p2SPct,
    p2PorosityPct,
    p2SolidFrac,
    p2WaterFrac,
    p2AirFrac,
    f3W,
    f3E,
    f3Gs,
    f3PorosityPct,
    f3SatPct,
    f3GammaD,
    f3GammaTotal,
    attW,
    attPL,
    attLL,
    attPI,
    attLI,
    attState,
    proctorMode,
    proctorW,
    proctorOmc,
    proctorGammaDMax,
    proctorGammaD,
    proctorZavAtW,
    proctorSatPct,
    proctorSide,
    standardCurve,
    modifiedCurve,
    fieldGamma,
    fieldW,
    proctorMax,
    fieldGammaD,
    relativeCompactionPct,
    fieldPasses95,
    fieldVoidRatio,
    fieldSatPct,
  };
}

// ============================================================================
// 5. ROAD PAVEMENT & STRESS BULB (f4_flex_pave)
// ============================================================================

export interface PavementCaseMetrics {
  haCm: number;
  hbCm: number;
  axleKN: number;
  cbrPct: number;
  mrMPa: number;
  subgradeStressKPa: number;
  allowableStressKPa: number;
  safetyFactor: number;
  relativeDamageIndex: number;
  status: 'safe' | 'marginal' | 'critical';
}

export interface RoadPavementState {
  // Stage 4: ESAL 4th power law
  axleLoadS4KN: number;
  esalVs80: number;
  esalVsCar10: number;
  // Stage 6: Stress bulb simulator
  sim: PavementCaseMetrics;
  // Stage 7: Fixed Case A vs Case B comparison (CBR=5%, P=80 kN)
  caseA: PavementCaseMetrics;
  caseB: PavementCaseMetrics;
  caseABDamageRatio: number;
}

export function evaluatePavementStress(
  haCmInput: number,
  hbCmInput: number,
  axleKNInput: number,
  cbrPctInput: number
): PavementCaseMetrics {
  const haCm = clamp(haCmInput, 4, 20);
  const hbCm = clamp(hbCmInput, 10, 45);
  const axleKN = clamp(axleKNInput, 20, 160);
  const cbrPct = clamp(cbrPctInput, 2, 20);

  // Educational circular load-spread model calibrated to Stage 7 benchmarks:
  // P = 80 kN, CBR = 5%:
  //   Case A (ha = 6 cm, hb = 15 cm)  -> ~53.6 kPa
  //   Case B (ha = 12 cm, hb = 30 cm) -> ~25.6 kPa (~19.2x lower damage)
  const wheelLoadKN = axleKN / 2;
  const spreadRadiusM = 0.27 + 1.5 * (haCm / 100) + 0.85 * (hbCm / 100);
  const subgradeStressKPa = wheelLoadKN / (Math.PI * spreadRadiusM * spreadRadiusM);

  const mrMPa = 10.3 * cbrPct;
  const allowableStressKPa = 10 * cbrPct;
  const safetyFactor = allowableStressKPa / Math.max(1e-6, subgradeStressKPa);
  const relativeDamageIndex = Math.pow(subgradeStressKPa / allowableStressKPa, 4);

  const status: 'safe' | 'marginal' | 'critical' =
    safetyFactor >= 1.25 ? 'safe' : safetyFactor >= 0.95 ? 'marginal' : 'critical';

  return {
    haCm,
    hbCm,
    axleKN,
    cbrPct,
    mrMPa,
    subgradeStressKPa,
    allowableStressKPa,
    safetyFactor,
    relativeDamageIndex,
    status,
  };
}

export function computeRoadPavementState(params: {
  axleLoadS4KN: number;
  asphaltHaCm: number;
  baseHbCm: number;
  axleLoadSimKN: number;
  subgradeCbr: number;
}): RoadPavementState {
  const axleLoadS4KN = clamp(params.axleLoadS4KN, 10, 160);
  const esalVs80 = Math.pow(axleLoadS4KN / 80, 4);
  const esalVsCar10 = Math.pow(axleLoadS4KN / 10, 4);

  const sim = evaluatePavementStress(
    params.asphaltHaCm,
    params.baseHbCm,
    params.axleLoadSimKN,
    params.subgradeCbr
  );
  const caseA = evaluatePavementStress(6, 15, 80, 5);
  const caseB = evaluatePavementStress(12, 30, 80, 5);
  const caseABDamageRatio = Math.pow(caseA.subgradeStressKPa / caseB.subgradeStressKPa, 4);

  return {
    axleLoadS4KN,
    esalVs80,
    esalVsCar10,
    sim,
    caseA,
    caseB,
    caseABDamageRatio,
  };
}
