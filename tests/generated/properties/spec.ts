import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Properties Catalog', () => {

  test.use({ storageState: 'auth.json' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/properties');
    await page.waitForLoadState('networkidle');
  });

  // Use Case 1: Browse and Filter Properties
  test('should filter properties by status "For Sale"', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Filter' }));
    await sentinel.click(page.getByLabel('Status: For Sale'));
    await page.waitForSelector('[data-testid="property-card"]:has-text("For Sale")');
    const propertyCards = page.getByTestId('property-card');
    const cards = await propertyCards.count();
    expect(cards).toBeGreaterThan(0);
    const cardsWithStatus = await propertyCards.filter({ hasText: 'For Sale' }).count();
    expect(cardsWithStatus).toBe(cards);
  });

  test('should search properties by keyword "Beach"', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Search properties'), 'Beach');
    await sentinel.click(page.getByLabel('Search properties').getByRole('button'));
    await page.waitForSelector('[data-testid="property-card"]:has-text("Beach")');
    const matchingCards = page.getByTestId('property-card').filter({ hasText: 'Beach' });
    const count = await matchingCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should display properties in Grid view', async ({ page }) => {
    await sentinel.click(page.getByLabel('View: Grid'));
    await page.waitForSelector('[data-testid="property-grid"]', { state: 'visible' });
    const cards = page.getByTestId('property-card');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should show toast on API failure', async ({ page }) => {
    await page.route('**/properties', (route) => {
      route.abort();
    });

    await sentinel.click(page.getByRole('button', { name: 'Filter' }));
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });
    const toast = page.getByTestId('toast-error');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Failed to load properties');
  });

  test('should show "No properties found" message when filters don\'t match', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Search properties'), 'NonExistentLocation');
    await sentinel.click(page.getByLabel('Search properties').getByRole('button'));
    await page.waitForSelector('[data-testid="no-properties-found"]');
    const message = page.getByTestId('no-properties-found');
    await expect(message).toBeVisible();
    await expect(message).toHaveText('No properties found');
  });

  // Use Case 2: View Property Details
  test('should navigate to property detail page on click', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');
    const title = await page.locator('[data-testid="property-title"]').textContent();
    expect(title).toBeTruthy();
  });

  test('should show placeholder image if no featured image', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(1);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');
    const image = page.locator('[data-testid="property-image"]');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', 'placeholder-image-url');
  });

  test('should show "Property not found" message', async ({ page }) => {
    await page.route('**/properties/:id', (route) => {
      route.abort();
    });

    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-not-found"]');
    const message = page.getByTestId('property-not-found');
    await expect(message).toBeVisible();
    await expect(message).toHaveText('Property not found');
  });

  test('should show "Coming Soon" banner for draft properties', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(2);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');
    const banner = page.getByText('Coming Soon');
    await expect(banner).toBeVisible();
  });

  // Use Case 3: Create New Property
  test('should navigate to create property form', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Create New Property' }));
    await page.waitForSelector('[data-testid="create-property-form"]');
    const titleField = page.getByLabel('Title');
    await expect(titleField).toBeVisible();
  });

  test('should create property and redirect to catalog', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Create New Property' }));
    await page.waitForSelector('[data-testid="create-property-form"]');

    await sentinel.fill(page.getByLabel('Title'), 'New Test Property');
    await sentinel.fill(page.getByLabel('Price'), '500000');
    await sentinel.fill(page.getByLabel('Currency'), 'USD');
    await sentinel.fill(page.getByLabel('Location'), 'Test City');
    await sentinel.selectOption(page.getByLabel('Type'), 'House');
    await sentinel.selectOption(page.getByLabel('Status'), 'published');
    await sentinel.fill(page.getByLabel('Bedrooms'), '3');
    await sentinel.fill(page.getByLabel('Bathrooms'), '2');
    await sentinel.fill(page.getByLabel('Area'), '1500');
    await sentinel.selectOption(page.getByLabel('Area Unit'), 'sqft');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    await page.waitForSelector('[data-testid="property-card"]');
    const propertyCards = page.getByTestId('property-card');
    const count = await propertyCards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should show validation errors for missing required fields', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Create New Property' }));
    await page.waitForSelector('[data-testid="create-property-form"]');

    await sentinel.click(page.getByRole('button', { name: 'Save' }));
    const errors = page.getByRole('alert');
    const count = await errors.count();
    expect(count).toBeGreaterThan(0);
  });

  test('should show warning for negative or zero price', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Create New Property' }));
    await page.waitForSelector('[data-testid="create-property-form"]');

    await sentinel.fill(page.getByLabel('Price'), '0');
    await sentinel.click(page.getByRole('button', { name: 'Save' }));

    const warning = page.getByText('Price must be positive');
    await expect(warning).toBeVisible();
  });

  // Use Case 4: Delete Property
  test('should delete a property', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="confirm-delete-modal"]');
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    await page.reload();
    const propertyCards = page.getByTestId('property-card');
    const count = await propertyCards.count();
    expect(count).toBeLessThan(10); // Assuming we started with 10
  });

  test('should show confirmation modal for published properties', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="confirm-delete-modal"]');
    const confirmButton = page.getByRole('button', { name: 'Confirm' });
    await expect(confirmButton).toBeVisible();
  });

  test('should show toast on deletion failure', async ({ page }) => {
    await page.route('**/properties/:id', (route) => {
      route.abort();
    });

    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="confirm-delete-modal"]');
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    await page.waitForSelector('[data-testid="toast-error"]');
    const toast = page.getByTestId('toast-error');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Failed to delete property');
  });

  test('should show warning if property is referenced elsewhere', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'Delete' }));
    await page.waitForSelector('[data-testid="confirm-delete-modal"]');
    const warning = page.getByText('This property is referenced elsewhere');
    await expect(warning).toBeVisible();
  });

  // Use Case 5: Export Property Data
  test('should export properties as CSV', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await sentinel.click(page.getByLabel('Export as CSV'));
    await page.waitForSelector('[data-testid="export-success"]');
    const successMessage = page.getByTestId('export-success');
    await expect(successMessage).toBeVisible();
  });

  test('should limit export to 1000 records if over 1000', async ({ page }) => {
    await page.route('**/properties', (route) => {
      route.fulfill({ json: { data: Array.from({ length: 1001 }, (_, i) => ({ id: i + 1 })) } });
    });

    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await sentinel.click(page.getByLabel('Export as CSV'));
    await page.waitForSelector('[data-testid="export-success"]');
    const message = page.getByTestId('export-success');
    await expect(message).toBeVisible();
    await expect(message).toHaveText('Exported 1000 records');
  });

  test('should show toast on export failure', async ({ page }) => {
    await page.route('**/properties', (route) => {
      route.abort();
    });

    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await sentinel.click(page.getByLabel('Export as CSV'));
    await page.waitForSelector('[data-testid="toast-error"]');
    const toast = page.getByTestId('toast-error');
    await expect(toast).toBeVisible();
    await expect(toast).toHaveText('Export failed');
  });

  test('should show "No properties to export" message if no properties', async ({ page }) => {
    await page.route('**/properties', (route) => {
      route.fulfill({ json: { data: [] } });
    });

    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    await sentinel.click(page.getByLabel('Export as CSV'));
    await page.waitForSelector('[data-testid="no-properties-to-export"]');
    const message = page.getByTestId('no-properties-to-export');
    await expect(message).toBeVisible();
    await expect(message).toHaveText('No properties to export');
  });

  // Use Case 6: View Property Statistics
  test('should display property statistics', async ({ page }) => {
    await page.reload();
    await page.waitForSelector('[data-testid="stats-section"]');
    const stats = page.getByTestId('stats-section');
    await expect(stats).toBeVisible();
  });

  test('should update stats when filtering by "For Sale"', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Filter' }));
    await sentinel.click(page.getByLabel('Status: For Sale'));
    await page.waitForSelector('[data-testid="stats-section"]');
    const forSaleCount = page.getByTestId('stats-for-sale');
    const count = await forSaleCount.textContent();
    expect(count).toBeGreaterThan(0);
  });

  test('should show "Stats loading..." on API failure', async ({ page }) => {
    await page.route('**/stats', (route) => {
      route.abort();
    });

    await page.reload();
    await page.waitForSelector('[data-testid="stats-section"]');
    const stats = page.getByTestId('stats-section');
    await expect(stats).toBeVisible();
    const loading = page.getByText('Stats loading...');
    await expect(loading).toBeVisible();
  });

  test('should count unknown status as "Other"', async ({ page }) => {
    await page.reload();
    await page.waitForSelector('[data-testid="stats-section"]');
    const otherCount = page.getByTestId('stats-other');
    const count = await otherCount.textContent();
    expect(count).toBeGreaterThan(0);
  });

  // Use Case 7: View Property in Map View
  test('should switch to Map View', async ({ page }) => {
    await sentinel.click(page.getByLabel('View: Map'));
    await page.waitForSelector('[data-testid="map-view"]');
    const map = page.getByTestId('map-view');
    await expect(map).toBeVisible();
  });

  test('should open property detail on map pin click', async ({ page }) => {
    await sentinel.click(page.getByLabel('View: Map'));
    await page.waitForSelector('[data-testid="map-view"]');
    const pin = page.getByTestId('map-pin').nth(0);
    await sentinel.click(pin);
    await page.waitForSelector('[data-testid="property-detail"]');
  });

  test('should show "Map loading..." on API failure', async ({ page }) => {
    await page.route('**/map', (route) => {
      route.abort();
    });

    await sentinel.click(page.getByLabel('View: Map'));
    await page.waitForSelector('[data-testid="map-view"]');
    const map = page.getByTestId('map-view');
    await expect(map).toBeVisible();
    const loading = page.getByText('Map loading...');
    await expect(loading).toBeVisible();
  });

  test('should show "Location not available" tooltip on pin without location', async ({ page }) => {
    await sentinel.click(page.getByLabel('View: Map'));
    await page.waitForSelector('[data-testid="map-view"]');
    const pin = page.getByTestId('map-pin').nth(1);
    await sentinel.click(pin);
    const tooltip = page.getByText('Location not available');
    await expect(tooltip).toBeVisible();
  });

  // Use Case 8: Bulk Actions on Properties
  test('should show bulk actions dropdown when properties are selected', async ({ page }) => {
    const propertyCards = page.getByTestId('property-card');
    const cards = await propertyCards.count();
    for (let i = 0; i < cards; i++) {
      await sentinel.click(propertyCards.nth(i));
    }

    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));
    await page.waitForSelector('[data-testid="bulk-actions-dropdown"]');
    const dropdown = page.getByTestId('bulk-actions-dropdown');
    await expect(dropdown).toBeVisible();
  });

  test('should delete selected properties', async ({ page }) => {
    const propertyCards = page.getByTestId('property-card');
    const cards = await propertyCards.count();
    for (let i = 0; i < cards; i++) {
      await sentinel.click(propertyCards.nth(i));
    }

    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));
    await page.waitForSelector('[data-testid="bulk-actions-dropdown"]');
    await sentinel.click(page.getByLabel('Delete'));
    await page.waitForSelector('[data-testid="confirm-bulk-delete"]');
    await sentinel.click(page.getByRole('button', { name: 'Confirm' }));

    await page.reload();
    const remainingCards = page.getByTestId('property-card');
    const count = await remainingCards.count();
    expect(count).toBeLessThan(cards);
  });

  test('should show warning if property has dependencies', async ({ page }) => {
    const propertyCards = page.getByTestId('property-card');
    const cards = await propertyCards.count();
    for (let i = 0; i < cards; i++) {
      await sentinel.click(propertyCards.nth(i));
    }

    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));
    await page.waitForSelector('[data-testid="bulk-actions-dropdown"]');
    await sentinel.click(page.getByLabel('Delete'));
    await page.waitForSelector('[data-testid="confirm-bulk-delete"]');
    const warning = page.getByText('Cannot delete: [property name] has dependencies');
    await expect(warning).toBeVisible();
  });

  test('should show "Select properties to perform bulk action" if none selected', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));
    await page.waitForSelector('[data-testid="bulk-actions-dropdown"]');
    const message = page.getByText('Select properties to perform bulk action');
    await expect(message).toBeVisible();
  });

  // Use Case 9: View Property History
  test('should show property history modal', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(0);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'View History' }));
    await page.waitForSelector('[data-testid="property-history-modal"]');
    const history = page.getByTestId('property-history-modal');
    await expect(history).toBeVisible();
  });

  test('should show "No history available" if no history', async ({ page }) => {
    const propertyCard = page.getByTestId('property-card').nth(1);
    await sentinel.click(propertyCard);
    await page.waitForSelector('[data-testid="property-detail"]');

    await sentinel.click(page.getByRole('button', { name: 'View History' }));
    await page.waitForSelector('[data-testid="property-history-modal"]');
    const message = page.getByText('No history available');
    await expect(message).toBeVisible();
  });

  test('should show toast on history API failure', async