import express, { type Router } from 'express';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import type { AuthService } from '../auth/service.ts';
import type { ProjectsRepository } from './types.ts';

export interface ProjectsRouterDeps {
  authService: AuthService;
  projectsRepo: ProjectsRepository;
  config: BackendConfig;
}

export function createProjectsRouter(_deps: ProjectsRouterDeps): Router {
  const router = express.Router();
  router.use((_req, res) => {
    sendApiError(res, 503, 'SERVICE_UNAVAILABLE', 'Cloud projects module not yet synced.');
  });
  return router;
}
