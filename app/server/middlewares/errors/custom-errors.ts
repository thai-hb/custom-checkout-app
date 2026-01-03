/**
 * Base AppError class - all custom errors extend from this
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code: string,
    public details?: any
  ) {
    super(message)
    this.name = this.constructor.name
    Error.captureStackTrace(this, this.constructor)
  }
}

/**
 * 400 Bad Request - Invalid input from client
 */
export class BadRequestError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, 'BAD_REQUEST', details)
  }
}

/**
 * 401 Unauthorized - Missing or invalid authentication
 */
export class UnauthorizedError extends AppError {
  constructor(message: string, details?: any) {
    super(401, message, 'UNAUTHORIZED', details)
  }
}

/**
 * 404 Not Found - Resource not found
 */
export class NotFoundError extends AppError {
  constructor(message: string, details?: any) {
    super(404, message, 'NOT_FOUND', details)
  }
}

/**
 * 422 Validation Error - Data validation failed
 */
export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(422, message, 'VALIDATION_ERROR', details)
  }
}

/**
 * 502 Bad Gateway - External API error (Shopify, PayPal, etc.)
 */
export class ShopifyAPIError extends AppError {
  constructor(message: string, details?: any) {
    super(502, message, 'SHOPIFY_API_ERROR', details)
  }
}


