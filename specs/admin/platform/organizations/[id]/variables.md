# Organization Detail Page - Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| organizations | id | UUID | ✅ |
| organizations | name | VARCHAR(255) | ✅ |
| organizations | plan | ENUM('free', 'pro', 'enterprise') | ✅ |
| organizations | subscription_status | VARCHAR(50) | ✅ |
| organizations | member_count | INT | ✅ |
| organizations | created_at | TIMESTAMP | ✅ |
| organizations | updated_at | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/platform/organizations/:id` | Fetch organization details | ✅ |
| PUT | `/api/platform/organizations/:id` | Update organization plan and subscription status | ✅ |

## Stores
- `platformStore` - Manages platform organization state and provides fetch/update methods
- `page` - Stores current route parameters (including orgId)
- `toast` - Manages UI toast notifications for success/error messages

## Env Vars
- `DATABASE_URL` - Connection string for PostgreSQL database
- `PLATFORM_API_BASE_URL` - Base URL for platform API endpoints
- `JWT_SECRET` - Secret for JWT token generation (used for authentication)
- `ORGANIZATION_PLAN_LIMITS` - Configuration for plan-based feature limits

**Note**: This page relies on the platformStore to fetch and update organization data. The API endpoints are aligned with the backend service layer. The page uses Svelte's reactive statements and stores to manage state, including loading, error, and saving states. The organization data is displayed with member count, plan, and subscription status. The page also includes a save button to update the organization's plan and subscription status.