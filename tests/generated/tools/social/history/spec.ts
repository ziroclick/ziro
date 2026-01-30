import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Post History | ZIRO Admin', () => {

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
  const HISTORY_LIMIT = parseInt(process.env.NEXT_PUBLIC_SOCIAL_HISTORY_LIMIT) || 20;

  test('View and Filter Social Post History', async ({ page }) => {
    // Given I am on the Social History page, when I load the page, then I see a list of all social posts
    await sentinel.goto(page, '/admin/social/history');
    await expect(page.getByRole('heading', { name: 'Social Post History' })).toBeVisible();

    // Verify initial list
    const posts = page.getByRole('listitem');
    await expect(posts).toHaveCount(0); // Will be populated by API

    // Simulate API call and verify posts are displayed
    await page.route(`${API_BASE_URL}/api/social/history`, (route) => {
      route.fulfill({
        json: {
          posts: [
            { id: 'post-1', platform: 'Twitter', status: 'published', published_at: '2024-01-01T00:00:00Z', original_content: 'Hello World', media_count: 0 },
            { id: 'post-2', platform: 'Instagram', status: 'failed', published_at: '2024-01-02T00:00:00Z', original_content: 'Goodbye', media_count: 1 }
          ],
          total: 2,
          limit: HISTORY_LIMIT
        }
      });
    });

    await expect(posts).toHaveCount(2);
    await expect(page.getByText('Twitter')).toBeVisible();
    await expect(page.getByText('Instagram')).toBeVisible();
    await expect(page.getByText('published')).toBeVisible();
    await expect(page.getByText('failed')).toBeVisible();

    // Apply platform filter (e.g., "Twitter")
    await sentinel.fill(page.getByLabel('Platform Filter'), 'Twitter');
    await sentinel.click(page.getByLabel('Apply Filter'));

    await expect(posts).toHaveCount(1);
    await expect(page.getByText('Twitter')).toBeVisible();
    await expect(page.getByText('Instagram')).not.toBeVisible();

    // Apply status filter (e.g., "failed")
    await sentinel.fill(page.getByLabel('Status Filter'), 'failed');
    await sentinel.click(page.getByLabel('Apply Filter'));

    await expect(posts).toHaveCount(1);
    await expect(page.getByText('failed')).toBeVisible();
    await expect(page.getByText('published')).not.toBeVisible();

    // Edge: When no posts match the filters, display "No posts found"
    await sentinel.fill(page.getByLabel('Platform Filter'), 'Facebook');
    await sentinel.click(page.getByLabel('Apply Filter'));
    await expect(page.getByText('No posts found')).toBeVisible();
    await expect(page.getByText('Clear filters')).toBeVisible();

    // Error: When API returns error, display "Something went wrong"
    await page.route(`${API_BASE_URL}/api/social/history`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Server error' }
      });
    });

    await sentinel.click(page.getByLabel('Apply Filter'));
    await expect(page.getByText('Something went wrong')).toBeVisible();
  });

  test('Manage Individual Posts', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I click on a post, when I open the "Manage Post" modal, then I see the post details
    const post = page.getByRole('listitem').nth(0);
    await sentinel.click(post);

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Post ID: post-1')).toBeVisible();
    await expect(page.getByText('Platform: Twitter')).toBeVisible();
    await expect(page.getByText('Status: published')).toBeVisible();

    // Given I click "Delete" in the modal, when I confirm, then the post is removed
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await sentinel.click(page.getByRole('button', { name: 'Yes, delete it' }));

    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(post).not.toBeVisible();

    // Given I click "Save" in the modal, when I submit, then the post status is updated
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Error: If saving fails, display "Failed to update post"
    await page.route(`${API_BASE_URL}/api/social/history/post-1`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to update' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await expect(page.getByText('Failed to update post. Please try again.')).toBeVisible();

    // Edge: If a post has already been published, "Re-Schedule" option is disabled
    await sentinel.click(page.getByRole('button', { name: 'Close' }));
    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByRole('button', { name: 'Re-Schedule' })).toBeDisabled();
  });

  test('Filter by Platform and Status', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I select "Twitter" from the platform dropdown, then only Twitter posts are displayed
    await sentinel.selectOption(page.getByLabel('Platform Filter'), 'Twitter');
    await sentinel.click(page.getByLabel('Apply Filter'));

    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Twitter')).toBeVisible();

    // Given I select "failed" from the status dropdown, then only failed posts are displayed
    await sentinel.selectOption(page.getByLabel('Status Filter'), 'failed');
    await sentinel.click(page.getByLabel('Apply Filter'));

    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('failed')).toBeVisible();

    // Given I have applied multiple filters, when I clear them, then all posts are displayed
    await sentinel.click(page.getByLabel('Clear filters'));
    await expect(page.getByRole('listitem')).toHaveCount(2);

    // Error: If a filter value is invalid, display "Invalid filter value"
    await sentinel.selectOption(page.getByLabel('Platform Filter'), 'Facebook');
    await sentinel.click(page.getByLabel('Apply Filter'));
    await expect(page.getByText('Filter value is invalid. Please select a valid option.')).toBeVisible();

    // Edge: If a platform has no posts, display "No posts for this platform"
    await sentinel.selectOption(page.getByLabel('Platform Filter'), 'Facebook');
    await sentinel.click(page.getByLabel('Apply Filter'));
    await expect(page.getByText('No posts for this platform')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Clear filter' })).toBeVisible();
  });

  test('Delete a Post from History', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I select a post, when I click "Delete", then a confirmation modal appears
    const post = page.getByRole('listitem').nth(0);
    await sentinel.click(post);
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Given I confirm deletion, when I click "Yes", then the post is removed
    await sentinel.click(page.getByRole('button', { name: 'Yes, delete it' }));

    // Error: If deletion fails, display "Failed to delete post"
    await page.route(`${API_BASE_URL}/api/social/history/post-1`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to delete' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Yes, delete it' }));
    await expect(page.getByText('Failed to delete post. Please try again.')).toBeVisible();

    // Edge: If the post is currently scheduled, display warning
    await sentinel.click(page.getByRole('button', { name: 'Close' }));
    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByText('This post is scheduled. Deleting it may affect future scheduling.')).toBeVisible();
  });

  test('View Post Details', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I click on a post, when I open the modal, then I see the post's details
    const post = page.getByRole('listitem').nth(0);
    await sentinel.click(post);

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Post ID: post-1')).toBeVisible();
    await expect(page.getByText('Platform: Twitter')).toBeVisible();
    await expect(page.getByText('Status: published')).toBeVisible();

    // Given I scroll through the post details, when I reach the end, then I see a "Close" button
    await page.getByRole('button', { name: 'Close' }).click();

    // Given I have multiple posts, when I open a new one, then the previous one is closed
    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).not.toBeEmpty();

    // Error: If post details are not available, display "Post details not available"
    await page.route(`${API_BASE_URL}/api/social/history/post-2`, (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Post not found' }
      });
    });

    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByText('Post details not available')).toBeVisible();

    // Edge: If the post has no media, display "No media attached"
    await expect(page.getByText('No media attached')).toBeVisible();
  });

  test('Re-Schedule a Post', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I open the "Manage Post" modal, when I click "Re-Schedule", then I see a date picker
    const post = page.getByRole('listitem').nth(0);
    await sentinel.click(post);
    await sentinel.click(page.getByRole('button', { name: 'Re-Schedule' }));

    // Given I select a new date, when I click "Save", then the post status is updated
    await page.getByLabel('New Publish Date').click();
    await page.getByLabel('New Publish Date').fill('2024-01-15');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Error: If re-scheduling fails, display "Failed to re-schedule post"
    await page.route(`${API_BASE_URL}/api/social/history/post-1`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to re-schedule' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await expect(page.getByText('Failed to re-schedule post. Please try again.')).toBeVisible();

    // Edge: If the post is already scheduled, display "This post is already scheduled"
    await sentinel.click(page.getByRole('button', { name: 'Close' }));
    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByText('This post is already scheduled')).toBeVisible();
  });

  test('Export Post History', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I am on the Social History page, when I click "Export", then I see a download button
    await sentinel.click(page.getByRole('button', { name: 'Export' }));

    // Given I click "Export", when I select a format (CSV/Excel), then the data is downloaded
    await sentinel.click(page.getByLabel('Export Format').nth(0)); // CSV
    await page.getByLabel('Export Format').nth(0).click();
    await expect(page.getByText('Exporting as CSV...')).toBeVisible();

    // Error: If export fails, display "Failed to export data"
    await page.route(`${API_BASE_URL}/api/social/history/export`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to export' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await expect(page.getByText('Failed to export data. Please try again.')).toBeVisible();

    // Edge: If no posts are available, display "No data to export"
    await page.route(`${API_BASE_URL}/api/social/history`, (route) => {
      route.fulfill({
        json: {
          posts: [],
          total: 0,
          limit: HISTORY_LIMIT
        }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await expect(page.getByText('No data to export')).toBeVisible();
  });

  test('View Post Performance Metrics', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I am on the Social History page, when I hover over a post, then I see a tooltip with basic metrics
    const post = page.getByRole('listitem').nth(0);
    await post.hover();
    await expect(post).toHaveAttribute('data-tooltip', 'Engagement: 5%, Impressions: 1000, Clicks: 50');

    // Given I click on a post, when I open the modal, then I see detailed metrics
    await sentinel.click(post);
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Engagement: 5%')).toBeVisible();
    await expect(page.getByText('Impressions: 1000')).toBeVisible();
    await expect(page.getByText('Clicks: 50')).toBeVisible();

    // Error: If metrics are not available, display "Metrics not available"
    await page.route(`${API_BASE_URL}/api/social/history/post-1/metrics`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Metrics not available' }
      });
    });

    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByText('Metrics not available')).toBeVisible();

    // Edge: If a post has no metrics, display "No metrics available"
    await expect(page.getByText('No metrics available')).toBeVisible();
  });

  test('Search by Post ID or Content', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I am on the Social History page, when I type in the search bar, then the list filters
    await sentinel.fill(page.getByLabel('Search'), 'Hello');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Hello World')).toBeVisible();

    // Given I search by post ID, when I enter a valid ID, then I see the post with that ID
    await sentinel.fill(page.getByLabel('Search'), 'post-1');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Post ID: post-1')).toBeVisible();

    // Given I search by content, when I enter a keyword, then I see posts containing that keyword
    await sentinel.fill(page.getByLabel('Search'), 'Goodbye');
    await expect(page.getByRole('listitem')).toHaveCount(1);
    await expect(page.getByText('Goodbye')).toBeVisible();

    // Error: If search term is too short, display "Search term is too short"
    await sentinel.fill(page.getByLabel('Search'), 'a');
    await expect(page.getByText('Search term must be at least 3 characters.')).toBeVisible();

    // Edge: If no posts match, display "No posts found matching your search"
    await sentinel.fill(page.getByLabel('Search'), 'nonexistent');
    await expect(page.getByText('No posts found matching your search')).toBeVisible();
  });

  test('View Post Timeline', async ({ page }) => {
    await sentinel.goto(page, '/admin/social/history');

    // Given I am on the Social History page, when I click on a post, then I see its timeline
    const post = page.getByRole('listitem').nth(0);
    await sentinel.click(post);

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Timeline')).toBeVisible();

    // Given I have multiple posts, when I open a new one, then the previous one is closed
    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).not.toBeEmpty();

    // Error: If timeline data is not available, display "Timeline data not available"
    await page.route(`${API_BASE_URL}/api/social/history/post-1/timeline`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Timeline data not available' }
      });
    });

    await sentinel.click(page.getByRole('listitem').nth(1));
    await expect(page.getByText('Timeline data not available')).toBeVisible();
  });
});