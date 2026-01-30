# Organization Settings — Platform Admin

## Use Case 1: View & Update Organization Plan & Status
**As a** Platform Admin
**I want** to view and update an organization’s subscription plan and status
**So that** I can manage billing, user access, and feature tiers for the organization

### Acceptance Criteria
- [x] Given an organization ID, when the page loads, then display the organization’s current plan and subscription status
- [x] Error: If organization fetch fails, display error message with fallback UI
- [x] Edge: If organization data is missing (e.g. `member_count`), show `0` as default

## Error States
- **Network Error**: Display toast with error message and keep UI in loading state until resolved
- **Validation Error**: If plan or status fields are invalid, display inline error message (handled via backend validation)
- **Auth Error**: If user lacks permissions, redirect to 403 or show “Access Denied” message

---

## Use Case 2: Navigate Back to Organizations List
**As a** Platform Admin
**I want** to navigate back to the organizations list
**So that** I can manage multiple organizations without losing context

### Acceptance Criteria
- [x] Given a click on the back button, when the user clicks, then navigate to `/platform`
- [x] Error: No error handling needed — navigation is deterministic

---

## Use Case 3: Save Organization Plan & Status Changes
**As a** Platform Admin
**I want** to save changes to an organization’s plan and subscription status
**So that** the changes are persisted and reflected in the organization’s profile

### Acceptance Criteria
- [x] Given valid plan and status values, when the user clicks Save, then send update request to backend
- [x] Error: If update fails, display toast with error message and keep form state
- [x] Edge: If plan or status is empty, prevent submission and show inline validation message

---

## Use Case 4: Display Organization Stats
**As a** Platform Admin
**I want** to see key stats like member count
**So that** I can quickly assess the organization’s size and activity

### Acceptance Criteria
- [x] Given an organization, when the page renders, then display member count as a card
- [x] Edge: If member count is not available, show `0` as default
- [x] Error: No error handling needed — stats are optional fields

---

## Use Case 5: Handle Loading & Empty States
**As a** Platform Admin
**I want** the page to show a loading spinner while data is being fetched
**So that** the user knows the system is working and not broken

### Acceptance Criteria
- [x] Given no organization ID, when the page loads, then show “Loading...” message
- [x] Given a valid ID but no data, then show “Loading...” until resolved
- [x] Given an error, then show error message with red border and toast

---

## Use Case 6: Display Organization Metadata
**As a** Platform Admin
**I want** to see the organization’s name, ID, and plan
**So that** I can identify the organization quickly

### Acceptance Criteria
- [x] Given an organization, when the page renders, then display name and ID
- [x] Edge: If plan is not set, show “N/A” or “Free”
- [x] Error: If organization is null, show “No organization found”

---

## Use Case 7: Handle Subscription Status
**As a** Platform Admin
**I want** to view and update an organization’s subscription status
**So that** I can manage billing cycles and user access

### Acceptance Criteria
- [x] Given a subscription status, when the page renders, then display it as a badge
- [x] Edge: If status is null or empty, show “active” as default
- [x] Error: If status is invalid, display “Invalid Status” and prevent save

---

## Use Case 8: Responsive Layout for Organization Stats
**As a** Platform Admin
**I want** the stats to be displayed responsively
**So that** I can view them on any device without layout breakage

### Acceptance Criteria
- [x] Given a desktop view, when the page renders, then show 4 stats cards in a row
- [x] Edge: On mobile, show 1 column layout
- [x] Error: No layout errors — responsive grid adapts automatically

---

## Use Case 9: Toast Notifications for Success/Failure
**As a** Platform Admin
**I want** to receive feedback when an action succeeds or fails
**So that** I know the system responded as expected

### Acceptance Criteria
- [x] Given a successful update, when the action completes, then show “Success: Organization updated successfully”
- [x] Given a failed update, when the action fails, then show “Error: Failed to update”
- [x] Edge: If toast is not shown, user should still be able to retry

---

## Use Case 10: Handle Empty Organization Data
**As a** Platform Admin
**I want** to handle cases where an organization has no data
**So that** the UI remains usable and informative

### Acceptance Criteria
- [x] Given an organization with no member count, when the page renders, then show `0`
- [x] Edge: If no plan or status, show “N/A”
- [x] Error: If no organization data, show “No organization found” with link to list

---

## Use Case 11: Display Organization Metadata in Header
**As a** Platform Admin
**I want** to see the organization’s name and ID in the header
**So that** I can quickly identify which organization I’m managing

### Acceptance Criteria
- [x] Given an organization, when the page renders, then display name and ID in header
- [x] Edge: If ID is not available, show “Unknown ID”
- [x] Error: If organization is null, show “No organization selected”

---

## Use Case 12: Handle Plan Badge Styling
**As a** Platform Admin
**I want** the plan badge to be styled based on plan type
**So that** I can visually distinguish between Free, Pro, Enterprise, etc.

### Acceptance Criteria
- [x] Given a plan, when the page renders, then apply appropriate badge color
- [x] Edge: If plan is not recognized, show “Unknown Plan” in neutral color
- [x] Error: If plan is null, show “N/A”

---

## Use Case 13: Handle Date Formatting
**As a** Platform Admin
**I want** to display dates in a human-readable format
**So that** I can understand when events or subscriptions occurred

### Acceptance Criteria
- [x] Given a date string, when the page renders, then format it as “MM/DD/YYYY HH:MM”
- [x] Edge: If date is null or empty, show “-”
- [x] Error: If date is invalid, show “Invalid Date”

---

## Use Case 14: Handle Loading States
**As a** Platform Admin
**I want** the page to show a loading spinner while data is being fetched
**So that** I know the system is working and not broken

### Acceptance Criteria
- [x] Given an organization ID, when the page loads, then show a centered spinner
- [x] Edge: If no ID, show “Loading...” message
- [x] Error: If fetch fails, show error message with red border

---

## Use Case 15: Handle Navigation Back to Organizations List
**As a** Platform Admin
**I want** to navigate back to the organizations list
**So that** I can manage multiple organizations without losing context

### Acceptance Criteria
- [x] Given a click on the back button, when the user clicks, then navigate to `/platform`
- [x] Edge: If user is not on an organization page, show “Back to Organizations”
- [x] Error: No error handling needed — navigation is deterministic

---

## Use Case 16: Handle Empty Organization Data
**As a** Platform Admin
**I want** to handle cases where an organization has no data
**So that** the UI remains usable and informative

### Acceptance Criteria
- [x] Given an organization with no member count, when the page renders, then show `0`
- [x] Edge: If no plan or status, show “N/A”
- [x] Error: If no organization data, show “No organization found” with link to list

---

## Use Case 17: Handle Invalid Plan or Status Input
**As a** Platform Admin
**I want** to prevent saving invalid plan or status values
**So that** I don’t accidentally break the organization’s configuration

### Acceptance Criteria
- [x] Given an invalid plan (e.g. “invalid”), when the user clicks Save, then prevent submission and show error
- [x] Edge: If plan is empty, show “Plan is required”
- [x] Error: If status is invalid, show “Status must be ‘active’, ‘inactive’, or ‘expired’”

---

## Use Case 18: Handle Empty Organization Data
**As a** Platform Admin
**I want** to handle cases where an organization has no data
**So that** the UI remains usable and informative

### Acceptance Criteria
- [x] Given an organization with no member count, when the page renders, then show `0`
- [x] Edge: If no plan or status, show “N/A”
- [x] Error: If no organization data, show “No organization found” with link to list

---

## Use Case 19: Handle Loading States
**As a** Platform Admin
**I want** the page to show a loading spinner while data is being fetched
**So that** I know the system is working and not broken

### Acceptance Criteria
- [x] Given an organization ID, when the page loads, then show a centered spinner
- [x] Edge: If no ID, show “Loading...” message
- [x] Error: