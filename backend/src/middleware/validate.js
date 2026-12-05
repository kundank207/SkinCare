import { validationResult } from 'express-validator';
import { ApiError } from '../utils/helpers.js';

export function validateRequest(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(
      new ApiError(
        400,
        errors.array()[0].msg || 'Validation failed.',
        errors.array().map((e) => ({ field: e.path, message: e.msg }))
      )
    );
  }
  next();
}
