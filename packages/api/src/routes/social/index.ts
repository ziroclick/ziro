/**
 * Social Routes Index
 * Aggregates all social-related routes
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { requireAuth } from '../../middleware/auth';
import { accountRoutes } from './accounts';
import { publishRoutes } from './publish';
import { getOAuthConfig, type Platform, ensureTable, generateAccountId } from './config';

const app = new Hono<{ Bindings: Env }>();

// Apply auth middleware (except OAuth callbacks)
app.use('/*', async (c, next) => {
    if (c.req.path.includes('/oauth/callback')) {
        return next();
    }
    return requireAuth()(c, next);
});

// Mount sub-routes
app.route('/accounts', accountRoutes);
app.route('/publish', publishRoutes);

// OAuth callback (needs to be at root level)
app.get('/oauth/callback/:platform', async (c) => {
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

    const config = getOAuthConfig(c.env);
    const oauthConfig = config[platform];

    if (!oauthConfig?.clientId) {
        return c.redirect('/tools/social?error=not_configured');
    }

    try {
        let accessToken = '';
        let refreshToken = '';
        let expiresIn = 0;
        let platformUserId = '';
        let platformUsername = '';

        const redirectUri = `${c.req.url.split('/oauth')[0]}/oauth/callback/${platform}`;

        if (platform === 'twitter') {
            const storedVerifier = await c.env.KV.get(`oauth_verifier:${state}`);
            const codeVerifier = String(storedVerifier || '');

            const params = new URLSearchParams();
            params.set('grant_type', 'authorization_code');
            params.set('code', code);
            params.set('redirect_uri', redirectUri);
            params.set('client_id', oauthConfig.clientId);
            params.set('code_verifier', codeVerifier);

            const tokenResponse = await fetch(oauthConfig.tokenUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: params.toString(),
            });

            const tokenData = await tokenResponse.json() as { access_token: string; refresh_token?: string; expires_in: number };
            if (!tokenResponse.ok) throw new Error('Failed to get Twitter access token');

            accessToken = tokenData.access_token;
            refreshToken = tokenData.refresh_token || '';
            expiresIn = tokenData.expires_in;

            const userResponse = await fetch('https://api.twitter.com/2/users/me', {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const userData = await userResponse.json() as { data: { id: string; username: string } };
            platformUserId = userData.data.id;
            platformUsername = `@${userData.data.username}`;

        } else if (platform === 'linkedin') {
            const tokenResponse = await fetch(oauthConfig.tokenUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    grant_type: 'authorization_code',
                    code,
                    redirect_uri: redirectUri,
                    client_id: oauthConfig.clientId,
                    client_secret: oauthConfig.clientSecret,
                }).toString(),
            });

            const tokenData = await tokenResponse.json() as { access_token: string; expires_in: number };
            if (!tokenResponse.ok) throw new Error('Failed to get LinkedIn access token');

            accessToken = tokenData.access_token;
            expiresIn = tokenData.expires_in;

            const userResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const userData = await userResponse.json() as { sub: string; name: string };
            platformUserId = userData.sub;
            platformUsername = userData.name;
        }

        await ensureTable(c.env.DB);
        const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;
        const userId = 'user-admin-001'; // Get from session in production

        await c.env.DB.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, platform_user_id, platform_username, access_token, refresh_token, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            generateAccountId(),
            userId,
            platform,
            platformUserId,
            platformUsername,
            accessToken,
            refreshToken || null,
            expiresAt,
            new Date().toISOString()
        ).run();

        try {
            await c.env.KV.delete(`oauth_state:${state}`);
            await c.env.KV.delete(`oauth_verifier:${state}`);
        } catch { /* ignore */ }

        return c.redirect(`/tools/social?connected=${platform}&username=${encodeURIComponent(platformUsername)}`);
    } catch (err) {
        console.error('OAuth error:', err);
        return c.redirect(`/tools/social?error=oauth_failed&platform=${platform}`);
    }
});

// Setup guides
app.get('/setup-guides', async (c) => {
    const guides = {
        twitter: {
            name: 'Twitter / X',
            steps: [
                'Go to developer.twitter.com and create a project',
                'Enable OAuth 2.0 in your app settings',
                'Add your callback URL: /api/social/oauth/callback/twitter',
                'Copy Client ID and Secret to ZIRO settings',
            ],
            docsUrl: 'https://developer.twitter.com/en/docs/authentication/oauth-2-0',
        },
        linkedin: {
            name: 'LinkedIn',
            steps: [
                'Go to linkedin.com/developers and create an app',
                'Request r_liteprofile and w_member_social permissions',
                'Add OAuth 2.0 redirect URL',
                'Copy Client ID and Secret to ZIRO settings',
            ],
            docsUrl: 'https://learn.microsoft.com/en-us/linkedin/',
        },
        bluesky: {
            name: 'Bluesky',
            steps: [
                'Open Bluesky app or bsky.app',
                'Go to Settings → App Passwords',
                'Create a new app password',
                'Enter your handle and password in ZIRO',
            ],
            docsUrl: 'https://bsky.app/settings/app-passwords',
        },
        medium: {
            name: 'Medium',
            steps: [
                'Go to medium.com/me/settings/security',
                'Scroll to Integration tokens',
                'Generate a new token',
                'Paste the token in ZIRO',
            ],
            docsUrl: 'https://medium.com/me/settings/security',
        },
        devto: {
            name: 'Dev.to',
            steps: [
                'Go to dev.to/settings/extensions',
                'Generate a new API key',
                'Paste the key in ZIRO',
            ],
            docsUrl: 'https://dev.to/settings/extensions',
        },
        hashnode: {
            name: 'Hashnode',
            steps: [
                'Go to hashnode.com/settings/developer',
                'Generate a Personal Access Token',
                'Paste the token in ZIRO',
            ],
            docsUrl: 'https://hashnode.com/settings/developer',
        },
    };

    return c.json({ success: true, guides });
});

export { app as socialRoutes };
