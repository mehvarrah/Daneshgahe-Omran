import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ARSHAD_1264_EXAMS, getArshadExamByYear } from '../../data/arshad/arshad_1264_exams';
import { ARSHAD_1264_QUESTIONS } from '../../data/arshad/arshad_1264_questions';
import {
  ARSHAD_SUBJECT_FACULTY_BRIDGE,
  CM_PILOT_AUDIT_ITEMS,
} from '../../data/arshad/arshad_1264_audit_catalog';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { missionIds } from './missions';
import {
  addAuditReviewNote,
  getExamSubjectBridgeCards,
  getScientificAuditStatusForQuestion,
  getYearBridgeProgress,
  makeBridgeEntryKey,
  recordPdfBookletJourneySession,
  removeAuditReviewNote,
  runFullArshadScientificAudit,
  validateArshadBridgeStore,
  validateAuditReviewNotes,
} from './arshad_scientific_audit';

describe('Phase 7 Arshad 1264 Scientific Audit & 1394–1399 Faculty/Journey Bridge', () => {
  it('audits all 750 questions (1400–1405) with zero key mismatches and honest language status', () => {
    const report = runFullArshadScientificAudit();

    assert.equal(report.overall1400_1405.totalClaimed, 750);
    assert.equal(report.overall1400_1405.extractedCount, 750);
    assert.equal(report.overall1400_1405.keyMismatchCount, 0);
    assert.equal(report.overall1400_1405.outOfRangePageCount, 0);
    assert.equal(report.overall1400_1405.invalidOptionsCount, 0);
    assert.equal(report.overall1400_1405.keyMatchedFinal, 220);
    assert.equal(report.overall1400_1405.keyMatchedPreliminary, 530);
    assert.equal(
      report.overall1400_1405.keyMatchedFinal + report.overall1400_1405.keyMatchedPreliminary,
      750
    );

    // Honest translation audit: 750/750 solutions are Persian text (0 true bilingual solutions)
    assert.equal(report.overall1400_1405.copiedSolutionEnCount, 750);
    assert.equal(report.overall1400_1405.faOnlyCount, 590);
    assert.equal(report.overall1400_1405.enStemFaSolutionCount, 160);
    assert.equal(report.overall1400_1405.bilingualCount, 0);
  });

  it('strictly separates key alignment from scientific verification (1405 Geotech pilot: 15 reviewed, 13 verified, 2 discrepancies, 735 remaining)', () => {
    const report = runFullArshadScientificAudit();

    assert.equal(report.pilotSummary.total, 15);
    assert.equal(report.pilotSummary.reviewed, 15);
    assert.equal(report.pilotSummary.verified, 13);
    assert.equal(report.pilotSummary.discrepancyFlagged, 2);
    assert.equal(report.pilotSummary.remaining, 0);
    assert.equal(report.overall1400_1405.scientificallyReviewed, 15);
    assert.equal(report.overall1400_1405.scientificallyVerified, 13);
    assert.equal(report.overall1400_1405.discrepancyFlagged, 2);
    assert.equal(report.overall1400_1405.scientificallyRemaining, 735);

    const flaggedIds = report.pilotItems
      .filter((i) => i.scientificStatus === 'discrepancy_flagged')
      .map((i) => i.questionId);
    assert.deepEqual(flaggedIds, ['q_1405_65', 'q_1405_68']);

    // Every pilot item matches live official Sanjesh key and has all mandatory fields
    for (const item of report.pilotItems) {
      assert.equal(item.liveKeyMatchesOfficial, true, `${item.questionId} key mismatch`);
      assert.equal(item.optionsCount, 4);
      assert.ok(item.independentCalculationFa.length > 30);
      assert.ok(item.units.length > 0);
      assert.ok(item.targetSeconds >= 30);
      assert.ok(item.lessonUrl.includes(item.facultyId));
      assert.ok(item.formulas.length > 0);
      for (const f of item.formulas) {
        assert.ok(f.title.trim().length > 2, `Missing formula title for ${f.id}`);
      }
      if (item.scientificStatus === 'discrepancy_flagged') {
        assert.ok(item.discrepancyRefFa && item.discrepancyRefFa.length > 10);
        assert.ok(item.discrepancyReasonFa && item.discrepancyReasonFa.length > 20);
      }
    }

    // Critical Phase 7 invariant: presence of solutionFa NEVER grants scientific verification
    const unreviewedSample = ARSHAD_1264_QUESTIONS.find((q) => q.id === 'q_1404_60');
    assert.ok(unreviewedSample && unreviewedSample.solutionFa.length > 20);
    const lookup = getScientificAuditStatusForQuestion('q_1404_60');
    assert.equal(lookup.scientificStatus, 'unreviewed');
    assert.equal(lookup.auditItem, null);
  });

  it('audits all 12 years (1,560 questions) honestly and verifies every Faculty, Lesson, Formula & Learning Journey link exists', () => {
    const report = runFullArshadScientificAudit();
    assert.equal(report.overall1394_1399.totalBookletQuestions, 810);
    assert.equal(report.overall1394_1399.keyedInPdf, 810);
    assert.equal(report.overall1394_1399.missingInPdf, 0);
    assert.equal(report.overall1394_1399.extractedTextCount, 810);
    assert.equal(report.overall1394_1399.connectedSubjectsCount, 36);
    assert.equal(report.overallAll12Years.totalQuestions, 1560);
    assert.equal(report.overallAll12Years.extractedCount, 1560);
    assert.equal(report.overallAll12Years.keyMatchedFinal, 220);
    assert.equal(report.overallAll12Years.keyMatchedPreliminary, 530);
    assert.equal(report.overallAll12Years.keySolvedFromBooklet, 810);
    assert.equal(report.overallAll12Years.keyMismatchCount, 0);
    assert.equal(report.overallAll12Years.scientificallyReviewed, 15);
    assert.equal(report.overallAll12Years.scientificallyVerified, 13);
    assert.equal(report.overallAll12Years.discrepancyFlagged, 2);
    assert.equal(report.overallAll12Years.scientificallyRemaining, 1545);
    assert.equal(report.perYear.length, 12);

    const facMap = new Map(UNIVERSITY_FACULTIES.map((f) => [f.id, f]));
    const missionSet = new Set(missionIds);
    const formulaSet = new Set(KONKOOR_FORMULAS.map((f) => f.id));

    for (const bridge of Object.values(ARSHAD_SUBJECT_FACULTY_BRIDGE)) {
      const primaryFac = facMap.get(bridge.primaryFacultyId as never);
      assert.ok(primaryFac, `Missing faculty ${bridge.primaryFacultyId}`);
      assert.ok(
        primaryFac.subtopics.some((s) => s.id === bridge.primaryLessonId),
        `Missing primary lesson ${bridge.primaryLessonId}`
      );
      assert.ok(
        missionSet.has(bridge.coreJourneyMissionId),
        `Missing core journey mission ${bridge.coreJourneyMissionId}`
      );
      assert.ok(
        missionSet.has(bridge.konkoorPracticeMissionId),
        `Missing konkoor mission ${bridge.konkoorPracticeMissionId}`
      );
      for (const sec of bridge.secondaryLinks) {
        const secFac = facMap.get(sec.facultyId as never);
        assert.ok(secFac, `Missing secondary faculty ${sec.facultyId}`);
        assert.ok(
          secFac.subtopics.some((s) => s.id === sec.lessonId),
          `Missing secondary lesson ${sec.lessonId}`
        );
      }
      for (const fid of bridge.formulaIds) {
        assert.ok(formulaSet.has(fid), `Missing formula ${fid}`);
      }
    }

    for (const item of CM_PILOT_AUDIT_ITEMS) {
      const fac = facMap.get(item.facultyId as never);
      assert.ok(fac?.subtopics.some((s) => s.id === item.lessonId));
      for (const fid of item.relatedFormulaIds) {
        assert.ok(formulaSet.has(fid), `Missing pilot formula ${fid}`);
      }
    }

    // Verify every 1394–1399 year produces 6 complete Faculty & Journey bridge cards
    for (const year of [1399, 1398, 1397, 1396, 1395, 1394] as const) {
      const exam = getArshadExamByYear(year);
      assert.ok(exam);
      const cards = getExamSubjectBridgeCards(exam);
      assert.equal(cards.length, 6);
      const totalFromCards = cards.reduce((acc, c) => acc + c.totalCount, 0);
      assert.equal(totalFromCards, exam.totalQuestions);
      for (const card of cards) {
        assert.ok(card.primaryLessonUrl.includes(card.primaryFacultyId));
        assert.ok(card.primaryLessonUrl.includes(card.primaryLessonId));
        assert.ok(card.coreJourneyTitleFa.length > 0);
        assert.ok(card.konkoorPracticeTitleFa.length > 0);
      }
    }
    assert.equal(ARSHAD_1264_EXAMS.length, 12);
  });

  it('validates and persists reviewer audit notes and 1394–1399 learning journey bridge progress', () => {
    const notesAfterAdd = addAuditReviewNote([], {
      questionId: 'q_1405_65',
      year: 1405,
      questionNumber: 65,
      category: 'errata',
      bookletRef: 'دفترچه 132A · ص ۱۵ · شکل ۶۵',
      note: 'در برچسب شکل c_u=6 چاپ شده که برای کلید ۲٫۱۵ باید ۶۰ باشد.',
    });
    assert.equal(notesAfterAdd.length, 1);
    assert.equal(validateAuditReviewNotes(notesAfterAdd).length, 1);
    assert.deepEqual(validateAuditReviewNotes({ bad: true }), []);

    const notesAfterRemove = removeAuditReviewNote(notesAfterAdd, notesAfterAdd[0].id);
    assert.equal(notesAfterRemove.length, 0);

    let store = validateArshadBridgeStore({ entries: {} });
    store = recordPdfBookletJourneySession(store, {
      year: 1399,
      subjectId: 'geotech',
      mode: 'pdf_study',
    });
    store = recordPdfBookletJourneySession(store, {
      year: 1399,
      subjectId: 'geotech',
      mode: 'timed_exam',
      percent: 66.67,
    });
    store = recordPdfBookletJourneySession(store, {
      year: 1399,
      subjectId: 'solids',
      mode: 'timed_exam',
      percent: 40,
    });

    const key = makeBridgeEntryKey(1399, 'geotech');
    assert.equal(store.entries[key]?.practicedCount, 2);
    assert.equal(store.entries[key]?.bestPercent, 66.67);
    assert.deepEqual(getYearBridgeProgress(store, 1399), {
      completedSubjects: 2,
      totalSubjects: 6,
    });
    assert.deepEqual(validateArshadBridgeStore('corrupted'), { entries: {} });
  });
});
