import assert from 'node:assert/strict';
import test from 'node:test';
import { createEmptyProgress, sanitizeProgress } from './storage';

test('sanitizeProgress survives corrupt storage shapes', () => {
  assert.deepEqual(sanitizeProgress(null), createEmptyProgress());
  assert.deepEqual(sanitizeProgress('junk'), createEmptyProgress());
  assert.deepEqual(sanitizeProgress([1, 2, 3]), createEmptyProgress());
  const cleaned = sanitizeProgress({
    attempts: 'not-an-array',
    bookmarkedIds: [1, 'ok', null],
    targetExamDate: 'not-a-date',
    dailyStudyMinutes: 999,
    masteredShortcutIds: 'nope',
    formulaProgress: [],
  });
  assert.deepEqual(cleaned.attempts, []);
  assert.deepEqual(cleaned.bookmarkedIds, ['ok']);
  assert.equal(cleaned.targetExamDate, '');
  assert.equal(cleaned.dailyStudyMinutes, 30);
  assert.deepEqual(cleaned.masteredShortcutIds, []);
  assert.deepEqual(cleaned.formulaProgress, {});
});

test('sanitizeProgress keeps valid entries and drops malformed ones', () => {
  const cleaned = sanitizeProgress({
    attempts: [
      {
        questionId: 'q1', subject: 'math', subtopicId: 's1', selectedOption: 2,
        isCorrect: true, timeSpentSeconds: 42, timestamp: 123, mode: 'sprint',
      },
      { questionId: 'q2', subject: 'nope', subtopicId: 's1', selectedOption: 9,
        isCorrect: 'yes', timeSpentSeconds: 'x', timestamp: null, mode: 'sprint' },
      null,
      'junk',
    ],
    bookmarkedIds: ['a'],
    targetExamDate: '2027-04-29',
    dailyStudyMinutes: 60,
    masteredShortcutIds: ['m1'],
    formulaProgress: {
      good: { box: 3, nextReviewAt: 10, lastReviewedAt: 5, reviewCount: 2, lapseCount: 0 },
      badBox: { box: 99, nextReviewAt: 10, lastReviewedAt: 5, reviewCount: 2, lapseCount: 0 },
      badShape: 'nope',
    },
  });
  assert.equal(cleaned.attempts.length, 1);
  assert.equal(cleaned.attempts[0].questionId, 'q1');
  assert.deepEqual(Object.keys(cleaned.formulaProgress ?? {}), ['good']);
  assert.equal(cleaned.dailyStudyMinutes, 60);
});

import { arcadeXpSource, loadProgress, saveProgress, clearProgress } from './storage';
import { clearQuizDraft, loadQuizDraft, saveQuizDraft } from './quiz_session';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

test('reverse-engineering progress and quiz drafts stay strictly isolated by owner', () => {
  const g = globalThis as unknown as {
    localStorage?: Storage;
    window?: { localStorage?: Storage };
  };
  const prevStorage = g.localStorage;
  const prevWindow = g.window;
  const mem = createMemoryStorage();
  g.localStorage = mem;
  g.window = { localStorage: mem };
  try {
    assert.equal(loadProgress('guest').targetExamDate, '');
    const guest = createEmptyProgress();
    guest.targetExamDate = '2027-05-02';
    guest.bookmarkedIds = ['math-q1'];
    guest.dailyStudyMinutes = 15;
    saveProgress(guest, 'guest');

    const userA = createEmptyProgress();
    userA.bookmarkedIds = ['geo-q1', 'geo-q2'];
    userA.dailyStudyMinutes = 60;
    saveProgress(userA, 'user-a');
    const source = arcadeXpSource('user-a');
    assert.ok(source);
    assert.equal(arcadeXpSource('user-a'), source);
    assert.notEqual(arcadeXpSource('user-b'), source);

    assert.deepEqual(loadProgress('guest').bookmarkedIds, ['math-q1']);
    assert.equal(loadProgress('guest').dailyStudyMinutes, 15);
    assert.equal(loadProgress('guest').targetExamDate, '2027-05-02');
    assert.equal(loadProgress('user-a').targetExamDate, '');
    assert.deepEqual(loadProgress('user-a').bookmarkedIds, ['geo-q1', 'geo-q2']);
    assert.equal(loadProgress('user-a').dailyStudyMinutes, 60);

    saveQuizDraft(
      {
        version: 1,
        mode: 'simulator',
        subject: 'math',
        subtopicId: 'all',
        year: 'all',
        questionIds: ['math-q1', 'math-q6'],
        currentIndex: 1,
        answers: {},
        deadlineMs: 1_700_000_240_000,
        startedAtMs: 1_700_000_000_000,
        questionStartedAtMs: 1_700_000_030_000,
        committed: false,
      },
      'user-a'
    );

    assert.equal(loadQuizDraft('guest'), null);
    assert.equal(loadQuizDraft('user-a')?.currentIndex, 1);

    clearProgress('guest');
    assert.equal(loadProgress('guest').targetExamDate, '');
    assert.deepEqual(loadProgress('guest').bookmarkedIds, []);
    assert.deepEqual(loadProgress('user-a').bookmarkedIds, ['geo-q1', 'geo-q2']);

    clearQuizDraft('user-a');
    assert.equal(loadQuizDraft('user-a'), null);
  } finally {
    g.localStorage = prevStorage;
    if (prevWindow === undefined) {
      delete g.window;
    } else {
      g.window = prevWindow;
    }
  }
});
