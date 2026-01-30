/**
 * ZIRO Social - LinkedIn Service
 * OAuth 2.0 for posting to LinkedIn
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

interface LinkedInEnv {
    LINKEDIN_CLIENT_ID?: string;
    LINKEDIN_CLIENT_SECRET?: string;
}

export class LinkedInService extends BasePlatformService {
    readonly platform = 'linkedin' as const;
    readonly name = 'LinkedIn';
    readonly maxLength = 3000;

    private readonly authUrl = 'https://www.linkedin.com/oauth/v2/authorization';
    private readonly tokenUrl = 'https://www.linkedin.com/oauth/v2/accessToken';
    private readonly apiBase = 'https://api.linkedin.com/v2';

    private clientId: string;
    private clientSecret: string;

    constructor(context: any, env: LinkedInEnv) {
        super(context);
        this.clientId = env.LINKEDIN_CLIENT_ID || '';
        this.clientSecret = env.LINKEDIN_CLIENT_SECRET || '';
    }

    async getAuthUrl(redirectUri: string): Promise<{ authUrl: string; state: string } | null> {
        if (!this.clientId) return null;

        const state = crypto.randomUUID();
        await this.storeOAuthState(state);

        const params = new URLSearchParams({
            response_type: 'code',
            client_id: this.clientId,
            redirect_uri: redirectUri,
            scope: 'openid profile w_member_social',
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
                grant_type: 'authorization_code',
                code,
                redirect_uri: redirectUri,
                client_id: this.clientId,
                client_secret: this.clientSecret,
            }).toString(),
        });

        if (!tokenResponse.ok) {
            throw new Error('Failed to get LinkedIn access token');
        }

        const tokenData = await tokenResponse.json() as {
            access_token: string;
            expires_in: number;
        };

        // Get user info
        const userResponse = await fetch(`${this.apiBase}/userinfo`, {
            headers: { Authorization: `Bearer ${tokenData.access_token}` },
        });

        const userData = await userResponse.json() as { sub: string; name: string };
        const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000).toISOString();

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: userData.sub,
            platformUsername: userData.name,
            accessToken: tokenData.access_token,
            expiresAt,
        });
    }

    async connectWithCredentials(_credentials: ConnectCredentials): Promise<never> {
        throw new Error('LinkedIn requires OAuth, use getAuthUrl instead');
    }

    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            const response = await fetch(`${this.apiBase}/ugcPosts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                    'X-Restli-Protocol-Version': '2.0.0',
                },
                body: JSON.stringify({
                    author: `urn:li:person:${account.platformUserId}`,
                    lifecycleState: 'PUBLISHED',
                    specificContent: {
                        'com.linkedin.ugc.ShareContent': {
                            shareCommentary: {
                                text: content.substring(0, this.maxLength),
                            },
                            shareMediaCategory: 'NONE',
                        },
                    },
                    visibility: {
                        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
                    },
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { message?: string };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.message || 'Failed to post',
                };
            }

            const data = await response.json() as { id: string };
            const postId = data.id.split(':').pop() || data.id;

            return {
                success: true,
                platform: this.platform,
                postId,
                postUrl: `https://www.linkedin.com/feed/update/${data.id}`,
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
