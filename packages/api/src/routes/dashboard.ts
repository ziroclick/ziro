/**
 * Dashboard Stats API
 * Consolidated endpoint for admin dashboard statistics
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
// import { resolveTenant } from '../middleware/tenant';

const dashboard = new Hono<{ Bindings: Env }>();

/**
 * GET /api/dashboard/stats
 * Get all dashboard statistics in a single call
 */
dashboard.get('/stats', requireAuth(), async (c) => {
    try {
        const tenantId = c.get('tenantId');

        if (!tenantId) {
            // Should be caught by middleware usually, but just in case
            return c.json({ success: false, error: 'Tenant context required' }, 400);
        }

        // Fetch all stats with individual error handling for missing tables
        const [
            postsResult,
            pagesResult,
            mediaResult,
            commentsResult,
            usersResult,
            formsResult,
        ] = await Promise.all([
            // Posts stats
            c.env.DB.prepare(`
                SELECT 
                    COUNT(*) as total,
                    SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published,
                    SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft
                FROM posts 
                WHERE organization_id = ? AND type = 'post'
            `).bind(tenantId).first<{ total: number; published: number; draft: number }>()
                .catch((e) => {
                    console.error('Posts stats error:', e);
                    return { total: 0, published: 0, draft: 0 }
                }),

            // Pages stats  
            c.env.DB.prepare(`
                SELECT COUNT(*) as total 
                FROM posts 
                WHERE organization_id = ? AND type = 'page'
            `).bind(tenantId).first<{ total: number }>()
                .catch(() => ({ total: 0 })),

            // Media stats
            c.env.DB.prepare(`
                SELECT COUNT(*) as count, COALESCE(SUM(size), 0) as totalSize 
                FROM media
                WHERE organization_id = ?
            `).bind(tenantId).first<{ count: number; totalSize: number }>()
                .catch(() => ({ count: 0, totalSize: 0 })),

            // Comments stats (Joined with posts for tenant isolation)
            c.env.DB.prepare(`
                SELECT 
                    COUNT(c.id) as total,
                    SUM(CASE WHEN c.status = 'pending' THEN 1 ELSE 0 END) as pending,
                    SUM(CASE WHEN c.status = 'approved' THEN 1 ELSE 0 END) as approved
                FROM comments c
                JOIN posts p ON c.post_id = p.id
                WHERE p.organization_id = ?
            `).bind(tenantId).first<{ total: number; pending: number; approved: number }>()
                .catch(() => ({ total: 0, pending: 0, approved: 0 })),

            // Users stats (Organization Members)
            c.env.DB.prepare(`
                SELECT COUNT(*) as total 
                FROM organization_members 
                WHERE organization_id = ?
            `).bind(tenantId).first<{ total: number }>()
                .catch(() => ({ total: 0 })),

            // Forms stats (Assuming forms table has organization_id or joined)
            // If forms table doesn't exist or no org_id, this catches safely
            c.env.DB.prepare(`
                SELECT 
                    COUNT(*) as total,
                    COALESCE(SUM(submissions_count), 0) as totalSubmissions
                FROM forms
                WHERE organization_id = ?
            `).bind(tenantId).first<{ total: number; totalSubmissions: number }>()
                .catch(() => ({ total: 0, totalSubmissions: 0 })),
        ]);

        // Get recent activity (last 5 posts updates)
        let recentActivityItems: Array<{ id: string; title: string; type: string; status: string; updatedAt: string }> = [];
        try {
            const recentActivity = await c.env.DB.prepare(`
                SELECT id, title, type, status, updated_at 
                FROM posts 
                WHERE organization_id = ?
                ORDER BY updated_at DESC 
                LIMIT 5
            `).bind(tenantId).all();

            recentActivityItems = (recentActivity.results as Array<Record<string, unknown>>)?.map((item) => ({
                id: item.id as string,
                title: item.title as string,
                type: item.type as string,
                status: item.status as string,
                updatedAt: item.updated_at as string,
            })) || [];
        } catch {
            // Table might not exist yet
        }

        // Get pageviews if analytics table exists
        // Using analytics_pageviews with organization_id assumed (from migration 0009/0011)
        let pageviews: { today: number; week: number; month: number; chartData?: any[] } = { today: 0, week: 0, month: 0, chartData: [] };
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            const monthAgo = new Date(today);
            monthAgo.setMonth(monthAgo.getMonth() - 1);

            // Note: If analytics_pageviews lacks organization_id, this will fail to catch block
            const [todayViews, weekViews, monthViews, chartResult] = await Promise.all([
                c.env.DB.prepare(`
          SELECT COUNT(*) as count FROM analytics_pageviews 
          WHERE organization_id = ? AND created_at >= ?
        `).bind(tenantId, today.toISOString()).first<{ count: number }>(),
                c.env.DB.prepare(`
          SELECT COUNT(*) as count FROM analytics_pageviews 
          WHERE organization_id = ? AND created_at >= ?
        `).bind(tenantId, weekAgo.toISOString()).first<{ count: number }>(),
                c.env.DB.prepare(`
          SELECT COUNT(*) as count FROM analytics_pageviews 
          WHERE organization_id = ? AND created_at >= ?
        `).bind(tenantId, monthAgo.toISOString()).first<{ count: number }>(),
                // Daily chart data (last 7 days)
                c.env.DB.prepare(`
                  SELECT strftime('%Y-%m-%d', created_at) as date, COUNT(*) as count
                  FROM analytics_pageviews
                  WHERE organization_id = ? AND created_at >= ?
                  GROUP BY date
                  ORDER BY date ASC
                `).bind(tenantId, weekAgo.toISOString()).all()
            ]);

            pageviews = {
                today: todayViews?.count || 0,
                week: weekViews?.count || 0,
                month: monthViews?.count || 0,
                chartData: chartResult.results || [],
            };
        } catch {
            // Analytics table might not exist or wrong schema
        }

        // Format media size
        const formatSize = (bytes: number): string => {
            if (bytes === 0) return '0 B';
            const k = 1024;
            const sizes = ['B', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
        };

        return c.json({
            success: true,
            data: {
                posts: {
                    total: postsResult?.total || 0,
                    published: postsResult?.published || 0,
                    draft: postsResult?.draft || 0,
                },
                pages: {
                    total: pagesResult?.total || 0,
                },
                media: {
                    count: mediaResult?.count || 0,
                    size: formatSize(mediaResult?.totalSize || 0),
                },
                comments: {
                    total: commentsResult?.total || 0,
                    pending: commentsResult?.pending || 0,
                    approved: commentsResult?.approved || 0,
                },
                users: {
                    // This is members in the org
                    total: usersResult?.total || 0,
                },
                forms: {
                    total: formsResult?.total || 0,
                    submissions: formsResult?.totalSubmissions || 0,
                },
                pageviews,
                visitsChart: pageviews.chartData || [],
                recentActivity: recentActivityItems,
            },
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        return c.json({
            success: false,
            error: 'Failed to fetch dashboard stats'
        }, 500);
    }
});

/**
 * GET /api/dashboard/quick-actions
 * Get available quick actions for dashboard
 */
dashboard.get('/quick-actions', requireAuth(), async (c) => {
    return c.json({
        success: true,
        data: [
            { id: 'new-post', label: 'New Post', href: '/posts/new', icon: 'file-text' },
            { id: 'new-page', label: 'New Page', href: '/pages/new', icon: 'file' },
            { id: 'upload-media', label: 'Upload Media', href: '/media', icon: 'upload' },
            // { id: 'new-form', label: 'New Form', href: '/tools/forms/new', icon: 'file-input' },
            { id: 'view-site', label: 'View Site', href: '/', icon: 'globe', external: true },
        ],
    });
});

export { dashboard as dashboardRoutes };
