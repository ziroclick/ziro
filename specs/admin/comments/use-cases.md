# Comments Management | ZIRO Admin

## Use Case 1: Moderate and Filter Comments by Status
**As a** Content Moderator
**I want** to filter comments by status (All, Pending, Approved, Spam)
**So that** I can efficiently review and manage user feedback

### Acceptance Criteria
- [x] Given a comment list, when I click on "Pending", then only pending comments are displayed
- [x] Given a comment list, when I click on "Approved", then only approved comments are displayed
- [x] Given a comment list, when I click on "Spam", then only spam comments are displayed
- [x] Error: If filter is invalid, show all comments with warning toast
- [x] Edge: When "All" is selected, show all comments regardless of status

## Error States
- Network error during filter load: Show skeleton loader + toast "Failed to load comments"
- Invalid status filter: Show toast "Invalid filter" and default to "All"
- Auth error: Redirect to login or show "Access Denied" message

---

## Use Case 2: Search and Filter Comments
**As a** Content Moderator
**I want** to search comments by keyword or user name
**So that** I can quickly locate specific comments for review

### Acceptance Criteria
- [x] Given a search query, when I type "John", then only comments containing "John" are displayed
- [x] Given a search query, when I type "product", then only comments containing "product" are displayed
- [x] Error: If search query is empty, show all comments
- [x] Edge: Search is case-insensitive and supports partial matching

## Error States
- Search timeout: Show "Search timeout" toast and reset to all comments
- Invalid search syntax: Show "Search query too short" toast

---

## Use Case 3: Approve Comments
**As a** Content Moderator
**I want** to approve comments to make them visible to public
**So that** I can curate quality content and maintain site standards

### Acceptance Criteria
- [x] Given a pending comment, when I click "Approve", then it becomes approved and is visible to public
- [x] Error: If approval fails, show "Failed to approve comment" toast
- [x] Edge: Approved comments are marked with green check icon and "Approved" badge

## Error States
- Network error: Show "Failed to approve comment" toast
- Server validation error: Show "Comment must be approved by admin" toast
- Auth error: Show "Access denied" toast

---

## Use Case 4: Mark Comments as Spam
**As a** Content Moderator
**I want** to mark comments as spam to hide them from public view
**So that** I can remove inappropriate or malicious content

### Acceptance Criteria
- [x] Given a comment, when I click "Mark as Spam", then it is hidden from public view
- [x] Error: If marking as spam fails, show "Failed to mark as spam" toast
- [x] Edge: Spam comments are marked with red "Spam" badge and hidden from public view

## Error States
- Network error: Show "Failed to mark as spam" toast
- Server validation error: Show "Comment must be marked as spam by admin" toast
- Auth error: Show "Access denied" toast

---

## Use Case 5: Delete Comments
**As a** Content Moderator
**I want** to delete comments permanently
**So that** I can remove inappropriate or malicious content

### Acceptance Criteria
- [x] Given a comment, when I click "Delete", then it is permanently removed
- [x] Error: If deletion fails, show "Failed to delete comment" toast
- [x] Edge: Deleted comments are removed from list and cannot be recovered

## Error States
- Network error: Show "Failed to delete comment" toast
- Server validation error: Show "Comment must be deleted by admin" toast
- Auth error: Show "Access denied" toast

---

## Use Case 6: Bulk Actions on Comments
**As a** Content Moderator
**I want** to approve or delete multiple comments at once
**So that** I can manage large volumes of comments efficiently

### Acceptance Criteria
- [x] Given multiple selected comments, when I click "Approve All", then all selected comments are approved
- [x] Given multiple selected comments, when I click "Delete All", then all selected comments are deleted
- [x] Error: If bulk action fails, show "Failed to process bulk action" toast
- [x] Edge: Bulk actions are only available when at least one comment is selected

## Error States
- Network error: Show "Failed to process bulk action" toast
- Server validation error: Show "Bulk action failed" toast
- Auth error: Show "Access denied" toast

---

## Use Case 7: View Comment Thread
**As a** Content Moderator
**I want** to view the full thread of a comment
**So that** I can understand context and make better moderation decisions

### Acceptance Criteria
- [x] Given a comment, when I click "View Thread", then I see the full conversation thread
- [x] Error: If thread loading fails, show "Failed to load thread" toast
- [x] Edge: Thread view includes nested replies and timestamps

## Error States
- Network error: Show "Failed to load thread" toast
- Server validation error: Show "Thread not found" toast
- Auth error: Show "Access denied" toast

---

## Use Case 8: Search and Filter by Thread
**As a** Content Moderator
**I want** to search and filter comments by thread
**So that** I can quickly locate specific conversations

### Acceptance Criteria
- [x] Given a thread ID, when I search for it, then I see all comments in that thread
- [x] Error: If thread ID is invalid, show "Thread not found" toast
- [x] Edge: Thread search is case-insensitive

## Error States
- Network error: Show "Failed to load thread" toast
- Server validation error: Show "Thread not found" toast
- Auth error: Show "Access denied" toast

---

## Use Case 9: View Comment Counts
**As a** Content Moderator
**I want** to see the count of comments by status
**So that** I can quickly assess moderation workload

### Acceptance Criteria
- [x] Given a status filter, when I select "Pending", then I see the count of pending comments
- [x] Error: If count data is unavailable, show "Count data unavailable" toast
- [x] Edge: Counts are updated in real-time as filters change

## Error States
- Network error: Show "Failed to load comment counts" toast
- Server validation error: Show "Count data unavailable" toast
- Auth error: Show "Access denied" toast

---

## Use Case 10: Export Comments
**As a** Content Moderator
**I want** to export comments as CSV or Excel
**So that** I can analyze comment trends and user feedback

### Acceptance Criteria
- [x] Given a filtered set of comments, when I click "Export", then I download a CSV/Excel file
- [x] Error: If export fails, show "Failed to export comments" toast
- [x] Edge: Export includes comment ID, author, content, status, and timestamp

## Error States
- Network error: Show "Failed to export comments" toast
- Server validation error: Show "Export failed" toast
- Auth error: Show "Access denied" toast

---

## Use Case 11: View Comment History
**As a** Content Moderator
**I want** to view the history of a comment's status changes
**So that** I can track moderation decisions

### Acceptance Criteria
- [x] Given a comment, when I click "View History", then I see a timeline of status changes
- [x] Error: If history data is unavailable, show "History data unavailable" toast
- [x] Edge: History includes timestamp, moderator, and new status

## Error States
- Network error: Show "Failed to load comment history" toast
- Server validation error: Show "History data unavailable" toast
- Auth error: Show "Access denied" toast

---

## Use Case 12: Bulk Export
**As a** Content Moderator
**I want** to export multiple comments at once
**So that** I can analyze large volumes of user feedback

### Acceptance Criteria
- [x] Given multiple selected comments, when I click "Export All", then I download a CSV/Excel file
- [x] Error: If bulk export fails, show "Failed to export comments" toast
- [x] Edge: Bulk export includes all selected comments with their metadata

## Error States
- Network error: Show "Failed to export comments" toast
- Server validation error: Show "Export failed" toast
- Auth error: Show "Access denied" toast

---

## Use Case 13: View Comment Metadata
**As a** Content Moderator
**I want** to view detailed metadata for each comment
**So that** I can understand context and make better moderation decisions

### Acceptance Criteria
- [x] Given a comment, when I click "View Metadata", then I see detailed information including IP, user agent, and moderation history
- [x] Error: If metadata is unavailable, show "Metadata unavailable" toast
- [x] Edge: Metadata is displayed in a collapsible panel

## Error States
- Network error: Show "Failed to load comment metadata" toast
- Server validation error: Show "Metadata unavailable" toast
- Auth error: Show "Access denied" toast

---

## Use Case 14: Bulk Moderation
**As a** Content Moderator
**I want** to perform bulk moderation actions on comments
**So that** I can manage large volumes of comments efficiently

### Acceptance Criteria
- [x] Given multiple selected comments, when I click "Approve All", then all selected comments are approved
- [x] Given multiple selected comments, when I click "Mark All as Spam", then all selected comments are marked as spam
- [x] Error: If