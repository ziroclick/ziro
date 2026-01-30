# Import Tool Use Cases

## Use Case 1: Import WordPress Content via File Upload
**As a** content administrator
**I want** to upload a WordPress XML backup file to import posts, pages, media, and terms into ZIRO CMS
**So that** I can migrate existing content without manual re-entry

### Acceptance Criteria
- [ ] Given a valid WordPress XML file, when uploaded, then content is parsed and imported
- [ ] Error: When file format is invalid, display "Invalid WordPress XML format" with guidance
- [ ] Edge: When file is > 100MB, show warning "Large file may take longer to process" but proceed

## Use Case 2: Import WordPress Content via URL
**As a** content administrator
**I want** to provide a URL to a WordPress XML backup to import content into ZIRO CMS
**So that** I can import content without needing to download the file first

### Acceptance Criteria
- [ ] Given a valid WordPress XML URL, when submitted, then content is fetched and imported
- [ ] Error: When URL returns 404 or invalid XML, display "Invalid URL or XML format"
- [ ] Edge: When URL is slow to load, show "Loading..." indicator with estimated time

## Use Case 3: Configure Import Options
**As a** content administrator
**I want** to select which content types to import (posts, pages, media, users, terms, SEO, redirects)
**So that** I can customize the import to match my site's needs

### Acceptance Criteria
- [ ] Given a selection of content types, when import is started, then only selected types are imported
- [ ] Error: When no content types are selected, display "Please select at least one content type to import"
- [ ] Edge: When importing media, show "Media may take longer" warning if file count is high

## Use Case 4: Monitor Import Progress
**As a** content administrator
**I want** to see real-time progress of the import job
**So that** I can track completion and identify any issues

### Acceptance Criteria
- [ ] Given an active import, when polling status, then progress is displayed as percentage and item counts
- [ ] Error: When import fails, display error message and stop polling
- [ ] Edge: When import is paused, show "Import paused" message until resumed

## Use Case 5: View Import Issues and Warnings
**As a** content administrator
**I want** to see any issues or warnings generated during the import
**So that** I can address problems before content goes live

### Acceptance Criteria
- [ ] Given an import with issues, when status is checked, then issues are displayed with severity (error/warning)
- [ ] Error: When critical errors occur, display red alert with "Import failed" message
- [ ] Edge: When warnings are present, show yellow alert with "Import completed with warnings" message

## Error States
- **Network Error**: If API call fails, show "Network error. Please check your connection and try again"
- **Validation Error**: If XML is invalid, show "Invalid WordPress XML format. Please check your file and try again"
- **Auth Error**: If user is not authenticated, show "You must be logged in to perform this action"
- **File Too Large**: If file > 100MB, show "File too large. Maximum size is 100MB"
- **Import Failed**: If job fails, show "Import failed. Please check the logs for details" with error message
- **No Content Selected**: If no content types selected, show "Please select at least one content type to import"