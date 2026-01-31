#!/bin/bash
# Start a new sprint

set -e

SPRINT_NAME=${1:-$(date +%Y-%W)}
SPRINT_FILE="/home/dev/Desktop/ziro/.project/SPRINTS/${SPRINT_NAME}.md"

echo "🐺 ZIRO Sprint Start: $SPRINT_NAME"
echo "==================================="

# Create sprint file
mkdir -p /home/dev/Desktop/ziro/.project/SPRINTS

cat > "$SPRINT_FILE" << EOF
# Sprint: $SPRINT_NAME

**Inicio:** $(date -I)  
**Duración:** 2 semanas

## Goal

## Tasks

### Week 1
- [ ] 

### Week 2
- [ ] 

## Definition of Done
- [ ] Tests pasando
- [ ] Feature flags enabled
- [ ] Code review
- [ ] Documentación

## Daily Standup

| Día | Yesterday | Today | Blockers |
|-----|-----------|-------|----------|
| Lun | | | |
| Mar | | | |
| Mié | | | |
| Jue | | | |
| Vie | | | |

## Retrospective

### What went well
- 

### What could improve
- 

### Action items
- 
EOF

echo "✓ Sprint file created: $SPRINT_FILE"

# Update STATE.md
cd /home/dev/Desktop/ziro
sed -i "s/Sprint Actual.*/Sprint Actual: $SPRINT_NAME/" .project/STATE.md

echo "✓ STATE.md updated"
echo ""
echo "✅ Sprint $SPRINT_NAME started!"
echo ""
echo "📝 Edit sprint tasks: $SPRINT_FILE"
echo "📊 View progress: cat .project/STATE.md"
