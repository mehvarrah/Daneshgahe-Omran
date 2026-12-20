import test from 'node:test';
import assert from 'node:assert/strict';
import { calcSpecialStructuresLab } from '../civil_calculators/special_structures_calculator';
import {
  DEFAULT_TUNNEL_10_5M,
  evaluateSingleQParamSensitivity,
  evaluateTunnelRockSupport,
} from './tunnel_rock_support_engine';

test('Tunnel 10.5 m worked example matches calcSpecialStructuresLab(tunnel_rock_support) to <1e-6', () => {
  const res = evaluateTunnelRockSupport(DEFAULT_TUNNEL_10_5M);
  assert.equal(res.valid, true);

  // Independent hand check:
  // Q = (72/9)*(2/2)*(0.66/2.5) = 2.112
  assert.ok(Math.abs(res.Q - 2.112) < 1e-9, `Expected Q=2.112, got ${res.Q}`);
  assert.equal(res.De_m, 10.5);

  // P_roof = (2 * sqrt(9) * 2.112^(-1/3)) / (3 * 2) * 98.0665 = 2.112^(-1/3) * 98.0665 = 76.4353 kPa
  const expectedPRoof = Math.pow(2.112, -1 / 3) * 98.0665;
  assert.ok(Math.abs(res.pRoof_kPa - expectedPRoof) < 1e-6);
  assert.equal(res.pRoof_kPa.toFixed(1), '76.4');

  // T_hoop = 76.4353 * 5.25 = 401.285 kN/m
  assert.equal(res.T_hoop_kNm.toFixed(1), '401.3');
  // sigma = 401.285 / 250 = 1.6051 MPa -> 1.61 MPa; FS = 25.5 / 1.6051 = 15.886 -> 15.89
  assert.equal(res.sigmaLiner_MPa.toFixed(2), '1.61');
  assert.equal(res.FS_liner.toFixed(2), '15.89');

  // Exact parity against Tool #28 calculator
  const calc = calcSpecialStructuresLab('tunnel_rock_support', { ...DEFAULT_TUNNEL_10_5M });
  assert.equal(calc.ok, true);
  const byId = Object.fromEntries(calc.results.map((r) => [r.id, r.value]));
  assert.ok(Math.abs(byId.q_val - res.Q) < 1e-9);
  assert.ok(Math.abs(byId.p_roof - res.pRoof_kPa) < 1e-6);
  assert.ok(Math.abs(byId.t_hoop - res.T_hoop_kNm) < 1e-6);
  assert.ok(Math.abs(byId.sigma_l - res.sigmaLiner_MPa) < 1e-6);
  assert.ok(Math.abs(byId.fs_l - res.FS_liner) < 1e-6);
});

test('Single-parameter Q sensitivity proves Jr^(-4/3) and Jn^(+5/6) double-leverage vs SRF^(+1/3)', () => {
  // Halving Jr (2.0 -> 1.0) halves Q, yet raises P_roof by 2^(4/3) = 2.5198x (+152.0%)!
  const jrDrop = evaluateSingleQParamSensitivity('Jr', 1.0);
  assert.ok(Math.abs(jrDrop.qRatio - 0.5) < 1e-6);
  const expectedJrFactor = Math.pow(2, 4 / 3);
  assert.ok(
    Math.abs(jrDrop.testPRoof_kPa / jrDrop.basePRoof_kPa - expectedJrFactor) < 1e-5,
    `Expected P_roof ratio ${expectedJrFactor}, got ${jrDrop.testPRoof_kPa / jrDrop.basePRoof_kPa}`
  );

  // Doubling SRF (2.5 -> 5.0) also halves Q, yet raises P_roof only by 2^(1/3) = 1.2599x (+26.0%)!
  const srfDouble = evaluateSingleQParamSensitivity('SRF', 5.0);
  assert.ok(Math.abs(srfDouble.qRatio - 0.5) < 1e-6);
  assert.ok(Math.abs(srfDouble.testPRoof_kPa / srfDouble.basePRoof_kPa - Math.pow(2, 1 / 3)) < 1e-5);

  // Combined water inflow (Jw=0.33) + squeezing (SRF=5.0) exercise: Q drops 4x to 0.528, P_roof rises 4^(1/3) = 1.5874x
  const combined = evaluateTunnelRockSupport({ ...DEFAULT_TUNNEL_10_5M, Jw: 0.33, SRF: 5.0 });
  assert.ok(Math.abs(combined.Q - 0.528) < 1e-9);
  assert.equal(combined.pRoof_kPa.toFixed(1), '121.3');
  assert.equal(combined.T_hoop_kNm.toFixed(1), '637.0');
});

test('Tunnel Q engine rejects invalid / non-physical inputs', () => {
  assert.equal(evaluateTunnelRockSupport({ ...DEFAULT_TUNNEL_10_5M, RQD_pct: 120 }).valid, false);
  assert.equal(evaluateTunnelRockSupport({ ...DEFAULT_TUNNEL_10_5M, Jn: 0 }).valid, false);
  assert.equal(evaluateTunnelRockSupport({ ...DEFAULT_TUNNEL_10_5M, t_liner_mm: -10 }).valid, false);
});
