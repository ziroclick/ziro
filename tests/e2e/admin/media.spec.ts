import { test, expect } from '@playwright/test';

test.describe('Media Library', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/media');
  });

  test('should display media library page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Media' })).toBeVisible();
    await expect(page.getByRole('button', { name: /upload/i })).toBeVisible();
  });

  test('should have view toggle (grid/list)', async ({ page }) => {
    await expect(page.getByTitle(/grid view/i)).toBeVisible();
    await expect(page.getByTitle(/list view/i)).toBeVisible();
  });

  test('should display drag and drop zone', async ({ page }) => {
    await expect(page.getByText(/drop files/i)).toBeVisible();
  });

  test('should have type filter dropdown', async ({ page }) => {
    await expect(page.getByText('All Types')).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.getByPlaceholder(/search/i)).toBeVisible();
  });

  test('should display storage usage', async ({ page }) => {
    await expect(page.getByText(/storage/i)).toBeVisible();
  });
});
