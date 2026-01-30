/**
 * Templates API Routes
 */

import { Hono } from 'hono';
import { TemplatesRepository } from '@ziro/database';
import type { Env } from '@ziro/types';

const templates = new Hono<{ Bindings: Env }>();

/**
 * GET /api/templates
 * List templates with filters
 */
templates.get('/', async (c) => {
    const db = c.env.DB;
    const repo = new TemplatesRepository(db);
    const tenantId = c.get('tenantId');

    const vertical = c.req.query('vertical');
    const category = c.req.query('category');
    const includeGlobal = c.req.query('includeGlobal') !== 'false';

    const list = await repo.list({
        organizationId: tenantId,
        vertical: vertical as string | undefined,
        category: category as string | undefined,
        includeGlobal
    });

    return c.json({
        success: true,
        data: list
    });
});

/**
 * GET /api/templates/:id
 * Get single template
 */
templates.get('/:id', async (c) => {
    const id = c.req.param('id');
    const repo = new TemplatesRepository(c.env.DB);

    const template = await repo.findById(id);

    if (!template) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Template not found' }
        }, 404);
    }

    return c.json({
        success: true,
        data: template
    });
});

/**
 * POST /api/templates/:id/clone
 * Clone template to a new page (post)
 */
templates.post('/:id/clone', async (c) => {
    const id = c.req.param('id');
    const db = c.env.DB;
    const templatesRepo = new TemplatesRepository(db);
    const tenantId = c.get('tenantId');
    const user = c.get('user');

    if (!tenantId) {
        return c.json({
            success: false,
            error: { code: 'UNAUTHORIZED', message: 'Tenant context required' }
        }, 401);
    }

    const template = await templatesRepo.findById(id);
    if (!template) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Template not found' }
        }, 404);
    }

    const { title, slug } = await c.req.json();
    if (!title || !slug) {
        return c.json({
            success: false,
            error: { code: 'BAD_REQUEST', message: 'Title and slug are required' }
        }, 400);
    }

    const now = new Date().toISOString();
    const postId = `post_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;

    // Create the post based on template content
    await db.prepare(`
        INSERT INTO posts (
            id, organization_id, author_id, title, slug, 
            type, status, content, template, 
            created_at, updated_at, published_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
        postId,
        tenantId,
        (user as any)?.id || 'system',
        title,
        slug,
        'page',
        'draft',
        JSON.stringify(template.content),
        template.id,
        now,
        now,
        null
    ).run();

    return c.json({
        success: true,
        data: {
            id: postId,
            title,
            slug
        }
    });
});

export default templates;
