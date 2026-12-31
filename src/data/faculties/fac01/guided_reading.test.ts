import { test } from 'node:test';
import assert from 'node:assert/strict';
import katex from 'katex';
import { TRUSS_UNITS } from './truss_reading';
import { TRUSS_LESSON } from './fac01_truss_lesson';

import { MOMENT_LESSON } from './fac01_moment_lesson';
import { MOMENT_UNITS } from './moment_reading';
import { VECTOR_LESSON } from './fac01_vector_lesson';
import { VECTOR_UNITS } from './vector_reading';

for (const [lesson, units] of [[TRUSS_LESSON, TRUSS_UNITS], [VECTOR_LESSON, VECTOR_UNITS], [MOMENT_LESSON, MOMENT_UNITS]] as const) {
  test(lesson.code + ' reading, checks and review are complete in both languages', () => {
    assert.equal(new Set(units.map(u => u.id)).size, 9);
    for (const [i, unit] of units.entries()) {
      assert.ok(unit.choices[unit.correct]);
      for (const lang of [0, 1]) {
        const reading = lang ? lesson.conceptualExplanationEn : lesson.conceptualExplanationFa;
        assert.ok(reading[i].includes(unit.title[lang]));
        assert.equal(new Set(unit.choices.map(c => c.label[lang])).size, unit.choices.length);
        for (const option of unit.choices) assert.ok(option.why[lang].length > 20);
      }
    }
    const ext = lesson.academicExt!;
    assert.equal(ext.flashcards?.length, 4);
    assert.equal(lesson.exercises.length, 5);
    assert.equal(ext.tieredExercises?.length, 4);
    for (const item of ext.tieredExercises!) {
      assert.ok(item.optionsFa?.[item.correctIndex!] && item.optionsEn?.[item.correctIndex!]);
    }
  });

  test(lesson.code + ' renders inline notation and worked equations without KaTeX recovery', () => {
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
    check(units);
    check(lesson);
  });
}
