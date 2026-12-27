import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LEARNING_PRINCIPLES,
  feedbackMessage,
  interleaveByCategory,
  metacognitionPrompts,
  retrievalPrompts,
} from './learning_science';

test('learning principles registry cites a source for every principle', () => {
  assert.ok(LEARNING_PRINCIPLES.length >= 8);
  for (const principle of LEARNING_PRINCIPLES) {
    assert.ok(principle.source.trim().length > 10, principle.id);
    assert.ok(principle.appliedFa.trim() && principle.appliedEn.trim(), principle.id);
  }
  const ids = new Set(LEARNING_PRINCIPLES.map((p) => p.id));
  for (const required of ['retrieval_practice', 'spaced_practice', 'interleaving', 'cognitive_load', 'feedback', 'metacognition', 'motivation']) {
    assert.ok(ids.has(required), required);
  }
});

test('interleaving mixes categories round-robin without losing or duplicating items', () => {
  const items = [
    { id: 'a1', cat: 'conceptual' }, { id: 'a2', cat: 'conceptual' }, { id: 'a3', cat: 'conceptual' },
    { id: 'b1', cat: 'numerical' }, { id: 'b2', cat: 'numerical' },
    { id: 'c1', cat: 'quiz' },
  ];
  const mixed = interleaveByCategory(items, (item) => item.cat);
  assert.equal(mixed.length, items.length);
  assert.deepEqual(new Set(mixed.map((i) => i.id)), new Set(items.map((i) => i.id)));
  // No two neighbours share a category while alternatives remain.
  assert.notEqual(mixed[0].cat, mixed[1].cat);
  assert.notEqual(mixed[1].cat, mixed[2].cat);
  // Within-category order preserved.
  assert.deepEqual(mixed.filter((i) => i.cat === 'conceptual').map((i) => i.id), ['a1', 'a2', 'a3']);
  assert.deepEqual(interleaveByCategory([], () => 'x'), []);
});

test('retrieval and metacognition prompts are closed-book and bilingual', () => {
  const fa = retrievalPrompts(['هدف یک', 'هدف دو'], true);
  assert.equal(fa.length, 2);
  assert.ok(fa.every((prompt) => prompt.includes('بدون نگاه')));
  assert.ok(metacognitionPrompts(true).length >= 3);
  assert.ok(metacognitionPrompts(false).length >= 3);
});

test('feedback never shames the learner', () => {
  for (const fa of [true, false]) {
    const wrong = feedbackMessage(false, fa);
    assert.ok(wrong.length > 20);
    assert.ok(!/احمق|تنبل|stupid|lazy|shame/i.test(wrong));
  }
});
