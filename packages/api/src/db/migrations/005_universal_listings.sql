-- ============================================================
-- ZIRO CMS: Universal Listings Schema
-- Migration: 005_universal_listings.sql
-- 
-- Creates a unified table for all publishable content types
-- (products, properties, events, services, posts) with
-- structured JSON columns for vertical-specific data.
-- ============================================================

-- Drop old catalog_items if migrating (backup data first!)
-- DROP TABLE IF EXISTS catalog_items;

-- Universal Listings Table
CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    organization_id TEXT REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- ============================================================
    -- TYPE DISCRIMINATOR
    -- ============================================================
    type TEXT NOT NULL CHECK(type IN ('product', 'property', 'event', 'service', 'post')),
    
    -- ============================================================
    -- UNIVERSAL CONTENT (every platform needs these)
    -- ============================================================
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    short_description TEXT,  -- 140-280 chars for social previews
    
    -- ============================================================
    -- MEDIA (universal)
    -- ============================================================
    featured_image TEXT,
    gallery JSON DEFAULT '[]',  -- Array of image URLs
    video_url TEXT,
    
    -- ============================================================
    -- PRICING (products, services, properties, events)
    -- ============================================================
    price REAL,
    sale_price REAL,
    currency TEXT DEFAULT 'EUR',
    price_type TEXT DEFAULT 'one_time',  -- one_time, recurring, per_night, per_hour, free, contact
    price_unit TEXT,  -- month, night, hour, etc.
    
    -- ============================================================
    -- LOCATION (physical items, events, properties, local services)
    -- ============================================================
    location_name TEXT,        -- Venue name, store name
    location_address TEXT,
    location_city TEXT,
    location_state TEXT,
    location_country TEXT,
    location_postal_code TEXT,
    location_lat REAL,
    location_lng REAL,
    location_type TEXT,        -- physical, virtual, hybrid
    
    -- ============================================================
    -- CATEGORIZATION (all platforms need this)
    -- ============================================================
    category TEXT,             -- Primary category
    subcategory TEXT,          -- Secondary category
    tags JSON DEFAULT '[]',    -- Array of tags
    
    -- ============================================================
    -- AVAILABILITY & STOCK
    -- ============================================================
    stock_quantity INTEGER,
    in_stock BOOLEAN DEFAULT TRUE,
    available_from TEXT,       -- ISO date
    available_until TEXT,      -- ISO date
    
    -- ============================================================
    -- VERTICAL-SPECIFIC DATA (JSON columns)
    -- ============================================================
    
    -- Products: {condition, brand, model, sku, weight, dimensions, warranty, etc.}
    product_data JSON DEFAULT '{}',
    
    -- Properties: {property_type, bedrooms, bathrooms, sqm, floor, amenities, etc.}
    property_data JSON DEFAULT '{}',
    
    -- Events: {start_date, end_date, all_day, venue_name, capacity, tickets, etc.}
    event_data JSON DEFAULT '{}',
    
    -- Services: {duration, duration_unit, booking_required, service_area, etc.}
    service_data JSON DEFAULT '{}',
    
    -- Posts/Content: {content, excerpt, read_time, etc.}
    content_data JSON DEFAULT '{}',
    
    -- ============================================================
    -- PLATFORM SYNC STATUS
    -- Tracks publishing status on each platform
    -- {
    --   "mercadolibre": {"id": "MLA123", "url": "...", "status": "active", "synced_at": "..."},
    --   "wallapop": {"id": "...", ...}
    -- }
    -- ============================================================
    platform_status JSON DEFAULT '{}',
    
    -- Platform-specific field overrides (if different from core data)
    platform_overrides JSON DEFAULT '{}',
    
    -- ============================================================
    -- STATUS & PUBLISHING
    -- ============================================================
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'published', 'archived', 'pending')),
    published_at TEXT,
    expires_at TEXT,
    
    -- ============================================================
    -- SEO & METADATA
    -- ============================================================
    meta_title TEXT,
    meta_description TEXT,
    
    -- ============================================================
    -- OWNERSHIP
    -- ============================================================
    author_id TEXT REFERENCES users(id),
    
    -- ============================================================
    -- TIMESTAMPS
    -- ============================================================
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    -- ============================================================
    -- CONSTRAINTS
    -- ============================================================
    UNIQUE(organization_id, slug, type)
);

-- ============================================================
-- INDEXES for performance
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_listings_org ON listings(organization_id);
CREATE INDEX IF NOT EXISTS idx_listings_type ON listings(type);
CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(location_city);
CREATE INDEX IF NOT EXISTS idx_listings_price ON listings(price);
CREATE INDEX IF NOT EXISTS idx_listings_created ON listings(created_at DESC);

-- ============================================================
-- PLATFORM FIELD MAPPINGS
-- Maps our universal field names to each platform's expected names
-- ============================================================
CREATE TABLE IF NOT EXISTS platform_field_mappings (
    id TEXT PRIMARY KEY,
    platform_id TEXT NOT NULL,  -- mercadolibre, wallapop, idealista, etc.
    our_field TEXT NOT NULL,    -- Our field name (e.g., 'title')
    platform_field TEXT NOT NULL, -- Platform's field name (e.g., 'titulo')
    transform TEXT,             -- Optional transformation: 'truncate:60', 'uppercase', etc.
    required BOOLEAN DEFAULT FALSE,
    
    UNIQUE(platform_id, our_field)
);

-- ============================================================
-- PLATFORM CATEGORY MAPPINGS
-- Maps our categories to each platform's category IDs
-- ============================================================
CREATE TABLE IF NOT EXISTS platform_category_mappings (
    id TEXT PRIMARY KEY,
    platform_id TEXT NOT NULL,
    our_category TEXT NOT NULL,
    platform_category_id TEXT NOT NULL,
    platform_category_name TEXT,
    
    UNIQUE(platform_id, our_category)
);

-- ============================================================
-- PUBLISH QUEUE
-- Async job queue for publishing to platforms
-- ============================================================
CREATE TABLE IF NOT EXISTS publish_queue (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    platform_id TEXT NOT NULL,
    
    -- Transformed payload ready to send
    payload JSON NOT NULL,
    
    -- Status
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'processing', 'success', 'failed', 'cancelled')),
    
    -- Result
    external_id TEXT,       -- ID on the platform
    external_url TEXT,      -- URL on the platform
    error_message TEXT,
    
    -- Retry handling
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    next_retry_at TEXT,
    
    -- Scheduling
    scheduled_at TEXT,
    processed_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_publish_queue_status ON publish_queue(status);
CREATE INDEX IF NOT EXISTS idx_publish_queue_listing ON publish_queue(listing_id);
CREATE INDEX IF NOT EXISTS idx_publish_queue_platform ON publish_queue(platform_id);

-- ============================================================
-- SAMPLE FIELD MAPPINGS (Common platforms)
-- ============================================================

-- MercadoLibre
INSERT OR IGNORE INTO platform_field_mappings (id, platform_id, our_field, platform_field, transform, required) VALUES
('meli-title', 'mercadolibre', 'title', 'title', 'truncate:60', 1),
('meli-desc', 'mercadolibre', 'description', 'description.plain_text', NULL, 1),
('meli-price', 'mercadolibre', 'price', 'price', NULL, 1),
('meli-currency', 'mercadolibre', 'currency', 'currency_id', 'uppercase', 1),
('meli-images', 'mercadolibre', 'gallery', 'pictures', 'array_to_sources', 1),
('meli-condition', 'mercadolibre', 'product_data.condition', 'condition', NULL, 1),
('meli-stock', 'mercadolibre', 'stock_quantity', 'available_quantity', 'default:1', 0);

-- Wallapop
INSERT OR IGNORE INTO platform_field_mappings (id, platform_id, our_field, platform_field, transform, required) VALUES
('walla-title', 'wallapop', 'title', 'title', 'truncate:100', 1),
('walla-desc', 'wallapop', 'description', 'description', NULL, 1),
('walla-price', 'wallapop', 'price', 'sale_price', NULL, 1),
('walla-images', 'wallapop', 'gallery', 'images', NULL, 1),
('walla-location', 'wallapop', 'location_lat,location_lng', 'location', 'geo_point', 1);

-- Idealista (Properties)
INSERT OR IGNORE INTO platform_field_mappings (id, platform_id, our_field, platform_field, transform, required) VALUES
('ideal-title', 'idealista', 'title', 'titulo', NULL, 1),
('ideal-desc', 'idealista', 'description', 'descripcion', NULL, 1),
('ideal-price', 'idealista', 'price', 'precio', NULL, 1),
('ideal-rooms', 'idealista', 'property_data.bedrooms', 'habitaciones', NULL, 1),
('ideal-baths', 'idealista', 'property_data.bathrooms', 'banos', NULL, 1),
('ideal-size', 'idealista', 'property_data.sqm', 'metros_cuadrados', NULL, 1),
('ideal-type', 'idealista', 'property_data.property_type', 'tipo_inmueble', NULL, 1);
