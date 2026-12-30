import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRACTICE_DECK,
  PRACTICE_CARD_MAP,
  REVIEW_INTERVAL_DAYS,
  buildPracticeQueue,
  checkNumericPracticeAnswer,
  computePracticeOverview,
  defaultSourceForGoal,
  filterPracticeDeck,
  initialPracticeState,
  markCardMastered,
  recordPracticeResult,
  tagMistakeReason,
  validatePracticeState,
} from './practice_studio';

import { examDrills } from '../../data/journey/exam_drills';
import { examFoundationStages } from '../../data/journey';
import { mapMissionToSkillId } from './mastery_engine';

test('New foundation drills appear in their own subject and unrelated work cannot grant statics mastery', () => {
  for (const [subject, stages] of Object.entries(examFoundationStages)) {
    for (const id of stages.flatMap(s => s.ids).filter(id => id in examDrills)) {
      for (const slot of [0, 1]) {
        assert.equal(PRACTICE_CARD_MAP['uni_drill_' + id + '_' + slot].subjectId, subject, id);
      }
    }
  }
  for (const id of ['calc_fraction', 'eng_g_pre_a1_01', 'fluid_pressure', 'k1404_math']) {
    assert.notEqual(mapMissionToSkillId(id), 'skill_statics_equilibrium', id);
  }
  assert.equal(mapMissionToSkillId('f1_equilibrium'), 'skill_statics_equilibrium');
});

const BASE_TIME = new Date('2026-12-24T10:00:00.000Z');
const addHours = (d: Date, h: number) => new Date(d.getTime() + h * 3_600_000);

test('Quick Practice unified deck includes university drills, English vocab, and all 1,560 archive cards with unique IDs', () => {
  const ids = new Set(PRACTICE_DECK.map((c) => c.id));
  assert.equal(ids.size, PRACTICE_DECK.length, 'All card IDs must be unique');

  const universityCards = PRACTICE_DECK.filter((c) => c.source === 'university');
  const archiveCards = PRACTICE_DECK.filter((c) => c.source === 'archive');

  assert.equal(archiveCards.length, 1560);
  assert.ok(universityCards.length >= 25);

  for (const card of PRACTICE_DECK) {
    assert.ok(card.promptFa.trim().length > 0, card.id);
    assert.ok(card.tipFa.trim().length > 0, card.id);
    assert.ok(card.solutionFa.trim().length > 0, card.id);
    assert.ok(card.lessonUrl.startsWith('/'), `Expected clean route URL for ${card.id}: ${card.lessonUrl}`);
    if (card.kind === 'mcq') {
      assert.ok(card.optionsFa && card.optionsFa.length >= 3, card.id);
      assert.ok(
        card.correctIndex !== undefined && card.correctIndex >= 0 && card.correctIndex < card.optionsFa.length,
        card.id
      );
    } else {
      assert.ok(typeof card.numericAnswer === 'number' && Number.isFinite(card.numericAnswer), card.id);
    }
  }
});

test('Default source filter welcomes non-exam students with university drills first', () => {
  assert.equal(defaultSourceForGoal('engineer'), 'university');
  assert.equal(defaultSourceForGoal('graduate'), 'university');
  assert.equal(defaultSourceForGoal('exam'), 'all');
});

test('Spaced repetition schedules 1 -> 3 -> 7 -> 21 days, detects slow answers, and prioritizes mistakes', () => {
  const [cardA, cardB, cardC] = filterPracticeDeck('university', 'all');
  assert.ok(cardA && cardB && cardC);

  let state = initialPracticeState('university');

  // cardA: 4 fast correct answers climb 1 -> 3 -> 7 -> 21 days
  let now = BASE_TIME;
  for (let i = 0; i < REVIEW_INTERVAL_DAYS.length; i += 1) {
    state = recordPracticeResult(state, cardA, {
      result: 'correct',
      elapsedSeconds: 15,
      now,
    });
    const rec = state.records[cardA.id];
    const diffDays = Math.round((Date.parse(rec.nextDueAt) - now.getTime()) / 86_400_000);
    assert.equal(diffDays, REVIEW_INTERVAL_DAYS[i]);
    if (i >= 1) assert.equal(rec.mastered, true);
    now = addHours(now, diffDays * 24 + 1);
  }

  // cardB: wrong answer goes immediately into mistake box with reason tag
  state = recordPracticeResult(state, cardB, { result: 'wrong', elapsedSeconds: 30, now: BASE_TIME });
  state = tagMistakeReason(state, cardB.id, 'trap');
  assert.equal(state.records[cardB.id].reason, 'trap');
  assert.equal(state.records[cardB.id].mastered, false);

  // cardC: correct but slow stays scheduled for tomorrow (not mastered)
  state = recordPracticeResult(state, cardC, {
    result: 'correct',
    elapsedSeconds: cardC.slowThresholdSec + 45,
    now: BASE_TIME,
  });
  assert.equal(state.records[cardC.id].slow, true);
  assert.equal(state.records[cardC.id].mastered, false);

  // Smart queue must serve cardB (mistake) first!
  const smartQueue = buildPracticeQueue(state, {
    source: 'university',
    subjectId: 'all',
    mode: 'smart',
    limit: 5,
    now: BASE_TIME,
  });
  assert.equal(smartQueue[0]?.id, cardB.id);

  // Mistake box returns cardB and slow cardC
  const reviewQueue = buildPracticeQueue(state, {
    source: 'university',
    subjectId: 'all',
    mode: 'mistakes',
    limit: 5,
    now: BASE_TIME,
  });
  assert.deepEqual(
    reviewQueue.map((c) => c.id),
    [cardB.id, cardC.id]
  );

  // Explicit "I know it" marks cardB mastered and pushes due date out 21 days
  state = markCardMastered(state, cardB, BASE_TIME);
  assert.equal(state.records[cardB.id].mastered, true);
  const overview = computePracticeOverview(state, 'university', BASE_TIME);
  assert.equal(overview.mistakes, 0);
  assert.equal(overview.slow, 1);
  assert.equal(overview.mastered, 2);

  // State round-trips through Zod validator cleanly
  assert.deepEqual(validatePracticeState(JSON.parse(JSON.stringify(state))), state);
  assert.equal(validatePracticeState({ version: 2 }), null);
});

test('checkNumericPracticeAnswer normalizes Persian/Arabic digits, decimal separators, and rounding tolerance', () => {
  assert.equal(checkNumericPracticeAnswer('۶', 6), true);
  assert.equal(checkNumericPracticeAnswer('۲۴٫۰۵', 24), true);
  assert.equal(checkNumericPracticeAnswer('100', 100), true);
  assert.equal(checkNumericPracticeAnswer('99.5', 100), true);
  assert.equal(checkNumericPracticeAnswer('92', 100), false);
  assert.equal(checkNumericPracticeAnswer('abc', 10), false);
});
