/**
 * ZIRO - Publish Routes
 * 
 * API endpoints for multi-platform publishing
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { ApiError } from '../middleware/error';
import { PlatformRegistry, checkPlatformReadiness } from '../services/platform-registry';
import type { VerticalBase, PublishJob, PlatformId } from '../types/verticals';
import '../adapters'; // Auto-register adapters

const publish = new Hono<{ Bindings: Env }>();

// =============================================================================
// GET /api/publish/platforms
// List available platforms and their status
// =============================================================================

publish.get('/platforms', requireAuth(), async (c) => {
    const userId = c.get('userId');
    const orgId = c.get('tenantId');

    // Get all platform info
    const platforms = PlatformRegistry.getAllPlatformInfo();

    // Get user's connections
    const connections = await c.env.DB.prepare(`
    SELECT platform_id, status, connected_at, platform_username
    FROM platform_configs
    WHERE organization_id = ? OR (organization_id IS NULL AND user_id = ?)
  `).bind(orgId || userId, userId).all();

    const connectionMap = new Map(
        (connections.results || []).map((c: any) => [c.platform_id, c])
    );

    // Enrich platforms with connection status
    const enrichedPlatforms = platforms.map(platform => ({
        ...platform,
        connected: connectionMap.has(platform!.id),
        connection: connectionMap.get(platform!.id) || null,
    }));

    return c.json({
        success: true,
        data: enrichedPlatforms,
    });
});

// =============================================================================
// GET /api/publish/platforms/:verticalType
// Get platforms that support a specific vertical type
// =============================================================================

publish.get('/platforms/:verticalType', requireAuth(), async (c) => {
    const verticalType = c.req.param('verticalType') as any;

    const adapters = PlatformRegistry.getForVertical(verticalType);

    return c.json({
        success: true,
        data: adapters.map(a => PlatformRegistry.getPlatformInfo(a.id)),
    });
});

// =============================================================================
// POST /api/publish/check
// Check if content is ready for publishing to specific platforms
// =============================================================================

publish.post('/check', requireAuth(), async (c) => {
    const { verticalId, verticalType, platforms } = await c.req.json<{
        verticalId: string;
        verticalType: string;
        platforms: PlatformId[];
    }>();

    const userId = c.get('userId');
    const orgId = c.get('tenantId');

    // Fetch the vertical data based on type
    let vertical: VerticalBase | null = null;

    if (verticalType === 'product') {
        const item = await c.env.DB.prepare(`
      SELECT * FROM catalog_items WHERE id = ?
    `).bind(verticalId).first();

        if (item) {
            vertical = {
                id: item.id as string,
                type: 'product',
                title: item.name as string,
                description: item.description as string || item.short_description as string || '',
                shortDescription: item.short_description as string,
                featuredImage: item.featured_image as string,
                gallery: JSON.parse((item.gallery as string) || '[]'),
                price: item.price as number,
                currency: item.currency as string,
                categories: JSON.parse((item.categories as string) || '[]'),
                tags: JSON.parse((item.tags as string) || '[]'),
                status: item.status as any,
                createdAt: item.created_at as string,
                updatedAt: item.updated_at as string,
                platformData: {},
            };
        }
    }
    // TODO: Add other vertical types (post, event, property)

    if (!vertical) {
        throw ApiError.notFound('Vertical not found');
    }

    // Get connections
    const connections = await c.env.DB.prepare(`
    SELECT * FROM platform_configs
    WHERE (organization_id = ? OR (organization_id IS NULL AND user_id = ?))
    AND platform_id IN (${platforms.map(() => '?').join(',')})
  `).bind(orgId || userId, userId, ...platforms).all();

    const connectionMap = new Map(
        (connections.results || []).map((c: any) => [c.platform_id, c])
    );

    // Check readiness for each platform
    const results = platforms.map(platformId => {
        const connection = connectionMap.get(platformId);
        const readiness = checkPlatformReadiness(vertical!, platformId, connection as any);

        return {
            platformId,
            ...readiness,
        };
    });

    return c.json({
        success: true,
        data: results,
    });
});

// =============================================================================
// POST /api/publish
// Publish content to one or more platforms
// =============================================================================

publish.post('/', requireAuth(), async (c) => {
    const { verticalId: _verticalId, verticalType: _verticalType, platforms, schedule } = await c.req.json<{
        verticalId: string;
        verticalType: string;
        platforms: PlatformId[];
        schedule?: string; // ISO date for scheduled publishing
    }>();

    // const _userId = c.get('userId');
    // const _orgId = c.get('tenantId');

    // TODO: Implement actual publishing
    // For now, return queued jobs

    const jobs = platforms.map(platformId => ({
        platform: platformId,
        status: schedule ? 'scheduled' : 'queued',
        jobId: `job-${crypto.randomUUID().slice(0, 8)}`,
        scheduledAt: schedule || null,
    }));

    return c.json({
        success: true,
        data: {
            message: 'Publishing jobs created',
            jobs,
        },
    });
});

// =============================================================================
// GET /api/publish/history/:verticalId
// Get publishing history for a vertical
// =============================================================================

publish.get('/history/:verticalId', requireAuth(), async (c) => {
    // const _verticalId = c.req.param('verticalId');

    // TODO: Query publish_queue table
    const history: PublishJob[] = [];

    return c.json({
        success: true,
        data: history,
    });
});

export { publish as publishRoutes };
