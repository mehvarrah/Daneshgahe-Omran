import assert from 'node:assert/strict';
import test from 'node:test';
import { getPracticeGroups, updateAttempt, type PracticeSource } from './lesson_practice';

const base = { id: 'a', questionFa: 'چند؟', questionEn: 'How many?', solutionFa: 'یک', solutionEn: 'One' };
const source: PracticeSource = {
  exercises: [base],
  tiered: [
    { ...base, id: 'b', category: 'numerical', categoryFa: 'عددی', categoryEn: 'Numerical', solutionLatex: 'x=1' },
    { ...base, id: 'c', category: 'quiz', categoryFa: 'آزمون', categoryEn: 'Quiz',
      optionsFa: ['یک', 'دو'], optionsEn: ['One', 'Two'], correctIndex: 0 },
  ],
};
const { quiz: [quiz], written } = getPracticeGroups(source, true);

test('practice groups keep equations and shuffle options identically in both languages', () => {
  assert.deepEqual(written.map(q => q.id), ['a', 'b']);
  assert.equal(written[1].equation, 'x=1');
  // Options are shuffled (seeded by question id) so the authored key slot
  // cannot be gamed, but the correct text and its position match across fa/en.
  const enQuiz = getPracticeGroups(source, false).quiz[0];
  assert.equal(quiz.choices?.options[quiz.choices.correct], 'یک');
  assert.equal(enQuiz.choices?.options[enQuiz.choices.correct], 'One');
  assert.equal(enQuiz.choices?.correct, quiz.choices?.correct);
  assert.deepEqual([...(quiz.choices?.options ?? [])].sort(), ['دو', 'یک'].sort());
  assert.equal(getPracticeGroups({ exercises: [], tiered: [{ ...source.tiered![1], correctIndex: 5 }] }, true).written.length, 1);
});

test('quiz checks require a selection, lock the attempt and allow retry without revealing the key', () => {
  assert.deepEqual(updateAttempt(quiz, {}, { type: 'check' }), {});
  assert.deepEqual(updateAttempt(quiz, {}, { type: 'reveal' }), {});
  const wrongChoice = quiz.choices!.options.findIndex((_, i) => i !== quiz.choices!.correct);
  const wrong = updateAttempt(quiz, { choice: wrongChoice }, { type: 'check' });
  assert.equal(wrong.result, 'review');
  assert.equal(wrong.revealed, false);
  assert.equal(updateAttempt(quiz, wrong, { type: 'choose', choice: quiz.choices!.correct }), wrong);
  assert.equal(updateAttempt(quiz, wrong, { type: 'reveal' }).revealed, true);
  const retry = updateAttempt(quiz, wrong, { type: 'retry' });
  assert.deepEqual(retry, {});
  const correct = updateAttempt(quiz, updateAttempt(quiz, retry, { type: 'choose', choice: quiz.choices!.correct }), { type: 'check' });
  assert.equal(correct.result, 'solved');
  assert.equal(correct.revealed, true);
});

test('written work is self-assessed after comparison and stays editable on retry', () => {
  const draft = updateAttempt(written[0], {}, { type: 'write', draft: '1' });
  assert.equal(updateAttempt(written[0], draft, { type: 'rate', result: 'solved' }), draft);
  const shown = updateAttempt(written[0], draft, { type: 'reveal' });
  const marked = updateAttempt(written[0], shown, { type: 'rate', result: 'review' });
  assert.equal(marked.result, 'review');
  assert.deepEqual(updateAttempt(written[0], marked, { type: 'retry' }), draft);
});
