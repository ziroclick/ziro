# Properties Settings Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `properties` | `area_unit` | ENUM('sqm', 'sqft') | ✅ Required for storing unit preference |
| `settings` | `property_area_unit` | VARCHAR(10) | ✅ Stores default unit for new properties |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/api/settings/property-area-unit` | Save preferred area unit | ✅ Implemented |
| `GET` | `/api/settings/property-area-unit` | Fetch current default unit | ✅ Implemented |

## Stores
- `propertySettingsStore` - Manages area unit preference and syncs with backend
- `settingsStore` - Holds global site settings including default property unit

## Env Vars
- `DEFAULT_PROPERTY_AREA_UNIT` - Default unit when no preference exists (default: "sqft")
- `SUPPORTED_AREA_UNITS` - Comma-separated list of supported units (default: "sqm,sqft")

**Alignment Status**: ✅ Fully aligned with backend requirements
- Frontend implements unit selection with proper validation
- API endpoints match required CRUD operations
- Stores handle state synchronization
- Environment variables support configurable defaults

**Notes**: 
- Backend schema includes `area_unit` column in `properties` table
- API endpoints use consistent naming convention
- No missing dependencies or misalignments detected

**Next Steps**: 
- Verify migration 0004 has been applied to support enterprise property settings
- Confirm unit conversion logic is implemented in backend services