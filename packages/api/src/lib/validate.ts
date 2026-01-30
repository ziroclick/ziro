/**
 * ZIRO API - Validation Middleware
 * KISS: Validate once at the door, trust inside
 */

import type { Context, Next } from 'hono';
import type { ZodSchema, ZodError } from 'zod';
import type { Env } from '@ziro/types';
import { ApiError } from '../middleware/error';

/**
 * Validation middleware factory
 * Validates request body against Zod schema and sets typed body in context
 */
export function validate<T>(schema: ZodSchema<T>) {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        try {
            const body = await c.req.json();
            const result = schema.safeParse(body);

            if (!result.success) {
                const errors = formatZodErrors(result.error);
                throw ApiError.badRequest('Validation failed', errors);
            }

            // Set validated body in context
            c.set('validatedBody', result.data);
            return next();
        } catch (error) {
            if (error instanceof ApiError) throw error;
            throw ApiError.badRequest('Invalid JSON body');
        }
    };
}

/**
 * Validate query parameters
 */
export function validateQuery<T>(schema: ZodSchema<T>) {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        const query = Object.fromEntries(new URL(c.req.url).searchParams);
        const result = schema.safeParse(query);

        if (!result.success) {
            const errors = formatZodErrors(result.error);
            throw ApiError.badRequest('Invalid query parameters', errors);
        }

        c.set('validatedQuery', result.data);
        return next();
    };
}

/**
 * Format Zod errors into readable format
 */
function formatZodErrors(error: ZodError): Record<string, string[]> {
    const errors: Record<string, string[]> = {};

    for (const issue of error.issues) {
        const path = issue.path.join('.') || '_root';
        if (!errors[path]) errors[path] = [];
        errors[path].push(issue.message);
    }

    return errors;
}

// Extend Hono context for validated data
declare module 'hono' {
    interface ContextVariableMap {
        validatedBody: unknown;
        validatedQuery: unknown;
    }
}

/**
 * Helper to get validated body with type safety
 */
export function getBody<T>(c: Context): T {
    return c.get('validatedBody') as T;
}

/**
 * Helper to get validated query with type safety
 */
export function getQuery<T>(c: Context): T {
    return c.get('validatedQuery') as T;
}
