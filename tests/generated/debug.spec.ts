import { test, expect } from '@playwright/test';

test('Debug Test', async ({ page }) => {
    await page.goto('/');
    expect(true).toBe(true);
});
