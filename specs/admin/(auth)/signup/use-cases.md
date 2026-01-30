# [Page Title] Use Cases

## Use Case 1: User Signs Up with Organization Details
**As a** new user without an account
**I want** to create an organization and provide basic details
**So that** I can start using ZIRO CMS with a custom workspace

### Acceptance Criteria
- [ ] Given a new user, when they enter an organization name and click "Next", then the system generates a valid slug and advances to step 2
- [ ] Error: If organization name is empty, display "Please enter organization details" and prevent form submission
- [ ] Edge: If user edits the auto-generated slug, the system marks it as manually edited and preserves the change

## Use Case 2: User Completes Account Creation
**As a** user on step 2 of signup
**I want** to provide my email, 6-digit PIN password, and username
**So that** I can authenticate and access my workspace

### Acceptance Criteria
- [ ] Given valid inputs, when user clicks "Sign Up", then the system sends the signup request to the API
- [ ] Error: If password is not 6 digits or not numeric, display "Password must be a 6-digit PIN"
- [ ] Edge: If username is empty, the system should still proceed (optional field)

## Use Case 3: System Handles Signup Success
**As a** user completing signup
**I want** to be automatically logged in and redirected to welcome page
**So that** I can start using ZIRO CMS without manual login

### Acceptance Criteria
- [ ] Given successful API response, when user completes signup, then the system auto-logs them in
- [ ] Error: If API call fails, display "Signup failed. Please try again." and keep form state
- [ ] Edge: If user has an existing session, system redirects to `/` (dashboard)

## Error States
- Network/Validation/Auth handling
  - If API call fails, display generic error message "Signup failed. Please try again."
  - If validation fails (empty fields, invalid PIN), display specific error message
  - If user is already authenticated, redirect to `/` instead of showing signup form
  - If slug generation fails (invalid characters), display "Please enter valid organization name"