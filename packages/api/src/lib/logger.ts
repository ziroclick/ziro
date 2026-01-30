/**
 * ZIRO API - Structured Logger
 * 
 * JSON structured logging for better log parsing.
 * Includes request ID for correlation.
 */

import type { Context, Next } from 'hono';
import type { Env } from '@ziro/types';

interface LogEntry {
    timestamp: string;
    level: 'info' | 'warn' | 'error' | 'debug';
    requestId?: string;
    method?: string;
    path?: string;
    status?: number;
    duration?: number;
    message: string;
    data?: unknown;
}

/**
 * Create a log entry
 */
function log(level: LogEntry['level'], message: string, data?: unknown, c?: Context): void {
    const entry: LogEntry = {
        timestamp: new Date().toISOString(),
        level,
        message,
    };

    if (c) {
        entry.requestId = c.get('requestId');
        entry.method = c.req.method;
        entry.path = c.req.path;
    }

    if (data !== undefined) {
        entry.data = data;
    }

    // In production, use JSON format
    // In development, use readable format
    const isDev = true; // TODO: Get from env

    if (isDev) {
        const prefix = entry.requestId ? `[${entry.requestId.slice(0, 8)}]` : '';
        const levelColor = {
            info: '\x1b[36m',
            warn: '\x1b[33m',
            error: '\x1b[31m',
            debug: '\x1b[90m',
        };
        console.log(`${levelColor[level]}${level.toUpperCase()}\x1b[0m ${prefix} ${message}`, data || '');
    } else {
        console.log(JSON.stringify(entry));
    }
}

/**
 * Logger object for use in handlers
 */
export const logger = {
    info: (message: string, data?: unknown, c?: Context) => log('info', message, data, c),
    warn: (message: string, data?: unknown, c?: Context) => log('warn', message, data, c),
    error: (message: string, data?: unknown, c?: Context) => log('error', message, data, c),
    debug: (message: string, data?: unknown, c?: Context) => log('debug', message, data, c),
};

/**
 * Request logging middleware
 */
export function logRequest() {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        const start = Date.now();

        logger.info(`→ ${c.req.method} ${c.req.path}`, undefined, c);

        await next();

        const duration = Date.now() - start;
        const status = c.res.status;
        const statusEmoji = status >= 400 ? '✗' : '✓';

        logger.info(`${statusEmoji} ${c.req.method} ${c.req.path} ${status} ${duration}ms`, undefined, c);
    };
}
