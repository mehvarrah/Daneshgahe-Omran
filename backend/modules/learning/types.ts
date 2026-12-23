import type { ReviewRating } from './review_scheduler.ts';

export type ContentKind = 'lesson' | 'chapter' | 'module' | 'eng_studio';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type CompletionSource = 'explicit_user' | 'local_import';

export type ExamKind =
  | 'chopra_quiz'
  | 'mecmovies_exam'
  | 'math_placement'
  | 'fluids'
  | 'english_1264'
  | 'practice';

export type ExamAttemptSource = 'live_attempt' | 'local_import';

export interface LessonProgressRecord {
  id: string;
  userId: string;
  contentKind: ContentKind;
  contentId: string;
  facultyId: string;
  contentVersion: string;
  status: ProgressStatus;
  completionSource: CompletionSource;
  version: number;
  completedAt: Date | null;
  updatedAt: Date;
}

export interface StudyPositionRecord {
  id: string;
  userId: string;
  contentId: string;
  facultyId: string;
  sectionKey: string;
  sectionIndex: number | null;
  sectionTotal: number | null;
  readerProgressPct: number;
  mediaPositionSec: number;
  contentVersion: string;
  serverSeq: number;
  lastStudiedAt: Date;
}

export interface FlashcardReviewRecord {
  id: string;
  userId: string;
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: Date;
  lastReviewedAt: Date | null;
  version: number;
}

export interface ExamAttemptRecord {
  id: string;
  userId: string;
  examKind: ExamKind;
  examId: string;
  source: ExamAttemptSource;
  score: number;
  total: number;
  wrongQuestionIds: string[];
  fingerprint: string | null;
  attemptedAt: Date;
  createdAt: Date;
}

export interface UpsertProgressInput {
  contentKind: ContentKind;
  contentId: string;
  facultyId: string;
  status: ProgressStatus;
  completionSource?: CompletionSource;
  contentVersion?: string;
}

export interface UpsertPositionInput {
  contentId: string;
  facultyId: string;
  sectionKey?: string;
  sectionIndex?: number | null;
  sectionTotal?: number | null;
  readerProgressPct?: number;
  mediaPositionSec?: number;
  contentVersion?: string;
}

export interface UpsertFlashcardReviewInput {
  deckId: string;
  cardId: string;
  rating: ReviewRating;
  now?: Date;
}

export interface CreateExamAttemptInput {
  examKind: ExamKind;
  examId: string;
  source?: ExamAttemptSource;
  score: number;
  total: number;
  wrongQuestionIds?: string[];
  fingerprint?: string | null;
  attemptedAt?: Date;
}

export interface TodayReviewFlashcardItem {
  itemKind: 'flashcard';
  key: string;
  reasonCode: 'due_flashcard';
  reasonFa: string;
  reasonEn: string;
  facultyId: string | null;
  contentId: string | null;
  deckId: string;
  cardId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: Date;
  lastReviewedAt: Date | null;
}

export interface TodayReviewWrongAnswerItem {
  itemKind: 'wrong_answer';
  key: string;
  reasonCode: 'wrong_exam_answer';
  reasonFa: string;
  reasonEn: string;
  facultyId: string | null;
  contentId: string | null;
  examKind: ExamKind;
  examId: string;
  questionId: string;
  attemptId: string;
  attemptSource: ExamAttemptSource;
  attemptedAt: Date;
}

export type TodayReviewQueueItem = TodayReviewFlashcardItem | TodayReviewWrongAnswerItem;

export interface TodayReviewQueueData {
  items: TodayReviewQueueItem[];
  counts: {
    dueFlashcards: number;
    wrongAnswers: number;
    totalDue: number;
    trackedFlashcards: number;
  };
}

export interface FacultyProgressCount {
  facultyId: string;
  completedCount: number;
  inProgressCount: number;
}

export interface DashboardSummaryData {
  resume: StudyPositionRecord | null;
  recentPositions: StudyPositionRecord[];
  completedByFaculty: FacultyProgressCount[];
  completedContentIds: string[];
  counts: {
    completedTotal: number;
    inProgressTotal: number;
    bookmarksCount: number;
    notesCount: number;
    dueFlashcardsCount?: number;
    wrongAnswersCount?: number;
    liveExamsCount?: number;
    importedExamsCount?: number;
  };
}

export interface LearningRepository {
  upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord>;
  listProgress(userId: string): Promise<LessonProgressRecord[]>;
  upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord>;
  getDashboardSummary(userId: string): Promise<DashboardSummaryData>;
  upsertFlashcardReview(
    userId: string,
    input: UpsertFlashcardReviewInput
  ): Promise<FlashcardReviewRecord>;
  listFlashcardReviews(userId: string): Promise<FlashcardReviewRecord[]>;
  createExamAttempt(userId: string, input: CreateExamAttemptInput): Promise<ExamAttemptRecord>;
  listExamAttempts(userId: string, limit?: number): Promise<ExamAttemptRecord[]>;
  getTodayReviewQueue(userId: string, limit?: number, now?: Date): Promise<TodayReviewQueueData>;
}
