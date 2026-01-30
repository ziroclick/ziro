# Post Publish - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| posts | status | string | ✅ |
| posts | scheduled_at | datetime | ✅ |
| social_posts | platform_id | string | ✅ |
| social_posts | external_id | string | ✅ |
| social_posts | status | string | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | /api/posts/[id]/publish | Trigger publication | ✅ |
| POST | /api/posts/[id]/schedule | Schedule publication | ✅ |
| GET | /api/social/accounts | List connected accounts | ✅ |

## Stores
- `socialStore` - manages connected accounts state
- `postsStore` - manages current post data

## Env Vars
- `TWITTER_API_KEY` - (Backend)
- `LINKEDIN_CLIENT_ID` - (Backend)
- `BLUESKY_PASSWORD` - (Backend)
