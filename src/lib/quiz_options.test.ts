import assert from 'node:assert/strict';
import test from 'node:test';
import {
  balanceBilingualQuiz,
  balancedCorrectPositions,
  placeCorrectOption,
  shuffleMcqOptions,
} from './quiz_options';

test('shuffleMcqOptions is deterministic and never loses the correct option', () => {
  const options = ['الف', 'ب', 'ج', 'د'];
  for (let seed = 0; seed < 200; seed += 1) {
    const correct = seed % 4;
    const a = shuffleMcqOptions(options, correct, `q-${seed}`);
    const b = shuffleMcqOptions(options, correct, `q-${seed}`);
    assert.deepEqual(a, b);
    assert.equal(a.options[a.correctIndex], options[correct]);
    assert.deepEqual([...a.options].sort(), [...options].sort());
    assert.deepEqual(a.order.map((i) => options[i]), a.options);
  }
});

test('shuffleMcqOptions spreads correct answers instead of keeping slot 1/2', () => {
  // Authored data: correct answer almost always in slot 0 or 1.
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 400; i += 1) {
    const authoredCorrect = i % 10 < 9 ? i % 2 : 2;
    const shuffled = shuffleMcqOptions(['a', 'b', 'c', 'd'], authoredCorrect, `lesson-q-${i}`);
    counts[shuffled.correctIndex] += 1;
  }
  for (const count of counts) {
    assert.ok(count > 60 && count < 140, `slot count ${count} should be roughly balanced`);
  }
});

test('balancedCorrectPositions uses every slot equally in each block', () => {
  const positions = balancedCorrectPositions(40, 4, 'set-seed');
  assert.deepEqual(positions, balancedCorrectPositions(40, 4, 'set-seed'));
  const counts = [0, 0, 0, 0];
  positions.forEach((p) => { counts[p] += 1; });
  assert.deepEqual(counts, [10, 10, 10, 10]);
  const short = balancedCorrectPositions(3, 4, 'set-seed');
  assert.equal(new Set(short).size, 3);
});

test('placeCorrectOption puts the key at the target and keeps all options', () => {
  for (let target = 0; target < 4; target += 1) {
    const placed = placeCorrectOption(['a', 'b', 'c', 'd'], 0, target, 'seed-1');
    assert.equal(placed.correctIndex, target);
    assert.equal(placed.options[target], 'a');
    assert.deepEqual([...placed.options].sort(), ['a', 'b', 'c', 'd']);
  }
  // Invalid input is returned unchanged rather than guessed.
  assert.deepEqual(placeCorrectOption(['a'], 0, 0, 's').options, ['a']);
  assert.equal(shuffleMcqOptions(['a', 'b'], 5, 's').correctIndex, 5);
});

test('balanceBilingualQuiz balances positions and keeps fa/en in sync', () => {
  const questions = Array.from({ length: 12 }, (_, i) => ({
    id: `rq-${i}`,
    optionsFa: ['درست', 'غلط۱', 'غلط۲', 'غلط۳'],
    optionsEn: ['right', 'wrong1', 'wrong2', 'wrong3'],
    correctIndex: 0,
  }));
  const balanced = balanceBilingualQuiz(questions);
  const counts = [0, 0, 0, 0];
  balanced.forEach((q) => {
    counts[q.correctIndex] += 1;
    assert.equal(q.optionsFa[q.correctIndex], 'درست');
    assert.equal(q.optionsEn[q.correctIndex], 'right');
  });
  assert.deepEqual(counts, [3, 3, 3, 3]);
  // Deterministic and non-mutating.
  assert.deepEqual(balanceBilingualQuiz(questions), balanced);
  assert.equal(questions[0].correctIndex, 0);
  assert.equal(questions[0].optionsFa[0], 'درست');
});
