-- ============================================
-- ZIRO CMS: Multi-Tenant Architecture
-- Migration: 004_multi_tenant.sql
-- ============================================

-- Organizations (Tenants)
-- Each organization is a separate workspace/client
CREATE TABLE IF NOT EXISTS organizations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,  -- subdomain: acme.ziro.app
    
    -- Branding
    logo_url TEXT,
    favicon_url TEXT,
    primary_color TEXT DEFAULT '#8b5cf6',
    secondary_color TEXT DEFAULT '#d946ef',
    
    -- Custom Domain
    custom_domain TEXT UNIQUE,  -- blog.acme.com
    custom_domain_verified BOOLEAN DEFAULT FALSE,
    
    -- Settings
    settings JSON DEFAULT '{}',  -- { timezone, locale, features }
    
    -- Billing
    plan TEXT DEFAULT 'free',  -- free, starter, pro, enterprise
    stripe_customer_id TEXT,
    trial_ends_at TEXT,
    
    -- Metadata
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Organization Members
-- Links users to organizations with roles
CREATE TABLE IF NOT EXISTS organization_members (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member',  -- owner, admin, editor, viewer
    invited_by TEXT REFERENCES users(id),
    invited_at TEXT DEFAULT (datetime('now')),
    accepted_at TEXT,
    
    UNIQUE(organization_id, user_id)
);

-- Organization Invitations
CREATE TABLE IF NOT EXISTS organization_invitations (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'member',
    token TEXT UNIQUE NOT NULL,
    invited_by TEXT REFERENCES users(id),
    expires_at TEXT NOT NULL,
    accepted_at TEXT,
    created_at TEXT DEFAULT (datetime('now'))
);

-- Workspace Themes
-- Stores the cloned/customized theme for each organization
CREATE TABLE IF NOT EXISTS workspace_themes (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL DEFAULT 'Default',
    
    -- Colors
    colors JSON DEFAULT '{}',  -- { background, text, primary, secondary, accent }
    
    -- Typography
    typography JSON DEFAULT '{}',  -- { headingFont, bodyFont, baseFontSize }
    
    -- Layout
    layout JSON DEFAULT '{}',  -- { maxWidth, spacing, borderRadius }
    
    -- CSS Variables
    css_variables TEXT,  -- Raw CSS custom properties
    
    -- Source (for Style Cloner)
    cloned_from_url TEXT,
    cloned_at TEXT,
    
    is_active BOOLEAN DEFAULT TRUE,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- API Keys
-- For headless CMS usage and integrations
CREATE TABLE IF NOT EXISTS api_keys (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    key_hash TEXT NOT NULL,  -- Hashed API key
    key_prefix TEXT NOT NULL,  -- First 8 chars for identification: "zk_live_abc"
    
    -- Permissions
    scopes JSON DEFAULT '["read"]',  -- ["read", "write", "publish", "admin"]
    
    -- Rate limiting
    rate_limit INTEGER DEFAULT 1000,  -- Requests per hour
    
    -- Metadata
    last_used_at TEXT,
    expires_at TEXT,
    created_by TEXT REFERENCES users(id),
    created_at TEXT DEFAULT (datetime('now'))
);

-- Products/Services Catalog
CREATE TABLE IF NOT EXISTS catalog_items (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    
    -- Basic Info
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    short_description TEXT,
    
    -- Type
    type TEXT NOT NULL DEFAULT 'product',  -- product, service, event, course
    
    -- Pricing
    price REAL,
    currency TEXT DEFAULT 'USD',
    price_type TEXT DEFAULT 'one_time',  -- one_time, recurring, free, contact
    
    -- Media
    featured_image TEXT,
    gallery JSON DEFAULT '[]',  -- Array of image URLs
    
    -- Variants (for products)
    has_variants BOOLEAN DEFAULT FALSE,
    variants JSON DEFAULT '[]',  -- [{ name, price, sku, stock }]
    
    -- Inventory
    sku TEXT,
    stock INTEGER,
    track_inventory BOOLEAN DEFAULT FALSE,
    
    -- SEO
    meta_title TEXT,
    meta_description TEXT,
    
    -- Status
    status TEXT DEFAULT 'draft',  -- draft, published, archived
    published_at TEXT,
    
    -- Categorization
    categories JSON DEFAULT '[]',
    tags JSON DEFAULT '[]',
    
    -- Ordering
    sort_order INTEGER DEFAULT 0,
    
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    UNIQUE(organization_id, slug)
);

-- Catalog Categories
CREATE TABLE IF NOT EXISTS catalog_categories (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    parent_id TEXT REFERENCES catalog_categories(id),
    
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    
    sort_order INTEGER DEFAULT 0,
    
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    
    UNIQUE(organization_id, slug)
);

-- Add organization_id to existing tables
-- Posts
ALTER TABLE posts ADD COLUMN organization_id TEXT REFERENCES organizations(id);

-- Pages
ALTER TABLE pages ADD COLUMN organization_id TEXT REFERENCES organizations(id);

-- Media
ALTER TABLE media ADD COLUMN organization_id TEXT REFERENCES organizations(id);

-- Social Accounts
ALTER TABLE social_accounts ADD COLUMN organization_id TEXT REFERENCES organizations(id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_org_members_org ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_org_members_user ON organization_members(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_org ON posts(organization_id);
CREATE INDEX IF NOT EXISTS idx_pages_org ON pages(organization_id);
CREATE INDEX IF NOT EXISTS idx_media_org ON media(organization_id);
CREATE INDEX IF NOT EXISTS idx_social_accounts_org ON social_accounts(organization_id);
CREATE INDEX IF NOT EXISTS idx_catalog_items_org ON catalog_items(organization_id);
CREATE INDEX IF NOT EXISTS idx_catalog_categories_org ON catalog_categories(organization_id);
CREATE INDEX IF NOT EXISTS idx_api_keys_org ON api_keys(organization_id);
CREATE INDEX IF NOT EXISTS idx_workspace_themes_org ON workspace_themes(organization_id);

-- Default organization for existing data
-- Run this after migration to assign existing data to a default org
-- INSERT INTO organizations (id, name, slug) VALUES ('org_default', 'Default Workspace', 'default');
-- UPDATE posts SET organization_id = 'org_default' WHERE organization_id IS NULL;
-- UPDATE pages SET organization_id = 'org_default' WHERE organization_id IS NULL;
-- UPDATE media SET organization_id = 'org_default' WHERE organization_id IS NULL;
-- UPDATE social_accounts SET organization_id = 'org_default' WHERE organization_id IS NULL;
