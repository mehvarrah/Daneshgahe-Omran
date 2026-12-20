import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_TOWER_160M,
  evaluateTallBuildingWind,
  evaluateTallStiffnessSensitivity,
} from './tall_building_wind_engine';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

describe('tall_building_wind_engine (Faculty 11 Phase 4)', () => {
  it('matches Tool #28 (tall_building_wind) at full precision for the 160 m baseline tower', () => {
    const ev = evaluateTallBuildingWind(DEFAULT_TOWER_160M);
    const calc = calcSpecialStructuresLab('tall_building_wind', {
      H_bldg_m: 160,
      B_plan_m: 32,
      D_plan_m: 28,
      w_wind_kPa: 1.85,
      EI_eff_GNm2: 18000,
      GA_shear_GN: 8.5,
      W_gravity_MN: 420,
    });

    assert.equal(calc.ok, true);
    const get = (id: string) => calc.results.find((r) => r.id === id)!.value;

    assert.ok(Math.abs(ev.Vbase_kN - get('v_base')) < 1e-6);
    assert.ok(Math.abs(ev.Mot_MNm - get('m_ot')) < 1e-6);
    assert.ok(Math.abs(ev.deltaTop_mm - get('delta_top')) < 1e-6);
    assert.ok(Math.abs(ev.roofDriftInv - get('drift_inv')) < 1e-6);
    assert.ok(Math.abs(ev.thetaPdelta - get('theta_pd')) < 1e-9);
    assert.ok(Math.abs(ev.B2 - get('b2')) < 1e-9);

    // Independent analytical checkpoints
    assert.ok(Math.abs(ev.Vbase_MN - 8.288) < 1e-6);
    assert.ok(Math.abs(ev.Mot_MNm - 663.04) < 1e-6);
    assert.ok(Math.abs(ev.deltaFlexTop_mm - 235.7475555) < 1e-4);
    assert.ok(Math.abs(ev.deltaShearTop_mm - 78.0047058) < 1e-4);
    assert.ok(Math.abs(ev.deltaTop_mm - 313.7522614) < 1e-4);
    assert.ok(Math.abs(ev.thetaPdelta - 0.0993727) < 1e-5);
    assert.ok(Math.abs(ev.B2 - 1.110337) < 1e-4);
    assert.equal(ev.passesH500, true);
    assert.equal(ev.exceedsTheta010, false);
  });

  it('distinguishes roof drift ratio from peak inter-story drift and places flexural peak at top vs shear peak at base', () => {
    const ev = evaluateTallBuildingWind(DEFAULT_TOWER_160M);

    // Pure flexural cantilever inter-story drift peaks at top story; shear racking peaks at story 1
    assert.equal(ev.flexPeakStory, DEFAULT_TOWER_160M.numStories);
    assert.equal(ev.shearPeakStory, 1);

    // Peak combined inter-story drift ratio MUST strictly exceed overall average roof drift ratio Δ_top/H
    assert.ok(ev.maxStoryDriftRatio > ev.roofDriftRatio);
    assert.ok(ev.maxStoryDriftInv < ev.roofDriftInv);
    assert.ok(ev.maxStoryDriftInv < 500, 'Even when roof drift passes H/500, peak story drift exceeds H/500!');
  });

  it('proves P-Delta stability index θ is invariant to wind pressure w_wind and H^4 scaling dominates +20% height', () => {
    const rows = evaluateTallStiffnessSensitivity(DEFAULT_TOWER_160M);
    for (const row of rows) {
      assert.ok(Math.abs(row.deltaTop_mm - row.tool28DeltaTop_mm) < 1e-6);
      assert.ok(Math.abs(row.thetaPdelta - row.tool28Theta) < 1e-9);
    }

    const windRow = rows.find((r) => r.key === 'w_wind_kPa')!;
    assert.ok(Math.abs(windRow.deltaTopChangePct - 25) < 1e-6);
    assert.ok(Math.abs(windRow.thetaChangePct) < 1e-9, 'θ must remain unchanged when only wind pressure changes');

    const heightRow = rows.find((r) => r.key === 'H_m')!;
    // +20% height scales flexural drift by 1.2^4 = 2.0736 and shear drift by 1.2^2 = 1.44 -> total jump ~ +91.6%
    assert.ok(heightRow.deltaTopChangePct > 90 && heightRow.deltaTopChangePct < 93);
  });
});
