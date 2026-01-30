/**
 * Documents Routes (Biblioteca)
 * Public API for Biblioteca document library
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PostsRepository } from '@ziro/database';

import { optionalAuth } from '../middleware/auth';
import { resolveTenant } from '../middleware/tenant';

const documents = new Hono<{ Bindings: Env }>();

// Force tenant resolution for this router
documents.use('*', resolveTenant());

/**
 * GET /api/documents
 * List published documents with optional category filter
 */
documents.get('/', optionalAuth(), async (c) => {
    const tenantId = c.get('tenantId') || 'org_default';
    const page = parseInt(c.req.query('page') || '1');
    const perPage = parseInt(c.req.query('perPage') || '20');
    const category = c.req.query('category');
    const order = c.req.query('order') === 'asc' ? 'ASC' : 'DESC';

    // If category filter, get term first
    let termId: string | null = null;
    if (category) {
        const term = await c.env.DB.prepare(
            `SELECT id FROM terms WHERE organization_id = ? AND taxonomy = 'biblioteca_category' AND slug = ?`
        ).bind(tenantId, category).first<{ id: string }>();
        termId = term?.id || null;
    }

    // Query without category filter
    if (!termId) {
        const countResult = await c.env.DB.prepare(
            `SELECT COUNT(*) as total FROM posts WHERE organization_id = ? AND type = 'document' AND status = 'published'`
        ).bind(tenantId).first<{ total: number }>();
        const total = countResult?.total || 0;

        const result = await c.env.DB.prepare(`
            SELECT id, slug, title, excerpt, featured_image as featuredImage, published_at as publishedAt
            FROM posts
            WHERE organization_id = ? AND type = 'document' AND status = 'published'
            ORDER BY published_at ${order}
            LIMIT ? OFFSET ?
        `).bind(tenantId, perPage, (page - 1) * perPage).all();

        return c.json({
            success: true,
            data: result.results || [],
            meta: { total, page, perPage, totalPages: Math.ceil(total / perPage) }
        });
    }

    // Query with category filter
    const countResult = await c.env.DB.prepare(`
        SELECT COUNT(*) as total
        FROM posts p INNER JOIN term_relationships tr ON p.id = tr.post_id
        WHERE p.organization_id = ? AND p.type = 'document' AND p.status = 'published' AND tr.term_id = ?
    `).bind(tenantId, termId).first<{ total: number }>();
    const total = countResult?.total || 0;

    const result = await c.env.DB.prepare(`
        SELECT p.id, p.slug, p.title, p.excerpt, p.featured_image as featuredImage, p.published_at as publishedAt
        FROM posts p INNER JOIN term_relationships tr ON p.id = tr.post_id
        WHERE p.organization_id = ? AND p.type = 'document' AND p.status = 'published' AND tr.term_id = ?
        ORDER BY p.published_at ${order}
        LIMIT ? OFFSET ?
    `).bind(tenantId, termId, perPage, (page - 1) * perPage).all();

    return c.json({
        success: true,
        data: result.results || [],
        meta: { total, page, perPage, totalPages: Math.ceil(total / perPage) }
    });
});


/**
 * GET /api/documents/categories
 * List biblioteca categories (hierarchical)
 */
documents.get('/categories', optionalAuth(), async (c) => {
    const tenantId = c.get('tenantId') || 'org_default';

    const result = await c.env.DB.prepare(`
    SELECT id, name, slug, description, parent_id as parentId, count
    FROM terms
    WHERE organization_id = ? AND taxonomy = 'biblioteca_category'
    ORDER BY count DESC
  `).bind(tenantId).all();

    // Build hierarchy
    const categories = result.results || [];
    const topLevel = categories.filter((c: any) => !c.parentId);
    const byParent = new Map<string, any[]>();

    categories.forEach((cat: any) => {
        if (cat.parentId) {
            if (!byParent.has(cat.parentId)) byParent.set(cat.parentId, []);
            byParent.get(cat.parentId)!.push(cat);
        }
    });

    // Attach children
    const withChildren = topLevel.map((cat: any) => ({
        ...cat,
        children: byParent.get(cat.id) || []
    }));

    return c.json({
        success: true,
        data: withChildren,
        meta: { total: categories.length }
    });
});

/**
 * GET /api/documents/search
 * Search documents by title
 */
documents.get('/search', optionalAuth(), async (c) => {
    const tenantId = c.get('tenantId') || 'org_default';
    const q = c.req.query('q');
    const page = parseInt(c.req.query('page') || '1');
    const perPage = parseInt(c.req.query('perPage') || '20');

    if (!q || q.length < 2) {
        return c.json({ success: true, data: [], meta: { total: 0, page, perPage } });
    }

    const searchPattern = `%${q}%`;

    const result = await c.env.DB.prepare(`
    SELECT id, slug, title, excerpt, published_at as publishedAt
    FROM posts
    WHERE organization_id = ? AND type = 'document' AND status = 'published'
      AND (title LIKE ? OR content LIKE ?)
    ORDER BY published_at DESC
    LIMIT ? OFFSET ?
  `).bind(tenantId, searchPattern, searchPattern, perPage, (page - 1) * perPage).all();

    const countResult = await c.env.DB.prepare(`
    SELECT COUNT(*) as total FROM posts
    WHERE organization_id = ? AND type = 'document' AND status = 'published'
      AND (title LIKE ? OR content LIKE ?)
  `).bind(tenantId, searchPattern, searchPattern).first<{ total: number }>();

    return c.json({
        success: true,
        data: result.results || [],
        meta: {
            total: countResult?.total || 0,
            page,
            perPage
        }
    });
});

/**
 * GET /api/documents/:slug
 * Get single document by slug
 */
documents.get('/:slug', optionalAuth(), async (c) => {
    const tenantId = c.get('tenantId') || 'org_default';
    const slug = c.req.param('slug');

    const postsRepo = new PostsRepository(c.env.DB);
    const post = await postsRepo.findBySlug(slug, tenantId, 'document');

    if (!post || post.status !== 'published') {
        return c.json({ success: false, error: 'Document not found' }, 404);
    }

    // Get categories for this doc
    const terms = await c.env.DB.prepare(`
    SELECT t.id, t.name, t.slug
    FROM terms t
    INNER JOIN term_relationships tr ON t.id = tr.term_id
    WHERE tr.post_id = ?
  `).bind(post.id).all();

    return c.json({
        success: true,
        data: {
            ...post,
            content: postsRepo.getContent(post),
            categories: terms.results || []
        }
    });
});

export { documents as documentsRoutes };
