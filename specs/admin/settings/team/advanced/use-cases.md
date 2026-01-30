# Team Settings (Advanced) | ZIRO Admin

## Use Case 4: Update Member Role
**As a** Site Administrator
**I want** to update a member's role
**So that** I can adjust their permissions

### Acceptance Criteria
- [ ] Given a member's ID, when I select a new role, then the member's role is updated
- [ ] Error: If update fails, show "Failed to update role" toast
- [ ] Edge: Role dropdown includes "admin", "editor", "viewer", "guest"
- [ ] Edge: If role is "admin" and member is last admin, show warning

---

## Use Case 7: Bulk Actions on Members
**As a** Site Administrator
**I want** to perform bulk actions on multiple members (e.g., remove, update roles)
**So that** I can manage team members efficiently

### Acceptance Criteria
- [ ] Given a list of member IDs, when I select multiple members, then I can perform bulk actions
- [ ] Error: If bulk action fails, show "Failed to perform bulk action" toast
- [ ] Edge: Bulk actions include "Remove Selected", "Update Roles"
- [ ] Edge: Confirmation modal for bulk removal

---

## Use Case 8: View Member Activity Log
**As a** Site Administrator
**I want** to view a member's activity log
**So that** I can track their actions and responsibilities

### Acceptance Criteria
- [ ] Given a member's ID, when I click "View Activity", then I see their activity log
- [ ] Error: If activity log not available, show "No activity log available" message
- [ ] Edge: Log includes actions like "Created post", "Edited comment", "Viewed dashboard"
- [ ] Edge: Log is paginated with 10 items per page

---

## Use Case 9: Export Team Member List
**As a** Site Administrator
**I want** to export the team member list as a CSV file
**So that** I can share or backup team structure

### Acceptance Criteria
- [ ] Given a successful export, when I click "Export", then I download a CSV file with member data
- [ ] Error: If export fails, show "Failed to export members" toast
- [ ] Edge: CSV includes columns: Name, Email, Role, Date Added
- [ ] Edge: Export is limited to 1000 members per export

---

## Use Case 10: View Member Permissions
**As a** Site Administrator
**I want** to view a member's permissions and capabilities
**So that** I can ensure they have appropriate access

### Acceptance Criteria
- [ ] Given a member's ID, when I click "View Permissions", then I see their assigned permissions
- [ ] Error: If permissions not available, show "Permissions not available" message
- [ ] Edge: Permissions include "Create Content", "Edit Content", "Manage Users", "View Analytics"
- [ ] Edge: Permissions are displayed as checkboxes or badges

---

## Use Case 11: Invite Member with Custom Password
**As a** Site Administrator
**I want** to invite a member with a custom password (for enterprise plans)
**So that** I can set specific access credentials

### Acceptance Criteria
- [ ] Given a custom password, when I invite a member, then the member is created with that password
- [ ] Error: If custom password is invalid, show "Invalid password format" toast
- [ ] Edge: Password must be at least 8 characters
- [ ] Edge: Password is hidden by default (masked)
