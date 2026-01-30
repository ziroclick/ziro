import { test, expect } from '@playwright/test';

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.goto('/');
  });

  test('should display personalized greeting', async ({ page }) => {
    const hour = new Date().getHours();
    let greeting: string;
    if (hour < 12) greeting = 'Good morning';
    else if (hour < 18) greeting = 'Good afternoon';
    else greeting = 'Good evening';
    
    await expect(page.getByText(new RegExp(greeting, 'i'))).toBeVisible();
  });

  test('should display 5 stat cards', async ({ page }) => {
    // Posts, Pages, Media, Comments, Views
    await expect(page.getByText('Total Posts')).toBeVisible();
    await expect(page.getByText('Pages')).toBeVisible();
    await expect(page.getByText('Storage')).toBeVisible();
    await expect(page.getByText('Comments')).toBeVisible();
    await expect(page.getByText('Views Today')).toBeVisible();
  });

  test('stat cards should be clickable', async ({ page }) => {
    const postsCard = page.locator('a[href="/posts"]').filter({ hasText: 'Total Posts' });
    await expect(postsCard).toBeVisible();
    
    // Check hover effect
    await postsCard.hover();
    // GLASS card should have hover effect
  });

  test('should display Site Health widget', async ({ page }) => {
    await expect(page.getByText('Site Health')).toBeVisible();
    // Check health score circle
    await expect(page.locator('svg circle')).toBeVisible();
  });

  test('should display Recent Activity', async ({ page }) => {
    await expect(page.getByText('Recent Activity')).toBeVisible();
    await expect(page.getByText('View all')).toBeVisible();
  });

  test('should display Your Drafts', async ({ page }) => {
    await expect(page.getByText('Your Drafts')).toBeVisible();
  });

  test('should display Quick Actions', async ({ page }) => {
    await expect(page.getByText('Quick Actions')).toBeVisible();
    await expect(page.getByRole('link', { name: /new post/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /upload/i })).toBeVisible();
  });

  test('should display ZIRO promotion card', async ({ page }) => {
    await expect(page.getByText('Why ZIRO?')).toBeVisible();
    await expect(page.getByText(/10x faster/i)).toBeVisible();
  });

  test('New Post button should navigate to editor', async ({ page }) => {
    await page.getByRole('link', { name: /new post/i }).first().click();
    await expect(page).toHaveURL(/posts\/new/);
  });
});
