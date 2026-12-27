/**
 * Pure TypeScript SI Analytical Engines for Concrete Faculty (fac05) — Track B Phase 10
 * Covers Modules RC-20 & RC-21, Software Verification Workflow & Integrated Capstone Projects 9–10:
 *   1. `analyzeRcNonlinearPushoverLab`: Bilinear/Trilinear Pushover Capacity Curve, ASCE 41 / Pub. 360 Target Displacement (delta_t),
 *      IO / LS / CP Plastic Hinge Rotation Performance & P-Delta Stability Index.
 *   2. `analyzeRcRetrofitAssessmentLab`: In-Place Core Strength (ACI 562 / 214.4R), Knowledge Factor (kappa), Rebar Corrosion Loss,
 *      ACI 440.2R FRP Confinement & Shear Wrapping vs. Reinforced Concrete Column Jacketing (Project 9).
 *   3. `analyzeRcSoftwareAuditLab`: Independent Hand-vs-Software Equilibrium, Cracked Stiffness Modifiers (ACI 318 Table 6.6.3.1.1a),
 *      Period Sanity, Base Shear Scaling & Inelastic Drift Audit for ETABS / SAFE / SAP2000 / MIDAS / OpenSees / ABAQUS.
 *   4. `analyzeRcCapstoneProjects910`: End-to-End Integrated Capstone (Project 10) linking Track A Exposure & Mix Design (w/cm, f'cr, cover)
 *      directly into Track B Slab, Beam, Column/SCWB & Isolated Footing design with zero parameter drift.
 *
 * Educational & Code Basis: ACI 318-19, ASCE 41-17, ACI 440.2R-17, ACI 562, ACI 211.1, Iran INBR-9, Standard 2800 & Pub. 360.
 * Zero React/DOM dependencies; pure deterministic SI math (mm, m, MPa, kN, kN·m, kPa).
 */

import { computeAciBeta1, computeAciPhi } from './concrete_rc_labs';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ============================================================================
// 1. NONLINEAR PUSHOVER, HINGE PERFORMANCE & TARGET DISPLACEMENT (RC-20)
// ============================================================================

export type SeismicPerformanceLevel = 'IO' | 'LS' | 'CP' | 'Collapse_Risk';

export interface PushoverPoint {
  driftPct: number;
  roofDisp_mm: number;
  baseShear_kN: number;
  label: string;
}

export interface RcNonlinearPushoverInput {
  totalHeight_m: number; // H_n
  numStories: number;
  seismicWeight_kN: number; // W
  effectivePeriod_s: number; // T_e (cracked)
  Sa_g: number; // spectral acceleration Sa(Te) in g (e.g. 0.65)
  designBaseShearCoeff_Cs: number; // V_design / W
  overstrengthOmega0: number; // typically 2.0 - 3.0
  postYieldStiffnessRatio: number; // alpha (0.01 to 0.12)
  axialLoadRatio: number; // P / (Ag * f'c) on critical columns (0.05 to 0.55)
  transverseConfined: boolean; // seismic hoops (135 deg) vs non-seismic ties
  pinchingDegradationC2?: number; // cyclic degradation modifier (1.0 - 1.3)
}

export interface RcNonlinearPushoverResult {
  Vy_kN: number; // effective yield base shear
  Ke_kN_per_mm: number; // effective lateral stiffness
  deltaY_mm: number; // yield roof displacement
  driftY_pct: number;
  thetaP_IO_rad: number;
  thetaP_LS_rad: number;
  thetaP_CP_rad: number;
  deltaIO_mm: number;
  deltaLS_mm: number;
  deltaCP_mm: number;
  C0: number;
  C1: number;
  C2: number;
  R_strengthRatio: number;
  deltaTarget_mm: number;
  targetDrift_pct: number;
  targetBaseShear_kN: number;
  ductilityDemand_mu: number;
  pDeltaTheta: number;
  pDeltaAmplified: boolean;
  performanceLevel: SeismicPerformanceLevel;
  curvePoints: PushoverPoint[];
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcNonlinearPushoverLab(
  input: RcNonlinearPushoverInput
): RcNonlinearPushoverResult {
  const Hn_mm = Math.max(3000, input.totalHeight_m * 1000);
  const nSt = clamp(Math.round(input.numStories), 1, 40);
  const W = Math.max(500, input.seismicWeight_kN);
  const Te = clamp(input.effectivePeriod_s, 0.15, 4.0);
  const Sa = clamp(input.Sa_g, 0.05, 2.0);
  const Cs = clamp(input.designBaseShearCoeff_Cs, 0.03, 0.45);
  const Omega0 = clamp(input.overstrengthOmega0, 1.2, 3.5);
  const alpha = clamp(input.postYieldStiffnessRatio, 0.005, 0.15);
  const axialRatio = clamp(input.axialLoadRatio, 0.05, 0.65);

  const g_mm_s2 = 9810;

  // Effective yield strength Vy = Omega_eff * Cs * W (educational effective yield ~ 0.85 * Omega0 * V_design)
  const Vy_kN = Math.max(50, 0.85 * Omega0 * Cs * W);

  // Modal participation factor C0 (ASCE 41 Table 7-5 approximation by stories)
  const C0 = nSt === 1 ? 1.0 : nSt === 2 ? 1.2 : nSt <= 4 ? 1.3 : nSt <= 8 ? 1.35 : 1.4;

  // Effective elastic lateral stiffness from fundamental period Te:
  // Te = 2*pi * sqrt(Meff / Ke), with Meff ~ 0.80 * W / g for multi-story frames (1.0 for SDOF)
  const effMassFactor = nSt === 1 ? 1.0 : 0.8;
  const Meff_kN_s2_per_mm = (effMassFactor * W) / g_mm_s2;
  const Ke_kN_per_mm = ((2 * Math.PI) / Te) ** 2 * Meff_kN_s2_per_mm;
  const deltaY_mm = Vy_kN / Math.max(1e-6, Ke_kN_per_mm);
  const driftY_pct = (deltaY_mm / Hn_mm) * 100;

  // ASCE 41-17 / Pub. 360 Table 10-8 educational plastic hinge rotation capacities (rad)
  // Sensitive to axial load ratio P/(Ag f'c) and conforming transverse hoops
  const basePlasticCap = input.transverseConfined
    ? clamp(0.032 - 0.042 * axialRatio, 0.008, 0.03)
    : clamp(0.015 - 0.025 * axialRatio, 0.003, 0.014);

  const thetaP_CP_rad = basePlasticCap;
  const thetaP_LS_rad = 0.75 * basePlasticCap;
  const thetaP_IO_rad = 0.25 * basePlasticCap;

  // Roof displacements at IO, LS, CP (using effective height 0.72 * Hn for plastic drift conversion)
  const hEff_mm = nSt === 1 ? Hn_mm : 0.72 * Hn_mm;
  const deltaIO_mm = deltaY_mm + thetaP_IO_rad * hEff_mm;
  const deltaLS_mm = deltaY_mm + thetaP_LS_rad * hEff_mm;
  const deltaCP_mm = deltaY_mm + thetaP_CP_rad * hEff_mm;

  // ASCE 41 Coefficient Method Target Displacement: delta_t = C0 * C1 * C2 * Sa * (Te^2 / 4pi^2) * g
  const Cm = nSt === 1 ? 1.0 : 0.85;
  const R_strengthRatio = Math.max(0.5, (Sa / Math.max(1e-4, Vy_kN / W)) * Cm);
  const aSite = 90; // Site Class C/D representative ASCE 41 parameter
  const C1 =
    Te >= 1.0
      ? 1.0
      : clamp(1 + (R_strengthRatio - 1) / (aSite * Te * Te), 1.0, 1.8);
  const C2_calc =
    Te >= 0.7
      ? 1.0
      : clamp(1 + (1 / 800) * ((R_strengthRatio - 1) / Te) ** 2, 1.0, 1.35);
  const C2 = clamp(input.pinchingDegradationC2 ?? C2_calc, 1.0, 1.45);

  const deltaTarget_mm = C0 * C1 * C2 * Sa * ((Te * Te) / (4 * Math.PI * Math.PI)) * g_mm_s2;
  const targetDrift_pct = (deltaTarget_mm / Hn_mm) * 100;
  const ductilityDemand_mu = deltaTarget_mm / Math.max(1e-6, deltaY_mm);

  // Base shear on bilinear/capping backbone at deltaTarget
  const evalBackboneShear = (disp_mm: number): number => {
    if (disp_mm <= deltaY_mm) {
      return Ke_kN_per_mm * disp_mm;
    }
    if (disp_mm <= deltaCP_mm) {
      return Vy_kN + alpha * Ke_kN_per_mm * (disp_mm - deltaY_mm);
    }
    const Vpeak = Vy_kN + alpha * Ke_kN_per_mm * (deltaCP_mm - deltaY_mm);
    const dropFrac = clamp((disp_mm - deltaCP_mm) / Math.max(1, 0.35 * deltaCP_mm), 0, 0.75);
    return Vpeak * (1 - dropFrac);
  };

  const targetBaseShear_kN = evalBackboneShear(deltaTarget_mm);

  // Global P-Delta stability coefficient theta_PDelta = (W * deltaTarget) / (Vy * Hn)
  const pDeltaTheta = (W * deltaTarget_mm) / Math.max(1e-3, Vy_kN * Hn_mm);
  const pDeltaAmplified = pDeltaTheta > 0.1;

  const performanceLevel: SeismicPerformanceLevel =
    deltaTarget_mm <= deltaIO_mm
      ? 'IO'
      : deltaTarget_mm <= deltaLS_mm
        ? 'LS'
        : deltaTarget_mm <= deltaCP_mm
          ? 'CP'
          : 'Collapse_Risk';

  const deltaEnd_mm = deltaCP_mm * 1.22;
  const curvePoints: PushoverPoint[] = [
    { driftPct: 0, roofDisp_mm: 0, baseShear_kN: 0, label: 'O' },
    {
      driftPct: (deltaY_mm / Hn_mm) * 100,
      roofDisp_mm: deltaY_mm,
      baseShear_kN: Vy_kN,
      label: 'Yield (B)',
    },
    {
      driftPct: (deltaIO_mm / Hn_mm) * 100,
      roofDisp_mm: deltaIO_mm,
      baseShear_kN: evalBackboneShear(deltaIO_mm),
      label: 'IO',
    },
    {
      driftPct: (deltaLS_mm / Hn_mm) * 100,
      roofDisp_mm: deltaLS_mm,
      baseShear_kN: evalBackboneShear(deltaLS_mm),
      label: 'LS',
    },
    {
      driftPct: (deltaCP_mm / Hn_mm) * 100,
      roofDisp_mm: deltaCP_mm,
      baseShear_kN: evalBackboneShear(deltaCP_mm),
      label: 'CP (C)',
    },
    {
      driftPct: (deltaEnd_mm / Hn_mm) * 100,
      roofDisp_mm: deltaEnd_mm,
      baseShear_kN: evalBackboneShear(deltaEnd_mm),
      label: 'Residual (E)',
    },
  ];

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (performanceLevel === 'Collapse_Risk') {
    warningsFa.push(
      `تغییرمکان هدف (${deltaTarget_mm.toFixed(0)} mm) از آستانه آستانه فروریزش CP (${deltaCP_mm.toFixed(0)} mm) عبور کرده است؛ سازه نیازمند مقاوم‌سازی سختی یا شکل‌پذیری است.`
    );
    warningsEn.push(
      `Target displacement (${deltaTarget_mm.toFixed(0)} mm) exceeds Collapse Prevention CP (${deltaCP_mm.toFixed(0)} mm); retrofit stiffness or confinement.`
    );
  } else if (performanceLevel === 'CP') {
    warningsFa.push(
      'سازه در سطح عملکرد آستانه فروریزش (CP) قرار دارد و سطح ایمنی جانی (LS) را تأمین نمی‌کند.'
    );
    warningsEn.push(
      'Structure reaches Collapse Prevention (CP) and fails the standard Life Safety (LS) target.'
    );
  }
  if (!input.transverseConfined) {
    warningsFa.push(
      'ستون‌ها فاقد خاموت‌گذاری ویژه لرزه‌ای (قلاب ۱۳۵ درجه) هستند؛ ظرفیت چرخش پلاستیک به شدت کاهش یافته است.'
    );
    warningsEn.push(
      'Non-conforming transverse ties drastically reduce column plastic rotation capacity.'
    );
  }
  if (pDeltaAmplified) {
    warningsFa.push(
      `شاخص پایداری P-Delta برابر ${pDeltaTheta.toFixed(3)} > 0.10 است؛ اثرات غیرخطی هندسی بحرانی و ریسک افت مقاومت جانبی وجود دارد.`
    );
    warningsEn.push(
      `P-Delta stability index (${pDeltaTheta.toFixed(3)} > 0.10) signals significant second-order destabilization.`
    );
  }
  if (axialRatio > 0.35) {
    warningsFa.push(
      `نسبت بار محوری ستون (${axialRatio.toFixed(2)}) بالاست و باعث تردشدن مفصل پلاستیک می‌شود.`
    );
    warningsEn.push(
      `High column axial load ratio (${axialRatio.toFixed(2)}) sharply lowers hinge ductility.`
    );
  }

  return {
    Vy_kN,
    Ke_kN_per_mm,
    deltaY_mm,
    driftY_pct,
    thetaP_IO_rad,
    thetaP_LS_rad,
    thetaP_CP_rad,
    deltaIO_mm,
    deltaLS_mm,
    deltaCP_mm,
    C0,
    C1,
    C2,
    R_strengthRatio,
    deltaTarget_mm,
    targetDrift_pct,
    targetBaseShear_kN,
    ductilityDemand_mu,
    pDeltaTheta,
    pDeltaAmplified,
    performanceLevel,
    curvePoints,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 2. EXISTING RC ASSESSMENT, CORROSION & FRP / RC JACKETING RETROFIT (RC-21 + Proj 9)
// ============================================================================

export type KnowledgeLevel = 'minimum_075' | 'usual_090' | 'comprehensive_100';

export interface RcRetrofitAssessmentInput {
  // Existing column & pathology data (Track A -> Track B link)
  b_mm: number;
  h_mm: number;
  cornerRadius_rc_mm: number; // rounded corner radius before FRP wrap (typically 20-35 mm)
  coreMeanFc_MPa: number; // mean tested core strength
  coreLD_ratio: number; // L/D (1.0 to 2.0)
  knowledgeLevel: KnowledgeLevel;
  fy_MPa: number;
  AstOriginal_mm2: number;
  corrosionAreaLoss_pct: number; // 0 to 40% rebar section loss from chloride/carbonation
  PuDemand_kN: number;
  VuDemand_kN: number;
  existingTieSpacing_mm: number;
  // Option A: ACI 440.2R CFRP Wrapping
  frpPlies_n: number;
  frpPlyThickness_tf_mm: number; // e.g. 0.165 or 0.33 mm
  frpModulus_Ef_MPa: number; // e.g. 230000 MPa (CFRP)
  frpUltStrain_efu: number; // e.g. 0.015
  // Option B: Reinforced Concrete Jacketing
  jacketThickness_tj_mm: number; // per side (e.g. 100 mm)
  jacketFc_MPa: number; // new self-consolidating / repair concrete (e.g. 35 MPa)
  jacketAddedSteel_mm2: number; // new longitudinal bars inside jacket
}

export interface RcRetrofitAssessmentResult {
  // Existing assessment
  ldCorrectionFactor: number;
  fcInPlace_MPa: number;
  knowledgeFactorKappa: number;
  AstRemaining_mm2: number;
  phiPnOriginal_kN: number;
  phiVnOriginal_kN: number;
  existingAxialDcr: number;
  existingShearDcr: number;
  existingNeedsRetrofit: boolean;
  // Option A: ACI 440.2R CFRP Retrofit
  Deq_mm: number;
  shapeFactorKappaA: number;
  efe_confine: number;
  fl_MPa: number;
  fcc_MPa: number;
  fccRatio: number;
  epsCcu_frp: number;
  phiPnFrp_kN: number;
  Vf_frp_kN: number;
  phiVnFrp_kN: number;
  frpPassesAxial: boolean;
  frpPassesShear: boolean;
  // Option B: RC Concrete Jacketing
  bJacket_mm: number;
  hJacket_mm: number;
  stiffnessGainRatio: number; // Ig_jacket / Ig_orig
  phiPnJacket_kN: number;
  phiVnJacket_kN: number;
  jacketPassesAxial: boolean;
  jacketPassesShear: boolean;
  recommendedStrategyFa: string;
  recommendedStrategyEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcRetrofitAssessmentLab(
  input: RcRetrofitAssessmentInput
): RcRetrofitAssessmentResult {
  const b = Math.max(250, input.b_mm);
  const h = Math.max(250, input.h_mm);
  const rc = clamp(input.cornerRadius_rc_mm, 10, Math.min(b, h) / 4);
  const fcore = clamp(input.coreMeanFc_MPa, 10, 65);
  const ld = clamp(input.coreLD_ratio, 1.0, 2.0);
  const fy = clamp(input.fy_MPa, 240, 500);
  const Ast0 = Math.max(400, input.AstOriginal_mm2);
  const corrLoss = clamp(input.corrosionAreaLoss_pct, 0, 50);
  const Pu = Math.max(100, input.PuDemand_kN);
  const Vu = Math.max(20, input.VuDemand_kN);
  const sTie = clamp(input.existingTieSpacing_mm, 75, 400);

  // ASTM C42 L/D correction factor (linear interpolation between 1.0 -> 0.87 and 2.0 -> 1.00)
  const ldCorrectionFactor = clamp(0.87 + 0.13 * (ld - 1.0), 0.87, 1.0);
  // In-place concrete strength incorporating L/D & core-drilling damage factor (1.06)
  const fcInPlace_MPa = fcore * ldCorrectionFactor * 1.06;

  const knowledgeFactorKappa =
    input.knowledgeLevel === 'minimum_075'
      ? 0.75
      : input.knowledgeLevel === 'usual_090'
        ? 0.9
        : 1.0;

  const AstRemaining_mm2 = Ast0 * (1 - corrLoss / 100);
  const Ag = b * h;
  const dEff = h - 45;

  // Existing column tied axial capacity (ACI 318 §22.4.2.2 scaled by knowledge factor kappa)
  const PnOrig_kN = (0.8 * (0.85 * fcInPlace_MPa * (Ag - AstRemaining_mm2) + fy * AstRemaining_mm2)) / 1000;
  const phiPnOriginal_kN = 0.65 * knowledgeFactorKappa * PnOrig_kN;

  // Existing column shear capacity (Vc + Vs with nominal 2-leg #8 = 100 mm2 existing ties)
  const AvExist = 100;
  const VcOrig_kN = (0.17 * (1 + (Pu * 1000) / (14 * Ag)) * Math.sqrt(fcInPlace_MPa) * b * dEff) / 1000;
  const VsOrig_kN = (AvExist * fy * dEff) / (sTie * 1000);
  const phiVnOriginal_kN = 0.75 * knowledgeFactorKappa * (VcOrig_kN + VsOrig_kN);

  const existingAxialDcr = Pu / Math.max(1, phiPnOriginal_kN);
  const existingShearDcr = Vu / Math.max(1, phiVnOriginal_kN);
  const existingNeedsRetrofit = existingAxialDcr > 1.0 || existingShearDcr > 1.0 || corrLoss >= 15;

  // --- Option A: ACI 440.2R-17 CFRP Confinement & Shear Wrapping ---
  const nPlies = clamp(Math.round(input.frpPlies_n), 1, 8);
  const tf = clamp(input.frpPlyThickness_tf_mm, 0.1, 1.5);
  const Ef = clamp(input.frpModulus_Ef_MPa, 70_000, 350_000);
  const efu = clamp(input.frpUltStrain_efu, 0.006, 0.025);
  const CE = 0.85; // exterior/aggressive environmental reduction factor (ACI 440.2R Table 9.4)
  const efuDesign = CE * efu;
  const kappaEps = 0.55; // ACI 440.2R confinement strain efficiency
  const efe_confine = Math.min(kappaEps * efuDesign, 0.004); // capped for shear/confinement stability

  const Deq_mm = Math.sqrt(b * b + h * h);
  const rhoG = AstRemaining_mm2 / Ag;
  // Effectively confined area ratio Ae/Ac for rectangular section with rounded corners rc
  const Ae_over_Ac = clamp(
    (1 - (((b / h) * (h - 2 * rc) ** 2 + (h / b) * (b - 2 * rc) ** 2) / (3 * Ag)) - rhoG) /
      Math.max(0.2, 1 - rhoG),
    0.15,
    0.95
  );
  const shapeFactorKappaA = Ae_over_Ac * Math.pow(b / h, 2);
  const fl_MPa = (2 * Ef * nPlies * tf * efe_confine) / Deq_mm;
  const psiF = 0.95;
  const fcc_MPa = fcInPlace_MPa + psiF * 3.3 * shapeFactorKappaA * fl_MPa;
  const fccRatio = fcc_MPa / fcInPlace_MPa;
  const shapeFactorKappaB = Ae_over_Ac * Math.pow(h / b, 0.5);
  const epsCcu_frp = clamp(
    0.002 * (1.5 + 12 * shapeFactorKappaB * (fl_MPa / fcInPlace_MPa) * Math.pow(efe_confine / 0.002, 0.45)),
    0.003,
    0.01
  );

  const PnFrp_kN = (0.8 * (0.85 * fcc_MPa * (Ag - AstRemaining_mm2) + fy * AstRemaining_mm2)) / 1000;
  const phiPnFrp_kN = 0.65 * knowledgeFactorKappa * PnFrp_kN;

  // Continuous closed FRP jacket shear contribution Vf = 2 * n * tf * efe * Ef * d_fv
  const efeShear = Math.min(0.004, 0.75 * efuDesign);
  const Vf_frp_kN = (2 * nPlies * tf * efeShear * Ef * dEff) / 1000;
  const phiVnFrp_kN = 0.75 * knowledgeFactorKappa * (VcOrig_kN + VsOrig_kN + 0.95 * Vf_frp_kN);
  const frpPassesAxial = Pu <= phiPnFrp_kN;
  const frpPassesShear = Vu <= phiVnFrp_kN;

  // --- Option B: Reinforced Concrete Jacketing ---
  const tj = clamp(input.jacketThickness_tj_mm, 60, 200);
  const fcJack = clamp(input.jacketFc_MPa, 25, 60);
  const AstJackAdd = Math.max(600, input.jacketAddedSteel_mm2);
  const bJacket_mm = b + 2 * tj;
  const hJacket_mm = h + 2 * tj;
  const AgJack = bJacket_mm * hJacket_mm;
  const IgOrig = (b * Math.pow(h, 3)) / 12;
  const IgJack = (bJacket_mm * Math.pow(hJacket_mm, 3)) / 12;
  const stiffnessGainRatio = IgJack / IgOrig;

  // Weighted composite concrete strength + 0.90 monolithic interface factor (ASCE 41 / Eurocode 8 Part 3)
  const AnewConc = AgJack - Ag;
  const fcComposite = (fcInPlace_MPa * Ag + fcJack * AnewConc) / AgJack;
  const AstTotalJack = AstRemaining_mm2 + AstJackAdd;
  const PnJack_kN = 0.9 * (0.8 * (0.85 * fcComposite * (AgJack - AstTotalJack) + fy * AstTotalJack)) / 1000;
  const phiPnJacket_kN = 0.65 * PnJack_kN;

  const dJack = hJacket_mm - 50;
  // Assume #10 closed jacket hoops @ 100 mm (Av = 157 mm2)
  const VcJack_kN = (0.17 * Math.sqrt(fcComposite) * bJacket_mm * dJack) / 1000;
  const VsJack_kN = (157 * fy * dJack) / (100 * 1000);
  const phiVnJacket_kN = 0.75 * 0.9 * (VcJack_kN + VsJack_kN);
  const jacketPassesAxial = Pu <= phiPnJacket_kN;
  const jacketPassesShear = Vu <= phiVnJacket_kN;

  let recommendedStrategyFa = 'ستون موجود با داده‌های فعلی ظرفیت کافی دارد؛ تنها ترمیم دوام و پوشش ضدخوردگی توصیه می‌شود.';
  let recommendedStrategyEn = 'Existing column satisfies demand; focus on durability patch repair and corrosion protection.';
  if (existingNeedsRetrofit) {
    if (frpPassesAxial && frpPassesShear && corrLoss < 20) {
      recommendedStrategyFa = 'محصورسازی با کامپوزیت CFRP پس از زنگ‌زدایی و ترمیم ملات پلیمری (سریع، کم‌حجم و بدون افزایش بار مرده یا سختی نامتقارن).';
      recommendedStrategyEn = 'CFRP confinement & shear wrap after rust removal & polymer repair mortar (fast, minimal footprint, preserves stiffness balance).';
    } else if (jacketPassesAxial && jacketPassesShear) {
      recommendedStrategyFa = 'ژاکت بتن‌آرمه با بتن خودتراکم (SCC) و کاشت میلگرد (ضروری به‌دلیل افت شدید آرماتور یا نیاز به افزایش هم‌زمان ظرفیت محوری و سختی خمشی).';
      recommendedStrategyEn = 'Reinforced concrete jacketing with SCC & dowels (required due to high corrosion loss or dual axial/flexural stiffness deficiency).';
    } else {
      recommendedStrategyFa = 'ترکیب ژاکت بتن‌آرمه یا افزودن دیوار برشی الحاقی برای کاهش تقاضای لرزه‌ای ستون ضروری است.';
      recommendedStrategyEn = 'Combine RC jacketing with added seismic shear walls to offload excessive column demands.';
    }
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (corrLoss >= 15) {
    warningsFa.push(
      `افت سطح مقطع میلگرد ناشی از خوردگی (${corrLoss.toFixed(0)}٪) جدی است؛ پیش از هر مقاوم‌سازی باید بتن آسیب‌دیده تخریب، میلگرد زنگ‌زدایی/جایگزین و ملات ترمیمی اجرا شود.`
    );
    warningsEn.push(
      `Severe rebar corrosion loss (${corrLoss.toFixed(0)}%); remove spalled concrete, clean/supplement bars, and restore cover before wrapping.`
    );
  }
  if (rc < 20) {
    warningsFa.push(
      `شعاع پخ‌کردن گوشه ستون (rc = ${rc} mm < 20 mm) برای اجرای FRP کم است؛ گوشه‌های تیز باعث تمرکز تنش و پارگی زودرس الیاف می‌شوند (ACI 440.2R).`
    );
    warningsEn.push(
      `Corner radius (rc = ${rc} mm < 20 mm) is too sharp for FRP wrapping; chamfer corners to avoid premature fiber rupture (ACI 440.2R).`
    );
  }
  if (b / h < 0.5 || h / b < 0.5) {
    warningsFa.push(
      'نسبت ابعاد مقطع ستون کشیده است (h/b > 2)؛ راندمان محصورسازی FRP در مقاطع خیلی مستطیلی افت شدید دارد (ACI 440.2R §12.1).'
    );
    warningsEn.push(
      'High rectangular aspect ratio (h/b > 2) sharply reduces FRP confinement efficiency (ACI 440.2R §12.1).'
    );
  }

  return {
    ldCorrectionFactor,
    fcInPlace_MPa,
    knowledgeFactorKappa,
    AstRemaining_mm2,
    phiPnOriginal_kN,
    phiVnOriginal_kN,
    existingAxialDcr,
    existingShearDcr,
    existingNeedsRetrofit,
    Deq_mm,
    shapeFactorKappaA,
    efe_confine,
    fl_MPa,
    fcc_MPa,
    fccRatio,
    epsCcu_frp,
    phiPnFrp_kN,
    Vf_frp_kN,
    phiVnFrp_kN,
    frpPassesAxial,
    frpPassesShear,
    bJacket_mm,
    hJacket_mm,
    stiffnessGainRatio,
    phiPnJacket_kN,
    phiVnJacket_kN,
    jacketPassesAxial,
    jacketPassesShear,
    recommendedStrategyFa,
    recommendedStrategyEn,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 3. SOFTWARE WORKFLOW & HAND-VS-SOFTWARE EQUILIBRIUM AUDIT (RC-20 / Section 13)
// ============================================================================

export interface RcSoftwareAuditInput {
  numStories: number;
  typicalStoryHeight_m: number;
  floorArea_m2: number;
  gravityLoad_kPa: number; // dead + 0.25 live seismic weight density (e.g. 9.5 kN/m2)
  modelGravityReaction_kN: number; // sum Rz reported by ETABS/SAP2000
  beamI_modifier: number; // ACI 318 Table 6.6.3.1.1a => 0.35
  colI_modifier: number; // ACI 318 => 0.70
  modelPeriodT_s: number; // T1 reported by modal analysis
  Cs_code: number; // static seismic base shear coefficient
  modelDynamicBaseShear_kN: number; // response spectrum base shear before/after scaling
  elasticMaxStoryDrift_mm: number; // elastic story drift delta_e
  Cd_factor: number; // deflection amplification factor (e.g. 5.5 for SMF)
  importanceIe: number; // 1.0, 1.25, 1.5
}

export interface RcSoftwareAuditResult {
  handSeismicWeight_kN: number;
  gravityError_pct: number;
  passesGravityAudit: boolean;
  passesStiffnessModifiers: boolean;
  Ta_empirical_s: number;
  Tmax_code_s: number;
  passesPeriodSanity: boolean;
  Vstatic_hand_kN: number;
  dynamicToStaticRatio: number;
  passesBaseShearScale: boolean;
  inelasticDrift_mm: number;
  inelasticDriftRatio: number;
  allowableDriftRatio: number;
  passesDriftAudit: boolean;
  passedChecksCount: number;
  totalChecksCount: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcSoftwareAuditLab(
  input: RcSoftwareAuditInput
): RcSoftwareAuditResult {
  const nSt = clamp(Math.round(input.numStories), 1, 50);
  const hs_m = clamp(input.typicalStoryHeight_m, 2.6, 5.5);
  const Afloor = Math.max(40, input.floorArea_m2);
  const qSeis = clamp(input.gravityLoad_kPa, 4.0, 20.0);
  const RzModel = Math.max(1, input.modelGravityReaction_kN);
  const IbMod = clamp(input.beamI_modifier, 0.1, 1.0);
  const IcMod = clamp(input.colI_modifier, 0.2, 1.0);
  const Tmodel = clamp(input.modelPeriodT_s, 0.05, 6.0);
  const Cs = clamp(input.Cs_code, 0.03, 0.4);
  const Vdyn = Math.max(0, input.modelDynamicBaseShear_kN);
  const deltaE = Math.max(0.1, input.elasticMaxStoryDrift_mm);
  const Cd = clamp(input.Cd_factor, 1.5, 6.5);
  const Ie = clamp(input.importanceIe, 1.0, 1.5);

  const Hn_m = nSt * hs_m;
  const handSeismicWeight_kN = nSt * Afloor * qSeis;
  const gravityError_pct = (Math.abs(RzModel - handSeismicWeight_kN) / handSeismicWeight_kN) * 100;
  const passesGravityAudit = gravityError_pct <= 5.0;

  // ACI 318-19 Table 6.6.3.1.1(a): beams ~0.35 Ig, columns ~0.70 Ig (allow reasonable 0.30-0.40 & 0.65-0.75)
  const passesStiffnessModifiers = IbMod >= 0.3 && IbMod <= 0.4 && IcMod >= 0.65 && IcMod <= 0.75;

  // Empirical period for RC moment frames: Ta = 0.0466 * Hn^0.9 (ASCE 7 / Standard 2800), upper cap 1.4*Ta
  const Ta_empirical_s = 0.0466 * Math.pow(Hn_m, 0.9);
  const Tmax_code_s = 1.4 * Ta_empirical_s;
  const passesPeriodSanity = Tmodel >= 0.65 * Ta_empirical_s && Tmodel <= 1.65 * Ta_empirical_s;

  // Base shear check (dynamic >= 0.85 * Vstatic per Standard 2800 / 1.0 per ASCE 7-16; use 0.85 threshold)
  const Vstatic_hand_kN = Cs * handSeismicWeight_kN;
  const dynamicToStaticRatio = Vdyn / Math.max(1, Vstatic_hand_kN);
  const passesBaseShearScale = dynamicToStaticRatio >= 0.85 && dynamicToStaticRatio <= 1.25;

  // Inelastic drift check: delta_M = Cd * delta_e / Ie <= 0.020 * hs (for <=5 stories 0.025, >5 stories 0.020)
  const inelasticDrift_mm = (Cd * deltaE) / Ie;
  const inelasticDriftRatio = inelasticDrift_mm / (hs_m * 1000);
  const allowableDriftRatio = nSt <= 5 ? 0.025 : 0.02;
  const passesDriftAudit = inelasticDriftRatio <= allowableDriftRatio;

  const checks = [
    passesGravityAudit,
    passesStiffnessModifiers,
    passesPeriodSanity,
    passesBaseShearScale,
    passesDriftAudit,
  ];
  const passedChecksCount = checks.filter(Boolean).length;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesGravityAudit) {
    warningsFa.push(
      `خطای تعادل وزن ثقلی مدل (${gravityError_pct.toFixed(1)}٪ > ۵٪)؛ واحد بارگذاری، جرم سقف یا تکیه‌گاه‌های مدل را بازبینی کنید.`
    );
    warningsEn.push(
      `Gravity equilibrium error (${gravityError_pct.toFixed(1)}% > 5%); audit units, mass source, and support restraints.`
    );
  }
  if (!passesStiffnessModifiers) {
    warningsFa.push(
      `ضرایب ترک‌خوردگی مقطع (تیر ${IbMod.toFixed(2)}، ستون ${IcMod.toFixed(2)}) خارج از محدوده ACI 318 (۰.۳۵ تیر و ۰.۷۰ ستون) است؛ مدل ترک‌نخورده پریود را دست‌کم و دریفت را غیرواقعی کوچک نشان می‌دهد.`
    );
    warningsEn.push(
      `Cracked stiffness modifiers (beam ${IbMod.toFixed(2)}, col ${IcMod.toFixed(2)}) deviate from ACI 318 (0.35 / 0.70); uncracked models under-predict drift.`
    );
  }
  if (!passesPeriodSanity) {
    warningsFa.push(
      `پریود مدل (${Tmodel.toFixed(2)} s) با برآورد تجربی (${Ta_empirical_s.toFixed(2)} s) ناسازگار است؛ دیافراگم صلب، تکیه‌گاه یا واحد مدول Ec را چک کنید.`
    );
    warningsEn.push(
      `Modal period (${Tmodel.toFixed(2)} s) diverges from empirical Ta (${Ta_empirical_s.toFixed(2)} s); verify Ec units, mass, or diaphragm constraints.`
    );
  }
  if (!passesBaseShearScale) {
    warningsFa.push(
      `نسبت برش پایه دینامیکی به استاتیکی (${(dynamicToStaticRatio * 100).toFixed(0)}٪) خارج از محدوده مجاز هم‌پایه‌سازی (۸۵٪ تا ۱۲۵٪) است.`
    );
    warningsEn.push(
      `Dynamic-to-static base shear ratio (${(dynamicToStaticRatio * 100).toFixed(0)}%) falls outside the 85%–125% scaling window.`
    );
  }
  if (!passesDriftAudit) {
    warningsFa.push(
      `دریفت غیرالاستیک طبقه (${(inelasticDriftRatio * 100).toFixed(2)}٪) از حد مجاز (${(allowableDriftRatio * 100).toFixed(1)}٪) فراتر رفته است.`
    );
    warningsEn.push(
      `Inelastic story drift (${(inelasticDriftRatio * 100).toFixed(2)}%) exceeds allowable limit (${(allowableDriftRatio * 100).toFixed(1)}%).`
    );
  }

  return {
    handSeismicWeight_kN,
    gravityError_pct,
    passesGravityAudit,
    passesStiffnessModifiers,
    Ta_empirical_s,
    Tmax_code_s,
    passesPeriodSanity,
    Vstatic_hand_kN,
    dynamicToStaticRatio,
    passesBaseShearScale,
    inelasticDrift_mm,
    inelasticDriftRatio,
    allowableDriftRatio,
    passesDriftAudit,
    passedChecksCount,
    totalChecksCount: 5,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// 4. INTEGRATED CAPSTONE WORKBENCH: TRACK A MIX -> TRACK B FRAME & FOOTING (Project 10)
// ============================================================================

export type CapstoneExposure = 'interior_dry' | 'exterior_urban' | 'marine_chloride';

export interface RcCapstoneProject10Input {
  exposure: CapstoneExposure;
  fc_MPa: number;
  fy_MPa: number;
  numStories: number;
  spanLx_m: number; // short bay span
  spanLy_m: number; // long bay span
  slabThickness_mm: number;
  qDead_kPa: number; // total slab dead load (self + finishes + partitions)
  qLive_kPa: number;
  beamWidth_mm: number;
  beamDepth_mm: number;
  colSize_mm: number; // square column c x c
  footingSize_m: number; // square footing B x B
  footingThick_mm: number;
  qAllSoil_kPa: number;
}

export interface RcCapstoneProject10Result {
  // Stage 1: Track A Concrete Technology Specification
  governingWcm: number;
  fcrTarget_MPa: number;
  minCoverSuper_mm: number;
  minCoverSoil_mm: number;
  estWater_kgm3: number;
  estCementitious_kgm3: number;
  scmGuidanceFa: string;
  scmGuidanceEn: string;
  passesExposureFc: boolean;
  // Stage 2: Track B Slab Design
  quSlab_kPa: number;
  MuSlab_kNm_per_m: number;
  AsSlab_mm2_per_m: number;
  passesSlabThick: boolean;
  // Stage 3: Track B Beam Design
  wuBeam_kNm: number;
  MuBeam_kNm: number;
  VuBeam_kN: number;
  AsBeamReq_mm2: number;
  phiMnBeam_kNm: number;
  beamEpsT: number;
  passesBeamFlexure: boolean;
  // Stage 4: Track B Interior Column & SCWB
  PuCol_kN: number;
  colAxialRatio: number;
  phiPnMaxCol_kN: number;
  scwbRatioEst: number;
  passesColumnAndScwb: boolean;
  // Stage 5: Track B Isolated Footing
  PsFoot_kN: number;
  qMaxSoil_kPa: number;
  punchingDcr: number;
  passesFootingBearing: boolean;
  passesFootingPunching: boolean;
  // Global Capstone Score
  allStagesPass: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcCapstoneProjects910(
  input: RcCapstoneProject10Input
): RcCapstoneProject10Result {
  const fc = clamp(input.fc_MPa, 21, 60);
  const fy = clamp(input.fy_MPa, 300, 500);
  const nSt = clamp(Math.round(input.numStories), 1, 12);
  const Lx = clamp(input.spanLx_m, 3.0, 9.0);
  const Ly = clamp(input.spanLy_m, Lx, 10.0);
  const hSlab = clamp(input.slabThickness_mm, 110, 350);
  const qD = clamp(input.qDead_kPa, 3.5, 14.0);
  const qL = clamp(input.qLive_kPa, 1.5, 8.0);
  const bw = clamp(input.beamWidth_mm, 250, 600);
  const hb = clamp(input.beamDepth_mm, 350, 900);
  const cCol = clamp(input.colSize_mm, 300, 900);
  const Bftg = clamp(input.footingSize_m, 1.2, 6.0);
  const hFtg = clamp(input.footingThick_mm, 300, 1200);
  const qAll = clamp(input.qAllSoil_kPa, 80, 500);

  // --- Stage 1: Track A Concrete Technology ---
  const minFcByExposure =
    input.exposure === 'marine_chloride' ? 35 : input.exposure === 'exterior_urban' ? 28 : 21;
  const maxWcmByExposure =
    input.exposure === 'marine_chloride' ? 0.4 : input.exposure === 'exterior_urban' ? 0.45 : 0.55;
  const minCoverSuper_mm =
    input.exposure === 'marine_chloride' ? 50 : input.exposure === 'exterior_urban' ? 40 : 30;
  const minCoverSoil_mm = 75;
  const passesExposureFc = fc >= minFcByExposure;

  // Target average strength f'cr (ACI 301 / 318 without prior s record)
  const fcrTarget_MPa = fc <= 35 ? fc + 8.3 : 1.1 * fc + 5.0;
  // Abrams strength w/cm estimate: f'cr ~ 110 * exp(-2.7 * wcm) -> invert
  const wcmStrength = clamp(-Math.log(clamp(fcrTarget_MPa / 110, 0.12, 0.75)) / 2.7, 0.3, 0.62);
  const governingWcm = Math.min(wcmStrength, maxWcmByExposure);
  const estWater_kgm3 = input.exposure === 'marine_chloride' ? 165 : 180;
  const estCementitious_kgm3 = Math.round(estWater_kgm3 / governingWcm);

  const scmGuidanceFa =
    input.exposure === 'marine_chloride'
      ? 'الزام استفاده از ۷ تا ۱۰٪ دوده سیلیسی یا ۳۵٪ سرباره + فوق‌روان‌کننده PCE برای مهار نفوذ کلرید.'
      : input.exposure === 'exterior_urban'
        ? 'توصیه به ۱۵–۲۰٪ خاکستر بادی یا پوزولان طبیعی برای کاهش نفوذپذیری و کربناسیون.'
        : 'سیمان پرتلند تیپ ۱ یا ۲ با عمل‌آوری مرطوب حداقل ۷ روزه کافی است.';
  const scmGuidanceEn =
    input.exposure === 'marine_chloride'
      ? 'Mandatory 7–10% silica fume or 35% GGBFS + PCE superplasticizer for chloride barrier.'
      : input.exposure === 'exterior_urban'
        ? 'Recommended 15–20% fly ash or natural pozzolan to curb carbonation.'
        : 'Type I/II Portland cement with >=7-day moist curing satisfies interior exposure.';

  // --- Stage 2: Track B Slab ---
  const quSlab_kPa = 1.2 * qD + 1.6 * qL;
  const dSlab = Math.max(80, hSlab - (minCoverSuper_mm - 10) - 6);
  const hSlabMin = (Ly * 1000) / 33; // continuous two-way slab guideline
  const passesSlabThick = hSlab >= hSlabMin;
  // Negative continuous two-way strip design moment approx (alpha_coeff * qu * Lx^2)
  const MuSlab_kNm_per_m = 0.065 * quSlab_kPa * Lx * Lx;
  const AsSlabCalc = (MuSlab_kNm_per_m * 1e6) / (0.9 * fy * 0.9 * dSlab);
  const AsSlabMin = 0.0018 * 1000 * hSlab;
  const AsSlab_mm2_per_m = Math.max(AsSlabCalc, AsSlabMin);

  // --- Stage 3: Track B Frame Beam (along long span Ly) ---
  const dBeam = Math.max(250, hb - minCoverSuper_mm - 20);
  const tribWidth_m = Lx * 0.65;
  const beamSelf_kNm = (bw / 1000) * (hb / 1000) * 24.5;
  const wuBeam_kNm = quSlab_kPa * tribWidth_m + 1.2 * beamSelf_kNm;
  const MuBeam_kNm = (wuBeam_kNm * Ly * Ly) / 10; // continuous end negative moment
  const VuBeam_kN = 0.55 * wuBeam_kNm * Ly;

  const RnBeam = (MuBeam_kNm * 1e6) / (0.9 * bw * dBeam * dBeam);
  const discBeam = 1 - (2 * RnBeam) / (0.85 * fc);
  const rhoMinBeam = Math.max((0.25 * Math.sqrt(fc)) / fy, 1.4 / fy);
  const rhoReqBeam = discBeam > 0.08 ? ((0.85 * fc) / fy) * (1 - Math.sqrt(discBeam)) : 0.025;
  const AsBeamReq_mm2 = Math.max(rhoReqBeam, rhoMinBeam) * bw * dBeam;

  const beta1 = computeAciBeta1(fc);
  const aBeam = (AsBeamReq_mm2 * fy) / (0.85 * fc * bw);
  const cBeam = aBeam / beta1;
  const beamEpsT = 0.003 * ((dBeam - cBeam) / Math.max(1, cBeam));
  const phiBeam = computeAciPhi(beamEpsT, fy).phi;
  const phiMnBeam_kNm = (phiBeam * AsBeamReq_mm2 * fy * (dBeam - aBeam / 2)) / 1e6;
  const passesBeamFlexure = discBeam > 0.08 && beamEpsT >= 0.005 && phiMnBeam_kNm >= MuBeam_kNm - 0.5;

  // --- Stage 4: Track B Interior Column & SCWB ---
  const Atrib_m2 = Lx * Ly;
  const colSelfPerStory_kN = (cCol / 1000) ** 2 * 3.3 * 24.5;
  const PsFoot_kN = nSt * ((qD + qL) * Atrib_m2 + colSelfPerStory_kN + beamSelf_kNm * (Lx + Ly));
  const PuCol_kN = nSt * (quSlab_kPa * Atrib_m2 + 1.2 * (colSelfPerStory_kN + beamSelf_kNm * (Lx + Ly)));
  const AgCol = cCol * cCol;
  const AstCol = 0.02 * AgCol; // 2.0% balanced seismic column steel
  const colAxialRatio = (PuCol_kN * 1000) / (AgCol * fc);
  const phiPnMaxCol_kN = (0.65 * 0.8 * (0.85 * fc * (AgCol - AstCol) + fy * AstCol)) / 1000;

  // Educational SCWB estimate (2 column sections vs 2 opposing beams with AsTop + 0.6*AsTop)
  const MncSingle_kNm = (0.32 * AstCol * fy * (cCol - 100) + 0.12 * PuCol_kN * 1000 * cCol) / 1e6;
  const MnbSum_kNm = 1.6 * (phiMnBeam_kNm / Math.max(0.65, phiBeam));
  const scwbRatioEst = (2 * MncSingle_kNm) / Math.max(1, MnbSum_kNm);
  const passesColumnAndScwb = PuCol_kN <= phiPnMaxCol_kN && colAxialRatio <= 0.45 && scwbRatioEst >= 1.2;

  // --- Stage 5: Track B Isolated Footing ---
  const qMaxSoil_kPa = (PsFoot_kN + Bftg * Bftg * (hFtg / 1000) * 24.5) / (Bftg * Bftg);
  const passesFootingBearing = qMaxSoil_kPa <= qAll;

  const dFtg = Math.max(200, hFtg - minCoverSoil_mm - 20);
  const b0 = 4 * (cCol + dFtg);
  const quNet_kPa = PuCol_kN / (Bftg * Bftg);
  const VuPunch_kN = Math.max(0, PuCol_kN - quNet_kPa * ((cCol + dFtg) / 1000) ** 2);
  const phiVcPunch_kN = (0.75 * 0.33 * Math.sqrt(fc) * b0 * dFtg) / 1000;
  const punchingDcr = VuPunch_kN / Math.max(1, phiVcPunch_kN);
  const passesFootingPunching = punchingDcr <= 1.0;

  const allStagesPass =
    passesExposureFc &&
    passesSlabThick &&
    passesBeamFlexure &&
    passesColumnAndScwb &&
    passesFootingBearing &&
    passesFootingPunching;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesExposureFc) {
    warningsFa.push(
      `مقاومت مشخصه f'c = ${fc} MPa برای رده محیطی انتخاب‌شده کمتر از حداقل دوام (${minFcByExposure} MPa) است.`
    );
    warningsEn.push(
      `Specified f'c = ${fc} MPa is below durability minimum (${minFcByExposure} MPa) for selected exposure.`
    );
  }
  if (!passesSlabThick) {
    warningsFa.push(
      `ضخامت دال (${hSlab} mm) کمتر از حداقل کنترل خیز (${hSlabMin.toFixed(0)} mm) است.`
    );
    warningsEn.push(
      `Slab thickness (${hSlab} mm) is below minimum deflection guideline (${hSlabMin.toFixed(0)} mm).`
    );
  }
  if (!passesBeamFlexure) {
    warningsFa.push(
      'تیر دچار کمبود عمق یا خروج از ناحیه کنترل‌شونده کششی (εt < 0.005) شد؛ عمق تیر hb را افزایش دهید.'
    );
    warningsEn.push(
      'Beam exceeds tension-controlled limit (εt < 0.005); increase beam depth hb.'
    );
  }
  if (!passesColumnAndScwb) {
    warningsFa.push(
      `ستون در ظرفیت محوری یا ضابطه ستون قوی–تیر ضعیف (SCWB = ${scwbRatioEst.toFixed(2)}) مردود شد؛ ابعاد ستون را افزایش دهید.`
    );
    warningsEn.push(
      `Column failed axial limit or SCWB (${scwbRatioEst.toFixed(2)} < 1.20); enlarge column section.`
    );
  }
  if (!passesFootingBearing) {
    warningsFa.push(
      `فشار خاک زیر پی (${qMaxSoil_kPa.toFixed(0)} kPa) از تنش مجاز خاک (${qAll} kPa) بیشتر شد؛ عرض پی B را افزایش دهید.`
    );
    warningsEn.push(
      `Soil bearing pressure (${qMaxSoil_kPa.toFixed(0)} kPa) exceeds allowable (${qAll} kPa); widen footing B.`
    );
  }
  if (!passesFootingPunching) {
    warningsFa.push(
      `نسبت برش پانچ پی (${punchingDcr.toFixed(2)} > 1.0) بحرانی است؛ ضخامت پی h را افزایش دهید.`
    );
    warningsEn.push(
      `Footing punching shear DCR (${punchingDcr.toFixed(2)} > 1.0) fails; increase footing thickness h.`
    );
  }

  return {
    governingWcm,
    fcrTarget_MPa,
    minCoverSuper_mm,
    minCoverSoil_mm,
    estWater_kgm3,
    estCementitious_kgm3,
    scmGuidanceFa,
    scmGuidanceEn,
    passesExposureFc,
    quSlab_kPa,
    MuSlab_kNm_per_m,
    AsSlab_mm2_per_m,
    passesSlabThick,
    wuBeam_kNm,
    MuBeam_kNm,
    VuBeam_kN,
    AsBeamReq_mm2,
    phiMnBeam_kNm,
    beamEpsT,
    passesBeamFlexure,
    PuCol_kN,
    colAxialRatio,
    phiPnMaxCol_kN,
    scwbRatioEst,
    passesColumnAndScwb,
    PsFoot_kN,
    qMaxSoil_kPa,
    punchingDcr,
    passesFootingBearing,
    passesFootingPunching,
    allStagesPass,
    warningsFa,
    warningsEn,
  };
}
