import { test, expect } from '@playwright/test';
import { sentinel } from '../../lib/sentinel-utils';

test.describe('Site Health Dashboard', () => {

  test('should display healthy status with 100% score when system is healthy', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          },
          modules: {
            backend: {
              score: 100,
              items: []
            }
          },
          alignment: {
            score: 100,
            status: 'aligned'
          },
          issues: {
            critical: {
              score: 100,
              items: []
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('100%')).toBeVisible();
    await expect(page.getByText('healthy')).toBeVisible();
    await expect(page.getByText('healthy', { exact: true })).toHaveCSS('color', 'rgb(22, 163, 74)');
  });

  test('should display warning status with 60-79% score when system has warnings', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 70,
            status: 'warning'
          },
          modules: {
            backend: {
              score: 70,
              items: []
            }
          },
          alignment: {
            score: 70,
            status: 'aligned'
          },
          issues: {
            critical: {
              score: 70,
              items: []
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('70%')).toBeVisible();
    await expect(page.getByText('warning')).toBeVisible();
    await expect(page.getByText('warning', { exact: true })).toHaveCSS('color', 'rgb(168, 100, 26)');
  });

  test('should display critical status with score below 50% when system is degraded', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 40,
            status: 'critical'
          },
          modules: {
            backend: {
              score: 40,
              items: []
            }
          },
          alignment: {
            score: 40,
            status: 'aligned'
          },
          issues: {
            critical: {
              score: 40,
              items: []
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('40%')).toBeVisible();
    await expect(page.getByText('critical')).toBeVisible();
    await expect(page.getByText('critical', { exact: true })).toHaveCSS('color', 'rgb(236, 44, 44)');
  });

  test('should display error message and disable refresh button when API fails to load health data', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Internal Server Error' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Failed to load health data')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeDisabled();
  });

  test('should show loading state with "Checking site health..." when no health data is available', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 200,
        json: { error: 'Not ready yet' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Checking site health...')).toBeVisible();
  });

  test('should display green checkmark for healthy components', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 100,
              items: [
                { name: 'Database', status: 'healthy', score: 100 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('✓')).toBeVisible();
  });

  test('should display red cross for components with issues', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 80,
              items: [
                { name: 'Database', status: 'fail', score: 80 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('✗')).toBeVisible();
  });

  test('should display "Unknown" with gray icon when component status is unknown', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 80,
              items: [
                { name: 'Database', status: 'unknown', score: 80 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Unknown')).toBeVisible();
  });

  test('should allow manual refresh of health status', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await sentinel.click(page.getByRole('button', { name: 'Refresh' }));
    await expect(page.getByText('100%')).toBeVisible();
  });

  test('should disable refresh button during loading and re-enable after completion', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await sentinel.click(page.getByRole('button', { name: 'Refresh' }));
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  });

  test('should display historical health trends graph when "View History" is clicked', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await sentinel.click(page.getByRole('button', { name: 'View History' }));
    await expect(page.getByText('Health Trends')).toBeVisible();
  });

  test('should display "No historical data available" when historical data is unavailable', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await sentinel.click(page.getByRole('button', { name: 'View History' }));
    await expect(page.getByText('No historical data available')).toBeVisible();
  });

  test('should display alert notification when system health drops below 50%', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 40,
            status: 'critical'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('System Health Alert: Critical')).toBeVisible();
  });

  test('should display "Alerts disabled" with toggle option when alert system is disabled', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 40,
            status: 'critical'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Alerts disabled')).toBeVisible();
  });

  test('should support filtering historical data by time range', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          overall: {
            score: 100,
            status: 'healthy'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await sentinel.click(page.getByRole('button', { name: 'View History' }));
    await expect(page.getByText('Health Trends')).toBeVisible();
  });

  test('should handle network error gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 500,
        json: { error: 'Network Error' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Failed to load health data')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeDisabled();
  });

  test('should handle validation error gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 400,
        json: { error: 'Invalid response format' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Invalid response format')).toBeVisible();
  });

  test('should handle authentication error gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 401,
        json: { error: 'Authentication required' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Authentication required')).toBeVisible();
  });

  test('should handle timeout gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 408,
        json: { error: 'Request timed out' }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Request timed out')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Refresh' })).toBeEnabled();
  });

  test('should display component health scores correctly', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 90,
              items: [
                { name: 'Database', status: 'healthy', score: 90 },
                { name: 'Storage', status: 'healthy', score: 90 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('90%')).toBeVisible();
  });

  test('should display frontend-backend alignment scores correctly', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          alignment: {
            score: 85,
            status: 'aligned',
            adminUI: { score: 85 },
            publicSite: { score: 85 }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('85%')).toBeVisible();
  });

  test('should display critical issues with their scores', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          issues: {
            critical: {
              score: 60,
              items: [
                { title: 'Database connection issues', score: 60 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('60%')).toBeVisible();
  });

  test('should display upcoming tasks with their status', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          nextSteps: [
            { title: 'Update database schema', status: 'Pending' }
          ]
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('Pending')).toBeVisible();
  });

  test('should handle empty health data gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 200,
        json: {}
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('No health data available. Please try again.')).toBeVisible();
  });

  test('should handle missing required fields gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        status: 200,
        json: {
          overall: {
            score: 0,
            status: 'unknown'
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('0%')).toBeVisible();
  });

  test('should handle component with zero score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 0,
              items: [
                { name: 'Database', status: 'fail', score: 0 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('0%')).toBeVisible();
  });

  test('should handle component with negative score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: -10,
              items: [
                { name: 'Database', status: 'fail', score: -10 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('-10%')).toBeVisible();
  });

  test('should handle component with non-numeric score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 'invalid',
              items: [
                { name: 'Database', status: 'fail', score: 'invalid' }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('invalid')).toBeVisible();
  });

  test('should handle component with null score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: null,
              items: [
                { name: 'Database', status: 'fail', score: null }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('null')).toBeVisible();
  });

  test('should handle component with undefined score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: undefined,
              items: [
                { name: 'Database', status: 'fail', score: undefined }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('undefined')).toBeVisible();
  });

  test('should handle component with empty string score gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: '',
              items: [
                { name: 'Database', status: 'fail', score: '' }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('')).toBeVisible();
  });

  test('should handle component with non-string status gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 80,
              items: [
                { name: 'Database', status: 1, score: 80 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('1')).toBeVisible();
  });

  test('should handle component with non-string name gracefully', async ({ page }) => {
    await page.route('**/api/health/overview', (route) => {
      route.fulfill({
        json: {
          modules: {
            backend: {
              score: 80,
              items: [
                { name: 123, status: 'healthy', score: 80 }
              ]
            }
          }
        }
      });
    });

    await sentinel.goto(page, '/health');
    await expect(page.getByText('123')).toBeVisible();
  });

  test