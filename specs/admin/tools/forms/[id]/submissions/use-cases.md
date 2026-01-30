# Submissions List | ZIRO Admin

## Use Case 1: View Form Submissions
**As a** ZIRO Admin user
**I want** to view all submissions for a specific form
**So that** I can audit, analyze, or export form data for reporting or compliance

### Acceptance Criteria
- [x] Given a form ID, when the page loads, then all submissions for that form are displayed with pagination
- [x] Error: If API fails to load submissions, show error toast and keep UI functional
- [x] Edge: If no submissions exist, show message "No submissions found" with empty state design

## Use Case 2: Delete a Specific Submission
**As a** ZIRO Admin user
**I want** to delete a specific form submission
**So that** I can remove sensitive or erroneous data

### Acceptance Criteria
- [x] Given a submission ID, when user clicks "Delete" button, then a confirmation modal appears
- [x] Error: If API fails to delete, show error toast and keep submission in list
- [x] Edge: If submission is already deleted or doesn't exist, show "Submission not found" message

## Use Case 3: Export Submissions to CSV
**As a** ZIRO Admin user
**I want** to export all submissions to a CSV file
**So that** I can analyze data externally or share with stakeholders

### Acceptance Criteria
- [x] Given submissions exist, when user clicks "Export" button, then a CSV file is downloaded
- [x] Error: If no submissions exist, show toast "No submissions to export"
- [x] Edge: If form has no fields, CSV will still export with headers and empty values

## Error States
- **Network Error**: Show toast "Failed to load submissions" with retry button (if implemented)
- **Validation Error**: Show toast with specific error message from API
- **Auth Error**: Redirect to login if token expired or user unauthorized
- **404 Not Found**: Show "Form not found" message if form ID invalid
- **500 Server Error**: Show generic "Something went wrong" toast with support contact option

---

**Feature Status**: ✅ Completed (Backend Forms: 3/4 - 75% complete, with 1 pending feature)

**Next Steps**:
- Add search/filter by date, IP, or field
- Add export options (JSON, Excel)
- Add "View Details" modal for each submission
- Add pagination with "Go to Page" input
- Add "Bulk Delete" functionality

**Note**: This feature is aligned with Enterprise requirements and is ready for QA. The pending feature is "Export to Excel" (not implemented yet).