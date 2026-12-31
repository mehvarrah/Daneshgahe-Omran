import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRequireAuthMiddleware,
  ensureCsrfCookie,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { NotificationsService } from '../notifications/service.ts';
import type {
  ExamAttemptRecord,
  FlashcardReviewRecord,
  LearningRepository,
  LessonProgressRecord,
  StudyPositionRecord,
  TodayReviewQueueItem,
} from './types.ts';

const ContentIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid content identifier');

const ReviewKeyParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(80)
  .regex(/^[A-Za-z0-9_.:-]+$/, 'Invalid review identifier');

const FacultyIdSchema = z.string().regex(/^fac(0[1-9]|1[0-3])$/, 'Invalid faculty identifier');

const PutProgressBodySchema = z
  .object({
    facultyId: FacultyIdSchema,
    contentKind: z.enum(['lesson', 'chapter', 'module', 'eng_studio']).default('lesson'),
    status: z.enum(['not_started', 'in_progress', 'completed']),
    contentVersion: z.string().trim().min(1).max(32).optional(),
  })
  .strict();

const PutPositionBodySchema = z
  .object({
    facultyId: FacultyIdSchema,
    sectionKey: z.string().trim().max(120).optional(),
    sectionIndex: z.number().int().min(1).max(999).nullable().optional(),
    sectionTotal: z.number().int().min(1).max(999).nullable().optional(),
    readerProgressPct: z.number().min(0).max(100).optional(),
    mediaPositionSec: z.number().min(0).max(86_400).optional(),
    contentVersion: z.string().trim().min(1).max(32).optional(),
  })
  .strict()
  .refine(
    (v) =>
      v.sectionIndex == null ||
      v.sectionTotal == null ||
      v.sectionIndex <= v.sectionTotal,
    { message: 'sectionIndex cannot exceed sectionTotal', path: ['sectionIndex'] }
  );

const PutFlashcardReviewBodySchema = z
  .object({
    rating: z.enum(['again', 'hard', 'good', 'easy']),
  })
  .strict();

const PostExamAttemptBodySchema = z
  .object({
    attemptId: z.string().regex(/^[A-Za-z0-9_-]{1,80}$/).optional(),
    expectedUserId: z.string().min(1).max(120).optional(),
    examKind: z.enum([
      'chopra_quiz',
      'mecmovies_exam',
      'math_placement',
      'fluids',
      'english_1264',
      'practice',
    ]),
    examId: ContentIdParamSchema,
    score: z.number().int().min(-500).max(500),
    total: z.number().int().min(1).max(500),
    wrongQuestionIds: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(80)
          .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid question identifier')
      )
      .max(50)
      .default([]),
    attemptedAt: z.string().datetime().optional(),
  })
  .strict()
  .refine((v) => v.score <= v.total, {
    message: 'score cannot exceed total',
    path: ['score'],
  })
  .refine((v) => v.score >= -v.total, {
    message: 'score cannot be less than -total',
    path: ['score'],
  });

const LimitQuerySchema = z.coerce.number().int().min(1).max(100).default(30);

function serializeProgress(row: LessonProgressRecord) {
  return {
    id: row.id,
    contentKind: row.contentKind,
    contentId: row.contentId,
    facultyId: row.facultyId,
    contentVersion: row.contentVersion,
    status: row.status,
    completionSource: row.completionSource,
    version: row.version,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function serializePosition(row: StudyPositionRecord) {
  return {
    id: row.id,
    contentId: row.contentId,
    facultyId: row.facultyId,
    sectionKey: row.sectionKey,
    sectionIndex: row.sectionIndex,
    sectionTotal: row.sectionTotal,
    readerProgressPct: row.readerProgressPct,
    mediaPositionSec: row.mediaPositionSec,
    contentVersion: row.contentVersion,
    serverSeq: row.serverSeq,
    lastStudiedAt: row.lastStudiedAt.toISOString(),
  };
}

function serializeFlashcardReview(row: FlashcardReviewRecord) {
  return {
    id: row.id,
    deckId: row.deckId,
    cardId: row.cardId,
    easeFactor: row.easeFactor,
    intervalDays: row.intervalDays,
    repetitions: row.repetitions,
    lapses: row.lapses,
    nextReviewAt: row.nextReviewAt.toISOString(),
    lastReviewedAt: row.lastReviewedAt ? row.lastReviewedAt.toISOString() : null,
    version: row.version,
  };
}

function serializeExamAttempt(row: ExamAttemptRecord) {
  return {
    id: row.id,
    examKind: row.examKind,
    examId: row.examId,
    source: row.source,
    score: row.score,
    total: row.total,
    percent: row.total > 0 ? Math.round((row.score / row.total) * 100) : 0,
    wrongQuestionIds: row.wrongQuestionIds,
    attemptedAt: row.attemptedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
  };
}

function serializeTodayReviewItem(item: TodayReviewQueueItem) {
  if (item.itemKind === 'flashcard') {
    return {
      itemKind: item.itemKind,
      key: item.key,
      reasonCode: item.reasonCode,
      reasonFa: item.reasonFa,
      reasonEn: item.reasonEn,
      facultyId: item.facultyId,
      contentId: item.contentId,
      deckId: item.deckId,
      cardId: item.cardId,
      easeFactor: item.easeFactor,
      intervalDays: item.intervalDays,
      repetitions: item.repetitions,
      lapses: item.lapses,
      nextReviewAt: item.nextReviewAt.toISOString(),
      lastReviewedAt: item.lastReviewedAt ? item.lastReviewedAt.toISOString() : null,
    };
  }
  return {
    itemKind: item.itemKind,
    key: item.key,
    reasonCode: item.reasonCode,
    reasonFa: item.reasonFa,
    reasonEn: item.reasonEn,
    facultyId: item.facultyId,
    contentId: item.contentId,
    examKind: item.examKind,
    examId: item.examId,
    questionId: item.questionId,
    attemptId: item.attemptId,
    attemptSource: item.attemptSource,
    attemptedAt: item.attemptedAt.toISOString(),
  };
}

export function createLearningRouter(deps: {
  authService: AuthService;
  learningRepo: LearningRepository;
  notificationsService?: NotificationsService;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.get('/progress', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const items = await deps.learningRepo.listProgress(auth.user.id);
      res.status(200).json({
        items: items.map(serializeProgress),
        completedContentIds: items
          .filter((item) => item.status === 'completed')
          .map((item) => item.contentId),
      });
    } catch (err) {
      next(err);
    }
  });

  router.put(
    '/progress/:contentId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = ContentIdParamSchema.safeParse(req.params.contentId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid content identifier');
          return;
        }
        const parsedBody = PutProgressBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid lesson progress payload',
            parsedBody.error.issues.map((issue) => ({
              field: issue.path.join('.') || undefined,
              reason: issue.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const saved = await deps.learningRepo.upsertProgress(auth.user.id, {
          contentId: parsedId.data,
          facultyId: parsedBody.data.facultyId,
          contentKind: parsedBody.data.contentKind,
          status: parsedBody.data.status,
          completionSource: 'explicit_user',
          contentVersion: parsedBody.data.contentVersion,
        });

        if (deps.notificationsService && saved.status === 'completed') {
          try {
            const allProgress = await deps.learningRepo.listProgress(auth.user.id);
            const completedCount = allProgress.filter((p) => p.status === 'completed').length;
            await deps.notificationsService.notifyLessonCompletedMilestone({
              userId: auth.user.id,
              completedCount,
              facultyId: parsedBody.data.facultyId,
            });
          } catch {
            // Non-blocking milestone notification
          }
        }

        res.status(200).json({
          ok: true,
          progress: serializeProgress(saved),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.put(
    '/positions/:contentId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = ContentIdParamSchema.safeParse(req.params.contentId);
        if (!parsedId.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid content identifier');
          return;
        }
        const parsedBody = PutPositionBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid study position payload',
            parsedBody.error.issues.map((issue) => ({
              field: issue.path.join('.') || undefined,
              reason: issue.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const saved = await deps.learningRepo.upsertPosition(auth.user.id, {
          contentId: parsedId.data,
          ...parsedBody.data,
        });

        res.status(200).json({
          ok: true,
          position: serializePosition(saved),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  // Phase 7: Today's Review Queue (due flashcards + real wrong exam questions with explicit reasons)
  router.get('/reviews/today', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedLimit = LimitQuerySchema.safeParse(req.query.limit ?? 20);
      const limit = parsedLimit.success ? Math.min(50, parsedLimit.data) : 20;
      const auth = res.locals.auth as AuthContext;
      const [queue, allCards] = await Promise.all([
        deps.learningRepo.getTodayReviewQueue(auth.user.id, limit),
        deps.learningRepo.listFlashcardReviews(auth.user.id),
      ]);

      res.status(200).json({
        items: queue.items.map(serializeTodayReviewItem),
        trackedCards: allCards.map(serializeFlashcardReview),
        counts: queue.counts,
        transparency: {
          selectionBasis: 'sql_due_flashcards_and_exam_wrong_questions',
          schedulerAlgorithm: 'sm2_bounded_ease_1_3',
          formulaFa:
            'فقط فلش‌کارت‌هایی که سررسید مرورشان رسیده (next_review_at <= اکنون) و پرسش‌های اشتباه آخرین آزمون ثبت‌شده در این صف قرار می‌گیرند.',
          formulaEn:
            'Only flashcards due now (next_review_at <= NOW()) and wrong questions from your latest recorded exam attempt per quiz appear here.',
        },
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  // Phase 7: Record a spaced-repetition flashcard review rating
  router.put(
    '/reviews/:deckId/:cardId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedDeck = ReviewKeyParamSchema.safeParse(req.params.deckId);
        const parsedCard = ReviewKeyParamSchema.safeParse(req.params.cardId);
        if (!parsedDeck.success || !parsedCard.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid deckId or cardId');
          return;
        }
        const parsedBody = PutFlashcardReviewBodySchema.safeParse(req.body);
        if (!parsedBody.success) {
          sendApiError(
            res,
            400,
            'VALIDATION_ERROR',
            'Invalid flashcard review rating',
            parsedBody.error.issues.map((issue) => ({
              field: issue.path.join('.') || undefined,
              reason: issue.message,
            }))
          );
          return;
        }

        const auth = res.locals.auth as AuthContext;
        const saved = await deps.learningRepo.upsertFlashcardReview(auth.user.id, {
          deckId: parsedDeck.data,
          cardId: parsedCard.data,
          rating: parsedBody.data.rating,
        });

        res.status(200).json({
          ok: true,
          review: serializeFlashcardReview(saved),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  // Phase 7: Exam Attempt History (explicitly separating live_attempt vs local_import)
  router.get('/exams', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedLimit = LimitQuerySchema.safeParse(req.query.limit ?? 30);
      const limit = parsedLimit.success ? parsedLimit.data : 30;
      const auth = res.locals.auth as AuthContext;
      const attempts = await deps.learningRepo.listExamAttempts(auth.user.id, limit);

      const liveAttempts = attempts.filter((a) => a.source === 'live_attempt').length;
      const localImports = attempts.filter((a) => a.source === 'local_import').length;

      res.status(200).json({
        items: attempts.map(serializeExamAttempt),
        counts: {
          total: attempts.length,
          liveAttempts,
          localImports,
        },
        transparency: {
          liveVsImportSeparated: true,
        },
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  // Phase 7: Record a verified live exam/checkpoint attempt (server always enforces source='live_attempt')
  router.post('/exams', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedBody = PostExamAttemptBodySchema.safeParse(req.body);
      if (!parsedBody.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid exam attempt payload',
          parsedBody.error.issues.map((issue) => ({
            field: issue.path.join('.') || undefined,
            reason: issue.message,
          }))
        );
        return;
      }

      const auth = res.locals.auth as AuthContext;
      if (parsedBody.data.expectedUserId && parsedBody.data.expectedUserId !== auth.user.id) {
        sendApiError(res, 409, 'CONFLICT', 'Exam account changed.');
        return;
      }
      const saved = await deps.learningRepo.createExamAttempt(auth.user.id, {
        fingerprint: parsedBody.data.attemptId ? 'live:' + parsedBody.data.attemptId : null,
        examKind: parsedBody.data.examKind,
        examId: parsedBody.data.examId,
        source: 'live_attempt',
        score: parsedBody.data.score,
        total: parsedBody.data.total,
        wrongQuestionIds: parsedBody.data.wrongQuestionIds,
        attemptedAt: parsedBody.data.attemptedAt ? new Date(parsedBody.data.attemptedAt) : undefined,
      });

      if (deps.notificationsService) {
        try {
          await deps.notificationsService.notifyExamRecorded({
            userId: auth.user.id,
            examId: saved.examId,
            score: saved.score,
            total: saved.total,
          });
        } catch {
          // Non-blocking exam notification
        }
      }

      res.status(201).json({
        ok: true,
        attempt: serializeExamAttempt(saved),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

export function createDashboardRouter(deps: {
  authService: AuthService;
  learningRepo: LearningRepository;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);

  router.use(requireAuth);

  router.get('/summary', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const [me, summary] = await Promise.all([
        deps.authService.getMe(auth.user),
        deps.learningRepo.getDashboardSummary(auth.user.id),
      ]);
      const csrfToken = ensureCsrfCookie(req, res, deps.config);

      res.status(200).json({
        user: {
          id: me.id,
          email: me.email,
          emailVerified: me.emailVerified,
          role: me.role,
        },
        profile: me.profile,
        csrfToken,
        resume: summary.resume ? serializePosition(summary.resume) : null,
        recentPositions: summary.recentPositions.map(serializePosition),
        completedByFaculty: summary.completedByFaculty,
        completedContentIds: summary.completedContentIds,
        counts: summary.counts,
        transparency: {
          completionRule: 'explicit_completed_only',
          visitingUpdatesResumeOnly: true,
        },
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
