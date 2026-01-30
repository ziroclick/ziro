import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Approval Settings', () => {
  const adminUser = 'admin@example.com';
  const adminPassword = 'admin123';

  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), adminUser);
    await sentinel.fill(page.getByLabel('Password'), adminPassword);
    await sentinel.click(page.getByRole('button', { name: 'Login' }));
    await page.goto('/approval/settings');
  });

  test('Admin user sees current approval configuration on load', async ({ page }) => {
    await expect(page.getByTestId('approval-settings-loading')).toBeVisible();
    await page.waitForTimeout(1000); // Simulate API load

    await expect(page.getByTestId('approval-settings-loading')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Approval Settings' })).toBeVisible();

    const autoApproveAll = page.getByLabel('Auto Approve All');
    await expect(autoApproveAll).toBeChecked();

    const platformsList = page.getByTestId('platforms-requiring-approval-list');
    await expect(platformsList).toBeVisible();
    await expect(platformsList).toContainText('Twitter/X');

    const approversList = page.getByTestId('approvers-list');
    await expect(approversList).toBeVisible();
    await expect(approversList).toContainText('Marketing Lead');
  });

  test('Admin can toggle "Auto Approve All" to enable/disable', async ({ page }) => {
    const autoApproveAll = page.getByLabel('Auto Approve All');
    await sentinel.click(autoApproveAll);
    await expect(autoApproveAll).not.toBeChecked();

    await sentinel.click(autoApproveAll);
    await expect(autoApproveAll).toBeChecked();
  });

  test('Admin can select a platform to require approval', async ({ page }) => {
    const platformSelect = page.getByLabel('Select Platform');
    await sentinel.click(platformSelect);

    const platformOption = page.getByLabel('Twitter/X');
    await sentinel.click(platformOption);

    const platformsList = page.getByTestId('platforms-requiring-approval-list');
    await expect(platformsList).toContainText('Twitter/X');
  });

  test('Admin can select an approver for posts', async ({ page }) => {
    const approverSelect = page.getByLabel('Select Approver');
    await sentinel.click(approverSelect);

    const approverOption = page.getByLabel('Marketing Lead');
    await sentinel.click(approverOption);

    const approversList = page.getByTestId('approvers-list');
    await expect(approversList).toContainText('Marketing Lead');
  });

  test('Admin can save settings successfully', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    await sentinel.click(saveButton);

    await expect(page.getByTestId('save-status')).toHaveText('Settings saved successfully');
    await expect(page.getByTestId('save-status')).toBeVisible();
    await expect(page.getByTestId('save-status')).toBeHidden();
  });

  test('Admin sees error toast if API fails to load settings', async ({ page }) => {
    // Mock API failure for GET /approval/settings
    await page.route('*/approval/settings', route => {
      route.abort('Internal Server Error');
    });

    await page.goto('/approval/settings');
    await expect(page.getByTestId('approval-settings-loading')).toBeVisible();
    await page.waitForTimeout(1000);

    await expect(page.getByTestId('approval-settings-loading')).toBeHidden();
    await expect(page.getByText('Failed to load/save approval settings')).toBeVisible();
  });

  test('Admin sees error toast if API fails to save settings', async ({ page }) => {
    // Mock API failure for PUT /approval/settings
    await page.route('*/approval/settings', route => {
      route.abort('Internal Server Error');
    });

    const autoApproveAll = page.getByLabel('Auto Approve All');
    await sentinel.click(autoApproveAll);

    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    await sentinel.click(saveButton);

    await expect(page.getByText('Failed to load/save approval settings')).toBeVisible();
  });

  test('Admin sees validation error if required fields are missing', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    await sentinel.click(saveButton);

    const validationError = page.getByText('Validation error: All fields are required');
    await expect(validationError).toBeVisible();
  });

  test('Admin is redirected if they lack permissions', async ({ page }) => {
    await page.goto('/approval/settings');
    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  test('Admin can remove a platform if it was previously selected', async ({ page }) => {
    const platformSelect = page.getByLabel('Select Platform');
    await sentinel.click(platformSelect);

    const platformOption = page.getByLabel('Twitter/X');
    await sentinel.click(platformOption);

    const removePlatformButton = page.getByLabel('Remove Twitter/X');
    await sentinel.click(removePlatformButton);

    const platformsList = page.getByTestId('platforms-requiring-approval-list');
    await expect(platformsList).not.toContainText('Twitter/X');
  });

  test('Admin can remove an approver if it was previously selected', async ({ page }) => {
    const approverSelect = page.getByLabel('Select Approver');
    await sentinel.click(approverSelect);

    const approverOption = page.getByLabel('Marketing Lead');
    await sentinel.click(approverOption);

    const removeApproverButton = page.getByLabel('Remove Marketing Lead');
    await sentinel.click(removeApproverButton);

    const approversList = page.getByTestId('approvers-list');
    await expect(approversList).not.toContainText('Marketing Lead');
  });

  test('Admin sees loading state during API calls', async ({ page }) => {
    await expect(page.getByTestId('approval-settings-loading')).toBeVisible();
    await page.waitForTimeout(1000);
    await expect(page.getByTestId('approval-settings-loading')).toBeHidden();
  });

  test('Admin sees "Save" button disabled during save operation', async ({ page }) => {
    const saveButton = page.getByRole('button', { name: 'Save Settings' });
    await sentinel.click(saveButton);

    await expect(saveButton).toBeDisabled();
    await page.waitForTimeout(1000);
    await expect(saveButton).toBeEnabled();
  });

  test('Admin sees "Reset to Defaults" button and can use it', async ({ page }) => {
    const resetButton = page.getByRole('button', { name: 'Reset to Defaults' });
    await sentinel.click(resetButton);

    const autoApproveAll = page.getByLabel('Auto Approve All');
    await expect(autoApproveAll).toBeChecked();

    const platformsList = page.getByTestId('platforms-requiring-approval-list');
    await expect(platformsList).not.toContainText('Twitter/X');

    const approversList = page.getByTestId('approvers-list');
    await expect(approversList).not.toContainText('Marketing Lead');
  });

  test('Admin sees search/filter for large teams', async ({ page }) => {
    const approverSearch = page.getByLabel('Search approvers');
    await sentinel.fill(approverSearch, 'Marketing');

    const approverOption = page.getByLabel('Marketing Lead');
    await expect(approverOption).toBeVisible();
  });

  test('Admin sees audit log for setting changes', async ({ page }) => {
    const auditLog = page.getByTestId('audit-log');
    await expect(auditLog).toBeVisible();
    await expect(auditLog).toContainText('Settings updated by admin@example.com');
  });
});