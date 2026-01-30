# Post Editor Use Cases

## Use Case 1: Edit Existing Post
**As a** content editor
**I want** to edit an existing post's title, content, featured image, and metadata
**So that** I can update published or draft content before scheduling or publishing

### Acceptance Criteria
- [ ] Given a post ID, when the editor navigates to `/posts/[id]`, then the post data is loaded and displayed
- [ ] Error: If post not found, show error toast and redirect to `/posts`
- [ ] Edge: If post has no content, default to empty string and show "No content" placeholder

## Use Case 2: Preview Post Across Platforms
**As a** content creator
**I want** to preview how my post will appear on different social platforms
**So that** I can adapt content for platform-specific audiences

### Acceptance Criteria
- [ ] Given a post, when I select a platform, then the platform-specific preview is generated
- [ ] Error: If platform is not connected, show "Connect account first" message
- [ ] Edge: If content is too short for a platform, show "Content too short" warning

## Use Case 3: Schedule Post for Future Publishing
**As a** content manager
**I want** to schedule a post for future publication
**So that** I can plan content in advance without immediate publishing

### Acceptance Criteria
- [ ] Given a post, when I set a date and time, then the post is marked as "scheduled"
- [ ] Error: If date is in the past, show "Date must be in the future" error
- [ ] Edge: If date is set but no time, default to "12:00 AM" for the selected date

## Use Case 4: Publish Post to Selected Platforms
**As a** content publisher
**I want** to publish a post to one or more connected social platforms
**So that** I can distribute content across my audience channels simultaneously

### Acceptance Criteria
- [ ] Given a post, when I click "Publish", then the post is published to selected platforms
- [ ] Error: If no platforms are selected, show "Select at least one platform" error
- [ ] Edge: If any platform fails to publish, show "Partial success" message with failed platforms

## Use Case 5: Adapt Content for Platform-Specific Optimization
**As a** content strategist
**I want** to adapt my post content for platform-specific formats
**So that** I can maximize engagement on each platform

### Acceptance Criteria
- [ ] Given a post, when I trigger AI adaptation, then platform-specific versions are generated
- [ ] Error: If AI adaptation fails, show "AI adaptation failed" message
- [ ] Edge: If content is too short, show "Content too short for adaptation" warning

## Use Case 6: Manage SEO Metadata
**As a** content marketer
**I want** to manage SEO metadata for my post
**So that** I can optimize for search engines and improve organic visibility

### Acceptance Criteria
- [ ] Given a post, when I edit SEO fields, then changes are saved to the post
- [ ] Error: If SEO title is too long, show "Title exceeds 60 characters" warning
- [ ] Edge: If SEO slug is invalid, show "Invalid slug format" error

## Error States

- **Network Error**: If API fails to load post or platforms, show "Failed to load data" toast and retry button
- **Validation Error**: If form fields are invalid (e.g., empty title, invalid date), show specific error messages
- **Auth Error**: If user is not authenticated, redirect to login page with "You must be logged in" message
- **Platform Error**: If platform connection fails, show "Platform connection failed" with retry option
- **AI Error**: If AI adaptation fails, show "AI adaptation failed" with "Try again" button
- **Publish Error**: If any platform fails to publish, show "Partial success" with list of failed platforms

**Note**: All errors should be handled gracefully with appropriate toast notifications and rollback if needed.