-- Migration: 0005_templates.sql
-- Description: Create templates table for the core template system.

CREATE TABLE templates (
  id TEXT PRIMARY KEY,
  organization_id TEXT,  -- NULL = global template
  vertical TEXT,         -- 'association', 'restaurant', 'clinic', etc.
  name TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  content TEXT NOT NULL, -- JSON string representing ZiroNode[]
  category TEXT,         -- 'landing', 'about', 'services', 'contact', etc.
  is_premium BOOLEAN DEFAULT false,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX idx_templates_organization ON templates(organization_id);
CREATE INDEX idx_templates_vertical ON templates(vertical);
CREATE INDEX idx_templates_category ON templates(category);
