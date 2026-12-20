/**
 * Pure SI Cut-and-Cover Underground Metro Station Engine (Faculty 11 · Phase 3 · CE-998)
 *
 * Models an urban cut-and-cover concrete station box excavated in soil (NOT rock!)
 * comparing lateral effective soil + hydrostatic water thrust, base uplift / floatation
 * safety factor (FS_buoy), and preliminary empirical surface settlement troughs behind
 * braced diaphragm/retaining walls under two groundwater table levels.
 *
 * Pure DOM-free module (`src/lib/` layer boundary).
 */

export type LateralStateMode = 'at_rest' | 'active';
export type WallStiffnessClass = 'stiff_diaphragm' | 'flexible_sheetpile';

export interface UndergroundStationInput {
  /** Total excavation depth from ground surface to underside of base slab (m) */
  excavationDepth_m: number;
  /** Outer structural width of the cut-and-cover metro station box (m) */
  stationWidth_m: number;
  /** Depth of soil backfill cover above the station roof slab (m) */
  roofCover_m: number;
  /** Depth to groundwater table measured downward from ground surface (m); >= H means dry */
  gwtDepth_m: number;
  /** Moist soil unit weight above GWT (kN/m³) */
  gammaMoist_kNm3: number;
  /** Saturated soil unit weight below GWT (kN/m³) */
  gammaSat_kNm3: number;
  /** Drained internal friction angle φ' (degrees) */
  phiDeg: number;
  /** Uniform surface surcharge q from adjacent street / buildings (kPa) */
  surcharge_kPa: number;
  /** Concrete station box deadweight per unit longitudinal meter (kN/m) */
  boxStructWeight_kNm: number;
  /** Optional tension-pile / ballast hold-down resistance per unit meter (kN/m) */
  holdDownResistance_kNm?: number;
  /** Lateral earth pressure regime: at-rest K0 (stiff braced diaphragm wall) or Rankine active Ka */
  lateralMode: LateralStateMode;
  /** Wall stiffness class for educational preliminary settlement band */
  wallClass: WallStiffnessClass;
  /** Distance from diaphragm wall face to near edge of neighboring building (m) */
  neighborDist_m?: number;
  /** Width of neighboring building perpendicular to excavation (m) */
  neighborWidth_m?: number;
}

export interface DepthPressurePoint {
  z_m: number;
  sigmaV_total_kPa: number;
  poreWater_u_kPa: number;
  sigmaV_eff_kPa: number;
  sigmaH_eff_kPa: number;
  sigmaH_total_kPa: number;
}

export interface SettlementSamplePoint {
  x_m: number;
  xOverH: number;
  settlement_mm: number;
}

export interface UndergroundStationResult {
  valid: boolean;
  error?: string;
  excavationDepth_m: number;
  stationWidth_m: number;
  gwtDepth_m: number;
  submergedHead_m: number;
  K_earth: number;
  K0: number;
  Ka: number;
  /** Lateral effective soil + surcharge thrust per unit length of wall (kN/m) */
  P_soil_eff_kNm: number;
  /** Lateral hydrostatic water thrust per unit length of wall (kN/m) */
  P_water_kNm: number;
  /** Total lateral thrust acting on retaining wall (kN/m) */
  P_total_kNm: number;
  /** Percentage of total lateral wall thrust caused purely by hydrostatic water (%) */
  waterSharePct: number;
  /** Height of total lateral resultant measured upward from excavation base (m) */
  resultantHeightFromBase_m: number;
  /** Effective + hydrostatic pressure at excavation base z = H (kPa) */
  sigmaH_eff_base_kPa: number;
  poreWater_base_kPa: number;
  sigmaH_total_base_kPa: number;
  /** Buoyancy / floatation balance for finished empty station box */
  roofBackfillWeight_kNm: number;
  totalDownwardWeight_kNm: number;
  upliftForce_kNm: number;
  /** Floatation safety factor (Infinity when submergedHead_m === 0) */
  FS_buoyancy: number;
  isFloatingRisk: boolean;
  /** Additional downward ballast or tension-pile force needed to reach FS_buoy = 1.20 (kN/m) */
  extraHoldDownForFS120_kNm: number;
  /** Educational preliminary max ground surface settlement behind wall (mm) */
  deltaVmax_mm: number;
  /** Normalized δ_v,max / H (%) */
  deltaVmaxPctH: number;
  /** Estimated settlement at near edge & far edge of adjacent building (mm) */
  neighborNearSettlement_mm: number;
  neighborFarSettlement_mm: number;
  /** Differential angular distortion Δδ / L_bldg (unitless; compare to ~1/500 = 0.002) */
  neighborTiltRatio: number;
  /** Warning flag if high GWT + leaky wall dewatering risks regional consolidation settlement */
  drawdownRiskHigh: boolean;
  pressureProfile: DepthPressurePoint[];
  settlementProfile: SettlementSamplePoint[];
}

export const GAMMA_WATER_SI = 9.81;

/**
 * Default Urban Cut-and-Cover Metro Station (H = 16 m, B = 18 m) in alluvial sand/silt.
 * - Low GWT (z_w = 14 m): safe against uplift (FS_buoy > 5.0), water share < 2%.
 * - High GWT (z_w = 3 m): floats without hold-down (FS_buoy ≈ 0.82), water share ≈ 47%!
 */
export const DEFAULT_METRO_STATION_LOW_GWT: UndergroundStationInput = {
  excavationDepth_m: 16,
  stationWidth_m: 18,
  roofCover_m: 2.5,
  gwtDepth_m: 14,
  gammaMoist_kNm3: 18.5,
  gammaSat_kNm3: 20.0,
  phiDeg: 30,
  surcharge_kPa: 20,
  boxStructWeight_kNm: 1050,
  holdDownResistance_kNm: 0,
  lateralMode: 'at_rest',
  wallClass: 'stiff_diaphragm',
  neighborDist_m: 6,
  neighborWidth_m: 14,
};

export const DEFAULT_METRO_STATION_HIGH_GWT: UndergroundStationInput = {
  ...DEFAULT_METRO_STATION_LOW_GWT,
  gwtDepth_m: 3,
};

/**
 * Educational normalized settlement trough shape f(x/H) in [0, 1] inspired by
 * Clough & O'Rourke (1990) stiff-wall spandrel/concave profiles for sandy/stiff soils.
 * Strictly a conceptual/preliminary educational envelope — NOT a site-specific FEM prediction.
 */
export function preliminarySettlementShapeFactor(xOverH: number): number {
  if (xOverH < 0 || xOverH >= 2.5) return 0;
  // Peaks around x/H ≈ 0.50 behind braced diaphragm wall, tapers smoothly to 0 by x/H = 2.5
  if (xOverH <= 0.5) {
    return 0.55 + 0.45 * Math.sin((Math.PI * xOverH) / 1.0);
  }
  const u = (xOverH - 0.5) / 2.0; // 0..1
  return Math.max(0, Math.pow(1 - u, 1.8));
}

export function evaluateUndergroundStation(
  raw: UndergroundStationInput
): UndergroundStationResult {
  const H = raw.excavationDepth_m;
  const B = raw.stationWidth_m;
  const zCover = raw.roofCover_m;
  const zw = Math.min(Math.max(0, raw.gwtDepth_m), H);
  const gMoist = raw.gammaMoist_kNm3;
  const gSat = raw.gammaSat_kNm3;
  const phiDeg = raw.phiDeg;
  const q = raw.surcharge_kPa;
  const wBox = raw.boxStructWeight_kNm;
  const holdDown = raw.holdDownResistance_kNm ?? 0;
  const neighborDist = raw.neighborDist_m ?? 6;
  const neighborWidth = raw.neighborWidth_m ?? 14;

  const invalid = (error: string): UndergroundStationResult => ({
    valid: false,
    error,
    excavationDepth_m: 0,
    stationWidth_m: 0,
    gwtDepth_m: 0,
    submergedHead_m: 0,
    K_earth: 0,
    K0: 0,
    Ka: 0,
    P_soil_eff_kNm: 0,
    P_water_kNm: 0,
    P_total_kNm: 0,
    waterSharePct: 0,
    resultantHeightFromBase_m: 0,
    sigmaH_eff_base_kPa: 0,
    poreWater_base_kPa: 0,
    sigmaH_total_base_kPa: 0,
    roofBackfillWeight_kNm: 0,
    totalDownwardWeight_kNm: 0,
    upliftForce_kNm: 0,
    FS_buoyancy: 0,
    isFloatingRisk: false,
    extraHoldDownForFS120_kNm: 0,
    deltaVmax_mm: 0,
    deltaVmaxPctH: 0,
    neighborNearSettlement_mm: 0,
    neighborFarSettlement_mm: 0,
    neighborTiltRatio: 0,
    drawdownRiskHigh: false,
    pressureProfile: [],
    settlementProfile: [],
  });

  if (
    ![H, B, zCover, raw.gwtDepth_m, gMoist, gSat, phiDeg, q, wBox, holdDown, neighborDist, neighborWidth].every(
      Number.isFinite
    ) ||
    H <= 2 ||
    B <= 4 ||
    zCover < 0 ||
    zCover >= H ||
    raw.gwtDepth_m < 0 ||
    gMoist <= 10 ||
    gSat <= GAMMA_WATER_SI ||
    phiDeg <= 5 ||
    phiDeg >= 50 ||
    q < 0 ||
    wBox <= 0 ||
    holdDown < 0 ||
    neighborWidth <= 1
  ) {
    return invalid('Invalid excavation geometry, soil unit weights, or friction angle.');
  }

  const phiRad = (phiDeg * Math.PI) / 180;
  const K0 = 1 - Math.sin(phiRad);
  const Ka = Math.pow(Math.tan(Math.PI / 4 - phiRad / 2), 2);
  const K = raw.lateralMode === 'at_rest' ? K0 : Ka;

  const hDry = zw;
  const hWet = Math.max(0, H - zw);
  const gammaPrime = gSat - GAMMA_WATER_SI;

  // Vertical effective stress at key elevations:
  // z = 0: q
  // z = zw: q + gMoist * hDry
  // z = H: q + gMoist * hDry + gammaPrime * hWet
  const svEff_0 = q;
  const svEff_zw = q + gMoist * hDry;
  const svEff_H = svEff_zw + gammaPrime * hWet;

  const shEff_0 = K * svEff_0;
  const shEff_zw = K * svEff_zw;
  const shEff_H = K * svEff_H;

  // Exact analytical integration of trapezoidal effective lateral stress over [0, zw] and [zw, H]
  const P_soil_top = 0.5 * (shEff_0 + shEff_zw) * hDry;
  const P_soil_bot = 0.5 * (shEff_zw + shEff_H) * hWet;
  const P_soil_eff_kNm = P_soil_top + P_soil_bot;

  // Moment of effective lateral thrust about excavation base z = H:
  // For trapezoid with top value a, bottom value b, height h, centroid height from trapezoid bottom = (h/3)*(2a + b)/(a + b)
  const armFromBaseTrapezoid = (a: number, b: number, h: number, baseOffset: number) => {
    if (h <= 0 || a + b <= 0) return 0;
    return baseOffset + (h / 3) * ((2 * a + b) / (a + b));
  };

  const yTop = armFromBaseTrapezoid(shEff_0, shEff_zw, hDry, hWet);
  const yBot = armFromBaseTrapezoid(shEff_zw, shEff_H, hWet, 0);

  // Hydrostatic water lateral thrust below GWT: u(H) = gamma_w * hWet
  const poreWater_base_kPa = GAMMA_WATER_SI * hWet;
  const P_water_kNm = 0.5 * poreWater_base_kPa * hWet;
  const yWater = hWet / 3;

  const P_total_kNm = P_soil_eff_kNm + P_water_kNm;
  const momentAboutBase = P_soil_top * yTop + P_soil_bot * yBot + P_water_kNm * yWater;
  const resultantHeightFromBase_m = P_total_kNm > 0 ? momentAboutBase / P_total_kNm : 0;
  const waterSharePct = P_total_kNm > 0 ? (P_water_kNm / P_total_kNm) * 100 : 0;

  // Buoyancy / Floatation Check of completed empty station box:
  // Roof soil cover weight (accounting for moist above zw and saturated below zw if zw < zCover!)
  const coverDry = Math.min(zCover, zw);
  const coverWet = Math.max(0, zCover - zw);
  const roofBackfillWeight_kNm = (coverDry * gMoist + coverWet * gSat) * B;
  const totalDownwardWeight_kNm = wBox + roofBackfillWeight_kNm + holdDown;
  const upliftForce_kNm = poreWater_base_kPa * B;
  const FS_buoyancy = upliftForce_kNm > 0 ? totalDownwardWeight_kNm / upliftForce_kNm : Number.POSITIVE_INFINITY;
  const isFloatingRisk = Number.isFinite(FS_buoyancy) && FS_buoyancy < 1.2;
  const extraHoldDownForFS120_kNm = Math.max(0, 1.2 * upliftForce_kNm - totalDownwardWeight_kNm);

  // Educational preliminary ground settlement band behind wall:
  // Stiff propped diaphragm wall: ~0.18% H (dry/low GWT) rising to ~0.26% H (high GWT seepage/softening)
  // Flexible sheet-pile wall: ~0.45% H rising to ~0.68% H
  const gwtRatio = hWet / H; // 0..1
  const basePctH = raw.wallClass === 'stiff_diaphragm' ? 0.16 + 0.12 * gwtRatio : 0.42 + 0.28 * gwtRatio;
  const deltaVmax_mm = (basePctH / 100) * H * 1000;

  const evalSettle = (x: number) => deltaVmax_mm * preliminarySettlementShapeFactor(x / H);
  const neighborNearSettlement_mm = evalSettle(neighborDist);
  const neighborFarSettlement_mm = evalSettle(neighborDist + neighborWidth);
  const neighborTiltRatio =
    Math.abs(neighborNearSettlement_mm - neighborFarSettlement_mm) / (neighborWidth * 1000);

  // Build pressure profile points for clean SVG plotting
  const zList = Array.from(new Set([0, zw, H])).sort((a, b) => a - b);
  const pressureProfile: DepthPressurePoint[] = zList.map((z) => {
    const zDry = Math.min(z, zw);
    const zWet = Math.max(0, z - zw);
    const sigmaV_total_kPa = q + zDry * gMoist + zWet * gSat;
    const poreWater_u_kPa = zWet * GAMMA_WATER_SI;
    const sigmaV_eff_kPa = sigmaV_total_kPa - poreWater_u_kPa;
    const sigmaH_eff_kPa = K * sigmaV_eff_kPa;
    const sigmaH_total_kPa = sigmaH_eff_kPa + poreWater_u_kPa;
    return {
      z_m: z,
      sigmaV_total_kPa,
      poreWater_u_kPa,
      sigmaV_eff_kPa,
      sigmaH_eff_kPa,
      sigmaH_total_kPa,
    };
  });

  // Build surface settlement trough points (x = 0 to 2.5 H)
  const settlementProfile: SettlementSamplePoint[] = [];
  for (let i = 0; i <= 25; i++) {
    const xOverH = i * 0.1;
    const x_m = xOverH * H;
    settlementProfile.push({
      x_m,
      xOverH,
      settlement_mm: deltaVmax_mm * preliminarySettlementShapeFactor(xOverH),
    });
  }

  return {
    valid: true,
    excavationDepth_m: H,
    stationWidth_m: B,
    gwtDepth_m: zw,
    submergedHead_m: hWet,
    K_earth: K,
    K0,
    Ka,
    P_soil_eff_kNm,
    P_water_kNm,
    P_total_kNm,
    waterSharePct,
    resultantHeightFromBase_m,
    sigmaH_eff_base_kPa: shEff_H,
    poreWater_base_kPa,
    sigmaH_total_base_kPa: shEff_H + poreWater_base_kPa,
    roofBackfillWeight_kNm,
    totalDownwardWeight_kNm,
    upliftForce_kNm,
    FS_buoyancy,
    isFloatingRisk,
    extraHoldDownForFS120_kNm,
    deltaVmax_mm,
    deltaVmaxPctH: basePctH,
    neighborNearSettlement_mm,
    neighborFarSettlement_mm,
    neighborTiltRatio,
    drawdownRiskHigh: hWet >= 0.4 * H,
    pressureProfile,
    settlementProfile,
  };
}
