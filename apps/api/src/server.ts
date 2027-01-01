import { createApp } from './app.ts';
import { loadEnv } from './config/env.ts';
import { createLogger } from './config/logger.ts';
import { createDb } from './db/client.ts';

const SHUTDOWN_TIMEOUT_MS = 10_000;

const env = loadEnv(process.env);
const logger = createLogger(env);
const db = createDb(env.DATABASE_URL, logger);

const server = createApp({ env, db, logger }).listen(env.PORT, (error) => {
  // Express 5 reports a failed start (a busy port, for example) to this callback.
  if (error) throw error;
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

/** Render sends SIGTERM on every deploy: finish the running requests, then close the pool. */
function shutdown(signal: NodeJS.Signals): void {
  logger.info(`${signal} received, shutting down`);
  setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
  server.close(() => {
    void db.close().finally(() => process.exit(0));
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
