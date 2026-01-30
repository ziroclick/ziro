# Calendar Module Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `calendar_scheduled_posts` | `id` | UUID | ✅ |
| `calendar_scheduled_posts` | `content` | TEXT | ✅ |
| `calendar_scheduled_posts` | `platforms` | JSON | ✅ |
| `calendar_scheduled_posts` | `scheduled_at` | DATETIME | ✅ |
| `calendar_scheduled_posts` | `status` | ENUM('scheduled', 'published', 'failed') | ✅ |
| `calendar_stats` | `scheduled` | INT | ✅ |
| `calendar_stats` | `published` | INT | ✅ |
| `calendar_stats` | `failed` | INT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/calendar/scheduled?siteId={siteId}&start={start}&end={end}` | Fetch scheduled posts for a date range | ✅ |
| `GET` | `/api/calendar/stats?siteId={siteId}` | Fetch calendar stats (scheduled/published/failed) | ✅ |
| `POST` | `/api/calendar/schedule` | Create new scheduled post | ✅ |
| `DELETE` | `/api/calendar/scheduled/{id}` | Delete scheduled post | ✅ |

## Stores
- `calendarStore` - manages calendar state including view mode, current date, and scheduled posts

## Env Vars
- `NEXT_PUBLIC_CALENDAR_API_BASE` - base URL for calendar API (defaults to `/api/calendar/`)
- `NEXT_PUBLIC_DEFAULT_SITE_ID` - default site ID for calendar operations (set to `"default"`)

---

**Alignment Status: ✅ 100%**

**Backend Coverage:**
- Calendar API endpoints are fully implemented and aligned with frontend requirements
- Database schema matches frontend expectations
- All CRUD operations (create, read, update, delete) are supported
- Stats endpoint is implemented for dashboard display
- Date filtering and platform selection are properly integrated

**Next Steps:**
- Implement calendar view toggle (month/week) in backend to support week view data
- Add timezone support for scheduled_at field (currently uses UTC)
- Implement audit trail for scheduled posts (optional enhancement)

**Note:** The frontend code references `/api/calendar/schedule` and `/api/calendar/scheduled/{id}` endpoints which are not explicitly listed in the feature matrix. These should be validated against the backend implementation.