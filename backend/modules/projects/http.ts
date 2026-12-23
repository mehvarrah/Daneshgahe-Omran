import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError, type ApiErrorCode, type ApiErrorDetail } from '../../http/errors.ts';
import {
  createCsrfAndOriginMiddleware,
  createRequireAuthMiddleware,
  type AuthContext,
} from '../auth/http_security.ts';
import type { AuthService } from '../auth/service.ts';
import {
  frame2dProjectPayloadSchema,
  MAX_FRAME2D_PAYLOAD_BYTES,
  MAX_PROJECTS_PER_USER,
  measureJsonPayloadBytes,
} from './frame2d_schema.ts';
import type { ProjectsRepository, SavedProjectKind } from './types.ts';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const listQuerySchema = z.object({
  kind: z.enum(['frame2d']).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

const createProjectBodySchema = z.object({
  projectKind: z.literal('frame2d'),
  title: z.string().trim().min(1, 'Project title is required').max(140),
  schemaVersion: z.literal(1).default(1),
  payload: z.unknown(),
});

const updateProjectBodySchema = z.object({
  title: z.string().trim().min(1, 'Project title is required').max(140),
  schemaVersion: z.literal(1).default(1),
  expectedVersion: z.number().int().min(1),
  payload: z.unknown(),
});

export interface ProjectsRouterDeps {
  authService: AuthService;
  projectsRepo: ProjectsRepository;
  config: Pick<BackendConfig, 'NODE_ENV' | 'APP_URL'>;
}

function toZodDetails(issues: z.ZodIssue[]): ApiErrorDetail[] {
  return issues.slice(0, 8).map((i) => ({
    field: i.path.join('.') || undefined,
    reason: i.message,
  }));
}

function validateAndMeasureFrame2DPayload(
  rawPayload: unknown
):
  | { ok: true; payload: Record<string, unknown>; sizeBytes: number }
  | { ok: false; status: 400 | 413; code: ApiErrorCode; message: string; details?: ApiErrorDetail[] } {
  if (!rawPayload || typeof rawPayload !== 'object' || Array.isArray(rawPayload)) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Project payload must be a JSON object containing a Frame 2D model.',
    };
  }

  // Enforce strict byte size cap BEFORE deep schema parsing to protect server CPU/RAM
  let rawBytes = 0;
  try {
    rawBytes = measureJsonPayloadBytes(rawPayload);
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Project payload could not be serialized as JSON.',
    };
  }
  if (rawBytes > MAX_FRAME2D_PAYLOAD_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: `Frame 2D project exceeds the ${Math.round(MAX_FRAME2D_PAYLOAD_BYTES / 1024)} KB size limit.`,
      details: [
        {
          field: 'payload',
          reason: `sizeBytes=${rawBytes} exceeds maxBytes=${MAX_FRAME2D_PAYLOAD_BYTES}`,
        },
      ],
    };
  }

  const parsed = frame2dProjectPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Invalid Frame 2D project payload structure.',
      details: toZodDetails(parsed.error.issues),
    };
  }

  const cleanPayload = parsed.data as unknown as Record<string, unknown>;
  const cleanBytes = measureJsonPayloadBytes(cleanPayload);
  if (cleanBytes > MAX_FRAME2D_PAYLOAD_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: `Frame 2D project exceeds the ${Math.round(MAX_FRAME2D_PAYLOAD_BYTES / 1024)} KB size limit.`,
      details: [
        {
          field: 'payload',
          reason: `sizeBytes=${cleanBytes} exceeds maxBytes=${MAX_FRAME2D_PAYLOAD_BYTES}`,
        },
      ],
    };
  }

  return { ok: true, payload: cleanPayload, sizeBytes: cleanBytes };
}

export function createProjectsRouter(deps: ProjectsRouterDeps): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const parsed = listQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid projects query parameters.',
          toZodDetails(parsed.error.issues)
        );
        return;
      }

      const items = await deps.projectsRepo.listProjects(auth.user.id, {
        projectKind: parsed.data.kind as SavedProjectKind | undefined,
        limit: parsed.data.limit ?? 50,
      });

      res.status(200).json({
        items,
        limits: {
          maxPayloadBytes: MAX_FRAME2D_PAYLOAD_BYTES,
          maxProjectsPerUser: MAX_PROJECTS_PER_USER,
        },
        serverTime: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:projectId', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const projectId = String(req.params.projectId ?? '').trim();
      if (!UUID_RE.test(projectId)) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid project identifier.');
        return;
      }

      const project = await deps.projectsRepo.getProjectById(auth.user.id, projectId);
      if (!project) {
        sendApiError(res, 404, 'NOT_FOUND', 'Saved project not found.');
        return;
      }

      res.status(200).json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const parsedBody = createProjectBodySchema.safeParse(req.body);
      if (!parsedBody.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid project metadata or unsupported project kind.',
          toZodDetails(parsedBody.error.issues)
        );
        return;
      }

      const validated = validateAndMeasureFrame2DPayload(parsedBody.data.payload);
      if (!validated.ok) {
        sendApiError(res, validated.status, validated.code, validated.message, validated.details);
        return;
      }

      const activeCount = await deps.projectsRepo.countActiveProjects(auth.user.id);
      if (activeCount >= MAX_PROJECTS_PER_USER) {
        sendApiError(
          res,
          400,
          'PROJECT_LIMIT_REACHED',
          `You can keep up to ${MAX_PROJECTS_PER_USER} saved projects in your account. Delete an older project first.`
        );
        return;
      }

      const project = await deps.projectsRepo.createProject(auth.user.id, {
        projectKind: parsedBody.data.projectKind,
        title: parsedBody.data.title,
        schemaVersion: parsedBody.data.schemaVersion,
        sizeBytes: validated.sizeBytes,
        payload: validated.payload,
      });

      res.status(201).json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.put('/:projectId', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const projectId = String(req.params.projectId ?? '').trim();
      if (!UUID_RE.test(projectId)) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid project identifier.');
        return;
      }

      const parsedBody = updateProjectBodySchema.safeParse(req.body);
      if (!parsedBody.success) {
        sendApiError(
          res,
          400,
          'VALIDATION_ERROR',
          'Invalid project update payload.',
          toZodDetails(parsedBody.error.issues)
        );
        return;
      }

      const validated = validateAndMeasureFrame2DPayload(parsedBody.data.payload);
      if (!validated.ok) {
        sendApiError(res, validated.status, validated.code, validated.message, validated.details);
        return;
      }

      const result = await deps.projectsRepo.updateProject(auth.user.id, projectId, {
        title: parsedBody.data.title,
        schemaVersion: parsedBody.data.schemaVersion,
        sizeBytes: validated.sizeBytes,
        payload: validated.payload,
        expectedVersion: parsedBody.data.expectedVersion,
      });

      if (result.status === 'not_found') {
        sendApiError(res, 404, 'NOT_FOUND', 'Saved project not found.');
        return;
      }

      if (result.status === 'conflict') {
        sendApiError(
          res,
          409,
          'VERSION_CONFLICT',
          'A newer version of this project was saved on another device. Reload the latest version or save as a new copy.',
          [
            { field: 'currentVersion', reason: String(result.currentVersion) },
            { field: 'updatedAt', reason: result.updatedAt },
          ]
        );
        return;
      }

      res.status(200).json({ project: result.project });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:projectId', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const auth = res.locals.auth as AuthContext;
      const projectId = String(req.params.projectId ?? '').trim();
      if (!UUID_RE.test(projectId)) {
        sendApiError(res, 400, 'VALIDATION_ERROR', 'Invalid project identifier.');
        return;
      }

      const deleted = await deps.projectsRepo.deleteProject(auth.user.id, projectId);
      if (!deleted) {
        sendApiError(res, 404, 'NOT_FOUND', 'Saved project not found.');
        return;
      }

      res.status(200).json({ deleted: true, id: projectId });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
