import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COASTAL_INTERVENTION_OPTIONS,
  DEFAULT_COASTAL_INPUT,
  evaluateCoastalShoalingAndArmor,
} from './coastal_shoaling_breakwater';

test('Coastal shoaling solves depth-limited breaking H_b = 0.78 d_b and surf-zone width accurately', () => {
  const res = evaluateCoastalShoalingAndArmor(DEFAULT_COASTAL_INPUT);

  // Deep-water wavelength L_0 = 9.81 * 9^2 / (2*pi) = 126.466 m
  assert.ok(Math.abs(res.L0_m - 126.47) < 0.02);
  // Breaking relation H_b = 0.78 * d_b exact
  assert.ok(Math.abs(res.H_b_m - 0.78 * res.d_b_m) < 1e-9);
  // Shoaled breaker height exceeds deep-water H_0 = 2.5 m
  assert.ok(res.H_b_m > DEFAULT_COASTAL_INPUT.H0_m);
  assert.ok(res.Ks_b > 1.0);
  // Surf zone width = d_b / slope
  assert.ok(Math.abs(res.surfZoneWidth_m - res.d_b_m / DEFAULT_COASTAL_INPUT.beachSlope) < 1e-9);
  // Profile contains both unbroken offshore stations and broken surf-zone stations
  assert.ok(res.profile.some((p) => !p.isBroken));
  assert.ok(res.profile.some((p) => p.isBroken));
});

test('Hudson preliminary armor sizing obeys exact H^3 cubic scaling and slope/KD monotonicity', () => {
  const base = evaluateCoastalShoalingAndArmor(DEFAULT_COASTAL_INPUT);

  // +20% wave height scales required armor mass by exactly 1.2^3 = 1.728
  assert.ok(Math.abs(base.M50_plus20PctWave_tonnes / base.M50_tonnes - 1.728) < 1e-9);

  // Higher stability coefficient KD (4.0 vs 2.0) halves required rock mass
  const nonBreaking = evaluateCoastalShoalingAndArmor({ ...DEFAULT_COASTAL_INPUT, KD_hudson: 4.0 });
  assert.ok(Math.abs(nonBreaking.M50_tonnes / base.M50_tonnes - 0.5) < 1e-9);

  // Flatter breakwater slope (cotAlpha = 3.0 vs 2.0) reduces required armor mass by 2/3
  const flatter = evaluateCoastalShoalingAndArmor({ ...DEFAULT_COASTAL_INPUT, cotAlpha: 3.0 });
  assert.ok(Math.abs(flatter.M50_tonnes / base.M50_tonnes - 2 / 3) < 1e-9);

  // Realistic boulder mass & nominal cube diameter for H_b ~ 2.9 m
  assert.ok(base.M50_tonnes > 2.5 && base.M50_tonnes < 6.5);
  assert.ok(base.Dn50_m > 0.9 && base.Dn50_m < 1.5);
});

test('All coastal intervention comparisons are explicitly tagged qualitativeOnly with zero fabricated retreat distances', () => {
  assert.equal(COASTAL_INTERVENTION_OPTIONS.length, 4);
  for (const opt of COASTAL_INTERVENTION_OPTIONS) {
    assert.equal(opt.qualitativeOnly, true);
    assert.ok(opt.titleFa.length > 5 && opt.titleEn.length > 5);
    assert.ok(opt.updriftEffectFa.length > 10 && opt.downdriftRiskFa.length > 10);
  }
});
