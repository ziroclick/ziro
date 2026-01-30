import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('New Property Form', () => {

  test.use({ storageState: 'auth.json' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/properties/new');
    await page.waitForSelector('[data-testid="property-form"]');
  });

  test('should create a new property with all required fields', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment in Center City');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Fill optional but recommended fields
    await sentinel.fill(page.getByLabel('Bedrooms'), '3');
    await sentinel.fill(page.getByLabel('Bathrooms'), '2.5');
    await sentinel.fill(page.getByLabel('Area'), '120');
    await sentinel.fill(page.getByLabel('Year Built'), '2010');

    // Add a feature
    await sentinel.click(page.getByLabel('Add Feature'));
    await sentinel.fill(page.getByLabel('Feature 1'), 'pool');
    await sentinel.click(page.getByLabel('Save'));

    // Upload featured image (optional, but test it)
    await sentinel.click(page.getByLabel('Upload Featured Image'));
    const [upload] = await page.context().waitForEvent('pagefileupload');
    await upload.setFiles(['./test/fixtures/property.jpg']);

    // Add virtual tour URL
    await sentinel.fill(page.getByLabel('Virtual Tour URL'), 'https://example.com/virtual-tour');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify success toast
    await expect(page.getByText('Property created successfully')).toBeVisible();

    // Verify redirect to properties list
    await expect(page).toHaveURL('/admin/properties');
  });

  test('should show "Title is required" error when submitting without title', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for error toast
    await expect(page.getByText('Title is required')).toBeVisible();
  });

  test('should show validation error for negative price', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '-1000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Price must be a positive number')).toBeVisible();
  });

  test('should auto-generate slug from title', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment in Center City');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Verify slug is auto-generated
    const slugField = page.getByLabel('Slug');
    await expect(slugField).toBeVisible();
    await expect(slugField).toHaveText('luxury-apartment-in-center-city');
  });

  test('should handle network error gracefully', async ({ page }) => {
    // Mock network error
    await page.route('**/properties', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for error toast
    await expect(page.getByText('Failed to save property')).toBeVisible();
  });

  test('should handle validation error for invalid virtual tour URL', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid URL
    await sentinel.fill(page.getByLabel('Virtual Tour URL'), 'invalid-url');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Virtual tour URL must be a valid URL')).toBeVisible();
  });

  test('should handle validation error for non-numeric bedrooms', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid value
    await sentinel.fill(page.getByLabel('Bedrooms'), 'abc');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Bedrooms must be a number')).toBeVisible();
  });

  test('should allow uploading featured image', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByLabel('Upload Featured Image'));
    const [upload] = await page.context().waitForEvent('pagefileupload');
    await upload.setFiles(['./test/fixtures/property.jpg']);

    // Verify image is displayed
    await expect(page.getByAltText('Featured Image')).toBeVisible();
  });

  test('should allow adding and removing features', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Add feature
    await sentinel.click(page.getByLabel('Add Feature'));
    await sentinel.fill(page.getByLabel('Feature 1'), 'pool');
    await sentinel.click(page.getByLabel('Save'));

    // Verify feature is saved
    await expect(page.getByText('pool')).toBeVisible();

    // Remove feature
    await sentinel.click(page.getByLabel('X', { exact: true }).nth(0));
    await expect(page.getByText('pool')).not.toBeVisible();
  });

  test('should set property status and type correctly', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'commercial');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-rent');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify status and type are saved
    await expect(page.getByText('Status: for-rent')).toBeVisible();
    await expect(page.getByText('Type: commercial')).toBeVisible();
  });

  test('should handle form submission errors gracefully', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Submit form with missing required field
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation errors
    await expect(page.getByText('Title is required')).toBeVisible();
  });

  test('should navigate back to properties list after successful creation', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Verify redirect to properties list
    await expect(page).toHaveURL('/admin/properties');
  });

  test('should show loading state during form submission', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Click Save
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for loading spinner
    await expect(page.getByRole('button', { name: 'Save' }).locator('span')).toBeVisible();

    // Wait for form to be disabled
    await expect(page.getByRole('button', { name: 'Save' }).locator('span')).toBeVisible();
  });

  test('should handle form submission with invalid data', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), 'abc');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation errors
    await expect(page.getByText('Price must be a number')).toBeVisible();
  });

  test('should allow manual slug entry', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Manually enter slug
    await sentinel.fill(page.getByLabel('Slug'), 'manual-slug');

    // Verify manual slug is used
    await expect(page.getByLabel('Slug')).toHaveText('manual-slug');
  });

  test('should handle form submission with network error', async ({ page }) => {
    // Mock network error
    await page.route('**/properties', (route) => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for error toast
    await expect(page.getByText('Failed to save property')).toBeVisible();
  });

  test('should handle form submission with server error', async ({ page }) => {
    // Mock server error
    await page.route('**/properties', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Something went wrong' }),
      });
    });

    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for error toast
    await expect(page.getByText('Something went wrong')).toBeVisible();
  });

  test('should handle form submission with auth error', async ({ page }) => {
    // Mock auth error
    await page.route('**/properties', (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for auth error
    await expect(page.getByText('Unauthorized')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric area', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid value
    await sentinel.fill(page.getByLabel('Area'), 'abc');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Area must be a number')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric bathrooms', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid value
    await sentinel.fill(page.getByLabel('Bathrooms'), 'abc');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Bathrooms must be a number')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric bedrooms', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid value
    await sentinel.fill(page.getByLabel('Bedrooms'), 'abc');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Bedrooms must be a number')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric year built', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    // Enter invalid value
    await sentinel.fill(page.getByLabel('Year Built'), 'abc');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Year built must be a number')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric price', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), 'abc');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for-sale');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    // Wait for validation error
    await expect(page.getByText('Price must be a number')).toBeVisible();
  });

  test('should handle form submission with validation error for non-numeric area', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Title'), 'Luxury Apartment');
    await sentinel.fill(page.getByLabel('Price'), '250000');
    await sentinel.fill(page.getByLabel('Location'), 'Center City');
    await sentinel.selectOption(page.getByLabel('Property Type'), 'residential');
    await sentinel.selectOption(page.getByLabel('Status'), 'for