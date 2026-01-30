/**
 * ZIRO - Universal Platform Transform Engine
 * 
 * Transforms Listing data to any platform's format using
 * field mappings stored in the database.
 */

import type { Listing, PlatformFieldMapping } from '../types/listings';

// =============================================================================
// FIELD TRANSFORMATIONS
// =============================================================================

const TRANSFORMS: Record<string, (value: any, param?: string) => any> = {
    // Truncate string to max length
    truncate: (value: any, length?: string) => {
        const max = parseInt(length || '60') || 60;
        if (!value) return value;
        const str = String(value);
        return str.length > max ? str.substring(0, max - 3) + '...' : str;
    },

    // Convert to uppercase
    uppercase: (value: string) => value?.toUpperCase(),

    // Convert to lowercase
    lowercase: (value: string) => value?.toLowerCase(),

    // Default value if undefined
    default: (value: any, defaultValue?: string) => value ?? (isNaN(Number(defaultValue)) ? defaultValue : Number(defaultValue)),

    // Convert image array to MercadoLibre format [{source: url}]
    array_to_sources: (value: string[]) => {
        if (!Array.isArray(value)) return [];
        return value.map(url => ({ source: url }));
    },

    // Convert lat,lng to geo point object
    geo_point: (value: string) => {
        const [lat, lng] = value.split(',').map(Number);
        return { latitude: lat, longitude: lng };
    },

    // Parse JSON if string
    parse_json: (value: any) => {
        if (typeof value === 'string') {
            try { return JSON.parse(value); } catch { return value; }
        }
        return value;
    },

    // Convert boolean to yes/no
    bool_to_yesno: (value: boolean) => value ? 'yes' : 'no',

    // Convert to number
    to_number: (value: any) => Number(value) || 0,

    // Convert to string
    to_string: (value: any) => String(value ?? ''),
};

/**
 * Apply a transform to a value
 * Transform format: "transform_name:param" or just "transform_name"
 */
function applyTransform(value: any, transform?: string): any {
    if (!transform) return value;

    const [name, param] = transform.split(':');
    if (!name) return value;
    const transformFn = TRANSFORMS[name];

    if (!transformFn) {
        console.warn(`Unknown transform: ${name}`);
        return value;
    }

    return transformFn(value, param);
}

/**
 * Get nested value from object using dot notation
 * e.g., getNestedValue(obj, 'product_data.condition')
 */
function getNestedValue(obj: any, path: string): any {
    const parts = path.split('.');
    let current = obj;

    for (const part of parts) {
        if (current === null || current === undefined) return undefined;
        current = current[part];
    }

    return current;
}

/**
 * Set nested value in object using dot notation
 */
function setNestedValue(obj: any, path: string, value: any): void {
    const parts = path.split('.');
    let current = obj;

    for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (part && !(part in current)) {
            current[part] = {};
        }
        if (part) {
            current = current[part];
        }
    }

    const lastPart = parts[parts.length - 1];
    if (lastPart) {
        current[lastPart] = value;
    }
}

// =============================================================================
// TRANSFORM ENGINE
// =============================================================================

export interface TransformResult {
    success: boolean;
    payload?: Record<string, any>;
    errors?: string[];
}

/**
 * Transform a Listing to platform-specific payload using field mappings
 */
export function transformListing(
    listing: Listing,
    mappings: PlatformFieldMapping[]
): TransformResult {
    const payload: Record<string, any> = {};
    const errors: string[] = [];

    for (const mapping of mappings) {
        // Handle composite fields (e.g., "location_lat,location_lng")
        let value: any;
        if (mapping.our_field.includes(',')) {
            const fields = mapping.our_field.split(',');
            value = fields.map(f => getNestedValue(listing, f.trim())).join(',');
        } else {
            value = getNestedValue(listing, mapping.our_field);
        }

        // Apply transformation
        value = applyTransform(value, mapping.transform);

        // Check required fields
        if (mapping.required && (value === undefined || value === null || value === '')) {
            errors.push(`Missing required field: ${mapping.our_field}`);
            continue;
        }

        // Skip undefined optional fields
        if (value === undefined || value === null) continue;

        // Set in payload using platform field path
        setNestedValue(payload, mapping.platform_field, value);
    }

    // Add featured image to gallery if needed
    if (payload.pictures && listing.featured_image) {
        const featuredPic = { source: listing.featured_image };
        if (Array.isArray(payload.pictures)) {
            payload.pictures.unshift(featuredPic);
        }
    }

    if (errors.length > 0) {
        return { success: false, errors };
    }

    return { success: true, payload };
}

/**
 * Validate a listing against platform requirements
 */
export function validateForPlatform(
    listing: Listing,
    mappings: PlatformFieldMapping[]
): { valid: boolean; missingFields: string[] } {
    const missingFields: string[] = [];

    for (const mapping of mappings) {
        if (mapping.required) {
            const value = getNestedValue(listing, mapping.our_field);
            if (value === undefined || value === null || value === '') {
                missingFields.push(mapping.our_field);
            }
        }
    }

    return {
        valid: missingFields.length === 0,
        missingFields,
    };
}

// =============================================================================
// PLATFORM-SPECIFIC HELPERS
// =============================================================================

/**
 * Apply platform overrides to listing before transform
 */
export function applyPlatformOverrides(
    listing: Listing,
    platformId: string
): Listing {
    const overrides = listing.platform_overrides?.[platformId];
    if (!overrides) return listing;

    return {
        ...listing,
        ...overrides,
        // Merge nested data objects
        product_data: { ...listing.product_data, ...overrides.product_data },
        property_data: { ...listing.property_data, ...overrides.property_data },
        event_data: { ...listing.event_data, ...overrides.event_data },
        service_data: { ...listing.service_data, ...overrides.service_data },
    };
}

/**
 * Get all images (featured + gallery) as array
 */
export function getAllImages(listing: Listing): string[] {
    const images: string[] = [];
    if (listing.featured_image) images.push(listing.featured_image);
    if (listing.gallery) images.push(...listing.gallery);
    return images;
}
