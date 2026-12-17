/**
 * Pure TypeScript SI Analytical Engines for Concrete Faculty (fac05) — Track B Phase 9
 * Covers Virtual Labs 18–19 and Modules RC-10, RC-12, RC-14, RC-15, RC-16, RC-17, RC-18, RC-19:
 *   - Lab 18A (`rc_smf_joint_lab18`): Special Moment Frame (SMF) Capacity Design (M_pr, V_e), SCWB (>=1.2), Confinement & Beam-Column Joint Shear (ACI 318-19 Ch. 18 / ACI 352R)
 *   - Lab 18B (`rc_wall_boundary_lab18`): Special Structural Wall Shear, Displacement/Stress Boundary Element Triggers, Diagonal Coupling Beam & Tall RC Differential Shortening (RC-10, RC-16)
 *   - Lab 18C (`rc_corbel_precast_lab18`): D-Region Corbel Strut-and-Tie / Shear-Friction & Precast Stripping/Handling Lift Stresses (RC-12, RC-17)
 *   - Lab 19 (`rc_prestress_bridge_lab19`): Prestressed/Post-Tensioned Concrete Transfer & Service Fiber Stresses, Itemized Losses, Parabolic Load Balancing & Bridge Girder Check (RC-18, RC-19)
 *
 * Educational & Code Basis: ACI 318-19 Ch. 16, 18, 20, 23, 24, ACI 352R, PCI Design Handbook, AASHTO LRFD & Iran INBR-9 / Standard 2800.
 * Zero React/DOM dependencies; pure deterministic SI math (mm, MPa, kN, kN·m).
 */

import { computeAciBeta1 } from './concrete_rc_labs';

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

// ============================================================================
// LAB 18A: Special Moment Frame (SMF) Capacity Design, SCWB & Joint Shear
// Covers RC-12, RC-14, RC-15 (ACI 318-19 §18.6, §18.7, §18.8 / ACI 352R)
// ============================================================================

export type JointConfinementClass = 'interior_4faces' | 'exterior_3faces' | 'corner_2faces';

export interface RcSeismicSmfJointLab18Input {
  // Beam geometry & reinforcement
  bw_mm: number;
  hb_mm: number;
  db_eff_mm: number;
  ln_m: number; // clear beam span (m)
  AsTop_mm2: number; // negative-moment top steel entering joint
  AsBot_mm2: number; // positive-moment bottom steel entering joint
  beamLongBarDia_mm: number;
  wuGravity_kNm: number; // factored tributary gravity load on beam (1.2D + 0.5L)
  // Column geometry & flexural capacities at joint
  bc_mm: number;
  hc_mm: number; // column depth parallel to beam framing
  luCol_m: number; // clear story height (m)
  PuCol_kN: number;
  MncTop_kNm: number; // nominal column flexural strength above joint at Pu
  MncBot_kNm: number; // nominal column flexural strength below joint at Pu
  colLongBarDia_mm: number;
  // Materials & joint framing
  fc_MPa: number;
  fy_MPa: number;
  fyt_MPa: number;
  jointClass: JointConfinementClass;
  hoopVolRatio_rhoS?: number; // volumetric transverse confinement ratio for Mander ductility estimate
}

export interface RcSeismicSmfJointLab18Result {
  // Beam probable & nominal moments
  MnbNeg_kNm: number;
  MnbPos_kNm: number;
  MprNeg_kNm: number;
  MprPos_kNm: number;
  // Capacity design shear & beam plastic hinge detailing
  Ve_sway_kN: number;
  Vgrav_kN: number;
  Ve_total_kN: number;
  beamHingeLen2h_mm: number;
  soBeam_max_mm: number;
  // Strong-Column / Weak-Beam (SCWB)
  sumMnc_kNm: number;
  sumMnb_kNm: number;
  scwbRatio: number;
  passesScwb: boolean;
  // Column confinement & Mander ductility estimate
  loCol_mm: number;
  soCol_max_mm: number;
  Ash_over_sbc_req: number;
  manderFccRatio: number;
  manderEpsCu: number;
  // Beam-Column Joint horizontal shear & anchorage
  jointGamma: number;
  T1_top_kN: number;
  T2_bot_kN: number;
  Vcol_joint_kN: number;
  Vuj_kN: number;
  Aj_mm2: number;
  phiVnj_kN: number;
  jointShearDcr: number;
  passesJointShear: boolean;
  minColDepth20db_mm: number;
  passesJointAnchorage: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcSeismicSmfJointLab18(
  input: RcSeismicSmfJointLab18Input
): RcSeismicSmfJointLab18Result {
  const bw = Math.max(250, input.bw_mm);
  const hb = Math.max(300, input.hb_mm);
  const dEff = clamp(input.db_eff_mm, 200, hb - 35);
  const ln = Math.max(2.0, input.ln_m);
  const AsTop = Math.max(200, input.AsTop_mm2);
  const AsBot = Math.max(150, input.AsBot_mm2);
  const dbLong = clamp(input.beamLongBarDia_mm, 12, 36);
  const wGrav = Math.max(0, input.wuGravity_kNm);

  const bc = Math.max(300, input.bc_mm);
  const hc = Math.max(300, input.hc_mm);
  const luCol_mm = Math.max(2200, input.luCol_m * 1000);
  const Pu = Math.max(0, input.PuCol_kN);
  const MncTop = Math.max(10, input.MncTop_kNm);
  const MncBot = Math.max(10, input.MncBot_kNm);
  const colDb = clamp(input.colLongBarDia_mm, 14, 36);

  const fc = clamp(input.fc_MPa, 21, 70);
  const fy = clamp(input.fy_MPa, 300, 550);
  const fyt = clamp(input.fyt_MPa, 300, 550);
  const rhoS = clamp(input.hoopVolRatio_rhoS ?? 0.014, 0.003, 0.04);

  const calcFlexM = (As: number, stressFactor: number): number => {
    const fs = stressFactor * fy;
    const a = Math.min((As * fs) / (0.85 * fc * bw), 0.75 * dEff);
    return (As * fs * (dEff - a / 2)) / 1e6;
  };

  const MnbNeg_kNm = calcFlexM(AsTop, 1.0);
  const MnbPos_kNm = calcFlexM(AsBot, 1.0);
  const MprNeg_kNm = calcFlexM(AsTop, 1.25);
  const MprPos_kNm = calcFlexM(AsBot, 1.25);

  const Ve_sway_kN = (MprNeg_kNm + MprPos_kNm) / ln;
  const Vgrav_kN = (wGrav * ln) / 2;
  const Ve_total_kN = Ve_sway_kN + Vgrav_kN;
  const beamHingeLen2h_mm = 2 * hb;
  const soBeam_max_mm = Math.min(dEff / 4, 6 * dbLong, 150);

  // SCWB check: Interior joint resists opposing beam moments (MnbNeg + MnbPos); exterior/corner frames 1 beam (MnbNeg)
  const isInterior = input.jointClass === 'interior_4faces';
  const sumMnc_kNm = MncTop + MncBot;
  const sumMnb_kNm = isInterior ? MnbNeg_kNm + MnbPos_kNm : MnbNeg_kNm;
  const scwbRatio = sumMnb_kNm > 1e-6 ? sumMnc_kNm / sumMnb_kNm : 9.99;
  const passesScwb = scwbRatio >= 1.2;

  // Column plastic-hinge zone l_o & confinement (ACI 318-19 §18.7.5)
  const loCol_mm = Math.max(hc, bc, luCol_mm / 6, 450);
  const soCol_max_mm = Math.min(Math.min(bc, hc) / 4, 6 * colDb, 100);
  const AgCol = bc * hc;
  const coreB = Math.max(120, bc - 80);
  const coreH = Math.max(120, hc - 80);
  const Ach = coreB * coreH;
  const term1 = 0.3 * (AgCol / Ach - 1) * (fc / fyt);
  const term2 = 0.09 * (fc / fyt);
  const axialRatio = (Pu * 1000) / (AgCol * fc);
  const term3 = axialRatio > 0.3 ? 0.2 * (Pu * 1000) / (fyt * Ach) : 0;
  const Ash_over_sbc_req = Math.max(term1, term2, term3);

  // Educational Mander-inspired confined concrete strength & ultimate strain gain
  const flEff = 0.5 * 0.75 * rhoS * fyt; // effective lateral confining pressure (MPa)
  const rConf = flEff / fc;
  const manderFccRatio = -1.254 + 2.254 * Math.sqrt(1 + 7.94 * rConf) - 2 * rConf;
  const manderEpsCu = clamp(0.004 + (1.4 * rhoS * fyt * 0.09) / (fc * manderFccRatio), 0.004, 0.025);

  // Beam-column joint horizontal shear (ACI 318-19 §18.8.4)
  const jointGamma =
    input.jointClass === 'interior_4faces'
      ? 1.7
      : input.jointClass === 'exterior_3faces'
        ? 1.25
        : 1.0;

  const T1_top_kN = (1.25 * AsTop * fy) / 1000;
  const T2_bot_kN = isInterior ? (1.25 * AsBot * fy) / 1000 : 0;
  const jointMoment_kNm = isInterior ? MprNeg_kNm + MprPos_kNm : MprNeg_kNm;
  const storyHeight_m = luCol_mm / 1000 + hb / 1000;
  const Vcol_joint_kN = jointMoment_kNm / storyHeight_m;
  const Vuj_kN = Math.max(0, T1_top_kN + T2_bot_kN - Vcol_joint_kN);

  const bj = Math.min(bw + hc, bc);
  const Aj_mm2 = bj * hc;
  const phiVnj_kN = (0.85 * jointGamma * Math.sqrt(fc) * Aj_mm2) / 1000;
  const jointShearDcr = phiVnj_kN > 1e-6 ? Vuj_kN / phiVnj_kN : 9.99;
  const passesJointShear = jointShearDcr <= 1.0;

  const minColDepth20db_mm = 20 * dbLong;
  const passesJointAnchorage = isInterior ? hc >= minColDepth20db_mm : hc >= Math.max(15 * dbLong, 300);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesScwb) {
    warningsFa.push(`ضابطه ستون قوی–تیر ضعیف نقض شد (ΣMnc/ΣMnb = ${scwbRatio.toFixed(2)} < 1.20)؛ خطر تشکیل مکانیسم طبقه نرم در ستون‌ها وجود دارد!`);
    warningsEn.push(`Strong-Column/Weak-Beam violated (ΣMnc/ΣMnb = ${scwbRatio.toFixed(2)} < 1.20); soft-story column hinging risk!`);
  }
  if (!passesJointShear) {
    warningsFa.push(`برش چشمه اتصال (Vuj = ${Vuj_kN.toFixed(0)} kN) از ظرفیت بتن محصورشده (φVnj = ${phiVnj_kN.toFixed(0)} kN) عبور کرده است؛ ابعاد ستون یا f'c را افزایش دهید.`);
    warningsEn.push(`Joint shear demand (Vuj = ${Vuj_kN.toFixed(0)} kN) exceeds capacity (φVnj = ${phiVnj_kN.toFixed(0)} kN); increase column size or f'c.`);
  }
  if (!passesJointAnchorage) {
    warningsFa.push(`عمق ستون (hc = ${hc} mm) کمتر از حداقل مهاری 20·db (${minColDepth20db_mm} mm) برای عبور میلگرد تیر از چشمه اتصال است؛ خطر لغزش پیوستگی!`);
    warningsEn.push(`Column depth (hc = ${hc} mm) is less than 20·db (${minColDepth20db_mm} mm) required to prevent bar slip through the joint.`);
  }
  if (AsBot < 0.5 * AsTop) {
    warningsFa.push('در تیر قاب خمشی ویژه (ACI 318 §18.6.3.2)، آرماتور مثبت بر ستون باید حداقل نصف آرماتور منفی (As,bot ≥ 0.5 As,top) باشد.');
    warningsEn.push('SMF beam positive reinforcement at column face must be at least 50% of negative steel (ACI 318 §18.6.3.2).');
  }

  return {
    MnbNeg_kNm,
    MnbPos_kNm,
    MprNeg_kNm,
    MprPos_kNm,
    Ve_sway_kN,
    Vgrav_kN,
    Ve_total_kN,
    beamHingeLen2h_mm,
    soBeam_max_mm,
    sumMnc_kNm,
    sumMnb_kNm,
    scwbRatio,
    passesScwb,
    loCol_mm,
    soCol_max_mm,
    Ash_over_sbc_req,
    manderFccRatio,
    manderEpsCu,
    jointGamma,
    T1_top_kN,
    T2_bot_kN,
    Vcol_joint_kN,
    Vuj_kN,
    Aj_mm2,
    phiVnj_kN,
    jointShearDcr,
    passesJointShear,
    minColDepth20db_mm,
    passesJointAnchorage,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 18B: Special Structural Wall, Boundary Elements, Coupling Beam & Tall RC
// Covers RC-10 & RC-16 (ACI 318-19 §18.10 & Tall Building Differential Shortening)
// ============================================================================

export interface RcShearWallTallLab18Input {
  lw_mm: number; // wall length
  tw_mm: number; // wall thickness
  hw_m: number; // total wall height (m)
  fc_MPa: number;
  fy_MPa: number;
  rhoT: number; // horizontal web ratio (e.g. 0.004)
  rhoL: number; // vertical web ratio (e.g. 0.003)
  Pu_kN: number;
  Vu_kN: number;
  Mu_kNm: number;
  c_neutral_mm: number; // compression depth c at Pu & Mn
  roofDriftRatio: number; // delta_u / h_w (e.g. 0.008)
  // Coupled wall coupling beam (optional / active)
  cbClearSpan_mm: number;
  cbDepth_mm: number;
  cbWidth_mm: number;
  cbVu_kN: number;
  // Tall RC differential shortening (RC-16)
  colServiceStress_MPa: number;
  wallServiceStress_MPa: number;
  creepCoeffPhi: number; // e.g. 1.8
}

export interface RcShearWallTallLab18Result {
  aspectRatio_hw_lw: number;
  wallClass: 'squat' | 'intermediate' | 'slender';
  alphaC: number;
  Acv_mm2: number;
  Vn_kN: number;
  VnMax_kN: number;
  phiVn_kN: number;
  shearDcr: number;
  passesWallShear: boolean;
  twoCurtainsRequired: boolean;
  passesMinWebSteel: boolean;
  // Boundary element triggers (Displacement §18.10.6.2 & Stress §18.10.6.3)
  effectiveDriftRatio: number;
  cLimit_mm: number;
  sbeRequiredByDisp: boolean;
  edgeCompStress_MPa: number;
  sbeStressThreshold_MPa: number;
  sbeRequiredByStress: boolean;
  sbeLength_mm: number;
  sbeHeight_mm: number;
  // Coupling beam (ACI 318-19 §18.10.7)
  cbAspectRatio: number;
  cbDiagonalMandatory: boolean;
  cbDiagAngle_deg: number;
  cbAvd_req_mm2: number;
  cbVnMax_kN: number;
  passesCouplingBeamCap: boolean;
  // Tall building differential axial shortening (RC-16)
  Ec_MPa: number;
  colTotalShortening_mm: number;
  wallTotalShortening_mm: number;
  diffShortening_mm: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcShearWallTallLab18(
  input: RcShearWallTallLab18Input
): RcShearWallTallLab18Result {
  const lw = Math.max(1200, input.lw_mm);
  const tw = Math.max(150, input.tw_mm);
  const hw_mm = Math.max(2500, input.hw_m * 1000);
  const fc = clamp(input.fc_MPa, 21, 80);
  const fy = clamp(input.fy_MPa, 300, 550);
  const rhoT = clamp(input.rhoT, 0.001, 0.025);
  const rhoL = clamp(input.rhoL, 0.001, 0.025);
  const Pu = Math.max(0, input.Pu_kN);
  const Vu = Math.max(0, input.Vu_kN);
  const Mu = Math.max(0, input.Mu_kNm);
  const c = clamp(input.c_neutral_mm, 50, lw * 0.9);
  const driftRaw = clamp(input.roofDriftRatio, 0.001, 0.04);

  const aspectRatio = hw_mm / lw;
  const wallClass: 'squat' | 'intermediate' | 'slender' =
    aspectRatio <= 1.5 ? 'squat' : aspectRatio < 2.0 ? 'intermediate' : 'slender';
  const alphaC =
    aspectRatio <= 1.5
      ? 0.25
      : aspectRatio >= 2.0
        ? 0.17
        : 0.25 - ((aspectRatio - 1.5) / 0.5) * (0.25 - 0.17);

  const Acv_mm2 = tw * lw;
  const sqrtFc = Math.sqrt(fc);
  const VnRaw_kN = (Acv_mm2 * (alphaC * sqrtFc + rhoT * fy)) / 1000;
  const VnMax_kN = (0.83 * Acv_mm2 * sqrtFc) / 1000;
  const Vn_kN = Math.min(VnRaw_kN, VnMax_kN);
  const phiVn_kN = 0.75 * Vn_kN;
  const shearDcr = phiVn_kN > 1e-6 ? Vu / phiVn_kN : 9.99;
  const passesWallShear = shearDcr <= 1.0 && Vu / 0.75 <= VnMax_kN;

  const twoCurtainsRequired = Vu > (0.17 * Acv_mm2 * sqrtFc) / 1000 || aspectRatio >= 2.0;
  const passesMinWebSteel = rhoT >= 0.0025 && rhoL >= 0.0025 && (aspectRatio > 2.0 || rhoL >= rhoT);

  // Special Boundary Element (SBE) Displacement Check (§18.10.6.2)
  const effectiveDriftRatio = Math.max(0.005, driftRaw);
  const cLimit_mm = lw / (600 * 1.5 * effectiveDriftRatio);
  const sbeRequiredByDisp = c >= cLimit_mm;

  // Stress-Based Trigger (§18.10.6.3): f_max = P/A + M*(lw/2)/I >= 0.20 f'c
  const Ig = (tw * Math.pow(lw, 3)) / 12;
  const edgeCompStress_MPa = (Pu * 1000) / Acv_mm2 + (Mu * 1e6 * (lw / 2)) / Ig;
  const sbeStressThreshold_MPa = 0.2 * fc;
  const sbeRequiredByStress = edgeCompStress_MPa >= sbeStressThreshold_MPa;

  const sbeLength_mm = Math.max(c - 0.1 * lw, c / 2);
  const sbeHeight_mm = Math.max(lw, Vu > 1e-3 ? (Mu * 1000) / (4 * Vu) : lw);

  // Coupling beam check (ACI 318-19 §18.10.7)
  const lnCb = Math.max(500, input.cbClearSpan_mm);
  const hCb = Math.max(300, input.cbDepth_mm);
  const bCb = Math.max(200, input.cbWidth_mm);
  const VuCb = Math.max(0, input.cbVu_kN);
  const AcwCb = bCb * hCb;
  const cbAspectRatio = lnCb / hCb;
  const cbVnMax_kN = (0.83 * sqrtFc * AcwCb) / 1000;
  const cbDiagThresh_kN = (0.33 * sqrtFc * AcwCb) / 1000;
  const cbDiagonalMandatory = cbAspectRatio < 2.0 && VuCb > cbDiagThresh_kN;
  const diagRise = Math.max(100, hCb - 140);
  const cbDiagAngle_rad = Math.atan(diagRise / lnCb);
  const cbDiagAngle_deg = (cbDiagAngle_rad * 180) / Math.PI;
  const cbAvd_req_mm2 =
    Math.sin(cbDiagAngle_rad) > 1e-4 ? (VuCb * 1000) / (0.85 * 2 * fy * Math.sin(cbDiagAngle_rad)) : 0;
  const passesCouplingBeamCap = VuCb / 0.85 <= cbVnMax_kN;

  // Tall RC Differential Axial Shortening (RC-16)
  const Ec = 4700 * sqrtFc;
  const phiCreep = clamp(input.creepCoeffPhi, 0.5, 3.5);
  const colStress = clamp(input.colServiceStress_MPa, 1, 28);
  const wallStress = clamp(input.wallServiceStress_MPa, 0.5, 25);
  const colTotalShortening_mm = ((colStress / Ec) * (1 + phiCreep)) * hw_mm;
  const wallTotalShortening_mm = ((wallStress / Ec) * (1 + phiCreep)) * hw_mm;
  const diffShortening_mm = Math.abs(colTotalShortening_mm - wallTotalShortening_mm);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesWallShear) {
    warningsFa.push(`برش تقاضای دیوار (${Vu.toFixed(0)} kN) از ظرفیت طراحی (${phiVn_kN.toFixed(0)} kN) بیشتر است؛ ضخامت tw یا نسبت آرماتور افقی ρt را افزایش دهید.`);
    warningsEn.push(`Wall shear demand (${Vu.toFixed(0)} kN) exceeds design capacity (${phiVn_kN.toFixed(0)} kN); increase tw or ρt.`);
  }
  if (sbeRequiredByDisp || sbeRequiredByStress) {
    warningsFa.push(`المان مرزی ویژه (SBE) به طول حداقل ${sbeLength_mm.toFixed(0)} mm و ارتفاع ${sbeHeight_mm.toFixed(0)} mm با خاموت بسته لرزه‌ای در دو لبه دیوار الزامی است.`);
    warningsEn.push(`Special Boundary Elements (SBE) mandatory over length ≥ ${sbeLength_mm.toFixed(0)} mm and height ≥ ${sbeHeight_mm.toFixed(0)} mm.`);
  }
  if (cbDiagonalMandatory) {
    warningsFa.push(`تیر پیوند کوتاه (ln/h = ${cbAspectRatio.toFixed(2)} < 2.0) با برش بالا نیازمند دو گروه میلگرد قطری ضربدری (Avd = ${cbAvd_req_mm2.toFixed(0)} mm² در هر قطر) است.`);
    warningsEn.push(`Deep coupling beam (ln/h = ${cbAspectRatio.toFixed(2)} < 2.0) requires diagonal X-braced steel (Avd = ${cbAvd_req_mm2.toFixed(0)} mm² per diagonal).`);
  }
  if (diffShortening_mm > 25) {
    warningsFa.push(`اختلاف کوتاه‌شدگی محوری ستون و هسته (${diffShortening_mm.toFixed(1)} mm) قابل‌توجه است؛ پیش‌ترازکاری طبقات و تحلیل مرحله‌ای (Construction Stage) لازم است.`);
    warningsEn.push(`Differential column-wall shortening (${diffShortening_mm.toFixed(1)} mm) is significant; apply floor presetting and construction-stage analysis.`);
  }

  return {
    aspectRatio_hw_lw: aspectRatio,
    wallClass,
    alphaC,
    Acv_mm2,
    Vn_kN,
    VnMax_kN,
    phiVn_kN,
    shearDcr,
    passesWallShear,
    twoCurtainsRequired,
    passesMinWebSteel,
    effectiveDriftRatio,
    cLimit_mm,
    sbeRequiredByDisp,
    edgeCompStress_MPa,
    sbeStressThreshold_MPa,
    sbeRequiredByStress,
    sbeLength_mm,
    sbeHeight_mm,
    cbAspectRatio,
    cbDiagonalMandatory,
    cbDiagAngle_deg,
    cbAvd_req_mm2,
    cbVnMax_kN,
    passesCouplingBeamCap,
    Ec_MPa: Ec,
    colTotalShortening_mm,
    wallTotalShortening_mm,
    diffShortening_mm,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 18C: Corbel / D-Region Strut-and-Tie (STM) & Precast Stripping/Handling
// Covers RC-12 & RC-17 (ACI 318-19 §16.5, Ch. 23 & PCI Handling)
// ============================================================================

export interface RcCorbelPrecastLab18Input {
  b_mm: number;
  h_mm: number;
  d_mm: number;
  av_mm: number; // shear span from column face to load
  Vu_kN: number;
  Nuc_kN: number; // horizontal factored tensile force (floored >= 0.2 Vu)
  fc_MPa: number;
  fy_MPa: number;
  muFriction: number; // 1.4 monolithic, 1.0 roughened precast, 0.6 smooth
  // Precast member stripping & lifting check (RC-17 / PCI)
  precastSpan_m: number;
  precastWeight_kNm: number;
  precastSb_1e6mm3: number; // section modulus S_b in 10^6 mm^3
  fci_stripping_MPa: number; // early concrete strength at stripping (e.g. 22 MPa)
  liftingDaf: number; // dynamic + mold suction multiplier (1.2 to 1.8)
  pickMode: 'optimal_0207L' | 'end_pick';
}

export interface RcCorbelPrecastLab18Result {
  av_over_d: number;
  isValidCorbel: boolean;
  NucDesign_kN: number;
  MuCorbel_kNm: number;
  VnCap_kN: number;
  phiVnCap_kN: number;
  passesCorbelShearCap: boolean;
  Avf_mm2: number;
  Af_mm2: number;
  An_mm2: number;
  AscMin_mm2: number;
  AscDesign_mm2: number;
  AhStirrups_mm2: number;
  stmStrutAngle_deg: number;
  passesStmAngle25: boolean;
  stmTieForce_kN: number;
  // Precast stripping & handling
  Mlift_kNm: number;
  liftTensileStress_MPa: number;
  frStripping_MPa: number;
  passesPrecastLiftUncracked: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcCorbelPrecastLab18(
  input: RcCorbelPrecastLab18Input
): RcCorbelPrecastLab18Result {
  const b = Math.max(200, input.b_mm);
  const h = Math.max(250, input.h_mm);
  const d = clamp(input.d_mm, 180, h - 35);
  const av = Math.max(50, input.av_mm);
  const Vu = Math.max(10, input.Vu_kN);
  const NucDesign_kN = Math.max(input.Nuc_kN, 0.2 * Vu);
  const fc = clamp(input.fc_MPa, 21, 70);
  const fy = clamp(input.fy_MPa, 300, 500);
  const mu = clamp(input.muFriction, 0.6, 1.4);
  const phi = 0.75;

  const av_over_d = av / d;
  const isValidCorbel = av_over_d <= 1.0;

  // ACI 318-19 §16.5.2.4 upper shear-friction cap (monolithic normal-weight concrete)
  const cap1 = 0.2 * fc * b * d;
  const cap2 = (3.3 + 0.08 * fc) * b * d;
  const cap3 = 11.0 * b * d;
  const VnCap_kN = (mu >= 1.35 ? Math.min(cap1, cap2, cap3) : Math.min(cap1, 5.5 * b * d)) / 1000;
  const phiVnCap_kN = phi * VnCap_kN;
  const passesCorbelShearCap = Vu <= phiVnCap_kN;

  // Shear-friction, flexure, and direct tension steel
  const Avf_mm2 = (Vu * 1000) / (phi * mu * fy);
  const MuCorbel_kNm = (Vu * av + NucDesign_kN * (h - d)) / 1000;
  const Rn = (MuCorbel_kNm * 1e6) / (phi * b * d * d);
  const disc = Math.max(0.05, 1 - (2 * Rn) / (0.85 * fc));
  const rhoF = ((0.85 * fc) / fy) * (1 - Math.sqrt(disc));
  const Af_mm2 = Math.max(0, rhoF * b * d);
  const An_mm2 = (NucDesign_kN * 1000) / (phi * fy);
  const AscMin_mm2 = 0.04 * (fc / fy) * b * d;
  const AscDesign_mm2 = Math.max(Af_mm2 + An_mm2, (2 / 3) * Avf_mm2 + An_mm2, AscMin_mm2);
  const AhStirrups_mm2 = 0.5 * Math.max(0, AscDesign_mm2 - An_mm2);

  // STM strut angle & tie tension estimate
  const jd = 0.85 * d;
  const stmStrutAngle_deg = (Math.atan(jd / av) * 180) / Math.PI;
  const passesStmAngle25 = stmStrutAngle_deg >= 25;
  const stmTieForce_kN = Vu * (av / jd) + NucDesign_kN;

  // Precast stripping & lifting stress check (optimal 0.207L 2-point pick => M = 0.0214 w L^2 vs end pick w L^2 / 8)
  const Lpre = Math.max(2.0, input.precastSpan_m);
  const wPre = Math.max(1.0, input.precastWeight_kNm);
  const Sb_mm3 = Math.max(1e6, input.precastSb_1e6mm3 * 1e6);
  const fci = clamp(input.fci_stripping_MPa, 14, 60);
  const daf = clamp(input.liftingDaf, 1.0, 2.2);
  const momentCoeff = input.pickMode === 'optimal_0207L' ? 0.0214 : 0.125;
  const Mlift_kNm = momentCoeff * (wPre * daf) * Lpre * Lpre;
  const liftTensileStress_MPa = (Mlift_kNm * 1e6) / Sb_mm3;
  const frStripping_MPa = 0.62 * Math.sqrt(fci);
  const passesPrecastLiftUncracked = liftTensileStress_MPa <= frStripping_MPa;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!isValidCorbel) {
    warningsFa.push(`نسبت av/d = ${av_over_d.toFixed(2)} > 1.0 است؛ این عضو خارج از محدوده کنسول کوتاه ACI §16.5 است و باید با مدل کامل دستک–مهار (Ch. 23) یا تیر طره‌ای طراحی شود.`);
    warningsEn.push(`av/d = ${av_over_d.toFixed(2)} > 1.0 exceeds ACI §16.5 corbel limit; design via full Ch. 23 STM or cantilever beam.`);
  }
  if (!passesCorbelShearCap) {
    warningsFa.push(`برش کنسول (${Vu.toFixed(0)} kN) از سقف برش اصطکاکی (${phiVnCap_kN.toFixed(0)} kN) بیشتر است؛ عمق d یا عرض b را افزایش دهید.`);
    warningsEn.push(`Corbel shear (${Vu.toFixed(0)} kN) exceeds shear-friction cap (${phiVnCap_kN.toFixed(0)} kN); increase d or b.`);
  }
  if (!passesPrecastLiftUncracked) {
    warningsFa.push(`تنش کششی هنگام قالب‌برداری و بلندکردن قطعه پیش‌ساخته (${liftTensileStress_MPa.toFixed(2)} MPa) از مدول گسیختگی بتن جوان (${frStripping_MPa.toFixed(2)} MPa) بیشتر شد؛ از قلاب‌های بهینه 0.207L یا f'ci بالاتر استفاده کنید.`);
    warningsEn.push(`Precast stripping tensile stress (${liftTensileStress_MPa.toFixed(2)} MPa) exceeds early fr (${frStripping_MPa.toFixed(2)} MPa); move pick points to 0.207L or raise f'ci.`);
  }

  return {
    av_over_d,
    isValidCorbel,
    NucDesign_kN,
    MuCorbel_kNm,
    VnCap_kN,
    phiVnCap_kN,
    passesCorbelShearCap,
    Avf_mm2,
    Af_mm2,
    An_mm2,
    AscMin_mm2,
    AscDesign_mm2,
    AhStirrups_mm2,
    stmStrutAngle_deg,
    passesStmAngle25,
    stmTieForce_kN,
    Mlift_kNm,
    liftTensileStress_MPa,
    frStripping_MPa,
    passesPrecastLiftUncracked,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 19: Prestressed / Post-Tensioned Concrete & Concrete Bridges (RC-18, RC-19)
// Transfer/Service Fiber Stresses, Itemized Losses, Load Balancing & Ultimate Mn
// ============================================================================

export type PrestressMethod = 'pretensioned' | 'post_tensioned';

export interface RcPrestressBridgeLab19Input {
  method: PrestressMethod;
  spanL_m: number;
  Ac_mm2: number;
  Ig_1e9mm4: number; // moment of inertia in 10^9 mm^4
  yt_mm: number;
  yb_mm: number;
  bTopFlange_mm: number; // compression flange width for ultimate flexural check
  Pi_kN: number; // initial prestressing force immediately before transfer (jacking/transfer baseline)
  Aps_mm2: number; // total prestressing strand area
  fpu_MPa: number; // typically 1860 MPa
  epMid_mm: number; // downward eccentricity at midspan (mm)
  epEnd_mm: number; // eccentricity at support (mm)
  fci_MPa: number; // concrete strength at transfer
  fc_MPa: number; // 28-day concrete strength
  MD_self_kNm: number; // unfactored self-weight moment at midspan
  M_SDL_kNm: number; // unfactored superimposed dead + live service moment at midspan
  muFriction?: number; // post-tensioned curvature friction (default 0.20)
  kWobble_per_m?: number; // wobble coeff per meter (default 0.0015)
}

export interface RcPrestressBridgeLab19Result {
  kt_mm: number; // upper kern point
  kb_mm: number; // lower kern point
  // Itemized losses (MPa & %)
  fpi_MPa: number;
  lossElastic_MPa: number;
  lossFriction_MPa: number;
  lossCreep_MPa: number;
  lossShrinkage_MPa: number;
  lossRelaxation_MPa: number;
  totalLoss_MPa: number;
  totalLoss_pct: number;
  Pe_kN: number;
  // Transfer stage stresses (MPa, + tension / - compression)
  sigmaTopTransfer_MPa: number;
  sigmaBotTransfer_MPa: number;
  allowCompTransfer_MPa: number; // -0.60 f'ci
  allowTensTransfer_MPa: number; // +0.25 sqrt(f'ci) midspan
  passesTransfer: boolean;
  // Full service stage stresses (MPa, + tension / - compression)
  sigmaTopService_MPa: number;
  sigmaBotService_MPa: number;
  allowCompService_MPa: number; // -0.60 f'c
  allowTensClassU_MPa: number; // +0.62 sqrt(f'c)
  allowTensClassT_MPa: number; // +1.00 sqrt(f'c)
  serviceClass: 'Class_U_Uncracked' | 'Class_T_Transition' | 'Class_C_Cracked';
  passesServiceComp: boolean;
  passesServiceClassU: boolean;
  // Parabolic load balancing
  drapeSag_mm: number;
  wBalanced_kNm: number;
  wSelfEquiv_kNm: number;
  balancedDeadPct: number;
  // Ultimate flexural check (ACI 318-19 §20.3.2.3.1 bonded tendon approx)
  dp_mm: number;
  fps_MPa: number;
  phiMn_kNm: number;
  Mu_factored_kNm: number;
  ultimateDcr: number;
  passesUltimate: boolean;
  // Bridge span system recommendation (RC-19)
  bridgeSystemFa: string;
  bridgeSystemEn: string;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcPrestressBridgeLab19(
  input: RcPrestressBridgeLab19Input
): RcPrestressBridgeLab19Result {
  const L = Math.max(4.0, input.spanL_m);
  const Ac = Math.max(40_000, input.Ac_mm2);
  const Ig = Math.max(0.2, input.Ig_1e9mm4) * 1e9;
  const yt = Math.max(100, input.yt_mm);
  const yb = Math.max(100, input.yb_mm);
  const bTop = Math.max(250, input.bTopFlange_mm);
  const Pi = Math.max(100, input.Pi_kN);
  const Aps = Math.max(100, input.Aps_mm2);
  const fpu = clamp(input.fpu_MPa, 1600, 2000);
  const epMid = clamp(input.epMid_mm, 0, yb - 45);
  const epEnd = clamp(input.epEnd_mm, -yt * 0.3, yb - 45);
  const fci = clamp(input.fci_MPa, 22, 65);
  const fc = clamp(input.fc_MPa, fci, 85);
  const MD = Math.max(0, input.MD_self_kNm);
  const M_SDL = Math.max(0, input.M_SDL_kNm);

  const kt_mm = Ig / (Ac * yb);
  const kb_mm = Ig / (Ac * yt);

  const Eci = 4700 * Math.sqrt(fci);
  const Ec = 4700 * Math.sqrt(fc);
  const Eps = 195_000;

  // Initial tendon stress
  const fpi_MPa = (Pi * 1000) / Aps;
  const drapeSag_mm = Math.max(0, epMid - epEnd);

  // Concrete compressive stress at tendon cgs due to Pi + MD (positive in compression for loss formula)
  const fcgp_MPa = Math.max(
    0,
    (Pi * 1000) / Ac +
      (Pi * 1000 * epMid * epMid) / Ig -
      (MD * 1e6 * epMid) / Ig
  );

  // Itemized educational losses (PCI / AASHTO simplified physical equations)
  const lossElastic_MPa =
    input.method === 'pretensioned'
      ? (Eps / Eci) * fcgp_MPa
      : 0.5 * (Eps / Eci) * fcgp_MPa;

  let lossFriction_MPa = 0;
  if (input.method === 'post_tensioned') {
    const muP = clamp(input.muFriction ?? 0.2, 0.05, 0.35);
    const kWob = clamp(input.kWobble_per_m ?? 0.0015, 0.0002, 0.006);
    // Half-span parabolic angular change alpha = 4 * drape / L
    const alphaRad = (4 * (drapeSag_mm / 1000)) / L;
    const xHalf = L / 2;
    lossFriction_MPa = fpi_MPa * (1 - Math.exp(-(muP * alphaRad + kWob * xHalf)));
  }

  // Concrete stress change at cgs due to superimposed dead load (~50% of M_SDL)
  const fcds_MPa = (0.5 * M_SDL * 1e6 * epMid) / Ig;
  const lossCreep_MPa = Math.max(15, 1.6 * (Eps / Ec) * Math.max(0, fcgp_MPa - fcds_MPa));
  const lossShrinkage_MPa = input.method === 'pretensioned' ? 68 : 52; // typical RH=60% educational value
  const lossRelaxation_MPa = clamp(0.025 * (fpi_MPa - lossElastic_MPa - lossFriction_MPa), 12, 45);

  const totalLoss_MPa = clamp(
    lossElastic_MPa + lossFriction_MPa + lossCreep_MPa + lossShrinkage_MPa + lossRelaxation_MPa,
    0,
    0.45 * fpi_MPa
  );
  const totalLoss_pct = (totalLoss_MPa / Math.max(1, fpi_MPa)) * 100;

  // Immediate transfer force (after elastic & friction losses) and effective long-term force Pe
  const Ptransfer_kN = Pi * Math.max(0.65, 1 - (lossElastic_MPa + lossFriction_MPa) / Math.max(1, fpi_MPa));
  const Pe_kN = Pi * (1 - totalLoss_pct / 100);

  // Fiber stresses (+ tension, - compression) at Transfer (Ptransfer + MD)
  const sigmaTopTransfer_MPa =
    -(Ptransfer_kN * 1000) / Ac +
    (Ptransfer_kN * 1000 * epMid * yt) / Ig -
    (MD * 1e6 * yt) / Ig;
  const sigmaBotTransfer_MPa =
    -(Ptransfer_kN * 1000) / Ac -
    (Ptransfer_kN * 1000 * epMid * yb) / Ig +
    (MD * 1e6 * yb) / Ig;

  const allowCompTransfer_MPa = -0.6 * fci;
  const allowTensTransfer_MPa = 0.25 * Math.sqrt(fci);
  const passesTransfer =
    sigmaTopTransfer_MPa <= allowTensTransfer_MPa &&
    sigmaTopTransfer_MPa >= allowCompTransfer_MPa &&
    sigmaBotTransfer_MPa <= allowTensTransfer_MPa &&
    sigmaBotTransfer_MPa >= allowCompTransfer_MPa;

  // Fiber stresses at Full Service (Pe + MD + M_SDL)
  const Mtot = MD + M_SDL;
  const sigmaTopService_MPa =
    -(Pe_kN * 1000) / Ac +
    (Pe_kN * 1000 * epMid * yt) / Ig -
    (Mtot * 1e6 * yt) / Ig;
  const sigmaBotService_MPa =
    -(Pe_kN * 1000) / Ac -
    (Pe_kN * 1000 * epMid * yb) / Ig +
    (Mtot * 1e6 * yb) / Ig;

  const allowCompService_MPa = -0.6 * fc;
  const allowTensClassU_MPa = 0.62 * Math.sqrt(fc);
  const allowTensClassT_MPa = 1.0 * Math.sqrt(fc);
  const serviceClass: 'Class_U_Uncracked' | 'Class_T_Transition' | 'Class_C_Cracked' =
    sigmaBotService_MPa <= allowTensClassU_MPa
      ? 'Class_U_Uncracked'
      : sigmaBotService_MPa <= allowTensClassT_MPa
        ? 'Class_T_Transition'
        : 'Class_C_Cracked';

  const passesServiceComp =
    sigmaTopService_MPa >= allowCompService_MPa && sigmaBotService_MPa >= allowCompService_MPa;
  const passesServiceClassU = serviceClass === 'Class_U_Uncracked';

  // Parabolic Load Balancing: w_bal = 8 * Pe * drape / L^2
  const wBalanced_kNm = (8 * Pe_kN * (drapeSag_mm / 1000)) / (L * L);
  const wSelfEquiv_kNm = (8 * MD) / (L * L);
  const balancedDeadPct = wSelfEquiv_kNm > 1e-4 ? (wBalanced_kNm / wSelfEquiv_kNm) * 100 : 0;

  // Ultimate Flexural Capacity (ACI 318-19 Table 20.3.2.3.1 bonded low-relaxation gamma_p = 0.28)
  const dp_mm = yt + epMid;
  const beta1 = computeAciBeta1(fc);
  const rhoP = Aps / (bTop * dp_mm);
  const fps_MPa = clamp(fpu * (1 - (0.28 / beta1) * ((rhoP * fpu) / fc)), 0.7 * fpu, 0.98 * fpu);
  const aUlt = Math.min((Aps * fps_MPa) / (0.85 * fc * bTop), 0.7 * dp_mm);
  const Mn_kNm = (Aps * fps_MPa * (dp_mm - aUlt / 2)) / 1e6;
  const phiMn_kNm = 0.9 * Mn_kNm;
  const Mu_factored_kNm = 1.2 * MD + 1.6 * M_SDL;
  const ultimateDcr = phiMn_kNm > 1e-6 ? Mu_factored_kNm / phiMn_kNm : 9.99;
  const passesUltimate = ultimateDcr <= 1.0;

  // Bridge girder system selector (RC-19)
  let bridgeSystemFa = 'دال بتنی یکپارچه یا تیر T درجا (مناسب دهانه‌های زیر ۱۵ متر)';
  let bridgeSystemEn = 'Cast-in-place RC Slab or T-Beam Bridge (< 15 m span)';
  if (L >= 15 && L < 40) {
    bridgeSystemFa = 'پل تیر پیش‌ساخته پیش‌تنیده I-Girder (AASHTO) با دال عرشه مرکب (۱۵ تا ۴۰ متر)';
    bridgeSystemEn = 'Precast Prestressed AASHTO I-Girder with Composite Deck (15–40 m span)';
  } else if (L >= 40 && L <= 75) {
    bridgeSystemFa = 'پل عرشه جعبه‌ای پس‌کشیده (Post-Tensioned Box Girder — ۴۰ تا ۷۵ متر)';
    bridgeSystemEn = 'Post-Tensioned Concrete Box Girder Bridge (40–75 m span)';
  } else if (L > 75) {
    bridgeSystemFa = 'پل جعبه‌ای طره‌ای متعادل (Balanced Cantilever) یا کابلی بتنی (> ۷۵ متر)';
    bridgeSystemEn = 'Segmental Balanced-Cantilever or Cable-Stayed Concrete Bridge (> 75 m span)';
  }

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesTransfer) {
    warningsFa.push('تنش تارهای مقطع در مرحله انتقال پیش‌تنیدگی (Pi + MD) از حد مجاز ACI 318 عبور کرد؛ خروج از مرکزیت ep را کاهش دهید یا کابل را خم (Drape) کنید.');
    warningsEn.push('Transfer fiber stresses exceed ACI 318 Table 24.5.3 limits; reduce eccentricity ep or drape tendons.');
  }
  if (!passesServiceComp) {
    warningsFa.push(`تنش فشاری بهره‌برداری (${sigmaTopService_MPa.toFixed(1)} MPa) از سقف مجاز ${allowCompService_MPa.toFixed(1)} MPa عبور کرد.`);
    warningsEn.push(`Service compression (${sigmaTopService_MPa.toFixed(1)} MPa) exceeds ${allowCompService_MPa.toFixed(1)} MPa limit.`);
  }
  if (serviceClass === 'Class_C_Cracked') {
    warningsFa.push(`تار پایین در بهره‌برداری وارد رده C (ترک‌خورده: ${sigmaBotService_MPa.toFixed(2)} MPa) شد؛ کنترل دقیق عرض ترک و آرماتور غیرپیش‌تنیده الزامی است.`);
    warningsEn.push(`Bottom fiber enters Class C Cracked service (${sigmaBotService_MPa.toFixed(2)} MPa); check cracked section and bonded mild steel.`);
  }
  if (!passesUltimate) {
    warningsFa.push(`مقاومت خمشی نهایی طراحی (φMn = ${phiMn_kNm.toFixed(0)} kN·m) کمتر از لنگر ضریب‌دار (Mu = ${Mu_factored_kNm.toFixed(0)} kN·m) است.`);
    warningsEn.push(`Ultimate design strength (φMn = ${phiMn_kNm.toFixed(0)} kN·m) is below factored Mu (${Mu_factored_kNm.toFixed(0)} kN·m).`);
  }

  return {
    kt_mm,
    kb_mm,
    fpi_MPa,
    lossElastic_MPa,
    lossFriction_MPa,
    lossCreep_MPa,
    lossShrinkage_MPa,
    lossRelaxation_MPa,
    totalLoss_MPa,
    totalLoss_pct,
    Pe_kN,
    sigmaTopTransfer_MPa,
    sigmaBotTransfer_MPa,
    allowCompTransfer_MPa,
    allowTensTransfer_MPa,
    passesTransfer,
    sigmaTopService_MPa,
    sigmaBotService_MPa,
    allowCompService_MPa,
    allowTensClassU_MPa,
    allowTensClassT_MPa,
    serviceClass,
    passesServiceComp,
    passesServiceClassU,
    drapeSag_mm,
    wBalanced_kNm,
    wSelfEquiv_kNm,
    balancedDeadPct,
    dp_mm,
    fps_MPa,
    phiMn_kNm,
    Mu_factored_kNm,
    ultimateDcr,
    passesUltimate,
    bridgeSystemFa,
    bridgeSystemEn,
    warningsFa,
    warningsEn,
  };
}
