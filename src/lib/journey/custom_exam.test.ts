import assert from 'node:assert/strict';
import test from 'node:test';
import type { ArshadExtractedQuestion } from '../../data/arshad/arshad_1264_q_types.ts';
import {
  computeNetPercent,
  filterArshadBank,
  findSimilarQuestions,
  getTopRecurringTopics,
  gradeCustomExam,
  pickCustomExamSet,
} from './custom_exam.ts';
import { getArshadSolutionPresentation } from './arshad_1264_engine.ts';

function mockQ(overrides: Partial<ArshadExtractedQuestion> & Pick<ArshadExtractedQuestion, 'id'>): ArshadExtractedQuestion {
  return {
    missionId: 'k1405_geotech',
    year: 1405,
    bookletCode: '132A',
    questionNumber: 60,
    subjectId: 'geotech',
    pdfPage: 10,
    promptFa: 'تنش مؤثر خاک اشباع',
    promptEn: 'Effective stress in saturated soil',
    optionsFa: ['الف', 'ب', 'ج', 'د'],
    optionsEn: ['A', 'B', 'C', 'D'],
    correctChoice: 2,
    solutionFa: 'حل تشریحی',
    solutionEn: 'Worked solution',
    examTipFa: 'نکته',
    examTipEn: 'Tip',
    facultyId: 'fac03',
    lessonId: 'l_eff_stress',
    facultyNameFa: 'ژئوتکنیک',
    facultyNameEn: 'Geotech',
    lessonTitleFa: 'تنش مؤثر',
    lessonTitleEn: 'Effective Stress',
    availableLanguages: ['fa'],
    translationStatus: 'fa_only',
    keyAlignmentStatus: 'matched_final',
    ...overrides,
  };
}

const POOL: ArshadExtractedQuestion[] = [
  mockQ({ id: 'q1', year: 1405, subjectId: 'geotech', lessonId: 'l_eff_stress', keyAlignmentStatus: 'matched_final' }),
  mockQ({ id: 'q2', year: 1403, subjectId: 'geotech', lessonId: 'l_eff_stress', keyAlignmentStatus: 'matched_preliminary' }),
  mockQ({ id: 'q3', year: 1399, subjectId: 'solids', lessonId: 'l_mohr', lessonTitleFa: 'دایره مور', promptFa: 'تنش برشی و دایره مور', keyAlignmentStatus: 'solved_from_booklet' }),
  mockQ({ id: 'q4', year: 1404, subjectId: 'geotech', lessonId: 'l_consol', lessonTitleFa: 'تحکیم رس', keyAlignmentStatus: 'matched_final' }),
];

test('filterArshadBank handles cross-year, subject, key provenance, and Persian search', () => {
  const bySearch = filterArshadBank(POOL, {
    years: [],
    subjects: [],
    keyStatus: 'all',
    lessonId: null,
    query: 'مور',
  });
  assert.deepEqual(bySearch.map((q) => q.id), ['q3']);

  const byKey = filterArshadBank(POOL, {
    years: [1405, 1404],
    subjects: ['geotech'],
    keyStatus: 'matched_final',
    lessonId: null,
    query: '',
  });
  assert.deepEqual(byKey.map((q) => q.id), ['q1', 'q4']);
});

test('pickCustomExamSet clamps safely and gradeCustomExam calculates exact 3:1 net % and timing/blanks', () => {
  const set = pickCustomExamSet(POOL, 10, 42);
  assert.equal(set.length, 4);

  assert.equal(computeNetPercent(2, 1, 4, true), 41.7);
  assert.equal(computeNetPercent(2, 1, 4, false), 50);

  const report = gradeCustomExam(
    POOL.slice(0, 3),
    { q1: 2, q2: 1, q3: undefined },
    { q1: 40_000, q2: 80_000, q3: 10_000 },
    true
  );
  assert.equal(report.correct, 1);
  assert.equal(report.wrong, 1);
  assert.equal(report.blank, 1);
  assert.equal(report.netPercent, 22.2);
  assert.equal(report.avgSecondsPerAnswered, 60);
  assert.equal(report.slowestQuestionId, 'q2');
  assert.deepEqual(report.blankQuestionIds, ['q3']);
  assert.deepEqual(report.wrongQuestionIds, ['q2']);
});

test('findSimilarQuestions and getTopRecurringTopics prioritize real lesson frequency', () => {
  const sim = findSimilarQuestions(POOL[0], POOL, 2);
  assert.equal(sim[0]?.id, 'q2'); // same lesson, different year
  assert.equal(sim[1]?.id, 'q4'); // same subject

  const topics = getTopRecurringTopics(POOL, 3);
  assert.equal(topics[0]?.lessonId, 'l_eff_stress');
  assert.equal(topics[0]?.count, 2);
});

test('gradeCustomExam excludes disputed audit items (q_1405_65, q_1405_68) from negative marking', () => {
  const mixed = [
    mockQ({ id: 'q1', correctChoice: 2 }),
    mockQ({ id: 'q_1405_65', questionNumber: 65, correctChoice: 4 }),
    mockQ({ id: 'q_1405_68', questionNumber: 68, correctChoice: 2 }),
  ];
  const report = gradeCustomExam(
    mixed,
    { q1: 2, q_1405_65: 1, q_1405_68: 3 },
    { q1: 20_000, q_1405_65: 30_000, q_1405_68: 25_000 },
    true
  );
  assert.equal(report.total, 1);
  assert.equal(report.correct, 1);
  assert.equal(report.wrong, 0);
  assert.equal(report.disputed, 2);
  assert.deepEqual(report.disputedQuestionIds, ['q_1405_65', 'q_1405_68']);
  assert.equal(report.netPercent, 100);
});

test('getArshadSolutionPresentation forces RTL and Persian fallback flag when EN mode lacks English translation', () => {
  const faOnly = getArshadSolutionPresentation(
    {
      solutionFa: 'محاسبهٔ تنش مؤثر در خاک اشباع.',
      solutionEn: 'محاسبهٔ تنش مؤثر در خاک اشباع.',
      examTipFa: 'واحد kPa را کنترل کنید.',
      examTipEn: 'واحد kPa را کنترل کنید.',
      translationStatus: 'fa_only',
    },
    false
  );
  assert.equal(faOnly.dir, 'rtl');
  assert.equal(faOnly.isPersianFallback, true);

  const realBilingual = getArshadSolutionPresentation(
    {
      solutionFa: 'محاسبهٔ تنش مؤثر.',
      solutionEn: 'Compute effective stress from total stress minus pore pressure.',
      examTipFa: 'نکته.',
      examTipEn: 'Verify kPa units.',
      translationStatus: 'bilingual',
    },
    false
  );
  assert.equal(realBilingual.dir, 'ltr');
  assert.equal(realBilingual.isPersianFallback, false);
});
