/**
 * Auto-Translate Routes
 * Zero-friction translation with Cloudflare AI
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { generateId } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole } from '../middleware/auth';

const autoTranslate = new Hono<{ Bindings: Env }>();

// Supported language codes for m2m100
const SUPPORTED_LANGUAGES = [
    'en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'pl', 'ru', 'ja', 'zh', 'ko',
    'ar', 'hi', 'tr', 'vi', 'th', 'id', 'sv', 'da', 'fi', 'no', 'cs', 'hu',
    'ro', 'bg', 'uk', 'el', 'he', 'fa', 'bn', 'ta', 'te', 'mr', 'gu',
];

/**
 * Translate text using Cloudflare AI
 */
async function translateText(
    text: string,
    sourceLang: string,
    targetLang: string,
    env: Env
): Promise<{ text: string; confidence: number }> {
    try {
        // Use Cloudflare AI M2M100 model for translation
        const response = await (env.AI as any).run('@cf/meta/m2m100-1.2b', {
            text,
            source_lang: sourceLang,
            target_lang: targetLang,
        });

        return {
            text: response.translated_text || text,
            confidence: 0.85, // M2M100 is generally high quality
        };
    } catch (error) {
        console.error('Translation error:', error);
        // Fallback: return original text
        return { text, confidence: 0 };
    }
}

/**
 * GET /api/translate/languages
 * Get list of supported languages
 */
autoTranslate.get('/languages', async (c) => {
    const languages = [
        { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
        { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
        { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
        { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
        { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
        { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
        { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
        { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱' },
        { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
        { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
        { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
        { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
        { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', direction: 'rtl' },
        { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
        { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
    ];

    return c.json({ success: true, data: languages });
});

/**
 * GET /api/translate/enabled
 * Get enabled languages for this site
 */
autoTranslate.get('/enabled', async (c) => {
    try {
        const result = await c.env.DB.prepare(`
      SELECT * FROM enabled_locales WHERE is_enabled = 1 ORDER BY is_default DESC, name ASC
    `).all();

        return c.json({ success: true, data: result.results || [] });
    } catch {
        // Table might not exist yet
        return c.json({
            success: true,
            data: [{ code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', is_default: 1 }]
        });
    }
});

/**
 * POST /api/translate/enable/:code
 * Enable a language and queue all content for translation
 */
autoTranslate.post('/enable/:code', requireAuth(), requireRole(['admin']), async (c) => {
    const code = c.req.param('code');
    const body = await c.req.json<{ name?: string; nativeName?: string; flag?: string }>().catch(() => ({ name: undefined, nativeName: undefined, flag: undefined }));

    if (!SUPPORTED_LANGUAGES.includes(code)) {
        throw ApiError.badRequest(`Language "${code}" is not supported`);
    }

    // Find language info
    const langInfo = {
        en: { name: 'English', nativeName: 'English', flag: '🇬🇧' },
        es: { name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
        fr: { name: 'French', nativeName: 'Français', flag: '🇫🇷' },
        de: { name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
        it: { name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
        pt: { name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
        ja: { name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
        zh: { name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
        ko: { name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
        ar: { name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
    }[code] || { name: code, nativeName: code, flag: '🌐' };

    const id = generateId('loc');

    // Insert or update locale
    await c.env.DB.prepare(`
    INSERT INTO enabled_locales (id, code, name, native_name, flag, is_enabled, auto_translate)
    VALUES (?, ?, ?, ?, ?, 1, 1)
    ON CONFLICT(code) DO UPDATE SET is_enabled = 1, auto_translate = 1, updated_at = CURRENT_TIMESTAMP
  `).bind(
        id,
        code,
        body.name || langInfo.name,
        body.nativeName || langInfo.nativeName,
        body.flag || langInfo.flag
    ).run();

    // Get default locale
    const defaultLocale = await c.env.DB.prepare(`
    SELECT code FROM enabled_locales WHERE is_default = 1 LIMIT 1
  `).first<{ code: string }>();
    const sourceLocale = defaultLocale?.code || 'es';

    // Queue all published content for translation
    const content = await c.env.DB.prepare(`
    SELECT id, 'post' as type FROM content WHERE status = 'published'
  `).all();

    let queued = 0;
    for (const item of (content.results || []) as { id: string; type: string }[]) {
        // Check if already translated or queued
        const existing = await c.env.DB.prepare(`
      SELECT 1 FROM content_translations WHERE content_id = ? AND locale = ?
      UNION
      SELECT 1 FROM translation_queue WHERE content_id = ? AND target_locale = ? AND status != 'failed'
    `).bind(item.id, code, item.id, code).first();

        if (!existing) {
            const queueId = generateId('tq');
            await c.env.DB.prepare(`
        INSERT INTO translation_queue (id, content_id, content_type, source_locale, target_locale, status, priority)
        VALUES (?, ?, ?, ?, ?, 'pending', 0)
      `).bind(queueId, item.id, item.type, sourceLocale, code).run();
            queued++;
        }
    }

    return c.json({
        success: true,
        data: {
            locale: code,
            enabled: true,
            queuedTranslations: queued,
            message: queued > 0
                ? `Language enabled. ${queued} items queued for translation.`
                : 'Language enabled. No content needs translation.',
        },
    });
});

/**
 * POST /api/translate/disable/:code
 * Disable a language
 */
autoTranslate.post('/disable/:code', requireAuth(), requireRole(['admin']), async (c) => {
    const code = c.req.param('code');

    // Check not default
    const locale = await c.env.DB.prepare(`
    SELECT is_default FROM enabled_locales WHERE code = ?
  `).bind(code).first<{ is_default: number }>();

    if (locale?.is_default) {
        throw ApiError.badRequest('Cannot disable the default language');
    }

    await c.env.DB.prepare(`
    UPDATE enabled_locales SET is_enabled = 0, updated_at = CURRENT_TIMESTAMP WHERE code = ?
  `).bind(code).run();

    return c.json({
        success: true,
        data: { locale: code, enabled: false },
    });
});

/**
 * GET /api/translate/queue
 * Get translation queue status
 */
autoTranslate.get('/queue', requireAuth(), async (c) => {
    const result = await c.env.DB.prepare(`
    SELECT 
      target_locale,
      COUNT(*) as total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) as processing,
      SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed
    FROM translation_queue
    GROUP BY target_locale
  `).all();

    return c.json({ success: true, data: result.results || [] });
});

/**
 * POST /api/translate/process
 * Process pending translations (call this from a cron or manually)
 */
autoTranslate.post('/process', requireAuth(), requireRole(['admin']), async (c) => {
    const body = await c.req.json<{ limit?: number }>().catch(() => ({ limit: 10 }));
    const limit = body.limit || 10;

    // Get pending items
    const pending = await c.env.DB.prepare(`
    SELECT * FROM translation_queue 
    WHERE status = 'pending' 
    ORDER BY priority DESC, created_at ASC 
    LIMIT ?
  `).bind(limit).all();

    const items = (pending.results || []) as Array<{
        id: string;
        content_id: string;
        content_type: string;
        source_locale: string;
        target_locale: string;
    }>;

    let processed = 0;
    let failed = 0;

    for (const item of items) {
        try {
            // Mark as processing
            await c.env.DB.prepare(`
        UPDATE translation_queue SET status = 'processing', started_at = CURRENT_TIMESTAMP, attempts = attempts + 1 WHERE id = ?
      `).bind(item.id).run();

            // Get original content
            const content = await c.env.DB.prepare(`
        SELECT title, content, excerpt, slug FROM content WHERE id = ?
      `).bind(item.content_id).first<{
                title: string;
                content: string;
                excerpt: string;
                slug: string;
            }>();

            if (!content) {
                throw new Error('Content not found');
            }

            // Translate fields
            const [titleResult, excerptResult] = await Promise.all([
                translateText(content.title, item.source_locale, item.target_locale, c.env),
                content.excerpt ? translateText(content.excerpt, item.source_locale, item.target_locale, c.env) : { text: '', confidence: 1 },
            ]);

            // Generate translated slug
            const translatedSlug = titleResult.text
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '');

            // Save translation
            const translationId = generateId('tr');
            await c.env.DB.prepare(`
        INSERT INTO content_translations (id, content_id, locale, title, excerpt, slug, quality_score, is_published)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(content_id, locale) DO UPDATE SET 
          title = excluded.title,
          excerpt = excluded.excerpt,
          slug = excluded.slug,
          quality_score = excluded.quality_score,
          updated_at = CURRENT_TIMESTAMP
      `).bind(
                translationId,
                item.content_id,
                item.target_locale,
                titleResult.text,
                excerptResult.text,
                translatedSlug,
                titleResult.confidence
            ).run();

            // Mark as completed
            await c.env.DB.prepare(`
        UPDATE translation_queue SET status = 'completed', completed_at = CURRENT_TIMESTAMP WHERE id = ?
      `).bind(item.id).run();

            processed++;
        } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            await c.env.DB.prepare(`
        UPDATE translation_queue SET status = 'failed', error_message = ? WHERE id = ?
      `).bind(message, item.id).run();
            failed++;
        }
    }

    return c.json({
        success: true,
        data: { processed, failed, remaining: items.length - processed },
    });
});

/**
 * POST /api/translate/content/:id
 * Translate a single content item to all enabled languages
 */
autoTranslate.post('/content/:id', requireAuth(), async (c) => {
    const contentId = c.req.param('id');
    const body = await c.req.json<{ targetLocale?: string }>().catch(() => ({ targetLocale: undefined }));
    const targetLocale = body.targetLocale;

    // Get enabled locales (excluding default)
    const locales = await c.env.DB.prepare(`
    SELECT code FROM enabled_locales WHERE is_enabled = 1 AND is_default = 0
  `).all();

    const targetLocales = targetLocale
        ? [targetLocale]
        : ((locales.results || []) as { code: string }[]).map(l => l.code);

    // Get default locale
    const defaultLocale = await c.env.DB.prepare(`
    SELECT code FROM enabled_locales WHERE is_default = 1 LIMIT 1
  `).first<{ code: string }>();
    const sourceLocale = defaultLocale?.code || 'es';

    let queued = 0;
    for (const locale of targetLocales) {
        const queueId = generateId('tq');
        await c.env.DB.prepare(`
      INSERT INTO translation_queue (id, content_id, content_type, source_locale, target_locale, status, priority)
      VALUES (?, ?, 'post', ?, ?, 'pending', 10)
      ON CONFLICT DO NOTHING
    `).bind(queueId, contentId, sourceLocale, locale).run();
        queued++;
    }

    return c.json({
        success: true,
        data: { queued, contentId },
    });
});

/**
 * GET /api/translate/content/:id
 * Get all translations for a content item
 */
autoTranslate.get('/content/:id', async (c) => {
    const contentId = c.req.param('id');

    const translations = await c.env.DB.prepare(`
    SELECT * FROM content_translations WHERE content_id = ?
  `).bind(contentId).all();

    return c.json({ success: true, data: translations.results || [] });
});

export { autoTranslate as autoTranslateRoutes };
