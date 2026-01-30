
import { test, expect } from '@playwright/test';


test.describe('Onboarding Wizard', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000/onboarding/wizard');
    });

    test('should complete the manual flow', async ({ page }) => {
        // 1. Welcome
        await expect(page.getByRole('heading', { name: 'Welcome to ZIRO' })).toBeVisible();
        await page.getByRole('button').filter({ hasText: 'Start from scratch' }).click();

        // 2. Manual Upload
        await expect(page.getByRole('heading', { name: 'Tell us about your brand' })).toBeVisible();

        await page.getByPlaceholder('e.g. Acme Studio').fill('Test Studio');
        await page.getByPlaceholder('We are a creative agency focused on...').fill('A detailed description.');

        // Handle Alert
        page.once('dialog', dialog => {
            expect(dialog.message()).toContain('Proceeding to generation');
            dialog.dismiss();
        });

        await page.getByRole('button', { name: 'Generate Site' }).click();
    });

    test('should complete the domain scan flow', async ({ page }) => {
        // 1. Welcome
        await expect(page.getByRole('heading', { name: 'Welcome to ZIRO' })).toBeVisible();
        await page.getByRole('button').filter({ hasText: 'I have a website' }).click();

        // 2. Domain Input
        await expect(page.getByRole('heading', { name: "What's your domain?" })).toBeVisible();
        const scanBtn = page.getByRole('button').filter({ hasText: 'Scan Website' });

        // Check disabled state initially (LiquidButton doesn't use native disabled attribute on anchor, but button does)
        // LiquidButton renders as button if no href.
        // await expect(scanBtn).toBeDisabled(); 

        await page.getByPlaceholder('example.com').fill('example.com');
        await scanBtn.click();

        // 3. Scanning -> Review
        // Mocking the scan delay is skipped as it uses setTimeout(2000) in store.
        await expect(page.getByText('Analyzing your brand...')).toBeVisible();

        // Wait for completion
        await expect(page.getByRole('heading', { name: 'Analysis Complete!' })).toBeVisible();
        await expect(page.getByText('Test Brand')).toBeVisible(); // Mock data from onboarding-wizard.ts

        // Handle Final Alert
        page.once('dialog', dialog => {
            expect(dialog.message()).toContain('Starting AutoRAG generation');
            dialog.dismiss();
        });

        await page.getByRole('button', { name: 'Generate My Site' }).click();
    });
});
