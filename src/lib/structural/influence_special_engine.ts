/**
 * Phase 8 Pure Structural Computation Engine (Faculty 2 — CE-200)
 * Covers Group G (Topics 69–77: 3D Space Frames/Trusses, Parabolic Arches,
 * Suspension Cables, Bridge Decks, Tall Lateral Systems) & Group H (Topics 78–85:
 * Influence Lines, Müller–Breslau, Multi-Axle Moving Load Trains, Shear/Moment Envelopes,
 * and Bridge Truss Panel Influence Lines) + Virtual Lab #12.
 *
 * Cross-verified against `solveFrame2D` (src/lib/frame2d_engine.ts) for continuous 2-span beams.
 */

import { solveFrame2D } from './frame2d_engine';

export type SpanInfluenceMode = 'simple_beam' | 'continuous_2span' | 'gerber_hinge';

export interface MovingLoadInput {
  spanMode: SpanInfluenceMode;
  totalSpan_m: number; // L for simple, L_total = 2 * L_span for 2-span/Gerber
  x0_m: number; // Target inspection section coordinate along [0, totalSpan]
  xLead_m: number; // Front axle coordinate along bridge
  axleLoads_kN: [number, number, number]; // [P1 (front), P2 (mid), P3 (rear)]
  axleSpacings_m: [number, number]; // [d12, d23] distances trailing behind front axle
  wLive_kNm: number; // Pattern uniform live load
}

export interface InfluenceProfilePoint {
  x: number;
  ilRa: number;
  ilRb: number;
  ilV: number;
  ilM: number;
}

export interface EnvelopePoint {
  x: number;
  vPos_kN: number;
  vNeg_kN: number;
  mPos_kNm: number;
  mNeg_kNm: number;
}

export interface AxleEvalItem {
  axleIndex: number;
  xAxle_m: number;
  load_kN: number;
  inSpan: boolean;
  yRa: number;
  yV: number;
  yM: number;
}

export interface MovingLoadInfluenceResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  spanMode: SpanInfluenceMode;
  totalSpan_m: number;
  span1_m: number;
  hingeX_m: number | null;
  x0_m: number;
  xLead_m: number;
  axleItems: AxleEvalItem[];
  // Current truck position responses at x0
  currentRA_kN: number;
  currentRB_kN: number;
  currentRC_kN: number;
  currentV_x0_kN: number;
  currentM_x0_kNm: number;
  // Influence ordinates & areas at target section x0
  ilV_left: number;
  ilV_right: number;
  ilV_jump: number;
  ilM_peak: number;
  areaV_pos: number;
  areaV_neg: number;
  areaM_pos: number;
  areaM_neg: number;
  // Critical envelopes at x0 (truck train alone & truck train + pattern w_live)
  vPosTrain_x0_kN: number;
  vNegTrain_x0_kN: number;
  mMaxTrain_x0_kNm: number;
  mMinTrain_x0_kNm: number;
  vPosEnv_x0_kN: number;
  vNegEnv_x0_kN: number;
  mMaxEnv_x0_kNm: number;
  mMinEnv_x0_kNm: number;
  xLeadCritVpos_m: number;
  xLeadCritVneg_m: number;
  xLeadCritMmax_m: number;
  // Global bridge envelopes across all sections x in [0, L_total]
  absMaxV_kN: number;
  absMaxM_kNm: number;
  ilProfile: InfluenceProfilePoint[];
  envelope: EnvelopePoint[];
  // Cross-check residual vs solveFrame2D (continuous_2span)
  frame2dMidspanMomentDiff_kNm: number;
}

// Analytical influence evaluation at load position x for fixed section x0
function evalUnitInfluenceAtLoadX(
  mode: SpanInfluenceMode,
  totalL: number,
  x0: number,
  x: number
): { ilRa: number; ilRb: number; ilRc: number; ilV: number; ilM: number } {
  if (x < 0 || x > totalL) {
    return { ilRa: 0, ilRb: 0, ilRc: 0, ilV: 0, ilM: 0 };
  }

  if (mode === 'simple_beam') {
    const ilRa = (totalL - x) / totalL;
    const ilRb = x / totalL;
    // Shear at section x0: if unit load is left of x0 (x < x0), cut right side V = -R_B = -x/L
    // If unit load is right of x0 (x > x0), cut left side V = +R_A = (L-x)/L
    let ilV = 0;
    if (x === x0) {
      ilV = (totalL - x0) / totalL;
    } else if (x < x0) {
      ilV = -x / totalL;
    } else {
      ilV = (totalL - x) / totalL;
    }
    const ilM = x <= x0 ? (x * (totalL - x0)) / totalL : (x0 * (totalL - x)) / totalL;
    return { ilRa, ilRb, ilRc: 0, ilV, ilM };
  }

  if (mode === 'continuous_2span') {
    const Ls = totalL / 2;
    // Closed-form interior hogging moment M_B for two equal prismatic spans under unit downward load P=1:
    // Load in span 1 at distance a = x from A: M_B = -a(Ls^2 - a^2) / (4 Ls^2)
    // Load in span 2 at distance b = totalL - x from C: M_B = -b(Ls^2 - b^2) / (4 Ls^2)
    let mB = 0;
    let rA_simple = 0;
    let rC_simple = 0;
    if (x <= Ls) {
      const a = x;
      mB = -(a * (Ls * Ls - a * a)) / (4 * Ls * Ls);
      rA_simple = (Ls - a) / Ls;
    } else {
      const b = totalL - x;
      mB = -(b * (Ls * Ls - b * b)) / (4 * Ls * Ls);
      rC_simple = (Ls - b) / Ls;
    }
    // Reactions including redundant M_B (sagging positive; on span AB: R_A*Ls + M_B - 1*(Ls-a) = 0? Wait: taking moments at B on free-body AB:
    // +R_A * Ls - 1*(Ls - a) - M_B_beam = 0 => R_A = (Ls - a)/Ls + M_B / Ls  (Wait: M_B is negative hogging, so upward R_A decreases!)
    const ilRa = rA_simple + mB / Ls;
    const ilRc = rC_simple + mB / Ls;
    const ilRb = 1 - ilRa - ilRc;

    // Section x0 evaluation (x0 can be in span 1 or span 2)
    let ilV = 0;
    let ilM = 0;
    if (x0 <= Ls) {
      // Free body from A to x0:
      const loadLeftOfX0 = x < x0 ? 1 : 0;
      ilV = ilRa - loadLeftOfX0;
      ilM = ilRa * x0 - (x < x0 ? x0 - x : 0);
    } else {
      // Free body from x0 to C:
      const d = totalL - x0;
      const loadRightOfX0 = x > x0 ? 1 : 0;
      // Cut from right: downward V on left side of cut = loadRightOfX0 - R_C
      ilV = loadRightOfX0 - ilRc;
      ilM = ilRc * d - (x > x0 ? x - x0 : 0);
    }
    return { ilRa, ilRb, ilRc, ilV, ilM };
  }

  // mode === 'gerber_hinge':
  // Supports A(0), B(Ls), internal hinge H(Ls + c), roller C(2*Ls), with cantilever overhang c = 0.25 * Ls
  const Ls = totalL / 2;
  const c = 0.25 * Ls;
  const xH = Ls + c;
  const suspendedL = totalL - xH; // 0.75 * Ls

  let ilRc = 0;
  let ilRb = 0;
  let ilRa = 0;
  if (x >= xH) {
    // Load on suspended span HC: R_C = (x - xH) / suspendedL, hinge shear V_H = 1 - R_C downward on B-H tip
    ilRc = (x - xH) / suspendedL;
    const vH = 1 - ilRc;
    // Moment at A=0 on beam A-B-H: R_B * Ls - vH * xH = 0 -> R_B = vH * xH / Ls
    ilRb = (vH * xH) / Ls;
    ilRa = vH - ilRb; // negative uplift when load is on HC!
  } else if (x >= Ls) {
    // Load on cantilever overhang BH: R_C = 0, R_B * Ls = 1 * x -> R_B = x / Ls, R_A = 1 - R_B (uplift)
    ilRc = 0;
    ilRb = x / Ls;
    ilRa = 1 - ilRb;
  } else {
    // Load on main span AB:
    ilRc = 0;
    ilRb = x / Ls;
    ilRa = (Ls - x) / Ls;
  }

  let ilV = 0;
  let ilM = 0;
  if (x0 <= Ls) {
    const loadLeft = x < x0 ? 1 : 0;
    ilV = ilRa - loadLeft;
    ilM = ilRa * x0 - (x < x0 ? x0 - x : 0);
  } else if (x0 <= xH) {
    const loadLeft = x < x0 ? 1 : 0;
    ilV = ilRa + ilRb - loadLeft;
    ilM = ilRa * x0 + ilRb * (x0 - Ls) - (x < x0 ? x0 - x : 0);
  } else {
    const loadRight = x > x0 ? 1 : 0;
    ilV = loadRight - ilRc;
    ilM = ilRc * (totalL - x0) - (x > x0 ? x - x0 : 0);
  }
  return { ilRa, ilRb, ilRc, ilV, ilM };
}

export function solveMovingLoadInfluenceLab(input: MovingLoadInput): MovingLoadInfluenceResult {
  const { spanMode, totalSpan_m, x0_m, xLead_m, axleLoads_kN, axleSpacings_m, wLive_kNm } = input;
  if (
    !Number.isFinite(totalSpan_m) ||
    !Number.isFinite(x0_m) ||
    !Number.isFinite(xLead_m) ||
    !Number.isFinite(wLive_kNm) ||
    axleLoads_kN.some((p) => !Number.isFinite(p) || p < 0) ||
    axleSpacings_m.some((d) => !Number.isFinite(d) || d <= 0) ||
    totalSpan_m < 6 ||
    totalSpan_m > 48
  ) {
    return {
      valid: false,
      errorFa: 'طول دهانه باید بین ۶ تا ۴۸ متر و بارها/فاصله محورها اعداد معتبر مثبت باشند.',
      errorEn: 'Span must be 6–48 m with positive finite axle loads and spacings.',
      spanMode,
      totalSpan_m: 12,
      span1_m: 12,
      hingeX_m: null,
      x0_m: 4,
      xLead_m: 4,
      axleItems: [],
      currentRA_kN: 0,
      currentRB_kN: 0,
      currentRC_kN: 0,
      currentV_x0_kN: 0,
      currentM_x0_kNm: 0,
      ilV_left: 0,
      ilV_right: 0,
      ilV_jump: 1,
      ilM_peak: 0,
      areaV_pos: 0,
      areaV_neg: 0,
      areaM_pos: 0,
      areaM_neg: 0,
      vPosTrain_x0_kN: 0,
      vNegTrain_x0_kN: 0,
      mMaxTrain_x0_kNm: 0,
      mMinTrain_x0_kNm: 0,
      vPosEnv_x0_kN: 0,
      vNegEnv_x0_kN: 0,
      mMaxEnv_x0_kNm: 0,
      mMinEnv_x0_kNm: 0,
      xLeadCritVpos_m: 0,
      xLeadCritVneg_m: 0,
      xLeadCritMmax_m: 0,
      absMaxV_kN: 0,
      absMaxM_kNm: 0,
      ilProfile: [],
      envelope: [],
      frame2dMidspanMomentDiff_kNm: 0,
    };
  }

  const L = totalSpan_m;
  const span1 = spanMode === 'simple_beam' ? L : L / 2;
  const hingeX = spanMode === 'gerber_hinge' ? span1 + 0.25 * span1 : null;
  // Clamp x0 strictly away from supports/hinge
  let x0 = Math.max(0.5, Math.min(L - 0.5, x0_m));
  if (spanMode !== 'simple_beam' && Math.abs(x0 - span1) < 0.35) {
    x0 = x0 < span1 ? span1 - 0.5 : span1 + 0.5;
  }
  if (hingeX !== null && Math.abs(x0 - hingeX) < 0.35) {
    x0 = hingeX - 0.5;
  }

  const [P1, P2, P3] = axleLoads_kN;
  const [d12, d23] = axleSpacings_m;
  const offsets = [0, d12, d12 + d23];
  const loads = [P1, P2, P3];
  const xMaxSweep = L + d12 + d23;

  // Build dense IL profile along [0, L]
  const nPts = 120;
  const dx = L / nPts;
  const ilProfile: InfluenceProfilePoint[] = [];
  for (let i = 0; i <= nPts; i++) {
    const x = i * dx;
    const ev = evalUnitInfluenceAtLoadX(spanMode, L, x0, x);
    ilProfile.push({ x, ilRa: ev.ilRa, ilRb: ev.ilRb, ilV: ev.ilV, ilM: ev.ilM });
  }

  const integrateAreas = (xSec: number, subPerSeg: number) => {
    const rawPts = [0, xSec, L];
    if (spanMode !== 'simple_beam') rawPts.push(span1);
    if (hingeX !== null) rawPts.push(hingeX);
    rawPts.sort((a, b) => a - b);
    const pts: number[] = [];
    for (const p of rawPts) {
      if (pts.length === 0 || p - pts[pts.length - 1] > 1e-9) pts.push(p);
    }
    let vp = 0;
    let vn = 0;
    let mp = 0;
    let mn = 0;
    for (let seg = 0; seg < pts.length - 1; seg++) {
      const a = pts[seg];
      const b = pts[seg + 1];
      const h = (b - a) / subPerSeg;
      for (let i = 0; i < subPerSeg; i++) {
        const xm = a + (i + 0.5) * h;
        const ev = evalUnitInfluenceAtLoadX(spanMode, L, xSec, xm);
        if (ev.ilV > 0) vp += ev.ilV * h;
        else vn += ev.ilV * h;
        if (ev.ilM > 0) mp += ev.ilM * h;
        else mn += ev.ilM * h;
      }
    }
    return { vp, vn, mp, mn };
  };

  const areas0 = integrateAreas(x0, 120);
  const areaV_pos = areas0.vp;
  const areaV_neg = areas0.vn;
  const areaM_pos = areas0.mp;
  const areaM_neg = areas0.mn;

  const leftEps = Math.max(0, x0 - 1e-10);
  const rightEps = Math.min(L, x0 + 1e-10);
  const evLeft = evalUnitInfluenceAtLoadX(spanMode, L, x0, leftEps);
  const evRight = evalUnitInfluenceAtLoadX(spanMode, L, x0, rightEps);
  const evPeak = evalUnitInfluenceAtLoadX(spanMode, L, x0, x0);

  // Evaluate current truck position xLead
  let currentRA = 0;
  let currentRB = 0;
  let currentRC = 0;
  let currentV = 0;
  let currentM = 0;
  const axleItems: AxleEvalItem[] = loads.map((P, idx) => {
    const xa = xLead_m - offsets[idx];
    const inSpan = xa >= 0 && xa <= L;
    if (!inSpan) {
      return { axleIndex: idx + 1, xAxle_m: xa, load_kN: P, inSpan: false, yRa: 0, yV: 0, yM: 0 };
    }
    const ev = evalUnitInfluenceAtLoadX(spanMode, L, x0, xa);
    currentRA += P * ev.ilRa;
    currentRB += P * ev.ilRb;
    currentRC += P * ev.ilRc;
    currentV += P * ev.ilV;
    currentM += P * ev.ilM;
    return {
      axleIndex: idx + 1,
      xAxle_m: xa,
      load_kN: P,
      inSpan: true,
      yRa: ev.ilRa,
      yV: ev.ilV,
      yM: ev.ilM,
    };
  });

  // Sweep truck across all positions to compute critical xLead at section x0
  // Include critical candidate positions aligned right on x0-, x0+, and supports
  const sweepCandidates: number[] = [];
  const nSweep = 240;
  for (let i = 0; i <= nSweep; i++) {
    sweepCandidates.push((i / nSweep) * xMaxSweep);
  }
  for (const off of offsets) {
    sweepCandidates.push(x0 + off - 1e-4);
    sweepCandidates.push(x0 + off + 1e-4);
    sweepCandidates.push(x0 + off);
  }

  let vPosTrain_x0 = 0;
  let vNegTrain_x0 = 0;
  let mMaxTrain_x0 = 0;
  let mMinTrain_x0 = 0;
  let xLeadCritVpos = x0;
  let xLeadCritVneg = x0;
  let xLeadCritMmax = x0;

  for (const xl of sweepCandidates) {
    let vSum = 0;
    let mSum = 0;
    for (let k = 0; k < 3; k++) {
      const xa = xl - offsets[k];
      if (xa >= 0 && xa <= L) {
        const ev = evalUnitInfluenceAtLoadX(spanMode, L, x0, xa);
        vSum += loads[k] * ev.ilV;
        mSum += loads[k] * ev.ilM;
      }
    }
    if (vSum > vPosTrain_x0) {
      vPosTrain_x0 = vSum;
      xLeadCritVpos = xl;
    }
    if (vSum < vNegTrain_x0) {
      vNegTrain_x0 = vSum;
      xLeadCritVneg = xl;
    }
    if (mSum > mMaxTrain_x0) {
      mMaxTrain_x0 = mSum;
      xLeadCritMmax = xl;
    }
    if (mSum < mMinTrain_x0) {
      mMinTrain_x0 = mSum;
    }
  }

  const wPos = Math.max(0, wLive_kNm);
  const vPosEnv_x0 = vPosTrain_x0 + wPos * areaV_pos;
  const vNegEnv_x0 = vNegTrain_x0 + wPos * areaV_neg;
  const mMaxEnv_x0 = mMaxTrain_x0 + wPos * areaM_pos;
  const mMinEnv_x0 = mMinTrain_x0 + wPos * areaM_neg;

  // Full span envelope across 49 deck sections
  const nEnvSec = 48;
  const envelope: EnvelopePoint[] = [];
  let absMaxV = 0;
  let absMaxM = 0;
  for (let s = 0; s <= nEnvSec; s++) {
    const xs = (s / nEnvSec) * L;
    // Skip exact interior support singular jump in favor of nearby interior evaluation
    const xEval =
      s === 0
        ? 0.02
        : s === nEnvSec
        ? L - 0.02
        : spanMode !== 'simple_beam' && Math.abs(xs - span1) < 0.05
        ? span1 - 0.02
        : xs;
    let vpT = 0;
    let vnT = 0;
    let mpT = 0;
    let mnT = 0;

    // Areas for w_live at section xEval (exact breakpoints)
    const { vp: aVp, vn: aVn, mp: aMp, mn: aMn } = integrateAreas(xEval, 24);

    const secTruckCands: number[] = [];
    for (let j = 0; j <= 80; j++) secTruckCands.push((j / 80) * xMaxSweep);
    for (const off of offsets) {
      secTruckCands.push(xEval + off - 1e-4, xEval + off + 1e-4);
    }
    for (const xl of secTruckCands) {
      let vs = 0;
      let ms = 0;
      for (let k = 0; k < 3; k++) {
        const xa = xl - offsets[k];
        if (xa >= 0 && xa <= L) {
          const ev = evalUnitInfluenceAtLoadX(spanMode, L, xEval, xa);
          vs += loads[k] * ev.ilV;
          ms += loads[k] * ev.ilM;
        }
      }
      if (vs > vpT) vpT = vs;
      if (vs < vnT) vnT = vs;
      if (ms > mpT) mpT = ms;
      if (ms < mnT) mnT = ms;
    }

    const vPos = vpT + wPos * aVp;
    const vNeg = vnT + wPos * aVn;
    const mPos = mpT + wPos * aMp;
    const mNeg = mnT + wPos * aMn;
    envelope.push({ x: xs, vPos_kN: vPos, vNeg_kN: vNeg, mPos_kNm: mPos, mNeg_kNm: mNeg });
    absMaxV = Math.max(absMaxV, Math.abs(vPos), Math.abs(vNeg));
    absMaxM = Math.max(absMaxM, Math.abs(mPos), Math.abs(mNeg));
  }

  // Independent parity check vs solveFrame2D for continuous_2span under unit load P=1 at span-1 midpoint
  let frame2dDiff = 0;
  if (spanMode === 'continuous_2span') {
    const Ls = L / 2;
    const f2Res = solveFrame2D({
      id: 'p8_il_2span_parity',
      titleFa: 'تیر پیوسته دو دهانه',
      titleEn: '2-Span Continuous Parity Check',
      descFa: 'کنترل تحلیلی خط تأثیر با solveFrame2D',
      descEn: 'Influence line parity verification via solveFrame2D',
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'M', label: 'M', x: Ls / 2, y: 0, support: 'free', fx_kN: 0, fy_kN: -1, mz_kNm: 0 },
        { id: 'B', label: 'B', x: Ls, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'C', label: 'C', x: 2 * Ls, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      members: [
        { id: 'm1', label: 'A-M', startId: 'A', endId: 'M', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 10000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'm2', label: 'M-B', startId: 'M', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 10000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
        { id: 'm3', label: 'B-C', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 10000, I_cm4: 10000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      ],
    });
    if (f2Res.ok) {
      const m2Stations = f2Res.memberResults[1]?.stations ?? [];
      const mEnd = m2Stations.length > 0 ? m2Stations[m2Stations.length - 1].M_kNm : 0; // Moment at B
      const mMidF2 = f2Res.memberResults[0]?.stations[f2Res.memberResults[0].stations.length - 1]?.M_kNm ?? 0;
      const mB_exact = -(3 / 32) * Ls;
      const evB = evalUnitInfluenceAtLoadX('continuous_2span', L, Ls / 2, Ls / 2);
      frame2dDiff = Math.abs(evB.ilM - mMidF2) + Math.abs(Math.abs(mEnd) - Math.abs(mB_exact));
    }
  }

  return {
    valid: true,
    spanMode,
    totalSpan_m: L,
    span1_m: span1,
    hingeX_m: hingeX,
    x0_m: x0,
    xLead_m,
    axleItems,
    currentRA_kN: currentRA,
    currentRB_kN: currentRB,
    currentRC_kN: currentRC,
    currentV_x0_kN: currentV,
    currentM_x0_kNm: currentM,
    ilV_left: evLeft.ilV,
    ilV_right: evRight.ilV,
    ilV_jump: evRight.ilV - evLeft.ilV,
    ilM_peak: evPeak.ilM,
    areaV_pos,
    areaV_neg,
    areaM_pos,
    areaM_neg,
    vPosTrain_x0_kN: vPosTrain_x0,
    vNegTrain_x0_kN: vNegTrain_x0,
    mMaxTrain_x0_kNm: mMaxTrain_x0,
    mMinTrain_x0_kNm: mMinTrain_x0,
    vPosEnv_x0_kN: vPosEnv_x0,
    vNegEnv_x0_kN: vNegEnv_x0,
    mMaxEnv_x0_kNm: mMaxEnv_x0,
    mMinEnv_x0_kNm: mMinEnv_x0,
    xLeadCritVpos_m: xLeadCritVpos,
    xLeadCritVneg_m: xLeadCritVneg,
    xLeadCritMmax_m: xLeadCritMmax,
    absMaxV_kN: absMaxV,
    absMaxM_kNm: absMaxM,
    ilProfile,
    envelope,
    frame2dMidspanMomentDiff_kNm: frame2dDiff,
  };
}

// ============================================================================
// 2. BRIDGE TRUSS PANEL INFLUENCE LINE (Floorbeam-Stringer Transfer)
// ============================================================================

export interface TrussPanelILResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  numPanels: number;
  span_m: number;
  panelLen_m: number;
  height_m: number;
  targetPanel: number; // 1-indexed [1..numPanels]
  diagAngleDeg: number;
  nodesX: number[];
  // Influence ordinates at bottom chord panel joints 0..numPanels
  ilBottomChord: number[]; // tension (+)
  ilDiagonal: number[]; // Pratt-type descending toward midspan (or upward right-leaning cut)
  maxBottomChordTension_kN: number;
  maxDiagTension_kN: number;
  maxDiagComp_kN: number;
}

export function solveBridgeTrussPanelIL(
  numPanelsRaw: number,
  spanRaw_m: number,
  heightRaw_m: number,
  targetPanelRaw: number,
  pLiveRaw_kN: number,
  wLiveRaw_kNm: number
): TrussPanelILResult {
  if (
    !Number.isFinite(numPanelsRaw) ||
    !Number.isFinite(spanRaw_m) ||
    !Number.isFinite(heightRaw_m) ||
    !Number.isFinite(targetPanelRaw) ||
    !Number.isFinite(pLiveRaw_kN) ||
    !Number.isFinite(wLiveRaw_kNm) ||
    spanRaw_m < 8 ||
    heightRaw_m < 2
  ) {
    return {
      valid: false,
      errorFa: 'طول دهانه خرپای پل باید حداقل ۸ متر و ارتفاع حداقل ۲ متر باشد.',
      errorEn: 'Bridge truss span must be ≥ 8 m and height ≥ 2 m.',
      numPanels: 6,
      span_m: 24,
      panelLen_m: 4,
      height_m: 4,
      targetPanel: 2,
      diagAngleDeg: 45,
      nodesX: [],
      ilBottomChord: [],
      ilDiagonal: [],
      maxBottomChordTension_kN: 0,
      maxDiagTension_kN: 0,
      maxDiagComp_kN: 0,
    };
  }

  const N = Math.max(4, Math.min(8, Math.round(numPanelsRaw)));
  const L = Math.max(12, Math.min(60, spanRaw_m));
  const h = Math.max(2, Math.min(12, heightRaw_m));
  const a = L / N;
  const pIdx = Math.max(1, Math.min(N, Math.round(targetPanelRaw)));
  const sinPhi = h / Math.hypot(a, h);
  const diagAngleDeg = (Math.asin(sinPhi) * 180) / Math.PI;

  const nodesX: number[] = [];
  const ilBottomChord: number[] = [];
  const ilDiagonal: number[] = [];

  // Pratt panel diagonal from top-left node (pIdx-1, h) down-right to bottom-right node (pIdx, 0):
  // Taking moments about top-left joint xTop = (pIdx - 1) * a gives bottom chord tension:
  // F_bottom * h = M_section(xTop) => IL(F_bottom) = IL_M(xTop) / h   (for unit load at joint i)
  // Actually for panel [pIdx-1, pIdx], top-left joint is at x_cut_m = (pIdx - 1)*a:
  //Wait: for Warren/Pratt panel k spanning [(k-1)a, k*a], taking section through panel k cuts top chord, diagonal (sloping down-right), and bottom chord.
  // Vertical shear in panel k: F_diag * sin(phi) = V_panel (positive upward left shear gives tension in down-right diagonal!).
  // Because floorbeams sit at joints j = 0..N, unit load at joint j<=pIdx-1 puts V_panel = -R_B = -x_j/L;
  // unit load at joint j>=pIdx puts V_panel = +R_A = (L-x_j)/L. Linear stringer interpolation connects panel joints (pIdx-1) and (pIdx)!
  // Moment center for bottom chord (cutting panel k) is top chord node x_m = (pIdx - 1)*a (or pIdx*a depending on diagonal direction). Using x_m = (pIdx - 1)*a (or if pIdx===1, top joint 1 at x=a so bottom chord tension isn't identically 0):
  const momentJointX = pIdx === 1 ? a : (pIdx - 1) * a;

  for (let j = 0; j <= N; j++) {
    const xj = j * a;
    nodesX.push(xj);
    // Bottom chord: IL_M(momentJointX) / h
    const mOrd = xj <= momentJointX ? (xj * (L - momentJointX)) / L : (momentJointX * (L - xj)) / L;
    ilBottomChord.push(mOrd / h);

    // Panel shear -> diagonal axial force F_diag = V_panel / sin(phi)
    let vPanel = 0;
    if (j <= pIdx - 1) {
      vPanel = -xj / L;
    } else {
      vPanel = (L - xj) / L;
    }
    ilDiagonal.push(vPanel / sinPhi);
  }

  // Exact piecewise trapezoidal integration for positive & negative lobes across panels 0..N
  let areaChPos = 0;
  let areaDiagPos = 0;
  let areaDiagNeg = 0;
  let maxChOrd = 0;
  let maxDiagPosOrd = 0;
  let maxDiagNegOrd = 0;

  for (let j = 0; j <= N; j++) {
    maxChOrd = Math.max(maxChOrd, ilBottomChord[j]);
    maxDiagPosOrd = Math.max(maxDiagPosOrd, ilDiagonal[j]);
    maxDiagNegOrd = Math.min(maxDiagNegOrd, ilDiagonal[j]);
  }

  for (let j = 0; j < N; j++) {
    const y1c = ilBottomChord[j];
    const y2c = ilBottomChord[j + 1];
    areaChPos += 0.5 * (y1c + y2c) * a;

    const y1d = ilDiagonal[j];
    const y2d = ilDiagonal[j + 1];
    if (y1d >= 0 && y2d >= 0) {
      areaDiagPos += 0.5 * (y1d + y2d) * a;
    } else if (y1d <= 0 && y2d <= 0) {
      areaDiagNeg += 0.5 * (y1d + y2d) * a;
    } else {
      // Linear zero crossing inside floorbeam panel [j, j+1]
      const xZero = a * (Math.abs(y1d) / (Math.abs(y1d) + Math.abs(y2d)));
      const a1 = 0.5 * y1d * xZero;
      const a2 = 0.5 * y2d * (a - xZero);
      if (a1 > 0) areaDiagPos += a1;
      else areaDiagNeg += a1;
      if (a2 > 0) areaDiagPos += a2;
      else areaDiagNeg += a2;
    }
  }

  const P = Math.max(0, pLiveRaw_kN);
  const w = Math.max(0, wLiveRaw_kNm);
  return {
    valid: true,
    numPanels: N,
    span_m: L,
    panelLen_m: a,
    height_m: h,
    targetPanel: pIdx,
    diagAngleDeg,
    nodesX,
    ilBottomChord,
    ilDiagonal,
    maxBottomChordTension_kN: P * maxChOrd + w * areaChPos,
    maxDiagTension_kN: P * maxDiagPosOrd + w * areaDiagPos,
    maxDiagComp_kN: P * maxDiagNegOrd + w * areaDiagNeg,
  };
}

// ============================================================================
// 3. SPECIAL STRUCTURES ENGINE: ARCH vs CABLE, 3D SPACE MEMBER, TALL DRIFT
// ============================================================================

export interface SpecialStructuresInput {
  span_m: number;
  riseOrSag_m: number;
  wDead_kNm: number;
  wLive_kNm: number;
  // 3D space member parameters
  dx_m: number;
  dy_m: number;
  dz_m: number;
  axialForce3D_kN: number;
  // Tall building lateral drift comparator
  buildingHeight_m: number;
  lateralLoadQ_kNm: number;
  wallEI_MNm2: number;
  frameGA_MN: number;
}

export interface SpecialStructuresResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  // Arch vs Cable vs Simple Beam
  horizThrustH_kN: number;
  endVertV_kN: number;
  maxCableTension_kN: number;
  simpleBeamMmax_kNm: number;
  archBalancedMoment_kNm: number;
  archHalfLiveMoment_kNm: number;
  archCrownAxial_kN: number;
  archSpringingAxial_kN: number;
  momentReductionPct: number;
  // 3D space member
  length3D_m: number;
  cosL: number;
  cosM: number;
  cosN: number;
  normCheck: number;
  globalFx_kN: number;
  globalFy_kN: number;
  globalFz_kN: number;
  // Tall building lateral drift comparison (mm & drift ratio)
  wallTopDrift_mm: number;
  frameTopDrift_mm: number;
  dualTopDrift_mm: number;
  wallDriftRatioPct: number;
  frameDriftRatioPct: number;
  dualDriftRatioPct: number;
  driftSeries: { zRatio: number; wallMm: number; frameMm: number; dualMm: number }[];
}

export function solveSpecialStructuresLab(input: SpecialStructuresInput): SpecialStructuresResult {
  const {
    span_m,
    riseOrSag_m,
    wDead_kNm,
    wLive_kNm,
    dx_m,
    dy_m,
    dz_m,
    axialForce3D_kN,
    buildingHeight_m,
    lateralLoadQ_kNm,
    wallEI_MNm2,
    frameGA_MN,
  } = input;

  const length3D = Math.hypot(dx_m, dy_m, dz_m);
  if (
    !Number.isFinite(span_m) ||
    !Number.isFinite(riseOrSag_m) ||
    !Number.isFinite(wDead_kNm) ||
    !Number.isFinite(wLive_kNm) ||
    !Number.isFinite(length3D) ||
    !Number.isFinite(buildingHeight_m) ||
    !Number.isFinite(wallEI_MNm2) ||
    !Number.isFinite(frameGA_MN) ||
    span_m < 4 ||
    riseOrSag_m < 0.5 ||
    length3D < 0.2 ||
    buildingHeight_m < 6 ||
    wallEI_MNm2 <= 0 ||
    frameGA_MN <= 0
  ) {
    return {
      valid: false,
      errorFa: 'دهانه قوس/کابل (≥4m)، خیز/تاج (≥0.5m)، طول عضو سه‌بعدی و سختی جانبی باید مقادیر مثبت معتبر باشند.',
      errorEn: 'Span ≥ 4 m, rise/sag ≥ 0.5 m, 3D member length > 0.2 m, and positive wall/frame rigidities required.',
      horizThrustH_kN: 0,
      endVertV_kN: 0,
      maxCableTension_kN: 0,
      simpleBeamMmax_kNm: 0,
      archBalancedMoment_kNm: 0,
      archHalfLiveMoment_kNm: 0,
      archCrownAxial_kN: 0,
      archSpringingAxial_kN: 0,
      momentReductionPct: 0,
      length3D_m: 1,
      cosL: 0,
      cosM: 0,
      cosN: 1,
      normCheck: 1,
      globalFx_kN: 0,
      globalFy_kN: 0,
      globalFz_kN: 0,
      wallTopDrift_mm: 0,
      frameTopDrift_mm: 0,
      dualTopDrift_mm: 0,
      wallDriftRatioPct: 0,
      frameDriftRatioPct: 0,
      dualDriftRatioPct: 0,
      driftSeries: [],
    };
  }

  const L = span_m;
  const h = riseOrSag_m;
  const wTot = Math.max(0, wDead_kNm) + Math.max(0, wLive_kNm);
  const wL = Math.max(0, wLive_kNm);

  const horizThrustH = (wTot * L * L) / (8 * h);
  const endVertV = (wTot * L) / 2;
  const maxCableTension = Math.hypot(horizThrustH, endVertV);
  const simpleBeamMmax = (wTot * L * L) / 8;
  // Balanced full-span UDL on parabolic arch produces zero bending everywhere:
  const archBalancedMoment = 0;
  // Unbalanced half-span w_live on 3-hinged parabolic arch produces peak M = w_live*L^2 / 64 at L/4
  const archHalfLiveMoment = (wL * L * L) / 64;
  const momentReductionPct = simpleBeamMmax > 0 ? (1 - archHalfLiveMoment / simpleBeamMmax) * 100 : 100;

  // 3D member direction cosines
  const cosL = dx_m / length3D;
  const cosM = dy_m / length3D;
  const cosN = dz_m / length3D;
  const normCheck = cosL * cosL + cosM * cosM + cosN * cosN;

  // Tall building lateral drift profile along normalized height zeta = z / H in [0..1]
  // Wall (Cantilever Euler-Bernoulli): u_wall(z) = (q H^4 / (24 EI)) * (6 zeta^2 - 4 zeta^3 + zeta^4) -> top = q H^4 / (8 EI)
  // Rigid Frame (Shear Building): u_frame(z) = (q H^2 / (GA)) * (zeta - 0.5 zeta^2) -> top = q H^2 / (2 GA)
  // Parallel Dual Wall-Frame (first-order flexural + shear combined estimate at top: 1/(1/Δ_wall + 1/Δ_frame))
  const H = buildingHeight_m;
  const q = Math.max(0, lateralLoadQ_kNm);
  const ei_kNm2 = wallEI_MNm2 * 1000;
  const ga_kN = frameGA_MN * 1000;

  const wallTop_m = (q * Math.pow(H, 4)) / (8 * ei_kNm2);
  const frameTop_m = (q * H * H) / (2 * ga_kN);
  const dualTop_m = wallTop_m > 0 && frameTop_m > 0 ? 1 / (1 / wallTop_m + 1 / frameTop_m) : 0;

  const driftSeries = [0, 0.2, 0.4, 0.6, 0.8, 1.0].map((zeta) => {
    const wShape = (6 * zeta * zeta - 4 * Math.pow(zeta, 3) + Math.pow(zeta, 4)) / 3;
    const fShape = 2 * zeta - zeta * zeta;
    const wallMm = wallTop_m * wShape * 1000;
    const frameMm = frameTop_m * fShape * 1000;
    const dualMm = wallMm > 0 && frameMm > 0 ? 1 / (1 / wallMm + 1 / frameMm) : 0;
    return { zRatio: zeta, wallMm, frameMm, dualMm };
  });

  return {
    valid: true,
    horizThrustH_kN: horizThrustH,
    endVertV_kN: endVertV,
    maxCableTension_kN: maxCableTension,
    simpleBeamMmax_kNm: simpleBeamMmax,
    archBalancedMoment_kNm: archBalancedMoment,
    archHalfLiveMoment_kNm: archHalfLiveMoment,
    archCrownAxial_kN: horizThrustH,
    archSpringingAxial_kN: maxCableTension,
    momentReductionPct,
    length3D_m: length3D,
    cosL,
    cosM,
    cosN,
    normCheck,
    globalFx_kN: axialForce3D_kN * cosL,
    globalFy_kN: axialForce3D_kN * cosM,
    globalFz_kN: axialForce3D_kN * cosN,
    wallTopDrift_mm: wallTop_m * 1000,
    frameTopDrift_mm: frameTop_m * 1000,
    dualTopDrift_mm: dualTop_m * 1000,
    wallDriftRatioPct: ((wallTop_m / H) * 100),
    frameDriftRatioPct: ((frameTop_m / H) * 100),
    dualDriftRatioPct: ((dualTop_m / H) * 100),
    driftSeries,
  };
}
