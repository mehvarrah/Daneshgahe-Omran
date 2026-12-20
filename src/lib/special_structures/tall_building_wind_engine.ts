/**
 * Pure SI Tall Building Wind Drift, Inter-Story Drift Profile & P-Delta Engine
 * Used by Faculty 11 (CE-994 — Tall Buildings & Lateral Systems).
 *
 * Parity contract: roof displacement, base shear, overturning moment, drift ratio,
 * P-Delta stability index θ, and amplification factor B2 match Tool #28
 * (`calcSpecialStructuresLab('tall_building_wind', ...)`) to machine precision.
 */

import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

export interface TallBuildingInput {
  /** Total tower height H (m) */
  H_m: number;
  /** Number of stories (integer >= 2) */
  numStories: number;
  /** Plan depth parallel to wind B (m) — governs aspect ratio H/B only */
  B_plan_m: number;
  /** Windward plan width D (m) */
  D_plan_m: number;
  /** Equivalent uniform wind pressure w_wind (kPa) */
  w_wind_kPa: number;
  /** Equivalent global flexural stiffness EI_eff (GN·m²) */
  EI_eff_GNm2: number;
  /** Equivalent global shear racking stiffness GA_shear (GN) */
  GA_shear_GN: number;
  /** Total gravity weight W_grav (MN) */
  W_gravity_MN: number;
}

export interface StoryDriftPoint {
  story: number;
  z_m: number;
  zRatio: number;
  deltaFlex_mm: number;
  deltaShear_mm: number;
  deltaTotal_mm: number;
  /** Inter-story drift Δ_i / h_s (dimensionless) for flexural mode only */
  flexStoryDriftRatio: number;
  /** Inter-story drift Δ_i / h_s (dimensionless) for shear mode only */
  shearStoryDriftRatio: number;
  /** Combined inter-story drift Δ_i / h_s (dimensionless) */
  totalStoryDriftRatio: number;
  /** Combined inter-story drift in mm */
  totalStoryDrift_mm: number;
}

export interface TallBuildingEvaluation {
  input: TallBuildingInput;
  storyHeight_m: number;
  aspectRatio_HB: number;
  wLine_MNm: number;
  Vbase_MN: number;
  Vbase_kN: number;
  Mot_MNm: number;
  deltaFlexTop_mm: number;
  deltaShearTop_mm: number;
  deltaTop_mm: number;
  flexSharePct: number;
  shearSharePct: number;
  /** Overall roof drift ratio Δ_top / H */
  roofDriftRatio: number;
  /** Denominator H / Δ_top (e.g. 510 for H/510) */
  roofDriftInv: number;
  passesH500: boolean;
  /** Peak inter-story drift ratio across all stories */
  maxStoryDriftRatio: number;
  /** Denominator h_s / Δ_i,max */
  maxStoryDriftInv: number;
  /** Story number (1..numStories) where max inter-story drift occurs */
  maxStoryDriftLevel: number;
  /** Peak flexural-only story drift level (always top story) */
  flexPeakStory: number;
  /** Peak shear-only story drift level (always story 1) */
  shearPeakStory: number;
  /** Global P-Delta stability coefficient θ = W·Δ_top / (V·H) */
  thetaPdelta: number;
  /** Second-order amplification factor B2 = 1 / (1 - θ) */
  B2: number;
  exceedsTheta010: boolean;
  /** Height profile from z = 0 (story 0) to z = H (story N) */
  profile: StoryDriftPoint[];
}

export type TallStiffnessParamKey = 'EI_eff_GNm2' | 'GA_shear_GN' | 'w_wind_kPa' | 'W_gravity_MN' | 'H_m';

export interface TallStiffnessSensitivityRow {
  key: TallStiffnessParamKey;
  labelFa: string;
  labelEn: string;
  unit: string;
  baseValue: number;
  testedValue: number;
  changeLabelFa: string;
  changeLabelEn: string;
  deltaTop_mm: number;
  deltaTopChangePct: number;
  roofDriftInv: number;
  thetaPdelta: number;
  thetaChangePct: number;
  B2: number;
  tool28DeltaTop_mm: number;
  tool28Theta: number;
}

export const DEFAULT_TOWER_160M: TallBuildingInput = {
  H_m: 160,
  numStories: 40,
  B_plan_m: 32,
  D_plan_m: 28,
  w_wind_kPa: 1.85,
  EI_eff_GNm2: 18000,
  GA_shear_GN: 8.5,
  W_gravity_MN: 420,
};

/**
 * Exact cantilever flexural displacement at height z under uniform line load w:
 *   δ_flex(z) = w / (24 EI) · (z^4 − 4 H z^3 + 6 H^2 z^2)
 *   At z = H: δ_flex(H) = w H^4 / (8 EI)
 */
export function cantileverFlexuralDisplacement_m(
  z_m: number,
  H_m: number,
  wLine_MNm: number,
  EI_GNm2: number
): number {
  const EI_MNm2 = EI_GNm2 * 1000;
  return (
    (wLine_MNm / (24 * EI_MNm2)) *
    (Math.pow(z_m, 4) - 4 * H_m * Math.pow(z_m, 3) + 6 * H_m * H_m * z_m * z_m)
  );
}

/**
 * Exact shear-racking displacement at height z under uniform line load w:
 *   δ_shear(z) = w / (2 GA) · (2 H z − z^2)
 *   At z = H: δ_shear(H) = w H^2 / (2 GA)
 */
export function shearRackingDisplacement_m(
  z_m: number,
  H_m: number,
  wLine_MNm: number,
  GA_GN: number
): number {
  const GA_MN = GA_GN * 1000;
  return (wLine_MNm / (2 * GA_MN)) * (2 * H_m * z_m - z_m * z_m);
}

export function evaluateTallBuildingWind(input: TallBuildingInput): TallBuildingEvaluation {
  const H = Math.max(10, input.H_m);
  const N = Math.max(2, Math.round(input.numStories));
  const B = Math.max(2, input.B_plan_m);
  const D = Math.max(2, input.D_plan_m);
  const wWind = Math.max(0.05, input.w_wind_kPa);
  const EI = Math.max(10, input.EI_eff_GNm2);
  const GA = Math.max(0.1, input.GA_shear_GN);
  const W = Math.max(1, input.W_gravity_MN);

  const hs = H / N;
  const wLine_MNm = (wWind * D) / 1000;
  const Vbase_MN = wLine_MNm * H;
  const Mot_MNm = 0.5 * wLine_MNm * H * H;

  const profile: StoryDriftPoint[] = [];
  let prevFlex = 0;
  let prevShear = 0;
  let maxStoryDriftRatio = 0;
  let maxStoryDriftLevel = 1;
  let maxFlexRatio = 0;
  let flexPeakStory = 1;
  let maxShearRatio = 0;
  let shearPeakStory = 1;

  for (let i = 0; i <= N; i++) {
    const z = i * hs;
    const dFlex_m = cantileverFlexuralDisplacement_m(z, H, wLine_MNm, EI);
    const dShear_m = shearRackingDisplacement_m(z, H, wLine_MNm, GA);
    const dTot_m = dFlex_m + dShear_m;

    const flexRatio = i === 0 ? 0 : (dFlex_m - prevFlex) / hs;
    const shearRatio = i === 0 ? 0 : (dShear_m - prevShear) / hs;
    const totRatio = flexRatio + shearRatio;
    const totStoryMm = i === 0 ? 0 : (dTot_m - (prevFlex + prevShear)) * 1000;

    if (i > 0) {
      if (totRatio > maxStoryDriftRatio) {
        maxStoryDriftRatio = totRatio;
        maxStoryDriftLevel = i;
      }
      if (flexRatio > maxFlexRatio) {
        maxFlexRatio = flexRatio;
        flexPeakStory = i;
      }
      if (shearRatio > maxShearRatio) {
        maxShearRatio = shearRatio;
        shearPeakStory = i;
      }
    }

    profile.push({
      story: i,
      z_m: z,
      zRatio: z / H,
      deltaFlex_mm: dFlex_m * 1000,
      deltaShear_mm: dShear_m * 1000,
      deltaTotal_mm: dTot_m * 1000,
      flexStoryDriftRatio: flexRatio,
      shearStoryDriftRatio: shearRatio,
      totalStoryDriftRatio: totRatio,
      totalStoryDrift_mm: totStoryMm,
    });

    prevFlex = dFlex_m;
    prevShear = dShear_m;
  }

  const top = profile[profile.length - 1];
  const deltaFlexTop_mm = top.deltaFlex_mm;
  const deltaShearTop_mm = top.deltaShear_mm;
  const deltaTop_mm = top.deltaTotal_mm;
  const deltaTop_m = deltaTop_mm / 1000;

  const roofDriftRatio = deltaTop_m / H;
  const roofDriftInv = deltaTop_m > 1e-12 ? H / deltaTop_m : Infinity;
  const maxStoryDriftInv = maxStoryDriftRatio > 1e-12 ? 1 / maxStoryDriftRatio : Infinity;
  const thetaPdelta = (W * deltaTop_m) / (Vbase_MN * H);
  const B2 = thetaPdelta < 0.99 ? 1 / (1 - thetaPdelta) : 99;

  return {
    input: { ...input, H_m: H, numStories: N, B_plan_m: B, D_plan_m: D, w_wind_kPa: wWind, EI_eff_GNm2: EI, GA_shear_GN: GA, W_gravity_MN: W },
    storyHeight_m: hs,
    aspectRatio_HB: H / B,
    wLine_MNm,
    Vbase_MN,
    Vbase_kN: Vbase_MN * 1000,
    Mot_MNm,
    deltaFlexTop_mm,
    deltaShearTop_mm,
    deltaTop_mm,
    flexSharePct: deltaTop_mm > 0 ? (deltaFlexTop_mm / deltaTop_mm) * 100 : 0,
    shearSharePct: deltaTop_mm > 0 ? (deltaShearTop_mm / deltaTop_mm) * 100 : 0,
    roofDriftRatio,
    roofDriftInv,
    passesH500: roofDriftInv >= 500,
    maxStoryDriftRatio,
    maxStoryDriftInv,
    maxStoryDriftLevel,
    flexPeakStory,
    shearPeakStory,
    thetaPdelta,
    B2,
    exceedsTheta010: thetaPdelta > 0.1,
    profile,
  };
}

/**
 * Runs a single-parameter sensitivity comparison directly against Tool #28
 * (`calcSpecialStructuresLab('tall_building_wind', ...)`).
 */
export function evaluateTallStiffnessSensitivity(
  base: TallBuildingInput = DEFAULT_TOWER_160M
): TallStiffnessSensitivityRow[] {
  const baseEval = evaluateTallBuildingWind(base);

  const scenarios: {
    key: TallStiffnessParamKey;
    labelFa: string;
    labelEn: string;
    unit: string;
    baseValue: number;
    testedValue: number;
    changeLabelFa: string;
    changeLabelEn: string;
    patch: Partial<TallBuildingInput>;
  }[] = [
    {
      key: 'EI_eff_GNm2',
      labelFa: 'سختی خمشی هسته/لوله (EI)',
      labelEn: 'Flexural Stiffness (EI_eff)',
      unit: 'GN·m²',
      baseValue: base.EI_eff_GNm2,
      testedValue: base.EI_eff_GNm2 * 1.5,
      changeLabelFa: '+۵۰٪ (تقویت هسته / Outrigger)',
      changeLabelEn: '+50% (Core / Outrigger stiffening)',
      patch: { EI_eff_GNm2: base.EI_eff_GNm2 * 1.5 },
    },
    {
      key: 'EI_eff_GNm2',
      labelFa: 'ترک‌خوردگی هسته بتنی (EI)',
      labelEn: 'Cracked Concrete Core (0.65 EI)',
      unit: 'GN·m²',
      baseValue: base.EI_eff_GNm2,
      testedValue: base.EI_eff_GNm2 * 0.65,
      changeLabelFa: '−۳۵٪ (لحاظ ترک‌خوردگی)',
      changeLabelEn: '−35% (Cracked-section stiffness)',
      patch: { EI_eff_GNm2: base.EI_eff_GNm2 * 0.65 },
    },
    {
      key: 'GA_shear_GN',
      labelFa: 'سختی برشی قاب پیرامونی (GA)',
      labelEn: 'Shear Racking Stiffness (GA)',
      unit: 'GN',
      baseValue: base.GA_shear_GN,
      testedValue: base.GA_shear_GN * 1.5,
      changeLabelFa: '+۵۰٪ (مهاربندی / قاب قوی‌تر)',
      changeLabelEn: '+50% (Braced / stiffer perimeter frame)',
      patch: { GA_shear_GN: base.GA_shear_GN * 1.5 },
    },
    {
      key: 'w_wind_kPa',
      labelFa: 'فشار باد معادل (w_wind)',
      labelEn: 'Equivalent Wind Pressure (w)',
      unit: 'kPa',
      baseValue: base.w_wind_kPa,
      testedValue: base.w_wind_kPa * 1.25,
      changeLabelFa: '+۲۵٪ (باد شدیدتر — دقت به θ!)',
      changeLabelEn: '+25% (Stronger wind — watch θ!)',
      patch: { w_wind_kPa: base.w_wind_kPa * 1.25 },
    },
    {
      key: 'H_m',
      labelFa: 'افزایش ۲۰٪ ارتفاع برج (H)',
      labelEn: 'Height +20% (160 → 192 m)',
      unit: 'm',
      baseValue: base.H_m,
      testedValue: base.H_m * 1.2,
      changeLabelFa: '+۲۰٪ (اثر توان چهارم H⁴!)',
      changeLabelEn: '+20% (H⁴ flexural explosion!)',
      patch: { H_m: base.H_m * 1.2, numStories: Math.round(base.numStories * 1.2) },
    },
  ];

  return scenarios.map((sc) => {
    const nextInput: TallBuildingInput = { ...base, ...sc.patch };
    const ev = evaluateTallBuildingWind(nextInput);
    const calc = calcSpecialStructuresLab('tall_building_wind', {
      H_bldg_m: nextInput.H_m,
      B_plan_m: nextInput.B_plan_m,
      D_plan_m: nextInput.D_plan_m,
      w_wind_kPa: nextInput.w_wind_kPa,
      EI_eff_GNm2: nextInput.EI_eff_GNm2,
      GA_shear_GN: nextInput.GA_shear_GN,
      W_gravity_MN: nextInput.W_gravity_MN,
    });
    const toolDelta = calc.results.find((r) => r.id === 'delta_top')?.value ?? ev.deltaTop_mm;
    const toolTheta = calc.results.find((r) => r.id === 'theta_pd')?.value ?? ev.thetaPdelta;

    return {
      key: sc.key,
      labelFa: sc.labelFa,
      labelEn: sc.labelEn,
      unit: sc.unit,
      baseValue: sc.baseValue,
      testedValue: sc.testedValue,
      changeLabelFa: sc.changeLabelFa,
      changeLabelEn: sc.changeLabelEn,
      deltaTop_mm: ev.deltaTop_mm,
      deltaTopChangePct: ((ev.deltaTop_mm - baseEval.deltaTop_mm) / baseEval.deltaTop_mm) * 100,
      roofDriftInv: ev.roofDriftInv,
      thetaPdelta: ev.thetaPdelta,
      thetaChangePct: ((ev.thetaPdelta - baseEval.thetaPdelta) / baseEval.thetaPdelta) * 100,
      B2: ev.B2,
      tool28DeltaTop_mm: toolDelta,
      tool28Theta: toolTheta,
    };
  });
}
