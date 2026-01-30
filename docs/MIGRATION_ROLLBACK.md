# Database Migration Rollback Procedures

## Overview

D1 migrations are **one-way only** and cannot be automatically rolled back. This document provides manual rollback procedures and disaster recovery steps.

---

## Pre-Migration Checklist

Before applying ANY migration to production:

1. ✅ **Create Backup**
   ```bash
   # Export full database
   wrangler d1 execute ziro-db-prod --remote --command ".dump" > backup-$(date +%Y%m%d-%H%M%S).sql
   ```

2. ✅ **Test on Staging**
   ```bash
   wrangler d1 migrations apply ziro-db-staging --remote
   ```

3. ✅ **Verify Migration File**
   - Check for DROP statements
   - Verify column types
   - Test with sample data

4. ✅ **Document Rollback Steps** (below)

---

## Automatic Backup Before Migration

Add this to your deployment workflow:

```bash
#!/bin/bash
# pre-migration-backup.sh

DB_NAME="ziro-db-prod"
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d-%H%M%S)

mkdir -p $BACKUP_DIR

echo "Creating pre-migration backup..."
wrangler d1 execute $DB_NAME --remote --command ".dump" > $BACKUP_DIR/pre-migration-$TIMESTAMP.sql

echo "Backup saved to: $BACKUP_DIR/pre-migration-$TIMESTAMP.sql"
echo "Keep this file until migration is verified!"
```

---

## Rollback Procedures by Migration

### Migration 0021: improve_content_translations

**What it does**: Drops and recreates `content_translations` table with new schema

**Rollback Steps**:
```sql
-- 1. Restore old schema
DROP TABLE IF EXISTS content_translations;

CREATE TABLE content_translations (
  id TEXT PRIMARY KEY,
  content_id TEXT NOT NULL,
  locale TEXT NOT NULL,
  title TEXT,
  content TEXT,
  excerpt TEXT,
  slug TEXT,
  seo_title TEXT,
  seo_description TEXT,
  translated_by TEXT DEFAULT 'ai',
  quality_score REAL,
  is_published INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(content_id, locale)
);

-- 2. Restore indexes
CREATE INDEX IF NOT EXISTS idx_content_translations_content ON content_translations(content_id);
CREATE INDEX IF NOT EXISTS idx_content_translations_locale ON content_translations(locale);

-- 3. Restore data from backup
-- (Use wrangler d1 execute with backup file)
```

**Command**:
```bash
wrangler d1 execute ziro-db-prod --remote --file=backups/pre-migration-TIMESTAMP.sql
```

---

## Generic Rollback Process

### Step 1: Identify the Issue

Symptoms that require rollback:
- Application errors after migration
- Data corruption or loss
- Performance degradation
- Failed migration (partial execution)

### Step 2: Stop Application

```bash
# Prevent further damage
wrangler deployments list
wrangler rollback <deployment-id>
```

### Step 3: Restore from Backup

```bash
# Full restore
wrangler d1 execute ziro-db-prod --remote --file=backups/pre-migration-TIMESTAMP.sql
```

### Step 4: Verify Data Integrity

```sql
-- Check table count
SELECT COUNT(*) FROM sqlite_master WHERE type='table';

-- Check critical data
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM posts;
SELECT COUNT(*) FROM content_translations;

-- Verify latest records
SELECT * FROM posts ORDER BY created_at DESC LIMIT 5;
```

### Step 5: Redeploy Previous Version

```bash
# Rollback to previous deployment
git checkout <previous-commit>
wrangler deploy
```

---

## Disaster Recovery

### Scenario: Backup is Corrupted

1. **Check R2 automated backups** (if enabled):
   ```bash
   wrangler r2 object list ziro-media --prefix=backups/
   ```

2. **Download latest valid backup**:
   ```bash
   wrangler r2 object get ziro-media backups/backup-TIMESTAMP.json
   ```

3. **Restore using backup utility**:
   ```typescript
   import { importDatabase } from './packages/api/src/utils/backup';
   await importDatabase(db, backupData, { clearExisting: true });
   ```

### Scenario: No Backup Available

1. **Contact Cloudflare Support** immediately
2. **Check D1 point-in-time recovery** (if available in future)
3. **Rebuild from application logs** (last resort)

---

## Migration Best Practices

### DO:
- ✅ Always backup before migration
- ✅ Test on staging first
- ✅ Run migrations during low-traffic hours
- ✅ Keep backups for at least 30 days
- ✅ Document rollback steps for each migration
- ✅ Use transactions where possible

### DON'T:
- ❌ Drop tables without backup
- ❌ Migrate during peak hours
- ❌ Skip testing on staging
- ❌ Delete old backups immediately
- ❌ Run migrations without review

---

## Automated Backup Schedule

### Using Cloudflare Cron Triggers

```toml
# wrangler.toml
[triggers]
crons = ["0 3 * * *"]  # Daily at 3 AM UTC
```

```typescript
// scheduled handler
export default {
  async scheduled(event, env, ctx) {
    if (event.cron === "0 3 * * *") {
      await scheduleBackup(env.DB, env.R2, {
        retention: 7  // Keep 7 days
      });
    }
  }
}
```

---

## Testing Rollback

### Monthly Drill

1. Create test database copy
2. Apply migration
3. Perform rollback
4. Verify data integrity
5. Document any issues

```bash
# Test rollback drill script
./scripts/test-rollback.sh migration-0021
```

---

## Emergency Contacts

- **Cloudflare Support**: https://dash.cloudflare.com/support
- **D1 Status**: https://www.cloudflarestatus.com/
- **Team Slack**: #production-alerts

---

## Recovery Time Objectives

| Scenario | Target RTO | Target RPO |
|----------|-----------|-----------|
| Single migration rollback | 15 minutes | 0 (no data loss) |
| Full database restore | 1 hour | 24 hours |
| Disaster recovery | 4 hours | 24 hours |

**RTO**: Recovery Time Objective (how fast)  
**RPO**: Recovery Point Objective (how much data loss)
