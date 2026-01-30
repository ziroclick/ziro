# Profile Settings | ZIRO Admin

## Use Case 1: Update User Profile Information
**As a** authenticated user
**I want** to update my profile name, email, and avatar
**So that** my public profile reflects my current preferences and identity

### Acceptance Criteria
- [ ] Given a user is authenticated, when they submit a form with updated profile data, then the backend updates the user's profile and returns a success response
- [ ] Error: If the API returns an error (e.g., validation failure, server error), display an appropriate toast message and prevent form submission
- [ ] Edge: If the user has no avatar, display a default placeholder with their initials

## Error States
- Network error during avatar upload → Display toast: "Failed to upload avatar"
- API returns 4xx/5xx during profile update → Display toast: "Failed to update profile"
- Invalid email format → Display validation error on email field
- File upload exceeds size limit → Display toast: "File too large. Max 5MB"

---

## Use Case 2: Upload Avatar Image
**As a** authenticated user
**I want** to select and upload a new avatar image
**So that** my profile picture is updated on the platform

### Acceptance Criteria
- [ ] Given a user clicks the avatar upload button, when they select a file, then the file is uploaded to the media service
- [ ] Error: If the file is not valid (not image, too large, etc.), display an error toast
- [ ] Edge: If the user selects a non-image file, display a warning: "Please select an image file"

## Error States
- File type not supported → "Unsupported file type. Please select a JPG, PNG, or WEBP"
- File size exceeds 5MB → "File too large. Max 5MB"
- Network error during upload → "Failed to upload avatar"
- Server returns 4xx/5xx → "Failed to process upload"

---

## Use Case 3: Handle Profile Form Submission
**As a** authenticated user
**I want** to submit the profile form with all fields
**So that** my profile is updated in the database

### Acceptance Criteria
- [ ] Given a user fills out the form, when they click "Save", then the form data is sent to the backend for update
- [ ] Error: If the backend returns an error, display a toast message with the error message
- [ ] Edge: If the user has not changed any fields, the form should still submit (no validation required)

## Error States
- Email format invalid → Display validation error on email field
- Network error → "Failed to update profile"
- Server error → "An unexpected error occurred"

---

## Use Case 4: Display Profile Data
**As a** authenticated user
**I want** to view my current profile information
**So that** I can verify what is displayed publicly

### Acceptance Criteria
- [ ] Given a user is authenticated, when the profile page loads, then the user's name, email, and avatar are displayed
- [ ] Edge: If the user has no avatar, display a default placeholder with their initials
- [ ] If user is not authenticated, redirect to login page

## Error States
- User not authenticated → Redirect to login
- Profile data not found → Display "Loading..." until data is fetched
- API returns 4xx/5xx → Display "Failed to load profile data"

---

## Use Case 5: Handle Loading States
**As a** user
**I want** to see visual feedback during profile updates and avatar uploads
**So that** I know the system is processing my request

### Acceptance Criteria
- [ ] Given a user clicks "Save" or "Upload", when processing begins, then a loading spinner is displayed
- [ ] When processing completes, the loading state disappears
- [ ] If an error occurs, the loading state disappears and an error message is displayed

## Error States
- Loading state persists without completing → Display toast: "Something went wrong. Please try again"
- Loading state never starts → Display toast: "Failed to start profile update"

---

## Use Case 6: Handle File Input
**As a** user
**I want** to be able to select a file for avatar upload
**So that** I can update my profile picture

### Acceptance Criteria
- [ ] Given a user clicks the avatar upload button, when they select a file, then the file is queued for upload
- [ ] If the user selects a file, the file input is hidden and the upload button is displayed
- [ ] If the user clicks outside the overlay, the file input is hidden

## Error States
- File input not found → Display toast: "File input not found"
- File input not triggered → Display toast: "Please select a file"

---

## Use Case 7: Handle Empty Profile Fields
**As a** user
**I want** to leave some profile fields empty
**So that** I can update only the fields I want

### Acceptance Criteria
- [ ] Given a user has an empty name or email field, when they submit the form, then the field is updated to empty if left blank
- [ ] If the user does not change a field, it retains its current value
- [ ] If the user clears the email field, it becomes empty (not "null" or "undefined")

## Error States
- Empty email field → Display validation error: "Email is required"
- Empty name field → Display validation error: "Name is required"

---

## Use Case 8: Handle Avatar Placeholder
**As a** user
**I want** to see a default avatar if I don't have one
**So that** my profile looks professional and complete

### Acceptance Criteria
- [ ] Given a user has no avatar, when the profile page loads, then a default avatar with their initials is displayed
- [ ] If the user uploads an avatar, the default avatar is replaced
- [ ] If the user deletes their avatar, the default avatar is displayed again

## Error States
- Avatar URL is invalid → Display default avatar with initials
- Avatar URL is not set → Display default avatar with initials

---

## Use Case 9: Handle Profile Update Confirmation
**As a** user
**I want** to be notified when my profile is successfully updated
**So that** I know the changes have been saved

### Acceptance Criteria
- [ ] Given a user submits a profile update, when the update is successful, then a success toast is displayed
- [ ] If the update fails, an error toast is displayed
- [ ] The form fields are updated to reflect the new values

## Error States
- Update fails → Display toast: "Failed to update profile"
- Update succeeds → Display toast: "Profile updated successfully"

---

## Use Case 10: Handle Profile Update with No Changes
**As a** user
**I want** to submit the form even if I haven't changed anything
**So that** I can confirm my current settings are saved

### Acceptance Criteria
- [ ] Given a user has not changed any fields, when they click "Save", then the form is submitted with the current values
- [ ] If the form is submitted with no changes, the backend should still process the update
- [ ] The form should still submit successfully even if no changes are detected

## Error States
- No changes detected → Still submit form (no validation required)
- Form submission fails → Display toast: "Failed to update profile"

---

## Use Case 11: Handle Profile Update with Invalid Email
**As a** user
**I want** to update my email to a valid format
**So that** I can receive notifications and communications

### Acceptance Criteria
- [ ] Given a user enters an invalid email format, when they submit the form, then the email field is marked as invalid
- [ ] If the email is invalid, the form should not submit
- [ ] If the email is valid, the form should submit successfully

## Error States
- Invalid email format → Display validation error: "Please enter a valid email address"
- Email field empty → Display validation error: "Email is required"

---

## Use Case 12: Handle Profile Update with Empty Fields
**As a** user
**I want** to leave some profile fields empty
**So that** I can update only the fields I want

### Acceptance Criteria
- [ ] Given a user has an empty name or email field, when they submit the form, then the field is updated to empty if left blank
- [ ] If the user does not change a field, it retains its current value
- [ ] If the user clears the email field, it becomes empty (not "null" or "undefined")

## Error States
- Empty email field → Display validation error: "Email is required"
- Empty name field → Display validation error: "Name is required"

---

## Use Case 13: Handle Profile Update with Existing Avatar
**As a** user
**I want** to update my avatar without changing the current one
**So that** I can keep my current avatar if I'm not satisfied with the new one

### Acceptance Criteria
- [ ] Given a user has an existing avatar, when they do not select a new file, then the current avatar is retained
- [ ] If the user does not select a new file, the avatar field is not updated
- [ ] If the user selects a new file, the new file is uploaded and the avatar is updated

## Error States
- No file selected → Avatar remains unchanged
- File upload fails → Avatar remains unchanged

---

## Use Case 14: Handle Profile Update with No Avatar
**As a** user
**I want** to remove my avatar
**So that** I can have a default avatar displayed

### Acceptance Criteria
- [ ] Given a user has an avatar, when they do not select a new file, then the current avatar is retained
- [ ] If the user selects a new file, the new file is uploaded and the avatar is updated
- [ ] If the user does not select a new file, the avatar field is not updated

## Error States
- No file selected → Avatar remains unchanged
- File upload fails → Avatar remains unchanged

---

## Use Case 15: Handle Profile Update with Invalid File Type
**As a** user
**I want