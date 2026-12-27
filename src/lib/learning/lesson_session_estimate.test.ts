import assert from 'node:assert/strict';
import test from 'node:test';
import {
  countWords,
  estimateLessonSession,
  estimateLessonSessionFromLesson,
} from './lesson_session_estimate';

test('countWords counts Persian and English prose, ignoring blanks', () => {
  assert.equal(countWords(['تنش نرمال چیست؟', '', null, undefined, '  normal stress  ']), 5);
  assert.equal(countWords([]), 0);
});

test('core covers reading + first exercises, deepening the rest', () => {
  // 1100 words = 10 min reading; 4 sections = 3 min; core exercises 2×4.
  const est = estimateLessonSession({ wordCount: 1100, sectionCount: 4, exerciseCount: 6 });
  assert.equal(est.coreMinutes, 21);
  // 4 remaining exercises ×5 + 25% re-read of 10 min.
  assert.equal(est.deepeningMinutes, 23);
  assert.equal(est.totalMinutes, 44);
  assert.equal(est.labelFa, 'هسته حدود ۲۱ دقیقه · تعمیق +۲۳ دقیقه');
  assert.equal(est.labelEn, 'Core ~21 min · Deepening +23 min');
});

test('tiny or empty lesson never claims zero core minutes', () => {
  const est = estimateLessonSession({});
  assert.equal(est.coreMinutes, 5);
  assert.equal(est.deepeningMinutes, 0);
  assert.match(est.labelFa, /^هسته حدود ۵ دقیقه · تعمیق \+۰ دقیقه$/);
});

test('invalid counts are treated as zero, not NaN', () => {
  const est = estimateLessonSession({
    wordCount: Number.NaN,
    sectionCount: -3,
    exerciseCount: Number.POSITIVE_INFINITY,
  });
  assert.equal(est.coreMinutes, 5);
  assert.equal(est.deepeningMinutes, 0);
});

test('longer lessons scale monotonically', () => {
  const short = estimateLessonSession({ wordCount: 550, sectionCount: 2, exerciseCount: 2 });
  const long = estimateLessonSession({ wordCount: 3300, sectionCount: 8, exerciseCount: 8 });
  assert.ok(long.coreMinutes > short.coreMinutes);
  assert.ok(long.deepeningMinutes > short.deepeningMinutes);
});

test('estimate from a lesson-shaped object uses its prose and exercises', () => {
  const words = (n: number) => Array.from({ length: n }, () => 'واژه').join(' ');
  const est = estimateLessonSessionFromLesson({
    introductionFa: words(110),
    conceptualExplanationFa: [words(550), words(550)],
    definitions: [{}],
    formulas: [{}],
    commonMistakesFa: ['اشتباه رایج'],
    summaryFa: words(110),
    exercises: [{}, {}, {}],
  });
  // Reading: 1322 words ≈ 12.02 min; sections: 2 + defs + formulas + mistakes = 5 × 0.75.
  // Core: 12.02 + 3.75 + 2×4 = 23.77 → 24. Deepening: 1×5 + 3.0 → 8.
  assert.equal(est.coreMinutes, 24);
  assert.equal(est.deepeningMinutes, 8);
});
