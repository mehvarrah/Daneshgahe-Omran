import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_QUESTIONS, ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { bankItem, coaching, practiceFormula, similarItem, solutionSteps } from './question_practice';
import { loadMission } from './missions';
import { bankQuestionId, validItem } from './mission_catalog';
import { mergeStudy, studySchema, toggleBookmark } from './study_records';
import { initialProgress, validateJourney } from './progress_state';
import { beamTargets, moisturePercent } from './practice_labs';

test('every booklet question round-trips through the shared server catalog', () => {
  assert.equal(ARSHAD_1264_QUESTIONS.length, 1560);
  for (const q of ARSHAD_1264_QUESTIONS) {
    const item = bankItem(q.id)!;
    assert.equal(item.id, q.missionId);
    assert.ok(validItem(item.id, item.slot));
    assert.equal(bankQuestionId(item.id, item.slot), q.id);
  }
  assert.equal(bankItem('unknown'), undefined);
});

test('legacy study data remain valid, conflicting question references are rejected', () => {
  const legacy = { history: [], focus: [] };
  const p = initialProgress('exam', 4);
  assert.deepEqual(validateJourney({ ...p, study: legacy })?.study, legacy);
  const mark = toggleBookmark([], { id: 'k1405_english', slot: 4 })[0];
  assert.equal(mark.questionId, 'q_1405_5');
  for (const changes of [{ slot: 2 }, { slot: -1 }, { id: 'volume' }, { questionId: 'q_1405_3' }]) {
    assert.equal(studySchema.safeParse({ bookmarks: [{ ...mark, ...changes }] }).success, false);
  }
});

test('a stale device cannot resurrect bookmarks and a deliberate re-save survives clock skew', () => {
  const item = { id: 'volume', slot: 0 };
  const first = toggleBookmark([], item, 300);
  const removed = toggleBookmark(first, item, 200);
  const other = toggleBookmark(first, bankItem('q_1405_58')!, 400);
  const merged = mergeStudy({ bookmarks: other }, { bookmarks: removed })!.bookmarks!;
  assert.deepEqual(merged.map(m => m.saved), [true, false]);
  assert.deepEqual(mergeStudy({ bookmarks: removed }, { bookmarks: other })!.bookmarks, merged);
  assert.deepEqual(mergeStudy({ bookmarks: merged }, { bookmarks: first })!.bookmarks, merged);
  assert.equal(toggleBookmark(merged, item, 150).find(m => m.id === 'volume')?.saved, true);
  assert.equal(mergeStudy({ bookmarks: first }, { bookmarks: [{ ...first[0], saved: false }] })!.bookmarks![0].saved, false);
});

test('guided practice preserves booklet order, key status, original solution and matching lesson', async () => {
  const item = bankItem('q_1405_58')!;
  const mission = await loadMission(item.id, true);
  const q = mission.questions[item.slot];
  assert.equal(q.questionId, 'q_1405_58');
  const source = ARSHAD_1264_QUESTION_MAP[q.questionId];
  assert.equal(q.keyStatus, source.keyAlignmentStatus);
  assert.deepEqual(q.options, source.optionsFa);
  assert.equal(q.answer + 1, source.correctChoice);
  assert.equal(solutionSteps(q).join('').replace(/\s/g,''), q.solution.replace(/\s/g,''));
  const other = similarItem(item, q, [item])!;
  const related = ARSHAD_1264_QUESTION_MAP[bankQuestionId(other.id, other.slot)!];
  assert.notEqual(source.id, related.id);
  assert.equal(source.lessonId, related.lessonId);
  assert.equal(source.subjectId, related.subjectId);
  // Rankine active pressure at z=0 with c=10 kPa, φ=30°, σa=8.5 kPa.
  const ka = Math.tan(Math.PI / 6) ** 2;
  assert.equal(Number(q.options![q.answer].replaceAll('$', '')), Math.round((8.5 + 2 * 10 * Math.sqrt(ka)) / ka));
});

test('both footing problems offer three hints and a fresh sibling only once', async () => {
  for (const fa of [false, true]) {
    const mission = await loadMission('volume', fa);
    for (const [slot, q] of mission.questions.entries()) {
      const item = { id: 'volume', slot };
      assert.equal(q.answer, slot === 0 ? 4 * 3 * .5 : 2 * 5 * 2 * .4);
      assert.equal(coaching(item, mission, q, fa).length, 3);
      assert.equal(practiceFormula(item.id, q), 'V = n L b h');
      assert.equal(solutionSteps(q).length, slot + 1);
      const other = similarItem(item, q, [item])!;
      assert.equal(other.slot, 1 - slot);
      assert.equal(similarItem(item, q, [item, other]), undefined);
    }
  }
});

test('shear jump equals the point load, moment equals shear area', () => {
  for (const a of [2, 3, 4]) {
    const [left, right, moment] = beamTargets(a);
    assert.equal(left - right, 12);
    assert.equal(left * a, moment);
    assert.equal(-right * (6 - a), moment);
  }
  assert.deepEqual(beamTargets(2), [8, -4, 16]);
});

test('gravimetric water content uses net dry mass and rejects impossible readings', () => {
  assert.equal(moisturePercent(25, 150, 125), 25);
  assert.equal(moisturePercent(25, 145, 145), 0);
  assert.equal(moisturePercent(45, 170, 145), 25);
  assert.throws(() => moisturePercent(25, 145, 155), RangeError);
  assert.throws(() => moisturePercent(25, 145, 25), RangeError);
});
