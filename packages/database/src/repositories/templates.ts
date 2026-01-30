/**
 * Templates Repository
 * Handles CRUD operations for the page template system.
 */

import type { D1Database } from '@cloudflare/workers-types';

export interface Template {
    id: string;
    organizationId: string | null;
    vertical: string | null;
    name: string;
    description: string | null;
    thumbnailUrl: string | null;
    content: any; // JSON ZiroNode[]
    category: string | null;
    isPremium: boolean;
    createdAt: string;
    updatedAt: string;
}

interface TemplateRow {
    id: string;
    organization_id: string | null;
    vertical: string | null;
    name: string;
    description: string | null;
    thumbnail_url: string | null;
    content: string;
    category: string | null;
    is_premium: number;
    created_at: string;
    updated_at: string;
}

export class TemplatesRepository {
    constructor(private db: D1Database) { }

    private mapRow(row: TemplateRow): Template {
        return {
            id: row.id,
            organizationId: row.organization_id,
            vertical: row.vertical,
            name: row.name,
            description: row.description,
            thumbnailUrl: row.thumbnail_url,
            content: row.content ? JSON.parse(row.content) : [],
            category: row.category,
            isPremium: row.is_premium === 1,
            createdAt: row.created_at,
            updatedAt: row.updated_at,
        };
    }

    /**
     * List templates with filters
     */
    async list(filters: {
        organizationId?: string | null,
        vertical?: string | undefined,
        category?: string | undefined,
        includeGlobal?: boolean
    } = {}): Promise<Template[]> {
        let query = 'SELECT * FROM templates WHERE 1=1';
        const params: any[] = [];

        if (filters.organizationId !== undefined) {
            if (filters.includeGlobal) {
                query += ' AND (organization_id = ? OR organization_id IS NULL)';
                params.push(filters.organizationId);
            } else {
                if (filters.organizationId === null) {
                    query += ' AND organization_id IS NULL';
                } else {
                    query += ' AND organization_id = ?';
                    params.push(filters.organizationId);
                }
            }
        }

        if (filters.vertical) {
            query += ' AND vertical = ?';
            params.push(filters.vertical);
        }

        if (filters.category) {
            query += ' AND category = ?';
            params.push(filters.category);
        }

        query += ' ORDER BY created_at DESC';

        const result = await this.db.prepare(query).bind(...params).all<TemplateRow>();
        return (result.results || []).map(row => this.mapRow(row));
    }

    /**
     * Find template by ID
     */
    async findById(id: string): Promise<Template | null> {
        const row = await this.db.prepare(
            'SELECT * FROM templates WHERE id = ?'
        ).bind(id).first<TemplateRow>();

        return row ? this.mapRow(row) : null;
    }

    /**
     * Create a new template
     */
    async create(template: Omit<Template, 'createdAt' | 'updatedAt'>): Promise<Template> {
        const id = template.id || `tpl_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
        const now = new Date().toISOString();

        await this.db.prepare(`
            INSERT INTO templates (
                id, organization_id, vertical, name, description, 
                thumbnail_url, content, category, is_premium, 
                created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            id,
            template.organizationId,
            template.vertical,
            template.name,
            template.description,
            template.thumbnailUrl,
            JSON.stringify(template.content),
            template.category,
            template.isPremium ? 1 : 0,
            now,
            now
        ).run();

        return {
            ...template,
            id,
            createdAt: now,
            updatedAt: now
        };
    }

    /**
     * Update an existing template
     */
    async update(id: string, updates: Partial<Omit<Template, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Template | null> {
        const existing = await this.findById(id);
        if (!existing) return null;

        const now = new Date().toISOString();
        const setClauses: string[] = [];
        const params: any[] = [];

        if (updates.organizationId !== undefined) {
            setClauses.push('organization_id = ?');
            params.push(updates.organizationId);
        }
        if (updates.vertical !== undefined) {
            setClauses.push('vertical = ?');
            params.push(updates.vertical);
        }
        if (updates.name !== undefined) {
            setClauses.push('name = ?');
            params.push(updates.name);
        }
        if (updates.description !== undefined) {
            setClauses.push('description = ?');
            params.push(updates.description);
        }
        if (updates.thumbnailUrl !== undefined) {
            setClauses.push('thumbnail_url = ?');
            params.push(updates.thumbnailUrl);
        }
        if (updates.content !== undefined) {
            setClauses.push('content = ?');
            params.push(JSON.stringify(updates.content));
        }
        if (updates.category !== undefined) {
            setClauses.push('category = ?');
            params.push(updates.category);
        }
        if (updates.isPremium !== undefined) {
            setClauses.push('is_premium = ?');
            params.push(updates.isPremium ? 1 : 0);
        }

        if (setClauses.length === 0) return existing;

        setClauses.push('updated_at = ?');
        params.push(now);
        params.push(id);

        const query = `UPDATE templates SET ${setClauses.join(', ')} WHERE id = ?`;
        await this.db.prepare(query).bind(...params).run();

        return this.findById(id);
    }

    /**
     * Delete a template
     */
    async delete(id: string): Promise<boolean> {
        const result = await this.db.prepare(
            'DELETE FROM templates WHERE id = ?'
        ).bind(id).run();

        return result.meta.changes > 0;
    }
}
