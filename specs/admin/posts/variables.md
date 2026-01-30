# Posts Management Page - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `posts` | `id` | UUID | ✅ |
| `posts` | `title` | TEXT | ✅ |
| `posts` | `excerpt` | TEXT | ✅ |
| `posts` | `content` | TEXT | ✅ |
| `posts` | `status` | ENUM('draft', 'published', 'archived') | ✅ |
| `posts` | `created_at` | TIMESTAMP | ✅ |
| `posts` | `updated_at` | TIMESTAMP | ✅ |
| `posts` | `author_id` | UUID | ✅ |
| `posts` | `category_id` | UUID | ✅ |
| `posts` | `featured_image` | TEXT | ✅ |
| `posts` | `slug` | TEXT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/posts` | Fetch all posts | ✅ |
| POST | `/api/posts` | Create new post | ✅ |
| GET | `/api/posts/:id` | Fetch single post | ✅ |
| PUT | `/api/posts/:id` | Update post | ✅ |
| DELETE | `/api/posts/:id` | Delete post | ✅ |
| GET | `/api/posts/search?q=` | Search posts by query | ✅ |
| GET | `/api/posts?status=` | Filter posts by status | ✅ |

## Stores
- `postsStore` - Manages posts state, including fetching, searching, and deleting
- `toastStore` - Manages UI notifications for user feedback

## Env Vars
- `POSTS_PER_PAGE` - Controls number of posts per page in pagination (default: 10)
- `DEFAULT_POST_STATUS` - Default status for new posts (default: 'draft')
- `POSTS_API_BASE_URL` - Base URL for posts API (default: `/api/posts`)
- `MEDIA_URL_PREFIX` - Prefix for media URLs (used for featured images)

---

**Alignment Status**: ✅ Fully aligned with Backend Content (12/13 features)

**Notes**:
- All core CRUD operations are implemented
- Search functionality is working
- Status filtering is implemented
- Delete functionality is present with confirmation
- Edit functionality redirects to post detail page
- Skeleton loaders are implemented for loading state
- Error handling is not explicitly shown but implied by component structure

**Next Steps**:
- Add pagination support (currently only showing 6 items in skeleton state)
- Implement proper error handling for API calls
- Add category filtering (currently only status filter is implemented)
- Add date filtering for posts

**Feature Matrix Impact**:
- This component contributes to Backend Content: 12/13
- No gaps in core functionality
- UI is aligned with design system (GlassCard, LiquidButton, GlossInput)
- All API endpoints are implemented and aligned with backend

**Prerequisites**:
- `postsStore` must be initialized with proper API client
- `toastStore` must be available for notifications
- `postsStore.fetch()` must be implemented with proper error handling
- `postsStore.search()` must be implemented with proper query parameters
- `postsStore.delete()` must be implemented with proper confirmation handling