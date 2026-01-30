# Social Profile Viewer — Use Cases

## Use Case 1: View a Social Profile’s Public Metrics
**As a** ZIRO Admin user with Social Tools access  
**I want** to view a specific social platform profile’s public metrics (followers, following, posts, engagement)  
**So that** I can analyze audience behavior and content performance across platforms

### Acceptance Criteria
- [ ] Given a platform (e.g., twitter, instagram), when the page loads, then the profile’s basic info (username, avatar, bio, follower count) is displayed
- [ ] Given a platform, when the user navigates to the profile page, then the user’s recent posts with engagement metrics (likes, shares, comments) are shown
- [ ] Given a platform, when the user clicks “Sync Metrics,” then the system fetches and updates engagement data for the selected post
- [ ] Error: If the platform is not supported or the API returns an error, display a user-friendly error message with platform-specific guidance
- [ ] Edge: If no posts exist for the profile, display a message: “No posts found”

## Error States
- **Network Error**: Display “Network error” message with retry button (via refresh icon)
- **Auth Error**: If user is not authenticated, redirect to login or show “You must be logged in to view this profile”
- **Platform Not Found**: If platform is invalid or unsupported, show: “Platform not supported. Please check the platform name.”
- **API Error**: If API returns a non-200 status, show: “Failed to load profile. Please try again later.”
- **No Profile Data**: If no profile data exists, show: “No profile data available for this account.”

---

## Use Case 2: Sync Engagement Metrics for a Specific Post
**As a** ZIRO Admin user with Social Tools access  
**I want** to manually trigger the sync of engagement metrics (likes, shares, comments) for a specific post  
**So that** I can ensure the dashboard reflects the most accurate real-time engagement data

### Acceptance Criteria
- [ ] Given a post ID, when the “Sync Metrics” button is clicked, then the system sends a POST request to `/api/social/history/${postId}/sync-metrics`
- [ ] Given a successful sync, when the metrics are updated, then the UI refreshes to display the new values
- [ ] Given a failed sync, when the API returns an error, then the UI displays a toast/error message without interrupting the user
- [ ] Edge: If the post is not found or has been deleted, show: “Post not found”

## Error States
- **Network Error**: Show “Network error while syncing” with retry button
- **API Error**: Show “Failed to sync metrics. Please try again.”
- **Invalid Post ID**: Show “Invalid post ID. Please check the post identifier.”

---

## Use Case 3: Navigate Back to Social Publish Hub
**As a** ZIRO Admin user  
**I want** to navigate back to the Social Publish hub  
**So that** I can access other social profiles or switch between platforms

### Acceptance Criteria
- [ ] Given the profile page is open, when the user clicks the “Back to Social Publish” button, then the user is redirected to `/tools/social`
- [ ] The button is clearly labeled and includes a back arrow icon
- [ ] The button is always visible at the top of the page, even when loading or in error state

## Error States
- N/A — This is a navigation action, not an API call

---

## Use Case 4: Display Platform-Specific Icons and Colors
**As a** ZIRO Admin user  
**I want** the platform icon and color to match the platform’s branding  
**So that** the interface feels native and visually consistent with the platform’s identity

### Acceptance Criteria
- [ ] Given a platform (e.g., twitter, linkedin, instagram), when the page loads, then the correct icon (from `platformIcons`) is displayed
- [ ] Given a platform, when the page loads, then the platform’s color (from `PLATFORM_SPECS`) is applied to UI elements (e.g., cards, buttons, badges)
- [ ] Edge: If platform is not in `PLATFORM_SPECS`, fallback to a generic icon (Globe) and neutral color

## Error States
- **Unknown Platform**: If platform is not mapped, show a generic icon and fallback color (e.g., gray)

---

## Use Case 5: Display Posts with Dynamic Formatting
**As a** ZIRO Admin user  
**I want** to view posts with formatted timestamps and engagement metrics  
**So that** I can quickly assess post performance and audience engagement

### Acceptance Criteria
- [ ] Given a post, when it is displayed, then the timestamp is shown in a human-readable format (e.g., “2h ago”, “3d ago”, “May 5”)
- [ ] Given a post, when it is displayed, then the engagement metrics (likes, shares, comments) are shown as numbers (or K/M format for large values)
- [ ] Given a post, when it is displayed, then the post content is truncated if too long (with “...” suffix)
- [ ] Edge: If a post has no engagement, show “0” for all metrics

## Error States
- **Empty Post Data**: If a post has no content or is malformed, show “Post content not available”
- **Invalid Metrics**: If metrics are null or invalid, show “N/A”

---

## Use Case 6: Handle Loading and Error States Gracefully
**As a** ZIRO Admin user  
**I want** the page to handle loading and errors without breaking  
**So that** I can continue using the platform without interruption

### Acceptance Criteria
- [ ] Given a platform, when the page is first loaded, then a loading spinner is shown until data is fetched
- [ ] Given a platform, when an error occurs, then a clear error message is displayed with platform-specific guidance
- [ ] Given a platform, when the user clicks “Back to Social Publish,” then the error state is preserved and the user is redirected
- [ ] Edge: If the user refreshes the page, then the system retries the fetch with a 1s delay

## Error States
- **Loading Failure**: Show “Failed to load profile. Please try again.” with a retry button
- **Network Failure**: Show “Network error. Check your connection.” with a retry button
- **Auth Failure**: Redirect to login or show “You must be logged in to view this profile”

---

## Use Case 7: Support for Future Platforms
**As a** ZIRO Admin user  
**I want** the system to support new social platforms without code changes  
**So that** we can onboard new platforms quickly as they emerge

### Acceptance Criteria
- [ ] Given a new platform (e.g., “tiktok”, “bluesky”), when the platform is added to `PLATFORM_SPECS`, then the profile page will render the correct icon and color
- [ ] Given a new platform, when the platform is not supported by the API, then the system displays a “Not supported” message
- [ ] Edge: If a platform is added to `PLATFORM_SPECS` but not to the API, then the system displays “Platform not supported” with a suggestion to contact support

## Error States
- **Unsupported Platform**: Show “This platform is not currently supported. Please check back later.”
- **Missing Spec**: If platform is not in `PLATFORM_SPECS`, show “Platform not configured. Please contact support.”

---

## Use Case 8: Display Engagement Metrics in Real-Time
**As a** ZIRO Admin user  
**I want** to see real-time engagement metrics for posts  
**So that** I can make data-driven decisions about content strategy

### Acceptance Criteria
- [ ] Given a post, when the “Sync Metrics” button is clicked, then the system fetches the latest engagement data
- [ ] Given a post, when the metrics are updated, then the UI updates immediately without requiring a full page reload
- [ ] Edge: If a post has no engagement, show “0” for all metrics
- [ ] Edge: If a post has no metrics, show “Not available”

## Error States
- **Sync Failure**: Show “Failed to sync metrics. Please try again.” with a retry button
- **Invalid Post**: Show “Post not found. Please check the post ID.”

---

## Use Case 9: Support for Multi-Language UI
**As a** ZIRO Admin user  
**I want** the UI to display in my preferred language  
**So that** I can use the platform regardless of my language preference

### Acceptance Criteria
- [ ] Given a user with a preferred language, when the page loads, then the date format and any text elements are localized
- [ ] Given a user with a preferred language, when the page loads, then the platform name is displayed in the user’s language if available
- [ ] Edge: If the platform name is not available in the user’s language, then the platform name is displayed in English

## Error States
- **Missing Translation**: If a translation is missing, fall back to English or display a “Translation not available” message

---

## Use Case 10: Display Platform-Specific UI Elements
**As a** ZIRO Admin user  
**I want** the UI to reflect platform-specific behaviors (e.g., “Follow” button for Instagram, “Like” button for Twitter)  
**So that** I can interact with the platform in a way that feels native

### Acceptance Criteria
- [ ] Given a platform, when the page loads, then platform-specific UI elements (e.g., “Follow,” “Like,” “Share”) are displayed
- [ ] Given a platform, when the user clicks a platform-specific button, then the system sends the appropriate API request
- [ ] Edge: If a platform does not support a specific action, then the button is disabled or hidden

## Error States
- **Unsupported Action**: If the platform does not support an action, show “Action not supported on this platform”
- **API Error**: If the API returns an error, show “Failed to perform action. Please try again.”

---

## Use Case 11: Display Platform-Specific Post Formats
**As a** ZIRO Admin user  
**I want** to view posts in