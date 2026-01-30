/**
 * Comments Repository
 * 
 * Handles all database operations for comments.
 */

import type { D1Database, PaginationParams, ApiMeta, Comment, CommentStatus } from '@ziro/types';
import { generateId, now, toCamelCase, buildWhere, buildOrderBy, buildPagination } from '../utils';

export interface CreateCommentInput {
  postId: string;
  parentId?: string | null;
  authorId?: string | null;
  authorName?: string | null;
  authorEmail?: string | null;
  authorUrl?: string | null;
  content: string;
  status?: CommentStatus;
}

export interface UpdateCommentInput {
  content?: string;
  status?: CommentStatus;
}

export interface CommentFilters {
  postId?: string;
  status?: CommentStatus;
  authorId?: string;
}

const ALLOWED_FIELDS = ['postId', 'status', 'authorId'];
const ALLOWED_ORDER_FIELDS = ['createdAt', 'updatedAt'];

export class CommentsRepository {
  constructor(private db: D1Database) {}

  async create(input: CreateCommentInput): Promise<Comment> {
    const id = generateId('cmt');
    const timestamp = now();

    await this.db
      .prepare(
        `INSERT INTO comments (id, post_id, parent_id, author_id, author_name, author_email, author_url, content, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.postId,
        input.parentId ?? null,
        input.authorId ?? null,
        input.authorName ?? null,
        input.authorEmail ?? null,
        input.authorUrl ?? null,
        input.content,
        input.status ?? 'pending',
        timestamp,
        timestamp
      )
      .run();

    const comment = await this.findById(id);
    if (!comment) throw new Error('Failed to create comment');
    return comment;
  }

  async findById(id: string): Promise<Comment | null> {
    const result = await this.db
      .prepare('SELECT * FROM comments WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? toCamelCase(result) as Comment : null;
  }

  async list(
    filters: CommentFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ comments: Comment[]; meta: ApiMeta }> {
    const { clause: whereClause, values: whereValues } = buildWhere(filters, ALLOWED_FIELDS);
    const orderClause = buildOrderBy(pagination.orderBy, pagination.order, ALLOWED_ORDER_FIELDS) || 'ORDER BY created_at DESC';
    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);

    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM comments ${whereClause}`)
      .bind(...whereValues)
      .first<{ count: number }>();
    
    const total = countResult?.count ?? 0;

    const result = await this.db
      .prepare(`SELECT * FROM comments ${whereClause} ${orderClause} ${limitClause}`)
      .bind(...whereValues)
      .all<Record<string, unknown>>();

    const comments = result.results.map((row) => toCamelCase(row) as Comment);
    const perPage = pagination.perPage ?? 20;

    return {
      comments,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  async listApproved(postId: string, pagination: PaginationParams = {}): Promise<{ comments: Comment[]; meta: ApiMeta }> {
    return this.list({ postId, status: 'approved' }, pagination);
  }

  async update(id: string, input: UpdateCommentInput): Promise<Comment | null> {
    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.content !== undefined) {
      updates.push('content = ?');
      values.push(input.content);
    }
    if (input.status !== undefined) {
      updates.push('status = ?');
      values.push(input.status);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push('updated_at = ?');
    values.push(now());
    values.push(id);

    await this.db
      .prepare(`UPDATE comments SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM comments WHERE id = ?')
      .bind(id)
      .run();

    return result.meta.changes > 0;
  }

  async getCounts(): Promise<Record<CommentStatus | 'all', number>> {
    const result = await this.db
      .prepare(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
          SUM(CASE WHEN status = 'spam' THEN 1 ELSE 0 END) as spam,
          SUM(CASE WHEN status = 'trash' THEN 1 ELSE 0 END) as trash
        FROM comments
      `)
      .first<Record<string, number>>();

    return {
      all: result?.total ?? 0,
      pending: result?.pending ?? 0,
      approved: result?.approved ?? 0,
      spam: result?.spam ?? 0,
      trash: result?.trash ?? 0,
    };
  }

  async getCountForPost(postId: string): Promise<number> {
    const result = await this.db
      .prepare('SELECT COUNT(*) as count FROM comments WHERE post_id = ? AND status = ?')
      .bind(postId, 'approved')
      .first<{ count: number }>();

    return result?.count ?? 0;
  }
}
