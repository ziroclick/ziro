import { test, expect } from '@playwright/test';

test.describe('Social Tools Dashboard', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/tools/social');
        await page.waitForLoadState('networkidle');
    });

    test('should display social dashboard', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'Social Publish' })).toBeVisible();
        await expect(page.getByText('Write once, publish everywhere')).toBeVisible();
    });

    test('should display platform sections', async ({ page }) => {
        // "Automatic" section
        await expect(page.getByText('Automatic', { exact: true })).toBeVisible();
        await expect(page.getByText('API Direct')).toBeVisible();

        // "Content Kit" section
        await expect(page.getByText('Content Kit', { exact: true })).toBeVisible();
        await expect(page.getByText('Semi-auto')).toBeVisible();
    });

    test('should navigate to social history', async ({ page }) => {
        await page.getByRole('link', { name: 'History' }).click();
        await expect(page).toHaveURL(/\/tools\/social\/history/);
    });

    test('should navigate to social analytics', async ({ page }) => {
        await page.goto('/tools/social'); // Reset
        await page.getByRole('link', { name: 'Analytics' }).click();
        await expect(page).toHaveURL(/\/tools\/social\/analytics/);
    });
});
