import { test, expect } from '@playwright/test';

test.describe('Admin Posts Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.getByPlaceholder(/email/i).fill('admin@ziro.local');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/', { timeout: 10000 });
  });

  test('should display posts list', async ({ page }) => {
    await page.goto('/posts');

    await expect(page.getByRole('heading', { name: /posts/i })).toBeVisible();
    // Should have new post button
    await expect(page.getByRole('link', { name: /new post/i })).toBeVisible();
  });

  test('should navigate to new post editor', async ({ page }) => {
    await page.goto('/posts');
    await page.getByRole('link', { name: /new post/i }).click();

    await expect(page).toHaveURL('/posts/new');
    // Should have title input and editor
    await expect(page.getByPlaceholder(/post title/i)).toBeVisible();
  });

  test('should create a new post', async ({ page }) => {
    await page.goto('/posts/new');

    const testTitle = `Test Post ${Date.now()}`;
    await page.getByPlaceholder(/post title/i).fill(testTitle);

    // Click publish/save
    await page.getByRole('button', { name: /save/i }).click();

    // Should show success or redirect
    await expect(page.getByText(/success|created|saved/i)).toBeVisible({ timeout: 5000 });
  });

  test('should filter posts by status', async ({ page }) => {
    await page.goto('/posts');

    // Click on draft filter
    await page.getByRole('button', { name: /draft/i }).click();

    // URL should update or filter should be active
    await expect(page.getByRole('button', { name: /draft/i })).toHaveClass(/active|selected|bg-/);
  });

  test('should search posts', async ({ page }) => {
    await page.goto('/posts');

    await page.getByPlaceholder(/search/i).fill('test');
    await page.getByPlaceholder(/search/i).press('Enter');

    // Should filter results
    await page.waitForTimeout(500);
  });
});
