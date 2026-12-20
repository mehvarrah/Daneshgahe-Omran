/**
 * Coastal Shoaling, Depth-Limited Breaking & Preliminary Breakwater Armor Engine (Faculty 11 · CE-999)
 * Pure TypeScript analytical engine — zero React/DOM dependencies.
 *
 * Units: SI (m, s, m/s, kg/m³, tonnes, kN).
 * Scope Notice:
 *  - Shoaling uses linear Airy energy-flux conservation (unrefracted normal incidence) up to
 *    depth-limited breaking H_b = 0.78 d_b.
 *  - Breakwater armor sizing uses the classical Hudson formula for preliminary educational intuition
 *    only (does NOT account for wave period T, storm duration N, core permeability P, or damage level S).
 *  - Shoreline evolution patterns (updrift accretion / downdrift erosion) are strictly QUALITATIVE —
 *    this module intentionally produces zero fabricated shoreline retreat/advance distances.
 */

import { GRAVITY_MS2, solveAiryDispersionK } from './offshore_wave_morison';

export interface CoastalShoalingArmorInput {
  /** Deep-water significant wave height H_0 (m) */
  H0_m: number;
  /** Wave period T (s) */
  T_s: number;
  /** Uniform seabed slope m = tan(β), e.g., 1/30 = 0.0333 */
  beachSlope: number;
  /** Armor unit / rock mass density ρ_r (kg/m³) */
  rhoRock_kgm3: number;
  /** Seawater mass density ρ_w (kg/m³) */
  rhoSea_kgm3: number;
  /** Hudson stability coefficient K_D (-) — e.g. 2.0 (breaking quarry rock), 4.0 (non-breaking rock), 7.0 (Tetrapod) */
  KD_hudson: number;
  /** Breakwater seaward face slope cot(α) (-), e.g. 2.0 for 1V:2H */
  cotAlpha: number;
}

export const DEFAULT_COASTAL_INPUT: CoastalShoalingArmorInput = {
  H0_m: 2.5,
  T_s: 9.0,
  beachSlope: 1 / 30,
  rhoRock_kgm3: 2650,
  rhoSea_kgm3: 1025,
  KD_hudson: 2.0,
  cotAlpha: 2.0,
};

export type BreakerType = 'spilling' | 'plunging' | 'surging';

export interface ShoalingStation {
  /** Offshore distance from shoreline x = d / m (m) */
  xFromShore_m: number;
  /** Still water depth d (m) */
  d_m: number;
  /** Local wavelength L(d) (m) */
  L_m: number;
  /** Local phase speed c(d) (m/s) */
  c_ms: number;
  /** Group speed ratio n = c_g / c ∈ [0.5, 1.0] */
  n_ratio: number;
  /** Shoaling coefficient K_s = sqrt(c_g0 / c_g) */
  Ks: number;
  /** Local wave height H(d): shoaled seaward of d_b, depth-limited 0.78 d inside surf zone */
  H_m: number;
  /** True when inside surf zone (d <= d_b) */
  isBroken: boolean;
}

export interface CoastalShoalingArmorAnalysis {
  input: CoastalShoalingArmorInput;
  L0_m: number;
  c0_ms: number;
  cg0_ms: number;
  /** Breaking water depth d_b where H_shoaled(d_b) = 0.78 d_b (m) */
  d_b_m: number;
  /** Depth-limited breaker wave height H_b = 0.78 d_b (m) */
  H_b_m: number;
  /** Shoaling coefficient at breaking K_s(d_b) */
  Ks_b: number;
  /** Local wavelength at breaking L(d_b) (m) */
  L_b_m: number;
  /** Surf-zone width x_surf = d_b / m (m) */
  surfZoneWidth_m: number;
  /** Iribarren surf-similarity parameter ξ_b = m / sqrt(H_b / L_0) */
  iribarren_xi_b: number;
  breakerType: BreakerType;
  /** Relative submerged armor density Δ = (ρ_r / ρ_w) - 1 */
  deltaSubmerged: number;
  /** Preliminary Hudson median armor stone mass M_50 using H_design = H_b (metric tonnes) */
  M50_tonnes: number;
  /** Preliminary Hudson median armor stone weight W_50 (kN) */
  W50_kN: number;
  /** Equivalent cube nominal diameter D_n50 = (M_50 / ρ_r)^(1/3) (m) */
  Dn50_m: number;
  /** Mass if design wave height increases by +20% (exact 1.2³ = 1.728× scaling) */
  M50_plus20PctWave_tonnes: number;
  /** Shoaling cross-section profile from offshore to shoreline */
  profile: ShoalingStation[];
}

export type CoastalInterventionId =
  | 'groin'
  | 'detached_breakwater'
  | 'seawall_revetment'
  | 'beach_nourishment';

export interface CoastalInterventionOption {
  id: CoastalInterventionId;
  qualitativeOnly: true;
  titleFa: string;
  titleEn: string;
  categoryFa: string;
  categoryEn: string;
  mechanismFa: string;
  mechanismEn: string;
  updriftEffectFa: string;
  updriftEffectEn: string;
  downdriftRiskFa: string;
  downdriftRiskEn: string;
  maintenanceFa: string;
  maintenanceEn: string;
}

export const COASTAL_INTERVENTION_OPTIONS: readonly CoastalInterventionOption[] = [
  {
    id: 'groin',
    qualitativeOnly: true,
    titleFa: 'آبخیز / موج‌شکن عمود بر ساحل (Groin / Jetty)',
    titleEn: 'Shore-Normal Groin / Jetty',
    categoryFa: 'سخت · تله‌اندازی انتقال رسوب کرانه‌ای',
    categoryEn: 'Hard · Longshore Drift Trap',
    mechanismFa: 'به صورت عمود بر خط ساحل ساخته می‌شود تا بخشی از جریان انتقال رسوب کرانه‌ای (Littoral Drift) را متوقف کرده و ساحل بالادست را پهن کند.',
    mechanismEn: 'Built perpendicular to the shoreline to intercept longshore littoral drift and widen the updrift beach.',
    updriftEffectFa: 'تجمع رسوب و پیشروی کیفی خط ساحل در سمت بالادست جریان (Updrift Accretion).',
    updriftEffectEn: 'Qualitative sediment fillet and shoreline advance on the updrift side (Updrift Accretion).',
    downdriftRiskFa: 'گرسنگی رسوبی و فرسایش تشدیدشده در سمت پایین‌دست (Downdrift Erosion) — مشکل را به همسایه منتقل می‌کند!',
    downdriftRiskEn: 'Sediment starvation and accelerated downdrift erosion — shifts the erosion problem to the neighboring beach!',
    maintenanceFa: 'نیازمند مزرعهٔ آبخیز تدریجی یا پرکردن اولیه با ماسه (Pre-filling) و پایش مداوم پایین‌دست.',
    maintenanceEn: 'Requires tapered groin fields or artificial pre-filling plus continuous downdrift monitoring.',
  },
  {
    id: 'detached_breakwater',
    qualitativeOnly: true,
    titleFa: 'موج‌شکن جدا از ساحل (Detached Breakwater)',
    titleEn: 'Offshore Detached Breakwater',
    categoryFa: 'سخت · میرایی انرژی موج موازی ساحل',
    categoryEn: 'Hard · Shore-Parallel Wave Attenuation',
    mechanismFa: 'موازی ساحل و در آب کم‌عمق ساخته می‌شود تا پیش از رسیدن امواج به ساحل آن‌ها را بشکند و پشت خود «منطقهٔ سایهٔ آرام» بسازد.',
    mechanismEn: 'Placed parallel to the shore in shallow water to break incoming waves and create a sheltered lee wave shadow.',
    updriftEffectFa: 'تشکیل برجستگی ماسه‌ای (Salient) یا اتصال کامل به ساحل (Tombolo) در پشت موج‌شکن.',
    updriftEffectEn: 'Forms a qualitative leeward sand salient or full tombolo connection behind the breakwater.',
    downdriftRiskFa: 'اگر تومبولو کامل تشکیل شود، مانند یک آبخیز بزرگ عمل کرده و انتقال رسوب را قطع و پایین‌دست را فرسوده می‌کند.',
    downdriftRiskEn: 'If a full tombolo closes the gap, it blocks littoral drift like a giant groin and triggers downdrift erosion.',
    maintenanceFa: 'بازرسی دوره‌ای جابه‌جایی سنگ‌های آرمور پس از طوفان و پایش آبشستگی پنجه (Toe Scour).',
    maintenanceEn: 'Post-storm armor-stone displacement inspection and submerged toe-scour monitoring.',
  },
  {
    id: 'seawall_revetment',
    qualitativeOnly: true,
    titleFa: 'دیوارهٔ ساحلی یا سنگ‌چین حفاظتی (Seawall / Revetment)',
    titleEn: 'Seawall / Armored Revetment',
    categoryFa: 'سخت · خط دفاعی نهایی پشت ساحل',
    categoryEn: 'Hard · Last-Line Backshore Defense',
    mechanismFa: 'دقیقاً روی مرز خشکی (پشت ساحل یا جادهٔ ساحلی) قرار می‌گیرد تا از عقب‌نشینی اراضی و تأسیسات پشت آن جلوگیری کند.',
    mechanismEn: 'Placed along the backshore boundary to armor upland roads, cliffs, and buildings against wave attack.',
    updriftEffectFa: 'حفظ خط دفاعی پشت دیوار در برابر هجوم مستقیم موج، اما بدون افزودن هیچ رسوب جدیدی به ساحل.',
    updriftEffectEn: 'Protects upland infrastructure behind the wall without supplying any new sand to the beach.',
    downdriftRiskFa: 'بازتاب موج در پای دیوار باعث آبشستگی پنجه (Toe Scour)، باریک شدن ساحل جلویی و فرسایش جناحی (Flanking) در دو انتها می‌شود.',
    downdriftRiskEn: 'Wave reflection drives toe scour, narrows the fronting beach, and causes flanking erosion at both wall ends.',
    maintenanceFa: 'ساخت سپر پنجه (Toe Apron)، لایهٔ فیلتر ژئوتکستایل/سنگی ضد شستشوی خاک پشت دیوار و تعمیر پس از طوفان.',
    maintenanceEn: 'Requires scour-resistant toe apron, granular/geotextile filter behind armor, and post-storm maintenance.',
  },
  {
    id: 'beach_nourishment',
    qualitativeOnly: true,
    titleFa: 'تغذیهٔ مصنوعی ساحل و تپهٔ ماسه‌ای (Nourishment & Dune)',
    titleEn: 'Beach Nourishment & Vegetated Dune',
    categoryFa: 'نرم / طبیعت‌مبنا · افزودن رسوب به چرخهٔ طبیعی',
    categoryEn: 'Soft / Nature-Based · Adding Sand to the Budget',
    mechanismFa: 'افزودن ماسهٔ هم‌دانه با رسوب طبیعی روی ساحل برای پهن کردن حاشیهٔ میرایی موج همراه با تثبیت تپهٔ ماسه‌ای پوشش‌دار.',
    mechanismEn: 'Places compatible borrow sand onto the beach to widen the natural wave-dissipation buffer alongside vegetated dunes.',
    updriftEffectFa: 'ساحل پهن‌تر انرژی موج را به‌تدریج مستهلک کرده و همزمان به پایین‌دست نیز رسوب هدیه می‌دهد.',
    updriftEffectEn: 'Wider beach dissipates wave energy naturally while feeding beneficial sand downdrift.',
    downdriftRiskFa: 'عمر طرح دائمی نیست؛ پس از چند سال یا یک طوفان بزرگ نیازمند تغذیهٔ مجدد دوره‌ای است و منبع ماسهٔ مناسب محدود است.',
    downdriftRiskEn: 'Sacrificial over time — requires periodic renourishment cycles and sustainable compatible borrow sand.',
    maintenanceFa: 'پایش نیمرخ ساحلی فصلی و برنامه‌ریزی بودجهٔ تغذیهٔ دوره‌ای (بدون قطع جریان رسوب طبیعی).',
    maintenanceEn: 'Seasonal beach-profile surveys and planned periodic renourishment without starving adjacent coasts.',
  },
] as const;

function computeLocalShoaling(
  d_m: number,
  T_s: number,
  H0_m: number,
  cg0_ms: number
): { L_m: number; c_ms: number; n_ratio: number; Ks: number; H_unbroken_m: number } {
  const k = solveAiryDispersionK(T_s, d_m);
  const kd = k * d_m;
  const L_m = (2 * Math.PI) / k;
  const c_ms = L_m / T_s;
  const twoKd = 2 * kd;
  const n_ratio = twoKd > 60 ? 0.5 : 0.5 * (1 + twoKd / Math.sinh(twoKd));
  const cg = n_ratio * c_ms;
  const Ks = Math.sqrt(cg0_ms / Math.max(1e-9, cg));
  return { L_m, c_ms, n_ratio, Ks, H_unbroken_m: Ks * H0_m };
}

export function evaluateCoastalShoalingAndArmor(
  raw: Partial<CoastalShoalingArmorInput> = {}
): CoastalShoalingArmorAnalysis {
  const input: CoastalShoalingArmorInput = {
    H0_m: Math.max(0.5, Math.min(8.0, raw.H0_m ?? DEFAULT_COASTAL_INPUT.H0_m)),
    T_s: Math.max(4.0, Math.min(18.0, raw.T_s ?? DEFAULT_COASTAL_INPUT.T_s)),
    beachSlope: Math.max(0.01, Math.min(0.15, raw.beachSlope ?? DEFAULT_COASTAL_INPUT.beachSlope)),
    rhoRock_kgm3: Math.max(2000, Math.min(3200, raw.rhoRock_kgm3 ?? DEFAULT_COASTAL_INPUT.rhoRock_kgm3)),
    rhoSea_kgm3: Math.max(995, Math.min(1040, raw.rhoSea_kgm3 ?? DEFAULT_COASTAL_INPUT.rhoSea_kgm3)),
    KD_hudson: Math.max(1.2, Math.min(12.0, raw.KD_hudson ?? DEFAULT_COASTAL_INPUT.KD_hudson)),
    cotAlpha: Math.max(1.25, Math.min(4.0, raw.cotAlpha ?? DEFAULT_COASTAL_INPUT.cotAlpha)),
  };

  const { H0_m, T_s, beachSlope, rhoRock_kgm3, rhoSea_kgm3, KD_hudson, cotAlpha } = input;
  const L0_m = (GRAVITY_MS2 * T_s * T_s) / (2 * Math.PI);
  const c0_ms = L0_m / T_s;
  const cg0_ms = 0.5 * c0_ms;

  // Bisection for depth-limited breaking depth d_b where Ks(d_b)*H0 - 0.78*d_b = 0
  let lo = 0.15;
  let hi = Math.max(25, 3.0 * H0_m);
  for (let i = 0; i < 40; i++) {
    const mid = 0.5 * (lo + hi);
    const { H_unbroken_m } = computeLocalShoaling(mid, T_s, H0_m, cg0_ms);
    if (H_unbroken_m > 0.78 * mid) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const d_b_m = 0.5 * (lo + hi);
  const breakState = computeLocalShoaling(d_b_m, T_s, H0_m, cg0_ms);
  const H_b_m = 0.78 * d_b_m;
  const surfZoneWidth_m = d_b_m / beachSlope;

  const iribarren_xi_b = beachSlope / Math.sqrt(H_b_m / L0_m);
  const breakerType: BreakerType =
    iribarren_xi_b < 0.4 ? 'spilling' : iribarren_xi_b <= 2.0 ? 'plunging' : 'surging';

  // Preliminary Hudson armor sizing at breaking depth (H_design = H_b)
  const deltaSubmerged = rhoRock_kgm3 / rhoSea_kgm3 - 1;
  const M50_kg =
    (rhoRock_kgm3 * Math.pow(H_b_m, 3)) /
    (KD_hudson * Math.pow(deltaSubmerged, 3) * cotAlpha);
  const M50_tonnes = M50_kg / 1000;
  const W50_kN = (M50_kg * GRAVITY_MS2) / 1000;
  const Dn50_m = Math.cbrt(M50_kg / rhoRock_kgm3);
  const M50_plus20PctWave_tonnes = M50_tonnes * Math.pow(1.2, 3);

  // Build 18 cross-section stations from d_max down to near-shoreline
  const dMax = Math.max(12, Math.min(24, 3.8 * d_b_m));
  const nStations = 18;
  const profile: ShoalingStation[] = [];
  for (let i = 0; i < nStations; i++) {
    const frac = i / (nStations - 1); // 0 offshore -> 1 near shore
    const d_m = Math.max(0.25, dMax * (1 - frac) + 0.25 * frac);
    const local = computeLocalShoaling(d_m, T_s, H0_m, cg0_ms);
    const isBroken = d_m <= d_b_m;
    const H_m = isBroken ? 0.78 * d_m : local.H_unbroken_m;
    profile.push({
      xFromShore_m: d_m / beachSlope,
      d_m,
      L_m: local.L_m,
      c_ms: local.c_ms,
      n_ratio: local.n_ratio,
      Ks: local.Ks,
      H_m,
      isBroken,
    });
  }

  return {
    input,
    L0_m,
    c0_ms,
    cg0_ms,
    d_b_m,
    H_b_m,
    Ks_b: breakState.Ks,
    L_b_m: breakState.L_m,
    surfZoneWidth_m,
    iribarren_xi_b,
    breakerType,
    deltaSubmerged,
    M50_tonnes,
    W50_kN,
    Dn50_m,
    M50_plus20PctWave_tonnes,
    profile,
  };
}
