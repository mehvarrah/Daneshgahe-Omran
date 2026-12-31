import express, { type NextFunction, type Request, type Response, type Router } from 'express';
import { z } from 'zod';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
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
import type { NotificationsService } from '../notifications/service.ts';
import type { ProjectsRepository, SavedProjectKind } from './types.ts';

export interface ProjectsRouterDeps {
  authService: AuthService;
  projectsRepo: ProjectsRepository;
  notificationsService?: NotificationsService;
  config: BackendConfig;
}

const ProjectIdParamSchema = z.string().uuid('Invalid project identifier');

const CreateProjectBodySchema = z
  .object({
    projectKind: z.enum(['frame2d', 'soil_lab', 'fac11_capstone']),
    title: z.string().trim().min(1).max(200),
    schemaVersion: z.number().int().min(1).max(100).default(1),
    payload: z.record(z.string(), z.unknown()),
  })
  .strict();

const UpdateProjectBodySchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    schemaVersion: z.number().int().min(1).max(100).default(1),
    expectedVersion: z.number().int().min(1).max(1_000_000),
    payload: z.record(z.string(), z.unknown()),
  })
  .strict();

const ListQuerySchema = z.object({
  kind: z.enum(['frame2d', 'soil_lab', 'fac11_capstone']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

function validationError(res: Response, message: string, issues?: z.ZodIssue[]): void {
  sendApiError(
    res,
    400,
    'VALIDATION_ERROR',
    message,
    issues?.map((i) => ({ field: i.path.join('.') || undefined, reason: i.message }))
  );
}

/**
 * Validates payload size/schema for a project kind. Returns the measured
 * size in bytes, or null after sending a 400/413 error response.
 */
function validateProjectPayload(
  res: Response,
  projectKind: SavedProjectKind,
  payload: Record<string, unknown>
): number | null {
  const sizeBytes = measureJsonPayloadBytes(payload);
  if (sizeBytes > MAX_FRAME2D_PAYLOAD_BYTES) {
    sendApiError(
      res,
      413,
      'PAYLOAD_TOO_LARGE',
      `Project payload exceeds the ${MAX_FRAME2D_PAYLOAD_BYTES}-byte limit`
    );
    return null;
  }
  if (projectKind === 'frame2d') {
    const parsed = frame2dProjectPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      validationError(res, 'Invalid Frame 2D project payload', parsed.error.issues);
      return null;
    }
  }
  return sizeBytes;
}

export function createProjectsRouter(deps: ProjectsRouterDeps): Router {
  const router = express.Router();
  const requireAuth = createRequireAuthMiddleware(deps.authService);
  const csrfGuard = createCsrfAndOriginMiddleware(deps.config);

  router.use(requireAuth);

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = ListQuerySchema.safeParse({
        kind: typeof req.query.kind === 'string' && req.query.kind ? req.query.kind : undefined,
        limit: req.query.limit !== undefined ? req.query.limit : undefined,
      });
      if (!parsed.success) {
        validationError(res, 'Invalid projects query parameters', parsed.error.issues);
        return;
      }
      const auth = res.locals.auth as AuthContext;
      const items = await deps.projectsRepo.listProjects(auth.user.id, {
        projectKind: parsed.data.kind,
        limit: parsed.data.limit,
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

  router.post('/', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = CreateProjectBodySchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, 'Invalid project payload', parsed.error.issues);
        return;
      }
      const sizeBytes = validateProjectPayload(res, parsed.data.projectKind, parsed.data.payload);
      if (sizeBytes === null) return;

      const auth = res.locals.auth as AuthContext;
      const activeCount = await deps.projectsRepo.countActiveProjects(auth.user.id);
      if (activeCount >= MAX_PROJECTS_PER_USER) {
        sendApiError(
          res,
          409,
          'PROJECT_LIMIT_REACHED',
          `Project limit reached (${MAX_PROJECTS_PER_USER} saved projects per account)`
        );
        return;
      }

      const project = await deps.projectsRepo.createProject(auth.user.id, {
        projectKind: parsed.data.projectKind,
        title: parsed.data.title,
        schemaVersion: parsed.data.schemaVersion,
        sizeBytes,
        payload: parsed.data.payload,
      });
      if (deps.notificationsService) {
        try {
          await deps.notificationsService.notifyProjectSaved({
            userId: auth.user.id,
            projectKind: parsed.data.projectKind,
            title: parsed.data.title,
          });
        } catch {
          // Non-blocking project save notice
        }
      }
      res.status(201).json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:projectId', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedId = ProjectIdParamSchema.safeParse(req.params.projectId);
      if (!parsedId.success) {
        validationError(res, 'Invalid project identifier');
        return;
      }
      const auth = res.locals.auth as AuthContext;
      const project = await deps.projectsRepo.getProjectById(auth.user.id, parsedId.data);
      if (!project) {
        sendApiError(res, 404, 'NOT_FOUND', 'Project not found');
        return;
      }
      res.status(200).json({ project });
    } catch (err) {
      next(err);
    }
  });

  router.put('/:projectId', csrfGuard, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsedId = ProjectIdParamSchema.safeParse(req.params.projectId);
      if (!parsedId.success) {
        validationError(res, 'Invalid project identifier');
        return;
      }
      const parsed = UpdateProjectBodySchema.safeParse(req.body);
      if (!parsed.success) {
        validationError(res, 'Invalid project update payload', parsed.error.issues);
        return;
      }
      const auth = res.locals.auth as AuthContext;
      const existing = await deps.projectsRepo.getProjectById(auth.user.id, parsedId.data);
      if (!existing) {
        sendApiError(res, 404, 'NOT_FOUND', 'Project not found');
        return;
      }
      const sizeBytes = validateProjectPayload(res, existing.projectKind, parsed.data.payload);
      if (sizeBytes === null) return;

      const result = await deps.projectsRepo.updateProject(auth.user.id, parsedId.data, {
        title: parsed.data.title,
        schemaVersion: parsed.data.schemaVersion,
        sizeBytes,
        payload: parsed.data.payload,
        expectedVersion: parsed.data.expectedVersion,
      });
      if (result.status === 'not_found') {
        sendApiError(res, 404, 'NOT_FOUND', 'Project not found');
        return;
      }
      if (result.status === 'conflict') {
        sendApiError(
          res,
          409,
          'VERSION_CONFLICT',
          `Project was modified elsewhere (current version ${result.currentVersion}); reload before saving`
        );
        return;
      }
      res.status(200).json({ project: result.project });
    } catch (err) {
      next(err);
    }
  });

  router.delete(
    '/:projectId',
    csrfGuard,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const parsedId = ProjectIdParamSchema.safeParse(req.params.projectId);
        if (!parsedId.success) {
          validationError(res, 'Invalid project identifier');
          return;
        }
        const auth = res.locals.auth as AuthContext;
        const deleted = await deps.projectsRepo.deleteProject(auth.user.id, parsedId.data);
        if (!deleted) {
          sendApiError(res, 404, 'NOT_FOUND', 'Project not found');
          return;
        }
        res.status(200).json({ deleted: true, id: parsedId.data });
      } catch (err) {
        next(err);
      }
    }
  );

  return router;
}
