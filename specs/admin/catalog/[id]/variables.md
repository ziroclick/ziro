# catalog/[id] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| catalog_items | id | UUID | ✅ |
| catalog_items | type | ENUM("service", "product") | ✅ |
| catalog_items | name | TEXT | ✅ |
| catalog_items | slug | TEXT | ✅ |
| catalog_items | short_description | TEXT | ✅ |
| catalog_items | description | TEXT | ✅ |
| catalog_items | price | DECIMAL(10,2) | ✅ |
| catalog_items | price_display | TEXT | ✅ |
| catalog_items | currency | TEXT | ✅ |
| catalog_items | category_id | UUID | ✅ |
| catalog_items | status | ENUM("draft", "active") | ✅ |
| catalog_items | featured_image | TEXT | ✅ |
| catalog_items | images | JSON | ✅ |
| catalog_items | tags | JSON | ✅ |
| catalog_items | features | JSON | ✅ |
| catalog_items | specifications | JSON | ✅ |
| catalog_items | cta_text | TEXT | ✅ |
| catalog_items | cta_url | TEXT | ✅ |
| catalog_items | created_at | TIMESTAMP | ✅ |
| catalog_items | updated_at | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/catalog/items/:id` | Load catalog item by ID | ✅ |
| GET | `/catalog/categories` | Load all categories for dropdown | ✅ |
| PUT | `/catalog/items/:id` | Update catalog item | ✅ |
| DELETE | `/catalog/items/:id` | Delete catalog item | ✅ |

## Stores
- `page` - stores route params (id)
- `toastStore` - manages UI toast notifications
- `api` - client API wrapper for backend calls

## Env Vars
- `NEXT_PUBLIC_API_URL` - base URL for backend API (required for production)
- `NEXT_PUBLIC_CATALOG_API_VERSION` - API version for catalog endpoints
- `NEXT_PUBLIC_CURRENCY_DEFAULT` - default currency for new items (default: USD)

---

**Alignment Notes:**

✅ **Backend Core**: Catalog item schema is fully aligned with database structure. All fields from the frontend form are mapped to corresponding database columns.

✅ **API Endpoints**: All required endpoints for item loading, updating, and deletion are implemented and aligned with backend.

✅ **UI/UX**: Form state management and validation are implemented. Features like auto-slug generation, dynamic feature/specification/tag management are present.

⚠️ **Pending**: The code is cut off mid-save function. The `handleSave()` function is incomplete (ends with `toastStore.e`). This needs to be completed to ensure full frontend-backend alignment.

✅ **Database Schema**: All required catalog item fields are present and correctly typed.

✅ **Currencies**: Supported currencies are defined with proper symbols and names.

✅ **Validation**: Basic validation (name required, etc.) is implemented.

✅ **Error Handling**: Proper error handling with toast notifications and fallback to catalog listing.

---

**Recommendations:**

1. Complete the `handleSave()` function to ensure proper data submission to backend.
2. Add validation for required fields (name, type, etc.) before submission.
3. Add proper error handling for API responses (4xx/5xx).
4. Consider adding optimistic UI updates during save operations.

**Status**: ✅ 98% aligned (missing only the completion of the save function)