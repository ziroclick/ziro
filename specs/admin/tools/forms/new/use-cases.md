# New Form | ZIRO Admin

## Use Case 1: Create a New Form
**As a** content manager or admin user
**I want** to create a new form with customizable fields, descriptions, and status
**So that** I can collect user data through a structured interface for marketing, support, or feedback purposes

### Acceptance Criteria
- [ ] Given a blank form creation page, when I fill in the form name, description, and configure fields, then the form is saved to the database
- [ ] Error: When form name is empty, a toast notification appears saying "Form name is required"
- [ ] Edge: When dragging and dropping fields, the order is preserved and the form remains valid

## Error States
- Network error during form creation → Toast: "Failed to create form"
- Validation error (empty form name) → Toast: "Form name is required"
- Auth error (user not logged in) → Redirect to login page with error message
- Field type mismatch (invalid field type) → Field is disabled with tooltip explaining valid types

---

**Note**: The form creation interface allows users to:
- Add/remove fields with drag-and-drop reordering
- Configure field types (text, email, textarea, dropdown, checkbox, radio, file)
- Set fields as required or optional
- Add a description and set form status (draft or active)
- Save the form with a single click

**Business Value**: Enables efficient collection of user data through customizable forms, supporting marketing campaigns, support tickets, and feedback collection without requiring custom development.