# Catalog New Item Form — Use Cases

## Use Case 1: Create a New Product or Service Item
**As a** content editor or product manager with "catalog.create" permission
**I want** to create a new product or service item with full metadata, pricing, media, and SEO tags
**So that** I can populate the catalog with structured, searchable, and marketable items

### Acceptance Criteria
- [ ] Given a user with catalog.create permission, when they submit a form with required fields (name, type), then the item is created and saved to the backend
- [ ] Given a user submits a form without a name, then a toast error appears: "Name is required"
- [ ] Given a user submits a form with invalid price format, then the price field is marked as invalid and no save occurs
- [ ] Given a user selects "product" type, then the price fields are enabled and required
- [ ] Given a user selects "service" type, then the price fields are disabled and optional
- [ ] Given a user uploads an image, then it is added to the `images` array and optionally set as featured
- [ ] Given a user adds a tag, then it is added to the `tags` array and displayed as a chip
- [ ] Given a user adds a feature, then it appears as an editable text field in the features list
- [ ] Given a user adds a specification, then it appears as a key-value pair in the specifications list
- [ ] Given a user clicks "Save", then the form data is serialized and sent to `/catalog/items` endpoint
- [ ] Given a successful save, then the user is redirected to `/catalog` and a success toast appears
- [ ] Given a network error or server failure, then an error toast appears: "Failed to save item"
- [ ] Given a user clicks "Cancel", then the form is reset and user is redirected to `/catalog`

## Error States
- **Network Error**: Display toast: "Failed to save item" + show browser network error if available
- **Validation Error**: 
  - Required fields (name) are marked with red border and error message
  - Price must be a valid number (no letters or symbols)
  - Slug must be unique (backend validation)
- **Auth Error**: Redirect to login if user is not authenticated
- **Permission Error**: Show toast "You do not have permission to create catalog items" if user lacks "catalog.create" role
- **Duplicate Slug**: If slug already exists, show toast: "Slug already in use. Please choose another."

---

## Use Case 2: Manage Item Categories
**As a** catalog administrator
**I want** to select or filter categories for the new item
**So that** I can assign the item to the correct product/service category for organization and SEO

### Acceptance Criteria
- [ ] Given a user clicks "Load Categories", then the system fetches and displays all available categories
- [ ] Given a user selects a category, then the `categoryId` is set and displayed in the form
- [ ] Given a user clears the category selection, then `categoryId` is set to empty string
- [ ] Given a user selects a category with a slug, then the form auto-fills the category name and slug
- [ ] Given a user selects a category, then the category name is displayed as a chip or label

---

## Use Case 3: Auto-Generate Slugs
**As a** content editor
**I want** the system to auto-generate a slug from the item name
**So that** I don’t have to manually type a slug and reduce errors

### Acceptance Criteria
- [ ] Given a user types a name, then the slug field auto-populates with a cleaned, lowercase, hyphenated version
- [ ] Given a user disables auto-slug, then the slug field is editable and does not auto-update
- [ ] Given a user manually edits the slug, then the auto-slug feature is disabled until re-enabled
- [ ] Given a user manually enters a slug that conflicts with an existing item, then the system shows a warning toast

---

## Use Case 4: Price Display and Currency Handling
**As a** product manager
**I want** to set a price and display it in a human-readable format
**So that** I can clearly communicate pricing to customers and SEO crawlers

### Acceptance Criteria
- [ ] Given a user selects a currency, then the price field is displayed with the correct symbol (e.g., "$", "€")
- [ ] Given a user enters a price, then the `priceDisplay` field auto-formats as "USD 100.00" or "EUR 150.00"
- [ ] Given a user enters a non-numeric price, then the price field is cleared and an error toast appears
- [ ] Given a user selects "service" type, then the price field is optional and does not require input
- [ ] Given a user selects "product" type, then the price field is required and must be a positive number

---

## Use Case 5: Media Upload and Management
**As a** content editor
**I want** to upload and manage featured and additional images for the item
**So that** I can visually represent the product/service in the catalog

### Acceptance Criteria
- [ ] Given a user uploads an image, then it is added to the `images` array and displayed as a thumbnail
- [ ] Given a user selects an image as featured, then it is marked as the featured image
- [ ] Given a user removes an image, then it is removed from the array
- [ ] Given a user clicks "Clear All Images", then all images are removed
- [ ] Given a user uploads an image with invalid format, then the upload is rejected and an error toast appears

---

## Use Case 6: Tags and Features Management
**As a** product manager
**I want** to add and manage tags and features for the item
**So that** I can categorize and highlight key attributes for marketing and search

### Acceptance Criteria
- [ ] Given a user types a tag, then it is added to the `tags` array and displayed as a chip
- [ ] Given a user removes a tag, then it is removed from the `tags` array
- [ ] Given a user types a feature, then it is added to the `features` array
- [ ] Given a user removes a feature, then it is removed from the `features` array
- [ ] Given a user types a specification key, then it is added to the `specifications` array
- [ ] Given a user removes a specification, then it is removed from the `specifications` array

---

## Use Case 7: CTA (Call to Action) Configuration
**As a** marketer
**I want** to configure a call-to-action link and text for the item
**So that** I can drive traffic to external pages or internal product pages

### Acceptance Criteria
- [ ] Given a user enters a CTA text, then it is displayed as a button or link
- [ ] Given a user enters a CTA URL, then it is validated as a valid URL (starts with http:// or https://)
- [ ] Given a user enters an invalid URL, then the field is marked as invalid and an error toast appears
- [ ] Given a user clears the CTA URL, then the CTA is removed from the item

---

## Use Case 8: Form Validation and Save Handling
**As a** system user
**I want** the form to validate inputs and handle saving gracefully
**So that** I can submit items without errors and receive feedback on success or failure

### Acceptance Criteria
- [ ] Given a user submits the form, then all required fields are validated
- [ ] Given a user submits the form with missing required fields, then the form highlights errors and does not submit
- [ ] Given a user submits the form with valid data, then the item is saved to the backend
- [ ] Given a user submits the form with a network error, then an error toast appears and the form remains unchanged
- [ ] Given a user submits the form with a server error, then an error toast appears and the form remains unchanged
- [ ] Given a user submits the form successfully, then the user is redirected to `/catalog` and a success toast appears

---

## Use Case 9: Cancel and Reset Form
**As a** user
**I want** to cancel the form and return to the catalog list
**So that** I can abandon the item creation without saving

### Acceptance Criteria
- [ ] Given a user clicks "Cancel", then the form is reset and the user is redirected to `/catalog`
- [ ] Given a user clicks "Cancel" while editing, then all changes are lost
- [ ] Given a user clicks "Cancel" with unsaved changes, then a confirmation modal appears asking "Are you sure you want to discard changes?"
- [ ] Given a user clicks "Yes" in the confirmation modal, then the form is reset and the user is redirected to `/catalog`
- [ ] Given a user clicks "No" in the confirmation modal, then the form remains open

---

## Use Case 10: Responsive and Accessible Form
**As a** user
**I want** the form to be responsive, accessible, and usable on all devices
**So that** I can create items on desktop, tablet, or mobile

### Acceptance Criteria
- [ ] Given a user views the form on a mobile device, then the form is scrollable and inputs are touch-friendly
- [ ] Given a user uses a screen reader, then all form labels and buttons are properly announced
- [ ] Given a user uses keyboard navigation, then all form controls are navigable with Tab and Enter
- [ ] Given a user has a high contrast theme enabled, then the form uses high contrast colors
- [ ] Given a user has a dark mode enabled, then the form uses dark mode styling

---

## Error Handling Summary

- **Network Errors**: Display toast: "Failed to save item" + show browser network error if available
- **Validation Errors**: 
  - Required fields (name) are marked with red border and error message
  - Price must be a valid number (no letters or symbols)
  - Slug must be unique (backend validation)
- **