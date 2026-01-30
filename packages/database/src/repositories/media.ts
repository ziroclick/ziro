/**
 * Media Repository
 */

import type { Media, D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, now, toCamelCase, buildWhere, buildOrderBy, buildPagination } from '../utils';

export interface CreateMediaInput {
  filename: string;
  mimeType: string;
  size: number;
  r2Key: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
  authorId: string;
  organizationId: string;
  visibility?: 'public' | 'private';
}

export interface UpdateMediaInput {
  filename?: string;
  alt?: string | null;
  caption?: string | null;
  visibility?: 'public' | 'private';
}

export interface MediaFilters {
  mimeType?: string;
  authorId?: string;
  organizationId?: string;
}

const ALLOWED_FIELDS = ['mimeType', 'authorId', 'visibility', 'organizationId'];
const ALLOWED_ORDER_FIELDS = ['createdAt', 'filename', 'size'];

export class MediaRepository {
  constructor(private db: D1Database) { }

  /**
   * Create a new media record
   */
  async create(input: CreateMediaInput): Promise<Media> {
    const id = generateId('med');
    const timestamp = now();

    await this.db
      .prepare(
        `INSERT INTO media (id, filename, mime_type, size, r2_key, alt, caption, width, height, author_id, organization_id, visibility, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.filename,
        input.mimeType,
        input.size,
        input.r2Key,
        input.alt ?? null,
        input.caption ?? null,
        input.width ?? null,
        input.height ?? null,
        input.authorId,
        input.organizationId,
        input.visibility ?? 'public',
        timestamp
      )
      .run();

    const media = await this.findById(id);
    if (!media) throw new Error('Failed to create media');
    return media;
  }

  /**
   * Find media by ID
   */
  async findById(id: string): Promise<Media | null> {
    const result = await this.db
      .prepare('SELECT * FROM media WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Media>(result) : null;
  }

  /**
   * Find media by R2 key
   */
  async findByR2Key(r2Key: string): Promise<Media | null> {
    const result = await this.db
      .prepare('SELECT * FROM media WHERE r2_key = ?')
      .bind(r2Key)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Media>(result) : null;
  }

  /**
   * List media with filtering and pagination
   */
  async list(
    filters: MediaFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ media: Media[]; meta: ApiMeta }> {
    const { clause: whereClause, values: whereValues } = buildWhere(filters, ALLOWED_FIELDS);
    const orderClause = buildOrderBy(pagination.orderBy, pagination.order, ALLOWED_ORDER_FIELDS) || 'ORDER BY created_at DESC';
    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);

    // Count total
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM media ${whereClause}`)
      .bind(...whereValues)
      .first<{ count: number }>();

    const total = countResult?.count ?? 0;

    // Get media
    const result = await this.db
      .prepare(`SELECT * FROM media ${whereClause} ${orderClause} ${limitClause}`)
      .bind(...whereValues)
      .all<Record<string, unknown>>();

    const media = result.results.map((row) => toCamelCase<Media>(row));
    const perPage = pagination.perPage ?? 20;

    return {
      media,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * List images only
   */
  async listImages(pagination: PaginationParams = {}): Promise<{ media: Media[]; meta: ApiMeta }> {
    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);
    const orderClause = buildOrderBy(pagination.orderBy, pagination.order, ALLOWED_ORDER_FIELDS) || 'ORDER BY created_at DESC';

    // Count total images
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM media WHERE mime_type LIKE 'image/%'`)
      .first<{ count: number }>();

    const total = countResult?.count ?? 0;

    // Get images
    const result = await this.db
      .prepare(`SELECT * FROM media WHERE mime_type LIKE 'image/%' ${orderClause} ${limitClause}`)
      .all<Record<string, unknown>>();

    const media = result.results.map((row) => toCamelCase<Media>(row));
    const perPage = pagination.perPage ?? 20;

    return {
      media,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Update media
   */
  async update(id: string, input: UpdateMediaInput): Promise<Media | null> {
    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.filename !== undefined) {
      updates.push('filename = ?');
      values.push(input.filename);
    }
    if (input.alt !== undefined) {
      updates.push('alt = ?');
      values.push(input.alt);
    }
    if (input.caption !== undefined) {
      updates.push('caption = ?');
      values.push(input.caption);
    }
    if (input.visibility !== undefined) {
      updates.push('visibility = ?');
      values.push(input.visibility);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    values.push(id);

    await this.db
      .prepare(`UPDATE media SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  /**
   * Delete media
   */
  async delete(id: string): Promise<{ deleted: boolean; r2Key: string | null }> {
    // Get r2_key first for cleanup
    const media = await this.findById(id);
    if (!media) return { deleted: false, r2Key: null };

    const result = await this.db
      .prepare('DELETE FROM media WHERE id = ?')
      .bind(id)
      .run();

    return {
      deleted: result.meta.changes > 0,
      r2Key: media.r2Key,
    };
  }

  /**
   * Get total storage used
   */
  async getTotalSize(): Promise<number> {
    const result = await this.db
      .prepare('SELECT SUM(size) as total FROM media')
      .first<{ total: number }>();

    return result?.total ?? 0;
  }
}
