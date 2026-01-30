/**
 * ZIRO API - Request Context Helpers
 * KISS: One place to get user/tenant context
 */

import type { Context } from 'hono';
import type { Env, JWTPayload } from '@ziro/types';
import { ApiError } from '../middleware/error';

// Organization type (inline since not in @ziro/types)
interface Organization {
    id: string;
    name: string;
    slug: string;
}

/**
 * Get current authenticated user ID
 * Throws if not authenticated
 */
export function getUserId(c: Context<{ Bindings: Env }>): string {
    const userId = c.get('userId');
    if (!userId) {
        throw ApiError.unauthorized('Not authenticated');
    }
    return userId;
}

/**
 * Get current authenticated user
 * Throws if not authenticated
 */
export function getUser(c: Context<{ Bindings: Env }>): JWTPayload {
    const user = c.get('user');
    if (!user) {
        throw ApiError.unauthorized('Not authenticated');
    }
    return user;
}

/**
 * Get current tenant (organization)
 * Throws if no tenant resolved
 */
export function getTenant(c: Context<{ Bindings: Env }>): Organization {
    const tenant = c.get('tenant');
    if (!tenant) {
        throw ApiError.badRequest('Tenant not found. Use X-Tenant-ID header or subdomain.');
    }
    return tenant;
}

/**
 * Get tenant ID (may be null for public routes)
 */
export function getTenantId(c: Context<{ Bindings: Env }>): string | null {
    return c.get('tenantId') || null;
}

/**
 * Get required tenant ID
 * Throws if no tenant
 */
export function requireTenantId(c: Context<{ Bindings: Env }>): string {
    const tenantId = getTenantId(c);
    if (!tenantId) {
        throw ApiError.badRequest('Tenant required for this operation');
    }
    return tenantId;
}

/**
 * Create service context object for passing to services
 */
export interface ServiceContext {
    db: D1Database;
    userId: string;
    tenantId: string | null;
    user: JWTPayload;
}

export function getServiceContext(c: Context<{ Bindings: Env }>): ServiceContext {
    return {
        db: c.env.DB,
        userId: getUserId(c),
        tenantId: getTenantId(c),
        user: getUser(c),
    };
}

/**
 * Create public context (no auth required)
 */
export interface PublicContext {
    db: D1Database;
    tenantId: string | null;
}

export function getPublicContext(c: Context<{ Bindings: Env }>): PublicContext {
    return {
        db: c.env.DB,
        tenantId: getTenantId(c),
    };
}
