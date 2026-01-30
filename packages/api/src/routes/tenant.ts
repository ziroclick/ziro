/**
 * Tenant Context Routes
 * 
 * Endpoints for authenticated tenant users to access their own organization context.
 * These endpoints expose organization settings, plan info, and usage statistics.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { ApiError } from '../middleware/error';
import { PLANS } from '../services/pricing';

const tenantRoutes = new Hono<{ Bindings: Env }>();

// Apply auth middleware to all routes
tenantRoutes.use('*', requireAuth());

/**
 * GET /api/tenant/me
 * Get current user's organization with plan and basic usage stats
 */
tenantRoutes.get('/me', async (c) => {
    const db = c.env.DB;
    const user = c.get('user') as { sub: string; email?: string; role?: string } | undefined;

    if (!user || !user.sub) {
        throw ApiError.unauthorized('Authentication required');
    }

    const userId = user.sub;

    // Find user's primary organization (first one they're a member of)
    const membership = await db.prepare(`
        SELECT 
            om.organization_id,
            om.role as member_role,
            o.*
        FROM organization_members om
        JOIN organizations o ON om.organization_id = o.id
        WHERE om.user_id = ?
        ORDER BY om.created_at ASC
        LIMIT 1
    `).bind(userId).first<{
        organization_id: string;
        member_role: string;
        id: string;
        name: string;
        slug: string;
        plan: string;
        subscription_status: string;
        stripe_customer_id: string | null;
        stripe_subscription_id: string | null;
        trial_ends_at: string | null;
        custom_domain: string | null;
        created_at: string;
    }>();

    if (!membership) {
        throw ApiError.notFound('No organization found for this user');
    }

    // Get usage counts
    const [userCount, siteCount, postCount] = await Promise.all([
        db.prepare('SELECT COUNT(*) as count FROM organization_members WHERE organization_id = ?')
            .bind(membership.organization_id).first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM sites WHERE organization_id = ?')
            .bind(membership.organization_id).first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM posts WHERE organization_id = ?')
            .bind(membership.organization_id).first<{ count: number }>(),
    ]);

    // Get plan limits
    const planKey = (membership.plan || 'free') as keyof typeof PLANS;
    const planLimits = PLANS[planKey] || PLANS.free;

    return c.json({
        success: true,
        data: {
            organization: {
                id: membership.id,
                name: membership.name,
                slug: membership.slug,
                customDomain: membership.custom_domain,
            },
            plan: membership.plan || 'free',
            subscription_status: membership.subscription_status || 'active',
            stripe_customer_id: membership.stripe_customer_id,
            stripe_subscription_id: membership.stripe_subscription_id,
            trial_ends_at: membership.trial_ends_at,
            memberRole: membership.member_role,
            usage: {
                users: userCount?.count || 0,
                sites: siteCount?.count || 0,
                posts: postCount?.count || 0,
            },
            limits: {
                users: planLimits.users,
                sites: planLimits.sites,
            },
        },
    });
});

/**
 * GET /api/tenant/usage
 * Get detailed usage statistics for current organization
 */
tenantRoutes.get('/usage', async (c) => {
    const db = c.env.DB;
    const user = c.get('user') as { sub: string } | undefined;

    if (!user || !user.sub) {
        throw ApiError.unauthorized('Authentication required');
    }

    const userId = user.sub;

    // Get user's organization
    const membership = await db.prepare(`
        SELECT organization_id FROM organization_members
        WHERE user_id = ?
        LIMIT 1
    `).bind(userId).first<{ organization_id: string }>();

    if (!membership) {
        throw ApiError.notFound('No organization found');
    }

    const orgId = membership.organization_id;

    // Get detailed usage
    const [
        usersResult,
        sitesResult,
        postsResult,
        pagesResult,
        mediaResult,
        socialAccountsResult,
    ] = await Promise.all([
        db.prepare('SELECT COUNT(*) as count FROM organization_members WHERE organization_id = ?').bind(orgId).first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM sites WHERE organization_id = ?').bind(orgId).first<{ count: number }>(),
        db.prepare("SELECT COUNT(*) as count FROM posts WHERE organization_id = ? AND type = 'post'").bind(orgId).first<{ count: number }>(),
        db.prepare("SELECT COUNT(*) as count FROM posts WHERE organization_id = ? AND type = 'page'").bind(orgId).first<{ count: number }>(),
        db.prepare('SELECT COUNT(*) as count, SUM(size) as totalSize FROM media WHERE organization_id = ?').bind(orgId).first<{ count: number; totalSize: number }>(),
        db.prepare('SELECT COUNT(*) as count FROM social_accounts WHERE organization_id = ?').bind(orgId).first<{ count: number }>(),
    ]);

    // Get organization plan
    const org = await db.prepare('SELECT plan FROM organizations WHERE id = ?').bind(orgId).first<{ plan: string }>();
    const planKey = (org?.plan || 'free') as keyof typeof PLANS;
    const planLimits = PLANS[planKey] || PLANS.free;

    return c.json({
        success: true,
        data: {
            usage: {
                users: usersResult?.count || 0,
                sites: sitesResult?.count || 0,
                posts: postsResult?.count || 0,
                pages: pagesResult?.count || 0,
                media: {
                    count: mediaResult?.count || 0,
                    sizeBytes: mediaResult?.totalSize || 0,
                    sizeMB: Math.round((mediaResult?.totalSize || 0) / 1024 / 1024 * 100) / 100,
                },
                socialAccounts: socialAccountsResult?.count || 0,
            },
            limits: {
                users: planLimits.users,
                sites: planLimits.sites,
            },
            plan: org?.plan || 'free',
        },
    });
});

export { tenantRoutes };
