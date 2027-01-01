import { randomBytes } from 'node:crypto';

import { AUTH_COOKIES } from '@deutsch-forge/shared';
import type { CookieOptions, Request, Response } from 'express';

import type { TokenPair } from './auth.service.ts';

export function readCookie(req: Request, name: string): string | undefined {
  const value = (req.cookies as Record<string, unknown>)[name];
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function createAuthCookies({ secure, maxAgeMs }: { secure: boolean; maxAgeMs: number }) {
  const base: CookieOptions = { secure, sameSite: 'lax' };

  // httpOnly hides a cookie from JavaScript, so injected code cannot steal the tokens.
  // The CSRF cookie is the exception: the web app has to read it and repeat it in a header.
  // The refresh cookie goes only to /api/auth, not with every request.
  const options = {
    access: { ...base, httpOnly: true, path: '/' },
    refresh: { ...base, httpOnly: true, path: '/api/auth' },
    csrf: { ...base, httpOnly: false, path: '/' },
  } satisfies Record<keyof typeof AUTH_COOKIES, CookieOptions>;

  return {
    set(res: Response, { accessToken, refreshToken }: TokenPair): void {
      const csrfToken = randomBytes(32).toString('base64url');
      // The access cookie outlives the token inside it. The server then sees "expired" instead of
      // "absent" and can tell the web app that a refresh is worth trying.
      res.cookie(AUTH_COOKIES.access, accessToken, { ...options.access, maxAge: maxAgeMs });
      res.cookie(AUTH_COOKIES.refresh, refreshToken, { ...options.refresh, maxAge: maxAgeMs });
      res.cookie(AUTH_COOKIES.csrf, csrfToken, { ...options.csrf, maxAge: maxAgeMs });
    },

    clear(res: Response): void {
      res.clearCookie(AUTH_COOKIES.access, options.access);
      res.clearCookie(AUTH_COOKIES.refresh, options.refresh);
      res.clearCookie(AUTH_COOKIES.csrf, options.csrf);
    },
  };
}

export type AuthCookies = ReturnType<typeof createAuthCookies>;
