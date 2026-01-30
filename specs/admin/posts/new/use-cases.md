# New Post | ZIRO CMS

## Use Case 1: Create a New Post
**As a** content editor or admin user
**I want** to create a new blog post with rich content, metadata, and media
**So that** I can publish engaging content to the website with proper categorization and SEO

### Acceptance Criteria
- [ ] Given a blank post creation screen, when I enter a title and content, then the post is saved to the store with proper metadata
- [ ] Given I attempt to save without a title, when I click "Save Draft" or "Publish", then an error toast appears and the action is prevented
- [ ] Given I select a category and add tags, when I save, then those values are persisted in the post metadata
- [ ] Given I upload a featured image, when I save, then the image URL is stored in the post metadata
- [ ] Given I set a publish date, when I save, then the post is marked as "scheduled" if a future date is selected
- [ ] Given I set SEO title and description, when I save, then those values are stored in the post metadata
- [ ] Edge: If the user clicks "Preview" before saving, the system should render a preview of the post with current content and metadata

## Error States
- Network error: When saving fails due to connectivity issues, show a toast with "Failed to save post" and keep the form state intact
- Validation error: If title is empty, show "Please enter a title" toast and prevent submission
- Auth error: If user is not authenticated, redirect to login or show "You must be logged in" toast
- Server validation: If server returns a validation error (e.g., duplicate title), show specific error message in toast

## Additional Considerations
- The form should auto-save drafts if the user has unsaved changes
- The editor should support rich text formatting, images, and media uploads
- The sidebar should be collapsible with a toggle button
- The "Preview" button should open a modal or navigate to a preview route
- The "Save Draft" button should be available regardless of post status
- The "Publish" button should be available only if the post is in "draft" or "scheduled" status
- The "Scheduled" status should show a date picker for setting the publish date
- The "SEO" section should be collapsible with a toggle button
- The "Tags" section should allow for tag creation and removal
- The "Featured Image" section should allow for uploading or selecting an existing image
- The "Category" dropdown should be populated with available categories from the backend
- The "Status" dropdown should allow selection between "Draft", "Scheduled", and "Published"

This use case covers the core functionality of creating a new post in ZIRO CMS, including content editing, metadata management, and publishing workflows. The implementation follows the existing code structure and integrates with the postsStore for data persistence.