# Settings | ZIRO Admin

## Use Case 1: Update Site Configuration
**As a** Site Administrator
**I want** to update core site settings including name, tagline, URL, admin email, timezone, date/time formats, and language
**So that** the site reflects my brand identity and user experience preferences globally

### Acceptance Criteria
- [ ] Given a valid site configuration, when I click "Save Changes", then settings are persisted to the backend and a success toast appears
- [ ] Given invalid input (e.g., empty site name), when I click "Save Changes", then an error toast appears and form fields remain highlighted
- [ ] Given a timezone change, when I save, then the system updates the site's timezone setting and applies it to all date/time displays

## Error States
- Network error: Display "Failed to save settings" toast with retry button
- Validation error: Highlight invalid fields with red border and show inline error message
- Auth error: Redirect to login if session expired or user not authorized
- Field validation: Site name must be at least 2 characters, admin email must be valid email format

---

## Use Case 2: Upload Site Logo & Favicon
**As a** Site Administrator
**I want** to upload a custom logo and favicon for my site
**So that** the site has a professional and branded appearance across all devices

### Acceptance Criteria
- [ ] Given a valid image file, when I click "Upload", then the file is processed and stored with appropriate metadata
- [ ] Given an invalid file type (not PNG, JPG, or SVG), when I click "Upload", then an error toast appears
- [ ] Given a successful upload, when I click "Save Changes", then the new logo/favicons are applied to the site

## Error States
- File size too large: Display "File size exceeds 5MB limit" toast
- Invalid format: Display "Only PNG, JPG, and SVG files are supported" toast
- Upload failure: Display "Failed to upload file" toast with retry option
- CORS/Server error: Display "Server error occurred" toast with technical details for support

---

## Use Case 3: Configure Date & Time Display
**As a** Site Administrator
**I want** to customize how dates and times are displayed across the site
**So that** users in different regions can understand content in their preferred format

### Acceptance Criteria
- [ ] Given a selected date format, when I save, then all date displays on the site update to match the selected format
- [ ] Given a selected time format, when I save, then all time displays on the site update to match the selected format
- [ ] Given a timezone change, when I save, then the site's timezone setting is updated and all date/time displays reflect that timezone

## Error States
- Invalid date format: Display "Invalid date format selected" toast
- Invalid time format: Display "Invalid time format selected" toast
- Timezone not supported: Display "This timezone is not supported" toast with list of available options

---

## Use Case 4: Manage Site Language
**As a** Site Administrator
**I want** to set the default language for the site
**So that** content is displayed in the preferred language for all users

### Acceptance Criteria
- [ ] Given a language selection, when I save, then the site's default language is updated
- [ ] Given a language not supported by the site, when I select it, then a warning appears: "This language may not be fully supported"
- [ ] Given a successful language change, when I reload the site, then all text content is displayed in the selected language

## Error States
- Language not supported: Display "Language not supported" toast with list of available languages
- Invalid language code: Display "Invalid language code" toast
- Server error: Display "Failed to update language" toast with retry option

---

## Use Case 5: View Current Site Settings
**As a** Site Administrator
**I want** to view the current site settings without making changes
**So that** I can verify configurations or reference them for troubleshooting

### Acceptance Criteria
- [ ] Given I navigate to the Settings page, when I load, then the current settings are displayed with their current values
- [ ] Given I refresh the page, when I reload, then the settings are re-fetched from the server
- [ ] Given I have multiple sites, when I navigate to Settings, then I can see which site's settings I'm viewing

## Error States
- Settings not found: Display "Settings not found" toast with "Try again" button
- Server error: Display "Failed to load settings" toast with retry option
- Auth error: Redirect to login if session expired or user not authorized