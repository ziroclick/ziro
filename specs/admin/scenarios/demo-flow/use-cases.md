# E2E Demo Flow Use Cases

## Use Case 1: Admin Creates Demo User
**As a** ZIRO Admin
**I want** to create a new user account
**So that** they can manage content

### Acceptance Criteria
- [ ] Given Admin is on Users page, when filling "Add User" form with email `demo.user@ziro.click` and role `Editor`, then user is created
- [ ] Store the auto-generated password/PIN for later verification

## Use Case 2: Admin Creates Blog Post
**As a** ZIRO Admin
**I want** to publish a new article
**So that** it appears on the public website

### Acceptance Criteria
- [ ] Given Admin is on Posts page, when creating post with title "Sentinel Demo Post" and status "Published", then post is saved
- [ ] Post URL/Slug should be noted

## Use Case 3: Public User Views Post
**As a** Guest (Unauthenticated)
**I want** to read the blog post
**So that** I validte the content is public

### Acceptance Criteria
- [ ] Given guest visits `/blog`, when searching for "Sentinel Demo Post", then the card appears
- [ ] Clicking the card opens the full article
- [ ] Content matches what was entered in Admin
