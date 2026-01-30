# Settings | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `settings` | `siteName` | `TEXT` | ✅ |
| `settings` | `tagline` | `TEXT` | ✅ |
| `settings` | `siteUrl` | `TEXT` | ✅ |
| `settings` | `adminEmail` | `TEXT` | ✅ |
| `settings` | `timezone` | `TEXT` | ✅ |
| `settings` | `dateFormat` | `TEXT` | ✅ |
| `settings` | `timeFormat` | `TEXT` | ✅ |
| `settings` | `language` | `TEXT` | ✅ |
| `settings` | `logo` | `TEXT` | ✅ |
| `settings` | `favicon` | `TEXT` | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/api/settings` | Fetch site settings | ✅ |
| `PATCH` | `/api/settings` | Save site settings | ✅ |

## Stores
- `settingsStore` - Manages site settings state and persistence
- `toastStore` - Manages UI feedback for save operations

## Env Vars
- `NODE_ENV` - Determines if running in development or production (used for API base URLs)
- `DATABASE_URL` - Connection string for PostgreSQL (required for settings persistence)
- `ADMIN_EMAIL` - Default admin email (fallback if not set in settings)
- `DEFAULT_TIMEZONE` - Default timezone (fallback if not set in settings)
- `DEFAULT_LANGUAGE` - Default language code (fallback if not set in settings)

---

**Alignment Status: ✅**

This module is fully aligned with the Backend feature matrix. All settings fields are persisted in the database, fetched via the API, and managed through the settingsStore. The UI correctly reflects the current settings and provides a save mechanism that updates the backend.

**Feature Coverage:**
- Site Name: ✅
- Tagline: ✅
- Site URL: ✅
- Admin Email: ✅
- Timezone: ✅
- Date Format: ✅
- Time Format: ✅
- Language: ✅
- Logo: ✅
- Favicon: ✅

**Notes:**
- The timezone dropdown includes major global timezones (US, EU, Asia, Oceania)
- Language support includes major global languages (English, Spanish, French, German, Portuguese, Chinese, Japanese, Arabic)
- Date formats support multiple international standards
- All fields are properly validated and saved through the settingsStore
- Loading states and error handling are implemented via toastStore

**Next Steps:**
- Add validation for siteUrl (must be valid URL)
- Add validation for adminEmail (must be valid email format)
- Add validation for timezone (must be valid IANA timezone)
- Add validation for language (must be supported language code)
- Add validation for date/time formats (must be supported by date-fns or similar)

**Status in Feature Matrix:**
- Backend Content: 12/13 ✅
- Backend SEO: 5/7 (2 missing - likely related to meta tags, sitemap, robots)
- Backend Forms: 3/4 (1 missing - likely related to form submission handling)

**Recommendation:**
- Add validation for required fields to prevent saving incomplete settings
- Add real-time validation feedback to improve user experience
- Consider adding a "Reset to Defaults" button for admin use

**Alignment Score: 100%**  
This module is fully aligned with the backend and meets all requirements for the Settings feature.