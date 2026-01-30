import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Social Analytics | ZIRO Admin', () => {

  test('View Social Performance Overview', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');
    await expect(page).toHaveURL('/tools/social/analytics');

    // Verify dashboard is rendered with social performance metrics
    const dashboardTitle = page.getByRole('heading', { level: 1, name: 'Social Performance Overview' });
    await expect(dashboardTitle).toBeVisible();

    // Verify key metrics are displayed
    const postsThisWeek = page.getByTestId('posts-this-week');
    const postsLastWeek = page.getByTestId('posts-last-week');
    const engagementTotal = page.getByTestId('engagement-total');
    const weekOverWeekChange = page.getByTestId('week-over-week-change');

    await expect(postsThisWeek).toBeVisible();
    await expect(postsLastWeek).toBeVisible();
    await expect(engagementTotal).toBeVisible();
    await expect(weekOverWeekChange).toBeVisible();

    // Verify platform-specific post counts
    const platformPostCounts = page.getByTestId('platform-post-counts');
    await expect(platformPostCounts).toBeVisible();

    // Verify top performing posts section
    const topPerformingPosts = page.getByTestId('top-performing-posts');
    await expect(topPerformingPosts).toBeVisible();

    // Verify skeleton loaders are present during data loading
    const skeletonLoader = page.getByTestId('analytics-skeleton');
    await expect(skeletonLoader).toBeVisible();

    // Simulate API call completion
    await page.waitForTimeout(1000); // Allow UI to update

    // Verify data is rendered
    await expect(skeletonLoader).not.toBeVisible();
    await expect(postsThisWeek).not.toBeEmpty();
    await expect(postsLastWeek).not.toBeEmpty();
    await expect(engagementTotal).not.toBeEmpty();
    await expect(weekOverWeekChange).not.toBeEmpty();
  });

  test('Handle API Failure with Retry Button', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');

    // Mock API failure
    await page.route('/api/social/history/analytics/overview', route => {
      route.abort('network error');
    });

    // Verify error message is displayed
    const errorMessage = page.getByText('Failed to load analytics');
    await expect(errorMessage).toBeVisible();

    // Verify retry button is present
    const retryButton = page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();

    // Click retry button
    await sentinel.click(retryButton);

    // Verify API is retried (simulated by checking if error message disappears)
    await page.waitForTimeout(1000);

    // Verify error message is no longer visible (or handle retry logic as needed)
    await expect(errorMessage).not.toBeVisible();
  });

  test('Handle Empty Data with "N/A" or "0" Values', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');

    // Mock API response with empty data
    await page.route('/api/social/history/analytics/overview', route => {
      route.fulfill({
        json: {
          postsThisWeek: 0,
          postsLastWeek: 0,
          engagementTotal: 0,
          weekOverWeekChange: 0,
          platformPostCounts: [],
          topPerformingPosts: []
        }
      });
    });

    // Verify "N/A" or "0" values are displayed
    const postsThisWeek = page.getByTestId('posts-this-week');
    const postsLastWeek = page.getByTestId('posts-last-week');
    const engagementTotal = page.getByTestId('engagement-total');
    const weekOverWeekChange = page.getByTestId('week-over-week-change');

    await expect(postsThisWeek).toContainText('0');
    await expect(postsLastWeek).toContainText('0');
    await expect(engagementTotal).toContainText('0');
    await expect(weekOverWeekChange).toContainText('0');

    // Verify platform post counts show "0" or "N/A"
    const platformPostCounts = page.getByTestId('platform-post-counts');
    await expect(platformPostCounts).toBeVisible();
    await expect(platformPostCounts).toContainText('0');

    // Verify top performing posts section shows "No data available"
    const topPerformingPosts = page.getByTestId('top-performing-posts');
    await expect(topPerformingPosts).toBeVisible();
    await expect(topPerformingPosts).toContainText('No data available');
  });

  test('Handle Network Error with Retry Button', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');

    // Mock network error
    await page.route('/api/social/history/analytics/overview', route => {
      route.abort('network error');
    });

    // Verify error message is displayed
    const errorMessage = page.getByText('Failed to load analytics');
    await expect(errorMessage).toBeVisible();

    // Verify retry button is present
    const retryButton = page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();

    // Click retry button
    await sentinel.click(retryButton);

    // Verify API is retried (simulated by checking if error message disappears)
    await page.waitForTimeout(1000);

    // Verify error message is no longer visible (or handle retry logic as needed)
    await expect(errorMessage).not.toBeVisible();
  });

  test('Handle Validation Error with Error Code', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');

    // Mock validation error
    await page.route('/api/social/history/analytics/overview', route => {
      route.fulfill({
        json: {
          error: 'Invalid response format',
          code: 'INVALID_JSON'
        }
      });
    });

    // Verify error message is displayed
    const errorMessage = page.getByText('Invalid response format');
    await expect(errorMessage).toBeVisible();

    // Verify error code is displayed
    const errorCode = page.getByText('code: INVALID_JSON');
    await expect(errorCode).toBeVisible();
  });

  test('Handle Auth Error with Redirect to Login', async ({ page }) => {
    // Navigate to social analytics dashboard without authentication
    await page.goto('/tools/social/analytics');

    // Verify redirect to login page
    await expect(page).toHaveURL('/login');

    // Verify login form is present
    const emailInput = page.getByLabel('Email');
    await expect(emailInput).toBeVisible();
  });

  test('Handle Empty Data with "No data available" Message', async ({ page }) => {
    // Authenticate user with admin access
    await page.goto('/login');
    await sentinel.fill(page.getByLabel('Email'), 'admin@example.com');
    await sentinel.fill(page.getByLabel('Password'), 'admin123');
    await sentinel.click(page.getByRole('button', { name: 'Login' }));

    // Navigate to social analytics dashboard
    await page.goto('/tools/social/analytics');

    // Mock API response with empty data
    await page.route('/api/social/history/analytics/overview', route => {
      route.fulfill({
        json: {
          postsThisWeek: 0,
          postsLastWeek: 0,
          engagementTotal: 0,
          weekOverWeekChange: 0,
          platformPostCounts: [],
          topPerformingPosts: []
        }
      });
    });

    // Verify "No data available" message is displayed
    const noDataMessage = page.getByText('No data available');
    await expect(noDataMessage).toBeVisible();
  });
});