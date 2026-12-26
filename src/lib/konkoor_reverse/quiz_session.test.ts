import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { TOPIC_PATTERNS } from '../../data/konkoor_reverse/patterns';
import { KONKOOR_SHORTCUTS } from '../../data/konkoor_reverse/shortcuts';
import { selectQuizSession } from './adaptive_engine';
import { createEmptyProgress } from './storage';
import { calculateKonkoorPercent } from './scoring';
import {
  buildSimulatorAttempts,
  computeRemainingSeconds,
  isSimulatorExpired,
  type SessionAnswer,
} from './quiz_session';

test('wall-clock simulator timer handles suspend/sleep and locks at expiry', () => {
  const start = 1_700_000_000_000;
  const deadline = start + 120_000; // 2 minutes

  assert.equal(computeRemainingSeconds(deadline, start), 120);
  assert.equal(isSimulatorExpired('simulator', deadline, start + 60_000), false);
  assert.equal(computeRemainingSeconds(deadline, start + 60_000), 60);

  // Device slept 5 minutes -> deadline passed
  assert.equal(computeRemainingSeconds(deadline, start + 300_000), 0);
  assert.equal(isSimulatorExpired('simulator', deadline, start + 300_000), true);
  // Practice mode never expires on deadline
  assert.equal(isSimulatorExpired('adaptive', deadline, start + 300_000), false);
});

test('buildSimulatorAttempts commits each question once with correct, wrong, and skipped states', () => {
  const qs = QUESTION_BANK.slice(0, 3);
  const wrongOpt = (qs[1].correctOption === 1 ? 2 : 1) as 1 | 2 | 3 | 4;

  const answers: Record<string, SessionAnswer> = {
    [qs[0].id]: {
      questionId: qs[0].id,
      selectedOption: qs[0].correctOption,
      isCorrect: true,
      timeSpentSeconds: 32,
    },
    [qs[1].id]: {
      questionId: qs[1].id,
      selectedOption: wrongOpt,
      isCorrect: false,
      timeSpentSeconds: 48,
    },
    // qs[2] intentionally unanswered -> must be recorded as skipped once
  };

  const attempts = buildSimulatorAttempts(qs, answers, 1_700_000_100_000);
  assert.equal(attempts.length, 3);
  assert.equal(attempts[0].isCorrect, true);
  assert.equal(attempts[0].selectedOption, qs[0].correctOption);
  assert.equal(attempts[1].isCorrect, false);
  assert.equal(attempts[1].selectedOption, wrongOpt);
  assert.equal(attempts[2].isCorrect, false);
  assert.equal(attempts[2].selectedOption, null);

  // Verify negative marking: 1 correct, 1 wrong, 1 skipped out of 3 -> (3*1 - 1)/(3*3)*100 = 22.22%
  const correct = attempts.filter((a) => a.isCorrect).length;
  const wrong = attempts.filter((a) => a.selectedOption !== null && !a.isCorrect).length;
  assert.equal(calculateKonkoorPercent(correct, wrong, attempts.length), 22.22);
});

test('every topic pattern and subject shortcut resolves to a non-empty quiz session', () => {
  const empty = createEmptyProgress();

  for (const p of TOPIC_PATTERNS) {
    const picked = selectQuizSession(QUESTION_BANK, empty, {
      mode: 'custom',
      subject: p.subject,
      subtopicId: p.id,
      limit: 15,
    });
    assert.ok(picked.length > 0, `Expected quiz questions for pattern ${p.id}`);
  }

  for (const s of KONKOOR_SHORTCUTS) {
    if (!s.subtopicId || s.category === 'general') continue;
    const picked = selectQuizSession(QUESTION_BANK, empty, {
      mode: 'custom',
      subject: s.category,
      subtopicId: s.subtopicId,
      limit: 15,
    });
    assert.ok(picked.length > 0, `Expected quiz questions for shortcut ${s.id} (${s.subtopicId})`);
  }

  // Also test fallback when an unknown subtopicId is requested for a valid subject
  const fallback = selectQuizSession(QUESTION_BANK, empty, {
    mode: 'custom',
    subject: 'math',
    subtopicId: 'non-existent-subtopic',
    limit: 5,
  });
  assert.ok(fallback.length > 0);
  assert.ok(fallback.every((q) => q.subject === 'math'));
});
