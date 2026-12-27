import test from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyProgress, loadProgress, saveProgress, clearProgress } from './storage';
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
