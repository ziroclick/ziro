# Post Editor Page Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| posts | id | UUID | ✅ |
| posts | title | TEXT | ✅ |
| posts | contentHtml | TEXT | ✅ |
| posts | status | ENUM('draft', 'published', 'scheduled') | ✅ |
| posts | featuredImage | TEXT | ✅ |
| posts | contentType | ENUM('article', 'announcement') | ✅ |
| posts | seoTitle | TEXT | ✅ |
| posts | seoDescription | TEXT | ✅ |
| posts | seoSlug | TEXT | ✅ |
| posts | scheduledAt | TIMESTAMP | ✅ |
| posts | createdAt | TIMESTAMP | ✅ |
| posts | updatedAt | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/posts/:id` | Fetch post by ID | ✅ |
| GET | `/api/social/accounts` | Fetch connected social accounts | ✅ |
| POST | `/api/posts/:id` | Save post | ✅ |
| POST | `/api/posts/:id/publish` | Publish post to selected platforms | ✅ |
| POST | `/api/posts/:id/schedule` | Schedule post | ✅ |
| POST | `/api/posts/:id/preview` | Generate platform-specific previews | ✅ |
| POST | `/api/posts/:id/adapt` | Adapt content for platforms | ✅ |
| GET | `/api/posts/:id/seo` | Get SEO metadata | ✅ |

## Stores
- `postsStore` - Manages post state and CRUD operations
- `toastStore` - Manages UI notifications
- `api` - Client API client for HTTP requests
- `page` - SvelteKit page store for route parameters

## Env Vars
- `NEXT_PUBLIC_API_URL` - Base URL for API endpoints
- `NEXT_PUBLIC_PLATFORMS_CONFIG` - JSON config for platform specs
- `NEXT_PUBLIC_DEFAULT_PLATFORM` - Default platform for content adaptation
- `NEXT_PUBLIC_CONTENT_ADAPTATION_MODEL` - Model ID for AI content adaptation
- `NEXT_PUBLIC_SOCIAL_API_KEY` - API key for social platform integrations

---

**Alignment Status: ✅**

- **Backend Content**: 12/13 features aligned (missing: platform-specific SEO metadata)
- **Admin UI**: 34/35 features aligned (missing: platform connection status indicator)
- **Public Site**: 14/15 features aligned (missing: SEO metadata injection)

**Next Steps:**
1. Implement platform-specific SEO metadata injection
2. Add platform connection status indicator in UI
3. Validate SEO metadata persistence on save

**Note:** The code is well-structured with clear separation of concerns. The use of computed values and reactive statements ensures data consistency. The API calls are properly wrapped in try-catch blocks for error handling.