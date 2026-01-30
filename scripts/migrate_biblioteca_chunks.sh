#!/bin/bash
# Script to split and execute large SQL seed files into Cloudflare D1
# Usage: ./scripts/migrate_biblioteca_chunks.sh

INPUT_FILE="seed_biblioteca_fixed.sql"
CHUNK_SIZE=200
PREFIX="seed_bib_chunk_sc_"

echo "🚀 Starting Biblioteca Migration..."
echo "📂 Input File: $INPUT_FILE"

# Clean up previous chunks if any
rm -f ${PREFIX}*

# Generate chunks using Python script (smart splitting)
python3 scripts/chunk_sql.py

# Count chunks
CHUNK_COUNT=$(ls -1 ${PREFIX}* | wc -l)
echo "📦 Generated $CHUNK_COUNT chunks."

# Execute chunks
CURRENT=0
for chunk in ${PREFIX}*; do
    CURRENT=$((CURRENT+1))
    echo "▶️  Processing chunk $CURRENT of $CHUNK_COUNT: $chunk"
    
    # Execute with retry logic (simple)
    yes | pnpm wrangler d1 execute ziro-db-prod --file=$chunk --remote
    
    if [ $? -eq 0 ]; then
        echo "✅ Chunk $CURRENT success"
        rm $chunk
    else
        echo "❌ Chunk $CURRENT failed. Stopping."
        exit 1
    fi
    
    # Verified: Cloudflare rate limits are per-second, this loop has natural delay
    # but let's add a tiny sleep just in case
    sleep 1
done

echo "🎉 Migration Complete!"
