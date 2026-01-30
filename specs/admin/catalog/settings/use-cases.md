# Catalog Settings — Use Cases

## Use Case 1: Configure Global Catalog Settings
**As a** Catalog Administrator or Site Owner  
**I want** to set the default currency and measurement units for the entire catalog  
**So that** product listings, pricing, and dimensions are consistently displayed across the site for all users, improving UX and reducing confusion

### Acceptance Criteria
- [ ] Given a user with “catalog_admin” or “site_owner” role, when they navigate to Catalog Settings, they can select and save a currency (USD, EUR, GBP, etc.) and measurement system (metric/imperial)  
- [ ] Error: If the user attempts to save without selecting a currency or units, the form displays a validation error and does not submit  
- [ ] Edge: If the user selects a currency or unit that is not supported by the backend, the system gracefully defaults to “USD” and “metric” and logs the event for admin review

## Error States
- **Network Error**: If saving fails due to connectivity or API timeout, display a toast: “Failed to save settings. Please try again.”  
- **Validation Error**: If required fields are missing, show inline error: “Currency and Measurement Units are required.”  
- **Auth Error**: If user lacks catalog_admin permissions, redirect to 403 or show: “You do not have permission to modify catalog settings.”  
- **Server Error**: If backend returns 5xx, show: “An error occurred. Please contact support.” with a retry button

---

**Note to Devs**:  
- This form is tied to the `catalog.settings` module.  
- Backend expects:  
  ```json
  {
    "currency": "string",
    "units": "metric" | "imperial"
  }
  ```  
- Save action triggers `catalog.settings.update()`  
- UI should persist selections on refresh (localStorage or session storage if needed)  
- Add loading state during save (spinner on button)  
- Add success toast: “Settings saved successfully!”