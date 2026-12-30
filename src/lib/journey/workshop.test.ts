import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_EXAMS, ARSHAD_1264_SUBJECTS } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import { ARSHAD_DISPUTED_QUESTION_IDS } from './arshad_1264_engine';
import { bankQuestionId } from './mission_catalog';
import { initialProgress, recordAnswer } from './progress_state';
import { modelControls, workshopCourse, workshopModel, type ModelSubject } from './workshop';

test('Workshop models have one reachable target and consistent engineering results', () => {
  const targets = { solids: 2, fluids: 100, geotech: 2, design: 300, math: -1 };
  for (const id of Object.keys(modelControls) as ModelSubject[]) {
    const { min, max, step } = modelControls[id];
    const hits = [];
    for (let k = 0; k <= Math.round((max - min) / step); k++) {
      const x = min + k * step;
      const model = workshopModel(id, x);
      if (model.solved) hits.push(x);
      if (model.subject === 'solids') {
        assert.equal(model.rAyKN + model.rByKN, 12);
        assert.equal(model.mMaxKNm, model.rByKN * (6 - x));
      }
    }
    assert.deepEqual(hits, [targets[id]]);
  }
  const water = workshopModel('geotech', 2);
  assert.ok(water.subject === 'geotech' && water.stress === 96 && water.pore === 30);
  const road = workshopModel('design', 300);
  assert.ok(road.subject === 'design' && Math.abs(road.tangent - 100 * Math.sqrt(3)) < 1e-8);
  const flow = workshopModel('fluids', 100);
  assert.ok(flow.subject === 'fluids' && Math.abs(flow.v2Ms - 16 / Math.PI) < 1e-8);
});

test('All twelve workshop papers have a complete range of questions for each subject', () => {
  assert.deepEqual(ARSHAD_1264_EXAMS.map(e => e.year), Array.from({ length: 12 }, (_, i) => 1405 - i));
  for (const paper of ARSHAD_1264_EXAMS) {
    const questions = ARSHAD_1264_QUESTIONS.filter(q => q.year === paper.year);
    assert.equal(questions.length, paper.totalQuestions);
    for (const { id } of ARSHAD_1264_SUBJECTS) {
      const slice = paper.subjects.find(s => s.subjectId === id)!;
      const nums = questions.filter(q => q.subjectId === id).map(q => q.questionNumber).sort((a,b) => a-b);
      assert.deepEqual(nums, Array.from({ length: slice.to - slice.from + 1 }, (_, i) => slice.from + i));
    }
  }
});

test('Workshop topic sets cover eligible questions, reserve recent papers and prioritize mistakes', () => {
  const now = new Date('2026-03-05T12:00:00Z');
  const p = initialProgress('exam', 4);
  for (const { id } of ARSHAD_1264_SUBJECTS) {
    const { chapters, total } = workshopCourse(id, p, now);
    const expected = ARSHAD_1264_QUESTIONS.filter(q => q.subjectId === id && q.year < 1404 && !ARSHAD_DISPUTED_QUESTION_IDS.has(q.id));
    const sets = chapters.flatMap(c => c.sets);
    const ids = sets.flatMap(s => s.items.map(item => bankQuestionId(item.id, item.slot)));
    assert.equal(total, expected.length);
    assert.deepEqual(new Set(ids), new Set(expected.map(q => q.id)));
    const missed = sets[1].items[0];
    const after = workshopCourse(id, recordAnswer(p, missed, false, 'lesson', now), now);
    assert.ok(after.next.repair);
    assert.deepEqual(after.next.batch, [missed]);
  }
});
