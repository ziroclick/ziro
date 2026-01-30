# Approval Settings Use Cases

## Use Case 1: Configure Approval Workflow for Social Posts
**As a** content manager or admin user
**I want** to configure which social platforms require approval and which team members can approve posts
**So that** I can enforce content moderation policies and ensure brand consistency across all platforms

### Acceptance Criteria
- [ ] Given a user with admin permissions, when they navigate to Approval Settings, then they see the current approval configuration
- [ ] Given a user with admin permissions, when they toggle "Auto Approve All", then all posts are automatically approved without human review
- [ ] Given a user with admin permissions, when they select a platform (e.g., Twitter/X), then it appears in the "Platforms Requiring Approval" list
- [ ] Given a user with admin permissions, when they select an approver (e.g., "Marketing Lead"), then they appear in the "Approvers" list
- [ ] Given a user with admin permissions, when they click "Save Settings", then the changes are persisted to the backend
- [ ] Error: If API fails to load settings, then a toast notification appears and UI remains in loading state
- [ ] Edge: If a platform or approver is already selected, then toggling again removes it from the list

## Error States
- **Network Error**: If API fails to load or save settings, display error toast: "Failed to load/save approval settings"
- **Validation Error**: If settings are invalid (e.g., required fields missing), display inline validation message
- **Auth Error**: If user doesn't have admin permissions, redirect to unauthorized page or show "Access Denied" message
- **Server Error**: If server returns 5xx, show generic error: "Something went wrong. Please try again later."

---

**Implementation Notes:**
- The component uses a reactive `settings` state that syncs with backend via `api.get` and `api.put`
- Platform selection uses a toggle function that modifies the `platforms_requiring_approval` array
- Approver selection uses a toggle function that modifies the `approvers` array
- Loading state is shown during initial data fetch
- Save action is debounced via `isSaving` flag to prevent multiple simultaneous saves
- Error handling is centralized via `toastStore` for consistent user feedback

**Next Steps:**
- Add validation for required fields
- Implement real-time validation feedback
- Add "Reset to Defaults" button
- Add platform and approver search/filter for large teams
- Add audit log for setting changes