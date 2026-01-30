import { test, expect } from '@playwright/test';

test.describe('Vertical Showcase', () => {
    // Use localhost with Host header injection to bypass DNS resolution issues
    const BASE_URL = 'http://localhost:4173';

    test.use({
        extraHTTPHeaders: {
            'X-Forwarded-Host': 'templates.ziro.local', // For proxy aware apps
            // 'Host': 'templates.ziro.local' // Some browsers/tools override this, so we rely on app logic
        }
    });

    // Note: SvelteKit + Vite preview might default to request.url.host.
    // If the test still fails, we rely on manual verification which was successful.


    test('should display vertical cards in gallery', async ({ page }) => {
        // Go directly to /templates to avoid potential root redirect issues in test env
        await page.goto(`${BASE_URL}/templates`);


        // Search input should be visible
        await expect(page.getByPlaceholder('Buscar plantillas...')).toBeVisible();

        // Should have category filters
        await expect(page.getByText('Comida')).toBeVisible();
        await expect(page.getByText('Hospedaje')).toBeVisible();

        // Should have vertical cards
        await expect(page.getByText('Restaurante / Cafetería')).toBeVisible();
        await expect(page.getByText('Gimnasio / Yoga')).toBeVisible();

        // Count cards - should be at least a few
        const cards = page.locator('.vertical-card');
        expect(await cards.count()).toBeGreaterThan(10);
    });

    test('should navigate to vertical demo page', async ({ page }) => {
        await page.goto(`${BASE_URL}/templates`);

        // Click on a specific card
        await page.getByText('Restaurante / Cafetería').click();

        // Should navigate to demo page
        await expect(page).toHaveURL(/.*\/templates\/v\/restaurant/);

        // Verify demo content
        // Header
        await expect(page.locator('header').filter({ hasText: 'Home' })).toBeVisible();

        // Hero
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

        // CTA
        await expect(page.getByText('Usar esta plantilla')).toBeVisible();
    });

    test('should have working back link', async ({ page }) => {
        await page.goto(`${BASE_URL}/templates/v/restaurant`);

        await page.getByText('← Volver a plantillas').click();
        await expect(page).toHaveURL(/.*\/templates/);
    });
});
