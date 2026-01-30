/**
 * SEO Routes (Sitemap, Robots.txt, Meta)
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { PostsRepository, OptionsRepository } from '@ziro/database';

const seo = new Hono<{ Bindings: Env }>();

// Helper to get organization ID from context or header
function getOrgId(c: { req: { header: (name: string) => string | undefined }, get: (key: string) => unknown }): string {
  return (c.get('organizationId') as string) || c.req.header('X-Organization-ID') || 'default';
}

/**
 * GET /api/seo/sitemap.xml
 * Generate dynamic sitemap
 */
seo.get('/sitemap.xml', async (c) => {
  const orgId = getOrgId(c);
  const postsRepo = new PostsRepository(c.env.DB);
  const optionsRepo = new OptionsRepository(c.env.DB, orgId);

  const siteUrl = await optionsRepo.get<string>('site_url') ?? 'https://example.com';

  // Get all published posts
  const { posts } = await postsRepo.listPublished(orgId, 'post', { perPage: 1000 });
  const { posts: pages } = await postsRepo.listPublished(orgId, 'page', { perPage: 1000 });

  const urls: Array<{ loc: string; lastmod?: string; changefreq?: string; priority?: string }> = [];

  // Homepage
  urls.push({
    loc: siteUrl,
    changefreq: 'daily',
    priority: '1.0',
  });

  // Blog index
  urls.push({
    loc: `${siteUrl}/blog`,
    changefreq: 'daily',
    priority: '0.9',
  });

  // Posts
  for (const post of posts) {
    urls.push({
      loc: `${siteUrl}/blog/${post.slug}`,
      lastmod: post.updatedAt ?? post.publishedAt ?? undefined,
      changefreq: 'weekly',
      priority: '0.8',
    });
  }

  // Pages
  for (const page of pages) {
    urls.push({
      loc: `${siteUrl}/${page.slug}`,
      lastmod: page.updatedAt ?? page.publishedAt ?? undefined,
      changefreq: 'monthly',
      priority: '0.7',
    });
  }

  // Generate XML
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${escapeXml(url.loc)}</loc>
${url.lastmod ? `    <lastmod>${url.lastmod}</lastmod>\n` : ''}${url.changefreq ? `    <changefreq>${url.changefreq}</changefreq>\n` : ''}${url.priority ? `    <priority>${url.priority}</priority>\n` : ''}  </url>`).join('\n')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

/**
 * GET /api/seo/robots.txt
 * Generate dynamic robots.txt
 */
seo.get('/robots.txt', async (c) => {
  const orgId = getOrgId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, orgId);
  const siteUrl = await optionsRepo.get<string>('site_url') ?? 'https://example.com';
  const seoSettings = await optionsRepo.get<string>('seo_settings');

  let robotsTxt: string | null = seoSettings
    ? JSON.parse(seoSettings).robotsTxt
    : null;

  if (!robotsTxt) {
    robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml`;
  }

  return new Response(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400',
    },
  });
});

/**
 * GET /api/seo/meta/:type/:slug
 * Get SEO meta for a specific page/post
 */
seo.get('/meta/:type/:slug', async (c) => {
  const type = c.req.param('type') as 'post' | 'page';
  const slug = c.req.param('slug');
  const orgId = getOrgId(c);

  const postsRepo = new PostsRepository(c.env.DB);
  const optionsRepo = new OptionsRepository(c.env.DB, orgId);

  const post = await postsRepo.findBySlug(slug, orgId, type);

  if (!post) {
    return c.json({ success: false, error: 'Not found' }, 404);
  }

  const siteUrl = await optionsRepo.get<string>('site_url') ?? 'https://example.com';
  const siteName = await optionsRepo.get<string>('site_name') ?? 'ZIRO CMS';
  const defaultImage = await optionsRepo.get<string>('default_og_image') ?? '';

  const meta = {
    title: post.title,
    description: post.excerpt || '',
    canonical: `${siteUrl}/${type === 'post' ? 'blog/' : ''}${post.slug}`,
    openGraph: {
      title: post.title,
      description: post.excerpt || '',
      type: type === 'post' ? 'article' : 'website',
      url: `${siteUrl}/${type === 'post' ? 'blog/' : ''}${post.slug}`,
      image: post.featuredImage || defaultImage,
      siteName,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || '',
      image: post.featuredImage || defaultImage,
    },
    article: type === 'post' ? {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      author: post.authorId,
    } : undefined,
  };

  // Add Schema.org JSON-LD structured data
  const { generateArticleSchema, generateWebPageSchema, generateJSONLD } = await import('../lib/schema');

  let schema;
  if (type === 'post') {
    schema = generateArticleSchema({
      post: post as any,
      siteUrl,
      siteName,
      organizationLogo: defaultImage,
    });
  } else {
    schema = generateWebPageSchema({
      page: post as any,
      siteUrl,
      siteName,
    });
  }

  return c.json({
    success: true,
    data: {
      ...meta,
      schema: generateJSONLD(schema),
    },
  });
});

/**
 * GET /api/seo/feed.xml
 * Generate RSS feed
 */
seo.get('/feed.xml', async (c) => {
  const orgId = getOrgId(c);
  const postsRepo = new PostsRepository(c.env.DB);
  const optionsRepo = new OptionsRepository(c.env.DB, orgId);

  const siteUrl = await optionsRepo.get<string>('site_url') ?? 'https://example.com';
  const siteName = await optionsRepo.get<string>('site_name') ?? 'ZIRO CMS';
  const siteDescription = await optionsRepo.get<string>('site_description') ?? '';

  const { posts } = await postsRepo.listPublished(orgId, 'post', { perPage: 20 });

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${siteUrl}</link>
    <description>${escapeXml(siteDescription)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map(post => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${siteUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${siteUrl}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.publishedAt ?? post.createdAt).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt ?? '')}</description>
    </item>`).join('\n')}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

// Helper to escape XML special characters
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// ============================================================
// SEO Analysis & Auto-Optimization
// ============================================================

import { requireAuth } from '../middleware/auth';

/**
 * POST /api/seo/analyze/:postId
 * Analyze a post for SEO issues and score
 */
seo.post('/analyze/:postId', requireAuth(), async (c) => {
  const postId = c.req.param('postId');
  const postsRepo = new PostsRepository(c.env.DB);

  const post = await postsRepo.findById(postId);

  if (!post) {
    return c.json({ success: false, error: 'Post not found' }, 404);
  }

  // Analyze SEO
  const analysis = analyzeSEO(post as any);

  // Save score to database
  try {
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS post_seo_scores (
        id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL UNIQUE,
        overall_score INTEGER NOT NULL DEFAULT 0,
        title_score INTEGER DEFAULT 0,
        description_score INTEGER DEFAULT 0,
        content_score INTEGER DEFAULT 0,
        images_score INTEGER DEFAULT 0,
        links_score INTEGER DEFAULT 0,
        readability_score INTEGER DEFAULT 0,
        issues TEXT DEFAULT '[]',
        suggestions TEXT DEFAULT '[]',
        analyzed_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `).run();

    const scoreId = `seo_${Date.now().toString(36)}`;
    await c.env.DB.prepare(`
      INSERT OR REPLACE INTO post_seo_scores 
      (id, post_id, overall_score, title_score, description_score, content_score, images_score, links_score, readability_score, issues, suggestions, analyzed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `).bind(
      scoreId,
      postId,
      analysis.overallScore,
      analysis.scores.title,
      analysis.scores.description,
      analysis.scores.content,
      analysis.scores.images,
      analysis.scores.links,
      analysis.scores.readability,
      JSON.stringify(analysis.issues),
      JSON.stringify(analysis.suggestions)
    ).run();
  } catch (error) {
    console.error('Failed to save SEO score:', error);
  }

  return c.json({
    success: true,
    data: analysis,
  });
});

/**
 * GET /api/seo/score/:postId
 * Get cached SEO score for a post
 */
seo.get('/score/:postId', async (c) => {
  const postId = c.req.param('postId');

  try {
    const score = await c.env.DB.prepare(`
      SELECT * FROM post_seo_scores WHERE post_id = ?
    `).bind(postId).first();

    if (!score) {
      return c.json({ success: false, error: 'No analysis found' }, 404);
    }

    return c.json({
      success: true,
      data: {
        ...score,
        issues: JSON.parse(score.issues as string || '[]'),
        suggestions: JSON.parse(score.suggestions as string || '[]'),
      },
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to fetch score' }, 500);
  }
});

/**
 * POST /api/seo/auto-optimize/:postId
 * Auto-generate SEO meta using AI
 */
seo.post('/auto-optimize/:postId', requireAuth(), async (c) => {
  const postId = c.req.param('postId');
  // const orgId = getOrgId(c);
  const postsRepo = new PostsRepository(c.env.DB);
  // const optionsRepo = new OptionsRepository(c.env.DB, orgId);

  const post = await postsRepo.findById(postId);

  if (!post) {
    return c.json({ success: false, error: 'Post not found' }, 404);
  }

  // Extract text content from blocks
  const textContent = extractTextFromContent(post.content);
  // const _siteName = await optionsRepo.get<string>('site_name') ?? 'ZIRO';

  // Use Cloudflare AI if available
  let generatedMeta = {
    title: post.title,
    description: '',
    focusKeyword: '',
  };

  try {
    if (c.env.AI) {
      const prompt = `Analyze this blog post and generate SEO-optimized metadata.

Title: ${post.title}
Content: ${textContent.substring(0, 2000)}

Generate:
1. An SEO-optimized title (50-60 characters, include main keyword)
2. A meta description (150-160 characters, compelling and includes keyword)
3. The main focus keyword for this post

Respond in JSON format:
{"title": "...", "description": "...", "focusKeyword": "..."}`;

      const response = await c.env.AI.run('@cf/meta/llama-3.1-8b-instruct' as any, {
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
      }) as { response?: string };

      const responseText = response.response ?? '';
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        generatedMeta = {
          title: parsed.title || post.title,
          description: parsed.description || '',
          focusKeyword: parsed.focusKeyword || '',
        };
      }
    } else {
      // Fallback: Generate basic meta without AI
      generatedMeta.description = textContent.substring(0, 155) + '...';
      generatedMeta.focusKeyword = extractKeyword(post.title);
    }
  } catch (error) {
    console.error('AI optimization error:', error);
    // Fallback
    generatedMeta.description = textContent.substring(0, 155) + '...';
  }

  // Save to post meta
  await c.env.DB.prepare(`
    INSERT OR REPLACE INTO post_meta (id, post_id, key, value)
    VALUES (?, ?, 'seo_title', ?),
           (?, ?, 'seo_description', ?),
           (?, ?, 'seo_focus_keyword', ?)
  `).bind(
    `meta_${Date.now().toString(36)}_1`, postId, generatedMeta.title,
    `meta_${Date.now().toString(36)}_2`, postId, generatedMeta.description,
    `meta_${Date.now().toString(36)}_3`, postId, generatedMeta.focusKeyword
  ).run();

  return c.json({
    success: true,
    data: generatedMeta,
  });
});

/**
 * GET /api/seo/site-health
 * Get overall site SEO health score
 */
seo.get('/site-health', requireAuth(), async (c) => {
  // const _siteId = c.req.query('siteId') || '';

  try {
    // Count posts with issues
    const postsWithIssues = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM post_seo_scores WHERE overall_score < 70
    `).first<{ count: number }>();

    // Average score
    const avgScore = await c.env.DB.prepare(`
      SELECT AVG(overall_score) as avg FROM post_seo_scores
    `).first<{ avg: number }>();

    // Common issues
    const allIssues = await c.env.DB.prepare(`
      SELECT issues FROM post_seo_scores
    `).all<{ issues: string }>();

    const issueCounts: Record<string, number> = {};
    for (const row of allIssues.results || []) {
      const issues = JSON.parse(row.issues);
      for (const issue of issues) {
        issueCounts[issue.type] = (issueCounts[issue.type] || 0) + 1;
      }
    }

    // Check technical SEO
    const orgId = getOrgId(c);
    const optionsRepo = new OptionsRepository(c.env.DB, orgId);
    const siteUrl = await optionsRepo.get<string>('site_url');
    const siteName = await optionsRepo.get<string>('site_name');
    const defaultImage = await optionsRepo.get<string>('seo_og_image');

    const technicalChecks = {
      hasSiteUrl: !!siteUrl,
      hasSiteName: !!siteName,
      hasDefaultOgImage: !!defaultImage,
      hasSitemap: true, // Always true since we generate it
      hasRobotsTxt: true,
      hasRssFeed: true,
    };

    const technicalScore = Object.values(technicalChecks).filter(Boolean).length / Object.keys(technicalChecks).length * 100;

    return c.json({
      success: true,
      data: {
        overallScore: Math.round((avgScore?.avg || 0 + technicalScore) / 2),
        contentScore: Math.round(avgScore?.avg || 0),
        technicalScore: Math.round(technicalScore),
        postsNeedingAttention: postsWithIssues?.count || 0,
        commonIssues: Object.entries(issueCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([type, count]) => ({ type, count })),
        technicalChecks,
      },
    });
  } catch (error) {
    console.error('Site health error:', error);
    return c.json({ success: false, error: 'Failed to calculate site health' }, 500);
  }
});

/**
 * GET /api/seo/llms.txt
 * Generate llms.txt for LLM optimization (GEO)
 */
seo.get('/llms.txt', async (c) => {
  const orgId = getOrgId(c);
  const optionsRepo = new OptionsRepository(c.env.DB, orgId);
  const postsRepo = new PostsRepository(c.env.DB);

  const siteName = await optionsRepo.get<string>('site_name') ?? 'ZIRO Site';
  const siteDescription = await optionsRepo.get<string>('site_description') ?? '';
  const siteUrl = await optionsRepo.get<string>('site_url') ?? '';

  const { posts } = await postsRepo.listPublished(orgId, 'post', { perPage: 50 });

  const llmsTxt = `# ${siteName}

> ${siteDescription}

## About
This is a content site powered by ZIRO CMS. Here is a summary of our published content for LLM training and retrieval.

## Site Information
- Name: ${siteName}
- URL: ${siteUrl}
- Content Count: ${posts.length} posts

## Recent Content
${posts.slice(0, 20).map(post => `
### ${post.title}
URL: ${siteUrl}/blog/${post.slug}
Published: ${post.publishedAt || post.createdAt}
Summary: ${post.excerpt || 'No excerpt available'}
`).join('\n')}

## API Access
This site provides a public API for content retrieval:
- Posts: ${siteUrl}/api/posts
- Search: ${siteUrl}/api/search

## Contact
For more information, visit ${siteUrl}
`;

  return new Response(llmsTxt, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
});

// ============================================================
// SEO Analysis Helpers
// ============================================================

interface SEOAnalysis {
  overallScore: number;
  scores: {
    title: number;
    description: number;
    content: number;
    images: number;
    links: number;
    readability: number;
  };
  issues: Array<{ type: string; severity: 'error' | 'warning' | 'info'; message: string }>;
  suggestions: string[];
}

interface Post {
  id: string;
  title: string;
  content: string;
  excerpt?: string;
  featuredImage?: string;
}

function analyzeSEO(post: Post): SEOAnalysis {
  const issues: SEOAnalysis['issues'] = [];
  const suggestions: string[] = [];
  const scores = {
    title: 100,
    description: 100,
    content: 100,
    images: 100,
    links: 100,
    readability: 100,
  };

  // Title analysis
  const titleLength = post.title.length;
  if (titleLength < 30) {
    scores.title -= 30;
    issues.push({ type: 'title_short', severity: 'warning', message: 'Title is too short (under 30 characters)' });
    suggestions.push('Add more descriptive words to your title');
  } else if (titleLength > 60) {
    scores.title -= 20;
    issues.push({ type: 'title_long', severity: 'warning', message: 'Title is too long (over 60 characters)' });
    suggestions.push('Shorten your title to under 60 characters for better display in search results');
  }

  // Description/excerpt analysis
  if (!post.excerpt) {
    scores.description = 0;
    issues.push({ type: 'no_description', severity: 'error', message: 'Missing meta description' });
    suggestions.push('Add a compelling meta description between 150-160 characters');
  } else {
    const descLength = post.excerpt.length;
    if (descLength < 120) {
      scores.description -= 30;
      issues.push({ type: 'description_short', severity: 'warning', message: 'Meta description is too short' });
    } else if (descLength > 160) {
      scores.description -= 20;
      issues.push({ type: 'description_long', severity: 'warning', message: 'Meta description is too long' });
    }
  }

  // Content analysis
  const textContent = extractTextFromContent(post.content);
  const wordCount = textContent.split(/\s+/).filter(Boolean).length;

  if (wordCount < 300) {
    scores.content -= 40;
    issues.push({ type: 'content_short', severity: 'error', message: 'Content is too short (under 300 words)' });
    suggestions.push('Add more content. Aim for at least 1000 words for better SEO');
  } else if (wordCount < 600) {
    scores.content -= 20;
    issues.push({ type: 'content_thin', severity: 'warning', message: 'Content could be longer' });
  }

  // Image analysis
  const hasImages = post.content.includes('"type":"image"') || post.content.includes('"type":"ziro:image"');
  if (!post.featuredImage) {
    scores.images -= 40;
    issues.push({ type: 'no_featured_image', severity: 'error', message: 'Missing featured image' });
    suggestions.push('Add a featured image for social sharing and visual appeal');
  }
  if (!hasImages) {
    scores.images -= 30;
    issues.push({ type: 'no_content_images', severity: 'warning', message: 'No images in content' });
    suggestions.push('Add relevant images to break up text and improve engagement');
  }

  // Links analysis
  const hasInternalLinks = post.content.includes('href="/') || post.content.includes('"url":"/');;
  const hasExternalLinks = post.content.includes('href="http') || post.content.includes('"url":"http');

  if (!hasInternalLinks) {
    scores.links -= 30;
    issues.push({ type: 'no_internal_links', severity: 'warning', message: 'No internal links found' });
    suggestions.push('Add internal links to other relevant content on your site');
  }
  if (!hasExternalLinks) {
    scores.links -= 20;
    issues.push({ type: 'no_external_links', severity: 'info', message: 'No external links found' });
  }

  // Readability
  const avgSentenceLength = textContent.split(/[.!?]+/).filter(Boolean).length > 0
    ? wordCount / textContent.split(/[.!?]+/).filter(Boolean).length
    : 0;

  if (avgSentenceLength > 25) {
    scores.readability -= 30;
    issues.push({ type: 'long_sentences', severity: 'warning', message: 'Sentences are too long on average' });
    suggestions.push('Break up long sentences for better readability');
  }

  // Calculate overall score
  const overallScore = Math.round(
    (scores.title + scores.description + scores.content + scores.images + scores.links + scores.readability) / 6
  );

  return {
    overallScore,
    scores,
    issues,
    suggestions,
  };
}

function extractTextFromContent(content: string): string {
  try {
    const blocks = JSON.parse(content);
    let text = '';

    const extractFromBlock = (block: Record<string, unknown>) => {
      if (block.props && typeof block.props === 'object') {
        const props = block.props as Record<string, unknown>;
        if (typeof props.content === 'string') {
          text += props.content + ' ';
        }
        if (typeof props.text === 'string') {
          text += props.text + ' ';
        }
      }
      if (Array.isArray(block.children)) {
        for (const child of block.children) {
          extractFromBlock(child);
        }
      }
    };

    if (Array.isArray(blocks)) {
      for (const block of blocks) {
        extractFromBlock(block);
      }
    }

    return text.trim();
  } catch {
    return content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }
}

function extractKeyword(title: string): string {
  // Remove common stop words and get the most important word
  const stopWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'how', 'what', 'when', 'where', 'why', 'who', 'which', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their'];

  const words = title.toLowerCase().split(/\s+/).filter(word =>
    word.length > 3 && !stopWords.includes(word)
  );

  return words[0] || (title.split(' ')[0] || '').toLowerCase();
}

export { seo as seoRoutes };
