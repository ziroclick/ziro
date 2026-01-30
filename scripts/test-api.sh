#!/bin/bash

# ZIRO API Test Script
# Usage: ./scripts/test-api.sh [API_URL]

API_URL="${1:-http://localhost:8787/api}"
PASSED=0
FAILED=0
TOKEN=""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "========================================"
echo "   ZIRO API Tests"
echo "   API: $API_URL"
echo "========================================"
echo ""

# Test function
test_endpoint() {
  local method=$1
  local endpoint=$2
  local data=$3
  local expected_codes=$4
  local description=$5
  local auth=$6
  
  local headers="-H 'Content-Type: application/json'"
  if [ -n "$auth" ] && [ -n "$TOKEN" ]; then
    headers="$headers -H 'Authorization: Bearer $TOKEN'"
  fi
  
  local cmd="curl -s -o /dev/null -w '%{http_code}' -X $method"
  if [ -n "$data" ]; then
    cmd="$cmd -d '$data'"
  fi
  cmd="$cmd $headers '$API_URL$endpoint'"
  
  local status_code=$(eval $cmd)
  
  # Check if status code is in expected codes
  local success=false
  for code in ${expected_codes//,/ }; do
    if [ "$status_code" = "$code" ]; then
      success=true
      break
    fi
  done
  
  if $success; then
    echo -e "${GREEN}✓${NC} $description (HTTP $status_code)"
    ((PASSED++))
  else
    echo -e "${RED}✗${NC} $description (HTTP $status_code, expected $expected_codes)"
    ((FAILED++))
  fi
}

# Get response
get_response() {
  local method=$1
  local endpoint=$2
  local data=$3
  local auth=$4
  
  local headers="-H 'Content-Type: application/json'"
  if [ -n "$auth" ] && [ -n "$TOKEN" ]; then
    headers="$headers -H 'Authorization: Bearer $TOKEN'"
  fi
  
  local cmd="curl -s -X $method"
  if [ -n "$data" ]; then
    cmd="$cmd -d '$data'"
  fi
  cmd="$cmd $headers '$API_URL$endpoint'"
  
  eval $cmd
}

echo "========== AUTH TESTS =========="

# Login to get token
echo -e "${YELLOW}Logging in...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ziro.local","password":"admin123"}' \
  "$API_URL/auth/login")

# Try both token formats (direct token or nested in data.accessToken)
TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
if [ -z "$TOKEN" ]; then
  TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
fi

if [ -n "$TOKEN" ]; then
  echo -e "${GREEN}✓${NC} Login successful, token obtained"
  ((PASSED++))
else
  echo -e "${RED}✗${NC} Login failed"
  ((FAILED++))
  echo "Response: $LOGIN_RESPONSE"
fi

test_endpoint "POST" "/auth/login" '{"email":"wrong@test.com","password":"wrong"}' "400,401" "Invalid login rejected"
test_endpoint "GET" "/auth/me" "" "200" "Get current user" "auth"

echo ""
echo "========== POSTS TESTS =========="
test_endpoint "GET" "/posts" "" "200" "List posts" "auth"
test_endpoint "GET" "/posts?status=published" "" "200" "List published posts" "auth"
test_endpoint "GET" "/posts?status=draft" "" "200" "List draft posts" "auth"
test_endpoint "GET" "/posts?page=1&limit=10" "" "200" "Paginated posts" "auth"

# Create post
TIMESTAMP=$(date +%s)
CREATE_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"title\":\"Test Post $TIMESTAMP\",\"content\":\"Test content\",\"status\":\"draft\",\"type\":\"post\"}" \
  "$API_URL/posts")

POST_ID=$(echo $CREATE_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -n "$POST_ID" ]; then
  echo -e "${GREEN}✓${NC} Create post (ID: $POST_ID)"
  ((PASSED++))
  
  test_endpoint "GET" "/posts/$POST_ID" "" "200" "Get single post" "auth"
  test_endpoint "PUT" "/posts/$POST_ID" '{"title":"Updated Title"}' "200" "Update post" "auth"
  test_endpoint "DELETE" "/posts/$POST_ID" "" "200,204" "Delete post" "auth"
else
  echo -e "${RED}✗${NC} Create post failed"
  ((FAILED++))
fi

echo ""
echo "========== PAGES TESTS =========="
test_endpoint "GET" "/posts?type=page" "" "200" "List pages" "auth"

# Create page
PAGE_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"title\":\"Test Page $TIMESTAMP\",\"content\":\"Page content\",\"status\":\"draft\",\"type\":\"page\"}" \
  "$API_URL/posts")

PAGE_ID=$(echo $PAGE_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -n "$PAGE_ID" ]; then
  echo -e "${GREEN}✓${NC} Create page (ID: $PAGE_ID)"
  ((PASSED++))
  test_endpoint "DELETE" "/posts/$PAGE_ID" "" "200,204" "Delete page" "auth"
else
  echo -e "${YELLOW}⚠${NC} Create page - check response"
fi

echo ""
echo "========== MEDIA TESTS =========="
test_endpoint "GET" "/media" "" "200" "List media" "auth"
test_endpoint "GET" "/media?type=image" "" "200" "Filter media by type" "auth"

echo ""
echo "========== COMMENTS TESTS =========="
test_endpoint "GET" "/comments" "" "200" "List comments" "auth"
test_endpoint "GET" "/comments?status=pending" "" "200" "Filter pending comments" "auth"
test_endpoint "GET" "/comments?status=approved" "" "200" "Filter approved comments" "auth"

echo ""
echo "========== CATEGORIES TESTS =========="
test_endpoint "GET" "/categories" "" "200" "List categories" "auth"

# Create category
CAT_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"name\":\"Test Category $TIMESTAMP\",\"slug\":\"test-cat-$TIMESTAMP\"}" \
  "$API_URL/categories")

CAT_ID=$(echo $CAT_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -n "$CAT_ID" ]; then
  echo -e "${GREEN}✓${NC} Create category (ID: $CAT_ID)"
  ((PASSED++))
  test_endpoint "PUT" "/categories/$CAT_ID" '{"name":"Updated Category"}' "200" "Update category" "auth"
  test_endpoint "DELETE" "/categories/$CAT_ID" "" "200,204" "Delete category" "auth"
else
  echo -e "${YELLOW}⚠${NC} Create category - check if already exists"
fi

echo ""
echo "========== TAGS TESTS =========="
test_endpoint "GET" "/tags" "" "200" "List tags" "auth"

# Create tag
TAG_RESPONSE=$(curl -s -X POST \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{\"name\":\"Test Tag $TIMESTAMP\",\"slug\":\"test-tag-$TIMESTAMP\"}" \
  "$API_URL/tags")

TAG_ID=$(echo $TAG_RESPONSE | grep -o '"id":"[^"]*"' | head -1 | cut -d'"' -f4)

if [ -n "$TAG_ID" ]; then
  echo -e "${GREEN}✓${NC} Create tag (ID: $TAG_ID)"
  ((PASSED++))
  test_endpoint "DELETE" "/tags/$TAG_ID" "" "200,204" "Delete tag" "auth"
else
  echo -e "${YELLOW}⚠${NC} Create tag - check if already exists"
fi

echo ""
echo "========== USERS TESTS =========="
test_endpoint "GET" "/users" "" "200" "List users" "auth"

echo ""
echo "========== SETTINGS TESTS =========="
test_endpoint "GET" "/options" "" "200" "Get options" "auth"
test_endpoint "PUT" "/options" '{"site_title":"ZIRO Test"}' "200,204" "Update options" "auth"

echo ""
echo "========== PUBLIC ENDPOINTS =========="
test_endpoint "GET" "/posts?status=published" "" "200" "Public: List published posts"
test_endpoint "GET" "/categories" "" "200" "Public: List categories"

echo ""
echo "========================================"
echo "   RESULTS"
echo "========================================"
echo -e "   ${GREEN}Passed: $PASSED${NC}"
echo -e "   ${RED}Failed: $FAILED${NC}"
echo "   Total: $((PASSED + FAILED))"
echo "========================================"

if [ $FAILED -gt 0 ]; then
  exit 1
else
  exit 0
fi
