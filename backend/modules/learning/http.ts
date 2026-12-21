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
import type { LearningRepository, LessonProgressRecord, StudyPositionRecord } from './types.ts';

const ContentIdParamSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_.:/-]+$/, 'Invalid content identifier');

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

export function createLearningRouter(deps: {
  authService: AuthService;
  learningRepo: LearningRepository;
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
