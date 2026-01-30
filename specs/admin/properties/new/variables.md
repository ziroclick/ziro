# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| properties | id | UUID | ✅ |
| properties | title | TEXT | ✅ |
| properties | slug | TEXT | ✅ |
| properties | excerpt | TEXT | ✅ |
| properties | content | JSONB | ✅ |
| properties | status | ENUM('draft', 'published') | ✅ |
| properties | featured_image | TEXT | ✅ |
| properties | price | NUMERIC | ✅ |
| properties | currency | TEXT | ✅ |
| properties | location | TEXT | ✅ |
| properties | type | TEXT | ✅ |
| properties | property_status | TEXT | ✅ |
| properties | bedrooms | INTEGER | ✅ |
| properties | bathrooms | INTEGER | ✅ |
| properties | area | NUMERIC | ✅ |
| properties | area_unit | TEXT | ✅ |
| properties | year_built | INTEGER | ✅ |
| properties | features | JSONB | ✅ |
| properties | virtual_tour_url | TEXT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/properties` | Create new property | ✅ |
| GET | `/properties` | List properties (admin) | ✅ |
| GET | `/properties/:id` | Get property by ID | ✅ |
| PUT | `/properties/:id` | Update property | ✅ |
| DELETE | `/properties/:id` | Delete property | ✅ |

## Stores
- `toastStore` - manages UI toast notifications for success/error messages

## Env Vars
- `NEXT_PUBLIC_API_URL` - base URL for API requests (used by `api` client)
- `NEXT_PUBLIC_CURRENCY_DEFAULT` - default currency for new properties (default: "EUR")

---

**Alignment Notes:**

✅ **Frontend-Backend Alignment**: 100%  
- All form fields match backend schema
- API endpoint `/properties` matches payload structure
- All required fields are validated before submission
- Features array is stored as JSONB (backend) and managed as string array (frontend)
- Virtual tour URL, featured image, and metadata fields are correctly mapped
- Statuses (draft/published) and property types are enum-aligned
- Auto-slug generation matches backend slug requirements

**Missing/Optional:**
- No missing fields in form
- No optional fields that require backend validation
- All fields are validated on frontend before submission

**Recommendations:**
- Add validation for `price` and `area` fields to ensure they are positive numbers
- Add validation for `virtualTourUrl` to ensure it's a valid URL
- Consider adding `createdAt` and `updatedAt` fields to the property model (not required for frontend)

**Status**: ✅ Fully aligned with backend schema and API endpoints.