/**
 * Post Approval Routes
 * Manage post approval workflow for social publishing
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { resolveTenant } from '../middleware/tenant';

export const approvalRoutes = new Hono<{ Bindings: Env }>();

// Get approval settings for current organization
approvalRoutes.get('/settings', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    try {
        const result = await c.env.DB.prepare(`
            SELECT * FROM post_approval_settings WHERE organization_id = ?
        `).bind(tenantId).first();

        if (!result) {
            return c.json({
                success: true,
                data: {
                    organization_id: tenantId,
                    auto_approve_all: false,
                    platforms_requiring_approval: [],
                    approvers: []
                }
            });
        }

        return c.json({
            success: true,
            data: {
                organization_id: result.organization_id,
                auto_approve_all: Boolean(result.auto_approve_all),
                platforms_requiring_approval: JSON.parse((result.platforms_requiring_approval as string) || '[]'),
                approvers: JSON.parse((result.approvers as string) || '[]')
            }
        });
    } catch (error: any) {
        return c.json({ success: false, error: error.message }, 500);
    }
});

// Update approval settings
approvalRoutes.put('/settings', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');
    const userId = c.get('userId');
    const data = await c.req.json<{
        auto_approve_all?: boolean;
        platforms_requiring_approval?: string[];
        approvers?: string[];
    }>();

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    // Only admins/owners can change approval settings
    const member = await c.env.DB.prepare(`
        SELECT role FROM organization_members WHERE organization_id = ? AND user_id = ?
    `).bind(tenantId, userId).first();

    if (!member || !['owner', 'admin'].includes(member.role as string)) {
        return c.json({ success: false, error: 'Only admins can manage approval settings' }, 403);
    }

    try {
        await c.env.DB.prepare(`
            INSERT INTO post_approval_settings (organization_id, auto_approve_all, platforms_requiring_approval, approvers, updated_at)
            VALUES (?, ?, ?, ?, datetime('now'))
            ON CONFLICT(organization_id) DO UPDATE SET
                auto_approve_all = excluded.auto_approve_all,
                platforms_requiring_approval = excluded.platforms_requiring_approval,
                approvers = excluded.approvers,
                updated_at = datetime('now')
        `).bind(
            tenantId,
            data.auto_approve_all ? 1 : 0,
            JSON.stringify(data.platforms_requiring_approval || []),
            JSON.stringify(data.approvers || [])
        ).run();

        return c.json({ success: true });
    } catch (error: any) {
        return c.json({ success: false, error: error.message }, 500);
    }
});

// Get pending posts for approval
approvalRoutes.get('/queue', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');
    const platform = c.req.query('platform');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    try {
        let query = `
            SELECT sp.*, u.name as author_name, u.email as author_email
            FROM social_posts sp
            JOIN users u ON sp.user_id = u.id
            WHERE sp.organization_id = ? AND sp.approval_status = 'pending'
        `;
        const params: string[] = [tenantId];

        if (platform) {
            query += ` AND sp.platforms LIKE ?`;
            params.push(`%"${platform}"%`);
        }

        query += ` ORDER BY sp.created_at DESC`;

        const result = await c.env.DB.prepare(query).bind(...params).all();

        return c.json({
            success: true,
            data: result.results.map((post: any) => ({
                ...post,
                platforms: JSON.parse(post.platforms || '[]'),
                media_urls: JSON.parse(post.media_urls || '[]'),
                platform_results: JSON.parse(post.platform_results || '{}')
            }))
        });
    } catch (error: any) {
        return c.json({ success: false, error: error.message }, 500);
    }
});

// Approve a post
approvalRoutes.post('/:postId/approve', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');
    const userId = c.get('userId');
    const postId = c.req.param('postId');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    try {
        const settings = await c.env.DB.prepare(`
            SELECT approvers FROM post_approval_settings WHERE organization_id = ?
        `).bind(tenantId).first();

        const approvers: string[] = settings ? JSON.parse((settings.approvers as string) || '[]') : [];

        if (approvers.length === 0) {
            const member = await c.env.DB.prepare(`
                SELECT role FROM organization_members WHERE organization_id = ? AND user_id = ?
            `).bind(tenantId, userId).first();

            if (!member || !['owner', 'admin'].includes(member.role as string)) {
                return c.json({ success: false, error: 'Not authorized to approve posts' }, 403);
            }
        } else if (!approvers.includes(userId)) {
            return c.json({ success: false, error: 'Not authorized to approve posts' }, 403);
        }

        // Check if post exists and is pending
        const post = await c.env.DB.prepare(`
            SELECT approval_status FROM social_posts WHERE id = ? AND organization_id = ?
        `).bind(postId, tenantId).first();

        if (!post) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        if (post.approval_status !== 'pending') {
            return c.json({ success: false, error: `Post is already ${post.approval_status}` }, 400);
        }

        await c.env.DB.prepare(`
            UPDATE social_posts 
            SET approval_status = 'approved', approved_by = ?, approved_at = datetime('now'), updated_at = datetime('now')
            WHERE id = ? AND organization_id = ? AND approval_status = 'pending'
        `).bind(userId, postId, tenantId).run();

        return c.json({ success: true });
    } catch (error: any) {
        return c.json({ success: false, error: error.message }, 500);
    }
});

// Reject a post
approvalRoutes.post('/:postId/reject', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');
    const userId = c.get('userId');
    const postId = c.req.param('postId');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    try {
        // Check if post exists and is pending
        const post = await c.env.DB.prepare(`
            SELECT approval_status FROM social_posts WHERE id = ? AND organization_id = ?
        `).bind(postId, tenantId).first();

        if (!post) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        if (post.approval_status !== 'pending') {
            return c.json({ success: false, error: `Post is already ${post.approval_status}` }, 400);
        }

        await c.env.DB.prepare(`
            UPDATE social_posts 
            SET approval_status = 'rejected', approved_by = ?, approved_at = datetime('now'), updated_at = datetime('now')
            WHERE id = ? AND organization_id = ? AND approval_status = 'pending'
        `).bind(userId, postId, tenantId).run();

        return c.json({ success: true });
    } catch (error: any) {
        return c.json({ success: false, error: error.message }, 500);
    }
});
