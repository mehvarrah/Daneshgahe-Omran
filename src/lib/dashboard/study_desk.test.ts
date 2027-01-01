import assert from 'node:assert/strict';
import test from 'node:test';
import { countFacultyLessons, focusWeek, lessonFaculty } from './study_desk';
import { initialFocus, lengthMinutes, nextFocus, startFocus, stepFocus } from '../journey/focus';

test('guest completion is unique and unknown IDs never assign a default faculty', () => {
  assert.deepEqual(countFacultyLessons(['f1_moments', 'f1_moments', 'unknown', 'f99_unknown']), [
    { facultyId: 'fac01', completedCount: 1, inProgressCount: 0 },
  ]);
  assert.equal(lessonFaculty('eng_msc_1')?.id, 'fac13');
  assert.equal(lessonFaculty('f14_test')?.id, 'fac14');
  assert.equal(lessonFaculty('bad'), undefined);
});

test('the focus week splits at local midnight, merges overlaps and ignores breaks and invalid records', () => {
  const midnight = +new Date(2026, 5, 1);
  const now = new Date(midnight + 15 * 60000);
  const session = startFocus(initialFocus, 'work', midnight - 10 * 60000);
  const saved = stepFocus(session, 'finish', midnight + 5 * 60000);
  const rest = stepFocus(startFocus({ ...initialFocus, kind: 'break' }, 'rest', midnight - 20 * 60000), 'tick', midnight);
  const days = focusWeek({ study: { focus: [saved, saved, {}, rest] } }, session, now);
  assert.deepEqual(days.map(day => day.minutes), [0, 0, 0, 0, 0, 10, 15]);
  assert.equal(focusWeek(null, session, new Date(midnight + 90 * 60000))[6].minutes, 15);
  assert.equal(focusWeek({ study: { focus: 'invalid' } }, null, now)[6].minutes, 0);
});

test('a custom focus duration and short break survive pause, reload and the next round', () => {
  const setup = { ...initialFocus, workMinutes: 40, breakMinutes: 10 };
  const start = startFocus(setup, 'work', 1000);
  const paused = stepFocus(start, 'pause', 51000);
  const resume = stepFocus(JSON.parse(JSON.stringify(paused)), 'resume', 101000);
  const rest = nextFocus(stepFocus(resume, 'tick', 3000000));
  assert.equal(lengthMinutes(rest), 10);
  assert.equal(lengthMinutes({ ...rest, round: 4 }), 15);
  const done = stepFocus(startFocus(rest, 'break', 4000000), 'tick', 5000000);
  assert.equal(lengthMinutes(nextFocus(done)), 40);
});
