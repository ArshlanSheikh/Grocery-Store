import { validationResult } from 'express-validator';
import { AppError } from '../utils/appError.js';

export const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const errors = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    throw new AppError(errors[0].message, 400, errors);
  }
  next();
};
