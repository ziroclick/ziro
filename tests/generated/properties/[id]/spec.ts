import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Property Detail Page', () => {

  const propertyId = 'property-001';
  const mockProperty = {
    id: propertyId,
    title: 'Modern Loft in Downtown',
    slug: 'modern-loft-downtown',
    excerpt: 'Spacious loft with city views.',
    content: { 'description': 'This is a modern loft...' },
    status: 'draft',
    featured_image: 'https://example.com/images/loft.jpg',
    price: 120000,
    currency: 'EUR',
    location: 'Downtown, City',
    type: 'residential',
    bedrooms: 2,
    bathrooms: 1,
    area: 850,
    area_unit: 'sqft',
    year_built: 2020,
    features: ['Air Conditioning', 'Balcony', 'Washer/Dryer'],
    virtual_tour_url: 'https://example.com/tour/loft'
  };

  test.beforeEach(async ({ page }) => {
    // Mock API responses for property detail
    await page.route(`**/properties/${propertyId}`, async route => {
      const response = JSON.stringify(mockProperty);
      route.fulfill({ status: 200, contentType: 'application/json', body: response });
    });

    // Mock API for update operations
    await page.route(`**/properties/${propertyId}`, async route => {
      const requestBody = await route.request().postData();
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ...mockProperty, ...JSON.parse(requestBody) }) });
    });

    // Mock API for delete
    await page.route(`**/properties/${propertyId}`, async route => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ message: 'Property deleted' }) });
    });

    // Mock API for public view
    await page.route(`**/properties/${propertyId}`, async route => {
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(mockProperty) });
    });

    // Set route param
    await page.goto(`/admin/property/${propertyId}`);
  });

  test('View and Edit Property Details', async ({ page }) => {
    // Verify property details are displayed
    await sentinel.expect(page.getByText('Modern Loft in Downtown')).toBeVisible();
    await sentinel.expect(page.getByText('Spacious loft with city views.')).toBeVisible();
    await sentinel.expect(page.getByText('Downtown, City')).toBeVisible();

    // Verify featured image is displayed
    await sentinel.expect(page.getByAltText('Modern Loft in Downtown')).toBeVisible();

    // Test title validation
    await sentinel.fill(page.getByLabel('Title'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Title is required')).toBeVisible();

    // Test auto slug generation
    await sentinel.fill(page.getByLabel('Title'), 'New Title');
    await sentinel.click(page.getByRole('button', { name: 'Generate Slug' }));
    await sentinel.expect(page.getByLabel('Slug').nth(0)).toHaveText('new-title');

    // Test save with changes
    await sentinel.fill(page.getByLabel('Title'), 'Updated Title');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Updated Title')).toBeVisible();
  });

  test('Update Property Status', async ({ page }) => {
    // Verify status dropdown is visible
    await sentinel.expect(page.getByLabel('Status').nth(0)).toBeVisible();

    // Test changing status from draft to published
    await sentinel.selectOption(page.getByLabel('Status').nth(0), 'published');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('published')).toBeVisible();

    // Test changing status to sold
    await sentinel.selectOption(page.getByLabel('Status').nth(0), 'sold');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('sold')).toBeVisible();

    // Test changing status to rented
    await sentinel.selectOption(page.getByLabel('Status').nth(0), 'rented');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('rented')).toBeVisible();
  });

  test('Add or Remove Property Features', async ({ page }) => {
    // Verify feature list is displayed
    await sentinel.expect(page.getByLabel('Features').nth(0)).toBeVisible();

    // Test adding a new feature
    await sentinel.click(page.getByRole('button', { name: 'Add Feature' }));
    await sentinel.fill(page.getByLabel('Feature').nth(0), 'Gym');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Gym')).toBeVisible();

    // Test removing a feature
    await sentinel.click(page.getByRole('button', { name: 'Remove' }).nth(0));
    await sentinel.expect(page.getByText('Gym')).not.toBeVisible();

    // Test saving with empty feature
    await sentinel.fill(page.getByLabel('Feature').nth(0), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Feature field cannot be empty')).toBeVisible();
  });

  test('Upload or Update Featured Image', async ({ page }) => {
    // Verify image upload button is visible
    await sentinel.expect(page.getByRole('button', { name: 'Upload Image' }).nth(0)).toBeVisible();

    // Test uploading a new image
    await page.setInputFiles(page.getByLabel('Featured Image').nth(0), 'path/to/new/image.jpg');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByAltText('New Image')).toBeVisible();

    // Test removing the image
    await sentinel.click(page.getByRole('button', { name: 'Remove Image' }).nth(0));
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Featured image removed')).toBeVisible();
  });

  test('Save Property Changes', async ({ page }) => {
    // Test saving changes
    await sentinel.fill(page.getByLabel('Title'), 'Updated Title');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Updated Title')).toBeVisible();

    // Test saving with duplicate slug
    await sentinel.fill(page.getByLabel('Slug'), 'duplicate-slug');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Slug already exists')).toBeVisible();

    // Test saving with too long title
    await sentinel.fill(page.getByLabel('Title'), 'a'.repeat(256));
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Title is too long')).toBeVisible();
  });

  test('Delete Property', async ({ page }) => {
    // Test delete confirmation
    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await sentinel.expect(page.getByText('Are you sure you want to delete this property?')).toBeVisible();

    // Confirm deletion
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));
    await sentinel.expect(page.getByText('Property deleted')).toBeVisible();

    // Test cancel deletion
    await sentinel.click(page.getByRole('button', { name: 'Cancel' }));
    await sentinel.expect(page.getByText('Property not deleted')).toBeVisible();
  });

  test('View Property in Public View', async ({ page }) => {
    // Navigate to public view
    await page.goto(`/property/${propertyId}`);

    // Verify public view elements
    await sentinel.expect(page.getByText('Modern Loft in Downtown')).toBeVisible();
    await sentinel.expect(page.getByText('Spacious loft with city views.')).toBeVisible();
    await sentinel.expect(page.getByText('Downtown, City')).toBeVisible();

    // Verify featured image is displayed
    await sentinel.expect(page.getByAltText('Modern Loft in Downtown')).toBeVisible();

    // Test draft status notice
    await page.goto(`/property/${propertyId}`);
    await sentinel.expect(page.getByText('Coming Soon')).toBeVisible();
  });

  test('View Property in Admin View', async ({ page }) => {
    // Navigate to admin view
    await page.goto(`/admin/property/${propertyId}`);

    // Verify admin view elements
    await sentinel.expect(page.getByText('Modern Loft in Downtown')).toBeVisible();
    await sentinel.expect(page.getByText('Spacious loft with city views.')).toBeVisible();
    await sentinel.expect(page.getByText('Downtown, City')).toBeVisible();

    // Verify featured image with edit button
    await sentinel.expect(page.getByAltText('Modern Loft in Downtown')).toBeVisible();
    await sentinel.expect(page.getByRole('button', { name: 'Edit' }).nth(0)).toBeVisible();

    // Verify draft status button
    await sentinel.expect(page.getByRole('button', { name: 'Publish' }).nth(0)).toBeVisible();
  });

  test('Handle Error States', async ({ page }) => {
    // Test network error
    await page.route(`**/properties/${propertyId}`, route => {
      route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Network error' }) });
    });

    await page.goto(`/admin/property/${propertyId}`);
    await sentinel.expect(page.getByText('Failed to load property')).toBeVisible();
    await sentinel.expect(page.getByText('Redirecting to properties list')).toBeVisible();

    // Test validation error
    await page.route(`**/properties/${propertyId}`, route => {
      route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ error: 'Title is required' }) });
    });

    await sentinel.fill(page.getByLabel('Title'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await sentinel.expect(page.getByText('Title is required')).toBeVisible();

    // Test auth error
    await page.route(`**/properties/${propertyId}`, route => {
      route.fulfill({ status: 401, contentType: 'application/json', body: JSON.stringify({ error: 'Unauthorized' }) });
    });

    await sentinel.expect(page.getByText('You need to login')).toBeVisible();
    await sentinel.expect(page.getByText('Redirecting to login')).toBeVisible();
  });
});