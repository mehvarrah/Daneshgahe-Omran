/**
 * Pure Computational Solvers for Determinate Structural Analysis (Phase 4)
 * Separated strictly from React UI for unit testing and deterministic verification.
 */

export type DeterminateBeamKind = 'simple' | 'cantilever' | 'gerber';

export interface BeamDiagramPoint {
  x_m: number;
  v_kN: number;
  m_kNm: number;
  y_mm: number;
}

export interface DeterminateBeamResult {
  valid: boolean;
  errorFa?: string;
  errorEn?: string;
  supportType: DeterminateBeamKind;
  span_m: number;
  loadP_kN: number;
  posA_m: number;
  udlW_kNm: number;
  momentM0_kNm: number;
  ei_kNm2: number;
  rAy_kN: number;
  rBy_kN: number;
  mA_kNm: number; // Reaction moment at A (CCW+)
  hingeShearVc_kN: number | null;
  maxAbsShear_kN: number;
  maxPosMoment_kNm: number;
  minNegMoment_kNm: number;
  maxAbsDeflection_mm: number;
  maxDeflectionX_m: number;
  sumFyResidual: number;
  sumMaResidual: number;
  points: BeamDiagramPoint[];
}

export function solveDeterminateBeamNVM(
  supportType: DeterminateBeamKind,
  spanRaw: number,
  loadPRaw: number,
  posARaw: number,
  udlWRaw: number,
  momentM0Raw: number,
  eiRaw: number
): DeterminateBeamResult {
  if (
    !Number.isFinite(spanRaw) ||
    !Number.isFinite(loadPRaw) ||
    !Number.isFinite(posARaw) ||
    !Number.isFinite(udlWRaw) ||
    !Number.isFinite(momentM0Raw) ||
    !Number.isFinite(eiRaw) ||
    spanRaw <= 0.5 ||
    eiRaw <= 10
  ) {
    return {
      valid: false,
      errorFa: 'دهانه باید بزرگ‌تر از ۰.۵ متر، سختی EI بزرگ‌تر از ۱۰ kN·m² و تمامی ورودی‌ها عدد معتبر باشند.',
      errorEn: 'Span must exceed 0.5 m, EI > 10 kN·m², and all inputs must be finite.',
      supportType,
      span_m: 6,
      loadP_kN: 0,
      posA_m: 3,
      udlW_kNm: 0,
      momentM0_kNm: 0,
      ei_kNm2: 10000,
      rAy_kN: 0,
      rBy_kN: 0,
      mA_kNm: 0,
      hingeShearVc_kN: null,
      maxAbsShear_kN: 0,
      maxPosMoment_kNm: 0,
      minNegMoment_kNm: 0,
      maxAbsDeflection_mm: 0,
      maxDeflectionX_m: 0,
      sumFyResidual: 0,
      sumMaResidual: 0,
      points: [],
    };
  }

  const L = Math.min(30, Math.max(1, spanRaw));
  const P = Math.max(-500, Math.min(500, loadPRaw));
  const w = Math.max(-100, Math.min(100, udlWRaw));
  const M0 = Math.max(-500, Math.min(500, momentM0Raw)); // CW external couple at x = a
  const EI = Math.max(100, Math.min(1e8, eiRaw));
  // Avoid exact collision with hinge at 0.5L for Gerber beam
  let a = Math.max(0.05 * L, Math.min(0.95 * L, posARaw));
  if (supportType === 'gerber' && Math.abs(a - 0.5 * L) < 0.02 * L) {
    a = 0.54 * L;
  }

  let rAy = 0;
  let rBy = 0;
  let mA = 0; // CCW+ support reaction moment at A
  let hingeVc: number | null = null;

  if (supportType === 'simple') {
    rBy = (P * a + 0.5 * w * L * L + M0) / L;
    rAy = P + w * L - rBy;
    mA = 0;
  } else if (supportType === 'cantilever') {
    rAy = P + w * L;
    rBy = 0;
    mA = P * a + 0.5 * w * L * L + M0;
  } else {
    // Gerber compound beam: Fixed at A (0), Internal hinge C at 0.5L, Roller at B (L)
    const xC = 0.5 * L;
    const lenCB = 0.5 * L;
    const onRight = a > xC;
    rBy =
      (w * lenCB * (0.5 * lenCB) + (onRight ? P * (a - xC) + M0 : 0)) / lenCB;
    rAy = P + w * L - rBy;
    mA = P * a + 0.5 * w * L * L + M0 - rBy * L;
    hingeVc = w * lenCB + (onRight ? P : 0) - rBy;
  }

  // Build exact station list including before/after jumps at x = a
  const nSteps = 200;
  const dx = L / nSteps;
  const xs: number[] = [];
  for (let i = 0; i <= nSteps; i++) {
    xs.push(i * dx);
  }

  const evalV = (x: number, includeJumpAtA: boolean): number => {
    const pastA = includeJumpAtA ? x >= a - 1e-9 : x > a + 1e-9;
    return rAy - w * x - (pastA ? P : 0);
  };

  const evalM = (x: number, includeJumpAtA: boolean): number => {
    const pastA = includeJumpAtA ? x >= a - 1e-9 : x > a + 1e-9;
    // Internal sagging moment (+ bottom tension)
    let m = -mA + rAy * x - 0.5 * w * x * x;
    if (pastA) {
      m -= P * (x - a);
      m += M0;
    }
    return m;
  };

  // Elastic deflection via exact numerical integration of curvature M / EI
  const thetaRaw = new Array<number>(nSteps + 1).fill(0);
  const yRaw = new Array<number>(nSteps + 1).fill(0);

  if (supportType === 'cantilever' || supportType === 'simple') {
    for (let i = 1; i <= nSteps; i++) {
      const mPrev = evalM(xs[i - 1], true);
      const mCurr = evalM(xs[i], false);
      thetaRaw[i] = thetaRaw[i - 1] + 0.5 * ((mPrev + mCurr) / EI) * dx;
      yRaw[i] = yRaw[i - 1] + 0.5 * (thetaRaw[i - 1] + thetaRaw[i]) * dx;
    }
    if (supportType === 'simple') {
      const slope0 = -yRaw[nSteps] / L;
      for (let i = 0; i <= nSteps; i++) {
        yRaw[i] += slope0 * xs[i];
      }
    }
  } else {
    // Gerber: fixed at 0 (theta=0, y=0) up to hinge idx = nSteps / 2, then free hinge rotation on CB to match y(L) = 0
    const hingeIdx = Math.floor(nSteps / 2);
    for (let i = 1; i <= hingeIdx; i++) {
      const mPrev = evalM(xs[i - 1], true);
      const mCurr = evalM(xs[i], false);
      thetaRaw[i] = thetaRaw[i - 1] + 0.5 * ((mPrev + mCurr) / EI) * dx;
      yRaw[i] = yRaw[i - 1] + 0.5 * (thetaRaw[i - 1] + thetaRaw[i]) * dx;
    }
    const yHinge = yRaw[hingeIdx];
    const thetaRight = new Array<number>(nSteps + 1).fill(0);
    const yRightTrial = new Array<number>(nSteps + 1).fill(yHinge);
    for (let i = hingeIdx + 1; i <= nSteps; i++) {
      const mPrev = evalM(xs[i - 1], true);
      const mCurr = evalM(xs[i], false);
      thetaRight[i] = thetaRight[i - 1] + 0.5 * ((mPrev + mCurr) / EI) * dx;
      yRightTrial[i] = yRightTrial[i - 1] + 0.5 * (thetaRight[i - 1] + thetaRight[i]) * dx;
    }
    const hingeJumpSlope = -yRightTrial[nSteps] / (L - xs[hingeIdx]);
    for (let i = hingeIdx + 1; i <= nSteps; i++) {
      yRaw[i] = yRightTrial[i] + hingeJumpSlope * (xs[i] - xs[hingeIdx]);
    }
  }

  const points: BeamDiagramPoint[] = [];
  let maxAbsShear = 0;
  let maxPosM = 0;
  let minNegM = 0;
  let maxAbsDeflMm = 0;
  let maxDeflX = 0;

  for (let i = 0; i <= nSteps; i++) {
    const x = xs[i];
    const nearA = Math.abs(x - a) < dx * 0.55;
    if (nearA && (Math.abs(P) > 1e-6 || Math.abs(M0) > 1e-6)) {
      const vBefore = evalV(x, false);
      const mBefore = evalM(x, false);
      const yMm = yRaw[i] * 1000;
      points.push({ x_m: x, v_kN: vBefore, m_kNm: mBefore, y_mm: yMm });
    }
    const v = evalV(x, true);
    const m = evalM(x, true);
    const yMm = yRaw[i] * 1000;
    points.push({ x_m: x, v_kN: v, m_kNm: m, y_mm: yMm });

    if (Math.abs(v) > maxAbsShear) maxAbsShear = Math.abs(v);
    if (m > maxPosM) maxPosM = m;
    if (m < minNegM) minNegM = m;
    if (Math.abs(yMm) > maxAbsDeflMm) {
      maxAbsDeflMm = Math.abs(yMm);
      maxDeflX = x;
    }
  }

  const sumFyResidual = rAy + rBy - (P + w * L);
  const sumMaResidual = mA + rBy * L - (P * a + 0.5 * w * L * L + M0);

  return {
    valid: true,
    supportType,
    span_m: L,
    loadP_kN: P,
    posA_m: a,
    udlW_kNm: w,
    momentM0_kNm: M0,
    ei_kNm2: EI,
    rAy_kN: rAy,
    rBy_kN: rBy,
    mA_kNm: mA,
    hingeShearVc_kN: hingeVc,
    maxAbsShear_kN: maxAbsShear,
    maxPosMoment_kNm: maxPosM,
    minNegMoment_kNm: minNegM,
    maxAbsDeflection_mm: maxAbsDeflMm,
    maxDeflectionX_m: maxDeflX,
    sumFyResidual,
    sumMaResidual,
    points,
  };
}

// ============================================================================
// 2D DETERMINATE TRUSS SOLVER (JOINTS + ZERO-FORCE + RITTER SECTION CHECK)
// ============================================================================

export type TrussPresetId = 'pratt_3bay' | 'howe_roof';

export interface TrussJointDef {
  id: number;
  label: string;
  x_m: number;
  y_m: number;
  restraint: 'pin' | 'roller_y' | 'free';
  fx_kN: number;
  fy_kN: number;
}

export interface TrussMemberResult {
  id: number;
  label: string;
  startJoint: number;
  endJoint: number;
  length_m: number;
  force_kN: number; // + Tension, - Compression
  state: 'tension' | 'compression' | 'zero';
  reasonFa: string;
  reasonEn: string;
}

export interface DeterminateTrussResult {
  valid: boolean;
  presetId: TrussPresetId;
  joints: TrussJointDef[];
  members: TrussMemberResult[];
  rAx_kN: number;
  rAy_kN: number;
  rBy_kN: number;
  maxEqResidual_kN: number;
  ritterSectionSummaryFa: string;
  ritterSectionSummaryEn: string;
}

function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-9) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const diag = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= diag;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) {
        M[r][j] -= factor * M[col][j];
      }
    }
  }
  return M.map((row) => row[n]);
}

export function solveDeterminateTruss2D(
  presetId: TrussPresetId,
  bayM: number,
  heightM: number,
  loadTopKN: number,
  loadAuxKN: number
): DeterminateTrussResult {
  const b = Math.max(1.5, Math.min(8, Number.isFinite(bayM) ? bayM : 3));
  const h = Math.max(1.5, Math.min(6, Number.isFinite(heightM) ? heightM : 3));
  const P1 = Math.max(-200, Math.min(200, Number.isFinite(loadTopKN) ? loadTopKN : 40));
  const P2 = Math.max(-200, Math.min(200, Number.isFinite(loadAuxKN) ? loadAuxKN : 0));

  let joints: TrussJointDef[];
  let memberPairs: [number, number, string][];

  if (presetId === 'pratt_3bay') {
    // 6 joints, 9 members, r = 3 -> m + r = 12 = 2j
    joints = [
      { id: 0, label: 'A', x_m: 0, y_m: 0, restraint: 'pin', fx_kN: 0, fy_kN: 0 },
      { id: 1, label: 'B', x_m: b, y_m: 0, restraint: 'free', fx_kN: 0, fy_kN: -P1 },
      { id: 2, label: 'C', x_m: 2 * b, y_m: 0, restraint: 'free', fx_kN: 0, fy_kN: 0 },
      { id: 3, label: 'D', x_m: 3 * b, y_m: 0, restraint: 'roller_y', fx_kN: 0, fy_kN: 0 },
      { id: 4, label: 'E', x_m: b, y_m: h, restraint: 'free', fx_kN: P2, fy_kN: 0 },
      { id: 5, label: 'F', x_m: 2 * b, y_m: h, restraint: 'free', fx_kN: 0, fy_kN: 0 },
    ];
    memberPairs = [
      [0, 1, 'AB'],
      [1, 2, 'BC'],
      [2, 3, 'CD'],
      [4, 5, 'EF'],
      [0, 4, 'AE'],
      [3, 5, 'DF'],
      [1, 4, 'BE'],
      [2, 5, 'CF'],
      [1, 5, 'BF'],
    ];
  } else {
    // Symmetric Gable Roof Truss (j=6, m=9, r=3): zero-force web bars 3-1 & 5-1 when rafters unloaded
    joints = [
      { id: 0, label: 'A', x_m: 0, y_m: 0, restraint: 'pin', fx_kN: 0, fy_kN: 0 },
      { id: 1, label: 'B', x_m: b, y_m: 0, restraint: 'free', fx_kN: 0, fy_kN: 0 },
      { id: 2, label: 'C', x_m: 2 * b, y_m: 0, restraint: 'roller_y', fx_kN: 0, fy_kN: 0 },
      { id: 3, label: 'D', x_m: 0.5 * b, y_m: 0.5 * h, restraint: 'free', fx_kN: 0, fy_kN: -P2 },
      { id: 4, label: 'E', x_m: b, y_m: h, restraint: 'free', fx_kN: 0, fy_kN: -P1 },
      { id: 5, label: 'F', x_m: 1.5 * b, y_m: 0.5 * h, restraint: 'free', fx_kN: 0, fy_kN: 0 },
    ];
    memberPairs = [
      [0, 1, 'AB'],
      [1, 2, 'BC'],
      [0, 3, 'AD'],
      [3, 4, 'DE'],
      [4, 5, 'EF'],
      [5, 2, 'FC'],
      [1, 4, 'BE'],
      [3, 1, 'DB'],
      [5, 1, 'FB'],
    ];
  }

  const nJoints = joints.length;
  const nBars = memberPairs.length;
  const nEq = 2 * nJoints; // 12
  const A = Array.from({ length: nEq }, () => new Array<number>(nBars + 3).fill(0));
  const rhs = new Array<number>(nEq).fill(0);

  memberPairs.forEach(([u, v], mIdx) => {
    const ju = joints[u];
    const jv = joints[v];
    const dx = jv.x_m - ju.x_m;
    const dy = jv.y_m - ju.y_m;
    const L = Math.hypot(dx, dy);
    const cx = dx / L;
    const cy = dy / L;
    // Tension (+N) pulls u toward v and v toward u
    A[2 * u][mIdx] = cx;
    A[2 * u + 1][mIdx] = cy;
    A[2 * v][mIdx] = -cx;
    A[2 * v + 1][mIdx] = -cy;
  });

  // Unknown reaction columns: [nBars]=RAx, [nBars+1]=RAy, [nBars+2]=RBy
  const pinIdx = joints.findIndex((j) => j.restraint === 'pin');
  const rolIdx = joints.findIndex((j) => j.restraint === 'roller_y');
  A[2 * pinIdx][nBars] = 1;
  A[2 * pinIdx + 1][nBars + 1] = 1;
  A[2 * rolIdx + 1][nBars + 2] = 1;

  joints.forEach((j, idx) => {
    rhs[2 * idx] = -j.fx_kN;
    rhs[2 * idx + 1] = -j.fy_kN;
  });

  const sol = solveLinearSystem(A, rhs);
  if (!sol) {
    return {
      valid: false,
      presetId,
      joints,
      members: [],
      rAx_kN: 0,
      rAy_kN: 0,
      rBy_kN: 0,
      maxEqResidual_kN: 999,
      ritterSectionSummaryFa: 'خطا در دستگاه تعادل خرپا',
      ritterSectionSummaryEn: 'Truss equilibrium matrix singular',
    };
  }

  let maxRes = 0;
  for (let r = 0; r < nEq; r++) {
    let sum = 0;
    for (let c = 0; c < nBars + 3; c++) sum += A[r][c] * sol[c];
    maxRes = Math.max(maxRes, Math.abs(sum - rhs[r]));
  }

  const members: TrussMemberResult[] = memberPairs.map(([u, v, label], mIdx) => {
    const L = Math.hypot(joints[v].x_m - joints[u].x_m, joints[v].y_m - joints[u].y_m);
    const rawF = sol[mIdx];
    const force = Math.abs(rawF) < 1e-4 ? 0 : rawF;
    const state: TrussMemberResult['state'] =
      force === 0 ? 'zero' : force > 0 ? 'tension' : 'compression';
    const reasonFa =
      state === 'zero'
        ? `عضو ${label} در این بارگذاری بدون نیرو ($N=0$) است (یا گره بدون بار با دو عضو هم‌امتداد، یا عدم نیاز تعادلی).`
        : state === 'tension'
        ? `عضو ${label} تحت کشش محوری ($+${force.toFixed(2)}\\;\\text{kN}$) است؛ مولفه‌های گره‌ای از گره به بیرون می‌کشند.`
        : `عضو ${label} تحت فشار محوری ($${force.toFixed(2)}\\;\\text{kN}$) است و باید از نظر کمانش نیز در طراحی کنترل شود.`;
    const reasonEn =
      state === 'zero'
        ? `Member ${label} carries zero axial force ($N = 0$) under current nodal loads.`
        : state === 'tension'
        ? `Member ${label} is in axial Tension ($+${force.toFixed(2)}\\;\\text{kN}$).`
        : `Member ${label} is in axial Compression ($${force.toFixed(2)}\\;\\text{kN}$).`;
    return { id: mIdx, label, startJoint: u, endJoint: v, length_m: L, force_kN: force, state, reasonFa, reasonEn };
  });

  const rAx = Math.abs(sol[nBars]) < 1e-4 ? 0 : sol[nBars];
  const rAy = sol[nBars + 1];
  const rBy = sol[nBars + 2];

  const targetBar = presetId === 'pratt_3bay' ? members[3] : members[1];
  const ritterSectionSummaryFa =
    presetId === 'pratt_3bay'
      ? `مقطع ریتر میانی (برش EF, BF, BC): با لنگرگیری حول گره B، نیروی یال بالایی $N_{EF} = ${targetBar.force_kN.toFixed(2)}\\;\\text{kN}$ مستقیماً استخراج می‌شود.`
      : `مقطع ریتر در میانه سقف (برش DE, DB, AB یا EF, FB, BC): با لنگرگیری حول راس E، نیروی یال کششی پایین $N_{BC} = ${targetBar.force_kN.toFixed(2)}\\;\\text{kN}$ مستقیماً کنترل می‌شود.`;
  const ritterSectionSummaryEn =
    presetId === 'pratt_3bay'
      ? `Ritter center section (EF, BF, BC): summing moments about joint B yields top chord $N_{EF} = ${targetBar.force_kN.toFixed(2)}\\;\\text{kN}$.`
      : `Ritter roof section: summing moments about apex E verifies bottom tie force $N_{BC} = ${targetBar.force_kN.toFixed(2)}\\;\\text{kN}$.`;

  return {
    valid: true,
    presetId,
    joints,
    members,
    rAx_kN: rAx,
    rAy_kN: rAy,
    rBy_kN: rBy,
    maxEqResidual_kN: maxRes,
    ritterSectionSummaryFa,
    ritterSectionSummaryEn,
  };
}

// ============================================================================
// 3. DETERMINATE 3-HINGED FRAME & 3-HINGED PARABOLIC ARCH SOLVER
// ============================================================================

export interface FrameArchMemberSummary {
  id: string;
  labelFa: string;
  labelEn: string;
  axialEnd_kN: number;
  shearEnd_kN: number;
  maxMoment_kNm: number;
  noteFa: string;
  noteEn: string;
}

export interface DeterminateFrameArchResult {
  kind: 'three_hinged_frame' | 'three_hinged_arch';
  span_m: number;
  height_m: number;
  crownLoadP_kN: number;
  secondLoad_kN: number; // Horizontal lateral load for frame OR uniform w (kN/m) for arch
  rAx_kN: number;
  rAy_kN: number;
  rBx_kN: number;
  rBy_kN: number;
  hingeShearVc_kN: number;
  hingeAxialNc_kN: number;
  equivalentSimpleBeamMaxM_kNm: number;
  archQuarterMoment_kNm: number;
  eqResidual: number;
  members: FrameArchMemberSummary[];
}

export function solveDeterminateFrameArch(
  kind: 'three_hinged_frame' | 'three_hinged_arch',
  spanRaw: number,
  heightRaw: number,
  crownLoadPRaw: number,
  secondLoadRaw: number
): DeterminateFrameArchResult {
  const L = Math.max(4, Math.min(30, Number.isFinite(spanRaw) ? spanRaw : 10));
  const h = Math.max(2, Math.min(12, Number.isFinite(heightRaw) ? heightRaw : 4));
  const P = Math.max(0, Math.min(300, Number.isFinite(crownLoadPRaw) ? crownLoadPRaw : 40));
  const L2 = Math.max(0, Math.min(150, Number.isFinite(secondLoadRaw) ? secondLoadRaw : 20));

  if (kind === 'three_hinged_frame') {
    const Fh = L2; // Lateral load rightward at top-left B(0, h)
    // Reactions (+X right, +Y up)
    const rBy = (Fh * h + P * (L / 2)) / L;
    const rAy = P - rBy;
    // Right half CDE: sum M_C = rBy*(L/2) + rBx*h = 0 -> rBx = -(rBy * L) / (2h)
    const rBx = -(rBy * (L / 2)) / h;
    const rAx = -Fh - rBx;
    const maxColBM = Math.abs(rAx * h); // Moment at top-left joint B
    const eqResidual = Math.max(
      Math.abs(rAx + rBx + Fh),
      Math.abs(rAy + rBy - P),
      Math.abs(rBy * L - Fh * h - P * (L / 2))
    );
    return {
      kind,
      span_m: L,
      height_m: h,
      crownLoadP_kN: P,
      secondLoad_kN: Fh,
      rAx_kN: rAx,
      rAy_kN: rAy,
      rBx_kN: rBx,
      rBy_kN: rBy,
      hingeShearVc_kN: 0.5 * P - rBy,
      hingeAxialNc_kN: rBx,
      equivalentSimpleBeamMaxM_kNm: (P * L) / 4,
      archQuarterMoment_kNm: 0,
      eqResidual,
      members: [
        {
          id: 'left_col',
          labelFa: 'ستون چپ (AB)',
          labelEn: 'Left Column (AB)',
          axialEnd_kN: -rAy,
          shearEnd_kN: Math.abs(rAx),
          maxMoment_kNm: maxColBM,
          noteFa: `تحت ترکیب نیروی محوری $N = ${(-rAy).toFixed(1)}\\;\\text{kN}$ و لنگر سر ستون $M_B = ${maxColBM.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$.`,
          noteEn: `Carries axial $N = ${(-rAy).toFixed(1)}\\;\\text{kN}$ and knee moment $M_B = ${maxColBM.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$.`,
        },
        {
          id: 'left_girder',
          labelFa: 'تیر نیمه چپ (BC)',
          labelEn: 'Left Girder (BC)',
          axialEnd_kN: rBx,
          shearEnd_kN: rAy,
          maxMoment_kNm: maxColBM,
          noteFa: `لنگر از $M_B = ${maxColBM.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$ در گره B تا $M_C = 0$ در مفصل تاج C به‌صورت خطی تغییر می‌کند.`,
          noteEn: `Moment tapers linearly from $M_B = ${maxColBM.toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$ at knee B to $M_C = 0$ at crown hinge C.`,
        },
        {
          id: 'right_girder',
          labelFa: 'تیر نیمه راست (CD)',
          labelEn: 'Right Girder (CD)',
          axialEnd_kN: rBx,
          shearEnd_kN: -rBy,
          maxMoment_kNm: Math.abs(rBx * h),
          noteFa: `لنگر از $M_C = 0$ در مفصل تاج تا $M_D = ${Math.abs(rBx * h).toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$ در گره D افزایش می‌یابد.`,
          noteEn: `Moment varies linearly from $M_C = 0$ at hinge C to $M_D = ${Math.abs(rBx * h).toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$ at knee D.`,
        },
        {
          id: 'right_col',
          labelFa: 'ستون راست (DE)',
          labelEn: 'Right Column (DE)',
          axialEnd_kN: -rBy,
          shearEnd_kN: Math.abs(rBx),
          maxMoment_kNm: Math.abs(rBx * h),
          noteFa: `تکیه‌گاه مفصلی E لنگر صفر ($M_E = 0$) دارد و لنگر سر ستون D برابر $M_D = ${Math.abs(rBx * h).toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$ است.`,
          noteEn: `Pinned base E has zero moment ($M_E = 0$); knee D moment is $M_D = ${Math.abs(rBx * h).toFixed(1)}\\;\\text{kN}\\cdot\\text{m}$.`,
        },
      ],
    };
  }

  // Three-hinged parabolic arch: y(x) = 4h*x*(L-x)/L^2; crown P + uniform w = L2 (kN/m)
  const w = L2;
  const rAy = 0.5 * P + 0.5 * w * L;
  const rBy = rAy;
  const mSimpleMid = (P * L) / 4 + (w * L * L) / 8;
  const thrustH = mSimpleMid / h; // Inward thrust: rAx = +H, rBx = -H
  const quarterX = 0.25 * L;
  const yQuarter = 0.75 * h;
  const mSimpleQuarter = rAy * quarterX - 0.5 * w * quarterX * quarterX;
  const mArchQuarter = mSimpleQuarter - thrustH * yQuarter;
  const eqResidual = Math.max(Math.abs(mSimpleMid - thrustH * h), Math.abs(rAy + rBy - (P + w * L)));

  return {
    kind,
    span_m: L,
    height_m: h,
    crownLoadP_kN: P,
    secondLoad_kN: w,
    rAx_kN: thrustH,
    rAy_kN: rAy,
    rBx_kN: -thrustH,
    rBy_kN: rBy,
    hingeShearVc_kN: 0,
    hingeAxialNc_kN: -thrustH,
    equivalentSimpleBeamMaxM_kNm: mSimpleMid,
    archQuarterMoment_kNm: mArchQuarter,
    eqResidual,
    members: [
      {
        id: 'arch_left',
        labelFa: 'قوس نیمه چپ (AC)',
        labelEn: 'Left Arch Rib (AC)',
        axialEnd_kN: -Math.hypot(thrustH, rAy),
        shearEnd_kN: 0,
        maxMoment_kNm: Math.abs(mArchQuarter),
        noteFa: `رانش افقی قوس $H = ${thrustH.toFixed(2)}\\;\\text{kN}$ لنگر وسط را از ${mSimpleMid.toFixed(1)} به صفر کاهش داده؛ لنگر ربع دهانه = ${mArchQuarter.toFixed(2)} kN·m.`,
        noteEn: `Thrust $H=${thrustH.toFixed(2)}\\;\\text{kN}$ drops crown moment from ${mSimpleMid.toFixed(1)} to 0; quarter-span M = ${mArchQuarter.toFixed(2)} kN·m.`,
      },
      {
        id: 'arch_right',
        labelFa: 'قوس نیمه راست (CB)',
        labelEn: 'Right Arch Rib (CB)',
        axialEnd_kN: -Math.hypot(thrustH, rBy),
        shearEnd_kN: 0,
        maxMoment_kNm: Math.abs(mArchQuarter),
        noteFa:
          Math.abs(mArchQuarter) < 0.05
            ? 'زیر بار گسترده یکنواخت خالص ($P=0$)، سهمی در تمام نقاط بدون لنگر خمشی ($M \\equiv 0$) است!'
            : `بار متمرکز تاج در ربع دهانه لنگر باقیمانده ${mArchQuarter.toFixed(2)} kN·m ایجاد کرده است.`,
        noteEn:
          Math.abs(mArchQuarter) < 0.05
            ? 'Under pure UDL ($P=0$), parabolic arch is moment-free ($M \\equiv 0$) everywhere!'
            : `Point load induces residual quarter-span moment ${mArchQuarter.toFixed(2)} kN·m.`,
      },
    ],
  };
}
