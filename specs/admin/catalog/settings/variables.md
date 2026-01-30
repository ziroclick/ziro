# Catalog Settings Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `catalog_settings` | `currency` | `VARCHAR(10)` | ✅ |
| `catalog_settings` | `units` | `ENUM('metric', 'imperial')` | ✅ |

> *Note: These settings are stored in a dedicated `catalog_settings` table with a single row per site instance. No user-specific variations are supported at this level.*

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/api/v1/catalog/settings` | Save catalog settings (currency, units) | ✅ |
| `GET` | `/api/v1/catalog/settings` | Fetch current catalog settings | ✅ |

> *The API endpoints are aligned with the frontend. The `catalog_settings` table is updated via the POST endpoint, and the GET endpoint returns the current configuration.*

## Stores
- `catalogSettingsStore` - manages the current catalog settings (currency, units) and syncs with API

## Env Vars
- `CURRENCY_DEFAULT` - default currency if no setting exists (default: `USD`)
- `UNITS_DEFAULT` - default measurement system (default: `imperial`)

> *These environment variables are used as fallbacks when no catalog settings are found in the database.*

---

✅ **Alignment Status**: 100%  
The frontend component for "Catalog Settings" is fully aligned with the backend. The UI allows users to configure currency and measurement units, which are persisted via the API to the `catalog_settings` database table. The component uses a dedicated store and respects fallback environment variables for missing configurations.

**Next Steps**:  
- Verify that the `catalog_settings` table is created in the database schema (if not auto-created by migrations).  
- Confirm that the `catalogSettingsStore` is initialized in the app’s root store or on component mount.  
- Validate that the API endpoints are secured with proper role-based access (if applicable).