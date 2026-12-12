// Custom error class that attaches an HTTP status code to domain errors.
export class AppError extends Error {
  // Creates an operational error with a status code and user-friendly message.
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
