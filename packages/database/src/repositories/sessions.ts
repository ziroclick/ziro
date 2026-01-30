/**
 * Sessions Repository
 */

import type { Session, D1Database } from '@ziro/types';
import { generateId, now, toCamelCase } from '../utils';

export interface CreateSessionInput {
  userId: string;
  tokenHash: string;
  expiresAt: string;
  userAgent?: string;
  ip?: string;
}

export class SessionsRepository {
  constructor(private db: D1Database) { }

  /**
   * Create a new session
   */
  async create(input: CreateSessionInput): Promise<Session> {
    const id = generateId('ses');
    const timestamp = now();

    await this.db
      .prepare(
        `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at, user_agent, ip)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.userId,
        input.tokenHash,
        input.expiresAt,
        timestamp,
        input.userAgent ?? null,
        input.ip ?? null
      )
      .run();

    const session = await this.findById(id);
    if (!session) throw new Error('Failed to create session');
    return session;
  }

  /**
   * Find session by ID
   */
  async findById(id: string): Promise<Session | null> {
    const result = await this.db
      .prepare('SELECT * FROM sessions WHERE id = ?')
      .bind(id)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Session>(result) : null;
  }

  /**
   * Find session by token hash
   */
  async findByTokenHash(tokenHash: string): Promise<Session | null> {
    const result = await this.db
      .prepare('SELECT * FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Session>(result) : null;
  }

  /**
   * Find valid session by token hash (not expired)
   */
  async findValidSession(tokenHash: string): Promise<Session | null> {
    const result = await this.db
      .prepare(
        `SELECT * FROM sessions 
         WHERE token_hash = ? AND expires_at > datetime('now')`
      )
      .bind(tokenHash)
      .first<Record<string, unknown>>();

    return result ? toCamelCase<Session>(result) : null;
  }

  /**
   * Get all sessions for a user
   */
  async getByUserId(userId: string): Promise<Session[]> {
    const result = await this.db
      .prepare(
        `SELECT * FROM sessions 
         WHERE user_id = ? 
         ORDER BY created_at DESC`
      )
      .bind(userId)
      .all<Record<string, unknown>>();

    return result.results.map((row) => toCamelCase<Session>(row));
  }

  /**
   * Get active sessions for a user
   */
  async getActiveByUserId(userId: string): Promise<Session[]> {
    const result = await this.db
      .prepare(
        `SELECT * FROM sessions 
         WHERE user_id = ? AND expires_at > datetime('now')
         ORDER BY created_at DESC`
      )
      .bind(userId)
      .all<Record<string, unknown>>();

    return result.results.map((row) => toCamelCase<Session>(row));
  }

  /**
   * Delete a session
   */
  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM sessions WHERE id = ?')
      .bind(id)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Delete session by token hash
   */
  async deleteByTokenHash(tokenHash: string): Promise<boolean> {
    const result = await this.db
      .prepare('DELETE FROM sessions WHERE token_hash = ?')
      .bind(tokenHash)
      .run();

    return result.meta.changes > 0;
  }

  /**
   * Delete all sessions for a user (logout all devices)
   */
  async deleteAllForUser(userId: string): Promise<number> {
    const result = await this.db
      .prepare('DELETE FROM sessions WHERE user_id = ?')
      .bind(userId)
      .run();

    return result.meta.changes;
  }

  /**
   * Delete all sessions except one (logout other devices)
   */
  async deleteOtherSessions(userId: string, keepSessionId: string): Promise<number> {
    const result = await this.db
      .prepare('DELETE FROM sessions WHERE user_id = ? AND id != ?')
      .bind(userId, keepSessionId)
      .run();

    return result.meta.changes;
  }

  /**
   * Extend session expiration
   */
  async extend(id: string, newExpiresAt: string): Promise<Session | null> {
    await this.db
      .prepare('UPDATE sessions SET expires_at = ? WHERE id = ?')
      .bind(newExpiresAt, id)
      .run();

    return this.findById(id);
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpired(): Promise<number> {
    const result = await this.db
      .prepare(`DELETE FROM sessions WHERE expires_at <= datetime('now')`)
      .run();

    return result.meta.changes;
  }

  /**
   * Count active sessions for a user
   */
  async countActiveForUser(userId: string): Promise<number> {
    const result = await this.db
      .prepare(
        `SELECT COUNT(*) as count FROM sessions 
         WHERE user_id = ? AND expires_at > datetime('now')`
      )
      .bind(userId)
      .first<{ count: number }>();

    return result?.count ?? 0;
  }
}
