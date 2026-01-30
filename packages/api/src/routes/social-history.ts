/**
 * Social History API Routes
 * Manages post history, profile data, and metrics sync
 * 
 * ⚠️ DEVELOPMENT MODE: Metrics sync uses SIMULATED data.
 * In production, connect to real platform APIs (Twitter, LinkedIn, etc.)
 * See TODOs in sync-metrics and delete-everywhere routes.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const socialHistory = new Hono<{ Bindings: Env }>();

// Apply auth to all routes
socialHistory.use('/*', requireAuth());

// ============================================================
// Types
// ============================================================

interface SocialPostHistory {
    id: string;
    user_id: string;
    organization_id?: string;
    original_content: string;
    link?: string;
    published_at: string;
    scheduled_at?: string;
    status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed' | 'deleted';
    created_at: string;
    updated_at: string;
}

interface SocialPostPlatform {
    id: string;
    history_id: string;
    platform: string;
    adapted_content?: string;
    hashtags?: string;
    platform_post_id?: string;
    platform_post_url?: string;
    status: string;
    error?: string;
    published_at?: string;
}

// interface SocialMetrics {
//     id: string;
//     post_platform_id: string;
//     likes: number;
//     shares: number;
//     comments: number;
//     views: number;
//     clicks: number;
//     extra_metrics?: string;
//     last_synced_at: string;
// }

// ============================================================
// History CRUD
// ============================================================

/**
 * GET /api/social/history
 * List all posts from history with pagination
 */
socialHistory.get('/', async (c) => {
    const userId = c.get('userId');
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '20');
    const platform = c.req.query('platform');
    const status = c.req.query('status');
    const offset = (page - 1) * limit;

    try {
        // Build query
        let query = `
      SELECT h.*, 
        (SELECT json_group_array(json_object(
          'id', p.id,
          'platform', p.platform,
          'status', p.status,
          'platform_post_url', p.platform_post_url,
          'published_at', p.published_at
        )) 
        FROM social_post_platforms p WHERE p.history_id = h.id) as platforms,
        (SELECT COUNT(*) FROM social_media m WHERE m.history_id = h.id) as media_count
      FROM social_posts_history h
      WHERE h.user_id = ?
    `;
        const params: (string | number)[] = [userId];

        if (status) {
            query += ' AND h.status = ?';
            params.push(status);
        }

        if (platform) {
            query += ' AND EXISTS (SELECT 1 FROM social_post_platforms p WHERE p.history_id = h.id AND p.platform = ?)';
            params.push(platform);
        }

        query += ' ORDER BY h.published_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const posts = await c.env.DB.prepare(query).bind(...params).all<SocialPostHistory & { platforms: string; media_count: number }>();

        // Get total count
        let countQuery = 'SELECT COUNT(*) as total FROM social_posts_history WHERE user_id = ?';
        const countParams: string[] = [userId];
        if (status) {
            countQuery += ' AND status = ?';
            countParams.push(status);
        }
        const countResult = await c.env.DB.prepare(countQuery).bind(...countParams).first<{ total: number }>();

        return c.json({
            success: true,
            data: {
                posts: (posts.results || []).map(p => ({
                    ...p,
                    platforms: JSON.parse(p.platforms || '[]')
                })),
                pagination: {
                    page,
                    limit,
                    total: countResult?.total || 0,
                    totalPages: Math.ceil((countResult?.total || 0) / limit)
                }
            }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to fetch history' }, 500);
    }
});

/**
 * GET /api/social/history/:id
 * Get single post with all platform data and metrics
 */
socialHistory.get('/:id', async (c) => {
    const userId = c.get('userId');
    const id = c.req.param('id');

    try {
        const post = await c.env.DB.prepare(`
      SELECT * FROM social_posts_history WHERE id = ? AND user_id = ?
    `).bind(id, userId).first<SocialPostHistory>();

        if (!post) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        // Get platforms
        const platforms = await c.env.DB.prepare(`
      SELECT p.*, 
        (SELECT json_object(
          'likes', m.likes,
          'shares', m.shares,
          'comments', m.comments,
          'views', m.views,
          'clicks', m.clicks,
          'last_synced_at', m.last_synced_at
        ) FROM social_metrics m WHERE m.post_platform_id = p.id) as metrics
      FROM social_post_platforms p WHERE p.history_id = ?
    `).bind(id).all<SocialPostPlatform & { metrics: string }>();

        // Get media
        const media = await c.env.DB.prepare(`
      SELECT * FROM social_media WHERE history_id = ?
    `).bind(id).all();

        return c.json({
            success: true,
            data: {
                ...post,
                platforms: (platforms.results || []).map(p => ({
                    ...p,
                    hashtags: JSON.parse(p.hashtags || '[]'),
                    metrics: p.metrics ? JSON.parse(p.metrics) : null
                })),
                media: media.results || []
            }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to fetch post' }, 500);
    }
});

/**
 * POST /api/social/history
 * Create a new history entry (called after publishing)
 */
socialHistory.post('/', async (c) => {
    const userId = c.get('userId');
    const orgId = c.get('tenantId');
    const body = await c.req.json<{
        content: string;
        link?: string;
        platforms: Array<{
            platform: string;
            content?: string;
            hashtags?: string[];
            platformPostId?: string;
            platformPostUrl?: string;
            status: string;
            error?: string;
        }>;
        media?: Array<{
            type: 'image' | 'video';
            url: string;
            width?: number;
            height?: number;
        }>;
        scheduledAt?: string;
    }>();

    const historyId = `sh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const status = body.scheduledAt ? 'scheduled' : 'published';

    try {
        // Insert history record
        await c.env.DB.prepare(`
      INSERT INTO social_posts_history (id, user_id, organization_id, original_content, link, status, scheduled_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
            historyId,
            userId,
            orgId || null,
            body.content,
            body.link || null,
            status,
            body.scheduledAt || null
        ).run();

        // Insert platform records
        for (const platform of body.platforms) {
            const platformId = `sp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            await c.env.DB.prepare(`
        INSERT INTO social_post_platforms (id, history_id, platform, adapted_content, hashtags, platform_post_id, platform_post_url, status, error, published_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(
                platformId,
                historyId,
                platform.platform,
                platform.content || null,
                JSON.stringify(platform.hashtags || []),
                platform.platformPostId || null,
                platform.platformPostUrl || null,
                platform.status,
                platform.error || null
            ).run();

            // Initialize metrics record
            await c.env.DB.prepare(`
        INSERT INTO social_metrics (id, post_platform_id, likes, shares, comments, views, clicks)
        VALUES (?, ?, 0, 0, 0, 0, 0)
      `).bind(`sm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`, platformId).run();
        }

        // Insert media records
        if (body.media && body.media.length > 0) {
            for (const m of body.media) {
                await c.env.DB.prepare(`
          INSERT INTO social_media (id, history_id, type, original_url, original_width, original_height)
          VALUES (?, ?, ?, ?, ?, ?)
        `).bind(
                    `sm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    historyId,
                    m.type,
                    m.url,
                    m.width || null,
                    m.height || null
                ).run();
            }
        }

        return c.json({
            success: true,
            data: { id: historyId, status }
        });
    } catch (error) {
        console.error('Failed to create history:', error);
        return c.json({ success: false, error: 'Failed to save history' }, 500);
    }
});

/**
 * DELETE /api/social/history/:id
 * Delete a history entry (soft delete - marks as deleted)
 */
socialHistory.delete('/:id', async (c) => {
    const userId = c.get('userId');
    const id = c.req.param('id');

    try {
        const result = await c.env.DB.prepare(`
      UPDATE social_posts_history 
      SET status = 'deleted', updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).bind(id, userId).run();

        if (result.meta.changes === 0) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        return c.json({ success: true, data: { deleted: true } });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to delete' }, 500);
    }
});

/**
 * PATCH /api/social/history/:id
 * Update a history entry content (local only, except Facebook)
 */
socialHistory.patch('/:id', async (c) => {
    const userId = c.get('userId');
    const id = c.req.param('id');
    const body = await c.req.json<{ content: string }>();

    try {
        const result = await c.env.DB.prepare(`
            UPDATE social_posts_history 
            SET original_content = ?, updated_at = datetime('now')
            WHERE id = ? AND user_id = ?
        `).bind(body.content, id, userId).run();

        if (result.meta.changes === 0) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        return c.json({
            success: true,
            data: { updated: true }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to update' }, 500);
    }
});

// ============================================================
// Profile View - Fetch posts from platforms
// ============================================================

/**
 * GET /api/social/profile/:platform
 * Fetch profile data and recent posts from a platform
 */
socialHistory.get('/profile/:platform', async (c) => {
    const userId = c.get('userId');
    const platform = c.req.param('platform');

    try {
        // Get connected account for this platform
        const account = await c.env.DB.prepare(`
      SELECT * FROM social_accounts WHERE user_id = ? AND platform = ?
    `).bind(userId, platform).first();

        if (!account) {
            return c.json({
                success: false,
                error: 'Platform not connected',
                needsConnection: true
            }, 400);
        }

        // Get posts published to this platform from our history
        const localPosts = await c.env.DB.prepare(`
      SELECT h.*, p.adapted_content, p.platform_post_url, p.status as platform_status,
        (SELECT json_object('likes', m.likes, 'shares', m.shares, 'comments', m.comments) 
         FROM social_metrics m WHERE m.post_platform_id = p.id) as metrics
      FROM social_posts_history h
      JOIN social_post_platforms p ON p.history_id = h.id
      WHERE h.user_id = ? AND p.platform = ? AND h.status != 'deleted'
      ORDER BY h.published_at DESC
      LIMIT 50
    `).bind(userId, platform).all();

        // TODO: In production, fetch actual posts from platform API
        // For now, return local history as the "profile"

        return c.json({
            success: true,
            data: {
                platform,
                profile: {
                    username: (account as any).platform_username || '@user',
                    displayName: (account as any).platform_display_name || 'User',
                    avatar: (account as any).avatar_url || null,
                    bio: null, // Would come from platform API
                    followers: 0,
                    following: 0,
                    postsCount: localPosts.results?.length || 0
                },
                posts: (localPosts.results || []).map((p: any) => ({
                    id: p.id,
                    content: p.adapted_content || p.original_content,
                    platformUrl: p.platform_post_url,
                    publishedAt: p.published_at,
                    status: p.platform_status,
                    metrics: p.metrics ? JSON.parse(p.metrics) : { likes: 0, shares: 0, comments: 0 }
                }))
            }
        });
    } catch (error) {
        console.error('Profile fetch error:', error);
        return c.json({ success: false, error: 'Failed to fetch profile' }, 500);
    }
});

// ============================================================
// Metrics Sync
// ============================================================

/**
 * POST /api/social/history/:id/sync-metrics
 * Trigger metrics sync for a specific post
 */
socialHistory.post('/:id/sync-metrics', async (c) => {
    const userId = c.get('userId');
    const id = c.req.param('id');

    try {
        // Get all platform posts for this history entry
        const platforms = await c.env.DB.prepare(`
      SELECT p.*, h.user_id
      FROM social_post_platforms p
      JOIN social_posts_history h ON h.id = p.history_id
      WHERE p.history_id = ? AND h.user_id = ?
    `).bind(id, userId).all<SocialPostPlatform & { user_id: string }>();

        if (!platforms.results?.length) {
            return c.json({ success: false, error: 'No platforms found' }, 404);
        }

        // TODO: Actually fetch metrics from each platform API
        // For now, simulate random metrics update
        const updatedMetrics: Record<string, any> = {};

        for (const platform of platforms.results) {
            // Simulate metrics (in production, call platform APIs)
            const newMetrics = {
                likes: Math.floor(Math.random() * 100),
                shares: Math.floor(Math.random() * 20),
                comments: Math.floor(Math.random() * 10),
                views: Math.floor(Math.random() * 1000),
                clicks: Math.floor(Math.random() * 50)
            };

            await c.env.DB.prepare(`
        UPDATE social_metrics 
        SET likes = ?, shares = ?, comments = ?, views = ?, clicks = ?, last_synced_at = datetime('now')
        WHERE post_platform_id = ?
      `).bind(
                newMetrics.likes,
                newMetrics.shares,
                newMetrics.comments,
                newMetrics.views,
                newMetrics.clicks,
                platform.id
            ).run();

            updatedMetrics[platform.platform] = newMetrics;
        }

        return c.json({
            success: true,
            data: { synced: true, metrics: updatedMetrics }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to sync metrics' }, 500);
    }
});

// ============================================================
// Delete Everywhere
// ============================================================

/**
 * POST /api/social/history/:id/delete-everywhere
 * Delete a post from all platforms it was published to
 */
socialHistory.post('/:id/delete-everywhere', async (c) => {
    const userId = c.get('userId');
    const id = c.req.param('id');

    try {
        // Verify ownership
        const post = await c.env.DB.prepare(`
            SELECT * FROM social_posts_history WHERE id = ? AND user_id = ?
        `).bind(id, userId).first<SocialPostHistory>();

        if (!post) {
            return c.json({ success: false, error: 'Post not found' }, 404);
        }

        // Get all platform posts
        const platforms = await c.env.DB.prepare(`
            SELECT * FROM social_post_platforms WHERE history_id = ?
        `).bind(id).all<SocialPostPlatform>();

        const results: Record<string, { deleted: boolean; error?: string }> = {};

        // TODO: In production, call each platform's delete API
        // For now, mark as deleted in our DB
        for (const platform of platforms.results || []) {
            try {
                // Simulate platform delete (in production, call platform APIs)
                // await deletFromTwitter(platform.platform_post_id);
                // await deleteFromLinkedin(platform.platform_post_id);

                await c.env.DB.prepare(`
                    UPDATE social_post_platforms 
                    SET status = 'deleted', updated_at = datetime('now')
                    WHERE id = ?
                `).bind(platform.id).run();

                results[platform.platform] = { deleted: true };
            } catch (err) {
                results[platform.platform] = {
                    deleted: false,
                    error: 'Failed to delete from platform'
                };
            }
        }

        // Mark main post as deleted
        await c.env.DB.prepare(`
            UPDATE social_posts_history 
            SET status = 'deleted', updated_at = datetime('now')
            WHERE id = ?
        `).bind(id).run();

        return c.json({
            success: true,
            data: {
                deleted: true,
                platforms: results
            }
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to delete' }, 500);
    }
});

// ============================================================
// Analytics Overview
// ============================================================

/**
 * GET /api/social/history/analytics/overview
 * Get aggregated analytics across all posts
 */
socialHistory.get('/analytics/overview', async (c) => {
    const userId = c.get('userId');

    try {
        // Total posts by platform
        const postsByPlatform = await c.env.DB.prepare(`
            SELECT p.platform, COUNT(*) as count
            FROM social_post_platforms p
            JOIN social_posts_history h ON h.id = p.history_id
            WHERE h.user_id = ? AND h.status != 'deleted'
            GROUP BY p.platform
        `).bind(userId).all<{ platform: string; count: number }>();

        // Total engagement
        const totalEngagement = await c.env.DB.prepare(`
            SELECT 
                SUM(m.likes) as total_likes,
                SUM(m.shares) as total_shares,
                SUM(m.comments) as total_comments,
                SUM(m.views) as total_views,
                SUM(m.clicks) as total_clicks
            FROM social_metrics m
            JOIN social_post_platforms p ON p.id = m.post_platform_id
            JOIN social_posts_history h ON h.id = p.history_id
            WHERE h.user_id = ? AND h.status != 'deleted'
        `).bind(userId).first<{
            total_likes: number;
            total_shares: number;
            total_comments: number;
            total_views: number;
            total_clicks: number;
        }>();

        // Posts this week vs last week
        const thisWeek = await c.env.DB.prepare(`
            SELECT COUNT(*) as count
            FROM social_posts_history
            WHERE user_id = ? 
                AND status != 'deleted'
                AND published_at >= datetime('now', '-7 days')
        `).bind(userId).first<{ count: number }>();

        const lastWeek = await c.env.DB.prepare(`
            SELECT COUNT(*) as count
            FROM social_posts_history
            WHERE user_id = ? 
                AND status != 'deleted'
                AND published_at >= datetime('now', '-14 days')
                AND published_at < datetime('now', '-7 days')
        `).bind(userId).first<{ count: number }>();

        // Top performing posts
        const topPosts = await c.env.DB.prepare(`
            SELECT h.id, h.original_content, p.platform,
                m.likes + m.shares + m.comments as engagement
            FROM social_posts_history h
            JOIN social_post_platforms p ON p.history_id = h.id
            JOIN social_metrics m ON m.post_platform_id = p.id
            WHERE h.user_id = ? AND h.status != 'deleted'
            ORDER BY engagement DESC
            LIMIT 5
        `).bind(userId).all<{
            id: string;
            original_content: string;
            platform: string;
            engagement: number;
        }>();

        return c.json({
            success: true,
            data: {
                postsByPlatform: postsByPlatform.results || [],
                totalEngagement: {
                    likes: totalEngagement?.total_likes || 0,
                    shares: totalEngagement?.total_shares || 0,
                    comments: totalEngagement?.total_comments || 0,
                    views: totalEngagement?.total_views || 0,
                    clicks: totalEngagement?.total_clicks || 0
                },
                postsThisWeek: thisWeek?.count || 0,
                postsLastWeek: lastWeek?.count || 0,
                weekOverWeekChange: lastWeek?.count
                    ? Math.round(((thisWeek?.count || 0) - lastWeek.count) / lastWeek.count * 100)
                    : 0,
                topPosts: (topPosts.results || []).map(p => ({
                    id: p.id,
                    content: p.original_content.substring(0, 100) + '...',
                    platform: p.platform,
                    engagement: p.engagement
                }))
            }
        });
    } catch (error) {
        console.error('Analytics error:', error);
        return c.json({ success: false, error: 'Failed to fetch analytics' }, 500);
    }
});

export default socialHistory;
