import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Submissions List | ZIRO Admin', () => {

  const FORM_ID = 'form-001'; // Use a known form ID for testing

  test('View Form Submissions with Pagination and Error Handling', async ({ page }) => {
    // Mock API response for submissions
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [
          {
            id: 'sub-001',
            form_id: FORM_ID,
            data: { field1: 'value1', field2: 'value2' },
            ip_address: '127.0.0.1',
            user_agent: 'Mozilla/5.0',
            referrer: 'https://example.com',
            created_at: '2024-01-01T00:00:00Z'
          }
        ],
        status: 200
      });
    });

    // Navigate to submissions page
    await page.goto(`/admin/forms/${FORM_ID}/submissions`);

    // Wait for submissions list to load
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Verify submissions are displayed
    const submissions = page.getByRole('listitem');
    await expect(submissions).toHaveCount(1);

    // Test empty state
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [],
        status: 200
      });
    });

    await page.reload();
    await page.waitForSelector('[data-testid="empty-state"]', { state: 'visible' });
    const emptyStateText = page.getByText('No submissions found');
    await expect(emptyStateText).toBeVisible();

    // Test network error
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [],
        status: 500
      });
    });

    await page.reload();
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });
    const toast = page.getByText('Failed to load submissions');
    await expect(toast).toBeVisible();
  });

  test('Delete a Specific Submission with Confirmation Modal', async ({ page }) => {
    // Mock API for delete
    await page.route(`**/forms/${FORM_ID}/submissions/sub-001`, (route) => {
      route.fulfill({
        status: 200,
        json: {}
      });
    });

    // Navigate to submissions page
    await page.goto(`/admin/forms/${FORM_ID}/submissions`);

    // Wait for submissions list to load
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Click delete button for submission
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Wait for confirmation modal
    await page.waitForSelector('[data-testid="delete-confirmation-modal"]', { state: 'visible' });

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Verify submission is removed
    const submissions = page.getByRole('listitem');
    await expect(submissions).toHaveCount(0);

    // Test error on delete
    await page.route(`**/forms/${FORM_ID}/submissions/sub-001`, (route) => {
      route.fulfill({
        status: 500,
        json: {}
      });
    });

    // Re-add submission for testing
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [
          {
            id: 'sub-001',
            form_id: FORM_ID,
            data: { field1: 'value1', field2: 'value2' },
            ip_address: '127.0.0.1',
            user_agent: 'Mozilla/5.0',
            referrer: 'https://example.com',
            created_at: '2024-01-01T00:00:00Z'
          }
        ],
        status: 200
      });
    });

    await page.reload();
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Click delete again
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));

    // Wait for confirmation modal
    await page.waitForSelector('[data-testid="delete-confirmation-modal"]', { state: 'visible' });

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Confirm Delete' }));

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });
    const errorToast = page.getByText('Failed to delete submission');
    await expect(errorToast).toBeVisible();

    // Verify submission still exists
    const submissionsAfterError = page.getByRole('listitem');
    await expect(submissionsAfterError).toHaveCount(1);
  });

  test('Export Submissions to CSV with Error Handling', async ({ page }) => {
    // Mock API for export
    await page.route(`**/forms/${FORM_ID}/submissions/export`, (route) => {
      route.fulfill({
        json: { success: true, filename: 'submissions.csv' },
        status: 200
      });
    });

    // Navigate to submissions page
    await page.goto(`/admin/forms/${FORM_ID}/submissions`);

    // Wait for submissions list to load
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Click export button
    await sentinel.click(page.getByRole('button', { name: 'Export' }));

    // Wait for download
    await page.waitForSelector('[data-testid="toast-success"]', { state: 'visible' });
    const successToast = page.getByText('Submissions exported successfully');
    await expect(successToast).toBeVisible();

    // Test no submissions case
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [],
        status: 200
      });
    });

    await page.reload();
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Click export button
    await sentinel.click(page.getByRole('button', { name: 'Export' }));

    // Wait for toast
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });
    const noSubmissionsToast = page.getByText('No submissions to export');
    await expect(noSubmissionsToast).toBeVisible();
  });

  // Test for edge cases and error states
  test('Handle Network Errors, Validation Errors, and 404s', async ({ page }) => {
    // Test 404 - Form not found
    await page.route(`**/forms/invalid-form-id/submissions`, (route) => {
      route.fulfill({
        status: 404,
        json: { error: 'Form not found' }
      });
    });

    await page.goto(`/admin/forms/invalid-form-id/submissions`);
    await page.waitForSelector('[data-testid="error-message"]', { state: 'visible' });
    const errorMessage = page.getByText('Form not found');
    await expect(errorMessage).toBeVisible();

    // Test 500 Server Error
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await page.goto(`/admin/forms/${FORM_ID}/submissions`);
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });
    const serverErrorToast = page.getByText('Something went wrong');
    await expect(serverErrorToast).toBeVisible();

    // Test Auth Error - Redirect to login
    await page.route(`**/auth/validate`, (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    await page.goto(`/admin/forms/${FORM_ID}/submissions`);
    await page.waitForSelector('[data-testid="auth-error"]', { state: 'visible' });
    const authError = page.getByText('You are not authorized to access this page');
    await expect(authError).toBeVisible();
  });

  // Test for edge cases: no fields in submission
  test('Export Submissions with Empty Fields', async ({ page }) => {
    // Mock API for export
    await page.route(`**/forms/${FORM_ID}/submissions/export`, (route) => {
      route.fulfill({
        json: { success: true, filename: 'submissions.csv' },
        status: 200
      });
    });

    // Navigate to submissions page
    await page.goto(`/admin/forms/${FORM_ID}/submissions`);

    // Wait for submissions list to load
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Mock API for submissions with empty fields
    await page.route(`**/forms/${FORM_ID}/submissions`, (route) => {
      route.fulfill({
        json: [
          {
            id: 'sub-001',
            form_id: FORM_ID,
            data: {},
            ip_address: '127.0.0.1',
            user_agent: 'Mozilla/5.0',
            referrer: 'https://example.com',
            created_at: '2024-01-01T00:00:00Z'
          }
        ],
        status: 200
      });
    });

    await page.reload();
    await page.waitForSelector('[data-testid="submissions-list"]');

    // Click export button
    await sentinel.click(page.getByRole('button', { name: 'Export' }));

    // Wait for download
    await page.waitForSelector('[data-testid="toast-success"]', { state: 'visible' });
    const successToast = page.getByText('Submissions exported successfully');
    await expect(successToast).toBeVisible();
  });
});