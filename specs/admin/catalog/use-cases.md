# Catalog Management Use Cases

## Use Case 1: View Catalog Items with Filtering and Pagination
**As a** content manager or admin user
**I want** to view, filter, and paginate through catalog items (services and products)
**So that** I can efficiently manage and showcase offerings to users

### Acceptance Criteria
- [ ] Given: User is on Catalog page, when: page loads, then: displays loading state, followed by catalog items with stats and filters
- [ ] Given: User types "search term" in search field, when: search is triggered, then: filters items and resets to page 1
- [ ] Given: User selects "service" filter, when: filter is applied, then: only service items are displayed
- [ ] Given: User selects "product" filter, when: filter is applied, then: only product items are displayed
- [ ] Given: User selects a category, when: category is applied, then: items are filtered by that category
- [ ] Given: User clicks "Next" pagination button, when: next page is requested, then: loads next set of items (up to 12 per page)
- [ ] Error: If API fails to load items, then: displays error toast and keeps current state
- [ ] Edge: If no items match filters, then: displays "No items found" message with suggestion to adjust filters

## Use Case 2: Create New Catalog Item
**As a** content manager or admin user
**I want** to create a new catalog item (service or product)
**So that** I can expand my offerings and showcase new content

### Acceptance Criteria
- [ ] Given: User is on Catalog page, when: clicks "Create" button, then: navigates to "/catalog/new" for item creation
- [ ] Error: If user clicks "Create" without proper permissions, then: displays access denied message
- [ ] Edge: If user has no items, then: "Create" button is prominently displayed with tooltip "Add your first item"

## Use Case 3: Archive Catalog Item
**As a** content manager or admin user
**I want** to archive a catalog item (service or product)
**So that** I can remove it from active display without permanently deleting it

### Acceptance Criteria
- [ ] Given: User is viewing a catalog item, when: clicks "Archive" button, then: shows confirmation modal
- [ ] Given: User confirms archive action, when: API call is made, then: item is archived and user is notified with success toast
- [ ] Given: User cancels archive action, when: modal is closed, then: item remains unchanged
- [ ] Error: If API fails to archive item, then: displays error toast and keeps item in current state
- [ ] Edge: If item is already archived, then: displays message "Item is already archived"

## Error States

- **Network Error**: If API fails to load catalog items, displays error toast "Failed to load catalog" and keeps UI in loading state until resolved
- **Validation Error**: If required fields are missing during item creation, displays form validation errors
- **Auth Error**: If user lacks permissions to archive items, displays "Access Denied" message
- **404/Resource Not Found**: If attempting to access non-existent catalog item, displays "Item not found" message
- **Empty State**: If no items exist, displays "No items yet" with suggestion to "Add your first service or product to get started"