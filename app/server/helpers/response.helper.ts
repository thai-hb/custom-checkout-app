import { json } from 'itty-router'

/**
 * Unified success response format
 */
export function successResponse(
  data: any,
  message?: string,
  statusCode = 200
) {
  return json(
    {
      success: true,
      ...(message && { message }),
      data,
    },
    { status: statusCode }
  )
}

/**
 * Unified error response format
 */
export function errorResponse(
  code: string,
  message: string,
  details?: any,
  statusCode = 500
) {
  return json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details && { details }),
      },
    },
    { status: statusCode }
  )
}

