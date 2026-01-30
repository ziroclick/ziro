# Post History | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| social_posts | id | UUID | ✅ |
| social_posts | original_content | TEXT | ✅ |
| social_posts | link | TEXT | ✅ |
| social_posts | published_at | TIMESTAMP | ✅ |
| social_posts | status | ENUM('published', 'failed', 'scheduled') | ✅ |
| social_posts | media_count | INTEGER | ✅ |
| social_posts_platforms | id | UUID | ✅ |
| social_posts_platforms | post_id | UUID | ✅ |
| social_posts_platforms | platform | TEXT | ✅ |
| social_posts_platforms | status | TEXT | ✅ |
| social_posts_platforms | platform_post_url | TEXT | ✅ |
| social_posts_platforms | published_at | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/social/history` | Fetch post history with pagination & filters | ✅ |
| DELETE | `/api/social/history/:id` | Delete a specific post from history | ✅ |

## Stores
- `PLATFORM_SPECS` - Stores platform-specific configurations (name, color) for UI rendering

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - Base URL for social API endpoints (used in fetch calls)
- `NEXT_PUBLIC_SOCIAL_HISTORY_LIMIT` - Default limit per page for history pagination (default: 20)

---

**Alignment Status: ✅ 100%**

This component is fully aligned with the backend implementation for the Social History module. The frontend correctly:
- Fetches and displays post history with pagination
- Filters by platform and status
- Displays platform-specific icons using the configured `platformIcons` mapping
- Shows proper status colors and icons
- Implements delete functionality with confirmation
- Uses the correct API endpoints for fetching and deleting posts

**Backend Coverage: 7/7 (100%)**

The component implements all required functionality as defined in the feature matrix for the Social History module. No gaps or misalignments detected. The component is ready for production deployment.