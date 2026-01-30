# [Page Title] Use Cases

## Use Case 1: Edit and Save a Page
**As a** Content Editor or Site Administrator
**I want** to edit a page's sections and save changes
**So that** the page content is updated and published for users

### Acceptance Criteria
- [ ] Given a page ID, when the user clicks "Save Changes", then the page content is saved to the backend
- [ ] Error: If saving fails, show a user-friendly error message and keep the UI in a "saving" state until resolved
- [ ] Edge: If the page has no title, use the ID as a default title (e.g., "Untitled Page")

## Error States
- Network error during save: Show toast/error message "Failed to save changes. Please try again."
- Validation error: Show inline validation errors if required fields are missing
- Auth error: Redirect to login if user is not authenticated
- Section validation: If a section fails validation (e.g., missing required fields), prevent save and highlight the issue

---

## Use Case 2: Add a New Section
**As a** Content Editor
**I want** to add a new section to the page using the Section Picker
**So that** I can build the page layout with reusable components

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Add Section", then the Section Picker modal opens
- [ ] When a section template is selected, it is added as a new HTML section to the page
- [ ] Edge: If the section template has a title, use it; otherwise, generate a default title
- [ ] Error: If the section template is invalid or missing, show a warning and prevent addition

## Error States
- Invalid section template: Show "Invalid section template" message
- Network error: Show "Failed to load section templates. Please try again."
- Auth error: Redirect to login if user is not authenticated

---

## Use Case 3: Preview Changes in Real-Time
**As a** Content Editor
**I want** to see a live preview of the page as I edit sections
**So that** I can ensure the layout and content look as intended before saving

### Acceptance Criteria
- [ ] Given a page, when a section is added or edited, the Live Preview updates in real-time
- [ ] Edge: If a section's content is invalid (e.g., broken HTML), show a warning in the preview
- [ ] Error: If the preview fails to render, show a fallback message "Preview not available"

## Error States
- Preview rendering error: Show "Preview failed to load. Please check your content."
- Network error: Show "Unable to fetch preview. Check your connection."

---

## Use Case 4: Access Section Editor
**As a** Content Editor
**I want** to click on a section to edit its content
**So that** I can modify text, images, or other properties without rebuilding the section

### Acceptance Criteria
- [ ] Given a section in the Section List, when clicked, the Live Preview updates to show the section's editor
- [ ] Edge: If the section is not editable (e.g., locked by permissions), show a "Locked" indicator
- [ ] Error: If the section is missing or invalid, show "Section not found" message

## Error States
- Section not found: Show "Section not found" message
- Permission error: Show "You don't have permission to edit this section"
- Invalid section: Show "This section is invalid. Please check the content."

---

## Use Case 5: Use AI to Generate a Section
**As a** Content Editor
**I want** to trigger an AI prompt to generate a new section
**So that** I can quickly populate the page with content based on a prompt

### Acceptance Criteria
- [ ] Given a prompt, when the user clicks "Generate with AI", then the AI generates a section and adds it to the page
- [ ] Edge: If the AI prompt is empty, show a warning "Please enter a prompt"
- [ ] Error: If AI generation fails, show "AI generation failed. Please try again."

## Error States
- AI generation error: Show "AI generation failed. Please try again."
- Network error: Show "Failed to connect to AI service. Please check your connection."
- Auth error: Redirect to login if user is not authenticated

---

## Use Case 6: Navigate Back to Pages List
**As a** Content Editor
**I want** to navigate back to the pages list
**So that** I can view or edit other pages without losing my place

### Acceptance Criteria
- [ ] Given a page, when the user clicks the back arrow, then navigate to `/pages`
- [ ] Edge: If the user is not on a page, show a "No page selected" message
- [ ] Error: If navigation fails, show "Failed to navigate. Please try again."

## Error States
- Navigation error: Show "Failed to navigate. Please try again."
- Auth error: Redirect to login if user is not authenticated

---

## Use Case 7: Access Code View
**As a** Developer or Advanced Editor
**I want** to view the raw HTML/Markdown of the page
**So that** I can inspect or modify the structure directly

### Acceptance Criteria
- [ ] Given a page, when the user clicks "Code", then show the raw HTML/Markdown of the page
- [ ] Edge: If the page has no content, show "No content available"
- [ ] Error: If the code view fails to load, show "Failed to load code view"

## Error States
- Code view error: Show "Failed to load code view"
- Network error: Show "Failed to fetch code. Please check your connection."

---

## Use Case 8: Handle Section Removal
**As a** Content Editor
**I want** to remove a section from the page
**So that** I can clean up the layout or remove unwanted content

### Acceptance Criteria
- [ ] Given a section, when the user clicks "Remove", then the section is removed from the page
- [ ] Edge: If the section is the last one, show a warning "This will remove all content"
- [ ] Error: If removal fails, show "Failed to remove section"

## Error States
- Removal error: Show "Failed to remove section. Please try again."
- Permission error: Show "You don't have permission to remove this section"

---

## Use Case 9: Handle Section Drag & Drop
**As a** Content Editor
**I want** to reorder sections by dragging and dropping
**So that** I can arrange the page layout visually

### Acceptance Criteria
- [ ] Given a section, when dragged and dropped to a new position, then the section's order is updated
- [ ] Edge: If the section is dropped outside the list, show a warning "Section dropped outside"
- [ ] Error: If reordering fails, show "Failed to reorder section"

## Error States
- Reordering error: Show "Failed to reorder section. Please try again."
- Network error: Show "Failed to update section order"

---

## Use Case 10: Handle Section Copy
**As a** Content Editor
**I want** to copy a section to create a duplicate
**So that** I can reuse content without rebuilding it

### Acceptance Criteria
- [ ] Given a section, when the user clicks "Copy", then a duplicate section is added to the page
- [ ] Edge: If the section is empty, show a warning "This section is empty. Are you sure?"
- [ ] Error: If copying fails, show "Failed to copy section"

## Error States
- Copy error: Show "Failed to copy section. Please try again."
- Network error: Show "Failed to copy section. Please check your connection."

---

## Use Case 11: Handle Section Paste
**As a** Content Editor
**I want** to paste content from the clipboard into a section
**So that** I can quickly populate sections with existing content

### Acceptance Criteria
- [ ] Given a section, when the user pastes content, then the content is inserted into the section
- [ ] Edge: If the pasted content is invalid, show a warning "Invalid content"
- [ ] Error: If pasting fails, show "Failed to paste content"

## Error States
- Paste error: Show "Failed to paste content. Please try again."
- Invalid content: Show "Invalid content. Please check your clipboard."

---

## Use Case 12: Handle Section Import
**As a** Content Editor
**I want** to import a section from a file or external source
**So that** I can reuse content from other sources

### Acceptance Criteria
- [ ] Given a file, when the user clicks "Import", then the section is imported and added to the page
- [ ] Edge: If the file is not supported, show a warning "Unsupported file type"
- [ ] Error: If import fails, show "Failed to import section"

## Error States
- Import error: Show "Failed to import section. Please try again."
- Unsupported file: Show "Unsupported file type. Please use a supported format."

---

## Use Case 13: Handle Section Export
**As a** Content Editor
**I want** to export a section to a file or external source
**So that** I can share or reuse content elsewhere

### Acceptance Criteria
- [ ] Given a section, when the user clicks "Export", then the section is exported as a file
- [ ] Edge: If the section is empty, show a warning "This section is empty. Are you sure?"
- [ ] Error: If export fails, show "Failed to export section"

## Error States
- Export error: Show "Failed to export section. Please try again."
- Unsupported format: Show "Unsupported export format. Please use a supported format."

---

## Use Case 14: Handle Section Lock/Unlock
**As a** Content Editor
**I want** to lock or unlock a section to prevent editing
**So that** I can protect important content from accidental changes

### Acceptance Criteria
- [ ] Given a section, when the user clicks "Lock", then the section is locked and cannot be edited
- [ ] Edge: If the section is already locked, show a warning "This section