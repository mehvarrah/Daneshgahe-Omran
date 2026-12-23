import express, { type Router } from 'express';
import type { BackendConfig } from '../../config/env.ts';
import { sendApiError } from '../../http/errors.ts';
import type { AuthService } from '../auth/service.ts';
import type { RateLimiter } from '../auth/types.ts';
import type { PrivacyRepository } from './types.ts';

export interface PrivacyRouterDeps {
  authService: AuthService;
  privacyRepo: PrivacyRepository;
  rateLimiter: RateLimiter;
  config: BackendConfig;
}

export function createPrivacyRouter(_deps: PrivacyRouterDeps): Router {
  const router = express.Router();
  router.get('/retention-policy', (_req, res) => {
    sendApiError(res, 503, 'SERVICE_UNAVAILABLE', 'Privacy module not yet synced.');
  });
  router.get('/export', (_req, res) => {
    sendApiError(res, 503, 'SERVICE_UNAVAILABLE', 'Privacy export module not yet synced.');
  });
  router.post('/delete', (_req, res) => {
    sendApiError(res, 503, 'SERVICE_UNAVAILABLE', 'Account deletion module not yet synced.');
  });
  return router;
}
