import { addExamMistakes } from './exam_mistakes';
import { emptyMasteryStore, resolveMistakesForMission } from './mastery_engine';
import { startExam, gradeFinishedExam } from './timed_exam';
import { getArshadExamByYear } from '../../data/arshad/arshad_1264_exams';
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
import {
  examTopics,
  examPracticeState,
  examRoadmapOverview,
  examYearSubjectSummary,
  subjectCoefficientForSpecialty,
  nextRecommendedPhase,
} from './exam_roadmap';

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

test('A graded exam mistake opens only in its subject, clears on repair and can recur on a later exam', () => {
  const q = ARSHAD_1264_QUESTION_MAP['q_1405_5'];
  const date = new Date('2026-03-05T12:00:00Z');
  const draft = startExam(getArshadExamByYear(q.year)!, q.subjectId, +date);
  const graded = gradeFinishedExam({
    ...draft, finishedAt: +date + 1000, answers: { [q.id]: q.correctChoice === 1 ? 2 : 1 },
  })!;
  assert.deepEqual(graded.wrongBankIds, [q.id]);
  let notebook = addExamMistakes(emptyMasteryStore(), graded.record, graded.wrongBankIds);
  assert.equal(addExamMistakes(notebook, graded.record, [q.id, q.id]), notebook);
  const item = { id: q.missionId, slot: 4 };
  const state = (subject: 'math' | 'english') => examPracticeState(
    examTopics(subject).flatMap(topic => topic.items),
    { ...initialProgress('exam', 4), study: { notebook } }, date,
  );
  assert.equal(state('english').answered, 0);
  assert.deepEqual(state('english').mistakes, [item]);
  assert.deepEqual(state('math').mistakes, []);
  notebook = resolveMistakesForMission(notebook, item.id, item.slot, date.toISOString(), q.id);
  assert.deepEqual(state('english').mistakes, []);
  assert.equal(addExamMistakes(notebook, graded.record, [q.id]), notebook);
  notebook = addExamMistakes(notebook, { ...graded.record, id: 'later-custom-exam' }, [q.id]);
  assert.deepEqual(state('english').mistakes, [item]);
});

test('examRoadmapOverview aggregates all 6 subjects, accuracy, timed exam history and next step cleanly', () => {
  const now = new Date('2026-03-05T12:00:00Z');
  const mathItems = examTopics('math').flatMap((t) => t.items);
  let p = initialProgress('exam', 4);
  p = recordAnswer(p, mathItems[0], true, 'lesson', now);
  p = recordAnswer(p, mathItems[1], false, 'lesson', now);
  p = {
    ...p,
    study: {
      ...p.study,
      history: [
        {
          id: 'att_latest',
          year: 1405,
          scopeSubjectId: 'math',
          completedAt: '2026-03-05T11:00:00Z',
          elapsedSeconds: 900,
          total: 15,
          correct: 9,
          wrong: 3,
          blank: 3,
          overallPercent: 53.3,
          subjectPercents: { math: 53.3 },
        },
        {
          id: 'att_older',
          year: 1405,
          scopeSubjectId: 'all',
          completedAt: '2026-03-01T11:00:00Z',
          elapsedSeconds: 6000,
          total: 110,
          correct: 60,
          wrong: 12,
          blank: 38,
          overallPercent: 50.9,
          subjectPercents: { math: 66.7, solids: 40 },
        },
      ],
    },
  };

  const overview = examRoadmapOverview(p, now);
  assert.equal(overview.totalQuestions, ARSHAD_1264_QUESTIONS.length);
  assert.equal(overview.totalAnswered, 2);
  assert.equal(overview.subjects.math.answered, 2);
  assert.equal(overview.subjects.math.correct, 1);
  assert.equal(overview.subjects.math.accuracyPercent, 50);
  assert.equal(overview.subjects.math.mistakesCount, 1);
  assert.equal(overview.subjects.math.examAttemptsCount, 2);
  assert.equal(overview.subjects.math.latestExamPercent, 53.3);
  assert.equal(overview.subjects.math.bestExamPercent, 66.7);
  assert.equal(overview.subjects.english.accuracyPercent, null);
  assert.equal(nextRecommendedPhase(overview.subjects.math), 'review');
  assert.equal(nextRecommendedPhase(overview.subjects.english), 'learn');

  const yearSummary = examYearSubjectSummary(1405, 'math', p.study?.history);
  assert.ok(yearSummary);
  assert.equal(yearSummary.bookletCode, '132A');
  assert.equal(yearSummary.sliceFrom, 26);
  assert.equal(yearSummary.sliceTo, 40);
  assert.equal(yearSummary.sliceCount, 15);
  assert.equal(yearSummary.attemptsCount, 2);
  assert.equal(yearSummary.bestPercent, 66.7); // Use the math score from the full paper, not the overall score.
});

test('subjectCoefficientForSpecialty maps official Code 1264 weights and returns null for unmapped specialties', () => {
  const structuresDesign = subjectCoefficientForSpecialty('structures', 'design');
  assert.ok(structuresDesign);
  assert.equal(structuresDesign.weight, 4);

  const soilGeotech = subjectCoefficientForSpecialty('soil', 'geotech');
  assert.ok(soilGeotech);
  assert.equal(soilGeotech.weight, 4);

  assert.equal(subjectCoefficientForSpecialty('marine', 'math'), null);
  assert.equal(subjectCoefficientForSpecialty(undefined, 'math'), null);
});
