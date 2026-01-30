import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Catalog Management', () => {

  test('should load catalog items with stats and filters', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Verify loading state
    await expect(page.getByText('Loading...')).toBeVisible();

    // Wait for items to load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Verify stats are displayed
    await expect(page.getByText(/Total Items: \d+/)).toBeVisible();
    await expect(page.getByText(/Services: \d+/)).toBeVisible();
    await expect(page.getByText(/Products: \d+/)).toBeVisible();
    await expect(page.getByText(/Categories: \d+/)).toBeVisible();

    // Verify filters are present
    await expect(page.getByLabel('Search')).toBeVisible();
    await expect(page.getByLabel('Filter by type')).toBeVisible();
    await expect(page.getByLabel('Filter by category')).toBeVisible();
    await expect(page.getByText('Next')).toBeVisible();
  });

  test('should filter items by search term and reset to page 1', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Enter search term
    await sentinel.fill(page.getByLabel('Search'), 'search term');

    // Verify search is triggered
    await expect(page.getByText('search term')).toBeVisible();

    // Verify pagination resets to page 1
    await expect(page.getByText('Page 1 of')).toBeVisible();
  });

  test('should filter items by type: service', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Select service filter
    await sentinel.click(page.getByLabel('Filter by type').getByLabel('service'));

    // Verify only service items are displayed
    await expect(page.getByText('service')).toHaveCount(1);
    await expect(page.getByText('product')).toHaveCount(0);
  });

  test('should filter items by type: product', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Select product filter
    await sentinel.click(page.getByLabel('Filter by type').getByLabel('product'));

    // Verify only product items are displayed
    await expect(page.getByText('product')).toHaveCount(1);
    await expect(page.getByText('service')).toHaveCount(0);
  });

  test('should filter items by category', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Select a category
    const category = await page.getByLabel('Filter by category').getByText('Electronics');
    await sentinel.click(category);

    // Verify items are filtered by category
    await expect(page.getByText('Electronics')).toBeVisible();
    await expect(page.getByText('Furniture')).not.toBeVisible();
  });

  test('should navigate to next page of catalog items', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click next page
    await sentinel.click(page.getByText('Next'));

    // Verify next page is loaded
    await expect(page.getByText('Page 2 of')).toBeVisible();
    await expect(page.getByTestId('catalog-item-card')).toHaveCount(12);
  });

  test('should display error toast if API fails to load items', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Mock API failure
    await page.route('**/catalog/items*', (route) => {
      route.abort();
    });

    // Verify error toast appears
    await expect(page.getByText('Failed to load catalog')).toBeVisible();

    // Verify UI remains in loading state
    await expect(page.getByText('Loading...')).toBeVisible();
  });

  test('should display "No items found" message if filters don\'t match any items', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Apply filters that won't match any items
    await sentinel.fill(page.getByLabel('Search'), 'nonexistent');
    await sentinel.click(page.getByLabel('Filter by type').getByLabel('service'));
    await sentinel.click(page.getByLabel('Filter by category').getByText('Nonexistent Category'));

    // Verify "No items found" message
    await expect(page.getByText('No items found')).toBeVisible();
    await expect(page.getByText('Try adjusting your filters')).toBeVisible();
  });

  test('should navigate to create new catalog item page', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click "Create" button
    await sentinel.click(page.getByText('Create'));

    // Verify navigation to new item page
    await expect(page).toHaveURL('/catalog/new');
  });

  test('should display access denied if user lacks permissions to create', async ({ page }) => {
    // Mock user without permissions
    await page.route('**/api/user/permissions*', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access denied' }
      });
    });

    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click "Create" button
    await sentinel.click(page.getByText('Create'));

    // Verify access denied message
    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  test('should display "Create" button prominently if no items exist', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Mock empty catalog
    await page.route('**/catalog/items*', (route) => {
      route.fulfill({
        json: []
      });
    });

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Verify "Create" button is visible with tooltip
    await expect(page.getByText('Create').getByLabel('Add your first item')).toBeVisible();
  });

  test('should show confirmation modal before archiving catalog item', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Verify confirmation modal is shown
    await expect(page.getByText('Are you sure you want to archive this item?')).toBeVisible();
  });

  test('should archive item and show success toast on confirmation', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Confirm archive action
    await sentinel.click(page.getByText('Yes, archive it'));

    // Verify success toast
    await expect(page.getByText('Item archived successfully')).toBeVisible();
  });

  test('should keep item unchanged if archive action is cancelled', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Cancel archive action
    await sentinel.click(page.getByText('Cancel'));

    // Verify item remains unchanged
    await expect(page.getByTestId('catalog-item-card')).toBeVisible();
  });

  test('should display error toast if API fails to archive item', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Mock API failure for archive
    await page.route('**/catalog/items/*', (route) => {
      route.abort();
    });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Confirm archive action
    await sentinel.click(page.getByText('Yes, archive it'));

    // Verify error toast
    await expect(page.getByText('Failed to archive item')).toBeVisible();
  });

  test('should display "Item is already archived" message if item is already archived', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Mock item as already archived
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        json: { status: 'archived' }
      });
    });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Verify "Item is already archived" message
    await expect(page.getByText('Item is already archived')).toBeVisible();
  });

  test('should handle network error gracefully', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Mock network error
    await page.route('**/catalog/items*', (route) => {
      route.abort();
    });

    // Verify error toast appears
    await expect(page.getByText('Failed to load catalog')).toBeVisible();

    // Verify UI remains in loading state
    await expect(page.getByText('Loading...')).toBeVisible();
  });

  test('should handle validation error during item creation', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Click "Create" button
    await sentinel.click(page.getByText('Create'));

    // Fill required fields
    await sentinel.fill(page.getByLabel('Name'), 'Test Item');
    await sentinel.fill(page.getByLabel('Description'), 'Test Description');

    // Submit form without required field
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify validation error
    await expect(page.getByText('Name is required')).toBeVisible();
  });

  test('should handle auth error when attempting to archive', async ({ page }) => {
    // Mock user without permissions
    await page.route('**/api/user/permissions*', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access denied' }
      });
    });

    await sentinel.goto(page, '/catalog');

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Click Archive button on first item
    await sentinel.click(page.getByTestId('catalog-item-card').getByRole('button', { name: 'Archive' }));

    // Verify access denied message
    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  test('should handle 404/Resource Not Found when accessing non-existent item', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Mock 404 for item
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Item not found' }
      });
    });

    // Try to access non-existent item
    await page.goto('/catalog/items/9999');

    // Verify "Item not found" message
    await expect(page.getByText('Item not found')).toBeVisible();
  });

  test('should display empty state if no items exist', async ({ page }) => {
    await sentinel.goto(page, '/catalog');

    // Mock empty catalog
    await page.route('**/catalog/items*', (route) => {
      route.fulfill({
        json: []
      });
    });

    // Wait for initial load
    await page.waitForSelector('[data-testid="catalog-item-card"]', { state: 'visible', timeout: 10000 });

    // Verify empty state message
    await expect(page.getByText('No items yet')).toBeVisible();
    await expect(page.getByText('Add your first service or product to get started')).toBeVisible();
  });
});