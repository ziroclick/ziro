#!/usr/bin/env python3
"""
Biblioteca Import Script

Imports WordPress Biblioteca export (NDJSON) to ZIRO database.
Generates SQL file for execution with wrangler d1 execute.

Usage:
  python3 scripts/import-biblioteca.py > packages/database/seed-biblioteca.sql
  npx wrangler d1 execute ziro-db-prod --remote --file=packages/database/seed-biblioteca.sql --yes
"""

import json
import os
import re
from datetime import datetime

EXPORT_DIR = 'user/adecra/biblioteca_export'
ORG_ID = 'org_adecra'
AUTHOR_ID = 'usr_adecra_admin'


def esc(s):
    """Escape SQL strings"""
    if not s:
        return ''
    return s.replace("'", "''").replace('\\', '\\\\')

def gen_id(prefix, num):
    """Generate ID like prefix_000001"""
    return f"{prefix}_{num:06d}"

def extract_pdf_urls(content):
    """Extract PDF URLs from [pdf-embedder url="..."] shortcodes"""
    # Handle both escaped and unescaped quotes
    pattern = r'\[pdf-embedder\s+url=[\\"]?([^"\\]+)[\\"]?'
    return re.findall(pattern, content)

def parse_ndjson(filename):
    """Parse NDJSON file line by line"""
    filepath = os.path.join(EXPORT_DIR, filename)
    items = []
    with open(filepath, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line:
                # Replace double-escaped backslashes for JSON parsing
                line = line.replace('\\\\', '\\')
                try:
                    items.append(json.loads(line))
                except json.JSONDecodeError as e:
                    print(f"-- WARN: Failed to parse line: {e}", file=__import__('sys').stderr)
    return items

def main():
    print("-- Biblioteca Import")
    print(f"-- Generated: {datetime.now().isoformat()}")
    print(f"-- Organization: {ORG_ID}")
    print()

    # 1. Parse categories
    categories = parse_ndjson('categories_raw.json')
    category_id_map = {}  # WP id -> ZIRO id
    category_name_map = {}  # name -> ZIRO id

    print("-- ================================================")
    print(f"-- CATEGORIES ({len(categories)})")
    print("-- ================================================")
    print()

    # First pass: create all category IDs
    for idx, cat in enumerate(categories, 1):
        ziro_id = gen_id('term_bib', idx)
        category_id_map[cat['id']] = ziro_id
        category_name_map[cat['name'].strip()] = ziro_id

    # Second pass: generate SQL with parent references
    for idx, cat in enumerate(categories, 1):
        ziro_id = category_id_map[cat['id']]
        parent_id = category_id_map.get(cat['parent_id']) if cat['parent_id'] > 0 else None
        
        print(f"INSERT OR IGNORE INTO terms (id, organization_id, taxonomy, name, slug, description, parent_id, count) VALUES (")
        print(f"  '{ziro_id}',")
        print(f"  '{ORG_ID}',")
        print(f"  'biblioteca_category',")
        print(f"  '{esc(cat['name'].strip())}',")
        print(f"  '{esc(cat['slug'])}',")
        print(f"  NULL,")
        parent_val = f"'{parent_id}'" if parent_id else 'NULL'
        print(f"  {parent_val},")

        print(f"  {cat['count']}")
        print(f");")
        print()

    # 2. Parse posts
    posts = parse_ndjson('posts_raw.json')

    print("-- ================================================")
    print(f"-- DOCUMENTS ({len(posts)})")
    print("-- ================================================")
    print()

    term_relationships = []
    post_meta = []

    for post in posts:
        ziro_id = gen_id('doc', post['id'])
        published_at = post['published_at'].replace(' ', 'T') + '.000Z'
        
        # Extract PDF URLs
        pdf_urls = extract_pdf_urls(post.get('content', ''))
        
        # Store PDF URLs as post meta
        if pdf_urls:
            post_meta.append({
                'post_id': ziro_id,
                'key': 'pdf_urls',
                'value': json.dumps(pdf_urls)
            })

        # Map category names to term IDs
        for cat_name in post.get('categories', []):
            term_id = category_name_map.get(cat_name.strip())
            if term_id:
                term_relationships.append({'post_id': ziro_id, 'term_id': term_id})

        # Generate post SQL
        print(f"INSERT OR IGNORE INTO posts (id, organization_id, type, slug, title, content, excerpt, status, author_id, published_at, created_at, updated_at) VALUES (")
        print(f"  '{ziro_id}',")
        print(f"  '{ORG_ID}',")
        print(f"  'document',")
        print(f"  '{esc(post['slug'])}',")
        print(f"  '{esc(post['title'])}',")
        print(f"  '{esc(post.get('content', ''))}',")
        print(f"  NULL,")
        print(f"  'published',")
        print(f"  '{AUTHOR_ID}',")
        print(f"  '{published_at}',")
        print(f"  '{published_at}',")
        print(f"  '{published_at}'")
        print(f");")
        print()

    # 3. Generate post_meta for PDFs
    print("-- ================================================")
    print(f"-- POST META (PDF URLs: {len(post_meta)})")
    print("-- ================================================")
    print()

    for idx, meta in enumerate(post_meta, 1):
        meta_id = gen_id('meta_pdf', idx)
        print(f"INSERT OR IGNORE INTO post_meta (id, organization_id, post_id, key, value) VALUES (")
        print(f"  '{meta_id}',")
        print(f"  '{ORG_ID}',")
        print(f"  '{meta['post_id']}',")
        print(f"  '{meta['key']}',")
        print(f"  '{esc(meta['value'])}'")
        print(f");")
        print()

    # 4. Generate term_relationships
    print("-- ================================================")
    print(f"-- TERM RELATIONSHIPS ({len(term_relationships)})")
    print("-- ================================================")
    print()

    for rel in term_relationships:
        print(f"INSERT OR IGNORE INTO term_relationships (post_id, term_id, term_order) VALUES ('{rel['post_id']}', '{rel['term_id']}', 0);")

    print()
    print("-- ================================================")
    print("-- IMPORT COMPLETE")
    print(f"-- Categories: {len(categories)}")
    print(f"-- Documents: {len(posts)}")
    print(f"-- PDF Meta: {len(post_meta)}")
    print(f"-- Relationships: {len(term_relationships)}")
    print("-- ================================================")

if __name__ == '__main__':
    main()
