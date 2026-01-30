# Pages (Structure) | ZIRO Admin

## Use Case 1: Manage Page Structure via Drag & Drop
**As a** Content Administrator
**I want** to reorder pages and subpages using drag-and-drop interface
**So that** I can visually organize the site hierarchy and menu order without code

### Acceptance Criteria
- [x] Given a page structure with parent-child relationships, when I drag a page to a new position in the tree, then the menuOrder is updated in the backend
- [x] Error: If a drag operation is interrupted or fails, the UI remains in its previous state without visual corruption
- [x] Edge: When dragging a page to a position that would violate parent-child constraints (e.g., moving a child to be a sibling of its own parent), the system prevents the action with a visual feedback

---

## Use Case 6: View Page Hierarchy
**As a** Site Architect
**I want** to visualize the page hierarchy in a tree structure
**So that** I can understand how pages are organized and navigate between them easily

### Acceptance Criteria
- [x] Given I am on the Pages page, when I view the list, then I can see pages organized by their parent-child relationships
- [x] Error: If the page tree is corrupted (e.g., circular references), the system displays a warning: "Page hierarchy is corrupted. Please contact support."
- [x] Edge: If a page has no parent, it appears at the root level with a "Home" icon

---

## Use Case 9: Export Pages
**As a** Site Administrator
**I want** to export the current page structure as a JSON or CSV file
**So that** I can backup or migrate the site structure

### Acceptance Criteria
- [x] Given I click "Export", when I select a format (JSON or CSV), then the system generates and downloads the file
- [x] Error: If the export fails (e.g., due to large data), the system displays a toast: "Export failed. Please try again."
- [x] Edge: If the user selects an unsupported format, the system displays a message: "Unsupported format. Please select JSON or CSV."

---

## Use Case 10: Import Pages
**As a** Site Administrator
**I want** to import pages from a JSON or CSV file
**So that** I can migrate or replicate site structure across environments

### Acceptance Criteria
- [x] Given I click "Import", when I select a file, then the system parses and imports the pages
- [x] Error: If the import fails (e.g., due to invalid format), the system displays a toast: "Import failed. Please check the file format."
- [x] Edge: If the file contains pages that already exist, the system displays a warning: "Some pages already exist. Do you want to overwrite them?"
