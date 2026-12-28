import crypto from 'node:crypto';
import {
  computeNextReviewSchedule,
  resolveLearningAnchorForReview,
} from './review_scheduler.ts';
import type {
  CreateExamAttemptInput,
  DashboardSummaryData,
  ExamAttemptRecord,
  FacultyProgressCount,
  FlashcardReviewRecord,
  LearningRepository,
  LessonProgressRecord,
  StudyPositionRecord,
  TodayReviewQueueData,
  TodayReviewQueueItem,
  UpsertFlashcardReviewInput,
  UpsertPositionInput,
  UpsertProgressInput,
} from './types.ts';

/**
 * Deterministic in-memory LearningRepository strictly for unit and HTTP contract tests.
 * Never used in production (production wires PostgresLearningRepository).
 */
export class InMemoryLearningRepository implements LearningRepository {
  readonly progress = new Map<string, LessonProgressRecord>();
  readonly positions = new Map<string, StudyPositionRecord>();
  readonly flashcardReviews = new Map<string, FlashcardReviewRecord>();
  readonly examAttempts = new Map<string, ExamAttemptRecord>();
  private serverSeqCounter = 0;
  private readonly libraryCountsProvider?: (userId: string) => {
    bookmarksCount: number;
    notesCount: number;
  };

  constructor(opts?: {
    libraryCountsProvider?: (userId: string) => { bookmarksCount: number; notesCount: number };
  }) {
    this.libraryCountsProvider = opts?.libraryCountsProvider;
  }

  async upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord> {
    const key = `${userId}:${input.contentKind}:${input.contentId}`;
    const existing = this.progress.get(key);
    const now = new Date();

    const record: LessonProgressRecord = existing
      ? {
          ...existing,
          facultyId: input.facultyId,
          contentVersion: input.contentVersion ?? existing.contentVersion,
          status: input.status,
          completionSource: input.completionSource ?? 'explicit_user',
          version: existing.version + 1,
          completedAt: input.status === 'completed' ? existing.completedAt ?? now : null,
          updatedAt: now,
        }
      : {
          id: crypto.randomUUID(),
          userId,
          contentKind: input.contentKind,
          contentId: input.contentId,
          facultyId: input.facultyId,
          contentVersion: input.contentVersion ?? '1',
          status: input.status,
          completionSource: input.completionSource ?? 'explicit_user',
          version: 1,
          completedAt: input.status === 'completed' ? now : null,
          updatedAt: now,
        };

    this.progress.set(key, record);
    return { ...record };
  }

  async listProgress(userId: string): Promise<LessonProgressRecord[]> {
    return [...this.progress.values()]
      .filter((r) => r.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 10000)
      .map((r) => ({ ...r }));
  }

  async upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord> {
    const key = `${userId}:${input.contentId}`;
    const existing = this.positions.get(key);
    const now = new Date();
    this.serverSeqCounter += 1;

    const record: StudyPositionRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      userId,
      contentId: input.contentId,
      facultyId: input.facultyId,
      sectionKey: (input.sectionKey ?? '').slice(0, 120),
      sectionIndex: input.sectionIndex ?? null,
      sectionTotal: input.sectionTotal ?? null,
      readerProgressPct: Math.max(0, Math.min(100, Math.round(input.readerProgressPct ?? 0))),
      mediaPositionSec: Math.max(0, Math.round(input.mediaPositionSec ?? 0)),
      contentVersion: input.contentVersion ?? existing?.contentVersion ?? '1',
      serverSeq: this.serverSeqCounter,
      lastStudiedAt: now,
    };

    this.positions.set(key, record);
    return { ...record };
  }

  async upsertFlashcardReview(
    userId: string,
    input: UpsertFlashcardReviewInput
  ): Promise<FlashcardReviewRecord> {
    const key = `${userId}:${input.deckId}:${input.cardId}`;
    const existing = this.flashcardReviews.get(key) ?? null;
    const now = input.now ?? new Date();
    const next = computeNextReviewSchedule(
      existing
        ? {
            easeFactor: existing.easeFactor,
            intervalDays: existing.intervalDays,
            repetitions: existing.repetitions,
            lapses: existing.lapses,
          }
        : null,
      input.rating,
      now
    );

    const record: FlashcardReviewRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      userId,
      deckId: input.deckId,
      cardId: input.cardId,
      easeFactor: next.easeFactor,
      intervalDays: next.intervalDays,
      repetitions: next.repetitions,
      lapses: next.lapses,
      nextReviewAt: next.nextReviewAt,
      lastReviewedAt: next.lastReviewedAt,
      version: existing ? existing.version + 1 : 1,
    };
    this.flashcardReviews.set(key, record);
    return { ...record };
  }

  async listFlashcardReviews(userId: string): Promise<FlashcardReviewRecord[]> {
    return [...this.flashcardReviews.values()]
      .filter((r) => r.userId === userId)
      .sort((a, b) => a.nextReviewAt.getTime() - b.nextReviewAt.getTime())
      .slice(0, 10000)
      .map((r) => ({ ...r }));
  }

  async createExamAttempt(userId: string, input: CreateExamAttemptInput): Promise<ExamAttemptRecord> {
    const now = new Date();
    if (input.fingerprint) {
      const existing = [...this.examAttempts.values()].find(
        row => row.userId === userId && row.fingerprint === input.fingerprint
      );
      if (existing) return { ...existing, wrongQuestionIds: [...existing.wrongQuestionIds] };
    }
    const dedupWrong = [...new Set((input.wrongQuestionIds ?? []).map((q) => q.trim()).filter(Boolean))].slice(
      0,
      50
    );
    const total = Math.max(1, Math.floor(input.total));
    const score = Math.max(-total, Math.min(total, Math.floor(input.score)));
    const record: ExamAttemptRecord = {
      id: crypto.randomUUID(),
      userId,
      examKind: input.examKind,
      examId: input.examId,
      source: input.source ?? 'live_attempt',
      score,
      total,
      wrongQuestionIds: dedupWrong,
      fingerprint: input.fingerprint ?? null,
      attemptedAt: input.attemptedAt ?? now,
      createdAt: now,
    };
    this.examAttempts.set(record.id, record);
    return { ...record, wrongQuestionIds: [...record.wrongQuestionIds] };
  }

  async listExamAttempts(userId: string, limit = 30): Promise<ExamAttemptRecord[]> {
    const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
    return [...this.examAttempts.values()]
      .filter((r) => r.userId === userId)
      .sort((a, b) => {
        const dt = b.attemptedAt.getTime() - a.attemptedAt.getTime();
        return dt !== 0 ? dt : b.createdAt.getTime() - a.createdAt.getTime();
      })
      .slice(0, safeLimit)
      .map((r) => ({ ...r, wrongQuestionIds: [...r.wrongQuestionIds] }));
  }

  async getTodayReviewQueue(
    userId: string,
    limit = 20,
    now: Date = new Date()
  ): Promise<TodayReviewQueueData> {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const allCards = [...this.flashcardReviews.values()].filter((r) => r.userId === userId);
    const dueCards = allCards
      .filter((r) => r.nextReviewAt.getTime() <= now.getTime())
      .sort((a, b) => a.nextReviewAt.getTime() - b.nextReviewAt.getTime());

    // Derive wrong answers strictly from the latest attempt per exam_id
    const allAttempts = await this.listExamAttempts(userId, 100);
    const latestByExam = new Map<string, ExamAttemptRecord>();
    for (const attempt of allAttempts) {
      if (!latestByExam.has(attempt.examId)) {
        latestByExam.set(attempt.examId, attempt);
      }
    }

    const wrongItems: TodayReviewQueueItem[] = [];
    for (const attempt of latestByExam.values()) {
      if (attempt.wrongQuestionIds.length === 0) continue;
      const anchor = resolveLearningAnchorForReview(attempt.examId);
      for (const qid of attempt.wrongQuestionIds) {
        wrongItems.push({
          itemKind: 'wrong_answer',
          key: `wrong:${attempt.examId}:${qid}`,
          reasonCode: 'wrong_exam_answer',
          reasonFa:
            attempt.source === 'local_import'
              ? 'پاسخ اشتباه ثبت‌شده در آزمون منتقل‌شده از پشتیبان'
              : 'پاسخ اشتباه در آخرین خودآزمایی ثبت‌شده',
          reasonEn:
            attempt.source === 'local_import'
              ? 'Wrong answer recorded in an imported exam attempt'
              : 'Wrong answer in your latest recorded quiz attempt',
          facultyId: anchor.facultyId,
          contentId: anchor.contentId,
          examKind: attempt.examKind,
          examId: attempt.examId,
          questionId: qid,
          attemptId: attempt.id,
          attemptSource: attempt.source,
          attemptedAt: attempt.attemptedAt,
        });
      }
    }

    const flashcardItems: TodayReviewQueueItem[] = dueCards.map((card) => {
      const anchor = resolveLearningAnchorForReview(card.deckId);
      return {
        itemKind: 'flashcard',
        key: `card:${card.deckId}:${card.cardId}`,
        reasonCode: 'due_flashcard',
        reasonFa:
          card.lapses > 0
            ? 'سررسید مرور رسیده · نیاز به تثبیت پس از خطای قبلی'
            : 'مرور زمان‌بندی‌شده — سررسید امروز رسیده است',
        reasonEn:
          card.lapses > 0
            ? 'Due today · Reinforce after previous lapse'
            : 'Scheduled spaced repetition — due today',
        facultyId: anchor.facultyId,
        contentId: anchor.contentId,
        deckId: card.deckId,
        cardId: card.cardId,
        easeFactor: card.easeFactor,
        intervalDays: card.intervalDays,
        repetitions: card.repetitions,
        lapses: card.lapses,
        nextReviewAt: card.nextReviewAt,
        lastReviewedAt: card.lastReviewedAt,
      };
    });

    const combined = [...wrongItems, ...flashcardItems].slice(0, safeLimit);

    return {
      items: combined,
      counts: {
        dueFlashcards: flashcardItems.length,
        wrongAnswers: wrongItems.length,
        totalDue: flashcardItems.length + wrongItems.length,
        trackedFlashcards: allCards.length,
      },
    };
  }

  async getDashboardSummary(userId: string): Promise<DashboardSummaryData> {
    const recentPositions = [...this.positions.values()]
      .filter((p) => p.userId === userId)
      .sort((a, b) => {
        const dt = b.lastStudiedAt.getTime() - a.lastStudiedAt.getTime();
        return dt !== 0 ? dt : b.serverSeq - a.serverSeq;
      })
      .slice(0, 5)
      .map((p) => ({ ...p }));

    const userProgress = [...this.progress.values()].filter((p) => p.userId === userId);
    const facultyMap = new Map<string, FacultyProgressCount>();
    const completedRows: LessonProgressRecord[] = [];

    for (const row of userProgress) {
      const entry = facultyMap.get(row.facultyId) ?? {
        facultyId: row.facultyId,
        completedCount: 0,
        inProgressCount: 0,
      };
      if (row.status === 'completed') {
        entry.completedCount += 1;
        completedRows.push(row);
      } else if (row.status === 'in_progress') {
        entry.inProgressCount += 1;
      }
      facultyMap.set(row.facultyId, entry);
    }

    completedRows.sort(
      (a, b) =>
        (b.completedAt?.getTime() ?? b.updatedAt.getTime()) -
        (a.completedAt?.getTime() ?? a.updatedAt.getTime())
    );

    const completedByFaculty = [...facultyMap.values()].sort((a, b) =>
      a.facultyId.localeCompare(b.facultyId)
    );

    const libCounts = this.libraryCountsProvider
      ? this.libraryCountsProvider(userId)
      : { bookmarksCount: 0, notesCount: 0 };

    const reviewQueue = await this.getTodayReviewQueue(userId, 50);
    const userAttempts = [...this.examAttempts.values()].filter((a) => a.userId === userId);
    const liveExamsCount = userAttempts.filter((a) => a.source === 'live_attempt').length;
    const importedExamsCount = userAttempts.filter((a) => a.source === 'local_import').length;

    return {
      resume: recentPositions[0] ?? null,
      recentPositions,
      completedByFaculty,
      completedContentIds: completedRows.map((r) => r.contentId),
      counts: {
        completedTotal: completedRows.length,
        inProgressTotal: completedByFaculty.reduce((acc, f) => acc + f.inProgressCount, 0),
        bookmarksCount: libCounts.bookmarksCount,
        notesCount: libCounts.notesCount,
        dueFlashcardsCount: reviewQueue.counts.dueFlashcards,
        wrongAnswersCount: reviewQueue.counts.wrongAnswers,
        liveExamsCount,
        importedExamsCount,
      },
    };
  }

  exportSnapshot(): {
    progress: Array<[string, LessonProgressRecord]>;
    positions: Array<[string, StudyPositionRecord]>;
    flashcardReviews: Array<[string, FlashcardReviewRecord]>;
    examAttempts: Array<[string, ExamAttemptRecord]>;
    serverSeqCounter: number;
  } {
    return {
      progress: Array.from(this.progress.entries()),
      positions: Array.from(this.positions.entries()),
      flashcardReviews: Array.from(this.flashcardReviews.entries()),
      examAttempts: Array.from(this.examAttempts.entries()),
      serverSeqCounter: this.serverSeqCounter,
    };
  }

  importSnapshot(snap: ReturnType<InMemoryLearningRepository['exportSnapshot']> | undefined): void {
    const d = (v: Date | string | null | undefined): Date | null =>
      v === null || v === undefined ? null : v instanceof Date ? v : new Date(v);
    this.progress.clear();
    this.positions.clear();
    this.flashcardReviews.clear();
    this.examAttempts.clear();
    for (const [k, v] of snap?.progress ?? []) {
      this.progress.set(k, { ...v, completedAt: d(v.completedAt), updatedAt: d(v.updatedAt) ?? new Date() });
    }
    for (const [k, v] of snap?.positions ?? []) {
      this.positions.set(k, { ...v, lastStudiedAt: d(v.lastStudiedAt) ?? new Date() });
    }
    for (const [k, v] of snap?.flashcardReviews ?? []) {
      this.flashcardReviews.set(k, {
        ...v,
        nextReviewAt: d(v.nextReviewAt) ?? new Date(),
        lastReviewedAt: d(v.lastReviewedAt),
      });
    }
    for (const [k, v] of snap?.examAttempts ?? []) {
      this.examAttempts.set(k, {
        ...v,
        attemptedAt: d(v.attemptedAt) ?? new Date(),
        createdAt: d(v.createdAt) ?? new Date(),
      });
    }
    const maxPositionSeq = Math.max(0, ...[...this.positions.values()].map((pos) => pos.serverSeq));
    this.serverSeqCounter = Math.max(snap?.serverSeqCounter ?? 0, maxPositionSeq);
  }
}
