/**
 * ZIRO Social - Facebook Service
 * Meta Graph API for posting to Facebook Pages
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface MetaEnv {
    META_APP_ID?: string;
    META_APP_SECRET?: string;
}

export class FacebookService extends BasePlatformService {
    readonly platform = 'facebook' as const;
    readonly name = 'Facebook';
    readonly maxLength = 63206;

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
            scope: 'pages_manage_posts,pages_read_engagement,pages_show_list',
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

        // Exchange code for user token
        const tokenResponse = await fetch(`${this.tokenUrl}?${new URLSearchParams({
            client_id: this.appId,
            redirect_uri: redirectUri,
            client_secret: this.appSecret,
            code,
        })}`);

        if (!tokenResponse.ok) {
            throw new Error('Failed to get Facebook access token');
        }

        const userToken = await tokenResponse.json() as { access_token: string };

        // Get pages the user manages
        const pagesResponse = await fetch(
            `${this.apiBase}/me/accounts?access_token=${userToken.access_token}`
        );
        const pages = await pagesResponse.json() as {
            data: Array<{ id: string; name: string; access_token: string }>
        };

        if (!pages.data?.length) {
            throw new Error('No Facebook Pages found. You need to manage at least one Page.');
        }

        // Use first page (in production, let user choose)
        const page = pages.data[0];
        if (!page) {
            throw new Error('Failed to access page data');
        }

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: page.id,
            platformUsername: page.name,
            accessToken: page.access_token, // Page token doesn't expire
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('Facebook requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string, mediaUrls?: string[]): Promise<PublishResult> {
        try {
            let endpoint = `${this.apiBase}/${account.platformUserId}/feed`;
            const body: Record<string, string> = {
                message: content.substring(0, this.maxLength),
                access_token: account.accessToken || '',
            };

            // If there's an image, use photos endpoint
            if (mediaUrls?.length) {
                endpoint = `${this.apiBase}/${account.platformUserId}/photos`;
                body.url = mediaUrls[0] || '';
            }

            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { error?: { message?: string } };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.error?.message || 'Failed to post to Facebook',
                };
            }

            const result = await response.json() as { id: string; post_id?: string };
            const postId = result.post_id || result.id;

            return {
                success: true,
                platform: this.platform,
                postId,
                postUrl: `https://www.facebook.com/${postId}`,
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
