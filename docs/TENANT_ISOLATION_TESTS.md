# Multi-Tenant Data Isolation - Verification Tests

## Purpose

Verify that tenant data is completely isolated and no cross-tenant data leakage occurs.

---

## Test Suite

### Test 1: Post Creation Isolation

**Setup**:
- Organization A: `org_test_a`
- Organization B: `org_test_b`
- User A belongs to Org A
- User B belongs to Org B

**Test**:
```bash
# 1. Create post as Org A
curl -X POST https://api.ziro.click/api/posts \
  -H "Authorization: Bearer <orgA_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Org A Secret Post",
    "content": "This belongs to Org A",
    "status": "published"
  }'

# Expected: 201 Created, returns post with organization_id = org_test_a

# 2. Try to fetch as Org B
curl https://api.ziro.click/api/posts/<orgA_post_id> \
  -H "Authorization: Bearer <orgB_token>"

# Expected: 404 Not Found (NOT 403 Forbidden)
```

**✅ PASS**: Org B cannot see Org A's post  
**❌ FAIL**: Org B can see or modify Org A's post

---

### Test 2: List Posts Isolation

```bash
# 1. Create 5 posts as Org A
# 2. Create 5 posts as Org B

# 3. List posts as Org A
curl https://api.ziro.click/api/posts \
  -H "Authorization: Bearer <orgA_token>"

# Expected: Returns only Org A's 5 posts

# 4. List posts as Org B
curl https://api.ziro.click/api/posts \
  -H "Authorization: Bearer <orgB_token>"

# Expected: Returns only Org B's 5 posts
```

**✅ PASS**: Each org sees only their own posts  
**❌ FAIL**: Posts from other org appear in list

---

### Test 3: Media Upload Isolation

```bash
# 1. Upload media as Org A
curl -X POST https://api.ziro.click/api/media/upload \
  -H "Authorization: Bearer <orgA_token>" \
  -F "file=@test-image.jpg"

# Expected: R2 key = media/org_test_a/<filename>

# 2. Try to access as Org B
curl https://api.ziro.click/api/media/<orgA_media_id> \
  -H "Authorization: Bearer <orgB_token>"

# Expected: 404 Not Found
```

---

### Test 4: Cache Key Isolation

**Verify**:
```typescript
// In code, check that cache keys include org_id
const cacheKey = `posts:${organizationId}:list`;
const cacheKey = `post:${organizationId}:${postId}`;
```

**Test**:
```bash
# Check KV keys don't leak between orgs
wrangler kv:key list --namespace-id=<KV_ID> --prefix="posts:"

# Expected: All keys include organization_id
# posts:org_test_a:list
# posts:org_test_b:list
```

---

### Test 5: SQL Injection Attempt

```bash
# Try to bypass org filter with SQL injection
curl https://api.ziro.click/api/posts \
  -H "Authorization: Bearer <orgA_token>" \
  -G --data-urlencode "search=' OR organization_id != ''"

# Expected: Returns only Org A posts (injection prevented)
```

---

### Test 6: Session Token Scope

```bash
# 1. Login as Org A user
curl -X POST https://api.ziro.click/api/auth/login \
  -d '{"email":"userA@orga.com","password":"password"}'

# 2. Decode JWT token
echo "<token>" | base64 -d

# Expected payload:
{
  "sub": "user_a_id",
  "email": "userA@orga.com",
  "organizationId": "org_test_a",  # ← MUST be present
  "role": "admin"
}

# 3. Try to modify token organization_id (should fail signature)
```

---

## Automated Test Script

```bash
#!/bin/bash
# test-tenant-isolation.sh

API="https://api.ziro.click"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
NC='\033[0m'

echo "🔒 Multi-Tenant Isolation Test Suite"
echo "===================================="

# Test 1: Post Isolation
echo -n "Test 1: Post Creation Isolation... "
ORG_A_POST=$(curl -s -X POST $API/api/posts \
  -H "Authorization: Bearer $ORG_A_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","content":"Test","status":"published"}' \
  | jq -r '.data.id')

ORG_B_RESPONSE=$(curl -s -w "%{http_code}" -o /dev/null \
  $API/api/posts/$ORG_A_POST \
  -H "Authorization: Bearer $ORG_B_TOKEN")

if [ "$ORG_B_RESPONSE" == "404" ]; then
  echo -e "${GREEN}✅ PASS${NC}"
else
  echo -e "${RED}❌ FAIL (got $ORG_B_RESPONSE)${NC}"
fi

# Test 2: List Isolation
echo -n "Test 2: List Posts Isolation... "
ORG_A_COUNT=$(curl -s $API/api/posts \
  -H "Authorization: Bearer $ORG_A_TOKEN" \
  | jq '.data | length')

ORG_B_COUNT=$(curl -s $API/api/posts \
  -H "Authorization: Bearer $ORG_B_TOKEN" \
  | jq '.data | length')

if [ "$ORG_A_COUNT" != "$ORG_B_COUNT" ]; then
  echo -e "${GREEN}✅ PASS${NC}"
else
  echo -e "${RED}❌ FAIL (same count)${NC}"
fi

# Add more tests...

echo "===================================="
echo "Test suite complete"
```

---

## Manual Verification Checklist

### Code Review

- [ ] All `SELECT` queries include `WHERE organization_id = ?`
- [ ] Cache keys include `organizationId` prefix
- [ ] R2 object keys include `org_` prefix
- [ ] JWT tokens include `organizationId` claim
- [ ] Middleware validates org access on all routes
- [ ] No shared global state between requests

### Database Queries

```bash
# Find queries without organization_id filter
grep -r "SELECT.*FROM posts" packages/api/src --include="*.ts" | grep -v "organization_id"

# Should return minimal results (only system queries)
```

### Middleware Check

```typescript
// Verify middleware is applied
app.use('*', requireAuth());  // ✅
app.use('/api/posts/*', requireOrganization());  // ✅
```

---

## Remediation

If any test fails:

1. **Identify the leak**: Check query, cache, or R2 key
2. **Add org filter**: Update WHERE clause or key prefix
3. **Re-run tests**: Verify fix works
4. **Regression test**: Add to CI/CD

---

## Continuous Monitoring

### Production Alerts

Set up alerts for:
- Cross-org data access attempts (log any 404s from org mismatch)
- Unusual query patterns (SELECT without org_id)
- Token tampering (signature validation failures)

### Metrics to Track

- `cross_org_access_attempts` (should be 0)
- `isolation_test_failures` (should be 0)
- `org_id_missing_queries` (should be 0)
