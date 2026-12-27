import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// Source guards (same pattern as architecture_boundaries / css_and_motion):
// submitting or abandoning an exam must never happen on a single stray click,
// and timed options must not silently start the clock.
const read = (name: string) =>
  fs.readFileSync(path.join(process.cwd(), 'src/components/journey', name), 'utf8');

const arshad = read('Arshad1264ExamCenter.tsx');
const custom = read('CustomExamBuilder.tsx');
const session = read('Session.tsx');

test('arshad timed submit asks for confirmation with the blank count', () => {
  assert.match(arshad, /data-testid="arshad-grade-submit"[\s\S]{0,200}submitConfirmRef\.current\?\.showModal\(\)/);
  assert.match(arshad, /data-testid="arshad-submit-confirm-dialog"/);
  assert.match(arshad, /timedBlankCount/);
  assert.match(arshad, /هنوز \$\{num\(timedBlankCount\)\} سؤال نزده داری/);
  // The actual submit action lives only on the dialog confirm button.
  assert.match(arshad, /data-testid="arshad-submit-confirm"[\s\S]{0,300}act\(\{ type: 'submit' \}/);
  assert.equal(arshad.match(/act\(\{ type: 'submit' \}/g)?.length, 1);
});

test('arshad timed options and submit are locked before the timer starts', () => {
  assert.match(arshad, /const examNotStarted = !selectedDraft;/);
  assert.match(arshad, /mode === 'timed' && examNotStarted/);
  assert.match(arshad, /disabled=\{timedTargetTotal === 0 \|\| examNotStarted\}/);
  assert.match(arshad, /data-testid="arshad-timer-not-started"/);
  // The PDF answer sheet in booklet mode warns that the first answer starts the timer.
  assert.match(arshad, /data-testid="arshad-bank-first-answer-warning"/);
});

test('custom exam finish and abandon both ask for confirmation', () => {
  assert.match(custom, /data-testid="custom-exam-submit"[\s\S]{0,200}submitConfirmRef\.current\?\.showModal\(\)/);
  assert.match(custom, /هنوز \$\{n\(blankCount\)\} سؤال نزده داری/);
  assert.match(custom, /data-testid="custom-exam-submit-confirm"[\s\S]{0,300}finalizeExam\(\)/);
  assert.match(custom, /data-testid="custom-exam-abandon"[\s\S]{0,300}abandonConfirmRef\.current\?\.showModal\(\)/);
  assert.match(custom, /پاسخ ثبت‌شده پاک می‌شود/);
  assert.match(custom, /data-testid="custom-exam-abandon-confirm"[\s\S]{0,300}abandonExam\(\)/);
  // Neither destructive handler is wired directly to its trigger button anymore.
  assert.doesNotMatch(custom, /onClick=\{abandonExam\}/);
  assert.doesNotMatch(custom, /onClick=\{\(\) => finalizeExam\(\)\}/);
});

test('session summary warns about unanswered questions before clearing the draft', () => {
  assert.match(session, /data-testid="session-finish-summary"[\s\S]{0,300}unansweredCount > 0[\s\S]{0,200}finishConfirmRef\.current\?\.showModal\(\)/);
  assert.match(session, /هنوز \$\{n\(unansweredCount\)\} سؤال بی‌پاسخ داری/);
  assert.match(session, /پیش‌نویس آن پاک می‌شود/);
  assert.match(session, /data-testid="session-finish-confirm"[\s\S]{0,300}setIndex\(items\.length\)/);
});
