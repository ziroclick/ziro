import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('New Form | ZIRO Admin', () => {

  test('Create a new form with customizable fields, descriptions, and status', async ({ page }) => {
    // Navigate to form creation page (assumed route)
    await page.goto('/admin/forms/new');

    // Fill form name
    await sentinel.fill(page.getByLabel('Form Name'), 'Test Form');

    // Fill description
    await sentinel.fill(page.getByLabel('Description'), 'This is a test form for validation.');

    // Add a text field
    await sentinel.click(page.getByLabel('Add Field'));
    await sentinel.click(page.getByLabel('Field Type').nth(0)); // First field type option
    await sentinel.fill(page.getByLabel('Label'), 'First Name');
    await sentinel.click(page.getByLabel('Required').nth(0));
    await sentinel.fill(page.getByLabel('Placeholder'), 'Enter your first name');

    // Add a dropdown field
    await sentinel.click(page.getByLabel('Add Field'));
    await sentinel.click(page.getByLabel('Field Type').nth(1)); // Dropdown option
    await sentinel.fill(page.getByLabel('Label'), 'Country');
    await sentinel.click(page.getByLabel('Required').nth(0));
    await sentinel.fill(page.getByLabel('Placeholder'), 'Select your country');

    // Add options to dropdown
    await sentinel.fill(page.getByLabel('Options (comma separated)').nth(0), 'USA,Canada,UK');

    // Set form status to active
    await sentinel.click(page.getByLabel('Status').nth(0));
    await sentinel.click(page.getByLabel('Active').nth(0));

    // Save the form
    await sentinel.click(page.getByRole('button', { name: 'Save Form' }));

    // Verify form is saved
    const formList = await page.getByRole('list');
    const formNames = await formList.getByRole('listitem').getByText('Test Form').count();
    expect(formNames).toBeGreaterThan(0);

    // Verify form details are displayed
    await page.getByRole('link', { name: 'Test Form' }).click();
    await expect(page.getByText('Test Form')).toBeVisible();
    await expect(page.getByText('This is a test form for validation.')).toBeVisible();
  });

  test('Error: When form name is empty, a toast notification appears saying "Form name is required"', async ({ page }) => {
    // Navigate to form creation page
    await page.goto('/admin/forms/new');

    // Attempt to save without form name
    await sentinel.click(page.getByRole('button', { name: 'Save Form' }));

    // Check for toast notification
    const toast = page.getByText('Form name is required');
    await expect(toast).toBeVisible();
    await expect(toast).toBeVisible();
  });

  test('Edge: When dragging and dropping fields, the order is preserved and the form remains valid', async ({ page }) => {
    // Navigate to form creation page
    await page.goto('/admin/forms/new');

    // Add two fields
    await sentinel.click(page.getByLabel('Add Field'));
    await sentinel.fill(page.getByLabel('Label'), 'Field 1');
    await sentinel.click(page.getByLabel('Add Field'));
    await sentinel.fill(page.getByLabel('Label'), 'Field 2');

    // Drag and drop to reorder
    const field1 = page.getByLabel('Field 1');
    const field2 = page.getByLabel('Field 2');

    // Simulate drag and drop (using Playwright's dragAndDrop, but using sentinel for stability)
    await sentinel.dragAndDrop(field1, field2);

    // Verify order is preserved
    const fieldOrder = await page.getByLabel('Field Order').innerText();
    expect(fieldOrder).toContain('Field 2, Field 1');
  });

  test('Network error during form creation → Toast: "Failed to create form"', async ({ page }) => {
    // Mock network error
    await page.route('**/api/forms', (route) => {
      route.abort();
    });

    // Navigate to form creation page
    await page.goto('/admin/forms/new');

    // Fill form
    await sentinel.fill(page.getByLabel('Form Name'), 'Test Form');
    await sentinel.fill(page.getByLabel('Description'), 'Test Description');

    // Add a field
    await sentinel.click(page.getByLabel('Add Field'));
    await sentinel.fill(page.getByLabel('Label'), 'Test Field');

    // Save form
    await sentinel.click(page.getByRole('button', { name: 'Save Form' }));

    // Check for toast notification
    const toast = page.getByText('Failed to create form');
    await expect(toast).toBeVisible();
  });

  test('Validation error (empty form name) → Toast: "Form name is required"', async ({ page }) => {
    // Navigate to form creation page
    await page.goto('/admin/forms/new');

    // Attempt to save without form name
    await sentinel.click(page.getByRole('button', { name: 'Save Form' }));

    // Check for toast notification
    const toast = page.getByText('Form name is required');
    await expect(toast).toBeVisible();
  });

  test('Auth error (user not logged in) → Redirect to login page with error message', async ({ page }) => {
    // Navigate to form creation page without login
    await page.goto('/admin/forms/new');

    // Check if redirected to login
    const loginPage = await page.getByText('Login');
    await expect(loginPage).toBeVisible();

    // Check for error message
    const errorMessage = page.getByText('You must be logged in to access this page.');
    await expect(errorMessage).toBeVisible();
  });

  test('Field type mismatch (invalid field type) → Field is disabled with tooltip explaining valid types', async ({ page }) => {
    // Navigate to form creation page
    await page.goto('/admin/forms/new');

    // Add a field
    await sentinel.click(page.getByLabel('Add Field'));

    // Attempt to set invalid field type
    await sentinel.fill(page.getByLabel('Label'), 'Invalid Field');
    await sentinel.fill(page.getByLabel('Field Type'), 'invalid-type');

    // Check if field is disabled
    const field = page.getByLabel('Invalid Field');
    await expect(field).toBeDisabled();

    // Check for tooltip
    const tooltip = page.getByText('Valid field types: text, email, textarea, dropdown, checkbox, radio, file');
    await expect(tooltip).toBeVisible();
  });
});