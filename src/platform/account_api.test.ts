import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFacultyProgressRows,
  computeTransparentProgress,
  parseApiErrorEnvelope,
} from './account_api';

test('computeTransparentProgress computes exact percentage with explicit denominator and clamping', () => {
  assert.deepEqual(computeTransparentProgress(0, 46), { completed: 0, total: 46, percent: 0 });
  assert.deepEqual(computeTransparentProgress(3, 46), { completed: 3, total: 46, percent: 7 });
  assert.deepEqual(computeTransparentProgress(46, 46), { completed: 46, total: 46, percent: 100 });
  assert.deepEqual(computeTransparentProgress(60, 46), { completed: 46, total: 46, percent: 100 });
  assert.deepEqual(computeTransparentProgress(-2, 46), { completed: 0, total: 46, percent: 0 });
  assert.deepEqual(computeTransparentProgress(0, 0), { completed: 0, total: 0, percent: 0 });
});

test('buildFacultyProgressRows maps server completed counts cleanly against lightweight faculty catalog', () => {
  const rows = buildFacultyProgressRows(
    [
      { id: 'fac01', code: 'CE-100', titleFa: 'استاتیک', titleEn: 'Statics', activeLessons: 21 },
      { id: 'fac07', code: 'CE-700', titleFa: 'زلزله', titleEn: 'Earthquake', activeLessons: 46 },
    ],
    [{ facultyId: 'fac07', completedCount: 2, inProgressCount: 1 }]
  );

  assert.equal(rows.length, 2);
  assert.equal(rows[0].completedCount, 0);
  assert.equal(rows[0].percent, 0);
  assert.equal(rows[1].completedCount, 2);
  assert.equal(rows[1].inProgressCount, 1);
  assert.equal(rows[1].percent, Math.round((2 / 46) * 100));
});

test('parseApiErrorEnvelope extracts structured API errors and handles network failure honestly', () => {
  const structured = parseApiErrorEnvelope(503, {
    error: { code: 'SERVICE_UNAVAILABLE', message: 'Database unavailable', requestId: 'req_1' },
  });
  assert.equal(structured.ok, false);
  assert.equal(structured.status, 503);
  assert.equal(structured.code, 'SERVICE_UNAVAILABLE');
  assert.equal(structured.message, 'Database unavailable');

  const network = parseApiErrorEnvelope(0, null);
  assert.equal(network.ok, false);
  assert.equal(network.code, 'NETWORK_ERROR');
});
