# New Page Use Cases

## Use Case 1: Create a New Page
**As a** content editor or admin user
**I want** to create a new page with title, content, status, and optional metadata
**So that** I can publish or schedule content for the website

### Acceptance Criteria
- [ ] Given a user is on the new page creation screen, when they fill in the title and content, then the page is saved to the database
- [ ] Given a user clicks "Save Draft" or "Publish", when the page is valid, then it's saved with the correct status
- [ ] Given a user submits an empty title, when they click save, then an error toast appears saying "Please enter a title"
- [ ] Given a user has filled out all required fields, when they click "Publish", then the page is set to "published" status
- [ ] Given a user has filled out all required fields, when they click "Save Draft", then the page is set to "draft" status
- [ ] Edge: If the user navigates away without saving, the unsaved changes are not persisted

## Error States
- Network error: Display toast "An error occurred while saving" and log the error
- Validation error: Display toast "Please enter a title" if title is empty
- Auth error: If user is not authenticated, redirect to login page
- Database error: Display toast "Failed to create page" and log the error
- If template is invalid or missing, default to "Default" template
- If publish date is set to future date and status is "scheduled", validate date format and handle accordingly

**Note**: The "Preview" button is currently disabled as the feature is not implemented. The "Save Draft" or "Publish" button will be enabled only when the title field is filled.