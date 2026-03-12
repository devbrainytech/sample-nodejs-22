/**
 * Base application error class extending native Error
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  /**
   * Create an application error with status code
   * @param {string} message - Error message describing the issue
   * @param {number} statusCode - HTTP status code for the error (default: 500)
   * @returns {AppError} New AppError instance
   */
  constructor(message: string, statusCode: number = 500) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);

    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Validation error for invalid request data (400 status code)
 */
export class ValidationError extends AppError {
  /**
   * Create a validation error
   * @param {string} message - Description of validation failure
   * @returns {ValidationError} New ValidationError instance
   */
  constructor(message: string) {
    super(message, 400);
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Authentication error for failed authentication (401 status code)
 */
export class AuthenticationError extends AppError {
  /**
   * Create an authentication error
   * @param {string} message - Error message (default: 'Authentication failed')
   * @returns {AuthenticationError} New AuthenticationError instance
   */
  constructor(message: string = 'Authentication failed') {
    super(message, 401);
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

/**
 * Authorization error for insufficient permissions (403 status code)
 */
export class AuthorizationError extends AppError {
  /**
   * Create an authorization error
   * @param {string} message - Error message (default: 'Access denied')
   * @returns {AuthorizationError} New AuthorizationError instance
   */
  constructor(message: string = 'Access denied') {
    super(message, 403);
    Object.setPrototypeOf(this, AuthorizationError.prototype);
  }
}

/**
 * Not found error when resource does not exist (404 status code)
 */
export class NotFoundError extends AppError {
  /**
   * Create a not found error
   * @param {string} message - Error message (default: 'Resource not found')
   * @returns {NotFoundError} New NotFoundError instance
   */
  constructor(message: string = 'Resource not found') {
    super(message, 404);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }
}

/**
 * Conflict error when resource already exists (409 status code)
 */
export class ConflictError extends AppError {
  /**
   * Create a conflict error
   * @param {string} message - Error message (default: 'Resource already exists')
   * @returns {ConflictError} New ConflictError instance
   */
  constructor(message: string = 'Resource already exists') {
    super(message, 409);
    Object.setPrototypeOf(this, ConflictError.prototype);
  }
}

/**
 * Internal server error for unexpected application errors (500 status code)
 */
export class InternalServerError extends AppError {
  /**
   * Create an internal server error
   * @param {string} message - Error message (default: 'Internal server error')
   * @returns {InternalServerError} New InternalServerError instance
   */
  constructor(message: string = 'Internal server error') {
    super(message, 500);
    Object.setPrototypeOf(this, InternalServerError.prototype);
  }
}
