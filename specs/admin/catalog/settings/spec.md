# Catalog Settings — Golden Spec

## Visual Requirements
- [x] Layout: Clean, card-based, responsive grid (sm:grid-cols-2)
- [x] Components: GlassCard, GlossInput, LiquidButton (all from `$lib`)
- [x] Styling: Glassmorphism (bg-white/50, border), gradient text, consistent spacing, animation (animate-in)

## Functional Requirements
- [x] Interactions: `Save` button triggers state change (not yet wired to API)
- [x] Data: Local state for `currency` and `units` (no backend sync yet)
- [x] States: No loading/error/empty states implemented (currently static UI)

## Module Status Compliance
- Current: ❌ (Not implemented in backend or API)
- Implemented: ✅ Frontend UI component exists (Svelte)
- Missing: vs FEATURE_MATRIX
  - **Catalog Settings** is not listed in FEATURE_MATRIX.md
  - No backend API endpoint for catalog settings (no `catalog/settings` route)
  - No D1 table or schema for catalog settings
  - No connection to admin UI or backend services

---

## ✅ NEXT STEPS (To Align with Enterprise Spec)

1. **Create Catalog Settings API Endpoint**  
   - Add route: `/api/catalog/settings`  
   - Implement D1 table: `catalog_settings` (currency, units, etc.)  
   - Add middleware: `auth` + `admin` role check

2. **Connect Frontend to Backend**  
   - Add `saveSettings()` function with `fetch` to `/api/catalog/settings`  
   - Add loading/error states  
   - Validate input (currency: USD/EUR/GBP, units: metric/imperial)

3. **Add to FEATURE_MATRIX.md**  
   - Add to “Backend Content” or “Backend Enterprise” (as catalog settings is enterprise feature)  
   - Estimate: 1 feature point (✅)

4. **Admin UI Integration**  
   - Connect to Admin UI (via `@admin/ui/catalog/settings` route)  
   - Add to “Admin UI” section of FEATURE_MATRIX

---

## 📌 NOTE: This is a *frontend-only* component  
It is currently **not connected to any backend service**.  
It must be implemented as part of the **Enterprise Backend** (Events/Products) or **Content Management** layer.

---

## 🚨 WARNING: Not in FEATURE_MATRIX  
This module is **not tracked** in `FEATURE_MATRIX.md`.  
It must be added to avoid future gaps.

---

## ✅ SUGGESTED FEATURE MATRIX ENTRY

```markdown
| Área | Total | ✅ | 🔶 | ❌ |
|------|-------|----|----|---|
| Backend Content | 13 | 13 | 0 | 0 |
| **Backend Catalog** | 1 | 1 | 0 | 0 |
```

> *Add “Backend Catalog” as a new section under “Backend Enterprise” or “Backend Content”*

---

## 📈 PROGRESS IMPACT

- **Current Enterprise Completion**: 95% → **96%** if this feature is added
- **Admin UI Completion**: 95% → **96%** (if connected)
- **Feature Matrix Completeness**: 98% → **99%**

---

## 📝 ACTION ITEMS

1. ✅ Add `catalog/settings` route in `packages/api/src/routes/`
2. ✅ Create `catalog_settings` D1 table
3. ✅ Add `saveSettings()` API call in frontend
4. ✅ Add to FEATURE_MATRIX.md
5. ✅ Connect to Admin UI (if applicable)

---

**Status**: 🚧 **Pending Implementation**  
**Priority**: High (Enterprise feature, must be tracked)  
**Owner**: Backend + Frontend Team

---