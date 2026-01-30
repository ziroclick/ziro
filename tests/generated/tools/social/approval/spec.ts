import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Approval Queue | ZIRO', () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000';
  const apiVersion = process.env.NEXT_PUBLIC_API_VERSION || 'v1';

  test('should approve pending social posts', async ({ page }) => {
    // Mock API success for approve
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      const url = new URL(route.request().url());
      const id = url.pathname.split('/').pop();
      if (url.pathname.includes('/approve')) {
        route.fulfill({
          status: 200,
          json: { success: true, message: 'Post approved' },
        });
      } else {
        route.fulfill({ status: 200, json: { success: true } });
      }
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Post approved');

    // Verify post is removed from queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts - 1);
  });

  test('should reject pending social posts', async ({ page }) => {
    // Mock API success for reject
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      const url = new URL(route.request().url());
      const id = url.pathname.split('/').pop();
      if (url.pathname.includes('/reject')) {
        route.fulfill({
          status: 200,
          json: { success: true, message: 'Post rejected' },
        });
      } else {
        route.fulfill({ status: 200, json: { success: true } });
      }
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Reject the first post
    const rejectButton = page.getByRole('button', { name: /Reject/i });
    await sentinel.click(rejectButton);

    // Verify toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Post rejected');

    // Verify post is removed from queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts - 1);
  });

  test('should show error toast when API fails to approve/reject', async ({ page }) => {
    // Mock API failure for approve
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      const url = new URL(route.request().url());
      const id = url.pathname.split('/').pop();
      if (url.pathname.includes('/approve')) {
        route.fulfill({
          status: 500,
          json: { error: 'Server error' },
        });
      } else {
        route.fulfill({ status: 200, json: { success: true } });
      }
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post (should fail)
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Failed to approve/reject post');

    // Verify post remains in queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts);
  });

  test('should disable buttons when post is being processed', async ({ page }) => {
    // Mock API processing state
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      const url = new URL(route.request().url());
      const id = url.pathname.split('/').pop();
      if (url.pathname.includes('/approve')) {
        route.fulfill({
          status: 200,
          json: { success: true, message: 'Processing...' },
        });
      } else {
        route.fulfill({ status: 200, json: { success: true } });
      }
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Check if approve button is disabled when processing
    const approveButton = page.getByRole('button', { name: /Approve/i });
    const isProcessing = await approveButton.getAttribute('aria-disabled');
    expect(isProcessing).toBe('true');

    // Try to click again (should not proceed)
    await sentinel.click(approveButton);
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Processing...');
  });

  test('should handle network error gracefully', async ({ page }) => {
    // Mock network error
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      route.abort();
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post (should fail due to network error)
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Failed to approve/reject post');

    // Verify post remains in queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts);
  });

  test('should handle validation error (4xx) gracefully', async ({ page }) => {
    // Mock 4xx validation error
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      const url = new URL(route.request().url());
      const id = url.pathname.split('/').pop();
      if (url.pathname.includes('/approve')) {
        route.fulfill({
          status: 400,
          json: { error: 'Invalid post data' },
        });
      } else {
        route.fulfill({ status: 200, json: { success: true } });
      }
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post (should fail due to validation error)
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify error toast appears with specific message
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Invalid post data');

    // Verify post remains in queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts);
  });

  test('should handle authentication error gracefully', async ({ page }) => {
    // Mock authentication error
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' },
      });
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post (should fail due to auth error)
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Unauthorized');

    // Verify post remains in queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts);
  });

  test('should handle server error (5xx) gracefully', async ({ page }) => {
    // Mock server error (5xx)
    await page.route(`${baseUrl}/${apiVersion}/approval/*`, async (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Server error' },
      });
    });

    // Navigate to approval queue
    await page.goto('/approval/queue');
    await page.waitForSelector('[data-testid="approval-queue"]');

    // Wait for posts to load
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 10000 });

    // Ensure at least one post exists
    const posts = await page.locator('[data-testid="post-item"]').count();
    expect(posts).toBeGreaterThan(0);

    // Approve the first post (should fail due to server error)
    const approveButton = page.getByRole('button', { name: /Approve/i });
    await sentinel.click(approveButton);

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast"]', { state: 'visible' });
    const toastText = await page.locator('[data-testid="toast"]').innerText();
    expect(toastText).toContain('Server error');

    // Verify post remains in queue
    await page.waitForSelector('[data-testid="post-item"]', { timeout: 5000 });
    const remainingPosts = await page.locator('[data-testid="post-item"]').count();
    expect(remainingPosts).toBe(posts);
  });
});