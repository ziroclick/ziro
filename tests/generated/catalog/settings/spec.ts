import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Catalog Settings — Configure Global Catalog Settings', () => {

  test('Catalog Administrator can set default currency and measurement units', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' }); // Adjust as per your auth setup

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Fill currency (USD)
    await sentinel.fill(page.getByLabel('Currency'), 'USD');

    // Fill units (metric)
    await sentinel.fill(page.getByLabel('Measurement Units'), 'metric');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate success toast
    await expect(page.getByText('Settings saved successfully!')).toBeVisible();

    // Validate settings are persisted
    const currency = await page.getByLabel('Currency').inputValue();
    const units = await page.getByLabel('Measurement Units').inputValue();
    expect(currency).toBe('USD');
    expect(units).toBe('metric');
  });

  test('Validation error when saving without currency or units', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Do not fill currency or units
    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate inline validation errors
    await expect(page.getByText('Currency and Measurement Units are required.')).toBeVisible();
  });

  test('Edge case: Unsupported currency or units defaults to USD and metric', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Fill unsupported currency (e.g., "XYZ")
    await sentinel.fill(page.getByLabel('Currency'), 'XYZ');

    // Fill unsupported unit (e.g., "invalid")
    await sentinel.fill(page.getByLabel('Measurement Units'), 'invalid');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate success toast (even with invalid values, system defaults)
    await expect(page.getByText('Settings saved successfully!')).toBeVisible();

    // Validate persisted values are defaults (USD, metric)
    const currency = await page.getByLabel('Currency').inputValue();
    const units = await page.getByLabel('Measurement Units').inputValue();
    expect(currency).toBe('USD');
    expect(units).toBe('metric');
  });

  test('Network error during save displays appropriate toast', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Mock network error for /api/v1/catalog/settings
    await page.route('**/api/v1/catalog/settings', (route) => {
      route.abort('network error');
    });

    // Fill valid values
    await sentinel.fill(page.getByLabel('Currency'), 'USD');
    await sentinel.fill(page.getByLabel('Measurement Units'), 'metric');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate network error toast
    await expect(page.getByText('Failed to save settings. Please try again.')).toBeVisible();
  });

  test('Validation error during save displays inline error', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Do not fill currency or units
    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate inline validation errors
    await expect(page.getByText('Currency and Measurement Units are required.')).toBeVisible();
  });

  test('Auth error: User without catalog_admin permissions redirected or shows error', async ({ page }) => {
    // Given: User without catalog_admin role
    await page.authenticate({ password: 'user_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');

    // Validate 403 or error message
    await expect(page.getByText('You do not have permission to modify catalog settings.')).toBeVisible();
    // OR check for 403 status code if applicable
    // await expect(page).toHaveURL(/.*403/);
  });

  test('Server error (5xx) during save displays appropriate toast', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Mock 5xx server error for /api/v1/catalog/settings
    await page.route('**/api/v1/catalog/settings', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    // Fill valid values
    await sentinel.fill(page.getByLabel('Currency'), 'USD');
    await sentinel.fill(page.getByLabel('Measurement Units'), 'metric');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate server error toast
    await expect(page.getByText('An error occurred. Please contact support.')).toBeVisible();
  });

  test('Loading state during save', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Fill valid values
    await sentinel.fill(page.getByLabel('Currency'), 'USD');
    await sentinel.fill(page.getByLabel('Measurement Units'), 'metric');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate loading state (spinner) appears
    await expect(page.getByRole('status')).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('Saving...');

    // Validate success toast appears after save
    await expect(page.getByText('Settings saved successfully!')).toBeVisible();
  });

  test('Settings persist on refresh (localStorage/sessionStorage)', async ({ page }) => {
    // Given: User with catalog_admin role is logged in
    await page.authenticate({ password: 'admin_password' });

    // Navigate to Catalog Settings
    await page.goto('/catalog/settings');
    await expect(page).toHaveTitle(/Catalog Settings/);

    // Set currency to EUR and units to imperial
    await sentinel.fill(page.getByLabel('Currency'), 'EUR');
    await sentinel.fill(page.getByLabel('Measurement Units'), 'imperial');

    // Save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate settings are saved
    await expect(page.getByText('Settings saved successfully!')).toBeVisible();

    // Reload page
    await page.reload();

    // Validate settings are persisted
    const currency = await page.getByLabel('Currency').inputValue();
    const units = await page.getByLabel('Measurement Units').inputValue();
    expect(currency).toBe('EUR');
    expect(units).toBe('imperial');
  });

});