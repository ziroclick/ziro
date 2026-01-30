# Platform Admin Dashboard - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| organizations | id | UUID | ✅ |
| organizations | name | VARCHAR(255) | ✅ |
| organizations | plan | ENUM('free', 'pro', 'enterprise') | ✅ |
| organizations | status | ENUM('active', 'inactive', 'suspended') | ✅ |
| organizations | createdAt | TIMESTAMP | ✅ |
| organizations | updatedAt | TIMESTAMP | ✅ |
| stats | totalOrganizations | INT | ✅ |
| stats | activeOrganizations | INT | ✅ |
| stats | inactiveOrganizations | INT | ✅ |
| stats | totalUsers | INT | ✅ |
| stats | lastUpdated | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/platform/stats` | Fetch platform statistics (total orgs, active/inactive, total users) | ✅ |
| GET | `/api/platform/organizations` | Fetch list of all organizations | ✅ |
| GET | `/api/platform/organizations/:id` | Fetch details of a specific organization | ✅ |
| POST | `/api/platform/organizations` | Create new organization | 🔶 (Not used in this component) |
| PUT | `/api/platform/organizations/:id` | Update organization details | 🔶 (Not used in this component) |
| DELETE | `/api/platform/organizations/:id` | Delete organization | 🔶 (Not used in this component) |

## Stores
- `platformStore` - Manages platform-wide state including stats and organizations data

## Env Vars
- `PLATFORM_API_URL` - Base URL for platform API endpoints
- `DEFAULT_DATE_FORMAT` - Default date format for displaying dates in UI
- `ADMIN_UI_THEME` - Theme configuration for admin interface (dark/light mode)

**Alignment Status**: ✅ 100% aligned with backend capabilities
- All displayed stats are fetched via `/api/platform/stats`
- All organizations are fetched via `/api/platform/organizations`
- Component uses platformStore to manage state and handle loading/error states
- No missing or misaligned endpoints
- All data displayed is available via existing API endpoints

**Note**: The component does not implement any write operations (create/update/delete), which is appropriate for a read-only dashboard view. The component is aligned with the current backend capabilities and does not require any additional API endpoints.