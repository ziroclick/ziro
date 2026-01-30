import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Platform Admin Dashboard', () => {
  test('should display platform statistics and organizations when dashboard loads', async ({ page }) => {
    // Mock API responses to simulate successful data fetch
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        json: {
          totalOrganizations: 5,
          activeOrganizations: 3,
          inactiveOrganizations: 2,
          totalUsers: 120,
          lastUpdated: '2024-01-15T10:00:00Z'
        }
      });
    });

    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        json: [
          {
            id: 'org-001',
            name: 'Acme Corp',
            plan: 'pro',
            status: 'active',
            createdAt: '2023-01-15T10:00:00Z',
            updatedAt: '2024-01-10T09:00:00Z'
          },
          {
            id: 'org-002',
            name: 'Beta Inc',
            plan: 'free',
            status: 'inactive',
            createdAt: '2023-05-20T14:30:00Z',
            updatedAt: '2023-05-20T14:30:00Z'
          }
        ]
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for dashboard to load
    await sentinel.waitForSelector(page, 'text=Platform Admin');

    // Verify statistics are displayed
    const totalOrgs = await page.getByText('Total Organizations').next().innerText();
    const activeOrgs = await page.getByText('Active').next().innerText();
    const inactiveOrgs = await page.getByText('Inactive').next().innerText();
    const totalUsers = await page.getByText('Total Users').next().innerText();

    expect(totalOrgs).toBe('5');
    expect(activeOrgs).toBe('3');
    expect(inactiveOrgs).toBe('2');
    expect(totalUsers).toBe('120');

    // Verify organizations table is displayed
    const orgRows = await page.locator('tbody tr').count();
    expect(orgRows).toBe(2);

    // Verify organization names
    const orgNames = await page.locator('tbody td:first-child a').allTextContents();
    expect(orgNames).toEqual(['Acme Corp', 'Beta Inc']);
  });

  test('should display user-friendly error message when data fetch fails', async ({ page }) => {
    // Mock API to throw an error
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for error state to appear
    await sentinel.waitForSelector(page, 'text=Error');

    // Verify error message is displayed
    const errorMessage = await page.getByText('⚠️ Error:').innerText();
    expect(errorMessage).toContain('Failed to load data');

    // Verify retry button is present
    const retryButton = await page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();

    // Click retry button
    await sentinel.click(retryButton);

    // Verify page reloads (optional, depending on implementation)
    // Note: In real test, we might need to handle the reload or use a different approach
  });

  test('should display "No organizations found" message when no organizations exist', async ({ page }) => {
    // Mock API to return empty organizations array
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        json: {
          totalOrganizations: 0,
          activeOrganizations: 0,
          inactiveOrganizations: 0,
          totalUsers: 0,
          lastUpdated: '2024-01-15T10:00:00Z'
        }
      });
    });

    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        json: []
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for dashboard to load
    await sentinel.waitForSelector(page, 'text=Platform Admin');

    // Verify "No organizations found" message is displayed
    const emptyState = await page.locator('tbody td.empty').innerText();
    expect(emptyState).toContain('No organizations found.');

    // Verify "Create your first organization" link is present
    const createLink = await page.locator('a:has-text("Create your first organization")');
    await expect(createLink).toBeVisible();
  });

  test('should handle network error gracefully', async ({ page }) => {
    // Mock network error for stats API
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error occurred' }
      });
    });

    // Mock network error for organizations API
    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error occurred' }
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for error state to appear
    await sentinel.waitForSelector(page, 'text=Error');

    // Verify error message is displayed
    const errorMessage = await page.getByText('⚠️ Error:').innerText();
    expect(errorMessage).toContain('Failed to load data');

    // Verify retry button is present
    const retryButton = await page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();
  });

  test('should handle validation error gracefully', async ({ page }) => {
    // Mock validation error for stats API
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        status: 422,
        json: { error: 'Invalid data format' }
      });
    });

    // Mock validation error for organizations API
    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        status: 422,
        json: { error: 'Invalid data format' }
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for error state to appear
    await sentinel.waitForSelector(page, 'text=Error');

    // Verify error message is displayed
    const errorMessage = await page.getByText('⚠️ Error:').innerText();
    expect(errorMessage).toContain('Invalid data format');
  });

  test('should handle authentication error gracefully', async ({ page }) => {
    // Mock authentication error for stats API
    await page.route('*/api/platform/stats', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    // Mock authentication error for organizations API
    await page.route('*/api/platform/organizations', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    // Navigate to dashboard
    await page.goto('/platform/admin');

    // Wait for error state to appear
    await sentinel.waitForSelector(page, 'text=Error');

    // Verify error message is displayed
    const errorMessage = await page.getByText('⚠️ Error:').innerText();
    expect(errorMessage).toContain('Unauthorized');

    // Verify user is redirected to login (if applicable)
    // Note: This depends on your app's authentication flow
  });
});