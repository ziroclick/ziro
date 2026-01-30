/**
 * Profile Sync Service
 * Fetches and syncs profile data from connected social platforms
 */

import type { Platform } from '../../schemas/social';
import type { SocialAccount } from './base';

/**
 * Synced profile data structure
 */
export interface ProfileData {
    platform: Platform;
    userId: string;
    username: string;
    displayName: string;
    avatar?: string | undefined;
    bio?: string | undefined;
    url?: string | undefined;
    followers?: number | undefined;
    following?: number | undefined;
    postsCount?: number | undefined;
    verified?: boolean | undefined;
    lastSynced: string;
}

/**
 * Rate limit configuration per platform
 */
const RATE_LIMITS: Record<Platform, { requestsPerMinute: number; cooldownMs: number }> = {
    twitter: { requestsPerMinute: 15, cooldownMs: 60000 },
    instagram: { requestsPerMinute: 10, cooldownMs: 60000 },
    facebook: { requestsPerMinute: 10, cooldownMs: 60000 },
    linkedin: { requestsPerMinute: 60, cooldownMs: 60000 },
    youtube: { requestsPerMinute: 100, cooldownMs: 60000 },
    threads: { requestsPerMinute: 10, cooldownMs: 60000 },
    tiktok: { requestsPerMinute: 100, cooldownMs: 60000 },
    bluesky: { requestsPerMinute: 300, cooldownMs: 60000 }, // Generous limits
    medium: { requestsPerMinute: 100, cooldownMs: 60000 },
    devto: { requestsPerMinute: 10, cooldownMs: 60000 },
    hashnode: { requestsPerMinute: 100, cooldownMs: 60000 },
};

// Track last request times for rate limiting
const lastRequestTime: Map<string, number> = new Map();

/**
 * Check if we can make a request without hitting rate limits
 */
export function canMakeRequest(platform: Platform, userId: string): boolean {
    const key = `${platform}:${userId}`;
    const lastTime = lastRequestTime.get(key);
    if (!lastTime) return true;

    const cooldown = RATE_LIMITS[platform]?.cooldownMs || 60000;
    return Date.now() - lastTime >= cooldown;
}

/**
 * Record that we made a request (for rate limiting)
 */
export function recordRequest(platform: Platform, userId: string): void {
    lastRequestTime.set(`${platform}:${userId}`, Date.now());
}

/**
 * Fetch profile from Bluesky
 * Uses the AT Protocol which has generous rate limits
 */
export async function fetchBlueskyProfile(account: SocialAccount): Promise<ProfileData | null> {
    try {
        const response = await fetch(
            `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${account.platformUserId}`,
            {
                headers: {
                    'Accept': 'application/json',
                }
            }
        );

        if (!response.ok) {
            console.error(`[Bluesky] Profile fetch failed: ${response.status}`);
            return null;
        }

        const data = await response.json() as {
            did: string;
            handle: string;
            displayName?: string;
            avatar?: string;
            description?: string;
            followersCount?: number;
            followsCount?: number;
            postsCount?: number;
        };

        return {
            platform: 'bluesky',
            userId: data.did,
            username: data.handle,
            displayName: data.displayName || data.handle,
            avatar: data.avatar,
            bio: data.description,
            url: `https://bsky.app/profile/${data.handle}`,
            followers: data.followersCount,
            following: data.followsCount,
            postsCount: data.postsCount,
            verified: false, // Bluesky doesn't have verification
            lastSynced: new Date().toISOString(),
        };
    } catch (error) {
        console.error('[Bluesky] Profile sync error:', error);
        return null;
    }
}

/**
 * Fetch profile from Dev.to using their public API
 */
export async function fetchDevtoProfile(account: SocialAccount): Promise<ProfileData | null> {
    try {
        const response = await fetch(
            `https://dev.to/api/users/by_username?url=${account.platformUsername}`,
            {
                headers: {
                    'Accept': 'application/json',
                    'api-key': account.accessToken, // Dev.to API key
                }
            }
        );

        if (!response.ok) {
            console.error(`[Dev.to] Profile fetch failed: ${response.status}`);
            return null;
        }

        const data = await response.json() as {
            id: number;
            username: string;
            name: string;
            profile_image: string;
            summary?: string;
            twitter_username?: string;
            github_username?: string;
        };

        return {
            platform: 'devto',
            userId: String(data.id),
            username: data.username,
            displayName: data.name,
            avatar: data.profile_image,
            bio: data.summary,
            url: `https://dev.to/${data.username}`,
            verified: false,
            lastSynced: new Date().toISOString(),
        };
    } catch (error) {
        console.error('[Dev.to] Profile sync error:', error);
        return null;
    }
}

/**
 * Fetch profile from Medium
 */
export async function fetchMediumProfile(account: SocialAccount): Promise<ProfileData | null> {
    try {
        const response = await fetch(
            'https://api.medium.com/v1/me',
            {
                headers: {
                    'Authorization': `Bearer ${account.accessToken}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        if (!response.ok) {
            console.error(`[Medium] Profile fetch failed: ${response.status}`);
            return null;
        }

        const json = await response.json() as {
            data: {
                id: string;
                username: string;
                name: string;
                imageUrl: string;
                url: string;
            };
        };

        return {
            platform: 'medium',
            userId: json.data.id,
            username: json.data.username,
            displayName: json.data.name,
            avatar: json.data.imageUrl,
            url: json.data.url,
            verified: false,
            lastSynced: new Date().toISOString(),
        };
    } catch (error) {
        console.error('[Medium] Profile sync error:', error);
        return null;
    }
}

/**
 * Fetch profile from Hashnode using GraphQL
 */
export async function fetchHashnodeProfile(account: SocialAccount): Promise<ProfileData | null> {
    try {
        const query = `
            query Me {
                me {
                    id
                    username
                    name
                    profilePicture
                    bio { text }
                    followersCount
                    followingsCount
                }
            }
        `;

        const response = await fetch('https://gql.hashnode.com', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': account.accessToken,
            },
            body: JSON.stringify({ query }),
        });

        if (!response.ok) {
            console.error(`[Hashnode] Profile fetch failed: ${response.status}`);
            return null;
        }

        const json = await response.json() as {
            data?: {
                me?: {
                    id: string;
                    username: string;
                    name: string;
                    profilePicture?: string;
                    bio?: { text: string };
                    followersCount?: number;
                    followingsCount?: number;
                };
            };
        };

        const user = json.data?.me;
        if (!user) return null;

        return {
            platform: 'hashnode',
            userId: user.id,
            username: user.username,
            displayName: user.name,
            avatar: user.profilePicture,
            bio: user.bio?.text,
            url: `https://hashnode.com/@${user.username}`,
            followers: user.followersCount,
            following: user.followingsCount,
            verified: false,
            lastSynced: new Date().toISOString(),
        };
    } catch (error) {
        console.error('[Hashnode] Profile sync error:', error);
        return null;
    }
}

/**
 * Main sync function - fetches profile for any supported platform
 */
export async function syncProfile(
    account: SocialAccount,
    userId: string
): Promise<ProfileData | null> {
    // Check rate limits
    if (!canMakeRequest(account.platform, userId)) {
        console.warn(`[${account.platform}] Rate limited, skipping sync`);
        return null;
    }

    recordRequest(account.platform, userId);

    switch (account.platform) {
        case 'bluesky':
            return fetchBlueskyProfile(account);
        case 'devto':
            return fetchDevtoProfile(account);
        case 'medium':
            return fetchMediumProfile(account);
        case 'hashnode':
            return fetchHashnodeProfile(account);
        default:
            console.warn(`[${account.platform}] Profile sync not implemented`);
            return null;
    }
}

/**
 * Store synced profile data in KV or DB
 */
export async function storeProfileData(
    kv: KVNamespace,
    userId: string,
    profile: ProfileData
): Promise<void> {
    const key = `profile:${userId}:${profile.platform}`;
    await kv.put(key, JSON.stringify(profile), {
        expirationTtl: 86400, // 24 hours
    });
}

/**
 * Get cached profile data
 */
export async function getCachedProfile(
    kv: KVNamespace,
    userId: string,
    platform: Platform
): Promise<ProfileData | null> {
    const key = `profile:${userId}:${platform}`;
    const data = await kv.get(key);
    if (!data) return null;
    return JSON.parse(data) as ProfileData;
}
