import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { MediaRepository, generateId } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth } from '../middleware/auth';
import { signMediaKey } from '../utils/media-security';
import { validateFileType } from '../utils/file-validation';

const media = new Hono<{ Bindings: Env }>();

/**
 * GET /api/media
 * List media files
 */
media.get('/', requireAuth(), async (c) => {
  const mimeType = c.req.query('mimeType');
  const page = parseInt(c.req.query('page') || '1');
  const perPage = parseInt(c.req.query('perPage') || '20');

  const mediaRepo = new MediaRepository(c.env.DB);

  // If requesting images specifically
  if (mimeType?.startsWith('image/')) {
    const { media: mediaList, meta } = await mediaRepo.listImages({ page, perPage });
    return c.json({ success: true, data: mediaList.map(m => ({ ...m, url: getMediaUrl(c.env, m.r2Key) })), meta });
  }

  const { media: mediaList, meta } = await mediaRepo.list(
    { ...(mimeType ? { mimeType } : {}) },
    { page, perPage }
  );

  return c.json({
    success: true,
    data: mediaList.map(m => ({ ...m, url: getMediaUrl(c.env, m.r2Key) })),
    meta,
  });
});

/**
 * GET /api/media/:id
 * Get single media file
 */
media.get('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const mediaRepo = new MediaRepository(c.env.DB);
  const file = await mediaRepo.findById(id);

  if (!file) {
    throw ApiError.notFound('Media');
  }

  return c.json({
    success: true,
    data: { ...file, url: getMediaUrl(c.env, file.r2Key) },
  });
});

/**
 * POST /api/media/upload
 * Upload a new media file
 */
media.post('/upload', requireAuth(), async (c) => {
  const userId = c.get('userId');

  // Get file from form data
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;

  if (!file) {
    throw ApiError.badRequest('No file provided');
  }

  // Validate file type with magic bytes check
  const validation = await validateFileType(file, { maxSizeBytes: 10 * 1024 * 1024 });
  if (!validation.valid) {
    throw ApiError.badRequest(validation.error || 'Invalid file type');
  }

  // Generate unique key for R2
  const ext = file.name.split('.').pop() || '';
  const r2Key = `media/${generateId()}${ext ? `.${ext}` : ''}`;

  // Upload to R2
  await c.env.R2.put(r2Key, file.stream(), {
    httpMetadata: {
      contentType: file.type,
    },
    customMetadata: {
      originalName: file.name,
      uploadedBy: userId,
    },
  });

  // Get image dimensions if it's an image
  let width: number | undefined;
  let height: number | undefined;

  // Note: For actual image dimension detection, you'd need to process the image
  // This would typically be done in a Queue worker

  const visibility = (formData.get('visibility') as 'public' | 'private') || 'public';

  // Create database record
  const mediaRepo = new MediaRepository(c.env.DB);
  const mediaRecord = await mediaRepo.create({
    filename: file.name,
    mimeType: file.type,
    size: file.size,
    r2Key,
    authorId: userId,
    organizationId: c.get('tenantId') || 'org_default', // Fallback for now if not set
    visibility,
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
  });

  return c.json({
    success: true,
    data: {
      ...mediaRecord,
      url: getMediaUrl(c.env, r2Key),
    },
  }, 201);
});

/**
 * PUT /api/media/:id
 * Update media metadata
 */
media.put('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{ filename?: string; alt?: string; caption?: string }>();

  const mediaRepo = new MediaRepository(c.env.DB);
  const file = await mediaRepo.update(id, body);

  if (!file) {
    throw ApiError.notFound('Media');
  }

  return c.json({
    success: true,
    data: { ...file, url: getMediaUrl(c.env, file.r2Key) },
  });
});

/**
 * DELETE /api/media/:id
 * Delete media file
 */
media.delete('/:id', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const mediaRepo = new MediaRepository(c.env.DB);
  const { deleted, r2Key } = await mediaRepo.delete(id);

  if (!deleted) {
    throw ApiError.notFound('Media');
  }

  // Delete from R2
  if (r2Key) {
    await c.env.R2.delete(r2Key);
  }

  return c.json({
    success: true,
    data: { message: 'Media deleted successfully' },
  });
});

/**
 * GET /api/media/:id/sign
 * Generate signed URL for private media
 */
media.get('/:id/sign', requireAuth(), async (c) => {
  const id = c.req.param('id');

  const mediaRepo = new MediaRepository(c.env.DB);
  const file = await mediaRepo.findById(id);

  if (!file) {
    throw ApiError.notFound('Media');
  }

  // Extract filename key from r2Key
  const key = file.r2Key.replace(/^media\//, '');
  const signature = await signMediaKey(key, c.env.JWT_SECRET || 'dev-secret-key');

  const url = getMediaUrl(c.env, file.r2Key) + `?token=${signature}`;

  return c.json({
    success: true,
    data: {
      url,
      expiresIn: 'infinite'
    }
  });
});

/**
 * GET /api/media/stats
 * Get media storage stats
 */
media.get('/stats', requireAuth(), async (c) => {
  const mediaRepo = new MediaRepository(c.env.DB);
  const totalSize = await mediaRepo.getTotalSize();

  // R2 free tier: 10GB
  const limit = 10 * 1024 * 1024 * 1024;
  const usagePercent = (totalSize / limit) * 100;

  return c.json({
    success: true,
    data: {
      totalSize,
      limit,
      usagePercent: Math.round(usagePercent * 100) / 100,
      formatted: {
        used: formatBytes(totalSize),
        limit: '10 GB',
      },
    },
  });
});

// Helper to get public URL for media
function getMediaUrl(_env: Env, r2Key: string): string {
  // In production, this would be your R2 custom domain or Workers route
  // For now, return a relative path handled by the API worker
  const filename = r2Key.split('/').pop();
  return `/uploads/${filename}`;
}

// Helper to get thumbnail URL using Cloudflare Image Resizing
function getThumbnailUrl(baseUrl: string, size: 'small' | 'medium' | 'large' = 'medium'): string {
  const sizes = {
    small: { width: 150, height: 150 },
    medium: { width: 300, height: 300 },
    large: { width: 600, height: 600 },
  };
  const { width, height } = sizes[size];
  // Cloudflare Image Resizing URL format
  return `/cdn-cgi/image/width=${width},height=${height},fit=cover,quality=80${baseUrl}`;
}

// Helper to format bytes
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export { media as mediaRoutes, getThumbnailUrl };
