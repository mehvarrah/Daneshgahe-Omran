import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_SUBJECTS } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS, ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { ARSHAD_DISPUTED_QUESTION_IDS } from './arshad_1264_engine';
import { benchmarkPapers, examCourse, examCourseProgress } from './exam_course';
import { bankQuestionId, validItem } from './mission_catalog';
import { initialProgress, recordAnswer, validateJourney } from './progress_state';
import { gradeFinishedExam, startExam } from './timed_exam';

const now = new Date('2026-03-05T12:00:00Z');

test('All six subjects teach foundations before practice and cover each eligible past question once', () => {
  const reserved = new Set(benchmarkPapers.map(p => p.year));
  assert.equal(reserved.size, 2);
  const lessons = new Set<string>();
  const practice = new Set<string>();
  for (const { id } of ARSHAD_1264_SUBJECTS) {
    const blocks = examCourse(id);
    assert.ok(blocks.some(b => b.steps.some(s => s.kind === 'practice')));
    for (const { stage, steps } of blocks) {
      assert.ok(stage.ids.length);
      assert.deepEqual(steps.slice(0, stage.ids.length).map(s => s.items[0].id), stage.ids);
      for (const step of steps) {
        assert.ok(step.items.length && step.items.every(i => validItem(i.id, i.slot)));
        assert.ok(step.title.every(Boolean));
        if (step.kind === 'lesson') {
          const mission = step.items[0].id;
          assert.ok(!lessons.has(mission), mission);
          lessons.add(mission);
        } else {
          assert.ok(step.items.length <= 5);
          for (const item of step.items) {
            const q = bankQuestionId(item.id, item.slot)!;
            assert.equal(ARSHAD_1264_QUESTION_MAP[q].subjectId, id);
            assert.ok(!practice.has(q), q);
            practice.add(q);
          }
        }
      }
    }
  }
  assert.ok(lessons.size >= 195);
  const eligible = ARSHAD_1264_QUESTIONS.filter(q => !reserved.has(q.year) && !ARSHAD_DISPUTED_QUESTION_IDS.has(q.id));
  assert.deepEqual(practice, new Set(eligible.map(q => q.id)));
});

test('A beginner resumes only unanswered items, repairs errors and reviews due steps before new material', () => {
  let p = initialProgress('exam', 4);
  const state = (date = now) => examCourseProgress('math', p, date);
  const first = state().next!;
  assert.equal(first.number, 1);
  assert.match(first.title[0], /کسر/);
  const [a, b] = first.items;
  p = recordAnswer(p, a, true, 'lesson', now);
  assert.equal(state().done, 0);
  assert.deepEqual(state().next?.batch, [b]);
  p = recordAnswer(p, b, true, 'lesson', now);
  assert.equal(state().done, 1);
  assert.equal(state().next?.number, 2);
  const future = new Date('2030-01-01');
  assert.equal(state(future).next?.number, 1);
  assert.equal(state(future).next?.due, true);
  const past = state().blocks.flatMap(b => b.steps).find(s => s.kind === 'practice')!;
  p = recordAnswer(p, past.items[0], false, 'lesson', now);
  assert.deepEqual(state(future).next?.batch, [past.items[0]]);
  assert.ok(state(future).next?.repair);
  p = recordAnswer(p, a, false, 'review', now);
  assert.equal(state().done, 0);
  assert.deepEqual(state().next?.batch, [a]);
});

test('Legacy placement and new English slots survive a progress round trip', () => {
  const lesson = examCourse('english').flatMap(b => b.steps).find(s => s.kind === 'lesson' && s.items.length === 3)!;
  const p = recordAnswer(initialProgress('exam', 4), lesson.items[2], true, 'lesson', now);
  p.placed = ['volume', 'moment', 'stress'];
  assert.deepEqual(validateJourney(JSON.parse(JSON.stringify(p))), p);
});

test('Benchmarks use actual subject grades from full or single papers, excluding custom, partial and older results', () => {
  const p = initialProgress('exam', 4);
  const paper = benchmarkPapers[1];
  const score = () => examCourseProgress('geotech', p, now).papers[1].score;
  assert.equal(score(), null);
  const answers = Object.fromEntries(ARSHAD_1264_QUESTIONS
    .filter(q => q.year === paper.year && q.subjectId === 'geotech').map(q => [q.id, q.correctChoice]));
  const full = gradeFinishedExam({ ...startExam(paper, 'all', +now), finishedAt: +now + 60000, answers })!.record;
  const blank = gradeFinishedExam({ ...startExam(paper, 'geotech', +now), finishedAt: +now + 120000, answers: {} })!.record;
  p.study = { history: [{ ...blank, id: 'ce_custom' }, { ...blank, total: 1 }] };
  assert.equal(score(), null);
  p.study.history!.push(full);
  assert.equal(score(), 100);
  p.study.history!.push(blank);
  assert.equal(score(), 0);
});
