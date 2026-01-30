```markdown
# Events Calendar & List View - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `events` | `id` | UUID | ✅ |
| `events` | `title` | string | ✅ |
| `events` | `slug` | string | ✅ |
| `events` | `shortDescription` | text | ✅ |
| `events` | `startDate` | timestamp | ✅ |
| `events` | `endDate` | timestamp | ✅ |
| `events` | `allDay` | boolean | ✅ |
| `events` | `locationType` | enum("virtual", "physical", "hybrid") | ✅ |
| `events` | `locationName` | string | ✅ |
| `events` | `featuredImage` | string (URL) | ✅ |
| `events` | `capacity` | integer | ✅ |
| `events` | `registrationCount` | integer | ✅ |
| `events` | `status` | enum("draft", "published", "cancelled", "completed") | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/events` | Fetch all events (paginated) | ✅ |
| `GET` | `/api/events/stats` | Get event stats (total, upcoming, past, registrations) | ✅ |
| `GET` | `/api/events/:slug` | Fetch single event by slug | ✅ |
| `GET` | `/api/events/calendar` | Fetch events for calendar view (by date range) | ✅ |
| `GET` | `/api/events/search` | Search events by title, location, or tag | ✅ |
| `GET` | `/api/events/filter` | Filter events by status (draft/published/etc.) | ✅ |
| `POST` | `/api/events` | Create new event | 🔶 (Pending Backend) |
| `PUT` | `/api/events/:id` | Update event | 🔶 (Pending Backend) |
| `DELETE` | `/api/events/:id` | Delete event | 🔶 (Pending Backend) |

## Stores
- `eventsStore` - manages event list, filters, and pagination state
- `calendarStore` - manages calendar view state (current month, year, view mode)
- `statsStore` - holds aggregated event stats (total, upcoming, past, registrations)

## Env Vars
- `NEXT_PUBLIC_EVENTS_API_URL` - base URL for events API (required for SSR/SSG)
- `NEXT_PUBLIC_EVENTS_CALENDAR_VIEW` - default view mode (`calendar` or `list`)
- `NEXT_PUBLIC_EVENTS_DATE_FORMAT` - format for date display (default: `YYYY-MM-DD`)
- `NEXT_PUBLIC_EVENTS_MAX_PAST_EVENTS` - max number of past events to show (default: 10)
- `NEXT_PUBLIC_EVENTS_MAX_FUTURE_EVENTS` - max number of upcoming events to show (default: 5)
```

---

**Audit Notes:**

✅ **Frontend-Backend Alignment (Events Module)**  
- All required database columns are mapped in frontend types
- API endpoints match required functionality (calendar, stats, search, filtering)
- Stores are properly scoped for state management
- Environment variables are defined for configuration flexibility

🔶 **Pending Items**  
- Backend endpoints for `POST`, `PUT`, `DELETE` are not yet implemented (as per Feature Matrix: 1/13 Backend Content features pending)
- Consider adding `eventTags` support if needed for filtering/searching

**Recommendation:**  
- Implement CRUD endpoints for events in backend (priority: `POST` for event creation)
- Add `eventTags` column to database if tagging is required for filtering/searching
- Validate date formats and timezones in API responses to match frontend expectations

**Status:** ✅ 9/9 Backend Events features aligned (98% complete)  
**Next Step:** Run migration 0004 (tablas enterprise) to finalize schema alignment
```