/**
 * Menus Routes (Navigation)
 */

import { Hono } from 'hono';
import type { Context } from 'hono';
import type { Env } from '@ziro/types';
import { MenusRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const menus = new Hono<{ Bindings: Env }>();

// Helper to get tenant ID
const getTenantId = (c: Context): string => {
    const user = c.get('user');
    if (user?.organization_id) return user.organization_id;
    return c.req.header('X-Organization-ID') ?? 'org_default';
};

/**
 * GET /api/menus
 * List all menus
 */
menus.get('/', optionalAuth(), async (c) => {
    const tenantId = getTenantId(c);
    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    const list = await menusRepo.list();

    return c.json({
        success: true,
        data: list,
    });
});

/**
 * GET /api/menus/:id
 * Get single menu
 */
menus.get('/:id', optionalAuth(), async (c) => {
    const id = c.req.param('id');
    const tenantId = getTenantId(c);

    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    const menu = await menusRepo.getById(id);

    if (!menu) {
        throw ApiError.notFound('Menu');
    }

    return c.json({
        success: true,
        data: menu,
    });
});

/**
 * GET /api/menus/location/:location
 * Get menu by location
 */
menus.get('/location/:location', optionalAuth(), async (c) => {
    const location = c.req.param('location');
    const tenantId = getTenantId(c);

    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    const menu = await menusRepo.getByLocation(location);

    if (!menu) {
        // Return empty menu structure instead of 404 for frontend convenience?
        // Or just 404. 404 is standard.
        throw ApiError.notFound('Menu location');
    }

    return c.json({
        success: true,
        data: menu,
    });
});

/**
 * POST /api/menus
 * Create a new menu
 */
menus.post('/', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
    const body = await c.req.json<{
        name: string;
        location?: string;
        items?: any[];
    }>();
    const tenantId = getTenantId(c);

    if (!body.name) {
        throw ApiError.badRequest('Name is required');
    }

    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    const menu = await menusRepo.create(body.name, body.location, body.items);

    return c.json({
        success: true,
        data: menu,
    }, 201);
});

/**
 * PUT /api/menus/:id
 * Update a menu
 */
menus.put('/:id', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
    const id = c.req.param('id');
    const body = await c.req.json<{
        name?: string;
        location?: string | null;
        items?: any[];
    }>();
    const tenantId = getTenantId(c);

    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    await menusRepo.update(id, body);

    const updated = await menusRepo.getById(id);

    if (!updated) {
        throw ApiError.notFound('Menu');
    }

    return c.json({
        success: true,
        data: updated,
    });
});

/**
 * DELETE /api/menus/:id
 * Delete a menu
 */
menus.delete('/:id', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
    const id = c.req.param('id');
    const tenantId = getTenantId(c);

    const menusRepo = new MenusRepository(c.env.DB, tenantId);
    const deleted = await menusRepo.delete(id);

    if (!deleted) {
        throw ApiError.notFound('Menu');
    }

    return c.json({
        success: true,
        data: { message: 'Menu deleted successfully' },
    });
});

export { menus as menusRoutes };
