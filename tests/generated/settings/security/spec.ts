import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Security Settings | ZIRO Admin - Change User Password', () => {

  test('should successfully update password with valid current password and matching 6-digit numeric PIN', async ({ page }) => {
    // Setup: Login as admin (assumed session exists)
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (6 digits, numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate success toast
    await expect(page.getByText('Password updated successfully')).toBeVisible();
  });

  test('should show "Invalid current password" toast when current password is incorrect', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (invalid)
    await sentinel.fill(page.getByLabel('Current Password'), 'wrongCurrentPassword');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Invalid current password')).toBeVisible();
  });

  test('should show "PIN must be exactly 6 digits" toast when new PIN is not 6 digits', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (not 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '1234');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '1234');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('PIN must be exactly 6 digits')).toBeVisible();
  });

  test('should show "PIN must contain only numbers" toast when new PIN contains non-numeric characters', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (contains non-numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123abc');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123abc');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('PIN must contain only numbers')).toBeVisible();
  });

  test('should show "Passwords do not match" toast when new PIN and confirm PIN do not match', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN (different)
    await sentinel.fill(page.getByLabel('Confirm PIN'), '654321');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('should show "An unexpected error occurred" toast when network/server error occurs', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Mock network error for /api/auth/change-password
    await page.route('/api/auth/change-password', route => {
      route.abort('InternalServerError');
    });

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('An unexpected error occurred')).toBeVisible();
  });

  test('should show validation error toast when any required field is empty (except current password)', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Leave new PIN empty
    await sentinel.fill(page.getByLabel('New PIN'), '');

    // Leave confirm PIN empty
    await sentinel.fill(page.getByLabel('Confirm PIN'), '');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate validation error toast
    await expect(page.getByText('New PIN is required')).toBeVisible();
  });

  test('should show "Current password is required" toast when current password field is empty', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Leave current password empty
    await sentinel.fill(page.getByLabel('Current Password'), '');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Current password is required')).toBeVisible();
  });

  test('should show "Current password is required" toast when current password field is empty and form submitted', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Leave current password empty
    await sentinel.fill(page.getByLabel('Current Password'), '');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Current password is required')).toBeVisible();
  });

  test('should show "New PIN must be exactly 6 digits" toast when new PIN is not 6 digits', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (not 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '1234');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '1234');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must be exactly 6 digits')).toBeVisible();
  });

  test('should show "New PIN must contain only numbers" toast when new PIN contains non-numeric characters', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (contains non-numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123abc');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123abc');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must contain only numbers')).toBeVisible();
  });

  test('should show "Passwords do not match" toast when new PIN and confirm PIN do not match', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN (different)
    await sentinel.fill(page.getByLabel('Confirm PIN'), '654321');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('should show "Current password is required" toast when current password field is empty and form submitted', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Leave current password empty
    await sentinel.fill(page.getByLabel('Current Password'), '');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Current password is required')).toBeVisible();
  });

  test('should show "New PIN must be exactly 6 digits" toast when new PIN is not 6 digits', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (not 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '1234');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '1234');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must be exactly 6 digits')).toBeVisible();
  });

  test('should show "New PIN must contain only numbers" toast when new PIN contains non-numeric characters', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (contains non-numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123abc');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123abc');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must contain only numbers')).toBeVisible();
  });

  test('should show "Passwords do not match" toast when new PIN and confirm PIN do not match', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN (different)
    await sentinel.fill(page.getByLabel('Confirm PIN'), '654321');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('should show "Current password is required" toast when current password field is empty and form submitted', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Leave current password empty
    await sentinel.fill(page.getByLabel('Current Password'), '');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Current password is required')).toBeVisible();
  });

  test('should show "New PIN must be exactly 6 digits" toast when new PIN is not 6 digits', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (not 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '1234');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '1234');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must be exactly 6 digits')).toBeVisible();
  });

  test('should show "New PIN must contain only numbers" toast when new PIN contains non-numeric characters', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (contains non-numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123abc');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123abc');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must contain only numbers')).toBeVisible();
  });

  test('should show "Passwords do not match" toast when new PIN and confirm PIN do not match', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN (different)
    await sentinel.fill(page.getByLabel('Confirm PIN'), '654321');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('should show "Current password is required" toast when current password field is empty and form submitted', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Leave current password empty
    await sentinel.fill(page.getByLabel('Current Password'), '');

    // Fill new PIN (valid 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '123456');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123456');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('Current password is required')).toBeVisible();
  });

  test('should show "New PIN must be exactly 6 digits" toast when new PIN is not 6 digits', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (not 6 digits)
    await sentinel.fill(page.getByLabel('New PIN'), '1234');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '1234');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must be exactly 6 digits')).toBeVisible();
  });

  test('should show "New PIN must contain only numbers" toast when new PIN contains non-numeric characters', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password (valid)
    await sentinel.fill(page.getByLabel('Current Password'), 'validCurrentPassword123');

    // Fill new PIN (contains non-numeric)
    await sentinel.fill(page.getByLabel('New PIN'), '123abc');

    // Fill confirm PIN
    await sentinel.fill(page.getByLabel('Confirm PIN'), '123abc');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: /Update Password/i }));

    // Validate error toast
    await expect(page.getByText('New PIN must contain only numbers')).toBeVisible();
  });

  test('should show "Passwords do not match" toast when new PIN and confirm PIN do not match', async ({ page }) => {
    // Setup: Login as admin
    await page.goto('/admin/security');

    // Fill current password