/**
 * Social Accounts Routes
 * Account listing, OAuth connection, and disconnection
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import {
    PLATFORMS,
    SETUP_URLS,
    type Platform,
    type SocialAccount,
    getOAuthConfig,
    generateCodeVerifier,
    generateCodeChallenge,
    ensureTable,
    generateAccountId,
} from './config';

const accounts = new Hono<{ Bindings: Env }>();

/**
 * GET /accounts - List connected accounts
 */
accounts.get('/', async (c) => {
    const userObj = c.get('user') as { sub?: string } | null;
    const userId = userObj?.sub || 'user-admin-001';

    try {
        const result = await c.env.DB.prepare(`
      SELECT id, platform, COALESCE(account_handle, account_name) as platformUsername, created_at as createdAt
      FROM social_accounts WHERE user_id = ?
    `).bind(userId).all<SocialAccount>();

        return c.json({ success: true, accounts: result.results || [] });
    } catch (err) {
        console.error('GET /accounts error:', err);
        return c.json({ success: true, accounts: [] });
    }
});

/**
 * POST /connect - Initialize OAuth flow
 */
accounts.post('/connect', async (c) => {
    const { platform, redirectUri } = await c.req.json<{ platform: Platform; redirectUri?: string }>();

    if (!PLATFORMS[platform]) {
        return c.json({ success: false, error: 'Invalid platform' }, 400);
    }

    const config = getOAuthConfig(c.env);
    const oauthConfig = config[platform];
    const baseRedirectUri = redirectUri || `${c.req.url.split('/api')[0]}/api/social/oauth/callback/${platform}`;
    const state = crypto.randomUUID();

    try {
        await c.env.KV.put(`oauth_state:${state}`, JSON.stringify({ platform, timestamp: Date.now() }), { expirationTtl: 600 });
    } catch { /* KV might not be available */ }

    let authUrl = '';

    if (platform === 'twitter' && oauthConfig?.clientId) {
        const codeVerifier = generateCodeVerifier();
        const codeChallenge = await generateCodeChallenge(codeVerifier);

        try {
            await c.env.KV.put(`oauth_verifier:${state}`, codeVerifier, { expirationTtl: 600 });
        } catch { /* fallback */ }

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: oauthConfig.clientId,
            redirect_uri: baseRedirectUri,
            scope: oauthConfig.scopes.join(' '),
            state,
            code_challenge: codeChallenge,
            code_challenge_method: 'S256',
        });
        authUrl = `${oauthConfig.authUrl}?${params.toString()}`;

    } else if (platform === 'linkedin' && oauthConfig?.clientId) {
        const params = new URLSearchParams({
            response_type: 'code',
            client_id: oauthConfig.clientId,
            redirect_uri: baseRedirectUri,
            scope: oauthConfig.scopes.join(' '),
            state,
        });
        authUrl = `${oauthConfig.authUrl}?${params.toString()}`;

    } else if (platform === 'bluesky') {
        return c.json({
            success: true,
            authType: 'app_password',
            message: 'Bluesky uses app passwords. Go to Settings > App Passwords in the Bluesky app.',
            instructions: [
                '1. Open Bluesky app or bsky.app',
                '2. Go to Settings > App Passwords',
                '3. Create a new app password',
                '4. Enter your handle and the app password below',
            ],
        });
    } else {
        return c.json({
            success: false,
            error: `${PLATFORMS[platform].name} is not configured. Please add API credentials.`,
            setupUrl: SETUP_URLS[platform],
        }, 400);
    }

    return c.json({ success: true, authUrl, state, message: 'Redirect user to authUrl to complete OAuth flow' });
});

/**
 * POST /connect/bluesky - Connect with app password
 */
accounts.post('/connect/bluesky', async (c) => {
    const { handle, appPassword } = await c.req.json<{ handle: string; appPassword: string }>();
    const userObj = c.get('user') as { sub?: string } | null;
    const userId = userObj?.sub || 'user-admin-001';

    try {
        const response = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: handle, password: appPassword }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({})) as { message?: string; error?: string };
            return c.json({ success: false, error: errorData.message || errorData.error || 'Invalid credentials' }, 401);
        }

        const data = await response.json() as { did: string; handle: string; accessJwt: string; refreshJwt: string };
        await ensureTable(c.env.DB);

        await c.env.DB.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, account_id, account_handle, account_name, access_token, refresh_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(generateAccountId(), userId, 'bluesky', data.did, `@${data.handle}`, data.handle, data.accessJwt, data.refreshJwt, new Date().toISOString()).run();

        return c.json({ success: true, username: `@${data.handle}`, message: 'Successfully connected to Bluesky' });
    } catch (err) {
        console.error('Bluesky connection error:', err);
        return c.json({ success: false, error: err instanceof Error ? err.message : 'Failed to connect' }, 500);
    }
});

/**
 * POST /connect/devto - Connect with API key
 */
accounts.post('/connect/devto', async (c) => {
    const { apiKey } = await c.req.json<{ apiKey: string }>();
    const userObj = c.get('user') as { sub?: string } | null;
    const userId = userObj?.sub || 'user-admin-001';

    if (!apiKey?.trim()) return c.json({ success: false, error: 'API key is required' }, 400);

    try {
        const response = await fetch('https://dev.to/api/users/me', { headers: { 'api-key': apiKey } });
        if (!response.ok) return c.json({ success: false, error: 'Invalid API key' }, 401);

        const userData = await response.json() as { id: number; username: string };
        await ensureTable(c.env.DB);

        await c.env.DB.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, account_id, account_handle, account_name, access_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(generateAccountId(), userId, 'devto', String(userData.id), `@${userData.username}`, userData.username, apiKey, new Date().toISOString()).run();

        return c.json({ success: true, username: `@${userData.username}`, message: 'Successfully connected to Dev.to' });
    } catch (err) {
        console.error('Dev.to connection error:', err);
        return c.json({ success: false, error: 'Failed to connect' }, 500);
    }
});

/**
 * POST /connect/medium - Connect with integration token
 */
accounts.post('/connect/medium', async (c) => {
    const { apiKey } = await c.req.json<{ apiKey: string }>();
    const userObj = c.get('user') as { sub?: string } | null;
    const userId = userObj?.sub || 'user-admin-001';

    if (!apiKey?.trim()) return c.json({ success: false, error: 'Token is required' }, 400);

    try {
        const response = await fetch('https://api.medium.com/v1/me', {
            headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
        });
        if (!response.ok) return c.json({ success: false, error: 'Invalid token' }, 401);

        const result = await response.json() as { data: { id: string; username: string } };
        await ensureTable(c.env.DB);

        await c.env.DB.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, account_id, account_handle, account_name, access_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(generateAccountId(), userId, 'medium', result.data.id, `@${result.data.username}`, result.data.username, apiKey, new Date().toISOString()).run();

        return c.json({ success: true, username: `@${result.data.username}`, message: 'Successfully connected to Medium' });
    } catch (err) {
        console.error('Medium connection error:', err);
        return c.json({ success: false, error: 'Failed to connect' }, 500);
    }
});

/**
 * POST /connect/hashnode - Connect with PAT
 */
accounts.post('/connect/hashnode', async (c) => {
    const { apiKey, publicationId } = await c.req.json<{ apiKey: string; publicationId?: string }>();
    const userObj = c.get('user') as { sub?: string } | null;
    const userId = userObj?.sub || 'user-admin-001';

    if (!apiKey?.trim()) return c.json({ success: false, error: 'Token is required' }, 400);

    try {
        const response = await fetch('https://gql.hashnode.com', {
            method: 'POST',
            headers: { 'Authorization': apiKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: `query { me { id username name } }` }),
        });
        if (!response.ok) return c.json({ success: false, error: 'Invalid token' }, 401);

        const result = await response.json() as { data?: { me: { id: string; username: string } } };
        if (!result.data?.me) return c.json({ success: false, error: 'Invalid token' }, 401);

        const tokenData = JSON.stringify({ token: apiKey, publicationId: publicationId || null });
        await ensureTable(c.env.DB);

        await c.env.DB.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, account_id, account_handle, account_name, access_token, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(generateAccountId(), userId, 'hashnode', result.data.me.id, `@${result.data.me.username}`, result.data.me.username, tokenData, new Date().toISOString()).run();

        return c.json({ success: true, username: `@${result.data.me.username}`, message: 'Successfully connected to Hashnode' });
    } catch (err) {
        console.error('Hashnode connection error:', err);
        return c.json({ success: false, error: 'Failed to connect' }, 500);
    }
});

/**
 * DELETE /accounts/:platform - Disconnect account
 */
accounts.delete('/:platform', async (c) => {
    const platform = c.req.param('platform') as Platform;
    const user = c.get('user') as { sub: string };

    try {
        await c.env.DB.prepare(`DELETE FROM social_accounts WHERE user_id = ? AND platform = ?`).bind(user.sub, platform).run();
        return c.json({ success: true });
    } catch {
        return c.json({ success: true });
    }
});

export { accounts as accountRoutes };
