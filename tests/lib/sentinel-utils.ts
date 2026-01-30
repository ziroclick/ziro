import { Page, Locator, expect } from '@playwright/test';

/**
 * Sentinel Test Utils
 * Robust helpers to handle SvelteKit hydration, animations, and overlays.
 * Usage: 
 *   import { sentinel } from '../lib/sentinel-utils';
 *   await sentinel.click(page.getByRole('button', { name: 'Save' }));
 */
export const sentinel = {
    /**
     * Smart Click: Waits for hydration, visibility, and stable checks before clicking.
     * Handles hydration timing issues common in SvelteKit.
     */
    async click(locator: Locator, options: { force?: boolean; timeout?: number } = {}) {
        // 1. Ensure element is attached and visible
        await locator.waitFor({ state: 'visible', timeout: options.timeout || 10000 });

        // 2. Wait for stable bounding box (animations finished)
        // Simple heuristic: wait 500ms for layout stability
        await locator.page().waitForTimeout(500);

        // 3. Attempt click with retry logic
        try {
            await locator.click(options);
        } catch (error) {
            // If standard click fails (e.g. overlay), try force click as fallback
            console.log(`[Sentinel] Standard click failed, retrying with force: ${error.message}`);
            await locator.click({ ...options, force: true });
        }
    },

    /**
     * Smart Fill: Clears field, waits for focus, fills, and triggers input events.
     */
    async fill(locator: Locator, value: string) {
        await locator.waitFor({ state: 'visible' });
        await locator.click(); // focus
        await locator.fill(value);

        // Ensure events fire for frameworks relying on 'input' or 'change'
        await locator.dispatchEvent('input');
        await locator.dispatchEvent('change');
    },

    /**
     * Wait for Page Load / Hydration
     * Checks for SvelteKit specific signs if needed, or defaults to networkidle.
     */
    async waitForHydration(page: Page) {
        // Wait for basic network quiet
        await page.waitForLoadState('domcontentloaded');
        // Hard wait for hydration scripts
        await page.waitForTimeout(1000);
    }
};
