import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampLoadPosition,
  evaluateMomentAtSection,
  evaluateThreeAxleTruckReference,
  parseLocalizedNumber,
  solveSimpleBridgeMovingLoad,
} from './bridge_moving_load';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

const EPS = 1e-9;

test('Simple bridge moving load: exact checkpoints for L = 20 m, P = 100 kN', () => {
  const checkpoints = [
    { x: 0, ra: 100, rb: 0, mMax: 0, mMid: 0 },
    { x: 5, ra: 75, rb: 25, mMax: 375, mMid: 250 },
    { x: 10, ra: 50, rb: 50, mMax: 500, mMid: 500 },
    { x: 15, ra: 25, rb: 75, mMax: 375, mMid: 250 },
    { x: 20, ra: 0, rb: 100, mMax: 0, mMid: 0 },
  ];

  for (const cp of checkpoints) {
    const res = solveSimpleBridgeMovingLoad({
      span_m: 20,
      load_kN: 100,
      position_m: cp.x,
    });

    assert.ok(Math.abs(res.reactionA_kN - cp.ra) < EPS, `R_A at x=${cp.x}`);
    assert.ok(Math.abs(res.reactionB_kN - cp.rb) < EPS, `R_B at x=${cp.x}`);
    assert.ok(Math.abs(res.maxMoment_kNm - cp.mMax) < EPS, `M_max at x=${cp.x}`);
    assert.ok(Math.abs(res.midspanMoment_kNm - cp.mMid) < EPS, `M_mid at x=${cp.x}`);
    assert.ok(Math.abs(res.equilibriumResidual_kN) < EPS, `vertical equilibrium at x=${cp.x}`);
    assert.ok(Math.abs(res.momentEquilibriumResidual_kNm) < EPS, `moment equilibrium at x=${cp.x}`);
    assert.equal(res.globalPeakMoment_kNm, 500);
  }
});

test('Simple bridge moving load: equilibrium, symmetry, and M_mid <= M_max across full span', () => {
  const L = 20;
  const P = 100;

  for (let i = 0; i <= 40; i++) {
    const x = (L * i) / 40;
    const res = solveSimpleBridgeMovingLoad({ span_m: L, load_kN: P, position_m: x });
    const mirror = solveSimpleBridgeMovingLoad({ span_m: L, load_kN: P, position_m: L - x });

    assert.ok(Math.abs(res.reactionA_kN + res.reactionB_kN - P) < EPS);
    assert.ok(Math.abs(res.reactionA_kN - mirror.reactionB_kN) < EPS);
    assert.ok(Math.abs(res.maxMoment_kNm - mirror.maxMoment_kNm) < EPS);
    assert.ok(Math.abs(res.midspanMoment_kNm - mirror.midspanMoment_kNm) < EPS);
    assert.ok(res.midspanMoment_kNm <= res.maxMoment_kNm + EPS);

    // Boundary conditions on moment diagram: M(0) = 0, M(L) = 0, M(x) = M_max, M(L/2) = M_mid
    assert.ok(Math.abs(evaluateMomentAtSection(0, L, P, x)) < EPS);
    assert.ok(Math.abs(evaluateMomentAtSection(L, L, P, x)) < EPS);
    assert.ok(Math.abs(evaluateMomentAtSection(x, L, P, x) - res.maxMoment_kNm) < EPS);
    assert.ok(Math.abs(evaluateMomentAtSection(L / 2, L, P, x) - res.midspanMoment_kNm) < EPS);
  }
});

test('3-axle moving truck (35, 145, 145 kN @ 4.3 m on L = 30 m) matches special_structures_lab engine', () => {
  const ref = evaluateThreeAxleTruckReference({
    span_m: 30,
    frontAxle_kN: 35,
    middleAxle_kN: 145,
    rearAxle_kN: 145,
    axleSpacing_m: 4.3,
  });

  assert.equal(ref.totalLoad_kN, 325);
  assert.ok(Math.abs(ref.reactionA_kN + ref.reactionB_kN - 325) < EPS);
  assert.ok(Math.abs(ref.maxMoment_kNm - 2056.2) < 0.05, `Expected ~2056.2, got ${ref.maxMoment_kNm}`);
  assert.equal(ref.singleLumpedLoadMoment_kNm, 2437.5);
  assert.ok(ref.maxMoment_kNm < ref.singleLumpedLoadMoment_kNm);

  // Cross-check directly against the platform's special_structures_lab bridge_girder calculator
  const labResult = calcSpecialStructuresLab('bridge_girder', {
    L_span_m: 30,
    S_girder_m: 2.6,
    w_dead_kNm: 22.0,
    w_lane_kNm: 9.3,
    P_axle_heavy_kN: 145,
    IM_pct: 33,
    df_moment: 0.72,
  });

  assert.equal(labResult.ok, true);
  const mTruckMetric = labResult.results.find((r) => r.id === 'm_truck');
  assert.ok(mTruckMetric, 'Expected m_truck metric in bridge_girder results');
  assert.ok(
    Math.abs(Number(mTruckMetric.value) - ref.maxMoment_kNm) < 0.05,
    `Lab engine (${mTruckMetric.value}) should match Barré reference (${ref.maxMoment_kNm.toFixed(2)})`
  );
});

test('Input guards, clamping, and Persian/Arabic numeral parsing', () => {
  assert.throws(() => solveSimpleBridgeMovingLoad({ span_m: 0, load_kN: 100, position_m: 0 }));
  assert.throws(() => solveSimpleBridgeMovingLoad({ span_m: 20, load_kN: -5, position_m: 5 }));
  assert.throws(() => solveSimpleBridgeMovingLoad({ span_m: 20, load_kN: 100, position_m: -1 }));
  assert.throws(() => solveSimpleBridgeMovingLoad({ span_m: 20, load_kN: 100, position_m: 21 }));

  assert.equal(clampLoadPosition(-3, 20), 0);
  assert.equal(clampLoadPosition(25, 20), 20);
  assert.equal(clampLoadPosition(7.5, 20), 7.5);

  assert.equal(parseLocalizedNumber('۱۲.۵'), 12.5);
  assert.equal(parseLocalizedNumber('۵٫۲۵'), 5.25);
  assert.equal(parseLocalizedNumber('١٥'), 15);
  assert.equal(parseLocalizedNumber('10'), 10);
  assert.equal(parseLocalizedNumber(''), null);
  assert.equal(parseLocalizedNumber('abc'), null);
});
