/**
 * ZIRO Social - Twitter/X Service
 * OAuth 2.0 with PKCE for posting to Twitter/X
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface TwitterEnv {
    TWITTER_CLIENT_ID?: string;
    TWITTER_CLIENT_SECRET?: string;
}

export class TwitterService extends BasePlatformService {
    readonly platform = 'twitter' as const;
    readonly name = 'Twitter / X';
    readonly maxLength = 280;

    private readonly authUrl = 'https://twitter.com/i/oauth2/authorize';
    private readonly tokenUrl = 'https://api.twitter.com/2/oauth2/token';
    private readonly apiBase = 'https://api.twitter.com/2';

    private clientId: string;
    // private clientSecret: string;

    constructor(context: any, env: TwitterEnv) {
        super(context);
        this.clientId = env.TWITTER_CLIENT_ID || '';
        // this.clientSecret = env.TWITTER_CLIENT_SECRET || '';
    }

    async getAuthUrl(redirectUri: string): Promise<{ authUrl: string; state: string } | null> {
        if (!this.clientId) return null;

        const state = crypto.randomUUID();
        const codeVerifier = this.generateCodeVerifier();
        const codeChallenge = await this.generateCodeChallenge(codeVerifier);

        await this.storeOAuthState(state, codeVerifier);

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: this.clientId,
            redirect_uri: redirectUri,
            scope: 'tweet.read tweet.write users.read offline.access',
            state,
            code_challenge: codeChallenge,
            code_challenge_method: 'S256',
        });

        return {
            authUrl: `${this.authUrl}?${params.toString()}`,
            state,
        };
    }

    async handleCallback(code: string, state: string, redirectUri: string): Promise<SocialAccount> {
        const oauthState = await this.getOAuthState(state);
        if (!oauthState || !oauthState.codeVerifier) {
            throw new Error('Invalid or expired OAuth state');
        }

        // Exchange code for tokens
        const params = new URLSearchParams();
        params.set('grant_type', 'authorization_code');
        params.set('code', code);
        params.set('redirect_uri', redirectUri);
        params.set('client_id', this.clientId);
        params.set('code_verifier', oauthState.codeVerifier);

        const tokenResponse = await fetch(this.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString(),
        });

        if (!tokenResponse.ok) {
            throw new Error('Failed to get Twitter access token');
        }

        const tokenData = await tokenResponse.json() as {
            access_token: string;
            refresh_token?: string;
            expires_in: number;
        };

        // Get user info
        const userResponse = await fetch(`${this.apiBase}/users/me`, {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        const userData = await userResponse.json() as { data: { id: string; username: string } };
        const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000).toISOString();

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: userData.data.id,
            platformUsername: `@${userData.data.username}`,
            accessToken: tokenData.access_token,
            ...(tokenData.refresh_token && { refreshToken: tokenData.refresh_token }),
            expiresAt,
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('Twitter requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            const response = await fetch(`${this.apiBase}/tweets`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    text: content.substring(0, this.maxLength),
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { detail?: string };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.detail || 'Failed to post',
                };
            }

            const data = await response.json() as { data: { id: string } };

            return {
                success: true,
                platform: this.platform,
                postId: data.data.id,
                postUrl: `https://twitter.com/i/web/status/${data.data.id}`,
            };
        } catch (error) {
            return {
                success: false,
                platform: this.platform,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    private generateCodeVerifier(): string {
        const array = new Uint8Array(32);
        crypto.getRandomValues(array);
        return this.base64UrlEncode(array);
    }

    private async generateCodeChallenge(verifier: string): Promise<string> {
        const encoder = new TextEncoder();
        const data = encoder.encode(verifier);
        const digest = await crypto.subtle.digest('SHA-256', data);
        return this.base64UrlEncode(new Uint8Array(digest));
    }

    private base64UrlEncode(buffer: Uint8Array): string {
        const base64 = btoa(String.fromCharCode(...buffer));
        return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    }
}
