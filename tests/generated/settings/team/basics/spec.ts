import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Team Settings (Basics) | ZIRO Admin', () => {

  test.use({ storageState: 'auth.json' });

  test('UC1: Invite New Team Member', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Email'), 'newuser@example.com');
    await sentinel.fill(page.getByLabel('Name'), 'New User');
    await sentinel.click(page.getByRole('button', { name: 'Invite' }));

    // Verify member is created with default password
    const memberList = page.getByTestId('member-list');
    await expect(memberList).toBeVisible();
    const memberRows = await memberList.locator('tr').count();
    expect(memberRows).toBeGreaterThanOrEqual(1);

    // Verify toast for success
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Member invited successfully');

    // Verify member details
    const memberEmail = await page.getByTestId('member-email').innerText();
    expect(memberEmail).toBe('newuser@example.com');
  });

  test('UC1: Invite New Team Member - Missing Email', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Name'), 'New User');
    await sentinel.click(page.getByRole('button', { name: 'Invite' }));

    // Verify error toast
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Email and Name are required');
  });

  test('UC1: Invite New Team Member - Plan Limit Reached', async ({ page }) => {
    // Mock 403 response for plan limit
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Plan Limit Reached. Please upgrade to add more users.' }
      });
    });

    await sentinel.fill(page.getByLabel('Email'), 'newuser@example.com');
    await sentinel.fill(page.getByLabel('Name'), 'New User');
    await sentinel.click(page.getByRole('button', { name: 'Invite' }));

    // Verify toast for plan limit
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Plan Limit Reached. Please upgrade to add more users.');
  });

  test('UC1: Invite New Team Member - User Already Exists', async ({ page }) => {
    // Mock 409 response for user conflict
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        status: 409,
        json: { error: 'User is already a member.' }
      });
    });

    await sentinel.fill(page.getByLabel('Email'), 'existing@example.com');
    await sentinel.fill(page.getByLabel('Name'), 'Existing User');
    await sentinel.click(page.getByRole('button', { name: 'Invite' }));

    // Verify toast for user conflict
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('User is already a member.');
  });

  test('UC2: Remove Existing Team Member', async ({ page }) => {
    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Open remove modal
    await sentinel.click(memberRow.getByRole('button', { name: 'Remove' }));

    // Confirm deletion
    const confirmModal = page.getByRole('dialog');
    await expect(confirmModal).toBeVisible();
    await sentinel.click(confirmModal.getByRole('button', { name: 'Confirm' }));

    // Verify member is removed
    await expect(memberRow).not.toBeVisible();

    // Verify success toast
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Member removed successfully');
  });

  test('UC2: Remove Existing Team Member - Deletion Fails', async ({ page }) => {
    // Mock 500 error for deletion failure
    await page.route('**/api/members/:id', async (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to remove member' }
      });
    });

    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Open remove modal
    await sentinel.click(memberRow.getByRole('button', { name: 'Remove' }));

    // Confirm deletion
    const confirmModal = page.getByRole('dialog');
    await expect(confirmModal).toBeVisible();
    await sentinel.click(confirmModal.getByRole('button', { name: 'Confirm' }));

    // Verify error toast
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Failed to remove member');
  });

  test('UC2: Remove Existing Team Member - Last Admin Warning', async ({ page }) => {
    // Assume member with ID 'member-001' is the last admin
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Open remove modal
    await sentinel.click(memberRow.getByRole('button', { name: 'Remove' }));

    // Verify warning message
    const warning = page.getByText('This action may affect site access');
    await expect(warning).toBeVisible();
  });

  test('UC3: View Team Member List', async ({ page }) => {
    // Assume API call succeeds
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        json: [
          { id: 'member-001', email: 'admin@example.com', name: 'Admin User', role: 'admin' },
          { id: 'member-002', email: 'editor@example.com', name: 'Editor User', role: 'editor' }
        ]
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Verify members are loaded
    const memberList = page.getByTestId('member-list');
    await expect(memberList).toBeVisible();

    // Verify member count
    const memberRows = await memberList.locator('tr').count();
    expect(memberRows).toBeGreaterThanOrEqual(2);

    // Verify admin badge
    const adminRow = memberList.getByTestId('member-row-member-001');
    await expect(adminRow.getByText('admin')).toBeVisible();
  });

  test('UC3: View Team Member List - API Failure', async ({ page }) => {
    // Mock API failure
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to load members' }
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Verify error toast
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Failed to load members');
  });

  test('UC3: View Team Member List - No Members', async ({ page }) => {
    // Mock empty member list
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        json: []
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Verify "No members yet" message
    const noMembersMessage = page.getByText('No members yet. Invite someone!');
    await expect(noMembersMessage).toBeVisible();
  });

  test('UC5: View Member Details', async ({ page }) => {
    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Click "View Details" button
    await sentinel.click(memberRow.getByRole('button', { name: 'View Details' }));

    // Verify details page
    const detailsPage = page.getByTestId('member-details');
    await expect(detailsPage).toBeVisible();

    // Verify member info
    const memberEmail = detailsPage.getByLabel('Email');
    const memberName = detailsPage.getByLabel('Name');
    const memberRole = detailsPage.getByLabel('Role');

    await expect(memberEmail).toHaveText('admin@example.com');
    await expect(memberName).toHaveText('Admin User');
    await expect(memberRole).toHaveText('admin');

    // Verify admin badge
    const adminBadge = detailsPage.getByText('Admin');
    await expect(adminBadge).toBeVisible();
  });

  test('UC5: View Member Details - Member Not Found', async ({ page }) => {
    // Mock 404 for member not found
    await page.route('**/api/members/:id', async (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Member not found' }
      });
    });

    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Click "View Details" button
    await sentinel.click(memberRow.getByRole('button', { name: 'View Details' }));

    // Verify error toast
    const toast = page.getByRole('toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText('Member not found');
  });

  test('UC5: View Member Details - Inactive Member', async ({ page }) => {
    // Assume member with ID 'member-002' is inactive
    const memberRow = page.getByTestId('member-row-member-002');
    await expect(memberRow).toBeVisible();

    // Click "View Details" button
    await sentinel.click(memberRow.getByRole('button', { name: 'View Details' }));

    // Verify details page
    const detailsPage = page.getByTestId('member-details');
    await expect(detailsPage).toBeVisible();

    // Verify inactive badge
    const inactiveBadge = detailsPage.getByText('Inactive');
    await expect(inactiveBadge).toBeVisible();
  });

  test('UC6: Search and Filter Members', async ({ page }) => {
    // Mock API with members
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        json: [
          { id: 'member-001', email: 'admin@example.com', name: 'Admin User', role: 'admin' },
          { id: 'member-002', email: 'editor@example.com', name: 'Editor User', role: 'editor' },
          { id: 'member-003', email: 'viewer@example.com', name: 'Viewer User', role: 'viewer' }
        ]
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Search for "admin"
    await sentinel.fill(page.getByLabel('Search'), 'admin');
    await page.waitForSelector('[data-testid="member-list"]');

    // Verify only admin member is shown
    const memberRows = await page.getByTestId('member-list').locator('tr').count();
    expect(memberRows).toBe(1);

    // Verify admin member is shown
    const adminMember = page.getByTestId('member-row-member-001');
    await expect(adminMember).toBeVisible();
  });

  test('UC6: Search and Filter Members - Case Insensitive', async ({ page }) => {
    // Mock API with members
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        json: [
          { id: 'member-001', email: 'admin@example.com', name: 'Admin User', role: 'admin' },
          { id: 'member-002', email: 'editor@example.com', name: 'Editor User', role: 'editor' }
        ]
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Search for "ADMIN" (case insensitive)
    await sentinel.fill(page.getByLabel('Search'), 'ADMIN');
    await page.waitForSelector('[data-testid="member-list"]');

    // Verify admin member is shown
    const adminMember = page.getByTestId('member-row-member-001');
    await expect(adminMember).toBeVisible();
  });

  test('UC6: Search and Filter Members - Filter by Role', async ({ page }) => {
    // Mock API with members
    await page.route('**/api/members', async (route) => {
      route.fulfill({
        json: [
          { id: 'member-001', email: 'admin@example.com', name: 'Admin User', role: 'admin' },
          { id: 'member-002', email: 'editor@example.com', name: 'Editor User', role: 'editor' },
          { id: 'member-003', email: 'viewer@example.com', name: 'Viewer User', role: 'viewer' }
        ]
      });
    });

    // Navigate to member list
    await page.goto('/team/settings');

    // Filter by role "admin"
    await sentinel.fill(page.getByLabel('Role Filter'), 'admin');
    await page.waitForSelector('[data-testid="member-list"]');

    // Verify only admin member is shown
    const memberRows = await page.getByTestId('member-list').locator('tr').count();
    expect(memberRows).toBe(1);

    // Verify admin member is shown
    const adminMember = page.getByTestId('member-row-member-001');
    await expect(adminMember).toBeVisible();
  });

  test('UC12: View Member Last Login', async ({ page }) => {
    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Click "View Last Login" button
    await sentinel.click(memberRow.getByRole('button', { name: 'View Last Login' }));

    // Verify last login date
    const lastLogin = page.getByTestId('last-login-date');
    await expect(lastLogin).toBeVisible();
    await expect(lastLogin).toHaveText('2024-01-15 14:30');
  });

  test('UC12: View Member Last Login - Not Available', async ({ page }) => {
    // Mock member with no last login
    await page.route('**/api/members/:id', async (route) => {
      route.fulfill({
        json: {
          id: 'member-001',
          email: 'admin@example.com',
          name: 'Admin User',
          role: 'admin',
          lastLogin: null
        }
      });
    });

    // Assume member with ID 'member-001' exists
    const memberRow = page.getByTestId('member-row-member-001');
    await expect(memberRow).toBeVisible();

    // Click "View Last Login" button
    await sentinel.click(memberRow.getByRole('button', { name: 'View Last Login' }));

    // Verify "Last login not available" message
    const lastLoginMessage = page.getByText('Last login not available');
    await expect(lastLoginMessage).toBeVisible();
  });
});