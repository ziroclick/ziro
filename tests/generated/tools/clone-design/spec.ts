import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Clone Design Tool', () => {

  test('should clone website design from URL', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate success state
    const successMessage = page.getByText('Design analysis completed');
    await expect(successMessage).toBeVisible();

    // Validate design tokens are displayed
    const colorsSection = page.getByTestId('design-colors');
    const fontsSection = page.getByTestId('design-fonts');
    const typographySection = page.getByTestId('design-typography');

    await expect(colorsSection).toBeVisible();
    await expect(fontsSection).toBeVisible();
    await expect(typographySection).toBeVisible();
  });

  test('should handle invalid URL', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), '');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate error message
    const errorMessage = page.getByText('Please enter a valid URL');
    await expect(errorMessage).toBeVisible();

    // Validate state is not changed
    const analyzeButton = page.getByRole('button', { name: 'Analyze' });
    await expect(analyzeButton).toBeEnabled();
  });

  test('should provide reasonable defaults for websites with no design tokens', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate default values are shown
    const colorsSection = page.getByTestId('design-colors');
    const fontsSection = page.getByTestId('design-fonts');
    const typographySection = page.getByTestId('design-typography');

    await expect(colorsSection).toBeVisible();
    await expect(fontsSection).toBeVisible();
    await expect(typographySection).toBeVisible();

    // Validate default values are present
    const defaultColor = colorsSection.getByText('#000000');
    const defaultFont = fontsSection.getByText('Arial, sans-serif');
    const defaultTypography = typographySection.getByText('16px');

    await expect(defaultColor).toBeVisible();
    await expect(defaultFont).toBeVisible();
    await expect(defaultTypography).toBeVisible();
  });

  test('should process complex designs progressively with progress indicator', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://complex-site.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate progress indicator appears
    const progressIndicator = page.getByTestId('analysis-progress');
    await expect(progressIndicator).toBeVisible();

    // Validate progress updates
    const progressValue = progressIndicator.getByText(/0%|100%/);
    await expect(progressValue).toBeVisible();
  });

  test('should fall back to client-side extraction with CORS warning', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://cors-blocked.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate CORS warning message
    const corsWarning = page.getByText('CORS blocked - using client-side extraction as fallback');
    await expect(corsWarning).toBeVisible();

    // Validate design tokens are still extracted (client-side)
    const colorsSection = page.getByTestId('design-colors');
    await expect(colorsSection).toBeVisible();
  });

  test('should allow preview of cloned design before applying', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' }));

    // Validate design is cloned
    const designPreviewButton = page.getByRole('button', { name: 'Preview Mode' });
    await sentinel.click(designPreviewButton);

    // Validate iframe appears
    const previewIframe = page.frameLocator('iframe');
    await expect(previewIframe).toBeVisible();

    // Validate responsive behavior
    const mobileToggle = page.getByRole('button', { name: 'Mobile View' });
    await sentinel.click(mobileToggle);

    // Validate mobile view is applied
    const mobileView = page.getByTestId('mobile-view');
    await expect(mobileView).toBeVisible();
  });

  test('should apply cloned design system to current project', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate design is cloned
    const applyButton = page.getByRole('button', { name: 'Apply' });
    await sentinel.click(applyButton);

    // Validate design tokens are saved
    const projectConfig = page.getByTestId('project-config');
    await expect(projectConfig).toBeVisible();

    // Validate conflicts are handled
    const conflictMessage = page.getByText('Conflicts detected. Please resolve before applying.');
    await expect(conflictMessage).toBeVisible();
  });

  test('should generate AI enhancement suggestions for cloned design', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate AI suggestions button
    const aiSuggestionsButton = page.getByRole('button', { name: 'Improve with AI' });
    await sentinel.click(aiSuggestionsButton);

    // Validate suggestions are displayed
    const suggestionsSection = page.getByTestId('ai-suggestions');
    await expect(suggestionsSection).toBeVisible();

    // Validate accessibility suggestions
    const accessibilitySuggestion = suggestionsSection.getByText('Improve color contrast');
    await expect(accessibilitySuggestion).toBeVisible();
  });

  test('should export design tokens as JSON file', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate export button
    const exportButton = page.getByRole('button', { name: 'Export' });
    await sentinel.click(exportButton);

    // Validate download
    const download = page.getByText('Download design tokens.json');
    await expect(download).toBeVisible();
  });

  test('should compare cloned design with existing design system', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate compare button
    const compareButton = page.getByRole('button', { name: 'Compare' });
    await sentinel.click(compareButton);

    // Validate comparison view
    const comparisonView = page.getByTestId('design-comparison');
    await expect(comparisonView).toBeVisible();

    // Validate color comparison
    const colorComparison = comparisonView.getByText('Color Comparison');
    await expect(colorComparison).toBeVisible();
  });

  test('should clone design from existing ZIRO project', async ({ page }) => {
    // Select existing project
    const projectSelector = page.getByLabel('Select Project');
    await sentinel.selectOption(projectSelector, 'Project 1');

    // Validate clone button
    const cloneFromProjectButton = page.getByRole('button', { name: 'Clone Design' });
    await sentinel.click(cloneFromProjectButton);

    // Validate design tokens are extracted
    const designTokens = page.getByTestId('design-tokens');
    await expect(designTokens).toBeVisible();
  });

  test('should clone design from external design system file', async ({ page }) => {
    // Upload design file
    const uploadButton = page.getByRole('button', { name: 'Upload Design File' });
    await sentinel.click(uploadButton);

    // Select file
    const fileInput = page.getByLabel('Design File');
    await sentinel.uploadFile(fileInput, 'path/to/design.figma');

    // Validate design tokens are extracted
    const designTokens = page.getByTestId('design-tokens');
    await expect(designTokens).toBeVisible();
  });

  test('should clone design with custom parameters', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate customize button
    const customizeButton = page.getByRole('button', { name: 'Customize' });
    await sentinel.click(customizeButton);

    // Validate parameter options
    const darkModeToggle = page.getByRole('checkbox', { name: 'Dark Mode' });
    await sentinel.click(darkModeToggle);

    const languageSelector = page.getByLabel('Language');
    await sentinel.selectOption(languageSelector, 'en');

    const deviceSelector = page.getByLabel('Device');
    await sentinel.selectOption(deviceSelector, 'Desktop');
  });

  test('should clone design with version history', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate version history button
    const versionHistoryButton = page.getByRole('button', { name: 'Version History' });
    await sentinel.click(versionHistoryButton);

    // Validate version list
    const versionList = page.getByTestId('version-list');
    await expect(versionList).toBeVisible();

    // Validate version restore
    const restoreVersionButton = page.getByRole('button', { name: 'Restore Version 1' });
    await sentinel.click(restoreVersionButton);
  });

  test('should support team collaboration on cloned design', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate share button
    const shareButton = page.getByRole('button', { name: 'Share' });
    await sentinel.click(shareButton);

    // Validate collaboration view
    const collaborationView = page.getByTestId('collaboration-view');
    await expect(collaborationView).toBeVisible();

    // Validate comments
    const commentInput = page.getByLabel('Add Comment');
    await sentinel.fill(commentInput, 'This design looks great!');
    await sentinel.click(page.getByRole('button', { name: 'Post Comment' }));
  });

  test('should check accessibility compliance of cloned design', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate accessibility check button
    const accessibilityButton = page.getByRole('button', { name: 'Check Accessibility' });
    await sentinel.click(accessibilityButton);

    // Validate accessibility report
    const accessibilityReport = page.getByTestId('accessibility-report');
    await expect(accessibilityReport).toBeVisible();

    // Validate issues are highlighted
    const issueMessage = accessibilityReport.getByText('Color contrast insufficient');
    await expect(issueMessage).toBeVisible();
  });

  test('should optimize cloned design for performance', async ({ page }) => {
    await sentinel.fill(page.getByLabel('Website URL'), 'https://example.com');
    await sentinel.click(page.getByRole('button', { name: 'Analyze' });

    // Validate optimize button
    const optimizeButton = page.getByRole('button', { name: 'Optimize' });
    await sentinel.click(optimizeButton);

    // Validate optimization suggestions
    const optimizationSuggestions = page.getByTestId('optimization-suggestions');
    await expect(optimizationSuggestions).toBeVisible();

    // Validate image compression suggestion
    const imageOptimization = optimizationSuggestions.getByText('Compress images');
    await expect(imageOptimization).toBeVisible();
  });
});