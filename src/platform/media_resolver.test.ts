import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MEDIA_CDN_BASE,
  DEFAULT_MEDIA_FALLBACK_BASE,
  MEDIA_REPO_CDN_BASE,
  MEDIA_REPO_FALLBACK_BASE,
  normalizeMediaBaseUrl,
  resolveMediaRepoUrls,
  resolveMediaUrls,
  sanitizeMediaLogicalPath,
} from './media_resolver';

test('resolveMediaUrls falls back to default CDN and raw bases when env is unset', () => {
  const res = resolveMediaUrls('audio/chopra/ch01.m4a', {});
  assert.equal(res.primaryUrl, `${DEFAULT_MEDIA_CDN_BASE}/audio/chopra/ch01.m4a`);
  assert.equal(res.fallbackUrl, `${DEFAULT_MEDIA_FALLBACK_BASE}/audio/chopra/ch01.m4a`);
});

test('resolveMediaRepoUrls targets mehvarrah/daneshkade-omran-media by default', () => {
  const res = resolveMediaRepoUrls('audio/fac07/chopra_ch09.m4a', {});
  assert.equal(res.primaryUrl, `${MEDIA_REPO_CDN_BASE}/audio/fac07/chopra_ch09.m4a`);
  assert.equal(res.fallbackUrl, `${MEDIA_REPO_FALLBACK_BASE}/audio/fac07/chopra_ch09.m4a`);
});

test('resolveMediaUrls supports dedicated GitHub media repo, Cloudflare R2, or ArvanCloud bases', () => {
  const res = resolveMediaUrls('/audio/fluids/ep01.m4a', {
    primaryBaseUrl: 'https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/',
    fallbackBaseUrl: 'https://media.daneshkade-omran.ir///',
  });
  assert.equal(
    res.primaryUrl,
    'https://cdn.jsdelivr.net/gh/mehvarrah/daneshkade-omran-media@main/audio/fluids/ep01.m4a'
  );
  assert.equal(res.fallbackUrl, 'https://media.daneshkade-omran.ir/audio/fluids/ep01.m4a');
});

test('normalizeMediaBaseUrl rejects non-http(s) protocols and malformed URLs', () => {
  assert.equal(normalizeMediaBaseUrl('javascript:alert(1)', DEFAULT_MEDIA_CDN_BASE), DEFAULT_MEDIA_CDN_BASE);
  assert.equal(normalizeMediaBaseUrl('data:text/plain,abc', DEFAULT_MEDIA_CDN_BASE), DEFAULT_MEDIA_CDN_BASE);
  assert.equal(normalizeMediaBaseUrl('not a valid url', DEFAULT_MEDIA_CDN_BASE), DEFAULT_MEDIA_CDN_BASE);
  assert.equal(normalizeMediaBaseUrl('https://r2.example.com/media/', DEFAULT_MEDIA_CDN_BASE), 'https://r2.example.com/media');
});

test('sanitizeMediaLogicalPath strips leading slashes and blocks path traversal', () => {
  assert.equal(sanitizeMediaLogicalPath('///audio/ch01/ep1.m4a'), 'audio/ch01/ep1.m4a');
  assert.throws(() => sanitizeMediaLogicalPath(''), /empty/i);
  assert.throws(() => sanitizeMediaLogicalPath('../secrets.txt'), /Unsafe/i);
  assert.throws(() => sanitizeMediaLogicalPath('audio/../../etc/passwd'), /Unsafe/i);
  assert.throws(() => sanitizeMediaLogicalPath('audio\\win\\path.m4a'), /Unsafe/i);
});
