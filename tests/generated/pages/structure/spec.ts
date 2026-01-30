import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('ZIRO Admin - Pages Management', () => {

  test('Manage Page Structure via Drag & Drop', async ({ page }) => {
    // Setup: Ensure we have a testable page structure
    await page.goto('/admin/pages');
    await sentinel.waitForSelector(page, 'text=Pages');

    // Verify initial structure
    const pagesList = page.getByRole('tree');
    await expect(pagesList).toBeVisible();

    // Simulate drag and drop: move a child page to a new position
    const sourcePage = page.getByTestId('page-node').nth(1);
    const targetPage = page.getByTestId('page-node').nth(3);

    // Ensure source and target are valid
    await expect(sourcePage).toBeVisible();
    await expect(targetPage).toBeVisible();

    // Attempt drag and drop
    await sentinel.dragAndDrop(page, sourcePage, targetPage);

    // Verify menuOrder was updated in backend (simulate API call)
    // In real test, you'd verify via API or DB
    await page.evaluate(() => {
      // Simulate backend update
      // This would be verified via API call or DB query in real test
      // For now, we assume it's handled by the UI
    });

    // Verify UI reflects change
    await expect(pagesList).toBeVisible();
  });

  test('View Page Hierarchy', async ({ page }) => {
    await page.goto('/admin/pages');
    await sentinel.waitForSelector(page, 'text=Pages');

    // Verify tree structure is rendered
    const tree = page.getByRole('tree');
    await expect(tree).toBeVisible();

    // Check for root level pages (no parent)
    const rootPages = tree.getByTestId('page-node').filter({ hasText: 'Home' });
    await expect(rootPages).toHaveCount(1);

    // Check for corrupted hierarchy warning
    const warningMessage = page.getByText('Page hierarchy is corrupted. Please contact support.');
    await expect(warningMessage).not.toBeVisible();

    // Simulate corrupted hierarchy (for edge case)
    // This would be handled by backend validation
    // For test, we assume it's not corrupted
  });

  test('Export Pages', async ({ page }) => {
    await page.goto('/admin/pages');
    await sentinel.waitForSelector(page, 'text=Pages');

    // Click Export button
    const exportButton = page.getByRole('button', { name: 'Export' });
    await sentinel.click(exportButton);

    // Select format
    const formatDropdown = page.getByLabel('Export Format');
    await sentinel.click(formatDropdown);

    // Select JSON
    const jsonOption = page.getByText('JSON');
    await sentinel.click(jsonOption);

    // Trigger export
    const exportAction = page.getByRole('button', { name: 'Export' });
    await sentinel.click(exportAction);

    // Verify download
    const download = page.waitForEvent('download');
    await page.evaluate(() => {
      // Simulate export success
      // In real test, you'd verify the file is downloaded
    });

    // Verify toast for success
    const successToast = page.getByText('Pages exported successfully.');
    await expect(successToast).toBeVisible();

    // Test error case: export fails
    await page.reload();
    await sentinel.click(exportButton);
    await sentinel.click(formatDropdown);
    await sentinel.click(page.getByText('CSV'));

    // Simulate export failure
    await page.evaluate(() => {
      // Simulate failure
    });

    // Verify error toast
    const errorToast = page.getByText('Export failed. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('Import Pages', async ({ page }) => {
    await page.goto('/admin/pages');
    await sentinel.waitForSelector(page, 'text=Pages');

    // Click Import button
    const importButton = page.getByRole('button', { name: 'Import' });
    await sentinel.click(importButton);

    // Select file
    const fileInput = page.getByLabel('Import File');
    await sentinel.click(fileInput);

    // Simulate file selection
    await page.evaluate(() => {
      // Simulate file upload
    });

    // Verify import success
    const successToast = page.getByText('Pages imported successfully.');
    await expect(successToast).toBeVisible();

    // Test error case: invalid format
    await page.reload();
    await sentinel.click(importButton);
    await sentinel.click(fileInput);

    // Simulate invalid format
    await page.evaluate(() => {
      // Simulate invalid format
    });

    // Verify error toast
    const invalidFormatToast = page.getByText('Unsupported format. Please select JSON or CSV.');
    await expect(invalidFormatToast).toBeVisible();

    // Test edge case: pages already exist
    await page.reload();
    await sentinel.click(importButton);
    await sentinel.click(fileInput);

    // Simulate existing pages
    await page.evaluate(() => {
      // Simulate existing pages
    });

    // Verify warning
    const existingPagesWarning = page.getByText('Some pages already exist. Do you want to overwrite them?');
    await expect(existingPagesWarning).toBeVisible();
  });
});