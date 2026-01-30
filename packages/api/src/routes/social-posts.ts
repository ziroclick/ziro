/**
 * Social Posts Management
 * 
 * Manages the relationship between blog posts and their social media versions.
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { optionalAuth } from '../middleware/auth';
import type { SocialAccount } from '../services/social/base';
import { ensureSocialPostsTable } from '../services/social/db-helpers';

const socialPosts = new Hono<{ Bindings: Env }>();

socialPosts.use('/*', optionalAuth());

// ============================================================
// Platform Specifications (CRITICAL FOR PRODUCTION)
// ============================================================

export const PLATFORM_SPECS = {
  twitter: {
    name: 'Twitter / X',
    text: {
      maxChars: 280,
      truncateAt: 275, // Leave room for "..."
      hashtagsIncluded: true,
      urlLength: 23, // Twitter shortens all URLs
    },
    media: {
      images: {
        maxCount: 4,
        maxSizeMB: 5,
        formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        dimensions: {
          min: { width: 600, height: 335 },
          max: { width: 4096, height: 4096 },
          recommended: { width: 1200, height: 675 }, // 16:9
          aspectRatios: ['16:9', '1:1', '4:5'],
        },
      },
      videos: {
        maxCount: 1,
        maxSizeMB: 512,
        maxDurationSec: 140, // 2:20
        formats: ['mp4', 'mov'],
        dimensions: {
          min: { width: 32, height: 32 },
          max: { width: 1920, height: 1200 },
          recommended: { width: 1280, height: 720 },
        },
        fps: { min: 25, max: 60 },
        bitrate: { max: 25000 }, // kbps
      },
    },
  },

  instagram: {
    name: 'Instagram',
    text: {
      maxChars: 2200,
      truncateAt: 2195,
      hashtagsIncluded: true,
      maxHashtags: 30,
    },
    media: {
      images: {
        maxCount: 10,
        maxSizeMB: 8,
        formats: ['jpg', 'jpeg', 'png'],
        dimensions: {
          square: { width: 1080, height: 1080 },
          portrait: { width: 1080, height: 1350 }, // 4:5
          landscape: { width: 1080, height: 566 }, // 1.91:1
          story: { width: 1080, height: 1920 }, // 9:16
        },
        aspectRatios: ['1:1', '4:5', '1.91:1', '9:16'],
      },
      videos: {
        maxCount: 1,
        maxSizeMB: 100,
        feed: {
          maxDurationSec: 60,
          dimensions: { width: 1080, height: 1080 },
        },
        reels: {
          maxDurationSec: 90,
          dimensions: { width: 1080, height: 1920 },
        },
        story: {
          maxDurationSec: 60,
          dimensions: { width: 1080, height: 1920 },
        },
        formats: ['mp4', 'mov'],
      },
    },
  },

  linkedin: {
    name: 'LinkedIn',
    text: {
      maxChars: 3000,
      truncateAt: 2995,
      hashtagsIncluded: true,
      maxHashtags: 5, // Best practice
    },
    media: {
      images: {
        maxCount: 9,
        maxSizeMB: 8,
        formats: ['jpg', 'jpeg', 'png', 'gif'],
        dimensions: {
          recommended: { width: 1200, height: 627 }, // 1.91:1
          square: { width: 1200, height: 1200 },
        },
      },
      videos: {
        maxCount: 1,
        maxSizeMB: 5120, // 5GB
        maxDurationSec: 600, // 10 min
        formats: ['mp4', 'avi', 'mov', 'mkv'],
        dimensions: {
          min: { width: 256, height: 144 },
          max: { width: 4096, height: 2304 },
          recommended: { width: 1920, height: 1080 },
        },
      },
      documents: {
        maxSizeMB: 100,
        formats: ['pdf', 'ppt', 'pptx', 'doc', 'docx'],
      },
    },
  },

  facebook: {
    name: 'Facebook',
    text: {
      maxChars: 63206,
      truncateAt: 500, // Best practice for engagement
      hashtagsIncluded: true,
    },
    media: {
      images: {
        maxCount: 10,
        maxSizeMB: 8,
        formats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
        dimensions: {
          recommended: { width: 1200, height: 630 },
          square: { width: 1080, height: 1080 },
        },
      },
      videos: {
        maxCount: 1,
        maxSizeMB: 4096,
        maxDurationSec: 14400, // 4 hours
        formats: ['mp4', 'mov'],
        dimensions: {
          recommended: { width: 1280, height: 720 },
        },
      },
    },
  },

  tiktok: {
    name: 'TikTok',
    text: {
      maxChars: 2200,
      truncateAt: 2195,
      hashtagsIncluded: true,
    },
    media: {
      videos: {
        maxCount: 1,
        maxSizeMB: 287,
        maxDurationSec: 180, // 3 min for most accounts
        formats: ['mp4', 'mov', 'webm'],
        dimensions: {
          recommended: { width: 1080, height: 1920 }, // 9:16
        },
        fps: { recommended: 30 },
      },
    },
  },

  bluesky: {
    name: 'Bluesky',
    text: {
      maxChars: 300,
      truncateAt: 295,
      hashtagsIncluded: false, // Not supported
    },
    media: {
      images: {
        maxCount: 4,
        maxSizeMB: 1,
        formats: ['jpg', 'jpeg', 'png', 'webp'],
        dimensions: {
          max: { width: 2000, height: 2000 },
        },
      },
    },
  },

  threads: {
    name: 'Threads',
    text: {
      maxChars: 500,
      truncateAt: 495,
      hashtagsIncluded: false,
    },
    media: {
      images: {
        maxCount: 10,
        maxSizeMB: 8,
        formats: ['jpg', 'jpeg', 'png'],
        dimensions: {
          recommended: { width: 1080, height: 1080 },
        },
      },
      videos: {
        maxCount: 1,
        maxSizeMB: 100,
        maxDurationSec: 300, // 5 min
        formats: ['mp4', 'mov'],
      },
    },
  },

  pinterest: {
    name: 'Pinterest',
    text: {
      title: { maxChars: 100 },
      description: { maxChars: 500 },
    },
    media: {
      images: {
        maxCount: 1,
        formats: ['jpg', 'png', 'gif', 'webp'],
        dimensions: {
          recommended: { width: 1000, height: 1500 }, // 2:3
          min: { width: 100, height: 100 },
        },
        aspectRatio: '2:3',
      },
    },
  },

  youtube: {
    name: 'YouTube',
    text: {
      title: { maxChars: 100 },
      description: { maxChars: 5000 },
    },
    media: {
      videos: {
        maxSizeMB: 128000, // 128GB
        maxDurationSec: 43200, // 12 hours
        formats: ['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm'],
        dimensions: {
          recommended: { width: 1920, height: 1080 },
          shorts: { width: 1080, height: 1920 }, // 9:16, max 60s
        },
      },
    },
  },

  medium: {
    name: 'Medium',
    text: {
      title: { maxChars: 100 },
      content: { maxChars: 100000 },
    },
    media: {
      images: {
        formats: ['jpg', 'jpeg', 'png', 'gif'],
        recommended: { width: 1400 },
      },
    },
  },

  devto: {
    name: 'Dev.to',
    text: {
      title: { maxChars: 128 },
      content: { maxChars: 100000 },
    },
    media: {
      images: {
        coverImage: { width: 1000, height: 420 },
      },
    },
  },

  hashnode: {
    name: 'Hashnode',
    text: {
      title: { maxChars: 130 },
      content: { maxChars: 100000 },
    },
    media: {
      images: {
        coverImage: { width: 1600, height: 840 },
      },
    },
  },
} as const;

type Platform = keyof typeof PLATFORM_SPECS;

// ============================================================
// Database Schema for Social Posts
// ============================================================

interface SocialPost {
  id: string;
  post_id: string; // Reference to blog post
  userId: string; // User who owns this social post
  platform: Platform;
  content: string;
  media: string; // JSON array of media URLs
  adapted_media: string; // JSON: platform-specific converted media
  status: 'draft' | 'scheduled' | 'publishing' | 'published' | 'failed';
  scheduled_at: string | null;
  published_at: string | null;
  social_post_id: string | null; // ID from the platform
  social_post_url: string | null;
  error: string | null;
  analytics: string; // JSON: likes, shares, comments, etc.
  created_at: string;
  updated_at: string;
}

// ============================================================
// Routes
// ============================================================

/**
 * GET /api/social-posts
 * List all social posts with pagination and filtering
 */
socialPosts.get('/', async (c) => {
  const page = parseInt(c.req.query('page') || '1');
  const limit = parseInt(c.req.query('limit') || '20');
  const status = c.req.query('status');
  const platform = c.req.query('platform');
  const offset = (page - 1) * limit;

  try {
    // Dev helper: Reset schema
    if (c.req.query('reset') === 'true') {
      await c.env.DB.prepare('DROP TABLE IF EXISTS social_posts').run();
    }

    // Create table if not exists (uses centralized helper)
    await ensureSocialPostsTable(c.env.DB);

    let query = 'SELECT * FROM social_posts WHERE 1=1';
    const params: (string | number)[] = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (platform) {
      query += ' AND platform = ?';
      params.push(platform);
    }

    // Get total count
    const countQuery = query.replace('SELECT *', 'SELECT COUNT(*) as total');
    const countResult = await c.env.DB.prepare(countQuery).bind(...params).first<{ total: number }>();

    // Get paginated results
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const results = await c.env.DB.prepare(query).bind(...params).all<SocialPost>();

    return c.json({
      success: true,
      data: {
        posts: (results.results || []).map(p => ({
          ...p,
          media: JSON.parse(p.media || '[]'),
          adapted_media: JSON.parse(p.adapted_media || '{}'),
          analytics: JSON.parse(p.analytics || '{}'),
        })),
        pagination: {
          page,
          limit,
          total: countResult?.total || 0,
          totalPages: Math.ceil((countResult?.total || 0) / limit),
        },
      },
    });
  } catch (error) {
    console.error('Social posts list error:', error);
    return c.json({ success: false, error: 'Failed to fetch social posts' }, 500);
  }
});

/**
 * GET /api/social-posts/specs
 * Get platform specifications for UI
 */
socialPosts.get('/specs', async (c) => {
  return c.json({
    success: true,
    data: PLATFORM_SPECS,
  });
});

/**
 * GET /api/social-posts/:id
 * Get a specific social post by ID
 */
socialPosts.get('/:id', async (c) => {
  const id = c.req.param('id');

  try {
    const post = await c.env.DB.prepare(`
      SELECT * FROM social_posts WHERE id = ?
    `).bind(id).first<SocialPost>();

    if (!post) {
      return c.json({ success: false, error: 'Social post not found' }, 404);
    }

    return c.json({
      success: true,
      data: {
        ...post,
        media: JSON.parse(post.media || '[]'),
        adapted_media: JSON.parse(post.adapted_media || '{}'),
        analytics: JSON.parse(post.analytics || '{}'),
      },
    });
  } catch (error) {
    console.error('Social post get error:', error);
    return c.json({ success: false, error: 'Failed to fetch social post' }, 500);
  }
});

/**
 * GET /api/social-posts/post/:postId
 * Get all social posts for a blog post
 */
socialPosts.get('/post/:postId', async (c) => {
  const postId = c.req.param('postId');

  try {
    // Create table if not exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS social_posts (
        id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL,
        platform TEXT NOT NULL,
        content TEXT NOT NULL,
        media TEXT DEFAULT '[]',
        adapted_media TEXT DEFAULT '{}',
        status TEXT DEFAULT 'draft',
        scheduled_at TEXT,
        published_at TEXT,
        social_post_id TEXT,
        social_post_url TEXT,
        error TEXT,
        analytics TEXT DEFAULT '{}',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(post_id, platform)
      )
    `).run();

    const posts = await c.env.DB.prepare(`
      SELECT * FROM social_posts WHERE post_id = ?
    `).bind(postId).all<SocialPost>();

    return c.json({
      success: true,
      data: (posts.results || []).map(p => ({
        ...p,
        media: JSON.parse(p.media || '[]'),
        adapted_media: JSON.parse(p.adapted_media || '{}'),
        analytics: JSON.parse(p.analytics || '{}'),
      })),
    });
  } catch (error) {
    return c.json({ success: true, data: [] });
  }
});

/**
 * POST /api/social-posts/adapt
 * Adapt content for a specific platform
 */
socialPosts.post('/adapt', async (c) => {
  const { postId: _postId, platform, content, media } = await c.req.json<{
    postId: string;
    platform: Platform;
    content: string;
    media?: string[];
  }>();

  const specs = PLATFORM_SPECS[platform];
  if (!specs) {
    return c.json({ success: false, error: 'Invalid platform' }, 400);
  }

  // Adapt content
  const adapted = adaptContent(content, platform);

  // Validate and get media requirements
  const mediaValidation = validateMedia(media || [], platform);

  return c.json({
    success: true,
    data: {
      platform,
      original: {
        content,
        charCount: content.length,
        media,
      },
      adapted: {
        content: adapted.content,
        charCount: adapted.content.length,
        truncated: adapted.truncated,
        warnings: adapted.warnings,
      },
      media: mediaValidation,
      specs: {
        maxChars: 'maxChars' in specs.text ? specs.text.maxChars : null,
        mediaLimits: specs.media,
      },
    },
  });
});

/**
 * POST /api/social-posts/save
 * Save/update social post for a platform
 */
socialPosts.post('/save', async (c) => {
  const { postId, platform, content, media, status, scheduledAt } = await c.req.json<{
    postId: string;
    platform: Platform;
    content: string;
    media?: string[];
    status?: 'draft' | 'scheduled';
    scheduledAt?: string;
  }>();

  const id = `sp_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

  try {
    // Ensure table exists
    await c.env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS social_posts (
        id TEXT PRIMARY KEY,
        post_id TEXT NOT NULL,
        platform TEXT NOT NULL,
        content TEXT NOT NULL,
        media TEXT DEFAULT '[]',
        adapted_media TEXT DEFAULT '{}',
        status TEXT DEFAULT 'draft',
        scheduled_at TEXT,
        published_at TEXT,
        social_post_id TEXT,
        social_post_url TEXT,
        error TEXT,
        analytics TEXT DEFAULT '{}',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(post_id, platform)
      )
    `).run();

    await c.env.DB.prepare(`
      INSERT INTO social_posts 
      (id, post_id, platform, content, media, status, scheduled_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(post_id, platform) DO UPDATE SET
        content = excluded.content,
        media = excluded.media,
        status = excluded.status,
        scheduled_at = excluded.scheduled_at,
        updated_at = datetime('now')
    `).bind(
      id,
      postId,
      platform,
      content,
      JSON.stringify(media || []),
      status || 'draft',
      scheduledAt || null
    ).run();

    return c.json({
      success: true,
      data: { id, postId, platform, content, status },
    });
  } catch (error) {
    console.error('Save social post error:', error);
    return c.json({ success: false, error: 'Failed to save' }, 500);
  }
});

/**
 * DELETE /api/social-posts/:id
 * Delete a social post
 */
socialPosts.delete('/:id', async (c) => {
  const id = c.req.param('id');

  try {
    await c.env.DB.prepare('DELETE FROM social_posts WHERE id = ?').bind(id).run();
    return c.json({ success: true });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to delete' }, 500);
  }
});

/**
 * POST /api/social-posts/publish/:id
 * Publish a social post immediately
 */
socialPosts.post('/publish/:id', async (c) => {
  const id = c.req.param('id');

  try {
    const post = await c.env.DB.prepare(
      'SELECT * FROM social_posts WHERE id = ?'
    ).bind(id).first<SocialPost>();

    if (!post) {
      return c.json({ success: false, error: 'Post not found' }, 404);
    }

    // Update status to publishing
    await c.env.DB.prepare(`
      UPDATE social_posts SET status = 'publishing', updated_at = datetime('now') WHERE id = ?
    `).bind(id).run();

    // Publish via social routes
    // This would call the existing social publish endpoint
    // For now, we'll simulate it
    const result = await publishToSocialPlatform(post, c.env);

    if (result.success) {
      await c.env.DB.prepare(`
        UPDATE social_posts 
        SET status = 'published', 
            social_post_id = ?, 
            social_post_url = ?,
            published_at = datetime('now'),
            updated_at = datetime('now')
        WHERE id = ?
      `).bind(result.socialPostId, result.url, id).run();

      return c.json({
        success: true,
        data: {
          status: 'published',
          url: result.url,
        },
      });
    } else {
      await c.env.DB.prepare(`
        UPDATE social_posts 
        SET status = 'failed', error = ?, updated_at = datetime('now')
        WHERE id = ?
      `).bind(result.error, id).run();

      return c.json({
        success: false,
        error: result.error,
      }, 500);
    }
  } catch (error) {
    console.error('Publish error:', error);
    return c.json({ success: false, error: 'Failed to publish' }, 500);
  }
});

/**
 * POST /api/social-posts/convert-media
 * Convert media for specific platform
 */
socialPosts.post('/convert-media', async (c) => {
  const { mediaUrl, platform, format } = await c.req.json<{
    mediaUrl: string;
    platform: Platform;
    format: 'image' | 'video';
  }>();

  const specs = PLATFORM_SPECS[platform];
  if (!specs) {
    return c.json({ success: false, error: 'Invalid platform' }, 400);
  }

  // In production, this would:
  // 1. Download the original media from R2
  // 2. Use Cloudflare Images / Stream for conversion
  // 3. Store the converted version
  // 4. Return URLs for all variants

  // For now, return conversion specs
  const mediaSpecs = format === 'image'
    ? (specs.media && 'images' in specs.media ? specs.media.images : undefined)
    : (specs.media && 'videos' in specs.media ? specs.media.videos : undefined);

  return c.json({
    success: true,
    data: {
      original: mediaUrl,
      platform,
      format,
      targetSpecs: mediaSpecs,
      conversions: generateConversionRequirements(platform, format),
      // In production: actual converted URLs
      convertedUrls: {
        default: mediaUrl, // Would be converted URL
        thumbnail: mediaUrl,
      },
    },
  });
});

/**
 * GET /api/social-posts/preview/:postId
 * Get preview of how post looks on each platform
 */
socialPosts.get('/preview/:postId', async (c) => {
  const postId = c.req.param('postId');

  try {
    // Get blog post
    const post = await c.env.DB.prepare(`
      SELECT id, title, content, excerpt, featured_image FROM posts WHERE id = ?
    `).bind(postId).first();

    if (!post) {
      return c.json({ success: false, error: 'Post not found' }, 404);
    }

    // Get social posts
    const socialPosts = await c.env.DB.prepare(`
      SELECT * FROM social_posts WHERE post_id = ?
    `).bind(postId).all<SocialPost>();

    // Generate previews for all platforms
    const previews: Record<string, unknown> = {};
    const platforms = Object.keys(PLATFORM_SPECS) as Platform[];

    for (const platform of platforms) {
      const existing = socialPosts.results?.find(sp => sp.platform === platform);
      const content = existing?.content || (post.excerpt as string) || '';
      const adapted = adaptContent(content, platform);

      previews[platform] = {
        platform,
        platformName: PLATFORM_SPECS[platform].name,
        status: existing?.status || 'not_created',
        content: adapted.content,
        charCount: adapted.content.length,
        maxChars: 'maxChars' in PLATFORM_SPECS[platform].text
          ? PLATFORM_SPECS[platform].text.maxChars
          : null,
        truncated: adapted.truncated,
        warnings: adapted.warnings,
        media: existing ? JSON.parse(existing.media || '[]') : [],
        socialUrl: existing?.social_post_url,
        publishedAt: existing?.published_at,
      };
    }

    return c.json({
      success: true,
      data: {
        post: {
          id: post.id,
          title: post.title,
          excerpt: post.excerpt,
          featuredImage: post.featured_image,
        },
        previews,
      },
    });
  } catch (error) {
    console.error('Preview error:', error);
    return c.json({ success: false, error: 'Failed to generate previews' }, 500);
  }
});

/**
 * POST /api/social-posts/bulk-create
 * Create social posts for all platforms at once
 */
socialPosts.post('/bulk-create', async (c) => {
  const { postId, platforms, content, media } = await c.req.json<{
    postId: string;
    platforms: Platform[];
    content: string;
    media?: string[];
  }>();

  const results: Array<{ platform: Platform; success: boolean; error?: string }> = [];

  for (const platform of platforms) {
    const adapted = adaptContent(content, platform);
    const id = `sp_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 9)}`;

    try {
      await c.env.DB.prepare(`
        INSERT INTO social_posts 
        (id, post_id, platform, content, media, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, 'draft', datetime('now'), datetime('now'))
        ON CONFLICT(post_id, platform) DO UPDATE SET
          content = excluded.content,
          media = excluded.media,
          updated_at = datetime('now')
      `).bind(
        id,
        postId,
        platform,
        adapted.content,
        JSON.stringify(media || [])
      ).run();

      results.push({ platform, success: true });
    } catch (error) {
      results.push({ platform, success: false, error: String(error) });
    }
  }

  return c.json({
    success: true,
    data: results,
  });
});

// ============================================================
// Helper Functions
// ============================================================

interface AdaptedContent {
  content: string;
  truncated: boolean;
  warnings: string[];
}

function adaptContent(content: string, platform: Platform): AdaptedContent {
  const specs = PLATFORM_SPECS[platform];
  const warnings: string[] = [];
  let adapted = content;
  let truncated = false;

  // Get max chars
  const maxChars = 'maxChars' in specs.text ? specs.text.maxChars : 10000;
  const truncateAt = 'truncateAt' in specs.text ? specs.text.truncateAt : maxChars - 5;

  // Remove hashtags for platforms that don't support them
  if ('hashtagsIncluded' in specs.text && !specs.text.hashtagsIncluded) {
    const hashtagCount = (adapted.match(/#\w+/g) || []).length;
    if (hashtagCount > 0) {
      adapted = adapted.replace(/#\w+/g, '').replace(/\s+/g, ' ').trim();
      warnings.push(`Removed ${hashtagCount} hashtags (not supported on ${specs.name})`);
    }
  }

  // Limit hashtags for platforms with recommendations
  if ('maxHashtags' in specs.text && specs.text.maxHashtags) {
    const hashtags = adapted.match(/#\w+/g) || [];
    if (hashtags.length > specs.text.maxHashtags) {
      // const _toKeep = hashtags.slice(0, specs.text.maxHashtags);
      const toRemove = hashtags.slice(specs.text.maxHashtags);

      for (const tag of toRemove) {
        adapted = adapted.replace(tag, '').trim();
      }
      adapted = adapted.replace(/\s+/g, ' ').trim();
      warnings.push(`Reduced hashtags from ${hashtags.length} to ${specs.text.maxHashtags} (recommended for ${specs.name})`);
    }
  }

  // Truncate if too long
  if (adapted.length > maxChars) {
    // Try to truncate at word boundary
    let truncateIndex = truncateAt;
    const lastSpace = adapted.lastIndexOf(' ', truncateAt);
    if (lastSpace > truncateAt - 30) {
      truncateIndex = lastSpace;
    }

    adapted = adapted.substring(0, truncateIndex) + '...';
    truncated = true;
    warnings.push(`Content truncated from ${content.length} to ${adapted.length} characters`);
  }

  // Platform-specific adjustments
  if (platform === 'twitter') {
    // Account for URL shortening
    const urlRegex = /https?:\/\/[^\s]+/g;
    const urls = adapted.match(urlRegex) || [];
    const actualLength = adapted.length - urls.reduce((sum, url) => sum + url.length, 0) + (urls.length * 23);

    if (actualLength > 280) {
      warnings.push('Content may exceed limit after URL shortening');
    }
  }

  return { content: adapted, truncated, warnings };
}

interface MediaValidation {
  valid: boolean;
  errors: string[];
  warnings: string[];
  conversions: Array<{
    type: string;
    from: { width?: number; height?: number; format?: string };
    to: { width: number; height: number; format: string };
    reason: string;
  }>;
}

function validateMedia(media: string[], platform: Platform): MediaValidation {
  const specs = PLATFORM_SPECS[platform];
  const errors: string[] = [];
  const warnings: string[] = [];
  const conversions: MediaValidation['conversions'] = [];

  if (!specs.media) {
    if (media.length > 0) {
      errors.push(`${specs.name} doesn't support media attachments`);
    }
    return { valid: media.length === 0, errors, warnings, conversions };
  }

  const mediaSpec = specs.media as Record<string, unknown>;

  // Check image count
  if ('images' in mediaSpec && mediaSpec.images) {
    const imageSpec = mediaSpec.images as { maxCount?: number; dimensions?: { recommended?: { width: number; height: number } } };
    const imageCount = media.filter(m => /\.(jpg|jpeg|png|gif|webp)$/i.test(m)).length;
    if (imageSpec.maxCount && imageCount > imageSpec.maxCount) {
      errors.push(`Maximum ${imageSpec.maxCount} images allowed for ${specs.name}`);
    }

    // Add conversion requirements for images
    if (imageSpec.dimensions) {
      conversions.push({
        type: 'image_resize',
        from: {},
        to: {
          width: imageSpec.dimensions.recommended?.width || 1200,
          height: imageSpec.dimensions.recommended?.height || 675,
          format: 'jpg',
        },
        reason: `Optimize for ${specs.name} feed display`,
      });
    }
  }

  // Check video count
  if ('videos' in mediaSpec && mediaSpec.videos) {
    const videoSpec = mediaSpec.videos as { maxCount?: number };
    const videoCount = media.filter(m => /\.(mp4|mov|avi|webm)$/i.test(m)).length;
    if (videoSpec.maxCount && videoCount > videoSpec.maxCount) {
      errors.push(`Maximum ${videoSpec.maxCount} video allowed for ${specs.name}`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    conversions,
  };
}

function generateConversionRequirements(platform: Platform, format: 'image' | 'video'): unknown {
  const specs = PLATFORM_SPECS[platform];

  if (!specs.media) return null;

  const mediaSpec = specs.media as Record<string, unknown>;

  if (format === 'image' && 'images' in mediaSpec && mediaSpec.images) {
    const imageSpec = mediaSpec.images as Record<string, unknown>;
    return {
      maxCount: imageSpec.maxCount,
      maxSizeMB: imageSpec.maxSizeMB,
      formats: imageSpec.formats,
      dimensions: imageSpec.dimensions,
    };
  }

  if (format === 'video' && 'videos' in mediaSpec && mediaSpec.videos) {
    const videoSpec = mediaSpec.videos as Record<string, unknown>;
    return {
      maxCount: videoSpec.maxCount,
      maxSizeMB: videoSpec.maxSizeMB,
      formats: videoSpec.formats,
      maxDurationSec: videoSpec.maxDurationSec,
      dimensions: videoSpec.dimensions,
    };
  }

  return null;
}

async function publishToSocialPlatform(
  post: SocialPost,
  env: Env
): Promise<{ success: boolean; socialPostId?: string; url?: string; error?: string }> {
  try {
    // Import social services
    const { BlueskyService } = await import('../services/social/bluesky');
    const { TwitterService } = await import('../services/social/twitter');
    const { LinkedInService } = await import('../services/social/linkedin');

    // Get account for this platform
    const accountRow = await env.DB.prepare(
      'SELECT * FROM social_accounts WHERE platform = ? AND user_id = ?'
    ).bind(post.platform, post.userId).first() as any;

    if (!accountRow) {
      return {
        success: false,
        error: `No connected ${post.platform} account found`
      };
    }

    // Cast DB row to SocialAccount type with proper field mapping
    const account = {
      id: accountRow.id,
      userId: accountRow.user_id,
      platform: accountRow.platform,
      platformUserId: accountRow.account_id, // Map account_id -> platformUserId
      platformUsername: accountRow.account_name, // Map account_name -> platformUsername
      accessToken: accountRow.access_token,
      refreshToken: accountRow.refresh_token,
      expiresAt: accountRow.token_expires_at,
      createdAt: accountRow.created_at,
      updatedAt: accountRow.updated_at,
    } as SocialAccount;

    // Create service instance
    let service;
    const context = {
      db: env.DB as any,
      kv: env.KV as any,
      userId: post.userId,
      baseUrl: 'https://api.ziro.app' // Should come from env config
    };

    switch (post.platform) {
      case 'bluesky':
        service = new BlueskyService(context);
        break;
      case 'twitter':
        service = new TwitterService(context, env);
        break;
      case 'linkedin':
        service = new LinkedInService(context, env);
        break;
      default:
        return {
          success: false,
          error: `Platform ${post.platform} not supported`
        };
    }

    // Publish using real service
    const result = await service.publish(account, post.content);

    return {
      success: result.success,
      ...(result.postId && { socialPostId: result.postId }),
      ...(result.postUrl && { url: result.postUrl }),
      ...(result.error && { error: result.error })
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export { socialPosts as socialPostsRoutes };
