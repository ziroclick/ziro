/**
 * ZIRO CMS - API Worker
 * 
 * Main entry point for the Cloudflare Worker API.
 * Built with Hono for routing and middleware.
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { prettyJSON } from 'hono/pretty-json';
import { MediaRepository } from '@ziro/database';
import { signMediaKey } from './utils/media-security';

import type { Env } from '@ziro/types';
import { authRoutes } from './routes/auth';
import { optionsRoutes } from './routes/options';
import { termsRoutes } from './routes/terms';
import { menusRoutes } from './routes/menus';
import { postsRoutes } from './routes/posts';
import { contentRoutes } from './routes/content';
import { mediaRoutes } from './routes/media';
import usersRoutes from './routes/users';
import { eventsRoutes } from './routes/events';
import { productsRoutes } from './routes/products';
import { propertiesRoutes } from './routes/properties';
import { formsRoutes } from './routes/forms';
import { newsletterRoutes } from './routes/newsletter';
import { analyticsRoutes } from './routes/analytics';
import { socialPostsRoutes } from './routes/social-posts';
import { importRoutes } from './routes/import';
import marketplaceRoutes from './routes/marketplace';
import { socialRoutes } from './routes/social/index';
import { aiRoutes } from './routes/ai';
import { modulesRoutes } from './routes/modules';
import { cloneDesignRoutes } from './routes/clone-design';
import { bioLinksRoutes } from './routes/bio-links';
import { calendarRoutes } from './routes/calendar';
import { onboardingRoutes } from './routes/onboarding-router';
import { pagesRoutes } from './routes/pages';
import { whatsappRoutes } from './routes/whatsapp';
import { stripeRoutes } from './routes/stripe';
import { domainsRoutes } from './routes/domains';
import { dashboardRoutes } from './routes/dashboard';
import { siteRoutes } from './routes/site';
import { autoTranslateRoutes } from './routes/auto-translate';
import socialHistoryRoutes from './routes/social-history';
import { activityRoutes } from './routes/activity';
import { contactRoutes } from './routes/contact';
import { commentsRoutes } from './routes/comments';
import { translationsRoutes } from './routes/translations';
import { healthRoutes } from './routes/health';
import membersRequest from './routes/members';
import platformRequest from './routes/platform';
import { errorHandler } from './middleware/error';
import { rateLimiter } from './middleware/rate-limit';
import { resolveTenant } from './middleware/tenant';
import { seedRoutes } from './routes/seed';
import { catalogRoutes } from './routes/catalog';
import { mobileControlRouter } from './mobile-control/router';
import { tenantRoutes } from './routes/tenant';
import { featuresApp } from './routes/features';
import { approvalRoutes } from './routes/approval';
import { pageGeneratorRoutes } from './routes/page-generator';
import { documentsRoutes } from './routes/documents';
import templatesRoutes from './routes/templates';
import widgetsRoutes from './routes/widgets';
import { micrositesRoutes } from './routes/microsites';


// Create Hono app with environment bindings
const app = new Hono<{ Bindings: Env }>();

// ============================================================
// Global Middleware
// ============================================================

// CORS - Allow admin frontend
app.use('*', cors({
  origin: (origin) => {
    // Allow localhost in development
    if (origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1')) {
      return origin;
    }

    // Local development subdomains (*.ziro.local)
    if (/^http:\/\/([a-z0-9-]+\.)?ziro\.local(:\d+)?$/.test(origin)) {
      return origin;
    }

    // Official ZIRO Domains
    const ALLOWED_DOMAINS = [
      'https://admin.ziro.app',
      'https://app.ziro.app',
      'https://ziro.app',
      'https://admin.ziro.click'
    ];
    if (ALLOWED_DOMAINS.includes(origin)) return origin;

    // Tenant subdomains (strictly *.ziro.app)
    if (/^https:\/\/[a-z0-9-]+\.ziro\.app$/.test(origin)) {
      return origin;
    }

    // Preview environments (strictly ziro-admin context)
    // Matches: https://<hash>.ziro-admin.pages.dev or https://ziro-admin.pages.dev
    if (/^https:\/\/([a-z0-9-]+\.)?(ziro-admin|ziro-web)\.pages\.dev$/.test(origin)) {
      return origin;
    }

    return null; // Block everything else
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Tenant-ID', 'x-e2e-test'],
  exposeHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
  maxAge: 86400,
  credentials: true,
}));

// Security headers
app.use('*', secureHeaders());

// Request ID for tracing (custom)
app.use('*', async (c, next) => {
  const id = c.req.header('X-Request-ID') || crypto.randomUUID();
  c.set('requestId', id);
  c.header('X-Request-ID', id);
  const start = Date.now();
  await next();
  const duration = Date.now() - start;
  console.log(`[${id.slice(0, 8)}] ${c.req.method} ${c.req.path} ${c.res.status} ${duration}ms`);
});

// Logger (development)
// Request logging (disabled for MercadoLibre testing)
// app.use('*', logger());

// Pretty JSON in development
app.use('*', prettyJSON());

// Rate limiting
app.use('*', rateLimiter());

// Tenant resolution (for all /api routes)
app.use('/api/*', resolveTenant());

// Global error handler
app.onError(errorHandler);

// ============================================================
// Health Check
// ============================================================

app.get('/', (c) => {
  return c.json({
    name: 'ZIRO CMS API',
    version: '0.1.0',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (c) => {
  return c.json({
    status: 'ok',
    version: '0.8.0-beta',
    environment: c.env.ENVIRONMENT || 'development',
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// MercadoLibre OAuth Root Routes (to match app configuration)
// ============================================================

// Redirect route for starting OAuth flow
app.get('/redirect', (c) => {
  return c.redirect('/api/marketplace/mercadolibre/auth');
});

// Callback route for OAuth completion
app.get('/callbacks', async (c) => {
  // Forward to the actual callback handler
  const url = new URL(c.req.url);
  url.pathname = '/api/marketplace/mercadolibre/callback';
  return c.redirect(url.toString().replace(url.origin, ''));
});

// ============================================================
// API Routes
// ============================================================

// Mount route modules
app.route('/api/auth', authRoutes);
app.route('/api/posts', postsRoutes);
app.route('/api/media', mediaRoutes);
app.route('/api/terms', termsRoutes);
app.route('/api/options', optionsRoutes);
app.route('/api/menus', menusRoutes);
app.route('/api/import', importRoutes);
// app.route('/api/search', searchRoutes);
// app.route('/api/mcp', mcpRoutes);
app.route('/api/comments', commentsRoutes);
// app.route('/api/locales', localesRoutes);
// app.route('/api/seo', seoRoutes);
app.route('/api/users', usersRoutes);
app.route('/api/seed', seedRoutes);
app.route('/api/tools/clone-design', cloneDesignRoutes);
app.route('/api/social', socialRoutes);
app.route('/api/ai', aiRoutes);
app.route('/api/products', productsRoutes);
app.route('/api/catalog', catalogRoutes);
app.route('/api/properties', propertiesRoutes);
app.route('/api/events', eventsRoutes);
app.route('/api/modules', modulesRoutes);
app.route('/api/analytics', analyticsRoutes);
app.route('/api/newsletter', newsletterRoutes);
app.route('/api/bio', bioLinksRoutes);
app.route('/api/calendar', calendarRoutes);
app.route('/api/onboarding', onboardingRoutes);
app.route('/api/social-posts', socialPostsRoutes);
app.route('/api/content', contentRoutes);
app.route('/api/pages', pagesRoutes);
app.route('/api/stripe', stripeRoutes);
app.route('/api/domains', domainsRoutes);
app.route('/api/whatsapp', whatsappRoutes);
app.route('/api/marketplace', marketplaceRoutes);

// Alias routes for categories and tags (convenience)
// TODO: Implement termsRoutes for categories and tags
// app.route('/api/categories', termsRoutes);
// app.route('/api/tags', termsRoutes);
app.route('/api/forms', formsRoutes);
app.route('/api/dashboard', dashboardRoutes);
app.route('/api/site', siteRoutes);
app.route('/api/translate', autoTranslateRoutes);
app.route('/api/social/history', socialHistoryRoutes);
app.route('/api/activity', activityRoutes);
app.route('/api/contact', contactRoutes);
app.route('/api/translations', translationsRoutes);
app.route('/api/health', healthRoutes);
app.route('/api/features', featuresApp);
app.route('/api/members', membersRequest);
app.route('/api/platform', platformRequest);
app.route('/api/mobile', mobileControlRouter);
app.route('/api/tenant', tenantRoutes);
app.route('/api/approval', approvalRoutes);
app.route('/api/page-generator', pageGeneratorRoutes);
app.route('/api/documents', documentsRoutes);
app.route('/api/templates', templatesRoutes);
app.route('/api/widgets', widgetsRoutes);
app.route('/api/sites', micrositesRoutes);


// Convenience aliases for Admin UI paths
// Newsletter - Admin UI expects /subscribers, backend has /admin/subscribers
app.get('/api/newsletter/subscribers', async (c) => {
  const url = new URL(c.req.url);
  url.pathname = '/api/newsletter/admin/subscribers';
  return c.redirect(url.toString(), 307);
});

// Analytics - Admin UI expects /overview, backend has /dashboard/overview
app.get('/api/analytics/overview', async (c) => {
  const url = new URL(c.req.url);
  url.pathname = '/api/analytics/dashboard/overview';
  return c.redirect(url.toString(), 307);
});

// SEO settings endpoint
app.get('/api/seo/settings', async (c) => {
  // Return current SEO settings
  return c.json({
    success: true,
    data: {
      siteTitle: 'ZIRO CMS',
      metaDescription: 'Modern CMS on Cloudflare',
      ogImage: null,
      twitterHandle: null,
      robots: 'index,follow',
    },
  });
});

// Public SEO routes (without /api prefix)
app.get('/sitemap.xml', (c) => c.redirect('/api/seo/sitemap.xml'));
app.get('/robots.txt', (c) => c.redirect('/api/seo/robots.txt'));
app.get('/feed.xml', (c) => c.redirect('/api/seo/feed.xml'));
app.get('/llms.txt', (c) => c.redirect('/api/seo/llms.txt'));

// Public Bio Link page
app.get('/links', async (c) => {
  // Redirect to default site bio page
  return c.redirect('/api/bio/default/page');
});

// Serve media files from R2
app.get('/uploads/:key', async (c) => {
  const key = c.req.param('key');
  const r2Key = `media/${key}`;

  // Check visibility and enforce signature for private files
  try {
    const mediaRepo = new MediaRepository(c.env.DB);
    const media = await mediaRepo.findByR2Key(r2Key);

    if (media && media.visibility === 'private') {
      const token = c.req.query('token');
      if (!token) return c.text('Forbidden: Token required for private media', 403);

      const signature = await signMediaKey(key, c.env.JWT_SECRET || 'dev-secret-key');
      if (token !== signature) {
        return c.text('Forbidden: Invalid access token', 403);
      }
    }
  } catch (e) {
    console.error('Error checking media visibility:', e);
  }

  // Files are stored in R2 with 'media/' prefix
  const object = await c.env.R2.get(r2Key);

  if (!object) {
    return c.notFound();
  }

  const headers = new Headers();
  if (object.httpMetadata?.contentType) {
    headers.set('Content-Type', object.httpMetadata.contentType);
  }
  if (object.httpMetadata?.contentDisposition) {
    headers.set('Content-Disposition', object.httpMetadata.contentDisposition);
  }
  if (object.httpMetadata?.cacheControl) {
    headers.set('Cache-Control', object.httpMetadata.cacheControl);
  }
  if (object.httpMetadata?.contentEncoding) {
    headers.set('Content-Encoding', object.httpMetadata.contentEncoding);
  }
  if (object.httpMetadata?.contentLanguage) {
    headers.set('Content-Language', object.httpMetadata.contentLanguage);
  }

  headers.set('etag', object.httpEtag);

  return new Response(object.body, {
    headers,
  });
});

// ============================================================
// 404 Handler
// ============================================================

app.notFound((c) => {
  return c.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${c.req.method} ${c.req.path} not found`,
      },
    },
    404
  );
});

// ============================================================
// Export Worker
// ============================================================
// Export Worker with Cron Handler
export default {
  fetch: app.fetch,

  // Scheduled handler for cron triggers
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil((async () => {
      try {
        const cron = event.cron;
        console.log('Cron triggered:', cron);

        // Daily backup at 3 AM UTC
        if (cron === '0 3 * * *') {
          const { handleScheduledBackup } = await import('./scheduled/backup');
          const result = await handleScheduledBackup(env);
          console.log('Backup completed', result);
        }

        // Cleanup expired sessions
        if (cron === '0 */6 * * *') {
          await env.DB.prepare('DELETE FROM sessions WHERE expires_at < datetime("now")').run();
          console.log('Expired sessions cleaned');
        }
      } catch (err) {
        console.error('Cron error:', err);
      }
    })());
  }
};

// Export for queue consumer
export { queueHandler } from './queue';
console.log('Worker Starting Updated...');
