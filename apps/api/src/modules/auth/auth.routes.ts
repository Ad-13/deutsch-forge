import { type RequestHandler, Router } from 'express';

import { createRateLimit } from '../../http/rateLimit.ts';
import type { AuthController } from './auth.controller.ts';
import { requireCsrfToken, requireTrustedOrigin } from './csrf.ts';

interface AuthRoutesDeps {
  controller: AuthController;
  requireAuth: RequestHandler;
  webOrigin: string;
}

export function createAuthRoutes({ controller, requireAuth, webOrigin }: AuthRoutesDeps): Router {
  const router = Router();
  const trustedOrigin = requireTrustedOrigin(webOrigin);
  const loginLimit = createRateLimit({ windowMs: 15 * 60_000, limit: 10, failuresOnly: true });

  router.post('/login', trustedOrigin, loginLimit, controller.login);
  router.post('/refresh', trustedOrigin, requireCsrfToken, controller.refresh);
  router.post('/logout', trustedOrigin, requireCsrfToken, controller.logout);
  router.get('/me', requireAuth, controller.me);

  return router;
}
