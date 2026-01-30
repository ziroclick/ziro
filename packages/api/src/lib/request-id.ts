/**
 * ZIRO API - Request ID Middleware
 * 
 * Adds unique request ID to each request for tracing.
 * Essential for debugging and log correlation.
 */

import type { Context, Next } from 'hono';
import type { Env } from '@ziro/types';

declare module 'hono' {
    interface ContextVariableMap {
        requestId: string;
        requestStart: number;
    }
}

/**
 * Request ID middleware
 * Generates unique ID for each request and tracks timing
 */
export function requestId() {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        // Check for existing request ID (forwarded from upstream)
        const existingId = c.req.header('X-Request-ID');
        const id = existingId || crypto.randomUUID();

        // Track request start time
        const start = Date.now();

        // Set in context for use in handlers
        c.set('requestId', id);
        c.set('requestStart', start);

        // Add to response headers
        c.header('X-Request-ID', id);

        await next();

        // Log request duration (in non-production)
        const duration = Date.now() - start;
        const status = c.res.status;

        // Log format: [REQUEST_ID] METHOD /path STATUS DURATIONms
        console.log(`[${id.slice(0, 8)}] ${c.req.method} ${c.req.path} ${status} ${duration}ms`);
    };
}

/**
 * Get current request ID
 */
export function getRequestId(c: Context): string {
    return c.get('requestId') || 'unknown';
}

/**
 * Get request duration in milliseconds
 */
export function getRequestDuration(c: Context): number {
    const start = c.get('requestStart');
    return start ? Date.now() - start : 0;
}
