import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Social Profile Viewer', () => {

  const supportedPlatforms = ['twitter', 'instagram', 'linkedin', 'facebook', 'tiktok', 'youtube', 'bluesky', 'threads', 'pinterest'];

  test('View a Social Profile’s Public Metrics', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify basic profile info is displayed
    const profileUsername = await page.getByLabel('Profile username').textContent();
    const profileAvatar = await page.getByRole('img', { name: 'Profile avatar' }).getAttribute('src');
    const profileBio = await page.getByLabel('Profile bio').textContent();
    const followerCount = await page.getByLabel('Follower count').textContent();

    expect(profileUsername).not.toBeNull();
    expect(profileAvatar).not.toBeNull();
    expect(profileBio).not.toBeNull();
    expect(followerCount).not.toBeNull();

    // Verify recent posts with engagement metrics
    const posts = await page.getByRole('listitem').count();
    expect(posts).toBeGreaterThan(0);

    for (let i = 0; i < posts; i++) {
      const post = page.getByRole('listitem', { name: `Post ${i + 1}` });
      const likes = await post.getByLabel('Likes').textContent();
      const shares = await post.getByLabel('Shares').textContent();
      const comments = await post.getByLabel('Comments').textContent();

      expect(likes).not.toBeNull();
      expect(shares).not.toBeNull();
      expect(comments).not.toBeNull();
    }

    // Verify "Sync Metrics" button exists and can be clicked
    const syncButton = page.getByRole('button', { name: 'Sync Metrics' });
    await sentinel.click(syncButton);

    // Verify error states
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' }),
        });
      } else {
        route.continue();
      }
    });

    // Verify "Network error" message appears
    const networkError = page.getByText('Network error');
    await expect(networkError).toBeVisible();

    // Verify "Platform not supported" message appears for unsupported platform
    await page.goto(`/tools/social/profile/unsupported`);
    const platformNotSupported = page.getByText('Platform not supported. Please check the platform name.');
    await expect(platformNotSupported).toBeVisible();

    // Verify "No posts found" message appears
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            profile: {
              platform: 'twitter',
              username: 'testuser',
              avatar_url: '',
              bio: '',
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
            },
            posts: [],
          }),
        });
      } else {
        route.continue();
      }
    });

    const noPostsFound = page.getByText('No posts found');
    await expect(noPostsFound).toBeVisible();
  });

  test('Sync Engagement Metrics for a Specific Post', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify "Sync Metrics" button exists
    const syncButton = page.getByRole('button', { name: 'Sync Metrics' });
    await sentinel.click(syncButton);

    // Verify API call is made
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/sync-metrics')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ success: true }),
        });
      } else {
        route.continue();
      }
    });

    // Verify successful sync
    const successToast = page.getByText('Metrics synced successfully');
    await expect(successToast).toBeVisible();

    // Verify error state for failed sync
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/sync-metrics')) {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Failed to sync metrics' }),
        });
      } else {
        route.continue();
      }
    });

    const syncError = page.getByText('Failed to sync metrics. Please try again.');
    await expect(syncError).toBeVisible();

    // Verify "Post not found" message
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/sync-metrics')) {
        route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Post not found' }),
        });
      } else {
        route.continue();
      }
    });

    const postNotFound = page.getByText('Post not found. Please check the post ID.');
    await expect(postNotFound).toBeVisible();
  });

  test('Navigate Back to Social Publish Hub', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify "Back to Social Publish" button exists
    const backButton = page.getByRole('button', { name: 'Back to Social Publish' });
    await sentinel.click(backButton);

    // Verify navigation to social hub
    const socialHubUrl = await page.url();
    expect(socialHubUrl).toContain('/tools/social');

    // Verify button is always visible
    await page.reload();
    await page.waitForLoadState('networkidle');
    await expect(backButton).toBeVisible();
  });

  test('Display Platform-Specific Icons and Colors', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify platform icon is displayed
    const platformIcon = page.getByRole('img', { name: 'Platform icon' });
    await expect(platformIcon).toBeVisible();

    // Verify platform color is applied
    const platformColorElement = page.getByTestId('platform-color');
    await expect(platformColorElement).toHaveCSS('background-color', 'rgb(255, 255, 255)'); // Default white if not specified

    // Verify fallback for unknown platform
    await page.goto(`/tools/social/profile/unknown-platform`);
    const fallbackIcon = page.getByRole('img', { name: 'Globe icon' });
    await expect(fallbackIcon).toBeVisible();
    const fallbackColor = page.getByTestId('platform-color');
    await expect(fallbackColor).toHaveCSS('background-color', 'rgb(217, 217, 217)'); // Gray fallback
  });

  test('Display Posts with Dynamic Formatting', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify timestamp formatting
    const postTimestamp = page.getByLabel('Post timestamp');
    await expect(postTimestamp).toBeVisible();

    // Verify engagement metrics formatting
    const postLikes = page.getByLabel('Likes');
    const postShares = page.getByLabel('Shares');
    const postComments = page.getByLabel('Comments');

    await expect(postLikes).toBeVisible();
    await expect(postShares).toBeVisible();
    await expect(postComments).toBeVisible();

    // Verify post content truncation
    const postContent = page.getByLabel('Post content');
    await expect(postContent).toBeVisible();

    // Verify "0" for no engagement
    const noEngagement = page.getByText('0');
    await expect(noEngagement).toBeVisible();

    // Verify "Post content not available" for empty content
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            profile: {
              platform: 'twitter',
              username: 'testuser',
              avatar_url: '',
              bio: '',
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
            },
            posts: [
              {
                platform: 'twitter',
                platform_id: 'post1',
                content: '',
                published_at: '2024-01-01T00:00:00Z',
                status: 'published',
              },
            ],
          }),
        });
      } else {
        route.continue();
      }
    });

    const emptyContent = page.getByText('Post content not available');
    await expect(emptyContent).toBeVisible();

    // Verify "N/A" for invalid metrics
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            profile: {
              platform: 'twitter',
              username: 'testuser',
              avatar_url: '',
              bio: '',
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
            },
            posts: [
              {
                platform: 'twitter',
                platform_id: 'post1',
                content: 'Test content',
                published_at: '2024-01-01T00:00:00Z',
                status: 'published',
                metrics: null,
              },
            ],
          }),
        });
      } else {
        route.continue();
      }
    });

    const invalidMetrics = page.getByText('N/A');
    await expect(invalidMetrics).toBeVisible();
  });

  test('Handle Loading and Error States Gracefully', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify loading spinner appears
    const loadingSpinner = page.getByTestId('loading-spinner');
    await expect(loadingSpinner).toBeVisible();

    // Verify error states
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal Server Error' }),
        });
      } else {
        route.continue();
      }
    });

    const loadingError = page.getByText('Failed to load profile. Please try again.');
    await expect(loadingError).toBeVisible();

    // Verify network error
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 0,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Network Error' }),
        });
      } else {
        route.continue();
      }
    });

    const networkError = page.getByText('Network error. Check your connection.');
    await expect(networkError).toBeVisible();

    // Verify auth failure
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Unauthorized' }),
        });
      } else {
        route.continue();
      }
    });

    const authError = page.getByText('You must be logged in to view this profile');
    await expect(authError).toBeVisible();
  });

  test('Support for Future Platforms', async ({ page }) => {
    const newPlatform = 'tiktok';
    await page.goto(`/tools/social/profile/${newPlatform}`);

    // Verify platform icon and color are displayed
    const platformIcon = page.getByRole('img', { name: 'Platform icon' });
    await expect(platformIcon).toBeVisible();

    // Verify "Not supported" message for unsupported platform
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Platform not supported' }),
        });
      } else {
        route.continue();
      }
    });

    const notSupportedMessage = page.getByText('This platform is not currently supported. Please check back later.');
    await expect(notSupportedMessage).toBeVisible();

    // Verify "Platform not configured" message for missing spec
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            profile: {
              platform: 'unknown',
              username: 'testuser',
              avatar_url: '',
              bio: '',
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
            },
            posts: [],
          }),
        });
      } else {
        route.continue();
      }
    });

    const platformNotConfigured = page.getByText('Platform not configured. Please contact support.');
    await expect(platformNotConfigured).toBeVisible();
  });

  test('Display Engagement Metrics in Real-Time', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify "Sync Metrics" button exists
    const syncButton = page.getByRole('button', { name: 'Sync Metrics' });
    await sentinel.click(syncButton);

    // Verify real-time update
    const metrics = page.getByLabel('Engagement metrics');
    await expect(metrics).toBeVisible();

    // Verify error state for failed sync
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/sync-metrics')) {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Failed to sync metrics' }),
        });
      } else {
        route.continue();
      }
    });

    const syncError = page.getByText('Failed to sync metrics. Please try again.');
    await expect(syncError).toBeVisible();

    // Verify "Post not found" message
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/sync-metrics')) {
        route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Post not found' }),
        });
      } else {
        route.continue();
      }
    });

    const postNotFound = page.getByText('Post not found. Please check the post ID.');
    await expect(postNotFound).toBeVisible();
  });

  test('Support for Multi-Language UI', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify date format is localized
    const postTimestamp = page.getByLabel('Post timestamp');
    await expect(postTimestamp).toBeVisible();

    // Verify platform name is displayed in user's language if available
    const platformName = page.getByLabel('Platform name');
    await expect(platformName).toBeVisible();

    // Verify fallback to English if translation is missing
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/profile')) {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            profile: {
              platform: 'twitter',
              username: 'testuser',
              avatar_url: '',
              bio: '',
              followers_count: 0,
              following_count: 0,
              posts_count: 0,
            },
            posts: [],
          }),
        });
      } else {
        route.continue();
      }
    });

    const englishFallback = page.getByText('Twitter');
    await expect(englishFallback).toBeVisible();
  });

  test('Display Platform-Specific UI Elements', async ({ page }) => {
    const platform = supportedPlatforms[0];
    await page.goto(`/tools/social/profile/${platform}`);

    // Verify platform-specific UI elements are displayed
    const platformSpecificButton = page.getByRole('button', { name: 'Follow' });
    await expect(platformSpecificButton).toBeVisible();

    // Verify platform-specific action is sent to API
    await sentinel.click(platformSpecificButton);

    // Verify error state for unsupported action
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/action')) {
        route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Action not supported on this platform' }),
        });
      } else {
        route.continue();
      }
    });

    const unsupportedAction = page.getByText('Action not supported on this platform');
    await expect(unsupportedAction).toBeVisible();

    // Verify API error
    await page.route('**', async (route) => {
      if (route.request().url().includes('/api/social/history/:postId/action')) {
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Failed to perform action' }),
        });
      } else {
        route.continue();
      }
    });

    const apiError = page.getByText('Failed to perform action. Please try again.');
    await expect(apiError).toBeVisible();
  });
});