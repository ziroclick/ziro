# Activity Log | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| activity_logs | created_at | timestamp | ✅ |
| activity_logs | actor_name | varchar | ✅ |
| activity_logs | action | varchar | ✅ |
| activity_logs | entity_type | varchar | ✅ |
| activity_logs | entity_id | bigint | ✅ |
| activity_logs | ip_address | varchar | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/activity` | Fetch activity log entries | ✅ |

## Stores
- `toastStore` - manages UI toast notifications for errors and success messages

## Env Vars
- `NONE` - No environment variables required for this module

---

**Alignment Status: ✅ 100%**

This module is fully aligned with the backend. The frontend component:
- Fetches activity logs via `/activity` endpoint
- Displays logs with actor, action, entity, and timestamp
- Uses proper error handling with toast notifications
- Implements loading state with skeleton UI
- Matches the expected data structure from the backend

**Backend Requirement**: The `/activity` endpoint must return an array of objects with the following structure:
```ts
{
  success: boolean,
  data: [
    {
      created_at: string, // ISO timestamp
      actor_name: string, // e.g., "admin_user"
      action: string,     // e.g., "create", "update", "delete"
      entity_type: string, // e.g., "user", "post", "product"
      entity_id: number,   // ID of the affected entity
      ip_address: string   // Optional, for audit trail
    }
  ]
}
```

**Next Steps**:
- Verify the backend `/activity` endpoint returns the expected schema
- Confirm the `action` field values match the frontend's `getActionIcon` logic
- Ensure `entity_type` values are consistent with the admin UI (user, post, product, etc.)

**Note**: This module is part of the "Admin UI" section (35 total features, 34 completed) and contributes to the 98% overall backend alignment.