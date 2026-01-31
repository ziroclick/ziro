// src/lib/features/index.ts
/**
 * ZIRO 3.0 Feature Flag System
 * 
 * Sistema para habilitar/deshabilitar features sin deploy.
 * Soporta overrides desde:
 * 1. Cloudflare Dashboard (FEATURES_KV en KV namespace)
 * 2. Environment variables (FEATURES env var)
 * 3. Código (FEATURES constante - default)
 */

import type { Context } from 'hono';

// Tipos
export interface FeatureConfig {
  enabled: boolean;
  version: string;
  dependsOn?: string[];
  rollout?: number; // percentage 0-100
}

export interface FeatureStatus {
  enabled: boolean;
  version: string;
  source: 'kv' | 'env' | 'code';
}

// Feature flags base (defaults)
const FEATURES_BASE: Record<string, FeatureConfig> = {
  // P0 - Core Survival (always enabled by default)
  auth: { enabled: true, version: '3.0.0' },
  users: { enabled: true, version: '3.0.0' },
  sites: { enabled: true, version: '3.0.0' },
  content: { enabled: true, version: '3.0.0' },
  media: { enabled: true, version: '3.0.0' },
  
  // P1 - Business
  products: { enabled: false, version: '3.1.0' },
  marketplace: { enabled: false, version: '3.1.0', dependsOn: ['products'] },
  forms: { enabled: false, version: '3.1.0' },
  payments: { enabled: false, version: '3.1.0', dependsOn: ['users'] },
  
  // P2 - Engagement
  events: { enabled: false, version: '3.2.0' },
  newsletter: { enabled: false, version: '3.2.0' },
  comments: { enabled: false, version: '3.2.0', dependsOn: ['content'] },
  contact: { enabled: false, version: '3.2.0', dependsOn: ['forms'] },
  
  // P3 - Growth
  'ai-editor': { enabled: false, version: '3.3.0' },
  mcp: { enabled: false, version: '3.3.0' },
  social: { enabled: false, version: '3.3.0' },
  'bio-links': { enabled: false, version: '3.3.0' },
  templates: { enabled: false, version: '3.3.0' },
  microsites: { enabled: false, version: '3.3.0', dependsOn: ['sites', 'templates'] },
  
  // P4 - Intelligence
  analytics: { enabled: false, version: '3.4.0' },
  seo: { enabled: false, version: '3.4.0' },
  search: { enabled: false, version: '3.4.0' },
  i18n: { enabled: false, version: '3.4.0', dependsOn: ['ai-editor'] },
  
  // P5 - Platform
  dashboard: { enabled: false, version: '3.5.0' },
  import: { enabled: false, version: '3.5.0' },
  'clone-design': { enabled: false, version: '3.5.0' },
  'qa-framework': { enabled: false, version: '3.5.0' },
};

export type FeatureName = keyof typeof FEATURES_BASE;

/**
 * Obtener configuración de feature (sin override)
 */
function getBaseFeature(feature: string): FeatureConfig | undefined {
  return FEATURES_BASE[feature];
}

/**
 * Check if a feature is enabled
 * Priority: KV → Environment → Code (base)
 */
export async function isFeatureEnabled(
  feature: string,
  c?: Context
): Promise<{ enabled: boolean; source: 'kv' | 'env' | 'code' }> {
  const baseConfig = getBaseFeature(feature);
  if (!baseConfig) {
    return { enabled: false, source: 'code' };
  }

  // 1. Check KV override (FEATURES_KV binding)
  if (c?.env?.FEATURES_KV) {
    try {
      const kvValue = await c.env.FEATURES_KV.get(`feature:${feature}`);
      if (kvValue !== null) {
        const enabled = kvValue === 'true' || kvValue === '1';
        return { enabled, source: 'kv' };
      }
    } catch {}
  }

  // 2. Check environment variable override
  if (c?.env?.FEATURES) {
    try {
      const envFeatures = JSON.parse(c.env.FEATURES);
      if (feature in envFeatures) {
        return { enabled: !!envFeatures[feature], source: 'env' };
      }
    } catch {}
  }

  // 3. Return base (code) value
  return { enabled: baseConfig.enabled, source: 'code' };
}

/**
 * Check if all dependencies are met
 */
export async function checkDependencies(
  feature: string,
  c?: Context
): Promise<{ ok: boolean; missing: string[] }> {
  const config = getBaseFeature(feature);
  if (!config || !config.dependsOn || config.dependsOn.length === 0) {
    return { ok: true, missing: [] };
  }

  const missing: string[] = [];
  for (const dep of config.dependsOn) {
    const { enabled } = await isFeatureEnabled(dep, c);
    if (!enabled) {
      missing.push(dep);
    }
  }

  return { ok: missing.length === 0, missing };
}

/**
 * Get all features status
 */
export async function getAllFeatures(
  c?: Context
): Promise<Record<string, FeatureStatus>> {
  const result: Record<string, FeatureStatus> = {};

  for (const [feature, config] of Object.entries(FEATURES_BASE)) {
    const { enabled, source } = await isFeatureEnabled(feature, c);
    result[feature] = {
      enabled,
      version: config.version,
      source,
    };
  }

  return result;
}

/**
 * Enable a feature (writes to KV - admin only)
 */
export async function enableFeature(
  feature: string,
  kv: KVNamespace
): Promise<boolean> {
  const config = getBaseFeature(feature);
  if (!config) return false;

  await kv.put(`feature:${feature}`, 'true');
  return true;
}

/**
 * Disable a feature (writes to KV - admin only)
 */
export async function disableFeature(
  feature: string,
  kv: KVNamespace
): Promise<boolean> {
  const config = getBaseFeature(feature);
  if (!config) return false;

  await kv.delete(`feature:${feature}`);
  return true;
}

/**
 * Get feature configuration (including dependencies)
 */
export async function getFeatureInfo(
  feature: string,
  c?: Context
): Promise<{
  config: FeatureConfig;
  status: FeatureStatus;
  dependenciesMet: boolean;
  missingDeps: string[];
} | null> {
  const config = getBaseFeature(feature);
  if (!config) return null;

  const { enabled, source } = await isFeatureEnabled(feature, c);
  const { ok: depsMet, missing } = await checkDependencies(feature, c);

  return {
    config,
    status: { enabled, version: config.version, source },
    dependenciesMet: depsMet,
    missingDeps: missing,
  };
}

/**
 * Middleware to inject feature flags into context
 */
export function featureFlagsMiddleware() {
  return async (c: Context, next: () => Promise<void>) => {
    const features = await getAllFeatures(c);
    c.set('features', features);
    await next();
  };
}
