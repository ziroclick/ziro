import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Catalog New Item Form', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/catalog/new');
    await page.waitForSelector('[data-testid="catalog-new-item-form"]');
  });

  test('should create a new product or service item with full metadata', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Price'), '199.99');
    await sentinel.fill(page.getByLabel('Currency'), 'USD');
    await sentinel.fill(page.getByLabel('Slug'), 'test-product');
    await sentinel.fill(page.getByLabel('Short Description'), 'A great product');
    await sentinel.fill(page.getByLabel('Description'), 'This is a description');
    
    // Add category
    await sentinel.click(page.getByRole('button', { name: 'Load Categories' }));
    await page.waitForSelector('[data-testid="category-list"]');
    await sentinel.click(page.getByText('Electronics'));
    
    // Add image
    await sentinel.click(page.getByRole('button', { name: 'Upload Image' }));
    await page.waitForSelector('[data-testid="image-upload-input"]');
    await sentinel.fill(page.getByLabel('Image URL'), 'https://example.com/image.jpg');
    await sentinel.click(page.getByRole('button', { name: 'Set as Featured' }));
    
    // Add tags
    await sentinel.fill(page.getByLabel('Add Tag'), 'electronics');
    await sentinel.fill(page.getByLabel('Add Tag'), 'gadget');
    
    // Add features
    await sentinel.fill(page.getByLabel('Add Feature'), 'Wireless');
    await sentinel.fill(page.getByLabel('Add Feature'), 'Fast Charging');
    
    // Add specifications
    await sentinel.fill(page.getByLabel('Add Specification Key'), 'Weight');
    await sentinel.fill(page.getByLabel('Add Specification Value'), '500g');
    await sentinel.fill(page.getByLabel('Add Specification Key'), 'Color');
    await sentinel.fill(page.getByLabel('Add Specification Value'), 'Black');
    
    // Add CTA
    await sentinel.fill(page.getByLabel('CTA Text'), 'Learn More');
    await sentinel.fill(page.getByLabel('CTA URL'), 'https://example.com');
    
    // Submit
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    // Verify success
    await page.waitForSelector('[data-testid="toast-success"]');
    await expect(page).toHaveURL('/catalog');
  });

  test('should show error when name is missing', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await expect(page.getByText('Name is required')).toBeVisible();
  });

  test('should show price validation error for invalid format', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Price'), 'abc');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Price must be a valid number')).toBeVisible();
  });

  test('should disable price fields for service type', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Service');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'service');
    await expect(page.getByLabel('Price')).toBeDisabled();
    await expect(page.getByLabel('Currency')).toBeDisabled();
  });

  test('should enable price fields for product type', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await expect(page.getByLabel('Price')).toBeEnabled();
    await expect(page.getByLabel('Currency')).toBeEnabled();
  });

  test('should add uploaded image to images array', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Upload Image' }));
    await page.waitForSelector('[data-testid="image-upload-input"]');
    await sentinel.fill(page.getByLabel('Image URL'), 'https://example.com/image.jpg');
    
    await expect(page.getByText('Image uploaded')).toBeVisible();
    await expect(page.getByTestId('image-thumbnail')).toBeVisible();
  });

  test('should add tag to tags array', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Tag'), 'electronics');
    
    await expect(page.getByText('electronics')).toBeVisible();
  });

  test('should add feature to features array', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Feature'), 'Wireless');
    
    await expect(page.getByText('Wireless')).toBeVisible();
  });

  test('should add specification to specifications array', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Specification Key'), 'Weight');
    await sentinel.fill(page.getByLabel('Add Specification Value'), '500g');
    
    await expect(page.getByText('Weight: 500g')).toBeVisible();
  });

  test('should handle network error during save', async ({ page }) => {
    // Mock network error
    await page.route('**/catalog/items', route => {
      route.abort();
    });

    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Price'), '199.99');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Failed to save item')).toBeVisible();
  });

  test('should handle validation error for duplicate slug', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Slug'), 'existing-slug');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Slug already in use. Please choose another.')).toBeVisible();
  });

  test('should load categories and assign them to item', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Load Categories' }));
    await page.waitForSelector('[data-testid="category-list"]');
    
    await sentinel.click(page.getByText('Electronics'));
    
    await expect(page.getByLabel('Category ID')).toHaveValue('category-123');
    await expect(page.getByText('Electronics')).toBeVisible();
  });

  test('should clear category selection', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Load Categories' }));
    await page.waitForSelector('[data-testid="category-list"]');
    
    await sentinel.click(page.getByText('Electronics'));
    await sentinel.click(page.getByRole('button', { name: 'Clear Category' }));
    
    await expect(page.getByLabel('Category ID')).toHaveValue('');
    await expect(page.getByText('Electronics')).not.toBeVisible();
  });

  test('should auto-generate slug from item name', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await expect(page.getByLabel('Slug')).toHaveValue('test-product');
  });

  test('should disable auto-slug when manually editing', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.fill(page.getByLabel('Slug'), 'manual-slug');
    
    await sentinel.fill(page.getByLabel('Item Name'), 'Updated Product');
    await expect(page.getByLabel('Slug')).not.toHaveValue('updated-product');
  });

  test('should show warning for duplicate slug when manually entered', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.fill(page.getByLabel('Slug'), 'existing-slug');
    
    await expect(page.getByText('Slug already in use. Please choose another.')).toBeVisible();
  });

  test('should display price with correct currency symbol', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.selectOption(page.getByLabel('Currency'), 'EUR');
    await sentinel.fill(page.getByLabel('Price'), '199.99');
    
    await expect(page.getByLabel('Price Display')).toHaveText('EUR 199.99');
  });

  test('should clear price field on invalid input', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Price'), 'abc');
    
    await expect(page.getByLabel('Price')).toHaveValue('');
    await expect(page.getByText('Price must be a valid number')).toBeVisible();
  });

  test('should handle service type without price requirement', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Service');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'service');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByLabel('Price')).toBeDisabled();
  });

  test('should handle image upload with invalid format', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Upload Image' }));
    await page.waitForSelector('[data-testid="image-upload-input"]');
    
    // Simulate invalid image upload
    await sentinel.fill(page.getByLabel('Image URL'), 'invalid-url');
    
    await expect(page.getByText('Invalid image format')).toBeVisible();
  });

  test('should allow removing images', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Upload Image' }));
    await page.waitForSelector('[data-testid="image-upload-input"]');
    await sentinel.fill(page.getByLabel('Image URL'), 'https://example.com/image.jpg');
    
    await sentinel.click(page.getByRole('button', { name: 'Remove Image' }));
    
    await expect(page.getByTestId('image-thumbnail')).not.toBeVisible();
  });

  test('should clear all images on "Clear All Images" click', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Upload Image' }));
    await page.waitForSelector('[data-testid="image-upload-input"]');
    await sentinel.fill(page.getByLabel('Image URL'), 'https://example.com/image.jpg');
    
    await sentinel.click(page.getByRole('button', { name: 'Clear All Images' }));
    
    await expect(page.getByTestId('image-thumbnail')).not.toBeVisible();
  });

  test('should handle tag removal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Tag'), 'electronics');
    
    await sentinel.click(page.getByRole('button', { name: 'Remove Tag' }));
    
    await expect(page.getByText('electronics')).not.toBeVisible();
  });

  test('should handle feature removal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Feature'), 'Wireless');
    
    await sentinel.click(page.getByRole('button', { name: 'Remove Feature' }));
    
    await expect(page.getByText('Wireless')).not.toBeVisible();
  });

  test('should handle specification removal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Add Specification Key'), 'Weight');
    await sentinel.fill(page.getByLabel('Add Specification Value'), '500g');
    
    await sentinel.click(page.getByRole('button', { name: 'Remove Specification' }));
    
    await expect(page.getByText('Weight: 500g')).not.toBeVisible();
  });

  test('should validate CTA URL format', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.fill(page.getByLabel('CTA Text'), 'Learn More');
    await sentinel.fill(page.getByLabel('CTA URL'), 'invalid-url');
    
    await expect(page.getByText('CTA URL must be a valid URL')).toBeVisible();
  });

  test('should handle CTA URL removal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.fill(page.getByLabel('CTA Text'), 'Learn More');
    await sentinel.fill(page.getByLabel('CTA URL'), 'https://example.com');
    
    await sentinel.click(page.getByRole('button', { name: 'Clear CTA URL' }));
    
    await expect(page.getByLabel('CTA URL')).toHaveValue('');
  });

  test('should show confirmation modal on cancel with unsaved changes', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Cancel' }));
    
    await expect(page.getByText('Are you sure you want to discard changes?')).toBeVisible();
  });

  test('should cancel form and redirect to catalog on "Yes" in confirmation modal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Cancel' }));
    await sentinel.click(page.getByText('Yes'));
    
    await expect(page).toHaveURL('/catalog');
  });

  test('should keep form open on "No" in confirmation modal', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Cancel' });
    await sentinel.click(page.getByText('No'));
    
    await expect(page.getByLabel('Item Name')).toBeVisible();
  });

  test('should handle form validation on submit', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('All required fields are valid')).toBeVisible();
  });

  test('should handle form validation with missing required fields', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Name is required')).toBeVisible();
  });

  test('should handle form validation with invalid price', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Price'), 'abc');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Price must be a valid number')).toBeVisible();
  });

  test('should handle form validation with missing slug', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Slug is required')).toBeVisible();
  });

  test('should handle form validation with invalid slug format', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    await sentinel.fill(page.getByLabel('Slug'), 'invalid-slug');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Slug must be lowercase and contain only letters, numbers, hyphens, or underscores')).toBeVisible();
  });

  test('should handle form validation with missing category for product type', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Product');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'product');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Category is required for product type')).toBeVisible();
  });

  test('should handle form validation with missing description for service type', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Item Name'), 'Test Service');
    await sentinel.selectOption(page.getByLabel('Item Type'), 'service');
    
    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    
    await expect(page.getByText('Description is required for service type')).toBeVisible();
  });

  test('should handle