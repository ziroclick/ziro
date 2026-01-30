import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Language Management & Translation Queue Dashboard', () => {

  test.use({ baseURL: process.env.TRANSLATE_API_BASE_URL });

  test.beforeEach(async ({ page }) => {
    // Mock API endpoints if needed for testing
    await page.route('**/translate/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', native_name: 'English', flag: '🇺🇸' },
          { code: 'es', name: 'Spanish', native_name: 'Spanish', flag: '🇪🇸' },
          { code: 'fr', name: 'French', native_name: 'French', flag: '🇫🇷' }
        ]
      });
    });

    await page.route('**/translate/enabled', (route) => {
      route.fulfill({
        json: [{ code: 'en', is_enabled: true, is_default: 1 }]
      });
    });

    await page.route('**/translate/queue', (route) => {
      route.fulfill({
        json: [
          { target_locale: 'en', pending: 5, processing: 0, completed: 0, failed: 0, total: 5 },
          { target_locale: 'es', pending: 3, processing: 0, completed: 0, failed: 0, total: 3 }
        ]
      });
    });

    await page.route('**/translate/disable/:code', (route) => {
      route.fulfill({
        status: 200,
        json: { success: true, message: 'Language disabled successfully' }
      });
    });

    await page.route('**/translate/enable/:code', (route) => {
      route.fulfill({
        status: 200,
        json: { success: true, message: 'Language enabled and queue initialized' }
      });
    });

    await page.route('**/translate/process', (route) => {
      route.fulfill({
        status: 200,
        json: { processed: 10, failed: 0, message: 'Translation processing completed' }
      });
    });

    // Navigate to the language management dashboard
    await page.goto('/settings/languages');
    await page.waitForSelector('[data-testid="languages-dashboard"]');
  });

  test('Use Case 1: Toggle Language Enable/Disable', async ({ page }) => {
    const toast = page.locator('[data-testid="toast"]');

    // Test: Disable an enabled language
    const languageRow = page.getByTestId('language-row-en');
    await sentinel.click(languageRow.locator('[data-testid="toggle-enable"]'));

    // Wait for toast to appear
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Language disabled successfully');

    // Verify language is no longer in enabled list
    await expect(page.getByTestId('language-row-en')).not.toBeVisible();

    // Test: Enable a disabled language
    const disabledLanguageRow = page.getByTestId('language-row-es');
    await sentinel.click(disabledLanguageRow.locator('[data-testid="toggle-enable"]'));

    // Wait for toast to appear
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Language enabled and queue initialized');

    // Verify language is now in enabled list
    await expect(page.getByTestId('language-row-es')).toBeVisible();

    // Test: Error handling during toggle
    await page.route('**/translate/disable/:code', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await sentinel.click(page.getByTestId('language-row-fr').locator('[data-testid="toggle-enable"]'));

    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Server error');

    // Verify state is reverted (language still enabled)
    await expect(page.getByTestId('language-row-fr')).toBeVisible();
  });

  test('Use Case 2: Process Translation Queue', async ({ page }) => {
    const toast = page.locator('[data-testid="toast"]');
    const processButton = page.getByRole('button', { name: 'Process Translations' });

    // Ensure there are items in the queue
    await page.route('**/translate/queue', (route) => {
      route.fulfill({
        json: [
          { target_locale: 'en', pending: 5, processing: 0, completed: 0, failed: 0, total: 5 },
          { target_locale: 'es', pending: 3, processing: 0, completed: 0, failed: 0, total: 3 }
        ]
      });
    });

    // Verify queue has items
    await expect(page.getByTestId('queue-item-en')).toBeVisible();
    await expect(page.getByTestId('queue-item-es')).toBeVisible();

    // Click process button
    await sentinel.click(processButton);

    // Wait for processing state
    await expect(page.getByRole('status', { name: 'Processing translations...' })).toBeVisible();

    // Wait for success toast
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Processed 10 items, 0 failed');

    // Test error during processing
    await page.route('**/translate/process', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Processing failed' }
      });
    });

    await sentinel.click(processButton);

    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Server error');

    // Verify processing is disabled during operation
    await expect(processButton).toBeDisabled();
    await page.waitForTimeout(2000); // Wait for processing to finish
    await expect(processButton).not.toBeDisabled();
  });

  test('Use Case 3: Monitor Translation Queue Status', async ({ page }) => {
    // Verify queue status is displayed for enabled languages
    await expect(page.getByTestId('queue-status-en')).toBeVisible();
    await expect(page.getByTestId('queue-status-es')).toBeVisible();

    // Verify progress bar for language with pending items
    await expect(page.getByTestId('progress-bar-en')).toBeVisible();
    await expect(page.getByTestId('progress-bar-es')).toBeVisible();

    // Verify 100% progress for language with no pending items
    await page.route('**/translate/queue', (route) => {
      route.fulfill({
        json: [
          { target_locale: 'en', pending: 0, processing: 0, completed: 5, failed: 0, total: 5 }
        ]
      });
    });

    await expect(page.getByTestId('progress-bar-en')).toHaveText('100%');

    // Verify queue status updates automatically after processing
    await page.route('**/translate/process', (route) => {
      route.fulfill({
        status: 200,
        json: { processed: 5, failed: 0, message: 'Translation processing completed' }
      });
    });

    // Simulate processing
    await sentinel.click(page.getByRole('button', { name: 'Process Translations' }));

    // Wait for status to update
    await page.waitForSelector('[data-testid="queue-status-en"]', { timeout: 5000 });

    // Verify updated status
    await expect(page.getByTestId('queue-status-en')).toContainText('pending: 0');
  });

  test('Error Handling & Loading States', async ({ page }) => {
    // Test network error
    await page.route('**/translate/disable/:code', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error' }
      });
    });

    const languageRow = page.getByTestId('language-row-en');
    await sentinel.click(languageRow.locator('[data-testid="toggle-enable"]'));

    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Server error');

    // Test validation error
    await page.route('**/translate/enable/:code', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Validation failed: required field missing' }
      });
    });

    await sentinel.click(languageRow.locator('[data-testid="toggle-enable"]'));

    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Validation error');

    // Test auth error
    await page.route('**/translate/languages', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Unauthorized access');

    // Test server error
    await page.route('**/translate/process', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Server error' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Process Translations' }));

    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Server error');

    // Test loading states
    await page.route('**/translate/queue', (route) => {
      route.fulfill({
        status: 200,
        json: []
      });
    });

    await expect(page.getByTestId('queue-status-en')).toBeVisible();
    await expect(page.getByTestId('queue-status-en')).toContainText('pending: 0');
  });

  test('Edge Cases: Pending Translations & Queue Limit', async ({ page }) => {
    // Test: Enabling a language with pending translations
    await page.route('**/translate/queue', (route) => {
      route.fulfill({
        json: [
          { target_locale: 'en', pending: 5, processing: 0, completed: 0, failed: 0, total: 5 }
        ]
      });
    });

    const languageRow = page.getByTestId('language-row-es');
    await sentinel.click(languageRow.locator('[data-testid="toggle-enable"]'));

    // Wait for toast to appear
    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Language enabled and queue initialized');

    // Verify pending count is shown in toast
    await expect(page.getByTestId('toast')).toContainText('5 pending translations');

    // Test: Processing limit (20 items)
    await page.route('**/translate/process', (route) => {
      route.fulfill({
        status: 200,
        json: { processed: 20, failed: 0, message: 'Translation processing completed' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Process Translations' }));

    await expect(page.getByTestId('toast')).toBeVisible();
    await expect(page.getByTestId('toast')).toContainText('Processed 20 items, 0 failed');
  });
});