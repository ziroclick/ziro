import { test, expect } from '@playwright/test';
import { existsSync, mkdirSync } from 'fs';
import path from 'path';

// Storage management: Overwrite these folders to save space
const SCREENSHOT_DIR = 'reports/audit/screenshots';
const VIDEO_DIR = 'reports/audit/videos';

// Ensure directories exist
if (!existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

test.use({
    video: 'on', // Force video recording for this specific test
    viewport: { width: 1440, height: 900 } // Standard desktop
});

test.describe('Visual Design & Logic Audit', () => {

    test('Full User Journey Capture', async ({ page }, testInfo) => {
        // 1. Login Flow
        await page.goto('/login');
        await page.fill('input[type="email"]', 'test@ziro.local');
        await page.fill('input[type="password"]', 'admin123');
        await page.click('button[type="submit"]');
        await expect(page).toHaveURL(/\/(dashboard|welcome)?$/, { timeout: 15000 });
        await page.screenshot({ path: `${SCREENSHOT_DIR}/01_login_success.png` });

        // 2. Dashboard State
        await page.goto('/');
        await expect(page.locator('h1')).toBeVisible(); // Generic check
        await page.waitForTimeout(1000); // Wait for animations
        await page.screenshot({ path: `${SCREENSHOT_DIR}/02_dashboard.png` });

        // 3. Post Creation (Business Logic Check)
        await page.goto('/posts/new');
        await expect(page.locator('.ProseMirror')).toBeVisible();
        await page.type('.ProseMirror', 'Audit Test Content');
        await page.screenshot({ path: `${SCREENSHOT_DIR}/03_editor_state.png` });

        // Save as draft (simulate work)
        // await page.click('button:has-text("Save")'); 

        // 4. Settings (Dark Mode Check if applicable)
        await page.goto('/settings');
        // Wait for specific settings content to ensure loading is complete
        await page.waitForSelector('text=General Settings', { timeout: 10000 }).catch(() => { });
        await page.waitForTimeout(2000); // Small grace period
        await page.screenshot({ path: `${SCREENSHOT_DIR}/04_settings.png` });

        // 5. Welcome/Onboarding Review
        await page.goto('/welcome');
        await page.waitForSelector('text=Welcome to Ziro', { timeout: 5000 }).catch(() => page.waitForTimeout(1000));
        await page.screenshot({ path: `${SCREENSHOT_DIR}/05_welcome_page.png` });

        console.log(`✅ Visual artifacts saved to ${SCREENSHOT_DIR}`);
    });

    // Space Management: Rename video after test to a fixed name
    test.afterEach(async ({ page }, testInfo) => {
        const video = page.video();
        if (video) {
            const videoPath = await video.path();
            // We will handle moving/renaming in the audit script generator
            console.log(`📹 Video recorded: ${videoPath}`);
        }
    });
});
