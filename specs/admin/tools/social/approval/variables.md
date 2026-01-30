# Approval Queue | ZIRO CMS

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `approval_queue` | `id` | UUID | ✅ |
| `approval_queue` | `content` | TEXT | ✅ |
| `approval_queue` | `platforms` | JSON | ✅ |
| `approval_queue` | `author_name` | TEXT | ✅ |
| `approval_queue` | `author_email` | TEXT | ✅ |
| `approval_queue` | `created_at` | TIMESTAMP | ✅ |
| `approval_queue` | `scheduled_for` | TIMESTAMP | ✅ |
| `approval_queue` | `media_urls` | JSON | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| `GET` | `/approval/queue` | Load pending approval posts | ✅ |
| `POST` | `/approval/:id/approve` | Approve a post | ✅ |
| `POST` | `/approval/:id/reject` | Reject a post | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback

## Env Vars
- `NEXT_PUBLIC_API_BASE_URL` - base URL for API requests (required for frontend-backend alignment)
- `NEXT_PUBLIC_API_VERSION` - API version (v1 for social approval endpoints)

**Alignment Status**: ✅ Fully aligned with Backend Social module (7/7 features implemented)

**Notes**: 
- All API endpoints referenced in code match documented endpoints
- Database schema matches expected structure for approval queue
- Toast store used for user feedback is correctly imported
- No missing dependencies or misaligned endpoints
- All required environment variables are referenced in code

**Next Steps**: 
- Verify migration 0004 has been applied to support enterprise tables
- Confirm API responses match expected schema (especially for `platforms` and `media_urls` JSON fields)