/**
 * Import Routes (WordPress Migration)
 */

import { Hono } from 'hono';
import type { Env, ImportSource } from '@ziro/types';
import { generateId } from '@ziro/database';
import { ApiError } from '../middleware/error';
import { requireAuth, requireRole } from '../middleware/auth';

const importRoute = new Hono<{ Bindings: Env }>();

/**
 * GET /api/import
 * Get import service status and available sources
 */
importRoute.get('/', requireAuth(), async (c) => {
  try {
    // Get recent jobs count
    const recentJobs = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM import_jobs 
      WHERE created_at >= datetime('now', '-7 days')
    `).first<{ count: number }>();

    // Get active jobs
    const activeJobs = await c.env.DB.prepare(`
      SELECT COUNT(*) as count FROM import_jobs 
      WHERE status IN ('pending', 'processing')
    `).first<{ count: number }>();

    return c.json({
      success: true,
      data: {
        status: 'available',
        supportedSources: ['wordpress', 'medium', 'ghost'],
        stats: {
          recentJobs: recentJobs?.count || 0,
          activeJobs: activeJobs?.count || 0,
        },
        endpoints: {
          'POST /api/import/wordpress': 'Start WordPress import',
          'GET /api/import/jobs': 'List all import jobs',
          'GET /api/import/status/:jobId': 'Get job status',
          'DELETE /api/import/:jobId': 'Cancel job',
        },
      },
    });
  } catch (error) {
    return c.json({ success: false, error: 'Failed to get import status' }, 500);
  }
});

/**
 * POST /api/import/wordpress
 * Start WordPress import job
 */
importRoute.post('/wordpress', requireAuth(), requireRole(['admin']), async (c) => {
  const formData = await c.req.formData();
  const file = formData.get('file') as File | null;
  const url = formData.get('url') as string | null;

  if (!file && !url) {
    throw ApiError.badRequest('Either file or URL is required');
  }

  const jobId = generateId('imp');
  let fileKey: string | null = null;

  // If file provided, upload to R2
  if (file) {
    fileKey = `imports/${jobId}/${file.name}`;
    await c.env.R2.put(fileKey, file.stream(), {
      httpMetadata: { contentType: file.type },
    });
  }

  // Create job record in D1
  await c.env.DB.prepare(
    `INSERT INTO import_jobs (id, source, status, file_key, progress, stats, issues)
     VALUES (?, 'wordpress', 'pending', ?, 0, '{}', '[]')`
  ).bind(jobId, fileKey).run();

  // Queue the job
  await c.env.QUEUE.send({
    type: 'import:wordpress',
    jobId,
    fileKey,
    url,
  });

  return c.json({
    success: true,
    data: {
      jobId,
      status: 'pending',
      message: 'Import job queued. Check status at /api/import/status/:jobId',
    },
  }, 202);
});

/**
 * GET /api/import/status/:jobId
 * Get import job status
 */
importRoute.get('/status/:jobId', requireAuth(), async (c) => {
  const jobId = c.req.param('jobId');

  const job = await c.env.DB.prepare(
    'SELECT * FROM import_jobs WHERE id = ?'
  ).bind(jobId).first<{
    id: string;
    source: ImportSource;
    status: string;
    file_key: string | null;
    progress: number;
    stats: string;
    issues: string;
    created_at: string;
    completed_at: string | null;
  }>();

  if (!job) {
    throw ApiError.notFound('Import job');
  }

  return c.json({
    success: true,
    data: {
      id: job.id,
      source: job.source,
      status: job.status,
      progress: job.progress,
      stats: JSON.parse(job.stats),
      issues: JSON.parse(job.issues),
      createdAt: job.created_at,
      completedAt: job.completed_at,
    },
  });
});

/**
 * GET /api/import/jobs
 * List import jobs
 */
importRoute.get('/jobs', requireAuth(), requireRole(['admin']), async (c) => {
  const result = await c.env.DB.prepare(
    `SELECT id, source, status, progress, created_at, completed_at
     FROM import_jobs
     ORDER BY created_at DESC
     LIMIT 20`
  ).all<{
    id: string;
    source: ImportSource;
    status: string;
    progress: number;
    created_at: string;
    completed_at: string | null;
  }>();

  return c.json({
    success: true,
    data: result.results.map((job) => ({
      id: job.id,
      source: job.source,
      status: job.status,
      progress: job.progress,
      createdAt: job.created_at,
      completedAt: job.completed_at,
    })),
  });
});

/**
 * DELETE /api/import/:jobId
 * Cancel/delete import job
 */
importRoute.delete('/:jobId', requireAuth(), requireRole(['admin']), async (c) => {
  const jobId = c.req.param('jobId');

  // Get job to check status and get file key
  const job = await c.env.DB.prepare(
    'SELECT file_key, status FROM import_jobs WHERE id = ?'
  ).bind(jobId).first<{ file_key: string | null; status: string }>();

  if (!job) {
    throw ApiError.notFound('Import job');
  }

  // Can only cancel pending/processing jobs
  if (!['pending', 'processing'].includes(job.status)) {
    throw ApiError.badRequest('Can only cancel pending or processing jobs');
  }

  // Delete file from R2 if exists
  if (job.file_key) {
    await c.env.R2.delete(job.file_key);
  }

  // Update job status
  await c.env.DB.prepare(
    `UPDATE import_jobs SET status = 'failed', completed_at = datetime('now')
     WHERE id = ?`
  ).bind(jobId).run();

  return c.json({
    success: true,
    data: { message: 'Import job cancelled' },
  });
});

export { importRoute as importRoutes };
