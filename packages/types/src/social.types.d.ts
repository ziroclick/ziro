/**
 * Social Publishing Types
 */
export interface SocialAccount {
    id: string;
    userId: string;
    platform: SocialPlatform;
    accountId: string;
    accountName: string;
    accountHandle?: string;
    accessToken: string;
    refreshToken?: string;
    tokenExpiresAt?: string;
    profileImage?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export type SocialPlatform = 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'tiktok' | 'pinterest' | 'youtube' | 'bluesky' | 'threads';
export interface ScheduledPost {
    id: string;
    userId: string;
    content: string;
    mediaUrls?: string[];
    platforms: SocialPlatform[];
    scheduledAt: string;
    status: 'scheduled' | 'publishing' | 'published' | 'failed';
    publishedResults?: Record<SocialPlatform, {
        success: boolean;
        postId?: string;
        error?: string;
    }>;
    createdAt: string;
    updatedAt: string;
}
export interface SocialPostTemplate {
    platform: SocialPlatform;
    type: 'text' | 'image' | 'video' | 'carousel';
    template: string;
    suggestedImagePrompt?: string;
    hashtags: string[];
    bestTime: string;
}
//# sourceMappingURL=social.types.d.ts.map