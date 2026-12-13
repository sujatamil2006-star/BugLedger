const AppError = require('../utils/AppError');

/**
 * Middleware factory that validates req.body, req.params, and/or req.query
 * against Zod schemas and writes parsed values back onto the request.
 *
 * @param {{ body?: import('zod').ZodTypeAny, params?: import('zod').ZodTypeAny, query?: import('zod').ZodTypeAny }} schemas
 * @returns {Function}
 */
function validate(schemas = {}) {
  return function validateMiddleware(req, _res, next) {
    const targets = ['body', 'params', 'query'];
    const issues = [];

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(req[target]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          issues.push({
            location: target,
            field: issue.path.join('.') || target,
            message: issue.message,
          });
        }
      } else {
        req[target] = result.data;
      }
    }

    if (issues.length > 0) {
      return next(
        new AppError('Validation failed.', 400, 'VALIDATION_ERROR', issues)
      );
    }

    return next();
  };
}

module.exports = validate;
