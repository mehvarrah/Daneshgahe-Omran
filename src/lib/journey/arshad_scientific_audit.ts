import { journeyKey } from '../../platform/storage/journey_sync_store';
import { z } from 'zod';
import {
  ARSHAD_1264_EXAMS,
  type ArshadChoice,
  type ArshadExamYear,
  type ArshadSubjectId,
} from '../../data/arshad/arshad_1264_exams';
import {
  ARSHAD_1264_QUESTION_MAP,
  ARSHAD_1264_QUESTIONS,
} from '../../data/arshad/arshad_1264_questions';
import {
  ARSHAD_SUBJECT_FACULTY_BRIDGE,
  CM_PILOT_AUDIT_ITEMS,
  CM_PILOT_PACKAGE_META,
  type ArshadKeyAlignmentStatus,
  type ArshadScientificStatus,
  type ScientificAuditItem,
} from '../../data/arshad/arshad_1264_audit_catalog';
import type { Pair } from '../../data/journey';
import { KONKOOR_FORMULAS } from '../../data/konkoor_reverse/formulas';
import { UNIVERSITY_FACULTIES } from '../../data/university_faculties';
import { buildCleanPath } from '../routing/hash_route';
import { getSafe, saveValidatedJson } from '../../platform/storage/safe_storage';
import { missionTitle } from './missions';

export const AUDIT_NOTES_STORAGE_KEY = 'omran_arshad_audit_notes_v1';
export const ARSHAD_BRIDGE_STORAGE_KEY = 'omran_journey_arshad_bridge_v1';

const FACULTY_MAP = new Map<string, (typeof UNIVERSITY_FACULTIES)[number]>(
  UNIVERSITY_FACULTIES.map((f) => [f.id, f])
);
const SUBTOPIC_MAP = new Map<
  string,
  {
    faculty: (typeof UNIVERSITY_FACULTIES)[number];
    subtopic: (typeof UNIVERSITY_FACULTIES)[number]['subtopics'][number];
  }
>(
  UNIVERSITY_FACULTIES.flatMap((f) =>
    f.subtopics.map((s) => [`${f.id}:${s.id}`, { faculty: f, subtopic: s }] as const)
  )
);
const FORMULA_MAP = new Map(KONKOOR_FORMULAS.map((f) => [f.id, f]));
const PILOT_AUDIT_BY_ID = new Map<string, ScientificAuditItem>(
  CM_PILOT_AUDIT_ITEMS.map((item) => [item.questionId, item])
);

export interface EnrichedPilotAuditItem extends ScientificAuditItem {
  readonly promptFa: string;
  readonly liveBankKey: ArshadChoice | null;
  readonly liveOfficialKey: ArshadChoice | null;
  readonly liveKeyMatchesOfficial: boolean;
  readonly lessonUrl: string;
  readonly facultyCode: string;
  readonly facultyTitleFa: string;
  readonly facultyTitleEn: string;
  readonly lessonTitleFa: string;
  readonly lessonTitleEn: string;
  readonly formulas: readonly {
    readonly id: string;
    readonly title: string;
    readonly latex: string;
  }[];
}

export interface ArshadYearAuditRow {
  readonly year: ArshadExamYear['year'];
  readonly bookletCode: string;
  readonly keyStatus: ArshadExamYear['keyStatus'];
  readonly totalQuestions: number;
  readonly keyedInPdf: number;
  readonly missingInPdf: number;
  readonly extractedCount: number;
  readonly keyMismatchCount: number;
  readonly scientificallyReviewed: number;
  readonly scientificallyVerified: number;
  readonly discrepancyFlagged: number;
  readonly scientificallyRemaining: number;
  readonly facultyConnectedSubjects: number;
  readonly hasExtractedText: boolean;
}

export interface FullArshadScientificAuditReport {
  readonly pilotMeta: typeof CM_PILOT_PACKAGE_META;
  readonly pilotSummary: {
    readonly total: number;
    readonly reviewed: number;
    readonly verified: number;
    readonly discrepancyFlagged: number;
    readonly remaining: number;
  };
  readonly overall1400_1405: {
    readonly totalClaimed: number;
    readonly extractedCount: number;
    readonly keyMatchedFinal: number;
    readonly keyMatchedPreliminary: number;
    readonly keyMismatchCount: number;
    readonly outOfRangePageCount: number;
    readonly invalidOptionsCount: number;
    readonly figureTaggedCount: number;
    readonly scientificallyReviewed: number;
    readonly scientificallyVerified: number;
    readonly discrepancyFlagged: number;
    readonly scientificallyRemaining: number;
    readonly copiedSolutionEnCount: number;
    readonly faOnlyCount: number;
    readonly enStemFaSolutionCount: number;
    readonly bilingualCount: number;
  };
  readonly overall1394_1399: {
    readonly totalBookletQuestions: number;
    readonly keyedInPdf: number;
    readonly missingInPdf: number;
    readonly extractedTextCount: number;
    readonly connectedSubjectsCount: number;
  };
  readonly overallAll12Years: {
    readonly totalQuestions: number;
    readonly extractedCount: number;
    readonly keyMatchedFinal: number;
    readonly keyMatchedPreliminary: number;
    readonly keySolvedFromBooklet: number;
    readonly keyMismatchCount: number;
    readonly outOfRangePageCount: number;
    readonly invalidOptionsCount: number;
    readonly figureTaggedCount: number;
    readonly scientificallyReviewed: number;
    readonly scientificallyVerified: number;
    readonly discrepancyFlagged: number;
    readonly scientificallyRemaining: number;
    readonly copiedSolutionEnCount: number;
    readonly faOnlyCount: number;
    readonly enStemFaSolutionCount: number;
    readonly bilingualCount: number;
  };
  readonly perYear: readonly ArshadYearAuditRow[];
  readonly pilotItems: readonly EnrichedPilotAuditItem[];
}

export interface ArshadQuestionAuditLookup {
  readonly scientificStatus: ArshadScientificStatus;
  readonly auditItem: ScientificAuditItem | null;
}

/**
 * Strictly separates solution text presence from scientific verification:
 * Any question not present in the audited catalog returns `'unreviewed'`.
 */
export function getScientificAuditStatusForQuestion(
  questionId: string
): ArshadQuestionAuditLookup {
  const item = PILOT_AUDIT_BY_ID.get(questionId) ?? null;
  if (!item) {
    return { scientificStatus: 'unreviewed', auditItem: null };
  }
  return { scientificStatus: item.scientificStatus, auditItem: item };
}

export function getKeyAlignmentLabel(
  status: ArshadKeyAlignmentStatus,
  fa: boolean
): string {
  switch (status) {
    case 'matched_final':
      return fa ? 'منطبق با کلید نهایی سنجش' : 'Matched (Final Key)';
    case 'matched_preliminary':
      return fa ? 'منطبق با کلید اولیه سنجش' : 'Matched (Preliminary Key)';
    case 'solved_from_booklet':
      return fa ? 'حل‌شده از دفترچه رسمی' : 'Solved from Official Booklet';
    case 'mismatch':
      return fa ? 'مغایرت با کلید رسمی' : 'Key Mismatch';
    case 'missing_in_pdf':
      return fa ? 'کلید در PDF ثبت نشده' : 'Missing in PDF';
  }
}

export function getScientificStatusLabel(
  status: ArshadScientificStatus,
  fa: boolean
): string {
  switch (status) {
    case 'verified':
      return fa ? 'تأییدشدهٔ علمی' : 'Scientifically Verified';
    case 'discrepancy_flagged':
      return fa ? 'مغایرت علمی ثبت‌شده' : 'Scientific Discrepancy';
    case 'unreviewed':
      return fa ? 'در صف پایش علمی' : 'Pending Scientific Review';
  }
}

export function runFullArshadScientificAudit(): FullArshadScientificAuditReport {
  const examByYear = new Map(ARSHAD_1264_EXAMS.map((exam) => [exam.year, exam]));

  let keyMatchedFinal = 0;
  let keyMatchedPreliminary = 0;
  let keySolvedFromBooklet = 0;
  let keyMismatchCount = 0;
  let outOfRangePageCount = 0;
  let invalidOptionsCount = 0;
  let figureTaggedCount = 0;
  let copiedSolutionEnCount = 0;
  let faOnlyCount = 0;
  let enStemFaSolutionCount = 0;
  let bilingualCount = 0;

  let m1400ExtractedCount = 0;
  let m1400KeyMismatchCount = 0;
  let m1400OutOfRangePageCount = 0;
  let m1400InvalidOptionsCount = 0;
  let m1400FigureTaggedCount = 0;
  let m1400CopiedSolutionEnCount = 0;
  let m1400FaOnlyCount = 0;
  let m1400EnStemFaSolutionCount = 0;
  let m1400BilingualCount = 0;

  const extractedByYear = new Map<number, number>();
  const mismatchByYear = new Map<number, number>();

  for (const q of ARSHAD_1264_QUESTIONS) {
    const isModern = q.year >= 1400;
    if (isModern) m1400ExtractedCount += 1;
    extractedByYear.set(q.year, (extractedByYear.get(q.year) ?? 0) + 1);
    const exam = examByYear.get(q.year);
    const officialKey = exam?.answerKey[q.questionNumber - 1] ?? null;

    if (officialKey === q.correctChoice) {
      if (exam?.keyStatus === 'final') {
        keyMatchedFinal += 1;
      } else if (exam?.keyStatus === 'solved_from_booklet') {
        keySolvedFromBooklet += 1;
      } else {
        keyMatchedPreliminary += 1;
      }
    } else {
      keyMismatchCount += 1;
      if (isModern) m1400KeyMismatchCount += 1;
      mismatchByYear.set(q.year, (mismatchByYear.get(q.year) ?? 0) + 1);
    }

    if (!exam || q.pdfPage < 1 || q.pdfPage > exam.bookletPages) {
      outOfRangePageCount += 1;
      if (isModern) m1400OutOfRangePageCount += 1;
    }
    if (q.optionsFa.length !== 4 || q.optionsFa.some((opt) => !opt.trim())) {
      invalidOptionsCount += 1;
      if (isModern) m1400InvalidOptionsCount += 1;
    }
    if (q.figureBand) {
      figureTaggedCount += 1;
      if (isModern) m1400FigureTaggedCount += 1;
    }
    if (q.solutionEn.trim() === q.solutionFa.trim()) {
      copiedSolutionEnCount += 1;
      if (isModern) m1400CopiedSolutionEnCount += 1;
    }
    if (q.translationStatus === 'bilingual') {
      bilingualCount += 1;
      if (isModern) m1400BilingualCount += 1;
    } else if (q.translationStatus === 'en_stem_fa_solution') {
      enStemFaSolutionCount += 1;
      if (isModern) m1400EnStemFaSolutionCount += 1;
    } else {
      faOnlyCount += 1;
      if (isModern) m1400FaOnlyCount += 1;
    }
  }

  const pilotItems: EnrichedPilotAuditItem[] = CM_PILOT_AUDIT_ITEMS.map((item) => {
    const liveQ = ARSHAD_1264_QUESTION_MAP[item.questionId];
    const exam = examByYear.get(item.year);
    const liveOfficialKey = exam?.answerKey[item.questionNumber - 1] ?? null;
    const liveBankKey = liveQ?.correctChoice ?? null;
    const faculty = FACULTY_MAP.get(item.facultyId as never);
    const subEntry = SUBTOPIC_MAP.get(`${item.facultyId}:${item.lessonId}`);
    const formulas = item.relatedFormulaIds
      .map((fid) => FORMULA_MAP.get(fid))
      .filter((f): f is NonNullable<typeof f> => Boolean(f))
      .map((f) => ({ id: f.id, title: f.title, latex: f.latex }));

    return {
      ...item,
      promptFa: liveQ?.promptFa ?? '',
      liveBankKey,
      liveOfficialKey,
      liveKeyMatchesOfficial:
        liveBankKey !== null &&
        liveOfficialKey !== null &&
        liveBankKey === liveOfficialKey &&
        liveOfficialKey === item.officialKey,
      lessonUrl: buildCleanPath({
        view: 'faculties',
        facultyId: item.facultyId,
        lessonId: item.lessonId,
      }),
      facultyCode: faculty?.code ?? item.facultyId,
      facultyTitleFa: faculty?.titleFa ?? item.facultyId,
      facultyTitleEn: faculty?.titleEn ?? item.facultyId,
      lessonTitleFa: subEntry?.subtopic.titleFa ?? item.lessonId,
      lessonTitleEn: subEntry?.subtopic.titleEn ?? item.lessonId,
      formulas,
    };
  });

  const pilotVerified = pilotItems.filter((i) => i.scientificStatus === 'verified').length;
  const pilotDiscrepancies = pilotItems.filter(
    (i) => i.scientificStatus === 'discrepancy_flagged'
  ).length;
  const pilotReviewed = pilotItems.length;

  let archiveTotal1394_1399 = 0;
  let archiveKeyed1394_1399 = 0;
  let archiveMissing1394_1399 = 0;
  let archiveExtracted1394_1399 = 0;
  let archiveConnectedSubjects1394_1399 = 0;

  const perYear: ArshadYearAuditRow[] = ARSHAD_1264_EXAMS.map((exam) => {
    const keyedInPdf = exam.answerKey.filter((k) => k !== null).length;
    const missingInPdf = exam.totalQuestions - keyedInPdf;
    const extractedCount = extractedByYear.get(exam.year) ?? 0;
    const yearPilotItems = pilotItems.filter((i) => i.year === exam.year);
    const scientificallyReviewed = yearPilotItems.length;
    const scientificallyVerified = yearPilotItems.filter(
      (i) => i.scientificStatus === 'verified'
    ).length;
    const discrepancyFlagged = yearPilotItems.filter(
      (i) => i.scientificStatus === 'discrepancy_flagged'
    ).length;
    const scientificallyRemaining = Math.max(0, extractedCount - scientificallyReviewed);
    const facultyConnectedSubjects = exam.subjects.filter(
      (s) => Boolean(ARSHAD_SUBJECT_FACULTY_BRIDGE[s.subjectId])
    ).length;

    if (exam.year <= 1399) {
      archiveTotal1394_1399 += exam.totalQuestions;
      archiveKeyed1394_1399 += keyedInPdf;
      archiveMissing1394_1399 += missingInPdf;
      archiveExtracted1394_1399 += extractedCount;
      archiveConnectedSubjects1394_1399 += facultyConnectedSubjects;
    }

    return {
      year: exam.year,
      bookletCode: exam.bookletCode,
      keyStatus: exam.keyStatus,
      totalQuestions: exam.totalQuestions,
      keyedInPdf,
      missingInPdf,
      extractedCount,
      keyMismatchCount: mismatchByYear.get(exam.year) ?? 0,
      scientificallyReviewed,
      scientificallyVerified,
      discrepancyFlagged,
      scientificallyRemaining,
      facultyConnectedSubjects,
      hasExtractedText: extractedCount > 0,
    };
  });

  const totalExtracted = ARSHAD_1264_QUESTIONS.length;
  const totalBookletQuestionsAll = ARSHAD_1264_EXAMS.reduce(
    (acc, exam) => acc + exam.totalQuestions,
    0
  );

  return {
    pilotMeta: CM_PILOT_PACKAGE_META,
    pilotSummary: {
      total: pilotItems.length,
      reviewed: pilotReviewed,
      verified: pilotVerified,
      discrepancyFlagged: pilotDiscrepancies,
      remaining: Math.max(0, pilotItems.length - pilotReviewed),
    },
    overall1400_1405: {
      totalClaimed: 750,
      extractedCount: m1400ExtractedCount,
      keyMatchedFinal,
      keyMatchedPreliminary,
      keyMismatchCount: m1400KeyMismatchCount,
      outOfRangePageCount: m1400OutOfRangePageCount,
      invalidOptionsCount: m1400InvalidOptionsCount,
      figureTaggedCount: m1400FigureTaggedCount,
      scientificallyReviewed: pilotReviewed,
      scientificallyVerified: pilotVerified,
      discrepancyFlagged: pilotDiscrepancies,
      scientificallyRemaining: Math.max(0, m1400ExtractedCount - pilotReviewed),
      copiedSolutionEnCount: m1400CopiedSolutionEnCount,
      faOnlyCount: m1400FaOnlyCount,
      enStemFaSolutionCount: m1400EnStemFaSolutionCount,
      bilingualCount: m1400BilingualCount,
    },
    overall1394_1399: {
      totalBookletQuestions: archiveTotal1394_1399,
      keyedInPdf: archiveKeyed1394_1399,
      missingInPdf: archiveMissing1394_1399,
      extractedTextCount: archiveExtracted1394_1399,
      connectedSubjectsCount: archiveConnectedSubjects1394_1399,
    },
    overallAll12Years: {
      totalQuestions: totalBookletQuestionsAll,
      extractedCount: totalExtracted,
      keyMatchedFinal,
      keyMatchedPreliminary,
      keySolvedFromBooklet,
      keyMismatchCount,
      outOfRangePageCount,
      invalidOptionsCount,
      figureTaggedCount,
      scientificallyReviewed: pilotReviewed,
      scientificallyVerified: pilotVerified,
      discrepancyFlagged: pilotDiscrepancies,
      scientificallyRemaining: Math.max(0, totalExtracted - pilotReviewed),
      copiedSolutionEnCount,
      faOnlyCount,
      enStemFaSolutionCount,
      bilingualCount,
    },
    perYear,
    pilotItems,
  };
}

export interface ExamSubjectBridgeCard {
  readonly subjectId: ArshadSubjectId;
  readonly from: number;
  readonly to: number;
  readonly pdfPage: number;
  readonly totalCount: number;
  readonly keyedCount: number;
  readonly unkeyedCount: number;
  readonly primaryFacultyId: string;
  readonly primaryFacultyCode: string;
  readonly primaryFacultyTitleFa: string;
  readonly primaryFacultyTitleEn: string;
  readonly primaryLessonId: string;
  readonly primaryLessonTitleFa: string;
  readonly primaryLessonTitleEn: string;
  readonly primaryLessonUrl: string;
  readonly secondaryLinks: readonly {
    readonly facultyId: string;
    readonly facultyCode: string;
    readonly lessonId: string;
    readonly label: Pair;
    readonly url: string;
  }[];
  readonly coreJourneyMissionId: string;
  readonly coreJourneyTitleFa: string;
  readonly coreJourneyTitleEn: string;
  readonly konkoorPracticeMissionId: string;
  readonly konkoorPracticeTitleFa: string;
  readonly konkoorPracticeTitleEn: string;
  readonly formulaIds: readonly string[];
  readonly bridgeNote: Pair;
}

/**
 * Builds direct University Faculty, Lesson, and Learning Journey mission links
 * for every subject slice of an Arshad 1264 exam (critical for connecting
 * 1394–1399 PDF booklets & answer sheets directly to faculties and learning path).
 */
export function getExamSubjectBridgeCards(
  exam: ArshadExamYear
): readonly ExamSubjectBridgeCard[] {
  return exam.subjects.map((slice) => {
    const bridge = ARSHAD_SUBJECT_FACULTY_BRIDGE[slice.subjectId];
    const totalCount = slice.to - slice.from + 1;
    let keyedCount = 0;
    for (let q = slice.from; q <= slice.to; q += 1) {
      if (exam.answerKey[q - 1] !== null && exam.answerKey[q - 1] !== undefined) {
        keyedCount += 1;
      }
    }
    const unkeyedCount = totalCount - keyedCount;

    const primaryEntry = SUBTOPIC_MAP.get(
      `${bridge.primaryFacultyId}:${bridge.primaryLessonId}`
    );
    const primaryFaculty = FACULTY_MAP.get(bridge.primaryFacultyId as never);
    const [coreFa, coreEn] = missionTitle(bridge.coreJourneyMissionId);
    const [konkoorFa, konkoorEn] = missionTitle(bridge.konkoorPracticeMissionId);

    return {
      subjectId: slice.subjectId,
      from: slice.from,
      to: slice.to,
      pdfPage: slice.pdfPage,
      totalCount,
      keyedCount,
      unkeyedCount,
      primaryFacultyId: bridge.primaryFacultyId,
      primaryFacultyCode: primaryFaculty?.code ?? bridge.primaryFacultyId,
      primaryFacultyTitleFa: primaryFaculty?.titleFa ?? bridge.primaryFacultyId,
      primaryFacultyTitleEn: primaryFaculty?.titleEn ?? bridge.primaryFacultyId,
      primaryLessonId: bridge.primaryLessonId,
      primaryLessonTitleFa: primaryEntry?.subtopic.titleFa ?? bridge.primaryLessonId,
      primaryLessonTitleEn: primaryEntry?.subtopic.titleEn ?? bridge.primaryLessonId,
      primaryLessonUrl: buildCleanPath({
        view: 'faculties',
        facultyId: bridge.primaryFacultyId,
        lessonId: bridge.primaryLessonId,
      }),
      secondaryLinks: bridge.secondaryLinks.map((sec) => {
        const secFac = FACULTY_MAP.get(sec.facultyId as never);
        return {
          facultyId: sec.facultyId,
          facultyCode: secFac?.code ?? sec.facultyId,
          lessonId: sec.lessonId,
          label: sec.label,
          url: buildCleanPath({
            view: 'faculties',
            facultyId: sec.facultyId,
            lessonId: sec.lessonId,
          }),
        };
      }),
      coreJourneyMissionId: bridge.coreJourneyMissionId,
      coreJourneyTitleFa: coreFa,
      coreJourneyTitleEn: coreEn,
      konkoorPracticeMissionId: bridge.konkoorPracticeMissionId,
      konkoorPracticeTitleFa: konkoorFa,
      konkoorPracticeTitleEn: konkoorEn,
      formulaIds: bridge.formulaIds,
      bridgeNote: bridge.bridgeNote,
    };
  });
}

export function getSubjectBridgeCard(
  exam: ArshadExamYear,
  subjectId: ArshadSubjectId
): ExamSubjectBridgeCard | undefined {
  return getExamSubjectBridgeCards(exam).find((card) => card.subjectId === subjectId);
}

// ---------------------------------------------------------------------------
// Persistent Reviewer Discrepancy Notes (omran_arshad_audit_notes_v1)
// ---------------------------------------------------------------------------

export type AuditNoteCategory = 'discrepancy' | 'errata' | 'translation' | 'verified_note';

export interface AuditReviewNote {
  readonly id: string;
  readonly questionId: string;
  readonly year: number;
  readonly questionNumber: number;
  readonly category: AuditNoteCategory;
  readonly bookletRef: string;
  readonly note: string;
  readonly createdAt: string;
}

const auditReviewNoteSchema = z.object({
  id: z.string().min(1).max(80),
  questionId: z.string().min(3).max(40),
  year: z.number().int().min(1394).max(1405),
  questionNumber: z.number().int().min(1).max(200),
  category: z.enum(['discrepancy', 'errata', 'translation', 'verified_note']),
  bookletRef: z.string().min(1).max(160),
  note: z.string().min(3).max(600),
  createdAt: z.string().min(4).max(40),
});

const auditReviewNotesSchema = z.array(auditReviewNoteSchema).max(100);

export function validateAuditReviewNotes(raw: unknown): AuditReviewNote[] {
  const parsed = auditReviewNotesSchema.safeParse(raw);
  return parsed.success ? parsed.data : [];
}

export function readAuditReviewNotes(owner?: string | null): AuditReviewNote[] {
  try {
    const raw = getSafe(journeyKey(AUDIT_NOTES_STORAGE_KEY, owner));
    if (!raw) return [];
    return validateAuditReviewNotes(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveAuditReviewNotes(notes: readonly AuditReviewNote[], owner?: string | null): boolean {
  const valid = validateAuditReviewNotes(notes);
  return saveValidatedJson(journeyKey(AUDIT_NOTES_STORAGE_KEY, owner), valid);
}

export function addAuditReviewNote(
  existing: readonly AuditReviewNote[],
  input: Omit<AuditReviewNote, 'id' | 'createdAt'>, owner?: string | null
): AuditReviewNote[] {
  const created: AuditReviewNote = {
    ...input,
    bookletRef: input.bookletRef.trim(),
    note: input.note.trim(),
    id: `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  const next = validateAuditReviewNotes([created, ...existing]);
  saveValidatedJson(journeyKey(AUDIT_NOTES_STORAGE_KEY, owner), next);
  return next;
}

export function removeAuditReviewNote(
  existing: readonly AuditReviewNote[],
  noteId: string, owner?: string | null
): AuditReviewNote[] {
  const next = existing.filter((n) => n.id !== noteId);
  saveValidatedJson(journeyKey(AUDIT_NOTES_STORAGE_KEY, owner), next);
  return next;
}

// ---------------------------------------------------------------------------
// Persistent 1394–1399 PDF Booklet ↔ Learning Journey Bridge Progress
// ---------------------------------------------------------------------------

export interface ArshadBridgeEntry {
  readonly year: number;
  readonly subjectId: ArshadSubjectId;
  readonly practicedCount: number;
  readonly lastPracticedAt: string;
  readonly bestPercent?: number;
  readonly mode: 'pdf_study' | 'timed_exam';
}

export interface ArshadBridgeStore {
  readonly entries: Readonly<Record<string, ArshadBridgeEntry>>;
}

const subjectIdSchema = z.enum(['english', 'math', 'solids', 'geotech', 'fluids', 'design']);

const arshadBridgeEntrySchema = z.object({
  year: z.number().int().min(1394).max(1405),
  subjectId: subjectIdSchema,
  practicedCount: z.number().int().min(1).max(999),
  lastPracticedAt: z.string().min(4).max(40),
  bestPercent: z.number().min(-34).max(100).optional(),
  mode: z.enum(['pdf_study', 'timed_exam']),
});

const arshadBridgeStoreSchema = z.object({
  entries: z.record(z.string().min(3).max(40), arshadBridgeEntrySchema),
});

export function makeBridgeEntryKey(year: number, subjectId: ArshadSubjectId): string {
  return `${year}_${subjectId}`;
}

export function validateArshadBridgeStore(raw: unknown): ArshadBridgeStore {
  const parsed = arshadBridgeStoreSchema.safeParse(raw);
  return parsed.success ? parsed.data : { entries: {} };
}

export function readArshadBridgeStore(owner?: string | null): ArshadBridgeStore {
  try {
    const raw = getSafe(journeyKey(ARSHAD_BRIDGE_STORAGE_KEY, owner));
    if (!raw) return { entries: {} };
    return validateArshadBridgeStore(JSON.parse(raw));
  } catch {
    return { entries: {} };
  }
}

export function saveArshadBridgeStore(store: ArshadBridgeStore, owner?: string | null): boolean {
  return saveValidatedJson(journeyKey(ARSHAD_BRIDGE_STORAGE_KEY, owner), validateArshadBridgeStore(store));
}

export function recordPdfBookletJourneySession(
  store: ArshadBridgeStore,
  input: {
    year: number;
    subjectId: ArshadSubjectId;
    mode: 'pdf_study' | 'timed_exam';
    percent?: number;
  }, owner?: string | null
): ArshadBridgeStore {
  const key = makeBridgeEntryKey(input.year, input.subjectId);
  const prev = store.entries[key];
  const nextBest =
    input.percent === undefined
      ? prev?.bestPercent
      : prev?.bestPercent === undefined
      ? input.percent
      : Math.max(prev.bestPercent, input.percent);

  const nextEntry: ArshadBridgeEntry = {
    year: input.year,
    subjectId: input.subjectId,
    practicedCount: (prev?.practicedCount ?? 0) + 1,
    lastPracticedAt: new Date().toISOString(),
    ...(nextBest !== undefined ? { bestPercent: nextBest } : {}),
    mode: input.mode,
  };

  const nextStore: ArshadBridgeStore = {
    entries: {
      ...store.entries,
      [key]: nextEntry,
    },
  };
  saveArshadBridgeStore(nextStore, owner);
  return nextStore;
}

export function getYearBridgeProgress(
  store: ArshadBridgeStore,
  year: number
): { completedSubjects: number; totalSubjects: number } {
  const exam = ARSHAD_1264_EXAMS.find((e) => e.year === year);
  const totalSubjects = exam?.subjects.length ?? 6;
  let completedSubjects = 0;
  for (const slice of exam?.subjects ?? []) {
    if (store.entries[makeBridgeEntryKey(year, slice.subjectId)]) {
      completedSubjects += 1;
    }
  }
  return { completedSubjects, totalSubjects };
}
