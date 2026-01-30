import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Team Settings | ZIRO Admin', () => {

  test.use({ storageState: 'auth.json' });

  test('Update Member Role', async ({ page }) => {
    await page.goto('/admin/team');

    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await memberRow.click();

    // Open role dropdown
    const roleDropdown = page.getByLabel('Member Role');
    await sentinel.click(roleDropdown);

    // Select new role (e.g., 'editor')
    const editorOption = page.getByLabel('editor');
    await sentinel.click(editorOption);

    // Confirm update
    const confirmButton = page.getByRole('button', { name: 'Update Role' });
    await sentinel.click(confirmButton);

    // Verify role updated
    const updatedRole = page.getByLabel('Role').textContent();
    await expect(updatedRole).toContain('editor');

    // Simulate failure case
    await page.route('**/api/members/:id', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to update role' }
      });
    });

    // Attempt update again
    await sentinel.click(roleDropdown);
    const adminOption = page.getByLabel('admin');
    await sentinel.click(adminOption);
    await sentinel.click(confirmButton);

    // Check toast for failure
    const toast = page.getByText('Failed to update role');
    await expect(toast).toBeVisible();
  });

  test('Bulk Actions on Members', async ({ page }) => {
    await page.goto('/admin/team');

    // Select multiple members
    const member1 = page.getByTestId('member-row-member-001');
    const member2 = page.getByTestId('member-row-member-002');
    await sentinel.click(member1);
    await sentinel.click(member2);

    // Open bulk actions menu
    const bulkActionsButton = page.getByRole('button', { name: 'Bulk Actions' });
    await sentinel.click(bulkActionsButton);

    // Select 'Update Roles'
    const updateRolesOption = page.getByLabel('Update Roles');
    await sentinel.click(updateRolesOption);

    // Simulate failure
    await page.route('**/api/members/bulk-update', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to perform bulk action' }
      });
    });

    // Attempt bulk action
    const confirmBulkAction = page.getByRole('button', { name: 'Confirm Bulk Action' });
    await sentinel.click(confirmBulkAction);

    // Check toast for failure
    const toast = page.getByText('Failed to perform bulk action');
    await expect(toast).toBeVisible();

    // Test removal with confirmation
    await sentinel.click(bulkActionsButton);
    const removeSelectedOption = page.getByLabel('Remove Selected');
    await sentinel.click(removeSelectedOption);

    // Confirm removal
    const confirmRemoval = page.getByRole('button', { name: 'Confirm Removal' });
    await sentinel.click(confirmRemoval);

    // Check toast for removal
    const removalToast = page.getByText('Members removed successfully');
    await expect(removalToast).toBeVisible();
  });

  test('View Member Activity Log', async ({ page }) => {
    await page.goto('/admin/team');

    // Open activity log for member
    const memberRow = page.getByTestId('member-row-member-001');
    await memberRow.click();

    const viewActivityButton = page.getByRole('button', { name: 'View Activity' });
    await sentinel.click(viewActivityButton);

    // Verify activity log is displayed
    const activityLogTitle = page.getByText('Activity Log');
    await expect(activityLogTitle).toBeVisible();

    // Check for activity items
    const activityItem = page.getByText('Created post');
    await expect(activityItem).toBeVisible();

    // Simulate no activity log
    await page.route('**/api/members/:id/activity', (route) => {
      route.fulfill({
        status: 404,
        json: { message: 'No activity log available' }
      });
    });

    // Attempt to view activity again
    await sentinel.click(viewActivityButton);

    // Check toast for no activity
    const noActivityToast = page.getByText('No activity log available');
    await expect(noActivityToast).toBeVisible();
  });

  test('Export Team Member List', async ({ page }) => {
    await page.goto('/admin/team');

    // Open export menu
    const exportButton = page.getByRole('button', { name: 'Export' });
    await sentinel.click(exportButton);

    // Simulate successful export
    await page.route('**/api/members/export', (route) => {
      route.fulfill({
        status: 200,
        json: { message: 'Export successful' }
      });
    });

    // Check for download
    const download = page.waitForEvent('download');
    await sentinel.click(exportButton);

    const downloadedFile = await download;
    await expect(downloadedFile.suggestedFilename).toContain('team-members');

    // Simulate export failure
    await page.route('**/api/members/export', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to export members' }
      });
    });

    // Attempt export again
    await sentinel.click(exportButton);

    // Check toast for failure
    const exportToast = page.getByText('Failed to export members');
    await expect(exportToast).toBeVisible();
  });

  test('View Member Permissions', async ({ page }) => {
    await page.goto('/admin/team');

    // Open permissions for member
    const memberRow = page.getByTestId('member-row-member-001');
    await memberRow.click();

    const viewPermissionsButton = page.getByRole('button', { name: 'View Permissions' });
    await sentinel.click(viewPermissionsButton);

    // Verify permissions are displayed
    const permissionsTitle = page.getByText('Permissions');
    await expect(permissionsTitle).toBeVisible();

    // Check for specific permissions
    const createContent = page.getByText('Create Content');
    const editContent = page.getByText('Edit Content');
    const manageUsers = page.getByText('Manage Users');
    const viewAnalytics = page.getByText('View Analytics');

    await expect(createContent).toBeVisible();
    await expect(editContent).toBeVisible();
    await expect(manageUsers).toBeVisible();
    await expect(viewAnalytics).toBeVisible();

    // Simulate permissions not available
    await page.route('**/api/members/:id/permissions', (route) => {
      route.fulfill({
        status: 404,
        json: { message: 'Permissions not available' }
      });
    });

    // Attempt to view permissions again
    await sentinel.click(viewPermissionsButton);

    // Check toast for no permissions
    const permissionsToast = page.getByText('Permissions not available');
    await expect(permissionsToast).toBeVisible();
  });

  test('Invite Member with Custom Password', async ({ page }) => {
    await page.goto('/admin/team');

    // Open invite form
    const inviteButton = page.getByRole('button', { name: 'Invite Member' });
    await sentinel.click(inviteButton);

    // Fill in form
    const nameInput = page.getByLabel('Member Name');
    await sentinel.fill(nameInput, 'Test User');

    const emailInput = page.getByLabel('Member Email');
    await sentinel.fill(emailInput, 'test@example.com');

    // Set custom password
    const passwordInput = page.getByLabel('Custom Password');
    await sentinel.fill(passwordInput, 'CustomPass123');

    // Validate password length
    const passwordLength = await passwordInput.getAttribute('value');
    expect(passwordLength).toHaveLength(13);

    // Submit form
    const submitButton = page.getByRole('button', { name: 'Invite' });
    await sentinel.click(submitButton);

    // Check success toast
    const successToast = page.getByText('Member invited successfully');
    await expect(successToast).toBeVisible();

    // Simulate invalid password
    await page.route('**/api/members', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Invalid password format' }
      });
    });

    // Attempt invite with invalid password
    await sentinel.fill(passwordInput, 'ab');
    await sentinel.click(submitButton);

    // Check toast for invalid password
    const invalidPasswordToast = page.getByText('Invalid password format');
    await expect(invalidPasswordToast).toBeVisible();
  });
});