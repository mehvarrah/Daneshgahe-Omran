import express, { type Router, type Request, type Response, type NextFunction } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRateLimitMiddleware,
  createRequireAdminMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import type { RateLimiter } from '../auth/types.ts';
import type { NotificationsService } from './service.ts';
import { isSafeInternalActionRoute } from './types.ts';

const UuidSchema = z.string().uuid('Invalid notification identifier');

const CategoryEnum = z.enum(['announcement', 'academic', 'exam', 'security', 'system']);
const PriorityEnum = z.enum(['low', 'normal', 'high', 'urgent']);

const ListQuerySchema = z.object({
  category: z.enum(['all', 'announcement', 'academic', 'exam', 'security', 'system']).default('all'),
  status: z.enum(['all', 'unread', 'archived']).default('all'),
  search: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
  offset: z.coerce.number().int().min(0).max(5_000).default(0),
});

const PatchNotificationSchema = z
  .object({
    read: z.boolean().optional(),
    archived: z.boolean().optional(),
  })
  .strict()
  .refine(
    (obj) => obj.read !== undefined || obj.archived !== undefined,
    'At least one field (read or archived) is required'
  );

const MarkAllReadSchema = z
  .object({
    category: CategoryEnum.optional(),
  })
  .strict();

const BroadcastBodySchema = z
  .object({
    audience: z.enum(['all', 'students', 'admins', 'user']).default('all'),
    targetUserId: z.string().uuid().optional(),
    category: CategoryEnum.default('announcement'),
    priority: PriorityEnum.default('normal'),
    titleFa: z.string().trim().min(2, 'Persian title is required').max(140),
    titleEn: z.string().trim().max(140).optional(),
    bodyFa: z.string().trim().min(4, 'Persian body is required').max(1000),
    bodyEn: z.string().trim().max(1000).optional(),
    actionRoute: z
      .string()
      .trim()
      .max(200)
      .nullable()
      .optional()
      .refine((v) => isSafeInternalActionRoute(v), 'Action route must be an internal path starting with #/ or /'),
    actionLabelFa: z.string().trim().max(60).nullable().optional(),
    actionLabelEn: z.string().trim().max(60).nullable().optional(),
  })
  .strict()
  .refine(
    (obj) => obj.audience !== 'user' || Boolean(obj.targetUserId),
    'targetUserId is required when audience is "user"'
  );

export function createNotificationsRouter(deps: {
  authService: AuthService;
  notificationsService: NotificationsService;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  /**
   * Real-time Server-Sent Events (SSE) stream for instant notification pushes.
   */
  router.get('/stream', async (req: Request, res: Response) => {
    const auth = res.locals.auth as AuthContext;

    const writeEvent = (eventName: string, payload: unknown) => {
      if (res.writableEnded) return;
      res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
    };

    const unsubscribe = deps.notificationsService.bus.subscribe(auth.user.id, (evt) => {
      writeEvent(evt.type, evt);
    });

    if (!unsubscribe) {
      sendApiError(
        res,
        429,
        'RATE_LIMITED',
        'Too many concurrent notification streams open for this account'
      );
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
    writeEvent('connected', { unreadCount, timestamp: new Date().toISOString() });

    const heartbeat = setInterval(() => {
      if (res.writableEnded) return;
      res.write(': ping\n\n');
    }, 25_000);
    heartbeat.unref?.();

    const cleanup = () => {
      clearInterval(heartbeat);
      unsubscribe();
    };

    req.on('close', cleanup);
    res.on('close', cleanup);
  });

  router.get('/unread-count', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
      res.status(200).json({ unreadCount });
    } catch (err) {
      next(err);
    }
  });

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const parsed = ListQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Invalid query');
        return;
      }
      const data = await deps.notificationsService.listForUser(auth.user.id, parsed.data);
      res.status(200).json(data);
    } catch (err) {
      next(err);
    }
  });

  router.patch('/:notificationId', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const idParsed = UuidSchema.safeParse(req.params.notificationId);
      if (!idParsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid notification identifier');
        return;
      }
      const bodyParsed = PatchNotificationSchema.safeParse(req.body);
      if (!bodyParsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', bodyParsed.error.issues[0]?.message ?? 'Invalid payload');
        return;
      }
      const updated = await deps.notificationsService.updateForUser(
        auth.user.id,
        idParsed.data,
        bodyParsed.data
      );
      if (!updated) {
        sendApiError(res, 404, 'NOT_FOUND', 'Notification not found');
        return;
      }
      const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
      res.status(200).json({ notification: updated, unreadCount });
    } catch (err) {
      next(err);
    }
  });

  router.post('/mark-all-read', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const bodyParsed = MarkAllReadSchema.safeParse(req.body ?? {});
      if (!bodyParsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', bodyParsed.error.issues[0]?.message ?? 'Invalid payload');
        return;
      }
      const markedCount = await deps.notificationsService.markAllReadForUser(
        auth.user.id,
        bodyParsed.data.category
      );
      const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
      res.status(200).json({ ok: true, markedCount, unreadCount });
    } catch (err) {
      next(err);
    }
  });

  router.post('/clear-read', csrfGuard, async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const deletedCount = await deps.notificationsService.clearReadForUser(auth.user.id);
      const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
      res.status(200).json({ ok: true, deletedCount, unreadCount });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:notificationId', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const idParsed = UuidSchema.safeParse(req.params.notificationId);
      if (!idParsed.success) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid notification identifier');
        return;
      }
      const deleted = await deps.notificationsService.deleteForUser(auth.user.id, idParsed.data);
      if (!deleted) {
        sendApiError(res, 404, 'NOT_FOUND', 'Notification not found');
        return;
      }
      const unreadCount = await deps.notificationsService.countUnread(auth.user.id);
      res.status(200).json({ ok: true, unreadCount });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

export function createAdminNotificationsRouter(deps: {
  authService: AuthService;
  notificationsService: NotificationsService;
  rateLimiter?: RateLimiter;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const requireAdmin = createRequireAdminMiddleware();
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  const broadcastLimiter = deps.rateLimiter
    ? createRateLimitMiddleware(deps.rateLimiter, {
        scope: 'admin_broadcast',
        maxHits: 30,
        windowSec: 15 * 60,
      })
    : (_req: Request, _res: Response, next: NextFunction) => next();

  router.use(requireAuth, requireAdmin);

  router.get('/broadcasts', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rawLimit = Number(req.query.limit ?? 25);
      const limit = Number.isFinite(rawLimit) ? Math.min(100, Math.max(1, Math.floor(rawLimit))) : 25;
      const broadcasts = await deps.notificationsService.listBroadcastBatches(limit);
      res.status(200).json({ broadcasts });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    '/broadcast',
    csrfGuard,
    broadcastLimiter,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const auth = res.locals.auth as AuthContext;
        const parsed = BroadcastBodySchema.safeParse(req.body);
        if (!parsed.success) {
          sendApiError(res, 400, 'VALIDATION_ERROR', parsed.error.issues[0]?.message ?? 'Invalid payload');
          return;
        }
        const result = await deps.notificationsService.broadcast({
          senderUserId: auth.user.id,
          audience: parsed.data.audience,
          targetUserId: parsed.data.targetUserId,
          category: parsed.data.category,
          priority: parsed.data.priority,
          titleFa: parsed.data.titleFa,
          titleEn: parsed.data.titleEn,
          bodyFa: parsed.data.bodyFa,
          bodyEn: parsed.data.bodyEn,
          actionRoute: parsed.data.actionRoute ?? null,
          actionLabelFa: parsed.data.actionLabelFa ?? null,
          actionLabelEn: parsed.data.actionLabelEn ?? null,
        });

        await deps.authService.recordAuditEvent({
          actorUserId: auth.user.id,
          action: 'admin.notification_broadcast',
          outcome: 'ok',
          metadataRedacted: {
            batchId: result.batchId,
            audience: parsed.data.audience,
            category: parsed.data.category,
            priority: parsed.data.priority,
            recipientCount: result.recipientCount,
          },
        });

        res.status(201).json({
          ok: true,
          batchId: result.batchId,
          recipientCount: result.recipientCount,
        });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
