-- Multi-Site Support Migration
-- Creates sites table with full multi-site support
-- Version: 0004
-- Date: 2025-12-30

-- Create sites table (includes original fields + multi-site extensions)
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  domain TEXT NOT NULL UNIQUE,
  primary_language TEXT NOT NULL DEFAULT 'es',
  
  -- Multi-site extensions
  site_type TEXT DEFAULT 'main',      -- main, biblioteca, landing, blog
  name TEXT,                           -- Display name
  subdomain TEXT,                      -- For routing (e.g., "biblioteca")
  nav_config TEXT DEFAULT '{}',        -- Navigation override JSON
  theme_config TEXT DEFAULT '{}',      -- Theme override JSON
  is_active INTEGER DEFAULT 1,         -- Active flag
  
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_sites_org ON sites(organization_id);
CREATE INDEX IF NOT EXISTS idx_sites_domain ON sites(domain);
CREATE INDEX IF NOT EXISTS idx_sites_subdomain ON sites(subdomain);
CREATE INDEX IF NOT EXISTS idx_sites_type ON sites(site_type);
