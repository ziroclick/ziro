/**
 * ZIRO API - Centralized Configuration
 * 
 * All magic numbers and config values in one place.
 * KISS: One source of truth for configuration.
 */

/**
 * JWT Configuration
 */
export const JWT = {
    /** Access token expiry in seconds (15 minutes) */
    ACCESS_EXPIRY: 900,
    /** Refresh token expiry in seconds (7 days) */
    REFRESH_EXPIRY: 604800,
    /** Minimum password length */
    MIN_PASSWORD_LENGTH: 6,
} as const;

/**
 * Rate Limiting Configuration
 */
export const RATE_LIMIT = {
    /** Default requests per minute */
    DEFAULT: 100,
    /** Auth endpoints (login, register) per minute */
    AUTH: 10,
    /** API key endpoints per minute */
    API: 1000,
    /** Public endpoints per minute */
    PUBLIC: 200,
} as const;

/**
 * Pagination Configuration
 */
export const PAGINATION = {
    /** Default items per page */
    DEFAULT_PER_PAGE: 20,
    /** Maximum items per page */
    MAX_PER_PAGE: 100,
    /** Default page number */
    DEFAULT_PAGE: 1,
} as const;

/**
 * Media Configuration
 */
export const MEDIA = {
    /** Maximum file size in bytes (10MB) */
    MAX_FILE_SIZE: 10 * 1024 * 1024,
    /** Allowed image MIME types */
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    /** Allowed document MIME types */
    ALLOWED_DOC_TYPES: ['application/pdf', 'text/plain', 'text/markdown'],
    /** Thumbnail sizes */
    THUMBNAIL_SIZES: {
        small: 150,
        medium: 300,
        large: 600,
    },
} as const;

/**
 * Social Platform Configuration
 */
export const SOCIAL_PLATFORMS = {
    twitter: {
        name: 'Twitter / X',
        maxChars: 280,
        apiBase: 'https://api.twitter.com/2',
    },
    linkedin: {
        name: 'LinkedIn',
        maxChars: 3000,
        apiBase: 'https://api.linkedin.com/v2',
    },
    bluesky: {
        name: 'Bluesky',
        maxChars: 300,
        apiBase: 'https://bsky.social/xrpc',
    },
    instagram: {
        name: 'Instagram',
        maxChars: 2200,
        apiBase: 'https://graph.instagram.com',
    },
    devto: {
        name: 'Dev.to',
        maxChars: 100000,
        apiBase: 'https://dev.to/api',
    },
    medium: {
        name: 'Medium',
        maxChars: 100000,
        apiBase: 'https://api.medium.com/v1',
    },
    hashnode: {
        name: 'Hashnode',
        maxChars: 100000,
        apiBase: 'https://gql.hashnode.com',
    },
} as const;

/**
 * Cache TTL Configuration (in seconds)
 */
export const CACHE_TTL = {
    /** Short-lived cache (1 minute) */
    SHORT: 60,
    /** Medium cache (5 minutes) */
    MEDIUM: 300,
    /** Long cache (1 hour) */
    LONG: 3600,
    /** Extended cache (24 hours) */
    EXTENDED: 86400,
} as const;

/**
 * Feature Flags
 */
export const FEATURES = {
    /** Enable AI-powered features */
    AI_ENABLED: true,
    /** Enable social publishing */
    SOCIAL_ENABLED: true,
    /** Enable analytics */
    ANALYTICS_ENABLED: true,
    /** Enable newsletter */
    NEWSLETTER_ENABLED: true,
    /** Enable e-commerce */
    ECOMMERCE_ENABLED: true,
} as const;
