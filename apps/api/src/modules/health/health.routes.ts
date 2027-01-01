import type { HealthResponse } from '@deutsch-forge/shared';
import { Router } from 'express';

/**
 * Liveness only: "the process answers". It does not touch the database, because Render calls it
 * every few seconds and each query would keep Neon's compute awake.
 */
export function createHealthRoutes(version: string): Router {
  const router = Router();

  router.get('/', (_req, res) => {
    const body: HealthResponse = { status: 'ok', service: 'api', version };
    res.json(body);
  });

  return router;
}
