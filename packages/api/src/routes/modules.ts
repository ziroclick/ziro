/**
 * Modules API Routes
 * Enable/disable features per tenant
 */

import { Hono } from 'hono';

interface Env {
  DB: D1Database;
  KV: KVNamespace;
  JWT_SECRET: string;
}

const app = new Hono<{ Bindings: Env }>();

// Module definition type
interface ModuleDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  alwaysEnabled?: boolean;
}

// Available modules
const AVAILABLE_MODULES: Record<string, ModuleDefinition> = {
  catalog: {
    id: 'catalog',
    name: 'Catalog',
    description: 'Display products and services with filters',
    icon: 'Package',
    category: 'content',
  },
  events: {
    id: 'events',
    name: 'Events',
    description: 'Event calendar with registrations',
    icon: 'Calendar',
    category: 'content',
  },
  social: {
    id: 'social',
    name: 'Social Publishing',
    description: 'Publish to social media platforms',
    icon: 'Share2',
    category: 'marketing',
  },
  blog: {
    id: 'blog',
    name: 'Blog',
    description: 'Blog posts and articles',
    icon: 'FileText',
    category: 'content',
    alwaysEnabled: true, // Core feature
  },
  seo: {
    id: 'seo',
    name: 'SEO Tools',
    description: 'Search engine optimization',
    icon: 'Search',
    category: 'marketing',
  },
  analytics: {
    id: 'analytics',
    name: 'Analytics',
    description: 'Traffic and engagement insights',
    icon: 'BarChart3',
    category: 'insights',
  },
  comments: {
    id: 'comments',
    name: 'Comments',
    description: 'User comments on posts',
    icon: 'MessageSquare',
    category: 'engagement',
  },
  newsletter: {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Email subscriptions and campaigns',
    icon: 'Mail',
    category: 'marketing',
  },
  ai: {
    id: 'ai',
    name: 'AI Assistant',
    description: 'AI-powered content generation',
    icon: 'Sparkles',
    category: 'tools',
  },
};

type ModuleId = keyof typeof AVAILABLE_MODULES;

// Initialize tables
async function initTables(db: D1Database) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tenant_modules (
      tenant_id TEXT NOT NULL,
      module_id TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      settings TEXT DEFAULT '{}',
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (tenant_id, module_id)
    );
  `);
}

// Get tenant ID from context (for multi-tenant support)
function getTenantId(_c: { get: (key: string) => unknown }): string {
  // TODO: Implement multi-tenant support - for now use default
  return 'default';
}

/**
 * GET /api/modules
 * List all available modules with their status
 */
app.get('/', async (c) => {
  try {
    await initTables(c.env.DB);
    const tenantId = getTenantId(c);
    
    // Get tenant's module settings
    const tenantModules = await c.env.DB.prepare(`
      SELECT module_id, enabled, settings
      FROM tenant_modules
      WHERE tenant_id = ?
    `).bind(tenantId).all<{ module_id: string; enabled: number; settings: string }>();
    
    const enabledMap = new Map(
      (tenantModules.results || []).map(m => [m.module_id, { enabled: m.enabled === 1, settings: JSON.parse(m.settings) }])
    );
    
    // Build response with all modules
    const modules = Object.entries(AVAILABLE_MODULES).map(([id, module]) => {
      const tenantData = enabledMap.get(id);
      return {
        ...module,
        enabled: module.alwaysEnabled || tenantData?.enabled || false,
        settings: tenantData?.settings || {},
        canDisable: !module.alwaysEnabled,
      };
    });
    
    return c.json({
      success: true,
      modules,
      categories: [
        { id: 'content', name: 'Content', description: 'Content management features' },
        { id: 'marketing', name: 'Marketing', description: 'Marketing and outreach' },
        { id: 'engagement', name: 'Engagement', description: 'User engagement features' },
        { id: 'insights', name: 'Insights', description: 'Analytics and reporting' },
        { id: 'tools', name: 'Tools', description: 'Productivity tools' },
      ],
    });
  } catch (error) {
    console.error('Get modules error:', error);
    return c.json({ success: false, error: 'Failed to fetch modules' }, 500);
  }
});

/**
 * PUT /api/modules/:moduleId
 * Enable/disable a module
 */
app.put('/:moduleId', async (c) => {
  const moduleId = c.req.param('moduleId') as ModuleId;
  const { enabled, settings } = await c.req.json<{ enabled?: boolean; settings?: Record<string, unknown> }>();
  
  if (!AVAILABLE_MODULES[moduleId]) {
    return c.json({ success: false, error: 'Module not found' }, 404);
  }
  
  const module = AVAILABLE_MODULES[moduleId];
  if (module.alwaysEnabled && enabled === false) {
    return c.json({ success: false, error: 'This module cannot be disabled' }, 400);
  }
  
  try {
    await initTables(c.env.DB);
    const tenantId = getTenantId(c);
    
    // Upsert module settings
    await c.env.DB.prepare(`
      INSERT INTO tenant_modules (tenant_id, module_id, enabled, settings, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT (tenant_id, module_id)
      DO UPDATE SET enabled = ?, settings = ?, updated_at = ?
    `).bind(
      tenantId,
      moduleId,
      enabled !== undefined ? (enabled ? 1 : 0) : 1,
      JSON.stringify(settings || {}),
      new Date().toISOString(),
      enabled !== undefined ? (enabled ? 1 : 0) : 1,
      JSON.stringify(settings || {}),
      new Date().toISOString()
    ).run();
    
    return c.json({
      success: true,
      message: `Module ${module.name} ${enabled ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    console.error('Update module error:', error);
    return c.json({ success: false, error: 'Failed to update module' }, 500);
  }
});

/**
 * POST /api/modules/bulk
 * Update multiple modules at once
 */
app.post('/bulk', async (c) => {
  const { modules } = await c.req.json<{ modules: Array<{ id: ModuleId; enabled: boolean }> }>();
  
  if (!Array.isArray(modules)) {
    return c.json({ success: false, error: 'Invalid request' }, 400);
  }
  
  try {
    await initTables(c.env.DB);
    const tenantId = getTenantId(c);
    
    for (const mod of modules) {
      const moduleDef = AVAILABLE_MODULES[mod.id];
      if (!moduleDef) continue;
      if (moduleDef.alwaysEnabled && !mod.enabled) continue;
      
      await c.env.DB.prepare(`
        INSERT INTO tenant_modules (tenant_id, module_id, enabled, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT (tenant_id, module_id)
        DO UPDATE SET enabled = ?, updated_at = ?
      `).bind(
        tenantId,
        mod.id,
        mod.enabled ? 1 : 0,
        new Date().toISOString(),
        mod.enabled ? 1 : 0,
        new Date().toISOString()
      ).run();
    }
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Bulk update error:', error);
    return c.json({ success: false, error: 'Failed to update modules' }, 500);
  }
});

/**
 * GET /api/modules/check/:moduleId
 * Quick check if a module is enabled (for frontend guards)
 */
app.get('/check/:moduleId', async (c) => {
  const moduleId = c.req.param('moduleId') as ModuleId;
  
  if (!AVAILABLE_MODULES[moduleId]) {
    return c.json({ enabled: false }, 404);
  }
  
  const module = AVAILABLE_MODULES[moduleId];
  
  if (module.alwaysEnabled) {
    return c.json({ enabled: true });
  }
  
  try {
    await initTables(c.env.DB);
    const tenantId = getTenantId(c);
    
    const result = await c.env.DB.prepare(`
      SELECT enabled FROM tenant_modules
      WHERE tenant_id = ? AND module_id = ?
    `).bind(tenantId, moduleId).first<{ enabled: number }>();
    
    return c.json({ enabled: result?.enabled === 1 });
  } catch {
    return c.json({ enabled: false });
  }
});

export const modulesRoutes = app;
