/**
 * Pure Computational Solver & Step-by-Step Inspector for Matrix Structural Analysis (Phase 7 / Group F: Topics 53–68)
 * Decoupled from React UI and cross-verified directly against solveFrame2D in frame2d_engine.ts.
 */

import { solveFrame2D, type FrameModel } from './frame2d_engine';

export type MatrixElementKind = 'truss_2d' | 'frame_2d';
export type MatrixAssemblyPreset = 'truss_2bar_spring' | 'frame_beam_portal';

export interface ElementTransformResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  kind: MatrixElementKind;
  length_m: number;
  angleDeg: number;
  cosTheta: number;
  sinTheta: number;
  eaOverL_kNm: number;
  ei_kNm2: number;
  dofLabelsLocal: string[];
  dofLabelsGlobal: string[];
  kLocal: number[][];
  T: number[][];
  kGlobal: number[][];
  symmetryResidual: number;
  translationalRowSumResidual: number;
}

export interface AssembledMemberRecord {
  id: string;
  labelFa: string;
  labelEn: string;
  startNodeLabel: string;
  endNodeLabel: string;
  length_m: number;
  angleDeg: number;
  dofIndicesGlobal: number[];
  dofNamesGlobal: string[];
  kLocal: number[][];
  T: number[][];
  kGlobal: number[][];
  fEqGlobal: number[];
  localEndForces: number[]; // {q'} = [k'][T]{d} + {f'_FEM}
  axialForce_kN: number;
}

export interface MatrixAssemblySolveResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  preset: MatrixAssemblyPreset;
  dofLabels: string[];
  isRestrained: boolean[];
  freeDofIndices: number[];
  restrainedDofIndices: number[];
  springContribDiag: number[];
  globalK: number[][];
  reducedKff: number[][];
  reducedFf: number[];
  displacementsGlobal: number[]; // m and rad
  reactionsGlobal: number[]; // kN and kN.m
  members: AssembledMemberRecord[];
  symmetryResidual: number;
  energyU_kJ: number;
  externalWorkWe_kJ: number;
  energyAuditDiff_kJ: number;
  eqResidualFx_kN: number;
  eqResidualFy_kN: number;
  eqResidualMz_kNm: number;
  conditionNumberEst: number;
  frame2dMaxDispDiff_mm: number;
  nodeCoords: { id: string; label: string; x: number; y: number; support: string }[];
}

export interface ConditioningPoint {
  logContrast: number;
  kappa: number;
  logKappa: number;
  digitsLost: number;
}

export interface NumericalConditioningResult {
  valid: boolean;
  contrastRatio: number;
  logContrast: number;
  kSoft_kNm: number;
  kStiff_kNm: number;
  k22Matrix: [[number, number], [number, number]];
  ldltD1: number;
  ldltD2: number;
  lambdaMax: number;
  lambdaMin: number;
  kappaSpring: number;
  digitsLostSpring: number;
  trussAngleDeg: number;
  trussKappa: number;
  trussDeterminantFactor: number;
  isNearMechanism: boolean;
  sweep: ConditioningPoint[];
}

function zeroMat(n: number): number[][] {
  return Array.from({ length: n }, () => Array(n).fill(0));
}

function matMul(A: number[][], B: number[][]): number[][] {
  const r = A.length;
  const kLen = B.length;
  const c = B[0].length;
  const out = Array.from({ length: r }, () => Array(c).fill(0));
  for (let i = 0; i < r; i++) {
    for (let k = 0; k < kLen; k++) {
      const aik = A[i][k];
      if (aik === 0) continue;
      for (let j = 0; j < c; j++) {
        out[i][j] += aik * B[k][j];
      }
    }
  }
  return out;
}

function transpose(A: number[][]): number[][] {
  const r = A.length;
  const c = A[0].length;
  const out = Array.from({ length: c }, () => Array(r).fill(0));
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      out[j][i] = A[i][j];
    }
  }
  return out;
}

function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((acc, val, i) => acc + val * v[i], 0));
}

function solveLinearGauss(AIn: number[][], bIn: number[]): number[] | null {
  const n = bIn.length;
  if (n === 0) return [];
  const A = AIn.map((r, i) => [...r, bIn[i]]);
  let maxD = 0;
  for (let i = 0; i < n; i++) maxD = Math.max(maxD, Math.abs(A[i][i]));
  if (maxD < 1e-12) return null;

  for (let col = 0; col < n; col++) {
    let pRow = col;
    let pVal = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(A[r][col]) > pVal) {
        pVal = Math.abs(A[r][col]);
        pRow = r;
      }
    }
    if (pVal <= maxD * 1e-13 || !Number.isFinite(pVal)) return null;
    if (pRow !== col) {
      const tmp = A[col];
      A[col] = A[pRow];
      A[pRow] = tmp;
    }
    const piv = A[col][col];
    for (let r = col + 1; r < n; r++) {
      const fac = A[r][col] / piv;
      for (let j = col; j <= n; j++) {
        A[r][j] -= fac * A[col][j];
      }
    }
  }

  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = A[i][n];
    for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j];
    x[i] = s / A[i][i];
    if (!Number.isFinite(x[i])) return null;
  }
  return x;
}

function estimateSymmetricConditionNumber(K: number[][]): number {
  const n = K.length;
  if (n === 0) return 1;
  if (n === 1) return 1;
  // Power iteration for lambda_max and inverse iteration for lambda_min
  let v = Array(n).fill(1 / Math.sqrt(n));
  let lMax = 1;
  for (let it = 0; it < 30; it++) {
    const w = matVec(K, v);
    const norm = Math.hypot(...w) || 1;
    lMax = w.reduce((acc, wi, i) => acc + wi * v[i], 0);
    v = w.map((wi) => wi / norm);
  }
  let vMin = Array(n).fill(1 / Math.sqrt(n));
  let lMin = lMax;
  for (let it = 0; it < 20; it++) {
    const sol = solveLinearGauss(K, vMin);
    if (!sol) return 1e16;
    const norm = Math.hypot(...sol) || 1;
    const next = sol.map((x) => x / norm);
    const ray = matVec(K, next).reduce((acc, wi, i) => acc + wi * next[i], 0);
    lMin = Math.max(1e-16, Math.abs(ray));
    vMin = next;
  }
  return Math.max(1, Math.abs(lMax) / lMin);
}

// ============================================================================
// 1. ELEMENT STIFFNESS & COORDINATE TRANSFORMATION INSPECTOR
// ============================================================================

export function inspectElementStiffnessTransform(
  kind: MatrixElementKind,
  lengthRaw_m: number,
  angleDegRaw: number,
  E_GPaRaw: number,
  A_cm2Raw: number,
  I_cm4Raw: number
): ElementTransformResult {
  if (
    !Number.isFinite(lengthRaw_m) ||
    !Number.isFinite(angleDegRaw) ||
    !Number.isFinite(E_GPaRaw) ||
    !Number.isFinite(A_cm2Raw) ||
    !Number.isFinite(I_cm4Raw) ||
    lengthRaw_m <= 0.2 ||
    E_GPaRaw <= 0 ||
    A_cm2Raw <= 0 ||
    I_cm4Raw <= 0
  ) {
    return {
      valid: false,
      errorFa: 'طول عضو باید بزرگ‌تر از ۰.۲ متر و مقادیر E، A و I مثبت و معتبر باشند.',
      errorEn: 'Length must exceed 0.2 m and E, A, I must all be positive finite numbers.',
      kind,
      length_m: 4,
      angleDeg: 36.87,
      cosTheta: 0.8,
      sinTheta: 0.6,
      eaOverL_kNm: 0,
      ei_kNm2: 0,
      dofLabelsLocal: [],
      dofLabelsGlobal: [],
      kLocal: [],
      T: [],
      kGlobal: [],
      symmetryResidual: 0,
      translationalRowSumResidual: 0,
    };
  }

  const L = Math.max(0.5, Math.min(20, lengthRaw_m));
  const angleDeg = Math.max(-180, Math.min(180, angleDegRaw));
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);

  const E_kNm2 = E_GPaRaw * 1e6;
  const A_m2 = A_cm2Raw * 1e-4;
  const I_m4 = I_cm4Raw * 1e-8;
  const EA = E_kNm2 * A_m2;
  const EI = E_kNm2 * I_m4;
  const eaL = EA / L;

  if (kind === 'truss_2d') {
    const kLocal = [
      [eaL, 0, -eaL, 0],
      [0, 0, 0, 0],
      [-eaL, 0, eaL, 0],
      [0, 0, 0, 0],
    ];
    const T = [
      [c, s, 0, 0],
      [-s, c, 0, 0],
      [0, 0, c, s],
      [0, 0, -s, c],
    ];
    const Tt = transpose(T);
    const kGlobal = matMul(matMul(Tt, kLocal), T);

    let symRes = 0;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        symRes = Math.max(symRes, Math.abs(kGlobal[i][j] - kGlobal[j][i]));
      }
    }
    const rowSum0 = Math.abs(kGlobal[0][0] + kGlobal[0][2]);
    const rowSum1 = Math.abs(kGlobal[1][1] + kGlobal[1][3]);

    return {
      valid: true,
      kind,
      length_m: L,
      angleDeg,
      cosTheta: c,
      sinTheta: s,
      eaOverL_kNm: eaL,
      ei_kNm2: EI,
      dofLabelsLocal: ["u₁'", "v₁'", "u₂'", "v₂'"],
      dofLabelsGlobal: ['u₁X', 'u₁Y', 'u₂X', 'u₂Y'],
      kLocal,
      T,
      kGlobal,
      symmetryResidual: symRes,
      translationalRowSumResidual: Math.max(rowSum0, rowSum1),
    };
  }

  const L2 = L * L;
  const L3 = L2 * L;
  const k12 = (12 * EI) / L3;
  const k6 = (6 * EI) / L2;
  const k4 = (4 * EI) / L;
  const k2 = (2 * EI) / L;

  const kLocal = [
    [eaL, 0, 0, -eaL, 0, 0],
    [0, k12, k6, 0, -k12, k6],
    [0, k6, k4, 0, -k6, k2],
    [-eaL, 0, 0, eaL, 0, 0],
    [0, -k12, -k6, 0, k12, -k6],
    [0, k6, k2, 0, -k6, k4],
  ];
  const T = [
    [c, s, 0, 0, 0, 0],
    [-s, c, 0, 0, 0, 0],
    [0, 0, 1, 0, 0, 0],
    [0, 0, 0, c, s, 0],
    [0, 0, 0, -s, c, 0],
    [0, 0, 0, 0, 0, 1],
  ];
  const Tt = transpose(T);
  const kGlobal = matMul(matMul(Tt, kLocal), T);

  let symRes = 0;
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      symRes = Math.max(symRes, Math.abs(kGlobal[i][j] - kGlobal[j][i]));
    }
  }
  const rowSumX = Math.abs(kGlobal[0][0] + kGlobal[0][3]);
  const rowSumY = Math.abs(kGlobal[1][1] + kGlobal[1][4]);

  return {
    valid: true,
    kind,
    length_m: L,
    angleDeg,
    cosTheta: c,
    sinTheta: s,
    eaOverL_kNm: eaL,
    ei_kNm2: EI,
    dofLabelsLocal: ["u₁'", "v₁'", 'θ₁', "u₂'", "v₂'", 'θ₂'],
    dofLabelsGlobal: ['u₁X', 'u₁Y', 'θ₁', 'u₂X', 'u₂Y', 'θ₂'],
    kLocal,
    T,
    kGlobal,
    symmetryResidual: symRes,
    translationalRowSumResidual: Math.max(rowSumX, rowSumY),
  };
}

// ============================================================================
// 2. STEP-BY-STEP GLOBAL [K] ASSEMBLY & PARTITIONED SOLVER (+ FRAME2D CHECK)
// ============================================================================

export function solveMatrixAssemblyLab(
  preset: MatrixAssemblyPreset,
  kRatioMember2Raw: number,
  angle2DegRaw: number,
  loadPxRaw_kN: number,
  loadPyRaw_kN: number,
  springKRaw_kNm: number,
  beamUdlWRaw_kNm: number
): MatrixAssemblySolveResult {
  if (
    !Number.isFinite(kRatioMember2Raw) ||
    !Number.isFinite(angle2DegRaw) ||
    !Number.isFinite(loadPxRaw_kN) ||
    !Number.isFinite(loadPyRaw_kN) ||
    !Number.isFinite(springKRaw_kNm) ||
    !Number.isFinite(beamUdlWRaw_kNm) ||
    kRatioMember2Raw <= 0.05 ||
    springKRaw_kNm < 0 ||
    Math.abs(angle2DegRaw) < 2
  ) {
    return {
      valid: false,
      errorFa: 'نسبت سختی عضو ۲ باید بزرگ‌تر از ۰.۰۵، سختی فنر غیرمنفی و زاویه خرپا غیرصفر (پایدار) باشد.',
      errorEn: 'Stiffness ratio must exceed 0.05, spring stiffness ≥ 0, and truss angle non-zero for stability.',
      preset,
      dofLabels: [],
      isRestrained: [],
      freeDofIndices: [],
      restrainedDofIndices: [],
      springContribDiag: [],
      globalK: [],
      reducedKff: [],
      reducedFf: [],
      displacementsGlobal: [],
      reactionsGlobal: [],
      members: [],
      symmetryResidual: 0,
      energyU_kJ: 0,
      externalWorkWe_kJ: 0,
      energyAuditDiff_kJ: 0,
      eqResidualFx_kN: 0,
      eqResidualFy_kN: 0,
      eqResidualMz_kNm: 0,
      conditionNumberEst: 1,
      frame2dMaxDispDiff_mm: 0,
      nodeCoords: [],
    };
  }

  const kRatio2 = Math.max(0.25, Math.min(4.0, kRatioMember2Raw));
  const ang2 = Math.max(10, Math.min(75, angle2DegRaw));
  const Px = Math.max(-150, Math.min(150, loadPxRaw_kN));
  const Py = Math.max(-200, Math.min(200, loadPyRaw_kN));
  const ks = Math.max(0, Math.min(100000, springKRaw_kNm));
  const wUdl = Math.max(0, Math.min(60, beamUdlWRaw_kNm));

  if (preset === 'truss_2bar_spring') {
    // Node A(0, 0) Pin, Node B(0, H) Pin, Node C(L, 0) Free + vertical spring ky = ks
    const L1 = 4.0;
    const rad2 = (ang2 * Math.PI) / 180;
    const H = L1 * Math.tan(rad2);
    const L2 = Math.hypot(L1, H);
    const E_GPa = 200;
    const A1_cm2 = 20; // EA1 = 400,000 kN -> k1 = 100,000 kN/m
    const A2_cm2 = A1_cm2 * kRatio2;

    const dofLabels = ['uAx', 'uAy', 'uBx', 'uBy', 'uCx', 'uCy'];
    const isRestrained = [true, true, true, true, false, false];
    const freeDofIndices = [4, 5];
    const restrainedDofIndices = [0, 1, 2, 3];

    const m1 = inspectElementStiffnessTransform('truss_2d', L1, 0, E_GPa, A1_cm2, 1000);
    // Member 2 goes from B(0, H) to C(L1, 0): angle is -ang2
    const m2 = inspectElementStiffnessTransform('truss_2d', L2, -ang2, E_GPa, A2_cm2, 1000);

    const map1 = [0, 1, 4, 5];
    const map2 = [2, 3, 4, 5];

    const globalK = zeroMat(6);
    for (const [kG, dofMap] of [
      [m1.kGlobal, map1],
      [m2.kGlobal, map2],
    ] as [number[][], number[]][]) {
      for (let i = 0; i < 4; i++) {
        for (let j = 0; j < 4; j++) {
          globalK[dofMap[i]][dofMap[j]] += kG[i][j];
        }
      }
    }

    const springContribDiag = [0, 0, 0, 0, 0, ks];
    globalK[5][5] += ks;

    const Fnodal = [0, 0, 0, 0, Px, Py];
    const reducedKff = freeDofIndices.map((r) => freeDofIndices.map((c) => globalK[r][c]));
    const reducedFf = freeDofIndices.map((r) => Fnodal[r]);
    const df = solveLinearGauss(reducedKff, reducedFf);
    if (!df) {
      return {
        valid: false,
        errorFa: 'ماتریس سختی کاهش‌یافته [K_ff] تکین است.',
        errorEn: 'Reduced stiffness matrix [K_ff] is singular.',
        preset,
        dofLabels,
        isRestrained,
        freeDofIndices,
        restrainedDofIndices,
        springContribDiag,
        globalK,
        reducedKff,
        reducedFf,
        displacementsGlobal: [],
        reactionsGlobal: [],
        members: [],
        symmetryResidual: 0,
        energyU_kJ: 0,
        externalWorkWe_kJ: 0,
        energyAuditDiff_kJ: 0,
        eqResidualFx_kN: 0,
        eqResidualFy_kN: 0,
        eqResidualMz_kNm: 0,
        conditionNumberEst: 1e16,
        frame2dMaxDispDiff_mm: 0,
        nodeCoords: [],
      };
    }

    const dGlobal = [0, 0, 0, 0, df[0], df[1]];
    const totalRes = matVec(globalK, dGlobal);
    const reactionsGlobal = totalRes.map((val, idx) => (isRestrained[idx] ? val - Fnodal[idx] : 0));

    // Recover member local axial forces: q' = kLocal * T * d_e
    const buildTrussRec = (
      id: string,
      labelFa: string,
      labelEn: string,
      startNodeLabel: string,
      endNodeLabel: string,
      el: ElementTransformResult,
      dofMap: number[]
    ): AssembledMemberRecord => {
      const de = dofMap.map((idx) => dGlobal[idx]);
      const dLocal = matVec(el.T, de);
      const qLocal = matVec(el.kLocal, dLocal);
      return {
        id,
        labelFa,
        labelEn,
        startNodeLabel,
        endNodeLabel,
        length_m: el.length_m,
        angleDeg: el.angleDeg,
        dofIndicesGlobal: dofMap,
        dofNamesGlobal: dofMap.map((idx) => dofLabels[idx]),
        kLocal: el.kLocal,
        T: el.T,
        kGlobal: el.kGlobal,
        fEqGlobal: [0, 0, 0, 0],
        localEndForces: qLocal,
        axialForce_kN: qLocal[2], // tension + at end node
      };
    };

    const rec1 = buildTrussRec('M1', 'عضو افقی ۱ (A–C)', 'Member 1 Horizontal (A–C)', 'A', 'C', m1, map1);
    const rec2 = buildTrussRec('M2', 'عضو مایل ۲ (B–C)', 'Member 2 Inclined (B–C)', 'B', 'C', m2, map2);

    // Cross-verify against production solveFrame2D!
    const f2Model: FrameModel = {
      id: 'phase7_truss_check',
      titleFa: 'کنترل',
      titleEn: 'Check',
      descFa: '',
      descEn: '',
      nodes: [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        { id: 'B', label: 'B', x: 0, y: H, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
        {
          id: 'C',
          label: 'C',
          x: L1,
          y: 0,
          support: ks > 0 ? 'spring' : 'free',
          springKy_kNm: ks,
          fx_kN: Px,
          fy_kN: Py,
          mz_kNm: 0,
        },
      ],
      members: [
        {
          id: 'M1',
          label: 'M1',
          startId: 'A',
          endId: 'C',
          kind: 'truss',
          releaseStart: true,
          releaseEnd: true,
          E_GPa,
          A_cm2: A1_cm2,
          I_cm4: 1000,
          wGrav_kNm: 0,
          pGrav_kN: 0,
          pRatio: 0.5,
        },
        {
          id: 'M2',
          label: 'M2',
          startId: 'B',
          endId: 'C',
          kind: 'truss',
          releaseStart: true,
          releaseEnd: true,
          E_GPa,
          A_cm2: A2_cm2,
          I_cm4: 1000,
          wGrav_kNm: 0,
          pGrav_kN: 0,
          pRatio: 0.5,
        },
      ],
    };
    const f2Res = solveFrame2D(f2Model);
    const diffX = f2Res.ok ? Math.abs(f2Res.nodeResults.C.ux_mm - dGlobal[4] * 1000) : 999;
    const diffY = f2Res.ok ? Math.abs(f2Res.nodeResults.C.uy_mm - dGlobal[5] * 1000) : 999;

    const springReactionY = -ks * dGlobal[5];
    const eqResidualFx = reactionsGlobal[0] + reactionsGlobal[2] + Px;
    const eqResidualFy = reactionsGlobal[1] + reactionsGlobal[3] + springReactionY + Py;
    const eqResidualMz = reactionsGlobal[3] * 0 + (springReactionY + Py) * L1 - reactionsGlobal[2] * H;

    const energyU = 0.5 * dGlobal.reduce((acc, d, i) => acc + d * totalRes[i], 0);
    const extWork = 0.5 * (Px * dGlobal[4] + Py * dGlobal[5]);

    let symRes = 0;
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) symRes = Math.max(symRes, Math.abs(globalK[i][j] - globalK[j][i]));
    }

    return {
      valid: true,
      preset,
      dofLabels,
      isRestrained,
      freeDofIndices,
      restrainedDofIndices,
      springContribDiag,
      globalK,
      reducedKff,
      reducedFf,
      displacementsGlobal: dGlobal,
      reactionsGlobal,
      members: [rec1, rec2],
      symmetryResidual: symRes,
      energyU_kJ: energyU,
      externalWorkWe_kJ: extWork,
      energyAuditDiff_kJ: Math.abs(energyU - extWork),
      eqResidualFx_kN: eqResidualFx,
      eqResidualFy_kN: eqResidualFy,
      eqResidualMz_kNm: eqResidualMz,
      conditionNumberEst: estimateSymmetricConditionNumber(reducedKff),
      frame2dMaxDispDiff_mm: Math.max(diffX, diffY),
      nodeCoords: [
        { id: 'A', label: 'A', x: 0, y: 0, support: 'pin' },
        { id: 'B', label: 'B', x: 0, y: H, support: 'pin' },
        { id: 'C', label: 'C', x: L1, y: 0, support: ks > 0 ? 'spring' : 'free' },
      ],
    };
  }

  // Preset 2: 'frame_beam_portal' — Continuous 2-span Beam (1 Fixed -> 2 Elastic Spring / Load -> 3 Pin)
  const L1 = 4.0;
  const L2 = 3.0;
  const E_GPa = 200;
  const A_cm2 = 40;
  const I1_cm4 = 6000; // EI1 = 12000 kN.m^2
  const I2_cm4 = I1_cm4 * kRatio2;

  const dofLabels = ['u₁x', 'u₁y', 'θ₁', 'u₂x', 'u₂y', 'θ₂', 'u₃x', 'u₃y', 'θ₃'];
  const isRestrained = [true, true, true, false, false, false, true, true, false];
  const freeDofIndices = [3, 4, 5, 8]; // u2x, u2y, theta2, theta3
  const restrainedDofIndices = [0, 1, 2, 6, 7];

  const el1 = inspectElementStiffnessTransform('frame_2d', L1, 0, E_GPa, A_cm2, I1_cm4);
  const el2 = inspectElementStiffnessTransform('frame_2d', L2, 0, E_GPa, A_cm2, I2_cm4);

  const map1 = [0, 1, 2, 3, 4, 5];
  const map2 = [3, 4, 5, 6, 7, 8];

  const globalK = zeroMat(9);
  for (const [kG, dofMap] of [
    [el1.kGlobal, map1],
    [el2.kGlobal, map2],
  ] as [number[][], number[]][]) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        globalK[dofMap[i]][dofMap[j]] += kG[i][j];
      }
    }
  }

  const springContribDiag = [0, 0, 0, 0, ks, 0, 0, 0, 0];
  globalK[4][4] += ks;

  // Fixed-End Forces for downward UDL wUdl on Member 1 (1--2): [0, wL/2, +wL^2/12, 0, wL/2, -wL^2/12]
  const fEq1 = [0, 0.5 * wUdl * L1, (wUdl * L1 * L1) / 12, 0, 0.5 * wUdl * L1, -(wUdl * L1 * L1) / 12];
  const fEq2 = [0, 0, 0, 0, 0, 0];

  const fEqGlobalSum = Array(9).fill(0);
  map1.forEach((gIdx, lIdx) => {
    fEqGlobalSum[gIdx] += fEq1[lIdx];
  });

  // Direct nodal loads at node 2 (Px, -Py downward? Let Py input be positive upward like global Fy, or direct global Fy = Py)
  const Fdirect = [0, 0, 0, Px, Py, 0, 0, 0, 0];
  const Frhs = Fdirect.map((val, i) => val - fEqGlobalSum[i]);

  const reducedKff = freeDofIndices.map((r) => freeDofIndices.map((c) => globalK[r][c]));
  const reducedFf = freeDofIndices.map((r) => Frhs[r]);
  const df = solveLinearGauss(reducedKff, reducedFf);
  if (!df) {
    return {
      valid: false,
      errorFa: 'ماتریس سختی کاهش‌یافته قاب تکین است.',
      errorEn: 'Reduced frame stiffness matrix is singular.',
      preset,
      dofLabels,
      isRestrained,
      freeDofIndices,
      restrainedDofIndices,
      springContribDiag,
      globalK,
      reducedKff,
      reducedFf,
      displacementsGlobal: [],
      reactionsGlobal: [],
      members: [],
      symmetryResidual: 0,
      energyU_kJ: 0,
      externalWorkWe_kJ: 0,
      energyAuditDiff_kJ: 0,
      eqResidualFx_kN: 0,
      eqResidualFy_kN: 0,
      eqResidualMz_kNm: 0,
      conditionNumberEst: 1e16,
      frame2dMaxDispDiff_mm: 0,
      nodeCoords: [],
    };
  }

  const dGlobal = [0, 0, 0, df[0], df[1], df[2], 0, 0, df[3]];
  const kdVec = matVec(globalK, dGlobal);
  const reactionsGlobal = kdVec.map((val, i) => (isRestrained[i] ? val + fEqGlobalSum[i] - Fdirect[i] : 0));

  const rec1: AssembledMemberRecord = (() => {
    const de = map1.map((idx) => dGlobal[idx]);
    const q = matVec(el1.kLocal, matVec(el1.T, de)).map((v, i) => v + fEq1[i]);
    return {
      id: 'E1',
      labelFa: 'المان تیر ۱–۲ (با بار گسترده w)',
      labelEn: 'Beam Element 1–2 (UDL w)',
      startNodeLabel: '1',
      endNodeLabel: '2',
      length_m: L1,
      angleDeg: 0,
      dofIndicesGlobal: map1,
      dofNamesGlobal: map1.map((idx) => dofLabels[idx]),
      kLocal: el1.kLocal,
      T: el1.T,
      kGlobal: el1.kGlobal,
      fEqGlobal: fEq1,
      localEndForces: q,
      axialForce_kN: q[3],
    };
  })();

  const rec2: AssembledMemberRecord = (() => {
    const de = map2.map((idx) => dGlobal[idx]);
    const q = matVec(el2.kLocal, matVec(el2.T, de));
    return {
      id: 'E2',
      labelFa: 'المان تیر ۲–۳ (ضریب سختی I₂/I₁)',
      labelEn: 'Beam Element 2–3 (Stiffness Ratio)',
      startNodeLabel: '2',
      endNodeLabel: '3',
      length_m: L2,
      angleDeg: 0,
      dofIndicesGlobal: map2,
      dofNamesGlobal: map2.map((idx) => dofLabels[idx]),
      kLocal: el2.kLocal,
      T: el2.T,
      kGlobal: el2.kGlobal,
      fEqGlobal: fEq2,
      localEndForces: q,
      axialForce_kN: q[3],
    };
  })();

  // Cross-verify against solveFrame2D
  const f2Model: FrameModel = {
    id: 'phase7_beam_check',
    titleFa: 'کنترل',
    titleEn: 'Check',
    descFa: '',
    descEn: '',
    nodes: [
      { id: '1', label: '1', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      {
        id: '2',
        label: '2',
        x: L1,
        y: 0,
        support: ks > 0 ? 'spring' : 'free',
        springKy_kNm: ks,
        fx_kN: Px,
        fy_kN: Py,
        mz_kNm: 0,
      },
      { id: '3', label: '3', x: L1 + L2, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      {
        id: 'E1',
        label: 'E1',
        startId: '1',
        endId: '2',
        kind: 'frame',
        releaseStart: false,
        releaseEnd: false,
        E_GPa,
        A_cm2,
        I_cm4: I1_cm4,
        wGrav_kNm: wUdl,
        pGrav_kN: 0,
        pRatio: 0.5,
      },
      {
        id: 'E2',
        label: 'E2',
        startId: '2',
        endId: '3',
        kind: 'frame',
        releaseStart: false,
        releaseEnd: false,
        E_GPa,
        A_cm2,
        I_cm4: I2_cm4,
        wGrav_kNm: 0,
        pGrav_kN: 0,
        pRatio: 0.5,
      },
    ],
  };
  const f2Res = solveFrame2D(f2Model);
  const diff2Y = f2Res.ok ? Math.abs(f2Res.nodeResults['2'].uy_mm - dGlobal[4] * 1000) : 999;
  const diff2X = f2Res.ok ? Math.abs(f2Res.nodeResults['2'].ux_mm - dGlobal[3] * 1000) : 999;

  const springReactionY = -ks * dGlobal[4];
  const eqResidualFx = reactionsGlobal[0] + reactionsGlobal[6] + Px;
  const eqResidualFy = reactionsGlobal[1] + springReactionY + reactionsGlobal[7] + Py - wUdl * L1;
  const eqResidualMz =
    reactionsGlobal[2] +
    (springReactionY + Py) * L1 +
    reactionsGlobal[7] * (L1 + L2) -
    wUdl * L1 * (L1 * 0.5);

  const energyU = 0.5 * dGlobal.reduce((acc, d, i) => acc + d * kdVec[i], 0);
  const extWorkEquiv = 0.5 * dGlobal.reduce((acc, d, i) => acc + d * Frhs[i], 0);

  let symRes = 0;
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) symRes = Math.max(symRes, Math.abs(globalK[i][j] - globalK[j][i]));
  }

  return {
    valid: true,
    preset,
    dofLabels,
    isRestrained,
    freeDofIndices,
    restrainedDofIndices,
    springContribDiag,
    globalK,
    reducedKff,
    reducedFf,
    displacementsGlobal: dGlobal,
    reactionsGlobal,
    members: [rec1, rec2],
    symmetryResidual: symRes,
    energyU_kJ: energyU,
    externalWorkWe_kJ: extWorkEquiv,
    energyAuditDiff_kJ: Math.abs(energyU - extWorkEquiv),
    eqResidualFx_kN: eqResidualFx,
    eqResidualFy_kN: eqResidualFy,
    eqResidualMz_kNm: eqResidualMz,
    conditionNumberEst: estimateSymmetricConditionNumber(reducedKff),
    frame2dMaxDispDiff_mm: Math.max(diff2X, diff2Y),
    nodeCoords: [
      { id: '1', label: '1', x: 0, y: 0, support: 'fixed' },
      { id: '2', label: '2', x: L1, y: 0, support: ks > 0 ? 'spring' : 'free' },
      { id: '3', label: '3', x: L1 + L2, y: 0, support: 'pin' },
    ],
  };
}

// ============================================================================
// 3. NUMERICAL CONDITIONING, CHOLESKY LDL^T & ILL-CONDITIONED DIAGNOSTICS
// ============================================================================

function computeSpring2x2Stats(kSoft: number, kStiff: number) {
  const k11 = kSoft + kStiff;
  const k12 = -kStiff;
  const k22 = kStiff;
  const tr = k11 + k22;
  const det = k11 * k22 - k12 * k12; // equals kSoft * kStiff!
  const disc = Math.sqrt(Math.max(0, tr * tr - 4 * det));
  const lambdaMax = 0.5 * (tr + disc);
  const lambdaMin = Math.max(1e-16, 0.5 * (tr - disc));
  const kappa = lambdaMax / lambdaMin;
  return { k11, k12, k22, lambdaMax, lambdaMin, kappa };
}

export function analyzeNumericalConditioning(
  contrastLog10Raw: number,
  trussAngleDegRaw: number
): NumericalConditioningResult {
  const logContrast = Math.max(0, Math.min(12, Number.isFinite(contrastLog10Raw) ? contrastLog10Raw : 4));
  const trussAngleDeg = Math.max(0.1, Math.min(75, Number.isFinite(trussAngleDegRaw) ? trussAngleDegRaw : 36.87));

  const kSoft = 100; // kN/m reference flexible element
  const contrastRatio = Math.pow(10, logContrast);
  const kStiff = kSoft * contrastRatio;
  const stats = computeSpring2x2Stats(kSoft, kStiff);

  // Cholesky LDL^T pivots for 2x2 matrix: D1 = K11, L21 = K21 / D1, D2 = K22 - L21^2 * D1
  const ldltD1 = stats.k11;
  const l21 = stats.k12 / ldltD1;
  const ldltD2 = stats.k22 - l21 * l21 * ldltD1;

  // Collinear 2-bar truss check at joint C as angle2 -> 0 (Member 1 at 0 deg, Member 2 at -ang)
  const rad = (trussAngleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  // Sum of two equal unit-axial bars at 0 and -angle:
  const kTruss: [[number, number], [number, number]] = [
    [1 + c * c, -c * s],
    [-c * s, s * s],
  ];
  const trT = kTruss[0][0] + kTruss[1][1];
  const detT = kTruss[0][0] * kTruss[1][1] - kTruss[0][1] * kTruss[1][0];
  const discT = Math.sqrt(Math.max(0, trT * trT - 4 * detT));
  const tMax = 0.5 * (trT + discT);
  const tMin = Math.max(1e-16, 0.5 * (trT - discT));
  const trussKappa = tMax / tMin;

  const sweep: ConditioningPoint[] = [];
  for (let lc = 0; lc <= 12; lc += 0.5) {
    const st = computeSpring2x2Stats(kSoft, kSoft * Math.pow(10, lc));
    const logK = Math.log10(Math.max(1, st.kappa));
    sweep.push({
      logContrast: lc,
      kappa: st.kappa,
      logKappa: logK,
      digitsLost: Math.min(16, logK),
    });
  }

  return {
    valid: true,
    contrastRatio,
    logContrast,
    kSoft_kNm: kSoft,
    kStiff_kNm: kStiff,
    k22Matrix: [
      [stats.k11, stats.k12],
      [stats.k12, stats.k22],
    ],
    ldltD1,
    ldltD2,
    lambdaMax: stats.lambdaMax,
    lambdaMin: stats.lambdaMin,
    kappaSpring: stats.kappa,
    digitsLostSpring: Math.min(16, Math.log10(Math.max(1, stats.kappa))),
    trussAngleDeg,
    trussKappa,
    trussDeterminantFactor: detT,
    isNearMechanism: trussAngleDeg < 4 || detT < 0.005,
    sweep,
  };
}
