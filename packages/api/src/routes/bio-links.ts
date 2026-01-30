/**
 * Link-in-Bio API Routes
 * Dynamic link pages like Linktree
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const bioLinks = new Hono<{ Bindings: Env }>();

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/bio/:siteId
 * Get public bio link page data
 */
bioLinks.get('/:siteId', async (c) => {
  const siteId = c.req.param('siteId');

  try {
    // Get site info
    const siteInfo = await c.env.DB.prepare(`
      SELECT value FROM options WHERE key = 'site_name'
    `).first<{ value: string }>();

    const siteTheme = await c.env.DB.prepare(`
      SELECT key, value FROM options WHERE key LIKE 'theme_%' OR key LIKE 'bio_%'
    `).all<{ key: string; value: string }>();

    // Get enabled links ordered by sort_order
    const links = await c.env.DB.prepare(`
      SELECT id, title, url, icon, thumbnail, link_type, sort_order
      FROM bio_links 
      WHERE site_id = ? AND enabled = 1
      ORDER BY sort_order ASC
    `).bind(siteId).all();

    // Get latest posts for auto-links
    const latestPosts = await c.env.DB.prepare(`
      SELECT id, title, slug, featured_image, published_at
      FROM posts 
      WHERE type = 'post' AND status = 'published'
      ORDER BY published_at DESC
      LIMIT 3
    `).all();

    // Parse theme options
    const theme: Record<string, string> = {};
    for (const opt of siteTheme.results || []) {
      const key = opt.key.replace('theme_', '').replace('bio_', '');
      theme[key] = JSON.parse(opt.value);
    }

    return c.json({
      success: true,
      data: {
        siteName: siteInfo?.value ? JSON.parse(siteInfo.value) : 'ZIRO',
        theme,
        links: links.results || [],
        latestPosts: latestPosts.results || [],
      },
    });
  } catch (error) {
    console.error('Bio links fetch error:', error);
    return c.json({ success: false, error: 'Failed to fetch bio links' }, 500);
  }
});

/**
 * POST /api/bio/:siteId/click/:linkId
 * Track link click
 */
bioLinks.post('/:siteId/click/:linkId', async (c) => {
  const linkId = c.req.param('linkId');

  // Get geo data from Cloudflare
  const cf = c.req.raw.cf as { country?: string } | undefined;
  const country = cf?.country || null;

  // Get device type
  const ua = c.req.header('User-Agent') || '';
  const deviceType = /mobile|iphone|android/i.test(ua) ? 'mobile' : 
                     /tablet|ipad/i.test(ua) ? 'tablet' : 'desktop';

  try {
    // Increment click count
    await c.env.DB.prepare(`
      UPDATE bio_links SET clicks = clicks + 1, updated_at = datetime('now') WHERE id = ?
    `).bind(linkId).run();

    // Track detailed click (create table if not exists)
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS bio_link_clicks (
        id TEXT PRIMARY KEY,
        link_id TEXT NOT NULL,
        referrer TEXT,
        country TEXT,
        device_type TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    const clickId = `click_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;
    await c.env.DB.prepare(`
      INSERT INTO bio_link_clicks (id, link_id, referrer, country, device_type, created_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `).bind(clickId, linkId, c.req.header('Referer') || null, country, deviceType).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Bio link click error:', error);
    return c.json({ success: false, error: 'Failed to track click' }, 500);
  }
});

/**
 * GET /api/bio/:siteId/page
 * Get rendered HTML page for bio links (for embedding or standalone)
 */
bioLinks.get('/:siteId/page', async (c) => {
  const siteId = c.req.param('siteId');

  try {
    // Get site info and theme
    const options = await c.env.DB.prepare(`
      SELECT key, value FROM options 
      WHERE key IN ('site_name', 'site_description', 'bio_avatar', 'bio_background', 
                    'bio_background_color', 'bio_text_color', 'bio_button_style',
                    'theme_primary_color', 'social_twitter', 'social_instagram', 'social_linkedin')
    `).all<{ key: string; value: string }>();

    const config: Record<string, string> = {};
    for (const opt of options.results || []) {
      config[opt.key] = JSON.parse(opt.value);
    }

    // Get links
    const links = await c.env.DB.prepare(`
      SELECT id, title, url, icon, thumbnail, link_type
      FROM bio_links 
      WHERE site_id = ? AND enabled = 1
      ORDER BY sort_order ASC
    `).bind(siteId).all<{ id: string; title: string; url: string; icon?: string; thumbnail?: string; link_type: string }>();

    // Generate HTML
    const bgColor = config.bio_background_color || '#0f0f0f';
    const textColor = config.bio_text_color || '#ffffff';
    const primaryColor = config.theme_primary_color || '#3b82f6';
    const buttonStyle = config.bio_button_style || 'rounded';

    const buttonClasses = {
      rounded: 'border-radius: 12px;',
      pill: 'border-radius: 9999px;',
      square: 'border-radius: 0;',
    };

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.site_name || 'Links'}</title>
  <meta name="description" content="${config.site_description || ''}">
  <meta property="og:title" content="${config.site_name || 'Links'}">
  <meta property="og:description" content="${config.site_description || ''}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background: ${bgColor};
      ${config.bio_background ? `background-image: url('${config.bio_background}'); background-size: cover; background-position: center;` : ''}
      color: ${textColor};
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    .container { max-width: 420px; width: 100%; }
    .profile {
      text-align: center;
      margin-bottom: 32px;
    }
    .avatar {
      width: 96px;
      height: 96px;
      border-radius: 50%;
      object-fit: cover;
      margin-bottom: 16px;
      border: 3px solid ${primaryColor};
    }
    .name {
      font-size: 24px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .bio {
      font-size: 14px;
      opacity: 0.8;
      max-width: 280px;
      margin: 0 auto;
    }
    .links {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .link {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      background: rgba(255,255,255,0.1);
      ${buttonClasses[buttonStyle as keyof typeof buttonClasses] || buttonClasses.rounded}
      text-decoration: none;
      color: ${textColor};
      transition: all 0.2s;
      border: 1px solid rgba(255,255,255,0.1);
    }
    .link:hover {
      background: rgba(255,255,255,0.15);
      transform: translateY(-2px);
    }
    .link-icon {
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .link-title {
      flex: 1;
      font-weight: 500;
      text-align: center;
    }
    .social-links {
      display: flex;
      justify-content: center;
      gap: 16px;
      margin-top: 32px;
    }
    .social-link {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255,255,255,0.1);
      border-radius: 50%;
      color: ${textColor};
      text-decoration: none;
      transition: all 0.2s;
    }
    .social-link:hover {
      background: ${primaryColor};
    }
    .footer {
      margin-top: 40px;
      text-align: center;
      font-size: 12px;
      opacity: 0.5;
    }
    .footer a { color: inherit; }
  </style>
</head>
<body>
  <div class="container">
    <div class="profile">
      ${config.bio_avatar ? `<img src="${config.bio_avatar}" alt="" class="avatar">` : ''}
      <h1 class="name">${config.site_name || 'Links'}</h1>
      ${config.site_description ? `<p class="bio">${config.site_description}</p>` : ''}
    </div>
    
    <div class="links">
      ${(links.results || []).map(link => `
        <a href="${link.url}" class="link" target="_blank" rel="noopener" 
           onclick="fetch('/api/bio/${siteId}/click/${link.id}', {method:'POST'})">
          ${link.icon ? `<span class="link-icon">${link.icon}</span>` : ''}
          <span class="link-title">${link.title}</span>
        </a>
      `).join('')}
    </div>
    
    <div class="social-links">
      ${config.social_twitter ? `<a href="https://twitter.com/${config.social_twitter}" class="social-link" target="_blank">𝕏</a>` : ''}
      ${config.social_instagram ? `<a href="https://instagram.com/${config.social_instagram}" class="social-link" target="_blank">📷</a>` : ''}
      ${config.social_linkedin ? `<a href="https://linkedin.com/in/${config.social_linkedin}" class="social-link" target="_blank">in</a>` : ''}
    </div>
    
    <div class="footer">
      <p>Powered by <a href="https://ziro.app" target="_blank">ZIRO</a></p>
    </div>
  </div>
</body>
</html>`;

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
    });
  } catch (error) {
    console.error('Bio page error:', error);
    return c.text('Error loading page', 500);
  }
});

// ============================================================
// Protected Management Endpoints
// ============================================================

bioLinks.use('/admin/*', requireAuth());

/**
 * GET /api/bio/admin/links
 * List all bio links for management
 */
bioLinks.get('/admin/links', async (c) => {
  const siteId = c.req.query('siteId') || '';

  try {
    // Create table if not exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS bio_links (
        id TEXT PRIMARY KEY,
        site_id TEXT NOT NULL,
        title TEXT NOT NULL,
        url TEXT NOT NULL,
        icon TEXT,
        thumbnail TEXT,
        link_type TEXT DEFAULT 'link',
        post_id TEXT,
        clicks INTEGER DEFAULT 0,
        enabled INTEGER NOT NULL DEFAULT 1,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    const links = await c.env.DB.prepare(`
      SELECT * FROM bio_links WHERE site_id = ? ORDER BY sort_order ASC
    `).bind(siteId).all();

    return c.json({
      success: true,
      data: links.results || [],
    });
  } catch (error) {
    console.error('Bio links list error:', error);
    return c.json({ success: false, error: 'Failed to fetch links' }, 500);
  }
});

/**
 * POST /api/bio/admin/links
 * Create a new bio link
 */
bioLinks.post('/admin/links', async (c) => {
  const body = await c.req.json<{
    siteId: string;
    title: string;
    url: string;
    icon?: string;
    thumbnail?: string;
    linkType?: string;
    postId?: string;
  }>();

  const id = `bio_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Get max sort order
    const maxOrder = await c.env.DB.prepare(`
      SELECT MAX(sort_order) as max FROM bio_links WHERE site_id = ?
    `).bind(body.siteId).first<{ max: number | null }>();

    await c.env.DB.prepare(`
      INSERT INTO bio_links (id, site_id, title, url, icon, thumbnail, link_type, post_id, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      id,
      body.siteId,
      body.title,
      body.url,
      body.icon || null,
      body.thumbnail || null,
      body.linkType || 'link',
      body.postId || null,
      (maxOrder?.max || 0) + 1
    ).run();

    return c.json({
      success: true,
      data: { id, ...body },
    });
  } catch (error) {
    console.error('Bio link create error:', error);
    return c.json({ success: false, error: 'Failed to create link' }, 500);
  }
});

/**
 * PUT /api/bio/admin/links/:id
 * Update a bio link
 */
bioLinks.put('/admin/links/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{
    title?: string;
    url?: string;
    icon?: string;
    thumbnail?: string;
    linkType?: string;
    enabled?: boolean;
  }>();

  try {
    const updates: string[] = [];
    const params: (string | number)[] = [];

    if (body.title !== undefined) {
      updates.push('title = ?');
      params.push(body.title);
    }
    if (body.url !== undefined) {
      updates.push('url = ?');
      params.push(body.url);
    }
    if (body.icon !== undefined) {
      updates.push('icon = ?');
      params.push(body.icon);
    }
    if (body.thumbnail !== undefined) {
      updates.push('thumbnail = ?');
      params.push(body.thumbnail);
    }
    if (body.linkType !== undefined) {
      updates.push('link_type = ?');
      params.push(body.linkType);
    }
    if (body.enabled !== undefined) {
      updates.push('enabled = ?');
      params.push(body.enabled ? 1 : 0);
    }

    updates.push("updated_at = datetime('now')");
    params.push(id);

    await c.env.DB.prepare(`
      UPDATE bio_links SET ${updates.join(', ')} WHERE id = ?
    `).bind(...params).run();

    return c.json({ success: true });
  } catch (error) {
    console.error('Bio link update error:', error);
    return c.json({ success: false, error: 'Failed to update link' }, 500);
  }
});

/**
 * POST /api/bio/admin/links/reorder
 * Reorder bio links
 */
bioLinks.post('/admin/links/reorder', async (c) => {
  const { links } = await c.req.json<{ links: { id: string; order: number }[] }>();

  try {
    for (const link of links) {
      await c.env.DB.prepare(`
        UPDATE bio_links SET sort_order = ?, updated_at = datetime('now') WHERE id = ?
      `).bind(link.order, link.id).run();
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Bio links reorder error:', error);
    return c.json({ success: false, error: 'Failed to reorder links' }, 500);
  }
});

/**
 * DELETE /api/bio/admin/links/:id
 * Delete a bio link
 */
bioLinks.delete('/admin/links/:id', async (c) => {
  const id = c.req.param('id');

  try {
    await c.env.DB.prepare('DELETE FROM bio_links WHERE id = ?').bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to delete link' }, 500);
  }
});

/**
 * GET /api/bio/admin/analytics
 * Get bio link analytics
 */
bioLinks.get('/admin/analytics', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';

  const days = period === '30d' ? 30 : period === '24h' ? 1 : 7;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  try {
    // Total clicks
    const totalClicks = await c.env.DB.prepare(`
      SELECT SUM(clicks) as total FROM bio_links WHERE site_id = ?
    `).bind(siteId).first<{ total: number }>();

    // Clicks by link
    const byLink = await c.env.DB.prepare(`
      SELECT id, title, url, clicks FROM bio_links WHERE site_id = ? ORDER BY clicks DESC
    `).bind(siteId).all();

    // Clicks over time
    const clicksOverTime = await c.env.DB.prepare(`
      SELECT date(created_at) as date, COUNT(*) as clicks
      FROM bio_link_clicks
      WHERE link_id IN (SELECT id FROM bio_links WHERE site_id = ?)
        AND created_at >= ?
      GROUP BY date(created_at)
      ORDER BY date
    `).bind(siteId, startDate).all();

    // By country
    const byCountry = await c.env.DB.prepare(`
      SELECT country, COUNT(*) as clicks
      FROM bio_link_clicks
      WHERE link_id IN (SELECT id FROM bio_links WHERE site_id = ?)
        AND created_at >= ?
        AND country IS NOT NULL
      GROUP BY country
      ORDER BY clicks DESC
      LIMIT 10
    `).bind(siteId, startDate).all();

    // By device
    const byDevice = await c.env.DB.prepare(`
      SELECT device_type, COUNT(*) as clicks
      FROM bio_link_clicks
      WHERE link_id IN (SELECT id FROM bio_links WHERE site_id = ?)
        AND created_at >= ?
      GROUP BY device_type
    `).bind(siteId, startDate).all();

    return c.json({
      success: true,
      data: {
        totalClicks: totalClicks?.total || 0,
        byLink: byLink.results || [],
        clicksOverTime: clicksOverTime.results || [],
        byCountry: byCountry.results || [],
        byDevice: byDevice.results || [],
      },
    });
  } catch (error) {
    console.error('Bio analytics error:', error);
    return c.json({ success: false, error: 'Failed to fetch analytics' }, 500);
  }
});

/**
 * POST /api/bio/admin/auto-links
 * Auto-generate links from latest posts
 */
bioLinks.post('/admin/auto-links', async (c) => {
  const { siteId, count = 3 } = await c.req.json<{ siteId: string; count?: number }>();

  try {
    // Get latest posts
    const posts = await c.env.DB.prepare(`
      SELECT id, title, slug, featured_image
      FROM posts 
      WHERE type = 'post' AND status = 'published'
      ORDER BY published_at DESC
      LIMIT ?
    `).bind(count).all<{ id: string; title: string; slug: string; featured_image?: string }>();

    // Get site URL
    const siteUrl = await c.env.DB.prepare(`
      SELECT value FROM options WHERE key = 'site_url'
    `).first<{ value: string }>();

    const baseUrl = siteUrl?.value ? JSON.parse(siteUrl.value) : '';

    // Create links for posts
    const created = [];
    for (const post of posts.results || []) {
      const id = `bio_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;
      
      // Check if link already exists for this post
      const existing = await c.env.DB.prepare(`
        SELECT id FROM bio_links WHERE site_id = ? AND post_id = ?
      `).bind(siteId, post.id).first();

      if (!existing) {
        await c.env.DB.prepare(`
          INSERT INTO bio_links (id, site_id, title, url, thumbnail, link_type, post_id, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, 'post', ?, 0, datetime('now'), datetime('now'))
        `).bind(
          id,
          siteId,
          `📝 ${post.title}`,
          `${baseUrl}/blog/${post.slug}`,
          post.featured_image || null,
          post.id
        ).run();
        created.push({ id, title: post.title });
      }
    }

    return c.json({
      success: true,
      data: { created },
    });
  } catch (error) {
    console.error('Auto links error:', error);
    return c.json({ success: false, error: 'Failed to create auto links' }, 500);
  }
});

export { bioLinks as bioLinksRoutes };
