# ZIRO Environment Setup

## Quick Start

### Development
```bash
# Start API (runs on http://localhost:8787)
cd packages/api
npx wrangler dev

# Start Admin UI (runs on http://localhost:5173)
cd apps/admin
npm run dev
```

### Production Deploy
```bash
# Deploy API to production
cd packages/api
npx wrangler deploy --env production

# Set secrets (first time only)
npx wrangler secret put JWT_SECRET --env production
```

## Environment Variables

| Variable | Dev Location | Prod Location |
|----------|--------------|---------------|
| JWT_SECRET | wrangler.toml [vars] | **Cloudflare Secrets** |
| ENVIRONMENT | wrangler.toml [vars] | wrangler.toml [env.production.vars] |
| APP_URL | wrangler.toml [vars] | wrangler.toml [env.production.vars] |

## Cloudflare Resources

| Resource | Dev ID | Prod ID |
|----------|--------|---------|
| D1 Database | `2464871f-7972-4c35-807a-964892d45afe` | `66061f59-f2b1-495c-9198-9916ea316664` |
| KV Namespace | `2b665e0b88fc43e1b3ba9c195b5a8a45` | `b2f2eb1ed0c44677934a103268bf9904` |
| Account | `27dc3768237a4c1f4dd30415cfdae060` | Same |

## Running E2E Tests

```bash
# Run all tests (starts servers automatically)
npm run test:e2e

# Run specific test file
npx playwright test e2e/api-endpoints.spec.ts

# Run against production
API_URL=https://api.ziro.click npx playwright test e2e/api-*.spec.ts
```
