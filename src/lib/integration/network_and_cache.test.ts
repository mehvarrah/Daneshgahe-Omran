import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeWeakEtag,
  getStaticCacheControl,
  selectContentEncoding,
} from '../../platform/storage/http_cache_policy';
import {
  prefetchOnce,
  resetPrefetchRegistryForTests,
  shouldAllowPrefetch,
} from '../routing/route_prefetch';

test('getStaticCacheControl assigns tiered cache lifetimes by asset type', () => {
  assert.equal(getStaticCacheControl('/dist/index.html'), 'public, max-age=0, must-revalidate');
  assert.equal(
    getStaticCacheControl('/dist/assets/index-D0ahi2ul.js'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticCacheControl('/dist/fonts/Vazirmatn-Variable.woff2'),
    'public, max-age=31536000, immutable'
  );
  assert.equal(
    getStaticCacheControl('/dist/images/lessons/steel_frame_erection.webp'),
    'public, max-age=31536000, stale-while-revalidate=86400'
  );
});

test('selectContentEncoding prefers Brotli over Gzip, respects q=0, and skips already-compressed media', () => {
  assert.equal(selectContentEncoding('gzip, deflate, br', 'application/javascript; charset=utf-8', 8192), 'br');
  assert.equal(selectContentEncoding('gzip, deflate', 'text/css', 4096), 'gzip');
  assert.equal(selectContentEncoding('br;q=0, gzip;q=0.8', 'application/json', 4096), 'gzip');
  assert.equal(selectContentEncoding('br, gzip', 'image/webp', 120_000), null);
  assert.equal(selectContentEncoding('br, gzip', 'font/woff2', 110_000), null);
  assert.equal(selectContentEncoding('br, gzip', 'text/html', 512), null);
});

test('computeWeakEtag is deterministic and changes when payload changes', () => {
  const a1 = computeWeakEtag(Buffer.from('{"chapters":[1,2,3]}'));
  const a2 = computeWeakEtag(Buffer.from('{"chapters":[1,2,3]}'));
  const b = computeWeakEtag(Buffer.from('{"chapters":[1,2,4]}'));
  assert.equal(a1, a2);
  assert.notEqual(a1, b);
  assert.ok(a1.startsWith('W/"'));
});

test('shouldAllowPrefetch respects Save-Data and slow 2G connections, and prefetchOnce deduplicates calls', async () => {
  assert.equal(shouldAllowPrefetch({ saveData: true, effectiveType: '4g' }), false);
  assert.equal(shouldAllowPrefetch({ saveData: false, effectiveType: '2g' }), false);
  assert.equal(shouldAllowPrefetch({ saveData: false, effectiveType: 'slow-2g' }), false);
  assert.equal(shouldAllowPrefetch({ saveData: false, effectiveType: '4g' }), true);
  assert.equal(shouldAllowPrefetch(null), true);

  resetPrefetchRegistryForTests();
  let calls = 0;
  const loader = async () => {
    calls++;
  };
  assert.equal(prefetchOnce('test:route', loader, { saveData: false, effectiveType: '4g' }), true);
  assert.equal(prefetchOnce('test:route', loader, { saveData: false, effectiveType: '4g' }), false);
  assert.equal(prefetchOnce('test:blocked', loader, { saveData: true, effectiveType: '4g' }), false);
  await Promise.resolve();
  assert.equal(calls, 1);
});

test('all JS, CSS, WebP, and WOFF2 bundles in dist/assets use content hashes safe for immutable caching', () => {
  const assetsDir = path.resolve(process.cwd(), 'dist/assets');
  if (!fs.existsSync(assetsDir)) return; // skipped cleanly before first build
  const files = fs.readdirSync(assetsDir).filter((f) => /\.(js|css|webp|woff2)$/.test(f));
  assert.ok(files.length > 20, 'Expected hashed Vite asset bundles in dist/assets');
  for (const f of files) {
    assert.ok(
      /-[A-Za-z0-9_-]{6,}\.(js|css|webp|woff2)$/.test(f),
      `Expected content hash in dist/assets/${f}`
    );
  }
});

test('public/_headers and netlify.toml declare immutable /assets/* and must-revalidate HTML cache policies', () => {
  const headersPath = path.resolve(process.cwd(), 'public/_headers');
  const netlifyPath = path.resolve(process.cwd(), 'netlify.toml');
  assert.ok(fs.existsSync(headersPath), 'public/_headers must exist for static/CDN deployments');
  assert.ok(fs.existsSync(netlifyPath), 'netlify.toml must exist for Netlify deployments');

  const headersContent = fs.readFileSync(headersPath, 'utf8');
  const netlifyContent = fs.readFileSync(netlifyPath, 'utf8');

  const expectedAssetPolicy = getStaticCacheControl('/dist/assets/chunk-abc12345.js');
  const expectedHtmlPolicy = getStaticCacheControl('/dist/index.html');
  const expectedFontPolicy = getStaticCacheControl('/dist/fonts/Vazirmatn-Variable.woff2');
  const expectedImgPolicy = getStaticCacheControl('/dist/images/sample.webp');

  for (const [name, content] of [
    ['public/_headers', headersContent],
    ['netlify.toml', netlifyContent],
  ]) {
    assert.ok(content.includes('/assets/*'), `${name} should configure /assets/*`);
    assert.ok(content.includes(expectedAssetPolicy), `${name} should include ${expectedAssetPolicy}`);
    assert.ok(content.includes(expectedHtmlPolicy), `${name} should include ${expectedHtmlPolicy}`);
    assert.ok(content.includes(expectedFontPolicy), `${name} should include ${expectedFontPolicy}`);
    assert.ok(content.includes(expectedImgPolicy), `${name} should include ${expectedImgPolicy}`);
    assert.ok(content.includes('nosniff'), `${name} should set X-Content-Type-Options: nosniff`);
  }
});

