import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatorFor, experiments, initialValues, solveExperiment, type Experiment } from './engineering_bench';
import { calcSeismicLab } from '../chopra/seismic_calculator';
import { calcBeamReactions } from '../mechanics/mechanics_calculators';

function near(actual: number, expected: number, tolerance = 1e-7) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);
}

test('Each bench accepts endpoints, rejects invalid inputs and responds to both controls', () => {
  for (const id of Object.keys(experiments) as Experiment[]) {
    const [x, y] = experiments[id];
    for (const a of [x.min, x.initial, x.max]) {
      for (const b of [y.min, y.initial, y.max]) {
        const { metrics } = solveExperiment(id, [a, b]);
        assert.equal(metrics.length, 3);
        assert.ok(metrics.every(m => Number.isFinite(m.value)), id);
      }
    }
    const base = solveExperiment(id, initialValues(id)).metrics;
    assert.notDeepEqual(base, solveExperiment(id, [x.min, y.initial]).metrics, id);
    assert.notDeepEqual(base, solveExperiment(id, [x.initial, y.max]).metrics, id);
    assert.throws(() => solveExperiment(id, [NaN, y.initial]), RangeError);
    assert.throws(() => solveExperiment(id, [x.initial, y.max + 1]), RangeError);
  }
});

test('Two-bay frame balances both loads and interpolates actual displacements along every member', () => {
  const full = solveExperiment('structures', [40, 50]);
  const half = solveExperiment('structures', [20, 25]);
  assert.ok(full.id === 'structures' && half.id === 'structures');
  const { solution } = full;
  near(solution.sumFxResidual_kN, 0);
  near(solution.sumFyResidual_kN, 0);
  near(solution.sumMzResidual_kNm, 0);
  const bases = ['A', 'B', 'C'].map(id => solution.nodeResults[id]);
  near(bases.reduce((v, n) => v + n.ry_kN, 0), 400);
  near(bases.reduce((v, n) => v + n.rx_kN, 0), -50);
  full.metrics.forEach((m, i) => near(m.value, 2 * half.metrics[i].value));
  const stations = solution.memberResults.flatMap(m => m.stations);
  near(Math.max(...stations.map(s => Math.hypot(s.dx_m, s.dy_m) * 1000)), full.metrics[0].value);
  near(Math.max(...stations.map(s => Math.abs(s.M_kNm))), full.metrics[1].value);
  near(Math.max(...stations.map(s => Math.abs(s.V_kN))), full.metrics[2].value);
  const target = calculatorFor(full);
  assert.ok(target?.calcId === 'frame_2d');
  assert.equal(target.seed.frame, full.frame);
  assert.ok(solveExperiment('structures', [0, 0]).metrics.every(m => m.value === 0));
});

test('Resonance gain, phase and equivalent force agree with the seismic lab', () => {
  const r = solveExperiment('seismic', [1, 5]);
  near(r.metrics[1].value, 10);
  near(r.metrics[2].value, 90);
  const target = calculatorFor(r);
  assert.ok(target?.calcId === 'seismic_lab');
  const lab = calcSeismicLab(target.seismicMode, target.seed.inputs);
  near(lab.results.find(item => item.id === 'uSteady')!.value, r.metrics[0].value);
});

test('Water table rise reproduces the pore pressure and effective stress change at 6 m', () => {
  const dry = solveExperiment('soil', [6, 20]);
  const saturated = solveExperiment('soil', [0, 20]);
  near(dry.metrics[0].value, 128);
  near(dry.metrics[2].value, 0);
  near(saturated.metrics[2].value, 6 * 9.81);
  near(dry.metrics[0].value - saturated.metrics[0].value, 6 * 7.81);
  const target = calculatorFor(saturated);
  assert.ok(target?.calcId === 'geotech_lab');
  assert.equal(target.geotechMode, 'effective_stress');
  assert.equal(target.seed.inputs.H2_m, 6);
});

test('Trapezoid uses per mille slopes, Manning flow and hydraulic depth for Froude', () => {
  const r = solveExperiment('infra', [1, 2]);
  const q = 5 / 0.015 * (5 / (3.5 + Math.sqrt(13))) ** (2 / 3) * Math.sqrt(0.002);
  near(r.metrics[0].value, q);
  near(r.metrics[1].value, q / 5);
  near(r.metrics[2].value, q / 5 / Math.sqrt(9.81 * 5 / 6.5));
  const target = calculatorFor(r);
  assert.ok(target?.calcId === 'water_env_lab');
  assert.equal(target.seed.inputs.S0_slope, 0.002);
});

test('Moving load has zero moment at supports, PL/4 at midspan and matches the beam calculator', () => {
  for (const x of [0, 5, 10, 20]) {
    const r = solveExperiment('special', [x, 100]);
    near(r.metrics[0].value, 5 * x * (20 - x));
    near(r.metrics[1].value + r.metrics[2].value, 100);
    const target = calculatorFor(r);
    assert.ok(target?.calcId === 'beam_reactions');
    const { beamType, L_m, a_m, P_kN, w_kNm } = target.seed.inputs;
    assert.equal(beamType, 'ss_point_udl');
    const lab = calcBeamReactions(beamType, L_m, a_m, P_kN, w_kNm);
    near(lab.results.find(item => item.id === 'Mmax')!.value, r.metrics[0].value);
  }
});

test('Reliability is the negative tail of the margin, including equal and reversed means', () => {
  near(solveExperiment('math', [250, 30]).metrics[0].value, 50);
  const low = solveExperiment('math', [210, 30]);
  const high = solveExperiment('math', [290, 30]);
  near(low.metrics[1].value, 40 / Math.sqrt(25 ** 2 + 30 ** 2));
  near(low.metrics[0].value + high.metrics[0].value, 100);
  assert.ok(low.metrics[0].value < 50 && high.metrics[0].value > 50);
});
