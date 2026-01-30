import { test, expect } from '@playwright/test';

test.describe('Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/settings');
  });

  test('should display settings page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('should display Site Identity section', async ({ page }) => {
    await expect(page.getByText('Site Identity')).toBeVisible();
    await expect(page.getByLabel(/site name/i)).toBeVisible();
    await expect(page.getByLabel(/tagline/i)).toBeVisible();
  });

  test('should display Site Address section', async ({ page }) => {
    await expect(page.getByText('Site Address')).toBeVisible();
    await expect(page.getByLabel(/site url/i)).toBeVisible();
  });

  test('should display Localization section', async ({ page }) => {
    await expect(page.getByText('Localization')).toBeVisible();
    await expect(page.getByLabel(/timezone/i)).toBeVisible();
    await expect(page.getByLabel(/date format/i)).toBeVisible();
  });

  test('should display Danger Zone section', async ({ page }) => {
    await expect(page.getByText('Danger Zone')).toBeVisible();
    await expect(page.getByRole('button', { name: /delete site/i })).toBeVisible();
  });

  test('should have Save Changes button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /save changes/i })).toBeVisible();
  });
});

test.describe('SEO Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/tools/seo');
  });

  test('should display SEO page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'SEO' })).toBeVisible();
  });

  test('should display tab navigation', async ({ page }) => {
    await expect(page.getByRole('tab', { name: /general/i })).toBeVisible();
    await expect(page.getByRole('tab', { name: /social/i })).toBeVisible();
    await expect(page.getByRole('tab', { name: /sitemap/i })).toBeVisible();
  });

  test('should display SEO health score', async ({ page }) => {
    await expect(page.getByText('SEO Health')).toBeVisible();
  });

  test('should show title template input', async ({ page }) => {
    await expect(page.getByLabel(/title template/i)).toBeVisible();
  });
});

test.describe('i18n Settings', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/i18n');
  });

  test('should display languages page', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Languages' })).toBeVisible();
  });

  test('should have Add Language button', async ({ page }) => {
    await expect(page.getByRole('button', { name: /add language/i })).toBeVisible();
  });

  test('should display configured languages', async ({ page }) => {
    // At least the default language should be visible
    await expect(page.getByText(/english/i)).toBeVisible();
  });

  test('should display translation progress', async ({ page }) => {
    await expect(page.getByText(/translation progress/i)).toBeVisible();
  });
});
