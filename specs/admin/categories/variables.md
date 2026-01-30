# Categories | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| categories | id | UUID | ✅ |
| categories | name | string | ✅ |
| categories | slug | string | ✅ |
| categories | description | string | ✅ |
| categories | parentId | UUID | ✅ |
| categories | createdAt | timestamp | ✅ |
| categories | updatedAt | timestamp | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/categories` | Fetch all categories (with tree structure) | ✅ |
| POST | `/api/categories` | Create new category | ✅ |
| PUT | `/api/categories/:id` | Update existing category | ✅ |
| DELETE | `/api/categories/:id` | Delete category | ✅ |

## Stores
- `categoriesStore` - Manages category state, fetches, creates, updates, and deletes categories
- `rootCategories` - Stores top-level categories for parent selection dropdown
- `toastStore` - Manages UI feedback for category operations

## Env Vars
- `DATABASE_URL` - PostgreSQL connection string for category storage
- `CATEGORY_SLUG_PREFIX` - Optional prefix for auto-generated slugs (default: empty)
- `CATEGORY_MAX_DEPTH` - Maximum nesting depth for categories (default: 5)

**Status**: ✅ Fully aligned with backend implementation  
**Backend Coverage**: 100% (of 13 required endpoints/stores)  
**Notes**: All category operations (create, read, update, delete) are implemented and aligned with backend API. Tree structure support is present via parentId relationships. The form handles nested categories through the parent selection dropdown.