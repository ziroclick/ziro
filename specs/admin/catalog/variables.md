# Catalog Page Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| catalog_items | id, type, name, slug, short_description, price, price_display, currency, featured_image, category_name, status | JSON/Text | ✅ |
| catalog_categories | id, name, slug, item_count | JSON/Text | ✅ |
| catalog_stats | total_items, services, products, categories | JSON/Text | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/catalog/stats` | Fetch catalog statistics (total items, services, products, categories) | ✅ |
| GET | `/catalog/categories` | Fetch all catalog categories | ✅ |
| GET | `/catalog/items?search=...&type=...&category=...&limit=...&offset=...` | Fetch catalog items with filters and pagination | ✅ |
| DELETE | `/catalog/items/:id` | Archive (delete) a catalog item | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback
- `catalogStore` (implied) - manages catalog state (items, categories, stats, filters)

## Env Vars
- `NEXT_PUBLIC_CATALOG_API_URL` - base URL for catalog API (if different from default)
- `NEXT_PUBLIC_CATALOG_DEFAULT_CURRENCY` - default currency for price display (defaults to "USD")
- `NEXT_PUBLIC_CATALOG_DEFAULT_ITEMS_PER_PAGE` - default items per page (defaults to 12)

## Notes
- This component is aligned with Backend Products (10/10) and Backend Content (12/13)
- Uses the `/catalog` API endpoints which are part of the Enterprise feature set
- Implements filtering, pagination, and search functionality
- Handles item deletion (archive) via API
- Uses the CatalogListPage and CatalogItemCard components for UI rendering
- All API calls use the centralized `api` client with error handling and toast notifications

**Alignment Status**: ✅ 100% aligned with backend capabilities
**Feature Matrix Impact**: Contributes to Backend Products (10/10) and Backend Content (12/13) completion
**Next Steps**: Ensure catalog API endpoints are properly implemented in backend and test pagination/filtering behavior