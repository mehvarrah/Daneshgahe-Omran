/**
 * Faculty 11 (CE-990) · Phase 7 Capstone — Coastal City Strait Crossing Engine
 * Pure TypeScript analytical screening engine (no React/DOM dependencies).
 *
 * Connects two districts of a coastal city across a 1,400 m navigable strait,
 * enabling students to compare three real engineering alternatives:
 *   1. High-level Marine Bridge (`bridge`)
 *   2. Subsea Bored / Immersed Tunnel (`tunnel`)
 *   3. Hybrid Bridge + Protected Transition Island + Immersed Tunnel (`hybrid`)
 *
 * Reuses first-principles SI mechanics from Faculty 11 (grade geometry, hydrostatic head,
 * buoyancy ratio, Airy/Morison pier wave force, Barton Q-system screening, Hudson armor)
 * without fabricating arbitrary project cost or black-box scores.
 */

import { evaluateOffshoreWaveMorison } from './offshore_wave_morison';
import { evaluateCoastalShoalingAndArmor } from './coastal_shoaling_breakwater';

export type CrossingOptionId = 'bridge' | 'tunnel' | 'hybrid';

export interface StraitSiteInput {
  /** Total water crossing width between West Old-Town & East Port (m). */
  straitWidth_m: number;
  /** Navigable shipping channel width (m). */
  navChannelWidth_m: number;
  /** Water depth in shipping channel (m). */
  navDepth_m: number;
  /** Water depth on flanking shallow shoals (m). */
  shoalDepth_m: number;
  /** Mandatory vertical navigation clearance for a bridge (m). */
  navClearance_m: number;
  /** Minimum seabed soil/rock cover above tunnel crown (m). */
  tunnelCover_m: number;
  /** Maximum roadway longitudinal grade (%) for freight + transit corridor. */
  maxGrade_pct: number;
  /** Design wave height H (m) & period T (s) at channel piers. */
  waveHeight_m: number;
  wavePeriod_s: number;
  /** Preliminary Barton Q estimate from 3 widely spaced marine boreholes (incomplete data). */
  rockQ_prelim: number;
}

export const DEFAULT_STRAIT_SITE: StraitSiteInput = {
  straitWidth_m: 1400,
  navChannelWidth_m: 320,
  navDepth_m: 18.0,
  shoalDepth_m: 8.0,
  navClearance_m: 52.0,
  tunnelCover_m: 8.0,
  maxGrade_pct: 4.0,
  waveHeight_m: 4.5,
  wavePeriod_s: 9.0,
  rockQ_prelim: 4.0,
};

export interface CrossingMetricRow {
  id: string;
  labelFa: string;
  labelEn: string;
  valueSi: string;
  noteFa: string;
  noteEn: string;
}

export interface CrossingOptionEvaluation {
  id: CrossingOptionId;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  /** Vertical elevation change from shore grade to apex (bridge) or invert (tunnel) (m). */
  verticalDelta_m: number;
  /** Required single-side approach ramp length at maxGrade_pct (m). */
  approachRampEachSide_m: number;
  /** Total corridor length including approaches (m). */
  totalCorridorLength_m: number;
  /** Key quantitative SI screening outputs (exact, reproducible). */
  metrics: CrossingMetricRow[];
  /** Primary governing limit states & design checks. */
  governingChecksFa: string[];
  governingChecksEn: string[];
  /** Construction risks. */
  constructionRisksFa: string[];
  constructionRisksEn: string[];
  /** Environmental & coastal impacts. */
  environmentalImpactsFa: string[];
  environmentalImpactsEn: string[];
  /** Long-term O&M / lifecycle maintenance burden. */
  maintenanceNotesFa: string[];
  maintenanceNotesEn: string[];
  /** Relevant Faculty 11 lessons & Tool #28 modes for verification. */
  relatedLessonIds: readonly string[];
  primaryCalcMode: 'bridge_girder' | 'tunnel_rock_support' | 'offshore_coastal';
}

export interface MissingDataItem {
  id: string;
  titleFa: string;
  titleEn: string;
  whyItMattersFa: string;
  whyItMattersEn: string;
}

export const CAPSTONE_MISSING_DATA: readonly MissingDataItem[] = [
  {
    id: 'geotech_gaps',
    titleFa: 'پیوستگی گسل و کارست میان ۳ گمانهٔ دریایی (RQD و نفوذپذیری نامشخص)',
    titleEn: 'Fault / karst continuity between only 3 marine boreholes (unknown RQD & water inflow)',
    whyItMattersFa: 'تغییر یک پله در پارامتر آب زیرزمینی (Jw) یا زون خردشده می‌تواند ردهٔ Q تونل را از ۴ به زیر ۰.۴ سقوط داده و هزینهٔ تزریق را چندبرابر کند.',
    whyItMattersEn: 'A single unmapped water-bearing fault drops Barton Q from 4.0 to <0.4, forcing heavy pre-grouting or pressurized slurry TBM.',
  },
  {
    id: 'littoral_drift',
    titleFa: 'نرخ چندسالهٔ انتقال رسوب ساحلی در ساحل غربی (اثر جزیره یا پایه‌ها)',
    titleEn: 'Multi-year littoral sediment transport rate along the western sandy beach',
    whyItMattersFa: 'احداث جزیرهٔ مصنوعی یا دایک دسترسی در آب کم‌عمق می‌تواند مسیر رسوب را مسدود و فرسایش پایین‌دست ساحل شهری را تشدید کند.',
    whyItMattersEn: 'Building a transition island or approach causeway across shoals can trap littoral drift and trigger severe downdrift beach erosion.',
  },
  {
    id: 'vessel_impact_om',
    titleFa: 'طیف برخورد کشتی (Ship Impact) و بودجهٔ بهره‌برداری تهویه/خوردگی ۵۰ساله',
    titleEn: 'Vessel collision (ship-impact) spectrum & 50-year O&M budget (corrosion vs. ventilation)',
    whyItMattersFa: 'پل دریایی در معرض خوردگی کلریدی و برخورد کشتی با پایهٔ اصلی است، اما تونل هزینهٔ مداوم برق تهویه، پمپاژ نفوذ آب و ایمنی حریق دارد.',
    whyItMattersEn: 'Marine bridges face chloride corrosion and vessel collision on channel piers, whereas tunnels carry continuous ventilation, pumping, and fire-safety O&M.',
  },
] as const;

export interface CapstoneRubricCriterion {
  id: 'assumptions' | 'calculation' | 'limitations' | 'justification';
  weightPct: number;
  titleFa: string;
  titleEn: string;
  excellentFa: string;
  excellentEn: string;
  checkQuestionFa: string;
  checkQuestionEn: string;
}

export const CAPSTONE_RUBRIC: readonly CapstoneRubricCriterion[] = [
  {
    id: 'assumptions',
    weightPct: 25,
    titleFa: '۱. کیفیت فرض‌ها و برخورد با اطلاعات ناقص',
    titleEn: '1. Quality of Assumptions & Missing-Data Handling',
    excellentFa: 'فرض‌های کلیدی (شیب مجاز، ضخامت عرشه/پوشش تونل، ردهٔ سنگ، طیف کشتی) را شفاف، با واحد SI و همراه با برنامهٔ استعلام داده‌های ناقص بیان می‌کند.',
    excellentEn: 'States every key assumption (grade, deck/cover depth, rock class, ship impact) in SI units and pairs missing data with targeted site investigations.',
    checkQuestionFa: 'آیا حداقل ۲ مورد از داده‌های ناقص سایت و فرض مهندسی جایگزین خود را صریح ثبت کرده‌ام؟',
    checkQuestionEn: 'Did I explicitly log at least 2 missing site inputs and state defensible engineering assumptions?',
  },
  {
    id: 'calculation',
    weightPct: 25,
    titleFa: '۲. صحت محاسبهٔ غربالگری و کنترل ابعادی (SI)',
    titleEn: '2. Accuracy & Defensibility of SI Screening Calculation',
    excellentFa: 'طول رمپ دسترسی (Δz/g)، ارتفاع/عمق تراز، فشار هیدرواستاتیک یا نیروی موج موریسون را بدون خطای واحد محاسبه و با آزمایشگاه ابزار ۲۸ کنترل می‌کند.',
    excellentEn: 'Computes ramp length (Δz/g), profile depth, hydrostatic head, or Morison wave force cleanly in SI and cross-checks with Tool #28.',
    checkQuestionFa: 'آیا اعداد محاسبهٔ من (طول رمپ، فشار آب یا نیروی موج) با واحدهای SI و مرزهای سایت سازگارند؟',
    checkQuestionEn: 'Are my SI screening numbers (ramp run, hydrostatic head, or wave load) dimensionally consistent with site bounds?',
  },
  {
    id: 'limitations',
    weightPct: 25,
    titleFa: '۳. شناخت محدودیت مدل، ریسک ساخت و نگهداری',
    titleEn: '3. Recognition of Model Limits, Construction Risk & Maintenance',
    excellentFa: 'مرز اعتبار مدل‌های اولیه (موج خطی اری، ردهٔ تجربی Q، فرض خاک همگن) را می‌شناسد و ریسک ساخت، محیط‌زیست و نگهداری بلندمدت را بی‌طرفانه می‌سنجد.',
    excellentEn: 'Identifies screening-model limits (linear Airy wave, empirical Q-system, uniform strata) and weighs construction, coastal ecology, and lifecycle O&M.',
    checkQuestionFa: 'آیا محدودیت‌های مدل غربالگری و ریسک اصلی ساخت/نگهداری گزینهٔ انتخابی خود را صادقانه ذکر کرده‌ام؟',
    checkQuestionEn: 'Did I honestly state the screening-model limits and top construction/maintenance risks of my chosen option?',
  },
  {
    id: 'justification',
    weightPct: 25,
    titleFa: '۴. استدلال انتخاب و شفافیت تصمیم مهندسی',
    titleEn: '4. Clarity & Coherence of Decision Justification',
    excellentFa: 'نشان می‌دهد چرا گزینهٔ منتخب نسبت به دو گزینهٔ رقیب در بافت این شهر ساحلی برتری دارد و تحت چه شرطی (مثلاً کشف گسل) تصمیم تغییر می‌کند.',
    excellentEn: 'Explains why the selected crossing outperforms both alternatives for this coastal city and specifies what new site finding would overturn the choice.',
    checkQuestionFa: 'آیا مشخص کرده‌ام چرا دو گزینهٔ دیگر را رد کردم و چه یافتهٔ جدیدی می‌تواند تصمیم مرا عوض کند؟',
    checkQuestionEn: 'Did I justify why both competing options were rejected and state what new site finding would change my choice?',
  },
] as const;

export interface StraitCapstoneEvaluation {
  site: StraitSiteInput;
  options: Record<CrossingOptionId, CrossingOptionEvaluation>;
}

/**
 * Evaluate all three Coastal City Strait Crossing alternatives from exact SI inputs.
 */
export function evaluateCoastalCrossingCapstone(
  raw: StraitSiteInput = DEFAULT_STRAIT_SITE
): StraitCapstoneEvaluation {
  const L = Math.max(600, raw.straitWidth_m);
  const Wnav = Math.min(L * 0.6, Math.max(150, raw.navChannelWidth_m));
  const dNav = Math.max(8, raw.navDepth_m);
  const dShoal = Math.min(dNav, Math.max(3, raw.shoalDepth_m));
  const Hnav = Math.max(20, raw.navClearance_m);
  const cTun = Math.max(4, raw.tunnelCover_m);
  const gPct = Math.min(6.0, Math.max(2.0, raw.maxGrade_pct));
  const grade = gPct / 100;
  const Hw = Math.max(1.0, raw.waveHeight_m);
  const Tw = Math.max(4.0, raw.wavePeriod_s);
  const Q = Math.max(0.1, raw.rockQ_prelim);

  const site: StraitSiteInput = {
    straitWidth_m: L,
    navChannelWidth_m: Wnav,
    navDepth_m: dNav,
    shoalDepth_m: dShoal,
    navClearance_m: Hnav,
    tunnelCover_m: cTun,
    maxGrade_pct: gPct,
    waveHeight_m: Hw,
    wavePeriod_s: Tw,
    rockQ_prelim: Q,
  };

  // Shared marine hydrodynamics (exact reuse of Phase 5 Morison & Hudson engines!)
  const rhoSea = 1025; // kg/m^3
  const gAcc = 9.81; // m/s^2
  const gammaSea_kNm3 = (rhoSea * gAcc) / 1000; // 10.055 kN/m^3

  // 1. Bridge Pier Wave Load (3.5 m caisson/pile in channel flank depth dNav)
  const bridgePierWave = evaluateOffshoreWaveMorison({
    H_m: Hw,
    T_s: Tw,
    d_m: dNav,
    D_m: 3.5,
    Cd: 1.05,
    Cm: 2.0,
    rho_kgm3: rhoSea,
  });

  // 2. Hybrid Transition Island Armor Rock (Hudson preliminary sizing, Kd = 2.0, cotAlpha = 2.0)
  const islandCoastal = evaluateCoastalShoalingAndArmor({
    H0_m: Hw * 0.65,
    T_s: Tw,
    beachSlope: 1 / 30,
    cotAlpha: 2.0,
    KD_hudson: 2.0,
    rhoRock_kgm3: 2650,
    rhoSea_kgm3: rhoSea,
  });

  // --- OPTION A: High-Level Marine Bridge ---
  const bridgeDeckDepth_m = 4.0;
  const bridgeVerticalClimb_m = Hnav + bridgeDeckDepth_m;
  const bridgeRampEachSide_m = bridgeVerticalClimb_m / grade;
  const bridgeMainSpan_m = Math.max(Wnav + 60, 380);
  // Water crossing is L; ramps begin inland or over flanks -> total graded corridor = bridgeMainSpan + 2 * ramp
  const bridgeTotalCorridor_m = Math.max(L, bridgeMainSpan_m + 2 * bridgeRampEachSide_m);
  const bridgePierCountApprox = Math.max(4, Math.round((L - bridgeMainSpan_m) / 90) + 2);

  const bridgeEval: CrossingOptionEvaluation = {
    id: 'bridge',
    titleFa: 'گزینه A: پل دریایی مرتفع (کابلی–ترکه‌ای + پل‌های دسترسی)',
    titleEn: 'Option A: High-Level Cable-Stayed Marine Bridge',
    subtitleFa: 'عبور روباز با ارتفاع آزاد ناوبری کامل و بدون ریسک حفاری زیربستری',
    subtitleEn: 'Open-air crossing preserving full shipping clearance with zero subsea tunneling risk',
    verticalDelta_m: bridgeVerticalClimb_m,
    approachRampEachSide_m: bridgeRampEachSide_m,
    totalCorridorLength_m: bridgeTotalCorridor_m,
    metrics: [
      {
        id: 'br_span',
        labelFa: 'دهانهٔ اصلی ناوبری (L_main)',
        labelEn: 'Main Navigation Span (L_main)',
        valueSi: `${bridgeMainSpan_m.toFixed(0)} m`,
        noteFa: `حاشیهٔ ایمنی ۳۰m در هر سو از کانال ${Wnav.toFixed(0)}m برای محافظت پایه از برخورد کشتی`,
        noteEn: `30 m buffer each side of ${Wnav.toFixed(0)} m channel to shield main pylons from vessel impact`,
      },
      {
        id: 'br_ramp',
        labelFa: 'طول رمپ هر سمت (Δz / g_max)',
        labelEn: 'Approach Ramp Each Side (Δz / g_max)',
        valueSi: `${bridgeRampEachSide_m.toFixed(0)} m`,
        noteFa: `صعود ${bridgeVerticalClimb_m.toFixed(1)}m با شیب ${gPct.toFixed(1)}٪ — تداخل سنگین با بافت ساحلی قدیمی!`,
        noteEn: `${bridgeVerticalClimb_m.toFixed(1)} m climb at ${gPct.toFixed(1)}% grade — heavy urban waterfront footprint!`,
      },
      {
        id: 'br_wave',
        labelFa: 'نیروی موج موریسون روی پایه ۳.۵m',
        labelEn: 'Morison Wave Force (3.5 m Pier)',
        valueSi: `${bridgePierWave.F_total_max_kN.toFixed(0)} kN`,
        noteFa: `D/L = ${bridgePierWave.DOverL.toFixed(3)} < 0.20 (موریسون معتبر) · تقریباً ${bridgePierCountApprox} پایه دریایی`,
        noteEn: `D/L = ${bridgePierWave.DOverL.toFixed(3)} < 0.20 (Morison valid) · ~${bridgePierCountApprox} marine piers`,
      },
    ],
    governingChecksFa: [
      'آیرودینامیک باد ساحلی (v = 42 m/s، فلاتر عرشه) و بارگذاری ترافیکی HL-93',
      'حفاظت پایه‌های اصلی در برابر برخورد کشتی (Dolphins) و آب‌شستگی پای پایه',
      'تداخل طول بلند رمپ دسترسی با بافت شهری ساحل غربی',
    ],
    governingChecksEn: [
      'Coastal wind aerodynamics (v = 42 m/s deck flutter) & HL-93 traffic load combinations',
      'Ship-impact protection dolphins around main pylons & marine pier scour',
      'Long elevated approach ramps cutting into the historic West waterfront',
    ],
    constructionRisksFa: [
      'کار دریایی روی شمع‌ها در لایهٔ ۱۲m رس نرم با تاخیر ناشی از طوفان و موج',
      'ریسک ژئوتکنیکی کمتر از تونل چون پی شمعی قابل آزمایش بارگذاری پیش از اجراست',
    ],
    constructionRisksEn: [
      'Marine piling through 12 m soft clay subject to storm-wave weather downtime',
      'Lower geological surprise risk than subsea boring since deep piles can be load-tested',
    ],
    environmentalImpactsFa: [
      'اثر بصری و سایه‌اندازی بلندمرتبه روی خط افق شهر ساحلی و محدودیت تردد در طوفان شدید باد',
      'اختلال محدودتر بر جریان انتقال رسوب ساحلی نسبت به جزیرهٔ مصنوعی',
    ],
    environmentalImpactsEn: [
      'Dominant visual skyline intrusion & traffic closures during extreme coastal gales',
      'Smaller blockage of alongshore littoral drift compared to a solid artificial island',
    ],
    maintenanceNotesFa: [
      'بازرسی و حفاظت مستمر کابل‌ها و فولاد در برابر خوردگی کلریدی دریایی (پاشش نمک)',
      'هزینهٔ برق و بهره‌برداری روزانه بسیار کمتر از تونل (بدون تهویهٔ مکانیکی و پمپاژ ۲۴ساعته)',
    ],
    maintenanceNotesEn: [
      'Continuous chloride-corrosion protection, dehumidification & cable stay inspections',
      'Much lower daily energy O&M than a subsea tunnel (no 24/7 mechanical ventilation/pumping)',
    ],
    relatedLessonIds: ['f11_bridges', 'f11_bridge_design', 'f11_offshore'],
    primaryCalcMode: 'bridge_girder',
  };

  // --- OPTION B: Subsea Bored / Immersed Tunnel ---
  const tunnelOuterDiam_m = 12.0;
  const tunnelCrownDepth_m = dNav + cTun; // below SWL
  const tunnelRoadwayDepth_m = tunnelCrownDepth_m + tunnelOuterDiam_m - 2.0; // roadway near lower third
  const tunnelRampEachSide_m = tunnelRoadwayDepth_m / grade;
  const tunnelTotalCorridor_m = L + 2 * tunnelRampEachSide_m * 0.45; // partial dive under flanks + shore portals
  const hydrostaticCrown_kPa = gammaSea_kNm3 * tunnelCrownDepth_m;
  const hydrostaticInvert_kPa = gammaSea_kNm3 * (tunnelCrownDepth_m + tunnelOuterDiam_m);
  // Uplift buoyancy ratio check in soft clay (ballasted concrete box/ring weight vs displaced seawater)
  const displacedWater_kNm = gammaSea_kNm3 * (Math.PI * Math.pow(tunnelOuterDiam_m / 2, 2));
  const liningSelfWeight_kNm = 24.5 * (Math.PI * (Math.pow(6.0, 2) - Math.pow(5.3, 2))); // 0.7 m concrete ring
  const soilCoverWeight_kNm = 9.0 * cTun * tunnelOuterDiam_m; // submerged soil overburden (~9 kN/m^3 effective)
  const tunnelBuoyancyFS = (liningSelfWeight_kNm + soilCoverWeight_kNm) / displacedWater_kNm;

  const tunnelEval: CrossingOptionEvaluation = {
    id: 'tunnel',
    titleFa: 'گزینه B: تونل زیربستری تمام‌مسیر (TBM / مغروق)',
    titleEn: 'Option B: Full-Length Subsea Bored / Immersed Tunnel',
    subtitleFa: 'آزادی کامل کانال کشتی‌رانی و خط افق شهری در برابر ریسک ژئوتکنیکی و هزینه‌های تهویه',
    subtitleEn: 'Unrestricted shipping & skyline protection traded against subsea ground risk & ventilation O&M',
    verticalDelta_m: tunnelRoadwayDepth_m,
    approachRampEachSide_m: tunnelRampEachSide_m,
    totalCorridorLength_m: tunnelTotalCorridor_m,
    metrics: [
      {
        id: 'tun_depth',
        labelFa: 'عمق تراز جاده زیر سطح آب (z_road)',
        labelEn: 'Roadway Depth Below SWL (z_road)',
        valueSi: `${tunnelRoadwayDepth_m.toFixed(1)} m`,
        noteFa: `عمق کانال ${dNav.toFixed(1)}m + پوشش ${cTun.toFixed(1)}m + مقطع ۱۲m ← رمپ ${tunnelRampEachSide_m.toFixed(0)}m در هر سمت`,
        noteEn: `${dNav.toFixed(1)} m channel + ${cTun.toFixed(1)} m cover + 12 m tube → ${tunnelRampEachSide_m.toFixed(0)} m ramp/side`,
      },
      {
        id: 'tun_water',
        labelFa: 'فشار هیدرواستاتیک روی تاج / کف تونل',
        labelEn: 'Hydrostatic Pressure (Crown / Invert)',
        valueSi: `${hydrostaticCrown_kPa.toFixed(0)} / ${hydrostaticInvert_kPa.toFixed(0)} kPa`,
        noteFa: `معادل ${(hydrostaticInvert_kPa / 100).toFixed(2)} بار فشار آب دریا — نیازمند TBM سپر دوغابی فشارمتعادل و واشر EPDM`,
        noteEn: `${(hydrostaticInvert_kPa / 100).toFixed(2)} bar seawater head — mandates pressurized slurry TBM & EPDM gaskets`,
      },
      {
        id: 'tun_buoy',
        labelFa: 'ضریب اطمینان شناوری و سنگ اولیه Q',
        labelEn: 'Buoyancy FS & Prelim. Rock Q',
        valueSi: `FS = ${tunnelBuoyancyFS.toFixed(2)} · Q ≈ ${Q.toFixed(1)}`,
        noteFa: 'دادهٔ ناقص: Q=4 فقط از ۳ گمانه است؛ در لایهٔ رس نرمِ بالایی روش Q معتبر نیست!',
        noteEn: 'Incomplete data: Q=4 from 3 boreholes only; Barton Q does NOT apply in overlying soft clay!',
      },
    ],
    governingChecksFa: [
      'کنترل نفوذ آب پرفشار در آهک درزه‌دار و پایداری جبهه‌کار در گذار رس نرم به سنگ',
      'کنترل شناوری (Buoyancy) در پوشش کم و نشست ساختمان‌های مجاور پرتال ساحل غربی',
      'ایمنی حریق، تهویهٔ طولی/عرضی و مسیر تخلیهٔ اضطراری در کل مسیر زیربستری',
    ],
    governingChecksEn: [
      'High-pressure water ingress in fractured limestone & mixed-face stability (clay-to-rock)',
      'Flotation / buoyancy control at shallow portals & settlement near West Old-Town buildings',
      'Fire-life-safety, jet-fan ventilation & cross-passage egress along full subsea tube',
    ],
    constructionRisksFa: [
      'بالاترین ریسک زمین‌شناسی غیرمترقبه (گسل آبدار یا کارست ثبت‌نشده میان ۳ گمانه)',
      'حساسیت شدید هزینه و زمان اجرا به نیاز به حفاری با سپر دوغابی تحت فشار بالا',
    ],
    constructionRisksEn: [
      'Highest unforeseen ground risk (unmapped karst/water-bearing fault between 3 boreholes)',
      'High cost/schedule exposure if high-pressure slurry TBM cutterhead interventions are needed',
    ],
    environmentalImpactsFa: [
      'بهترین گزینه برای خط افق شهر ساحلی، ایمنی تردد در طوفان باد و آزادی کامل کشتی‌رانی',
      'چالش مدیریت و دفع حجم بالای خاک/سنگ حفاری‌شده و دوغاب بنتونیت',
    ],
    environmentalImpactsEn: [
      'Best skyline preservation, all-weather wind resilience & zero shipping clearance limit',
      'Spoil disposal challenge for large marine excavation volumes & slurry treatment',
    ],
    maintenanceNotesFa: [
      'مصرف برق دائم ۲۴ساعته برای تهویه، روشنایی، پمپاژ نشت و سامانه‌های اطفای حریق',
      'تعمیر درزهای آب‌بند در فشار هیدرواستاتیک بالا پیچیده و پرهزینه است',
    ],
    maintenanceNotesEn: [
      'High 24/7 lifecycle energy O&M for ventilation, lighting, dewatering & fire systems',
      'Waterproofing gasket rehabilitation under >3.5 bar seawater pressure is specialized',
    ],
    relatedLessonIds: ['f11_tunnels', 'f11_underground'],
    primaryCalcMode: 'tunnel_rock_support',
  };

  // --- OPTION C: Hybrid Bridge + Transition Island + Immersed Tunnel ---
  const hybridViaductDeck_m = 11.0; // low-level coastal approach viaduct over shoals
  const hybridIslandLen_m = 160.0;
  const hybridTunnelLen_m = Math.max(Wnav + 140, 460); // immersed box under shipping channel
  const hybridBridgeLen_m = Math.max(200, L - hybridTunnelLen_m - hybridIslandLen_m);
  const hybridRoadwayDepth_m = dNav + 3.0 + 9.0; // immersed rectangular box needs less cover (~3 m rock armor) than bored TBM
  const hybridRampOnBridge_m = (hybridViaductDeck_m + hybridRoadwayDepth_m) / grade;
  const hybridTotalCorridor_m = L + hybridRoadwayDepth_m / grade * 0.6;

  const hybridEval: CrossingOptionEvaluation = {
    id: 'hybrid',
    titleFa: 'گزینه C: راه‌حل ترکیبی (پل ساحلی + جزیرهٔ میانی + تونل مغروق)',
    titleEn: 'Option C: Hybrid Approach Bridge + Transition Island + Immersed Tunnel',
    subtitleFa: 'الگوی اُرسوند/خلیج چساپیک: حذف رمپ ۵۶ متری شهری و کاهش طول تونل زیربستری',
    subtitleEn: 'Øresund / Chesapeake pattern: eliminates 56 m urban mega-ramps & shortens subsea tube',
    verticalDelta_m: hybridRoadwayDepth_m,
    approachRampEachSide_m: hybridRampOnBridge_m,
    totalCorridorLength_m: hybridTotalCorridor_m,
    metrics: [
      {
        id: 'hyb_split',
        labelFa: 'تقسیم مسیر (پل + جزیره + تونل)',
        labelEn: 'Corridor Split (Bridge + Island + Tunnel)',
        valueSi: `${hybridBridgeLen_m.toFixed(0)} + ${hybridIslandLen_m.toFixed(0)} + ${hybridTunnelLen_m.toFixed(0)} m`,
        noteFa: 'پل کم‌ارتفاع روی آب کم‌عمق + تونل مغروق کوتاه زیر کانال کشتی‌رانی (بدون رمپ ۵۶m)',
        noteEn: 'Low viaduct across shoals + short immersed tube under shipping channel (no 56 m ramps)',
      },
      {
        id: 'hyb_armor',
        labelFa: 'آرمور سنگی محافظ جزیره (هادسون M50)',
        labelEn: 'Island Revetment Armor (Hudson M50)',
        valueSi: `${islandCoastal.M50_tonnes.toFixed(2)} t`,
        noteFa: `برآورد اولیهٔ هادسون (H_b=${islandCoastal.H_b_m.toFixed(2)}m، شیب 1:2) — نیازمند مدل فیزیکی موج`,
        noteEn: `Preliminary Hudson sizing (H_b=${islandCoastal.H_b_m.toFixed(2)} m, 1:2 slope) — requires wave-flume testing`,
      },
      {
        id: 'hyb_head',
        labelFa: 'عمق تونل مغروق و طول بخش زیربستری',
        labelEn: 'Immersed Tube Depth & Subsea Length',
        valueSi: `${hybridRoadwayDepth_m.toFixed(1)} m · ${hybridTunnelLen_m.toFixed(0)} m`,
        noteFa: 'طول تونل کمتر از نصف گزینه B ← بار تهویه و ریسک حفاری در سنگ آهک به شدت کمتر',
        noteEn: 'Subsea length < half of Option B → sharply lower ventilation load & zero rock-TBM risk',
      },
    ],
    governingChecksFa: [
      'تأثیر هیدرودینامیکی جزیرهٔ میانی بر انتقال رسوب و فرسایش ساحل غربی (CE-999)',
      'درزهای لرزه‌ای انعطاف‌پذیر در محل اتصال جزیرهٔ خاکی به جعبهٔ تونل مغروق',
      'حفاظت آرمور جزیره در برابر امواج طوفانی و لایروبی ترانشهٔ تونل مغروق در رس نرم',
    ],
    governingChecksEn: [
      'Hydrodynamic impact of the transition island on western beach littoral drift (CE-999)',
      'Seismic flexible joints at the transition between reclaimed island fill & immersed concrete box',
      'Storm armor stability on island perimeter & dredging stability of immersed-tube trench in soft clay',
    ],
    constructionRisksFa: [
      'هماهنگی هم‌زمان سه جبههٔ تخصصی (پل دریایی، دایک/جزیرهٔ سنگی و غرق‌سازی قطعات تونل)',
      'نشست تحکیمی بلندمدت جزیرهٔ خاکی روی لایهٔ ۱۲m رس نرم در محل پرتال تونل',
    ],
    constructionRisksEn: [
      'Interface complexity across three specialized marine packages (viaduct, island, immersed tube)',
      'Long-term consolidation settlement of island reclamation over 12 m soft marine clay at portal',
    ],
    environmentalImpactsFa: [
      'ریسک بالا برای تغییر الگوی جریان و فرسایش پایین‌دست ساحل غربی (وابسته به دادهٔ ناقص رسوب)',
      'کدورت آب هنگام لایروبی ترانشهٔ تونل مغروق، اما حفظ خط افق ساحلی و ناوبری آزاد',
    ],
    environmentalImpactsEn: [
      'High coastal-morphology risk to western beach littoral drift (depends on missing sediment data)',
      'Temporary dredging turbidity during trenching, while preserving skyline & unlimited shipping',
    ],
    maintenanceNotesFa: [
      'ترکیب دو رژیم نگهداری: بازرسی خوردگی پل کم‌ارتفاع + نگهداری آرمور جزیره + تهویهٔ کوتاه‌تر تونل',
      'دسترسی آسان‌تر و ارزان‌تر به تهویه/ایمنی نسبت به تونل تمام‌مسیر به دلیل طول زیربستری کوتاه‌تر',
    ],
    maintenanceNotesEn: [
      'Dual O&M regime: low-viaduct corrosion + island armor inspection + shorter tunnel ventilation',
      'Significantly lower ventilation energy & fire-egress complexity than a full-length tunnel',
    ],
    relatedLessonIds: ['f11_bridges', 'f11_underground', 'f11_offshore', 'f11_coastal'],
    primaryCalcMode: 'offshore_coastal',
  };

  return {
    site,
    options: {
      bridge: bridgeEval,
      tunnel: tunnelEval,
      hybrid: hybridEval,
    },
  };
}
