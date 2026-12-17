/**
 * Pure TypeScript SI Analytical Engines for Concrete Faculty (fac05) — Track B Phase 8
 * Covers Virtual Labs 11–17 (RC-01..RC-09, RC-11, RC-13):
 *   - Lab 11 (`rc_lab_flexure`): Rectangular, Flanged T-Beam & Doubly Reinforced Flexure + Transformed Section & phi(eps_t)
 *   - Lab 12 (`rc_lab_shear_torsion`): Beam Shear, Stirrups, Equilibrium/Compatibility Torsion & Combined Interaction
 *   - Lab 13 (`rc_lab_column_pm`): Full 2D Column P-M Interaction Envelope, Slenderness Magnifier & Bresler Biaxial
 *   - Lab 14 (`rc_lab_slab_punching`): One/Two-Way Slab DDM & Flat-Plate Punching Shear + Unbalanced Moment (gamma_v M_u)
 *   - Lab 15 (`rc_lab_anchorage`): Development Length (l_d), Compression (l_dc), Standard Hook (l_dh), Lap Splice & RC-13 Detailing
 *   - Lab 16 (`rc_lab_serviceability`): Exact Branson vs. Bischoff (ACI 318-19) I_e, Long-Term Deflection (lambda_Delta) & Crack Spacing
 *   - Lab 17 (`rc_lab_footing`): Isolated RC Footing Bearing, One-Way Shear, Punching Shear, Flexure, Bearing Transfer & Dowels
 *
 * Educational & Code Basis: ACI 318-19 & Iran National Building Code Part 9 (INBR-9 / مبحث نهم).
 * Zero React/DOM dependencies; pure deterministic SI math (mm, MPa, kN, kN·m, kPa).
 */

const E_STEEL_MPA = 200_000;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** ACI 318-19 Table 22.2.2.4.3 Whitney stress-block factor beta_1 */
export function computeAciBeta1(fc_MPa: number): number {
  if (fc_MPa <= 28) return 0.85;
  return clamp(0.85 - (0.05 * (fc_MPa - 28)) / 7, 0.65, 0.85);
}

/** ACI 318-19 Table 21.2.2 strength reduction factor phi for flexure/axial (tied or spiral) */
export function computeAciPhi(
  eps_t: number,
  fy_MPa: number,
  transverseType: 'tied' | 'spiral' = 'tied'
): { phi: number; zone: 'tension_controlled' | 'transition' | 'compression_controlled'; eps_ty: number } {
  const eps_ty = fy_MPa / E_STEEL_MPA;
  const phiComp = transverseType === 'spiral' ? 0.75 : 0.65;
  if (eps_t >= eps_ty + 0.003) {
    return { phi: 0.9, zone: 'tension_controlled', eps_ty };
  }
  if (eps_t <= eps_ty) {
    return { phi: phiComp, zone: 'compression_controlled', eps_ty };
  }
  const phi = phiComp + ((0.9 - phiComp) * (eps_t - eps_ty)) / 0.003;
  return { phi, zone: 'transition', eps_ty };
}

// ============================================================================
// LAB 11: RC Beam Flexure — Rectangular, T-Beam & Doubly Reinforced (RC-01..RC-03)
// ============================================================================

export type RcBeamSectionType = 'rectangular' | 't_beam' | 'doubly_reinforced';

export interface RcBeamFlexureLab11Input {
  sectionType: RcBeamSectionType;
  bw_mm: number;
  bf_mm: number; // used when sectionType === 't_beam'
  hf_mm: number; // used when sectionType === 't_beam'
  h_mm: number;
  d_mm: number;
  dPrime_mm: number; // used when sectionType === 'doubly_reinforced'
  As_mm2: number;
  AsPrime_mm2: number; // used when sectionType === 'doubly_reinforced'
  fc_MPa: number;
  fy_MPa: number;
  Mu_kNm: number;
  lambdaConc?: number;
}

export interface RcBeamFlexureLab11Result {
  sectionType: RcBeamSectionType;
  Ec_MPa: number;
  fr_MPa: number;
  modularRatio_n: number;
  Ig_mm4: number;
  yt_mm: number;
  Mcr_kNm: number;
  kd_cracked_mm: number;
  Icr_mm4: number;
  beta1: number;
  c_mm: number;
  a_mm: number;
  tBeamNeutralAxisInWeb: boolean;
  eps_t: number;
  eps_sPrime: number;
  fs_MPa: number;
  fsPrime_MPa: number;
  compressionSteelYields: boolean;
  tensionSteelYields: boolean;
  phi: number;
  strainZone: 'tension_controlled' | 'transition' | 'compression_controlled';
  Mn_kNm: number;
  phiMn_kNm: number;
  dcr: number;
  rho: number;
  rhoMin: number;
  passesStrength: boolean;
  passesRhoMin: boolean;
  passesDuctility: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcBeamFlexureLab11(input: RcBeamFlexureLab11Input): RcBeamFlexureLab11Result {
  const bw = Math.max(150, input.bw_mm);
  const bf = input.sectionType === 't_beam' ? Math.max(bw, input.bf_mm) : bw;
  const hf = input.sectionType === 't_beam' ? clamp(input.hf_mm, 50, input.h_mm * 0.6) : 0;
  const h = Math.max(200, input.h_mm);
  const d = clamp(input.d_mm, 120, h - 25);
  const dPrime = clamp(input.dPrime_mm, 30, d * 0.45);
  const As = Math.max(50, input.As_mm2);
  const AsPrime = input.sectionType === 'doubly_reinforced' ? Math.max(0, input.AsPrime_mm2) : 0;
  const fc = clamp(input.fc_MPa, 18, 90);
  const fy = clamp(input.fy_MPa, 240, 600);
  const Mu = Math.max(0, input.Mu_kNm);
  const lam = clamp(input.lambdaConc ?? 1.0, 0.75, 1.0);

  const Ec = 4700 * Math.sqrt(fc);
  const fr = 0.62 * lam * Math.sqrt(fc);
  const n = E_STEEL_MPA / Ec;

  // Gross section centroid (from top) & Ig
  let Ag = bw * h;
  let yTop = h / 2;
  let Ig = (bw * Math.pow(h, 3)) / 12;
  if (input.sectionType === 't_beam' && bf > bw) {
    const Aflange = (bf - bw) * hf;
    const Aweb = bw * h;
    Ag = Aflange + Aweb;
    yTop = (Aflange * (hf / 2) + Aweb * (h / 2)) / Ag;
    const Iflange = ((bf - bw) * Math.pow(hf, 3)) / 12 + Aflange * Math.pow(yTop - hf / 2, 2);
    const Iweb = (bw * Math.pow(h, 3)) / 12 + Aweb * Math.pow(h / 2 - yTop, 2);
    Ig = Iflange + Iweb;
  }
  const yt = h - yTop;
  const Mcr_kNm = (fr * Ig) / (yt * 1e6);

  // Cracked elastic transformed neutral axis kd via bisection (handles rect, T-beam, and doubly-reinforced)
  const crackedMomentOfArea = (kd: number): number => {
    let compMoment = 0;
    if (input.sectionType === 't_beam' && bf > bw) {
      if (kd <= hf) {
        compMoment = 0.5 * bf * kd * kd;
      } else {
        compMoment = (bf - bw) * hf * (kd - hf / 2) + 0.5 * bw * kd * kd;
      }
    } else {
      compMoment = 0.5 * bw * kd * kd;
    }
    const compSteel = AsPrime > 0 ? (n - 1) * AsPrime * (kd - dPrime) : 0;
    const tensSteel = n * As * (d - kd);
    return compMoment + compSteel - tensSteel;
  };

  let loKd = 1;
  let hiKd = d;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (loKd + hiKd);
    if (crackedMomentOfArea(mid) > 0) hiKd = mid;
    else loKd = mid;
  }
  const kd = 0.5 * (loKd + hiKd);

  let Icr = 0;
  if (input.sectionType === 't_beam' && bf > bw) {
    if (kd <= hf) {
      Icr = (bf * Math.pow(kd, 3)) / 3;
    } else {
      const Ifl = ((bf - bw) * Math.pow(hf, 3)) / 12 + (bf - bw) * hf * Math.pow(kd - hf / 2, 2);
      const Iwb = (bw * Math.pow(kd, 3)) / 3;
      Icr = Ifl + Iwb;
    }
  } else {
    Icr = (bw * Math.pow(kd, 3)) / 3;
  }
  if (AsPrime > 0) {
    Icr += (n - 1) * AsPrime * Math.pow(kd - dPrime, 2);
  }
  Icr += n * As * Math.pow(d - kd, 2);

  // Ultimate strength (ACI 318-19 strain compatibility + Whitney stress block) via exact bisection on c
  const beta1 = computeAciBeta1(fc);
  const epsCu = 0.003;

  const evalSectionAtC = (c: number) => {
    const a = Math.min(beta1 * c, h);
    const epsT = epsCu * ((d - c) / c);
    const fs = clamp(epsT * E_STEEL_MPA, -fy, fy);
    const epsSPrime = epsCu * ((c - dPrime) / c);
    const fsPrime = clamp(epsSPrime * E_STEEL_MPA, -fy, fy);

    let Cc_flange = 0;
    let Cc_web = 0;
    let tInWeb = false;
    if (input.sectionType === 't_beam' && bf > bw) {
      if (a <= hf) {
        Cc_flange = 0.85 * fc * bf * a;
        Cc_web = 0;
        tInWeb = false;
      } else {
        Cc_flange = 0.85 * fc * (bf - bw) * hf;
        Cc_web = 0.85 * fc * bw * a;
        tInWeb = true;
      }
    } else {
      Cc_web = 0.85 * fc * bw * a;
    }

    // Deduct displaced concrete if compression steel sits inside Whitney block
    const displacedConcrete = AsPrime > 0 && dPrime < a ? 0.85 * fc : 0;
    const CsPrime = AsPrime * (fsPrime - displacedConcrete);
    const Ts = As * fs;
    const netAxial = Cc_flange + Cc_web + CsPrime - Ts;

    // Nominal moment about tension steel centroid (N·mm -> kN·m)
    let Mn_Nmm = 0;
    if (input.sectionType === 't_beam' && bf > bw) {
      if (!tInWeb) {
        Mn_Nmm = Cc_flange * (d - a / 2);
      } else {
        Mn_Nmm = Cc_flange * (d - hf / 2) + Cc_web * (d - a / 2);
      }
    } else {
      Mn_Nmm = Cc_web * (d - a / 2) + CsPrime * (d - dPrime);
    }

    return {
      a,
      epsT,
      epsSPrime,
      fs,
      fsPrime,
      tInWeb,
      netAxial,
      Mn_kNm: Mn_Nmm / 1e6,
    };
  };

  let loC = 0.5;
  let hiC = d * 0.99;
  for (let i = 0; i < 70; i++) {
    const mid = 0.5 * (loC + hiC);
    if (evalSectionAtC(mid).netAxial > 0) hiC = mid;
    else loC = mid;
  }
  const c = 0.5 * (loC + hiC);
  const sol = evalSectionAtC(c);

  const phiInfo = computeAciPhi(sol.epsT, fy, 'tied');
  const phiMn_kNm = phiInfo.phi * sol.Mn_kNm;
  const dcr = phiMn_kNm > 1e-6 ? Mu / phiMn_kNm : 99;
  const rho = As / (bw * d);
  const rhoMin = Math.max((0.25 * Math.sqrt(fc)) / fy, 1.4 / fy);

  const epsY = fy / E_STEEL_MPA;
  const compressionSteelYields = AsPrime > 0 && sol.epsSPrime >= epsY - 1e-6;
  const tensionSteelYields = sol.epsT >= epsY - 1e-6;
  const passesStrength = phiMn_kNm >= Mu;
  const passesRhoMin = rho >= rhoMin;
  const passesDuctility = sol.epsT >= epsY + 0.003;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesRhoMin) {
    warningsFa.push(`نسبت آرماتور کششی (${(rho * 100).toFixed(2)}٪) کمتر از حداقل آیین‌نامه (${(rhoMin * 100).toFixed(2)}٪) است؛ خطر شکست ترد پس از ترک‌خوردگی وجود دارد.`);
    warningsEn.push(`Tension steel ratio (${(rho * 100).toFixed(2)}%) is below ACI minimum (${(rhoMin * 100).toFixed(2)}%); brittle cracking risk.`);
  }
  if (!passesDuctility) {
    warningsFa.push(`کرنش خالص کششی (${sol.epsT.toFixed(4)}) کمتر از آستانه کشش‌کنترل (${(epsY + 0.003).toFixed(4)}) است؛ ضریب کاهش مقاومت به φ = ${phiInfo.phi.toFixed(3)} افت کرد (در تیرهای ACI 318-19 باید εt ≥ εty + 0.003 باشد).`);
    warningsEn.push(`Net tensile strain (${sol.epsT.toFixed(4)}) is below tension-controlled limit (${(epsY + 0.003).toFixed(4)}); φ drops to ${phiInfo.phi.toFixed(3)}.`);
  }
  if (!passesStrength) {
    warningsFa.push(`ظرفیت طراحی φMn (${phiMn_kNm.toFixed(1)} kN·m) کمتر از لنگر ضریب‌دار Mu (${Mu.toFixed(1)} kN·m) است؛ عمق مؤثر یا آرماتور را افزایش دهید.`);
    warningsEn.push(`Design capacity φMn (${phiMn_kNm.toFixed(1)} kN·m) is below factored Mu (${Mu.toFixed(1)} kN·m); increase depth or steel area.`);
  }
  if (input.sectionType === 'doubly_reinforced' && AsPrime > 0 && !compressionSteelYields) {
    warningsFa.push(`آرماتور فشاری تسلیم نشده است (f's = ${sol.fsPrime.toFixed(1)} MPa < fy)؛ حلگر با سازگاری کرنش دقیق تنش واقعی را لحاظ کرده است.`);
    warningsEn.push(`Compression steel did not yield (f's = ${sol.fsPrime.toFixed(1)} MPa < fy); exact strain compatibility applied.`);
  }

  return {
    sectionType: input.sectionType,
    Ec_MPa: Ec,
    fr_MPa: fr,
    modularRatio_n: n,
    Ig_mm4: Ig,
    yt_mm: yt,
    Mcr_kNm,
    kd_cracked_mm: kd,
    Icr_mm4: Icr,
    beta1,
    c_mm: c,
    a_mm: sol.a,
    tBeamNeutralAxisInWeb: sol.tInWeb,
    eps_t: sol.epsT,
    eps_sPrime: sol.epsSPrime,
    fs_MPa: sol.fs,
    fsPrime_MPa: sol.fsPrime,
    compressionSteelYields,
    tensionSteelYields,
    phi: phiInfo.phi,
    strainZone: phiInfo.zone,
    Mn_kNm: sol.Mn_kNm,
    phiMn_kNm,
    dcr,
    rho,
    rhoMin,
    passesStrength,
    passesRhoMin,
    passesDuctility,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 12: RC Shear, Stirrups & Combined Torsion Space Truss (RC-04)
// ============================================================================

export type TorsionBehaviorType = 'equilibrium' | 'compatibility';

export interface RcShearTorsionLab12Input {
  bw_mm: number;
  h_mm: number;
  d_mm: number;
  clearCoverToStirrupCenter_mm: number;
  fc_MPa: number;
  fyt_MPa: number;
  fyl_MPa: number;
  Vu_kN: number;
  Tu_kNm: number;
  torsionType: TorsionBehaviorType;
  stirrupBarDia_mm: number;
  stirrupLegs: number;
  lambdaConc?: number;
}

export interface RcShearTorsionLab12Result {
  Vc_kN: number;
  phiVc_kN: number;
  Vs_req_kN: number;
  Vs_max_kN: number;
  Acp_mm2: number;
  pcp_mm: number;
  Aoh_mm2: number;
  ph_mm: number;
  Ao_mm2: number;
  Tth_kNm: number;
  phiTth_kNm: number;
  Tcr_kNm: number;
  phiTcr_kNm: number;
  designTu_kNm: number;
  torsionRequired: boolean;
  compatibilityReduced: boolean;
  combinedStressLHS_MPa: number;
  combinedStressRHS_MPa: number;
  passesCrossSectionCrushing: boolean;
  Av_over_s_mm2_per_mm: number;
  At_over_s_mm2_per_mm: number;
  AvPlus2At_over_s_mm2_per_mm: number;
  minTransverse_over_s_mm2_per_mm: number;
  s_req_mm: number;
  s_max_mm: number;
  s_design_mm: number;
  Al_req_mm2: number;
  Al_min_mm2: number;
  Al_design_mm2: number;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcShearTorsionLab12(input: RcShearTorsionLab12Input): RcShearTorsionLab12Result {
  const bw = Math.max(200, input.bw_mm);
  const h = Math.max(250, input.h_mm);
  const d = clamp(input.d_mm, 150, h - 30);
  const cOh = clamp(input.clearCoverToStirrupCenter_mm, 25, Math.min(bw, h) * 0.3);
  const fc = clamp(input.fc_MPa, 18, 80);
  const fyt = clamp(input.fyt_MPa, 240, 550);
  const fyl = clamp(input.fyl_MPa, 240, 550);
  const Vu = Math.max(0, input.Vu_kN);
  const Tu = Math.max(0, input.Tu_kNm);
  const lam = clamp(input.lambdaConc ?? 1.0, 0.75, 1.0);
  const phi = 0.75;

  const sqrtFc = Math.sqrt(fc);
  const Vc_kN = (0.17 * lam * sqrtFc * bw * d) / 1000;
  const phiVc_kN = phi * Vc_kN;
  const Vs_req_kN = Math.max(0, Vu / phi - Vc_kN);
  const Vs_max_kN = (0.66 * sqrtFc * bw * d) / 1000;
  const Vs_halfLimit_kN = (0.33 * sqrtFc * bw * d) / 1000;

  // Torsion geometry (ACI 318-19 Section 22.7)
  const Acp_mm2 = bw * h;
  const pcp_mm = 2 * (bw + h);
  const x1 = Math.max(60, bw - 2 * cOh);
  const y1 = Math.max(60, h - 2 * cOh);
  const Aoh_mm2 = x1 * y1;
  const ph_mm = 2 * (x1 + y1);
  const Ao_mm2 = 0.85 * Aoh_mm2;

  const Tth_kNm = (0.083 * lam * sqrtFc * ((Acp_mm2 * Acp_mm2) / pcp_mm)) / 1e6;
  const phiTth_kNm = phi * Tth_kNm;
  const Tcr_kNm = 4 * Tth_kNm;
  const phiTcr_kNm = phi * Tcr_kNm;

  const torsionRequired = Tu > phiTth_kNm;
  const compatibilityReduced = input.torsionType === 'compatibility' && Tu > phiTcr_kNm;
  const designTu_kNm = !torsionRequired ? 0 : compatibilityReduced ? phiTcr_kNm : Tu;

  // Combined shear + torsion cross-sectional web crushing check (ACI 318-19 22.7.7.1)
  const shearTerm = (Vu * 1000) / (bw * d);
  const torsionTerm = torsionRequired ? (designTu_kNm * 1e6 * ph_mm) / (1.7 * Aoh_mm2 * Aoh_mm2) : 0;
  const combinedStressLHS_MPa = Math.sqrt(shearTerm * shearTerm + torsionTerm * torsionTerm);
  const combinedStressRHS_MPa = phi * ((Vc_kN * 1000) / (bw * d) + 0.66 * sqrtFc);
  const passesCrossSectionCrushing = combinedStressLHS_MPa <= combinedStressRHS_MPa && Vs_req_kN <= Vs_max_kN;

  // Required transverse reinforcement (theta = 45 deg, cot(theta) = 1.0)
  const Av_over_s = (Vs_req_kN * 1000) / (fyt * d);
  const At_over_s = torsionRequired ? (designTu_kNm * 1e6) / (phi * 2 * Ao_mm2 * fyt) : 0;
  const AvPlus2At_over_s = Av_over_s + 2 * At_over_s;
  const minTransverse_over_s = (Math.max(0.062 * sqrtFc, 0.35) * bw) / fyt;
  const governingRatio =
    Vu <= 0.5 * phiVc_kN && !torsionRequired
      ? 0
      : Math.max(AvPlus2At_over_s, minTransverse_over_s);

  const barArea = (Math.PI * input.stirrupBarDia_mm * input.stirrupBarDia_mm) / 4;
  const legs = Math.max(2, Math.round(input.stirrupLegs));
  const Av_provided = legs * barArea;

  const s_req_mm = governingRatio > 1e-6 ? Av_provided / governingRatio : 600;
  const s_max_shear = Vs_req_kN > Vs_halfLimit_kN ? Math.min(d / 4, 300) : Math.min(d / 2, 600);
  const s_max_torsion = torsionRequired ? Math.min(ph_mm / 8, 300) : 600;
  const s_max_mm = Math.min(s_max_shear, s_max_torsion);
  const s_design_mm = Math.max(50, Math.floor(Math.min(s_req_mm, s_max_mm) / 5) * 5);

  // Longitudinal torsion steel (ACI 318-19 22.7.6.1 & 9.6.4.3)
  let Al_req_mm2 = 0;
  let Al_min_mm2 = 0;
  if (torsionRequired) {
    Al_req_mm2 = At_over_s * ph_mm * (fyt / fyl);
    const At_min_term = Math.max(At_over_s, (0.175 * bw) / fyt);
    Al_min_mm2 = Math.max(0, (0.42 * sqrtFc * Acp_mm2) / fyl - At_min_term * ph_mm * (fyt / fyl));
  }
  const Al_design_mm2 = Math.max(Al_req_mm2, Al_min_mm2);

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesCrossSectionCrushing) {
    warningsFa.push('مقطع بتنی تحت اندرکنش برش و پیچش دچار خردشدگی دستک فشاری جان می‌شود؛ افزایش عرض bw یا ارتفاع h الزامی است.');
    warningsEn.push('Cross-section fails combined shear-torsion web crushing check; enlarge bw or h.');
  }
  if (torsionRequired) {
    warningsFa.push('پیچش از آستانه φTth عبور کرده است؛ استفاده از خاموت بسته با قلاب لرزه‌ای ۱۳۵ درجه و توزیع آرماتور طولی Al در چهار وجه الزامی است.');
    warningsEn.push('Torsion exceeds φTth; closed 135°-hook stirrups and perimeter longitudinal torsion steel Al are mandatory.');
  }
  if (compatibilityReduced) {
    warningsFa.push(`پیچش سازگاری پس از ترک‌خوردگی به φTcr = ${phiTcr_kNm.toFixed(1)} kN·m کاهش داده شد؛ بازتوزیع لنگر در اعضای مجاور باید کنترل شود.`);
    warningsEn.push(`Compatibility torsion capped at φTcr = ${phiTcr_kNm.toFixed(1)} kN·m; redistribute moments to adjoining members.`);
  }
  if (Vs_req_kN > Vs_halfLimit_kN) {
    warningsFa.push('به علت بالا بودن برش فولاد (Vs > 0.33√f\'c·bw·d)، حداکثر فاصله خاموت به d/4 (حداکثر ۳۰۰ میلی‌متر) نصف شد.');
    warningsEn.push('High shear demand (Vs > 0.33√f\'c·bw·d) halves maximum stirrup spacing to min(d/4, 300 mm).');
  }

  return {
    Vc_kN,
    phiVc_kN,
    Vs_req_kN,
    Vs_max_kN,
    Acp_mm2,
    pcp_mm,
    Aoh_mm2,
    ph_mm,
    Ao_mm2,
    Tth_kNm,
    phiTth_kNm,
    Tcr_kNm,
    phiTcr_kNm,
    designTu_kNm,
    torsionRequired,
    compatibilityReduced,
    combinedStressLHS_MPa,
    combinedStressRHS_MPa,
    passesCrossSectionCrushing,
    Av_over_s_mm2_per_mm: Av_over_s,
    At_over_s_mm2_per_mm: At_over_s,
    AvPlus2At_over_s_mm2_per_mm: AvPlus2At_over_s,
    minTransverse_over_s_mm2_per_mm: minTransverse_over_s,
    s_req_mm,
    s_max_mm,
    s_design_mm,
    Al_req_mm2,
    Al_min_mm2,
    Al_design_mm2,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 13: Full RC Column P-M Envelope, Slenderness & Bresler Biaxial (RC-07)
// ============================================================================

export interface RcColumnPmPoint {
  c_mm: number;
  Pn_kN: number;
  Mn_kNm: number;
  phiPn_kN: number;
  phiMn_kNm: number;
  phi: number;
  eps_t: number;
  label?: string;
}

export interface RcColumnPmLab13Input {
  b_mm: number;
  h_mm: number;
  dPrime_mm: number;
  Ast_mm2: number;
  fc_MPa: number;
  fy_MPa: number;
  transverseType: 'tied' | 'spiral';
  Pu_kN: number;
  Mux_kNm: number;
  Muy_kNm: number;
  lu_m: number; // unsupported length (m)
  kFactor: number; // effective length factor k
  Cm?: number;
  betaDns?: number; // ratio of sustained factored axial load to total factored axial load
}

export interface RcColumnPmLab13Result {
  Ag_mm2: number;
  rhoG_pct: number;
  passesRhoG: boolean;
  P0_kN: number;
  phiPmax_kN: number;
  Pnt_kN: number;
  cb_mm: number;
  Pb_kN: number;
  Mb_kNm: number;
  phiPb_kN: number;
  phiMb_kNm: number;
  M0_phi_kNm: number;
  envelope: RcColumnPmPoint[];
  // Slenderness (non-sway ACI 318-19 §6.6.4.5)
  klu_over_r: number;
  isSlender: boolean;
  Pc_kN: number;
  deltaNs: number;
  Mcx_kNm: number;
  Mcy_kNm: number;
  // Capacity at Pu (uniaxial x, uniaxial y, and Bresler biaxial)
  phiMnx_at_Pu_kNm: number;
  phiMny_at_Pu_kNm: number;
  uniaxialDcrX: number;
  breslerRatio: number;
  passesPmEnvelope: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

function buildColumnEnvelopeUniaxial(
  b: number,
  h: number,
  dPrime: number,
  Ast: number,
  fc: number,
  fy: number,
  transverseType: 'tied' | 'spiral'
): {
  P0_kN: number;
  phiPmax_kN: number;
  Pnt_kN: number;
  cb_mm: number;
  Pb_kN: number;
  Mb_kNm: number;
  phiPb_kN: number;
  phiMb_kNm: number;
  M0_phi_kNm: number;
  envelope: RcColumnPmPoint[];
} {
  const Ag = b * h;
  const beta1 = computeAciBeta1(fc);
  const d = h - dPrime;
  const alphaCap = transverseType === 'spiral' ? 0.85 : 0.80;
  const phiComp = transverseType === 'spiral' ? 0.75 : 0.65;

  const P0_kN = (0.85 * fc * (Ag - Ast) + fy * Ast) / 1000;
  const phiPmax_kN = alphaCap * phiComp * P0_kN;
  const Pnt_kN = -(fy * Ast) / 1000;

  // 3 symmetric steel layers (40% top, 20% mid-depth, 40% bottom — realistic 8-bar perimeter layout)
  const layers = [
    { area: 0.4 * Ast, y: dPrime },
    { area: 0.2 * Ast, y: h / 2 },
    { area: 0.4 * Ast, y: d },
  ];

  const evalAtC = (c: number, label?: string): RcColumnPmPoint => {
    const a = Math.min(beta1 * c, h);
    const Cc = 0.85 * fc * b * a;
    let Pn_N = Cc;
    let Mn_Nmm = Cc * (h / 2 - a / 2);

    for (const layer of layers) {
      const eps = 0.003 * ((c - layer.y) / c);
      const fs = clamp(eps * E_STEEL_MPA, -fy, fy);
      const displaced = layer.y < a ? 0.85 * fc : 0;
      const force = layer.area * (fs - displaced);
      Pn_N += force;
      Mn_Nmm += force * (h / 2 - layer.y);
    }

    const eps_t = 0.003 * ((d - c) / c);
    const phiInfo = computeAciPhi(eps_t, fy, transverseType);
    const Pn_kN = Pn_N / 1000;
    const Mn_kNm = Math.max(0, Mn_Nmm / 1e6);
    const phiPn_kN = Math.min(phiInfo.phi * Pn_kN, phiPmax_kN);
    const phiMn_kNm = phiInfo.phi * Mn_kNm;
    return { c_mm: c, Pn_kN, Mn_kNm, phiPn_kN, phiMn_kNm, phi: phiInfo.phi, eps_t, label };
  };

  const cb_mm = (600 / (600 + fy)) * d;
  const balanced = evalAtC(cb_mm, 'balanced');

  const cRatios = [
    2.6, 2.0, 1.6, 1.35, 1.15, 1.0, 0.9, 0.82, 0.74, 0.67, 0.61, 0.56, 0.51, 0.47, 0.43,
    0.39, 0.35, 0.31, 0.27, 0.23, 0.19, 0.16, 0.13, 0.1, 0.075, 0.055, 0.038,
  ];
  const rawC = cRatios.map((r) => r * h);
  rawC.push(cb_mm);
  rawC.sort((a, bVal) => bVal - a);

  const envelope: RcColumnPmPoint[] = [
    {
      c_mm: 1e6,
      Pn_kN: P0_kN,
      Mn_kNm: 0,
      phiPn_kN: phiPmax_kN,
      phiMn_kNm: 0,
      phi: phiComp,
      eps_t: -0.003,
      label: 'pure_compression',
    },
  ];
  for (const cVal of rawC) {
    envelope.push(evalAtC(cVal, Math.abs(cVal - cb_mm) < 0.5 ? 'balanced' : undefined));
  }
  envelope.push({
    c_mm: 0,
    Pn_kN: Pnt_kN,
    Mn_kNm: 0,
    phiPn_kN: 0.9 * Pnt_kN,
    phiMn_kNm: 0,
    phi: 0.9,
    eps_t: 0.02,
    label: 'pure_tension',
  });

  // Interpolate pure bending phiM0 at phiPn = 0
  let M0_phi_kNm = 0;
  for (let i = 0; i < envelope.length - 1; i++) {
    const p1 = envelope[i];
    const p2 = envelope[i + 1];
    if (p1.phiPn_kN >= 0 && p2.phiPn_kN <= 0 && Math.abs(p1.phiPn_kN - p2.phiPn_kN) > 1e-6) {
      const t = (0 - p2.phiPn_kN) / (p1.phiPn_kN - p2.phiPn_kN);
      M0_phi_kNm = p2.phiMn_kNm + t * (p1.phiMn_kNm - p2.phiMn_kNm);
      break;
    }
  }

  return {
    P0_kN,
    phiPmax_kN,
    Pnt_kN,
    cb_mm,
    Pb_kN: balanced.Pn_kN,
    Mb_kNm: balanced.Mn_kNm,
    phiPb_kN: balanced.phiPn_kN,
    phiMb_kNm: balanced.phiMn_kNm,
    M0_phi_kNm,
    envelope,
  };
}

function interpolatePhiMnAtPu(envelope: RcColumnPmPoint[], Pu_kN: number, phiPmax_kN: number): number {
  if (Pu_kN > phiPmax_kN + 1e-6) return 0;
  const minP = envelope[envelope.length - 1].phiPn_kN;
  if (Pu_kN < minP - 1e-6) return 0;

  let bestM = 0;
  for (let i = 0; i < envelope.length - 1; i++) {
    const p1 = envelope[i];
    const p2 = envelope[i + 1];
    const hi = Math.max(p1.phiPn_kN, p2.phiPn_kN);
    const lo = Math.min(p1.phiPn_kN, p2.phiPn_kN);
    if (Pu_kN <= hi + 1e-6 && Pu_kN >= lo - 1e-6) {
      if (Math.abs(p1.phiPn_kN - p2.phiPn_kN) < 1e-6) {
        bestM = Math.max(bestM, p1.phiMn_kNm, p2.phiMn_kNm);
      } else {
        const t = (Pu_kN - p2.phiPn_kN) / (p1.phiPn_kN - p2.phiPn_kN);
        const mInterp = p2.phiMn_kNm + t * (p1.phiMn_kNm - p2.phiMn_kNm);
        bestM = Math.max(bestM, mInterp);
      }
    }
  }
  return bestM;
}

export function analyzeRcColumnPmLab13(input: RcColumnPmLab13Input): RcColumnPmLab13Result {
  const b = Math.max(250, input.b_mm);
  const h = Math.max(250, input.h_mm);
  const dPrime = clamp(input.dPrime_mm, 35, Math.min(b, h) * 0.28);
  const Ast = Math.max(200, input.Ast_mm2);
  const fc = clamp(input.fc_MPa, 20, 80);
  const fy = clamp(input.fy_MPa, 300, 550);
  const Pu = input.Pu_kN;
  const Mux = Math.max(0, input.Mux_kNm);
  const Muy = Math.max(0, input.Muy_kNm);
  const lu_mm = Math.max(1500, input.lu_m * 1000);
  const k = clamp(input.kFactor, 0.5, 2.2);
  const Cm = clamp(input.Cm ?? 0.6, 0.4, 1.0);
  const betaDns = clamp(input.betaDns ?? 0.6, 0, 1.0);

  const Ag = b * h;
  const rhoG_pct = (Ast / Ag) * 100;
  const passesRhoG = rhoG_pct >= 1.0 && rhoG_pct <= 8.0;

  const envX = buildColumnEnvelopeUniaxial(b, h, dPrime, Ast, fc, fy, input.transverseType);
  const envY = buildColumnEnvelopeUniaxial(h, b, dPrime, Ast, fc, fy, input.transverseType);

  // Slenderness magnification about x-axis (strong/primary plane h)
  const r_mm = 0.3 * h;
  const klu_over_r = (k * lu_mm) / r_mm;
  const isSlender = klu_over_r > 22;
  const Ec = 4700 * Math.sqrt(fc);
  const Ig_x = (b * Math.pow(h, 3)) / 12;
  const EIeff = (0.4 * Ec * Ig_x) / (1 + betaDns);
  const Pc_kN = (Math.PI * Math.PI * EIeff) / (Math.pow(k * lu_mm, 2) * 1000);

  let deltaNs = 1.0;
  if (isSlender && Pu > 0) {
    const denom = 1 - Pu / (0.75 * Pc_kN);
    deltaNs = denom <= 0.05 ? 9.99 : Math.max(1.0, Cm / denom);
  }

  // Minimum eccentricity moment ACI 318-19 §6.6.4.5.4: M2,min = Pu * (15 + 0.03 h)
  const M_min_kNm = Pu > 0 ? (Pu * (15 + 0.03 * h)) / 1000 : 0;
  const Mcx_kNm = Math.max(Mux, M_min_kNm) * deltaNs;
  const Mcy_kNm = Muy;

  const phiMnx_at_Pu_kNm = interpolatePhiMnAtPu(envX.envelope, Pu, envX.phiPmax_kN);
  const phiMny_at_Pu_kNm = interpolatePhiMnAtPu(envY.envelope, Pu, envY.phiPmax_kN);

  const axialExceeds = Pu > envX.phiPmax_kN;
  const uniaxialDcrX = axialExceeds || phiMnx_at_Pu_kNm <= 1e-6 ? 9.99 : Mcx_kNm / phiMnx_at_Pu_kNm;

  // Bresler Load Contour (alpha = 1.15 conservative educational exponent)
  const alphaBresler = 1.15;
  let breslerRatio = 9.99;
  if (!axialExceeds && phiMnx_at_Pu_kNm > 1e-6 && phiMny_at_Pu_kNm > 1e-6) {
    breslerRatio =
      Math.pow(Mcx_kNm / phiMnx_at_Pu_kNm, alphaBresler) +
      Math.pow(Mcy_kNm / phiMny_at_Pu_kNm, alphaBresler);
  }
  const passesPmEnvelope = !axialExceeds && breslerRatio <= 1.0 && deltaNs < 9.0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (rhoG_pct < 1.0) {
    warningsFa.push(`نسبت آرماتور طولی (${rhoG_pct.toFixed(2)}٪) کمتر از حداقل ۱٪ آیین‌نامه است.`);
    warningsEn.push(`Longitudinal steel ratio (${rhoG_pct.toFixed(2)}%) is below ACI 1.0% minimum.`);
  } else if (rhoG_pct > 8.0) {
    warningsFa.push(`نسبت آرماتور طولی (${rhoG_pct.toFixed(2)}٪) بیش از سقف ۸٪ آیین‌نامه است.`);
    warningsEn.push(`Longitudinal steel ratio (${rhoG_pct.toFixed(2)}%) exceeds ACI 8.0% maximum.`);
  } else if (rhoG_pct > 4.0) {
    warningsFa.push(`نسبت آرماتور (${rhoG_pct.toFixed(2)}٪) بالای ۴٪ است؛ در محل وصله پوششی تراکم میلگرد شدید می‌شود (کوپلر مکانیکی توصیه می‌شود).`);
    warningsEn.push(`Steel ratio (${rhoG_pct.toFixed(2)}%) exceeds 4%; lap splice congestion requires mechanical couplers.`);
  }
  if (axialExceeds) {
    warningsFa.push(`بار محوری Pu (${Pu.toFixed(0)} kN) از سقف مجاز آیین‌نامه (${envX.phiPmax_kN.toFixed(0)} kN) بیشتر است.`);
    warningsEn.push(`Factored axial load Pu (${Pu.toFixed(0)} kN) exceeds ACI axial cap (${envX.phiPmax_kN.toFixed(0)} kN).`);
  }
  if (isSlender) {
    warningsFa.push(`ستون لاغر است (klu/r = ${klu_over_r.toFixed(1)} > 22) و ضریب بزرگ‌نمایی لنگر δns = ${deltaNs.toFixed(2)} اعمال شد.`);
    warningsEn.push(`Slender column detected (klu/r = ${klu_over_r.toFixed(1)} > 22); moment magnifier δns = ${deltaNs.toFixed(2)} applied.`);
  }
  if (!passesPmEnvelope) {
    warningsFa.push('نقطه بارگذاری (Pu, Mcx, Mcy) خارج از پوش ایمن P–M / برسلر قرار دارد؛ ابعاد مقطع یا آرماتور طولی را افزایش دهید.');
    warningsEn.push('Factored load demand lies outside the safe P–M / Bresler interaction envelope; enlarge section or steel.');
  }

  return {
    Ag_mm2: Ag,
    rhoG_pct,
    passesRhoG,
    P0_kN: envX.P0_kN,
    phiPmax_kN: envX.phiPmax_kN,
    Pnt_kN: envX.Pnt_kN,
    cb_mm: envX.cb_mm,
    Pb_kN: envX.Pb_kN,
    Mb_kNm: envX.Mb_kNm,
    phiPb_kN: envX.phiPb_kN,
    phiMb_kNm: envX.phiMb_kNm,
    M0_phi_kNm: envX.M0_phi_kNm,
    envelope: envX.envelope,
    klu_over_r,
    isSlender,
    Pc_kN,
    deltaNs,
    Mcx_kNm,
    Mcy_kNm,
    phiMnx_at_Pu_kNm,
    phiMny_at_Pu_kNm,
    uniaxialDcrX,
    breslerRatio,
    passesPmEnvelope,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 14: One/Two-Way Slab DDM & Flat-Plate Punching Shear (RC-08, RC-09)
// ============================================================================

export type PunchingColumnPosition = 'interior' | 'edge' | 'corner';

export interface RcSlabPunchingLab14Input {
  L1_m: number; // span in direction of analysis
  L2_m: number; // transverse span
  h_mm: number;
  d_mm: number;
  qu_kPa: number; // factored floor load (kN/m²)
  c1_mm: number; // column dimension parallel to L1
  c2_mm: number; // column dimension parallel to L2
  columnPosition: PunchingColumnPosition;
  Vu_kN: number; // direct factored punching shear at column
  Mub_kNm: number; // unbalanced moment transferred to column
  fc_MPa: number;
  fy_MPa: number;
  hasDropPanel?: boolean;
}

export interface RcSlabPunchingLab14Result {
  aspectRatio: number;
  slabBehavior: 'one_way' | 'two_way';
  ln_m: number;
  hMinFlatPlate_mm: number;
  passesThickness: boolean;
  M0_kNm: number;
  M_neg_int_kNm: number;
  M_pos_int_kNm: number;
  M_neg_colStrip_kNm: number;
  M_neg_midStrip_kNm: number;
  M_pos_colStrip_kNm: number;
  M_pos_midStrip_kNm: number;
  As_temp_mm2_per_m: number;
  // Punching shear (ACI 318-19 §22.6)
  b1_mm: number;
  b2_mm: number;
  b0_mm: number;
  alphaS: number;
  betaCol: number;
  lambdaS: number;
  vc_MPa: number;
  phiVc_MPa: number;
  gammaV: number;
  Jc_mm4: number;
  cAB_mm: number;
  vuDirect_MPa: number;
  vuMoment_MPa: number;
  vuMax_MPa: number;
  punchingDcr: number;
  passesPunching: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcSlabPunchingLab14(input: RcSlabPunchingLab14Input): RcSlabPunchingLab14Result {
  const L1 = Math.max(2.0, input.L1_m);
  const L2 = Math.max(2.0, input.L2_m);
  const h = Math.max(120, input.h_mm);
  const d = clamp(input.d_mm, 80, h - 20);
  const qu = Math.max(1.0, input.qu_kPa);
  const c1 = Math.max(250, input.c1_mm);
  const c2 = Math.max(250, input.c2_mm);
  const Vu = Math.max(10, input.Vu_kN);
  const Mub = Math.max(0, input.Mub_kNm);
  const fc = clamp(input.fc_MPa, 20, 70);
  const fy = clamp(input.fy_MPa, 300, 550);

  const aspectRatio = Math.max(L1, L2) / Math.min(L1, L2);
  const slabBehavior: 'one_way' | 'two_way' = aspectRatio >= 2.0 ? 'one_way' : 'two_way';
  const ln_m = Math.max(1.0, L1 - c1 / 1000);
  const hMinDivisor = input.hasDropPanel ? 33 : 30;
  const hMinFlatPlate_mm = Math.max(125, (ln_m * 1000) / hMinDivisor);
  const passesThickness = h >= hMinFlatPlate_mm;

  // ACI 318 Direct Design Method (interior panel benchmark)
  const M0_kNm = (qu * L2 * ln_m * ln_m) / 8;
  const M_neg_int_kNm = 0.65 * M0_kNm;
  const M_pos_int_kNm = 0.35 * M0_kNm;
  const M_neg_colStrip_kNm = 0.75 * M_neg_int_kNm;
  const M_neg_midStrip_kNm = 0.25 * M_neg_int_kNm;
  const M_pos_colStrip_kNm = 0.60 * M_pos_int_kNm;
  const M_pos_midStrip_kNm = 0.40 * M_pos_int_kNm;
  const As_temp_mm2_per_m = (fy >= 400 ? 0.0018 : 0.0020) * 1000 * h;

  // Punching Shear geometry at d/2 (ACI 318-19 §22.6)
  let b1_mm = c1 + d;
  let b2_mm = c2 + d;
  let b0_mm = 2 * (b1_mm + b2_mm);
  let alphaS = 40;
  let cAB_mm = b1_mm / 2;
  let Jc_mm4 = 0;

  if (input.columnPosition === 'interior') {
    b1_mm = c1 + d;
    b2_mm = c2 + d;
    b0_mm = 2 * (b1_mm + b2_mm);
    alphaS = 40;
    cAB_mm = b1_mm / 2;
    Jc_mm4 =
      (d * Math.pow(b1_mm, 3)) / 6 +
      (b1_mm * Math.pow(d, 3)) / 6 +
      (d * b2_mm * b1_mm * b1_mm) / 2;
  } else if (input.columnPosition === 'edge') {
    b1_mm = c1 + d / 2;
    b2_mm = c2 + d;
    b0_mm = 2 * b1_mm + b2_mm;
    alphaS = 30;
    // Centroid from inner face (b2) toward slab edge
    cAB_mm = (b1_mm * b1_mm) / (2 * b1_mm + b2_mm);
    const cCD = b1_mm - cAB_mm;
    Jc_mm4 =
      (b1_mm * Math.pow(d, 3)) / 6 +
      (d * Math.pow(b1_mm, 3)) / 6 +
      2 * b1_mm * d * Math.pow(b1_mm / 2 - cAB_mm, 2) +
      b2_mm * d * Math.pow(cAB_mm, 2);
    // Max distance to critical edge
    cAB_mm = Math.max(cAB_mm, cCD);
  } else {
    // Corner column (2-sided critical perimeter)
    b1_mm = c1 + d / 2;
    b2_mm = c2 + d / 2;
    b0_mm = b1_mm + b2_mm;
    alphaS = 20;
    cAB_mm = (b1_mm * b1_mm) / (2 * (b1_mm + b2_mm));
    const cCD = b1_mm - cAB_mm;
    Jc_mm4 =
      (b1_mm * Math.pow(d, 3)) / 12 +
      (d * Math.pow(b1_mm, 3)) / 12 +
      b1_mm * d * Math.pow(b1_mm / 2 - cAB_mm, 2) +
      b2_mm * d * Math.pow(cAB_mm, 2);
    cAB_mm = Math.max(cAB_mm, cCD);
  }

  const betaCol = Math.max(c1, c2) / Math.min(c1, c2);
  // ACI 318-19 Size Effect Factor lambda_s
  const lambdaS = Math.min(1.0, Math.sqrt(2 / (1 + 0.004 * d)));
  const sqrtFc = Math.sqrt(fc);
  const vc1 = 0.33 * lambdaS * sqrtFc;
  const vc2 = 0.17 * (1 + 2 / betaCol) * lambdaS * sqrtFc;
  const vc3 = 0.083 * ((alphaS * d) / b0_mm + 2) * lambdaS * sqrtFc;
  const vc_MPa = Math.min(vc1, vc2, vc3);
  const phiVc_MPa = 0.75 * vc_MPa;

  const gammaV = 1 - 1 / (1 + (2 / 3) * Math.sqrt(b1_mm / b2_mm));
  const vuDirect_MPa = (Vu * 1000) / (b0_mm * d);
  const vuMoment_MPa = Mub > 0 && Jc_mm4 > 0 ? (gammaV * Mub * 1e6 * cAB_mm) / Jc_mm4 : 0;
  const vuMax_MPa = vuDirect_MPa + vuMoment_MPa;
  const punchingDcr = phiVc_MPa > 1e-6 ? vuMax_MPa / phiVc_MPa : 9.99;
  const passesPunching = punchingDcr <= 1.0;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesThickness) {
    warningsFa.push(`ضخامت دال (${h} mm) کمتر از حداقل پیشنهادی آیین‌نامه برای دال تخت (${hMinFlatPlate_mm.toFixed(0)} mm) است؛ کنترل دقیق خیز بلندمدت الزامی است.`);
    warningsEn.push(`Slab thickness (${h} mm) is below ACI minimum (${hMinFlatPlate_mm.toFixed(0)} mm); explicit deflection calculation required.`);
  }
  if (!passesPunching) {
    warningsFa.push(`تنش برش پانچ (${vuMax_MPa.toFixed(2)} MPa) از ظرفیت φvc (${phiVc_MPa.toFixed(2)} MPa) عبور کرده است! از کتیبه (Drop Panel)، سرستون یا گل‌میخ برشی (Shear Studs) استفاده کنید.`);
    warningsEn.push(`Punching stress (${vuMax_MPa.toFixed(2)} MPa) exceeds φvc (${phiVc_MPa.toFixed(2)} MPa)! Add drop panel, column capital, or headed shear studs.`);
  }
  if (lambdaS < 0.99) {
    warningsFa.push(`ضریب اثر مقیاس ACI 318-19 (λs = ${lambdaS.toFixed(3)}) به علت عمق مؤثر d > 250 mm بر ظرفیت پانچ اعمال شد.`);
    warningsEn.push(`ACI 318-19 size-effect factor (λs = ${lambdaS.toFixed(3)}) applied for d > 250 mm.`);
  }

  return {
    aspectRatio,
    slabBehavior,
    ln_m,
    hMinFlatPlate_mm,
    passesThickness,
    M0_kNm,
    M_neg_int_kNm,
    M_pos_int_kNm,
    M_neg_colStrip_kNm,
    M_neg_midStrip_kNm,
    M_pos_colStrip_kNm,
    M_pos_midStrip_kNm,
    As_temp_mm2_per_m,
    b1_mm,
    b2_mm,
    b0_mm,
    alphaS,
    betaCol,
    lambdaS,
    vc_MPa,
    phiVc_MPa,
    gammaV,
    Jc_mm4,
    cAB_mm,
    vuDirect_MPa,
    vuMoment_MPa,
    vuMax_MPa,
    punchingDcr,
    passesPunching,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 15: Anchorage, Hooks, Splices & RC-13 Detailing (RC-06, RC-13)
// ============================================================================

export type ExposureDetailingType = 'interior_dry' | 'exterior_weather' | 'cast_against_earth';

export interface RcAnchorageDetailingLab15Input {
  db_mm: number;
  fc_MPa: number;
  fy_MPa: number;
  isTopBar: boolean;
  isEpoxyCoated: boolean;
  confinementRatio: number; // (cb + Ktr)/db, capped at 2.5
  lambdaConc?: number;
  // RC-13 detailing parameters
  beamWidth_mm: number;
  numBarsInLayer: number;
  clearCover_mm: number;
  stirrupDia_mm: number;
  maxAggSize_mm: number;
  exposure: ExposureDetailingType;
}

export interface RcAnchorageDetailingLab15Result {
  psiT: number;
  psiE: number;
  psiS: number;
  confinementCapped: number;
  ld_tension_mm: number;
  ld_over_db: number;
  ldc_compression_mm: number;
  ldh_hook_mm: number;
  hook90Extension_mm: number;
  lapClassA_mm: number;
  lapClassB_mm: number;
  couplerMandatory: boolean;
  // RC-13 Detailing Checks
  actualClearSpacing_mm: number;
  minClearSpacing_mm: number;
  passesBarSpacing: boolean;
  requiredMinCover_mm: number;
  passesCover: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcAnchorageDetailingLab15(
  input: RcAnchorageDetailingLab15Input
): RcAnchorageDetailingLab15Result {
  const db = clamp(input.db_mm, 8, 40);
  const fc = clamp(input.fc_MPa, 20, 70);
  const fy = clamp(input.fy_MPa, 300, 550);
  const lam = clamp(input.lambdaConc ?? 1.0, 0.75, 1.0);

  const psiT = input.isTopBar ? 1.3 : 1.0;
  const psiE = input.isEpoxyCoated ? 1.2 : 1.0;
  const psiS = db <= 19 ? 0.8 : 1.0;
  const psiTE = Math.min(1.7, psiT * psiE);
  const confinementCapped = clamp(input.confinementRatio, 1.0, 2.5);

  const sqrtFc = Math.sqrt(fc);
  const ldRaw = ((fy * psiTE * psiS) / (1.1 * lam * sqrtFc * confinementCapped)) * db;
  const ld_tension_mm = Math.max(300, ldRaw);
  const ld_over_db = ld_tension_mm / db;

  // ACI 318-19 §25.4.9 Compression development length
  const ldc_compression_mm = Math.max((0.24 * fy * db) / (lam * sqrtFc), 0.043 * fy * db, 200);

  // ACI 318-19 §25.4.3 Standard 90° / 180° Hook development length (simplified educational psi_c=1.0, psi_r=1.0)
  const ldhRaw = (0.24 * fy * psiE * db) / (lam * sqrtFc);
  const ldh_hook_mm = Math.max(ldhRaw, 8 * db, 150);
  const hook90Extension_mm = 12 * db;

  const lapClassA_mm = Math.max(300, 1.0 * ld_tension_mm);
  const lapClassB_mm = Math.max(300, 1.3 * ld_tension_mm);
  const couplerMandatory = db >= 36;

  // RC-13 Detailing: bar clear spacing & cover (ACI 318-19 §25.2 & §20.5.1)
  const nBars = Math.max(2, Math.round(input.numBarsInLayer));
  const bw = Math.max(200, input.beamWidth_mm);
  const stirrup = clamp(input.stirrupDia_mm, 8, 16);
  const dAgg = clamp(input.maxAggSize_mm, 10, 40);
  const innerWidth = bw - 2 * input.clearCover_mm - 2 * stirrup;
  const actualClearSpacing_mm = (innerWidth - nBars * db) / (nBars - 1);
  const minClearSpacing_mm = Math.max(db, 25, (4 / 3) * dAgg);
  const passesBarSpacing = actualClearSpacing_mm >= minClearSpacing_mm;

  const requiredMinCover_mm =
    input.exposure === 'cast_against_earth'
      ? 75
      : input.exposure === 'exterior_weather'
        ? db >= 19
          ? 50
          : 40
        : 40;
  const passesCover = input.clearCover_mm >= requiredMinCover_mm;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (couplerMandatory) {
    warningsFa.push('برای میلگردهای قطر ۳۶ میلی‌متر و بزرگ‌تر، وصله پوششی کششی مجاز نیست؛ از کوپلر مکانیکی یا جوش فورجینگ استفاده کنید.');
    warningsEn.push('Tension lap splices are prohibited for bars ≥ 36 mm; use mechanical couplers or welded splices.');
  }
  if (!passesBarSpacing) {
    warningsFa.push(`فاصله آزاد بین میلگردها (${actualClearSpacing_mm.toFixed(1)} mm) کمتر از حداقل آیین‌نامه (${minClearSpacing_mm.toFixed(1)} mm) است؛ بتن‌ریزی و ویبره مختل می‌شود (چیدمان دو ردیفه یا افزایش عرض تیر لازم است).`);
    warningsEn.push(`Clear bar spacing (${actualClearSpacing_mm.toFixed(1)} mm) is below ACI minimum (${minClearSpacing_mm.toFixed(1)} mm); use two layers or wider beam.`);
  }
  if (!passesCover) {
    warningsFa.push(`پوشش خالص بتن (${input.clearCover_mm} mm) کمتر از حداقل آیین‌نامه برای این شرایط محیطی (${requiredMinCover_mm} mm) است.`);
    warningsEn.push(`Clear concrete cover (${input.clearCover_mm} mm) is below ACI minimum (${requiredMinCover_mm} mm) for this exposure.`);
  }

  return {
    psiT,
    psiE,
    psiS,
    confinementCapped,
    ld_tension_mm,
    ld_over_db,
    ldc_compression_mm,
    ldh_hook_mm,
    hook90Extension_mm,
    lapClassA_mm,
    lapClassB_mm,
    couplerMandatory,
    actualClearSpacing_mm,
    minClearSpacing_mm,
    passesBarSpacing,
    requiredMinCover_mm,
    passesCover,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 16: Serviceability — Branson vs. Bischoff I_e, Creep & Crack Control (RC-05)
// ============================================================================

export type BeamSupportCondition = 'simply_supported' | 'one_end_continuous' | 'both_ends_continuous';

export interface RcServiceabilityLab16Input {
  b_mm: number;
  h_mm: number;
  d_mm: number;
  As_mm2: number;
  AsPrime_mm2: number;
  fc_MPa: number;
  fy_MPa: number;
  spanL_m: number;
  supportCondition: BeamSupportCondition;
  MD_kNm: number; // unfactored dead-load service moment
  ML_kNm: number; // unfactored live-load service moment
  sustainedLiveFraction: number; // e.g. 0.25 of live load sustained
  durationMonths: 3 | 6 | 12 | 60;
  clearCover_mm: number;
  actualBarSpacing_mm: number;
}

export interface RcServiceabilityLab16Result {
  Ec_MPa: number;
  fr_MPa: number;
  Ig_mm4: number;
  Icr_mm4: number;
  Mcr_kNm: number;
  Ma_total_kNm: number;
  Ie_Branson_mm4: number;
  Ie_Bischoff_mm4: number;
  deltaD_mm: number;
  deltaL_mm: number;
  xiFactor: number;
  rhoPrime: number;
  lambdaDelta: number;
  deltaLongTerm_mm: number;
  deltaIncremental_mm: number; // long-term + immediate live (checked vs L/480 or L/240)
  deltaTotal_mm: number;
  limitL360_mm: number;
  limitL240_mm: number;
  limitL480_mm: number;
  passesLiveL360: boolean;
  passesIncL240: boolean;
  passesIncL480: boolean;
  fsService_MPa: number;
  sMaxCrack_mm: number;
  passesCrackControl: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcServiceabilityLab16(
  input: RcServiceabilityLab16Input
): RcServiceabilityLab16Result {
  const b = Math.max(150, input.b_mm);
  const h = Math.max(150, input.h_mm);
  const d = clamp(input.d_mm, 100, h - 20);
  const As = Math.max(80, input.As_mm2);
  const AsPrime = Math.max(0, input.AsPrime_mm2);
  const fc = clamp(input.fc_MPa, 20, 70);
  const fy = clamp(input.fy_MPa, 300, 550);
  const L_mm = Math.max(1500, input.spanL_m * 1000);
  const MD = Math.max(0.1, input.MD_kNm);
  const ML = Math.max(0, input.ML_kNm);
  const Ma = MD + ML;
  const sustFrac = clamp(input.sustainedLiveFraction, 0, 1);

  const Ec = 4700 * Math.sqrt(fc);
  const fr = 0.62 * Math.sqrt(fc);
  const n = E_STEEL_MPA / Ec;
  const Ig = (b * Math.pow(h, 3)) / 12;
  const Mcr = (fr * Ig) / ((h / 2) * 1e6);

  // Cracked transformed neutral axis kd
  const B = n * As;
  const kd = (-B + Math.sqrt(B * B + 2 * b * B * d)) / b;
  const Icr = (b * Math.pow(kd, 3)) / 3 + n * As * Math.pow(d - kd, 2);

  // Effective moment of inertia: Branson (ACI 318-14) vs Bischoff (ACI 318-19 §24.2.3.5)
  const calcBranson = (M_val: number): number => {
    if (M_val <= Mcr) return Ig;
    const ratio3 = Math.pow(Mcr / M_val, 3);
    return Math.min(Ig, ratio3 * Ig + (1 - ratio3) * Icr);
  };

  const calcBischoff = (M_val: number): number => {
    const Mth = (2 / 3) * Mcr;
    if (M_val <= Mth) return Ig;
    const ratio2 = Math.pow(Mth / M_val, 2);
    const denom = 1 - ratio2 * (1 - Icr / Ig);
    return denom <= 1e-6 ? Ig : Math.min(Ig, Icr / denom);
  };

  const Ie_Branson_mm4 = calcBranson(Ma);
  const Ie_Bischoff_mm4 = calcBischoff(Ma);

  // Elastic deflection factor K: simply supported 5/48; 1-end cont ~ 0.080; both-ends cont ~ 0.0625
  const Kdef =
    input.supportCondition === 'simply_supported'
      ? 5 / 48
      : input.supportCondition === 'one_end_continuous'
        ? 0.080
        : 0.0625;

  // Use Bischoff ACI 318-19 Ie for modern deflection evaluation
  const Ie_D = calcBischoff(MD);
  const Ie_DL = Ie_Bischoff_mm4;
  const deltaD_mm = (Kdef * MD * 1e6 * L_mm * L_mm) / (Ec * Ie_D);
  const deltaDL_mm = (Kdef * Ma * 1e6 * L_mm * L_mm) / (Ec * Ie_DL);
  const deltaL_mm = Math.max(0, deltaDL_mm - deltaD_mm);

  // Time-dependent multiplier (ACI 318-19 Table 24.2.4.1.3)
  const xiFactor =
    input.durationMonths === 3
      ? 1.0
      : input.durationMonths === 6
        ? 1.2
        : input.durationMonths === 12
          ? 1.4
          : 2.0;
  const rhoPrime = AsPrime / (b * d);
  const lambdaDelta = xiFactor / (1 + 50 * rhoPrime);

  const deltaSust_mm = deltaD_mm + sustFrac * deltaL_mm;
  const deltaLongTerm_mm = lambdaDelta * deltaSust_mm;
  const deltaIncremental_mm = deltaLongTerm_mm + deltaL_mm;
  const deltaTotal_mm = deltaD_mm + deltaL_mm + deltaLongTerm_mm;

  const limitL360_mm = L_mm / 360;
  const limitL240_mm = L_mm / 240;
  const limitL480_mm = L_mm / 480;
  const passesLiveL360 = deltaL_mm <= limitL360_mm;
  const passesIncL240 = deltaIncremental_mm <= limitL240_mm;
  const passesIncL480 = deltaIncremental_mm <= limitL480_mm;

  // ACI 318-19 §24.3.2 Crack-Control Maximum Bar Spacing
  const fsService_MPa = (2 / 3) * fy;
  const sMaxCrack_mm = Math.min(
    380 * (280 / fsService_MPa) - 2.5 * input.clearCover_mm,
    300 * (280 / fsService_MPa)
  );
  const passesCrackControl = input.actualBarSpacing_mm <= sMaxCrack_mm;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!passesLiveL360) {
    warningsFa.push(`خیز آنی بار زنده (${deltaL_mm.toFixed(1)} mm) از حد مجاز L/360 (${limitL360_mm.toFixed(1)} mm) بیشتر است.`);
    warningsEn.push(`Immediate live deflection (${deltaL_mm.toFixed(1)} mm) exceeds L/360 (${limitL360_mm.toFixed(1)} mm).`);
  }
  if (!passesIncL240) {
    warningsFa.push(`خیز افزایشی بلندمدت + زنده (${deltaIncremental_mm.toFixed(1)} mm) از حد L/240 (${limitL240_mm.toFixed(1)} mm) بیشتر است؛ افزایش ضخامت h یا افزودن آرماتور فشاری A's پیشنهاد می‌شود.`);
    warningsEn.push(`Incremental deflection (${deltaIncremental_mm.toFixed(1)} mm) exceeds L/240 (${limitL240_mm.toFixed(1)} mm); increase h or add compression steel A's.`);
  } else if (!passesIncL480) {
    warningsFa.push(`خیز افزایشی (${deltaIncremental_mm.toFixed(1)} mm) برای اعضای عادی مجاز (≤ L/240) اما برای تیغه‌های شکننده (L/480 = ${limitL480_mm.toFixed(1)} mm) زیاد است.`);
    warningsEn.push(`Incremental deflection (${deltaIncremental_mm.toFixed(1)} mm) passes L/240 but exceeds L/480 (${limitL480_mm.toFixed(1)} mm) for brittle partitions.`);
  }
  if (!passesCrackControl) {
    warningsFa.push(`فاصله میلگردهای کششی (${input.actualBarSpacing_mm} mm) بیشتر از سقف کنترل عرض ترک ACI 318 (${sMaxCrack_mm.toFixed(0)} mm) است؛ از میلگردهای ریزتر با فاصله کمتر استفاده کنید.`);
    warningsEn.push(`Tension bar spacing (${input.actualBarSpacing_mm} mm) exceeds ACI crack-control cap (${sMaxCrack_mm.toFixed(0)} mm); use smaller closer bars.`);
  }

  return {
    Ec_MPa: Ec,
    fr_MPa: fr,
    Ig_mm4: Ig,
    Icr_mm4: Icr,
    Mcr_kNm: Mcr,
    Ma_total_kNm: Ma,
    Ie_Branson_mm4,
    Ie_Bischoff_mm4,
    deltaD_mm,
    deltaL_mm,
    xiFactor,
    rhoPrime,
    lambdaDelta,
    deltaLongTerm_mm,
    deltaIncremental_mm,
    deltaTotal_mm,
    limitL360_mm,
    limitL240_mm,
    limitL480_mm,
    passesLiveL360,
    passesIncL240,
    passesIncL480,
    fsService_MPa,
    sMaxCrack_mm,
    passesCrackControl,
    warningsFa,
    warningsEn,
  };
}

// ============================================================================
// LAB 17: Isolated RC Footing — Bearing, One-Way, Punching, Flexure & Dowels (RC-11)
// ============================================================================

export interface RcFootingLab17Input {
  B_m: number; // width
  L_m: number; // length (bending plane of Ms)
  h_mm: number; // total thickness
  clearCover_mm: number; // ACI min 75 mm cast against soil
  c1_mm: number; // column dimension along L
  c2_mm: number; // column dimension along B
  PD_kN: number; // service dead load
  PL_kN: number; // service live load
  Ms_kNm: number; // service overturning moment along L
  qAll_kPa: number; // net allowable soil bearing capacity
  fc_MPa: number;
  fcCol_MPa: number;
  fy_MPa: number;
}

export interface RcFootingLab17Result {
  Ps_kN: number;
  Pu_kN: number;
  d_mm: number;
  eccentricity_m: number;
  inMiddleThird: boolean;
  qMax_service_kPa: number;
  qMin_service_kPa: number;
  bearingDcr: number;
  passesBearing: boolean;
  qu_net_kPa: number;
  // One-way beam shear at distance d from column face
  Vu1_kN: number;
  phiVc1_kN: number;
  oneWayShearDcr: number;
  passesOneWayShear: boolean;
  // Two-way punching shear at d/2
  b0_mm: number;
  Vup_kN: number;
  phiVcp_kN: number;
  punchingDcr: number;
  passesPunching: boolean;
  // Flexure at column face (both directions)
  Mu_long_kNm: number;
  As_long_req_mm2: number;
  As_long_min_mm2: number;
  As_long_design_mm2: number;
  Mu_short_kNm: number;
  As_short_design_mm2: number;
  // Column-to-footing bearing transfer & dowels
  phiPnb_col_kN: number;
  phiPnb_ftg_kN: number;
  passesColumnBearing: boolean;
  As_dowel_min_mm2: number;
  passesSoilCover: boolean;
  warningsFa: string[];
  warningsEn: string[];
}

export function analyzeRcFootingLab17(input: RcFootingLab17Input): RcFootingLab17Result {
  const B = Math.max(0.8, input.B_m);
  const L = Math.max(0.8, input.L_m);
  const h = Math.max(250, input.h_mm);
  const cover = Math.max(40, input.clearCover_mm);
  // Average effective depth accounting for cover + 1 bar dia (assumed ~18 mm)
  const d_mm = Math.max(150, h - cover - 20);
  const d_m = d_mm / 1000;
  const c1 = Math.max(250, input.c1_mm);
  const c2 = Math.max(250, input.c2_mm);
  const c1_m = c1 / 1000;
  const c2_m = c2 / 1000;

  const PD = Math.max(10, input.PD_kN);
  const PL = Math.max(0, input.PL_kN);
  const Ps = PD + PL;
  const Pu = Math.max(1.4 * PD, 1.2 * PD + 1.6 * PL);
  const Ms = Math.max(0, input.Ms_kNm);
  const qAll = Math.max(30, input.qAll_kPa);
  const fc = clamp(input.fc_MPa, 20, 60);
  const fcCol = clamp(input.fcCol_MPa, 20, 80);
  const fy = clamp(input.fy_MPa, 300, 550);

  // Geotechnical service bearing check
  const eccentricity_m = Ms / Ps;
  const inMiddleThird = eccentricity_m <= L / 6;
  const qAvg = Ps / (B * L);
  const qMax_service_kPa = inMiddleThird
    ? qAvg * (1 + (6 * eccentricity_m) / L)
    : (2 * Ps) / (3 * B * Math.max(0.1, L / 2 - eccentricity_m));
  const qMin_service_kPa = inMiddleThird ? qAvg * (1 - (6 * eccentricity_m) / L) : 0;
  const bearingDcr = qMax_service_kPa / qAll;
  const passesBearing = bearingDcr <= 1.0 && inMiddleThird;

  // Factored net upward pressure (uniform benchmark; conservative uplift multiplier when Ms > 0)
  const qu_net_kPa = (Pu / (B * L)) * (1 + (2 * eccentricity_m) / L);
  const sqrtFc = Math.sqrt(fc);

  // One-way beam shear at distance d from column face along L
  const cantL = Math.max(0, (L - c1_m) / 2);
  const xShear1 = Math.max(0, cantL - d_m);
  const Vu1_kN = qu_net_kPa * B * xShear1;
  const phiVc1_kN = (0.75 * 0.17 * sqrtFc * (B * 1000) * d_mm) / 1000;
  const oneWayShearDcr = phiVc1_kN > 1e-6 ? Vu1_kN / phiVc1_kN : 9.99;
  const passesOneWayShear = oneWayShearDcr <= 1.0;

  // Two-way punching shear at d/2 around column
  const b0_mm = 2 * (c1 + d_mm) + 2 * (c2 + d_mm);
  const punchArea_m2 = ((c1 + d_mm) / 1000) * ((c2 + d_mm) / 1000);
  const Vup_kN = Math.max(0, Pu - (Pu / (B * L)) * punchArea_m2);
  const betaCol = Math.max(c1, c2) / Math.min(c1, c2);
  const lambdaS = Math.min(1.0, Math.sqrt(2 / (1 + 0.004 * d_mm)));
  const vcPunch =
    Math.min(0.33, 0.17 * (1 + 2 / betaCol), 0.083 * ((40 * d_mm) / b0_mm + 2)) * lambdaS * sqrtFc;
  const phiVcp_kN = (0.75 * vcPunch * b0_mm * d_mm) / 1000;
  const punchingDcr = phiVcp_kN > 1e-6 ? Vup_kN / phiVcp_kN : 9.99;
  const passesPunching = punchingDcr <= 1.0;

  // Flexural steel sizing at column face (exact Whitney quadratic for rectangular strip)
  const solveFlexureSteel = (Mu_kNm: number, width_mm: number): number => {
    const Rn = (Mu_kNm * 1e6) / (0.9 * width_mm * d_mm * d_mm);
    const term = 1 - (2 * Rn) / (0.85 * fc);
    if (term <= 0.05) {
      return (0.85 * fc * width_mm * d_mm * 0.5) / fy;
    }
    const rhoReq = ((0.85 * fc) / fy) * (1 - Math.sqrt(term));
    return Math.max(0, rhoReq * width_mm * d_mm);
  };

  const Mu_long_kNm = (qu_net_kPa * B * cantL * cantL) / 2;
  const As_long_req_mm2 = solveFlexureSteel(Mu_long_kNm, B * 1000);
  const As_long_min_mm2 = 0.0018 * (B * 1000) * h;
  const As_long_design_mm2 = Math.max(As_long_req_mm2, As_long_min_mm2);

  const cantB = Math.max(0, (B - c2_m) / 2);
  const Mu_short_kNm = (qu_net_kPa * L * cantB * cantB) / 2;
  const As_short_req_mm2 = solveFlexureSteel(Mu_short_kNm, L * 1000);
  const As_short_min_mm2 = 0.0018 * (L * 1000) * h;
  const As_short_design_mm2 = Math.max(As_short_req_mm2, As_short_min_mm2);

  // Column-to-footing bearing transfer (ACI 318-19 §22.8) & minimum dowels (0.005 Ag_col)
  const A1 = c1 * c2;
  const A2 = B * 1000 * (L * 1000);
  const confinementMult = Math.min(2.0, Math.sqrt(A2 / A1));
  const phiPnb_col_kN = (0.65 * 0.85 * fcCol * A1) / 1000;
  const phiPnb_ftg_kN = (0.65 * 0.85 * fc * A1 * confinementMult) / 1000;
  const passesColumnBearing = Math.min(phiPnb_col_kN, phiPnb_ftg_kN) >= Pu;
  const As_dowel_min_mm2 = 0.005 * A1;
  const passesSoilCover = cover >= 75;

  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  if (!inMiddleThird) {
    warningsFa.push(`خروج از مرکزیت بار (${eccentricity_m.toFixed(2)} m) از هسته یک‌سوم میانی (L/6 = ${(L / 6).toFixed(2)} m) خارج شد؛ بخشی از پی جداشدگی (کشش خاک) دارد.`);
    warningsEn.push(`Eccentricity (${eccentricity_m.toFixed(2)} m) exceeds kern L/6 (${(L / 6).toFixed(2)} m); partial footing uplift occurs.`);
  }
  if (bearingDcr > 1.0) {
    warningsFa.push(`تنش بهره‌برداری خاک (${qMax_service_kPa.toFixed(0)} kPa) از ظرفیت مجاز (${qAll.toFixed(0)} kPa) بیشتر است؛ ابعاد پلان B×L را بزرگ‌تر کنید.`);
    warningsEn.push(`Service soil pressure (${qMax_service_kPa.toFixed(0)} kPa) exceeds allowable q_all (${qAll.toFixed(0)} kPa); enlarge B×L.`);
  }
  if (!passesPunching) {
    warningsFa.push(`برش پانچ دوطرفه (${Vup_kN.toFixed(0)} kN) از ظرفیت پی (${phiVcp_kN.toFixed(0)} kN) بیشتر است؛ ضخامت پی h را افزایش دهید.`);
    warningsEn.push(`Two-way punching shear (${Vup_kN.toFixed(0)} kN) exceeds capacity (${phiVcp_kN.toFixed(0)} kN); increase footing thickness h.`);
  }
  if (!passesOneWayShear) {
    warningsFa.push(`برش یک‌طرفه (${Vu1_kN.toFixed(0)} kN) از ظرفیت (${phiVc1_kN.toFixed(0)} kN) بیشتر است؛ ضخامت پی h را افزایش دهید.`);
    warningsEn.push(`One-way beam shear (${Vu1_kN.toFixed(0)} kN) exceeds capacity (${phiVc1_kN.toFixed(0)} kN); increase footing thickness h.`);
  }
  if (!passesSoilCover) {
    warningsFa.push('پوشش بتنی زیر آرماتور پی در تماس با خاک طبق ACI 318 و مبحث نهم حداقل ۷۵ میلی‌متر (روی بتن مگر) است.');
    warningsEn.push('Minimum concrete cover for footings cast against soil is 75 mm per ACI 318.');
  }

  return {
    Ps_kN: Ps,
    Pu_kN: Pu,
    d_mm,
    eccentricity_m,
    inMiddleThird,
    qMax_service_kPa,
    qMin_service_kPa,
    bearingDcr,
    passesBearing,
    qu_net_kPa,
    Vu1_kN,
    phiVc1_kN,
    oneWayShearDcr,
    passesOneWayShear,
    b0_mm,
    Vup_kN,
    phiVcp_kN,
    punchingDcr,
    passesPunching,
    Mu_long_kNm,
    As_long_req_mm2,
    As_long_min_mm2,
    As_long_design_mm2,
    Mu_short_kNm,
    As_short_design_mm2,
    phiPnb_col_kN,
    phiPnb_ftg_kN,
    passesColumnBearing,
    As_dowel_min_mm2,
    passesSoilCover,
    warningsFa,
    warningsEn,
  };
}
