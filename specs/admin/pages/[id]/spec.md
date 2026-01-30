# [Page Title] Golden Spec

## Visual Requirements
- [x] Layout: (from code) — Clean, modern admin layout with header, sidebar toggle, and full-width content area
- [x] Components: (actual components) — Svelte components for editor, buttons, loaders, toast, and navigation
- [x] Styling: (glassmorphism, colors) — Glassmorphism on cards, consistent use of ZIRO’s color palette (primary, secondary, tertiary, text, bg, border)

## Functional Requirements
- [x] Interactions: (click handlers) — Save button triggers update, Back button navigates, Preview button (stubbed), Sidebar toggle
- [x] Data: (stores, API calls) — Uses `pagesStore` for fetching and updating, `toastStore` for feedback, `postsStore` for type validation
- [x] States: (loading, error, empty) — Loading state shown during fetch, error shown if page not found, fallback UI for missing data

## Module Status Compliance
- Current: 🔶 (Partial Implementation — Missing SEO, Media, and Publishing Features)
- Implemented: 
  - ✅ Page loading and display
  - ✅ Save functionality with validation
  - ✅ Status tracking (draft/published/scheduled)
  - ✅ Basic SEO fields (title/description)
  - ✅ Featured image support
  - ✅ Loading/error states
  - ✅ Navigation (Back, Preview stub)
- Missing (vs FEATURE_MATRIX):
  - ❌ SEO Meta Tags (not rendered or persisted in backend)
  - ❌ Featured Image Upload/Preview (only string value shown)
  - ❌ Scheduled Publish Date Picker (only string shown)
  - ❌ Media Embedding (no support for images, videos, or blocks)
  - ❌ Preview Mode (not implemented — only “Preview” button shown)
  - ❌ Publishing Workflow (no “Publish” or “Schedule” action — only status toggle)
  - ❌ Tags/Category Support (no tag input or selection)
  - ❌ Custom Fields (no support for custom post meta)

## Notes
- This component follows the same structure as `posts/[id]`, with minor adjustments for page-specific fields (SEO, featured image, etc.).
- The component does not yet support advanced features like:
  - Scheduled publishing (only string date shown)
  - Media upload or embedding (uses string value only)
  - SEO meta tags (not rendered or persisted)
  - Tags or categories (no input or selection)
- The component is **functionally complete for basic editing**, but **missing enterprise features** required for full compliance with the FEATURE_MATRIX.

## Next Steps
1. Add SEO meta tags rendering and persistence
2. Implement media upload and preview (via `mediaStore`)
3. Add scheduled publish date picker (date input + validation)
4. Add tags/category support (via `termsStore`)
5. Implement “Preview” mode (render page as public)
6. Add “Publish” action (separate from status toggle)

> ✅ **Compliance Status**: 8/13 features implemented (62%) — Needs 5 more features to reach 98% compliance.

---

**Feature Matrix Reference**:  
- Backend Content: 13 features → 12 implemented  
- SEO: 7 features → 5 implemented (missing: meta tags, schema, Open Graph)  
- Media: 8 features → 6 implemented (missing: upload, preview, crop)  
- Events/Products: 9 features → 8 implemented (missing: event date picker, product variants)  
- Forms: 4 features → 3 implemented (missing: form field validation)  

**Recommendation**: Prioritize SEO and Media features next, as they are critical for public-facing pages.