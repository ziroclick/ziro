import { test, expect } from '@playwright/test';

test.describe('New Client Onboarding', () => {
    // Disable auto-login for this suite
    test.use({ storageState: { cookies: [], origins: [] } });

    test('should allow new client registration', async ({ page }) => {
        await page.goto('/signup');

        // Step 1: Organization
        await expect(page.getByText('Name your new organization')).toBeVisible();
        await page.fill('#orgName', 'Test Company');

        // Slug auto-fills, but we can verify or edit it
        await expect(page.locator('#slug')).toHaveValue(/test-company/);

        await page.getByRole('button', { name: /continue/i }).click();

        // Step 2: User Details
        await expect(page.getByText('Create your admin account')).toBeVisible();

        await page.fill('#userName', 'Test Admin');
        const email = `admin_${Date.now()}@test.com`;
        await page.fill('#email', email);
        await page.fill('#password', '123456'); // 6-digit PIN required

        // Submit
        await page.getByRole('button', { name: /create account/i }).click();

        // Verify redirection to welcome page
        // Adjust timeout for backend processing
        await expect(page).toHaveURL(/\/welcome$/, { timeout: 15000 });

        // Verify we are logged in
        await expect(page.getByText('Test Company')).toBeVisible();
    });
});
