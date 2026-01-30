/**
 * ZIRO - Universal Listing Types
 * 
 * TypeScript interfaces matching the universal listings schema
 */

// =============================================================================
// LISTING TYPES (vertical discriminator)
// =============================================================================

export type ListingType = 'product' | 'property' | 'event' | 'service' | 'post';
export type ListingStatus = 'draft' | 'published' | 'archived' | 'pending';
export type PriceType = 'one_time' | 'recurring' | 'per_night' | 'per_hour' | 'free' | 'contact';
export type LocationType = 'physical' | 'virtual' | 'hybrid';

// =============================================================================
// VERTICAL-SPECIFIC DATA INTERFACES
// =============================================================================

/**
 * Product-specific data (stored in product_data JSON column)
 */
export interface ProductData {
    condition?: 'new' | 'used' | 'refurbished' | 'not_specified';
    brand?: string;
    model?: string;
    sku?: string;
    barcode?: string;
    weight?: number;
    weight_unit?: 'kg' | 'g' | 'lb' | 'oz';
    length?: number;
    width?: number;
    height?: number;
    dimension_unit?: 'cm' | 'm' | 'in';
    warranty?: string;
    warranty_months?: number;
    // Shipping
    shipping_weight?: number;
    shipping_free?: boolean;
    shipping_cost?: number;
    local_pickup?: boolean;
    // Marketplace specific (can override)
    listing_type?: string;  // gold, silver, etc for MeLi
}

/**
 * Property-specific data (stored in property_data JSON column)
 */
export interface PropertyData {
    property_type?: 'apartment' | 'house' | 'studio' | 'room' | 'land' | 'commercial' | 'garage';
    operation?: 'sale' | 'rent' | 'rent_to_buy';
    bedrooms?: number;
    bathrooms?: number;
    sqm?: number;
    sqm_built?: number;
    sqm_usable?: number;
    floor?: number;
    total_floors?: number;
    has_elevator?: boolean;
    has_parking?: boolean;
    parking_spaces?: number;
    has_pool?: boolean;
    has_garden?: boolean;
    has_terrace?: boolean;
    has_balcony?: boolean;
    has_storage?: boolean;
    year_built?: number;
    energy_certificate?: string;
    heating_type?: string;
    furnished?: 'furnished' | 'unfurnished' | 'partially';
    pets_allowed?: boolean;
    min_stay_months?: number;
    // Extras
    amenities?: string[];
    community_fees?: number;
}

/**
 * Event-specific data (stored in event_data JSON column)
 */
export interface EventData {
    start_date?: string;  // ISO datetime
    end_date?: string;
    all_day?: boolean;
    timezone?: string;
    // Venue
    venue_name?: string;
    venue_address?: string;
    // Virtual
    virtual_url?: string;
    virtual_platform?: string;
    // Capacity
    capacity?: number;
    registrations_count?: number;
    waitlist_enabled?: boolean;
    // Tickets
    tickets?: {
        name: string;
        price: number;
        currency: string;
        quantity?: number;
    }[];
    registration_deadline?: string;
    // Organizer
    organizer_name?: string;
    organizer_email?: string;
}

/**
 * Service-specific data (stored in service_data JSON column)
 */
export interface ServiceData {
    service_type?: string;
    duration?: number;
    duration_unit?: 'minutes' | 'hours' | 'days';
    booking_required?: boolean;
    instant_booking?: boolean;
    // Availability
    availability_schedule?: {
        day: number;  // 0-6, Sunday = 0
        start: string;  // HH:MM
        end: string;
    }[];
    // Service area
    service_area?: string[];  // List of cities/regions
    remote_available?: boolean;
    on_site_available?: boolean;
    // Pricing options
    price_packages?: {
        name: string;
        price: number;
        description?: string;
    }[];
}

/**
 * Content/Post-specific data (stored in content_data JSON column)
 */
export interface ContentData {
    content?: any[];  // Rich text blocks (ProseMirror/TipTap format)
    excerpt?: string;
    read_time?: number;  // minutes
    word_count?: number;
    // Publishing
    canonical_url?: string;
    // Social
    social_image?: string;
    social_title?: string;
    social_description?: string;
}

// =============================================================================
// UNIVERSAL LISTING INTERFACE
// =============================================================================

export interface Listing {
    id: string;
    organization_id?: string;
    type: ListingType;

    // === UNIVERSAL CONTENT ===
    title: string;
    slug: string;
    description?: string;
    short_description?: string;

    // === MEDIA ===
    featured_image?: string;
    gallery?: string[];
    video_url?: string;

    // === PRICING ===
    price?: number;
    sale_price?: number;
    currency?: string;
    price_type?: PriceType;
    price_unit?: string;

    // === LOCATION ===
    location_name?: string;
    location_address?: string;
    location_city?: string;
    location_state?: string;
    location_country?: string;
    location_postal_code?: string;
    location_lat?: number;
    location_lng?: number;
    location_type?: LocationType;

    // === CATEGORIZATION ===
    category?: string;
    subcategory?: string;
    tags?: string[];

    // === AVAILABILITY ===
    stock_quantity?: number;
    in_stock?: boolean;
    available_from?: string;
    available_until?: string;

    // === VERTICAL-SPECIFIC DATA ===
    product_data?: ProductData;
    property_data?: PropertyData;
    event_data?: EventData;
    service_data?: ServiceData;
    content_data?: ContentData;

    // === PLATFORM STATUS ===
    platform_status?: Record<string, PlatformSyncStatus>;
    platform_overrides?: Record<string, Partial<Listing>>;

    // === STATUS ===
    status: ListingStatus;
    published_at?: string;
    expires_at?: string;

    // === SEO ===
    meta_title?: string;
    meta_description?: string;

    // === OWNERSHIP ===
    author_id?: string;

    // === TIMESTAMPS ===
    created_at: string;
    updated_at: string;
}

/**
 * Platform sync status (stored in platform_status JSON column)
 */
export interface PlatformSyncStatus {
    id?: string;           // External ID on the platform
    url?: string;          // URL on the platform
    status: 'pending' | 'synced' | 'failed' | 'removed';
    synced_at?: string;
    error?: string;
}

// =============================================================================
// PLATFORM MAPPING TYPES
// =============================================================================

export interface PlatformFieldMapping {
    id: string;
    platform_id: string;
    our_field: string;
    platform_field: string;
    transform?: string;
    required: boolean;
}

export interface PlatformCategoryMapping {
    id: string;
    platform_id: string;
    our_category: string;
    platform_category_id: string;
    platform_category_name?: string;
}

// =============================================================================
// PUBLISH JOB
// =============================================================================

export interface PublishJob {
    id: string;
    listing_id: string;
    platform_id: string;
    payload: Record<string, any>;
    status: 'pending' | 'processing' | 'success' | 'failed' | 'cancelled';
    external_id?: string;
    external_url?: string;
    error_message?: string;
    retry_count: number;
    max_retries: number;
    next_retry_at?: string;
    scheduled_at?: string;
    processed_at?: string;
    created_at: string;
}

// =============================================================================
// HELPER: Create listing from vertical data
// =============================================================================

export function createProductListing(data: {
    title: string;
    description?: string;
    price: number;
    currency?: string;
    featured_image?: string;
    gallery?: string[];
    product_data?: ProductData;
    category?: string;
    location_city?: string;
}): Partial<Listing> {
    return {
        type: 'product',
        status: 'draft',
        ...data,
    };
}

export function createPropertyListing(data: {
    title: string;
    description?: string;
    price: number;
    currency?: string;
    price_type?: PriceType;
    featured_image?: string;
    gallery?: string[];
    property_data: PropertyData;
    location_city: string;
    location_address?: string;
}): Partial<Listing> {
    return {
        type: 'property',
        status: 'draft',
        ...data,
    };
}

export function createEventListing(data: {
    title: string;
    description?: string;
    event_data: EventData;
    price?: number;
    featured_image?: string;
    location_city?: string;
}): Partial<Listing> {
    return {
        type: 'event',
        status: 'draft',
        ...data,
    };
}
