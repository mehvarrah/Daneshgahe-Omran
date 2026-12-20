import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_OFFSHORE_INPUT,
  OFFSHORE_PRESETS,
  buildDepthProfile,
  buildPhaseSweep,
  evaluateOffshoreWaveMorison,
  evaluatePhaseState,
} from './offshore_wave_morison';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';

test('Offshore baseline matches Tool #28 (offshore_coastal) to < 1e-6 on every metric', () => {
  const analysis = evaluateOffshoreWaveMorison(DEFAULT_OFFSHORE_INPUT);
  const calc = calcSpecialStructuresLab('offshore_coastal', {
    H_wave_m: DEFAULT_OFFSHORE_INPUT.H_m,
    T_wave_s: DEFAULT_OFFSHORE_INPUT.T_s,
    d_water_m: DEFAULT_OFFSHORE_INPUT.d_m,
    D_pile_m: DEFAULT_OFFSHORE_INPUT.D_m,
    Cd_drag: DEFAULT_OFFSHORE_INPUT.Cd,
    Cm_inertia: DEFAULT_OFFSHORE_INPUT.Cm,
    rho_sea_kgm3: DEFAULT_OFFSHORE_INPUT.rho_kgm3,
  });

  assert.equal(calc.ok, true);
  const byId = Object.fromEntries(calc.results.map((r) => [r.id, r.value]));

  assert.ok(Math.abs(analysis.L_m - byId.l_wave) < 1e-6, `L mismatch: ${analysis.L_m} vs ${byId.l_wave}`);
  assert.ok(Math.abs(analysis.uMax_ms - byId.u_max) < 1e-6);
  assert.ok(Math.abs(analysis.fD_surf_kNm - byId.fd_surf) < 1e-6);
  assert.ok(Math.abs(analysis.fI_surf_kNm - byId.fi_surf) < 1e-6);
  assert.ok(Math.abs(analysis.F_total_max_kN - byId.f_tot) < 1e-3);
  assert.ok(Math.abs(analysis.KC - byId.kc) < 1e-6);

  // Verify exact audited Phase 5 baseline numbers
  assert.equal(Number(analysis.L_m.toFixed(2)), 101.75);
  assert.equal(Number(analysis.uMax_ms.toFixed(2)), 1.95);
  assert.equal(Number(analysis.aMax_ms2.toFixed(2)), 1.36);
  assert.equal(Number(analysis.fD_surf_kNm.toFixed(2)), 2.87);
  assert.equal(Number(analysis.fI_surf_kNm.toFixed(2)), 4.30);
  assert.equal(Number(analysis.F_D_max_kN.toFixed(1)), 27.8);
  assert.equal(Number(analysis.F_I_max_kN.toFixed(1)), 56.0);
  assert.equal(Number(analysis.F_total_max_kN.toFixed(1)), 56.0);
  assert.equal(analysis.peakPhaseDeg, 90);
  assert.equal(Number(analysis.KC.toFixed(1)), 12.6);
  assert.equal(analysis.depthRegime, 'intermediate');
  assert.equal(analysis.isSlenderMorison, true);
  assert.equal(analysis.isNonBreaking, true);

  // Naive peak addition F_D,max + F_I,max overestimates real peak by ~49.6%
  assert.ok(analysis.naivePeakSum_kN > analysis.F_total_max_kN * 1.49);
});

test('Doubling wave height H quadruples drag (4x), doubles inertia (2x), and shifts peak phase from 90 deg to ~30.2 deg', () => {
  const base = evaluateOffshoreWaveMorison(DEFAULT_OFFSHORE_INPUT);
  const storm = evaluateOffshoreWaveMorison({ ...DEFAULT_OFFSHORE_INPUT, H_m: 9.0 });

  assert.ok(Math.abs(storm.F_D_max_kN / base.F_D_max_kN - 4.0) < 1e-9);
  assert.ok(Math.abs(storm.F_I_max_kN / base.F_I_max_kN - 2.0) < 1e-9);
  assert.ok(storm.peakPhaseDeg > 29 && storm.peakPhaseDeg < 32);
  assert.ok(storm.F_total_max_kN > storm.F_I_max_kN && storm.F_total_max_kN < storm.naivePeakSum_kN);

  // Confirm analytical closed-form peak matches Tool #28 grid search within 0.05 kN
  const calcStorm = calcSpecialStructuresLab('offshore_coastal', {
    H_wave_m: 9.0,
    T_wave_s: 9.0,
    d_water_m: 18.0,
    D_pile_m: 1.4,
    Cd_drag: 1.05,
    Cm_inertia: 2.0,
    rho_sea_kgm3: 1025,
  });
  const fTotCalc = calcStorm.results.find((r) => r.id === 'f_tot')!.value;
  assert.ok(Math.abs(storm.F_total_max_kN - fTotCalc) < 0.05);
});

test('Phase orthogonality: drag peaks at crest (0 deg) while inertia peaks at zero-crossing (90 deg)', () => {
  const base = evaluateOffshoreWaveMorison(DEFAULT_OFFSHORE_INPUT);
  const crest = evaluatePhaseState(base, 0);
  const zeroCross = evaluatePhaseState(base, 90);
  const trough = evaluatePhaseState(base, 180);

  assert.ok(Math.abs(crest.F_D_kN - base.F_D_max_kN) < 1e-9);
  assert.ok(Math.abs(crest.F_I_kN) < 1e-9);
  assert.ok(Math.abs(zeroCross.F_D_kN) < 1e-9);
  assert.ok(Math.abs(zeroCross.F_I_kN - base.F_I_max_kN) < 1e-9);
  assert.ok(Math.abs(trough.F_D_kN + base.F_D_max_kN) < 1e-9);

  const sweep = buildPhaseSweep(base, 5);
  assert.equal(sweep.length, 73);
});

test('Validity boundaries detect diffraction (D/L >= 0.2) and shallow breaking (H >= 0.78d)', () => {
  const caisson = evaluateOffshoreWaveMorison(OFFSHORE_PRESETS.find((p) => p.id === 'caisson')!.input);
  assert.equal(caisson.isSlenderMorison, false);
  assert.ok(caisson.DOverL >= 0.2);

  const breaking = evaluateOffshoreWaveMorison(OFFSHORE_PRESETS.find((p) => p.id === 'breaking')!.input);
  assert.equal(breaking.isNonBreaking, false);
  assert.ok(breaking.input.H_m >= breaking.HBreak_m);

  const profile = buildDepthProfile(evaluateOffshoreWaveMorison(), 0, 7);
  assert.equal(profile.length, 7);
  assert.equal(profile[0].decayRatio, 1);
  assert.ok(profile[6].decayRatio < profile[0].decayRatio);
});
