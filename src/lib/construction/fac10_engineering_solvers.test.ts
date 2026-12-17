import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getStandardHookAllowanceM,
  solveAci214ConcreteQc,
  solveBbsSchedule,
  solveClause29Compliance,
  solveConcreteAndFormworkQto,
  solveConcretePourPhysics,
  solveDelayAndProlongation,
  solveEscalationLine,
  solveFleetBalance,
  solveMasonryQtoWithThreshold,
  solveNonPreemptiveLeveling,
  solvePdmCpmNetwork,
  solveSkewedPertPortfolio,
} from './fac10_engineering_solvers';

test('QTO concrete & contact formwork deducts exact beam soffit + column footprints and supports flat/hidden beams', () => {
  const res = solveConcreteAndFormworkQto({
    colCount: 12,
    colWidthCm: 45,
    colHeightM: 3.2,
    beamTotalLenM: 96,
    beamWidthCm: 35,
    beamTotalDepthCm: 50,
    slabAreaM2: 192,
    slabThickCm: 15,
    concreteWastePct: 4,
    deductJointOverlaps: true,
  });

  // Hanging beam depth = 0.50 - 0.15 = 0.35 m
  assert.ok(Math.abs(res.effectiveBeamHangingDepthM - 0.35) < 1e-6);
  // Exact slab overlap deduction = beam soffit (96*0.35 = 33.6) + 12 column heads (12*0.45^2 = 2.43) = 36.03 m²
  assert.ok(Math.abs(res.overlapDeductedM2 - 36.03) < 1e-4);
  assert.ok(Math.abs(res.slabFormM2 - (192 - 36.03)) < 1e-4);

  // Flat/hidden beam (beam depth <= slab thickness -> 0 hanging web, NOT phantom 5cm!)
  const flat = solveConcreteAndFormworkQto({
    colCount: 4,
    colWidthCm: 40,
    colHeightM: 3.0,
    beamTotalLenM: 20,
    beamWidthCm: 50,
    beamTotalDepthCm: 20,
    slabAreaM2: 100,
    slabThickCm: 25,
    concreteWastePct: 5,
    deductJointOverlaps: true,
  });
  assert.equal(flat.effectiveBeamHangingDepthM, 0);
  assert.equal(flat.beamVolM3, 0);
  assert.equal(flat.isHiddenOrFlatBeam, true);
});

test('BBS schedule computes ACI 318 / Code 9 seismic hooks, >12m splice alert, and Ch.07 diameter-tier split', () => {
  assert.ok(Math.abs(getStandardHookAllowanceM(16, '90_deg') - 0.192) < 1e-6);
  assert.ok(Math.abs(getStandardHookAllowanceM(10, '135_seismic') - 0.075) < 1e-6); // max(60, 75) mm
  assert.ok(Math.abs(getStandardHookAllowanceM(16, '135_seismic') - 0.096) < 1e-6); // max(96, 75) mm

  const bbs = solveBbsSchedule([
    {
      id: 'stirrups',
      labelFa: 'خاموت',
      labelEn: 'Stirrups',
      diaMm: 10,
      count: 100,
      netLengthM: 1.4,
      hookType: '135_seismic',
      hookEnds: 2,
    },
    {
      id: 'main',
      labelFa: 'طولی',
      labelEn: 'Main',
      diaMm: 20,
      count: 10,
      netLengthM: 12.2,
      hookType: '90_deg',
      hookEnds: 2,
    },
  ]);

  assert.ok(bbs.lightTierKg > 0);
  assert.ok(bbs.heavyTierKg > 0);
  assert.ok(Math.abs(bbs.totalWeightKg - (bbs.lightTierKg + bbs.heavyTierKg)) < 1e-6);
  assert.equal(bbs.rows[0].chapter07Tier, 'light_le10');
  assert.equal(bbs.rows[1].chapter07Tier, 'heavy_ge12');
  assert.equal(bbs.rows[1].needsStockSplice, true);
});

test('Masonry QTO respects PBO small-opening exemption threshold (<= 0.50 m²)', () => {
  const small = solveMasonryQtoWithThreshold({
    wallLenM: 20,
    wallHeightM: 3,
    openingCount: 4,
    openingWidthM: 0.6,
    openingHeightM: 0.7, // 0.42 m² <= 0.50 m²
    smallOpeningThresholdM2: 0.5,
  });
  assert.equal(small.smallOpeningExempt, true);
  assert.equal(small.deductedOpeningsAreaM2, 0);
  assert.equal(small.netWallAreaM2, 60);

  const large = solveMasonryQtoWithThreshold({
    wallLenM: 20,
    wallHeightM: 3,
    openingCount: 2,
    openingWidthM: 1.5,
    openingHeightM: 1.2, // 1.80 m² > 0.50 m²
    smallOpeningThresholdM2: 0.5,
  });
  assert.equal(large.smallOpeningExempt, false);
  assert.ok(Math.abs(large.deductedOpeningsAreaM2 - 3.6) < 1e-6);
  assert.ok(Math.abs(large.netWallAreaM2 - 56.4) < 1e-6);
});

test('Pub. 4311 Clause 29 enforces ALL 4 statutory caps independently', () => {
  // Reductions exceed 25% even when net is within ±25%
  const redBreach = solveClause29Compliance({
    initialContractC0: 10000,
    qtyAdditions: 1500, // +15%
    qtyReductions: 2800, // -28% > 25% -> BREACH of Clause 29-b!
    newWorksStarred: 500, // 5%
  });
  assert.equal(redBreach.withinAdd25, true);
  assert.equal(redBreach.withinRed25, false);
  assert.equal(redBreach.overallCompliant, false);

  // Additions (20%) + Starred (8%) = 28% > 25% combined cap -> BREACH of Clause 29-c!
  const combinedBreach = solveClause29Compliance({
    initialContractC0: 10000,
    qtyAdditions: 2000, // 20% <= 25%
    qtyReductions: 500, // 5% <= 25%
    newWorksStarred: 800, // 8% <= 10%
  });
  assert.equal(combinedBreach.withinAdd25, true);
  assert.equal(combinedBreach.withinNew10, true);
  assert.equal(combinedBreach.withinCombined25, false);
  assert.equal(combinedBreach.overallCompliant, false);
});

test('Circular 101/173073 escalation applies 0.95 on inflation, full 1.00 on deflation, and caps unexcused delay', () => {
  // Positive escalation applies 0.95
  const pos = solveEscalationLine({
    netWork: 1000,
    baseIdx: 200,
    periodIdx: 240,
    kFactor: 1.0,
    policyFactor: 0.95,
    eligible: true,
    fullDeflationRule: true,
  });
  assert.ok(Math.abs(pos.escalationAmount - 190) < 1e-6);
  assert.equal(pos.appliedPolicyFactor, 0.95);

  // Negative deflation (242.5 / 250 - 1 = -0.03) applies 1.00, NOT 0.95
  const neg = solveEscalationLine({
    netWork: 1700,
    baseIdx: 250,
    periodIdx: 242.5,
    kFactor: 1.0,
    policyFactor: 0.95,
    eligible: true,
    fullDeflationRule: true,
  });
  assert.equal(neg.isNegativeDeflation, true);
  assert.equal(neg.appliedPolicyFactor, 1.0);
  assert.ok(Math.abs(neg.escalationAmount - -51.0) < 1e-6);

  // Unexcused delay caps index at authorized finish index
  const capped = solveEscalationLine({
    netWork: 1000,
    baseIdx: 200,
    periodIdx: 260,
    kFactor: 1.0,
    policyFactor: 0.95,
    eligible: true,
    isUnexcusedDelay: true,
    delayCapIdx: 230,
  });
  assert.equal(capped.isCappedByDelay, true);
  assert.equal(capped.effectiveIdx, 230);
  assert.ok(Math.abs(capped.escalationAmount - 142.5) < 1e-6);

  // Zero-base guard (no Infinity/NaN)
  const safeZero = solveEscalationLine({
    netWork: 1000,
    baseIdx: 0,
    periodIdx: 220,
    kFactor: 1,
    policyFactor: 0.95,
    eligible: true,
  });
  assert.equal(safeZero.escalationAmount, 0);
});

test('Skewed PERT portfolio accounts for right-skewed expected mean shift plus RSS buffer', () => {
  const res = solveSkewedPertPortfolio(
    [
      { id: 'a', base: 1000, lowDelta: -100, highDelta: 250 }, // meanShift = +25, sd = 350/6
      { id: 'b', base: 1000, lowDelta: -50, highDelta: 200 },  // meanShift = +25, sd = 250/6
    ],
    1.282
  );
  assert.ok(Math.abs(res.meanShiftSum - 50) < 1e-6);
  assert.ok(res.contingencyNeeded > res.spreadBuffer);
  assert.ok(Math.abs(res.targetBudget - (2000 + 50 + res.spreadBuffer)) < 1e-6);
});

test('PDM/CPM computes exact SS+4 Free Float and distinguishes driving vs non-driving edges between critical nodes', () => {
  // Construct case where B and E are BOTH critical (B via B->D->F, E via C->E->F),
  // while edge B->E has slack (efB < esE)!
  // A=2, B=4 (ES=2, EF=6), C=10 (ES=2, EF=12), D=10 (SS+4 => ES=6, EF=16), E=4 (ES=12, EF=16), F=2 (ES=16, EF=18)
  const net = solvePdmCpmNetwork({
    durA: 2,
    durB: 4,
    durC: 10,
    durD: 10,
    durE: 4,
    durF: 2,
    ssLagBD: 4,
  });
  assert.equal(net.projectDuration, 18);
  const nodeB = net.nodes.find((n) => n.id === 'B')!;
  const nodeE = net.nodes.find((n) => n.id === 'E')!;
  assert.equal(nodeB.critical, true);
  assert.equal(nodeE.critical, true);
  assert.equal(nodeB.ff, 0); // driven tightly by B->D (SS+4)

  const edgeBE = net.edges.find((e) => e.from === 'B' && e.to === 'E')!;
  const edgeBD = net.edges.find((e) => e.from === 'B' && e.to === 'D')!;
  assert.equal(edgeBD.critical, true);
  assert.equal(edgeBE.critical, false); // non-driving edge must NOT be marked critical!
});

test('Non-preemptive resource leveling fixes Day 3 unleveled demand (7) and schedules contiguous blocks', () => {
  const res = solveNonPreemptiveLeveling(6);
  // Exact unleveled: Day 1=9, Day 2=9, Day 3=7 (4+3), Days 4-6=4
  assert.deepEqual(res.unleveled, [9, 9, 7, 4, 4, 4]);
  assert.equal(res.unleveledPeak, 9);
  assert.ok(res.leveledPeak <= 6);
  // Task B (3w x 3d) cannot overlap A (4w) under cap=6 -> starts Day 7 (Days 7-9)
  assert.equal(res.taskBStartDay, 7);
  // Task C (2w x 2d) fits alongside A (4+2=6) on Days 1-2 contiguously!
  assert.equal(res.taskCStartDay, 1);
  // Total man-days must be conserved: 4*6 + 3*3 + 2*2 = 24 + 9 + 4 = 37
  const sumUn = res.unleveled.reduce((a, b) => a + b, 0);
  const sumLev = res.leveled.reduce((a, b) => a + b, 0);
  assert.equal(sumUn, 37);
  assert.equal(sumLev, 37);
});

test('SCL Delay & Prolongation computes EOT, concurrent time-only overlap, and Pub. 4311 Clause 50 LD net settlement', () => {
  const res = solveDelayAndProlongation({
    baseDuration: 200,
    empStart: 60,
    empDur: 55, // 60..115
    conStart: 90,
    conDur: 50, // 90..140 -> overlap 90..115 = 25d
    forceMajeureSole: 10,
    nonCritFloat: 20,
    nonCritEmployerDelay: 12, // 0 EOT
    dailyOverhead: 12,
    dailyLiquidatedDamages: 10,
  });
  assert.equal(res.concurrentDays, 25);
  assert.equal(res.soleEmpDays, 30);
  assert.equal(res.soleConDays, 25);
  assert.equal(res.netEotDays, 65);
  assert.equal(res.prolongationCost, 360);
  assert.equal(res.liquidatedDamagesCost, 250);
  assert.equal(res.netFinancialSettlement, 110);
});

test('Peurifoy fleet balance caps payload at truck volume & ACI 347R caps pressure at hydrostatic ceiling', () => {
  const fleet = solveFleetBalance({
    bucketHeapedM3: 1.5,
    fillFactor: 0.9,
    cycleSec: 22,
    effMinPerHr: 50,
    swellFactor: 0.25,
    truckVolLcm: 12,
    haulRoundMin: 14,
    dispatchedTrucks: 5,
    excHourlyRate: 180,
    truckHourlyRate: 45,
  });
  assert.ok(fleet.actualTruckPayloadLcm <= 12);
  assert.ok(fleet.fleetOutputBcmHr <= fleet.qLoaderBcmHr + 1e-6);
  assert.ok(fleet.fleetOutputBcmHr <= fleet.qHaulersBcmHr + 1e-6);
  assert.ok(fleet.optimalUnitCostPerBcm <= fleet.unitCostPerBcm + 1e-6);

  const pourHot = solveConcretePourPhysics({
    pourHeightM: 3.2,
    riseRateMPerHr: 2.0,
    concreteTempC: 35,
  });
  assert.equal(pourHot.weatherAlert, 'hot_evap');
  assert.ok(pourHot.aci347MaxPressureKpa <= pourHot.hydrostaticKpa);
  assert.ok(pourHot.aci347MaxPressureKpa >= 30);
});

test('ACI 318/214 concrete QC handles fc>35 MPa, n<15 fixed margin, n=15..29 factor, and 3-consecutive avg check', () => {
  // 1) n < 15 -> fixed table margin (+8.5 MPa for 21..35 MPa)
  const smallN = solveAci214ConcreteQc([35, 36, 35.5, 36.2, 35.8, 36.1], 30);
  assert.equal(smallN.usesFixedTableMargin, true);
  assert.equal(smallN.fcrRequired, 38.5);
  assert.equal(smallN.overallPass, false);

  // 2) High-strength fc' = 45 MPa (> 35 MPa) with n = 15 (factor 1.16)
  const highStrength = solveAci214ConcreteQc(
    [52, 53, 51, 54, 52.5, 51.5, 53.5, 52, 53, 51.8, 52.2, 53.1, 52.4, 51.9, 52.8],
    45
  );
  assert.equal(highStrength.usesFixedTableMargin, false);
  assert.ok(Math.abs(highStrength.sampleSizeFactor - 1.16) < 1e-6);
  assert.equal(highStrength.minSpecimenAllowed, 40.5); // 0.90 * 45 (NOT 45 - 3.5 = 41.5!)
  assert.equal(highStrength.overallPass, true);

  // 3) 3-consecutive running average fails even when all individual specimens pass >= fc' - 3.5
  const threeAvgFail = solveAci214ConcreteQc(
    [38, 39, 38, 28, 29, 28.5, 39, 40, 38, 39, 38, 39, 38, 39, 38],
    30
  );
  assert.equal(threeAvgFail.belowMinCount, 0); // min 28 >= 26.5 passes individual floor
  assert.ok(threeAvgFail.failedThreeConsecCount >= 1); // (28+29+28.5)/3 = 28.5 < 30 fails!
  assert.equal(threeAvgFail.overallPass, false);
});
