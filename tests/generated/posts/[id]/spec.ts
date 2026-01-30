import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Post Editor', () => {

  const mockPost = {
    id: 'post-001',
    title: 'Sample Post',
    contentHtml: '<p>This is a sample post content.</p>',
    status: 'draft',
    featuredImage: '/images/sample.jpg',
    contentType: 'article',
    seoTitle: 'Sample SEO Title',
    seoDescription: 'Sample SEO description',
    seoSlug: 'sample-post',
    scheduledAt: null,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  };

  const mockPlatforms = [
    { id: 'platform-1', name: 'Twitter', type: 'twitter', connected: true },
    { id: 'platform-2', name: 'LinkedIn', type: 'linkedin', connected: false }
  ];

  test.use({
    baseURL: process.env.NEXT_PUBLIC_API_URL
  });

  test.beforeEach(async ({ page }) => {
    // Mock API responses for consistency
    await page.route('**/api/posts/*', async route => {
      const url = route.request().url();
      if (url.includes('/api/posts/post-001')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(mockPost)
        });
      } else {
        route.fulfill({ status: 404 });
      }
    });

    await page.route('**/api/social/accounts', async route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockPlatforms)
      });
    });

    // Navigate to post editor
    await page.goto(`/posts/post-001`);
    await page.waitForSelector('[data-testid="post-editor"]');
  });

  test('Use Case 1: Edit Existing Post', async ({ page }) => {
    // Verify post data is loaded
    await sentinel.waitForSelector(page, '[data-testid="post-title"]', { text: 'Sample Post' });
    await sentinel.waitForSelector(page, '[data-testid="post-content"]', { text: 'This is a sample post content.' });

    // Edit title
    await sentinel.fill(page, '[data-testid="title-input"]', 'Updated Post Title');
    await sentinel.press(page, '[data-testid="title-input"]', 'Enter');

    // Edit content
    await sentinel.fill(page, '[data-testid="content-editor"]', 'Updated post content with new details.');
    await sentinel.press(page, '[data-testid="content-editor"]', 'Enter');

    // Upload featured image (simulate)
    await sentinel.click(page, '[data-testid="featured-image-upload"]');
    await sentinel.fill(page, '[data-testid="file-input"]', 'test-image.jpg');
    await sentinel.press(page, '[data-testid="file-input"]', 'Enter');

    // Edit SEO metadata
    await sentinel.fill(page, '[data-testid="seo-title-input"]', 'Updated SEO Title');
    await sentinel.fill(page, '[data-testid="seo-description-input"]', 'Updated SEO description');
    await sentinel.fill(page, '[data-testid="seo-slug-input"]', 'updated-seo-slug');

    // Save changes
    await sentinel.click(page, '[data-testid="save-button"]');

    // Verify changes are saved
    await sentinel.waitForSelector(page, '[data-testid="post-title"]', { text: 'Updated Post Title' });
    await sentinel.waitForSelector(page, '[data-testid="post-content"]', { text: 'Updated post content with new details.' });
    await sentinel.waitForSelector(page, '[data-testid="seo-title"]', { text: 'Updated SEO Title' });
    await sentinel.waitForSelector(page, '[data-testid="seo-description"]', { text: 'Updated SEO description' });
    await sentinel.waitForSelector(page, '[data-testid="seo-slug"]', { text: 'updated-seo-slug' });
  });

  test('Use Case 2: Preview Post Across Platforms', async ({ page }) => {
    // Verify platform dropdown exists
    await sentinel.waitForSelector(page, '[data-testid="platform-dropdown"]');

    // Select a platform
    await sentinel.click(page, '[data-testid="platform-dropdown"]');
    await sentinel.click(page, '[data-testid="platform-option-twitter"]');

    // Trigger preview
    await sentinel.click(page, '[data-testid="preview-button"]');

    // Verify platform-specific preview is generated
    await sentinel.waitForSelector(page, '[data-testid="preview-content"]', { text: 'Twitter Preview' });

    // Test with unconnected platform
    await sentinel.click(page, '[data-testid="platform-dropdown"]');
    await sentinel.click(page, '[data-testid="platform-option-linkedin"]');

    // Trigger preview again
    await sentinel.click(page, '[data-testid="preview-button"]');

    // Verify error message for unconnected platform
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Connect account first' });
  });

  test('Use Case 3: Schedule Post for Future Publishing', async ({ page }) => {
    // Verify scheduling UI exists
    await sentinel.waitForSelector(page, '[data-testid="schedule-button"]');

    // Click schedule button
    await sentinel.click(page, '[data-testid="schedule-button"]');

    // Set date to future
    await sentinel.fill(page, '[data-testid="schedule-date"]', '2025-01-01');
    await sentinel.fill(page, '[data-testid="schedule-time"]', '12:00 AM');

    // Click confirm
    await sentinel.click(page, '[data-testid="confirm-schedule"]');

    // Verify post is marked as scheduled
    await sentinel.waitForSelector(page, '[data-testid="status-badge"]', { text: 'scheduled' });

    // Test with past date
    await sentinel.fill(page, '[data-testid="schedule-date"]', '2024-01-01');
    await sentinel.fill(page, '[data-testid="schedule-time"]', '12:00 AM');

    // Click confirm
    await sentinel.click(page, '[data-testid="confirm-schedule"]');

    // Verify error message
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Date must be in the future' });
  });

  test('Use Case 4: Publish Post to Selected Platforms', async ({ page }) => {
    // Verify publish UI exists
    await sentinel.waitForSelector(page, '[data-testid="publish-button"]');

    // Select platforms
    await sentinel.click(page, '[data-testid="platform-dropdown"]');
    await sentinel.click(page, '[data-testid="platform-option-twitter"]');

    // Click publish
    await sentinel.click(page, '[data-testid="publish-button"]');

    // Verify success message
    await sentinel.waitForSelector(page, '[data-testid="toast-success"]', { text: 'Post published successfully' });

    // Test with no platforms selected
    await sentinel.click(page, '[data-testid="publish-button"]');

    // Verify error message
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Select at least one platform' });

    // Test with partial success
    await page.route('**/api/posts/post-001/publish', async route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          platforms: ['linkedin']
        })
      });
    });

    // Trigger publish again
    await sentinel.click(page, '[data-testid="publish-button"]');

    // Verify partial success message
    await sentinel.waitForSelector(page, '[data-testid="toast-partial-success"]', { text: 'Partial success' });
  });

  test('Use Case 5: Adapt Content for Platform-Specific Optimization', async ({ page }) => {
    // Verify adaptation UI exists
    await sentinel.waitForSelector(page, '[data-testid="adapt-content-button"]');

    // Click adapt content
    await sentinel.click(page, '[data-testid="adapt-content-button"]');

    // Verify adaptation success
    await sentinel.waitForSelector(page, '[data-testid="adapted-content"]', { text: 'Adapted for Twitter' });

    // Test with AI adaptation failure
    await page.route('**/api/posts/post-001/adapt', async route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'AI adaptation failed' })
      });
    });

    // Trigger adaptation again
    await sentinel.click(page, '[data-testid="adapt-content-button"]');

    // Verify error message
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'AI adaptation failed' });

    // Test with content too short
    await sentinel.fill(page, '[data-testid="content-editor"]', 'Short');
    await sentinel.click(page, '[data-testid="adapt-content-button"]');

    // Verify warning message
    await sentinel.waitForSelector(page, '[data-testid="toast-warning"]', { text: 'Content too short for adaptation' });
  });

  test('Use Case 6: Manage SEO Metadata', async ({ page }) => {
    // Verify SEO metadata fields exist
    await sentinel.waitForSelector(page, '[data-testid="seo-title-input"]');
    await sentinel.waitForSelector(page, '[data-testid="seo-description-input"]');
    await sentinel.waitForSelector(page, '[data-testid="seo-slug-input"]');

    // Edit SEO title
    await sentinel.fill(page, '[data-testid="seo-title-input"]', 'This title is 61 characters long');
    await sentinel.press(page, '[data-testid="seo-title-input"]', 'Enter');

    // Verify warning message
    await sentinel.waitForSelector(page, '[data-testid="toast-warning"]', { text: 'Title exceeds 60 characters' });

    // Edit SEO slug
    await sentinel.fill(page, '[data-testid="seo-slug-input"]', 'invalid-slug');
    await sentinel.press(page, '[data-testid="seo-slug-input"]', 'Enter');

    // Verify error message
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Invalid slug format' });

    // Save changes
    await sentinel.click(page, '[data-testid="save-button"]');

    // Verify changes are saved
    await sentinel.waitForSelector(page, '[data-testid="seo-title"]', { text: 'This title is 61 characters long' });
    await sentinel.waitForSelector(page, '[data-testid="seo-slug"]', { text: 'invalid-slug' });
  });

  test('Error States: Network Error', async ({ page }) => {
    // Mock network error
    await page.route('**/api/posts/*', async route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Failed to load data' })
      });
    });

    // Verify error toast appears
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Failed to load data' });

    // Verify retry button appears
    await sentinel.waitForSelector(page, '[data-testid="retry-button"]');

    // Click retry
    await sentinel.click(page, '[data-testid="retry-button"]');

    // Verify toast disappears
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Failed to load data', state: 'hidden' });
  });

  test('Error States: Validation Error', async ({ page }) => {
    // Test empty title
    await sentinel.fill(page, '[data-testid="title-input"]', '');
    await sentinel.press(page, '[data-testid="title-input"]', 'Enter');

    // Verify validation error
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Title is required' });

    // Test invalid date
    await sentinel.fill(page, '[data-testid="schedule-date"]', 'invalid-date');
    await sentinel.press(page, '[data-testid="schedule-date"]', 'Enter');

    // Verify validation error
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Invalid date format' });
  });

  test('Error States: Auth Error', async ({ page }) => {
    // Mock authentication error
    await page.route('**/api/posts/*', async route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' })
      });
    });

    // Verify redirect to login
    await page.goto('/posts/post-001');
    await page.waitForSelector('[data-testid="login-form"]');

    // Verify login message
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'You must be logged in' });
  });

  test('Error States: Platform Error', async ({ page }) => {
    // Mock platform connection error
    await page.route('**/api/social/accounts', async route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Platform connection failed' })
      });
    });

    // Verify platform connection error
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'Platform connection failed' });

    // Verify retry button appears
    await sentinel.waitForSelector(page, '[data-testid="retry-button"]');
  });

  test('Error States: AI Error', async ({ page }) => {
    // Mock AI adaptation error
    await page.route('**/api/posts/*', async route => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'AI adaptation failed' })
      });
    });

    // Verify AI error
    await sentinel.waitForSelector(page, '[data-testid="toast-error"]', { text: 'AI adaptation failed' });

    // Verify retry button appears
    await sentinel.waitForSelector(page, '[data-testid="retry-button"]');
  });

  test('Error States: Publish Error', async ({ page }) => {
    // Mock partial publish failure
    await page.route('**/api/posts/*', async route => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: false,
          platforms: ['linkedin']
        })
      });
    });

    // Verify partial success message
    await sentinel.waitForSelector(page, '[data-testid="toast-partial-success"]', { text: 'Partial success' });

    // Verify failed platforms are listed
    await sentinel.waitForSelector(page, '[data-testid="failed-platforms"]', { text: 'linkedin' });
  });
});