import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Analytics Dashboard', () => {
  const siteId = 'default'; // Use environment variable in production

  test.beforeEach(async ({ page }) => {
    // Mock API responses for all analytics endpoints
    await page.route('**/api/analytics/dashboard/**', async route => {
      const url = route.request().url();
      const response = await route.fetch();
      const json = await response.json();
      
      // Mock successful responses
      if (url.includes('overview')) {
        route.fulfill({
          status: 200,
          json: {
            siteId,
            period: '7d',
            pageviews: 12000,
            visitors: 8500,
            sessions: 9200,
            bounceRate: 42.5,
            conversions: 180
          }
        });
      } else if (url.includes('chart')) {
        route.fulfill({
          status: 200,
          json: [
            { date: '2024-01-01', pageviews: 1500, visitors: 1000 },
            { date: '2024-01-02', pageviews: 1800, visitors: 1200 },
            { date: '2024-01-03', pageviews: 2200, visitors: 1500 },
            { date: '2024-01-04', pageviews: 2000, visitors: 1300 },
            { date: '2024-01-05', pageviews: 1900, visitors: 1400 },
            { date: '2024-01-06', pageviews: 2100, visitors: 1600 },
            { date: '2024-01-07', pageviews: 2300, visitors: 1700 }
          ]
        });
      } else if (url.includes('top-pages')) {
        route.fulfill({
          status: 200,
          json: [
            { path: '/home', pageviews: 4500, visitors: 3200 },
            { path: '/about', pageviews: 3000, visitors: 2100 },
            { path: '/services', pageviews: 2500, visitors: 1800 }
          ]
        });
      } else if (url.includes('sources')) {
        route.fulfill({
          status: 200,
          json: [
            { source: 'Google', pageviews: 6000, visitors: 4500 },
            { source: 'Facebook', pageviews: 3000, visitors: 2200 },
            { source: 'Direct', pageviews: 2000, visitors: 1500 }
          ]
        });
      } else if (url.includes('countries')) {
        route.fulfill({
          status: 200,
          json: [
            { country: 'United States', pageviews: 5000, visitors: 3800 },
            { country: 'Canada', pageviews: 2000, visitors: 1500 },
            { country: 'United Kingdom', pageviews: 1500, visitors: 1200 }
          ]
        });
      } else if (url.includes('devices')) {
        route.fulfill({
          status: 200,
          json: [
            { deviceType: 'Desktop', count: 12000, browser: 'Chrome', count: 8000 },
            { deviceType: 'Mobile', count: 8000, browser: 'Safari', count: 4000 }
          ]
        });
      } else if (url.includes('realtime')) {
        route.fulfill({
          status: 200,
          json: {
            activeUsers: 150,
            pageviews: 200,
            activePages: 30
          }
        });
      } else {
        // For any other endpoint, return a 404
        route.fulfill({
          status: 404,
          json: { error: 'Endpoint not found' }
        });
      }
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');
  });

  test('View Site Performance Overview', async ({ page }) => {
    // Verify dashboard loads
    await expect(page.getByText('Site Performance Overview')).toBeVisible();
    
    // Check key metrics are displayed
    await expect(page.getByText(/Pageviews: \d+/)).toBeVisible();
    await expect(page.getByText(/Visitors: \d+/)).toBeVisible();
    await expect(page.getByText(/Sessions: \d+/)).toBeVisible();
    await expect(page.getByText(/Bounce Rate: \d+.\d+/)).toBeVisible();
    await expect(page.getByText(/Conversions: \d+/)).toBeVisible();
    
    // Verify data is accurate
    await expect(page.getByText(/Pageviews: 12000/)).toBeVisible();
    await expect(page.getByText(/Visitors: 8500/)).toBeVisible();
    await expect(page.getByText(/Sessions: 9200/)).toBeVisible();
    await expect(page.getByText(/Bounce Rate: 42.5/)).toBeVisible();
    await expect(page.getByText(/Conversions: 180/)).toBeVisible();
  });

  test('Filter Analytics by Time Period', async ({ page }) => {
    // Verify time period dropdown exists
    await expect(page.getByLabel('Time Period')).toBeVisible();
    
    // Select 30d period
    await sentinel.click(page.getByLabel('Time Period').getByLabel('30d'));
    
    // Verify data updates
    await expect(page.getByText(/Pageviews: \d+/)).toBeVisible();
    await expect(page.getByText(/Visitors: \d+/)).toBeVisible();
    
    // Select 24h period
    await sentinel.click(page.getByLabel('Time Period').getByLabel('24h'));
    
    // Verify data updates again
    await expect(page.getByText(/Pageviews: \d+/)).toBeVisible();
    await expect(page.getByText(/Visitors: \d+/)).toBeVisible();
  });

  test('View Charted Data Trends', async ({ page }) => {
    // Verify chart is rendered
    await expect(page.getByRole('chart')).toBeVisible();
    
    // Verify chart has data points
    await expect(page.getByText(/2024-01-01/)).toBeVisible();
    await expect(page.getByText(/2024-01-02/)).toBeVisible();
    await expect(page.getByText(/2024-01-03/)).toBeVisible();
    
    // Verify chart has both pageviews and visitors
    await expect(page.getByText(/Pageviews/)).toBeVisible();
    await expect(page.getByText(/Visitors/)).toBeVisible();
  });

  test('Explore Top Pages, Sources, Countries, and Devices', async ({ page }) => {
    // Verify top pages section
    await expect(page.getByLabel('Top Pages')).toBeVisible();
    await expect(page.getByText(/\/home/)).toBeVisible();
    await expect(page.getByText(/\/about/)).toBeVisible();
    await expect(page.getByText(/\/services/)).toBeVisible();
    
    // Verify traffic sources section
    await expect(page.getByLabel('Traffic Sources')).toBeVisible();
    await expect(page.getByText(/Google/)).toBeVisible();
    await expect(page.getByText(/Facebook/)).toBeVisible();
    await expect(page.getByText(/Direct/)).toBeVisible();
    
    // Verify countries section
    await expect(page.getByLabel('Countries')).toBeVisible();
    await expect(page.getByText(/United States/)).toBeVisible();
    await expect(page.getByText(/Canada/)).toBeVisible();
    await expect(page.getByText(/United Kingdom/)).toBeVisible();
    
    // Verify devices section
    await expect(page.getByLabel('Devices')).toBeVisible();
    await expect(page.getByText(/Desktop/)).toBeVisible();
    await expect(page.getByText(/Mobile/)).toBeVisible();
  });

  test('View Real-time Analytics', async ({ page }) => {
    // Verify real-time section
    await expect(page.getByLabel('Real-time Metrics')).toBeVisible();
    
    // Verify real-time data is displayed
    await expect(page.getByText(/Active Users: \d+/)).toBeVisible();
    await expect(page.getByText(/Pageviews: \d+/)).toBeVisible();
    await expect(page.getByText(/Active Pages: \d+/)).toBeVisible();
    
    // Verify real-time data values
    await expect(page.getByText(/Active Users: 150/)).toBeVisible();
    await expect(page.getByText(/Pageviews: 200/)).toBeVisible();
    await expect(page.getByText(/Active Pages: 30/)).toBeVisible();
  });

  test('Handle API Errors', async ({ page }) => {
    // Mock API error for overview
    await page.route('**/api/analytics/dashboard/overview', async route => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify error message is displayed
    await expect(page.getByText('Failed to load analytics data')).toBeVisible();
    
    // Verify refresh button exists
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeVisible();
    
    // Click refresh button
    await sentinel.click(page.getByRole('button', { name: 'Refresh' }));
    
    // Verify dashboard re-loads
    await expect(page.getByText('Site Performance Overview')).toBeVisible();
  });

  test('Handle Empty Data States', async ({ page }) => {
    // Mock API with empty data for chart
    await page.route('**/api/analytics/dashboard/chart', async route => {
      route.fulfill({
        status: 200,
        json: []
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify "No data available" message for chart
    await expect(page.getByText('No data available')).toBeVisible();
    
    // Verify "No data available" message for top pages
    await expect(page.getByText('No data available')).toBeVisible();
    
    // Verify "No data available" message for sources
    await expect(page.getByText('No data available')).toBeVisible();
    
    // Verify "No data available" message for countries
    await expect(page.getByText('No data available')).toBeVisible();
    
    // Verify "No data available" message for devices
    await expect(page.getByText('No data available')).toBeVisible();
  });

  test('Handle Real-time Data Failures', async ({ page }) => {
    // Mock API error for real-time
    await page.route('**/api/analytics/dashboard/realtime', async route => {
      route.fulfill({
        status: 500,
        json: { error: 'Real-time data fetch failed' }
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify real-time error message
    await expect(page.getByText('Real-time data unavailable')).toBeVisible();
    
    // Verify retry button exists
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
    
    // Click retry button
    await sentinel.click(page.getByRole('button', { name: 'Retry' }));
    
    // Verify dashboard re-loads
    await expect(page.getByText('Real-time Metrics')).toBeVisible();
  });

  test('Handle Validation Errors', async ({ page }) => {
    // Mock API with invalid site ID
    await page.route('**/api/analytics/dashboard/overview', async route => {
      route.fulfill({
        status: 400,
        json: { error: 'Invalid site ID or period' }
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify validation error message
    await expect(page.getByText('Invalid site ID or period')).toBeVisible();
  });

  test('Handle Authentication Errors', async ({ page }) => {
    // Mock API with authentication error
    await page.route('**/api/analytics/dashboard/overview', async route => {
      route.fulfill({
        status: 401,
        json: { error: 'Unauthorized' }
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify unauthorized message
    await expect(page.getByText('Unauthorized')).toBeVisible();
  });

  test('Handle Data Format Errors', async ({ page }) => {
    // Mock API with invalid data format
    await page.route('**/api/analytics/dashboard/overview', async route => {
      route.fulfill({
        status: 200,
        json: { error: 'Invalid data format' }
      });
    });

    // Navigate to dashboard
    await page.goto('/analytics/dashboard');

    // Verify invalid data format message
    await expect(page.getByText('Invalid data format')).toBeVisible();
  });

  test('Verify Loading States', async ({ page }) => {
    // Verify loading indicator appears during data fetch
    await expect(page.getByText('Loading...')).toBeVisible();
    
    // Verify skeleton loaders are displayed
    await expect(page.getByTestId('loading-skeleton')).toBeVisible();
  });

  test('Verify Responsive Design', async ({ page }) => {
    // Test on mobile device
    await page.setViewportSize({ width: 375, height: 812 });
    
    // Verify dashboard is responsive
    await expect(page.getByRole('chart')).toBeVisible();
    await expect(page.getByLabel('Top Pages')).toBeVisible();
    await expect(page.getByLabel('Traffic Sources')).toBeVisible();
    await expect(page.getByLabel('Countries')).toBeVisible();
    await expect(page.getByLabel('Devices')).toBeVisible();
  });

  test('Verify Accessibility', async ({ page }) => {
    // Verify ARIA labels are present
    await expect(page.getByRole('heading', { name: 'Analytics Dashboard' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test('Verify Dark Mode', async ({ page }) => {
    // Enable dark mode
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });

    // Verify dashboard is functional in dark mode
    await expect(page.getByRole('heading', { name: 'Analytics Dashboard' })).toBeVisible();
    await expect(page.getByRole('chart')).toBeVisible();
    await expect(page.getByLabel('Top Pages')).toBeVisible();
    await expect(page.getByLabel('Traffic Sources')).toBeVisible();
    await expect(page.getByLabel('Countries')).toBeVisible();
    await expect(page.getByLabel('Devices')).toBeVisible();
  });

  test('Verify Export Options', async ({ page }) => {
    // Verify export button exists
    await expect(page.getByRole('button', { name: 'Export' })).toBeVisible();
    
    // Click export button
    await sentinel.click(page.getByRole('button', { name: 'Export' }));
    
    // Verify export options are displayed
    await expect(page.getByText('Export as CSV')).toBeVisible();
    await expect(page.getByText('Export as Excel')).toBeVisible();
  });

  test('Verify Custom Period Selection', async ({ page }) => {
    // Verify custom period input exists
    await expect(page.getByLabel('Custom Period')).toBeVisible();
    
    // Enter custom date range
    await sentinel.fill(page.getByLabel('Custom Period'), '2024-01-01 to 2024-01-07');
    
    // Verify data updates
    await expect(page.getByText(/Pageviews: \d+/)).toBeVisible();
    await expect(page.getByText(/Visitors: \d+/)).toBeVisible();
  });

  test('Verify Drill-down Functionality', async ({ page }) => {
    // Verify drill-down functionality
    await expect(page.getByRole('button', { name: 'Drill Down' })).toBeVisible();
    
    // Click drill-down button
    await sentinel.click(page.getByRole('button', { name: 'Drill Down' }));
    
    // Verify drill-down content is displayed
    await expect(page.getByText('Detailed Analytics')).toBeVisible();
  });

  test('Verify Notifications', async ({ page }) => {
    // Verify success notification
    await expect(page.getByRole('alert', { name: 'Data loaded successfully' })).toBeVisible();
    
    // Verify error notification
    await expect(page.getByRole('alert', { name: 'Failed to load data' })).toBeVisible();
  });
});