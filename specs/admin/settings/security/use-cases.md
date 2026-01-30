# Security Settings | ZIRO Admin

## Use Case 1: Change User Password
**As a** ZIRO Admin user with authenticated session
**I want** to update my account password using a 6-digit numeric PIN
**So that** I can secure my access to the admin panel and prevent unauthorized access

### Acceptance Criteria
- [ ] Given a valid current password, when I submit a new 6-digit numeric PIN that matches the confirmation field, then the password is successfully updated and a success toast is shown
- [ ] Given an invalid current password, when I submit the form, then an error toast is shown with "Invalid current password" message
- [ ] Given a new PIN that is not 6 digits, when I submit the form, then an error toast is shown with "PIN must be exactly 6 digits" message
- [ ] Given a new PIN that contains non-numeric characters, when I submit the form, then an error toast is shown with "PIN must contain only numbers" message
- [ ] Given a new PIN that doesn't match the confirmation field, when I submit the form, then an error toast is shown with "Passwords do not match" message
- [ ] Given a network error or server failure, when I submit the form, then an error toast is shown with "An unexpected error occurred" message
- [ ] Given any form field is empty (except current password), when I submit the form, then an error toast is shown with validation message

## Error States
- **Network Error**: "An unexpected error occurred" toast shown
- **Validation Error**: 
  - "Current password is required" (if empty)
  - "New PIN must be exactly 6 digits" (if length ≠ 6)
  - "New PIN must contain only numbers" (if contains non-numeric chars)
  - "Passwords do not match" (if new ≠ confirm)
- **Authentication Error**: "Invalid current password" toast shown if authStore.changePassword returns false
- **Server Error**: "Failed to change password" toast shown if authStore.changePassword returns false but no specific error message

**Note**: The form is disabled when any validation rule is violated, and the "canSubmit" variable is updated in real-time based on the validation logic. The form will only be enabled when all validation rules are met.