/**
 * Seed Route (Development Only)
 * Populates database with demo data
 */

import { Hono } from 'hono';
import type { Env } from '@ziro/types';
import { ApiError } from '../middleware/error';
import { hashPassword } from '../middleware/auth';

const seed = new Hono<{ Bindings: Env }>();

/**
 * POST /api/seed
 * Seed the database with demo data (development only)
 */
seed.post('/', async (c) => {
    // Only allow in development
    if (c.env.ENVIRONMENT !== 'development') {
        throw ApiError.forbidden('Seeding is only available in development mode');
    }

    const db = c.env.DB;

    try {
        // Reset login attempts to clear rate limits
        await db.prepare('DELETE FROM login_attempts').run();

        // Calculate hash
        const passwordHash = await hashPassword('admin123');

        // Use batch for better performance
        const statements = [];

        // 1. Users
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO users (id, email, password_hash, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'user-test-admin',
                'test@ziro.local',
                passwordHash,
                'Test Admin',
                'admin',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO users (id, email, password_hash, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'user-demo-001',
                'demo@ziro.local',
                passwordHash,
                'Demo User',
                'viewer',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        // Create Editor User
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO users (id, email, password_hash, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'user-editor-001',
                'editor@ziro.local',
                passwordHash,
                'Editor User',
                'editor',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        // Create ADECRA Admin User
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO users (id, email, password_hash, name, role, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'user-adecra-admin',
                'admin@adecra.org.ar',
                passwordHash,
                'Admin ADECRA',
                'admin',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );



        // 2. Posts
        const posts = [
            {
                id: 'post-001',
                title: 'Welcome to ZIRO CMS',
                slug: 'welcome-to-ziro',
                excerpt: 'Discover the future of content management with ZIRO - a modern CMS built on Cloudflare\'s edge network.',
                content: JSON.stringify([
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Welcome to ZIRO CMS! This is your first blog post. ZIRO is built entirely on Cloudflare\'s edge network, providing unmatched performance and global scalability. With ZIRO, you can create and manage content with a beautiful, minimalist interface that focuses on what matters most - your content.' }]
                    }
                ]),
                status: 'published',
                type: 'post',
                featuredImage: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1200',
            },
            {
                id: 'post-002',
                title: 'Why Edge Computing Matters',
                slug: 'why-edge-computing-matters',
                excerpt: 'Learn how edge computing can dramatically improve your website performance and user experience.',
                content: JSON.stringify([
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Edge computing brings computation closer to users, reducing latency and improving performance. By deploying your application on Cloudflare\'s global network, your content is served from the data center closest to your users, resulting in lightning-fast load times and an exceptional user experience.' }]
                    }
                ]),
                status: 'published',
                type: 'post',
                featuredImage: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200',
            },
            {
                id: 'post-003',
                title: 'Getting Started with Cloudflare',
                slug: 'getting-started-cloudflare',
                excerpt: 'A comprehensive guide to deploying your first application on Cloudflare\'s global network.',
                content: JSON.stringify([
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Cloudflare makes it easy to deploy global applications with their generous free tier. With Workers, Pages, D1, and R2, you can build and scale full-stack applications without worrying about infrastructure. ZIRO leverages all of these services to provide a complete CMS solution that runs entirely on the edge.' }]
                    }
                ]),
                status: 'published',
                type: 'post',
                featuredImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200',
            },
        ];

        // Create Organization
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organizations (id, name, slug, custom_domain, subscription_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'org-demo',
                'Demo Organization',
                'demo',
                'demo.ziro.local',
                'active',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        // Create ADECRA Organization
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organizations (id, name, slug, custom_domain, subscription_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'org-adecra',
                'ADECRA + CEDIM',
                'adecra',
                'adecra.org.ar',
                'active',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        // Create Templates Organization
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organizations (id, name, slug, custom_domain, subscription_status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'org-templates',
                'ZIRO Templates',
                'templates',
                null,
                'active',
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organization_members (id, organization_id, user_id, role, accepted_at)
        VALUES (?, ?, ?, ?, ?)
      `).bind(
                'mem-editor',
                'org-demo',
                'user-editor-001',
                'member',
                new Date().toISOString()
            )
        );

        // Link ADECRA Admin to Org
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organization_members (id, organization_id, user_id, role, accepted_at)
        VALUES (?, ?, ?, ?, ?)
      `).bind(
                'mem-adecra-admin',
                'org-adecra',
                'user-adecra-admin',
                'admin',
                new Date().toISOString()
            )
        );

        // Link Demo User to Org
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO organization_members (id, organization_id, user_id, role, accepted_at)
        VALUES (?, ?, ?, ?, ?)
      `).bind(
                'mem-demo-admin',
                'org-demo',
                'user-demo-001',
                'admin',
                new Date().toISOString()
            )
        );

        // Update User with Org (optional, but good for tenants)
        // Note: The users table might not have org_id directly if it's many-to-many, but usually check schema.
        // Assuming posts need org_id.

        for (const post of posts) {
            statements.push(
                db.prepare(`
            INSERT OR REPLACE INTO posts (
              id, type, slug, title, content, excerpt, status, 
              author_id, organization_id, featured_image, published_at, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).bind(
                    post.id,
                    post.type,
                    post.slug,
                    post.title,
                    post.content,
                    post.excerpt,
                    post.status,
                    'user-test-admin',
                    'org-demo', // Added organization_id
                    post.featuredImage,
                    post.status === 'published' ? new Date().toISOString() : null,
                    new Date().toISOString(),
                    new Date().toISOString()
                )
            );
        }

        // 3. Pages
        statements.push(
            db.prepare(`
        INSERT OR REPLACE INTO posts (
          id, type, slug, title, content, excerpt, status, 
          author_id, organization_id, published_at, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
                'page-001',
                'page',
                'about',
                'About Us',
                JSON.stringify([
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Learn more about ZIRO CMS and our mission to revolutionize content management. We believe in simplicity, performance, and putting power in the hands of content creators without unnecessary complexity.' }]
                    }
                ]),
                'Learn more about ZIRO CMS.',
                'published',
                'user-test-admin',
                'org-demo', // Added organization_id
                new Date().toISOString(),
                new Date().toISOString(),
                new Date().toISOString()
            )
        );

        // 4. Categories
        const categories = [
            { id: 'cat-001', name: 'Tutorial', slug: 'tutorial' },
            { id: 'cat-002', name: 'News', slug: 'news' },
            { id: 'cat-003', name: 'Technology', slug: 'technology' },
        ];

        for (const cat of categories) {
            statements.push(
                db.prepare(`
            INSERT OR REPLACE INTO terms (id, organization_id, name, slug, taxonomy)
            VALUES (?, ?, ?, ?, ?)
          `).bind(
                    cat.id,
                    'org-demo', // Added organization_id
                    cat.name,
                    cat.slug,
                    'category'
                )
            );
        }

        // 5. Tags
        const tags = [
            { id: 'tag-001', name: 'cloudflare', slug: 'cloudflare' },
            { id: 'tag-002', name: 'edge-computing', slug: 'edge-computing' },
            { id: 'tag-003', name: 'cms', slug: 'cms' },
        ];

        for (const tag of tags) {
            statements.push(
                db.prepare(`
            INSERT OR REPLACE INTO terms (id, organization_id, name, slug, taxonomy)
            VALUES (?, ?, ?, ?, ?)
          `).bind(
                    tag.id,
                    'org-demo', // Added organization_id
                    tag.name,
                    tag.slug,
                    'tag'
                )
            );
        }

        // 6. Menus
        const adminMenuItems = [
            { label: 'Dashboard', icon: 'LayoutDashboard', href: '/' },
            { label: 'Posts', icon: 'FileText', href: '/posts', module: 'moduleBlog' },
            { label: 'Pages', icon: 'Files', href: '/pages' },
            { label: 'Media', icon: 'Image', href: '/media' },
            { label: 'Comments', icon: 'MessageSquare', href: '/comments', module: 'moduleBlog' },
            { label: 'Catalog', icon: 'ShoppingBag', href: '/catalog', module: 'moduleCatalog' },
            { label: 'Properties', icon: 'Home', href: '/properties', module: 'moduleProperties' },
            { label: 'Events', icon: 'Calendar', href: '/events', module: 'moduleEvents' },
            { label: 'Forms', icon: 'ClipboardList', href: '/tools/forms' },
            { label: 'Social', icon: 'Share2', href: '/tools/social' },
            { label: 'Users', icon: 'Users', href: '/settings/team', role: 'admin' },
            { label: 'Settings', icon: 'Settings', href: '/settings', role: 'admin' },
        ];

        const orgs = ['org-demo', 'org-adecra', 'org-templates'];

        for (const orgId of orgs) {
            statements.push(
                db.prepare(`
            INSERT OR REPLACE INTO menus (id, organization_id, name, slug, location, items)
            VALUES (?, ?, ?, ?, ?, ?)
          `).bind(
                    `menu-admin-${orgId}`,
                    orgId,
                    'Admin Sidebar',
                    'admin-sidebar',
                    'admin_sidebar',
                    JSON.stringify(adminMenuItems)
                )
            );
        }

        // 7. Relationships (delete first to avoid duplicates)
        statements.push(db.prepare(`DELETE FROM term_relationships`));

        statements.push(db.prepare(`
        INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)
      `).bind('post-001', 'cat-001'));

        statements.push(db.prepare(`
        INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)
      `).bind('post-002', 'cat-003'));

        statements.push(db.prepare(`
        INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)
      `).bind('post-003', 'cat-001'));

        statements.push(db.prepare(`
        INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)
      `).bind('post-001', 'tag-003'));

        statements.push(db.prepare(`
        INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)
      `).bind('post-002', 'tag-001'));









        // Execute batch
        await db.batch(statements);

        return c.json({
            success: true,
            data: {
                message: 'Database seeded successfully',
                users: ['admin@ziro.local (from migration)', 'test@ziro.local', 'demo@ziro.local', 'admin@adecra.org.ar'],
                password: 'admin123',
                note: 'You can now login with these credentials',
            },
        });
    } catch (error: any) {
        console.error('Seed error:', error);

        // Return more detailed error
        return c.json({
            success: false,
            error: {
                code: 'SEED_ERROR',
                message: error.message || 'Failed to seed database',
                details: error.toString(),
            },
        }, 500);
    }
});

export { seed as seedRoutes };
