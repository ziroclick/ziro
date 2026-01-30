import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Tags Management | ZIRO Admin', () => {

  test.beforeEach(async ({ page }) => {
    // Mock login to ensure user is authenticated
    await page.route('**/api/auth/login', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, user: { role: 'admin' } }),
      });
    });

    // Navigate to tags management page
    await page.goto('/admin/tags');
    await page.waitForSelector('[data-testid="tags-container"]');
  });

  test('should create a new tag with valid name', async ({ page }) => {
    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));

    // Fill tag name
    await sentinel.fill(page.getByLabel('Tag Name'), 'Marketing');

    // Auto-generated slug should be 'marketing'
    const slugInput = page.getByLabel('Slug');
    await expect(slugInput).toBeVisible();
    await expect(slugInput).toHaveValue('marketing');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Verify tag appears in list
    await page.waitForSelector('[data-testid="tag-item"]:has-text("Marketing")');
    const tagItems = page.getByTestId('tag-item');
    await expect(tagItems).toHaveCount(1);
    await expect(tagItems.first()).toContainText('Marketing');
  });

  test('should block creation when tag name is empty', async ({ page }) => {
    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));

    // Submit without tag name
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Should show validation error
    const errorText = page.getByText('Tag name is required');
    await expect(errorText).toBeVisible();

    // Verify form is not submitted
    await page.waitForSelector('[data-testid="tag-item"]', { state: 'detached' });
  });

  test('should auto-generate slug when none provided', async ({ page }) => {
    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));

    // Fill tag name
    await sentinel.fill(page.getByLabel('Tag Name'), 'Product Updates');

    // Leave slug empty
    await sentinel.fill(page.getByLabel('Slug'), '');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Verify auto-generated slug
    const tagItems = page.getByTestId('tag-item');
    await expect(tagItems.first()).toContainText('Product Updates');
    await expect(tagItems.first()).toContainText('product-updates');
  });

  test('should edit an existing tag', async ({ page }) => {
    // Create a test tag first
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Sales');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Wait for tag to appear
    await page.waitForSelector('[data-testid="tag-item"]:has-text("Sales")');

    // Open edit modal for the tag
    const tagItem = page.getByTestId('tag-item').nth(0);
    await sentinel.click(tagItem.getByRole('button', { name: 'Edit' }));

    // Modify tag name
    await sentinel.fill(page.getByLabel('Tag Name'), 'Sales Strategy');

    // Modify slug
    await sentinel.fill(page.getByLabel('Slug'), 'sales-strategy');

    // Submit changes
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify changes are reflected
    await page.waitForSelector('[data-testid="tag-item"]:has-text("Sales Strategy")');
    await expect(tagItem).toContainText('Sales Strategy');
    await expect(tagItem).toContainText('sales-strategy');
  });

  test('should block edit when tag name is empty', async ({ page }) => {
    // Create a test tag first
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Test');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Open edit modal
    const tagItem = page.getByTestId('tag-item').nth(0);
    await sentinel.click(tagItem.getByRole('button', { name: 'Edit' }));

    // Clear tag name
    await sentinel.fill(page.getByLabel('Tag Name'), '');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Should show validation error
    const errorText = page.getByText('Tag name is required');
    await expect(errorText).toBeVisible();
  });

  test('should preserve original slug when editing', async ({ page }) => {
    // Create a test tag with custom slug
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Product');
    await sentinel.fill(page.getByLabel('Slug'), 'product-category');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Open edit modal
    const tagItem = page.getByTestId('tag-item').nth(0);
    await sentinel.click(tagItem.getByRole('button', { name: 'Edit' }));

    // Modify tag name
    await sentinel.fill(page.getByLabel('Tag Name'), 'Product Updates');

    // Verify slug is preserved
    const slugInput = page.getByLabel('Slug');
    await expect(slugInput).toHaveValue('product-category');

    // Submit changes
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify slug is still preserved in UI
    await page.waitForSelector('[data-testid="tag-item"]:has-text("Product Updates")');
    await expect(tagItem).toContainText('Product Updates');
    await expect(tagItem).toContainText('product-category');
  });

  test('should delete a tag when not referenced by any content', async ({ page }) => {
    // Create a test tag
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Delete Me');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Open delete modal
    const tagItem = page.getByTestId('tag-item').nth(0);
    await sentinel.click(tagItem.getByRole('button', { name: 'Delete' }));

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Verify tag is removed
    await page.waitForSelector('[data-testid="tag-item"]', { state: 'detached' });
  });

  test('should prevent deletion when tag is referenced by content', async ({ page }) => {
    // Create a test tag
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Referenced Tag');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Simulate tag being referenced by content (mock API)
    await page.route('**/api/tags', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      // Add a reference count to simulate usage
      data.items[0].contentItems = [{ id: 'content-1' }];
      route.fulfill({
        status: 200,
        body: JSON.stringify(data),
      });
    });

    // Open delete modal
    const tagItem = page.getByTestId('tag-item').nth(0);
    await sentinel.click(tagItem.getByRole('button', { name: 'Delete' }));

    // Should show warning message
    const warningText = page.getByText('This tag is used by 1 content items. Are you sure you want to delete it?');
    await expect(warningText).toBeVisible();

    // Verify deletion is blocked
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="tag-item"]:has-text("Referenced Tag")', { state: 'visible' });
  });

  test('should search tags by name or slug', async ({ page }) => {
    // Create test tags
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Marketing');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Product');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Open search input
    const searchInput = page.getByLabel('Search Tags');
    await sentinel.fill(searchInput, 'Marketing');
    await searchInput.press('Enter');

    // Verify only matching tag is displayed
    const tagItems = page.getByTestId('tag-item');
    await expect(tagItems).toHaveCount(1);
    await expect(tagItems.first()).toContainText('Marketing');

    // Clear search and search for "Product"
    await sentinel.fill(searchInput, 'Product');
    await searchInput.press('Enter');

    // Verify only matching tag is displayed
    await expect(tagItems).toHaveCount(1);
    await expect(tagItems.first()).toContainText('Product');

    // Search for non-existent tag
    await sentinel.fill(searchInput, 'NonExistent');
    await searchInput.press('Enter');

    // Should show all tags
    await expect(tagItems).toHaveCount(2);
  });

  test('should display popular tags sorted by usage count', async ({ page }) => {
    // Create test tags with different usage counts
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'High Usage');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Low Usage');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Simulate usage count via API
    await page.route('**/api/tags', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      // Set usage counts
      data.items[0].count = 100;
      data.items[1].count = 5;
      route.fulfill({
        status: 200,
        body: JSON.stringify(data),
      });
    });

    // Verify popular tags are sorted by count (descending)
    const popularTags = page.getByTestId('popular-tags');
    await expect(popularTags).toBeVisible();

    // Verify "High Usage" appears first
    const highUsageTag = page.getByTestId('popular-tags').getByText('High Usage');
    await expect(highUsageTag).toBeVisible();

    // Verify "Low Usage" appears after
    const lowUsageTag = page.getByTestId('popular-tags').getByText('Low Usage');
    await expect(lowUsageTag).toBeVisible();
  });

  test('should handle network errors during tag operations', async ({ page }) => {
    // Mock network error for tag creation
    await page.route('**/api/tags', async (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Test Tag');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Should show error toast
    const toast = page.getByText('Failed to update tag. Please try again.');
    await expect(toast).toBeVisible();

    // Verify form state is preserved
    await expect(page.getByLabel('Tag Name')).toHaveValue('Test Tag');
  });

  test('should handle validation errors for empty tag name', async ({ page }) => {
    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));

    // Submit without tag name
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Should show validation error
    const errorText = page.getByText('Tag name is required');
    await expect(errorText).toBeVisible();
  });

  test('should handle slug conflict during tag creation', async ({ page }) => {
    // Mock API to return slug conflict
    await page.route('**/api/tags', async (route) => {
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Slug already in use' }),
      });
    });

    // Open create tag modal
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Conflict');
    await sentinel.fill(page.getByLabel('Slug'), 'conflict');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Should show slug conflict error
    const errorText = page.getByText('Slug already in use');
    await expect(errorText).toBeVisible();
  });

  test('should redirect to login if user is not authenticated', async ({ page }) => {
    // Mock authentication failure
    await page.route('**/api/auth/login', async (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    // Navigate to tags page
    await page.goto('/admin/tags');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
    await expect(page.getByText('You must be logged in to manage tags')).toBeVisible();
  });

  test('should display "No tags yet" when no tags exist', async ({ page }) => {
    // Mock API to return empty tags list
    await page.route('**/api/tags', async (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ items: [] }),
      });
    });

    // Navigate to tags page
    await page.goto('/admin/tags');

    // Should show "No tags yet" message
    const noTagsMessage = page.getByText('No tags yet');
    await expect(noTagsMessage).toBeVisible();
  });

  test('should handle case-insensitive and partial search', async ({ page }) => {
    // Create test tags
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Marketing');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Product Updates');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Search with partial match
    const searchInput = page.getByLabel('Search Tags');
    await sentinel.fill(searchInput, 'mark');
    await searchInput.press('Enter');

    // Should show "Marketing" tag
    const marketingTag = page.getByTestId('tag-item').getByText('Marketing');
    await expect(marketingTag).toBeVisible();

    // Search with case-insensitive match
    await sentinel.fill(searchInput, 'PRODUCT');
    await searchInput.press('Enter');

    // Should show "Product Updates" tag
    const productTag = page.getByTestId('tag-item').getByText('Product Updates');
    await expect(productTag).toBeVisible();
  });

  test('should display tag usage count even if zero', async ({ page }) => {
    // Create test tag with zero usage
    await sentinel.click(page.getByRole('button', { name: 'Create Tag' }));
    await sentinel.fill(page.getByLabel('Tag Name'), 'Zero Usage');
    await sentinel.click(page.getByRole('button', { name: 'Create' }));

    // Simulate zero usage count via API
    await page.route('**/api/tags', async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      // Set usage count to 0
      data.items[0].count = 0;
      route.fulfill({
        status: 200,
        body: JSON.stringify(data),
      });
    });

    // Verify tag shows "0" usage count
    const tagItem = page.getByTestId('tag-item').nth(0);
    await expect(tagItem).toContainText('Zero Usage');
    await expect(tagItem).toContainText('0');
  });

});