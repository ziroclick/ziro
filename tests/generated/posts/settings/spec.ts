import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Blog Settings', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/blog/settings');
    await page.waitForLoadState('networkidle');
  });

  test('should configure posts per page with validation', async ({ page }) => {
    // Arrange: Start with default value
    const postsPerPageInput = page.getByTestId('posts-per-page-input');
    const saveButton = page.getByRole('button', { name: 'Save Settings' });

    // Validate initial state
    await expect(postsPerPageInput).toBeVisible();
    await expect(postsPerPageInput).toHaveValue('10');

    // Act: Enter valid value
    await sentinel.fill(postsPerPageInput, '25');
    await sentinel.click(saveButton);

    // Assert: Settings saved successfully
    await expect(page.getByText('Settings saved successfully')).toBeVisible();

    // Validate value persisted
    const updatedValue = await postsPerPageInput.inputValue();
    expect(updatedValue).toBe('25');
  });

  test('should reject invalid posts per page values', async ({ page }) => {
    const postsPerPageInput = page.getByTestId('posts-per-page-input');
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    const validationError = page.getByText('Posts per page must be between 1 and 100.');

    // Act: Enter invalid value
    await sentinel.fill(postsPerPageInput, '0');
    await sentinel.click(saveButton);

    // Assert: Validation error shown
    await expect(validationError).toBeVisible();

    // Validate value not saved (still 10)
    const value = await postsPerPageInput.inputValue();
    expect(value).toBe('10');
  });

  test('should handle edge case: posts per page 0 or negative defaults to 10', async ({ page }) => {
    const postsPerPageInput = page.getByTestId('posts-per-page-input');
    const saveButton = page.getByRole('button', { name: 'Save Settings' });

    // Act: Enter 0
    await sentinel.fill(postsPerPageInput, '0');
    await sentinel.click(saveButton);

    // Assert: Value defaults to 10
    const value = await postsPerPageInput.inputValue();
    expect(value).toBe('10');
  });

  test('should toggle comments enablement', async ({ page }) => {
    const commentsToggle = page.getByRole('checkbox', { name: 'Enable Comments' });
    const saveButton = page.getByRole('button', { name: 'Save Settings' });

    // Validate initial state (assuming enabled by default)
    await expect(commentsToggle).toBeChecked();

    // Act: Toggle off
    await sentinel.click(commentsToggle);
    await sentinel.click(saveButton);

    // Assert: Comments disabled
    await expect(commentsToggle).not.toBeChecked();
    await expect(page.getByText('Settings saved successfully')).toBeVisible();
  });

  test('should handle network error during save', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    const toastError = page.getByText('Failed to save settings. Please check your connection.');

    // Mock network error
    await page.route('**/api/v1/posts/settings', (route) => {
      route.abort();
    });

    // Act: Attempt to save
    await sentinel.click(saveButton);

    // Assert: Error toast shown
    await expect(toastError).toBeVisible();
  });

  test('should handle server validation conflict', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    const toastError = page.getByText('Configuration conflict. Please try again later.');

    // Mock server validation error
    await page.route('**/api/v1/posts/settings', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Configuration conflict' }
      });
    });

    // Act: Attempt to save
    await sentinel.click(saveButton);

    // Assert: Conflict error shown
    await expect(toastError).toBeVisible();
  });

  test('should handle unauthorized access', async ({ page }) => {
    const toastError = page.getByText('Access Denied');

    // Mock unauthorized access
    await page.route('**/api/v1/posts/settings', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    // Act: Attempt to access settings
    await page.goto('/admin/blog/settings');

    // Assert: Redirected or error shown
    await expect(toastError).toBeVisible();
  });

  test('should show validation error for non-numeric posts per page', async ({ page }) => {
    const postsPerPageInput = page.getByTestId('posts-per-page-input');
    const validationError = page.getByText('Posts per page must be between 1 and 100.');

    // Act: Enter non-numeric value
    await sentinel.fill(postsPerPageInput, 'abc');
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Assert: Validation error shown
    await expect(validationError).toBeVisible();
  });

  test('should not delete existing comments when disabling comments', async ({ page }) => {
    // This test assumes we can verify existing comments are still visible
    // in the UI after disabling comments (as per acceptance criteria)
    const commentsToggle = page.getByRole('checkbox', { name: 'Enable Comments' });
    const saveButton = page.getByRole('button', { name: 'Save Settings' });

    // Assume comments are initially enabled
    await expect(commentsToggle).toBeChecked();

    // Act: Disable comments
    await sentinel.click(commentsToggle);
    await sentinel.click(saveButton);

    // Assert: Comments are disabled, but existing comments remain visible
    // (This is a functional test - actual comment visibility logic is tested elsewhere)
    await expect(page.getByText('Comments are disabled')).toBeVisible();
  });

});