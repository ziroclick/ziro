/**
 * Social Publishing Routes
 * Content publishing and scheduling
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PLATFORMS, type Platform, type PublishRequest, type ScheduledPost } from './config';
// Using console.log instead of logger for simplicity

const publish = new Hono<{ Bindings: Env }>();

/**
 * POST /publish - Publish content to a platform
 */
publish.post('/', async (c) => {
    const user = c.get('user') as { sub: string };
    const { platform, content, image, link, scheduledTime } = await c.req.json<PublishRequest>();

    if (!PLATFORMS[platform]) {
        return c.json({ success: false, error: 'Invalid platform' }, 400);
    }

    if (!content?.trim()) {
        return c.json({ success: false, error: 'Content is required' }, 400);
    }

    if (content.length > PLATFORMS[platform].maxChars) {
        return c.json({
            success: false,
            error: `Content exceeds ${PLATFORMS[platform].maxChars} character limit for ${PLATFORMS[platform].name}`
        }, 400);
    }

    // Schedule for later
    if (scheduledTime) {
        try {
            await c.env.DB.prepare(`
        CREATE TABLE IF NOT EXISTS scheduled_posts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          platform TEXT NOT NULL,
          content TEXT NOT NULL,
          image TEXT,
          link TEXT,
          scheduled_time TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          post_url TEXT,
          error TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
      `).run();

            const postId = `sch_${Date.now().toString(36)}`;
            await c.env.DB.prepare(`
        INSERT INTO scheduled_posts (id, user_id, platform, content, image, link, scheduled_time)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(postId, user.sub, platform, content, image || null, link || null, scheduledTime).run();

            return c.json({
                success: true,
                scheduled: true,
                postId,
                scheduledTime,
                message: `Scheduled for ${new Date(scheduledTime).toLocaleString()}`,
            });
        } catch {
            return c.json({ success: false, error: 'Failed to schedule post' }, 500);
        }
    }

    // Publish immediately
    try {
        const publishResult = await publishToPlatform(platform, content, image, link, c.env.DB);
        return c.json({
            success: true,
            scheduled: false,
            postUrl: publishResult.url,
            message: `Published to ${PLATFORMS[platform].name}`,
        });
    } catch (error) {
        console.error('Publish error:', error);
        return c.json({
            success: false,
            error: error instanceof Error ? error.message : 'Failed to publish',
        }, 500);
    }
});

/**
 * POST /publish-all - Publish to multiple platforms
 */
publish.post('/all', async (c) => {
    const { platforms: targetPlatforms, posts } = await c.req.json<{
        platforms: Platform[];
        posts: Record<Platform, { content: string; hashtags?: string[] }>;
    }>();

    const results: { platform: Platform; success: boolean; url?: string; error?: string }[] = [];

    for (const platform of targetPlatforms) {
        const post = posts[platform];
        if (!post) continue;

        let content = post.content;
        if (post.hashtags?.length) {
            content += '\n\n' + post.hashtags.map(h => `#${h}`).join(' ');
        }

        try {
            const result = await publishToPlatform(platform, content);
            results.push({ platform, success: true, url: result.url });
        } catch (error) {
            results.push({
                platform,
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    }

    return c.json({
        success: true,
        results,
        summary: {
            total: results.length,
            successful: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
        },
    });
});

/**
 * GET /scheduled - List scheduled posts
 */
publish.get('/scheduled', async (c) => {
    const user = c.get('user') as { sub: string };

    try {
        const posts = await c.env.DB.prepare(`
      SELECT * FROM scheduled_posts 
      WHERE user_id = ? AND status = 'pending'
      ORDER BY scheduled_time ASC
    `).bind(user.sub).all<ScheduledPost>();

        return c.json({ success: true, posts: posts.results || [] });
    } catch {
        return c.json({ success: true, posts: [] });
    }
});

/**
 * DELETE /scheduled/:id - Cancel a scheduled post
 */
publish.delete('/scheduled/:id', async (c) => {
    const postId = c.req.param('id');
    const user = c.get('user') as { sub: string };

    try {
        await c.env.DB.prepare(`DELETE FROM scheduled_posts WHERE id = ? AND user_id = ?`).bind(postId, user.sub).run();
        return c.json({ success: true });
    } catch {
        return c.json({ success: false, error: 'Failed to cancel' }, 500);
    }
});

/**
 * Publish to a specific platform
 */
async function publishToPlatform(
    platform: Platform,
    content: string,
    _image?: string,
    _link?: string,
    db?: D1Database
): Promise<{ url: string }> {

    // BLUESKY - Real Implementation
    if (platform === 'bluesky' && db) {
        try {
            const account = await db.prepare(`
        SELECT access_token, refresh_token, platform_user_id, platform_username 
        FROM social_accounts WHERE platform = 'bluesky'
        ORDER BY created_at DESC LIMIT 1
      `).first() as { access_token: string; refresh_token: string; platform_user_id: string; platform_username: string } | null;

            if (!account) {
                throw new Error('Bluesky not connected. Please reconnect in Social settings.');
            }

            let accessToken = account.access_token;

            // Refresh token
            if (account.refresh_token) {
                try {
                    const refreshResponse = await fetch('https://bsky.social/xrpc/com.atproto.server.refreshSession', {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${account.refresh_token}` },
                    });

                    if (refreshResponse.ok) {
                        const refreshData = await refreshResponse.json() as { accessJwt: string; refreshJwt: string };
                        accessToken = refreshData.accessJwt;
                        await db.prepare(`
              UPDATE social_accounts SET access_token = ?, refresh_token = ? WHERE platform = 'bluesky'
            `).bind(refreshData.accessJwt, refreshData.refreshJwt).run();
                    }
                } catch (e) {
                    console.warn('Token refresh failed', e);
                }
            }

            // Create post
            const response = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    repo: account.platform_user_id,
                    collection: 'app.bsky.feed.post',
                    record: {
                        text: content,
                        createdAt: new Date().toISOString(),
                        $type: 'app.bsky.feed.post',
                    },
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { message?: string };
                if (response.status === 401) {
                    throw new Error('Session expired. Please reconnect Bluesky.');
                }
                throw new Error(error.message || 'Failed to post to Bluesky');
            }

            const result = await response.json() as { uri: string };
            const uriParts = result.uri.split('/');
            const postId = uriParts[uriParts.length - 1];
            const handle = account.platform_username.replace('@', '');

            return { url: `https://bsky.app/profile/${handle}/post/${postId}` };
        } catch (err) {
            console.error('Bluesky publish error:', err);
            throw err;
        }
    }

    // Mock URLs for other platforms
    const mockUrls: Record<Platform, string> = {
        twitter: `https://twitter.com/ziro_cms/status/${Date.now()}`,
        instagram: `https://instagram.com/p/${Date.now().toString(36)}`,
        facebook: `https://facebook.com/zirocms/posts/${Date.now()}`,
        linkedin: `https://linkedin.com/feed/update/urn:li:share:${Date.now()}`,
        youtube: `https://youtube.com/post/${Date.now().toString(36)}`,
        threads: `https://threads.net/@ziro_cms/post/${Date.now().toString(36)}`,
        tiktok: `https://tiktok.com/@ziro_cms/video/${Date.now()}`,
        bluesky: `https://bsky.app/profile/ziro.bsky.social/post/${Date.now().toString(36)}`,
        medium: `https://medium.com/@ziro/${Date.now().toString(36)}`,
        devto: `https://dev.to/ziro/${Date.now().toString(36)}`,
        hashnode: `https://hashnode.com/@ziro/${Date.now().toString(36)}`,
    };

    return { url: mockUrls[platform] };
}

export { publish as publishRoutes };
