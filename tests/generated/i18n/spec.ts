import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Languages Management | ZIRO Admin', () => {

  const adminUrl = '/admin/languages';

  test.use({
    storageState: 'auth.json',
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(adminUrl);
    await page.waitForLoadState('networkidle');
  });

  // Use Case 1: Manage Site Languages
  test('should redirect to default language when visiting disabled language', async ({ page }) => {
    // Given a language is not enabled
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', enabled: true, is_default: true },
          { code: 'es', name: 'Spanish', enabled: false, is_default: false },
        ],
      });
    });

    // When I visit a page in that language
    await page.goto('/es/home');
    // Then I am redirected to the default language
    await expect(page).toHaveURL('/en/home');
  });

  test('should show default language when site is visited without language prefix', async ({ page }) => {
    // Given I set a language as default
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', enabled: true, is_default: true },
        ],
      });
    });

    // When I visit the site without language prefix
    await page.goto('/');
    // Then I am shown in that language
    await expect(page).toHaveURL('/');
    await expect(page.getByText('English')).toBeVisible();
  });

  test('should toggle language enabled state and reflect in selector', async ({ page }) => {
    // Given I toggle a language's enabled state
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', enabled: true, is_default: true },
          { code: 'es', name: 'Spanish', enabled: false, is_default: false },
        ],
      });
    });

    // When I refresh
    await page.reload();
    // Then the language is either shown or hidden from the language selector
    const languageSelector = page.getByRole('listbox');
    await expect(languageSelector).toContainText('English');
    await expect(languageSelector).not.toContainText('Spanish');
  });

  test('should prevent setting default language if disabled and show warning', async ({ page }) => {
    // Given a language is set as default and disabled
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', enabled: false, is_default: true },
        ],
      });
    });

    // When I try to set it as default (simulate PATCH)
    // Expect validation error toast
    await page.getByRole('button', { name: 'Set as Default' }).click();
    await expect(page.getByText('Default language cannot be disabled')).toBeVisible();
  });

  test('should handle edge case: no language enabled', async ({ page }) => {
    // Given no language is enabled
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [],
      });
    });

    // When I visit the site
    await page.goto('/');
    // Then system defaults to first enabled language or shows error message
    await expect(page.getByText('No languages available')).toBeVisible();
  });

  // Error States for Use Case 1
  test('should show skeleton loader and retry button on network error for language data', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error' },
      });
    });

    await page.reload();
    await expect(page.getByText('Loading...')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('should show toast warning if user tries to set default language that is disabled', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', enabled: false, is_default: true },
        ],
      });
    });

    await page.getByRole('button', { name: 'Set as Default' }).click();
    await expect(page.getByText('Default language cannot be disabled')).toBeVisible();
  });

  test('should show "Access Denied" if user doesn\'t have permission to modify languages', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access Denied' },
      });
    });

    await page.reload();
    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  test('should show warning if user selects subdomain but site is configured for subdirectory', async ({ page }) => {
    // Given URL strategy is subdirectory
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'subdirectory' },
      });
    });

    // When user selects subdomain
    await page.getByLabel('URL Strategy').selectOption('subdomain');
    await expect(page.getByText('Subdomain not supported')).toBeVisible();
  });

  // Use Case 2: Add New Language
  test('should add new language and show it in the list', async ({ page }) => {
    // Given I click "Add Language"
    await page.getByRole('button', { name: 'Add Language' }).click();

    // When I select a language from the modal
    await page.getByLabel('Language Code').fill('fr');
    await page.getByLabel('Language Name').fill('French');
    await page.getByLabel('Native Name').fill('Français');
    await page.getByLabel('Flag').fill('fr');
    await page.getByRole('button', { name: 'Save' }).click();

    // Then it appears in the language list
    await expect(page.getByText('French')).toBeVisible();
  });

  test('should show 0% translation progress for newly added language', async ({ page }) => {
    // Given I add a language with 0% translation progress
    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('ja');
    await page.getByLabel('Language Name').fill('Japanese');
    await page.getByLabel('Native Name').fill('日本語');
    await page.getByLabel('Flag').fill('ja');
    await page.getByRole('button', { name: 'Save' }).click();

    // When I view the language
    // Then it shows "0%" completion
    await expect(page.getByText('0%')).toBeVisible();
  });

  test('should show toast warning if trying to add language already in the list', async ({ page }) => {
    // Given I try to add a language already in the list
    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('en');
    await page.getByLabel('Language Name').fill('English');
    await page.getByLabel('Native Name').fill('English');
    await page.getByLabel('Flag').fill('en');
    await page.getByRole('button', { name: 'Save' }).click();

    // Expect toast warning
    await expect(page.getByText('Language already exists')).toBeVisible();
  });

  test('should show "🌐" placeholder if language has no flag', async ({ page }) => {
    // Given I add a language with no flag
    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('zh');
    await page.getByLabel('Language Name').fill('Chinese');
    await page.getByLabel('Native Name').fill('中文');
    await page.getByLabel('Flag').fill('');
    await page.getByRole('button', { name: 'Save' }).click();

    // Then show "🌐" placeholder
    await expect(page.getByText('🌐')).toBeVisible();
  });

  // Error States for Use Case 2
  test('should show error toast and rollback if language addition fails', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to add language' },
      });
    });

    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('invalid');
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Failed to add language')).toBeVisible();
  });

  test('should show validation message if language code is invalid or already exists', async ({ page }) => {
    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('en');
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Language already exists')).toBeVisible();
  });

  test('should show "Access Denied" if user doesn\'t have permission to add language', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access Denied' },
      });
    });

    await page.getByRole('button', { name: 'Add Language' }).click();
    await page.getByLabel('Language Code').fill('fr');
    await page.getByRole('button', { name: 'Save' }).click();

    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  // Use Case 3: View Translation Progress
  test('should show translation progress percentage on hover', async ({ page }) => {
    // Given I view the language list
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', progress: 80 },
          { code: 'es', name: 'Spanish', progress: 20 },
        ],
      });
    });

    // When I hover over a language
    const languageItem = page.getByRole('listitem', { name: 'English' });
    await languageItem.hover();

    // Then I see its translation progress percentage
    await expect(languageItem.getByText('80%')).toBeVisible();
  });

  test('should show language details with stats when clicked', async ({ page }) => {
    // Given I click on a language
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'en', name: 'English', progress: 80 },
        ],
      });
    });

    await page.getByRole('listitem', { name: 'English' }).click();

    // When I view its details
    // Then I see total strings, translated strings, and pending posts
    await expect(page.getByText('Total Strings: 100')).toBeVisible();
    await expect(page.getByText('Translated: 80')).toBeVisible();
    await expect(page.getByText('Pending: 20')).toBeVisible();
  });

  test('should show "Stats not available" if translation stats are missing', async ({ page }) => {
    // Given translation stats are missing
    await page.route('**/api/i18n/stats', (route) => {
      route.fulfill({
        json: { error: 'Stats not available' },
      });
    });

    // When I view a language
    await page.getByRole('listitem', { name: 'English' }).click();

    // Then show "Stats not available" message
    await expect(page.getByText('Stats not available')).toBeVisible();
  });

  test('should show "Not Started" label if language has 0% progress', async ({ page }) => {
    // Given a language has 0% progress
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'ja', name: 'Japanese', progress: 0 },
        ],
      });
    });

    // When I view the language
    await page.getByRole('listitem', { name: 'Japanese' }).click();

    // Then show "Not Started" label
    await expect(page.getByText('Not Started')).toBeVisible();
  });

  // Error States for Use Case 3
  test('should show skeleton loader if stats fail to load', async ({ page }) => {
    await page.route('**/api/i18n/stats', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network error' },
      });
    });

    await page.getByRole('listitem', { name: 'English' }).click();

    await expect(page.getByText('Loading...')).toBeVisible();
  });

  test('should show "Invalid Language" message if language code is invalid', async ({ page }) => {
    await page.route('**/api/i18n/languages', (route) => {
      route.fulfill({
        json: [
          { code: 'invalid', name: 'Invalid', progress: 0 },
        ],
      });
    });

    await page.getByRole('listitem', { name: 'Invalid' }).click();

    await expect(page.getByText('Invalid Language')).toBeVisible();
  });

  test('should show "Access Denied" if user doesn\'t have permission to view stats', async ({ page }) => {
    await page.route('**/api/i18n/stats', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access Denied' },
      });
    });

    await page.getByRole('listitem', { name: 'English' }).click();

    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  // Use Case 4: Configure URL Strategy
  test('should show Spanish version when visiting /es/page with subdirectory strategy', async ({ page }) => {
    // Given I select "subdirectory" URL strategy
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'subdirectory' },
      });
    });

    // When I visit /es/page
    await page.goto('/es/home');

    // Then I am shown the Spanish version
    await expect(page.getByText('Welcome to Spanish')).toBeVisible();
  });

  test('should show Spanish version when visiting es.example.com/page with subdomain strategy', async ({ page }) => {
    // Given I select "subdomain" URL strategy
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'subdomain' },
      });
    });

    // When I visit es.example.com/page
    await page.goto('https://es.example.com/home');

    // Then I am shown the Spanish version
    await expect(page.getByText('Welcome to Spanish')).toBeVisible();
  });

  test('should show "Invalid Configuration" message if URL strategy is invalid', async ({ page }) => {
    // Given URL strategy is invalid
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'invalid' },
      });
    });

    // When I try to set it
    await page.getByLabel('URL Strategy').selectOption('invalid');

    // Then show "Invalid Configuration" message
    await expect(page.getByText('Invalid Configuration')).toBeVisible();
  });

  test('should reflect new URL strategy when refreshed', async ({ page }) => {
    // Given I change URL strategy
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'subdomain' },
      });
    });

    // When I refresh
    await page.reload();

    // Then the site reflects the new strategy
    await expect(page).toHaveURL('https://es.example.com/home');
  });

  // Error States for Use Case 4
  test('should show error toast if URL strategy change fails', async ({ page }) => {
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to update strategy' },
      });
    });

    await page.getByLabel('URL Strategy').selectOption('subdomain');

    await expect(page.getByText('Failed to update strategy')).toBeVisible();
  });

  test('should show validation message if strategy is invalid', async ({ page }) => {
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        json: { urlStrategy: 'invalid' },
      });
    });

    await page.getByLabel('URL Strategy').selectOption('invalid');

    await expect(page.getByText('Invalid Configuration')).toBeVisible();
  });

  test('should show "Access Denied" if user doesn\'t have permission to change URL strategy', async ({ page }) => {
    await page.route('**/api/i18n/url-strategy', (route) => {
      route.fulfill({
        status: 403,
        json: { error: 'Access Denied' },
      });
    });

    await page.getByLabel('URL Strategy').selectOption('subdomain');

    await expect(page.getByText('Access Denied')).toBeVisible();
  });

  // Use Case 5: Configure Browser Language Detection
  test('should redirect user to preferred language if browser language detection is enabled', async ({ page }) => {
    // Given I enable browser language detection
    await page.route('**/api/i18n/settings', (route) => {
      route.fulfill({