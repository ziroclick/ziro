/**
 * Seed Script for ZIRO CMS
 * Creates demo data for testing
 */

import { D1Database } from '@cloudflare/workers-types';

// interface Env removed to fix build error

export async function seed(db: D1Database) {
  console.log('🌱 Seeding database...');

  // 1. Create admin user
  const adminPasswordHash = '$2a$10$xQx.MWLhqF5j9qNqd5O7hO8YvQKQ7KvZqJcqYm5rJqNqd5O7hO8Yv'; // "admin123"

  await db.prepare(`
    INSERT INTO users (id, email, passwordHash, name, role, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    'user-admin-001',
    'admin@ziro.local',
    adminPasswordHash,
    'Admin User',
    'admin',
    new Date().toISOString(),
    new Date().toISOString()
  ).run();

  console.log('✅ Created admin user: admin@ziro.local / admin123');

  // 2. Create demo user (viewer role)
  await db.prepare(`
    INSERT INTO users (id, email, passwordHash, name, role, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
    'user-demo-001',
    'demo@ziro.local',
    adminPasswordHash,
    'Demo User',
    'viewer',
    new Date().toISOString(),
    new Date().toISOString()
  ).run();

  console.log('✅ Created demo user: demo@ziro.local / admin123');

  // 3. Create published posts
  const posts = [
    {
      id: 'post-001',
      title: 'Welcome to ZIRO CMS',
      slug: 'welcome-to-ziro',
      excerpt: 'Discover the future of content management with ZIRO - a modern CMS built on Cloudflare\'s edge network.',
      content: JSON.stringify([
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Welcome to ZIRO CMS! This is your first blog post.' }]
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
          content: [{ type: 'text', text: 'Edge computing brings computation closer to users, reducing latency and improving performance.' }]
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
          content: [{ type: 'text', text: 'Cloudflare makes it easy to deploy global applications with their generous free tier.' }]
        }
      ]),
      status: 'published',
      type: 'post',
      featuredImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200',
    },
    {
      id: 'post-004',
      title: 'Draft Post Example',
      slug: 'draft-post-example',
      excerpt: 'This is a draft post that only admins can see.',
      content: JSON.stringify([
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'This post is still being worked on and has not been published yet.' }]
        }
      ]),
      status: 'draft',
      type: 'post',
      featuredImage: null,
    },
  ];

  for (const post of posts) {
    await db.prepare(`
      INSERT INTO posts (
        id, type, slug, title, content, excerpt, status, 
        authorId, featuredImage, publishedAt, createdAt, updatedAt
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      post.id,
      post.type,
      post.slug,
      post.title,
      post.content,
      post.excerpt,
      post.status,
      'user-admin-001',
      post.featuredImage,
      post.status === 'published' ? new Date().toISOString() : null,
      new Date().toISOString(),
      new Date().toISOString()
    ).run();
  }

  console.log(`✅ Created ${posts.length} sample posts`);

  // 4. Create sample pages
  await db.prepare(`
    INSERT INTO posts (
      id, type, slug, title, content, excerpt, status, 
      authorId, publishedAt, createdAt, updatedAt
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    'page-001',
    'page',
    'about',
    'About Us',
    JSON.stringify([
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Learn more about ZIRO CMS and our mission to revolutionize content management.' }]
      }
    ]),
    'Learn more about ZIRO CMS.',
    'published',
    'user-admin-001',
    new Date().toISOString(),
    new Date().toISOString(),
    new Date().toISOString()
  ).run();

  console.log('✅ Created sample pages');

  // 5. Create categories
  const categories = [
    { id: 'cat-001', name: 'Tutorial', slug: 'tutorial' },
    { id: 'cat-002', name: 'News', slug: 'news' },
    { id: 'cat-003', name: 'Technology', slug: 'technology' },
  ];

  for (const cat of categories) {
    await db.prepare(`
      INSERT INTO terms (id, name, slug, taxonomy, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      cat.id,
      cat.name,
      cat.slug,
      'category',
      new Date().toISOString(),
      new Date().toISOString()
    ).run();
  }

  console.log(`✅ Created ${categories.length} categories`);

  // 6. Create tags
  const tags = [
    { id: 'tag-001', name: 'cloudflare', slug: 'cloudflare' },
    { id: 'tag-002', name: 'edge-computing', slug: 'edge-computing' },
    { id: 'tag-003', name: 'cms', slug: 'cms' },
  ];

  for (const tag of tags) {
    await db.prepare(`
      INSERT INTO terms (id, name, slug, taxonomy, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?)
    `).bind(
      tag.id,
      tag.name,
      tag.slug,
      'tag',
      new Date().toISOString(),
      new Date().toISOString()
    ).run();
  }

  console.log(`✅ Created ${tags.length} tags`);

  // 7. Associate posts with categories
  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-001', 'cat-001').run();

  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-002', 'cat-003').run();

  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-003', 'cat-001').run();

  // 8. Associate posts with tags
  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-001', 'tag-003').run();

  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-002', 'tag-001').run();

  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-002', 'tag-002').run();

  await db.prepare(`
    INSERT INTO post_terms (postId, termId)
    VALUES (?, ?)
  `).bind('post-003', 'tag-001').run();

  console.log('✅ Associated posts with categories and tags');

  // 9. Create site options
  await db.prepare(`
    INSERT INTO options (key, value, createdAt, updatedAt)
    VALUES (?, ?, ?, ?)
  `).bind(
    'site_settings',
    JSON.stringify({
      siteName: 'ZIRO CMS Demo',
      tagline: 'The Modern Edge CMS',
      siteUrl: 'http://localhost:3000',
      adminEmail: 'admin@ziro.local',
      timezone: 'America/New_York',
      dateFormat: 'MMMM d, yyyy',
      timeFormat: 'h:mm a',
      language: 'en',
    }),
    new Date().toISOString(),
    new Date().toISOString()
  ).run();

  console.log('✅ Created site settings');

  console.log('\n🎉 Database seeded successfully!\n');
  console.log('📝 Login credentials:');
  console.log('   Admin: admin@ziro.local / admin123');
  console.log('   Demo:  demo@ziro.local / admin123\n');
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('⚠️  This script should be run via wrangler dev console or API endpoint');
  console.log('   Use: POST /api/seed (development only)');
}
