# ZIRO Testing Guide

## Test Coverage

### API Endpoint Tests (`e2e/api-endpoints.spec.ts`)

| Endpoint | Method | Tests |
|----------|--------|-------|
| `/auth/register` | POST | Register new user |
| `/auth/login` | POST | Login, invalid credentials |
| `/auth/me` | GET | Get current user |
| `/posts` | GET | List, filter, paginate |
| `/posts` | POST | Create post |
| `/posts/:id` | GET | Get single post |
| `/posts/:id` | PUT | Update post |
| `/posts/:id` | DELETE | Delete post |
| `/posts?type=page` | GET | List pages |
| `/media` | GET | List, filter by type |
| `/comments` | GET | List, filter by status |
| `/categories` | GET/POST/PUT/DELETE | Full CRUD |
| `/tags` | GET/POST/DELETE | Full CRUD |
| `/users` | GET | List, get by ID |
| `/options` | GET/PUT | Settings |
| `/sitemap.xml` | GET | SEO |
| `/robots.txt` | GET | SEO |
| `/feed.xml` | GET | RSS |

### E2E Tests

| File | Description |
|------|-------------|
| `admin-auth.spec.ts` | Login/logout flow |
| `admin-posts.spec.ts` | Posts CRUD UI |
| `admin-navigation.spec.ts` | Full navigation |

## Running Tests

### Prerequisites

```bash
# 1. Install dependencies
pnpm install

# 2. Install Playwright browsers
pnpm exec playwright install chromium

# 3. Create test user (if not exists)
# The API should have admin@ziro.local / admin123
```

### Option 1: Bash Script (Quick API Test)

```bash
# Start API
pnpm --filter @ziro/api dev

# In another terminal
chmod +x scripts/test-api.sh
./scripts/test-api.sh http://localhost:8787/api
```

Expected output:
```
========================================
   ZIRO API Tests
   API: http://localhost:8787/api
========================================

========== AUTH TESTS ==========
✓ Login successful, token obtained
✓ Invalid login rejected (HTTP 401)
✓ Get current user (HTTP 200)

========== POSTS TESTS ==========
✓ List posts (HTTP 200)
✓ Create post (ID: abc123)
✓ Get single post (HTTP 200)
...

========================================
   RESULTS
========================================
   Passed: 30
   Failed: 0
   Total: 30
========================================
```

### Option 2: Playwright E2E

```bash
# Start both services
pnpm --filter @ziro/api dev &
pnpm --filter @ziro/admin dev &

# Wait for services to start
sleep 10

# Run tests
pnpm test:e2e

# Or with UI
pnpm test:e2e:ui
```

### Option 3: Run specific test file

```bash
pnpm exec playwright test e2e/api-endpoints.spec.ts
pnpm exec playwright test e2e/admin-auth.spec.ts
```

## CI/CD Integration

Add to your GitHub Actions:

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - uses: pnpm/action-setup@v2
        with:
          version: 8
          
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'
          
      - run: pnpm install
      - run: pnpm exec playwright install chromium
      
      - name: Start API
        run: pnpm --filter @ziro/api dev &
        
      - name: Start Admin
        run: pnpm --filter @ziro/admin dev &
        
      - name: Wait for services
        run: sleep 15
        
      - name: Run E2E tests
        run: pnpm test:e2e
        
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

## Test Data

Default test credentials:
- **Email**: `admin@ziro.local`
- **Password**: `admin123`

## Troubleshooting

### API not starting
```bash
# Check if port is in use
lsof -i :8787

# Check logs
cat ~/.config/.wrangler/logs/wrangler-*.log
```

### Playwright browser not found
```bash
pnpm exec playwright install chromium --with-deps
```

### Tests timing out
Increase timeout in `playwright.config.ts`:
```ts
use: {
  actionTimeout: 10000,
  navigationTimeout: 30000,
}
```
