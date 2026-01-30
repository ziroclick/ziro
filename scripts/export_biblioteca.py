#!/usr/bin/env python3
"""
WordPress Biblioteca Export Script
Exports posts and categories from WordPress to JSON for ZIRO migration
"""

import json
import subprocess
import re
import os
from datetime import datetime

# Config
REMOTE_HOST = "192.168.31.111"
REMOTE_USER = "root"
DB_NAME = "biblioteca"
DB_USER = "biblioteca"
DB_PASS = "OKR70EHSRX4$3"
OUTPUT_DIR = "/home/dev/Desktop/ziro/user/adecra/biblioteca_export"

os.makedirs(OUTPUT_DIR, exist_ok=True)

def ssh_mysql(query: str) -> str:
    """Execute MySQL query via SSH"""
    escaped_query = query.replace('"', '\\"').replace('$', '\\$')
    cmd = f'ssh {REMOTE_USER}@{REMOTE_HOST} "mysql -u {DB_USER} -p\'{DB_PASS}\' {DB_NAME} -N -e \\"{escaped_query}\\""'
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"Error: {result.stderr}")
        return ""
    return result.stdout

def extract_pdf_url(content: str) -> str:
    """Extract PDF URL from WordPress content"""
    patterns = [
        r'https?://[^\s"<>]+\.pdf',
        r'src=["\']([^"\']+\.pdf)["\']',
        r'href=["\']([^"\']+\.pdf)["\']'
    ]
    for pattern in patterns:
        match = re.search(pattern, content, re.IGNORECASE)
        if match:
            return match.group(0) if '(' not in match.group(0) else match.group(1)
    return ""

print("🔄 Exporting posts from WordPress...")

# Export posts with categories
posts_query = """
SELECT 
    p.ID,
    p.post_title,
    p.post_name,
    p.post_date,
    p.post_content,
    GROUP_CONCAT(DISTINCT t.name SEPARATOR '|||') as categories,
    GROUP_CONCAT(DISTINCT t.slug SEPARATOR '|||') as category_slugs
FROM wp_posts p
LEFT JOIN wp_term_relationships tr ON p.ID = tr.object_id
LEFT JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id AND tt.taxonomy = 'category'
LEFT JOIN wp_terms t ON tt.term_id = t.term_id
WHERE p.post_status = 'publish' AND p.post_type = 'post'
GROUP BY p.ID
ORDER BY p.post_date DESC
"""

posts_raw = ssh_mysql(posts_query)
posts = []

for line in posts_raw.strip().split('\n'):
    if not line:
        continue
    parts = line.split('\t')
    if len(parts) < 5:
        continue
    
    post_id = parts[0]
    title = parts[1]
    slug = parts[2]
    published_at = parts[3]
    content = parts[4] if len(parts) > 4 else ""
    categories = parts[5].split('|||') if len(parts) > 5 and parts[5] else []
    category_slugs = parts[6].split('|||') if len(parts) > 6 and parts[6] else []
    
    pdf_url = extract_pdf_url(content)
    
    posts.append({
        'id': post_id,
        'title': title,
        'slug': slug,
        'publishedAt': published_at,
        'pdfUrl': pdf_url,
        'categories': categories,
        'categorySlugs': category_slugs,
        'excerpt': content[:200].replace('\n', ' ').replace('\r', '') if content else ""
    })

print(f"   ✓ Found {len(posts)} posts")

print("🔄 Exporting categories...")

categories_query = """
SELECT 
    t.term_id,
    t.name,
    t.slug,
    tt.parent,
    tt.count
FROM wp_terms t
JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id
WHERE tt.taxonomy = 'category'
ORDER BY tt.count DESC
"""

categories_raw = ssh_mysql(categories_query)
categories = []

# Icon mapping
ICONS = {
    'convenios-colectivos': '📋',
    'leyes-y-resoluciones': '⚖️',
    'impositivo-tributario': '💰',
    'pami': '👴',
    'sector-salud': '🏥',
    'material-radioactivo': '☢️',
    'investigaciones-economicas': '📊',
    'legislacion-laboral': '👔',
    'cct-108-75': '📋',
    'cct-122-75': '📋',
    'amap': '📋',
    'amra': '📋',
}

for line in categories_raw.strip().split('\n'):
    if not line:
        continue
    parts = line.split('\t')
    if len(parts) < 5:
        continue
    
    cat_id = parts[0]
    name = parts[1]
    slug = parts[2]
    parent_id = parts[3] if parts[3] != '0' else None
    count = int(parts[4]) if parts[4].isdigit() else 0
    
    categories.append({
        'id': cat_id,
        'name': name,
        'slug': slug,
        'parentId': parent_id,
        'count': count,
        'icon': ICONS.get(slug, '📁')
    })

print(f"   ✓ Found {len(categories)} categories")

# Save to files
with open(f"{OUTPUT_DIR}/posts.json", 'w', encoding='utf-8') as f:
    json.dump(posts, f, ensure_ascii=False, indent=2)

with open(f"{OUTPUT_DIR}/categories.json", 'w', encoding='utf-8') as f:
    json.dump(categories, f, ensure_ascii=False, indent=2)

# Summary
posts_with_pdf = len([p for p in posts if p['pdfUrl']])

print(f"""
✅ Export complete!
   📄 Posts exported: {len(posts)}
   📄 Posts with PDF: {posts_with_pdf}
   📁 Categories exported: {len(categories)}
   📂 Output directory: {OUTPUT_DIR}
""")
