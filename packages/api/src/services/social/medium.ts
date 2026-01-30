/**
 * ZIRO Social - Medium Service
 * Integration token authentication and story publishing
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

export class MediumService extends BasePlatformService {
    readonly platform = 'medium' as const;
    readonly name = 'Medium';
    readonly maxLength = 100000;

    private readonly apiBase = 'https://api.medium.com/v1';

    async getAuthUrl(): Promise<null> {
        return null;
    }

    async handleCallback(): Promise<never> {
        throw new Error('Medium uses integration tokens, not OAuth');
    }

    async connectWithCredentials(credentials: ConnectCredentials): Promise<SocialAccount> {
        const { apiKey } = credentials;

        if (!apiKey) {
            throw new Error('Integration token is required');
        }

        const response = await fetch(`${this.apiBase}/me`, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error('Invalid integration token');
        }

        const result = await response.json() as { data: { id: string; username: string; name: string } };
        const userData = result.data;

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: userData.id,
            platformUsername: `@${userData.username}`,
            accessToken: apiKey,
        });
    }

    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            const lines = content.split('\n');
            const title = lines[0]?.substring(0, 100) || 'Untitled';
            const body = lines.slice(1).join('\n') || content;

            const response = await fetch(`${this.apiBase}/users/${account.platformUserId}/posts`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title,
                    contentFormat: 'markdown',
                    content: body,
                    publishStatus: 'public',
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { errors?: Array<{ message: string }> };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.errors?.[0]?.message || 'Failed to publish',
                };
            }

            const data = await response.json() as { data: { id: string; url: string } };

            return {
                success: true,
                platform: this.platform,
                postId: data.data.id,
                postUrl: data.data.url,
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
