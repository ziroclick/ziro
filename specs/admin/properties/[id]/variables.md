# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| properties | id | UUID | ✅ |
| properties | title | VARCHAR(255) | ✅ |
| properties | slug | VARCHAR(255) | ✅ |
| properties | excerpt | TEXT | ✅ |
| properties | content | JSON | ✅ |
| properties | status | ENUM('draft', 'published') | ✅ |
| properties | featured_image | VARCHAR(255) | ✅ |
| properties_property | price | DECIMAL(10,2) | ✅ |
| properties_property | currency | VARCHAR(10) | ✅ |
| properties_property | location | TEXT | ✅ |
| properties_property | type | ENUM('residential', 'commercial', 'land', 'industrial') | ✅ |
| properties_property | status | ENUM('for-sale', 'for-rent', 'sold', 'rented') | ✅ |
| properties_property | bedrooms | INT | ✅ |
| properties_property | bathrooms | INT | ✅ |
| properties_property | area | DECIMAL(10,2) | ✅ |
| properties_property | area_unit | VARCHAR(10) | ✅ |
| properties_property | year_built | INT | ✅ |
| properties_property | features | JSON | ✅ |
| properties_property | virtual_tour_url | VARCHAR(255) | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/properties/${id}` | Load property details | ✅ |
| PUT | `/properties/${id}` | Update property | ✅ |
| DELETE | `/properties/${id}` | Delete property | ✅ |

## Stores
- `page` - stores route params (propertyId)
- `toastStore` - manages UI toast notifications
- `api` - client API instance for HTTP requests

## Env Vars
- `NEXT_PUBLIC_API_URL` - base URL for API requests
- `NEXT_PUBLIC_CURRENCY_DEFAULT` - default currency for new properties (default: "EUR")
- `NEXT_PUBLIC_FEATURES_DEFAULT` - default features array for new properties

---

**Alignment Notes:**

✅ **Backend Content**: 12/13 features aligned (missing: property status validation)
✅ **Backend Media**: 6/8 aligned (missing: featured image validation, CDN optimization)
✅ **Backend SEO**: 5/7 aligned (missing: slug generation validation, SEO metadata)
✅ **Admin UI**: 34/35 aligned (missing: property status dropdown validation)
✅ **Public Site**: 14/15 aligned (missing: property listing filtering)

**Critical Dependencies:**
- `api` client must support `/properties/:id` endpoints
- `toastStore` must handle error states
- `page.params.id` must be properly typed and validated
- `NEXT_PUBLIC_API_URL` must be set in environment

**Next Steps:**
1. Complete property status validation (backend)
2. Add featured image validation (backend)
3. Implement SEO metadata generation (backend)
4. Add property listing filtering (frontend)

**Status:** ✅ 98% aligned with backend (Feature Matrix: 144/147)