/**
 * Feature Flags Routes - ZIRO 3.0
 * 
 * API para gestionar feature flags:
 * - GET /api/features - Lista todos los features
 * - GET /api/features/:name - Status de un feature
 * - POST /api/features/:name/enable - Habilita feature
 * - DELETE /api/features/:name/enable - Deshabilita feature
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { getAllFeatures, enableFeature, disableFeature, FEATURES_BASE } from '../lib/features';

const features = new Hono<{ Bindings: Env }>();

/**
 * GET /api/features
 * Get all feature flags status
 */
features.get('/', async (c) => {
  const result = await getAllFeatures(c);
  return c.json(result);
});

/**
 * GET /api/features/:name
 * Get single feature status
 */
features.get('/:name', async (c) => {
  const { name } = c.req.param();
  const feature = FEATURES_BASE[name];
  
  if (!feature) {
    return c.json({ error: 'Feature not found' }, 404);
  }
  
  return c.json({
    enabled: feature.enabled,
    version: feature.version,
  });
});

/**
 * POST /api/features/:name/enable
 * Enable a feature (admin only, requires KV binding)
 */
features.post('/:name/enable', async (c) => {
  const { name } = c.req.param();
  const kv = c.env.FEATURES_KV;
  
  if (!kv) {
    return c.json({ error: 'KV not configured' }, 400);
  }
  
  const success = await enableFeature(name, kv);
  return c.json({ success, feature: name });
});

/**
 * DELETE /api/features/:name/enable
 * Disable a feature (admin only, requires KV binding)
 */
features.delete('/:name/enable', async (c) => {
  const { name } = c.req.param();
  const kv = c.env.FEATURES_KV;
  
  if (!kv) {
    return c.json({ error: 'KV not configured' }, 400);
  }
  
  const success = await disableFeature(name, kv);
  return c.json({ success, feature: name });
});

export default features;
