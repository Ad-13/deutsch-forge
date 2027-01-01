/** Public interface of the module. Other modules import from here only. */
import type { Env } from '../../config/env.ts';
import type { Db } from '../../db/client.ts';
import { createAccessTokens } from './accessToken.ts';
import { createAuthController } from './auth.controller.ts';
import { createAuthRoutes } from './auth.routes.ts';
import { createAuthService } from './auth.service.ts';
import { createAuthCookies } from './cookies.ts';
import { createRefreshTokenRepository } from './refreshToken.repository.ts';
import { createRequireAuth } from './requireAuth.ts';
import { createUserRepository } from './user.repository.ts';

export { hashPassword, NewPasswordSchema } from './password.ts';
export { currentUserId } from './requireAuth.ts';
export { createUserRepository } from './user.repository.ts';

const DAY_MS = 24 * 60 * 60_000;
const MAX_SESSIONS_PER_USER = 5;

export function createAuthModule(env: Env, db: Db) {
  const refreshTtlMs = env.REFRESH_TOKEN_TTL_DAYS * DAY_MS;
  const accessTokens = createAccessTokens(env.JWT_ACCESS_SECRET, env.ACCESS_TOKEN_TTL_MIN);

  const service = createAuthService({
    users: createUserRepository(db),
    refreshTokens: createRefreshTokenRepository(db, MAX_SESSIONS_PER_USER),
    accessTokens,
    refreshTtlMs,
  });
  const cookies = createAuthCookies({
    secure: env.NODE_ENV === 'production',
    maxAgeMs: refreshTtlMs,
  });
  const requireAuth = createRequireAuth(accessTokens);

  return {
    requireAuth,
    routes: createAuthRoutes({
      controller: createAuthController(service, cookies),
      requireAuth,
      webOrigin: env.WEB_ORIGIN,
    }),
  };
}
