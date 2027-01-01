import { rateLimit } from 'express-rate-limit';

import { ApiError } from './ApiError.ts';

interface RateLimitOptions {
  windowMs: number;
  limit: number;
  /** Count only failed requests, so normal use never runs into the limit. */
  failuresOnly?: boolean;
}

/** Counters live in the memory of the process, which is correct while the api runs as one instance. */
export function createRateLimit({ windowMs, limit, failuresOnly = false }: RateLimitOptions) {
  return rateLimit({
    windowMs,
    limit,
    skipSuccessfulRequests: failuresOnly,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new ApiError(429, 'RATE_LIMITED', 'Too many requests, please try again later'));
    },
  });
}
