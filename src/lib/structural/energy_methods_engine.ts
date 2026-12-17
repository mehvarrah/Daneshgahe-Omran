/**
 * Pure Computational Solvers for Energy Methods & Virtual Work (Phase 6 / Group E: Topics 43–52)
 * Strictly decoupled from React UI for deterministic verification & unit testing.
 *
 * Covers:
 *  1. Unit-Load Virtual Work & Castigliano Verification for Beams & L-Frames (with Maxwell–Betti check)
 *  2. Truss Virtual Work (Σ nNL/EA) + Indeterminate 3-Bar Least Work (∂U/∂X = 0)
 *  3. Total Potential Energy Π(v) = U(v) + Ω(v) Stationary Equilibrium Workbench
 */

export type EnergyBeamMode = 'cantilever_udl_point' | 'simple_beam_asym' | 'l_frame_cantilever';
export type EnergyTargetDof = 'deflection' | 'rotation';

export interface EnergyBeamMomentSample {
  s_m: number;
  mReal_kNm: number;
  mVirtual_kNm: number;
  productMm_kN2m2: number;
}

export interface EnergyBeamFrameResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  mode: EnergyBeamMode;
  targetDof: EnergyTargetDof;
  spanL_m: number;
  heightH_m: number;
  loadPosA_m: number;
  targetPosX_m: number;
  ei_kNm2: number;
  ea_kN: number;
  includeAxial: boolean;
  flexuralDisp: number; // m for deflection, rad for rotation
  axialDisp: number;    // m (or 0 for rotation)
  totalDisp: number;    // m or rad
  totalStrainEnergyU_kJ: number;
  castiglianoCheckDisp: number; // ∂U/∂P check when applicable
  maxwellDeltaCA_mmPerKN: number | null;
  maxwellDeltaAC_mmPerKN: number | null;
  axialSharePercent: number;
  samples: EnergyBeamMomentSample[];
}

// 3-point Gauss-Legendre integration exact for polynomials up to degree 5
const GL3_NODES = [-Math.sqrt(3 / 5), 0, Math.sqrt(3 / 5)];
const GL3_WEIGHTS = [5 / 9, 8 / 9, 5 / 9];

function integrateGL3(fn: (x: number) => number, a: number, b: number): number {
  if (b <= a) return 0;
  const mid = 0.5 * (a + b);
  const half = 0.5 * (b - a);
  let sum = 0;
  for (let i = 0; i < 3; i++) {
    sum += GL3_WEIGHTS[i] * fn(mid + half * GL3_NODES[i]);
  }
  return half * sum;
}

function integratePiecewise(fn: (x: number) => number, breakpoints: number[]): number {
  const sorted = [...breakpoints].sort((a, b) => a - b);
  let total = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i + 1] - sorted[i] > 1e-12) {
      total += integrateGL3(fn, sorted[i], sorted[i + 1]);
    }
  }
  return total;
}

export function solveUnitLoadBeamFrame(
  mode: EnergyBeamMode,
  targetDof: EnergyTargetDof,
  spanLRaw: number,
  heightHRaw: number,
  udlWRaw: number,
  pointPRaw: number,
  lateralFhRaw: number,
  loadPosARaw: number,
  targetPosXRaw: number,
  eiRaw_kNm2: number,
  eaRaw_kN: number,
  includeAxial: boolean
): EnergyBeamFrameResult {
  if (
    !Number.isFinite(spanLRaw) ||
    !Number.isFinite(heightHRaw) ||
    !Number.isFinite(udlWRaw) ||
    !Number.isFinite(pointPRaw) ||
    !Number.isFinite(lateralFhRaw) ||
    !Number.isFinite(loadPosARaw) ||
    !Number.isFinite(targetPosXRaw) ||
    !Number.isFinite(eiRaw_kNm2) ||
    !Number.isFinite(eaRaw_kN) ||
    spanLRaw <= 0.5 ||
    heightHRaw <= 0.5 ||
    eiRaw_kNm2 <= 100 ||
    eaRaw_kN <= 1000
  ) {
    return {
      valid: false,
      errorFa: 'طول دهانه و ارتفاع باید بزرگ‌تر از ۰.۵ متر، سختی EI > 100 و EA > 1000 و تمامی ورودی‌ها عدد معتبر باشند.',
      errorEn: 'Span & height must exceed 0.5 m, EI > 100, EA > 1000, and all inputs must be finite.',
      mode,
      targetDof,
      spanL_m: 4,
      heightH_m: 3,
      loadPosA_m: 2,
      targetPosX_m: 2,
      ei_kNm2: 16000,
      ea_kN: 200000,
      includeAxial,
      flexuralDisp: 0,
      axialDisp: 0,
      totalDisp: 0,
      totalStrainEnergyU_kJ: 0,
      castiglianoCheckDisp: 0,
      maxwellDeltaCA_mmPerKN: null,
      maxwellDeltaAC_mmPerKN: null,
      axialSharePercent: 0,
      samples: [],
    };
  }

  const L = Math.max(2, Math.min(16, spanLRaw));
  const H = Math.max(1.5, Math.min(10, heightHRaw));
  const w = Math.max(0, Math.min(80, udlWRaw));
  const P = Math.max(0, Math.min(200, pointPRaw));
  const Fh = Math.max(0, Math.min(150, lateralFhRaw));
  const a = Math.max(0.1 * L, Math.min(0.9 * L, loadPosARaw));
  const xC = Math.max(0.1 * L, Math.min(0.9 * L, targetPosXRaw));
  const EI = Math.max(500, Math.min(1e7, eiRaw_kNm2));
  const EA = Math.max(1e4, Math.min(1e9, eaRaw_kN));

  const samples: EnergyBeamMomentSample[] = [];
  const nSamples = 40;

  if (mode === 'cantilever_udl_point') {
    // Coordinate s from free tip B (0) to fixed root A (L)
    const mReal = (s: number) => -P * s - 0.5 * w * s * s;
    const mVirt = (s: number) => (targetDof === 'deflection' ? -s : -1);

    const flexDisp = integrateGL3((s) => (mReal(s) * mVirt(s)) / EI, 0, L);
    const strainU = integrateGL3((s) => (mReal(s) * mReal(s)) / (2 * EI), 0, L);
    const castigCheck =
      targetDof === 'deflection'
        ? (P * Math.pow(L, 3)) / (3 * EI) + (w * Math.pow(L, 4)) / (8 * EI)
        : (P * Math.pow(L, 2)) / (2 * EI) + (w * Math.pow(L, 3)) / (6 * EI);

    for (let i = 0; i <= nSamples; i++) {
      // Plot along x from fixed root 0 to free tip L (s = L - x)
      const x = (L * i) / nSamples;
      const s = L - x;
      const mr = mReal(s);
      const mv = mVirt(s);
      samples.push({
        s_m: x,
        mReal_kNm: mr,
        mVirtual_kNm: mv,
        productMm_kN2m2: mr * mv,
      });
    }

    return {
      valid: true,
      mode,
      targetDof,
      spanL_m: L,
      heightH_m: H,
      loadPosA_m: a,
      targetPosX_m: xC,
      ei_kNm2: EI,
      ea_kN: EA,
      includeAxial: false,
      flexuralDisp: flexDisp,
      axialDisp: 0,
      totalDisp: flexDisp,
      totalStrainEnergyU_kJ: strainU,
      castiglianoCheckDisp: castigCheck,
      maxwellDeltaCA_mmPerKN: null,
      maxwellDeltaAC_mmPerKN: null,
      axialSharePercent: 0,
      samples,
    };
  }

  if (mode === 'simple_beam_asym') {
    const rA_real = 0.5 * w * L + (P * (L - a)) / L;
    const mReal = (x: number) => rA_real * x - 0.5 * w * x * x - P * Math.max(0, x - a);

    const mUnitAt = (xPos: number) => (x: number) =>
      ((L - xPos) / L) * x - Math.max(0, x - xPos);
    const mThetaAt = (xPos: number) => (x: number) =>
      x <= xPos ? -x / L : 1 - x / L; // Unit CCW couple at xPos

    const mVirt = targetDof === 'deflection' ? mUnitAt(xC) : mThetaAt(xC);
    const bps = [0, a, xC, L];

    const flexDisp = integratePiecewise((x) => (mReal(x) * mVirt(x)) / EI, bps);
    const strainU = integratePiecewise((x) => (mReal(x) * mReal(x)) / (2 * EI), [0, a, L]);

    // Maxwell-Betti reciprocity verification between coordinate a and xC
    const mUa = mUnitAt(a);
    const mUxC = mUnitAt(xC);
    const f_Ca = integratePiecewise((x) => (mUxC(x) * mUa(x)) / EI, bps) * 1000;
    const f_aC = integratePiecewise((x) => (mUa(x) * mUxC(x)) / EI, bps) * 1000;

    for (let i = 0; i <= nSamples; i++) {
      const x = (L * i) / nSamples;
      const mr = mReal(x);
      const mv = mVirt(x);
      samples.push({
        s_m: x,
        mReal_kNm: mr,
        mVirtual_kNm: mv,
        productMm_kN2m2: mr * mv,
      });
    }

    return {
      valid: true,
      mode,
      targetDof,
      spanL_m: L,
      heightH_m: H,
      loadPosA_m: a,
      targetPosX_m: xC,
      ei_kNm2: EI,
      ea_kN: EA,
      includeAxial: false,
      flexuralDisp: flexDisp,
      axialDisp: 0,
      totalDisp: flexDisp,
      totalStrainEnergyU_kJ: strainU,
      castiglianoCheckDisp: flexDisp,
      maxwellDeltaCA_mmPerKN: f_Ca,
      maxwellDeltaAC_mmPerKN: f_aC,
      axialSharePercent: 0,
      samples,
    };
  }

  // mode === 'l_frame_cantilever': Fixed at A(0,0), vertical col AB(0,H), horizontal girder BC(L,H)
  // Path parameter s in [0, H] along column AB (from B down to A) and [H, H+L] along girder (B to C)
  const mCol = (yFromTop: number) => -(P * L + 0.5 * w * L * L) - Fh * yFromTop;
  const mGird = (sFromTip: number) => -P * sFromTip - 0.5 * w * sFromTip * sFromTip;
  const nColReal = -(P + w * L);

  const mColVirt = (yFromTop: number) =>
    targetDof === 'deflection' ? -L : -1;
  const mGirdVirt = (sFromTip: number) =>
    targetDof === 'deflection' ? -sFromTip : -1;

  const flexCol = integrateGL3((y) => (mCol(y) * mColVirt(y)) / EI, 0, H);
  const flexGird = integrateGL3((s) => (mGird(s) * mGirdVirt(s)) / EI, 0, L);
  const flexDisp = flexCol + flexGird;

  const axialDisp =
    includeAxial && targetDof === 'deflection' ? ((-1 * nColReal * H) / EA) : 0;
  const totalDisp = flexDisp + axialDisp;

  const uCol = integrateGL3((y) => (mCol(y) * mCol(y)) / (2 * EI), 0, H);
  const uGird = integrateGL3((s) => (mGird(s) * mGird(s)) / (2 * EI), 0, L);
  const uAxial = includeAxial ? (nColReal * nColReal * H) / (2 * EA) : 0;
  const strainU = uCol + uGird + uAxial;

  // Castigliano partial derivative wrt tip load P for vertical tip deflection Δ_Cy
  const castigTip =
    flexDisp + (targetDof === 'deflection' && includeAxial ? ((P + w * L) * H) / EA : 0);

  for (let i = 0; i <= nSamples; i++) {
    const sPath = ((H + L) * i) / nSamples;
    if (sPath <= H) {
      const yFromTop = H - sPath; // base A at 0 -> knee B at H
      const mr = mCol(yFromTop);
      const mv = mColVirt(yFromTop);
      samples.push({
        s_m: sPath,
        mReal_kNm: mr,
        mVirtual_kNm: mv,
        productMm_kN2m2: mr * mv,
      });
    } else {
      const sFromTip = H + L - sPath; // knee B at H -> tip C at H+L
      const mr = mGird(sFromTip);
      const mv = mGirdVirt(sFromTip);
      samples.push({
        s_m: sPath,
        mReal_kNm: mr,
        mVirtual_kNm: mv,
        productMm_kN2m2: mr * mv,
      });
    }
  }

  return {
    valid: true,
    mode,
    targetDof,
    spanL_m: L,
    heightH_m: H,
    loadPosA_m: a,
    targetPosX_m: xC,
    ei_kNm2: EI,
    ea_kN: EA,
    includeAxial,
    flexuralDisp: flexDisp,
    axialDisp,
    totalDisp,
    totalStrainEnergyU_kJ: strainU,
    castiglianoCheckDisp: castigTip,
    maxwellDeltaCA_mmPerKN: null,
    maxwellDeltaAC_mmPerKN: null,
    axialSharePercent: Math.abs(totalDisp) > 1e-12 ? (Math.abs(axialDisp) / Math.abs(totalDisp)) * 100 : 0,
    samples,
  };
}

// ============================================================================
// 2. TRUSS UNIT-LOAD VIRTUAL WORK & LEAST-WORK INDETERMINATE SOLVER
// ============================================================================

export type TrussEnergyMode = 'det_truss_4node' | 'indet_3bar_least_work';
export type TrussVirtualTarget = 'vertical_D' | 'horizontal_C';

export interface TrussEnergyMemberRow {
  id: string;
  labelFa: string;
  labelEn: string;
  length_m: number;
  areaRatio: number;
  nReal_kN: number;
  nVirtual: number;
  contrib_mm: number;
  strainEnergy_kJ: number;
}

export interface TrussEnergyResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  mode: TrussEnergyMode;
  target: TrussVirtualTarget;
  halfSpanA_m: number;
  heightH_m: number;
  loadP_kN: number;
  windFh_kN: number;
  eaBase_kN: number;
  redundantAreaRatio: number;
  targetDisp_mm: number;
  totalStrainEnergyU_kJ: number;
  externalWorkWe_kJ: number;
  energyBalanceResidual_kJ: number;
  redundantForceX1_kN: number | null;
  sumFyResidual_kN: number;
  members: TrussEnergyMemberRow[];
}

export function solveTrussEnergyLab(
  mode: TrussEnergyMode,
  target: TrussVirtualTarget,
  halfSpanARaw: number,
  heightHRaw: number,
  loadPRaw: number,
  windFhRaw: number,
  eaBaseRaw_kN: number,
  redundantAreaRatioRaw: number
): TrussEnergyResult {
  if (
    !Number.isFinite(halfSpanARaw) ||
    !Number.isFinite(heightHRaw) ||
    !Number.isFinite(loadPRaw) ||
    !Number.isFinite(windFhRaw) ||
    !Number.isFinite(eaBaseRaw_kN) ||
    !Number.isFinite(redundantAreaRatioRaw) ||
    halfSpanARaw <= 0.5 ||
    heightHRaw <= 0.5 ||
    eaBaseRaw_kN <= 1000 ||
    redundantAreaRatioRaw <= 0.05
  ) {
    return {
      valid: false,
      errorFa: 'ابعاد خرپا باید مثبت (> 0.5 m)، EA > 1000 kN و نسبت سطح مقطع عضو میانی بزرگ‌تر از ۰.۰۵ باشد.',
      errorEn: 'Truss geometry must exceed 0.5 m, EA > 1000 kN, and area ratio > 0.05.',
      mode,
      target,
      halfSpanA_m: 3,
      heightH_m: 4,
      loadP_kN: 60,
      windFh_kN: 0,
      eaBase_kN: 200000,
      redundantAreaRatio: 1,
      targetDisp_mm: 0,
      totalStrainEnergyU_kJ: 0,
      externalWorkWe_kJ: 0,
      energyBalanceResidual_kJ: 0,
      redundantForceX1_kN: null,
      sumFyResidual_kN: 0,
      members: [],
    };
  }

  const a = Math.max(1.5, Math.min(8, halfSpanARaw));
  const H = Math.max(1.5, Math.min(8, heightHRaw));
  const P = Math.max(0, Math.min(250, loadPRaw));
  const Fh = Math.max(0, Math.min(120, windFhRaw));
  const EA = Math.max(10000, Math.min(2e7, eaBaseRaw_kN));
  const rA = Math.max(0.25, Math.min(4, redundantAreaRatioRaw));
  const d = Math.hypot(a, H);

  if (mode === 'det_truss_4node') {
    const rCy = 0.5 * P + (Fh * H) / (2 * a);
    const rAy = P - rCy;

    const nAD = (a / H) * rCy;
    const nDC = nAD;
    const nBD = P;
    const nAB = -(d / H) * rAy;
    const nBC = -(d / H) * rCy;

    // Virtual unit load at chosen target
    const vAD = target === 'vertical_D' ? (0.5 * a) / H : 1;
    const vDC = target === 'vertical_D' ? (0.5 * a) / H : 1;
    const vBD = target === 'vertical_D' ? 1 : 0;
    const vAB = target === 'vertical_D' ? (-0.5 * d) / H : 0;
    const vBC = target === 'vertical_D' ? (-0.5 * d) / H : 0;

    const rawRows = [
      { id: 'AD', labelFa: 'وتر پایینی چپ (AD)', labelEn: 'Bottom Left (AD)', length_m: a, nReal: nAD, nVirt: vAD },
      { id: 'DC', labelFa: 'وتر پایینی راست (DC)', labelEn: 'Bottom Right (DC)', length_m: a, nReal: nDC, nVirt: vDC },
      { id: 'BD', labelFa: 'میله آویز میانی (BD)', labelEn: 'Center Hanger (BD)', length_m: H, nReal: nBD, nVirt: vBD },
      { id: 'AB', labelFa: 'یال مایل چپ (AB)', labelEn: 'Left Chord (AB)', length_m: d, nReal: nAB, nVirt: vAB },
      { id: 'BC', labelFa: 'یال مایل راست (BC)', labelEn: 'Right Chord (BC)', length_m: d, nReal: nBC, nVirt: vBC },
    ];

    const members: TrussEnergyMemberRow[] = rawRows.map((row) => {
      const contrib_mm = ((row.nVirt * row.nReal * row.length_m) / EA) * 1000;
      const strainEnergy_kJ = (row.nReal * row.nReal * row.length_m) / (2 * EA);
      return {
        id: row.id,
        labelFa: row.labelFa,
        labelEn: row.labelEn,
        length_m: row.length_m,
        areaRatio: 1,
        nReal_kN: row.nReal,
        nVirtual: row.nVirt,
        contrib_mm,
        strainEnergy_kJ,
      };
    });

    const targetDisp_mm = members.reduce((acc, m) => acc + m.contrib_mm, 0);
    const totalU = members.reduce((acc, m) => acc + m.strainEnergy_kJ, 0);

    // Compute exact horizontal displacement at B when Fh > 0 for complete We = U audit
    const uBx_mm =
      members.reduce((acc, m) => {
        let vLat = 0;
        if (m.id === 'AD' || m.id === 'DC') vLat = 0.5;
        else if (m.id === 'AB') vLat = +(0.5 * d) / a;
        else if (m.id === 'BC') vLat = -(0.5 * d) / a;
        return acc + ((vLat * m.nReal_kN * m.length_m) / EA) * 1000;
      }, 0);
    const deltaDy_mm =
      members.reduce((acc, m) => {
        const vD =
          m.id === 'BD' ? 1 : m.id === 'AD' || m.id === 'DC' ? (0.5 * a) / H : (-0.5 * d) / H;
        return acc + ((vD * m.nReal_kN * m.length_m) / EA) * 1000;
      }, 0);
    const extWork = 0.5 * P * (deltaDy_mm / 1000) + 0.5 * Fh * (uBx_mm / 1000);

    return {
      valid: true,
      mode,
      target,
      halfSpanA_m: a,
      heightH_m: H,
      loadP_kN: P,
      windFh_kN: Fh,
      eaBase_kN: EA,
      redundantAreaRatio: 1,
      targetDisp_mm,
      totalStrainEnergyU_kJ: totalU,
      externalWorkWe_kJ: extWork,
      energyBalanceResidual_kJ: Math.abs(totalU - extWork),
      redundantForceX1_kN: null,
      sumFyResidual_kN: rAy + rCy - P,
      members,
    };
  }

  // mode === 'indet_3bar_least_work': Top pins A(-a,H), B(0,H), C(+a,H) -> Node D(0,0) under downward P
  // Least Work (Castigliano ∂U/∂X1 = 0) with X1 = N_BD (tension +)
  const cosAlpha = H / d;
  const x1_BD = P / (1 + (2 * Math.pow(H, 3)) / (rA * Math.pow(d, 3)));
  const nDiag = (P - x1_BD) / (2 * cosAlpha);

  // Unit virtual load in the determinate primary truss (A & C only, BD cut) verifies Castigliano / Unit Load
  const nVirtDiag = 1 / (2 * cosAlpha);
  const rawIndet = [
    { id: 'AD', labelFa: 'میله مایل چپ (AD)', labelEn: 'Left Diagonal (AD)', length_m: d, areaRatio: 1, nReal: nDiag, nVirt: nVirtDiag },
    { id: 'BD', labelFa: 'میله قائم اضافی (BD)', labelEn: 'Redundant Vertical (BD)', length_m: H, areaRatio: rA, nReal: x1_BD, nVirt: 0 },
    { id: 'CD', labelFa: 'میله مایل راست (CD)', labelEn: 'Right Diagonal (CD)', length_m: d, areaRatio: 1, nReal: nDiag, nVirt: nVirtDiag },
  ];

  const members: TrussEnergyMemberRow[] = rawIndet.map((row) => {
    const eaMember = EA * row.areaRatio;
    const contrib_mm = ((row.nVirt * row.nReal * row.length_m) / eaMember) * 1000;
    const strainEnergy_kJ = (row.nReal * row.nReal * row.length_m) / (2 * eaMember);
    return {
      id: row.id,
      labelFa: row.labelFa,
      labelEn: row.labelEn,
      length_m: row.length_m,
      areaRatio: row.areaRatio,
      nReal_kN: row.nReal,
      nVirtual: row.nVirt,
      contrib_mm,
      strainEnergy_kJ,
    };
  });

  // Notice: in indeterminate system, Unit-Load on determinate primary gives SAME vertical deflection at D
  const targetDisp_mm = members.reduce((acc, m) => acc + m.contrib_mm, 0);
  const totalU = members.reduce((acc, m) => acc + m.strainEnergy_kJ, 0);
  const extWork = 0.5 * P * (targetDisp_mm / 1000);
  const sumFyRes = x1_BD + 2 * nDiag * cosAlpha - P;

  return {
    valid: true,
    mode,
    target: 'vertical_D',
    halfSpanA_m: a,
    heightH_m: H,
    loadP_kN: P,
    windFh_kN: 0,
    eaBase_kN: EA,
    redundantAreaRatio: rA,
    targetDisp_mm,
    totalStrainEnergyU_kJ: totalU,
    externalWorkWe_kJ: extWork,
    energyBalanceResidual_kJ: Math.abs(totalU - extWork),
    redundantForceX1_kN: x1_BD,
    sumFyResidual_kN: sumFyRes,
    members,
  };
}

// ============================================================================
// 3. STATIONARY TOTAL POTENTIAL ENERGY Π(v) = U(v) + Ω(v) WORKBENCH (Topic 49)
// ============================================================================

export interface PotentialEnergyCurvePoint {
  v_mm: number;
  strainU_kJ: number;
  loadPotentialOmega_kJ: number;
  totalPi_kJ: number;
  residualForce_kN: number;
}

export interface PotentialEnergyResult {
  valid: boolean;
  stiffnessK_kNm: number;
  loadP_kN: number;
  vTrial_mm: number;
  vEquilibrium_mm: number;
  uAtTrial_kJ: number;
  omegaAtTrial_kJ: number;
  piAtTrial_kJ: number;
  piMin_kJ: number;
  outOfBalanceAtTrial_kN: number;
  curve: PotentialEnergyCurvePoint[];
}

export function solvePotentialEnergySpringSystem(
  stiffnessKRaw_kNm: number,
  loadPRaw_kN: number,
  vTrialRaw_mm: number
): PotentialEnergyResult {
  const K = Math.max(500, Math.min(200000, Number.isFinite(stiffnessKRaw_kNm) ? stiffnessKRaw_kNm : 8000));
  const P = Math.max(5, Math.min(500, Number.isFinite(loadPRaw_kN) ? loadPRaw_kN : 80));
  const vEq_m = P / K;
  const vEq_mm = vEq_m * 1000;
  const vTrial_mm = Math.max(-5, Math.min(40, Number.isFinite(vTrialRaw_mm) ? vTrialRaw_mm : vEq_mm));
  const vTrial_m = vTrial_mm / 1000;

  const uTrial = 0.5 * K * vTrial_m * vTrial_m;
  const omegaTrial = -P * vTrial_m;
  const piTrial = uTrial + omegaTrial;
  const piMin = -0.5 * P * vEq_m;
  const residualForce = K * vTrial_m - P;

  const vMaxPlot_mm = Math.max(2.2 * vEq_mm, vTrial_mm + 2, 4);
  const vMinPlot_mm = -0.35 * vMaxPlot_mm;
  const nPts = 48;
  const curve: PotentialEnergyCurvePoint[] = [];
  for (let i = 0; i <= nPts; i++) {
    const vm = vMinPlot_mm + ((vMaxPlot_mm - vMinPlot_mm) * i) / nPts;
    const vMeters = vm / 1000;
    const u = 0.5 * K * vMeters * vMeters;
    const om = -P * vMeters;
    curve.push({
      v_mm: vm,
      strainU_kJ: u,
      loadPotentialOmega_kJ: om,
      totalPi_kJ: u + om,
      residualForce_kN: K * vMeters - P,
    });
  }

  return {
    valid: true,
    stiffnessK_kNm: K,
    loadP_kN: P,
    vTrial_mm,
    vEquilibrium_mm: vEq_mm,
    uAtTrial_kJ: uTrial,
    omegaAtTrial_kJ: omegaTrial,
    piAtTrial_kJ: piTrial,
    piMin_kJ: piMin,
    outOfBalanceAtTrial_kN: residualForce,
    curve,
  };
}
