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

test('parseApiErrorEnvelope preserves field validation details', () => {
  const failure = parseApiErrorEnvelope(400, {
    error: {
      code: 'VALIDATION_ERROR',
      message: 'Invalid request payload',
      requestId: 'req_2',
      details: [
        { field: 'email', reason: 'Invalid email' },
        { field: 'password', reason: 'Password must be at least 10 characters' },
        { reason: 'Something specific' },
        { field: 'broken' },
        'junk',
      ],
    },
  });
  assert.deepEqual(failure.details, [
    { field: 'email', reason: 'Invalid email' },
    { field: 'password', reason: 'Password must be at least 10 characters' },
    { reason: 'Something specific' },
  ]);
});

test('localizeApiFailureMessage maps known auth messages to Persian and keeps details', async () => {
  const { localizeApiFailureMessage } = await import('./account_api');
  assert.equal(
    localizeApiFailureMessage({
      code: 'UNAUTHORIZED',
      status: 401,
      message: 'Invalid email or password',
    }),
    'ایمیل یا گذرواژه درست نیست.'
  );
  const validation = localizeApiFailureMessage({
    code: 'VALIDATION_ERROR',
    status: 400,
    message: 'Invalid request payload',
    details: [
      { field: 'email', reason: 'Invalid email' },
      { field: 'password', reason: 'Password must be at least 10 characters' },
      { field: 'displayName', reason: 'String must contain at most 80 character(s)' },
    ],
  });
  assert.match(validation, /اطلاعات واردشده/);
  assert.match(validation, /ایمیل: نشانی ایمیل معتبر نیست/);
  assert.match(validation, /گذرواژه: گذرواژه باید دست‌کم 10 نویسه باشد/);
  assert.match(validation, /نام نمایشی: باید حداکثر 80 نویسه باشد/);
  // English mode keeps message + details verbatim
  assert.equal(
    localizeApiFailureMessage(
      {
        code: 'VALIDATION_ERROR',
        status: 400,
        message: 'Invalid request payload',
        details: [{ field: 'email', reason: 'Invalid email' }],
      },
      'en'
    ),
    'Invalid request payload (email: Invalid email)'
  );
  // Unknown message: Persian generic + original preserved, not dropped
  assert.match(
    localizeApiFailureMessage({ code: 'WEIRD', status: 418, message: 'Teapot exploded' }),
    /Teapot exploded/
  );
});

test('fetchJson times out instead of hanging forever (login dead-end guard)', async (t) => {
  const { fetchBackendHealth, isTransientSyncFailure, ACCOUNT_API_TIMEOUT_MS } =
    await import('./account_api');
  assert.equal(ACCOUNT_API_TIMEOUT_MS, 10_000);
  const originalFetch = globalThis.fetch;
  t.mock.timers.enable({ apis: ['setTimeout'] });
  try {
    globalThis.fetch = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError'))
        );
      })) as typeof fetch;
    const pending = fetchBackendHealth();
    t.mock.timers.tick(ACCOUNT_API_TIMEOUT_MS);
    const res = await pending;
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, 'TIMEOUT');
      assert.equal(res.status, 0);
      assert.equal(isTransientSyncFailure(res), true);
    }
  } finally {
    globalThis.fetch = originalFetch;
    t.mock.timers.reset();
  }
});
