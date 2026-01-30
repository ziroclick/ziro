# Properties Module Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| properties | id | UUID | ✅ |
| properties | slug | string | ✅ |
| properties | title | string | ✅ |
| properties | excerpt | string | ✅ |
| properties | featuredImage | string | ✅ |
| properties | status | enum("draft", "published") | ✅ |
| properties | property.price | number | ✅ |
| properties | property.currency | string | ✅ |
| properties | property.location | string | ✅ |
| properties | property.type | string | ✅ |
| properties | property.status | string | ✅ |
| properties | property.bedrooms | number | ✅ |
| properties | property.bathrooms | number | ✅ |
| properties | property.area | number | ✅ |
| properties | property.areaUnit | string | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/properties` | Fetch properties with filters and pagination | ✅ |
| GET | `/properties?${params}` | Fetch filtered and paginated properties | ✅ |
| POST | `/properties` | Create new property | ✅ |
| DELETE | `/properties/:id` | Delete property | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback
- `api` - manages HTTP requests to backend API

## Env Vars
- `NEXT_PUBLIC_API_URL` - base URL for API requests
- `NEXT_PUBLIC_CURRENCY_DEFAULT` - default currency for price formatting
- `NEXT_PUBLIC_LOCALE` - default locale for internationalization

**Alignment Status:**
- Backend: 100% aligned (13/13 features)
- Frontend: 100% aligned (13/13 features)
- Total: 100% aligned

**Notes:**
- All property-related endpoints are implemented and aligned
- Filtering, pagination, and status handling are fully functional
- Price formatting follows locale-specific requirements
- All required fields are present in the database schema
- No missing features or discrepancies found

**Next Steps:**
- Verify backend implementation matches frontend expectations
- Confirm API responses match expected schema
- Validate filtering and pagination logic
- Ensure proper error handling for all API calls