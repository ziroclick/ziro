/**
 * Catalog Routes - Services & Products from catalog_items table
 * 
 * Serves the public Catalog page with items from the catalog_items table
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { optionalAuth } from '../middleware/auth';

const catalog = new Hono<{ Bindings: Env }>();

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/catalog/items
 * List catalog items (services & products)
 */
catalog.get('/items', optionalAuth(), async (c) => {
    const {
        type,
        search,
        minPrice,
        maxPrice,
        sort = 'name',
        page = '1',
        perPage = '20',
        status = 'published',
    } = c.req.query();

    const db = c.env.DB;
    const pageNum = parseInt(page);
    const limit = parseInt(perPage);
    const offset = (pageNum - 1) * limit;

    // Build WHERE clauses
    const conditions: string[] = ['status = ?'];
    const params: (string | number)[] = [status];

    if (type && type !== 'all') {
        conditions.push('type = ?');
        params.push(type);
    }

    if (search) {
        conditions.push('(name LIKE ? OR short_description LIKE ?)');
        params.push(`%${search}%`, `%${search}%`);
    }

    if (minPrice) {
        conditions.push('price >= ?');
        params.push(parseFloat(minPrice));
    }

    if (maxPrice) {
        conditions.push('price <= ?');
        params.push(parseFloat(maxPrice));
    }

    const whereClause = conditions.join(' AND ');

    // Sorting
    let orderBy = 'name ASC';
    if (sort === '-name') orderBy = 'name DESC';
    if (sort === 'price') orderBy = 'price ASC';
    if (sort === '-price') orderBy = 'price DESC';
    if (sort === '-created') orderBy = 'created_at DESC';

    // Count total
    const countResult = await db.prepare(`
    SELECT COUNT(*) as total FROM catalog_items WHERE ${whereClause}
  `).bind(...params).first<{ total: number }>();

    const total = countResult?.total || 0;

    // Fetch items
    const items = await db.prepare(`
    SELECT 
      id, name, slug, type, short_description, price, currency,
      featured_image as featuredImage, status, created_at
    FROM catalog_items 
    WHERE ${whereClause}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?
  `).bind(...params, limit, offset).all();

    return c.json({
        success: true,
        items: items.results || [],
        meta: {
            total,
            page: pageNum,
            perPage: limit,
            totalPages: Math.ceil(total / limit),
        },
    });
});

/**
 * GET /api/catalog/filters
 * Get available filter options for Catalog page
 */
catalog.get('/filters', async (c) => {
    const db = c.env.DB;
    const { type: _type } = c.req.query();

    // Get price range
    const priceRangeResult = await db.prepare(`
    SELECT MIN(price) as min, MAX(price) as max FROM catalog_items WHERE status = 'published'
  `).first<{ min: number; max: number }>();

    // Get categories (if any)
    const categoriesResult = await db.prepare(`
    SELECT DISTINCT json_each.value as category
    FROM catalog_items, json_each(catalog_items.categories)
    WHERE status = 'published'
  `).all();

    return c.json({
        success: true,
        filters: {
            priceRange: {
                min: priceRangeResult?.min || 0,
                max: priceRangeResult?.max || 0,
            },
            categories: categoriesResult.results || [],
            attributes: [], // Not used currently
        },
    });
});

/**
 * GET /api/catalog/:slug
 * Get single catalog item by slug
 */
catalog.get('/:slug', async (c) => {
    const slug = c.req.param('slug');
    const db = c.env.DB;

    const item = await db.prepare(`
    SELECT * FROM catalog_items WHERE slug = ? AND status = 'published'
  `).bind(slug).first();

    if (!item) {
        return c.json({
            success: false,
            error: { code: 'NOT_FOUND', message: 'Item not found' },
        }, 404);
    }

    return c.json({
        success: true,
        data: item,
    });
});

export { catalog as catalogRoutes };
