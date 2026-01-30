import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('SEO Settings', () => {

  test.use({ storageState: 'auth.admin.json' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/admin/seo');
    await page.waitForLoadState('networkidle');
  });

  test('Configure General SEO Settings', async ({ page }) => {
    // Given a user with "admin" role, when they navigate to SEO Settings, then they see all general SEO configuration fields
    await expect(page.getByRole('heading', { name: 'SEO Settings' })).toBeVisible();

    // Title separator
    await sentinel.fill(page.getByLabel('Title separator'), '•');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Default description
    await sentinel.fill(page.getByLabel('Default description'), 'This is a default description for all content.');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Noindex archives
    await sentinel.click(page.getByLabel('Noindex archives'));
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Validate required fields
    await sentinel.fill(page.getByLabel('Title separator'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));
    await expect(page.getByText('Title separator is required and must be a single character')).toBeVisible();

    await sentinel.fill(page.getByLabel('Title separator'), '•');
    await sentinel.fill(page.getByLabel('Default description'), '123');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
    await expect(page.getByText('Default description must be at least 5 characters')).toBeVisible();
  });

  test('Configure Social Meta Tags', async ({ page }) => {
    // Given a user with "admin" role, when they navigate to Social tab, then they see OG and Twitter configuration fields
    await page.getByRole('tab', { name: 'Social' }).click();
    await expect(page.getByLabel('Open Graph site name')).toBeVisible();
    await expect(page.getByLabel('Twitter card type')).toBeVisible();

    // OG site name
    await sentinel.fill(page.getByLabel('Open Graph site name'), 'My Company');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Twitter card type
    await sentinel.selectOption(page.getByLabel('Twitter card type'), 'summary_large_image');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Twitter handle validation
    await sentinel.fill(page.getByLabel('Twitter handle'), 'notatwitterhandle');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
    await expect(page.getByText('Twitter handle must start with @')).toBeVisible();

    await sentinel.fill(page.getByLabel('Twitter handle'), '@twitterhandle');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
  });

  test('Configure Schema.org Markup', async ({ page }) => {
    // Given a user with "admin" role, when they navigate to Schema tab, then they see organization name, logo, and "sameAs" links fields
    await page.getByRole('tab', { name: 'Schema' }).click();
    await expect(page.getByLabel('Organization name')).toBeVisible();
    await expect(page.getByLabel('SameAs links')).toBeVisible();

    // Organization name
    await sentinel.fill(page.getByLabel('Organization name'), 'My Organization');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    // SameAs link
    await sentinel.fill(page.getByLabel('SameAs links'), 'https://linkedin.com/company/myorg');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    // Validate required fields
    await sentinel.fill(page.getByLabel('Organization name'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
    await expect(page.getByText('Organization name is required')).toBeVisible();
  });

  test('Configure Sitemap Settings', async ({ page }) => {
    // Given a user with "admin" role, when they navigate to Sitemap tab, then they see toggles for posts, pages, and media
    await page.getByRole('tab', { name: 'Sitemap' }).click();
    await expect(page.getByLabel('Sitemap enabled')).toBeVisible();
    await expect(page.getByLabel('Sitemap posts')).toBeVisible();
    await expect(page.getByLabel('Sitemap media')).toBeVisible();

    // Enable sitemap posts
    await sentinel.click(page.getByLabel('Sitemap posts'));
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    // Disable sitemap media
    await sentinel.click(page.getByLabel('Sitemap media'));
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });

    // Confirm dialog on sitemap changes
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Are you sure you want to change sitemap settings?')).toBeVisible();
    await page.getByRole('button', { name: 'Yes, save changes' }).click();
  });

  test('View SEO Health Score', async ({ page }) => {
    // Given a user views the SEO Settings page, when they navigate to the General tab, then they see an SEO Health Score card
    await page.getByRole('tab', { name: 'General' }).click();
    await expect(page.getByText('SEO Health Score')).toBeVisible();

    // Simulate API failure
    await page.route('**/api/seo/score', route => {
      route.abort();
    });

    await page.reload();
    await expect(page.getByText('Failed to load SEO score')).toBeVisible();

    // Simulate score below 70
    await page.route('**/api/seo/score', route => {
      route.fulfill({
        json: {
          score: 65,
          issues: [
            { type: 'missing_meta_description', count: 3, content_type: 'post' },
            { type: 'missing_alt_text', count: 2, content_type: 'media' }
          ]
        }
      });
    });

    await page.reload();
    await expect(page.getByText('SEO Health Score: 65%')).toBeVisible();
    await expect(page.getByText('Warning: 3 posts are missing meta descriptions')).toBeVisible();
    await expect(page.getByText('Warning: 2 images are missing alt text')).toBeVisible();
  });

  test('Save SEO Settings', async ({ page }) => {
    // Given a user with "admin" role, when they click "Save Changes", then all settings are saved to the database
    await page.getByRole('button', { name: 'Save Changes' }).click();
    await expect(page.getByText('Settings saved successfully')).toBeVisible();

    // Validate validation errors
    await sentinel.fill(page.getByLabel('Title separator'), '');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
    await expect(page.getByText('Title separator is required and must be a single character')).toBeVisible();

    // Validate saving with indicator
    await sentinel.fill(page.getByLabel('Title separator'), '•');
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' });
    await expect(page.getByText('Saving...')).toBeVisible();
  });

  test('Export SEO Audit Report', async ({ page }) => {
    // Given a user with "admin" role, when they click "Export Report", then they download a CSV or PDF report
    await page.getByRole('button', { name: 'Export Report' }).click();
    await expect(page.getByText('Report downloaded successfully')).toBeVisible();

    // Simulate export failure
    await page.route('**/api/seo/export', route => {
      route.abort();
    });

    await page.getByRole('button', { name: 'Export Report' }).click();
    await expect(page.getByText('Failed to generate report')).toBeVisible();
  });

  test('View SEO Issues by Content Type', async ({ page }) => {
    // Given a user with "admin" role, when they navigate to SEO Settings, then they see a breakdown of SEO issues by content type
    await page.getByRole('tab', { name: 'General' }).click();
    await expect(page.getByText('SEO Issues by Content Type')).toBeVisible();

    // Simulate API failure
    await page.route('**/api/seo/issues', route => {
      route.abort();
    });

    await page.reload();
    await expect(page.getByText('Failed to load content issues')).toBeVisible();

    // Simulate no issues
    await page.route('**/api/seo/issues', route => {
      route.fulfill({
        json: {
          issues: []
        }
      });
    });

    await page.reload();
    await expect(page.getByText('All content is SEO optimized')).toBeVisible();
  });
});