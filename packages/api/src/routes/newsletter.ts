/**
 * Newsletter API Routes
 * Email marketing and subscriber management
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const newsletter = new Hono<{ Bindings: Env }>();

// ============================================================
// Public Subscription Endpoints
// ============================================================

/**
 * POST /api/newsletter/subscribe
 * Subscribe a new email to the newsletter
 */
newsletter.post('/subscribe', async (c) => {
  const body = await c.req.json<{
    organization_id: string;
    email: string;
    name?: string;
    source?: string;
    tags?: string[];
  }>();

  const { organization_id, email, name, source, tags } = body;

  if (!email || !organization_id) {
    return c.json({ success: false, error: 'Email and organization_id are required' }, 400);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return c.json({ success: false, error: 'Invalid email format' }, 400);
  }

  // Get geo data from Cloudflare
  const cf = c.req.raw.cf as { country?: string } | undefined;
  const country = cf?.country || null;
  const ipAddress = c.req.header('CF-Connecting-IP') || null;

  try {
    const id = generateId('sub');

    // Check if already subscribed
    // Use organization_id from body directly (tenantId may be null in public routes)
    const orgId = organization_id || c.get('tenantId');
    if (!orgId) {
      return c.json({ success: false, error: 'Organization ID required' }, 400);
    }

    const existing = await c.env.DB.prepare(`
      SELECT id, status FROM newsletter_subscribers WHERE organization_id = ? AND email = ?
    `).bind(orgId, email.toLowerCase()).first<{ id: string; status: string }>();

    if (existing) {
      if (existing.status === 'confirmed') {
        return c.json({ success: true, message: 'Already subscribed', alreadySubscribed: true });
      }
      // Resubscribe if unsubscribed
      if (existing.status === 'unsubscribed') {
        await c.env.DB.prepare(`
          UPDATE newsletter_subscribers 
          SET status = 'pending', unsubscribed_at = NULL, updated_at = datetime('now')
          WHERE id = ?
        `).bind(existing.id).run();
        return c.json({ success: true, message: 'Re-subscribed successfully' });
      }
    }

    // Create subscriber table if not exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        email TEXT NOT NULL,
        name TEXT,
        status TEXT NOT NULL DEFAULT 'pending',
        source TEXT,
        source_url TEXT,
        tags TEXT DEFAULT '[]',
        custom_fields TEXT DEFAULT '{}',
        confirmed_at TEXT,
        unsubscribed_at TEXT,
        ip_address TEXT,
        country TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE(organization_id, email)
      )
    `).run();

    await c.env.DB.prepare(`
      INSERT INTO newsletter_subscribers 
      (id, organization_id, email, name, status, source, source_url, tags, ip_address, country, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      id,
      organization_id,
      email.toLowerCase(),
      name || null,
      source || 'website',
      c.req.header('Referer') || null,
      JSON.stringify(tags || []),
      ipAddress,
      country
    ).run();

    // TODO: Send confirmation email via Cloudflare Email Workers or external service
    // For now, auto-confirm (in production, require double opt-in)
    await c.env.DB.prepare(`
      UPDATE newsletter_subscribers SET status = 'confirmed', confirmed_at = datetime('now') WHERE id = ?
    `).bind(id).run();

    return c.json({
      success: true,
      message: 'Subscribed successfully!',
      subscriberId: id,
    });
  } catch (error) {
    console.error('Newsletter subscribe error:', error);
    return c.json({ success: false, error: 'Failed to subscribe' }, 500);
  }
});

/**
 * POST /api/newsletter/unsubscribe
 * Unsubscribe from newsletter
 */
newsletter.post('/unsubscribe', async (c) => {
  const body = await c.req.json<{ email: string; siteId: string }>();
  const { email, siteId } = body;

  if (!email || !siteId) {
    return c.json({ success: false, error: 'Email and siteId are required' }, 400);
  }

  try {
    await c.env.DB.prepare(`
      UPDATE newsletter_subscribers 
      SET status = 'unsubscribed', unsubscribed_at = datetime('now'), updated_at = datetime('now')
      WHERE organization_id = ? AND email = ?
    `).bind(siteId, email.toLowerCase()).run();

    return c.json({ success: true, message: 'Unsubscribed successfully' });
  } catch (error) {
    console.error('Newsletter unsubscribe error:', error);
    return c.json({ success: false, error: 'Failed to unsubscribe' }, 500);
  }
});

// ============================================================
// Protected Management Endpoints
// ============================================================

newsletter.use('/admin/*', requireAuth());

/**
 * GET /api/newsletter/admin/subscribers
 * List all subscribers with filtering
 */
newsletter.get('/admin/subscribers', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const status = c.req.query('status');
  const search = c.req.query('search');
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '50');
  const offset = (page - 1) * limit;

  try {
    let query = 'SELECT * FROM newsletter_subscribers WHERE organization_id = ?';
    const params: (string | number)[] = [siteId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (email LIKE ? OR name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const countResult = await c.env.DB.prepare(countQuery).bind(...params).first<{ total: number }>();

    // Get paginated results
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const results = await c.env.DB.prepare(query).bind(...params).all();

    return c.json({
      success: true,
      data: {
        subscribers: results.results || [],
        pagination: {
          page,
          limit,
          total: countResult?.total || 0,
          totalPages: Math.ceil((countResult?.total || 0) / limit),
        },
      },
    });
  } catch (error) {
    console.error('Newsletter list error:', error);
    return c.json({ success: false, error: 'Failed to fetch subscribers' }, 500);
  }
});

/**
 * GET /api/newsletter/admin/stats
 * Get newsletter statistics
 */
newsletter.get('/admin/stats', async (c) => {
  const siteId = c.req.query('siteId') || '';

  try {
    const total = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers WHERE organization_id = ?
    `).bind(siteId).first<{ count: number }>();

    const confirmed = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers WHERE organization_id = ? AND status = 'confirmed'
    `).bind(siteId).first<{ count: number }>();

    const pending = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers WHERE organization_id = ? AND status = 'pending'
    `).bind(siteId).first<{ count: number }>();

    const unsubscribed = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers WHERE organization_id = ? AND status = 'unsubscribed'
    `).bind(siteId).first<{ count: number }>();

    // New subscribers this month
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    const newThisMonth = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers 
      WHERE organization_id = ? AND created_at >= ?
    `).bind(siteId, thisMonth.toISOString()).first<{ count: number }>();

    // Growth rate (compare to last month)
    const lastMonth = new Date(thisMonth);
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const lastMonthSubs = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM newsletter_subscribers 
      WHERE organization_id = ? AND created_at >= ? AND created_at < ?
    `).bind(siteId, lastMonth.toISOString(), thisMonth.toISOString()).first<{ count: number }>();

    const growthRate = lastMonthSubs?.count
      ? (((newThisMonth?.count || 0) - lastMonthSubs.count) / lastMonthSubs.count * 100).toFixed(1)
      : '0';

    // Top sources
    const sources = await c.env.DB.prepare(`
      SELECT source, COUNT(*) as count 
      FROM newsletter_subscribers 
      WHERE organization_id = ? AND source IS NOT NULL
      GROUP BY source
      ORDER BY count DESC
      LIMIT 5
    `).bind(siteId).all();

    return c.json({
      success: true,
      data: {
        total: total?.count || 0,
        confirmed: confirmed?.count || 0,
        pending: pending?.count || 0,
        unsubscribed: unsubscribed?.count || 0,
        newThisMonth: newThisMonth?.count || 0,
        growthRate: parseFloat(growthRate),
        sources: sources.results || [],
      },
    });
  } catch (error) {
    console.error('Newsletter stats error:', error);
    return c.json({ success: false, error: 'Failed to fetch stats' }, 500);
  }
});

/**
 * POST /api/newsletter/admin/import
 * Import subscribers from CSV
 */
newsletter.post('/admin/import', async (c) => {
  const body = await c.req.json<{
    siteId: string;
    subscribers: Array<{ email: string; name?: string; tags?: string[] }>;
  }>();

  const { siteId, subscribers } = body;

  if (!siteId || !subscribers?.length) {
    return c.json({ success: false, error: 'siteId and subscribers are required' }, 400);
  }

  let imported = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const sub of subscribers) {
    if (!sub.email) {
      skipped++;
      continue;
    }

    try {
      const id = generateId('sub');
      await c.env.DB.prepare(`
        INSERT OR IGNORE INTO newsletter_subscribers 
        (id, organization_id, email, name, status, source, tags, created_at, updated_at)
        VALUES (?, ?, ?, ?, 'confirmed', 'import', ?, datetime('now'), datetime('now'))
      `).bind(
        id,
        siteId,
        sub.email.toLowerCase(),
        sub.name || null,
        JSON.stringify(sub.tags || [])
      ).run();
      imported++;
    } catch (error) {
      skipped++;
      errors.push(`Failed to import ${sub.email}`);
    }
  }

  return c.json({
    success: true,
    data: {
      imported,
      skipped,
      errors: errors.slice(0, 10), // Limit error messages
    },
  });
});

/**
 * DELETE /api/newsletter/admin/subscribers/:id
 * Delete a subscriber
 */
newsletter.delete('/admin/subscribers/:id', async (c) => {
  const id = c.req.param('id');

  try {
    await c.env.DB.prepare('DELETE FROM newsletter_subscribers WHERE id = ?').bind(id).run();
    return c.json({ success: true, message: 'Subscriber deleted' });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to delete subscriber' }, 500);
  }
});

/**
 * POST /api/newsletter/admin/subscribers/:id/tags
 * Update subscriber tags
 */
newsletter.post('/admin/subscribers/:id/tags', async (c) => {
  const id = c.req.param('id');
  const { tags } = await c.req.json<{ tags: string[] }>();

  try {
    await c.env.DB.prepare(`
      UPDATE newsletter_subscribers SET tags = ?, updated_at = datetime('now') WHERE id = ?
    `).bind(JSON.stringify(tags || []), id).run();

    return c.json({ success: true, message: 'Tags updated' });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to update tags' }, 500);
  }
});

// ============================================================
// Campaigns Management
// ============================================================

/**
 * GET /api/newsletter/admin/campaigns
 * List all campaigns
 */
newsletter.get('/admin/campaigns', async (c) => {
  const siteId = c.req.query('siteId') || '';

  try {
    const campaigns = await c.env.DB.prepare(`
      SELECT * FROM newsletter_campaigns WHERE organization_id = ? ORDER BY created_at DESC
    `).bind(siteId).all();

    return c.json({
      success: true,
      data: campaigns.results || [],
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch campaigns' }, 500);
  }
});

/**
 * POST /api/newsletter/admin/campaigns
 * Create a new campaign
 */
newsletter.post('/admin/campaigns', async (c) => {
  const body = await c.req.json<{
    siteId: string;
    name: string;
    subject: string;
    previewText?: string;
    content: string;
    fromName?: string;
    fromEmail?: string;
    replyTo?: string;
  }>();

  const id = generateId('camp');

  try {
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS newsletter_campaigns (
        id TEXT PRIMARY KEY,
        organization_id TEXT NOT NULL,
        name TEXT NOT NULL,
        subject TEXT NOT NULL,
        preview_text TEXT,
        content TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft',
        from_name TEXT,
        from_email TEXT,
        reply_to TEXT,
        segment_rules TEXT DEFAULT '{}',
        scheduled_at TEXT,
        sent_at TEXT,
        stats TEXT DEFAULT '{}',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    await c.env.DB.prepare(`
      INSERT INTO newsletter_campaigns 
      (id, organization_id, name, subject, preview_text, content, from_name, from_email, reply_to, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(
      id,
      body.siteId,
      body.name,
      body.subject,
      body.previewText || null,
      body.content,
      body.fromName || null,
      body.fromEmail || null,
      body.replyTo || null
    ).run();

    return c.json({
      success: true,
      data: { id, ...body },
    });
  } catch (error) {
    console.error('Campaign create error:', error);
    return c.json({ success: false, error: 'Failed to create campaign' }, 500);
  }
});

/**
 * GET /api/newsletter/embed.js
 * Embeddable subscription form script
 */
newsletter.get('/embed.js', async (c) => {
  const siteId = c.req.query('site') || '';
  const apiUrl = c.req.url.replace('/embed.js', '');

  const script = `
(function() {
  'use strict';
  
  const ZIRO_NEWSLETTER = {
    siteId: '${siteId}',
    apiUrl: '${apiUrl}',
    
    init: function() {
      const forms = document.querySelectorAll('[data-ziro-newsletter]');
      forms.forEach(form => this.setupForm(form));
    },
    
    setupForm: function(form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const emailInput = form.querySelector('input[type="email"]');
        const nameInput = form.querySelector('input[name="name"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const messageEl = form.querySelector('[data-message]') || this.createMessageEl(form);
        
        if (!emailInput?.value) return;
        
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';
        
        try {
          const response = await fetch(this.apiUrl + '/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              siteId: this.siteId,
              email: emailInput.value,
              name: nameInput?.value,
              source: 'embed'
            })
          });
          
          const data = await response.json();
          
          if (data.success) {
            messageEl.textContent = data.alreadySubscribed 
              ? 'You are already subscribed!' 
              : 'Thanks for subscribing!';
            messageEl.style.color = '#10b981';
            emailInput.value = '';
            if (nameInput) nameInput.value = '';
          } else {
            messageEl.textContent = data.error || 'Something went wrong';
            messageEl.style.color = '#ef4444';
          }
        } catch (error) {
          messageEl.textContent = 'Network error. Please try again.';
          messageEl.style.color = '#ef4444';
        }
        
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      });
    },
    
    createMessageEl: function(form) {
      const el = document.createElement('p');
      el.setAttribute('data-message', '');
      el.style.marginTop = '8px';
      el.style.fontSize = '14px';
      form.appendChild(el);
      return el;
    }
  };
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ZIRO_NEWSLETTER.init());
  } else {
    ZIRO_NEWSLETTER.init();
  }
})();
`;

  return new Response(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

// Helper
function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;
}

export { newsletter as newsletterRoutes };
