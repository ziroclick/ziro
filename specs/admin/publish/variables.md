# Universal Compose Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `social_accounts` | `platform` | ENUM | ✅ |
| `social_accounts` | `user_id` | UUID | ✅ |
| `social_accounts` | `connected` | BOOLEAN | ✅ |
| `social_media` | `content_id` | UUID | 🔶 (Pending mapping to content table) |
| `content` | `slug` | VARCHAR | ✅ |
| `content` | `title` | VARCHAR | ✅ |
| `content` | `status` | ENUM | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/social/connect` | Connect social account | ✅ |
| POST | `/api/social/publish` | Publish content to selected platforms | ✅ |
| GET | `/api/social/accounts` | Fetch connected social accounts | ✅ |
| POST | `/api/content` | Create new content | ✅ |
| GET | `/api/content/:id` | Fetch content by ID | ✅ |

## Stores
- `socialStore` - Manages social account connections and publishing state
- `PLATFORM_SPECS` - Configuration for supported platforms (read-only)
- `canPublish` - Determines if user has permission to publish

## Env Vars
- `NEXT_PUBLIC_SOCIAL_PLATFORMS` - Comma-separated list of supported platforms
- `NEXT_PUBLIC_API_BASE_URL` - Base URL for API endpoints
- `NEXT_PUBLIC_CONTENT_API_VERSION` - API version for content endpoints

**Alignment Notes:**
- This component is aligned with Backend Content (12/13) and Backend Social (7/7)
- The `socialStore` is the central state manager for social publishing
- The component uses `PLATFORM_SPECS` to render platform icons and names
- The publish functionality is currently mocked with an alert, awaiting integration with the socialStore's publish method
- The component is designed to work with the content system, but the content ID mapping is not yet implemented (🔶)

**Next Steps:**
1. Implement content ID mapping to `social_media` table
2. Connect `socialStore.publish()` to actual API endpoint
3. Add error handling for publish failures
4. Implement draft saving functionality

**Feature Matrix Impact:**
- Backend Content: +1 (Content creation/publishing)
- Backend Social: +0 (Already 100% complete)
- Admin UI: +0 (Component is part of the social publishing workflow)
- Public Site: +0 (This is an admin-only feature)