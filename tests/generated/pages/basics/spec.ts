import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Pages (Basics) | ZIRO Admin', () => {

  test('Use Case 3: Search and Filter Pages', async ({ page }) => {
    // Setup: Ensure some pages exist
    await page.goto('/admin/pages');
    await page.waitForSelector('[data-testid="pages-list"]');

    // Search by title
    await sentinel.fill(page.getByLabel('Search pages'), 'Home');
    await sentinel.pressEnter(page.getByLabel('Search pages'));
    await page.waitForSelector('[data-testid="page-item"]:has-text("Home")');

    // Search by slug
    await sentinel.fill(page.getByLabel('Search pages'), 'about');
    await sentinel.pressEnter(page.getByLabel('Search pages'));
    await page.waitForSelector('[data-testid="page-item"]:has-text("about")');

    // Search by content
    await sentinel.fill(page.getByLabel('Search pages'), 'Welcome');
    await sentinel.pressEnter(page.getByLabel('Search pages'));
    await page.waitForSelector('[data-testid="page-item"]:has-text("Welcome")');

    // No results found
    await sentinel.fill(page.getByLabel('Search pages'), 'nonexistent');
    await sentinel.pressEnter(page.getByLabel('Search pages'));
    await page.waitForSelector('[data-testid="no-results-message"]');
    await expect(page.getByText('No pages found matching your search.')).toBeVisible();

    // Clear search
    await sentinel.fill(page.getByLabel('Search pages'), '');
    await sentinel.pressEnter(page.getByLabel('Search pages'));
    await page.waitForSelector('[data-testid="pages-list"] > :nth-match([data-testid="page-item"], 1)');
  });

  test('Use Case 4: Delete Pages', async ({ page }) => {
    // Setup: Ensure a page exists
    await page.goto('/admin/pages');
    await page.waitForSelector('[data-testid="pages-list"]');

    // Get first page
    const firstPage = page.getByTestId('page-item').nth(0);
    const pageId = await firstPage.getAttribute('data-page-id');

    // Click Delete
    await sentinel.click(firstPage.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="delete-confirmation-modal"]');

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Check success
    await page.waitForSelector('[data-testid="delete-success-toast"]');
    await expect(page.getByText('Page deleted successfully')).toBeVisible();

    // Simulate failure
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to delete page' }
      });
    });

    // Attempt to delete again
    await sentinel.click(firstPage.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="delete-confirmation-modal"]');
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Check toast
    await page.waitForSelector('[data-testid="error-toast"]');
    await expect(page.getByText('Failed to delete page. Please try again.')).toBeVisible();

    // Test referenced page warning
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        json: {
          id: 'page-123',
          isReferenced: true,
          references: [
            { type: 'blog_post', id: 'post-456' }
          ]
        }
      });
    });

    // Attempt to delete a referenced page
    await sentinel.click(firstPage.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="delete-confirmation-modal"]');
    await expect(page.getByText('This page is referenced elsewhere. Are you sure you want to delete it?')).toBeVisible();
  });

  test('Use Case 5: View and Navigate to Page Editor', async ({ page }) => {
    // Setup: Ensure a page exists
    await page.goto('/admin/pages');
    await page.waitForSelector('[data-testid="pages-list"]');

    // Get first page
    const firstPage = page.getByTestId('page-item').nth(0);
    const pageId = await firstPage.getAttribute('data-page-id');

    // Click Edit
    await sentinel.click(firstPage.getByRole('button', { name: 'Edit' }));

    // Should navigate to editor
    await page.waitForURL(/\/pages\/\w+$/);
    await expect(page).toHaveURL(`/pages/${pageId}`);

    // Test invalid page ID
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Page not found' }
      });
    });

    // Navigate to non-existent page
    await page.goto(`/pages/${pageId}`);
    await page.waitForSelector('[data-testid="not-found-error"]');
    await expect(page.getByText('Page not found')).toBeVisible();

    // Test locked page
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        json: {
          id: 'locked-page-123',
          isLocked: true
        }
      });
    });

    // Navigate to locked page
    await page.goto(`/pages/locked-page-123`);
    await page.waitForSelector('[data-testid="locked-page-message"]');
    await expect(page.getByText('This page is currently locked for editing.')).toBeVisible();
  });

  test('Use Case 8: View Page Details', async ({ page }) => {
    // Setup: Ensure a page exists
    await page.goto('/admin/pages');
    await page.waitForSelector('[data-testid="pages-list"]');

    // Get first page
    const firstPage = page.getByTestId('page-item').nth(0);
    const pageId = await firstPage.getAttribute('data-page-id');

    // Click on page to view details
    await sentinel.click(firstPage);

    // Should navigate to details view
    await page.waitForURL(/\/pages\/\w+$/);
    await expect(page).toHaveURL(`/pages/${pageId}`);

    // Test draft page
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        json: {
          id: 'draft-page-123',
          isDraft: true
        }
      });
    });

    // Navigate to draft page
    await page.goto(`/pages/draft-page-123`);
    await page.waitForSelector('[data-testid="draft-label"]');
    await expect(page.getByText('Draft')).toBeVisible();
    await expect(page.getByRole('img', { name: 'warning' })).toBeVisible();

    // Test 404
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Page not found' }
      });
    });

    // Navigate to non-existent page
    await page.goto(`/pages/nonexistent`);
    await page.waitForSelector('[data-testid="not-found-error"]');
    await expect(page.getByText('Page not found')).toBeVisible();
  });
});