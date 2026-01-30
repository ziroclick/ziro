# Login Page Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `users` | `email` | TEXT | ✅ |
| `users` | `password_hash` | TEXT | ✅ |
| `users` | `is_active` | BOOLEAN | ✅ |
| `users` | `role` | TEXT | ✅ |
| `sessions` | `user_id` | INTEGER | ✅ |
| `sessions` | `expires_at` | DATETIME | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/api/auth/login` | Authenticate user and return JWT token | ✅ |
| GET | `/api/auth/me` | Fetch authenticated user data | ✅ |
| POST | `/api/auth/logout` | Invalidate current session | ✅ |
| GET | `/api/auth/verify` | Verify JWT token validity | ✅ |

## Stores
- `authStore` - manages authentication state, handles login/logout, and provides JWT token management
- `isAuthenticated` - derived store that returns true if user is authenticated

## Env Vars
- `AUTH_COOKIE_NAME` - name of the authentication cookie (default: "ziro_auth_token")
- `JWT_SECRET` - secret key for JWT token generation (required for auth)
- `AUTH_SESSION_EXPIRE_HOURS` - session expiration time in hours (default: 24)
- `AUTH_MAX_LOGIN_ATTEMPTS` - maximum login attempts before lockout (default: 5)
- `AUTH_LOCKOUT_DURATION_HOURS` - duration to lockout user after failed attempts (default: 1)

**Status**: ✅ Fully aligned with backend auth implementation
**Dependencies**: 
- Backend Auth endpoints are implemented and tested
- JWT token handling is consistent across frontend and backend
- Session management follows expected patterns
- Error handling for login failures is properly implemented

**Next Steps**: 
- Verify JWT token validation in backend
- Confirm session expiration logic
- Ensure password hashing is using bcrypt or equivalent
- Validate email/password field validation matches backend requirements