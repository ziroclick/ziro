#!/bin/bash
# ZIRO Code Indexer - Indexa el proyecto para embeddings (AMPLIADO)
# Uso: ./scripts/index-project.sh

set -e

PROJECT_DIR="/home/dev/Desktop/ziro"
INDEX_FILE="$PROJECT_DIR/.ziro-index/embeddings.json"
M4_URL="http://192.168.31.7:1234/v1"
EMBEDDING_MODEL="text-embedding-nomic-embed-text-v1.5"

echo "🔍 Indexando proyecto ZIRO (ampliado)..."

mkdir -p "$PROJECT_DIR/.ziro-index"

echo '{"files": {}, "meta": {"updated": "'$(date -Iseconds)'", "model": "'$EMBEDDING_MODEL'"}}' > "$INDEX_FILE"

get_embedding() {
    local text="$1"
    curl -s "$M4_URL/embeddings" \
        -H "Content-Type: application/json" \
        -d "{\"model\": \"$EMBEDDING_MODEL\", \"input\": $(echo "$text" | python3 -c 'import sys,json; print(json.dumps(sys.stdin.read()[:4000]))')}" | \
        python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps(d['data'][0]['embedding']))"
}

index_file() {
    local filepath="$1"
    local relpath="$2"
    local type="$3"
    
    content=$(cat "$filepath" 2>/dev/null | head -c 2500 | tr '\n' ' ' | sed 's/"/\\"/g')
    [ -z "$content" ] && return
    
    embedding=$(get_embedding "$content")
    
    local tmp=$(mktemp)
    cat "$INDEX_FILE" | python3 -c "
import sys, json
d = json.load(sys.stdin)
d['files']['$relpath'] = {
    'embedding': $embedding,
    'type': '$type',
    'size': $(wc -c < "$filepath" 2>/dev/null || echo 0)
}
print(json.dumps(d))
" > "$tmp"
    mv "$tmp" "$INDEX_FILE"
}

# 1. Documentos clave
echo "  📄 Documentos..."
for doc in README.md ROADMAP.md ARCHITECTURE.md TRANSLATOR.md; do
    [ -f "$PROJECT_DIR/$doc" ] && index_file "$PROJECT_DIR/$doc" "$doc" "doc"
done

# 2. Packages API (los más importantes)
echo "  📦 Packages API..."
for src_file in \
    packages/api/src/index.ts \
    packages/api/src/adapters/index.ts \
    packages/api/src/adapters/mercadolibre.ts \
    packages/api/src/utils/crypto.ts \
    packages/api/src/schemas/auth.ts \
    packages/api/src/schemas/content.ts \
    packages/api/src/lib/context.ts \
    packages/api/src/lib/response.ts \
    packages/api/src/lib/validate.ts \
    packages/api/src/routes/auth.ts \
    packages/api/src/routes/content.ts; do
    if [ -f "$PROJECT_DIR/$src_file" ]; then
        echo "    - $src_file"
        index_file "$PROJECT_DIR/$src_file" "$src_file" "ts"
    fi
done

# 3. Database
echo "  🗄️ Database..."
for src_file in \
    packages/database/src/index.ts \
    packages/database/src/db.ts \
    packages/database/src/repositories/PostRepository.ts \
    packages/database/src/migrations/*.sql; do
    if [ -f "$PROJECT_DIR/$src_file" ]; then
        echo "    - $src_file"
        index_file "$PROJECT_DIR/$src_file" "$src_file" "ts"
    fi
done

# 4. Types
echo "  📝 Types..."
for src_file in packages/types/src/*.ts; do
    if [ -f "$src_file" ]; then
        relpath="packages/types/src/$(basename "$src_file")"
        echo "    - $relpath"
        index_file "$src_file" "$relpath" "ts"
    fi
done

# 5. Apps web
echo "  🌐 Apps web..."
for src_file in \
    apps/web/src/routes/+page.svelte \
    apps/web/src/lib/components/landing/*.svelte; do
    if [ -f "$PROJECT_DIR/$src_file" ]; then
        echo "    - $src_file"
        index_file "$PROJECT_DIR/$src_file" "$src_file" "svelte"
    fi
done

# 6. Scripts
echo "  ⚙️ Scripts..."
for script in "$PROJECT_DIR/scripts"/*.sh; do
    if [ -f "$script" ]; then
        echo "    - scripts/$(basename "$script")"
        index_file "$script" "scripts/$(basename "$script")" "sh"
    fi
done

echo ""
echo "✅ Índice actualizado: $INDEX_FILE"
echo "📊 Archivos indexados: $(cat "$INDEX_FILE" | python3 -c 'import sys,json; print(len(json.load(sys.stdin)["files"]))')"
echo "📦 Tamaño: $(du -h "$INDEX_FILE" | cut -f1)"
