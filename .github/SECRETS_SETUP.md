# GitHub Actions Secrets Setup
# ============================

## Required Secrets for CI/CD

Run these commands locally to set up GitHub Secrets:

```bash
# Install GitHub CLI if not installed
curl -fsSL https://cli.github.com/packages/script/gh.sh | sudo bash

# Authenticate
gh auth login

# Set secrets (replace values with actual credentials)
gh secret set CLOUDFLARE_API_TOKEN --body "J8CFDi6UwypYjEKyo09iHze1-ho_PVD__FjjHVPs"
gh secret set CLOUDFLARE_ACCOUNT_ID --body "27dc3768237a4c1f4dd30415cfdae060"
gh secret set CLOUDFLARE_R2_ACCESS_KEY_ID --body "YOUR_R2_ACCESS_KEY_ID"
gh secret set CLOUDFLARE_R2_SECRET_ACCESS_KEY --body "YOUR_R2_SECRET_ACCESS_KEY"
gh secret set JWT_SECRET --body "your-production-jwt-secret-min-32-chars"
gh secret set MELI_CLIENT_ID --body "YOUR_MELI_CLIENT_ID"
gh secret set MELI_CLIENT_SECRET --body "YOUR_MELI_CLIENT_SECRET"
```

## Manual Setup (if gh CLI not available)

1. Go to: https://github.com/ziroclick/ziro/settings/secrets/actions
2. Add each secret:

| Secret Name | Value |
|-------------|-------|
| CLOUDFLARE_API_TOKEN | `J8CFDi6UwypYjEKyo09iHze1-ho_PVD__FjjHVPs` |
| CLOUDFLARE_ACCOUNT_ID | `27dc3768237a4c1f4dd30415cfdae060` |
| CLOUDFLARE_R2_ACCESS_KEY_ID | (get from Cloudflare Dashboard → R2 → API Tokens) |
| CLOUDFLARE_R2_SECRET_ACCESS_KEY | (get from Cloudflare Dashboard → R2 → API Tokens) |
| JWT_SECRET | (generate random 32+ char string) |
| MELI_CLIENT_ID | (MercadoLibre API) |
| MELI_CLIENT_SECRET | (MercadoLibre API) |

## Cloudflare Dashboard Setup

### 1. Create API Token
- Go to: https://dash.cloudflare.com/profile/api-tokens
- Create Custom Token with:
  - Permissions: Workers:Edit, Workers KV:Edit, D1:Write, R2:Write, Account:Read
  - Account: 27dc3768237a4c1f4dd30415cfdae060

### 2. R2 API Keys
- Go to: https://dash.cloudflare.com/r2/manage/tokens
- Create R2 API Token (Object Read/Write)

### 3. Verify Wrangler Config
```bash
cd /home/dev/Desktop/ziro
npx wrangler whoami
```

## Deployment Workflows

| Workflow | Trigger | Deploys To |
|----------|---------|------------|
| `deploy.yml` | Push to main / Manual | API, Admin, Sites |
| `api-health.yml` | Every 15 min | Production health check |

## Run Manual Deploy

1. Go to: https://github.com/ziroclick/ziro/actions/workflows/deploy.yml
2. Click "Run workflow"
3. Select environment (production/staging)
