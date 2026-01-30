-- Migration 0002: Onboarding Evolution
-- Adds domain_status field and post approval settings

-- Add domain_status to organizations
ALTER TABLE organizations ADD COLUMN domain_status TEXT DEFAULT 'subdomain_only'
  CHECK (domain_status IN ('subdomain_only', 'custom_pending', 'custom_verified', 'custom_ssl_active'));

-- Social posts table (if not exists from previous migration)
CREATE TABLE IF NOT EXISTS social_posts (
    id TEXT PRIMARY KEY,
    organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    media_urls TEXT DEFAULT '[]',
    platforms TEXT NOT NULL DEFAULT '[]',
    scheduled_at TEXT,
    published_at TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'failed')),
    platform_results TEXT DEFAULT '{}',
    approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'auto_approved')),
    approved_by TEXT REFERENCES users(id),
    approved_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_social_posts_org ON social_posts(organization_id);
CREATE INDEX IF NOT EXISTS idx_social_posts_status ON social_posts(organization_id, status);
CREATE INDEX IF NOT EXISTS idx_social_posts_approval ON social_posts(organization_id, approval_status);

-- Post approval settings per organization
CREATE TABLE IF NOT EXISTS post_approval_settings (
    organization_id TEXT PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
    auto_approve_all INTEGER DEFAULT 0,
    platforms_requiring_approval TEXT DEFAULT '[]',  -- JSON array: ["instagram", "linkedin"]
    approvers TEXT DEFAULT '[]',                      -- JSON array: user IDs
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
);

-- Vertical tracking for pages (stored in posts table with type='page')
ALTER TABLE posts ADD COLUMN vertical TEXT;
ALTER TABLE posts ADD COLUMN ai_generated INTEGER DEFAULT 0;

