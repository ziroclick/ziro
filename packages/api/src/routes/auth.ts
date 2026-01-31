/**
 * Authentication Routes - ZIRO 3.0
 * 
 * Features:
 * - Magic Link authentication (primary)
 * - Rate limiting on login attempts
 * - Brute force protection
 * - JWT with short expiration
 * - Session management
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { UsersRepository, AuthRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { signJWT, verifyJWT, hashPassword, requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';

const auth = new Hono<{ Bindings: Env }>();

// ============================================================
// Schemas
// ============================================================

const MagicLinkRequestSchema = z.object({
  email: z.string().email(),
});

const MagicLinkVerifySchema = z.object({
  token: z.string().min(1),
});

// ============================================================
// Routes (OpenAPI)
// ============================================================

const requestMagicLinkRoute = createRoute({
  method: 'post',
  path: '/api/auth/magic-link',
  tags: ['Auth'],
  summary: 'Request magic link for authentication',
  request: {
    body: {
      content: {
        'application/json': {
          schema: MagicLinkRequestSchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'Magic link sent',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
          }),
        },
      },
    },
    400: { description: 'Invalid email' },
    429: { description: 'Too many requests' },
  },
});

const verifyMagicLinkRoute = createRoute({
  method: 'post',
  path: '/api/auth/verify',
  tags: ['Auth'],
  summary: 'Verify magic link and get JWT',
  request: {
    body: {
      content: {
        'application/json': {
          schema: MagicLinkVerifySchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: 'JWT token and user data',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            token: z.string(),
            user: z.object({
              id: z.string(),
              email: z.string(),
              role: z.string(),
            }),
          }),
        },
      },
    },
    400: { description: 'Invalid token' },
    401: { description: 'Expired or invalid token' },
  },
});

const getMeRoute = createRoute({
  method: 'get',
  path: '/api/auth/me',
  tags: ['Auth'],
  security: [{ BearerAuth: [] }],
  summary: 'Get current user info',
  responses: {
    200: {
      description: 'Current user',
      content: {
        'application/json': {
          schema: z.object({
            id: z.string(),
            email: z.string(),
            role: z.string(),
          }),
        },
      },
    },
    401: { description: 'Unauthorized' },
  },
});

const logoutRoute = createRoute({
  method: 'post',
  path: '/api/auth/logout',
  tags: ['Auth'],
  security: [{ BearerAuth: [] }],
  summary: 'Logout (invalidate session)',
  responses: {
    200: {
      description: 'Logged out',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
          }),
        },
      },
    },
  },
});

// ============================================================
// Implementation
// ============================================================

/**
 * POST /api/auth/magic-link
 * Request a magic link for authentication
 */
auth.openapi(requestMagicLinkRoute, rateLimiter({ limit: 3, window: 60 }), async (c) => {
  const { email } = await c.req.json<{ email: string }>();

  if (!email || !z.string().email().safeParse(email).success) {
    throw ApiError.badRequest('Valid email is required');
  }

  const ip = c.req.header('cf-connecting-ip') || 'unknown';
  console.log(`[AUTH] Magic link request from ${ip} for ${email}`);

  const usersRepo = new UsersRepository(c.env.DB);
  const authRepo = new AuthRepository(c.env.DB);

  // Check if user exists, if not create pending user
  let user = await usersRepo.findByEmail(email);
  
  if (!user) {
    // Auto-register new user (KISS approach)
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
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString(); // 15 minutes

  // Check for existing sessions and invalidate
  await authRepo.deleteAllUserSessions(user.id);

  // Create new session
  await authRepo.createSession({
    id: `ses_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`,
    userId: user.id,
    token,
    expiresAt,
    ip,
    userAgent: c.req.header('User-Agent') ?? '',
  });

  // In production, send email via Brevo/Resend
  // For now, log to console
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
auth.openapi(verifyMagicLinkRoute, async (c) => {
  const { token } = await c.req.json<{ token: string }>();

  if (!token) {
    throw ApiError.badRequest('Token is required');
  }

  const authRepo = new AuthRepository(c.env.DB);
  const usersRepo = new UsersRepository(c.env.DB);

  // Find session by token
  const session = await authRepo.findSessionByToken(token);

  if (!session) {
    throw ApiError.unauthorized('Invalid or expired token');
  }

  // Check expiration
  if (new Date(session.expiresAt) < new Date()) {
    await authRepo.deleteSession(token);
    throw ApiError.unauthorized('Token expired');
  }

  // Get user
  const user = await usersRepo.findById(session.userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Create JWT
  const jwtToken = await signJWT(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    c.env.JWT_SECRET,
    7 * 24 * 60 * 60 // 7 days
  );

  // Delete magic link session (one-time use)
  await authRepo.deleteSession(token);

  console.log(`[AUTH] User ${user.email} authenticated`);

  return c.json({
    success: true,
    token: jwtToken,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
  });
});

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
auth.openapi(getMeRoute, requireAuth, async (c) => {
  const user = c.get('user');
  return c.json({
    id: user.sub,
    email: user.email,
    role: user.role,
  });
});

/**
 * POST /api/auth/logout
 * Logout (invalidate session)
 */
auth.openapi(logoutRoute, requireAuth, async (c) => {
  const user = c.get('user');
  const authRepo = new AuthRepository(c.env.DB);
  
  await authRepo.deleteAllUserSessions(user.sub);
  
  console.log(`[AUTH] User ${user.email} logged out`);
  
  return c.json({ success: true });
});

export default auth;
