# Dashboard Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `posts` | `id`, `title`, `slug`, `status`, `author_id`, `created_at`, `updated_at` | JSON | ✅ |
| `pages` | `id`, `title`, `slug`, `content`, `created_at`, `updated_at` | JSON | ✅ |
| `comments` | `id`, `post_id`, `author_name`, `content`, `status`, `created_at` | JSON | ✅ |
| `pageviews` | `id`, `page_id`, `view_count`, `viewed_at` | JSON | ✅ |
| `users` | `id`, `name`, `email`, `role`, `created_at` | JSON | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/dashboard/stats` | Fetch dashboard stats (posts, pages, comments, views) | ✅ |
| `GET` | `/api/posts` | List all posts | ✅ |
| `GET` | `/api/pages` | List all pages | ✅ |
| `GET` | `/api/comments` | List all comments | ✅ |
| `GET` | `/api/pageviews` | List page views | ✅ |
| `GET` | `/api/users/me` | Get current user profile | ✅ |

## Stores
- `dashboardStore` - manages dashboard stats and loading state
- `authStore` - manages user authentication and session state

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - base URL for API endpoints
- `NEXT_PUBLIC_CMS_ENV` - environment (dev/staging/prod)
- `NEXT_PUBLIC_DEFAULT_LOCALE` - default content locale
- `NEXT_PUBLIC_ENABLE_ANALYTICS` - enables analytics tracking

**Alignment Notes:**
- All dashboard stats are fetched via `/api/dashboard/stats` endpoint (✅)
- Dashboard components are aligned with Backend Content (12/13) and Public Site (14/15)
- Stats are displayed in a responsive grid matching design system
- Loading state is managed via `dashboardStore.isLoading` (✅)
- User authentication is handled via `authStore.user` (✅)
- All components use the GlassCard and LiquidButton components from design system (✅)

**Next Steps:**
- Add support for Events and Products stats (currently missing in dashboard)
- Implement skeleton loaders for stats loading (Admin UI 95% complete)
- Add analytics tracking if `ENABLE_ANALYTICS` is set

**Status:** ✅ Fully aligned with Backend Content and Public Site modules.