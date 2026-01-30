# Post History | ZIRO Admin

## Use Case 1: View and Filter Social Post History
**As a** content manager or social media administrator
**I want** to view, filter, and manage the history of all published, scheduled, or failed social posts
**So that** I can audit performance, re-schedule, or delete outdated content

### Acceptance Criteria
- [ ] Given I am on the Social History page, when I load the page, then I see a list of all social posts with their platform, status, and publish date
- [ ] Given I apply a platform filter (e.g., "Twitter"), when I submit the filter, then I see only posts from that platform
- [ ] Given I apply a status filter (e.g., "failed"), when I submit the filter, then I see only posts with that status
- [ ] Error: When the API returns an error, the UI displays a "Something went wrong" message and keeps the current state
- [ ] Edge: When no posts match the filters, the UI displays "No posts found" with a suggestion to clear filters

## Error States
- Network Error: Display "Failed to load post history. Please check your connection and try again."
- Validation Error: If filter values are invalid, display "Invalid filter values. Please try again."
- Auth Error: If user is unauthorized, redirect to login or show "Access Denied" message
- Server Error: If API returns 5xx, show "Server error. Please try again later."

---

## Use Case 2: Manage Individual Posts
**As a** social media administrator
**I want** to edit, re-schedule, or delete a specific post from history
**So that** I can correct mistakes, re-publish, or clean up the history

### Acceptance Criteria
- [ ] Given I click on a post, when I open the "Manage Post" modal, then I see the post details including platform, original content, and publish status
- [ ] Given I click "Delete" in the modal, when I confirm, then the post is removed from history and the list updates
- [ ] Given I click "Save" in the modal, when I submit, then the post status is updated (if applicable) and the list refreshes
- [ ] Error: If saving fails, display "Failed to update post. Please try again."
- [ ] Edge: If a post has already been published, the "Re-Schedule" option is disabled

## Error States
- Network Error: "Failed to save changes. Please check your connection."
- Validation Error: "Post content is required" if original_content is empty
- Auth Error: "You are not authorized to manage this post"
- Server Error: "Server error. Please try again later."

---

## Use Case 3: Filter by Platform and Status
**As a** content strategist
**I want** to filter social post history by platform (Twitter, Instagram, etc.) and status (published, failed, scheduled)
**So that** I can quickly analyze performance across platforms or identify failed campaigns

### Acceptance Criteria
- [ ] Given I am on the Social History page, when I select "Twitter" from the platform dropdown, then only Twitter posts are displayed
- [ ] Given I am on the Social History page, when I select "failed" from the status dropdown, then only failed posts are displayed
- [ ] Given I have applied multiple filters, when I clear them, then all posts are displayed again
- [ ] Error: If a filter value is invalid, display "Invalid filter value" and keep the current filter
- [ ] Edge: If a platform has no posts, display "No posts for this platform" with a "Clear filter" button

## Error States
- Invalid Filter: "Filter value is invalid. Please select a valid option."
- Empty Filter: "No filter applied. Showing all posts."
- Network Error: "Failed to load filtered posts. Please try again."

---

## Use Case 4: Delete a Post from History
**As a** social media administrator
**I want** to permanently delete a post from the history
**So that** I can clean up the database and remove sensitive or outdated content

### Acceptance Criteria
- [ ] Given I select a post, when I click "Delete", then a confirmation modal appears
- [ ] Given I confirm deletion, when I click "Yes", then the post is removed from the list and the API is called
- [ ] Given I cancel deletion, when I click "No", then the modal closes and the post remains
- [ ] Error: If deletion fails, display "Failed to delete post. Please try again."
- [ ] Edge: If the post is currently scheduled, display a warning: "This post is scheduled. Deleting it may affect future scheduling."

## Error States
- Network Error: "Failed to delete post. Please check your connection."
- Server Error: "Server error. Please try again later."
- Auth Error: "You are not authorized to delete this post."

---

## Use Case 5: View Post Details
**As a** content manager
**I want** to view detailed information about a specific post including platform, original content, and publish status
**So that** I can audit or reference the post for future campaigns

### Acceptance Criteria
- [ ] Given I click on a post, when I open the modal, then I see the post's original content, platform, and status
- [ ] Given I scroll through the post details, when I reach the end, then I see a "Close" button
- [ ] Given I have multiple posts, when I open a new one, then the previous one is closed
- [ ] Error: If the post details are not available, display "Post details not available"
- [ ] Edge: If the post has no media, display "No media attached"

## Error States
- Network Error: "Failed to load post details. Please try again."
- Server Error: "Server error. Please try again later."
- Invalid Post: "Post not found. Please check the ID and try again."

---

## Use Case 6: Re-Schedule a Post
**As a** social media administrator
**I want** to re-schedule a previously published or failed post
**So that** I can optimize timing or re-run a campaign

### Acceptance Criteria
- [ ] Given I open the "Manage Post" modal, when I click "Re-Schedule", then I see a date picker to select a new publish date
- [ ] Given I select a new date, when I click "Save", then the post status is updated to "scheduled" and the API is called
- [ ] Given I cancel re-scheduling, when I click "Cancel", then the modal closes without changes
- [ ] Error: If re-scheduling fails, display "Failed to re-schedule post. Please try again."
- [ ] Edge: If the post is already scheduled, display "This post is already scheduled"

## Error States
- Network Error: "Failed to re-schedule post. Please check your connection."
- Validation Error: "Please select a valid date"
- Server Error: "Server error. Please try again later."
- Auth Error: "You are not authorized to re-schedule this post."

---

## Use Case 7: Export Post History
**As a** content strategist
**I want** to export the post history as a CSV or Excel file
**So that** I can analyze trends or share data with stakeholders

### Acceptance Criteria
- [ ] Given I am on the Social History page, when I click "Export", then I see a download button
- [ ] Given I click "Export", when I select a format (CSV/Excel), then the data is downloaded as a file
- [ ] Given I have applied filters, when I export, then only the filtered data is included
- [ ] Error: If export fails, display "Failed to export data. Please try again."
- [ ] Edge: If no posts are available, display "No data to export"

## Error States
- Network Error: "Failed to export data. Please check your connection."
- Server Error: "Server error. Please try again later."
- Invalid Format: "Invalid export format. Please select CSV or Excel."

---

## Use Case 8: View Post Performance Metrics
**As a** marketing manager
**I want** to view performance metrics for each post (engagement, impressions, clicks)
**So that** I can measure campaign success and optimize future content

### Acceptance Criteria
- [ ] Given I am on the Social History page, when I hover over a post, then I see a tooltip with basic metrics
- [ ] Given I click on a post, when I open the modal, then I see detailed metrics including engagement rate, impressions, and clicks
- [ ] Given I have multiple posts, when I open the modal for one, then the others remain visible
- [ ] Error: If metrics are not available, display "Metrics not available"
- [ ] Edge: If a post has no metrics, display "No metrics available"

## Error States
- Network Error: "Failed to load metrics. Please try again."
- Server Error: "Server error. Please try again later."
- Invalid Metrics: "Metrics data is incomplete or unavailable."

---

## Use Case 9: Search by Post ID or Content
**As a** content manager
**I want** to search for a specific post by ID or content
**So that** I can quickly locate a post without scrolling through the entire history

### Acceptance Criteria
- [ ] Given I am on the Social History page, when I type in the search bar, then the list filters to posts matching the search term
- [ ] Given I search by post ID, when I enter a valid ID, then I see the post with that ID
- [ ] Given I search by content, when I enter a keyword, then I see posts containing that keyword
- [ ] Error: If search term is invalid, display "Search term is too short or invalid"
- [ ] Edge: If no posts match, display "No posts found matching your search"

## Error States
- Network Error: "Failed to search posts. Please try again."
- Server Error: "Server error. Please try again later."
- Invalid Search: "Search term must be at least 3 characters."

---

## Use Case 10: View Post Timeline
**As a** social