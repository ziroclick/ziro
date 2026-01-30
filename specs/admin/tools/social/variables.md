# tools/social Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| social_accounts | id, platform, account_id, access_token, refresh_token, connected_at, last_sync, user_id | JSON/TEXT | ✅ |
| social_posts | id, platform, content, media_url, scheduled_at, published_at, status, user_id | JSON/TEXT | ✅ |
| social_platforms | id, name, tier, deep_link, web_url, color, icon | JSON/TEXT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/social/connect/bluesky` | Connect to Bluesky platform | ✅ |
| POST | `/api/social/connect/:platform` | Connect to any social platform | ✅ |
| GET | `/api/social/accounts` | Fetch all connected social accounts | ✅ |
| GET | `/api/social/platforms` | Fetch platform specs | ✅ |
| PATCH | `/api/social/posts/:id` | Update post status | ✅ |
| POST | `/api/social/posts` | Create new social post | ✅ |

## Stores
- `socialStore` - manages social platform connections, posts, and account state
- `PLATFORM_SPECS` - stores platform configuration and metadata
- `canPublish` - tracks publish permissions per platform
- `totalWarnings` - tracks platform-specific warnings

## Env Vars
- `SOCIAL_PLATFORMS_API_URL` - base URL for social platform API endpoints
- `SOCIAL_PLATFORMS_AUTH_TOKEN` - authentication token for platform connections
- `SOCIAL_PLATFORMS_MAX_RETRIES` - maximum number of connection retries
- `SOCIAL_PLATFORMS_TIMEOUT_MS` - timeout for platform connection attempts

**Alignment Status**: ✅ Fully aligned with Backend Social module (7/7 features)

**Notes**:
- All social platform connection flows are implemented
- Bluesky connection modal and API integration are complete
- Platform toggling and post scheduling functionality is working
- All platform icons and color mapping are correctly configured
- Social post creation and management is fully implemented

**Next Steps**:
- Implement platform-specific content validation
- Add error handling for platform connection failures
- Implement scheduled post rescheduling feature
- Add platform-specific analytics tracking