/**
 * ZIRO Social - Threads Service
 * Meta Threads API for posting to Threads
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface MetaEnv {
    META_APP_ID?: string;
    META_APP_SECRET?: string;
}

export class ThreadsService extends BasePlatformService {
    readonly platform = 'threads' as const;
    readonly name = 'Threads';
    readonly maxLength = 500;

    private readonly authUrl = 'https://threads.net/oauth/authorize';
    private readonly tokenUrl = 'https://graph.threads.net/oauth/access_token';
    private readonly apiBase = 'https://graph.threads.net/v1.0';

    private appId: string;
    private appSecret: string;

    constructor(context: any, env: MetaEnv) {
        super(context);
        this.appId = env.META_APP_ID || '';
        this.appSecret = env.META_APP_SECRET || '';
    }

    async getAuthUrl(redirectUri: string): Promise<{ authUrl: string; state: string } | null> {
        if (!this.appId) return null;

        const state = crypto.randomUUID();
        await this.storeOAuthState(state);

        const params = new URLSearchParams({
            client_id: this.appId,
            redirect_uri: redirectUri,
            scope: 'threads_basic,threads_content_publish',
            response_type: 'code',
            state,
        });

        return {
            authUrl: `${this.authUrl}?${params.toString()}`,
            state,
        };
    }

    async handleCallback(code: string, state: string, redirectUri: string): Promise<SocialAccount> {
        const oauthState = await this.getOAuthState(state);
        if (!oauthState) {
            throw new Error('Invalid or expired OAuth state');
        }

        // Exchange code for short-lived token
        const tokenResponse = await fetch(this.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: this.appId,
                client_secret: this.appSecret,
                grant_type: 'authorization_code',
                redirect_uri: redirectUri,
                code,
            }).toString(),
        });

        if (!tokenResponse.ok) {
            throw new Error('Failed to get Threads access token');
        }

        const shortToken = await tokenResponse.json() as { access_token: string; user_id: string };

        // Exchange for long-lived token
        const longTokenResponse = await fetch(
            `${this.apiBase}/access_token?${new URLSearchParams({
                grant_type: 'th_exchange_token',
                client_secret: this.appSecret,
                access_token: shortToken.access_token,
            })}`
        );

        const longToken = await longTokenResponse.json() as { access_token: string; expires_in: number };

        // Get user profile
        const profileResponse = await fetch(
            `${this.apiBase}/me?fields=id,username&access_token=${longToken.access_token}`
        );
        const profile = await profileResponse.json() as { id: string; username: string };

        const expiresAt = new Date(Date.now() + longToken.expires_in * 1000).toISOString();

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: profile.id,
            platformUsername: `@${profile.username}`,
            accessToken: longToken.access_token,
            expiresAt,
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('Threads requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string, mediaUrls?: string[]): Promise<PublishResult> {
        try {
            // Step 1: Create media container
            const containerBody: Record<string, string> = {
                media_type: mediaUrls?.length ? 'IMAGE' : 'TEXT',
                text: content.substring(0, this.maxLength),
                access_token: account.accessToken || '',
            };

            if (mediaUrls?.length && mediaUrls[0]) {
                containerBody.image_url = mediaUrls[0];
            }

            const createResponse = await fetch(
                `${this.apiBase}/${account.platformUserId}/threads`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(containerBody),
                }
            );

            if (!createResponse.ok) {
                const error = await createResponse.json().catch(() => ({})) as { error?: { message?: string } };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.error?.message || 'Failed to create thread',
                };
            }

            const container = await createResponse.json() as { id: string };

            // Step 2: Publish the container
            const publishResponse = await fetch(
                `${this.apiBase}/${account.platformUserId}/threads_publish`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        creation_id: container.id,
                        access_token: account.accessToken,
                    }),
                }
            );

            if (!publishResponse.ok) {
                return {
                    success: false,
                    platform: this.platform,
                    error: 'Failed to publish thread',
                };
            }

            const result = await publishResponse.json() as { id: string };

            return {
                success: true,
                platform: this.platform,
                postId: result.id,
                postUrl: `https://www.threads.net/@${account.platformUsername?.replace('@', '')}/post/${result.id}`,
            };
        } catch (error) {
            return {
                success: false,
                platform: this.platform,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }
}
