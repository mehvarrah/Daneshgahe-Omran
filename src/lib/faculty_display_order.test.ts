import assert from 'node:assert/strict';
import test from 'node:test';
import { FACULTY_DISPLAY_ORDER, sortFacultiesForDisplay } from './faculty_display_order';

test('basic sciences, math and English come first, authored order kept for the rest', () => {
  const authored = Array.from({ length: 14 }, (_, i) => ({
    id: `fac${String(i + 1).padStart(2, '0')}`,
  }));
  const sorted = sortFacultiesForDisplay(authored).map((f) => f.id);
  assert.deepEqual(sorted, [...FACULTY_DISPLAY_ORDER]);
  assert.equal(sorted[0], 'fac14');
  assert.equal(sorted[1], 'fac12');
  assert.equal(sorted[2], 'fac13');
  // No faculty lost or duplicated, input untouched.
  assert.equal(new Set(sorted).size, 14);
  assert.equal(authored[0].id, 'fac01');
});

test('filtered subsets keep pedagogical order', () => {
  const subset = [{ id: 'fac01' }, { id: 'fac13' }, { id: 'fac12' }];
  assert.deepEqual(
    sortFacultiesForDisplay(subset).map((f) => f.id),
    ['fac12', 'fac13', 'fac01']
  );
});
