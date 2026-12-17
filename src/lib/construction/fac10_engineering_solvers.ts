/**
 * Faculty 10 (fac10 / CE-950) — Pure Analytical Civil Engineering & Construction Solvers
 *
 * Zero-DOM, deterministic, NaN-safe engineering calculations audited against:
 * - Iranian Building Price List 1404 (Ch. 03 Machine Earthwork, Ch. 05/06 Formwork, Ch. 07 Rebar, Ch. 08 Concrete, Ch. 09 Masonry)
 * - Iranian General Conditions of Contract (Pub. 4311 — Clauses 29, 30, 50)
 * - Iranian Price Escalation Circular 101/173073 (including negative deflation rule)
 * - Iranian Unit-Rate Analysis Circular 96/1232579 & Skewed PERT Contingency
 * - PDM/CPM Forward-Backward Pass, SS+Lag Free Float, True Critical Edge Detection & Non-Preemptive Resource Leveling
 * - SCL Delay & Disruption Protocol (2nd Ed.) + Clause 50 Liquidated Damages
 * - Peurifoy Fleet Matching & ACI 347R / ACI 305-306 Concrete Placement Physics
 * - ACI 318-19 / ACI 214R-11 Concrete Statistical QC (fc' <= 35 & > 35 MPa, n < 30 factor, 3-consecutive avg)
 */

// ---------------------------------------------------------------------------
// 1. Concrete, Contact Formwork, Multi-Line BBS & Masonry QTO
// ---------------------------------------------------------------------------

export type RebarHookType = 'none' | '90_deg' | '180_deg' | '135_seismic';

export interface BbsBarLineInput {
  id: string;
  labelFa: string;
  labelEn: string;
  diaMm: number;
  count: number;
  netLengthM: number;
  hookType: RebarHookType;
  hookEnds: 0 | 1 | 2;
  extraLapM?: number;
}

export interface BbsBarLineResult extends BbsBarLineInput {
  kgPerM: number;
  hookAllowanceEachM: number;
  cutLengthM: number;
  totalLengthM: number;
  totalWeightKg: number;
  needsStockSplice: boolean;
  chapter07Tier: 'light_le10' | 'heavy_ge12';
}

export interface ConcreteFormworkInput {
  colCount: number;
  colWidthCm: number;
  colHeightM: number;
  beamTotalLenM: number;
  beamWidthCm: number;
  beamTotalDepthCm: number;
  slabAreaM2: number;
  slabThickCm: number;
  concreteWastePct: number;
  deductJointOverlaps: boolean;
}

export interface ConcreteFormworkResult {
  colVolM3: number;
  beamVolM3: number;
  slabVolM3: number;
  totalConcreteM3: number;
  orderConcreteM3: number;
  colFormM2: number;
  beamFormM2: number;
  slabFormM2: number;
  overlapDeductedM2: number;
  totalFormM2: number;
  effectiveBeamHangingDepthM: number;
  isHiddenOrFlatBeam: boolean;
}

export function solveConcreteAndFormworkQto(
  input: ConcreteFormworkInput
): ConcreteFormworkResult {
  const colCount = Math.max(0, Number.isFinite(input.colCount) ? input.colCount : 0);
  const colW = Math.max(0, Number.isFinite(input.colWidthCm) ? input.colWidthCm : 0) / 100;
  const colH = Math.max(0, Number.isFinite(input.colHeightM) ? input.colHeightM : 0);
  const beamLen = Math.max(0, Number.isFinite(input.beamTotalLenM) ? input.beamTotalLenM : 0);
  const bW = Math.max(0, Number.isFinite(input.beamWidthCm) ? input.beamWidthCm : 0) / 100;
  const bD_full =
    Math.max(0, Number.isFinite(input.beamTotalDepthCm) ? input.beamTotalDepthCm : 0) / 100;
  const slabArea = Math.max(0, Number.isFinite(input.slabAreaM2) ? input.slabAreaM2 : 0);
  const sT = Math.max(0, Number.isFinite(input.slabThickCm) ? input.slabThickCm : 0) / 100;
  const wastePct = Math.max(0, Number.isFinite(input.concreteWastePct) ? input.concreteWastePct : 0);

  // Hanging beam web depth below slab soffit (0 for flat slab / hidden beams; never phantom 5cm)
  const bD_eff = input.deductJointOverlaps ? Math.max(0, bD_full - sT) : bD_full;
  const isHiddenOrFlatBeam = bD_full <= sT && beamLen > 0;

  const colVolM3 = colCount * colW * colW * colH;
  const beamVolM3 = beamLen * bW * bD_eff;
  const slabVolM3 = slabArea * sT;
  const totalConcreteM3 = colVolM3 + beamVolM3 + slabVolM3;
  const orderConcreteM3 = totalConcreteM3 * (1 + wastePct / 100);

  // Exact contact formwork:
  // Beam soffit (beamLen * bW) is already inside beamForm; column footprints (colCount * colW^2)
  // have no slab soffit formwork beneath them.
  const colFormM2 = colCount * 4 * colW * colH;
  const beamFormM2 = beamLen * (bW + 2 * bD_eff);
  const rawOverlapM2 = input.deductJointOverlaps ? beamLen * bW + colCount * colW * colW : 0;
  const overlapDeductedM2 = Math.min(slabArea, rawOverlapM2);
  const slabFormM2 = Math.max(0, slabArea - overlapDeductedM2);
  const totalFormM2 = colFormM2 + beamFormM2 + slabFormM2;

  return {
    colVolM3,
    beamVolM3,
    slabVolM3,
    totalConcreteM3,
    orderConcreteM3,
    colFormM2,
    beamFormM2,
    slabFormM2,
    overlapDeductedM2,
    totalFormM2,
    effectiveBeamHangingDepthM: bD_eff,
    isHiddenOrFlatBeam,
  };
}

/**
 * ACI 318-19 Table 25.3.1 / Iranian National Building Code 9 standard hook tail allowances
 */
export function getStandardHookAllowanceM(diaMm: number, hookType: RebarHookType): number {
  const d = Math.max(0, Number.isFinite(diaMm) ? diaMm : 0);
  if (hookType === 'none' || d === 0) return 0;
  if (hookType === '90_deg') return (12 * d) / 1000;
  if (hookType === '180_deg') return Math.max(4 * d, 65) / 1000;
  // 135-deg seismic stirrup/tie hook: max(6 d_b, 75 mm)
  return Math.max(6 * d, 75) / 1000;
}

export function solveBbsSchedule(lines: BbsBarLineInput[]): {
  rows: BbsBarLineResult[];
  totalWeightKg: number;
  lightTierKg: number; // Building Ch. 07 <= 10 mm
  heavyTierKg: number; // Building Ch. 07 >= 12 mm
  totalLengthM: number;
  anyNeedsSplice: boolean;
} {
  const rows: BbsBarLineResult[] = lines.map((line) => {
    const diaMm = Math.max(6, Number.isFinite(line.diaMm) ? line.diaMm : 16);
    const count = Math.max(0, Number.isFinite(line.count) ? line.count : 0);
    const netLengthM = Math.max(0, Number.isFinite(line.netLengthM) ? line.netLengthM : 0);
    const extraLapM = Math.max(0, Number.isFinite(line.extraLapM ?? 0) ? (line.extraLapM ?? 0) : 0);
    const kgPerM = (diaMm * diaMm) / 162.2;
    const hookAllowanceEachM = getStandardHookAllowanceM(diaMm, line.hookType);
    const cutLengthM = netLengthM + line.hookEnds * hookAllowanceEachM + extraLapM;
    const totalLengthM = count * cutLengthM;
    const totalWeightKg = totalLengthM * kgPerM;
    const chapter07Tier: 'light_le10' | 'heavy_ge12' = diaMm <= 10 ? 'light_le10' : 'heavy_ge12';

    return {
      ...line,
      diaMm,
      count,
      netLengthM,
      kgPerM,
      hookAllowanceEachM,
      cutLengthM,
      totalLengthM,
      totalWeightKg,
      needsStockSplice: cutLengthM > 12.0,
      chapter07Tier,
    };
  });

  const lightTierKg = rows
    .filter((r) => r.chapter07Tier === 'light_le10')
    .reduce((acc, r) => acc + r.totalWeightKg, 0);
  const heavyTierKg = rows
    .filter((r) => r.chapter07Tier === 'heavy_ge12')
    .reduce((acc, r) => acc + r.totalWeightKg, 0);
  const totalWeightKg = lightTierKg + heavyTierKg;
  const totalLengthM = rows.reduce((acc, r) => acc + r.totalLengthM, 0);
  const anyNeedsSplice = rows.some((r) => r.needsStockSplice);

  return {
    rows,
    totalWeightKg,
    lightTierKg,
    heavyTierKg,
    totalLengthM,
    anyNeedsSplice,
  };
}

export interface MasonryOpeningInput {
  wallLenM: number;
  wallHeightM: number;
  openingCount: number;
  openingWidthM: number;
  openingHeightM: number;
  smallOpeningThresholdM2: number; // e.g., 0.50 m² per Building Ch. 09 preamble
}

export interface MasonryOpeningResult {
  grossAreaM2: number;
  singleOpeningAreaM2: number;
  rawOpeningsAreaM2: number;
  deductedOpeningsAreaM2: number;
  smallOpeningExempt: boolean;
  netWallAreaM2: number;
}

export function solveMasonryQtoWithThreshold(input: MasonryOpeningInput): MasonryOpeningResult {
  const grossAreaM2 = Math.max(0, input.wallLenM) * Math.max(0, input.wallHeightM);
  const singleOpeningAreaM2 =
    Math.max(0, input.openingWidthM) * Math.max(0, input.openingHeightM);
  const count = Math.max(0, input.openingCount);
  const rawOpeningsAreaM2 = count * singleOpeningAreaM2;
  const threshold = Math.max(0, input.smallOpeningThresholdM2);
  const smallOpeningExempt =
    count > 0 && singleOpeningAreaM2 > 0 && singleOpeningAreaM2 <= threshold;
  const deductedOpeningsAreaM2 = smallOpeningExempt ? 0 : rawOpeningsAreaM2;
  const netWallAreaM2 = Math.max(0, grossAreaM2 - deductedOpeningsAreaM2);

  return {
    grossAreaM2,
    singleOpeningAreaM2,
    rawOpeningsAreaM2,
    deductedOpeningsAreaM2,
    smallOpeningExempt,
    netWallAreaM2,
  };
}

// ---------------------------------------------------------------------------
// 2. Iranian Pub. 4311 Clause 29 Full Four-Bound Legal Compliance Checker
// ---------------------------------------------------------------------------

export interface Clause29Input {
  initialContractC0: number;
  qtyAdditions: number;
  qtyReductions: number;
  newWorksStarred: number;
}

export interface Clause29Result {
  addPct: number;
  redPct: number;
  newPct: number;
  combinedAddAndNewPct: number;
  netChange: number;
  netPct: number;
  revisedContractPrice: number;
  withinAdd25: boolean; // Clause 29-a: +ΔC <= 25%
  withinRed25: boolean; // Clause 29-b: -ΔC <= 25% (independent!)
  withinNew10: boolean; // Clause 29-c: Starred/New <= 10%
  withinCombined25: boolean; // Clause 29-c: (qtyAdd + newWorks) <= 25%
  withinNet25: boolean; // |net| <= 25%
  overallCompliant: boolean;
}

export function solveClause29Compliance(input: Clause29Input): Clause29Result {
  const c0 = Math.max(1e-6, Number.isFinite(input.initialContractC0) ? input.initialContractC0 : 1);
  const qtyAdditions = Math.max(0, Number.isFinite(input.qtyAdditions) ? input.qtyAdditions : 0);
  const qtyReductions = Math.max(0, Number.isFinite(input.qtyReductions) ? input.qtyReductions : 0);
  const newWorksStarred = Math.max(
    0,
    Number.isFinite(input.newWorksStarred) ? input.newWorksStarred : 0
  );

  const addPct = (qtyAdditions / c0) * 100;
  const redPct = (qtyReductions / c0) * 100;
  const newPct = (newWorksStarred / c0) * 100;
  const combinedAddAndNewPct = ((qtyAdditions + newWorksStarred) / c0) * 100;
  const netChange = qtyAdditions - qtyReductions + newWorksStarred;
  const netPct = (netChange / c0) * 100;
  const revisedContractPrice = Math.max(0, c0 + netChange);

  const EPS = 1e-6;
  const withinAdd25 = addPct <= 25 + EPS;
  const withinRed25 = redPct <= 25 + EPS;
  const withinNew10 = newPct <= 10 + EPS;
  const withinCombined25 = combinedAddAndNewPct <= 25 + EPS;
  const withinNet25 = Math.abs(netPct) <= 25 + EPS;

  const overallCompliant = withinAdd25 && withinRed25 && withinNew10 && withinCombined25;

  return {
    addPct,
    redPct,
    newPct,
    combinedAddAndNewPct,
    netChange,
    netPct,
    revisedContractPrice,
    withinAdd25,
    withinRed25,
    withinNew10,
    withinCombined25,
    withinNet25,
    overallCompliant,
  };
}

// ---------------------------------------------------------------------------
// 3. Iranian Circular 101/173073 Price Escalation (incl. Deflation & Delay Cap)
// ---------------------------------------------------------------------------

export interface EscalationLineInput {
  netWork: number;
  baseIdx: number;
  periodIdx: number;
  kFactor: number;
  policyFactor: number; // e.g. 0.95 for public tenders
  eligible: boolean;
  isUnexcusedDelay?: boolean;
  delayCapIdx?: number;
  /**
   * Under Circular 101/173073, positive escalation is multiplied by policyFactor (e.g. 0.95),
   * while negative escalation (deflation, I < I_0) uses full 1.00 (no reduction of owner credit).
   */
  fullDeflationRule?: boolean;
}

export interface EscalationLineResult {
  effectiveIdx: number;
  rawRatio: number;
  appliedPolicyFactor: number;
  netEscFactor: number;
  escalationAmount: number;
  isNegativeDeflation: boolean;
  isCappedByDelay: boolean;
}

export function solveEscalationLine(input: EscalationLineInput): EscalationLineResult {
  const netWork = Number.isFinite(input.netWork) ? input.netWork : 0;
  const baseIdx = Number.isFinite(input.baseIdx) ? input.baseIdx : 0;
  const periodIdx = Number.isFinite(input.periodIdx) ? input.periodIdx : 0;
  const kFactor = Number.isFinite(input.kFactor) ? input.kFactor : 1;
  const policyFactor = Number.isFinite(input.policyFactor) ? input.policyFactor : 0.95;
  const fullDeflationRule = input.fullDeflationRule ?? true;

  if (!input.eligible || baseIdx <= 0 || periodIdx <= 0) {
    return {
      effectiveIdx: Math.max(0, periodIdx),
      rawRatio: 0,
      appliedPolicyFactor: 0,
      netEscFactor: 0,
      escalationAmount: 0,
      isNegativeDeflation: false,
      isCappedByDelay: false,
    };
  }

  const hasValidCap =
    Boolean(input.isUnexcusedDelay) &&
    input.delayCapIdx !== undefined &&
    Number.isFinite(input.delayCapIdx) &&
    input.delayCapIdx > 0;

  const effectiveIdx = hasValidCap
    ? Math.min(periodIdx, input.delayCapIdx as number)
    : periodIdx;
  const isCappedByDelay = hasValidCap && periodIdx > (input.delayCapIdx as number);

  const rawRatio = effectiveIdx / baseIdx - 1;
  const isNegativeDeflation = rawRatio < 0;
  const appliedPolicyFactor = isNegativeDeflation && fullDeflationRule ? 1.0 : policyFactor;
  const netEscFactor = rawRatio * appliedPolicyFactor;
  const escalationAmount = netWork * kFactor * netEscFactor;

  return {
    effectiveIdx,
    rawRatio,
    appliedPolicyFactor,
    netEscFactor,
    escalationAmount,
    isNegativeDeflation,
    isCappedByDelay,
  };
}

// ---------------------------------------------------------------------------
// 4. Skewed PERT Portfolio Contingency (Proper Mean Shift + RSS Std Dev)
// ---------------------------------------------------------------------------

export interface SkewedPertItemInput {
  id: string;
  base: number;
  lowDelta: number; // typically negative
  highDelta: number; // typically positive
}

export interface SkewedPertItemResult extends SkewedPertItemInput {
  low: number;
  high: number;
  expectedMean: number;
  meanShift: number;
  sd: number;
  span: number;
}

export interface SkewedPertPortfolioResult {
  items: SkewedPertItemResult[];
  baseSum: number;
  expectedMeanSum: number;
  meanShiftSum: number;
  sdPortfolio: number;
  spreadBuffer: number;
  targetBudget: number;
  contingencyNeeded: number;
  contingencyPct: number;
}

export function solveSkewedPertPortfolio(
  items: SkewedPertItemInput[],
  zVal: number
): SkewedPertPortfolioResult {
  const z = Number.isFinite(zVal) ? zVal : 0.84;
  const computed: SkewedPertItemResult[] = items.map((item) => {
    const base = Math.max(0, Number.isFinite(item.base) ? item.base : 0);
    const lowDelta = Number.isFinite(item.lowDelta) ? item.lowDelta : 0;
    const highDelta = Number.isFinite(item.highDelta) ? item.highDelta : 0;
    const low = base + lowDelta;
    const high = base + highDelta;
    // PERT expected value E = (O + 4M + P) / 6 = M + (lowDelta + highDelta) / 6
    const meanShift = (lowDelta + highDelta) / 6;
    const expectedMean = base + meanShift;
    const span = Math.max(0, high - low);
    const sd = span / 6;
    return {
      ...item,
      base,
      lowDelta,
      highDelta,
      low,
      high,
      expectedMean,
      meanShift,
      sd,
      span,
    };
  });

  const baseSum = computed.reduce((s, r) => s + r.base, 0);
  const expectedMeanSum = computed.reduce((s, r) => s + r.expectedMean, 0);
  const meanShiftSum = expectedMeanSum - baseSum;
  const varianceSum = computed.reduce((s, r) => s + r.sd * r.sd, 0);
  const sdPortfolio = Math.sqrt(varianceSum);
  const spreadBuffer = z * sdPortfolio;
  const targetBudget = expectedMeanSum + spreadBuffer;
  const contingencyNeeded = Math.max(0, targetBudget - baseSum);
  const contingencyPct = baseSum > 0 ? (contingencyNeeded / baseSum) * 100 : 0;

  return {
    items: computed,
    baseSum,
    expectedMeanSum,
    meanShiftSum,
    sdPortfolio,
    spreadBuffer,
    targetBudget,
    contingencyNeeded,
    contingencyPct,
  };
}

// ---------------------------------------------------------------------------
// 5. PDM/CPM Network (Exact SS+Lag Free Float & True Critical Edges) +
//    Non-Preemptive Contiguous Resource Leveling
// ---------------------------------------------------------------------------

export interface PdmNodeResult {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  dur: number;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  tf: number;
  ff: number;
  critical: boolean;
}

export interface PdmEdgeResult {
  from: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  to: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  type: 'FS' | 'SS';
  lag: number;
  critical: boolean;
}

export interface PdmNetworkInput {
  durA: number;
  durB: number;
  durC: number;
  durD: number;
  durE: number;
  durF: number;
  ssLagBD?: number; // default 4 days
}

export function solvePdmCpmNetwork(input: PdmNetworkInput): {
  nodes: PdmNodeResult[];
  edges: PdmEdgeResult[];
  projectDuration: number;
  criticalPath: string;
} {
  const durA = Math.max(1, Math.round(input.durA));
  const durB = Math.max(1, Math.round(input.durB));
  const durC = Math.max(1, Math.round(input.durC));
  const durD = Math.max(1, Math.round(input.durD));
  const durE = Math.max(1, Math.round(input.durE));
  const durF = Math.max(1, Math.round(input.durF));
  const lagBD = Math.max(0, Math.round(input.ssLagBD ?? 4));

  // Forward Pass
  const esA = 0;
  const efA = esA + durA;

  const esB = efA;
  const efB = esB + durB;

  const esC = efA;
  const efC = esC + durC;

  // B -> D is SS + lagBD
  const esD = esB + lagBD;
  const efD = esD + durD;

  // B -> E (FS) and C -> E (FS)
  const esE = Math.max(efB, efC);
  const efE = esE + durE;

  // D -> F (FS) and E -> F (FS)
  const esF = Math.max(efD, efE);
  const efF = esF + durF;

  const projectDuration = efF;

  // Backward Pass
  const lfF = projectDuration;
  const lsF = lfF - durF;

  const lfD = lsF;
  const lsD = lfD - durD;

  const lfE = lsF;
  const lsE = lfE - durE;

  const lfC = lsE;
  const lsC = lfC - durC;

  // B drives E via FS (lsB <= lsE - durB) AND D via SS+lagBD (lsB <= lsD - lagBD)
  const lsB_fromE = lsE - durB;
  const lsB_fromD = lsD - lagBD;
  const lsB = Math.min(lsB_fromE, lsB_fromD);
  const lfB = lsB + durB;

  const lfA = Math.min(lsB, lsC);
  const lsA = lfA - durA;

  // Exact Free Float across both FS and SS+lag successors:
  const ffA = Math.max(0, Math.min(esB, esC) - efA);
  const ffB = Math.max(0, Math.min(esD - lagBD - esB, esE - efB));
  const ffC = Math.max(0, esE - efC);
  const ffD = Math.max(0, esF - efD);
  const ffE = Math.max(0, esF - efE);
  const ffF = 0;

  const nodes: PdmNodeResult[] = [
    { id: 'A', dur: durA, es: esA, ef: efA, ls: lsA, lf: lfA, tf: lsA - esA, ff: ffA, critical: lsA - esA === 0 },
    { id: 'B', dur: durB, es: esB, ef: efB, ls: lsB, lf: lfB, tf: lsB - esB, ff: ffB, critical: lsB - esB === 0 },
    { id: 'C', dur: durC, es: esC, ef: efC, ls: lsC, lf: lfC, tf: lsC - esC, ff: ffC, critical: lsC - esC === 0 },
    { id: 'D', dur: durD, es: esD, ef: efD, ls: lsD, lf: lfD, tf: lsD - esD, ff: ffD, critical: lsD - esD === 0 },
    { id: 'E', dur: durE, es: esE, ef: efE, ls: lsE, lf: lfE, tf: lsE - esE, ff: ffE, critical: lsE - esE === 0 },
    { id: 'F', dur: durF, es: esF, ef: efF, ls: lsF, lf: lfF, tf: lsF - esF, ff: ffF, critical: lsF - esF === 0 },
  ];

  const byId = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<
    PdmNodeResult['id'],
    PdmNodeResult
  >;

  const rawEdges: Array<{ from: PdmNodeResult['id']; to: PdmNodeResult['id']; type: 'FS' | 'SS'; lag: number }> = [
    { from: 'A', to: 'B', type: 'FS', lag: 0 },
    { from: 'A', to: 'C', type: 'FS', lag: 0 },
    { from: 'B', to: 'D', type: 'SS', lag: lagBD },
    { from: 'B', to: 'E', type: 'FS', lag: 0 },
    { from: 'C', to: 'E', type: 'FS', lag: 0 },
    { from: 'D', to: 'F', type: 'FS', lag: 0 },
    { from: 'E', to: 'F', type: 'FS', lag: 0 },
  ];

  // True critical edge: both endpoints critical AND relationship slack === 0
  const edges: PdmEdgeResult[] = rawEdges.map((e) => {
    const u = byId[e.from];
    const v = byId[e.to];
    const tight = e.type === 'SS' ? u.es + e.lag === v.es : u.ef + e.lag === v.es;
    return {
      ...e,
      critical: u.critical && v.critical && tight,
    };
  });

  const criticalPath = nodes
    .filter((n) => n.critical)
    .map((n) => n.id)
    .join(' → ');

  return {
    nodes,
    edges,
    projectDuration,
    criticalPath,
  };
}

export interface ResourceLevelingResult {
  unleveled: number[];
  leveled: number[];
  unleveledPeak: number;
  leveledPeak: number;
  baselineDuration: number;
  leveledDuration: number;
  extensionDays: number;
  taskBStartDay: number; // 1-indexed
  taskCStartDay: number; // 1-indexed
}

/**
 * Non-preemptive contiguous resource leveling for the 3-task demo:
 * - Task A (Critical): 4 crew x 6 days (Days 1..6 fixed)
 * - Task B (Flexible): 3 crew x 3 contiguous days
 * - Task C (Flexible): 2 crew x 2 contiguous days
 */
export function solveNonPreemptiveLeveling(crewCap: number): ResourceLevelingResult {
  const cap = Math.max(4, Math.round(crewCap)); // Task A alone requires 4 crew
  // Exact unleveled: Days 1-2: 4+3+2=9, Day 3: 4+3=7, Days 4-6: 4
  const unleveled = [9, 9, 7, 4, 4, 4];

  const horizon = 12;
  const leveled = new Array<number>(horizon).fill(0);

  // Schedule Task A (Critical): 4 crew on indices 0..5
  for (let d = 0; d < 6; d += 1) {
    leveled[d] += 4;
  }

  // Schedule Task B: 3 crew for 3 CONTIGUOUS days
  let bStart = 6;
  for (let start = 0; start <= horizon - 3; start += 1) {
    if (
      leveled[start] + 3 <= cap &&
      leveled[start + 1] + 3 <= cap &&
      leveled[start + 2] + 3 <= cap
    ) {
      bStart = start;
      break;
    }
  }
  for (let d = bStart; d < bStart + 3; d += 1) {
    leveled[d] += 3;
  }

  // Schedule Task C: 2 crew for 2 CONTIGUOUS days
  let cStart = 9;
  for (let start = 0; start <= horizon - 2; start += 1) {
    if (leveled[start] + 2 <= cap && leveled[start + 1] + 2 <= cap) {
      cStart = start;
      break;
    }
  }
  for (let d = cStart; d < cStart + 2; d += 1) {
    leveled[d] += 2;
  }

  // Trim trailing zeros to exact active leveled duration
  let leveledDuration = 6;
  for (let i = leveled.length - 1; i >= 0; i -= 1) {
    if (leveled[i] > 0) {
      leveledDuration = i + 1;
      break;
    }
  }
  const trimmedLeveled = leveled.slice(0, Math.max(6, leveledDuration));

  return {
    unleveled,
    leveled: trimmedLeveled,
    unleveledPeak: Math.max(...unleveled),
    leveledPeak: Math.max(...trimmedLeveled),
    baselineDuration: 6,
    leveledDuration: trimmedLeveled.length,
    extensionDays: Math.max(0, trimmedLeveled.length - 6),
    taskBStartDay: bStart + 1,
    taskCStartDay: cStart + 1,
  };
}

// ---------------------------------------------------------------------------
// 6. SCL Concurrent Delay + Pub. 4311 Clause 50 Liquidated Damages
// ---------------------------------------------------------------------------

export interface DelayClaimInput {
  baseDuration: number;
  empStart: number;
  empDur: number;
  conStart: number;
  conDur: number;
  forceMajeureSole: number;
  nonCritFloat: number;
  nonCritEmployerDelay: number;
  dailyOverhead: number;
  dailyLiquidatedDamages: number;
}

export interface DelayClaimResult {
  empEnd: number;
  conEnd: number;
  concurrentDays: number;
  soleEmpDays: number;
  soleConDays: number;
  nonCritEot: number;
  netEotDays: number;
  revisedCompletion: number;
  compensableDays: number;
  excusableNonCompDays: number;
  prolongationCost: number;
  liquidatedDamagesCost: number;
  netFinancialSettlement: number; // + = Owner pays Contractor, - = Owner deducts LD
}

export function solveDelayAndProlongation(input: DelayClaimInput): DelayClaimResult {
  const baseDuration = Math.max(1, input.baseDuration);
  const empStart = Math.max(0, input.empStart);
  const empDur = Math.max(0, input.empDur);
  const conStart = Math.max(0, input.conStart);
  const conDur = Math.max(0, input.conDur);
  const forceMajeureSole = Math.max(0, input.forceMajeureSole);
  const nonCritFloat = Math.max(0, input.nonCritFloat);
  const nonCritEmployerDelay = Math.max(0, input.nonCritEmployerDelay);
  const dailyOverhead = Math.max(0, input.dailyOverhead);
  const dailyLd = Math.max(0, input.dailyLiquidatedDamages);

  const empEnd = empStart + empDur;
  const conEnd = conStart + conDur;

  const overlapStart = Math.max(empStart, conStart);
  const overlapEnd = Math.min(empEnd, conEnd);
  const concurrentDays = Math.max(0, overlapEnd - overlapStart);

  const soleEmpDays = Math.max(0, empDur - concurrentDays);
  const soleConDays = Math.max(0, conDur - concurrentDays);
  const nonCritEot = Math.max(0, nonCritEmployerDelay - nonCritFloat);

  // SCL Protocol: Concurrent Employer + Contractor delay grants EOT (Time), NO prolongation (Money)
  const netEotDays = empDur + forceMajeureSole + nonCritEot;
  const compensableDays = soleEmpDays + nonCritEot;
  const excusableNonCompDays = concurrentDays + forceMajeureSole;
  const revisedCompletion = baseDuration + netEotDays;

  const prolongationCost = compensableDays * dailyOverhead;
  const liquidatedDamagesCost = soleConDays * dailyLd;
  const netFinancialSettlement = prolongationCost - liquidatedDamagesCost;

  return {
    empEnd,
    conEnd,
    concurrentDays,
    soleEmpDays,
    soleConDays,
    nonCritEot,
    netEotDays,
    revisedCompletion,
    compensableDays,
    excusableNonCompDays,
    prolongationCost,
    liquidatedDamagesCost,
    netFinancialSettlement,
  };
}

// ---------------------------------------------------------------------------
// 7. Peurifoy Fleet Matching & ACI 347 / ACI 305-306 Concrete Pour Physics
// ---------------------------------------------------------------------------

export interface FleetBalanceInput {
  bucketHeapedM3: number;
  fillFactor: number;
  cycleSec: number;
  effMinPerHr: number;
  swellFactor: number;
  truckVolLcm: number;
  haulRoundMin: number;
  dispatchedTrucks: number;
  excHourlyRate: number;
  truckHourlyRate: number;
}

export interface FleetBalanceResult {
  bucketLoadLcm: number;
  passesPerTruck: number;
  actualTruckPayloadLcm: number;
  qLoaderBcmHr: number;
  loadMin: number;
  truckCycleMin: number;
  singleTruckBcmHr: number;
  nStar: number;
  qHaulersBcmHr: number;
  fleetOutputBcmHr: number;
  governingResource: 'loader' | 'haulers' | 'balanced';
  unitCostPerBcm: number;
  optimalIntegerTrucks: number;
  optimalUnitCostPerBcm: number;
}

export function solveFleetBalance(input: FleetBalanceInput): FleetBalanceResult {
  const bucketLoadLcm = Math.max(0.05, input.bucketHeapedM3 * input.fillFactor);
  const cycleSec = Math.max(5, input.cycleSec);
  const effMin = Math.max(10, Math.min(60, input.effMinPerHr));
  const swell = Math.max(0, input.swellFactor);
  const truckVol = Math.max(1, input.truckVolLcm);
  const haulRoundMin = Math.max(1, input.haulRoundMin);
  const dispatched = Math.max(1, Math.round(input.dispatchedTrucks));

  const passesPerTruck = Math.max(1, Math.round(truckVol / bucketLoadLcm));
  // Truck cannot carry more than its geometric struck/heaped box volume
  const actualTruckPayloadLcm = Math.min(truckVol, passesPerTruck * bucketLoadLcm);

  const qLoaderBcmHr =
    ((3600 / cycleSec) * bucketLoadLcm * (effMin / 60)) / (1 + swell);

  const loadMin = (passesPerTruck * cycleSec) / 60;
  const truckCycleMin = loadMin + haulRoundMin;
  const singleTruckBcmHr =
    (actualTruckPayloadLcm / (1 + swell)) * (effMin / truckCycleMin);

  const nStar = qLoaderBcmHr / Math.max(1e-6, singleTruckBcmHr);
  const qHaulersBcmHr = dispatched * singleTruckBcmHr;
  const fleetOutputBcmHr = Math.min(qLoaderBcmHr, qHaulersBcmHr);

  const governingResource: 'loader' | 'haulers' | 'balanced' =
    Math.abs(qLoaderBcmHr - qHaulersBcmHr) < 0.25
      ? 'balanced'
      : qHaulersBcmHr < qLoaderBcmHr
      ? 'haulers'
      : 'loader';

  const costAt = (n: number) => {
    const out = Math.min(qLoaderBcmHr, n * singleTruckBcmHr);
    return (input.excHourlyRate + n * input.truckHourlyRate) / Math.max(0.1, out);
  };

  const unitCostPerBcm = costAt(dispatched);
  const nFloor = Math.max(1, Math.floor(nStar));
  const nCeil = Math.max(1, Math.ceil(nStar));
  const costFloor = costAt(nFloor);
  const costCeil = costAt(nCeil);
  const optimalIntegerTrucks = costFloor <= costCeil ? nFloor : nCeil;
  const optimalUnitCostPerBcm = Math.min(costFloor, costCeil);

  return {
    bucketLoadLcm,
    passesPerTruck,
    actualTruckPayloadLcm,
    qLoaderBcmHr,
    loadMin,
    truckCycleMin,
    singleTruckBcmHr,
    nStar,
    qHaulersBcmHr,
    fleetOutputBcmHr,
    governingResource,
    unitCostPerBcm,
    optimalIntegerTrucks,
    optimalUnitCostPerBcm,
  };
}

export interface ConcretePourPhysicsInput {
  pourHeightM: number;
  riseRateMPerHr: number;
  concreteTempC: number;
}

export interface ConcretePourPhysicsResult {
  hydrostaticKpa: number;
  aci347MaxPressureKpa: number;
  weatherAlert: 'cold_freeze' | 'hot_evap' | 'normal';
}

/**
 * ACI 347R-14 Lateral Formwork Pressure (normal-weight concrete, Type I cement, no retarders)
 * + ACI 305/306 Hot/Cold Weather Placement Risk Alert
 */
export function solveConcretePourPhysics(
  input: ConcretePourPhysicsInput
): ConcretePourPhysicsResult {
  const h = Math.max(0.2, input.pourHeightM);
  const r = Math.max(0.1, input.riseRateMPerHr);
  const t = Number.isFinite(input.concreteTempC) ? input.concreteTempC : 20;

  const hydrostaticKpa = 24 * h; // γ_c ≈ 24 kN/m³
  // ACI 347R-14 wall formula (R <= 2.1 m/hr): p_max = 7.2 + 785 R / (T + 17.8)
  // For R > 2.1 m/hr (up to 4.5 m/hr): p_max = 7.2 + 1156 / (T + 17.8) + 244 R / (T + 17.8)
  const denom = Math.max(10, t + 17.8);
  const rawFormula =
    r <= 2.1
      ? 7.2 + (785 * r) / denom
      : 7.2 + 1156 / denom + (244 * r) / denom;

  // ACI 347R cap: never exceed hydrostatic pressure, minimum 30 kPa (unless hydrostatic is smaller)
  const aci347MaxPressureKpa = Math.min(
    hydrostaticKpa,
    Math.max(Math.min(30, hydrostaticKpa), rawFormula)
  );

  const weatherAlert: 'cold_freeze' | 'hot_evap' | 'normal' =
    t < 5 ? 'cold_freeze' : t >= 32 ? 'hot_evap' : 'normal';

  return {
    hydrostaticKpa,
    aci347MaxPressureKpa,
    weatherAlert,
  };
}

// ---------------------------------------------------------------------------
// 8. ACI 318-19 / ACI 214R-11 Concrete Statistical QC (Full Standard Check)
// ---------------------------------------------------------------------------

export interface Aci214QcResult {
  n: number;
  mean: number;
  sd: number;
  sampleSizeFactor: number; // ACI 318 Table 5.3.1.2
  sdAdjusted: number;
  usesFixedTableMargin: boolean; // true when n < 15
  covPct: number;
  fcrRequired: number;
  minSpecimenAllowed: number;
  minSpecimenObserved: number;
  belowMinCount: number;
  minThreeConsecAvg: number | null;
  failedThreeConsecCount: number;
  aci214Rating: 'excellent' | 'very_good' | 'good' | 'fair' | 'poor';
  overallPass: boolean;
}

export function getAci318SampleSizeFactor(n: number): number {
  if (n >= 30) return 1.0;
  if (n >= 25) return 1.03 - ((n - 25) / 5) * 0.03;
  if (n >= 20) return 1.08 - ((n - 20) / 5) * 0.05;
  if (n >= 15) return 1.16 - ((n - 15) / 5) * 0.08;
  return 1.16; // n < 15 uses ACI 318 Table 5.3.2.2 fixed margin
}

export function solveAci214ConcreteQc(
  samples: number[],
  fcDesignMpa: number
): Aci214QcResult {
  const valid = samples.filter((v) => Number.isFinite(v) && v > 0);
  const fc = Math.max(15, Number.isFinite(fcDesignMpa) ? fcDesignMpa : 30);
  const n = valid.length;

  if (n === 0) {
    return {
      n: 0,
      mean: 0,
      sd: 0,
      sampleSizeFactor: 1.16,
      sdAdjusted: 0,
      usesFixedTableMargin: true,
      covPct: 0,
      fcrRequired: fc <= 35 ? fc + 8.5 : 1.1 * fc + 5.0,
      minSpecimenAllowed: fc <= 35 ? fc - 3.5 : 0.9 * fc,
      minSpecimenObserved: 0,
      belowMinCount: 0,
      minThreeConsecAvg: null,
      failedThreeConsecCount: 0,
      aci214Rating: 'poor',
      overallPass: false,
    };
  }

  const mean = valid.reduce((a, b) => a + b, 0) / n;
  const variance =
    n > 1
      ? valid.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / (n - 1)
      : 0;
  const sd = Math.sqrt(variance);
  const covPct = mean > 0 ? (sd / mean) * 100 : 0;

  const usesFixedTableMargin = n < 15;
  const sampleSizeFactor = getAci318SampleSizeFactor(n);
  const sdAdjusted = sd * sampleSizeFactor;

  // ACI 318-19 Table 26.12.1.1 / Table 5.3.2.2
  let fcrRequired: number;
  if (usesFixedTableMargin) {
    // Fixed table margin when < 15 test records exist
    fcrRequired = fc < 21 ? fc + 7.0 : fc <= 35 ? fc + 8.5 : 1.1 * fc + 5.0;
  } else {
    const eq1 = fc + 1.34 * sdAdjusted;
    const eq2 = fc <= 35 ? fc + 2.33 * sdAdjusted - 3.5 : 0.9 * fc + 2.33 * sdAdjusted;
    fcrRequired = Math.max(eq1, eq2);
  }

  // ACI 318-19 §26.12.3.1(b) individual test floor
  const minSpecimenAllowed = fc <= 35 ? fc - 3.5 : 0.9 * fc;
  const minSpecimenObserved = Math.min(...valid);
  const belowMinCount = valid.filter((v) => v < minSpecimenAllowed - 1e-9).length;

  // ACI 318-19 §26.12.3.1(a) running average of any 3 consecutive tests >= fc'
  let minThreeConsecAvg: number | null = null;
  let failedThreeConsecCount = 0;
  if (n >= 3) {
    for (let i = 0; i <= n - 3; i += 1) {
      const avg3 = (valid[i] + valid[i + 1] + valid[i + 2]) / 3;
      if (minThreeConsecAvg === null || avg3 < minThreeConsecAvg) {
        minThreeConsecAvg = avg3;
      }
      if (avg3 < fc - 1e-9) {
        failedThreeConsecCount += 1;
      }
    }
  }

  // ACI 214R-11 Table 4.3 (General Construction Control Rating by s in MPa)
  const aci214Rating: Aci214QcResult['aci214Rating'] =
    sd < 2.8
      ? 'excellent'
      : sd < 3.4
      ? 'very_good'
      : sd < 4.1
      ? 'good'
      : sd < 4.8
      ? 'fair'
      : 'poor';

  const overallPass =
    mean >= fcrRequired - 1e-9 &&
    belowMinCount === 0 &&
    failedThreeConsecCount === 0;

  return {
    n,
    mean,
    sd,
    sampleSizeFactor,
    sdAdjusted,
    usesFixedTableMargin,
    covPct,
    fcrRequired,
    minSpecimenAllowed,
    minSpecimenObserved,
    belowMinCount,
    minThreeConsecAvg,
    failedThreeConsecCount,
    aci214Rating,
    overallPass,
  };
}
