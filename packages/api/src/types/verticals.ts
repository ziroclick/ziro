/**
 * ZIRO - Unified Vertical Publishing System
 * 
 * Core types and interfaces for multi-platform publishing
 */

// =============================================================================
// VERTICAL BASE - Common fields across all content types
// =============================================================================

export interface VerticalLocation {
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    lat?: number;
    lng?: number;
}

export type VerticalType = 'post' | 'product' | 'service' | 'event' | 'property';
export type PriceType = 'one_time' | 'recurring' | 'free' | 'contact' | 'per_night' | 'per_hour';
export type VerticalStatus = 'draft' | 'published' | 'archived';

/**
 * Base interface for all publishable content types
 * Each vertical (Post, Product, Event, etc.) extends this
 */
export interface VerticalBase {
    id: string;
    type: VerticalType;

    // === UNIVERSAL FIELDS (every platform needs these) ===
    title: string;
    description: string;
    shortDescription?: string; // 140 chars for Twitter/previews

    // === MEDIA ===
    featuredImage?: string;
    gallery?: string[];

    // === PRICING (optional for posts) ===
    price?: number;
    salePrice?: number;
    currency?: string;
    priceType?: PriceType;

    // === LOCATION (optional) ===
    location?: VerticalLocation;

    // === CATEGORIZATION ===
    categories?: string[];
    tags?: string[];

    // === STATUS ===
    status: VerticalStatus;
    publishedAt?: string;
    createdAt: string;
    updatedAt: string;

    // === PLATFORM-SPECIFIC OVERRIDES (JSON) ===
    platformData?: Record<string, Record<string, any>>;
}

// =============================================================================
// PLATFORM TYPES
// =============================================================================

export type PlatformType = 'social' | 'marketplace' | 'publishing' | 'booking' | 'classifieds';

export type PlatformId =
    // Social Networks
    | 'twitter' | 'facebook' | 'instagram' | 'linkedin' | 'threads' | 'bluesky' | 'tiktok'
    // Publishing Platforms
    | 'medium' | 'devto' | 'hashnode' | 'youtube'
    // Marketplaces
    | 'mercadolibre' | 'wallapop' | 'ebay' | 'amazon'
    // Real Estate / Booking
    | 'idealista' | 'fotocasa' | 'airbnb' | 'booking'
    // Events
    | 'eventbrite' | 'meetup';

export interface PlatformLimits {
    titleMax?: number;
    descriptionMax?: number;
    shortDescMax?: number;
    imagesMax?: number;
    imageMinWidth?: number;
    imageMinHeight?: number;
    priceMin?: number;
    priceMax?: number;
}

export interface PlatformExtraField {
    name: string;
    label: string;
    type: 'text' | 'number' | 'select' | 'boolean' | 'textarea';
    options?: { value: string; label: string }[];
    required: boolean;
    helpText?: string;
    default?: any;
}

// =============================================================================
// PLATFORM ADAPTER INTERFACE
// =============================================================================

/**
 * Each platform implements this adapter to transform VerticalBase → Platform API payload
 */
export interface PlatformAdapter<TPayload = any> {
    id: PlatformId;
    name: string;
    type: PlatformType;
    icon?: string;
    color?: string;

    // Which verticals this platform can receive
    supportedVerticals: VerticalType[];

    // Fields from VerticalBase that are required
    requiredFields: (keyof VerticalBase)[];

    // Additional platform-specific fields the user must fill
    extraFields: PlatformExtraField[];

    // Platform limits
    limits: PlatformLimits;

    // Transform VerticalBase to platform-specific payload
    transform(data: VerticalBase, extraData?: Record<string, any>): TPayload;

    // Validate before publishing (returns list of errors)
    validate(data: VerticalBase, extraData?: Record<string, any>): string[];

    // Publish to platform (returns external ID and URL)
    publish?(payload: TPayload, tokens: PlatformTokens): Promise<PublishResult>;
}

export interface PlatformTokens {
    accessToken: string;
    refreshToken?: string;
    expiresAt?: string;
    userId?: string;
}

export interface PublishResult {
    success: boolean;
    externalId?: string;
    externalUrl?: string;
    error?: string;
}

// =============================================================================
// PUBLISH QUEUE
// =============================================================================

export type PublishStatus = 'pending' | 'processing' | 'success' | 'failed' | 'cancelled';

export interface PublishJob {
    id: string;
    verticalId: string;
    verticalType: VerticalType;
    platformId: PlatformId;

    // Transformed payload (ready to send)
    payload: Record<string, any>;

    // Status
    status: PublishStatus;
    externalId?: string;
    externalUrl?: string;

    // Error handling
    errorMessage?: string;
    retryCount: number;
    maxRetries: number;

    // Scheduling
    scheduledAt?: string;
    processedAt?: string;
    createdAt: string;
}

// =============================================================================
// PLATFORM CONNECTION
// =============================================================================

export interface PlatformConnection {
    id: string;
    platformId: PlatformId;
    organizationId?: string;
    userId?: string;

    // OAuth tokens (encrypted in DB)
    accessToken: string;
    refreshToken?: string;
    expiresAt?: string;

    // Platform user info
    platformUserId?: string;
    platformUsername?: string;
    platformEmail?: string;

    // Settings
    settings?: Record<string, any>;

    // Status
    status: 'active' | 'expired' | 'revoked';
    connectedAt: string;
    lastUsedAt?: string;
}
