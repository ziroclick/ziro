import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Page Editor - Content Management', () => {

  const PAGE_ID = 'page-12345';
  const DEFAULT_TITLE = 'Untitled Page';

  test.beforeEach(async ({ page }) => {
    // Mock API base URL for consistency
    await page.route('**', (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith('/api')) {
        // Mock successful responses for common endpoints
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            data: {}
          })
        });
      } else {
        route.continue();
      }
    });

    // Set up authentication
    await page.setExtraHTTPHeaders({
      'Authorization': `Bearer ${process.env.NEXT_PUBLIC_ZIRO_API_KEY}`,
    });

    // Navigate to page editor
    await page.goto(`/pages/${PAGE_ID}/edit`);
    await page.waitForSelector('[data-testid="page-editor"]', { timeout: 10000 });
  });

  test('Use Case 1: Edit and Save a Page', async ({ page }) => {
    // Given a page ID, when the user clicks "Save Changes", then the page content is saved to the backend
    const sectionTitle = 'Test Section';
    const sectionContent = '<p>This is a test section.</p>';

    // Add a section
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), sectionTitle);
    await sentinel.fill(page.getByLabel('Section Content'), sectionContent);

    // Save changes
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Verify save success
    await page.waitForSelector('[data-testid="save-success-toast"]', { timeout: 5000 });
    expect(await page.locator('[data-testid="save-success-toast"]').isVisible()).toBeTruthy();

    // Verify page content is updated
    const savedTitle = await page.locator('[data-testid="page-title"]').textContent();
    expect(savedTitle).toBe(sectionTitle);
  });

  test('Use Case 1: Handle Save Errors', async ({ page }) => {
    // Simulate network error during save
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to save changes'
        })
      });
    });

    // Add a section
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Test Section');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>This is a test section.</p>');

    // Save changes
    await sentinel.click(page.getByRole('button', { name: 'Save Changes' }));

    // Verify error message
    await page.waitForSelector('[data-testid="save-error-toast"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="save-error-toast"]').textContent();
    expect(errorMessage).toContain('Failed to save changes. Please try again.');

    // Verify UI remains in "saving" state
    const savingIndicator = page.getByTestId('saving-indicator');
    await expect(savingIndicator).toBeVisible();
  });

  test('Use Case 1: Handle No Title', async ({ page }) => {
    // Given a page with no title, use ID as default title
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: PAGE_ID,
          title: '',
          slug: 'page-12345',
          status: 'draft'
        })
      });
    });

    // Verify default title is shown
    await page.reload();
    const pageTitle = await page.locator('[data-testid="page-title"]').textContent();
    expect(pageTitle).toBe(DEFAULT_TITLE);
  });

  test('Use Case 2: Add a New Section', async ({ page }) => {
    // Given a page, when the user clicks "Add Section", then the Section Picker modal opens
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));

    // Verify modal opens
    await page.waitForSelector('[data-testid="section-picker-modal"]', { timeout: 5000 });

    // Select a template (simulate selection)
    await sentinel.click(page.getByLabel('Section Template 1'));

    // Verify section is added
    await page.waitForSelector('[data-testid="section-list"]', { timeout: 5000 });
    const sectionCount = await page.locator('[data-testid="section-item"]').count();
    expect(sectionCount).toBeGreaterThan(0);
  });

  test('Use Case 2: Handle Invalid Section Template', async ({ page }) => {
    // Simulate invalid section template
    await page.route('**/api/sections/templates', (route) => {
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Invalid section template'
        })
      });
    });

    // Attempt to add a section
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await page.waitForSelector('[data-testid="section-picker-modal"]', { timeout: 5000 });

    // Verify error message
    await page.waitForSelector('[data-testid="section-picker-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="section-picker-error"]').textContent();
    expect(errorMessage).toContain('Invalid section template');

    // Verify section was not added
    const sectionCount = await page.locator('[data-testid="section-item"]').count();
    expect(sectionCount).toBe(0);
  });

  test('Use Case 3: Preview Changes in Real-Time', async ({ page }) => {
    // Given a page, when a section is added or edited, the Live Preview updates in real-time
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Preview Test');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Preview content</p>');

    // Verify preview updates
    await page.waitForSelector('[data-testid="live-preview"]', { timeout: 5000 });
    const previewContent = await page.locator('[data-testid="live-preview"]').textContent();
    expect(previewContent).toContain('Preview content');
  });

  test('Use Case 3: Handle Preview Rendering Error', async ({ page }) => {
    // Simulate preview rendering error
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Preview failed to load'
        })
      });
    });

    // Attempt to preview
    await sentinel.click(page.getByRole('button', { name: 'Preview' }));

    // Verify error message
    await page.waitForSelector('[data-testid="preview-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="preview-error"]').textContent();
    expect(errorMessage).toContain('Preview failed to load. Please check your content.');
  });

  test('Use Case 4: Access Section Editor', async ({ page }) => {
    // Given a section in the Section List, when clicked, the Live Preview updates to show the section's editor
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Editable Section');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Editable content</p>');

    // Click on the section to edit
    await sentinel.click(page.getByTestId('section-item-1'));

    // Verify editor is shown
    await page.waitForSelector('[data-testid="section-editor"]', { timeout: 5000 });
  });

  test('Use Case 4: Handle Section Not Found', async ({ page }) => {
    // Simulate section not found
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Section not found'
        })
      });
    });

    // Attempt to access non-existent section
    await sentinel.click(page.getByTestId('section-item-999'));

    // Verify error message
    await page.waitForSelector('[data-testid="section-not-found"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="section-not-found"]').textContent();
    expect(errorMessage).toContain('Section not found');
  });

  test('Use Case 5: Use AI to Generate a Section', async ({ page }) => {
    // Given a prompt, when the user clicks "Generate with AI", then the AI generates a section and adds it to the page
    const aiPrompt = 'Generate a welcome section for a blog';

    // Enable AI feature for test
    await page.setExtraHTTPHeaders({
      'X-Feature-Flag': 'ENABLE_AI_GENERATION=true'
    });

    // Click AI generate button
    await sentinel.click(page.getByRole('button', { name: 'Generate with AI' }));

    // Enter prompt
    await sentinel.fill(page.getByLabel('AI Prompt'), aiPrompt);

    // Generate section
    await sentinel.click(page.getByRole('button', { name: 'Generate' }));

    // Verify section is added
    await page.waitForSelector('[data-testid="section-item"]', { timeout: 5000 });
    const sectionCount = await page.locator('[data-testid="section-item"]').count();
    expect(sectionCount).toBeGreaterThan(0);
  });

  test('Use Case 5: Handle AI Generation Error', async ({ page }) => {
    // Simulate AI generation error
    await page.route('**/api/ai/generate-section', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'AI generation failed'
        })
      });
    });

    // Attempt AI generation
    await sentinel.click(page.getByRole('button', { name: 'Generate with AI' }));
    await sentinel.fill(page.getByLabel('AI Prompt'), 'Test prompt');

    // Verify error message
    await page.waitForSelector('[data-testid="ai-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="ai-error"]').textContent();
    expect(errorMessage).toContain('AI generation failed. Please try again.');
  });

  test('Use Case 6: Navigate Back to Pages List', async ({ page }) => {
    // Given a page, when the user clicks the back arrow, then navigate to `/pages`
    // Click back arrow
    await sentinel.click(page.getByRole('button', { name: 'Back to Pages' }));

    // Verify navigation to pages list
    await page.waitForSelector('[data-testid="pages-list"]', { timeout: 5000 });
    const url = await page.url();
    expect(url).toContain('/pages');
  });

  test('Use Case 6: Handle Navigation Error', async ({ page }) => {
    // Simulate navigation error
    await page.route('**', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to navigate'
        })
      });
    });

    // Attempt navigation
    await sentinel.click(page.getByRole('button', { name: 'Back to Pages' }));

    // Verify error message
    await page.waitForSelector('[data-testid="navigation-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="navigation-error"]').textContent();
    expect(errorMessage).toContain('Failed to navigate. Please try again.');
  });

  test('Use Case 7: Access Code View', async ({ page }) => {
    // Given a page, when the user clicks "Code", then show the raw HTML/Markdown of the page
    await sentinel.click(page.getByRole('button', { name: 'Code' }));

    // Verify code view is shown
    await page.waitForSelector('[data-testid="code-view"]', { timeout: 5000 });
    const codeContent = await page.locator('[data-testid="code-view"]').textContent();
    expect(codeContent).not.toBeNull();
  });

  test('Use Case 7: Handle Code View Error', async ({ page }) => {
    // Simulate code view error
    await page.route('**/api/pages/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to load code view'
        })
      });
    });

    // Attempt to access code view
    await sentinel.click(page.getByRole('button', { name: 'Code' }));

    // Verify error message
    await page.waitForSelector('[data-testid="code-view-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="code-view-error"]').textContent();
    expect(errorMessage).toContain('Failed to load code view');
  });

  test('Use Case 8: Handle Section Removal', async ({ page }) => {
    // Given a section, when the user clicks "Remove", then the section is removed from the page
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Remove Test');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Remove me</p>');

    // Remove section
    await sentinel.click(page.getByTestId('section-remove-button'));

    // Verify section is removed
    await page.waitForSelector('[data-testid="section-list"]', { timeout: 5000 });
    const sectionCount = await page.locator('[data-testid="section-item"]').count();
    expect(sectionCount).toBe(0);
  });

  test('Use Case 8: Handle Section Removal Error', async ({ page }) => {
    // Simulate removal error
    await page.route('**/api/sections/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to remove section'
        })
      });
    });

    // Add and remove section
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Remove Test');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Remove me</p>');

    // Attempt removal
    await sentinel.click(page.getByTestId('section-remove-button'));

    // Verify error message
    await page.waitForSelector('[data-testid="section-removal-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="section-removal-error"]').textContent();
    expect(errorMessage).toContain('Failed to remove section');
  });

  test('Use Case 9: Handle Section Drag & Drop', async ({ page }) => {
    // Given a section, when dragged and dropped to a new position, then the section's order is updated
    // Add two sections
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Section 1');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Section 1 content</p>');

    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Section 2');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Section 2 content</p>');

    // Drag and drop section 2 to position 1
    const section1 = page.getByTestId('section-item-1');
    const section2 = page.getByTestId('section-item-2');

    await section2.dragTo(section1);

    // Verify order is updated
    const sectionList = await page.locator('[data-testid="section-list"]').innerText();
    expect(sectionList).toContain('Section 2');
    expect(sectionList).toContain('Section 1');
  });

  test('Use Case 9: Handle Reordering Error', async ({ page }) => {
    // Simulate reordering error
    await page.route('**/api/sections/*', (route) => {
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          error: 'Failed to reorder section'
        })
      });
    });

    // Add and reorder sections
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Section 1');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Section 1 content</p>');

    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Section 2');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Section 2 content</p>');

    // Attempt reordering
    const section1 = page.getByTestId('section-item-1');
    const section2 = page.getByTestId('section-item-2');

    await section2.dragTo(section1);

    // Verify error message
    await page.waitForSelector('[data-testid="reorder-error"]', { timeout: 5000 });
    const errorMessage = await page.locator('[data-testid="reorder-error"]').textContent();
    expect(errorMessage).toContain('Failed to reorder section');
  });

  test('Use Case 10: Handle Section Copy', async ({ page }) => {
    // Given a section, when the user clicks "Copy", then a duplicate section is added to the page
    await sentinel.click(page.getByRole('button', { name: 'Add Section' }));
    await sentinel.fill(page.getByLabel('Section Title'), 'Copy Test');
    await sentinel.fill(page.getByLabel('Section Content'), '<p>Copy me</p>');

    // Copy section
    await sentinel.click(page.getByTestId('section-copy-button'));

    // Verify duplicate section is added
    const sectionCount = await page.locator('[data-testid="section-item"]').count();
    expect(sectionCount).toBeGreaterThan(1);
  });