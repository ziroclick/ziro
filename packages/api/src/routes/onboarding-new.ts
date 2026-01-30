/**
 * ZIRO API - Onboarding Routes (New Atomic Version)
 * 
 * Clean routes for client registration:
 * - POST /api/onboarding/register - Create user + org + site
 * - GET /api/onboarding/check-subdomain - Check availability
 * - GET /api/onboarding/check-email - Check if email exists
 * 
 * KISS: Routes only handle HTTP, OnboardingService handles logic
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { validate, getBody } from '../lib/validate';
import { ok, created } from '../lib/response';
import { requireAuth } from '../middleware/auth';
import { registerClientSchema, createSiteSchema } from '../schemas/onboarding';
import { OnboardingService } from '../services/onboarding';
import { getUserId, getTenantId } from '../lib/context';
import { PricingService } from '../services/pricing';

const onboardingNew = new Hono<{ Bindings: Env }>();

/**
 * Helper to create OnboardingService
 */
function getService(c: any): OnboardingService {
    return new OnboardingService({ db: c.env.DB, env: c.env });
}

// ============================================================
// Public Endpoints (no auth required)
// ============================================================

/**
 * POST /api/onboarding/register
 * Register a new client (creates user + organization + site)
 */
onboardingNew.post('/register', validate(registerClientSchema), async (c) => {
    const input = getBody<{
        email: string;
        password: string;
        name: string;
        businessName: string;
        subdomain: string;
        vertical?: string;
        phone?: string;
    }>(c);

    const service = getService(c);

    try {
        const result = await service.registerClient(input);

        // Welcome email is sent by OnboardingService.registerClient() if BREVO_API_KEY is configured

        return c.json(created({
            message: 'Registration successful! You can now login.',
            ...result,
        }), 201);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Registration failed';
        return c.json({ success: false, error: message }, 400);
    }
});

/**
 * GET /api/onboarding/check-subdomain/:subdomain
 * Check if subdomain is available
 */
onboardingNew.get('/check-subdomain/:subdomain', async (c) => {
    const subdomain = c.req.param('subdomain');
    const service = getService(c);
    const result = await service.checkSubdomain(subdomain);
    return c.json(ok(result));
});

/**
 * GET /api/onboarding/check-email/:email
 * Check if email is already registered
 */
onboardingNew.get('/check-email/:email', async (c) => {
    const email = c.req.param('email');
    const service = getService(c);
    const result = await service.checkEmail(email);
    return c.json(ok(result));
});

// ============================================================
// Protected Endpoints (require auth)
// ============================================================

/**
 * POST /api/onboarding/sites
 * Create additional site for existing organization
 */
onboardingNew.post('/sites', requireAuth(), validate(createSiteSchema), async (c) => {
    const input = getBody<{ name: string; subdomain: string }>(c);
    const userId = getUserId(c);
    const orgId = getTenantId(c);

    if (!orgId) {
        return c.json({ success: false, error: 'Organization not found' }, 400);
    }

    const service = getService(c);
    const pricing = new PricingService(c.env.DB as any);

    try {
        await pricing.checkLimit(orgId, 'sites');
        const site = await service.createSite(orgId, userId, input);
        return c.json(created(site), 201);
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to create site';
        return c.json({ success: false, error: message }, 400);
    }
});

/**
 * GET /api/onboarding/sites
 * List sites for current organization
 */
onboardingNew.get('/sites', requireAuth(), async (c) => {
    const orgId = getTenantId(c);

    if (!orgId) {
        return c.json(ok([]));
    }

    const service = getService(c);
    const sites = await service.getSites(orgId);

    // Add URLs to sites
    const sitesWithUrls = sites.map(site => ({
        ...site,
        url: site.customDomain
            ? `https://${site.customDomain}`
            : `https://${site.subdomain}.ziro.app`,
        adminUrl: site.customDomain
            ? `https://${site.customDomain}/admin`
            : `https://${site.subdomain}.ziro.app/admin`,
    }));

    return c.json(ok(sitesWithUrls));
});

export { onboardingNew as onboardingRoutesNew };
