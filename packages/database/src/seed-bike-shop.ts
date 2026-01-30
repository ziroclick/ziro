/**
 * Bike Shop Demo Seed Script
 * Creates demo data for "Ziro Bikes"
 */

import { D1Database } from '@cloudflare/workers-types';

// interface Env removed to fix build error

export async function seed(db: D1Database) {

    // 1. Create admin user
    const adminPasswordHash = '$2a$10$xQx.MWLhqF5j9qNqd5O7hO8YvQKQ7KvZqJcqYm5rJqNqd5O7hO8Yv'; // "admin123"

    await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).bind(
        'user-admin-001',
        'admin@ziro.local',
        adminPasswordHash,
        'Ziro Admin',
        'admin',
        new Date().toISOString(),
        new Date().toISOString()
    ).run();

    // 2. Create Categories
    const categories = [
        { id: 'cat-bikes', name: 'Bikes', slug: 'bikes' },
        { id: 'cat-accessories', name: 'Accessories', slug: 'accessories' },
        { id: 'cat-events', name: 'Events', slug: 'events' },
        { id: 'cat-maintenance', name: 'Maintenance', slug: 'maintenance' },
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
        { id: 'tag-mtb', name: 'Mountain', slug: 'mountain' },
        { id: 'tag-road', name: 'Road', slug: 'road' },
        { id: 'tag-workshop', name: 'Workshop', slug: 'workshop' },
        { id: 'tag-sale', name: 'Sale', slug: 'sale' },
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

    // 4. Create Posts (Blog)
    const posts = [
        {
            id: 'post-welcome',
            title: 'Welcome to Ziro Bikes',
            slug: 'welcome-to-ziro-bikes',
            excerpt: 'Your new local hub for all things cycling. Come visit us for a coffee and a chat about your next adventure.',
            content: JSON.stringify([
                {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'We are thrilled to open our doors to the local cycling community. Whether you are a seasoned pro or just starting out, we have something for everyone.' }]
                }
            ]),
            status: 'published',
            type: 'post',
            featuredImage: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1200',
            categories: ['cat-maintenance'],
            tags: ['tag-workshop']
        },
        {
            id: 'post-trails',
            title: 'Top 5 Trails in the Area',
            slug: 'top-5-trails',
            excerpt: 'Discover the best hidden gems for mountain biking right in our backyard.',
            content: JSON.stringify([
                {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'From the technical descents of Rocky Ridge to the flowing singletrack of Whispering Pines, here are our favorite local rides.' }]
                }
            ]),
            status: 'published',
            type: 'post',
            featuredImage: 'https://images.unsplash.com/photo-1544191696-102dbdaeeaa0?w=1200',
            categories: ['cat-bikes'],
            tags: ['tag-mtb']
        },
        {
            id: 'post-winter',
            title: 'Winter Maintenance Tips',
            slug: 'winter-maintenance-tips',
            excerpt: 'Keep your bike running smooth through the grit and grime of winter.',
            content: JSON.stringify([
                {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Winter can be tough on your drivetrain. Regular cleaning and lubrication are key to preventing premature wear.' }]
                }
            ]),
            status: 'published',
            type: 'post',
            featuredImage: 'https://images.unsplash.com/photo-1626246430366-2678c1873099?w=1200',
            categories: ['cat-maintenance'],
            tags: ['tag-workshop']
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
            post.type,
            post.slug,
            post.title,
            post.content,
            post.excerpt,
            post.status,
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

    // 5. Create Events
    const events = [
        {
            id: 'evt-sunday-ride',
            title: 'Weekly Sunday Group Ride',
            slug: 'sunday-group-ride',
            excerpt: 'Join us for a casual 40km road ride. Coffee afterwards!',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Meet at the shop at 8:00 AM. No drop policy. All levels welcome.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=1200',
            startDate: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days from now
            endDate: new Date(Date.now() + 86400000 * 2 + 7200000).toISOString(), // +2 hours
            locationType: 'physical',
            locationName: 'Ziro Bikes Shop',
            locationAddress: '123 Main St',
            categories: ['cat-events'],
            tags: ['tag-road']
        },
        {
            id: 'evt-workshop',
            title: 'Basic Bike Maintenance Workshop',
            slug: 'basic-maintenance-workshop',
            excerpt: 'Learn how to fix a flat, adjust your gears, and keep your bike running smooth.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Hands-on workshop. Bring your own bike!' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1586104139863-794c61c59467?w=1200',
            startDate: new Date(Date.now() + 86400000 * 7).toISOString(), // 7 days from now
            endDate: new Date(Date.now() + 86400000 * 7 + 10800000).toISOString(), // +3 hours
            locationType: 'physical',
            locationName: 'Ziro Bikes Workshop',
            isPaid: true,
            priceMin: 25,
            currency: 'USD',
            capacity: 10,
            categories: ['cat-events', 'cat-maintenance'],
            tags: ['tag-workshop']
        }
    ];

    for (const evt of events) {
        // Create Post entry
        await db.prepare(`
      INSERT INTO posts (
        id, type, slug, title, content, excerpt, status, 
        author_id, featured_image, published_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            evt.id,
            'event',
            evt.slug,
            evt.title,
            evt.content,
            evt.excerpt,
            'published',
            'user-admin-001',
            evt.featuredImage,
            new Date().toISOString(),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Create Event Data
        await db.prepare(`
        INSERT INTO event_data (
          id, post_id, start_date, end_date, all_day, timezone, 
          location_type, location_name, location_address,
          is_paid, price_min, currency, capacity,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
            evt.id + '-data',
            evt.id,
            evt.startDate,
            evt.endDate,
            0, 'UTC',
            evt.locationType, evt.locationName, evt.locationAddress ?? null,
            evt.isPaid ? 1 : 0, evt.priceMin ?? null, evt.currency ?? 'USD', evt.capacity ?? null,
            new Date().toISOString(), new Date().toISOString()
        ).run();

        // Associate categories
        for (const catId of evt.categories) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(evt.id, catId).run();
        }
        // Associate tags
        for (const tagId of evt.tags) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(evt.id, tagId).run();
        }
    }

    // 6. Create Products
    const products = [
        {
            id: 'prod-mtb',
            title: 'TrailBlazer 3000',
            slug: 'trailblazer-3000',
            excerpt: 'The ultimate trail machine. Full suspension, carbon frame.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Conquer any terrain with the TrailBlazer 3000.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=1200',
            price: 2499,
            stockQuantity: 5,
            categories: ['cat-bikes'],
            tags: ['tag-mtb']
        },
        {
            id: 'prod-road',
            title: 'SpeedDemon Road Bike',
            slug: 'speeddemon-road',
            excerpt: 'Aerodynamic, lightweight, and fast. Built for speed.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Leave the competition in the dust.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1485965120184-e224f7a1d7f6?w=1200',
            price: 1899,
            salePrice: 1699,
            stockQuantity: 3,
            categories: ['cat-bikes'],
            tags: ['tag-road', 'tag-sale']
        },
        {
            id: 'prod-helmet',
            title: 'Ziro Pro Helmet',
            slug: 'ziro-pro-helmet',
            excerpt: 'Safety meets style. MIPS technology included.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Protect your head without compromising on ventilation.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1557803175-298c8603ef56?w=1200',
            price: 120,
            stockQuantity: 20,
            categories: ['cat-accessories'],
            tags: ['tag-road', 'tag-mtb']
        },
        {
            id: 'prod-kit',
            title: 'Essential Repair Kit',
            slug: 'essential-repair-kit',
            excerpt: 'Everything you need to fix a flat on the go.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Includes pump, tire levers, patch kit, and multi-tool.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1586104139863-794c61c59467?w=1200',
            price: 45,
            stockQuantity: 50,
            categories: ['cat-accessories'],
            tags: ['tag-workshop']
        }
    ];

    for (const prod of products) {
        // Create Post entry
        await db.prepare(`
      INSERT INTO posts (
        id, type, slug, title, content, excerpt, status, 
        author_id, featured_image, published_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
            prod.id,
            'product',
            prod.slug,
            prod.title,
            prod.content,
            prod.excerpt,
            'published',
            'user-admin-001',
            prod.featuredImage,
            new Date().toISOString(),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Create Product Data
        await db.prepare(`
        INSERT INTO product_data (
          id, post_id, price, sale_price, currency, 
          manage_stock, stock_quantity, stock_status,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
            prod.id + '-data',
            prod.id,
            prod.price,
            prod.salePrice ?? null,
            'USD',
            1,
            prod.stockQuantity,
            prod.stockQuantity > 0 ? 'instock' : 'outofstock',
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Associate categories
        for (const catId of prod.categories) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(prod.id, catId).run();
        }
        // Associate tags
        for (const tagId of prod.tags) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(prod.id, tagId).run();
        }
    }

    // 7. Create Site Options
    await db.prepare(`
    INSERT INTO options (key, value)
    VALUES (?, ?)
  `).bind(
        'site_settings',
        JSON.stringify({
            siteName: 'Ziro Bikes',
            tagline: 'Ride Your Way',
            siteUrl: 'http://localhost:3001',
            adminEmail: 'admin@ziro.local',
            timezone: 'America/New_York',
            dateFormat: 'MMMM d, yyyy',
            timeFormat: 'h:mm a',
            language: 'en',
        })
    ).run();
}

// CLI execution
if (import.meta.url === `file://${process.argv[1]}`) {
    console.log('⚠️  This script should be run via wrangler dev console or API endpoint');
}
