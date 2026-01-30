-- ZIRO CMS - Baseline Schema (Squashed)
-- Version: 0.9.0-beta
-- Date: 2024-12-18
-- Description: Consolidated schema including Multi-tenancy, Specialized Post Types, Analytics, and Social Features.

-- ============================================================
-- 1. ORGANIZATIONS (TENANTS)
-- ============================================================
CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  logo_url TEXT,
  favicon_url TEXT,
  primary_color TEXT DEFAULT '#8B5CF6',
  secondary_color TEXT DEFAULT '#EC4899',
  custom_domain TEXT UNIQUE,
  custom_domain_verified INTEGER NOT NULL DEFAULT 0,
  settings TEXT DEFAULT '{}',
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'starter', 'pro', 'business', 'agency')),
  stripe_customer_id TEXT UNIQUE,
  stripe_subscription_id TEXT UNIQUE,
  subscription_status TEXT NOT NULL DEFAULT 'active' CHECK (subscription_status IN ('active', 'trialing', 'past_due', 'canceled', 'inactive', 'payment_failed')),
  trial_ends_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_domain ON organizations(custom_domain);
CREATE INDEX idx_organizations_plan ON organizations(plan);

-- ============================================================
-- 2. USERS & MEMBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'editor', 'author', 'viewer', 'platform_admin', 'tenant_admin')),
  name TEXT,
  avatar TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  domain TEXT NOT NULL UNIQUE,
  primary_language TEXT NOT NULL DEFAULT 'en',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_sites_org ON sites(organization_id);
CREATE INDEX idx_sites_domain ON sites(domain);

CREATE TABLE IF NOT EXISTS organization_members (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member', 'viewer')),
  invited_email TEXT,
  invited_at TEXT,
  accepted_at TEXT,
  UNIQUE(organization_id, user_id)
);

CREATE INDEX idx_org_members_org ON organization_members(organization_id);
CREATE INDEX idx_org_members_user ON organization_members(user_id);

-- ============================================================
-- 3. CONTENT (POSTS, META, REVISIONS)
-- ============================================================
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'post',
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL DEFAULT '[]', -- JSON array of ZiroNode
  excerpt TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'scheduled', 'trash')),
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  featured_image TEXT,
  template TEXT,
  parent_id TEXT REFERENCES posts(id) ON DELETE SET NULL,
  menu_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT,
  scheduled_at TEXT,
  UNIQUE(organization_id, type, slug)
);

CREATE INDEX idx_posts_org ON posts(organization_id);
CREATE INDEX idx_posts_type_status ON posts(organization_id, type, status);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_slug_org ON posts(organization_id, slug);

CREATE TABLE IF NOT EXISTS post_meta (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  UNIQUE(post_id, key)
);

CREATE INDEX idx_post_meta_lookup ON post_meta(post_id, key);
CREATE INDEX idx_post_meta_org ON post_meta(organization_id);

CREATE TABLE IF NOT EXISTS revisions (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 4. TAXONOMIES (TERMS)
-- ============================================================
CREATE TABLE IF NOT EXISTS terms (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  taxonomy TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT,
  parent_id TEXT REFERENCES terms(id) ON DELETE SET NULL,
  count INTEGER NOT NULL DEFAULT 0,
  UNIQUE(organization_id, taxonomy, slug)
);

CREATE INDEX idx_terms_org ON terms(organization_id);
CREATE INDEX idx_terms_taxonomy ON terms(organization_id, taxonomy);

CREATE TABLE IF NOT EXISTS term_relationships (
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  term_id TEXT NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  term_order INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (post_id, term_id)
);

-- ============================================================
-- 5. MEDIA & ASSETS
-- ============================================================
CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  r2_key TEXT NOT NULL UNIQUE,
  alt TEXT,
  caption TEXT,
  width INTEGER,
  height INTEGER,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  visibility TEXT DEFAULT 'public',
  folder_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_media_org ON media(organization_id);

-- ============================================================
-- 6. SETTINGS & MENUS
-- ============================================================
CREATE TABLE IF NOT EXISTS options (
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  autoload INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (organization_id, key)
);

CREATE TABLE IF NOT EXISTS menus (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  location TEXT,
  items TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(organization_id, slug)
);

-- ============================================================
-- 7. SPECIALIZED DATA (EVENTS, PRODUCTS, PROPERTIES)
-- ============================================================
CREATE TABLE IF NOT EXISTS event_data (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
  start_date TEXT NOT NULL,
  end_date TEXT,
  all_day INTEGER NOT NULL DEFAULT 0,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  recurrence_rule TEXT,
  location_type TEXT NOT NULL DEFAULT 'physical',
  location_name TEXT,
  location_address TEXT,
  location_city TEXT,
  location_country TEXT,
  location_lat REAL,
  location_lng REAL,
  registration_required INTEGER NOT NULL DEFAULT 0,
  capacity INTEGER,
  registered_count INTEGER NOT NULL DEFAULT 0,
  is_paid INTEGER NOT NULL DEFAULT 0,
  price_min REAL,
  price_max REAL,
  currency TEXT DEFAULT 'USD',
  ticket_types TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS product_data (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL UNIQUE REFERENCES posts(id) ON DELETE CASCADE,
  price REAL,
  sale_price REAL,
  cost_price REAL,
  currency TEXT NOT NULL DEFAULT 'USD',
  sku TEXT,
  manage_stock INTEGER NOT NULL DEFAULT 0,
  stock_quantity INTEGER DEFAULT 0,
  stock_status TEXT DEFAULT 'instock',
  product_type TEXT NOT NULL DEFAULT 'simple',
  average_rating REAL DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  total_sales INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS property_data (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  price REAL,
  currency TEXT DEFAULT 'USD',
  location TEXT,
  lat REAL,
  lng REAL,
  type TEXT,
  status TEXT DEFAULT 'for-sale',
  bedrooms INTEGER,
  bathrooms REAL,
  area REAL,
  features TEXT -- JSON
);

-- ============================================================
-- 8. ANALYTICS & NEWSLETTER
-- ============================================================
CREATE TABLE IF NOT EXISTS analytics_pageviews (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  path TEXT NOT NULL,
  referrer TEXT,
  country TEXT,
  device_type TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  tags TEXT DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(organization_id, email)
);

-- ============================================================
-- 9. SOCIAL & BIO LINKS
-- ============================================================
CREATE TABLE IF NOT EXISTS social_accounts (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  account_id TEXT NOT NULL,
  account_name TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  UNIQUE(platform, account_id)
);

CREATE TABLE IF NOT EXISTS bio_links (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  links TEXT DEFAULT '[]',
  is_active INTEGER NOT NULL DEFAULT 1
);

-- ============================================================
-- 10. AUTH & SESSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 11. I18N (TRANSLATIONS)
-- ============================================================
CREATE TABLE IF NOT EXISTS content_translations (
  id TEXT PRIMARY KEY,
  content_type TEXT NOT NULL,
  content_id TEXT NOT NULL,
  locale TEXT NOT NULL,
  field_name TEXT NOT NULL,
  translated_value TEXT,
  status TEXT DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(content_type, content_id, locale, field_name)
);

-- ============================================================
-- 12. FORMS & SUBMISSIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS forms (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  fields TEXT NOT NULL DEFAULT '[]',
  settings TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft',
  submissions_count INTEGER DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_forms_org ON forms(organization_id);

CREATE TABLE IF NOT EXISTS form_submissions (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  form_id TEXT NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT '{}',
  ip_address TEXT,
  user_agent TEXT,
  referrer TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_form_subs_org ON form_submissions(organization_id);
CREATE INDEX idx_form_subs_form ON form_submissions(form_id);

-- ============================================================
-- 13. VIEWS
-- ============================================================
CREATE VIEW IF NOT EXISTS v_upcoming_events AS
SELECT p.id, p.slug, p.title, p.organization_id, e.start_date, e.location_city
FROM posts p INNER JOIN event_data e ON p.id = e.post_id
WHERE p.type = 'event' AND p.status = 'published' AND e.start_date >= datetime('now');

-- ============================================================
-- 14. BASELINE DATA
-- ============================================================
INSERT OR IGNORE INTO organizations (id, name, slug) VALUES ('org_default', 'Default', 'default');

INSERT OR IGNORE INTO users (id, email, password_hash, role, name) VALUES (
  'usr_admin_001', 'admin@ziro.local', '$2a$10$rQZ8qTxXXxXXxXXxXXxXX.XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX', 'admin', 'Administrator'
);

INSERT OR IGNORE INTO organization_members (id, organization_id, user_id, role) 
VALUES ('mem_admin_001', 'org_default', 'usr_admin_001', 'owner');

INSERT OR IGNORE INTO options (organization_id, key, value) VALUES 
('org_default', 'site_name', '"ZIRO Baseline"'),
('org_default', 'site_description', '"Consolidated CMS"');
