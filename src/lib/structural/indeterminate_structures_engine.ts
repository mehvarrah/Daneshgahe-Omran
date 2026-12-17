/**
 * Pure Computational Solvers for Indeterminate Structural Analysis (Phase 5 / Group D)
 * Strictly decoupled from React UI for deterministic verification & unit testing.
 *
 * Sign Conventions:
 *  - Force Method: Upward support reactions (+) and upward primary deflections (+).
 *  - Slope-Deflection & Hardy Cross: Counter-Clockwise (CCW) moments & rotations (+).
 *    Beam sagging moment (bottom-fiber tension) is (+); hogging moment is (-).
 */

function solveLinearN(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-12) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= f * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

// ============================================================================
// 1. FORCE METHOD (FLEXIBILITY) SOLVER: Ds = 1 (with Settlement & Thermal) & Ds = 2
// ============================================================================

export type ForceMethodPresetMode = 'propped_udl' | 'two_span_2redundant';

export interface ForceMethodPoint {
  x_m: number;
  mFinal_kNm: number;
  mPrimary_kNm: number;
}

export interface ForceMethodResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  mode: ForceMethodPresetMode;
  degreeDs: 1 | 2;
  totalLength_m: number;
  delta10_mm: number;
  delta20_mm: number | null;
  f11_mmPerKN: number;
  f12_mmPerKN: number | null;
  f22_mmPerKN: number | null;
  delta1s_mm: number;
  delta2s_mm: number | null;
  redundantX1_kN: number; // R_B (upward +)
  redundantX2_kN: number | null; // R_C (upward +) for Ds=2
  rAy_kN: number;
  rDy_kN: number | null; // Outer right reaction for Ds=2
  mA_CCW_kNm: number; // Fixed-end reaction moment at A for Ds=1
  thermalShareRB_kN: number;
  settlementShareRB_kN: number;
  maxMoment_kNm: number;
  minMoment_kNm: number;
  sumFyResidual_kN: number;
  compatResidual_mm: number;
  points: ForceMethodPoint[];
}

export function solveForceMethodBeam(
  mode: ForceMethodPresetMode,
  spanRaw: number,
  udlWRaw: number,
  pointPRaw: number,
  eiRaw_kNm2: number,
  settlementB_mmRaw: number,
  thermalGradC_Raw: number // T_bot - T_top (°C) for Ds=1 OR settlementC_mm for Ds=2
): ForceMethodResult {
  if (
    !Number.isFinite(spanRaw) ||
    !Number.isFinite(udlWRaw) ||
    !Number.isFinite(pointPRaw) ||
    !Number.isFinite(eiRaw_kNm2) ||
    !Number.isFinite(settlementB_mmRaw) ||
    !Number.isFinite(thermalGradC_Raw) ||
    spanRaw <= 0.5 ||
    eiRaw_kNm2 <= 100
  ) {
    return {
      valid: false,
      errorFa: 'طول دهانه باید بزرگ‌تر از ۰.۵ متر، سختی EI بزرگ‌تر از ۱۰۰ kN·m² و تمامی ورودی‌ها عدد معتبر باشند.',
      errorEn: 'Span must exceed 0.5 m, EI > 100 kN·m², and all inputs must be finite.',
      mode,
      degreeDs: mode === 'propped_udl' ? 1 : 2,
      totalLength_m: 6,
      delta10_mm: 0,
      delta20_mm: null,
      f11_mmPerKN: 0,
      f12_mmPerKN: null,
      f22_mmPerKN: null,
      delta1s_mm: 0,
      delta2s_mm: null,
      redundantX1_kN: 0,
      redundantX2_kN: null,
      rAy_kN: 0,
      rDy_kN: null,
      mA_CCW_kNm: 0,
      thermalShareRB_kN: 0,
      settlementShareRB_kN: 0,
      maxMoment_kNm: 0,
      minMoment_kNm: 0,
      sumFyResidual_kN: 0,
      compatResidual_mm: 0,
      points: [],
    };
  }

  const EI = Math.max(500, Math.min(1e7, eiRaw_kNm2));
  const w = Math.max(0, Math.min(80, udlWRaw));
  const P = Math.max(0, Math.min(200, pointPRaw));

  if (mode === 'propped_udl') {
    const L = Math.max(2, Math.min(16, spanRaw));
    const deltaB_mm = Math.max(-40, Math.min(60, settlementB_mmRaw));
    const dT = Math.max(-50, Math.min(80, thermalGradC_Raw));
    const alphaSteel = 1.2e-5;
    const beamDepth_m = 0.4;

    // Primary structure: cantilever fixed at A(0), free at B(L), X1 = R_B (upward +)
    const d10_load_m = -(w * Math.pow(L, 4)) / (8 * EI) - (5 * P * Math.pow(L, 3)) / (48 * EI);
    // Thermal gradient (T_bot - T_top > 0 => bottom expands => concave-up curvature => upward tip lift +)
    const d10_therm_m = (alphaSteel * dT * L * L) / (2 * beamDepth_m);
    const d10_m = d10_load_m + d10_therm_m;

    const f11_mPerKN = Math.pow(L, 3) / (3 * EI);
    const d1s_m = -deltaB_mm / 1000; // Downward settlement => negative upward displacement

    const rB = (d1s_m - d10_m) / f11_mPerKN;
    const rA = w * L + P - rB;
    const mA_CCW = (w * L * L) / 2 + P * (L / 2) - rB * L;

    const thermalShareRB = -d10_therm_m / f11_mPerKN;
    const settlementShareRB = d1s_m / f11_mPerKN;

    const points: ForceMethodPoint[] = [];
    let maxM = -Infinity;
    let minM = Infinity;
    const nPts = 60;
    for (let i = 0; i <= nPts; i++) {
      const x = (L * i) / nPts;
      const mPrim = -((w * L * L) / 2 + P * (L / 2)) + (w * L + P) * x - 0.5 * w * x * x - Math.max(0, x - 0.5 * L) * P;
      const mFinal = -mA_CCW + rA * x - 0.5 * w * x * x - Math.max(0, x - 0.5 * L) * P;
      if (mFinal > maxM) maxM = mFinal;
      if (mFinal < minM) minM = mFinal;
      points.push({ x_m: x, mFinal_kNm: mFinal, mPrimary_kNm: mPrim });
    }

    const sumFyResidual = rA + rB - (w * L + P);
    const compatResidualMm = (d10_m + f11_mPerKN * rB - d1s_m) * 1000;

    return {
      valid: true,
      mode,
      degreeDs: 1,
      totalLength_m: L,
      delta10_mm: d10_m * 1000,
      delta20_mm: null,
      f11_mmPerKN: f11_mPerKN * 1000,
      f12_mmPerKN: null,
      f22_mmPerKN: null,
      delta1s_mm: d1s_m * 1000,
      delta2s_mm: null,
      redundantX1_kN: rB,
      redundantX2_kN: null,
      rAy_kN: rA,
      rDy_kN: null,
      mA_CCW_kNm: mA_CCW,
      thermalShareRB_kN: thermalShareRB,
      settlementShareRB_kN: settlementShareRB,
      maxMoment_kNm: maxM,
      minMoment_kNm: minM,
      sumFyResidual_kN: sumFyResidual,
      compatResidual_mm: compatResidualMm,
      points,
    };
  }

  // Mode B: 3-Span Continuous Beam A-B-C-D (equal spans s = spanRaw), pinned outer supports A & D, Ds = 2 (X1=R_B, X2=R_C)
  const s = Math.max(2, Math.min(12, spanRaw));
  const Ltot = 3 * s;
  const deltaB_mm = Math.max(-30, Math.min(50, settlementB_mmRaw));
  const deltaC_mm = Math.max(-30, Math.min(50, thermalGradC_Raw)); // reused 6th slider as deltaC_mm in Ds=2 mode

  // Flexibility coefficients of simple beam length 3s at x1 = s, x2 = 2s
  const f11 = (4 * Math.pow(s, 3)) / (9 * EI);
  const f12 = (7 * Math.pow(s, 3)) / (18 * EI);
  const f22 = f11;

  // Primary simple beam downward deflection -> upward displacement is negative
  const d10_w = -(11 * w * Math.pow(s, 4)) / (12 * EI);
  const d20_w = d10_w;
  const d10_P = -(23 * P * Math.pow(s, 3)) / (48 * EI); // midspan P at x = 1.5s
  const d20_P = d10_P;
  const d10 = d10_w + d10_P;
  const d20 = d20_w + d20_P;

  const d1s = -deltaB_mm / 1000;
  const d2s = -deltaC_mm / 1000;

  const solvedX = solveLinearN(
    [
      [f11, f12],
      [f12, f22],
    ],
    [d1s - d10, d2s - d20]
  );
  const rB = solvedX ? solvedX[0] : 0;
  const rC = solvedX ? solvedX[1] : 0;

  // Moment equilibrium about A on whole beam A..D:
  // rD * 3s + rB * s + rC * 2s - (w*3s)*(1.5s) - P*(1.5s) = 0
  const rD = ((w * Ltot * (0.5 * Ltot) + P * (0.5 * Ltot)) - rB * s - rC * (2 * s)) / Ltot;
  const rA = w * Ltot + P - rB - rC - rD;

  const points: ForceMethodPoint[] = [];
  let maxM = -Infinity;
  let minM = Infinity;
  const nPts = 90;
  const rA_prim = 0.5 * (w * Ltot + P);
  for (let i = 0; i <= nPts; i++) {
    const x = (Ltot * i) / nPts;
    const mPrim = rA_prim * x - 0.5 * w * x * x - Math.max(0, x - 0.5 * Ltot) * P;
    const mFinal =
      rA * x +
      Math.max(0, x - s) * rB +
      Math.max(0, x - 2 * s) * rC -
      0.5 * w * x * x -
      Math.max(0, x - 0.5 * Ltot) * P;
    if (mFinal > maxM) maxM = mFinal;
    if (mFinal < minM) minM = mFinal;
    points.push({ x_m: x, mFinal_kNm: mFinal, mPrimary_kNm: mPrim });
  }

  const sumFyResidual = rA + rB + rC + rD - (w * Ltot + P);
  const compat1 = (d10 + f11 * rB + f12 * rC - d1s) * 1000;
  const compat2 = (d20 + f12 * rB + f22 * rC - d2s) * 1000;

  return {
    valid: true,
    mode,
    degreeDs: 2,
    totalLength_m: Ltot,
    delta10_mm: d10 * 1000,
    delta20_mm: d20 * 1000,
    f11_mmPerKN: f11 * 1000,
    f12_mmPerKN: f12 * 1000,
    f22_mmPerKN: f22 * 1000,
    delta1s_mm: d1s * 1000,
    delta2s_mm: d2s * 1000,
    redundantX1_kN: rB,
    redundantX2_kN: rC,
    rAy_kN: rA,
    rDy_kN: rD,
    mA_CCW_kNm: 0,
    thermalShareRB_kN: 0,
    settlementShareRB_kN: 0,
    maxMoment_kNm: maxM,
    minMoment_kNm: minM,
    sumFyResidual_kN: sumFyResidual,
    compatResidual_mm: Math.max(Math.abs(compat1), Math.abs(compat2)),
    points,
  };
}

// ============================================================================
// 2. SLOPE-DEFLECTION SOLVER FOR 2D INDETERMINATE PORTAL FRAME WITH SWAY (Lab 7 & 11)
// ============================================================================

export interface PortalFrameSegmentResult {
  id: 'left_col' | 'girder' | 'right_col';
  labelFa: string;
  labelEn: string;
  mStart_CCW_kNm: number;
  mEnd_CCW_kNm: number;
  maxAbsMoment_kNm: number;
  noteFa: string;
  noteEn: string;
}

export interface SlopeDeflectionPortalResult {
  valid: boolean;
  spanL_m: number;
  heightH_m: number;
  stiffnessRatioIbIc: number;
  lateralLoadFh_kN: number;
  girderUdlW_kNm: number;
  settlementD_mm: number;
  thetaB_mrad: number;
  thetaC_mrad: number;
  swayDelta_mm: number;
  mAB_kNm: number;
  mBA_kNm: number;
  mBC_kNm: number;
  mCB_kNm: number;
  mCD_kNm: number;
  mDC_kNm: number;
  rAx_kN: number;
  rAy_kN: number;
  rDx_kN: number;
  rDy_kN: number;
  girderMidMoment_kNm: number;
  maxJointResidual_kNm: number;
  globalFxResidual_kN: number;
  globalFyResidual_kN: number;
  segments: PortalFrameSegmentResult[];
}

export function solveSlopeDeflectionPortalFrame(
  spanLRaw: number,
  heightHRaw: number,
  ratioIbIcRaw: number,
  fhRaw: number,
  udlWRaw: number,
  settlementD_mmRaw: number,
  eicRaw_kNm2 = 25000
): SlopeDeflectionPortalResult {
  const L = Math.max(3, Math.min(14, Number.isFinite(spanLRaw) ? spanLRaw : 6));
  const h = Math.max(2.5, Math.min(8, Number.isFinite(heightHRaw) ? heightHRaw : 4));
  const rI = Math.max(0.2, Math.min(5, Number.isFinite(ratioIbIcRaw) ? ratioIbIcRaw : 1.5));
  const Fh = Math.max(-100, Math.min(150, Number.isFinite(fhRaw) ? fhRaw : 36));
  const w = Math.max(0, Math.min(60, Number.isFinite(udlWRaw) ? udlWRaw : 18));
  const deltaD_mm = Math.max(-25, Math.min(40, Number.isFinite(settlementD_mmRaw) ? settlementD_mmRaw : 0));
  const EIc = Math.max(1000, Math.min(500000, Number.isFinite(eicRaw_kNm2) ? eicRaw_kNm2 : 25000));
  const EIb = rI * EIc;

  const kc = (2 * EIc) / h;
  const kb = (2 * EIb) / L;

  const dD_m = deltaD_mm / 1000;
  // Downward settlement at right base D lowers joint C -> CW chord rotation -> psi_BC = -dD_m / L
  const psiBC = -dD_m / L;
  const femBC = (w * L * L) / 12;
  const femCB = -femBC;

  // Unknowns vector x = [thetaB, thetaC, Delta]
  // Eq 1: M_BA + M_BC = 0
  // (2kc + 2kb)*thetaB + kb*thetaC + (3kc/h)*Delta = 3*kb*psiBC - femBC
  // Eq 2: M_CB + M_CD = 0
  // kb*thetaB + (2kc + 2kb)*thetaC + (3kc/h)*Delta = 3*kb*psiBC - femCB
  // Eq 3: (M_AB + M_BA + M_CD + M_DC)/h = Fh
  // (3kc/h)*thetaB + (3kc/h)*thetaC + (12kc/h^2)*Delta = Fh
  const A = [
    [2 * kc + 2 * kb, kb, (3 * kc) / h],
    [kb, 2 * kc + 2 * kb, (3 * kc) / h],
    [(3 * kc) / h, (3 * kc) / h, (12 * kc) / (h * h)],
  ];
  const rhs = [
    3 * kb * psiBC - femBC,
    3 * kb * psiBC - femCB,
    Fh,
  ];
  const sol = solveLinearN(A, rhs) || [0, 0, 0];
  const thB = sol[0];
  const thC = sol[1];
  const delta = sol[2];
  const psiCol = -delta / h;

  const mAB = kc * (thB - 3 * psiCol);
  const mBA = kc * (2 * thB - 3 * psiCol);
  const mBC = kb * (2 * thB + thC - 3 * psiBC) + femBC;
  const mCB = kb * (thB + 2 * thC - 3 * psiBC) + femCB;
  const mCD = kc * (2 * thC - 3 * psiCol);
  const mDC = kc * (thC - 3 * psiCol);

  const rAx = -(mAB + mBA) / h;
  const rDx = -(mCD + mDC) / h;
  const rAy = 0.5 * w * L + (mBC + mCB) / L;
  const rDy = w * L - rAy;

  // Sagging midspan moment of girder BC: M_sag(L/2) = -mBC + rAy*(L/2) - w*(L/2)^2/2
  const girderMidM = -mBC + rAy * (0.5 * L) - 0.5 * w * Math.pow(0.5 * L, 2);

  const maxJointRes = Math.max(Math.abs(mBA + mBC), Math.abs(mCB + mCD));
  const fxRes = Fh + rAx + rDx;
  const fyRes = rAy + rDy - w * L;

  return {
    valid: true,
    spanL_m: L,
    heightH_m: h,
    stiffnessRatioIbIc: rI,
    lateralLoadFh_kN: Fh,
    girderUdlW_kNm: w,
    settlementD_mm: deltaD_mm,
    thetaB_mrad: thB * 1000,
    thetaC_mrad: thC * 1000,
    swayDelta_mm: delta * 1000,
    mAB_kNm: mAB,
    mBA_kNm: mBA,
    mBC_kNm: mBC,
    mCB_kNm: mCB,
    mCD_kNm: mCD,
    mDC_kNm: mDC,
    rAx_kN: rAx,
    rAy_kN: rAy,
    rDx_kN: rDx,
    rDy_kN: rDy,
    girderMidMoment_kNm: girderMidM,
    maxJointResidual_kNm: maxJointRes,
    globalFxResidual_kN: fxRes,
    globalFyResidual_kN: fyRes,
    segments: [
      {
        id: 'left_col',
        labelFa: 'ستون چپ (AB)',
        labelEn: 'Left Column (AB)',
        mStart_CCW_kNm: mAB,
        mEnd_CCW_kNm: mBA,
        maxAbsMoment_kNm: Math.max(Math.abs(mAB), Math.abs(mBA)),
        noteFa: `برش پایه $R_{Ax} = ${rAx.toFixed(2)}\\;\\text{kN}$؛ نسبت سختی $I_b/I_c = ${rI.toFixed(2)}$ سهم لنگر سر ستون را برابر $M_{BA} = ${mBA.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$ ساخته است.`,
        noteEn: `Base shear $R_{Ax} = ${rAx.toFixed(2)}\\;\\text{kN}$; stiffness ratio $I_b/I_c = ${rI.toFixed(2)}$ develops knee moment $M_{BA} = ${mBA.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$.`,
      },
      {
        id: 'girder',
        labelFa: 'شاه‌تیر افقی (BC)',
        labelEn: 'Horizontal Girder (BC)',
        mStart_CCW_kNm: mBC,
        mEnd_CCW_kNm: mCB,
        maxAbsMoment_kNm: Math.max(Math.abs(mBC), Math.abs(mCB), Math.abs(girderMidM)),
        noteFa: `لنگر مثبت وسط دهانه تیر $M_{\\text{mid}} = ${girderMidM.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$ و تعادل گره‌ها: $M_{BA}+M_{BC}=${(mBA + mBC).toExponential(1)}$.`,
        noteEn: `Midspan sagging moment $M_{\\text{mid}} = ${girderMidM.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$; joint balance $M_{BA}+M_{BC}=${(mBA + mBC).toExponential(1)}$.`,
      },
      {
        id: 'right_col',
        labelFa: 'ستون راست (CD)',
        labelEn: 'Right Column (CD)',
        mStart_CCW_kNm: mCD,
        mEnd_CCW_kNm: mDC,
        maxAbsMoment_kNm: Math.max(Math.abs(mCD), Math.abs(mDC)),
        noteFa: `پایه D (با نشست $\\Delta_D = ${deltaD_mm.toFixed(0)}\\;\\text{mm}$) لنگر گیرداری $M_{DC} = ${mDC.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$ و برش $R_{Dx} = ${rDx.toFixed(2)}\\;\\text{kN}$ می‌برد.`,
        noteEn: `Base D (settlement $\\Delta_D = ${deltaD_mm.toFixed(0)}\\;\\text{mm}$) attracts fixed moment $M_{DC} = ${mDC.toFixed(2)}\\;\\text{kN}\\cdot\\text{m}$ and shear $R_{Dx} = ${rDx.toFixed(2)}\\;\\text{kN}$.`,
      },
    ],
  };
}

// ============================================================================
// 3. HARDY CROSS MOMENT DISTRIBUTION (3-SPAN CONTINUOUS BEAM) + EXACT BENCHMARK
// ============================================================================

export type OuterSupportType = 'fixed' | 'pinned';

export interface HardyCrossCycleRow {
  cycle: number;
  distBA: number;
  distBC: number;
  distCB: number;
  distCD: number;
  coAB: number;
  coBC: number; // received at CB from distBC
  coCB: number; // received at BC from distCB
  coDC: number;
  unbalancedMaxAfter_kNm: number;
}

export interface HardyCross3SpanResult {
  valid: boolean;
  spans_m: [number, number, number];
  inertiasRel: [number, number, number];
  supportA: OuterSupportType;
  supportD: OuterSupportType;
  dfBA: number;
  dfBC: number;
  dfCB: number;
  dfCD: number;
  femInitial: {
    AB: number;
    BA: number;
    BC: number;
    CB: number;
    CD: number;
    DC: number;
  };
  cycles: HardyCrossCycleRow[];
  hcMoments: {
    AB: number;
    BA: number;
    BC: number;
    CB: number;
    CD: number;
    DC: number;
  };
  exactSlopeDeflMoments: {
    AB: number;
    BA: number;
    BC: number;
    CB: number;
    CD: number;
    DC: number;
  };
  maxDiffFromExact_kNm: number;
  unbalancedFinal_kNm: number;
  reactions_kN: [number, number, number, number]; // RA, RB, RC, RD
}

export function solveHardyCross3Span(
  L1Raw: number,
  L2Raw: number,
  L3Raw: number,
  I1Raw: number,
  I2Raw: number,
  I3Raw: number,
  w1Raw: number,
  p2Raw: number,
  w3Raw: number,
  supportA: OuterSupportType,
  supportD: OuterSupportType,
  cyclesCountRaw: number
): HardyCross3SpanResult {
  const L1 = Math.max(2, Math.min(14, Number.isFinite(L1Raw) ? L1Raw : 6));
  const L2 = Math.max(2, Math.min(14, Number.isFinite(L2Raw) ? L2Raw : 6));
  const L3 = Math.max(2, Math.min(14, Number.isFinite(L3Raw) ? L3Raw : 6));
  const I1 = Math.max(0.4, Math.min(4, Number.isFinite(I1Raw) ? I1Raw : 1));
  const I2 = Math.max(0.4, Math.min(4, Number.isFinite(I2Raw) ? I2Raw : 1));
  const I3 = Math.max(0.4, Math.min(4, Number.isFinite(I3Raw) ? I3Raw : 1));
  const w1 = Math.max(0, Math.min(60, Number.isFinite(w1Raw) ? w1Raw : 18));
  const p2 = Math.max(0, Math.min(150, Number.isFinite(p2Raw) ? p2Raw : 48));
  const w3 = Math.max(0, Math.min(60, Number.isFinite(w3Raw) ? w3Raw : 12));
  const nCycles = Math.max(1, Math.min(10, Math.round(Number.isFinite(cyclesCountRaw) ? cyclesCountRaw : 4)));

  // Modified stiffness factors (3/4 when far outer end is pinned)
  const kBA = (supportA === 'pinned' ? 0.75 : 1) * (I1 / L1);
  const kBC = I2 / L2;
  const kCB = I2 / L2;
  const kCD = (supportD === 'pinned' ? 0.75 : 1) * (I3 / L3);

  const dfBA = kBA / (kBA + kBC);
  const dfBC = kBC / (kBA + kBC);
  const dfCB = kCB / (kCB + kCD);
  const dfCD = kCD / (kCB + kCD);

  // Initial Fixed-End Moments (CCW+)
  const femAB_raw = (w1 * L1 * L1) / 12;
  const femBA_raw = -femAB_raw;
  const femBC_raw = (p2 * L2) / 8;
  const femCB_raw = -femBC_raw;
  const femCD_raw = (w3 * L3 * L3) / 12;
  const femDC_raw = -femCD_raw;

  const femInitial = {
    AB: supportA === 'pinned' ? 0 : femAB_raw,
    BA: supportA === 'pinned' ? femBA_raw - 0.5 * femAB_raw : femBA_raw,
    BC: femBC_raw,
    CB: femCB_raw,
    CD: supportD === 'pinned' ? femCD_raw - 0.5 * femDC_raw : femCD_raw,
    DC: supportD === 'pinned' ? 0 : femDC_raw,
  };

  let curAB = femInitial.AB;
  let curBA = femInitial.BA;
  let curBC = femInitial.BC;
  let curCB = femInitial.CB;
  let curCD = femInitial.CD;
  let curDC = femInitial.DC;

  const cycles: HardyCrossCycleRow[] = [];

  for (let c = 1; c <= nCycles; c++) {
    const unbalB = curBA + curBC;
    const unbalC = curCB + curCD;

    const distBA = -dfBA * unbalB;
    const distBC = -dfBC * unbalB;
    const distCB = -dfCB * unbalC;
    const distCD = -dfCD * unbalC;

    curBA += distBA;
    curBC += distBC;
    curCB += distCB;
    curCD += distCD;

    // Carry-Over phase (COF = +0.5)
    const coAB = supportA === 'fixed' ? 0.5 * distBA : 0;
    const coBC = 0.5 * distBC; // transferred to CB
    const coCB = 0.5 * distCB; // transferred to BC
    const coDC = supportD === 'fixed' ? 0.5 * distCD : 0;

    curAB += coAB;
    curCB += coBC;
    curBC += coCB;
    curDC += coDC;

    const unbAfter = Math.max(Math.abs(curBA + curBC), Math.abs(curCB + curCD));
    cycles.push({
      cycle: c,
      distBA,
      distBC,
      distCB,
      distCD,
      coAB,
      coBC,
      coCB,
      coDC,
      unbalancedMaxAfter_kNm: unbAfter,
    });
  }

  // Exact Slope-Deflection benchmark on identical 3-span beam (E = 1 reference)
  const coefBA = (supportA === 'pinned' ? 3 : 4) * (I1 / L1);
  const coefBC = 4 * (I2 / L2);
  const coefBC_cross = 2 * (I2 / L2);
  const coefCD = (supportD === 'pinned' ? 3 : 4) * (I3 / L3);

  const thSol = solveLinearN(
    [
      [coefBA + coefBC, coefBC_cross],
      [coefBC_cross, coefBC + coefCD],
    ],
    [-(femInitial.BA + femInitial.BC), -(femInitial.CB + femInitial.CD)]
  ) || [0, 0];
  const thB = thSol[0];
  const thC = thSol[1];

  const exact = {
    AB: supportA === 'pinned' ? 0 : (2 * I1 / L1) * thB + femInitial.AB,
    BA: coefBA * thB + femInitial.BA,
    BC: (2 * I2 / L2) * (2 * thB + thC) + femInitial.BC,
    CB: (2 * I2 / L2) * (thB + 2 * thC) + femInitial.CB,
    CD: coefCD * thC + femInitial.CD,
    DC: supportD === 'pinned' ? 0 : (2 * I3 / L3) * thC + femInitial.DC,
  };

  const maxDiff = Math.max(
    Math.abs(curAB - exact.AB),
    Math.abs(curBA - exact.BA),
    Math.abs(curBC - exact.BC),
    Math.abs(curCB - exact.CB),
    Math.abs(curCD - exact.CD),
    Math.abs(curDC - exact.DC)
  );

  // Reactions from free-body equilibrium of each span (using exact/HC converged moments)
  const rA = 0.5 * w1 * L1 + (curAB + curBA) / L1;
  const rB_left = w1 * L1 - rA;
  const rB_right = 0.5 * p2 + (curBC + curCB) / L2;
  const rC_left = p2 - rB_right;
  const rC_right = 0.5 * w3 * L3 + (curCD + curDC) / L3;
  const rD = w3 * L3 - rC_right;

  return {
    valid: true,
    spans_m: [L1, L2, L3],
    inertiasRel: [I1, I2, I3],
    supportA,
    supportD,
    dfBA,
    dfBC,
    dfCB,
    dfCD,
    femInitial,
    cycles,
    hcMoments: {
      AB: curAB,
      BA: curBA,
      BC: curBC,
      CB: curCB,
      CD: curCD,
      DC: curDC,
    },
    exactSlopeDeflMoments: exact,
    maxDiffFromExact_kNm: maxDiff,
    unbalancedFinal_kNm: Math.max(Math.abs(curBA + curBC), Math.abs(curCB + curCD)),
    reactions_kN: [rA, rB_left + rB_right, rC_left + rC_right, rD],
  };
}
