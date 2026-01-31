/**
 * Users Routes - ZIRO 3.0 (Simplified)
 * 
 * User management endpoints:
 * - GET /api/users - List users (admin)
 * - GET /api/users/:id - Get user by ID
 * - PATCH /api/users/:id - Update user (self or admin)
 * - DELETE /api/users/:id - Delete user (admin)
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, requireRole } from '../middleware/auth';
import { UsersRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';

const users = new Hono<{ Bindings: Env }>();

// All routes require authentication
users.use('*', requireAuth());

/**
 * GET /api/users
 * List all users (admin only)
 */
users.get('/', requireRole(['admin', 'platform_admin']), async (c) => {
  const db = c.env.DB;
  const { page = '1', limit = '20', role } = c.req.query();

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  let whereClause = '1=1';
  const params: (string | number)[] = [];

  if (role) {
    whereClause += ' AND role = ?';
    params.push(role);
  }

  // Count total
  const countResult = await db.prepare(
    `SELECT COUNT(*) as count FROM users WHERE ${whereClause}`
  ).bind(...params).first<{ count: number }>();

  const total = countResult?.count || 0;

  // Get users (exclude password)
  const result = await db.prepare(`
    SELECT id, email, name, role, avatar, created_at, updated_at
    FROM users 
    WHERE ${whereClause}
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `).bind(...params, limitNum, offset).all();

  return c.json({
    data: result.results || [],
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum),
  });
});

/**
 * GET /api/users/:id
 * Get user by ID
 */
users.get('/:id', async (c) => {
  const { id } = c.req.param();
  const currentUser = c.get('user');
  
  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Non-admins can only view themselves
  if (currentUser.role !== 'admin' && currentUser.role !== 'platform_admin' && currentUser.sub !== id) {
    throw ApiError.forbidden('Cannot view other users');
  }

  return c.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatar: user.avatar,
    createdAt: user.createdAt,
  });
});

/**
 * PATCH /api/users/:id
 * Update user (self or admin)
 */
users.patch('/:id', async (c) => {
  const { id } = c.req.param();
  const currentUser = c.get('user');
  const body = await c.req.json<{ name?: string; role?: string; avatar?: string }>();

  // Non-admins can only update themselves
  if (currentUser.role !== 'admin' && currentUser.role !== 'platform_admin' && currentUser.sub !== id) {
    throw ApiError.forbidden('Cannot update other users');
  }

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Only admins can change roles
  if (body.role && !['admin', 'platform_admin'].includes(currentUser.role)) {
    throw ApiError.forbidden('Only admins can change roles');
  }

  // Update user
  await usersRepo.update(id, {
    name: body.name ?? user.name,
    role: (body.role as 'admin' | 'editor' | 'author' | 'viewer' | 'platform_admin' | 'tenant_admin') ?? user.role,
    avatar: body.avatar ?? user.avatar,
  });

  const updatedUser = await usersRepo.findById(id);

  return c.json({
    success: true,
    user: {
      id: updatedUser?.id,
      email: updatedUser?.email,
      name: updatedUser?.name,
      role: updatedUser?.role,
      avatar: updatedUser?.avatar,
    },
  });
});

/**
 * DELETE /api/users/:id
 * Delete user (admin only)
 */
users.delete('/:id', requireRole(['admin', 'platform_admin']), async (c) => {
  const { id } = c.req.param();

  const usersRepo = new UsersRepository(c.env.DB);
  const user = await usersRepo.findById(id);

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  await usersRepo.delete(id);

  console.log(`[USERS] User ${id} deleted by admin`);

  return c.json({
    success: true,
    message: 'User deleted',
  });
});

export default users;
