#!/usr/bin/env node
/**
 * Biblioteca Import Script
 * 
 * Imports WordPress Biblioteca export (NDJSON) to ZIRO database.
 * Generates SQL file for execution with wrangler d1 execute.
 * 
 * Usage:
 *   npx ts-node scripts/import-biblioteca.ts > packages/database/seed-biblioteca.sql
 *   npx wrangler d1 execute ziro-db-prod --remote --file=packages/database/seed-biblioteca.sql --yes
 */

import * as fs from 'fs';
import * as path from 'path';

const EXPORT_DIR = path.join(__dirname, '../user/adecra/biblioteca_export');
const ORG_ID = 'org_adecra';
const AUTHOR_ID = 'usr_admin_001';

interface WPCategory {
    id: number;
    name: string;
    slug: string;
    parent_id: number;
    count: number;
}

interface WPPost {
    id: number;
    title: string;
    slug: string;
    published_at: string;
    content: string;
    categories: string[];
}

// Helper: escape SQL strings
function esc(str: string): string {
    if (!str) return '';
    return str.replace(/'/g, "''").replace(/\\/g, '\\\\');
}

// Helper: generate UUID-like ID
function genId(prefix: string, num: number): string {
    return `${prefix}_${num.toString().padStart(6, '0')}`;
}

// Extract PDF URLs from [pdf-embedder url="..."] shortcodes
function extractPdfUrls(content: string): string[] {
    const regex = /\[pdf-embedder\s+url=\\?"([^"\\]+)\\?"/g;
    const urls: string[] = [];
    let match;
    while ((match = regex.exec(content)) !== null) {
        urls.push(match[1]);
    }
    return urls;
}

// Parse NDJSON file
function parseNdjson<T>(filename: string): T[] {
    const filepath = path.join(EXPORT_DIR, filename);
    const content = fs.readFileSync(filepath, 'utf-8');
    return content.trim().split('\n').filter(Boolean).map(line => JSON.parse(line));
}

// Main import
function main() {
    console.log('-- Biblioteca Import');
    console.log(`-- Generated: ${new Date().toISOString()}`);
    console.log('-- Organization: ' + ORG_ID);
    console.log('');

    // 1. Parse categories
    const categories = parseNdjson<WPCategory>('categories_raw.json');
    const categoryIdMap = new Map<number, string>(); // WP id -> ZIRO id
    const categoryNameMap = new Map<string, string>(); // name -> ZIRO id

    console.log('-- ================================================');
    console.log('-- CATEGORIES (' + categories.length + ')');
    console.log('-- ================================================');
    console.log('');

    // First pass: create all category IDs
    categories.forEach((cat, idx) => {
        const ziroId = genId('term_bib', idx + 1);
        categoryIdMap.set(cat.id, ziroId);
        categoryNameMap.set(cat.name.trim(), ziroId);
    });

    // Second pass: generate SQL with parent references
    categories.forEach((cat, idx) => {
        const ziroId = categoryIdMap.get(cat.id)!;
        const parentId = cat.parent_id > 0 ? categoryIdMap.get(cat.parent_id) : null;

        console.log(`INSERT OR IGNORE INTO terms (id, organization_id, taxonomy, name, slug, description, parent_id, count) VALUES (`);
        console.log(`  '${ziroId}',`);
        console.log(`  '${ORG_ID}',`);
        console.log(`  'biblioteca_category',`);
        console.log(`  '${esc(cat.name.trim())}',`);
        console.log(`  '${esc(cat.slug)}',`);
        console.log(`  NULL,`);
        console.log(`  ${parentId ? `'${parentId}'` : 'NULL'},`);
        console.log(`  ${cat.count}`);
        console.log(`);`);
        console.log('');
    });

    // 2. Parse posts
    const posts = parseNdjson<WPPost>('posts_raw.json');

    console.log('-- ================================================');
    console.log('-- DOCUMENTS (' + posts.length + ')');
    console.log('-- ================================================');
    console.log('');

    const termRelationships: { postId: string; termId: string }[] = [];
    const postMeta: { postId: string; key: string; value: string }[] = [];

    posts.forEach((post, idx) => {
        const ziroId = genId('doc', post.id);
        const publishedAt = post.published_at.replace(' ', 'T') + '.000Z';

        // Extract PDF URLs
        const pdfUrls = extractPdfUrls(post.content);

        // Store PDF URLs as post meta
        if (pdfUrls.length > 0) {
            postMeta.push({
                postId: ziroId,
                key: 'pdf_urls',
                value: JSON.stringify(pdfUrls)
            });
        }

        // Map category names to term IDs
        post.categories.forEach(catName => {
            const termId = categoryNameMap.get(catName.trim());
            if (termId) {
                termRelationships.push({ postId: ziroId, termId });
            }
        });

        // Generate post SQL
        console.log(`INSERT OR IGNORE INTO posts (id, organization_id, type, slug, title, content, excerpt, status, author_id, published_at, created_at, updated_at) VALUES (`);
        console.log(`  '${ziroId}',`);
        console.log(`  '${ORG_ID}',`);
        console.log(`  'document',`);
        console.log(`  '${esc(post.slug)}',`);
        console.log(`  '${esc(post.title)}',`);
        console.log(`  '${esc(post.content)}',`);
        console.log(`  NULL,`);
        console.log(`  'published',`);
        console.log(`  '${AUTHOR_ID}',`);
        console.log(`  '${publishedAt}',`);
        console.log(`  '${publishedAt}',`);
        console.log(`  '${publishedAt}'`);
        console.log(`);`);
        console.log('');
    });

    // 3. Generate post_meta for PDFs
    console.log('-- ================================================');
    console.log('-- POST META (PDF URLs: ' + postMeta.length + ')');
    console.log('-- ================================================');
    console.log('');

    postMeta.forEach((meta, idx) => {
        const metaId = genId('meta_pdf', idx + 1);
        console.log(`INSERT OR IGNORE INTO post_meta (id, organization_id, post_id, key, value) VALUES (`);
        console.log(`  '${metaId}',`);
        console.log(`  '${ORG_ID}',`);
        console.log(`  '${meta.postId}',`);
        console.log(`  '${meta.key}',`);
        console.log(`  '${esc(meta.value)}'`);
        console.log(`);`);
        console.log('');
    });

    // 4. Generate term_relationships
    console.log('-- ================================================');
    console.log('-- TERM RELATIONSHIPS (' + termRelationships.length + ')');
    console.log('-- ================================================');
    console.log('');

    termRelationships.forEach((rel, idx) => {
        console.log(`INSERT OR IGNORE INTO term_relationships (post_id, term_id, term_order) VALUES ('${rel.postId}', '${rel.termId}', 0);`);
    });

    console.log('');
    console.log('-- ================================================');
    console.log('-- IMPORT COMPLETE');
    console.log(`-- Categories: ${categories.length}`);
    console.log(`-- Documents: ${posts.length}`);
    console.log(`-- PDF Meta: ${postMeta.length}`);
    console.log(`-- Relationships: ${termRelationships.length}`);
    console.log('-- ================================================');
}

main();
