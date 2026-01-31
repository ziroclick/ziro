import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { isFeatureEnabled, getAllFeatures, enableFeature, disableFeature } from '../lib/features';
import type { Env } from '@ziro/types';

// Route: GET /api/features - Get all feature flags status
const featuresRoute = createRoute({
  method: 'get',
  path: '/api/features',
  tags: ['Features'],
  summary: 'Get all feature flags status',
  responses: {
    200: {
      description: 'All features status',
      content: {
        'application/json': {
          schema: z.record(z.object({
            enabled: z.boolean(),
            version: z.string(),
            source: z.enum(['kv', 'env', 'code']),
          })),
        },
      },
    },
  },
});

// Route: GET /api/features/{name} - Get single feature status
const featureRoute = createRoute({
  method: 'get',
  path: '/api/features/{name}',
  tags: ['Features'],
  summary: 'Get single feature flag status',
  request: {
    params: z.object({
      name: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Feature status',
      content: {
        'application/json': {
          schema: z.object({
            enabled: z.boolean(),
            version: z.string(),
            source: z.enum(['kv', 'env', 'code']),
          }),
        },
      },
    },
    404: {
      description: 'Feature not found',
    },
  },
});

// Route: POST /api/features/{name}/enable - Enable a feature (admin)
const enableFeatureRoute = createRoute({
  method: 'post',
  path: '/api/features/{name}/enable',
  tags: ['Features'],
  summary: 'Enable a feature flag (admin only)',
  request: {
    params: z.object({
      name: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Feature enabled',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            feature: z.string(),
          }),
        },
      },
    },
    400: {
      description: 'Failed to enable',
    },
  },
});

// Route: DELETE /api/features/{name}/enable - Disable a feature (admin)
const disableFeatureRoute = createRoute({
  method: 'delete',
  path: '/api/features/{name}/enable',
  tags: ['Features'],
  summary: 'Disable a feature flag (admin only)',
  request: {
    params: z.object({
      name: z.string(),
    }),
  },
  responses: {
    200: {
      description: 'Feature disabled',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            feature: z.string(),
          }),
        },
      },
    },
    400: {
      description: 'Failed to disable',
    },
  },
});

export const featuresApp = new OpenAPIHono<{ Bindings: Env }>();

// GET /api/features - All features status
featuresApp.openapi(featuresRoute, async (c) => {
  const features = await getAllFeatures(c);
  return c.json(features);
});

// GET /api/features/:name - Single feature status
featuresApp.openapi(featureRoute, async (c) => {
  const { name } = c.req.param();
  const { enabled, source } = await isFeatureEnabled(name, c);
  
  if (source === 'code' && !['auth', 'users', 'sites', 'content', 'media'].includes(name)) {
    return c.json({ error: 'Feature not found' }, 404);
  }
  
  return c.json({ enabled, source, version: '3.0.0' });
});

// POST /api/features/:name/enable - Enable feature
featuresApp.openapi(enableFeatureRoute, async (c) => {
  const { name } = c.req.param();
  const kv = c.env.FEATURES_KV;
  
  if (!kv) {
    return c.json({ success: false, error: 'KV not configured' }, 400);
  }
  
  const success = await enableFeature(name, kv);
  return c.json({ success, feature: name });
});

// DELETE /api/features/:name/enable - Disable feature
featuresApp.openapi(disableFeatureRoute, async (c) => {
  const { name } = c.req.param();
  const kv = c.env.FEATURES_KV;
  
  if (!kv) {
    return c.json({ success: false, error: 'KV not configured' }, 400);
  }
  
  const success = await disableFeature(name, kv);
  return c.json({ success, feature: name });
});
