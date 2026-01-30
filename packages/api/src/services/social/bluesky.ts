/**
 * ZIRO Social - Bluesky Service
 * AT Protocol authentication and posting
 */

import { BasePlatformService, type ConnectCredentials, type PublishResult, type SocialAccount } from './base';

/**
 * Bluesky uses App Passwords instead of OAuth
 * Simpler flow: user provides handle + app password
 */
export class BlueskyService extends BasePlatformService {
    readonly platform = 'bluesky' as const;
    readonly name = 'Bluesky';
    readonly maxLength = 300;

    private readonly apiBase = 'https://bsky.social/xrpc';

    /**
     * Bluesky doesn't use OAuth - return null
     */
    async getAuthUrl(): Promise<null> {
        return null;
    }

    /**
     * Bluesky doesn't use OAuth callbacks
     */
    async handleCallback(): Promise<never> {
        throw new Error('Bluesky uses app passwords, not OAuth');
    }

    /**
     * Connect with handle + app password
     */
    async connectWithCredentials(credentials: ConnectCredentials): Promise<SocialAccount> {
        const { handle, appPassword } = credentials;

        if (!handle || !appPassword) {
            throw new Error('Handle and app password are required');
        }

        // Authenticate with Bluesky
        const response = await fetch(`${this.apiBase}/com.atproto.server.createSession`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                identifier: handle,
                password: appPassword,
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({})) as { message?: string };
            throw new Error(error.message || 'Invalid handle or app password');
        }

        const data = await response.json() as {
            did: string;
            handle: string;
            accessJwt: string;
            refreshJwt: string;
        };

        // Save account
        return this.saveAccount({
            userId: this.context.userId,
            platform: this.platform,
            platformUserId: data.did,
            platformUsername: `@${data.handle}`,
            accessToken: data.accessJwt,
            refreshToken: data.refreshJwt,
        });
    }

    /**
     * Publish post to Bluesky
     */
    async publish(account: SocialAccount, content: string): Promise<PublishResult> {
        try {
            // Create post record
            const response = await fetch(`${this.apiBase}/com.atproto.repo.createRecord`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    repo: account.platformUserId,
                    collection: 'app.bsky.feed.post',
                    record: {
                        $type: 'app.bsky.feed.post',
                        text: content.substring(0, this.maxLength),
                        createdAt: new Date().toISOString(),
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

            const data = await response.json() as { uri: string; cid: string };
            const postId = data.uri.split('/').pop() || '';

            return {
                success: true,
                platform: this.platform,
                postId,
                postUrl: `https://bsky.app/profile/${account.platformUserId}/post/${postId}`,
            };
        } catch (error) {
            return {
                success: false,
                platform: this.platform,
                error: error instanceof Error ? error.message : 'Unknown error',
            };
        }
    }

    /**
     * Delete a post from Bluesky
     */
    async deletePost(account: SocialAccount, postUri: string): Promise<{ success: boolean; error?: string }> {
        try {
            // Parse the URI to get rkey
            // URI format: at://did:plc:xxx/app.bsky.feed.post/rkey
            const parts = postUri.split('/');
            const rkey = parts[parts.length - 1];

            const response = await fetch(`${this.apiBase}/com.atproto.repo.deleteRecord`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    repo: account.platformUserId,
                    collection: 'app.bsky.feed.post',
                    rkey,
                }),
            });

            if (!response.ok) {
                const error = await response.json().catch(() => ({})) as { message?: string };
                return { success: false, error: error.message || 'Failed to delete post' };
            }

            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
}
