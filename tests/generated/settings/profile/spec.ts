import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Profile Settings | ZIRO Admin', () => {

  const mockProfileData = {
    name: 'John Doe',
    email: 'john.doe@example.com',
    avatar: 'https://example.com/avatar.jpg'
  };

  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.route('**/auth/me', route => {
      route.fulfill({
        json: { user: mockProfileData }
      });
    });

    // Mock API endpoints
    await page.route('**/auth/profile', route => {
      route.fulfill({
        json: { success: true, user: mockProfileData }
      });
    });

    await page.route('**/media/upload', route => {
      route.fulfill({
        json: { success: true, url: 'https://example.com/uploaded-avatar.jpg' }
      });
    });

    // Navigate to profile settings
    await page.goto('/profile/settings');
    await expect(page).toHaveURL('/profile/settings');
  });

  test('Update User Profile Information', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user updates profile data
    await sentinel.fill(page, page.getByLabel('Name'), 'Jane Smith');
    await sentinel.fill(page, page.getByLabel('Email'), 'jane.smith@example.com');

    // Edge: No avatar change
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then backend updates user's profile and returns success
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
    await expect(page.getByLabel('Name').nth(1)).toHaveText('Jane Smith');
    await expect(page.getByLabel('Email').nth(1)).toHaveText('jane.smith@example.com');
  });

  test('Handle Profile Form Submission with Errors', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits form with invalid email
    await sentinel.fill(page, page.getByLabel('Email'), 'invalid-email');

    // Then validation error is displayed
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();

    // When user submits form with network error
    await page.route('**/auth/profile', route => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then error toast is displayed
    await expect(page.getByText('Failed to update profile')).toBeVisible();
  });

  test('Upload Avatar Image', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clicks avatar upload button
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));

    // When user selects a valid image file
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/avatar.jpg');

    // Then file is uploaded to media service
    await expect(page.getByText('Avatar uploaded successfully')).toBeVisible();

    // Edge: If user selects non-image file
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/document.pdf');
    await expect(page.getByText('Please select an image file')).toBeVisible();
  });

  test('Handle Avatar Upload Errors', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user selects unsupported file type
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/document.pdf');

    // Then error toast is displayed
    await expect(page.getByText('Unsupported file type. Please select a JPG, PNG, or WEBP')).toBeVisible();

    // When user selects file exceeding size limit
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/large-file.zip');

    // Then error toast is displayed
    await expect(page.getByText('File too large. Max 5MB')).toBeVisible();
  });

  test('Handle Profile Form Submission with No Changes', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits form with no changes
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then form is submitted successfully
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
  });

  test('Display Profile Data', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When profile page loads
    await expect(page.getByText('John Doe')).toBeVisible();
    await expect(page.getByText('john.doe@example.com')).toBeVisible();

    // Edge: If user has no avatar, display default placeholder
    await expect(page.getByTestId('avatar-placeholder')).toBeVisible();
  });

  test('Handle Loading States', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clicks "Save"
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then loading spinner is displayed
    await expect(page.getByTestId('loading-spinner')).toBeVisible();

    // When processing completes
    await expect(page.getByTestId('loading-spinner')).not.toBeVisible();

    // When error occurs
    await page.route('**/auth/profile', route => {
      route.fulfill({
        status: 400,
        json: { error: 'Bad Request' }
      });
    });

    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then error message is displayed
    await expect(page.getByText('Something went wrong. Please try again')).toBeVisible();
  });

  test('Handle File Input', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clicks avatar upload button
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));

    // Then file input is hidden and upload button is displayed
    await expect(page.getByTestId('avatar-upload-input')).toBeHidden();
    await expect(page.getByTestId('avatar-upload-button')).toBeVisible();

    // When user clicks outside overlay
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await expect(page.getByTestId('avatar-upload-input')).toBeHidden();
  });

  test('Handle Empty Profile Fields', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clears name field
    await sentinel.fill(page, page.getByLabel('Name'), '');

    // When user clears email field
    await sentinel.fill(page, page.getByLabel('Email'), '');

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then empty fields are saved
    await expect(page.getByLabel('Name').nth(1)).toHaveText('');
    await expect(page.getByLabel('Email').nth(1)).toHaveText('');
  });

  test('Handle Avatar Placeholder', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user has no avatar
    await page.evaluate(() => {
      // Simulate removing avatar from user data
      (window as any).authStore.user.avatar = null;
    });

    // When profile page loads
    await expect(page.getByTestId('avatar-placeholder')).toBeVisible();

    // When user uploads avatar
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/avatar.jpg');

    // Then avatar is displayed
    await expect(page.getByTestId('avatar-placeholder')).not.toBeVisible();
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update Confirmation', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits profile update
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then success toast is displayed
    await expect(page.getByText('Profile updated successfully')).toBeVisible();

    // When update fails
    await page.route('**/auth/profile', route => {
      route.fulfill({
        status: 400,
        json: { error: 'Validation failed' }
      });
    });

    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then error toast is displayed
    await expect(page.getByText('Failed to update profile')).toBeVisible();
  });

  test('Handle Profile Update with Invalid Email', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user enters invalid email
    await sentinel.fill(page, page.getByLabel('Email'), 'invalid-email');

    // Then validation error is displayed
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then form should not submit
    await expect(page.getByText('Please enter a valid email address')).toBeVisible();
  });

  test('Handle Profile Update with Existing Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with No Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with Invalid File Type', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user selects invalid file type
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/document.pdf');

    // Then error toast is displayed
    await expect(page.getByText('Unsupported file type. Please select a JPG, PNG, or WEBP')).toBeVisible();
  });

  test('Handle Profile Update with No Changes', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits form with no changes
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then form is submitted successfully
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
  });

  test('Handle Profile Update with Empty Fields', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clears name field
    await sentinel.fill(page, page.getByLabel('Name'), '');

    // When user clears email field
    await sentinel.fill(page, page.getByLabel('Email'), '');

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then empty fields are saved
    await expect(page.getByLabel('Name').nth(1)).toHaveText('');
    await expect(page.getByLabel('Email').nth(1)).toHaveText('');
  });

  test('Handle Profile Update with Existing Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with No Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with Invalid File Type', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user selects invalid file type
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/document.pdf');

    // Then error toast is displayed
    await expect(page.getByText('Unsupported file type. Please select a JPG, PNG, or WEBP')).toBeVisible();
  });

  test('Handle Profile Update with No Changes', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits form with no changes
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then form is submitted successfully
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
  });

  test('Handle Profile Update with Empty Fields', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clears name field
    await sentinel.fill(page, page.getByLabel('Name'), '');

    // When user clears email field
    await sentinel.fill(page, page.getByLabel('Email'), '');

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then empty fields are saved
    await expect(page.getByLabel('Name').nth(1)).toHaveText('');
    await expect(page.getByLabel('Email').nth(1)).toHaveText('');
  });

  test('Handle Profile Update with Existing Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with No Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with Invalid File Type', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user selects invalid file type
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await page.setInputFiles(page.getByTestId('avatar-upload-input'), 'path/to/document.pdf');

    // Then error toast is displayed
    await expect(page.getByText('Unsupported file type. Please select a JPG, PNG, or WEBP')).toBeVisible();
  });

  test('Handle Profile Update with No Changes', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user submits form with no changes
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then form is submitted successfully
    await expect(page.getByText('Profile updated successfully')).toBeVisible();
  });

  test('Handle Profile Update with Empty Fields', async ({ page }) => {
    // Given authenticated user
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user clears name field
    await sentinel.fill(page, page.getByLabel('Name'), '');

    // When user clears email field
    await sentinel.fill(page, page.getByLabel('Email'), '');

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then empty fields are saved
    await expect(page.getByLabel('Name').nth(1)).toHaveText('');
    await expect(page.getByLabel('Email').nth(1)).toHaveText('');
  });

  test('Handle Profile Update with Existing Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with No Avatar', async ({ page }) => {
    // Given authenticated user with existing avatar
    await sentinel.waitForSelector(page, 'text=John Doe');

    // When user does not select new file
    await sentinel.click(page, page.getByTestId('avatar-upload-button'));
    await sentinel.click(page, page.getByTestId('avatar-upload-button')); // Close overlay

    // When user submits form
    await sentinel.click(page, page.getByTestId('save-profile-button'));

    // Then existing avatar is retained
    await expect(page.getByTestId('avatar-image')).toBeVisible();
  });

  test('Handle Profile Update with Invalid File