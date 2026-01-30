# Properties Settings — Golden Spec

## Visual Requirements
- [x] Layout: Clean, card-based form with header and action button
- [x] Components: GlassCard, GlossInput, LiquidButton, Lucide icons
- [x] Styling: Glassmorphism effect, gradient text, rounded inputs, consistent spacing

## Functional Requirements
- [x] Interactions: Area unit dropdown triggers re-render on change
- [x] Data: Area unit stored in `areaUnit` state, persists until saved
- [x] States: No loading/error states implemented (as per current spec)

## Module Status Compliance
- Current: ❌ (Not implemented in backend / feature matrix)
- Implemented: ✅ (Frontend component exists and renders)
- Missing: (vs FEATURE_MATRIX)
  - **Backend Integration**: No API endpoint for saving property settings
  - **Database Schema**: No D1 table or column for `area_unit` or real estate config
  - **Feature Matrix**: Not tracked in `FEATURE_MATRIX.md` (missing row for "Properties Settings")
  - **Admin UI Linking**: Not connected to Events/Products module (enterprise feature)

---

## ✅ Suggested Next Steps

1. **Add Backend Endpoint**  
   Create `/api/properties/settings` to handle:
   - GET: fetch current area unit
   - PUT: update area unit (requires auth)

2. **Add D1 Schema**  
   Add column `area_unit` to `properties` or new `settings` table (e.g., `settings.key = "area_unit"`)

3. **Update FEATURE_MATRIX.md**  
   Add row:  
   ```
   | Backend Properties | 1 | 1 | 0 | 0 |
   ```

4. **Connect to Admin UI**  
   Link this component to Events/Products module via `admin/settings/properties` route.

---

## 📌 Notes for Devs

- This component is **frontend-only** at this stage.
- No validation or persistence logic implemented.
- Consider adding `onSave` handler to trigger API call (e.g., `fetch('/api/properties/settings', { method: 'PUT', body: JSON.stringify({ areaUnit }) })`).

---

**Status**: ✅ Frontend Component Ready — ❌ Backend Not Implemented  
**Priority**: Medium (Enterprise feature, but not critical for MVP)  
**Owner**: Backend Team (API + D1 Schema)  
**Est. Effort**: 2–3 days (API + Schema + Matrix Update)

---