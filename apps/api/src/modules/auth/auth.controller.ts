import { AUTH_COOKIES, LoginRequestSchema, type UserResponse } from '@deutsch-forge/shared';
import type { Request, Response } from 'express';

import { ApiError } from '../../http/ApiError.ts';
import type { AuthService } from './auth.service.ts';
import { type AuthCookies, readCookie } from './cookies.ts';
import { currentUserId } from './requireAuth.ts';

export function createAuthController(service: AuthService, cookies: AuthCookies) {
  return {
    login: async (req: Request, res: Response): Promise<void> => {
      const { user, tokens } = await service.login(LoginRequestSchema.parse(req.body));
      cookies.set(res, tokens);
      res.json({ user } satisfies UserResponse);
    },

    me: async (req: Request, res: Response): Promise<void> => {
      const user = await service.getUser(currentUserId(req));
      res.json({ user } satisfies UserResponse);
    },

    refresh: async (req: Request, res: Response): Promise<void> => {
      const token = readCookie(req, AUTH_COOKIES.refresh);
      if (!token) throw ApiError.unauthorized('Refresh token is missing');

      cookies.set(res, await service.refresh(token));
      res.status(204).end();
    },

    logout: async (req: Request, res: Response): Promise<void> => {
      await service.logout(readCookie(req, AUTH_COOKIES.refresh));
      cookies.clear(res);
      res.status(204).end();
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
