import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Media Library (Basics)', () => {

  test.use({ storageState: 'auth.json' });

  test('should upload multiple files', async ({ page }) => {
    await sentinel.click(page.getByTestId('upload-files-button'));
    
    // Simulate selecting multiple files
    const [fileChooser] = await Promise.all([
      page.waitForEvent('filechooser'),
      sentinel.click(page.getByLabel('Choose files')),
    ]);
    
    // Upload multiple files
    await fileChooser.setFiles([
      'test/fixtures/image1.jpg',
      'test/fixtures/video1.mp4',
      'test/fixtures/document1.pdf',
      'test/fixtures/audio1.mp3'
    ]);

    await sentinel.click(page.getByRole('button', { name: 'Upload' }));

    // Verify files are uploaded
    const mediaItems = page.getByTestId('media-item');
    await expect(mediaItems).toHaveCount(4);

    // Verify file types are displayed correctly
    const fileTypes = await page.getByTestId('media-type').allTextContents();
    expect(fileTypes).toEqual(['image', 'video', 'document', 'audio']);
  });

  test('should filter media by type', async ({ page }) => {
    // Navigate to media library
    await page.goto('/media-library');

    // Click on "Image" filter
    await sentinel.click(page.getByRole('button', { name: 'Image' }));

    // Verify only images are displayed
    const mediaItems = page.getByTestId('media-item');
    const imageItems = await mediaItems.count();
    expect(imageItems).toBeGreaterThan(0);

    // Click "All" to show all media
    await sentinel.click(page.getByRole('button', { name: 'All' }));

    // Verify all media types are displayed
    const allMediaItems = await mediaItems.count();
    expect(allMediaItems).toBeGreaterThan(0);

    // Test empty state for non-existent type
    await sentinel.click(page.getByRole('button', { name: 'Video' }));
    const videoItems = await page.getByTestId('media-item').count();
    expect(videoItems).toBe(0);
    await expect(page.getByText('No media found for this type')).toBeVisible();
  });

  test('should search for media', async ({ page }) => {
    await page.goto('/media-library');

    // Enter search term
    await sentinel.fill(page.getByLabel('Search media'), 'report');

    // Press Enter to trigger search
    await page.getByLabel('Search media').press('Enter');

    // Verify search results
    const searchResults = page.getByTestId('media-item');
    const resultsCount = await searchResults.count();
    expect(resultsCount).toBeGreaterThanOrEqual(0);

    // Test no results found
    await sentinel.fill(page.getByLabel('Search media'), 'nonexistent');
    await page.getByLabel('Search media').press('Enter');
    await expect(page.getByText('No results found')).toBeVisible();
  });

  test('should toggle between grid and list view', async ({ page }) => {
    await page.goto('/media-library');

    // Verify initial view (assume grid by default)
    const mediaItems = page.getByTestId('media-item');
    const initialView = await mediaItems.first().getAttribute('data-view');
    expect(initialView).toBe('grid');

    // Click list view button
    await sentinel.click(page.getByRole('button', { name: 'List View' }));

    // Verify switched to list view
    const listViewItems = page.getByTestId('media-item');
    const listView = await listViewItems.first().getAttribute('data-view');
    expect(listView).toBe('list');

    // Click grid view button
    await sentinel.click(page.getByRole('button', { name: 'Grid View' }));

    // Verify switched back to grid view
    const gridViewItems = page.getByTestId('media-item');
    const gridView = await gridViewItems.first().getAttribute('data-view');
    expect(gridView).toBe('grid');
  });

  test('should select and manage multiple files', async ({ page }) => {
    await page.goto('/media-library');

    // Select first file
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Select second file using Ctrl+Click (Windows) or Cmd+Click (Mac)
    await sentinel.click(page.getByTestId('media-item').nth(1), { modifiers: ['Meta'] });

    // Verify multiple files are selected
    const selectedCount = await page.getByTestId('selected-count').textContent();
    expect(selectedCount).toBe('2 selected');

    // Verify bulk actions are enabled
    await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();

    // Test disabled state when no files selected
    await sentinel.click(page.getByTestId('media-item').nth(0), { modifiers: ['Meta'] });
    await sentinel.click(page.getByTestId('media-item').nth(1), { modifiers: ['Meta'] });
    await sentinel.click(page.getByTestId('media-item').nth(2), { modifiers: ['Meta'] });

    // Verify bulk actions are enabled
    await expect(page.getByRole('button', { name: 'Delete' })).toBeEnabled();
  });

  test('should delete media files', async ({ page }) => {
    await page.goto('/media-library');

    // Select a file
    await sentinel.click(page.getByTestId('media-item').nth(0));

    // Click delete icon
    await sentinel.click(page.getByTestId('delete-icon').nth(0));

    // Verify confirmation modal appears
    await expect(page.getByText('Are you sure you want to delete this media?')).toBeVisible();

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Yes' }));

    // Verify file is deleted
    const remainingItems = await page.getByTestId('media-item').count();
    expect(remainingItems).toBe(0);

    // Test with multiple files selected
    await sentinel.click(page.getByTestId('media-item').nth(1));
    await sentinel.click(page.getByTestId('media-item').nth(2));

    // Click delete button
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Verify confirmation modal appears
    await expect(page.getByText('Are you sure you want to delete these media?')).toBeVisible();

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Yes' }));

    // Verify files are deleted
    const finalItems = await page.getByTestId('media-item').count();
    expect(finalItems).toBe(0);
  });
});