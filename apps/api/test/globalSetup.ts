import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    databaseUrl: string;
  }
}

const run = promisify(execFile);

/**
 * Starts PostgreSQL compiled to WebAssembly in memory and applies the real migrations to it.
 * No Docker, no network, and nothing touches the Neon database.
 */
export default async function setup(project: TestProject) {
  const database = await PGlite.create();
  const server = new PGLiteSocketServer({ db: database, port: 0, maxConnections: 20 });
  await server.start();

  const databaseUrl = `postgresql://postgres:postgres@${server.getServerConn()}/postgres?sslmode=disable`;
  await run('npx', ['prisma', 'db', 'migrate', '--db', databaseUrl, '--no-advance-ref'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, PRISMA_DISABLE_TELEMETRY: '1' },
  });
  project.provide('databaseUrl', databaseUrl);

  return async () => {
    await server.stop();
    await database.close();
  };
}
