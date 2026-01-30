import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { resolveTenant } from '../middleware/tenant';

const siteRoutes = new Hono<{ Bindings: Env }>();

// Resolve tenant for all site routes
siteRoutes.use('*', resolveTenant());

/**
 * GET /api/site/config
 * Public endpoint to get site configuration (branding, menus, etc.)
 * Based on the resolved tenant.
 */
siteRoutes.get('/config', async (c) => {
    const tenant = c.get('tenant');
    const tenantId = c.get('tenantId');
    const site = c.get('site');

    if (!tenant || !tenantId) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Site not found' }
        }, 404);
    }


    try {
        // 1. Fetch Options (Description, Social Links, etc.)
        const optionsResult = await c.env.DB.prepare(
            'SELECT key, value FROM options WHERE organization_id = ?'
        ).bind(tenantId).all<{ key: string; value: string }>();

        const options: Record<string, any> = {};
        if (optionsResult.results) {
            optionsResult.results.forEach(opt => {
                try {
                    // Try to parse JSON values if they look like JSON
                    if (opt.value.startsWith('[') || opt.value.startsWith('{')) {
                        options[opt.key] = JSON.parse(opt.value);
                    } else {
                        // Strings might be quoted in DB defaults, strip them
                        options[opt.key] = opt.value.replace(/^"|"$/g, '');
                    }
                } catch {
                    options[opt.key] = opt.value;
                }
            });
        }

        // 2. Fetch Menus
        const menusResult = await c.env.DB.prepare(
            'SELECT name, location, items FROM menus WHERE organization_id = ?'
        ).bind(tenantId).all<{ name: string; location: string; items: string }>();

        const menus: { header: any[]; footer_main: any[]; footer_legal: any[] } = {
            header: [],
            footer_main: [],
            footer_legal: []
        };

        console.log('[Debug] Options:', JSON.stringify(options, null, 2)); // DEBUG LOG

        if (menusResult.results) {
            menusResult.results.forEach(menu => {
                try {
                    const items = JSON.parse(menu.items);
                    if (menu.location === 'header') menus.header = items;
                    if (menu.location === 'footer_main') menus.footer_main = items;
                    if (menu.location === 'footer_legal') menus.footer_legal = items;
                } catch (e) {
                    console.error('Failed to parse menu items:', e);
                }
            });
        }

        // 3. Parse site-specific config if available
        let siteNavConfig: any[] = [];
        let siteThemeConfig: Record<string, any> = {};

        if (site) {
            try {
                if (site.nav_config && site.nav_config !== '{}') {
                    const parsed = JSON.parse(site.nav_config);
                    if (Array.isArray(parsed)) siteNavConfig = parsed;
                }
            } catch { }
            try {
                if (site.theme_config && site.theme_config !== '{}') {
                    siteThemeConfig = JSON.parse(site.theme_config);
                }
            } catch { }
        }

        // 4. Construct Response with site-specific overrides
        const config = {
            name: site?.name || tenant.name, // Site name takes precedence
            description: options.site_description || '',
            logo: tenant.logo_url || null,
            theme: {
                primary: siteThemeConfig.primary || tenant.primary_color,
                secondary: siteThemeConfig.secondary || tenant.secondary_color,
                ...siteThemeConfig
            },
            nav: siteNavConfig.length > 0 ? siteNavConfig : (menus?.header?.length > 0 ? menus.header : [
                { label: 'Home', href: '/' },
                { label: 'About', href: '/about' }
            ]),
            footer: {
                main: menus?.footer_main?.length > 0 ? menus.footer_main : [],
                legal: menus?.footer_legal?.length > 0 ? menus.footer_legal : []
            },
            social: options.social_links || [],
            // Site info for multi-site awareness
            site: site ? {
                id: site.id,
                type: site.site_type,
                domain: site.domain,
                subdomain: site.subdomain
            } : null,
            // MERGE LAYOUT CONFIG FROM OPTIONS IF PRESENT
            ...(options.site_layout_config ? {
                ...options.site_layout_config,
                // Deep merge footer to preserve main/legal if not in layout config
                footer: {
                    main: menus?.footer_main?.length > 0 ? menus.footer_main : [],
                    legal: menus?.footer_legal?.length > 0 ? menus.footer_legal : [],
                    ...(options.site_layout_config.footer || {})
                }
            } : {})
        };

        return c.json({
            success: true,
            data: config
        });


    } catch (error) {
        console.error('Site Config Error:', error);
        return c.json({
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Failed to load site configuration' }
        }, 500);
    }
});

/**
 * GET /api/site/pages-list
 * List pages by slug prefix for building index pages.
 * Query params: prefix (required), limit (optional, default 50)
 */
siteRoutes.get('/pages-list', async (c) => {
    const tenantId = c.get('tenantId');

    if (!tenantId) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Site not found' }
        }, 404);
    }

    const prefix = c.req.query('prefix');
    const limit = parseInt(c.req.query('limit') || '50', 10);

    if (!prefix) {
        return c.json({
            success: false,
            error: { code: 'BAD_REQUEST', message: 'prefix query param is required' }
        }, 400);
    }

    try {
        const pages = await c.env.DB.prepare(`
            SELECT 
                id, title, slug, excerpt, featured_image, published_at
            FROM posts 
            WHERE organization_id = ? 
              AND slug LIKE ? 
              AND type = 'page'
              AND status = 'published'
            ORDER BY published_at DESC, slug DESC
            LIMIT ?
        `).bind(tenantId, `${prefix}/%`, limit).all<{
            id: string;
            title: string;
            slug: string;
            excerpt: string | null;
            featured_image: string | null;
            published_at: string | null;
        }>();

        return c.json({
            success: true,
            data: (pages.results || []).map(p => ({
                id: p.id,
                title: p.title,
                slug: p.slug,
                excerpt: p.excerpt,
                featuredImage: p.featured_image,
                publishedAt: p.published_at
            }))
        });
    } catch (error) {
        console.error('Site Pages List Error:', error);
        return c.json({
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Failed to load pages' }
        }, 500);
    }
});

/**
 * GET /api/site/pages/:slug
 * Public endpoint to get a page by slug for the current tenant.
 * Supports nested slugs like 'comisiones/asuntos-legales'
 */
siteRoutes.get('/pages/*', async (c) => {
    const tenantId = c.get('tenantId');

    if (!tenantId) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Site not found' }
        }, 404);
    }

    // Get the slug from the wildcard path
    const slug = c.req.path.replace('/api/site/pages/', '');

    if (!slug) {
        return c.json({
            success: false,
            error: { code: 'BAD_REQUEST', message: 'Slug is required' }
        }, 400);
    }

    // ========================================================
    // Homepage Mapping Logic (Microsites)
    // ========================================================
    const site = c.get('site');
    let targetSlug = slug;

    // If requesting 'home' and we are on a microsite, check for an override
    if (slug === 'home' && site) {
        try {
            const key = `site_homepage_${site.id}`;
            const option = await c.env.DB.prepare(
                'SELECT value FROM options WHERE organization_id = ? AND key = ?'
            ).bind(tenantId, key).first<{ value: string }>();

            if (option && option.value) {
                targetSlug = option.value;
                console.log(`[Microsite] Remapping 'home' to '${targetSlug}' for site ${site.id}`);
            }
        } catch (e) {
            console.error('Failed to resolve microsite homepage:', e);
        }
    }

    try {
        // Find page by slug for this tenant
        const page = await c.env.DB.prepare(`
            SELECT 
                id, title, slug, content, excerpt, featured_image,
                template, status, published_at, created_at, updated_at
            FROM posts 
            WHERE organization_id = ? 
              AND slug = ? 
              AND type = 'page'
              AND status = 'published'
            LIMIT 1
        `).bind(tenantId, targetSlug).first<{
            id: string;
            title: string;
            slug: string;
            content: string;
            excerpt: string | null;
            featured_image: string | null;
            template: string | null;
            status: string;
            published_at: string | null;
            created_at: string;
            updated_at: string;
        }>();

        if (!page) {
            return c.json({
                success: false,
                error: { code: 'NOT_FOUND', message: 'Page not found' }
            }, 404);
        }

        // Parse content JSON
        let content = [];
        try {
            content = page.content ? JSON.parse(page.content) : [];
        } catch {
            // If content is not JSON, wrap it as raw HTML
            content = page.content ? [{ type: 'raw', data: { html: page.content } }] : [];
        }

        return c.json({
            success: true,
            data: {
                id: page.id,
                title: page.title,
                slug: page.slug,
                content,
                excerpt: page.excerpt,
                featuredImage: page.featured_image,
                template: page.template,
                status: page.status,
                publishedAt: page.published_at,
                meta: {
                    seo: {
                        title: page.title,
                        description: page.excerpt
                    }
                }
            }
        });

    } catch (error) {
        console.error('Site Page Error:', error);
        return c.json({
            success: false,
            error: { code: 'INTERNAL_ERROR', message: 'Failed to load page' }
        }, 500);
    }
});

export { siteRoutes };
