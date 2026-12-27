import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isDynamicImportError,
  retryDynamicImport,
} from './lazy_import';

test('isDynamicImportError recognizes Vite, Safari, Firefox, and Webpack dynamic import failures', () => {
  assert.equal(
    isDynamicImportError(
      new TypeError(
        'Failed to fetch dynamically imported module: https://example.com/src/components/faculty/FacultiesPortalView.tsx'
      )
    ),
    true
  );
  assert.equal(isDynamicImportError(new Error('Importing a module script failed.')), true);
  assert.equal(isDynamicImportError(new Error('Outdated Optimize Dep')), true);
  assert.equal(isDynamicImportError(new Error('ChunkLoadError: Loading chunk 12 failed')), true);
  assert.equal(isDynamicImportError(new Error('Regular runtime bug')), false);
});

test('retryDynamicImport recovers when the second attempt succeeds', async () => {
  let calls = 0;
  const result = await retryDynamicImport(async () => {
    calls += 1;
    if (calls === 1) {
      throw new TypeError(
        'Failed to fetch dynamically imported module: https://example.com/src/components/faculty/FacultiesPortalView.tsx'
      );
    }
    return { ok: true };
  }, 5);

  assert.equal(calls, 2);
  assert.deepEqual(result, { ok: true });
});

test('retryDynamicImport rethrows after two failed attempts when window is unavailable', async () => {
  let calls = 0;
  await assert.rejects(
    retryDynamicImport(async () => {
      calls += 1;
      throw new Error('persistent failure');
    }, 5),
    /persistent failure/
  );
  assert.equal(calls, 2);
});
