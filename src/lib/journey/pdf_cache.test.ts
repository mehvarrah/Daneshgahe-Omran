import test from 'node:test';
import assert from 'node:assert/strict';
import { createBoundedLruCache } from './pdf_cache';

test('createBoundedLruCache refreshes recency on get and invokes onEvict when capacity is exceeded', () => {
  const evicted: Array<{ key: string; value: string }> = [];
  const cache = createBoundedLruCache<string>(2, (value, key) => {
    evicted.push({ key, value });
  });

  cache.set('a', 'doc-a');
  cache.set('b', 'doc-b');
  assert.equal(cache.size(), 2);

  // Touch 'a' so 'b' becomes least-recently-used
  assert.equal(cache.get('a'), 'doc-a');

  // Inserting 'c' must evict 'b', not 'a'
  cache.set('c', 'doc-c');
  assert.equal(cache.size(), 2);
  assert.equal(cache.get('b'), undefined);
  assert.equal(cache.get('a'), 'doc-a');
  assert.equal(cache.get('c'), 'doc-c');
  assert.deepEqual(evicted, [{ key: 'b', value: 'doc-b' }]);

  cache.clear();
  assert.equal(cache.size(), 0);
  assert.equal(evicted.length, 3);
});
