import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_SUBJECTS } from '../../data/arshad/arshad_1264_exams';
import {
  ARSHAD_1264_QUESTIONS,
  ARSHAD_1264_MISSION_MAP,
  ARSHAD_1264_QUESTION_MAP,
} from '../../data/arshad/arshad_1264_questions';
import { examFoundationStages, paths } from '../../data/journey';
import { initialProgress, recordAnswer } from './progress_state';
import { bankQuestionId } from './mission_catalog';
import { examTopics, examPracticeState } from './exam_roadmap';

test('Each question has exactly one roadmap topic, resolves to its original mission slot and lesson', () => {
  const seen = new Set<string>();
  for (const subject of ARSHAD_1264_SUBJECTS) {
    const topics = examTopics(subject.id);
    assert.ok(topics.length);
    for (const stage of examFoundationStages[subject.id]) assert.ok(paths.exam.includes(stage));
    for (const topic of topics)
      for (const item of topic.items) {
        const id = ARSHAD_1264_MISSION_MAP[item.id].questionIds[item.slot];
        assert.equal(id, bankQuestionId(item.id, item.slot));
        const q = ARSHAD_1264_QUESTION_MAP[id];
        assert.equal(q.subjectId, subject.id);
        assert.equal(q.lessonId, topic.example.lessonId);
        assert.equal(q.chapterId, topic.example.chapterId);
        assert.ok(!seen.has(id));
        seen.add(id);
      }
  }
  assert.equal(seen.size, ARSHAD_1264_QUESTIONS.length);
});
test('Unseen practice, latest mistakes and scheduled review use stored answers across years', () => {
  const items = examTopics('math').flatMap((topic) => topic.items);
  const now = new Date('2026-03-05T12:00:00Z');
  let p = initialProgress('exam', 4);
  p = recordAnswer(p, items[0], true, 'lesson', now);
  p = recordAnswer(p, items[1], false, 'lesson', now);
  p = recordAnswer(p, items[0], false, 'review', now);
  let state = examPracticeState(items, p, now);
  assert.equal(state.answered, 2);
  assert.equal(state.pending.length, items.length - 2);
  assert.equal(state.correct, 0);
  assert.equal(state.mistakes.length, 2);
  p = recordAnswer(p, items[1], true, 'review', now);
  state = examPracticeState(items, p, new Date('2030-01-01'));
  assert.deepEqual(state.mistakes, [items[0]]);
  assert.deepEqual(state.due, [items[1]]);
});
