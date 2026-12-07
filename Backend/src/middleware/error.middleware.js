
export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
}

export function errorHandler(err, req, res, next) {
  const statusCode =
    Number.isInteger(err.statusCode) &&
    err.statusCode >= 400 &&
    err.statusCode < 600
      ? err.statusCode
      : 500;

  const message = statusCode === 500
    ? 'Internal server error'
    : err.message || 'Request failed.';

  if (statusCode === 500) {
    // Avoid logging raw errors that may contain database URLs or request secrets.
    console.error('Request failed with an internal server error.');
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
