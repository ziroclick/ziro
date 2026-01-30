/**
 * Social Platform Configuration
 * Single source of truth for platform specs
 */

import {
    Twitter,
    Linkedin,
    Instagram,
    Facebook,
    Globe,
    MessageCircle,
    Video
} from 'lucide-svelte';
import type { ComponentType, SvelteComponent } from 'svelte';

export type Platform =
    | 'twitter'
    | 'linkedin'
    | 'bluesky'
    | 'threads'
    | 'instagram'
    | 'facebook'
    | 'tiktok';

export interface PlatformSpec {
    id: Platform;
    name: string;
    icon: ComponentType<SvelteComponent>;
    color: string;
    maxChars: number;
    editable: 'full' | 'partial' | 'none';
    editNote: string;
    tier: 'direct' | 'kit';
}

export const PLATFORM_SPECS: Record<Platform, PlatformSpec> = {
    twitter: {
        id: 'twitter',
        name: 'X',
        icon: Twitter,
        color: '#000000',
        maxChars: 280,
        editable: 'partial',
        editNote: 'Solo con Premium, 30 min',
        tier: 'direct',
    },
    linkedin: {
        id: 'linkedin',
        name: 'LinkedIn',
        icon: Linkedin,
        color: '#0A66C2',
        maxChars: 3000,
        editable: 'full',
        editNote: 'Editable sin límites',
        tier: 'direct',
    },
    bluesky: {
        id: 'bluesky',
        name: 'Bluesky',
        icon: Globe,
        color: '#0085FF',
        maxChars: 300,
        editable: 'none',
        editNote: 'No editable - solo borrar',
        tier: 'direct',
    },
    threads: {
        id: 'threads',
        name: 'Threads',
        icon: MessageCircle,
        color: '#000000',
        maxChars: 500,
        editable: 'none',
        editNote: 'No editable',
        tier: 'direct',
    },
    instagram: {
        id: 'instagram',
        name: 'Instagram',
        icon: Instagram,
        color: '#E4405F',
        maxChars: 2200,
        editable: 'partial',
        editNote: 'Solo caption editable',
        tier: 'kit',
    },
    facebook: {
        id: 'facebook',
        name: 'Facebook',
        icon: Facebook,
        color: '#1877F2',
        maxChars: 63206,
        editable: 'full',
        editNote: 'Editable sin límites',
        tier: 'kit',
    },
    tiktok: {
        id: 'tiktok',
        name: 'TikTok',
        icon: Video,
        color: '#000000',
        maxChars: 2200,
        editable: 'none',
        editNote: 'No editable',
        tier: 'kit',
    },
};

export const ALL_PLATFORMS = Object.values(PLATFORM_SPECS);

/**
 * Get smart truncated content for a platform
 */
export function getSmartContent(
    content: string,
    platform: Platform,
    contentType: 'article' | 'announcement',
    websiteUrl: string
): string {
    const spec = PLATFORM_SPECS[platform];
    const maxLen = spec.maxChars;
    const linkText = `\n\n📖 Lee más: ${websiteUrl}`;
    const linkLen = linkText.length;

    if (contentType === 'announcement' || content.length <= maxLen) {
        return content.substring(0, maxLen);
    }

    // For articles, truncate and add link
    const truncateAt = maxLen - linkLen - 3;
    const truncated = content.substring(0, truncateAt).trim();
    const lastPeriod = truncated.lastIndexOf('.');
    const lastSpace = truncated.lastIndexOf(' ');
    const cutAt = lastPeriod > truncateAt * 0.7 ? lastPeriod + 1 : lastSpace;

    return truncated.substring(0, cutAt) + '...' + linkText;
}

/**
 * Check if content exceeds platform limit
 */
export function isOverLimit(content: string, platform: Platform): boolean {
    return content.length > PLATFORM_SPECS[platform].maxChars;
}
