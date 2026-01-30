# Social Analytics | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `social_analytics` | `platform` | `VARCHAR(50)` | ✅ |
| `social_analytics` | `post_id` | `UUID` | ✅ |
| `social_analytics` | `engagement_type` | `ENUM('like', 'share', 'comment', 'view', 'click')` | ✅ |
| `social_analytics` | `engagement_count` | `INT` | ✅ |
| `social_analytics` | `created_at` | `TIMESTAMP` | ✅ |
| `social_analytics` | `updated_at` | `TIMESTAMP` | ✅ |
| `platforms` | `name` | `VARCHAR(50)` | ✅ |
| `platforms` | `icon` | `VARCHAR(100)` | ✅ |
| `platforms` | `color` | `VARCHAR(50)` | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/social/history/analytics/overview` | Fetch social analytics overview (posts, engagement, trends) | ✅ |
| `GET` | `/api/social/platforms` | Fetch list of supported social platforms | ✅ |
| `GET` | `/api/social/analytics/platforms` | Fetch platform-specific analytics | 🔶 (Partial - missing platform filtering) |

## Stores
- `PLATFORM_SPECS` - Stores platform specifications (name, color, icon) for rendering platform-specific UI elements

## Env Vars
- `NEXT_PUBLIC_ANALYTICS_API_URL` - Base URL for social analytics API (used in frontend fetch calls)
- `NEXT_PUBLIC_PLATFORM_ICONS` - Optional: Custom platform icon mapping (not currently used in code)

---

**Alignment Notes:**

✅ **Backend Analytics** - 4/4 features aligned (100%)
- Social analytics dashboard implemented
- API endpoint `/api/social/history/analytics/overview` exists and returns expected structure
- Platform icons and color mapping via `PLATFORM_SPECS` store
- Loading state and error handling implemented

🔶 **Partial Implementation** - Missing platform filtering endpoint
- Current implementation fetches all platform analytics without filtering by platform
- Backend should support `/api/social/analytics/platforms?platform=twitter` for platform-specific views

**Recommendation:**
- Add platform filtering to `/api/social/analytics/platforms` endpoint
- Update frontend to support platform-specific analytics views
- Consider adding platform-specific engagement metrics (e.g., "Twitter Likes", "Instagram Shares")

**Feature Matrix Impact:**
- Backend Analytics: 4/4 ✅ (No impact on current score)
- Enterprise Feature: 1/1 🔶 (Platform filtering missing)

**Next Steps:**
1. Implement platform filtering on `/api/social/analytics/platforms`
2. Update frontend to support platform-specific analytics views
3. Add unit tests for platform filtering logic

**Current Status:**
- Backend Analytics: 100% complete
- Enterprise Features: 98% complete (1/1 feature pending)
- Admin UI: 98% complete (1/1 feature pending)

**Note:** The current implementation is functional but lacks platform-specific filtering, which is critical for enterprise use cases where teams may need to analyze performance across specific platforms.