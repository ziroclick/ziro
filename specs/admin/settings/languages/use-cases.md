# Language Management & Translation Queue Dashboard

## Use Case 1: Toggle Language Enable/Disable
**As a** content administrator
**I want** to enable or disable translation for a specific language
**So that** I can control which languages are visible to site visitors and manage translation workload

### Acceptance Criteria
- [ ] Given a language is currently enabled, when I click "Disable", the language is removed from enabled list and a toast confirms it
- [ ] Given a language is currently disabled, when I click "Enable", the language is added to enabled list with translation queue initialized and a toast confirms it
- [ ] Error: If API fails during toggle, an error toast appears and toggle state is reverted
- [ ] Edge: If a language has pending translations in queue, enabling it will show the pending count in toast

## Use Case 2: Process Translation Queue
**As a** content administrator
**I want** to manually trigger translation processing for queued items
**So that** I can accelerate translation workflow when needed

### Acceptance Criteria
- [ ] Given translations are queued, when I click "Process Translations", the system processes up to 20 items
- [ ] When processing succeeds, a success toast shows count of processed vs failed items
- [ ] When processing fails, an error toast appears with error details
- [ ] Edge: Processing is disabled during operation to prevent multiple concurrent triggers

## Use Case 3: Monitor Translation Queue Status
**As a** content administrator
**I want** to view real-time translation queue status per language
**So that** I can prioritize translation work and track progress

### Acceptance Criteria
- [ ] Given a language is enabled, when I view the dashboard, I see its translation queue status including pending, processing, completed, and failed counts
- [ ] When a language has no pending items, its progress bar shows 100% complete
- [ ] The queue status updates automatically when processing completes
- [ ] Edge: If a language has no queue data, it's not displayed in the queue list

## Error States
- **Network Error**: If any API call fails, a toast appears with error message and operation is rolled back
- **Validation Error**: If required fields are missing in API payload, toast shows validation error
- **Auth Error**: If user is not authenticated, redirect to login or show unauthorized access toast
- **Server Error**: If server returns 5xx, show generic "Server error" toast with error code

## UI States
- **Loading**: When data is being fetched, show skeleton loaders
- **Processing**: When translation processing is active, show spinner and disable buttons
- **Success**: When operation completes successfully, show success toast with details
- **Error**: When operation fails, show error toast with details and retry button

## Business Value
- Enables administrators to control which languages are available on the site
- Provides visibility into translation workload and progress
- Allows manual intervention to speed up translation processing when needed
- Helps prioritize translation work based on queue status
- Reduces manual translation effort through automated queue management

## Implementation Notes
- All language toggles are async and show loading state during operation
- Translation queue status is automatically refreshed after processing
- Queue status is displayed per language with progress percentage
- Error handling is consistent across all operations with toast notifications
- UI is responsive and accessible with proper loading states

## Code Review Notes
- The code correctly implements the toggle functionality with proper state management
- Queue status is calculated and displayed with progress percentage
- Error handling is implemented with toast notifications
- Loading states are managed with isLoading flag
- The code is well-structured and follows Svelte best practices

## Next Steps
- Add translation progress bar for each language
- Implement language selection dropdown for quick toggling
- Add translation history/log for auditing
- Implement translation export/import functionality
- Add translation quality score display for high-priority languages