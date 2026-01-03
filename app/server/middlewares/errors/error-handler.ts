import { json } from 'itty-router'
import { AppError } from './custom-errors'

/**
 * Centralized error handler middleware
 * Converts errors to consistent JSON response format
 */
export function errorHandler(error: Error) {
  console.error('❌ Error caught by middleware:', {
    name: error.name,
    message: error.message,
    stack: error.stack,
  })

  // Handle known AppError instances
  if (error instanceof AppError) {
    return json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.statusCode }
    )
  }

  // Handle unknown errors (fallback to 500)
  return json(
    {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message || 'An unexpected error occurred',
        details:
          process.env.NODE_ENV === 'development' ? error.stack : undefined,
      },
    },
    { status: 500 }
  )
}

/**
 * Wrapper for async route handlers
 * Automatically catches errors and passes them to errorHandler
 */
export function asyncHandler(
  fn: (request: Request) => Promise<Response>
): (request: Request) => Promise<Response> {
  return async (request: Request) => {
    try {
      return await fn(request)
    } catch (error) {
      return errorHandler(error as Error)
    }
  }
}

