import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpeedRoundCards,
  countSpeedRoundPool,
  defaultNegativeMarkingForGoal,
  evaluateSpeedRound,
  getBestSpeedScore,
  validateSpeedRoundHistory,
} from './speed_round';
import { initialPracticeState, recordPracticeResult } from './practice_studio';

test('defaultNegativeMarkingForGoal enables 3:1 only for exam goal by default', () => {
  assert.equal(defaultNegativeMarkingForGoal('exam'), true);
  assert.equal(defaultNegativeMarkingForGoal('engineer'), false);
  assert.equal(defaultNegativeMarkingForGoal('graduate'), false);
});

test('Speed Round pool includes only unique MCQ cards and respects mistakesOnly', () => {
  let state = initialPracticeState('all');
  const totalMcq = countSpeedRoundPool(state, { source: 'all', subjectId: 'all' });
  assert.equal(totalMcq, 1569); // 1560 archive + 9 university English vocab MCQs

  const cards = buildSpeedRoundCards(state, {
    source: 'all',
    subjectId: 'all',
    count: 10,
    seed: 42,
  });
  assert.equal(cards.length, 10);
  assert.equal(new Set(cards.map((c) => c.id)).size, 10);
  assert.ok(cards.every((c) => c.kind === 'mcq' && c.correctIndex !== undefined));

  // Mark 2 cards wrong, then verify mistakesOnly returns exactly those 2
  state = recordPracticeResult(state, cards[0], { result: 'wrong', elapsedSeconds: 30 });
  state = recordPracticeResult(state, cards[1], { result: 'wrong', elapsedSeconds: 25 });
  const mistakeCards = buildSpeedRoundCards(state, {
    source: 'all',
    subjectId: 'all',
    count: 5,
    mistakesOnly: true,
    seed: 7,
  });
  assert.equal(mistakeCards.length, 2);
});

test('evaluateSpeedRound calculates exact 3:1 score, negative penalty, and counterfactual risky-guess gain', () => {
  const state = initialPracticeState('archive');
  const cards = buildSpeedRoundCards(state, {
    source: 'archive',
    subjectId: 'solids',
    count: 5,
    seed: 12,
  });
  assert.equal(cards.length, 5);

  // 3 correct, 2 wrong (both wrong flagged as risky), 0 blank
  const wrongChoice = (idx: number) => ((cards[idx].correctIndex ?? 0) + 1) % 4;
  const answers: Record<string, number> = {
    [cards[0].id]: cards[0].correctIndex!,
    [cards[1].id]: cards[1].correctIndex!,
    [cards[2].id]: cards[2].correctIndex!,
    [cards[3].id]: wrongChoice(3),
    [cards[4].id]: wrongChoice(4),
  };
  const riskyFlags: Record<string, boolean> = {
    [cards[3].id]: true,
    [cards[4].id]: true,
  };
  const times: Record<string, number> = {
    [cards[0].id]: 40,
    [cards[1].id]: 50,
    [cards[2].id]: 60,
    [cards[3].id]: 70,
    [cards[4].id]: 80,
  };

  const report = evaluateSpeedRound(cards, answers, riskyFlags, times, {
    negativeMarkingUsed: true,
    totalElapsedSeconds: 300,
  });

  // Raw: 3/5 = 60%
  // Sanjesh 3:1: (9 - 2) / 15 * 100 = 46.67%
  // If both flagged wrong were left blank: 9 / 15 * 100 = 60% (+13.33 pts!)
  assert.equal(report.correct, 3);
  assert.equal(report.wrong, 2);
  assert.equal(report.blank, 0);
  assert.equal(report.rawPercent, 60);
  assert.equal(report.sanjeshPercent, 46.67);
  assert.equal(report.riskyWrongCount, 2);
  assert.equal(report.ifRiskySkippedPercent, 60);
  assert.equal(report.riskySkipDelta, 13.33);
  assert.equal(report.avgSecondsPerAnswered, 60);
});

test('Speed Round history validation and best-score helper work reliably', () => {
  const valid = validateSpeedRoundHistory([
    {
      id: 'sr_1',
      completedAt: '2026-12-25T10:00:00.000Z',
      presetId: 'flash_5',
      subjectId: 'solids',
      source: 'archive',
      total: 5,
      correct: 4,
      wrong: 1,
      blank: 0,
      rawPercent: 80,
      sanjeshPercent: 73.33,
      negativeMarkingUsed: true,
      elapsedSeconds: 210,
    },
    {
      id: 'sr_2',
      completedAt: '2026-12-25T10:15:00.000Z',
      presetId: 'standard_10',
      subjectId: 'all',
      source: 'all',
      total: 10,
      correct: 9,
      wrong: 1,
      blank: 0,
      rawPercent: 90,
      sanjeshPercent: 86.67,
      negativeMarkingUsed: true,
      elapsedSeconds: 540,
    },
  ]);

  assert.equal(valid.length, 2);
  assert.equal(getBestSpeedScore(valid, true), 86.67);
  assert.equal(getBestSpeedScore(valid, false), null);
  assert.deepEqual(validateSpeedRoundHistory([{ bad: true }]), []);
});
