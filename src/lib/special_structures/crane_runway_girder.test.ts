import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CRANE_GIRDER,
  evaluateCraneAtPosition,
  evaluateCraneRunwayEnvelope,
} from './crane_runway_girder';

describe('crane_runway_girder (Faculty 11 Phase 4)', () => {
  it('satisfies global equilibrium RA + RB = 2*Pw across all valid wheel positions', () => {
    const L = DEFAULT_CRANE_GIRDER.span_m;
    const a = DEFAULT_CRANE_GIRDER.wheelbase_m;
    const twoP = 2 * DEFAULT_CRANE_GIRDER.wheelLoadStatic_kN;

    for (let i = 0; i <= 20; i++) {
      const x1 = ((L - a) * i) / 20;
      const res = evaluateCraneAtPosition(DEFAULT_CRANE_GIRDER, x1);
      assert.ok(Math.abs(res.RA_static_kN + res.RB_static_kN - twoP) < 1e-9);
      assert.ok(res.M_peakAtPos_static_kNm >= 0);
    }
  });

  it('matches exact closed-form Barré bending moment, critical end shear, fatigue stress range, and static service deflection', () => {
    const env = evaluateCraneRunwayEnvelope(DEFAULT_CRANE_GIRDER);

    // Critical shear at x1 = 0: 160 * (1 + 8.8/12) = 277.3333 kN; with +25% impact = 346.6667 kN
    assert.ok(Math.abs(env.Vmax_static_kN - 277.3333333) < 1e-5);
    assert.ok(Math.abs(env.Vmax_withImpact_kN - 346.6666667) < 1e-5);

    // Barré critical moment at x1* = 6.0 - 0.8 = 5.2 m: (160 / 24) * (10.4)^2 = 721.06667 kN·m
    assert.ok(Math.abs(env.x1CritMoment_m - 5.2) < 1e-9);
    assert.ok(Math.abs(env.Mmax_static_kNm - 721.0666667) < 1e-5);
    assert.ok(Math.abs(env.Mmax_withImpact_kNm - 901.3333333) < 1e-5);

    // Naive symmetric midspan placement gives 160 * 4.4 = 704.0 kN·m (strictly less than Barré peak!)
    assert.ok(Math.abs(env.M_symmetricMidspan_static_kNm - 704.0) < 1e-6);
    assert.ok(env.Mmax_static_kNm > env.M_symmetricMidspan_static_kNm);

    // Lateral weak-axis moment & braking force
    assert.ok(Math.abs(env.My_topFlange_kNm - 54.08) < 1e-4);
    assert.ok(Math.abs(env.F_braking_kN - 32.0) < 1e-9);

    // Unfactored cyclic fatigue stress range at bottom flange: 721.0667 / 5.2 = 138.6667 MPa
    assert.ok(Math.abs(env.fatigueStressRangeBot_MPa - 138.6666667) < 1e-4);

    // Unfactored static service deflection (NO impact!):
    // δ = P * c * (3L^2 - 4c^2) / (24 * E * I) = 160 * 4.4 * (432 - 77.44) / (24 * 570000) = 0.01824636 m = 18.25 mm
    assert.ok(Math.abs(env.deltaServiceMax_mm - 18.2463626) < 1e-4);
    assert.equal(env.passesL600, true);
    assert.equal(env.passesL800, false);
  });

  it('proves symmetric midspan placement maximizes midspan deflection while Barré offset maximizes bending moment', () => {
    const sym = evaluateCraneAtPosition(DEFAULT_CRANE_GIRDER, (12 - 3.2) / 2); // x1 = 4.4 m
    const barre = evaluateCraneAtPosition(DEFAULT_CRANE_GIRDER, 5.2); // x1 = 5.2 m

    assert.ok(sym.deltaMid_static_mm > barre.deltaMid_static_mm);
    assert.ok(barre.M_peakAtPos_static_kNm > sym.M_peakAtPos_static_kNm);
  });
});
