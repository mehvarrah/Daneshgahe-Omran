import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHOPRA_CH01_EPISODES,
  CHOPRA_CH01_PRESETS,
  EL_CENTRO_1940_NS_G,
  EL_CENTRO_DT,
  EL_CENTRO_PGA_INDEX,
  buildElCentroCsv,
  buildResponseCsv,
  computeChopraCh01Simulation,
  createInitialPushoverState,
  elCentroAgAt,
  sampleSimulationAt,
  stepPushoverTowards,
} from './chopra_ch01_lab_engine';

test('El Centro 1940 NS ground motion matches Appendix 6 Table A6.1 count and PGA', () => {
  assert.equal(EL_CENTRO_1940_NS_G.length, 551);
  assert.equal(elCentroAgAt(0), 0);
  assert.equal(elCentroAgAt(0.02), 0.00630);
  assert.equal(Number((EL_CENTRO_PGA_INDEX * EL_CENTRO_DT).toFixed(2)), 2.04);
  let peakAbs = 0;
  let peakIdx = -1;
  EL_CENTRO_1940_NS_G.forEach((v, i) => {
    if (Math.abs(v) > peakAbs) {
      peakAbs = Math.abs(v);
      peakIdx = i;
    }
  });
  assert.equal(peakIdx, EL_CENTRO_PGA_INDEX);
  assert.ok(Math.abs(peakAbs - 0.31882) < 1e-5);
  assert.ok(Math.abs(elCentroAgAt(2.04) - -0.31882) < 1e-5);
});

test('Empty elevated water tank (Chopra Ex 2.6) yields exact stiffness, kinematic identity, and dynamic equilibrium', () => {
  const empty = CHOPRA_CH01_PRESETS.empty;
  const sim = computeChopraCh01Simulation({
    sc: 'eq',
    preset: 'empty',
    w: empty.w,
    Tn: empty.Tn,
    zeta: empty.zeta,
    p0: 16.4,
    u0: 2.0,
  });

  // Chopra Ex. 2.6 verified values: k ≈ 8.20 k/in, m ≈ 0.0519 k·s^2/in
  assert.ok(Math.abs(sim.k - 8.195) < 0.02, `expected k ≈ 8.20, got ${sim.k}`);
  assert.ok(Math.abs(sim.m - 0.05189) < 0.001, `expected m ≈ 0.0519, got ${sim.m}`);
  // Dynamic equilibrium residual must be machine-precision accurate
  assert.ok(sim.bal < 1e-10, `equilibrium residual too high: ${sim.bal}`);
  // Kinematic identity ut = u + ug at every sampled point
  for (let i = 0; i < sim.n; i += 25) {
    assert.ok(Math.abs(sim.ut[i] - (sim.u[i] + sim.ug[i])) < 1e-12);
  }
  const mid = sampleSimulationAt(sim, sim.tp);
  assert.ok(Math.abs(Math.abs(mid.u) - sim.uo) < 1e-3);
});

test('Undamped sudden step load (Chopra Ex 1.8) achieves exact 2.0x dynamic amplification at t = Tn/2', () => {
  const sim = computeChopraCh01Simulation({
    sc: 'step',
    preset: 'empty',
    w: 20.03,
    Tn: 0.50,
    zeta: 0,
    p0: 16.4,
    u0: 2.0,
  });

  const uStatic = 16.4 / sim.k;
  const daf = sim.uo / uStatic;
  assert.ok(Math.abs(daf - 2.0) < 0.01, `expected DAF ≈ 2.0, got ${daf}`);
  assert.ok(Math.abs(sim.tp % 0.5 - 0.25) < 0.015, `expected peak near Tn/2 = 0.25s, got ${sim.tp}`);
  assert.ok(sim.bal < 1e-10);
});

test('Elastoplastic pushover yields at ±1, unloads parallel to k, leaves permanent set up = +2, and dissipates plastic energy', () => {
  let po = createInitialPushoverState();
  po = stepPushoverTowards(po, 3.0);
  assert.ok(Math.abs(po.u - 3.0) < 1e-6);
  assert.ok(Math.abs(po.f - 1.0) < 1e-6);
  assert.ok(Math.abs(po.up - 2.0) < 1e-6);
  assert.ok(Math.abs(po.eD - 2.0) < 1e-5);

  // Unload to zero force -> stops at u = up = 2.0
  po = stepPushoverTowards(po, po.up);
  assert.ok(Math.abs(po.f) < 1e-6);
  assert.ok(Math.abs(po.u - 2.0) < 1e-6);

  // Full reversal to -3.0 accumulates additional plastic dissipation
  po = stepPushoverTowards(po, -3.0);
  assert.ok(Math.abs(po.f + 1.0) < 1e-6);
  assert.ok(po.eD > 5.9);
});

test('Chapter 1 episodes catalog and CSV exports are complete and valid', () => {
  assert.equal(CHOPRA_CH01_EPISODES.length, 10);
  const sim = computeChopraCh01Simulation({
    sc: 'free',
    preset: 'bldgNS',
    w: 18.0,
    Tn: 0.219,
    zeta: 5.0,
    p0: 16.4,
    u0: 1.5,
  });
  const respCsv = buildResponseCsv(sim, 'si');
  assert.ok(respCsv.startsWith('\uFEFFt_s,ug_cm,u_cm,ut_cm,fS_kN'));
  const recCsv = buildElCentroCsv();
  assert.equal(recCsv.trim().split('\n').length, 552);
});
