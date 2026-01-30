/**
 * Posts Repository
 */

import type { Post, PostType, PostStatus, D1Database, PaginationParams, ApiMeta, ZiroNode } from '@ziro/types';
import { generateId, now, slugify, toCamelCase, buildWhere, buildOrderBy, buildPagination, safeJsonParse } from '../utils';

export interface CreatePostInput {
  type?: PostType;
  slug?: string;
  title: string;
  content?: ZiroNode[];
  excerpt?: string;
  status?: PostStatus;
  authorId: string;
  organizationId: string;
  featuredImage?: string;
  template?: string;
  parentId?: string;
  menuOrder?: number;
  scheduledAt?: string;
}

export interface UpdatePostInput {
  slug?: string;
  title?: string;
  content?: ZiroNode[];
  excerpt?: string | null;
  status?: PostStatus;
  featuredImage?: string | null;
  template?: string | null;
  parentId?: string | null;
  menuOrder?: number;
  publishedAt?: string | null;
  scheduledAt?: string | null;
}

export interface PostFilters {
  organizationId: string;
  type?: PostType;
  status?: PostStatus;
  authorId?: string;
  parentId?: string | null;
}

const ALLOWED_FIELDS = ['type', 'status', 'authorId', 'parentId', 'organizationId'];
const ALLOWED_ORDER_FIELDS = ['createdAt', 'updatedAt', 'publishedAt', 'title', 'menuOrder'];

export class PostsRepository {
  constructor(private db: D1Database) { }

  /**
   * Create a new post
   */
  async create(input: CreatePostInput): Promise<Post> {
    const id = generateId('pst');
    const timestamp = now();
    const type = input.type ?? 'post';
    let slug = input.slug ?? slugify(input.title);

    // Ensure unique slug within organization
    slug = await this.ensureUniqueSlug(slug, type, input.organizationId);

    const contentJson = JSON.stringify(input.content ?? []);
    const publishedAt = input.status === 'published' ? timestamp : null;

    await this.db
      .prepare(
        `INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, organization_id, featured_image, template, parent_id, menu_order, created_at, updated_at, published_at, scheduled_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        type,
        slug,
        input.title,
        contentJson,
        input.excerpt ?? null,
        input.status ?? 'draft',
        input.authorId,
        input.organizationId,
        input.featuredImage ?? null,
        input.template ?? null,
        input.parentId ?? null,
        input.menuOrder ?? 0,
        timestamp,
        timestamp,
        publishedAt,
        input.scheduledAt ?? null
      )
      .run();

    const post = await this.findById(id);
    if (!post) throw new Error('Failed to create post');
    return post;
  }

  /**
   * Find post by ID
   * Note: This assumes ID is globally unique ( UUID/CUID), which it is.
   * However, for security, the API layer should verify the returned post belongs to the user's org.
   */
  async findById(id: string): Promise<Post | null> {
    const result = await this.db
      .prepare('SELECT * FROM posts WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? this.mapPost(result) : null;
  }

  /**
   * Find post by slug, type AND organization
   */
  async findBySlug(slug: string, organizationId: string, type: PostType = 'post'): Promise<Post | null> {
    const result = await this.db
      .prepare('SELECT * FROM posts WHERE slug = ? AND type = ? AND organization_id = ?')
      .bind(slug, type, organizationId)
      .first<Record<string, unknown>>();

    return result ? this.mapPost(result) : null;
  }

  /**
   * Find multiple posts by IDs in a single query
   * Returns a Map for efficient O(1) lookup
   */
  async findByIds(ids: string[]): Promise<Map<string, Post>> {
    if (ids.length === 0) return new Map();

    // SQLite parameterized IN clause
    const placeholders = ids.map(() => '?').join(', ');
    const result = await this.db
      .prepare(`SELECT * FROM posts WHERE id IN (${placeholders})`)
      .bind(...ids)
      .all<Record<string, unknown>>();

    const postMap = new Map<string, Post>();
    for (const row of result.results) {
      const post = this.mapPost(row);
      postMap.set(post.id, post);
    }
    return postMap;
  }

  /**
   * List posts with filtering and pagination
   * organizationId is now required in filters
   */
  async list(
    filters: PostFilters,
    pagination: PaginationParams = {}
  ): Promise<{ posts: Post[]; meta: ApiMeta }> {
    const { clause: whereClause, values: whereValues } = buildWhere(filters, ALLOWED_FIELDS);
    const orderClause = buildOrderBy(pagination.orderBy, pagination.order, ALLOWED_ORDER_FIELDS) || 'ORDER BY created_at DESC';
    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);

    // Count total
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM posts ${whereClause}`)
      .bind(...whereValues)
      .first<{ count: number }>();

    const total = countResult?.count ?? 0;

    // Get posts
    const result = await this.db
      .prepare(`SELECT * FROM posts ${whereClause} ${orderClause} ${limitClause}`)
      .bind(...whereValues)
      .all<Record<string, unknown>>();

    const posts = result.results.map((row) => this.mapPost(row));
    const perPage = pagination.perPage ?? 20;

    return {
      posts,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * List published posts (public API)
   */
  async listPublished(
    organizationId: string,
    type: PostType = 'post',
    pagination: PaginationParams = {}
  ): Promise<{ posts: Post[]; meta: ApiMeta }> {
    return this.list(
      { organizationId, type, status: 'published' },
      { ...pagination, orderBy: 'publishedAt', order: 'desc' }
    );
  }

  /**
   * Update a post
   * Note: Repository doesn't check permissions, but caller must ensure post belongs to org.
   * However, to enforce slug uniqueness correctly, we need the post's organizationId.
   */
  async update(id: string, input: UpdatePostInput): Promise<Post | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.slug !== undefined) {
      if (!existing.organizationId) {
        throw new Error('Existing post missing organizationId data integrity error');
      }
      const slug = await this.ensureUniqueSlug(input.slug, existing.type, existing.organizationId, id);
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

      // Set published_at when publishing
      if (input.status === 'published' && !existing.publishedAt) {
        updates.push('published_at = ?');
        values.push(now());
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
    if (input.publishedAt !== undefined) {
      updates.push('published_at = ?');
      values.push(input.publishedAt);
    }
    if (input.scheduledAt !== undefined) {
      updates.push('scheduled_at = ?');
      values.push(input.scheduledAt);
    }

    if (updates.length === 0) {
      return existing;
    }

    updates.push('updated_at = ?');
    values.push(now());
    values.push(id);

    await this.db
      .prepare(`UPDATE posts SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  /**
   * Delete a post (move to trash or permanent delete)
   */
  async delete(id: string, permanent = false): Promise<boolean> {
    if (permanent) {
      const result = await this.db
        .prepare('DELETE FROM posts WHERE id = ?')
        .bind(id)
        .run();
      return result.meta.changes > 0;
    }

    // Move to trash
    const result = await this.db
      .prepare('UPDATE posts SET status = ?, updated_at = ? WHERE id = ?')
      .bind('trash', now(), id)
      .run();
    return result.meta.changes > 0;
  }

  /**
   * Restore from trash
   */
  async restore(id: string): Promise<Post | null> {
    await this.db
      .prepare('UPDATE posts SET status = ?, updated_at = ? WHERE id = ? AND status = ?')
      .bind('draft', now(), id, 'trash')
      .run();
    return this.findById(id);
  }

  /**
   * Ensure unique slug within type AND organization
   */
  private async ensureUniqueSlug(slug: string, type: PostType, organizationId: string, excludeId?: string): Promise<string> {
    let finalSlug = slug;
    let counter = 1;

    while (true) {
      const query = excludeId
        ? 'SELECT 1 FROM posts WHERE slug = ? AND type = ? AND organization_id = ? AND id != ? LIMIT 1'
        : 'SELECT 1 FROM posts WHERE slug = ? AND type = ? AND organization_id = ? LIMIT 1';

      const exists = excludeId
        ? await this.db.prepare(query).bind(finalSlug, type, organizationId, excludeId).first()
        : await this.db.prepare(query).bind(finalSlug, type, organizationId).first();

      if (!exists) break;

      finalSlug = `${slug}-${counter}`;
      counter++;
    }

    return finalSlug;
  }

  /**
   * Map database row to Post object
   */
  private mapPost(row: Record<string, unknown>): Post {
    const post = toCamelCase<Post>(row);
    // Content is stored as JSON string
    return post;
  }

  /**
   * Get post content as ZiroNode array
   */
  getContent(post: Post): ZiroNode[] {
    return safeJsonParse<ZiroNode[]>(post.content, []);
  }
}
