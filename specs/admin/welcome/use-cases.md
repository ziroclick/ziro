# Welcome Page Use Cases

## Use Case 1: View Site After Creation
**As a** new ZIRO user who has just created their first site  
**I want** to immediately view my live serverless site  
**So that** I can confirm my content is published and accessible

### Acceptance Criteria
- [ ] Given a user with an organizationId, when they visit the welcome page, then they are shown a "Visit Site" button with their custom domain (e.g., `https://myorg.ziro.click`)
- [ ] Error: If no organizationId is set, the button redirects to `/settings/domain` with a tooltip explaining domain setup is required
- [ ] Edge: If the user has not configured any domain, the button displays "Setup" instead of "Visit Site" and links to domain settings

## Error States
- **Network Error**: If the user's organizationId is not available or the domain resolution fails, show a fallback message: "Your site is ready. Please configure your domain to access it."
- **Validation Error**: If the user is not authenticated or lacks required permissions, redirect to login or show "You must be logged in to view your site."
- **Auth Handling**: If the user is not part of an organization, show a warning: "You're not part of any organization yet. Create one to launch your site."

---

## Use Case 2: Connect Social Accounts
**As a** content creator using ZIRO  
**I want** to connect my social media accounts  
**So that** I can auto-publish content across platforms

### Acceptance Criteria
- [ ] Given a user on the welcome page, when they click "Connect" on the "Connect Socials" card, then they are redirected to `/tools/social` to begin the social connection flow
- [ ] Error: If the user has already connected all supported socials, show a message: "All socials connected. You're ready to auto-publish!"
- [ ] Edge: If the user has partially connected socials, show a progress indicator with "You've connected X of Y socials."

## Error States
- **Network Error**: If social connection APIs are unreachable, show: "Unable to connect to social platforms. Please check your internet connection or try again later."
- **Validation Error**: If the user tries to connect a platform without proper permissions, show: "You need to grant access to this platform to continue."
- **Auth Handling**: If the user is not logged in, redirect to login with a message: "Please log in to connect your social accounts."

---

## Use Case 3: Explore AI Content Generation
**As a** content creator new to ZIRO  
**I want** to try AI-powered content generation  
**So that** I can quickly create professional-quality pages without manual writing

### Acceptance Criteria
- [ ] Given a user on the welcome page, when they click "Try AI" on the "Generate with AI" card, then they are redirected to `/pages?action=generate` to start generating content
- [ ] Error: If the AI generation feature is disabled or not available, show: "AI generation is currently unavailable. Please check back later."
- [ ] Edge: If the user has already generated content, show: "You've generated X pages. Continue with AI or view your library."

## Error States
- **Network Error**: If AI generation APIs are unreachable, show: "AI generation is currently unavailable. Please check your internet connection or try again later."
- **Validation Error**: If the user has no content to generate, show: "You need to create at least one page to generate content from."
- **Auth Handling**: If the user is not logged in, redirect to login with a message: "You must be logged in to use AI content generation."

---

## Use Case 4: Configure Custom Domain
**As a** ZIRO user who wants to brand their site  
**I want** to configure a custom domain for my site  
**So that** I can use my own domain name instead of the default ZIRO subdomain

### Acceptance Criteria
- [ ] Given a user on the welcome page, when they click "Setup" on the "Configure Domain" card, then they are redirected to `/settings/domain` to configure their domain
- [ ] Error: If domain configuration is already complete, show: "Your domain is already configured. You can manage it in Settings."
- [ ] Edge: If the user has not set up any domain, show: "You haven't configured a domain yet. Set one up to access your site via your own domain."

## Error States
- **Network Error**: If domain validation fails, show: "Domain validation failed. Please check your domain name and try again."
- **Validation Error**: If the domain name is invalid or already in use, show: "Domain name is invalid or already in use. Please choose a different one."
- **Auth Handling**: If the user is not logged in, redirect to login with a message: "You must be logged in to configure your domain."

---

## Use Case 5: Access Site After Domain Setup
**As a** ZIRO user who has configured a custom domain  
**I want** to access my site directly via the custom domain  
**So that** I can share my site with others without directing them to the ZIRO subdomain

### Acceptance Criteria
- [ ] Given a user with a configured domain, when they click "Visit Site" on the welcome page, then they are redirected to their custom domain (e.g., `https://myorg.ziro.click`)
- [ ] Error: If the domain is not yet configured, show: "Your domain is not yet configured. Please go to Settings to set it up."
- [ ] Edge: If the domain is configured but not yet live, show: "Your domain is configured but not yet live. Please check back later."

## Error States
- **Network Error**: If the domain is unreachable, show: "Unable to access your site. Please check your domain configuration or try again later."
- **Validation Error**: If the domain is not properly configured, show: "Your domain is not properly configured. Please check your DNS settings."
- **Auth Handling**: If the user is not logged in, redirect to login with a message: "You must be logged in to access your site via your custom domain."

---