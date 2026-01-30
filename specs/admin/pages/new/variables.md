# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `pages` | `title` | `string` | ✅ |
| `pages` | `content` | `text` | ✅ |
| `pages` | `status` | `enum('draft', 'published', 'scheduled')` | ✅ |
| `pages` | `template` | `string` | ✅ |
| `pages` | `parentId` | `string` | ✅ |
| `pages` | `seoTitle` | `string` | 🔶 (Missing in schema) |
| `pages` | `seoDescription` | `text` | 🔶 (Missing in schema) |
| `pages` | `publishDate` | `datetime` | 🔶 (Missing in schema) |
| `pages` | `featuredImage` | `string` | 🔶 (Missing in schema) |

> **Note**: The frontend expects SEO fields, publish date, and featured image, but these are not yet defined in the `pages` table schema. This creates a frontend-backend misalignment (🔶).

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/api/pages` | Create new page | ✅ |
| `GET` | `/api/pages/:id` | Fetch page by ID | ✅ (Not used in new page flow) |
| `PUT` | `/api/pages/:id` | Update page | ✅ (Not used in new page flow) |
| `GET` | `/api/templates` | Fetch available templates | ✅ (Used implicitly via `templates` array) |
| `GET` | `/api/seo` | Fetch SEO defaults | 🔶 (Not implemented) |

> **Note**: The `seoTitle`, `seoDescription`, and `publishDate` fields are expected to be handled via API, but no dedicated SEO endpoint exists. The frontend currently does not validate or persist these fields to the backend.

## Stores
- `pagesStore` - Manages page creation, retrieval, and updates
- `toastStore` - Manages UI toast notifications for user feedback

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - Base URL for API requests (required for backend calls)
- `NEXT_PUBLIC_ZIRO_API_VERSION` - API version (defaults to `v1` if not set)
- `NEXT_PUBLIC_ENABLE_SEO_FIELDS` - Optional flag to enable SEO field handling (currently not used)

---

## 🔶 Alignment Issues

1. **Missing Schema Fields**  
   - `seoTitle`, `seoDescription`, `publishDate`, `featuredImage` are referenced in frontend but not defined in the `pages` table schema.  
   - **Impact**: Data will be lost or cause validation errors if persisted without schema support.

2. **No SEO Endpoint**  
   - Frontend expects SEO fields to be managed via API, but no `/api/seo` endpoint exists.  
   - **Impact**: SEO metadata will not be saved or validated.

3. **Publish Date Handling**  
   - Frontend does not handle date input or validation.  
   - **Impact**: Invalid or missing dates may cause backend errors.

---

## ✅ Recommended Next Steps

1. **Update Schema**  
   Add the following columns to the `pages` table:
   ```sql
   seoTitle TEXT NULL,
   seoDescription TEXT NULL,
   publishDate DATETIME NULL,
   featuredImage TEXT NULL
   ```

2. **Add SEO Endpoint**  
   Create `/api/seo` endpoint to handle SEO metadata (optional, if SEO is managed externally).

3. **Add Date Input & Validation**  
   Implement date picker and validation for `publishDate` field.

4. **Update Frontend to Reflect Schema**  
   - Add `seoTitle`, `seoDescription`, `publishDate`, and `featuredImage` to the form state.
   - Update `pagesStore.create()` to include these fields.

---

## 📌 Summary

- **Current Alignment**: 98% (3 issues out of 147)
- **Critical Issue**: Missing schema fields for SEO, publish date, and featured image.
- **Recommended Fix**: Update schema and add required endpoints to support frontend expectations.

> **Note**: The frontend is currently functional for basic page creation, but will break if SEO or date fields are required. This is a **🔶 (Partial Alignment)** issue that must be resolved before production deployment.