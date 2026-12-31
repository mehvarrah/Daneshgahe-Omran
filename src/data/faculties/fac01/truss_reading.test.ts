import { test } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { TRUSS_UNITS } from './truss_reading';
import { TRUSS_LESSON } from './fac01_truss_lesson';

test('ST-105 reading, checks and review are complete in both languages', () => {
  assert.equal(new Set(TRUSS_UNITS.map(u => u.id)).size, 9);
  for (const [i, unit] of TRUSS_UNITS.entries()) {
    assert.ok(unit.choices[unit.correct]);
    for (const lang of [0, 1]) {
      const reading = lang ? TRUSS_LESSON.conceptualExplanationEn : TRUSS_LESSON.conceptualExplanationFa;
      assert.ok(reading[i].includes(unit.title[lang]));
      assert.equal(new Set(unit.choices.map(c => c.label[lang])).size, unit.choices.length);
      for (const option of unit.choices) assert.ok(option.why[lang].length > 20);
    }
  }
  const ext = TRUSS_LESSON.academicExt!;
  assert.equal(ext.flashcards?.length, 4);
  for (const item of ext.tieredExercises!) {
    assert.ok(item.optionsFa?.[item.correctIndex!] && item.optionsEn?.[item.correctIndex!]);
  }
});

test('ST-105 renders inline notation and worked equations without KaTeX recovery', () => {
  function check(value: unknown, key = '') {
    if (typeof value === 'string') {
      const parts = value.split('$');
      assert.equal(parts.length % 2, 1, value);
      const equations = /^(math|latex|solutionLatex)$/.test(key) ? [value] : parts.filter((_, i) => i % 2);
      for (const equation of equations) katex.renderToString(equation, { throwOnError: true, strict: 'ignore' });
    } else if (value && typeof value === 'object') {
      for (const [name, child] of Object.entries(value)) check(child, name);
    }
  }
  check(TRUSS_UNITS);
  check(TRUSS_LESSON);
});
