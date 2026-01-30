
import { D1Database } from '@cloudflare/workers-types';

export interface Env {
    DB: D1Database;
}

export async function seed(db: D1Database) {
    // 1. Create admin user
    const adminPasswordHash = '77d3dad61870495203e291a501fa1e84:b553551c31f6fd5c0eb890dd647873f369c55c6c77abe9f5485a19c10fffc689'; // "admin123"

    await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
        'user-admin-001',
        'admin@ziro.local',
        adminPasswordHash,
        'ZIRO Admin',
        'admin',
        new Date().toISOString(),
        new Date().toISOString()
    ).run();

    // 1.1 Create editor user
    const editorPasswordHash = '24ba41ec0a2c73fe2964bf769745a5a8:7a7208fbfc118f877726af8ee8da0e60fe95bd6703868ee9287d48e7d4eeacad'; // "editor123"

    await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
        'user-editor-001',
        'editor@ziro.local',
        editorPasswordHash,
        'ZIRO Editor',
        'editor',
        new Date().toISOString(),
        new Date().toISOString()
    ).run();

    // 1.2 Create viewer user
    const viewerPasswordHash = '16b19b311fa1ba252bcaf3e4798f137a:2cfee9cd9bc57adec956b04aa7f7f9696b3961cafe6fb241dc7761d30a766b47'; // "viewer123"

    await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
        'user-viewer-001',
        'viewer@ziro.local',
        viewerPasswordHash,
        'ZIRO Viewer',
        'viewer',
        new Date().toISOString(),
        new Date().toISOString()
    ).run();

    // 2. Create Categories (Features, Docs)
    const categories = [
        { id: 'cat-features', name: 'Features', slug: 'features' },
        { id: 'cat-docs', name: 'Documentation', slug: 'docs' },
        { id: 'cat-blog', name: 'Blog', slug: 'blog' },
    ];

    for (const cat of categories) {
        await db.prepare(`
      INSERT INTO terms (id, name, slug, taxonomy)
      VALUES (?, ?, ?, ?)
    `).bind(
            cat.id,
            cat.name,
            cat.slug,
            'category'
        ).run();
    }

    // 3. Create Tags
    const tags = [
        { id: 'tag-edge', name: 'Edge Computing', slug: 'edge' },
        { id: 'tag-performance', name: 'Performance', slug: 'performance' },
        { id: 'tag-dx', name: 'Developer Experience', slug: 'dx' },
    ];

    for (const tag of tags) {
        await db.prepare(`
      INSERT INTO terms (id, name, slug, taxonomy)
      VALUES (?, ?, ?, ?)
    `).bind(
            tag.id,
            tag.name,
            tag.slug,
            'tag'
        ).run();
    }

    // 4. Create Posts (Features)
    const posts = [
        {
            id: 'feat-edge',
            title: 'Edge Native Architecture',
            slug: 'edge-native',
            excerpt: 'Powered by Cloudflare Workers and D1 for global low latency.',
            content: JSON.stringify([
                { type: 'paragraph', content: [{ type: 'text', text: 'ZIRO is built to run on the edge. By leveraging Cloudflare Workers and D1, your content is replicated globally, ensuring the fastest possible load times for your users, no matter where they are.' }] }
            ]),
            categories: ['cat-features'],
            tags: ['tag-edge', 'tag-performance'],
            featuredImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200'
        },
        {
            id: 'feat-headless',
            title: 'Headless Flexibility',
            slug: 'headless-flexibility',
            excerpt: 'Decoupled frontend and backend for maximum flexibility.',
            content: JSON.stringify([
                { type: 'paragraph', content: [{ type: 'text', text: 'Use ZIRO as a pure content API or leverage our SvelteKit starter. The choice is yours. Our API-first approach ensures you can build any frontend you can imagine.' }] }
            ]),
            categories: ['cat-features'],
            tags: ['tag-dx'],
            featuredImage: 'https://images.unsplash.com/photo-1558655146-d09347e0d7a8?w=1200'
        },
        {
            id: 'feat-dx',
            title: 'Superior Developer Experience',
            slug: 'superior-dx',
            excerpt: 'Built with TypeScript, SvelteKit, and modern tools.',
            content: JSON.stringify([
                { type: 'paragraph', content: [{ type: 'text', text: 'We prioritize the developer experience. Full TypeScript support, typed API responses, and a local development environment that mirrors production.' }] }
            ]),
            categories: ['cat-features'],
            tags: ['tag-dx'],
            featuredImage: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200'
        },
        {
            id: 'post-welcome',
            title: 'Welcome to ZIRO',
            slug: 'welcome-to-ziro',
            excerpt: 'The future of content management is here.',
            content: JSON.stringify([
                { type: 'paragraph', content: [{ type: 'text', text: 'Welcome to the ZIRO demo. This site demonstrates the capabilities of the ZIRO CMS. Feel free to explore the admin panel to see how this content is managed.' }] }
            ]),
            categories: ['cat-blog'],
            tags: [],
            featuredImage: 'https://images.unsplash.com/photo-1499750310159-5b9883e73975?w=1200'
        }
    ];

    for (const post of posts) {
        await db.prepare(`
      INSERT INTO posts (
        id, type, slug, title, content, excerpt, status, 
        author_id, featured_image, published_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            post.id,
            'post',
            post.slug,
            post.title,
            post.content,
            post.excerpt,
            'published',
            'user-admin-001',
            post.featuredImage,
            new Date().toISOString(),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Associate categories
        for (const catId of post.categories) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(post.id, catId).run();
        }
        // Associate tags
        for (const tagId of post.tags) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(post.id, tagId).run();
        }
    }

    // 5. Create Site Options
    await db.prepare(`
    INSERT INTO options (key, value)
    VALUES (?, ?)
  `).bind(
        'site_settings',
        JSON.stringify({
            siteName: 'ZIRO CMS',
            tagline: 'The Modern Edge CMS',
            siteUrl: 'http://localhost:3001',
            adminEmail: 'admin@ziro.local',
            timezone: 'UTC',
            dateFormat: 'MMMM d, yyyy',
            timeFormat: 'h:mm a',
            language: 'en',
        })
    ).run();
}
