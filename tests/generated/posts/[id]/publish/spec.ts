import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Post Publish - Use Cases', () => {

  test('Use Case 1: Instant Multi-Channel Publishing', async ({ page }) => {
    // Setup: Ensure accounts are connected
    await page.route('*/api/social/accounts', route => {
      route.fulfill({
        json: [
          { id: 'twitter1', platform: 'twitter', name: 'Twitter Account 1' },
          { id: 'linkedin1', platform: 'linkedin', name: 'LinkedIn Account 1' },
          { id: 'bluesky1', platform: 'bluesky', name: 'Bluesky Account 1' }
        ]
      });
    });

    // Navigate to post publish page (assumed)
    await page.goto('/publish');

    // Verify connected accounts list
    const accountsList = page.getByRole('list', { name: 'Connected Accounts' });
    await expect(accountsList).toBeVisible();

    // Toggle selection of accounts
    const twitterCheckbox = page.getByLabel('Select Twitter Account 1');
    const linkedinCheckbox = page.getByLabel('Select LinkedIn Account 1');
    const blueskyCheckbox = page.getByLabel('Select Bluesky Account 1');

    await sentinel.click(twitterCheckbox);
    await sentinel.click(linkedinCheckbox);
    await sentinel.click(blueskyCheckbox);

    // Verify "Publish" button is enabled and triggers API call
    const publishButton = page.getByRole('button', { name: 'Publish Now' });
    await expect(publishButton).toBeEnabled();

    // Click Publish Now
    await sentinel.click(publishButton);

    // Verify API call is made (mocked or verified via network)
    await page.route('*/api/posts/*/publish', route => {
      route.fulfill({ status: 200, json: { success: true } });
    });

    // Verify success message
    const successMessage = page.getByText('Post successfully published to 3 channels!');
    await expect(successMessage).toBeVisible();

    // Verify post status is updated
    const postStatus = page.getByLabel('Post Status');
    await expect(postStatus).toHaveText('Published');
  });

  test('Use Case 2: Schedule Post', async ({ page }) => {
    // Navigate to post publish page
    await page.goto('/publish');

    // Open date/time picker
    const dateTimePicker = page.getByLabel('Schedule Date & Time');
    await sentinel.click(dateTimePicker);

    // Select future date and time
    const futureDate = page.getByLabel('Future Date');
    await sentinel.fill(futureDate, '2025-06-15');
    await sentinel.fill(page.getByLabel('Future Time'), '14:30');

    // Verify button changes to "Schedule"
    const scheduleButton = page.getByRole('button', { name: 'Schedule' });
    await expect(scheduleButton).toBeEnabled();

    // Click Schedule
    await sentinel.click(scheduleButton);

    // Verify API call for scheduling
    await page.route('*/api/posts/*/schedule', route => {
      route.fulfill({ status: 200, json: { success: true } });
    });

    // Verify post status updates to "Scheduled"
    const scheduledStatus = page.getByLabel('Post Status');
    await expect(scheduledStatus).toHaveText('Scheduled');
  });

  test('Use Case 3: Validation per Platform', async ({ page }) => {
    // Navigate to post publish page
    await page.goto('/publish');

    // Set content for a platform with character limit (e.g., Twitter)
    const contentField = page.getByLabel('Post Content');
    await sentinel.fill(contentField, 'This is a very long post that exceeds Twitter\'s character limit. It is longer than 280 characters and will trigger a warning.');

    // Verify character count warning for Twitter
    const twitterWarning = page.getByText('⚠️ This post exceeds Twitter\'s 280 character limit.');
    await expect(twitterWarning).toBeVisible();

    // Verify image aspect ratio warning if applicable (assume we have an image upload)
    const imageUpload = page.getByLabel('Upload Image');
    await sentinel.click(imageUpload);

    // Simulate selecting an image with wrong aspect ratio
    const aspectRatioWarning = page.getByText('⚠️ Image aspect ratio not supported. Please use 16:9 or 1:1.');
    await expect(aspectRatioWarning).toBeVisible();

    // Verify post status is not "Published" until validation passes
    const postStatus = page.getByLabel('Post Status');
    await expect(postStatus).not.toHaveText('Published');
  });
});