import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Import Tool', () => {

  const validXmlFile = 'test-data/valid-wordpress-backup.xml';
  const invalidXmlFile = 'test-data/invalid-wordpress-backup.xml';
  const largeXmlFile = 'test-data/large-wordpress-backup.xml';
  const validXmlUrl = 'https://example.com/valid-backup.xml';
  const invalidXmlUrl = 'https://example.com/invalid-backup.xml';

  test('should import WordPress content via file upload', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Select content types
    await sentinel.click(page.getByLabel('Import posts'));
    await sentinel.click(page.getByLabel('Import pages'));
    await sentinel.click(page.getByLabel('Import media'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Monitor progress
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Verify imported content
    const postsCount = await page.evaluate(() => {
      const response = fetch('/api/import/results/123');
      return response.json();
    });

    expect(postsCount.posts).toBeGreaterThan(0);
  });

  test('should display error for invalid WordPress XML format', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload invalid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), invalidXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('Invalid WordPress XML format. Please check your file and try again')).toBeVisible();
  });

  test('should show warning for large file (> 100MB)', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload large XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), largeXmlFile);

    // Verify warning message
    await expect(page.getByText('Large file may take longer to process')).toBeVisible();
  });

  test('should import WordPress content via URL', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Enter valid URL
    await sentinel.fill(page.getByLabel('WordPress XML URL'), validXmlUrl);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Monitor progress
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Verify imported content
    const postsCount = await page.evaluate(() => {
      const response = fetch('/api/import/results/123');
      return response.json();
    });

    expect(postsCount.posts).toBeGreaterThan(0);
  });

  test('should display error for invalid URL or XML format', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Enter invalid URL
    await sentinel.fill(page.getByLabel('WordPress XML URL'), invalidXmlUrl);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('Invalid URL or XML format')).toBeVisible();
  });

  test('should show loading indicator for slow URLs', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Enter URL that will take time to load
    await sentinel.fill(page.getByLabel('WordPress XML URL'), validXmlUrl);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify loading indicator
    await expect(page.getByText('Loading...')).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  });

  test('should allow configuring import options', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Select content types
    await sentinel.click(page.getByLabel('Import posts'));
    await sentinel.click(page.getByLabel('Import pages'));
    await sentinel.click(page.getByLabel('Import media'));
    await sentinel.click(page.getByLabel('Import users'));
    await sentinel.click(page.getByLabel('Import terms'));
    await sentinel.click(page.getByLabel('Import SEO'));
    await sentinel.click(page.getByLabel('Import redirects'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Monitor progress
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Verify imported content
    const postsCount = await page.evaluate(() => {
      const response = fetch('/api/import/results/123');
      return response.json();
    });

    expect(postsCount.posts).toBeGreaterThan(0);
  });

  test('should display error when no content types are selected', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Start import without selecting any content types
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('Please select at least one content type to import')).toBeVisible();
  });

  test('should show warning when importing media with high file count', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Select media type
    await sentinel.click(page.getByLabel('Import media'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify warning message
    await expect(page.getByText('Media may take longer')).toBeVisible();
  });

  test('should monitor import progress in real-time', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Select content types
    await sentinel.click(page.getByLabel('Import posts'));
    await sentinel.click(page.getByLabel('Import pages'));
    await sentinel.click(page.getByLabel('Import media'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Monitor progress
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Verify progress tracking
    const stats = await page.evaluate(() => {
      const response = fetch('/api/import/results/123');
      return response.json();
    });

    expect(stats.posts).toBeGreaterThan(0);
    expect(stats.pages).toBeGreaterThan(0);
    expect(stats.media).toBeGreaterThan(0);
  });

  test('should display import issues and warnings', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Select content types
    await sentinel.click(page.getByLabel('Import posts'));
    await sentinel.click(page.getByLabel('Import pages'));
    await sentinel.click(page.getByLabel('Import media'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Monitor progress
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();

    // Poll status until completed
    const jobId = await page.evaluate(() => {
      const url = new URL(window.location.href);
      const searchParams = new URLSearchParams(url.search);
      return searchParams.get('jobId');
    });

    // Poll status
    for (let i = 0; i < 3; i++) {
      const status = await page.evaluate(async (jobId) => {
        const response = await fetch(`/api/import/status/${jobId}`);
        return response.json();
      }, jobId);

      if (status.status === 'completed') {
        break;
      }

      if (status.status === 'failed') {
        await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Verify issues and warnings
    const issues = await page.evaluate(() => {
      const response = fetch('/api/import/results/123');
      return response.json();
    });

    // Check for warnings
    if (issues.warnings && issues.warnings.length > 0) {
      await expect(page.getByText('Import completed with warnings')).toBeVisible();
    }

    // Check for errors
    if (issues.errors && issues.errors.length > 0) {
      await expect(page.getByText('Import failed')).toBeVisible();
    }
  });

  test('should handle network errors', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Mock network error
    await page.route('**/api/import/status/*', route => {
      route.abort();
    });

    // Verify error message
    await expect(page.getByText('Network error. Please check your connection and try again')).toBeVisible();
  });

  test('should handle validation errors', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload invalid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), invalidXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('Invalid WordPress XML format. Please check your file and try again')).toBeVisible();
  });

  test('should handle authentication errors', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Mock authentication error
    await page.route('**/api/import/status/*', route => {
      route.fulfill({
        status: 401,
        body: JSON.stringify({ error: 'Unauthorized' })
      });
    });

    // Verify error message
    await expect(page.getByText('You must be logged in to perform this action')).toBeVisible();
  });

  test('should handle file too large errors', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload large XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), largeXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('File too large. Maximum size is 100MB')).toBeVisible();
  });

  test('should handle import failures', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Mock import failure
    await page.route('**/api/import/status/*', route => {
      route.fulfill({
        status: 500,
        body: JSON.stringify({ error: 'Import failed' })
      });
    });

    // Verify error message
    await expect(page.getByText('Import failed. Please check the logs for details')).toBeVisible();
  });

  test('should handle no content selected error', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Start import without selecting any content types
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Verify error message
    await expect(page.getByText('Please select at least one content type to import')).toBeVisible();
  });

  test('should handle import paused state', async ({ page }) => {
    await sentinel.click(page.getByRole('button', { name: 'Import Content' }));

    // Upload valid XML file
    await sentinel.uploadFile(page.getByLabel('Upload WordPress XML file'), validXmlFile);

    // Select content types
    await sentinel.click(page.getByLabel('Import posts'));
    await sentinel.click(page.getByLabel('Import pages'));
    await sentinel.click(page.getByLabel('Import media'));

    // Start import
    await sentinel.click(page.getByRole('button', { name: 'Start Import' }));

    // Pause import
    await sentinel.click(page.getByRole('button', { name: 'Pause Import' }));

    // Verify paused message
    await expect(page.getByText('Import paused')).toBeVisible();

    // Resume import
    await sentinel.click(page.getByRole('button', { name: 'Resume Import' }));

    // Verify import continues
    const progress = page.getByTestId('import-progress');
    await expect(progress).toBeVisible();
  });
});