import { Hono } from 'hono';
import { nanoid } from 'nanoid';
import type { Env } from '@ziro/types';
import { requireAuth, hashPassword } from '../middleware/auth';
import { PricingService } from '../services/pricing';
import { getTenantId } from '../lib/context';
import { ApiError } from '../middleware/error';

const members = new Hono<{ Bindings: Env }>();

// Auth required for all member management
members.use('*', requireAuth());

/**
 * GET /api/members
 * List members of the current organization
 */
members.get('/', async (c) => {
    const db = c.env.DB;
    const orgId = getTenantId(c);

    if (!orgId) {
        throw ApiError.badRequest('Organization context required');
    }

    const members = await db.prepare(`
        SELECT u.id, u.email, u.name, u.avatar, om.role, om.created_at as joined_at
        FROM organization_members om
        JOIN users u ON om.user_id = u.id
        WHERE om.organization_id = ?
        ORDER BY om.created_at DESC
    `).bind(orgId).all();

    return c.json({
        data: members.results || []
    });
});

/**
 * POST /api/members
 * Add a new member (Create user if needed + Link to Org)
 */
members.post('/', async (c) => {
    const db = c.env.DB;
    const orgId = getTenantId(c);

    if (!orgId) {
        throw ApiError.badRequest('Organization context required');
    }

    const data = await c.req.json<{
        email: string;
        name: string;
        role?: string;
        password?: string;
    }>();

    if (!data.email || !data.name) {
        throw ApiError.badRequest('Email and name are required');
    }

    const pricing = new PricingService(db as any);

    // 1. Check Plan Limits
    await pricing.checkLimit(orgId, 'users');

    // 2. Check/Create User
    let userId: string;
    const existingUser = await db.prepare('SELECT id FROM users WHERE email = ?').bind(data.email).first<{ id: string }>();

    if (existingUser) {
        userId = existingUser.id;
    } else {
        // Create new user (Provisioning)
        // Note: In a real flow, you might send an invite email here.
        // For now, we allow setting a password directly or generate a random one?
        // User asked to "create users", so we assume direct creation.

        if (!data.password) {
            throw ApiError.badRequest('Password required for new user creation');
        }

        userId = nanoid();
        const now = new Date().toISOString();
        const hashedPassword = await hashPassword(data.password);

        await db.prepare(`
            INSERT INTO users (id, email, password_hash, name, role, avatar, created_at, updated_at)
            VALUES (?, ?, ?, ?, 'viewer', null, ?, ?)
        `).bind(userId, data.email, hashedPassword, data.name, now, now).run();
    }

    // 3. Link to Organization
    const existingLink = await db.prepare(
        'SELECT user_id FROM organization_members WHERE organization_id = ? AND user_id = ?'
    ).bind(orgId, userId).first();

    if (existingLink) {
        throw ApiError.conflict('User is already a member of this organization');
    }

    await db.prepare(`
        INSERT INTO organization_members (organization_id, user_id, role, created_at)
        VALUES (?, ?, ?, ?)
    `).bind(orgId, userId, data.role || 'member', new Date().toISOString()).run();

    return c.json({
        success: true,
        message: 'Member added successfully',
        userId
    }, 201);
});

/**
 * DELETE /api/members/:userId
 * Remove member from organization
 */
members.delete('/:userId', async (c) => {
    const db = c.env.DB;
    const orgId = getTenantId(c);
    const targetUserId = c.req.param('userId');

    if (!orgId) throw ApiError.badRequest('Organization context required');

    // Prevent removing self? (Optional safety)
    // const currentUserId = getUserId(c);
    // if (currentUserId === targetUserId) throw ApiError.forbidden('Cannot remove yourself');

    await db.prepare(
        'DELETE FROM organization_members WHERE organization_id = ? AND user_id = ?'
    ).bind(orgId, targetUserId).run();

    return c.json({ success: true });
});

export default members;
