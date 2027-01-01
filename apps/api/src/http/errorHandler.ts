import type { ErrorResponse } from '@deutsch-forge/shared';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

import { ApiError } from './ApiError.ts';

export const notFound: RequestHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.path} not found`));
};

/** Errors of express.json(): broken JSON is 400, a body over the limit is 413. */
function bodyParserStatus(err: unknown): number | null {
  if (!(err instanceof Error) || !('status' in err) || !('type' in err)) return null;
  return typeof err.status === 'number' && err.status >= 400 && err.status < 500
    ? err.status
    : null;
}

function toResponse(err: unknown): { status: number; body: ErrorResponse } {
  if (err instanceof ApiError) {
    return { status: err.status, body: { error: { code: err.code, message: err.message } } };
  }

  if (err instanceof ZodError) {
    const issues = err.issues.map(({ path, message }) => ({ path: path.join('.'), message }));
    return {
      status: 400,
      body: { error: { code: 'VALIDATION_ERROR', message: 'Validation failed', issues } },
    };
  }

  const parserStatus = bodyParserStatus(err);
  if (parserStatus === 413) {
    const error = { code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large' } as const;
    return { status: 413, body: { error } };
  }
  if (parserStatus !== null) {
    const error = { code: 'BAD_REQUEST', message: 'Request body could not be read' } as const;
    return { status: parserStatus, body: { error } };
  }

  return { status: 500, body: { error: { code: 'INTERNAL', message: 'Internal server error' } } };
}

// Express recognises an error handler by its four parameters.
export const errorHandler: ErrorRequestHandler = (err: unknown, req, res, next) => {
  // The response has already started: only Express can close the connection now.
  if (res.headersSent) {
    next(err);
    return;
  }

  const { status, body } = toResponse(err);
  // The client gets a generic message; the details go to the log with the request id.
  if (status >= 500) req.log.error({ err }, 'unhandled error');

  res.status(status).json(body);
};
