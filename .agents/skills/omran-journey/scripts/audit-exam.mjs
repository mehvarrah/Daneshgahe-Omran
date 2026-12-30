// Run from the repository root with node --import tsx. No browser, accounts or network.
import assert from 'node:assert/strict';
import { ARSHAD_1264_SUBJECTS } from '../../../../src/data/arshad/arshad_1264_exams.ts';
import { benchmarkPapers, examCourse } from '../../../../src/lib/journey/exam_course.ts';
import { loadMission } from '../../../../src/lib/journey/missions.ts';
import { validItem } from '../../../../src/lib/journey/mission_catalog.ts';

const subject = process.argv[2];
const subjects = ARSHAD_1264_SUBJECTS.filter(s => !subject || s.id === subject);
assert.ok(subjects.length, 'Choose ' + ARSHAD_1264_SUBJECTS.map(s => s.id).join(', '));
const rows = [];
for (const { id } of subjects) {
  const blocks = examCourse(id);
  const steps = blocks.flatMap(block => block.steps);
  const lessons = steps.filter(s => s.kind === 'lesson');
  const sets = steps.filter(s => s.kind === 'practice');
  for (const { items } of lessons) {
    const mission = items[0].id;
    for (const fa of [true, false]) {
      const label = [id, mission, fa ? 'fa' : 'en'].join('/');
      const { questions, notes } = await loadMission(mission, fa);
      assert.equal(questions.length, items.length, label + ' slot count');
      assert.ok(notes.some(s => s.trim()), label + ' notes');
      for (const { slot } of items) {
        const q = questions[slot];
        const at = label + '.' + slot;
        assert.ok(validItem(mission, slot), at + ' unknown slot');
        assert.ok(q.prompt.trim() && q.solution.trim(), at + ' missing prompt or solution');
        assert.ok(Number.isFinite(q.answer), at + ' invalid answer');
        if (q.options) {
          assert.ok(new Set(q.options).size > 1, at + ' no distractor');
          assert.ok(q.options[q.answer]?.trim(), at + ' missing keyed choice');
        }
      }
    }
  }
  rows.push({
    subject: id, chapters: blocks.length, lessons: lessons.length,
    slots: lessons.flatMap(s => s.items).length, sets: sets.length,
    pastQuestions: sets.flatMap(s => s.items).length, steps: steps.length,
  });
}
console.table(rows);
console.log('Guided steps', rows.reduce((n, r) => n + r.steps, 0), '· Timed years', benchmarkPapers.map(p => p.year).join(', '));
