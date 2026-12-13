/**
 * Wraps an async Express route handler and forwards any rejected promise
 * to the centralized Express error middleware.
 *
 * @param {Function} fn
 * @returns {Function}
 */
function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
