# Categories Management | ZIRO Admin

## Use Case 1: Create a New Category
**As a** Content Manager
**I want** to create a new category with a name, slug, description, and optional parent category
**So that** I can organize content in a hierarchical structure for better navigation and filtering

### Acceptance Criteria
- [ ] Given I am on the Categories page, when I click "Add Category", then a form appears for creating a new category
- [ ] Given I fill in the category name, when I submit the form, then the system generates a slug automatically (or I can override it)
- [ ] Given I select a parent category, when I submit, then the new category becomes a child of that parent
- [ ] Error: If the category name is empty, the form should not submit and show a validation error
- [ ] Edge: If the user selects "None" as parent, the category becomes a top-level category (parentId = null)

## Use Case 2: Edit an Existing Category
**As a** Content Manager
**I want** to edit an existing category's details
**So that** I can update category information without creating a new one

### Acceptance Criteria
- [ ] Given I am viewing a category, when I click the "Edit" button, then the form pre-populates with the category's current data
- [ ] Given I make changes to the category, when I click "Save", then the changes are persisted to the backend
- [ ] Error: If the name field is empty during edit, the form should not submit and show a validation error
- [ ] Edge: If I change the parent category, the system should handle the hierarchy update correctly

## Use Case 3: Delete a Category
**As a** Content Manager
**I want** to delete a category
**So that** I can clean up unused or incorrect categories

### Acceptance Criteria
- [ ] Given I am viewing a category, when I click the "Delete" button, then a confirmation modal appears
- [ ] Given I confirm deletion, when I click "Yes", then the category is permanently removed from the system
- [ ] Error: If the category has children or is referenced by content, the system should prevent deletion and show an error message
- [ ] Edge: If the category is a top-level category, deletion should be allowed (no parent dependency)

## Use Case 4: View Category Hierarchy
**As a** Content Manager
**I want** to view the category structure in a tree format
**So that** I can understand how categories are organized and navigate through them easily

### Acceptance Criteria
- [ ] Given I am on the Categories page, when I view the category list, then categories are displayed with indentation based on their hierarchy level
- [ ] Given I expand a category, when I click the "ChevronRight" icon, then its children are displayed below it
- [ ] Edge: If a category has many children, the system should provide a scrollable container or pagination

## Error States
- **Network Error**: If the API call fails during create/update/delete, show a toast with "Network error. Please try again."
- **Validation Error**: If the category name is empty, show a red error message: "Category name is required."
- **Auth Error**: If the user is not authenticated, redirect to login or show "Unauthorized" message.
- **Server Error**: If the server returns a 5xx error, show: "Server error. Please try again later."
- **Hierarchy Error**: If attempting to delete a category that has children, show: "Cannot delete. This category has children. Please move or delete children first."
- **Slug Conflict**: If the generated slug conflicts with an existing category, show: "Slug already exists. Please choose a different one."