# Universal Compose: Publish Use Cases

## Use Case 1: Publish Content to All Connected Social Platforms
**As a** content creator or admin user with publish permissions
**I want** to trigger a single publish action that sends my content to all connected social platforms
**So that** I can efficiently distribute content across my social channels without manual repetition

### Acceptance Criteria
- [ ] Given a filled content form (title, content, media), when I click "Publish All", then content is published to all connected platforms
- [ ] Error: If any platform is not connected, the system displays a warning and skips that platform (without failing the entire publish)
- [ ] Edge: If media files are not uploaded, content is still published (text-only publish)

## Error States
- Network/Validation/Auth handling
  - If social store connection fails, show error toast: "Failed to connect to [platform] - please check connection"
  - If user lacks publish permissions, show: "You don't have permission to publish to this platform"
  - If content is empty, show: "Please fill in at least title or content before publishing"
  - If media files are too large, show: "Media file exceeds size limit of [X] MB"

## Additional Use Cases

## Use Case 2: Preview Content Before Publishing
**As a** content creator
**I want** to see a preview of how my content will appear on each connected platform
**So that** I can make final adjustments before publishing

### Acceptance Criteria
- [ ] Given content is filled, when I hover over platform icons, then I see a live preview of how content will render
- [ ] Edge: If platform doesn't support rich text, show plain text preview
- [ ] Error: If platform is not connected, show "Not connected" with connection button

## Use Case 3: Selective Platform Publishing
**As a** content creator
**I want** to choose which platforms to publish to (instead of all)
**So that** I can test or target specific channels

### Acceptance Criteria
- [ ] Given I have multiple connected platforms, when I click "Publish to [Platform]", then content is published only to that platform
- [ ] Edge: If I select "All" again, it reverts to publishing to all connected platforms
- [ ] Error: If platform is not connected, show "Not connected" and disable publish button for that platform

## Use Case 4: Handle Media Upload Failures
**As a** content creator
**I want** to continue publishing even if some media files fail to upload
**So that** I don't lose my entire publish attempt

### Acceptance Criteria
- [ ] Given I have multiple media files, when one fails to upload, then the system continues with remaining files
- [ ] Error: Show toast notification for failed files: "Failed to upload [filename] - [error message]"
- [ ] Edge: If all media fail, show "No media uploaded" warning but still allow text-only publish

## Use Case 5: Handle Platform-Specific Content Limits
**As a** content creator
**I want** to be notified if my content exceeds platform-specific limits
**So that** I can adjust before publishing

### Acceptance Criteria
- [ ] Given I have content exceeding platform limits, when I click "Publish", then system shows warning: "Content exceeds [platform] limit of [X] characters"
- [ ] Edge: If content is within limits, no warning shown
- [ ] Error: If content is too long, show "Content too long" and disable publish button until adjusted

## Use Case 6: Handle Platform-Specific Formatting
**As a** content creator
**I want** my content to be properly formatted for each platform's requirements
**So that** it appears correctly when published

### Acceptance Criteria
- [ ] Given I have content with hashtags, when I publish to Twitter, then hashtags are properly formatted
- [ ] Edge: If platform doesn't support certain features (like emojis), content is sanitized
- [ ] Error: If platform doesn't support certain content types, show "Content type not supported by [platform]" and disable that platform's publish button

## Use Case 7: Handle Platform-Specific Media Requirements
**As a** content creator
**I want** to be notified if my media doesn't meet platform requirements
**So that** I can adjust before publishing

### Acceptance Criteria
- [ ] Given I have media files, when I publish to a platform, then system checks if files meet requirements (aspect ratio, size, format)
- [ ] Edge: If media meets requirements, no warning shown
- [ ] Error: If media doesn't meet requirements, show "Media [filename] doesn't meet [platform] requirements" and disable that platform's publish button

## Use Case 8: Handle Platform-Specific Character Limits
**As a** content creator
**I want** to be notified if my content exceeds platform-specific character limits
**So that** I can adjust before publishing

### Acceptance Criteria
- [ ] Given I have content exceeding platform limits, when I click "Publish", then system shows warning: "Content exceeds [platform] limit of [X] characters"
- [ ] Edge: If content is within limits, no warning shown
- [ ] Error: If content is too long, show "Content too long" and disable publish button until adjusted

## Use Case 9: Handle Platform-Specific Hashtag Requirements
**As a** content creator
**I want** to be notified if my hashtags don't meet platform requirements
**So that** I can adjust before publishing

### Acceptance Criteria
- [ ] Given I have hashtags, when I publish to a platform, then system checks if hashtags meet requirements (format, count, etc.)
- [ ] Edge: If hashtags meet requirements, no warning shown
- [ ] Error: If hashtags don't meet requirements, show "Hashtags don't meet [platform] requirements" and disable that platform's publish button

## Use Case 10: Handle Platform-Specific Emoji Requirements
**As a** content creator
**I want** to be notified if my emojis don't meet platform requirements
**So that** I can adjust before publishing

### Acceptance Criteria
- [ ] Given I have emojis, when I publish to a platform, then system checks if emojis meet requirements (format, count, etc.)
- [ ] Edge: If emojis meet requirements, no warning shown
- [ ] Error: If emojis don't meet requirements, show "Emojis don't meet [platform] requirements" and disable that platform's publish button