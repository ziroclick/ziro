/**
 * Platform Admin Routes
 * 
 * Control Plane API for platform administrators.
 * Manages organizations, subscriptions, and platform-wide operations.
 * 
 * All routes require platform_admin role.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, requirePlatformAdmin } from '../middleware/auth';
import { nanoid } from 'nanoid';

const platform = new Hono<{ Bindings: Env }>();

// Apply auth and platform admin middleware to all routes
platform.use('*', requireAuth());
platform.use('*', requirePlatformAdmin());

/**
 * GET /api/platform/organizations
 * List all organizations with stats
 */
platform.get('/organizations', async (c) => {
    const db = c.env.DB;
    const { page = '1', limit = '20', search, plan, status } = c.req.query();

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const offset = (pageNum - 1) * limitNum;

    let whereClause = '1=1';
    const params: (string | number)[] = [];

    if (search) {
        whereClause += ' AND (name LIKE ? OR slug LIKE ? OR custom_domain LIKE ?)';
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (plan) {
        whereClause += ' AND plan = ?';
        params.push(plan);
    }

    if (status) {
        whereClause += ' AND subscription_status = ?';
        params.push(status);
    }

    // Get total count
    const countResult = await db.prepare(
        `SELECT COUNT(*) as count FROM organizations WHERE ${whereClause}`
    ).bind(...params).first<{ count: number }>();

    const total = countResult?.count || 0;

    // Get organizations with member count
    const result = await db.prepare(`
    SELECT 
      o.*,
      (SELECT COUNT(*) FROM organization_members WHERE organization_id = o.id) as member_count,
      (SELECT COUNT(*) FROM sites WHERE organization_id = o.id) as site_count,
      (SELECT COUNT(*) FROM posts WHERE organization_id = o.id) as post_count
    FROM organizations o
    WHERE ${whereClause}
    ORDER BY o.created_at DESC
    LIMIT ? OFFSET ?
  `).bind(...params, limitNum, offset).all();

    return c.json({
        data: result.results || [],
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
    });
});

/**
 * GET /api/platform/organizations/:id
 * Get organization details with members and sites
 */
platform.get('/organizations/:id', async (c) => {
    const db = c.env.DB;
    const id = c.req.param('id');

    const org = await db.prepare(`
    SELECT 
      o.*,
      (SELECT COUNT(*) FROM organization_members WHERE organization_id = o.id) as member_count,
      (SELECT COUNT(*) FROM sites WHERE organization_id = o.id) as site_count,
      (SELECT COUNT(*) FROM posts WHERE organization_id = o.id) as post_count
    FROM organizations o
    WHERE o.id = ?
  `).bind(id).first();

    if (!org) {
        return c.json({ error: 'Organization not found' }, 404);
    }

    // Get members
    const members = await db.prepare(`
    SELECT 
      om.*,
      u.email,
      u.name as user_name,
      u.avatar
    FROM organization_members om
    JOIN users u ON om.user_id = u.id
    WHERE om.organization_id = ?
  `).bind(id).all();

    // Get sites
    const sites = await db.prepare(`
    SELECT * FROM sites WHERE organization_id = ?
  `).bind(id).all();

    return c.json({
        ...org,
        members: members.results || [],
        sites: sites.results || [],
    });
});

/**
 * POST /api/platform/organizations
 * Create a new organization (for manual provisioning)
 */
platform.post('/organizations', async (c) => {
    const db = c.env.DB;
    const data = await c.req.json<{
        name: string;
        slug: string;
        plan?: string;
        ownerEmail?: string;
    }>();
    const id = `org_${nanoid(12)}`;
    const now = new Date().toISOString();

    if (!data.name || !data.slug) {
        return c.json({ error: 'Name and slug are required' }, 400);
    }

    // Check if slug exists
    const existing = await db.prepare(
        'SELECT id FROM organizations WHERE slug = ?'
    ).bind(data.slug).first();

    if (existing) {
        return c.json({ error: 'Slug already exists' }, 409);
    }

    await db.prepare(`
    INSERT INTO organizations (id, name, slug, plan, subscription_status, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'active', ?, ?)
  `).bind(
        id,
        data.name,
        data.slug,
        data.plan || 'free',
        now,
        now
    ).run();

    const org = await db.prepare('SELECT * FROM organizations WHERE id = ?').bind(id).first();

    return c.json(org, 201);
});

/**
 * PUT /api/platform/organizations/:id
 * Update organization (plan, status, etc.)
 */
platform.put('/organizations/:id', async (c) => {
    const db = c.env.DB;
    const id = c.req.param('id');
    const data = await c.req.json();
    const now = new Date().toISOString();

    const existing = await db.prepare(
        'SELECT id FROM organizations WHERE id = ?'
    ).bind(id).first();

    if (!existing) {
        return c.json({ error: 'Organization not found' }, 404);
    }

    const updates: string[] = [];
    const params: (string | null)[] = [];

    // Allowed fields for platform admin to update
    const allowedFields = [
        'name', 'plan', 'subscription_status',
        'stripe_customer_id', 'stripe_subscription_id',
        'trial_ends_at', 'custom_domain', 'custom_domain_verified'
    ];

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updates.push(`${field} = ?`);
            params.push(data[field]);
        }
    }

    if (updates.length === 0) {
        return c.json({ error: 'No valid fields to update' }, 400);
    }

    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);

    await db.prepare(`
    UPDATE organizations SET ${updates.join(', ')} WHERE id = ?
  `).bind(...params).run();

    const updated = await db.prepare('SELECT * FROM organizations WHERE id = ?').bind(id).first();

    return c.json(updated);
});

/**
 * DELETE /api/platform/organizations/:id
 * Delete an organization (DANGEROUS - cascades to all data)
 */
platform.delete('/organizations/:id', async (c) => {
    const db = c.env.DB;
    const id = c.req.param('id');
    const { confirm } = c.req.query();

    // Require explicit confirmation
    if (confirm !== 'DELETE_ALL_DATA') {
        return c.json({
            error: 'Deletion requires confirmation',
            message: 'Add ?confirm=DELETE_ALL_DATA to confirm permanent deletion'
        }, 400);
    }

    const existing = await db.prepare(
        'SELECT id FROM organizations WHERE id = ?'
    ).bind(id).first();

    if (!existing) {
        return c.json({ error: 'Organization not found' }, 404);
    }

    // Cascading deletion will handle members, sites, posts, etc.
    await db.prepare('DELETE FROM organizations WHERE id = ?').bind(id).run();

    return c.json({ success: true, message: 'Organization and all associated data deleted' });
});

/**
 * GET /api/platform/stats
 * Platform-wide statistics
 */
platform.get('/stats', async (c) => {
    const db = c.env.DB;

    const [orgs, users, posts, sites] = await Promise.all([
        db.prepare('SELECT COUNT(*) as count FROM organizations').first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM users').first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM posts').first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM sites').first<{ count: number }>(),
    ]);

    const planCounts = await db.prepare(`
    SELECT plan, COUNT(*) as count 
    FROM organizations 
    GROUP BY plan
  `).all();

    const statusCounts = await db.prepare(`
    SELECT subscription_status, COUNT(*) as count 
    FROM organizations 
    GROUP BY subscription_status
  `).all();

    return c.json({
        organizations: orgs?.count || 0,
        users: users?.count || 0,
        posts: posts?.count || 0,
        sites: sites?.count || 0,
        planDistribution: planCounts.results || [],
        statusDistribution: statusCounts.results || [],
    });
});

export default platform;
