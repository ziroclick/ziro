# Posts Management Use Cases

## Use Case 1: View All Posts
**As a** content editor or admin user
**I want** to view all published posts in a grid layout
**So that** I can quickly scan and manage my blog content

### Acceptance Criteria
- [ ] Given I am authenticated, when I navigate to `/posts`, then I see a grid of all posts
- [ ] Error: If postsStore fails to load, show a skeleton loader with 6 placeholder cards
- [ ] Edge: If no posts exist, show a "Create your first post" CTA button

## Use Case 2: Search for Specific Posts
**As a** content editor
**I want** to search for posts by title or content
**So that** I can quickly find specific articles

### Acceptance Criteria
- [ ] Given I type "climate" in the search field, when I press Enter or click Search, then only posts containing "climate" are displayed
- [ ] Error: If search query is empty, show all posts
- [ ] Edge: If search returns no results, show "No posts found" message with "Create your first post" CTA

## Use Case 3: Filter Posts by Status
**As a** content manager
**I want** to filter posts by their status (draft, published, scheduled, etc.)
**So that** I can focus on specific content states

### Acceptance Criteria
- [ ] Given I select "draft" from the filter dropdown, when I apply the filter, then only draft posts are displayed
- [ ] Error: If filter selection fails, show default "all" state
- [ ] Edge: If no posts match the filter, show "No posts found" message

## Use Case 4: Delete a Post
**As a** content administrator
**I want** to permanently delete a post
**So that** I can remove outdated or incorrect content

### Acceptance Criteria
- [ ] Given I click the delete button on a post, when I confirm the deletion, then the post is removed from the list
- [ ] Error: If deletion fails, show error toast with "Failed to delete post"
- [ ] Edge: If post is in use by other features (e.g., scheduled events), show warning "This post is referenced elsewhere"

## Use Case 5: Edit a Post
**As a** content editor
**I want** to edit an existing post
**So that** I can update its content, metadata, or status

### Acceptance Criteria
- [ ] Given I click the edit button on a post, when I click, then I'm redirected to `/posts/{id}` for editing
- [ ] Error: If post ID is invalid or not found, show 404 error page
- [ ] Edge: If post is locked (e.g., in use by another user), show "Post is currently being edited by another user"

## Use Case 6: View Post Details
**As a** content manager
**I want** to view a post's full details
**So that** I can review its content, metadata, and status

### Acceptance Criteria
- [ ] Given I click on a post title, when I click, then I'm redirected to the post's detail page
- [ ] Error: If post doesn't exist, show 404 error page
- [ ] Edge: If post is scheduled for future, show "Scheduled for: [date]" message

## Error States

- **Network Error**: If postsStore fails to fetch data, show skeleton loader with error toast "Failed to load posts. Please try again."
- **Validation Error**: If search query is invalid or filter selection fails, show toast "Invalid search/filter criteria"
- **Authentication Error**: If user is not authenticated, redirect to login page with message "You must be logged in to access this content"
- **404 Error**: If post ID is invalid or post doesn't exist, show 404 page with "Post not found" message
- **Permission Error**: If user doesn't have permission to delete/edit a post, show toast "You don't have permission to perform this action"