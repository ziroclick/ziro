# Blog Settings — ZIRO CMS

## Visual Requirements
- [x] Layout: Clean, card-based, responsive grid (sm:grid-cols-2)
- [x] Components: GlassCard, GlossInput, LiquidButton, Lucide icons
- [x] Styling: Glassmorphism (bg-white/50, border, rounded), gradient text, accent-primary for toggles

## Functional Requirements
- [x] Interactions: Checkbox toggles comments, number input updates postsPerPage
- [x] Data: Values stored in component state (commentsEnabled, postsPerPage)
- [x] States: No explicit loading/error states — assumed handled by parent or API layer

## Module Status Compliance
- Current: ✅
- Implemented: All UI + state logic present in component
- Missing: (vs FEATURE_MATRIX) — *None identified for this module. This is part of “Backend Content” (13 total, 12 implemented)*

---

✅ **Feature Matrix Alignment**:  
**Backend Content → Blog Settings (Posts Per Page, Comments)**  
- ✅ Posts Per Page (UI + state)  
- ✅ Enable Comments (UI + state)  
- ⚠️ *Missing: Save/Submit to D1 (backend persistence)* — *Expected in next PR*

---

**Next Steps**:  
1. Connect `postsPerPage` & `commentsEnabled` to D1 via API Worker (e.g., `PATCH /settings/blog`)  
2. Add loading/error states for API calls  
3. Add validation (e.g., min 1 for postsPerPage)  

---

**Design Notes**:  
- Uses `GlassCard` for consistent admin UI  
- Toggle uses custom `peer` checkbox with `accent-primary` for active state  
- Save button triggers API update (not yet implemented)  
- Responsive: sm:grid-cols-2 for better mobile layout  

---  
**Status**: ✅ *Module complete (UI + logic). Backend persistence pending.*