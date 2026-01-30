/**
 * Sites Repository
 * Handles multi-site subdomain support within organizations
 */

import type { D1Database } from '@cloudflare/workers-types';

export interface Site {
    id: string;
    organizationId: string;
    domain: string;
    primaryLanguage: string;
    siteType: 'main' | 'biblioteca' | 'landing' | 'blog';
    name: string | null;
    subdomain: string | null;
    navConfig: Record<string, any>;
    themeConfig: Record<string, any>;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

interface SiteRow {
    id: string;
    organization_id: string;
    domain: string;
    primary_language: string;
    site_type: string;
    name: string | null;
    subdomain: string | null;
    nav_config: string;
    theme_config: string;
    is_active: number;
    created_at: string;
    updated_at: string;
}

export class SitesRepository {
    constructor(private db: D1Database) { }

    private mapRow(row: SiteRow): Site {
        return {
            id: row.id,
            organizationId: row.organization_id,
            domain: row.domain,
            primaryLanguage: row.primary_language,
            siteType: row.site_type as Site['siteType'],
            name: row.name,
            subdomain: row.subdomain,
            navConfig: row.nav_config ? JSON.parse(row.nav_config) : {},
            themeConfig: row.theme_config ? JSON.parse(row.theme_config) : {},
            isActive: row.is_active === 1,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    /**
     * Find site by exact domain match
     * Used for tenant resolution
     */
    async findByDomain(domain: string): Promise<Site | null> {
        const row = await this.db.prepare(
            `SELECT * FROM sites WHERE domain = ? AND is_active = 1`
        ).bind(domain).first<SiteRow>();

        return row ? this.mapRow(row) : null;
    }

    /**
     * Find site by organization and subdomain
     * Used when subdomain is extracted from request
     */
    async findByOrgAndSubdomain(orgId: string, subdomain: string): Promise<Site | null> {
        const row = await this.db.prepare(
            `SELECT * FROM sites WHERE organization_id = ? AND subdomain = ? AND is_active = 1`
        ).bind(orgId, subdomain).first<SiteRow>();

        return row ? this.mapRow(row) : null;
    }

    /**
     * List all sites for an organization
     */
    async listByOrg(orgId: string): Promise<Site[]> {
        const result = await this.db.prepare(
            `SELECT * FROM sites WHERE organization_id = ? ORDER BY site_type, created_at`
        ).bind(orgId).all<SiteRow>();

        return (result.results || []).map(row => this.mapRow(row));
    }

    /**
     * Find main site for an organization
     */
    async findMainSite(orgId: string): Promise<Site | null> {
        const row = await this.db.prepare(
            `SELECT * FROM sites WHERE organization_id = ? AND site_type = 'main' AND is_active = 1`
        ).bind(orgId).first<SiteRow>();

        return row ? this.mapRow(row) : null;
    }

    /**
     * Create a new site
     */
    async create(site: Omit<Site, 'createdAt' | 'updatedAt'>): Promise<Site> {
        const id = site.id || `site_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
        const now = new Date().toISOString();

        await this.db.prepare(`
      INSERT INTO sites (id, organization_id, domain, primary_language, site_type, name, subdomain, nav_config, theme_config, is_active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            id,
            site.organizationId,
            site.domain,
            site.primaryLanguage,
            site.siteType,
            site.name,
            site.subdomain,
            JSON.stringify(site.navConfig),
            JSON.stringify(site.themeConfig),
            site.isActive ? 1 : 0,
            now,
            now
        ).run();

        return { ...site, id, createdAt: now, updatedAt: now };
    }

    /**
     * Update a site
     */
    async update(id: string, updates: Partial<Omit<Site, 'id' | 'createdAt'>>): Promise<Site | null> {
        const existing = await this.db.prepare(`SELECT * FROM sites WHERE id = ?`).bind(id).first<SiteRow>();
        if (!existing) return null;

        const now = new Date().toISOString();
        const site = this.mapRow(existing);
        const updated = { ...site, ...updates, updatedAt: now };

        await this.db.prepare(`
      UPDATE sites SET
        domain = ?, primary_language = ?, site_type = ?, name = ?, subdomain = ?,
        nav_config = ?, theme_config = ?, is_active = ?, updated_at = ?
      WHERE id = ?
    `).bind(
            updated.domain,
            updated.primaryLanguage,
            updated.siteType,
            updated.name,
            updated.subdomain,
            JSON.stringify(updated.navConfig),
            JSON.stringify(updated.themeConfig),
            updated.isActive ? 1 : 0,
            now,
            id
        ).run();

        return updated;
    }
}
