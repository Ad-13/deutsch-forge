import { readFileSync } from 'node:fs';

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import type { Logger } from 'pino';
import { z } from 'zod';

import type { Env } from './config/env.ts';
import type { Db } from './db/client.ts';
import { errorHandler, notFound } from './http/errorHandler.ts';
import { createRateLimit } from './http/rateLimit.ts';
import { requestLogger } from './http/requestLogger.ts';
import { createAuthModule } from './modules/auth/index.ts';
import { createHealthRoutes } from './modules/health/index.ts';

// package.json is one level above both src/ and dist/.
const { version } = z
  .object({ version: z.string() })
  .parse(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')));

interface AppDeps {
  env: Env;
  db: Db;
  logger: Logger;
}

/** Wires the modules together. Everything comes in as an argument, so tests pass their own. */
export function createApp({ env, db, logger }: AppDeps): Express {
  const app = express();
  const auth = createAuthModule(env, db);

  app.disable('x-powered-by');
  app.set('trust proxy', env.TRUST_PROXY);

  app.use(requestLogger(logger));
  app.use('/health', createHealthRoutes(version));

  app.use(cors({ origin: env.WEB_ORIGIN, credentials: true }));
  app.use(createRateLimit({ windowMs: 60_000, limit: 300 }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.use('/api/auth', auth.routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
