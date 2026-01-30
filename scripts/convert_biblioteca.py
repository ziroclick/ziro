#!/usr/bin/env python3
"""
Convert WordPress TSV exports to JSON for ZIRO biblioteca
"""

import json
import os
from collections import defaultdict

EXPORT_DIR = "/home/dev/Desktop/ziro/user/adecra/biblioteca_export"
OUTPUT_DIR = "/home/dev/Desktop/ziro/apps/web/src/lib/data/biblioteca"

os.makedirs(OUTPUT_DIR, exist_ok=True)

# Icon mapping
ICONS = {
    'convenios-colectivos': {'icon': '📋', 'color': 'blue'},
    'leyes-y-resoluciones': {'icon': '⚖️', 'color': 'purple'},
    'impositivo-tributario': {'icon': '💰', 'color': 'green'},
    'pami': {'icon': '👴', 'color': 'orange'},
    'sector-salud': {'icon': '🏥', 'color': 'cyan'},
    'material-radioactivo': {'icon': '☢️', 'color': 'yellow'},
    'investigaciones-economicas': {'icon': '📊', 'color': 'indigo'},
    'legislacion-laboral': {'icon': '👔', 'color': 'slate'},
    'cct-108-75': {'icon': '📋', 'color': 'blue'},
    'cct-122-75': {'icon': '📋', 'color': 'blue'},
    'amap': {'icon': '📋', 'color': 'blue'},
    'amra': {'icon': '📋', 'color': 'blue'},
    'organismos-de-contralor': {'icon': '🏛️', 'color': 'gray'},
    'otros': {'icon': '📁', 'color': 'gray'},
}

# Load post-category relationships
post_categories = defaultdict(list)
with open(f"{EXPORT_DIR}/post_categories.tsv", 'r', encoding='utf-8') as f:
    for line in f:
        parts = line.strip().split('\t')
        if len(parts) >= 2:
            post_id = parts[0]
            category = parts[1]
            post_categories[post_id].append(category)

print(f"Loaded {len(post_categories)} post-category relationships")

# Load categories
categories = []
with open(f"{EXPORT_DIR}/categories.tsv", 'r', encoding='utf-8') as f:
    for line in f:
        parts = line.strip().split('\t')
        if len(parts) >= 5:
            slug = parts[2]
            icon_data = ICONS.get(slug, {'icon': '📁', 'color': 'gray'})
            categories.append({
                'id': parts[0],
                'name': parts[1],
                'slug': slug,
                'parentId': parts[3] if parts[3] != '0' else None,
                'count': int(parts[4]) if parts[4].isdigit() else 0,
                'icon': icon_data['icon'],
                'color': icon_data['color']
            })

print(f"Loaded {len(categories)} categories")

# Load posts
posts = []
with open(f"{EXPORT_DIR}/posts_basic.tsv", 'r', encoding='utf-8') as f:
    for line in f:
        parts = line.strip().split('\t')
        if len(parts) >= 4:
            post_id = parts[0]
            cats = post_categories.get(post_id, [])
            posts.append({
                'id': post_id,
                'title': parts[1],
                'slug': parts[2],
                'publishedAt': parts[3],
                'categories': cats,
                # PDF URL will be the original WordPress URL for now
                'pdfUrl': f"https://biblioteca.adecra.org.ar/{parts[2]}/"
            })

print(f"Loaded {len(posts)} posts")

# Save JSON files
with open(f"{OUTPUT_DIR}/posts.json", 'w', encoding='utf-8') as f:
    json.dump(posts, f, ensure_ascii=False, indent=2)

with open(f"{OUTPUT_DIR}/categories.json", 'w', encoding='utf-8') as f:
    json.dump(categories, f, ensure_ascii=False, indent=2)

# Create TypeScript data files - use undefined instead of null
categories_for_ts = []
for cat in categories:
    cat_copy = cat.copy()
    if cat_copy.get('parentId') is None:
        del cat_copy['parentId']  # Remove null values, let TS use undefined
    categories_for_ts.append(cat_copy)

ts_categories = f'''// Auto-generated from WordPress export
import type {{ BibliotecaCategory }} from '$lib/types/biblioteca';

export const categories: BibliotecaCategory[] = {json.dumps(categories_for_ts, ensure_ascii=False, indent=2)};

export const topCategories = categories.filter(c => !c.parentId).slice(0, 8);
'''


with open(f"{OUTPUT_DIR}/categories.ts", 'w', encoding='utf-8') as f:
    f.write(ts_categories)

# Create recent posts data
recent_posts = posts[:20]
ts_recent = f'''// Auto-generated from WordPress export
import type {{ BibliotecaDocument }} from '$lib/types/biblioteca';

export const recentPosts: BibliotecaDocument[] = {json.dumps(recent_posts, ensure_ascii=False, indent=2)};
'''

with open(f"{OUTPUT_DIR}/recent.ts", 'w', encoding='utf-8') as f:
    f.write(ts_recent)

print(f"""
✅ Conversion complete!
   📄 Posts: {len(posts)}
   📁 Categories: {len(categories)}
   📂 Output: {OUTPUT_DIR}
   
Generated files:
   - posts.json
   - categories.json
   - categories.ts
   - recent.ts
""")
