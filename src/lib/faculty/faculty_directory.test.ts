import test from 'node:test';
import assert from 'node:assert/strict';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { FACULTY_FILTERS, getDirectoryResults } from './faculty_directory';

test('subject filters cover the directory exactly once and keep the English studio separate', () => {
  const groups = FACULTY_FILTERS.slice(1).map(f => getDirectoryResults(f.id, '', []));
  assert.ok(groups.every(group => group.length > 0));
  const results = groups.flat();
  assert.deepEqual(results.map(r => r.fac.id).sort(), UNIVERSITY_FACULTIES.map(f => f.id).sort());
  assert.deepEqual(results.filter(r => !r.lessonId).map(r => r.fac.id), ['fac13']);
});

test('faculty search normalizes codes, finds the exact lesson and respects the selected group', () => {
  assert.equal(getDirectoryResults('all', 'CE-۳۰۰', [])[0].fac.id, 'fac03');
  assert.equal(getDirectoryResults('all', 'تحكيم', [])[0].matchedLesson, 'f3_consolidation');
  assert.equal(getDirectoryResults('ground', 'Soil compaction', [])[0].lessonId, 'f3_compaction');
  assert.deepEqual(getDirectoryResults('structures', 'CE-۳۰۰', []), []);
});

test('progress counts each canonical lesson once and suggests the first unfinished one', () => {
  const soil = getDirectoryResults('all', 'CE-300', ['f3_phase', 'f3_phase', 'f1_vectors'])[0];
  assert.equal(soil.completedCount, 1);
  assert.equal(soil.lessonId, 'f3_classification');
  const ids = soil.fac.subtopics.filter(t => t.hasLesson).map(t => t.lessonId || t.id);
  const review = getDirectoryResults('all', 'CE-300', ids)[0];
  assert.equal(review.completedCount, new Set(ids).size);
  assert.equal(review.total, review.completedCount);
  assert.equal(review.lessonId, 'f3_phase');
});
