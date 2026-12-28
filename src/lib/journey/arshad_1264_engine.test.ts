import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ARSHAD_1264_EXAMS,
  ARSHAD_1264_SUBDISCIPLINES,
  ARSHAD_1264_SUBJECTS,
  getArshadExamByYear,
} from '../../data/arshad/arshad_1264_exams';
import {
  ARSHAD_1264_MISSIONS,
  ARSHAD_1264_QUESTIONS,
  getArshadQuestionsByYear,
} from '../../data/arshad/arshad_1264_questions';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { loadMission } from './missions';
import {
  computeSanjeshPercent,
  formatCountdown,
  getArchiveSummaryStats,
  getBestAttemptByYear,
  getExtractedTimedDurationSeconds,
  getRecommendedDurationSeconds,
  gradeArshadExam,
  gradeArshadExtractedExam,
  validateArshadDraft,
  validateArshadHistory,
  type ArshadAnswerMap,
  type ArshadAttemptRecord,
} from './arshad_1264_engine';

test('Arshad 1264 archive includes all 12 years (1405 down to 1394) with verified keys and contiguous subject ranges', () => {
  assert.deepEqual(
    ARSHAD_1264_EXAMS.map((e) => e.year),
    [1405, 1404, 1403, 1402, 1401, 1400, 1399, 1398, 1397, 1396, 1395, 1394]
  );

  const summary = getArchiveSummaryStats();
  assert.equal(summary.totalBooklets, 12);
  assert.equal(summary.totalQuestions, 750 + 6 * 135);
  assert.equal(summary.totalKeyedQuestions, 1560);
  assert.equal(summary.nativeExtractedCount, 1560);

  for (const exam of ARSHAD_1264_EXAMS) {
    assert.equal(
      exam.answerKey.length,
      exam.totalQuestions,
      `Answer key length mismatch for year ${exam.year}`
    );

    for (let i = 0; i < exam.answerKey.length; i += 1) {
      const k = exam.answerKey[i];
      assert.ok(k === 1 || k === 2 || k === 3 || k === 4, `Invalid key at ${exam.year} Q${i + 1}: ${k}`);
    }

    assert.equal(exam.subjects.length, ARSHAD_1264_SUBJECTS.length, `Expected 6 subjects for ${exam.year}`);
    let expectedNext = 1;
    for (const slice of exam.subjects) {
      assert.equal(slice.from, expectedNext, `Gap/overlap in ${exam.year} at ${slice.subjectId}`);
      assert.ok(slice.to >= slice.from, `Invalid range in ${exam.year} for ${slice.subjectId}`);
      assert.ok(
        slice.pdfPage >= 1 && slice.pdfPage <= exam.bookletPages,
        `Out-of-bounds pdfPage in ${exam.year} for ${slice.subjectId}: ${slice.pdfPage}`
      );
      expectedNext = slice.to + 1;
    }
    assert.equal(expectedNext - 1, exam.totalQuestions, `Subject ranges do not sum to total for ${exam.year}`);
  }
});

test('All 24 official Sanjesh booklet and answer-key PDFs resolve to the media repo', () => {
  // Heavy media lives in mehvarrah/daneshkade-omran-media under aistudio/;
  // the build rewrites /assets/aistudio/… to that CDN base (vite.config.ts),
  // so the local public/ copies must NOT come back into the main repo.
  const urls = new Set<string>();
  for (const exam of ARSHAD_1264_EXAMS) {
    for (const url of [exam.bookletPdfUrl, exam.keyPdfUrl]) {
      assert.ok(url.startsWith('/assets/aistudio/') && url.endsWith('.pdf'), `Unexpected asset path: ${url}`);
      urls.add(url);
      const diskPath = path.join(process.cwd(), 'public', url.replace(/^\//, ''));
      assert.equal(fs.existsSync(diskPath), false, `Heavy PDF must stay in the media repo, not on disk: ${diskPath}`);
    }
  }
  assert.equal(urls.size, 24, 'Expected 24 distinct booklet/key PDFs');
});

test('Sanjesh 3:1 negative marking formula handles perfect, blank, all-wrong, and mixed cases accurately', () => {
  assert.equal(computeSanjeshPercent(10, 0, 10), 100);
  assert.equal(computeSanjeshPercent(0, 0, 10), 0);
  assert.equal(computeSanjeshPercent(0, 10, 10), -33.33);
  assert.equal(computeSanjeshPercent(1, 3, 10), 0);
  assert.equal(computeSanjeshPercent(3, 3, 10), 20);
  assert.equal(computeSanjeshPercent(10, 6, 20), 40);
});

test('Full-exam grading computes exact subject percentages, weighted sub-discipline averages, and wrong IDs', () => {
  const exam1405 = getArshadExamByYear(1405);
  assert.ok(exam1405);

  // Perfect score test
  const perfectAnswers: ArshadAnswerMap = {};
  exam1405.answerKey.forEach((choice, idx) => {
    if (choice !== null) perfectAnswers[idx + 1] = choice;
  });
  const perfectReport = gradeArshadExam(exam1405, perfectAnswers, 'all');
  assert.equal(perfectReport.overallPercent, 100);
  assert.equal(perfectReport.correct, 110);
  assert.equal(perfectReport.wrong, 0);
  assert.equal(perfectReport.blank, 0);
  assert.equal(perfectReport.wrongQuestionIds.length, 0);
  assert.equal(perfectReport.subdisciplines.length, ARSHAD_1264_SUBDISCIPLINES.length);
  for (const sub of perfectReport.subdisciplines) {
    assert.equal(sub.weightedPercent, 100);
  }

  // Mixed score test: English 100% (Q1-25), Solids 100% (Q41-55), 3 wrong in Math (Q26-28), rest blank
  const mixed: ArshadAnswerMap = {};
  for (let q = 1; q <= 25; q += 1) mixed[q] = exam1405.answerKey[q - 1]!;
  for (let q = 41; q <= 55; q += 1) mixed[q] = exam1405.answerKey[q - 1]!;
  for (let q = 26; q <= 28; q += 1) {
    const key = exam1405.answerKey[q - 1]!;
    mixed[q] = (key === 4 ? 1 : key + 1) as 1 | 2 | 3 | 4;
  }

  const mixedReport = gradeArshadExam(exam1405, mixed, 'all');
  assert.equal(mixedReport.correct, 40);
  assert.equal(mixedReport.wrong, 3);
  assert.equal(mixedReport.blank, 67);
  // (3 * 40 - 3) / (3 * 110) * 100 = 117 / 330 * 100 = 35.45%
  assert.equal(mixedReport.overallPercent, 35.45);
  assert.deepEqual(mixedReport.wrongQuestionIds, ['arshad-1405-q26', 'arshad-1405-q27', 'arshad-1405-q28']);

  const mathScore = mixedReport.subjects.find((s) => s.subjectId === 'math');
  assert.ok(mathScore);
  // 0 correct, 3 wrong out of 15 -> -3 / 45 * 100 = -6.67%
  assert.equal(mathScore.percent, -6.67);

  // Structures weights: english=1 (100), math=2 (-6.67), solids=3 (100), geotech=1 (0), fluids=1 (0), design=4 (0)
  // Weighted avg = (100 - 13.34 + 300) / 12 = 386.66 / 12 = 32.22%
  const structures = mixedReport.subdisciplines.find((s) => s.id === 'structures');
  assert.ok(structures);
  assert.equal(structures.weightedPercent, 32.22);
});

test('Single-subject practice mode grades only the selected subject slice and computes proportional duration', () => {
  const exam1404 = getArshadExamByYear(1404);
  assert.ok(exam1404);

  const answers: ArshadAnswerMap = {
    1: exam1404.answerKey[0]!, // Outside 'geotech', must be ignored
    56: exam1404.answerKey[55]!, // Correct in geotech (56..70)
    57: exam1404.answerKey[56]!, // Correct in geotech
    58: ((exam1404.answerKey[57]! % 4) + 1) as 1 | 2 | 3 | 4, // Wrong in geotech
  };

  const report = gradeArshadExam(exam1404, answers, 'geotech');
  assert.equal(report.total, 15);
  assert.equal(report.correct, 2);
  assert.equal(report.wrong, 1);
  assert.equal(report.blank, 12);
  // (6 - 1) / 45 * 100 = 11.11%
  assert.equal(report.overallPercent, 11.11);
  assert.equal(report.subjects.length, 1);
  assert.equal(getRecommendedDurationSeconds(exam1404, 'all'), 220 * 60);
  assert.equal(getRecommendedDurationSeconds(exam1404, 'geotech'), 30 * 60);
});

test('Countdown formatting, history best-score ranking, and schema guards work reliably', () => {
  assert.equal(formatCountdown(220 * 60, false), '03:40:00');
  assert.equal(formatCountdown(220 * 60, true), '۰۳:۴۰:۰۰');
  assert.equal(formatCountdown(65, false), '01:05');
  assert.equal(formatCountdown(-10, false), '00:00');

  const sampleHistory: ArshadAttemptRecord[] = [
    {
      id: 'a1',
      year: 1405,
      scopeSubjectId: 'math',
      completedAt: '2026-12-23T01:00:00Z',
      elapsedSeconds: 600,
      total: 15,
      correct: 12,
      wrong: 0,
      blank: 3,
      overallPercent: 80,
      subjectPercents: { math: 80 },
    },
    {
      id: 'a2',
      year: 1405,
      scopeSubjectId: 'all',
      completedAt: '2026-12-23T02:00:00Z',
      elapsedSeconds: 5000,
      total: 110,
      correct: 55,
      wrong: 9,
      blank: 46,
      overallPercent: 47.27,
      subjectPercents: { english: 50, math: 40 },
    },
  ];
  assert.equal(validateArshadHistory(sampleHistory).length, 2);
  assert.equal(validateArshadHistory([{ broken: true }]).length, 0);

  // Full exam attempt takes precedence over single-subject attempt in best-by-year summary
  const best = getBestAttemptByYear(sampleHistory);
  assert.equal(best[1405]?.id, 'a2');

  assert.equal(validateArshadDraft({ year: 1393, answers: {} }), null);
  assert.ok(
    validateArshadDraft({
      year: 1405,
      scopeSubjectId: 'all',
      answers: { '1': 2 },
      flagged: [1],
      remainingSeconds: 13200,
      updatedAt: '2026-12-23T02:00:00Z',
    })
  );
});

test('All 1,560 extracted Konkoor questions across 12 years match keys, sequential numbering, subject slices, and unique options', () => {
  assert.equal(ARSHAD_1264_QUESTIONS.length, 1560);
  const ids = new Set<string>();

  for (const exam of ARSHAD_1264_EXAMS) {
    const byYear = getArshadQuestionsByYear(exam.year);
    assert.equal(
      byYear.length,
      exam.totalQuestions,
      `Expected ${exam.totalQuestions} extracted questions for year ${exam.year}, got ${byYear.length}`
    );

    // Check exact sequential numbering 1..totalQuestions with zero duplicates/gaps
    for (let idx = 0; idx < exam.totalQuestions; idx += 1) {
      assert.equal(
        byYear[idx].questionNumber,
        idx + 1,
        `Sequence mismatch in ${exam.year} at index ${idx}: got Q${byYear[idx].questionNumber}`
      );
    }

    for (const slice of exam.subjects) {
      const expectedSliceCount = slice.to - slice.from + 1;
      const inSlice = byYear.filter((q) => q.subjectId === slice.subjectId);
      assert.equal(
        inSlice.length,
        expectedSliceCount,
        `Expected ${expectedSliceCount} questions for ${exam.year}/${slice.subjectId}, got ${inSlice.length}`
      );
      for (const q of inSlice) {
        assert.ok(!ids.has(q.id), `Duplicate question ID: ${q.id}`);
        ids.add(q.id);
        assert.equal(q.bookletCode, exam.bookletCode, `Booklet code mismatch on ${q.id}`);
        assert.ok(
          q.questionNumber >= slice.from && q.questionNumber <= slice.to,
          `Question ${q.id} number ${q.questionNumber} out of subject slice ${slice.from}..${slice.to}`
        );
        assert.ok(
          q.pdfPage >= 1 && q.pdfPage <= exam.bookletPages,
          `Out-of-bounds pdfPage on ${q.id}: ${q.pdfPage}`
        );
        if (q.figureBand) {
          assert.ok(
            q.figureBand[0] >= 0 && q.figureBand[1] <= 1 && q.figureBand[1] > q.figureBand[0],
            `Invalid figureBand on ${q.id}: ${JSON.stringify(q.figureBand)}`
          );
        }
        const officialKey = exam.answerKey[q.questionNumber - 1];
        assert.equal(
          q.correctChoice,
          officialKey,
          `Key mismatch on ${q.id} (year ${q.year} Q${q.questionNumber}): got ${q.correctChoice}, official Sanjesh key is ${officialKey}`
        );
        assert.ok(q.promptFa.trim().length > 5 && q.promptEn.trim().length > 5, `Empty prompt on ${q.id}`);
        assert.ok(q.solutionFa.trim().length > 15 && q.solutionEn.trim().length > 15, `Empty solution on ${q.id}`);
        assert.ok(q.examTipFa.trim().length > 5 && q.examTipEn.trim().length > 5, `Empty exam tip on ${q.id}`);
        assert.equal(q.optionsFa.length, 4, `Expected 4 optionsFa on ${q.id}`);
        assert.equal(q.optionsEn.length, 4, `Expected 4 optionsEn on ${q.id}`);
        assert.equal(
          new Set(q.optionsFa).size,
          4,
          `Duplicate optionsFa on ${q.id}: ${JSON.stringify(q.optionsFa)}`
        );
        assert.ok(q.optionsFa.every((opt) => opt.trim().length > 0), `Blank option on ${q.id}`);
      }
    }
  }
});

test('Every extracted Konkoor question maps to a real university faculty and lesson', () => {
  const facultyMap = new Map<string, (typeof UNIVERSITY_FACULTIES)[number]>(
    UNIVERSITY_FACULTIES.map((f) => [f.id, f])
  );

  for (const q of ARSHAD_1264_QUESTIONS) {
    const fac = facultyMap.get(q.facultyId);
    assert.ok(fac, `Unknown facultyId "${q.facultyId}" on ${q.id}`);
    const hasLesson = fac.subtopics.some((sub) => sub.id === q.lessonId);
    assert.ok(hasLesson, `Unknown lessonId "${q.lessonId}" in faculty "${q.facultyId}" on ${q.id}`);
  }
});

test('All 72 Konkoor Learning Journey missions load cleanly and cover all 1,560 questions', async () => {
  assert.equal(ARSHAD_1264_MISSIONS.length, 72);
  let totalMissionQuestions = 0;

  for (const spec of ARSHAD_1264_MISSIONS) {
    totalMissionQuestions += spec.questionIds.length;
    for (const fa of [true, false]) {
      const mission = await loadMission(spec.id, fa);
      assert.equal(
        mission.questions.length,
        spec.questionIds.length,
        `Expected ${spec.questionIds.length} questions in mission ${spec.id}`
      );
      assert.ok(mission.questions.length >= 15, `Expected full subject set (>=15 Qs) in ${spec.id}`);
      assert.ok(mission.notes.length >= 2, `Expected notes in mission ${spec.id}`);
      assert.ok(mission.worked && mission.worked.steps.length >= 1, `Expected worked example in ${spec.id}`);
      assert.ok(mission.lessonUrl.startsWith('/'), `Expected clean SPA route in ${spec.id}, got ${mission.lessonUrl}`);
      for (const q of mission.questions) {
        assert.ok(q.options && q.options.length === 4, `Expected 4 options in ${spec.id}`);
        assert.ok(q.answer >= 0 && q.answer <= 3, `Invalid zero-based answer index in ${spec.id}`);
        assert.ok(q.examBadge && q.examTip && q.lessonUrl && q.lessonLabel, `Missing metadata in ${spec.id}`);
      }
    }
  }

  assert.equal(totalMissionQuestions, 1560);
});

test('gradeArshadExtractedExam computes exact 3:1 negative marking and 7 M.Sc. weighted tracks on full 110-Q booklet', () => {
  const exam1405 = getArshadExamByYear(1405);
  assert.ok(exam1405);
  const qs = getArshadQuestionsByYear(1405);
  assert.equal(qs.length, 110);
  assert.equal(getExtractedTimedDurationSeconds(12), 25 * 60);

  // Answer first 60 correctly, next 30 wrong, last 20 blank
  const mixedAnswers: Record<string, 1 | 2 | 3 | 4> = {};
  qs.slice(0, 60).forEach((q) => {
    mixedAnswers[q.id] = q.correctChoice;
  });
  qs.slice(60, 90).forEach((q) => {
    mixedAnswers[q.id] = ((q.correctChoice % 4) + 1) as 1 | 2 | 3 | 4;
  });

  // Raw unexcluded grading mode verifies exact 110-question 3:1 math
  const rawReport = gradeArshadExtractedExam(exam1405, qs, mixedAnswers, 'all', { excludeDisputed: false });
  assert.equal(rawReport.total, 110);
  assert.equal(rawReport.correct, 60);
  assert.equal(rawReport.wrong, 30);
  assert.equal(rawReport.blank, 20);
  assert.equal(rawReport.disputedCount, 0);
  // (3*60 - 30) / (3*110) * 100 = 150 / 330 * 100 = 45.45%
  assert.equal(rawReport.overallPercent, 45.45);
  assert.equal(rawReport.subjects.length, 6);
  assert.equal(rawReport.subdisciplines.length, ARSHAD_1264_SUBDISCIPLINES.length);
  assert.equal(rawReport.wrongQuestionIds.length, 30);

  // Default fair grading mode excludes audit-flagged disputed items (q_1405_65, q_1405_68) from negative marking
  const fairReport = gradeArshadExtractedExam(exam1405, qs, mixedAnswers, 'all');
  assert.equal(fairReport.disputedCount, 2);
  assert.deepEqual(fairReport.disputedQuestionIds, ['q_1405_65', 'q_1405_68']);
  assert.equal(fairReport.total, 108);
  assert.equal(fairReport.correct, 60);
  assert.equal(fairReport.wrong, 28);
  assert.equal(fairReport.blank, 20);
  assert.ok(!fairReport.wrongQuestionIds.includes('arshad-1405-q65'));
  assert.ok(!fairReport.wrongQuestionIds.includes('arshad-1405-q68'));
  // (3*60 - 28) / (3*108) * 100 = 152 / 324 * 100 = 46.91%
  assert.equal(fairReport.overallPercent, 46.91);

  // Single-subject slice (Math = 15 questions, zero disputed items)
  const mathOnly = gradeArshadExtractedExam(exam1405, qs, mixedAnswers, 'math');
  assert.equal(mathOnly.total, 15);
  assert.equal(mathOnly.disputedCount, 0);
  assert.equal(mathOnly.subjects.length, 1);
  assert.equal(mathOnly.subjects[0].subjectId, 'math');
});

test('1394–1399 full 135-question extracted booklets grade accurately and nullable-key exclusion remains safe', () => {
  for (const year of [1399, 1398, 1397, 1396, 1395, 1394] as const) {
    const exam = getArshadExamByYear(year);
    assert.ok(exam, `Missing exam ${year}`);
    assert.equal(exam.keyStatus, 'solved_from_booklet');

    const qs = getArshadQuestionsByYear(year);
    assert.equal(qs.length, 135, `Expected 135 extracted questions for ${year}`);

    const perfectExtracted: Record<string, 1 | 2 | 3 | 4> = {};
    for (const q of qs) perfectExtracted[q.id] = q.correctChoice;

    const report = gradeArshadExtractedExam(exam, qs, perfectExtracted, 'all');
    assert.equal(report.total, 135);
    assert.equal(report.correct, 135);
    assert.equal(report.wrong, 0);
    assert.equal(report.blank, 0);
    assert.equal(report.overallPercent, 100);
    for (const sub of report.subdisciplines) {
      assert.equal(sub.weightedPercent, 100, `Track ${sub.id} mismatch in ${year}`);
    }
  }

  // Verify gradeArshadExam still safely excludes null keys if a partial-key exam is ever passed
  const exam1399 = getArshadExamByYear(1399)!;
  const syntheticPartial = {
    ...exam1399,
    answerKey: exam1399.answerKey.map((k, idx) => (idx < 100 ? k : null)),
  };
  const answers: ArshadAnswerMap = {};
  syntheticPartial.answerKey.forEach((choice, idx) => {
    answers[idx + 1] = choice ?? 1;
  });
  const partialReport = gradeArshadExam(syntheticPartial, answers, 'all');
  assert.equal(partialReport.total, 100);
  assert.equal(partialReport.unkeyedCount, 35);
  assert.equal(partialReport.correct, 100);
  assert.equal(partialReport.wrong, 0);
  assert.equal(partialReport.overallPercent, 100);
});


