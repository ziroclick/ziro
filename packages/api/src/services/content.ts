/**
 * ZIRO API - Content Service
 * Unified service for all content types: posts, pages, events, products
 * 
 * KISS: One service, one responsibility - managing content
 */

import { BaseService, type ServiceContext } from './base';
import { RevisionsService } from './revisions';
import type {
    CreateContentInput,
    UpdateContentInput,
    ContentType,
    ContentStatus
} from '../schemas/content';

/**
 * Content entity (unified post/page/event/product)
 */
export interface Content {
    id: string;
    type: ContentType;
    slug: string;
    title: string;
    content: string; // JSON string
    excerpt: string | null;
    status: ContentStatus;
    authorId: string;
    featuredImage: string | null;
    template: string | null;
    parentId: string | null;
    menuOrder: number;
    publishedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

/**
 * Content filters for listing
 */
export interface ContentFilters {
    type?: ContentType;
    status?: ContentStatus;
    authorId?: string;
    parentId?: string | null;
    search?: string;
}

/**
 * Pagination options
 */
export interface PaginationOptions {
    page?: number;
    perPage?: number;
    orderBy?: 'createdAt' | 'updatedAt' | 'publishedAt' | 'title' | 'menuOrder';
    order?: 'asc' | 'desc';
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
}

/**
 * Unified Content Service
 * Handles all content operations with tenant isolation
 */
export class ContentService extends BaseService {
    constructor(ctx: ServiceContext) {
        super(ctx);
    }

    /**
     * Create content
     */
    async create(input: CreateContentInput): Promise<Content> {
        const id = this.generateId('cnt');
        const timestamp = this.now();
        const type = input.type || 'post';

        // Generate slug from title if not provided
        let slug = input.slug || this.slugify(input.title);
        slug = await this.ensureUniqueSlug(slug, type);

        const contentJson = JSON.stringify(input.content || []);
        const publishedAt = input.status === 'published' ? timestamp : null;

        // Include organization_id for multi-tenant isolation
        await this.db.prepare(`
      INSERT INTO posts 
      (id, type, slug, title, content, excerpt, status, author_id, featured_image, 
       template, parent_id, menu_order, organization_id, created_at, updated_at, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            id,
            type,
            slug,
            input.title,
            contentJson,
            input.excerpt || null,
            input.status || 'draft',
            this.userId,
            input.featuredImage || null,
            input.template || null,
            input.parentId || null,
            input.menuOrder || 0,
            this.tenantId, // Multi-tenant
            timestamp,
            timestamp,
            publishedAt
        ).run();

        const created = await this.findById(id);
        if (!created) throw new Error('Failed to create content');

        return created;
    }

    /**
     * Find by ID (with tenant isolation)
     */
    async findById(id: string): Promise<Content | null> {
        // Always require tenant context - no bypass allowed
        if (!this.tenantId) {
            throw new Error('Tenant context required for content access');
        }

        const query = 'SELECT * FROM posts WHERE id = ? AND organization_id = ?';
        const result = await this.db.prepare(query).bind(id, this.tenantId).first<Record<string, unknown>>();

        return result ? this.mapContent(result) : null;
    }

    /**
     * Find by slug and type (with tenant isolation)
     */
    async findBySlug(slug: string, type: ContentType = 'post'): Promise<Content | null> {
        // Always require tenant context - no bypass allowed
        if (!this.tenantId) {
            throw new Error('Tenant context required for content access');
        }

        const query = 'SELECT * FROM posts WHERE slug = ? AND type = ? AND organization_id = ?';
        const result = await this.db.prepare(query).bind(slug, type, this.tenantId).first<Record<string, unknown>>();

        return result ? this.mapContent(result) : null;
    }

    /**
     * List content with filters and pagination
     */
    async list(
        filters: ContentFilters = {},
        pagination: PaginationOptions = {}
    ): Promise<{ data: Content[]; meta: PaginationMeta }> {
        const page = pagination.page || 1;
        const perPage = Math.min(pagination.perPage || 20, 100);
        const orderBy = pagination.orderBy || 'createdAt';
        const order = pagination.order || 'desc';
        const offset = (page - 1) * perPage;

        // Build WHERE clause
        const conditions: string[] = [];
        const values: unknown[] = [];

        // Multi-tenant isolation
        if (this.tenantId) {
            conditions.push('organization_id = ?');
            values.push(this.tenantId);
        }

        if (filters.type) {
            conditions.push('type = ?');
            values.push(filters.type);
        }
        if (filters.status) {
            conditions.push('status = ?');
            values.push(filters.status);
        }
        if (filters.authorId) {
            conditions.push('author_id = ?');
            values.push(filters.authorId);
        }
        if (filters.parentId !== undefined) {
            conditions.push(filters.parentId === null ? 'parent_id IS NULL' : 'parent_id = ?');
            if (filters.parentId !== null) values.push(filters.parentId);
        }
        if (filters.search) {
            conditions.push('(title LIKE ? OR excerpt LIKE ?)');
            values.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        // Map orderBy to snake_case
        const orderColumn = this.toSnakeCase(orderBy);
        const orderClause = `ORDER BY ${orderColumn} ${order.toUpperCase()}`;

        // Count total
        const countResult = await this.db.prepare(`
      SELECT COUNT(*) as count FROM posts ${whereClause}
    `).bind(...values).first<{ count: number }>();

        const total = countResult?.count || 0;

        // Get content
        const result = await this.db.prepare(`
      SELECT * FROM posts ${whereClause} ${orderClause} LIMIT ? OFFSET ?
    `).bind(...values, perPage, offset).all<Record<string, unknown>>();

        const data = (result.results || []).map(row => this.mapContent(row));

        return {
            data,
            meta: {
                page,
                perPage,
                total,
                totalPages: Math.ceil(total / perPage),
            },
        };
    }

    /**
     * List published content (public API)
     */
    async listPublished(
        type: ContentType = 'post',
        pagination: PaginationOptions = {}
    ): Promise<{ data: Content[]; meta: PaginationMeta }> {
        return this.list(
            { type, status: 'published' },
            { ...pagination, orderBy: 'publishedAt', order: 'desc' }
        );
    }

    /**
     * Update content
     */
    async update(id: string, input: UpdateContentInput): Promise<Content | null> {
        const existing = await this.findById(id);
        if (!existing) return null;

        // Create revision of previous state
        try {
            const revisionService = new RevisionsService({
                db: this.db,
                userId: this.userId,
                tenantId: this.tenantId
            });
            await revisionService.create(existing, 'Pre-update backup');
        } catch (err) {
            console.error('Failed to create revision:', err);
        }

        const updates: string[] = [];
        const values: unknown[] = [];

        if (input.slug !== undefined) {
            const slug = await this.ensureUniqueSlug(input.slug, existing.type, id);
            updates.push('slug = ?');
            values.push(slug);
        }
        if (input.title !== undefined) {
            updates.push('title = ?');
            values.push(input.title);
        }
        if (input.content !== undefined) {
            updates.push('content = ?');
            values.push(JSON.stringify(input.content));
        }
        if (input.excerpt !== undefined) {
            updates.push('excerpt = ?');
            values.push(input.excerpt);
        }
        if (input.status !== undefined) {
            updates.push('status = ?');
            values.push(input.status);

            // Auto-set publishedAt when publishing
            if (input.status === 'published' && !existing.publishedAt) {
                updates.push('published_at = ?');
                values.push(this.now());
            }
        }
        if (input.featuredImage !== undefined) {
            updates.push('featured_image = ?');
            values.push(input.featuredImage);
        }
        if (input.template !== undefined) {
            updates.push('template = ?');
            values.push(input.template);
        }
        if (input.parentId !== undefined) {
            updates.push('parent_id = ?');
            values.push(input.parentId);
        }
        if (input.menuOrder !== undefined) {
            updates.push('menu_order = ?');
            values.push(input.menuOrder);
        }

        if (updates.length === 0) return existing;

        updates.push('updated_at = ?');
        values.push(this.now());
        values.push(id);

        await this.db.prepare(`
      UPDATE posts SET ${updates.join(', ')} WHERE id = ?
    `).bind(...values).run();

        return this.findById(id);
    }

    /**
     * Delete content
     */
    async delete(id: string, permanent = false): Promise<boolean> {
        if (permanent) {
            const result = await this.db.prepare(
                'DELETE FROM posts WHERE id = ?'
            ).bind(id).run();
            return result.meta.changes > 0;
        }

        // Move to trash
        const result = await this.db.prepare(
            'UPDATE posts SET status = ?, updated_at = ? WHERE id = ?'
        ).bind('trash', this.now(), id).run();

        return result.meta.changes > 0;
    }

    /**
     * Restore from trash
     */
    async restore(id: string): Promise<Content | null> {
        await this.db.prepare(
            'UPDATE posts SET status = ?, updated_at = ? WHERE id = ? AND status = ?'
        ).bind('draft', this.now(), id, 'trash').run();

        return this.findById(id);
    }

    /**
     * Bulk delete
     */
    async bulkDelete(ids: string[], permanent = false): Promise<{ deleted: number }> {
        let deleted = 0;
        for (const id of ids) {
            const success = await this.delete(id, permanent);
            if (success) deleted++;
        }
        return { deleted };
    }

    /**
     * Bulk update status
     */
    async bulkUpdateStatus(ids: string[], status: ContentStatus): Promise<{ updated: number }> {
        let updated = 0;
        for (const id of ids) {
            const result = await this.update(id, { status });
            if (result) updated++;
        }
        return { updated };
    }

    /**
     * Duplicate content
     */
    async duplicate(id: string): Promise<Content | null> {
        const existing = await this.findById(id);
        if (!existing) return null;

        return this.create({
            type: existing.type,
            title: `${existing.title} (Copy)`,
            content: JSON.parse(existing.content || '[]'),
            excerpt: existing.excerpt || undefined,
            status: 'draft',
            featuredImage: existing.featuredImage || undefined,
            template: existing.template || undefined,
            parentId: existing.parentId || undefined,
            menuOrder: existing.menuOrder,
        });
    }

    /**
     * Get content tree (for pages hierarchy)
     */
    async getTree(type: ContentType = 'page'): Promise<Content[]> {
        const { data } = await this.list(
            { type },
            { orderBy: 'menuOrder', order: 'asc' }
        );
        return data;
    }

    // === Private Helpers ===

    private async ensureUniqueSlug(slug: string, type: ContentType, excludeId?: string): Promise<string> {
        let finalSlug = slug;
        let counter = 1;

        while (true) {
            const query = excludeId
                ? 'SELECT 1 FROM posts WHERE slug = ? AND type = ? AND id != ? LIMIT 1'
                : 'SELECT 1 FROM posts WHERE slug = ? AND type = ? LIMIT 1';

            const exists = excludeId
                ? await this.db.prepare(query).bind(finalSlug, type, excludeId).first()
                : await this.db.prepare(query).bind(finalSlug, type).first();

            if (!exists) break;
            finalSlug = `${slug}-${counter}`;
            counter++;
        }

        return finalSlug;
    }

    private slugify(text: string): string {
        return text
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_-]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .substring(0, 100);
    }

    private toSnakeCase(str: string): string {
        return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    }

    private mapContent(row: Record<string, unknown>): Content {
        return {
            id: row.id as string,
            type: row.type as ContentType,
            slug: row.slug as string,
            title: row.title as string,
            content: row.content as string,
            excerpt: row.excerpt as string | null,
            status: row.status as ContentStatus,
            authorId: (row.author_id || row.authorId) as string,
            featuredImage: (row.featured_image || row.featuredImage) as string | null,
            template: row.template as string | null,
            parentId: (row.parent_id || row.parentId) as string | null,
            menuOrder: (row.menu_order ?? row.menuOrder ?? 0) as number,
            publishedAt: (row.published_at || row.publishedAt) as string | null,
            createdAt: (row.created_at || row.createdAt) as string,
            updatedAt: (row.updated_at || row.updatedAt) as string,
        };
    }
}
