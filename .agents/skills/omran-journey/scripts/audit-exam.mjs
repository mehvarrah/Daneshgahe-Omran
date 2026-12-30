// Run from the repository root with node --import tsx. No browser, accounts or network.
import assert from 'node:assert/strict';
import { ARSHAD_1264_SUBJECTS } from '../../../../src/data/arshad/arshad_1264_exams.ts';
import { initialProgress, recordAnswer, validateJourney } from '../../../../src/lib/journey/progress_state.ts';
import { benchmarkPapers, examCourse, examCourseProgress } from '../../../../src/lib/journey/exam_course.ts';
import { loadMission } from '../../../../src/lib/journey/missions.ts';
import { validItem } from '../../../../src/lib/journey/mission_catalog.ts';

const replay = process.argv.includes('--replay');
const subject = process.argv.slice(2).find(arg => arg !== '--replay');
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

// Use one synthetic day so FSRS reviews cannot change the path mid-run.
// This checks progression and serialization, not the scientific accuracy of a key.
if (replay) {
  const now = new Date('2026-03-05T12:00:00Z');
  let progress = initialProgress('exam', 4);
  for (const { id } of subjects) {
    let course = examCourseProgress(id, progress, now);
    for (let n = 1; n <= course.total; n++) {
      assert.equal(course.next?.number, n, id + ' expected step ' + n);
      for (const item of course.next.batch) {
        progress = recordAnswer(progress, item, true, 'lesson', now);
      }
      course = examCourseProgress(id, progress, now);
      assert.equal(course.done, n, id + ' completed steps');
    }
    assert.equal(course.next, undefined, id + ' unfinished step');
    assert.ok(course.papers.every(p => p.score === null), id + ' synthetic exam score');
  }
  const saved = validateJourney(JSON.parse(JSON.stringify(progress)));
  assert.deepEqual(saved, progress);
  console.log('Replayed and restored', Object.keys(saved.records).length, 'responses');
}
