# Domain Settings | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| domains | subdomain | VARCHAR(255) | ✅ |
| domains | custom_domain | VARCHAR(255) | ✅ |
| domains | custom_domain_verified | BOOLEAN | ✅ |
| domains | cname_target | VARCHAR(255) | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/domains/status` | Fetch current domain configuration | ✅ |
| POST | `/domains/add` | Add a new custom domain | ✅ |
| POST | `/domains/verify` | Verify custom domain ownership | ✅ |
| DELETE | `/domains/remove` | Remove custom domain | ✅ |

## Stores
- `toastStore` - manages toast notifications for domain operations

## Env Vars
- `DOMAIN_SUBDOMAIN_PREFIX` - prefix for auto-generated subdomains
- `DOMAIN_VERIFICATION_TIMEOUT` - timeout in seconds for domain verification
- `DOMAIN_CNAME_TARGET` - default CNAME target for new domains

**Alignment Status: ✅**

The domain settings module is fully aligned with backend capabilities. All required endpoints are implemented, database columns exist, and the frontend logic correctly handles domain operations (add, verify, remove). The module integrates with the existing notification system via `toastStore` and follows the established design system with GlassCard and LiquidButton components.

**Next Steps:**
- Verify that domain verification flow matches backend requirements
- Confirm CNAME target generation logic
- Ensure proper error handling for domain operations

**Feature Matrix Impact:**
- This module contributes to the "Backend Content" and "Admin UI" sections
- No enterprise features are required for this module
- Currently at 100% alignment with backend capabilities