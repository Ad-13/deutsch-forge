import { timingSafeEqual } from 'node:crypto';

import { AUTH_COOKIES, CSRF_HEADER } from '@deutsch-forge/shared';
import type { RequestHandler } from 'express';

import { ApiError } from '../../http/ApiError.ts';
import { readCookie } from './cookies.ts';

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB);
}

/** Browsers always send Origin with a cross-site POST; tools such as curl do not send it. */
export function requireTrustedOrigin(webOrigin: string): RequestHandler {
  return (req, _res, next) => {
    const { origin } = req.headers;
    if (origin !== undefined && origin !== webOrigin)
      throw ApiError.forbidden('Origin not allowed');
    next();
  };
}

/**
 * Double-submit check. Another site can make the browser send our cookies, but it cannot read
 * them, so it cannot repeat the CSRF cookie in a header.
 */
export const requireCsrfToken: RequestHandler = (req, _res, next) => {
  const cookieToken = readCookie(req, AUTH_COOKIES.csrf);
  const headerToken = req.get(CSRF_HEADER);
  if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
    throw ApiError.forbidden('CSRF token missing or invalid');
  }
  next();
};
