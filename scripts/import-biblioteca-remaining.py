#!/usr/bin/env python3
"""
Biblioteca Remaining Documents Import
Generates compact single-line INSERT statements for remaining documents.
"""

import json
import os
import re
from datetime import datetime

EXPORT_DIR = 'user/adecra/biblioteca_export'
ORG_ID = 'org_adecra'
AUTHOR_ID = 'usr_adecra_admin'
START_FROM = 823  # Skip already imported

def esc(s):
    if not s:
        return ''
    return s.replace("'", "''").replace('\\', '\\\\').replace('\n', '\\n').replace('\r', '\\r')

def gen_id(prefix, num):
    return f"{prefix}_{num:06d}"

def parse_ndjson(filename):
    filepath = os.path.join(EXPORT_DIR, filename)
    items = []
    with open(filepath, 'r', encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if line:
                line = line.replace('\\\\', '\\')
                try:
                    items.append(json.loads(line))
                except:
                    pass
    return items

def main():
    posts = parse_ndjson('posts_raw.json')
    
    print(f"-- Biblioteca Import (remaining {len(posts) - START_FROM} documents)")
    print(f"-- Generated: {datetime.now().isoformat()}")
    print()

    for i, post in enumerate(posts[START_FROM:]):
        ziro_id = gen_id('doc', post['id'])
        published_at = post['published_at'].replace(' ', 'T') + '.000Z'
        
        print(f"INSERT OR IGNORE INTO posts (id, organization_id, type, slug, title, content, excerpt, status, author_id, published_at, created_at, updated_at) VALUES ('{ziro_id}', '{ORG_ID}', 'document', '{esc(post['slug'])}', '{esc(post['title'])}', '{esc(post.get('content', ''))}', NULL, 'published', '{AUTHOR_ID}', '{published_at}', '{published_at}', '{published_at}');")

    print()
    print(f"-- Imported {len(posts) - START_FROM} documents")

if __name__ == '__main__':
    main()
