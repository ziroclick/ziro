-- =============================================
-- ZIRO CMS - OpenCrawl User Seed
-- Usuario opencrawl con organización y subdominio
-- =============================================

-- =============================================
-- ORGANIZATION - OpenCrawl
-- =============================================
INSERT INTO organizations (id, name, slug, plan, stripe_customer_id, subscription_status, created_at, updated_at)
VALUES (
  'org_opencrawl_001',
  'OpenCrawl',
  'opencrawl',
  'pro',
  'cus_opencrawl_001',
  'active',
  datetime('now'),
  datetime('now')
);

-- =============================================
-- OPENCRAWL USER
-- Password: opencrawl123 (PBKDF2-SHA256)
-- Hash generated with same method as demo user
-- =============================================
INSERT INTO users (id, email, password_hash, role, name, avatar, created_at, updated_at)
VALUES (
  'usr_opencrawl_01',
  'admin@opencrawl.io',
  '1234567890abcdef:350cb3b416cfc3c1ed721fd5cbc0fa763699baf9f0de8d9748ec5b895ae3e708',
  'admin',
  'OpenCrawl Admin',
  NULL,
  datetime('now'),
  datetime('now')
);

-- Link user to organization as owner
INSERT INTO organization_members (id, organization_id, user_id, role, accepted_at)
VALUES (
  'mem_opencrawl_001',
  'org_opencrawl_001',
  'usr_opencrawl_01',
  'owner',
  datetime('now')
);

-- =============================================
-- SAMPLE CONTENT FOR OPENCRAWL
-- =============================================

-- Blog Post
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, created_at, updated_at, published_at) VALUES
('post_oc_001', 'post', 'welcome-to-opencrawl', 'Welcome to OpenCrawl',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Welcome to OpenCrawl - the open-source web scraping and data extraction platform. We are building the future of web data collection."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Our Mission"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"To democratize web scraping by providing powerful, ethical, and accessible tools for everyone."}}]',
'Welcome to OpenCrawl - the open-source web scraping platform.',
'published', 'usr_opencrawl_01', datetime('now'), datetime('now'), datetime('now'));

-- About Page
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, template, menu_order, created_at, updated_at, published_at) VALUES
('page_oc_about', 'page', 'opencrawl-about', 'About OpenCrawl',
'[{"id":"hero","type":"ziro:hero","props":{"title":"About OpenCrawl","subtitle":"Open-source web scraping done right"}},{"id":"p1","type":"ziro:paragraph","props":{"text":"OpenCrawl is an open-source project dedicated to making web data extraction accessible, ethical, and powerful."}}]',
'Learn about OpenCrawl and our mission.',
'published', 'usr_opencrawl_01', 'about', 1, datetime('now'), datetime('now'), datetime('now'));

-- =============================================
-- SITE OPTIONS FOR OPENCRAWL
-- =============================================
-- Note: These would need per-organization settings in a multi-tenant setup
-- For now, adding as reference

-- =============================================
-- FIN DEL SEED OPENCRAWL
-- =============================================
