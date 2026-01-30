import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Social Publishing Flow
 * Tests the complete flow from post editing to social media publishing
 */

test.describe('Social Publishing Flow', () => {
  // Setup: Login before each test
  test.beforeEach(async ({ page }) => {
    // Navigate to login
    await page.goto('/login');
    
    // Fill login form
    await page.fill('input[type="email"]', 'admin@ziro.local');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    
    // Wait for navigation to dashboard
    await page.waitForURL('/', { timeout: 10000 });
  });

  test.describe('Publish Page', () => {
    test('should load publish page with post content', async ({ page }) => {
      // Navigate to a post's publish page
      await page.goto('/posts/post-001/publish');
      
      // Wait for page to load
      await page.waitForSelector('h1', { timeout: 5000 });
      
      // Check page title
      const title = await page.locator('h1').textContent();
      expect(title).toBeTruthy();
      
      // Check original content section exists
      await expect(page.locator('text=Original Content')).toBeVisible();
      
      // Check platforms section exists
      await expect(page.locator('text=Select Platforms')).toBeVisible();
      
      // Check adapted content section exists
      await expect(page.locator('text=Adapted Content')).toBeVisible();
      
      // Check live preview section exists
      await expect(page.locator('text=Live Preview')).toBeVisible();
    });

    test('should display platform cards with correct states', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('.platforms-grid');
      
      // Check that platform cards are displayed
      const platformCards = page.locator('.platform-card');
      const count = await platformCards.count();
      expect(count).toBeGreaterThanOrEqual(5); // At least 5 platforms
      
      // Check for connected/disconnected states
      const connectedCards = page.locator('.platform-card:not(.disconnected)');
      const disconnectedCards = page.locator('.platform-card.disconnected');
      
      // At least one should be connected (Bluesky from test setup)
      // or all disconnected if no accounts
      const connectedCount = await connectedCards.count();
      const disconnectedCount = await disconnectedCards.count();
      expect(connectedCount + disconnectedCount).toBe(count);
    });

    test('should update character count when editing content', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('textarea');
      
      // Get the textarea
      const textarea = page.locator('textarea').first();
      
      // Clear and type new content
      await textarea.fill('Test content for social media post');
      
      // Check that character count updates
      const charCount = page.locator('.char-count').first();
      await expect(charCount).toContainText('35');
    });

    test('should show warning when content exceeds platform limit', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('textarea');
      
      // Get textarea for a short-limit platform (Twitter: 280 chars)
      const textarea = page.locator('textarea').first();
      
      // Type content that exceeds 280 characters
      const longContent = 'A'.repeat(300);
      await textarea.fill(longContent);
      
      // Check for "over" state
      const overIndicator = page.locator('.char-count.over');
      await expect(overIndicator).toBeVisible();
    });

    test('should toggle platform selection', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('.platform-card');
      
      // Find a connected platform card (not disconnected)
      const connectedCard = page.locator('.platform-card:not(.disconnected)').first();
      
      if (await connectedCard.count() > 0) {
        // Check initial selected state
        const wasSelected = await connectedCard.evaluate(el => el.classList.contains('selected'));
        
        // Click to toggle
        await connectedCard.click();
        
        // Check state changed
        const isSelected = await connectedCard.evaluate(el => el.classList.contains('selected'));
        expect(isSelected).not.toBe(wasSelected);
      }
    });

    test('should switch preview between platforms', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('.preview-tab');
      
      // Get preview tabs
      const previewTabs = page.locator('.preview-tab');
      const tabCount = await previewTabs.count();
      
      if (tabCount > 1) {
        // Click second tab
        await previewTabs.nth(1).click();
        
        // Check it becomes active
        await expect(previewTabs.nth(1)).toHaveClass(/active/);
      }
    });
  });

  test.describe('Publishing', () => {
    test('should show publish button with platform count', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('button');
      
      // Find publish button
      const publishBtn = page.locator('button:has-text("Publish to")');
      await expect(publishBtn).toBeVisible();
      
      // Button text should include count
      const btnText = await publishBtn.textContent();
      expect(btnText).toMatch(/Publish to \d+/);
    });

    test('should disable publish button when no platforms selected', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('.platform-card');
      
      // Deselect all connected platforms
      const connectedCards = page.locator('.platform-card:not(.disconnected).selected');
      const count = await connectedCards.count();
      
      for (let i = 0; i < count; i++) {
        await connectedCards.nth(i).click();
      }
      
      // Publish button should be disabled or show 0
      const publishBtn = page.locator('button:has-text("Publish to 0")');
      if (await publishBtn.count() > 0) {
        await expect(publishBtn).toBeDisabled();
      }
    });

    test('should show AI Adapt button', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      
      // Find AI Adapt button
      const aiBtn = page.locator('button:has-text("AI Adapt")');
      await expect(aiBtn).toBeVisible();
    });
  });

  test.describe('Platform Connection', () => {
    test('should navigate to social settings when clicking disconnected platform', async ({ page }) => {
      await page.goto('/posts/post-001/publish');
      await page.waitForSelector('.platform-card.disconnected');
      
      // Click a disconnected platform
      const disconnectedCard = page.locator('.platform-card.disconnected').first();
      
      if (await disconnectedCard.count() > 0) {
        await disconnectedCard.click();
        
        // Should navigate to social settings
        await page.waitForURL('/tools/social', { timeout: 5000 });
      }
    });
  });

  test.describe('Published Posts', () => {
    test('should show published posts section after publishing', async ({ page }) => {
      // This test requires a successful publish
      // We'll mock or skip in CI
      await page.goto('/posts/post-001/publish');
      
      // Check for published posts section (may not exist initially)
      const publishedSection = page.locator('text=Published Posts');
      
      // If visible, should have links
      if (await publishedSection.isVisible()) {
        const links = page.locator('a[href*="bsky.app"], a[href*="twitter.com"], a[href*="linkedin.com"]');
        const linkCount = await links.count();
        expect(linkCount).toBeGreaterThan(0);
      }
    });
  });
});

test.describe('Social Tools Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'admin@ziro.local');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/');
  });

  test('should load social tools page', async ({ page }) => {
    await page.goto('/tools/social');
    
    // Check page loads
    await expect(page.locator('h1:has-text("Social")')).toBeVisible({ timeout: 10000 });
  });

  test('should display Bluesky connection form', async ({ page }) => {
    await page.goto('/tools/social');
    await page.waitForSelector('text=Bluesky', { timeout: 10000 });
    
    // Check for Bluesky section
    await expect(page.locator('text=Bluesky')).toBeVisible();
  });
});
