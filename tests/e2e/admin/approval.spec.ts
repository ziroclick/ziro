/**
 * E2E Tests for Post Approval UI
 * Tests for /settings/approval and /tools/social/approval pages
 */

import { test, expect } from '@playwright/test';

test.describe('Approval Settings Page', () => {
    test.beforeEach(async ({ page }) => {
        // Login first
        await page.goto('/login');
        await page.fill('input[type="email"]', 'test@ziro.local');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/\/(dashboard|pages)/);
    });

    test('should load approval settings page', async ({ page }) => {
        await page.goto('/settings/approval');

        // Header should be visible
        await expect(page.locator('h1')).toContainText('Post Approval');

        // Auto-approve toggle should exist
        await expect(page.locator('.toggle-switch')).toBeVisible();
    });

    test('should toggle auto-approve all', async ({ page }) => {
        await page.goto('/settings/approval');

        // Click the toggle
        const toggle = page.locator('.toggle-switch');
        await toggle.click();

        // Wait for any API call to complete
        await page.waitForTimeout(500);

        // Toggle state should change
        await expect(toggle).toBeChecked();
    });

    test('should show platforms when not auto-approve', async ({ page }) => {
        await page.goto('/settings/approval');

        // Ensure auto-approve is off
        const toggle = page.locator('.toggle-switch');
        if (await toggle.isChecked()) {
            await toggle.click();
            await page.waitForTimeout(500);
        }

        // Platforms section should be visible
        await expect(page.locator('.platforms-grid')).toBeVisible();

        // Platform buttons should exist
        await expect(page.locator('.platform-btn')).toHaveCount(5);
    });

    test('should select platform requiring approval', async ({ page }) => {
        await page.goto('/settings/approval');

        // Ensure auto-approve is off
        const toggle = page.locator('.toggle-switch');
        if (await toggle.isChecked()) {
            await toggle.click();
            await page.waitForTimeout(500);
        }

        // Click first platform button
        const platformBtn = page.locator('.platform-btn').first();
        await platformBtn.click();

        // Should have selected class
        await expect(platformBtn).toHaveClass(/selected/);
    });

    test('should save settings', async ({ page }) => {
        await page.goto('/settings/approval');

        // Click save button
        await page.click('.btn-primary');

        // Should show success toast (if toast system exists)
        // For now just verify no error
        await page.waitForTimeout(500);
    });

    test('should navigate back to settings', async ({ page }) => {
        await page.goto('/settings/approval');

        await page.click('.back-link');
        await page.waitForURL('/settings');
    });
});

test.describe('Approval Queue Page', () => {
    test.beforeEach(async ({ page }) => {
        // Login first
        await page.goto('/login');
        await page.fill('input[type="email"]', 'test@ziro.local');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await page.waitForURL(/\/(dashboard|pages)/);
    });

    test('should load approval queue page', async ({ page }) => {
        await page.goto('/tools/social/approval');

        // Header should be visible
        await expect(page.locator('h1')).toContainText('Approval Queue');
    });

    test('should show empty state when no pending posts', async ({ page }) => {
        await page.goto('/tools/social/approval');

        // Should show empty state or queue
        const isQueueEmpty = await page.locator('.empty-state').isVisible();
        const hasQueue = await page.locator('.queue-list').isVisible();

        expect(isQueueEmpty || hasQueue).toBe(true);
    });

    test('should have link to settings', async ({ page }) => {
        await page.goto('/tools/social/approval');

        // Link to settings should exist
        await expect(page.locator('a[href="/settings/approval"]')).toBeVisible();
    });

    test('should navigate back to social tools', async ({ page }) => {
        await page.goto('/tools/social/approval');

        await page.click('.back-link');
        await page.waitForURL('/tools/social');
    });
});
