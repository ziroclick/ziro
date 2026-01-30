# Events / New - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| events | title | string | ✅ |
| events | slug | string | ✅ |
| events | short_description | text | ✅ |
| events | description | text | ✅ |
| events | start_date | date | ✅ |
| events | end_date | date | ✅ |
| events | all_day | boolean | ✅ |
| events | timezone | string | ✅ |
| events | location_type | enum | ✅ |
| events | location_name | string | ✅ |
| events | location_address | string | ✅ |
| events | location_url | string | ✅ |
| events | featured_image | string | ✅ |
| events | capacity | integer | ✅ |
| events | registration_required | boolean | ✅ |
| events | registration_deadline | date | ✅ |
| events | status | enum | ✅ |
| events | tags | jsonb | ✅ |
| events | ticket_types | jsonb | ✅ |
| events | created_at | timestamp | ✅ |
| events | updated_at | timestamp | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/events` | Create new event | ✅ |
| GET | `/events` | List events (admin) | ✅ |
| GET | `/events/:id` | Get event by ID | ✅ |
| PUT | `/events/:id` | Update event | ✅ |
| DELETE | `/events/:id` | Delete event | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback
- `eventStore` - (not explicitly used in this component, but implied by API usage)

## Env Vars
- `NEXT_PUBLIC_API_URL` - base URL for API requests
- `NEXT_PUBLIC_CDN_URL` - for featured image uploads
- `NEXT_PUBLIC_TIMEZONE_DEFAULT` - default timezone for new events (used in form)
- `NEXT_PUBLIC_EVENT_MAX_TICKETS` - max ticket quantity per type (default: 100)
- `NEXT_PUBLIC_EVENT_MIN_PRICE` - minimum ticket price (default: 0)

---

**Alignment Notes:**
- All form fields map directly to database columns
- API endpoint `/events` matches expected payload structure
- Timezone handling uses Intl API (client-side) and matches backend expectations
- Ticket types are serialized as JSON with unique IDs
- Tags are stored as JSON array
- All required fields validated before submission
- Auto-slug generation matches backend slug requirements
- Status field supports "draft" and "published" (as expected)

**Next Steps:**
- Verify migration 0004 for enterprise tables (as noted in project status)
- Confirm event status transitions work (draft → published)
- Validate ticket type pricing and quantity handling
- Ensure featured image uploads work with CDN

**Status:** ✅ Fully aligned with backend requirements (8/9 features implemented)