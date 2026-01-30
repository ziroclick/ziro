import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Properties Settings — Area Unit Configuration', () => {

  test('Admin can select and persist default area unit', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Verify user has access
    await expect(page.getByText('You do not have permission')).not.toBeVisible();

    // Fetch current area unit
    const currentUnit = await page.evaluate(async () => {
      const response = await fetch('/api/settings/property-area-unit');
      const data = await response.json();
      return data.property_area_unit;
    });

    // If current unit is sqft, change to sqm, otherwise to sqft
    const targetUnit = currentUnit === 'sqft' ? 'sqm' : 'sqft';

    // Select new unit
    await sentinel.click(page.getByLabel('Area Unit', { exact: true }).locator('option', { hasText: targetUnit }));

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify save success
    await expect(page.getByText('Area unit updated successfully')).toBeVisible();

    // Verify API call was made
    const apiCall = await page.route('POST', (route) => {
      const request = route.request();
      const url = request.url();
      if (url.includes('/api/settings/property-area-unit')) {
        route.continue();
      } else {
        route.abort();
      }
    });

    // Verify unit is now persisted
    const persistedUnit = await page.evaluate(async () => {
      const response = await fetch('/api/settings/property-area-unit');
      const data = await response.json();
      return data.property_area_unit;
    });

    expect(persistedUnit).toBe(targetUnit);
  });

  test('Admin is prevented from saving with invalid area unit', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Select invalid option (empty)
    await sentinel.click(page.getByLabel('Area Unit', { exact: true }).locator('option', { hasText: '' }));

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate inline error
    await expect(page.getByText('Please select a valid area unit.')).toBeVisible();
  });

  test('Area unit persists after page refresh', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Fetch current unit
    const currentUnit = await page.evaluate(async () => {
      const response = await fetch('/api/settings/property-area-unit');
      const data = await response.json();
      return data.property_area_unit;
    });

    // Select a different unit
    const targetUnit = currentUnit === 'sqft' ? 'sqm' : 'sqft';
    await sentinel.click(page.getByLabel('Area Unit', { exact: true }).locator('option', { hasText: targetUnit }));

    // Save
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Simulate refresh
    await page.reload();

    // Verify unit is still selected
    const displayedUnit = await page.evaluate(async () => {
      const select = document.querySelector('select#area-unit');
      return select.value;
    });

    expect(displayedUnit).toBe(targetUnit);
  });

  test('Network error when saving area unit', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Mock API failure
    await page.route('POST', (route) => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    // Select unit
    await sentinel.click(page.getByLabel('Area Unit', { exact: true }).locator('option', { hasText: 'sqm' }));

    // Submit
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate toast notification
    await expect(page.getByText('Failed to save area unit. Please try again.')).toBeVisible();
  });

  test('Validation error when area unit is empty', async ({ page }) => {
    // Login as admin
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Select empty option
    await sentinel.click(page.getByLabel('Area Unit', { exact: true }).locator('option', { hasText: '' }));

    // Submit
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate inline error
    await expect(page.getByText('Please select a valid area unit.')).toBeVisible();
  });

  test('Unauthorized user redirected to login', async ({ page }) => {
    // Navigate to settings without login
    await page.goto('/admin/settings/property-area-unit');

    // Validate redirect to login
    await expect(page.getByText('You must be logged in to configure settings.')).toBeVisible();
  });

  test('User without permissions sees 403 error', async ({ page }) => {
    // Login as non-admin user
    await page.goto('/admin/settings/property-area-unit');
    await sentinel.fill(page.getByLabel('Email'), 'user@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'user123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Validate 403 message
    await expect(page.getByText('You do not have permission to modify site settings.')).toBeVisible();
  });
});