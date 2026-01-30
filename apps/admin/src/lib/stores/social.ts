/**
 * Social Publishing Store
 * Central state management for social media publishing
 */

import { writable, derived, get } from 'svelte/store';
import { api } from '$lib/api/client';
import { toastStore } from './toast';

// ============================================================
// Platform Specifications (Single Source of Truth)
// ============================================================

export const PLATFORM_SPECS = {
    twitter: {
        id: 'twitter',
        name: 'X (Twitter)',
        color: '#000000',
        text: { maxChars: 280, truncateAt: 275 },
        media: {
            images: { maxCount: 4, maxSizeMB: 5, formats: ['jpg', 'png', 'gif', 'webp'], dimensions: { width: 1200, height: 675 } },
            videos: { maxSizeMB: 512, maxDurationSec: 140, dimensions: { width: 1920, height: 1080 }, ratio: '16:9' }
        },
        tier: 'direct',
        webUrl: 'https://twitter.com/compose/tweet'
    },
    linkedin: {
        id: 'linkedin',
        name: 'LinkedIn',
        color: '#0A66C2',
        text: { maxChars: 3000, truncateAt: 2995 },
        media: {
            images: { maxCount: 9, maxSizeMB: 8, formats: ['jpg', 'png', 'gif'], dimensions: { width: 1200, height: 627 } },
            videos: { maxSizeMB: 5000, maxDurationSec: 600, dimensions: { width: 1920, height: 1080 }, ratio: '16:9' }
        },
        tier: 'direct',
        webUrl: 'https://www.linkedin.com/feed/'
    },
    instagram: {
        id: 'instagram',
        name: 'Instagram',
        color: '#E4405F',
        text: { maxChars: 2200, truncateAt: 2195, maxHashtags: 30 },
        media: {
            images: {
                maxCount: 10, maxSizeMB: 8, formats: ['jpg', 'png'],
                dimensions: { feed: { width: 1080, height: 1080 }, story: { width: 1080, height: 1920 } }
            },
            videos: {
                maxSizeMB: 650,
                reels: { maxDurationSec: 90, dimensions: { width: 1080, height: 1920 }, ratio: '9:16' },
                feed: { maxDurationSec: 60, dimensions: { width: 1080, height: 1080 }, ratio: '1:1' }
            }
        },
        tier: 'kit',
        requiresImage: true,
        deepLink: 'instagram://camera',
        webUrl: 'https://instagram.com'
    },
    facebook: {
        id: 'facebook',
        name: 'Facebook',
        color: '#1877F2',
        text: { maxChars: 63206, truncateAt: 500 },
        media: {
            images: { maxCount: 10, maxSizeMB: 8, formats: ['jpg', 'png', 'gif'], dimensions: { width: 1200, height: 630 } },
            videos: { maxSizeMB: 4000, maxDurationSec: 240, dimensions: { width: 1920, height: 1080 }, ratio: '16:9' }
        },
        tier: 'kit',
        deepLink: 'fb://publish',
        webUrl: 'https://facebook.com'
    },
    tiktok: {
        id: 'tiktok',
        name: 'TikTok',
        color: '#000000',
        text: { maxChars: 2200, truncateAt: 2195 },
        media: {
            videos: { maxSizeMB: 287, maxDurationSec: 180, dimensions: { width: 1080, height: 1920 }, ratio: '9:16' }
        },
        tier: 'kit',
        requiresVideo: true,
        deepLink: 'tiktok://upload',
        webUrl: 'https://tiktok.com/upload'
    },
    youtube: {
        id: 'youtube',
        name: 'YouTube',
        color: '#FF0000',
        text: { title: { maxChars: 100 }, description: { maxChars: 5000 } },
        media: {
            videos: {
                maxSizeMB: 128000, maxDurationSec: 43200,
                standard: { dimensions: { width: 1920, height: 1080 }, ratio: '16:9' },
                shorts: { dimensions: { width: 1080, height: 1920 }, ratio: '9:16', maxDurationSec: 60 }
            }
        },
        tier: 'kit',
        webUrl: 'https://studio.youtube.com'
    },
    bluesky: {
        id: 'bluesky',
        name: 'Bluesky',
        color: '#0085FF',
        text: { maxChars: 300, truncateAt: 295 },
        media: {
            images: { maxCount: 4, maxSizeMB: 1, formats: ['jpg', 'png', 'gif', 'webp'], dimensions: { width: 1000, height: 1000 } }
        },
        tier: 'direct',
        webUrl: 'https://bsky.app'
    },
    threads: {
        id: 'threads',
        name: 'Threads',
        color: '#000000',
        text: { maxChars: 500, truncateAt: 495 },
        media: {
            images: { maxCount: 10, maxSizeMB: 8, formats: ['jpg', 'png'], dimensions: { width: 1080, height: 1080 } },
            videos: { maxSizeMB: 500, maxDurationSec: 300, dimensions: { width: 1080, height: 1920 }, ratio: '9:16' }
        },
        tier: 'direct',
        webUrl: 'https://threads.net'
    },
    pinterest: {
        id: 'pinterest',
        name: 'Pinterest',
        color: '#E60023',
        text: { maxChars: 500, truncateAt: 495 },
        media: {
            images: { maxCount: 1, maxSizeMB: 20, formats: ['jpg', 'png'], dimensions: { width: 1000, height: 1500 }, ratio: '2:3' }
        },
        tier: 'kit',
        deepLink: 'pinterest://pin/create',
        webUrl: 'https://pinterest.com/pin-builder/'
    }
} as const;

export type Platform = keyof typeof PLATFORM_SPECS;

// ============================================================
// Types
// ============================================================

export interface ConnectedAccount {
    id: string;
    platform: Platform;
    username: string;
    displayName?: string;
    avatar?: string;
    connected: boolean;
    expiresAt?: string;
}

export interface MediaItem {
    id: string;
    file: File | null;
    url: string;
    type: 'image' | 'video';
    originalDimensions: { width: number; height: number };
    adaptedVersions: Record<Platform, { url: string; dimensions: { width: number; height: number } }>;
}

export interface PlatformPost {
    platform: Platform;
    enabled: boolean;
    content: string;
    customContent: string;
    useCustom: boolean;
    hashtags: string[];
    scheduledAt?: string;
    charCount: number;
    warnings: string[];
    tips: string[];
}

export interface PublishResult {
    platform: Platform;
    status: 'pending' | 'publishing' | 'published' | 'scheduled' | 'failed';
    url?: string;
    error?: string;
}

export interface SocialState {
    // Content
    mainContent: string;
    media: MediaItem[];
    link: string;

    // Accounts
    accounts: ConnectedAccount[];
    accountsLoading: boolean;

    // Platform posts
    platformPosts: Record<Platform, PlatformPost>;

    // Publishing
    isPublishing: boolean;
    publishResults: PublishResult[];

    // UI State
    previewPlatform: Platform;
    showScheduler: boolean;
    globalScheduleTime: string;
    isGeneratingAI: boolean;
}

// ============================================================
// Initial State
// ============================================================

const createInitialPlatformPosts = (): Record<Platform, PlatformPost> => {
    const posts: Record<string, PlatformPost> = {};
    for (const [id, spec] of Object.entries(PLATFORM_SPECS)) {
        posts[id] = {
            platform: id as Platform,
            enabled: false,
            content: '',
            customContent: '',
            useCustom: false,
            hashtags: [],
            charCount: 0,
            warnings: [],
            tips: []
        };
    }
    return posts as Record<Platform, PlatformPost>;
};

const initialState: SocialState = {
    mainContent: '',
    media: [],
    link: '',
    accounts: [],
    accountsLoading: false,
    platformPosts: createInitialPlatformPosts(),
    isPublishing: false,
    publishResults: [],
    previewPlatform: 'twitter',
    showScheduler: false,
    globalScheduleTime: '',
    isGeneratingAI: false
};

// ============================================================
// Store
// ============================================================

function createSocialStore() {
    const { subscribe, set, update } = writable<SocialState>(initialState);

    return {
        subscribe,

        // Content Management
        setContent: (content: string) => {
            update(state => {
                const newState = { ...state, mainContent: content };
                // Update char counts and warnings for all platforms
                for (const id of Object.keys(state.platformPosts) as Platform[]) {
                    newState.platformPosts[id] = {
                        ...state.platformPosts[id],
                        content: content,
                        charCount: content.length,
                        warnings: getWarnings(id, content, state.media),
                        tips: getTips(id, content)
                    };
                }
                return newState;
            });
        },

        setLink: (link: string) => update(state => ({ ...state, link })),

        // Media Management
        addMedia: async (file: File) => {
            const id = `media_${Date.now()}`;
            const url = URL.createObjectURL(file);
            const type = file.type.startsWith('video') ? 'video' : 'image';

            // Get dimensions
            const dimensions = await getMediaDimensions(file, type);

            // Create adapted versions for each platform
            const adaptedVersions = await createAdaptedVersions(file, type, dimensions);

            const mediaItem: MediaItem = {
                id,
                file,
                url,
                type,
                originalDimensions: dimensions,
                adaptedVersions
            };

            update(state => {
                const newMedia = [...state.media, mediaItem];
                // Update warnings for all platforms
                const newPlatformPosts = { ...state.platformPosts };
                for (const platformId of Object.keys(newPlatformPosts) as Platform[]) {
                    newPlatformPosts[platformId] = {
                        ...newPlatformPosts[platformId],
                        warnings: getWarnings(platformId, state.mainContent, newMedia)
                    };
                }
                return { ...state, media: newMedia, platformPosts: newPlatformPosts };
            });
        },

        removeMedia: (id: string) => {
            update(state => ({
                ...state,
                media: state.media.filter(m => m.id !== id)
            }));
        },

        // Platform Management
        togglePlatform: (platform: Platform) => {
            update(state => {
                const post = state.platformPosts[platform];
                const account = state.accounts.find(a => a.platform === platform && a.connected);

                if (!account && !post.enabled) {
                    // Will trigger connect flow in UI
                    return state;
                }

                return {
                    ...state,
                    platformPosts: {
                        ...state.platformPosts,
                        [platform]: { ...post, enabled: !post.enabled }
                    }
                };
            });
        },

        setCustomContent: (platform: Platform, content: string) => {
            update(state => ({
                ...state,
                platformPosts: {
                    ...state.platformPosts,
                    [platform]: {
                        ...state.platformPosts[platform],
                        customContent: content,
                        useCustom: true,
                        charCount: content.length
                    }
                }
            }));
        },

        setHashtags: (platform: Platform, hashtags: string[]) => {
            update(state => ({
                ...state,
                platformPosts: {
                    ...state.platformPosts,
                    [platform]: {
                        ...state.platformPosts[platform],
                        hashtags
                    }
                }
            }));
        },

        toggleCustomContent: (platform: Platform, useCustom: boolean) => {
            update(state => ({
                ...state,
                platformPosts: {
                    ...state.platformPosts,
                    [platform]: { ...state.platformPosts[platform], useCustom }
                }
            }));
        },

        addHashtag: (platform: Platform, tag: string) => {
            const cleanTag = tag.replace(/^#/, '').trim();
            if (!cleanTag) return;

            update(state => {
                const post = state.platformPosts[platform];
                if (post.hashtags.includes(cleanTag)) return state;

                return {
                    ...state,
                    platformPosts: {
                        ...state.platformPosts,
                        [platform]: { ...post, hashtags: [...post.hashtags, cleanTag] }
                    }
                };
            });
        },

        removeHashtag: (platform: Platform, tag: string) => {
            update(state => ({
                ...state,
                platformPosts: {
                    ...state.platformPosts,
                    [platform]: {
                        ...state.platformPosts[platform],
                        hashtags: state.platformPosts[platform].hashtags.filter(h => h !== tag)
                    }
                }
            }));
        },

        // Account Management
        fetchAccounts: async () => {
            update(state => ({ ...state, accountsLoading: true }));

            try {
                const response = await api.get<{ success: boolean; accounts: ConnectedAccount[] }>('/social/accounts');
                if (response.success) {
                    update(state => {
                        const newPlatformPosts = { ...state.platformPosts };
                        // Auto-enable connected platforms
                        for (const account of response.accounts) {
                            if (account.connected && newPlatformPosts[account.platform]) {
                                newPlatformPosts[account.platform].enabled = true;
                            }
                        }
                        return { ...state, accounts: response.accounts, accountsLoading: false, platformPosts: newPlatformPosts };
                    });

                    // Fetch profile avatars after loading accounts
                    await socialStore.fetchProfiles();
                }
            } catch {
                update(state => ({ ...state, accountsLoading: false }));
            }
        },

        fetchProfiles: async () => {
            try {
                const response = await api.get<{
                    success: boolean;
                    data?: {
                        profiles: Array<{
                            platform: Platform;
                            avatar?: string;
                            displayName?: string;
                            username?: string;
                        }>;
                        connectedPlatforms: Platform[];
                    }
                }>('/social/profiles');

                if (response.success && response.data?.profiles) {
                    update(state => {
                        const updatedAccounts = state.accounts.map(account => {
                            const profile = response.data!.profiles.find(p => p.platform === account.platform);
                            if (profile) {
                                return {
                                    ...account,
                                    avatar: profile.avatar || account.avatar,
                                    displayName: profile.displayName || account.displayName,
                                };
                            }
                            return account;
                        });
                        return { ...state, accounts: updatedAccounts };
                    });
                }
            } catch (err) {
                console.warn('Failed to fetch profiles for avatars:', err);
                // Silent fail - avatars are optional
            }
        },

        connectAccount: async (platform: Platform) => {
            try {
                const response = await api.post<{ success: boolean; authUrl?: string; error?: string }>('/social/connect', { platform });
                if (response.success && response.authUrl) {
                    window.location.href = response.authUrl;
                    return true;
                }
                if (response.error) {
                    toastStore.error(response.error);
                }
                return false;
            } catch {
                toastStore.error('Failed to connect account');
                return false;
            }
        },

        disconnectAccount: async (platform: Platform) => {
            try {
                await api.post('/social/disconnect', { platform });
                update(state => ({
                    ...state,
                    accounts: state.accounts.map(a =>
                        a.platform === platform ? { ...a, connected: false } : a
                    ),
                    platformPosts: {
                        ...state.platformPosts,
                        [platform]: { ...state.platformPosts[platform], enabled: false }
                    }
                }));
                toastStore.success(`${PLATFORM_SPECS[platform].name} disconnected`);
            } catch {
                toastStore.error('Failed to disconnect account');
            }
        },

        // AI Content Generation
        generateAIContent: async (platform: Platform) => {
            const state = get({ subscribe });
            if (!state.mainContent) return;

            update(s => ({ ...s, isGeneratingAI: true }));

            try {
                const spec = PLATFORM_SPECS[platform];
                const maxChars = 'maxChars' in spec.text ? spec.text.maxChars : 280;
                const response = await api.post<{ success: boolean; adaptedContent: string }>('/ai/adapt-content', {
                    content: state.mainContent,
                    platform,
                    maxChars
                });

                if (response.success) {
                    update(s => ({
                        ...s,
                        isGeneratingAI: false,
                        platformPosts: {
                            ...s.platformPosts,
                            [platform]: {
                                ...s.platformPosts[platform],
                                customContent: response.adaptedContent,
                                useCustom: true,
                                charCount: response.adaptedContent.length
                            }
                        }
                    }));
                }
            } catch {
                // Fallback to local adaptation
                const adapted = adaptContentLocally(state.mainContent, platform);
                update(s => ({
                    ...s,
                    isGeneratingAI: false,
                    platformPosts: {
                        ...s.platformPosts,
                        [platform]: {
                            ...s.platformPosts[platform],
                            customContent: adapted,
                            useCustom: true,
                            charCount: adapted.length
                        }
                    }
                }));
            }
        },

        generateAllAIContent: async () => {
            const state = get({ subscribe });
            const enabledPlatforms = Object.entries(state.platformPosts)
                .filter(([_, post]) => post.enabled)
                .map(([id]) => id as Platform);

            for (const platform of enabledPlatforms) {
                await socialStore.generateAIContent(platform);
            }
        },

        // Publishing
        publish: async (targetPlatforms?: Platform[]) => {
            const state = get({ subscribe });
            const enabledPlatforms = targetPlatforms || Object.entries(state.platformPosts)
                .filter(([_, post]) => post.enabled)
                .map(([id]) => id as Platform);

            if (enabledPlatforms.length === 0) {
                toastStore.warning('Select at least one platform');
                return;
            }

            update(s => ({ ...s, isPublishing: true, publishResults: [] }));

            for (const platform of enabledPlatforms) {
                const post = state.platformPosts[platform];
                const content = post.useCustom ? post.customContent : state.mainContent;

                // Add hashtags
                const hashtags = post.hashtags.map(h => `#${h}`).join(' ');
                const fullContent = hashtags ? `${content}\n\n${hashtags}` : content;

                update(s => ({
                    ...s,
                    publishResults: [...s.publishResults, { platform, status: 'publishing' }]
                }));

                try {
                    const response = await api.post<{ success: boolean; postUrl?: string; error?: string }>('/social/publish', {
                        platform,
                        content: fullContent,
                        media: state.media.map(m => m.adaptedVersions[platform]?.url || m.url),
                        link: state.link,
                        scheduledTime: state.showScheduler ? state.globalScheduleTime : undefined
                    });

                    update(s => ({
                        ...s,
                        publishResults: s.publishResults.map(r =>
                            r.platform === platform
                                ? { ...r, status: response.success ? 'published' : 'failed', url: response.postUrl, error: response.error }
                                : r
                        )
                    }));
                } catch (err) {
                    update(s => ({
                        ...s,
                        publishResults: s.publishResults.map(r =>
                            r.platform === platform
                                ? { ...r, status: 'failed', error: 'Network error' }
                                : r
                        )
                    }));
                }

                // Small delay between posts
                await new Promise(r => setTimeout(r, 500));
            }

            update(s => ({ ...s, isPublishing: false }));

            const results = get({ subscribe }).publishResults;
            const successCount = results.filter(r => r.status === 'published').length;
            if (successCount > 0) {
                toastStore.success(`Published to ${successCount} platform${successCount > 1 ? 's' : ''}`);
            }
        },

        // Scheduling
        setScheduleTime: (time: string) => update(state => ({ ...state, globalScheduleTime: time })),
        toggleScheduler: (show: boolean) => update(state => ({ ...state, showScheduler: show })),

        // Preview
        setPreviewPlatform: (platform: Platform) => update(state => ({ ...state, previewPlatform: platform })),

        // Reset
        reset: () => set(initialState)
    };
}

// ============================================================
// Helper Functions
// ============================================================

function getWarnings(platform: Platform, content: string, media: MediaItem[]): string[] {
    const warnings: string[] = [];
    const spec = PLATFORM_SPECS[platform];

    // Character limit - handle youtube's nested text structure
    const maxChars = 'maxChars' in spec.text ? spec.text.maxChars : ('description' in spec.text ? spec.text.description.maxChars : 280);
    if (content.length > maxChars) {
        warnings.push(`Text exceeds ${platform} limit (${content.length}/${maxChars})`);
    }

    // Media requirements
    if ((spec as any).requiresImage && media.length === 0) {
        warnings.push(`${spec.name} requires an image`);
    }
    if ((spec as any).requiresVideo && !media.some(m => m.type === 'video')) {
        warnings.push(`${spec.name} requires a video`);
    }

    // Video duration (would need actual check)
    const videoMedia = media.filter(m => m.type === 'video');
    if (videoMedia.length > 0 && platform === 'tiktok') {
        warnings.push('Make sure video is under 3 minutes for TikTok');
    }

    return warnings;
}

function getTips(platform: Platform, content: string): string[] {
    const tips: string[] = [];

    if (content.length > 0 && !content.includes('#')) {
        tips.push('Add hashtags for better reach');
    }

    if (platform === 'linkedin' && content.length < 100) {
        tips.push('Longer posts perform better on LinkedIn');
    }

    if (platform === 'instagram' && content.length > 0) {
        tips.push('First line is most important - use a hook!');
    }

    return tips;
}

async function getMediaDimensions(file: File, type: 'image' | 'video'): Promise<{ width: number; height: number }> {
    return new Promise((resolve) => {
        if (type === 'image') {
            const img = new Image();
            img.onload = () => resolve({ width: img.width, height: img.height });
            img.src = URL.createObjectURL(file);
        } else {
            const video = document.createElement('video');
            video.onloadedmetadata = () => resolve({ width: video.videoWidth, height: video.videoHeight });
            video.src = URL.createObjectURL(file);
        }
    });
}

async function createAdaptedVersions(
    file: File,
    type: 'image' | 'video',
    originalDimensions: { width: number; height: number }
): Promise<Record<Platform, { url: string; dimensions: { width: number; height: number } }>> {
    // For now, return original for all platforms
    // TODO: Implement actual resizing with canvas/ffmpeg
    const url = URL.createObjectURL(file);
    const versions: Record<string, { url: string; dimensions: { width: number; height: number } }> = {};

    for (const [id, spec] of Object.entries(PLATFORM_SPECS)) {
        // Get target dimensions based on media type
        let targetDimensions = originalDimensions;
        const mediaSpec = spec.media as Record<string, unknown>;

        if (type === 'image' && mediaSpec.images) {
            const imgSpec = mediaSpec.images as Record<string, unknown>;
            if (imgSpec.dimensions) {
                const dims = imgSpec.dimensions as Record<string, unknown>;
                targetDimensions = typeof dims.width === 'number'
                    ? dims as { width: number; height: number }
                    : ((dims.feed || dims) as { width: number; height: number });
            }
        } else if (type === 'video' && mediaSpec.videos) {
            const vidSpec = mediaSpec.videos as Record<string, unknown>;
            if (vidSpec.dimensions) {
                targetDimensions = vidSpec.dimensions as { width: number; height: number };
            } else if ((vidSpec.reels as Record<string, unknown>)?.dimensions) {
                targetDimensions = (vidSpec.reels as Record<string, unknown>).dimensions as { width: number; height: number };
            }
        }

        versions[id] = { url, dimensions: targetDimensions };
    }

    return versions as Record<Platform, { url: string; dimensions: { width: number; height: number } }>;
}

function adaptContentLocally(content: string, platform: Platform): string {
    const spec = PLATFORM_SPECS[platform];
    const maxChars = 'maxChars' in spec.text ? spec.text.maxChars : 280;
    let adapted = content;

    // Platform-specific adaptations
    switch (platform) {
        case 'twitter':
            if (adapted.length > 250) adapted = adapted.slice(0, 247) + '...';
            break;
        case 'linkedin':
            adapted += '\n\n💡 What do you think?';
            break;
        case 'instagram':
            adapted = '✨ ' + adapted.replace(/\. /g, '.\n\n');
            break;
        case 'tiktok':
            adapted = '🔥 ' + adapted + '\n\n#fyp #viral';
            break;
        case 'youtube':
            adapted += '\n\n👉 Like & Subscribe!';
            break;
        case 'pinterest':
            adapted = '📌 ' + adapted + '\n\nSave for later!';
            break;
    }

    return adapted.slice(0, maxChars);
}

// ============================================================
// Derived Stores
// ============================================================

export const socialStore = createSocialStore();

export const enabledPlatforms = derived(socialStore, $store =>
    Object.entries($store.platformPosts)
        .filter(([_, post]) => post.enabled)
        .map(([id]) => id as Platform)
);

export const connectedPlatforms = derived(socialStore, $store =>
    $store.accounts.filter(a => a.connected).map(a => a.platform)
);

export const canPublish = derived(socialStore, $store =>
    $store.mainContent.trim().length > 0 &&
    Object.values($store.platformPosts).some(p => p.enabled) &&
    !$store.isPublishing
);

export const totalWarnings = derived(socialStore, $store =>
    Object.values($store.platformPosts)
        .filter(p => p.enabled)
        .reduce((sum, p) => sum + p.warnings.length, 0)
);

export const platformAvatars = derived(socialStore, $store => {
    const avatars: Record<Platform, string | undefined> = {} as Record<Platform, string | undefined>;
    for (const account of $store.accounts) {
        avatars[account.platform] = account.avatar;
    }
    return avatars;
});

export const platformDisplayNames = derived(socialStore, $store => {
    const names: Record<Platform, string | undefined> = {} as Record<Platform, string | undefined>;
    for (const account of $store.accounts) {
        names[account.platform] = account.displayName || account.username;
    }
    return names;
});
