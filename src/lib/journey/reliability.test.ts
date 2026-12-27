import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';
import { PLACEMENT_SKILL_DOMAINS } from '../../data/journey/journey_mastery_catalog';
import { loadMission } from './missions';
import { initialProgress, recordAnswer, validateJourney } from './progress';
import { JourneyAttemptEventSchema, applyAttemptEvents, mergeJourneyProgress } from './sync_merge';
import { appendMistakeEntry, emptyMasteryStore, resolveMistakesForMission } from './mastery_engine';
import { mergeStudy } from './study_records';
import { repairItems } from './mistake_repair';
import { gradeFinishedExam, restoreExam, secondsLeft, startExam, updateExam } from './timed_exam';

const now = Date.parse('2026-01-02T10:00:00Z');
const ids = PLACEMENT_SKILL_DOMAINS.map(d => d.missionId);
const initial = initialProgress('exam', 4);
const exam = ARSHAD_1264_EXAMS.find(e => e.year === 1405)!;

test('all adaptive credits survive validation, old workshop credits and two-device merge', () => {
  assert.deepEqual(ids, ['f1_equilibrium', 'stress', 'bending', 'pressure']);
  let current = initial;
  for (const id of ids) {
    current = recordAnswer(current, { id, slot: 1 }, true, 'placement', new Date(now));
    assert.deepEqual(validateJourney(current), current);
  }
  const old = { ...initial, placed: ['volume', 'moment', 'stress'] };
  const joined = mergeJourneyProgress(validateJourney(old), current);
  assert.deepEqual(validateJourney(joined)?.placed, ['volume', 'moment', 'stress', 'f1_equilibrium', 'bending', 'pressure']);
  // Unknown placement ids are dropped instead of nulling all progress.
  assert.deepEqual(validateJourney({ ...old, placed: ['bad_id'] })?.placed, []);
  assert.deepEqual(validateJourney({ ...old, placed: ['f1_vectors'] })?.placed, []);
});

test('retry IDs and premature reviews cannot award XP or extra FSRS repetitions', () => {
  const event = JourneyAttemptEventSchema.parse({
    itemId: 'stress', slot: 1, mode: 'placement', ok: true, attemptId: 'fixture', answeredAt: new Date(now).toISOString(),
  });
  const result = applyAttemptEvents(initial, [event, event, { ...event, attemptId: 'retry' }]);
  assert.equal(result.xp, 10);
  assert.equal(result.records['stress.1'].card.reps, 1);
  assert.ok(!JourneyAttemptEventSchema.safeParse({ ...event, slot: 2 }).success);
  assert.ok(!JourneyAttemptEventSchema.safeParse({ ...event, itemId: 'f1_vectors' }).success);
});

test('mistake repair reopens Q3 and Q5 by ID or original slot and skips stale entries', async () => {
  const id = 'k1405_english';
  const mission = await loadMission(id, true);
  const mistake = appendMistakeEntry(emptyMasteryStore(), {
    skillId: 'english', missionId: id, slot: 2, prompt: mission.questions[2].prompt,
    category: 'unknown', studentClassified: false, remedialMissionId: id,
    lessonUrl: mission.lessonUrl, createdAt: new Date(now).toISOString(),
  }).entry;
  const entries = [
    mistake, mistake, { ...mistake, slot: 4, questionId: 'q_1405_5' },
    { ...mistake, slot: 1, questionId: 'q_1405_5' },
    { ...mistake, questionId: 'q_1405_100' }, { ...mistake, slot: 200 },
    { ...mistake, slot: 0, resolved: true },
  ];
  const items = repairItems(entries);
  assert.deepEqual(items, [{ id, slot: 2 }, { id, slot: 4 }]);
  assert.deepEqual(items.map(i => mission.questions[i.slot].questionId), ['q_1405_3', 'q_1405_5']);
  assert.deepEqual(items.map(i => mission.questions[i.slot].questionNumber), [3, 5]);
  const notebook = { ...emptyMasteryStore(), mistakes: [mistake, { ...mistake, id: 'five', slot: 4 }] };
  const fixed = resolveMistakesForMission(notebook, id, 2);
  assert.deepEqual(repairItems(mergeStudy({ notebook: fixed }, { notebook })!.notebook!.mistakes), [{ id, slot: 4 }]);
});

test('zero locks answers even before a timer callback, grading is terminal and 3:1 counts blanks', () => {
  const first = updateExam(startExam(exam, 'english', now), { type: 'select', key: 'q_1405_1', choice: 1 }, now);
  const done = updateExam(first, { type: 'select', key: 'q_1405_1', choice: 4 }, first.deadline);
  assert.equal(done.answers.q_1405_1, 1);
  assert.equal(secondsLeft(done, done.deadline + 1), 0);
  for (const type of ['toggle', 'submit', 'tick'] as const) {
    assert.equal(updateExam(done, { type }, first.deadline + 10), done);
  }
  const { record } = gradeFinishedExam(done)!;
  assert.equal(record.elapsedSeconds, 3000);
  assert.deepEqual([record.wrong, record.blank, record.overallPercent], [1, 24, -1.33]);
  assert.equal(mergeStudy({ history: [record] }, { history: [record] })!.history!.length, 1);
});

test('refresh, pause, sleep and retake preserve the correct timing and attempt identity', () => {
  const first = startExam(exam, 'all', now, 3);
  const paused = updateExam(first, { type: 'toggle' }, now + 2500);
  assert.equal(updateExam(paused, { type: 'select', key: '1', choice: 3 }, now + 3500), paused);
  const resumed = updateExam(restoreExam(JSON.parse(JSON.stringify(paused)))!, { type: 'toggle' }, now + 7500);
  assert.equal(resumed.deadline, first.deadline + 5000);
  assert.equal(resumed.page, 3);
  const done = updateExam(resumed, { type: 'tick' }, first.deadline + 86400000);
  assert.equal(done.finishedAt, resumed.deadline);
  assert.equal(gradeFinishedExam(done)?.record.id, first.id);
  assert.equal(gradeFinishedExam(resumed), null);
  assert.notEqual(startExam(exam, 'all', now).id, first.id);
  assert.equal(restoreExam({ ...first, answers: { '1': 9 } }), null);
});

test('late offline answers cannot rewind a newer card or the active study day', () => {
  const item = { id: 'volume', slot: 1 };
  const answered = recordAnswer(initial, item, true, 'lesson', new Date(now));
  const older = new Date(now - 86400000);
  assert.deepEqual(recordAnswer(answered, item, false, 'lesson', older), answered);
  const added = recordAnswer(answered, { id: 'moment', slot: 0 }, true, 'lesson', older);
  assert.equal(added.xp, 20);
  assert.equal(added.day, answered.day);
  assert.equal(added.daily, 1);
});

test('a timed sprint ending without another answer persists its best score', () => {
  const prefs = { goal: initial.goal, specialty: initial.specialty, target: initial.target, best: { exam: 3 } };
  const p = applyAttemptEvents(initial, [], prefs);
  assert.equal(p.best.exam, 3);
  assert.equal(applyAttemptEvents(p, [], { ...prefs, best: { exam: 1 } }).best.exam, 3);
});

test('session restore keeps the exact slot, draft, feedback and hints with the original account', async () => {
  const { readSession, sessionKey, readPlacement, placementKey } = await import('./session_draft');
  const storage = new Map<string, string>();
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true, value: { localStorage: { getItem: (k: string) => storage.get(k) ?? null } },
  });
  try {
    const run = { mode: 'review', items: [2, 4].map(slot => ({ id: 'k1405_english', slot })) };
    const session = {
      run, initialXp: 10, index: 1, intro: false, deadline: 0, hintUsed: true, socraticStage: 2,
      results: { 0: { value: 1, correct: false, gain: 0 } },
      pending: { index: 1, text: '', choice: 3 },
    };
    storage.set(sessionKey('student'), JSON.stringify(session));
    assert.deepEqual(readSession('student'), session);
    assert.equal(readSession('other'), null);
    assert.equal(readSession(null), null);
    const guided = {
      ...session, hintStages: { 0: 1, 1: 3 },
      run: { ...run, bankPosition: { year: 1405, subject: 'english', page: 3 } },
    };
    storage.set(sessionKey('student'), JSON.stringify(guided));
    assert.deepEqual(readSession('student'), guided);
    guided.run.bankPosition.page = 0;
    storage.set(sessionKey('student'), JSON.stringify(guided));
    assert.equal(readSession('student'), null);
    const placement = { answers: [], selectedOption: 2, hintRevealed: true, feedback: null };
    storage.set(placementKey('student'), JSON.stringify(placement));
    assert.deepEqual(readPlacement('student'), placement);
    assert.equal(readPlacement('other'), null);
    run.items[1].slot = 99;
    storage.set(sessionKey('student'), JSON.stringify(session));
    assert.equal(readSession('student'), null);
  } finally {
    if (original) Object.defineProperty(globalThis, 'window', original);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
