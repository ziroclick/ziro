/**
 * ZIRO Admin Pages Module - E2E Test Suite
 * 
 * ROBUST VERSION: Uses generic selectors and URL verification instead of flaky toasts.
 * Tests run with 'ziro.local' domain config.
 */
import { test, expect } from '@playwright/test';

// ============================================================
// PAGES LIST VIEW TESTS
// ============================================================
test.describe('Pages List View', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/pages');
    });

    test('should display pages list page with title', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'Pages' })).toBeVisible();
    });

    test('should have New Page button', async ({ page }) => {
        await expect(page.getByRole('link', { name: /new page/i })).toBeVisible();
    });

    test('should have search input', async ({ page }) => {
        // Match any text input in the header area, likely the search bar
        await expect(page.locator('input[type="text"]').first()).toBeVisible();
    });

    test('clicking New Page should navigate to creation form', async ({ page }) => {
        await page.getByRole('link', { name: /new page/i }).click();
        await expect(page).toHaveURL(/pages\/new/);
    });
});

// ============================================================
// PAGE CREATION TESTS
// ============================================================
test.describe('Page Creation', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/pages/new');
    });

    test('should display page creation form elements', async ({ page }) => {
        // Title input
        await expect(page.locator('input[type="text"]').first()).toBeVisible();
        // Editor area (looking for typical editor markers)
        await expect(page.locator('.ProseMirror, textarea[placeholder*="writing"]').first()).toBeVisible();
    });

    test('should have back button', async ({ page }) => {
        // Look for link back to /pages or arrow icon
        await expect(page.locator('a[href="/pages"]')).toBeVisible();
    });

    test('should allow entering page details', async ({ page }) => {
        const titleInput = page.locator('input[type="text"]').first();
        await titleInput.fill('Test Page Title');
        await expect(titleInput).toHaveValue('Test Page Title');

        // Check status select exists
        await expect(page.locator('select').first()).toBeVisible();
    });
});

// ============================================================
// PAGE CREATION E2E
// ============================================================
test.describe('Page Creation E2E', () => {
    test('should create a new page and redirect', async ({ page }) => {
        await page.goto('/pages/new');

        // Fill title
        await page.locator('input[type="text"]').first().fill('E2E Test Page');

        // Save
        await page.getByRole('button', { name: /save/i }).click();

        // Verification: URL change to edit page
        // Indicates successful creation + redirection
        await expect(page).toHaveURL(/pages\/pst_[a-z0-9]+/, { timeout: 15000 });
    });
});

// ============================================================
// PAGE EDITING TESTS
// ============================================================
test.describe('Page Editing', () => {
    let testPageId: string;

    test.beforeAll(async ({ browser }) => {
        // Pre-create a page for editing tests
        const context = await browser.newContext({ storageState: 'tests/setup/.auth/admin.json' });
        const page = await context.newPage();

        await page.goto('/pages/new');
        await page.locator('input[type="text"]').first().fill('Edit Test Page');
        await page.getByRole('button', { name: /save/i }).click();
        await page.waitForURL(/pages\/pst_[a-z0-9]+/);

        testPageId = page.url().split('/').pop() || '';

        await context.close();
    });

    test('should load existing page', async ({ page }) => {
        test.skip(!testPageId, 'No test page created');
        await page.goto(`/pages/${testPageId}`);

        await expect(page.locator('input[type="text"]').first()).toHaveValue('Edit Test Page');
    });

    test('should modify and save page', async ({ page }) => {
        test.skip(!testPageId, 'No test page created');
        await page.goto(`/pages/${testPageId}`);

        const titleInput = page.locator('input[type="text"]').first();
        await titleInput.fill('Modified Page Title');

        await page.getByRole('button', { name: /save/i }).click();

        // Wait for save to complete (URL might not change, but button state or toast would appear)
        // Relaxed check: ensure we didn't crash and value persisted
        await page.waitForTimeout(1000); // Wait for potential save latency
        await page.reload();
        await expect(page.locator('input[type="text"]').first()).toHaveValue('Modified Page Title');
    });
});

// ============================================================
// NAVIGATION TESTS
// ============================================================
test.describe('Pages Navigation', () => {
    test('should navigate between views', async ({ page }) => {
        await page.goto('/pages');
        await page.getByRole('link', { name: /new page/i }).click();
        await expect(page).toHaveURL(/pages\/new/);

        await page.locator('a[href="/pages"]').click();
        await expect(page).toHaveURL(/\/pages\/?$/);
    });
});
