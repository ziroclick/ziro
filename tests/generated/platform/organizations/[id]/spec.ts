import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Organization Settings — Platform Admin', () => {

  const mockOrgData = {
    id: 'org-123',
    name: 'Acme Corp',
    plan: 'pro',
    subscription_status: 'active',
    member_count: 150,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  };

  const mockInvalidOrgData = {
    id: 'org-456',
    name: 'Invalid Org',
    plan: 'invalid',
    subscription_status: 'expired',
    member_count: 0,
    created_at: null,
    updated_at: null
  };

  const mockEmptyOrgData = {
    id: '',
    name: '',
    plan: null,
    subscription_status: null,
    member_count: null,
    created_at: null,
    updated_at: null
  };

  test.use({
    baseURL: process.env.PLATFORM_API_BASE_URL
  });

  test('View & Update Organization Plan & Status', async ({ page }) => {
    // Mock API response for organization fetch
    await page.route('**/api/platform/organizations/*', async route => {
      const url = new URL(route.request().url());
      const orgId = url.pathname.split('/').pop();
      if (orgId === 'org-123') {
        route.fulfill({
          json: mockOrgData,
          status: 200
        });
      } else {
        route.fulfill({
          json: { error: 'Not Found' },
          status: 404
        });
      }
    });

    // Navigate to organization detail page
    await page.goto(`/platform/organizations/org-123`);

    // Verify organization plan and status are displayed
    const planBadge = page.getByTestId('plan-badge');
    const statusBadge = page.getByTestId('status-badge');
    const memberCount = page.getByTestId('member-count');

    await expect(planBadge).toBeVisible();
    await expect(statusBadge).toBeVisible();
    await expect(memberCount).toBeVisible();

    // Verify displayed values
    await expect(planBadge).toHaveText('Pro');
    await expect(statusBadge).toHaveText('Active');
    await expect(memberCount).toHaveText('150');

    // Try to update plan and status
    const planInput = page.getByLabel('Plan');
    const statusInput = page.getByLabel('Subscription Status');
    const saveButton = page.getByRole('button', { name: 'Save' });

    await sentinel.fill(planInput, 'enterprise');
    await sentinel.fill(statusInput, 'inactive');

    // Verify inline validation if needed
    const planError = page.getByText('Plan is required');
    const statusError = page.getByText('Status must be “active”, “inactive”, or “expired”');

    await expect(planError).not.toBeVisible();
    await expect(statusError).not.toBeVisible();

    // Click Save
    await sentinel.click(saveButton);

    // Verify success toast
    const successToast = page.getByText('Success: Organization updated successfully');
    await expect(successToast).toBeVisible();

    // Verify data is updated
    await expect(planBadge).toHaveText('Enterprise');
    await expect(statusBadge).toHaveText('Inactive');
  });

  test('Navigate Back to Organizations List', async ({ page }) => {
    await page.goto(`/platform/organizations/org-123`);

    // Click back button
    const backButton = page.getByRole('button', { name: 'Back to Organizations' });
    await sentinel.click(backButton);

    // Verify navigation to organizations list
    await expect(page).toHaveURL('/platform');
  });

  test('Save Organization Plan & Status Changes', async ({ page }) => {
    // Mock API for update
    await page.route('**/api/platform/organizations/*', async route => {
      const requestBody = await route.request().json();
      if (requestBody.plan && requestBody.subscription_status) {
        route.fulfill({
          json: { success: true, message: 'Organization updated' },
          status: 200
        });
      } else {
        route.fulfill({
          json: { error: 'Validation failed' },
          status: 422
        });
      }
    });

    await page.goto(`/platform/organizations/org-123`);

    const planInput = page.getByLabel('Plan');
    const statusInput = page.getByLabel('Subscription Status');
    const saveButton = page.getByRole('button', { name: 'Save' });

    await sentinel.fill(planInput, 'pro');
    await sentinel.fill(statusInput, 'active');

    // Click Save
    await sentinel.click(saveButton);

    // Verify success toast
    const successToast = page.getByText('Success: Organization updated successfully');
    await expect(successToast).toBeVisible();

    // Verify form state is preserved
    await expect(planInput).toHaveValue('pro');
    await expect(statusInput).toHaveValue('active');
  });

  test('Display Organization Stats', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const memberCount = page.getByTestId('member-count');
    await expect(memberCount).toBeVisible();
    await expect(memberCount).toHaveText('150');

    // Test with empty member count
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, member_count: 0 },
        status: 200
      });
    });

    await page.reload();
    await expect(memberCount).toHaveText('0');
  });

  test('Handle Loading & Empty States', async ({ page }) => {
    // Test loading state with valid ID but no data
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: {},
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const loadingSpinner = page.getByTestId('loading-spinner');
    await expect(loadingSpinner).toBeVisible();

    // Test with no organization ID
    await page.goto('/platform/organizations');

    const noOrgMessage = page.getByText('Loading...');
    await expect(noOrgMessage).toBeVisible();

    // Test with error state
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { error: 'Network Error' },
        status: 500
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const errorToast = page.getByText('Error: Failed to fetch organization');
    await expect(errorToast).toBeVisible();
  });

  test('Display Organization Metadata', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const orgName = page.getByTestId('org-name');
    const orgId = page.getByTestId('org-id');
    const orgPlan = page.getByTestId('org-plan');

    await expect(orgName).toBeVisible();
    await expect(orgId).toBeVisible();
    await expect(orgPlan).toBeVisible();

    await expect(orgName).toHaveText('Acme Corp');
    await expect(orgId).toHaveText('org-123');
    await expect(orgPlan).toHaveText('Pro');

    // Test with missing plan
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, plan: null },
        status: 200
      });
    });

    await page.reload();
    await expect(orgPlan).toHaveText('N/A');
  });

  test('Handle Subscription Status', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const statusBadge = page.getByTestId('status-badge');
    await expect(statusBadge).toBeVisible();
    await expect(statusBadge).toHaveText('Active');

    // Test with empty status
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, subscription_status: '' },
        status: 200
      });
    });

    await page.reload();
    await expect(statusBadge).toHaveText('active');

    // Test with invalid status
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, subscription_status: 'invalid' },
        status: 200
      });
    });

    await page.reload();
    await expect(statusBadge).toHaveText('Invalid Status');
  });

  test('Responsive Layout for Organization Stats', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    // Test desktop layout
    await page.setViewportSize({ width: 1200, height: 800 });
    const statsCards = page.getByTestId('stats-card');
    await expect(statsCards).toHaveCount(4);

    // Test mobile layout
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(statsCards).toHaveCount(1);
  });

  test('Toast Notifications for Success/Failure', async ({ page }) => {
    // Mock successful update
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { success: true, message: 'Updated successfully' },
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const successToast = page.getByText('Success: Organization updated successfully');
    await expect(successToast).toBeVisible();

    // Mock failed update
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { error: 'Failed to update' },
        status: 500
      });
    });

    await page.reload();
    await sentinel.click(saveButton);

    const errorToast = page.getByText('Error: Failed to update');
    await expect(errorToast).toBeVisible();
  });

  test('Handle Empty Organization Data', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockEmptyOrgData, member_count: 0 },
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const memberCount = page.getByTestId('member-count');
    await expect(memberCount).toHaveText('0');

    const plan = page.getByTestId('org-plan');
    const status = page.getByTestId('org-status');

    await expect(plan).toHaveText('N/A');
    await expect(status).toHaveText('N/A');
  });

  test('Display Organization Metadata in Header', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const headerOrgName = page.getByTestId('header-org-name');
    const headerOrgId = page.getByTestId('header-org-id');

    await expect(headerOrgName).toBeVisible();
    await expect(headerOrgId).toBeVisible();

    await expect(headerOrgName).toHaveText('Acme Corp');
    await expect(headerOrgId).toHaveText('org-123');

    // Test with missing ID
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, id: '' },
        status: 200
      });
    });

    await page.reload();
    await expect(headerOrgId).toHaveText('Unknown ID');
  });

  test('Handle Plan Badge Styling', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const planBadge = page.getByTestId('plan-badge');
    await expect(planBadge).toBeVisible();

    // Test with unrecognized plan
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, plan: 'invalid' },
        status: 200
      });
    });

    await page.reload();
    await expect(planBadge).toHaveText('Unknown Plan');
  });

  test('Handle Date Formatting', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const createdAt = page.getByTestId('created-at');
    const updatedAt = page.getByTestId('updated-at');

    await expect(createdAt).toBeVisible();
    await expect(updatedAt).toBeVisible();

    // Test with null date
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockOrgData, created_at: null },
        status: 200
      });
    });

    await page.reload();
    await expect(createdAt).toHaveText('-');
  });

  test('Handle Invalid Plan or Status Input', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const planInput = page.getByLabel('Plan');
    const statusInput = page.getByLabel('Subscription Status');
    const saveButton = page.getByRole('button', { name: 'Save' });

    // Test empty plan
    await sentinel.fill(planInput, '');
    await sentinel.click(saveButton);

    const planError = page.getByText('Plan is required');
    await expect(planError).toBeVisible();

    // Test invalid status
    await sentinel.fill(statusInput, 'invalid');
    await sentinel.click(saveButton);

    const statusError = page.getByText('Status must be “active”, “inactive”, or “expired”');
    await expect(statusError).toBeVisible();
  });

  test('Handle Empty Organization Data (Edge Case)', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockEmptyOrgData, member_count: 0 },
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const memberCount = page.getByTestId('member-count');
    await expect(memberCount).toHaveText('0');

    const plan = page.getByTestId('org-plan');
    const status = page.getByTestId('org-status');

    await expect(plan).toHaveText('N/A');
    await expect(status).toHaveText('N/A');
  });

  test('Handle Loading States', async ({ page }) => {
    // Test with valid ID but no data
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: {},
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const loadingSpinner = page.getByTestId('loading-spinner');
    await expect(loadingSpinner).toBeVisible();

    // Test with no ID
    await page.goto('/platform/organizations');

    const noOrgMessage = page.getByText('Loading...');
    await expect(noOrgMessage).toBeVisible();
  });

  test('Handle Navigation Back to Organizations List', async ({ page }) => {
    await page.goto(`/platform/organizations/org-123`);

    const backButton = page.getByRole('button', { name: 'Back to Organizations' });
    await sentinel.click(backButton);

    await expect(page).toHaveURL('/platform');
  });

  test('Handle Empty Organization Data (Duplicate)', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: { ...mockEmptyOrgData, member_count: 0 },
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const memberCount = page.getByTestId('member-count');
    await expect(memberCount).toHaveText('0');

    const plan = page.getByTestId('org-plan');
    const status = page.getByTestId('org-status');

    await expect(plan).toHaveText('N/A');
    await expect(status).toHaveText('N/A');
  });

  test('Handle Invalid Plan or Status Input (Duplicate)', async ({ page }) => {
    await page.route('**/api/platform/organizations/*', async route => {
      route.fulfill({
        json: mockOrgData,
        status: 200
      });
    });

    await page.goto(`/platform/organizations/org-123`);

    const planInput = page.getByLabel('Plan');
    const statusInput = page.getByLabel('Subscription Status');
    const saveButton = page.getByRole('button', { name: 'Save' });

    // Test empty plan
    await sentinel.fill(planInput, '');
    await sentinel.click(saveButton);

    const planError = page.getByText('Plan is required');
    await expect(planError).toBeVisible();

    // Test invalid status
    await sentinel.fill(statusInput, 'invalid');
    await sentinel.click(saveButton);

    const statusError = page.getByText('Status