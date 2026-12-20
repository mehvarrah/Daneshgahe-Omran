/**
 * Preliminary Multi-Girder Bridge Design Engine (Faculty 11 · Phase 2 · CE-992)
 * Pure TypeScript analytical SI engine (no React/DOM dependencies).
 *
 * Educational analysis model:
 * - Simply supported single span L (m)
 * - 3-axle Design Truck (proportionate 35/145 * P_heavy, P_heavy, P_heavy at 4.3 m + rearSpacing_m)
 * - 2-axle Design Tandem (110 kN + 110 kN at 1.2 m)
 * - Uniform design lane load w_lane (default 9.3 kN/m) — NOT multiplied by dynamic allowance IM
 * - Separate structural dead load DC (factor 1.25) and wearing surface DW (factor 1.50)
 * - Compares separate-peak envelope upper bound (as used in `special_structures_lab: bridge_girder`)
 *   against exact co-located Strength I peak along the span.
 *
 * Units: SI (m, mm, kN, kN·m, %).
 */

import {
  calcSpecialStructuresLab,
  type SpecialStructuresLabInputs,
} from '../civil_calculators/special_structures_calculator';

export interface BridgeGirderDesignInput {
  span_m: number;
  girderSpacing_m?: number;
  wDC_kNm: number;
  wDW_kNm?: number;
  wLane_kNm?: number;
  heavyAxle_kN?: number;
  rearAxleSpacing_m?: number;
  impactPct?: number;
  distributionFactor: number;
  tandemAxle_kN?: number;
  tandemSpacing_m?: number;
}

export interface VehiclePeakResult {
  moment_kNm: number;
  criticalSection_m: number;
  activeAxles: number;
  axlePositions_m: number[];
}

export interface SectionMomentSnapshot {
  section_m: number;
  mDC_kNm: number;
  mDW_kNm: number;
  mLane_kNm: number;
  mTruck_kNm: number;
  mTandem_kNm: number;
  mGoverningVehicle_kNm: number;
  mLLIM_girder_truckOnly_kNm: number;
  mLLIM_girder_governing_kNm: number;
  mu_truckOnly_kNm: number;
  mu_governing_kNm: number;
}

export interface BridgeGirderDesignResult {
  valid: boolean;
  error?: string;
  span_m: number;
  girderSpacing_m: number;
  truckPeak: VehiclePeakResult;
  tandemPeak: VehiclePeakResult;
  governingVehicle: 'truck' | 'tandem';
  tandemCrossoverSpan_m: number;
  mDC_mid_kNm: number;
  mDW_mid_kNm: number;
  mLane_mid_kNm: number;
  vDeadEnd_kN: number;
  // Separate-peak envelope upper bound (matches bridge_girder when wDW = 0 and truck-only)
  mLLIM_girder_envelope_truckOnly_kNm: number;
  mu_envelope_truckOnly_kNm: number;
  mLLIM_girder_envelope_governing_kNm: number;
  mu_envelope_governing_kNm: number;
  // Exact co-located snapshots
  midspanSnapshot: SectionMomentSnapshot;
  truckPeakSectionSnapshot: SectionMomentSnapshot;
  exactColocatedTruckOnly: SectionMomentSnapshot;
  exactColocatedGoverning: SectionMomentSnapshot;
  // Conservative gap between separate-peak envelope sum and exact co-located optimum
  envelopeExcessTruckOnly_kNm: number;
  envelopeExcessTruckOnlyPct: number;
  envelopeExcessGoverning_kNm: number;
  envelopeExcessGoverningPct: number;
  // Service live-load deflection limits
  deflectionLimitVehicular_mm: number;
  deflectionLimitPedestrian_mm: number;
}

export type BridgeGirderInputKey =
  | 'L_span_m'
  | 'S_girder_m'
  | 'w_dead_kNm'
  | 'w_lane_kNm'
  | 'P_axle_heavy_kN'
  | 'IM_pct'
  | 'df_moment';

export type BridgeGirderOutputId = 'm_truck' | 'm_ll_im' | 'm_dc' | 'm_u' | 'v_dc';

export interface BridgeGirderInputSpec {
  key: BridgeGirderInputKey;
  symbol: string;
  unit: string;
  defaultValue: number;
  labelFa: string;
  labelEn: string;
  affectedOutputs: BridgeGirderOutputId[];
  mechanismFa: string;
  mechanismEn: string;
  caveatFa?: string;
  caveatEn?: string;
}

export const DEFAULT_BRIDGE_DESIGN_30M: Required<BridgeGirderDesignInput> = {
  span_m: 30,
  girderSpacing_m: 2.6,
  wDC_kNm: 22.0,
  wDW_kNm: 0,
  wLane_kNm: 9.3,
  heavyAxle_kN: 145,
  rearAxleSpacing_m: 4.3,
  impactPct: 33,
  distributionFactor: 0.72,
  tandemAxle_kN: 110,
  tandemSpacing_m: 1.2,
};

export const BRIDGE_GIRDER_OUTPUT_META: Record<
  BridgeGirderOutputId,
  { symbol: string; labelFa: string; labelEn: string; unit: string }
> = {
  m_truck: {
    symbol: 'M_truck',
    labelFa: 'بیشینه لنگر کامیون تک‌خط',
    labelEn: 'Single-lane truck moment',
    unit: 'kN·m',
  },
  m_ll_im: {
    symbol: 'M_LL+IM,g',
    labelFa: 'لنگر زنده + ضربه در شاه‌تیر',
    labelEn: 'Girder live + impact moment',
    unit: 'kN·m',
  },
  m_dc: {
    symbol: 'M_DC',
    labelFa: 'لنگر بار مرده شاه‌تیر',
    labelEn: 'Girder dead-load moment',
    unit: 'kN·m',
  },
  m_u: {
    symbol: 'M_u',
    labelFa: 'لنگر طراحی Strength I',
    labelEn: 'Strength I factored moment',
    unit: 'kN·m',
  },
  v_dc: {
    symbol: 'V_DC',
    labelFa: 'برش تکیه‌گاهی بار مرده',
    labelEn: 'Dead-load end shear',
    unit: 'kN',
  },
};

export const BRIDGE_GIRDER_INPUT_SPECS: readonly BridgeGirderInputSpec[] = [
  {
    key: 'L_span_m',
    symbol: 'L',
    unit: 'm',
    defaultValue: 30,
    labelFa: 'طول دهانه پل ساده',
    labelEn: 'Simple span length',
    affectedOutputs: ['m_truck', 'm_ll_im', 'm_dc', 'm_u', 'v_dc'],
    mechanismFa:
      'با افزایش L، لنگر بار گسترده با مربع دهانه (L²) و لنگر کامیون تقریباً خطی رشد می‌کند؛ در نتیجه تمام خروجی‌ها تغییر می‌کنند.',
    mechanismEn:
      'Uniform moments scale quadratically with L² and truck moment grows nearly linearly, so every output changes.',
  },
  {
    key: 'S_girder_m',
    symbol: 'S',
    unit: 'm',
    defaultValue: 2.6,
    labelFa: 'فاصله محور تا محور شاه‌تیرها',
    labelEn: 'Girder spacing',
    affectedOutputs: [],
    mechanismFa:
      'در حالت bridge_girder فقط برای نمایش هندسی و هشدار عرض دال (S > 4.2 m) بررسی می‌شود و به‌طور خودکار DF یا w_DC را بازمحاسبه نمی‌کند.',
    mechanismEn:
      'In bridge_girder mode, S drives the schematic and S > 4.2 m overhang warning only; it does NOT auto-recompute DF or w_DC.',
    caveatFa:
      'در واقعیت مهندسی، افزایش S معمولاً هم سهم بار مردهٔ دال (w_DC) و هم ضریب توزیع (DF) را بالا می‌برد؛ بنابراین در ابزار باید آن‌ها را نیز متناسب با S به‌روزرسانی کنی.',
    caveatEn:
      'Physically, larger S increases tributary slab dead load w_DC and distribution factor DF, so you must update DF and w_DC alongside S.',
  },
  {
    key: 'w_dead_kNm',
    symbol: 'w_DC',
    unit: 'kN/m',
    defaultValue: 22.0,
    labelFa: 'بار مرده گسترده هر شاه‌تیر',
    labelEn: 'Girder dead load',
    affectedOutputs: ['m_dc', 'm_u', 'v_dc'],
    mechanismFa:
      'مستقیماً M_DC = w_DC·L²/8 و برش انتهایی V_DC = w_DC·L/2 را تغییر می‌دهد و با ضریب 1.25 وارد M_u می‌شود.',
    mechanismEn:
      'Directly scales M_DC = w_DC·L²/8 and V_DC = w_DC·L/2, entering Strength I M_u with load factor 1.25.',
    caveatFa:
      'حالت bridge_girder فیلد جداگانه برای روکش آسفالت DW (با ضریب 1.50) ندارد؛ در صورت وجود DW باید سهم 1.50·M_DW جداگانه لحاظ شود.',
    caveatEn:
      'bridge_girder has no separate wearing-surface DW field (factor 1.50); evaluate 1.50·M_DW explicitly when asphalt overlay is significant.',
  },
  {
    key: 'w_lane_kNm',
    symbol: 'w_lane',
    unit: 'kN/m',
    defaultValue: 9.3,
    labelFa: 'بار خطی ترافیک HL-93',
    labelEn: 'Design lane load',
    affectedOutputs: ['m_ll_im', 'm_u'],
    mechanismFa:
      'لنگر M_lane = w_lane·L²/8 را تولید می‌کند و بدون ضرب شدن در (1 + IM) به لنگر کامیون اضافه می‌شود.',
    mechanismEn:
      'Generates M_lane = w_lane·L²/8 and adds to live moment WITHOUT the dynamic impact multiplier (1 + IM).',
  },
  {
    key: 'P_axle_heavy_kN',
    symbol: 'P_heavy',
    unit: 'kN',
    defaultValue: 145,
    labelFa: 'بار محور سنگین کامیون',
    labelEn: 'Heavy truck axle load',
    affectedOutputs: ['m_truck', 'm_ll_im', 'm_u'],
    mechanismFa:
      'سه محور کامیون را به‌صورت متناسب (35/145·P، P و P با فاصله ثابت 4.3 m + 4.3 m) مقیاس می‌کند و M_truck را خطی تغییر می‌دهد.',
    mechanismEn:
      'Proportionally scales all three truck axles ((35/145)P, P, P at fixed 4.3 m + 4.3 m spacing), scaling M_truck linearly.',
    caveatFa:
      'این حالت تنها کامیون ۳محوره را می‌سنجد و تاندم ۲محوره (110+110 kN با فاصله 1.2 m) را که در دهانه‌های کوتاه‌تر از ~11.7 m حاکم می‌شود خودکار جایگزین نمی‌کند.',
    caveatEn:
      'Evaluates the 3-axle truck only; for spans under ~11.7 m, check the 110+110 kN (1.2 m) tandem separately.',
  },
  {
    key: 'IM_pct',
    symbol: 'IM',
    unit: '%',
    defaultValue: 33,
    labelFa: 'ضریب ضربه دینامیکی',
    labelEn: 'Dynamic load allowance',
    affectedOutputs: ['m_ll_im', 'm_u'],
    mechanismFa:
      'تنها در لنگر کامیون M_truck ضرب می‌شود (نه در بار خطی و نه در بار مرده) و از آن طریق M_LL+IM,g و M_u را افزایش می‌دهد.',
    mechanismEn:
      'Multiplies ONLY the truck moment M_truck (never lane load or dead load), raising M_LL+IM,g and M_u.',
  },
  {
    key: 'df_moment',
    symbol: 'DF',
    unit: '—',
    defaultValue: 0.72,
    labelFa: 'ضریب توزیع عرضی لنگر',
    labelEn: 'Girder moment DF',
    affectedOutputs: ['m_ll_im', 'm_u'],
    mechanismFa:
      'کسر سهم یک شاه‌تیر از کل لنگر زندهٔ یک خط ترافیک است؛ به‌صورت خطی M_LL+IM,g را مقیاس می‌کند و با ضریب 1.75 وارد M_u می‌شود.',
    mechanismEn:
      'Fraction of one traffic lane moment carried by one girder; linearly scales M_LL+IM,g and enters M_u with factor 1.75.',
  },
];

/**
 * Compute bending moment at section `s` (m) on a simply supported span `L` (m)
 * due to a set of downward point loads (kN) at positions `x` (m).
 * Loads outside [0, L] are ignored (off the bridge).
 */
export function evaluateAxleTrainMomentAtSection(
  span_m: number,
  section_m: number,
  axles: Array<{ load_kN: number; pos_m: number }>
): number {
  if (section_m <= 0 || section_m >= span_m || span_m <= 0) return 0;
  let moment = 0;
  for (const axle of axles) {
    const x = axle.pos_m;
    if (x <= 0 || x >= span_m) continue;
    // Influence line for bending moment at fixed section s:
    // y(x) = x*(L - s)/L  for x <= s
    // y(x) = s*(L - x)/L  for x > s
    const ord =
      x <= section_m
        ? (x * (span_m - section_m)) / span_m
        : (section_m * (span_m - x)) / span_m;
    moment += axle.load_kN * ord;
  }
  return moment;
}

/**
 * Exact maximum bending moment at a fixed section `s` across all positions
 * (and both driving directions) of a discrete axle train on a simple span.
 * Because the moment influence line is piecewise linear with a single kink at `s`,
 * the maximum at section `s` MUST occur when one of the axles sits directly at `s`.
 */
export function evaluateMaxTrainMomentAtSection(
  span_m: number,
  section_m: number,
  axleLoads_kN: number[],
  axleOffsetsFromLead_m: number[]
): number {
  let best = 0;
  for (const dir of [1, -1] as const) {
    for (let k = 0; k < axleLoads_kN.length; k++) {
      // Place axle k directly at section_m
      const shift = section_m - dir * axleOffsetsFromLead_m[k];
      const placed = axleLoads_kN.map((load_kN, i) => ({
        load_kN,
        pos_m: shift + dir * axleOffsetsFromLead_m[i],
      }));
      const m = evaluateAxleTrainMomentAtSection(span_m, section_m, placed);
      if (m > best) best = m;
    }
  }
  return best;
}

/**
 * Exact Barré absolute maximum moment for the 3-axle Design Truck on a simple span L.
 * Tests valid 1-axle, 2-axle (heavy pair), and 3-axle on-span configurations.
 */
export function solveDesignTruckAbsolutePeak(
  span_m: number,
  heavyAxle_kN = 145,
  rearSpacing_m = 4.3
): VehiclePeakResult {
  const frontSpacing_m = 4.3;
  const pFront = (35 / 145) * heavyAxle_kN;
  const pTot = pFront + 2 * heavyAxle_kN;

  // Case 1: Single heavy axle at midspan
  let best: VehiclePeakResult = {
    moment_kNm: (heavyAxle_kN * span_m) / 4,
    criticalSection_m: span_m / 2,
    activeAxles: 1,
    axlePositions_m: [span_m / 2],
  };

  // Case 2: Two heavy axles spaced rearSpacing_m apart
  const x2Crit = span_m / 2 - rearSpacing_m / 4;
  if (x2Crit > 0 && x2Crit + rearSpacing_m <= span_m) {
    const rLeft = (2 * heavyAxle_kN * (span_m - (x2Crit + rearSpacing_m / 2))) / span_m;
    const m2 = rLeft * x2Crit;
    if (m2 > best.moment_kNm) {
      best = {
        moment_kNm: m2,
        criticalSection_m: x2Crit,
        activeAxles: 2,
        axlePositions_m: [x2Crit, x2Crit + rearSpacing_m],
      };
    }
  }

  // Case 3: All 3 axles on span (front @ xMid - 4.3, mid @ xMid, rear @ xMid + rearSpacing_m)
  // Resultant offset from middle axle toward rear axle:
  const eFromMid = (heavyAxle_kN * rearSpacing_m - pFront * frontSpacing_m) / pTot;
  const xMidCrit = span_m / 2 - eFromMid / 2;
  const xFront = xMidCrit - frontSpacing_m;
  const xRear = xMidCrit + rearSpacing_m;
  if (xFront >= 0 && xRear <= span_m) {
    const xResultant = xMidCrit + eFromMid;
    const rLeft = (pTot * (span_m - xResultant)) / span_m;
    const m3 = rLeft * xMidCrit - pFront * frontSpacing_m;
    if (m3 > best.moment_kNm) {
      best = {
        moment_kNm: m3,
        criticalSection_m: xMidCrit,
        activeAxles: 3,
        axlePositions_m: [xFront, xMidCrit, xRear],
      };
    }
  }

  return best;
}

/**
 * Exact Barré absolute maximum moment for the 2-axle Design Tandem (110 + 110 kN @ 1.2 m).
 */
export function solveDesignTandemAbsolutePeak(
  span_m: number,
  tandemAxle_kN = 110,
  tandemSpacing_m = 1.2
): VehiclePeakResult {
  let best: VehiclePeakResult = {
    moment_kNm: (tandemAxle_kN * span_m) / 4,
    criticalSection_m: span_m / 2,
    activeAxles: 1,
    axlePositions_m: [span_m / 2],
  };

  const x1 = span_m / 2 - tandemSpacing_m / 4;
  if (x1 > 0 && x1 + tandemSpacing_m <= span_m) {
    const rLeft = (2 * tandemAxle_kN * (span_m - (x1 + tandemSpacing_m / 2))) / span_m;
    const m2 = rLeft * x1;
    if (m2 > best.moment_kNm) {
      best = {
        moment_kNm: m2,
        criticalSection_m: x1,
        activeAxles: 2,
        axlePositions_m: [x1, x1 + tandemSpacing_m],
      };
    }
  }

  return best;
}

/**
 * Exact simple-span crossover length where 2-axle Design Tandem equals full 3-axle Design Truck
 * (evaluating 1-, 2-, and 3-axle truck placements). For standard HL-93 SI loads
 * (35/145/145 kN @ 4.3+4.3 m vs 110/110 kN @ 1.2 m), crossover is L ≈ 11.734 m.
 */
export function computeTandemTruckCrossoverSpan(
  heavyAxle_kN = 145,
  rearSpacing_m = 4.3,
  tandemAxle_kN = 110,
  tandemSpacing_m = 1.2
): number {
  const diff = (L: number) =>
    solveDesignTandemAbsolutePeak(L, tandemAxle_kN, tandemSpacing_m).moment_kNm -
    solveDesignTruckAbsolutePeak(L, heavyAxle_kN, rearSpacing_m).moment_kNm;

  // Locate the upper transition where Tandem (> 0) yields to Design Truck (<= 0).
  // (Below ~3.2 m a single 145 kN axle beats two 110 kN tandem axles spaced 1.2 m.)
  let lo = 0;
  let hi = 0;
  const startL = Math.max(3.5, tandemSpacing_m * 2.5);
  for (let L = startL; L <= 40; L += 0.5) {
    if (diff(L) > 0 && diff(L + 0.5) <= 0) {
      lo = L;
      hi = L + 0.5;
      break;
    }
  }
  if (hi <= lo) return 0;

  for (let i = 0; i < 48; i++) {
    const mid = (lo + hi) / 2;
    if (diff(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Full preliminary bridge girder Strength I evaluation, including both separate-peak
 * envelope upper bound and exact co-located Strength I maximum along the span.
 */
export function evaluateBridgeGirderDesign(
  raw: BridgeGirderDesignInput
): BridgeGirderDesignResult {
  const span_m = raw.span_m;
  const girderSpacing_m = raw.girderSpacing_m ?? DEFAULT_BRIDGE_DESIGN_30M.girderSpacing_m;
  const wDC_kNm = raw.wDC_kNm;
  const wDW_kNm = raw.wDW_kNm ?? 0;
  const wLane_kNm = raw.wLane_kNm ?? DEFAULT_BRIDGE_DESIGN_30M.wLane_kNm;
  const heavyAxle_kN = raw.heavyAxle_kN ?? DEFAULT_BRIDGE_DESIGN_30M.heavyAxle_kN;
  const rearSpacing_m = raw.rearAxleSpacing_m ?? DEFAULT_BRIDGE_DESIGN_30M.rearAxleSpacing_m;
  const impactPct = raw.impactPct ?? DEFAULT_BRIDGE_DESIGN_30M.impactPct;
  const df = raw.distributionFactor;
  const tandemAxle_kN = raw.tandemAxle_kN ?? DEFAULT_BRIDGE_DESIGN_30M.tandemAxle_kN;
  const tandemSpacing_m = raw.tandemSpacing_m ?? DEFAULT_BRIDGE_DESIGN_30M.tandemSpacing_m;

  const invalidResult = (error: string): BridgeGirderDesignResult => {
    const emptySnap: SectionMomentSnapshot = {
      section_m: 0,
      mDC_kNm: 0,
      mDW_kNm: 0,
      mLane_kNm: 0,
      mTruck_kNm: 0,
      mTandem_kNm: 0,
      mGoverningVehicle_kNm: 0,
      mLLIM_girder_truckOnly_kNm: 0,
      mLLIM_girder_governing_kNm: 0,
      mu_truckOnly_kNm: 0,
      mu_governing_kNm: 0,
    };
    const emptyPeak: VehiclePeakResult = {
      moment_kNm: 0,
      criticalSection_m: 0,
      activeAxles: 0,
      axlePositions_m: [],
    };
    return {
      valid: false,
      error,
      span_m: 0,
      girderSpacing_m: 0,
      truckPeak: emptyPeak,
      tandemPeak: emptyPeak,
      governingVehicle: 'truck',
      tandemCrossoverSpan_m: 0,
      mDC_mid_kNm: 0,
      mDW_mid_kNm: 0,
      mLane_mid_kNm: 0,
      vDeadEnd_kN: 0,
      mLLIM_girder_envelope_truckOnly_kNm: 0,
      mu_envelope_truckOnly_kNm: 0,
      mLLIM_girder_envelope_governing_kNm: 0,
      mu_envelope_governing_kNm: 0,
      midspanSnapshot: emptySnap,
      truckPeakSectionSnapshot: emptySnap,
      exactColocatedTruckOnly: emptySnap,
      exactColocatedGoverning: emptySnap,
      envelopeExcessTruckOnly_kNm: 0,
      envelopeExcessTruckOnlyPct: 0,
      envelopeExcessGoverning_kNm: 0,
      envelopeExcessGoverningPct: 0,
      deflectionLimitVehicular_mm: 0,
      deflectionLimitPedestrian_mm: 0,
    };
  };

  const vals = [
    span_m,
    girderSpacing_m,
    wDC_kNm,
    wDW_kNm,
    wLane_kNm,
    heavyAxle_kN,
    rearSpacing_m,
    impactPct,
    df,
    tandemAxle_kN,
    tandemSpacing_m,
  ];
  if (!vals.every((v) => Number.isFinite(v))) {
    return invalidResult('Non-finite input detected.');
  }
  if (span_m <= 2 || girderSpacing_m <= 0.5 || wDC_kNm < 0 || wDW_kNm < 0 || wLane_kNm < 0) {
    return invalidResult('Span must exceed 2 m, spacing > 0.5 m, and loads must be non-negative.');
  }
  if (heavyAxle_kN <= 0 || rearSpacing_m <= 0 || impactPct < 0 || df <= 0 || df > 2.0) {
    return invalidResult('Axle load/spacing must be positive, IM >= 0, and 0 < DF <= 2.');
  }

  const imMult = 1 + impactPct / 100;
  const pFront = (35 / 145) * heavyAxle_kN;
  const truckLoads = [pFront, heavyAxle_kN, heavyAxle_kN];
  const truckOffsets = [0, 4.3, 4.3 + rearSpacing_m];
  const tandemLoads = [tandemAxle_kN, tandemAxle_kN];
  const tandemOffsets = [0, tandemSpacing_m];

  const truckPeak = solveDesignTruckAbsolutePeak(span_m, heavyAxle_kN, rearSpacing_m);
  const tandemPeak = solveDesignTandemAbsolutePeak(span_m, tandemAxle_kN, tandemSpacing_m);
  const governingVehicle: 'truck' | 'tandem' =
    tandemPeak.moment_kNm > truckPeak.moment_kNm ? 'tandem' : 'truck';
  const govPeakMoment = Math.max(truckPeak.moment_kNm, tandemPeak.moment_kNm);

  const mDC_mid_kNm = (wDC_kNm * span_m * span_m) / 8;
  const mDW_mid_kNm = (wDW_kNm * span_m * span_m) / 8;
  const mLane_mid_kNm = (wLane_kNm * span_m * span_m) / 8;
  const vDeadEnd_kN = ((wDC_kNm + wDW_kNm) * span_m) / 2;

  const mLLIM_girder_envelope_truckOnly_kNm =
    df * (truckPeak.moment_kNm * imMult + mLane_mid_kNm);
  const mu_envelope_truckOnly_kNm =
    1.25 * mDC_mid_kNm + 1.5 * mDW_mid_kNm + 1.75 * mLLIM_girder_envelope_truckOnly_kNm;

  const mLLIM_girder_envelope_governing_kNm = df * (govPeakMoment * imMult + mLane_mid_kNm);
  const mu_envelope_governing_kNm =
    1.25 * mDC_mid_kNm + 1.5 * mDW_mid_kNm + 1.75 * mLLIM_girder_envelope_governing_kNm;

  const evalSection = (s: number): SectionMomentSnapshot => {
    const quad = (s * (span_m - s)) / 2;
    const mDC_kNm = wDC_kNm * quad;
    const mDW_kNm = wDW_kNm * quad;
    const mLane_kNm = wLane_kNm * quad;
    const mTruck_kNm = evaluateMaxTrainMomentAtSection(span_m, s, truckLoads, truckOffsets);
    const mTandem_kNm = evaluateMaxTrainMomentAtSection(span_m, s, tandemLoads, tandemOffsets);
    const mGoverningVehicle_kNm = Math.max(mTruck_kNm, mTandem_kNm);
    const mLLIM_girder_truckOnly_kNm = df * (mTruck_kNm * imMult + mLane_kNm);
    const mLLIM_girder_governing_kNm = df * (mGoverningVehicle_kNm * imMult + mLane_kNm);
    const mu_truckOnly_kNm =
      1.25 * mDC_kNm + 1.5 * mDW_kNm + 1.75 * mLLIM_girder_truckOnly_kNm;
    const mu_governing_kNm =
      1.25 * mDC_kNm + 1.5 * mDW_kNm + 1.75 * mLLIM_girder_governing_kNm;
    return {
      section_m: s,
      mDC_kNm,
      mDW_kNm,
      mLane_kNm,
      mTruck_kNm,
      mTandem_kNm,
      mGoverningVehicle_kNm,
      mLLIM_girder_truckOnly_kNm,
      mLLIM_girder_governing_kNm,
      mu_truckOnly_kNm,
      mu_governing_kNm,
    };
  };

  // Find true co-located maximum across [0, L/2] (symmetric simple span) via coarse scan + golden-section polish
  const findColocatedPeak = (
    metric: (snap: SectionMomentSnapshot) => number
  ): SectionMomentSnapshot => {
    const N = 200;
    const half = span_m / 2;
    let bestIdx = N;
    let bestSnap = evalSection(half);
    let bestVal = metric(bestSnap);

    for (let i = 1; i <= N; i++) {
      const s = (half * i) / N;
      const snap = evalSection(s);
      const v = metric(snap);
      if (v > bestVal) {
        bestVal = v;
        bestSnap = snap;
        bestIdx = i;
      }
    }

    // Golden-section search around the winning grid bracket
    let lo = Math.max(1e-4, (half * Math.max(0, bestIdx - 1)) / N);
    let hi = Math.min(half, (half * Math.min(N, bestIdx + 1)) / N);
    const phi = (Math.sqrt(5) - 1) / 2;
    for (let iter = 0; iter < 36; iter++) {
      const c = hi - phi * (hi - lo);
      const d = lo + phi * (hi - lo);
      const sc = evalSection(c);
      const sd = evalSection(d);
      if (metric(sc) > metric(sd)) {
        hi = d;
        if (metric(sc) > bestVal) {
          bestVal = metric(sc);
          bestSnap = sc;
        }
      } else {
        lo = c;
        if (metric(sd) > bestVal) {
          bestVal = metric(sd);
          bestSnap = sd;
        }
      }
    }
    return bestSnap;
  };

  const midspanSnapshot = evalSection(span_m / 2);
  const truckPeakSectionSnapshot = evalSection(truckPeak.criticalSection_m);
  const exactColocatedTruckOnly = findColocatedPeak((sn) => sn.mu_truckOnly_kNm);
  const exactColocatedGoverning = findColocatedPeak((sn) => sn.mu_governing_kNm);

  const envelopeExcessTruckOnly_kNm = Math.max(
    0,
    mu_envelope_truckOnly_kNm - exactColocatedTruckOnly.mu_truckOnly_kNm
  );
  const envelopeExcessTruckOnlyPct =
    exactColocatedTruckOnly.mu_truckOnly_kNm > 0
      ? (envelopeExcessTruckOnly_kNm / exactColocatedTruckOnly.mu_truckOnly_kNm) * 100
      : 0;

  const envelopeExcessGoverning_kNm = Math.max(
    0,
    mu_envelope_governing_kNm - exactColocatedGoverning.mu_governing_kNm
  );
  const envelopeExcessGoverningPct =
    exactColocatedGoverning.mu_governing_kNm > 0
      ? (envelopeExcessGoverning_kNm / exactColocatedGoverning.mu_governing_kNm) * 100
      : 0;

  return {
    valid: true,
    span_m,
    girderSpacing_m,
    truckPeak,
    tandemPeak,
    governingVehicle,
    tandemCrossoverSpan_m: computeTandemTruckCrossoverSpan(
      heavyAxle_kN,
      rearSpacing_m,
      tandemAxle_kN,
      tandemSpacing_m
    ),
    mDC_mid_kNm,
    mDW_mid_kNm,
    mLane_mid_kNm,
    vDeadEnd_kN,
    mLLIM_girder_envelope_truckOnly_kNm,
    mu_envelope_truckOnly_kNm,
    mLLIM_girder_envelope_governing_kNm,
    mu_envelope_governing_kNm,
    midspanSnapshot,
    truckPeakSectionSnapshot,
    exactColocatedTruckOnly,
    exactColocatedGoverning,
    envelopeExcessTruckOnly_kNm,
    envelopeExcessTruckOnlyPct,
    envelopeExcessGoverning_kNm,
    envelopeExcessGoverningPct,
    deflectionLimitVehicular_mm: (span_m * 1000) / 800,
    deflectionLimitPedestrian_mm: (span_m * 1000) / 1000,
  };
}

export interface BridgeGirderSensitivityRow {
  outputId: BridgeGirderOutputId;
  baseValue: number;
  perturbedValue: number;
  delta: number;
  deltaPct: number;
  changed: boolean;
}

/**
 * Directly perturbs one input of the platform's live `calcSpecialStructuresLab('bridge_girder', ...)`
 * engine by `multiplier` (default 1.20 = +20%) to prove which outputs actually change.
 */
export function evaluateBridgeGirderLabSensitivity(
  key: BridgeGirderInputKey,
  multiplier = 1.2,
  baseOverrides: Partial<SpecialStructuresLabInputs> = {}
): {
  baseInputVal: number;
  perturbedInputVal: number;
  rows: BridgeGirderSensitivityRow[];
} {
  const baseInputs: SpecialStructuresLabInputs = {
    L_span_m: 30,
    S_girder_m: 2.6,
    w_dead_kNm: 22.0,
    w_lane_kNm: 9.3,
    P_axle_heavy_kN: 145,
    IM_pct: 33,
    df_moment: 0.72,
    ...baseOverrides,
  };

  const baseInputVal = Number(baseInputs[key] ?? 0);
  const perturbedInputVal = Number((baseInputVal * multiplier).toFixed(4));
  const perturbedInputs: SpecialStructuresLabInputs = {
    ...baseInputs,
    [key]: perturbedInputVal,
  };

  const baseRes = calcSpecialStructuresLab('bridge_girder', baseInputs);
  const pertRes = calcSpecialStructuresLab('bridge_girder', perturbedInputs);

  const outputIds: BridgeGirderOutputId[] = ['m_truck', 'm_ll_im', 'm_dc', 'm_u', 'v_dc'];
  const rows: BridgeGirderSensitivityRow[] = outputIds.map((id) => {
    const b = baseRes.results.find((r) => r.id === id)?.value ?? 0;
    const p = pertRes.results.find((r) => r.id === id)?.value ?? 0;
    const delta = p - b;
    const deltaPct = Math.abs(b) > 1e-9 ? (delta / b) * 100 : 0;
    return {
      outputId: id,
      baseValue: b,
      perturbedValue: p,
      delta,
      deltaPct,
      changed: Math.abs(delta) > 1e-6,
    };
  });

  return { baseInputVal, perturbedInputVal, rows };
}
