# Onboarding Wizard: Setup Experience

## Use Case 1: User Chooses Setup Method
**As a** new ZIRO CMS user
**I want** to choose between scanning an existing website or starting from scratch
**So that** I can begin configuring my site with the most appropriate workflow

### Acceptance Criteria
- [ ] Given the user is on the welcome screen, when they click "I have a website", then the system transitions to domain scanning step
- [ ] Given the user is on the welcome screen, when they click "Start from scratch", then the system transitions to manual upload step
- [ ] Error: If user clicks outside options, system remains on welcome screen with no state change
- [ ] Edge: If user refreshes or navigates away, system retains last step state from store

## Error States
- Network error during domain scanning: Display fallback UI with error message and retry button
- Invalid domain format: Show validation error with tooltip explaining required format
- Auth failure during domain scan: Redirect to login with error message
- Timeout during domain scan: Show loading spinner with "Timeout" message and retry option

---

## Use Case 2: User Enters Domain for Scanning
**As a** new ZIRO CMS user
**I want** to enter or paste my website domain
**So that** ZIRO can scan and extract my brand assets automatically

### Acceptance Criteria
- [ ] Given user is on domain input screen, when they enter a valid domain, then system validates and proceeds to scanning
- [ ] Given user enters invalid domain, then system displays validation error with tooltip
- [ ] Error: If domain is too long or contains invalid characters, show specific error message
- [ ] Edge: If user clears input, system should reset validation state

## Error States
- Invalid domain format: Show red border with error message "Please enter a valid domain (e.g., example.com)"
- Domain not found: Show "Domain not found" message with suggestion to try again or switch to manual upload
- Network error during scan: Show "Network error" with retry button
- Timeout during scan: Show "Scan timed out" with option to retry or switch to manual upload

---

## Use Case 3: User Chooses Manual Upload
**As a** new ZIRO CMS user
**I want** to upload assets or describe my business manually
**So that** I can start building my site without scanning an existing website

### Acceptance Criteria
- [ ] Given user selects "Start from scratch", when they proceed, then system transitions to asset upload or description input
- [ ] Error: If user tries to proceed without uploading any assets, show required field error
- [ ] Edge: If user uploads multiple files, system should handle them gracefully with progress indicator

## Error States
- No files selected: Show "Please select at least one file" message
- File type not supported: Show "Unsupported file type" with list of supported formats
- File too large: Show "File too large" with maximum size limit
- Upload error: Show "Upload failed" with retry button and error details

---

## Use Case 4: AI Generation & Review
**As a** new ZIRO CMS user
**I want** to review AI-generated content and make adjustments
**So that** I can customize my site to match my brand and vision

### Acceptance Criteria
- [ ] Given user completes domain scan or manual upload, when they proceed, then system generates AI content and displays it for review
- [ ] Error: If AI generation fails, show error message with retry option
- [ ] Edge: If user wants to adjust content, system should allow editing before finalizing

## Error States
- AI generation error: Show "AI generation failed" with error details and retry button
- Content generation timeout: Show "Content generation timed out" with retry option
- Invalid response format: Show "Unexpected response from AI" with technical details for developers

---

## Use Case 5: User Completes Onboarding
**As a** new ZIRO CMS user
**I want** to complete onboarding and access my dashboard
**So that** I can start building my site immediately

### Acceptance Criteria
- [ ] Given user reviews and approves AI-generated content, when they click "Complete Setup", then system redirects to dashboard
- [ ] Error: If user tries to complete without reviewing content, show "Please review your content" message
- [ ] Edge: If user wants to go back, system should allow navigation to previous steps

## Error States
- User cancels onboarding: System returns to welcome screen with option to restart
- Invalid step transition: System displays "Invalid step" message with navigation controls
- Authentication error: Redirect to login with error message

---

## Design & UX Considerations

- **Progress Indicators**: Add step indicator at top of screen showing current step (1/4, 2/4, etc.)
- **Loading States**: Show spinner during domain scanning and AI generation
- **Error Handling**: All errors should be displayed in a consistent modal or toast notification
- **Accessibility**: All buttons and inputs should have proper ARIA labels and keyboard navigation
- **Responsive Design**: Ensure all components work on mobile and desktop
- **Dark Mode**: All UI components should support dark mode with appropriate contrast

---

## Technical Implementation Notes

- **State Management**: Use `onboardingStore` to manage step transitions and user choices
- **Domain Validation**: Implement domain validation using regex pattern
- **AI Generation**: Integrate with backend API for content generation
- **Error Handling**: Implement centralized error handling with appropriate user feedback
- **Analytics**: Track onboarding completion rate and drop-off points for optimization

---

## Future Enhancements

- Add "Preview" mode for AI-generated content before finalizing
- Allow users to select preferred AI model or customization options
- Add "Skip" option for users who prefer to configure everything manually
- Implement "Continue Later" option for users who want to return to onboarding later
- Add tutorial tooltips for first-time users

---

## Testing Requirements

- **Unit Tests**: Validate domain validation logic, step transitions, and error handling
- **Integration Tests**: Test domain scanning, AI generation, and content review flows
- **E2E Tests**: Verify end-to-end user journey from welcome screen to dashboard
- **Accessibility Tests**: Ensure all components meet WCAG 2.1 AA standards
- **Performance Tests**: Validate loading times for domain scanning and AI generation

---

## Known Issues & Roadmap

- **Issue #1**: Domain scanning sometimes fails with "Timeout" error
  - **Priority**: High
  - **Owner**: Backend Team
  - **Target**: Sprint 3

- **Issue #2**: AI generation occasionally returns invalid JSON
  - **Priority**: Medium
  - **Owner**: AI Engineering Team
  - **Target**: Sprint 4

- **Issue #3**: Mobile responsiveness issues on domain input screen
  - **Priority**: Medium
  - **Owner**: Frontend Team
  - **Target**: Sprint 2

- **Feature #1**: Add "Preview" mode for AI-generated content
  - **Priority**: High
  - **Owner**: Product Team
  - **Target**: Sprint 5

- **Feature #2**: Add "Continue Later" option
  - **Priority**: Medium
  - **Owner**: Product Team
  - **Target**: Sprint 6

---

## Metrics & KPIs

- **Onboarding Completion Rate**: Target 85% within first 30 days
- **Drop-off Rate**: Target < 15% at step 3 (AI generation)
- **Average Time to Complete**: Target < 5 minutes
- **User Satisfaction**: Target 4.5/5 stars on in-app feedback form
- **Error Rate**: Target < 2% for critical errors during onboarding

---

## Notes for QA & Dev

- **Store State**: Always use `onboardingStore` for step management
- **Domain Validation**: Use `domainInput` variable and validate before proceeding
- **Error Handling**: All errors should be logged and displayed to user
- **Loading States**: Use `Loader2` component for all loading states
- **Transitions**: Use `fly` and `fade` transitions for smooth step changes
- **Accessibility**: All buttons should have `aria-label` and proper tab order

---

## Design System Reference

- **Colors**: Use `--accent-primary` for primary actions, `--bg-surface` for cards
- **Fonts**: Use system default with `font-semibold` for headings
- **Icons**: Use Lucide icons for all interactive elements
- **Spacing**: Use consistent padding and margin for all components
- **Transitions**: Use `fly` and `fade` for step transitions

---

## Final Notes

This onboarding wizard is designed to be intuitive, fast, and error-resistant. It follows a step-by-step approach that guides users through the setup process while providing clear feedback and error handling. The design is responsive and accessible, with a focus on user experience and conversion optimization.

**Next Steps**: 
- Implement domain scanning functionality
- Integrate AI content generation
- Add error handling and validation
- Conduct usability testing with real users
- Optimize for performance and accessibility