#!/bin/bash
# ZIRO Merge Audit Script

OUTPUT_DIR="/home/dev/Desktop/ziro/scripts/audit/output"
mkdir -p "$OUTPUT_DIR"

echo "{"
echo '  "audit_date": "'$(date -Iseconds)'",'
echo '  "ziro": {'

# ZIRO stats
ZIRO_LINES=$(find /home/dev/Desktop/ziro/packages -name "*.ts" -o -name "*.tsx" 2>/dev/null | xargs wc -l 2>/dev/null | tail -1)
ZIRO_FILES=$(find /home/dev/Desktop/ziro/packages -name "*.ts" -o -name "*.tsx" 2>/dev/null | wc -l)
ZIRO_API_ROUTES=$(ls /home/dev/Desktop/ziro/packages/api/src/routes/ 2>/dev/null | wc -l)

echo '    "total_files": '$ZIRO_FILES','
echo '    "total_lines": '$ZIRO_LINES','
echo '    "api_routes": '$ZIRO_API_ROUTES','
echo '    "packages": {'

for pkg in api database types automation mobile qa-framework subdomain-router; do
  if [ -d "/home/dev/Desktop/ziro/packages/$pkg" ]; then
    files=$(find "/home/dev/Desktop/ziro/packages/$pkg" -name "*.ts" 2>/dev/null | wc -l)
    lines=$(find "/home/dev/Desktop/ziro/packages/$pkg" -name "*.ts" 2>/dev/null | xargs wc -l 2>/dev/null | tail -1)
    echo '      "'$pkg'": { "files": '$files', "lines": '$lines' },' | sed 's/,$//'
  fi
done

echo '    }'
echo '  },'

echo '  "ziro_b": {'

# ZIRO-B stats
ZIROB_LINES=$(find /home/dev/Desktop/ziro-b/packages -name "*.ts" -o -name "*.tsx" 2>/dev/null | xargs wc -l 2>/dev/null | tail -1)
ZIROB_FILES=$(find /home/dev/Desktop/ziro-b/packages -name "*.ts" -o -name "*.tsx" 2>/dev/null | wc -l)

echo '    "total_files": '$ZIROB_FILES','
echo '    "total_lines": '$ZIROB_LINES','
echo '    "packages": {'

for pkg in database shared; do
  if [ -d "/home/dev/Desktop/ziro-b/packages/$pkg" ]; then
    files=$(find "/home/dev/Desktop/ziro-b/packages/$pkg" -name "*.ts" 2>/dev/null | wc -l)
    lines=$(find "/home/dev/Desktop/ziro-b/packages/$pkg" -name "*.ts" 2>/dev/null | xargs wc -l 2>/dev/null | tail -1)
    echo '      "'$pkg'": { "files": '$files', "lines": '$lines' },' | sed 's/,$//'
  fi
done

echo '    }'
echo '  },'

echo '  "comparison": {'
echo '    "size_ratio": "'$(echo "scale=2; $ZIRO_LINES / $ZIROB_LINES" | bc 2>/dev/null || echo "N/A")'x",'
echo '    "files_ratio": "'$(echo "scale=2; $ZIRO_FILES / $ZIROB_FILES" | bc 2>/dev/null || echo "N/A")'x"'
echo '  }'
echo "}"
