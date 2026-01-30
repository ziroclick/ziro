/**
 * ZIRO API - Social Schemas
 * Zod validation for social publishing endpoints
 */

import { z } from 'zod';

// Supported platforms
export const platformSchema = z.enum([
    'twitter',
    'linkedin',
    'bluesky',
    'instagram',
    'facebook',
    'threads',
    'tiktok',
    'youtube',
    'devto',
    'medium',
    'hashnode',
]);

// Connect platform
export const connectPlatformSchema = z.object({
    platform: platformSchema,
    redirectUri: z.string().url().optional(),
});

// Connect with credentials (app password, API key)
export const connectWithCredentialsSchema = z.object({
    handle: z.string().optional(), // For Bluesky
    appPassword: z.string().optional(), // For Bluesky
    apiKey: z.string().optional(), // For Dev.to, Medium, Hashnode
    accessToken: z.string().optional(), // For Threads, Pinterest
    publicationId: z.string().optional(), // For Hashnode
});

// Publish content
export const publishContentSchema = z.object({
    content: z.string().min(1, 'Content required').max(10000),
    platforms: z.array(platformSchema).min(1, 'At least one platform required'),
    mediaUrls: z.array(z.string().url()).optional().default([]),
    scheduledAt: z.string().datetime().optional(),
    link: z.string().url().optional(),
});

// Schedule post
export const schedulePostSchema = z.object({
    content: z.string().min(1).max(10000),
    platforms: z.array(platformSchema).min(1),
    mediaUrls: z.array(z.string().url()).optional(),
    scheduledAt: z.string().datetime(),
});

// Disconnect account
export const disconnectAccountSchema = z.object({
    accountId: z.string().min(1),
});

// Export types
export type Platform = z.infer<typeof platformSchema>;
export type ConnectPlatformInput = z.infer<typeof connectPlatformSchema>;
export type ConnectWithCredentialsInput = z.infer<typeof connectWithCredentialsSchema>;
export type PublishContentInput = z.infer<typeof publishContentSchema>;
export type SchedulePostInput = z.infer<typeof schedulePostSchema>;
export type DisconnectAccountInput = z.infer<typeof disconnectAccountSchema>;

// Platform character limits
export const PLATFORM_LIMITS: Record<Platform, number> = {
    twitter: 280,
    linkedin: 3000,
    bluesky: 300,
    instagram: 2200,
    facebook: 63206,
    threads: 500,
    tiktok: 2200,
    youtube: 5000,
    devto: 100000,
    medium: 100000,
    hashnode: 100000,
};
