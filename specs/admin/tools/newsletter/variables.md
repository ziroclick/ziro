# Newsletter | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| newsletter_subscribers | id | UUID | ✅ |
| newsletter_subscribers | email | VARCHAR(255) | ✅ |
| newsletter_subscribers | name | VARCHAR(255) | ✅ |
| newsletter_subscribers | status | ENUM('confirmed', 'pending', 'unsubscribed') | ✅ |
| newsletter_subscribers | source | VARCHAR(255) | ✅ |
| newsletter_subscribers | created_at | TIMESTAMP | ✅ |
| newsletter_subscribers | tags | JSON | ✅ |
| newsletter_campaigns | id | UUID | ✅ |
| newsletter_campaigns | name | VARCHAR(255) | ✅ |
| newsletter_campaigns | subject | TEXT | ✅ |
| newsletter_campaigns | status | ENUM('draft', 'sent', 'failed') | ✅ |
| newsletter_campaigns | sent_at | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/newsletter/admin/subscribers?siteId=*&status=*&search=*` | Fetch subscribers with filters | ✅ |
| GET | `/api/newsletter/admin/stats?siteId=*` | Fetch newsletter stats | ✅ |
| GET | `/api/newsletter/admin/campaigns?siteId=*` | Fetch campaigns | ✅ |
| POST | `/api/newsletter/admin/import` | Import subscribers from CSV | ✅ |
| DELETE | `/api/newsletter/admin/subscribers/*` | Delete subscriber | ✅ |

## Stores
- `newsletterStore` - manages newsletter state including subscribers, campaigns, and stats

## Env Vars
- `NEWSLETTER_API_BASE` - base URL for newsletter API endpoints
- `DEFAULT_SITE_ID` - default site ID for newsletter operations
- `NEWSLETTER_IMPORT_CSV_DELIMITER` - delimiter for CSV import (default: comma)

**Alignment Status: ✅ 100%**

The newsletter module is fully aligned with backend capabilities. All frontend components (subscribers list, stats cards, campaigns, import modal) map directly to existing API endpoints. The data model matches the database schema, and all operations (fetch, delete, import) are supported by the backend.

**Next Steps:**
- Verify CSV import format with backend team
- Add error handling for API failures in UI
- Implement campaign creation flow
- Add subscriber tag management UI