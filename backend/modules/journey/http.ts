import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { NotificationsService } from '../notifications/service.ts';
import type { JourneyRepository } from './types.ts';

import { JourneyAttemptEventSchema } from '../../../src/lib/journey/sync_merge.ts';
import { progressSchema } from '../../../src/lib/journey/progress_state.ts';
import { missionIds } from '../../../src/lib/journey/mission_catalog.ts';
import { studySchema } from '../../../src/lib/journey/study_records.ts';
import { specialties } from '../../../src/data/journey.ts';

const PreferencesSchema = z
  .object({
    examDate: progressSchema.shape.examDate,
    goal: progressSchema.shape.goal,
    best: progressSchema.shape.best.optional(),
    target: z.union([z.literal(2), z.literal(4), z.literal(8)]),
    specialty: z.enum(Object.keys(specialties) as (keyof typeof specialties)[]),
    startAt: z.string().refine(id => missionIds.includes(id)).optional(),
  })
  .strict();

const SyncBodySchema = z
  .object({
    expectedUserId: z.string().max(120).optional(),
    study: studySchema.optional(),
    placed: progressSchema.shape.placed.optional(),
    baseServerSeq: z.number().int().min(0).max(1_000_000_000).optional(),
    preferences: PreferencesSchema.optional(),
    clientUpdatedAt: z.string().datetime({ offset: true }).optional(),
    pendingAttempts: z.array(JourneyAttemptEventSchema).max(200),
  })
  .strict();

const MigrateGuestBodySchema = z
  .object({
    migrationId: z.string().trim().min(1).max(120),
    expectedUserId: z.string().max(120).optional(),
    guestProgress: progressSchema,
    clientUpdatedAt: z.string().datetime({ offset: true }).optional(),
  })
  .strict();

export function createJourneyRouter(deps: {
  authService: AuthService;
  journeyRepo: JourneyRepository;
  notificationsService?: NotificationsService;
  config: BackendConfig;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      if (req.query.owner && req.query.owner !== auth.user.id) {
        sendApiError(res, 409, 'CONFLICT', 'Journey account changed.');
        return;
      }
      const state = await deps.journeyRepo.getState(auth.user.id);
      res.status(200).json({ state, serverTime: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/sync',
    csrfGuard,
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = SyncBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid journey sync payload.');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        if (parsed.data.expectedUserId && parsed.data.expectedUserId !== auth.user.id) {
          sendApiError(res, 409, 'CONFLICT', 'Journey account changed.');
          return;
        }
        const result = await deps.journeyRepo.sync({
          userId: auth.user.id,
          ...parsed.data,
        });
        if (deps.notificationsService && result.state?.progress && typeof result.state.progress === 'object') {
          try {
            const p = result.state.progress as Record<string, unknown>;
            const xp = typeof p.xp === 'number' && Number.isFinite(p.xp) ? p.xp : 0;
            const streak = typeof p.streak === 'number' && Number.isFinite(p.streak) ? p.streak : 0;
            if (xp >= 100 || streak >= 3) {
              await deps.notificationsService.notifyJourneyMilestones({
                userId: auth.user.id,
                xp,
                streak,
              });
            }
          } catch {
            // Non-blocking journey milestone notification
          }
        }
        res.status(200).json({
          ok: true,
          ...result,
          serverTime: new Date().toISOString(),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  router.post(
    '/migrate-guest',
    csrfGuard,
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsed = MigrateGuestBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid guest migration payload.');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        if (parsed.data.expectedUserId && parsed.data.expectedUserId !== auth.user.id) {
          sendApiError(res, 409, 'CONFLICT', 'Journey account changed.');
          return;
        }
        const result = await deps.journeyRepo.migrateGuest({
          userId: auth.user.id,
          migrationId: parsed.data.migrationId,
          guestProgress: parsed.data.guestProgress,
          clientUpdatedAt: parsed.data.clientUpdatedAt,
        });
        res.status(200).json({
          ok: true,
          ...result,
          serverTime: new Date().toISOString(),
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
