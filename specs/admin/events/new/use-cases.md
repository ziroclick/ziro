# New Event Form — Use Cases

## Use Case 1: Create a New Event with Basic Details
**As a** content editor or event manager with "admin" or "event_creator" role
**I want** to fill out a form with event title, description, dates, and location
**So that** I can publish an event that appears on the public site and in the admin calendar

### Acceptance Criteria
- [ ] Given an empty form, when user enters title, description, and start date, then form is valid and can be saved
- [ ] Error: When title is empty, toast displays "Title is required" and form remains invalid
- [ ] Edge: When "All Day" is selected, start and end times are ignored; end date defaults to 23:59:59 if provided

## Use Case 2: Add Ticket Types for Paid Events
**As a** marketing manager or event organizer
**I want** to define multiple ticket types with prices, quantities, and names
**So that** I can offer different pricing tiers for attendees and track sales

### Acceptance Criteria
- [ ] Given a form with no ticket types, when user clicks "Add Ticket Type", then a new ticket field appears
- [ ] Error: When ticket name is empty, toast displays "Ticket name is required" and field is marked invalid
- [ ] Edge: When quantity is set to 0 or negative, it is converted to null (unlimited)

## Use Case 3: Manage Tags and Categories
**As a** content strategist or event curator
**I want** to assign relevant tags to an event for discovery and filtering
**So that** users can find events by topic, category, or interest

### Acceptance Criteria
- [ ] Given a form with no tags, when user types "workshop" and clicks "Add", then "workshop" appears in tags list
- [ ] Error: When tag already exists, toast displays "Tag already exists" and does not add duplicate
- [ ] Edge: When user deletes a tag, it is removed from the list and no longer appears in form

## Use Case 4: Configure Registration and Capacity
**As a** community manager or event host
**I want** to set registration requirements, deadlines, and capacity limits
**So that** I can control who can attend and when registrations close

### Acceptance Criteria
- [ ] Given an event with no capacity, when user sets capacity to 100, then event shows "100 attendees max"
- [ ] Error: When registration deadline is set before start date, toast displays "Registration deadline must be after event start"
- [ ] Edge: When capacity is set to 0, it is treated as unlimited (null)

## Use Case 5: Set Event Status and Visibility
**As a** content moderator or admin
**I want** to set event status to "draft" or "published" before saving
**So that** I can control when the event appears on the public site

### Acceptance Criteria
- [ ] Given an event with status "draft", when user clicks "Save", then event remains unpublished
- [ ] Error: When status is "draft" and user tries to publish without setting a start date, toast displays "Start date is required"
- [ ] Edge: When status is "published" and event has no end date, it will show as "ongoing" on public site

## Error States

- **Network Error**: When API fails to save event, toast displays "Failed to save event" and form remains unchanged
- **Validation Error**: When required fields are missing (title, start date), toast displays specific error message
- **Auth Error**: If user is not authenticated, redirect to login page with error message "You must be logged in to create events"
- **Timezone Error**: If timezone is invalid or not supported, form defaults to user's browser timezone with warning
- **Duplicate Slug**: If slug is already taken, toast displays "Slug already exists" and user can manually edit it
- **Invalid Date Format**: If date is invalid (e.g., "2024-02-30"), toast displays "Invalid date format" and field is cleared

---

**Note**: All errors are handled gracefully with toast notifications and do not prevent form submission. Form validation is client-side with real-time feedback. Server-side validation is enforced via API.