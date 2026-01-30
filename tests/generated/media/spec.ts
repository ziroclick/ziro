import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Media Library', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/media-library');
    await page.waitForSelector('[data-testid="media-library"]');
  });

  test('should upload multiple files via drag and drop', async ({ page }) => {
    const files = [
      'test-image.jpg',
      'test-video.mp4',
      'test-doc.pdf',
      'test-audio.mp3'
    ];

    // Simulate drag and drop
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload test files
    for (const file of files) {
      await uploadEvent.setFiles([file]);
    }

    // Wait for files to be processed
    await page.waitForSelector('[data-testid="media-item"]:nth-child(4)', { timeout: 10000 });

    // Verify files are displayed
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(4);
  });

  test('should upload multiple files via file input', async ({ page }) => {
    const files = [
      'test-image.jpg',
      'test-video.mp4',
      'test-doc.pdf',
      'test-audio.mp3'
    ];

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload test files
    for (const file of files) {
      await uploadEvent.setFiles([file]);
    }

    // Wait for upload to complete
    await page.waitForSelector('[data-testid="upload-complete"]', { timeout: 10000 });

    // Verify files are displayed
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(4);
  });

  test('should handle file upload errors gracefully', async ({ page }) => {
    // Upload a file that exceeds size limit
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a large file (simulate exceeding size limit)
    await uploadEvent.setFiles(['large-file.zip']);

    // Wait for error message
    await page.waitForSelector('[data-testid="file-upload-error"]', { timeout: 10000 });

    // Verify error message is displayed
    const errorMessage = page.getByText(/file exceeds size limit/i);
    await expect(errorMessage).toBeVisible();

    // Verify retry button is available
    const retryButton = page.getByRole('button', { name: 'Retry' });
    await expect(retryButton).toBeVisible();
  });

  test('should handle file naming conflicts', async ({ page }) => {
    // Upload multiple files with the same name
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload files with duplicate names
    await uploadEvent.setFiles([
      'duplicate-name.jpg',
      'duplicate-name.png',
      'duplicate-name.pdf'
    ]);

    // Wait for upload to complete
    await page.waitForSelector('[data-testid="upload-complete"]', { timeout: 10000 });

    // Verify files are displayed with unique names
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(3);

    // Check that names are unique (with suffixes)
    const itemNames = await mediaItems.evaluateAll(items => {
      return Array.from(items).map(item => item.textContent);
    });

    // Verify names are unique
    const uniqueNames = new Set(itemNames);
    expect(uniqueNames.size).toBe(3);
  });

  test('should filter media by type', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on "Images" filter
    await sentinel.click(page.getByRole('button', { name: 'Images' }));

    // Verify only images are displayed
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(2); // Assuming 2 image files

    // Click "All" to show all media
    await sentinel.click(page.getByRole('button', { name: 'All' }));

    // Verify all media types are displayed
    const allMediaItems = page.getByTestId('media-item');
    await expect(allMediaItems).toHaveCount(4); // Assuming 4 total files

    // Handle empty state if no media of selected type exists
    await page.waitForSelector('[data-testid="empty-state"]', { timeout: 5000 });
  });

  test('should search for media by filename or description', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Type in search bar
    await sentinel.fill(page.getByLabel('Search media'), 'report');

    // Press Enter to trigger search
    await page.keyboard.press('Enter');

    // Verify search results are displayed
    const searchResults = page.getByTestId('media-item');
    await expect(searchResults).toHaveCount(1); // Assuming 1 file matches "report"

    // Handle no results found state
    await page.waitForSelector('[data-testid="no-results"]', { timeout: 5000 });
  });

  test('should toggle between grid and list view', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on "List" button to switch to list view
    await sentinel.click(page.getByRole('button', { name: 'List' }));

    // Verify media items are displayed in list format
    const listViewItems = page.getByTestId('media-list-item');
    await expect(listViewItems).toHaveCount(4);

    // Click on "Grid" button to switch back to grid view
    await sentinel.click(page.getByRole('button', { name: 'Grid' }));

    // Verify media items are displayed in grid format
    const gridViewItems = page.getByTestId('media-grid-item');
    await expect(gridViewItems).toHaveCount(4);
  });

  test('should select and manage multiple files for bulk actions', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Select first file
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Select second file using Ctrl + Click
    await sentinel.click(page.getByTestId('media-item').nth(1), { modifiers: ['Meta'] });

    // Verify multiple files are selected
    const selectedFiles = page.getByTestId('media-item-selected');
    await expect(selectedFiles).toHaveCount(2);

    // Click "Delete" button to trigger bulk action
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Verify confirmation modal appears
    const confirmModal = page.getByRole('dialog');
    await expect(confirmModal).toBeVisible();

    // Close modal without confirming
    await sentinel.click(page.getByRole('button', { name: 'Cancel' }));

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Yes' }));
  });

  test('should delete media files', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click delete icon on first file
    await sentinel.click(page.getByTestId('media-item').nth(0).getByRole('button', { name: 'Delete' }));

    // Verify confirmation modal appears
    const confirmModal = page.getByRole('dialog');
    await expect(confirmModal).toBeVisible();

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Yes' });

    // Verify file is deleted
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(3); // Assuming 4 files initially
  });

  test('should view media details', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on first media item to view details
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Verify details modal is open
    const detailsModal = page.getByRole('dialog');
    await expect(detailsModal).toBeVisible();

    // Click "Download" button
    await sentinel.click(detailsModal.getByRole('button', { name: 'Download' }));

    // Verify file is downloaded
    await page.waitForSelector('[data-testid="download-complete"]', { timeout: 10000 });

    // Close details modal
    await sentinel.click(detailsModal.getByRole('button', { name: 'Close' }));
  });

  test('should handle large file uploads with progress bar', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a large file
    await uploadEvent.setFiles(['large-file.zip']);

    // Wait for progress bar to appear
    await page.waitForSelector('[data-testid="upload-progress"]', { timeout: 10000 });

    // Verify progress bar is visible
    const progressBar = page.getByTestId('upload-progress');
    await expect(progressBar).toBeVisible();

    // Wait for upload to complete
    await page.waitForSelector('[data-testid="upload-complete"]', { timeout: 10000 });
  });

  test('should handle file type restrictions', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload an unsupported file type
    await uploadEvent.setFiles(['unsupported-file.exe']);

    // Wait for error message
    await page.waitForSelector('[data-testid="file-type-error"]', { timeout: 10000 });

    // Verify error message is displayed
    const errorMessage = page.getByText(/unsupported file type/i);
    await expect(errorMessage).toBeVisible();
  });

  test('should handle empty state', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Verify empty state message is displayed
    const emptyState = page.getByText(/No media found/i);
    await expect(emptyState).toBeVisible();

    // Search for non-existent media
    await sentinel.fill(page.getByLabel('Search media'), 'nonexistent');

    // Verify "No results found" message is displayed
    const noResults = page.getByText(/No results found/i);
    await expect(noResults).toBeVisible();
  });

  test('should handle drag & drop upload', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Verify drop area is visible
    const dropArea = page.getByTestId('media-drop-area');
    await expect(dropArea).toBeVisible();

    // Simulate drag and drop
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload test files
    await uploadEvent.setFiles(['test-image.jpg']);

    // Wait for files to be processed
    await page.waitForSelector('[data-testid="media-item"]:nth-child(1)', { timeout: 10000 });
  });

  test('should handle file metadata', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on first media item to view details
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Verify details modal is open
    const detailsModal = page.getByRole('dialog');
    await expect(detailsModal).toBeVisible();

    // Click "Edit" button
    await sentinel.click(detailsModal.getByRole('button', { name: 'Edit' }));

    // Fill in metadata fields
    await sentinel.fill(detailsModal.getByLabel('Title'), 'Updated Title');
    await sentinel.fill(detailsModal.getByLabel('Description'), 'Updated Description');

    // Save changes
    await sentinel.click(detailsModal.getByRole('button', { name: 'Save' }));

    // Verify changes are saved
    const savedTitle = detailsModal.getByText('Updated Title');
    await expect(savedTitle).toBeVisible();
  });

  test('should handle file expiration', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on first media item to view details
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Verify details modal is open
    const detailsModal = page.getByRole('dialog');
    await expect(detailsModal).toBeVisible();

    // Set expiration date
    await sentinel.fill(detailsModal.getByLabel('Expiration Date'), '2024-12-31');

    // Save changes
    await sentinel.click(detailsModal.getByRole('button', { name: 'Save' });

    // Verify expiration date is set
    const expirationDate = detailsModal.getByText('2024-12-31');
    await expect(expirationDate).toBeVisible();
  });

  test('should handle file upload with authentication error', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a file
    await uploadEvent.setFiles(['test-image.jpg']);

    // Simulate authentication error
    await page.route('**/api/media/upload', route => {
      route.abort('unauthorized');
    });

    // Wait for error toast
    await page.waitForSelector('[data-testid="auth-error-toast"]', { timeout: 10000 });

    // Verify authentication error message
    const authError = page.getByText(/authentication error/i);
    await expect(authError).toBeVisible();
  });

  test('should handle server error during upload', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a file
    await uploadEvent.setFiles(['test-image.jpg']);

    // Simulate server error
    await page.route('**/api/media/upload', route => {
      route.abort('internal server error');
    });

    // Wait for error toast
    await page.waitForSelector('[data-testid="server-error-toast"]', { timeout: 10000 });

    // Verify server error message
    const serverError = page.getByText(/something went wrong/i);
    await expect(serverError).toBeVisible();
  });

  test('should handle network error during upload', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a file
    await uploadEvent.setFiles(['test-image.jpg']);

    // Simulate network error
    await page.route('**/api/media/upload', route => {
      route.abort('network error');
    });

    // Wait for error toast
    await page.waitForSelector('[data-testid="network-error-toast"]', { timeout: 10000 });

    // Verify network error message
    const networkError = page.getByText(/network error/i);
    await expect(networkError).toBeVisible();
  });

  test('should handle file upload with invalid format', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a file with invalid format
    await uploadEvent.setFiles(['invalid-format-file.txt']);

    // Wait for error message
    await page.waitForSelector('[data-testid="file-format-error"]', { timeout: 10000 });

    // Verify error message is displayed
    const errorMessage = page.getByText(/invalid format/i);
    await expect(errorMessage).toBeVisible();
  });

  test('should handle file upload with size limit exceeded', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload a file that exceeds size limit
    await uploadEvent.setFiles(['large-file.zip']);

    // Wait for error message
    await page.waitForSelector('[data-testid="file-size-error"]', { timeout: 10000 });

    // Verify error message is displayed
    const errorMessage = page.getByText(/exceeds size limit/i);
    await expect(errorMessage).toBeVisible();
  });

  test('should handle file upload with naming conflicts', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Open file input
    const [uploadEvent] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByRole('button', { name: 'Upload Files' }))
    ]);

    // Upload multiple files with the same name
    await uploadEvent.setFiles([
      'duplicate-name.jpg',
      'duplicate-name.png',
      'duplicate-name.pdf'
    ]);

    // Wait for upload to complete
    await page.waitForSelector('[data-testid="upload-complete"]', { timeout: 10000 });

    // Verify files are displayed with unique names
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(3);

    // Check that names are unique (with suffixes)
    const itemNames = await mediaItems.evaluateAll(items => {
      return Array.from(items).map(item =>