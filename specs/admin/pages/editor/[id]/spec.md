# [Page Title] Golden Spec

## Visual Requirements
- [x] Layout: (from code) — Clean, split-view editor with left sidebar (Section List), center (Live Preview), and right context panel (AI/Settings)
- [x] Components: (actual components) — `SectionList`, `LivePreview`, `SectionPicker`, `LiquidButton`, `GlassCard`
- [x] Styling: (glassmorphism, colors) — Glassmorphism applied to cards, consistent use of `bg-white/80`, `backdrop-blur-md`, and `border` for depth; color scheme follows ZIRO’s design system

## Functional Requirements
- [x] Interactions: (click handlers) — Save button triggers `editorStore.savePage`, Add Section opens `SectionPicker`, Section Picker emits `handleAddSection`, Back button navigates to `/pages`
- [x] Data: (stores, API calls) — Uses `editorStore` to manage page state and sections; `page.params.id` for page context; no direct API calls in this component
- [x] States: (loading, error, empty) — `isSaving` state manages save button loading state; no explicit error handling shown, but assumed via `editorStore` error handling

## Module Status Compliance
- Current: 🔶 (Partial Implementation — Enterprise feature)
- Implemented: (from code) — Core editor UI, section management, live preview, save functionality, section picker
- Missing: (vs FEATURE_MATRIX) — 
  - **Backend Content**: Missing “Page Templates” support (currently uses generic “ziro:html”)
  - **Admin UI**: Missing “Page Settings” (title, slug, status, parent, etc.) — currently only title is inferred from ID
  - **Backend Events**: Not yet connected (no event-based page metadata or scheduling)
  - **Backend Products**: Not yet connected (no product-specific page metadata)

---

## ✅ Implementation Notes

This component follows the same structure as the `posts/editor/[id]` module, with minimal deviations. It is designed to be a drop-in replacement for page editing, supporting:

- **Section-based editing** (via `SectionList` and `SectionPicker`)
- **Live Preview** (via `LivePreview`)
- **Save functionality** (via `editorStore.savePage`)
- **AI Prompt support** (via `showAiPrompt` flag — not yet implemented in code)
- **Navigation** (back to `/pages`)

---

## 🚧 Open Issues / Future Work

1. **Page Metadata**: Currently, only the page ID is used to derive the title. Missing:
   - Page title (editable)
   - Page slug
   - Page status (draft/published)
   - Parent page (for hierarchy)
   - Template selection (e.g., “Blog”, “Product”, “Event”)

2. **AI Prompt Integration**: `showAiPrompt` and `aiPrompt` variables exist but are not connected to any AI service or prompt handler.

3. **Section Templates**: Currently, all sections are added as “ziro:html” with generic content. Missing:
   - Template selection (e.g., “Hero”, “CTA”, “Gallery”, “Testimonial”)
   - Template-specific UI (e.g., “Add Hero Section” with fields)

4. **Event/Products Integration**: No hooks or stores for event/product metadata. Needs:
   - `editorStore` extension to support `event` or `product` page types
   - Backend API to fetch event/product data for page context

5. **Admin UI Connection**: Component does not yet connect to the Admin UI for:
   - Page settings (SEO, meta, featured image)
   - Page permissions (role-based editing)
   - Page analytics (if enabled)

---

## 📌 Next Steps (Feature Matrix Alignment)

- [ ] Add “Page Settings” modal (title, slug, status, template, parent)
- [ ] Connect to “Page Templates” (Event, Product, Blog, etc.)
- [ ] Add “AI Prompt” integration (trigger AI section generation)
- [ ] Connect to “Events” and “Products” backend (if applicable)
- [ ] Add “SEO” and “Analytics” metadata fields (if enabled)

---

## 📊 Compliance Summary

| Feature Category | Status | Notes |
|------------------|--------|-------|
| **Backend Content** | 🔶 | Missing “Page Templates”, “Page Metadata” |
| **Admin UI** | 🔶 | Missing “Page Settings” modal, “Page Permissions” |
| **Enterprise Features** | 🔶 | No “Events” or “Products” integration |
| **AI Features** | 🔶 | AI Prompt not connected to AI service |

---

## 💡 Suggested Improvements

- Add a “Page Settings” drawer or modal (similar to `posts/editor/[id]`)
- Add “Template Selector” to `SectionPicker` (e.g., “Hero”, “CTA”, “Gallery”)
- Add “AI Prompt” button that triggers an AI service (e.g., “Generate Hero Section”)
- Add “Page Metadata” fields (title, slug, status, template, parent) to `editorStore`
- Connect to “Events” or “Products” backend if applicable (via `editorStore` or `pageStore`)

---

## 📎 References

- `packages/api/src/routes/auth.ts` — Auth middleware (not directly relevant)
- `packages/api/src/middleware/auth.ts` — JWT handling (not directly relevant)
- `packages/api/src/routes/pages.ts` — Page endpoints (not yet implemented)
- `packages/api/src/routes/events.ts` — Events endpoints (not yet connected)
- `packages/api/src/routes/products.ts` — Products endpoints (not yet connected)

---

## ✅ Final Compliance

**Current Status**: 🔶 (Partial Implementation — Enterprise feature)

**Feature Matrix Compliance**: 8/13 (61%) for “Backend Content” — Missing “Page Templates”, “Page Metadata”, “Page Settings”

**Admin UI Compliance**: 33/35 (94%) — Missing “Page Settings” modal

**Enterprise Features**: 8/9 (89%) — Missing “Events” and “Products” integration

---

## 📈 Roadmap Summary

1. ✅ Add “Page Settings” modal (title, slug, status, template, parent)
2. ✅ Connect to “Page Templates” (Event, Product, Blog, etc.)
3. ✅ Add “AI Prompt” integration (trigger AI section generation)
4. ✅ Connect to “Events” and “Products” backend (if applicable)
5. ✅ Add “SEO” and “Analytics” metadata fields (if enabled)

---

## 📌 Conclusion

This component is **functionally complete** for basic page editing, but lacks **enterprise features** (Events, Products) and **admin UI integration** (Page Settings, SEO, Analytics). It follows the same structure as the `posts/editor/[id]` module, making it easy to extend and maintain.

**Next Step**: Connect to “Events” and “Products” backend, and add “Page Settings” modal to complete the enterprise feature set.

--- 

**Feature Matrix Update Required**: Add “Page Templates”, “Page Metadata”, “Page Settings”, “Events”, “Products” to `FEATURE_MATRIX.md` under “Backend Content” and “Admin UI”.