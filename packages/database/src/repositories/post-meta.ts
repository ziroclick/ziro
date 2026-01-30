/**
 * Post Meta Repository
 * 
 * Enterprise-grade repository for managing post metadata with
 * support for typed queries, bulk operations, and efficient filtering.
 */

import type { PostMeta, D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId } from '../utils';

// ============================================================
// Types
// ============================================================

export interface PostMetaInput {
  postId: string;
  key: string;
  value: string | number | boolean | object;
}

export interface MetaQuery {
  key: string;
  value?: string;
  compare?: 'equals' | 'not_equals' | 'like' | 'not_like' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'not_in' | 'between' | 'exists' | 'not_exists';
  type?: 'string' | 'numeric' | 'date' | 'boolean';
}

export interface PostMetaFilters {
  postId?: string;
  keys?: string[];
  metaQueries?: MetaQuery[];
}

// ============================================================
// Repository
// ============================================================

export class PostMetaRepository {
  constructor(private db: D1Database) {}

  // ============================================================
  // Basic CRUD Operations
  // ============================================================

  /**
   * Get a single meta value for a post
   */
  async get(postId: string, key: string): Promise<string | null> {
    const result = await this.db
      .prepare('SELECT value FROM post_meta WHERE post_id = ? AND key = ?')
      .bind(postId, key)
      .first<{ value: string }>();

    return result?.value ?? null;
  }

  /**
   * Get a meta value parsed as JSON
   */
  async getJson<T = unknown>(postId: string, key: string): Promise<T | null> {
    const value = await this.get(postId, key);
    if (!value) return null;
    
    try {
      return JSON.parse(value) as T;
    } catch {
      return value as unknown as T;
    }
  }

  /**
   * Get a meta value as a number
   */
  async getNumber(postId: string, key: string): Promise<number | null> {
    const value = await this.get(postId, key);
    if (!value) return null;
    
    const num = parseFloat(value);
    return isNaN(num) ? null : num;
  }

  /**
   * Get a meta value as a boolean
   */
  async getBoolean(postId: string, key: string): Promise<boolean | null> {
    const value = await this.get(postId, key);
    if (!value) return null;
    
    return value === 'true' || value === '1';
  }

  /**
   * Get a meta value as a date
   */
  async getDate(postId: string, key: string): Promise<Date | null> {
    const value = await this.get(postId, key);
    if (!value) return null;
    
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  }

  /**
   * Get all meta for a post
   */
  async getAll(postId: string): Promise<Record<string, string>> {
    const result = await this.db
      .prepare('SELECT key, value FROM post_meta WHERE post_id = ?')
      .bind(postId)
      .all<{ key: string; value: string }>();

    const meta: Record<string, string> = {};
    for (const row of result.results) {
      meta[row.key] = row.value;
    }
    return meta;
  }

  /**
   * Get all meta as parsed JSON objects
   */
  async getAllParsed(postId: string): Promise<Record<string, unknown>> {
    const raw = await this.getAll(postId);
    const parsed: Record<string, unknown> = {};
    
    for (const [key, value] of Object.entries(raw)) {
      try {
        parsed[key] = JSON.parse(value);
      } catch {
        parsed[key] = value;
      }
    }
    
    return parsed;
  }

  /**
   * Get specific keys for a post
   */
  async getKeys(postId: string, keys: string[]): Promise<Record<string, string>> {
    if (keys.length === 0) return {};
    
    const placeholders = keys.map(() => '?').join(', ');
    const result = await this.db
      .prepare(`SELECT key, value FROM post_meta WHERE post_id = ? AND key IN (${placeholders})`)
      .bind(postId, ...keys)
      .all<{ key: string; value: string }>();

    const meta: Record<string, string> = {};
    for (const row of result.results) {
      meta[row.key] = row.value;
    }
    return meta;
  }

  /**
   * Set a meta value (create or update)
   */
  async set(postId: string, key: string, value: string | number | boolean | object): Promise<PostMeta> {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    
    // Check if exists
    const existing = await this.db
      .prepare('SELECT id FROM post_meta WHERE post_id = ? AND key = ?')
      .bind(postId, key)
      .first<{ id: string }>();

    if (existing) {
      // Update
      await this.db
        .prepare('UPDATE post_meta SET value = ? WHERE id = ?')
        .bind(stringValue, existing.id)
        .run();
      
      return { id: existing.id, postId, key, value: stringValue };
    }

    // Create
    const id = generateId('meta');
    await this.db
      .prepare('INSERT INTO post_meta (id, post_id, key, value) VALUES (?, ?, ?, ?)')
      .bind(id, postId, key, stringValue)
      .run();

    return { id, postId, key, value: stringValue };
  }

  /**
   * Set multiple meta values at once
   */
  async setMany(postId: string, meta: Record<string, string | number | boolean | object>): Promise<void> {
    const entries = Object.entries(meta);
    if (entries.length === 0) return;

    // Use batch for efficiency
    const statements = [];
    
    for (const [key, value] of entries) {
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
      
      // Upsert using INSERT OR REPLACE
      statements.push(
        this.db
          .prepare(`
            INSERT INTO post_meta (id, post_id, key, value)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(post_id, key) DO UPDATE SET value = excluded.value
          `)
          .bind(generateId('meta'), postId, key, stringValue)
      );
    }

    await this.db.batch(statements);
  }

  /**
   * Delete a meta value
   */
  async delete(postId: string, key: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM post_meta WHERE post_id = ? AND key = ?')
      .bind(postId, key)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Delete multiple meta keys
   */
  async deleteKeys(postId: string, keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;
    
    const placeholders = keys.map(() => '?').join(', ');
    const result = await this.db
      .prepare(`DELETE FROM post_meta WHERE post_id = ? AND key IN (${placeholders})`)
      .bind(postId, ...keys)
      .run();

    return result.meta.changes;
  }

  /**
   * Delete all meta for a post
   */
  async deleteAll(postId: string): Promise<number> {
    const result = await this.db
      .prepare('DELETE FROM post_meta WHERE post_id = ?')
      .bind(postId)
      .run();

    return result.meta.changes;
  }

  // ============================================================
  // Advanced Queries
  // ============================================================

  /**
   * Find posts by meta query
   * Supports complex queries like "events next week" or "products < $50"
   */
  async findPostsByMeta(
    queries: MetaQuery[],
    postType?: string,
    pagination: PaginationParams = {}
  ): Promise<{ postIds: string[]; meta: ApiMeta }> {
    if (queries.length === 0) {
      return { postIds: [], meta: { total: 0, page: 1, perPage: 20, totalPages: 0 } };
    }

    const conditions: string[] = [];
    const values: unknown[] = [];
    let joinIndex = 0;

    // Build query with multiple JOINs for each meta condition
    let query = 'SELECT DISTINCT p.id FROM posts p';
    
    for (const q of queries) {
      joinIndex++;
      const alias = `m${joinIndex}`;
      
      if (q.compare === 'exists') {
        query += ` INNER JOIN post_meta ${alias} ON p.id = ${alias}.post_id AND ${alias}.key = ?`;
        values.push(q.key);
      } else if (q.compare === 'not_exists') {
        query += ` LEFT JOIN post_meta ${alias} ON p.id = ${alias}.post_id AND ${alias}.key = ?`;
        values.push(q.key);
        conditions.push(`${alias}.id IS NULL`);
      } else {
        query += ` INNER JOIN post_meta ${alias} ON p.id = ${alias}.post_id AND ${alias}.key = ?`;
        values.push(q.key);
        
        const valueCondition = this.buildValueCondition(alias, q);
        if (valueCondition.clause) {
          conditions.push(valueCondition.clause);
          values.push(...valueCondition.values);
        }
      }
    }

    // Add post type filter if specified
    if (postType) {
      conditions.push('p.type = ?');
      values.push(postType);
    }

    // Add status filter (only published by default for public queries)
    conditions.push("p.status = 'published'");

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Count total
    const countQuery = query.replace('SELECT DISTINCT p.id', 'SELECT COUNT(DISTINCT p.id) as count');
    const countResult = await this.db
      .prepare(countQuery)
      .bind(...values)
      .first<{ count: number }>();
    
    const total = countResult?.count ?? 0;

    // Add pagination
    const page = pagination.page ?? 1;
    const perPage = pagination.perPage ?? 20;
    const offset = (page - 1) * perPage;
    
    query += ` LIMIT ? OFFSET ?`;
    values.push(perPage, offset);

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .all<{ id: string }>();

    return {
      postIds: result.results.map(r => r.id),
      meta: {
        total,
        page,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Build comparison condition for meta value
   */
  private buildValueCondition(alias: string, query: MetaQuery): { clause: string; values: unknown[] } {
    const { value, compare = 'equals', type = 'string' } = query;
    const valueCol = type === 'numeric' ? `CAST(${alias}.value AS REAL)` : `${alias}.value`;

    switch (compare) {
      case 'equals':
        return { clause: `${valueCol} = ?`, values: [value] };
      
      case 'not_equals':
        return { clause: `${valueCol} != ?`, values: [value] };
      
      case 'like':
        return { clause: `${alias}.value LIKE ?`, values: [`%${value}%`] };
      
      case 'not_like':
        return { clause: `${alias}.value NOT LIKE ?`, values: [`%${value}%`] };
      
      case 'gt':
        return { clause: `${valueCol} > ?`, values: [value] };
      
      case 'gte':
        return { clause: `${valueCol} >= ?`, values: [value] };
      
      case 'lt':
        return { clause: `${valueCol} < ?`, values: [value] };
      
      case 'lte':
        return { clause: `${valueCol} <= ?`, values: [value] };
      
      case 'in':
        if (Array.isArray(value)) {
          const placeholders = value.map(() => '?').join(', ');
          return { clause: `${alias}.value IN (${placeholders})`, values: value };
        }
        return { clause: '', values: [] };
      
      case 'not_in':
        if (Array.isArray(value)) {
          const placeholders = value.map(() => '?').join(', ');
          return { clause: `${alias}.value NOT IN (${placeholders})`, values: value };
        }
        return { clause: '', values: [] };
      
      case 'between':
        if (Array.isArray(value) && value.length === 2) {
          return { clause: `${valueCol} BETWEEN ? AND ?`, values: value };
        }
        return { clause: '', values: [] };
      
      default:
        return { clause: '', values: [] };
    }
  }

  // ============================================================
  // Convenience Query Methods
  // ============================================================

  /**
   * Find posts with a date meta in a specific range
   * Perfect for "Events next week" queries
   */
  async findPostsByDateRange(
    key: string,
    startDate: Date | string,
    endDate: Date | string,
    postType?: string
  ): Promise<string[]> {
    const start = typeof startDate === 'string' ? startDate : startDate.toISOString();
    const end = typeof endDate === 'string' ? endDate : endDate.toISOString();

    const { postIds } = await this.findPostsByMeta(
      [{ key, value: [start, end] as unknown as string, compare: 'between', type: 'date' }],
      postType
    );
    
    return postIds;
  }

  /**
   * Find posts with a numeric meta in a range
   * Perfect for "Products under $50" queries
   */
  async findPostsByNumericRange(
    key: string,
    min?: number,
    max?: number,
    postType?: string
  ): Promise<string[]> {
    const queries: MetaQuery[] = [];
    
    if (min !== undefined) {
      queries.push({ key, value: String(min), compare: 'gte', type: 'numeric' });
    }
    if (max !== undefined) {
      queries.push({ key, value: String(max), compare: 'lte', type: 'numeric' });
    }

    if (queries.length === 0) {
      queries.push({ key, compare: 'exists' });
    }

    const { postIds } = await this.findPostsByMeta(queries, postType);
    return postIds;
  }

  /**
   * Find posts where meta value is in a list
   * Perfect for filtering by category, tags, etc.
   */
  async findPostsByMetaIn(
    key: string,
    values: string[],
    postType?: string
  ): Promise<string[]> {
    const { postIds } = await this.findPostsByMeta(
      [{ key, value: values as unknown as string, compare: 'in' }],
      postType
    );
    return postIds;
  }

  /**
   * Get aggregated values for a meta key
   * Useful for building filter facets
   */
  async getMetaValueCounts(
    key: string,
    postType?: string
  ): Promise<Array<{ value: string; count: number }>> {
    let query = `
      SELECT m.value, COUNT(DISTINCT m.post_id) as count
      FROM post_meta m
      INNER JOIN posts p ON m.post_id = p.id
      WHERE m.key = ? AND p.status = 'published'
    `;
    const values: unknown[] = [key];

    if (postType) {
      query += ' AND p.type = ?';
      values.push(postType);
    }

    query += ' GROUP BY m.value ORDER BY count DESC';

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .all<{ value: string; count: number }>();

    return result.results;
  }

  /**
   * Get min/max for a numeric meta key
   * Useful for price range filters
   */
  async getNumericRange(
    key: string,
    postType?: string
  ): Promise<{ min: number; max: number } | null> {
    let query = `
      SELECT 
        MIN(CAST(m.value AS REAL)) as min_val,
        MAX(CAST(m.value AS REAL)) as max_val
      FROM post_meta m
      INNER JOIN posts p ON m.post_id = p.id
      WHERE m.key = ? AND p.status = 'published'
        AND m.value GLOB '[0-9]*'
    `;
    const values: unknown[] = [key];

    if (postType) {
      query += ' AND p.type = ?';
      values.push(postType);
    }

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .first<{ min_val: number; max_val: number }>();

    if (!result || result.min_val === null) return null;
    
    return { min: result.min_val, max: result.max_val };
  }

  // ============================================================
  // Bulk Operations
  // ============================================================

  /**
   * Copy all meta from one post to another
   */
  async copyMeta(sourcePostId: string, targetPostId: string): Promise<number> {
    const sourceMeta = await this.getAll(sourcePostId);
    
    if (Object.keys(sourceMeta).length === 0) return 0;
    
    await this.setMany(targetPostId, sourceMeta);
    return Object.keys(sourceMeta).length;
  }

  /**
   * Get meta for multiple posts at once
   */
  async getForPosts(postIds: string[], keys?: string[]): Promise<Map<string, Record<string, string>>> {
    if (postIds.length === 0) return new Map();

    const placeholders = postIds.map(() => '?').join(', ');
    let query = `SELECT post_id, key, value FROM post_meta WHERE post_id IN (${placeholders})`;
    const values: unknown[] = [...postIds];

    if (keys && keys.length > 0) {
      const keyPlaceholders = keys.map(() => '?').join(', ');
      query += ` AND key IN (${keyPlaceholders})`;
      values.push(...keys);
    }

    const result = await this.db
      .prepare(query)
      .bind(...values)
      .all<{ post_id: string; key: string; value: string }>();

    const metaMap = new Map<string, Record<string, string>>();
    
    for (const row of result.results) {
      if (!metaMap.has(row.post_id)) {
        metaMap.set(row.post_id, {});
      }
      metaMap.get(row.post_id)![row.key] = row.value;
    }

    return metaMap;
  }
}
