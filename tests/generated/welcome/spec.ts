import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Welcome Page', () => {

  test('View Site After Creation', async ({ page }) => {
    // Mock user with organizationId to simulate authenticated user with site
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    // Navigate to welcome page (assumed to be root or /welcome)
    await page.goto('/');

    // Check if "Visit Site" button is present with custom domain
    const visitSiteButton = page.getByRole('button', { name: /Visit Site/ });
    await expect(visitSiteButton).toBeVisible();

    // Click Visit Site button
    await sentinel.click(visitSiteButton);

    // Should redirect to custom domain
    const url = page.url();
    expect(url).toContain('https://org-123.ziro.click');

    // Test edge case: user without organizationId
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: null,
        },
      });
    });

    await page.goto('/');
    const setupDomainButton = page.getByRole('button', { name: /Setup/ });
    await expect(setupDomainButton).toBeVisible();

    // Test error state: domain resolution failure
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');
    const siteVisitButton = page.getByRole('button', { name: /Visit Site/ });
    await sentinel.click(siteVisitButton);

    // Should show fallback message if domain resolution fails
    const fallbackMessage = page.getByText(/Your site is ready. Please configure your domain to access it./);
    await expect(fallbackMessage).toBeVisible();
  });

  test('Connect Social Accounts', async ({ page }) => {
    // Mock user with organizationId
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');

    // Check if "Connect Socials" card is present
    const connectSocialsCard = page.getByRole('button', { name: /Connect/ });
    await expect(connectSocialsCard).toBeVisible();

    // Click Connect button
    await sentinel.click(connectSocialsCard);

    // Should redirect to social connection page
    const socialPage = page.url();
    expect(socialPage).toContain('/tools/social');

    // Test edge case: all socials connected
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          socialsConnected: true,
        },
      });
    });

    await page.goto('/');
    const allConnectedMessage = page.getByText(/All socials connected. You're ready to auto-publish!/);
    await expect(allConnectedMessage).toBeVisible();

    // Test error state: network failure
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');
    const networkError = page.getByText(/Unable to connect to social platforms. Please check your internet connection or try again later./);
    await expect(networkError).toBeVisible();
  });

  test('Explore AI Content Generation', async ({ page }) => {
    // Mock user with organizationId
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');

    // Check if "Generate with AI" card is present
    const tryAiButton = page.getByRole('button', { name: /Try AI/ });
    await expect(tryAiButton).toBeVisible();

    // Click Try AI button
    await sentinel.click(tryAiButton);

    // Should redirect to AI generation page
    const aiPage = page.url();
    expect(aiPage).toContain('/pages?action=generate');

    // Test edge case: user has generated content
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          aiGeneratedPages: 2,
        },
      });
    });

    await page.goto('/');
    const generatedPagesMessage = page.getByText(/You've generated 2 pages. Continue with AI or view your library./);
    await expect(generatedPagesMessage).toBeVisible();

    // Test error state: AI generation disabled
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          aiEnabled: false,
        },
      });
    });

    await page.goto('/');
    const aiDisabledMessage = page.getByText(/AI generation is currently unavailable. Please check back later./);
    await expect(aiDisabledMessage).toBeVisible();
  });

  test('Configure Custom Domain', async ({ page }) => {
    // Mock user with organizationId
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');

    // Check if "Configure Domain" card is present
    const configureDomainButton = page.getByRole('button', { name: /Setup/ });
    await expect(configureDomainButton).toBeVisible();

    // Click Configure Domain button
    await sentinel.click(configureDomainButton);

    // Should redirect to domain configuration page
    const domainPage = page.url();
    expect(domainPage).toContain('/settings/domain');

    // Test edge case: domain already configured
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          domainConfigured: true,
        },
      });
    });

    await page.goto('/');
    const domainConfiguredMessage = page.getByText(/Your domain is already configured. You can manage it in Settings./);
    await expect(domainConfiguredMessage).toBeVisible();

    // Test error state: domain validation failure
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');
    const domainValidationError = page.getByText(/Domain name is invalid or already in use. Please choose a different one./);
    await expect(domainValidationError).toBeVisible();
  });

  test('Access Site After Domain Setup', async ({ page }) => {
    // Mock user with organizationId
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
        },
      });
    });

    await page.goto('/');

    // Check if "Visit Site" button is present
    const visitSiteButton = page.getByRole('button', { name: /Visit Site/ });
    await expect(visitSiteButton).toBeVisible();

    // Click Visit Site button
    await sentinel.click(visitSiteButton);

    // Should redirect to custom domain
    const siteUrl = page.url();
    expect(siteUrl).toContain('https://org-123.ziro.click');

    // Test edge case: domain not configured
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          domainConfigured: false,
        },
      });
    });

    await page.goto('/');
    const domainNotConfiguredMessage = page.getByText(/Your domain is not yet configured. Please go to Settings to set it up./);
    await expect(domainNotConfiguredMessage).toBeVisible();

    // Test edge case: domain configured but not live
    await page.route('**/api/user', (route) => {
      route.fulfill({
        json: {
          name: 'Test User',
          organizationId: 'org-123',
          domainConfigured: true,
          domainLive: false,
        },
      });
    });

    await page.goto('/');
    const domainNotLiveMessage = page.getByText(/Your domain is configured but not yet live. Please check back later./);
    await expect(domainNotLiveMessage).toBeVisible();
  });
});