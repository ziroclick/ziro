# Cloudflare Cron Triggers - Manual Setup

## Why Manual Setup?

The API Worker deployed successfully, but cron triggers require a `workers.dev` subdomain which isn't set up yet.

## Current Status

✅ **Worker Deployed**: `ziro-api-production`  
✅ **Route Active**: `api.ziro.click/*`  
❌ **Cron Schedules**: Not configured  

---

## Option 1: Set Up workers.dev (RECOMMENDED)

### Steps:

1. **Go to Cloudflare Dashboard**:
   - https://dash.cloudflare.com
   
2. **Navigate to Workers**:
   - Click **Workers & Pages** in left sidebar
   - Click **Overview**

3. **Set Up Subdomain**:
   - Look for banner: "Set up a workers.dev subdomain"
   - Click **Set up**
   - Choose subdomain (e.g., `yourcompany.workers.dev`)
   - Confirm

4. **Re-deploy API**:
   ```bash
   cd packages/api
   npx wrangler deploy --env production
   ```

5. **Verify Cron**:
   ```bash
   npx wrangler deployments list --env production
   # Should show: 3 cron triggers
   ```

---

## Option 2: Manual Cron via Dashboard

If you don't want to set up workers.dev:

### Steps:

1. **Go to Worker**:
   - Dashboard → Workers & Pages → `ziro-api-production`
   
2. **Add Triggers**:
   - Click **Triggers** tab
   - Click **Add Cron Trigger**

3. **Add Each Schedule**:

   **Backup (Daily 3 AM UTC)**:
   - Cron: `0 3 * * *`
   - Description: "Daily database backup"

   **Translation Queue (Every 30 min)**:
   - Cron: `*/30 * * * *`
   - Description: "Process translation queue"

   **Session Cleanup (Every 6 hours)**:
   - Cron: `0 */6 * * *`
   - Description: "Clean expired sessions"

4. **Save**

---

## Option 3: Remove Cron (Temporary)

If you want to deploy without cron for now:

### Edit wrangler.toml:

```toml
[env.production]
routes = [
  { pattern = "api.ziro.click/*", zone_name = "ziro.click" }
]

# COMMENT OUT CRON (temporary)
# [env.production.triggers]
# crons = [
#   "*/30 * * * *",
#   "0 */6 * * *",
#   "0 3 * * *"
# ]
```

### Re-deploy:
```bash
cd packages/api
npx wrangler deploy --env production
```

**Impact**: No automated tasks, but API works fine

---

## Verification

### Check Worker Status:
```bash
curl -I https://api.ziro.click/api/health/check
# Expected: 401 (requires auth) = Worker is running!
```

### Check Cron Status (after setup):
```bash
cd packages/api
npx wrangler tail --env production --format pretty

# Wait for cron trigger
# Should see logs at scheduled times
```

---

## Recommended: Option 1

Set up workers.dev once, benefit from:
- ✅ Automated daily backups
- ✅ Translation queue processing
- ✅ Session cleanup
- ✅ Future scheduled tasks
- ✅ Full automation

**Time**: 2 minutes
