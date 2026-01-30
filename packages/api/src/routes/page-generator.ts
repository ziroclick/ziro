/**
 * Page Generator Routes
 * 
 * API endpoints for AI-powered page generation with verticals.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PostsRepository } from '@ziro/database';
import { requireAuth } from '../middleware/auth';
import { resolveTenant } from '../middleware/tenant';
import {
    AIPageGenerator,
    getVerticals,
    getVertical,
    type VerticalId,
    type PageType,
    type StylePreset,
} from '../services/page-generator';

export const pageGeneratorRoutes = new Hono<{ Bindings: Env }>();

/**
 * GET /api/page-generator/verticals
 * List available verticals for page generation
 */
pageGeneratorRoutes.get('/verticals', async (c) => {
    const verticals = getVerticals();
    return c.json({
        success: true,
        data: verticals,
    });
});

/**
 * GET /api/page-generator/verticals/:id
 * Get specific vertical details
 */
pageGeneratorRoutes.get('/verticals/:id', async (c) => {
    const id = c.req.param('id') as VerticalId;
    const vertical = getVertical(id);

    if (!vertical) {
        return c.json({ success: false, error: 'Vertical not found' }, 404);
    }

    return c.json({
        success: true,
        data: vertical,
    });
});

/**
 * POST /api/page-generator/generate
 * Generate a page using AI
 */
pageGeneratorRoutes.post('/generate', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');
    const userId = c.get('userId');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    const body = await c.req.json<{
        vertical: VerticalId;
        pageType: PageType;
        style: StylePreset;
        businessName: string;
        businessDescription?: string;
        primaryColor?: string;
        includeElements?: string[];
        saveAsDraft?: boolean;
    }>();

    if (!body.vertical || !body.pageType || !body.style || !body.businessName) {
        return c.json({
            success: false,
            error: 'vertical, pageType, style, and businessName are required',
        }, 400);
    }

    try {
        const generator = new AIPageGenerator(c.env);
        const generatedPage = await generator.generatePage({
            vertical: body.vertical,
            pageType: body.pageType,
            style: body.style,
            businessName: body.businessName,
            ...(body.businessDescription && { businessDescription: body.businessDescription }),
            ...(body.primaryColor && { primaryColor: body.primaryColor }),
            ...(body.includeElements && { includeElements: body.includeElements as any }),
        });

        // Optionally save as draft
        if (body.saveAsDraft) {
            const postsRepo = new PostsRepository(c.env.DB);
            const page = await postsRepo.create({
                type: 'page',
                title: generatedPage.title,
                slug: generatedPage.slug,
                content: generatedPage.content,
                status: 'draft',
                authorId: userId,
                organizationId: tenantId,
            });

            // Update with vertical and ai_generated columns
            await c.env.DB.prepare(`
                UPDATE posts SET vertical = ?, ai_generated = 1 WHERE id = ?
            `).bind(body.vertical, page.id).run();

            return c.json({
                success: true,
                data: {
                    ...generatedPage,
                    saved: true,
                    pageId: page.id,
                },
            });
        }

        return c.json({
            success: true,
            data: {
                ...generatedPage,
                saved: false,
            },
        });
    } catch (error: any) {
        console.error('Page generation error:', error);
        return c.json({
            success: false,
            error: error.message || 'Failed to generate page',
        }, 500);
    }
});

/**
 * POST /api/page-generator/section
 * Generate a single section
 */
pageGeneratorRoutes.post('/section', requireAuth(), resolveTenant(), async (c) => {
    const body = await c.req.json<{
        sectionType: 'hero' | 'features' | 'cta' | 'testimonials' | 'pricing';
        vertical: VerticalId;
        businessName: string;
        style: StylePreset;
    }>();

    if (!body.sectionType || !body.vertical || !body.businessName || !body.style) {
        return c.json({
            success: false,
            error: 'sectionType, vertical, businessName, and style are required',
        }, 400);
    }

    try {
        const generator = new AIPageGenerator(c.env);
        const section = await generator.generateSection(body.sectionType, {
            vertical: body.vertical,
            businessName: body.businessName,
            style: body.style,
        });

        return c.json({
            success: true,
            data: section,
        });
    } catch (error: any) {
        return c.json({
            success: false,
            error: error.message || 'Failed to generate section',
        }, 500);
    }
});

/**
 * POST /api/page-generator/chat
 * Chat-based page generation (MCP-like interface)
 */
pageGeneratorRoutes.post('/chat', requireAuth(), resolveTenant(), async (c) => {
    const tenantId = c.get('tenantId');

    if (!tenantId) {
        return c.json({ success: false, error: 'Tenant not found' }, 400);
    }

    const body = await c.req.json<{
        message: string;
        context?: {
            vertical?: VerticalId;
            currentPage?: string;
        };
    }>();

    if (!body.message) {
        return c.json({ success: false, error: 'message is required' }, 400);
    }

    try {
        // Use Workers AI to understand the request
        if (c.env.AI) {
            const prompt = `You are a web design assistant for ZIRO CMS.
User request: "${body.message}"
${body.context?.vertical ? `Context: Building for ${body.context.vertical} industry` : ''}

Analyze the request and respond with a JSON object:
{
  "action": "generate_page" | "generate_section" | "suggest" | "clarify",
  "parameters": {
    "pageType": "home" | "about" | "services" | "contact" | ... (if applicable),
    "sectionType": "hero" | "features" | "cta" | ... (if applicable),
    "elements": ["hero", "features", ...] (if generating page),
    "style": "modern" | "minimal" | "bold" | "elegant" (if applicable)
  },
  "response": "Human-readable response to user"
}`;

            const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
                messages: [{ role: 'user', content: prompt }],
                max_tokens: 500,
            }) as { response?: string };

            try {
                const cleanJson = (response.response || '{}')
                    .replace(/```json/g, '')
                    .replace(/```/g, '')
                    .trim();
                const parsed = JSON.parse(cleanJson);

                return c.json({
                    success: true,
                    data: parsed,
                });
            } catch {
                return c.json({
                    success: true,
                    data: {
                        action: 'clarify',
                        response: 'No pude entender tu solicitud. ¿Podrías ser más específico sobre qué tipo de página quieres crear?',
                    },
                });
            }
        }

        // Fallback without AI
        return c.json({
            success: true,
            data: {
                action: 'suggest',
                response: 'AI no disponible. Usa /generate con los parámetros directamente.',
            },
        });
    } catch (error: any) {
        return c.json({
            success: false,
            error: error.message || 'Chat processing failed',
        }, 500);
    }
});
