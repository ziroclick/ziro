/**
 * ZIRO API - Social Routes
 * Atomic routes that delegate to Social services
 * KISS: Routes only handle HTTP, services handle logic
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../middleware/auth';
import { validate, getBody } from '../lib/validate';
import { ok, created } from '../lib/response';
import { getUserId } from '../lib/context';
import {
    connectPlatformSchema,
    connectWithCredentialsSchema,
    publishContentSchema,
    type Platform,
} from '../schemas/social';
import { SocialCoordinator } from '../services/social';
import {
    syncProfile,
    getCachedProfile,
    storeProfileData,
    canMakeRequest,
    type ProfileData,
} from '../services/social/profile-sync';

const social = new Hono<{ Bindings: Env }>();

// All routes require authentication
social.use('/*', requireAuth());

/**
 * GET /api/social/accounts
 * List connected social accounts
 */
social.get('/accounts', async (c) => {
    const userId = getUserId(c);
    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const accounts = await coordinator.getConnectedAccounts();

    // Don't expose tokens
    const safeAccounts = accounts.map(({ accessToken, refreshToken, ...rest }) => rest);

    return c.json(ok(safeAccounts));
});

/**
 * GET /api/social/platforms
 * List available platforms
 */
social.get('/platforms', async (c) => {
    const userId = getUserId(c);
    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const platforms = coordinator.getAvailablePlatforms();
    return c.json(ok(platforms));
});

/**
 * POST /api/social/connect
 * Initialize OAuth flow for a platform
 */
social.post('/connect', validate(connectPlatformSchema), async (c) => {
    const { platform, redirectUri } = getBody<{ platform: Platform; redirectUri?: string }>(c);
    const userId = getUserId(c);

    const baseRedirectUri = redirectUri || `${new URL(c.req.url).origin}/api/social/oauth/callback/${platform}`;

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: new URL(c.req.url).origin },
        c.env
    );

    const service = coordinator.getService(platform);
    if (!service) {
        return c.json({ success: false, error: 'Platform not supported' }, 400);
    }

    const result = await service.getAuthUrl(baseRedirectUri);

    if (!result) {
        // Platform uses credentials, not OAuth
        return c.json(ok({
            authType: 'credentials',
            platform,
            message: `${platform} uses API keys or app passwords. Use POST /connect/${platform} with credentials.`,
        }));
    }

    return c.json(ok({
        authType: 'oauth',
        authUrl: result.authUrl,
        state: result.state,
    }));
});

/**
 * POST /api/social/connect/bluesky
 * Connect Bluesky with app password
 */
social.post('/connect/bluesky', validate(connectWithCredentialsSchema), async (c) => {
    const credentials = getBody<{ handle?: string; appPassword?: string; apiKey?: string; accessToken?: string; publicationId?: string }>(c);
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const service = coordinator.getService('bluesky');
    if (!service) {
        return c.json({ success: false, error: 'Bluesky not available' }, 400);
    }

    const account = await service.connectWithCredentials(credentials);
    return c.json(created({
        username: account.platformUsername,
        message: 'Successfully connected to Bluesky',
    }));
});

/**
 * POST /api/social/connect/devto
 * Connect Dev.to with API key
 */
social.post('/connect/devto', validate(connectWithCredentialsSchema), async (c) => {
    const credentials = getBody<{ handle?: string; appPassword?: string; apiKey?: string; accessToken?: string; publicationId?: string }>(c);
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const service = coordinator.getService('devto');
    const account = await service!.connectWithCredentials(credentials);

    return c.json(created({
        username: account.platformUsername,
        message: 'Successfully connected to Dev.to',
    }));
});

/**
 * POST /api/social/connect/medium
 */
social.post('/connect/medium', validate(connectWithCredentialsSchema), async (c) => {
    const credentials = getBody<{ handle?: string; appPassword?: string; apiKey?: string; accessToken?: string; publicationId?: string }>(c);
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const service = coordinator.getService('medium');
    const account = await service!.connectWithCredentials(credentials);

    return c.json(created({
        username: account.platformUsername,
        message: 'Successfully connected to Medium',
    }));
});

/**
 * POST /api/social/connect/hashnode
 */
social.post('/connect/hashnode', validate(connectWithCredentialsSchema), async (c) => {
    const credentials = getBody<{ handle?: string; appPassword?: string; apiKey?: string; accessToken?: string; publicationId?: string }>(c);
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const service = coordinator.getService('hashnode');
    const account = await service!.connectWithCredentials(credentials);

    return c.json(created({
        username: account.platformUsername,
        message: 'Successfully connected to Hashnode',
    }));
});

/**
 * GET /api/social/oauth/callback/:platform
 * Handle OAuth callback
 */
social.get('/oauth/callback/:platform', async (c) => {
    const platform = c.req.param('platform') as Platform;
    const code = c.req.query('code');
    const state = c.req.query('state');
    const error = c.req.query('error');

    if (error) {
        return c.redirect(`/tools/social?error=${encodeURIComponent(error)}`);
    }

    if (!code || !state) {
        return c.redirect('/tools/social?error=missing_params');
    }

    try {
        // Note: We need to get userId from state or session, not from requireAuth
        // For now, use a placeholder - in production, store userId in OAuth state
        const userId = 'user-admin-001'; // TODO: Get from session/state

        const redirectUri = `${new URL(c.req.url).origin}/api/social/oauth/callback/${platform}`;

        const coordinator = new SocialCoordinator(
            { db: c.env.DB, kv: c.env.KV, userId, baseUrl: new URL(c.req.url).origin },
            c.env
        );

        const service = coordinator.getService(platform);
        if (!service) {
            return c.redirect('/tools/social?error=platform_not_supported');
        }

        const account = await service.handleCallback(code, state, redirectUri);

        return c.redirect(`/tools/social?connected=${platform}&username=${encodeURIComponent(account.platformUsername)}`);
    } catch (err) {
        console.error('OAuth callback error:', err);
        return c.redirect(`/tools/social?error=oauth_failed&platform=${platform}`);
    }
});

/**
 * POST /api/social/publish
 * Publish content to multiple platforms
 */
social.post('/publish', validate(publishContentSchema), async (c) => {
    const { content, platforms, mediaUrls } = getBody<{ content: string; platforms: Platform[]; mediaUrls: string[] }>(c);
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );

    const results = await coordinator.publishToAll(content, platforms, mediaUrls);

    return c.json(ok({
        results,
        summary: {
            total: results.length,
            success: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length,
        },
    }));
});

/**
 * DELETE /api/social/accounts/:id
 * Disconnect a social account
 */
social.delete('/accounts/:id', async (c) => {
    const accountId = c.req.param('id');
    const userId = getUserId(c);

    await c.env.DB.prepare(
        'DELETE FROM social_accounts WHERE id = ? AND user_id = ?'
    ).bind(accountId, userId).run();

    return c.json(ok({ message: 'Account disconnected' }));
});

/**
 * GET /api/social/profile/:platform
 * Get cached profile data for a platform
 */
social.get('/profile/:platform', async (c) => {
    const platform = c.req.param('platform') as Platform;
    const userId = getUserId(c);

    // Check for cached profile
    const cached = await getCachedProfile(c.env.KV, userId, platform);
    if (cached) {
        return c.json(ok({
            profile: cached,
            cached: true,
            canSync: canMakeRequest(platform, userId),
        }));
    }

    // No cached profile, try to sync
    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );
    const accounts = await coordinator.getConnectedAccounts();
    const account = accounts.find(a => a.platform === platform);

    if (!account) {
        return c.json({ success: false, error: 'Platform not connected' }, 404);
    }

    const profile = await syncProfile(account, userId);
    if (profile) {
        await storeProfileData(c.env.KV, userId, profile);
        return c.json(ok({
            profile,
            cached: false,
            canSync: true,
        }));
    }

    return c.json({ success: false, error: 'Failed to fetch profile' }, 500);
});

/**
 * POST /api/social/sync/:platform
 * Force sync profile data from platform (respects rate limits)
 */
social.post('/sync/:platform', async (c) => {
    const platform = c.req.param('platform') as Platform;
    const userId = getUserId(c);

    // Check rate limits
    if (!canMakeRequest(platform, userId)) {
        const cached = await getCachedProfile(c.env.KV, userId, platform);
        return c.json({
            success: false,
            error: 'Rate limited, try again later',
            cached: cached || undefined,
        }, 429);
    }

    // Get account
    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );
    const accounts = await coordinator.getConnectedAccounts();
    const account = accounts.find(a => a.platform === platform);

    if (!account) {
        return c.json({ success: false, error: 'Platform not connected' }, 404);
    }

    // Sync profile
    const profile = await syncProfile(account, userId);
    if (!profile) {
        return c.json({ success: false, error: 'Failed to sync profile' }, 500);
    }

    // Store in KV
    await storeProfileData(c.env.KV, userId, profile);

    return c.json(ok({
        message: 'Profile synced successfully',
        profile,
    }));
});

/**
 * GET /api/social/profiles
 * Get all cached profiles for connected platforms
 */
social.get('/profiles', async (c) => {
    const userId = getUserId(c);

    const coordinator = new SocialCoordinator(
        { db: c.env.DB, kv: c.env.KV, userId, baseUrl: '' },
        c.env
    );
    const accounts = await coordinator.getConnectedAccounts();

    const profiles: ProfileData[] = [];
    for (const account of accounts) {
        const cached = await getCachedProfile(c.env.KV, userId, account.platform);
        if (cached) {
            profiles.push(cached);
        }
    }

    return c.json(ok({
        profiles,
        connectedPlatforms: accounts.map(a => a.platform),
    }));
});

export { social as socialRoutesNew };
