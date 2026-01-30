
import { D1Database } from '@cloudflare/workers-types';

export interface Env {
    DB: D1Database;
}

export async function seed(db: D1Database) {
    // 1. Ensure basic users exist (re-run logic from seed-ziro mostly safe if ID conflict handled by SQL gen mock? No, mock blindly outputs INSERT)
    // So we should assume clean slate or use different IDs.
    // Let's assume this is a FRESH seed for the "Properties" demo.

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

    // 2. Create Agent user
    // Reuse 'editor' password hash for agent
    const agentPasswordHash = '24ba41ec0a2c73fe2964bf769745a5a8:7a7208fbfc118f877726af8ee8da0e60fe95bd6703868ee9287d48e7d4eeacad'; // "editor123"

    await db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(
        'user-agent-001',
        'agent@ziro.local',
        agentPasswordHash,
        'Top Agent',
        'author', // Agents are authors? Or editors? Let's use author to test permission limits.
        new Date().toISOString(),
        new Date().toISOString()
    ).run();


    // 3. Create Property Categories/Types
    const categories = [
        { id: 'cat-residential', name: 'Residential', slug: 'residential' },
        { id: 'cat-commercial', name: 'Commercial', slug: 'commercial' },
        { id: 'cat-luxury', name: 'Luxury', slug: 'luxury' },
    ];

    for (const cat of categories) {
        await db.prepare(`
        INSERT INTO terms (id, name, slug, taxonomy) VALUES (?, ?, ?, ?)
        `).bind(cat.id, cat.name, cat.slug, 'property_cat').run();
    }

    // 4. Create Properties
    const properties = [
        {
            id: 'prop-001',
            title: 'Modern Beachfront Villa',
            slug: 'modern-beachfront-villa',
            excerpt: 'Stunning 5-bedroom villa with direct beach access.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Experience luxury living in this architectural masterpiece.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200',
            price: 2500000,
            location: 'Malibu, CA',
            type: 'residential',
            status: 'for-sale',
            bedrooms: 5,
            bathrooms: 4.5,
            area: 4500,
            features: ['Pool', 'Ocean View', 'Smart Home', 'Garage'],
            scope: ['cat-residential', 'cat-luxury']
        },
        {
            id: 'prop-002',
            title: 'Downtown Loft',
            slug: 'downtown-loft',
            excerpt: 'Industrial chic loft in the heart of the city.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Open plan living with soaring ceilings and exposed brick.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200',
            price: 850000,
            location: 'New York, NY',
            type: 'residential',
            status: 'for-sale',
            bedrooms: 2,
            bathrooms: 2,
            area: 1200,
            features: ['Exposed Brick', 'Roof Deck', 'Gym'],
            scope: ['cat-residential']
        },
        {
            id: 'prop-003',
            title: 'Prime Retail Space',
            slug: 'prime-retail-space',
            excerpt: 'High visibility location on Main Street.',
            content: JSON.stringify([{ type: 'paragraph', content: [{ type: 'text', text: 'Perfect for a boutique or cafe.' }] }]),
            featuredImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200',
            price: 1200000,
            location: 'Chicago, IL',
            type: 'commercial',
            status: 'for-sale',
            bedrooms: 0,
            bathrooms: 2,
            area: 2500,
            features: ['High Foot Traffic', 'Large Windows'],
            scope: ['cat-commercial']
        }
    ];

    for (const prop of properties) {
        // Post
        await db.prepare(`
        INSERT INTO posts (
            id, type, slug, title, content, excerpt, status, 
            author_id, featured_image, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            prop.id,
            'property', // type
            prop.slug,
            prop.title,
            prop.content,
            prop.excerpt,
            'published',
            'user-agent-001',
            prop.featuredImage,
            new Date().toISOString(),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Property Data
        await db.prepare(`
        INSERT INTO property_data (
            id, post_id, price, location, type, status, 
            bedrooms, bathrooms, area, features, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
            prop.id + '-data',
            prop.id,
            prop.price,
            prop.location,
            prop.type,
            prop.status,
            prop.bedrooms,
            prop.bathrooms,
            prop.area,
            JSON.stringify(prop.features),
            new Date().toISOString(),
            new Date().toISOString()
        ).run();

        // Terms
        for (const catId of prop.scope) {
            await db.prepare(`INSERT INTO term_relationships (post_id, term_id) VALUES (?, ?)`).bind(prop.id, catId).run();
        }
    }
}
