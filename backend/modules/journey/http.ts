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
import type { JourneyRepository } from './types.ts';

const AttemptSchema = z
  .object({
    attemptId: z.string().trim().min(1).max(120),
    itemId: z.string().trim().min(1).max(120),
    slot: z.number().int().min(0).max(500),
    ok: z.boolean(),
    mode: z.enum(['lesson', 'placement', 'review', 'sprint']),
    answeredAt: z.string().datetime({ offset: true }),
    sprintGoal: z.enum(['exam', 'engineer', 'graduate']).optional(),
    sprintScore: z.number().int().min(0).max(5).optional(),
  })
  .strict();

const PreferencesSchema = z
  .object({
    goal: z.enum(['exam', 'engineer', 'graduate']),
    target: z.union([z.literal(2), z.literal(4), z.literal(8)]),
    specialty: z.string().trim().min(1).max(60),
    startAt: z.string().trim().min(1).max(120).optional(),
  })
  .strict();

const SyncBodySchema = z
  .object({
    baseServerSeq: z.number().int().min(0).max(1_000_000_000).optional(),
    preferences: PreferencesSchema.optional(),
    clientUpdatedAt: z.string().datetime({ offset: true }).optional(),
    pendingAttempts: z.array(AttemptSchema).max(200),
  })
  .strict();

const MigrateGuestBodySchema = z
  .object({
    migrationId: z.string().trim().min(1).max(120),
    guestProgress: z.record(z.string(), z.unknown()),
    clientUpdatedAt: z.string().datetime({ offset: true }).optional(),
  })
  .strict();

export function createJourneyRouter(deps: {
  authService: AuthService;
  journeyRepo: JourneyRepository;
  config: BackendConfig;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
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
        const result = await deps.journeyRepo.sync({
          userId: auth.user.id,
          ...parsed.data,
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
