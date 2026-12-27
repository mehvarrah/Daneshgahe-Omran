import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAppLocation, parseCleanPathRoute, parseHashRoute } from './hash_route';

test('email verify/reset links resolve to dashboard with action and code', () => {
  const verify = parseAppLocation({
    pathname: '/verify-email',
    search: '?token=abc123',
    hash: '',
  });
  assert.equal(verify.activeView, 'dashboard');
  assert.equal(verify.authAction, 'verify');
  assert.equal(verify.authToken, 'abc123');
  // Canonical path strips the one-time code from the address bar.
  assert.equal(verify.canonicalPath, '/dashboard');
  assert.equal(verify.routeNotFound, false);

  const reset = parseAppLocation({
    pathname: '/reset-password',
    search: '?token=xyz789',
    hash: '',
  });
  assert.equal(reset.activeView, 'dashboard');
  assert.equal(reset.authAction, 'reset');
  assert.equal(reset.authToken, 'xyz789');
  assert.equal(reset.canonicalPath, '/dashboard');

  // Missing code still opens the right tab instead of silently going home.
  const bare = parseCleanPathRoute('/verify-email', '');
  assert.equal(bare.authAction, 'verify');
  assert.equal(bare.authToken, null);

  // Legacy hash form works too.
  const legacy = parseHashRoute('#/reset-password?token=t1');
  assert.equal(legacy.authAction, 'reset');
  assert.equal(legacy.authToken, 't1');
});

test('legacy #/chapter/ch08 opens chapter 8 instead of home', () => {
  const legacy = parseAppLocation({ pathname: '/', hash: '#/chapter/ch08' });
  assert.equal(legacy.activeView, 'chapter');
  assert.equal(legacy.selectedChapterId, 'ch08');
  assert.equal(legacy.canonicalPath, '/ch08');
  assert.equal(legacy.routeNotFound, false);

  const clean = parseAppLocation({ pathname: '/chapter/ch08', search: '', hash: '' });
  assert.equal(clean.activeView, 'chapter');
  assert.equal(clean.selectedChapterId, 'ch08');
});

test('unknown routes are flagged instead of silently landing home', () => {
  const unknown = parseAppLocation({ pathname: '/nope-xyz', search: '', hash: '' });
  assert.equal(unknown.activeView, 'home');
  assert.equal(unknown.routeNotFound, true);

  const legacyUnknown = parseAppLocation({ pathname: '/', hash: '#/nope-xyz' });
  assert.equal(legacyUnknown.routeNotFound, true);

  const badFaculty = parseAppLocation({ pathname: '/faculty/fac99', search: '', hash: '' });
  assert.equal(badFaculty.activeView, 'faculties');
  assert.equal(badFaculty.routeNotFound, true);

  const badChapter = parseAppLocation({ pathname: '/chapter/ch99', search: '', hash: '' });
  assert.equal(badChapter.routeNotFound, true);

  // Known routes and in-page anchors stay unflagged.
  assert.equal(parseAppLocation({ pathname: '/', hash: '' }).routeNotFound, false);
  assert.equal(
    parseAppLocation({ pathname: '/faculty/fac03', hash: '#main-content' }).routeNotFound,
    false
  );
  assert.equal(parseAppLocation({ pathname: '/journey', hash: '' }).authAction, null);
});
