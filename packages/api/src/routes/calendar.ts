/**
 * Content Calendar API Routes
 * Schedule and manage social posts
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const calendar = new Hono<{ Bindings: Env }>();

calendar.use('/*', requireAuth());

// ============================================================
// Scheduled Posts Management
// ============================================================

/**
 * GET /api/calendar/scheduled
 * Get all scheduled posts for calendar view
 */
calendar.get('/scheduled', async (c) => {
  // const _siteId = c.req.query('siteId') || '';
  const start = c.req.query('start'); // ISO date
  const end = c.req.query('end'); // ISO date
  const status = c.req.query('status');

  try {
    // Create table if not exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS scheduled_posts (
        id TEXT PRIMARY KEY,
        site_id TEXT NOT NULL,
        post_id TEXT,
        platforms TEXT NOT NULL DEFAULT '[]',
        content TEXT NOT NULL,
        media TEXT DEFAULT '[]',
        scheduled_at TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'scheduled',
        results TEXT DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    // Get tenant context
    const tenantId = c.get('tenantId');
    if (!tenantId) {
      throw new Error('Tenant context required');
    }

    let query = 'SELECT * FROM scheduled_posts WHERE organization_id = ?';
    const params: string[] = [tenantId];

    if (start) {
      query += ' AND scheduled_at >= ?';
      params.push(start);
    }
    if (end) {
      query += ' AND scheduled_at <= ?';
      params.push(end);
    }
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY scheduled_at ASC';

    const scheduled = await c.env.DB.prepare(query).bind(...params).all();

    // Parse JSON fields
    const posts = (scheduled.results || []).map((post: Record<string, unknown>) => ({
      ...post,
      platforms: JSON.parse(post.platforms as string || '[]'),
      media: JSON.parse(post.media as string || '[]'),
      results: JSON.parse(post.results as string || '{}'),
    }));

    return c.json({
      success: true,
      data: posts,
    });
  } catch (error) {
    console.error('Calendar fetch error:', error);
    return c.json({ success: false, error: 'Failed to fetch scheduled posts' }, 500);
  }
});

/**
 * POST /api/calendar/schedule
 * Schedule a new post
 */
calendar.post('/schedule', async (c) => {
  const body = await c.req.json<{
    siteId: string;
    postId?: string;
    platforms: string[];
    content: string;
    media?: string[];
    scheduledAt: string;
  }>();

  const id = `sched_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

  try {
    await c.env.DB.prepare(`
      INSERT INTO scheduled_posts 
      (id, site_id, post_id, platforms, content, media, scheduled_at, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', datetime('now'), datetime('now'))
    `).bind(
      id,
      body.siteId,
      body.postId || null,
      JSON.stringify(body.platforms),
      body.content,
      JSON.stringify(body.media || []),
      body.scheduledAt
    ).run();

    return c.json({
      success: true,
      data: { id, ...body },
    });
  } catch (error) {
    console.error('Schedule post error:', error);
    return c.json({ success: false, error: 'Failed to schedule post' }, 500);
  }
});

/**
 * PUT /api/calendar/scheduled/:id
 * Update a scheduled post
 */
calendar.put('/scheduled/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{
    platforms?: string[];
    content?: string;
    media?: string[];
    scheduledAt?: string;
    status?: string;
  }>();

  try {
    const updates: string[] = [];
    const params: (string | number)[] = [];

    if (body.platforms !== undefined) {
      updates.push('platforms = ?');
      params.push(JSON.stringify(body.platforms));
    }
    if (body.content !== undefined) {
      updates.push('content = ?');
      params.push(body.content);
    }
    if (body.media !== undefined) {
      updates.push('media = ?');
      params.push(JSON.stringify(body.media));
    }
    if (body.scheduledAt !== undefined) {
      updates.push('scheduled_at = ?');
      params.push(body.scheduledAt);
    }
    if (body.status !== undefined) {
      updates.push('status = ?');
      params.push(body.status);
    }

    updates.push("updated_at = datetime('now')");
    params.push(id);

    await c.env.DB.prepare(`
      UPDATE scheduled_posts SET ${updates.join(', ')} WHERE id = ?
    `).bind(...params).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Update scheduled post error:', error);
    return c.json({ success: false, error: 'Failed to update scheduled post' }, 500);
  }
});

/**
 * DELETE /api/calendar/scheduled/:id
 * Delete/cancel a scheduled post
 */
calendar.delete('/scheduled/:id', async (c) => {
  const id = c.req.param('id');

  try {
    await c.env.DB.prepare(`
      UPDATE scheduled_posts SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?
    `).bind(id).run();

    return c.json({ success: true });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to cancel scheduled post' }, 500);
  }
});

/**
 * GET /api/calendar/upcoming
 * Get upcoming posts for the next 7 days (dashboard widget)
 */
calendar.get('/upcoming', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const limit = parseInt(c.req.query('limit') || '10');

  try {
    const now = new Date().toISOString();
    const weekLater = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

    const upcoming = await c.env.DB.prepare(`
      SELECT * FROM scheduled_posts 
      WHERE site_id = ? AND status = 'scheduled' AND scheduled_at >= ? AND scheduled_at <= ?
      ORDER BY scheduled_at ASC
      LIMIT ?
    `).bind(siteId, now, weekLater, limit).all();

    return c.json({
      success: true,
      data: (upcoming.results || []).map((post: Record<string, unknown>) => ({
        ...post,
        platforms: JSON.parse(post.platforms as string || '[]'),
      })),
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch upcoming posts' }, 500);
  }
});

/**
 * GET /api/calendar/stats
 * Get calendar statistics
 */
calendar.get('/stats', async (c) => {
  const siteId = c.req.query('siteId') || '';

  try {
    const now = new Date().toISOString();

    const scheduled = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM scheduled_posts 
      WHERE site_id = ? AND status = 'scheduled' AND scheduled_at >= ?
    `).bind(siteId, now).first<{ count: number }>();

    const published = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM scheduled_posts 
      WHERE site_id = ? AND status = 'published'
    `).bind(siteId).first<{ count: number }>();

    const failed = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM scheduled_posts 
      WHERE site_id = ? AND status = 'failed'
    `).bind(siteId).first<{ count: number }>();

    // Posts by platform (scheduled)
    const byPlatform = await c.env.DB.prepare(`
      SELECT platforms FROM scheduled_posts 
      WHERE site_id = ? AND status = 'scheduled' AND scheduled_at >= ?
    `).bind(siteId, now).all<{ platforms: string }>();

    const platformCounts: Record<string, number> = {};
    for (const post of byPlatform.results || []) {
      const platforms = JSON.parse(post.platforms);
      for (const p of platforms) {
        platformCounts[p] = (platformCounts[p] || 0) + 1;
      }
    }

    // Best posting times (based on engagement from published posts)
    const bestTimes = await c.env.DB.prepare(`
      SELECT strftime('%H', scheduled_at) as hour, COUNT(*) as count
      FROM scheduled_posts 
      WHERE site_id = ? AND status = 'published'
      GROUP BY hour
      ORDER BY count DESC
      LIMIT 5
    `).bind(siteId).all();

    return c.json({
      success: true,
      data: {
        scheduled: scheduled?.count || 0,
        published: published?.count || 0,
        failed: failed?.count || 0,
        byPlatform: platformCounts,
        bestTimes: bestTimes.results || [],
      },
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch calendar stats' }, 500);
  }
});

/**
 * POST /api/calendar/bulk-schedule
 * Schedule multiple posts at once (e.g., from AI suggestions)
 */
calendar.post('/bulk-schedule', async (c) => {
  const body = await c.req.json<{
    siteId: string;
    posts: Array<{
      platforms: string[];
      content: string;
      media?: string[];
      scheduledAt: string;
    }>;
  }>();

  const created: string[] = [];
  const errors: string[] = [];

  for (const post of body.posts) {
    const id = `sched_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

    try {
      await c.env.DB.prepare(`
        INSERT INTO scheduled_posts 
        (id, site_id, platforms, content, media, scheduled_at, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'scheduled', datetime('now'), datetime('now'))
      `).bind(
        id,
        body.siteId,
        JSON.stringify(post.platforms),
        post.content,
        JSON.stringify(post.media || []),
        post.scheduledAt
      ).run();
      created.push(id);
    } catch (error) {
      errors.push(`Failed to schedule post for ${post.scheduledAt}`);
    }
  }

  return c.json({
    success: true,
    data: { created, errors },
  });
});

/**
 * POST /api/calendar/suggest-times
 * Get AI-suggested optimal posting times
 */
calendar.post('/suggest-times', async (c) => {
  const { platforms, count = 5 } = await c.req.json<{
    siteId: string;
    platforms: string[];
    count?: number;
  }>();

  // Optimal times by platform (based on general best practices)
  const optimalHours: Record<string, number[]> = {
    twitter: [9, 12, 17, 20],
    linkedin: [7, 8, 12, 17],
    instagram: [11, 13, 19, 21],
    facebook: [9, 13, 16, 20],
    tiktok: [7, 10, 19, 22],
    bluesky: [9, 12, 17, 20],
  };

  // Generate suggestions for the next 7 days
  const suggestions: Array<{ datetime: string; platforms: string[]; reason: string }> = [];
  const now = new Date();

  for (let day = 1; day <= 7 && suggestions.length < count; day++) {
    const date = new Date(now);
    date.setDate(date.getDate() + day);

    for (const platform of platforms) {
      const hours = optimalHours[platform] || [9, 12, 17];
      for (const hour of hours) {
        if (suggestions.length >= count) break;

        date.setHours(hour, 0, 0, 0);
        suggestions.push({
          datetime: date.toISOString(),
          platforms: [platform],
          reason: `Peak engagement time for ${platform}`,
        });
      }
    }
  }

  // Sort by datetime and limit
  suggestions.sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());

  return c.json({
    success: true,
    data: suggestions.slice(0, count),
  });
});

export { calendar as calendarRoutes };
