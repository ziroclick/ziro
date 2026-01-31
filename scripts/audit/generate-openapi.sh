#!/bin/bash
# Generate OpenAPI specs from routes

OUTPUT_DIR="/home/dev/Desktop/ziro/scripts/audit/output"
mkdir -p "$OUTPUT_DIR"

echo "=== Generando OpenAPI Specs ==="

# Generate from ZIRO routes
echo '{
  "openapi": "3.1.0",
  "info": {
    "title": "ZIRO API v2",
    "version": "2.0.0"
  },
  "paths": {' > "$OUTPUT_DIR/ziro-openapi.json"

find /home/dev/Desktop/ziro/packages/api/src/routes -name "*.ts" 2>/dev/null | while read route_file; do
  route_name=$(basename "$route_file" .ts)
  # Extract HTTP methods and paths (simplified)
  methods=$(grep -oP "app\.(get|post|put|patch|delete)\s*\(\s*['\"]\/api\/[^\"']+['\"]" "$route_file" 2>/dev/null | head -5)
  if [ -n "$methods" ]; then
    echo "  Processing: $route_name"
  fi
done

# Add paths manually for main routes
ls /home/dev/Desktop/ziro/packages/api/src/routes/*.ts 2>/dev/null | while read f; do
  name=$(basename "$f" .ts)
  echo '    "/api/'$name'": {
      "get": { "summary": "'$name' endpoint" },
      "post": { "summary": "Create '$name'" }
    },' >> "$OUTPUT_DIR/ziro-openapi.json"
done

# Close JSON
echo '  }
}' >> "$OUTPUT_DIR/ziro-openapi.json"

# ZIRO-B simple
cat > "$OUTPUT_DIR/ziro-b-openapi.json" << 'EOF'
{
  "openapi": "3.1.0",
  "info": {
    "title": "ZIRO API v2 (B)",
    "version": "2.0.0"
  },
  "paths": {
    "/": { "get": { "summary": "Health check" } },
    "/api/auth/magic-link": { "post": { "summary": "Request magic link" } },
    "/api/auth/verify": { "post": { "summary": "Verify magic link" } },
    "/api/content/:typeSlug": { 
      "get": { "summary": "List content by type" },
      "post": { "summary": "Create content" }
    },
    "/api/content/:typeSlug/:entrySlug": {
      "get": { "summary": "Get content by slug" }
    },
    "/api/components": { "get": { "summary": "List components" } }
  }
}
EOF

echo ""
echo "=== Generated Files ==="
ls -la "$OUTPUT_DIR"/*openapi*.json
echo ""
echo "Endpoints ZIRO: $(grep -c '/api/' $OUTPUT_DIR/ziro-openapi.json 2>/dev/null || echo 'N/A')"
echo "Endpoints ZIRO-B: $(grep -c '/api/' $OUTPUT_DIR/ziro-b-openapi.json)"
