/**
 * Authentication Routes - ZIRO 3.0 (Simplified)
 * 
 * Features:
 * - Magic Link authentication
 * - Rate limiting
 * - JWT tokens
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { UsersRepository, AuthRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { signJWT, requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';

const auth = new Hono<{ Bindings: Env }>();

// ============================================================
// Routes
// ============================================================

/**
 * POST /api/auth/magic-link
 * Request a magic link for authentication
 */
auth.post('/magic-link', rateLimiter({ limit: 3, window: 60 }), async (c) => {
  const { email } = await c.req.json<{ email: string }>();

  if (!email || !email.includes('@')) {
    throw ApiError.badRequest('Valid email is required');
  }

  const ip = c.req.header('cf-connecting-ip') || 'unknown';
  console.log(`[AUTH] Magic link request from ${ip} for ${email}`);

  const usersRepo = new UsersRepository(c.env.DB);
  const authRepo = new AuthRepository(c.env.DB);

  // Check if user exists, if not create pending user
  let user = await usersRepo.findByEmail(email);
  
  if (!user) {
    const userId = `usr_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;
    await usersRepo.create({
      id: userId,
      email,
      role: 'user',
      displayName: email.split('@')[0],
    });
    user = await usersRepo.findByEmail(email);
  }

  if (!user) {
    throw ApiError.internal('Failed to create user');
  }

  // Create magic link token
  const token = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  // Delete existing sessions and create new one
  await authRepo.deleteAllUserSessions(user.id);

  await authRepo.createSession({
    id: `ses_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
    userId: user.id,
    token,
    expiresAt,
    ip,
    userAgent: c.req.header('User-Agent') ?? '',
  });

  const magicLink = `https://app.ziro.click/auth/verify?token=${token}`;
  console.log(`[AUTH] Magic link for ${email}: ${magicLink}`);

  return c.json({
    success: true,
    message: 'Magic link sent to your email',
  });
});

/**
 * POST /api/auth/verify
 * Verify magic link and return JWT
 */
auth.post('/verify', async (c) => {
  const { token } = await c.req.json<{ token: string }>();

  if (!token) {
    throw ApiError.badRequest('Token is required');
  }

  const authRepo = new AuthRepository(c.env.DB);
  const usersRepo = new UsersRepository(c.env.DB);

  const session = await authRepo.findSessionByToken(token);

  if (!session) {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  if (new Date(session.expiresAt) < new Date()) {
    await authRepo.deleteSession(token);
    throw ApiError.unauthorized('Token expired');
  }

  const user = await usersRepo.findById(session.userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const jwtToken = await signJWT(
    { sub: user.id, email: user.email, role: user.role },
    c.env.JWT_SECRET,
    7 * 24 * 60 * 60
  );

  await authRepo.deleteSession(token);

  console.log(`[AUTH] User ${user.email} authenticated`);

  return c.json({
    success: true,
    token: jwtToken,
    user: { id: user.id, email: user.email, role: user.role },
  });
});

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
auth.get('/me', requireAuth, async (c) => {
  const user = c.get('user');
  return c.json({ id: user.sub, email: user.email, role: user.role });
});

/**
 * POST /api/auth/logout
 * Logout (invalidate session)
 */
auth.post('/logout', requireAuth, async (c) => {
  const user = c.get('user');
  const authRepo = new AuthRepository(c.env.DB);
  await authRepo.deleteAllUserSessions(user.sub);
  return c.json({ success: true });
});

export default auth;
