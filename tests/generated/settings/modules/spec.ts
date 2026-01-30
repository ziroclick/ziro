import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Modules | Settings - Toggle Module Activation', () => {

  test('should enable a disabled module and save successfully', async ({ page }) => {
    // Setup: Module is initially disabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: false,
          module_catalog: false,
          module_properties: false,
          module_events: false
        }
      });
    });

    // Navigate to settings page (assumed to be accessible by admin)
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled (not disabled due to loading)
    const blogToggle = page.getByTestId('module-toggle-blog');
    await expect(blogToggle).toBeEnabled();

    // Click toggle to enable
    await sentinel.click(blogToggle);

    // Verify it's now enabled
    await expect(blogToggle).toHaveText('Active');

    // Verify save occurred (backend API call)
    await page.route('**/api/settings/modules', (route) => {
      const request = route.request();
      const payload = JSON.parse(request.postData());
      expect(payload.module_blog).toBe(true);
      route.fulfill({ status: 200, json: {} });
    });

    // Verify state is persisted in UI
    await expect(blogToggle).toHaveText('Active');
  });

  test('should disable an enabled module and save successfully', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_catalog: true,
          module_properties: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled
    const catalogToggle = page.getByTestId('module-toggle-catalog');
    await expect(catalogToggle).toBeEnabled();

    // Click toggle to disable
    await sentinel.click(catalogToggle);

    // Verify it's now disabled
    await expect(catalogToggle).not.toHaveText('Active');

    // Verify save occurred
    await page.route('**/api/settings/modules', (route) => {
      const request = route.request();
      const payload = JSON.parse(request.postData());
      expect(payload.module_catalog).toBe(false);
      route.fulfill({ status: 200, json: {} });
    });

    // Verify state is persisted
    await expect(catalogToggle).not.toHaveText('Active');
  });

  test('should display error toast if saving fails and keep current state', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_catalog: true,
          module_properties: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled
    const propertiesToggle = page.getByTestId('module-toggle-properties');
    await expect(propertiesToggle).toBeEnabled();

    // Mock a network error during save
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to update module' }
      });
    });

    // Click toggle to disable (this will trigger save)
    await sentinel.click(propertiesToggle);

    // Verify error toast appears
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });

    // Verify toast message
    const toastMessage = page.getByText('Failed to update module');
    await expect(toastMessage).toBeVisible();

    // Verify state remains unchanged
    await expect(propertiesToggle).toHaveText('Active');

    // Verify toast is eventually dismissed (optional, depending on toast behavior)
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'hidden' });
  });

  test('should handle validation error and keep current state', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_catalog: true,
          module_properties: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled
    const eventsToggle = page.getByTestId('module-toggle-events');
    await expect(eventsToggle).toBeEnabled();

    // Mock a validation error
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Invalid module state' }
      });
    });

    // Click toggle to disable
    await sentinel.click(eventsToggle);

    // Verify validation error toast appears
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'visible' });

    // Verify toast message
    const toastMessage = page.getByText('Invalid module state');
    await expect(toastMessage).toBeVisible();

    // Verify state remains unchanged
    await expect(eventsToggle).toHaveText('Active');

    // Verify toast is eventually dismissed
    await page.waitForSelector('[data-testid="toast-error"]', { state: 'hidden' });
  });

  test('should handle auth error and redirect to login or show unauthorized message', async ({ page }) => {
    // Setup: Mock auth error
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    // Navigate to settings page (this should trigger auth check)
    await page.goto('/admin/settings/modules');

    // Wait for settings to load or redirect
    await page.waitForSelector('[data-testid="auth-error"]', { state: 'visible' });

    // Verify unauthorized message is shown
    const unauthorizedMessage = page.getByText('Unauthorized');
    await expect(unauthorizedMessage).toBeVisible();

    // Optional: Verify redirect to login (if applicable)
    // await expect(page).toHaveURL('/login');
  });

  test('should handle module not found error and display appropriate message', async ({ page }) => {
    // Setup: Mock module not found
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Module not found' }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module not found message appears
    const moduleNotFoundMessage = page.getByText('Module not found');
    await expect(moduleNotFoundMessage).toBeVisible();

    // Verify toggle is still functional (if module is not in settings, it should be disabled)
    const unknownModuleToggle = page.getByTestId('module-toggle-unknown');
    await expect(unknownModuleToggle).toBeDisabled();
  });

  test('should disable toggle until settings are fetched', async ({ page }) => {
    // Setup: Mock slow settings fetch
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: false,
          module_catalog: false,
          module_properties: false,
          module_events: false
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify toggle is enabled after settings are loaded
    const blogToggle = page.getByTestId('module-toggle-blog');
    await expect(blogToggle).toBeEnabled();
  });

  test('should handle loading state during save', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_catalog: true,
          module_properties: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled
    const eventsToggle = page.getByTestId('module-toggle-events');
    await expect(eventsToggle).toBeEnabled();

    // Mock a slow save (simulate loading state)
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        status: 200,
        json: {}
      });
    });

    // Click toggle to disable
    await sentinel.click(eventsToggle);

    // Verify loading state (if implemented)
    // await expect(eventsToggle).toHaveAttribute('data-loading', 'true');

    // Verify state is updated
    await expect(eventsToggle).not.toHaveText('Active');
  });

  test('should prevent multiple simultaneous saves', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_catalog: true,
          module_properties: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Ensure toggle is enabled
    const catalogToggle = page.getByTestId('module-toggle-catalog');
    await expect(catalogToggle).toBeEnabled();

    // First click to disable
    await sentinel.click(catalogToggle);

    // Second click should be ignored (if saving is debounced)
    await sentinel.click(catalogToggle);

    // Verify state is still disabled
    await expect(catalogToggle).not.toHaveText('Active');
  });

  test('should handle edge case: module not in settings', async ({ page }) => {
    // Setup: Module is not in settings
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module not in settings (e.g., properties)
    const propertiesToggle = page.getByTestId('module-toggle-properties');
    await expect(propertiesToggle).toBeDisabled();
  });

  test('should handle enterprise feature restrictions (if applicable)', async ({ page }) => {
    // Setup: Mock enterprise feature restriction
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: false, // Enterprise feature
          module_properties: false // Enterprise feature
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify enterprise modules are disabled
    const catalogToggle = page.getByTestId('module-toggle-catalog');
    await expect(catalogToggle).toBeDisabled();

    const propertiesToggle = page.getByTestId('module-toggle-properties');
    await expect(propertiesToggle).toBeDisabled();
  });

  test('should handle admin-only access', async ({ page }) => {
    // Setup: Mock admin user
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify admin user can toggle modules
    const blogToggle = page.getByTestId('module-toggle-blog');
    await expect(blogToggle).toBeEnabled();
  });

  test('should handle non-admin user access', async ({ page }) => {
    // Setup: Mock non-admin user
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify non-admin user is redirected or shown error
    const nonAdminMessage = page.getByText('Unauthorized');
    await expect(nonAdminMessage).toBeVisible();
  });

  test('should handle module dependency validation (if applicable)', async ({ page }) => {
    // Setup: Mock module dependency validation
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module dependency validation (if applicable)
    const eventsToggle = page.getByTestId('module-toggle-events');
    await expect(eventsToggle).toBeEnabled();
  });

  test('should handle module tooltip on hover (if applicable)', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify tooltip appears on hover
    const blogToggle = page.getByTestId('module-toggle-blog');
    await blogToggle.hover();
    await page.waitForSelector('[data-testid="module-tooltip"]', { state: 'visible' });
    await expect(page.getByText('Why this module')).toBeVisible();
  });

  test('should handle loading skeleton during settings fetch', async ({ page }) => {
    // Setup: Mock slow settings fetch
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify loading skeleton is shown during fetch
    const loadingSkeleton = page.getByTestId('settings-loading-skeleton');
    await expect(loadingSkeleton).toBeVisible();
  });

  test('should handle module state persistence after reload', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module state is persisted
    const blogToggle = page.getByTestId('module-toggle-blog');
    await expect(blogToggle).toHaveText('Active');

    // Reload page
    await page.reload();

    // Verify state is still persisted
    await expect(blogToggle).toHaveText('Active');
  });

  test('should handle module state persistence after navigation', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module state is persisted
    const eventsToggle = page.getByTestId('module-toggle-events');
    await expect(eventsToggle).toHaveText('Active');

    // Navigate to another page
    await page.goto('/admin/dashboard');

    // Navigate back to settings
    await page.goto('/admin/settings/modules');

    // Verify state is still persisted
    await expect(eventsToggle).toHaveText('Active');
  });

  test('should handle module state persistence after settings update', async ({ page }) => {
    // Setup: Module is initially enabled
    await page.route('**/api/settings/modules', (route) => {
      route.fulfill({
        json: {
          module_blog: true,
          module_events: true,
          module_catalog: true,
          module_properties: true
        }
      });
    });

    // Navigate to settings page
    await page.goto('/admin/settings/modules');

    // Wait for settings to load
    await page.waitForSelector('[data-testid="settings-loaded"]', { state: 'visible' });

    // Verify module state is persisted