/**
 * Custom error class for expected operational errors (e.g., 400, 404, 409).
 * Keeps HTTP status codes and structured details consistent across the API.
 */
class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} [statusCode=500]
   * @param {string} [code='APP_ERROR']
   * @param {Array<object> | null} [details=null]
   */
  constructor(message, statusCode = 500, code = 'APP_ERROR', details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
