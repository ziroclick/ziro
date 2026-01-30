-- =============================================
-- ZIRO CMS - Full Featured Demo Seed
-- Usuario completo con todos los datos de prueba
-- =============================================

-- LIMPIAR DATOS EXISTENTES
DELETE FROM social_posts WHERE 1=1;
DELETE FROM social_accounts WHERE 1=1;
DELETE FROM event_registrations WHERE 1=1;
DELETE FROM event_data WHERE 1=1;
DELETE FROM product_data WHERE 1=1;
DELETE FROM term_relationships WHERE 1=1;
DELETE FROM terms WHERE 1=1;
DELETE FROM post_meta WHERE 1=1;
DELETE FROM posts WHERE 1=1;
DELETE FROM media WHERE 1=1;
DELETE FROM organization_members WHERE 1=1;
DELETE FROM sessions WHERE 1=1;
DELETE FROM users WHERE 1=1;
DELETE FROM organizations WHERE 1=1;

-- =============================================
-- ORGANIZATION
-- =============================================
INSERT INTO organizations (id, name, slug, plan, stripe_customer_id, subscription_status, created_at, updated_at)
VALUES (
  'org_ziro_demo_001',
  'ZIRO Demo Agency',
  'ziro-demo',
  'agency',
  'cus_demo_001',
  'active',
  datetime('now'),
  datetime('now')
);

-- =============================================
-- ADMIN USER
-- Password: demo123 (PBKDF2-SHA256)
-- =============================================
INSERT INTO users (id, email, password_hash, role, name, avatar, created_at, updated_at)
VALUES (
  'usr_demo_admin_01',
  'demo@ziro.app',
  '1234567890abcdef:350cb3b416cfc3c1ed721fd5cbc0fa763699baf9f0de8d9748ec5b895ae3e708',
  'admin',
  'Demo Admin',
  NULL,
  datetime('now'),
  datetime('now')
);

INSERT INTO organization_members (id, organization_id, user_id, role, accepted_at)
VALUES (
  'mem_demo_001',
  'org_ziro_demo_001',
  'usr_demo_admin_01',
  'owner',
  datetime('now')
);

-- =============================================
-- SOCIAL ACCOUNTS (5 platforms)
-- =============================================
INSERT INTO social_accounts (id, user_id, platform, platform_user_id, platform_username, access_token, is_active, created_at, updated_at) VALUES
('soc_instagram_01', 'usr_demo_admin_01', 'instagram', 'ig_123456789', '@ziro.agency', 'encrypted_token_ig', 1, datetime('now'), datetime('now')),
('soc_twitter_01', 'usr_demo_admin_01', 'twitter', 'tw_987654321', '@ziro_cms', 'encrypted_token_tw', 1, datetime('now'), datetime('now')),
('soc_linkedin_01', 'usr_demo_admin_01', 'linkedin', 'li_456789123', 'ziro-cms', 'encrypted_token_li', 1, datetime('now'), datetime('now')),
('soc_facebook_01', 'usr_demo_admin_01', 'facebook', 'fb_111222333', 'zirocms', 'encrypted_token_fb', 1, datetime('now'), datetime('now')),
('soc_tiktok_01', 'usr_demo_admin_01', 'tiktok', 'tt_999888777', '@zirocms', 'encrypted_token_tt', 1, datetime('now'), datetime('now'));

-- =============================================
-- CATEGORIES & TAGS
-- =============================================
INSERT INTO terms (id, taxonomy, name, slug, description, count) VALUES
('cat_tech', 'category', 'Technology', 'technology', 'Tech and innovation', 0),
('cat_marketing', 'category', 'Marketing', 'marketing', 'Marketing tips and strategies', 0),
('cat_tutorial', 'category', 'Tutorials', 'tutorials', 'Step-by-step guides', 0),
('cat_news', 'category', 'News', 'news', 'Latest updates and announcements', 0),
('tag_ai', 'tag', 'AI', 'ai', NULL, 0),
('tag_social', 'tag', 'Social Media', 'social-media', NULL, 0),
('tag_tips', 'tag', 'Tips', 'tips', NULL, 0),
('tag_growth', 'tag', 'Growth', 'growth', NULL, 0),
('prod_cat_service', 'product_cat', 'Services', 'services', 'Professional services', 0),
('prod_cat_template', 'product_cat', 'Templates', 'templates', 'Ready-to-use templates', 0);

-- =============================================
-- BLOG POSTS (6 posts)
-- =============================================
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, created_at, updated_at, published_at) VALUES
('post_001', 'post', 'how-to-grow-instagram-2024', 'How to Grow Your Instagram in 2024', 
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Growing your Instagram presence in 2024 requires a strategic approach that combines consistent posting, authentic engagement, and smart use of AI tools. Here''s our comprehensive guide to help you succeed."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"1. Consistency is Key"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"Post at least 3-5 times per week. Use a content calendar to plan your posts in advance. Tools like ZIRO make this effortless by allowing you to schedule across all platforms."}},{"id":"h2","type":"ziro:heading","props":{"level":2,"text":"2. Leverage AI for Content"}},{"id":"p3","type":"ziro:paragraph","props":{"text":"Use AI-powered tools to adapt your content for each platform. What works on LinkedIn might need adjusting for Instagram''s more visual, casual audience."}}]',
'A complete guide to growing your Instagram following in 2024 with proven strategies.',
'published', 'usr_demo_admin_01', datetime('now', '-10 days'), datetime('now'), datetime('now', '-10 days')),

('post_002', 'post', 'ai-content-creation-guide', 'The Ultimate AI Content Creation Guide',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Artificial Intelligence is revolutionizing how we create content. From writing assistance to image generation, AI tools are becoming indispensable for modern creators."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Understanding AI Tools"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"AI doesn''t replace creativity—it enhances it. Use AI for first drafts, inspiration, and optimization while adding your unique human perspective."}}]',
'Learn how to leverage AI tools for content creation without losing your authentic voice.',
'published', 'usr_demo_admin_01', datetime('now', '-7 days'), datetime('now'), datetime('now', '-7 days')),

('post_003', 'post', 'multi-platform-posting-strategy', 'Master Multi-Platform Posting',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Managing multiple social media platforms doesn''t have to be overwhelming. With the right strategy and tools, you can maintain a strong presence everywhere."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"The ZIRO Approach"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"Write once, publish everywhere. Our AI automatically adapts your content for each platform''s unique audience and format requirements."}}]',
'Strategies for managing content across Instagram, Twitter, LinkedIn, and more.',
'published', 'usr_demo_admin_01', datetime('now', '-5 days'), datetime('now'), datetime('now', '-5 days')),

('post_004', 'post', 'building-personal-brand', 'Building Your Personal Brand Online',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Your personal brand is your most valuable asset in the digital age. Whether you''re an entrepreneur, creator, or professional, a strong personal brand opens doors."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Define Your Unique Value"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"What makes you different? Identify your unique perspective and lean into it. Authenticity resonates more than perfection."}}]',
'A comprehensive guide to establishing and growing your personal brand.',
'published', 'usr_demo_admin_01', datetime('now', '-3 days'), datetime('now'), datetime('now', '-3 days')),

('post_005', 'post', 'content-calendar-secrets', 'Content Calendar Secrets from Top Creators',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Behind every successful content creator is a well-organized content calendar. Here are the secrets that top creators use to stay consistent."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Batch Your Content"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"Create content in batches. Dedicate specific days to filming, writing, and editing. This approach is more efficient than creating content daily."}}]',
'Learn the content calendar strategies used by successful creators.',
'published', 'usr_demo_admin_01', datetime('now', '-1 day'), datetime('now'), datetime('now', '-1 day')),

('post_006', 'post', 'future-of-social-media', 'The Future of Social Media Marketing',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Social media is evolving rapidly. AI, short-form video, and community-driven content are shaping the future of digital marketing."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Trends to Watch"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"AI-powered personalization, authentic creator partnerships, and interactive content will dominate 2024 and beyond."}}]',
'Predictions and trends for social media marketing in the coming years.',
'draft', 'usr_demo_admin_01', datetime('now'), datetime('now'), NULL);

-- Link posts to categories/tags
INSERT INTO term_relationships (post_id, term_id, term_order) VALUES
('post_001', 'cat_marketing', 0),
('post_001', 'tag_social', 0),
('post_001', 'tag_growth', 1),
('post_002', 'cat_tech', 0),
('post_002', 'tag_ai', 0),
('post_003', 'cat_tutorial', 0),
('post_003', 'tag_social', 0),
('post_004', 'cat_marketing', 0),
('post_004', 'tag_tips', 0),
('post_005', 'cat_tutorial', 0),
('post_005', 'tag_tips', 0),
('post_006', 'cat_news', 0),
('post_006', 'tag_social', 0);

-- =============================================
-- PAGES (About, Contact, Services)
-- =============================================
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, template, menu_order, created_at, updated_at, published_at) VALUES
('page_about', 'page', 'about', 'About ZIRO',
'[{"id":"hero","type":"ziro:hero","props":{"title":"About ZIRO","subtitle":"The modern CMS for creators and businesses"}},{"id":"p1","type":"ziro:paragraph","props":{"text":"ZIRO was born from frustration with existing content management solutions. We wanted something fast, flexible, and built for the modern web."}},{"id":"h1","type":"ziro:heading","props":{"level":2,"text":"Our Mission"}},{"id":"p2","type":"ziro:paragraph","props":{"text":"To empower creators and businesses with the tools they need to build, publish, and grow their online presence effortlessly."}}]',
'Learn about ZIRO and our mission to revolutionize content management.',
'published', 'usr_demo_admin_01', 'about', 1, datetime('now'), datetime('now'), datetime('now')),

('page_contact', 'page', 'contact', 'Contact Us',
'[{"id":"hero","type":"ziro:hero","props":{"title":"Get in Touch","subtitle":"We would love to hear from you"}},{"id":"form","type":"ziro:contact-form","props":{"fields":["name","email","message"],"submitText":"Send Message"}}]',
'Contact the ZIRO team for support or inquiries.',
'published', 'usr_demo_admin_01', 'contact', 2, datetime('now'), datetime('now'), datetime('now')),

('page_services', 'page', 'services', 'Our Services',
'[{"id":"hero","type":"ziro:hero","props":{"title":"Services","subtitle":"What we offer"}},{"id":"cards","type":"ziro:services-cards","props":{"layout":"grid","showPrice":true}}]',
'Explore our range of services for creators and businesses.',
'published', 'usr_demo_admin_01', 'services', 3, datetime('now'), datetime('now'), datetime('now'));

-- =============================================
-- EVENTS (5 events)
-- =============================================
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, created_at, updated_at, published_at) VALUES
('event_001', 'event', 'content-creation-masterclass', 'Content Creation Masterclass',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Join us for an intensive 3-hour masterclass on creating compelling content that converts. Learn from industry experts and get hands-on practice."}}]',
'Learn professional content creation techniques from industry experts.',
'published', 'usr_demo_admin_01', datetime('now'), datetime('now'), datetime('now')),

('event_002', 'event', 'social-media-workshop', 'Social Media Strategy Workshop',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"A hands-on workshop covering platform-specific strategies, content calendars, and growth hacking techniques for 2024."}}]',
'Develop your social media strategy with our expert-led workshop.',
'published', 'usr_demo_admin_01', datetime('now'), datetime('now'), datetime('now')),

('event_003', 'event', 'ai-tools-webinar', 'AI Tools for Creators Webinar',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Discover the best AI tools for content creation, from ChatGPT to MidJourney. Free online webinar with Q&A session."}}]',
'Free webinar on leveraging AI for content creation.',
'published', 'usr_demo_admin_01', datetime('now'), datetime('now'), datetime('now')),

('event_004', 'event', 'networking-mixer', 'Creative Professionals Networking Mixer',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Connect with fellow creators, marketers, and entrepreneurs at our monthly networking event. Drinks and appetizers included."}}]',
'Monthly networking event for creative professionals.',
'published', 'usr_demo_admin_01', datetime('now'), datetime('now'), datetime('now')),

('event_005', 'event', 'product-launch-party', 'ZIRO 2.0 Launch Party',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Celebrate the launch of ZIRO 2.0 with exclusive previews, demos, and special announcements. Limited spots available!"}}]',
'Exclusive launch event for ZIRO 2.0.',
'published', 'usr_demo_admin_01', datetime('now'), datetime('now'), datetime('now'));

-- Event data
INSERT INTO event_data (id, post_id, start_date, end_date, all_day, timezone, location_type, location_name, location_city, registration_required, capacity, is_paid, price_min, price_max, currency, created_at, updated_at) VALUES
('evd_001', 'event_001', datetime('now', '+7 days'), datetime('now', '+7 days', '+3 hours'), 0, 'America/New_York', 'hybrid', 'ZIRO HQ', 'New York', 1, 50, 1, 99, 99, 'USD', datetime('now'), datetime('now')),
('evd_002', 'event_002', datetime('now', '+14 days'), datetime('now', '+14 days', '+4 hours'), 0, 'America/Los_Angeles', 'physical', 'WeWork LA', 'Los Angeles', 1, 30, 1, 149, 149, 'USD', datetime('now'), datetime('now')),
('evd_003', 'event_003', datetime('now', '+3 days'), datetime('now', '+3 days', '+1 hour'), 0, 'UTC', 'virtual', 'Zoom', NULL, 1, 500, 0, NULL, NULL, 'USD', datetime('now'), datetime('now')),
('evd_004', 'event_004', datetime('now', '+21 days'), datetime('now', '+21 days', '+3 hours'), 0, 'America/Chicago', 'physical', 'The Rooftop Bar', 'Chicago', 1, 75, 0, NULL, NULL, 'USD', datetime('now'), datetime('now')),
('evd_005', 'event_005', datetime('now', '+30 days'), datetime('now', '+30 days', '+5 hours'), 0, 'America/New_York', 'hybrid', 'Brooklyn Event Space', 'Brooklyn', 1, 200, 0, NULL, NULL, 'USD', datetime('now'), datetime('now'));

-- =============================================
-- PRODUCTS (6 products)
-- =============================================
INSERT INTO posts (id, type, slug, title, content, excerpt, status, author_id, featured_image, created_at, updated_at, published_at) VALUES
('prod_001', 'product', 'social-media-template-pack', 'Social Media Template Pack',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"50+ professionally designed templates for Instagram, Twitter, LinkedIn, and Facebook. Fully editable in Canva or Figma."}}]',
'50+ ready-to-use social media templates for all platforms.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now')),

('prod_002', 'product', 'content-strategy-course', 'Content Strategy Masterclass',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"A comprehensive 8-week online course covering content strategy, creation, distribution, and analytics. Includes 1-on-1 coaching sessions."}}]',
'8-week course on building a winning content strategy.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now')),

('prod_003', 'product', 'brand-identity-package', 'Brand Identity Package',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Complete brand identity design including logo, color palette, typography, and brand guidelines. Perfect for new businesses."}}]',
'Complete brand identity design for your business.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now')),

('prod_004', 'product', 'social-media-audit', 'Social Media Audit',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Comprehensive audit of your social media presence with actionable recommendations. Includes competitor analysis and content strategy roadmap."}}]',
'Full audit of your social media with actionable insights.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now')),

('prod_005', 'product', 'monthly-content-retainer', 'Monthly Content Retainer',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"Monthly content creation service including 20 posts per month, caption writing, hashtag research, and scheduling."}}]',
'Monthly done-for-you content creation service.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now')),

('prod_006', 'product', 'vip-coaching-session', 'VIP 1-on-1 Coaching Session',
'[{"id":"p1","type":"ziro:paragraph","props":{"text":"90-minute intensive coaching session focused on your specific challenges. Includes follow-up action plan and resources."}}]',
'Private coaching session tailored to your needs.',
'published', 'usr_demo_admin_01', NULL, datetime('now'), datetime('now'), datetime('now'));

-- Product data
INSERT INTO product_data (id, post_id, price, sale_price, currency, sku, product_type, virtual, downloadable, stock_status, created_at, updated_at) VALUES
('prd_001', 'prod_001', 4900, 2900, 'USD', 'TMPL-001', 'downloadable', 1, 1, 'instock', datetime('now'), datetime('now')),
('prd_002', 'prod_002', 49700, NULL, 'USD', 'COURSE-001', 'virtual', 1, 0, 'instock', datetime('now'), datetime('now')),
('prd_003', 'prod_003', 149900, NULL, 'USD', 'BRAND-001', 'service', 1, 0, 'instock', datetime('now'), datetime('now')),
('prd_004', 'prod_004', 29900, NULL, 'USD', 'AUDIT-001', 'service', 1, 0, 'instock', datetime('now'), datetime('now')),
('prd_005', 'prod_005', 99900, NULL, 'USD', 'RETAIN-001', 'subscription', 1, 0, 'instock', datetime('now'), datetime('now')),
('prd_006', 'prod_006', 29900, NULL, 'USD', 'COACH-001', 'service', 1, 0, 'instock', datetime('now'), datetime('now'));

-- Link products to categories
INSERT INTO term_relationships (post_id, term_id, term_order) VALUES
('prod_001', 'prod_cat_template', 0),
('prod_002', 'prod_cat_service', 0),
('prod_003', 'prod_cat_service', 0),
('prod_004', 'prod_cat_service', 0),
('prod_005', 'prod_cat_service', 0),
('prod_006', 'prod_cat_service', 0);

-- =============================================
-- SOCIAL POSTS (Scheduled posts for all platforms)
-- =============================================
INSERT INTO social_posts (id, user_id, content, platforms, media_urls, scheduled_at, status, created_at, updated_at) VALUES
('sp_001', 'usr_demo_admin_01', 
'🚀 Big announcement coming soon! We''ve been working on something special for content creators.

Stay tuned... 👀

#ContentCreation #SocialMedia #ComingSoon',
'["instagram","twitter","facebook"]',
'[]',
datetime('now', '+1 day'),
'scheduled',
datetime('now'), datetime('now')),

('sp_002', 'usr_demo_admin_01',
'5 ways AI is changing content creation:

1. Automated first drafts
2. Image generation
3. Video editing
4. Caption optimization
5. Audience insights

Which one are you most excited about? 🤖',
'["twitter","linkedin"]',
'[]',
datetime('now', '+2 days'),
'scheduled',
datetime('now'), datetime('now')),

('sp_003', 'usr_demo_admin_01',
'📚 NEW BLOG POST

"How to Grow Your Instagram in 2024"

We break down the exact strategies that helped us grow from 0 to 10K followers in 3 months.

Read the full guide 👉 Link in bio

#InstagramGrowth #SocialMediaTips #ContentStrategy',
'["instagram","facebook","linkedin"]',
'[]',
datetime('now', '+3 days'),
'scheduled',
datetime('now'), datetime('now')),

('sp_004', 'usr_demo_admin_01',
'Monday motivation:

"The best time to start was yesterday. The second best time is now."

What content are you creating this week? Let us know below! 👇',
'["twitter","instagram","facebook","linkedin"]',
'[]',
datetime('now', '+4 days'),
'scheduled',
datetime('now'), datetime('now')),

('sp_005', 'usr_demo_admin_01',
'🎉 We just hit 50K followers across all platforms!

Thank you to everyone who has been part of this journey. More amazing content coming your way.

To celebrate, we''re giving away 5 FREE social media audits! 

Drop a 🎯 in the comments to enter!',
'["instagram","twitter","facebook"]',
'[]',
datetime('now', '+5 days'),
'scheduled',
datetime('now'), datetime('now')),

('sp_006', 'usr_demo_admin_01',
'Behind the scenes of our content creation process:

→ Monday: Strategy & planning
→ Tuesday: Batch filming
→ Wednesday: Editing & design
→ Thursday: Scheduling across platforms
→ Friday: Engagement & community

What does your week look like?',
'["linkedin","twitter"]',
'[]',
datetime('now', '+6 days'),
'scheduled',
datetime('now'), datetime('now')),

('sp_007', 'usr_demo_admin_01',
'🎓 FREE WEBINAR ALERT!

Join us for "AI Tools for Creators" - a free 1-hour session covering the best AI tools for content creation.

📅 Date: [Next Week]
🕐 Time: 2 PM EST
💻 Platform: Zoom

Limited spots available! Register now 👉 Link in bio',
'["instagram","facebook","linkedin"]',
'[]',
datetime('now', '+7 days'),
'scheduled',
datetime('now'), datetime('now'));

-- Update term counts
UPDATE terms SET count = (SELECT COUNT(*) FROM term_relationships WHERE term_id = terms.id);

-- =============================================
-- OPTIONS (Site settings)
-- =============================================
INSERT OR REPLACE INTO options (key, value, autoload) VALUES
('site_name', '"ZIRO Demo"', 1),
('site_description', '"The modern CMS for creators and businesses"', 1),
('site_url', '"https://demo.ziro.app"', 1),
('admin_email', '"demo@ziro.app"', 1),
('posts_per_page', '10', 1),
('default_post_status', '"draft"', 1),
('timezone', '"America/New_York"', 1),
('date_format', '"MMMM d, yyyy"', 1),
('show_comments', 'true', 1);

-- =============================================
-- FIN DEL SEED
-- =============================================
