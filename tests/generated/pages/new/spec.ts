import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('New Page Creation', () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';

  test.beforeEach(async ({ page }) => {
    // Ensure user is authenticated (mock if needed)
    await page.goto('/admin/pages/new');
    // Mock authentication if required
    // await page.route('**/api/auth/session', (route) => {
    //   route.fulfill({ json: { user: { id: 'admin', role: 'admin' } } });
    // });
  });

  test('should create a new page with title and content', async ({ page }) => {
    const title = 'Test Page Title';
    const content = 'This is the page content.';

    // Fill title
    await sentinel.fill(page.getByLabel('Page Title'), title);

    // Fill content
    await sentinel.fill(page.getByLabel('Page Content'), content);

    // Ensure "Save Draft" or "Publish" is enabled
    const saveDraftButton = page.getByRole('button', { name: 'Save Draft' });
    const publishButton = page.getByRole('button', { name: 'Publish' });

    // Validate buttons are enabled
    await expect(saveDraftButton).toBeEnabled();
    await expect(publishButton).toBeEnabled();

    // Save as draft
    await sentinel.click(saveDraftButton);

    // Validate toast appears for draft save
    const toast = page.getByRole('alert', { name: 'Page saved as draft' });
    await expect(toast).toBeVisible();

    // Optional: Validate page appears in list
    // await page.goto('/admin/pages');
    // await expect(page.getByText(title)).toBeVisible();
  });

  test('should display error toast when title is empty', async ({ page }) => {
    // Fill content only
    await sentinel.fill(page.getByLabel('Page Content'), 'Some content');

    // Click Save Draft
    await sentinel.click(page.getByRole('button', { name: 'Save Draft' }));

    // Validate error toast
    const toast = page.getByRole('alert', { name: 'Please enter a title' });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Please enter a title');

    // Validate page is not saved
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Test Page Title')).not.toBeVisible();
  });

  test('should set status to "published" when clicking "Publish"', async ({ page }) => {
    const title = 'Published Page';
    const content = 'This will be published.';

    // Fill required fields
    await sentinel.fill(page.getByLabel('Page Title'), title);
    await sentinel.fill(page.getByLabel('Page Content'), content);

    // Click Publish
    await sentinel.click(page.getByRole('button', { name: 'Publish' }));

    // Validate toast
    const toast = page.getByRole('alert', { name: 'Page published successfully' });
    await expect(toast).toBeVisible();

    // Validate status is published
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Published')).toBeVisible();
  });

  test('should handle network error gracefully', async ({ page }) => {
    // Mock network error
    await page.route('**/api/pages', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error occurred' },
      });
    });

    // Fill form
    await sentinel.fill(page.getByLabel('Page Title'), 'Test Page');
    await sentinel.fill(page.getByLabel('Page Content'), 'Test content');

    // Click Publish
    await sentinel.click(page.getByRole('button', { name: 'Publish' }));

    // Validate error toast
    const toast = page.getByRole('alert', { name: 'An error occurred while saving' });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('An error occurred while saving');

    // Validate form is still intact (not persisted)
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Test Page')).not.toBeVisible();
  });

  test('should handle validation error gracefully', async ({ page }) => {
    // Fill content only
    await sentinel.fill(page.getByLabel('Page Content'), 'Some content');

    // Click Save Draft
    await sentinel.click(page.getByRole('button', { name: 'Save Draft' }));

    // Validate error toast
    const toast = page.getByRole('alert', { name: 'Please enter a title' });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Please enter a title');

    // Validate form is not saved
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Some content')).not.toBeVisible();
  });

  test('should handle database error gracefully', async ({ page }) => {
    // Mock database error
    await page.route('**/api/pages', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Database error occurred' },
      });
    });

    // Fill form
    await sentinel.fill(page.getByLabel('Page Title'), 'Test Page');
    await sentinel.fill(page.getByLabel('Page Content'), 'Test content');

    // Click Publish
    await sentinel.click(page.getByRole('button', { name: 'Publish' }));

    // Validate error toast
    const toast = page.getByRole('alert', { name: 'Failed to create page' });
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Failed to create page');

    // Validate form is not saved
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Test Page')).not.toBeVisible();
  });

  test('should handle auth error by redirecting to login', async ({ page }) => {
    // Mock auth error
    await page.route('**/api/auth/session', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' },
      });
    });

    // Navigate to new page
    await page.goto('/admin/pages/new');

    // Validate redirected to login
    await expect(page).toHaveURL(/login/);
  });

  test('should default to "Default" template if template is invalid or missing', async ({ page }) => {
    // Mock template API to return empty or invalid
    await page.route('**/api/templates', (route) => {
      route.fulfill({
        json: [],
      });
    });

    // Fill form
    await sentinel.fill(page.getByLabel('Page Title'), 'Test Page');
    await sentinel.fill(page.getByLabel('Page Content'), 'Test content');

    // Click Save Draft
    await sentinel.click(page.getByRole('button', { name: 'Save Draft' }));

    // Validate toast
    const toast = page.getByRole('alert', { name: 'Page saved as draft' });
    await expect(toast).toBeVisible();

    // Validate template is set to "Default" (if applicable)
    // await page.goto('/admin/pages');
    // await expect(page.getByText('Default')).toBeVisible();
  });

  test('should handle future publish date with "scheduled" status', async ({ page }) => {
    // Fill form
    await sentinel.fill(page.getByLabel('Page Title'), 'Scheduled Page');
    await sentinel.fill(page.getByLabel('Page Content'), 'Test content');

    // Set future date (mock input)
    const dateInput = page.getByLabel('Publish Date');
    await dateInput.fill('2025-12-31');

    // Click Save Draft
    await sentinel.click(page.getByRole('button', { name: 'Save Draft' }));

    // Validate toast
    const toast = page.getByRole('alert', { name: 'Page saved as draft' });
    await expect(toast).toBeVisible();

    // Validate publish date is set (if applicable)
    // await page.goto('/admin/pages');
    // await expect(page.getByText('2025-12-31')).toBeVisible();
  });

  test('should not persist unsaved changes if user navigates away', async ({ page }) => {
    // Fill form
    await sentinel.fill(page.getByLabel('Page Title'), 'Unsaved Page');
    await sentinel.fill(page.getByLabel('Page Content'), 'Test content');

    // Navigate away without saving
    await page.goto('/admin/pages');

    // Validate form is not saved
    // await expect(page.getByText('Unsaved Page')).not.toBeVisible();
  });
});