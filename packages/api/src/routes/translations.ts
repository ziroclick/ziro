/**
 * String Translations API Routes
 * Manages system-wide string translations (UI labels, messages, etc.)
 * 
 * Key-value store for translated strings with locale support.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, requireRole } from '../middleware/auth';

const translations = new Hono<{ Bindings: Env }>();

// ============================================================
// Types
// ============================================================

interface TranslationString {
    id: string;
    key: string;
    locale: string;
    value: string;
    group?: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

// ============================================================
// Public Endpoints
// ============================================================

/**
 * GET /api/translations/:locale
 * Get all translations for a locale (for frontend consumption)
 */
translations.get('/:locale', async (c) => {
    const locale = c.req.param('locale');
    const group = c.req.query('group');

    try {
        await ensureTable(c.env.DB);

        let query = `
      SELECT key, value, \`group\`
      FROM translation_strings 
      WHERE locale = ?
    `;
        const params: string[] = [locale];

        if (group) {
            query += ' AND `group` = ?';
            params.push(group);
        }

        const results = await c.env.DB.prepare(query).bind(...params).all<{
            key: string;
            value: string;
            group: string;
        }>();

        // Convert to key-value object for easy use
        const translations: Record<string, string> = {};
        for (const row of results.results || []) {
            translations[row.key] = row.value;
        }

        return c.json({
            success: true,
            data: {
                locale,
                translations,
                count: Object.keys(translations).length,
            },
        });
    } catch (error) {
        console.error('Translations fetch error:', error);
        return c.json({ success: false, error: 'Failed to fetch translations' }, 500);
    }
});

// ============================================================
// Admin Endpoints
// ============================================================

/**
 * GET /api/translations/admin/list
 * List all translations with filtering and pagination
 */
translations.get('/admin/list', requireAuth(), requireRole(['admin']), async (c) => {
    const locale = c.req.query('locale');
    const group = c.req.query('group');
    const search = c.req.query('search');
    const page = parseInt(c.req.query('page') || '1');
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = (page - 1) * limit;

    try {
        await ensureTable(c.env.DB);

        let query = 'SELECT * FROM translation_strings WHERE 1=1';
        let countQuery = 'SELECT COUNT(*) as total FROM translation_strings WHERE 1=1';
        const params: string[] = [];
        const countParams: string[] = [];

        if (locale) {
            query += ' AND locale = ?';
            countQuery += ' AND locale = ?';
            params.push(locale);
            countParams.push(locale);
        }

        if (group) {
            query += ' AND `group` = ?';
            countQuery += ' AND `group` = ?';
            params.push(group);
            countParams.push(group);
        }

        if (search) {
            query += ' AND (key LIKE ? OR value LIKE ? OR description LIKE ?)';
            countQuery += ' AND (key LIKE ? OR value LIKE ? OR description LIKE ?)';
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern);
            countParams.push(searchPattern, searchPattern, searchPattern);
        }

        query += ' ORDER BY `group`, key LIMIT ? OFFSET ?';
        params.push(limit.toString(), offset.toString());

        const results = await c.env.DB.prepare(query).bind(...params).all<TranslationString>();
        const countResult = await c.env.DB.prepare(countQuery).bind(...countParams).first<{ total: number }>();

        return c.json({
            success: true,
            data: {
                translations: results.results || [],
                pagination: {
                    page,
                    limit,
                    total: countResult?.total || 0,
                    totalPages: Math.ceil((countResult?.total || 0) / limit),
                },
            },
        });
    } catch (error) {
        console.error('Admin translations list error:', error);
        return c.json({ success: false, error: 'Failed to fetch translations' }, 500);
    }
});

/**
 * GET /api/translations/admin/groups
 * Get list of translation groups
 */
translations.get('/admin/groups', requireAuth(), requireRole(['admin']), async (c) => {
    try {
        await ensureTable(c.env.DB);

        const results = await c.env.DB.prepare(`
      SELECT DISTINCT \`group\`, COUNT(*) as count
      FROM translation_strings
      GROUP BY \`group\`
      ORDER BY \`group\`
    `).all<{ group: string; count: number }>();

        return c.json({
            success: true,
            data: results.results || [],
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to fetch groups' }, 500);
    }
});

/**
 * GET /api/translations/admin/missing
 * Get keys that are missing translations for a specific locale
 */
translations.get('/admin/missing/:locale', requireAuth(), requireRole(['admin']), async (c) => {
    const targetLocale = c.req.param('locale');
    const sourceLocale = c.req.query('source') || 'en';

    try {
        await ensureTable(c.env.DB);

        const results = await c.env.DB.prepare(`
      SELECT s.key, s.value as source_value, s.\`group\`, s.description
      FROM translation_strings s
      LEFT JOIN translation_strings t ON s.key = t.key AND t.locale = ?
      WHERE s.locale = ? AND t.id IS NULL
      ORDER BY s.\`group\`, s.key
    `).bind(targetLocale, sourceLocale).all();

        return c.json({
            success: true,
            data: {
                locale: targetLocale,
                sourceLocale,
                missing: results.results || [],
                count: results.results?.length || 0,
            },
        });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to fetch missing translations' }, 500);
    }
});

/**
 * POST /api/translations/admin
 * Create or update a translation string
 */
translations.post('/admin', requireAuth(), requireRole(['admin']), async (c) => {
    const body = await c.req.json<{
        key: string;
        locale: string;
        value: string;
        group?: string;
        description?: string;
    }>();

    if (!body.key || !body.locale || !body.value) {
        return c.json({ success: false, error: 'key, locale, and value are required' }, 400);
    }

    try {
        await ensureTable(c.env.DB);

        // Check if exists
        const existing = await c.env.DB.prepare(`
      SELECT id FROM translation_strings WHERE key = ? AND locale = ?
    `).bind(body.key, body.locale).first<{ id: string }>();

        if (existing) {
            // Update
            await c.env.DB.prepare(`
        UPDATE translation_strings 
        SET value = ?, \`group\` = ?, description = ?, updated_at = datetime('now')
        WHERE id = ?
      `).bind(body.value, body.group || 'general', body.description || null, existing.id).run();

            return c.json({
                success: true,
                data: { id: existing.id, updated: true, ...body },
            });
        } else {
            // Create
            const id = `ts_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

            await c.env.DB.prepare(`
        INSERT INTO translation_strings (id, key, locale, value, \`group\`, description, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `).bind(id, body.key, body.locale, body.value, body.group || 'general', body.description || null).run();

            return c.json({
                success: true,
                data: { id, created: true, ...body },
            }, 201);
        }
    } catch (error) {
        console.error('Translation create/update error:', error);
        return c.json({ success: false, error: 'Failed to save translation' }, 500);
    }
});

/**
 * PUT /api/translations/admin/bulk
 * Bulk update translations
 */
translations.put('/admin/bulk', requireAuth(), requireRole(['admin']), async (c) => {
    const body = await c.req.json<{
        locale: string;
        translations: Array<{ key: string; value: string; group?: string }>;
    }>();

    if (!body.locale || !body.translations?.length) {
        return c.json({ success: false, error: 'locale and translations array required' }, 400);
    }

    try {
        await ensureTable(c.env.DB);

        let created = 0;
        let updated = 0;

        for (const t of body.translations) {
            const existing = await c.env.DB.prepare(`
        SELECT id FROM translation_strings WHERE key = ? AND locale = ?
      `).bind(t.key, body.locale).first<{ id: string }>();

            if (existing) {
                await c.env.DB.prepare(`
          UPDATE translation_strings SET value = ?, updated_at = datetime('now') WHERE id = ?
        `).bind(t.value, existing.id).run();
                updated++;
            } else {
                const id = `ts_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 6)}`;
                await c.env.DB.prepare(`
          INSERT INTO translation_strings (id, key, locale, value, \`group\`, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).bind(id, t.key, body.locale, t.value, t.group || 'general').run();
                created++;
            }
        }

        return c.json({
            success: true,
            data: { locale: body.locale, created, updated, total: created + updated },
        });
    } catch (error) {
        return c.json({ success: false, error: 'Bulk update failed' }, 500);
    }
});

/**
 * DELETE /api/translations/admin/:id
 * Delete a translation string
 */
translations.delete('/admin/:id', requireAuth(), requireRole(['admin']), async (c) => {
    const id = c.req.param('id');

    try {
        const result = await c.env.DB.prepare(`
      DELETE FROM translation_strings WHERE id = ?
    `).bind(id).run();

        if (result.meta.changes === 0) {
            return c.json({ success: false, error: 'Translation not found' }, 404);
        }

        return c.json({ success: true, data: { deleted: true } });
    } catch (error) {
        return c.json({ success: false, error: 'Failed to delete translation' }, 500);
    }
});

/**
 * POST /api/translations/admin/import
 * Import translations from JSON
 */
translations.post('/admin/import', requireAuth(), requireRole(['admin']), async (c) => {
    const body = await c.req.json<{
        locale: string;
        format: 'json' | 'flat';
        data: Record<string, string | Record<string, string>>;
        group?: string;
    }>();

    if (!body.locale || !body.data) {
        return c.json({ success: false, error: 'locale and data required' }, 400);
    }

    try {
        await ensureTable(c.env.DB);

        const translations: Array<{ key: string; value: string; group: string }> = [];

        if (body.format === 'flat' || !body.format) {
            // Flat format: { "key": "value" }
            for (const [key, value] of Object.entries(body.data)) {
                if (typeof value === 'string') {
                    translations.push({ key, value, group: body.group || 'general' });
                }
            }
        } else {
            // Nested format: { "group": { "key": "value" } }
            for (const [group, values] of Object.entries(body.data)) {
                if (typeof values === 'object') {
                    for (const [key, value] of Object.entries(values)) {
                        if (typeof value === 'string') {
                            translations.push({ key: `${group}.${key}`, value, group });
                        }
                    }
                }
            }
        }

        let imported = 0;
        for (const t of translations) {
            const existing = await c.env.DB.prepare(`
        SELECT id FROM translation_strings WHERE key = ? AND locale = ?
      `).bind(t.key, body.locale).first();

            if (existing) {
                await c.env.DB.prepare(`
          UPDATE translation_strings SET value = ?, updated_at = datetime('now') WHERE key = ? AND locale = ?
        `).bind(t.value, t.key, body.locale).run();
            } else {
                const id = `ts_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 6)}`;
                await c.env.DB.prepare(`
          INSERT INTO translation_strings (id, key, locale, value, \`group\`, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
        `).bind(id, t.key, body.locale, t.value, t.group).run();
            }
            imported++;
        }

        return c.json({
            success: true,
            data: { locale: body.locale, imported },
        });
    } catch (error) {
        return c.json({ success: false, error: 'Import failed' }, 500);
    }
});

/**
 * GET /api/translations/admin/export/:locale
 * Export translations as JSON
 */
translations.get('/admin/export/:locale', requireAuth(), requireRole(['admin']), async (c) => {
    const locale = c.req.param('locale');
    const format = c.req.query('format') || 'flat';
    const group = c.req.query('group');

    try {
        let query = 'SELECT key, value, `group` FROM translation_strings WHERE locale = ?';
        const params: string[] = [locale];

        if (group) {
            query += ' AND `group` = ?';
            params.push(group);
        }

        query += ' ORDER BY `group`, key';

        const results = await c.env.DB.prepare(query).bind(...params).all<{
            key: string;
            value: string;
            group: string;
        }>();

        let data: Record<string, unknown>;

        if (format === 'nested') {
            // Nested format: { "group": { "key": "value" } }
            data = {};
            for (const row of results.results || []) {
                const g = row.group || 'general';
                if (!data[g]) data[g] = {};
                (data[g] as Record<string, string>)[row.key] = row.value;
            }
        } else {
            // Flat format: { "key": "value" }
            data = {};
            for (const row of results.results || []) {
                data[row.key] = row.value;
            }
        }

        return c.json({
            success: true,
            data: {
                locale,
                format,
                translations: data,
            },
        });
    } catch (error) {
        return c.json({ success: false, error: 'Export failed' }, 500);
    }
});

// ============================================================
// Helper Functions
// ============================================================

// Helper function with any to avoid D1Database type mismatch
async function ensureTable(db: any) {
    await db.prepare(`
    CREATE TABLE IF NOT EXISTS translation_strings (
      id TEXT PRIMARY KEY,
      key TEXT NOT NULL,
      locale TEXT NOT NULL,
      value TEXT NOT NULL,
      \`group\` TEXT DEFAULT 'general',
      description TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(key, locale)
    )
  `).run();

    await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_translation_strings_locale ON translation_strings(locale)
  `).run();

    await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_translation_strings_group ON translation_strings(\`group\`)
  `).run();
}

export { translations as translationsRoutes };
