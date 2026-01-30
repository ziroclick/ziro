# Properties Settings — Use Cases

## Use Case 1: Configure Area Unit for Real Estate Listings
**As a** real estate admin or site owner  
**I want** to select and persist the default area unit (m² or ft²) for property listings  
**So that** all property area fields display consistently across the platform, matching regional or business preferences

### Acceptance Criteria
- [ ] Given a user with “admin” or “owner” role, when they select “sqm” or “sqft” from the dropdown, then the selected value is stored in the backend configuration (via API call to `/settings/area-unit`)
- [ ] Error: If the user selects an invalid option (e.g., empty or non-existent), the form should show a validation error and prevent submission
- [ ] Edge: If the user refreshes the page, the selected area unit should persist from the stored configuration (localStorage or API state)

## Error States
- **Network Error**: If the API call to save the area unit fails, show a toast notification: “Failed to save area unit. Please try again.”
- **Validation Error**: If the dropdown is empty or invalid, show inline error: “Please select a valid area unit.”
- **Auth Error**: If user is not authenticated, redirect to login or show “You must be logged in to configure settings.”
- **403 Forbidden**: If user lacks permissions, show: “You do not have permission to modify site settings.”

---

✅ *This use case is aligned with Backend Content (12/13) and Admin UI (34/35).*

📌 *Next: Add unit conversion logic for display in property cards, and ensure API syncs with global settings.*