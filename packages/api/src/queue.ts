/**
 * Queue Handler
 * 
 * Processes background jobs from Cloudflare Queues.
 */

import type { Env } from '@ziro/types';

interface QueueMessage {
  type: string;
  [key: string]: unknown;
}

interface WordPressImportMessage extends QueueMessage {
  type: 'import:wordpress';
  jobId: string;
  fileKey: string | null;
  url: string | null;
}

interface IndexPostMessage extends QueueMessage {
  type: 'search:index';
  postId: string;
}

interface ProcessMediaMessage extends QueueMessage {
  type: 'media:process';
  mediaId: string;
  r2Key: string;
}

type Message = WordPressImportMessage | IndexPostMessage | ProcessMediaMessage;

export const queueHandler = {
  async queue(batch: MessageBatch<Message>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        await processMessage(message.body, env);
        message.ack();
      } catch (error) {
        console.error('Queue processing error:', error);
        message.retry();
      }
    }
  },
};

async function processMessage(msg: Message, env: Env): Promise<void> {
  switch (msg.type) {
    case 'import:wordpress':
      await processWordPressImport(msg, env);
      break;

    case 'search:index':
      await processSearchIndex(msg, env);
      break;

    case 'media:process':
      await processMedia(msg, env);
      break;

    default:
      console.warn('Unknown message type:', (msg as QueueMessage).type);
  }
}

/**
 * Process WordPress import job
 */
async function processWordPressImport(msg: WordPressImportMessage, env: Env): Promise<void> {
  const { jobId, fileKey, url } = msg;
  // Get extended data from onboarding imports
  const wpUrl = (msg as any).wpUrl as string | undefined;
  const organizationId = (msg as any).organizationId as string | undefined;
  const userId = (msg as any).userId as string | undefined;

  // Update job status
  await updateJobStatus(env, jobId, 'processing', 0);

  try {
    let xmlContent: string;

    // Get XML content from file, URL, or WordPress REST API
    if (fileKey) {
      const file = await env.R2.get(fileKey);
      if (!file) throw new Error('Import file not found');
      xmlContent = await file.text();
    } else if (url) {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch import URL');
      xmlContent = await response.text();
    } else if (wpUrl) {
      // Fetch WordPress export via REST API
      xmlContent = await fetchWordPressExport(wpUrl);
    } else {
      throw new Error('No file or URL provided');
    }

    // Parse WordPress export XML
    const parsed = parseWordPressXML(xmlContent);

    const stats = {
      posts: { total: parsed.posts.length, imported: 0, failed: 0 },
      pages: { total: parsed.pages.length, imported: 0, failed: 0 },
      media: { total: parsed.media.length, imported: 0, failed: 0 },
      terms: { total: parsed.categories.length + parsed.tags.length, imported: 0, failed: 0 },
    };
    const issues: Array<{ severity: string; type: string; message: string }> = [];

    // Import categories first
    await updateJobStatus(env, jobId, 'processing', 10, stats, issues);
    for (const category of parsed.categories) {
      try {
        await importTerm(env, category, 'category', organizationId);
        stats.terms.imported++;
      } catch (err) {
        stats.terms.failed++;
        issues.push({ severity: 'warning', type: 'term_import', message: `Failed to import category: ${category.name}` });
      }
    }

    // Import tags
    await updateJobStatus(env, jobId, 'processing', 20, stats, issues);
    for (const tag of parsed.tags) {
      try {
        await importTerm(env, tag, 'tag', organizationId);
        stats.terms.imported++;
      } catch (err) {
        stats.terms.failed++;
        issues.push({ severity: 'warning', type: 'term_import', message: `Failed to import tag: ${tag.name}` });
      }
    }

    // Import posts
    await updateJobStatus(env, jobId, 'processing', 30, stats, issues);
    let progress = 30;
    const postIncrement = 30 / Math.max(parsed.posts.length, 1);

    for (const post of parsed.posts) {
      try {
        await importPost(env, post, 'post', userId || 'usr_admin_001', organizationId);
        stats.posts.imported++;
      } catch (err) {
        stats.posts.failed++;
        issues.push({ severity: 'warning', type: 'post_import', message: `Failed to import post: ${post.title}` });
      }
      progress += postIncrement;
      await updateJobStatus(env, jobId, 'processing', Math.floor(progress), stats, issues);
    }

    // Import pages
    await updateJobStatus(env, jobId, 'processing', 60, stats, issues);
    const pageIncrement = 20 / Math.max(parsed.pages.length, 1);

    for (const page of parsed.pages) {
      try {
        await importPost(env, page, 'page', userId || 'usr_admin_001', organizationId);
        stats.pages.imported++;
      } catch (err) {
        stats.pages.failed++;
        issues.push({ severity: 'warning', type: 'page_import', message: `Failed to import page: ${page.title}` });
      }
      progress += pageIncrement;
      await updateJobStatus(env, jobId, 'processing', Math.floor(progress), stats, issues);
    }

    // Import media URLs (download in background)
    await updateJobStatus(env, jobId, 'processing', 80, stats, issues);
    for (const mediaItem of parsed.media) {
      try {
        await importMedia(env, mediaItem, userId || 'usr_admin_001', organizationId);
        stats.media.imported++;
      } catch (err) {
        stats.media.failed++;
        issues.push({ severity: 'warning', type: 'media_import', message: `Failed to import media: ${mediaItem.url}` });
      }
    }

    // Complete
    await updateJobStatus(env, jobId, 'completed', 100, stats, issues);

    // Send email notification if this is from onboarding
    if (userId && env.BREVO_API_KEY) {
      try {
        const userResult = await env.DB.prepare('SELECT email, name FROM users WHERE id = ?').bind(userId).first<{ email: string; name: string }>();
        if (userResult) {
          const { EmailService } = await import('./services/email');
          const emailService = new EmailService(
            env.BREVO_API_KEY,
            { email: env.BREVO_SENDER_EMAIL || 'noreply@ziro.app', name: 'ZIRO' }
          );

          const site = await env.DB.prepare('SELECT subdomain FROM sites WHERE organization_id = ? LIMIT 1').bind(organizationId).first<{ subdomain: string }>();
          const adminUrl = site ? `https://${site.subdomain}.ziro.app/admin` : 'https://admin.ziro.app';

          await emailService.sendImportCompleteEmail(
            userResult.email,
            userResult.name,
            {
              posts: stats.posts.imported,
              pages: stats.pages.imported,
              media: stats.media.imported,
              categories: stats.terms.imported,
            },
            adminUrl
          );
        }
      } catch (emailErr) {
        console.error('Failed to send import complete email:', emailErr);
      }
    }

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    await updateJobStatus(env, jobId, 'failed', 0, {}, [
      { severity: 'critical', type: 'import_error', message: errorMessage },
    ]);
    throw error;
  }
}

/**
 * Fetch WordPress export via REST API or WXR
 */
async function fetchWordPressExport(wpUrl: string): Promise<string> {
  // Try to get WXR export from WordPress REST API
  // First, try the /wp-json/wp/v2/posts endpoint as a test
  const testUrl = `${wpUrl}/wp-json/wp/v2/posts?per_page=1`;

  try {
    const testResponse = await fetch(testUrl);
    if (testResponse.ok) {
      // WordPress REST API is available - fetch all content
      const posts = await fetchAllFromWPAPI(`${wpUrl}/wp-json/wp/v2/posts`);
      const pages = await fetchAllFromWPAPI(`${wpUrl}/wp-json/wp/v2/pages`);
      const categories = await fetchAllFromWPAPI(`${wpUrl}/wp-json/wp/v2/categories`);
      const tags = await fetchAllFromWPAPI(`${wpUrl}/wp-json/wp/v2/tags`);
      const media = await fetchAllFromWPAPI(`${wpUrl}/wp-json/wp/v2/media`);

      // Convert to pseudo-WXR format
      return JSON.stringify({ posts, pages, categories, tags, media, format: 'json' });
    }
  } catch (e) {
    console.log('WordPress REST API not available, trying WXR...');
  }

  // Fallback: Try common export URLs
  const exportUrls = [
    `${wpUrl}/wp-admin/export.php?content=all`,
    `${wpUrl}/export`,
  ];

  for (const exportUrl of exportUrls) {
    try {
      const response = await fetch(exportUrl);
      if (response.ok) {
        return await response.text();
      }
    } catch (e) {
      continue;
    }
  }

  throw new Error('Could not access WordPress export. Make sure the site is accessible or upload a WXR file.');
}

async function fetchAllFromWPAPI(url: string): Promise<any[]> {
  const items: any[] = [];
  let page = 1;

  while (page <= 10) { // Max 10 pages
    const response = await fetch(`${url}?per_page=100&page=${page}`);
    if (!response.ok) break;

    const data = await response.json() as any[];
    if (data.length === 0) break;

    items.push(...data);
    page++;
  }

  return items;
}

/** 
 * Parse WordPress XML (WXR) or JSON format
 */
interface WPPost {
  title: string;
  content: string;
  excerpt: string;
  slug: string;
  status: string;
  date: string;
}

interface WPTerm {
  name: string;
  slug: string;
  description?: string;
}

interface WPMedia {
  url: string;
  title: string;
  alt?: string;
  mimeType?: string;
}

interface ParsedWP {
  posts: WPPost[];
  pages: WPPost[];
  media: WPMedia[];
  categories: WPTerm[];
  tags: WPTerm[];
}

function parseWordPressXML(content: string): ParsedWP {
  // Check if it's JSON (from REST API)
  if (content.startsWith('{')) {
    const data = JSON.parse(content);
    if (data.format === 'json') {
      return {
        posts: (data.posts || []).map((p: any) => ({
          title: p.title?.rendered || p.title || '',
          content: p.content?.rendered || p.content || '',
          excerpt: p.excerpt?.rendered || p.excerpt || '',
          slug: p.slug || '',
          status: p.status || 'draft',
          date: p.date || new Date().toISOString(),
        })),
        pages: (data.pages || []).map((p: any) => ({
          title: p.title?.rendered || p.title || '',
          content: p.content?.rendered || p.content || '',
          excerpt: p.excerpt?.rendered || p.excerpt || '',
          slug: p.slug || '',
          status: p.status || 'draft',
          date: p.date || new Date().toISOString(),
        })),
        media: (data.media || []).map((m: any) => ({
          url: m.source_url || m.guid?.rendered || '',
          title: m.title?.rendered || m.title || '',
          alt: m.alt_text || '',
          mimeType: m.mime_type || '',
        })),
        categories: (data.categories || []).map((c: any) => ({
          name: c.name || '',
          slug: c.slug || '',
          description: c.description || '',
        })),
        tags: (data.tags || []).map((t: any) => ({
          name: t.name || '',
          slug: t.slug || '',
          description: t.description || '',
        })),
      };
    }
  }

  // Parse WXR XML
  const result: ParsedWP = {
    posts: [],
    pages: [],
    media: [],
    categories: [],
    tags: [],
  };

  // Simple XML parsing (basic regex approach for Workers environment)
  // Extract items
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(content)) !== null) {
    const item = match[1] ?? '';
    const postType = extractTag(item, 'wp:post_type') || 'post';

    if (postType === 'post') {
      result.posts.push({
        title: extractTag(item, 'title') || '',
        content: extractCDATA(item, 'content:encoded') || '',
        excerpt: extractCDATA(item, 'excerpt:encoded') || '',
        slug: extractTag(item, 'wp:post_name') || '',
        status: extractTag(item, 'wp:status') || 'draft',
        date: extractTag(item, 'wp:post_date') || new Date().toISOString(),
      });
    } else if (postType === 'page') {
      result.pages.push({
        title: extractTag(item, 'title') || '',
        content: extractCDATA(item, 'content:encoded') || '',
        excerpt: extractCDATA(item, 'excerpt:encoded') || '',
        slug: extractTag(item, 'wp:post_name') || '',
        status: extractTag(item, 'wp:status') || 'draft',
        date: extractTag(item, 'wp:post_date') || new Date().toISOString(),
      });
    } else if (postType === 'attachment') {
      result.media.push({
        url: extractTag(item, 'guid') || '',
        title: extractTag(item, 'title') || '',
        alt: extractMeta(item, '_wp_attachment_image_alt') || '',
      });
    }
  }

  const catRegex = /<wp:category>([\s\S]*?)<\/wp:category>/g;
  while ((match = catRegex.exec(content)) !== null) {
    const catContent = match[1] ?? '';
    result.categories.push({
      name: extractCDATA(catContent, 'wp:cat_name'),
      slug: extractTag(catContent, 'wp:category_nicename'),
      description: extractCDATA(catContent, 'wp:category_description'),
    });
  }

  const tagRegex = /<wp:tag>([\s\S]*?)<\/wp:tag>/g;
  while ((match = tagRegex.exec(content)) !== null) {
    const tagContent = match[1] ?? '';
    result.tags.push({
      name: extractCDATA(tagContent, 'wp:tag_name'),
      slug: extractTag(tagContent, 'wp:tag_slug'),
      description: extractCDATA(tagContent, 'wp:tag_description'),
    });
  }

  return result;
}

function extractTag(content: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}>([^<]*)</${tagName}>`, 'i');
  const match = content.match(regex);
  return match?.[1]?.trim() ?? '';
}

function extractCDATA(content: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tagName}>`, 'i');
  const match = content.match(regex);
  return match?.[1] ?? '';
}

function extractMeta(content: string, metaKey: string): string {
  const regex = new RegExp(`<wp:meta_key>${metaKey}</wp:meta_key>\\s*<wp:meta_value><!\\[CDATA\\[([^\\]]*?)\\]\\]></wp:meta_value>`, 'i');
  const match = content.match(regex);
  return match?.[1] ?? '';
}

/**
 * Import a term (category or tag) into the database
 */
async function importTerm(env: Env, term: WPTerm, taxonomy: string, _organizationId?: string): Promise<void> {
  const id = `term_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  await env.DB.prepare(`
    INSERT OR IGNORE INTO terms (id, taxonomy, name, slug, description, count)
    VALUES (?, ?, ?, ?, ?, 0)
  `).bind(id, taxonomy, term.name, term.slug || slugify(term.name), term.description || '').run();
}

/**
 * Import a post or page into the database  
 */
async function importPost(env: Env, post: WPPost, type: string, authorId: string, organizationId?: string): Promise<void> {
  const id = `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // Convert HTML content to ZIRO blocks (simplified)
  const content = JSON.stringify([{
    id: `block_${Date.now()}`,
    type: 'ziro:paragraph',
    props: { content: post.content },
  }]);

  const status = post.status === 'publish' ? 'published' : 'draft';

  await env.DB.prepare(`
    INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, organization_id, created_at, updated_at, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    id,
    type,
    post.slug || slugify(post.title),
    post.title,
    content,
    post.excerpt || null,
    status,
    authorId,
    organizationId || null,
    post.date || new Date().toISOString(),
    new Date().toISOString(),
    status === 'published' ? (post.date || new Date().toISOString()) : null
  ).run();
}

/**
 * Import media item
 */
async function importMedia(env: Env, media: WPMedia, authorId: string, organizationId?: string): Promise<void> {
  if (!media.url) return;

  const id = `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const filename = media.url.split('/').pop() || 'unknown';

  // Don't download the file, just record the URL for later
  await env.DB.prepare(`
    INSERT INTO media (id, filename, mime_type, size, r2_key, alt, author_id, organization_id, created_at)
    VALUES (?, ?, ?, 0, ?, ?, ?, ?, datetime('now'))
  `).bind(
    id,
    filename,
    media.mimeType || 'image/jpeg',
    `imported/${filename}`, // Placeholder key until downloaded
    media.alt || media.title || '',
    authorId,
    organizationId || null
  ).run();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 200);
}

/**
 * Process search indexing
 */
async function processSearchIndex(msg: IndexPostMessage, env: Env): Promise<void> {
  const { postId } = msg;

  // Get post
  const post = await env.DB.prepare(
    'SELECT id, type, slug, title, excerpt, content, status FROM posts WHERE id = ?'
  ).bind(postId).first<{
    id: string;
    type: string;
    slug: string;
    title: string;
    excerpt: string | null;
    content: string;
    status: string;
  }>();

  if (!post || post.status !== 'published') {
    // Remove from index if not published
    if (env.VECTORIZE) {
      await env.VECTORIZE.deleteByIds([postId]);
    }
    return;
  }

  // Generate embedding
  const textToEmbed = `${post.title} ${post.excerpt || ''} ${stripHtml(post.content)}`.slice(0, 8000);

  const embeddingResponse = await env.AI.run('@cf/baai/bge-base-en-v1.5', {
    text: textToEmbed,
  }) as { data: number[][] };

  const embedding = embeddingResponse.data[0];
  if (!embedding) return;

  // Upsert to Vectorize
  if (env.VECTORIZE) {
    await env.VECTORIZE.upsert([{
      id: post.id,
      values: embedding,
      metadata: {
        type: post.type,
        status: post.status,
        slug: post.slug,
        title: post.title,
      },
    }]);
  }
}

/**
 * Process media (e.g., image optimization)
 */
async function processMedia(msg: ProcessMediaMessage, env: Env): Promise<void> {
  const { mediaId, r2Key } = msg;

  // Get file from R2
  const file = await env.R2.get(r2Key);
  if (!file) return;

  // For now, just log - actual implementation would resize/optimize images
  console.log(`Processing media: ${mediaId}, key: ${r2Key}`);

  // TODO: Image optimization using Workers AI or external service
}

// Helper to update job status
async function updateJobStatus(
  env: Env,
  jobId: string,
  status: string,
  progress: number,
  stats?: object,
  issues?: Array<{ severity: string; type: string; message: string }>
): Promise<void> {


  await env.DB.prepare(
    `UPDATE import_jobs 
     SET status = ?, progress = ?, stats = ?, issues = ?, 
         completed_at = ${status === 'completed' || status === 'failed' ? "datetime('now')" : 'completed_at'}
     WHERE id = ?`
  ).bind(
    status,
    progress,
    JSON.stringify(stats || {}),
    JSON.stringify(issues || []),
    jobId
  ).run();
}

// Strip HTML for embedding
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

// Type for Cloudflare Queue batch
interface MessageBatch<T> {
  messages: Array<{
    body: T;
    ack(): void;
    retry(): void;
  }>;
}
