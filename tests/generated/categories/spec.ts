import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Categories Management | ZIRO Admin', () => {

  test.use({ storageState: 'auth.json' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/categories');
    await page.waitForLoadState('networkidle');
  });

  test('should create a new category with valid data', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Add Category' }));

    await sentinel.fill(page.getByLabel('Category Name'), 'Electronics');
    await sentinel.fill(page.getByLabel('Description'), 'All electronic devices');
    
    // Select a parent category if available
    const parentCategory = page.getByLabel('Parent Category').getByLabel('Select a parent');
    if (await parentCategory.isVisible()) {
      await sentinel.click(parentCategory.locator('option', { text: 'Home' }));
    }

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify category is created
    await page.waitForSelector('[data-testid="category-name"]:contains("Electronics")');
    const createdCategory = page.getByTestId('category-name').textContent();
    expect(createdCategory).toContain('Electronics');
  });

  test('should not create category with empty name', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Add Category' }));

    await sentinel.fill(page.getByLabel('Category Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate error message
    const errorMessage = page.getByText('Category name is required.');
    await expect(errorMessage).toBeVisible();
  });

  test('should edit an existing category', async ({ page }) => {
    // Assume we have a category named "Books" to edit
    const bookCategory = page.getByTestId('category-name').filter({ hasText: 'Books' });
    await sentinel.click(bookCategory.locator('button', { hasText: 'Edit' }));

    await sentinel.fill(page.getByLabel('Category Name'), 'Updated Books');
    await sentinel.fill(page.getByLabel('Description'), 'Updated description for Books');

    // Change parent if applicable
    const parentSelect = page.getByLabel('Parent Category');
    if (await parentSelect.isVisible()) {
      await sentinel.click(parentSelect.locator('option', { text: 'Education' }));
    }

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify changes are saved
    await page.waitForSelector('[data-testid="category-name"]:contains("Updated Books")');
    const updatedName = page.getByTestId('category-name').textContent();
    expect(updatedName).toContain('Updated Books');
  });

  test('should not edit category with empty name', async ({ page }) => {
    // Assume we have a category named "Books" to edit
    const bookCategory = page.getByTestId('category-name').filter({ hasText: 'Books' });
    await sentinel.click(bookCategory.locator('button', { hasText: 'Edit' }));

    await sentinel.fill(page.getByLabel('Category Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate error message
    const errorMessage = page.getByText('Category name is required.');
    await expect(errorMessage).toBeVisible();
  });

  test('should delete a category without children', async ({ page }) => {
    // Assume we have a top-level category named "Sports" to delete
    const sportsCategory = page.getByTestId('category-name').filter({ hasText: 'Sports' });
    await sentinel.click(sportsCategory.locator('button', { hasText: 'Delete' }));

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Yes' }));

    // Verify category is removed
    await page.waitForSelector('[data-testid="category-name"]:contains("Sports")', { state: 'detached' });
  });

  test('should prevent deleting a category with children', async ({ page }) => {
    // Assume we have a category named "Games" with children
    const gamesCategory = page.getByTestId('category-name').filter({ hasText: 'Games' });
    await sentinel.click(gamesCategory.locator('button', { hasText: 'Delete' }));

    // Validate error message
    const errorMessage = page.getByText('Cannot delete. This category has children. Please move or delete children first.');
    await expect(errorMessage).toBeVisible();

    // Cancel deletion
    await sentinel.click(page.getByRole('button', { name: 'No' }));
  });

  test('should display category hierarchy with indentation', async ({ page }) => {
    // Verify categories are displayed with indentation based on hierarchy
    const topLevel = page.getByTestId('category-name').filter({ hasText: 'Home' });
    const child = page.getByTestId('category-name').filter({ hasText: 'Electronics' });

    // Verify indentation
    await expect(topLevel).toBeVisible();
    await expect(child).toBeVisible();
    await expect(child).toHaveCSS('padding-left', '20px'); // or whatever indentation is applied
  });

  test('should expand category to show children', async ({ page }) => {
    // Assume we have a category with children
    const parentCategory = page.getByTestId('category-name').filter({ hasText: 'Home' });
    await sentinel.click(parentCategory.locator('button', { hasText: 'ChevronRight' }));

    // Verify children are displayed
    const children = page.getByTestId('category-name').filter({ hasText: 'Electronics' });
    await expect(children).toBeVisible();
  });

  test('should handle network error during category creation', async ({ page }) => {
    // Mock network error for POST /api/categories
    await page.route('**/api/categories', (route) => {
      route.abort('network error');
    });

    await sentinel.click(page.getByRole('button', { name: 'Add Category' }));
    await sentinel.fill(page.getByLabel('Category Name'), 'Test Category');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate toast message
    const toast = page.getByText('Network error. Please try again.');
    await expect(toast).toBeVisible();
  });

  test('should handle validation error for empty category name', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Add Category' }));
    await sentinel.fill(page.getByLabel('Category Name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate error message
    const errorMessage = page.getByText('Category name is required.');
    await expect(errorMessage).toBeVisible();
  });

  test('should handle server error during category deletion', async ({ page }) => {
    // Mock server error for DELETE /api/categories/:id
    await page.route('**/api/categories/:id', (route) => {
      route.abort('server error');
    });

    // Assume we have a category to delete
    const categoryToDelete = page.getByTestId('category-name').filter({ hasText: 'Test Category' });
    await sentinel.click(categoryToDelete.locator('button', { hasText: 'Delete' }));
    await sentinel.click(page.getByRole('button', { name: 'Yes' }));

    // Validate toast message
    const toast = page.getByText('Server error. Please try again later.');
    await expect(toast).toBeVisible();
  });

  test('should handle slug conflict during category creation', async ({ page }) => {
    // Mock slug conflict response
    await page.route('**/api/categories', (route) => {
      route.fulfill({
        status: 409,
        json: { error: 'Slug already exists. Please choose a different one.' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Add Category' }));
    await sentinel.fill(page.getByLabel('Category Name'), 'Test Category');
    await sentinel.fill(page.getByLabel('Slug'), 'test-category');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Validate error message
    const errorMessage = page.getByText('Slug already exists. Please choose a different one.');
    await expect(errorMessage).toBeVisible();
  });

  test('should handle unauthorized access', async ({ page }) => {
    // Simulate unauthorized access
    await page.route('**/*', (route) => {
      if (route.request().url().includes('/admin/categories')) {
        route.abort('unauthorized');
      }
    });

    await page.goto('/admin/categories');
    const unauthorizedMessage = page.getByText('Unauthorized');
    await expect(unauthorizedMessage).toBeVisible();
  });

});