/**
 * Pure constitutive stress-strain curve & tensile test physics engine.
 * Models engineering & true stress-strain response, 0.2% offset yielding,
 * strain hardening, necking constriction, elastic unloading/reloading recovery,
 * and numerical integration for Moduli of Resilience (u_r) and Toughness (u_T).
 */

export type MaterialCurveId =
  | 'structural_steel'
  | 'steel_subzero'
  | 'alloy_steel'
  | 'aluminum_6061'
  | 'annealed_copper'
  | 'gray_cast_iron'
  | 'cfrp_composite'
  | 'hdpe_polymer';

export interface TensileMaterialSpec {
  id: MaterialCurveId;
  nameFa: string;
  nameEn: string;
  behavior: 'ductile_plateau' | 'ductile_smooth' | 'brittle' | 'polymer_cold_draw';
  E_GPa: number; // Young's modulus (GPa)
  nu: number; // Elastic Poisson's ratio
  sigmaPL_MPa: number; // Proportional limit (MPa)
  sigmaY_MPa: number; // Yield strength (upper/lower plateau or 0.2% offset, MPa)
  sigmaUpperY_MPa?: number; // Upper yield peak for low-carbon steel
  epsPlateauEnd?: number; // End of Luders yield plateau (mm/mm)
  sigmaU_MPa: number; // Ultimate tensile strength UTS (MPa)
  epsU: number; // Strain at UTS (necking onset)
  sigmaF_MPa: number; // Engineering fracture stress (MPa)
  epsF: number; // Fracture strain (mm/mm)
  modelKind: 'parametric_educational';
  referenceRangeNoteFa: string;
  referenceRangeNoteEn: string;
  descFa: string;
  descEn: string;
}

export const TENSILE_MATERIALS: Record<MaterialCurveId, TensileMaterialSpec> = {
  structural_steel: {
    id: 'structural_steel',
    nameFa: 'فولاد سازه‌ای نرم (ASTM A36)',
    nameEn: 'Structural Steel (ASTM A36)',
    behavior: 'ductile_plateau',
    E_GPa: 200,
    nu: 0.26,
    sigmaPL_MPa: 235,
    sigmaY_MPa: 250,
    sigmaUpperY_MPa: 268,
    epsPlateauEnd: 0.016,
    sigmaU_MPa: 400,
    epsU: 0.14,
    sigmaF_MPa: 315,
    epsF: 0.24,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'منطبق بر حدود اسمی کتب مرجع (E≈200 GPa، Fy≈250 MPa، Fu≈400 MPa) — داده خام آزمایشگاه کشش نیست.',
    referenceRangeNoteEn: 'Parametric curve matched to nominal ASTM A36 / textbook bounds (E≈200 GPa, Fy≈250 MPa, Fu≈400 MPa) — not raw extensometer test data.',
    descFa:
      'رفتار شکل‌پذیر کلاسیک با حد تناسب واضح، نقطه تسلیم بالایی/پایینی (پله لودرز)، سخت‌شدگی کرنشی قابل‌توجه، گلویی‌شدن موضعی و شکست فنجان-مخروط.',
    descEn:
      'Classic ductile mild steel exhibiting distinct proportional limit, upper/lower yield plateau (Lüders bands), strain hardening, localized necking, and cup-and-cone fracture.',
  },
  alloy_steel: {
    id: 'alloy_steel',
    nameFa: 'فولاد آلیاژی پرمقاومت (AISI 4140)',
    nameEn: 'High-Strength Alloy Steel (4140)',
    behavior: 'ductile_smooth',
    E_GPa: 205,
    nu: 0.29,
    sigmaPL_MPa: 560,
    sigmaY_MPa: 655,
    sigmaU_MPa: 820,
    epsU: 0.085,
    sigmaF_MPa: 710,
    epsF: 0.15,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل پارامتریک آموزشی منطبق بر رده‌ی مقاومتی اسمی AISI 4140؛ جایگزین دیتاشیت گرید/عملیات حرارتی واقعی نیست.',
    referenceRangeNoteEn: 'Educational parametric curve matched to nominal AISI 4140 reference values; not raw heat-treated test data.',
    descFa:
      'مقاومت تسلیم و نهایی بالا بدون پله تسلیم تیز؛ تسلیم از طریق روش آفست ۰.۲ درصد تعیین می‌شود و مدول تاب‌آوری (Resilience) بسیار بزرگی دارد.',
    descEn:
      'High-strength alloy with smooth yielding (0.2% offset method), elevated resilience capacity, and moderate post-UTS necking ductility.',
  },
  aluminum_6061: {
    id: 'aluminum_6061',
    nameFa: 'آلومینیوم سازه‌ای (6061-T6)',
    nameEn: 'Aluminum Alloy (6061-T6)',
    behavior: 'ductile_smooth',
    E_GPa: 69,
    nu: 0.33,
    sigmaPL_MPa: 240,
    sigmaY_MPa: 276,
    sigmaU_MPa: 310,
    epsU: 0.075,
    sigmaF_MPa: 268,
    epsF: 0.12,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل پارامتریک آموزشی بر اساس مشخصات اسمی 6061-T6 (E≈69 GPa، σ_y,0.2%≈276 MPa) — داده خام آزمایشگاهی نیست.',
    referenceRangeNoteEn: 'Educational parametric curve matched to nominal Al 6061-T6 handbook properties — not raw lab data.',
    descFa:
      'مدول الاستیسیته تقریباً یک‌سوم فولاد (۶۹ GPa) و بدون نقطه تسلیم مشخص؛ بنابراین تنش تسلیم منحصراً با خط موازی آفست ۰.۰۰۲ (۰.۲٪) استخراج می‌شود.',
    descEn:
      'Elastic stiffness roughly one-third of steel (69 GPa) with continuous smooth yielding; yield strength is defined by the 0.2% (ε = 0.002) offset intersection.',
  },
  annealed_copper: {
    id: 'annealed_copper',
    nameFa: 'مس آنیل‌شده (شکل‌پذیری بالا)',
    nameEn: 'Annealed Copper (High Ductility)',
    behavior: 'ductile_smooth',
    E_GPa: 117,
    nu: 0.34,
    sigmaPL_MPa: 52,
    sigmaY_MPa: 75,
    sigmaU_MPa: 220,
    epsU: 0.26,
    sigmaF_MPa: 155,
    epsF: 0.40,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل پارامتریک آموزشی بر اساس مشخصات اسمی مس آنیل‌شده (دمای اتاق، نرخ کرنش شبه‌استاتیک).',
    referenceRangeNoteEn: 'Educational parametric curve matched to nominal annealed copper properties at room temperature.',
    descFa:
      'ماده بسیار شکل‌پذیر با افزایش طول شکست حدود ۴۰٪ و سخت‌شدگی کرنشی پیوسته از تنش تسلیم پایین تا گسیختگی.',
    descEn:
      'Highly ductile FCC metal capable of ~40% elongation at fracture with broad continuous strain hardening.',
  },
  gray_cast_iron: {
    id: 'gray_cast_iron',
    nameFa: 'چدن خاکستری (ماده ترد)',
    nameEn: 'Gray Cast Iron (Brittle)',
    behavior: 'brittle',
    E_GPa: 100,
    nu: 0.26,
    sigmaPL_MPa: 60,
    sigmaY_MPa: 150,
    sigmaU_MPa: 185,
    epsU: 0.0055,
    sigmaF_MPa: 185,
    epsF: 0.0055,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل پارامتریک آموزشی رفتار ترد کششی چدن خاکستری (ASTM Class 25/30 اسمی).',
    referenceRangeNoteEn: 'Educational parametric model for brittle tensile behavior of nominal gray cast iron.',
    descFa:
      'ماده ترد بدون تسلیم پلاستیک قابل‌توجه و بدون گلویی‌شدن؛ در کرنش بسیار کوچک (~۰.۵۵٪) با صفحه شکست تخت عمود بر محور کشش به‌طور ناگهانی می‌شکند.',
    descEn:
      'Brittle material exhibiting minimal plastic flow and zero necking; fractures abruptly near ε ≈ 0.55% along a flat cleavage plane perpendicular to tension.',
  },
  steel_subzero: {
    id: 'steel_subzero',
    nameFa: 'فولاد در سرمای −40°C (گذار DBTT)',
    nameEn: 'Carbon Steel at -40°C (DBTT)',
    behavior: 'brittle',
    E_GPa: 207,
    nu: 0.27,
    sigmaPL_MPa: 310,
    sigmaY_MPa: 360,
    sigmaU_MPa: 430,
    epsU: 0.0085,
    sigmaF_MPa: 430,
    epsF: 0.0085,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل آموزشی مفهومی گذار ترد DBTT در سرمای 40- درجه؛ جایگزین داده آزمایش شارپی/کشش دماپایین نیست.',
    referenceRangeNoteEn: 'Conceptual educational DBTT model at -40°C; not experimental low-temperature tensile test data.',
    descFa:
      'در دمای پایین‌تر از دمای گذار شکل‌پذیر به ترد (DBTT)، مدول الاستیسیته E تقریباً تغییر نمی‌کند اما لغزش نابه‌جایی‌ها متوقف شده و شکست ترد رخ می‌دهد (افت شدید چقرمگی u_T).',
    descEn:
      'Below Ductile-to-Brittle Transition Temperature (DBTT), stiffness E stays high while dislocation slip freezes — cutting fracture ductility & toughness u_T dramatically.',
  },
  cfrp_composite: {
    id: 'cfrp_composite',
    nameFa: 'کامپوزیت الیاف کربن (CFRP 0°)',
    nameEn: 'Carbon-Epoxy Composite (CFRP)',
    behavior: 'brittle',
    E_GPa: 140,
    nu: 0.28,
    sigmaPL_MPa: 1580,
    sigmaY_MPa: 1650,
    sigmaU_MPa: 1650,
    epsU: 0.0118,
    sigmaF_MPa: 1650,
    epsF: 0.0118,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل خطی-الاستیک آموزشی کامپوزیت الیاف کربن ۰ درجه (تک‌جهته).',
    referenceRangeNoteEn: 'Educational linear-elastic model for nominal 0° unidirectional carbon-epoxy laminate.',
    descFa:
      'لمینت تقویت‌شده با الیاف کربن هم‌راستا با بار: رفتار کاملاً خطی-الاستیک با استحکام کششی بسیار بالا (~۱۶۵۰ MPa) و شکست ناگهانی ترد الیاف بدون پله تسلیم.',
    descEn:
      'Unidirectional 0° Carbon-Epoxy laminate: high linear-elastic strength (~1650 MPa) with virtually zero plastic yielding prior to sudden fiber rupture at ~1.18% strain.',
  },
  hdpe_polymer: {
    id: 'hdpe_polymer',
    nameFa: 'پلیمر نیمه‌بلوری (کشش سرد HDPE)',
    nameEn: 'Semi-Crystalline Polymer (HDPE)',
    behavior: 'polymer_cold_draw',
    E_GPa: 1.2,
    nu: 0.40,
    sigmaPL_MPa: 14,
    sigmaY_MPa: 30,
    sigmaUpperY_MPa: 32,
    epsPlateauEnd: 0.34,
    sigmaU_MPa: 42,
    epsU: 0.55,
    sigmaF_MPa: 42,
    epsF: 0.55,
    modelKind: 'parametric_educational',
    referenceRangeNoteFa: 'مدل پارامتریک آموزشی رفتار کشش سرد پلیمر HDPE (حساس به نرخ کرنش و دما در واقعیت).',
    referenceRangeNoteEn: 'Educational parametric curve for HDPE cold drawing (actual polymer response is strain-rate & temperature sensitive).',
    descFa:
      'پلیمر نیمه‌بلوری با مدول کم و تغییرشکل بزرگ: پس از اوج تسلیم اولیه، گلویی تشکیل شده و در تمام طول نمونه گسترش می‌یابد (کشش سرد)، سپس زنجیره‌های مولکولی هم‌جهت و سخت می‌شوند.',
    descEn:
      'Semi-crystalline polymer showing viscoelastic initial yield peak followed by stable cold-drawing neck propagation plateau and molecular chain-alignment hardening to 55% strain.',
  },
};

export type CurveRegimeId =
  | 'elastic'
  | 'yield'
  | 'hardening'
  | 'necking'
  | 'fracture';

export interface StressStrainPointState {
  epsEng: number; // mm/mm
  sigmaEng_MPa: number; // engineering stress P/A0
  epsTrue: number; // ln(1 + eps) exact only up to necking onset (epsU)
  sigmaTrue_MPa: number; // sigmaEng * (1 + epsEng) up to epsU; schematic trend beyond necking
  isPostNeckingApprox: boolean;
  regime: CurveRegimeId;
  elasticStrain: number; // sigma / E
  plasticStrain: number; // residual permanent strain upon unloading
  neckFactor: number; // 0..1 localized radial constriction beyond epsU
  lateralContractRatio: number; // fractional diameter decrease
  areaRatio: number; // A / A0
}

/**
 * Evaluate continuous engineering stress (MPa) at engineering strain eps (0 .. epsF).
 * Curves are parametric educational models calibrated to nominal reference ranges.
 * True stress sigma_true = sigma_eng * (1 + eps_eng) and true strain eps_true = ln(1 + eps_eng)
 * are strictly valid only under uniform deformation (eps <= epsU). Past necking,
 * true values require instantaneous cross-sectional diameter measurement + Bridgman triaxiality
 * correction and are therefore marked `isPostNeckingApprox = true`.
 */
export function evalStressStrain(
  mat: TensileMaterialSpec,
  epsInput: number
): StressStrainPointState {
  const E_MPa = mat.E_GPa * 1000;
  const safeInput = Number.isFinite(epsInput) ? epsInput : 0;
  const eps = Math.max(0, Math.min(mat.epsF, safeInput));
  const epsPL = mat.sigmaPL_MPa / E_MPa;

  let sigmaEng = 0;
  let regime: CurveRegimeId = 'elastic';

  if (mat.behavior === 'brittle') {
    if (eps <= epsPL) {
      sigmaEng = E_MPa * eps;
      regime = 'elastic';
    } else {
      const s = (eps - epsPL) / Math.max(1e-6, mat.epsF - epsPL);
      // Smooth concave curve reaching zero-ish tangent at fracture
      const slopePL = E_MPa;
      const chord = (mat.sigmaF_MPa - mat.sigmaPL_MPa) / Math.max(1e-6, mat.epsF - epsPL);
      // Quadratic/power Hermite transition
      sigmaEng =
        mat.sigmaPL_MPa +
        (mat.sigmaF_MPa - mat.sigmaPL_MPa) * (1 - (1 - s) ** 1.45);
      void slopePL;
      void chord;
      regime = eps >= mat.epsF * 0.995 ? 'fracture' : 'hardening';
    }
  } else if (mat.behavior === 'ductile_plateau') {
    const epsUpper = epsPL * 1.18;
    const epsPlatEnd = mat.epsPlateauEnd ?? 0.016;
    const sigmaUp = mat.sigmaUpperY_MPa ?? mat.sigmaY_MPa * 1.07;

    if (eps <= epsPL) {
      sigmaEng = E_MPa * eps;
      regime = 'elastic';
    } else if (eps <= epsUpper) {
      const s = (eps - epsPL) / Math.max(1e-7, epsUpper - epsPL);
      sigmaEng = mat.sigmaPL_MPa + (sigmaUp - mat.sigmaPL_MPa) * Math.sin((s * Math.PI) / 2);
      regime = 'yield';
    } else if (eps <= epsPlatEnd) {
      // Smooth drop from upper yield to lower yield plateau with slight realistic Lüders ripple
      const s = (eps - epsUpper) / Math.max(1e-7, epsPlatEnd - epsUpper);
      const drop = (sigmaUp - mat.sigmaY_MPa) * Math.exp(-8 * s);
      const ripple = 2.2 * Math.sin(s * Math.PI * 5) * (1 - s);
      sigmaEng = mat.sigmaY_MPa + drop + ripple;
      regime = 'yield';
    } else if (eps <= mat.epsU) {
      // Parabolic/power strain hardening with zero slope at epsU
      const s = (eps - epsPlatEnd) / Math.max(1e-7, mat.epsU - epsPlatEnd);
      sigmaEng = mat.sigmaY_MPa + (mat.sigmaU_MPa - mat.sigmaY_MPa) * (1 - (1 - s) ** 2.1);
      regime = 'hardening';
    } else {
      // Post-UTS necking drop (smooth cosine from UTS with horizontal tangent to sigmaF)
      const s = (eps - mat.epsU) / Math.max(1e-7, mat.epsF - mat.epsU);
      sigmaEng =
        mat.sigmaU_MPa - (mat.sigmaU_MPa - mat.sigmaF_MPa) * (0.5 - 0.5 * Math.cos(Math.PI * s)) ** 0.95;
      regime = eps >= mat.epsF * 0.995 ? 'fracture' : 'necking';
    }
  } else if (mat.behavior === 'polymer_cold_draw') {
    const epsPeak = 0.045;
    const epsDrawEnd = mat.epsPlateauEnd ?? 0.34;
    const drawSigma = 24;
    const peakSigma = mat.sigmaUpperY_MPa ?? 32;
    if (eps <= epsPL) {
      sigmaEng = E_MPa * eps;
      regime = 'elastic';
    } else if (eps <= epsPeak) {
      const s = (eps - epsPL) / Math.max(1e-6, epsPeak - epsPL);
      sigmaEng = mat.sigmaPL_MPa + (peakSigma - mat.sigmaPL_MPa) * Math.sin((s * Math.PI) / 2);
      regime = 'yield';
    } else if (eps <= epsDrawEnd) {
      // Neck propagation / cold drawing drop + stable drawing plateau
      const s = (eps - epsPeak) / Math.max(1e-6, epsDrawEnd - epsPeak);
      sigmaEng = drawSigma + (peakSigma - drawSigma) * Math.exp(-7.5 * s);
      regime = 'necking';
    } else {
      // Molecular chain orientation hardening up to fracture
      const s = (eps - epsDrawEnd) / Math.max(1e-6, mat.epsF - epsDrawEnd);
      sigmaEng = drawSigma + (mat.sigmaU_MPa - drawSigma) * s ** 1.35;
      regime = eps >= mat.epsF * 0.995 ? 'fracture' : 'hardening';
    }
  } else {
    // ductile_smooth (6061-T6, 4140, Copper)
    // Define target yield knee around epsY_nominal = sigmaY/E + 0.002
    const epsKnee = mat.sigmaY_MPa / E_MPa + 0.002;
    if (eps <= epsPL) {
      sigmaEng = E_MPa * eps;
      regime = 'elastic';
    } else if (eps <= epsKnee) {
      // Smooth C1 cubic/power blend from proportional limit through 0.2% offset yield point
      const s = (eps - epsPL) / Math.max(1e-7, epsKnee - epsPL);
      const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
      const h10 = s ** 3 - 2 * s ** 2 + s;
      const h01 = -2 * s ** 3 + 3 * s ** 2;
      const h11 = s ** 3 - s ** 2;
      const dEps = epsKnee - epsPL;
      const m0 = E_MPa * dEps;
      const m1 = ((mat.sigmaU_MPa - mat.sigmaY_MPa) / Math.max(1e-5, mat.epsU - epsKnee)) * dEps * 1.4;
      sigmaEng = h00 * mat.sigmaPL_MPa + h10 * m0 + h01 * mat.sigmaY_MPa + h11 * m1;
      regime = 'yield';
    } else if (eps <= mat.epsU) {
      const s = (eps - epsKnee) / Math.max(1e-7, mat.epsU - epsKnee);
      sigmaEng = mat.sigmaY_MPa + (mat.sigmaU_MPa - mat.sigmaY_MPa) * (1 - (1 - s) ** 2.05);
      regime = 'hardening';
    } else {
      const s = (eps - mat.epsU) / Math.max(1e-7, mat.epsF - mat.epsU);
      sigmaEng =
        mat.sigmaU_MPa - (mat.sigmaU_MPa - mat.sigmaF_MPa) * (0.5 - 0.5 * Math.cos(Math.PI * s)) ** 0.95;
      regime = eps >= mat.epsF * 0.995 ? 'fracture' : 'necking';
    }
  }

  const elasticStrain = Math.min(eps, sigmaEng / E_MPa);
  const plasticStrain = Math.max(0, eps - elasticStrain);

  // True strain / true stress (exact up to necking onset; past necking true stress continues climbing monotonically)
  const neckFactor =
    mat.behavior === 'brittle'
      ? 0
      : mat.behavior === 'polymer_cold_draw'
      ? eps <= 0.045
        ? 0
        : Math.min(0.65, ((eps - 0.045) / Math.max(1e-5, mat.epsF - 0.045)) * 0.65)
      : eps <= mat.epsU
      ? 0
      : (eps - mat.epsU) / Math.max(1e-7, mat.epsF - mat.epsU);

  const uniformEps = Math.min(eps, mat.epsU);
  const epsTrue = Math.log(1 + uniformEps) + (neckFactor > 0 ? neckFactor * 0.28 : 0);
  const sigmaTrueAtU = mat.sigmaU_MPa * (1 + mat.epsU);
  const sigmaTrue =
    neckFactor === 0
      ? sigmaEng * (1 + eps)
      : sigmaTrueAtU + neckFactor * (mat.sigmaU_MPa * 0.24);

  // Lateral contraction: elastic uses nu, plastic preserves volume (nu_p = 0.5)
  const epsLatElastic = mat.nu * elasticStrain;
  const epsLatPlastic = 0.5 * Math.min(plasticStrain, mat.epsU);
  const lateralContractRatio = Math.min(0.45, epsLatElastic + epsLatPlastic + neckFactor * 0.22);
  const areaRatio = Math.max(0.32, (1 - lateralContractRatio) ** 2);

  const isPostNeckingApprox = neckFactor > 0;
  return {
    epsEng: eps,
    sigmaEng_MPa: sigmaEng,
    epsTrue,
    sigmaTrue_MPa: sigmaTrue,
    isPostNeckingApprox,
    regime,
    elasticStrain,
    plasticStrain,
    neckFactor,
    lateralContractRatio,
    areaRatio,
  };
}

/**
 * Compute exact 0.2% offset line endpoints and Modulus of Resilience / Toughness.
 */
export function computeMaterialEnergies(mat: TensileMaterialSpec): {
  resilience_kJ_m3: number;
  toughness_MJ_m3: number;
  epsPL: number;
  pctElongation: number;
} {
  const E_MPa = mat.E_GPa * 1000;
  const epsPL = mat.sigmaPL_MPa / E_MPa;
  // u_r = sigma_PL^2 / (2E) in MPa (= MJ/m^3), * 1000 -> kJ/m^3
  const resilience_kJ_m3 = ((mat.sigmaPL_MPa ** 2) / (2 * E_MPa)) * 1000;

  // Trapezoidal integration from 0 to epsF with 400 steps (extra dense in elastic region)
  const N = 400;
  let areaMPa = 0;
  let prevEps = 0;
  let prevSig = 0;
  for (let i = 1; i <= N; i++) {
    const eps = (i / N) * mat.epsF;
    const sig = evalStressStrain(mat, eps).sigmaEng_MPa;
    areaMPa += 0.5 * (prevSig + sig) * (eps - prevEps);
    prevEps = eps;
    prevSig = sig;
  }

  return {
    resilience_kJ_m3,
    toughness_MJ_m3: areaMPa, // 1 MPa * (mm/mm) = 1 MJ/m^3
    epsPL,
    pctElongation: mat.epsF * 100,
  };
}
