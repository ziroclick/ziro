import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Universal Compose: Publish', () => {

  test.beforeEach(async ({ page }) => {
    // Mock API calls if needed
    await page.route('**/api/social/accounts', route => {
      route.fulfill({
        json: [
          { platform: 'twitter', connected: true, user_id: 'uuid-1' },
          { platform: 'instagram', connected: true, user_id: 'uuid-2' },
          { platform: 'facebook', connected: true, user_id: 'uuid-3' },
        ]
      });
    });

    await page.route('**/api/social/connect', route => {
      route.fulfill({ json: { success: true } });
    });

    await page.route('**/api/content', route => {
      route.fulfill({ json: { id: 'content-123', slug: 'test-slug', title: 'Test Title', status: 'draft' } });
    });

    // Navigate to compose page (adjust path as needed)
    await page.goto('/compose');
  });

  test('Publish Content to All Connected Social Platforms', async ({ page }) => {
    // Fill content form
    await sentinel.fill(page.getByLabel('Title'), 'Test Title');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test content for publishing.');
    
    // Upload media (optional, for edge case)
    const [uploadFile] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByLabel('Upload Media').click()
    ]);
    await uploadFile.setFiles(['./test-media/image.jpg']);

    // Click "Publish All"
    await sentinel.click(page.getByRole('button', { name: 'Publish All' }));

    // Verify content published to all connected platforms
    const platforms = ['twitter', 'instagram', 'facebook'];
    for (const platform of platforms) {
      // Check if platform-specific publish events occurred (mocked or via API)
      // In real test, you'd verify API calls or toast notifications
      await expect(page.getByText(`Published to ${platform}`)).toBeVisible();
    }

    // Verify error handling for unconnected platforms
    await page.route('**/api/social/accounts', route => {
      route.fulfill({
        json: [
          { platform: 'twitter', connected: true, user_id: 'uuid-1' },
          { platform: 'instagram', connected: false, user_id: 'uuid-2' },
          { platform: 'facebook', connected: true, user_id: 'uuid-3' },
        ]
      });
    });

    // Re-run publish to trigger warning for unconnected platform
    await sentinel.fill(page.getByLabel('Title'), 'Test Title 2');
    await sentinel.fill(page.getByLabel('Content'), 'Test content 2.');
    await sentinel.click(page.getByRole('button', { name: 'Publish All' }));

    // Check for warning toast for unconnected platform
    await expect(page.getByText(/Not connected/)).toBeVisible();
  });

  test('Preview Content Before Publishing', async ({ page }) => {
    // Fill content form
    await sentinel.fill(page.getByLabel('Title'), 'Preview Test');
    await sentinel.fill(page.getByLabel('Content'), 'This is a preview test.');

    // Hover over platform icons to trigger preview
    const twitterIcon = page.getByTestId('platform-twitter');
    await sentinel.hover(twitterIcon);

    // Check if preview appears (platform-specific rendering)
    await expect(page.getByText('Preview: This is a preview test.')).toBeVisible();

    // Test edge case: platform doesn't support rich text
    await page.route('**/api/social/accounts', route => {
      route.fulfill({
        json: [
          { platform: 'twitter', connected: true, user_id: 'uuid-1' },
          { platform: 'instagram', connected: true, user_id: 'uuid-2' },
        ]
      });
    });

    // Verify plain text preview for non-rich-text platform
    await sentinel.hover(page.getByTestId('platform-instagram'));
    await expect(page.getByText('Preview: This is a preview test.')).toBeVisible();
  });

  test('Selective Platform Publishing', async ({ page }) => {
    // Fill content form
    await sentinel.fill(page.getByLabel('Title'), 'Selective Publish');
    await sentinel.fill(page.getByLabel('Content'), 'This is selective content.');

    // Click "Publish to Twitter"
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));

    // Verify content published only to Twitter
    await expect(page.getByText('Published to Twitter')).toBeVisible();
    await expect(page.getByText('Published to Instagram')).not.toBeVisible();

    // Test "All" reverts to all platforms
    await sentinel.click(page.getByRole('button', { name: 'Publish to All' }));
    await expect(page.getByText('Published to Twitter')).toBeVisible();
    await expect(page.getByText('Published to Instagram')).toBeVisible();
  });

  test('Handle Media Upload Failures', async ({ page }) => {
    // Fill content form
    await sentinel.fill(page.getByLabel('Title'), 'Media Test');
    await sentinel.fill(page.getByLabel('Content'), 'This is a media test.');

    // Upload first media file
    const [uploadFile1] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByLabel('Upload Media').click()
    ]);
    await uploadFile1.setFiles(['./test-media/image1.jpg']);

    // Upload second media file (simulate failure)
    const [uploadFile2] = await Promise.all([
      page.waitForEvent('filechooser'),
      page.getByLabel('Upload Media').click()
    ]);
    await uploadFile2.setFiles(['./test-media/image2.jpg']);

    // Simulate upload failure for second file
    await page.route('**/api/social/upload', route => {
      route.fulfill({
        json: { success: false, error: 'File too large' }
      });
    });

    // Click "Publish All"
    await sentinel.click(page.getByRole('button', { name: 'Publish All' }));

    // Check for toast notification for failed file
    await expect(page.getByText('Failed to upload image2.jpg - File too large')).toBeVisible();

    // Verify remaining files are still processed
    await expect(page.getByText('Published to Twitter')).toBeVisible();
  });

  test('Handle Platform-Specific Content Limits', async ({ page }) => {
    // Fill content form
    await sentinel.fill(page.getByLabel('Title'), 'Content Limit Test');
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform limits. This is a very long content that exceeds platform