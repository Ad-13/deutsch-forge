import { AUTH_COOKIES, ErrorResponseSchema, UserResponseSchema } from '@deutsch-forge/shared';
import { SignJWT } from 'jose';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';

import { createUserRepository, hashPassword } from '../src/modules/auth/index.ts';
import {
  createTestApp,
  createUser,
  getMe,
  login,
  openTestDb,
  PASSWORD,
  post,
  readCookies,
  setCookieLines,
  type TestApp,
  WEB_ORIGIN,
} from './testApp.ts';

const db = openTestDb();
afterAll(() => db.close());

let app: TestApp;
let user: Awaited<ReturnType<typeof createUser>>;

beforeEach(async () => {
  app = createTestApp(db);
  user = await createUser(db);
});

const countSessions = async () => {
  const rows = await db.orm.public.RefreshToken.where({ userId: user.id }).select('id').all();
  return rows.length;
};
const errorCode = (body: unknown) => ErrorResponseSchema.parse(body).error.code;

describe('login', () => {
  it('returns the user without the password hash and sets the cookies', async () => {
    const res = await login(app, user.email.toUpperCase());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user });
    expect(UserResponseSchema.parse(res.body).user.email).toBe(user.email);

    const lines = setCookieLines(res);
    const line = (name: string) => lines.find((cookie) => cookie.startsWith(`${name}=`));
    expect(line(AUTH_COOKIES.access)).toMatch(/HttpOnly/);
    expect(line(AUTH_COOKIES.refresh)).toMatch(/Path=\/api\/auth;.*HttpOnly/);
    expect(line(AUTH_COOKIES.csrf)).not.toMatch(/HttpOnly/);
  });

  it('stores only a hash of the refresh token', async () => {
    const cookies = readCookies(await login(app, user.email));
    const [row] = await db.orm.public.RefreshToken.where({ userId: user.id }).all();

    expect(row?.tokenHash).toMatch(/^[0-9a-f]{64}$/);
    expect(row?.tokenHash).not.toBe(cookies[AUTH_COOKIES.refresh]);
  });

  it('answers a wrong password and an unknown email in the same way', async () => {
    const wrongPassword = await login(app, user.email, 'wrong password');
    const unknownEmail = await login(app, 'nobody@example.com');

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body).toEqual(wrongPassword.body);
    expect(setCookieLines(wrongPassword)).toEqual([]);
  });

  it('rejects an invalid body and names the field', async () => {
    const res = await login(app, 'not-an-email');

    expect(res.status).toBe(400);
    expect(ErrorResponseSchema.parse(res.body).error.issues?.[0]?.path).toBe('email');
  });

  it('rejects a request from another origin', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://evil.example')
      .send({ email: user.email, password: PASSWORD });

    expect(res.status).toBe(403);
  });

  it('blocks guessing after ten failures', async () => {
    // Invalid bodies count as failures too and skip the slow bcrypt comparison.
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await login(app, 'not-an-email')).status).toBe(400);
    }
    const res = await login(app, user.email);

    expect(res.status).toBe(429);
    expect(errorCode(res.body)).toBe('RATE_LIMITED');
  });

  it('keeps the five newest sessions', async () => {
    const first = readCookies(await login(app, user.email));
    for (let i = 0; i < 5; i += 1) await login(app, user.email);

    expect(await countSessions()).toBe(5);
    expect((await post(app, '/api/auth/refresh', first)).status).toBe(401);
  });
});

describe('me', () => {
  it('returns the signed-in user', async () => {
    const cookies = readCookies(await login(app, user.email));
    const res = await getMe(app, cookies);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ user });
  });

  it('rejects a missing and a forged token as UNAUTHORIZED', async () => {
    const forged = await new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setExpirationTime('15m')
      .sign(new TextEncoder().encode('another-secret-another-secret-another'));

    for (const cookies of [{}, { [AUTH_COOKIES.access]: forged }]) {
      const res = await getMe(app, cookies);
      expect(res.status).toBe(401);
      expect(errorCode(res.body)).toBe('UNAUTHORIZED');
    }
  });

  it('reports an expired token as TOKEN_EXPIRED', async () => {
    const expired = await new SignJWT()
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(user.id)
      .setExpirationTime(Math.floor(Date.now() / 1000) - 60)
      .sign(new TextEncoder().encode('test-secret-test-secret-test-secret'));
    const res = await getMe(app, { [AUTH_COOKIES.access]: expired });

    expect(res.status).toBe(401);
    expect(errorCode(res.body)).toBe('TOKEN_EXPIRED');
  });
});

describe('refresh', () => {
  it('replaces the refresh token; the old one stops working', async () => {
    const before = readCookies(await login(app, user.email));
    const res = await post(app, '/api/auth/refresh', before);
    const after = readCookies(res);

    expect(res.status).toBe(204);
    expect(after[AUTH_COOKIES.refresh]).not.toBe(before[AUTH_COOKIES.refresh]);
    expect(await countSessions()).toBe(1);
    expect((await getMe(app, after)).status).toBe(200);
    expect((await post(app, '/api/auth/refresh', before)).status).toBe(401);
    expect((await post(app, '/api/auth/refresh', after)).status).toBe(204);
  });

  it('lets only one of two parallel requests use the same token', async () => {
    const cookies = readCookies(await login(app, user.email));
    const responses = await Promise.all([
      post(app, '/api/auth/refresh', cookies),
      post(app, '/api/auth/refresh', cookies),
    ]);

    expect(responses.map(({ status }) => status).toSorted((a, b) => a - b)).toEqual([204, 401]);
    expect(await countSessions()).toBe(1);
  });

  it('rejects an expired refresh token', async () => {
    const cookies = readCookies(await login(app, user.email));
    await db.orm.public.RefreshToken.where({ userId: user.id }).updateAndCount({
      expiresAt: new Date(Date.now() - 1000),
    });

    expect((await post(app, '/api/auth/refresh', cookies)).status).toBe(401);
  });

  it('requires the CSRF token and a trusted origin', async () => {
    const cookies = readCookies(await login(app, user.email));
    const withoutToken = { ...cookies, [AUTH_COOKIES.csrf]: '' };
    const fromAnotherSite = post(app, '/api/auth/refresh', cookies).set(
      'Origin',
      'https://evil.example',
    );

    expect((await post(app, '/api/auth/refresh', withoutToken)).status).toBe(403);
    expect((await fromAnotherSite).status).toBe(403);
    expect((await post(app, '/api/auth/refresh', cookies)).status).toBe(204);
  });
});

describe('logout', () => {
  it('deletes the session and clears every cookie', async () => {
    const cookies = readCookies(await login(app, user.email));
    const res = await post(app, '/api/auth/logout', cookies);

    expect(res.status).toBe(204);
    expect(Object.values(readCookies(res))).toEqual(['', '', '']);
    expect(await countSessions()).toBe(0);
    expect((await post(app, '/api/auth/refresh', cookies)).status).toBe(401);
  });

  it('leaves the other devices signed in', async () => {
    const laptop = readCookies(await login(app, user.email));
    const phone = readCookies(await login(app, user.email));
    await post(app, '/api/auth/logout', laptop);

    expect((await post(app, '/api/auth/refresh', phone)).status).toBe(204);
  });
});

describe('saving a user again (seed script)', () => {
  it('keeps the id, changes the password and signs out every device', async () => {
    const cookies = readCookies(await login(app, user.email));
    const saved = await createUserRepository(db).save({
      email: user.email,
      name: 'Renamed',
      passwordHash: await hashPassword('a completely new password'),
    });

    expect(saved).toEqual({ ...user, name: 'Renamed' });
    expect((await post(app, '/api/auth/refresh', cookies)).status).toBe(401);
    expect((await login(app, user.email)).status).toBe(401);
    expect((await login(app, user.email, 'a completely new password')).status).toBe(200);
  });
});

it('allows the web app to send cookies across origins', async () => {
  const res = await request(app).get('/api/auth/me').set('Origin', WEB_ORIGIN);

  expect(res.headers['access-control-allow-origin']).toBe(WEB_ORIGIN);
  expect(res.headers['access-control-allow-credentials']).toBe('true');
});
