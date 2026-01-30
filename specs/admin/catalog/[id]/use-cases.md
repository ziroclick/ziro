# Catalog Item Edit Page — Use Cases

## Use Case 1: Edit an Existing Catalog Item
**As a** Content Manager or Product Owner  
**I want** to update the details of an existing catalog item (product or service)  
**So that** I can maintain accurate, up-to-date information for customers and internal teams

### Acceptance Criteria
- [ ] Given an existing catalog item ID, when the user navigates to `/catalog/[id]`, then the item’s data is preloaded and displayed in the form
- [ ] Given valid form data, when the user clicks “Save”, then the item is updated on the backend and a success toast is shown
- [ ] Given invalid form data (empty name, missing required fields), when the user clicks “Save”, then validation errors are displayed and the form is not submitted
- [ ] Given a network error during save, when the user clicks “Save”, then an error toast is shown and the form remains unchanged
- [ ] Given a 404 or 403 error when loading the item, when the user navigates to `/catalog/[id]`, then they are redirected to `/catalog` with an error message

## Use Case 2: Create a New Catalog Item (via “Add” or “Duplicate”)
**As a** Content Manager or Product Owner  
**I want** to create a new catalog item from scratch or by duplicating an existing item  
**So that** I can quickly onboard new products or services without starting from zero

### Acceptance Criteria
- [ ] Given an existing item ID, when the user clicks “Duplicate”, then a new item is created with the same structure and values (except ID)
- [ ] Given no item ID, when the user navigates to `/catalog/new`, then a new item is initialized with default values (draft status, empty fields)
- [ ] Given a new item, when the user clicks “Save”, then the item is created on the backend and a success toast is shown
- [ ] Given a new item with invalid data, when the user clicks “Save”, then validation errors are displayed and the form is not submitted

## Use Case 3: Manage Media Assets for Catalog Items
**As a** Content Manager or Product Owner  
**I want** to upload, replace, or remove featured images and additional media assets for a catalog item  
**So that** I can visually represent the product/service in a compelling way

### Acceptance Criteria
- [ ] Given an existing item, when the user uploads a new featured image, then the old one is replaced and the new one is set as featured
- [ ] Given an existing item, when the user clicks “Remove Featured Image”, then the featured image is cleared (but not deleted from storage)
- [ ] Given an existing item, when the user adds/removes an image from the gallery, then the changes are persisted on save
- [ ] Given a file upload error, when the user tries to upload an image, then an error toast is shown and the upload is rolled back

## Use Case 4: Manage Tags, Features, and Specifications
**As a** Product Owner or Marketing Specialist  
**I want** to add, remove, or edit tags, features, and specifications for a catalog item  
**So that** I can categorize and describe the item in a way that aligns with our taxonomy and customer expectations

### Acceptance Criteria
- [ ] Given an existing item, when the user adds a new tag, then it is added to the tags array and persists on save
- [ ] Given an existing item, when the user removes a tag, then it is removed from the tags array and persists on save
- [ ] Given an existing item, when the user adds a new feature, then it is added to the features array and persists on save
- [ ] Given an existing item, when the user removes a feature, then it is removed from the features array and persists on save
- [ ] Given an existing item, when the user adds a new specification, then it is added to the specifications array and persists on save
- [ ] Given an existing item, when the user removes a specification, then it is removed from the specifications array and persists on save

## Use Case 5: Configure CTAs and Pricing
**As a** Product Owner or Marketing Specialist  
**I want** to configure a call-to-action (CTA) and pricing details for a catalog item  
**So that** I can drive conversions and clearly communicate value to customers

### Acceptance Criteria
- [ ] Given an existing item, when the user enters a CTA text and URL, then those values are saved and displayed on the item
- [ ] Given an existing item, when the user sets a price, then the price is displayed in the configured currency format
- [ ] Given an existing item, when the user clears the price, then the price field is set to null and the display is cleared
- [ ] Given an invalid price (non-numeric), when the user submits, then a validation error is shown and the form is not submitted

## Error States

- **Network Error**: If the API fails to load or save the item, show a toast: “Failed to load/save item. Please try again.”
- **Validation Error**: If required fields (like name) are missing, show inline error messages next to the field.
- **Auth Error (401/403)**: Redirect to login or show “Unauthorized” message with option to log in.
- **404 Not Found**: Redirect to `/catalog` with message: “Catalog item not found.”
- **Duplicate ID Conflict**: If a duplicate item is attempted to be created, show: “Item with this ID already exists.”
- **File Upload Error**: Show toast: “Failed to upload file. Please try again.”
- **Empty Name**: Show error: “Name is required.”
- **Invalid Price Format**: Show error: “Price must be a valid number.”

---

**Note to Devs**:  
- Ensure `autoSlug` is disabled when editing to avoid conflicts with existing slugs  
- Validate `price` is a number before saving  
- Use `slug` field for SEO and routing — ensure it’s unique per item  
- All media uploads should be handled via `/media` endpoint with proper error handling  
- Use `toastStore` for all user feedback  
- Always show loading state during API calls  
- Use `GripVertical` icon for drag-and-drop reordering (if implemented)  
- Consider adding “Preview” button to show how the item will render on the public site

**Feature Flags**:  
- Enable “Preview Mode” for non-admin users (if applicable)  
- Enable “Auto-Generate Slug” toggle for admins only  
- Enable “Enable Pricing” toggle for product-type items only

**Next Steps**:  
- Add unit tests for `generateSlug` and `loadItem`  
- Add validation for `price` and `currency`  
- Add “Preview” button to show rendered item  
- Add “Duplicate” button to copy item with new ID  
- Add “Delete” button with confirmation modal  
- Add “Save Draft” option for non-published items  
- Add “Publish” button for draft items  
- Add “Preview” button to show how item will appear on public site  
- Add “Copy to New Category” option for product items  
- Add “Copy to New Language” option for i18n support (if enabled)