// =============================================================================
// ApiError: an Error with an HTTP status. The error handler in index.js sends
// its message to the client (500s get a generic message instead).
// =============================================================================

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Wraps an async route handler so rejected promises reach the error handler.
export const asyncHandler = (fn) => (req, res, next) => fn(req, res, next).catch(next);
