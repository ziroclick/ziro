/**
 * Social Platform Configuration
 * OAuth configs and platform specifications
 */

import type { Env } from '@ziro/types';

// OAuth Configuration Interface
export interface OAuthConfig {
    clientId: string;
    clientSecret: string;
    scopes: string[];
    authUrl: string;
    tokenUrl: string;
    apiBase: string;
}

// Get OAuth config from environment
export const getOAuthConfig = (env: Env): Record<string, OAuthConfig> => ({
    twitter: {
        clientId: (env as unknown as Record<string, string>).TWITTER_CLIENT_ID || '',
        clientSecret: (env as unknown as Record<string, string>).TWITTER_CLIENT_SECRET || '',
        scopes: ['tweet.read', 'tweet.write', 'users.read', 'offline.access'],
        authUrl: 'https://twitter.com/i/oauth2/authorize',
        tokenUrl: 'https://api.twitter.com/2/oauth2/token',
        apiBase: 'https://api.twitter.com/2',
    },
    linkedin: {
        clientId: (env as unknown as Record<string, string>).LINKEDIN_CLIENT_ID || '',
        clientSecret: (env as unknown as Record<string, string>).LINKEDIN_CLIENT_SECRET || '',
        scopes: ['openid', 'profile', 'w_member_social'],
        authUrl: 'https://www.linkedin.com/oauth/v2/authorization',
        tokenUrl: 'https://www.linkedin.com/oauth/v2/accessToken',
        apiBase: 'https://api.linkedin.com/v2',
    },
    bluesky: {
        clientId: '',
        clientSecret: '',
        scopes: [],
        authUrl: '',
        tokenUrl: '',
        apiBase: 'https://bsky.social/xrpc',
    },
});

// Platform specifications
export const PLATFORMS = {
    twitter: { name: 'Twitter / X', apiBase: 'https://api.twitter.com/2', maxChars: 280 },
    instagram: { name: 'Instagram', apiBase: 'https://graph.instagram.com', maxChars: 2200 },
    facebook: { name: 'Facebook', apiBase: 'https://graph.facebook.com/v18.0', maxChars: 63206 },
    linkedin: { name: 'LinkedIn', apiBase: 'https://api.linkedin.com/v2', maxChars: 3000 },
    youtube: { name: 'YouTube', apiBase: 'https://www.googleapis.com/youtube/v3', maxChars: 5000 },
    threads: { name: 'Threads', apiBase: 'https://graph.threads.net', maxChars: 500 },
    tiktok: { name: 'TikTok', apiBase: 'https://open.tiktokapis.com/v2', maxChars: 2200 },
    bluesky: { name: 'Bluesky', apiBase: 'https://bsky.social/xrpc', maxChars: 300 },
    medium: { name: 'Medium', apiBase: 'https://api.medium.com/v1', maxChars: 100000 },
    devto: { name: 'Dev.to', apiBase: 'https://dev.to/api', maxChars: 100000 },
    hashnode: { name: 'Hashnode', apiBase: 'https://gql.hashnode.com', maxChars: 100000 },
} as const;

export type Platform = keyof typeof PLATFORMS;

// Platform setup URLs
export const SETUP_URLS: Record<Platform, string> = {
    twitter: 'https://developer.twitter.com/en/portal/projects-and-apps',
    linkedin: 'https://www.linkedin.com/developers/apps',
    instagram: 'https://developers.facebook.com/apps',
    facebook: 'https://developers.facebook.com/apps',
    youtube: 'https://console.cloud.google.com/apis/credentials',
    threads: 'https://developers.facebook.com/apps',
    tiktok: 'https://developers.tiktok.com/',
    bluesky: 'https://bsky.app/settings/app-passwords',
    medium: 'https://medium.com/me/settings/security',
    devto: 'https://dev.to/settings/extensions',
    hashnode: 'https://hashnode.com/settings/developer',
};

// Types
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

export interface PublishRequest {
    platform: Platform;
    content: string;
    image?: string;
    link?: string;
    scheduledTime?: string;
}

export interface ScheduledPost {
    id: string;
    userId: string;
    platform: Platform;
    content: string;
    image?: string;
    link?: string;
    scheduledTime: string;
    status: 'pending' | 'published' | 'failed';
    postUrl?: string;
    error?: string;
    createdAt: string;
}

// Helper: Generate PKCE code verifier
export function generateCodeVerifier(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return base64URLEncode(array);
}

// Helper: Generate PKCE code challenge
export async function generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return base64URLEncode(new Uint8Array(digest));
}

// Helper: Base64 URL encode
export function base64URLEncode(buffer: Uint8Array): string {
    const base64 = btoa(String.fromCharCode(...buffer));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

// Helper: Ensure social_accounts table exists
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function ensureTable(db: { prepare: (sql: string) => { run: () => Promise<any> } }): Promise<void> {
    await db.prepare(`
    CREATE TABLE IF NOT EXISTS social_accounts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      platform TEXT NOT NULL,
      platform_user_id TEXT,
      platform_username TEXT NOT NULL,
      access_token TEXT NOT NULL,
      refresh_token TEXT,
      expires_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, platform)
    )
  `).run();
}

// Helper: Generate account ID
export function generateAccountId(): string {
    return `soc_${Date.now().toString(36)}`;
}
