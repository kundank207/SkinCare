import { env } from '../config/env.js';
import { ApiError } from '../utils/helpers.js';

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 && env.isProduction
      ? 'An unexpected internal error occurred.'
      : err.message || 'Internal Server Error';

  if (!env.isProduction || statusCode === 500) {
    console.error(`[Error ${statusCode}]`, err.message, err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
}
