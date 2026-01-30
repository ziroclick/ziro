/**
 * Comments Routes
 */

import { Hono } from 'hono';
import type { Env, CommentStatus } from '@ziro/types';
import { CommentsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const comments = new Hono<{ Bindings: Env }>();

/**
 * GET /api/comments
 * List comments with filtering
 */
comments.get('/', requireAuth(), async (c) => {
  const postId = c.req.query('postId');
  const status = c.req.query('status') as CommentStatus | undefined;
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '20');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const { comments: commentsList, meta } = await commentsRepo.list(
    {
      ...(postId && { postId }),
      ...(status && { status })
    },
    { page, perPage }
  );

  return c.json({
    success: true,
    data: commentsList,
    meta,
  });
});

/**
 * GET /api/comments/post/:postId
 * Get comments for a post (public)
 */
comments.get('/post/:postId', optionalAuth(), async (c) => {
  const postId = c.req.param('postId');
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '50');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const { comments: commentsList, meta } = await commentsRepo.listApproved(postId, { page, perPage });

  return c.json({
    success: true,
    data: commentsList,
    meta,
  });
});

/**
 * GET /api/comments/:id
 * Get single comment
 */
comments.get('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const comment = await commentsRepo.findById(id);

  if (!comment) {
    throw ApiError.notFound('Comment');
  }

  return c.json({
    success: true,
    data: comment,
  });
});

/**
 * POST /api/comments
 * Create a new comment (public with moderation)
 */
comments.post('/', optionalAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{
    postId: string;
    content: string;
    authorName?: string;
    authorEmail?: string;
    authorUrl?: string;
    parentId?: string;
  }>();

  if (!body.postId || !body.content) {
    throw ApiError.badRequest('Post ID and content are required');
  }

  // If not logged in, require author info
  if (!userId && (!body.authorName || !body.authorEmail)) {
    throw ApiError.badRequest('Author name and email are required');
  }

  const commentsRepo = new CommentsRepository(c.env.DB);

  // Check if replies are allowed for parent
  if (body.parentId) {
    const parent = await commentsRepo.findById(body.parentId);
    if (!parent || parent.postId !== body.postId) {
      throw ApiError.badRequest('Invalid parent comment');
    }
  }

  const comment = await commentsRepo.create({
    postId: body.postId,
    content: body.content,
    authorId: userId || null,
    authorName: body.authorName || null,
    authorEmail: body.authorEmail || null,
    authorUrl: body.authorUrl || null,
    parentId: body.parentId || null,
    // Auto-approve for logged in users, pending for guests
    status: userId ? 'approved' : 'pending',
  });

  return c.json({
    success: true,
    data: comment,
  }, 201);
});

/**
 * PUT /api/comments/:id
 * Update comment (admin only can edit all, users only their own)
 */
comments.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const body = await c.req.json<{ content?: string; status?: CommentStatus }>();

  const commentsRepo = new CommentsRepository(c.env.DB);
  const existing = await commentsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Comment');
  }

  // Only admin/editor can change status or edit others' comments
  if (user.role !== 'admin' && user.role !== 'editor') {
    if (existing.authorId !== user.sub) {
      throw ApiError.forbidden('You can only edit your own comments');
    }
    // Non-admins can't change status
    delete body.status;
  }

  const comment = await commentsRepo.update(id, body);

  return c.json({
    success: true,
    data: comment,
  });
});

/**
 * POST /api/comments/:id/approve
 * Approve a comment
 */
comments.post('/:id/approve', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const comment = await commentsRepo.update(id, { status: 'approved' });

  if (!comment) {
    throw ApiError.notFound('Comment');
  }

  return c.json({
    success: true,
    data: comment,
  });
});

/**
 * POST /api/comments/:id/spam
 * Mark comment as spam
 */
comments.post('/:id/spam', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const comment = await commentsRepo.update(id, { status: 'spam' });

  if (!comment) {
    throw ApiError.notFound('Comment');
  }

  return c.json({
    success: true,
    data: comment,
  });
});

/**
 * GET /api/comments/:id/thread
 * Get comment thread (context)
 */
comments.get('/:id/thread', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const commentsRepo = new CommentsRepository(c.env.DB);

  // Get the main comment
  const comment = await commentsRepo.findById(id);
  if (!comment) {
    throw ApiError.notFound('Comment');
  }

  // Get replies (children)
  const allComments = await commentsRepo.list({ postId: comment.postId });

  // Naive thread construction
  const replies = allComments.comments.filter(reply => reply.parentId === id);
  let parent = null;
  if (comment.parentId) {
    parent = allComments.comments.find(p => p.id === comment.parentId);
  }

  return c.json({
    success: true,
    data: {
      parent,
      comment,
      replies
    }
  });
});

/**
 * POST /api/comments/:id/reply
 * Reply to a comment (admin/editor)
 */
comments.post('/:id/reply', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const body = await c.req.json<{ content: string }>();

  if (!body.content) {
    throw ApiError.badRequest('Content is required');
  }

  const commentsRepo = new CommentsRepository(c.env.DB);
  const parent = await commentsRepo.findById(id);

  if (!parent) {
    throw ApiError.notFound('Parent comment');
  }

  const reply = await commentsRepo.create({
    postId: parent.postId,
    parentId: id, // Explicitly set parentId to the comment being replied to
    content: body.content,
    authorId: user.sub,
    authorName: user.email.split('@')[0] || null,
    authorEmail: user.email,
    status: 'approved', // Admin replies are auto-approved
  });

  return c.json({
    success: true,
    data: reply,
  }, 201);
});

/**
 * DELETE /api/comments/:id
 * Delete a comment
 */
comments.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');

  const commentsRepo = new CommentsRepository(c.env.DB);
  const existing = await commentsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Comment');
  }

  // Only admin/editor can delete others' comments
  if (user.role !== 'admin' && user.role !== 'editor' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only delete your own comments');
  }

  await commentsRepo.delete(id);

  return c.json({
    success: true,
    data: { message: 'Comment deleted successfully' },
  });
});

/**
 * GET /api/comments/counts
 * Get comment counts by status
 */
comments.get('/counts', requireAuth(), async (c) => {
  const commentsRepo = new CommentsRepository(c.env.DB);
  const counts = await commentsRepo.getCounts();

  return c.json({
    success: true,
    data: counts,
  });
});

export { comments as commentsRoutes };
