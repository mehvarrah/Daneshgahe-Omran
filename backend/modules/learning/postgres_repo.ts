import type { Pool } from 'pg';
import {
  computeNextReviewSchedule,
  resolveLearningAnchorForReview,
} from './review_scheduler.ts';
import type {
  CompletionSource,
  ContentKind,
  CreateExamAttemptInput,
  DashboardSummaryData,
  ExamAttemptRecord,
  ExamAttemptSource,
  ExamKind,
  FacultyProgressCount,
  FlashcardReviewRecord,
  LearningRepository,
  LessonProgressRecord,
  ProgressStatus,
  StudyPositionRecord,
  TodayReviewQueueData,
  TodayReviewQueueItem,
  UpsertFlashcardReviewInput,
  UpsertPositionInput,
  UpsertProgressInput,
} from './types.ts';

interface ProgressRow {
  id: string;
  user_id: string;
  content_kind: ContentKind;
  content_id: string;
  faculty_id: string;
  content_version: string;
  status: ProgressStatus;
  completion_source: CompletionSource;
  version: number;
  completed_at: Date | null;
  updated_at: Date;
}

interface PositionRow {
  id: string;
  user_id: string;
  content_id: string;
  faculty_id: string;
  section_key: string;
  section_index: number | null;
  section_total: number | null;
  reader_progress_pct: number;
  media_position_sec: number;
  content_version: string;
  server_seq: string | number;
  last_studied_at: Date;
}

interface FlashcardReviewRow {
  id: string;
  user_id: string;
  deck_id: string;
  card_id: string;
  ease_factor: number;
  interval_days: number;
  repetitions: number;
  lapses: number;
  next_review_at: Date;
  last_reviewed_at: Date | null;
  version: number;
}

interface ExamAttemptRow {
  id: string;
  user_id: string;
  exam_kind: ExamKind;
  exam_id: string;
  source: ExamAttemptSource;
  score: number;
  total: number;
  wrong_question_ids: unknown;
  fingerprint: string | null;
  attempted_at: Date;
  created_at: Date;
}

function mapProgress(row: ProgressRow): LessonProgressRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentKind: row.content_kind,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    contentVersion: row.content_version,
    status: row.status,
    completionSource: row.completion_source,
    version: Number(row.version),
    completedAt: row.completed_at,
    updatedAt: row.updated_at,
  };
}

function mapPosition(row: PositionRow): StudyPositionRecord {
  return {
    id: row.id,
    userId: row.user_id,
    contentId: row.content_id,
    facultyId: row.faculty_id,
    sectionKey: row.section_key,
    sectionIndex: row.section_index,
    sectionTotal: row.section_total,
    readerProgressPct: Number(row.reader_progress_pct),
    mediaPositionSec: Number(row.media_position_sec),
    contentVersion: row.content_version,
    serverSeq: Number(row.server_seq),
    lastStudiedAt: row.last_studied_at,
  };
}

function mapFlashcardReview(row: FlashcardReviewRow): FlashcardReviewRecord {
  return {
    id: row.id,
    userId: row.user_id,
    deckId: row.deck_id,
    cardId: row.card_id,
    easeFactor: Number(row.ease_factor),
    intervalDays: Number(row.interval_days),
    repetitions: Number(row.repetitions),
    lapses: Number(row.lapses),
    nextReviewAt: row.next_review_at,
    lastReviewedAt: row.last_reviewed_at,
    version: Number(row.version),
  };
}

function parseWrongQuestionIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).slice(0, 50);
}

function mapExamAttempt(row: ExamAttemptRow): ExamAttemptRecord {
  return {
    id: row.id,
    userId: row.user_id,
    examKind: row.exam_kind,
    examId: row.exam_id,
    source: row.source,
    score: Number(row.score),
    total: Number(row.total),
    wrongQuestionIds: parseWrongQuestionIds(row.wrong_question_ids),
    fingerprint: row.fingerprint,
    attemptedAt: row.attempted_at,
    createdAt: row.created_at,
  };
}

export class PostgresLearningRepository implements LearningRepository {
  private readonly pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  async upsertProgress(userId: string, input: UpsertProgressInput): Promise<LessonProgressRecord> {
    const completionSource: CompletionSource = input.completionSource ?? 'explicit_user';
    const contentVersion = input.contentVersion ?? '1';
    const completedAt = input.status === 'completed' ? new Date() : null;

    const res = await this.pool.query<ProgressRow>(
      `INSERT INTO lesson_progress (
         user_id, content_kind, content_id, faculty_id, content_version,
         status, completion_source, completed_at, updated_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       ON CONFLICT (user_id, content_kind, content_id)
       DO UPDATE SET
         faculty_id = EXCLUDED.faculty_id,
         content_version = EXCLUDED.content_version,
         status = EXCLUDED.status,
         completion_source = EXCLUDED.completion_source,
         completed_at = CASE
           WHEN EXCLUDED.status = 'completed' THEN COALESCE(lesson_progress.completed_at, NOW())
           ELSE NULL
         END,
         version = lesson_progress.version + 1,
         updated_at = NOW()
       RETURNING id, user_id, content_kind, content_id, faculty_id, content_version,
                 status, completion_source, version, completed_at, updated_at`,
      [
        userId,
        input.contentKind,
        input.contentId,
        input.facultyId,
        contentVersion,
        input.status,
        completionSource,
        completedAt,
      ]
    );
    return mapProgress(res.rows[0]);
  }

  async listProgress(userId: string): Promise<LessonProgressRecord[]> {
    const res = await this.pool.query<ProgressRow>(
      `SELECT id, user_id, content_kind, content_id, faculty_id, content_version,
              status, completion_source, version, completed_at, updated_at
       FROM lesson_progress
       WHERE user_id = $1
       ORDER BY updated_at DESC LIMIT 10000`,
      [userId]
    );
    return res.rows.map(mapProgress);
  }

  async upsertPosition(userId: string, input: UpsertPositionInput): Promise<StudyPositionRecord> {
    const sectionKey = (input.sectionKey ?? '').slice(0, 120);
    const sectionIndex = input.sectionIndex ?? null;
    const sectionTotal = input.sectionTotal ?? null;
    const readerProgressPct = Math.max(0, Math.min(100, Math.round(input.readerProgressPct ?? 0)));
    const mediaPositionSec = Math.max(0, Math.round(input.mediaPositionSec ?? 0));
    const contentVersion = input.contentVersion ?? '1';

    const res = await this.pool.query<PositionRow>(
      `INSERT INTO study_positions (
         user_id, content_id, faculty_id, section_key, section_index, section_total,
         reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, nextval('sync_server_seq'), NOW())
       ON CONFLICT (user_id, content_id)
       DO UPDATE SET
         faculty_id = EXCLUDED.faculty_id,
         section_key = EXCLUDED.section_key,
         section_index = EXCLUDED.section_index,
         section_total = EXCLUDED.section_total,
         reader_progress_pct = EXCLUDED.reader_progress_pct,
         media_position_sec = EXCLUDED.media_position_sec,
         content_version = EXCLUDED.content_version,
         server_seq = nextval('sync_server_seq'),
         last_studied_at = NOW()
       RETURNING id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                 reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at`,
      [
        userId,
        input.contentId,
        input.facultyId,
        sectionKey,
        sectionIndex,
        sectionTotal,
        readerProgressPct,
        mediaPositionSec,
        contentVersion,
      ]
    );
    return mapPosition(res.rows[0]);
  }

  async upsertFlashcardReview(
    userId: string,
    input: UpsertFlashcardReviewInput
  ): Promise<FlashcardReviewRecord> {
    const existingRes = await this.pool.query<FlashcardReviewRow>(
      `SELECT id, user_id, deck_id, card_id, ease_factor, interval_days,
              repetitions, lapses, next_review_at, last_reviewed_at, version
       FROM flashcard_reviews
       WHERE user_id = $1 AND deck_id = $2 AND card_id = $3`,
      [userId, input.deckId, input.cardId]
    );
    const existing = existingRes.rows[0] ? mapFlashcardReview(existingRes.rows[0]) : null;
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

    const res = await this.pool.query<FlashcardReviewRow>(
      `INSERT INTO flashcard_reviews (
         user_id, deck_id, card_id, ease_factor, interval_days,
         repetitions, lapses, next_review_at, last_reviewed_at, version
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 1)
       ON CONFLICT (user_id, deck_id, card_id)
       DO UPDATE SET
         ease_factor = EXCLUDED.ease_factor,
         interval_days = EXCLUDED.interval_days,
         repetitions = EXCLUDED.repetitions,
         lapses = EXCLUDED.lapses,
         next_review_at = EXCLUDED.next_review_at,
         last_reviewed_at = EXCLUDED.last_reviewed_at,
         version = flashcard_reviews.version + 1
       RETURNING id, user_id, deck_id, card_id, ease_factor, interval_days,
                 repetitions, lapses, next_review_at, last_reviewed_at, version`,
      [
        userId,
        input.deckId,
        input.cardId,
        next.easeFactor,
        next.intervalDays,
        next.repetitions,
        next.lapses,
        next.nextReviewAt,
        next.lastReviewedAt,
      ]
    );
    return mapFlashcardReview(res.rows[0]);
  }

  async listFlashcardReviews(userId: string): Promise<FlashcardReviewRecord[]> {
    const res = await this.pool.query<FlashcardReviewRow>(
      `SELECT id, user_id, deck_id, card_id, ease_factor, interval_days,
              repetitions, lapses, next_review_at, last_reviewed_at, version
       FROM flashcard_reviews
       WHERE user_id = $1
       ORDER BY next_review_at ASC LIMIT 10000`,
      [userId]
    );
    return res.rows.map(mapFlashcardReview);
  }

  async createExamAttempt(userId: string, input: CreateExamAttemptInput): Promise<ExamAttemptRecord> {
    const dedupWrong = [
      ...new Set((input.wrongQuestionIds ?? []).map((q) => q.trim()).filter(Boolean)),
    ].slice(0, 50);
    const total = Math.max(1, Math.floor(input.total));
    const score = Math.max(-total, Math.min(total, Math.floor(input.score)));
    const source: ExamAttemptSource = input.source ?? 'live_attempt';
    const attemptedAt = input.attemptedAt ?? new Date();

    const res = await this.pool.query<ExamAttemptRow>(
      `INSERT INTO exam_attempts (
         user_id, exam_kind, exam_id, source, score, total,
         wrong_question_ids, fingerprint, attempted_at, created_at
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, NOW())
       ON CONFLICT (user_id, fingerprint) WHERE fingerprint IS NOT NULL DO NOTHING
       RETURNING id, user_id, exam_kind, exam_id, source, score, total,
                 wrong_question_ids, fingerprint, attempted_at, created_at`,
      [
        userId,
        input.examKind,
        input.examId,
        source,
        score,
        total,
        JSON.stringify(dedupWrong),
        input.fingerprint ?? null,
        attemptedAt,
      ]
    );
    if (!res.rows.length && input.fingerprint) {
      // Read the original result in a new statement after a concurrent insert commits.
      const existing = await this.pool.query<ExamAttemptRow>(
        'SELECT * FROM exam_attempts WHERE user_id = $1 AND fingerprint = $2',
        [userId, input.fingerprint]
      );
      return mapExamAttempt(existing.rows[0]);
    }
    return mapExamAttempt(res.rows[0]);
  }

  async listExamAttempts(userId: string, limit = 30): Promise<ExamAttemptRecord[]> {
    const safeLimit = Math.max(1, Math.min(100, Math.floor(limit)));
    const res = await this.pool.query<ExamAttemptRow>(
      `SELECT id, user_id, exam_kind, exam_id, source, score, total,
              wrong_question_ids, fingerprint, attempted_at, created_at
       FROM exam_attempts
       WHERE user_id = $1
       ORDER BY attempted_at DESC, created_at DESC
       LIMIT $2`,
      [userId, safeLimit]
    );
    return res.rows.map(mapExamAttempt);
  }

  async getTodayReviewQueue(
    userId: string,
    limit = 20,
    now: Date = new Date()
  ): Promise<TodayReviewQueueData> {
    const safeLimit = Math.max(1, Math.min(50, Math.floor(limit)));
    const [dueCardsRes, trackedCountRes, latestExamsRes] = await Promise.all([
      this.pool.query<FlashcardReviewRow>(
        `SELECT id, user_id, deck_id, card_id, ease_factor, interval_days,
                repetitions, lapses, next_review_at, last_reviewed_at, version
         FROM flashcard_reviews
         WHERE user_id = $1 AND next_review_at <= $2
         ORDER BY next_review_at ASC
         LIMIT $3`,
        [userId, now, safeLimit]
      ),
      this.pool.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM flashcard_reviews WHERE user_id = $1`,
        [userId]
      ),
      this.pool.query<ExamAttemptRow>(
        `SELECT DISTINCT ON (exam_id)
                id, user_id, exam_kind, exam_id, source, score, total,
                wrong_question_ids, fingerprint, attempted_at, created_at
         FROM exam_attempts
         WHERE user_id = $1
         ORDER BY exam_id, attempted_at DESC, created_at DESC`,
        [userId]
      ),
    ]);

    const wrongItems: TodayReviewQueueItem[] = [];
    for (const row of latestExamsRes.rows) {
      const attempt = mapExamAttempt(row);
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

    const flashcardItems: TodayReviewQueueItem[] = dueCardsRes.rows.map((row) => {
      const card = mapFlashcardReview(row);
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
        trackedFlashcards: Number(trackedCountRes.rows[0]?.total ?? 0),
      },
    };
  }

  async getDashboardSummary(userId: string): Promise<DashboardSummaryData> {
    const [positionsRes, facultyRes, completedIdsRes, libraryCountsRes, reviewQueue, examCountsRes] =
      await Promise.all([
        this.pool.query<PositionRow>(
          `SELECT id, user_id, content_id, faculty_id, section_key, section_index, section_total,
                  reader_progress_pct, media_position_sec, content_version, server_seq, last_studied_at
           FROM study_positions
           WHERE user_id = $1
           ORDER BY last_studied_at DESC, server_seq DESC
           LIMIT 5`,
          [userId]
        ),
        this.pool.query<{ faculty_id: string; completed_count: number; in_progress_count: number }>(
          `SELECT
             faculty_id,
             COUNT(*) FILTER (WHERE status = 'completed')::int AS completed_count,
             COUNT(*) FILTER (WHERE status = 'in_progress')::int AS in_progress_count
           FROM lesson_progress
           WHERE user_id = $1
           GROUP BY faculty_id
           ORDER BY faculty_id ASC`,
          [userId]
        ),
        this.pool.query<{ content_id: string }>(
          `SELECT content_id
           FROM lesson_progress
           WHERE user_id = $1 AND status = 'completed'
           ORDER BY completed_at DESC NULLS LAST, updated_at DESC`,
          [userId]
        ),
        this.pool.query<{ bookmarks_count: number; notes_count: number }>(
          `SELECT
             (SELECT COUNT(*)::int FROM lesson_bookmarks WHERE user_id = $1 AND is_deleted = FALSE) AS bookmarks_count,
             (SELECT COUNT(*)::int FROM lesson_notes WHERE user_id = $1 AND is_deleted = FALSE) AS notes_count`,
          [userId]
        ),
        this.getTodayReviewQueue(userId, 50),
        this.pool.query<{ live_count: number; imported_count: number }>(
          `SELECT
             COUNT(*) FILTER (WHERE source = 'live_attempt')::int AS live_count,
             COUNT(*) FILTER (WHERE source = 'local_import')::int AS imported_count
           FROM exam_attempts
           WHERE user_id = $1`,
          [userId]
        ),
      ]);

    const recentPositions = positionsRes.rows.map(mapPosition);
    const completedByFaculty: FacultyProgressCount[] = facultyRes.rows.map((r) => ({
      facultyId: r.faculty_id,
      completedCount: Number(r.completed_count),
      inProgressCount: Number(r.in_progress_count),
    }));

    const completedTotal = completedByFaculty.reduce((acc, f) => acc + f.completedCount, 0);
    const inProgressTotal = completedByFaculty.reduce((acc, f) => acc + f.inProgressCount, 0);

    return {
      resume: recentPositions[0] ?? null,
      recentPositions,
      completedByFaculty,
      completedContentIds: completedIdsRes.rows.map((r) => r.content_id),
      counts: {
        completedTotal,
        inProgressTotal,
        bookmarksCount: Number(libraryCountsRes.rows[0]?.bookmarks_count ?? 0),
        notesCount: Number(libraryCountsRes.rows[0]?.notes_count ?? 0),
        dueFlashcardsCount: reviewQueue.counts.dueFlashcards,
        wrongAnswersCount: reviewQueue.counts.wrongAnswers,
        liveExamsCount: Number(examCountsRes.rows[0]?.live_count ?? 0),
        importedExamsCount: Number(examCountsRes.rows[0]?.imported_count ?? 0),
      },
    };
  }
}
