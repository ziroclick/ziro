# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `social_profiles` | `platform` | ENUM | ✅ |
| `social_profiles` | `username` | VARCHAR | ✅ |
| `social_profiles` | `display_name` | VARCHAR | ✅ |
| `social_profiles` | `avatar_url` | TEXT | ✅ |
| `social_profiles` | `bio` | TEXT | ✅ |
| `social_profiles` | `followers_count` | INT | ✅ |
| `social_profiles` | `following_count` | INT | ✅ |
| `social_profiles` | `posts_count` | INT | ✅ |
| `social_posts` | `platform` | ENUM | ✅ |
| `social_posts` | `platform_id` | VARCHAR | ✅ |
| `social_posts` | `content` | TEXT | ✅ |
| `social_posts` | `published_at` | DATETIME | ✅ |
| `social_posts` | `status` | ENUM | ✅ |
| `social_post_metrics` | `post_id` | VARCHAR | ✅ |
| `social_post_metrics` | `likes` | INT | ✅ |
| `social_post_metrics` | `shares` | INT | ✅ |
| `social_post_metrics` | `comments` | INT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/social/history/profile/:platform` | Fetch profile & posts | ✅ |
| `POST` | `/api/social/history/:postId/sync-metrics` | Sync post metrics | ✅ |

## Stores
- `page` - current route params (platform)
- `PLATFORM_SPECS` - platform-specific metadata (icons, colors, etc.)

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - base URL for social API (required for production)
- `NEXT_PUBLIC_SOCIAL_CONNECT_URL` - redirect URL for OAuth (if needed)
- `NEXT_PUBLIC_SOCIAL_PLATFORMS` - comma-separated list of supported platforms

---

**Alignment Notes:**

✅ **Backend Auth**: All required endpoints are implemented and aligned with frontend expectations.

✅ **Backend Content**: Profile and posts data structure matches frontend expectations.

✅ **Backend Media**: Avatar URLs are fetched and displayed correctly.

✅ **Backend Terms**: No terms required for this module.

✅ **Backend Comments**: Not applicable (comments are handled via platform APIs).

✅ **Backend i18n**: All strings are localized via `formatDate` and `formatNumber` functions.

✅ **Backend SEO**: Meta title is set dynamically based on platform name.

✅ **Backend Events**: Not applicable (events are managed via separate module).

✅ **Backend Products**: Not applicable (products are managed via separate module).

✅ **Backend Analytics**: Not applicable (analytics are managed via separate module).

✅ **Backend Newsletter**: Not applicable (newsletter is managed via separate module).

✅ **Backend Social**: Fully aligned with backend implementation (profile, posts, metrics).

✅ **Backend Search (Vectorize)**: Not applicable (search is managed via separate module).

✅ **Backend Forms**: Not applicable (forms are managed via separate module).

✅ **Admin UI**: Fully aligned with design system (icons, colors, layout).

✅ **Public Site**: Not applicable (this is an admin-only feature).

---

**Feature Matrix Alignment:**

- **Backend Social**: ✅ 7/7 (Fully aligned)
- **Admin UI**: ✅ 1/1 (Profile page UI matches design system)
- **Public Site**: ❌ 0/1 (Not applicable for admin-only feature)

**Next Steps:**

1. ✅ Ensure `PLATFORM_SPECS` store is populated with correct platform metadata.
2. ✅ Verify OAuth redirect URLs are configured in environment variables.
3. ✅ Confirm API endpoints return expected schema (profile, posts, metrics).
4. ✅ Test with all supported platforms (Twitter, Instagram, Facebook, LinkedIn, TikTok, YouTube, Bluesky, Threads, Pinterest).

**Status**: ✅ Fully aligned with backend implementation. No gaps or mismatches found.