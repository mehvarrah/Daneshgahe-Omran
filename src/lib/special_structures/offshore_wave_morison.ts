/**
 * Offshore Wave Kinematics & Morison Pile Force Engine (Faculty 11 · CE-996)
 * Pure TypeScript analytical engine — zero React/DOM dependencies.
 *
 * Units: SI (m, s, m/s, m/s², kg/m³, kN/m, kN, deg).
 * Parity: Matches `calcSpecialStructuresLab('offshore_coastal', ...)` in
 * `src/lib/civil_calculators/special_structures_calculator.ts` (`G = 9.81 m/s²`).
 */

export const GRAVITY_MS2 = 9.81;

export interface OffshoreMorisonInput {
  /** Wave height H (m) */
  H_m: number;
  /** Wave period T (s) */
  T_s: number;
  /** Still water depth d (m) */
  d_m: number;
  /** Cylindrical monopile outer diameter D (m) */
  D_m: number;
  /** Drag coefficient C_D (-) */
  Cd: number;
  /** Inertia coefficient C_M (-) */
  Cm: number;
  /** Seawater mass density rho (kg/m³) */
  rho_kgm3: number;
}

export const DEFAULT_OFFSHORE_INPUT: OffshoreMorisonInput = {
  H_m: 4.5,
  T_s: 9.0,
  d_m: 18.0,
  D_m: 1.4,
  Cd: 1.05,
  Cm: 2.0,
  rho_kgm3: 1025,
};

export interface OffshorePreset {
  id: 'baseline' | 'storm' | 'caisson' | 'breaking';
  labelFa: string;
  labelEn: string;
  noteFa: string;
  noteEn: string;
  input: OffshoreMorisonInput;
}

export const OFFSHORE_PRESETS: readonly OffshorePreset[] = [
  {
    id: 'baseline',
    labelFa: 'مبنا (شمع ۱.۴m · موج ۴.۵m)',
    labelEn: 'Baseline (1.4 m Pile · H=4.5 m)',
    noteFa: 'حالت مرجع ابزار ۲۸: لختی‌محور در قله (θ*=۹۰°) با خطای +۴۹.۶٪ در جمع ساده قله‌ها.',
    noteEn: 'Tool #28 reference: inertia-governed peak (θ*=90°) with +49.6% naive-sum error.',
    input: { ...DEFAULT_OFFSHORE_INPUT },
  },
  {
    id: 'storm',
    labelFa: 'طوفان شدید (موج ۹.۰m)',
    labelEn: 'Severe Storm (H=9.0 m)',
    noteFa: 'دوبرابر شدن ارتفاع موج پسار را ۴× و لختی را ۲× می‌کند؛ فاز قله به θ*=۳۰.۲° جابه‌جا می‌شود.',
    noteEn: 'Doubling H quadruples drag (4×) while doubling inertia (2×); peak shifts to θ*=30.2°.',
    input: { ...DEFAULT_OFFSHORE_INPUT, H_m: 9.0 },
  },
  {
    id: 'caisson',
    labelFa: 'کیسون بزرگ (D=۱۶m · پراش)',
    labelEn: 'Large Caisson (D=16 m · Diffraction)',
    noteFa: 'نسبت D/L از ۰.۲ فراتر می‌رود؛ فرض عضو لاغر موریسون نقض شده و نظریه پراش موج لازم است.',
    noteEn: 'D/L exceeds 0.20; slender-member Morison breaks down and diffraction theory governs.',
    input: { ...DEFAULT_OFFSHORE_INPUT, T_s: 7.0, D_m: 16.0 },
  },
  {
    id: 'breaking',
    labelFa: 'عمق کم و شکست موج (d=۷m)',
    labelEn: 'Shallow Breaking (d=7 m)',
    noteFa: 'ارتفاع موج از حد شکست ۰.۷۸d می‌گذرد؛ نظریه خطی اری دیگر معتبر نیست و ضربه موج شکسته رخ می‌دهد.',
    noteEn: 'Wave height exceeds 0.78d breaking limit; linear Airy theory fails due to breaking slam.',
    input: { ...DEFAULT_OFFSHORE_INPUT, H_m: 6.0, d_m: 7.0 },
  },
] as const;

export type WaveDepthRegime = 'deep' | 'intermediate' | 'shallow';
export type MorisonForceRegime = 'inertia_dominated' | 'mixed_drag_inertia' | 'drag_dominated';

export interface OffshoreMorisonAnalysis {
  input: OffshoreMorisonInput;
  omega_rads: number;
  k_radm: number;
  kd: number;
  L_m: number;
  L0_deep_m: number;
  c_ms: number;
  dOverL: number;
  depthRegime: WaveDepthRegime;
  DOverL: number;
  isSlenderMorison: boolean;
  HBreak_m: number;
  HOverD: number;
  isNonBreaking: boolean;
  steepnessHL: number;
  micheSteepnessLimit: number;
  isLinearSteepness: boolean;
  uMax_ms: number;
  aMax_ms2: number;
  KC: number;
  forceRegime: MorisonForceRegime;
  fD_surf_kNm: number;
  fI_surf_kNm: number;
  /** Depth-integrated peak drag force amplitude (occurs at crest θ = 0°) */
  F_D_max_kN: number;
  /** Depth-integrated peak inertia force amplitude (occurs at zero-upcrossing θ = 90°) */
  F_I_max_kN: number;
  /** Exact phased maximum total Morison force over θ ∈ [0, 90°] */
  F_total_max_kN: number;
  /** Phase angle θ* (deg) where F_total(θ) attains its positive maximum */
  peakPhaseDeg: number;
  /** Naive erroneous sum F_D,max + F_I,max ignoring 90° phase shift */
  naivePeakSum_kN: number;
  /** Percentage overestimation of naive sum relative to true phased peak */
  naiveOverestimatePct: number;
}

export interface PhaseInstantState {
  phaseDeg: number;
  phaseRad: number;
  /** Free-surface elevation η(θ) = (H/2) cos(θ) (m) */
  eta_m: number;
  /** Horizontal surface orbital velocity u(0,θ) = uMax cos(θ) (m/s) */
  uSurf_ms: number;
  /** Horizontal surface orbital acceleration a(0,θ) = aMax sin(θ) (m/s²) */
  aSurf_ms2: number;
  /** Depth-integrated instantaneous drag force F_D(θ) = F_D,max cos(θ)|cos(θ)| (kN) */
  F_D_kN: number;
  /** Depth-integrated instantaneous inertia force F_I(θ) = F_I,max sin(θ) (kN) */
  F_I_kN: number;
  /** Depth-integrated instantaneous total Morison force F_tot(θ) = F_D(θ) + F_I(θ) (kN) */
  F_total_kN: number;
}

export interface DepthProfilePoint {
  /** Elevation z in [-d, 0] (m; 0 at SWL, -d at seabed) */
  z_m: number;
  /** Depth below SWL (m; 0 at SWL, d at seabed) */
  depthBelowSwl_m: number;
  /** Hyperbolic attenuation factor cosh(k(z+d)) / cosh(kd) in (0, 1] */
  decayRatio: number;
  /** Horizontal orbital velocity u(z,θ) (m/s) */
  u_ms: number;
  /** Horizontal orbital acceleration a(z,θ) (m/s²) */
  a_ms2: number;
  /** Drag force intensity f_D(z,θ) (kN/m) */
  fD_kNm: number;
  /** Inertia force intensity f_I(z,θ) (kN/m) */
  fI_kNm: number;
  /** Total force intensity f_tot(z,θ) (kN/m) */
  fTotal_kNm: number;
}

/**
 * Solve Airy linear wave dispersion relation ω² = g·k·tanh(k·d) via Newton-Raphson.
 * Mirrors `special_structures_calculator.ts` for exact numerical parity.
 */
export function solveAiryDispersionK(T_s: number, d_m: number): number {
  const omega = (2 * Math.PI) / T_s;
  let k = (omega * omega) / GRAVITY_MS2;
  for (let iter = 0; iter < 30; iter++) {
    const th = Math.tanh(k * d_m);
    const sech2 = 1 - th * th;
    const f = GRAVITY_MS2 * k * th - omega * omega;
    const dfdk = GRAVITY_MS2 * (th + k * d_m * sech2);
    k = Math.max(1e-6, k - f / dfdk);
  }
  return k;
}

export function evaluateOffshoreWaveMorison(
  raw: Partial<OffshoreMorisonInput> = {}
): OffshoreMorisonAnalysis {
  const input: OffshoreMorisonInput = {
    H_m: Math.max(0.2, raw.H_m ?? DEFAULT_OFFSHORE_INPUT.H_m),
    T_s: Math.max(2.0, raw.T_s ?? DEFAULT_OFFSHORE_INPUT.T_s),
    d_m: Math.max(1.5, raw.d_m ?? DEFAULT_OFFSHORE_INPUT.d_m),
    D_m: Math.max(0.2, raw.D_m ?? DEFAULT_OFFSHORE_INPUT.D_m),
    Cd: Math.max(0, raw.Cd ?? DEFAULT_OFFSHORE_INPUT.Cd),
    Cm: Math.max(0, raw.Cm ?? DEFAULT_OFFSHORE_INPUT.Cm),
    rho_kgm3: Math.max(500, raw.rho_kgm3 ?? DEFAULT_OFFSHORE_INPUT.rho_kgm3),
  };

  const { H_m: H, T_s: T, d_m: d, D_m: D, Cd, Cm, rho_kgm3: rho } = input;
  const omega_rads = (2 * Math.PI) / T;
  const k_radm = solveAiryDispersionK(T, d);
  const kd = k_radm * d;
  const L_m = (2 * Math.PI) / k_radm;
  const L0_deep_m = (GRAVITY_MS2 * T * T) / (2 * Math.PI);
  const c_ms = L_m / T;
  const dOverL = d / L_m;
  const depthRegime: WaveDepthRegime =
    dOverL >= 0.5 ? 'deep' : dOverL <= 0.05 ? 'shallow' : 'intermediate';

  const DOverL = D / L_m;
  const isSlenderMorison = DOverL < 0.2;
  const HBreak_m = 0.78 * d;
  const HOverD = H / d;
  const isNonBreaking = H < HBreak_m;
  const steepnessHL = H / L_m;
  const micheSteepnessLimit = 0.142 * Math.tanh(kd);
  const isLinearSteepness = steepnessHL <= 0.06 && steepnessHL < micheSteepnessLimit;

  const cothKd = 1 / Math.tanh(kd);
  const uMax_ms = ((Math.PI * H) / T) * cothKd;
  const aMax_ms2 = ((2 * Math.PI * Math.PI * H) / (T * T)) * cothKd;
  const KC = (uMax_ms * T) / D;
  const forceRegime: MorisonForceRegime =
    KC < 5 ? 'inertia_dominated' : KC <= 25 ? 'mixed_drag_inertia' : 'drag_dominated';

  const A_pile = (Math.PI * D * D) / 4;
  const fD_surf_kNm = (0.5 * rho * Cd * D * uMax_ms * uMax_ms) / 1000;
  const fI_surf_kNm = (rho * Cm * A_pile * aMax_ms2) / 1000;

  const dragDepthFactor =
    2 * cothKd + (kd < 150 ? (2 * kd) / (Math.sinh(kd) * Math.sinh(kd)) : 0);
  const F_D_max_kN =
    (0.5 * rho * Cd * D * Math.pow((Math.PI * H) / T, 2) * dragDepthFactor) / (4 * k_radm) / 1000;
  const F_I_max_kN =
    (rho * Cm * A_pile * ((2 * Math.PI * Math.PI * H) / (T * T))) / k_radm / 1000;

  // Exact analytical maximization of F(θ) = F_D,max cos²θ + F_I,max sinθ over θ ∈ [0, π/2]
  let peakPhaseDeg = 90;
  let F_total_max_kN = F_I_max_kN;
  if (F_D_max_kN > 0 && F_I_max_kN < 2 * F_D_max_kN) {
    const sinThetaStar = F_I_max_kN / (2 * F_D_max_kN);
    peakPhaseDeg = (Math.asin(Math.min(1, Math.max(0, sinThetaStar))) * 180) / Math.PI;
    F_total_max_kN = F_D_max_kN + (F_I_max_kN * F_I_max_kN) / (4 * F_D_max_kN);
  } else if (F_I_max_kN <= 0) {
    peakPhaseDeg = 0;
    F_total_max_kN = F_D_max_kN;
  }

  const naivePeakSum_kN = F_D_max_kN + F_I_max_kN;
  const naiveOverestimatePct =
    F_total_max_kN > 1e-9 ? ((naivePeakSum_kN - F_total_max_kN) / F_total_max_kN) * 100 : 0;

  return {
    input,
    omega_rads,
    k_radm,
    kd,
    L_m,
    L0_deep_m,
    c_ms,
    dOverL,
    depthRegime,
    DOverL,
    isSlenderMorison,
    HBreak_m,
    HOverD,
    isNonBreaking,
    steepnessHL,
    micheSteepnessLimit,
    isLinearSteepness,
    uMax_ms,
    aMax_ms2,
    KC,
    forceRegime,
    fD_surf_kNm,
    fI_surf_kNm,
    F_D_max_kN,
    F_I_max_kN,
    F_total_max_kN,
    peakPhaseDeg,
    naivePeakSum_kN,
    naiveOverestimatePct,
  };
}

/**
 * Evaluate wave elevation, surface kinematics, and depth-integrated Morison forces
 * at arbitrary phase θ = kx - ωt (deg):
 * - θ = 0°   → wave crest (η = +H/2, u = +u_max, a = 0, F_D = +F_D,max, F_I = 0)
 * - θ = 90°  → leading zero-crossing (η = 0, u = 0, a = +a_max, F_D = 0, F_I = +F_I,max)
 * - θ = 180° → wave trough (η = -H/2, u = -u_max, a = 0, F_D = -F_D,max, F_I = 0)
 * - θ = 270° → trailing zero-crossing (η = 0, u = 0, a = -a_max, F_D = 0, F_I = -F_I,max)
 */
export function evaluatePhaseState(
  analysis: OffshoreMorisonAnalysis,
  phaseDeg: number
): PhaseInstantState {
  const phaseRad = (phaseDeg * Math.PI) / 180;
  const cosT = Math.cos(phaseRad);
  const sinT = Math.sin(phaseRad);
  const eta_m = (analysis.input.H_m / 2) * cosT;
  const uSurf_ms = analysis.uMax_ms * cosT;
  const aSurf_ms2 = analysis.aMax_ms2 * sinT;
  const F_D_kN = analysis.F_D_max_kN * cosT * Math.abs(cosT);
  const F_I_kN = analysis.F_I_max_kN * sinT;
  const F_total_kN = F_D_kN + F_I_kN;

  return {
    phaseDeg,
    phaseRad,
    eta_m,
    uSurf_ms,
    aSurf_ms2,
    F_D_kN,
    F_I_kN,
    F_total_kN,
  };
}

export function buildPhaseSweep(
  analysis: OffshoreMorisonAnalysis,
  stepDeg = 5
): PhaseInstantState[] {
  const safeStep = Math.max(1, Math.min(30, stepDeg));
  const points: PhaseInstantState[] = [];
  for (let deg = 0; deg <= 360; deg += safeStep) {
    points.push(evaluatePhaseState(analysis, deg));
  }
  return points;
}

export function buildDepthProfile(
  analysis: OffshoreMorisonAnalysis,
  phaseDeg: number,
  nPoints = 7
): DepthProfilePoint[] {
  const count = Math.max(3, Math.min(25, nPoints));
  const { d_m: d, D_m: D, Cd, Cm, rho_kgm3: rho } = analysis.input;
  const phaseRad = (phaseDeg * Math.PI) / 180;
  const cosT = Math.cos(phaseRad);
  const sinT = Math.sin(phaseRad);
  const A_pile = (Math.PI * D * D) / 4;
  const kd = analysis.kd;

  const out: DepthProfilePoint[] = [];
  for (let i = 0; i < count; i++) {
    const frac = i / (count - 1); // 0 at SWL, 1 at seabed
    const z_m = -frac * d;
    const kzd = analysis.k_radm * (z_m + d);
    // Overflow-safe ratio cosh(k(z+d)) / cosh(kd)
    const decayRatio =
      kd < 50
        ? Math.cosh(kzd) / Math.cosh(kd)
        : Math.exp(kzd - kd) * (1 + Math.exp(-2 * kzd));
    const u_ms = analysis.uMax_ms * decayRatio * cosT;
    const a_ms2 = analysis.aMax_ms2 * decayRatio * sinT;
    const fD_kNm = (0.5 * rho * Cd * D * u_ms * Math.abs(u_ms)) / 1000;
    const fI_kNm = (rho * Cm * A_pile * a_ms2) / 1000;

    out.push({
      z_m,
      depthBelowSwl_m: frac * d,
      decayRatio,
      u_ms,
      a_ms2,
      fD_kNm,
      fI_kNm,
      fTotal_kNm: fD_kNm + fI_kNm,
    });
  }
  return out;
}
