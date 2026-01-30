/**
 * ZIRO CMS - Tenant Resolution Middleware
 * 
 * Resolves the current tenant/organization from:
 * 1. Subdomain (bikeshop.ziro.app)
 * 2. Custom domain (blog.bikeshop.com)
 * 3. X-Tenant-ID header (for API access)
 */

import type { Context, Next } from 'hono';
import type { Env } from '@ziro/types';
import { ApiError } from './error';

// Organization type from database
export interface Organization {
    id: string;
    name: string;
    slug: string;
    logo_url: string | null;
    favicon_url: string | null;
    primary_color: string;
    secondary_color: string;
    custom_domain: string | null;
    custom_domain_verified: boolean;
    settings: Record<string, unknown>;
    plan: 'free' | 'starter' | 'pro' | 'business' | 'agency';
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
    subscription_status: string;
    trial_ends_at: string | null;
    created_at: string;
    updated_at: string;
}

// Site info from database
export interface SiteInfo {
    id: string;
    organization_id: string;
    domain: string;
    site_type: string;
    name: string | null;
    subdomain: string | null;
    nav_config: string;
    theme_config: string;
}

// Extend Hono context with tenant and site
declare module 'hono' {
    interface ContextVariableMap {
        tenant: Organization | null;
        tenantId: string | null;
        site: SiteInfo | null;
        siteId: string | null;
    }
}

// Domains that should NOT be resolved as tenant subdomains
const RESERVED_SUBDOMAINS = ['www', 'api', 'admin', 'app', 'dashboard', 'docs', 'help', 'status', 'blog'];
const MAIN_DOMAINS = ['ziro.app', 'ziro.click', 'localhost', '127.0.0.1'];

/**
 * Extract tenant slug from hostname
 */
function extractTenantSlug(hostname: string): string | null {
    // Remove port if present
    const host = hostname.split(':')[0] || '';

    // Check if it's a subdomain of our main domains
    for (const mainDomain of MAIN_DOMAINS) {
        if (host.endsWith(`.${mainDomain}`) || host === mainDomain) {
            const subdomain = host.replace(`.${mainDomain}`, '');

            // If it's the main domain itself or a reserved subdomain, no tenant
            if (subdomain === host || subdomain === '' || RESERVED_SUBDOMAINS.includes(subdomain)) {
                return null;
            }
            return subdomain;
        }
    }

    // It's a custom domain - return the full host
    return `custom:${host}`;
}

/**
 * Tenant resolution middleware
 * Sets tenant and tenantId in context for downstream middlewares
 */
// In-memory cache (L1) to save KV reads/writes
// detailed: <key>: { data: Organization, expires: number }
const MEMORY_CACHE = new Map<string, { data: Organization; expires: number }>();
const CACHE_TTL = 300; // 5 minutes standard TTL
const MEMORY_TTL = 60; // 1 minute local memory TTL (shorter to allow updates to propagate)

export function resolveTenant() {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        // Use X-Tenant-Host if provided (from frontend proxy), otherwise fallback to request Host
        const hostname = c.req.header('X-Tenant-Host') || c.req.header('host') || '';
        const tenantHeader = c.req.header('X-Tenant-ID');
        const subdomainHeader = c.req.header('X-Tenant-Subdomain');

        // Helper to get/set cache
        const getFromCache = (key: string): Organization | null => {
            const cached = MEMORY_CACHE.get(key);
            if (cached && cached.expires > Date.now() / 1000) {
                return cached.data;
            }
            return null;
        };

        const setCache = (key: string, data: Organization) => {
            const now = Math.floor(Date.now() / 1000);
            MEMORY_CACHE.set(key, { data, expires: now + MEMORY_TTL });

            // In Production: Persist to KV (L2) asynchronously
            if (c.env.ENVIRONMENT !== 'development') {
                c.executionCtx.waitUntil(
                    c.env.KV.put(key, JSON.stringify(data), { expirationTtl: CACHE_TTL })
                );
            }
        };

        let tenant: Organization | null = null;
        let site: SiteInfo | null = null;

        // Priority 1: X-Tenant-ID header
        if (tenantHeader) {
            const cacheKey = `tenant:lookup:${tenantHeader}`;

            // 1. L1 Memory Cache
            tenant = getFromCache(cacheKey);

            // 2. L2 KV Cache (Prod only) or DB
            if (!tenant) {
                if (c.env.ENVIRONMENT !== 'development') {
                    const kvCached = await c.env.KV.get(cacheKey, { type: 'json' }) as Organization | null;
                    if (kvCached) {
                        tenant = kvCached;
                        // Populate L1 back
                        MEMORY_CACHE.set(cacheKey, { data: kvCached, expires: Math.floor(Date.now() / 1000) + MEMORY_TTL });
                    }
                }
            }

            // 3. DB Fallback
            if (!tenant) {
                const result = await c.env.DB.prepare(
                    'SELECT * FROM organizations WHERE id = ? OR slug = ? LIMIT 1'
                ).bind(tenantHeader, tenantHeader).first<Organization>();

                if (result) {
                    tenant = result;
                    setCache(cacheKey, result);
                }
            }
        }

        // Priority 2: X-Tenant-Subdomain header
        if (!tenant && subdomainHeader) {
            const cacheKey = `tenant:slug:${subdomainHeader}`;
            tenant = getFromCache(cacheKey);

            if (!tenant && c.env.ENVIRONMENT !== 'development') {
                const kvCached = await c.env.KV.get(cacheKey, { type: 'json' }) as Organization | null;
                if (kvCached) {
                    tenant = kvCached;
                    MEMORY_CACHE.set(cacheKey, { data: kvCached, expires: Math.floor(Date.now() / 1000) + MEMORY_TTL });
                }
            }

            if (!tenant) {
                const result = await c.env.DB.prepare(
                    'SELECT * FROM organizations WHERE slug = ? LIMIT 1'
                ).bind(subdomainHeader).first<Organization>();

                if (result) {
                    tenant = result;
                    setCache(cacheKey, result);
                } else {
                    // Fallback to Sites table
                    const constructedDomain = `${subdomainHeader}.ziro.click`;
                    const siteResult = await c.env.DB.prepare(
                        'SELECT * FROM sites WHERE domain = ? LIMIT 1'
                    ).bind(constructedDomain).first<SiteInfo>();

                    if (siteResult) {
                        site = siteResult;
                        const orgResult = await c.env.DB.prepare(
                            'SELECT * FROM organizations WHERE id = ? LIMIT 1'
                        ).bind(siteResult.organization_id).first<Organization>();

                        if (orgResult) {
                            tenant = orgResult;
                            setCache(`tenant:site:${constructedDomain}`, orgResult);
                        }
                    }
                }
            }
        }

        // Priority 3: Subdomain or custom domain from hostname
        if (!tenant && hostname) {
            const slugOrDomain = extractTenantSlug(hostname);

            if (slugOrDomain) {
                if (slugOrDomain.startsWith('custom:')) {
                    const customDomain = slugOrDomain.slice(7);
                    const cacheKey = `tenant:domain:${customDomain}`;

                    tenant = getFromCache(cacheKey);

                    if (!tenant && c.env.ENVIRONMENT !== 'development') {
                        const kvCached = await c.env.KV.get(cacheKey, { type: 'json' }) as Organization | null;
                        if (kvCached) {
                            tenant = kvCached;
                            MEMORY_CACHE.set(cacheKey, { data: kvCached, expires: Math.floor(Date.now() / 1000) + MEMORY_TTL });
                        }
                    }

                    if (!tenant) {
                        const siteResult = await c.env.DB.prepare(
                            'SELECT * FROM sites WHERE domain = ? LIMIT 1'
                        ).bind(customDomain).first<SiteInfo>();

                        if (siteResult) {
                            site = siteResult;
                            const result = await c.env.DB.prepare(
                                'SELECT * FROM organizations WHERE id = ? LIMIT 1'
                            ).bind(siteResult.organization_id).first<Organization>();

                            if (result) {
                                tenant = result;
                                setCache(cacheKey, result);
                            }
                        }
                    }
                } else {
                    // Resolve by subdomain/slug
                    const cacheKey = `tenant:slug:${slugOrDomain}`;
                    tenant = getFromCache(cacheKey);

                    if (!tenant && c.env.ENVIRONMENT !== 'development') {
                        const kvCached = await c.env.KV.get(cacheKey, { type: 'json' }) as Organization | null;
                        if (kvCached) {
                            tenant = kvCached;
                            MEMORY_CACHE.set(cacheKey, { data: kvCached, expires: Math.floor(Date.now() / 1000) + MEMORY_TTL });
                        }
                    }

                    if (!tenant) {
                        const result = await c.env.DB.prepare(
                            'SELECT * FROM organizations WHERE slug = ? LIMIT 1'
                        ).bind(slugOrDomain).first<Organization>();

                        if (result) {
                            tenant = result;
                            setCache(cacheKey, result);
                        } else {
                            // Fallback: Check sites table
                            const fullDomain = hostname.split(':')[0] || '';
                            const siteResult = await c.env.DB.prepare(
                                'SELECT * FROM sites WHERE domain = ? LIMIT 1'
                            ).bind(fullDomain).first<SiteInfo>();

                            if (siteResult) {
                                site = siteResult;
                                const orgResult = await c.env.DB.prepare(
                                    'SELECT * FROM organizations WHERE id = ? LIMIT 1'
                                ).bind(siteResult.organization_id).first<Organization>();

                                if (orgResult) {
                                    tenant = orgResult;
                                    setCache(`tenant:site:${fullDomain}`, orgResult);
                                }
                            }
                        }
                    }
                }
            }
        }

        // Set tenant and site in context
        c.set('tenant', tenant);
        c.set('tenantId', tenant?.id || null);
        c.set('site', site);
        c.set('siteId', site?.id || null);

        return next();
    };
}

/**
 * Require tenant middleware
 * Use this after resolveTenant() when a tenant is required
 */
export function requireTenant() {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        const tenant = c.get('tenant');

        if (!tenant) {
            throw ApiError.notFound('Organization not found. Check your subdomain or domain configuration.');
        }

        // Check subscription status
        if (tenant.subscription_status === 'canceled' || tenant.subscription_status === 'inactive') {
            throw ApiError.forbidden('This workspace is inactive. Please renew your subscription.');
        }

        if (tenant.subscription_status === 'payment_failed') {
            throw ApiError.forbidden('Payment failed. Please update your payment method.');
        }

        return next();
    };
}

/**
 * Check if user belongs to tenant
 * Use after requireAuth() and requireTenant()
 */
export function requireTenantMembership() {
    return async (c: Context<{ Bindings: Env }>, next: Next) => {
        const tenant = c.get('tenant');
        const userId = c.get('userId');

        if (!tenant || !userId) {
            throw ApiError.unauthorized('Authentication and tenant required');
        }

        // Check membership
        const membership = await c.env.DB.prepare(
            'SELECT role FROM organization_members WHERE organization_id = ? AND user_id = ? LIMIT 1'
        ).bind(tenant.id, userId).first<{ role: string }>();

        if (!membership) {
            throw ApiError.forbidden('You are not a member of this organization');
        }

        return next();
    };
}

/**
 * Helper to get tenant-scoped data
 * Always requires organization_id - no bypass allowed
 */
export function tenantScope(c: Context<{ Bindings: Env }>) {
    const tenantId = c.get('tenantId');

    // Always require tenant context - no bypass allowed
    if (!tenantId) {
        throw new Error('Tenant context required for data access');
    }

    return {
        tenantId,
        whereClause: 'organization_id = ?',
        bindValue: tenantId,
    };
}
