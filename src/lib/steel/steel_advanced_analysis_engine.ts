/**
 * Pure TypeScript analytical engine for Phase 10:
 * Advanced Steel Analysis, Second-Order Stability (P-Δ / P-δ),
 * Eigenvalue Buckling, Plastic Hinge Mechanisms, Pushover & Connection FEM
 * (Module ST-17, Topics 188–200; Virtual Lab #19)
 *
 * Standards & References:
 * - ANSI/AISC 360-22 Chapter C (Direct Analysis Method — 0.80·τ_b·EI, Notional Load 0.002·Y_i, B2)
 * - ANSI/AISC 360-22 Appendix 8 (Approximate Second-Order Analysis B1 / B2)
 * - Eurocode 3 (EN 1993-1-1 §5.2 α_cr & EN 1993-1-5 Annex C 5% Equivalent Plastic Strain Limit)
 * - B. G. Neal / Chen & Lui (Plastic Collapse Mechanisms & GMNIA Stability Theory)
 * - ASCE 41 / FEMA 440 (Static Pushover Capacity Curve & P-Δ Negative Post-Yield Slope)
 *
 * Zero React or DOM dependencies. Consistent SI units (mm, m, MPa, kN, kN·m, %).
 */

function assertPositive(value: number, name: string): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Invalid input: ${name} must be a finite positive number (received ${value}).`);
  }
}

function assertNonNegative(value: number, name: string): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Invalid input: ${name} must be a finite non-negative number (received ${value}).`);
  }
}

/* ============================================================================
 * 1. SECOND-ORDER P-DELTA / IMPERFECTION & DIRECT ANALYSIS SOLVER (LAB #19)
 * ========================================================================== */

export interface SecondOrderInput {
  columnHeightM: number; // Story / column height L (m), e.g., 4.0 m
  axialLoadKn: number; // Factored gravity load P_r (kN), e.g., 1200 kN
  lateralLoadKn: number; // Factored lateral load H (kN), e.g., 60 kN
  eiKnm2: number; // Nominal flexural rigidity EI (kN·m²), e.g., 28000 kN·m²
  pyKn: number; // Column squash load P_y = F_y · A_g (kN), e.g., 2800 kN
  mpKnm: number; // Column plastic moment capacity M_p = F_y · Z (kN·m), e.g., 420 kN·m
  imperfectionRatio: number; // Initial out-of-plumbness Δ_0 / L (e.g., 0.002 = L/500; range 0..0.01)
  useDirectAnalysisStiffness: boolean; // True => AISC 360 Ch. C (0.80 · τ_b · EI + notional 0.002·P)
}

export interface LoadDriftCurvePoint {
  loadFactor: number; // Applied multiplier on (P, H)
  linearDriftMm: number; // First-order linear drift
  secondOrderElasticDriftMm: number; // Elastic P-Δ + imperfection drift
  gmniDriftMm: number; // Nonlinear GMNIA drift up to peak plastic interaction
  gmniActive: boolean;
}

export interface SecondOrderResult {
  // Stiffness & Direct Analysis Method (AISC 360-22 Ch. C)
  alphaPrPy: number; // P_r / P_y
  tauB: number; // Stiffness reduction factor τ_b (1.0 for P/Py <= 0.5, else 4*a*(1-a))
  stiffnessReductionFactor: number; // 0.80 * τ_b (if Direct Analysis) else 1.0
  eiEffectiveKnm2: number;
  notionalLoadKn: number; // N_i = 0.002 * P_r (when Direct Analysis active)
  initialImperfectionMm: number; // Δ_0 = (Δ_0/L) * L

  // Eigenvalue Buckling vs. Second-Order Amplification
  peNominalKn: number; // Nominal cantilever sway Euler load π²EI / (2L)²
  peEffectiveKn: number; // Effective Euler load using EI_eff
  eigenvalueLambdaCr: number; // α_cr = P_e,nom / P_r (EC3 §5.2 & linear buckling factor)
  stabilityIndexTheta: number; // θ = P_r / P_e,eff
  b2Amplification: number; // B_2 = 1 / (1 - P_r / P_e,eff)
  isElasticUnstable: boolean; // True when P_r >= 0.98 * P_e,eff

  // First-order vs. Second-order responses
  firstOrderDriftMm: number;
  secondOrderDriftMm: number;
  firstOrderBaseMomentKnm: number;
  secondOrderBaseMomentKnm: number;
  momentAmplificationRatio: number; // M_2 / M_1

  // Plastic Interaction & GMNIA Check (AISC H1-1 equivalent)
  interactionIndex: number; // P/Py + (8/9)*(M2/Mp) or P/(2Py) + M2/Mp
  gmniPeakLoadFactor: number; // Peak GMNIA load factor λ_GMNIA before collapse
  overpredictionEigenVsGmniPct: number; // How much LBA overestimates GMNIA (%)
  requiresDirectAnalysisWarning: boolean; // B2 > 1.5 or α_cr < 10
  pass: boolean;
  curves: LoadDriftCurvePoint[];
}

export function computeSecondOrderImperfection(input: SecondOrderInput): SecondOrderResult {
  assertPositive(input.columnHeightM, 'columnHeightM');
  assertPositive(input.axialLoadKn, 'axialLoadKn');
  assertPositive(input.lateralLoadKn, 'lateralLoadKn');
  assertPositive(input.eiKnm2, 'eiKnm2');
  assertPositive(input.pyKn, 'pyKn');
  assertPositive(input.mpKnm, 'mpKnm');
  assertNonNegative(input.imperfectionRatio, 'imperfectionRatio');
  if (input.imperfectionRatio > 0.02) {
    throw new Error(`Invalid input: imperfectionRatio must be <= 0.02 (received ${input.imperfectionRatio}).`);
  }

  const L = input.columnHeightM;
  const P = input.axialLoadKn;
  const H = input.lateralLoadKn;
  const alphaPrPy = P / input.pyKn;

  // AISC 360-22 Sec. C2.3(b): τ_b = 1.0 if αPr/Py <= 0.5, else 4*(αPr/Py)*(1 - αPr/Py) (floor 0.15 for numerical stability)
  const rawTauB =
    alphaPrPy <= 0.5 ? 1.0 : Math.max(0.15, 4 * alphaPrPy * Math.max(0.02, 1 - alphaPrPy));
  const tauB = input.useDirectAnalysisStiffness ? rawTauB : 1.0;
  const stiffnessReductionFactor = input.useDirectAnalysisStiffness ? 0.8 * tauB : 1.0;
  const eiEffectiveKnm2 = input.eiKnm2 * stiffnessReductionFactor;

  // Notional load N_i = 0.002 * Y_i (AISC 360-22 C2.2b) — represents baseline L/500 geometric imperfection
  const notionalLoadKn = input.useDirectAnalysisStiffness ? 0.002 * P : 0;
  const initialImperfectionMm = input.imperfectionRatio * L * 1000;

  // Cantilever / unbraced sway column Euler critical load: K = 2.0 => P_e = π² EI / (4 L²)
  const peNominalKn = (Math.PI * Math.PI * input.eiKnm2) / (4 * L * L);
  const peEffectiveKn = (Math.PI * Math.PI * eiEffectiveKnm2) / (4 * L * L);
  const eigenvalueLambdaCr = peNominalKn / P;

  const stabilityIndexTheta = P / peEffectiveKn;
  const isElasticUnstable = stabilityIndexTheta >= 0.98;
  const b2Amplification = isElasticUnstable ? 50 : 1 / (1 - stabilityIndexTheta);

  // First-order drift & base moment (reference without second-order P-Δ)
  const firstOrderDriftM = (H * Math.pow(L, 3)) / (3 * input.eiKnm2);
  const firstOrderDriftMm = firstOrderDriftM * 1000;
  const firstOrderBaseMomentKnm = H * L;

  // Second-order drift & moment using effective stiffness + notional/imperfection amplification
  // If Direct Analysis is enabled and user sets explicit Δ0 > L/500, use the larger of explicit Δ0 or notional equivalent
  const effLatForDirect = H + (input.useDirectAnalysisStiffness ? Math.max(0, notionalLoadKn - (input.imperfectionRatio * P)) : 0);
  const delta1EffM = (effLatForDirect * Math.pow(L, 3)) / (3 * eiEffectiveKnm2);
  const delta0M = input.imperfectionRatio * L;
  const secondOrderDriftM = isElasticUnstable
    ? L * 0.25
    : (delta1EffM + delta0M * stabilityIndexTheta) * b2Amplification;
  const secondOrderDriftMm = secondOrderDriftM * 1000;
  const secondOrderBaseMomentKnm = H * L + P * (secondOrderDriftM + delta0M);
  const momentAmplificationRatio = secondOrderBaseMomentKnm / firstOrderBaseMomentKnm;

  // AISC H1-1 bilinear axial-moment interaction index
  const calcInteraction = (pVal: number, mVal: number): number => {
    const prRatio = pVal / input.pyKn;
    const mrRatio = mVal / input.mpKnm;
    return prRatio >= 0.2 ? prRatio + (8 / 9) * mrRatio : prRatio / 2 + mrRatio;
  };
  const interactionIndex = calcInteraction(P, secondOrderBaseMomentKnm);

  // Sweep proportional load factor λ to locate true GMNIA collapse peak (when interaction reaches 1.0)
  let gmniPeakLoadFactor = 0.05;
  const maxSweep = Math.min(eigenvalueLambdaCr * 1.15, 6.0);
  const sweepSteps = 120;
  for (let i = 1; i <= sweepSteps; i++) {
    const lam = (maxSweep * i) / sweepSteps;
    const pLam = lam * P;
    const hLam = lam * H;
    const aLam = pLam / input.pyKn;
    const tbLam = input.useDirectAnalysisStiffness
      ? aLam <= 0.5
        ? 1.0
        : Math.max(0.15, 4 * aLam * Math.max(0.02, 1 - aLam))
      : 1.0;
    const eiLam = input.eiKnm2 * (input.useDirectAnalysisStiffness ? 0.8 * tbLam : 1.0);
    const peLam = (Math.PI * Math.PI * eiLam) / (4 * L * L);
    if (pLam >= 0.98 * peLam || pLam >= input.pyKn) {
      break;
    }
    const thLam = pLam / peLam;
    const b2Lam = 1 / (1 - thLam);
    const d1Lam = (hLam * Math.pow(L, 3)) / (3 * eiLam);
    const d2Lam = (d1Lam + delta0M * thLam) * b2Lam;
    const m2Lam = hLam * L + pLam * (d2Lam + delta0M);
    if (calcInteraction(pLam, m2Lam) <= 1.0) {
      gmniPeakLoadFactor = lam;
    } else {
      break;
    }
  }

  const overpredictionEigenVsGmniPct =
    gmniPeakLoadFactor > 0
      ? ((eigenvalueLambdaCr - gmniPeakLoadFactor) / gmniPeakLoadFactor) * 100
      : 100;

  // Generate 25 clean points for the 4-curve stability comparison chart (Linear, LBA, GNA, GMNIA)
  const chartMaxLambda = Math.min(Math.max(eigenvalueLambdaCr * 1.05, 1.5), 5.0);
  const curves: LoadDriftCurvePoint[] = [];
  const numPts = 24;
  for (let i = 0; i <= numPts; i++) {
    const lam = (chartMaxLambda * i) / numPts;
    const pLam = lam * P;
    const hLam = lam * H;
    const linDrift = ((hLam * Math.pow(L, 3)) / (3 * input.eiKnm2)) * 1000;
    const thEl = pLam / peNominalKn;
    const gnaDrift =
      thEl >= 0.96
        ? Math.min(400, firstOrderDriftMm * 12)
        : (((hLam * Math.pow(L, 3)) / (3 * input.eiKnm2) + delta0M * thEl) / (1 - thEl)) * 1000;

    // GMNIA tracks elastic 2nd-order with progressive flexural softening as interaction approaches 1.0
    const aLam = pLam / input.pyKn;
    const tbLam = aLam <= 0.5 ? 1.0 : Math.max(0.15, 4 * aLam * Math.max(0.02, 1 - aLam));
    const eiLam = input.eiKnm2 * (input.useDirectAnalysisStiffness ? 0.8 * tbLam : 0.92 * tbLam);
    const peLam = (Math.PI * Math.PI * eiLam) / (4 * L * L);
    const thG = pLam / peLam;
    const gmniActive = lam <= gmniPeakLoadFactor && thG < 0.95;
    let gmniDrift = gnaDrift;
    if (gmniActive) {
      const ratioToPeak = gmniPeakLoadFactor > 0 ? lam / gmniPeakLoadFactor : 1;
      const plasticSoftening = 1 + 0.55 * Math.pow(ratioToPeak, 3);
      gmniDrift =
        ((((hLam * Math.pow(L, 3)) / (3 * eiLam) + delta0M * thG) / (1 - thG)) *
          1000) *
        plasticSoftening;
    }

    curves.push({
      loadFactor: lam,
      linearDriftMm: linDrift,
      secondOrderElasticDriftMm: Math.min(450, gnaDrift),
      gmniDriftMm: Math.min(450, gmniDrift),
      gmniActive,
    });
  }

  const requiresDirectAnalysisWarning = b2Amplification > 1.5 || eigenvalueLambdaCr < 10;
  const pass = !isElasticUnstable && interactionIndex <= 1.0;

  return {
    alphaPrPy,
    tauB,
    stiffnessReductionFactor,
    eiEffectiveKnm2,
    notionalLoadKn,
    initialImperfectionMm,
    peNominalKn,
    peEffectiveKn,
    eigenvalueLambdaCr,
    stabilityIndexTheta,
    b2Amplification,
    isElasticUnstable,
    firstOrderDriftMm,
    secondOrderDriftMm,
    firstOrderBaseMomentKnm,
    secondOrderBaseMomentKnm,
    momentAmplificationRatio,
    interactionIndex,
    gmniPeakLoadFactor,
    overpredictionEigenVsGmniPct,
    requiresDirectAnalysisWarning,
    pass,
    curves,
  };
}

/* ============================================================================
 * 2. PLASTIC HINGE MECHANISMS (UPPER-BOUND) & STATIC PUSHOVER CURVE
 * ========================================================================== */

export type PlasticMechanismType = 'BEAM' | 'SWAY' | 'COMBINED';

export interface PlasticPushoverInput {
  spanLM: number; // Portal frame span L (m), e.g., 8.0
  heightHM: number; // Portal frame height h (m), e.g., 4.0
  beamMpKnm: number; // Beam plastic moment M_pb (kN·m), e.g., 320
  columnMpKnm: number; // Column plastic moment M_pc (kN·m), e.g., 420
  gravityPointLoadWKn: number; // Reference midspan gravity load W (kN), e.g., 240
  lateralLoadHKn: number; // Reference lateral load H (kN), e.g., 120
  elasticStiffnessKnMm: number; // Initial lateral frame stiffness K_0 (kN/mm), e.g., 18
  totalGravityPDeltaKn: number; // Total story gravity weight for P-Δ slope P_g (kN), e.g., 1800
  postYieldHardeningRatio?: number; // α_s (default 0.03)
}

export interface PushoverPoint {
  driftMm: number;
  driftPct: number;
  baseShearNoPDeltaKn: number;
  baseShearWithPDeltaKn: number;
}

export interface PlasticPushoverResult {
  jointMpKnm: number; // min(M_pb, M_pc) at beam-column knee
  lambdaBeam: number; // 4*(M_pj + M_pb) / (W * L)
  lambdaSway: number; // 2*(M_pc + M_pj) / (H * h)
  lambdaCombined: number; // 2*(M_pc + M_pj + M_pb) / (H*h + W*L/2)
  governingLambda: number;
  governingMechanism: PlasticMechanismType;
  plasticBaseShearVyKn: number; // Lateral shear capacity V_y = 2*(M_pc + M_pj) / h
  yieldDriftMm: number; // Δ_y = V_y / K_eff
  pDeltaStabilityTheta0: number; // θ_0 = P_g / (K_0 * h)
  postYieldSlopeKnMm: number; // K_post = α_s*K_0 - P_g/h (negative => collapse instability!)
  hasNegativePostYieldSlope: boolean;
  targetCpDriftMm: number; // 4.0% h
  baseShearAtCpKn: number;
  ductilityCapacityMu: number;
  pushoverCurve: PushoverPoint[];
}

export function computePlasticMechanismPushover(input: PlasticPushoverInput): PlasticPushoverResult {
  assertPositive(input.spanLM, 'spanLM');
  assertPositive(input.heightHM, 'heightHM');
  assertPositive(input.beamMpKnm, 'beamMpKnm');
  assertPositive(input.columnMpKnm, 'columnMpKnm');
  assertPositive(input.gravityPointLoadWKn, 'gravityPointLoadWKn');
  assertPositive(input.lateralLoadHKn, 'lateralLoadHKn');
  assertPositive(input.elasticStiffnessKnMm, 'elasticStiffnessKnMm');
  assertNonNegative(input.totalGravityPDeltaKn, 'totalGravityPDeltaKn');

  const alphaS = input.postYieldHardeningRatio ?? 0.03;
  assertNonNegative(alphaS, 'postYieldHardeningRatio');

  const L = input.spanLM;
  const h = input.heightHM;
  const Mpb = input.beamMpKnm;
  const Mpc = input.columnMpKnm;
  const Mpj = Math.min(Mpb, Mpc);

  // Exact virtual-work collapse load factors (fixed-base portal frame, midspan load W & roof lateral load H)
  const lambdaBeam = (4 * (Mpj + Mpb)) / (input.gravityPointLoadWKn * L);
  const lambdaSway = (2 * (Mpc + Mpj)) / (input.lateralLoadHKn * h);
  const lambdaCombined =
    (2 * (Mpc + Mpj + Mpb)) /
    (input.lateralLoadHKn * h + (input.gravityPointLoadWKn * L) / 2);

  let governingMechanism: PlasticMechanismType = 'BEAM';
  let governingLambda = lambdaBeam;
  if (lambdaSway < governingLambda) {
    governingLambda = lambdaSway;
    governingMechanism = 'SWAY';
  }
  if (lambdaCombined < governingLambda) {
    governingLambda = lambdaCombined;
    governingMechanism = 'COMBINED';
  }

  // Pushover curve parameters
  const plasticBaseShearVyKn = (2 * (Mpc + Mpj)) / h;
  const hMm = h * 1000;
  const kGeoKnMm = input.totalGravityPDeltaKn / hMm; // P_g / h (kN/mm)
  const pDeltaStabilityTheta0 = kGeoKnMm / input.elasticStiffnessKnMm;
  const kElasticEff = Math.max(0.1 * input.elasticStiffnessKnMm, input.elasticStiffnessKnMm - kGeoKnMm);
  const yieldDriftMm = plasticBaseShearVyKn / input.elasticStiffnessKnMm;
  const postYieldSlopeKnMm = alphaS * input.elasticStiffnessKnMm - kGeoKnMm;
  const hasNegativePostYieldSlope = postYieldSlopeKnMm < 0;

  const targetCpDriftMm = 0.04 * hMm; // 4.0% roof drift (ASCE 41 CP reference)
  const pushoverCurve: PushoverPoint[] = [];
  const numPts = 28;
  for (let i = 0; i <= numPts; i++) {
    const d = (targetCpDriftMm * i) / numPts;
    const driftPct = (d / hMm) * 100;
    const vNoPDelta =
      d <= yieldDriftMm
        ? input.elasticStiffnessKnMm * d
        : plasticBaseShearVyKn + alphaS * input.elasticStiffnessKnMm * (d - yieldDriftMm);
    const vWithPDeltaRaw =
      d <= yieldDriftMm
        ? kElasticEff * d
        : kElasticEff * yieldDriftMm + postYieldSlopeKnMm * (d - yieldDriftMm);
    pushoverCurve.push({
      driftMm: d,
      driftPct,
      baseShearNoPDeltaKn: vNoPDelta,
      baseShearWithPDeltaKn: Math.max(0, vWithPDeltaRaw),
    });
  }

  const baseShearAtCpKn = pushoverCurve[pushoverCurve.length - 1].baseShearWithPDeltaKn;
  const ductilityCapacityMu = targetCpDriftMm / Math.max(0.5, yieldDriftMm);

  return {
    jointMpKnm: Mpj,
    lambdaBeam,
    lambdaSway,
    lambdaCombined,
    governingLambda,
    governingMechanism,
    plasticBaseShearVyKn,
    yieldDriftMm,
    pDeltaStabilityTheta0,
    postYieldSlopeKnMm,
    hasNegativePostYieldSlope,
    targetCpDriftMm,
    baseShearAtCpKn,
    ductilityCapacityMu,
    pushoverCurve,
  };
}

/* ============================================================================
 * 3. CONNECTION FEM MESH CONVERGENCE, SINGULARITY & 5% PLASTIC STRAIN AUDITOR
 * ========================================================================== */

export interface FemConvergenceInput {
  meshSizeMm: number; // Element size h (mm), e.g., 8 mm
  plateThicknessMm: number; // Connection plate thickness t (mm), e.g., 16 mm
  appliedMomentKnm: number; // Applied connection moment M (kN·m), e.g., 280 kN·m
  fyMpa: number; // Plate yield stress Fy (MPa), e.g., 240 or 345 MPa
  reentrantNotchRadiusMm: number; // 0 = sharp 90° artificial corner; >0 = real fillet weld toe radius
  useElastoplasticCbfem: boolean; // True => EN 1993-1-5 Annex C 5% plastic strain limit
}

export interface FemMeshStep {
  meshSizeMm: number;
  estimatedElements: number;
  displacementErrorPct: number;
  elasticPeakStressMpa: number;
  plasticStrainPct: number;
}

export interface FemConvergenceResult {
  meshToThicknessRatio: number; // h / t
  meshQualityRating: 'FINE_CONVERGED' | 'ADEQUATE' | 'COARSE_UNCONVERGED';
  displacementErrorPct: number;
  nominalHotSpotStressMpa: number;
  elasticPeakStressMpa: number;
  hasArtificialSingularity: boolean; // True when sharp corner (r_n === 0) & elastic analysis
  equivalentPlasticStrainPct: number;
  ec3PlasticStrainLimitPct: number; // 5.0% per EN 1993-1-5 Annex C
  pass: boolean;
  refinementSeries: FemMeshStep[];
}

export function computeFemMeshConvergence(input: FemConvergenceInput): FemConvergenceResult {
  assertPositive(input.meshSizeMm, 'meshSizeMm');
  assertPositive(input.plateThicknessMm, 'plateThicknessMm');
  assertPositive(input.appliedMomentKnm, 'appliedMomentKnm');
  assertPositive(input.fyMpa, 'fyMpa');
  assertNonNegative(input.reentrantNotchRadiusMm, 'reentrantNotchRadiusMm');

  const t = input.plateThicknessMm;
  const h = input.meshSizeMm;
  const meshToThicknessRatio = h / t;

  // Reference nominal hot-spot bending stress in end-plate / flange zone: scales with M / t^1.45
  const nominalHotSpotStressMpa =
    (input.appliedMomentKnm * 54) / Math.pow(t, 1.35);

  const evalAtH = (hVal: number): FemMeshStep => {
    // 2D/3D plate shell element count scales inversely with h²
    const estimatedElements = Math.round(145000 / (hVal * hVal));
    // O(h^2) displacement convergence error relative to exact solution
    const displacementErrorPct = Math.min(35, 2.4 * Math.pow(hVal / t, 1.85));

    // Stress concentration at corner:
    // Sharp corner (r_n == 0) creates classic Williams stress singularity σ ~ h^(-0.45) that NEVER converges!
    // Realistic weld toe radius r_n > 0 produces finite Kt converging as h -> 0.
    let elasticPeakStressMpa: number;
    if (input.reentrantNotchRadiusMm < 0.25) {
      elasticPeakStressMpa = nominalHotSpotStressMpa * (1.15 + 1.95 * Math.pow(t / hVal, 0.45));
    } else {
      const ktExact = 1.0 + 1.35 * Math.sqrt(t / (input.reentrantNotchRadiusMm + 1.5));
      const meshCapture = 1 - 0.18 * Math.min(1, hVal / (input.reentrantNotchRadiusMm + 4));
      elasticPeakStressMpa = nominalHotSpotStressMpa * ktExact * meshCapture;
    }

    // Elastoplastic CBFEM equivalent plastic strain (converges smoothly via Neuber-like redistribution)
    const epsYieldPct = (input.fyMpa / 200000) * 100;
    const overloadRatio = nominalHotSpotStressMpa / input.fyMpa;
    let plasticStrainPct = 0;
    if (overloadRatio > 0.72) {
      const basePl = 2.6 * Math.pow(overloadRatio - 0.72, 1.75) + epsYieldPct * 0.4;
      const meshScale = 1 + 0.08 * Math.min(2, t / Math.max(2, hVal));
      plasticStrainPct = Math.min(18, basePl * meshScale);
    }

    return {
      meshSizeMm: hVal,
      estimatedElements,
      displacementErrorPct,
      elasticPeakStressMpa,
      plasticStrainPct,
    };
  };

  const current = evalAtH(h);
  const meshQualityRating =
    meshToThicknessRatio <= 0.65
      ? 'FINE_CONVERGED'
      : meshToThicknessRatio <= 1.25
        ? 'ADEQUATE'
        : 'COARSE_UNCONVERGED';

  const hasArtificialSingularity =
    input.reentrantNotchRadiusMm < 0.25 && !input.useElastoplasticCbfem;

  const ec3PlasticStrainLimitPct = 5.0;
  const pass = input.useElastoplasticCbfem
    ? current.plasticStrainPct <= ec3PlasticStrainLimitPct && meshQualityRating !== 'COARSE_UNCONVERGED'
    : !hasArtificialSingularity &&
      current.elasticPeakStressMpa <= input.fyMpa &&
      meshQualityRating !== 'COARSE_UNCONVERGED';

  const meshSteps = [32, 20, 14, 10, 6, 3];
  const refinementSeries = meshSteps.map((size) => evalAtH(size));

  return {
    meshToThicknessRatio,
    meshQualityRating,
    displacementErrorPct: current.displacementErrorPct,
    nominalHotSpotStressMpa,
    elasticPeakStressMpa: current.elasticPeakStressMpa,
    hasArtificialSingularity,
    equivalentPlasticStrainPct: current.plasticStrainPct,
    ec3PlasticStrainLimitPct,
    pass,
    refinementSeries,
  };
}

/* ============================================================================
 * 4. ADVANCED ANALYSIS HIERARCHY MATRIX (LA → LBA → GNA → MNA → GMNIA)
 * ========================================================================== */

export interface AdvancedAnalysisMethodSpec {
  code: 'LA' | 'LBA' | 'GNA' | 'MNA' | 'GMNIA';
  nameFa: string;
  nameEn: string;
  geometryModeFa: string;
  materialModeFa: string;
  imperfectionsIncluded: boolean;
  primaryUseFa: string;
  keyWarningFa: string;
}

export const ADVANCED_ANALYSIS_METHODS: AdvancedAnalysisMethodSpec[] = [
  {
    code: 'LA',
    nameFa: 'تحلیل خطی مرتبه اول (Linear Elastic)',
    nameEn: 'Linear Elastic Analysis (LA)',
    geometryModeFa: 'هندسه تغییرشکل‌نیافته (مرتبه اول)',
    materialModeFa: 'الاستیک خطی نامحدود',
    imperfectionsIncluded: false,
    primaryUseFa: 'برآورد اولیه، قاب‌های مهاربندی‌شده بسیار صلب ($\\alpha_{cr} \\ge 10$) و کنترل خیز بهره‌برداری',
    keyWarningFa: 'اثرات $P\\text{–}\\Delta$ و کاهش سختی ناشی از تسلیم را نادیده می‌گیرد؛ در قاب‌های لاغر ناایمن است.',
  },
  {
    code: 'LBA',
    nameFa: 'تحلیل کمانش خطی ویژه‌مقداری (Eigenvalue Buckling)',
    nameEn: 'Linear Buckling Analysis (LBA)',
    geometryModeFa: 'ماتریس سختی هندسی $[K_G]$ خطی',
    materialModeFa: 'الاستیک خطی',
    imperfectionsIncluded: false,
    primaryUseFa: 'یافتن ضریب بحرانی الاستیک $\\lambda_{cr} = \\alpha_{cr}$ و شکل مد کمانش جهت تعریف نقص اولیه',
    keyWarningFa: 'حد بالای غیرواقعی می‌دهد! بدون درنظرگرفتن تسلیم و نقص اولیه هرگز مبنای ظرفیت نهایی نیست.',
  },
  {
    code: 'GNA',
    nameFa: 'تحلیل غیرخطی هندسی (مرتبه دوم الاستیک / Direct Analysis)',
    nameEn: 'Geometrically Nonlinear Elastic (GNA / Direct Analysis)',
    geometryModeFa: 'تعادل روی هندسه تغییرشکل‌یافته ($P\\text{–}\\Delta$ و $P\\text{–}\\delta$)',
    materialModeFa: 'الاستیک با کاهش سختی $0.80\\,\\tau_b EI$ در AISC Ch. C',
    imperfectionsIncluded: true,
    primaryUseFa: 'روش استاندارد طراحی مدرن AISC 360-22 (Direct Analysis) برای قاب‌های فولادی واقعی با $K=1$',
    keyWarningFa: 'بازتوزیع پلاستیک واقعی پس از تشکیل مفصل اول را مدل نمی‌کند و به کنترل اندرکنش عضو نیاز دارد.',
  },
  {
    code: 'MNA',
    nameFa: 'تحلیل غیرخطی مصالح (تحلیل پلاستیک مرتبه اول)',
    nameEn: 'Materially Nonlinear Analysis (MNA / Plastic Hinge)',
    geometryModeFa: 'مرتبه اول (بدون $P\\text{–}\\Delta$)',
    materialModeFa: 'الاستوپلاستیک با تشکیل مفصل پلاستیک',
    imperfectionsIncluded: false,
    primaryUseFa: 'تعیین مکانیزم فروریزش پلاستیک (تیر/جانبی/ترکیبی) و ظرفیت ذخیره بازتوزیع لنگر در تیرهای مهارشده',
    keyWarningFa: 'در قاب‌های چندطبقه بدون $P\\text{–}\\Delta$، افت مقاومت پس از تسلیم را پنهان می‌کند.',
  },
  {
    code: 'GMNIA',
    nameFa: 'تحلیل کامل غیرخطی هندسی و مصالح با نقص اولیه (GMNIA / Pushover / NLTHA)',
    nameEn: 'Full Geometric + Material Nonlinear with Imperfections (GMNIA)',
    geometryModeFa: 'تغییرشکل بزرگ ($P\\text{–}\\Delta$ و $P\\text{–}\\delta$ کامل)',
    materialModeFa: 'الاستوپلاستیک واقعی با تنش پسماند و سخت‌شوندگی',
    imperfectionsIncluded: true,
    primaryUseFa: 'ارزیابی عملکرد لرزه‌ای (Pushover / NLTHA)، تیرورق‌های لاغر و اتصالات پیچیده CBFEM/ABAQUS',
    keyWarningFa: 'شدیداً حساس به مش، تماس، الگوی نقص اولیه و همگرایی عددی است؛ کنترل مستقل دستی الزامی است.',
  },
];
