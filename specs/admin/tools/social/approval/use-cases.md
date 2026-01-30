# Approval Queue | ZIRO

## Use Case 1: Approve Pending Social Posts
**As a** content moderator or admin user
**I want** to approve or reject pending social posts from the approval queue
**So that** I can control which content gets published to social platforms and maintain brand consistency

### Acceptance Criteria
- [ ] Given a user is viewing the approval queue, when they click "Approve" on a post, the post is removed from the queue and marked as approved
- [ ] Given a user is viewing the approval queue, when they click "Reject" on a post, the post is removed from the queue and marked as rejected
- [ ] Error: When API fails to approve/reject, user sees an error toast and the post remains in the queue
- [ ] Edge: If a post is already being processed (in progress), the button is disabled until processing completes

## Error States
- Network error: User sees toast "Failed to approve/reject post" and post remains in queue
- Validation error: If API returns 4xx, user sees toast with specific error message
- Auth error: If user is not authenticated, redirect to login or show auth error toast
- Server error: If API returns 5xx, user sees toast "Server error" and post remains in queue

---

**Note**: The code snippet appears to be incomplete (missing `#each posts` in the `{:else}` block). The Svelte component is correctly structured for an approval queue interface with:
- Loading state
- Empty state when no posts
- List of pending posts with approval/rejection buttons
- Processing state indicators
- Proper error handling with toast notifications

The component follows ZIRO's design system with appropriate icons, loading states, and user feedback patterns. The approval/rejection functions handle processing states and provide feedback through toast notifications.