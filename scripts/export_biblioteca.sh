#!/bin/bash
# Migration script: Export WordPress biblioteca to JSON for ZIRO import
# Usage: ./export_biblioteca.sh

set -e

REMOTE_HOST="192.168.31.111"
REMOTE_USER="root"
DB_NAME="biblioteca"
DB_USER="biblioteca"
DB_PASS='OKR70EHSRX4$3'
OUTPUT_DIR="/home/dev/Desktop/ziro/user/adecra/biblioteca_export"

mkdir -p "$OUTPUT_DIR"

echo "🔄 Exporting posts from WordPress..."

ssh "$REMOTE_USER@$REMOTE_HOST" "mysql -u $DB_USER -p'$DB_PASS' $DB_NAME -N -e \"
SELECT JSON_OBJECT(
  'id', p.ID,
  'title', p.post_title,
  'slug', p.post_name,
  'published_at', p.post_date,
  'content', p.post_content,
  'categories', (
    SELECT JSON_ARRAYAGG(t.name)
    FROM wp_term_relationships tr
    JOIN wp_term_taxonomy tt ON tr.term_taxonomy_id = tt.term_taxonomy_id
    JOIN wp_terms t ON tt.term_id = t.term_id
    WHERE tr.object_id = p.ID AND tt.taxonomy = 'category'
  )
)
FROM wp_posts p
WHERE p.post_status = 'publish' AND p.post_type = 'post'
ORDER BY p.post_date DESC;
\"" > "$OUTPUT_DIR/posts_raw.json"

echo "🔄 Exporting categories..."

ssh "$REMOTE_USER@$REMOTE_HOST" "mysql -u $DB_USER -p'$DB_PASS' $DB_NAME -N -e \"
SELECT JSON_OBJECT(
  'id', t.term_id,
  'name', t.name,
  'slug', t.slug,
  'parent_id', tt.parent,
  'count', tt.count
)
FROM wp_terms t
JOIN wp_term_taxonomy tt ON t.term_id = tt.term_id
WHERE tt.taxonomy = 'category'
ORDER BY tt.count DESC;
\"" > "$OUTPUT_DIR/categories_raw.json"

echo "🔄 Processing JSON..."

# Convert to proper JSON array
cat "$OUTPUT_DIR/posts_raw.json" | jq -s '.' > "$OUTPUT_DIR/posts.json"
cat "$OUTPUT_DIR/categories_raw.json" | jq -s '.' > "$OUTPUT_DIR/categories.json"

# Cleanup
rm "$OUTPUT_DIR/posts_raw.json" "$OUTPUT_DIR/categories_raw.json"

# Count
POSTS=$(jq 'length' "$OUTPUT_DIR/posts.json")
CATS=$(jq 'length' "$OUTPUT_DIR/categories.json")

echo "✅ Export complete!"
echo "   📄 Posts exported: $POSTS"
echo "   📁 Categories exported: $CATS"
echo "   📂 Output directory: $OUTPUT_DIR"
