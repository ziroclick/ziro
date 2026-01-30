
import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { requireTenant, requireTenantMembership } from '../middleware/tenant';

const micrositesRoutes = new Hono<{ Bindings: Env }>();

// ============================================================
// List Microsites
// ============================================================
micrositesRoutes.get(
    '/list',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;

            // Get all sites for this organization
            // Exclude the main site/organization entry itself if it's implicitly stored as a site (depending on architecture),
            // but in our schema 'sites' is distinct from 'organizations'.
            // However, we want to list all created sub-sites.
            const sites = await c.env.DB.prepare(
                'SELECT * FROM sites WHERE organization_id = ? ORDER BY created_at DESC'
            ).bind(tenant.id).all();

            return c.json({
                success: true,
                data: sites.results || []
            });
        } catch (error) {
            console.error('List microsites error:', error);
            return c.json({
                success: false,
                error: { code: 'LIST_ERROR', message: 'Failed to list microsites' }
            }, 500);
        }
    }
);

// ============================================================
// Create Microsite
// ============================================================
micrositesRoutes.post(
    '/create',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;
            const body = await c.req.json<{ name: string; subdomain: string; customDomain?: string }>();

            // Basic validation
            if (!body.name || !body.subdomain) {
                return c.json({
                    success: false,
                    error: { code: 'INVALID_INPUT', message: 'Name and subdomain are required' }
                }, 400);
            }

            // Normalize subdomain
            // KISS Strategy: Use hyphens to ensure standard wildcard SSL (*.ziro.click) works.
            // Dots (jornadas.adecra.ziro.click) would require multi-level wildcard certs.
            const subdomain = body.subdomain.toLowerCase().replace(/[^a-z0-9-]/g, '');
            const fullDomain = `${subdomain}-${tenant.slug}.ziro.click`;

            // Check if subdomain already exists for this org
            // OR if it conflicts with other globally unique domains
            // For microsites, we usually want them to be unique within the platform or just scoped.
            // But since 'domain' in 'sites' table is UNIQUE, we must ensure it is.
            const existing = await c.env.DB.prepare(
                'SELECT id FROM sites WHERE domain = ?'
            ).bind(fullDomain).first();

            if (existing) {
                return c.json({
                    success: false,
                    error: { code: 'DOMAIN_IN_USE', message: 'Subdomain is already in use' }
                }, 400);
            }

            const id = crypto.randomUUID();

            await c.env.DB.prepare(
                `INSERT INTO sites (id, organization_id, domain, primary_language)
                 VALUES (?, ?, ?, ?)`
            ).bind(id, tenant.id, fullDomain, 'en').run();

            return c.json({
                success: true,
                data: {
                    id,
                    domain: fullDomain,
                    message: 'Microsite created successfully'
                }
            });

        } catch (error) {
            console.error('Create microsite error:', error);
            return c.json({
                success: false,
                error: { code: 'CREATE_ERROR', message: 'Failed to create microsite' }
            }, 500);
        }
    }
);

// ============================================================
// Delete Microsite
// ============================================================
micrositesRoutes.delete(
    '/:id',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;
            const siteId = c.req.param('id');

            await c.env.DB.prepare(
                'DELETE FROM sites WHERE id = ? AND organization_id = ?'
            ).bind(siteId, tenant.id).run();

            return c.json({
                success: true,
                data: { message: 'Microsite deleted' }
            });

        } catch (error) {
            console.error('Delete microsite error:', error);
            return c.json({
                success: false,
                error: { code: 'DELETE_ERROR', message: 'Failed to delete microsite' }
            }, 500);
        }
    }
);

// ============================================================
// Update Microsite (and Homepage Option)
// ============================================================
micrositesRoutes.put(
    '/:id',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;
            const siteId = c.req.param('id');
            const body = await c.req.json<{ homepageSlug?: string }>();

            // Verify site belongs to tenant
            const site = await c.env.DB.prepare(
                'SELECT id FROM sites WHERE id = ? AND organization_id = ?'
            ).bind(siteId, tenant.id).first();

            if (!site) {
                return c.json({
                    success: false,
                    error: { code: 'NOT_FOUND', message: 'Microsite not found' }
                }, 404);
            }

            // Save homepage preference in options table
            // Key format: site_homepage_{siteId}
            if (body.homepageSlug) {
                const key = `site_homepage_${siteId}`;
                await c.env.DB.prepare(
                    `INSERT INTO options (organization_id, key, value) 
                     VALUES (?, ?, ?) 
                     ON CONFLICT(organization_id, key) 
                     DO UPDATE SET value = excluded.value`
                ).bind(tenant.id, key, body.homepageSlug).run();
            }

            return c.json({
                success: true,
                data: { message: 'Microsite updated' }
            });

        } catch (error) {
            console.error('Update microsite error:', error);
            return c.json({
                success: false,
                error: { code: 'UPDATE_ERROR', message: 'Failed to update microsite' }
            }, 500);
        }
    }
);

// ============================================================
// Get Microsite Settings (Homepage)
// ============================================================
micrositesRoutes.get(
    '/:id/settings',
    requireAuth(),
    requireTenant(),
    requireTenantMembership(),
    async (c) => {
        try {
            const tenant = c.get('tenant')!;
            const siteId = c.req.param('id');
            const key = `site_homepage_${siteId}`;

            const option = await c.env.DB.prepare(
                'SELECT value FROM options WHERE organization_id = ? AND key = ?'
            ).bind(tenant.id, key).first<{ value: string }>();

            return c.json({
                success: true,
                data: {
                    homepageSlug: option?.value || 'home'
                }
            });

        } catch (error) {
            console.error('Get microsite settings error:', error);
            return c.json({
                success: false,
                error: { code: 'GET_ERROR', message: 'Failed to get settings' }
            }, 500);
        }
    }
);

export { micrositesRoutes };
