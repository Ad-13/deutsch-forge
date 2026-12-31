import { z } from 'zod';

/**
 * Shape of GET /health returned by every service (api, nlp).
 * The web app and CI smoke checks validate responses against this schema.
 */
export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.enum(['api', 'nlp']),
  version: z.string().min(1),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;
