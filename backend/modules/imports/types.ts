import type { BookmarkContentKind } from '../library/types.ts';
import type { ContentKind } from '../learning/types.ts';

export type ImportSourceKind = 'guest_local_storage' | 'json_backup_v1';
export type ImportBatchStatus = 'previewed' | 'committed' | 'rolled_back';

export interface ImportCategorySelection {
  progress: boolean;
  bookmarks: boolean;
  notes: boolean;
  positions: boolean;
  exams: boolean;
  flashcards: boolean;
}

export const DEFAULT_IMPORT_CATEGORIES: ImportCategorySelection = {
  progress: true,
  bookmarks: true,
  notes: true,
  positions: true,
  exams: true,
  flashcards: true,
};

export interface ImportDiagnostic {
  severity: 'error' | 'warning';
  key: string;
  code: string;
  messageFa: string;
  messageEn: string;
}

export interface NormalizedProgressImport {
  contentKind: ContentKind;
  contentId: string;
  facultyId: string;
}

export interface NormalizedBookmarkImport {
  contentKind: BookmarkContentKind;
  contentId: string;
  anchorId: string;
  label: string;
}

export interface NormalizedNoteImport {
  contentId: string;
  body: string;
}

export interface NormalizedPositionImport {
  contentId: string;
  facultyId: string;
  sectionKey: string;
  sectionIndex: number | null;
  sectionTotal: number | null;
  readerProgressPct: number;
  mediaPositionSec: number;
}

export interface NormalizedExamImport {
  examKind: 'chopra_quiz' | 'mecmovies_exam' | 'math_placement' | 'fluids' | 'english_1264' | 'practice';
  examId: string;
  score: number;
  total: number;
  wrongQuestionIds: string[];
  fingerprint: string;
  attemptedAt: Date;
}

export interface NormalizedFlashcardImport {
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: Date;
}

export interface NormalizedImportPlan {
  valid: boolean;
  sourceKind: ImportSourceKind;
  payloadSha256: string;
  progress: NormalizedProgressImport[];
  bookmarks: NormalizedBookmarkImport[];
  notes: NormalizedNoteImport[];
  positions: NormalizedPositionImport[];
  exams: NormalizedExamImport[];
  flashcards: NormalizedFlashcardImport[];
  counts: {
    completedLessons: number;
    completedModules: number;
    bookmarks: number;
    notes: number;
    studyPositions: number;
    examAttempts: number;
    flashcards: number;
    totalItems: number;
  };
  diagnostics: ImportDiagnostic[];
}

export interface ImportRollbackManifest {
  progressCreated: Array<{ contentKind: ContentKind; contentId: string; expectedVersion: number }>;
  bookmarksCreated: Array<{ id: string; expectedVersion: number }>;
  notesCreated: Array<{ id: string; expectedVersion: number }>;
  positionsCreated: Array<{ id: string; expectedServerSeq: number }>;
  examAttemptIds: string[];
  flashcardIds: string[];
}

export interface ImportCommitSummary {
  imported: {
    progress: number;
    bookmarks: number;
    notes: number;
    noteConflictCopies: number;
    positions: number;
    exams: number;
    flashcards: number;
  };
  skippedDuplicates: number;
  diagnosticsCount: number;
  manifest: ImportRollbackManifest;
}

export interface ImportBatchRecord {
  id: string;
  userId: string;
  sourceKind: ImportSourceKind;
  payloadSha256: string;
  summaryCounts: Record<string, unknown>;
  status: ImportBatchStatus;
  createdAt: Date;
}

export interface ImportRollbackResult {
  batchId: string;
  status: ImportBatchStatus;
  alreadyRolledBack: boolean;
  reverted: {
    progress: number;
    bookmarks: number;
    notes: number;
    positions: number;
    exams: number;
    flashcards: number;
  };
  preservedNewerEdits: number;
}

export interface ImportsRepository {
  findCommittedBatchBySha(userId: string, payloadSha256: string): Promise<ImportBatchRecord | null>;
  listBatches(userId: string, limit?: number): Promise<ImportBatchRecord[]>;
  commitImport(
    userId: string,
    plan: NormalizedImportPlan,
    categories: ImportCategorySelection
  ): Promise<{ batch: ImportBatchRecord; summary: ImportCommitSummary }>;
  rollbackBatch(userId: string, batchId: string): Promise<ImportRollbackResult | null>;
}
