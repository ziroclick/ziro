/**
 * Locales Routes
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { LocalesRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const locales = new Hono<{ Bindings: Env }>();

/**
 * GET /api/locales
 * List all locales
 */
locales.get('/', optionalAuth(), async (c) => {
  const localesRepo = new LocalesRepository(c.env.DB);
  const user = c.get('user');

  // If authenticated admin/editor, show all. Otherwise show only enabled.
  const list = (user && ['admin', 'editor'].includes(user.role))
    ? await localesRepo.list()
    : await localesRepo.listEnabled();

  return c.json({
    success: true,
    data: list,
  });
});

/**
 * GET /api/locales/available
 * List available languages for creation
 */
locales.get('/available', requireAuth(), async (c) => {
  const localesRepo = new LocalesRepository(c.env.DB);
  const languages = await localesRepo.getAvailableLanguages();

  return c.json({
    success: true,
    data: languages,
  });
});

/**
 * POST /api/locales
 * Create a new locale
 */
locales.post('/', requireAuth(), requireRole(['admin']), async (c) => {
  const body = await c.req.json<{
    code: string;
    name?: string;
    nativeName?: string;
    flag?: string;
    direction?: 'ltr' | 'rtl';
    isDefault?: boolean;
    enabled?: boolean;
  }>();

  if (!body.code) {
    throw ApiError.badRequest('Locale code is required');
  }

  const localesRepo = new LocalesRepository(c.env.DB);

  // Check if exists
  const existing = await localesRepo.findByCode(body.code);
  if (existing) {
    throw ApiError.badRequest('Locale already exists');
  }

  const locale = await localesRepo.create({
    code: body.code,
    ...(body.name && { name: body.name }),
    ...(body.nativeName && { nativeName: body.nativeName }),
    ...(body.flag && { flag: body.flag }),
    ...(body.direction && { direction: body.direction }),
    ...(body.isDefault !== undefined && { isDefault: body.isDefault }),
    ...(body.enabled !== undefined && { enabled: body.enabled }),
  });

  if (body.isDefault) {
    await localesRepo.setDefault(locale.id);
  }

  return c.json({
    success: true,
    data: locale,
  }, 201);
});

/**
 * PUT /api/locales/:id
 * Update a locale
 */
locales.put('/:id', requireAuth(), requireRole(['admin']), async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{
    name?: string;
    nativeName?: string;
    flag?: string;
    direction?: 'ltr' | 'rtl';
    enabled?: boolean;
    isDefault?: boolean;
  }>();

  const localesRepo = new LocalesRepository(c.env.DB);
  const existing = await localesRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Locale');
  }

  const locale = await localesRepo.update(id, {
    ...(body.name && { name: body.name }),
    ...(body.nativeName && { nativeName: body.nativeName }),
    ...(body.flag && { flag: body.flag }),
    ...(body.direction && { direction: body.direction }),
    ...(body.enabled !== undefined && { enabled: body.enabled }),
  });

  if (body.isDefault) {
    await localesRepo.setDefault(id);
    // Refresh to get updated isDefault status
    return c.json({
      success: true,
      data: await localesRepo.findById(id),
    });
  }

  return c.json({
    success: true,
    data: locale,
  });
});

/**
 * DELETE /api/locales/:id
 * Delete a locale
 */
locales.delete('/:id', requireAuth(), requireRole(['admin']), async (c) => {
  const id = c.req.param('id');
  const localesRepo = new LocalesRepository(c.env.DB);

  try {
    await localesRepo.delete(id);
    return c.json({
      success: true,
      data: { message: 'Locale deleted successfully' },
    });
  } catch (error: any) {
    throw ApiError.badRequest(error.message);
  }
});

export { locales as localesRoutes };
