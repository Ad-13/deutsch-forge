import { AUTH_COOKIES, CSRF_HEADER } from '@deutsch-forge/shared';
import { pino } from 'pino';
import request, { type Response } from 'supertest';
import { inject } from 'vitest';

import { createApp } from '../src/app.ts';
import { loadEnv } from '../src/config/env.ts';
import { createDb } from '../src/db/client.ts';
import { createUserRepository, hashPassword } from '../src/modules/auth/index.ts';

export const WEB_ORIGIN = 'http://localhost:3001';
export const PASSWORD = 'correct horse battery';

const silent = pino({ level: 'silent' });

export function openTestDb() {
  return createDb(inject('databaseUrl'), silent);
}

type TestDb = ReturnType<typeof openTestDb>;

/** A fresh app has fresh rate-limit counters. */
export function createTestApp(db: TestDb, overrides: Record<string, string> = {}) {
  const env = loadEnv({
    NODE_ENV: 'test',
    DATABASE_URL: inject('databaseUrl'),
    JWT_ACCESS_SECRET: 'test-secret-test-secret-test-secret',
    WEB_ORIGIN,
    ...overrides,
  });
  return createApp({ env, db, logger: silent });
}

export type TestApp = ReturnType<typeof createTestApp>;

export async function createUser(db: TestDb) {
  return createUserRepository(db).save({
    email: `${crypto.randomUUID()}@example.com`,
    name: 'Test User',
    passwordHash: await hashPassword(PASSWORD),
  });
}

export function login(app: TestApp, email: string, password = PASSWORD) {
  return request(app).post('/api/auth/login').set('Origin', WEB_ORIGIN).send({ email, password });
}

/** Raw Set-Cookie lines, attributes included. */
export function setCookieLines(res: Response): string[] {
  const header: unknown = res.headers['set-cookie'];
  return Array.isArray(header) ? header.map(String) : [];
}

/** Cookies kept as a plain object, so a test can replay an old token on purpose. */
export function readCookies(res: Response): Record<string, string> {
  return Object.fromEntries(
    setCookieLines(res).map((line) => {
      const pair = line.slice(0, line.indexOf(';'));
      const separator = pair.indexOf('=');
      return [pair.slice(0, separator), pair.slice(separator + 1)];
    }),
  );
}

function cookieHeader(cookies: Record<string, string>): string {
  return Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}

export function getMe(app: TestApp, cookies: Record<string, string>) {
  return request(app).get('/api/auth/me').set('Cookie', cookieHeader(cookies));
}

/** POST the way the web app does it: cookies, Origin and the CSRF header. */
export function post(app: TestApp, path: string, cookies: Record<string, string>) {
  return request(app)
    .post(path)
    .set('Origin', WEB_ORIGIN)
    .set('Cookie', cookieHeader(cookies))
    .set(CSRF_HEADER, cookies[AUTH_COOKIES.csrf] ?? '');
}
