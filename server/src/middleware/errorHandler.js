const env = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Normalizes known framework/database errors into operational AppError instances
 * so clients always receive a clean, predictable JSON error shape.
 *
 * @param {Error} err
 * @returns {AppError}
 */
function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  // Malformed JSON request body from express.json()
  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    return new AppError('Invalid JSON payload.', 400, 'INVALID_JSON');
  }

  // Mongoose invalid ObjectId / type cast error
  if (err.name === 'CastError') {
    return new AppError(
      `Invalid value for ${err.path || 'parameter'}.`,
      400,
      'INVALID_ID'
    );
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError' && err.errors) {
    const details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return new AppError('Database validation failed.', 400, 'VALIDATION_ERROR', details);
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const fields = err.keyValue ? Object.keys(err.keyValue) : [];
    return new AppError(
      fields.length > 0
        ? `Duplicate value for: ${fields.join(', ')}.`
        : 'Duplicate resource.',
      409,
      'DUPLICATE_KEY'
    );
  }

  // Fallback for unexpected non-operational errors
  const fallback = new AppError(
    err.message || 'Internal server error.',
    err.statusCode || 500,
    'INTERNAL_ERROR'
  );
  fallback.isOperational = false;
  return fallback;
}

/**
 * Centralized Express error-handling middleware.
 */
function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);
  const statusCode = normalized.statusCode || 500;
  const isProduction = env.NODE_ENV === 'production';

  if (!isProduction && statusCode >= 500) {
    console.error('[error]', err);
  }

  const payload = {
    success: false,
    error: {
      code: normalized.code,
      message:
        isProduction && !normalized.isOperational
          ? 'Something went wrong on the server.'
          : normalized.message,
    },
  };

  if (normalized.details) {
    payload.error.details = normalized.details;
  }

  if (!isProduction && err.stack) {
    payload.error.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
