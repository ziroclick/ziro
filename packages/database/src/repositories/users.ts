/**
 * Users Repository
 */

import type { User, UserRole, D1Database, PaginationParams, ApiMeta } from '@ziro/types';
import { generateId, now, toCamelCase, buildWhere, buildOrderBy, buildPagination } from '../utils';

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  role?: UserRole;
  name?: string;
  avatar?: string;
}

export interface UpdateUserInput {
  email?: string;
  passwordHash?: string;
  role?: UserRole;
  name?: string | null;
  avatar?: string | null;
}

export interface UserFilters {
  role?: UserRole;
  email?: string;
}

const ALLOWED_FIELDS = ['role', 'email', 'createdAt', 'updatedAt'];
const ALLOWED_ORDER_FIELDS = ['createdAt', 'updatedAt', 'email', 'name'];

export class UsersRepository {
  constructor(private db: D1Database) { }

  /**
   * Create a new user
   */
  async create(input: CreateUserInput): Promise<User> {
    const id = generateId('usr');
    const timestamp = now();

    await this.db
      .prepare(
        `INSERT INTO users (id, email, password_hash, role, name, avatar, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.email,
        input.passwordHash,
        input.role ?? 'viewer',
        input.name ?? null,
        input.avatar ?? null,
        timestamp,
        timestamp
      )
      .run();

    const user = await this.findById(id);
    if (!user) throw new Error('Failed to create user');
    return user;
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    const result = await this.db
      .prepare('SELECT * FROM users WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<User>(result) : null;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    const result = await this.db
      .prepare('SELECT * FROM users WHERE email = ?')
      .bind(email)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<User>(result) : null;
  }

  /**
   * List users with filtering and pagination
   */
  async list(
    filters: UserFilters = {},
    pagination: PaginationParams = {}
  ): Promise<{ users: User[]; meta: ApiMeta }> {
    const { clause: whereClause, values: whereValues } = buildWhere(filters, ALLOWED_FIELDS);
    const orderClause = buildOrderBy(pagination.orderBy, pagination.order, ALLOWED_ORDER_FIELDS) || 'ORDER BY created_at DESC';
    const { clause: limitClause } = buildPagination(pagination.page, pagination.perPage);

    // Count total
    const countResult = await this.db
      .prepare(`SELECT COUNT(*) as count FROM users ${whereClause}`)
      .bind(...whereValues)
      .first<{ count: number }>();

    const total = countResult?.count ?? 0;

    // Get users
    const result = await this.db
      .prepare(`SELECT * FROM users ${whereClause} ${orderClause} ${limitClause}`)
      .bind(...whereValues)
      .all<Record<string, unknown>>();

    const users = result.results.map((row) => toCamelCase<User>(row));
    const perPage = pagination.perPage ?? 20;

    return {
      users,
      meta: {
        total,
        page: pagination.page ?? 1,
        perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  /**
   * Update a user
   */
  async update(id: string, input: UpdateUserInput): Promise<User | null> {
    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.email !== undefined) {
      updates.push('email = ?');
      values.push(input.email);
    }
    if (input.passwordHash !== undefined) {
      updates.push('password_hash = ?');
      values.push(input.passwordHash);
    }
    if (input.role !== undefined) {
      updates.push('role = ?');
      values.push(input.role);
    }
    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    if (input.avatar !== undefined) {
      updates.push('avatar = ?');
      values.push(input.avatar);
    }

    if (updates.length === 0) {
      return this.findById(id);
    }

    updates.push('updated_at = ?');
    values.push(now());
    values.push(id);

    await this.db
      .prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`)
      .bind(...values)
      .run();

    return this.findById(id);
  }

  /**
   * Delete a user
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM users WHERE id = ?')
      .bind(id)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Check if email exists
   */
  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const query = excludeId
      ? 'SELECT 1 FROM users WHERE email = ? AND id != ? LIMIT 1'
      : 'SELECT 1 FROM users WHERE email = ? LIMIT 1';

    const result = excludeId
      ? await this.db.prepare(query).bind(email, excludeId).first()
      : await this.db.prepare(query).bind(email).first();

    return result !== null;
  }
}
