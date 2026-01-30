import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Dashboard Overview', () => {

  test.use({
    storageState: 'auth.json',
  });

  test('Admin Views Dashboard Summary', async ({ page }) => {
    await page.goto('/dashboard');

    // Verify dashboard stats cards are displayed
    const postsCard = page.getByTestId('stats-card-posts');
    const pagesCard = page.getByTestId('stats-card-pages');
    const commentsCard = page.getByTestId('stats-card-comments');
    const viewsCard = page.getByTestId('stats-card-views');

    await expect(postsCard).toBeVisible();
    await expect(pagesCard).toBeVisible();
    await expect(commentsCard).toBeVisible();
    await expect(viewsCard).toBeVisible();

    // Verify fallback message on API failure
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' },
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Retry' }));
    await expect(page.getByText('Loading dashboard data...')).toBeVisible();

    // Verify empty state handling
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 0,
          pages: 0,
          comments: 0,
          views: 0,
        },
      });
    });

    await expect(postsCard).toContainText('0');
    await expect(pagesCard).toContainText('0');
    await expect(commentsCard).toContainText('0');
    await expect(viewsCard).toContainText('0');
  });

  test('Navigate to Content Creation', async ({ page }) => {
    await page.goto('/dashboard');

    // Verify "New Post" button exists
    const newPostButton = page.getByRole('button', { name: 'New Post' });

    await expect(newPostButton).toBeVisible();

    // Mock navigation failure
    await page.route('**/api/posts', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Permission Denied' },
      });
    });

    await sentinel.click(newPostButton);
    await expect(page.getByText('You don\'t have permission to create content')).toBeVisible();

    // Mock successful navigation
    await page.route('**/api/posts', (route) => {
      route.fulfill({
        status: 200,
        json: [],
      });
    });

    await sentinel.click(newPostButton);
    await expect(page.getByRole('heading', { name: 'Create New Post' })).toBeVisible();
  });

  test('Monitor Recent Activity', async ({ page }) => {
    await page.goto('/dashboard');

    // Verify activity list is displayed
    const activityList = page.getByTestId('activity-list');

    await expect(activityList).toBeVisible();

    // Mock empty activity data
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 0,
          pages: 0,
          comments: 0,
          views: 0,
        },
      });
    });

    await expect(activityList).toContainText('Your site is quiet');

    // Verify activity items are displayed
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 3,
          pages: 2,
          comments: 5,
          views: 100,
        },
      });
    });

    await expect(activityList).toContainText('Recent Posts: 3');
    await expect(activityList).toContainText('Recent Comments: 5');
  });

  test('View Detailed Stats', async ({ page }) => {
    await page.goto('/dashboard');

    // Mock stats data
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 3,
          pages: 2,
          comments: 5,
          views: 100,
        },
      });
    });

    // Click on Posts stats card
    const postsCard = page.getByTestId('stats-card-posts');
    await sentinel.click(postsCard);

    // Verify navigation to detailed stats page
    await expect(page).toHaveURL(/\/stats\/posts/);

    // Mock navigation failure
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' },
      });
    });

    await sentinel.click(postsCard);
    await expect(page.getByText('Failed to load details')).toBeVisible();
  });

  test('Handle Loading States', async ({ page }) => {
    await page.goto('/dashboard');

    // Mock API loading state
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        status: 200,
        json: {
          posts: 3,
          pages: 2,
          comments: 5,
          views: 100,
        },
      });
    });

    // Verify skeleton loaders are displayed
    const postsCard = page.getByTestId('stats-card-posts');
    await expect(postsCard).toBeVisible();
    await expect(postsCard).toHaveClass(/skeleton/);

    // Mock loading failure
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' },
      });
    });

    await expect(page.getByText('Failed to load dashboard')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('View Greeting Based on Time', async ({ page }) => {
    await page.goto('/dashboard');

    // Mock user data
    await page.route('**/api/users/me', (route) => {
      route.fulfill({
        json: {
          id: 1,
          name: 'Admin User',
          role: 'admin',
        },
      });
    });

    // Mock time calculation
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 3,
          pages: 2,
          comments: 5,
          views: 100,
        },
      });
    });

    // Verify greeting is displayed
    const greeting = page.getByText(/Good morning|Good afternoon|Good evening/);
    await expect(greeting).toBeVisible();

    // Mock time calculation failure
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' },
      });
    });

    await expect(page.getByText('Hello')).toBeVisible();
  });

  test('Handle Empty Stats', async ({ page }) => {
    await page.goto('/dashboard');

    // Mock empty stats
    await page.route('**/api/dashboard/stats', (route) => {
      route.fulfill({
        json: {
          posts: 0,
          pages: 0,
          comments: 0,
          views: 0,
        },
      });
    });

    // Verify empty state indicators
    const postsCard = page.getByTestId('stats-card-posts');
    await expect(postsCard).toContainText('0');
    await expect(postsCard).toHaveClass(/empty/);

    // Verify CTA for creating content
    await expect(page.getByRole('button', { name: 'Create your first post' })).toBeVisible();
  });
});