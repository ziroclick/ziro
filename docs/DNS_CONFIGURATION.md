# DNS Configuration for ziro.click

## Required DNS Records

### 1. Root Domain Redirect (ziro.click → www.ziro.click)

**Option A: Cloudflare Page Rule (Recommended)**
1. Go to: Cloudflare Dashboard → ziro.click domain
2. Navigate to: **Rules** → **Page Rules**
3. Create rule:
   - URL pattern: `ziro.click/*`
   - Setting: **Forwarding URL** (301 Permanent Redirect)
   - Destination: `https://www.ziro.click/$1`
4. Save

**Option B: DNS + Workers**
```
Type: A
Name: @
Content: 192.0.2.1 (placeholder)
Proxied: Yes (orange cloud)

Then add redirect rule in Workers
```

---

### 2. WWW Subdomain (www.ziro.click → Web App)

**Cloudflare Pages Custom Domain**:
1. Go to: **Workers & Pages** → **ziro-web** project
2. Click: **Custom domains**
3. Add: `www.ziro.click`
4. Cloudflare will auto-create CNAME record
5. Verify: ✅ Active

**DNS Record (auto-created)**:
```
Type: CNAME
Name: www
Content: ziro-web-abv.pages.dev
Proxied: Yes
TTL: Auto
```

---

### 3. Admin Subdomain (admin.ziro.click → Admin App)

**Cloudflare Pages Custom Domain**:
1. Go to: **Workers & Pages** → **ziro-admin** project  
2. Click: **Custom domains**
3. Add: `admin.ziro.click`
4. Verify: ✅ Active

**DNS Record (auto-created)**:
```
Type: CNAME
Name: admin
Content: ziro-admin-4ce.pages.dev
Proxied: Yes
TTL: Auto
```

---

### 4. API Subdomain (api.ziro.click → API Worker)

**Already Configured**:
```
Type: Custom Route
Pattern: api.ziro.click/*
Worker: ziro-api-production
Status: ✅ Active
```

This is set in `wrangler.toml`:
```toml
[env.production]
routes = [
  { pattern = "api.ziro.click/*", zone_name = "ziro.click" }
]
```

---

## Final URL Structure

| Purpose | URL | Target | Redirect |
|---------|-----|--------|----------|
| Root | `ziro.click` | → | `www.ziro.click` (301) |
| Web | `www.ziro.click` | ziro-web Pages | - |
| Admin | `admin.ziro.click` | ziro-admin Pages | - |
| API | `api.ziro.click` | ziro-api Worker | - |
| **Tenants** | `*.ziro.click` | ziro-subdomain-router Worker → ziro-web | - |

---

## Implementation Steps

### Step 1: Configure Custom Domains via Dashboard

```bash
# 1. Add www.ziro.click to Web app
Go to: https://dash.cloudflare.com → Workers & Pages → ziro-web
Click: Custom domains → Add domain → www.ziro.click

# 2. Add admin.ziro.click to Admin app
Go to: https://dash.cloudflare.com → Workers & Pages → ziro-admin
Click: Custom domains → Add domain → admin.ziro.click
```

### Step 2: Create Root Redirect

**Via Cloudflare Dashboard**:
1. Go to: **Websites** → **ziro.click**
2. Click: **Rules** → **Redirect Rules**
3. Create rule:
   - **Name**: "Root to WWW redirect"
   - **When incoming requests match**: Custom filter
   - **Field**: Hostname
   - **Operator**: equals
   - **Value**: `ziro.click`
   - **Then**: Dynamic redirect
   - **Type**: 301 (Permanent)
   - **Expression**: `concat("https://www.ziro.click", http.request.uri.path)`
4. Deploy

---

## Verification

### Test Root Redirect
```bash
curl -I https://ziro.click
# Expected: 301 → https://www.ziro.click
```

### Test WWW
```bash
curl -I https://www.ziro.click
# Expected: 200 OK (Web app)
```

### Test Admin
```bash
curl -I https://admin.ziro.click
# Expected: 200 OK (Admin app)
```

### Test API
```bash
curl -I https://api.ziro.click/api/health/check
# Expected: 401 Unauthorized (requires auth)
```

---

## Cloudflare Settings

### SSL/TLS Mode
- **Required**: Full (strict)
- Go to: SSL/TLS → Overview → Full (strict)

### Always Use HTTPS
- **Enabled**: Yes
- Go to: SSL/TLS → Edge Certificates → Always Use HTTPS: On

### HSTS
- **Enabled**: Yes
- Max Age: 6 months
- Include subdomains: Yes
- Preload: Yes

---

## Notes

- **Propagation Time**: DNS changes take 1-5 minutes
- **SSL Certificates**: Auto-provisioned by Cloudflare
- **No Code Changes**: All configuration via dashboard
- **Rollback**: Can remove custom domains anytime
