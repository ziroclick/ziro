# Languages Management | ZIRO Admin

## Use Case 1: Manage Site Languages
**As a** content manager or site administrator
**I want** to enable/disable languages, set default language, and configure URL strategies
**So that** I can optimize multilingual content delivery and user experience

### Acceptance Criteria
- [ ] Given a language is not enabled, when I visit a page in that language, then I am redirected to the default language
- [ ] Given I set a language as default, when I visit the site without language prefix, then I am shown in that language
- [ ] Given I toggle a language's enabled state, when I refresh, then the language is either shown or hidden from the language selector
- [ ] Error: If a language is set as default and disabled, system prevents it and shows warning
- [ ] Edge: If no language is enabled, system defaults to first enabled language or shows error message

## Error States
- Network error: If language data fails to load, show skeleton loader and retry button
- Validation error: If user tries to set default language that is disabled, show toast warning
- Auth error: If user doesn't have permission to modify languages, show "Access Denied" message
- URL strategy error: If user selects subdomain but site is configured for subdirectory, show warning message

---

## Use Case 2: Add New Language
**As a** site administrator
**I want** to add new languages to the site
**So that** I can expand content reach to new audiences

### Acceptance Criteria
- [ ] Given I click "Add Language", when I select a language from the modal, then it appears in the language list
- [ ] Given I add a language with 0% translation progress, when I view the language, then it shows "0%" completion
- [ ] Error: If I try to add a language already in the list, show toast warning
- [ ] Edge: If I add a language with no flag, show "🌐" placeholder

## Error States
- Network error: If language addition fails, show error toast and rollback
- Validation error: If language code is invalid or already exists, show validation message
- Auth error: If user doesn't have permission, show "Access Denied" message

---

## Use Case 3: View Translation Progress
**As a** content manager
**I want** to see translation progress for each language
**So that** I can prioritize translation efforts

### Acceptance Criteria
- [ ] Given I view the language list, when I hover over a language, then I see its translation progress percentage
- [ ] Given I click on a language, when I view its details, then I see total strings, translated strings, and pending posts
- [ ] Error: If translation stats are missing, show "Stats not available" message
- [ ] Edge: If a language has 0% progress, show "Not Started" label

## Error States
- Network error: If stats fail to load, show skeleton loader
- Validation error: If language code is invalid, show "Invalid Language" message
- Auth error: If user doesn't have permission to view stats, show "Access Denied" message

---

## Use Case 4: Configure URL Strategy
**As a** site administrator
**I want** to configure how languages are handled in URLs
**So that** I can optimize SEO and user experience

### Acceptance Criteria
- [ ] Given I select "subdirectory" URL strategy, when I visit `/es/page`, then I am shown the Spanish version
- [ ] Given I select "subdomain" URL strategy, when I visit `es.example.com/page`, then I am shown the Spanish version
- [ ] Error: If URL strategy is invalid, show "Invalid Configuration" message
- [ ] Edge: If I change URL strategy, when I refresh, then the site reflects the new strategy

## Error States
- Network error: If URL strategy change fails, show error toast
- Validation error: If strategy is invalid, show validation message
- Auth error: If user doesn't have permission, show "Access Denied" message

---

## Use Case 5: Configure Browser Language Detection
**As a** site administrator
**I want** to enable or disable browser language detection
**So that** I can control how users are automatically redirected based on their browser settings

### Acceptance Criteria
- [ ] Given I enable browser language detection, when a user visits the site, then they are redirected to their preferred language if available
- [ ] Given I disable browser language detection, when a user visits the site, then they are shown in the default language
- [ ] Error: If browser language detection is misconfigured, show "Detection Disabled" message
- [ ] Edge: If user's browser language is not available, show "Default Language" message

## Error States
- Network error: If browser language detection fails, show "Language Detection Failed" message
- Validation error: If browser language detection is invalid, show "Invalid Configuration" message
- Auth error: If user doesn't have permission, show "Access Denied" message