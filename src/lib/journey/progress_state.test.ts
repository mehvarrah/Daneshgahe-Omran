import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProgress, recordAnswer, validateJourney } from './progress_state';
import { toggleBookmark } from './study_records';

const date = new Date(2026, 11, 31, 16, 0);

function journeyWithRecords() {
  let p = initialProgress('graduate', 4, 'water');
  p = recordAnswer(p, { id: 'volume', slot: 0 }, true, 'lesson', date);
  p = recordAnswer(p, { id: 'moment', slot: 0 }, false, 'lesson', date);
  return p;
}

test('unknown or legacy record keys never null the whole journey progress', () => {
  const journey = journeyWithRecords();
  const salvaged = validateJourney({
    ...journey,
    startAt: 'removed_mission',
    specialty: 'removed_specialty',
    best: { exam: 3, removed_goal: 5, engineer: 99 },
    placed: ['volume', 'removed_mission', 'f1_vectors', 'volume'],
    records: {
      ...journey.records,
      'removed_mission.0': journey.records['volume.0'],
      'volume.99': journey.records['volume.0'],
      'moment.1': { passed: true },
      'stress.0': {
        ...journey.records['volume.0'],
        card: { ...journey.records['volume.0'].card, due: 'not-a-date' },
      },
    },
  });
  assert.ok(salvaged);
  // Valid records, XP and placements survive untouched.
  assert.deepEqual(salvaged.records, journey.records);
  assert.equal(salvaged.xp, journey.xp);
  assert.deepEqual(salvaged.placed, ['volume']);
  // Unknown keys/fields are dropped, not fatal.
  assert.equal(salvaged.startAt, undefined);
  assert.equal(salvaged.specialty, 'structures');
  assert.deepEqual(salvaged.best, { exam: 3 });
});

test('one stale study entry does not discard the rest of the study records', () => {
  const journey = journeyWithRecords();
  const bookmark = toggleBookmark([], { id: 'volume', slot: 0 }, 1000)[0];
  const focus = {
    id: 'focus-1', kind: 'work', minutes: 25, round: 1, pomodoro: true,
    spans: [[1000, 2000]],
  };
  const attempt = {
    id: 'attempt-1', year: 1405, scopeSubjectId: 'all',
    completedAt: '2026-01-02', elapsedSeconds: 600, total: 10,
    correct: 7, wrong: 2, blank: 1, overallPercent: 66.6,
    subjectPercents: { math: 70 },
  };
  const evidence = {
    id: 'ev-1', skillId: 'volume', missionId: 'volume', itemKey: 'volume.0',
    ok: true, hintUsed: false, elapsedMs: 5000, suspectedGuess: false,
    isFreshItem: true, source: 'mission', answeredAt: '2026-01-02T10:00:00.000Z',
  };
  const mistake = {
    id: 'mk-1', skillId: 'volume', missionId: 'volume', slot: 0,
    prompt: 'prompt', category: 'conceptual', studentClassified: false,
    remedialMissionId: 'volume', lessonUrl: '/journey', resolved: false,
    createdAt: '2026-01-02T10:00:00.000Z',
  };
  const salvaged = validateJourney({
    ...journey,
    study: {
      bookmarks: [bookmark, { id: 'removed_mission', slot: 0, saved: true, updatedAt: 2 }, 'junk'],
      focus: [focus, { ...focus, id: 'focus-2', spans: [] }],
      history: [attempt, { id: 'attempt-2', year: 1200 }],
      notebook: {
        version: 1,
        evidence: [evidence, { id: 'ev-2' }],
        mistakes: [mistake, { id: 'mk-2', category: 'removed_category' }],
        lastPlacementAt: 'not-a-date',
      },
    },
  });
  assert.ok(salvaged);
  assert.deepEqual(salvaged.records, journey.records);
  assert.deepEqual(salvaged.study?.bookmarks, [bookmark]);
  assert.deepEqual(salvaged.study?.focus, [focus]);
  assert.deepEqual(salvaged.study?.history, [attempt]);
  assert.deepEqual(salvaged.study?.notebook?.evidence, [evidence]);
  assert.deepEqual(salvaged.study?.notebook?.mistakes, [mistake]);
  assert.equal(salvaged.study?.notebook?.lastPlacementAt, undefined);
});

test('core journey fields stay strict and valid progress round-trips', () => {
  const journey = journeyWithRecords();
  assert.deepEqual(validateJourney(journey), journey);
  assert.equal(validateJourney(null), null);
  assert.equal(validateJourney('journey'), null);
  assert.equal(validateJourney({ ...journey, goal: 'x' }), null);
  assert.equal(validateJourney({ ...journey, target: 3 }), null);
  assert.equal(validateJourney({ ...journey, xp: -1 }), null);
  assert.equal(validateJourney({ ...journey, examDate: '2027-02-31' }), null);
});
