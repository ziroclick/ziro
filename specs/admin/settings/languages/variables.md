# Settings / Languages Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `translate_languages` | `code` | VARCHAR | ✅ |
| `translate_languages` | `name` | VARCHAR | ✅ |
| `translate_languages` | `native_name` | VARCHAR | ✅ |
| `translate_languages` | `flag` | VARCHAR | ✅ |
| `translate_enabled` | `code` | VARCHAR | ✅ |
| `translate_enabled` | `is_enabled` | INT | ✅ |
| `translate_enabled` | `is_default` | INT | ✅ |
| `translate_queue` | `target_locale` | VARCHAR | ✅ |
| `translate_queue` | `total` | INT | ✅ |
| `translate_queue` | `pending` | INT | ✅ |
| `translate_queue` | `processing` | INT | ✅ |
| `translate_queue` | `completed` | INT | ✅ |
| `translate_queue` | `failed` | INT | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/translate/languages` | Fetch all available languages | ✅ |
| GET | `/translate/enabled` | Fetch currently enabled locales | ✅ |
| GET | `/translate/queue` | Fetch translation queue status per locale | ✅ |
| POST | `/translate/disable/:code` | Disable a language | ✅ |
| POST | `/translate/enable/:code` | Enable a language and queue translations | ✅ |
| POST | `/translate/process` | Process translations in queue | ✅ |

## Stores
- `toastStore` - Manages UI toast notifications for user feedback on language actions

## Env Vars
- `TRANSLATE_API_BASE_URL` - Base URL for translation API endpoints
- `TRANSLATE_QUEUE_LIMIT` - Default limit for processing translations per batch (currently 20)

---

**Alignment Status: ❌**

**Issue Summary:**
- The frontend component for managing languages is **functionally complete** and aligns with the backend API structure.
- However, **the feature is not yet implemented in the backend** (as indicated by the ❌ in the feature matrix for `settings/languages`).
- The component is **currently in a "pre-release" or "stub" state** — it's built and ready to be deployed, but the backend endpoints it depends on are not yet implemented or are not exposed in the current API surface.

**Recommendations:**
1. ✅ **Verify Backend Implementation**: Confirm with backend team that `/translate/languages`, `/translate/enabled`, `/translate/queue`, and `/translate/disable/enable/process` endpoints are implemented and functional.
2. ⚠️ **Add Feature Flag**: Consider adding a feature flag to toggle this module until backend is ready.
3. 📝 **Update Feature Matrix**: Update `FEATURE_MATRIX.md` to reflect the correct status (currently marked as ❌, but component is built and ready for deployment once backend is ready).
4. 🔄 **Add Loading States**: The component currently has `isLoading` state, but it should also handle cases where backend endpoints return 404 or 500 — add error handling and fallback UI states.

**Next Steps:**
- ✅ Confirm backend implementation with backend team
- ✅ Add feature flag to toggle module visibility
- ✅ Update feature matrix to reflect correct status
- ✅ Add error handling for API failures

**Note:** The component is **not broken** — it's just **not yet deployable** due to missing backend endpoints. Once those are implemented, this module will be ready for production.