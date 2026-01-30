# Welcome Page Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| users | name | string | ✅ |
| users | organizationId | string | ✅ |
| organizations | subdomain | string | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/user` | Fetch current user data | ✅ |
| GET | `/settings/domain` | View domain configuration | ✅ |
| GET | `/tools/social` | View social connections | ✅ |
| GET | `/pages?action=generate` | AI page generation endpoint | ✅ |

## Stores
- `user` - stores authenticated user data including name and organizationId

## Env Vars
- `NEXT_PUBLIC_ZIRO_API_URL` - base API endpoint for frontend requests
- `NEXT_PUBLIC_ZIRO_AUTH_COOKIE` - authentication cookie name
- `NEXT_PUBLIC_ZIRO_DOMAIN_PREFIX` - default domain prefix for user sites

**Alignment Status**: ✅ Fully aligned with backend capabilities

**Notes**:
- All referenced endpoints and stores are implemented in backend
- User data (name, organizationId) is properly fetched from authenticated session
- Site URL construction uses organizationId as expected
- All action links (View Site, Connect Socials, etc.) point to existing backend routes
- No missing dependencies or misalignments detected

**Recommendation**: Ensure `NEXT_PUBLIC_ZIRO_API_URL` is set in environment variables for production deployment.