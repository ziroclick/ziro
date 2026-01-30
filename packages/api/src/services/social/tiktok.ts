/**
 * ZIRO Social - TikTok Service
 * TikTok Content Posting API (video only)
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface TikTokEnv {
    TIKTOK_CLIENT_KEY?: string;
    TIKTOK_CLIENT_SECRET?: string;
}

export class TikTokService extends BasePlatformService {
    readonly platform = 'tiktok' as const;
    readonly name = 'TikTok';
    readonly maxLength = 2200;

    private readonly authUrl = 'https://www.tiktok.com/v2/auth/authorize';
    private readonly tokenUrl = 'https://open.tiktokapis.com/v2/oauth/token/';
    private readonly apiBase = 'https://open.tiktokapis.com/v2';

    private clientKey: string;
    private clientSecret: string;

    constructor(context: any, env: TikTokEnv) {
        super(context);
        this.clientKey = env.TIKTOK_CLIENT_KEY || '';
        this.clientSecret = env.TIKTOK_CLIENT_SECRET || '';
    }

    async getAuthUrl(redirectUri: string): Promise<{ authUrl: string; state: string } | null> {
        if (!this.clientKey) return null;

        const state = crypto.randomUUID();
        await this.storeOAuthState(state);

        const params = new URLSearchParams({
            client_key: this.clientKey,
            redirect_uri: redirectUri,
            scope: 'user.info.basic,video.upload,video.publish',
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

        // Exchange code for tokens
        const tokenResponse = await fetch(this.tokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_key: this.clientKey,
                client_secret: this.clientSecret,
                code,
                grant_type: 'authorization_code',
                redirect_uri: redirectUri,
            }).toString(),
        });

        if (!tokenResponse.ok) {
            throw new Error('Failed to get TikTok access token');
        }

        const tokenData = await tokenResponse.json() as {
            access_token: string;
            refresh_token: string;
            expires_in: number;
            open_id: string;
        };

        // Get user info
        const userResponse = await fetch(`${this.apiBase}/user/info/?fields=open_id,display_name,avatar_url`, {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        const userData = await userResponse.json() as {
            data: { user: { open_id: string; display_name: string } }
        };
        const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000).toISOString();

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: tokenData.open_id,
            platformUsername: userData.data.user.display_name || 'TikTok User',
            accessToken: tokenData.access_token,
            refreshToken: tokenData.refresh_token,
            expiresAt,
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('TikTok requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string, mediaUrls?: string[]): Promise<PublishResult> {
        // TikTok only supports video content
        if (!mediaUrls?.length) {
            return {
                success: false,
                platform: this.platform,
                error: 'TikTok requires a video file to publish',
            };
        }

        try {
            // Initialize video upload
            const initResponse = await fetch(`${this.apiBase}/post/publish/video/init/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    post_info: {
                        title: content.substring(0, 150), // TikTok title limit
                        privacy_level: 'PUBLIC_TO_EVERYONE',
                    },
                    source_info: {
                        source: 'PULL_FROM_URL',
                        video_url: mediaUrls[0],
                    },
                }),
            });

            if (!initResponse.ok) {
                const error = await initResponse.json().catch(() => ({})) as { error?: { message?: string } };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.error?.message || 'Failed to initialize TikTok upload',
                };
            }

            const result = await initResponse.json() as { data: { publish_id: string } };

            return {
                success: true,
                platform: this.platform,
                postId: result.data.publish_id,
                // TikTok doesn't provide direct URL immediately, video needs processing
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
