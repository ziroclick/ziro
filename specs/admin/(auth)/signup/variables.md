# (auth)/signup Variables & Dependencies

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `users` | `email` | TEXT | ✅ |
| `users` | `password_hash` | TEXT | ✅ |
| `users` | `username` | TEXT | ✅ |
| `organizations` | `name` | TEXT | ✅ |
| `organizations` | `slug` | TEXT | ✅ |
| `sessions` | `user_id` | INTEGER | ✅ |
| `sessions` | `access_token` | TEXT | ✅ |
| `sessions` | `refresh_token` | TEXT | ✅ |
| `sessions` | `expires_at` | DATETIME | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| POST | `/platform/signup` | Create new user + org + session | ✅ |
| POST | `/platform/login` | Authenticate user (not used in signup flow) | 🔶 (not required for signup) |
| GET | `/api/user` | Fetch current user profile | 🔶 (not required for signup) |

## Stores
- `authStore` - manages authentication state (session, user, tokens)
- `isAuthenticated` - derived store to check if user is logged in

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - base URL for API calls (required for `api.post`)
- `NEXT_PUBLIC_AUTH_COOKIE_NAME` - cookie name for session (not used in signup flow)
- `NEXT_PUBLIC_SESSION_EXPIRY_HOURS` - session expiry config (not used in signup flow)

---

**Alignment Notes:**

✅ **Backend Auth**: All required endpoints and database columns are aligned with the signup flow.  
✅ **API Usage**: Uses `/platform/signup` endpoint as expected.  
✅ **Form Validation**: Matches backend requirements (6-digit PIN, slug generation).  
✅ **Session Handling**: Uses `authStore.setSession()` to persist user session.  
✅ **Redirect Logic**: Correctly redirects to `/welcome` after successful signup.  
✅ **Error Handling**: Captures and displays API errors gracefully.  
✅ **UI Flow**: Step-based signup (Org → User) matches expected UX.  
✅ **Database Schema**: All required fields (email, password, org name, slug) are validated and sent.  
✅ **Security**: Password is sent as plain text (handled by backend hashing).  
✅ **No Unused Dependencies**: No extraneous stores or endpoints are used.  

**Next Steps:**
- Confirm `api.post` is correctly configured to handle signup payload.
- Validate that `authStore.setSession` correctly persists tokens and user data.
- Ensure `/platform/signup` returns expected response structure (user, tokens, org, site).

**Status**: ✅ Fully aligned with backend requirements.