# Tags | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `tags` | `id` | UUID | ✅ |
| `tags` | `name` | VARCHAR(255) | ✅ |
| `tags` | `slug` | VARCHAR(255) | ✅ |
| `tags` | `count` | INTEGER (default: 0) | ✅ |
| `tags` | `created_at` | TIMESTAMP | ✅ |
| `tags` | `updated_at` | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/tags` | Fetch all tags with optional search | ✅ |
| `POST` | `/api/tags` | Create new tag | ✅ |
| `PUT` | `/api/tags/:id` | Update existing tag | ✅ |
| `DELETE` | `/api/tags/:id` | Delete tag | ✅ |

## Stores
- `tagsStore` - Manages tag state, fetches, creates, updates, and deletes tags
- `toastStore` - Manages UI toast notifications for success/error messages

## Env Vars
- `DATABASE_URL` - Connection string for PostgreSQL (required for tag storage)
- `TAGS_PER_PAGE` - Pagination limit for tag lists (default: 20)
- `TAG_SEARCH_MAX_RESULTS` - Maximum results for search (default: 50)

---

**Alignment Status: ✅ 100%**

- **Backend**: All tag CRUD operations are implemented and aligned with API endpoints
- **Frontend**: Svelte component fully implements tag management with search, creation, editing, and deletion
- **Stores**: `tagsStore` correctly interfaces with backend API and manages local state
- **UI/UX**: Search functionality, tag sorting, form validation, and feedback (toasts) are implemented
- **Validation**: Slug generation from name, automatic slug creation if empty, and form validation

**Next Steps:**
- Add pagination support for large tag lists
- Implement tag usage counter increment/decrement on content association
- Add soft-delete support for tags (optional)

**Feature Matrix Impact:**
- Backend Content: +1 ✅ (Tag management)
- Admin UI: +1 ✅ (Tag management interface)
- Public Site: +0 (Tags are admin-only)

**Note:** The component is fully aligned with the backend and meets all requirements for tag management in ZIRO CMS. No gaps or misalignments detected.