# Team Settings | ZIRO Admin

## Database
| Table | Column | Type | Status |
|-------|--------|------|--------|
| members | id | UUID | ✅ |
| members | email | VARCHAR(255) | ✅ |
| members | name | VARCHAR(255) | ✅ |
| members | role | ENUM('admin', 'editor', 'viewer') | ✅ |
| members | password | VARCHAR(255) | ✅ |
| members | createdAt | TIMESTAMP | ✅ |
| members | updatedAt | TIMESTAMP | ✅ |

## API Endpoints
| Method | Endpoint | Purpose | Status |
|--------|----------|---------|--------|
| GET | `/api/members` | Fetch all team members | ✅ |
| POST | `/api/members` | Invite new member | ✅ |
| DELETE | `/api/members/:id` | Remove member | ✅ |

## Stores
- `toastStore` - manages toast notifications for user feedback

## Env Vars
- `NODE_ENV` - determines if running in development or production
- `JWT_SECRET` - for user authentication (not directly used in this component)
- `MAX_TEAM_MEMBERS` - limits team size (used in backend validation)

---

**Alignment Status: ✅**

This component is fully aligned with the backend implementation. The frontend correctly consumes the `/api/members` endpoints for listing, inviting, and removing members. The component handles error cases including plan limits (403) and user conflicts (409), and provides appropriate user feedback via the toast store.

**Backend Coverage:**
- ✅ Member listing (GET /api/members)
- ✅ Member invitation (POST /api/members)
- ✅ Member removal (DELETE /api/members/:id)
- ✅ Error handling for plan limits and conflicts

**Note:** The temporary password "password123" is used for MVP. This should be replaced with proper password generation and/or user onboarding flow in future iterations.

**Next Steps:**
- Implement proper password generation for new members
- Add role-based access control for admin/editor/viewer permissions
- Add pagination for large team lists
- Implement search/filter functionality for team members