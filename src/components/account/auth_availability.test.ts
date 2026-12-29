import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  classifyAuthHealth,
  shouldShowAuthUnavailableAlert,
} from './auth_availability';

test('classifyAuthHealth treats a reachable guest-only server (authEnabled=false) as intentional, not unreachable', () => {
  assert.equal(
    classifyAuthHealth({ ok: true, data: { authEnabled: false } }),
    'guest_only'
  );
  assert.equal(
    classifyAuthHealth({ ok: true, data: { authEnabled: true } }),
    'auth_enabled'
  );
  assert.equal(classifyAuthHealth({ ok: false }), 'unreachable');
  assert.equal(classifyAuthHealth({ ok: true, data: null }), 'unreachable');
  assert.equal(classifyAuthHealth(null), 'unreachable');
});

test('shouldShowAuthUnavailableAlert stays hidden in deliberate guest-only mode and only shows when the health probe failed', () => {
  // Regression: AUTH_ENABLED=false with a healthy server must not render the amber error banner.
  assert.equal(
    shouldShowAuthUnavailableAlert({
      status: 'guest_only',
      isSignedIn: false,
      authProbeFailed: false,
    }),
    false
  );
  // Server really unreachable -> show the alert with its retry action.
  assert.equal(
    shouldShowAuthUnavailableAlert({
      status: 'guest_only',
      isSignedIn: false,
      authProbeFailed: true,
    }),
    true
  );
  // No alert while the probe is still loading or after the user is signed in.
  assert.equal(
    shouldShowAuthUnavailableAlert({
      status: 'loading',
      isSignedIn: false,
      authProbeFailed: true,
    }),
    false
  );
  assert.equal(
    shouldShowAuthUnavailableAlert({
      status: 'signed_in',
      isSignedIn: true,
      authProbeFailed: false,
    }),
    false
  );
  assert.equal(
    shouldShowAuthUnavailableAlert({
      status: 'signed_out',
      isSignedIn: false,
      authProbeFailed: false,
    }),
    false
  );
});
