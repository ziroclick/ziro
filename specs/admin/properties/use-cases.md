# Properties Catalog Use Cases

## Use Case 1: Browse and Filter Properties
**As a** real estate agent or property manager
**I want** to browse, search, and filter properties by type, status, and location
**So that** I can efficiently find and showcase properties for clients or internal review

### Acceptance Criteria
- [ ] Given a user is on the properties catalog page, when they select "For Sale" filter, then only properties with status "for-sale" are displayed
- [ ] Given a user enters "Beach" in the search bar, when they submit, then properties containing "Beach" in title or description are shown
- [ ] Given a user selects "Grid" view mode, when they scroll, then properties are displayed in a 3x3 grid layout
- [ ] Error: When API fails to load properties, a toast error appears and loading indicator stops
- [ ] Edge: When no properties match filters, the page displays "No properties found" message with search suggestion

## Error States
- **Network Error**: When API request fails, show toast with "Failed to load properties" and keep UI in loading state until resolved
- **Validation Error**: If search query is malformed or filter parameters are invalid, show toast with "Invalid filter parameters" and maintain current state
- **Auth Error**: If user is not authenticated, redirect to login page with "You must be logged in to access this content"
- **Server Error (5xx)**: Show generic "Something went wrong" toast and log error for support team

---

## Use Case 2: View Property Details
**As a** potential buyer or renter
**I want** to view detailed information about a specific property
**So that** I can make an informed decision about whether to contact the agent or schedule a viewing

### Acceptance Criteria
- [ ] Given a user clicks on a property card, when they navigate to the property detail page, then they see full property information including price, bedrooms, bathrooms, area, and location
- [ ] Given a property has no featured image, when the user views it, then a placeholder image is displayed
- [ ] Error: If property details are not found, show "Property not found" message with back button to catalog
- [ ] Edge: If property is marked as "draft", show "Coming Soon" banner with disclaimer

---

## Use Case 3: Create New Property
**As a** property manager
**I want** to create a new property listing
**So that** I can add new inventory to the system

### Acceptance Criteria
- [ ] Given a user clicks "Create New Property", when they navigate to the form, then they see fields for title, price, currency, location, type, status, bedrooms, bathrooms, area, and area unit
- [ ] Given a user submits the form with required fields, when they click "Save", then the property is created and user is redirected to the catalog
- [ ] Error: If required fields are missing, show validation errors with red borders and error messages
- [ ] Edge: If price is set to "0" or negative, show warning "Price must be positive" and prevent submission

---

## Use Case 4: Delete Property
**As a** property manager
**I want** to delete a property listing
**So that** I can remove outdated or incorrect listings from the system

### Acceptance Criteria
- [ ] Given a user clicks "Delete" on a property card, when they confirm, then the property is permanently deleted from the system
- [ ] Given a user tries to delete a "published" property, when they confirm, then a confirmation modal appears asking "Are you sure you want to delete this property?"
- [ ] Error: If deletion fails, show toast with "Failed to delete property" and keep property in list
- [ ] Edge: If property is referenced by other systems (like bookings or analytics), show warning "This property is referenced elsewhere" before deletion

---

## Use Case 5: Export Property Data
**As a** data analyst or admin
**I want** to export property data in CSV format
**So that** I can analyze trends or import into external systems

### Acceptance Criteria
- [ ] Given a user clicks "Export", when they select "CSV", then all current properties (filtered by current view) are exported as a downloadable CSV file
- [ ] Given a user has 100+ properties, when they export, then only the first 1000 records are exported (with warning)
- [ ] Error: If export fails, show toast with "Export failed" and log error
- [ ] Edge: If no properties are selected, show message "No properties to export"

---

## Use Case 6: View Property Statistics
**As a** business owner or admin
**I want** to view key statistics about properties
**So that** I can track inventory health and sales performance

### Acceptance Criteria
- [ ] Given a user is on the properties catalog page, when they view the stats section, then they see total properties, for sale, for rent, and sold counts with corresponding icons
- [ ] Given a user filters by "For Sale" only, when they view stats, then "For Sale" count updates to reflect filtered results
- [ ] Error: If stats API fails, show "Stats loading..." with skeleton loader until resolved
- [ ] Edge: If a property status is unknown, it's counted as "Other" in the stats

---

## Use Case 7: View Property in Map View
**As a** real estate agent
**I want** to view properties on a map
**So that** I can show clients locations visually or plan marketing campaigns

### Acceptance Criteria
- [ ] Given a user clicks "Map View" toggle, when they switch, then properties are displayed as pins on a map with address labels
- [ ] Given a user clicks on a map pin, when they click, then the property detail page opens
- [ ] Error: If map API fails, show "Map loading..." with fallback to list view
- [ ] Edge: If a property has no location data, show "Location not available" tooltip on pin

---

## Use Case 8: Bulk Actions on Properties
**As a** property manager
**I want** to perform bulk actions on multiple properties
**So that** I can efficiently manage large inventories

### Acceptance Criteria
- [ ] Given a user selects multiple properties, when they click "Bulk Actions", then a dropdown appears with options: "Delete", "Archive", "Update Status"
- [ ] Given a user selects 5 properties and clicks "Delete", when they confirm, then all 5 properties are deleted
- [ ] Error: If any property is locked or has dependencies, show warning "Cannot delete: [property name] has dependencies"
- [ ] Edge: If no properties are selected, show "Select properties to perform bulk action"

---

## Use Case 9: View Property History
**As a** property manager
**I want** to view the history of a property
**So that** I can track changes over time

### Acceptance Criteria
- [ ] Given a user clicks "View History" on a property, when they open the modal, then they see a timeline of changes including date, user, and change type
- [ ] Given a property has no history, when user opens modal, then show "No history available"
- [ ] Error: If history API fails, show "Failed to load history" with skeleton loader
- [ ] Edge: If a user is not an admin, hide "View History" button

---

## Use Case 10: Filter by Price Range
**As a** potential buyer
**I want** to filter properties by price range
**So that** I can find properties within my budget

### Acceptance Criteria
- [ ] Given a user opens the filter panel, when they set a price range (e.g., $500,000 - $1,000,000), then only properties within that range are shown
- [ ] Given a user sets "Price: All" in filter, when they apply, then all properties are shown
- [ ] Error: If price range is invalid (e.g., max < min), show toast "Invalid price range"
- [ ] Edge: If a property has no price, it's shown as "Price on request" in list view

---

## Use Case 11: View Property Tags and Categories
**As a** property manager
**I want** to view and manage property tags and categories
**So that** I can better organize and classify properties

### Acceptance Criteria
- [ ] Given a user clicks "Tags" on a property, when they open the modal, then they see all assigned tags and can add/remove them
- [ ] Given a user adds a new tag, when they save, then the tag is saved to the property and appears in search results
- [ ] Error: If tag is invalid or already exists, show "Tag already exists" or "Invalid tag format"
- [ ] Edge: If a property has 100+ tags, show "Show more" button to expand list

---

## Use Case 12: View Property Reviews and Ratings
**As a** potential buyer
**I want** to view reviews and ratings for a property
**So that** I can make an informed decision based on others' experiences

### Acceptance Criteria
- [ ] Given a user clicks "Reviews" on a property, when they open the modal, then they see all reviews with star ratings, dates, and user names
- [ ] Given a property has no reviews, when user opens modal, then show "No reviews yet"
- [ ] Error: If reviews API fails, show "Failed to load reviews" with skeleton loader
- [ ] Edge: If a user is not logged in, hide "Write Review" button

---

## Use Case 13: Export Property Data with Filters
**As a** data analyst
**I want** to export property data with applied filters
**So that** I can analyze specific segments of inventory

### Acceptance Criteria
- [ ] Given a user applies filters (e.g., "For Sale", "3+ Bedrooms"), when they click "Export", then only filtered properties are exported
- [ ] Given a user selects "Export All" (without filters), when they click "