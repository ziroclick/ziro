/**
 * Posts Routes
 */

import { Hono } from 'hono';
import type { Env, PostType, PostStatus, ZiroNode } from '@ziro/types';
import { PostsRepository, TermsRepository, RevisionsRepository, TranslationsRepository } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole, optionalAuth } from '../middleware/auth';

const posts = new Hono<{ Bindings: Env }>();

/**
 * GET /api/posts
 * List posts with filtering and pagination
 * Public access allowed for status=published only
 */
posts.get('/', optionalAuth(), async (c) => {
  const user = c.get('user');
  const type = c.req.query('type') as PostType | undefined;
  let status = c.req.query('status') as PostStatus | undefined;
  const authorId = c.req.query('authorId');
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '20');
  const orderBy = c.req.query('orderBy');
  const order = c.req.query('order') as 'asc' | 'desc' | undefined;

  // Non-authenticated users can only see published posts
  if (!user) {
    status = 'published';
  }

  const tenantId = c.get('tenantId') || 'org_default';

  const postsRepo = new PostsRepository(c.env.DB);
  const { posts: postList, meta } = await postsRepo.list(
    {
      organizationId: tenantId,
      ...(type && { type }),
      ...(status && { status }),
      ...(authorId && { authorId })
    },
    {
      page,
      perPage,
      ...(orderBy && { orderBy }),
      ...(order && { order })
    }
  );

  c.header('X-Total-Count', String(meta.total));
  c.header('X-Page', String(meta.page));
  c.header('X-Per-Page', String(meta.perPage));

  return c.json({
    success: true,
    data: postList,
    meta,
  });
});

/**
 * GET /api/posts/public
 * List published posts (public endpoint)
 */
posts.get('/public', optionalAuth(), async (c) => {
  const type = (c.req.query('type') as PostType) || 'post';
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '20');

  const tenantId = c.get('tenantId') || 'org_default';

  const postsRepo = new PostsRepository(c.env.DB);
  const { posts: postList, meta } = await postsRepo.listPublished(tenantId, type, { page, perPage });

  return c.json({
    success: true,
    data: postList.map((post) => ({
      id: post.id,
      type: post.type,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      featuredImage: post.featuredImage,
      publishedAt: post.publishedAt,
    })),
    meta,
  });
});

/**
 * GET /api/posts/:id
 * Get single post by ID
 */
posts.get('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.findById(id);

  if (!post) {
    throw ApiError.notFound('Post');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (post.organizationId !== tenantId) {
    throw ApiError.notFound('Post');
  }

  // Get terms for this post
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const terms = await termsRepo.getForPost(id);

  return c.json({
    success: true,
    data: {
      ...post,
      content: postsRepo.getContent(post),
      terms,
    },
  });
});

/**
 * GET /api/posts/slug/:slug
 * Get post by slug (public)
 */
posts.get('/slug/:slug', optionalAuth(), async (c) => {
  const slug = c.req.param('slug');
  const type = (c.req.query('type') as PostType) || 'post';

  const postsRepo = new PostsRepository(c.env.DB);
  const tenantId = c.get('tenantId') || 'org_default';
  const post = await postsRepo.findBySlug(slug, tenantId, type);

  if (!post || post.status !== 'published') {
    throw ApiError.notFound('Post');
  }

  // Get terms
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const terms = await termsRepo.getForPost(post.id);

  return c.json({
    success: true,
    data: {
      ...post,
      content: postsRepo.getContent(post),
      terms,
    },
  });
});

/**
 * GET /api/posts/slug/:slug/locale/:locale
 * Get post with translation for specific locale
 */
posts.get('/slug/:slug/locale/:locale', optionalAuth(), async (c) => {
  const slug = c.req.param('slug');
  const locale = c.req.param('locale');
  const type = (c.req.query('type') as PostType) || 'post';

  const postsRepo = new PostsRepository(c.env.DB);
  const tenantId = c.get('tenantId') || 'org_default';
  const post = await postsRepo.findBySlug(slug, tenantId, type);

  if (!post || post.status !== 'published') {
    throw ApiError.notFound('Post');
  }

  // Get translation if locale differs from original
  let translatedData: { title?: string; excerpt?: string; content?: string; slug?: string } = {};

  if (locale !== (post.locale || 'es')) {
    const translation = await c.env.DB.prepare(`
      SELECT title, excerpt, content, slug 
      FROM content_translations 
      WHERE content_id = ? AND locale = ? AND is_published = 1
    `).bind(post.id, locale).first<{
      title: string;
      excerpt: string;
      content: string;
      slug: string;
    }>();

    if (translation) {
      translatedData = translation;
    }
  }

  // Get terms
  const termsRepo = new TermsRepository(c.env.DB, tenantId);
  const terms = await termsRepo.getForPost(post.id);

  // Get available translations for hreflang
  const translations = await c.env.DB.prepare(`
    SELECT locale, slug FROM content_translations WHERE content_id = ? AND is_published = 1
  `).bind(post.id).all<{ locale: string; slug: string }>();

  return c.json({
    success: true,
    data: {
      ...post,
      title: translatedData.title || post.title,
      excerpt: translatedData.excerpt || post.excerpt,
      content: translatedData.content ? JSON.parse(translatedData.content) : postsRepo.getContent(post),
      translatedSlug: translatedData.slug,
      locale,
      originalLocale: post.locale || 'es',
      terms,
      availableTranslations: [
        { locale: post.locale || 'es', slug: post.slug },
        ...(translations.results || []),
      ],
    },
  });
});

/**
 * POST /api/posts
 * Create a new post
 */
posts.post('/', requireAuth(), async (c) => {
  const userId = c.get('userId');
  const body = await c.req.json<{
    type?: PostType;
    slug?: string;
    title: string;
    content?: ZiroNode[];
    excerpt?: string;
    status?: PostStatus;
    featuredImage?: string;
    template?: string;
    parentId?: string;
    menuOrder?: number;
    terms?: { taxonomy: string; termIds: string[] }[];
  }>();

  if (!body.title) {
    throw ApiError.badRequest('Title is required');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.create({
    type: body.type || 'post',
    title: body.title,
    authorId: userId,
    organizationId: tenantId,
    ...(body.slug && { slug: body.slug }),
    ...(body.content && { content: body.content }),
    ...(body.excerpt && { excerpt: body.excerpt }),
    ...(body.status && { status: body.status }),
    ...(body.featuredImage && { featuredImage: body.featuredImage }),
    ...(body.template && { template: body.template }),
    ...(body.parentId && { parentId: body.parentId }),
    ...(body.menuOrder !== undefined && { menuOrder: body.menuOrder }),
  });

  // Set terms if provided
  if (body.terms?.length) {
    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    for (const { taxonomy, termIds } of body.terms) {
      await termsRepo.setForPost(post.id, taxonomy, termIds);
    }
  }

  return c.json({
    success: true,
    data: post,
  }, 201);
});

/**
 * PUT /api/posts/:id
 * Update a post
 */
posts.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');

  const body = await c.req.json<{
    slug?: string;
    title?: string;
    content?: ZiroNode[];
    excerpt?: string | null;
    status?: PostStatus;
    featuredImage?: string | null;
    template?: string | null;
    parentId?: string | null;
    menuOrder?: number;
    terms?: { taxonomy: string; termIds: string[] }[];
  }>();

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Post');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Post');
  }

  // Check permissions: author can only edit own posts
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only edit your own posts');
  }

  // Create revision before update
  if (existing.status === 'published' && (body.title || body.content)) {
    const revisionsRepo = new RevisionsRepository(c.env.DB);
    const tenantId = c.get('tenantId');

    if (tenantId) {
      await revisionsRepo.create({
        postId: id,
        organizationId: tenantId,
        content: JSON.stringify({
          title: existing.title,
          content: postsRepo.getContent(existing),
          excerpt: existing.excerpt,
        }),
        authorId: user.sub,
        changeSummary: 'Update published post',
      });
    }
  }

  const post = await postsRepo.update(id, {
    ...(body.slug && { slug: body.slug }),
    ...(body.title && { title: body.title }),
    ...(body.content && { content: body.content }),
    ...(body.excerpt !== undefined && { excerpt: body.excerpt }),
    ...(body.status && { status: body.status }),
    ...(body.featuredImage !== undefined && { featuredImage: body.featuredImage }),
    ...(body.template !== undefined && { template: body.template }),
    ...(body.parentId !== undefined && { parentId: body.parentId }),
    ...(body.menuOrder !== undefined && { menuOrder: body.menuOrder }),
  });

  // Update terms if provided
  if (body.terms?.length) {
    const termsRepo = new TermsRepository(c.env.DB, tenantId);
    for (const { taxonomy, termIds } of body.terms) {
      await termsRepo.setForPost(id, taxonomy, termIds);
    }
  }

  return c.json({
    success: true,
    data: post,
  });
});

/**
 * DELETE /api/posts/:id
 * Delete a post (move to trash)
 */
posts.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const user = c.get('user');
  const permanent = c.req.query('permanent') === 'true';

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Post');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Post');
  }

  // Check permissions
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only delete your own posts');
  }

  // Only admins can permanently delete
  if (permanent && user.role !== 'admin') {
    throw ApiError.forbidden('Only admins can permanently delete posts');
  }

  await postsRepo.delete(id, permanent);

  return c.json({
    success: true,
    data: { message: permanent ? 'Post permanently deleted' : 'Post moved to trash' },
  });
});

/**
 * POST /api/posts/:id/restore
 * Restore post from trash
 */
posts.post('/:id/restore', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const id = c.req.param('id');

  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.restore(id);

  if (!post) {
    throw ApiError.notFound('Post');
  }

  return c.json({
    success: true,
    data: post,
  });
});

/**
 * POST /api/posts/bulk-delete
 * Bulk delete posts
 */
posts.post('/bulk-delete', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const body = await c.req.json<{ ids: string[] }>();

  if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
    throw ApiError.badRequest('Post IDs are required');
  }

  const postsRepo = new PostsRepository(c.env.DB);
  let deleted = 0;

  for (const id of body.ids) {
    const success = await postsRepo.delete(id, false);
    if (success) deleted++;
  }

  return c.json({
    success: true,
    data: { deleted, total: body.ids.length },
  });
});

/**
 * POST /api/posts/bulk-status
 * Bulk update post status
 */
posts.post('/bulk-status', requireAuth(), requireRole(['admin', 'editor']), async (c) => {
  const body = await c.req.json<{ ids: string[]; status: PostStatus }>();

  if (!body.ids || !Array.isArray(body.ids) || body.ids.length === 0) {
    throw ApiError.badRequest('Post IDs are required');
  }

  if (!body.status) {
    throw ApiError.badRequest('Status is required');
  }

  const postsRepo = new PostsRepository(c.env.DB);
  let updated = 0;

  for (const id of body.ids) {
    const post = await postsRepo.update(id, { status: body.status });
    if (post) updated++;
  }

  return c.json({
    success: true,
    data: { updated, total: body.ids.length },
  });
});

/**
 * GET /api/posts/:id/revisions
 * List revisions for a post
 */
posts.get('/:id/revisions', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const revisionsRepo = new RevisionsRepository(c.env.DB);
  const revisions = await revisionsRepo.listByPostId(id);

  return c.json({
    success: true,
    data: revisions,
  });
});

/**
 * POST /api/posts/:id/revisions/:revisionId/restore
 * Restore a revision
 */
posts.post('/:id/revisions/:revisionId/restore', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const revisionId = c.req.param('revisionId');

  const revisionsRepo = new RevisionsRepository(c.env.DB);
  const revision = await revisionsRepo.findById(revisionId);

  if (!revision || revision.postId !== id) {
    throw ApiError.notFound('Revision');
  }

  const content = JSON.parse(revision.content);
  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (existing) {
    // Create backup of current state before restore
    const tenantId = c.get('tenantId');
    const user = c.get('user');

    if (tenantId) {
      await revisionsRepo.create({
        postId: id,
        organizationId: tenantId,
        content: JSON.stringify({
          title: existing.title,
          content: postsRepo.getContent(existing),
          excerpt: existing.excerpt,
        }),
        authorId: user.sub,
        changeSummary: `Auto-backup before restoring version ${revision.version}`,
      });
    }
  }

  const post = await postsRepo.update(id, {
    title: content.title,
    content: content.content,
    excerpt: content.excerpt,
  });

  return c.json({
    success: true,
    data: post,
  });
});

/**
 * GET /api/posts/:id/translations
 * Get translations for a post
 */
posts.get('/:id/translations', optionalAuth(), async (c) => {
  const id = c.req.param('id');
  const translationsRepo = new TranslationsRepository(c.env.DB);
  const translations = await translationsRepo.findByPostId(id);

  return c.json({
    success: true,
    data: translations,
  });
});

/**
 * POST /api/posts/:id/translations
 * Link a translation
 */
posts.post('/:id/translations', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{ localeId: string; translatedPostId: string }>();

  if (!body.localeId || !body.translatedPostId) {
    throw ApiError.badRequest('Locale ID and Translated Post ID are required');
  }

  const translationsRepo = new TranslationsRepository(c.env.DB);
  const translation = await translationsRepo.create({
    postId: id,
    localeId: body.localeId,
    translatedPostId: body.translatedPostId,
  });

  // Create reciprocal link
  await translationsRepo.create({
    postId: body.translatedPostId,
    localeId: 'default', // TODO: Get actual locale of source post
    translatedPostId: id,
  }).catch(() => { }); // Ignore if fails (e.g. duplicate)

  return c.json({
    success: true,
    data: translation,
  });
});

/**
 * POST /api/posts/:id/schedule
 * Schedule a post
 */
posts.post('/:id/schedule', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{ scheduledAt: string }>();

  if (!body.scheduledAt) {
    throw ApiError.badRequest('scheduledAt is required');
  }

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Post');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Post');
  }

  // Check permissions (author/admin)
  const user = c.get('user');
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only schedule your own posts');
  }

  const post = await postsRepo.update(id, {
    status: 'scheduled',
    scheduledAt: body.scheduledAt,
  });

  return c.json({
    success: true,
    data: post,
  });
});

/**
 * DELETE /api/posts/:id/schedule
 * Cancel scheduling (revert to draft)
 */
posts.delete('/:id/schedule', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const postsRepo = new PostsRepository(c.env.DB);
  const existing = await postsRepo.findById(id);

  if (!existing) {
    throw ApiError.notFound('Post');
  }

  const tenantId = c.get('tenantId') || 'org_default';
  if (existing.organizationId !== tenantId) {
    throw ApiError.notFound('Post');
  }

  // Check permissions
  const user = c.get('user');
  if (user.role === 'author' && existing.authorId !== user.sub) {
    throw ApiError.forbidden('You can only unschedule your own posts');
  }

  const post = await postsRepo.update(id, {
    status: 'draft',
    scheduledAt: null,
  });

  return c.json({
    success: true,
    data: post,
  });
});

export { posts as postsRoutes };
