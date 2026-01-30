# Pages (Basics) | ZIRO Admin

## Use Case 3: Search and Filter Pages
**As a** Site Manager
**I want** to search for pages by title, slug, or content
**So that** I can quickly locate specific pages without scrolling through the entire list

### Acceptance Criteria
- [x] Given I type a search term, when I press Enter or click "Search", then the system filters the list to show only matching pages
- [x] Error: If the search term is invalid or returns no results, the system displays a message: "No pages found matching your search."
- [x] Edge: If the search term is cleared, the system resets to show all pages

---

## Use Case 4: Delete Pages
**As a** Content Administrator
**I want** to delete pages that are no longer needed
**So that** I can keep the site clean and organized

### Acceptance Criteria
- [x] Given I select a page, when I click "Delete", then a confirmation modal appears asking for confirmation
- [x] Error: If the deletion fails (e.g., due to a network error), the system displays a toast: "Failed to delete page. Please try again."
- [x] Edge: If the page is referenced by other content (e.g., linked in blog posts), the system displays a warning: "This page is referenced elsewhere. Are you sure you want to delete it?"

---

## Use Case 5: View and Navigate to Page Editor
**As a** Content Creator
**I want** to click on a page to open its editor
**So that** I can edit its title, content, metadata, and SEO settings

### Acceptance Criteria
- [x] Given I click on a page in the list, when I click "Edit", then the system navigates to the page editor at `/pages/:id`
- [x] Error: If the page ID is invalid or the page does not exist, the system displays a 404 error page
- [x] Edge: If the page is locked (e.g., in review), the system displays a message: "This page is currently locked for editing."

---

## Use Case 8: View Page Details
**As a** Content Reviewer
**I want** to view the full details of a page including its metadata, SEO, and content
**So that** I can review and approve content before publishing

### Acceptance Criteria
- [x] Given I click on a page, when I view its details, then I can see its title, slug, content, metadata, and SEO settings
- [x] Error: If the page does not exist or is inaccessible, the system displays a 404 error
- [x] Edge: If the page is in draft mode, the system displays a "Draft" label with a warning icon
