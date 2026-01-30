# Activity Log Use Cases

## Use Case 1: View Activity Log
**As a** ZIRO Admin User
**I want** to view the audit trail of administrative actions
**So that** I can track who performed what actions and when for compliance and troubleshooting

### Acceptance Criteria
- [ ] Given the system is initialized, when the user navigates to the Activity Log page, then the activity log table is displayed with all recorded actions
- [ ] Error: When API fails to load activity logs, a toast notification appears saying "Failed to load activity log" and the loading state is cleared
- [ ] Edge: When no activity logs exist, a friendly message with an Activity icon is shown indicating "No activity recorded"

## Error States
- **Network Error**: If the API request to `/activity` fails, a toast error is shown: "Failed to load activity log"
- **Validation Error**: If the API returns a non-success response, the logs array is not populated and an error toast is shown
- **Auth Error**: If the user is not authenticated, the page will redirect to the login page (handled by the authentication middleware)
- **Empty State**: If no logs exist, the UI displays a message with an Activity icon and explains that actions will appear here

---

**Additional Considerations:**

- **Performance**: The component uses `onMount` to fetch data, ensuring data is loaded only once when the component is mounted
- **Accessibility**: The table has proper heading structure, and all interactive elements are accessible via keyboard
- **Loading State**: A skeleton loader is shown during data fetch, improving perceived performance
- **UI Consistency**: Uses the design system's color palette, typography, and spacing for a cohesive experience

**Next Steps:**
- Implement filtering/search functionality for the activity log
- Add export functionality (CSV/JSON)
- Consider adding user role filtering (Admin vs. Editor vs. Viewer)
- Add pagination for large activity logs