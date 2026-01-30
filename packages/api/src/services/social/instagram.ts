/**
 * ZIRO Social - Instagram Service
 * Meta Graph API for posting to Instagram (requires Business account)
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface MetaEnv {
    META_APP_ID?: string;
    META_APP_SECRET?: string;
}

export class InstagramService extends BasePlatformService {
    readonly platform = 'instagram' as const;
    readonly name = 'Instagram';
    readonly maxLength = 2200;

    private readonly authUrl = 'https://www.facebook.com/v18.0/dialog/oauth';
    private readonly tokenUrl = 'https://graph.facebook.com/v18.0/oauth/access_token';
    private readonly apiBase = 'https://graph.facebook.com/v18.0';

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
            scope: 'instagram_basic,instagram_content_publish,pages_show_list',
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
        const tokenResponse = await fetch(`${this.tokenUrl}?${new URLSearchParams({
            client_id: this.appId,
            redirect_uri: redirectUri,
            client_secret: this.appSecret,
            code,
        })}`);

        if (!tokenResponse.ok) {
            throw new Error('Failed to get Instagram access token');
        }

        const shortToken = await tokenResponse.json() as { access_token: string };

        // Exchange for long-lived token
        const longTokenResponse = await fetch(`${this.apiBase}/oauth/access_token?${new URLSearchParams({
            grant_type: 'fb_exchange_token',
            client_id: this.appId,
            client_secret: this.appSecret,
            fb_exchange_token: shortToken.access_token,
        })}`);

        const longToken = await longTokenResponse.json() as { access_token: string; expires_in: number };

        // Get Instagram Business Account ID
        const accountsResponse = await fetch(
            `${this.apiBase}/me/accounts?access_token=${longToken.access_token}`
        );
        const accounts = await accountsResponse.json() as { data: Array<{ id: string; instagram_business_account?: { id: string } }> };

        const igAccount = accounts.data.find(a => a.instagram_business_account);
        if (!igAccount?.instagram_business_account) {
            throw new Error('No Instagram Business account found. Connect a Business or Creator account.');
        }

        // Get Instagram user info
        const igUserResponse = await fetch(
            `${this.apiBase}/${igAccount.instagram_business_account.id}?fields=username&access_token=${longToken.access_token}`
        );
        const igUser = await igUserResponse.json() as { id: string; username: string };

        const expiresAt = new Date(Date.now() + longToken.expires_in * 1000).toISOString();

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: igUser.id,
            platformUsername: `@${igUser.username}`,
            accessToken: longToken.access_token,
            expiresAt,
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('Instagram requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string, mediaUrls?: string[]): Promise<PublishResult> {
        if (!mediaUrls?.length) {
            return {
                success: false,
                platform: this.platform,
                error: 'Instagram requires at least one image or video',
            };
        }

        try {
            // Step 1: Create media container
            const createResponse = await fetch(
                `${this.apiBase}/${account.platformUserId}/media`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        image_url: mediaUrls[0],
                        caption: content.substring(0, this.maxLength),
                        access_token: account.accessToken,
                    }),
                }
            );

            if (!createResponse.ok) {
                const error = await createResponse.json().catch(() => ({})) as { error?: { message?: string } };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.error?.message || 'Failed to create media container',
                };
            }

            const container = await createResponse.json() as { id: string };

            // Step 2: Publish the container
            const publishResponse = await fetch(
                `${this.apiBase}/${account.platformUserId}/media_publish`,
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
                    error: 'Failed to publish to Instagram',
                };
            }

            const result = await publishResponse.json() as { id: string };

            return {
                success: true,
                platform: this.platform,
                postId: result.id,
                postUrl: `https://www.instagram.com/p/${result.id}/`,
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
