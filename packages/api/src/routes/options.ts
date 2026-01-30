/**
 * Options Routes (Site Configuration)
 */

import { Hono } from 'hono';
import type { Context } from 'hono';
import type { Env, SiteConfig } from '@ziro/types';
import { OptionsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const options = new Hono<{ Bindings: Env }>();

// Helper to get tenant ID
const getTenantId = (c: Context): string => {
  const user = c.get('user');
  if (user?.organization_id) return user.organization_id;
  return c.req.header('X-Organization-ID') ?? 'org_default';
};

/**
 * GET /api/options
 * Get site configuration (public parts)
 */
options.get('/', optionalAuth(), async (c) => {
  const tenantId = getTenantId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const config = await optionsRepo.getSiteConfig();

  // Public response - omit sensitive settings
  return c.json({
    success: true,
    data: {
      name: config.name,
      description: config.description,
      url: config.url,
      locale: config.locale,
      timezone: config.timezone,
      theme: config.theme,
      social: config.social,
    },
  });
});

/**
 * GET /api/options/full
 * Get full site configuration (admin only)
 */
options.get('/full', requireAuth(), requireRole(['admin']), async (c) => {
  const tenantId = getTenantId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const config = await optionsRepo.getSiteConfig();

  return c.json({
    success: true,
    data: config,
  });
});

/**
 * GET /api/options/all
 * Get all options as key-value pairs (admin only)
 */
options.get('/all', requireAuth(), requireRole(['admin']), async (c) => {
  const tenantId = getTenantId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const allOptions = await optionsRepo.getAll();

  return c.json({
    success: true,
    data: allOptions,
  });
});

/**
 * GET /api/options/:key
 * Get single option value
 */
options.get('/:key', requireAuth(), requireRole(['admin']), async (c) => {
  const key = c.req.param('key');
  const tenantId = getTenantId(c);

  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const value = await optionsRepo.get(key);

  return c.json({
    success: true,
    data: { key, value },
  });
});

/**
 * PUT /api/options
 * Update site configuration
 */
options.put('/', requireAuth(), requireRole(['admin']), async (c) => {
  const body = await c.req.json<Partial<SiteConfig>>();
  const tenantId = getTenantId(c);

  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  await optionsRepo.updateSiteConfig(body);

  const updatedConfig = await optionsRepo.getSiteConfig();

  return c.json({
    success: true,
    data: updatedConfig,
  });
});

/**
 * PUT /api/options/:key
 * Set single option value
 */
options.put('/:key', requireAuth(), requireRole(['admin']), async (c) => {
  const key = c.req.param('key');
  const body = await c.req.json<{ value: unknown; autoload?: boolean }>();
  const tenantId = getTenantId(c);

  if (body.value === undefined) {
    throw ApiError.badRequest('Value is required');
  }

  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  await optionsRepo.set(key, body.value, body.autoload);

  return c.json({
    success: true,
    data: { key, value: body.value },
  });
});

/**
 * DELETE /api/options/:key
 * Delete an option
 */
options.delete('/:key', requireAuth(), requireRole(['admin']), async (c) => {
  const key = c.req.param('key');
  const tenantId = getTenantId(c);

  // Prevent deleting essential options
  const protectedKeys = ['site_name', 'site_url', 'site_locale'];
  if (protectedKeys.includes(key)) {
    throw ApiError.forbidden('Cannot delete protected option');
  }

  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const deleted = await optionsRepo.delete(key);

  if (!deleted) {
    throw ApiError.notFound('Option');
  }

  return c.json({
    success: true,
    data: { message: 'Option deleted successfully' },
  });
});

/**
 * GET /api/options/theme
 * Get theme configuration
 */
options.get('/theme', optionalAuth(), async (c) => {
  const tenantId = getTenantId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const theme = await optionsRepo.getThemeConfig();

  return c.json({
    success: true,
    data: theme,
  });
});

/**
 * GET /api/options/seo
 * Get SEO configuration
 */
options.get('/seo', optionalAuth(), async (c) => {
  const tenantId = getTenantId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  const seo = await optionsRepo.getSeoConfig();

  return c.json({
    success: true,
    data: seo,
  });
});

/**
 * PUT /api/options/seo
 * Update SEO configuration
 */
options.put('/seo', requireAuth(), requireRole(['admin']), async (c) => {
  const body = await c.req.json<{
    titleTemplate?: string;
    defaultDescription?: string;
    ogImage?: string | null;
    twitterHandle?: string | null;
    robotsTxt?: string | null;
    keywords?: string | null;
    geoEnabled?: boolean;
  }>();
  const tenantId = getTenantId(c);

  const optionsRepo = new OptionsRepository(c.env.DB, tenantId);
  await optionsRepo.updateSeoConfig(body);

  const updatedSeo = await optionsRepo.getSeoConfig();

  return c.json({
    success: true,
    data: updatedSeo,
  });
});

export { options as optionsRoutes };
