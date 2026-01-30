# Bio Links | ZIRO Admin

## Use Case 1: Admin manages bio links
**As a** Site Administrator
**I want** to create, edit, delete, and toggle the visibility of bio links
**So that** I can customize the link-in-bio page for my site's audience

### Acceptance Criteria
- [ ] Given a user is authenticated, when they navigate to Bio Links, then they see a list of all bio links with their metadata
- [ ] Given a user clicks "Add Link", when they fill out the form, then the link is created and added to the list
- [ ] Given a user clicks "Edit" on a link, when they make changes, then those changes are saved to the backend
- [ ] Given a user clicks "Delete" on a link, when they confirm, then the link is removed from the list
- [ ] Given a user clicks "Toggle" on a link, when they click it, then the link's enabled state is flipped and saved
- [ ] Error: When API fails to create/update/delete, show toast/error message and keep UI state
- [ ] Edge: When user tries to add a link with empty title or URL, show validation error

## Error States
- Network errors during fetch/create/update/delete: Show toast with error message
- Validation errors (empty title/URL): Show inline validation message
- Auth errors: Redirect to login or show "Unauthorized" message
- 404/403 responses: Show appropriate error message with "Try again" button

## Use Case 2: View Analytics for Bio Links
**As a** Site Administrator
**I want** to view analytics for bio links including click counts, country distribution, and device usage
**So that** I can understand which links are performing best and optimize content strategy

### Acceptance Criteria
- [ ] Given a user is on the Analytics tab, when they load the page, then they see aggregated analytics data
- [ ] Given a user clicks on a link in the analytics table, when they click it, then they see detailed analytics for that link
- [ ] Error: If analytics API fails, show "Failed to load analytics" message
- [ ] Edge: If no data exists for a metric, show "No data available" message

## Use Case 3: Auto-generate Bio Links
**As a** Site Administrator
**I want** to auto-generate a set of bio links based on site content
**So that** I can quickly populate the bio section with relevant links without manual entry

### Acceptance Criteria
- [ ] Given a user clicks "Auto-Generate Links", when they confirm, then 3 (configurable) links are created
- [ ] Given a user has existing links, when auto-generating, then new links are added without removing existing ones
- [ ] Error: If auto-generation fails, show error message and keep existing state
- [ ] Edge: If user has less than 3 links, auto-generation should not replace existing links

## Use Case 4: Preview Bio Links Page
**As a** Site Administrator
**I want** to preview how the bio links page will appear to visitors
**So that** I can verify the layout, design, and functionality before publishing

### Acceptance Criteria
- [ ] Given a user clicks "Preview", when they click it, then a new tab opens showing the bio links page
- [ ] Given a user is on the preview page, when they refresh, then the latest data is displayed
- [ ] Error: If preview fails to load, show "Preview failed" message
- [ ] Edge: If user is not on a site with bio links, show "No links to preview" message

## Use Case 5: Customize Link Appearance
**As a** Site Administrator
**I want** to customize the appearance of bio links including icons and sort order
**So that** I can create a visually appealing and user-friendly bio section

### Acceptance Criteria
- [ ] Given a user is editing a link, when they change the icon, then the icon is saved to the backend
- [ ] Given a user changes the sort order, when they save, then the links are reordered in the list
- [ ] Error: If icon is invalid or sort order is invalid, show validation error
- [ ] Edge: If user tries to set sort order to 0, show warning that it will be set to 1

## Use Case 6: Toggle Link Visibility
**As a** Site Administrator
**I want** to toggle the visibility of bio links
**So that** I can control which links are shown to visitors without deleting them

### Acceptance Criteria
- [ ] Given a user clicks "Toggle" on a link, when they click it, then the link's enabled state is flipped
- [ ] Given a user toggles a link, when they save, then the change is reflected in the list
- [ ] Error: If toggle fails, show error message and keep current state
- [ ] Edge: If user toggles a link that is already enabled, it should be disabled (and vice versa)

## Use Case 7: View Link Performance
**As a** Site Administrator
**I want** to view performance metrics for each bio link
**So that** I can identify which links are driving the most traffic and optimize accordingly

### Acceptance Criteria
- [ ] Given a user is viewing the links list, when they hover over a link, then they see its click count
- [ ] Given a user clicks on a link, when they view its details, then they see its performance metrics
- [ ] Error: If metrics are not available, show "No data" message
- [ ] Edge: If a link has 0 clicks, show "0 clicks" instead of "0"