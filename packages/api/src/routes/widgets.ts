/**
 * Widgets API Routes
 * Registry of available widgets and their schemas.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { WIDGET_REGISTRY } from '../data/widgets';

const widgets = new Hono<{ Bindings: Env }>();

/**
 * GET /api/widgets
 * List all available widgets definitions
 */
widgets.get('/', (c) => {
    return c.json({
        success: true,
        data: WIDGET_REGISTRY
    });
});

export default widgets;

