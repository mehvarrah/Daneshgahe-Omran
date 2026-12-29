import test from 'node:test';
import assert from 'node:assert/strict';
import { initialProgress, validateJourney } from './progress';
import { applyAttemptEvents, mergeJourneyProgress } from './sync_merge';
import { daysToExam, jalaliDate, jalaliDateFa, parseJalali, recentStudy, toPersianDigits } from './today';
import { appendMasteryEvidence, emptyMasteryStore } from './mastery_engine';

test('exam countdown uses the supplied Jalali calendar day, including leap Esfand', () => {
  const local = new Date(2025, 2, 20, 23, 55);
  assert.equal(daysToExam(undefined, local), null);
  assert.equal(parseJalali('۱۴۰۳/۱۲/۳۰'), '2025-03-20');
  assert.equal(parseJalali('١٤٠٤/١/١'), '2025-03-21');
  assert.equal(parseJalali('1402/12/30'), null);
  assert.equal(parseJalali('1404/7/31'), null);
  assert.equal(jalaliDate('2025-03-21'), '1404/01/01');
  assert.equal(jalaliDateFa('2025-03-21'), '۱۴۰۴/۰۱/۰۱');
  assert.equal(toPersianDigits('1406/02/10'), '۱۴۰۶/۰۲/۱۰');
  assert.equal(daysToExam('2025-03-21', local), 1);
  assert.equal(daysToExam('2025-03-20', local), 0);
});

test('date survives preferences sync and legacy import, and can be explicitly cleared', () => {
  const initial = initialProgress('exam', 4);
  const dated = applyAttemptEvents(initial, [], { ...initial, examDate: '2027-05-04' });
  assert.equal(validateJourney(mergeJourneyProgress(dated, initial))?.examDate, dated.examDate);
  assert.equal(applyAttemptEvents(dated, [], { ...initial, examDate: null }).examDate, null);
  assert.equal(validateJourney({ ...initial, examDate: '2027-02-31' }), null);
});

test('weekly chart counts recorded answers and elapsed time, excluding blanks and out-of-week data', () => {
  const now = new Date(2026, 8, 24, 15);
  const p = initialProgress('exam', 4);
  assert.ok(recentStudy(p, now).every(d => !d.answers && !d.milliseconds));
  const evidence = { itemKey: 'volume.0', missionId: 'volume', skillId: 'volume', ok: true, elapsedMs: 12000,
    suspectedGuess: false, isFreshItem: true, hintUsed: false, source: 'mission' as const };
  const old = appendMasteryEvidence(emptyMasteryStore(), { ...evidence, answeredAt: new Date(2026, 8, 17).toISOString() });
  const notebook = appendMasteryEvidence(old, { ...evidence, answeredAt: new Date(+now - 120000).toISOString() });
  p.study = { notebook, history: [{ id: 'a', year: 1405, scopeSubjectId: 'english', completedAt: now.toISOString(),
    elapsedSeconds: 100, correct: 2, wrong: 1, blank: 22, overallPercent: 6.67, total: 25, subjectPercents: {} }] };
  const days = recentStudy(p, now);
  assert.equal(days.length, 7);
  assert.deepEqual(days[6], { date: '2026-09-24', answers: 4, correct: 3, milliseconds: 112000 });
  assert.equal(days.reduce((n, d) => n + d.answers, 0), 4);
});
