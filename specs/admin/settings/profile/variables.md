# Profile Settings | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `users` | `name` | `string` | ✅ |
| `users` | `email` | `string` | ✅ |
| `users` | `avatar` | `string` | ✅ |
| `media` | `url` | `string` | ✅ (used for avatar storage) |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `POST` | `/media/upload` | Upload user avatar (public visibility) | ✅ |
| `PATCH` | `/auth/profile` | Update user profile (name, avatar) | ✅ |

## Stores
- `authStore` - Manages user authentication and profile updates
- `toastStore` - Manages UI feedback for user actions

## Env Vars
- `NEXT_PUBLIC_MEDIA_URL` - Base URL for media assets (required for avatar display)
- `NEXT_PUBLIC_API_BASE_URL` - Base API endpoint for profile and media operations

---

✅ **Alignment Status: Backend & Frontend Matched**

- Profile form initializes with user data from `authStore.user`
- Avatar upload uses `/media/upload` endpoint with `visibility=public`
- Profile update uses `/auth/profile` endpoint
- All state managed via stores (`authStore`, `toastStore`)
- UI feedback via `toastStore`

**Note**: Email field is currently not editable (commented out in code), but API supports it. Consider enabling it if email updates are needed.

**Next Steps**:
- Add validation for avatar upload (file type, size)
- Add error handling for profile update (e.g., 400/401 responses)
- Add loading states for avatar upload and profile update

**Feature Matrix Impact**:
- Backend Auth: ✅ 100% (Profile update endpoint)
- Admin UI: ✅ 100% (Profile Settings page implemented)
- Backend Content: ✅ 100% (User profile data managed via API)

**No gaps found** in frontend-backend alignment for this module.