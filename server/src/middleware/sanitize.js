/**
 * Recursively removes dangerous MongoDB operator keys (keys starting with '$' or
 * containing '.') from plain objects and arrays in-place.
 *
 * @param {unknown} value
 */
function stripDangerousKeys(value) {
  if (!value || typeof value !== 'object') {
    return;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      stripDangerousKeys(item);
    }
    return;
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete value[key];
      continue;
    }

    stripDangerousKeys(value[key]);
  }
}

/**
 * Middleware to sanitize incoming req.body, req.params, and req.query in-place
 * to help prevent NoSQL operator injection.
 */
function sanitizeRequest(req, _res, next) {
  stripDangerousKeys(req.body);
  stripDangerousKeys(req.params);
  stripDangerousKeys(req.query);
  next();
}

module.exports = {
  sanitizeRequest,
  stripDangerousKeys,
};
