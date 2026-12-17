/**
 * Phase 11 (ST-18): Steel Design Software, BIM & Independent Hand-Verification Engine
 * Pure TypeScript analytical engine — zero React/DOM dependencies, strict SI units (kN, m, mm, MPa).
 * Covers:
 *  1. Hand Calculation vs. Software Output Audit (Virtual Lab #23 — 6 injected modeling bugs)
 *  2. Global Building Model Sanity Checks (ΣRz gravity, ELF/RSA base shear, 90% modal mass, solver lost digits)
 *  3. Steel Software Ecosystem Catalog & Project-to-Tool Stack Matcher (8 canonical tools)
 *  4. Pre-Modeling & Post-Processing 10-Gate Engineering QA Auditor
 */

export type AuditMemberKind = 'beam_ltb' | 'column_buckling' | 'moment_girder';

export type SoftwareBugScenarioId =
  | 'NONE'
  | 'LB_SET_TO_ZERO'
  | 'LB_FULL_SPAN'
  | 'K_PINNED_ON_SWAY'
  | 'CB_OVERESTIMATED'
  | 'WRONG_END_RELEASE'
  | 'UNIT_SLIP_LOAD';

export interface HandVsSoftwareAuditInput {
  memberKind: AuditMemberKind;
  /** Span L (for beams/girders) or story height H (for columns) in meters */
  spanOrHeightM: number;
  /** True physical unbraced length Lb in meters (beams/girders) */
  trueUnbracedLbM: number;
  /** True effective length factor K (columns) */
  trueEffectiveK: number;
  /** True moment gradient factor Cb (beams/girders) */
  trueCb: number;
  /** Factored UDL wu (kN/m) for beams/girders OR factored axial Pu (kN) for columns */
  factoredLoad: number;
  /** Modeling bug injected into the software run */
  injectedBug: SoftwareBugScenarioId;
}

export type AuditVerdict =
  | 'VERIFIED_MATCH'
  | 'CONSERVATIVE_MISMATCH'
  | 'UNSAFE_MODEL_ERROR';

export interface HandVsSoftwareAuditResult {
  sectionLabel: string;
  demandUnit: 'kN·m' | 'kN';
  handDemand: number;
  handCapacity: number;
  handDcr: number;
  handPasses: boolean;
  softwareDemand: number;
  softwareCapacity: number;
  softwareDcr: number;
  softwarePasses: boolean;
  pctErrorDemand: number;
  pctErrorCapacity: number;
  pctErrorDcr: number;
  absErrorDcrPct: number;
  /** True when software reports DCR <= 1.00 while true hand check fails DCR > 1.00 */
  isFalsePass: boolean;
  auditVerdict: AuditVerdict;
  governingParameterHandFa: string;
  governingParameterHandEn: string;
  governingParameterSoftFa: string;
  governingParameterSoftEn: string;
  rootCauseFa: string;
  rootCauseEn: string;
  fixActionFa: string;
  fixActionEn: string;
}

interface BeamSectionProps {
  label: string;
  fyMpa: number;
  eMpa: number;
  sxMm3: number;
  zxMm3: number;
  ryMm: number;
  rtsMm: number;
  jMm4: number;
  h0Mm: number;
}

const IPE360_PROPS: BeamSectionProps = {
  label: 'IPE 360 (ST37, Fy = 240 MPa)',
  fyMpa: 240,
  eMpa: 200000,
  sxMm3: 904e3,
  zxMm3: 1019e3,
  ryMm: 37.9,
  rtsMm: 44.3,
  jMm4: 37.3e4,
  h0Mm: 347.3,
};

const W310X97_PROPS: BeamSectionProps = {
  label: 'W310×97 (A992, Fy = 345 MPa)',
  fyMpa: 345,
  eMpa: 200000,
  sxMm3: 1440e3,
  zxMm3: 1590e3,
  ryMm: 76.7,
  rtsMm: 84.5,
  jMm4: 91.2e4,
  h0Mm: 292.6,
};

const HEB260_COL = {
  label: 'HEB 260 (ST37, Fy = 240 MPa)',
  fyMpa: 240,
  eMpa: 200000,
  areaMm2: 11840,
  ryMm: 65.8,
};

function assertFinitePositive(name: string, val: number, min = 1e-9, max = 1e9): void {
  if (!Number.isFinite(val) || val < min || val > max) {
    throw new Error(`Invalid input ${name}: must be finite in [${min}, ${max}]`);
  }
}

/** Exact AISC 360-22 Chapter F2 LRFD flexural design strength phi*Mn (kN*m) */
function computeAiscBeamPhiMnKnm(sec: BeamSectionProps, lbM: number, cb: number): {
  phiMnKnm: number;
  lpM: number;
  lrM: number;
  zone: 'Z1_PLASTIC' | 'Z2_INELASTIC_LTB' | 'Z3_ELASTIC_LTB';
} {
  const { fyMpa, eMpa, sxMm3, zxMm3, ryMm, rtsMm, jMm4, h0Mm } = sec;
  const mpKnm = (fyMpa * zxMm3) / 1e6;
  const mrKnm = (0.7 * fyMpa * sxMm3) / 1e6;
  const lpM = (1.76 * ryMm * Math.sqrt(eMpa / fyMpa)) / 1000;
  const jcOverSh = jMm4 / (sxMm3 * h0Mm);
  const ratioStress = (0.7 * fyMpa) / eMpa;
  const lrM =
    (1.95 *
      rtsMm *
      (eMpa / (0.7 * fyMpa)) *
      Math.sqrt(jcOverSh + Math.sqrt(jcOverSh * jcOverSh + 6.76 * ratioStress * ratioStress))) /
    1000;

  let mnKnm = mpKnm;
  let zone: 'Z1_PLASTIC' | 'Z2_INELASTIC_LTB' | 'Z3_ELASTIC_LTB' = 'Z1_PLASTIC';

  if (lbM <= lpM) {
    mnKnm = mpKnm;
    zone = 'Z1_PLASTIC';
  } else if (lbM <= lrM) {
    const raw = cb * (mpKnm - (mpKnm - mrKnm) * ((lbM - lpM) / (lrM - lpM)));
    mnKnm = Math.min(mpKnm, raw);
    zone = 'Z2_INELASTIC_LTB';
  } else {
    const lbMm = lbM * 1000;
    const slend = lbMm / rtsMm;
    const fcrMpa =
      ((cb * Math.PI * Math.PI * eMpa) / (slend * slend)) *
      Math.sqrt(1 + 0.078 * jcOverSh * slend * slend);
    mnKnm = Math.min(mpKnm, (fcrMpa * sxMm3) / 1e6);
    zone = 'Z3_ELASTIC_LTB';
  }

  return { phiMnKnm: 0.9 * mnKnm, lpM, lrM, zone };
}

/** Exact AISC 360-22 Chapter E3 LRFD flexural buckling capacity phi*Pn (kN) */
function computeAiscColPhiPnKn(heightM: number, kFactor: number): {
  phiPnKn: number;
  slenderness: number;
  fcrMpa: number;
} {
  const { fyMpa, eMpa, areaMm2, ryMm } = HEB260_COL;
  const slenderness = (kFactor * heightM * 1000) / ryMm;
  const feMpa = (Math.PI * Math.PI * eMpa) / (slenderness * slenderness);
  const limit = 4.71 * Math.sqrt(eMpa / fyMpa);
  const fcrMpa = slenderness <= limit ? Math.pow(0.658, fyMpa / feMpa) * fyMpa : 0.877 * feMpa;
  const phiPnKn = (0.9 * fcrMpa * areaMm2) / 1000;
  return { phiPnKn, slenderness, fcrMpa };
}

export function computeHandVsSoftwareAudit(
  input: HandVsSoftwareAuditInput
): HandVsSoftwareAuditResult {
  assertFinitePositive('spanOrHeightM', input.spanOrHeightM, 1.5, 25);
  assertFinitePositive('trueUnbracedLbM', input.trueUnbracedLbM, 0.01, 25);
  assertFinitePositive('trueEffectiveK', input.trueEffectiveK, 0.5, 3.5);
  assertFinitePositive('trueCb', input.trueCb, 1.0, 2.5);
  assertFinitePositive('factoredLoad', input.factoredLoad, 1, 50000);

  const L = input.spanOrHeightM;
  const lbTrue = Math.min(input.trueUnbracedLbM, L);

  let sectionLabel = IPE360_PROPS.label;
  let demandUnit: 'kN·m' | 'kN' = 'kN·m';
  let handDemand = 0;
  let handCapacity = 0;
  let softwareDemand = 0;
  let softwareCapacity = 0;

  let governingParameterHandFa = '';
  let governingParameterHandEn = '';
  let governingParameterSoftFa = '';
  let governingParameterSoftEn = '';
  let rootCauseFa = '';
  let rootCauseEn = '';
  let fixActionFa = '';
  let fixActionEn = '';

  if (input.memberKind === 'beam_ltb') {
    sectionLabel = IPE360_PROPS.label;
    demandUnit = 'kN·m';
    handDemand = (input.factoredLoad * L * L) / 8;
    const handLtb = computeAiscBeamPhiMnKnm(IPE360_PROPS, lbTrue, input.trueCb);
    handCapacity = handLtb.phiMnKnm;
    governingParameterHandFa = `L_b = ${lbTrue.toFixed(2)} m، C_b = ${input.trueCb.toFixed(2)} (L_p = ${handLtb.lpM.toFixed(2)} m)`;
    governingParameterHandEn = `Lb = ${lbTrue.toFixed(2)} m, Cb = ${input.trueCb.toFixed(2)} (Lp = ${handLtb.lpM.toFixed(2)} m)`;

    // Default clean software = exact hand match (+0.2% mesh/discretization noise)
    softwareDemand = handDemand * 1.002;
    softwareCapacity = handCapacity;
    governingParameterSoftFa = governingParameterHandFa;
    governingParameterSoftEn = governingParameterHandEn;

    if (input.injectedBug === 'LB_SET_TO_ZERO') {
      const softLtb = computeAiscBeamPhiMnKnm(IPE360_PROPS, 0.01, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `L_b = 0.01 m (مهار جانبی پیوسته فرضی — خطا!)`;
      governingParameterSoftEn = `Lb = 0.01 m (false continuous bracing!)`;
      rootCauseFa =
        'نرم‌افزار به دلیل وجود دال غیرمرکب یا تعریف پیش‌فرض L_b ≈ 0، بال فشاری را پیوسته مهارشده فرض کرده و از کمانش پیچشی–جانبی (LTB) چشم‌پوشی نموده است.';
      rootCauseEn =
        'Software assumed continuous compression-flange bracing (Lb ≈ 0) from a non-composite deck override, ignoring Lateral-Torsional Buckling (LTB).';
      fixActionFa =
        'در Design Overwrites مقدار طول مهارنشده واقعی بال فشاری L_b (فاصله تیرهای فرعی یا لاپه‌ها) را صریحاً وارد و قفل کنید.';
      fixActionEn =
        'Explicitly assign true unbraced length Lb (secondary beam/purlin spacing) in Steel Frame Design Overwrites.';
    } else if (input.injectedBug === 'LB_FULL_SPAN') {
      const softLtb = computeAiscBeamPhiMnKnm(IPE360_PROPS, L, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `L_b = ${L.toFixed(2)} m (کل دهانه بدون مهار میانی)`;
      governingParameterSoftEn = `Lb = ${L.toFixed(2)} m (full span, ignoring mid-bracing)`;
      rootCauseFa =
        'تیرهای فرعی یا مهاربندهای بال فشاری در مدل تحلیلی به گره مشترک تیر اصلی متصل نشده‌اند، بنابراین نرم‌افزار کل دهانه L را طول مهارنشده در نظر گرفته است.';
      rootCauseEn =
        'Secondary beams were not meshed/connected at shared nodes, so the solver defaulted Lb to full span L.';
      fixActionFa =
        'تیر اصلی را در محل تلاقی تیرهای فرعی تقسیم (Divide/Auto-Mesh) کنید یا نسبت L_b/L را در تنظیمات طراحی تصحیح نمایید.';
      fixActionEn =
        'Connect bracing nodes properly or set the unbraced length ratio Lb/L in design overwrites.';
    } else if (input.injectedBug === 'CB_OVERESTIMATED') {
      const softLtb = computeAiscBeamPhiMnKnm(IPE360_PROPS, lbTrue, 2.27);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `L_b = ${lbTrue.toFixed(2)} m، C_b = 2.27 (تنظیم دستی غلط!)`;
      governingParameterSoftEn = `Lb = ${lbTrue.toFixed(2)} m, Cb = 2.27 (wrong manual override!)`;
      rootCauseFa =
        'ضریب گرادیان لنگر C_b = 2.27 (مربوط به انحنای مضاعف قاب خمشی) به اشتباه روی تیر ساده با بار گسترده که C_b واقعی آن 1.14 است قفل شده است.';
      rootCauseEn =
        'A reverse-curvature override (Cb = 2.27) was left on a simply supported UDL beam whose true Cb is 1.14, overstating LTB resistance.';
      fixActionFa =
        'تنظیم دستی C_b را به محاسبه خودکار نرم‌افزار (یا مقدار محافظه‌کارانه 1.0 تا 1.14) برگردانید و با رابطه AISC F1-1 چک دستی کنید.';
      fixActionEn =
        'Reset Cb overwrite to auto-calculated (or conservative 1.0–1.14) and verify via AISC Eq. F1-1.';
    } else if (input.injectedBug === 'UNIT_SLIP_LOAD') {
      softwareDemand = handDemand / 1.4;
      softwareCapacity = handCapacity;
      governingParameterSoftFa = `بار بدون ضریب بهره‌برداری (w/1.40) در کنترل LRFD!`;
      governingParameterSoftEn = `Unfactored service load (w/1.40) sent to LRFD check!`;
      rootCauseFa =
        'ترکیب بار بهره‌برداری (ASD: D+L) به اشتباه در لیست ترکیب‌های طراحی مقاومت نهایی (LRFD) قرار گرفته یا ضریب تبدیل واحد نیرو اشتباه وارد شده است.';
      rootCauseEn =
        'An unfactored service combination (or mis-scaled force unit) was assigned to the LRFD strength design combo list, under-reporting Mu by ~29%.';
      fixActionFa =
        'فهرست Load Combinations طراحی را با ASCE 7 / مبحث ششم تطبیق دهید و واحدهای ورودی (kN, m) را پیش از اجرا قفل کنید.';
      fixActionEn =
        'Audit Strength Design Load Combinations against ASCE 7 / Part 6 and verify base force/length units.';
    } else if (input.injectedBug === 'WRONG_END_RELEASE') {
      // Accidental fixed end assumed instead of true pin -> midspan drops to wL^2/24, end = wL^2/12 (-33% peak vs simple!)
      softwareDemand = (input.factoredLoad * L * L) / 12;
      softwareCapacity = handCapacity;
      governingParameterSoftFa = `تکیه‌گاه گیردار پیش‌فرض بدون آزادسازی M33 (wL²/12)`;
      governingParameterSoftEn = `Default fixed ends without M33 pin release (wL²/12)`;
      rootCauseFa =
        'تیر فرعی با اتصال ساده کارگاهی در مدل تحلیلی بدون رهاسازی لنگر انتهایی (End Moment Release M33) مدل شده و لنگر وسط دهانه به اشتباه ۳۳٪ کمتر محاسبه شده است.';
      rootCauseEn =
        'A simple-shear beam was modeled without M33 end-moment releases, artificially pulling moment into supports and under-reporting design moment by 33%.';
      fixActionFa =
        'برای تمام تیرهای با اتصال ساده برشی، آزادسازی خمشی M33 در هر دو انتها را اعمال کنید (و ناپایداری موضعی را چک نمایید).';
      fixActionEn =
        'Assign M33 moment releases at both ends of simple shear beams and verify rotational stability.';
    } else if (input.injectedBug === 'K_PINNED_ON_SWAY') {
      // On beam mode, treat K bug as applying wrong K=1.0 check note -> minor impact; still compute cleanly
      const softLtb = computeAiscBeamPhiMnKnm(IPE360_PROPS, lbTrue * 0.72, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `ضریب طول مؤثر پیچشی K_z = 0.72 فرضی (نامحافظه‌کارانه)`;
      governingParameterSoftEn = `Assumed warping restraint Kz = 0.72 (unconservative)`;
      rootCauseFa =
        'اعمال ضریب کاهش طول مؤثر پیچشی کمتر از ۱.۰ برای تیر بدون مهار پیچشی واقعی در تکیه‌گاه، ظرفیت LTB را غیرواقعی افزایش داده است.';
      rootCauseEn =
        'Assigning an effective-length reduction below 1.0 without real warping restraint inflated LTB capacity.';
      fixActionFa =
        'برای تیرهای معمولی ضریب طول مؤثر مهارنشده را برابر ۱.۰ نگه دارید مگر اینکه جزئیات مهار پیچشی کامل اجرا شود.';
      fixActionEn =
        'Keep effective length factor at 1.0 for standard flexural members unless full warping restraint is detailed.';
    }
  } else if (input.memberKind === 'column_buckling') {
    sectionLabel = HEB260_COL.label;
    demandUnit = 'kN';
    handDemand = input.factoredLoad;
    const handCol = computeAiscColPhiPnKn(L, input.trueEffectiveK);
    handCapacity = handCol.phiPnKn;
    governingParameterHandFa = `K = ${input.trueEffectiveK.toFixed(2)}، KL/r_y = ${handCol.slenderness.toFixed(1)} (F_cr = ${handCol.fcrMpa.toFixed(1)} MPa)`;
    governingParameterHandEn = `K = ${input.trueEffectiveK.toFixed(2)}, KL/ry = ${handCol.slenderness.toFixed(1)} (Fcr = ${handCol.fcrMpa.toFixed(1)} MPa)`;

    softwareDemand = handDemand * 1.001;
    softwareCapacity = handCapacity;
    governingParameterSoftFa = governingParameterHandFa;
    governingParameterSoftEn = governingParameterHandEn;

    if (input.injectedBug === 'K_PINNED_ON_SWAY') {
      const softCol = computeAiscColPhiPnKn(L, 1.0);
      softwareDemand = handDemand;
      softwareCapacity = softCol.phiPnKn;
      governingParameterSoftFa = `K = 1.00 پیش‌فرض (بدون تحلیل مستقیم!)، KL/r_y = ${softCol.slenderness.toFixed(1)}`;
      governingParameterSoftEn = `Default K = 1.00 (without Direct Analysis!), KL/ry = ${softCol.slenderness.toFixed(1)}`;
      rootCauseFa =
        'نرم‌افزار برای ستون قاب خمشی بدون مهاربند، ضریب پیش‌فرض K = 1.0 را به‌کار برده در حالی که کاهش سختی 0.80τbEI و بارهای فرضی روش تحلیل مستقیم فعال نشده است!';
      rootCauseEn =
        'Software used K = 1.0 on an unbraced sway column without activating AISC Direct Analysis stiffness reduction (0.80τbEI) and notional loads.';
      fixActionFa =
        'یا روش تحلیل مستقیم (Direct Analysis + 0.80τbEI + P–Δ) را فعال کنید یا ضریب واقعی K قاب نامهاربندی‌شده (نمودار جکسون–مورلند) را وارد نمایید.';
      fixActionEn =
        'Either activate full AISC Direct Analysis (0.80τbEI, notional loads, P–Δ) or assign the true sway effective length factor K.';
    } else if (input.injectedBug === 'LB_SET_TO_ZERO') {
      const softCol = computeAiscColPhiPnKn(L * 0.5, input.trueEffectiveK);
      softwareDemand = handDemand;
      softwareCapacity = softCol.phiPnKn;
      governingParameterSoftFa = `طول آزاد نصف‌شده به دلیل گره میانی بی‌مهار (L/2)`;
      governingParameterSoftEn = `Unbraced height halved by an unbraced dummy node (L/2)`;
      rootCauseFa =
        'قرار دادن یک گره میانی روی ستون (برای اتصال راه‌پله یا بار جانبی) باعث شده نرم‌افزار به اشتباه طول آزاد ستون را نصف ارتفاع طبقه فرض کند!';
      rootCauseEn =
        'Inserting an intermediate node on the column caused the design module to split the unbraced length to H/2 despite having no real lateral brace.';
      fixActionFa =
        'ضریب Unbraced Length Ratio ستون را به ارتفاع کامل بین دو مهار واقعی (2.0 برای هر نیم‌قطعه) اصلاح کنید.';
      fixActionEn =
        'Override the column unbraced length ratio to span the full distance between real lateral brace points.';
    } else if (input.injectedBug === 'LB_FULL_SPAN') {
      const softCol = computeAiscColPhiPnKn(L * 1.25, input.trueEffectiveK);
      softwareDemand = handDemand;
      softwareCapacity = softCol.phiPnKn;
      governingParameterSoftFa = `طول کمانشی ۱.۲۵ برابر ارتفاع واقعی طبقه`;
      governingParameterSoftEn = `Buckling height overstated by 1.25× true story height`;
      rootCauseFa =
        'عدم شناسایی تکیه‌گاه جانبی دیافراگم در تراز میانی باعث افزایش غیرواقعی طول کمانشی و رد شدن کاذب ستون شده است.';
      rootCauseEn =
        'Missing diaphragm bracing recognition inflated column buckling length, causing a conservative false failure.';
      fixActionFa =
        'ترازهای مهاربندی جانبی واقعی را در هندسه مدل و گزارش طراحی ستون بازبینی کنید.';
      fixActionEn =
        'Verify real lateral bracing elevations in the column design summary.';
    } else if (input.injectedBug === 'UNIT_SLIP_LOAD') {
      softwareDemand = handDemand * 0.72;
      softwareCapacity = handCapacity;
      governingParameterSoftFa = `ضریب وزن خودی SW = 0 یا بار ثقلی ناقص (-28%)`;
      governingParameterSoftEn = `Self-weight multiplier SW = 0 or missing floor load (-28%)`;
      rootCauseFa =
        'ضریب وزن خودی در الگوی بار مرده صفر گذاشته شده یا بخشی از مساحت بارگیر به اشتباه با واحد غلط وارد شده و بار محوری ستون ۲۸٪ کمتر از واقعیت است.';
      rootCauseEn =
        'Dead-load self-weight multiplier was set to 0 or tributary area load had a unit slip, under-predicting Pu by 28%.';
      fixActionFa =
        'مجموع واکنش‌های قائم تکیه‌گاهی (ΣRz) را در گام اول با محاسبه دستی وزن کل ساختمان کنترل کنید.';
      fixActionEn =
        'Verify global vertical base reactions (ΣRz) against hand-calculated total building weight before member design.';
    } else if (input.injectedBug === 'WRONG_END_RELEASE') {
      const softCol = computeAiscColPhiPnKn(L, Math.max(2.1, input.trueEffectiveK * 1.25));
      softwareDemand = handDemand;
      softwareCapacity = softCol.phiPnKn;
      governingParameterSoftFa = `آزادسازی اشتباه گره بالای ستون (رفتار کنسول K ≥ 2.1)`;
      governingParameterSoftEn = `Accidental moment release at column top (cantilever K ≥ 2.1)`;
      rootCauseFa =
        'رهاسازی انتهایی تیرهای قاب خمشی متصل به ستون باعث از بین رفتن صلبیت گره و جهش ضریب طول مؤثر K شده است.';
      rootCauseEn =
        'Accidental beam end-releases eliminated frame joint restraint, spiking effective length factor K.';
      fixActionFa =
        'جدول End Releases اعضای قاب خمشی را بررسی و رهاسازی‌های ناخواسته را حذف کنید.';
      fixActionEn =
        'Audit frame member End Releases and remove unintended pins from moment-frame joints.';
    } else if (input.injectedBug === 'CB_OVERESTIMATED') {
      const softCol = computeAiscColPhiPnKn(L, Math.max(0.65, input.trueEffectiveK * 0.75));
      softwareDemand = handDemand;
      softwareCapacity = softCol.phiPnKn;
      governingParameterSoftFa = `کاهش غیرمجاز K = ${(Math.max(0.65, input.trueEffectiveK * 0.75)).toFixed(2)} با فرض صلبیت بی‌نهایت تیرها`;
      governingParameterSoftEn = `Unjustified K = ${(Math.max(0.65, input.trueEffectiveK * 0.75)).toFixed(2)} assuming infinitely rigid beams`;
      rootCauseFa =
        'استفاده از ضریب طول مؤثر تئوری (مثل 0.65 یا کاهش‌یافته) بدون لحاظ انعطاف‌پذیری واقعی تیرها و تکیه‌گاه پی، ظرفیت ستون را بیش‌برآورد کرده است.';
      rootCauseEn =
        'Using reduced theoretical K values without accounting for finite beam and base-plate flexibility overstated column strength.';
      fixActionFa =
        'ضریب K واقعی را از نسبت سختی G_A و G_B (با G_base ≥ 1.0 برای صفحه‌ستون گیردار) یا روش تحلیل مستقیم تعیین کنید.';
      fixActionEn =
        'Compute K from real joint stiffness ratios GA, GB (using G_base ≥ 1.0 for fixed bases) or use Direct Analysis.';
    }
  } else {
    // moment_girder (W310x97 fixed-end frame girder)
    sectionLabel = W310X97_PROPS.label;
    demandUnit = 'kN·m';
    handDemand = (input.factoredLoad * L * L) / 12; // Fixed-end negative moment governs over wL^2/24
    const handLtb = computeAiscBeamPhiMnKnm(W310X97_PROPS, lbTrue, input.trueCb);
    handCapacity = handLtb.phiMnKnm;
    governingParameterHandFa = `تیر قاب خمشی گیردار: M_u = wL²/12، L_b = ${lbTrue.toFixed(2)} m`;
    governingParameterHandEn = `Fixed moment girder: Mu = wL²/12, Lb = ${lbTrue.toFixed(2)} m`;

    softwareDemand = handDemand * 1.003;
    softwareCapacity = handCapacity;
    governingParameterSoftFa = governingParameterHandFa;
    governingParameterSoftEn = governingParameterHandEn;

    if (input.injectedBug === 'WRONG_END_RELEASE') {
      softwareDemand = (input.factoredLoad * L * L) / 8; // Accidental M33 release -> +50% peak moment at midspan!
      softwareCapacity = handCapacity;
      governingParameterSoftFa = `آزادسازی اشتباه M33 در دو سر تیر قاب خمشی (wL²/8 — خطای +50%)`;
      governingParameterSoftEn = `Accidental M33 pin release at both ends (wL²/8 — +50% error)`;
      rootCauseFa =
        'تیر اصلی قاب خمشی به اشتباه در هر دو انتها آزادسازی خمشی (Pin Release) گرفته و به جای انتقال لنگر به ستون‌ها (wL²/12)، مانند تیر ساده (wL²/8) عمل کرده است.';
      rootCauseEn =
        'A moment-frame girder accidentally received end M33 pin releases, losing frame action and spiking midspan moment by +50% to wL²/8.';
      fixActionFa =
        'آزادسازی‌های M33 تیرهای قاب خمشی را حذف کنید و شکل نمودار لنگر (لنگر منفی در تکیه‌گاه و مثبت در وسط دهانه) را کنترل نمایید.';
      fixActionEn =
        'Remove unintended M33 releases on moment-frame girders and visually verify negative end moments on the BMD.';
    } else if (input.injectedBug === 'LB_SET_TO_ZERO') {
      const softLtb = computeAiscBeamPhiMnKnm(W310X97_PROPS, 0.01, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `L_b = 0.01 m (نادیده‌گرفتن LTB بال پایینی در ناحیه لنگر منفی!)`;
      governingParameterSoftEn = `Lb = 0.01 m (ignoring bottom-flange LTB in negative-moment zone!)`;
      rootCauseFa =
        'دال سقف فقط بال بالایی را مهار می‌کند، اما در نزدیکی ستون (ناحیه لنگر منفی) بال پایینی در فشار است و بدون مهاربندی جانبی دچار LTB می‌شود!';
      rootCauseEn =
        'Floor slab braces only the top flange, whereas near column faces negative moment puts the unbraced bottom flange in compression!';
      fixActionFa =
        'برای بال پایینی تیر قاب خمشی (در ناحیه لنگر منفی)، L_b واقعی بین مهارهای بال پایینی را تنظیم کنید.';
      fixActionEn =
        'Set unbraced length Lb for bottom-flange compression in negative-moment regions near columns.';
    } else if (input.injectedBug === 'LB_FULL_SPAN') {
      const softLtb = computeAiscBeamPhiMnKnm(W310X97_PROPS, L, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `L_b = ${L.toFixed(2)} m (نادیده‌گرفتن مهارهای میانی)`;
      governingParameterSoftEn = `Lb = ${L.toFixed(2)} m (ignoring intermediate lateral braces)`;
      rootCauseFa =
        'طول مهارنشده در تنظیمات تیر به کل دهانه قفل شده و ظرفیت خمشی را بیش از حد کاهش داده است.';
      rootCauseEn =
        'Unbraced length defaulted to full span L, over-penalizing flexural capacity.';
      fixActionFa =
        'موقعیت مهاربندهای جانبی واقعی تیر را در مدل متصل و نسبت L_b را تصحیح کنید.';
      fixActionEn =
        'Connect actual lateral brace points and update unbraced length ratio Lb/L.';
    } else if (input.injectedBug === 'CB_OVERESTIMATED') {
      const softLtb = computeAiscBeamPhiMnKnm(W310X97_PROPS, lbTrue, 2.27);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `C_b = 2.27 قفل‌شده (نامحافظه‌کارانه)`;
      governingParameterSoftEn = `Locked Cb = 2.27 (unconservative)`;
      rootCauseFa =
        'قفل کردن C_b بالا روی کل دهانه تیر بدون بررسی نمودار لنگر ترکیب بار بحرانی باعث بیش‌برآورد ظرفیت شده است.';
      rootCauseEn =
        'Locking an elevated Cb across the full girder without verifying governing combo BMD overstated resistance.';
      fixActionFa =
        'محاسبه C_b را به حالت خودکار بر اساس لنگرهای یک‌چهارم دهانه (AISC F1-1) برگردانید.';
      fixActionEn =
        'Restore auto-computed Cb per AISC Eq. F1-1 for every load combination.';
    } else if (input.injectedBug === 'UNIT_SLIP_LOAD') {
      softwareDemand = handDemand / 1.4;
      softwareCapacity = handCapacity;
      governingParameterSoftFa = `بار بدون ضریب LRFD یا خطای تبدیل واحد (-28.6%)`;
      governingParameterSoftEn = `Unfactored load or unit slip (-28.6%)`;
      rootCauseFa =
        'خطای ضریب ترکیب بار یا تبدیل واحد (kN/m در برابر kgf/m) باعث کاهش غیرواقعی لنگر طراحی در نرم‌افزار شده است.';
      rootCauseEn =
        'Missing LRFD load factor or force-unit conversion slip reduced reported factored moment by 28.6%.';
      fixActionFa =
        'واحدهای مدل و ضرایب ترکیب بارها را قبل از اجرای طراحی ممیزی کنید.';
      fixActionEn =
        'Verify consistent SI units and factored strength combinations prior to design.';
    } else if (input.injectedBug === 'K_PINNED_ON_SWAY') {
      const softLtb = computeAiscBeamPhiMnKnm(W310X97_PROPS, lbTrue * 0.7, input.trueCb);
      softwareDemand = handDemand;
      softwareCapacity = softLtb.phiMnKnm;
      governingParameterSoftFa = `کاهش غیرواقعی طول مهارنشده به 0.7L_b`;
      governingParameterSoftEn = `Unrealistic unbraced length factor 0.7Lb`;
      rootCauseFa =
        'اعمال ضریب کاهنده غیرمستند روی طول مهارنشده تیر، ظرفیت کمانش جانبی را کاذب بالا برده است.';
      rootCauseEn =
        'Applying an undocumented reduction factor to unbraced length artificially inflated LTB strength.';
      fixActionFa =
        'ضریب طول مهارنشده را برابر ۱.۰ نگه دارید و از L_b هندسی واقعی استفاده کنید.';
      fixActionEn =
        'Keep unbraced length factor at 1.0 using true geometric brace spacing.';
    }
  }

  if (input.injectedBug === 'NONE') {
    rootCauseFa =
      'مدل نرم‌افزاری با فرضیات مهندسی (واحدها، رهاسازی انتهایی، طول L_b، ضریب K و C_b) کاملاً هم‌خوان است و اختلاف عددی کمتر از ۱٪ می‌باشد.';
    rootCauseEn =
      'Software setup aligns with engineering assumptions (units, releases, Lb, K, Cb); discrepancy stays well below 1%.';
    fixActionFa =
      'مستندسازی خروجی‌ها همراه با فایل حل دستی مستقل در دفترچه محاسبات پروژه مجاز است.';
    fixActionEn =
      'Document both software output and independent hand check in the project calculation package.';
  }

  const handDcr = handDemand / handCapacity;
  const softwareDcr = softwareDemand / softwareCapacity;
  const pctErrorDemand = ((softwareDemand - handDemand) / handDemand) * 100;
  const pctErrorCapacity = ((softwareCapacity - handCapacity) / handCapacity) * 100;
  const pctErrorDcr = ((softwareDcr - handDcr) / handDcr) * 100;
  const absErrorDcrPct = Math.abs(pctErrorDcr);

  const handPasses = handDcr <= 1.0;
  const softwarePasses = softwareDcr <= 1.0;
  const isFalsePass = softwarePasses && !handPasses;

  let auditVerdict: AuditVerdict = 'VERIFIED_MATCH';
  if (absErrorDcrPct > 5.0) {
    auditVerdict = softwareDcr < handDcr ? 'UNSAFE_MODEL_ERROR' : 'CONSERVATIVE_MISMATCH';
  }

  return {
    sectionLabel,
    demandUnit,
    handDemand,
    handCapacity,
    handDcr,
    handPasses,
    softwareDemand,
    softwareCapacity,
    softwareDcr,
    softwarePasses,
    pctErrorDemand,
    pctErrorCapacity,
    pctErrorDcr,
    absErrorDcrPct,
    isFalsePass,
    auditVerdict,
    governingParameterHandFa,
    governingParameterHandEn,
    governingParameterSoftFa,
    governingParameterSoftEn,
    rootCauseFa,
    rootCauseEn,
    fixActionFa,
    fixActionEn,
  };
}

// ============================================================================
// 2. GLOBAL MODEL EQUILIBRIUM, MODAL MASS & SOLVER STABILITY AUDITOR
// ============================================================================

export interface GlobalModelChecksInput {
  floorAreaM2: number;
  numStories: number;
  unitDeadKnM2: number;
  unitLiveKnM2: number;
  selfWeightPerFloorKn: number;
  softwareSumRzKn: number;
  seismicCoeffCs: number;
  softwareRsaBaseShearKn: number;
  modalMassSumXPct: number;
  modalMassSumYPct: number;
  solverLostDigits: number;
}

export interface GlobalModelChecksResult {
  handTotalGravityKn: number;
  handSeismicWeightKn: number;
  handElfBaseShearKn: number;
  gravityErrorPct: number;
  gravityStatus: 'PASS' | 'WARN' | 'FAIL';
  rsaToElfPct: number;
  requiredRsaScaleFactor: number;
  rsaScalingStatus: 'PASS' | 'NEEDS_SCALING';
  modalMassPass: boolean;
  solverConditionStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL_SINGULAR';
  overallModelPass: boolean;
  diagnosticsFa: string[];
  diagnosticsEn: string[];
}

export function computeGlobalModelChecks(
  input: GlobalModelChecksInput
): GlobalModelChecksResult {
  assertFinitePositive('floorAreaM2', input.floorAreaM2, 20, 50000);
  assertFinitePositive('numStories', input.numStories, 1, 120);
  assertFinitePositive('unitDeadKnM2', input.unitDeadKnM2, 0.5, 40);
  assertFinitePositive('unitLiveKnM2', input.unitLiveKnM2, 0, 40);
  assertFinitePositive('selfWeightPerFloorKn', input.selfWeightPerFloorKn, 0, 50000);
  assertFinitePositive('softwareSumRzKn', input.softwareSumRzKn, 1, 1e8);
  assertFinitePositive('seismicCoeffCs', input.seismicCoeffCs, 0.01, 0.6);
  assertFinitePositive('softwareRsaBaseShearKn', input.softwareRsaBaseShearKn, 1, 1e7);
  if (
    !Number.isFinite(input.modalMassSumXPct) ||
    input.modalMassSumXPct < 0 ||
    input.modalMassSumXPct > 100 ||
    !Number.isFinite(input.modalMassSumYPct) ||
    input.modalMassSumYPct < 0 ||
    input.modalMassSumYPct > 100
  ) {
    throw new Error('Modal mass participation percentages must be in [0, 100]');
  }
  if (!Number.isFinite(input.solverLostDigits) || input.solverLostDigits < 0 || input.solverLostDigits > 16) {
    throw new Error('solverLostDigits must be finite in [0, 16]');
  }

  const handTotalGravityKn =
    input.numStories *
    (input.floorAreaM2 * (input.unitDeadKnM2 + input.unitLiveKnM2) + input.selfWeightPerFloorKn);
  const handSeismicWeightKn =
    input.numStories * (input.floorAreaM2 * input.unitDeadKnM2 + input.selfWeightPerFloorKn);
  const handElfBaseShearKn = input.seismicCoeffCs * handSeismicWeightKn;

  const gravityErrorPct = ((input.softwareSumRzKn - handTotalGravityKn) / handTotalGravityKn) * 100;
  const absGravErr = Math.abs(gravityErrorPct);
  const gravityStatus: 'PASS' | 'WARN' | 'FAIL' =
    absGravErr <= 2.0 ? 'PASS' : absGravErr <= 5.0 ? 'WARN' : 'FAIL';

  const rsaToElfPct = (input.softwareRsaBaseShearKn / handElfBaseShearKn) * 100;
  const minRequiredRsaKn = 0.85 * handElfBaseShearKn;
  const requiredRsaScaleFactor =
    input.softwareRsaBaseShearKn < minRequiredRsaKn
      ? minRequiredRsaKn / input.softwareRsaBaseShearKn
      : 1.0;
  const rsaScalingStatus: 'PASS' | 'NEEDS_SCALING' =
    rsaToElfPct >= 85.0 ? 'PASS' : 'NEEDS_SCALING';

  const modalMassPass = input.modalMassSumXPct >= 90.0 && input.modalMassSumYPct >= 90.0;

  const solverConditionStatus: 'HEALTHY' | 'WARNING' | 'CRITICAL_SINGULAR' =
    input.solverLostDigits < 6
      ? 'HEALTHY'
      : input.solverLostDigits < 10
        ? 'WARNING'
        : 'CRITICAL_SINGULAR';

  const diagnosticsFa: string[] = [];
  const diagnosticsEn: string[] = [];

  if (gravityStatus === 'FAIL') {
    diagnosticsFa.push(
      `اختلاف واکنش قائم ΣRz برابر ${gravityErrorPct.toFixed(1)}% است (بیش از ۵٪) — ضریب وزن خودی SW، بارگذاری دال یا مساحت بارگیر را ممیزی کنید.`
    );
    diagnosticsEn.push(
      `Vertical base reaction ΣRz deviates by ${gravityErrorPct.toFixed(1)}% (> 5%) — audit self-weight multiplier, slab load assignments, and tributary areas.`
    );
  } else if (gravityStatus === 'WARN') {
    diagnosticsFa.push(
      `اختلاف واکنش قائم ΣRz برابر ${gravityErrorPct.toFixed(1)}% است (بین ۲ تا ۵٪) — وزن اتصالات، تیغه‌ها یا بازشوها را بازبینی نمایید.`
    );
    diagnosticsEn.push(
      `Vertical base reaction ΣRz deviates by ${gravityErrorPct.toFixed(1)}% (2–5%) — verify openings, partitions, and self-weight assumptions.`
    );
  } else {
    diagnosticsFa.push('تعادل قائم ΣRz با محاسبه دستی وزن کل ساختمان هم‌خوانی دارد (اختلاف ≤ ۲٪).');
    diagnosticsEn.push('Vertical equilibrium ΣRz matches independent hand gravity takeoff (≤ 2%).');
  }

  if (rsaScalingStatus === 'NEEDS_SCALING') {
    diagnosticsFa.push(
      `برش پایه طیفی (${rsaToElfPct.toFixed(1)}% برش استاتیکی) کمتر از حد ۸۵٪ است — ضریب هم‌پایه‌سازی ${requiredRsaScaleFactor.toFixed(3)} باید اعمال شود.`
    );
    diagnosticsEn.push(
      `RSA base shear (${rsaToElfPct.toFixed(1)}% of ELF) is below the 85% threshold — apply scale factor ${requiredRsaScaleFactor.toFixed(3)}.`
    );
  } else {
    diagnosticsFa.push(`برش پایه طیفی (${rsaToElfPct.toFixed(1)}% برش استاتیکی) شرط حداقل هم‌پایه‌سازی را ارضا می‌کند.`);
    diagnosticsEn.push(`RSA base shear (${rsaToElfPct.toFixed(1)}% of ELF) satisfies minimum dynamic scaling.`);
  }

  if (!modalMassPass) {
    diagnosticsFa.push(
      `مشارکت جرمی مدال (${input.modalMassSumXPct.toFixed(1)}% / ${input.modalMassSumYPct.toFixed(1)}%) کمتر از ۹۰٪ است — تعداد مدها را افزایش دهید یا از بردارهای Ritz استفاده کنید.`
    );
    diagnosticsEn.push(
      `Modal mass participation (${input.modalMassSumXPct.toFixed(1)}% / ${input.modalMassSumYPct.toFixed(1)}%) is below 90% — increase mode count or switch to Ritz vectors.`
    );
  } else {
    diagnosticsFa.push('مشارکت جرمی مدال در هر دو امتداد X و Y حداقل ۹۰٪ آیین‌نامه‌ای را تأمین می‌کند.');
    diagnosticsEn.push('Modal mass participation exceeds the 90% code requirement in both X and Y directions.');
  }

  if (solverConditionStatus === 'CRITICAL_SINGULAR') {
    diagnosticsFa.push(
      `هشدار بحرانی ماتریس سختی (${input.solverLostDigits.toFixed(1)} رقم از دست رفته ≥ 10) — مکانیزم ناپایدار، گره رها یا آزادسازی مضاعف (Double Release) وجود دارد!`
    );
    diagnosticsEn.push(
      `Critical stiffness ill-conditioning (${input.solverLostDigits.toFixed(1)} lost digits ≥ 10) — unstable mechanism, detached node, or double pin release detected!`
    );
  } else if (solverConditionStatus === 'WARNING') {
    diagnosticsFa.push(
      `هشدار بدوضعی عددی (${input.solverLostDigits.toFixed(1)} رقم از دست رفته) — المان‌های فوق‌سخت مصنوعی (10¹²×) یا تکیه‌گاه‌های خیلی نرم را بررسی کنید.`
    );
    diagnosticsEn.push(
      `Numerical conditioning warning (${input.solverLostDigits.toFixed(1)} lost digits) — check artificial 10¹² rigid links or ill-scaled springs.`
    );
  } else {
    diagnosticsFa.push('سلامت عددی ماتریس سختی مطلوب است (ارقام از دست‌رفته < 6).');
    diagnosticsEn.push('Stiffness matrix numerical conditioning is healthy (< 6 lost digits).');
  }

  const overallModelPass =
    gravityStatus === 'PASS' &&
    rsaScalingStatus === 'PASS' &&
    modalMassPass &&
    solverConditionStatus === 'HEALTHY';

  return {
    handTotalGravityKn,
    handSeismicWeightKn,
    handElfBaseShearKn,
    gravityErrorPct,
    gravityStatus,
    rsaToElfPct,
    requiredRsaScaleFactor,
    rsaScalingStatus,
    modalMassPass,
    solverConditionStatus,
    overallModelPass,
    diagnosticsFa,
    diagnosticsEn,
  };
}

// ============================================================================
// 3. STEEL SOFTWARE ECOSYSTEM CATALOG & PROJECT STACK MATCHER
// ============================================================================

export type SteelSoftwareId =
  | 'ETABS'
  | 'SAP2000'
  | 'STAAD_PRO'
  | 'ROBOT'
  | 'TEKLA'
  | 'IDEA_STATICA'
  | 'OPENSEES'
  | 'ABAQUS_ANSYS';

export interface SteelSoftwareEntry {
  id: SteelSoftwareId;
  name: string;
  vendor: string;
  primaryRoleFa: string;
  primaryRoleEn: string;
  bestForFa: string;
  bestForEn: string;
  exchangeFormats: string;
  commonPitfallFa: string;
  commonPitfallEn: string;
  handVerifyTargetFa: string;
  handVerifyTargetEn: string;
  versionBoundaryFa: string;
  versionBoundaryEn: string;
}

export const STEEL_SOFTWARE_CATALOG: SteelSoftwareEntry[] = [
  {
    id: 'ETABS',
    name: 'ETABS',
    vendor: 'CSI',
    primaryRoleFa: 'تحلیل و طراحی ساختمان‌های چندطبقه فولادی و مختلط',
    primaryRoleEn: 'Multi-story steel & composite building analysis/design',
    bestForFa: 'قاب خمشی، مهاربندی‌شده، دیافراگم صلب/نیمه‌صلب، دریفت لرزه‌ای و تحلیل مستقیم AISC',
    bestForEn: 'Moment/braced frames, diaphragms, seismic drift & AISC Direct Analysis',
    exchangeFormats: 'IFC4 · CIS/2 · DXF · CSIxRevit · SAF',
    commonPitfallFa: 'رها گذاشتن K پیش‌فرض یا نادیده‌گرفتن L_b بال پایینی تیر در ناحیه لنگر منفی',
    commonPitfallEn: 'Leaving default K/Lb overwrites unverified or ignoring bottom-flange LTB',
    handVerifyTargetFa: 'ΣRz ثقلی، برش پایه استاتیکی/طیفی، DCR بحرانی‌ترین ستون و تیر، SCWB',
    handVerifyTargetEn: 'ΣRz gravity, ELF/RSA base shear, governing beam/column DCR & SCWB',
    versionBoundaryFa: 'نرم‌افزار تجاری دارای مجوز؛ نام ویرایش آیین‌نامه (AISC 360-16/22) و نسخه دقیق برنامه باید در گزارش قید شود.',
    versionBoundaryEn: 'Commercial licensed tool; always record exact software build and active code edition (e.g., AISC 360-22).',
  },
  {
    id: 'SAP2000',
    name: 'SAP2000',
    vendor: 'CSI',
    primaryRoleFa: 'تحلیل عمومی سه‌بعدی سازه‌های صنعتی، سوله، پل و فضاکار',
    primaryRoleEn: 'General-purpose 3D analysis for sheds, cranes, bridges & space trusses',
    bestForFa: 'سوله‌های قاب شیبدار متغیرالمقطع، بار متحرک جرثقیل، خرپاهای سه‌بعدی و کمانش خطی LBA',
    bestForEn: 'Tapered industrial frames, moving crane loads, 3D trusses & LBA buckling',
    exchangeFormats: 'IFC · DXF · Excel Tables · OAPI · SAF',
    commonPitfallFa: 'عدم تعریف محورهای محلی یکسان برای لاپه‌های شیبدار و خطای آزادسازی مفصل خرپا در 3D',
    commonPitfallEn: 'Inconsistent local axes on sloped rafters and over-releasing 3D truss joints',
    handVerifyTargetFa: 'تعادل واکنش‌های تکیه‌گاهی، لنگر قوس/تاج قاب شیبدار و کنترل کمانش تیرورق',
    handVerifyTargetEn: 'Support equilibrium, haunch/ridge moments & tapered web buckling check',
    versionBoundaryFa: 'نرم‌افزار تجاری؛ قابلیت‌های غیرخطی پیشرفته وابسته به سطح لایسنس (Basic / Plus / Advanced) است.',
    versionBoundaryEn: 'Commercial tool; nonlinear/staged-construction features depend on license tier.',
  },
  {
    id: 'STAAD_PRO',
    name: 'STAAD.Pro',
    vendor: 'Bentley',
    primaryRoleFa: 'سازه‌های صنعتی، پالایشگاهی، پایپ‌رک و پلتفرم‌های فولادی',
    primaryRoleEn: 'Industrial plants, pipe racks, petrochemical & steel platforms',
    bestForFa: 'مدل‌سازی متنی سریع (STD Script)، ترکیب بارهای متعدد صنعتی و طراحی به آیین‌نامه‌های بین‌المللی',
    bestForEn: 'Scriptable STD workflows, large industrial load envelopes & international codes',
    exchangeFormats: 'ISM · CIS/2 · IFC · STD · RAM Connection',
    commonPitfallFa: 'فراموش کردن پارامترهای LY/LZ/UNT/UNB در بلوک DESIGN که به طول کل عضو پیش‌فرض می‌شود',
    commonPitfallEn: 'Omitting LY/LZ/UNT/UNB design parameters, defaulting to full member length',
    handVerifyTargetFa: 'بازبینی فایل متنی ورودی پارامترهای طراحی (LY, LZ, CB) و کنترل دستی تک‌عضو',
    handVerifyTargetEn: 'Audit STD input deck parameters (LY, LZ, CB) and spot-check member capacities',
    versionBoundaryFa: 'نرم‌افزار تجاری؛ همواره نسخه موتور طراحی AISC/Eurocode و واحدهای فعال فایل STD مستند شود.',
    versionBoundaryEn: 'Commercial tool; document active design code module and unit blocks in the STD file.',
  },
  {
    id: 'ROBOT',
    name: 'Robot Structural Analysis',
    vendor: 'Autodesk',
    primaryRoleFa: 'تحلیل و طراحی یکپارچه با زیست‌بوم BIM (Revit) و استاندارد یوروکد/AISC',
    primaryRoleEn: 'BIM-integrated structural analysis (Revit link) under Eurocode & AISC',
    bestForFa: 'هماهنگی دوطرفه با Revit، طراحی فولاد به EN 1993 و تحلیل المان پوسته‌ای صفحات',
    bestForEn: 'Bidirectional Revit analytical sync, EN 1993 steel checks & shell meshing',
    exchangeFormats: 'Revit Link · IFC4 · CIS/2 · DXF',
    commonPitfallFa: 'ناهم‌ترازی گره‌های تحلیلی هنگام انتقال از مدل معماری Revit بدون پاک‌سازی هندسی',
    commonPitfallEn: 'Analytical node offsets imported directly from architectural Revit models',
    handVerifyTargetFa: 'تطابق ضرایب طول کمانش یوروکد ($L_{cr}$) و کنترل همبندی گره‌ها پس از ایمپورت BIM',
    handVerifyTargetEn: 'Verify Eurocode buckling lengths ($L_{cr}$) and node connectivity after BIM import',
    versionBoundaryFa: 'نرم‌افزار تجاری؛ مدل تحلیلی منتقل‌شده از BIM همواره پیش از تحلیل نیازمند بازرسی دستی گره‌هاست.',
    versionBoundaryEn: 'Commercial tool; imported BIM analytical models always require manual node cleanup.',
  },
  {
    id: 'TEKLA',
    name: 'Tekla Structures',
    vendor: 'Trimble',
    primaryRoleFa: 'مدل‌سازی جزئیات کارگاهی (BIM LOD 400)، شاپ‌دراوینگ و فایل CNC کارخانه',
    primaryRoleEn: 'Fabrication-level BIM (LOD 400), shop drawings & CNC production files',
    bestForFa: 'تهیه نقشه‌های کارگاهی مونتاژ، لیست‌وفر دقیق وزن پیچ و ورق، کشف تداخل (Clash) و خروجی NC1/DSTV',
    bestForEn: 'Assembly shop drawings, exact BOM/bolt lists, clash detection & DSTV/NC1 files',
    exchangeFormats: 'IFC4 · DSTV/NC1 · CIS/2 · DWG/DXF · STEP',
    commonPitfallFa: 'تغییر ضخامت ورق یا چیدمان پیچ در مدل کارگاهی بدون بازگرداندن به مهندس محاسب برای کنترل مجدد',
    commonPitfallEn: 'Modifying plate thicknesses or bolt layouts in detailing without structural re-approval',
    handVerifyTargetFa: 'تطبیق کامل جوش‌ها، رده پیچ، لقی سوراخ، فواصل لبه و تناژ کل با دفترچه محاسبات',
    handVerifyTargetEn: 'Cross-check weld sizes, bolt grades, edge distances & tonnage against calculation book',
    versionBoundaryFa: 'ابزار مدل‌سازی ساخت و جزئیات است و جایگزین تحلیل و طراحی آیین‌نامه‌ای اعضا و اتصالات نمی‌شود.',
    versionBoundaryEn: 'Fabrication detailing platform—does not replace code-based structural/connection engineering.',
  },
  {
    id: 'IDEA_STATICA',
    name: 'IDEA StatiCa',
    vendor: 'IDEA StatiCa',
    primaryRoleFa: 'تحلیل و طراحی اتصالات پیچیده فولادی به روش CBFEM (المان محدود مبتنی بر اجزا)',
    primaryRoleEn: 'Complex steel connection analysis & verification via CBFEM',
    bestForFa: 'اتصالات غیرمتعارف چندعضوی، ورق انتهایی، اتصال بادبند به چشمه اتصال، تحلیل کمانش موضعی ورق و سختی دورانی',
    bestForEn: 'Multi-member complex joints, gussets, end-plates, local plate buckling & rotational stiffness',
    exchangeFormats: 'BIM Link (ETABS/SAP/Robot/Tekla) · SAF · IFC',
    commonPitfallFa: 'وارد کردن نیروهای غیرمتعادل (عدم تعادل گره) یا چشم‌پوشی از تحلیل کمانش ورق‌های لاغر ($\\alpha_{cr} < 15$)',
    commonPitfallEn: 'Importing non-equilibrated joint forces or skipping buckling analysis on slender plates',
    handVerifyTargetFa: 'کنترل تعادل نیروهای ورودی گره، معیار کرنش پلاستیک ۵٪، برش/کشش دستی بحرانی‌ترین پیچ و جوش',
    handVerifyTargetEn: 'Verify joint force equilibrium, 5% plastic strain limit, and hand-check governing bolt/weld',
    versionBoundaryFa: 'محدودیت نسخه/مجوز: خروجی CBFEM تابع نسخه استاندارد فعال (AISC/EC3) و فروض تماس/جوش نرم‌افزار بوده و کنترل مستقل الزامی است.',
    versionBoundaryEn: 'Version/license boundary: CBFEM outputs depend on active code edition and solver settings; independent hand checks remain mandatory.',
  },
  {
    id: 'OPENSEES',
    name: 'OpenSees / OpenSeesPy',
    vendor: 'UC Berkeley / SimCenter (Open Source)',
    primaryRoleFa: 'تحلیل غیرخطی دینامیکی تاریخچه زمانی، مفاصل فایبری و مهندسی لرزه‌ای عملکردی',
    primaryRoleEn: 'Nonlinear time-history, fiber-section & performance-based seismic simulation',
    bestForFa: 'تحلیل بارافزون (Pushover)، تحلیل دینامیکی فزاینده (IDA)، مدل‌سازی افت مقاومت چرخه‌ای و پژوهش دانشگاهی',
    bestForEn: 'Pushover, Incremental Dynamic Analysis (IDA), cyclic degradation & academic research',
    exchangeFormats: 'Python (OpenSeesPy) · Tcl · CSV/HDF5 · JSON',
    commonPitfallFa: 'عدم کنترل واحدها (OpenSees بدون واحد است!)، گام زمانی نامناسب یا واگرایی حلگر بدون بررسی تعادل',
    commonPitfallEn: 'Unit inconsistency (OpenSees is unitless!) and unconverged Newton steps silently accepted',
    handVerifyTargetFa: 'تطابق دوره تناوب $T_1$ و سختی الاستیک اولیه با حل دستی/ماتریسی و کنترل انرژی هیسترزیس',
    handVerifyTargetEn: 'Benchmark elastic period $T_1$ and initial stiffness against hand/matrix checks before nonlinear runs',
    versionBoundaryFa: 'متن‌باز و رایگان (بدون رابط گرافیکی داخلی)؛ مسئولیت صحت کد اسکریپت، واحدها و اعتبارسنجی مدل تماماً با مهندس است.',
    versionBoundaryEn: 'Open-source scriptable solver (unitless); user bears 100% responsibility for units, convergence & validation.',
  },
  {
    id: 'ABAQUS_ANSYS',
    name: 'ABAQUS / ANSYS Mechanical',
    vendor: 'Dassault Systèmes / Ansys',
    primaryRoleFa: 'اجزای محدود پیوسته سه‌بعدی (Solid FEM)، تماس غیرخطی، شکست و حریق موضعی',
    primaryRoleEn: '3D continuum solid FEM for contact, fracture, residual stress & thermal-fire studies',
    bestForFa: 'تحقیق روی اتصالات جدید، مدل‌سازی پیچ پیش‌تنیده با اصطکاک واقعی، رشد ترک و کمانش غیرخطی GMNIA',
    bestForEn: 'Novel joint R&D, 3D pretensioned bolt contact, fracture mechanics & full GMNIA studies',
    exchangeFormats: 'STEP · IGES · Parasolid · Python API',
    commonPitfallFa: 'اعتماد به مش درشت، قفل‌شدگی برشی المان (Shear Locking) یا تفسیر غلط تکینگی تنش گوشه تیز ($r=0$)',
    commonPitfallEn: 'Coarse solid mesh, shear locking, or misinterpreting sharp-corner ($r=0$) stress singularities',
    handVerifyTargetFa: 'مطالعه همگرایی مش (Mesh Sensitivity)، مقایسه با آزمون آزمایشگاهی یا حل کلاسیک و کنترل تعادل انرژی',
    handVerifyTargetEn: 'Mesh convergence study, experimental/closed-form benchmark validation & energy balance check',
    versionBoundaryFa: 'نرم‌افزار پژوهشی/تخصصی تجاری؛ برای طراحی روزمره ساختمان بدون کالیبراسیون آزمایشگاهی توصیه نمی‌شود.',
    versionBoundaryEn: 'Commercial research-grade FEM; requires mesh convergence and test calibration—not a substitute for code checks.',
  },
];

export type SteelProjectArchetype =
  | 'multi_story_building'
  | 'industrial_shed_crane'
  | 'complex_steel_connection'
  | 'nonlinear_seismic_research'
  | 'shop_fabrication_bim';

export interface SoftwareStackRecommendation {
  archetype: SteelProjectArchetype;
  primaryAnalysisTool: SteelSoftwareId;
  secondaryOrDetailingTool: SteelSoftwareId;
  interchangeFormat: string;
  workflowSummaryFa: string;
  workflowSummaryEn: string;
  mandatoryHandChecksFa: string[];
  mandatoryHandChecksEn: string[];
}

export function recommendSteelSoftwareStack(
  archetype: SteelProjectArchetype
): SoftwareStackRecommendation {
  switch (archetype) {
    case 'multi_story_building':
      return {
        archetype,
        primaryAnalysisTool: 'ETABS',
        secondaryOrDetailingTool: 'TEKLA',
        interchangeFormat: 'IFC4 / CSIxRevit → Tekla BIM',
        workflowSummaryFa:
          'تحلیل و طراحی قاب و دریفت در ETABS (با تحلیل مستقیم AISC)، انتقال نیروهای گرهی متعادل برای اتصالات ویژه و تهیه نقشه‌های کارگاهی LOD 400 در Tekla.',
        workflowSummaryEn:
          'Global frame analysis & drift in ETABS (AISC Direct Analysis), balanced joint forces for special connections, and LOD 400 shop detailing in Tekla.',
        mandatoryHandChecksFa: [
          'کنترل تعادل قائم ΣRz با وزن دستی کل ساختمان (اختلاف ≤ ۲٪)',
          'برش پایه استاتیکی $V = C_s W$ و مشارکت جرمی مدال ≥ ۹۰٪',
          'کنترل دستی DCR یک تیر، یک ستون و نسبت ستون قوی به تیر ضعیف (SCWB)',
        ],
        mandatoryHandChecksEn: [
          'Verify ΣRz against hand building gravity takeoff (≤ 2% diff)',
          'Verify ELF base shear $V = C_s W$ and modal mass ≥ 90%',
          'Hand-check one governing beam, column DCR, and SCWB ratio',
        ],
      };
    case 'industrial_shed_crane':
      return {
        archetype,
        primaryAnalysisTool: 'SAP2000',
        secondaryOrDetailingTool: 'STAAD_PRO',
        interchangeFormat: 'DXF / CIS/2 / Excel Load Envelopes',
        workflowSummaryFa:
          'مدل‌سازی قاب شیبدار متغیرالمقطع، بارهای باد/برف و بار متحرک جرثقیل سقفی در SAP2000 یا STAAD.Pro همراه با کنترل کمانش تیرورق و مهاربند سقف.',
        workflowSummaryEn:
          'Tapered portal-frame modeling with wind/snow envelopes and moving overhead crane loads in SAP2000 or STAAD.Pro plus plate-girder web checks.',
        mandatoryHandChecksFa: [
          'تطبیق لنگر قاب شیبدار زیر مکش باد و بار برف نامتقارن',
          'کنترل طول مهارنشده $L_b$ بال پایینی رفتر در ناحیه مکش باد (فشار بال زیرین)',
          'کنترل خیز و ضربه جانبی تیر حمال جرثقیل سقفی با قضیه باره',
        ],
        mandatoryHandChecksEn: [
          'Verify haunch/ridge moments under wind uplift and unbalanced snow',
          'Verify bottom-flange unbraced length $L_b$ under wind uplift reversal',
          'Hand-check crane runway deflection & lateral thrust via Barré theorem',
        ],
      };
    case 'complex_steel_connection':
      return {
        archetype,
        primaryAnalysisTool: 'IDEA_STATICA',
        secondaryOrDetailingTool: 'TEKLA',
        interchangeFormat: 'BIM Link (SAF / IFC) → Tekla Shop Drawings',
        workflowSummaryFa:
          'انتقال ترکیب نیروهای متعادل از مدل کلی به IDEA StatiCa (روش CBFEM)، کنترل کرنش پلاستیک ۵٪ و کمانش موضعی ورق ($\\alpha_{cr}$)، و خروجی نهایی به Tekla.',
        workflowSummaryEn:
          'Import equilibrated joint load combos into IDEA StatiCa (CBFEM), audit 5% plastic strain and plate buckling ($\\alpha_{cr}$), then detail in Tekla.',
        mandatoryHandChecksFa: [
          'اطمینان از بسته بودن تعادل استاتیکی نیروهای ورودی گره ($\\sum F = 0, \\sum M = 0$)',
          'کنترل دستی ظرفیت برشی/کششی بحرانی‌ترین پیچ و گلویی جوش گوشه',
          'بررسی نیاز به ورق پیوستگی و برش چشمه اتصال طبق AISC J10',
        ],
        mandatoryHandChecksEn: [
          'Confirm strict nodal force equilibrium ($\\sum F = 0, \\sum M = 0$) before running',
          'Hand-verify governing bolt shear/tension and fillet-weld effective throat',
          'Cross-check continuity plate and panel-zone shear per AISC J10',
        ],
      };
    case 'nonlinear_seismic_research':
      return {
        archetype,
        primaryAnalysisTool: 'OPENSEES',
        secondaryOrDetailingTool: 'ABAQUS_ANSYS',
        interchangeFormat: 'Python / Tcl Scripts + STEP Geometry + CSV',
        workflowSummaryFa:
          'مدل‌سازی رفتار چرخه‌ای قاب و تاریخچه زمانی غیرخطی در OpenSeesPy همراه با مدل پیوسته سه‌بعدی اتصالات بحرانی در ABAQUS/ANSYS با مطالعه همگرایی مش.',
        workflowSummaryEn:
          'Nonlinear cyclic frame & time-history response in OpenSeesPy paired with 3D continuum joint verification in ABAQUS/ANSYS with mesh convergence.',
        mandatoryHandChecksFa: [
          'ممیزی کامل همگنی واحدها (در OpenSees و ABAQUS واحد خودکار وجود ندارد)',
          'تطبیق پریود الاستیک $T_1$ و بار تسلیم اولیه $V_y$ با حل دستی/ماتریسی',
          'مطالعه حساسیت مش و بررسی تعادل انرژی داخلی و خارجی (بدون تکینگی مصنوعی)',
        ],
        mandatoryHandChecksEn: [
          'Audit unit consistency strictly (OpenSees/ABAQUS are unitless)',
          'Match elastic period $T_1$ and yield base shear $V_y$ against closed-form checks',
          'Perform mesh-convergence & energy-balance verification (rule out singularities)',
        ],
      };
    case 'shop_fabrication_bim':
      return {
        archetype,
        primaryAnalysisTool: 'TEKLA',
        secondaryOrDetailingTool: 'ROBOT',
        interchangeFormat: 'IFC4 · DSTV/NC1 · DWG · BOM Excel',
        workflowSummaryFa:
          'هماهنگی مدل تحلیلی (Robot/ETABS) با مدل کارگاهی LOD 400 در Tekla، اجرای Clash Detection، تولید فایل برش و سوراخ‌کاری CNC (NC1) و شاپ‌دراوینگ کارخانه.',
        workflowSummaryEn:
          'Coordinate analytical model (Robot/ETABS) with Tekla LOD 400 detailing, run clash checks, and generate CNC (NC1) files & assembly shop drawings.',
        mandatoryHandChecksFa: [
          'کنترل حداقل فاصله لبه و گام پیچ‌ها و دسترسی آچار بکس در محل اتصال',
          'تطبیق نماد جوش، سایز ساق جوش و مشخصات الکترود با نقشه‌های سازه',
          'بازبینی لیست‌وفر وزنی (BOM) و عدم تغییر مقاطع بدون تأیید کتبی طراح',
        ],
        mandatoryHandChecksEn: [
          'Verify bolt edge/spacing limits and wrench tightening clearance',
          'Cross-check AWS/ISO weld symbols, leg sizes & electrodes against design drawings',
          'Audit BOM tonnage and verify zero unauthorized section substitutions',
        ],
      };
  }
}

// ============================================================================
// 4. 10-GATE PRE-MODELING & POST-PROCESSING QA WORKFLOW AUDITOR
// ============================================================================

export interface WorkflowQaGate {
  id: string;
  stage: 'pre_model' | 'post_check' | 'documentation';
  blocking: boolean;
  labelFa: string;
  labelEn: string;
}

export const STEEL_WORKFLOW_QA_GATES: WorkflowQaGate[] = [
  {
    id: 'qa_units',
    stage: 'pre_model',
    blocking: true,
    labelFa: 'قفل کردن سیستم واحد همگن (kN, m, mm, MPa) پیش از ورود بار و مقطع',
    labelEn: 'Lock consistent SI units (kN, m, mm, MPa) before entering loads/sections',
  },
  {
    id: 'qa_self_weight',
    stage: 'pre_model',
    blocking: true,
    labelFa: 'بررسی ضریب وزن خودی (SW = 1.0 فقط در یک الگوی مرده، بدون تکرار یا صفرشدن)',
    labelEn: 'Verify self-weight multiplier (SW = 1.0 once in Dead pattern, no double-count)',
  },
  {
    id: 'qa_lb_bracing',
    stage: 'pre_model',
    blocking: true,
    labelFa: 'تنظیم دقیق طول مهارنشده L_b (بال بالا و بال پایین در ناحیه لنگر منفی)',
    labelEn: 'Audit unbraced lengths Lb (top & bottom flanges in negative-moment zones)',
  },
  {
    id: 'qa_k_direct_analysis',
    stage: 'pre_model',
    blocking: true,
    labelFa: 'فعال‌سازی تحلیل مستقیم (0.80τbEI + بار فرضی + P–Δ) یا تعیین دقیق K',
    labelEn: 'Activate Direct Analysis (0.80τbEI + notional loads + P–Δ) or compute exact K',
  },
  {
    id: 'qa_releases_cb',
    stage: 'pre_model',
    blocking: false,
    labelFa: 'ممیزی آزادسازی‌های انتهایی (End Releases) و محاسبه خودکار ضریب C_b',
    labelEn: 'Audit member End Releases (M33/M22) and auto-computed Cb factors',
  },
  {
    id: 'qa_diaphragm_offsets',
    stage: 'pre_model',
    blocking: false,
    labelFa: 'بازبینی دیافراگم سقف، نواحی صلب انتهایی (Rigid Zone) و اتصالات پی',
    labelEn: 'Verify floor diaphragms, rigid-end zone factors & base support fixity',
  },
  {
    id: 'qa_load_combos',
    stage: 'pre_model',
    blocking: true,
    labelFa: 'جداسازی ترکیب بارهای مقاومت (LRFD/ASD) از بهره‌برداری بدون اختلاط آیین‌نامه',
    labelEn: 'Separate strength (LRFD/ASD) from serviceability combos without code mixing',
  },
  {
    id: 'qa_equilibrium_modal',
    stage: 'post_check',
    blocking: true,
    labelFa: 'کنترل ΣRz (اختلاف ≤ ۲٪)، برش پایه، مشارکت جرمی ≥ ۹۰٪ و صفر بودن هشدار حلگر',
    labelEn: 'Check ΣRz (≤ 2%), base shear, modal mass ≥ 90% & clean solver log',
  },
  {
    id: 'qa_spot_hand_check',
    stage: 'post_check',
    blocking: true,
    labelFa: 'حل دستی مستقل حداقل یک تیر، یک ستون و یک اتصال بحرانی (اختلاف ≤ ۵٪)',
    labelEn: 'Independent hand check of ≥1 critical beam, column & connection (≤ 5% diff)',
  },
  {
    id: 'qa_report_signoff',
    stage: 'documentation',
    blocking: false,
    labelFa: 'ثبت نسخه نرم‌افزار، ویرایش آیین‌نامه، فرضیات و محدودیت آموزشی/حرفه‌ای در گزارش',
    labelEn: 'Document software build, code edition, assumptions & sign-off boundaries',
  },
];

export interface WorkflowQaEvaluation {
  scorePct: number;
  passedCount: number;
  totalCount: number;
  missingBlockingIds: string[];
  readinessStatus: 'READY_FOR_PEER_REVIEW' | 'NEEDS_REMEDIATION' | 'BLOCKED_SAFETY_GATES';
}

export function evaluateWorkflowQaScore(checkedIds: string[]): WorkflowQaEvaluation {
  const checkedSet = new Set(checkedIds);
  const totalCount = STEEL_WORKFLOW_QA_GATES.length;
  let passedCount = 0;
  const missingBlockingIds: string[] = [];

  for (const gate of STEEL_WORKFLOW_QA_GATES) {
    if (checkedSet.has(gate.id)) {
      passedCount++;
    } else if (gate.blocking) {
      missingBlockingIds.push(gate.id);
    }
  }

  const scorePct = Math.round((passedCount / totalCount) * 100);
  const readinessStatus: WorkflowQaEvaluation['readinessStatus'] =
    missingBlockingIds.length > 0
      ? 'BLOCKED_SAFETY_GATES'
      : passedCount === totalCount
        ? 'READY_FOR_PEER_REVIEW'
        : 'NEEDS_REMEDIATION';

  return {
    scorePct,
    passedCount,
    totalCount,
    missingBlockingIds,
    readinessStatus,
  };
}
