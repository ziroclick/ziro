import { test, expect } from '@playwright/test';

test.describe('Posts Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/posts');
  });

  test('should display posts list page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible();
    await expect(page.getByRole('link', { name: /new post/i })).toBeVisible();
  });

  test('should display status filter tabs', async ({ page }) => {
    await expect(page.getByRole('button', { name: /all/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /published/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /draft/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /trash/i })).toBeVisible();
  });

  test('should have search input', async ({ page }) => {
    await expect(page.getByPlaceholder(/search/i)).toBeVisible();
  });

  test('should display posts table', async ({ page }) => {
    await expect(page.locator('table')).toBeVisible();
    await expect(page.getByText('Title')).toBeVisible();
    await expect(page.getByText('Status')).toBeVisible();
    await expect(page.getByText('Author')).toBeVisible();
  });

  test('should allow bulk selection', async ({ page }) => {
    const selectAllCheckbox = page.locator('thead input[type="checkbox"]');
    await expect(selectAllCheckbox).toBeVisible();
  });

  test('clicking New Post should open editor', async ({ page }) => {
    await page.getByRole('link', { name: /new post/i }).click();
    await expect(page).toHaveURL('/posts/new');
  });
});

test.describe('Post Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/posts/new');
  });

  test('should display editor page', async ({ page }) => {
    await expect(page.getByPlaceholder('Post title')).toBeVisible();
    await expect(page.getByPlaceholder(/start writing/i)).toBeVisible();
  });

  test('should display editor toolbar', async ({ page }) => {
    // Toolbar buttons
    await expect(page.getByTitle('Bold')).toBeVisible();
    await expect(page.getByTitle('Italic')).toBeVisible();
    await expect(page.getByTitle('Link')).toBeVisible();
    await expect(page.getByTitle('Bullet List')).toBeVisible();
  });

  test('should display sidebar with settings', async ({ page }) => {
    await expect(page.getByText('Publish')).toBeVisible();
    await expect(page.getByText('Featured Image')).toBeVisible();
    await expect(page.getByText('Category')).toBeVisible();
    await expect(page.getByText('Tags')).toBeVisible();
    await expect(page.getByText('SEO')).toBeVisible();
    await expect(page.getByText('Languages')).toBeVisible();
  });

  test('should allow status change', async ({ page }) => {
    const statusSelect = page.locator('select').first();
    await statusSelect.selectOption('published');
    await expect(statusSelect).toHaveValue('published');
  });

  test('should allow adding tags', async ({ page }) => {
    await page.getByPlaceholder('Add tag').fill('test-tag');
    await page.getByRole('button', { name: 'Add' }).click();
    await expect(page.getByText('test-tag')).toBeVisible();
  });

  test('should have save button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /save/i })).toBeVisible();
  });

  test('should have preview button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /preview/i })).toBeVisible();
  });

  test('should have back link', async ({ page }) => {
    await expect(page.getByRole('link', { name: /back to posts/i })).toBeVisible();
  });
});
