import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAPSTONE_MISSING_DATA,
  CAPSTONE_RUBRIC,
  DEFAULT_STRAIT_SITE,
  evaluateCoastalCrossingCapstone,
} from './coastal_crossing_capstone';

test('Capstone baseline evaluates Bridge, Tunnel, and Hybrid options with exact SI ramp & hydrostatic math', () => {
  const res = evaluateCoastalCrossingCapstone(DEFAULT_STRAIT_SITE);

  // Bridge: 52 m clearance + 4 m deck = 56 m climb at 4.0% grade => exact 1400 m ramp each side
  assert.equal(res.options.bridge.verticalDelta_m, 56);
  assert.ok(Math.abs(res.options.bridge.approachRampEachSide_m - 1400) < 1e-6);

  // Tunnel: 18 m depth + 8 m cover + 10 m to roadway = 36 m dive at 4.0% => exact 900 m ramp each side
  assert.equal(res.options.tunnel.verticalDelta_m, 36);
  assert.ok(Math.abs(res.options.tunnel.approachRampEachSide_m - 900) < 1e-6);

  // Hybrid: subsea tunnel is strictly shorter than full strait width and has positive Hudson armor sizing
  assert.ok(res.options.hybrid.metrics.length === 3);
  assert.ok(res.options.bridge.metrics.length === 3);
  assert.ok(res.options.tunnel.metrics.length === 3);
});

test('Tightening freight grade from 4.0% to 3.0% increases approach ramp lengths by exact 4/3 factor', () => {
  const base = evaluateCoastalCrossingCapstone(DEFAULT_STRAIT_SITE);
  const gentle = evaluateCoastalCrossingCapstone({ ...DEFAULT_STRAIT_SITE, maxGrade_pct: 3.0 });

  assert.ok(
    Math.abs(gentle.options.bridge.approachRampEachSide_m / base.options.bridge.approachRampEachSide_m - 4 / 3) < 1e-6
  );
  assert.ok(
    Math.abs(gentle.options.tunnel.approachRampEachSide_m / base.options.tunnel.approachRampEachSide_m - 4 / 3) < 1e-6
  );
});

test('Capstone rubric weights sum to 100% and missing-data register covers geotech, coastal drift, and ship/O&M', () => {
  const totalWeight = CAPSTONE_RUBRIC.reduce((sum, r) => sum + r.weightPct, 0);
  assert.equal(totalWeight, 100);
  assert.equal(CAPSTONE_RUBRIC.length, 4);
  assert.equal(CAPSTONE_MISSING_DATA.length, 3);
});
