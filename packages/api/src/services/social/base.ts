/**
 * ZIRO Social - Base Platform Service
 * Abstract class that all platform services must implement
 */

import type { Platform } from '../../schemas/social';

/**
 * Social account entity
 */
export interface SocialAccount {
    id: string;
    userId: string;
    platform: Platform;
    platformUserId: string;
    platformUsername: string;
    accessToken: string;
    refreshToken?: string;
    expiresAt?: string;
    createdAt: string;
}

/**
 * OAuth state for connect flow
 */
export interface OAuthState {
    platform: Platform;
    state: string;
    codeVerifier?: string | undefined; // For PKCE
    timestamp: number;
}

/**
 * Result of publishing content
 */
export interface PublishResult {
    success: boolean;
    platform: Platform;
    postId?: string;
    postUrl?: string;
    error?: string;
}

/**
 * Credentials for connecting (varies by platform)
 */
export interface ConnectCredentials {
    handle?: string; // Bluesky handle
    appPassword?: string; // Bluesky app password
    apiKey?: string; // Dev.to, Medium API key
    accessToken?: string; // OAuth token
    publicationId?: string; // Hashnode publication
}

/**
 * Context for service operations
 */
export interface PlatformContext {
    db: D1Database;
    kv: KVNamespace;
    userId: string;
    baseUrl: string;
}

/**
 * Abstract base class for all social platform services
 * Each platform (Twitter, Bluesky, etc.) implements this
 */
export abstract class BasePlatformService {
    protected context: PlatformContext;
    abstract readonly platform: Platform;
    abstract readonly name: string;
    abstract readonly maxLength: number;

    constructor(context: PlatformContext) {
        this.context = context;
    }

    /**
     * Start OAuth flow (for OAuth-based platforms)
     * Returns URL to redirect user to
     */
    abstract getAuthUrl(redirectUri: string): Promise<{ authUrl: string; state: string } | null>;

    /**
     * Handle OAuth callback
     * Exchanges code for tokens and saves account
     */
    abstract handleCallback(code: string, state: string, redirectUri: string): Promise<SocialAccount>;

    /**
     * Connect with direct credentials (API key, app password)
     * For platforms that don't use OAuth
     */
    abstract connectWithCredentials(credentials: ConnectCredentials): Promise<SocialAccount>;

    /**
     * Publish content to this platform
     */
    abstract publish(
        account: SocialAccount,
        content: string,
        mediaUrls?: string[]
    ): Promise<PublishResult>;

    /**
     * Disconnect account
     */
    async disconnect(accountId: string): Promise<void> {
        await this.context.db.prepare(
            'DELETE FROM social_accounts WHERE id = ? AND user_id = ?'
        ).bind(accountId, this.context.userId).run();
    }

    /**
     * Check if token is expired or about to expire (within 5 minutes)
     */
    protected isTokenExpired(account: SocialAccount): boolean {
        if (!account.expiresAt) return false;
        const expiresAt = new Date(account.expiresAt).getTime();
        const buffer = 5 * 60 * 1000; // 5 minutes buffer
        return Date.now() >= expiresAt - buffer;
    }

    /**
     * Refresh access token if needed (override in platform services)
     * Returns the account with fresh token or null if refresh failed
     */
    async refreshTokenIfNeeded(account: SocialAccount): Promise<SocialAccount | null> {
        if (!this.isTokenExpired(account)) {
            return account;
        }

        if (!account.refreshToken) {
            console.warn(`[${this.platform}] Token expired but no refresh token available`);
            return null;
        }

        // Default implementation - override in platform-specific services
        console.warn(`[${this.platform}] Token refresh not implemented, returning null`);
        return null;
    }

    /**
     * Update account tokens in database
     */
    protected async updateTokens(
        accountId: string,
        accessToken: string,
        refreshToken?: string,
        expiresAt?: string
    ): Promise<void> {
        await this.context.db.prepare(`
            UPDATE social_accounts 
            SET access_token = ?, refresh_token = ?, expires_at = ?
            WHERE id = ?
        `).bind(accessToken, refreshToken || null, expiresAt || null, accountId).run();
    }

    /**
     * Get account for current user
     */
    async getAccount(): Promise<SocialAccount | null> {
        const result = await this.context.db.prepare(`
      SELECT id, user_id as userId, platform, platform_user_id as platformUserId,
             platform_username as platformUsername, access_token as accessToken,
             refresh_token as refreshToken, expires_at as expiresAt, created_at as createdAt
      FROM social_accounts
      WHERE user_id = ? AND platform = ?
    `).bind(this.context.userId, this.platform).first<SocialAccount>();
        return result || null;
    }

    /**
     * Save account to database
     */
    protected async saveAccount(account: Omit<SocialAccount, 'id' | 'createdAt'>): Promise<SocialAccount> {
        const id = `soc_${Date.now().toString(36)}`;
        const createdAt = new Date().toISOString();

        await this.context.db.prepare(`
      INSERT OR REPLACE INTO social_accounts 
      (id, user_id, platform, platform_user_id, platform_username, access_token, refresh_token, expires_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            id,
            account.userId,
            account.platform,
            account.platformUserId,
            account.platformUsername,
            account.accessToken,
            account.refreshToken || null,
            account.expiresAt || null,
            createdAt
        ).run();

        return { ...account, id, createdAt };
    }

    /**
     * Store OAuth state in KV
     */
    protected async storeOAuthState(state: string, codeVerifier?: string): Promise<void> {
        const data: OAuthState = {
            platform: this.platform,
            state,
            codeVerifier,
            timestamp: Date.now(),
        };
        await this.context.kv.put(`oauth_state:${state}`, JSON.stringify(data), { expirationTtl: 600 });
    }

    /**
     * Get and delete OAuth state from KV
     */
    protected async getOAuthState(state: string): Promise<OAuthState | null> {
        const data = await this.context.kv.get(`oauth_state:${state}`);
        if (!data) return null;
        await this.context.kv.delete(`oauth_state:${state}`);
        return JSON.parse(data) as OAuthState;
    }
}
