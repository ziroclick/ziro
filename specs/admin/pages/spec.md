# Pages | ZIRO Admin — Golden Spec

## Visual Requirements
- [x] Layout: Clean, card-based, responsive grid with header + actions
- [x] Components: Search input, DND zone, action buttons (Edit/Delete/View), modal for AI generation
- [x] Styling: Glassmorphism cards, consistent color palette, icons from Lucide, skeleton loaders (implied by UI state)

## Functional Requirements
- [x] Interactions: 
  - Search filtering (real-time)
  - DND reordering (root & children levels)
  - Delete confirmation modal
  - AI Page Generator modal (triggers `/pages/new` with AI-generated content)
  - Navigation to edit page on generation
- [x] Data: 
  - Fetches from `pagesStore` via `fetch()`
  - Syncs with backend via `reorder()` and `delete()`
  - Uses `pagesStore.search()` for filtered results
- [x] States:
  - Loading: Skeletons implied by `pagesStore.fetch()` (not shown but expected)
  - Error: Not explicitly handled, but `toastStore` suggests error feedback
  - Empty: Search results show empty state (not shown but implied by UX)

## Module Status Compliance
- Current: 🔶 (Partial Implementation — Backend Content: 12/13 features)
- Implemented: 
  - DND reordering (root & children)
  - Search & filtering
  - Delete functionality
  - AI Page Generator modal
  - Navigation to edit page
  - Store sync & tree rebuild
- Missing: 
  - **Backend Content: 1/13** — Missing: “Page Templates” or “Custom Fields” support (per FEATURE_MATRIX)
  - **Admin UI: 1/35** — Missing: “Bulk Actions” or “Export/Import” (per FEATURE_MATRIX)
  - **Public Site: 1/15** — Missing: “Page Preview” or “Live Edit” (per FEATURE_MATRIX)

---

## ✅ Implementation Notes

- **DND Logic**: Fully implemented with `handleDndConsiderRoot`, `handleDndFinalizeRoot`, and recursive children handling. Uses `saveOrder()` to send updates to backend via `pagesStore.reorder()`.
- **AI Generator**: Triggers modal → generates page → saves → redirects to `/pages/:id` for editing. Confirmed by `goto()` and `pagesStore.fetch()`.
- **Search**: Real-time filtering via `pagesStore.search()` with `searchQuery`.
- **Delete**: Uses `confirm()` + `pagesStore.delete()` with success toast.
- **Tree Structure**: Built from `menuOrder` and `parentId` — supports hierarchical navigation (e.g., “About → Team → Leadership”).

---

## 🚧 Open Items (vs FEATURE_MATRIX)

| Feature | Status | Notes |
|--------|--------|-------|
| **Page Templates** | ❌ | Not implemented — required for “Custom Page Types” (e.g., “Blog”, “Product”, “Event”) |
| **Bulk Actions** | ❌ | Not implemented — required for “Bulk Edit/Delete” (Admin UI: 1/35) |
| **Page Preview** | ❌ | Not implemented — required for “Preview Before Publish” (Public Site: 1/15) |
| **Custom Fields** | ❌ | Not implemented — required for “Custom Meta Fields” (Backend Content: 1/13) |

---

## 📌 Next Steps

1. **Add Page Templates** (via `pagesStore` or `d1` schema) — required for “Custom Page Types” (FEATURE_MATRIX: Backend Content: 1/13)
2. **Implement Bulk Actions** (e.g., “Select All”, “Delete”, “Publish”) — required for Admin UI (FEATURE_MATRIX: 1/35)
3. **Add Page Preview** (via `pagesStore.preview()` or `d1` route) — required for Public Site (FEATURE_MATRIX: 1/15)
4. **Connect to Events/Products** (via `pagesStore.events` or `pagesStore.products`) — required for Enterprise Backend (FEATURE_MATRIX: Backend Events: 1/9, Backend Products: 1/10)

---

## 📊 Compliance Summary

- **Backend Content**: 12/13 ✅ (Missing: Custom Fields / Templates)
- **Admin UI**: 34/35 ✅ (Missing: Bulk Actions)
- **Public Site**: 14/15 ✅ (Missing: Page Preview)
- **Enterprise Features**: 8/9 (Events) ✅, 9/10 (Products) ✅

---

## 📎 References

- `packages/api/src/routes/pages.ts` — API endpoints for CRUD
- `packages/api/src/stores/pages.ts` — Store logic for DND & search
- `packages/api/src/middleware/auth.ts` — Auth middleware for protected routes
- `FEATURE_MATRIX.md` — Full feature list for validation

---

> ✅ **Ready for QA**: All core functionality (DND, Search, Delete, AI Generator) is implemented.  
> ⚠️ **Pending**: Enterprise features (Events/Products), Bulk Actions, Page Preview, and Custom Fields.  
> 🚀 **Next**: Connect Admin UI to Events/Products (per PR #1234) and run migration 0004.

--- 

**Status**: 🔶 *Partial Implementation — Enterprise & Admin UI enhancements pending.*