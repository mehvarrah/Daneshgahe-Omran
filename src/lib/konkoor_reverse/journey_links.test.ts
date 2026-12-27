import test from 'node:test';
import assert from 'node:assert/strict';
import { ARSHAD_1264_EXAMS } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTION_MAP } from '../../data/arshad/arshad_1264_questions';
import { REPEATED_QUESTIONS } from '../../data/konkoor_reverse/repeated_questions';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { QUESTION_BANK } from '../../data/konkoor_reverse/question_bank';
import { bankItem } from '../journey/question_practice';
import { bankQuestionId } from '../journey/mission_catalog';
import { computeSubtopicMastery, generateWeeklyPlan, selectQuizSession } from './adaptive_engine';
import { reviewFormula } from './formula_engine';
import { createEmptyProgress, withoutAttemptHistory } from './storage';

test('each compared occurrence opens its own exam question and maintains subject and choice', () => {
  for (const group of REPEATED_QUESTIONS) {
    for (const occ of group.occurrences) {
      const id = `q_${occ.year}_${occ.questionNumber}`;
      const item = bankItem(id);
      assert.ok(item, id);
      assert.equal(bankQuestionId(item.id, item.slot), id);
      const q = ARSHAD_1264_QUESTION_MAP[id];
      assert.equal(q.subjectId, group.subject, id);
      if (occ.officialOption != null) assert.equal(q.correctChoice, occ.officialOption, id);
    }
  }
});

test('every subject in each breakdown starts at the correct bank slot and counts add up', () => {
  for (const exam of ARSHAD_1264_EXAMS) {
    let count = 0;
    for (const {subjectId, from, to} of exam.subjects) {
      assert.equal(from, count + 1);
      assert.deepEqual(bankItem(`q_${exam.year}_${from}`), {id: `k${exam.year}_${subjectId}`, slot: 0});
      count += to - from + 1;
    }
    assert.equal(count, exam.totalQuestions);
  }
});

test('formula drills with a topic open matching questions without a subject-wide fallback', () => {
  for (const item of KONKOOR_FORMULAS) {
    if (!item.subtopicId) continue;
    const picked = selectQuizSession(QUESTION_BANK, createEmptyProgress(), {
      mode: 'custom', subject: item.subject, subtopicId: item.subtopicId,
    });
    assert.ok(picked.length > 0 && picked.every(q => q.subtopicId === item.subtopicId), item.id);
  }
});

test('mistakes drill contains only latest missed or blank questions and never fills up with new items', () => {
  const progress = createEmptyProgress();
  progress.attempts = [0,1,2,0].map((i, timestamp) => {
    const q = QUESTION_BANK[i];
    const isCorrect = timestamp === 3;
    return {
      questionId: q.id, subject: q.subject, subtopicId: q.subtopicId, timestamp, mode: 'custom',
      selectedOption: isCorrect ? q.correctOption : i === 1 ? null : q.correctOption === 1 ? 2 : 1,
      isCorrect, timeSpentSeconds: 30,
    };
  });
  const session = selectQuizSession(QUESTION_BANK, progress, {mode: 'adaptive', missedOnly: true});
  assert.deepEqual(new Set(session.map(q => q.id)), new Set([QUESTION_BANK[1].id, QUESTION_BANK[2].id]));
  const saved = {...progress, dailyStudyMinutes: 60 as const, bookmarkedIds: [QUESTION_BANK[2].id],
    masteredShortcutIds: ['tip'], formulaProgress: {f: reviewFormula(undefined,'good')}};
  assert.deepEqual(withoutAttemptHistory(saved), {...saved, attempts: []});
  assert.equal(saved.attempts.length, 4);
});

test('targeted study days do not promise more questions than are available in the topic', () => {
  const mastery = computeSubtopicMastery(QUESTION_BANK, [], {});
  const days = generateWeeklyPlan(mastery, 0, 60, null, QUESTION_BANK);
  for (const day of days.filter(d => d.subject !== 'all')) {
    const pool = QUESTION_BANK.filter(q => q.subtopicId === day.subtopicId);
    assert.ok(day.targetQuestions > 0 && day.targetQuestions <= pool.length);
  }
});
