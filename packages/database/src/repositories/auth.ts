/**
 * Auth Repository - ZIRO 3.0
 * 
 * Simplified session management for Magic Link auth.
 * Based on ZIRO-B architecture.
 */

import type { D1Database } from '@ziro/types';

export interface AuthSession {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  createdAt?: string;
  ip?: string;
  userAgent?: string;
}

export class AuthRepository {
  constructor(private db: D1Database) { }

  /**
   * Create a new session (for magic link)
   */
  async createSession(session: Omit<AuthSession, 'createdAt'>): Promise<void> {
    await this.db.prepare(
      `INSERT INTO auth_sessions (id, user_id, token, expires_at, ip, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).bind(
      session.id,
      session.userId,
      session.token,
      session.expiresAt,
      session.ip || null,
      session.userAgent || null
    ).run();
  }

  /**
   * Find session by token
   */
  async findSessionByToken(token: string): Promise<AuthSession | null> {
    const result = await this.db.prepare(
      `SELECT id, user_id as userId, token, expires_at as expiresAt, 
              created_at as createdAt, ip, user_agent as userAgent
       FROM auth_sessions WHERE token = ?`
    ).bind(token).first<Record<string, unknown>>();

    return result ? (result as AuthSession) : null;
  }

  /**
   * Delete session by token (logout or after use)
   */
  async deleteSession(token: string): Promise<void> {
    await this.db.prepare('DELETE FROM auth_sessions WHERE token = ?').bind(token).run();
  }

  /**
   * Delete all sessions for a user (logout all devices)
   */
  async deleteAllUserSessions(userId: string): Promise<void> {
    await this.db.prepare('DELETE FROM auth_sessions WHERE user_id = ?').bind(userId).run();
  }

  /**
   * Delete expired sessions (cleanup)
   */
  async deleteExpiredSessions(): Promise<void> {
    await this.db.prepare('DELETE FROM auth_sessions WHERE expires_at < CURRENT_TIMESTAMP').run();
  }

  /**
   * Count active sessions for a user
   */
  async countUserSessions(userId: string): Promise<number> {
    const result = await this.db.prepare(
      'SELECT COUNT(*) as count FROM auth_sessions WHERE user_id = ? AND expires_at > CURRENT_TIMESTAMP'
    ).bind(userId).first<{ count: number }>();

    return result?.count ?? 0;
  }
}
