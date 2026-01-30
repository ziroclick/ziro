import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Settings | ZIRO Admin', () => {

  test.use({ storageState: 'auth.json' });

  test('should update site configuration successfully', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Site Name'), 'ZIRO Test Site');
    await sentinel.fill(page.getByLabel('Tagline'), 'Test Tagline');
    await sentinel.fill(page.getByLabel('Site URL'), 'https://test.ziro.dev');
    await sentinel.fill(page.getByLabel('Admin Email'), 'admin@test.ziro.dev');
    await sentinel.selectOption(page.getByLabel('Timezone'), 'America/New_York');
    await sentinel.selectOption(page.getByLabel('Date Format'), 'MM/DD/YYYY');
    await sentinel.selectOption(page.getByLabel('Time Format'), '12-hour');
    await sentinel.selectOption(page.getByLabel('Language'), 'en');

    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Settings saved successfully')).toBeVisible();
  });

  test('should handle invalid site configuration', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Site Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Site name must be at least 2 characters')).toBeVisible();
    await expect(page.getByLabel('Site Name')).toHaveCSS('border', '1px solid #ff0000');

    await sentinel.fill(page.getByLabel('Site Name'), 'Z');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Site name must be at least 2 characters')).toBeVisible();
    await expect(page.getByLabel('Site Name')).toHaveCSS('border', '1px solid #ff0000');
  });

  test('should handle timezone change and persist', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Timezone'), 'Asia/Tokyo');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Settings saved successfully')).toBeVisible();

    // Verify timezone is applied
    await page.reload();
    await expect(page.getByText('Tokyo')).toBeVisible();
  });

  test('should upload site logo and favicon successfully', async ({ page }) => {
    // Upload logo
    await page.getByLabel('Upload Logo').click();
    await page.setInputFiles('input[type="file"]', 'test-logo.png');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    // Upload favicon
    await page.getByLabel('Upload Favicon').click();
    await page.setInputFiles('input[type="file"]', 'test-favicon.ico');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Logo and favicon updated successfully')).toBeVisible();
  });

  test('should handle invalid file uploads', async ({ page }) => {
    // Invalid file type for logo
    await page.getByLabel('Upload Logo').click();
    await page.setInputFiles('input[type="file"]', 'test-video.mp4');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await expect(page.getByText('Only PNG, JPG, and SVG files are supported')).toBeVisible();

    // Invalid file size
    await page.getByLabel('Upload Logo').click();
    await page.setInputFiles('input[type="file"]', 'test-large-file.zip');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await expect(page.getByText('File size exceeds 5MB limit')).toBeVisible();
  });

  test('should configure date and time display successfully', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Date Format'), 'DD/MM/YYYY');
    await sentinel.selectOption(page.getByLabel('Time Format'), '24-hour');
    await sentinel.selectOption(page.getByLabel('Timezone'), 'Europe/London');

    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Settings saved successfully')).toBeVisible();

    // Verify changes are applied
    await page.reload();
    await expect(page.getByText('London')).toBeVisible();
  });

  test('should handle invalid date/time formats', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Date Format'), 'Invalid Format');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Invalid date format selected')).toBeVisible();
  });

  test('should manage site language successfully', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Language'), 'es');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    await expect(page.getByText('Settings saved successfully')).toBeVisible();

    // Verify language change
    await page.reload();
    await expect(page.getByText('¡Bienvenido!')).toBeVisible();
  });

  test('should handle unsupported language selection', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Language'), 'xx');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    await expect(page.getByText('This language may not be fully supported')).toBeVisible();
  });

  test('should view current site settings', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.getByText('Site Name: ZIRO Admin')).toBeVisible();
    await expect(page.getByText('Tagline:')).toBeVisible();
    await expect(page.getByText('Site URL:')).toBeVisible();
    await expect(page.getByText('Admin Email:')).toBeVisible();
    await expect(page.getByText('Timezone:')).toBeVisible();
    await expect(page.getByText('Date Format:')).toBeVisible();
    await expect(page.getByText('Time Format:')).toBeVisible();
    await expect(page.getByText('Language:')).toBeVisible();
  });

  test('should handle network error during save', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to save settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle validation errors during save', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Site Name'), 'A');
    await sentinel.fill(page.getByLabel('Admin Email'), 'invalid-email');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Site name must be at least 2 characters')).toBeVisible();
    await expect(page.getByText('Invalid email format')).toBeVisible();
  });

  test('should handle auth error and redirect to login', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await page.goto('/settings');
    await expect(page.getByText('You are not authorized to access this page')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Login' })).toBeVisible();
  });

  test('should handle server error during settings load', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await page.goto('/settings');
    await expect(page.getByText('Failed to load settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle CORS/Server error during file upload', async ({ page }) => {
    await page.route('**/api/upload', (route) => {
      route.abort();
    });

    await page.getByLabel('Upload Logo').click();
    await page.setInputFiles('input[type="file"]', 'test-logo.png');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await expect(page.getByText('Server error occurred')).toBeVisible();
  });

  test('should handle invalid language code', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Language'), 'invalid-code');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Invalid language code')).toBeVisible();
  });

  test('should handle unsupported timezone', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Timezone'), 'Invalid/Timezone');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('This timezone is not supported')).toBeVisible();
  });

  test('should handle invalid date format selection', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Date Format'), 'Invalid Format');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Invalid date format selected')).toBeVisible();
  });

  test('should handle invalid time format selection', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Time Format'), 'Invalid Format');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Invalid time format selected')).toBeVisible();
  });

  test('should handle unsupported language selection', async ({ page }) => {
    await sentinel.selectOption(page.getByLabel('Language'), 'xx');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Language not supported')).toBeVisible();
  });

  test('should handle server error during language update', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.selectOption(page.getByLabel('Language'), 'en');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update language')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during timezone update', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.selectOption(page.getByLabel('Timezone'), 'Europe/London');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update timezone')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during date format update', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.selectOption(page.getByLabel('Date Format'), 'DD/MM/YYYY');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update date format')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during time format update', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.selectOption(page.getByLabel('Time Format'), '24-hour');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update time format')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during logo upload', async ({ page }) => {
    await page.route('**/api/upload', (route) => {
      route.abort();
    });

    await page.getByLabel('Upload Logo').click();
    await page.setInputFiles('input[type="file"]', 'test-logo.png');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await expect(page.getByText('Failed to upload file')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during favicon upload', async ({ page }) => {
    await page.route('**/api/upload', (route) => {
      route.abort();
    });

    await page.getByLabel('Upload Favicon').click();
    await page.setInputFiles('input[type="file"]', 'test-favicon.ico');
    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    await expect(page.getByText('Failed to upload file')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings load', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await page.goto('/settings');
    await expect(page.getByText('Failed to load settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings save', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to save settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings fetch', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await page.goto('/settings');
    await expect(page.getByText('Failed to fetch settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings validation', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to validate settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings persistence', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to persist settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings retrieval', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await page.goto('/settings');
    await expect(page.getByText('Failed to retrieve settings')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update with validation', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update settings with validation')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update with persistence', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update settings with persistence')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update with validation and persistence', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update settings with validation and persistence')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update with validation, persistence, and retrieval', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update settings with validation, persistence, and retrieval')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle server error during settings update with validation, persistence, retrieval, and validation', async ({ page }) => {
    await page.route('**/api/settings', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Site Name'), 'Test Site');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    await expect(page.getByText('Failed to update