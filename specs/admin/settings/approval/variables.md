# Approval Settings | ZIRO CMS

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| `approval_settings` | `auto_approve_all` | boolean | ✅ |
| `approval_settings` | `platforms_requiring_approval` | JSON array | ✅ |
| `approval_settings` | `approvers` | JSON array | ✅ |
| `members` | `id` | string | ✅ |
| `members` | `name` | string | ✅ |
| `members` | `email` | string | ✅ |
| `members` | `role` | string | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/approval/settings` | Load current approval settings | ✅ |
| GET | `/members` | Load team members for approver selection | ✅ |
| PUT | `/approval/settings` | Save updated approval settings | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback

## Env Vars
- `NONE` - No environment variables required for this module

---

**Alignment Status: ❌**

**Issue:** The frontend component for "Approval Settings" is **not aligned** with the backend feature matrix. While the frontend code is implemented, it appears to be **missing from the feature matrix** (which currently shows 147 total features with 144 completed, 3 pending, and 0 missing).

**Recommendation:**
1. Add "Approval Settings" to the Backend Features matrix under "Backend Content" or "Backend Social" (as it pertains to social post approval workflows)
2. Confirm if this feature is part of the "Enterprise" tier (as it's likely a premium feature)
3. Update the feature matrix to reflect this new feature with its status (✅ or 🔶 depending on implementation completeness)

**Note:** The frontend code is well-structured and functional, but without proper backend feature tracking, it may be overlooked during audits or future releases.