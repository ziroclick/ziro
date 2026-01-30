/**
 * Users Routes
 * CRUD operations for user management
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, requireRole, hashPassword } from '../middleware/auth';
import { nanoid } from 'nanoid';

const users = new Hono<{ Bindings: Env }>();

// Apply auth middleware to all routes
users.use('*', requireAuth());

// GET /users - List all users (admin/editor only)
users.get('/', requireRole(['admin', 'editor']), async (c) => {
  const db = c.env.DB;
  const { page = '1', limit = '20', role, search } = c.req.query();

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  let whereClause = '1=1';
  const params: (string | number)[] = [];

  if (role) {
    whereClause += ' AND role = ?';
    params.push(role);
  }

  if (search) {
    whereClause += ' AND (name LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  // Get total count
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
 * GET /api/users/me
 * Get current user profile
 */
users.get('/me', async (c) => {
  const user = c.get('user');
  const db = c.env.DB;

  const profile = await db.prepare(`
    SELECT id, email, name, role, avatar, created_at, updated_at
    FROM users 
    WHERE id = ?
  `).bind(user.sub).first();

  if (!profile) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json(profile);
});

/**
 * PUT /api/users/me
 * Update current user profile
 */
users.put('/me', async (c) => {
  const user = c.get('user');
  const db = c.env.DB;
  const data = await c.req.json<{ name?: string; email?: string; avatar?: string }>();
  const id = user.sub;
  const now = new Date().toISOString();

  // Validate email uniqueness if changing
  if (data.email) {
    const existing = await db.prepare(
      'SELECT id FROM users WHERE email = ? AND id != ?'
    ).bind(data.email, id).first();

    if (existing) {
      return c.json({ error: 'Email already exists' }, 409);
    }
  }

  // Build update query
  const updates: string[] = [];
  const params: (string | null)[] = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    params.push(data.name);
  }
  if (data.email !== undefined) {
    updates.push('email = ?');
    params.push(data.email);
  }
  if (data.avatar !== undefined) {
    updates.push('avatar = ?');
    params.push(data.avatar);
  }

  if (updates.length > 0) {
    updates.push('updated_at = ?');
    params.push(now);
    params.push(id);

    await db.prepare(`
        UPDATE users SET ${updates.join(', ')} WHERE id = ?
      `).bind(...params).run();
  }

  // Get updated user
  const updated = await db.prepare(`
    SELECT id, email, name, role, avatar, created_at, updated_at
    FROM users WHERE id = ?
  `).bind(id).first();

  return c.json(updated);
});

// GET /users/:id - Get single user
users.get('/:id', requireRole(['admin', 'editor']), async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');

  const user = await db.prepare(`
    SELECT id, email, name, role, avatar, created_at, updated_at
    FROM users 
    WHERE id = ?
  `).bind(id).first();

  if (!user) {
    return c.json({ error: 'User not found' }, 404);
  }

  return c.json(user);
});

// POST /users - Create new user (admin only)
users.post('/', requireRole(['admin']), async (c) => {
  const db = c.env.DB;
  const data = await c.req.json();
  const id = nanoid();
  const now = new Date().toISOString();

  // Validate required fields
  if (!data.email || !data.password || !data.name) {
    return c.json({ error: 'Email, password and name are required' }, 400);
  }

  // Check if email exists
  const existing = await db.prepare(
    'SELECT id FROM users WHERE email = ?'
  ).bind(data.email).first();

  if (existing) {
    return c.json({ error: 'Email already exists' }, 409);
  }

  // Hash password (simple for now, should use bcrypt in production)
  const hashedPassword = await hashPassword(data.password);

  await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, avatar, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    data.email,
    hashedPassword,
    data.name,
    data.role || 'viewer',
    data.avatar || null,
    now,
    now
  ).run();

  return c.json({
    id,
    email: data.email,
    name: data.name,
    role: data.role || 'viewer',
    avatar: data.avatar || null,
    created_at: now,
    updated_at: now,
  }, 201);
});

// PUT /users/:id - Update user (admin or self)
users.put('/:id', async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');
  const user = c.get('user');
  const data = await c.req.json();
  const now = new Date().toISOString();

  // Only admin can update other users, users can update themselves
  if (user.role !== 'admin' && user.sub !== id) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  // Only admin can change roles
  if (data.role && user.role !== 'admin') {
    delete data.role;
  }

  const existing = await db.prepare(
    'SELECT id FROM users WHERE id = ?'
  ).bind(id).first();

  if (!existing) {
    return c.json({ error: 'User not found' }, 404);
  }

  // Build update query
  const updates: string[] = [];
  const params: (string | null)[] = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    params.push(data.name);
  }
  if (data.role !== undefined) {
    updates.push('role = ?');
    params.push(data.role);
  }
  if (data.avatar !== undefined) {
    updates.push('avatar = ?');
    params.push(data.avatar);
  }
  if (data.password) {
    updates.push('password = ?');
    params.push(await hashPassword(data.password));
  }

  updates.push('updated_at = ?');
  params.push(now);
  params.push(id);

  await db.prepare(`
    UPDATE users SET ${updates.join(', ')} WHERE id = ?
  `).bind(...params).run();

  // Get updated user
  const updated = await db.prepare(`
    SELECT id, email, name, role, avatar, created_at, updated_at
    FROM users WHERE id = ?
  `).bind(id).first();

  return c.json(updated);
});

// DELETE /users/:id - Delete user (admin only)
users.delete('/:id', requireRole(['admin']), async (c) => {
  const db = c.env.DB;
  const id = c.req.param('id');
  const user = c.get('user');

  // Prevent self-deletion
  if (user.sub === id) {
    return c.json({ error: 'Cannot delete yourself' }, 400);
  }

  const existing = await db.prepare(
    'SELECT id FROM users WHERE id = ?'
  ).bind(id).first();

  if (!existing) {
    return c.json({ error: 'User not found' }, 404);
  }

  await db.prepare('DELETE FROM users WHERE id = ?').bind(id).run();

  return c.json({ success: true });
});

export default users;
