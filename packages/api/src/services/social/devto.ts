/**
 * ZIRO Social - Dev.to Service
 * API key authentication and article publishing
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

/**
 * Dev.to uses API keys - simple flow
 */
export class DevtoService extends BasePlatformService {
    readonly platform = 'devto' as const;
    readonly name = 'Dev.to';
    readonly maxLength = 100000;

    private readonly apiBase = 'https://dev.to/api';

    /**
     * Dev.to doesn't use OAuth
     */
    async getAuthUrl(): Promise<null> {
        return null;
    }

    async handleCallback(): Promise<never> {
        throw new Error('Dev.to uses API keys, not OAuth');
    }

    /**
     * Connect with API key
     */
    async connectWithCredentials(credentials: ConnectCredentials): Promise<SocialAccount> {
        const { apiKey } = credentials;

        if (!apiKey) {
            throw new Error('API key is required');
        }

        // Verify API key
        const response = await fetch(`${this.apiBase}/users/me`, {
            headers: { 'api-key': apiKey },
        });

        if (!response.ok) {
            throw new Error('Invalid API key');
        }

        const userData = await response.json() as {
            id: number;
            username: string;
            name: string;
        };

        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: String(userData.id),
            platformUsername: `@${userData.username}`,
            accessToken: apiKey,
        });
    }

    /**
     * Publish article to Dev.to
     */
    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            // Parse title from content (first line or first 50 chars)
            const lines = content.split('\n');
            const title = lines[0]?.substring(0, 100) || 'Untitled';
            const body = lines.slice(1).join('\n') || content;

            const response = await fetch(`${this.apiBase}/articles`, {
                method: 'POST',
                headers: {
                    'api-key': account.accessToken,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    article: {
                        title,
                        body_markdown: body,
                        published: true,
                    },
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { error?: string };
                return {
                    success: false,
                    platform: this.platform,
                    error: error.error || 'Failed to publish',
                };
            }

            const data = await response.json() as { id: number; url: string };

            return {
                success: true,
                platform: this.platform,
                postId: String(data.id),
                postUrl: data.url,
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
