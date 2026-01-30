# [Page Title] Use Cases

## Use Case 1: Edit Existing Page Content
**As a** content editor or admin user
**I want** to update the title, content, status, featured image, and SEO metadata of an existing page
**So that** I can maintain accurate and optimized content for the website

### Acceptance Criteria
- [ ] Given a page ID, when the user navigates to `/pages/[id]`, then the page content is loaded and displayed
- [ ] Given an empty title, when the user clicks Save, then an error toast appears: "Please enter a title"
- [ ] Given valid data, when the user clicks Save, then the page is updated in the backend and a success toast appears
- [ ] Given a network error, when saving, then an error toast appears: "An error occurred while saving"
- [ ] Edge: If the page type is not "page", then redirect to "/pages" with an error message

## Error States
- **Page Not Found**: If the requested page ID does not exist or is not a page type, redirect to `/pages` with a "Page not found" message
- **Validation Error**: If title is empty, display error toast "Please enter a title"
- **Network Error**: If saving fails, display error toast "An error occurred while saving"
- **Authentication**: If user is not authenticated, redirect to login page (handled by SvelteKit's default auth handling)
- **404/500**: If API returns 404 or 500, display appropriate error message and log to console

## Additional Use Cases

## Use Case 2: Preview Page Before Publishing
**As a** content editor
**I want** to preview the page as it will appear to visitors
**So that** I can ensure content is properly formatted and SEO optimized before publishing

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Preview", then the page is rendered in a read-only view
- [ ] The preview should show the final HTML output, including featured image, SEO title, and description
- [ ] The preview should not allow editing or saving
- [ ] The user can return to edit mode by clicking "Back"

## Use Case 3: Schedule Page Publication
**As a** content manager
**I want** to set a future publication date for the page
**So that** the page will be published automatically at the specified time

### Acceptance Criteria
- [ ] Given a page, when the user selects "Scheduled" status, then a date picker appears
- [ ] The date picker should allow selecting a future date
- [ ] When saving, the page's `publishedAt` field is set to the selected date
- [ ] If the date is in the past, an error toast appears: "Publication date must be in the future"

## Use Case 4: Manage SEO Metadata
**As a** SEO specialist
**I want** to set custom SEO title and description for the page
**So that** the page appears with optimized metadata in search engine results

### Acceptance Criteria
- [ ] Given a page, when the user edits SEO fields, then those changes are saved with the page
- [ ] SEO title defaults to the page title if empty
- [ ] SEO description is optional and can be left blank
- [ ] When the page is published, the SEO metadata is applied to the page's HTML `<head>`

## Use Case 5: Upload Featured Image
**As a** content editor
**I want** to upload or select a featured image for the page
**So that** the page has visual context and appears better in search results

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Upload Image", then a media picker opens
- [ ] The selected image is stored as the page's `featuredImage` field
- [ ] If no image is selected, the field remains null
- [ ] The image is displayed in the page preview and in the admin interface

## Use Case 6: Switch Between Page States
**As a** content manager
**I want** to toggle between Draft, Scheduled, and Published states
**So that** I can control when and how the page is published

### Acceptance Criteria
- [ ] Given a page, when the user changes the status, then the status is updated in the database
- [ ] Draft: Page is not visible to visitors
- [ ] Scheduled: Page is hidden until the scheduled date
- [ ] Published: Page is visible to visitors
- [ ] When switching from Draft to Scheduled, the user must select a future date
- [ ] When switching from Scheduled to Draft, the publishedAt date is cleared

## Use Case 7: View Page History
**As a** content editor
**I want** to view the page's revision history
**So that** I can revert to previous versions if needed

### Acceptance Criteria
- [ ] Given a page, when the user clicks "View History", then a list of revisions appears
- [ ] Each revision shows: date, author, title, and a brief content preview
- [ ] The user can click on any revision to restore it
- [ ] The current version is marked as "Current"

## Use Case 8: Bulk Edit Pages
**As a** content manager
**I want** to bulk edit multiple pages at once
**So that** I can update titles, statuses, or SEO metadata across many pages efficiently

### Acceptance Criteria
- [ ] Given a list of pages, when the user selects multiple pages, then a bulk edit form appears
- [ ] The bulk edit form allows updating: title, status, SEO title, SEO description, and featured image
- [ ] When saving, all selected pages are updated simultaneously
- [ ] The user can filter pages by status or date to narrow the selection

## Use Case 9: Export Page as PDF
**As a** content editor
**I want** to export the page as a PDF
**So that** I can share or archive the content in a printable format

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Export as PDF", then the page is rendered as a PDF
- [ ] The PDF includes: title, content, featured image, and SEO metadata
- [ ] The PDF is downloaded with a filename based on the page title
- [ ] The export respects the page's styling and layout

## Use Case 10: Share Page Link
**As a** content editor
**I want** to generate a shareable link for the page
**So that** I can share the page with others or embed it in external content

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Share", then a shareable link is generated
- [ ] The link includes the page ID and is formatted as: `/pages/[id]`
- [ ] The user can copy the link to clipboard
- [ ] The link is valid for the current version of the page

---

**Note**: These use cases cover the core functionality of the page editor. Additional use cases may be added as the product matures, especially around collaboration, version control, and analytics integration.