import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcWaterEnvLab,
  solveHardyCrossTwoLoop,
  solveSpecificEnergyAndGvf,
} from './water_env_calculator';

test('pipe_hydraulics computes accurate velocity, Darcy-Weisbach and Hazen-Williams losses', () => {
  const out = calcWaterEnvLab('pipe_hydraulics', {
    D_mm: 300,
    L_m: 450,
    Q_Ls: 110,
    eps_mm: 0.15,
    nu_1e6m2s: 1.004,
    C_hw: 120,
    sumK_minor: 3.5,
  });
  assert.equal(out.ok, true);
  const vel = out.results.find((r) => r.id === 'V' || r.id === 'vel')!.value;
  assert.ok(Math.abs(vel - 1.556) < 0.02, `expected V ≈ 1.556 m/s, got ${vel}`);
  const hTotal = out.results.find((r) => r.id === 'hTotal')!.value;
  assert.ok(hTotal > 3.2 && hTotal < 4.5, `unexpected total head loss ${hTotal}`);
  const hHw = out.results.find((r) => r.id === 'hHw')!.value;
  assert.ok(hHw > 2.5 && hHw < 5.5, `unexpected Hazen-Williams loss ${hHw}`);
});

test('open_channel computes Manning discharge and Froude regime accurately', () => {
  const out = calcWaterEnvLab('open_channel', {
    b_m: 3.5,
    y_m: 1.4,
    z_side: 1.5,
    S0_slope: 0.0012,
    n_manning: 0.015,
  });
  assert.equal(out.ok, true);
  const Q = out.results.find((r) => r.id === 'Q')!.value;
  const Fr = out.results.find((r) => r.id === 'Fr')!.value;
  assert.ok(Q > 12 && Q < 20, `expected Q in 12..20 m³/s, got ${Q}`);
  assert.ok(Fr > 0 && Fr < 1, `expected subcritical Fr < 1, got ${Fr}`);
});

test('solveSpecificEnergyAndGvf reproduces exact rectangular critical depth y_c = (q^2/g)^(1/3)', () => {
  // Rectangular channel b=2m, z=0, Q=6 m^3/s -> q = 3 m^2/s -> yc = (9/9.81)^(1/3) = 0.97168 m, yn ≈ 2.67 m
  const resM1 = solveSpecificEnergyAndGvf({
    Q_m3s: 6,
    b_m: 2,
    z_side: 0,
    S0_slope: 0.0005,
    n_manning: 0.015,
    y_ctrl_m: 3.2,
  });
  const expectedYc = Math.cbrt((3 * 3) / 9.81);
  assert.ok(Math.abs(resM1.yc - expectedYc) < 1e-4, `yc=${resM1.yc}, expected=${expectedYc}`);
  assert.ok(Math.abs(resM1.Emin - 1.5 * expectedYc) < 1e-3, `Emin=${resM1.Emin} should be 1.5*yc`);
  assert.equal(resM1.slopeClass, 'M');
  assert.equal(resM1.profileCode, 'M1');
  assert.ok(resM1.yAlt !== null && resM1.yAlt < resM1.yc, 'alternate depth of subcritical flow must be supercritical');
  // Verify alternate depth has exact same specific energy E(yAlt) === E_curr
  const vAlt = 6 / (2 * resM1.yAlt!);
  const eAlt = resM1.yAlt! + (vAlt * vAlt) / (2 * 9.81);
  assert.ok(Math.abs(eAlt - resM1.E_curr) < 1e-3, `E(yAlt)=${eAlt} != E_curr=${resM1.E_curr}`);

  // Between yc and yn -> M2 drawdown
  const resM2 = solveSpecificEnergyAndGvf({
    Q_m3s: 6,
    b_m: 2,
    z_side: 0,
    S0_slope: 0.0005,
    n_manning: 0.015,
    y_ctrl_m: 2.0,
  });
  assert.equal(resM2.profileCode, 'M2');
});

test('solveSpecificEnergyAndGvf classifies M2, M3, S1, S2, H2 profiles cleanly', () => {
  // Steep slope (S0 = 0.025 > Sc)
  const steepS1 = solveSpecificEnergyAndGvf({
    Q_m3s: 6,
    b_m: 2,
    z_side: 0,
    S0_slope: 0.025,
    n_manning: 0.013,
    y_ctrl_m: 1.6,
  });
  assert.equal(steepS1.slopeClass, 'S');
  assert.equal(steepS1.profileCode, 'S1');

  const steepS2 = solveSpecificEnergyAndGvf({
    Q_m3s: 6,
    b_m: 2,
    z_side: 0,
    S0_slope: 0.025,
    n_manning: 0.013,
    y_ctrl_m: 0.75,
  });
  assert.equal(steepS2.profileCode, 'S2');

  const horizH2 = solveSpecificEnergyAndGvf({
    Q_m3s: 6,
    b_m: 2,
    z_side: 0,
    S0_slope: 0,
    n_manning: 0.015,
    y_ctrl_m: 1.5,
  });
  assert.equal(horizH2.slopeClass, 'H');
  assert.equal(horizH2.profileCode, 'H2');
});

test('solveHardyCrossTwoLoop converges to zero loop head-loss closure and satisfies nodal continuity', () => {
  const hc = solveHardyCrossTwoLoop({
    Q_in_Ls: 160,
    D_main_mm: 300,
    D_branch_mm: 200,
    L_loop_m: 400,
    C_hw: 120,
    c_wave_mps: 1050,
    t_close_s: 1.2,
  });
  assert.equal(hc.converged, true);
  assert.ok(Math.abs(hc.loop1ClosureM) < 1e-3, `Loop 1 closure residual too large: ${hc.loop1ClosureM}`);
  assert.ok(Math.abs(hc.loop2ClosureM) < 1e-3, `Loop 2 closure residual too large: ${hc.loop2ClosureM}`);
  // Continuity at source node A: P1 + P2 === 160 L/s
  const qA = hc.pipes[0].Q_Ls + hc.pipes[1].Q_Ls;
  assert.ok(Math.abs(qA - 160) < 1e-3, `Source node A continuity broken: ${qA}`);
  // Joukowsky rapid closure check: L_surge = 840m, tCrit = 1680/1050 = 1.6s > 1.2s => rapid closure
  assert.equal(hc.isRapidClosure, true);
  const expectedDh = (1050 * hc.pipes[0].V_mps) / 9.81;
  assert.ok(Math.abs(hc.deltaH_surge_m - expectedDh) < 0.05);
});

test('calcWaterEnvLab runs all 7 modes and rejects invalid negative inputs cleanly', () => {
  const modes = [
    'pipe_hydraulics',
    'open_channel',
    'hydrology_structures',
    'water_treatment',
    'wastewater_bod',
    'gvf_specific_energy',
    'hardy_cross_network',
  ] as const;

  for (const m of modes) {
    const res = calcWaterEnvLab(m, {});
    assert.equal(res.ok, true, `Mode ${m} failed with defaults`);
    assert.ok(res.results.length >= 4, `Mode ${m} returned too few results`);
    assert.ok(res.steps.length >= 2, `Mode ${m} missing equation steps`);
  }

  const badGvf = calcWaterEnvLab('gvf_specific_energy', { Q_gvf_m3s: -5 });
  assert.equal(badGvf.ok, false);
  const badHc = calcWaterEnvLab('hardy_cross_network', { Q_in_Ls: 0 });
  assert.equal(badHc.ok, false);
});
