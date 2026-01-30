import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Forms | ZIRO Admin', () => {

  const formsPageUrl = '/tools/forms';

  test('should display list of all forms with metadata when authenticated', async ({ page }) => {
    // Mock authentication to ensure user is logged in
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 200,
        json: { user: { role: 'admin' } }
      });
    });

    await page.goto(formsPageUrl);
    await expect(page).toHaveURL(formsPageUrl);

    // Wait for forms list to load
    await page.waitForSelector('[data-testid="forms-list"]');

    // Verify forms are displayed
    const forms = page.getByRole('listitem');
    await expect(forms).toHaveCount(10); // Assuming 10 forms for test

    // Verify form metadata is visible
    const formNames = await forms.getByRole('heading', { level: 3 }).allTextContents();
    expect(formNames).toHaveLength(10);
  });

  test('should filter forms by search term', async ({ page }) => {
    await page.goto(formsPageUrl);

    // Search for "contact"
    await sentinel.fill(page.getByLabel('Search forms'), 'contact');
    await page.waitForSelector('[data-testid="forms-list"]');

    // Verify only forms containing "contact" are displayed
    const forms = page.getByRole('listitem');
    const formNames = await forms.getByRole('heading', { level: 3 }).allTextContents();
    expect(formNames).not.toContain('invoice');
    expect(formNames).toContain('contact form');
    expect(formNames).toContain('contact us');
  });

  test('should redirect to form creation page when clicking "New Form"', async ({ page }) => {
    await page.goto(formsPageUrl);

    // Click "New Form" button
    await sentinel.click(page.getByRole('button', { name: 'New Form' }));

    // Verify redirected to form creation page
    await expect(page).toHaveURL('/tools/forms/new');
  });

  test('should show error message when form deletion fails', async ({ page }) => {
    await page.goto(formsPageUrl);

    // Assume form with ID 'form-001' exists
    const formToDelete = page.getByRole('button', { name: 'Delete', selector: '[data-testid="delete-form-btn"]' });

    // Simulate deletion failure
    await page.route('**/api/forms/form-001', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Form deletion failed: Invalid form status' }
      });
    });

    // Click delete button
    await sentinel.click(formToDelete);

    // Verify error toast appears
    const toast = page.getByText('Form deletion failed');
    await expect(toast).toBeVisible();

    // Verify form still exists in list
    const formList = page.getByRole('listitem');
    await expect(formList).toHaveCount(10);
  });

  test('should show "Create your first form" CTA when no forms exist', async ({ page }) => {
    // Mock API to return empty forms list
    await page.route('**/api/forms', (route) => {
      route.fulfill({
        status: 200,
        json: { forms: [] }
      });
    });

    await page.goto(formsPageUrl);

    // Verify "Create your first form" CTA is visible
    const cta = page.getByRole('button', { name: 'Create your first form' });
    await expect(cta).toBeVisible();
  });

  test('should handle network error when fetching forms', async ({ page }) => {
    // Mock network error
    await page.route('**/api/forms', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await page.goto(formsPageUrl);

    // Verify error message appears
    const errorMessage = page.getByText('Failed to load forms');
    await expect(errorMessage).toBeVisible();

    // Verify retry button is present
    const retryButton = page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();
  });

  test('should handle validation error during form deletion', async ({ page }) => {
    await page.goto(formsPageUrl);

    // Mock validation error
    await page.route('**/api/forms/form-001', (route) => {
      route.fulfill({
        status: 422,
        json: { error: 'Validation failed: Form is in use' }
      });
    });

    // Click delete button
    await sentinel.click(page.getByRole('button', { name: 'Delete', selector: '[data-testid="delete-form-btn"]' }));

    // Verify validation error toast appears
    const toast = page.getByText('Form deletion failed');
    await expect(toast).toBeVisible();

    // Verify form still exists in list
    const formList = page.getByRole('listitem');
    await expect(formList).toHaveCount(10);
  });

  test('should redirect to login if user is not authenticated', async ({ page }) => {
    // Mock unauthenticated user
    await page.route('**/api/auth/me', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    await page.goto(formsPageUrl);

    // Verify redirected to login page
    await expect(page).toHaveURL('/login');

    // Verify login message is displayed
    const loginMessage = page.getByText('You must be logged in to access this section');
    await expect(loginMessage).toBeVisible();
  });

  test('should handle server error (5xx) gracefully', async ({ page }) => {
    // Mock server error
    await page.route('**/api/forms', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Server Error' }
      });
    });

    await page.goto(formsPageUrl);

    // Verify error message appears
    const errorMessage = page.getByText('Something went wrong. Please try again later');
    await expect(errorMessage).toBeVisible();

    // Verify refresh button is present
    const refreshButton = page.getByRole('button', { name: 'Refresh' });
    await expect(refreshButton).toBeVisible();
  });
});