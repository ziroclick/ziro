/**
 * Search Routes (Vectorize-powered semantic search)
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PostsRepository } from '@ziro/database';
import { optionalAuth } from '../middleware/auth';
import { ApiError } from '../middleware/error';

const search = new Hono<{ Bindings: Env }>();

/**
 * GET /api/search
 * Search posts using semantic search (Vectorize)
 */
search.get('/', optionalAuth(), async (c) => {
  const query = c.req.query('q');
  const type = c.req.query('type') || 'post';
  const limit = Math.min(parseInt(c.req.query('limit') || '10'), 50);

  if (!query || query.length < 2) {
    throw ApiError.badRequest('Search query must be at least 2 characters');
  }

  // If Vectorize or AI is not available, fallback to SQL
  if (!c.env.VECTORIZE || !c.env.AI) {
    return fallbackSearch(c, query, type, limit);
  }

  try {
    // Generate embedding for query using Workers AI
    const embeddingResponse = await c.env.AI.run('@cf/baai/bge-base-en-v1.5', {
      text: query,
    }) as { data: number[][] };

    const queryEmbedding = embeddingResponse.data[0];

    if (!queryEmbedding) {
      throw new Error('Failed to generate embedding');
    }

    // Search in Vectorize
    const results = await c.env.VECTORIZE.query(queryEmbedding, {
      topK: limit,
      filter: {
        type,
        status: 'published',
      },
      returnMetadata: true,
    });

    // Get full post data for results
    const postsRepo = new PostsRepository(c.env.DB);
    const posts = await Promise.all(
      results.matches.map(async (match) => {
        const post = await postsRepo.findById(match.id);
        return post ? {
          ...post,
          score: match.score,
        } : null;
      })
    );

    return c.json({
      success: true,
      data: posts.filter(Boolean).map((post) => ({
        id: post!.id,
        type: post!.type,
        slug: post!.slug,
        title: post!.title,
        excerpt: post!.excerpt,
        featuredImage: post!.featuredImage,
        publishedAt: post!.publishedAt,
        score: (post as { score: number }).score,
      })),
      meta: {
        query,
        count: posts.filter(Boolean).length,
      },
    });
  } catch (error) {
    console.error('Search error:', error);

    // Fallback to basic SQL search if Vectorize fails
    return fallbackSearch(c, query, type, limit);
  }
});

/**
 * POST /api/search/index/:postId
 * Index a post in Vectorize (called after create/update)
 */
search.post('/index/:postId', async (c) => {
  const postId = c.req.param('postId');

  const postsRepo = new PostsRepository(c.env.DB);
  const post = await postsRepo.findById(postId);

  if (!post) {
    throw ApiError.notFound('Post');
  }

  // Only index published posts
  if (!c.env.VECTORIZE || !c.env.AI) {
    return c.json({ success: true, data: { message: 'Vectorize not configured, skipping index' } });
  }

  if (post.status !== 'published') {
    return c.json({
      success: true,
      data: { message: 'Post not indexed (not published)' },
    });
  }

  // Generate embedding
  const textToEmbed = `${post.title} ${post.excerpt || ''} ${stripHtml(JSON.stringify(post.content))}`.slice(0, 8000);

  const embeddingResponse = await c.env.AI.run('@cf/baai/bge-base-en-v1.5', {
    text: textToEmbed,
  }) as { data: number[][] };

  const embedding = embeddingResponse.data[0];

  if (!embedding) {
    throw ApiError.internal('Failed to generate embedding');
  }

  // Upsert to Vectorize
  await c.env.VECTORIZE.upsert([{
    id: post.id,
    values: embedding,
    metadata: {
      type: post.type,
      status: post.status,
      slug: post.slug,
      title: post.title,
    },
  }]);

  return c.json({
    success: true,
    data: { message: 'Post indexed successfully' },
  });
});

/**
 * DELETE /api/search/index/:postId
 * Remove post from search index
 */
search.delete('/index/:postId', async (c) => {
  const postId = c.req.param('postId');

  if (c.env.VECTORIZE) {
    await c.env.VECTORIZE.deleteByIds([postId]);
  }

  return c.json({
    success: true,
    data: { message: 'Post removed from index' },
  });
});

// Fallback to SQL LIKE search
async function fallbackSearch(c: any, query: string, type: string, limit: number) {
  const result = await c.env.DB.prepare(
    `SELECT id, type, slug, title, excerpt, featured_image, published_at
     FROM posts
     WHERE type = ? AND status = 'published'
       AND (title LIKE ? OR excerpt LIKE ?)
     ORDER BY published_at DESC
     LIMIT ?`
  ).bind(type, `%${query}%`, `%${query}%`, limit).all();

  return c.json({
    success: true,
    data: result.results.map((post: any) => ({
      id: post.id,
      type: post.type,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      featuredImage: post.featured_image,
      publishedAt: post.published_at,
      score: null,
    })),
    meta: {
      query,
      count: result.results.length,
      fallback: true,
    },
  });
}

// Strip HTML tags for text embedding
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export { search as searchRoutes };
