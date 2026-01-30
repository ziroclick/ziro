/**
 * ZIRO API - Uniform Response Helpers
 * KISS: One way to respond, always consistent
 */

import type { Context } from 'hono';

export interface ApiMeta {
    page?: number;
    perPage?: number;
    total?: number;
    totalPages?: number;
}

/**
 * Success response with data
 */
export function ok<T>(data: T, meta?: ApiMeta) {
    return {
        success: true as const,
        data,
        ...(meta && { meta }),
    };
}

/**
 * Success response for create operations (201)
 */
export function created<T>(data: T) {
    return {
        success: true as const,
        data,
    };
}

/**
 * Success response for list operations with pagination
 */
export function list<T>(data: T[], meta: ApiMeta) {
    return {
        success: true as const,
        data,
        meta,
    };
}

/**
 * No content response (204)
 */
export function noContent() {
    return new Response(null, { status: 204 });
}

/**
 * Apply standard pagination headers to response
 */
export function withPagination(c: Context, meta: ApiMeta) {
    if (meta.total !== undefined) c.header('X-Total-Count', String(meta.total));
    if (meta.page !== undefined) c.header('X-Page', String(meta.page));
    if (meta.perPage !== undefined) c.header('X-Per-Page', String(meta.perPage));
    if (meta.totalPages !== undefined) c.header('X-Total-Pages', String(meta.totalPages));
}

/**
 * Calculate pagination meta from count and params
 */
export function paginationMeta(total: number, page: number, perPage: number): ApiMeta {
    return {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
    };
}
