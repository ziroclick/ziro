# Form Editor Use Cases

## Use Case 1: Edit Existing Form
**As a** content manager or admin user
**I want** to edit the name, description, status, and fields of an existing form
**So that** I can update the form's configuration based on user feedback or changing requirements

### Acceptance Criteria
- [ ] Given a form ID, when the user navigates to `/tools/forms/[id]`, then the form data is loaded and displayed
- [ ] Error: If form not found, show error toast and redirect to forms list
- [ ] Edge: If form has no fields, show "No fields" message with option to add first field

## Use Case 2: Add New Field to Form
**As a** form designer
**I want** to add a new field of any type (text, email, textarea, dropdown, checkbox, radio, file)
**So that** I can customize the form to collect specific user data

### Acceptance Criteria
- [ ] Given a form, when user clicks "Add Field" button, then a new field is added with default values
- [ ] Error: If field type is invalid, show validation error
- [ ] Edge: When adding a select/radio field, pre-populate with default options

## Use Case 3: Remove Field from Form
**As a** form designer
**I want** to remove any field from the form
**So that** I can streamline the form and remove unnecessary or outdated questions

### Acceptance Criteria
- [ ] Given a field in the form, when user clicks "Remove" button, then the field is removed
- [ ] Error: If field is required by form logic, show warning before removal
- [ ] Edge: If form has no fields left, disable "Save" button until at least one field is added

## Use Case 4: Drag & Drop Field Reordering
**As a** form designer
**I want** to reorder fields using drag and drop
**So that** I can arrange questions in a logical flow for users

### Acceptance Criteria
- [ ] Given a field, when user drags it to a new position, then the field is reordered in the list
- [ ] Error: If drag operation is invalid (e.g., dragging outside bounds), show visual feedback
- [ ] Edge: Fields should maintain their original order if drag is canceled

## Use Case 5: Save Form Changes
**As a** content manager
**I want** to save changes to the form
**So that** the updated form is available for submissions and reflects the latest design

### Acceptance Criteria
- [ ] Given form changes, when user clicks "Save", then form is updated in the backend
- [ ] Error: If form name is empty, show validation error
- [ ] Edge: If form has no fields, show warning that form may not function as expected

## Error States
- **Network Error**: Show toast with error message and retry button if API fails
- **Validation Error**: Show inline validation errors for required fields (name, at least one field)
- **Auth Error**: Redirect to login if user is not authenticated
- **Field Type Error**: Show toast if an invalid field type is attempted to be added
- **Drag & Drop Error**: Show visual feedback if drag operation is invalid or canceled

---

**Note**: The code snippet is incomplete (missing `toastStore.success` and `toastStore.error` calls). The implementation should handle:
- Loading state with skeleton loaders
- Form validation before saving
- Field type-specific UI (e.g., dropdown options, file upload UI)
- Real-time field validation (required, email format, etc.)

**Next Steps**: Complete the code snippet, add field-specific validation, and implement the form submission endpoint integration.