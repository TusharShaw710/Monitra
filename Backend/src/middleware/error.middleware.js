import mongoose from 'mongoose';

export function notFoundHandler(req, res, next) {
  res.status(404).json({
    success: false,
    message: 'Route not found.',
  });
}

export function errorHandler(err, req, res, next) {
  const isMongooseValidationError = err instanceof mongoose.Error.ValidationError;
  const candidateStatusCode = err.statusCode ?? err.status;
  const statusCode = isMongooseValidationError
    ? 400
    : Number.isInteger(candidateStatusCode) && candidateStatusCode >= 400 && candidateStatusCode < 600
      ? candidateStatusCode
      : 500;

  const message = err.type === 'entity.parse.failed'
    ? 'Malformed JSON request body.'
    : isMongooseValidationError
      ? 'One or more fields failed validation.'
      : statusCode === 500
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
