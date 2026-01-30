/**
 * Authentication Routes
 * 
 * Security features:
 * - Rate limiting on login/register
 * - Brute force protection (login attempts tracking)
 * - Secure password hashing (bcrypt-like)
 * - JWT with short expiration + refresh tokens
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { UsersRepository, SessionsRepository, OptionsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { createJWT, hashPassword, verifyPassword, requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rate-limit';

const auth = new Hono<{ Bindings: Env }>();

/**
 * POST /api/auth/login
 * Login with email and password
 * 
 * Rate limited: 5 attempts per minute per IP
 */
auth.post('/login', rateLimiter(), async (c) => {
  const body = await c.req.json<{ email: string; password: string }>();
  const ip = c.req.header('cf-connecting-ip') || c.req.header('x-forwarded-for') || 'unknown';

  console.log(`[AUTH-DEBUG] Login attempt from ${ip}. Body keys: ${Object.keys(body).join(',')}`);
  console.log(`[AUTH-DEBUG] Email: ${body.email}, Pasword length: ${body.password?.length}`);


  if (!body.email || !body.password) {
    throw ApiError.badRequest('Email and password are required');
  }

  // Check for too many failed attempts from this IP
  const recentAttempts = await c.env.DB.prepare(`
    SELECT COUNT(*) as count FROM login_attempts 
    WHERE ip = ? AND success = 0 AND created_at > datetime('now', '-15 minutes')
  `).bind(ip).first<{ count: number }>();

  if (recentAttempts && recentAttempts.count >= 10) {
    throw ApiError.tooManyRequests('Too many failed login attempts. Try again in 15 minutes.');
  }

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findByEmail(body.email);

  // Log attempt
  const logAttempt = async (success: boolean) => {
    await c.env.DB.prepare(`
      INSERT INTO login_attempts (id, ip, email, success) VALUES (?, ?, ?, ?)
    `).bind(`la_${Date.now()}`, ip, body.email, success ? 1 : 0).run();
  };

  if (!user) {
    await logAttempt(false);
    throw ApiError.unauthorized('Invalid email or password');
  }

  const valid = await verifyPassword(body.password, user.passwordHash);
  if (!valid) {
    await logAttempt(false);
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Success - log it
  await logAttempt(true);

  // Get user's organization (default to first one found)
  const membership = await c.env.DB.prepare(
    'SELECT organization_id FROM organization_members WHERE user_id = ? LIMIT 1'
  ).bind(user.id).first<{ organization_id: string }>();

  // Create access token
  const accessToken = await createJWT(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      organization_id: membership?.organization_id ?? ''
    },
    c.env.JWT_SECRET,
    172800 // 48 hours (Temporary fix for time skew)
  );

  // Create refresh token and session
  const refreshToken = crypto.randomUUID();
  const refreshTokenHash = await hashToken(refreshToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

  const sessionsRepo = new SessionsRepository(c.env.DB);
  await sessionsRepo.create({
    userId: user.id,
    tokenHash: refreshTokenHash,
    expiresAt,
    userAgent: c.req.header('User-Agent') ?? '',
    ip: c.req.header('CF-Connecting-IP') ?? '',
  });

  return c.json({
    success: true,
    data: {
      accessToken,
      refreshToken,
      expiresIn: 900,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar,
        organizationId: membership?.organization_id
      },
      organizationId: membership?.organization_id, // Return at top level too for convenience
    },
  });
});

/**
 * POST /api/auth/refresh
 * Refresh access token using refresh token
 */
auth.post('/refresh', async (c) => {
  const body = await c.req.json<{ refreshToken: string }>();

  if (!body.refreshToken) {
    throw ApiError.badRequest('Refresh token is required');
  }

  const tokenHash = await hashToken(body.refreshToken);
  const sessionsRepo = new SessionsRepository(c.env.DB);
  const session = await sessionsRepo.findValidSession(tokenHash);

  if (!session) {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(session.userId);

  if (!user) {
    throw ApiError.unauthorized('User not found');
  }

  // Create new access token
  const organizationResult = await c.env.DB.prepare(
    'SELECT organization_id FROM organization_members WHERE user_id = ? LIMIT 1'
  ).bind(user.id).first<{ organization_id: string }>();

  const accessToken = await createJWT(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      organization_id: organizationResult?.organization_id ?? ''
    },
    c.env.JWT_SECRET,
    900
  );

  // Optionally rotate refresh token
  const newRefreshToken = crypto.randomUUID();
  const newRefreshTokenHash = await hashToken(newRefreshToken);
  const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  // Delete old session
  await sessionsRepo.delete(session.id);

  // Create new session
  await sessionsRepo.create({
    userId: user.id,
    tokenHash: newRefreshTokenHash,
    expiresAt: newExpiresAt,
    userAgent: c.req.header('User-Agent') ?? '',
    ip: c.req.header('CF-Connecting-IP') ?? '',
  });

  return c.json({
    success: true,
    data: {
      accessToken,
      refreshToken: newRefreshToken,
      expiresIn: 900,
      organizationId: (await c.env.DB.prepare(
        'SELECT organization_id FROM organization_members WHERE user_id = ? LIMIT 1'
      ).bind(user.id).first<{ organization_id: string }>())?.organization_id,
    },
  });
});

/**
 * POST /api/auth/logout
 * Logout and invalidate refresh token
 */
auth.post('/logout', async (c) => {
  const body = await c.req.json<{ refreshToken?: string }>();

  if (body.refreshToken) {
    const tokenHash = await hashToken(body.refreshToken);
    const sessionsRepo = new SessionsRepository(c.env.DB);
    await sessionsRepo.deleteByTokenHash(tokenHash);
  }

  return c.json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

/**
 * GET /api/auth/me
 * Get current user info
 */
auth.get('/me', requireAuth(), async (c) => {
  const userId = c.get('userId');

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(userId);

  if (!user) {
    throw ApiError.notFound('User');
  }

  return c.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt,
      organizationId: (await c.env.DB.prepare(
        'SELECT organization_id FROM organization_members WHERE user_id = ? LIMIT 1'
      ).bind(user.id).first<{ organization_id: string }>())?.organization_id,
    },
  });
});

/**
 * PUT /api/auth/me
 * Update current user profile
 */
auth.put('/me', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{ name?: string; avatar?: string }>();

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.update(userId, {
    ...(body.name && { name: body.name }),
    ...(body.avatar && { avatar: body.avatar }),
  });

  if (!user) {
    throw ApiError.notFound('User');
  }

  return c.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar,
    },
  });
});

/**
 * POST /api/auth/change-password
 * Change password for current user
 */
auth.post('/change-password', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{ currentPassword: string; newPassword: string }>();

  if (!body.currentPassword || !body.newPassword) {
    throw ApiError.badRequest('Current password and new password are required');
  }

  if (!/^\d{6}$/.test(body.newPassword)) {
    throw ApiError.badRequest('Password must be a 6-digit PIN');
  }

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(userId);

  if (!user) {
    throw ApiError.notFound('User');
  }

  const valid = await verifyPassword(body.currentPassword, user.passwordHash);
  if (!valid) {
    throw ApiError.unauthorized('Current password is incorrect');
  }

  const newPasswordHash = await hashPassword(body.newPassword);
  await usersRepo.update(userId, { passwordHash: newPasswordHash });

  // Invalidate all sessions except current (optional)
  // await sessionsRepo.deleteAllForUser(userId);

  return c.json({
    success: true,
    data: { message: 'Password changed successfully' },
  });
});

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
auth.post('/forgot-password', async (c) => {
  const body = await c.req.json<{ email: string }>();

  if (!body.email) {
    throw ApiError.badRequest('Email is required');
  }

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findByEmail(body.email);

  // Always return success to prevent email enumeration
  if (!user) {
    return c.json({
      success: true,
      data: { message: 'If the email exists, a reset link has been sent' },
    });
  }

  // Generate reset token
  const resetToken = crypto.randomUUID();
  const resetTokenHash = await hashToken(resetToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

  // Store reset token (using options table for simplicity)
  const optionsRepo = new OptionsRepository(c.env.DB, 'default');
  await optionsRepo.set(`password_reset:${resetTokenHash}`, JSON.stringify({
    userId: user.id,
    expiresAt,
  }));

  // Send password reset email via Brevo
  if (c.env.BREVO_API_KEY) {
    try {
      const { EmailService } = await import('../services/email');
      const emailService = new EmailService(
        c.env.BREVO_API_KEY,
        { email: c.env.BREVO_SENDER_EMAIL || 'noreply@ziro.app', name: 'ZIRO' }
      );

      // Build reset URL - use tenant subdomain if available, otherwise main admin
      const resetUrl = `https://admin.ziro.app/reset-password?token=${resetToken}`;

      await emailService.sendEmail({
        to: [{ email: user.email, ...(user.name && { name: user.name }) }],
        subject: 'Reset your ZIRO password',
        htmlContent: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <h1 style="color: #1a1a1a; font-size: 24px; margin-bottom: 24px;">Password Reset Request</h1>
            <p style="color: #4a4a4a; font-size: 16px; line-height: 1.6;">
              You requested to reset your password. Click the button below to create a new password:
            </p>
            <div style="margin: 32px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #8B5CF6 0%, #EC4899 100%); color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                Reset Password
              </a>
            </div>
            <p style="color: #6b6b6b; font-size: 14px;">
              This link expires in 1 hour. If you didn't request this, you can safely ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #e5e5e5; margin: 32px 0;" />
            <p style="color: #9a9a9a; font-size: 12px;">
              ZIRO CMS - The next-generation content platform
            </p>
          </div>
        `,
        textContent: `Password Reset Request\n\nYou requested to reset your password. Visit this link to create a new password:\n\n${resetUrl}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, you can safely ignore this email.`,
      });
    } catch (emailError) {
      // Log error but don't expose to user - they still get generic success message
      console.error('Failed to send password reset email:', emailError);
    }
  }

  return c.json({
    success: true,
    data: { message: 'If the email exists, a reset link has been sent' },
  });
});

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
auth.post('/reset-password', async (c) => {
  const body = await c.req.json<{ token: string; newPassword: string }>();

  if (!body.token || !body.newPassword) {
    throw ApiError.badRequest('Token and new password are required');
  }

  if (!/^\d{6}$/.test(body.newPassword)) {
    throw ApiError.badRequest('Password must be a 6-digit PIN');
  }

  const tokenHash = await hashToken(body.token);
  const optionsRepo = new OptionsRepository(c.env.DB, 'default');
  const resetDataStr = await optionsRepo.get<string>(`password_reset:${tokenHash}`);

  if (!resetDataStr) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }

  const resetData = JSON.parse(resetDataStr) as { userId: string; expiresAt: string };

  // Check expiration
  if (new Date(resetData.expiresAt) < new Date()) {
    await optionsRepo.delete(`password_reset:${tokenHash}`);
    throw ApiError.badRequest('Reset token has expired');
  }

  // Update password
  const usersRepo = new UsersRepository(c.env.DB);
  const newPasswordHash = await hashPassword(body.newPassword);
  await usersRepo.update(resetData.userId, { passwordHash: newPasswordHash });

  // Delete reset token
  await optionsRepo.delete(`password_reset:${tokenHash}`);

  // Invalidate all sessions for security
  const sessionsRepo = new SessionsRepository(c.env.DB);
  await sessionsRepo.deleteAllForUser(resetData.userId);

  return c.json({
    success: true,
    data: { message: 'Password reset successfully' },
  });
});

/**
 * POST /api/auth/register
 * Register a new user (if enabled)
 * 
 * Rate limited: 3 attempts per minute per IP
 */
auth.post('/register', rateLimiter(), async (c) => {
  const body = await c.req.json<{
    email: string;
    password: string;
    name?: string;
  }>();

  if (!body.email || !body.password) {
    throw ApiError.badRequest('Email and password are required');
  }

  if (!/^\d{6}$/.test(body.password)) {
    throw ApiError.badRequest('Password must be a 6-digit PIN');
  }

  // Check if registration is enabled
  const optionsRepo = new OptionsRepository(c.env.DB, 'default');
  const registrationEnabled = await optionsRepo.get<string>('registration_enabled');

  if (registrationEnabled !== 'true') {
    throw ApiError.forbidden('Registration is disabled');
  }

  const usersRepo = new UsersRepository(c.env.DB);

  // Check if email exists
  const existing = await usersRepo.findByEmail(body.email);
  if (existing) {
    throw ApiError.badRequest('Email already registered');
  }

  // Create user
  const passwordHash = await hashPassword(body.password);
  const user = await usersRepo.create({
    email: body.email,
    passwordHash,
    ...(body.name && { name: body.name }),
    role: 'viewer', // Default role for new registrations
  });

  return c.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  }, 201);
});

// Helper to hash tokens
async function hashToken(token: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(token);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export { auth as authRoutes };
