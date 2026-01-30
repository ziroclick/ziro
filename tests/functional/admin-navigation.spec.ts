import { test, expect } from '@playwright/test';

test.describe('Admin Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login');
    await page.getByPlaceholder(/email/i).fill('admin@ziro.local');
    await page.getByPlaceholder(/password/i).fill('admin123');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL('/', { timeout: 10000 });
  });

  test('should navigate to all admin sections', async ({ page }) => {
    const sections = [
      { link: /posts/i, heading: /posts/i },
      { link: /pages/i, heading: /pages/i },
      { link: /media/i, heading: /media/i },
      { link: /settings/i, heading: /settings/i },
    ];

    for (const section of sections) {
      await page.getByRole('link', { name: section.link }).first().click();
      await expect(page.getByRole('heading', { name: section.heading }).first()).toBeVisible({ timeout: 5000 });
    }
  });

  test('should show dashboard stats', async ({ page }) => {
    await page.goto('/');

    // Should show stat cards
    await expect(page.getByText(/posts|pages|media|comments/i).first()).toBeVisible();
  });

  test('should toggle sidebar on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    // Sidebar should be hidden or collapsed
    // Menu button should be visible
    const menuButton = page.getByRole('button', { name: /menu/i });
    if (await menuButton.isVisible()) {
      await menuButton.click();
      // Sidebar should appear
      await expect(page.getByRole('navigation')).toBeVisible();
    }
  });
});
