import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Social Integration & Publishing', () => {

  test('Connect to a New Social Platform', async ({ page }) => {
    await page.goto('/social-tools');

    // Given I am on the Social Tools page
    await sentinel.waitForSelector(page, 'text=Social Tools');

    // When I click "Connect" for a platform
    await sentinel.click(page.getByRole('button', { name: 'Connect' }));

    // Then the platform-specific connection modal appears
    await sentinel.waitForSelector(page, 'text=Connect to Social Platform');

    // Given I am connecting to Bluesky
    await sentinel.click(page.getByLabel('Bluesky'));

    // When I submit valid credentials
    await sentinel.fill(page.getByLabel('Handle'), 'bluesky_user');
    await sentinel.fill(page.getByLabel('App Password'), 'valid_app_password');
    await sentinel.click(page.getByRole('button', { name: 'Connect' }));

    // Then the connection is established and the platform appears in my connected accounts
    await sentinel.waitForSelector(page, 'text=Bluesky Connected');
    await expect(page.getByText('Bluesky Connected')).toBeVisible();

    // Error: When connection fails, I see a clear error message
    await sentinel.click(page.getByRole('button', { name: 'Connect' }));
    await sentinel.waitForSelector(page, 'text=Invalid handle or app password. Please check your credentials.');

    // Edge: If the platform is not supported, I see a "Coming Soon" message
    await sentinel.click(page.getByLabel('Unsupported Platform'));
    await sentinel.waitForSelector(page, 'text=This platform is not currently supported. Please check back later.');
  });

  test('Publish Content to Social Platforms', async ({ page }) => {
    // Given I have content ready
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test blog post.');

    // When I click "Publish to Social"
    await sentinel.click(page.getByRole('button', { name: 'Publish to Social' }));

    // Then the content is formatted according to platform specifications
    await sentinel.waitForSelector(page, 'text=Content formatted for social platforms');

    // Given I have multiple platforms connected
    await page.goto('/social-tools');
    await sentinel.waitForSelector(page, 'text=Connected Platforms');

    // When I select "Publish to All"
    await sentinel.click(page.getByRole('button', { name: 'Publish to All' }));

    // Then the content is published to all connected platforms
    await sentinel.waitForSelector(page, 'text=Published to all platforms');

    // Given I have a platform with custom content enabled
    await sentinel.click(page.getByLabel('Enable Custom Content for Bluesky'));
    await sentinel.click(page.getByRole('button', { name: 'Publish to Social' }));

    // Then the custom content is included in the post
    await sentinel.waitForSelector(page, 'text=Custom content included');

    // Error: If a platform is not connected, I see a warning
    await sentinel.click(page.getByRole('button', { name: 'Publish to All' }));
    await sentinel.waitForSelector(page, 'text=Platform X is not connected');

    // Edge: If a platform has character limits, the content is truncated appropriately
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds character limits for some platforms.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to Social' }));
    await sentinel.waitForSelector(page, 'text=Content truncated to fit platform limits');
  });

  test('Manage Social Platform Connections', async ({ page }) => {
    // Given I am on the Social Tools page
    await page.goto('/social-tools');

    // When I click on a platform
    await sentinel.click(page.getByLabel('Bluesky'));

    // Then I see its connection status and options
    await sentinel.waitForSelector(page, 'text=Connected');

    // Given I have a connected platform, when I click "Disconnect"
    await sentinel.click(page.getByRole('button', { name: 'Disconnect' }));

    // Then the platform is disconnected and removed from my connected accounts
    await sentinel.waitForSelector(page, 'text=Disconnected');

    // Given I have a platform with custom content, when I toggle it
    await sentinel.click(page.getByLabel('Enable Custom Content for Bluesky'));

    // Then the custom content is enabled/disabled for that platform
    await sentinel.waitForSelector(page, 'text=Custom content enabled');

    // Error: If I try to disconnect a platform that is currently publishing
    await sentinel.click(page.getByRole('button', { name: 'Disconnect' }));
    await sentinel.waitForSelector(page, 'text=This platform has active content. Disconnecting will stop future posts.');

    // Edge: If I have multiple accounts on the same platform, I can select which one to use for publishing
    await sentinel.click(page.getByLabel('Select Account'));
    await sentinel.selectOption(page.getByLabel('Account'), 'account2');
  });

  test('Preview Social Content Before Publishing', async ({ page }) => {
    // Given I have content ready
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test blog post.');

    // When I click "Preview"
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));

    // Then I see a side-by-side comparison of how the content will appear on each connected platform
    await sentinel.waitForSelector(page, 'text=Preview: Bluesky');

    // Given I have custom content enabled
    await sentinel.click(page.getByLabel('Enable Custom Content for Bluesky'));

    // When I preview
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));

    // Then the custom content is included in the preview
    await sentinel.waitForSelector(page, 'text=Custom content included in preview');

    // Given I have a platform with character limits
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds character limits for some platforms.');

    // When I preview
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));

    // Then the content is truncated appropriately
    await sentinel.waitForSelector(page, 'text=Content truncated to fit platform limits');

    // Error: If a platform is not connected, I see "Platform X is not connected" in the preview
    await sentinel.click(page.getByLabel('Disconnect Bluesky'));
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));
    await sentinel.waitForSelector(page, 'text=Platform X is not connected');

    // Edge: If I have a platform with a different content format, the preview shows the platform-specific formatting
    await sentinel.click(page.getByLabel('Instagram'));
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));
    await sentinel.waitForSelector(page, 'text=Instagram formatting applied');
  });

  test('Handle Social Platform-Specific Requirements', async ({ page }) => {
    // Given I am publishing to Twitter
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test tweet.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));

    // Then the system automatically adds the required hashtag and mentions
    await sentinel.waitForSelector(page, 'text=#hashtag @mention');

    // Given I am publishing to Instagram
    await sentinel.fill(page.getByLabel('Content'), 'This is a test Instagram post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to Instagram' }));

    // Then the system formats it for Instagram's character limits
    await sentinel.waitForSelector(page, 'text=Content formatted for Instagram limits');

    // Given I am publishing to LinkedIn
    await sentinel.fill(page.getByLabel('Content'), 'This is a professional LinkedIn post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to LinkedIn' }));

    // Then the system formats it for LinkedIn's professional tone
    await sentinel.waitForSelector(page, 'text=Professional tone applied');

    // Error: If I exceed a platform's character limit
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds character limits for some platforms.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));
    await sentinel.waitForSelector(page, 'text=Content exceeds character limit for Twitter');

    // Edge: If a platform has specific formatting requirements, the system applies them automatically
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post with required emojis.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));
    await sentinel.waitForSelector(page, 'text=Emojis applied for Twitter');
  });

  test('Handle Social Platform Authentication Issues', async ({ page }) => {
    // Given I am connected to a platform
    await page.goto('/social-tools');
    await sentinel.waitForSelector(page, 'text=Bluesky Connected');

    // When I encounter an authentication error
    await sentinel.click(page.getByRole('button', { name: 'Reconnect' }));

    // Then I can click "Reconnect" to reset my credentials
    await sentinel.waitForSelector(page, 'text=Reconnect to reset credentials');

    // Given I am connected to a platform
    await sentinel.click(page.getByRole('button', { name: 'Refresh Token' }));

    // When I encounter a token expiration
    await sentinel.waitForSelector(page, 'text=Refresh token to renew access');

    // Error: If I encounter an authentication error, I see a clear message
    await sentinel.click(page.getByRole('button', { name: 'Reconnect' }));
    await sentinel.waitForSelector(page, 'text=Authentication error. Please reconnect or contact support.');

    // Edge: If I have multiple accounts on the same platform, I can select which one to reconnect
    await sentinel.click(page.getByLabel('Select Account'));
    await sentinel.selectOption(page.getByLabel('Account'), 'account2');
  });

  test('Handle Social Platform Content Limitations', async ({ page }) => {
    // Given I am publishing to a platform with character limits
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds character limits for some platforms.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));

    // Then the system automatically truncates it to fit
    await sentinel.waitForSelector(page, 'text=Content truncated to fit Twitter limits');

    // Given I am publishing to a platform with image size requirements
    await sentinel.uploadFile(page.getByLabel('Upload Image'), 'path/to/image.jpg');

    // When I upload an image
    await sentinel.waitForSelector(page, 'text=Image resized to fit platform requirements');

    // Given I am publishing to a platform with video length requirements
    await sentinel.uploadFile(page.getByLabel('Upload Video'), 'path/to/video.mp4');

    // When I upload a video
    await sentinel.waitForSelector(page, 'text=Video trimmed to fit platform requirements');

    // Error: If I exceed a platform's content limit
    await sentinel.fill(page.getByLabel('Content'), 'This is a very long content that exceeds character limits for some platforms.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));
    await sentinel.waitForSelector(page, 'text=Content exceeds Twitter limit');

    // Edge: If I have a platform with specific content requirements, the system applies them automatically
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post with required formatting.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to LinkedIn' }));
    await sentinel.waitForSelector(page, 'text=Formatting applied for LinkedIn');
  });

  test('Handle Social Platform Content Formatting', async ({ page }) => {
    // Given I am publishing to a platform that requires emojis
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));

    // Then the system automatically adds the required emojis
    await sentinel.waitForSelector(page, 'text=Emojis added for Twitter');

    // Given I am publishing to a platform that requires hashtags
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to Instagram' }));

    // Then the system automatically adds the required hashtags
    await sentinel.waitForSelector(page, 'text=Hashtags added for Instagram');

    // Given I am publishing to a platform that requires mentions
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to LinkedIn' }));

    // Then the system automatically adds the required mentions
    await sentinel.waitForSelector(page, 'text=Mentions added for LinkedIn');

    // Error: If I enter content that doesn't follow platform formatting
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post without required formatting.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to Twitter' }));
    await sentinel.waitForSelector(page, 'text=Content doesn\'t follow Twitter formatting');

    // Edge: If I have a platform with specific formatting requirements, the system applies them automatically
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post with required formatting.');
    await sentinel.click(page.getByRole('button', { name: 'Publish to LinkedIn' }));
    await sentinel.waitForSelector(page, 'text=Formatting applied for LinkedIn');
  });

  test('Handle Social Platform Content Optimization', async ({ page }) => {
    // Given I am publishing to a platform that requires image compression
    await page.goto('/content-editor');
    await sentinel.uploadFile(page.getByLabel('Upload Image'), 'path/to/image.jpg');

    // When I upload an image
    await sentinel.waitForSelector(page, 'text=Image compressed for platform');

    // Given I am publishing to a platform that requires video encoding
    await sentinel.uploadFile(page.getByLabel('Upload Video'), 'path/to/video.mp4');

    // When I upload a video
    await sentinel.waitForSelector(page, 'text=Video encoded for platform');

    // Given I am publishing to a platform that requires text formatting
    await sentinel.fill(page.getByLabel('Content'), 'This is a test post.');

    // When I enter content
    await sentinel.click(page.getByRole('button', { name: 'Publish to LinkedIn' }));

    // Then the system formats it appropriately
    await sentinel.waitForSelector(page, 'text=Text formatted for LinkedIn');

    // Error: If I upload content that doesn't meet platform requirements
    await sentinel.uploadFile(page.getByLabel('Upload Image'), 'path/to/bad_image.jpg');
    await sentinel.waitForSelector(page, 'text=Content doesn\'t meet platform requirements');

    // Edge: If I have a platform with specific optimization requirements, the system applies them automatically
    await sentinel.uploadFile(page.getByLabel('Upload Video'), 'path/to/bad_video.mp4');
    await sentinel.waitForSelector(page, 'text=Video optimized for platform');
  });

  test('Handle Social Platform Content Scheduling', async ({ page }) => {
    // Given I have content ready
    await page.goto('/content-editor');
    await sentinel.fill(page.getByLabel('Content'), 'This is a test blog post.');

    // When I click "Schedule"
    await sentinel.click(page.getByRole('button', { name: 'Schedule' }));

    // Then I can select a future date and time for publication
    await sentinel.waitForSelector(page, 'text=Select Date and Time');

    // Given I have multiple platforms connected
    await page.goto('/social-tools');
    await sentinel.waitForSelector(page, 'text=Connected Platforms');

    // When I schedule content
    await sentinel.click(page.getByRole('button', { name: 'Schedule' }));
    await sentinel.waitForSelector(page, 'text=Content scheduled for all platforms');

    // Given I have a platform with custom content enabled
    await sentinel.click(page.getByLabel('Enable Custom Content for Bluesky'));

    // When I schedule
    await sentinel.click(page.getByRole('button', { name: 'Schedule' }));

    // Then the custom content is included in the scheduled post
    await sentinel.waitForSelector(page, 'text=Custom content included in scheduled post');

    // Error: If I try to schedule content for a platform that is not connected
    await sentinel.click(page.getByRole('button', { name: 'Schedule' }));
    await sentinel.waitForSelector(page, 'text=Platform X is not connected');

    // Edge: If I have a platform with specific scheduling requirements, the system applies them automatically
    await sentinel.click(page.getByRole('button', { name: 'Schedule' }));
    await sentinel.waitForSelector(page, 'text=Scheduling requirements applied');
  });
});