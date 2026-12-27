import test from 'node:test';
import assert from 'node:assert/strict';
import {
  elapsedFocus, focusDeadline, focusDraftSchema, focusRecordSchema, initialFocus, lengthMinutes,
  mergeFocus, nextFocus, parseFocusMinutes, startFocus, stepFocus,
} from './focus';
import { initialProgress, validateJourney } from './progress';
import { mergeStudy } from './study_records';
import { recentStudy } from './today';
import { startExam, secondsLeft, updateExam } from './timed_exam';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';

const now = +new Date(2026, 8, 24, 11);
const settings = { ...initialFocus, workMinutes: 5 };

test('pausing, reloading and resuming exclude idle gaps and cap sleep at the deadline', () => {
  const started = startFocus(settings, 'work', now);
  const pause = stepFocus(started, 'pause', now + 25000);
  assert.equal(elapsedFocus(pause, now + 720000), 25000);
  const restored = focusDraftSchema.parse(JSON.parse(JSON.stringify(pause)));
  const running = stepFocus(restored, 'resume', now + 825000);
  assert.equal(focusDeadline(running), now + 1100000);
  const done = stepFocus(running, 'pause', now + 8000000);
  assert.equal(done.state, 'done');
  assert.equal(elapsedFocus(done, now + 8000000), 300000);
  assert.deepEqual(done.spans, [[now, now + 25000], [now + 825000, now + 1100000]]);
  assert.equal(stepFocus(done, 'resume', now), done);
  assert.equal(stepFocus(done, 'tick', now), done);
});

test('early finish preserves actual time without awarding an extra Pomodoro cycle', () => {
  const paused = stepFocus(startFocus(settings, '1', now), 'pause', now + 11300);
  const done = stepFocus(paused, 'finish', now + 86400000);
  assert.equal(elapsedFocus(done, now), 11300);
  assert.deepEqual(nextFocus(done), settings);
  const record = focusRecordSchema.parse(done);
  assert.equal(mergeFocus([record], [record]).length, 1);
  assert.equal(focusRecordSchema.safeParse({ ...record, spans: [[2, 4], [3, 5]] }).success, false);
  assert.equal(focusDraftSchema.safeParse({ ...paused, spans: [[now, now + 999999]] }).success, false);
});

test('four explicit work rounds have 5/5/5/15 minute breaks, countdown is independent of the exam', () => {
  const exam = startExam(ARSHAD_1264_EXAMS[0], 'all', now);
  let setup = settings;
  for (const [i, expected] of [5, 5, 5, 15].entries()) {
    const work = startFocus(setup, 'work' + i, now);
    assert.equal(work.round, i + 1);
    const rest = nextFocus(stepFocus(work, 'tick', now + 300000));
    assert.equal(rest.kind, 'break');
    assert.equal(lengthMinutes(rest), expected);
    const pause = startFocus(rest, 'break' + i, now);
    setup = nextFocus(stepFocus(pause, 'tick', focusDeadline(pause)));
  }
  assert.deepEqual(setup, settings);
  const work = startFocus(settings, 'last', now);
  const pausedExam = updateExam(exam, { type: 'toggle' }, now);
  assert.equal(secondsLeft(pausedExam, now + 40000), secondsLeft(exam, now));
  assert.equal(elapsedFocus(work, now + 40000), 40000);
  assert.equal(stepFocus(work, 'pause', now + 20000).state, 'paused');
  assert.equal(secondsLeft(exam, now + 40000), secondsLeft(exam, now) - 40);
});

test('custom minutes accept Persian, Arabic and Latin digits within bounds', () => {
  for (const v of ['۱۵', '١٥', '15']) assert.equal(parseFocusMinutes(v), 15);
  for (const v of ['0', '۱۲a', '-2', '۱.۵', '181', '']) assert.equal(parseFocusMinutes(v), null);
  assert.equal(parseFocusMinutes('180'), 180);
});

test('focus across midnight, overlapping exam and second device, breaks excluded from study', () => {
  const p = initialProgress('exam', 4);
  const midnight = +new Date(2026, 8, 24);
  const work = focusRecordSchema.parse({ ...startFocus(settings, 'work', now),
    spans: [[midnight - 10000, midnight + 10000], [midnight + 30000, midnight + 50000]] });
  const second = { ...work, id: 'work2' };
  const rest = { ...work, id: 'break', kind: 'break' as const };
  p.study = mergeStudy({ focus: [work, rest] }, { focus: [work, second], history: [{
    id: '1', year: 1405, scopeSubjectId: 'math', completedAt: new Date(midnight + 60000).toISOString(),
    elapsedSeconds: 30, correct: 0, wrong: 1, blank: 24, overallPercent: -1.33, total: 25, subjectPercents: {},
  }] });
  assert.equal(validateJourney(p)?.study?.focus?.length, 3);
  const week = recentStudy(p, new Date(now));
  assert.equal(week[5].milliseconds, 10000);
  assert.equal(week[6].milliseconds, 40000);
  assert.equal(week[6].answers, 1);
  assert.equal(recentStudy({ ...p, study: { focus: [rest] } }, new Date(now))[6].milliseconds, 0);
});
