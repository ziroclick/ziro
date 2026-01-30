# Team Settings (Basics) | ZIRO Admin

## Use Case 1: Invite New Team Member
**As a** Site Administrator
**I want** to invite a new member to the team with a predefined role
**So that** I can expand team capacity and assign appropriate permissions

### Acceptance Criteria
- [ ] Given a valid email and name, when I click "Invite", then the member is created with default password "password123"
- [ ] Error: If email or name is missing, display "Email and Name are required" toast
- [ ] Edge: If plan limit is reached (403), show "Plan Limit Reached. Please upgrade to add more users."
- [ ] Edge: If user already exists (409), show "User is already a member."

---

## Use Case 2: Remove Existing Team Member
**As a** Site Administrator
**I want** to remove a team member from the system
**So that** I can manage team size and permissions

### Acceptance Criteria
- [ ] Given a member's ID, when I click "Remove", then the member is deleted from the system
- [ ] Error: If deletion fails, show "Failed to remove member" toast
- [ ] Edge: Confirmation modal appears before deletion
- [ ] Edge: If member is the last admin, show warning "This action may affect site access"

---

## Use Case 3: View Team Member List
**As a** Site Administrator
**I want** to view a list of all team members with their roles
**So that** I can manage team structure and permissions

### Acceptance Criteria
- [ ] Given a successful API call, when I load the page, then I see a list of all members
- [ ] Error: If API fails, show "Failed to load members" toast
- [ ] Edge: If no members exist, show "No members yet. Invite someone!" message
- [ ] Edge: If member has "admin" role, highlight row with "admin" badge

---

## Use Case 5: View Member Details
**As a** Site Administrator
**I want** to view a member's details including email, name, and role
**So that** I can verify their information

### Acceptance Criteria
- [ ] Given a member's ID, when I click "View Details", then I see their profile information
- [ ] Error: If member not found, show "Member not found" toast
- [ ] Edge: If member is admin, show "Admin" badge
- [ ] Edge: If member is inactive, show "Inactive" badge

---

## Use Case 6: Search and Filter Members
**As a** Site Administrator
**I want** to search and filter team members by name or email
**So that** I can quickly find specific members

### Acceptance Criteria
- [ ] Given a search term, when I type in the search box, then the list filters to match the term
- [ ] Error: If search fails, show "Failed to search members" toast
- [ ] Edge: Search is case-insensitive
- [ ] Edge: Filter by role (admin, editor, viewer, guest)

---

## Use Case 12: View Member Last Login
**As a** Site Administrator
**I want** to view a member's last login date
**So that** I can track user activity and engagement

### Acceptance Criteria
- [ ] Given a member's ID, when I click "View Last Login", then I see their last login date
- [ ] Error: If last login not available, show "Last login not available" message
- [ ] Edge: Last login is displayed as "YYYY-MM-DD HH:MM"
