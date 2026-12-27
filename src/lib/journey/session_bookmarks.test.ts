import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import {
  bookmarkEntryKey,
  bookmarkItems,
  legacyBookmarkRecords,
  isBookmarked,
  resolveArshadMissionSlot,
  similarReviewItems,
  toggleBookmark,
} from './session_bookmarks';

test('toggleBookmark adds and removes entries deterministically by questionId or mission.slot', () => {
  const q = ARSHAD_1264_QUESTIONS[0];
  const key = bookmarkEntryKey(q.missionId, 0, q.id);
  assert.equal(key, q.id);

  const added = toggleBookmark([], {
    missionId: q.missionId,
    slot: 0,
    questionId: q.id,
    prompt: q.promptFa,
    savedAt: '2026-04-01T10:00:00Z',
  });
  assert.equal(added.saved, true);
  assert.equal(added.list.length, 1);
  assert.equal(isBookmarked(added.list, key), true);

  const removed = toggleBookmark(added.list, {
    missionId: q.missionId,
    slot: 0,
    questionId: q.id,
    prompt: q.promptFa,
  });
  assert.equal(removed.saved, false);
  assert.equal(removed.list.length, 0);
  assert.equal(isBookmarked(removed.list, key), false);
});

test('bookmarkItems resolves real zero-based slot from questionId for mid-booklet subjects', () => {
  const mathQ = ARSHAD_1264_QUESTIONS.find((q) => q.subjectId === 'math' && q.questionNumber > 26);
  assert.ok(mathQ, 'expected a math question after Q26');
  const expectedSlot = resolveArshadMissionSlot(mathQ.missionId, mathQ.id);
  assert.ok(expectedSlot > 0, 'slot should be > 0 inside mission');

  const added = toggleBookmark([], {
    missionId: mathQ.missionId,
    slot: 0,
    questionId: mathQ.id,
    prompt: mathQ.promptFa,
  });
  const resolved = bookmarkItems(added.list);
  assert.equal(resolved.length, 1);
  assert.equal(resolved[0].id, mathQ.missionId);
  assert.equal(resolved[0].slot, expectedSlot);
});

test('similarReviewItems returns valid non-self Session items for an Arshad question', () => {
  const sample = ARSHAD_1264_QUESTIONS.find((q) => q.subjectId === 'solids');
  assert.ok(sample, 'expected solid mechanics question');
  const items = similarReviewItems(sample.id, 3);
  assert.ok(items.length >= 1 && items.length <= 3, 'should return 1..3 similar items');
  for (const it of items) {
    assert.ok(it.id.startsWith('k'), 'similar item should be an Arshad mission');
    assert.ok(it.slot >= 0, 'slot must be non-negative');
  }
});

test('existing owner bookmarks migrate by question identity, even with an outdated slot', () => {
  const savedAt = '2026-04-01T10:00:00Z';
  const mark = { key: 'q_1405_58', missionId: 'k1405_geotech', slot: 0, questionId: 'q_1405_58', prompt: 'Q58', savedAt };
  assert.deepEqual(legacyBookmarkRecords([mark, { ...mark, questionId: 'unavailable' }]), [
    { id: 'k1405_geotech', slot: 2, questionId: 'q_1405_58', updatedAt: Date.parse(savedAt), saved: true },
  ]);
});
