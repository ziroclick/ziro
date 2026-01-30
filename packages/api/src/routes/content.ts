/**
 * ZIRO API - Content Routes
 * Unified routes for posts, pages, and all content types
 * KISS: Routes only handle HTTP, ContentService handles logic
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, optionalAuth } from '../middleware/auth';
import { validate, getBody } from '../lib/validate';
import { ok, created, list, withPagination } from '../lib/response';
import { getTenantId } from '../lib/context';
import {
    createContentSchema,
    updateContentSchema,
    bulkIdsSchema,
    bulkStatusSchema,
    type ContentType,
} from '../schemas/content';
import { ContentService } from '../services/content';

const content = new Hono<{ Bindings: Env }>();

/**
 * Helper to create ContentService with context
 */
function getContentService(c: any): ContentService {
    return new ContentService({
        db: c.env.DB,
        userId: c.get('userId') || 'anonymous',
        tenantId: getTenantId(c),
    });
}

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/content
 * List content (public: only published; authenticated: all)
 */
content.get('/', optionalAuth(), async (c) => {
    const user = c.get('user');
    const service = getContentService(c);

    const type = c.req.query('type') as ContentType || 'post';
    const page = parseInt(c.req.query('page') || '1');
    const perPage = parseInt(c.req.query('perPage') || '20');
    const search = c.req.query('search');

    // Public users only see published content
    const status = user ? c.req.query('status') : 'published';

    const result = await service.list(
        { type, status: status as any, ...(search && { search }) },
        { page, perPage }
    );

    withPagination(c, result.meta);
    return c.json(list(result.data, result.meta));
});

/**
 * GET /api/content/slug/:slug
 * Get content by slug (public for published, auth for drafts)
 */
content.get('/slug/:slug', optionalAuth(), async (c) => {
    const slug = c.req.param('slug');
    const type = (c.req.query('type') as ContentType) || 'post';
    const user = c.get('user');
    const service = getContentService(c);

    const item = await service.findBySlug(slug, type);

    if (!item) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    // Only published content is public
    if (item.status !== 'published' && !user) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(ok(item));
});

/**
 * GET /api/content/:id
 * Get content by ID
 */
content.get('/:id', optionalAuth(), async (c) => {
    const id = c.req.param('id');
    const user = c.get('user');
    const service = getContentService(c);

    const item = await service.findById(id);

    if (!item) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    if (item.status !== 'published' && !user) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(ok(item));
});

// ============================================================
// Protected Endpoints (require authentication)
// ============================================================

/**
 * POST /api/content
 * Create new content
 */
content.post('/', requireAuth(), validate(createContentSchema), async (c) => {
    const input = getBody<{
        type?: ContentType;
        title: string;
        slug?: string;
        content?: any[];
        excerpt?: string;
        status?: string;
        featuredImage?: string;
        template?: string;
        parentId?: string;
        menuOrder?: number;
    }>(c);

    const service = getContentService(c);
    const item = await service.create(input as any);

    return c.json(created(item), 201);
});

/**
 * PUT /api/content/:id
 * Update content
 */
content.put('/:id', requireAuth(), validate(updateContentSchema), async (c) => {
    const id = c.req.param('id');
    const input = getBody<{
        title?: string;
        slug?: string;
        content?: any[];
        excerpt?: string;
        status?: string;
        featuredImage?: string;
        template?: string;
        parentId?: string;
        menuOrder?: number;
    }>(c);

    const service = getContentService(c);
    const item = await service.update(id, input as any);

    if (!item) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(ok(item));
});

/**
 * DELETE /api/content/:id
 * Delete content (trash or permanent)
 */
content.delete('/:id', requireAuth(), async (c) => {
    const id = c.req.param('id');
    const permanent = c.req.query('permanent') === 'true';

    const service = getContentService(c);
    const success = await service.delete(id, permanent);

    if (!success) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(ok({
        message: permanent ? 'Content permanently deleted' : 'Content moved to trash'
    }));
});

/**
 * POST /api/content/:id/restore
 * Restore content from trash
 */
content.post('/:id/restore', requireAuth(), async (c) => {
    const id = c.req.param('id');
    const service = getContentService(c);
    const item = await service.restore(id);

    if (!item) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(ok(item));
});

/**
 * POST /api/content/:id/duplicate
 * Duplicate content
 */
content.post('/:id/duplicate', requireAuth(), async (c) => {
    const id = c.req.param('id');
    const service = getContentService(c);
    const item = await service.duplicate(id);

    if (!item) {
        return c.json({ success: false, error: 'Content not found' }, 404);
    }

    return c.json(created(item), 201);
});

// ============================================================
// Bulk Operations
// ============================================================

/**
 * POST /api/content/bulk/delete
 * Bulk delete content
 */
content.post('/bulk/delete', requireAuth(), validate(bulkIdsSchema), async (c) => {
    const { ids } = getBody<{ ids: string[] }>(c);
    const permanent = c.req.query('permanent') === 'true';

    const service = getContentService(c);
    const result = await service.bulkDelete(ids, permanent);

    return c.json(ok(result));
});

/**
 * POST /api/content/bulk/status
 * Bulk update status
 */
content.post('/bulk/status', requireAuth(), validate(bulkStatusSchema), async (c) => {
    const { ids, status } = getBody<{ ids: string[]; status: string }>(c);

    const service = getContentService(c);
    const result = await service.bulkUpdateStatus(ids, status as any);

    return c.json(ok(result));
});

// ============================================================
// Hierarchy (for pages)
// ============================================================

/**
 * GET /api/content/tree/:type
 * Get content tree (for page hierarchy)
 */
content.get('/tree/:type', optionalAuth(), async (c) => {
    const type = c.req.param('type') as ContentType;
    const service = getContentService(c);
    const tree = await service.getTree(type);

    return c.json(ok(tree));
});

export { content as contentRoutes };
