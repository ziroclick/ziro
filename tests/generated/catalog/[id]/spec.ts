import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Catalog Item Edit Page', () => {
  const catalogItemId = 'test-item-001';
  const newCatalogItemId = 'test-item-002';
  const validItemData = {
    name: 'Test Product',
    slug: 'test-product',
    type: 'product',
    short_description: 'Short desc',
    description: 'Full description',
    price: 29.99,
    currency: 'USD',
    category_id: 'cat-001',
    status: 'draft',
    featured_image: '',
    images: [],
    tags: [],
    features: [],
    specifications: [],
    cta_text: 'Learn More',
    cta_url: 'https://example.com',
  };

  test.beforeEach(async ({ page }) => {
    await page.goto('/catalog/new');
    await page.waitForLoadState('networkidle');
  });

  test('should load existing catalog item on /catalog/[id]', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const nameInput = page.getByLabel('Name');
    await expect(nameInput).toBeVisible();
    await expect(nameInput).toHaveValue(validItemData.name);
  });

  test('should update existing catalog item and show success toast', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'Updated Product');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    await page.waitForSelector('[data-testid="toast-success"]');
    const successToast = page.getByText('Item updated successfully.');
    await expect(successToast).toBeVisible();
  });

  test('should show validation errors for invalid form data', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const nameError = page.getByText('Name is required.');
    await expect(nameError).toBeVisible();
  });

  test('should handle network error during save and show error toast', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Mock network error
    await page.route('**/catalog/items/*', (route) => {
      route.abort();
    });

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'Valid Product');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const errorToast = page.getByText('Failed to load/save item. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('should redirect to /catalog on 404 or 403', async ({ page }) => {
    // Mock 404
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not Found' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const redirectUrl = await page.url();
    expect(redirectUrl).toBe('/catalog');
    const errorElement = page.getByText('Catalog item not found.');
    await expect(errorElement).toBeVisible();
  });

  test('should create new catalog item from scratch', async ({ page }) => {
    await page.goto('/catalog/new');
    await page.waitForLoadState('networkidle');

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'New Product');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    await page.waitForSelector('[data-testid="toast-success"]');
    const successToast = page.getByText('Item created successfully.');
    await expect(successToast).toBeVisible();
  });

  test('should duplicate existing catalog item', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    await page.waitForSelector('[data-testid="toast-success"]');
    const successToast = page.getByText('Item duplicated successfully.');
    await expect(successToast).toBeVisible();
  });

  test('should handle media asset uploads and removals', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Upload featured image
    const uploadButton = page.getByLabel('Upload featured image');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose a file');
    await sentinel.fill(fileInput, 'test-image.jpg');

    // Simulate successful upload
    await page.waitForSelector('[data-testid="featured-image-preview"]');

    // Remove featured image
    const removeFeaturedButton = page.getByRole('button', { name: 'Remove Featured Image' });
    await sentinel.click(removeFeaturedButton);

    // Add image to gallery
    const addGalleryImageButton = page.getByRole('button', { name: 'Add Image to Gallery' });
    await sentinel.click(addGalleryImageButton);

    const galleryFileInput = page.getByLabel('Choose a file');
    await sentinel.fill(galleryFileInput, 'gallery-image.jpg');

    await page.waitForSelector('[data-testid="gallery-image-preview"]');

    // Save changes
    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    await page.waitForSelector('[data-testid="toast-success"]');
  });

  test('should manage tags, features, and specifications', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Add tag
    const addTagButton = page.getByRole('button', { name: 'Add Tag' });
    await sentinel.click(addTagButton);

    const tagInput = page.getByLabel('Tag name');
    await sentinel.fill(tagInput, 'New Tag');

    const saveTagButton = page.getByRole('button', { name: 'Save Tag' });
    await sentinel.click(saveTagButton);

    // Add feature
    const addFeatureButton = page.getByRole('button', { name: 'Add Feature' });
    await sentinel.click(addFeatureButton);

    const featureInput = page.getByLabel('Feature name');
    await sentinel.fill(featureInput, 'New Feature');

    const saveFeatureButton = page.getByRole('button', { name: 'Save Feature' });
    await sentinel.click(saveFeatureButton);

    // Add specification
    const addSpecButton = page.getByRole('button', { name: 'Add Specification' });
    await sentinel.click(addSpecButton);

    const specInput = page.getByLabel('Specification name');
    await sentinel.fill(specInput, 'New Spec');

    const saveSpecButton = page.getByRole('button', { name: 'Save Specification' });
    await sentinel.click(saveSpecButton);

    // Save changes
    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    await page.waitForSelector('[data-testid="toast-success"]');
  });

  test('should configure CTAs and pricing', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Set CTA
    const ctaTextInput = page.getByLabel('CTA Text');
    await sentinel.fill(ctaTextInput, 'Buy Now');

    const ctaUrlInput = page.getByLabel('CTA URL');
    await sentinel.fill(ctaUrlInput, 'https://example.com/buy');

    // Set price
    const priceInput = page.getByLabel('Price');
    await sentinel.fill(priceInput, '99.99');

    // Save changes
    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    await page.waitForSelector('[data-testid="toast-success"]');
  });

  test('should handle invalid price format and show error', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Set invalid price
    const priceInput = page.getByLabel('Price');
    await sentinel.fill(priceInput, 'invalid');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const priceError = page.getByText('Price must be a valid number.');
    await expect(priceError).toBeVisible();
  });

  test('should handle file upload error and show toast', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Mock file upload error
    await page.route('**/media/upload', (route) => {
      route.abort();
    });

    const uploadButton = page.getByLabel('Upload featured image');
    await sentinel.click(uploadButton);

    const fileInput = page.getByLabel('Choose a file');
    await sentinel.fill(fileInput, 'test-image.jpg');

    const errorToast = page.getByText('Failed to upload file. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('should handle 404 or 403 errors gracefully', async ({ page }) => {
    // Mock 404
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not Found' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const redirectUrl = await page.url();
    expect(redirectUrl).toBe('/catalog');
    const errorElement = page.getByText('Catalog item not found.');
    await expect(errorElement).toBeVisible();
  });

  test('should handle 403 errors gracefully', async ({ page }) => {
    // Mock 403
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const redirectUrl = await page.url();
    expect(redirectUrl).toBe('/catalog');
    const errorElement = page.getByText('Unauthorized');
    await expect(errorElement).toBeVisible();
  });

  test('should handle duplicate ID conflict', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Mock duplicate ID error
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 409,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Item with this ID already exists.' }),
      });
    });

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    const errorToast = page.getByText('Item with this ID already exists.');
    await expect(errorToast).toBeVisible();
  });

  test('should handle empty name validation', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, '');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const nameError = page.getByText('Name is required.');
    await expect(nameError).toBeVisible();
  });

  test('should handle invalid price format validation', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const priceInput = page.getByLabel('Price');
    await sentinel.fill(priceInput, 'invalid');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const priceError = page.getByText('Price must be a valid number.');
    await expect(priceError).toBeVisible();
  });

  test('should handle network error during item load', async ({ page }) => {
    await page.route('**/catalog/items/*', (route) => {
      route.abort();
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const errorToast = page.getByText('Failed to load item. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('should handle network error during item save', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Mock save error
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'Updated Product');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const errorToast = page.getByText('Failed to load/save item. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('should handle 401 unauthorized access', async ({ page }) => {
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Unauthorized' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const redirectUrl = await page.url();
    expect(redirectUrl).toBe('/login');
  });

  test('should handle 403 unauthorized access', async ({ page }) => {
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 403,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Forbidden' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const redirectUrl = await page.url();
    expect(redirectUrl).toBe('/catalog');
    const errorElement = page.getByText('Unauthorized');
    await expect(errorElement).toBeVisible();
  });

  test('should handle empty name validation during new item creation', async ({ page }) => {
    await page.goto('/catalog/new');
    await page.waitForLoadState('networkidle');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const nameError = page.getByText('Name is required.');
    await expect(nameError).toBeVisible();
  });

  test('should handle invalid price during new item creation', async ({ page }) => {
    await page.goto('/catalog/new');
    await page.waitForLoadState('networkidle');

    const priceInput = page.getByLabel('Price');
    await sentinel.fill(priceInput, 'invalid');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const priceError = page.getByText('Price must be a valid number.');
    await expect(priceError).toBeVisible();
  });

  test('should handle empty name validation during duplication', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, '');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const nameError = page.getByText('Name is required.');
    await expect(nameError).toBeVisible();
  });

  test('should handle invalid price during duplication', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    const priceInput = page.getByLabel('Price');
    await sentinel.fill(priceInput, 'invalid');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const priceError = page.getByText('Price must be a valid number.');
    await expect(priceError).toBeVisible();
  });

  test('should handle network error during duplication', async ({ page }) => {
    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    // Mock save error
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal Server Error' }),
      });
    });

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'Duplicated Item');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await sentinel.click(saveButton);

    const errorToast = page.getByText('Failed to load/save item. Please try again.');
    await expect(errorToast).toBeVisible();
  });

  test('should handle 404 during duplication', async ({ page }) => {
    await page.route('**/catalog/items/*', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Not Found' }),
      });
    });

    await page.goto(`/catalog/${catalogItemId}`);
    await page.waitForLoadState('networkidle');

    const duplicateButton = page.getByRole('button', { name: 'Duplicate' });
    await sentinel.click(duplicateButton);

    const nameInput = page.getByLabel('Name');
    await sentinel.fill(nameInput, 'Duplicated Item');

    const save