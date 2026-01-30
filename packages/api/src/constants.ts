/**
 * ZIRO API - Constants
 * 
 * All constant values and enums in one place.
 * Prevents magic strings throughout the codebase.
 */

/**
 * Content Types
 */
export const POST_TYPES = ['post', 'page', 'event', 'product'] as const;
export type PostType = typeof POST_TYPES[number];

/**
 * Content Status
 */
export const POST_STATUSES = ['draft', 'published', 'pending', 'trash'] as const;
export type PostStatus = typeof POST_STATUSES[number];

/**
 * User Roles (ordered by permission level)
 */
export const USER_ROLES = ['viewer', 'author', 'editor', 'admin'] as const;
export type UserRole = typeof USER_ROLES[number];

/**
 * Role permissions mapping
 */
export const ROLE_PERMISSIONS = {
    viewer: ['read'],
    author: ['read', 'create', 'update:own'],
    editor: ['read', 'create', 'update', 'delete:own'],
    admin: ['read', 'create', 'update', 'delete', 'manage'],
} as const;

/**
 * Comment Status
 */
export const COMMENT_STATUSES = ['pending', 'approved', 'spam', 'trash'] as const;
export type CommentStatus = typeof COMMENT_STATUSES[number];

/**
 * Social Platforms
 */
export const SOCIAL_PLATFORMS = [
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
] as const;
export type SocialPlatform = typeof SOCIAL_PLATFORMS[number];

/**
 * Billing Plans
 */
export const BILLING_PLANS = ['free', 'starter', 'pro', 'enterprise'] as const;
export type BillingPlan = typeof BILLING_PLANS[number];

/**
 * Plan Limits
 */
export const PLAN_LIMITS = {
    free: {
        posts: 10,
        pages: 5,
        media: 100, // MB
        users: 1,
        socialAccounts: 2,
    },
    starter: {
        posts: 100,
        pages: 50,
        media: 1000, // MB
        users: 3,
        socialAccounts: 5,
    },
    pro: {
        posts: 1000,
        pages: 500,
        media: 10000, // MB
        users: 10,
        socialAccounts: 20,
    },
    enterprise: {
        posts: -1, // Unlimited
        pages: -1,
        media: -1,
        users: -1,
        socialAccounts: -1,
    },
} as const;

/**
 * HTTP Status Codes (commonly used)
 */
export const HTTP = {
    OK: 200,
    CREATED: 201,
    NO_CONTENT: 204,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_ERROR: 500,
} as const;

/**
 * Error Codes
 */
export const ERROR_CODES = {
    // Auth
    INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
    TOKEN_EXPIRED: 'TOKEN_EXPIRED',
    TOKEN_INVALID: 'TOKEN_INVALID',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',

    // Validation
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    INVALID_INPUT: 'INVALID_INPUT',

    // Resources
    NOT_FOUND: 'NOT_FOUND',
    ALREADY_EXISTS: 'ALREADY_EXISTS',
    CONFLICT: 'CONFLICT',

    // Rate Limiting
    RATE_LIMITED: 'RATE_LIMITED',

    // Server
    INTERNAL_ERROR: 'INTERNAL_ERROR',
    SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
} as const;

/**
 * Default Values
 */
export const DEFAULTS = {
    LOCALE: 'en',
    TIMEZONE: 'UTC',
    THEME: 'system',
    POST_STATUS: 'draft' as PostStatus,
    USER_ROLE: 'author' as UserRole,
} as const;
