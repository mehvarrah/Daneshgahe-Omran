import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTopicPracticeQueue,
  computePatternRadar,
  pickNextPriorityTopic,
} from './practice_radar';
import {
  PRACTICE_CARD_MAP,
  PRACTICE_DECK,
  initialPracticeState,
  markCardMastered,
  recordPracticeResult,
} from './practice_studio';

const BASE_TIME = new Date('2026-12-25T10:00:00.000Z');

test('Pattern Radar splits English cleanly into Vocabulary, Cloze Test, and Reading Comprehension', () => {
  const state = initialPracticeState('archive');
  const result = computePatternRadar(state, {
    source: 'archive',
    subjectId: 'english',
    now: BASE_TIME,
  });

  const keys = result.rows.map((r) => r.key).sort();
  assert.deepEqual(keys, ['en_cloze', 'en_reading', 'en_vocab']);
  assert.equal(result.summary.totalCards, 340);
  for (const row of result.rows) {
    assert.ok(row.yearCount === 12, `${row.key} should appear across all 12 years`);
    assert.equal(row.priorityTier, 'high');
  }
});

test('Pattern Radar computes real Pareto coverage and year counts across the entire practice deck', () => {
  const state = initialPracticeState('all');
  const result = computePatternRadar(state, {
    source: 'all',
    subjectId: 'all',
    sortBy: 'frequency',
    now: BASE_TIME,
  });

  assert.equal(result.summary.totalCards, PRACTICE_DECK.length);
  assert.ok(result.summary.highPriorityCount > 0);
  assert.ok(result.summary.highPriorityShare > 50);
  assert.equal(
    result.rows.reduce((sum, r) => sum + r.total, 0),
    PRACTICE_DECK.length,
    'Every card must belong to exactly one radar topic bucket'
  );

  // Frequency sort orders highest yearCount first
  for (let i = 1; i < result.rows.length; i += 1) {
    assert.ok(
      result.rows[i - 1].yearCount >= result.rows[i].yearCount,
      'Rows must be sorted descending by yearCount'
    );
  }
});

test('Pattern Radar tracks live mastery, weakest sorting, and builds topic-scoped queues', () => {
  let state = initialPracticeState('archive');
  const initial = computePatternRadar(state, {
    source: 'archive',
    subjectId: 'solids',
    sortBy: 'frequency',
    now: BASE_TIME,
  });
  assert.ok(initial.rows.length >= 2);
  const targetTopic = initial.rows[0];
  const firstCard = PRACTICE_CARD_MAP[targetTopic.cardIds[0]];
  const secondCard = PRACTICE_CARD_MAP[targetTopic.cardIds[1]];
  assert.ok(firstCard && secondCard);

  // Mark one wrong and one mastered inside the chosen topic
  state = recordPracticeResult(state, firstCard, {
    result: 'wrong',
    elapsedSeconds: 45,
    now: BASE_TIME,
  });
  state = markCardMastered(state, secondCard, BASE_TIME);

  const weakest = computePatternRadar(state, {
    source: 'archive',
    subjectId: 'solids',
    sortBy: 'weakest',
    now: BASE_TIME,
  });
  assert.equal(weakest.rows[0].key, targetTopic.key);
  assert.equal(weakest.rows[0].mistakes, 1);
  assert.equal(weakest.rows[0].mastered, 1);

  const nextPick = pickNextPriorityTopic(weakest.rows);
  assert.equal(nextPick?.key, targetTopic.key);

  const queue = buildTopicPracticeQueue(state, weakest.rows[0], {
    limit: 5,
    now: BASE_TIME,
  });
  assert.equal(queue[0]?.id, firstCard.id, 'Missed card must come first in topic queue');
  assert.ok(queue.every((c) => targetTopic.cardIds.includes(c.id)));
});
