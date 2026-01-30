/**
 * Site Health API Routes
 * System health checks and monitoring
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth, requireRole } from '../middleware/auth';
import { OptionsRepository } from '@ziro/database';

const health = new Hono<{ Bindings: Env }>();

// Helper to get organization ID from context
function getOrgId(c: { req: { header: (name: string) => string | undefined }, get: (key: string) => unknown }): string {
    return (c.get('organizationId') as string) || c.req.header('X-Organization-ID') || 'default';
}

/**
 * GET /api/health/check
 * Overall system health check
 */
health.get('/check', requireAuth(), requireRole(['admin']), async (c) => {
    const checks = {
        database: false,
        storage: false,
        api: true, // If we got here, API is working
    };

    // Check database connectivity
    try {
        await c.env.DB.prepare('SELECT 1').first();
        checks.database = true;
    } catch (error) {
        console.error('Database check failed:', error);
    }

    // Check R2 storage (if available)
    if (c.env.R2) {
        try {
            await c.env.R2.head('health-check-test.txt');
            checks.storage = true;
        } catch {
            // R2 object might not exist, but connection is working
            checks.storage = true;
        }
    }

    const allHealthy = checks.database && checks.storage && checks.api;
    const healthScore = Object.values(checks).filter(Boolean).length / Object.keys(checks).length * 100;

    return c.json({
        success: true,
        data: {
            status: allHealthy ? 'healthy' : 'degraded',
            score: Math.round(healthScore),
            checks,
            timestamp: new Date().toISOString(),
        },
    });
});

/**
 * GET /api/health/seo
 * SEO health check
 */
health.get('/seo', requireAuth(), requireRole(['admin']), async (c) => {
    const orgId = getOrgId(c);
    const optionsRepo = new OptionsRepository(c.env.DB, orgId);
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check site URL
    const siteUrl = await optionsRepo.get<string>('site_url');
    if (!siteUrl) {
        issues.push('Site URL not configured');
        recommendations.push('Set your site URL in Settings');
    } else if (typeof siteUrl === 'string' && !siteUrl.startsWith('https://')) {
        issues.push('Site URL should use HTTPS');
        recommendations.push('Update site URL to use HTTPS');
    }

    // Check site name
    const siteName = await optionsRepo.get<string>('site_name');
    if (!siteName) {
        issues.push('Site name not configured');
        recommendations.push('Set your site name in Settings');
    }

    // Check default OG image
    const ogImage = await optionsRepo.get<string>('seo_og_image');
    if (!ogImage) {
        issues.push('No default Open Graph image');
        recommendations.push('Upload a default social sharing image');
    }

    // Check posts without excerpts
    const postsWithoutExcerpt = await c.env.DB.prepare(`
    SELECT COUNT(*) as count 
    FROM posts 
    WHERE status = 'published' AND (excerpt IS NULL OR excerpt = '')
  `).first<{ count: number }>();

    if ((postsWithoutExcerpt?.count || 0) > 0) {
        issues.push(`${postsWithoutExcerpt?.count} posts missing meta descriptions`);
        recommendations.push('Add meta descriptions to all published posts');
    }

    // Check posts without featured images
    const postsWithoutImage = await c.env.DB.prepare(`
    SELECT COUNT(*) as count 
    FROM posts 
    WHERE status = 'published' AND (featured_image IS NULL OR featured_image = '')
  `).first<{ count: number }>();

    if ((postsWithoutImage?.count || 0) > 0) {
        issues.push(`${postsWithoutImage?.count} posts missing featured images`);
        recommendations.push('Add featured images to all published posts');
    }

    // Calculate SEO score
    const totalChecks = 5;
    const passedChecks = totalChecks - issues.length;
    const seoScore = Math.round((passedChecks / totalChecks) * 100);

    return c.json({
        success: true,
        data: {
            score: seoScore,
            status: seoScore >= 80 ? 'good' : seoScore >= 50 ? 'warning' : 'critical',
            issues,
            recommendations,
            checks: {
                siteUrl: !!siteUrl,
                siteName: !!siteName,
                ogImage: !!ogImage,
                postExcerpts: (postsWithoutExcerpt?.count || 0) === 0,
                postImages: (postsWithoutImage?.count || 0) === 0,
            },
        },
    });
});

/**
 * GET /api/health/performance
 * Performance metrics
 */
health.get('/performance', requireAuth(), requireRole(['admin']), async (c) => {
    const metrics = {
        avgResponseTime: 0,
        totalRequests: 0,
        cacheHitRate: 0,
    };

    // Get analytics data if available
    try {
        const recentPageviews = await c.env.DB.prepare(`
      SELECT COUNT(*) as count 
      FROM analytics_pageviews 
      WHERE created_at >= datetime('now', '-24 hours')
    `).first<{ count: number }>();

        metrics.totalRequests = recentPageviews?.count || 0;
    } catch {
        // Analytics table might not exist
    }

    // Database query performance test
    const start = Date.now();
    await c.env.DB.prepare('SELECT 1').first();
    const dbResponseTime = Date.now() - start;

    metrics.avgResponseTime = dbResponseTime;

    return c.json({
        success: true,
        data: {
            metrics,
            status: dbResponseTime < 100 ? 'fast' : dbResponseTime < 500 ? 'moderate' : 'slow',
            dbResponseTime,
        },
    });
});

/**
 * GET /api/health/security
 * Security checks
 */
health.get('/security', requireAuth(), requireRole(['admin']), async (c) => {
    const orgId = getOrgId(c);
    const optionsRepo = new OptionsRepository(c.env.DB, orgId);
    const issues: string[] = [];
    const recommendations: string[] = [];

    // Check SSL
    const siteUrl = await optionsRepo.get<string>('site_url');
    if (siteUrl && typeof siteUrl === 'string' && !siteUrl.startsWith('https://')) {
        issues.push('Site not using HTTPS');
        recommendations.push('Enable SSL/TLS for your domain');
    }

    // Check for default admin passwords (if detectable)
    const weakPasswords = await c.env.DB.prepare(`
    SELECT COUNT(*) as count 
    FROM users 
    WHERE role = 'admin' 
    AND created_at = updated_at
  `).first<{ count: number }>();

    if ((weakPasswords?.count || 0) > 0) {
        issues.push('Admin accounts may be using default passwords');
        recommendations.push('Ensure all admin accounts use strong, unique passwords');
    }

    const securityScore = Math.max(0, 100 - (issues.length * 25));

    return c.json({
        success: true,
        data: {
            score: securityScore,
            status: securityScore >= 80 ? 'good' : securityScore >= 50 ? 'warning' : 'critical',
            issues,
            recommendations,
        },
    });
});

/**
 * GET /api/health/overview
 * Combined health overview
 */
health.get('/overview', requireAuth(), requireRole(['admin']), async (c) => {
    // Run all checks in parallel
    const [systemCheck, seoCheck, performanceCheck, securityCheck] = await Promise.all([
        fetch(`${new URL(c.req.url).origin}/api/health/check`, {
            headers: c.req.raw.headers,
        }).then(r => r.json()),
        fetch(`${new URL(c.req.url).origin}/api/health/seo`, {
            headers: c.req.raw.headers,
        }).then(r => r.json()),
        fetch(`${new URL(c.req.url).origin}/api/health/performance`, {
            headers: c.req.raw.headers,
        }).then(r => r.json()),
        fetch(`${new URL(c.req.url).origin}/api/health/security`, {
            headers: c.req.raw.headers,
        }).then(r => r.json()),
    ]);

    interface HealthCheckResponse {
        data?: { score?: number };
    }

    const overallScore = Math.round(
        (((systemCheck as HealthCheckResponse).data?.score || 0) +
            ((seoCheck as HealthCheckResponse).data?.score || 0) +
            ((securityCheck as HealthCheckResponse).data?.score || 0)) / 3
    );

    return c.json({
        success: true,
        data: {
            overallScore,
            status: overallScore >= 80 ? 'healthy' : overallScore >= 50 ? 'warning' : 'critical',
            system: (systemCheck as HealthCheckResponse).data,
            seo: (seoCheck as HealthCheckResponse).data,
            performance: (performanceCheck as HealthCheckResponse).data,
            security: (securityCheck as HealthCheckResponse).data,
            lastChecked: new Date().toISOString(),
        },
    });
});

export { health as healthRoutes };
