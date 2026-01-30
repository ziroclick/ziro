# Domain Settings | ZIRO Admin

## Use Case 1: Add a Custom Domain
**As a** ZIRO site administrator
**I want** to add a custom domain to my site
**So that** I can point my own domain (e.g., mysite.com) to my ZIRO-powered website

### Acceptance Criteria
- [ ] Given I am an authenticated admin, when I enter a domain name and click "Add", then the domain is saved and DNS records are displayed for configuration
- [ ] Error: If domain is invalid or already exists, show error message "Domain already exists" or "Invalid domain format"
- [ ] Edge: If domain is empty, show validation error "Domain is required"

## Use Case 2: Verify a Custom Domain
**As a** ZIRO site administrator
**I want** to verify that my custom domain is properly configured
**So that** I can ensure my site is accessible at the custom domain URL

### Acceptance Criteria
- [ ] Given I am an authenticated admin, when I click "Verify Domain", then the system checks DNS records and confirms domain ownership
- [ ] Error: If DNS records are misconfigured, show error message "DNS records not configured correctly"
- [ ] Edge: If domain is not set, show message "No domain to verify"

## Use Case 3: Remove a Custom Domain
**As a** ZIRO site administrator
**I want** to remove my custom domain from the site
**So that** I can use a different domain or revert to the default subdomain

### Acceptance Criteria
- [ ] Given I am an authenticated admin, when I click "Remove Domain", then the domain is removed and the system reverts to the default subdomain
- [ ] Error: If domain is not set, show message "No domain to remove"
- [ ] Edge: Confirmation modal appears before removal to prevent accidental deletion

## Error States
- **Network Error**: If API fails to load domain status, show "Failed to load domain status. Please try again later."
- **Validation Error**: If domain format is invalid, show "Invalid domain format. Please enter a valid domain (e.g., mysite.com)"
- **Auth Error**: If user is not authenticated, redirect to login page with message "You must be logged in to manage domains"
- **Verification Error**: If domain verification fails, show "Domain verification failed. Please check your DNS records and try again"
- **Deletion Error**: If domain removal fails, show "Failed to remove domain. Please try again later"