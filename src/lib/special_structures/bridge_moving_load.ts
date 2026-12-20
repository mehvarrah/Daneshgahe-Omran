/**
 * Pure SI statics & moving-load mechanics engine for Faculty 11 — Bridge Systems (CE-991).
 *
 * Idealized Step-1 Pedagogical Model:
 *  - Simply supported weightless prismatic beam of span L (m)
 *  - Pin support at left end A (s = 0), roller support at right end B (s = L)
 *  - Single downward vertical point load P (kN) located at distance x from A (0 <= x <= L)
 *  - Sign convention: upward reactions R_A, R_B > 0; sagging bending moment M(s) >= 0
 *
 * NOTE: This simplified single-point-load model builds physical intuition for lever arms,
 * support reactions, and bending moment diagrams. It is intentionally NOT identical to
 * multi-axle code live loading (such as AASHTO HL-93 truck + design lane load).
 */

export interface SimpleBridgeMovingLoadInput {
  /** Clear span length L (m), strictly positive. */
  span_m: number;
  /** Downward concentrated load P (kN), non-negative. */
  load_kN: number;
  /** Load position x measured from left support A (m), within [0, L]. */
  position_m: number;
}

export interface BendingMomentPoint {
  s_m: number;
  moment_kNm: number;
}

export interface SimpleBridgeMovingLoadResult {
  span_m: number;
  load_kN: number;
  position_m: number;
  /** Normalized load position x / L in [0, 1]. */
  positionRatio: number;
  /** Lever arm from load to right support B: (L - x) in m. */
  leverArmToB_m: number;
  /** Lever arm from load to left support A: x in m. */
  leverArmToA_m: number;
  /** Upward vertical reaction at left support A (kN): R_A = P(L - x)/L. */
  reactionA_kN: number;
  /** Upward vertical reaction at right support B (kN): R_B = P x / L. */
  reactionB_kN: number;
  /** Share of total load carried by support A (0..100%). */
  reactionAPercent: number;
  /** Share of total load carried by support B (0..100%). */
  reactionBPercent: number;
  /** Equilibrium residual (R_A + R_B - P), nominally 0 kN. */
  equilibriumResidual_kN: number;
  /** Moment equilibrium residual about A: R_B * L - P * x, nominally 0 kN·m. */
  momentEquilibriumResidual_kNm: number;
  /** Shear force immediately to the left of the load (+R_A, kN). */
  shearLeft_kN: number;
  /** Shear force immediately to the right of the load (-R_B, kN). */
  shearRight_kN: number;
  /** Peak bending moment anywhere along the beam at this load position (at s = x): P x (L - x) / L. */
  maxMoment_kNm: number;
  /** Fixed midspan section coordinate s = L / 2 (m). */
  midspanPosition_m: number;
  /** Bending moment at the fixed midspan section s = L / 2: P * min(x, L - x) / 2. */
  midspanMoment_kNm: number;
  /** Absolute global maximum moment over all load positions x in [0, L]: P L / 4. */
  globalPeakMoment_kNm: number;
  /** Key piecewise-linear vertices for exact bending moment diagram M(s) plotting. */
  momentDiagramPoints: BendingMomentPoint[];
}

export interface ThreeAxleTruckReferenceInput {
  span_m: number;
  frontAxle_kN: number;
  middleAxle_kN: number;
  rearAxle_kN: number;
  axleSpacing_m: number;
}

export interface ThreeAxleTruckReferenceResult {
  span_m: number;
  totalLoad_kN: number;
  /** Distance from middle axle to resultant R toward the heavier rear axle (m). */
  resultantOffsetFromMiddle_m: number;
  /** Critical position of the middle axle from left support A (m) per Barré's theorem. */
  criticalMiddleAxle_m: number;
  /** Position of the front axle from left support A (m). */
  frontAxlePosition_m: number;
  /** Position of the rear axle from left support A (m). */
  rearAxlePosition_m: number;
  /** Left support reaction R_A at critical position (kN). */
  reactionA_kN: number;
  /** Right support reaction R_B at critical position (kN). */
  reactionB_kN: number;
  /** Absolute maximum bending moment under the critical middle axle (kN·m). */
  maxMoment_kNm: number;
  /** Moment if the same total weight were lumped into a single point load at midspan: P_tot * L / 4 (kN·m). */
  singleLumpedLoadMoment_kNm: number;
  /** Percentage reduction in peak moment due to spreading weight across 3 axles (%). */
  momentReductionPercent: number;
}

export const DEFAULT_BRIDGE_EXPERIMENT = {
  span_m: 20,
  load_kN: 100,
  initialPosition_m: 5,
} as const;

export const BRIDGE_EXPERIMENT_CHECKPOINTS_M = [0, 5, 10, 15, 20] as const;

export function clampLoadPosition(position_m: number, span_m: number): number {
  if (!Number.isFinite(span_m) || span_m <= 0) return 0;
  if (!Number.isFinite(position_m)) return 0;
  return Math.max(0, Math.min(span_m, position_m));
}

/**
 * Evaluates exact bending moment M(s) in kN·m at any section s in [0, L]
 * for a simply supported beam carrying a single downward load P at x.
 */
export function evaluateMomentAtSection(
  section_m: number,
  span_m: number,
  load_kN: number,
  position_m: number
): number {
  if (!Number.isFinite(span_m) || span_m <= 0) {
    throw new RangeError('span_m must be a finite positive number.');
  }
  if (!Number.isFinite(load_kN) || load_kN < 0) {
    throw new RangeError('load_kN must be a finite non-negative number.');
  }
  if (!Number.isFinite(position_m) || position_m < 0 || position_m > span_m) {
    throw new RangeError('position_m must lie within [0, span_m].');
  }
  if (!Number.isFinite(section_m) || section_m < 0 || section_m > span_m) {
    throw new RangeError('section_m must lie within [0, span_m].');
  }

  const reactionA = (load_kN * (span_m - position_m)) / span_m;
  const reactionB = (load_kN * position_m) / span_m;

  if (section_m <= position_m) {
    return reactionA * section_m;
  }
  return reactionB * (span_m - section_m);
}

/**
 * Solves exact static reactions, shears, fixed-midspan moment, and maximum bending moment
 * for a simply supported beam under a single concentrated moving load.
 */
export function solveSimpleBridgeMovingLoad(
  input: SimpleBridgeMovingLoadInput
): SimpleBridgeMovingLoadResult {
  const { span_m, load_kN, position_m } = input;

  if (!Number.isFinite(span_m) || span_m <= 0) {
    throw new RangeError('span_m must be a finite positive number.');
  }
  if (!Number.isFinite(load_kN) || load_kN < 0) {
    throw new RangeError('load_kN must be a finite non-negative number.');
  }
  if (!Number.isFinite(position_m) || position_m < 0 || position_m > span_m) {
    throw new RangeError('position_m must lie within [0, span_m].');
  }

  const leverArmToB_m = span_m - position_m;
  const leverArmToA_m = position_m;
  const reactionA_kN = (load_kN * leverArmToB_m) / span_m;
  const reactionB_kN = (load_kN * leverArmToA_m) / span_m;
  const equilibriumResidual_kN = reactionA_kN + reactionB_kN - load_kN;
  const momentEquilibriumResidual_kNm = reactionB_kN * span_m - load_kN * position_m;

  const maxMoment_kNm = (load_kN * position_m * leverArmToB_m) / span_m;
  const midspanPosition_m = span_m / 2;
  const midspanMoment_kNm = (load_kN * Math.min(position_m, leverArmToB_m)) / 2;
  const globalPeakMoment_kNm = (load_kN * span_m) / 4;

  const reactionAPercent = load_kN > 0 ? (reactionA_kN / load_kN) * 100 : 0;
  const reactionBPercent = load_kN > 0 ? (reactionB_kN / load_kN) * 100 : 0;

  // Build ordered unique vertices along [0, L] including x and L/2 so SVG polylines are exact.
  const rawXs = [0, position_m, midspanPosition_m, span_m].sort((a, b) => a - b);
  const uniqueXs: number[] = [];
  for (const s of rawXs) {
    if (uniqueXs.length === 0 || Math.abs(s - uniqueXs[uniqueXs.length - 1]) > 1e-9) {
      uniqueXs.push(s);
    }
  }

  const momentDiagramPoints: BendingMomentPoint[] = uniqueXs.map((s_m) => ({
    s_m,
    moment_kNm: evaluateMomentAtSection(s_m, span_m, load_kN, position_m),
  }));

  return {
    span_m,
    load_kN,
    position_m,
    positionRatio: position_m / span_m,
    leverArmToB_m,
    leverArmToA_m,
    reactionA_kN,
    reactionB_kN,
    reactionAPercent,
    reactionBPercent,
    equilibriumResidual_kN,
    momentEquilibriumResidual_kNm,
    shearLeft_kN: reactionA_kN,
    shearRight_kN: -reactionB_kN,
    maxMoment_kNm,
    midspanPosition_m,
    midspanMoment_kNm,
    globalPeakMoment_kNm,
    momentDiagramPoints,
  };
}

/**
 * Evaluates the canonical 3-axle moving truck (Barré's theorem) on a simply supported span,
 * matching the bridge worked example (35, 145, 145 kN at 4.3 m spacing on L = 30 m)
 * and contrasting it directly against a single lumped load of the same total weight.
 */
export function evaluateThreeAxleTruckReference(
  input: ThreeAxleTruckReferenceInput = {
    span_m: 30,
    frontAxle_kN: 35,
    middleAxle_kN: 145,
    rearAxle_kN: 145,
    axleSpacing_m: 4.3,
  }
): ThreeAxleTruckReferenceResult {
  const { span_m, frontAxle_kN, middleAxle_kN, rearAxle_kN, axleSpacing_m } = input;
  if (!Number.isFinite(span_m) || span_m <= 2 * axleSpacing_m) {
    throw new RangeError('span_m must exceed total truck wheelbase (2 * axleSpacing_m).');
  }
  const totalLoad_kN = frontAxle_kN + middleAxle_kN + rearAxle_kN;
  if (!Number.isFinite(totalLoad_kN) || totalLoad_kN <= 0) {
    throw new RangeError('totalLoad_kN must be positive.');
  }

  // Front axle at (-a), middle axle at (0), rear axle at (+a):
  // Resultant offset from middle axle toward rear axle:
  const resultantOffsetFromMiddle_m =
    ((rearAxle_kN - frontAxle_kN) * axleSpacing_m) / totalLoad_kN;

  // Barré's theorem: midspan bisects distance between critical (middle) axle and resultant.
  const criticalMiddleAxle_m = span_m / 2 - resultantOffsetFromMiddle_m / 2;
  const frontAxlePosition_m = criticalMiddleAxle_m - axleSpacing_m;
  const rearAxlePosition_m = criticalMiddleAxle_m + axleSpacing_m;
  const resultantPosition_m = criticalMiddleAxle_m + resultantOffsetFromMiddle_m;

  // By symmetry of Barré placement: L - x_R = x_mid, so R_A = P_tot * (L - x_R) / L = P_tot * x_mid / L
  const reactionA_kN = (totalLoad_kN * (span_m - resultantPosition_m)) / span_m;
  const reactionB_kN = (totalLoad_kN * resultantPosition_m) / span_m;

  // Bending moment under middle axle (free body from left support A to x_mid):
  const maxMoment_kNm =
    reactionA_kN * criticalMiddleAxle_m - frontAxle_kN * axleSpacing_m;

  const singleLumpedLoadMoment_kNm = (totalLoad_kN * span_m) / 4;
  const momentReductionPercent =
    ((singleLumpedLoadMoment_kNm - maxMoment_kNm) / singleLumpedLoadMoment_kNm) * 100;

  return {
    span_m,
    totalLoad_kN,
    resultantOffsetFromMiddle_m,
    criticalMiddleAxle_m,
    frontAxlePosition_m,
    rearAxlePosition_m,
    reactionA_kN,
    reactionB_kN,
    maxMoment_kNm,
    singleLumpedLoadMoment_kNm,
    momentReductionPercent,
  };
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

/**
 * Parses numeric input accepting Latin, Persian, and Arabic-Indic numerals and decimal marks.
 */
export function parseLocalizedNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let normalized = '';
  for (const ch of trimmed) {
    const pIdx = PERSIAN_DIGITS.indexOf(ch);
    if (pIdx >= 0) {
      normalized += String(pIdx);
      continue;
    }
    const aIdx = ARABIC_DIGITS.indexOf(ch);
    if (aIdx >= 0) {
      normalized += String(aIdx);
      continue;
    }
    if (ch === '٫' || ch === '،' || ch === ',') {
      normalized += '.';
      continue;
    }
    if (ch === '−' || ch === '–') {
      normalized += '-';
      continue;
    }
    normalized += ch;
  }
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}
