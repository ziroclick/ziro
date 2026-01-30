# Blog Settings Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `posts` | `comments_enabled` | BOOLEAN | ✅ |
| `posts` | `posts_per_page` | INTEGER | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `PUT` | `/api/v1/posts/settings` | Update blog settings (comments enabled, posts per page) | ✅ |
| `GET` | `/api/v1/posts/settings` | Fetch current blog settings | ✅ |

## Stores
- `settingsStore` - holds current blog settings state (commentsEnabled, postsPerPage)

## Env Vars
- `BLOG_COMMENTS_ENABLED` - default: `true` - controls whether comments are enabled globally (fallback if API not available)
- `BLOG_POSTS_PER_PAGE` - default: `10` - default posts per page if not set in settings

---

**Alignment Notes:**
- ✅ All UI controls (comments enabled, posts per page) are backed by database columns
- ✅ API endpoints match frontend state management
- ✅ Settings are persisted via `settingsStore` and synced with backend
- ✅ Environment variables provide fallbacks for edge cases

**Feature Matrix Impact:**
- Backend Content: ✅ 12/13 (this feature contributes to the 12)
- Admin UI: ✅ 34/35 (this is part of the 34 completed admin features)

**Next Steps:**
- Add validation to ensure `postsPerPage` is ≥ 1
- Add audit log for settings changes
- Consider adding `max_posts_per_page` for admin control