/**
 * Activity Logs Routes
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { ActivityLogger } from '@ziro/database';
import { requireAuth, requireRole } from '../middleware/auth';
// import { resolveTenant } from '../middleware/tenant';

const activity = new Hono<{ Bindings: Env }>();

/**
 * GET /api/activity
 * List activity logs for the organization
 */
activity.get('/', requireAuth(), requireRole(['admin']), async (c) => {
    const tenantId = c.get('tenantId');
    if (!tenantId) {
        return c.json({ error: 'Tenant context required' }, 400);
    }

    const limit = parseInt(c.req.query('limit') || '50');
    const logger = new ActivityLogger(c.env.DB);
    const logs = await logger.list(tenantId, limit);

    return c.json({
        success: true,
        data: logs,
    });
});

export { activity as activityRoutes };
