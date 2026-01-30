import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('WhatsApp Settings', () => {
  test('should display pre-filled configuration fields for authenticated admin', async ({ page }) => {
    // Mock API to return pre-filled config
    await page.route('*/settings/whatsapp', (route) => {
      route.fulfill({
        json: {
          whatsapp_phone_number_id: '1234567890',
          whatsapp_waba_id: 'waba-12345',
          whatsapp_token: 'abc123xyz',
          whatsapp_verify_token: 'ziro-whatsapp-verify'
        }
      });
    });

    // Authenticate admin (mock login)
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Verify fields are pre-filled
    await expect(page.getByTestId('whatsapp-phone-number-id')).toHaveValue('1234567890');
    await expect(page.getByTestId('whatsapp-waba-id')).toHaveValue('waba-12345');
    await expect(page.getByTestId('whatsapp-token')).toHaveValue('abc123xyz');
    await expect(page.getByTestId('whatsapp-verify-token')).toHaveValue('ziro-whatsapp-verify');
  });

  test('should display validation error when required fields are missing', async ({ page }) => {
    // Mock API to return empty config
    await page.route('*/settings/whatsapp', (route) => {
      route.fulfill({
        json: {}
      });
    });

    // Authenticate admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Clear required fields
    await sentinel.fill(page.getByTestId('whatsapp-phone-number-id'), '');
    await sentinel.fill(page.getByTestId('whatsapp-waba-id'), '');
    await sentinel.fill(page.getByTestId('whatsapp-token'), '');

    // Attempt to save (should trigger validation)
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate error states
    await expect(page.getByTestId('whatsapp-phone-number-id')).toHaveCSS('border', '1px solid #dc3545');
    await expect(page.getByTestId('whatsapp-waba-id')).toHaveCSS('border', '1px solid #dc3545');
    await expect(page.getByTestId('whatsapp-token')).toHaveCSS('border', '1px solid #dc3545');

    // Validate error messages
    await expect(page.getByText('Phone Number ID is required')).toBeVisible();
    await expect(page.getByText('WABA ID is required')).toBeVisible();
    await expect(page.getByText('Token is required')).toBeVisible();
  });

  test('should handle Meta API 400/500 errors with user-friendly message', async ({ page }) => {
    // Mock API to return 400 error
    await page.route('*/settings/whatsapp', (route) => {
      route.fulfill({
        status: 400,
        json: {
          error: 'Invalid phone number ID format'
        }
      });
    });

    // Authenticate admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Fill in valid fields
    await sentinel.fill(page.getByTestId('whatsapp-phone-number-id'), '1234567890');
    await sentinel.fill(page.getByTestId('whatsapp-waba-id'), 'waba-12345');
    await sentinel.fill(page.getByTestId('whatsapp-token'), 'abc123xyz');

    // Attempt to save (should trigger 400 error)
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate error message
    await expect(page.getByText('Meta API returned error: Invalid phone number ID format')).toBeVisible();

    // Validate retry button
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle network error with "Failed to load configuration" message', async ({ page }) => {
    // Mock network error
    await page.route('*/settings/whatsapp', (route) => {
      route.abort();
    });

    // Authenticate admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Validate network error message
    await expect(page.getByText('Failed to load configuration')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should handle auth error by redirecting to login or showing unauthorized message', async ({ page }) => {
    // Mock auth error
    await page.route('*/settings/whatsapp', (route) => {
      route.fulfill({
        status: 401,
        json: {
          error: 'Unauthorized'
        }
      });
    });

    // Authenticate admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Validate unauthorized message
    await expect(page.getByText('Unauthorized')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Logout' })).toBeVisible();
  });

  test('should show success toast when configuration is saved successfully', async ({ page }) => {
    // Mock successful API response
    await page.route('*/settings/whatsapp', (route) => {
      route.fulfill({
        status: 200,
        json: {
          success: true,
          message: 'WhatsApp configuration saved successfully'
        }
      });
    });

    // Authenticate admin
    await page.goto('/admin/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'password123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to WhatsApp Settings
    await page.goto('/admin/settings/whatsapp');

    // Fill in valid fields
    await sentinel.fill(page.getByTestId('whatsapp-phone-number-id'), '1234567890');
    await sentinel.fill(page.getByTestId('whatsapp-waba-id'), 'waba-12345');
    await sentinel.fill(page.getByTestId('whatsapp-token'), 'abc123xyz');

    // Attempt to save
    await sentinel.click(page.getByRole('button', { name: 'Save Settings' }));

    // Validate success toast
    await expect(page.getByText('WhatsApp configuration saved successfully')).toBeVisible();
  });
});