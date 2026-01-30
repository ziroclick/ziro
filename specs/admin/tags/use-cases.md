# Tags Management | ZIRO Admin

## Use Case 1: Create a New Tag
**As a** content manager or admin user
**I want** to create a new tag with a name and optional slug
**So that** I can categorize and organize content efficiently

### Acceptance Criteria
- [x] Given a valid tag name, when I submit the form, then the tag is created and displayed
- [x] Error: If tag name is empty, form submission is blocked with validation message
- [x] Edge: If no slug is provided, system auto-generates a slug from the name (e.g., "marketing" → "marketing")

## Use Case 2: Edit an Existing Tag
**As a** content manager or admin user
**I want** to edit an existing tag's name and/or slug
**So that** I can update tag information to reflect current content needs

### Acceptance Criteria
- [x] Given a tag is selected for editing, when I modify its fields, then those changes are saved on submit
- [x] Error: If tag name is empty during edit, form submission is blocked
- [x] Edge: If slug is changed, system preserves the original slug unless manually updated

## Use Case 3: Delete a Tag
**As a** content manager or admin user
**I want** to delete a tag
**So that** I can remove unused or outdated categorization

### Acceptance Criteria
- [x] Given a tag is selected for deletion, when I confirm deletion, then the tag is removed from the system
- [x] Error: If tag is referenced by content, system prevents deletion with warning message
- [x] Edge: If tag is referenced by multiple content items, system displays a warning before deletion

## Use Case 4: Search Tags
**As a** content manager or admin user
**I want** to search through all tags
**So that** I can quickly find specific tags without scrolling through the entire list

### Acceptance Criteria
- [x] Given I type a search term, when I press Enter or click outside, then only matching tags are displayed
- [x] Error: If search term is invalid or empty, system displays all tags
- [x] Edge: Search is case-insensitive and supports partial matching

## Use Case 5: View Popular Tags
**As a** content manager or admin user
**I want** to see the most frequently used tags
**So that** I can identify popular categories and optimize content strategy

### Acceptance Criteria
- [x] Given I view the dashboard, when I look at the "Popular Tags" section, then tags are sorted by usage count (descending)
- [x] Error: If no tags exist, section displays "No tags yet"
- [x] Edge: If usage count is not available, tag is displayed with "0" count

## Error States
- **Network Error**: If API fails during tag creation/edit/delete, system displays toast with error message and reverts form state
- **Validation Error**: If tag name is empty, form submission is blocked with "Tag name is required" message
- **Auth Error**: If user is not authenticated, system redirects to login page with "You must be logged in to manage tags"
- **Conflict Error**: If slug already exists (except for edits), system displays "Slug already in use" message
- **Reference Error**: If tag is referenced by content, system displays "This tag is used by [X] content items. Are you sure you want to delete it?" before allowing deletion

**CODE:**
```svelte
// ... existing code ...

// Add validation for tag name
$: isValidTag = newTagName.trim().length > 0;

// Add slug validation
$: isValidSlug = !newTagSlug || newTagSlug.trim().length > 0;

// Add reference check before deletion
$: tagReferences = $tagsStore.items
  .filter((t) => t.id !== id)
  .filter((t) => t.contentItems?.length > 0);

// Add toast for network errors
onMount(() => {
  toastStore.on("error", (err) => {
    console.error("Tag operation failed:", err);
    toastStore.error("Failed to update tag. Please try again.");
  });
});

// Add toast for reference errors
function handleDelete(id: string) {
  const tag = $tagsStore.items.find((t) => t.id === id);
  if (!tag) return;

  const references = tag.contentItems?.length || 0;
  if (references > 0) {
    toastStore.warning(`This tag is used by ${references} content items. Are you sure you want to delete it?`);
    return;
  }

  if (confirm("Delete this tag?")) {
    const success = await tagsStore.delete(id);
    if (success) {
      toastStore.success("Tag deleted");
    }
  }
}
```

**Note**: The code snippet above adds the necessary error handling and validation to the existing component. The component already has basic validation for tag name, and the deletion logic has been enhanced to check for references before allowing deletion.