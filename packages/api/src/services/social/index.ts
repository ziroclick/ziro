/**
 * ZIRO Social - Social Coordinator
 * Orchestrates publishing across multiple platforms
 */

import type { Platform } from '../../schemas/social';
import { BasePlatformService, type PlatformContext, type PublishResult, type SocialAccount } from './base';
import { BlueskyService } from './bluesky';
import { DevtoService } from './devto';
import { MediumService } from './medium';
import { HashnodeService } from './hashnode';
import { TwitterService } from './twitter';
import { LinkedInService } from './linkedin';
import { InstagramService } from './instagram';
import { FacebookService } from './facebook';
import { ThreadsService } from './threads';
import { TikTokService } from './tiktok';

interface SocialEnv {
    TWITTER_CLIENT_ID?: string;
    TWITTER_CLIENT_SECRET?: string;
    LINKEDIN_CLIENT_ID?: string;
    LINKEDIN_CLIENT_SECRET?: string;
    META_APP_ID?: string;
    META_APP_SECRET?: string;
    TIKTOK_CLIENT_KEY?: string;
    TIKTOK_CLIENT_SECRET?: string;
}

/**
 * Main coordinator for all social platform operations
 */
export class SocialCoordinator {
    private services: Map<Platform, BasePlatformService> = new Map();
    private context: PlatformContext;

    constructor(context: PlatformContext, env: SocialEnv) {
        this.context = context;

        // Initialize all platform services
        this.services.set('bluesky', new BlueskyService(context));
        this.services.set('devto', new DevtoService(context));
        this.services.set('medium', new MediumService(context));
        this.services.set('hashnode', new HashnodeService(context));
        this.services.set('twitter', new TwitterService(context, env));
        this.services.set('linkedin', new LinkedInService(context, env));

        // Meta platforms (Instagram, Facebook, Threads)
        this.services.set('instagram', new InstagramService(context, env));
        this.services.set('facebook', new FacebookService(context, env));
        this.services.set('threads', new ThreadsService(context, env));

        // TikTok
        this.services.set('tiktok', new TikTokService(context, env));
    }

    /**
     * Get service for a specific platform
     */
    getService(platform: Platform): BasePlatformService | undefined {
        return this.services.get(platform);
    }

    /**
     * Get all available platforms
     */
    getAvailablePlatforms(): Platform[] {
        return Array.from(this.services.keys());
    }

    /**
     * Get all connected accounts for user
     */
    async getConnectedAccounts(): Promise<SocialAccount[]> {
        const result = await this.context.db.prepare(`
      SELECT id, user_id as userId, platform, platform_user_id as platformUserId,
             platform_username as platformUsername, access_token as accessToken,
             refresh_token as refreshToken, expires_at as expiresAt, created_at as createdAt
      FROM social_accounts
      WHERE user_id = ?
    `).bind(this.context.userId).all<SocialAccount>();

        return result.results || [];
    }

    /**
     * Publish content to multiple platforms
     */
    async publishToAll(
        content: string,
        platforms: Platform[],
        mediaUrls?: string[]
    ): Promise<PublishResult[]> {
        const accounts = await this.getConnectedAccounts();
        const results: PublishResult[] = [];

        for (const platform of platforms) {
            const service = this.services.get(platform);
            const account = accounts.find(a => a.platform === platform);

            if (!service) {
                results.push({
                    success: false,
                    platform,
                    error: 'Platform not supported',
                });
                continue;
            }

            if (!account) {
                results.push({
                    success: false,
                    platform,
                    error: 'Account not connected',
                });
                continue;
            }

            try {
                const result = await service.publish(account, content, mediaUrls);
                results.push(result);
            } catch (error) {
                results.push({
                    success: false,
                    platform,
                    error: error instanceof Error ? error.message : 'Unknown error',
                });
            }
        }

        return results;
    }

    /**
     * Disconnect account from platform
     */
    async disconnect(platform: Platform, accountId: string): Promise<void> {
        const service = this.services.get(platform);
        if (service) {
            await service.disconnect(accountId);
        }
    }
}

// Re-export all services
export { BlueskyService } from './bluesky';
export { DevtoService } from './devto';
export { MediumService } from './medium';
export { HashnodeService } from './hashnode';
export { TwitterService } from './twitter';
export { LinkedInService } from './linkedin';
export { InstagramService } from './instagram';
export { FacebookService } from './facebook';
export { ThreadsService } from './threads';
export { TikTokService } from './tiktok';
export * from './base';
