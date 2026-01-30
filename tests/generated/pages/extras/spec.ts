import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Pages (Extras) | ZIRO Admin', () => {

  test('Use Case 2: Generate New Pages with AI', async ({ page }) => {
    // Navigate to Pages section (assuming it's accessible via a menu or sidebar)
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Click "Generate with AI" button
    await sentinel.click(page.getByRole('button', { name: 'Generate with AI' }));

    // Fill title (valid)
    await sentinel.fill(page.getByLabel('Title'), 'AI Generated Test Page');

    // Optional: Fill content structure if needed
    // await sentinel.fill(page.getByLabel('Content Structure'), 'Intro, Body, Conclusion');

    // Submit form
    await sentinel.click(page.getByRole('button', { name: 'Generate' }));

    // Verify new page appears
    const newPageTitle = page.getByText('AI Generated Test Page');
    await expect(newPageTitle).toBeVisible();

    // Test error case: AI generation fails
    await sentinel.click(page.getByRole('button', { name: 'Generate with AI' }));
    await sentinel.fill(page.getByLabel('Title'), 'AI Generated Test Page');
    await sentinel.click(page.getByRole('button', { name: 'Generate' }));

    // Simulate AI failure (mock API response)
    await page.route('**/api/generate-page', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'AI generation failed' }
      });
    });

    await sentinel.click(page.getByRole('button', { name: 'Generate' }));
    const toast = page.getByText('AI generation failed. Please try again.');
    await expect(toast).toBeVisible();

    // Test edge case: invalid title (empty)
    await sentinel.click(page.getByRole('button', { name: 'Generate with AI' }));
    await sentinel.fill(page.getByLabel('Title'), '');
    await sentinel.click(page.getByRole('button', { name: 'Generate' }));

    const titleError = page.getByText('Title is required');
    await expect(titleError).toBeVisible();
  });

  test('Use Case 7: Bulk Actions on Pages', async ({ page }) => {
    // Navigate to Pages section
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Assume we have at least 2 pages to select
    const page1 = page.getByText('Page 1');
    const page2 = page.getByText('Page 2');

    // Select first page
    await sentinel.click(page1);

    // Select second page
    await sentinel.click(page2);

    // Click "Bulk Actions"
    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));

    // Verify bulk action menu appears
    const bulkActionsMenu = page.getByRole('menu');
    await expect(bulkActionsMenu).toBeVisible();

    // Select an action (e.g., delete)
    await sentinel.click(bulkActionsMenu.getByRole('menuitem', { name: 'Delete' }));

    // Simulate failure for one page
    await page.route('**/api/bulk/delete', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Failed to delete page 2' }
      });
    });

    // Confirm toast for partial failure
    const toast = page.getByText('Action failed for some pages. Please check the logs.');
    await expect(toast).toBeVisible();

    // Test edge case: no pages selected
    await sentinel.click(page.getByRole('button', { name: 'Bulk Actions' }));
    const noSelectionMessage = page.getByText('Please select at least one page.');
    await expect(noSelectionMessage).toBeVisible();
  });

  test('Use Case 11: View Page Analytics', async ({ page }) => {
    // Navigate to Pages section
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Assume we have a page with analytics
    const pageWithAnalytics = page.getByText('Page with Analytics');
    await sentinel.click(pageWithAnalytics);

    // Click "View Analytics"
    await sentinel.click(page.getByRole('button', { name: 'View Analytics' }));

    // Verify redirected to Analytics dashboard
    const analyticsPage = page.getByText('Analytics Dashboard');
    await expect(analyticsPage).toBeVisible();

    // Test error case: no analytics data
    await page.route('**/api/analytics/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { data: null, message: 'No analytics data available' }
      });
    });

    // Navigate back and re-trigger
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with No Analytics'));

    await sentinel.click(page.getByRole('button', { name: 'View Analytics' }));

    const noDataMessage = page.getByText('No analytics data available for this page.');
    await expect(noDataMessage).toBeVisible();

    // Test edge case: outdated data
    await page.route('**/api/analytics/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { data: { ... }, message: 'Analytics data may be outdated' }
      });
    });

    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with Outdated Analytics'));

    await sentinel.click(page.getByRole('button', { name: 'View Analytics' }));

    const outdatedWarning = page.getByText('Analytics data may be outdated.');
    await expect(outdatedWarning).toBeVisible();
  });

  test('Use Case 12: View Page SEO Settings', async ({ page }) => {
    // Navigate to Pages section
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Assume we have a page with SEO settings
    const pageWithSEO = page.getByText('Page with SEO');
    await sentinel.click(pageWithSEO);

    // Click "SEO"
    await sentinel.click(page.getByRole('button', { name: 'SEO' }));

    // Verify redirected to SEO settings
    const seoPage = page.getByText('SEO Settings');
    await expect(seoPage).toBeVisible();

    // Test error case: invalid SEO settings
    await page.route('**/api/seo/:id', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'SEO settings are incomplete' }
      });
    });

    // Navigate back and re-trigger
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with Invalid SEO'));

    await sentinel.click(page.getByRole('button', { name: 'SEO' }));

    const seoIncompleteWarning = page.getByText('SEO settings are incomplete.');
    await expect(seoIncompleteWarning).toBeVisible();

    // Test edge case: not indexed
    await page.route('**/api/seo/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { data: { ... }, indexed: false, message: 'This page is not currently indexed' }
      });
    });

    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page Not Indexed'));

    await sentinel.click(page.getByRole('button', { name: 'SEO' }));

    const notIndexedMessage = page.getByText('This page is not currently indexed.');
    await expect(notIndexedMessage).toBeVisible();
  });

  test('Use Case 13: View Page Comments', async ({ page }) => {
    // Navigate to Pages section
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Assume we have a page with comments
    const pageWithComments = page.getByText('Page with Comments');
    await sentinel.click(pageWithComments);

    // Click "Comments"
    await sentinel.click(page.getByRole('button', { name: 'Comments' }));

    // Verify redirected to Comments section
    const commentsSection = page.getByText('Comments');
    await expect(commentsSection).toBeVisible();

    // Test error case: no comments
    await page.route('**/api/comments/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { comments: [], message: 'No comments yet' }
      });
    });

    // Navigate back and re-trigger
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with No Comments'));

    await sentinel.click(page.getByRole('button', { name: 'Comments' }));

    const noCommentsMessage = page.getByText('No comments yet.');
    await expect(noCommentsMessage).toBeVisible();

    // Test edge case: comments disabled
    await page.route('**/api/comments/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { comments: [], disabled: true, message: 'Comments are disabled for this page' }
      });
    });

    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with Disabled Comments'));

    await sentinel.click(page.getByRole('button', { name: 'Comments' }));

    const commentsDisabledMessage = page.getByText('Comments are disabled for this page.');
    await expect(commentsDisabledMessage).toBeVisible();
  });

  test('Use Case 14: View Page Translations', async ({ page }) => {
    // Navigate to Pages section
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));

    // Assume we have a page with translations
    const pageWithTranslations = page.getByText('Page with Translations');
    await sentinel.click(pageWithTranslations);

    // Click "Translations"
    await sentinel.click(page.getByRole('button', { name: 'Translations' }));

    // Verify redirected to Translations section
    const translationsSection = page.getByText('Translations');
    await expect(translationsSection).toBeVisible();

    // Test error case: no translations available
    await page.route('**/api/translations/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { translations: {}, message: 'No translations available' }
      });
    });

    // Navigate back and re-trigger
    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page with No Translations'));

    await sentinel.click(page.getByRole('button', { name: 'Translations' }));

    const noTranslationsMessage = page.getByText('No translations available.');
    await expect(noTranslationsMessage).toBeVisible();

    // Test edge case: not translated into requested language
    await page.route('**/api/translations/:id', (route) => {
      route.fulfill({
        status: 200,
        json: { translations: { en: 'English', fr: 'French' }, message: 'Page not translated into requested language' }
      });
    });

    await sentinel.click(page.getByRole('link', { name: 'Pages' }));
    await sentinel.click(page.getByText('Page Not Translated'));

    await sentinel.click(page.getByRole('button', { name: 'Translations' }));

    const autoTranslateOption = page.getByText('Auto-translate into requested language');
    await expect(autoTranslateOption).toBeVisible();
  });
});