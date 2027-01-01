import { AUTH_COOKIES } from '@deutsch-forge/shared';
import type { Request, RequestHandler } from 'express';

import { ApiError } from '../../http/ApiError.ts';
import type { AccessTokens } from './accessToken.ts';
import { readCookie } from './cookies.ts';

const userIds = new WeakMap<Request, string>();

/** Guards a route. TOKEN_EXPIRED tells the web app to refresh; UNAUTHORIZED, to show the login. */
export function createRequireAuth(accessTokens: AccessTokens): RequestHandler {
  return async (req, _res, next) => {
    const token = readCookie(req, AUTH_COOKIES.access);
    if (!token) throw ApiError.unauthorized();

    const state = await accessTokens.read(token);
    if (state.status === 'expired') {
      throw new ApiError(401, 'TOKEN_EXPIRED', 'Access token has expired');
    }
    if (state.status === 'invalid') throw ApiError.unauthorized();

    userIds.set(req, state.userId);
    next();
  };
}

/** The signed-in user's id. Works only behind requireAuth. */
export function currentUserId(req: Request): string {
  const userId = userIds.get(req);
  if (!userId) throw new Error('currentUserId() was called on a route without requireAuth');
  return userId;
}
