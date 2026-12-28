/**
 * 2D Frame & Truss Direct Stiffness Method (DSM) Structural Analysis Engine
 *
 * Units (consistent SI engineering convention):
 *  - Coordinates x, y: meters (m)
 *  - Young's modulus E: GPa -> kN/m^2 (1 GPa = 1e6 kN/m^2)
 *  - Cross-sectional area A: cm^2 -> m^2 (1 cm^2 = 1e-4 m^2)
 *  - Moment of inertia I: cm^4 -> m^4 (1 cm^4 = 1e-8 m^4)
 *  - Section depth h: mm (optional, defaults to 200 mm for stress utilization)
 *  - Yield strength fy: MPa (optional, defaults to 240 MPa)
 *  - Forces Fx, Fy, P, N, V: kN
 *  - Distributed loads w1 -> w2: kN/m (uniform if wEnd_kNm is undefined)
 *  - Moments Mz, M: kN*m
 *  - Displacements ux, uy: mm; rotation theta: mrad
 */

export type SupportType = 'free' | 'pin' | 'roller_y' | 'roller_x' | 'fixed' | 'spring';
export type LoadDirection = 'gravity' | 'global_x' | 'local_n';
export type AnalysisMode = 'first_order' | 'p_delta';

export interface FrameNode {
  id: string;
  label: string;
  x: number; // m
  y: number; // m
  support: SupportType;
  /** Support rotation angle in degrees (CCW from horizontal floor, e.g. 0 = bottom, 90 = right wall, 180 = ceiling) */
  supportAngleDeg?: number;
  /** Optional elastic spring stiffnesses in support's local axes (effective on unrestrained DOFs) */
  springKx_kNm?: number;
  springKy_kNm?: number;
  springKrz_kNmRad?: number;
  /** Optional prescribed support displacements/settlements in global coordinates */
  settleX_mm?: number;
  settleY_mm?: number;
  settleTheta_mrad?: number;
  fx_kN: number; // + right
  fy_kN: number; // + up
  mz_kNm: number; // + CCW
}

export type MemberKind = 'frame' | 'truss';

export interface MemberPointLoad {
  id: string;
  p_kN: number;
  ratio: number; // 0.02..0.98 along member
  dir?: LoadDirection;
}

export interface MemberMomentLoad {
  id: string;
  m0_kNm: number; // +CCW
  ratio: number; // 0.02..0.98 along member
}

export interface MemberDistLoad {
  id: string;
  w1_kNm: number;
  w2_kNm?: number;
  dir?: LoadDirection;
  startRatio?: number; // 0..1 default 0
  endRatio?: number; // 0..1 default 1
}

export interface FrameMember {
  id: string;
  label: string;
  startId: string;
  endId: string;
  kind: MemberKind;
  releaseStart: boolean;
  releaseEnd: boolean;
  E_GPa: number;
  A_cm2: number;
  I_cm4: number;
  /** Primary distributed load at start (kN/m) in wDir direction (default: gravity -Y) */
  wGrav_kNm: number;
  /** Optional distributed load at end (kN/m) for linear/trapezoidal/triangular loads */
  wEnd_kNm?: number;
  /** Direction of distributed load: 'gravity' (-Y), 'global_x' (+X), or 'local_n' (-e_y inward normal) */
  wDir?: LoadDirection;
  /** Primary point load along member (kN) */
  pGrav_kN: number;
  pRatio: number;
  pDir?: LoadDirection;
  /** Optional concentrated moment along member (kN*m, +CCW) at mRatio in (0, 1) */
  m0_kNm?: number;
  mRatio?: number;
  /** Optional combinable multi-load arrays (superimposed cleanly by solver) */
  pointLoads?: MemberPointLoad[];
  momentLoads?: MemberMomentLoad[];
  distLoads?: MemberDistLoad[];
  /** Optional section profile depth h (mm) and homogeneous reference fy (MPa) */
  sectionName?: string;
  h_mm?: number;
  fy_MPa?: number;
  materialClass?: MaterialClass;
  /** Optional thermal loading: alpha (10^-6 / C, default 12), uniform dT (C), top-to-bottom gradient dT_grad (C) */
  alpha_1e6?: number;
  deltaT_C?: number;
  tempGrad_C?: number;
}

export function getMemberPointLoads(m: FrameMember): MemberPointLoad[] {
  if (m.pointLoads !== undefined) {
    return m.pointLoads.filter((l) => Math.abs(l.p_kN) > 1e-6);
  }
  if (Math.abs(m.pGrav_kN) > 1e-6) {
    return [{ id: 'P1', p_kN: m.pGrav_kN, ratio: m.pRatio ?? 0.5, dir: m.pDir }];
  }
  return [];
}

export function getMemberMomentLoads(m: FrameMember): MemberMomentLoad[] {
  if (m.momentLoads !== undefined) {
    return m.momentLoads.filter((l) => Math.abs(l.m0_kNm) > 1e-6);
  }
  if (Math.abs(m.m0_kNm ?? 0) > 1e-6) {
    return [{ id: 'M1', m0_kNm: m.m0_kNm ?? 0, ratio: m.mRatio ?? 0.5 }];
  }
  return [];
}

export function getMemberDistLoads(m: FrameMember): MemberDistLoad[] {
  if (m.distLoads !== undefined) {
    return m.distLoads.filter((l) => Math.abs(l.w1_kNm) > 1e-6 || Math.abs(l.w2_kNm ?? l.w1_kNm) > 1e-6);
  }
  if (Math.abs(m.wGrav_kNm) > 1e-6 || Math.abs(m.wEnd_kNm ?? 0) > 1e-6) {
    return [
      {
        id: 'W1',
        w1_kNm: m.wGrav_kNm,
        w2_kNm: m.wEnd_kNm ?? m.wGrav_kNm,
        dir: m.wDir,
        startRatio: 0,
        endRatio: 1,
      },
    ];
  }
  return [];
}

export function syncMemberLegacyLoadFields(m: FrameMember): FrameMember {
  const pts = m.pointLoads ?? getMemberPointLoads(m);
  const moms = m.momentLoads ?? getMemberMomentLoads(m);
  const dists = m.distLoads ?? getMemberDistLoads(m);
  const firstP = pts[0];
  const firstM = moms[0];
  const firstW = dists[0];
  return {
    ...m,
    pointLoads: pts,
    momentLoads: moms,
    distLoads: dists,
    pGrav_kN: firstP ? firstP.p_kN : 0,
    pRatio: firstP ? firstP.ratio : 0.5,
    pDir: firstP?.dir,
    m0_kNm: firstM ? firstM.m0_kNm : 0,
    mRatio: firstM ? firstM.ratio : 0.5,
    wGrav_kNm: firstW ? firstW.w1_kNm : 0,
    wEnd_kNm: firstW ? (firstW.w2_kNm ?? firstW.w1_kNm) : 0,
    wDir: firstW?.dir,
  };
}

export type MaterialClass = 'homogeneous_isotropic' | 'educational_rc_elastic';

export interface RcSectionSpec {
  fc_MPa: number;
  fyRebar_MPa: number;
  barCount: number;
  barDia_mm: number;
  cover_mm: number;
  effectiveDepth_mm: number;
  width_mm: number;
  height_mm: number;
}

export interface SectionProfilePreset {
  id: string;
  name: string;
  A_cm2: number;
  I_cm4: number;
  h_mm: number;
  E_GPa: number;
  fy_MPa: number;
  materialClass?: MaterialClass;
  rcSpec?: RcSectionSpec;
}

export const SECTION_PROFILES: SectionProfilePreset[] = [
  { id: 'IPE160', name: 'IPE 160 (Steel)', A_cm2: 20.1, I_cm4: 869, h_mm: 160, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'IPE200', name: 'IPE 200 (Steel)', A_cm2: 28.5, I_cm4: 1940, h_mm: 200, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'IPE240', name: 'IPE 240 (Steel)', A_cm2: 39.1, I_cm4: 3890, h_mm: 240, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'IPE300', name: 'IPE 300 (Steel)', A_cm2: 53.8, I_cm4: 8360, h_mm: 300, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'HEB200', name: 'HEB 200 (Column)', A_cm2: 78.1, I_cm4: 5700, h_mm: 200, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'HEB260', name: 'HEB 260 (Column)', A_cm2: 118.4, I_cm4: 14920, h_mm: 260, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'BOX120', name: 'Box 120×120×6', A_cm2: 26.8, I_cm4: 575, h_mm: 120, E_GPa: 200, fy_MPa: 240, materialClass: 'homogeneous_isotropic' },
  { id: 'AL_RECT', name: 'Al 6061 (100×150)', A_cm2: 150, I_cm4: 2813, h_mm: 150, E_GPa: 69, fy_MPa: 275, materialClass: 'homogeneous_isotropic' },
  {
    id: 'RC_3050',
    name: 'Concrete 300×500 (Uncracked Elastic Stiffness Only)',
    A_cm2: 1500,
    I_cm4: 312500,
    h_mm: 500,
    E_GPa: 25,
    fy_MPa: 0,
    materialClass: 'educational_rc_elastic',
    rcSpec: {
      fc_MPa: 25,
      fyRebar_MPa: 400,
      barCount: 0,
      barDia_mm: 0,
      cover_mm: 40,
      effectiveDepth_mm: 450,
      width_mm: 300,
      height_mm: 500,
    },
  },
];

export interface FrameModel {
  id: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  analysisMode?: AnalysisMode;
  nodes: FrameNode[];
  members: FrameMember[];
}

export interface NodeResult {
  nodeId: string;
  label: string;
  ux_mm: number;
  uy_mm: number;
  theta_mrad: number;
  rx_kN: number;
  ry_kN: number;
  rmz_kNm: number;
}

export interface MemberStation {
  s: number; // 0..L in meters
  x: number; // undeformed global x (m)
  y: number; // undeformed global y (m)
  dx_m: number; // global displacement x (m)
  dy_m: number; // global displacement y (m)
  vLocal_mm: number; // transverse deflection perpendicular to member (mm)
  N_kN: number; // axial force (+ tension)
  V_kN: number; // shear force (standard beam sign)
  M_kNm: number; // bending moment (+ sagging)
  sigmaMax_MPa: number; // |N|/A + |M|*c/I
}

export interface MemberResult {
  memberId: string;
  label: string;
  startId: string;
  endId: string;
  length_m: number;
  angleDeg: number;
  endForcesLocal: [number, number, number, number, number, number];
  maxAbsN_kN: number;
  maxAbsV_kN: number;
  maxAbsM_kNm: number;
  maxLocalDefl_mm: number;
  axialStress_MPa: number;
  maxCombinedStress_MPa: number;
  utilizationPct: number;
  stressCheckKind: 'elastic_ref_ratio' | 'rc_elastic_only_unchecked';
  stations: MemberStation[];
}

export interface FrameAnalysisScope {
  isFirstOrderLinearOnly: boolean;
  coversPDelta: boolean;
  analysisMode: AnalysisMode;
  pDeltaIterations?: number;
  pDeltaConverged?: boolean;
  coversMaterialNonlinearity: false;
  coversCodeDesign: false;
  signConventionFa: string;
  signConventionEn: string;
}

export interface FrameSolveResult {
  ok: boolean;
  errorFa?: string;
  errorEn?: string;
  warningsFa: string[];
  warningsEn: string[];
  analysisScope: FrameAnalysisScope;
  dofCount: number;
  freeDofCount: number;
  reactionCount: number;
  indeterminacyDeg: number;
  nodeResults: Record<string, NodeResult>;
  memberResults: MemberResult[];
  maxDisp_mm: number;
  maxAbsN_kN: number;
  maxAbsV_kN: number;
  maxAbsM_kNm: number;
  maxStress_MPa: number;
  maxUtilizationPct: number;
  sumFxResidual_kN: number;
  sumFyResidual_kN: number;
  sumMzResidual_kNm: number;
}

interface ResolvedDistLoad {
  w1: number;
  w2: number;
  wGx: number;
  wGy: number;
  a: number;
  b: number;
  qx1: number;
  qx2: number;
  qy1: number;
  qy2: number;
}

interface ResolvedPointLoad {
  p: number;
  pGx: number;
  pGy: number;
  Px: number;
  Py: number;
  aDist: number;
}

interface ResolvedMomentLoad {
  M0: number;
  mDist: number;
}

interface LocalElementData {
  member: FrameMember;
  n1Idx: number;
  n2Idx: number;
  L: number;
  c: number;
  s: number;
  kElasticFull: number[][];
  fEqFull: number[];
  kLocal: number[][];
  T: number[][];
  Tt: number[][];
  kGlobal: number[][];
  fEqLocal: number[];
  fEqGlobal: number[];
  effReleaseStart: boolean;
  effReleaseEnd: boolean;
  EI: number;
  EA: number;
  kappaTh: number;
  axialThForce: number;
  distItems: ResolvedDistLoad[];
  pointItems: ResolvedPointLoad[];
  momentItems: ResolvedMomentLoad[];
}

function zeroMat(n: number): number[][] {
  return Array.from({ length: n }, () => Array(n).fill(0));
}

function matMul(A: number[][], B: number[][]): number[][] {
  const r = A.length;
  const kLen = B.length;
  const c = B[0].length;
  const out = zeroMat(r).map(() => Array(c).fill(0));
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
  const out = zeroMat(c).map(() => Array(r).fill(0));
  for (let i = 0; i < r; i++) {
    for (let j = 0; j < c; j++) {
      out[j][i] = A[i][j];
    }
  }
  return out;
}

function matVec(A: number[][], v: number[]): number[] {
  return A.map((row) => row.reduce((sum, val, idx) => sum + val * v[idx], 0));
}

function solveLinearSystem(K: number[][], F: number[]): number[] | null {
  const n = F.length;
  if (n === 0) return [];
  const A = K.map((row, i) => [...row, F[i]]);

  let maxDiag = 0;
  for (let i = 0; i < n; i++) {
    maxDiag = Math.max(maxDiag, Math.abs(A[i][i]));
  }
  if (maxDiag < 1e-12) return null;
  const tol = maxDiag * 1e-11;

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let pivotAbs = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      const candidate = Math.abs(A[r][col]);
      if (candidate > pivotAbs) {
        pivotAbs = candidate;
        pivotRow = r;
      }
    }
    if (pivotAbs <= tol || !Number.isFinite(pivotAbs)) {
      return null;
    }
    if (pivotRow !== col) {
      const tmp = A[col];
      A[col] = A[pivotRow];
      A[pivotRow] = tmp;
    }
    const pivot = A[col][col];
    for (let r = col + 1; r < n; r++) {
      const factor = A[r][col] / pivot;
      if (factor === 0) continue;
      for (let j = col; j <= n; j++) {
        A[r][j] -= factor * A[col][j];
      }
    }
  }

  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = A[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= A[i][j] * x[j];
    }
    x[i] = sum / A[i][i];
    if (!Number.isFinite(x[i])) return null;
  }
  return x;
}

function isSymmetricPositiveDefinite(K: number[][]): boolean {
  const n = K.length;
  if (n === 0) return true;
  let maxDiag = 0;
  for (let i = 0; i < n; i++) {
    maxDiag = Math.max(maxDiag, Math.abs(K[i][i]));
  }
  if (maxDiag < 1e-12) return false;
  const tol = maxDiag * 1e-11;

  // In-place LDL^T check on a local copy to verify all eigenvalues > 0 (no buckling mode active)
  const M = K.map((row) => [...row]);
  for (let i = 0; i < n; i++) {
    let diag = M[i][i];
    if (!Number.isFinite(diag) || diag <= tol) return false;
    for (let j = i + 1; j < n; j++) {
      const lji = M[j][i] / diag;
      if (lji === 0) continue;
      for (let k = j; k < n; k++) {
        M[j][k] -= lji * M[i][k];
        M[k][j] = M[j][k];
      }
    }
  }
  return true;
}

function unitDirVector(dir: LoadDirection | undefined, c: number, s: number): [number, number] {
  if (dir === 'global_x') return [1, 0]; // +X right
  if (dir === 'local_n') return [s, -c]; // -e_y (inward normal onto member top)
  return [0, -1]; // 'gravity': -Y downward
}

function buildAnalysisScope(
  analysisMode: AnalysisMode,
  pDeltaIterations?: number,
  pDeltaConverged?: boolean
): FrameAnalysisScope {
  const isPDelta = analysisMode === 'p_delta';
  return {
    isFirstOrderLinearOnly: !isPDelta,
    coversPDelta: isPDelta,
    analysisMode,
    pDeltaIterations,
    pDeltaConverged,
    coversMaterialNonlinearity: false,
    coversCodeDesign: false,
    signConventionFa: isPDelta
      ? 'محوری N (+ کشش)، برش V (+ بالابرنده چپ)، لنگر M (+ خمش زیر کششی)، Ux/Uy (mm)، θ (mrad). تحلیل مرتبه دوم خطی‌شده P-Δ / P-δ (سختی هندسی الاستیک) فعال است؛ بدون مفصل پلاستیک یا طراحی آیین‌نامه‌ای.'
      : 'محوری N (+ کشش)، برش V (+ بالابرنده چپ)، لنگر M (+ خمش زیر کششی)، جابه‌جایی ux/uy (mm) و دوران θ (mrad پادساعتگرد). تحلیل فقط خطی الاستیک مرتبه اول است و جایگزین طراحی آیین‌نامه‌ای یا کنترل کمانش/اتصال نیست.',
    signConventionEn: isPDelta
      ? 'Axial N (+ tension), Shear V (standard beam sign), Moment M (+ sagging), ux/uy (mm), θ (mrad CCW). Linearized 2nd-order P-Δ / P-δ geometric-stiffness elastic analysis — excludes material plasticity and code design checks.'
      : 'Axial N (+ tension), Shear V (standard beam sign), Moment M (+ sagging), displacements ux/uy (mm), rotation θ (mrad CCW). First-order linear-elastic analysis only — excludes P-Delta, plasticity, buckling, and code design checks.',
  };
}

function buildLocalGeometricFull(N_kN: number, L: number): number[][] {
  const g = zeroMat(6);
  if (Math.abs(N_kN) < 1e-12 || L < 1e-9) return g;
  const fac = N_kN / (30 * L);
  const L2 = L * L;
  g[1][1] = 36 * fac;
  g[1][2] = 3 * L * fac;
  g[1][4] = -36 * fac;
  g[1][5] = 3 * L * fac;

  g[2][1] = 3 * L * fac;
  g[2][2] = 4 * L2 * fac;
  g[2][4] = -3 * L * fac;
  g[2][5] = -1 * L2 * fac;

  g[4][1] = -36 * fac;
  g[4][2] = -3 * L * fac;
  g[4][4] = 36 * fac;
  g[4][5] = -3 * L * fac;

  g[5][1] = 3 * L * fac;
  g[5][2] = -1 * L2 * fac;
  g[5][4] = -3 * L * fac;
  g[5][5] = 4 * L2 * fac;
  return g;
}

function condenseReleasedElement(
  kFull: number[][],
  fFull: number[],
  N_kN: number,
  L: number,
  effRel1: boolean,
  effRel2: boolean
): { kLocal: number[][]; fEqLocal: number[] } {
  if (!effRel1 && !effRel2) {
    return {
      kLocal: kFull.map((row) => [...row]),
      fEqLocal: [...fFull],
    };
  }
  if (effRel1 && effRel2) {
    // Pin-pin chord member: axial + optional P-Delta string stiffness N/L on transverse DOFs [1, 4]
    const kOut = zeroMat(6);
    kOut[0][0] = kFull[0][0];
    kOut[0][3] = kFull[0][3];
    kOut[3][0] = kFull[3][0];
    kOut[3][3] = kFull[3][3];
    const kString = Math.abs(N_kN) > 1e-12 && L > 1e-9 ? N_kN / L : 0;
    kOut[1][1] = kString;
    kOut[1][4] = -kString;
    kOut[4][1] = -kString;
    kOut[4][4] = kString;
    return { kLocal: kOut, fEqLocal: [...fFull] };
  }
  // Single-end release at relIdx (2 or 5): exact static condensation K_aa - K_ab * K_bb^-1 * K_ba
  const relIdx = effRel1 ? 2 : 5;
  const kbb = kFull[relIdx][relIdx];
  const kOut = kFull.map((row) => [...row]);
  const fOut = [...fFull];
  if (Math.abs(kbb) > 1e-12) {
    for (let i = 0; i < 6; i++) {
      if (i === relIdx) continue;
      const factor = kFull[i][relIdx] / kbb;
      if (factor === 0) continue;
      fOut[i] -= factor * fFull[relIdx];
      for (let j = 0; j < 6; j++) {
        if (j === relIdx) continue;
        kOut[i][j] -= factor * kFull[relIdx][j];
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    kOut[relIdx][i] = 0;
    kOut[i][relIdx] = 0;
  }
  fOut[relIdx] = 0;
  return { kLocal: kOut, fEqLocal: fOut };
}

export function solveFrame2D(model: FrameModel): FrameSolveResult {
  const analysisMode: AnalysisMode = model?.analysisMode === 'p_delta' ? 'p_delta' : 'first_order';
  const defaultScope = buildAnalysisScope(analysisMode);
  const safeNodes = Array.isArray(model?.nodes) ? model.nodes : [];
  const safeMembers = Array.isArray(model?.members) ? model.members : [];
  const fail = (fa: string, en: string, scopeOverride?: FrameAnalysisScope): FrameSolveResult => ({
    ok: false,
    errorFa: fa,
    errorEn: en,
    warningsFa: [],
    warningsEn: [],
    analysisScope: scopeOverride ?? defaultScope,
    dofCount: safeNodes.length * 3,
    freeDofCount: 0,
    reactionCount: 0,
    indeterminacyDeg: 0,
    nodeResults: {},
    memberResults: [],
    maxDisp_mm: 0,
    maxAbsN_kN: 0,
    maxAbsV_kN: 0,
    maxAbsM_kNm: 0,
    maxStress_MPa: 0,
    maxUtilizationPct: 0,
    sumFxResidual_kN: 0,
    sumFyResidual_kN: 0,
    sumMzResidual_kNm: 0,
  });

  if (!model || !Array.isArray(model.nodes) || !Array.isArray(model.members)) {
    return fail(
      'مدل سازه نامعتبر است: آرایه گره‌ها (nodes) و اعضا (members) باید تعریف شده باشند.',
      'Invalid structural model: nodes and members arrays must be defined.'
    );
  }

  if (safeNodes.length < 2 || safeMembers.length < 1) {
    return fail(
      'برای تحلیل سازه حداقل ۲ گره و ۱ عضو لازم است.',
      'At least 2 nodes and 1 member are required for analysis.'
    );
  }

  if (safeNodes.some((n) => !n || typeof n !== 'object') || safeMembers.some((m) => !m || typeof m !== 'object')) {
    return fail(
      'مدل سازه شامل گره یا عضو خالی/نامعتبر است.',
      'Structural model contains an empty or malformed node/member entry.'
    );
  }

  for (const n of model.nodes) {
    if (
      !Number.isFinite(n.x) ||
      !Number.isFinite(n.y) ||
      !Number.isFinite(n.fx_kN) ||
      !Number.isFinite(n.fy_kN) ||
      !Number.isFinite(n.mz_kNm) ||
      (n.supportAngleDeg !== undefined && !Number.isFinite(n.supportAngleDeg)) ||
      (n.springKx_kNm !== undefined && (!Number.isFinite(n.springKx_kNm) || n.springKx_kNm < 0)) ||
      (n.springKy_kNm !== undefined && (!Number.isFinite(n.springKy_kNm) || n.springKy_kNm < 0)) ||
      (n.springKrz_kNmRad !== undefined && (!Number.isFinite(n.springKrz_kNmRad) || n.springKrz_kNmRad < 0)) ||
      (n.settleX_mm !== undefined && !Number.isFinite(n.settleX_mm)) ||
      (n.settleY_mm !== undefined && !Number.isFinite(n.settleY_mm)) ||
      (n.settleTheta_mrad !== undefined && !Number.isFinite(n.settleTheta_mrad))
    ) {
      return fail(
        `گره ${n.label} دارای مقدار عددی نامعتبر، منفی غیرمجاز (در فنر) یا نامتناهی (NaN/Infinity) است.`,
        `Node ${n.label} contains invalid, negative spring stiffness, or non-finite numeric values (NaN/Infinity).`
      );
    }
  }

  const nodeIdxMap = new Map<string, number>();
  model.nodes.forEach((n, idx) => nodeIdxMap.set(n.id, idx));

  const nNodes = model.nodes.length;
  const ndof = nNodes * 3;
  const nodeHasRotStiff = Array(nNodes).fill(false);
  const nodeHasConnectedMember = Array(nNodes).fill(false);
  const warningsFa: string[] = [];
  const warningsEn: string[] = [];
  const trussSpanLoadedLabels: string[] = [];
  const rcUncrackedLabels: string[] = [];
  const elements: LocalElementData[] = [];
  let totalReleases = 0;

  for (const m of model.members) {
    const n1Idx = nodeIdxMap.get(m.startId);
    const n2Idx = nodeIdxMap.get(m.endId);
    if (n1Idx === undefined || n2Idx === undefined || n1Idx === n2Idx) {
      return fail(
        `عضو ${m.label} دارای گره ابتدا/انتهای نامعتبر است.`,
        `Member ${m.label} references invalid or identical start/end nodes.`
      );
    }
    if (
      !Number.isFinite(m.E_GPa) ||
      !Number.isFinite(m.A_cm2) ||
      !Number.isFinite(m.I_cm4) ||
      (m.h_mm !== undefined && !Number.isFinite(m.h_mm)) ||
      (m.fy_MPa !== undefined && !Number.isFinite(m.fy_MPa)) ||
      (m.alpha_1e6 !== undefined && (!Number.isFinite(m.alpha_1e6) || m.alpha_1e6 < 0)) ||
      (m.deltaT_C !== undefined && !Number.isFinite(m.deltaT_C)) ||
      (m.tempGrad_C !== undefined && !Number.isFinite(m.tempGrad_C))
    ) {
      return fail(
        `عضو ${m.label} دارای مقادیر نامتناهی یا نامعتبر (NaN/Infinity) در مشخصات مصالح، مقطع یا بار حرارتی است.`,
        `Member ${m.label} contains non-finite or invalid section, material, or thermal properties.`
      );
    }
    const n1 = model.nodes[n1Idx];
    const n2 = model.nodes[n2Idx];
    const dx = n2.x - n1.x;
    const dy = n2.y - n1.y;
    const L = Math.hypot(dx, dy);
    if (!Number.isFinite(L) || L < 1e-6) {
      return fail(
        `طول عضو ${m.label} تقریباً صفر است.`,
        `Member ${m.label} has zero length.`
      );
    }
    if (m.E_GPa <= 0 || m.A_cm2 <= 0 || (m.kind === 'frame' && m.I_cm4 <= 0)) {
      return fail(
        `مشخصات مصالح/مقطع عضو ${m.label} باید مثبت باشد.`,
        `Material and section properties for ${m.label} must be positive.`
      );
    }

    const c = dx / L;
    const s = dy / L;

    const E_kNm2 = m.E_GPa * 1e6;
    const A_m2 = m.A_cm2 * 1e-4;
    const I_m4 = m.I_cm4 * 1e-8;
    const EA = E_kNm2 * A_m2;
    const EI = E_kNm2 * I_m4;

    nodeHasConnectedMember[n1Idx] = true;
    nodeHasConnectedMember[n2Idx] = true;

    const effRel1 = m.kind === 'truss' ? true : m.releaseStart;
    const effRel2 = m.kind === 'truss' ? true : m.releaseEnd;

    if (!effRel1) nodeHasRotStiff[n1Idx] = true;
    else totalReleases++;
    if (!effRel2) nodeHasRotStiff[n2Idx] = true;
    else totalReleases++;

    const kElasticFull = zeroMat(6);
    const ka = EA / L;
    kElasticFull[0][0] = ka;
    kElasticFull[0][3] = -ka;
    kElasticFull[3][0] = -ka;
    kElasticFull[3][3] = ka;

    if (m.kind === 'frame' || (!effRel1 || !effRel2)) {
      const c1 = (12 * EI) / (L * L * L);
      const c2 = (6 * EI) / (L * L);
      const c3 = (4 * EI) / L;
      const c4 = (2 * EI) / L;
      kElasticFull[1][1] = c1; kElasticFull[1][2] = c2; kElasticFull[1][4] = -c1; kElasticFull[1][5] = c2;
      kElasticFull[2][1] = c2; kElasticFull[2][2] = c3; kElasticFull[2][4] = -c2; kElasticFull[2][5] = c4;
      kElasticFull[4][1] = -c1; kElasticFull[4][2] = -c2; kElasticFull[4][4] = c1; kElasticFull[4][5] = -c2;
      kElasticFull[5][1] = c2; kElasticFull[5][2] = c4; kElasticFull[5][4] = -c2; kElasticFull[5][5] = c3;
    }

    const rawDists = getMemberDistLoads(m);
    const rawPoints = getMemberPointLoads(m);
    const rawMoments = getMemberMomentLoads(m);

    const distItems: ResolvedDistLoad[] = [];
    const pointItems: ResolvedPointLoad[] = [];
    const momentItems: ResolvedMomentLoad[] = [];

    // 3-point Gauss-Legendre points/weights (exact up to degree 5 polynomials)
    const gpT = [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];
    const gpW = [5 / 9, 8 / 9, 5 / 9];

    let fu1 = 0;
    let fv1 = 0;
    let fth1 = 0;
    let fu2 = 0;
    let fv2 = 0;
    let fth2 = 0;
    let fv1PinPin = 0;
    let fv2PinPin = 0;

    for (const dl of rawDists) {
      const sr = Math.min(0.98, Math.max(0, dl.startRatio ?? 0));
      const er = Math.min(1, Math.max(sr + 0.02, dl.endRatio ?? 1));
      const a = sr * L;
      const b = er * L;
      const Lseg = b - a;
      if (Lseg < 1e-6) continue;
      const w1 = dl.w1_kNm;
      const w2 = dl.w2_kNm !== undefined ? dl.w2_kNm : dl.w1_kNm;
      const [wGx, wGy] = unitDirVector(dl.dir, c, s);
      const projX = c * wGx + s * wGy;
      const projY = -s * wGx + c * wGy;
      const qx1 = w1 * projX;
      const qx2 = w2 * projX;
      const qy1 = w1 * projY;
      const qy2 = w2 * projY;
      distItems.push({ w1, w2, wGx, wGy, a, b, qx1, qx2, qy1, qy2 });

      const midS = 0.5 * (a + b);
      const halfS = 0.5 * Lseg;
      for (let g = 0; g < 3; g++) {
        const sPos = midS + halfS * gpT[g];
        const wt = gpW[g] * halfS;
        const alpha = (sPos - a) / Lseg;
        const qxs = qx1 + (qx2 - qx1) * alpha;
        const qys = qy1 + (qy2 - qy1) * alpha;
        const xi = sPos / L;
        const xi2 = xi * xi;
        const xi3 = xi2 * xi;

        fu1 += wt * qxs * (1 - xi);
        fu2 += wt * qxs * xi;

        const Nv1 = 1 - 3 * xi2 + 2 * xi3;
        const Nth1 = L * (xi - 2 * xi2 + xi3);
        const Nv2 = 3 * xi2 - 2 * xi3;
        const Nth2 = L * (-xi2 + xi3);

        fv1 += wt * qys * Nv1;
        fth1 += wt * qys * Nth1;
        fv2 += wt * qys * Nv2;
        fth2 += wt * qys * Nth2;

        fv1PinPin += wt * qys * (1 - xi);
        fv2PinPin += wt * qys * xi;
      }
    }

    for (const pl of rawPoints) {
      const ratio = Math.min(0.98, Math.max(0.02, pl.ratio || 0.5));
      const aDist = ratio * L;
      const bDist = L - aDist;
      const [pGx, pGy] = unitDirVector(pl.dir, c, s);
      const Px = pl.p_kN * (c * pGx + s * pGy);
      const Py = pl.p_kN * (-s * pGx + c * pGy);
      pointItems.push({ p: pl.p_kN, pGx, pGy, Px, Py, aDist });

      fu1 += (Px * bDist) / L;
      fu2 += (Px * aDist) / L;
      fv1 += (Py * bDist * bDist * (3 * aDist + bDist)) / (L * L * L);
      fth1 += (Py * aDist * bDist * bDist) / (L * L);
      fv2 += (Py * aDist * aDist * (aDist + 3 * bDist)) / (L * L * L);
      fth2 -= (Py * aDist * aDist * bDist) / (L * L);

      fv1PinPin += (Py * bDist) / L;
      fv2PinPin += (Py * aDist) / L;
    }

    for (const ml of rawMoments) {
      const ratio = Math.min(0.98, Math.max(0.02, ml.ratio ?? 0.5));
      const mDist = ratio * L;
      const mbDist = L - mDist;
      const M0 = ml.m0_kNm ?? 0;
      momentItems.push({ M0, mDist });

      fv1 -= (6 * M0 * mDist * mbDist) / (L * L * L);
      fth1 -= (M0 * mbDist * (2 * mDist - mbDist)) / (L * L);
      fv2 += (6 * M0 * mDist * mbDist) / (L * L * L);
      fth2 -= (M0 * mDist * (2 * mbDist - mDist)) / (L * L);

      fv1PinPin -= M0 / L;
      fv2PinPin += M0 / L;
    }

    // Thermal loads: uniform deltaT (axial) + linear top-to-bottom gradient tempGrad (curvature kappaTh)
    const alpha = (m.alpha_1e6 ?? 12) * 1e-6;
    const dT = m.deltaT_C ?? 0;
    const dTg = m.kind === 'frame' ? (m.tempGrad_C ?? 0) : 0;
    const h_m = Math.max(0.01, (m.h_mm ?? 240) / 1000);
    const axialThForce = EA * alpha * dT; // >0 when heated
    const kappaTh = (alpha * dTg) / h_m; // >0 when top fiber (+e_y) is warmer than bottom
    const mEqTh = EI * kappaTh;

    fu1 -= axialThForce;
    fu2 += axialThForce;
    fth1 += mEqTh;
    fth2 -= mEqTh;

    const fEqFull = [fu1, fv1, fth1, fu2, fv2, fth2];
    const { kLocal: kL, fEqLocal } = condenseReleasedElement(
      kElasticFull,
      fEqFull,
      0,
      L,
      effRel1,
      effRel2
    );
    if (effRel1 && effRel2) {
      fEqLocal[1] = fv1PinPin;
      fEqLocal[2] = 0;
      fEqLocal[4] = fv2PinPin;
      fEqLocal[5] = 0;
      fEqFull[1] = fv1PinPin;
      fEqFull[2] = 0;
      fEqFull[4] = fv2PinPin;
      fEqFull[5] = 0;
    }

    const T = [
      [c, s, 0, 0, 0, 0],
      [-s, c, 0, 0, 0, 0],
      [0, 0, 1, 0, 0, 0],
      [0, 0, 0, c, s, 0],
      [0, 0, 0, -s, c, 0],
      [0, 0, 0, 0, 0, 1],
    ];
    const Tt = transpose(T);
    const kGlobal = matMul(matMul(Tt, kL), T);
    const fEqGlobal = matVec(Tt, fEqLocal);

    if (
      m.kind === 'truss' &&
      (distItems.length > 0 || pointItems.length > 0 || momentItems.length > 0)
    ) {
      trussSpanLoadedLabels.push(m.label);
    }

    const isRcElastic =
      m.materialClass === 'educational_rc_elastic' ||
      m.sectionName === 'RC_3050' ||
      (m.fy_MPa !== undefined && m.fy_MPa <= 0);
    if (isRcElastic) {
      rcUncrackedLabels.push(m.label);
    }

    for (const dl of distItems) {
      if (!Number.isFinite(dl.w1) || !Number.isFinite(dl.w2)) {
        return fail(
          `بار گسترده عضو ${m.label} نامتناهی است.`,
          `Distributed load on ${m.label} is non-finite.`
        );
      }
    }
    for (const pl of pointItems) {
      if (!Number.isFinite(pl.p)) {
        return fail(
          `بار متمرکز عضو ${m.label} نامتناهی است.`,
          `Point load on ${m.label} is non-finite.`
        );
      }
    }
    for (const ml of momentItems) {
      if (!Number.isFinite(ml.M0)) {
        return fail(
          `لنگر متمرکز عضو ${m.label} نامتناهی است.`,
          `Moment load on ${m.label} is non-finite.`
        );
      }
    }

    elements.push({
      member: m,
      n1Idx,
      n2Idx,
      L,
      c,
      s,
      kElasticFull,
      fEqFull,
      kLocal: kL,
      T,
      Tt,
      kGlobal,
      fEqLocal,
      fEqGlobal,
      effReleaseStart: effRel1,
      effReleaseEnd: effRel2,
      EI,
      EA,
      kappaTh,
      axialThForce,
      distItems,
      pointItems,
      momentItems,
    });
  }

  const isolatedLabels = model.nodes
    .filter((_, idx) => !nodeHasConnectedMember[idx])
    .map((n) => n.label);
  if (isolatedLabels.length > 0) {
    return fail(
      `گره${isolatedLabels.length > 1 ? '‌های' : ''} ${isolatedLabels.join('، ')} به هیچ عضوی متصل نیست${isolatedLabels.length > 1 ? 'ند' : ''}؛ آن را متصل یا حذف کنید.`,
      `Isolated node${isolatedLabels.length > 1 ? 's' : ''} ${isolatedLabels.join(', ')} ${isolatedLabels.length > 1 ? 'have' : 'has'} no connected members. Connect or delete it.`
    );
  }

  if (trussSpanLoadedLabels.length > 0) {
    warningsFa.push(
      `عضو خرپایی (${trussSpanLoadedLabels.join('، ')}) فقط بار گره‌ای و محوری می‌پذیرد؛ بار روی دهانه به گره‌های انتهایی منتقل شد (M=0). برای تحلیل خمشی عضو را به «قابی» تغییر دهید.`
    );
    warningsEn.push(
      `Truss member (${trussSpanLoadedLabels.join(', ')}) carries pure axial force only; span loads were statically transferred to end joints (M=0). Switch to Frame for bending.`
    );
  }

  if (rcUncrackedLabels.length > 0) {
    warningsFa.push(
      `عضوهای بتنی (${rcUncrackedLabels.join('، ')}): مقطع Concrete 300×500 فقط دارای سختی الاستیک ترک‌نخورده (EI ناخالص) برای تحلیل خطی نیروهاست؛ طراحی بتن‌آرمه (میلگردگذاری، f'c، اندرکنش P-M و برش آیین‌نامه‌ای) در این نسخه انجام نمی‌شود.`
    );
    warningsEn.push(
      `Concrete member(s) (${rcUncrackedLabels.join(', ')}): RC_3050 provides gross uncracked linear-elastic stiffness (EI) only. Reinforced-concrete flexural/shear/interaction capacity checks are NOT performed; concrete f'c is never treated as steel Fy.`
    );
  }

  // Rotated / inclined support transformation matrix T_sup (nodal CCW rotation)
  const nodeEffAngles = model.nodes.map((n) => {
    if (n.support === 'free') return 0;
    const baseAngle = n.support === 'roller_x' ? -90 : 0;
    return baseAngle + (n.supportAngleDeg ?? 0);
  });
  const hasRotatedSupport = nodeEffAngles.some((deg) => Math.abs(deg % 360) > 1e-9);

  const Tsup = zeroMat(ndof);
  for (let idx = 0; idx < nNodes; idx++) {
    const base = idx * 3;
    const rad = (nodeEffAngles[idx] * Math.PI) / 180;
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    Tsup[base][base] = ca;
    Tsup[base][base + 1] = sa;
    Tsup[base + 1][base] = -sa;
    Tsup[base + 1][base + 1] = ca;
    Tsup[base + 2][base + 2] = 1;
  }
  const TsupT = hasRotatedSupport ? transpose(Tsup) : Tsup;

  const isRestrained = Array(ndof).fill(false);
  let rigidReactionCount = 0;
  let springConstraintCount = 0;
  const springDiag = Array(ndof).fill(0);

  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    if (n.support === 'fixed') {
      isRestrained[base] = true;
      isRestrained[base + 1] = true;
      isRestrained[base + 2] = true;
      rigidReactionCount += 3;
    } else if (n.support === 'pin') {
      isRestrained[base] = true;
      isRestrained[base + 1] = true;
      rigidReactionCount += 2;
    } else if (n.support === 'roller_y' || n.support === 'roller_x') {
      isRestrained[base + 1] = true;
      rigidReactionCount += 1;
    }
    if (!nodeHasRotStiff[idx]) {
      isRestrained[base + 2] = true;
    }

    const kx = n.springKx_kNm ?? 0;
    const ky = n.springKy_kNm ?? 0;
    const krz = n.springKrz_kNmRad ?? 0;
    if (!isRestrained[base] && kx > 0) {
      springDiag[base] = kx;
      springConstraintCount += 1;
    }
    if (!isRestrained[base + 1] && ky > 0) {
      springDiag[base + 1] = ky;
      springConstraintCount += 1;
    }
    if (!isRestrained[base + 2] && krz > 0) {
      springDiag[base + 2] = krz;
      springConstraintCount += 1;
    }
  });

  const reactionCount = rigidReactionCount + springConstraintCount;

  if (reactionCount < 3) {
    return fail(
      `تعداد واکنش‌های تکیه‌گاهی و فنری (${reactionCount}) کمتر از ۳ است؛ سازه از نظر خارجی ناپایدار است.`,
      `Only ${reactionCount} support/spring reaction component(s) present (< 3 required); structure is externally unstable.`
    );
  }

  // Prescribed support settlements (m & rad) transformed to Tsup axes for restrained DOFs
  const dPrescribedGlobal = Array(ndof).fill(0);
  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    dPrescribedGlobal[base] = (n.settleX_mm ?? 0) / 1000;
    dPrescribedGlobal[base + 1] = (n.settleY_mm ?? 0) / 1000;
    dPrescribedGlobal[base + 2] = (n.settleTheta_mrad ?? 0) / 1000;
  });
  const dPrescribedRot = hasRotatedSupport ? matVec(Tsup, dPrescribedGlobal) : dPrescribedGlobal;
  const dSupportRot = Array(ndof).fill(0);
  for (let idx = 0; idx < nNodes; idx++) {
    const base = idx * 3;
    if (isRestrained[base]) dSupportRot[base] = dPrescribedRot[base];
    if (isRestrained[base + 1]) dSupportRot[base + 1] = dPrescribedRot[base + 1];
    if (isRestrained[base + 2] && nodeHasRotStiff[idx]) dSupportRot[base + 2] = dPrescribedRot[base + 2];
  }

  const freeDofs: number[] = [];
  for (let i = 0; i < ndof; i++) {
    if (!isRestrained[i]) freeDofs.push(i);
  }
  const nf = freeDofs.length;

  const assembleAndSolveStep = (
    elMatrices: { kLocal: number[][]; kGlobal: number[][]; fEqLocal: number[]; fEqGlobal: number[] }[]
  ): {
    dRot: number[];
    dGlobal: number[];
    Rrot: number[];
  } | null => {
    const K = zeroMat(ndof);
    const F = Array(ndof).fill(0);
    model.nodes.forEach((n, idx) => {
      const base = idx * 3;
      F[base] += n.fx_kN;
      F[base + 1] += n.fy_kN;
      F[base + 2] += n.mz_kNm;
    });
    for (let eIdx = 0; eIdx < elements.length; eIdx++) {
      const el = elements[eIdx];
      const em = elMatrices[eIdx];
      const map = [
        el.n1Idx * 3,
        el.n1Idx * 3 + 1,
        el.n1Idx * 3 + 2,
        el.n2Idx * 3,
        el.n2Idx * 3 + 1,
        el.n2Idx * 3 + 2,
      ];
      for (let i = 0; i < 6; i++) {
        F[map[i]] += em.fEqGlobal[i];
        for (let j = 0; j < 6; j++) {
          K[map[i]][map[j]] += em.kGlobal[i][j];
        }
      }
    }

    const Krot = hasRotatedSupport ? matMul(matMul(Tsup, K), TsupT) : K;
    const Frot = hasRotatedSupport ? matVec(Tsup, F) : F;
    for (let i = 0; i < ndof; i++) {
      if (springDiag[i] > 0) Krot[i][i] += springDiag[i];
    }

    let df: number[] | null = [];
    if (nf > 0) {
      const Kff = zeroMat(nf);
      const Ff = Array(nf).fill(0);
      for (let i = 0; i < nf; i++) {
        const fDof = freeDofs[i];
        let fEff = Frot[fDof];
        for (let sDof = 0; sDof < ndof; sDof++) {
          if (isRestrained[sDof] && dSupportRot[sDof] !== 0) {
            fEff -= Krot[fDof][sDof] * dSupportRot[sDof];
          }
        }
        Ff[i] = fEff;
        for (let j = 0; j < nf; j++) {
          Kff[i][j] = Krot[fDof][freeDofs[j]];
        }
      }
      if (analysisMode === 'p_delta' && !isSymmetricPositiveDefinite(Kff)) {
        return null;
      }
      df = solveLinearSystem(Kff, Ff);
      if (!df) return null;
    }

    const dRot = [...dSupportRot];
    freeDofs.forEach((dofIdx, i) => {
      dRot[dofIdx] = df![i];
    });
    const dGlobal = hasRotatedSupport ? matVec(TsupT, dRot) : dRot;
    const KrotD = matVec(Krot, dRot);
    const Rrot = KrotD.map((val, i) => val - Frot[i]);
    return { dRot, dGlobal, Rrot };
  };

  const estimateAvgAxialN = (el: LocalElementData, kLocalStep: number[][], fEqLocalStep: number[], dGlobalStep: number[]): number => {
    const map = [
      el.n1Idx * 3,
      el.n1Idx * 3 + 1,
      el.n1Idx * 3 + 2,
      el.n2Idx * 3,
      el.n2Idx * 3 + 1,
      el.n2Idx * 3 + 2,
    ];
    const uLocal = matVec(el.T, map.map((idx) => dGlobalStep[idx]));
    const ku = matVec(kLocalStep, uLocal);
    const ru1 = ku[0] - fEqLocalStep[0];
    let halfDistX = 0;
    for (const dl of el.distItems) {
      halfDistX += 0.5 * (dl.qx1 + dl.qx2) * (dl.b - dl.a);
    }
    let halfPtX = 0;
    for (const pl of el.pointItems) {
      if (pl.aDist < 0.5 * el.L) halfPtX += pl.Px;
    }
    return -ru1 - 0.5 * halfDistX - halfPtX;
  };

  let activeElMats = elements.map((el) => ({
    kLocal: el.kLocal,
    kGlobal: el.kGlobal,
    fEqLocal: el.fEqLocal,
    fEqGlobal: el.fEqGlobal,
  }));

  let stepSol = assembleAndSolveStep(activeElMats);
  if (!stepSol) {
    return fail(
      'سازه ناپایدار است (ماتریس سختی تکین / مکانیزم هندسی). تکیه‌گاه‌ها یا مهاربندی را بررسی کنید.',
      'Structure is kinematically unstable (singular stiffness matrix / mechanism). Check supports or bracing.'
    );
  }

  let pDeltaIters: number | undefined = undefined;
  let pDeltaConverged: boolean | undefined = undefined;

  if (analysisMode === 'p_delta') {
    const MAX_PDELTA_ITERS = 25;
    pDeltaConverged = false;
    for (let iter = 1; iter <= MAX_PDELTA_ITERS; iter++) {
      pDeltaIters = iter;
      const nextElMats = elements.map((el, eIdx) => {
        const curMat = activeElMats[eIdx];
        const nAvg = estimateAvgAxialN(el, curMat.kLocal, curMat.fEqLocal, stepSol!.dGlobal);
        const kGeoFull = buildLocalGeometricFull(nAvg, el.L);
        const kCombFull = el.kElasticFull.map((row, r) => row.map((v, col) => v + kGeoFull[r][col]));
        const { kLocal, fEqLocal } = condenseReleasedElement(
          kCombFull,
          el.fEqFull,
          nAvg,
          el.L,
          el.effReleaseStart,
          el.effReleaseEnd
        );
        const kGlobal = matMul(matMul(el.Tt, kLocal), el.T);
        const fEqGlobal = matVec(el.Tt, fEqLocal);
        return { kLocal, kGlobal, fEqLocal, fEqGlobal };
      });

      const nextSol = assembleAndSolveStep(nextElMats);
      if (!nextSol) {
        return fail(
          `تحلیل مرتبه دوم P-Δ در تکرار ${iter} به دلیل افت سختی و کمانش الاستیک ناپایدار شد (ماتریس سختی مؤثر تکین شد).`,
          `P-Δ second-order analysis became singular / buckled at iteration ${iter} (critical buckling load reached or exceeded).`,
          buildAnalysisScope('p_delta', iter, false)
        );
      }

      let maxPrevD = 1e-6;
      let maxDiffD = 0;
      let maxNewD = 0;
      for (let i = 0; i < ndof; i++) {
        maxPrevD = Math.max(maxPrevD, Math.abs(stepSol.dGlobal[i]));
        maxNewD = Math.max(maxNewD, Math.abs(nextSol.dGlobal[i]));
        maxDiffD = Math.max(maxDiffD, Math.abs(nextSol.dGlobal[i] - stepSol.dGlobal[i]));
      }
      if (!Number.isFinite(maxNewD) || maxNewD > 1e3) {
        return fail(
          `تحلیل P-Δ در تکرار ${iter} واگرا شد (تغییرشکل بیش از حد / کمانش سازه).`,
          `P-Δ analysis diverged at iteration ${iter} due to excessive amplification / buckling.`,
          buildAnalysisScope('p_delta', iter, false)
        );
      }

      activeElMats = nextElMats;
      stepSol = nextSol;
      if (maxDiffD / maxPrevD < 1e-7 && maxDiffD < 1e-9) {
        pDeltaConverged = true;
        break;
      }
    }
    if (!pDeltaConverged) {
      warningsFa.push(
        `تحلیل مرتبه دوم P-Δ پس از ۲۵ تکرار به همگرایی کامل نرسید؛ سازه نزدیک به بار بحرانی کمانش است.`
      );
      warningsEn.push(
        `P-Δ second-order analysis did not reach tight convergence after 25 iterations; structure is close to critical buckling.`
      );
    }
  }

  const { dRot, dGlobal, Rrot } = stepSol;

  const nodeResults: Record<string, NodeResult> = {};
  let maxDisp_mm = 0;

  model.nodes.forEach((n, idx) => {
    const base = idx * 3;
    const ux_mm = dGlobal[base] * 1000;
    const uy_mm = dGlobal[base + 1] * 1000;
    const theta_mrad = dGlobal[base + 2] * 1000;
    maxDisp_mm = Math.max(maxDisp_mm, Math.hypot(ux_mm, uy_mm));

    const rad = (nodeEffAngles[idx] * Math.PI) / 180;
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    const rt = isRestrained[base]
      ? Rrot[base]
      : springDiag[base] > 0
      ? -springDiag[base] * dRot[base]
      : 0;
    const rn = isRestrained[base + 1]
      ? Rrot[base + 1]
      : springDiag[base + 1] > 0
      ? -springDiag[base + 1] * dRot[base + 1]
      : 0;
    const physRx = ca * rt - sa * rn;
    const physRy = sa * rt + ca * rn;
    const physMz =
      isRestrained[base + 2] && n.support === 'fixed'
        ? Rrot[base + 2]
        : !isRestrained[base + 2] && springDiag[base + 2] > 0
        ? -springDiag[base + 2] * dRot[base + 2]
        : 0;

    nodeResults[n.id] = {
      nodeId: n.id,
      label: n.label,
      ux_mm,
      uy_mm,
      theta_mrad,
      rx_kN: physRx,
      ry_kN: physRy,
      rmz_kNm: physMz,
    };
  });

  const memberResults: MemberResult[] = [];
  let maxAbsN_kN = 0;
  let maxAbsV_kN = 0;
  let maxAbsM_kNm = 0;
  let maxStress_MPa = 0;
  let maxUtilizationPct = 0;

  const STATIONS = 32;
  for (let eIdx = 0; eIdx < elements.length; eIdx++) {
    const el = elements[eIdx];
    const activeMat = activeElMats[eIdx];
    const n1 = model.nodes[el.n1Idx];
    const map = [
      el.n1Idx * 3,
      el.n1Idx * 3 + 1,
      el.n1Idx * 3 + 2,
      el.n2Idx * 3,
      el.n2Idx * 3 + 1,
      el.n2Idx * 3 + 2,
    ];
    const dEl = map.map((idx) => dGlobal[idx]);
    const uLocal = matVec(el.T, dEl);
    const ku = matVec(activeMat.kLocal, uLocal);
    const rLocal = ku.map((val, i) => val - activeMat.fEqLocal[i]);

    const ru1 = rLocal[0];
    const rv1 = rLocal[1];
    const rth1 = rLocal[2];
    const u1 = uLocal[0];
    const v1 = uLocal[1];
    const u2 = uLocal[3];
    const v2 = uLocal[4];
    const avgNForPDelta =
      analysisMode === 'p_delta'
        ? estimateAvgAxialN(el, activeMat.kLocal, activeMat.fEqLocal, dGlobal)
        : 0;

    const evalDistLoadEffects = (s: number) => {
      let intQx = 0;
      let intQy = 0;
      let intIntQy = 0;
      let intI2 = 0;
      for (const dl of el.distItems) {
        if (s <= dl.a) continue;
        const Lseg = dl.b - dl.a;
        if (Lseg < 1e-9) continue;
        const mx = (dl.qx2 - dl.qx1) / Lseg;
        const my = (dl.qy2 - dl.qy1) / Lseg;
        if (s <= dl.b) {
          const u = s - dl.a;
          const u2p = u * u;
          const u3p = u2p * u;
          const u4p = u3p * u;
          const u5p = u4p * u;
          intQx += dl.qx1 * u + 0.5 * mx * u2p;
          intQy += dl.qy1 * u + 0.5 * my * u2p;
          intIntQy += 0.5 * dl.qy1 * u2p + (my / 6) * u3p;
          intI2 += (1 / 24) * dl.qy1 * u4p + (my / 120) * u5p;
        } else {
          const t = s - dl.b;
          const Lseg2 = Lseg * Lseg;
          const Lseg3 = Lseg2 * Lseg;
          const Lseg4 = Lseg3 * Lseg;
          const Lseg5 = Lseg4 * Lseg;
          const Wx = 0.5 * (dl.qx1 + dl.qx2) * Lseg;
          const Wy = 0.5 * (dl.qy1 + dl.qy2) * Lseg;
          const Mb = 0.5 * dl.qy1 * Lseg2 + (my / 6) * Lseg3;
          const thB = (1 / 6) * dl.qy1 * Lseg3 + (my / 24) * Lseg4;
          const vB = (1 / 24) * dl.qy1 * Lseg4 + (my / 120) * Lseg5;
          intQx += Wx;
          intQy += Wy;
          intIntQy += Mb + Wy * t;
          intI2 += vB + thB * t + 0.5 * Mb * t * t + (Wy / 6) * t * t * t;
        }
      }
      return { intQx, intQy, intIntQy, intI2 };
    };

    const evalI2 = (s: number): number => {
      if (el.EI <= 0) return 0;
      const { intI2 } = evalDistLoadEffects(s);
      let ptTerm = 0;
      for (const pl of el.pointItems) {
        if (s > pl.aDist) {
          ptTerm += (pl.Py / 6) * Math.pow(s - pl.aDist, 3);
        }
      }
      let mTerm = 0;
      for (const ml of el.momentItems) {
        if (s > ml.mDist) {
          mTerm -= 0.5 * ml.M0 * Math.pow(s - ml.mDist, 2);
        }
      }
      return (-0.5 * rth1 * s * s + (rv1 / 6) * s * s * s + intI2 + ptTerm + mTerm) / el.EI - 0.5 * el.kappaTh * s * s;
    };

    const evalI1 = (s: number): number => {
      if (el.EI <= 0) return 0;
      let intDistI1 = 0;
      for (const dl of el.distItems) {
        if (s <= dl.a) continue;
        const Lseg = dl.b - dl.a;
        if (Lseg < 1e-9) continue;
        const my = (dl.qy2 - dl.qy1) / Lseg;
        if (s <= dl.b) {
          const u = s - dl.a;
          intDistI1 += (1 / 6) * dl.qy1 * u * u * u + (my / 24) * u * u * u * u;
        } else {
          const t = s - dl.b;
          const Lseg2 = Lseg * Lseg;
          const Lseg3 = Lseg2 * Lseg;
          const Lseg4 = Lseg3 * Lseg;
          const Wy = 0.5 * (dl.qy1 + dl.qy2) * Lseg;
          const Mb = 0.5 * dl.qy1 * Lseg2 + (my / 6) * Lseg3;
          const thB = (1 / 6) * dl.qy1 * Lseg3 + (my / 24) * Lseg4;
          intDistI1 += thB + Mb * t + 0.5 * Wy * t * t;
        }
      }
      let ptSlope = 0;
      for (const pl of el.pointItems) {
        if (s > pl.aDist) {
          ptSlope += 0.5 * pl.Py * Math.pow(s - pl.aDist, 2);
        }
      }
      let mSlope = 0;
      for (const ml of el.momentItems) {
        if (s > ml.mDist) {
          mSlope -= ml.M0 * (s - ml.mDist);
        }
      }
      return (-rth1 * s + 0.5 * rv1 * s * s + intDistI1 + ptSlope + mSlope) / el.EI - el.kappaTh * s;
    };

    const I2L = evalI2(el.L);
    const slopeCorr = (v2 - v1 - I2L) / el.L;
    const evalSlopeAt = (sPos: number): number => slopeCorr + evalI1(sPos);

    const stations: MemberStation[] = [];
    let mMaxN = 0;
    let mMaxV = 0;
    let mMaxM = 0;
    let mMaxDefl = 0;
    let mMaxSigma = 0;

    const area_m2 = el.member.A_cm2 * 1e-4;
    const inertia_m4 = el.member.I_cm4 * 1e-8;
    const c_m = ((el.member.h_mm ?? 200) / 2) * 1e-3;
    const fy_MPa = el.member.fy_MPa ?? 240;

    const evalShearAt = (sPos: number): number => {
      let intQyS = 0;
      for (const dl of el.distItems) {
        if (sPos <= dl.a) continue;
        const Lseg = dl.b - dl.a;
        if (Lseg < 1e-9) continue;
        if (sPos <= dl.b) {
          const u = sPos - dl.a;
          const my = (dl.qy2 - dl.qy1) / Lseg;
          intQyS += dl.qy1 * u + 0.5 * my * u * u;
        } else {
          intQyS += 0.5 * (dl.qy1 + dl.qy2) * Lseg;
        }
      }
      let ptVyS = 0;
      for (const pl of el.pointItems) {
        if (sPos > pl.aDist) ptVyS += pl.Py;
      }
      return rv1 + intQyS + ptVyS;
    };

    const rawSValues: number[] = [];
    for (let k = 0; k <= STATIONS; k++) {
      rawSValues.push((k / STATIONS) * el.L);
    }
    for (const dl of el.distItems) {
      if (dl.a > 1e-5) rawSValues.push(Math.max(0, dl.a - 1e-6), dl.a);
      if (dl.b < el.L - 1e-5) rawSValues.push(dl.b, Math.min(el.L, dl.b + 1e-6));
    }
    for (const pl of el.pointItems) {
      rawSValues.push(Math.max(0, pl.aDist - 1e-6), pl.aDist, Math.min(el.L, pl.aDist + 1e-6));
    }
    for (const ml of el.momentItems) {
      rawSValues.push(Math.max(0, ml.mDist - 1e-6), ml.mDist, Math.min(el.L, ml.mDist + 1e-6));
    }
    rawSValues.sort((a, b) => a - b);

    // Deduplicate slightly close stations before root scanning
    const baseSValues: number[] = [];
    for (const sv of rawSValues) {
      if (baseSValues.length === 0 || sv - baseSValues[baseSValues.length - 1] > 1e-8) {
        baseSValues.push(sv);
      }
    }

    // Refine exact zero-shear (V(s*) = 0) extrema inside smooth sub-intervals
    const zeroShearRoots: number[] = [];
    for (let idx = 0; idx < baseSValues.length - 1; idx++) {
      const sA = baseSValues[idx];
      const sB = baseSValues[idx + 1];
      const h = sB - sA;
      if (h <= 1e-4) continue;
      // Avoid tiny point-load discontinuity brackets (already sampled at +-1e-6)
      const hasDiscontInside =
        el.distItems.some((dl) => (dl.a > sA + 1e-6 && dl.a < sB - 1e-6) || (dl.b > sA + 1e-6 && dl.b < sB - 1e-6)) ||
        el.pointItems.some((pl) => pl.aDist > sA + 1e-6 && pl.aDist < sB - 1e-6);
      if (hasDiscontInside) continue;

      const V0 = evalShearAt(sA + 1e-7);
      const Vm = evalShearAt(sA + 0.5 * h);
      const V1 = evalShearAt(sB - 1e-7);
      const c0 = V0;
      const c1 = (-3 * V0 + 4 * Vm - V1) / h;
      const c2 = (2 * V0 - 4 * Vm + 2 * V1) / (h * h);

      const scaleRef = Math.max(1, Math.abs(V0), Math.abs(Vm), Math.abs(V1));
      if (Math.abs(c2) * h * h < 1e-9 * scaleRef) {
        if (Math.abs(c1) * h > 1e-9 * scaleRef) {
          const tRoot = -c0 / c1;
          if (tRoot > 1e-5 && tRoot < h - 1e-5) {
            zeroShearRoots.push(sA + tRoot);
          }
        }
      } else {
        const disc = c1 * c1 - 4 * c2 * c0;
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          for (const tRoot of [(-c1 - sq) / (2 * c2), (-c1 + sq) / (2 * c2)]) {
            if (tRoot > 1e-5 && tRoot < h - 1e-5) {
              zeroShearRoots.push(sA + tRoot);
            }
          }
        }
      }
    }

    // Refine exact zero-slope (theta(s*) = v'(s*) = 0) deflection extrema inside smooth sub-intervals
    const zeroSlopeRoots: number[] = [];
    if (el.member.kind === 'frame' && el.EI > 0) {
      for (let idx = 0; idx < baseSValues.length - 1; idx++) {
        const sA = baseSValues[idx];
        const sB = baseSValues[idx + 1];
        const h = sB - sA;
        if (h <= 1e-4) continue;
        const hasDiscontInside =
          el.distItems.some((dl) => (dl.a > sA + 1e-6 && dl.a < sB - 1e-6) || (dl.b > sA + 1e-6 && dl.b < sB - 1e-6)) ||
          el.pointItems.some((pl) => pl.aDist > sA + 1e-6 && pl.aDist < sB - 1e-6) ||
          el.momentItems.some((ml) => ml.mDist > sA + 1e-6 && ml.mDist < sB - 1e-6);
        if (hasDiscontInside) continue;

        const subDivs = 6;
        let prevS = sA + 1e-7;
        let prevTh = evalSlopeAt(prevS);
        for (let k = 1; k <= subDivs; k++) {
          const curS = k === subDivs ? sB - 1e-7 : sA + (k / subDivs) * h;
          const curTh = evalSlopeAt(curS);
          if (prevTh === 0) {
            zeroSlopeRoots.push(prevS);
          } else if (prevTh * curTh < 0) {
            let lo = prevS;
            let hi = curS;
            let fLo = prevTh;
            for (let it = 0; it < 36; it++) {
              const mid = 0.5 * (lo + hi);
              const fMid = evalSlopeAt(mid);
              if (fLo * fMid <= 0) {
                hi = mid;
              } else {
                lo = mid;
                fLo = fMid;
              }
            }
            const root = 0.5 * (lo + hi);
            if (root > 1e-5 && root < el.L - 1e-5) {
              zeroSlopeRoots.push(root);
            }
          }
          prevS = curS;
          prevTh = curTh;
        }
      }
    }

    const sValues = [...baseSValues, ...zeroShearRoots, ...zeroSlopeRoots].sort((a, b) => a - b);

    for (const s of sValues) {
      const { intQx, intQy, intIntQy } = evalDistLoadEffects(s);
      let ptNx = 0;
      let ptVy = 0;
      let ptM = 0;
      for (const pl of el.pointItems) {
        if (s > pl.aDist) {
          ptNx += pl.Px;
          ptVy += pl.Py;
          ptM += pl.Py * (s - pl.aDist);
        }
      }
      let mJump = 0;
      for (const ml of el.momentItems) {
        if (s > ml.mDist) {
          mJump += ml.M0;
        }
      }

      const xi = s / el.L;
      const u_s = u1 * (1 - xi) + u2 * xi;
      const v_s = v1 + evalI2(s) + slopeCorr * s;

      const N_kN = -ru1 - intQx - ptNx;
      const V_kN = rv1 + intQy + ptVy;
      const M_kNm =
        el.member.kind === 'truss'
          ? 0
          : -rth1 + rv1 * s + intIntQy + ptM - mJump + (analysisMode === 'p_delta' ? avgNForPDelta * (v_s - v1) : 0);

      const dx_m = el.c * u_s - el.s * v_s;
      const dy_m = el.s * u_s + el.c * v_s;
      const vLocal_mm = v_s * 1000;

      const sigmaAxial_MPa = Math.abs(N_kN) / area_m2 / 1000;
      const sigmaBend_MPa = inertia_m4 > 0 ? (Math.abs(M_kNm) * c_m) / inertia_m4 / 1000 : 0;
      const sigmaMax_MPa = sigmaAxial_MPa + sigmaBend_MPa;

      maxDisp_mm = Math.max(maxDisp_mm, Math.hypot(dx_m * 1000, dy_m * 1000));
      mMaxN = Math.max(mMaxN, Math.abs(N_kN));
      mMaxV = Math.max(mMaxV, Math.abs(V_kN));
      mMaxM = Math.max(mMaxM, Math.abs(M_kNm));
      mMaxDefl = Math.max(mMaxDefl, Math.abs(vLocal_mm));
      mMaxSigma = Math.max(mMaxSigma, sigmaMax_MPa);

      stations.push({
        s,
        x: n1.x + el.c * s,
        y: n1.y + el.s * s,
        dx_m,
        dy_m,
        vLocal_mm,
        N_kN,
        V_kN,
        M_kNm,
        sigmaMax_MPa,
      });
    }

    const isRcElastic =
      el.member.materialClass === 'educational_rc_elastic' ||
      el.member.sectionName === 'RC_3050' ||
      (el.member.fy_MPa !== undefined && el.member.fy_MPa <= 0);
    const stressCheckKind: MemberResult['stressCheckKind'] = isRcElastic
      ? 'rc_elastic_only_unchecked'
      : 'elastic_ref_ratio';
    const utilPct = isRcElastic ? 0 : (mMaxSigma / Math.max(1, fy_MPa)) * 100;

    maxAbsN_kN = Math.max(maxAbsN_kN, mMaxN);
    maxAbsV_kN = Math.max(maxAbsV_kN, mMaxV);
    maxAbsM_kNm = Math.max(maxAbsM_kNm, mMaxM);
    maxStress_MPa = Math.max(maxStress_MPa, mMaxSigma);
    if (!isRcElastic) {
      maxUtilizationPct = Math.max(maxUtilizationPct, utilPct);
    }

    const midStation = stations[Math.floor(stations.length / 2)];
    const axialStress_MPa = midStation ? midStation.N_kN / area_m2 / 1000 : 0;

    memberResults.push({
      memberId: el.member.id,
      label: el.member.label,
      startId: el.member.startId,
      endId: el.member.endId,
      length_m: el.L,
      angleDeg: (Math.atan2(el.s, el.c) * 180) / Math.PI,
      endForcesLocal: [rLocal[0], rLocal[1], rLocal[2], rLocal[3], rLocal[4], rLocal[5]],
      maxAbsN_kN: mMaxN,
      maxAbsV_kN: mMaxV,
      maxAbsM_kNm: mMaxM,
      maxLocalDefl_mm: mMaxDefl,
      axialStress_MPa,
      maxCombinedStress_MPa: mMaxSigma,
      utilizationPct: utilPct,
      stressCheckKind,
      stations,
    });
  }

  // Global static equilibrium verification (using deformed nodal coords in P-Delta mode)
  let sumFx = 0;
  let sumFy = 0;
  let sumMz = 0;
  model.nodes.forEach((n, idx) => {
    const nr = nodeResults[n.id];
    const fxTotal = n.fx_kN + nr.rx_kN;
    const fyTotal = n.fy_kN + nr.ry_kN;
    const xArm = analysisMode === 'p_delta' ? n.x + dGlobal[idx * 3] : n.x;
    const yArm = analysisMode === 'p_delta' ? n.y + dGlobal[idx * 3 + 1] : n.y;
    sumFx += fxTotal;
    sumFy += fyTotal;
    sumMz += n.mz_kNm + nr.rmz_kNm + xArm * fyTotal - yArm * fxTotal;
  });

  for (const el of elements) {
    const n1 = model.nodes[el.n1Idx];
    const n2 = model.nodes[el.n2Idx];
    const u1x = analysisMode === 'p_delta' ? dGlobal[el.n1Idx * 3] : 0;
    const u1y = analysisMode === 'p_delta' ? dGlobal[el.n1Idx * 3 + 1] : 0;
    const u2x = analysisMode === 'p_delta' ? dGlobal[el.n2Idx * 3] : 0;
    const u2y = analysisMode === 'p_delta' ? dGlobal[el.n2Idx * 3 + 1] : 0;

    for (const dl of el.distItems) {
      const Lseg = dl.b - dl.a;
      const wTot = Lseg * 0.5 * (dl.w1 + dl.w2);
      const Fwx = wTot * dl.wGx;
      const Fwy = wTot * dl.wGy;
      const x1a = n1.x + u1x + ((n2.x + u2x - (n1.x + u1x)) * dl.a) / el.L;
      const y1a = n1.y + u1y + ((n2.y + u2y - (n1.y + u1y)) * dl.a) / el.L;
      const cxDef = (n2.x + u2x - (n1.x + u1x)) / el.L;
      const syDef = (n2.y + u2y - (n1.y + u1y)) / el.L;
      const intU_w = Lseg * Lseg * ((dl.w1 + 2 * dl.w2) / 6);
      const Mz_w =
        x1a * Fwy -
        y1a * Fwx +
        (cxDef * dl.wGy - syDef * dl.wGx) * intU_w;
      sumFx += Fwx;
      sumFy += Fwy;
      sumMz += Mz_w;
    }

    for (const pl of el.pointItems) {
      const Fpx = pl.p * pl.pGx;
      const Fpy = pl.p * pl.pGy;
      const tP = pl.aDist / el.L;
      const xP = n1.x + u1x + (n2.x + u2x - (n1.x + u1x)) * tP;
      const yP = n1.y + u1y + (n2.y + u2y - (n1.y + u1y)) * tP;
      sumFx += Fpx;
      sumFy += Fpy;
      sumMz += xP * Fpy - yP * Fpx;
    }

    for (const ml of el.momentItems) {
      sumMz += ml.M0;
    }
  }

  // Static determinacy degree for planar frame/truss: Ds = 3*m + r - 3*j - releases
  const activeJointEqs = model.nodes.reduce(
    (acc, _, i) => acc + (nodeHasRotStiff[i] ? 3 : 2),
    0
  );
  const memberUnknowns = elements.reduce(
    (acc, el) =>
      acc + (el.effReleaseStart && el.effReleaseEnd ? 1 : el.effReleaseStart || el.effReleaseEnd ? 2 : 3),
    0
  );
  const indeterminacyDeg = memberUnknowns + reactionCount - activeJointEqs;

  return {
    ok: true,
    warningsFa,
    warningsEn,
    analysisScope: buildAnalysisScope(analysisMode, pDeltaIters, pDeltaConverged),
    dofCount: ndof,
    freeDofCount: freeDofs.length,
    reactionCount,
    indeterminacyDeg,
    nodeResults,
    memberResults,
    maxDisp_mm,
    maxAbsN_kN,
    maxAbsV_kN,
    maxAbsM_kNm,
    maxStress_MPa,
    maxUtilizationPct,
    sumFxResidual_kN: sumFx,
    sumFyResidual_kN: sumFy,
    sumMzResidual_kNm: sumMz,
  };
}

export const FRAME_2D_PRESETS: FrameModel[] = [
  {
    id: 'portal_frame',
    titleFa: 'قاب پورتال یک‌دهانه (باد + بار گسترده)',
    titleEn: 'Single-Bay Portal Frame (Wind + Roof UDL)',
    descFa: 'قاب صلب فولادی با تکیه‌گاه گیردار در چپ و مفصل در راست تحت نیروی جانبی باد $F_x$ و بار سقف $w$.',
    descEn: 'Steel rigid frame (fixed left base, pinned right base) under lateral wind load $F_x$ and roof UDL $w$.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 25, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 6, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 6, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 3690, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45.9, I_cm4: 5790, wGrav_kNm: 18, pGrav_kN: 20, pRatio: 0.5, h_mm: 270, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 3690, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
    ],
  },
  {
    id: 'warren_truss',
    titleFa: 'خرپای وارن پل ۶ گره‌ای (اعضای محوری خالص)',
    titleEn: '6-Node Warren Bridge Truss (Pure Axial)',
    descFa: 'خرپای مثلثی متقارن با تکیه‌گاه مفصل و غلتک تحت بارگذاری گره‌ای پایین؛ نمایش دقیق نیروهای کششی و فشاری.',
    descEn: 'Symmetric Warren truss on pin-roller supports under bottom-chord joint loads showing exact tension & compression forces.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: -60, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 8, y: 0, support: 'free', fx_kN: 0, fy_kN: -80, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 12, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 2, y: 3, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N6', label: 'F', x: 6, y: 3, support: 'free', fx_kN: 15, fy_kN: -30, mz_kNm: 0 },
      { id: 'N7', label: 'G', x: 10, y: 3, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M4', label: 'EF', startId: 'N5', endId: 'N6', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M5', label: 'FG', startId: 'N6', endId: 'N7', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 160, fy_MPa: 240 },
      { id: 'M6', label: 'AE', startId: 'N1', endId: 'N5', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M7', label: 'EB', startId: 'N5', endId: 'N2', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M8', label: 'BF', startId: 'N2', endId: 'N6', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M9', label: 'FC', startId: 'N6', endId: 'N3', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M10', label: 'CG', startId: 'N3', endId: 'N7', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
      { id: 'M11', label: 'GD', startId: 'N7', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 25, I_cm4: 400, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
    ],
  },
  {
    id: 'gable_roof',
    titleFa: 'سوله شیروانی صنعتی (بار برف + باد جانبی)',
    titleEn: 'Industrial Gable Roof Frame (Snow + Wind)',
    descFa: 'سوله دو شیب با بار گسترده افقی باد روی ستون بادگیر و بار برف عمود بر سقف شیب‌دار.',
    descEn: 'Pitched gable steel shed with horizontal distributed wind pressure on left column and gravity snow load on rafters.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 5, y: 6, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 10, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 10, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 8360, wGrav_kNm: 8, wEnd_kNm: 14, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 39.1, I_cm4: 3890, wGrav_kNm: 14, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 39.1, I_cm4: 3890, wGrav_kNm: 14, wDir: 'gravity', pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M4', label: 'DE', startId: 'N4', endId: 'N5', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 53.8, I_cm4: 8360, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
    ],
  },
  {
    id: 'continuous_beam',
    titleFa: 'تیر ممتد دو دهانه نامعین استاتیکی',
    titleEn: '2-Span Indeterminate Continuous Beam',
    descFa: 'مقایسه مستقیم با فصل ۱۱: یک تکیه‌گاه گیردار در انتها و دو دهانه نامعین تحت بار گسترده و متمرکز.',
    descEn: 'Direct link to Ch. 11: statically indeterminate continuous beam with propped/fixed supports and mixed loads.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 5, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 9, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 8350, wGrav_kNm: 16, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 60, I_cm4: 8350, wGrav_kNm: 10, pGrav_kN: 35, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
    ],
  },
  {
    id: 'gerber_hinge_beam',
    titleFa: 'تیر گربر با مفصل داخلی (M_H = 0)',
    titleEn: 'Gerber Beam with Internal Hinge (M_H = 0)',
    descFa: 'آزادسازی لنگر خمشی در مفصل میانی $H$؛ لنگر در مفصل دقیقاً صفر می‌شود و بار کنسول به تکیه‌گاه مجاور منتقل می‌گردد.',
    descEn: 'Internal moment release at hinge $H$ enforces $M_H = 0$ and cleanly shows cantilever shear transfer.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'H', x: 4, y: 0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'C', x: 10, y: 0, support: 'free', fx_kN: 0, fy_kN: -20, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AH', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: true, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M2', label: 'HB', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 12, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M3', label: 'BC', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
    ],
  },
  {
    id: 'cantilever_bracket',
    titleFa: 'براکت L-شکل طره‌ای (کاربرد مکانیک)',
    titleEn: 'Cantilever L-Bracket Frame (Mechanical)',
    descFa: 'ستون گیردار متصل به بازوی افقی و دستک مایل برای تحمل بار جرثقیل کارگاهی.',
    descEn: 'Fixed mast with horizontal jib arm and inclined brace supporting a workshop crane load.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 2.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 4.0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 3.5, y: 4.0, support: 'free', fx_kN: 10, fy_kN: -45, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 9000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 9000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 300, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45, I_cm4: 5500, wGrav_kNm: 5, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
      { id: 'M4', label: 'BD', startId: 'N2', endId: 'N4', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 24, I_cm4: 300, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 140, fy_MPa: 240 },
    ],
  },
  {
    id: 'hydrostatic_wall',
    titleFa: 'دیوار حایل تحت فشار مثلثی آب و خاک',
    titleEn: 'Retaining Wall (Triangular Hydrostatic Load)',
    descFa: 'تحلیل دیوار حایل با بار گسترده خطی از $0$ در تاج تا $40\\text{ kN/m}$ در پای دیوار و بند مهاربند میانی.',
    descEn: 'Propped retaining wall under triangular lateral pressure from $0$ at crest to $40\\text{ kN/m}$ at base.',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 0, y: 4, support: 'roller_x', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 5.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AB', startId: 'N1', endId: 'N2', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 25, A_cm2: 1500, I_cm4: 312500, wGrav_kNm: 40, wEnd_kNm: 10, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, sectionName: 'RC_3050', h_mm: 500, fy_MPa: 0, materialClass: 'educational_rc_elastic' },
      { id: 'M2', label: 'BC', startId: 'N2', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 25, A_cm2: 1500, I_cm4: 312500, wGrav_kNm: 10, wEnd_kNm: 0, wDir: 'global_x', pGrav_kN: 0, pRatio: 0.5, sectionName: 'RC_3050', h_mm: 500, fy_MPa: 0, materialClass: 'educational_rc_elastic' },
    ],
  },
  {
    id: 'two_story_frame',
    titleFa: 'قاب دوطبقه نامتقارن تحت زلزله و بار ثقلی',
    titleEn: '2-Story Asymmetric Frame (Lateral + Gravity)',
    descFa: 'مدل قاب ساختمانی دوطبقه با بار جانبی در تراز طبقات و بار گسترده سقف‌ها؛ نامعینی درجه ۶.',
    descEn: '2-story building frame under lateral story shear forces and gravity floor loads (6× indeterminate).',
    nodes: [
      { id: 'N1', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N2', label: 'B', x: 5, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N3', label: 'C', x: 0, y: 3.5, support: 'free', fx_kN: 20, fy_kN: 0, mz_kNm: 0 },
      { id: 'N4', label: 'D', x: 5, y: 3.5, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'N5', label: 'E', x: 0, y: 7.0, support: 'free', fx_kN: 30, fy_kN: 0, mz_kNm: 0 },
      { id: 'N6', label: 'F', x: 5, y: 7.0, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ],
    members: [
      { id: 'M1', label: 'AC', startId: 'N1', endId: 'N3', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 8500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 280, fy_MPa: 240 },
      { id: 'M2', label: 'BD', startId: 'N2', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 65, I_cm4: 8500, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 280, fy_MPa: 240 },
      { id: 'M3', label: 'CD', startId: 'N3', endId: 'N4', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 50, I_cm4: 6200, wGrav_kNm: 22, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M4', label: 'CE', startId: 'N3', endId: 'N5', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 55, I_cm4: 7000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M5', label: 'DF', startId: 'N4', endId: 'N6', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 55, I_cm4: 7000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5, h_mm: 260, fy_MPa: 240 },
      { id: 'M6', label: 'EF', startId: 'N5', endId: 'N6', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 45, I_cm4: 5400, wGrav_kNm: 14, pGrav_kN: 0, pRatio: 0.5, h_mm: 240, fy_MPa: 240 },
    ],
  },
];
