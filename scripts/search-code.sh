#!/bin/bash
# ZIRO Code Search - Busca en el índice de embeddings
# Uso: ./scripts/search-code.sh "query"

set -e

PROJECT_DIR="/home/dev/Desktop/ziro"
INDEX_FILE="$PROJECT_DIR/.ziro-index/embeddings.json"
M4_URL="http://192.168.31.7:1234/v1"
EMBEDDING_MODEL="text-embedding-nomic-embed-text-v1.5"

QUERY="$1"

if [ -z "$QUERY" ]; then
    echo "Usage: ./scripts/search-code.sh \"search query\""
    exit 1
fi

echo "🔍 Buscando: \"$QUERY\""
echo ""

# Verificar que existe el índice
if [ ! -f "$INDEX_FILE" ]; then
    echo "❌ No existe índice. Ejecuta primero: ./scripts/index-project.sh"
    exit 1
fi

# Obtener embedding de la query
echo "  📡 Consultando M4..."
QUERY_EMBEDDING=$(curl -s "$M4_URL/embeddings" \
    -H "Content-Type: application/json" \
    -d "{\"model\": \"$EMBEDDING_MODEL\", \"input\": \"$QUERY\"}" | \
    python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps(d['data'][0]['embedding']))")

# Calcular similaridad y encontrar mejores matches
cat "$INDEX_FILE" | python3 -c "
import sys, json

# Cargar índice
with open('$INDEX_FILE') as f:
    index = json.load(f)

# Cargar embedding de query
query_emb = $QUERY_EMBEDDING

# Función de similaridad coseno
def cosine_similarity(a, b):
    import math
    dot = sum(x*y for x,y in zip(a, b))
    norm_a = math.sqrt(sum(x*x for x in a))
    norm_b = math.sqrt(sum(x*x for x in b))
    return dot / (norm_a * norm_b) if norm_a and norm_b else 0

# Calcular similaridad para cada archivo
results = []
for filepath, data in index['files'].items():
    sim = cosine_similarity(query_emb, data['embedding'])
    results.append((filepath, sim, data['type']))

# Ordenar por similaridad (mayor primero)
results.sort(key=lambda x: x[1], reverse=True)

# Mostrar top 10
print('📊 Top resultados:')
for i, (filepath, sim, ftype) in enumerate(results[:10], 1):
    emoji = {'doc': '📄', 'ts': '📝', 'package': '📦', 'sh': '⚙️', 'svelte': '🎨'}.get(ftype, '📁')
    print(f'  {i}. {emoji} {filepath}')
    print(f'     Similaridad: {sim:.3f}')
    print()
"
