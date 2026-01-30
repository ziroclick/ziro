# Post Publish - Use Cases

## Use Case 1: Instant Multi-Channel Publishing
**As a** Content Creator
**I want** to select multiple social platforms and click "Publish Now"
**So that** my content appears immediately on all chosen channels

### Acceptance Criteria
- [ ] User can see list of connected accounts
- [ ] User can toggle selection of accounts
- [ ] "Publish" button triggers API call to selected platforms
- [ ] Success message confirms distribution

## Use Case 2: Schedule Post
**As a** Social Media Manager
**I want** to set a future date and time for the post
**So that** it is published automatically at peak engagement times

### Acceptance Criteria
- [ ] Date/Time picker available
- [ ] Selecting future date changes button from "Publish" to "Schedule"
- [ ] Post status updates to "Scheduled"

## Use Case 3: Validation per Platform
**As a** User
**I want** to be warned if my post exceeds character limits for a specific platform (e.g. Twitter)
**So that** I can edit it before publishing fails

### Acceptance Criteria
- [ ] Character count validation per platform
- [ ] Image aspect ratio warnings if applicable
