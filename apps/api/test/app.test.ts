import { ErrorResponseSchema, HealthResponseSchema } from '@deutsch-forge/shared';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';

import { loadEnv } from '../src/config/env.ts';
import { createTestApp, openTestDb } from './testApp.ts';

const db = openTestDb();
afterAll(() => db.close());

const app = createTestApp(db);

const postRaw = (body: string) =>
  request(app).post('/api/auth/login').set('Content-Type', 'application/json').send(body);

const loadInvalidEnv = () =>
  loadEnv({ DATABASE_URL: 'mysql://user:secret@host', JWT_ACCESS_SECRET: 'ab' });

describe('app', () => {
  it('answers GET /health in the shared format', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(HealthResponseSchema.parse(res.body).service).toBe('api');
  });

  it('answers an unknown route with 404', async () => {
    const res = await request(app).get('/nope');

    expect(res.status).toBe(404);
    expect(ErrorResponseSchema.parse(res.body).error.code).toBe('NOT_FOUND');
  });

  it('answers broken JSON with 400 and an oversized body with 413', async () => {
    expect((await postRaw('{"email":')).status).toBe(400);
    expect((await postRaw(JSON.stringify({ email: 'a'.repeat(200_000) }))).status).toBe(413);
  });

  it('hides the details of an unexpected error', async () => {
    const brokenDb = openTestDb();
    await brokenDb.close();
    const res = await request(createTestApp(brokenDb))
      .post('/api/auth/login')
      .send({ email: 'someone@example.com', password: 'whatever' });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { code: 'INTERNAL', message: 'Internal server error' } });
  });
});

describe('loadEnv', () => {
  const valid = {
    DATABASE_URL: 'postgresql://user:secret@localhost:5432/db',
    JWT_ACCESS_SECRET: 'x'.repeat(32),
  };

  it('applies defaults and normalises the web origin', () => {
    const env = loadEnv({ ...valid, WEB_ORIGIN: 'https://app.example.com/' });

    expect(env).toMatchObject({ PORT: 3000, WEB_ORIGIN: 'https://app.example.com' });
  });

  it('names every wrong variable without printing its value', () => {
    expect(loadInvalidEnv).toThrow(
      /DATABASE_URL[\s\S]*JWT_ACCESS_SECRET|JWT_ACCESS_SECRET[\s\S]*DATABASE_URL/,
    );
    expect(loadInvalidEnv).not.toThrow(/secret@host/);
  });
});
