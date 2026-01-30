# Blog Settings — Use Cases

## Use Case 1: Configure Posts Per Page
**As a** content administrator  
**I want** to set the number of posts displayed per page in the blog listing  
**So that** users can control pagination behavior for better performance and UX

### Acceptance Criteria
- [ ] Given a valid number between 1–100, when the user inputs it, then the value is saved to the backend config  
- [ ] Error: If input is non-numeric or out of range, display validation error and prevent save  
- [ ] Edge: If value is 0 or negative, default to 10 (minimum allowed)

## Use Case 2: Toggle Comments Enablement
**As a** site moderator  
**I want** to enable or disable user comments on blog posts  
**So that** I can control community engagement and moderation overhead

### Acceptance Criteria
- [ ] Given the checkbox state, when toggled, then the backend flag is updated  
- [ ] Error: If save fails (e.g., network error), show toast with error message  
- [ ] Edge: If comments are disabled, existing comments remain visible until manually deleted (admin action)

## Error States
- **Network Error**: Show toast: “Failed to save settings. Please check your connection.”  
- **Validation Error**: Show inline error: “Posts per page must be between 1 and 100.”  
- **Auth Error**: If user not authenticated, redirect to login or show “Access Denied” toast  
- **Server Validation**: If server rejects due to config conflict, show: “Configuration conflict. Please try again later.”

---

✅ *This settings page is part of the Backend Content module (13 total features, 12 completed)*  
✅ *Aligns with Enterprise feature set (Events/Products: 95% complete)*  
✅ *Admin UI: 95% complete (Optimistic UI, Skeleton Loaders, Design System)*

**Next Steps**:  
- Add real-time validation for `postsPerPage`  
- Add confirmation modal for disabling comments  
- Log changes to audit trail (optional)  
- Add “Reset to Defaults” button (enterprise feature)