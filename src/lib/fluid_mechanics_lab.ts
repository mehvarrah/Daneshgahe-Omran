/**
 * Pure TypeScript Fluid Mechanics Physics & Laboratory Solver Engine
 * Grounded in Munson/Young/Okiishi, Frank M. White, Cengel & Cimbala, and MIT 1.060 SI standards.
 * Zero DOM/React dependencies — 100% deterministic & unit-tested.
 */

export const GRAVITY_SI = 9.80665; // m/s^2 (standard gravity)
export const STANDARD_ATM_KPA = 101.325; // kPa at sea level

export interface WaterPropertyPoint {
  tempC: number;
  rho: number; // kg/m^3
  gammaKnM3: number; // kN/m^3
  muPaS: number; // N·s/m^2 (Pa·s)
  nuM2S: number; // m^2/s
  sigmaNM: number; // N/m (water-air surface tension)
  pvKpa: number; // kPa absolute vapor pressure
  bulkModulusGpa: number; // GPa isothermal bulk modulus Ev
}

/**
 * Standard SI Physical Properties of Pure Water (0°C to 100°C)
 * Source: Munson/Okiishi & Frank M. White Appendix Tables (SI).
 */
export const WATER_PROPERTIES_TABLE: readonly WaterPropertyPoint[] = [
  { tempC: 0, rho: 999.8, gammaKnM3: 9.805, muPaS: 1.787e-3, nuM2S: 1.787e-6, sigmaNM: 0.0756, pvKpa: 0.611, bulkModulusGpa: 2.02 },
  { tempC: 5, rho: 1000.0, gammaKnM3: 9.807, muPaS: 1.519e-3, nuM2S: 1.519e-6, sigmaNM: 0.0749, pvKpa: 0.872, bulkModulusGpa: 2.06 },
  { tempC: 10, rho: 999.7, gammaKnM3: 9.804, muPaS: 1.307e-3, nuM2S: 1.307e-6, sigmaNM: 0.0742, pvKpa: 1.228, bulkModulusGpa: 2.10 },
  { tempC: 15, rho: 999.1, gammaKnM3: 9.798, muPaS: 1.139e-3, nuM2S: 1.140e-6, sigmaNM: 0.0735, pvKpa: 1.705, bulkModulusGpa: 2.14 },
  { tempC: 20, rho: 998.2, gammaKnM3: 9.789, muPaS: 1.002e-3, nuM2S: 1.004e-6, sigmaNM: 0.0728, pvKpa: 2.339, bulkModulusGpa: 2.19 },
  { tempC: 25, rho: 997.0, gammaKnM3: 9.777, muPaS: 8.904e-4, nuM2S: 8.931e-7, sigmaNM: 0.0720, pvKpa: 3.169, bulkModulusGpa: 2.22 },
  { tempC: 30, rho: 995.7, gammaKnM3: 9.764, muPaS: 7.975e-4, nuM2S: 8.009e-7, sigmaNM: 0.0712, pvKpa: 4.246, bulkModulusGpa: 2.25 },
  { tempC: 40, rho: 992.2, gammaKnM3: 9.730, muPaS: 6.529e-4, nuM2S: 6.580e-7, sigmaNM: 0.0696, pvKpa: 7.384, bulkModulusGpa: 2.28 },
  { tempC: 60, rho: 983.2, gammaKnM3: 9.642, muPaS: 4.665e-4, nuM2S: 4.745e-7, sigmaNM: 0.0662, pvKpa: 19.94, bulkModulusGpa: 2.29 },
  { tempC: 80, rho: 971.8, gammaKnM3: 9.530, muPaS: 3.547e-4, nuM2S: 3.650e-7, sigmaNM: 0.0626, pvKpa: 47.39, bulkModulusGpa: 2.27 },
  { tempC: 100, rho: 958.4, gammaKnM3: 9.399, muPaS: 2.818e-4, nuM2S: 2.940e-7, sigmaNM: 0.0589, pvKpa: 101.33, bulkModulusGpa: 2.20 },
];

export function getWaterProperties(tempC: number): WaterPropertyPoint {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(tempC) ? tempC : 20));
  for (let i = 0; i < WATER_PROPERTIES_TABLE.length - 1; i++) {
    const lo = WATER_PROPERTIES_TABLE[i];
    const hi = WATER_PROPERTIES_TABLE[i + 1];
    if (clamped >= lo.tempC && clamped <= hi.tempC) {
      const t = (clamped - lo.tempC) / (hi.tempC - lo.tempC);
      const lerp = (a: number, b: number) => a + (b - a) * t;
      const rho = lerp(lo.rho, hi.rho);
      const muPaS = lerp(lo.muPaS, hi.muPaS);
      return {
        tempC: clamped,
        rho,
        gammaKnM3: (rho * GRAVITY_SI) / 1000,
        muPaS,
        nuM2S: muPaS / rho,
        sigmaNM: lerp(lo.sigmaNM, hi.sigmaNM),
        pvKpa: lerp(lo.pvKpa, hi.pvKpa),
        bulkModulusGpa: lerp(lo.bulkModulusGpa, hi.bulkModulusGpa),
      };
    }
  }
  return WATER_PROPERTIES_TABLE[WATER_PROPERTIES_TABLE.length - 1];
}

export function getAtmosphericPressureKpa(elevationM: number): number {
  const z = Math.max(-500, Math.min(6000, Number.isFinite(elevationM) ? elevationM : 0));
  return STANDARD_ATM_KPA * Math.pow(1 - 2.25577e-5 * z, 5.25588);
}

// ---------------------------------------------------------------------------
// 1. Capillary Rise Solver
// ---------------------------------------------------------------------------
export interface CapillaryInput {
  diameterMm: number;
  tempC?: number;
  contactAngleDeg?: number;
}

export interface CapillaryResult {
  riseMm: number;
  riseM: number;
  surfaceTensionNM: number;
  gammaKnM3: number;
}

export function solveCapillaryRise(input: CapillaryInput): CapillaryResult {
  const D = Math.max(0.05, input.diameterMm) / 1000;
  const props = getWaterProperties(input.tempC ?? 20);
  const thetaRad = ((input.contactAngleDeg ?? 0) * Math.PI) / 180;
  const gammaN = props.gammaKnM3 * 1000;
  const riseM = (4 * props.sigmaNM * Math.cos(thetaRad)) / (gammaN * D);
  return {
    riseMm: riseM * 1000,
    riseM,
    surfaceTensionNM: props.sigmaNM,
    gammaKnM3: props.gammaKnM3,
  };
}

// ---------------------------------------------------------------------------
// 2. Submerged Inclined Plane Gate Hydrostatics + Buoyancy Stability (GM)
// ---------------------------------------------------------------------------
export interface HydrostaticGateInput {
  topDepthM: number; // vertical depth to top edge (>= 0)
  gateLengthM: number; // slant length L along gate (> 0)
  gateWidthM: number; // width b perpendicular to page (> 0)
  inclinationDeg: number; // angle theta from horizontal (15..90 deg)
  fluidSG?: number; // default 1.0 (freshwater)
  tempC?: number; // default 20°C
}

export interface HydrostaticGateResult {
  gammaKnM3: number;
  areaM2: number;
  centroidDepthM: number; // h_bar (vertical)
  centroidSlantM: number; // y_bar (along inclined plane from free surface)
  inertiaIxcM4: number; // b * L^3 / 12
  resultantForceKn: number; // F_R = gamma * h_bar * A
  centerOfPressureSlantM: number; // y_p = y_bar + I_xc / (y_bar * A)
  centerOfPressureDepthM: number; // h_p = y_p * sin(theta)
  eccentricityM: number; // y_p - y_bar
  topPressureKpa: number;
  bottomPressureKpa: number;
  hingeBottomMomentKnm: number; // overturning moment about bottom hinge
  topHoldForceKn: number; // normal force at top edge to balance bottom hinge
  horizontalComponentKn: number; // F_R * sin(theta)
  verticalComponentKn: number; // F_R * cos(theta)
}

export function solveHydrostaticGate(input: HydrostaticGateInput): HydrostaticGateResult {
  const hTop = Math.max(0, Number.isFinite(input.topDepthM) ? input.topDepthM : 0);
  const L = Math.max(0.1, Number.isFinite(input.gateLengthM) ? input.gateLengthM : 2);
  const b = Math.max(0.1, Number.isFinite(input.gateWidthM) ? input.gateWidthM : 2);
  const thetaDeg = Math.max(15, Math.min(90, Number.isFinite(input.inclinationDeg) ? input.inclinationDeg : 90));
  const thetaRad = (thetaDeg * Math.PI) / 180;
  const sinT = Math.sin(thetaRad);
  const cosT = Math.cos(thetaRad);
  const sg = Math.max(0.5, Math.min(13.6, input.fluidSG ?? 1.0));
  const baseProps = getWaterProperties(input.tempC ?? 20);
  const gamma = baseProps.gammaKnM3 * sg;

  const A = b * L;
  const hBar = hTop + 0.5 * L * sinT;
  const yBar = hBar / sinT;
  const Ixc = (b * Math.pow(L, 3)) / 12;
  const F_R = gamma * hBar * A;
  const ecc = Ixc / (yBar * A);
  const yP = yBar + ecc;
  const hP = yP * sinT;

  const hBot = hTop + L * sinT;
  const topPressureKpa = gamma * hTop;
  const bottomPressureKpa = gamma * hBot;

  const yBot = yBar + 0.5 * L;
  const armFromBottom = Math.max(0, yBot - yP);
  const hingeBottomMomentKnm = F_R * armFromBottom;
  const topHoldForceKn = hingeBottomMomentKnm / L;

  return {
    gammaKnM3: gamma,
    areaM2: A,
    centroidDepthM: hBar,
    centroidSlantM: yBar,
    inertiaIxcM4: Ixc,
    resultantForceKn: F_R,
    centerOfPressureSlantM: yP,
    centerOfPressureDepthM: hP,
    eccentricityM: ecc,
    topPressureKpa,
    bottomPressureKpa,
    hingeBottomMomentKnm,
    topHoldForceKn,
    horizontalComponentKn: F_R * sinT,
    verticalComponentKn: F_R * cosT,
  };
}

export interface BuoyancyStabilityInput {
  beamWidthM: number; // B (rolling width, m)
  lengthM: number; // L (caisson length, m)
  totalHeightM: number; // H (m)
  draftM: number; // d (submerged depth, 0 < d < H)
  cgHeightFromKeelM: number; // KG (m)
  fluidSG?: number; // default 1.025 seawater or 1.0 freshwater
  tempC?: number;
}

export interface BuoyancyStabilityResult {
  displacedVolumeM3: number;
  buoyantForceKn: number;
  freeboardM: number;
  kbM: number;
  waterplaneInertiaM4: number;
  bmM: number;
  bgM: number;
  gmM: number;
  stabilityStatus: 'stable' | 'neutral' | 'unstable';
  rightingMoment1DegKnm: number;
}

export function solveBuoyancyStability(input: BuoyancyStabilityInput): BuoyancyStabilityResult {
  const B = Math.max(0.5, Number.isFinite(input.beamWidthM) ? input.beamWidthM : 6);
  const L = Math.max(0.5, Number.isFinite(input.lengthM) ? input.lengthM : 12);
  const H = Math.max(0.5, Number.isFinite(input.totalHeightM) ? input.totalHeightM : 5);
  const d = Math.max(0.1, Math.min(H - 0.05, Number.isFinite(input.draftM) ? input.draftM : 2.5));
  const KG = Math.max(0.1, Math.min(H * 1.2, Number.isFinite(input.cgHeightFromKeelM) ? input.cgHeightFromKeelM : 2.0));
  const sg = Math.max(0.7, Math.min(1.3, input.fluidSG ?? 1.0));
  const gamma = getWaterProperties(input.tempC ?? 20).gammaKnM3 * sg;

  const vol = B * L * d;
  const F_B = gamma * vol;
  const KB = d / 2;
  const I = (L * Math.pow(B, 3)) / 12;
  const BM = I / vol; // equals B^2 / (12*d)
  const BG = KG - KB;
  const GM = BM - BG;

  let stabilityStatus: 'stable' | 'neutral' | 'unstable' = 'stable';
  if (GM < -0.02) stabilityStatus = 'unstable';
  else if (Math.abs(GM) <= 0.02) stabilityStatus = 'neutral';

  const rightingMoment1DegKnm = F_B * GM * Math.sin(Math.PI / 180);

  return {
    displacedVolumeM3: vol,
    buoyantForceKn: F_B,
    freeboardM: Math.max(0, H - d),
    kbM: KB,
    waterplaneInertiaM4: I,
    bmM: BM,
    bgM: BG,
    gmM: GM,
    stabilityStatus,
    rightingMoment1DegKnm,
  };
}

// ---------------------------------------------------------------------------
// 3. Venturi Meter, Pitot-Static Tube & Cavitation Safety Solver
// ---------------------------------------------------------------------------
export interface VenturiPitotInput {
  d1Mm: number; // inlet diameter (mm)
  d2Mm: number; // throat diameter (mm, < d1Mm)
  dischargeLs: number; // Q (L/s)
  inletPressureKpa: number; // p1 gauge (kPa)
  manometerSG: number; // e.g., 13.6 for Hg, 2.95 for heavy oil
  dischargeCoeffCd?: number; // default 0.98
  elevationM?: number; // site altitude for local p_atm (m)
  tempC?: number; // water temperature (°C)
}

export interface VenturiPitotResult {
  betaRatio: number; // D2 / D1
  v1Ms: number;
  v2Ms: number;
  velHead1M: number;
  velHead2M: number;
  idealDeltaPKpa: number;
  measuredDeltaPKpa: number;
  p2GaugeKpa: number;
  pAtmKpa: number;
  p2AbsKpa: number;
  vaporPressureKpa: number;
  cavitationMarginKpa: number;
  cavitationStatus: 'safe' | 'marginal' | 'cavitation';
  manometerDeflectionMm: number;
  pitotStagnation1Kpa: number;
  hgl1M: number;
  egl1M: number;
  hgl2M: number;
  egl2M: number;
  reynoldsThroat: number;
}

export function solveVenturiAndPitot(input: VenturiPitotInput): VenturiPitotResult {
  const d1Mm = Math.max(40, Number.isFinite(input.d1Mm) ? input.d1Mm : 200);
  const d2Mm = Math.max(20, Math.min(d1Mm * 0.92, Number.isFinite(input.d2Mm) ? input.d2Mm : 100));
  const Qm3s = Math.max(0.1, Number.isFinite(input.dischargeLs) ? input.dischargeLs : 60) / 1000;
  const p1Gauge = Number.isFinite(input.inletPressureKpa) ? input.inletPressureKpa : 150;
  const sgM = Math.max(1.1, Math.min(13.6, Number.isFinite(input.manometerSG) ? input.manometerSG : 13.6));
  const Cd = Math.max(0.85, Math.min(1.0, input.dischargeCoeffCd ?? 0.98));
  const props = getWaterProperties(input.tempC ?? 20);
  const pAtmKpa = getAtmosphericPressureKpa(input.elevationM ?? 0);

  const D1 = d1Mm / 1000;
  const D2 = d2Mm / 1000;
  const A1 = (Math.PI * D1 * D1) / 4;
  const A2 = (Math.PI * D2 * D2) / 4;
  const v1Ms = Qm3s / A1;
  const v2Ms = Qm3s / A2;
  const velHead1M = (v1Ms * v1Ms) / (2 * GRAVITY_SI);
  const velHead2M = (v2Ms * v2Ms) / (2 * GRAVITY_SI);

  const idealDeltaPKpa = (0.5 * props.rho * (v2Ms * v2Ms - v1Ms * v1Ms)) / 1000;
  const measuredDeltaPKpa = idealDeltaPKpa / (Cd * Cd);
  const p2GaugeKpa = p1Gauge - measuredDeltaPKpa;
  const p2AbsKpa = pAtmKpa + p2GaugeKpa;
  const cavitationMarginKpa = p2AbsKpa - props.pvKpa;

  let cavitationStatus: 'safe' | 'marginal' | 'cavitation' = 'safe';
  if (cavitationMarginKpa <= 0) cavitationStatus = 'cavitation';
  else if (cavitationMarginKpa < 15) cavitationStatus = 'marginal';

  const manometerDeflectionM = measuredDeltaPKpa / (props.gammaKnM3 * (sgM - 1));
  const pitotStagnation1Kpa = p1Gauge + (0.5 * props.rho * v1Ms * v1Ms) / 1000;

  const hgl1M = p1Gauge / props.gammaKnM3;
  const egl1M = hgl1M + velHead1M;
  const hgl2M = p2GaugeKpa / props.gammaKnM3;
  const egl2M = hgl2M + velHead2M;
  const reynoldsThroat = (v2Ms * D2) / props.nuM2S;

  return {
    betaRatio: D2 / D1,
    v1Ms,
    v2Ms,
    velHead1M,
    velHead2M,
    idealDeltaPKpa,
    measuredDeltaPKpa,
    p2GaugeKpa,
    pAtmKpa,
    p2AbsKpa,
    vaporPressureKpa: props.pvKpa,
    cavitationMarginKpa,
    cavitationStatus,
    manometerDeflectionMm: manometerDeflectionM * 1000,
    pitotStagnation1Kpa,
    hgl1M,
    egl1M,
    hgl2M,
    egl2M,
    reynoldsThroat,
  };
}

// ---------------------------------------------------------------------------
// 4. Control-Volume Linear Momentum on a Horizontal Reducing Pipe Bend
// ---------------------------------------------------------------------------
export interface PipeBendMomentumInput {
  d1Mm: number; // inlet diameter (mm)
  d2Mm: number; // outlet diameter (mm)
  dischargeLs: number; // Q (L/s)
  bendAngleDeg: number; // deflection angle theta (15..180 deg)
  inletPressureKpa: number; // p1 gauge (kPa)
  minorLossK?: number; // elbow loss coefficient K (default 0.25)
  tempC?: number;
}

export interface PipeBendMomentumResult {
  v1Ms: number;
  v2Ms: number;
  massFlowKgS: number;
  p2GaugeKpa: number;
  inletPressureForceKn: number;
  outletPressureForceKn: number;
  /** Force exerted BY fluid ON the concrete thrust block (kN) */
  blockForceXKn: number;
  blockForceYKn: number;
  blockResultantKn: number;
  blockAngleDeg: number;
  /** Force exerted BY anchor block ON the fluid (kN) */
  fluidRxKn: number;
  fluidRyKn: number;
  pressureComponentKn: number;
  momentumComponentKn: number;
  pressureSharePct: number;
}

export function solvePipeBendMomentum(input: PipeBendMomentumInput): PipeBendMomentumResult {
  const d1Mm = Math.max(50, Number.isFinite(input.d1Mm) ? input.d1Mm : 500);
  const d2Mm = Math.max(40, Number.isFinite(input.d2Mm) ? input.d2Mm : 400);
  const Q = Math.max(1, Number.isFinite(input.dischargeLs) ? input.dischargeLs : 450) / 1000;
  const thetaDeg = Math.max(15, Math.min(180, Number.isFinite(input.bendAngleDeg) ? input.bendAngleDeg : 90));
  const theta = (thetaDeg * Math.PI) / 180;
  const p1Kpa = Math.max(0, Number.isFinite(input.inletPressureKpa) ? input.inletPressureKpa : 350);
  const K = Math.max(0, Math.min(3, input.minorLossK ?? 0.25));
  const props = getWaterProperties(input.tempC ?? 20);

  const D1 = d1Mm / 1000;
  const D2 = d2Mm / 1000;
  const A1 = (Math.PI * D1 * D1) / 4;
  const A2 = (Math.PI * D2 * D2) / 4;
  const v1Ms = Q / A1;
  const v2Ms = Q / A2;
  const mDot = props.rho * Q;

  // Extended Bernoulli for p2 (kPa)
  const p2GaugeKpa = Math.max(
    -80,
    p1Kpa + (0.5 * props.rho * (v1Ms * v1Ms - v2Ms * v2Ms) - K * 0.5 * props.rho * v1Ms * v1Ms) / 1000
  );

  const Fp1 = p1Kpa * A1; // kN
  const Fp2 = p2GaugeKpa * A2; // kN

  // Control volume equations (force by bend ON fluid):
  // Fp1 - Fp2*cos(theta) + Rx = mDot*(v2*cos(theta) - v1)/1000
  // -Fp2*sin(theta) + Ry = mDot*(v2*sin(theta))/1000
  const momX = (mDot * (v2Ms * Math.cos(theta) - v1Ms)) / 1000;
  const momY = (mDot * (v2Ms * Math.sin(theta))) / 1000;

  const pressX = Fp1 - Fp2 * Math.cos(theta);
  const pressY = -Fp2 * Math.sin(theta);

  const fluidRxKn = momX - pressX;
  const fluidRyKn = momY - pressY;

  // Force exerted BY fluid ON thrust block = -R
  const blockForceXKn = -fluidRxKn;
  const blockForceYKn = -fluidRyKn;
  const blockResultantKn = Math.hypot(blockForceXKn, blockForceYKn);
  const blockAngleDeg = (Math.atan2(blockForceYKn, blockForceXKn) * 180) / Math.PI;

  const pressureComponentKn = Math.hypot(pressX, pressY);
  const momentumComponentKn = Math.hypot(momX, momY);
  const totalParts = pressureComponentKn + momentumComponentKn;
  const pressureSharePct = totalParts > 0 ? (pressureComponentKn / totalParts) * 100 : 100;

  return {
    v1Ms,
    v2Ms,
    massFlowKgS: mDot,
    p2GaugeKpa,
    inletPressureForceKn: Fp1,
    outletPressureForceKn: Fp2,
    blockForceXKn,
    blockForceYKn,
    blockResultantKn,
    blockAngleDeg,
    fluidRxKn,
    fluidRyKn,
    pressureComponentKn,
    momentumComponentKn,
    pressureSharePct,
  };
}

// ---------------------------------------------------------------------------
// 5. Boundary Layer (Blasius/Turbulent), Drag Force (CD), Stokes & Similitude
// ---------------------------------------------------------------------------
export type CivilDragBodyShape =
  | 'circular_pier'
  | 'square_pier'
  | 'diamond_pier'
  | 'flat_plate_perp'
  | 'smooth_sphere';

export interface BoundaryDragSimilitudeInput {
  velocityMs: number; // V (m/s)
  charLengthM: number; // characteristic diameter D or plate length L (m)
  frontalHeightM: number; // submerged pier height or plate span (m)
  bodyShape: CivilDragBodyShape;
  fluidType: 'water' | 'air';
  tempC?: number;
  modelScaleLr: number; // L_p / L_m (e.g. 50 for 1:50 hydraulic model)
  prototypeDischargeM3s: number; // Q_p for Froude model scaling (m^3/s)
  particleDiameterMm?: number; // sediment grain diameter for Stokes settling (mm)
  particleSG?: number; // default 2.65 quartz sand/silt
}

export interface BoundaryDragSimilitudeResult {
  densityKgM3: number;
  kinematicViscosityM2S: number;
  reynoldsNumber: number;
  blRegime: 'laminar' | 'turbulent';
  blasiusDeltaMm: number;
  turbulentDeltaMm: number;
  activeDeltaMm: number;
  localSkinFrictionCf: number;
  dragCoeffCd: number;
  dragCrisisActive: boolean;
  frontalAreaM2: number;
  dragForceKn: number;
  dragPowerKw: number;
  stokesSettlingMmS: number;
  particleReynolds: number;
  stokesValid: boolean;
  // Froude hydraulic model scaling (Fr_m = Fr_p)
  froudeVelocityRatioVr: number;
  froudeTimeRatioTr: number;
  froudeDischargeRatioQr: number;
  froudeForceRatioFr: number;
  modelDischargeLs: number;
  modelVelocityFroudeMs: number;
  // Reynolds scaling velocity (same fluid)
  modelVelocityReynoldsMs: number;
}

export function getCivilDragCoefficient(
  shape: CivilDragBodyShape,
  reynolds: number
): { cd: number; dragCrisisActive: boolean } {
  switch (shape) {
    case 'circular_pier':
      if (reynolds >= 3.5e5) return { cd: 0.35, dragCrisisActive: true };
      return { cd: 1.2, dragCrisisActive: false };
    case 'smooth_sphere':
      if (reynolds < 1) return { cd: 24 / Math.max(0.01, reynolds), dragCrisisActive: false };
      if (reynolds >= 3e5) return { cd: 0.12, dragCrisisActive: true };
      return { cd: 0.47, dragCrisisActive: false };
    case 'square_pier':
      return { cd: 2.05, dragCrisisActive: false };
    case 'diamond_pier':
      return { cd: 1.6, dragCrisisActive: false };
    case 'flat_plate_perp':
      return { cd: 1.98, dragCrisisActive: false };
  }
}

export function solveBoundaryLayerDragSimilitude(
  input: BoundaryDragSimilitudeInput
): BoundaryDragSimilitudeResult {
  const V = Math.max(0.05, Number.isFinite(input.velocityMs) ? input.velocityMs : 2.5);
  const L = Math.max(0.05, Number.isFinite(input.charLengthM) ? input.charLengthM : 1.2);
  const H = Math.max(0.1, Number.isFinite(input.frontalHeightM) ? input.frontalHeightM : 4.0);
  const Lr = Math.max(1, Math.min(500, Number.isFinite(input.modelScaleLr) ? input.modelScaleLr : 50));
  const Qp = Math.max(0.1, Number.isFinite(input.prototypeDischargeM3s) ? input.prototypeDischargeM3s : 450);

  const waterProps = getWaterProperties(input.tempC ?? 20);
  const rho = input.fluidType === 'air' ? 1.204 : waterProps.rho;
  const nu = input.fluidType === 'air' ? 1.516e-5 : waterProps.nuM2S;

  const Re = (V * L) / nu;
  const blRegime: 'laminar' | 'turbulent' = Re < 5e5 ? 'laminar' : 'turbulent';
  const blasiusDeltaMm = ((5.0 * L) / Math.sqrt(Re)) * 1000;
  const turbulentDeltaMm = ((0.37 * L) / Math.pow(Re, 0.2)) * 1000;
  const activeDeltaMm = blRegime === 'laminar' ? blasiusDeltaMm : turbulentDeltaMm;
  const localSkinFrictionCf =
    blRegime === 'laminar' ? 0.664 / Math.sqrt(Re) : 0.0592 / Math.pow(Re, 0.2);

  const { cd, dragCrisisActive } = getCivilDragCoefficient(input.bodyShape, Re);
  const frontalAreaM2 =
    input.bodyShape === 'smooth_sphere' ? (Math.PI * L * L) / 4 : L * H;
  const dragForceKn = (0.5 * cd * rho * V * V * frontalAreaM2) / 1000;
  const dragPowerKw = dragForceKn * V;

  // Stokes settling in water
  const dpM = Math.max(0.005, input.particleDiameterMm ?? 0.08) / 1000;
  const sgP = Math.max(1.05, input.particleSG ?? 2.65);
  const vtMs = (GRAVITY_SI * (sgP - 1) * dpM * dpM) / (18 * waterProps.nuM2S);
  const particleReynolds = (vtMs * dpM) / waterProps.nuM2S;

  // Froude similitude ratios
  const Vr = Math.sqrt(Lr);
  const tr = Math.sqrt(Lr);
  const Qr = Math.pow(Lr, 2.5);
  const Fr = Math.pow(Lr, 3);
  const modelDischargeLs = (Qp / Qr) * 1000;
  const modelVelocityFroudeMs = V / Vr;
  const modelVelocityReynoldsMs = V * Lr;

  return {
    densityKgM3: rho,
    kinematicViscosityM2S: nu,
    reynoldsNumber: Re,
    blRegime,
    blasiusDeltaMm,
    turbulentDeltaMm,
    activeDeltaMm,
    localSkinFrictionCf,
    dragCoeffCd: cd,
    dragCrisisActive,
    frontalAreaM2,
    dragForceKn,
    dragPowerKw,
    stokesSettlingMmS: vtMs * 1000,
    particleReynolds,
    stokesValid: particleReynolds <= 0.5,
    froudeVelocityRatioVr: Vr,
    froudeTimeRatioTr: tr,
    froudeDischargeRatioQr: Qr,
    froudeForceRatioFr: Fr,
    modelDischargeLs,
    modelVelocityFroudeMs,
    modelVelocityReynoldsMs,
  };
}

// ---------------------------------------------------------------------------
// 6. Phase 6: Pressure vs. Depth & Multi-Fluid U-Tube Manometer (SIM-01)
// ---------------------------------------------------------------------------
export interface PressureManometerInput {
  depthM: number; // tank liquid depth h (m)
  fluidSG: number; // tank fluid specific gravity SG
  surfacePressureKpa: number; // free-surface gauge pressure p0 (kPa)
  manometerSG: number; // U-tube manometer fluid specific gravity SG_m
  elevationM?: number; // site altitude for local p_atm (m)
  tempC?: number; // water reference temperature (°C)
}

export interface PressureManometerResult {
  gammaFluidKnM3: number;
  pAtmKpa: number;
  bottomGaugeKpa: number;
  bottomAbsKpa: number;
  equivalentWaterHeadM: number;
  equivalentHgHeadMm: number;
  manometerDeflectionMm: number;
  wallForcePerMeterKnM: number;
  doubleDepthPressureRatio: number;
  doubleDepthForceRatio: number;
}

export function solvePressureManometer(input: PressureManometerInput): PressureManometerResult {
  const h = Math.max(0.1, Math.min(30, Number.isFinite(input.depthM) ? input.depthM : 4));
  const sg = Math.max(0.5, Math.min(2.5, Number.isFinite(input.fluidSG) ? input.fluidSG : 1.0));
  const p0 = Math.max(-50, Math.min(250, Number.isFinite(input.surfacePressureKpa) ? input.surfacePressureKpa : 0));
  const sgM = Math.max(1.05, Math.min(13.6, Number.isFinite(input.manometerSG) ? input.manometerSG : 13.6));
  const waterProps = getWaterProperties(input.tempC ?? 20);
  const pAtmKpa = getAtmosphericPressureKpa(input.elevationM ?? 0);

  const gammaFluidKnM3 = waterProps.gammaKnM3 * sg;
  const bottomGaugeKpa = p0 + gammaFluidKnM3 * h;
  const bottomAbsKpa = Math.max(0, pAtmKpa + bottomGaugeKpa);
  const equivalentWaterHeadM = bottomGaugeKpa / waterProps.gammaKnM3;
  const equivalentHgHeadMm = (bottomGaugeKpa / (13.6 * waterProps.gammaKnM3)) * 1000;
  const manometerDeflectionMm = (bottomGaugeKpa / (sgM * waterProps.gammaKnM3)) * 1000;
  const wallForcePerMeterKnM = p0 * h + 0.5 * gammaFluidKnM3 * h * h;

  const pDouble = p0 + gammaFluidKnM3 * (2 * h);
  const fDouble = p0 * (2 * h) + 0.5 * gammaFluidKnM3 * (2 * h) * (2 * h);
  const doubleDepthPressureRatio = Math.abs(bottomGaugeKpa) > 1e-6 ? pDouble / bottomGaugeKpa : 2;
  const doubleDepthForceRatio = Math.abs(wallForcePerMeterKnM) > 1e-6 ? fDouble / wallForcePerMeterKnM : 4;

  return {
    gammaFluidKnM3,
    pAtmKpa,
    bottomGaugeKpa,
    bottomAbsKpa,
    equivalentWaterHeadM,
    equivalentHgHeadMm,
    manometerDeflectionMm,
    wallForcePerMeterKnM,
    doubleDepthPressureRatio,
    doubleDepthForceRatio,
  };
}

// ---------------------------------------------------------------------------
// 7. Phase 6: Streamlines, Continuity & Convective Acceleration (SIM-03)
// ---------------------------------------------------------------------------
export interface StreamlineContinuityInput {
  dischargeLs: number; // Q (L/s)
  d1Mm: number; // inlet diameter D1 (mm)
  d2Mm: number; // throat diameter D2 (mm)
  nozzleLengthM: number; // converging length L (m)
  tempC?: number;
}

export interface StreamlineStation {
  fracX: number;
  diameterMm: number;
  velocityMs: number;
  convectiveAccelMs2: number;
}

export interface StreamlineContinuityResult {
  area1Cm2: number;
  area2Cm2: number;
  v1Ms: number;
  v2Ms: number;
  velocityRatio: number; // V2 / V1 = (D1/D2)^2
  velocityHeadRatio: number; // (V2/V1)^2 = (D1/D2)^4
  avgConvectiveAccelMs2: number; // (V2^2 - V1^2) / (2 L)
  idealPressureDropKpa: number;
  stations: StreamlineStation[];
}

export function solveStreamlineContinuity(input: StreamlineContinuityInput): StreamlineContinuityResult {
  const Q = Math.max(0.5, Number.isFinite(input.dischargeLs) ? input.dischargeLs : 40) / 1000;
  const d1Mm = Math.max(60, Math.min(800, Number.isFinite(input.d1Mm) ? input.d1Mm : 200));
  const d2Mm = Math.max(30, Math.min(d1Mm * 0.95, Number.isFinite(input.d2Mm) ? input.d2Mm : 100));
  const L = Math.max(0.2, Math.min(5.0, Number.isFinite(input.nozzleLengthM) ? input.nozzleLengthM : 0.8));
  const props = getWaterProperties(input.tempC ?? 20);

  const D1 = d1Mm / 1000;
  const D2 = d2Mm / 1000;
  const A1 = (Math.PI * D1 * D1) / 4;
  const A2 = (Math.PI * D2 * D2) / 4;
  const v1Ms = Q / A1;
  const v2Ms = Q / A2;
  const velocityRatio = v2Ms / v1Ms;
  const velocityHeadRatio = velocityRatio * velocityRatio;
  const avgConvectiveAccelMs2 = (v2Ms * v2Ms - v1Ms * v1Ms) / (2 * L);
  const idealPressureDropKpa = (0.5 * props.rho * (v2Ms * v2Ms - v1Ms * v1Ms)) / 1000;

  // Linearly tapered nozzle profile D(x) = D1 + (D2 - D1) * (x/L)
  const dDdx = (D2 - D1) / L;
  const stations: StreamlineStation[] = [0, 0.25, 0.5, 0.75, 1].map((fracX) => {
    const D = D1 + (D2 - D1) * fracX;
    const A = (Math.PI * D * D) / 4;
    const V = Q / A;
    // dV/dx = -(2 V / D) * dD/dx  =>  a_s = V * dV/dx = -(2 V^2 / D) * dD/dx
    const convectiveAccelMs2 = -(2 * V * V * dDdx) / D;
    return {
      fracX,
      diameterMm: D * 1000,
      velocityMs: V,
      convectiveAccelMs2,
    };
  });

  return {
    area1Cm2: A1 * 1e4,
    area2Cm2: A2 * 1e4,
    v1Ms,
    v2Ms,
    velocityRatio,
    velocityHeadRatio,
    avgConvectiveAccelMs2,
    idealPressureDropKpa,
    stations,
  };
}

// ---------------------------------------------------------------------------
// 8. Phase 6: Pipe EGL/HGL, Darcy-Weisbach, Colebrook-White/Haaland Moody & Profile (SIM-05..08)
// ---------------------------------------------------------------------------
export type MoodyHydraulicZone =
  | 'laminar'
  | 'transition'
  | 'smooth_turbulent'
  | 'transitional_rough'
  | 'fully_rough';

export interface PipeEglMoodyInput {
  dischargeLs: number; // Q (L/s)
  diameterMm: number; // D (mm)
  lengthM: number; // L (m)
  roughnessMm: number; // absolute roughness ε (mm)
  pumpHeadM: number; // added pump head H_p (m)
  valveK: number; // minor valve loss coefficient K_L
  res1ElevM: number; // upstream reservoir WSE z_1 (m)
  summitElevM: number; // high-point elevation at 0.45L (m)
  pumpEfficiency?: number; // default 0.78
  tempC?: number;
}

export interface PipeEglStation {
  labelFa: string;
  labelEn: string;
  xFrac: number;
  pipeElevM: number;
  hglM: number;
  eglM: number;
  pressureHeadM: number;
}

export interface PipeEglMoodyResult {
  velocityMs: number;
  velocityHeadM: number;
  reynoldsNumber: number;
  relativeRoughness: number;
  frictionFactorExact: number; // 64/Re or exact Colebrook-White
  frictionFactorHaaland: number; // explicit Haaland (for turbulent)
  haalandErrorPct: number;
  hydraulicZone: MoodyHydraulicZone;
  majorHeadLossM: number; // h_f
  minorHeadLossM: number; // h_m (valve + entrance 0.5 + exit 1.0)
  totalHeadLossM: number;
  hydraulicGradientSf: number; // h_f / L
  wallShearPa: number; // tau_w = f * rho * V^2 / 8
  umaxToVavg: number; // 2.0 laminar vs 1 + 1.33*sqrt(f) turbulent
  energyCoeffAlpha: number; // 2.0 laminar vs ~1.05 turbulent
  hfIfDiameterPlus20PctM: number;
  hfReductionPlus20PctDiaPct: number; // D^-5 sensitivity proof (~60%)
  pumpHydraulicPowerKw: number;
  pumpShaftPowerKw: number;
  summitPressureHeadM: number;
  summitPressureKpa: number;
  summitRisk: 'safe' | 'negative_gage' | 'cavitation';
  res2ElevM: number;
  stations: PipeEglStation[];
}

export function solveColebrookFriction(reynolds: number, relRoughness: number): {
  exact: number;
  haaland: number;
  errorPct: number;
} {
  const Re = Math.max(10, reynolds);
  const epsD = Math.max(0, relRoughness);
  if (Re < 2300) {
    const fLam = 64 / Re;
    return { exact: fLam, haaland: fLam, errorPct: 0 };
  }
  const invSqrtH = -1.8 * Math.log10(Math.pow(epsD / 3.7, 1.11) + 6.9 / Re);
  const fHaaland = 1 / (invSqrtH * invSqrtH);

  let f = fHaaland;
  for (let i = 0; i < 40; i++) {
    const invSqrtNext = -2.0 * Math.log10(epsD / 3.7 + 2.51 / (Re * Math.sqrt(f)));
    const fNext = 1 / (invSqrtNext * invSqrtNext);
    if (Math.abs(fNext - f) < 1e-11) {
      f = fNext;
      break;
    }
    f = fNext;
  }
  const errorPct = (Math.abs(fHaaland - f) / f) * 100;
  return { exact: f, haaland: fHaaland, errorPct };
}

export function solvePipeEglMoody(input: PipeEglMoodyInput): PipeEglMoodyResult {
  const Q = Math.max(0.05, Number.isFinite(input.dischargeLs) ? input.dischargeLs : 65) / 1000;
  const D = Math.max(20, Math.min(1200, Number.isFinite(input.diameterMm) ? input.diameterMm : 250)) / 1000;
  const L = Math.max(20, Math.min(10000, Number.isFinite(input.lengthM) ? input.lengthM : 600));
  const epsM = Math.max(0.0005, Math.min(10, Number.isFinite(input.roughnessMm) ? input.roughnessMm : 0.15)) / 1000;
  const Hp = Math.max(0, Math.min(120, Number.isFinite(input.pumpHeadM) ? input.pumpHeadM : 25));
  const Kvalve = Math.max(0, Math.min(30, Number.isFinite(input.valveK) ? input.valveK : 4.0));
  const z1 = Number.isFinite(input.res1ElevM) ? input.res1ElevM : 20;
  const zSummit = Number.isFinite(input.summitElevM) ? input.summitElevM : 34;
  const eta = Math.max(0.35, Math.min(0.95, input.pumpEfficiency ?? 0.78));
  const props = getWaterProperties(input.tempC ?? 20);

  const A = (Math.PI * D * D) / 4;
  const V = Q / A;
  const velHead = (V * V) / (2 * GRAVITY_SI);
  const Re = (V * D) / props.nuM2S;
  const epsD = epsM / D;

  const { exact: f, haaland: fHaaland, errorPct: haalandErrorPct } = solveColebrookFriction(Re, epsD);

  let hydraulicZone: MoodyHydraulicZone = 'transitional_rough';
  if (Re < 2300) {
    hydraulicZone = 'laminar';
  } else if (Re <= 4000) {
    hydraulicZone = 'transition';
  } else {
    const reStar = epsD * Re * Math.sqrt(f / 8);
    if (reStar < 5) hydraulicZone = 'smooth_turbulent';
    else if (reStar > 70) hydraulicZone = 'fully_rough';
    else hydraulicZone = 'transitional_rough';
  }

  const hf = f * (L / D) * velHead;
  const kEntrance = 0.5;
  const kExit = 1.0;
  const hmValve = Kvalve * velHead;
  const hmTotal = (kEntrance + Kvalve + kExit) * velHead;
  const hTotal = hf + hmTotal;
  const Sf = hf / L;
  const tauW = (f * props.rho * V * V) / 8;

  const umaxToVavg = Re < 2300 ? 2.0 : 1 + 1.33 * Math.sqrt(f);
  const energyCoeffAlpha = Re < 2300 ? 2.0 : 1.05;

  // D^-5 sensitivity check (+20% diameter at same Q, L, roughness)
  const D20 = D * 1.2;
  const V20 = Q / ((Math.PI * D20 * D20) / 4);
  const Re20 = (V20 * D20) / props.nuM2S;
  const { exact: f20 } = solveColebrookFriction(Re20, epsM / D20);
  const hf20 = f20 * (L / D20) * ((V20 * V20) / (2 * GRAVITY_SI));
  const hfReductionPlus20PctDiaPct = hf > 1e-9 ? (1 - hf20 / hf) * 100 : 0;

  const pumpHydraulicPowerKw = props.gammaKnM3 * Q * Hp;
  const pumpShaftPowerKw = Hp > 0 ? pumpHydraulicPowerKw / eta : 0;

  // Longitudinal EGL / HGL profile stations
  const basePipeZ = z1 - 3;
  const eglRes1 = z1;
  const eglPumpIn = eglRes1 - kEntrance * velHead - 0.1 * hf;
  const eglPumpOut = eglPumpIn + Hp;
  const eglSummit = eglPumpOut - 0.35 * hf;
  const eglValveIn = eglPumpOut - 0.6 * hf;
  const eglValveOut = eglValveIn - hmValve;
  const eglRes2 = eglValveOut - 0.3 * hf - kExit * velHead;

  const hglSummit = eglSummit - velHead;
  const summitPressureHeadM = hglSummit - zSummit;
  const summitPressureKpa = props.gammaKnM3 * summitPressureHeadM;
  const summitAbsKpa = STANDARD_ATM_KPA + summitPressureKpa;

  let summitRisk: 'safe' | 'negative_gage' | 'cavitation' = 'safe';
  if (summitAbsKpa <= props.pvKpa + 2) summitRisk = 'cavitation';
  else if (summitPressureHeadM < 0) summitRisk = 'negative_gage';

  const stations: PipeEglStation[] = [
    { labelFa: 'مخزن ۱', labelEn: 'Res. 1', xFrac: 0.0, pipeElevM: basePipeZ, hglM: eglRes1, eglM: eglRes1, pressureHeadM: eglRes1 - basePipeZ },
    { labelFa: 'ورودی پمپ', labelEn: 'Pump In', xFrac: 0.14, pipeElevM: basePipeZ, hglM: eglPumpIn - velHead, eglM: eglPumpIn, pressureHeadM: eglPumpIn - velHead - basePipeZ },
    { labelFa: 'خروجی پمپ', labelEn: 'Pump Out', xFrac: 0.17, pipeElevM: basePipeZ, hglM: eglPumpOut - velHead, eglM: eglPumpOut, pressureHeadM: eglPumpOut - velHead - basePipeZ },
    { labelFa: 'نقطه اوج', labelEn: 'Summit', xFrac: 0.48, pipeElevM: zSummit, hglM: hglSummit, eglM: eglSummit, pressureHeadM: summitPressureHeadM },
    { labelFa: 'شیر (قبل)', labelEn: 'Valve In', xFrac: 0.72, pipeElevM: basePipeZ + 2, hglM: eglValveIn - velHead, eglM: eglValveIn, pressureHeadM: eglValveIn - velHead - (basePipeZ + 2) },
    { labelFa: 'شیر (بعد)', labelEn: 'Valve Out', xFrac: 0.74, pipeElevM: basePipeZ + 2, hglM: eglValveOut - velHead, eglM: eglValveOut, pressureHeadM: eglValveOut - velHead - (basePipeZ + 2) },
    { labelFa: 'مخزن ۲', labelEn: 'Res. 2', xFrac: 1.0, pipeElevM: eglRes2 - 2, hglM: eglRes2, eglM: eglRes2, pressureHeadM: 2 },
  ];

  return {
    velocityMs: V,
    velocityHeadM: velHead,
    reynoldsNumber: Re,
    relativeRoughness: epsD,
    frictionFactorExact: f,
    frictionFactorHaaland: fHaaland,
    haalandErrorPct,
    hydraulicZone,
    majorHeadLossM: hf,
    minorHeadLossM: hmTotal,
    totalHeadLossM: hTotal,
    hydraulicGradientSf: Sf,
    wallShearPa: tauW,
    umaxToVavg,
    energyCoeffAlpha,
    hfIfDiameterPlus20PctM: hf20,
    hfReductionPlus20PctDiaPct,
    pumpHydraulicPowerKw,
    pumpShaftPowerKw,
    summitPressureHeadM,
    summitPressureKpa,
    summitRisk,
    res2ElevM: eglRes2,
    stations,
  };
}

// ---------------------------------------------------------------------------
// 9. Phase 6: Open-Channel Specific Energy, Bed Step/Choking, Manning & Hydraulic Jump (SIM-09..12)
// ---------------------------------------------------------------------------
export type HydraulicJumpClass =
  | 'no_jump'
  | 'undular'
  | 'weak'
  | 'oscillating'
  | 'steady'
  | 'strong';

export interface OpenChannelJumpInput {
  dischargeM3s: number; // Q (m^3/s)
  bottomWidthM: number; // b (m)
  sideSlopeZ: number; // z (H:V, 0 = rectangular)
  manningN: number; // Manning roughness n (SI, k=1.0)
  bedSlopeS0: number; // bed slope S_0 (m/m)
  upstreamDepthM: number; // y_1 for Specific Energy / Step analysis (m)
  bedStepM: number; // smooth raised bed step Δz (m)
  jumpInflowDepthM: number; // y_j1 supercritical depth for rectangular Belanger jump (m)
}

export interface OpenChannelJumpResult {
  // Normal flow (Manning SI)
  normalDepthM: number;
  normalVelocityMs: number;
  normalRhM: number;
  normalFroude: number;
  slopeType: 'mild' | 'critical' | 'steep';
  // Critical flow & Specific Energy
  criticalDepthM: number;
  eMinM: number;
  e1M: number;
  v1Ms: number;
  froude1: number;
  regime1: 'subcritical' | 'critical' | 'supercritical';
  alternateDepthM: number;
  // Bed step transition & choking
  maxStepNoChokeM: number;
  isChoked: boolean;
  stepDepthM: number;
  stepFroude: number;
  // Rectangular Belanger Hydraulic Jump
  unitDischargeM2s: number;
  jumpV1Ms: number;
  jumpFr1: number;
  canJump: boolean;
  jumpSequentDepthM: number;
  jumpDepthRatio: number;
  jumpEnergyLossM: number;
  jumpDissipationPct: number;
  jumpApproxLengthM: number;
  jumpClass: HydraulicJumpClass;
}

function sectionGeom(y: number, b: number, z: number) {
  const safeY = Math.max(1e-5, y);
  const A = (b + z * safeY) * safeY;
  const P = b + 2 * safeY * Math.sqrt(1 + z * z);
  const T = b + 2 * z * safeY;
  const Rh = A / P;
  const Dh = A / T;
  return { A, P, T, Rh, Dh };
}

function specificEnergyAt(y: number, Q: number, b: number, z: number): number {
  const { A } = sectionGeom(y, b, z);
  const V = Q / A;
  return y + (V * V) / (2 * GRAVITY_SI);
}

export function solveOpenChannelAndJump(input: OpenChannelJumpInput): OpenChannelJumpResult {
  const Q = Math.max(0.1, Number.isFinite(input.dischargeM3s) ? input.dischargeM3s : 8.0);
  const b = Math.max(0.4, Number.isFinite(input.bottomWidthM) ? input.bottomWidthM : 3.0);
  const z = Math.max(0, Math.min(4, Number.isFinite(input.sideSlopeZ) ? input.sideSlopeZ : 0));
  const n = Math.max(0.008, Math.min(0.08, Number.isFinite(input.manningN) ? input.manningN : 0.015));
  const S0 = Math.max(0.0001, Math.min(0.1, Number.isFinite(input.bedSlopeS0) ? input.bedSlopeS0 : 0.002));
  const y1 = Math.max(0.08, Math.min(8.0, Number.isFinite(input.upstreamDepthM) ? input.upstreamDepthM : 1.6));
  const dz = Math.max(0, Math.min(2.5, Number.isFinite(input.bedStepM) ? input.bedStepM : 0.2));
  const yj1 = Math.max(0.05, Math.min(2.5, Number.isFinite(input.jumpInflowDepthM) ? input.jumpInflowDepthM : 0.35));

  // 1. Critical depth y_c: Q^2 * T / (g * A^3) = 1 (strictly decreasing in y)
  let loC = 1e-4;
  let hiC = 20;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (loC + hiC);
    const { A, T } = sectionGeom(mid, b, z);
    const val = (Q * Q * T) / (GRAVITY_SI * A * A * A);
    if (val > 1) loC = mid;
    else hiC = mid;
  }
  const yc = 0.5 * (loC + hiC);
  const eMinM = specificEnergyAt(yc, Q, b, z);

  // 2. Normal depth y_n (SI Manning k=1.0): (1/n) * A * Rh^(2/3) * sqrt(S0) = Q (strictly increasing in y)
  let loN = 1e-4;
  let hiN = 25;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (loN + hiN);
    const { A, Rh } = sectionGeom(mid, b, z);
    const Qmid = (1 / n) * A * Math.pow(Rh, 2 / 3) * Math.sqrt(S0);
    if (Qmid < Q) loN = mid;
    else hiN = mid;
  }
  const yn = 0.5 * (loN + hiN);
  const normGeom = sectionGeom(yn, b, z);
  const normalVelocityMs = Q / normGeom.A;
  const normalFroude = normalVelocityMs / Math.sqrt(GRAVITY_SI * normGeom.Dh);
  let slopeType: 'mild' | 'critical' | 'steep' = 'mild';
  if (yn < yc * 0.99) slopeType = 'steep';
  else if (Math.abs(yn - yc) <= yc * 0.01) slopeType = 'critical';

  // 3. Upstream state y_1 & alternate depth
  const g1 = sectionGeom(y1, b, z);
  const v1Ms = Q / g1.A;
  const froude1 = v1Ms / Math.sqrt(GRAVITY_SI * g1.Dh);
  const e1M = y1 + (v1Ms * v1Ms) / (2 * GRAVITY_SI);
  let regime1: 'subcritical' | 'critical' | 'supercritical' = 'subcritical';
  if (froude1 > 1.02) regime1 = 'supercritical';
  else if (froude1 >= 0.98) regime1 = 'critical';

  let alternateDepthM = yc;
  if (Math.abs(y1 - yc) > 1e-4) {
    if (y1 > yc) {
      // Find supercritical alternate depth in (0, yc)
      let lo = 1e-4;
      let hi = yc;
      for (let i = 0; i < 55; i++) {
        const mid = 0.5 * (lo + hi);
        if (specificEnergyAt(mid, Q, b, z) > e1M) lo = mid;
        else hi = mid;
      }
      alternateDepthM = 0.5 * (lo + hi);
    } else {
      // Find subcritical alternate depth in (yc, e1M + 1)
      let lo = yc;
      let hi = Math.max(e1M * 1.2, yc * 3);
      for (let i = 0; i < 55; i++) {
        const mid = 0.5 * (lo + hi);
        if (specificEnergyAt(mid, Q, b, z) < e1M) lo = mid;
        else hi = mid;
      }
      alternateDepthM = 0.5 * (lo + hi);
    }
  }

  // 4. Bed step transition & choking
  const maxStepNoChokeM = Math.max(0, e1M - eMinM);
  const isChoked = dz > maxStepNoChokeM + 1e-6;
  let stepDepthM = yc;
  if (!isChoked) {
    const targetE = e1M - dz;
    if (y1 >= yc) {
      let lo = yc;
      let hi = y1;
      for (let i = 0; i < 55; i++) {
        const mid = 0.5 * (lo + hi);
        if (specificEnergyAt(mid, Q, b, z) < targetE) lo = mid;
        else hi = mid;
      }
      stepDepthM = 0.5 * (lo + hi);
    } else {
      let lo = y1;
      let hi = yc;
      for (let i = 0; i < 55; i++) {
        const mid = 0.5 * (lo + hi);
        if (specificEnergyAt(mid, Q, b, z) > targetE) lo = mid;
        else hi = mid;
      }
      stepDepthM = 0.5 * (lo + hi);
    }
  }
  const gStep = sectionGeom(stepDepthM, b, z);
  const stepFroude = (Q / gStep.A) / Math.sqrt(GRAVITY_SI * gStep.Dh);

  // 5. Rectangular Belanger Hydraulic Jump
  const unitDischargeM2s = Q / b;
  const jumpV1Ms = unitDischargeM2s / yj1;
  const jumpFr1 = jumpV1Ms / Math.sqrt(GRAVITY_SI * yj1);
  const canJump = jumpFr1 > 1.02;

  let jumpSequentDepthM = yj1;
  let jumpEnergyLossM = 0;
  let jumpDissipationPct = 0;
  let jumpApproxLengthM = 0;
  let jumpClass: HydraulicJumpClass = 'no_jump';

  if (canJump) {
    jumpSequentDepthM = 0.5 * yj1 * (Math.sqrt(1 + 8 * jumpFr1 * jumpFr1) - 1);
    jumpEnergyLossM = Math.pow(jumpSequentDepthM - yj1, 3) / (4 * yj1 * jumpSequentDepthM);
    const eJ1 = yj1 + (jumpV1Ms * jumpV1Ms) / (2 * GRAVITY_SI);
    jumpDissipationPct = eJ1 > 0 ? (jumpEnergyLossM / eJ1) * 100 : 0;
    jumpApproxLengthM = 6.1 * jumpSequentDepthM;

    if (jumpFr1 <= 1.7) jumpClass = 'undular';
    else if (jumpFr1 <= 2.5) jumpClass = 'weak';
    else if (jumpFr1 <= 4.5) jumpClass = 'oscillating';
    else if (jumpFr1 <= 9.0) jumpClass = 'steady';
    else jumpClass = 'strong';
  }

  return {
    normalDepthM: yn,
    normalVelocityMs,
    normalRhM: normGeom.Rh,
    normalFroude,
    slopeType,
    criticalDepthM: yc,
    eMinM,
    e1M,
    v1Ms,
    froude1,
    regime1,
    alternateDepthM,
    maxStepNoChokeM,
    isChoked,
    stepDepthM,
    stepFroude,
    unitDischargeM2s,
    jumpV1Ms,
    jumpFr1,
    canJump,
    jumpSequentDepthM,
    jumpDepthRatio: jumpSequentDepthM / yj1,
    jumpEnergyLossM,
    jumpDissipationPct,
    jumpApproxLengthM,
    jumpClass,
  };
}

