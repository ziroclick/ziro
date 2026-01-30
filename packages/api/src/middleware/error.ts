/**
 * Error Handler Middleware
 */

import type { Context } from 'hono';
import type { Env } from '@ziro/types';

export class ApiError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static badRequest(message: string, details?: Record<string, unknown>): ApiError {
    return new ApiError('BAD_REQUEST', message, 400, details);
  }

  static unauthorized(message = 'Unauthorized'): ApiError {
    return new ApiError('UNAUTHORIZED', message, 401);
  }

  static forbidden(message = 'Forbidden'): ApiError {
    return new ApiError('FORBIDDEN', message, 403);
  }

  static notFound(resource = 'Resource'): ApiError {
    return new ApiError('NOT_FOUND', `${resource} not found`, 404);
  }

  static conflict(message: string): ApiError {
    return new ApiError('CONFLICT', message, 409);
  }

  static tooManyRequests(message = 'Too many requests'): ApiError {
    return new ApiError('TOO_MANY_REQUESTS', message, 429);
  }

  static internal(message = 'Internal server error'): ApiError {
    return new ApiError('INTERNAL_ERROR', message, 500);
  }
}

export async function errorHandler(err: Error, c: Context<{ Bindings: Env }>) {
  console.error('Error:', err);

  if (err instanceof ApiError) {
    return c.json(
      {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          ...(err.details && { details: err.details }),
        },
      },
      err.status as 400 | 401 | 403 | 404 | 409 | 429 | 500
    );
  }

  // Unexpected error
  const isProduction = c.env.ENVIRONMENT === 'production';

  return c.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: isProduction ? 'Internal server error' : err.message,
        ...(isProduction ? {} : { stack: err.stack }),
      },
    },
    500
  );
}
