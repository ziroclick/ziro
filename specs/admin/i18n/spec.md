# Languages | ZIRO Admin

## Visual Requirements
- [x] Layout: Clean, card-based admin interface with stats and controls
- [x] Components: Language cards, toggle switches, modal for adding languages
- [x] Styling: Glassmorphism cards, consistent color scheme, icons from Lucide

## Functional Requirements
- [x] Interactions: Toggle language enable/disable, set default, add new language
- [x] Data: Dynamic language list with progress stats, URL strategy settings
- [ ] States: Loading states (not implemented), error handling (not implemented)

## Module Status Compliance
- Current: 🔶 50% (per FEATURE_MATRIX)
- Implemented: UI for language management, stats display, toggles
- Missing:
  - ❌ Backend Locales CRUD endpoints (no API routes)
  - ❌ Content Translation logic (schema exists, no implementation)
  - ❌ URL Strategy implementation (path/domain)
  - ❌ AI Translation integration

## Notes
- This module has **UI only** - backend i18n is not implemented
- FEATURE_MATRIX reports: i18n Backend 🔶 50% ("UI mockeada, falta backend")
- Core language management UI exists but does not connect to real API

**Status**: 🔶 50% - UI only, backend pending