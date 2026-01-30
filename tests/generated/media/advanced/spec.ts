import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Media Library (Advanced)', () => {

  test.use({ storageState: 'auth.json' });

  test('View Media Details', async ({ page }) => {
    // Given I am on the Media Library page
    await page.goto('/media-library');
    await page.waitForSelector('[data-testid="media-library"]');

    // When I click on a media item
    const mediaItem = page.getByTestId('media-item-1');
    await sentinel.click(mediaItem);

    // Then its details are displayed in a modal
    const modal = page.getByRole('dialog');
    await expect(modal).toBeVisible();

    // When I click "Close"
    const closeModal = modal.getByLabel('Close');
    await sentinel.click(closeModal);

    // Then the modal closes
    await expect(modal).not.toBeVisible();

    // When I click "Download"
    await sentinel.click(mediaItem.getByLabel('Download'));

    // Then the file is downloaded
    await page.waitForSelector('[data-testid="download-success"]');

    // Edge: If file is too large, show "Download" button instead of direct download
    const largeFile = page.getByTestId('media-item-large');
    await sentinel.click(largeFile.getByLabel('Download'));
    await expect(page.getByText('Download')).toBeVisible();

    // Error: If file is corrupted or inaccessible, show error message
    const corruptedFile = page.getByTestId('media-item-corrupted');
    await sentinel.click(corruptedFile.getByLabel('Download'));
    await expect(page.getByText('Error: File is corrupted or inaccessible')).toBeVisible();
  });

  test('Handle File Upload Errors', async ({ page }) => {
    // Given I am uploading a file, when it exceeds size limit
    const uploadButton = page.getByLabel('Upload Files');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose files');
    await sentinel.fill(fileInput, 'large-file.zip');

    // Then an error message appears
    await expect(page.getByText('File size exceeds limit of 50MB')).toBeVisible();

    // Given I am uploading a file, when format is invalid
    await sentinel.fill(fileInput, 'invalid-format.txt');
    await expect(page.getByText('Unsupported file type')).toBeVisible();

    // Given I am uploading a file, when server returns error
    await page.route('**/api/media/upload', route => {
      route.abort();
    });
    await sentinel.fill(fileInput, 'valid-file.jpg');
    await expect(page.getByText('Server error: Failed to upload')).toBeVisible();

    // Edge: If multiple files fail, show summary of failed files
    await sentinel.fill(fileInput, 'file1.jpg, file2.jpg');
    await expect(page.getByText('Failed to upload 2 files')).toBeVisible();

    // Error: If network error occurs, show retry button and error message
    await page.route('**/api/media/upload', route => {
      route.abort();
    });
    await sentinel.fill(fileInput, 'valid-file.jpg');
    await expect(page.getByText('Network error: Please retry')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('Handle Empty State', async ({ page }) => {
    // Given I am on the Media Library page, when no media exists
    await page.goto('/media-library');
    await page.waitForSelector('[data-testid="media-library"]');

    // Then show "No media found" message
    await expect(page.getByText('No media found')).toBeVisible();

    // When no media matches search/filter
    await page.getByLabel('Search').fill('nonexistent');
    await page.getByLabel('Search').press('Enter');

    // Then show "No results found" message
    await expect(page.getByText('No results found')).toBeVisible();

    // Edge: If user has uploaded files, show "Upload more" button
    await page.getByLabel('Search').fill('');
    await page.getByLabel('Search').press('Enter');
    await expect(page.getByRole('button', { name: 'Upload more' })).toBeVisible();

    // Error: If empty state is not displayed, show loading spinner
    await page.route('**/api/media', route => {
      route.fulfill({ status: 200, body: '[]' });
    });
    await expect(page.getByRole('status', { name: 'Loading...' })).toBeVisible();
  });

  test('Handle Drag & Drop Upload', async ({ page }) => {
    // Given I am on the Media Library page
    await page.goto('/media-library');
    await page.waitForSelector('[data-testid="media-library"]');

    // When I drag files over the area
    const dropArea = page.getByTestId('drop-area');
    await expect(dropArea).toBeVisible();

    // Visual feedback appears
    await expect(dropArea).toHaveCSS('background-color', 'rgba(0, 0, 0, 0.1)');

    // When I drop files
    const files = ['test.jpg', 'test.mp4'];
    await page.evaluate((fileNames) => {
      const items = fileNames.map(name => ({ name, type: 'application/octet-stream' }));
      const dataTransfer = new DataTransfer();
      items.forEach(item => dataTransfer.items.add(new File([item], item.name, { type: item.type })));
      return dataTransfer;
    }, files);

    // Files are uploaded
    await expect(page.getByText('Files uploaded successfully')).toBeVisible();

    // Edge: If drop area is not visible, show "Drop files here" message
    await page.route('**/api/media/upload', route => {
      route.fulfill({ status: 200, body: JSON.stringify([]) });
    });
    await expect(page.getByText('Drop files here')).toBeVisible();

    // Error: If drop fails, show error message and retry button
    await page.route('**/api/media/upload', route => {
      route.abort();
    });
    await expect(page.getByText('Upload failed. Please retry')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('Handle Large File Uploads', async ({ page }) => {
    // Given I am uploading a large file, when upload starts
    const uploadButton = page.getByLabel('Upload Files');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose files');
    await sentinel.fill(fileInput, 'large-file.zip');

    // Then progress bar appears
    await expect(page.getByRole('progressbar')).toBeVisible();

    // When upload completes, then file appears in library
    await expect(page.getByText('large-file.zip')).toBeVisible();

    // Edge: If file is too large, show warning message before upload
    await expect(page.getByText('File is too large. Consider compressing')).toBeVisible();

    // Error: If upload fails due to size, show error message with suggestion to compress
    await page.route('**/api/media/upload', route => {
      route.abort();
    });
    await expect(page.getByText('File too large. Please compress before uploading')).toBeVisible();
  });

  test('Handle File Type Restrictions', async ({ page }) => {
    // Given I am uploading a file, when it's not supported
    const uploadButton = page.getByLabel('Upload Files');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose files');
    await sentinel.fill(fileInput, 'invalid-type.exe');

    // Then an error message appears
    await expect(page.getByText('Unsupported file type')).toBeVisible();

    // Given I am uploading a file, when it's supported
    await sentinel.fill(fileInput, 'valid-image.jpg');
    await expect(page.getByText('File uploaded successfully')).toBeVisible();

    // Edge: If user tries to upload unsupported file, show list of supported types
    await expect(page.getByText('Supported types: image/jpeg, image/png, video/mp4, audio/mpeg')).toBeVisible();

    // Error: If server rejects file type, show error message with suggestion to convert
    await page.route('**/api/media/upload', route => {
      route.fulfill({ status: 400, body: JSON.stringify({ error: 'Invalid file type' }) });
    });
    await expect(page.getByText('Please convert file to supported format')).toBeVisible();
  });

  test('Handle File Naming Conflicts', async ({ page }) => {
    // Given I am uploading files with duplicate names
    const uploadButton = page.getByLabel('Upload Files');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose files');
    await sentinel.fill(fileInput, 'duplicate.jpg,duplicate.jpg');

    // When upload starts, then files are renamed with suffixes
    await expect(page.getByText('duplicate.jpg (1)')).toBeVisible();
    await expect(page.getByText('duplicate.jpg (2)')).toBeVisible();

    // When upload completes, then files appear with unique names
    await expect(page.getByText('duplicate.jpg (1)')).toBeVisible();
    await expect(page.getByText('duplicate.jpg (2)')).toBeVisible();

    // Edge: If file name contains special characters, sanitize before saving
    await sentinel.fill(fileInput, 'file@#$%.jpg');
    await expect(page.getByText('file___jpg')).toBeVisible();

    // Error: If naming conflict causes error, show error message with suggestion to rename
    await page.route('**/api/media/upload', route => {
      route.abort();
    });
    await expect(page.getByText('Naming conflict. Please rename files')).toBeVisible();
  });

  test('Handle File Metadata', async ({ page }) => {
    // Given I am viewing a file, when I click "Edit"
    const mediaItem = page.getByTestId('media-item-1');
    await sentinel.click(mediaItem);

    const editButton = page.getByLabel('Edit Metadata');
    await sentinel.click(editButton);

    // Then metadata form appears
    await expect(page.getByRole('form', { name: 'Edit Metadata' })).toBeVisible();

    // Given I am editing metadata, when I save
    await page.getByLabel('Title').fill('New Title');
    await page.getByLabel('Description').fill('New Description');
    await page.getByRole('button', { name: 'Save' }).click();

    // Then changes are saved to database
    await expect(page.getByText('Metadata saved successfully')).toBeVisible();

    // Edge: If metadata is missing, show "Not set" or "Unknown"
    await page.getByLabel('Title').fill('');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Title: Not set')).toBeVisible();

    // Error: If metadata save fails, show error message
    await page.route('**/api/media/:id', route => {
      route.abort();
    });
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Failed to save metadata')).toBeVisible();
  });

  test('Handle File Expiration', async ({ page }) => {
    // Given I am viewing a file, when I set expiration date
    const mediaItem = page.getByTestId('media-item-1');
    await sentinel.click(mediaItem);

    const setExpiration = page.getByLabel('Set Expiration Date');
    await sentinel.click(setExpiration);

    // Then it's saved
    await page.getByLabel('Expiration Date').fill('2025-12-31');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByText('Expiration date set')).toBeVisible();

    // Given I am viewing a file, when expiration date is reached
    // (Simulate expiration by setting a date in the past)
    await page.getByLabel('Expiration Date').fill('2020-01-01');
    await page.getByRole('button', { name: 'Save' }).click();

    // Then file is automatically deleted
    await page.reload();
    await expect(page.getByText('File expired and deleted')).toBeVisible();
  });
});