import { env } from '../utils/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

export function errorHandler(err, req, res, _next) {
  if (err?.name === 'MulterError') {
    return sendError(res, `Upload error: ${err.message}`, 400);
  }

  if (err?.name === 'ValidationError') {
    return sendError(res, 'Database validation failed', 400, err.message);
  }

  if (err?.name === 'CastError') {
    return sendError(res, 'Invalid resource identifier', 400);
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return sendError(
      res,
      `Duplicate value for ${fields.join(', ') || 'unique field'}`,
      409
    );
  }

  if (err?.message === 'CORS origin denied') {
    return sendError(res, 'Origin not allowed', 403);
  }

  const status = err?.statusCode || err?.status || 500;
  const message =
    status >= 500 && env.isProd
      ? 'Internal server error'
      : err?.message || 'Internal server error';

  if (status >= 500) {
    console.error('[ServerError]', err);
  }

  return sendError(res, message, status);
}
