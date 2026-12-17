import test from 'node:test';
import assert from 'node:assert/strict';
import {
  combineSpringsParallel,
  combineSpringsSeries,
  computeBaseExcitationBalance,
  computeColumnStiffness,
  computeDynamicEquilibrium,
  computeElementForces,
  computeFlexibleGirderFrameStiffness,
  evaluateUndampedStepResponse,
  sampleFreeVibrationDampingPair,
  simulateBaseExcitationSDOF,
  simulateExternalForceSDOF,
  simulateStaticDynamicSuperposition,
} from './chopra_ch01_textbook_physics';

test('Chapter 1 column stiffness matches 12EI/h^3 (fixed-fixed) and 3EI/h^3 (pinned-fixed) with exact 4:1 ratio', () => {
  const E = 200e9; // Pa
  const I = 4e-5; // m^4
  const h = 4.0; // m
  const P = 120_000; // N

  const fixed = computeColumnStiffness(E, I, h, 'fixed-fixed', P);
  const pinned = computeColumnStiffness(E, I, h, 'pinned-fixed', P);

  assert.ok(Math.abs(fixed.kColumn - 1_500_000) < 1e-6);
  assert.ok(Math.abs(pinned.kColumn - 375_000) < 1e-6);
  assert.ok(Math.abs(fixed.kColumn / pinned.kColumn - 4) < 1e-9);
  assert.ok(Math.abs(pinned.tipDeflection / fixed.tipDeflection - 4) < 1e-9);
  assert.ok(Math.abs(fixed.baseMomentPerCol - (P * h) / 2) < 1e-6);
  assert.ok(Math.abs(pinned.baseMomentPerCol - P * h) < 1e-6);
});

test('Chapter 1 flexible-girder portal frame reproduces exact Chopra Appendix 1 ratio (rho=0.25 -> 4/7)', () => {
  const E = 200e9;
  const Ic = 4e-5;
  const h = 4.0;
  const Ib = 4e-5; // Ib = Ic
  const L = 8.0; // L = 2h -> rho = 0.25

  const res = computeFlexibleGirderFrameStiffness(E, Ic, h, Ib, L);
  assert.ok(Math.abs(res.rho - 0.25) < 1e-12);
  assert.ok(Math.abs(res.stiffnessRatio - 4 / 7) < 1e-12);
  assert.ok(Math.abs(res.kRigidGirder - 3_000_000) < 1e-5);
  assert.ok(Math.abs(res.kActual - (3_000_000 * 4) / 7) < 1e-4);
});

test('Chapter 1 parallel and series spring combinations obey exact structural mechanics laws', () => {
  assert.equal(combineSpringsParallel([3000, 6000]), 9000);
  assert.ok(Math.abs(combineSpringsSeries([3000, 6000]) - 2000) < 1e-9);
  assert.ok(combineSpringsSeries([3000, 6000]) < Math.min(3000, 6000));
});

test('Chapter 1 dAlembert equilibrium and earthquake base-excitation balance hold to machine precision', () => {
  const ext = computeDynamicEquilibrium(40_000, 12_000, 1_600_000, 0.025, -0.18, 55_000);
  assert.ok(ext.equilibriumResidual < 1e-9);
  assert.ok(Math.abs(ext.fS - 40_000) < 1e-9);
  assert.ok(Math.abs(ext.fD - -2_160) < 1e-9);

  const eq = computeBaseExcitationBalance(50_000, 15_000, 2_000_000, 0.04, 0.12, -2.5, 0.03, 0.2);
  assert.ok(eq.equilibriumResidual < 1e-9);
  assert.ok(Math.abs(eq.uTotal - 0.07) < 1e-12);
  assert.ok(Math.abs(eq.aTotal - (eq.aRel + eq.ag)) < 1e-12);
  assert.ok(Math.abs(eq.pEff - 125_000) < 1e-9);
});

test('Chapter 1 Newmark simulations preserve exact instantaneous dynamic equilibrium at every time step', () => {
  const extSeries = simulateExternalForceSDOF(30_000, 1_200_000, 0.05, 45_000, 5.0, 4.0, 200);
  assert.equal(extSeries.length, 201);
  for (const s of extSeries) {
    assert.ok(Math.abs(s.fI + s.fD + s.fS - s.p) < 1e-6);
  }

  const eqSeries = simulateBaseExcitationSDOF(30_000, 1_200_000, 0.05, 0.08, 1.2, 5.0, 200);
  assert.equal(eqSeries.length, 201);
  for (const s of eqSeries) {
    assert.ok(Math.abs(s.fI + s.fD + s.fS) < 1e-5);
    assert.ok(Math.abs(s.uTotal - (s.uRel + s.ug)) < 1e-12);
  }
});

test('Chapter 1 damping decay, superposition linearity, element forces, and 2x step amplification are exact', () => {
  const damped = sampleFreeVibrationDampingPair(0.05, 8.0, 0.08, 1.5);
  assert.ok(damped.energyRatioDamped < 0.35 && damped.energyRatioDamped > 0);

  const combo = simulateStaticDynamicSuperposition(40_000, 30_000, 2_000_000, 10.0, 0.05, 0.028, 3.0, 120);
  for (const s of combo) {
    assert.ok(Math.abs(s.uLinearTotal - (s.uStatic + s.uDynamic)) < 1e-12);
  }

  const forces = computeElementForces(2_400_000, 0.025, 4.0, 2, 'fixed-fixed');
  assert.ok(Math.abs(forces.baseShear - 60_000) < 1e-6);
  assert.ok(Math.abs(forces.overturningMoment - 240_000) < 1e-6);
  assert.ok(Math.abs(forces.shearPerColumn - 30_000) < 1e-6);
  assert.ok(Math.abs(forces.maxMomentPerColumn - 60_000) < 1e-6);

  const m = 25_000;
  const k = 1_000_000;
  const Tn = (2 * Math.PI) / Math.sqrt(k / m);
  const stepPeak = evaluateUndampedStepResponse(50_000, k, m, Tn / 2);
  assert.ok(Math.abs(stepPeak.dynamicAmplification - 2.0) < 1e-12);
});
