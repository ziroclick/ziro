# New Property Form Use Cases

## Use Case 1: Create a New Property
**As a** content editor or property manager
**I want** to create a new property listing with all required fields
**So that** I can showcase available properties on the website with full details

### Acceptance Criteria
- [ ] Given a blank form, when I fill in title, price, location, and property type, then the form is ready to submit
- [ ] Given I submit the form without a title, when I click Save, then an error toast appears saying "Title is required"
- [ ] Given I submit the form with valid data, when I click Save, then the property is created and I'm redirected to the properties list
- [ ] Given I submit the form with invalid data (e.g., negative price), when I click Save, then an error toast appears with validation message
- [ ] Edge: When I change the title, the slug auto-generates using title lowercase, hyphens, and removes accents

## Error States
- Network error: When saving fails due to network issues, show "Failed to save property" toast
- Validation error: When required fields are missing or invalid, show appropriate error message
- Auth error: If user is not authenticated, redirect to login or show unauthorized access message
- Server error: If server returns 5xx, show generic "Something went wrong" toast

## Additional Use Cases

## Use Case 2: Upload Featured Image
**As a** property manager
**I want** to upload a featured image for the property
**So that** the property appears visually appealing in listings

### Acceptance Criteria
- [ ] Given I click the image upload button, when I select an image, then it's displayed as the featured image
- [ ] Given I don't select an image, when I submit, then the property is saved without a featured image
- [ ] Edge: If image is too large, show warning message before upload

## Use Case 3: Add Property Features
**As a** property manager
**I want** to add multiple features to the property (e.g., "pool", "garage", "wifi")
**So that** I can accurately describe the property's amenities

### Acceptance Criteria
- [ ] Given I click "Add Feature", when I add a new feature field, then it appears in the form
- [ ] Given I enter a feature, when I click "Save", then it's saved to the property
- [ ] Given I click "X" on a feature field, when I click it, then that feature is removed
- [ ] Edge: If I leave a feature field empty, it's not saved to the property

## Use Case 4: Set Property Status and Type
**As a** property manager
**I want** to set the property's status (for-sale, for-rent, etc.) and type (residential, commercial, etc.)
**So that** I can accurately categorize the property

### Acceptance Criteria
- [ ] Given I select "For Sale" from the dropdown, when I submit, then the property status is set to "for-sale"
- [ ] Given I select "Commercial" from the property type dropdown, when I submit, then the property type is set to "commercial"
- [ ] Edge: If I don't select a property type, it defaults to "residential"

## Use Case 5: Configure Property Details
**As a** property manager
**I want** to configure detailed property information including bedrooms, bathrooms, area, and year built
**So that** I can provide accurate specifications for potential buyers or renters

### Acceptance Criteria
- [ ] Given I enter "3" in the bedrooms field, when I submit, then the property has 3 bedrooms
- [ ] Given I enter "2.5" in the bathrooms field, when I submit, then the property has 2.5 bathrooms
- [ ] Given I enter "120" in the area field, when I submit, then the property has 120 m² area
- [ ] Edge: If I enter a non-numeric value, it should be converted to null or show validation error

## Use Case 6: Add Virtual Tour
**As a** property manager
**I want** to add a virtual tour URL to the property
**So that** potential buyers or renters can view the property virtually

### Acceptance Criteria
- [ ] Given I enter "https://example.com/virtual-tour", when I submit, then the virtual tour URL is saved
- [ ] Given I leave the virtual tour field empty, when I submit, then the property has no virtual tour URL
- [ ] Edge: If I enter an invalid URL (not starting with http:// or https://), show validation error

## Use Case 7: Auto-Generate Slug
**As a** property manager
**I want** the system to auto-generate a slug from the title
**So that** I don't have to manually create SEO-friendly URLs

### Acceptance Criteria
- [ ] Given I enter "Luxury Apartment in Center City", when I submit, then the slug is "luxury-apartment-in-center-city"
- [ ] Given I enter "New House with Pool", when I submit, then the slug is "new-house-with-pool"
- [ ] Edge: If I disable auto-slug generation, I can manually enter a slug

## Use Case 8: Handle Form Submission Errors
**As a** property manager
**I want** the system to handle form submission errors gracefully
**So that** I can correct issues and resubmit without losing data

### Acceptance Criteria
- [ ] Given I submit a form with missing required fields, when I submit, then the form shows validation errors
- [ ] Given I submit a form with invalid data, when I submit, then the form shows appropriate error messages
- [ ] Given I submit a form with network error, when I submit, then the system shows "Failed to save property" toast
- [ ] Edge: If I refresh the page, the form state is preserved (if implemented)

## Use Case 9: Navigate Back to Properties List
**As a** property manager
**I want** to navigate back to the properties list after creating a new property
**So that** I can view all properties or continue creating more

### Acceptance Criteria
- [ ] Given I successfully create a new property, when I click "Save", then I'm redirected to the properties list
- [ ] Given I cancel the form, when I click "Back", then I'm redirected to the properties list
- [ ] Edge: If I have unsaved changes, show confirmation dialog before navigating away

## Use Case 10: Handle Loading States
**As a** property manager
**I want** the system to show loading states during form submission
**So that** I know the system is processing my request

### Acceptance Criteria
- [ ] Given I click "Save", when the form is submitted, then the "Save" button shows a loading spinner
- [ ] Given I submit the form, when the request is in progress, then the form is disabled
- [ ] Given I submit the form, when the request completes, then the loading spinner disappears
- [ ] Edge: If the request fails, show error message and keep the loading spinner until the error is displayed