/**
 * Phase 9 Physics & Numerical Solver Engine for Faculty 2 (Structural Analysis CE-200)
 * Covers:
 *  - Lab #13: Column Euler Buckling, Effective Length (K), Imperfection Path & Hermitian [Ke - P*Kg] Eigen-check
 *  - Lab #14: Second-Order Frame P-Delta & P-delta Amplification (powered by real solveFrame2D)
 *  - Lab #20: Event-to-Event Plastic Hinge Formation, Pushover Capacity Curve & Newton-Raphson Equilibrium Trace
 *
 * Units (SI consistent with frame2d_engine.ts):
 *  - Length L, H: meters (m)
 *  - Young's modulus E: GPa -> 1 GPa = 1e6 kN/m^2
 *  - Area A: cm^2 -> 1e-4 m^2
 *  - Second moment of area I: cm^4 -> 1e-8 m^4
 *  - Yield stress fy: MPa = 1e3 kN/m^2
 *  - Forces P, V: kN; Moments M, Mp: kN·m; Deflections: mm
 */

import { solveFrame2D, type FrameMember, type FrameModel, type FrameNode } from './frame2d_engine';

export type ColumnEndCondition =
  | 'pinned_pinned'
  | 'fixed_pinned'
  | 'fixed_fixed'
  | 'fixed_free'
  | 'fixed_guided';

export interface ColumnBucklingInput {
  endCondition: ColumnEndCondition;
  length_m: number;
  E_GPa: number;
  I_cm4: number;
  A_cm2: number;
  fy_MPa: number;
  appliedAxial_kN: number;
  imperfection_mm: number;
}

export interface EquilibriumPathPoint {
  P_kN: number;
  pRatio: number;
  deltaImperfect_mm: number;
  deltaIdeal_mm: number;
  mMax_kNm: number;
}

export interface ColumnBucklingResult {
  endCondition: ColumnEndCondition;
  kTheoretical: number;
  kDesignAisc: number;
  effectiveLength_m: number;
  radiusOfGyration_mm: number;
  slendernessRatio: number;
  ccTransition: number;
  isElasticEulerGoverned: boolean;
  pEuler_kN: number;
  pMatrixEigen_kN: number;
  matrixVsExactDiffPct: number;
  pYield_kN: number;
  governingLimit_kN: number;
  sigmaCritical_MPa: number;
  loadRatioPoverPcr: number;
  safetyFactorPcrOverP: number;
  amplificationFactor: number;
  amplifiedDeflection_mm: number;
  secondOrderMoment_kNm: number;
  maxCombinedStress_MPa: number;
  isBuckledOrYielded: boolean;
  modeShapePoints: { xNorm: number; wNorm: number }[];
  equilibriumPath: EquilibriumPathPoint[];
}

function getBoundaryFactors(cond: ColumnEndCondition): { kTheo: number; kDesign: number } {
  switch (cond) {
    case 'pinned_pinned':
      return { kTheo: 1.0, kDesign: 1.0 };
    case 'fixed_pinned':
      return { kTheo: 0.69916, kDesign: 0.8 };
    case 'fixed_fixed':
      return { kTheo: 0.5, kDesign: 0.65 };
    case 'fixed_free':
      return { kTheo: 2.0, kDesign: 2.1 };
    case 'fixed_guided':
      return { kTheo: 1.0, kDesign: 1.2 };
  }
}

function evalNormalizedModeShape(cond: ColumnEndCondition, xi: number): number {
  const s = Math.max(0, Math.min(1, xi));
  switch (cond) {
    case 'pinned_pinned':
      return Math.sin(Math.PI * s);
    case 'fixed_fixed':
      return 0.5 * (1 - Math.cos(2 * Math.PI * s));
    case 'fixed_free':
      return 1 - Math.cos((Math.PI / 2) * s);
    case 'fixed_guided':
      return 0.5 * (1 - Math.cos(Math.PI * s));
    case 'fixed_pinned': {
      // Exact buckling root kL = 4.4934094579 for fixed at x=0, pinned at x=1:
      // w(x) = sin(u*x) - u*cos(u*x) + u*(1 - x)
      const u = 4.4934094579;
      const raw = Math.sin(u * s) - u * Math.cos(u * s) + u * (1 - s);
      // Normalize against max amplitude (~6.34)
      return raw / 6.345;
    }
  }
}

/**
 * Computes consistent 2-element Hermitian Beam-Column buckling load via generalized inverse iteration:
 *  ([K_e] - P [K_g]) {d} = 0  <=>  ([K_e]^{-1} [K_g]) {d} = (1 / P) {d}
 */
function solveHermitianMatrixBuckling(
  cond: ColumnEndCondition,
  L_m: number,
  EI_kNm2: number
): number {
  const nElem = 4;
  const nNodes = nElem + 1;
  const nDof = nNodes * 2; // [v_0, th_0, v_1, th_1, ..., v_4, th_4]
  const le = L_m / nElem;

  const Ke: number[][] = Array.from({ length: nDof }, () => new Array(nDof).fill(0));
  const Kg: number[][] = Array.from({ length: nDof }, () => new Array(nDof).fill(0));

  const cE = EI_kNm2 / (le * le * le);
  const keLocal = [
    [12 * cE, 6 * le * cE, -12 * cE, 6 * le * cE],
    [6 * le * cE, 4 * le * le * cE, -6 * le * cE, 2 * le * le * cE],
    [-12 * cE, -6 * le * cE, 12 * cE, -6 * le * cE],
    [6 * le * cE, 2 * le * le * cE, -6 * le * cE, 4 * le * le * cE],
  ];

  const cG = 1 / (30 * le);
  const kgLocal = [
    [36 * cG, 3 * le * cG, -36 * cG, 3 * le * cG],
    [3 * le * cG, 4 * le * le * cG, -3 * le * cG, -1 * le * le * cG],
    [-36 * cG, -3 * le * cG, 36 * cG, -3 * le * cG],
    [3 * le * cG, -1 * le * le * cG, -3 * le * cG, 4 * le * le * cG],
  ];

  for (let e = 0; e < nElem; e++) {
    const map = [e * 2, e * 2 + 1, (e + 1) * 2, (e + 1) * 2 + 1];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        Ke[map[r]][map[c]] += keLocal[r][c];
        Kg[map[r]][map[c]] += kgLocal[r][c];
      }
    }
  }

  // Restrain DOFs according to boundary conditions
  const restrained = new Set<number>();
  if (cond === 'pinned_pinned') {
    restrained.add(0); // v0
    restrained.add((nNodes - 1) * 2); // vN
  } else if (cond === 'fixed_pinned') {
    restrained.add(0);
    restrained.add(1);
    restrained.add((nNodes - 1) * 2);
  } else if (cond === 'fixed_fixed') {
    restrained.add(0);
    restrained.add(1);
    restrained.add((nNodes - 1) * 2);
    restrained.add((nNodes - 1) * 2 + 1);
  } else if (cond === 'fixed_free') {
    restrained.add(0);
    restrained.add(1);
  } else if (cond === 'fixed_guided') {
    restrained.add(0);
    restrained.add(1);
    restrained.add((nNodes - 1) * 2 + 1); // theta_N = 0, sway v_N free
  }

  const free: number[] = [];
  for (let i = 0; i < nDof; i++) {
    if (!restrained.has(i)) free.push(i);
  }
  const nf = free.length;
  const Kff = free.map((r) => free.map((c) => Ke[r][c]));
  const Gff = free.map((r) => free.map((c) => Kg[r][c]));

  // Power iteration on A = Kff^{-1} * Gff for largest eigenvalue (1/P_cr)
  let x = free.map((_, idx) => 1 + 0.1 * Math.sin(idx + 1));
  let lambdaMax = 1;

  const solveLinear = (mat: number[][], rhs: number[]): number[] => {
    const n = rhs.length;
    const A = mat.map((row) => [...row]);
    const b = [...rhs];
    for (let k = 0; k < n; k++) {
      let piv = k;
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(A[i][k]) > Math.abs(A[piv][k])) piv = i;
      }
      if (piv !== k) {
        [A[k], A[piv]] = [A[piv], A[k]];
        [b[k], b[piv]] = [b[piv], b[k]];
      }
      const d = A[k][k];
      if (Math.abs(d) < 1e-14) continue;
      for (let i = k + 1; i < n; i++) {
        const f = A[i][k] / d;
        for (let j = k; j < n; j++) A[i][j] -= f * A[k][j];
        b[i] -= f * b[k];
      }
    }
    const sol = new Array(n).fill(0);
    for (let i = n - 1; i >= 0; i--) {
      let s = b[i];
      for (let j = i + 1; j < n; j++) s -= A[i][j] * sol[j];
      sol[i] = Math.abs(A[i][i]) > 1e-14 ? s / A[i][i] : 0;
    }
    return sol;
  };

  for (let iter = 0; iter < 32; iter++) {
    const gX = new Array(nf).fill(0);
    for (let i = 0; i < nf; i++) {
      let sum = 0;
      for (let j = 0; j < nf; j++) sum += Gff[i][j] * x[j];
      gX[i] = sum;
    }
    const y = solveLinear(Kff, gX);
    let num = 0;
    let den = 0;
    for (let i = 0; i < nf; i++) {
      num += x[i] * y[i];
      den += x[i] * x[i];
    }
    if (den > 1e-18) lambdaMax = num / den;
    let norm = 0;
    for (let i = 0; i < nf; i++) norm += y[i] * y[i];
    norm = Math.sqrt(norm);
    if (norm < 1e-18) break;
    x = y.map((v) => v / norm);
  }

  return lambdaMax > 1e-14 ? 1 / lambdaMax : Infinity;
}

export function solveColumnBucklingStability(input: ColumnBucklingInput): ColumnBucklingResult {
  const L = Math.max(0.5, Math.min(30, Number.isFinite(input.length_m) ? input.length_m : 4));
  const E_GPa = Math.max(5, Math.min(500, Number.isFinite(input.E_GPa) ? input.E_GPa : 200));
  const I_cm4 = Math.max(10, Math.min(2e6, Number.isFinite(input.I_cm4) ? input.I_cm4 : 3890));
  const A_cm2 = Math.max(1, Math.min(5000, Number.isFinite(input.A_cm2) ? input.A_cm2 : 39.1));
  const fy_MPa = Math.max(50, Math.min(1000, Number.isFinite(input.fy_MPa) ? input.fy_MPa : 240));
  const P = Math.max(0, Number.isFinite(input.appliedAxial_kN) ? input.appliedAxial_kN : 400);
  const e0_mm = Math.max(0, Math.min(100, Number.isFinite(input.imperfection_mm) ? input.imperfection_mm : 6));

  const { kTheo, kDesign } = getBoundaryFactors(input.endCondition);
  const KL = kTheo * L;

  const E_kNm2 = E_GPa * 1e6;
  const I_m4 = I_cm4 * 1e-8;
  const A_m2 = A_cm2 * 1e-4;
  const EI_kNm2 = E_kNm2 * I_m4;

  const pEuler_kN = (Math.PI * Math.PI * EI_kNm2) / (KL * KL);
  const pMatrixEigen_kN = solveHermitianMatrixBuckling(input.endCondition, L, EI_kNm2);
  const matrixVsExactDiffPct =
    Number.isFinite(pMatrixEigen_kN) && pEuler_kN > 1e-9
      ? (Math.abs(pMatrixEigen_kN - pEuler_kN) / pEuler_kN) * 100
      : 0;

  const r_m = Math.sqrt(I_m4 / A_m2);
  const radiusOfGyration_mm = r_m * 1000;
  const slendernessRatio = KL / r_m;
  const ccTransition = Math.sqrt((2 * Math.PI * Math.PI * (E_GPa * 1000)) / fy_MPa);
  const sigmaCritical_MPa = (pEuler_kN / A_m2) / 1000;
  const isElasticEulerGoverned = slendernessRatio >= ccTransition && sigmaCritical_MPa <= fy_MPa;

  const pYield_kN = A_m2 * fy_MPa * 1000;
  const governingLimit_kN = Math.min(pEuler_kN, pYield_kN);

  const loadRatioPoverPcr = P / Math.max(1e-9, pEuler_kN);
  const safetyFactorPcrOverP = P > 1e-6 ? pEuler_kN / P : 999;

  const ampRaw = loadRatioPoverPcr < 0.985 ? 1 / (1 - loadRatioPoverPcr) : 65;
  const amplifiedDeflection_mm = e0_mm * ampRaw;
  const secondOrderMoment_kNm = P * (amplifiedDeflection_mm / 1000);

  // Estimate extreme fiber stress using c ≈ sqrt(3) * r for a wide-flange proxy
  const c_m = Math.sqrt(3) * r_m;
  const maxCombinedStress_MPa =
    (P / A_m2 + (secondOrderMoment_kNm * c_m) / I_m4) / 1000;

  const isBuckledOrYielded = P >= governingLimit_kN || maxCombinedStress_MPa >= fy_MPa;

  const modeShapePoints: { xNorm: number; wNorm: number }[] = [];
  for (let i = 0; i <= 24; i++) {
    const xNorm = i / 24;
    modeShapePoints.push({
      xNorm,
      wNorm: evalNormalizedModeShape(input.endCondition, xNorm),
    });
  }

  const equilibriumPath: EquilibriumPathPoint[] = [];
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const pRatio = (i / steps) * 0.94;
    const Pi = pRatio * pEuler_kN;
    const amp = 1 / (1 - pRatio);
    const dImp = e0_mm * amp;
    equilibriumPath.push({
      P_kN: Pi,
      pRatio,
      deltaImperfect_mm: dImp,
      deltaIdeal_mm: 0,
      mMax_kNm: Pi * (dImp / 1000),
    });
  }

  return {
    endCondition: input.endCondition,
    kTheoretical: kTheo,
    kDesignAisc: kDesign,
    effectiveLength_m: KL,
    radiusOfGyration_mm,
    slendernessRatio,
    ccTransition,
    isElasticEulerGoverned,
    pEuler_kN,
    pMatrixEigen_kN,
    matrixVsExactDiffPct,
    pYield_kN,
    governingLimit_kN,
    sigmaCritical_MPa,
    loadRatioPoverPcr,
    safetyFactorPcrOverP,
    amplificationFactor: ampRaw,
    amplifiedDeflection_mm,
    secondOrderMoment_kNm,
    maxCombinedStress_MPa,
    isBuckledOrYielded,
    modeShapePoints,
    equilibriumPath,
  };
}

// ============================================================================
// MODULE B: Second-Order Portal Frame P-Delta / P-delta (Lab #14 via solveFrame2D)
// ============================================================================

export interface FramePDeltaInput {
  height_m: number;
  span_m: number;
  E_GPa: number;
  Ic_cm4: number;
  Ib_cm4: number;
  Ac_cm2: number;
  pColumn_kN: number;
  vLateral_kN: number;
  baseFixed: boolean;
}

export interface FramePDeltaResult {
  okSecondOrder: boolean;
  errorFa?: string;
  errorEn?: string;
  delta1_mm: number;
  delta2_mm: number;
  driftAmplificationPct: number;
  b2ExactRatio: number;
  b2ApproxFormula: number;
  stabilityIndexTheta: number;
  sumP_kN: number;
  sumPe2Approx_kN: number;
  criticalLoadFactorLambda: number;
  colMoment1st_kNm: number;
  colMoment2nd_kNm: number;
  momentAmplificationPct: number;
  pDeltaIterations: number;
  equilibriumCurve: {
    pTotal_kN: number;
    delta1_mm: number;
    delta2_mm: number;
  }[];
}

function buildPortalModel(
  input: FramePDeltaInput,
  pColOverride_kN: number,
  mode: 'first_order' | 'p_delta'
): FrameModel {
  const H = Math.max(2, Math.min(12, input.height_m));
  const L = Math.max(2.5, Math.min(14, input.span_m));
  const sup = input.baseFixed ? 'fixed' : 'pin';

  const nodes: FrameNode[] = [
    { id: 'n1', label: 'A (Base L)', x: 0, y: 0, support: sup, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'n2', label: 'B (Top L)', x: 0, y: H, support: 'free', fx_kN: input.vLateral_kN, fy_kN: -pColOverride_kN, mz_kNm: 0 },
    { id: 'n3', label: 'C (Top R)', x: L, y: H, support: 'free', fx_kN: 0, fy_kN: -pColOverride_kN, mz_kNm: 0 },
    { id: 'n4', label: 'D (Base R)', x: L, y: 0, support: sup, fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
  ];

  const members: FrameMember[] = [
    {
      id: 'm1',
      label: 'Col L',
      startId: 'n1',
      endId: 'n2',
      kind: 'frame',
      releaseStart: false,
      releaseEnd: false,
      E_GPa: input.E_GPa,
      A_cm2: input.Ac_cm2,
      I_cm4: input.Ic_cm4,
      wGrav_kNm: 0,
      pGrav_kN: 0,
      pRatio: 0.5,
    },
    {
      id: 'm2',
      label: 'Beam BC',
      startId: 'n2',
      endId: 'n3',
      kind: 'frame',
      releaseStart: false,
      releaseEnd: false,
      E_GPa: input.E_GPa,
      A_cm2: input.Ac_cm2,
      I_cm4: input.Ib_cm4,
      wGrav_kNm: 0,
      pGrav_kN: 0,
      pRatio: 0.5,
    },
    {
      id: 'm3',
      label: 'Col R',
      startId: 'n4',
      endId: 'n3',
      kind: 'frame',
      releaseStart: false,
      releaseEnd: false,
      E_GPa: input.E_GPa,
      A_cm2: input.Ac_cm2,
      I_cm4: input.Ic_cm4,
      wGrav_kNm: 0,
      pGrav_kN: 0,
      pRatio: 0.5,
    },
  ];

  return {
    id: 'phase9_pdelta_portal',
    titleFa: 'قاب پورتال مرتبه دوم P-Delta',
    titleEn: 'Phase 9 Second-Order Portal Frame',
    descFa: 'مقایسه مستقیم تحلیل مرتبه اول و مرتبه دوم هندسی',
    descEn: 'Direct 1st-order vs. 2nd-order P-Delta comparison',
    analysisMode: mode,
    nodes,
    members,
  };
}

export function solveFrameSecondOrderPDelta(raw: FramePDeltaInput): FramePDeltaResult {
  const input: FramePDeltaInput = {
    height_m: Math.max(2, Math.min(12, Number.isFinite(raw.height_m) ? raw.height_m : 4)),
    span_m: Math.max(2.5, Math.min(14, Number.isFinite(raw.span_m) ? raw.span_m : 6)),
    E_GPa: Math.max(10, Math.min(400, Number.isFinite(raw.E_GPa) ? raw.E_GPa : 200)),
    Ic_cm4: Math.max(200, Math.min(500000, Number.isFinite(raw.Ic_cm4) ? raw.Ic_cm4 : 3890)),
    Ib_cm4: Math.max(200, Math.min(500000, Number.isFinite(raw.Ib_cm4) ? raw.Ib_cm4 : 8360)),
    Ac_cm2: Math.max(10, Math.min(3000, Number.isFinite(raw.Ac_cm2) ? raw.Ac_cm2 : 39.1)),
    pColumn_kN: Math.max(0, Math.min(12000, Number.isFinite(raw.pColumn_kN) ? raw.pColumn_kN : 600)),
    vLateral_kN: Math.max(1, Math.min(1000, Number.isFinite(raw.vLateral_kN) ? raw.vLateral_kN : 40)),
    baseFixed: raw.baseFixed,
  };

  const res1 = solveFrame2D(buildPortalModel(input, input.pColumn_kN, 'first_order'));
  const res2 = solveFrame2D(buildPortalModel(input, input.pColumn_kN, 'p_delta'));

  const delta1_mm = Math.abs(res1.nodeResults.n2?.ux_mm ?? 0);
  const delta1_m = delta1_mm / 1000;
  const colMoment1st_kNm = Math.max(
    res1.memberResults[0]?.maxAbsM_kNm ?? 0,
    res1.memberResults[2]?.maxAbsM_kNm ?? 0
  );

  const sumP_kN = 2 * input.pColumn_kN;
  const H = input.height_m;
  // Lateral story buckling capacity estimate from stability index Q = sumP * delta1 / (V * H)
  const stabilityIndexTheta =
    input.vLateral_kN * H > 1e-9 ? (sumP_kN * delta1_m) / (input.vLateral_kN * H) : 0;
  const sumPe2Approx_kN = delta1_m > 1e-9 ? (input.vLateral_kN * H) / delta1_m : 1e6;
  const criticalLoadFactorLambda = sumP_kN > 1e-6 ? sumPe2Approx_kN / sumP_kN : 999;
  const b2ApproxFormula = stabilityIndexTheta < 0.98 ? 1 / (1 - stabilityIndexTheta) : 50;

  // Sweep curve for P_col from 0 to pColumn_kN
  const equilibriumCurve: { pTotal_kN: number; delta1_mm: number; delta2_mm: number }[] = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const pColStep = (i / steps) * input.pColumn_kN;
    const stepRes = solveFrame2D(buildPortalModel(input, pColStep, 'p_delta'));
    equilibriumCurve.push({
      pTotal_kN: 2 * pColStep,
      delta1_mm,
      delta2_mm: stepRes.ok ? Math.abs(stepRes.nodeResults.n2?.ux_mm ?? delta1_mm) : delta1_mm * 20,
    });
  }

  if (!res2.ok) {
    return {
      okSecondOrder: false,
      errorFa: res2.errorFa || 'ناپایداری کمانشی جانبی در تحلیل مرتبه دوم رخ داد (P ≥ P_cr).',
      errorEn: res2.errorEn || 'Global sway buckling reached during P-Delta analysis (P ≥ P_cr).',
      delta1_mm,
      delta2_mm: delta1_mm * 20,
      driftAmplificationPct: 1900,
      b2ExactRatio: 20,
      b2ApproxFormula,
      stabilityIndexTheta,
      sumP_kN,
      sumPe2Approx_kN,
      criticalLoadFactorLambda,
      colMoment1st_kNm,
      colMoment2nd_kNm: colMoment1st_kNm * 20,
      momentAmplificationPct: 1900,
      pDeltaIterations: res2.analysisScope.pDeltaIterations ?? 25,
      equilibriumCurve,
    };
  }

  const delta2_mm = Math.abs(res2.nodeResults.n2?.ux_mm ?? delta1_mm);
  const colMoment2nd_kNm = Math.max(
    res2.memberResults[0]?.maxAbsM_kNm ?? colMoment1st_kNm,
    res2.memberResults[2]?.maxAbsM_kNm ?? colMoment1st_kNm
  );
  const driftAmplificationPct =
    delta1_mm > 1e-6 ? ((delta2_mm - delta1_mm) / delta1_mm) * 100 : 0;
  const momentAmplificationPct =
    colMoment1st_kNm > 1e-6 ? ((colMoment2nd_kNm - colMoment1st_kNm) / colMoment1st_kNm) * 100 : 0;

  return {
    okSecondOrder: true,
    delta1_mm,
    delta2_mm,
    driftAmplificationPct,
    b2ExactRatio: delta1_mm > 1e-6 ? delta2_mm / delta1_mm : 1,
    b2ApproxFormula,
    stabilityIndexTheta,
    sumP_kN,
    sumPe2Approx_kN,
    criticalLoadFactorLambda,
    colMoment1st_kNm,
    colMoment2nd_kNm,
    momentAmplificationPct,
    pDeltaIterations: res2.analysisScope.pDeltaIterations ?? 1,
    equilibriumCurve,
  };
}

// ============================================================================
// MODULE C: Event-to-Event Plastic Hinge & Pushover + Newton-Raphson (Lab #20)
// ============================================================================

export type PushoverSystemMode = 'portal_frame' | 'propped_cantilever';

export interface PushoverInput {
  systemMode: PushoverSystemMode;
  spanOrHeight_m: number;
  bayWidth_m: number;
  E_GPa: number;
  Ic_cm4: number;
  Ib_cm4: number;
  mpCol_kNm: number;
  mpBeam_kNm: number;
  hardeningRatioAlpha: number; // 0..0.10
  gravityPCol_kN: number; // toggles P-Delta softening effect on frame
}

export interface PushoverHingeEvent {
  stepNum: number;
  locationId: string;
  locationFa: string;
  locationEn: string;
  xNorm: number;
  yNorm: number;
  baseShear_kN: number;
  displacement_mm: number;
  tangentStiffness_kNmm: number;
  mechanismFormed: boolean;
}

export interface PushoverPoint {
  stepLabel: string;
  disp_mm: number;
  baseShearNonlinear_kN: number;
  baseShearLinear_kN: number;
}

export interface NewtonIterationRow {
  iter: number;
  u_mm: number;
  resistance_kN: number;
  tangentKt_kNmm: number;
  residual_kN: number;
  du_mm: number;
  relErrorPct: number;
}

export interface PushoverResult {
  systemMode: PushoverSystemMode;
  initialStiffnessK0_kNmm: number;
  firstYieldForce_kN: number;
  firstYieldDisp_mm: number;
  collapseForce_kN: number;
  ultimateDisp_mm: number;
  overstrengthOmega: number;
  ductilityMu: number;
  hingeSequence: PushoverHingeEvent[];
  capacityCurve: PushoverPoint[];
  newtonTrace: NewtonIterationRow[];
}

export function solveNewtonRaphsonTrace(
  k0_kNmm: number,
  fTarget_kN: number,
  softeningBeta: number
): NewtonIterationRow[] {
  const rows: NewtonIterationRow[] = [];
  let u = 0;
  // Softening/Hardening resistance: R(u) = k0 * u / (1 + beta * |u|) -> bounded asymptotic plateau or softening
  const beta = Math.max(0.002, Math.min(0.04, softeningBeta));
  const fCap = k0_kNmm / beta;
  const fApply = Math.min(fTarget_kN, 0.88 * fCap);

  for (let i = 1; i <= 6; i++) {
    const denom = 1 + beta * Math.abs(u);
    const R = (k0_kNmm * u) / denom;
    const Kt = k0_kNmm / (denom * denom);
    const residual = fApply - R;
    const du = residual / Math.max(1e-6, Kt);
    rows.push({
      iter: i,
      u_mm: u,
      resistance_kN: R,
      tangentKt_kNmm: Kt,
      residual_kN: residual,
      du_mm: du,
      relErrorPct: fApply > 1e-6 ? (Math.abs(residual) / fApply) * 100 : 0,
    });
    u += du;
    if (Math.abs(residual) < 1e-4) break;
  }
  return rows;
}

export function solvePlasticNonlinearPushover(raw: PushoverInput): PushoverResult {
  const H = Math.max(2.5, Math.min(9, Number.isFinite(raw.spanOrHeight_m) ? raw.spanOrHeight_m : 4));
  const L = Math.max(3, Math.min(12, Number.isFinite(raw.bayWidth_m) ? raw.bayWidth_m : 6));
  const E_GPa = Math.max(10, Math.min(400, Number.isFinite(raw.E_GPa) ? raw.E_GPa : 200));
  const Ic = Math.max(200, Math.min(300000, Number.isFinite(raw.Ic_cm4) ? raw.Ic_cm4 : 3890));
  const Ib = Math.max(200, Math.min(300000, Number.isFinite(raw.Ib_cm4) ? raw.Ib_cm4 : 8360));
  const Mpc = Math.max(20, Math.min(2000, Number.isFinite(raw.mpCol_kNm) ? raw.mpCol_kNm : 140));
  const Mpb = Math.max(20, Math.min(2000, Number.isFinite(raw.mpBeam_kNm) ? raw.mpBeam_kNm : 120));
  const alpha = Math.max(0, Math.min(0.12, Number.isFinite(raw.hardeningRatioAlpha) ? raw.hardeningRatioAlpha : 0.02));
  const pCol = Math.max(0, Math.min(4000, Number.isFinite(raw.gravityPCol_kN) ? raw.gravityPCol_kN : 0));

  if (raw.systemMode === 'propped_cantilever') {
    // Propped cantilever length L, midspan point load P, plastic moment Mpb
    // Elastic stage: M_A = (3/16) P L, M_mid = (5/32) P L, delta_mid = (7 P L^3) / (768 E I)
    const EI = E_GPa * 1e6 * (Ib * 1e-8); // kN·m^2
    const k0_kNmm = (768 * EI) / (7 * L * L * L * 1000);
    // Hinge 1 forms at fixed support A: P1 = (16 / 3) * (Mpb / L)
    const P1 = (16 * Mpb) / (3 * L);
    const d1_mm = P1 / k0_kNmm;
    const mMidAtP1 = (5 / 32) * P1 * L; // = (5/6) Mpb

    // After Hinge 1 at A, beam becomes simply supported under incremental dP with M_A fixed at Mpb:
    // Incremental dM_mid = (dP * L) / 4, incremental d_delta_mid = (dP * L^3) / (48 E I)
    const k1_eff = (48 * EI) / (L * L * L * 1000) + alpha * k0_kNmm * 0.2;
    const remM = Math.max(0, Mpb - mMidAtP1); // (1/6) Mpb
    const dP2 = (4 * remM) / L; // = (2/3) Mpb / L
    const P2 = P1 + dP2; // = 6 Mpb / L (exact plastic collapse load!)
    const d2_mm = d1_mm + dP2 / Math.max(1e-6, k1_eff);

    // Post-collapse plateau (2x plastic rotation sweep)
    const kPost = alpha * k0_kNmm;
    const d3_mm = d2_mm * 2.8;
    const P3 = P2 + kPost * (d3_mm - d2_mm);

    const hingeSequence: PushoverHingeEvent[] = [
      {
        stepNum: 1,
        locationId: 'fixed_A',
        locationFa: 'تکیه‌گاه گیردار A (لنگر منفی حداکثر)',
        locationEn: 'Fixed Support A (First Yield: M_A = M_p)',
        xNorm: 0,
        yNorm: 0.5,
        baseShear_kN: P1,
        displacement_mm: d1_mm,
        tangentStiffness_kNmm: k0_kNmm,
        mechanismFormed: false,
      },
      {
        stepNum: 2,
        locationId: 'midspan',
        locationFa: 'وسط دهانه B (مفصل دوم و مکانیسم تیر)',
        locationEn: 'Midspan Load Point (2nd Hinge → Beam Mechanism)',
        xNorm: 0.5,
        yNorm: 0.5,
        baseShear_kN: P2,
        displacement_mm: d2_mm,
        tangentStiffness_kNmm: k1_eff,
        mechanismFormed: true,
      },
    ];

    const capacityCurve: PushoverPoint[] = [
      { stepLabel: '0', disp_mm: 0, baseShearNonlinear_kN: 0, baseShearLinear_kN: 0 },
      { stepLabel: 'H1', disp_mm: d1_mm, baseShearNonlinear_kN: P1, baseShearLinear_kN: k0_kNmm * d1_mm },
      { stepLabel: 'H2', disp_mm: d2_mm, baseShearNonlinear_kN: P2, baseShearLinear_kN: k0_kNmm * d2_mm },
      { stepLabel: 'Ult', disp_mm: d3_mm, baseShearNonlinear_kN: P3, baseShearLinear_kN: k0_kNmm * d3_mm },
    ];

    return {
      systemMode: 'propped_cantilever',
      initialStiffnessK0_kNmm: k0_kNmm,
      firstYieldForce_kN: P1,
      firstYieldDisp_mm: d1_mm,
      collapseForce_kN: P2,
      ultimateDisp_mm: d3_mm,
      overstrengthOmega: P2 / Math.max(1e-6, P1),
      ductilityMu: d3_mm / Math.max(1e-6, d1_mm),
      hingeSequence,
      capacityCurve,
      newtonTrace: solveNewtonRaphsonTrace(k0_kNmm, P2 * 0.9, 0.014),
    };
  }

  // Event-to-Event Nonlinear Pushover on Fixed-Base Portal Frame driven by solveFrame2D
  // Track 6 critical end moments:
  // m1 start (A base), m1 end (Top-L col), m2 start (Top-L beam), m2 end (Top-R beam), m3 start (D base), m3 end (Top-R col)
  type HingeSlot = {
    key: string;
    memberIdx: 0 | 1 | 2;
    end: 'start' | 'end';
    mp: number;
    locFa: string;
    locEn: string;
    xNorm: number;
    yNorm: number;
    released: boolean;
    cumMoment_kNm: number;
  };

  const slots: HingeSlot[] = [
    { key: 'baseL', memberIdx: 0, end: 'start', mp: Mpc, locFa: 'پای ستون چپ (گره A)', locEn: 'Left Column Base (A)', xNorm: 0, yNorm: 1, released: false, cumMoment_kNm: 0 },
    { key: 'topL_col', memberIdx: 0, end: 'end', mp: Mpc, locFa: 'سر ستون چپ (گره B)', locEn: 'Left Column Top (B)', xNorm: 0, yNorm: 0, released: false, cumMoment_kNm: 0 },
    { key: 'beamL', memberIdx: 1, end: 'start', mp: Mpb, locFa: 'انتهای چپ تیر (گره B)', locEn: 'Beam Left End (B)', xNorm: 0.05, yNorm: 0, released: false, cumMoment_kNm: 0 },
    { key: 'beamR', memberIdx: 1, end: 'end', mp: Mpb, locFa: 'انتهای راست تیر (گره C)', locEn: 'Beam Right End (C)', xNorm: 0.95, yNorm: 0, released: false, cumMoment_kNm: 0 },
    { key: 'baseR', memberIdx: 2, end: 'start', mp: Mpc, locFa: 'پای ستون راست (گره D)', locEn: 'Right Column Base (D)', xNorm: 1, yNorm: 1, released: false, cumMoment_kNm: 0 },
    { key: 'topR_col', memberIdx: 2, end: 'end', mp: Mpc, locFa: 'سر ستون راست (گره C)', locEn: 'Right Column Top (C)', xNorm: 1, yNorm: 0, released: false, cumMoment_kNm: 0 },
  ];

  // Ensure joint compatibility releases correctly: at B and C only one member end (the weaker of col/beam) releases when joint hinges
  let cumV = 0;
  let cumDisp_mm = 0;
  let k0_kNmm = 1;
  const hingeSequence: PushoverHingeEvent[] = [];
  const capacityCurve: PushoverPoint[] = [
    { stepLabel: '0', disp_mm: 0, baseShearNonlinear_kN: 0, baseShearLinear_kN: 0 },
  ];

  const unitV = 10; // kN unit probe per event step

  for (let step = 1; step <= 4; step++) {
    const usePDelta = pCol > 1e-3 ? 'p_delta' : 'first_order';
    const model: FrameModel = {
      id: `pushover_step_${step}`,
      titleFa: 'گام پوش‌آور',
      titleEn: 'Pushover Event Step',
      descFa: 'مدل گام‌به‌گام',
      descEn: 'Event step model',
      analysisMode: usePDelta,
      nodes: [
        { id: 'n1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'n2', label: 'B', x: 0, y: H, support: 'free', fx_kN: unitV, fy_kN: -pCol, mz_kNm: 0 },
        { id: 'n3', label: 'C', x: L, y: H, support: 'free', fx_kN: 0, fy_kN: -pCol, mz_kNm: 0 },
        { id: 'n4', label: 'D', x: L, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      ],
      members: [
        {
          id: 'm1', label: 'Col L', startId: 'n1', endId: 'n2', kind: 'frame',
          releaseStart: slots[0].released, releaseEnd: slots[1].released,
          E_GPa, A_cm2: 45, I_cm4: Ic, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
        {
          id: 'm2', label: 'Beam', startId: 'n2', endId: 'n3', kind: 'frame',
          releaseStart: slots[2].released, releaseEnd: slots[3].released,
          E_GPa, A_cm2: 53.8, I_cm4: Ib, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
        {
          id: 'm3', label: 'Col R', startId: 'n4', endId: 'n3', kind: 'frame',
          releaseStart: slots[4].released, releaseEnd: slots[5].released,
          E_GPa, A_cm2: 45, I_cm4: Ic, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5,
        },
      ],
    };

    const probe = solveFrame2D(model);
    if (!probe.ok) {
      // Mechanism / P-Delta global collapse reached!
      if (hingeSequence.length > 0) {
        hingeSequence[hingeSequence.length - 1].mechanismFormed = true;
      }
      break;
    }

    const dUnit_mm = Math.abs(probe.nodeResults.n2?.ux_mm ?? 0);
    if (dUnit_mm <= 1e-6) break;
    const kStep_kNmm = unitV / dUnit_mm;
    if (step === 1) k0_kNmm = kStep_kNmm;

    // Also include slight hardening floor alpha * k0 on tangent if desired after step 1
    const kTangent = step === 1 ? kStep_kNmm : kStep_kNmm + alpha * k0_kNmm * 0.25;

    // Extract end moment per unit V for each active un-hinged slot
    let minLambda = Infinity;
    let winningSlot: HingeSlot | null = null;
    const mRatePerUnitV: Record<string, number> = {};

    for (const sl of slots) {
      if (sl.released) continue;
      // Avoid releasing both member ends at the same joint if one already hinged at that joint
      const bJointReleased = sl.key === 'topL_col' ? slots[2].released : sl.key === 'beamL' ? slots[1].released : false;
      const cJointReleased = sl.key === 'topR_col' ? slots[3].released : sl.key === 'beamR' ? slots[5].released : false;
      if (bJointReleased || cJointReleased) continue;

      const mr = probe.memberResults[sl.memberIdx];
      const st = mr.stations;
      const mVal = sl.end === 'start' ? st[0].M_kNm : st[st.length - 1].M_kNm;
      const mRate = mVal / unitV;
      mRatePerUnitV[sl.key] = mRate;
      const magRate = Math.abs(mRate);
      if (magRate < 1e-5) continue;

      const remainingM = Math.max(0, sl.mp - Math.abs(sl.cumMoment_kNm));
      const dVNeeded = remainingM / magRate;
      if (dVNeeded < minLambda) {
        minLambda = dVNeeded;
        winningSlot = sl;
      }
    }

    if (!winningSlot || !Number.isFinite(minLambda)) break;

    const dV = minLambda;
    const dU_mm = dV / Math.max(1e-6, kTangent);
    cumV += dV;
    cumDisp_mm += dU_mm;

    for (const sl of slots) {
      if (!sl.released && mRatePerUnitV[sl.key] !== undefined) {
        sl.cumMoment_kNm += Math.abs(mRatePerUnitV[sl.key]) * dV;
      }
    }
    winningSlot.released = true;

    const releasedCount = slots.filter((s) => s.released).length;
    const mechanism = releasedCount >= 4;

    hingeSequence.push({
      stepNum: step,
      locationId: winningSlot.key,
      locationFa: winningSlot.locFa,
      locationEn: winningSlot.locEn,
      xNorm: winningSlot.xNorm,
      yNorm: winningSlot.yNorm,
      baseShear_kN: cumV,
      displacement_mm: cumDisp_mm,
      tangentStiffness_kNmm: kTangent,
      mechanismFormed: mechanism,
    });

    capacityCurve.push({
      stepLabel: `H${step}`,
      disp_mm: cumDisp_mm,
      baseShearNonlinear_kN: cumV,
      baseShearLinear_kN: k0_kNmm * cumDisp_mm,
    });

    if (mechanism) break;
  }

  const firstYieldForce_kN = hingeSequence[0]?.baseShear_kN ?? cumV;
  const firstYieldDisp_mm = hingeSequence[0]?.displacement_mm ?? cumDisp_mm;
  const collapseForce_kN = cumV;

  // Post-mechanism plastic plateau with optional P-Delta softening (-P*d/H) + hardening
  const dUlt_mm = Math.max(firstYieldDisp_mm * 2.5, cumDisp_mm * 2.0);
  const kPost_kNmm = alpha * k0_kNmm - (2 * pCol) / (H * 1000);
  const vUlt = Math.max(0.1 * collapseForce_kN, collapseForce_kN + kPost_kNmm * (dUlt_mm - cumDisp_mm));

  capacityCurve.push({
    stepLabel: 'Ult',
    disp_mm: dUlt_mm,
    baseShearNonlinear_kN: vUlt,
    baseShearLinear_kN: k0_kNmm * dUlt_mm,
  });

  return {
    systemMode: 'portal_frame',
    initialStiffnessK0_kNmm: k0_kNmm,
    firstYieldForce_kN,
    firstYieldDisp_mm,
    collapseForce_kN,
    ultimateDisp_mm: dUlt_mm,
    overstrengthOmega: collapseForce_kN / Math.max(1e-6, firstYieldForce_kN),
    ductilityMu: dUlt_mm / Math.max(1e-6, firstYieldDisp_mm),
    hingeSequence,
    capacityCurve,
    newtonTrace: solveNewtonRaphsonTrace(k0_kNmm, collapseForce_kN * 0.85, 0.012),
  };
}
