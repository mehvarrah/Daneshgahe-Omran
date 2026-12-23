import express, { type Router } from 'express';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import type { AuthService } from '../auth/service.ts';
import type { SyncRepository } from './types.ts';

export interface SyncRouterDeps {
  authService: AuthService;
  syncRepo: SyncRepository;
  config: BackendConfig;
}

export function createSyncRouter(_deps: SyncRouterDeps): Router {
  const router = express.Router();
  router.use((_req, res) => {
    sendApiError(res, 503, 'SERVICE_UNAVAILABLE', 'Sync module not yet synced.');
  });
  return router;
}
