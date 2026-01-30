/**
 * Analytics API Routes - Enterprise Grade
 * Tracks pageviews, events, conversions, social metrics
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';

const analytics = new Hono<{ Bindings: Env }>();

// ============================================================
// Public Tracking Endpoints (no auth required)
// ============================================================

/**
 * POST /api/analytics/track
 * Track a pageview or event (called from client-side script)
 */
analytics.post('/track', async (c) => {
  const body = await c.req.json<{
    type: 'pageview' | 'event';
    siteId: string;
    path?: string;
    referrer?: string;
    eventName?: string;
    eventCategory?: string;
    eventValue?: string;
    metadata?: Record<string, unknown>;
  }>();

  const { type, siteId } = body;
  
  // Get geo data from Cloudflare
  const cf = c.req.raw.cf as {
    country?: string;
    city?: string;
  } | undefined;
  
  const country = cf?.country || null;
  const city = cf?.city || null;
  
  // Get device info from User-Agent
  const ua = c.req.header('User-Agent') || '';
  const deviceType = getDeviceType(ua);
  const browser = getBrowser(ua);
  const os = getOS(ua);
  
  // Get or create session/visitor IDs from cookies
  const sessionId = c.req.header('X-Session-ID') || generateId('sess');
  const visitorId = c.req.header('X-Visitor-ID') || generateId('vis');

  try {
    if (type === 'pageview') {
      const id = generateId('pv');
      await c.env.DB.prepare(`
        INSERT INTO analytics_pageviews 
        (id, site_id, path, referrer, country, city, device_type, browser, os, session_id, visitor_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(
        id,
        siteId,
        body.path || '/',
        body.referrer || null,
        country,
        city,
        deviceType,
        browser,
        os,
        sessionId,
        visitorId
      ).run();
      
      // Check for conversion goals
      await checkPageviewGoals(c.env.DB, siteId, body.path || '/', sessionId, visitorId);
      
    } else if (type === 'event') {
      const id = generateId('ev');
      await c.env.DB.prepare(`
        INSERT INTO analytics_events 
        (id, site_id, event_name, event_category, event_value, path, session_id, visitor_id, metadata, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(
        id,
        siteId,
        body.eventName || 'unknown',
        body.eventCategory || null,
        body.eventValue || null,
        body.path || null,
        sessionId,
        visitorId,
        JSON.stringify(body.metadata || {})
      ).run();
      
      // Check for event conversion goals
      await checkEventGoals(c.env.DB, siteId, body.eventName || '', sessionId, visitorId);
    }

    return c.json({ 
      success: true,
      sessionId,
      visitorId 
    });
  } catch (error) {
    console.error('Analytics tracking error:', error);
    return c.json({ success: false, error: 'Tracking failed' }, 500);
  }
});

/**
 * GET /api/analytics/script.js
 * Returns the client-side tracking script
 */
analytics.get('/script.js', async (c) => {
  const siteId = c.req.query('site') || '';
  const apiUrl = c.req.url.replace('/script.js', '');
  
  const script = `
(function() {
  'use strict';
  
  const ZIRO_ANALYTICS = {
    siteId: '${siteId}',
    apiUrl: '${apiUrl}',
    sessionId: null,
    visitorId: null,
    
    init: function() {
      this.sessionId = this.getCookie('za_session') || this.generateId('sess');
      this.visitorId = this.getCookie('za_visitor') || this.generateId('vis');
      
      this.setCookie('za_session', this.sessionId, 30); // 30 min session
      this.setCookie('za_visitor', this.visitorId, 365 * 24 * 60); // 1 year
      
      this.trackPageview();
      this.setupEventListeners();
    },
    
    generateId: function(prefix) {
      return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    },
    
    getCookie: function(name) {
      const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
      return match ? match[2] : null;
    },
    
    setCookie: function(name, value, minutes) {
      const d = new Date();
      d.setTime(d.getTime() + (minutes * 60 * 1000));
      document.cookie = name + '=' + value + ';path=/;expires=' + d.toUTCString() + ';SameSite=Lax';
    },
    
    send: function(data) {
      const payload = Object.assign({
        siteId: this.siteId,
        path: window.location.pathname,
        referrer: document.referrer
      }, data);
      
      if (navigator.sendBeacon) {
        navigator.sendBeacon(this.apiUrl + '/track', JSON.stringify(payload));
      } else {
        fetch(this.apiUrl + '/track', {
          method: 'POST',
          body: JSON.stringify(payload),
          headers: {
            'Content-Type': 'application/json',
            'X-Session-ID': this.sessionId,
            'X-Visitor-ID': this.visitorId
          },
          keepalive: true
        });
      }
    },
    
    trackPageview: function() {
      this.send({ type: 'pageview' });
    },
    
    trackEvent: function(name, category, value, metadata) {
      this.send({
        type: 'event',
        eventName: name,
        eventCategory: category,
        eventValue: value,
        metadata: metadata
      });
    },
    
    setupEventListeners: function() {
      // Track outbound link clicks
      document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.hostname !== window.location.hostname) {
          ZIRO_ANALYTICS.trackEvent('outbound_click', 'links', link.href);
        }
      });
      
      // Track scroll depth
      let maxScroll = 0;
      const scrollMilestones = [25, 50, 75, 100];
      window.addEventListener('scroll', function() {
        const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
        scrollMilestones.forEach(function(milestone) {
          if (scrollPercent >= milestone && maxScroll < milestone) {
            maxScroll = milestone;
            ZIRO_ANALYTICS.trackEvent('scroll_depth', 'engagement', milestone.toString());
          }
        });
      });
      
      // Track time on page
      let timeOnPage = 0;
      const timeInterval = setInterval(function() {
        timeOnPage += 10;
        if (timeOnPage === 30 || timeOnPage === 60 || timeOnPage === 180 || timeOnPage === 300) {
          ZIRO_ANALYTICS.trackEvent('time_on_page', 'engagement', timeOnPage.toString());
        }
      }, 10000);
      
      // Track page visibility
      document.addEventListener('visibilitychange', function() {
        if (document.visibilityState === 'hidden') {
          ZIRO_ANALYTICS.trackEvent('page_exit', 'engagement', timeOnPage.toString());
          clearInterval(timeInterval);
        }
      });
    }
  };
  
  // Auto-init when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() { ZIRO_ANALYTICS.init(); });
  } else {
    ZIRO_ANALYTICS.init();
  }
  
  // Expose for manual tracking
  window.ziroAnalytics = {
    track: function(name, category, value, metadata) {
      ZIRO_ANALYTICS.trackEvent(name, category, value, metadata);
    }
  };
})();
`;

  return new Response(script, {
    headers: {
      'Content-Type': 'application/javascript',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

// ============================================================
// Protected Dashboard Endpoints
// ============================================================

analytics.use('/dashboard/*', requireAuth());

/**
 * GET /api/analytics/dashboard/overview
 * Get dashboard overview stats
 */
analytics.get('/dashboard/overview', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  
  const dateRange = getDateRange(period);
  
  try {
    // Pageviews
    const pageviews = await c.env.DB.prepare(`
      SELECT COUNT(*) as total FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
    `).bind(siteId, dateRange.start).first<{ total: number }>();
    
    // Unique visitors
    const visitors = await c.env.DB.prepare(`
      SELECT COUNT(DISTINCT visitor_id) as total FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
    `).bind(siteId, dateRange.start).first<{ total: number }>();
    
    // Sessions
    const sessions = await c.env.DB.prepare(`
      SELECT COUNT(DISTINCT session_id) as total FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
    `).bind(siteId, dateRange.start).first<{ total: number }>();
    
    // Bounce rate (sessions with only 1 pageview)
    const bounces = await c.env.DB.prepare(`
      SELECT COUNT(*) as total FROM (
        SELECT session_id, COUNT(*) as pages 
        FROM analytics_pageviews 
        WHERE site_id = ? AND created_at >= ?
        GROUP BY session_id 
        HAVING pages = 1
      )
    `).bind(siteId, dateRange.start).first<{ total: number }>();
    
    // Conversions
    const conversions = await c.env.DB.prepare(`
      SELECT COUNT(*) as total, SUM(goal_value) as value FROM analytics_conversions 
      WHERE site_id = ? AND created_at >= ?
    `).bind(siteId, dateRange.start).first<{ total: number; value: number }>();
    
    // Previous period comparison
    const prevPageviews = await c.env.DB.prepare(`
      SELECT COUNT(*) as total FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ? AND created_at < ?
    `).bind(siteId, dateRange.previousStart, dateRange.start).first<{ total: number }>();
    
    const totalPageviews = pageviews?.total || 0;
    const prevTotal = prevPageviews?.total || 1;
    const pageviewsChange = ((totalPageviews - prevTotal) / prevTotal * 100).toFixed(1);
    
    return c.json({
      success: true,
      data: {
        pageviews: {
          total: totalPageviews,
          change: parseFloat(pageviewsChange),
        },
        visitors: {
          total: visitors?.total || 0,
        },
        sessions: {
          total: sessions?.total || 0,
        },
        bounceRate: {
          rate: sessions?.total ? ((bounces?.total || 0) / sessions.total * 100).toFixed(1) : '0',
        },
        conversions: {
          total: conversions?.total || 0,
          value: conversions?.value || 0,
        },
        period,
      },
    });
  } catch (error) {
    console.error('Analytics overview error:', error);
    return c.json({ success: false, error: 'Failed to fetch analytics' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/chart
 * Get chart data for pageviews/visitors over time
 */
analytics.get('/dashboard/chart', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  // metric param reserved for future use (pageviews, visitors, sessions)
  
  const dateRange = getDateRange(period);
  const groupBy = period === '24h' ? 'hour' : 'day';
  
  try {
    let query = '';
    if (groupBy === 'hour') {
      query = `
        SELECT strftime('%Y-%m-%d %H:00', created_at) as date,
               COUNT(*) as pageviews,
               COUNT(DISTINCT visitor_id) as visitors,
               COUNT(DISTINCT session_id) as sessions
        FROM analytics_pageviews 
        WHERE site_id = ? AND created_at >= ?
        GROUP BY strftime('%Y-%m-%d %H', created_at)
        ORDER BY date
      `;
    } else {
      query = `
        SELECT date(created_at) as date,
               COUNT(*) as pageviews,
               COUNT(DISTINCT visitor_id) as visitors,
               COUNT(DISTINCT session_id) as sessions
        FROM analytics_pageviews 
        WHERE site_id = ? AND created_at >= ?
        GROUP BY date(created_at)
        ORDER BY date
      `;
    }
    
    const results = await c.env.DB.prepare(query)
      .bind(siteId, dateRange.start)
      .all<{ date: string; pageviews: number; visitors: number; sessions: number }>();
    
    return c.json({
      success: true,
      data: results.results || [],
    });
  } catch (error) {
    console.error('Analytics chart error:', error);
    return c.json({ success: false, error: 'Failed to fetch chart data' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/top-pages
 * Get top pages by pageviews
 */
analytics.get('/dashboard/top-pages', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  const limit = parseInt(c.req.query('limit') || '10');
  
  const dateRange = getDateRange(period);
  
  try {
    const results = await c.env.DB.prepare(`
      SELECT path, 
             COUNT(*) as pageviews,
             COUNT(DISTINCT visitor_id) as visitors,
             AVG(CASE WHEN (SELECT COUNT(*) FROM analytics_pageviews p2 WHERE p2.session_id = analytics_pageviews.session_id) = 1 THEN 1 ELSE 0 END) * 100 as bounce_rate
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY path
      ORDER BY pageviews DESC
      LIMIT ?
    `).bind(siteId, dateRange.start, limit).all();
    
    return c.json({
      success: true,
      data: results.results || [],
    });
  } catch (error) {
    console.error('Analytics top pages error:', error);
    return c.json({ success: false, error: 'Failed to fetch top pages' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/sources
 * Get traffic sources
 */
analytics.get('/dashboard/sources', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  
  const dateRange = getDateRange(period);
  
  try {
    const results = await c.env.DB.prepare(`
      SELECT 
        CASE 
          WHEN referrer IS NULL OR referrer = '' THEN 'Direct'
          WHEN referrer LIKE '%google.%' THEN 'Google'
          WHEN referrer LIKE '%bing.%' THEN 'Bing'
          WHEN referrer LIKE '%facebook.%' OR referrer LIKE '%fb.%' THEN 'Facebook'
          WHEN referrer LIKE '%twitter.%' OR referrer LIKE '%t.co%' THEN 'Twitter/X'
          WHEN referrer LIKE '%linkedin.%' THEN 'LinkedIn'
          WHEN referrer LIKE '%instagram.%' THEN 'Instagram'
          WHEN referrer LIKE '%youtube.%' THEN 'YouTube'
          WHEN referrer LIKE '%tiktok.%' THEN 'TikTok'
          ELSE 'Other'
        END as source,
        COUNT(*) as pageviews,
        COUNT(DISTINCT visitor_id) as visitors
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY source
      ORDER BY pageviews DESC
    `).bind(siteId, dateRange.start).all();
    
    return c.json({
      success: true,
      data: results.results || [],
    });
  } catch (error) {
    console.error('Analytics sources error:', error);
    return c.json({ success: false, error: 'Failed to fetch sources' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/countries
 * Get visitors by country
 */
analytics.get('/dashboard/countries', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  
  const dateRange = getDateRange(period);
  
  try {
    const results = await c.env.DB.prepare(`
      SELECT country, 
             COUNT(*) as pageviews,
             COUNT(DISTINCT visitor_id) as visitors
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ? AND country IS NOT NULL
      GROUP BY country
      ORDER BY pageviews DESC
      LIMIT 20
    `).bind(siteId, dateRange.start).all();
    
    return c.json({
      success: true,
      data: results.results || [],
    });
  } catch (error) {
    console.error('Analytics countries error:', error);
    return c.json({ success: false, error: 'Failed to fetch countries' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/devices
 * Get device breakdown
 */
analytics.get('/dashboard/devices', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  
  const dateRange = getDateRange(period);
  
  try {
    const devices = await c.env.DB.prepare(`
      SELECT device_type, COUNT(*) as count
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY device_type
    `).bind(siteId, dateRange.start).all();
    
    const browsers = await c.env.DB.prepare(`
      SELECT browser, COUNT(*) as count
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY browser
      ORDER BY count DESC
      LIMIT 10
    `).bind(siteId, dateRange.start).all();
    
    const os = await c.env.DB.prepare(`
      SELECT os, COUNT(*) as count
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY os
      ORDER BY count DESC
      LIMIT 10
    `).bind(siteId, dateRange.start).all();
    
    return c.json({
      success: true,
      data: {
        devices: devices.results || [],
        browsers: browsers.results || [],
        os: os.results || [],
      },
    });
  } catch (error) {
    console.error('Analytics devices error:', error);
    return c.json({ success: false, error: 'Failed to fetch device data' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/realtime
 * Get real-time analytics (last 30 minutes)
 */
analytics.get('/dashboard/realtime', async (c) => {
  const siteId = c.req.query('siteId') || '';
  
  const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  
  try {
    const activeUsers = await c.env.DB.prepare(`
      SELECT COUNT(DISTINCT session_id) as count
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
    `).bind(siteId, thirtyMinAgo).first<{ count: number }>();
    
    const recentPageviews = await c.env.DB.prepare(`
      SELECT strftime('%H:%M', created_at) as time, COUNT(*) as count
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY strftime('%Y-%m-%d %H:%M', created_at)
      ORDER BY created_at DESC
      LIMIT 30
    `).bind(siteId, thirtyMinAgo).all();
    
    const activePages = await c.env.DB.prepare(`
      SELECT path, COUNT(DISTINCT session_id) as users
      FROM analytics_pageviews 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY path
      ORDER BY users DESC
      LIMIT 10
    `).bind(siteId, thirtyMinAgo).all();
    
    return c.json({
      success: true,
      data: {
        activeUsers: activeUsers?.count || 0,
        pageviews: recentPageviews.results || [],
        activePages: activePages.results || [],
      },
    });
  } catch (error) {
    console.error('Analytics realtime error:', error);
    return c.json({ success: false, error: 'Failed to fetch realtime data' }, 500);
  }
});

/**
 * GET /api/analytics/dashboard/social
 * Get social media performance
 */
analytics.get('/dashboard/social', async (c) => {
  const siteId = c.req.query('siteId') || '';
  const period = c.req.query('period') || '7d';
  
  const dateRange = getDateRange(period);
  
  try {
    const byPlatform = await c.env.DB.prepare(`
      SELECT platform,
             SUM(impressions) as impressions,
             SUM(engagements) as engagements,
             SUM(clicks) as clicks,
             SUM(likes) as likes,
             SUM(comments) as comments,
             SUM(shares) as shares,
             COUNT(*) as posts
      FROM analytics_social 
      WHERE site_id = ? AND created_at >= ?
      GROUP BY platform
      ORDER BY engagements DESC
    `).bind(siteId, dateRange.start).all();
    
    const topPosts = await c.env.DB.prepare(`
      SELECT platform, social_post_url, impressions, engagements, clicks
      FROM analytics_social 
      WHERE site_id = ? AND created_at >= ?
      ORDER BY engagements DESC
      LIMIT 10
    `).bind(siteId, dateRange.start).all();
    
    return c.json({
      success: true,
      data: {
        byPlatform: byPlatform.results || [],
        topPosts: topPosts.results || [],
      },
    });
  } catch (error) {
    console.error('Analytics social error:', error);
    return c.json({ success: false, error: 'Failed to fetch social data' }, 500);
  }
});

// ============================================================
// Goals Management
// ============================================================

/**
 * GET /api/analytics/goals
 * List all goals
 */
analytics.get('/goals', requireAuth(), async (c) => {
  const siteId = c.req.query('siteId') || '';
  
  try {
    const goals = await c.env.DB.prepare(`
      SELECT * FROM analytics_goals WHERE site_id = ? ORDER BY created_at DESC
    `).bind(siteId).all();
    
    return c.json({
      success: true,
      data: goals.results || [],
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch goals' }, 500);
  }
});

/**
 * POST /api/analytics/goals
 * Create a new goal
 */
analytics.post('/goals', requireAuth(), async (c) => {
  const body = await c.req.json<{
    siteId: string;
    name: string;
    type: 'pageview' | 'event' | 'form' | 'click' | 'scroll';
    target: string;
    value?: number;
  }>();
  
  const id = generateId('goal');
  
  try {
    await c.env.DB.prepare(`
      INSERT INTO analytics_goals (id, site_id, name, type, target, value, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `).bind(id, body.siteId, body.name, body.type, body.target, body.value || 0).run();
    
    return c.json({
      success: true,
      data: { id, ...body },
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to create goal' }, 500);
  }
});

// ============================================================
// Helper Functions
// ============================================================

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;
}

function getDeviceType(ua: string): string {
  if (/tablet|ipad/i.test(ua)) return 'tablet';
  if (/mobile|iphone|android/i.test(ua)) return 'mobile';
  return 'desktop';
}

function getBrowser(ua: string): string {
  if (/firefox/i.test(ua)) return 'Firefox';
  if (/edg/i.test(ua)) return 'Edge';
  if (/chrome/i.test(ua)) return 'Chrome';
  if (/safari/i.test(ua)) return 'Safari';
  if (/opera|opr/i.test(ua)) return 'Opera';
  return 'Other';
}

function getOS(ua: string): string {
  if (/windows/i.test(ua)) return 'Windows';
  if (/macintosh|mac os x/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  if (/android/i.test(ua)) return 'Android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  return 'Other';
}

function getDateRange(period: string): { start: string; previousStart: string } {
  const now = new Date();
  let start: Date;
  let previousStart: Date;
  
  switch (period) {
    case '24h':
      start = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      previousStart = new Date(now.getTime() - 48 * 60 * 60 * 1000);
      break;
    case '7d':
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      previousStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
      break;
    case '30d':
      start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      previousStart = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
      break;
    case '90d':
      start = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      previousStart = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
      break;
    default:
      start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      previousStart = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
  }
  
  return {
    start: start.toISOString(),
    previousStart: previousStart.toISOString(),
  };
}

async function checkPageviewGoals(db: D1Database, siteId: string, path: string, sessionId: string, visitorId: string) {
  try {
    const goals = await db.prepare(`
      SELECT * FROM analytics_goals WHERE site_id = ? AND type = 'pageview' AND enabled = 1
    `).bind(siteId).all<{ id: string; name: string; target: string; value: number }>();
    
    for (const goal of goals.results || []) {
      // Check if path matches target (supports wildcards)
      const pattern = goal.target.replace(/\*/g, '.*');
      if (new RegExp(`^${pattern}$`).test(path)) {
        const convId = generateId('conv');
        await db.prepare(`
          INSERT INTO analytics_conversions (id, site_id, goal_name, goal_type, goal_value, source_path, session_id, visitor_id, created_at)
          VALUES (?, ?, ?, 'pageview', ?, ?, ?, ?, datetime('now'))
        `).bind(convId, siteId, goal.name, goal.value, path, sessionId, visitorId).run();
      }
    }
  } catch (error) {
    console.error('Goal check error:', error);
  }
}

async function checkEventGoals(db: D1Database, siteId: string, eventName: string, sessionId: string, visitorId: string) {
  try {
    const goals = await db.prepare(`
      SELECT * FROM analytics_goals WHERE site_id = ? AND type = 'event' AND target = ? AND enabled = 1
    `).bind(siteId, eventName).all<{ id: string; name: string; value: number }>();
    
    for (const goal of goals.results || []) {
      const convId = generateId('conv');
      await db.prepare(`
        INSERT INTO analytics_conversions (id, site_id, goal_name, goal_type, goal_value, session_id, visitor_id, created_at)
        VALUES (?, ?, ?, 'event', ?, ?, ?, datetime('now'))
      `).bind(convId, siteId, goal.name, goal.value, sessionId, visitorId).run();
    }
  } catch (error) {
    console.error('Event goal check error:', error);
  }
}

export { analytics as analyticsRoutes };
