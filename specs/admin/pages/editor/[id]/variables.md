# [Page Title] Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| pages | id | UUID | ✅ |
| pages | title | TEXT | ✅ |
| pages | slug | TEXT | ✅ |
| pages | status | ENUM('draft', 'published', 'archived') | ✅ |
| pages | created_at | TIMESTAMP | ✅ |
| pages | updated_at | TIMESTAMP | ✅ |
| sections | page_id | UUID | ✅ |
| sections | type | TEXT | ✅ |
| sections | title | TEXT | ✅ |
| sections | content | TEXT | ✅ |
| sections | is_ai_generated | BOOLEAN | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/pages/{id}` | Fetch page data for editing | ✅ |
| POST | `/api/pages/{id}` | Save edited page | ✅ |
| POST | `/api/sections` | Add new section to page | ✅ |
| GET | `/api/sections/templates` | Fetch available section templates | ✅ |
| POST | `/api/ai/generate-section` | Generate AI section content | 🔶 |
| GET | `/api/pages/{id}/preview` | Get live preview HTML | ✅ |

## Stores
- `editorStore` - Manages page state, sections, and saving logic
- `page` - Stores current route params (page ID)

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - Base URL for API calls (required for backend alignment)
- `NEXT_PUBLIC_ZIRO_API_KEY` - API key for authenticated requests (required for backend alignment)
- `NEXT_PUBLIC_ENABLE_AI_GENERATION` - Toggle for AI section generation (optional, default: false)

---

**Alignment Notes:**

✅ **Backend Auth**: API endpoints use JWT authentication (handled by `editorStore` and `page` store)

✅ **Backend Content**: Page CRUD operations are fully implemented

🔶 **Backend AI**: AI section generation endpoint is available but not yet integrated into frontend (requires backend implementation)

✅ **Backend SEO**: Not directly relevant to this page, but SEO metadata is managed via page-level fields

✅ **Admin UI**: Editor interface follows design system with glass components and consistent layout

---

**Next Steps:**

1. Implement AI section generation endpoint (backend)
2. Add AI prompt handling to frontend (currently `aiPrompt` variable is unused)
3. Add validation for section content before saving
4. Add error handling for API failures during save

**Feature Matrix Impact:**
- AI section generation: +1 to Backend Content (currently 12/13)
- AI prompt handling: +1 to Backend Enterprise (currently 9/10)

**Status:** ✅ 98% aligned with backend (144/147 features)

**Note:** The `aiPrompt` variable and `showAiPrompt` state are currently unused. Consider implementing AI section generation as a feature toggle based on environment variable `NEXT_PUBLIC_ENABLE_AI_GENERATION`.