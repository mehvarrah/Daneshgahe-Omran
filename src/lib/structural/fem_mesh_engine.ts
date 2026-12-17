/**
 * Phase 11 Pure TypeScript Computation Engine:
 * Finite Element Method (FEM) Discretization, Shape Functions, h-Refinement Mesh Convergence
 * & Software Workflow Cross-Audit (Topics 137–160, Virtual Lab #21).
 *
 * Units: SI (m, mm, kN, kN·m, MPa, GPa, kN/m).
 * Reuses solveFrame2D directly from frame2d_engine.ts for cross-verification without duplicating solvers.
 */

import {
  solveFrame2D,
  type FrameMember,
  type FrameNode,
  type FrameSolveResult,
} from './frame2d_engine';

export type BarFemPresetId = 'uniform_udl_axial' | 'tapered_tip_load';
export type BeamFemPresetId = 'cantilever_udl' | 'cantilever_triangular' | 'propped_udl';
export type BeamFemLoadMode = 'consistent_hermite' | 'lumped_nodal';
export type SoftwareBenchmarkId = 'cont_beam_2span' | 'truss_5bar' | 'portal_2story_lateral';

// ============================================================================
// MODULE A: 1D Axial Bar FEM, Shape Functions & Strain Energy (Lab #21A)
// ============================================================================

export interface BarFemInput {
  preset: BarFemPresetId;
  numElements: number; // 1..20
  length_m: number;
  E_GPa: number;
  area0_cm2: number;
  loadIntensity_kN_or_kNm: number; // q0 (kN/m) for uniform_udl_axial, Tip P (kN) for tapered_tip_load
}

export interface BarSamplePoint {
  x_m: number;
  uExact_mm: number;
  uFem_mm: number;
  stressExact_MPa: number;
  stressFem_MPa: number;
}

export interface BarConvergenceRow {
  nElem: number;
  dofCount: number;
  tipDispFem_mm: number;
  tipErrorPct: number;
  strainEnergyFem_J: number;
  energyErrorPct: number;
}

export interface BarFemResult {
  preset: BarFemPresetId;
  numElements: number;
  tipDispExact_mm: number;
  tipDispFem_mm: number;
  tipDispErrorPct: number;
  rootStressExact_MPa: number;
  rootStressFem_MPa: number;
  strainEnergyExact_J: number;
  strainEnergyFem_J: number;
  energyErrorPct: number;
  nodalDisplacements_mm: number[];
  elementStresses_MPa: number[];
  profileSamples: BarSamplePoint[];
  convergenceSweep: BarConvergenceRow[];
}

function solveTridiagonal(a: number[], b: number[], c: number[], d: number[]): number[] {
  const n = d.length;
  if (n === 0) return [];
  const cp = new Array<number>(n).fill(0);
  const dp = new Array<number>(n).fill(0);
  const x = new Array<number>(n).fill(0);

  const b0 = Math.abs(b[0]) > 1e-15 ? b[0] : 1e-15;
  cp[0] = c[0] / b0;
  dp[0] = d[0] / b0;

  for (let i = 1; i < n; i++) {
    const denom = b[i] - a[i] * cp[i - 1];
    const safeDenom = Math.abs(denom) > 1e-15 ? denom : 1e-15;
    cp[i] = i < n - 1 ? c[i] / safeDenom : 0;
    dp[i] = (d[i] - a[i] * dp[i - 1]) / safeDenom;
  }

  x[n - 1] = dp[n - 1];
  for (let i = n - 2; i >= 0; i--) {
    x[i] = dp[i] - cp[i] * x[i + 1];
  }
  return x;
}

function runBarSingleMesh(
  preset: BarFemPresetId,
  nElem: number,
  L: number,
  E_kNm2: number,
  A0_m2: number,
  loadVal: number
): {
  uNodes_m: number[];
  elemStress_MPa: number[];
  strainEnergy_J: number;
} {
  const N = Math.max(1, Math.min(24, Math.round(nElem)));
  const h = L / N;

  // Nodes 0..N; u[0] = 0 constrained. Free DOFs are 1..N (size N)
  const diag = new Array<number>(N).fill(0);
  const sub = new Array<number>(N).fill(0);
  const sup = new Array<number>(N).fill(0);
  const rhs = new Array<number>(N).fill(0);
  const keList: number[] = [];
  const xMidList: number[] = [];

  for (let e = 0; e < N; e++) {
    const x1 = e * h;
    const x2 = (e + 1) * h;
    const xMid = 0.5 * (x1 + x2);
    xMidList.push(xMid);
    const Ae = preset === 'tapered_tip_load' ? A0_m2 * (1 - 0.5 * (xMid / L)) : A0_m2;
    const ke = (E_kNm2 * Ae) / h; // kN/m
    keList.push(ke);

    // Consistent nodal loads for uniform axial body load q0: [q0*h/2, q0*h/2]
    const f1 = preset === 'uniform_udl_axial' ? 0.5 * loadVal * h : 0;
    const f2 = preset === 'uniform_udl_axial' ? 0.5 * loadVal * h : e === N - 1 ? loadVal : 0;

    // Global indices e and e+1; index 0 is fixed
    if (e > 0) {
      const idx1 = e - 1;
      const idx2 = e;
      diag[idx1] += ke;
      diag[idx2] += ke;
      sup[idx1] -= ke;
      sub[idx2] -= ke;
      rhs[idx1] += f1;
      rhs[idx2] += f2;
    } else {
      // Node 0 fixed, only node 1 (index 0 in reduced system) is active
      diag[0] += ke;
      rhs[0] += f2;
    }
  }

  const uFree = solveTridiagonal(sub, diag, sup, rhs);
  const uNodes_m = [0, ...uFree];

  const elemStress_MPa: number[] = [];
  let strainEnergy_kNm = 0;
  for (let e = 0; e < N; e++) {
    const du = uNodes_m[e + 1] - uNodes_m[e];
    const strain = du / h;
    const stress_kPa = E_kNm2 * strain;
    elemStress_MPa.push(stress_kPa / 1000);
    strainEnergy_kNm += 0.5 * keList[e] * du * du;
  }

  return {
    uNodes_m,
    elemStress_MPa,
    strainEnergy_J: strainEnergy_kNm * 1000,
  };
}

export function solveBarFemConvergence(raw: BarFemInput): BarFemResult {
  const N = Math.max(1, Math.min(20, Math.round(raw.numElements)));
  const L = Math.max(0.5, Math.min(20, Number.isFinite(raw.length_m) ? raw.length_m : 4.0));
  const E_GPa = Math.max(10, Math.min(400, Number.isFinite(raw.E_GPa) ? raw.E_GPa : 200));
  const A0_cm2 = Math.max(5, Math.min(500, Number.isFinite(raw.area0_cm2) ? raw.area0_cm2 : 40));
  const loadVal = Math.max(1, Math.min(500, Number.isFinite(raw.loadIntensity_kN_or_kNm) ? raw.loadIntensity_kN_or_kNm : 50));

  const E_kNm2 = E_GPa * 1e6;
  const A0_m2 = A0_cm2 * 1e-4;

  // Exact analytical displacement (m) and stress (MPa)
  const evalExact = (x: number) => {
    if (raw.preset === 'uniform_udl_axial') {
      const u_m = (loadVal / (E_kNm2 * A0_m2)) * (L * x - 0.5 * x * x);
      const stress_MPa = (loadVal * (L - x)) / A0_m2 / 1000;
      return { u_m, stress_MPa };
    }
    // Tapered bar A(x) = A0 * (1 - 0.5 * x / L), tip load P = loadVal
    const ratio = Math.min(0.499999, 0.5 * (x / L));
    const u_m = ((loadVal * L) / (0.5 * E_kNm2 * A0_m2)) * Math.log(1 / (1 - ratio));
    const Ax = A0_m2 * (1 - 0.5 * (x / L));
    const stress_MPa = loadVal / Ax / 1000;
    return { u_m, stress_MPa };
  };

  // Exact strain energy U = 0.5 * int_0^L N(x)^2 / (EA(x)) dx (J)
  let strainEnergyExact_J = 0;
  if (raw.preset === 'uniform_udl_axial') {
    // N(x) = q0*(L-x) -> U = q0^2 L^3 / (6 E A0) [kN*m] * 1000
    strainEnergyExact_J = ((loadVal * loadVal * Math.pow(L, 3)) / (6 * E_kNm2 * A0_m2)) * 1000;
  } else {
    // Tip load P on tapered bar: U = 0.5 * P * u_tip_exact
    strainEnergyExact_J = 0.5 * loadVal * evalExact(L).u_m * 1000;
  }

  const tipExact = evalExact(L);
  const rootExact = evalExact(0);

  const curMesh = runBarSingleMesh(raw.preset, N, L, E_kNm2, A0_m2, loadVal);
  const tipFem_mm = curMesh.uNodes_m[N] * 1000;
  const tipExact_mm = tipExact.u_m * 1000;
  const tipErrPct = tipExact_mm > 1e-9 ? (Math.abs(tipFem_mm - tipExact_mm) / tipExact_mm) * 100 : 0;
  const energyErrPct =
    strainEnergyExact_J > 1e-9
      ? (Math.abs(curMesh.strainEnergy_J - strainEnergyExact_J) / strainEnergyExact_J) * 100
      : 0;

  // Build dense sampling (61 points) for plotting staircase stress & piecewise-linear displacement
  const profileSamples: BarSamplePoint[] = [];
  const h = L / N;
  const ptsCount = 60;
  for (let i = 0; i <= ptsCount; i++) {
    const x = (i / ptsCount) * L;
    const ex = evalExact(x);
    const eIdx = Math.min(N - 1, Math.floor(x / h));
    const xi = Math.max(0, Math.min(1, (x - eIdx * h) / h));
    const uFem_m = (1 - xi) * curMesh.uNodes_m[eIdx] + xi * curMesh.uNodes_m[eIdx + 1];
    profileSamples.push({
      x_m: x,
      uExact_mm: ex.u_m * 1000,
      uFem_mm: uFem_m * 1000,
      stressExact_MPa: ex.stress_MPa,
      stressFem_MPa: curMesh.elemStress_MPa[eIdx],
    });
  }

  const sweepCounts = [1, 2, 3, 4, 6, 8, 12, 16, 20];
  if (!sweepCounts.includes(N)) {
    sweepCounts.push(N);
    sweepCounts.sort((a, b) => a - b);
  }
  const convergenceSweep: BarConvergenceRow[] = sweepCounts.map((cnt) => {
    const res = runBarSingleMesh(raw.preset, cnt, L, E_kNm2, A0_m2, loadVal);
    const uTip = res.uNodes_m[cnt] * 1000;
    const tErr = tipExact_mm > 1e-9 ? (Math.abs(uTip - tipExact_mm) / tipExact_mm) * 100 : 0;
    const eErr =
      strainEnergyExact_J > 1e-9
        ? (Math.abs(res.strainEnergy_J - strainEnergyExact_J) / strainEnergyExact_J) * 100
        : 0;
    return {
      nElem: cnt,
      dofCount: cnt,
      tipDispFem_mm: uTip,
      tipErrorPct: tErr,
      strainEnergyFem_J: res.strainEnergy_J,
      energyErrorPct: eErr,
    };
  });

  return {
    preset: raw.preset,
    numElements: N,
    tipDispExact_mm: tipExact_mm,
    tipDispFem_mm: tipFem_mm,
    tipDispErrorPct: tipErrPct,
    rootStressExact_MPa: rootExact.stress_MPa,
    rootStressFem_MPa: curMesh.elemStress_MPa[0],
    strainEnergyExact_J,
    strainEnergyFem_J: curMesh.strainEnergy_J,
    energyErrorPct: energyErrPct,
    nodalDisplacements_mm: curMesh.uNodes_m.map((u) => u * 1000),
    elementStresses_MPa: curMesh.elemStress_MPa,
    profileSamples,
    convergenceSweep,
  };
}

/**
 * Evaluates Hermite cubic beam shape functions N1..N4 and linear bar N1..N2 on xi in [0, 1]
 */
export function evalShapeFunctions(xi: number) {
  const t = Math.max(0, Math.min(1, xi));
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    xi: t,
    barN1: 1 - t,
    barN2: t,
    hermiteN1: 1 - 3 * t2 + 2 * t3,
    hermiteN2_divL: t - 2 * t2 + t3,
    hermiteN3: 3 * t2 - 2 * t3,
    hermiteN4_divL: -t2 + t3,
  };
}

// ============================================================================
// MODULE B: Euler-Bernoulli Hermite Beam Mesh Convergence + Frame2D Cross-Audit
// ============================================================================

export interface BeamFemInput {
  preset: BeamFemPresetId;
  loadMode: BeamFemLoadMode;
  numElements: number; // 1..20
  length_m: number;
  E_GPa: number;
  I_cm4: number;
  w0_kNm: number;
}

export interface BeamProfilePoint {
  x_m: number;
  deflectionExact_mm: number;
  deflectionFem_mm: number;
  momentExact_kNm: number;
  momentFem_kNm: number;
}

export interface BeamConvergencePoint {
  nElem: number;
  dofCount: number;
  deflectionFem_mm: number;
  deflectionErrorPct: number;
  maxMomentFem_kNm: number;
  momentErrorPct: number;
}

export interface BeamFemResult {
  preset: BeamFemPresetId;
  loadMode: BeamFemLoadMode;
  numElements: number;
  exactTipOrMidDisp_mm: number;
  femTipOrMidDisp_mm: number;
  dispErrorPct: number;
  exactMaxMoment_kNm: number;
  femMaxMoment_kNm: number;
  momentErrorPct: number;
  frame2dParityDisp_mm: number;
  frame2dParityMoment_kNm: number;
  profileSamples: BeamProfilePoint[];
  convergenceSweep: BeamConvergencePoint[];
}

function solveDenseSymmetricLinear(K: number[][], F: number[]): number[] {
  const n = F.length;
  if (n === 0) return [];
  const A = K.map((row, i) => [...row, F[i]]);
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[maxRow][i])) maxRow = r;
    }
    if (maxRow !== i) {
      const tmp = A[i];
      A[i] = A[maxRow];
      A[maxRow] = tmp;
    }
    const piv = Math.abs(A[i][i]) > 1e-14 ? A[i][i] : 1e-14;
    for (let r = i + 1; r < n; r++) {
      const factor = A[r][i] / piv;
      for (let c = i; c <= n; c++) {
        A[r][c] -= factor * A[i][c];
      }
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = A[i][n];
    for (let c = i + 1; c < n; c++) sum -= A[i][c] * x[c];
    x[i] = sum / (Math.abs(A[i][i]) > 1e-14 ? A[i][i] : 1e-14);
  }
  return x;
}

function runBeamSingleMesh(
  preset: BeamFemPresetId,
  loadMode: BeamFemLoadMode,
  nElem: number,
  L: number,
  EI: number,
  w0: number
): {
  vNodes: number[];
  tNodes: number[];
  elemMStart: number[];
  elemMEnd: number[];
  maxAbsMoment: number;
  keyDisp_m: number;
} {
  const N = Math.max(1, Math.min(20, Math.round(nElem)));
  const h = L / N;
  const totalDof = 2 * (N + 1);
  const K = Array.from({ length: totalDof }, () => new Array<number>(totalDof).fill(0));
  const F = new Array<number>(totalDof).fill(0);

  // Assemble Euler-Bernoulli 4x4 beam elements
  const c1 = (12 * EI) / (h * h * h);
  const c2 = (6 * EI) / (h * h);
  const c3 = (4 * EI) / h;
  const c4 = (2 * EI) / h;
  const ke = [
    [c1, c2, -c1, c2],
    [c2, c3, -c2, c4],
    [-c1, -c2, c1, -c2],
    [c2, c4, -c2, c3],
  ];

  const elemFemLoad: number[][] = [];
  for (let e = 0; e < N; e++) {
    const x1 = e * h;
    const x2 = (e + 1) * h;
    // Distributed load w(x) downward -> negative y load
    const wa = preset === 'cantilever_triangular' ? w0 * (x1 / L) : w0;
    const wb = preset === 'cantilever_triangular' ? w0 * (x2 / L) : w0;
    const wAvg = 0.5 * (wa + wb);

    let fe: number[];
    if (loadMode === 'lumped_nodal') {
      // Nodal lumped force without consistent fixed-end moments -> shows classic mesh convergence O(1/N^2)
      fe = [-(0.35 * wa + 0.15 * wb) * h, 0, -(0.15 * wa + 0.35 * wb) * h, 0];
    } else {
      // Consistent Hermite work-equivalent load vector for trapezoidal load on [0, h]
      // f1 = -(7wa + 3wb)*h/20, m1 = -(3wa + 2wb)*h^2/60, f2 = -(3wa + 7wb)*h/20, m2 = +(2wa + 3wb)*h^2/60
      fe = [
        -((7 * wa + 3 * wb) * h) / 20,
        -((3 * wa + 2 * wb) * h * h) / 60,
        -((3 * wa + 7 * wb) * h) / 20,
        +((2 * wa + 3 * wb) * h * h) / 60,
      ];
    }
    elemFemLoad.push(fe);

    const idx = [2 * e, 2 * e + 1, 2 * (e + 1), 2 * (e + 1) + 1];
    for (let r = 0; r < 4; r++) {
      F[idx[r]] += fe[r];
      for (let c = 0; c < 4; c++) {
        K[idx[r]][idx[c]] += ke[r][c];
      }
    }
  }

  // Constrained DOFs: Node 0 fixed (v0=0, theta0=0); if propped_udl, Node N has v_N = 0
  const fixed = new Set<number>([0, 1]);
  if (preset === 'propped_udl') fixed.add(2 * N);

  const freeDofs: number[] = [];
  for (let d = 0; d < totalDof; d++) {
    if (!fixed.has(d)) freeDofs.push(d);
  }
  const Kred = freeDofs.map((r) => freeDofs.map((c) => K[r][c]));
  const Fred = freeDofs.map((r) => F[r]);
  const uFree = solveDenseSymmetricLinear(Kred, Fred);

  const uAll = new Array<number>(totalDof).fill(0);
  freeDofs.forEach((d, k) => {
    uAll[d] = uFree[k];
  });

  const vNodes: number[] = [];
  const tNodes: number[] = [];
  for (let i = 0; i <= N; i++) {
    vNodes.push(uAll[2 * i]);
    tNodes.push(uAll[2 * i + 1]);
  }

  // Element end bending moments using Hermite curvature (minus consistent FEM if consistent mode)
  // Using Euler-Bernoulli convention: M = EI * v''(x) -> sagging positive, hogging negative
  const elemMStart: number[] = [];
  const elemMEnd: number[] = [];
  let maxAbsMoment = 0;
  for (let e = 0; e < N; e++) {
    const v1 = vNodes[e];
    const th1 = tNodes[e];
    const v2 = vNodes[e + 1];
    const th2 = tNodes[e + 1];
    // v''(0) = (-6v1 - 4h*th1 + 6v2 - 2h*th2)/h^2; v''(h) = (6v1 + 2h*th1 - 6v2 + 4h*th2)/h^2
    const mStart = (EI / (h * h)) * (-6 * v1 - 4 * h * th1 + 6 * v2 - 2 * h * th2);
    const mEnd = (EI / (h * h)) * (6 * v1 + 2 * h * th1 - 6 * v2 + 4 * h * th2);
    elemMStart.push(mStart);
    elemMEnd.push(mEnd);
    maxAbsMoment = Math.max(maxAbsMoment, Math.abs(mStart), Math.abs(mEnd));
  }

  // Key displacement: tip for cantilevers, midspan (or max sag around 0.5785L) for propped_udl
  let keyDisp_m = Math.abs(vNodes[N]);
  if (preset === 'propped_udl') {
    const midIdx = Math.floor(N / 2);
    if (N % 2 === 0) {
      keyDisp_m = Math.abs(vNodes[midIdx]);
    } else {
      // Interpolate at x = 0.5L inside middle element using Hermite shape functions
      const e = midIdx;
      const xi = 0.5;
      const sf = evalShapeFunctions(xi);
      const vMid =
        sf.hermiteN1 * vNodes[e] +
        sf.hermiteN2_divL * h * tNodes[e] +
        sf.hermiteN3 * vNodes[e + 1] +
        sf.hermiteN4_divL * h * tNodes[e + 1];
      keyDisp_m = Math.abs(vMid);
    }
  }

  return { vNodes, tNodes, elemMStart, elemMEnd, maxAbsMoment, keyDisp_m };
}

export function solveBeamFemConvergence(raw: BeamFemInput): BeamFemResult {
  const N = Math.max(1, Math.min(20, Math.round(raw.numElements)));
  const L = Math.max(1, Math.min(16, Number.isFinite(raw.length_m) ? raw.length_m : 6.0));
  const E_GPa = Math.max(10, Math.min(400, Number.isFinite(raw.E_GPa) ? raw.E_GPa : 200));
  const I_cm4 = Math.max(500, Math.min(200000, Number.isFinite(raw.I_cm4) ? raw.I_cm4 : 8360));
  const w0 = Math.max(1, Math.min(120, Number.isFinite(raw.w0_kNm) ? raw.w0_kNm : 20));

  const E_kNm2 = E_GPa * 1e6;
  const I_m4 = I_cm4 * 1e-8;
  const EI = E_kNm2 * I_m4; // kN·m²

  const evalExactBeam = (x: number) => {
    const u = Math.max(0, Math.min(L, x));
    if (raw.preset === 'cantilever_udl') {
      // Downward deflection positive magnitude here for plotting v(x) <= 0
      const v_m = -(w0 * u * u * (6 * L * L - 4 * L * u + u * u)) / (24 * EI);
      const M_kNm = -0.5 * w0 * (L - u) * (L - u);
      return { v_m, M_kNm };
    }
    if (raw.preset === 'cantilever_triangular') {
      // w(x) = w0 * x / L (0 at root, w0 at tip)
      // V(x) = -w0*(L^2 - x^2)/(2L), M(x) = -w0*(2L^3 - 3L^2*x + x^3)/(6L)
      const M_kNm = -(w0 * (2 * Math.pow(L, 3) - 3 * L * L * u + Math.pow(u, 3))) / (6 * L);
      const v_m =
        -(w0 * u * u * (10 * Math.pow(L, 3) - 5 * L * L * u + Math.pow(u, 3))) / (120 * EI * L);
      return { v_m, M_kNm };
    }
    // propped_udl: fixed at x=0, roller at x=L -> R_B = 3*w0*L/8, M_A = -w0*L^2/8
    const RB = (3 * w0 * L) / 8;
    const RA = (5 * w0 * L) / 8;
    const MA = -(w0 * L * L) / 8;
    const M_kNm = MA + RA * u - 0.5 * w0 * u * u;
    const v_m = (MA * u * u * 0.5 + (RA * Math.pow(u, 3)) / 6 - (w0 * Math.pow(u, 4)) / 24) / EI;
    void RB;
    return { v_m, M_kNm };
  };

  const exactKeyDisp_m =
    raw.preset === 'propped_udl' ? Math.abs(evalExactBeam(0.5 * L).v_m) : Math.abs(evalExactBeam(L).v_m);
  const exactMaxM_kNm =
    raw.preset === 'cantilever_udl'
      ? 0.5 * w0 * L * L
      : raw.preset === 'cantilever_triangular'
        ? (w0 * L * L) / 3
        : (w0 * L * L) / 8;

  const cur = runBeamSingleMesh(raw.preset, raw.loadMode, N, L, EI, w0);
  const exactKeyDisp_mm = exactKeyDisp_m * 1000;
  const femKeyDisp_mm = cur.keyDisp_m * 1000;
  const dispErrPct =
    exactKeyDisp_mm > 1e-9 ? (Math.abs(femKeyDisp_mm - exactKeyDisp_mm) / exactKeyDisp_mm) * 100 : 0;
  const momentErrPct =
    exactMaxM_kNm > 1e-9 ? (Math.abs(cur.maxAbsMoment - exactMaxM_kNm) / exactMaxM_kNm) * 100 : 0;

  // Cross-verify against Frame2D solver on the exact same N-element mesh!
  const h = L / N;
  const nodalFy = (i: number): number => {
    if (raw.loadMode !== 'lumped_nodal') return 0;
    let fy = 0;
    if (i > 0) {
      const wa = raw.preset === 'cantilever_triangular' ? w0 * (((i - 1) * h) / L) : w0;
      const wb = raw.preset === 'cantilever_triangular' ? w0 * ((i * h) / L) : w0;
      fy -= (0.15 * wa + 0.35 * wb) * h;
    }
    if (i < N) {
      const wa = raw.preset === 'cantilever_triangular' ? w0 * ((i * h) / L) : w0;
      const wb = raw.preset === 'cantilever_triangular' ? w0 * (((i + 1) * h) / L) : w0;
      fy -= (0.35 * wa + 0.15 * wb) * h;
    }
    return fy;
  };
  const nodes2d: FrameNode[] = Array.from({ length: N + 1 }, (_, i) => ({
    id: `n${i + 1}`,
    label: `N${i + 1}`,
    x: i * h,
    y: 0,
    support: i === 0 ? 'fixed' : raw.preset === 'propped_udl' && i === N ? 'roller_y' : 'free',
    fx_kN: 0,
    fy_kN: nodalFy(i),
    mz_kNm: 0,
  }));
  const members2d: FrameMember[] = Array.from({ length: N }, (_, e) => {
    const wa = raw.preset === 'cantilever_triangular' ? w0 * ((e * h) / L) : w0;
    const wb = raw.preset === 'cantilever_triangular' ? w0 * (((e + 1) * h) / L) : w0;
    return {
      id: `m${e + 1}`,
      label: `E${e + 1}`,
      startId: `n${e + 1}`,
      endId: `n${e + 2}`,
      kind: 'frame',
      releaseStart: false,
      releaseEnd: false,
      E_GPa,
      A_cm2: 120,
      I_cm4,
      wGrav_kNm: raw.loadMode === 'consistent_hermite' ? wa : 0,
      wEnd_kNm: raw.loadMode === 'consistent_hermite' ? wb : 0,
      pGrav_kN: 0,
      pRatio: 0.5,
    };
  });

  const f2Res = solveFrame2D({
    id: `fem_beam_${raw.preset}`,
    titleFa: 'کنترل تیر FEM با Frame2D',
    titleEn: 'FEM Beam Parity Check',
    descFa: 'راستی‌آزمایی همگرایی مش',
    descEn: 'Mesh convergence cross-check',
    nodes: nodes2d,
    members: members2d,
    analysisMode: 'first_order',
  });
  let frame2dParityDisp_mm = femKeyDisp_mm;
  if (raw.preset === 'propped_udl') {
    const midX = 0.5 * L;
    const eMid = Math.min(N - 1, Math.floor(midX / h));
    const xiMid = Math.max(0, Math.min(1, (midX - eMid * h) / h));
    const nA = f2Res.nodeResults[`n${eMid + 1}`];
    const nB = f2Res.nodeResults[`n${eMid + 2}`];
    if (nA && nB) {
      const sfMid = evalShapeFunctions(xiMid);
      const uyMid =
        sfMid.hermiteN1 * nA.uy_mm +
        sfMid.hermiteN2_divL * h * nA.theta_mrad +
        sfMid.hermiteN3 * nB.uy_mm +
        sfMid.hermiteN4_divL * h * nB.theta_mrad;
      frame2dParityDisp_mm = Math.abs(uyMid);
    }
  } else {
    const tipNode = f2Res.nodeResults[`n${N + 1}`];
    if (tipNode) frame2dParityDisp_mm = Math.abs(tipNode.uy_mm);
  }
  const frame2dParityMoment_kNm = f2Res.memberResults.reduce(
    (mx, mr) => Math.max(mx, mr.maxAbsM_kNm),
    0
  );

  // Sample 60 points for smooth exact vs piecewise-Hermite deflection and linear element moment
  const profileSamples: BeamProfilePoint[] = [];
  for (let i = 0; i <= 60; i++) {
    const x = (i / 60) * L;
    const ex = evalExactBeam(x);
    const eIdx = Math.min(N - 1, Math.floor(x / h));
    const xi = Math.max(0, Math.min(1, (x - eIdx * h) / h));
    const sf = evalShapeFunctions(xi);
    const vFem_m =
      sf.hermiteN1 * cur.vNodes[eIdx] +
      sf.hermiteN2_divL * h * cur.tNodes[eIdx] +
      sf.hermiteN3 * cur.vNodes[eIdx + 1] +
      sf.hermiteN4_divL * h * cur.tNodes[eIdx + 1];
    const mFem_kNm = (1 - xi) * cur.elemMStart[eIdx] + xi * cur.elemMEnd[eIdx];
    profileSamples.push({
      x_m: x,
      deflectionExact_mm: ex.v_m * 1000,
      deflectionFem_mm: vFem_m * 1000,
      momentExact_kNm: ex.M_kNm,
      momentFem_kNm: mFem_kNm,
    });
  }

  const sweepCounts = [1, 2, 3, 4, 6, 8, 12, 16, 20];
  if (!sweepCounts.includes(N)) {
    sweepCounts.push(N);
    sweepCounts.sort((a, b) => a - b);
  }
  const convergenceSweep: BeamConvergencePoint[] = sweepCounts.map((cnt) => {
    const r = runBeamSingleMesh(raw.preset, raw.loadMode, cnt, L, EI, w0);
    const d_mm = r.keyDisp_m * 1000;
    const dErr = exactKeyDisp_mm > 1e-9 ? (Math.abs(d_mm - exactKeyDisp_mm) / exactKeyDisp_mm) * 100 : 0;
    const mErr = exactMaxM_kNm > 1e-9 ? (Math.abs(r.maxAbsMoment - exactMaxM_kNm) / exactMaxM_kNm) * 100 : 0;
    return {
      nElem: cnt,
      dofCount: 2 * cnt + (raw.preset === 'propped_udl' ? -1 : 0),
      deflectionFem_mm: d_mm,
      deflectionErrorPct: dErr,
      maxMomentFem_kNm: r.maxAbsMoment,
      momentErrorPct: mErr,
    };
  });

  return {
    preset: raw.preset,
    loadMode: raw.loadMode,
    numElements: N,
    exactTipOrMidDisp_mm: exactKeyDisp_mm,
    femTipOrMidDisp_mm: femKeyDisp_mm,
    dispErrorPct: dispErrPct,
    exactMaxMoment_kNm: exactMaxM_kNm,
    femMaxMoment_kNm: cur.maxAbsMoment,
    momentErrorPct: momentErrPct,
    frame2dParityDisp_mm,
    frame2dParityMoment_kNm,
    profileSamples,
    convergenceSweep,
  };
}

// ============================================================================
// MODULE C: Software Workflow & Independent Verification Benchmarks (Group N)
// ============================================================================

export interface SoftwareBenchmarkAudit {
  id: SoftwareBenchmarkId;
  titleFa: string;
  titleEn: string;
  handTargetLabelFa: string;
  handTargetLabelEn: string;
  handTargetValue: number;
  femSolverValue: number;
  unit: string;
  diffPct: number;
  equilibriumMaxResidual: number;
  freeDofCount: number;
  indeterminacyDeg: number;
  passedAudit: boolean;
  frameResult: FrameSolveResult;
}

export function runSoftwareVerificationBenchmark(id: SoftwareBenchmarkId): SoftwareBenchmarkAudit {
  if (id === 'cont_beam_2span') {
    const L = 6;
    const w = 24;
    const exactMB = (w * L * L) / 8; // 108.00 kN·m
    const nodes: FrameNode[] = [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 6, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 12, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    ];
    const members: FrameMember[] = [
      { id: 'AB', label: 'AB', startId: 'A', endId: 'B', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 120, I_cm4: 8360, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'BC', label: 'BC', startId: 'B', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 120, I_cm4: 8360, wGrav_kNm: w, pGrav_kN: 0, pRatio: 0.5 },
    ];
    const res = solveFrame2D({
      id: 'bench_cont_beam_2span',
      titleFa: 'تیر پیوسته متقارن دو دهانه',
      titleEn: 'Symmetric 2-Span Continuous Beam',
      descFa: 'مدل معیار کنترل لنگر تکیه‌گاه میانی',
      descEn: 'Benchmark for interior support moment wL^2/8',
      nodes,
      members,
      analysisMode: 'first_order',
    });
    const femMB = Math.abs(res.memberResults[0]?.endForcesLocal[5] ?? res.memberResults[0]?.maxAbsM_kNm ?? 0);
    const diffPct = (Math.abs(femMB - exactMB) / exactMB) * 100;
    const eqRes = Math.max(Math.abs(res.sumFxResidual_kN), Math.abs(res.sumFyResidual_kN), Math.abs(res.sumMzResidual_kNm));
    return {
      id,
      titleFa: 'تیر پیوسته متقارن دو دهانه (L=6 m, w=24 kN/m)',
      titleEn: '2-Span Continuous Beam (L=6 m, w=24 kN/m)',
      handTargetLabelFa: 'لنگر منفی تکیه‌گاه میانی (wL²/8)',
      handTargetLabelEn: 'Interior Support Moment |M_B| = wL²/8',
      handTargetValue: exactMB,
      femSolverValue: femMB,
      unit: 'kN·m',
      diffPct,
      equilibriumMaxResidual: eqRes,
      freeDofCount: res.freeDofCount,
      indeterminacyDeg: res.indeterminacyDeg,
      passedAudit: res.ok && diffPct < 0.5 && eqRes < 1e-4,
      frameResult: res,
    };
  }

  if (id === 'truss_5bar') {
    const nodes: FrameNode[] = [
      { id: 'A', label: 'A', x: 0, y: 0, support: 'pin', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'B', label: 'B', x: 8, y: 0, support: 'roller_y', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
      { id: 'C', label: 'C', x: 4, y: 3, support: 'free', fx_kN: 0, fy_kN: -60, mz_kNm: 0 },
    ];
    const members: FrameMember[] = [
      { id: 'AB', label: 'AB', startId: 'A', endId: 'B', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 10, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'AC', label: 'AC', startId: 'A', endId: 'C', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 10, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
      { id: 'BC', label: 'BC', startId: 'B', endId: 'C', kind: 'truss', releaseStart: true, releaseEnd: true, E_GPa: 200, A_cm2: 30, I_cm4: 10, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    ];
    const res = solveFrame2D({
      id: 'bench_truss_5bar',
      titleFa: 'خرپای مثلثی متقارن',
      titleEn: 'Symmetric Triangular Truss',
      descFa: 'مدل معیار روش گره‌ها',
      descEn: 'Method of joints bottom-chord benchmark',
      nodes,
      members,
      analysisMode: 'first_order',
    });
    const handBottomChord = 40.0;
    const femBottomChord = Math.abs(res.memberResults[0]?.maxAbsN_kN ?? 0);
    const diffPct = (Math.abs(femBottomChord - handBottomChord) / handBottomChord) * 100;
    const eqRes = Math.max(Math.abs(res.sumFxResidual_kN), Math.abs(res.sumFyResidual_kN), Math.abs(res.sumMzResidual_kNm));
    return {
      id,
      titleFa: 'خرپای مثلثی متقارن دهانه ۸ متر با المان‌های مفصلی (P=60 kN)',
      titleEn: 'Pin-Connected Symmetric Triangular Truss (Span 8 m, P=60 kN)',
      handTargetLabelFa: 'نیروی کششی یال پایینی AB (روش گره‌ها)',
      handTargetLabelEn: 'Bottom Chord Tension |N_AB| (Method of Joints)',
      handTargetValue: handBottomChord,
      femSolverValue: femBottomChord,
      unit: 'kN',
      diffPct,
      equilibriumMaxResidual: eqRes,
      freeDofCount: res.freeDofCount,
      indeterminacyDeg: res.indeterminacyDeg,
      passedAudit: res.ok && diffPct < 0.5 && eqRes < 1e-4,
      frameResult: res,
    };
  }

  const H = 4;
  const V = 40;
  const approxPortalM = (V * H) / 4; // 40.0 kN·m (rigid-girder bound)
  const nodes: FrameNode[] = [
    { id: 'A', label: 'A', x: 0, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'B', label: 'B', x: 6, y: 0, support: 'fixed', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
    { id: 'C', label: 'C', x: 0, y: 4, support: 'free', fx_kN: V, fy_kN: 0, mz_kNm: 0 },
    { id: 'D', label: 'D', x: 6, y: 4, support: 'free', fx_kN: 0, fy_kN: 0, mz_kNm: 0 },
  ];
  const members: FrameMember[] = [
    { id: 'AC', label: 'AC', startId: 'A', endId: 'C', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 120, I_cm4: 4000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    { id: 'BD', label: 'BD', startId: 'B', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 120, I_cm4: 4000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
    { id: 'CD', label: 'CD', startId: 'C', endId: 'D', kind: 'frame', releaseStart: false, releaseEnd: false, E_GPa: 200, A_cm2: 200, I_cm4: 180000, wGrav_kNm: 0, pGrav_kN: 0, pRatio: 0.5 },
  ];
  const res = solveFrame2D({
    id: 'bench_portal_lateral',
    titleFa: 'قاب خمشی تک‌دهانه با تیر صلب',
    titleEn: 'Stiff-Girder Portal Frame',
    descFa: 'مدل معیار روش پورتال VH/4',
    descEn: 'Portal Method lateral sway benchmark',
    nodes,
    members,
    analysisMode: 'first_order',
  });
  const femBaseM = Math.abs(res.memberResults[0]?.endForcesLocal[2] ?? res.memberResults[0]?.maxAbsM_kNm ?? 0);
  const diffPct = (Math.abs(femBaseM - approxPortalM) / approxPortalM) * 100;
  const eqRes = Math.max(Math.abs(res.sumFxResidual_kN), Math.abs(res.sumFyResidual_kN), Math.abs(res.sumMzResidual_kNm));

  return {
    id,
    titleFa: 'قاب خمشی تک‌دهانه با تیر صلب زیر بار جانبی (V=40 kN, H=4 m)',
    titleEn: 'Stiff-Girder Portal Frame Under Lateral Load (V=40 kN, H=4 m)',
    handTargetLabelFa: 'تقریب روش پورتال پای ستون (VH/4)',
    handTargetLabelEn: 'Portal Method Bound |M_base| ≈ VH/4',
    handTargetValue: approxPortalM,
    femSolverValue: femBaseM,
    unit: 'kN·m',
    diffPct,
    equilibriumMaxResidual: eqRes,
    freeDofCount: res.freeDofCount,
    indeterminacyDeg: res.indeterminacyDeg,
    passedAudit: res.ok && diffPct < 5.0 && eqRes < 1e-4,
    frameResult: res,
  };
}
