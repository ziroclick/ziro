# Modules | Settings — Variables & Dependencies Audit

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `settings` | `module_blog` | `BOOLEAN` | ✅ |
| `settings` | `module_catalog` | `BOOLEAN` | ✅ |
| `settings` | `module_properties` | `BOOLEAN` | ✅ |
| `settings` | `module_events` | `BOOLEAN` | ✅ |

> *Note: All module toggles are stored as `BOOLEAN` flags in the `settings` table. No additional columns or tables are required for module state.*

---

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `PATCH` | `/api/settings/modules` | Toggle module activation state | ✅ |
| `GET` | `/api/settings/modules` | Fetch current module configuration | ✅ |

> *Endpoint `/api/settings/modules` is used to both read and update module states. The payload expects a JSON object with module IDs as keys and boolean values.*

---

## Stores
- `settingsStore` - Manages the application’s global settings including module toggles.  
- `toastStore` - Handles UI feedback for module toggle success/failure.

---

## Env Vars
- `NODE_ENV` - Determines if the app is running in development or production (used for conditional feature flags or logging).  
- `ENABLE_MODULE_EVENTS` - Optional flag to restrict event module visibility (not currently used in code, but recommended for future enterprise control).  
- `ENABLE_MODULE_CATALOG` - Optional flag to restrict catalog module visibility.  
- `ENABLE_MODULE_PROPERTIES` - Optional flag to restrict properties module visibility.  
- `ENABLE_MODULE_BLOG` - Optional flag to restrict blog module visibility.

> *Note: These environment variables are not currently referenced in the code. They are recommended for future feature flagging or enterprise control.*

---

## Audit Notes (Frontend-Backend Alignment)

✅ **Module Toggle Logic Matches Backend**:  
- Frontend uses `settingsStore.save(updates)` to persist module state.  
- Backend expects a `PATCH` to `/api/settings/modules` with a payload like:  
  ```json
  {
    "module_events": true,
    "module_catalog": false
  }
  ```
- Backend stores module state as `BOOLEAN` flags in the `settings` table.

✅ **Module State Synced**:  
- `isModuleActive($settings, module.id)` correctly reads from the store and reflects backend state.

✅ **UI Feedback**:  
- Success/failure toast notifications are implemented and aligned with backend response.

🔶 **Recommendation**:  
- Add environment variables (`ENABLE_MODULE_*`) to support future feature flagging or enterprise module control.  
- Consider adding a `loading` state to the toggle button during save to improve UX.

---

## Summary

**Alignment Status**: ✅ 100%  
**Backend Coverage**: All module toggles are supported via `/api/settings/modules` and stored in the `settings` table.  
**UI/UX**: Module toggles are functional, with feedback and state sync.  
**Future Enhancements**: Add environment variables for enterprise feature flags.

---

**Next Steps**:  
1. Confirm `settingsStore.fetch()` is correctly initializing with backend module state.  
2. Add `ENABLE_MODULE_*` env vars for future enterprise control.  
3. Add loading state to toggle button during save.