-- 1. Create ZIRO Organization
INSERT OR IGNORE INTO organizations (id, name, slug, plan, subscription_status, created_at, updated_at)
VALUES ('org-ziro', 'ZIRO Platform', 'ziro', 'agency', 'active', datetime('now'), datetime('now'));

-- 2. Create ZIRO Site (ziro.click)
INSERT OR IGNORE INTO sites (id, organization_id, domain, subdomain, name, theme_config, nav_config, is_active, created_at, updated_at)
VALUES ('site-ziro', 'org-ziro', 'ziro.click', 'ziro', 'ZIRO Home', '{"theme":"dark","favicon":"/favicon.ico"}', '[]', 1, datetime('now'), datetime('now'));

-- 3. Create ZIRO Admin User
INSERT OR IGNORE INTO users (id, email, password_hash, name, role, created_at, updated_at)
VALUES ('admin001', 'admin@ziro.click', '$2a$10$wT.v/././././././././././././././././././.', 'ZIRO Admin', 'admin', datetime('now'), datetime('now'));

-- 4. Link User to Org
INSERT OR IGNORE INTO organization_members (organization_id, user_id, role)
VALUES ('org-ziro', 'admin001', 'admin');

-- 5. Content: ZIRO Home Page (Landing)
INSERT OR IGNORE INTO posts (id, organization_id, type, slug, title, content, excerpt, status, author_id, published_at, created_at, updated_at)
VALUES (
    'page-ziro-home', 
    'org-ziro', 
    'page', 
    'home', 
    'Home', 
    '[
        {
            "id": "hero-1",
            "type": "hero",
            "props": {
                "title": "Build Faster with ZIRO",
                "subtitle": "The Edge-Native CMS for High Performance Sites",
                "ctaText": "Get Started",
                "ctaLink": "/contact",
                "backgroundImage": "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600"
            }
        },
        {
            "id": "features-1",
            "type": "features",
            "props": {
                "title": "Why ZIRO?",
                "features": [
                    {"title": "Edge Native", "description": "Runs on Cloudflare Workers", "icon": "zap"},
                    {"title": "Zero Ops", "description": "No server management", "icon": "server"},
                    {"title": "Global Scale", "description": "Deployed to 300+ cities", "icon": "globe"}
                ]
            }
        },
        {
            "id": "contact-1",
            "type": "contact",
            "props": {
                "title": "Contact Us",
                "email": "hello@ziro.click"
            }
        }
    ]', 
    'ZIRO Landing Page', 
    'published', 
    'admin001', 
    datetime('now'), 
    datetime('now'), 
    datetime('now')
);
