import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Bio Links | ZIRO Admin', () => {

  const DEFAULT_SITE_ID = 'default';
  const BIO_LINKS_API_BASE = 'http://localhost:3000/api/bio';

  test.use({
    storageState: 'auth.json',
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/bio-links');
    await page.waitForLoadState('networkidle');
  });

  test('Admin manages bio links', async ({ page }) => {
    // Acceptance Criteria 1: See list of bio links
    const linksList = page.getByTestId('bio-links-list');
    await expect(linksList).toBeVisible();

    // Acceptance Criteria 2: Add a new link
    await sentinel.click(page.getByRole('button', { name: 'Add Link' }));
    await sentinel.fill(page.getByLabel('Title'), 'Test Link');
    await sentinel.fill(page.getByLabel('URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify link appears in list
    await expect(page.getByText('Test Link')).toBeVisible();

    // Acceptance Criteria 3: Edit a link
    const editButton = page.getByRole('button', { name: 'Edit' }).nth(0);
    await sentinel.click(editButton);
    await sentinel.fill(page.getByLabel('Title'), 'Updated Test Link');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify title was updated
    await expect(page.getByText('Updated Test Link')).toBeVisible();

    // Acceptance Criteria 4: Delete a link
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Verify link is gone
    await expect(page.getByText('Test Link')).not.toBeVisible();

    // Acceptance Criteria 5: Toggle visibility
    await sentinel.click(page.getByRole('button', { name: 'Toggle' }));
    await expect(page.getByRole('button', { name: 'Toggle' })).toHaveAttribute('aria-label', 'Enable');

    // Acceptance Criteria 6: Handle errors during API operations
    // Mock API failure for create
    await page.route(`${BIO_LINKS_API_BASE}/admin/links`, (route) => {
      route.abort();
    });

    await sentinel.click(page.getByRole('button', { name: 'Add Link' }));
    await sentinel.fill(page.getByLabel('Title'), 'Broken Link');
    await sentinel.fill(page.getByLabel('URL'), 'https://broken.com');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify error toast appears
    await expect(page.getByText('Failed to create link')).toBeVisible();

    // Acceptance Criteria 7: Handle validation errors
    await sentinel.click(page.getByRole('button', { name: 'Add Link' }));
    await sentinel.fill(page.getByLabel('Title'), '');
    await sentinel.fill(page.getByLabel('URL'), 'https://valid.com');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify validation error appears
    await expect(page.getByText('Title is required')).toBeVisible();
  });

  test('View Analytics for Bio Links', async ({ page }) => {
    // Acceptance Criteria 1: See analytics data
    await sentinel.click(page.getByRole('tab', { name: 'Analytics' }));
    await expect(page.getByText('Clicks', { exact: true })).toBeVisible();

    // Acceptance Criteria 2: View detailed analytics for a link
    const analyticsTable = page.getByTestId('analytics-table');
    await expect(analyticsTable).toBeVisible();

    // Click on a link to view details
    const linkRow = analyticsTable.locator('tr').nth(0);
    await sentinel.click(linkRow);

    // Verify detailed analytics page
    await expect(page.getByText('Detailed Analytics')).toBeVisible();

    // Acceptance Criteria 3: Handle API failure
    await page.route(`${BIO_LINKS_API_BASE}/admin/analytics`, (route) => {
      route.abort();
    });

    await sentinel.click(page.getByRole('button', { name: 'Refresh' }));

    // Verify error message
    await expect(page.getByText('Failed to load analytics')).toBeVisible();

    // Acceptance Criteria 4: Handle "No data" edge case
    await page.route(`${BIO_LINKS_API_BASE}/admin/analytics`, (route) => {
      route.fulfill({
        json: { links: [] }
      });
    });

    await sentinel.click(page.getByRole('tab', { name: 'Analytics' }));
    await expect(page.getByText('No data available')).toBeVisible();
  });

  test('Auto-generate Bio Links', async ({ page }) => {
    // Acceptance Criteria 1: Auto-generate links
    await sentinel.click(page.getByRole('button', { name: 'Auto-Generate Links' }));
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    // Verify 3 new links are created
    const linksCount = await page.getByTestId('bio-links-list').count();
    await expect(linksCount).toBeGreaterThanOrEqual(3);

    // Acceptance Criteria 2: Don't replace existing links
    const existingLinks = await page.getByTestId('bio-links-list').count();
    await expect(existingLinks).toBeGreaterThanOrEqual(3);

    // Acceptance Criteria 3: Handle API failure
    await page.route(`${BIO_LINKS_API_BASE}/admin/auto-links`, (route) => {
      route.abort();
    });

    await sentinel.click(page.getByRole('button', { name: 'Auto-Generate Links' }));
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    // Verify error message
    await expect(page.getByText('Failed to auto-generate links')).toBeVisible();
  });

  test('Preview Bio Links Page', async ({ page }) => {
    // Acceptance Criteria 1: Open preview tab
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));

    // Verify new tab opens
    const [previewPage] = await Promise.all([
      page.context().waitForEvent('page'),
      page.waitForEvent('popup')
    ]);

    // Acceptance Criteria 2: Refresh to see latest data
    await previewPage.reload();

    // Acceptance Criteria 3: Handle preview failure
    await page.route(`${BIO_LINKS_API_BASE}/admin/preview`, (route) => {
      route.abort();
    });

    // Verify error message
    await expect(previewPage.getByText('Preview failed')).toBeVisible();

    // Acceptance Criteria 4: Handle "No links to preview" edge case
    await page.route(`${BIO_LINKS_API_BASE}/admin/links`, (route) => {
      route.fulfill({
        json: []
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Preview' }));
    await expect(previewPage.getByText('No links to preview')).toBeVisible();
  });

  test('Customize Link Appearance', async ({ page }) => {
    // Acceptance Criteria 1: Change icon
    const editButton = page.getByRole('button', { name: 'Edit' }).nth(0);
    await sentinel.click(editButton);

    await sentinel.fill(page.getByLabel('Icon'), 'fas fa-star');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify icon was saved
    await expect(page.getByText('fas fa-star')).toBeVisible();

    // Acceptance Criteria 2: Change sort order
    await sentinel.fill(page.getByLabel('Sort Order'), '2');
    await sentinel.click(page.getByRole('button', { name: 'Save' });

    // Acceptance Criteria 3: Handle invalid sort order
    await sentinel.fill(page.getByLabel('Sort Order'), '0');
    await sentinel.click(page.getByRole('button', { name: 'Save' });

    // Verify warning message
    await expect(page.getByText('Sort order must be at least 1')).toBeVisible();

    // Acceptance Criteria 4: Handle invalid icon
    await sentinel.fill(page.getByLabel('Icon'), 'invalid-icon');
    await sentinel.click(page.getByRole('button', { name: 'Save' });

    // Verify validation error
    await expect(page.getByText('Invalid icon')).toBeVisible();
  });

  test('Toggle Link Visibility', async ({ page }) => {
    // Acceptance Criteria 1: Toggle visibility
    const toggleButton = page.getByRole('button', { name: 'Toggle' }).nth(0);
    await sentinel.click(toggleButton);

    // Verify toggle state changed
    await expect(toggleButton).toHaveAttribute('aria-label', 'Enable');

    // Acceptance Criteria 2: Toggle again to disable
    await sentinel.click(toggleButton);
    await expect(toggleButton).toHaveAttribute('aria-label', 'Disable');

    // Acceptance Criteria 3: Handle API failure
    await page.route(`${BIO_LINKS_API_BASE}/admin/links/:id`, (route) => {
      route.abort();
    });

    await sentinel.click(toggleButton);
    await expect(page.getByText('Failed to toggle link')).toBeVisible();
  });

  test('View Link Performance', async ({ page }) => {
    // Acceptance Criteria 1: Hover to see click count
    const linkItem = page.getByTestId('bio-link-item').nth(0);
    await sentinel.hover(linkItem);

    // Verify click count appears
    await expect(linkItem.getByText('0 clicks')).toBeVisible();

    // Acceptance Criteria 2: View detailed performance
    await sentinel.click(linkItem);

    // Verify performance metrics
    await expect(page.getByText('Performance Metrics')).toBeVisible();

    // Acceptance Criteria 3: Handle "No data" edge case
    await page.route(`${BIO_LINKS_API_BASE}/admin/analytics`, (route) => {
      route.fulfill({
        json: { links: [{ id: '1', clicks: 0 }] }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Refresh' }));

    // Verify "0 clicks" message
    await expect(page.getByText('0 clicks')).toBeVisible();
  });
});