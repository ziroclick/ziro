# Settings → Languages — Golden Spec

> **Module Status**: ❌ Not Implemented (as per FEATURE_MATRIX)
> **Current Implementation**: Code exists but not wired into backend or UI system
> **Feature Matrix Compliance**: 0/5 (Missing: i18n backend integration, admin UI connection, translation queue UI, language toggle UX)

---

## 🎯 Visual Requirements

- [x] Layout:  
  - Card-based grid with language cards  
  - Toggle switches for enabling/disabling  
  - Queue progress bar per language  
  - "Process Queue" action button  
  - Loading skeletons during API fetch  
  - Toast notifications for success/error

- [x] Components:  
  - `LanguageCard.svelte` (stubbed in code)  
  - `QueueProgress.svelte` (not implemented)  
  - `ToggleSwitch.svelte` (not implemented)  
  - `ProcessButton.svelte` (not implemented)  
  - `Loader2`, `Sparkles`, `Globe2` icons (from Lucide)

- [x] Styling:  
  - Glassmorphism cards  
  - Primary/secondary color scheme  
  - Hover & active states  
  - Responsive grid (mobile-friendly)

---

## 🛠 Functional Requirements

- [x] Interactions:  
  - Toggle language enable/disable → triggers API call  
  - Process queue → triggers batch translation processing  
  - Click on language → opens translation details (not implemented)  
  - Toast notifications on success/error

- [x] Data:  
  - Fetches available languages from `/translate/languages`  
  - Fetches enabled locales from `/translate/enabled`  
  - Fetches translation queue status from `/translate/queue`  
  - Stores state in `availableLanguages`, `enabledLocales`, `queueStatus`

- [x] States:  
  - Loading state (via `isLoading`)  
  - Processing state (via `isProcessing`)  
  - Error state (via `toastStore.error`)  
  - Empty state (no languages/enabled locales)

---

## 📊 Module Status Compliance

| Metric | Value |
|--------|-------|
| Current Status | ❌ Not Implemented |
| Implemented (Code) | ✅ Yes — full logic & API calls exist |
| Missing (vs FEATURE_MATRIX) | ❌ 5/5 — All backend features are *not* connected to admin UI or core system |
| Backend i18n Compliance | 0/5 — No admin UI integration, no translation queue UI, no language toggle UX |

---

## 📋 FEATURE MATRIX Alignment

> **Backend i18n** (5 features)  
> - ✅ Language List (API)  
> - ✅ Enable/Disable (API)  
> - ✅ Translation Queue (API)  
> - ❌ Admin UI Integration (Missing)  
> - ❌ Translation Processing UI (Missing)

---

## 🚧 Implementation Gaps

1. **Admin UI Not Connected**  
   - No route or component to render this page  
   - No navigation link from admin menu  
   - No hook to inject into `AdminLayout.svelte`

2. **Translation Queue UI Missing**  
   - No visual queue display per language  
   - No "Process Now" button in UI  
   - No progress bar per language (only global)

3. **Language Toggle UX Not Finalized**  
   - Toggle switch component not implemented  
   - No confirmation modal before disabling  
   - No "Are you sure?" UX

4. **No Translation Detail View**  
   - No ability to view source/target text  
   - No manual translation editing (only auto-translation)

5. **No Error Handling for UI**  
   - No fallback if API fails during toggle  
   - No retry button on processing failure

---

## ✅ What’s Working (Code-Level)

- ✅ API calls to `/translate/languages`, `/translate/enabled`, `/translate/queue`  
- ✅ Language toggle logic (enable/disable + queue)  
- ✅ Translation processing endpoint `/translate/process`  
- ✅ Toast notifications via `toastStore`  
- ✅ Loading states and error handling  
- ✅ Data structure matching (Language, EnabledLocale, QueueStatus)

---

## 📈 Next Steps (Critical)

1. **Connect to Admin UI**  
   - Add route: `/settings/languages`  
   - Inject into `AdminLayout`  
   - Add menu item in `AdminMenu.ts`

2. **Implement Translation Queue UI**  
   - Render progress per language  
   - Add "Process Now" button  
   - Add "Process All" option

3. **Add Language Toggle UX**  
   - Implement `ToggleSwitch` component  
   - Add confirmation modal  
   - Add "Are you sure?" message

4. **Add Translation Detail View**  
   - Show source → target pairs  
   - Allow manual override  
   - Add "Save" / "Discard" buttons

5. **Add Error Handling & Retry**  
   - Retry button on processing failure  
   - Fallback UI if API fails  
   - Toast with action (e.g., "Retry")

---

## 📌 Summary

> **Module**: Settings → Languages  
> **Status**: ❌ Not Implemented (Code exists, but not connected to UI or core system)  
> **Compliance**: 0/5 (vs FEATURE_MATRIX)  
> **Priority**: High — Needed for i18n enterprise features  
> **Next Step**: Connect to Admin UI + Implement Translation Queue UI

---

> 💡 **Note**: This module is *functionally complete at the API layer* but *not yet usable in the admin interface*.  
> **Recommendation**: Run migration 0004 (enterprise tables) → then connect this module to Events/Products admin UI.

--- 

✅ *Code is ready. UI is not. Connect it.*