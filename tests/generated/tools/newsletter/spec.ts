import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Newsletter Management | ZIRO Admin', () => {

  test('should fetch and display subscribers on load', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    const subscribersList = page.getByTestId('subscribers-list');
    await expect(subscribersList).toBeVisible();

    const subscriberCount = await page.locator('[data-testid="subscriber-count"]').innerText();
    expect(subscriberCount).not.toBe('0');
  });

  test('should filter subscribers by status', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Open status filter
    await page.getByLabel('Status Filter').click();
    await page.getByLabel('Status Filter').selectOption('confirmed');

    // Apply filter
    await page.getByLabel('Apply Filter').click();

    // Verify only confirmed subscribers are shown
    const subscriberRows = page.getByTestId('subscriber-row');
    await expect(subscriberRows).toHaveCount(greaterThan(0));
    await expect(subscriberRows.nth(0)).toContainText('confirmed');
  });

  test('should delete a subscriber and confirm removal', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Ensure at least one subscriber exists
    const subscriberRows = page.getByTestId('subscriber-row');
    const subscriberCount = await subscriberRows.count();
    if (subscriberCount === 0) {
      // Skip if no subscribers, as this is an edge case
      return;
    }

    // Click delete on first subscriber
    await subscriberRows.nth(0).getByLabel('Delete Subscriber').click();
    await page.getByLabel('Confirm Delete').click();

    // Verify subscriber is removed
    await expect(subscriberRows).toHaveCount(subscriberCount - 1);
  });

  test('should show error if API fails to fetch subscribers', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Mock API failure
    await page.route('**/api/newsletter/admin/subscribers*', (route) => {
      route.abort();
    });

    // Wait for error message
    const errorMessage = page.getByText('Failed to load subscribers');
    await expect(errorMessage).toBeVisible();

    // Verify retry button exists
    const retryButton = page.getByLabel('Retry');
    await expect(retryButton).toBeVisible();
  });

  test('should show "No subscribers found" message if list is empty', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Mock empty subscriber list
    await page.route('**/api/newsletter/admin/subscribers*', (route) => {
      route.fulfill({
        json: [],
      });
    });

    // Wait for "No subscribers found" message
    const noSubscribersMessage = page.getByText('No subscribers found');
    await expect(noSubscribersMessage).toBeVisible();

    // Verify suggestion to import
    const importSuggestion = page.getByText('Import subscribers via CSV');
    await expect(importSuggestion).toBeVisible();
  });

  test('should import subscribers from CSV', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Open import modal
    await page.getByLabel('Import Subscribers').click();
    await page.getByLabel('Paste CSV Data').click();
    await sentinel.fill(page.getByLabel('Paste CSV Data'), 'email,name\ntest@example.com,John Doe\nadmin@example.com,Jane Smith');

    // Click Import
    await page.getByLabel('Import').click();

    // Verify success message
    const successMessage = page.getByText('Subscribers imported successfully');
    await expect(successMessage).toBeVisible();

    // Verify subscribers are now displayed
    const subscriberRows = page.getByTestId('subscriber-row');
    await expect(subscriberRows).toHaveCount(2);
  });

  test('should show CSV format error if invalid', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Open import modal
    await page.getByLabel('Import Subscribers').click();
    await page.getByLabel('Paste CSV Data').click();
    await sentinel.fill(page.getByLabel('Paste CSV Data'), 'email,name\ninvalid-email,John Doe');

    // Click Import
    await page.getByLabel('Import').click();

    // Verify error message
    const errorMessage = page.getByText('Invalid CSV format');
    await expect(errorMessage).toBeVisible();

    // Verify example format
    const exampleFormat = page.getByText('Example format:');
    await expect(exampleFormat).toBeVisible();
  });

  test('should warn about duplicates during import', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Open import modal
    await page.getByLabel('Import Subscribers').click();
    await page.getByLabel('Paste CSV Data').click();
    await sentinel.fill(page.getByLabel('Paste CSV Data'), 'email,name\ntest@example.com,John Doe\ntest@example.com,John Doe');

    // Click Import
    await page.getByLabel('Import').click();

    // Verify duplicate warning
    const duplicateWarning = page.getByText('Duplicates will be skipped');
    await expect(duplicateWarning).toBeVisible();
  });

  test('should fetch and display campaigns on load', async ({ page }) => {
    await page.goto('/admin/newsletter/campaigns');
    await sentinel.waitForLoad(page);

    const campaignsList = page.getByTestId('campaigns-list');
    await expect(campaignsList).toBeVisible();

    const campaignCount = await page.locator('[data-testid="campaign-count"]').innerText();
    expect(campaignCount).not.toBe('0');
  });

  test('should show campaign details when clicked', async ({ page }) => {
    await page.goto('/admin/newsletter/campaigns');
    await sentinel.waitForLoad(page);

    // Ensure at least one campaign exists
    const campaignRows = page.getByTestId('campaign-row');
    const campaignCount = await campaignRows.count();
    if (campaignCount === 0) {
      // Skip if no campaigns, as this is an edge case
      return;
    }

    // Click on first campaign
    await campaignRows.nth(0).click();

    // Verify campaign details are shown
    const campaignDetails = page.getByTestId('campaign-details');
    await expect(campaignDetails).toBeVisible();

    // Verify campaign metrics
    const sendDate = page.getByText(/Sent on:/);
    const openRate = page.getByText(/Open Rate:/);
    await expect(sendDate).toBeVisible();
    await expect(openRate).toBeVisible();
  });

  test('should show error if API fails to fetch campaigns', async ({ page }) => {
    await page.goto('/admin/newsletter/campaigns');
    await sentinel.waitForLoad(page);

    // Mock API failure
    await page.route('**/api/newsletter/admin/campaigns*', (route) => {
      route.abort();
    });

    // Wait for error message
    const errorMessage = page.getByText('Failed to load campaigns');
    await expect(errorMessage).toBeVisible();

    // Verify retry button exists
    const retryButton = page.getByLabel('Retry');
    await expect(retryButton).toBeVisible();
  });

  test('should show "No campaigns yet" message if list is empty', async ({ page }) => {
    await page.goto('/admin/newsletter/campaigns');
    await sentinel.waitForLoad(page);

    // Mock empty campaign list
    await page.route('**/api/newsletter/admin/campaigns*', (route) => {
      route.fulfill({
        json: [],
      });
    });

    // Wait for "No campaigns yet" message
    const noCampaignsMessage = page.getByText('No campaigns yet');
    await expect(noCampaignsMessage).toBeVisible();

    // Verify "Create New Campaign" button
    const createCampaignButton = page.getByLabel('Create New Campaign');
    await expect(createCampaignButton).toBeVisible();
  });

  test('should handle network error gracefully', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Mock network error
    await page.route('**/api/newsletter/admin/subscribers*', (route) => {
      route.abort();
    });

    // Wait for network error message
    const networkErrorMessage = page.getByText('Network error. Please try again.');
    await expect(networkErrorMessage).toBeVisible();

    // Verify retry button exists
    const retryButton = page.getByLabel('Retry');
    await expect(retryButton).toBeVisible();
  });

  test('should handle validation error during CSV import', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Open import modal
    await page.getByLabel('Import Subscribers').click();
    await page.getByLabel('Paste CSV Data').click();
    await sentinel.fill(page.getByLabel('Paste CSV Data'), 'email,name\ninvalid-email,John Doe');

    // Click Import
    await page.getByLabel('Import').click();

    // Verify validation error
    const validationError = page.getByText('Email format invalid');
    await expect(validationError).toBeVisible();
  });

  test('should handle unauthorized access', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Mock unauthorized access
    await page.route('**/api/newsletter/admin/subscribers*', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' },
      });
    });

    // Wait for unauthorized message
    const unauthorizedMessage = page.getByText('Unauthorized');
    await expect(unauthorizedMessage).toBeVisible();

    // Verify redirect to login or logout
    const logoutButton = page.getByLabel('Logout');
    await expect(logoutButton).toBeVisible();
  });

  test('should handle 404 error gracefully', async ({ page }) => {
    await page.goto('/admin/newsletter/nonexistent');
    await sentinel.waitForLoad(page);

    // Wait for 404 message
    const notFoundMessage = page.getByText('Page not found');
    await expect(notFoundMessage).toBeVisible();

    // Verify back to dashboard button
    const backButton = page.getByLabel('Back to Dashboard');
    await expect(backButton).toBeVisible();
  });

  test('should handle 500 error gracefully', async ({ page }) => {
    await page.goto('/admin/newsletter/subscribers');
    await sentinel.waitForLoad(page);

    // Mock 500 error
    await page.route('**/api/newsletter/admin/subscribers*', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Something went wrong' },
      });
    });

    // Wait for 500 error message
    const serverErrorMessage = page.getByText('Something went wrong. Please try again later.');
    await expect(serverErrorMessage).toBeVisible();
  });
});